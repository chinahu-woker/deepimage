// Bridges New API audio requests to a Beijing Model Studio workspace.
//go:debug httpmuxgo121=0

package main

import (
	"bufio"
	"bytes"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"
	"unicode/utf8"
)

const speechModel = "qwen-audio-3.1-tts-next"
const transcriptionModel = "qwen-audio-3.1-asr-flash"
const maxUpload = 25 << 20

type object = map[string]any
type problem struct {
	status  int
	message string
}

func fail(status int, msg string) *problem { return &problem{status, msg} }

var httpClient = &http.Client{Timeout: 300 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
var endpoint string
var concurrency = make(chan struct{}, 3)

func reply(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}

type result struct {
	Code      string
	RequestID string `json:"request_id"`
	Output    struct {
		Text      *string
		Audio     struct{ URL string }
		Sentence  *asrSentence
		Sentences []asrSentence
	}
}

type asrSentence struct {
	ID    int    `json:"sentence_id"`
	Start *int64 `json:"begin_time"`
	End   *int64 `json:"end_time"`
	Text  string `json:"text"`
	Final bool   `json:"sentence_end"`
	Words []struct {
		Start       *int64 `json:"begin_time"`
		End         *int64 `json:"end_time"`
		Text        string
		Punctuation string
	}
}

func requestModelStudio(r *http.Request, path string, input object, stream bool) (*http.Response, *problem) {
	data, err := json.Marshal(input)
	if err != nil {
		return nil, fail(400, "Invalid request.")
	}
	req, err := http.NewRequestWithContext(r.Context(), "POST", endpoint+path, bytes.NewReader(data))
	if err != nil {
		return nil, fail(500, "Invalid workspace configuration.")
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", r.Header.Get("Authorization"))
	if stream {
		req.Header.Set("X-DashScope-SSE", "enable")
	}
	upstream, err := httpClient.Do(req)
	if err != nil {
		return nil, fail(502, "Could not reach Model Studio.")
	}
	return upstream, nil
}

func infer(r *http.Request, path string, input object) (result, *problem) {
	var res result
	upstream, p := requestModelStudio(r, path, input, false)
	if p != nil {
		return res, p
	}
	defer upstream.Body.Close()
	err := json.NewDecoder(io.LimitReader(upstream.Body, 8<<20)).Decode(&res)
	if upstream.StatusCode != 200 || res.Code != "" {
		status := upstream.StatusCode
		if status < 400 || status > 599 {
			status = 502
		}
		return res, fail(status, fmt.Sprintf("Model Studio returned %d (%s); request ID %s.", upstream.StatusCode, res.Code, res.RequestID))
	}
	if err != nil {
		return res, fail(502, "Invalid response from Model Studio.")
	}
	return res, nil
}

func timedTranscript(r *http.Request, path string, input object) (object, *problem) {
	upstream, p := requestModelStudio(r, path, input, true)
	if p != nil {
		return nil, p
	}
	defer upstream.Body.Close()
	if upstream.StatusCode != http.StatusOK {
		return nil, fail(502, fmt.Sprintf("Model Studio returned HTTP %d for timestamped transcription.", upstream.StatusCode))
	}
	sentences := map[int]asrSentence{}
	var text *string
	collect := func(event result) bool {
		if event.Code != "" {
			return false
		}
		if event.Output.Text != nil {
			text = event.Output.Text
		}
		for _, sentence := range event.Output.Sentences {
			if sentence.Final {
				sentences[sentence.ID] = sentence
			}
		}
		if sentence := event.Output.Sentence; sentence != nil && sentence.Final {
			sentences[sentence.ID] = *sentence
		}
		return true
	}
	if strings.HasPrefix(upstream.Header.Get("Content-Type"), "text/event-stream") {
		scanner := bufio.NewScanner(upstream.Body)
		scanner.Buffer(make([]byte, 8192), 8<<20)
		for scanner.Scan() {
			line, found := strings.CutPrefix(scanner.Text(), "data:")
			if !found {
				continue
			}
			line = strings.TrimSpace(line)
			if line == "" || line == "[DONE]" {
				continue
			}
			var event result
			if json.Unmarshal([]byte(line), &event) != nil || !collect(event) {
				return nil, fail(502, "Invalid timed transcription from Model Studio.")
			}
		}
		if scanner.Err() != nil {
			return nil, fail(502, "Timed transcription stream ended unexpectedly.")
		}
	} else {
		var event result
		if json.NewDecoder(io.LimitReader(upstream.Body, 8<<20)).Decode(&event) != nil || !collect(event) {
			return nil, fail(502, "Invalid timed transcription from Model Studio.")
		}
	}
	if text == nil {
		return nil, fail(502, "Model Studio returned no transcript.")
	}
	ids := make([]int, 0, len(sentences))
	for id := range sentences {
		ids = append(ids, id)
	}
	sort.Ints(ids)
	segments, words := []object{}, []object{}
	for _, id := range ids {
		sentence := sentences[id]
		if sentence.Start != nil && sentence.End != nil && *sentence.End > *sentence.Start && strings.TrimSpace(sentence.Text) != "" {
			segments = append(segments, object{"id": id, "start": float64(*sentence.Start) / 1000, "end": float64(*sentence.End) / 1000, "text": sentence.Text})
		}
		for _, word := range sentence.Words {
			if word.Start != nil && word.End != nil && *word.End > *word.Start && strings.TrimSpace(word.Text+word.Punctuation) != "" {
				words = append(words, object{"start": float64(*word.Start) / 1000, "end": float64(*word.End) / 1000, "word": word.Text + word.Punctuation})
			}
		}
	}
	if strings.TrimSpace(*text) != "" && len(segments) == 0 && len(words) == 0 {
		return nil, fail(502, "Model Studio returned text without timestamps.")
	}
	return object{"text": *text, "segments": segments, "words": words}, nil
}

var outputTypes = map[string]string{"wav": "audio/wav", "mp3": "audio/mpeg", "pcm": "application/octet-stream"}

// Model Studio can return a streaming WAV header even for a completed file.
// Finalize oversized chunk lengths so players and the gateway read the true duration.
func finalizeWAV(audio []byte) bool {
	if len(audio) < 12 || string(audio[:4]) != "RIFF" || string(audio[8:12]) != "WAVE" {
		return false
	}
	order := binary.LittleEndian
	for pos := 12; pos+8 <= len(audio); {
		size := int64(order.Uint32(audio[pos+4 : pos+8]))
		remaining := int64(len(audio) - pos - 8)
		if string(audio[pos:pos+4]) == "data" {
			if remaining == 0 {
				return false
			}
			if size == 0 || size > remaining {
				order.PutUint32(audio[pos+4:pos+8], uint32(remaining))
			}
			order.PutUint32(audio[4:8], uint32(len(audio)-8))
			return true
		}
		if size > remaining {
			return false
		}
		pos += 8 + int(size) + int(size%2)
	}
	return false
}

func speech(w http.ResponseWriter, r *http.Request) *problem {
	var input struct {
		Model, Input, Voice, Instructions string
		Speed                             *float64
		Format                            string `json:"response_format"`
		StreamFormat                      string `json:"stream_format"`
	}
	if json.NewDecoder(http.MaxBytesReader(w, r.Body, 128<<10)).Decode(&input) != nil || input.Model != speechModel || strings.TrimSpace(input.Input) == "" {
		return fail(400, "A valid speech model and nonempty input are required.")
	}
	if input.StreamFormat != "" && input.StreamFormat != "audio" {
		return fail(400, "Use non-streaming audio output.")
	}
	// OpenAI clients may require a voice field. The default is a placeholder;
	// callers can describe the desired voice using instructions or the prompt.
	switch input.Voice {
	case "", "alloy", "default", "auto":
	default:
		return fail(400, "Use voice=default and describe the voice in instructions.")
	}
	prompt := input.Input
	if input.Instructions != "" {
		prompt = input.Instructions + "\n" + prompt
	}
	if utf8.RuneCountInString(prompt) > 3000 {
		return fail(400, "The combined speech prompt exceeds 3000 characters.")
	}
	if input.Format == "" {
		input.Format = "mp3"
	}
	mediaType, ok := outputTypes[input.Format]
	if !ok {
		return fail(400, "Supported output formats: mp3, wav, pcm.")
	}
	params := object{"text_prompt": prompt, "format": input.Format}
	if input.Format == "pcm" {
		params["sample_rate"] = 24000
		params["channels"] = 1
	}
	if input.Speed != nil {
		if *input.Speed < 0.5 || *input.Speed > 2 {
			return fail(400, "Speed must be between 0.5 and 2.")
		}
		params["rate"] = *input.Speed
	}
	res, p := infer(r, "/audio/tts/SpeechSynthesizer", object{"model": speechModel, "input": params})
	if p != nil {
		return p
	}
	location, err := url.Parse(res.Output.Audio.URL)
	if err != nil || location.User != nil || location.Host != "dashscope-result-bj.oss-cn-beijing.aliyuncs.com" || (location.Scheme != "http" && location.Scheme != "https") {
		return fail(502, "Invalid audio download location.")
	}
	// Some signed OSS URLs use http. Their signatures also work over HTTPS.
	location.Scheme = "https"
	req, err := http.NewRequestWithContext(r.Context(), "GET", location.String(), nil)
	if err != nil {
		return fail(502, "Invalid audio file URL.")
	}
	download, err := httpClient.Do(req)
	if err != nil {
		return fail(502, "Audio file download failed.")
	}
	defer download.Body.Close()
	if download.StatusCode != 200 {
		return fail(502, "Audio file download failed.")
	}
	const maxAudio = 64 << 20
	audio, err := io.ReadAll(io.LimitReader(download.Body, maxAudio+1))
	if err != nil || len(audio) == 0 || len(audio) > maxAudio {
		return fail(502, "Incomplete or oversized audio file.")
	}
	if input.Format == "wav" && !finalizeWAV(audio) {
		return fail(502, "Invalid WAV file from Model Studio.")
	}
	w.Header().Set("Content-Type", mediaType)
	w.Write(audio)
	return nil
}

var inputTypes = map[string]string{"wav": "audio/wav", "mp3": "audio/mpeg", "mp4": "audio/mp4", "m4a": "audio/mp4", "ogg": "audio/ogg", "webm": "audio/webm", "flac": "audio/flac", "opus": "audio/opus", "aac": "audio/aac", "amr": "audio/amr", "mpeg": "audio/mpeg", "mpg": "audio/mpeg", "mov": "video/quicktime", "avi": "video/x-msvideo", "mkv": "video/x-matroska", "flv": "video/x-flv", "wma": "audio/x-ms-wma", "wmv": "video/x-ms-wmv"}

func transcribe(w http.ResponseWriter, r *http.Request) *problem {
	r.Body = http.MaxBytesReader(w, r.Body, maxUpload+(1<<20))
	if err := r.ParseMultipartForm(maxUpload + (1 << 20)); err != nil {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			return fail(413, "Audio exceeds the 25 MiB upload limit.")
		}
		return fail(400, "Expected a multipart audio upload.")
	}
	defer r.MultipartForm.RemoveAll()
	if r.PostFormValue("model") != transcriptionModel {
		return fail(400, "Invalid transcription model.")
	}
	format := r.PostFormValue("response_format")
	if format != "" && format != "text" && format != "json" && format != "verbose_json" {
		return fail(400, "Supported transcript formats: json, text, verbose_json.")
	}
	file, header, err := r.FormFile("file")
	if err != nil {
		return fail(400, "Audio file is required.")
	}
	defer file.Close()
	if header.Size > maxUpload {
		return fail(413, "Audio exceeds the 25 MiB upload limit.")
	}
	if header.Size == 0 {
		return fail(400, "Audio file is empty.")
	}
	ext := strings.TrimPrefix(strings.ToLower(filepath.Ext(header.Filename)), ".")
	mime, ok := inputTypes[ext]
	if !ok {
		return fail(400, "Unsupported audio file extension.")
	}
	audio, err := io.ReadAll(file)
	if err != nil {
		return fail(400, "Audio file could not be read.")
	}
	uri := "data:" + mime + ";base64," + base64.StdEncoding.EncodeToString(audio)
	messages := []object{}
	if prompt := r.PostFormValue("prompt"); prompt != "" {
		messages = append(messages, object{"role": "user", "content": []object{{"type": "input_text", "text": prompt}}})
	}
	messages = append(messages, object{"role": "user", "content": []object{{"type": "input_audio", "input_audio": object{"data": uri}}}})
	params := object{"format": ext}
	if language := r.PostFormValue("language"); language != "" {
		params["language_hints"] = []string{language}
	}
	const asrPath = "/aigc/multimodal-generation/generation"
	payload := object{"model": transcriptionModel, "input": object{"messages": messages}, "parameters": params}
	if format == "verbose_json" {
		result, p := timedTranscript(r, asrPath, payload)
		if p != nil {
			return p
		}
		reply(w, 200, result)
		return nil
	}
	res, p := infer(r, asrPath, payload)
	if p != nil {
		return p
	}
	if res.Output.Text == nil {
		return fail(502, "Model Studio returned no transcript.")
	}
	if format == "text" {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		io.WriteString(w, *res.Output.Text)
	} else {
		reply(w, 200, object{"text": *res.Output.Text})
	}
	return nil
}

func audioRoute(handler func(http.ResponseWriter, *http.Request) *problem) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if !strings.HasPrefix(r.Header.Get("Authorization"), "Bearer ") {
			reply(w, 401, object{"error": object{"message": "Missing bearer token."}})
			return
		}
		select {
		case concurrency <- struct{}{}:
			defer func() { <-concurrency }()
		default:
			reply(w, 429, object{"error": object{"message": "Audio service is busy."}})
			return
		}
		if p := handler(w, r); p != nil {
			reply(w, p.status, object{"error": object{"message": p.message, "type": "audio_error"}})
		}
	}
}

func main() {
	workspace := os.Getenv("BAILIAN_WORKSPACE")
	if !regexp.MustCompile(`^ws-[a-z0-9]+$`).MatchString(workspace) {
		log.Fatal("Invalid BAILIAN_WORKSPACE.")
	}
	endpoint = "https://" + workspace + ".cn-beijing.maas.aliyuncs.com/api/v1/services"
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(200) })
	mux.HandleFunc("GET /v1/models", func(w http.ResponseWriter, r *http.Request) {
		reply(w, 200, object{"object": "list", "data": []object{{"id": speechModel, "object": "model", "owned_by": "aliyun"}, {"id": transcriptionModel, "object": "model", "owned_by": "aliyun"}}})
	})
	mux.HandleFunc("POST /v1/audio/speech", audioRoute(speech))
	mux.HandleFunc("POST /v1/audio/transcriptions", audioRoute(transcribe))
	server := http.Server{Addr: ":8080", Handler: mux, ReadHeaderTimeout: 10 * time.Second, ReadTimeout: 90 * time.Second, WriteTimeout: 400 * time.Second, IdleTimeout: 60 * time.Second}
	log.Fatal(server.ListenAndServe())
}
