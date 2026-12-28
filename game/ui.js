const $=s=>document.querySelector(s),el=$('#view'),hud=$('#hud'),shell=$('#shell'),canvas=$('#play'),ctx=canvas.getContext('2d',{alpha:false});
let cfg={h:0,g:0,world:0,mode:0,styles:[0,1,0,2,2],zoom:1,full:true,sound:true,best:0};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('pewpaws:settings:1')||'{}'))}catch{}
function persist(){try{localStorage.setItem('pewpaws:settings:1',JSON.stringify(cfg))}catch{}}
const saveKey='pewpaws:store:1';
function checkpoint(){
 if(net||game?.phase!=='shop')return;
 let {mode,start,wave,ps}=game;
 try{localStorage.setItem(saveKey,JSON.stringify({mode,start,wave,p:ps[0]}))}catch{}
}
function saved(){
 try{const v=JSON.parse(localStorage.getItem(saveKey));return v?.p?.ws&&v.wave>0?v:null}catch{return null}
}
function forget(){try{localStorage.removeItem(saveKey)}catch{}}
function loadRun(){
 const v=saved();if(!v)return home();
 const q={mode:v.mode,world:v.start,h:v.p.h,g:v.p.ws[0].g,mount:v.p.mount};
 game=new Game(q,[q]);game.wave=v.wave;v.p.it={...game.ps[0].it,...v.p.it};game.ps[0]=v.p;game.phase='shop';game.en=[];
 game.world=v.mode===0?v.start:mod(v.start+Math.floor((v.wave-1)/10),4);
 me=0;lastPhase='';lastEffect=0;acc=0;syncUI(true)
}
let game=null,me=0,net=null,screenName='',bind='',toastTid,setupType='',guideBack='home',inventory=-1,lastPhase='',lastEffect=0,shake=0,WW=400,HH=800;
function styleSvg(path,color='currentColor'){return '<svg viewBox="0 0 24 24" fill="'+color+'" aria-hidden="true"><path d="'+path+'"/></svg>'}
const ico={
 back:styleSvg('M11 2h4v4h-3v3H8v1h14v5H8v1h4v3h3v4h-4v-3H8v-3H5v-3H2v-4h3V7h3V5h3Z'),
 play:styleSvg('M5 2h3v2h3v2h3v2h3v2h3v4h-3v2h-3v2h-3v2H8v2H5Z'),
 team:styleSvg('M4 3h6v7H4zm-3 11h2v-2h8v2h2v7H1zm13-9h5v6h-5zm0 8h6v2h3v6h-8v-6h-1z',gold),
 paw:styleSvg('M1 8h4v5H1zm5-5h5v6H6zm7 0h5v6h-5zm6 5h4v5h-4zm-9 3h4v2h3v2h2v6H5v-6h2v-2h3z',gold),
 set:styleSvg('M10 1h4v3h3V3h2v2h2v2h-1v3h3v4h-3v3h1v2h-2v2h-2v-1h-3v3h-4v-3H7v1H5v-2H3v-2h1v-3H1v-4h3V7H3V5h2V3h2v1h3zm0 7v2H8v4h2v2h4v-2h2v-4h-2V8z',gold),
 grow:styleSvg('M2 2h8v3H5v5H2zm12 0h8v8h-3V5h-5zM2 14h3v5h5v3H2zm17 0h3v8h-8v-3h5z'),
};
const moons=[styleSvg('M15 2C6 2 1 9 4 16S18 25 22 14C14 20 7 8 15 2M19 3l1 3 3 1-3 1-1 3-1-3-3-1 3-1z',gold),styleSvg('M12 1h8l-6 9h6L6 23l4-10H4z','#cdff41'),ico.paw,styleSvg('M10 1h4v3h4V3h2v7h3v4h-3v6h-6v3h-4v-3H4v-6H1v-4h3V4h6zm0 7v2H8v4h2v2h4v-2h2v-4h-2V8z','#ff9858'),ico.team];
const imgCache=new Map();
function img(o){if(!imgCache.has(o))imgCache.set(o,o.toDataURL());return '<img class="pixel" alt="" src="'+imgCache.get(o)+'">'}
function money(n){return '<span class="price">'+img(coinSprite)+Math.floor(n)+'</span>'}
function btn(act,label,cl='',n='',disabled=false){return '<button class="'+cl+'" data-go="'+act+'" data-n="'+n+'" '+(disabled?'disabled':'')+'>'+label+'</button>'}
function top(title,back='home'){return '<div class="head">'+btn(back,ico.back,'square')+'<h1>'+title+'</h1><div></div></div>'}
function show(name,html,cls='',stay=false){
 if(nativeApp)tell(name==='home'?'menu':'away');
 let old=el.scrollTop;screenName=name;el.className=cls;el.innerHTML=html;el.scrollTop=stay?old:0;
 hud.hidden=!(game&&name==='play');if(name!=='play')clearControl();
}
function toast(txt){clearTimeout(toastTid);$('#toast').hidden=false;$('#toast').textContent=txt;toastTid=setTimeout(()=>$('#toast').hidden=true,2500)}
function home(){
 closeNet();game=null;lastPhase='';bind='';ctx.clearRect(0,0,WW,HH);
 let v=saved();
 show('home','<img class="art" alt="" src="@ROOF@"><img class="titleimg" alt="Pew Paws" src="@LOGO@"><div class="homeTools"><button class="square" data-go="full" aria-label="Во весь экран">'+ico.grow+'</button><button class="square" data-go="settings" aria-label="Настройки">'+ico.set+'</button></div><div class="actions">'+(v?btn('continue','Продолжить · '+heroes[v.p.h][0]+' · Волна '+(v.wave+1),'save'):'')+btn('solo',ico.play+(v?'НОВАЯ ИГРА':'ИГРАТЬ'),'gold')+($('#desktop')?btn('notes',styleSvg('M4 2h16v20H4zM7 6v2h10V6zM7 11v2h10v-2zM7 16v2h6v-2z',gold)+'ВЕРСИЯ'):btn('coop',ico.team+'ВДВОЁМ'))+btn('book',img(itemSprites[42])+'ПРЕДМЕТЫ')+btn('heroes',ico.paw+'ГЕРОИ')+'</div>','home')
}
// New entries are visible first, even before the first shop visit.
const bookGroups=['Новинки','Атака','Защита','Помощь','Все'];
const defenseKeys=new Set(['life','armor','regen','leech','shield','luck','heal','rage','nova','heart','gills','stasis','urchin']);
const utilityKeys=new Set(['speed','mag','skill','xp','gold','mech','vault','compass','voucher']);
const combos={
 venom:['gills','Чем больше врагов отравлено, тем меньше урона ты получаешь.'],
 gills:['sludge','Лужи поддерживают защиту даже между попаданиями.'],
 sludge:['venom','Пули травят одиночные цели, лужи цепляют всю толпу.'],
 skates:['speed','Забирай добычу на ходу и продолжай стрелять быстрее.'],
 anchor:['shield','Купол даёт время закрепиться на месте.'],
 cracker:['life','Каждые 25 здоровья добавляют 10 урона за уровень хлопушки.'],
 vault:['voucher','Сэкономленные на витрине монеты приносят проценты.'],
 stasis:['quartz','Замороженные враги получают дополнительный урон.'],
 echo:['multi','Эхо повторяет весь залп вместе с дополнительными снарядами.'],
 quartz:['frost','Ледяные попадания чаще открывают окно для усиленного урона.'],
 sentry:['mech','Редуктор усиливает и основную, и запасные турели.'],
 urchin:['nova','Импульс отбрасывает врагов прямо под залп игл.'],
 compass:['cracker','Серия находок запускает сразу несколько взрывов.'],
 voucher:['vault','Трать меньше на витрине и копи проценты между волнами.']
};
let bookTab=0;
function book(group=0,chosen=-1,stay=false){
 bookTab=group;
 const ids=items.map((_,i)=>i).filter(i=>{
  const key=items[i][0];
  if(group===0)return i>=36;
  if(group===4)return true;
  return group===(defenseKeys.has(key)?2:utilityKeys.has(key)?3:1)
 });
 const bookItem=ids.includes(chosen)?chosen:ids[0];
 const [key,name,desc,cost,cap]=items[bookItem],combo=combos[key];
 const tabs=bookGroups.map((label,i)=>btn('bookTab',label,i===group?'on':'',i)).join('');
 let detail='<div class="panel detail"><div class="relic">'+img(itemSprites[bookItem])+'</div><div><div class="row"><h2>'+name+'</h2>'+money(cost)+'</div><p>'+desc+'</p><small>'+(key==='heal'?'Расходник':'Макс. уровень · '+cap)+'</small></div></div>';
 if(combo){
  const pair=items.findIndex(a=>a[0]===combo[0]);
  detail+=btn('pair',img(itemSprites[pair])+'<div><b>В паре с «'+items[pair][1]+'»</b><p>'+combo[1]+'</p></div><span>›</span>','pair',pair)
 }
 const grid=ids.map(i=>'<button data-go="bookItem" data-n="'+i+'" class="'+(i===bookItem?'on':'')+'" aria-label="'+items[i][1]+'" aria-pressed="'+(i===bookItem)+'">'+img(itemSprites[i])+'</button>').join('');
 show('book',top('Предметы')+'<div class="bookTop"><div class="bar">'+tabs+'</div>'+detail+'</div><div class="label">'+bookGroups[group]+' · '+ids.length+' из '+items.length+'</div><div class="picks bookGrid">'+grid+'</div>','catalog',stay)
}
let galleryPose=1;
const heroText=a=>a[3].replace(/(\d) (с|ед)(?=\.| )/g,'$1&nbsp;$2');
function heroPicks(){
 return '<div class="picks">'+heroes.map((a,i)=>'<button class="'+(i===cfg.h?'on':'')+'" data-go="hero" data-n="'+i+'" aria-label="'+a[0]+'" aria-pressed="'+(i===cfg.h)+'">'+img(faceSprites[i])+'</button>').join('')+'</div>'
}
function gallery(stay=false){
 const a=heroes[cfg.h],armed=galleryPose===2,running=galleryPose===1;
 const tabs=(names,act,value)=>'<div class="bar">'+names.map((label,i)=>btn(act,label,value===i?'on':'',i)).join('')+'</div>';
 let html=top('Герои')+heroPicks()+'<div class="galleryCard panel"><div class="row"><h2 style="color:'+a[4]+'">'+a[0]+'</h2><b>'+a[1]+'</b></div>'+
  '<canvas id="heroStage" width="320" height="196" aria-label="'+a[0]+(armed?' · Выстрелить':'')+'"'+(armed?' tabindex="0" role="button"':'')+'></canvas>'+
  (armed?'<div class="targetTip">'+img(weaponSprites[cfg.g])+'Нажми на сцену, чтобы выстрелить</div>':'')+'</div>'+
  tabs(['Покой','Бег','С оружием'],'pose',galleryPose);
 if(armed)html+=tabs(mounts,'mount',cfg.styles[cfg.h]);
 html+='<div class="panel bio"><div class="row"><strong>'+a[2]+' · '+a[8]+' с</strong><b>'+img(itemSprites[5])+a[6]+'</b></div><p>'+heroText(a)+'</p></div>'+
  '<div class="bottom">'+btn('solo','Выбрать оружие','gold cta')+'</div>';
 show('setup',html,'loadout gallery',stay);
 const cv=$('#heroStage'),d=cv.getContext('2d'),p=hero(config(),0);
 d.imageSmoothingEnabled=false;
 p.motion=running?1:0;p.ws[0].a=.01;
 const rig=armed&&p.mount!==0,scale=rig?1.58:armed?2.02:2.4,center=rig?103:armed?128:138;
 // Paint the static backdrop once. It does not run the combat simulation.
 const bg=sheet(320,196),b=bg.getContext('2d'),tone=a[4];
 let grad=b.createLinearGradient(0,0,0,196);
 grad.addColorStop(0,'#24153c');grad.addColorStop(.73,'#59417c');grad.addColorStop(1,'#302054');
 b.fillStyle=grad;b.fillRect(0,0,320,196);light(b,162,96,143,tone,.43);
 for(let i=0;i<39;i++){
  let x=i*97%320,y=9+(i*i*3+i*5)%94;
  box(b,x,y,2,2,'#fff6db96');
  if(i%6===1){box(b,x-2,y,6,2,'#fffada');box(b,x,y-2,2,6,'#fffada')}
 }
 for(let j=0;j<2;j++)for(let i=0;i<20;i++){
  const x=i*18-5-j*5,y=73+(i*37+j*73)%48+j*18+Math.floor(35*sin(i*.17));
  const fill=j?'#261844':'#463361';
  box(b,x,y,19,174-y,fill);box(b,x+3,y-6,9,6,fill);box(b,x+8,y-12,1,8,fill);
  for(let k=0;k<4;k++)box(b,x+3+(i+k)%2*8,y+5+k*8,4,3,k%3?'#e1b6f451':'#ffdc83a8')
 }
 box(b,0,152,320,44,'#22183f');box(b,0,152,320,3,'#ab88be');
 const foot=center+Math.round(scale*16);
 oval(b,160,foot+5,113,14,'#170e31');oval(b,160,foot+1,113,14,tone);
 oval(b,160,foot-1,111,13,'#392954');oval(b,160,foot,89,10,'#5b4078');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let last=-100,shot=null;
 const start=performance.now(),w=p.ws[0];
 function draw(t){
   d.drawImage(bg,0,0);
   if(running)for(let j=0;j<5;j++){
    let v=mod(t*1.9+j*.2,1);box(d,88-45*v,foot-8+sin(j*23)*6,7-5*v,2,tone)
   }
   p.walk=t*(p.h===1?10:p.h===2?6:8);
   d.save();d.translate(160,center);d.scale(scale,scale);
   if(armed){
    w.k=shot&&!reduced?clamp(1-(t-shot.t)*7,0,1):0;
    body(d,p,t);
    if(shot&&t-shot.t<.63)showFx(d,shot,t,cfg.full)
   }
   else {oval(d,0,14,p.h===3?37:22,4,'#180d3188');drawActor(d,p,t)}
   d.restore()
 }
 function paint(ms){
  if(!cv.isConnected)return;
  // The first animation timestamp can precede the click handler in this frame.
  if(ms-last>55){last=ms;draw(Math.max(0,ms-start)/1000)}
  requestAnimationFrame(paint)
 }
 function tryShot(e){
  const now=performance.now(),t=reduced?0:(now-start)/1000;
  const rect=cv.getBoundingClientRect();
  const x=e.detail?((e.clientX-rect.left)*cv.width/rect.width-160)/scale:72;
  const y=e.detail?((e.clientY-rect.top)*cv.height/rect.height-center)/scale:-25;
  const target={x,y},from=rig?grip(p,0,t):p;
  if(Math.abs(x)>3)p.face=Math.sign(x);
  poseWeapon(p,0,t,angle(from,target),dist(p,target)>=50?target:null);
  // The preview never fires a real projectile or changes saved progress.
  if(!reduced&&(!shot||t-shot.t>.19)){
   shot={k:'fire',...muzzle(p,0,t),id:1,t,r:w.a,b:w.g,c:guns[w.g][7]}
  }
  last=now;draw(t)
 }
 if(armed){
  cv.addEventListener('click',tryShot);
  cv.addEventListener('keydown',e=>{
   if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tryShot(e)}
  })
 }
 draw(0);
 if(!reduced)requestAnimationFrame(paint)
}
function setup(type,stay=false){
 setupType=type;if(type==='heroes')return gallery(stay);
 let H=heroes[cfg.h],driver=type!=='join';
 let html=top(type==='solo'?'Перед боем':'Кооператив')+heroPicks()+
 '<div class="panel champ"><canvas id="heroPic" width="112" height="110"></canvas><div><h2 style="color:'+H[4]+'">'+H[0]+' <small>'+H[1]+'</small></h2><strong>'+H[2]+' · '+H[8]+' с</strong><p>'+heroText(H)+'</p></div></div>'+
 '<div class="bar">'+mounts.map((a,i)=>btn('mount',a,cfg.styles[cfg.h]===i?'on':'',i)).join('')+'</div>';

  html+='<div class="picks">'+guns.map((a,i)=>btn('gun',img(weaponSprites[i]),i===cfg.g?'on':'',i)).join('')+'</div><div class="gdesc"><span>'+guns[cfg.g][0]+' · '+guns[cfg.g][1]+(guns[cfg.g][3]>1?' × '+guns[cfg.g][3]:'')+' урона</span><p>'+guns[cfg.g][8]+'</p></div>';
  if(driver){
   html+='<div class="bar">'+modes.map((a,i)=>btn('mode',a,cfg.mode===i?'on':'',i)).join('')+'</div><p class="center">'+['20 волн в одном мире','40 волн · по 10 на каждый мир','Без лимита · смена мира каждые 10 волн'][cfg.mode]+'</p>';
   if(cfg.mode!==1)html+='<div class="label">Стартовый мир · '+worlds[cfg.world][1]+'</div><div class="grid">'+worlds.map((a,i)=>btn('world',a[0],cfg.world===i?'on':'',i)).join('')+'</div>'
  }else html+=(nativeApp?'<div class="label">IP первого телефона</div><input id="wifi-ip" type="text" maxlength="15" style="letter-spacing:.04em" placeholder="192.168.1.12" autocomplete="off">':'')+'<div class="label">Код с первого телефона</div><input id="code" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="off">';
  html+='<div class="bottom">'+btn('start',ico.play+(type==='solo'?'В БОЙ':type==='host'?'СОЗДАТЬ КОМНАТУ':'ВОЙТИ'),'gold cta')+'</div>';
 show('setup',html,'loadout',stay);
 const cv=$('#heroPic'),d=cv.getContext('2d');d.imageSmoothingEnabled=false;
 const p=hero(config(),0);p.x=56;p.y=66;p.ws[0].a=.03;
 const zoom=p.mount===0?(p.h===3?1:1.08):.82;
 d.translate(56,55);d.scale(zoom,zoom);d.translate(-56,-55);
 let last=-200;
 function preview(ms){
  if(!cv.isConnected)return;
  if(ms-last>90){
   last=ms;d.clearRect(-20,-20,160,155);body(d,p,ms/1000)
  }
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(preview)
 }
 preview(0)
}
function config(){return {mode:cfg.mode,world:cfg.mode===1?0:cfg.world,h:cfg.h,g:cfg.g,mount:cfg.styles[cfg.h]}}
function settings(){
 let pause=!!game;
 show('settings','<div class="modal"><h1>Настройки</h1>'+btn('sound','Звуки · '+(cfg.sound?'вкл':'выкл'))+btn('fx','Эффекты · '+(cfg.full?'полные':'меньше вспышек'))+
 (nativeApp?btn('check','Проверить обновления · '+version)+btn('toggle','Автопроверка · '+(autoUpdate?'вкл':'выкл')):'')+
 '<label>Масштаб · <span id="zoomVal">'+Math.round(cfg.zoom*100)+'%</span></label><input id="zoom" type="range" min="65" max="150" value="'+Math.round(cfg.zoom*100)+'"><p>Веди пальцем по арене, чтобы двигаться. Стрельба автоматическая. Два пальца меняют масштаб. Кнопка справа запускает способность.</p><p>На компьютере — WASD или стрелки, пробел, колесо мыши и Esc.</p><p>Рекорд выживания · '+cfg.best+' '+waves(cfg.best)+'</p>'+btn(pause?'backPause':'home','Готово','gold')+'</div>','overlay')
}
function waves(n){return (n%100>10&&n%100<15)?'волн':n%10===1?'волна':[2,3,4].includes(n%10)?'волны':'волн'}
function itemInfo(i){const a=items[i];return img(itemSprites[i])+'<div><b>'+a[1]+'</b><p>'+a[2]+'</p></div>'}
function collection(p){
 let labels=items.map(([key,name],i)=>p.it[key]>0&&key!=='heal'?'<span class="tag">'+img(itemSprites[i])+name+' ×'+p.it[key]+'</span>':'').join('');
 return '<div class="wrap">'+(labels||'<p>Собирай кристаллы для улучшений.</p>')+'</div>'
}
function pauseScreen(){
 let p=game.ps[me];
 show('pause','<div class="modal"><h1>Пауза</h1><div class="row"><b>'+heroes[p.h][0]+' · Ур. '+p.lv+'</b>'+money(p.coins)+'</div><p>'+worlds[game.world][0]+' · Волна '+game.wave+' · '+p.kills+' побеждено</p>'+collection(p)+btn('resume','Продолжить','gold cta')+btn('settings','Настройки')+btn('exit','Завершить забег')+'</div>','overlay')
}
function shop(p,keep){
 let w=p.ws[inventory],title='Магазин';
 let h='<div class="row"><h1>'+title+'</h1>'+money(p.coins)+btn('pauseShop','☰','square')+'</div><p>Волна '+game.wave+' пройдена · Здоровье '+Math.ceil(p.hp)+' / '+maxhp(p)+'</p>';
 if(p.ready){show('shop','<div class="modal"><h2>Ждём напарника</h2>'+btn('ready','Вернуться в магазин')+'</div>','overlay');return}
 if(p.it.vault)h+='<p class="interest">Золотой краб · в начале волны +'+money(interest(p))+'</p>';
 h+='<div class="label">Оружие · '+p.ws.length+' / '+p.slots+'</div><div class="wrap">'+p.ws.map((a,i)=>btn('selectGun',img(weaponSprites[a.g])+'<span style="color:'+tiers[a.r]+'">'+(a.r+1)+'</span>',i===inventory?'on':'',i)).join('')+'</div>';
 if(w){
  let fusion=w.r<6&&p.ws.some(b=>b!==w&&b.g===w.g&&b.r===w.r);
  h+='<div class="panel" style="margin-top:1.6cqw"><span style="color:'+tiers[w.r]+'">'+guns[w.g][0]+' · '+rarities[w.r]+'</span><div class="bar">'+btn('main','В лапы','',inventory,inventory===0)+btn('merge','Слияние',fusion?'gold':'',inventory,!fusion)+btn('sell','Продать +'+Math.ceil(gunCost(w.g,w.r)*.6),'',inventory,p.ws.length===1)+'</div></div>'
 }
 h+='<div class="bar">'+btn('style',mounts[p.mount]+' ↻')+(p.slots<8?btn('slot','+ Слот '+money(slotsCost(p)),'',0,p.coins<slotsCost(p)):'')+btn('roll',rollCost(p)?'Обновить '+money(rollCost(p)):'Бесплатно ↻','',0,p.coins<rollCost(p))+'</div>'+
 '<div class="stack">';
 p.shop.forEach((a,i)=>{
  if(!a)return;
  const isGun=a.g!==undefined,full=p.ws.length>=p.slots,match=isGun&&p.ws.some(w=>w.g===a.g&&w.r===a.r&&w.r<6);
  let text=isGun?img(weaponSprites[a.g])+'<div><b style="color:'+tiers[a.r]+'">'+guns[a.g][0]+'</b><p>'+rarities[a.r]+' · '+Math.round(guns[a.g][1]*gpower(a.r))+' урона'+(match?(full?' · Слияние сразу':' · Есть пара'):full?' · Нужен слот':' · '+guns[a.g][8])+'</p></div>':itemInfo(a.key);
  h+=btn('buy',text+money(a.cost),'item',i,p.coins<a.cost||isGun&&full&&!match||a.key===26&&p.hp>=maxhp(p))
 });
 h+='</div><div class="label">Улучшения</div>'+collection(p)+'<div class="bottom">'+btn('ready',net?'ГОТОВ':'ВОЛНА '+(game.wave+1)+' ►','gold cta')+'</div>';
 show('shop',h,'',keep)
}
function syncUI(force=false){
 if(!game)return;
 let p=game.ps[me],phase=game.phase;
 let key=phase+':'+p.ready+':'+p.spare+':'+game.wave;
 if(!force&&key===lastPhase)return;
 let keep=screenName==='shop'&&phase==='shop';lastPhase=key;
 if(phase==='play'){show('play','');bind='';return}
 if(phase==='pause'){pauseScreen();return}
 if(phase==='shop'){if(!keep)inventory=-1;checkpoint();shop(p,keep);return}
 if(phase==='upgrade'){
  show('upgrade','<div class="modal"><h1>Уровень '+(p.lv-p.spare+1)+'</h1><p class="center">'+(p.choices.length?'Выбери улучшение':'Напарник выбирает улучшение')+'</p>'+p.choices.map(i=>btn('choose',itemInfo(i)+'<span class="buy">＋</span>','item',i)).join('')+'</div>','overlay');return
 }
 if(phase==='lost'||phase==='won'){
  if(!net)forget();
  let won=phase==='won',num=game.wave-(won?0:1);if(game.mode===2){cfg.best=Math.max(num,cfg.best);persist()}
  show(phase,'<div class="modal center"><h1>'+(won?'Победа!':'Забег окончен')+'</h1><h3>'+worlds[game.world][0]+'</h3><p>Пройдено волн · '+num+'<br>Побеждено врагов · '+p.kills+'<br>Уровень · '+p.lv+'</p>'+collection(p)+(won&&game.mode===1?btn('extend','Продолжить без лимита','gold'):'')+(net?'':btn('retry','Ещё раз','gold'))+btn('home','Главное меню')+'</div>','overlay')
 }
}
function hudUpdate(){
 let p=game.ps[me],h=heroes[p.h],id=p.h+'-'+p.ws.map(w=>w.g+':'+w.r).join(',')+'-'+p.slots+'-'+game.wave;
 if(bind!==id){
  bind=id;$('#avatar').innerHTML=img(faceSprites[p.h]);$('#belt').innerHTML=Array.from({length:p.slots},(_,i)=>p.ws[i]?'<div style="border-color:'+tiers[p.ws[i].r]+'">'+img(weaponSprites[p.ws[i].g])+'</div>':'<div></div>').join('');
  $('#round').textContent='ВОЛНА '+game.wave+'/'+([20,40,'∞'][game.mode]);$('#skill').innerHTML=moons[p.h]+'<span></span>';$('#skill').setAttribute('aria-label',h[2])
 }
 $('#hp').style.width=100*p.hp/maxhp(p)+'%';$('#hpNum').textContent=Math.ceil(p.hp)+'/'+maxhp(p);
 $('#xp i').style.width=Math.min(100,p.xp*100/need(p))+'%';
 if($('#wallet').dataset.n!==String(Math.floor(p.coins))){$('#wallet').innerHTML=money(p.coins);$('#wallet').dataset.n=Math.floor(p.coins)}
 let left=Math.max(0,Math.ceil(game.dur-game.time));$('#timer').textContent=left?'00:'+String(left).padStart(2,'0'):'БОСС';
 let boss=game.en.find(e=>e.boss);$('#boss').hidden=!boss;
 if(boss){$('#boss i').style.width=(boss.hp*100/boss.max)+'%';$('#boss b').textContent=game.elite?worlds[game.world][2]:'ЭЛИТА'}
 $('#skill span').textContent=p.cd>0?Math.ceil(p.cd):'';$('#skill svg').style.opacity=p.cd>0?.28:1;
 $('#hint').textContent=p.hp<=0?'Напарник может закончить волну':game.time<1.9?worlds[game.world][0]+' · Волна '+game.wave:game.wave===1&&game.time<5&&p.motion<.1?($('#desktop')&&matchMedia('(pointer:fine)').matches?'Двигайся на WASD или стрелками':'Веди пальцем по арене')+'\nСтрельба автоматическая':''
}
function coop(){
 if(nativeApp)return show('coop','<div class="modal"><h1>Кооператив</h1><p>Два телефона с одинаковой версией игры в одной доверенной сети Wi-Fi. Компьютер не нужен. Комната действует, пока открыта игра.</p>'+btn('host','Создать комнату','gold')+btn('join','Войти по коду')+btn('home','Назад')+'</div>','overlay');
 show('coop','<div class="modal"><h1>Кооператив</h1>'+(location.protocol.startsWith('http')?'<p>Открой игру на двух телефонах по одному адресу. Первый игрок создаёт комнату, второй вводит код. Вы управляете разными героями на общей арене.</p>'+btn('host','Создать комнату','gold')+btn('join','Войти по коду'):'<p>Для двух телефонов нужен общий сервер из комплекта игры. Запусти «Pew-Paws-LAN.cmd» на компьютере и открой показанный адрес в браузерах обоих телефонов в той же Wi-Fi сети.</p>')+btn('home','Назад')+'</div>','overlay')
}
