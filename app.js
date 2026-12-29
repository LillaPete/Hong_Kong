const photoURL=p=>p.image
const refs=[['Goldcrest',9,0],['Blue Tit',12,6],['House Sparrow',16,11],['Starling',21,7],['Collared Dove',32,12],['Coot',38,1],['Avocet',43,2],['Magpie',46,4],['Buzzard',53,3],['Mallard',55,8],['Greylag Goose',83,5],['Golden Eagle',90,9],['White-tailed eagle',97,10],['Canada Goose',101,13]]
const nearest=x=>refs.reduce((a,b)=>Math.abs(b[1]-x)<Math.abs(a[1]-x)?b:a)
// The model renders the latest selection. Ranking uses every alternative once per trait.
let lengthCm=null,colors,chosen,choices,sizes=[]
function toggleOption(list,value,key=v=>v){
 const index=list.findIndex(v=>key(v)===key(value))
 if(index<0)list.push(value)
 else list.splice(index,1)
}
function observedTrait(i){
 return choices[i].map(v=>labels[i]?description(i,v):entries[i][1][v]).join(' / ')
}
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
function scheduleDraw(shapeChanged=true){
 queueRank()
 // Length only changes the canvas transform. Reuse the full-resolution bird.
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw(shapeChanged)})
}
function finishDrag(){cancelAnimationFrame(frame);frame=0;rank();draw()}

