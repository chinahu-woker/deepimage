#!/usr/bin/env python3
"""Download the official NDK into the isolated project toolchain, with checksum."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib, subprocess, xml.etree.ElementTree as ET, zipfile, os, json
root=Path(__file__).resolve().parents[1]/'.cache'
url='https://dl.google.com/android/repository/'
manifest=root/'android-repository.xml'
subprocess.run(['curl','-fLsS','--connect-timeout','15','--max-time','60',url+'repository2-3.xml','-o',str(manifest)],check=True)
tree=ET.parse(manifest)
archive=next(a for a in tree.iter('archive') if a.findtext('complete/url')=='android-ndk-r28c-darwin.zip')
size=int(archive.findtext('complete/size'));checksum=archive.findtext('complete/checksum');kind=archive.find('complete/checksum').attrib.get('type','sha1')
parts=[];chunk=(size+7)//8
for i,start in enumerate(range(0,size,chunk)):parts.append((root/f'ndk.part-{i}',start,min(start+chunk-1,size-1)))
def fetch(part):
 p,start,end=part
 if not p.exists() or p.stat().st_size!=end-start+1:
  subprocess.run(['curl','-fLsS','--retry','2','--connect-timeout','15','--max-time','240','--range',f'{start}-{end}',url+'android-ndk-r28c-darwin.zip','-o',str(p)],check=True)
 if p.stat().st_size!=end-start+1:raise RuntimeError('Unexpected NDK range length')
 print(f'NDK part {start//chunk+1}/8 ready',flush=True)
with ThreadPoolExecutor(max_workers=8) as executor:list(executor.map(fetch,parts))
output=root/'android-ndk-r28c-darwin.zip';digest=hashlib.new(kind)
with output.open('wb') as writer:
 for p,_,_ in parts:
  with p.open('rb') as reader:
   while data:=reader.read(1024*1024):writer.write(data);digest.update(data)
if digest.hexdigest()!=checksum:raise RuntimeError('NDK checksum mismatch')
target=root/'toolchain'
with zipfile.ZipFile(output) as z:
 z.extractall(target)
 for info in z.infolist():
  p=target/info.filename;mode=info.external_attr>>16
  if mode & 0o111:p.chmod(p.stat().st_mode | 0o111)
  if (mode & 0o170000)==0o120000:
   link=p.read_text();p.unlink();p.symlink_to(link)
(root/'ndk-download.json').write_text(json.dumps({'url':url+'android-ndk-r28c-darwin.zip','algorithm':kind,'checksum':checksum,'bytes':size},indent=2))
print('Verified and extracted official NDK r28c',flush=True)
