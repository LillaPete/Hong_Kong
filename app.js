const photoURL=p=>p.image
const refs=[['Goldcrest',9,0],['Blue Tit',12,6],['House Sparrow',16,11],['Starling',21,7],['Collared Dove',32,12],['Coot',38,1],['Avocet',43,2],['Magpie',46,4],['Buzzard',53,3],['Mallard',55,8],['Greylag Goose',83,5],['Golden Eagle',90,9],['White-tailed eagle',97,10],['Canada Goose',101,13]]
const nearest=x=>refs.reduce((a,b)=>Math.abs(b[1]-x)<Math.abs(a[1]-x)?b:a)
let lengthCm=null,colors,chosen
const entries=Object.entries(traits).map(([n,x])=>[n,x.split('|')])
const middleSize=32,anchors=[7,9,16,32,55,101,183],stops=[0,5,25,50,75,95,100]
function project(value,from,to){
 const x=Math.max(from[0],Math.min(value,from[from.length-1]))
 const end=Math.max(1,from.findIndex(n=>n>=x))
 return to[end-1]+(x-from[end-1])*(to[end]-to[end-1])/(from[end]-from[end-1])
}
function sizeAt(position){return Math.round(project(position,stops,anchors)*10)/10}
function sizePosition(cm){return project(cm,anchors,stops)}
function rangeText(p){return (p.lo===p.hi?p.lo:p.lo+'–'+p.hi)+' cm'}
let previousStep=0,frame=0
function toggleBird(){
 if(idview.hidden){page(0);stepTo(previousStep);return}
 stepTo(idview.dataset.step==='4'?previousStep:4)
}
const labels={
 0:['Slim','Lean','Average','Stocky','Plump'],
 1:['Stubby','Short','Head length','Long','Very long'],
 3:['Tucked','Short','Medium','Long','Swan-like'],
 4:['Stub','Short','Medium','Long','Trailing'],
 6:['Tiny','Short','Medium','Long','Stilt-like']
}
function description(i,x){return labels[i][Math.round(4*x/(entries[i][1].length-1))]}
function scheduleDraw(){
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw(true)})
}
function finishDrag(){cancelAnimationFrame(frame);frame=0;draw();rank()}

