from pathlib import Path
import base64
r=Path(__file__).resolve().parents[1]
s=(r/'index.html').read_text().replace('<link rel="manifest" href="manifest.webmanifest">','');s=s.replace('<link rel="stylesheet" href="style.css">','<style>'+ (r/'style.css').read_text().replace("url('assets/cover-banner.png')","url('data:image/png;base64,"+base64.b64encode((r/'assets/cover-banner.png').read_bytes()).decode()+"')")+'</style>')
for f in ['world','render','audio','main']:
 s=s.replace(f'<script src="src/{f}.js"></script>', '<script>\n'+(r/f'src/{f}.js').read_text()+'\n</script>')
(r/'JUGAR.html').write_text(s)
