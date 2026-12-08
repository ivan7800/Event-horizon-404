from pathlib import Path
r=Path(__file__).resolve().parents[1]
s=(r/'index.html').read_text().replace('<link rel="manifest" href="manifest.webmanifest">','');s=s.replace('<link rel="stylesheet" href="style.css">','<style>'+ (r/'style.css').read_text()+'</style>')
for f in ['world','render','audio','main']:
 s=s.replace(f'<script src="src/{f}.js"></script>', '<script>\n'+(r/f'src/{f}.js').read_text()+'\n</script>')
(r/'JUGAR.html').write_text(s)
