#!/usr/bin/env python3
"""Archive current PC source and mobile project without runtime or signing data."""
from pathlib import Path
import tarfile, json, os, io
root=Path(__file__).resolve().parents[1]
config=json.loads((root/'pc-source.json').read_text())
pc=(root/config['root']).resolve()
output=root/'artifacts/deepoperation-0.2.5-mobile-source-private.tar.gz'
skip={'.git','node_modules','.cache','.dart_tool','.gradle','build','artifacts','signing','dist','.idea','.vscode','__pycache__','.release-keys'}
skip_files={'local.properties','key.properties','.env','.flutter-plugins-dependencies'}
entries=['src','assets','locale','tests','scripts','client.js','client.integrated.js','package.json','package-lock.json','pnpm-lock.yaml','cordis.patch.yml','README.md','README.zh.md','LICENSE','xiaohongshu-plugin/src','xiaohongshu-plugin/client.js','xiaohongshu-plugin/package.json','xiaohongshu-plugin/package-lock.json','xiaohongshu-plugin/scripts','xiaohongshu-plugin/bin','xiaohongshu-plugin/third_party']
def files(base):
 if base.is_file():yield base;return
 if not base.is_dir():return
 for directory,dirs,names in os.walk(base,followlinks=False):
  dirs[:]=[n for n in dirs if n not in skip]
  for name in names:
   p=Path(directory)/name
   if name in skip_files or name.endswith(('.jks','.keystore','.pem','.key')):continue
   if name.startswith('.env') and name!='.env.example':continue
   if not p.is_symlink():yield p
with tarfile.open(output,'w:gz',compresslevel=6) as tar:
 for prefix,base,selections in [('pc',pc,[pc/e for e in entries]),('mobile-remote',root,[root])]:
  for selected in selections:
   for p in files(selected):
    rel=p.relative_to(base).as_posix()
    if '/dsh-go/site/' in rel or '/dsh-go/docs/assets/' in rel:continue
    name='deepoperation-0.2.5-mobile-source/'+prefix+'/'+rel
    if prefix=='mobile-remote' and rel=='pc-source.json':
     data=json.dumps({**config,'root':'../pc','releaseDirectory':None},indent=2).encode();info=tarfile.TarInfo(name);info.size=len(data);tar.addfile(info,io.BytesIO(data))
    else:tar.add(p,arcname=name,recursive=False)
print(output)
