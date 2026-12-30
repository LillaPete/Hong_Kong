const prefix='hong-kong-guide-'+self.registration.scope
const coreName=prefix+'-core-v1',mediaName=prefix+'-media-v1'
const assets={"hk-10.bin":"62b3c2a5ec76e281ffd450533fe527af8ca316d96860f85fa921ef43354e523e","calls.js":"a746f978db9d85145d0d7659c353a7f6cda5d9869c0d152bc7c0a875c32481c6","hk-13.bin":"beb0624bbca1a6c07a53731b5bf2f0723349242decbc4490e51538b6472fd7fb","hk-11.bin":"c125945f22b31963815246fe4746b58983e0b10c0d9b06799f1047546dcc699e","hk-00.bin":"5501fa187a5381fbd76871da45b3069353254b0331b14ac5c131d56c1af05222","hk-05.bin":"8c6d2da4c3f2dcf4c85cf195cc51447c5d10ce6e760d203a07b5d71ba39cfb8e","icon.png":"224f419bd7c3a7c91c0847250d97ad027572bab42a8559e9fb3fc4b356977aa2","hk-08.bin":"b30063f6a927ede1d32c01042a4e17b650b972c932dad74b4df08f778481f2d9","index.html":"0af75bb4c3878d91089fee3cf30d8951e2747dcd4419e34a5b9c68746cad1b92","hk-17.bin":"4239bee8ac3732f2106c7c513657ea15a6520ee680571105cb8389ba88f32137","hk-02.bin":"5be34e8dee3423ce15378184b8a22c2a5a06f0cdea1c579b040153bd268a0b72","manifest.webmanifest":"4fca22dbf4c16f655a19b7614d47642b47ce5812a6b5488fc305abd52d503c05","data.js":"64c79ae09526266152a132958b90c4c058be9e35a16ab827ebc7e6564de33965","app.js":"235af86e4934aa6c0c0fc5e7e7897cecd84bbbf666630831b11617d226f2afc3","hk-01.bin":"e7582d00d3725d864e13df39c664b843f3c5186ff94aef35b1315c2151a98d4f","hk-12.bin":"7eb288a2bd5c96cc6a89a0882fc7b17383d402ddfea980262e28c1a85feed78c","hk-14.bin":"69caa5f147d0b600cffdfe6c498b9254ccae0c4cc05cb30187449f043741511e","hk-09.bin":"28a91241ac579a831610921f69a46dbe6418d79996a96db48e3efde24182fc09","phone.css":"d9bb48aaa58bf9564d5a4c0898e17601de92f6f6dc7e424006455755c8bf8e1b","list.js":"4f00d430c99dff1894296c1bb526cda40d12b0e8988202fa9ed91464f3367dfe","hk-03.bin":"55d623b7d308c01efc20853e0a5e56155174e6c98177510fde2374855f5c92dd","hk-16.bin":"ed434d574b423a2132214afbb0e9e49f931938f6b53148ea1648baa4fcb478e8","model.js":"d32cf581d284a0fdc55292d8f45526bccd6bcc38f1f0a72f286b185561927101","field.js":"859e86224403ca3b854a525445e27c808b45d1f1c3384568c199c422359ba068","hk-15.bin":"7052a59ade9f359243dfab30d98fc9a223b37788144760145a79d04828dc29c1","hk-04.bin":"ac4827faed61c60830c55288ea558aed0f62bdea17f9f838977acc68304e48ac","hk-06.bin":"448a9a9375c075c665663b98e3e4f49b54078a62a875b2bdcf11c4a7f6a9d7b6","offline.js":"5147c023d55ec4d50b0f6a9e7560c2e91b4bd4f9aa2ecd46322c37bf13a1a698","hk-07.bin":"dbbd008a9ce56e9d722d0e8dd30fd37c218491689757119c200eb8a47c068baf"}
const coreKey=path=>new URL(path+'?__hk_core='+assets[path],self.registration.scope).href
const sha=async buffer=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))].map(n=>n.toString(16).padStart(2,'0')).join('')
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const core=await caches.open(coreName), old=await caches.open(prefix+'-v9')
 for(const path of Object.keys(assets)){
  if(await core.match(coreKey(path)))continue
  let response=await old.match(new URL(path,self.registration.scope).href)
  if(!response||await sha(await response.clone().arrayBuffer())!==assets[path]){
   response=await fetch(new URL(path,self.registration.scope),{cache:'reload'})
   if(!response.ok||await sha(await response.clone().arrayBuffer())!==assets[path])throw Error('Core file invalid: '+path)
  }
  await core.put(coreKey(path),response)
 }
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const core=await caches.open(coreName), keep=new Set(Object.keys(assets).map(coreKey))
 for(const request of await core.keys())if(!keep.has(request.url))await core.delete(request)
 for(const name of await caches.keys())if(name.startsWith(prefix+'-v'))await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('message',event=>{
 if(!['hk-offline-repair','hk-offline-status'].includes(event.data?.type)||!event.ports[0])return
 event.waitUntil((async()=>{
  const cache=await caches.open(coreName), paths=Object.keys(assets)
  if(event.data.type==='hk-offline-repair'){for(const path of paths){if(await cache.match(coreKey(path)))continue;try{const response=await fetch(new URL(path,self.registration.scope),{cache:'reload'});if(response.ok&&await sha(await response.clone().arrayBuffer())===assets[path])await cache.put(coreKey(path),response)}catch{}}}
  const keys=new Set((await cache.keys()).map(r=>r.url)),count=paths.filter(path=>keys.has(coreKey(path))).length
  event.ports[0].postMessage({count,total:paths.length,ready:count===paths.length})
 })())
})
async function rangeResponse(request,response){
 const range=request.headers.get('range')
 if(!range||response.type==='opaque')return response
 const match=/^bytes=(\d*)-(\d*)$/.exec(range)
 if(!match||(!match[1]&&!match[2]))return response
 const blob=await response.blob(), size=blob.size
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))
 const end=match[1]&&match[2]?Math.min(Number(match[2]),size-1):size-1
 if(start>=size||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':response.headers.get('content-type')||'audio/mpeg','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+size,'Accept-Ranges':'bytes'}})
}
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 if(req.url.startsWith(self.registration.scope)){
  const path=req.url.slice(self.registration.scope.length).split('?')[0]||'index.html'
  if(Object.hasOwn(assets,path)){
   event.respondWith((async()=>{
    const c=await caches.open(coreName), saved=await c.match(coreKey(path))
    if(saved)return saved
    const fresh=await fetch(new URL(path,self.registration.scope),{cache:'reload'})
    if(fresh.ok&&await sha(await fresh.clone().arrayBuffer())===assets[path])await c.put(coreKey(path),fresh.clone())
    return fresh
   })());return
  }
 }
 const verify=url.searchParams.has('__hk_verify')
 if(verify)url.searchParams.delete('__hk_verify')
 // Explicit reload bypasses saved media; ordinary viewing uses the full local copy.
 if(req.cache==='reload'&&!verify)return
 event.respondWith((async()=>{
  const cache=await caches.open(mediaName)
  const saved=await cache.match(url.href,{ignoreVary:true})
  if(saved)return rangeResponse(req,saved)
  if(verify)return Response.error()
  return fetch(req)
 })())
})
