const prefix='hong-kong-guide-'+self.registration.scope
// Bump for changes to audio.js, the packs or the asset list.
const cacheName=prefix+'-v1'
const assets=['index.html','phone.css','list.js','field.js','data.js','model.js','calls.js','audio.js','app.js',
 ...Array.from({length:14},(_,i)=>'yue-'+i+'.bin')]
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await cache.addAll(assets.map(path=>new Request(path,{cache:'reload'})))
  await self.skipWaiting()
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys()){
   if(key.startsWith(prefix+'-v')&&key!==cacheName)await caches.delete(key)
  }
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
 const path=request.url.slice(self.registration.scope.length).split('?')[0]||'index.html'
 if(!assets.includes(path))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  if(path.endsWith('.bin')||path==='audio.js')return await cache.match(path)||fetch(request)
  try {
   const fresh=await fetch(request,{cache:'no-cache'})
   if(fresh.ok)await cache.put(path,fresh.clone()).catch(()=>{})
   return fresh
  } catch(error){
   const saved=await cache.match(path)
   if(saved)return saved
   throw error
  }
 })())
})
