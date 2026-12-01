import AVFoundation
import CoreGraphics
import Foundation
import ImageIO
import Speech
import UniformTypeIdentifiers
import Vision

@main
struct TranscribeVideo {
    static func main() async {
        do {
            let args = CommandLine.arguments
            if args.count == 5 && args[1] == "--video" {
                let analysis = try await inspectVideo(URL(fileURLWithPath: args[2]), output: URL(fileURLWithPath: args[3]), language: args[4])
                FileHandle.standardOutput.write(try JSONEncoder().encode(analysis))
            } else if args.count == 4 && args[1] == "--audio" {
                let segments = try await transcribe(URL(fileURLWithPath: args[2]), language: args[3], markUncertainty: true)
                FileHandle.standardOutput.write(try JSONEncoder().encode(segments))
            } else if args.count == 4 && args[1] == "--captions" {
                let segments = try await transcribe(URL(fileURLWithPath: args[2]), language: args[3])
                FileHandle.standardOutput.write(try JSONEncoder().encode(segments))
            } else if args.count == 4 && args[1] == "--timed-audio" {
                let segments = try await transcribe(URL(fileURLWithPath: args[2]), language: args[3], markUncertainty: true, includeTiming: true)
                FileHandle.standardOutput.write(try JSONEncoder().encode(segments.flatMap { $0.timing ?? [] }))
            } else if args.count == 2 {
                let segments = try await transcribe(URL(fileURLWithPath: args[1]), language: "zh-CN")
                FileHandle.standardOutput.write(try JSONEncoder().encode(segments))
            } else {
                throw CocoaError(.fileReadUnknown)
            }
        } catch {
            FileHandle.standardError.write(Data("Video transcription failed.\n".utf8))
            exit(1)
        }
    }

    private struct Frame: Encodable {
        let ms: Int
        let file: String
    }

    private struct Video: Encodable {
        let durationMs: Int
        let frames: [Frame]
        let segments: [Segment]
        let screenText: [ScreenText]
        let audio: String
    }

    private struct ScreenText: Encodable {
        let ms: Int
        let lines: [String]
    }

    private static func inspectVideo(_ url: URL, output: URL, language: String) async throws -> Video {
        let asset = AVURLAsset(url: url, options: [
            AVURLAssetReferenceRestrictionsKey: NSNumber(value: AVAssetReferenceRestrictions.forbidAll.rawValue)
        ])
        let duration = try await asset.load(.duration).seconds
        guard duration.isFinite, duration > 0, duration <= 2700,
              try await !asset.loadTracks(withMediaType: .video).isEmpty else {
            throw CocoaError(.fileReadCorruptFile)
        }
        let hasAudio = try await !asset.loadTracks(withMediaType: .audio).isEmpty
        async let audio = readAudio(asset, output: output, language: language, present: hasAudio)
        let generator = AVAssetImageGenerator(asset: asset)
        generator.appliesPreferredTrackTransform = true
        generator.maximumSize = CGSize(width: 960, height: 960)
        generator.requestedTimeToleranceBefore = CMTime(seconds: 0.15, preferredTimescale: 600)
        generator.requestedTimeToleranceAfter = generator.requestedTimeToleranceBefore
        let count = min(12, max(4, Int(ceil(duration / 2))))
        var frames: [Frame] = []
        for i in 0..<count {
            let seconds = duration * (Double(i) + 0.5) / Double(count)
            guard let frame = try? await generator.image(at: CMTime(seconds: seconds, preferredTimescale: 600)),
                  frame.actualTime.seconds.isFinite else { continue }
            let filename = "frame-\(i).jpg"
            guard let image = CGImageDestinationCreateWithURL(output.appendingPathComponent(filename) as CFURL,
                                                              UTType.jpeg.identifier as CFString, 1, nil) else { continue }
            CGImageDestinationAddImage(image, frame.image, [kCGImageDestinationLossyCompressionQuality: 0.76] as CFDictionary)
            if CGImageDestinationFinalize(image) {
                frames.append(Frame(ms: max(0, Int(frame.actualTime.seconds * 1000)), file: filename))
            }
        }
        let (segments, status) = await audio
        let captions = await readScreenText(generator, duration: duration, frames: frames, segments: segments, language: language)
        return Video(durationMs: Int(duration * 1000), frames: frames, segments: segments, screenText: captions, audio: status)
    }

