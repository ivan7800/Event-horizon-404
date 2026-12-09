"""Deterministic standalone Windows/Linux archive, without development dependencies."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import hashlib
root=Path(__file__).resolve().parents[1]
out=root/'dist';out.mkdir(exist_ok=True)
files=['JUGAR.html','start-linux.sh','start-windows.bat','docs/MANUAL.md','docs/CREDITS.md','docs/OMEGA-REPORT.md','icon.svg']
file=out/'EVENT-HORIZON-404-RC5.zip'
with ZipFile(file,'w',compression=ZIP_DEFLATED,compresslevel=9) as z:
 for name in sorted(files):
  info=ZipInfo('EVENT-HORIZON-404-RC5/'+name,date_time=(2026,12,8,0,0,0));info.compress_type=ZIP_DEFLATED;info.external_attr=(0o755 if name.endswith('.sh') else 0o644)<<16
  z.writestr(info,(root/name).read_bytes())
sha=hashlib.sha256(file.read_bytes()).hexdigest()
(out/'SHA256.txt').write_text(sha+'  '+file.name+'\n');print(file.name,sha)
