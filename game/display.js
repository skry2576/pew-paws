// Visual preferences live on this device. They never enter the game step,
// the random sequence, a saved build or a peer's Wi-Fi packets.
const videoPresets=[
 ['Экономия',{scale:1,fps:30,bars:0,numbers:1,ambient:false,trails:false,beams:true,map:true,transparency:40,particles:10,flash:0,glow:0,area:45,border:60,strength:0,damageKick:true,blastKick:false,skillKick:false}],
 ['Баланс',{scale:1.5,fps:60,bars:0,numbers:2,ambient:true,trails:true,beams:true,map:true,transparency:15,particles:60,flash:40,glow:65,area:80,border:85,strength:30,damageKick:true,blastKick:true,skillKick:false}],
 ['Ярко',{scale:2,fps:0,bars:0,numbers:2,ambient:true,trails:true,beams:true,map:true,transparency:0,particles:100,flash:100,glow:100,area:100,border:100,strength:70,damageKick:true,blastKick:true,skillKick:true}]
];
const videoOptions={scale:[1,1.5,2],fps:[30,60,0],bars:[0,1,2],numbers:[0,1,2]};
function videoPrefs(source,reduced=false){
 const v={...videoPresets[1][1]};
 if(reduced)Object.assign(v,{strength:0,flash:0,transparency:40,particles:20,glow:25,area:55,ambient:false,trails:false});
 for(const key in v){
  const n=source?.[key];
  if(typeof n!==typeof v[key])continue;
  if(typeof n==='boolean')v[key]=n;
  else if(videoOptions[key]){if(videoOptions[key].includes(n))v[key]=n}
  else if(Number.isFinite(n))v[key]=clamp(Math.round(n),0,100)
 }
 return v
}
function shakePower(f,p,v){
 if(!v.strength)return 0;
 if(f.k==='ouch')return v.damageKick&&f.b===p.id?5*v.strength/100:0;
 const blast=f.k==='boom'&&v.blastKick,skill=(f.k==='ring'||f.k==='plant'||f.k==='ascend')&&v.skillKick;
 if(!blast&&!skill)return 0;
 const range=clamp(1-dist(f,p)/340,0,1);
 return (blast?clamp(f.r/22,1,4.5):1.8)*range*v.strength/100
}
cfg.video=videoPrefs(cfg.video,cfg.full===false||matchMedia('(prefers-reduced-motion: reduce)').matches);
cfg.full=!!(cfg.video.flash||cfg.video.strength||cfg.video.ambient);
cfg.zoom=Number.isFinite(cfg.zoom)?clamp(cfg.zoom,.65,1.5):1;
let settingsTab=0;
function profileIndex(){
 return videoPresets.findIndex(([,v])=>Object.keys(v).every(k=>v[k]===cfg.video[k]))
}
function refreshProfile(){
 const i=profileIndex();
 for(const b of el.querySelectorAll('[data-go="preset"]')){
  const active=i===Number(b.dataset.n);b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))
 }
 const current=el.querySelector('#qualityName');if(current)current.textContent=i<0?'Свои настройки':'Профиль'
}
function videoSlider(k,name){
 return '<label class="videoSlider"><span>'+name+'</span><b id="v-'+k+'-label">'+cfg.video[k]+'%</b>'+
  '<input id="v-'+k+'" type="range" min="0" max="100" step="1" value="'+cfg.video[k]+'" data-video="'+k+'" aria-label="'+name+'"></label>'
}
function videoChoices(k,name,labels){
 return '<div class="videoPick"><span>'+name+'</span><div role="group" aria-label="'+name+'">'+labels.map((label,i)=>{
  const n=videoOptions[k][i],on=n===cfg.video[k];
  return '<button data-go="videoPick" data-key="'+k+'" data-n="'+n+'" aria-pressed="'+on+'" class="'+(on?'on':'')+'">'+label+'</button>'
 }).join('')+'</div></div>'
}
function videoSwitch(k,name){
 const yes=cfg.video[k];
 return '<button class="videoSwitch" data-go="videoToggle" data-key="'+k+'" role="switch" aria-checked="'+yes+'"><span>'+name+'</span><i></i></button>'
}
function motionSummary(){
 const v=cfg.video;
 return !v.strength?'Камера неподвижна':!v.damageKick&&!v.blastKick&&!v.skillKick?'Источники выключены':'Сила тряски · '+v.strength+'%'
}
function settings(tab=settingsTab,keep=false){
 settingsTab=tab;
 const back=game?'backPause':'home',v=cfg.video;
 const tabs=['Экран','Эффекты','Тряска','Звук'].map((name,i)=>btn('optionsTab',name,tab===i?'on':'',i)).join('');
 let h='<div class="optionsHead">'+top('Настройки',back)+'<div class="bar optionsTabs">'+tabs+'</div></div><div class="optionsScroll">';
 if(tab!==3){
  h+='<div class="videoPresets"><span id="qualityName"></span>'+videoPresets.map(([label],i)=>btn('preset',label,'',i)).join('')+'</div>'+
   '<div class="videoDemo"><canvas id="videoSample" aria-label="Пример с Левиафаном, взрывом и добычей"></canvas>'+
   btn('tryVideo','▶ Пример удара','tryVideo')+'</div>'
 }
 if(tab===0){
  h+='<section class="panel videoBlock">'+
   videoChoices('scale','Чёткость',['1×','1,5×','2×'])+
   videoChoices('fps','Кадры/с',['30','60','Авто'])+
   '<label class="videoSlider"><span>Масштаб арены</span><b id="zoomVal">'+Math.round(cfg.zoom*100)+'%</b><input id="zoom" type="range" min="65" max="150" value="'+Math.round(cfg.zoom*100)+'"></label></section>'+
   '<section class="panel videoBlock">'+videoChoices('bars','Здоровье врагов',['Важные','Раненые','Все'])+videoSwitch('map','Мини-карта')+videoSwitch('ambient','Искры окружения')+
   videoSlider('border','Красные края при низком HP')+'</section>'+
   '<p class="videoHelp">Чёткость и частота кадров влияют только на картинку. Масштаб в бою меняется двумя пальцами или колёсиком мыши.</p>'+
   (nativeApp?'<div class="stack appPrefs">'+btn('check','Проверить обновления · '+version)+btn('toggle','Автопроверка · '+(autoUpdate?'вкл':'выкл'))+'</div>':'')+
   '<details class="panel videoHelp"><summary>Управление и рекорд</summary><p>Веди пальцем по арене или используй WASD и стрелки. Пробел запускает умение, U открывает усиления, Esc ставит бой на паузу. Рекорд выживания · '+cfg.best+'</p></details>'
 }else if(tab===1){
  h+='<section class="panel videoBlock">'+videoSlider('transparency','Прозрачность эффектов')+videoSlider('particles','Частицы и гильзы')+videoSlider('flash','Вспышки ударов и выстрелов')+
   videoSlider('glow','Свечение')+videoSlider('area','Яркость огня и взрывов')+'</section>'+
   '<section class="panel videoBlock">'+videoChoices('numbers','Цифры урона',['Выкл','Криты','Все'])+
   videoSwitch('trails','Следы движения и снарядов')+videoSwitch('beams','Лучи над добычей')+'</section>'+
   '<p class="videoHelp">Даже при нулевой яркости останутся предупреждения об атаках, вражеские снаряды и значки состояний.</p>'
 }else if(tab===2){
  h+='<section class="panel videoBlock">'+videoSlider('strength','Сила тряски')+
   '<div class="shakeReadout" id="shakeState">'+motionSummary()+'</div>'+btn('noKick','Полностью отключить тряску','noKick')+'</section>'+
   '<section class="panel videoBlock"><h3>Когда двигается камера</h3>'+videoSwitch('damageKick','Полученный урон')+videoSwitch('blastKick','Взрывы поблизости')+videoSwitch('skillKick','Импульсы и развёртывание')+'</section>'+
   '<p class="videoHelp">Тряска затухает после удара. Одновременные взрывы не складываются. Урон напарника не трясёт твой экран.</p>'
 }else h+='<section class="panel videoBlock">'+btn('sound','Весь звук · '+(cfg.sound?'вкл':'выкл'))+mixSettings()+'</section>';
 h+='</div><div class="optionsFoot">'+(tab!==3?btn('resetVideo','Сбросить графику','resetVideo'):'')+btn(back,'Готово','gold')+'</div>';
 const y=keep?el.querySelector('.optionsScroll')?.scrollTop||0:0;
 show('settings',h,'optionsPage');
 el.querySelector('.optionsScroll').scrollTop=y;
 refreshProfile();showSample()
}
function applyVideo(){
 cfg.full=!!(cfg.video.ambient||cfg.video.flash||cfg.video.strength);
 shake=0;persist();resize()
}
function videoAction(act,n,button){
 const k=button?.dataset.key;
 if(act==='preset'||act==='resetVideo'){
  cfg.video=act==='preset'?{...videoPresets[n][1]}:videoPrefs(null,matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(act==='resetVideo')cfg.zoom=1
 }else if(act==='videoToggle'&&typeof cfg.video[k]==='boolean'){
  cfg.video[k]=!cfg.video[k]
 }else if(act==='videoPick'&&videoOptions[k]?.includes(n))cfg.video[k]=n;
 else if(act==='noKick')cfg.video.strength=0;
 else return;
 applyVideo();settings(settingsTab,true)
}
function moveVideoSlider(input){
 const k=input.dataset.video;
 cfg.video[k]=clamp(+input.value,0,100);shake=0;
 $('#v-'+k+'-label').textContent=cfg.video[k]+'%';
 if(k==='strength')$('#shakeState').textContent=motionSummary();
 refreshProfile();showSample()
}

// Use a detached hero and the real renderer. No test enemies enter a run,
// no currency changes hands and the sample only moves when the player asks.
let sampleFrame=0;
function showSample(play=false){
 cancelAnimationFrame(sampleFrame);
 const canvas=$('#videoSample');if(!canvas)return;
 const v=cfg.video,w=360,h=144;
 const width=Math.round(v.scale*w),height=Math.round(v.scale*h);
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
 const c=canvas.getContext('2d',{alpha:false});c.setTransform(v.scale,0,0,v.scale,0,0);
 const p=hero({h:3,g:5,mount:1,looks:cfg.looks},0);rebuildGear(p);
 Object.assign(p,{x:320,y:324,face:1,motion:.72,walk:1.7,dx:1,dy:0,hp:18,inv:0,heat:0});
 p.ws[0].a=0;
 const f=(id,k,dx,dy,col,r,b=0)=>({id,k,x:p.x+dx,y:p.y+dy,c:col,r,b,t:2});
 const blast=f(1,'boom',91,6,'#ff7940',53),ouch=f(2,'ouch',0,3,hot,22),plant=f(3,'plant',-27,3,cy,27);
 const foe=(id,dx,dy,hp)=>({id,x:p.x+dx,y:p.y+dy,kind:0,rad:12,max:75,hp,face:-Math.sign(dx),phase:1,fire:id===1?1:0});
 const g={world:0,phase:'play',ps:[p],en:[foe(1,96,7,40),foe(2,-88,6,70)],
  shots:[{g:0,x:385,y:307,a:-.13}],pets:[],loot:[{x:184,y:352,age:1.2,item:9},
   {x:244,y:364,age:0,g:1},{x:266,y:355,age:0,g:0}],
  fx:[blast,plant,f(4,'hit',96,-12,gold,54,1),f(5,'hit',-90,-14,ivory,18),
   f(6,'pop',-85,8,'#73e5ff',42),f(7,'fire',38,-15,gold,0,0),f(8,'flame',33,8,hot,0,59)]};
 const kick=Math.max(...[ouch,blast,plant].map(f=>shakePower(f,p,v)));
 let last=-Infinity;const started=performance.now();
 function draw(now){
  if(!canvas.isConnected)return;
  const t=play?Math.min(.78,(now-started)/1e3):.105;
  if(now-last>=1000/(v.fps||240)-1||t>=.78){
   last=now;g.t=t+2;p.walk=1.7+6*t;
   g.en[0].hit=t<.14?1:0;g.en[1].phase=1+4*t;
   g.shots[0].x=373+t*113;
   g.loot[1].age=t;g.loot[2].age=t+.18;
   renderWorld(c,g,p,w,h,Math.min(1.15,cfg.zoom),true,play?kick*Math.exp(-t*9):0,v)
  }
  if(play&&t<.78)sampleFrame=requestAnimationFrame(draw)
 }
 draw(started)
}
