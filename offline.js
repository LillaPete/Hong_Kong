/* The media cache is deliberately independent of the application version. */
(() => {
const $=id=>document.getElementById(id)
const mediaName='hong-kong-guide-'+new URL('./',location.href).href+'-media-v1'
const items=new Map()
const add=(url,type,alternate)=>{if(url&&/^https?:/.test(url)){url=new URL(url).href;items.set(url,{url,type,alternate})}}
profiles.forEach(p=>add(p.image,'photo'))
plumages.flat().forEach(p=>add(p.image,'photo',p.original))
Object.values(birdCalls).forEach(c=>add(c[1],'call'))
const all=[...items.values()]
const dialog=$('offlineBox'), button=$('offlineToggle')
let busy=false, paused=false, failures=0, checkId=0
const stateKey='hk-offline-media-v1'
let meta={}
try {meta=JSON.parse(localStorage.getItem(stateKey)||'{}')}catch{}
const save=()=>{try{localStorage.setItem(stateKey,JSON.stringify(meta))}catch{}}
const status=t=>$('offlineMessage').textContent=t
const mb=n=>n>=1073741824?(n/1073741824).toFixed(2)+' GB':(n/1048576).toFixed(1)+' MB'
const verifyURL=url=>{const u=new URL(url);u.searchParams.set('__hk_verify','1');return u.href}
const sha=async buf=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',buf))].map(n=>n.toString(16).padStart(2,'0')).join('')
const timedFetch=async(url,options)=>{const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),45000);try{return await fetch(url,{...options,signal:ctl.signal})}finally{clearTimeout(timer)}}
const imageOK=url=>new Promise(resolve=>{const img=new Image(), timer=setTimeout(()=>finish(false),15000);function finish(v){clearTimeout(timer);img.onload=img.onerror=null;resolve(v)}img.onload=()=>finish(img.naturalWidth>0);img.onerror=()=>finish(false);img.src=verifyURL(url)})
async function coreStatus(repair=false){
 if(!navigator.serviceWorker?.controller)return null
 return new Promise(resolve=>{const channel=new MessageChannel(), timeout=setTimeout(()=>resolve(null),repair?45000:2500);channel.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data)};navigator.serviceWorker.controller.postMessage({type:repair?'hk-offline-repair':'hk-offline-status'},[channel.port2])})
}
async function refresh(){
 const id=++checkId
 if(!('caches' in window)){status('Offline storage is unavailable in this browser.');return}
 const cache=await caches.open(mediaName), keys=new Set((await cache.keys()).map(r=>r.url))
 if(id!==checkId)return
 const photo=all.filter(i=>i.type==='photo'), calls=all.filter(i=>i.type==='call')
 const count=group=>group.filter(i=>keys.has(i.url)&&meta[i.url]?.verified).length
 const pc=count(photo),cc=count(calls)
 $('offlinePhotos').textContent=pc+' / '+photo.length
 $('offlineCalls').textContent=cc+' / '+calls.length
 $('offlineProgress').max=all.length;$('offlineProgress').value=pc+cc
 const core=await coreStatus()
 $('offlineCore').textContent=core?core.count+' / '+core.total+' files': 'Preparing app'
 const complete=pc===photo.length&&cc===calls.length&&core?.ready
 button.classList.toggle('ready',!!complete);button.title=complete?'Offline guide ready':'Offline downloads';button.setAttribute('aria-label',button.title)
 $('offlineDownload').textContent=complete?'Verify & repair':'Download all / repair'
 const estimate=await navigator.storage?.estimate?.().catch(()=>null)
 $('offlineStorage').textContent=estimate?mb(estimate.usage||0)+' used · '+mb(estimate.quota||0)+' browser allowance':'Storage estimate unavailable'
 const persistent=await navigator.storage?.persisted?.().catch(()=>false)
 $('offlinePersistence').textContent=persistent?'Persistent storage granted':'Persistent storage not granted'
 $('offlinePersist').hidden=!!persistent||!navigator.storage?.persist
 if(!busy && dialog.open && complete)status('Ready for offline use. All listed files are present.')
}
async function persist(){
 const promise=navigator.storage?.persist?.()
 if(promise)try{const granted=await promise;status(granted?'Persistent storage granted.':'iPhone has not granted persistent storage. Keep the app installed and verify before travelling.')}catch{}
 await refresh()
}
function setBusy(v){busy=v;paused=false;['offlineDownload','offlineVerify','offlineImport','offlineClearPhotos','offlineClearCalls'].forEach(id=>$(id).disabled=v);$('offlinePause').hidden=!v}
async function check(cache,item){
 const response=await cache.match(item.url,{ignoreVary:true})
 if(!response){delete meta[item.url];return false}
 if(item.type==='photo'){
  if(await imageOK(item.url)){meta[item.url]={verified:true};return true}
 }else if(response.type!=='opaque'&&response.ok){
  const buf=await response.arrayBuffer()
  if(buf.byteLength&&meta[item.url]?.sha256===await sha(buf)){meta[item.url].verified=true;return true}
 }
 await cache.delete(item.url);delete meta[item.url];return false
}
async function fetchPhoto(cache,item){
 for(const url of [item.url,item.alternate].filter(Boolean)){
  try{
   const response=await timedFetch(url,{mode:'no-cors',cache:'reload',credentials:'omit'})
   if(response.type!=='opaque'&&!response.ok)continue
   await cache.put(item.url,response)
   if(await imageOK(item.url)){meta[item.url]={verified:true};return true}
   await cache.delete(item.url)
  }catch(e){if(e.name==='QuotaExceededError')throw e}
 }
 return false
}
let blockedHosts=new Set()
async function fetchCall(cache,item){
 const host=new URL(item.url).host
 if(blockedHosts.has(host))return false
 let response
 try{response=await timedFetch(item.url,{mode:'cors',cache:'reload',credentials:'omit'})}catch(e){if(e.name==='TypeError')blockedHosts.add(host);return false}
 if(!response.ok)return false
 const buf=await response.arrayBuffer()
 if(!buf.byteLength||!/^audio\//i.test(response.headers.get('content-type')||''))return false
 const digest=await sha(buf)
 await cache.put(item.url,new Response(buf,{headers:{'Content-Type':response.headers.get('content-type'),'Accept-Ranges':'bytes'}}))
 meta[item.url]={verified:true,sha256:digest,bytes:buf.byteLength}
 return true
}
async function run(download){
 if(busy)return
 if(!navigator.serviceWorker?.controller){status('Please reload the guide once while online before downloading.');return}
 if(download)navigator.storage?.persist?.().catch(()=>{})
 setBusy(true);failures=0;blockedHosts=new Set()
 let done=0;const cache=await caches.open(mediaName), queue=[...all]
 try{
  if(download)await coreStatus(true)
  async function worker(){
   while(queue.length&&!paused){
    const item=queue.shift()
    let ok=await check(cache,item)
    if(!ok&&download&&!paused)ok=item.type==='photo'?await fetchPhoto(cache,item):await fetchCall(cache,item)
    if(!ok)failures++
    done++;save()
    status((download?'Checking / downloading':'Verifying')+' '+done+' / '+all.length+' · '+failures+' unavailable')
    if(done%5===0)await refresh()
   }
  }
  const results=await Promise.allSettled([worker().catch(e=>{paused=true;throw e}),worker().catch(e=>{paused=true;throw e})]);const rejected=results.find(r=>r.status==='rejected');if(rejected)throw rejected.reason
  if(paused)status('Paused. Completed files are kept. Tap Download all / repair to resume.')
  else if(failures)status(failures+' files not available offline. '+(blockedHosts.size?'Import the bird-call pack for audio. ':'')+'Tap Download all / repair to retry missing files.')
  else status('All media verified and ready for offline use.')
 }catch(e){paused=true;status(e.name==='QuotaExceededError'?'Storage full. Free space and resume.':'Download interrupted. Completed files are kept.')}
 finally{save();setBusy(false);await refresh()}
}
async function importPack(file){
 if(!file||busy)return
 if(!navigator.serviceWorker?.controller){status('Reload the app while online before importing.');return}
 setBusy(true);let count=0
 try{
  const head=await file.slice(0,12).arrayBuffer()
  if(new TextDecoder().decode(head.slice(0,8))!=='HKBIRD1\n')throw Error('Not a Hong Kong bird-call pack.')
  const length=new DataView(head).getUint32(8)
  if(length>2000000||12+length>file.size)throw Error('Invalid pack header.')
  const manifest=JSON.parse(await file.slice(12,12+length).text())
  if(manifest.version!==1||!Array.isArray(manifest.records))throw Error('Unsupported pack format.')
  let offset=12+length
  const cache=await caches.open(mediaName)
  for(const record of manifest.records){
   if(paused)break
   if(!Number.isSafeInteger(record.size)||record.size<=0||offset+record.size>file.size)throw Error('Incomplete pack.')
   const start=offset;offset+=record.size
   record.url=new URL(record.url).href
   if(items.get(record.url)?.type!=='call')continue
   if(meta[record.url]?.sha256===record.sha256&&await check(cache,items.get(record.url))){count++;continue}
   const buf=await file.slice(start,offset).arrayBuffer()
   if(await sha(buf)!==record.sha256)throw Error('Damaged recording in pack.')
   await cache.put(record.url,new Response(buf,{headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes'}}))
   meta[record.url]={sha256:record.sha256,bytes:record.size,verified:true};save();count++
   status('Importing bird calls · '+count+' / '+manifest.records.length)
   if(count%5===0)await refresh()
  }
  if(!paused&&offset!==file.size)throw Error('Pack size does not match manifest.')
  status(paused?'Import paused. Existing calls kept.':'Imported and verified '+count+' bird calls.')
 }catch(e){status('Import stopped: '+e.message)}
 finally{setBusy(false);await refresh();$('offlineFile').value=''}
}
async function clear(type){
 if(busy||!confirm('Remove downloaded '+(type==='photo'?'photographs':'bird calls')+' from this device? The guide and pronunciations will remain.'))return
 const cache=await caches.open(mediaName)
 for(const item of all.filter(i=>i.type===type)){await cache.delete(item.url);delete meta[item.url]}
 save();status('Downloaded files removed.');await refresh()
}
button.onclick=()=>{dialog.showModal();refresh()}
$('offlineClose').onclick=()=>dialog.close()
$('offlineDownload').onclick=()=>run(true)
$('offlineVerify').onclick=()=>run(false)
$('offlinePause').onclick=()=>{paused=true;status('Pausing after current files…')}
$('offlinePersist').onclick=persist
$('offlineClearPhotos').onclick=()=>clear('photo')
$('offlineClearCalls').onclick=()=>clear('call')
$('offlineImport').onclick=()=>$('offlineFile').click()
$('offlineFile').onchange=e=>importPack(e.target.files[0])
navigator.serviceWorker?.addEventListener('controllerchange',refresh)
window.addEventListener('online',refresh)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
refresh()
})()
