let fingers=new Map(),joyId=null,pinch=null,keys=new Set(),move={x:0,y:0},acc=0,prev=performance.now();
function resize(){
 const b=shell.getBoundingClientRect();HH=Math.round(WW*b.height/b.width);
 const v=cfg.video,k=v.scale,width=Math.round(WW*k),height=Math.round(HH*k);
 if(canvas.width===width&&canvas.height===height)return;
 canvas.width=width;canvas.height=height;ctx.setTransform(k,0,0,k,0,0);ctx.imageSmoothingEnabled=false;
 if(game)renderWorld(ctx,game,game.ps[me],WW,HH,cfg.zoom,true,0,v);
}
window.addEventListener('resize',resize);resize();
function action(act,n=0){
 if(!game)return;
 if(net?.wifi)return wifiAction(act,n);
 if(net){net.pending.push([act,n]);net.force=true;poll();return}
 const from=game.phase;
 game.action(me,act,n);syncUI(true);
 if(game?.phase==='play'&&(from!=='play'||act==='skill'))checkpoint()
}
function local(){
 setupType='solo';rememberItem();closeNet();storeWave=-1;me=0;game=Game.solo(config());Daily.attach(game);lastPhase='';bind='';lastEffect=0;acc=0;syncUI();checkpoint()
}
function closeNet(){
 if(net?.wifi)tell('close');
 if(net){let s=net;net=null;clearInterval(s.timer);if(s.token)fetch('/room/leave',{method:'POST',body:JSON.stringify({code:s.code,token:s.token})}).catch(()=>{})}
 me=0
}
async function api(route,body){
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),4500);
 try{
  let r=await fetch('/room/'+route,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(body),signal:ac.signal});
  if(!r.ok)throw Error(r.status===404?'Комната не найдена':r.status===409?'Комната занята':'Нет связи с сервером');
  return await r.json()
 }finally{clearTimeout(timer)}
}
async function connect(){
 if(nativeApp)return startWifi();
 const code=$('#code')?.value;
 if(setupType==='join'&&!/^\d{6}$/.test(code)){toast('Введи шесть цифр');return}
 closeNet();let s=net={busy:false,pending:[],code,seq:0,errors:0};
 show('waiting','<div class="modal center"><h2>Подключение…</h2>'+btn('home','Отмена')+'</div>','overlay');
 try{
  let a=await api(setupType,{code,cfg:config()});if(net!==s)return;Object.assign(s,a);
  me=a.id;lastPhase='';lastEffect=0;
  show('waiting','<div class="modal center"><h2>Код комнаты</h2><h1 style="color:#ffd04d;font-size:10cqw;letter-spacing:.12em">'+s.code+'</h1><p>Второй игрок открывает раздел «Кооператив» на том же сервере и вводит этот код.</p>'+btn('home','Отмена')+'</div>','overlay');
  s.timer=setInterval(poll,40);poll()
 }catch(e){if(s===net){home();toast(e.message)}}
}
async function poll(){
 let s=net;if(!s||s.busy||!s.token)return;
 if(!game&&s.last&&performance.now()-s.last<400)return;
 s.busy=true;s.last=performance.now();
 if(!s.batch?.length&&s.pending.length){s.batch=s.pending.splice(0);s.seq++}
 try{
  let sent=s.batch?.length>0;
  let a=await api('step',{code:s.code,token:s.token,joy:input(),actions:s.batch||[],seq:s.seq,lastEffect});
  if(s!==net)return;
  s.errors=0;s.batch=null;if(a.closed){home();toast('Напарник вышел из комнаты');return}
  if(a.state){
   const g=JSON.parse(JSON.stringify(a.state),sanitize),old=game;
   if(!validState(g))throw Error();
   if(old&&old.wave===g.wave){
    g.fx=old.fx.filter(f=>g.t-f.t<.75).concat(g.fx).slice(-165);
    if(old.phase==='play'&&g.phase==='play'){
     s.interp=new Map();const remember=(key,f)=>s.interp.set(key,[f.x,f.y]);
     old.en.forEach(f=>remember(f.id,f));old.ps.forEach(f=>remember('p'+f.id,f));s.frame=performance.now()
    }else s.interp=null
   }
   game=g;syncUI(sent);s.force=s.pending.length>0;
  }
 }catch(e){if(s===net&&++s.errors>3){home();toast('Нет связи с комнатой')}}finally{s.busy=false}
}
function displayState(){
 if(!net?.interp||game.phase!=='play')return game;
 const u=clamp((performance.now()-net.frame)/41,0,1);
 if(u>=1)return game;
 const lerp=(e,id)=>{let o=net.interp.get(id);return !o?e:{...e,x:o[0]+(e.x-o[0])*u,y:o[1]+(e.y-o[1])*u}};
 return {...game,ps:game.ps.map(p=>lerp(p,'p'+p.id)),en:game.en.map(e=>lerp(e,e.id))}
}
function doClick(act,n,button){
 if(act?.startsWith('daily'))return Daily.click(act,n);
 if(rushFlowTap(act,n))return;
 if(act==='leaveRift'&&game?.rush&&!net&&canAbandonRift(game)){
  action('leaveRift');checkpoint();return
 }
 if(pathActions.has(act))return pathTap(act,n);
 switch(act){
  case 'check':case 'toggle':case 'install':if(nativeApp)tell(act);return;
  case 'home':return home();
  case 'modes':return modeMenu();
  case 'newMode':
   cfg.mode=knownIndex(n,3);persist();return setup('solo');
  case 'skipRoll':
   if(screenName==='reel')el.querySelector('.prizeBox')?.classList.add('revealed');
   return;
  case 'continue':return loadRun(n);
  case 'saveExit':return saveExit();
  case 'extend':
   if(!net&&saved(2))return show('replace','<div class="modal"><h2>Перейти в бесконечный режим?</h2><p>У тебя уже есть бесконечный забег. Переход заменит его.</p>'+btn('extendYes','Заменить забег')+btn('returnShop','Назад','gold')+'</div>','overlay');
   break;
  case 'extendYes':return action('extend');
  case 'replace':return local();
  case 'abandon':if(!net)forget(slotFor(game));return home();
  case 'rules':return ruleScreen();
  case 'rule':cfg.rules^=Rule[artifacts[n][0]];persist();return ruleScreen(true);
  case 'clearRules':cfg.rules=0;persist();return ruleScreen(true);
  case 'rulesDone':return setup(setupType);
  case 'classHelp':return classHelp();
  case 'previewRank':return classHelp(n,true);
  case 'closeClass':return setup(setupType);
  case 'atlasExpand':case 'atlasShrink':
   atlasCompact=act==='atlasShrink';return game?levelScreen(game.ps[me]):showPath();
  case 'growthTab':atlasCompact=false;atlasCamera=null;lesson=-1;personalTab=n===1;if(!net)checkpoint();return levelScreen(game.ps[me]);
  case 'lesson':
   lesson=n;atlasCompact=false;return levelScreen(game.ps[me]);
  case 'talent':lesson=n*10+Math.min(talentMax,talent(game.ps[me],n)+2);break;
  case 'seeItem':return showDetail('gear',n);
  case 'hideItem':return hideDetail();
  case 'seeWeapon':
   if(game?.phase==='play'&&game.ps[me].ws[n]){pendingWeapon=n;action('pause')}
   return;
  case 'inspect':return equipmentPanel();
  case 'inspectOne':return equipmentPanel(n,true);
  case 'inspectDone':return syncUI(true);
  case 'store':storePage=n;if(!net)checkpoint();return shop(game.ps[me],false);
  case 'tryMutation':mutationPreview=n;return labPage(game.ps[me],true);
  case 'sealTier':sealTier=n;return artifactShelf(game.ps[me],true);
  case 'testArm':galleryPose=2;styleBack=setupType;return setup('heroes');
  case 'dress':styleBack=setupType;return setup('heroes');
  case 'look':if(!ownedLook(account,cfg.h,n))return openPath(3,n);cfg.looks[cfg.h]=n;persist();return gallery(true);
  case 'heroes':styleBack='home';return setup(act);
  case 'solo':case 'host':case 'join':return setup(act);
  case 'pose':galleryPose=n;return gallery(true);
  case 'coop':return coop();
  case 'fieldOpen':return fieldOpen(n);
  case 'fieldDone':return closeField();
  case 'fieldTab':return fieldPage(n);
  case 'planHero':fieldHero=n;focusPlans();return fieldPage(0);
  case 'planSchool':planSchool=n;return fieldPage(0);
  case 'fieldWorld':fieldWorld=n;return fieldPage(2);
  case 'trackPlan':return trackPlan(n);
  case 'setRisk':
   if(!game&&validDifficulty(n)){cfg.difficulty=n;persist()}
   return closeField();
  case 'book':return book(0,-1,false,0);
  case 'bookTier':return book(bookTab,bookSelected,false,n);
  case 'guide':return guide();
  case 'toBook':return returnFromGuide();
  case 'bookTab':return book(n);
  case 'bookItem':return book(bookTab,n,true);
  case 'pair':return book(n>=50?0:4,n,false,0);
  case 'notes':if($('#desktop'))webNotes();return;
  case 'settings':return settings(0);
  case 'optionsTab':return settings(n);
  case 'tryVideo':return showSample(true);
  case 'preset':case 'resetVideo':case 'videoToggle':case 'videoPick':case 'noKick':
   return videoAction(act,n,button);
  case 'backPause':return pauseScreen();
  case 'full':{
   let r=document.fullscreenElement?document.exitFullscreen():($('#desktop')?document.documentElement:shell).requestFullscreen?.();
   if(!r)toast('Для полного экрана добавь игру на экран «Домой»');else r.catch(()=>toast('Полноэкранный режим недоступен'));return
  }
  case 'sound':cfg.sound=!cfg.sound;persist();audioStart();gameAudio.levels();return settings();
  case 'hero':case 'mount':case 'mode':case 'world':case 'difficulty':case 'gun':{
   if(act==='mount')cfg.styles[cfg.h]=n;
   else if(act==='hero')selectHero(n);
   else if(act==='gun'){if(!currentArm(cfg.h,n))return openPath(1,n)}
   else cfg[act]=n;
   persist();return setup(setupType,true)
  }
  case 'retry':
   cfg.difficulty=game.difficulty;cfg.mode=game.mode;cfg.world=game.start;selectHero(game.ps[me].book.hero);
   if(!roster.includes(cfg.h))selectHero(0);
   if(!game.trio&&game.mode!==2)return setup('solo');
   return local();
  case 'start':
   if(setupType!=='solo')return connect();
   if(saved(cfg.mode))return show('replace','<div class="modal"><h2>Начать новый забег?</h2><p>'+('Сохранение «'+modes[cfg.mode]+'» будет заменено. Остальные забеги останутся на месте.')+'</p>'+btn('replace','Начать заново')+btn('continue','Продолжить сохранённый','gold',cfg.mode)+btn('home','Назад')+'</div>','overlay');
   return local();
  case 'exit':return show('exit','<div class="modal"><h2>Закончить забег?</h2><p>Забег завершится. Заработанные Искры сохранятся.</p>'+btn('abandon','Завершить забег')+btn('backPause','Остаться','gold')+'</div>','overlay');
  case 'pauseShop':return show('leaveShop','<div class="modal">'+btn('returnShop','Вернуться в магазин','gold')+btn(net?'home':'saveExit',net?'Завершить забег':'Сохранить и выйти')+'</div>','overlay');
  case 'returnShop':return syncUI(true);
  case 'selectGun':inventory=inventory===n?-1:n;return syncUI(true);
  case 'merge':case 'main':case 'sell':inventory=-1;break;
  case 'style':cfg.styles[game.ps[me].h]=(game.ps[me].mount+1)%3;persist();break;
 }
 action(act,n)
}
shell.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button||button.disabled)return;
 let a=button.dataset.go;if(a==='skill'&&e.detail)return;
 audioStart();if(a!=='skill')sound('click');doClick(a,Number(button.dataset.n)||0,button)
});
shell.addEventListener('input',e=>{
 const id=e.target.id;
 if(e.target.dataset.video)return moveVideoSlider(e.target);
 if(id==='musicLevel'||id==='fxLevel'||id==='track'){
  cfg[id]=Number(e.target.value);
  if(id!=='track')$('#'+id+'Val').textContent=cfg[id]+'%';
  audioStart();gameAudio.levels();return
 }
 if(e.target.id==='zoom'){cfg.zoom=+e.target.value/100;$('#zoomVal').textContent=e.target.value+'%';showSample();persist()}});