function stepTo(n){
 if(n===4&&rankTimer)rank()
 if(n!==4)previousStep=n
 birdToggle.setAttribute('aria-expanded',String(n!==4))
 idview.dataset.step=n
 dock.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('on',n===i);b.setAttribute('aria-pressed',String(n===i))})


 window.scrollTo(0,0)
}
function page(n){birdToggle.setAttribute("aria-expanded",String(!n&&idview.dataset.step!=="4"));idview.hidden=!!n;names.hidden=!n;namesToggle.classList.toggle('on',!!n);namesToggle.setAttribute('aria-pressed',String(!!n));if(n)catalog();scrollTo(0,0)}
function resetAll(){if(idview.hidden)page(0);stepTo(0);colors=zones.map(()=>[]);chosen=entries.map(()=>null);choices=entries.map(()=>[]);controls();setSize(null)}
const sizeButtons=document.querySelectorAll('.sizeScale button')
function setSize(x,drag=false){
 if(drag||x==null)sizes=x==null?[]:[x]
 else toggleOption(sizes,x)
 lengthCm=sizes.at(-1)??null
 sizeButtons.forEach((button,i)=>{
  const selected=sizes.includes(anchors[i+1])
  button.classList.toggle('on',selected)
  button.setAttribute('aria-pressed',String(selected))
 })
 if(!drag)size.value=sizePosition(lengthCm??middleSize)
 sz.textContent=sizes.length>1?sizes.map(v=>nearest(v)[0]+' ≈ '+Math.round(v)+' cm').join(' / '):
  nearest(lengthCm??middleSize)[0]+' · '+(lengthCm?'≈ '+Math.round(lengthCm)+' cm':'32 cm · unset')
 size.setAttribute('aria-valuetext',sz.textContent)
 if(drag)scheduleDraw(false);else finishDrag()
}
// Measure the gap to the nearest endpoint, relative to the observer's estimate.
const sizeWeight=16
const colourWeights=zones.map(zone=>zone==='Bill'||zone==='Legs'?9:6)
function lengthFit(p){
 if(!sizes.length)return {distance:0,level:'unseen',credit:0,factor:1}
 let distance=Infinity
 for(const cm of sizes){
  const gap=Math.max(0,p.lo-cm,cm-p.hi)
  distance=Math.min(distance,gap/cm)
 }
 if(distance<=.10+1e-9)return {distance,level:'match',credit:1,factor:1}
 if(distance<=.25+1e-9)return {distance,level:'close',credit:Math.max(.25,1-5*(distance-.10)),factor:1}
 // Reduce the contribution of other traits when size is implausible.
 return {distance,level:'different',credit:0,factor:Math.max(0,2-4*distance)}
}
function combinedScore(fit,otherPoints,p){
 // Only penalise opposite bill lengths when every selected alternative conflicts.
 const bills=choices[billIndex]
 const conflict=bills.length>0&&p.t[billIndex]!=null&&bills.every(v=>
  Math.abs(billBands[bucket(billIndex,v)]-p.t[billIndex])===2)
 return (sizeWeight*fit.credit+otherPoints*fit.factor)*(conflict ? 0.5 : 1)
}
const pairedTraits={1:'Bill',4:'Tail'}
function pairSummary(i){
 return [observedTrait(i),observedTrait(i+1).replace(/\bCone\b/g,'Conical')].filter(Boolean).join(' · ')||'Unset'
}
const clueHelp={
 Place:{
  Trees:'Among branches or foliage in woodland, a park or a garden.',
  Reeds:'In or beside tall reeds and other dense wetland plants.',
  'Open air':'Flying in clear space above the ground or water, away from cover.',
  Mudflat:'On a broad stretch of exposed wet mud, often visible at low tide.',
  Pond:'On or around still water, including fishponds and shallow pools.',
  Channel:'Along a river, stream, drainage channel or tidal creek.'
 },
 Action:{
  Flitting:'Making short, quick flights from one twig or stem to another.',
  Insectivore:'Catching insects in flight or taking them from leaves or bark.',
  Perching:'Resting or watching from a branch, wire, post or other support.',
  Diving:'Plunging into water or swimming below the surface, disappearing from view.',
  Picking:'Taking individual morsels with quick pecks at the ground, mud or water surface.',
  Sweeping:'Swinging the bill from side to side through shallow water or soft mud.',
  Dabbling:'Feeding at the surface or tipping forwards with the tail up and the rear still visible.',
  Soaring:'Gliding or circling on outstretched wings with little flapping.',
  Stalking:'Moving slowly towards prey, often pausing before a sudden strike.'
 },
 Mark:{
  'Eye-ring':'A contrasting ring of colour immediately around the eye. It may have a small gap.',
  'Throat patch':'A distinct area of colour under the bill or on the front of the neck.',
  Crest:'Feathers on top of the head that form a tuft or point, sometimes raised and sometimes flattened.',
  'Wing panel':'A broad patch of contrasting colour on the wing. It may be easiest to see in flight.',
  Cap:'A distinct colour covering the top of the head, like a small hat.',
  Mask:'A contrasting band across the face that passes through or surrounds the eye.',
  'Breast band':'A stripe running across the chest, below the throat.',
  Streaks:'Narrow lines following the feathers, often running down the breast or along the back.',
  'Wing bars':'One or more narrow stripes across the folded wing, often made by pale feather tips.',
  Eyebrow:'A stripe above the eye, often extending back towards the neck.',
  'Contrasting flanks':'The sides of the body below the folded wings differ in colour or pattern from the belly.'
 }
}
const clueDialog=document.getElementById('clueDialog')
function showClueHelp(i){
 const [title,options]=entries[i]
 document.getElementById('clueTitle').textContent=title
 const list=document.getElementById('clueList')
 list.replaceChildren()
 options.forEach(option=>{
  const term=document.createElement('dt'),text=document.createElement('dd')
  term.textContent=option
  text.textContent=clueHelp[title][option]
  list.append(term,text)
 })
 clueDialog.showModal()
 clueDialog.scrollTop=0
}
function clueInfoButton(title,i){
 return '<button type="button" class="clueInfo" aria-label="Explain '+title+' options" aria-haspopup="dialog" aria-controls="clueDialog" onclick="showClueHelp('+i+')"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9.25"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r="1.15" stroke="none" fill="currentColor"/></svg></button>'
}
function controls(){
 const html=entries.map(([n,opts],i)=>{
  const sliding=!!labels[i],max=opts.length-1,pos=chosen[i]??max/2
  const label=sliding?(observedTrait(i)||description(i,pos)+' · unset'):''
  const slider=sliding?'<input type=range aria-label="'+n+'" aria-valuetext="'+label+'" min=0 max="'+max+'" step="0.01" value="'+pos+'" oninput="slide(this,'+i+')" onchange="finishDrag()">':''
  const buttons=(labels[i]||opts).map((o,j)=>{
   const value=sliding?max*j/4:j,active=choices[i].some(v=>bucket(i,v)===j)
   const art=optionArt[i],name=o==='Cone'?'Conical':o
   const attrs=art?'aria-label="'+name+'" title="'+name+'" ':''
   return '<button '+attrs+'aria-pressed="'+active+'" class="'+(active?'on':'')+'" onclick="choose('+i+','+value+')">'+(art?optionIcon(i,j):o)+'</button>'
  }).join('')
  const options='<div role="group" data-trait="'+i+'" aria-label="'+n+'" class="'+(sliding?'scale':'tiles'+(optionArt[i]?' illustrated':''))+'">'+buttons+(clueHelp[n]?clueInfoButton(n,i):'')+'</div>'
  if(clueHelp[n])return '<div class=control><div class=clueHeading>'+n+'</div>'+options+'</div>'
  if(pairedTraits[i-1])return options
  if(pairedTraits[i])return '<label for="length'+i+'">'+pairedTraits[i]+'<output id="summary'+i+'">'+pairSummary(i)+'</output></label>'+slider.replace('<input ','<input id="length'+i+'" ')+options
  return '<div class=control><label>'+n+(sliding?'<output>'+label+'</output>':'')+'</label>'+slider+options+'</div>'
 })
 const pair=i=>'<div class="control pairedControl" role="group" aria-label="'+pairedTraits[i]+'">'+html[i]+html[i+1]+'</div>'
 shape.innerHTML=html[0]+pair(1)+html[3]+pair(4)+html.slice(6,9).join('')
 context.innerHTML=html.slice(9).join('')
 arrangeTiles(shape);arrangeTiles(context)
 paintSwatches()
}
const swatchRows=[[9,0,5,6,7,8],[1,2,3,10,4]]
const colourGroups={Chestnut:'Orange',Pink:'Red'}
const groupColour=c=>colourGroups[c]||c
const colourLabels={Orange:'Orange / Chestnut',Red:'Red / Pink',Buff:'Cream / Buff',Green:'Green / Olive'}
const pickerColours=Object.keys(palette).filter(c=>!colourGroups[c])
const colourLabel=c=>colourLabels[groupColour(c)]||c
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
function paintColumns(){return matchMedia('(max-width:480px)').matches?2:3}
window.addEventListener('resize',()=>{if(picker.open)arrangeRow(paints,paintColumns())})
function refreshPicker(){
 const cs=colors[activePatch]
 const count=c=>frequency[activePatch][c]
 const order=[...cs.filter(c=>!palette[c]),...pickerColours.sort((a,b)=>count(b)-count(a))]
 paints.replaceChildren(rgbToggle)
 for(let c of order){
  let b=document.createElement('button')
  b.innerHTML=dot(c)+(palette[c]?colourLabel(c):c+' · '+colourLabel(family(c)))
  b.className=cs.includes(c)?'on':''
  b.setAttribute('aria-pressed',String(cs.includes(c)))
  b.onclick=()=>updatePatch(cs.includes(c)?cs.filter(v=>v!==c):[...cs,c])
  paints.insertBefore(b,rgbToggle)
 }
 arrangeRow(paints,paintColumns())
}
function updatePatch(cs){
 colors[activePatch]=cs
 refreshPicker();paintSwatches();draw();rank()
}
function pick(i){
 activePatch=i;patch.textContent=zones[i]+' Colour'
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
 rgbFamily.textContent='Matches as '+colourLabel(family(hex))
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
 choices[i]=[+el.value]
 chosen[i]=+el.value
 let text=description(i,chosen[i])
 el.parentElement.querySelector('output').textContent=pairedTraits[i]?pairSummary(i):text
 el.setAttribute('aria-valuetext',text)
 el.parentElement.querySelectorAll('.scale button').forEach(b=>{b.classList.toggle('on',text===b.textContent);b.setAttribute('aria-pressed',String(text===b.textContent))})
 scheduleDraw()
}
function choose(i,j){
 toggleOption(choices[i],j,v=>bucket(i,v))
 chosen[i]=choices[i].at(-1)??null
 const group=document.querySelector('[data-trait="'+i+'"]')
 group.querySelectorAll('button[aria-pressed]').forEach((button,k)=>{
  const active=choices[i].some(v=>bucket(i,v)===k)
  button.classList.toggle('on',active)
  button.setAttribute('aria-pressed',String(active))
 })
 if(labels[i]){
  const slider=group.parentElement.querySelector('input')
  slider.value=chosen[i]??+slider.max/2
  const text=observedTrait(i)||description(i,+slider.value)+' · unset'
  slider.setAttribute('aria-valuetext',text)
  group.parentElement.querySelector('output').textContent=pairedTraits[i]?pairSummary(i):text
 }else if(pairedTraits[i-1])document.getElementById('summary'+(i-1)).textContent=pairSummary(i-1)
 draw();rank()
}
const namePlay="<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" height=\"48px\" width=\"48px\" fill=\"currentColor\"><path d=\"M19.15,32.5L32.5,24L19.15,15.5v17ZM24,44q-4.1,0-7.75-1.58t-6.38-4.3t-4.3-6.38T4,24q0-4.15 1.58-7.8t4.3-6.35t6.38-4.28T24,4q4.15,0 7.8,1.57t6.35,4.28t4.28,6.35T44,24q0,4.1-1.57,7.75t-4.28,6.38t-6.35,4.3T24,44Zm0-3q7.1,0 12.05-4.98T41,24q0-7.1-4.95-12.05T24,7q-7.05,0-12.02,4.95T7,24q0,7.05 4.98,12.02T24,41Zm0-17Z\"/></svg>"
const copyArt="<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" height=\"48px\" width=\"48px\" fill=\"currentColor\"><path d=\"M15,38q-1.2,0-2.1-0.9T12,35V7q0-1.2 0.9-2.1T15,4H37q1.2,0 2.1,0.9T40,7V35q0,1.2-0.9,2.1T37,38H15Zm0-3H37V7H15V35ZM9,44q-1.2,0-2.1-0.9T6,41V10H9V41H34v3H9Zm6-9V7V35Z\"/></svg>"
async function copyName(i,button){
 const value=birds[i][2],status=button.closest('article').querySelector('[role=status]')
 status.textContent=''
 try{
  await navigator.clipboard.writeText(value)
 }catch{
  const field=document.createElement('textarea')
  field.readOnly=true
  field.value=value
  field.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px'
  document.body.append(field)
  let copied=false
  try{
   field.select()
   field.setSelectionRange(0,value.length)
   copied=document.execCommand('copy')
  }catch{}finally{field.remove();button.focus({preventScroll:true})}
  if(!copied){status.textContent='Select and copy '+value;return}
 }
 clearTimeout(button.restore)
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m4 13 5 5L20 6"/></svg>'
 status.textContent='Copied '+value
 status.classList.add('copyNotice')
 button.restore=setTimeout(()=>{
  button.innerHTML=copyArt
  if(status.classList.contains('copyNotice')){status.textContent='';status.classList.remove('copyNotice')}
 },1500)
}
function sound(b){
 const syllables=b[3].trim().split(/\s+/)
 const chars=[...b[2]].map((k,i)=>'<a title="CUHK dictionary" aria-label="'+k+' '+syllables[i]+'" target=_blank href="https://humanum.arts.cuhk.edu.hk/Lexis/lexi-can/'+codes[k]+'">'+k+'</a>')
 const id=birds.indexOf(b)
 return '<div class=sound><div class=readings><div class=chinese lang=zh-Hant-HK>'+chars.join('')+'</div><div class=jyutping lang=yue-Latn>'+syllables.join(' ')+'</div></div><div class=nameTools><button class=copyName title="Copy Chinese name" aria-label="Copy Chinese name" onclick="copyName('+id+',this)">'+copyArt+'</button><button class=pronounce title="Play Cantonese name" aria-label="Play Cantonese name" onclick="say('+id+',this)">'+namePlay+'</button></div></div>'
}
const cantoneseVoice=v=>/^(yue(?:[-_]|$)|zh[-_]HK(?:[-_]|$)|zh[-_]Hant[-_]HK(?:[-_]|$))/i.test(v.lang||'')||/sin[- ]?ji|cantonese|粵語|廣東話/i.test(v.name||'')
let availableVoices=[],nameUtterance
function refreshVoices(){availableVoices=window.speechSynthesis?.getVoices()||[];return availableVoices}
refreshVoices()
window.speechSynthesis?.addEventListener?.('voiceschanged',refreshVoices)
function say(i,el){
 stopCall()
 const s=window.speechSynthesis,voices=refreshVoices(),v=voices.find(v=>/sin[- ]?ji/i.test(v.name||'')&&cantoneseVoice(v))||voices.find(cantoneseVoice)
 const status=el.closest('article').querySelector('[role=status]')
 function fail(){status.classList.remove('copyNotice');status.textContent='Cantonese playback unavailable. Tap each Chinese character for CUHK pronunciation help.'}
 if(!s||!window.SpeechSynthesisUtterance)return fail()
 // If Safari exposes other voices but no Cantonese, do not risk Mandarin.
 if(!v&&voices.length)return fail()
 const a=new SpeechSynthesisUtterance(birds[i][2])
 if(v)a.voice=v
 a.lang=v&&/^(yue|zh[-_]HK|zh[-_]Hant[-_]HK)/i.test(v.lang)?v.lang:'zh-HK'
 a.rate=.8
 a.onstart=()=>{status.textContent=''}
 a.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))fail()}
 nameUtterance=a
 s.cancel();s.speak(a)
}
function stopName(){window.speechSynthesis?.cancel()}
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('Offline guide unavailable',error))
}
function refreshGuide(button){
 const icon=button.querySelector('svg')
 icon.getAnimations?.().forEach(a=>a.cancel())
 icon.animate?.([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:480,easing:'ease-in-out'})
 resetAll()
}
const art=["<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" height=\"48px\" width=\"48px\" fill=\"currentColor\"><path d=\"M16.05,33.25Q16.5,32.8 16.5,32.2t-0.45-1.05T15,30.7t-1.05,0.45T13.5,32.2t0.45,1.05T15,33.7t1.05-0.45Zm0-8.2Q16.5,24.6 16.5,24t-0.45-1.05T15,22.5t-1.05,0.45T13.5,24t0.45,1.05T15,25.5t1.05-0.45Zm0-8.2Q16.5,16.4 16.5,15.8t-0.45-1.05T15,14.3t-1.05,0.45T13.5,15.8t0.45,1.05T15,17.3t1.05-0.45ZM21.6,33.7H33.8v-3H21.6v3Zm0-8.2H33.8v-3H21.6v3Zm0-8.2H33.8v-3H21.6v3ZM9,42q-1.2,0-2.1-0.9T6,39V9Q6,7.8 6.9,6.9T9,6H39q1.2,0 2.1,0.9T42,9V39q0,1.2-0.9,2.1T39,42H9Zm0-3H39V9H9V39ZM9,9V39V9Z\"/></svg>", "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" height=\"48px\" width=\"48px\" fill=\"currentColor\"><path d=\"M24,24ZM9,42q-1.2,0-2.1-0.9T6,39V9Q6,7.8 6.9,6.9T9,6H27.25q0,0.64 0,1.39t0,1.61H9V39H39V20.75q0.86,0 1.61,0t1.39,0V39q0,1.2-0.9,2.1T39,42H9Zm3-8.1H36l-7.2-9.6l-6.35,8.35l-4.7-6.2L12,33.9ZM34.65,17.75V13.4h-4.4v-3h4.4V6h3v4.4H42v3H37.65v4.35h-3Z\"/></svg>", "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" height=\"48px\" width=\"48px\" fill=\"currentColor\"><path d=\"M11.6,43.95q2.85,0 4.95-1.55t3.1-4.1t1.97-3.97t3.68-3.58q3.3-2.65 4.75-5.65t1.45-7.3q0-6-3.8-9.83T17.9,4.15q-5.9,0-9.78,3.67T4,17.2H7q0.25-4.4 3.28-7.22T17.9,7.15q4.5,0 7.55,3.08T28.5,17.8q0,3.6-1.4,6.23T22.45,29.1q-1.95,1.45-3.13,3.15t-2.23,4.2q-0.85,2.1-2.23,3.3t-3.27,1.2q-1.75,0-3.03-1.2T7.05,36.8h-3q0.25,3 2.4,5.08t5.15,2.08ZM21.2,21.1q1.35-1.35 1.35-3.3T21.2,14.45t-3.3-1.4t-3.35,1.4t-1.4,3.35t1.4,3.3t3.35,1.35t3.3-1.35Zm16.15,7.55L35,26.35q1-1.95 1.5-4.13T37,17.7t-0.5-4.53T35.05,9.05l2.3-2.3q1.3,2.45 1.98,5.17T40,17.65T39.33,23.4t-1.98,5.25Zm5.85,5.7L40.95,32.2q1.9-3.15 2.98-6.8T45,17.8q0-4-1.07-7.67T40.9,3.3l2.25-2.2q2.35,3.6 3.6,7.83T48,17.8q0,4.6-1.25,8.78T43.2,34.35Z\"/></svg>"]
function photo(i){
 photoBox.querySelector('.forms')?.remove()
 largePhoto.onerror=null
 const p=profiles[i]
 largePhoto.src=photoURL(p);largePhoto.alt=photoName.textContent=p.bird[4]
 credit.textContent=p.credit
 sourceLink.href=p.source
 photoBox.showModal()
}
function fieldToggle(el){
 const block=el.closest('article').querySelector('.notes')
 block.hidden=!block.hidden
 el.setAttribute('aria-expanded',String(!block.hidden))
}
const recording=document.getElementById('callAudio')
function stopCall(){
 recording.pause()
 recording.removeAttribute('src')
 recording.load()
}
callBox.addEventListener('close',stopCall)
function playCall(id){
 const sample=birdCalls[id]
 if(!sample)return
 const [xc,url,kind,author,licence]=sample
 stopName()
 callName.textContent=birds[id][4]
 callCredit.textContent=kind+' · '+author
 callSource.textContent='Xeno-canto · XC'+xc+' ↗'
 callSource.href='https://xeno-canto.org/'+xc
 callLicence.href=licence
 callLicence.textContent='CC '+licence.split('/').slice(-3,-1).join(' ').toUpperCase()+' ↗'
 callMessage.textContent=''
 callBox.showModal()
 recording.src=url
 recording.play().catch(e=>{
  if(!callBox.open||e.name==='AbortError')return
  callMessage.textContent=e.name==='NotAllowedError'?'Press play to listen.':'Recording unavailable. Try the original recording below.'
 })
}
function callControl(id){
 const available=!!birdCalls[id]
 const label=available?'Play bird call':'Bird call unavailable'
 return '<button title="'+label+'" aria-label="'+label+'" '+(available?'onclick="playCall('+id+')"':'disabled')+'>'+art[2]+'</button>'
}
const plumageData={"Mallard": [["Adult male", "G GK G C S SB SB S KW Y O", "Mallard_Male.jpg", "0/0b", "Jason Thompson", "by/2.0"], ["Adult female", "B BF F BF BF BF BU B B OK O", "Mallard_(female).jpg", "0/0d", "Oknarf2004", "by-sa/4.0"]], "Mandarin Duck": [["Adult male", "G OW C V W BO O B B R O", "Mandarin_duck_male.jpg", "4/4d", "Isana Chiba", "by-sa/4.0"], ["Adult female", "S SW W BF W B B B B S O", "Mandarin_Duck_(Aix_galericulata)_female.jpg", "0/09", "Charles J. Sharp", "by-sa/4.0"]], "Northern Shoveler": [["Adult male", "G G G W C K US K KW K O", "Northern_Shoveler_Male.jpg", "d/d2", "AshishTripurwar", "by-sa/4.0"], ["Adult female", "B BF F BF BF B BU B B OB O", "Northern_shoveler_female.jpg", "c/c7", "Nosferattus", "CC0"]], "Northern Pintail": [["Adult male", "B B B W W S S S K SK S", "Northern_pintail_male.jpg", "5/56", "Mehmet Karatay", "by-sa/3.0"], ["Adult female", "B BF F BF F B B B B S S", "Northern_Pintail_(Female).jpg", "9/91", "Kaushik mailbox", "by-sa/4.0"]], "Eurasian Wigeon": [["Adult male", "F C C P W S SW S K U S", "Eurasian_Wigeon_-_male.jpg", "1/15", "Andreas Trepte", "by-sa/2.5"], ["Adult female", "B B B B W B B B B US S", "Eurasian_wigeon_(female)_in_Sakai,_Osaka,_February_2016.jpg", "a/a5", "Laitche", "by-sa/4.0"]], "Eurasian Teal": [["Adult male", "C CG C FB W S SG KF K K S", "Eurasian_Teal_male_RWD.jpg", "c/c7", "DickDaniels", "by-sa/3.0"], ["Adult female", "B BF F BF F B BG B B SK S", "Eurasian_common_teal_(female)_(32109192127).jpg", "4/49", "Marie Hale", "by/2.0"]], "Tufted Duck": [["Adult male", "K K K K W K K K K US S", "Tufted_Duck_male.jpg", "3/3d", "Nottsexminer", "by-sa/2.0"], ["Adult female", "B BW B B F B B B B S S", "Tufted_duck_(Aythya_fuligula)_female.JPG", "1/16", "Charles J. Sharp", "by-sa/4.0"]], "Common Pochard": [["Adult male", "C C C K S S S K K SK S", "Common_pochard_(male).jpg", "9/91", "EsterAce", "by-sa/4.0"], ["Adult female", "B BF F B S BS BS B B S S", "Common_Pochard_2025_11_11_01.jpg", "d/d3", "Alexis Lours", "by/4.0"]], "House Sparrow": [["Adult male", "S CW K S S BC BW S B K B", "Male_House_Sparrow.jpg", "7/7c", "Thomas Quine", "by/2.0"], ["Adult female", "B F F F S B B B B F B", "House_Sparrow_Female.jpg", "5/5b", "PJeganathan", "by-sa/3.0"]], "Blackbird": [["Adult male", "K K K K K K K K K YO B", "Common_Blackbird_(turdus_merula).jpg", "2/2d", "Charles J. Sharp", "by-sa/3.0"], ["Adult female", "B B BF B B B B B B BO B", "Female_common_blackbird.jpg", "3/32", "Ashtonpfaffen", "by-sa/3.0"], ["Juvenile", "BF B F BF F B B B B B B", "Tmerulajuvenile.jpg", "4/40", "Petra & Wilfried", "by/2.0"]], "Daurian Redstart": [["Adult male", "S K K O O K KW O OK K K", "Daurian_Redstart.jpg", "7/71", "Rejaul karim.rk", "by-sa/4.0"], ["Adult female", "B B F F F B BW O O K K", "Daurian_redstart_(female)_in_Sakai,_Osaka,_February_2016.jpg", "2/2b", "Laitche", "by-sa/4.0"]], "Oriental Magpie-Robin": [["Adult male", "K K K K W K KW K KW K K", "Oriental_Magpie_Robin_Male.jpg", "8/8d", "Light Dark123", "CC0"], ["Adult female", "S S S S W S KW S KW K K", "Oriental_Magpie_Robin_-_Female.jpg", "c/c5", "Saptak Bhowmik", "by/4.0"]], "Goldeneye": [["Adult male", "G KW K W W K KW K K K O", "Common_Goldeneye_(male)_(6881756076).jpg", "0/0f", "Pacific Southwest Region USFWS", "by/2.0"], ["Adult female", "B B B SW W S S S S KY O", "Common_Goldeneye_female_(4437577858).jpg", "0/03", "Kurt Bauschardt", "by-sa/2.0"]], "Pheasant": [["Adult male", "G RG G C B C B B B F S", "Adult_Male_Common_Pheasant.jpg", "4/4e", "BLloydT", "by-sa/4.0"], ["Adult female", "B BF F BF BF B B B B F S", "Common_pheasant_(Phasianus_colchicus)_female.jpg", "9/93", "Charles J. Sharp", "by-sa/4.0"]], "Bullfinch": [["Adult male", "K R K R R S KW W K K B", "Eurasian_Bullfinch_(male).jpg", "6/62", "Darren Bellerby", "by/2.0"], ["Adult female", "K B K B B SB KW W K K B", "Dom-fafe,_fêmea,_Eurasian_Bullfinch,_female_(51704457311).jpg", "2/22", "Luiz Lapa", "by/2.0"]], "Chaffinch": [["Adult male", "S P P P F C KW G K US B", "Common_chaffinch_(Fringilla_coelebs)_2022.jpg", "4/41", "TRinaud", "by/4.0"], ["Adult female", "B F F F F B BW G B F B", "Female_Common_chaffinch.jpg", "5/5c", "Evas-naturfotografie", "by-sa/4.0"]], "Robin": [["Adult", "B O O O W B B B B K B", "European_Robin_aka_Erithacus_rubecula.jpg", "7/70", "Tim Sträter", "by/2.0"], ["Juvenile", "BF BF F BF F BF B B B B B", "European_Robin_(Erithacus_rubecula)_RWD.jpg", "9/90", "DickDaniels", "by-sa/3.0"]], "Common Starling": [["Breeding", "K G V KG K K B K K Y P", "Common_starling_(Sturnus_vulgaris)_breeding_male_Marken_(cropped).jpg", "4/45", "Charles J. Sharp", "by-sa/4.0"], ["Juvenile", "B B F B B B B B B K B", "European_Starling_young.jpg", "8/84", "Wildreturn", "by/2.0"], ["Non-breeding", "KW KW KW KW KW KW BF K K K P", "European_Starling.jpg", "c/cd", "Ltshears (assumed)", "PD"]], "Black-headed Gull": [["Breeding", "B B B W W S SW W W R R", "Black-headed_gull_breeding_plumage.jpg", "b/b2", "Alexis Lours", "by/4.0"], ["Non-breeding", "W WK W W W S SW W W R R", "Black-headed_Gull_winter_plumage.jpg", "4/4a", "Alexis Lours", "by/4.0"], ["Juvenile", "BF FW W F W BS BS W WK OK P", "Black-headed_gull_(Chroicocephalus_ridibundus)_juvenile.jpg", "b/bd", "Charles J. Sharp", "by-sa/3.0"]]}
const plumages=profiles.map((p,i)=>(plumageData[p.bird[4]]||[]).map(([form,code,file,path,author,license],j)=>{
 const encoded=encodeURIComponent(file)
 const original='https://upload.wikimedia.org/wikipedia/commons/'
 return {...p,form,j,author,license,source:'https://commons.wikimedia.org/wiki/File:'+encoded,
 image:original+'thumb/'+path+'/'+encoded+'/500px-'+encoded,original:original+path+'/'+encoded,
 c:code.split(' ').map(x=>Array.from(x,k=>Object.keys(palette)[key.indexOf(k)]))}
}))
function showForm(i,j){
 const forms=plumages[i], p=forms[j]
 photoName.textContent=p.bird[4]+' · '+p.form
 largePhoto.alt=photoName.textContent
 largePhoto.onerror=()=>retryPhoto(largePhoto,i,j)
 largePhoto.src=p.image
 credit.textContent=p.author+' · Wikimedia Commons · '
 if(p.license.includes('/')){
  const link=document.createElement('a')
  link.href='https://creativecommons.org/licenses/'+p.license+'/'
  link.textContent='CC '+p.license.replace('/',' ').toUpperCase()
  link.target='_blank';link.rel='noopener';credit.append(link)
 }else credit.append(p.license==='PD'?'Public domain':'CC0')
 sourceLink.href=p.source
 photoBox.querySelector('.forms')?.remove()
 largePhoto.after(formButtons(i,p))
 if(!photoBox.open)photoBox.showModal()
}
function retryPhoto(img,i,j){
 const p=plumages[i][j]
 if(img.src!==p.original){img.src=p.original;return}
 img.onerror=null;img.alt='Photo unavailable · '+p.form
}
function formButtons(i,p){
 const box=document.createElement('div')
 box.className='forms';box.style='display:flex;gap:6px;flex-wrap:wrap;margin:8px 0'
 for(const v of [p,...plumages[i].filter(v=>v!==p)]){
  const b=document.createElement('button')
  b.textContent=v.form;b.style='padding:6px 10px;font-size:13px;min-height:36px;'+(v===p?'border:2px solid #55a988':'')
  b.setAttribute('onclick','showForm('+i+','+v.j+')');box.append(b)
 }
 return box
}
function plumageCard(i,p,html){
 if(!p?.form)return html
 const box=document.createElement('div');box.innerHTML=html
 const button=box.querySelector('.viewPhoto')||box.querySelector('.thumb')
 button.removeAttribute('data-photo')
 button.title=p.form;button.setAttribute('aria-label',p.bird[4]+' · '+p.form)
 button.setAttribute('onclick','showForm('+i+','+p.j+')')
 const img=new Image();img.alt=p.form;img.loading='lazy';img.decoding='async'
 img.setAttribute('onerror','retryPhoto(this,'+i+','+p.j+')');img.src=p.image
 button.replaceChildren(img)
 const controls=formButtons(i,p)
 if(p.tie||!html.includes('class=tally')){
  const hint=document.createElement('small');hint.textContent=html.includes('class=tally')?'Several plumages match equally':'Compare plumage'
  hint.style.width='100%';controls.prepend(hint)
 }
 box.querySelector('.birdHead').after(controls)
 return box.innerHTML
}
function identity(b,summary='',selected){
 const i=lookup.get(b),p=profiles[i]
 return plumageCard(i,selected||plumages[i][0],'<div class=birdHead><button class=thumb onclick="photo('+i+')" aria-label="Enlarge photo of '+b[4]+'"><img loading=lazy decoding=async src="'+photoURL(p)+'" referrerpolicy="no-referrer" alt="'+b[4]+'"></button><div class=birdName><h3>'+b[4]+'</h3><i>'+b[1]+'</i>'+sound(b)+summary+'</div>'+
 '<div class=actions><button title="Notes" aria-label="Notes" aria-expanded=false onclick="fieldToggle(this)">'+art[0]+'</button><a target=_blank rel=noopener title="Images" aria-label="Images" href="'+p.url+'">'+art[1]+'</a>'+callControl(p.id)+'</div></div><div class=muted role=status></div><div class=notes hidden><p>'+p.tip+'</p><p class=muted>'+p.check+'</p></div>')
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
    '<a target=_blank href="'+b[5]+'">eBird ↗</a></article>'
 }).join('')+more(limit,a.length,'catalog')
}
const related={
 2:[[0,2],[0,4],[0,5],[6,7]],
 5:[[0,1],[2,3]],
 7:[[1,4],[2,4]],
 8:[[1,2],[2,3]],
 9:[[1,4],[3,5],[4,5]],
 10:[[4,5],[5,6],[4,8]]
}
// Symmetric compatibility; no transitive matches between unrelated hues.
const colourPairs=[['Orange','Brown',.7],['Orange','Buff',.6],['Orange','Red',.5],['Orange','Yellow',.4],['Orange','Grey',.1],['Black','Grey',.65],['White','Grey',.65],['White','Buff',.75],['Brown','Buff',.75],['Brown','Grey',.5],['Brown','Black',.35],['Buff','Yellow',.65],['Buff','Grey',.4],['Yellow','Green',.55],['Brown','Green',.45],['Blue','Purple',.65],['Blue','Green',.4],['Red','Purple',.4],['Grey','Blue',.35],['Black','Blue',.35],['Black','Purple',.35]]
function colourFit(a,b){
 a=groupColour(a);b=groupColour(b)
 if(a===b)return 2
 return 2*(colourPairs.find(([x,y])=>(x===a&&y===b)||(x===b&&y===a))?.[2]||0)
}
function patchFit(a,b){return !b.length?-1:Math.max(0,...a.flatMap(c=>b.map(k=>colourFit(c,k))))}
function compare(p){
 const rows=[]
 function add(label,expected,observed,level,weight){
  rows.push({label,expected,observed,level:observed==null?'unseen':level,weight})
 }
 const fit=lengthFit(p)
 add('Length',rangeText(p),sizes.length?sizes.map(v=>v+' cm').join(' / '):null,fit.level,sizeWeight)
 entries.forEach(([n,opts],i)=>{
  const y=p.t[i],observed=observedTrait(i)||null
  if(y==null)return add(n,'Unrecorded',observed,'unseen',0)
  const expected=labels[i]&&i!==billIndex?description(i,y):opts[y]
  const best=Math.max(-1,...choices[i].map(v=>traitScores[i][bucket(i,v)][profileIndex.get(p)]))
  add(n,expected,observed,['different','close','match'][best]||'unseen',weights[i])
 })
 zones.forEach((z,i)=>{
  let a=colors[i].map(family),b=p.c[i]
  if(!b.length)return add(z,"Unrecorded",null,"unseen",0)
  let value=patchFit(a,b)
  add(z,b.join(' / '),a.length?colors[i].map(c=>palette[c]?colourLabel(c):c+' ('+colourLabel(family(c))+')').join(' / '):null,value===2?'match':value>0?'close':'different',colourWeights[i]);rows[rows.length-1].value=value/2
 })
 const counts={match:0,close:0,different:0,unseen:0}
 let score=0
 for(const r of rows){
  counts[r.level]++
  if(r!==rows[0])score+=r.weight*(r.level==='unseen'?0:r.value??(r.level==='match'?1:r.level==='close'?.5:0))
 }
 return {rows,counts,score:combinedScore(fit,score,p)}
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
// A score of 2 is exact, 1 close, 0 different and -1 unrecorded.
const traitWeights={
 Build:1,'Bill vs head':12,'Bill shape':7,Neck:1,'Tail length':1,'Tail tip':6,
 Legs:2,Feet:1,Wings:6,Place:1,Action:2,Mark:7
}
const weights=entries.map(([name])=>traitWeights[name])
const bucket=(i,v)=>labels[i]?Math.round(4*v/(entries[i][1].length-1)):v
// Five slider positions map to three recorded ratios. Keep the UI positions independent.
const billIndex=entries.findIndex(([name])=>name==='Bill vs head')
const billBands=[0,0,1,2,2]
const candidates=profiles.flatMap((p,i)=>plumages[i].length?plumages[i]:[p])
const traitScores=entries.map(([,opts],i)=>(labels[i]||opts).map((_,x)=>
 Int8Array.from(candidates,p=>{
  if(p.t[i]==null)return -1
  if(i===billIndex)return 2-Math.abs(billBands[x]-p.t[i])
  const y=bucket(i,p.t[i])
  if(x===y)return 2
  return (labels[i]?Math.abs(x-y)===1:related[i]?.some(pair=>pair.includes(x)&&pair.includes(y)))?1:0
 })))
const colourScores=zones.map((_,i)=>Object.fromEntries(Object.keys(palette).map(c=>{
 return [c,Float64Array.from(candidates,p=>patchFit([c],p.c[i]))]
})))
const profileIndex=new Map(candidates.map((p,i)=>[p,i]))
const variants=candidates.map((p,i)=>({i,p}))
let ranking=[]
let colourInputs,colourKey,rankKey,revision=0
const byName=new Intl.Collator('en-GB',{sensitivity:'base'})
function compareRank(a,b){
 return b.score-a.score||b.match-a.match||a.distance-b.distance
}
function scoreBirds(){
 const values=choices.map((list,i)=>list.map(v=>bucket(i,v)))
 const key=JSON.stringify(colors)
 if(key!==colourKey){
  colourKey=key
  colourInputs=colors.map((patch,i)=>{
   if(!patch.length)return null
   const tables=patch.map(c=>colourScores[i][family(c)])
   return tables.length===1?tables[0]:tables.reduce((a,b)=>a.map((v,k)=>Math.max(v,b[k])))
  })
 }
 const next=[sizes,...values,key].join('|')
 if(rankKey===next)return false
 rankKey=next
 revision++
 const clues=[]
 values.forEach((list,i)=>{
  if(!list.length)return
  const best=list.map(v=>traitScores[i][v]).reduce((a,b)=>a.map((v,k)=>Math.max(v,b[k])))
  clues.push([best,weights[i]])
 })
 colourInputs.forEach((table,i)=>{if(table)clues.push([table,colourWeights[i]])})
 for(const r of variants){
  let score=0,match=0,close=0,different=0
  const fit=lengthFit(r.p)
  r.distance=fit.distance
  r.level=fit.level
  if(r.level==='match')match++
  else if(r.level==='close')close++
  else if(r.level==='different')different++
  for(let j=0;j<clues.length;j++){
   const c=clues[j],v=c[0][r.i]
   if(v===2){match++;score+=2*c[1]}
   else if(v>0){close++;score+=v*c[1]}
   else if(v===0)different++
  }
  r.score=2*combinedScore(fit,score/2,r.p);r.match=match;r.close=close;r.different=different
 }
 const bestForms=new Map()
 for(const r of variants){
  const prev=bestForms.get(r.p.bird)
  if(!prev||compareRank(r,prev)<0){
   r.p.tie=false;bestForms.set(r.p.bird,r)
  }else if(compareRank(r,prev)===0)prev.p.tie=true
 }
 ranking=[...bestForms.values()]
 ranking.sort((a,b)=>compareRank(a,b)||byName.compare(a.p.bird[4],b.p.bird[4]))
 return true
}
const frequency=colourScores.map(table=>Object.fromEntries(Object.entries(table).map(([c,s])=>[c,new Set(candidates.filter((_,j)=>s[j]===2).map(p=>p.bird)).size])))
// Reuse recent cards and their image elements. Native lazy loading and HTTP caching still apply.
const cardCache=new Map()
function updateTable(card){
 if(card.table.hidden||card.version===revision)return
 const html=settingsTable(compare(card.p).rows)
 if(card.lastHTML!==html){card.table.innerHTML=html;card.lastHTML=html}
 card.version=revision
}
function getCard(r){
 const {p,i}=r
 let card=cardCache.get(i)
 if(card&&card.tie!==p.tie){cardCache.delete(i);card=null}
 if(card)cardCache.delete(i)
 else{
  const el=document.createElement('article')
  const bars=p.c.map((cs,j)=>{
   const label=zones[j]+' · '+(cs.join(' / ')||'Unknown')
   const bands=cs.map(c=>'<i style="background:'+palette[c]+'"></i>').join('')
   return '<span role="img" aria-label="'+label+'" title="'+label+'">'+bands+'</span>'
  }).join('')
  const summary='<button class=tally title="All settings" aria-expanded=false aria-controls="settings-'+i+'"><span class=match></span><span class=close></span><span class=different></span></button>'
  el.innerHTML='<div class=row><small>'+rangeText(p)+'</small><div class=bar>'+bars+'</div></div>'+identity(p.bird,summary,p)+
   '<div class=tableSlot id="settings-'+i+'" hidden></div>'
  card={p,el,tie:p.tie,summary:el.querySelector('.tally'),table:el.querySelector('.tableSlot'),counts:el.querySelectorAll('.tally span'),length:el.querySelector('small')}
  card.summary.addEventListener('click',()=>{
   card.table.hidden=!card.table.hidden
   card.summary.setAttribute('aria-expanded',String(!card.table.hidden))
   updateTable(card)
  })
 }
 cardCache.set(i,card)
 if(card.length.className!==r.level)card.length.className=r.level
 for(const [j,name] of ['match','close','different'].entries()){
  if(card[name]!==r[name]){
   card[name]=r[name]
   card.counts[j].innerHTML='<b>'+r[name]+'</b> '+name
  }
 }
 updateTable(card)
 return card.el
}
let renderedLimit=0,renderedCount=0,lastRank=-Infinity,rankTimer=0
function queueRank(){
 if(rankTimer)return
 const delay=100-(performance.now()-lastRank)
 if(delay<=0)rank()
 else rankTimer=setTimeout(()=>rank(),delay)
}
function rank(limit=20){
 clearTimeout(rankTimer);rankTimer=0
 lastRank=performance.now()
 const active=lengthCm!=null||chosen.some(x=>x!=null)||colors.some(c=>c.length)
 if(!active){
  results.replaceChildren()
  liveBird.hidden=true
  liveBird.textContent=''
  heading.textContent='No settings selected'
  heading.nextElementSibling.hidden=true
  renderedLimit=0
  rankKey=null
  return
 }
 const changed=scoreBirds()
 if(!changed&&limit===renderedLimit)return
 const matches=ranking.filter(r=>r.score>0)
 const count=matches.length
 const title=count?'Closest matches':'No matching birds'
 if(heading.textContent!==title)heading.textContent=title
 const label=count+' of '+ranking.length+' species'
 const counter=heading.nextElementSibling
 if(counter.textContent!==label)counter.textContent=label
 counter.hidden=false
 const top=matches[0]
 let tied=1
 while(tied<count&&compareRank(matches[tied],top)===0)tied++
 const preview=top?top.p.bird[4]+(tied>1?' · +'+(tied-1)+' tied':'')+'  ›':''
 if(liveBird.textContent!==preview){liveBird.textContent=preview;liveBird.hidden=!preview}
 const visible=matches.slice(0,limit).map(getCard)
 const keep=new Set(visible)
 for(const el of [...results.children]){
  if(!keep.has(el)&&!el.classList.contains('more'))el.remove()
 }
 let cursor=results.firstElementChild
 for(const el of visible){
  if(el===cursor)cursor=cursor.nextElementSibling
  else results.insertBefore(el,cursor)
 }
 if(limit!==renderedLimit||count!==renderedCount){
  renderedCount=count
  results.querySelector('.more')?.remove()
  results.insertAdjacentHTML('beforeend',more(limit,count,'rank'))
  renderedLimit=limit
 }
 while(cardCache.size>Math.max(64,limit))cardCache.delete(cardCache.keys().next().value)
}
resetAll()

const guideObserver=new ResizeObserver(linkSwatches)
guideObserver.observe(bird);guideObserver.observe(document.getElementById('leaders'))

// A backdrop click targets the dialog itself. Ignore padding and drags from inside.
for(const dialog of [photoBox,callBox,picker,clueDialog]){
 let startedOutside=false
 function outside(e){
  const box=dialog.getBoundingClientRect()
  return e.target===dialog&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)
 }
 dialog.addEventListener('pointerdown',e=>{startedOutside=outside(e)})
 dialog.addEventListener('click',e=>{
  if(startedOutside&&outside(e))dialog.close()
  startedOutside=false
 })
}
document.addEventListener('click',e=>{
 const target=e.target
 for(const trigger of document.querySelectorAll('article [aria-expanded="true"]')){
  if(trigger.contains(target))continue
  const card=trigger.closest('article')
  const panel=card.querySelector(trigger.classList.contains('tally')?'.tableSlot':'.notes')
  if(panel&&!panel.contains(target)){
   panel.hidden=true
   trigger.setAttribute('aria-expanded','false')
  }
 }
})
