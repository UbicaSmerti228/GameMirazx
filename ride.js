'use strict';
(()=>{
const $=id=>document.getElementById(id)
const {PI,sin,cos,hypot,atan2,exp,abs,min,max}=Math
const {clamp}=Valley
const routes=[
 {id:'doodle',name:'Поля с пометками',start:[4,6],gates:[[0,-6],[9,-13],[9,-24],[-12,-20],[-18,-9],[0,2]]},
 {id:'vhs',name:'Перемотка',start:[-28,-16],gates:[[-22,-29],[-9,-34],[0,-43],[8,-31],[0,-15],[-15,-11],[-28,-16]]},
 {id:'lab',name:'Протокол «Пони»',start:[25,-20],gates:[[31,-14],[39,-4],[46,11],[42,18],[39,22],[27,8],[24,-8],[25,-20]]}
]
const notes=[
 [-5.5,8.6,'Резервный штаб',0,'Я нарисовала Паддингтону лежанку. Он лёг на рисунок. Ну… в целом да.'],
 [-27,-18,'Кафе «99»',3,'Почему тут два какао? Я же одну кружку рисовала. А. Там слой продублировался. Оставь.'],
 [26,-23,'Дело № 42',2,'Я соединила все улики красной нитью. Получился Паддингтон. Он до сих пор сидит в центре и виляет уликой.'],
 [-10,19,'На обороте',0,'Небо вылезло за рамку. Рамку я стёрла. У неба, по-моему, лучше получилось.'],
 [42,14,'Акустика каньона',2,'Я крикнула «ещё кружок?» и мне ответили «давай». Так. А с каких пор эхо отвечает по существу?'],
 [-3,-45,'Между страницами',1,'Да я просто хотела проверить, пишет ли жёлтый на голубом. …Пишет.'],
 [-35,-14,'Кассета Б',3,'Девять минут тишины, скрип карандаша и чей-то смех. На коробке почему-то трижды написано «не стирать».'],
 [12,22,'Ошибка печати',1,'В справочнике написано, что в долине четыре времени года. Я дорисовала пятое. Теперь все ждут.']
].map(([x,z,title,face,body],index)=>({x,z,title,face,body,index,id:'letter',w:1.55,h:1.8}))
function get(k,d=null){try{return JSON.parse(localStorage.getItem('miraverse-'+k))??d}catch{return d}}
function put(k,v){try{localStorage.setItem('miraverse-'+k,JSON.stringify(v));return true}catch{return false}}
const options={music:false,sfx:true,light:false,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,volume:35,...get('paper-options',{})}
const sound=new MiraverseBundle.Sound()
function sync(){
 sound.setMusic(options.music);sound.setSfx(options.sfx);sound.setVolume(options.volume/100)
 m.light=options.light;m.calm=options.calm
}
function listen(){if(options.music||options.sfx)sound.start().catch(()=>{})}
const player={x:0,z:2,vx:0,vz:0,angle:0,air:0,up:0,gait:0,speed:0}
const pal={x:-1.55,z:3.05,air:0,angle:.16,gait:1,speed:0}
const flags=routes.map(race=>({id:'flag',x:race.start[0],z:race.start[1],w:1.7,h:2.6,race}))
const m={player,pal,points:[...flags,...notes],time:0,yaw:0,goal:null,race:null}
const found=get('paper-notes',[])
for(const note of notes)note.used=Array.isArray(found)&&found.includes(note.index)
sync()
const held=new Set()
let world,live=false,panel='',nearby=null,stick=null,swipe=null,mx=0,my=0,secretTarget=null
let manualUntil=0,buffer=0,lastTick=0,acc=0,frame=0,lastDraw=0,lastInput=0,touch=matchMedia('(pointer:coarse)').matches
let result=null,quietSave=false,slow=0,adaptive=false,renderAgain=true,finishUntil=0
const width=()=>document.documentElement.clientWidth,height=()=>document.documentElement.clientHeight
function resize(){
 if(!world)return
 let w=$('stage').clientWidth||width(),h=$('stage').clientHeight||height()
 const easy=options.light||adaptive
 world.resize(w,h,min(window.devicePixelRatio||1,easy?1.22:2,Math.sqrt((easy?580000:1100000)/(w*h))),easy)
 m.light=easy;renderAgain=true
}
function stamp(t){
 const n=Math.floor((t+.0001)*100)
 return [Math.floor(n/6000),Math.floor(n/100)%60].map(n=>String(n).padStart(2,'0')).join(':')+'.'+String(n%100).padStart(2,'0')
}
function best(r){let n=Number(get('record-'+r.id));return Number.isFinite(n)&&n>0?n:0}
function delta(a){return atan2(sin(a),cos(a))}
function wake(){lastInput=m.time;$('ui').classList.toggle('desktop',!touch);$('ui').classList.remove('sleep')}
function release(){held.clear();stick=swipe=null;mx=my=buffer=0;$('stick').hidden=true}
function moveTo(x,z,a){
 Object.assign(player,{x,z,angle:a,air:0,up:0,speed:0,vx:0,vz:0})
 Object.assign(pal,{x:x-cos(a)*1.6-sin(a),z:z-sin(a)*1.6+cos(a),angle:a,air:0,speed:0})
 m.yaw=a;manualUntil=0;release();renderAgain=true
}
function startRoute(r){
 const [x,z]=r.start,[tx,tz]=r.gates[0]
 moveTo(x,z,atan2(tx-x,z-tz))
 secretTarget=null;m.goal=r.gates[0];m.race={route:r,index:0,time:0,splits:[],started:false}
 nearby=null;$('use').hidden=true;finishUntil=0
 $('time').hidden=false;$('arrow').textContent='↑';updateTiming()
 resume();sound.setRacing(true)
}
function endRoute(){m.goal=m.race=null;$('time').hidden=true;sound.setRacing(false)}
function finish(){
 const {route,time,splits}=m.race,old=best(route),value=Number(time.toFixed(2)),won=!old||value<old
 if(won){
  if(put('record-'+route.id,value))put('splits-'+route.id,{record:value,times:splits})
  else quietSave=true
 }
 result={route,value,won,old}
 endRoute();sound.play('finish');finishUntil=m.time+3.1
 $('time').hidden=false;$('watch').textContent=stamp(value);$('score').textContent=won&&old?'Рекорд':'Финиш'
 $('arrow').textContent='✓';$('arrow').style.transform='none'
}
function updateTiming(){
 const r=m.race
 $('watch').textContent=stamp(r.time)
 const score=r.index+' / '+r.route.gates.length
 if($('score').textContent!==score)$('score').textContent=score
 const [x,z]=m.goal
 $('arrow').style.transform='rotate('+delta(atan2(x-player.x,player.z-z)-m.yaw)+'rad)'
}
function locate(){
 let next=null,range=3.45
 if(!m.race&&m.time>=finishUntil)for(const obj of m.points){
  const dist=hypot(obj.x-player.x,obj.z-player.z)
  if(dist<range){next=obj;range=dist}
 }
 if(nearby!==next){
  nearby=next;$('use').hidden=!next
  if(next)$('use').textContent=next.race?'Заезд':next.used?'Лист':'Читать'
 }
}
function use(){
 if(!nearby||m.race||panel)return
 if(nearby.race)startRoute(nearby.race)
 else readPage(nearby)
}
function jump(){if(live&&!panel)buffer=.145}
function step(dt){
 m.time+=dt
 if(finishUntil&&m.time>finishUntil){finishUntil=0;$('time').hidden=true}
 const p=player,d=pal
 const pressed=(a,b)=>held.has(a)||held.has(b)?1:0
 let side=mx+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')
 let front=my+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown')
 let magnitude=hypot(side,front)
 if(magnitude>1){side/=magnitude;front/=magnitude;magnitude=1}
 if(magnitude<.075)side=front=magnitude=0
 const r=m.race
 if(r){if(magnitude)r.started=true;if(r.started)r.time+=dt}
 if(held.has('KeyQ')||held.has('KeyR')){
  m.yaw+=(held.has('KeyQ')?-1:1)*dt*1.95;manualUntil=m.time+1.25
 }else if(!swipe&&m.time>manualUntil&&magnitude>.08){
  if(m.goal&&front>.18){
   const [x,z]=m.goal,angle=delta(atan2(x-p.x,p.z-z)-m.yaw)
   const assist=r?min(1.05,1.35*front):1.95
   m.yaw+=clamp(angle,-1.15,1.15)*dt*assist*max(0,1-abs(side)*1.7)
   if(touch)m.yaw+=side*dt*1.45
  }else if(touch&&front>.15&&abs(side)>.23)m.yaw+=side*dt*1.05
 }
 if(m.goal&&front>.2&&!swipe&&m.time>manualUntil&&abs(side)<.16){
   const aim=delta(atan2(m.goal[0]-p.x,p.z-m.goal[1])-m.yaw)
   if(abs(aim)>1.65)m.yaw+=Math.sign(aim)*dt*.42
 }
 let rate=1-exp(-dt*(p.air>0?5:magnitude?9:14)),v=r?9.8:8.1
 const C=cos(m.yaw),S=sin(m.yaw)
 p.vx+=((side*C+front*S)*v-p.vx)*rate;p.vz+=((side*S-front*C)*v-p.vz)*rate
 if(!magnitude&&hypot(p.vx,p.vz)<.05)p.vx=p.vz=0
 if(hypot(p.vx,p.vz)>.18)p.angle+=delta(atan2(p.vx,-p.vz)-p.angle)*(1-exp(-dt*12))
 if(buffer>0&&p.air===0){buffer=0;p.up=7.65;sound.play('jump')}
 buffer=max(0,buffer-dt)
 p.up-=dt*20;p.air+=p.up*dt
 if(p.air<0){p.up=0;p.air=0}
 const x0=p.x,z0=p.z
 p.x+=dt*p.vx;p.z+=dt*p.vz
 for(const a of Valley.solids){
  const x=p.x-a.x,z=p.z-a.z,dist=hypot(x,z),pad=a.r+.42
  if(dist>=pad||!dist)continue
  p.x=a.x+pad*x/dist;p.z=a.z+pad*z/dist
  const toward=min(0,(x*p.vx+z*p.vz)/dist)
  p.vx-=toward*x/dist;p.vz-=toward*z/dist
 }
 if(p.air<.49)for(const [x,z,w] of Valley.logs){
  if(abs(p.x-x)<w/2+.24&&abs(p.z-z)<.46){p.x=x0+(p.x-x0)*.62;p.z=z0+(p.z-z0)*.43}
 }
 p.x=clamp(p.x,-51,51);p.z=clamp(p.z,-51,51)
 p.speed=hypot(p.x-x0,p.z-z0)/dt
 p.gait+=dt*(p.speed<.12?1.5:2.7+p.speed*1.34)
 const dx=p.x-cos(p.angle)*1.55-sin(p.angle)*1.15-d.x,dz=p.z-sin(p.angle)*1.55+cos(p.angle)*1.15-d.z
 const length=hypot(dx,dz)
 d.speed=length>.08?min(13,length*5):0
 if(d.speed>0){d.x+=dx/length*d.speed*dt;d.z+=dz/length*d.speed*dt}
 d.angle+=delta((d.speed>.65?atan2(dx,-dz):p.angle)-d.angle)*(1-exp(-dt*8))
 d.gait+=dt*(1.9+d.speed*1.54);d.air=max(0,d.air+(p.air*.32-d.air)*dt*9)
 if(r&&hypot(m.goal[0]-p.x,m.goal[1]-p.z)<2.2){
  r.splits.push(r.time);r.index++
  if(r.index===r.route.gates.length){finish();return}
  m.goal=r.route.gates[r.index];sound.play('find')
 }
 locate()
 if(secretTarget&&nearby===secretTarget)secretTarget=m.goal=null
}
function loop(ms){
 frame=0
 if(!live||panel||document.hidden)return
 const elapsed=lastTick?min(.2,(ms-lastTick)/1000):0
 lastTick=ms;acc+=elapsed
 while(acc>=1/60&&!panel){step(1/60);acc-=1/60}
 if(panel)return
 if(touch&&!stick&&!swipe&&m.time-lastInput>2.65)$('ui').classList.add('sleep')
 const idle=player.speed<.02&&!player.air&&!swipe&&!m.race
 if(renderAgain||ms-lastDraw>=(idle?(m.calm?160:60):m.light?30:14)){
  if(m.race)updateTiming()
  world.render(m);lastDraw=ms;renderAgain=false
 }
 if(!idle&&!adaptive&&!options.light&&elapsed>0){
  slow=clamp(slow+(elapsed>.045?2:-1),0,68)
  if(slow>64){adaptive=true;resize()}
 }
 frame=requestAnimationFrame(loop)
}
function resume(){
 panel='';$('shade').hidden=true;$('page').scrollTop=0
 $('ui').hidden=!live
 if(!live)return
 release();locate();wake();lastTick=acc=0;renderAgain=true
 if(!document.hidden){sound.resume();if(!frame)frame=requestAnimationFrame(loop)}
}
const isActive=()=>live&&!panel
function inputs(){
 const view=$('view')
 function steer(e){
  const x=e.clientX-stick.x,y=stick.y-e.clientY
  const speed=max(38,hypot(x,y))
  mx=x/speed;my=y/speed;$('nub').style.transform='translate('+mx*33+'px,'+(-my*33)+'px)'
 }
 view.addEventListener('pointerdown',e=>{
  if(!isActive()||e.button!==0)return
  const asleep=$('ui').classList.contains('sleep')
  touch=e.pointerType!=='mouse';wake()
  const x=e.clientX,y=e.clientY
  if(touch&&x<width()*.51&&!stick){
   stick={id:e.pointerId,x:clamp(x,39,width()-39),y:clamp(y,39,height()-39)}
   $('stick').hidden=false;$('stick').style.left=stick.x-48+'px';$('stick').style.top=stick.y-48+'px'
   steer(e)
  }else if(!swipe)swipe={id:e.pointerId,x,y,base:m.yaw,at:performance.now(),drag:false,asleep}
  view.setPointerCapture?.(e.pointerId)
 })
 view.addEventListener('pointermove',e=>{
  if(!isActive())return
  if(e.pointerId===stick?.id)steer(e)
  if(e.pointerId===swipe?.id){
   const dx=e.clientX-swipe.x
   if(hypot(dx,e.clientY-swipe.y)>7)swipe.drag=true
   if(swipe.drag){m.yaw=swipe.base-dx*3.35/width();manualUntil=m.time+1.35;renderAgain=true}
  }
 })
 function end(e){
  if(e.pointerId===stick?.id){stick=null;mx=my=0;$('stick').hidden=true}
  if(e.pointerId===swipe?.id){
   if(e.type==='pointerup'&&!swipe.drag&&!swipe.asleep&&performance.now()-swipe.at<360&&touch)jump()
   swipe=null
  }
  if(isActive())wake()
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(evt,end)
 $('jump').onpointerdown=e=>{e.preventDefault();wake();jump()}
 $('jump').onclick=e=>{if(!e.detail)jump()}
 $('use').onclick=use
 $('journal').onclick=()=>open('book')
 $('play').onclick=()=>{if(world){live=true;$('cover').hidden=true;listen();resize();resume()}}
 const captions=['а откуда тут пони?..','О. Вот куда делись краски.','тут написано «не нажимать»…','я ничего не нажимала.']
 let drawing=0
 $('cameo').onclick=()=>{
  drawing=(drawing+1)%captions.length
  $('cameo').innerHTML='<i class="face f'+drawing+'"></i><span>'+captions[drawing]+'</span>'
 }
 $('guide').onclick=()=>open('help')
 $('close').onclick=back
 $('shade').addEventListener('click',e=>{if(e.target===$('shade'))back()})
 window.addEventListener('keydown',e=>{
  if(e.code==='Escape'){if(!e.repeat){if(panel)back();else if(live)open('book')}return}
  if(!isActive()||e.altKey||e.ctrlKey||e.metaKey)return
  if(['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Space'].includes(e.code))e.preventDefault()
  if(e.repeat)return
  held.add(e.code);touch=false;wake()
  if(e.code==='Space')jump()
  if(e.code==='KeyE')use()
  if(e.code==='KeyM')open('map')
 })
 window.addEventListener('keyup',e=>held.delete(e.code))
 window.addEventListener('resize',()=>{release();resize()})
 window.addEventListener('blur',release)
 document.addEventListener('visibilitychange',()=>{
  release();lastTick=0
  if(document.hidden){sound.pause();cancelAnimationFrame(frame);frame=0}
  else if(isActive())resume()
 })
}

const count=()=>notes.filter(n=>n.used).length
const buttons=new Map()
function button(label,fn,kind='brush',detail=''){
 const key=String(buttons.size);buttons.set(key,fn)
 return '<button class="'+kind+'" data-action="'+key+'">'+label+(detail?'<span>'+detail+'</span>':'')+'</button>'
}
function row(label,detail,fn){return button(label,fn,'row',detail)}
function line(kicker,title){return '<div class="kicker">'+kicker+'</div><h2 id="heading">'+title+'</h2>'}
function actions(...items){return '<div class="actions">'+items.join('')+'</div>'}
function back(){if(!live||panel==='book')resume();else if(panel==='note')open('notes');else open('book')}
function readPage(n){
 if(!n.used){
  n.used=true;quietSave=!put('paper-notes',notes.filter(p=>p.used).map(p=>p.index))
  sound.play(n.index===5?'portal':'find')
 }
 open('note',n)
}
function open(which,n){
 if(!panel){release();cancelAnimationFrame(frame);frame=0;$('ui').hidden=true}
 $('shade').hidden=false
 panel=which;buttons.clear()
 const cont=()=>button(live?'Продолжить':'На обложку',resume)
 let html=''
 if(which==='book'){
  html=line('Мираверс','Скетчбук')
  if(m.race){
   const route=m.race.route
   html+=row('Пройти заново',route.name,()=>startRoute(route))+row('Закончить заезд','↗',()=>{endRoute();resume()})
  }else{
   html+=row('Карта долины',secretTarget?'Есть маршрут':'↗',()=>open('map'))+row('Заезды','3 маршрута',()=>open('races'))+row('Письма на полях',count()+' из '+notes.length,()=>open('notes'))
  }
  html+=row('Настройки','Звук и графика',()=>open('settings'))+row('Как играть','?',()=>open('help'))+actions(cont())
 }else if(which==='help'){
  html=line('Управление','Как играть')+
  '<p><b>На телефоне</b> веди пальцем слева, чтобы ехать. Справа коснись экрана для прыжка или потяни вбок, чтобы оглядеться. Если кнопки исчезли, коснись экрана, чтобы их вернуть.</p>'+
  '<p><b>На компьютере</b> — WASD или стрелки, пробел для прыжка, E для находок, мышь для камеры. Esc открывает скетчбук, M — карту.</p>'+
  '<p>Подъедь к флажку для заезда или к конверту за запиской. В скетчбуке можно проложить путь до ближайшего письма.</p>'+actions(cont())
 }else if(which==='settings'){
  const check=(id,title)=>'<label class="row">'+title+'<input type="checkbox" data-opt="'+id+'" '+(options[id]?'checked':'')+'></label>'
  html=line('Скетчбук','Настройки')+check('music','Музыка')+check('sfx','Звуки игры')+
  '<label class="row">Громкость<input type="range" min="0" max="100" data-opt="volume" value="'+options.volume+'"></label>'+
  check('light','Лёгкая графика')+check('calm','Меньше движения')+actions(cont())
 }else if(which==='map'){
  html=line('Скетчбук','Карта долины')+'<canvas class="map" id="mapView" width="520" height="520"></canvas><p>Стрелка — ты, флажки — заезды. Знак вопроса отмечает непрочитанное письмо.</p>'
  if(!m.race){
   if(secretTarget)html+=row('Убрать маршрут','×',()=>{secretTarget=m.goal=null;resume()})
   else if(count()<notes.length)html+=row('К ближайшему письму','↗',()=>{
    const dist=a=>hypot(a.x-player.x,a.z-player.z)
    secretTarget=notes.filter(a=>!a.used).sort((a,b)=>dist(a)-dist(b))[0]
    m.goal=[secretTarget.x,secretTarget.z]
    m.yaw=atan2(secretTarget.x-player.x,player.z-secretTarget.z);manualUntil=0;resume()
   })
   html+=row('Вернуться в долину','⌂',()=>{secretTarget=m.goal=null;moveTo(0,2,0);resume()})
  }
  html+=actions(cont())
 }else if(which==='races'){
  html=line('Личный рекорд','Заезды')+'<p>Выбери маршрут. Время пойдёт с первого движения. Следуй за золотыми кольцами.</p>'
  if(result){
   const diff=result.old?result.value-result.old:null
   const gap=diff===null||diff===0?'':(diff>0?' +':' −')+abs(diff).toFixed(2)+' с'
   html+=row('Ещё круг · '+result.route.name,stamp(result.value)+gap,()=>startRoute(result.route))
  }
  for(const route of routes)html+=row(route.name,best(route)?stamp(best(route)):'На старт ↗',()=>startRoute(route))
  html+=actions(cont())
 }else if(which==='notes'){
  html=line('Найдено '+count()+' из '+notes.length,'Письма на полях')
  if(!count())html+='<p>На карте есть конверты. Найди первый, и здесь появится его история.</p>'
  for(const note of notes)if(note.used)html+=row(note.title,'↗',()=>readPage(note))
  if(count()===notes.length)html+=row('На последнем форзаце','✦',()=>open('note',{face:3,title:'Ещё один лист',body:'Я тут оставила чистую страницу. Ты же тоже собирался что-то нарисовать?.. Держи. Я даже второй карандаш заточила.'}))
  html+=actions(button('Карта',()=>open('map'),'plain'),cont())
 }else if(which==='note'){
  html=line('На полях · '+count()+' / '+notes.length,n.title)+'<div class="dialogue"><i class="face f'+n.face+'"></i><div class="note">'+n.body+'</div></div>'+actions(button('Все письма',()=>open('notes'),'plain'),cont())
 }
 if(quietSave)html+='<small>В этом режиме браузер не сохранил прогресс на устройстве.</small>'
 $('inside').innerHTML=html;$('page').scrollTop=0
 if(which==='map')world.map($('mapView'),m)
 $('close').focus({preventScroll:true})
}
$('inside').addEventListener('click',e=>{
 const button=e.target.closest('button[data-action]')
 if(button)buttons.get(button.dataset.action)?.()
})
$('inside').addEventListener('input',e=>{
 const id=e.target.dataset.opt
 if(!id)return
 options[id]=id==='volume'?Number(e.target.value):e.target.checked
 if(id==='light'){slow=0;adaptive=false;resize()}
 sync();listen();put('paper-options',options)
})
inputs()
async function init(){
 try{
  world=await Valley.create($('view'))
  $('play').disabled=false
  $('play').textContent=get('paper-visited',false)?'Вернуться  ↗':'В путь  ↗'
  $('play').addEventListener('click',()=>put('paper-visited',true),{once:true})
 }catch(error){
  console.error(error);$('play').disabled=false;$('play').textContent='Загрузить ещё раз';$('play').onclick=()=>location.reload()
 }
}
init()
})()
