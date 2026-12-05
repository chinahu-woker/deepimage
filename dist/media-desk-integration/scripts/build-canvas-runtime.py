"""Package desktop UI assets once, alongside the local transcription helper."""
import argparse
import gzip
import hashlib
import io
import json
from pathlib import Path
import subprocess
import tarfile
import tempfile

plugin = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("output", type=Path)
parser.add_argument("--source", type=Path, default=plugin.parent / "toonflow-integration")
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(dir=args.output) as scratch:
    scratch = Path(scratch)
    helper = scratch / "transcribe"
    subprocess.run(["xcrun", "swiftc", "-target", "arm64-apple-macos13.0", "-O", "-parse-as-library",
                    str(plugin / "media-desk/src/transcribe-video.swift"), "-o", str(helper)], check=True)
    archive = scratch / "canvas.tgz"
    with archive.open("wb") as output, gzip.GzipFile(fileobj=output, mode="wb", filename="", mtime=0, compresslevel=6) as gz, tarfile.open(fileobj=gz, mode="w|") as tar:
        entries = []
        for directory, prefix in [(plugin / "media-desk/studio-canvas", "ui/studio-canvas"),
                                  (plugin / "media-desk/toonflow/freeCutDist", "ui/freeCut")]:
            if not directory.is_dir():
                raise ValueError(f"Missing built UI assets: {directory}")
            for path in sorted(directory.rglob("*")):
                relative = path.relative_to(directory)
                # Vite copies FreeCut's public directory into its canvas output.
                # The editor is served separately and belongs in the archive once.
                if relative.parts[0] == "freeCut" or path.suffix == ".map":
                    continue
                if path.is_file():
                    entries.append((path, str(Path(prefix) / relative)))
        for path, name in [*entries, (helper, "bin/transcribe")]:
            if path.is_symlink() or any(part in {"node_modules", ".git", ".env"} for part in Path(name).parts):
                raise ValueError(f"Unexpected runtime input: {name}")
            data = path.read_bytes()
            entry = tarfile.TarInfo(name)
            entry.size = len(data)
            entry.mode = 0o755 if path == helper else 0o644
            tar.addfile(entry, io.BytesIO(data))
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    filename = f"canvas-{digest}.tgz"
    archive.replace(args.output / filename)
    (args.output / "runtime.json").write_text(json.dumps({"canvas": filename, "sha256": digest, "ui": 1}, indent=2) + "\n")
    print(filename)
