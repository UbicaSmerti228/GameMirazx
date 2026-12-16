'use strict';
const Valley=(()=>{
const {THREE,mount,companion}=MiraverseBundle
const {sin,cos,hypot,PI,abs,max,min,floor}=Math
const TAU=2*PI,clamp=(n,lo,hi)=>max(lo,min(hi,n))
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function surface(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function image(src){return new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=no;a.src=src})}
const paths=[
 [[0,33],[-10,19],[-6,13],[0,9],[0,2],[0,-7],[2,-14],[-9,-19],[-18,-20],[-28,-16],[-36,-14]],
 [[-28,-16],[-24,-24],[-20,-29],[-12,-35],[-3,-45],[8,-35],[15,-30],[25,-20]],
 [[-3,-45],[-4,-30],[-5,-21],[0,-7],[9,-13],[17,-16],[25,-20],[32,-14],[40,-4],[45,8],[42,14],[39,22],[27,14],[21,8],[6,7],[0,2]],
 [[0,2],[-13,-5],[-18,-9],[-18,-20]],[[0,2],[10,-5],[18,-13],[26,-26]],[[6,7],[4,14],[10,23],[0,33]]
]
const logs=[[0,-9,3.8],[-9,-32,3.7],[29,-12,3.6]]
const solids=[],scenery=[]
function place(id,x,z,w,h=w,solid=0){scenery.push({id,x,z,w,h});if(solid)solids.push({x,z,r:solid})}
function nearPath(x,z,r){
 for(const p of paths)for(let i=1;i<p.length;i++){
  const [a,b]=p[i-1],dx=p[i][0]-a,dz=p[i][1]-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1)
  if((a+t*dx-x)**2+(b+t*dz-z)**2<r*r)return true
 }
 return false
}
function decorate(){
 const rand=random(442)
 for(const [x,z,id,size] of [[-7,-3,0,7.6],[10,-6,2,7.3],[-13,3,1,6],[12,3,0,6],[12,15,2,6],[-4,23,0,7],[-12,-14,1,6],[7,-20,0,5],[18,-24,1,7],[-11,-42,2,5],[4,-42,1,8],[-36,-6,2,6],[29,3,1,5],[43,28,2,7],[-16,22,0,9],[-5,32,1,7],[22,16,0,7],[-25,-35,1,7]])place(id,x,z,size,size,.53)
 for(let i=0;i<130;i++){
   const a=rand()*TAU,r=52+rand()*18,w=4+rand()*7
   place(rand()<.68?1:rand()<.5?0:2,r*cos(a),r*sin(a),w)
 }
 for(const t of [[6,-29,-23,7,6.6,3],[6,-36,-27,5,5,2],[6,-18,-34,5,4.7,2],[7,26,-28,8,9,3.1],[8,32,21,6,6,2.4],[8,49,13,7,8,2.6],[8,37,8,5,5,1.9],[8,50,2,5,4,2]])place(...t)
 for(let i=0;i<148;i++){
  let x=rand()*94-47,z=rand()*93-47
  if(hypot(x,z)<13||nearPath(x,z,4.8))continue
  let w=1.2+rand()*2.2
  place(rand()<.72?5:8,x,z,w,w*.72)
 }
 for(let i=0;i<1180;i++){
  const x=rand()*100-50,z=rand()*104-52
  if(nearPath(x,z,1.94))continue
  let w=.31+rand()**2*.96
  place(rand()<.46?3:4,x,z,w,w*(.5+rand()*.36))
 }
 for(const p of paths)for(let k=1;k<p.length;k++){
  const [x,z]=p[k-1],dx=p[k][0]-x,dz=p[k][1]-z,len=hypot(dx,dz)
  for(let i=0;i<len;i+=1+rand()*2.5){
   let side=(rand()<.5?1:-1)*(2.2+rand()*1.45),w=.38+rand()*.74
   place(rand()<.52?3:4,x+(dx*i-dz*side)/len,z+(dz*i+dx*side)/len,w,w*.77)
  }
 }
 for(const [x,z,w] of logs)place('log',x,z,w,.62)
 place('gate',-3,-45,7,7);place('arch',42,14,7,6)
 for(const [x,z] of [[-14,15],[-16,16],[15,21]])place('pencil',x,z,.8,6+rand()*2)
}
decorate()
function paintGround(){
 const c=surface(2560),b=c.getContext('2d',{willReadFrequently:true}),r=random(13)
 b.fillStyle='#b8c878';b.fillRect(0,0,c.width,c.height)
 b.translate(1280,1280);b.scale(16,16)
 function blot(x,y,w,h,col){b.fillStyle=col;b.beginPath();b.ellipse(x,y,w,h,r()*.65,0,TAU);b.fill()}
 const tones=['#4a9370','#efca65','#d1d764','#709957','#567f54','#ffef91']
 for(let j=0;j<6200;j++){
  const x=r()*160-80,y=r()*160-80,w=.55+r()**3*6
  const base=x>28&&y>0?'#d59063':y< -36?'#728c91':tones[floor(r()*6)]
  for(let i=0;i<3;i++)blot(x+r()*w*.56,y+r()*w*.42,w,w*.68,base+'24')
 }
 function line(p,col,width,wobble=0){
  b.lineCap='round';b.lineJoin='round';b.strokeStyle=col;b.lineWidth=width;b.beginPath()
  for(let i=0;i<p.length-1;i++){
   let [x,z]=p[i],[u,v]=p[i+1],n=hypot(x-u,z-v)*3
   for(let j=0;j<n;j++)b.lineTo(x+(u-x)*j/n+(r()-.5)*wobble,z+(v-z)*j/n+(r()-.5)*wobble)
  }
  b.stroke()
 }
 for(const p of paths){
  line(p,'#e1c47763',4.2,1.2);line(p,'#a8805059',3.65,.5);line(p,'#e8c689',3.58,.5)
  line(p,'#f3d9a1',3,.67);line(p,'#fff0c164',2,.95)
  for(let i=0;i<5;i++)line(p.map(([x,z])=>[x+r()*1.7-.85,z+r()*1.7-.85]),'#ae734320',.08,.12)
 }
 const river=[[-42,12],[-22,11],[-12,14],[-4,12],[4,13],[10,12],[17,14],[25,13]]
 line(river,'#81874b',3.4,.4);line(river,'#599a9a',3,.4);line(river,'#8dcaba',2.4,.35);line(river,'#dcf8ce89',.13,.3)
 for(let i=0;i<800;i++){
  let x=r()*64-41,j=river.findIndex(a=>a[0]>x),[u,v]=river[j-1],[a,d]=river[j]
  blot(x,v+(d-v)*(x-u)/(a-u)+r()*2.5-1.25,r()*.48,.035,'#ffffe48c')
 }
 for(const [x,z] of [[-6,12.5],[4,13],[22,13.4]])for(let i=-5;i<=5;i++){
  b.fillStyle=i%2?'#a56542':'#bd8453';b.fillRect(x-1.95,z+i*.42,3.9,.4)
  b.fillStyle='#f2be7e';b.fillRect(x-1.95,z+i*.42,3.9,.055)
  for(const d of [-1.66,1.66])blot(x+d,z+i*.42+.18,.05,.05,'#69383e')
 }
 for(const a of scenery)if(a.w>1.3){
  blot(a.x+a.w*.18,a.z,a.w*.46,a.w*.19,'#384f4535')
  blot(a.x,a.z,a.w*.33,a.w*.12,'#34412e45')
 }
 for(let i=0;i<36000;i++){
  const x=r()*140-70,y=r()*140-70
  blot(x,y,.04+r()**2*.24,.02+r()*.052,r()<.5?'#fffadb58':'#6d602f30')
 }
 b.resetTransform()
 return c
}
// Depth-buffer the articulated models at their own resolution.
function painter(rig,size,span,offset){
 const c=surface(size),b=c.getContext('2d'),im=b.createImageData(size,size),data=im.data
 const depth=new Float32Array(size*size),normalMatrix=new THREE.Matrix3(),items=[]
 rig.root.traverse(m=>{
  if(!m.isMesh)return
  const g=m.geometry,v=g.attributes.position.array,rgb=m.material.color.clone().convertLinearToSRGB()
  items.push({m,v,n:g.attributes.normal.array,faces:g.index?.array||Uint16Array.from({length:v.length/3},(_,i)=>i),out:new Float32Array(v.length/3*4),col:[rgb.r*255,rgb.g*255,rgb.b*255]})
 })
 let last=-1
 return function pose(a,yaw,pitch,now,light){
  if(now-last<1/(light?20:36))return c
  last=now;rig.update(a.gait,a.speed,a.air)
  rig.root.rotation.set(pitch,yaw-a.angle,0,'XYZ');rig.root.updateMatrixWorld(true)
  depth.fill(-100);data.fill(0)
  for(const {m,v,n,faces,out,col} of items){
   const u=m.matrixWorld.elements,q=normalMatrix.getNormalMatrix(m.matrixWorld).elements
   for(let i=0,j=0;i<v.length;i+=3,j+=4){
    const x=v[i],y=v[i+1],z=v[i+2],p=size/span
    out[j]=size*.5+(x*u[0]+y*u[4]+z*u[8]+u[12])*p
    out[j+1]=size*offset-(x*u[1]+y*u[5]+z*u[9]+u[13])*p
    out[j+2]=x*u[2]+y*u[6]+z*u[10]+u[14]
    const a=n[i],f=n[i+1],d=n[i+2],nx=a*q[0]+f*q[3]+d*q[6],ny=a*q[1]+f*q[4]+d*q[7],nz=a*q[2]+f*q[5]+d*q[8]
    out[j+3]=(-.52*nx+.78*ny+.35*nz)/Math.sqrt(nx*nx+ny*ny+nz*nz+.00001)
   }
   for(let i=0;i<faces.length;i+=3){
    const j=faces[i]*4,k=faces[i+1]*4,l=faces[i+2]*4
    const x=out[j],y=out[j+1],dx=out[k]-x,dy=out[k+1]-y,ex=out[l]-x,ey=out[l+1]-y,den=dx*ey-dy*ex
    if(den>=-.001)continue
    const left=max(0,Math.ceil(x+min(0,dx,ex))),right=min(size-1,floor(x+max(0,dx,ex)))
    const top=max(0,Math.ceil(y+min(0,dy,ey))),bottom=min(size-1,floor(y+max(0,dy,ey)))
    for(let row=top;row<=bottom;row++)for(let xx=left;xx<=right;xx++){
     const a=((xx-x)*ey-(row-y)*ex)/den,f=((row-y)*dx-(xx-x)*dy)/den,d=1-a-f
     if(a<0||f<0||d<0)continue
     const at=row*size+xx,z=d*out[j+2]+a*out[k+2]+f*out[l+2]
     if(z<=depth[at])continue
     depth[at]=z
     const h=d*out[j+3]+a*out[k+3]+f*out[l+3]
     const shade=.82+.29*h+(h>.28?.06:0),grain=((at*3719%41)-20)*.4,o=at*4
     data[o]=col[0]*shade+grain+13;data[o+1]=col[1]*shade+grain+6;data[o+2]=col[2]*shade+grain+12-h*9;data[o+3]=255
    }
   }
  }
  for(let i=size;i<depth.length-size;i++){
   let z=depth[i]
   if(z!==-100&&z-min(depth[i-1],depth[i+1],depth[i-size],depth[i+size])>.15){
    const a=i*4;data[a]=data[a]*.5+27;data[a+1]=data[a+1]*.48+18;data[a+2]=data[a+2]*.55+15
   }
  }
  b.putImageData(im,0,0);return c
 }
}

