const photoURLs=["https://avifauna.hkbws.org.hk/images/avifauna/species/0360/043400/043400_koelko_-2014-02.jpg", "https://avifauna.hkbws.org.hk/images/avifauna/species/0300/036500/036500_pjl_2024-03a.jpg", "https://avifauna.hkbws.org.hk/images/avifauna/species/0290/036000/036000_john_jemi_holmes_2007_03.jpg", "https://avifauna.hkbws.org.hk/images/avifauna/species/0200/028000/028000_mhale_2011-10.jpg", "https://avifauna.hkbws.org.hk/images/avifauna/species/0080/009800/009800_BLACK-WINGED%20STILT_Himantopus%20himantopus_1.jpg", "https://avifauna.hkbws.org.hk/images/avifauna/species/0080/009900/009900_PIED%20AVOCET_Recurvirostra%20avosetta_1.jpg", "https://avifauna.hkbws.org.hk/images/2024/12/15/014_john_holmes_2005_011.jpg", "https://avifauna.hkbws.org.hk/images/avifauna/species/0180/026100/026100_black-kite_milvus-migrans_2.jpg", "https://avifauna.hkbws.org.hk/images/2024/12/15/john_holmes_2021_05.jpg", "https://avifauna.hkbws.org.hk/images/avifauna/species/0170/023100/023100_grey-heron_ardea-cinerea_1.jpg"];
const refs=[['Goldcrest',9,0],['Blue Tit',12,6],['Starling',21,7],['Coot',38,1],['Avocet',43,2],['Magpie',46,4],['Buzzard',53,3],['Mallard',58,8],['Greylag Goose',83,5],['Golden Eagle',90,9],['White-tailed eagle',97,10]]
const nearest=x=>refs.reduce((a,b)=>Math.abs(b[1]-x)<Math.abs(a[1]-x)?b:a)
let lengthCm=null,colors,chosen
const entries=Object.entries(traits).map(([n,x])=>[n,x.split('|')])
const middleSize=55,anchors=[9,21,55,83,101]
function sizeAt(position){return Math.round(blend(anchors,position/25)*10)/10}
function sizePosition(cm){
 const end=Math.max(1,anchors.findIndex(n=>n>=cm))
 return 25*(end-1+(cm-anchors[end-1])/(anchors[end]-anchors[end-1]))
}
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
 if(n===2)formPanel.open=true
 if(n===3)cluePanel.open=true
 window.scrollTo(0,0)
}
function page(n){birdToggle.setAttribute("aria-expanded",String(!n&&idview.dataset.step!=="4"));idview.hidden=!!n;names.hidden=!n;document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('on',n==i));if(n)catalog();scrollTo(0,0)}
function resetAll(){stepTo(0);colors=zones.map(()=>[]);chosen=entries.map(()=>null);controls();setSize(null)}
function setSize(x,drag=false){
 lengthCm=x;if(!drag)size.value=sizePosition(x??middleSize);
 useSize.textContent=x==null?'Use 55 cm':'Clear size'

 useSize.onclick=()=>setSize(lengthCm==null?middleSize:null)
 sz.textContent=x?'≈ '+Math.round(x)+' cm  ×':'55 cm · unset'
 ref.textContent='Nearest UK size · '+nearest(x??middleSize)[0]
 size.setAttribute('aria-valuetext',sz.textContent+' '+nearest(x??middleSize)[0])
 if(drag)scheduleDraw();else finishDrag()
}
function controls(){
 const html=entries.map(([n,opts],i)=>{
  const sliding=!!labels[i],max=opts.length-1,pos=chosen[i]??max/2
  const label=sliding?description(i,pos)+(chosen[i]==null?' · unset':' ×'):''
  const slider=sliding?'<input type=range aria-label="'+n+'" aria-valuetext="'+label+'" min=0 max="'+max+'" step="0.01" value="'+pos+'" oninput="slide(this,'+i+')" onchange="finishDrag()">':''
  const buttons=(labels[i]||opts).map((o,j)=>{
   const value=sliding?max*j/4:j,active=chosen[i]!=null&&(sliding?description(i,pos)===o:chosen[i]===j)
   return '<button aria-pressed="'+active+'" class="'+(active?'on':'')+'" onclick="choose('+i+','+value+')">'+o+'</button>'
  }).join('')
  return '<div class=control><label>'+n+(sliding?'<button class=minor onclick="choose('+i+',null)">'+label+'</button>':'')+'</label>'+slider+'<div class="'+(sliding?'scale':'wrap')+'">'+buttons+'</div></div>'
 })
 shape.innerHTML=html.slice(0,9).join('');context.innerHTML=html.slice(9).join('')
 parts.innerHTML=zones.map((z,i)=>'<button onclick="pick('+i+')">'+colors[i].map(dot).join('')+z+'</button>').join('')
}
function dot(c){return '<span class=dot title="'+c+'" style="background:'+palette[c]+'"></span>'}
function slide(el,i){
 chosen[i]=+el.value
 let text=description(i,chosen[i])
 el.parentElement.querySelector('.minor').textContent=text+' ×'
 el.setAttribute('aria-valuetext',text)
 el.parentElement.querySelectorAll('.scale button').forEach(b=>{b.classList.toggle('on',text===b.textContent);b.setAttribute('aria-pressed',String(text===b.textContent))})
 scheduleDraw()
}
function choose(i,j){chosen[i]=chosen[i]===j?null:j;controls();draw();rank()}
function pick(i){
 patch.textContent=zones[i];paints.innerHTML=''
 for(let c in palette){let b=document.createElement('button');b.innerHTML=dot(c)+c;b.className=colors[i].includes(c)?'on':'';b.onclick=()=>{colors[i]=colors[i].includes(c)?colors[i].filter(v=>v!==c):[...colors[i],c];pick(i);controls();draw();rank()};paints.append(b)}
 if(!picker.open)picker.showModal()
}
function sound(b){
 return '<div class=sound>'+[...b[2]].map((k,i)=>'<a title="CUHK dictionary" target=_blank href="https://humanum.arts.cuhk.edu.hk/Lexis/lexi-can/'+codes[k]+'">'+k+'<span>'+b[3].split(' ')[i]+'</span></a>').join('')+'<button onclick="say('+birds.indexOf(b)+',this)">▷ Listen</button></div>'
}
window.speechSynthesis?.getVoices()
function say(i,el){
 let s=window.speechSynthesis,v=s?.getVoices().find(v=>/^(yue|zh[-_]HK|zh[-_]Hant[-_]HK)/i.test(v.lang))
 function fail(){el.parentNode.nextElementSibling.textContent='No Cantonese voice available. Tap each Chinese character for CUHK pronunciation help.'}
 if(!v)return fail()
 let a=new SpeechSynthesisUtterance(birds[i][2]);a.voice=v;a.lang=v.lang;a.rate=.8;a.onerror=fail;s.cancel();s.speak(a)
}
const photographers=['Koel Ko','Paul Leader','John and Jemi Holmes','Martin Hale','John and Jemi Holmes','John and Jemi Holmes','John and Jemi Holmes','Michelle and Peter Wong','John and Jemi Holmes','John and Jemi Holmes']
function photo(i){
 let p=profiles[i]
 largePhoto.src=photoURLs[i];largePhoto.alt=photoName.textContent=p.bird[4]
 credit.textContent='Photo © '+photographers[i]+' · The Avifauna of Hong Kong'
 sourceLink.href='https://avifauna.hkbws.org.hk/species/'+p.url
 photoBox.showModal()
}
function identity(b){
 const i=profiles.findIndex(p=>p.bird===b)
 let thumb=i<0?'':'<button class=thumb onclick="photo('+i+')" aria-label="Enlarge photo of '+b[4]+'"><img loading=lazy src="'+photoURLs[i]+'" referrerpolicy="no-referrer" alt="'+b[4]+'"></button>'
 return thumb+ '<h3>'+b[4]+'</h3><i>'+b[1]+'</i>'+sound(b)+'<div class=muted></div>'}
