const ctx=bird.getContext('2d')
let W=960,H=570
function blend(values,x){
 const j=Math.floor(x)
 return values[j]+(values[Math.ceil(x)]-values[j])*(x-j)
}
const angle=.58
let hit,view
// Orthographic projection of rotated ellipsoids. Retain front surface for picking.
function model(){
 hit=new Int8Array(W*H).fill(-1)
 let depth=new Float32Array(W*H).fill(-999),shade=new Uint8Array(W*H),ca=Math.cos(angle),sa=Math.sin(angle)
 const shapes=[],oval=(...args)=>shapes.push(args)
 function render(x,y,z,a,b,c,r,region){
 let co=Math.cos(r),si=Math.sin(r),X=ox+zoom*(x*ca+z*sa),Y=oy+zoom*y,Z=z*ca-x*sa
 const A=[co*ca/a,-si*ca/b,sa/c],B=[si/a,co/b,0],C=[-co*sa/a,si*sa/b,ca/c],q=C.reduce((s,v)=>s+v*v,0)
 let dx=zoom*(Math.abs(co*a)+Math.abs(si*b)+sa*c),dy=zoom*(Math.abs(si*a)+Math.abs(co*b))
 for(let j=Math.max(0,Math.floor(Y-dy));j<Math.min(H,Y+dy);j++)for(let i=Math.max(0,Math.floor(X-dx));i<Math.min(W,X+dx);i++){
 let u=(i-X)/zoom,v=(j-Y)/zoom,f=A[0]*u+B[0]*v,g=A[1]*u+B[1]*v,h=A[2]*u,t=f*C[0]+g*C[1]+h*C[2],d=t*t-q*(f*f+g*g+h*h-1)
 if(d<0)continue
 let w=(Math.sqrt(d)-t)/q,k=i+j*W
 if(Z+w<depth[k])continue
 depth[k]=Z+w;f+=w*C[0];g+=w*C[1];h+=w*C[2]
 let nx=f*A[0]+g*A[1]+h*A[2],ny=f*B[0]+g*B[1],nz=Math.sqrt(d)
 shade[k]=Math.round(92+56*(-nx*.5-ny*.75+nz*.42)/Math.hypot(nx,ny,nz))
 hit[k]=typeof region=='function'?region(u*ca-w*sa,v):region
 }}
 const [build,bill,kind,neck,tail,tip,leg,foot,wing]=chosen
 const bulk=blend([.74,1,1.26],build??1),height=65*bulk,width=59*bulk
 const reach=blend([0,55,134],neck??1),head=blend([42,47,51],build??1)
 const hx=-99-reach*.32,hy=-height*.98-reach
 const toeY=height+blend([18,32,67,128,188],leg??2)
 // Keep the attachments embedded as the body gets deeper or narrower.
 for(const side of [-1,1]){
  const z=side*width*.37,x=side*13+7
  const shin=foot===3?6:blend([4,4,4,3,3],leg??2)
  oval(x,(toeY+height*.52)/2,z,shin,(toeY-height*.52)/2+4,shin,0,10)
  const span=[27,48,39,28,37][foot??0]
  if(foot===2)oval(x-17,toeY,z,20,4,16,-.08,10)
  for(let j=-1;j<=1;j++){
   let len=span*(j? .78:1)
   for(let k=0;k<=8;k++){
    let t=k/8
    oval(x-t*len,toeY+(foot===3?12*t**4:4*t)+j*2,z+j*t*15,len/10+1,foot===4?4:2.4,foot===4?5:2.6,0,10)
   }
  }
  if(foot!==2)oval(x+6,toeY+2,z,12,2.6,3,.19,10)
 }
 const L=blend([61,128,216],tail??1)
 for(let j=-5;j<=5;j++){
  let f=j/5,u=Math.abs(f),ratio=[1,1-.24*u*u,.76+.24*u,.39+.61*u,1-.44*u][tip??0]
  let len=L*ratio+14,dy=.24*len+f*(tip===3?30:14)
  oval(73+len/2,18+dy/2,f*16,Math.hypot(len,dy)/2+4,5,8,Math.atan2(dy,len),8)
 }
 oval(0,1,0,111,height,width,.23,(x,y)=>x>79-y*.21?7:y<-.08*x-height*.45+.0017*x*x?5:x<-43+.25*y-.003*y*y?3:4)
 // A curved chain from the shoulders to the base of the skull.
 const steps=12+Math.ceil(reach/4)
 for(let j=0;j<=steps;j++){
  let t=j/steps,r=(1-t)**3*(31*bulk)+head*(.78-.27*Math.min(1,reach/65)+.21*t**5)
  let x=-63+(hx+63)*t+reach*.078*Math.sin(2*Math.PI*t)
  oval(x,-height*.34+(hy+height*.34)*t,0,r,r+4,r*.94,0,(dx,dy)=>dx>r*.67?5:t<.19?3:2)
 }
 for(let side of [-1,1]){
  let z=side*width*.73,span=[103,75,90,91][wing??2],h=height*[.43,.55,.62,.54][wing??2]
  oval(span-66,0,z,span,h,width*.46,.23,6)
  if(wing===3||wing===0)for(let j=0;j<5;j++)
   oval(77-j*4,j*9-4,z,wing===3?61-j*3:68-j*7,8,10,.16+j*.035,6)
 }
 oval(hx,hy,0,head*1.08,head,head,0,(x,y)=>y<-head*.45+.006*x*x?0:y>head*.47-.005*x*x?2:1)
 if(chosen[11]===2)for(let j=0;j<4;j++)oval(hx+j*5,hy-head*.99,0,10,head*(.8-j*.1),12,.28+j*.09,0)
 const type=kind??0
 const length=head*blend([.67,2,3.15],bill??1)
 const count=Math.ceil(length/1.6)+6
 for(let i=0;i<=count;i++){
  let t=i/count,fall=[.03,.04,0,.38,-.28,.32,.04,.07][type]
  let y=hy+head*.12+length*fall*t**(type===3?5:2.6)
  let flare=Math.exp(-((t-.84)**2)/.014),taper=Math.sqrt(Math.min(1,(1-t)*9))
  let h=head*[.16*(1-t),.4*(1-t),.23*(1-t),.32*(1-t**2),.105*(1-t*.88),.15*(1-t*.85),(.08+.09*flare)*taper,(.19-.06*t)*taper][type]+.85
  let w=type===6?head*(.12+.31*flare)*taper:type===7?head*(.28+.14*t)*taper:h*1.15
  oval(hx-head*.88-(length+head*.19)*(type===3?Math.sin(t*1.55):t),y,0,Math.min(7,2+0.6*h),h,Math.max(1,w),0,9)
 }
 for(let side of [-1,1]){
  let z=side*head*.87
  oval(hx-head*.41,hy-head*.17,z,8,8,7,0,11)
  oval(hx-head*.41-3,hy-head*.17-3,z+side*5,2,2,2,0,12)
 }
 // Fit the complete projected silhouette in both camera positions.
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
 for(let [x,y,z,a,b,c,r] of shapes){
  let X=x*ca+z*sa,dx=Math.hypot(a*Math.cos(r)*ca,b*Math.sin(r)*ca,c*sa),dy=Math.hypot(a*Math.sin(r),b*Math.cos(r))
  left=Math.min(left,X-dx);right=Math.max(right,X+dx)
  top=Math.min(top,y-dy);bottom=Math.max(bottom,y+dy)
 }
 let zoom=W/960*Math.min(2.14,890/(right-left),516/(bottom-top))
 const ox=W/2-zoom*(left+right)/2,oy=H/2-zoom*(top+bottom)/2
 for(let args of shapes)render(...args)
 smoothPlumage(shade)
 return shade
}
// Suppress faceting at the seams while keeping the hit map and shading aligned.
function smoothPlumage(values){
 const radius=W===960?7:3
 const source=new Int8Array(hit)
 const votes=new Int32Array(8)
 for(let y=radius;y<H-radius;y++)for(let x=radius;x<W-radius;x++){
  const k=y*W+x,n=source[k]
  if(n<0||n>7)continue
  if(source[k-radius]===n&&source[k+radius]===n&&source[k-radius*W]===n&&source[k+radius*W]===n)continue
  votes.fill(0)
  let sum=0,total=0
  for(let j=-radius;j<=radius;j+=2)for(let i=-radius;i<=radius;i+=2){
   const weight=radius*radius+1-i*i-j*j
   if(weight<=0)continue
   const other=k+j*W+i,tag=source[other]
   if(tag<0||tag>7)continue
   votes[tag]+=weight
   sum+=weight*values[other];total+=weight
  }
  let best=n
  for(let i=0;i<8;i++)if(votes[i]>votes[best])best=i
  hit[k]=best
  if(total)values[k]=Math.round(.35*values[k]+.65*sum/total)
 }
}

