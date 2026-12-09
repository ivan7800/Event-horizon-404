'use strict';
const ROOT=new URL(self.registration.scope);
const PREFIX='eh404:'+ROOT.pathname+':';
const CACHE=PREFIX+'1.0.0-rc.5';
const ASSETS=['./','index.html','style.css','src/world.js','src/render.js','src/audio.js','src/main.js','JUGAR.html','manifest.webmanifest','icon.svg','assets/cover-banner.png'];
const URLS=ASSETS.map(p=>new URL(p,ROOT).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(URLS))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==ROOT.origin)return;
 let key=url.href;
 if(req.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===new URL('index.html',ROOT).pathname))key=new URL('index.html',ROOT).href;
 if(!URLS.includes(key))return;
 event.respondWith(caches.open(CACHE).then(async cache=>{const hit=await cache.match(key);return hit||fetch(req);}));
});