function catalog(){
 const clean=x=>x.toLowerCase().replace(/[0-9\s’'-]/g,'')
 let a=birds.filter(b=>b.slice(0,5).some(x=>clean(x).includes(clean(search.value))))
 count.textContent=a.length+' of 308 species'
 library.innerHTML=a.map(b=>'<article>'+identity(b)+(b[0]!==b[4]?'<p>Also listed as '+b[0]+'</p>':'')+'<a target=_blank href="'+b[5]+'">eBird ↗</a></article>').join('')
}
function loadBird(i){
 let p=profiles[i];colors=p.c.map(x=>x.slice());chosen=p.t.slice();controls();setSize(Math.round((p.lo+p.hi)/2));results.scrollTop=0;stepTo(2)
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
 add('Length',p.lo+'–'+p.hi+' cm',lengthCm==null?null:Math.round(lengthCm*10)/10+' cm',d===0?'match':d<=.2*lengthCm?'close':'different',3)
 entries.forEach(([n,opts],i)=>{
  let x=chosen[i],y=p.t[i],name=v=>labels[i]?description(i,v):opts[v]
  let near=labels[i]?Math.abs(labels[i].indexOf(name(x))-labels[i].indexOf(name(y)))===1:
    related[i]?.some(pair=>pair.includes(x)&&pair.includes(y))
  add(n,name(y),x==null?null:name(x),name(x)===name(y)?'match':near?'close':'different',[1,2,4,1,1,3,2,1,2,1,2,3][i])
 })
 zones.forEach((z,i)=>{
  let a=colors[i],b=p.c[i]
  let same=a.some(c=>b.includes(c))
  let near=a.some(c=>b.some(k=>closeColours.some(group=>group.includes(c)&&Math.abs(group.indexOf(k)-group.indexOf(c))===1)))
  add(z,b.join(' / '),a.length?a.join(' / '):null,same?'match':near?'close':'different',2)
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
 return '<div class="comparison"><div class="compareHeader"><span>Setting</span><span>Yours</span><span>Bird</span></div>'+rows.map(({label,expected,observed,level},j)=>
  (j===13?'<h4>Colours</h4>':'')+'<div class="compareLine '+level+'"><div>'+label+'<small>'+({match:'Match',close:'Close',different:'Different',unseen:'Unseen'})[level]+'</small></div><span>'+(observed??'—')+'</span><b>'+expected+'</b></div>').join('')+'</div>'
}
function rank(){
 const opened=new Set([...results.querySelectorAll('details[open]')].map(el=>el.dataset.id))
 let a=profiles.map((p,i)=>({p,i,...compare(p)})).sort((a,b)=>b.score-a.score||b.counts.match-a.counts.match)
 let total=24-a[0].counts.unseen
 heading.textContent=total?'Closest examples':'Example cards'
 info.textContent=total?'Using '+total+(total===1?' clue. ':' clues. ')+'Close matches get half credit. Bill shape carries extra weight. Grey settings are ignored.':'Try a card to see its settings, or start with a single clue. Unseen settings stay grey.'
 results.scrollTop=0
 results.innerHTML=a.map(({p,i,rows,counts:c})=>{
 const tally=total?'<div class=tally><span class=match>'+c.match+' match</span><span class=close>'+c.close+' close</span><span class=different>'+c.different+' different</span></div>':''
 const details='<details data-id="'+i+'" '+(opened.has(String(i))?'open':'')+'><summary>All settings</summary>'+settingsTable(rows)+'</details>'
 return '<article><div class=row><small class="'+rows[0].level+'">'+p.lo+'–'+p.hi+' cm · '+nearest((p.lo+p.hi)/2)[0]+'</small><div class=bar>'+p.c.map((cs,j)=>'<span title="'+zones[j]+' · '+cs.join('/')+'" style="background:'+palette[cs[0]]+'"></span>').join('')+'</div></div>'+identity(p.bird)+tally+'<p>'+p.tip+'</p><p class=muted>'+p.check+'</p><div class=row><button class=primary onclick="loadBird('+i+')">Try settings</button><a target=_blank href="https://avifauna.hkbws.org.hk/species/'+p.url+'">Photos & guide ↗</a></div>'+details+'</article>'
 }).join('')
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
