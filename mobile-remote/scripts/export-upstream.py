#!/usr/bin/env python3
"""Record fork changes as reviewable files; never stage/reset the user's worktree."""
from pathlib import Path
import subprocess, shutil, json, hashlib
root=Path(__file__).resolve().parents[1]
manifest={}
for name in ['dsh-go','ds-harness-remote']:
 source=root/'upstream'/name; target=root/'overrides'/name
 changed=subprocess.check_output(['git','diff','--name-only','HEAD','-z'],cwd=source).decode().split('\0')
 extra=subprocess.check_output(['git','ls-files','--others','--exclude-standard','-z'],cwd=source).decode().split('\0')
 files=[];deleted=[]
 for relative in sorted(set(changed+extra)-{''}):
  path=source/relative
  if not path.exists():deleted.append(relative);continue
  if path.is_dir():continue
  output=target/relative;output.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(path,output)
  files.append({'path':relative,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
 manifest[name]={'files':files,'deleted':deleted}
(root/'overrides/manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Exported fork modifications:',', '.join(f'{k}: {len(v["files"])} files, {len(v["deleted"])} removals' for k,v in manifest.items()))
