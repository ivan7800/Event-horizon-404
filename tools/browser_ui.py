"""Browser acceptance check on the real published shell; no external Python dependencies."""
import base64
import functools
import http.server
import json
import os
import shutil
import socket
import struct
import subprocess
import tempfile
import threading
import time
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
CHROME = next((shutil.which(x) for x in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser') if shutil.which(x)), None)
if not CHROME:
    raise SystemExit('Chrome required')

class CDP:
    """Minimal local RFC6455 client for Chrome DevTools JSON messages."""
    def __init__(self, url):
        u=urlparse(url)
        self.sock=socket.create_connection((u.hostname,u.port),timeout=30)
        self.file=self.sock.makefile('rb')
        self.seq=0
        self.sock.sendall(('GET '+u.path+' HTTP/1.1\r\nHost: '+u.netloc+'\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: '+base64.b64encode(os.urandom(16)).decode()+'\r\nSec-WebSocket-Version: 13\r\n\r\n').encode())
        status=self.file.readline()
        if b' 101 ' not in status:
            raise RuntimeError(status)
        while self.file.readline() not in (b'\r\n',b''):
            pass
    def send_frame(self,data,opcode=1):
        mask=os.urandom(4)
        n=len(data)
        header=bytes([0x80|opcode,0x80|(n if n<126 else 126 if n<65536 else 127)])
        if n>=126:header+=struct.pack('!H' if n<65536 else '!Q',n)
        self.sock.sendall(header+mask+bytes(v^mask[i%4] for i,v in enumerate(data)))
    def read_exact(self,n):
        data=self.file.read(n)
        if len(data)!=n:raise EOFError('DevTools closed')
        return data
    def read_message(self):
        chunks=[]
        while True:
            a,b=self.read_exact(2)
            n=b&127
            if n==126:n=struct.unpack('!H',self.read_exact(2))[0]
            elif n==127:n=struct.unpack('!Q',self.read_exact(8))[0]
            mask=self.read_exact(4) if b&128 else None
            data=self.read_exact(n)
            if mask:data=bytes(v^mask[i%4] for i,v in enumerate(data))
            opcode=a&15
            if opcode==8:raise EOFError('DevTools closed')
            if opcode==9:
                self.send_frame(data,10)
                continue
            if opcode==10:continue
            chunks.append(data)
            if a&128:return json.loads(b''.join(chunks))
    def call(self,method,**params):
        self.seq+=1
        seq=self.seq
        self.send_frame(json.dumps({'id':seq,'method':method,'params':params}).encode())
        while True:
            msg=self.read_message()
            if msg.get('id')==seq:
                if 'error' in msg:raise RuntimeError(msg['error'])
                return msg.get('result',{})
    def js(self,expression):
        r=self.call('Runtime.evaluate',expression=expression,returnByValue=True,awaitPromise=True)
        if 'exceptionDetails' in r:raise RuntimeError(r['exceptionDetails'])
        return r.get('result',{}).get('value')
    def wait(self,expression,timeout=25):
        end=time.monotonic()+timeout
        last=None
        while time.monotonic()<end:
            try:
                last=self.js(expression)
                if last:return last
            except RuntimeError as e:last=str(e)
            time.sleep(.15)
        raise AssertionError(f'Browser condition timed out: {expression}; last={last}')
    def close(self):
        self.file.close()
        self.sock.close()

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

with tempfile.TemporaryDirectory() as tmp:
    temp=Path(tmp)
    site=temp/'site'/'Event-horizon-404'
    site.mkdir(parents=True)
    for name in ('index.html','style.css','JUGAR.html','sw.js','manifest.webmanifest','icon.svg'):
        shutil.copy2(ROOT/name,site/name)
    shutil.copytree(ROOT/'src',site/'src')
    shutil.copytree(ROOT/'assets',site/'assets')
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(temp/'site')))
    thread=threading.Thread(target=server.serve_forever,daemon=True)
    thread.start()
    base=f'http://127.0.0.1:{server.server_port}/Event-horizon-404/'
    profile=temp/'profile'
    log=(temp/'chrome.log').open('w+')
    proc=subprocess.Popen([CHROME,'--headless=new','--no-sandbox','--disable-dev-shm-usage','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+str(profile),'--window-size=960,720','about:blank'],stdout=log,stderr=log)
    cdp=None
    stopped=False
    try:
        until=time.monotonic()+25
        while not (profile/'DevToolsActivePort').exists():
            if proc.poll() is not None or time.monotonic()>until:raise RuntimeError('Chrome startup failed')
            time.sleep(.1)
        port=(profile/'DevToolsActivePort').read_text().splitlines()[0]
        with urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list',timeout=10) as response:
            targets=json.load(response)
        cdp=CDP(next(x['webSocketDebuggerUrl'] for x in targets if x['type']=='page'))
        cdp.call('Page.enable')
        cdp.call('Page.navigate',url=base+'?renderer=canvas')
        cdp.wait("document.querySelector('#view')?.dataset.backend==='canvas2d'")
        cdp.wait("!!navigator.serviceWorker.controller && document.querySelector('#offline-status')?.textContent.includes('preparado')")
        cdp.js("HTMLCanvasElement.prototype.requestPointerLock=function(){return Promise.resolve()};document.querySelector('#sound').checked=false;document.querySelector('#start').click();true")
        cdp.wait("!document.querySelector('#hud').hidden && document.querySelector('#goal').textContent.length>0")
        def key(code):
            cdp.js(f"window.dispatchEvent(new KeyboardEvent('keydown',{{code:'{code}'}}));window.dispatchEvent(new KeyboardEvent('keyup',{{code:'{code}'}}));true")
        key('KeyQ')
        cdp.wait("document.querySelector('#abyss-status').textContent.includes('ACTIVO')")
        key('KeyK')
        cdp.wait("!!localStorage.getItem('event-horizon-404-survival-v1')")
        key('KeyK')
        cdp.wait("!!localStorage.getItem('event-horizon-404-survival-v1-backup')")
        key('KeyJ')
        cdp.wait("!document.querySelector('#research-panel').hidden")
        cdp.js("document.querySelector('#research-close').click();true")
        cdp.wait("!document.querySelector('#hud').hidden")
        key('Escape')
        cdp.wait("!document.querySelector('#menu').hidden")
        cdp.js("localStorage.setItem('event-horizon-404-survival-v1','invalid');document.querySelector('#load').click();true")
        cdp.wait("document.querySelector('#message').textContent.includes('RESPALDO RECUPERADA')")
        key('Escape')
        cdp.wait("!document.querySelector('#menu').hidden")
        cdp.js("let el=document.querySelector('#quality');el.value='low';el.dispatchEvent(new Event('change'));true")
        cdp.wait("JSON.parse(localStorage.getItem('event-horizon-404-settings-v1')).quality==='low'")
        print('EH_UI_OK start scanner journal manual-save backup recovery settings',flush=True)
        # Stop the real origin. Subsequent navigation must be served by its service worker.
        server.shutdown()
        server.server_close()
        stopped=True
        cdp.call('Page.navigate',url=base+'index.html?renderer=canvas&offline=1')
        cdp.wait("location.search.includes('offline=1') && document.querySelector('#view')?.dataset.backend==='canvas2d' && !!navigator.serviceWorker.controller")
        cdp.wait("document.querySelector('#quality').value==='low' && !document.querySelector('#load').hidden")
        print('EH_OFFLINE_OK origin stopped; game shell, local settings and backup available',flush=True)
    except Exception:
        log.seek(0)
        print(log.read()[-4000:])
        raise
    finally:
        if cdp:cdp.close()
        proc.terminate()
        try:proc.wait(timeout=10)
        except subprocess.TimeoutExpired:proc.kill();proc.wait()
        log.close()
        if not stopped:server.shutdown();server.server_close()
