"""Capture real renderers in explicitly prepared scenes; never a human playthrough."""
import json, os, shutil, subprocess, tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
chrome=next((shutil.which(x) for x in ('google-chrome','chromium','chromium-browser') if shutil.which(x)),None)
if not chrome: raise SystemExit('Chromium required')
out=root/'docs'/'qa-rc5';out.mkdir(exist_ok=True)
scripts='\n'.join('<script>'+ (root/'src'/f'{n}.js').read_text()+'</script>' for n in ('world','render'))
scenes={
 'observatory':"Object.assign(s,{x:34.5,z:13,yaw:0,stage:2,weapon:'pulse'});",
 'custodian':"s.campaign.step=1;Object.assign(s,{x:10.5,z:40.5,yaw:Math.PI,stage:2,weapon:'shotgun'});const e=s.enemies.find(e=>e.id==='custodian');Object.assign(e,{x:10.5,z:45.5,windup:.8,attackAim:{x:s.x,z:s.z}});",
 'horizon':"s.campaign.step=5;Object.assign(s,{x:22.5,z:79.5,yaw:Math.PI,stage:2,weapon:'gravity'});const e=s.enemies.find(e=>e.id==='anchor');Object.assign(e,{x:22.5,z:84,windup:1,attackAim:{x:s.x,z:s.z}});",
 'medical':"s.campaign.step=1;Object.assign(s,{x:10.5,z:46.5,yaw:-.5,stage:2,weapon:'cutter'});",
 'engineering':"Object.assign(s,{x:13.5,z:16,yaw:0,stage:1,weapon:'pistol'});"
}
with tempfile.TemporaryDirectory() as tmp:
 for name,setup in scenes.items():
  file=Path(tmp)/(name+'.html')
  probe="""const s=newState(true,true,true);s.time=12;s.visualQuality='balanced';s.fov=73;SETUP
if(blocked(s,s.x,s.z))throw Error('QA camera inside solid');const r=new StationRenderer(document.querySelector('canvas'));const times=[];for(let i=0;i<8;i++){const start=performance.now();r.draw(s);r.gl.finish();times.push(performance.now()-start);}const ext=r.gl.getExtension('WEBGL_debug_renderer_info');document.querySelector('pre').textContent=JSON.stringify({scene:NAME,renderer:ext?r.gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unavailable',cpuGpuSyncMs:times,staticVertices:r.static.length/10,submittedVertices:r.deckRanges[deckOf(s)].count,error:r.gl.getError()});""".replace('SETUP',setup).replace('NAME',json.dumps(name))
  file.write_text('<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#03090f}canvas{width:100vw;height:100vh;display:block}pre{position:absolute;left:8px;top:8px;color:#acc;font:10px monospace;max-width:90vw;white-space:pre-wrap;background:#07101bd9}</style><canvas></canvas><pre>Prepared QA scene</pre>'+scripts+'<script>'+probe+'</script>')
  cmd=[chrome,'--headless=new','--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-first-run','--disable-background-networking','--user-data-dir='+str(Path(tmp)/name),'--window-size=1280,720','--virtual-time-budget=1500','--screenshot='+str(out/(name+'.png')),'--dump-dom',file.as_uri()]
  run=subprocess.run(cmd,capture_output=True,text=True,timeout=90)
  if run.returncode or not (out/(name+'.png')).exists():raise RuntimeError(run.stderr[-2000:])
  import re,html
  report=html.unescape(re.search(r'<pre>(.*?)</pre>',run.stdout,re.S).group(1))
  json.loads(report)
  (out/(name+'.json')).write_text(report+'\n');print(report,flush=True)