    private static func readScreenText(_ generator: AVAssetImageGenerator, duration: Double, frames: [Frame],
                                       segments: [Segment], language: String) async -> [ScreenText] {
        var times = Set(frames.map { $0.ms / 500 })
        let suspect = segments.flatMap(\.uncertain).sorted { $0.confidence < $1.confidence }
        for word in suspect {
            let seconds = Double(word.startMs + word.endMs) / 2000
            for offset in [0.0, -0.6, 0.6] where times.count < 36 {
                times.insert(Int((min(duration - 0.01, max(0, seconds + offset)) * 2).rounded(.down)))
            }
        }
        let request = VNRecognizeTextRequest()
        request.recognitionLevel = .accurate
        request.recognitionLanguages = language == "zh-CN" ? ["zh-Hans", "en-US"] : ["en-US"]
        request.usesLanguageCorrection = false
        var results: [ScreenText] = []
        for time in times.sorted() {
            guard let frame = try? await generator.image(at: CMTime(value: Int64(time), timescale: 2)),
                  frame.actualTime.seconds.isFinite else { continue }
            let handler = VNImageRequestHandler(cgImage: frame.image)
            guard (try? handler.perform([request])) != nil else { continue }
            let lines = (request.results ?? []).compactMap { observation -> String? in
                guard let candidate = observation.topCandidates(1).first, candidate.confidence >= 0.5 else { return nil }
                return candidate.string
            }
            if !lines.isEmpty {
                results.append(ScreenText(ms: max(0, Int(frame.actualTime.seconds * 1000)), lines: lines))
            }
        }
        return results
    }

    private static func readAudio(_ asset: AVURLAsset, output: URL, language: String, present: Bool) async -> ([Segment], String) {
        guard present else { return ([], "missing") }
        guard #available(macOS 26, *) else { return ([], "failed") }
        do {
            let url = output.appendingPathComponent("audio.m4a")
            guard let exporter = AVAssetExportSession(asset: asset, presetName: AVAssetExportPresetAppleM4A) else {
                return ([], "failed")
            }
            try await exporter.export(to: url, as: .m4a)
            defer { try? FileManager.default.removeItem(at: url) }
            let segments = try await transcribe(url, language: language, markUncertainty: true)
            return (segments, segments.isEmpty ? "no-speech" : "transcript")
        } catch { return ([], "failed") }
    }

    private static func transcribe(_ url: URL, language: String, markUncertainty: Bool = false, includeTiming: Bool = false) async throws -> [Segment] {
        guard #available(macOS 26, *), SpeechTranscriber.isAvailable,
              let locale = await SpeechTranscriber.supportedLocale(equivalentTo: Locale(identifier: language)) else {
            throw CocoaError(.featureUnsupported)
        }
        var preset = SpeechTranscriber.Preset.transcription
        if markUncertainty {
            preset.attributeOptions.formUnion([.audioTimeRange, .transcriptionConfidence])
        }
        let transcriber = SpeechTranscriber(locale: locale, preset: preset)
        if let installation = try await AssetInventory.assetInstallationRequest(supporting: [transcriber]) {
            try await installation.downloadAndInstall()
        }
        let analyzer = SpeechAnalyzer(modules: [transcriber])
        let file = try AVAudioFile(forReading: url)
        async let segments = collect(transcriber, markUncertainty: markUncertainty, includeTiming: includeTiming)
        try await analyzer.start(inputAudioFile: file, finishAfterFile: true)
        return try await segments
    }

    private struct Segment: Encodable {
        let startMs: Int
        let endMs: Int
        let text: String
        let uncertain: [UncertainWord]
        let timing: [TimedText]?
    }

    private struct TimedText: Encodable {
        let startMs: Int?
        let endMs: Int?
        let text: String?
    }

    private struct UncertainWord: Encodable {
        let startMs: Int
        let endMs: Int
        let confidence: Double
    }

    @available(macOS 26, *)
    private static func collect(_ transcriber: SpeechTranscriber, markUncertainty: Bool, includeTiming: Bool) async throws -> [Segment] {
        var segments: [Segment] = []
        for try await result in transcriber.results where result.isFinal {
            let start = result.range.start.seconds
            let end = result.range.end.seconds
            var text = ""
            var uncertain: [UncertainWord] = []
            var timing: [TimedText] = []
            for run in result.text.runs {
                let value = String(result.text[run.range].characters)
                if includeTiming, value.contains(where: { $0.isLetter || $0.isNumber }) {
                    if let range = run.audioTimeRange, range.start.seconds.isFinite, range.end.seconds.isFinite {
                        let reliable = (run.transcriptionConfidence ?? 0) >= 0.75
                        timing.append(TimedText(startMs: Int(range.start.seconds * 1000),
                                                endMs: Int(range.end.seconds * 1000), text: reliable ? value : nil))
                    } else {
                        timing.append(TimedText(startMs: nil, endMs: nil, text: nil))
                    }
                }
                if markUncertainty, let confidence = run.transcriptionConfidence, confidence < 0.75,
                   let range = run.audioTimeRange, range.start.seconds.isFinite, range.end.seconds.isFinite,
                   value.contains(where: { $0.isLetter || $0.isNumber }) {
                    uncertain.append(UncertainWord(startMs: Int(range.start.seconds * 1000),
                                                   endMs: Int(range.end.seconds * 1000), confidence: confidence))
                    text += " [\(String(format: "%.2f", range.start.seconds))s–\(String(format: "%.2f", range.end.seconds))s 听不清] "
                } else {
                    text += value
                }
            }
            text = text.trimmingCharacters(in: .whitespacesAndNewlines)
            if start.isFinite, end.isFinite, !text.isEmpty {
                segments.append(Segment(startMs: Int(start * 1000), endMs: Int(end * 1000), text: text,
                                        uncertain: uncertain, timing: includeTiming ? timing : nil))
            }
        }
        return segments
    }
}