function stepTo(n){
 if(n!==4)previousStep=n
 birdToggle.setAttribute('aria-expanded',String(n!==4))
 idview.dataset.step=n
 dock.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('on',n===i);b.setAttribute('aria-pressed',String(n===i))})


 window.scrollTo(0,0)
}
function page(n){birdToggle.setAttribute("aria-expanded",String(!n&&idview.dataset.step!=="4"));idview.hidden=!!n;names.hidden=!n;document.querySelectorAll('nav [data-page]').forEach((b,i)=>b.classList.toggle('on',n==i));if(n)catalog();scrollTo(0,0)}
function resetAll(){if(idview.hidden)page(0);stepTo(0);colors=zones.map(()=>[]);chosen=entries.map(()=>null);controls();setSize(null)}
function setSize(x,drag=false){
 lengthCm=x;if(!drag)size.value=sizePosition(x??middleSize);
 sz.textContent=x?'≈ '+Math.round(x)+' cm':'32 cm · unset'
 sz.textContent=nearest(x??middleSize)[0]+' · '+sz.textContent
 size.setAttribute('aria-valuetext',sz.textContent)
 if(drag)scheduleDraw();else finishDrag()
}
function controls(){
 const html=entries.map(([n,opts],i)=>{
  const sliding=!!labels[i],max=opts.length-1,pos=chosen[i]??max/2
  const label=sliding?description(i,pos)+(chosen[i]==null?' · unset':''):''
  const slider=sliding?'<input type=range aria-label="'+n+'" aria-valuetext="'+label+'" min=0 max="'+max+'" step="0.01" value="'+pos+'" oninput="slide(this,'+i+')" onchange="finishDrag()">':''
  const buttons=(labels[i]||opts).map((o,j)=>{
   const value=sliding?max*j/4:j,active=chosen[i]!=null&&(sliding?description(i,pos)===o:chosen[i]===j)
   const art=optionArt[i],name=o==='Cone'?'Conical':o
   const attrs=art?'aria-label="'+name+'" title="'+name+'" ':''
   return '<button '+attrs+'aria-pressed="'+active+'" class="'+(active?'on':'')+'" onclick="choose('+i+','+value+')">'+(art?optionIcon(i,j):o)+'</button>'
  }).join('')
  return '<div class=control><label>'+n+(sliding?'<output>'+label+'</output>':'')+'</label>'+slider+'<div role="group" aria-label="'+n+'" class="'+(sliding?'scale':'tiles'+(optionArt[i]?' illustrated':''))+'">'+buttons+'</div></div>'
 })
 shape.innerHTML=html.slice(0,9).join('');context.innerHTML=html.slice(9).join('')
 arrangeTiles(shape);arrangeTiles(context)
 paintSwatches()
}
const swatchRows=[[9,0,5,6,7,8],[1,2,3,10,4]]
const colourCode=c=>palette[c]||c
const rgbOf=c=>colourCode(c).slice(1).match(/../g).map(h=>parseInt(h,16))
// Oklab distances keep a custom shade separate from its coarse matching family.
function lab(c){
 const [r,g,b]=rgbOf(c).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 const l=Math.cbrt(.41222147*r+.53633254*g+.05144599*b)
 const m=Math.cbrt(.2119035*r+.68069955*g+.10739696*b)
 const s=Math.cbrt(.08830246*r+.28171884*g+.6299787*b)
 return [.21045426*l+.79361779*m-.00407205*s,1.9779985*l-2.4285922*m+.4505937*s,.025904*l+.7827718*m-.8086758*s]
}
const families=Object.keys(palette).map(c=>[c,lab(c)])
function family(c){
 if(palette[c])return c
 const t=lab(c)
 let best=Infinity,name
 for(let [key,v] of families){
  const d=v.reduce((acc,x,i)=>acc+((i?1:.7)*(x-t[i]))**2,0)
  if(d<best){best=d;name=key}
 }
 return name
}
function paintSwatches(){
 for(let row=0;row<2;row++){
  const el=document.getElementById(row?'swBottom':'swTop')
  if(!el.children.length)el.innerHTML=swatchRows[row].map(i=>'<button type=button data-zone="'+i+'" aria-haspopup="dialog" onclick="pick('+i+')"><span></span></button>').join('')
  for(let b of el.children){
   let i=+b.dataset.zone,cs=colors[i]
   b.classList.toggle('hasColour',cs.length>0)
   b.setAttribute('aria-label',zones[i]+', '+(cs.join(', ')||'unknown'))
   b.firstChild.style.background=cs.length===0?'':cs.length===1?colourCode(cs[0]):'linear-gradient(90deg,'+cs.map((c,j)=>colourCode(c)+' '+100*j/cs.length+'% '+100*(j+1)/cs.length+'%').join(',')+')'
  }
 }
}
// Use a point inside the visible patch, even when its centroid falls outside.
let targets=[]
function findTargets(){
 const sums=zones.map(()=>[0,0,0]),best=zones.map(()=>Infinity)
 targets=zones.map(()=>null)
 const step=W===960?2:1
 for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step){
  let a=sums[hit[y*W+x]]
  if(a){a[0]+=x;a[1]+=y;a[2]++}
 }
 for(const a of sums)if(a[2]){a[0]/=a[2];a[1]/=a[2]}
 for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step){
  let k=y*W+x,n=hit[k],a=sums[n]
  if(!a)continue
  let d=(a[0]-x)**2+(a[1]-y)**2
  if(d>=best[n])continue
  for(let r=2*step;r<=12*step;r+=2*step){
   if(hit[k-r]!==n||hit[k+r]!==n||hit[k-r*W]!==n||hit[k+r*W]!==n){d+=(14*step-r)**2*5;break}
  }
  if(d<best[n]){best[n]=d;targets[n]=[x/W,y/H]}
 }
}
function linkSwatches(){
 if(!view||!targets.length)return
 const svg=document.getElementById('leaders'),frame=svg.getBoundingClientRect(),r=bird.getBoundingClientRect()
 if(!frame.width||!r.width)return
 // Equal arc lengths on an ellipse keep neighbouring touch targets apart.
 const rx=frame.width/2-22,ry=frame.height/2-22
 const arc=[],lines=[],order=[9,1,0,5,6,7,8,4,10,3,2]
 let length=0
 for(let j=0;j<=360;j++){
  const a=Math.PI*(1.035+j/180),x=frame.width/2+rx*Math.cos(a),y=frame.height/2+ry*Math.sin(a)
  if(j)length+=Math.hypot(x-arc[j-1].x,y-arc[j-1].y)
  arc.push({x,y,length})
 }
 let k=0
 document.querySelectorAll('.swatches button').forEach(b=>{
  const n=+b.dataset.zone,t=targets[n],s=length*order.indexOf(n)/order.length
  k=0
  while(arc[k].length<s)k++
  const {x,y}=arc[k]
  b.style.left=x+'px';b.style.top=y+'px'
  if(!t)return
  const u=r.left-frame.left+r.width*(view[0]/960+t[0]*view[2]),v=r.top-frame.top+r.height*(view[1]/570+t[1]*view[2])
  const frac=3/Math.max(3,Math.hypot(x-u,y-v))
  const ex=u+(x-u)*frac,ey=v+(y-v)*frac
  lines.push('<g data-zone="'+n+'"><line x1="'+x+'" y1="'+y+'" x2="'+ex+'" y2="'+ey+'"/><circle cx="'+u+'" cy="'+v+'" r="3"/></g>')
 })
 svg.innerHTML=lines.join('')
}
let activePatch=0
function dot(c){return '<span class=dot style="background:'+colourCode(c)+'"></span>'}
function refreshPicker(){
 const cs=colors[activePatch]
 const count=c=>profiles.filter(p=>p.c[activePatch].includes(c)).length
 const order=[...cs.filter(c=>!palette[c]),...Object.keys(palette).sort((a,b)=>count(b)-count(a))]
 paints.innerHTML=''
 for(let c of order){
  let b=document.createElement('button')
  b.innerHTML=dot(c)+(palette[c]?c:c+' · '+family(c))
  b.className=cs.includes(c)?'on':''
  b.setAttribute('aria-pressed',String(cs.includes(c)))
  b.onclick=()=>updatePatch(cs.includes(c)?cs.filter(v=>v!==c):[...cs,c])
  paints.append(b)
 }
}
function updatePatch(cs){
 colors[activePatch]=cs
 refreshPicker();paintSwatches();draw();rank()
}
function pick(i){
 activePatch=i;patch.textContent=zones[i]
 rgbPanel.hidden=true;rgbToggle.setAttribute('aria-expanded','false')
 refreshPicker()
 if(!picker.open)picker.showModal()
 picker.scrollTop=0
}
const wheel=document.getElementById('hues'),spectrumCtx=wheel.getContext('2d',{willReadFrequently:true})
for(let y=0;y<300;y++){
 const fill=spectrumCtx.createLinearGradient(.5,0,299.5,0)
 for(let n=0;n<=6;n++)fill.addColorStop(n/6,'hsl('+60*n+',90%,'+100*y/299+'%)')
 spectrumCtx.fillStyle=fill;spectrumCtx.fillRect(0,y,300,1)
}
let hx=0,hy=0
function ring(x,y){
 hx=Math.min(299,Math.max(0,Math.round(x)));hy=Math.min(299,Math.max(0,Math.round(y)))
 cursorRing.style.left=hx/299*100+'%';cursorRing.style.top=hy/299*100+'%'
}
function choosePixel(x,y){
 ring(x,y)
 const v=spectrumCtx.getImageData(hx,hy,1,1).data
 rgbPanel.querySelectorAll('input').forEach((el,i)=>el.value=v[i])
 rgbChange(true)
}
function dragPixel(e){
 const r=wheel.getBoundingClientRect()
 choosePixel((e.clientX-r.left)/r.width*299,(e.clientY-r.top)/r.height*299)
}
wheel.onpointerdown=e=>{wheel.setPointerCapture(e.pointerId);dragPixel(e)}
wheel.onpointermove=e=>{if(wheel.hasPointerCapture(e.pointerId))dragPixel(e)}
wheel.onkeydown=e=>{
 const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
 if(d){e.preventDefault();const step=e.shiftKey?10:1;choosePixel(hx+d[0]*step,hy+d[1]*step)}
}
function rgbChange(fromSquare=false){
 const hex='#'+Array.from(rgbPanel.querySelectorAll('input'),el=>{
  return Math.max(0,Math.min(255,Math.round(+el.value))).toString(16).padStart(2,'0')
 }).join('').toUpperCase()
 if(!fromSquare){
  const [r,g,b]=rgbOf(hex),hi=Math.max(r,g,b),lo=Math.min(r,g,b),delta=hi-lo
  let h=!delta?0:hi===r?(g-b)/delta:hi===g?2+(b-r)/delta:4+(r-g)/delta
  ring((h+6)%6/6*299,(hi+lo)/510*299)
 }
 rgbSample.style.background=hex
 rgbValue.textContent=hex
 rgbFamily.textContent='Matches as '+family(hex)
 return hex
}
function toggleRGB(){
 rgbPanel.hidden=!rgbPanel.hidden
 rgbToggle.setAttribute('aria-expanded',String(!rgbPanel.hidden))
 if(!rgbPanel.hidden){
  const current=colors[activePatch],v=rgbOf(current[current.length-1]||'Grey')
  rgbPanel.querySelectorAll('input').forEach((el,i)=>el.value=v[i])
  rgbChange()
  rgbPanel.scrollIntoView({block:'nearest'})
 }
}
function applyRGB(){
 const hex=rgbChange(true),c=Object.keys(palette).find(k=>palette[k].toUpperCase()===hex)||hex
 updatePatch([...new Set([...colors[activePatch],c])])
 toggleRGB();picker.scrollTop=0
}
function slide(el,i){
 chosen[i]=+el.value
 let text=description(i,chosen[i])
 el.parentElement.querySelector('output').textContent=text
 el.setAttribute('aria-valuetext',text)
 el.parentElement.querySelectorAll('.scale button').forEach(b=>{b.classList.toggle('on',text===b.textContent);b.setAttribute('aria-pressed',String(text===b.textContent))})
 scheduleDraw()
}
function choose(i,j){
 chosen[i]=chosen[i]===j?null:j
 if(labels[i])controls()
 else{
  const panel=i<9?shape:context
  panel.children[i%9].querySelectorAll('button').forEach((b,k)=>{
   b.classList.toggle('on',chosen[i]===k)
   b.setAttribute('aria-pressed',String(chosen[i]===k))
  })
 }
 draw();rank()
}
function sound(b){
 return '<div class=sound>'+[...b[2]].map((k,i)=>'<a title="CUHK dictionary" target=_blank href="https://humanum.arts.cuhk.edu.hk/Lexis/lexi-can/'+codes[k]+'">'+k+'<span>'+b[3].split(' ')[i]+'</span></a>').join('')+'</div>'
}
window.speechSynthesis?.getVoices()
function say(i,el){
 let s=window.speechSynthesis,v=s?.getVoices().find(v=>/^(yue|zh[-_]HK|zh[-_]Hant[-_]HK)/i.test(v.lang))
 function fail(){el.parentNode.nextElementSibling.textContent='No Cantonese voice available. Tap each Chinese character for CUHK pronunciation help.'}
 if(!v)return fail()
 let a=new SpeechSynthesisUtterance(birds[i][2]);a.voice=v;a.lang=v.lang;a.rate=.8;a.onerror=fail;s.cancel();s.speak(a)
}
function refreshGuide(button){
 const icon=button.querySelector('svg')
 icon.getAnimations?.().forEach(a=>a.cancel())
 icon.animate?.([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:480,easing:'ease-in-out'})
 resetAll()
}
const art=["<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" height=\"48px\" width=\"48px\" fill=\"currentColor\"><path d=\"M9,7v9.3v5.35q0-0.1 0-0.13T9,21.5t0,3.34T9,33q0,2.35 0,4.4T9,41V7v9.3V7ZM9,44q-1.2,0-2.1-0.9T6,41V7Q6,5.8 6.9,4.9T9,4H27.05L38,14.95v7.7q-0.7-0.35-1.45-0.6T35,21.65V16.3H25.55V7H9V41H24.75q1,1.05 2.23,1.8T29.65,44H9Zm27.93-7.08Q38.5,35.35 38.5,33t-1.57-3.93T33,27.5t-3.92,1.57T27.5,33t1.58,3.92T33,38.5t3.93-1.58ZM43.2,45.3l-5.36-5.35q-1.04,0.7-2.27,1.13T33,41.5q-3.54,0-6.02-2.48T24.5,32.99t2.48-6.02t6.02-2.47t6.02,2.48T41.5,33q0,1.35-0.42,2.58t-1.13,2.27L45.3,43.2l-2.1,2.1Z\"/></svg>", "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" height=\"48px\" width=\"48px\" fill=\"currentColor\"><path d=\"M19.15,32.5L32.5,24L19.15,15.5v17ZM24,44q-4.1,0-7.75-1.58t-6.38-4.3t-4.3-6.38T4,24q0-4.15 1.58-7.8t4.3-6.35t6.38-4.28T24,4q4.15,0 7.8,1.57t6.35,4.28t4.28,6.35T44,24q0,4.1-1.57,7.75t-4.28,6.38t-6.35,4.3T24,44Zm0-3q7.1,0 12.05-4.98T41,24q0-7.1-4.95-12.05T24,7q-7.05,0-12.02,4.95T7,24q0,7.05 4.98,12.02T24,41Zm0-17Z\"/></svg>", "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" height=\"48px\" width=\"48px\" fill=\"currentColor\"><path d=\"M11.85,34.15H36.2L28.85,24.4l-6.5,8.5L17.7,26.6l-5.85,7.55ZM9,42q-1.2,0-2.1-0.9T6,39V9Q6,7.8 6.9,6.9T9,6H19.65q0,0.7 0,1.42t0,1.58H9V39H39V25.4l3,3V39q0,1.2-0.9,2.1T39,42H9ZM24,24Zm19.75,1.9L37.1,19.25q-1.05,0.7-2.08,1.02T32.6,20.6q-3.5,0-5.9-2.4t-2.4-5.9t2.4-5.9T32.6,4t5.9,2.4t2.4,5.9q0,1.4-0.4,2.65t-1.1,2.3l6.5,6.5L43.75,25.9ZM32.6,17.6q2.3,0 3.8-1.5t1.5-3.8T36.4,8.5T32.6,7T28.8,8.5t-1.5,3.8t1.5,3.8t3.8,1.5Z\"/></svg>"]
function photo(i){
 const p=profiles[i]
 largePhoto.src=photoURL(p);largePhoto.alt=photoName.textContent=p.bird[4]
 credit.textContent=p.credit
 sourceLink.href=p.source
 photoBox.showModal()
}
function fieldToggle(el){
 const block=el.parentNode.parentNode.querySelector('.notes')
 block.hidden=!block.hidden
 el.setAttribute('aria-expanded',String(!block.hidden))
}
function identity(b){
 const i=lookup.get(b),p=profiles[i]
 return '<button class=thumb onclick="photo('+i+')" aria-label="Enlarge photo of '+b[4]+'"><img loading=lazy src="'+photoURL(p)+'" referrerpolicy="no-referrer" alt="'+b[4]+'"></button><h3>'+b[4]+'</h3><i>'+b[1]+'</i>'+sound(b)+
 '<div class=actions><button title="Field marks" aria-label="Field marks" aria-expanded=false onclick="fieldToggle(this)">'+art[0]+'</button><button title="Listen in Cantonese" aria-label="Listen in Cantonese" onclick="say('+p.id+',this)">'+art[1]+'</button><a target=_blank rel=noopener title="Photos and guide" aria-label="Photos and guide" href="'+p.url+'">'+art[2]+'</a></div><div class=muted role=status></div><div class=notes hidden><p>'+p.tip+'</p><p class=muted>'+p.check+'</p></div>'
}
function catalog(limit=20){
 const clean=x=>x.toLowerCase().replace(/[0-9\s’'-]/g,'')
 const query=clean(search.value),status=statusFilter.value
 const pool=birds.filter(b=>(areaFilter.value==='hk'||b[6])&&
   (status==='all'||(status==='II'?b[7].startsWith('II'):status===b[7])))
 const a=pool.filter(b=>!query||[...b.slice(0,5),b[8]].some(x=>clean(x).includes(query)))
 count.textContent=a.length+' of '+pool.length+' species'
 library.innerHTML=a.slice(0,limit).map(b=>{
  const flag='HKBWS '+b[7]
  return '<article>'+identity(b)+(b[0]!==b[4]?'<p>Also listed as '+b[0]+'</p>':'')+
    '<p class="record muted">'+flag+(b[6]?' · Mai Po':'')+'</p>'+
    '<button onclick="loadBird('+lookup.get(b)+')">Try settings</button> <a target=_blank href="'+b[5]+'">eBird ↗</a></article>'
 }).join('')+more(limit,a.length,'catalog')
}
function loadBird(i){
 if(idview.hidden)page(0);let p=profiles[i];colors=p.c.map(x=>x.slice());chosen=p.t.slice();controls();setSize(Math.round((p.lo+p.hi)/2));results.scrollTop=0;stepTo(2)
}
const related={
 2:[[0,2],[0,4],[0,5],[6,7]],
 5:[[0,1],[2,3]],
 7:[[1,4],[2,4]],
 8:[[1,2],[2,3]],
 9:[[1,4],[3,5],[4,5]],
 10:[[4,5],[5,6],[4,8]]
}
const closeColours=[['Black','Grey','White'],['Brown','Buff','Yellow'],['Brown','Chestnut','Red','Pink'],['Red','Orange','Yellow'],['Purple','Blue','Green'],['Chestnut','Orange']]
function compare(p){
 const rows=[]
 function add(label,expected,observed,level,weight){
  rows.push({label,expected,observed,level:observed==null?'unseen':level,weight})
 }
 const d=Math.max(0,p.lo-lengthCm,lengthCm-p.hi)
 add('Length',rangeText(p),lengthCm==null?null:Math.round(lengthCm*10)/10+' cm',d===0?'match':d<=.2*lengthCm?'close':'different',3)
 entries.forEach(([n,opts],i)=>{
  let x=chosen[i],y=p.t[i],name=v=>labels[i]?description(i,v):opts[v]
  if(y==null)return add(n,'Unrecorded',x==null?null:name(x),'unseen',0)
  let near=labels[i]?Math.abs(labels[i].indexOf(name(x))-labels[i].indexOf(name(y)))===1:
    related[i]?.some(pair=>pair.includes(x)&&pair.includes(y))
  add(n,name(y),x==null?null:name(x),name(x)===name(y)?'match':near?'close':'different',[1,2,4,1,1,3,2,1,2,1,2,3][i])
 })
 zones.forEach((z,i)=>{
  let a=colors[i].map(family),b=p.c[i]
  if(!b.length)return add(z,"Unrecorded",null,"unseen",0)
  let same=a.some(c=>b.includes(c))
  let near=a.some(c=>b.some(k=>closeColours.some(group=>group.includes(c)&&Math.abs(group.indexOf(k)-group.indexOf(c))===1)))
  add(z,b.join(' / '),a.length?colors[i].map(c=>palette[c]?c:c+' ('+family(c)+')').join(' / '):null,same?'match':near?'close':'different',2)
 })
 const counts={match:0,close:0,different:0,unseen:0}
 let score=0
 for(const r of rows){
  counts[r.level]++
  score+=r.weight*(r.level==='match'?1:r.level==='close'?.5:0)
 }
 return {rows,counts,score}
}
function settingsTable(rows){
 const order={match:0,close:1,different:2,unseen:3}
 rows=[...rows].sort((a,b)=>order[a.level]-order[b.level])
 return '<div class="comparison"><div class="compareHeader"><span>Setting</span><span>Yours</span><span>Bird</span></div>'+rows.map(({label,expected,observed,level},j)=>
  '<div class="compareLine '+level+'"><div>'+label+'<small>'+({match:'Match',close:'Close',different:'Different',unseen:expected==='Unrecorded'?'Unknown':'Not selected'})[level]+'</small></div><span>'+(observed??'—')+'</span><b>'+expected+'</b></div>').join('')+'</div>'
}
function more(limit,n,fn){
 return limit>=n?'':'<button class=more onclick="'+fn+'('+(limit+20)+')">Show more · '+limit+' of '+n+'</button>'
}
function rank(limit=20){
 const opened=new Set([...results.querySelectorAll('details[open]')].map(el=>el.dataset.id))
 let a=profiles.map((p,i)=>({p,i,...compare(p)})).sort((a,b)=>b.score-a.score||b.counts.match-a.counts.match)
 let total=lengthCm!=null||chosen.some(x=>x!=null)||colors.some(c=>c.length)
 heading.textContent=total?'Closest matches':'Species cards'
 if(limit===20)results.scrollTop=0
 results.innerHTML=a.slice(0,limit).map(({p,i,rows,counts:c})=>{
 const tally='<summary class=tally title="All settings"><span class=match>'+c.match+' match</span><span class=close>'+c.close+' close</span><span class=different>'+c.different+' different</span></summary>'
 const details='<details data-id="'+i+'" '+(opened.has(String(i))?'open':'')+' class=allSettings>'+tally+settingsTable(rows)+'</details>'
 return '<article><div class=row><small class="'+rows[0].level+'">'+rangeText(p)+' · '+nearest((p.lo+p.hi)/2)[0]+'</small><div class=bar>'+p.c.map((cs,j)=>'<span title="'+zones[j]+' · '+cs.join('/')+'" style="background:'+palette[cs[0]]+'"></span>').join('')+'</div></div>'+identity(p.bird)+details+'<button class=primary onclick="loadBird('+i+')">Try settings</button></article>'
 }).join('')+more(limit,a.length,'rank')
}
function theme(dark){
 document.documentElement.classList.toggle('dark',dark)
 const control=document.getElementById('night')
 control.setAttribute('aria-pressed',String(dark))
 control.title=dark?'Switch to light mode':'Switch to dark mode'
 control.setAttribute('aria-label',control.title)
 document.querySelector('meta[name=theme-color]').content=dark?'#090e0d':'#123d35'
 if(chosen)draw()
 try{localStorage.setItem('maiPoTheme',dark?'dark':'light')}catch{}
}
theme(document.documentElement.classList.contains('dark'))
resetAll()

const guideObserver=new ResizeObserver(linkSwatches)
guideObserver.observe(bird);guideObserver.observe(document.getElementById('leaders'))
