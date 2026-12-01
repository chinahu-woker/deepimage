"""Build the portable Toonflow workspace from the integrated sources and compiled web assets."""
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
source = args.source.resolve()
args.output.mkdir(parents=True, exist_ok=True)
files = set()
for raw in subprocess.check_output(["git", "-C", source, "ls-files", "-co", "--exclude-standard", "-z"]).split(b"\0"):
    name = raw.decode()
    parts = Path(name).parts
    if any(part in {".git", "node_modules"} or part.startswith(".env") or part == ".npmrc" for part in parts):
        continue
    if Path(name).suffix.lower() in {".pem", ".key", ".pfx", ".db", ".sqlite", ".map"}:
        continue
    if not name or not (source / name).is_file():
        continue
    if (name in {"package.json", "bun.lock", "tsconfig.base.json", "LICENSE"} or
            name.startswith(("patches/", "apps/server/src/", "packages/")) or
            name.startswith("apps/") and name.endswith(("/package.json", "/tsconfig.json"))):
        files.add(name)
for group in ("web", "nodes", "tools", "ext"):
    directory = source / "build" / group
    if not directory.is_dir() or not any(directory.iterdir()):
        raise ValueError(f"Missing canvas build: {directory}")
    files.update(p.relative_to(source).as_posix() for p in directory.rglob("*") if p.is_file() and p.name != ".DS_Store" and p.suffix != ".map")
if "build/web/index.html" not in files:
    raise ValueError("Missing canvas web entry")
if not {"build/web/freeCut/index.html", "build/web/freeCut/LICENSE"}.issubset(files):
    raise ValueError("Build FreeCut and Toonflow Web before packaging the canvas runtime")

with tempfile.TemporaryDirectory(dir=args.output) as scratch:
    scratch = Path(scratch)
    helper = scratch / "transcribe"
    subprocess.run(["xcrun", "swiftc", "-target", "arm64-apple-macos13.0", "-O", "-parse-as-library",
                    str(plugin / "media-desk/src/transcribe-video.swift"), "-o", str(helper)], check=True)
    archive = scratch / "canvas.tgz"
    with archive.open("wb") as output, gzip.GzipFile(fileobj=output, filename="", mtime=0, compresslevel=6) as gz, tarfile.open(fileobj=gz, mode="w|") as tar:
        entries = [(source / name, "canvas/" + name) for name in sorted(files)]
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
    (args.output / "runtime.json").write_text(json.dumps({"canvas": filename, "sha256": digest}, indent=2) + "\n")
    print(filename)
