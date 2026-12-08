"""Exercise both actual renderers in a headless browser, without third-party JS."""
import os, shutil, subprocess, tempfile
from pathlib import Path
from html.parser import HTMLParser

root = Path(__file__).resolve().parents[1]
chrome = next((shutil.which(x) for x in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser') if shutil.which(x)), None)
if not chrome:
    raise SystemExit('Chromium/Chrome is required for this QA gate')
scripts = '\n'.join('<script>\n'+(root/'src'/f'{name}.js').read_text()+'\n</script>' for name in ('world','render'))
probe = r"""
<script>
try {
 const canvas=document.querySelector('#gl'),compat=document.querySelector('#fallback');
 const s=newState(true,true,true);s.lamp=true;s.stage=1;s.weapon='pistol';s.inventory.pistol=true;
 const web=new StationRenderer(canvas);web.draw(s);
 const gl=web.gl;
 if(gl.getError()!==gl.NO_ERROR)throw new Error('WebGL draw error');
 const pixels=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
 const colors=new Set();for(let i=0;i<pixels.length;i+=64)colors.add(pixels[i]+','+pixels[i+1]+','+pixels[i+2]);
 if(colors.size<15)throw new Error('WebGL image lacks variation: '+colors.size);
 s.weapon='cutter';s.inventory.cutter=true;s.flash=.07;web.draw(s);
 if(gl.getError()!==gl.NO_ERROR)throw new Error('WebGL cutter draw error');
 const fallback=new CompatibilityRenderer(compat);fallback.draw(s);
 const p=fallback.ctx.getImageData(0,0,compat.width,compat.height).data;
 const c=new Set();for(let i=0;i<p.length;i+=64)c.add(p[i]+','+p[i+1]+','+p[i+2]);
 if(c.size<15)throw new Error('Canvas image lacks variation: '+c.size);
 document.querySelector('#result').textContent='EH_SMOKE_OK webgl='+colors.size+' canvas='+c.size;
} catch(e) { document.querySelector('#result').textContent='EH_SMOKE_FAIL '+e.stack; }
</script>"""
class Result(HTMLParser):
    def __init__(self):
        super().__init__()
        self.inside=False
        self.value=''
    def handle_starttag(self,tag,attrs):
        if tag=='pre' and ('id','result') in attrs:
            self.inside=True
    def handle_endtag(self,tag):
        if tag=='pre':
            self.inside=False
    def handle_data(self,data):
        if self.inside:self.value+=data
with tempfile.TemporaryDirectory() as tmp:
    page=Path(tmp)/'smoke.html'
    page.write_text('<!doctype html><meta charset="utf-8"><canvas id="gl" style="width:640px;height:360px"></canvas><canvas id="fallback" style="width:640px;height:360px"></canvas><pre id="result">NOT_RUN</pre>'+scripts+probe)
    cmd=[chrome,'--headless=new','--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-first-run','--disable-background-networking','--user-data-dir='+str(Path(tmp)/'profile'),'--virtual-time-budget=3000','--dump-dom',page.as_uri()]
    run=subprocess.run(cmd,capture_output=True,text=True,timeout=90)
    result=Result();result.feed(run.stdout)
    print(result.value)
    if run.returncode or not result.value.startswith('EH_SMOKE_OK'):
        print(run.stderr[-4000:])
        raise SystemExit('Renderer smoke test failed')