shell.addEventListener('change',e=>{
 if(e.target.dataset.video)return applyVideo();
 if(['musicLevel','fxLevel','track'].includes(e.target.id)){
  persist();if(e.target.id==='fxLevel')sound('click')
 }
});
$('#skill').addEventListener('pointerdown',e=>{e.preventDefault();audioStart();action('skill')});
function stopJoy(){
 joyId=null;move={x:0,y:0};$('#joy').removeAttribute('style');$('#joy div').removeAttribute('style')
}
function clearControl(){stopJoy();fingers.clear();keys.clear();pinch=null}
function startJoy(id,point){
 joyId=id;point.ox=point.x;point.oy=point.y;const joy=$('#joy'),r=canvas.getBoundingClientRect();
 joy.style.left=point.x-r.left-joy.offsetWidth/2+'px';joy.style.top=point.y-r.top-joy.offsetHeight/2+'px';joy.style.opacity='1'
}
function spread(){const [p,q]=[...fingers.values()];return Math.max(10,Math.hypot(p.x-q.x,p.y-q.y))}
canvas.addEventListener('pointerdown',e=>{
 if(game?.phase!=='play')return;e.preventDefault();audioStart();canvas.setPointerCapture(e.pointerId);
 const p={x:e.clientX,y:e.clientY};fingers.set(e.pointerId,p);
 if(fingers.size===1)startJoy(e.pointerId,p);else{stopJoy();pinch={d:spread(),z:cfg.zoom}}
});
canvas.addEventListener('pointermove',e=>{
 const p=fingers.get(e.pointerId);if(!p)return;
 p.x=e.clientX;p.y=e.clientY;
 if(pinch&&fingers.size>1){cfg.zoom=clamp(pinch.z*spread()/pinch.d,.65,1.5);return}
 if(e.pointerId!==joyId)return;
 const x=p.x-p.ox,y=p.y-p.oy,r=shell.clientWidth*.092,m=Math.max(Math.hypot(x,y),r);move={x:x/m,y:y/m};
 $('#joy div').style.transform='translate('+move.x*r+'px,'+move.y*r+'px)'
});
function release(e){
 if(!fingers.delete(e.pointerId))return;
 if(pinch&&fingers.size<2){pinch=null;persist();if(fingers.size===1)startJoy(...fingers.entries().next().value)}
 if(!fingers.size)stopJoy()
}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,release);
canvas.addEventListener('wheel',e=>{if(game?.phase==='play'){e.preventDefault();cfg.zoom=clamp(cfg.zoom-e.deltaY*.001,.65,1.5);persist()}},{passive:false});
document.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;
 if(!e.repeat)audioStart();
 if(e.code==='Escape'&&!e.repeat&&screenName==='flowPrefs')return rushFlowTap('flowBack',0);
 if(e.code==='Escape'&&!e.repeat&&screenName==='daily')return home();
 if(e.code==='Escape'&&!e.repeat&&screenName==='guide')return returnFromGuide();
 if(e.code==='Escape'&&!e.repeat&&specialBack())return;
 if(e.code==='KeyU'&&!e.repeat&&rushFlowTap('flowOpen',0))return;
 if(e.code==='KeyU'&&!e.repeat&&game?.ps[me].spare&&(game.phase==='play'||game.phase==='shop'))return action('points');
 if(e.code==='Escape'&&!e.repeat&&screenName==='modes')return home();
 if(e.code==='Escape'&&!e.repeat&&game){if(game.phase==='play')action('pause');else if(game.phase==='pause')action('resume');return}
 if(game?.phase!=='play')return;
 if(e.code==='KeyE'&&!e.repeat&&canEnterGate(game,game.ps[me]))return action('portal');
 keys.add(e.code);if(e.code==='Space'){e.preventDefault();if(!e.repeat)action('skill')}
});
document.addEventListener('keyup',e=>keys.delete(e.code));
function input(){
 let x=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA')),y=Number(keys.has('ArrowDown')||keys.has('KeyS'))-Number(keys.has('ArrowUp')||keys.has('KeyW'));
 const joy=x||y?{x,y}:move;return net?joy:{...joy,view:currentView()}
}
window.addEventListener('blur',()=>{clearControl();if(!net)backgroundSave()});
window.addEventListener('pagehide',backgroundSave);
document.addEventListener('visibilitychange',()=>{gameAudio.visibility();if(document.hidden)backgroundSave()});
let nextPaint=0,lastKick=-Infinity,lastArena=null;
function frame(tm){
 const dt=Math.min(.1,Math.max(0,(tm-prev)/1000));prev=tm;
 if(game&&game.phase==='play'){
  const runId=game.ps[me].book.id;
  if(runId!==lastArena){nextPaint=0;lastKick=-Infinity;lastArena=runId;shake=0}
  if(!net||net.host){acc+=dt;while(acc>=1/60){game.step(1/60,[input(),net?.remote||{}]);acc-=1/60}}
  let burst=0;
  for(let f of game.fx)if(f.id>lastEffect){
   lastEffect=f.id;
   if(f.auto||f.k==='spark'||f.k==='hit'||f.k==='float'||f.k==='pop')continue;
   const strength=shakePower(f,game.ps[me],cfg.video);
   if(f.k==='ouch'||tm-lastKick>=125)burst=Math.max(burst,strength);
   gameAudio.add(f.k,f,game.ps[me])
  }
  if(burst){shake=Math.max(shake,burst);lastKick=tm}
  const v=cfg.video;
  // Throttle only presentation. Physics, input, sound and co-op keep
  // their own cadence, even while a low-power profile is active.
  if(!v.fps||tm+1>=nextPaint||game.phase!=='play'){
   const g=displayState(),period=v.fps?1000/v.fps:0;
   renderWorld(ctx,g,g.ps[me],WW,HH,cfg.zoom,true,v.strength?shake:0,v);
   nextPaint=(tm-nextPaint>period?tm:nextPaint)+period;hudUpdate()
  }
  shake*=Math.exp(-dt*14);if(shake<.05)shake=0;
  if(!net&&game?.flowDirty){delete game.flowDirty;checkpoint()}
  syncUI();
  if(!net&&game?.phase==='play'&&(lastSaveRun!==runId||game.t-lastSaved>=2-1e-7))checkpoint()
 }
 gameAudio.frame();requestAnimationFrame(frame)
}
home();requestAnimationFrame(frame);
