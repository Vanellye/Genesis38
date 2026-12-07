const CACHE="genesis38-creature-atelier-v7";
const FILES=["./","./index.html","./style.css","./app.js","./genesis-registry.json","./manifest.webmanifest","./quantum-lab.css","./server-hub.js","./server-hub.css","./quantum-simulator.js","./quantum-lab.js","./quantum-orchestrator.js","./QUANTUM_LAB.md","./care-atelier.js","./ethicus.js","./identity-marks.js"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener("fetch",event=>{if(event.request.method!=="GET")return;event.respondWith(caches.match(event.request).then(hit=>hit||fetch(event.request).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));return response})))});
