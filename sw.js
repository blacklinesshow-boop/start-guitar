const CACHE='start-guitar-v107-pwa1';const ASSETS=['./','./index.html','./preparo-cap02-v107.mp3','./preparo-cap06-v107.mp3','./preparo-cap07-base-v107.mp3','./preparo-cap07-harmonia-v107.mp3','./preparo-cap07-ritmo-v107.mp3','./cap14-ouvir-quatro-v104.mp3','./cap14-ouvir-um-v104.mp3','./cap14-pratica-v104.mp3','./cap14-sequencias-v104.webp','./cap13-a-full-v103.mp3','./cap13-a-v103.mp3','./cap13-am-full-v103.mp3','./cap13-c-v103.mp3','./cap13-corda-abafada-v103.webp','./cap13-d-v103.mp3','./cap13-e-full-v103.mp3','./cap13-e-v103.mp3','./cap13-em-full-v103.mp3','./cap13-g-v103.mp3','./cap13-mi-menor-maior-v103.webp','./cap13-pratica-v103.mp3','./cap12-pratica-v102.mp3','./cap12-troca-v102.mp3','./cap12-trocas-de-acordes-v102.webp','./cap11-am-v101.mp3','./cap11-em-v101.mp3','./cap11-pratica-v101.mp3','./cap11-primeiros-acordes-v101.webp','./cap10-a-mesma-letra-v100.webp','./cap10-mi-maior-v099.mp3','./cap10-mi-menor-v099.mp3','./cap10-nota-mi-v099.mp3','./cap10-pratica-v099.mp3','./cap10-troca-v099.mp3','./cap09-contagem-pratica-02-v098.mp3','./cap09-duas-v098.mp3','./cap09-palheta-na-subida-v098.webp','./cap09-pratica-v098.mp3','./cap09-ritmo-v098.mp3','./cap09-uma-v098.mp3','./cap08/art/pulso-continua.webp?v=097','./cap08/clips/mao-antes.mp3?v=097','./cap08/clips/mao-junto.mp3?v=097','./cap08/clips/pratica-1.mp3?v=097','./cap08/clips/pratica-2.mp3?v=097','./cap07/arte-01.webp','./cap07/arte-02.webp','./cap07/clips/altura-A.mp3','./cap07/clips/altura-B.mp3','./cap07/clips/base-2.mp3','./cap07/clips/cheio-1.mp3','./cap07/clips/cheio-2.mp3','./cap07/clips/descida.mp3','./cap07/clips/duracao-A.mp3','./cap07/clips/duracao-B.mp3','./cap07/clips/frase-2.mp3','./cap07/clips/harmonia.mp3','./cap07/clips/intensidade-A.mp3','./cap07/clips/intensidade-B.mp3','./cap07/clips/melodia.mp3','./cap07/clips/pausa-1.mp3','./cap07/clips/pausa-2.mp3','./cap07/clips/subida.mp3','./cap07/clips/timbre-A.mp3','./cap07/clips/timbre-B.mp3','./cap06-1.webp','./cap06-2.webp','./cap06-3.webp','./cap06-4.webp','./cap06-5.webp','./cap05-1.webp','./cap05-2.webp','./cap05-3.webp','./cap04-1.webp','./cap04-2.webp','./cap04-3.webp','./cap04-4.webp','./cap03-1.webp','./cap03-2.webp','./cap03-3.webp','./cap03-4.webp','./cap02-1.webp','./cap02-2.webp','./cap02-3.webp','./cap02-4.webp','./cap02-5.webp','./brand-v067.webp','./icon-192-v020.png?v=067','./auth-v064.js','./manifest.json','./guitar-art.webp','./rh-bank-v062.webp','./rh-studio-v062.webp','./instrument-v047.webp','./guitar88-1.webp','./guitar88-2.webp','./guitar88-3.webp','./guitar88-4.webp','./guitar88-5.webp','./guitar88-6.webp','./guitar88-7.webp','./guitar88-8.webp','./hero-v021.webp','./module-0.webp','./module-1.webp','./module-2.webp','./module-3.webp','./module-4.webp','./module-5.webp','./module-6.webp','./icon-192-v020.png','./icon-512-v020.png','./audio/corda-1.mp3','./audio/corda-2.mp3','./audio/corda-3.mp3','./audio/corda-4.mp3','./audio/corda-5.mp3','./audio/corda-6.mp3','./audio/acorde-Am.mp3','./audio/acorde-C.mp3','./audio/acorde-D.mp3','./audio/acorde-Em.mp3','./audio/acorde-G.mp3','./audio/nota-F4.mp3','./audio/nota-G4.mp3','./audio/nota-F2.mp3','./audio/nota-G2.mp3'];
// Validate and serve the versioned chapter media without caching an HTML fallback.
const lessonMedia=path=>path.startsWith('./cap08/')||path.startsWith('./cap09-')||path.startsWith('./cap10-')||path.startsWith('./cap11-')||path.startsWith('./cap12-')||path.startsWith('./cap13-')||path.startsWith('./cap14-')||path.startsWith('./preparo-cap');
const MEDIA08=new Map(ASSETS.filter(lessonMedia).map(path=>[
 new URL(path,self.location.href).href,(path.includes('.mp3?')||path.endsWith('.mp3'))?'audio/mpeg':'image/webp'
]));
function valid08(response,type){
 return !!response&&response.status===200&&response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()===type;
}
async function installCache(){
 const cache=await caches.open(CACHE);
 await cache.addAll(ASSETS.filter(path=>!lessonMedia(path)).map(path=>new Request(path,{cache:'reload'})));
 // An early deployment can respond to a missing file with an HTML page and status 200.
 // Never save that as art or audio. A later online request can populate a missed asset.
 await Promise.all([...MEDIA08].map(async ([url,type])=>{
  try{
   const response=await fetch(url,{cache:'reload'});
   if(valid08(response,type))await cache.put(url,response);
  }catch{}
 }));
}
function mediaRange(range,size,type){
 const m=/^bytes=(\d*)-(\d*)$/i.exec(range.trim());
 if(!m||(!m[1]&&!m[2]))return null;
 const a=m[1]?Number(m[1]):null,b=m[2]?Number(m[2]):null;
 const start=a===null?Math.max(0,size-b):a;
 const end=a===null||b===null?size-1:Math.min(size-1,b);
 const headers=new Headers({'Content-Type':type,'Accept-Ranges':'bytes'});
 if(start>=size||start>end){
  headers.set('Content-Range','bytes */'+size);headers.set('Content-Length','0');
  return {response:new Response(null,{status:416,headers})};
 }
 headers.set('Content-Range','bytes '+start+'-'+end+'/'+size);
 headers.set('Content-Length',String(end-start+1));
 return {start,end,headers};
}
async function serve08(request,type){
 const cache=await caches.open(CACHE);
 const range=request.headers.get('Range');
 // Leave conditional and complex range requests to the origin.
 if(range&&(type!=='audio/mpeg'||request.headers.has('If-Range')||!/^bytes=(?:\d+-\d*|-\d+)$/i.test(range.trim())))
  return fetch(request);
 let cached=await cache.match(request.url);
 if(!valid08(cached,type))cached=null;
 if(cached){
  if(!range)return cached;
  const bytes=await cached.arrayBuffer();
  const part=mediaRange(range,bytes.byteLength,type);
  return part.response||new Response(bytes.slice(part.start,part.end+1),{status:206,headers:part.headers});
 }
 const response=await fetch(request,{cache:'reload'});
 if(range&&response.status===416)return response;
 if(range&&response.status===206&&response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()===type)return response;
 if(!valid08(response,type))return new Response(null,{status:502});
 // Keep only a complete, correctly typed file. If the server ignored Range,
 // make a standards-shaped 206 from the very same bytes rather than a 200.
 try{await cache.put(request.url,response.clone());}catch{}
 if(!range)return response;
 const bytes=await response.arrayBuffer(),part=mediaRange(range,bytes.byteLength,type);
 return part.response||new Response(bytes.slice(part.start,part.end+1),{status:206,headers:part.headers});
}

self.addEventListener('install',e=>e.waitUntil(installCache().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('start-guitar-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;const kind=MEDIA08.get(new URL(e.request.url).href);if(kind){e.respondWith(serve08(e.request,kind));return;}if(e.request.mode==='navigate'){e.respondWith(fetch(e.request,{cache:"no-cache"}).catch(()=>caches.match('./index.html')));return;}e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request,{cache:"no-cache"})));});