const atlas=[[3,1,405,385],[430,1,391,381],[834,0,419,385],[20,412,385,366],[424,410,387,368],[834,461,419,303],[2,800,412,440],[445,783,341,455],[817,848,432,376]]
async function create(canvas){
 const [leaves,sky]=await Promise.all([image('art/plants.webp'),image('art/sky.webp')])
 const stamps=atlas.map(([x,y,w,h])=>{let c=surface(w,h);c.getContext('2d').drawImage(leaves,x,y,w,h,0,0,w,h);return c})
 const scene=new THREE.Group(),pony=painter(mount(scene),238,4.2,.83),dog=painter(companion(scene),132,2.4,.78)
 const ground=paintGround(),sheet=ground.getContext('2d').getImageData(0,0,2560,2560).data
 const road=surface(2),brush=road.getContext('2d',{alpha:false}),pen=canvas.getContext('2d',{alpha:false})
 const tile=surface(144),paper=tile.getContext('2d'),noise=paper.createImageData(144,144),r=random(16)
 for(let i=0;i<noise.data.length;i+=4){const c=r()>.5?254:35;noise.data[i]=c;noise.data[i+1]=c-7;noise.data[i+2]=c-17;noise.data[i+3]=r()*29}
 paper.putImageData(noise,0,0)
 const texture=pen.createPattern(tile,'repeat')
 let W,H,f,D,hz,camX,camZ,C,S,px,py,now,buffer,prev='',vignette
 const visible=[]
 function resize(w,h,ratio,light){
  W=canvas.width=Math.round(w*ratio);H=canvas.height=Math.round(h*ratio)
  hz=floor(H*(w<h?.327:.302));f=H*clamp(w/h*.67,.735,1.04)
  D=f*3.12/(H*(w<h?.245:.32))
  px=W*.5;py=H*(w<h?.708:.795)
  road.width=min(W,light?620:990);road.height=min(H-hz,light?300:488)
  buffer=brush.createImageData(road.width,road.height);prev=''
  vignette=pen.createRadialGradient(px,H*.49,H*.25,px,H*.5,hypot(px,H*.5))
  vignette.addColorStop(0,'rgba(87,58,27,0)');vignette.addColorStop(1,'rgba(79,48,23,.135)')
 }
 // Reverse perspective sampling keeps the painted path glued to the ground during turns.
 function floorLayer(x,z,yaw,lift){
  const stamp=[x,z,yaw,lift].join('/')
  if(prev!==stamp){
   prev=stamp
   const w=road.width,h=road.height,d=buffer.data
   for(let y=0;y<h;y++){
    const dist=(D*(py-hz)+lift*f)/((y+.5)*(H-hz)/h)
    const step=dist*W/w/f*16,du=C*step,dv=S*step
    let u=1280+16*(camX+dist*S)-du*w*.5,v=1280+16*(camZ-dist*C)-dv*w*.5
    const mist=clamp((dist-14)*.017,0,1),t=1-mist
    for(let i=y*w*4,end=i+4*w;i<end;i+=4,u+=du,v+=dv){
     if(t===0||u<1||v<1||u>=2559||v>=2559){d[i]=227;d[i+1]=219;d[i+2]=155;d[i+3]=255;continue}
     const a=u|0,b=v|0,j=(a+b*2560)*4,U=u-a,V=v-b
     const a0=(1-U)*(1-V)*t,a1=U*(1-V)*t,b0=(1-U)*V*t,b1=U*V*t
     d[i]=sheet[j]*a0+sheet[j+4]*a1+sheet[j+10240]*b0+sheet[j+10244]*b1+227*mist
     d[i+1]=sheet[j+1]*a0+sheet[j+5]*a1+sheet[j+10241]*b0+sheet[j+10245]*b1+219*mist
     d[i+2]=sheet[j+2]*a0+sheet[j+6]*a1+sheet[j+10242]*b0+sheet[j+10246]*b1+155*mist
     d[i+3]=255
    }
   }
   brush.putImageData(buffer,0,0)
  }
  pen.drawImage(road,0,hz,W,H-hz)
 }
 function shade(x,y,w,h,a=.35){
  pen.save();pen.translate(x,y);pen.scale(w,h)
  let g=pen.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(51,40,37,'+a+')');g.addColorStop(1,'rgba(51,40,37,0)')
  pen.fillStyle=g;pen.fillRect(-1,-1,2,2);pen.restore()
 }
 function ring(x,y,r,portal=false){
  pen.save();pen.translate(x,y);pen.scale(r,r)
  if(portal){
   let g=pen.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#fff5c3');g.addColorStop(.52,'#65beb2');g.addColorStop(1,'#366675')
   pen.fillStyle=g;pen.beginPath();pen.arc(0,0,1,0,TAU);pen.fill()
  }
  const colors=portal?['#6f428f','#52b2c9','#62c372','#ffe46c','#f89838','#da4930']:['#984521','#ffb737','#fff6ae','#fffbe1','#e68137','#fffdf7']
  for(let i=0;i<6;i++){
   pen.beginPath();const t=i*1.6+now*(i%2?.6:-.32),u=i*(portal?.042:.012)
   pen.ellipse(0,0,1+u,.98+u,t,0,i<3||portal?TAU:4.7)
   pen.strokeStyle=colors[i];pen.lineWidth=portal?.06:[.133,.105,.052,.025,.023,.014][i];pen.stroke()
  }
  pen.fillStyle='#fff9bb'
  for(let i=0;i<23;i++){
   let a=i*2.4+now*.36,s=1.05+.24*sin(i*25+now*1.3),p=.03+sin(i+now*3)*.016
   pen.fillRect(cos(a)*s,sin(a)*s,p,p)
  }
  pen.restore()
 }
 function prop(o,x,y,w,h){
  if(typeof o.id==='number'){
   if(o.w>1.3)shade(x,y,w*.55,w*.092)
   pen.drawImage(stamps[o.id],x-w*.5,y-h*.985,w,h);return
  }
  pen.save();pen.translate(x,y);pen.scale(w/100,h/100)
  if(o.id==='log'){
   pen.fillStyle='#734435';pen.fillRect(-50,-93,100,93);pen.fillStyle='#a46944';pen.fillRect(-50,-87,100,63)
   pen.fillStyle='#daa465';pen.fillRect(-50,-85,100,15)
   for(let i=-49;i<=50;i+=14)pen.fillRect(i,-89,1,81)
  }else if(o.id==='flag'){
   pen.fillStyle='#754137';pen.fillRect(-26,-100,4,100);pen.fillStyle='#be4c2b'
   pen.beginPath();pen.moveTo(-24,-98);pen.lineTo(46,-74);pen.lineTo(-24,-53);pen.fill()
   pen.fillStyle='#ffedb5';pen.font='bold 24px sans-serif';pen.fillText('✦',-21,-67)
  }else if(o.id==='letter'){
   pen.translate(0,-70+5*sin(now*1.85+o.z));pen.rotate(-.16)
   pen.fillStyle=o.used?'#edddba':'#fff7db';pen.strokeStyle='#724432';pen.lineWidth=3
   pen.fillRect(-42,-26,84,54);pen.strokeRect(-42,-26,84,54)
   pen.beginPath();pen.moveTo(-42,-26);pen.lineTo(0,7);pen.lineTo(42,-26);pen.stroke()
   pen.fillStyle=o.used?'#518674':'#cd4d30';pen.beginPath();pen.arc(0,6,9,0,TAU);pen.fill()
  }else if(o.id==='pencil'){
   pen.fillStyle='#d57a4c';pen.fillRect(-42,-90,84,90);pen.fillStyle='#f4bf55';pen.fillRect(-28,-90,38,90)
   pen.beginPath();pen.moveTo(-42,-90);pen.lineTo(0,-100);pen.lineTo(42,-90);pen.fillStyle='#875841';pen.fill()
  }else if(o.id==='arch'){
   pen.strokeStyle='#8c5549';pen.lineWidth=15;pen.beginPath();pen.moveTo(-45,0);pen.arc(0,-45,45,PI,TAU);pen.lineTo(45,0);pen.stroke()
   pen.lineWidth=12;pen.strokeStyle='#d98759';pen.stroke();pen.setLineDash([6,3]);pen.lineWidth=4;pen.strokeStyle='#ffc38a';pen.stroke()
  }else if(o.id==='gate')ring(0,-50,42,true)
  pen.restore()
 }
 function render(m){
  const {player:p,pal:d,yaw,race,light,goal}=m
  now=m.calm?0:m.time;C=cos(yaw);S=sin(yaw)
  camX=p.x-S*D;camZ=p.z+C*D
  const lift=p.air*.16,skyH=hz/.842,sw=skyH*3
  let shift=-(((yaw/TAU*4+.47)%2+2)%2)*sw
  pen.fillStyle='#e3db9b';pen.fillRect(0,0,W,H)
  for(let x=shift;x<W;x+=sw*2){
   pen.drawImage(sky,x,0,sw+1,skyH)
   pen.save();pen.translate(x+2*sw,0);pen.scale(-1,1);pen.drawImage(sky,0,0,sw+1,skyH);pen.restore()
  }
  floorLayer(p.x,p.z,yaw,lift)
  const haze=pen.createLinearGradient(0,hz-H*.03,0,hz+H*.08)
  haze.addColorStop(0,'#ffe6b300');haze.addColorStop(.3,'#f9e3acb0');haze.addColorStop(1,'#ffe6b300')
  pen.fillStyle=haze;pen.fillRect(0,hz-H*.03,W,H*.11)
  visible.length=0
  function add(a,actor=false){
   const dx=a.x-camX,dz=a.z-camZ,depth=dx*S-dz*C,side=dx*C+dz*S
   if(depth<.5||depth>74||abs(side)>depth*px/f+(a.w||3)*.61)return
   const k=f/depth,x=px+side*k,y=hz+((py-hz)*D+lift*f)/depth
   if(!actor&&(y-(a.h+1)*k>H||depth>37&&a.w<1.6))return
   if(!actor&&depth<D+.25&&a.h>1.25&&abs(side)<a.w*.55+1)return
   visible.push({a,depth,k,x,y})
  }
  for(const a of scenery)add(a)
  if(!race)for(const obj of m.points)add(obj)
  if(goal){
   const [x,z]=goal;add({id:'goal',x,z,w:4,h:4},true)
   const dist=hypot(x-p.x,z-p.z)
   for(let i=2.2;i<dist-2;i+=1.75)add({id:'dot',x:p.x+(x-p.x)*i/dist,z:p.z+(z-p.z)*i/dist,w:.35,h:.2},true)
  }
  add(p,true);add(d,true)
  visible.sort((a,b)=>b.depth-a.depth)
  for(const {a,depth,k,x,y} of visible){
   pen.globalAlpha=clamp((71-depth)/43,0,1)
   if(a===p||a===d){
    const rider=a===p,air=a.air,span=rider?4.2:2.4
    const sprite=(rider?pony:dog)(a,yaw,Math.atan((y-hz)/f),m.time,light)
    shade(x,y,k*(rider?1.12:.7),k*(rider?.54:.31),.56/(1+air))
    const size=k*span
    pen.drawImage(sprite,x-size*.5,y-(rider?.83:.78)*size-air*k,size,size)
   }else if(a.id==='goal'){
    if(depth>D+1)ring(x,y-1.82*k,k*1.6)
   }else if(a.id==='dot'){
    pen.fillStyle='#a66221';pen.beginPath();pen.ellipse(x,y,k*.19,k*.09,0,0,TAU);pen.fill()
    pen.fillStyle='#fff4ac';pen.beginPath();pen.ellipse(x,y-1,k*.15,k*.07,0,0,TAU);pen.fill()
   }else{
    if(depth<D&&a.h<1.26&&abs(x-px)<k*.9)pen.globalAlpha*=.25
    prop(a,x,y,a.w*k,a.h*k)
   }
  }
  pen.globalAlpha=1;pen.fillStyle=vignette;pen.fillRect(0,0,W,H)
  if(!light){pen.fillStyle=texture;pen.fillRect(0,0,W,H)}
  if(!m.calm)for(let i=0;i<23;i++){
   const t=now*.28+i*8.83
   pen.fillStyle='rgba(255,249,201,'+(.48+.4*sin(2*t))+')'
   pen.beginPath();pen.arc(W*((i*.636+1+sin(t)*.04)%1),H*(.4+.46*sin(i*165.1+t*.28)),H*.0026,0,TAU);pen.fill()
  }
 }
 function map(c,m){
  const b=c.getContext('2d'),k=c.width/112
  b.drawImage(ground,384,384,1792,1792,0,0,c.width,c.height)
  b.save();b.translate(c.width/2,c.height/2);b.scale(k,k)
  for(const a of scenery)if(a.w>3&&typeof a.id==='number')b.drawImage(stamps[a.id],a.x-a.w/2,a.z-a.h*.7,a.w,a.h)
  b.font='bold 5px sans-serif';b.textAlign='center'
  for(const a of m.points){
   b.fillStyle=a.race?'#a43d22':a.used?'#306256':'#fffcdd'
   b.strokeStyle='#4b4d38';b.lineWidth=.25;b.beginPath();b.arc(a.x,a.z,3.8,0,TAU);b.fill();b.stroke()
   b.fillStyle=a.race||a.used?'#fff9e2':'#9e4329';b.fillText(a.race?'⚑':a.used?'✓':'?',a.x,a.z+1.65)
  }
  b.translate(m.player.x,m.player.z);b.rotate(m.yaw);b.fillStyle='#183d55';b.strokeStyle='white';b.lineWidth=.7;b.beginPath();b.moveTo(0,-5);b.lineTo(3,3.6);b.lineTo(0,2);b.lineTo(-3,3.6);b.closePath();b.fill();b.stroke()
  b.restore()
 }
 return {resize,render,map}
}
return {create,solids,logs,clamp}
})()
