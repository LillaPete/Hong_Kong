// Run with Node 22+ from any working directory. No API, install or network required.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const src=read('../app.js')
function section(a,b){
 const l=src.indexOf(a),r=src.indexOf(b,l)
 assert(l>=0&&r>l,'Scoring engine changed. Check '+a)
 return src.slice(l,r)
}
const engine=[read('../list.js'),read('../field.js'),read('../data.js').split('const optionArt=')[0],
 section('const refs=','function scheduleDraw'),section('const sizeWeight','const pairedTraits'),
 section('const colourCode','function paintSwatches'),section('const related=','const cardCache=')].join('\n')
const mode=process.argv[2]||'live'
assert(['live','soft','proposed','combined','rarity','balanced','balancedLive'].includes(mode))
let code=engine
function replace(a,b){assert(code.includes(a));code=code.replace(a,b)}
if(['soft','combined','rarity'].includes(mode)){
 replace('distance<=.25','distance<=.35')
 replace('1-5*(distance-.10)','1-3*(distance-.10)')
 replace('2-4*distance','2-distance/.35')
}
if(mode.startsWith('balanced')){
 // Use a species-relative margin. Keep full credit to 10%, taper to zero at 40%.
 replace('gap/cm','gap/(cm<p.lo?p.lo:p.hi)')
 replace('distance<=.25','distance<=.4')
 replace('Math.max(.25,1-5*(distance-.10))','Math.max(0,1-(distance-.10)/.30)')
 replace('2-4*distance','1-(distance-.4)/.25')
}
if(['proposed','combined','rarity','balanced'].includes(mode)){
 replace('const weights=entries.map(([name])=>traitWeights[name])','const weights=[2,12,12,5,4,8,5,5,8,4,4,12]')
 replace("zones.map(zone=>zone==='Bill'||zone==='Legs'?9:6)",'[8,8,7,7,4,4,6,4,4,9,8]')
}
if(mode==='rarity'){
 // Give the rarest exact clues up to 1.6 times their base weight.
 replace('for(const r of ranking){',`
 for(const clue of clues){
  const share=clue[0].reduce((sum,x)=>sum+(x===2),0)/profiles.length
  clue[1]*=Math.max(.75,Math.min(1.6,Math.log2(1/Math.max(.01,share))/2.5))
 }
 for(const r of ranking){`)
}
const run=()=> {
 const names=entries.map(e=>e[0]).concat(zones.map(z=>z+' colour'),'Length')
 const n=profiles.length
 assert.equal(new Set(read('photos.txt').trim().split('\n').map(s=>s.split(' ')[0])).size,50)
 assert.equal(n,442)
 assert.equal(new Set(profiles.map(p=>p.id)).size,n)
 const stats={},confusions=new Map(),loss={},perBird={},photos=[]
 let trials=0
 let seed=1741
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const sample=a=>a[Math.floor(random()*a.length)]
 function shuffled(a){
  a=a.slice()
  for(let j=a.length-1;j>0;j--){const k=Math.floor(random()*(j+1));[a[k],a[j]]=[a[j],a[k]]}
  return a
 }
 const field=(p,i)=>i===23?(p.lo+p.hi)/2:i>=12?sample(p.c[i-12]):p.t[i]==null?null:bucket(i,p.t[i])
 function wrong(p,i,v){
  if(i===23)return Math.min(183,Math.max(7,v*((v>100||v>15&&random()<.5) ? .65 : 1.35)))
  if(i>=12)return sample(profiles.map(q=>q.c[i-12][0]).filter(c=>c&&!p.c[i-12].includes(c)))
  return sample(traitScores[i].map((table,j)=>table[profileIndex.get(p)]===2?null:j).filter(j=>j!=null))
 }
 function add(dest,k,r){
  const a=dest[k]??={n:0,first:0,three:0,five:0,rank:0,missing:0,tied:0,display5:0}
  a.n++;a.first+=r.first;a.three+=r.three;a.five+=r.five;a.rank+=r.rank;a.missing+=+r.missing;a.tied+=+(r.tie>1);a.display5+=+(r.display<=5)
 }
 function test(p,inputs,scenario){
  choices=entries.map(()=>[]);colors=zones.map(()=>[]);sizes=[]
  for(const [i,v] of inputs){
   if(i===23)sizes=[v]
   else if(i>=12)colors[i-12]=[v]
   else choices[i]=[labels[i]?v*(entries[i][1].length-1)/4:v]
  }
  scoreBirds()
  const j=ranking.findIndex(r=>r.p===p),r=ranking[j]
  if(mode==='live'&&trials++%29===0){
   const d=compare(p)
   assert(Math.abs(d.score*2-r.score)<1e-6)
   for(const k of ['match','close','different'])assert.equal(r[k],d.counts[k])
  }
  const missing=r.score<=0
  let start=j,end=j+1
  while(start>0&&compareRank(r,ranking[start-1])===0)start--
  while(end<n&&compareRank(r,ranking[end])===0)end++
  const tie=end-start
  const hit=k=>missing?0:Math.max(0,Math.min(1,(k-start)/tie))
  const out={first:hit(1),three:hit(3),five:hit(5),rank:missing?n+1:(start+1+end)/2,display:missing?n+1:j+1,tie:missing?0:tie,missing}
  if(scenario)add(stats,scenario,out)
  if(['Three','Five','Eight','One error','Two errors'].includes(scenario)){
   add(perBird,p.bird[4],out)
   // Split first-place confusion over tied leaders, excluding cases tied with the target.
   if(start>0&&ranking[0].score>0){
    let m=1
    while(m<n&&compareRank(ranking[0],ranking[m])===0)m++
    for(let a=0;a<m;a++){
     const k=p.bird[4]+' → '+ranking[a].p.bird[4]
     confusions.set(k,(confusions.get(k)||0)+1/m)
    }
   }
  }
  return out
 }
 for(const p of profiles){
  const pool=names.map((_,i)=>i).filter(i=>i===23||(i<12?p.t[i]!=null:p.c[i-12].length))
  for(let rep=0;rep<6;rep++){
   const x=shuffled(pool).slice(0,8).map(i=>[i,field(p,i)])
   for(const [scenario,k] of [['Three',3],['Five',5],['Eight',8]])test(p,x.slice(0,k),scenario)
   const dirty=x.slice()
   for(let j=0;j<2;j++){
    const [i,v]=dirty[j]
    dirty[j]=[i,wrong(p,i,v)]
    assert.notEqual(dirty[j][1],v)
    const out=test(p,dirty,j?'Two errors':'One error')
    if(!j)add(loss,names[i],out)
   }
  }
  for(const [scenario,indices] of Object.entries({
   'No colours':pool.filter(i=>i<12||i===23),
   'Shape only':pool.filter(i=>i<9),
   'Colour only':pool.filter(i=>i>=12&&i<23),
   'All known':pool
  }))test(p,indices.map(i=>[i,field(p,i)]),scenario)
  const core=[1,2,5,8,18,21,22].map(i=>[i,field(p,i)])
  for(const error of [0,-10,10,-20,20,-30,30,-40,40]){
   const size=Math.min(183,Math.max(7,field(p,23)*(1+error/100)))
   const out=test(p,core.concat([[23,size]]),'Size '+error+'%')
   if(error)add(stats,'Size ±'+Math.abs(error)+'%',out)
  }
 }
 for(const row of read('photos.txt').trim().split('\n')){
  const [id,t,c]=row.split(' '),p=profiles.find(x=>x.id===+id),x=[]
  assert(p.url&&t.length===12&&c.length===11)
  for(let i=0;i<12;i++)if(t[i]!=='-'){
   const v=parseInt(t[i],16)
   assert(traitScores[i][v]);x.push([i,v])
  }
  for(let i=0;i<11;i++)if(c[i]!=='-'){
   assert(key.includes(c[i]));x.push([12+i,Object.keys(palette)[key.indexOf(c[i])]])
  }
  const out=test(p,x,'Photos'),winner=ranking[0].p.bird[4]
  const rows=compare(p).rows.filter(r=>r.observed!=null)
  const deltas=x.map(([i])=>{
   const minus=test(p,x.filter(([k])=>i!==k))
   return {name:names[i],change:minus.rank-out.rank,five:minus.five-out.five}
  })
  for(const err of [0,-.2,.2,-.3,.3]){
   const cm=Math.max(7,Math.min(183,field(p,23)*(1+err)))
   test(p,x.concat([[23,cm]]),'Photo + simulated size '+Math.abs(err*100)+'%')
  }
  photos.push({target:p.bird[4],url:p.url,winner,...out,rows,deltas})
 }
 // Select from remaining fields using only the current candidate list.
 const advice={},asked={}
 if(mode==='live')for(const p of profiles)for(let rep=0;rep<4;rep++){
  const fields=names.slice(0,23).map((_,i)=>i)
  const initial=shuffled(fields.filter(i=>i!==11)).slice(0,3).map(i=>[i,field(p,i)])
  const before=test(p,initial)
  add(advice,'Start',before)
  const top=ranking.filter(r=>r.score>0).slice(0,20)
  const available=fields.filter(i=>!initial.some(([j])=>i===j))
  function information(i){
   const counts=new Map()
   let known=0
   for(const {p:q} of top){
    const options=i<12?(q.t[i]==null?[]:[q.t[i]]):q.c[i-12]
    if(options.length)known++
    for(const v of options)counts.set(v,(counts.get(v)||0)+1/options.length)
   }
   let bits=0
   for(const count of counts.values())bits-=count/known*Math.log2(count/known)
   return bits*known/top.length
  }
  const suggested=available.map(i=>[i,information(i)]).sort((a,b)=>b[1]-a[1])[0][0]
  asked[names[suggested]]=(asked[names[suggested]]||0)+1
  for(const [name,i] of [['Random',sample(available)],['Suggested',suggested]]){
   const v=field(p,i)
   add(advice,name,v==null?before:test(p,initial.concat([[i,v]])))
  }
 }
 fs.writeFileSync(mode+'.json',JSON.stringify({advice,asked,stats,photos,loss,perBird,pairs:[...confusions].sort((a,b)=>b[1]-a[1]).slice(0,30)}))
 console.log(mode,stats.Photos)
}
new Function('read','fs','assert','mode',code+'\n;('+run.toString()+')()')(read,fs,assert,mode)