// Walk the projected silhouette. Internal borders never enter this graph.
function silhouette(){
 const edges=new Map(),stride=W+1,path=new Path2D()
 function edge(a,b){
  const list=edges.get(a)
  if(list)list.push(b)
  else edges.set(a,[b])
 }
 for(let k=0;k<hit.length;k++){
  if(hit[k]<0)continue
  let a=k+Math.floor(k/W)
  if(hit[k-W]<0)edge(a,a+1)
  if(hit[k+1]<0)edge(a+1,a+1+stride)
  if(hit[k+W]<0)edge(a+1+stride,a+stride)
  if(hit[k-1]<0)edge(a+stride,a)
 }
 for(const start of edges.keys())while(edges.has(start)){
  const ring=[]
  let p=start
  do{
   ring.push([p%stride,Math.floor(p/stride)])
   const out=edges.get(p)
   const q=out.pop()
   if(!out.length)edges.delete(p)
   p=q
  }while(p!==start)
  if(ring.length<10)continue
  // Average short arcs and convert a periodic cubic B-spline to Bézier segments.
  const n=Math.max(5,Math.round(ring.length/(W/160)))
  const knots=Array.from({length:n},(_,i)=>{
   let a=Math.floor(i*ring.length/n),b=Math.floor((i+1)*ring.length/n),x=0,y=0
   for(let j=a;j<b;j++){x+=ring[j][0];y+=ring[j][1]}
   return [x/(b-a),y/(b-a)]
  })
  // Relax head, neck, body and wing bends. Retain bill, toes and feather tips.
  for(let pass=0;pass<4;pass++){
   const previous=knots.slice()
   for(let i=0;i<n;i++){
    const [x,y]=previous[i]
    const k=Math.round(y)*W+Math.round(x)
    if(![k,k-1,k-W,k-W-1,k+1,k+W].some(v=>hit[v]>=0&&hit[v]<=7))continue
    const a=previous[(i+n-1)%n],b=previous[(i+1)%n]
    knots[i]=[.5*x+.25*(a[0]+b[0]),.5*y+.25*(a[1]+b[1])]
   }
  }
  for(let i=0;i<n;i++){
   const [x,y]=knots[i],[u,v]=knots[(i+1)%n],[s,t]=knots[(i+2)%n]
   if(!i){
    const [a,b]=knots[n-1]
    path.moveTo((a+4*x+u)/6,(b+4*y+v)/6)
   }
   path.bezierCurveTo((2*x+u)/3,(2*y+v)/3,(x+2*u)/3,(y+2*v)/3,(x+4*u+s)/6,(y+4*v+t)/6)
  }
  path.closePath()
 }
 return path
}
let outline
let shade,last
let tmp,im,cx,paintKey
function draw(drag=false){
 W=drag?480:960;H=drag?285:570
 const key=[W,angle,...chosen.slice(0,9),chosen[11]===2].join('|')
 if(last!==key){shade=model();outline=silhouette();findTargets();last=key}
 const paint=key+JSON.stringify(colors)
 if(paint!==paintKey){
 if(!tmp||tmp.width!==W){tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;cx=tmp.getContext('2d');im=cx.createImageData(W,H)}
 let data=im.data
 data.fill(0)
 let rgb=colors.map(cs=>cs.map(c=>parseInt(colourCode(c).slice(1).replace(/^(.)(.)(.)$/, "$1$1$2$2$3$3"),16)))
 for(let k=0;k<hit.length;k++){
 let n=hit[k];if(n<0)continue
 let edge=(hit[k-1]>=0&&hit[k-1]!==n)||(hit[k+1]>=0&&hit[k+1]!==n)||(hit[k-W]>=0&&hit[k-W]!==n)||(hit[k+W]>=0&&hit[k+W]!==n)
 let group=rgb[n],color=group?.[Math.floor(k%W/(18*W/960))%group.length]
 for(let m=0;m<3;m++)data[k*4+m]=n==11?22:n==12?255:edge?48:color==null?shade[k]+26:((color>>(16-m*8))&255)+shade[k]-105
 data[k*4+3]=n>=11?255:edge?205:color==null?128:230
 }
 cx.putImageData(im,0,0);paintKey=paint
 }
 ctx.clearRect(0,0,960,570)
 let cm=lengthCm??middleSize,scale=.63+.37*Math.log(cm/9)/Math.log(101/9)
 let [title,num,type]=nearest(cm)
 ctx.save();ctx.translate(473,245);ctx.scale(1.85*scale,1.85*scale)
 const darkGuide=document.documentElement.classList.contains('dark')
 ctx.strokeStyle=darkGuide?'rgba(174,201,191,.34)':'rgba(56,92,81,.32)'
 ctx.fillStyle=darkGuide?'rgba(174,201,191,.046)':'rgba(56,92,81,.042)'
 ctx.lineWidth=1.8;ctx.lineCap='round';ctx.setLineDash([14,11])
 const path=[
 'M-208 -47 L-163 -58 Q-139 -127 -63 -85 Q27 -68 106 8 L213 39 L194 59 L91 48 Q-47 110 -99 29 Q-137 5 -160 -38 Z M-17 64L-7 110H-33 M15 61L27 110H5',
 'M-210 -67 L-142 -78 Q-126 -119 -89 -97 Q-65 -91 -48 -41 Q38 -68 138 2 L207 13 L154 51 Q-47 103 -84 21 L-110 -38 L-144 -56Z',
 'M-213 -110 Q-185 -87 -130 -99 Q-99 -132 -72 -88 Q-63 -49 -12 -29 Q66 -48 144 3 L207 11 L130 41 Q-5 79 -57 25 L-101 -68 Z M8 50L20 147H-19 M44 50L53 147H21',
 'M-217 -63 Q-219 -98 -173 -86 Q-131 -135 -72 -81 Q0 -82 123 9 L213 32 L194 68 L89 47 Q-35 123 -105 20 L-151 -59 Q-203 -77 -217 -63Z M-29 76L-15 116H-44 M20 71L36 115H5',
 'M-210 -55 L-169 -68 Q-125 -127 -56 -70 Q10 -62 55 -5 L219 72 L202 89 L44 37 Q-85 97 -116 -18 L-166 -45 Z M-55 50L-40 110H-66'
,
 'M-214 -100 L-168 -119 Q-112 -150 -100 -84 L-71 -29 Q37 -62 142 2 L208 16 L158 47 Q-79 114 -112 -6 L-135 -79 Z M3 65L14 122H-19 M53 60L62 122H29',
 'M-201 -56 L-162 -69 Q-135 -133 -58 -85 Q-11 -89 103 -2 L210 35 L195 57 L86 44 Q-52 127 -122 12 L-160 -42 Z M-13 75L-4 111H-29 M22 69L35 111H11',
 'M-213 -64 L-151 -78 Q-104 -124 -41 -66 Q43 -70 140 15 L205 31 L196 62 L105 48 Q-51 104 -143 -47 Z M-12 64L-3 123H-32 M26 63L38 123H10',
 'M-215 -63 L-151 -80 Q-98 -137 -66 -74 L-57 -41 Q51 -73 138 -7 L212 -18 L161 37 Q-59 109 -94 18 L-121 -43 L-210 -49 Z',
 'M-208 -48 Q-215 -98 -163 -83 Q-117 -137 -48 -81 Q33 -82 125 2 L218 38 L201 85 L87 47 Q-89 116 -145 -55 Q-190 -75 -208 -48 Z M-30 68L-19 116H-52 M23 67L35 116H2',
 'M-218 -49 Q-220 -106 -157 -92 Q-101 -134 -48 -84 Q52 -96 140 13 L205 43 L187 74 L102 51 Q-64 120 -154 -60 Q-188 -75 -218 -49 Z M-30 78L-19 119H-52 M27 68L35 119H4'
,
 'M-212 -55L-159 -78 Q-106 -134 -47 -68 Q44 -70 110 4 L202 35 L181 57 L101 43 Q-65 114 -148 -37Z M-15 66L-7 117H-33 M22 65L37 117H10',
 'M-210 -78L-162 -90 Q-129 -134 -76 -98 L-51 -53 Q11 -61 91 8 L210 52 L193 80 L70 53 Q-84 101 -115 -17 L-138 -67Z M-21 59L-16 110H-40 M15 64L27 110H-1',
 'M-208 -96L-167 -115 Q-119 -150 -98 -99 Q-97 -62 -66 -40 Q14 -59 151 3 L204 17 L155 45 Q-82 117 -110 -7 L-139 -82 Z M0 72L15 120H-21 M46 61L59 120H27'
 ][type]
 // Only the closed body carries a wash. Legs are separate open strokes.
 ctx.fill(new Path2D(path.split('Z')[0]+'Z'))
 ctx.stroke(new Path2D(path));ctx.restore()
 view=[480*(1-scale),285*(1-scale)+12,scale];ctx.save();ctx.translate(view[0],view[1]);ctx.scale(scale*960/W,scale*960/W);ctx.clip(outline);ctx.drawImage(tmp,0,0);ctx.restore()
 ctx.save()
 ctx.translate(view[0],view[1])
 const factor=scale*960/W
 ctx.scale(factor,factor)
 ctx.lineJoin='round'
 if(document.documentElement.classList.contains('dark')){
  ctx.strokeStyle='#8a9891'
  ctx.lineWidth=8/factor
  ctx.stroke(outline)
 }
 ctx.lineWidth=4.5/factor
 ctx.strokeStyle='#000'
 ctx.stroke(outline)
 ctx.restore()
 linkSwatches()
}
bird.onclick=e=>{if(W!==960)draw();let r=bird.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*W/r.width-view[0])/view[2]),y=Math.floor(((e.clientY-r.top)*H/r.height-view[1])/view[2]);if(x<0||x>=W||y<0||y>=H)return;let n=hit[y*W+x];if(n>=0)pick(n>10?1:n)}
