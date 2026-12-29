const $=s=>document.querySelector(s),el=$('#view'),hud=$('#hud'),shell=$('#shell'),canvas=$('#play'),ctx=canvas.getContext('2d',{alpha:false});
// Keep origins and keys stable across APK, Pages and LAN updates. A failed
// write must leave the old value intact. Save the last readable revision too.
const settingsKey='pewpaws:settings:1',saveKey='pewpaws:store:1',pathKey='pewpaws:progress:2';
let progressNotice='';
function readRecord(key,valid=()=>true){
 for(const suffix of ['',':previous'])try{
  const raw=localStorage.getItem(key+suffix);
  if(!raw)continue;
  const v=JSON.parse(raw);
  if(v&&typeof v==='object'&&!Array.isArray(v)&&valid(v))return v
 }catch{}
 return null
}
function writeRecord(key,value,valid=()=>true){
 try{
  const text=JSON.stringify(value),before=localStorage.getItem(key);
  if(before===text)return true;
  if(before)try{
   const old=JSON.parse(before);
   if(old&&typeof old==='object'&&!Array.isArray(old)&&valid(old))localStorage.setItem(key+':previous',before)
  }catch{}
  localStorage.setItem(key,text);return true
 }catch{progressNotice='На устройстве не удалось сохранить изменения. Проверь свободное место.';return false}
}
const profileRecord=a=>Number.isSafeInteger(a.sparks)&&Array.isArray(a.path)&&Array.isArray(a.owned);
const runRecord=v=>Number.isInteger(v.wave)&&v.wave>0&&v.p&&smallInt(v.p.h,4)&&Array.isArray(v.p.ws)&&v.p.ws.length>0;
let cfg={h:0,g:0,world:0,mode:0,styles:[0,1,0,0,2],zoom:1,full:true,sound:true,fxLevel:68,musicLevel:38,track:0,best:0};
const storedSettings=readRecord(settingsKey);if(storedSettings)Object.assign(cfg,storedSettings);
const knownIndex=(n,limit)=>Number.isInteger(n)&&n>=0&&n<limit?n:0;
cfg.track=knownIndex(cfg.track,4);
for(const key of ['fxLevel','musicLevel'])cfg[key]=clamp(Math.round(Number(cfg[key])||0),0,100);
cfg.h=knownIndex(cfg.h,heroes.length);
cfg.difficulty=difficultyOf(cfg.difficulty);
cfg.g=knownIndex(cfg.g,arsenal(cfg.h).length);
cfg.byRack=[0,2,3].map((h,i)=>knownIndex(cfg.byRack?.[i],arsenal(h).length));
cfg.byRack[rackType(cfg.h)]=cfg.g;
cfg.looks=looksFor(cfg.looks);cfg.rules=ruleBits(cfg.rules);if(!validGift(cfg.legacy))cfg.legacy=-1;
// Each wave has one receipt. Saving in a shop, re-opening an achievement
// screen or continuing a journey cannot pay the same Sparks twice.
let badgesWon=[],lastBookId=0;
function loadProfile(){
 const old=readRecord(pathKey,profileRecord);
 return profileOf(old,old?null:storedSettings?.looks)
}
const account=loadProfile();
function writeProfile(){return writeRecord(pathKey,account,profileRecord)}
const ownsGun=(h,g)=>canUseWeapon({path:account.path[h]},g);
const availableGuns=h=>10+account.path[h].reduce((a,b)=>a+b,0);
const suitName=(h,n)=>h===3?hullNames[n]:Wardrobe.names[h]?.[n]||'Классика';
function bankProgress(p){
 if(!p||!validBook(p.book))return;
 if(lastBookId!==p.book.id){badgesWon=[];lastBookId=p.book.id}
 const {add,badges}=awardRun(account,p);
 if(add||badges.length){
  badgesWon.push(...badges);
  if(!writeProfile()){toast(progressNotice);return}
  if(badges.length)toast('Новый облик · '+badges.map(v=>suitName(p.book.hero,v)).join(' · '))
 }
}
function syncSparks(){
 const p=game?.ps?.[me];if(p)bankProgress(p)
}
function currentArm(h,g){
 if(!ownsGun(h,g))return false;
 cfg.byHero[h]=g;cfg.byRack[rackType(h)]=familyOf(g);
 if(h===cfg.h)cfg.g=g;
 return true
}
function selectHero(h){
 if(!smallInt(h,4))return;
 cfg.h=h;cfg.g=cfg.byHero[h]||0;
 armPage=cfg.g<10?-1:schoolOf(h,cfg.g)
}
let armPage=-1;
function migrateRun(v,p,g){
 p.solo=g.ps.length===1;
 for(const [key] of items)p.it[key]??=0;
 // Until format 3 the sixteen upgrades were numbered immediately after
 // item 119. Never interpret those IDs as newly added items. Future appended
 // items can move this boundary again, even without a version change.
 const old=(v.format||1)<3;
 // Finish a previously saved run with its original core effects.
 if(!v.p.study&&v.format===3)p.classicEcho=true;
 const first=old?oldItemCount:(v.itemCount||275),end=first+(v.courseCount||16);
 const remap=n=>n<first?n:n<end?items.length+n-first:actionCount+n-end;
 p.worn=(p.worn||[]).map(remap).filter(i=>smallInt(i,actionCount-1));
 if(Number.isInteger(p.wearNow))p.wearNow=remap(p.wearNow);
 p.choices=(p.choices||[]).map(remap);
 p.grades=Object.fromEntries(Object.entries(p.grades||{}).map(([n,r])=>[remap(+n),r]));
 if((v.format||1)<4){
  // 2.2 had no yellow tier. Insert an empty bucket before the old red one.
  // Remap once, including the shop, pending choices and pickup receipt.
  const shift=r=>r>=3?r+1:r;
  const buckets=values=>[...vector(values,3,1e12),0,values?.[3]||0];
  p.seals=buckets(v.p.seals);p.scrap=buckets(v.p.scrap);
  for(const w of [...p.ws,...p.shop])if(w?.g!==undefined)w.r=shift(w.r);
  for(const i in p.grades)p.grades[i]=shift(p.grades[i]);
  if(p.returned?.built)p.returned.built=p.returned.built.map(shift);
  if(p.found){
   const f=p.found;
   if(f.k===2)f.i=f.r=shift(f.r);
   else if(f.k===1||f.k===8)f.r=items[f.i]?.[5]??shift(f.r);
   else if(f.k===4)f.r=shift(f.r)
  }
 }
 if(old){
  p.book.waves=v.wave;
  if(p.reborn){p.it.phoenix=0;p.usedSaves=[items.findIndex(row=>row[0]==='phoenix')]}
 }
 if(v.p.mutagen===undefined){
  p.mutagen=0;p.mutagenWave=0;g.stockLab(p)
 }
 p.oneLife=hasRule(g,'death');
 p.choices=p.choices.filter(i=>i>=items.length||claimable(p,i));
 p.shop=p.shop.map(a=>!a?null:a.g!==undefined?(canUseWeapon(p,a.g)&&!mastered(p,a.g)?a:null):
  a.key===26||claimable(p,a.key)?a:null);
 rebuildGear(p)
}
function sparkSummary(p,brief=false){
 const b=p.book;if(!b)return '';
 const total=receiptTotal(b),wave=waveSparks(b.waves,b.diff);
 if(brief)return '<div class="runSparks row"><span>'+sparkArt()+' '+total+' за забег</span><span>Баланс · '+account.sparks+'</span></div>';
 const bonus=wave-b.waves;
 return '<div class="runWallet">'+
  '<strong>'+sparkArt()+' +'+total+' Искр за забег</strong><div>'+
  '<span>'+(game?.mode===2?'Порталы':'Волны')+' <b>'+b.waves+'</b></span><span>Сложность <b>+'+bonus+'</b></span>'+
  '<span>Враги <b>+'+b.drops+'</b></span><span>Монеты <b>+'+Math.floor(b.income/500)+'</b></span></div>'+
  (lastBookId===b.id&&badgesWon.length?'<p>Новые облики · '+badgesWon.map(i=>suitName(b.hero,i)).join(', ')+'</p>':'')+'</div>'
}
function migrateSettings(){
 cfg.byHero=heroes.map((_,h)=>{
  if(!ownedLook(account,h,cfg.looks[h]))cfg.looks[h]=defaultLooks[h];
  const g=cfg.byHero?.[h]??(h===cfg.h?cfg.g:cfg.byRack[rackType(h)]);
  return ownsGun(h,g)?g:0
 });
 cfg.world=knownIndex(cfg.world,4);cfg.mode=knownIndex(cfg.mode,3);
 cfg.styles=heroes.map((_,h)=>knownIndex(cfg.styles?.[h],3));
 selectHero(cfg.h);
 if(!validGift(cfg.legacy)||lastChance(cfg.legacy))cfg.legacy=-1;
 if(!writeProfile())progressNotice='Хранилище недоступно. Прогресс сохранится только до закрытия игры.'
}
migrateSettings();
function persist(){return writeRecord(settingsKey,cfg)}
const endlessKey='pewpaws:endless:1';
const stageKey=mode=>mode===2?endlessKey:saveKey;
const clockText=t=>{
 const seconds=Math.max(0,Math.floor(t||0)),min=Math.floor(seconds/60);
 return String(min).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
};
const endlessRecord=v=>runRecord(v)&&v.mode===2&&(!v.scene||
 v.scene.mode===2&&v.scene.wave===v.wave&&['pause','shop','upgrade'].includes(v.scene.phase)&&
 v.scene.route&&Array.isArray(v.scene.sites)&&Array.isArray(v.scene.en)&&Array.isArray(v.scene.pets)&&
 ['loot','shots','shells','traps','echoes','blasts','pools','hazardsAt'].every(k=>Array.isArray(v.scene[k])));
function clearSlot(key){
 try{localStorage.removeItem(key+':previous');localStorage.removeItem(key);return true}catch{return false}
}
// Pre-2.3 endless shops shared the story slot. Copy before releasing it.
// An interrupted migration can leave two copies, never zero.
function splitSlots(){
 const old=readRecord(saveKey,runRecord);
 if(old?.mode!==2)return true;
 if(!readRecord(endlessKey,endlessRecord)&&!writeRecord(endlessKey,old,endlessRecord))return false;
 return clearSlot(saveKey)
}
function saved(mode=0){
 const v=mode===2?readRecord(endlessKey,endlessRecord):null;
 if(v)return v;
 const old=readRecord(saveKey,runRecord);
 return old&&(mode===2)===(old.mode===2)?old:null
}
function forget(mode){
 if(mode===2&&readRecord(saveKey,runRecord)?.mode===2)clearSlot(saveKey);
 if(mode!==2&&readRecord(saveKey,runRecord)?.mode===2)return;
 clearSlot(stageKey(mode))
}
function checkpoint(){
 if(net||!game)return false;
 const {mode,difficulty,start,wave,ps,rules,lab,labMiss,oaths,oathWave,evolution,symbol,t,phase}=game;
 if(phase!=='shop'&&!(mode===2&&['pause','upgrade'].includes(phase)))return false;
 rememberItem();
 const v={mode,difficulty,start,wave,p:ps[0],rules,lab,labMiss,oaths,oathWave,evolution,symbol,t,format:4,itemCount:items.length,courseCount:training.length};
 if(mode===2&&game.route){
  // Store live simulation only. Transient art, screen dimensions and the
  // unbounded mode limit are reconstructed locally. Avoid copying heroes
  // into every queued blast. A save never generates a replacement shop.
  const {ps,fx,views,max,blasts,...scene}=game;
  v.scene={...scene,blasts:blasts.map(([owner,...tail])=>[owner.id,...tail])}
 }
 if(mode!==2&&readRecord(saveKey,runRecord)?.mode===2&&!splitSlots()){
  toast(progressNotice||'Не удалось отделить бесконечный забег.');return false
 }
 const ok=writeRecord(stageKey(mode),v,mode===2?endlessRecord:runRecord);
 if(!ok)toast(progressNotice);
 return ok
}
function saveExit(){
 if(net||!game)return;
 bankProgress(game.ps[me]);
 if(checkpoint())home()
}
function loadRun(mode=0){
 const v=saved(mode);if(!v)return home();
 if(v.scene){
  const scene=v.scene;
  // Keep the exact positions, portal state, timers and active missiles.
  // Never call startWave() or issue the reward a second time.
  game=Object.setPrototypeOf({...scene,ps:[v.p],views:[viewSize(currentView())],fx:[],max:Infinity,
   blasts:scene.blasts.map(([, ...tail])=>[v.p,...tail])},Game.prototype);
  scheduledRoute(game,true);
  migrateRun(v,v.p,game)
 }else{
  const q={view:currentView(),mode:v.mode,difficulty:difficultyOf(v.difficulty),world:v.start,h:v.p.h,g:v.p.ws[0].g,mount:v.p.mount,looks:looksFor(v.p.looks||cfg.looks)};
  game=new Game(q,[q]);game.wave=v.wave;game.d=v.wave;game.formation=formationFor(v.wave);
  v.p.it={...game.ps[0].it,...v.p.it};game.ps[0]={...game.ps[0],...v.p};game.phase='shop';game.en=[];
  game.route=null;game.sites=[];game.pets=[];game.fx=[];
  game.world=v.mode===0?v.start:mod(v.start+Math.floor((v.wave-1)/10),4);
  game.lab=null;game.ps[0].looks=q.looks;game.ps[0].skin=skinId(game.ps[0],game.ps[0].h);
  if(v.format>=2){
   game.rules=ruleBits(v.rules);
   for(const key of ['lab','labMiss','oaths','oathWave','evolution','symbol','t'])if(v[key]!==undefined)game[key]=v[key]
  }
  migrateRun(v,game.ps[0],game)
 }
 storeWave=-1;me=0;lastPhase='';lastEffect=0;acc=0;bind='';
 if(v.scene)renderWorld(ctx,game,game.ps[me],WW,HH,cfg.zoom,true,0,cfg.video);
 syncUI(true)
}
let game=null,me=0,net=null,screenName='',bind='',toastTid,setupType='',guideBack=null,inventory=-1,lastPhase='',lastEffect=0,shake=0,WW=400,HH=800;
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
function money(n){return '<span class="price">'+img(coinSprite)+numText(n)+'</span>'}
function btn(act,label,cl='',n='',disabled=false){return '<button class="'+cl+'" data-go="'+act+'" data-n="'+n+'" '+(disabled?'disabled':'')+'>'+label+'</button>'}
function top(title,back='home'){return '<div class="head">'+btn(back,ico.back,'square')+'<h1>'+title+'</h1><div></div></div>'}
function show(name,html,cls='',stay=false){
 if(nativeApp)tell(name==='home'?'menu':'away');
 let old=el.scrollTop;screenName=name;el.className=cls;el.innerHTML=html;el.scrollTop=stay?old:0;
 hud.hidden=!(game&&name==='play');if(name!=='play')clearControl();
}
function toast(txt){clearTimeout(toastTid);$('#toast').hidden=false;$('#toast').textContent=txt;toastTid=setTimeout(()=>$('#toast').hidden=true,2500)}
function home(){
 pendingWeapon=-1;syncSparks();rememberItem();closeNet();game=null;storeWave=-1;lastPhase='';bind='';ctx.clearRect(0,0,WW,HH);
 splitSlots();
 const v=saved(),infinite=saved(2);
 show('home','<img class="art" alt="" src="@ROOF@"><img class="titleimg" alt="Pew Paws" src="@LOGO@"><div class="homeTools"><button class="square" data-go="full" aria-label="Во весь экран">'+ico.grow+'</button>'+(nativeApp?'<button id="appUpdate" data-go="check"></button>':'')+'<button class="square" data-go="settings" aria-label="Настройки">'+ico.set+'</button></div><div class="actions">'+btn('paths',sparkArt()+account.sparks+' · РАЗВИТИЕ'+(prestigeGain(account)?' ↑':''),'homeTree',0)+(v?btn('continue','Продолжить · '+heroes[v.p.h][0]+' · Волна '+(v.wave+1),'save'):'')+(infinite?btn('continue','Продолжить ∞ · '+heroes[infinite.p.h][0]+' · '+clockText(infinite.t),'save routeSave',2):'')+btn('solo',ico.play+(v||infinite?'НОВАЯ ИГРА':'ИГРАТЬ'),'gold')+($('#desktop')?btn('notes',styleSvg('M4 2h16v20H4zM7 6v2h10V6zM7 11v2h10v-2zM7 16v2h6v-2z',gold)+'ВЕРСИЯ'):btn('coop',ico.team+'ВДВОЁМ'))+btn('book',img(itemSprites[42])+'ПРЕДМЕТЫ')+btn('heroes',ico.paw+'ГЕРОИ')+'</div>','home');
 if(nativeApp)updateMenuVersion()
}
// New entries are visible first, even before the first shop visit.
const bookGroups=['Новые','Атака','Защита','Помощь','Все','Класс'];
const defenseKeys=new Set(['life','armor','regen','leech','shield','luck','heal','rage','nova','heart','gills','stasis','urchin','plush','tea','straw','bowl','soap','juice','nurse','pillow','coral','plate','acorn','rush','patch','carrot','phoenix','mantle','heartcore']);
const utilityKeys=new Set(['speed','mag','skill','xp','gold','mech','vault','compass','voucher','sock','clover','seed','hook','fare','bait','tongs','locker','press','pollen','crown','medal','transmit','battery','spring']);
const combos={
 venom:['gills','Чем больше врагов отравлено, тем меньше урона ты получаешь.'],
 gills:['sludge','Лужи поддерживают защиту даже между попаданиями.'],
 sludge:['venom','Атаки отравляют одиночные цели, лужи цепляют всю толпу.'],
 skates:['speed','Забирай добычу на ходу и атакуй чаще.'],
 anchor:['shield','Купол даёт время закрепиться на месте.'],
 cracker:['life','Запас здоровья помогает врываться в толпу за пятой находкой.'],
 vault:['voucher','Если осталось 30 монет, краб добавит ещё 5.'],
 stasis:['quartz','Замороженные враги получают дополнительный урон.'],
 echo:['multi','Эхо повторяет весь залп вместе с дополнительными снарядами.'],
 quartz:['frost','Ледяные попадания чаще открывают окно для усиленного урона.'],
 sentry:['mech','Редуктор усиливает и основную, и запасные турели.'],
 urchin:['nova','Импульс отбрасывает врагов прямо под залп игл.'],
 compass:['cracker','Серия находок запускает сразу несколько взрывов.'],
 voucher:['vault','Бесплатное обновление поможет оставить 30 монет для краба.']
};
// Pairs are symmetric unless an older hand-written tip already exists.
for(const [a,b,tip] of [
 ['plush','sock','Гоночный носок компенсирует потерю скорости от набивки.'],
 ['tea','patch','Оба предмета лечат. Пластырь сильнее при низком здоровье.'],
 ['straw','fan','Чем чаще попадаешь, тем быстрее наберёшь 18 попаданий для лечения.'],
 ['match','scale','Один бонус к стихиям усиливает и механизмы.'],
 ['ram','tide','Лапа добивает врагов, прорвавшихся между волнами отлива.'],
 ['pin','multi','Дополнительные атаки получают прибавку к урону.'],
 ['mintgum','ribbon','Чем больше критов, тем больше монет.'],
 ['spring','tower','Инженерия усиливает все звенья цепной молнии маяка.'],
 ['lens','pawprint','Дальность позволяет первым попасть в свежую цель.'],
 ['bowl','cannon','Миска смягчает штраф к защите от пушки.'],
 ['soap','boot','Дополнительные уклонения чаще вызывают ответный удар.'],
 ['clover','pearl','Удача повышает редкость находок и урон.'],
 ['seed','vault','Дополнительные монеты помогают собрать 30 для бонуса краба.'],
 ['pepper','acorn','Новые уровни постепенно возмещают потерю здоровья.'],
 ['hook','juice','Быстрый сбор добычи ускоряет лечение.'],
 ['fare','tongs','С дешёвыми покупками выгоднее собирать пары для слияния.'],
 ['bead','pollen','Добыча сразу летит к герою и запускает молнии.'],
 ['mine','runner','Прокладывай путь через толпу и оставляй мины позади.'],
 ['nurse','plate','Защита на месте помогает дождаться лечения.'],
 ['relay','snow','Холод наносит урон при попадании и взрывает убитую цель.'],
 ['bellows','ember','К урону каждого такта горения прибавляется урон мехов. Печь отдельно снимает часть здоровья.'],
 ['wick','comet','Подожги цель на бегу. После её гибели огонь перекинется дальше.'],
 ['pillow','mantle','Уклонение одновременно лечит героя и открывает серию критов.'],
 ['coral','anchor','Остановись, чтобы лечиться и наносить больше урона.'],
 ['bait','crowd','Дополнительные громилы повышают темп атак в толпе.'],
 ['nail','lure','Крит пробивает врага и оставляет на нём метку.'],
 ['rush','runner','Ускорение после ранения помогает быстро оторваться от врагов.'],
 ['vial','mist','После гибели цели отравление переходит на соседей.'],
 ['runner','speed','Кеды дают бонус к скорости и к урону.'],
 ['clock','shield','Заблокированный удар сохраняет накопленный темп атак.'],
 ['locker','cannon','Две «Фарфоровые пушки» по цене одной. Входящий урон тоже вырастет.'],
 ['gyro','mirrorbot','Двойник копирует оружие и может наносить критический урон.'],
 ['flask','frost','Охлаждай цели и добавь источник огня для взрывов.'],
 ['transmit','amplify','Собери три детали «Сигнала» для тройного эффекта каждой.'],
 ['battery','transmit','Детали «Сигнала» усиливают друг друга. Третья часть — усилитель.'],
 ['meteor','blast','Пусть взрывы метеоров накроют больше врагов.'],
 ['shelling','tongs','Слияние освобождает слот для нового вида оружия.'],
 ['carrot','phoenix','Когда здоровье падает, враги замирают, а феникс страхует от гибели.'],
 ['press','tongs','Сливай пары, чтобы пресс усиливал только нужное оружие.'],
 ['abyss','crit','Крит по свежей цели снимает больше здоровья.'],
 ['salvo','echo','Каждый 20-й залп совмещает четыре лишних пули и повтор.'],
 ['crown','heartcore','Корона добавляет здоровье и урон, реактор усиливает каждый такт огня и яда.'],
 ['medal','xp','Чаще повышай уровень, чтобы использовать множитель медали.'],
 ['power','rate','Атакуй чаще и сильнее.'],
 ['force','crit','Чаще наноси усиленные критические удары.'],
 ['life','armor','Бонус здоровья продержится дольше с защитой.'],
 ['regen','shield','Блок даёт время восстановиться.'],
 ['mag','compass','Собирай осколки, пока компас перезаряжается.'],
 ['skill','sentry','Чаще запускай способность для дополнительной турели.'],
 ['pierce','fire','Одной атакой можно поджечь несколько врагов.'],
 ['shock','heartcore','Максимум здоровья усиливает каждый разряд.'],
 ['leech','nova','Контрудар по толпе может вернуть здоровье за убийства.'],
 ['aura','orbit','Вращающиеся клинки добивают врагов рядом с героем.'],
 ['frag','boom','Одна граната может запустить цепочку взрывов.'],
 ['drone','mech','Инженерия усиливает урон каждого дрона.'],
 ['gold','vault','Накопленные монеты приносят дополнительный доход.'],
 ['luck','mantle','Уклонение даёт секунду критических попаданий.'],
 ['fin','star','Взрыв особенно силён против боссов.'],
 ['rage','heart','После возрождения можно снова использовать бонус при ранении.'],
 ['shell','ric','Ускоренные снаряды успевают долететь до следующей цели.'],
 ['mint','snow','Ледяная волна помечает цели для взрывов.'],
 ['heal','armor','Защита помогает дольше сохранить восстановленное здоровье.']
]){
 combos[a]??=[b,tip];combos[b]??=[a,tip]
}
const dojoPairs=[
 ['nail','lure','Усиленный крит оставляет на враге метку для следующего удара.'],
 ['sentry','skill','Чаще вызывай землетрясение с дополнительной волной.'],
 ['echo','multi','Повтор удара получает бонус раздвоителя.'],
 ['urchin','nova','Один пропущенный удар запускает два ответных импульса.'],
 ['pierce','pin','Сердечник усиливает и дополнительный урон от булавки.'],
 ['bowl','cannon','Миска смягчает штраф к защите от кастета.'],
 ['locker','cannon','Второй кастет достанется бесплатно. Входящий урон тоже вырастет.'],
 ['mine','mech','Редуктор усиливает каждый топот тяжёлой пяты.'],
 ['gyro','tower','Грозовая ладонь сможет наносить критический урон.'],
 ['mirrorbot','mech','Инженерия усиливает атаку двойника.'],
 ['salvo','echo','Каждый 20-й удар совмещает тяжёлый замах и повтор.'],
 ['drone','mech','Инженерия усиливает каждый удар спутника.'],
 ['shell','ric','Чем чаще атаки, тем больше возможностей для отмашки.']
];
const engineeringPairs=[
 ['bowl','cannon','Миска смягчает штраф к защите от реактора.'],
 ['locker','cannon','Два «Хрупких реактора» по цене одного. Входящий урон тоже вырастет.'],
 ['salvo','echo','Каждая 20-я атака совмещает усиленный залп и повтор.'],
 ['nail','lure','Крит получает усиление и оставляет метку для следующей атаки.'],
 ['shell','ric','Чем чаще атаки, тем больше шансов задеть соседнюю цель.'],
 ['echo','multi','Эхо копирует усиленную атаку устройства.']
];
function classPair(h,key){
 const pairs=h===2?dojoPairs:h===3?engineeringPairs:null;
 const found=pairs?.find(([a,b])=>key===a||key===b);
 return found?[found[0]===key?found[1]:found[0],found[2]]:combos[key]
}
// Highlight authored descriptions, never network text. A colour denotes the
// effect, while the border and Roman numeral refer only to the item's tier.
const hitLegend=[
 ['normal','Обычный урон','Пули и попадания без стихий',0],
 ['crit','Критический удар','Крупная цифра со знаком !',2],
 ['fire','Огонь','Горение наносит урон со временем',14],
 ['poison','Яд','Дозы складываются и обновляют отравление',36],
 ['ice','Холод','Замедление и заморозка',19],
 ['void','Бездна','Три метки стягивают врагов и наносят 44 урона по площади',wearKeys.channel30],
 ['blight','Заражение','Четыре тика по 4. При гибели переходит к соседу до двух раз',wearKeys.channel40],
 ['shock','Молния','Электрический разряд и цепная реакция',13],
 ['blast','Взрыв','Взрывной урон по площади',12],
 ['melee','Ближний бой','Удары лапой и лезвиями',54],
 ['mech','Механизмы','Турели, дроны и помощники',20],
 ['plasma','Плазма','Попадание плазменного заряда',27],
 ['mark','Метка','Помеченный враг получает больше урона',86],
 ['heal','Лечение','Зелёное число со знаком +',5],
 ['ouch','Ранение','Красное число со знаком −',6],
 ['evade','Уклонение и блок','Удар не нанёс урона герою',24],
 ['money','Монеты','Награда за меткий выстрел',23]
];
const accents=[
 ['void','бездн|разлом|схлопыва'],['blight','зараж|инфек|спор[ыаоу]|мицел'],
 ['poison','ядовит|отрав|яд(?:а|ом|у|ы)?(?=$|[^а-яё])|доз[аы]'],
 ['fire','жар$|горени|горящ|огн|огон|подж|плам|обжиг|поджиг'],
 ['ice','замедл|замор|замёрз|охлажд|холод|ледян|льд'],
 ['shock','молн|разряд|электр'],
 ['blast','взрыв|взрывн|взорв|взрыва|гранат'],
 ['crit','крит'],['heal','здоров|лечени|лечит|аптеч|вампир|восстанавл|регенерац|возрожд'],
 ['mark','метк|отмеч'],['evade','уклон|защит|брони|неуязвим|блокир'],
 ['mech','дрон|турел|механизм|робот|мин(?:а|ы|у|е|ой|ам|ами|ах)?(?=$|[^а-яё])|щенк|инженер|устройств|установк|стационарн|гвоздем|мины|рельсотрон'],
 ['plasma','плазм|стихи'],['melee','лап(?:ой|ы|а|у|ами)|лезви|ближн|удар|рукопаш|замах|топот|ладон|взмах|отталк|оглуша|отбрасыв'],
 ['money','монет|доход|цене|цену'],['xp','опыт|скорост|дальност|темп|заряд|снаряд|удач|пробив|стрельб'],
 ['normal','урон|атак|пул[яиеь]|попадани']
];
const tintPattern=new RegExp('([+−]?[0-9]+(?:[.,][0-9]+)?(?:%|/с)?)|[а-яё]+','giu');
const accentPatterns=accents.map(([k,re])=>[k,new RegExp('^(?:'+re+')','iu')]);
function tone(k,s){return '<span class="tone" style="color:'+powerColors[k]+'">'+s+'</span>'}
function tint(str){
 if(game?.mode===2&&typeof str==='string')str=str.replaceAll('за волну','за портал').replaceAll('в начале волны','после портала').replaceAll('В начале каждой волны','После каждого портала');
 return str.replace(tintPattern,(word,num)=>{
  if(num)return tone(num[0]==='−'?'ouch':num[0]==='+'?'heal':'normal',word);
  const match=accentPatterns.find(([,re])=>re.test(word));
  return match?tone(match[0],word):word
 })
}
const tierCss=r=>'tier t'+rankTier(r);
const tierChip=r=>'<span class="tierChip '+tierCss(r)+'">'+rarityOf(r)+'</span>';
const tierCorner=r=>'<span class="corner">'+rankLabel(r)+'</span>';
const numText=x=>String(Math.round(x*100)/100).replace('.',',');
const plus=x=>(x<0?'−':'+')+numText(Math.abs(x));
function returnFromGuide(){
 const {from,y,expanded}=guideBack;
 if(!game)book(bookTab,bookSelected);
 else if(from==='shop'&&game.phase==='shop')shop(game.ps[me],false);
 else syncUI(true);
 if(expanded&&$('.buildStats'))$('.buildStats').open=true;
 el.scrollTop=y
}
function guide(){
 guideBack={from:screenName,y:el.scrollTop,expanded:$('.buildStats')?.open};
 const back={shop:'В магазин',pause:'К паузе',upgrade:'К выбору'}[screenName]||'К предметам';
 const grade=tiers.map((_,r)=>'<div class="rule '+tierCss(r)+'">'+tierChip(r)+'<b>с '+tierStart[r]+'-й волны</b></div>').join('');
 const effects=hitLegend.map(([k,note,help,icon])=>'<div class="legendLine">'+img(sigils[k]||itemSprites[icon])+'<div>'+tone(k,note)+'<p>'+help+'</p></div></div>').join('');
 const list=coursesFor(game?.ps[me]?.h??cfg.h).map(([,label,values,unit,sprite,desc,color])=>'<div class="legendLine">'+img(itemSprites[sprite])+'<div>'+tone(color,label)+'<p>'+desc+'</p><div class="values">'+values.map((v,j)=>'<span class="'+tierCss(j)+'">'+plus(v)+unit+'</span>').join('')+'</div></div>').join('');
 show('guide',top('Цвета и эффекты','toBook')+'<h2>Редкость в магазине</h2><div class="panel keyPanel">'+grade+'</div><p>Цвет рамки и цифра показывают редкость. При слиянии двух одинаковых образцов IV получается красный V. Дальше доступны ещё три усиления. На ранге V +3 этот вид оружия исчезает из магазина. Продай его, и он снова сможет выпасть.</p><p>Семь мест на витрине заполняются случайно. Иногда выпадают только предметы. Артефакт «Добыча» оставляет в продаже оружие и лечение.</p><h2>В бою</h2><p>Обычные, синие и фиолетовые вещи дают фиксированные эффекты. Процентные прибавки есть у жёлтых и красных вещей, у мутаций и в навыках. Счётчики зарядов видны при нажатии на предмет. «Пасть бездны» и «Солнечная печь» берут долю оставшегося здоровья отдельно. У громил, вожаков, боссов и элиты эта доля в десять раз меньше.</p><div class="panel keyPanel">'+effects+'</div><h2>Рост героя</h2><p>Выбирай один из четырёх бонусов или предмет. На уровне 5 даётся II, на 10 — III, на 15 и 20 — IV. С уровня 25 каждый пятый даёт V.</p><div class="panel keyPanel">'+list+'</div>'+btn('toBook',back,'gold cta'),'codex')
}
let bookTab=0,bookTier=0,bookSelected=50;
function book(group=0,chosen=-1,stay=false,filter=bookTier){
 bookTab=group;bookTier=filter;
 const list=gearList(cfg.h),icon=i=>gearIcon(cfg.h,i);
 const ids=items.map((_,i)=>i).filter(i=>{
  const [key,,,,,tier]=items[i];
  if(filter&&tier!==filter-1)return false;
  if(group===0)return i>=oldItemCount&&fitsClass(cfg.h,i);
  if(group===5)return relicClass(i)===cfg.h;
  if(group===4)return true;
  return group===(defenseKeys.has(key)||lastChance(i)||['barkskin','waders'].includes(key)?2:utilityKeys.has(key)||['supply','hourHand'].includes(key)?3:1)
 });
 const bookItem=bookSelected=ids.includes(chosen)?chosen:ids[0]??-1;
 const tabs=bookGroups.map((label,i)=>btn('bookTab',label,i===group?'on':'',i)).join('');
 const filters=['Любая',...numerals].map((label,i)=>'<button class="'+(i?tierCss(i-1):'')+(i===filter?' chosen':'')+'" data-go="bookTier" data-n="'+i+'" aria-pressed="'+(i===filter)+'" aria-label="'+(i?rarities[i-1]:'Любая редкость')+'">'+label+'</button>').join('');
 let detail='';
 if(bookItem>=0){
  const [key,name,desc,cost,cap,r]=list[bookItem],bond=bondFor[bookItem];
  const combo=bond?[bond.a===key?bond.b:bond.a,bond.desc]:classPair(cfg.h,key);
  detail='<div class="panel detail '+tierCss(r)+'"><div class="relic">'+img(icon(bookItem))+'</div><div><div class="row"><h2>'+name+'</h2>'+money(cost)+'</div><p>'+tint(desc)+'</p><small>'+tierChip(r)+' · '+(key==='heal'?'Расходник':'Макс. ур. '+cap)+'</small></div></div>';
  const meta=items[bookItem][7];
  if(meta?.h>=0){
   const h=meta.h;
   detail+='<div class="loreText">'+img(Wardrobe.portrait(h,cfg.looks[h]))+'<div><b>'+heroes[h][0]+' · '+(meta.mode==='cast'?heroes[h][2]:traditions[h])+'</b>'+(meta.lore?'<p>'+meta.lore+'</p>':'')+'</div></div>'
  }
  if(lastChance(bookItem))detail+='<div class="loreText">Одно спасение за забег. «Одна жизнь» отключает эти предметы.</div>';
  if(combo){
   const pair=items.findIndex(a=>a[0]===combo[0]);
   detail+=btn('pair',img(icon(pair))+'<div><b>'+(bond?bond.name:'Хорошая пара')+' · '+list[pair][1]+'</b><p>'+tint(combo[1])+'</p></div><span>›</span>','pair '+tierCss(items[pair][5]),pair)
  }
 }else detail='<div class="panel center"><p>В этой группе пока нет предметов такой редкости.</p>'+btn('bookTier','Любая редкость','',0)+'</div>';
 const grid=ids.map(i=>'<button data-go="bookItem" data-n="'+i+'" class="'+tierCss(items[i][5])+(i===bookItem?' on':'')+'" aria-label="'+list[i][1]+' · '+rarities[items[i][5]]+'" aria-pressed="'+(i===bookItem)+'">'+img(icon(i))+tierCorner(items[i][5])+'</button>').join('');
 show('book',top('Предметы')+heroPicks().replaceAll('data-go="hero"','data-go="bookHero"')+btn('fieldOpen','Тактика · сборки, связки и враги ›','fieldLink',0)+'<div class="bookTop"><div class="bar">'+tabs+'</div><div class="filters">'+filters+btn('guide','Цвета')+'</div>'+detail+'</div><div class="label">'+bookGroups[group]+' · '+ids.length+' из '+items.length+'</div><div class="picks bookGrid">'+grid+'</div>','catalog',stay)
}
let galleryPose=1,styleBack='home';
function lookTabs(){
 const h=cfg.h,v=cfg.looks[h];
 const picks=Array.from({length:6},(_,i)=>'<button data-go="look" data-n="'+i+'" aria-pressed="'+(v===i)+'" aria-label="'+suitName(h,i)+'" class="'+(v===i?'on ':'')+(ownedLook(account,h,i)?'':'locked')+'">'+img(Wardrobe.portrait(h,i))+(ownedLook(account,h,i)?'<small>0'+(i+1)+'</small>':img(lockIcon))+'</button>').join('');
 return '<div class="lookName row"><strong>'+suitName(h,v)+'</strong>'+btn('paths','Достижения ›','learnClass',3)+'</div><div class="looks">'+picks+'</div>'
}
const heroText=a=>tint(a[3].replace(/(\d) (с|ед)(?=\.| )/g,'$1\u00a0$2'));
function heroPicks(){
 return '<div class="picks">'+heroes.map((a,i)=>'<button class="'+(i===cfg.h?'on':'')+'" data-go="hero" data-n="'+i+'" aria-label="'+a[0]+'" aria-pressed="'+(i===cfg.h)+'">'+img(Wardrobe.portrait(i,cfg.looks[i]))+'</button>').join('')+'</div>'
}
function gallery(stay=false){
 const a=heroes[cfg.h],armed=galleryPose===2,running=galleryPose===1;
 const tabs=(names,act,value)=>'<div class="bar">'+names.map((label,i)=>btn(act,label,value===i?'on':'',i)).join('')+'</div>';
 let html=top('Герои',styleBack)+heroPicks()+'<div class="galleryCard panel"><div class="row"><h2 style="color:'+a[4]+'">'+a[0]+'</h2>'+btn('classHelp',a[1]+' ›','learnClass')+'</div>'+
  '<canvas id="heroStage" width="320" height="196" aria-label="'+a[0]+(armed?' · Атаковать':'')+'"'+(armed?' tabindex="0" role="button"':'')+'></canvas>'+
  (armed?'<div class="targetTip">'+img(armArt(cfg.h,cfg.g))+arsenal(cfg.h)[cfg.g].name+' · Нажми для атаки</div>':'')+'</div>'+
  lookTabs()+tabs(['Покой','Бег','С оружием'],'pose',galleryPose);
 if(armed)html+=tabs(mountNames(cfg.h),'mount',cfg.styles[cfg.h]);
 html+='<div class="panel bio"><div class="row"><strong>'+a[2]+' · '+a[8]+' с</strong><b>'+img(itemSprites[5])+a[6]+'</b></div><p>'+heroText(a)+'</p></div>'+
  '<div class="bottom">'+btn(styleBack==='home'?'solo':styleBack,'Выбрать оружие','gold cta')+'</div>';
 show('setup',html,'loadout gallery',stay);
 const cv=$('#heroStage'),d=cv.getContext('2d'),p=hero(config(),0);
 d.imageSmoothingEnabled=false;
 p.motion=running?1:0;p.ws[0].a=.01;
 const rig=armed&&!handHeld(p,0),big=p.h===2;
 const center=rig?109:big?(armed?111:143):armed?134:roofFor(p)>60?142:138;
 const scale=Math.min(rig?1.45:big?(armed?1.42:2.03):armed?2.02:2.4,(center-6)/roofFor(p));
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
   p.walk=t*[8.75,10.5,7.4,8,8.4][p.h];
   d.save();d.translate(160,center);d.scale(scale,scale);
   if(armed){
    w.k=shot&&!reduced?clamp(1-(t-shot.t)*7,0,1):0;
    body(d,p,t);
    if(shot&&t>=shot.t&&t-shot.t<.63){
     if(shot.k==='cut'&&!shot.played){shot.played=true;sound('cut')}
     showFx(d,shot,t,cfg.full)
    }
   }
   else {oval(d,0,14,p.h===3?37:22,4,'#180d3188');drawActor(d,p,t)}
   d.restore()
 }
 function paint(ms){
  if(!cv.isConnected)return;
  // The first animation timestamp can precede the click handler in this frame.
  if(ms-last>(running?22:50)){last=ms;draw(Math.max(0,ms-start)/1000)}
  requestAnimationFrame(paint)
 }
 function tryShot(e){
  const now=performance.now(),t=reduced?0:(now-start)/1000;
  const rect=cv.getBoundingClientRect();
  const x=e.detail?((e.clientX-rect.left)*cv.width/rect.width-160)/scale:72;
  const y=e.detail?((e.clientY-rect.top)*cv.height/rect.height-center)/scale:-25;
  const target={x,y},from=rig?grip(p,0,t):p;
  if(Math.abs(x)>3)p.face=Math.sign(x);
  if(specialRack(p.h)){
   if(reduced||!shot||t-shot.t>(p.h===2?.38:.19)){
    w.a=angle(from,target);
    if(!reduced){
     shot=previewAttack(p,w,t,from,target);
     if(p.h!==2)sound(shot.k)
    }
   }
  }else{
   poseWeapon(p,0,t,angle(from,target),dist(p,target)>=50?target:null);
   if(!reduced&&(!shot||t-shot.t>.19))shot={k:'fire',...muzzle(p,0,t),id:1,t,r:w.a,b:familyOf(w.g),c:gunSpec(p.h,w.g)[7]}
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
function armDamage(a,n){return numText(n)+(a.count>1?' × '+a.count:'')+' урона'}
function armButton(action,h,w,i,selected){
 const name=arsenal(h)[w.g].name;
 return '<button class="'+tierCss(w.r)+(selected?' on':'')+'" data-go="'+action+'" data-n="'+i+'" aria-label="'+name+' · '+rankLabel(w.r)+'" aria-pressed="'+selected+'">'+img(armArt(h,w.g))+tierCorner(w.r)+'</button>'
}
function rackNote(h,m){
 if(h===2)return stanceNotes[m];
 if(h===3)return ['Устройства следуют за плечами','Устройства вращаются вокруг тебя','Крепятся на подвижных рычагах'][m];
 return ''
}
function armoryUI(h,g,m){
 const rack=arsenal(h),a=rack[g],unit=h===3?1.3:1;
 const buttons=weaponChoices(h,g);
 const notes=specialRack(h)?'<div class="rackNote"><span>'+rackNote(h,m)+'</span>'+btn('testArm','Испытать ›','learnClass')+'</div>':'';
 const speed=a.delay/(h===2&&m===0?1.15:1);
 const plan={h,study:account.studies[h]},rank=tuning(plan,g);
 const stats=specialRack(h)?'<small>Раз в '+seconds(+speed.toFixed(2))+' · '+(h===2?'Радиус '+(strikeRadius(a.reach,m)+6*rank):'Дальность '+(a.reach+15*rank))+'</small>':'';
 return notes+buttons+'<div class="gdesc"><span>'+a.name+' · '+armDamage(a,(a.damage+calibration(plan,g))*unit)+'</span> '+tierChip(0)+' '+stats+'<p>'+tint(a.desc)+'</p></div>'
}
function setup(type,stay=false){
 setupType=type;if(type==='heroes')return gallery(stay);
 let H=heroes[cfg.h],driver=type!=='join';
 let html=top(type==='solo'?'Перед боем':'Кооператив')+heroPicks()+
 '<div class="panel champ"><button class="dress" data-go="dress" aria-label="Выбрать облик"><canvas id="heroPic" width="112" height="110"></canvas><small>Облик ›</small></button><div><h2 style="color:'+H[4]+'">'+H[0]+' '+btn('classHelp',H[1]+' ›','learnClass')+'</h2><strong>'+H[2]+' · '+H[8]+' с</strong><p>'+heroText(H)+'</p></div></div>'+
 '<div class="bar">'+mountNames(cfg.h).map((a,i)=>btn('mount',a,cfg.styles[cfg.h]===i?'on':'',i)).join('')+'</div>';

  html+=prepPaths()+(cfg.h===3&&type==='solo'?crewPicker():'')+armoryUI(cfg.h,cfg.g,cfg.styles[cfg.h]);
  if(driver){
   html+=pickDanger();
   html+='<div class="bar modePick">'+modes.map((a,i)=>btn('mode',a,cfg.mode===i?'on':'',i)).join('')+'</div><p class="mapLead">'+['20 волн','40 волн · 4 мира, по 10 волн в каждом',type==='solo'?'Портал каждую 3-ю волну. Убей стража, и магазин откроется сразу. С 5-й волны встречаются элита и хранители сундуков.':'Без волн · найди портал, победи стража и зайди в магазин. Новый мир каждые 10 порталов.'][cfg.mode]+(cfg.mode===0?' · '+worlds[cfg.world][1]:'')+'</p>';
   if(cfg.mode!==1)html+='<div class="grid mapPick" aria-label="Стартовый мир">'+worlds.map((a,i)=>btn('world',a[0],cfg.world===i?'on':'',i)).join('')+'</div>'
  }else html+=(nativeApp?'<div class="label">IP первого телефона</div><input id="wifi-ip" type="text" maxlength="15" style="letter-spacing:.04em" placeholder="192.168.1.12" autocomplete="off">':'')+'<div class="label">Код с первого телефона</div><input id="code" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="off">';
  const count=countRules(cfg.rules);
  html+='<div class="bottom'+(driver?' fightRow':'')+'">'+(driver?btn('rules',img(artifactIcons[count?artifacts.findIndex(([id])=>cfg.rules&Rule[id]):3])+'<span>Артефакты</span>'+(count?'<b>'+count+'</b>':''),'rulePick'+(count?' lit':'')):'')+
   btn('start',ico.play+(type==='solo'?'В БОЙ':type==='host'?'СОЗДАТЬ КОМНАТУ':'ВОЙТИ'),'gold cta')+'</div>';
 show('setup',html,'loadout',stay);
 const cv=$('#heroPic'),d=cv.getContext('2d');d.imageSmoothingEnabled=false;
 const p=hero(config(),0);p.x=p.h===2?(cfg.g===0?56:49):56;p.y=p.h===2?70:66;p.ws[0].a=.03;
 const zoom=Math.min(p.h===3?.76:p.h===2?.94:p.mount===0?1.08:.82,52/Math.max(1,roofFor(p)-11));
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
function currentView(){return {w:WW/cfg.zoom,h:HH/cfg.zoom}}
function config(){return {view:currentView(),card:trainingCard(account,cfg.h),mode:cfg.mode,difficulty:cfg.difficulty,world:cfg.mode===1?0:cfg.world,h:cfg.h,g:cfg.g,mount:cfg.styles[cfg.h],looks:[...cfg.looks],rules:cfg.rules,legacy:cfg.legacy}}
function volumeSlider(key,name){
 return '<label for="'+key+'">'+name+'<span id="'+key+'Val">'+cfg[key]+'%</span></label><input id="'+key+'" type="range" min="0" max="100" value="'+cfg[key]+'">'
}
function mixSettings(){
 if(!cfg.sound)return '';
 return '<div class="mix">'+volumeSlider('fxLevel','Звуки боя и меню')+volumeSlider('musicLevel','Музыка')+
 '<select id="track" aria-label="Музыка в бою">'+['По миру','Сахарный лес','Комната 13','Ночной сектор'].map((s,i)=>'<option value="'+i+'"'+(cfg.track===i?' selected':'')+'>'+s+'</option>').join('')+'</select>'+
 '<p>В Мёртвом городе по умолчанию слышен только бой. Выбери мелодию, чтобы слушать её в любом мире.</p></div>'
}
function waves(n){return (n%100>10&&n%100<15)?'волн':n%10===1?'волна':[2,3,4].includes(n%10)?'волны':'волн'}
function thumb(sprite,r){
 return '<span class="thumb">'+img(sprite)+tierCorner(r)+'</span>'
}
function itemInfo(h,i,copy=false,p=game?.ps[me]){
 const [,name,desc,,,r]=gearList(h)[i];
 return thumb(gearIcon(h,i),r)+'<div><b>'+name+(copy?' ×2':'')+'</b><p>'+tint(desc)+'</p>'+(p?itemSignal(p,i):'')+'</div>'
}
function collection(p,empty=true,iconsOnly=false){
 const labels=gearList(p.h).map(([key,name,,,,r],i)=>p.it[key]>0&&key!=='heal'?
  iconsOnly?'<button class="tag '+tierCss(r)+'" data-go="seeItem" data-n="'+i+'" aria-label="'+name+' ×'+p.it[key]+'">'+img(gearIcon(p.h,i))+'</button>':
  btn('seeItem',img(gearIcon(p.h,i))+'<b>'+numerals[r]+'</b> '+name+' ×'+p.it[key],'tag '+tierCss(r),i):'').join('');
 return labels?'<div class="wrap ownedItems" aria-label="Нажми на предмет для подробностей">'+labels+'</div>':
  empty?'<p>Подбирай предметы на арене и покупай их в магазине.</p>':''
}
function heroTotals(p){
 const stats={
  hp:maxhp(p),crit:critPct(p),armor:shieldPct(p),evade:dodgePct(p),pace:pace(p),
  haste:hastePct(p),
  regen:attr(p,'regen')+p.it.regen*.5+(p.h===4?2/3:0)+(p.planted>=.6?p.it.coral*(soloEngineer(p)?1:2):0)+(p.it.brine&&p.motion>.3?hpSteps(p,100)/5:0)+(p.it.patch&&p.hp<maxhp(p)*.5?1:0),
  drain:Math.min(100,attr(p,'drain')),mech:(machine(p)-1)*100,
  dmg:(p.glass?400:0)+(p.glass?5:1)*generalDamage(p)
 };
 return stats
}
function itemDeltas(p,key){
 // Rebuild a separate stat block without this stack, including lost synergies.
 const other={...p,it:{...p.it,[key]:0}};rebuildGear(other);
 const current=heroTotals(p),without=heroTotals(other);
 const line=(name,from,to,unit='',lower=false)=>{
  if(numText(from)===numText(to))return '';
  return '<div class="row"><span>'+name+'</span><span>'+numText(from)+unit+' → '+
   tone((to>from)!==lower?'heal':'ouch',numText(to)+unit)+'</span></div>'
 };
 let h=coursesFor(p.h).map(([k,label,,unit])=>line(label,without[k]??attr(other,k),current[k]??attr(p,k),unit)).join('');
 for(let s=0;s<5;s++)h+=line('Сила · '+schools[s][0],elementalPower(other,s),elementalPower(p,s));
 if(fieldKey(p)===1)h+=line('Лечение от взрыва',gasHeal(other),gasHeal(p));
 if(p.it.whaleBone)h+=line('Серия от здоровья',other.it.whaleBone?hpSteps(other):0,hpSteps(p));
 if(p.it.plasmaBag)h+=line('Бонус аптечки',other.it.plasmaBag?hpSteps(other):0,hpSteps(p));
 if(p.it.ironShell)h+=line('Щит от здоровья',other.it.ironShell?hpSteps(other):0,hpSteps(p));
 h+=line('Перезарядка умения',cool(other),cool(p),' с',true)+line('Радиус сбора',lootRadius(other),lootRadius(p));
 if(p.ws[0]){
  const w=p.ws[0],delay=arsenal(p.h)[w.g].delay;
  h+=line('Атака первого оружия',attackPower(other,w),attackPower(p,w))+
   line('Интервал атаки',1000*attackPeriod(other,delay),1000*attackPeriod(p,delay),' мс',true)
 }
 h+=line('Бег',moveSpeed(other),moveSpeed(p),' ед./с')+line('Поглощение',flatGuard(other),flatGuard(p))+
  line('Урон механизмов',devicePoints(other),devicePoints(p));
 const n=p.it[key],meter=['luck','pillow','soap'].includes(key)?'evade':key;
 const value={
  aura:['Урон раз в 2 с',22*n,''],shield:['Перезарядка купола',14-2*(n-1),' с'],
  force:['Урон крита',3*n,''],mintgum:['Урон крита',2*n,''],
  multi:['Бонус к залпу',8*n,'%'],fin:['Урон по сильным целям',2*n,''],
  crown:['Завершено волн',p.crownWaves||0,' / 12'],match:['Урон стихий',n,''],
  blast:['Бонус радиуса взрыва',5*n,''],fare:['Скидка монетами',n*2,'']
 }[key];
 if(chargeLimits[meter])h+='<div class="row"><span>'+(meter==='evade'?'Заряды уклонения':'Накоплено')+
  '</span>'+tone('xp',(p.charges?.[meter]||0)+' / '+chargeLimits[meter])+'</div>';
 if(value)h+='<div class="row"><span>'+value[0]+'</span>'+tone('heal',numText(value[1])+value[2])+'</div>';
 return h?'<div class="deltaBox"><small>Без предмета → с ним</small>'+h+'</div>':''
}
function ownedCard(p,i){
 const [key,name,desc,,cap,r]=gearList(p.h)[i],n=p.it[key],meta=items[i][7];
 const bond=bondFor[i],pair=bond?[bond.a===key?bond.b:bond.a,bond.desc]:classPair(p.h,key);
 let h='<div class="cardTitle '+tierCss(r)+'">'+thumb(gearIcon(p.h,i),r)+'<div>'+tierChip(r)+'<h2 id="detailName">'+name+'</h2></div></div>'+
  '<div class="row"><b>В рюкзаке · '+n+' из '+cap+'</b>'+(n===cap?tone('heal','Максимум'):'')+'</div>'+
  '<p>'+(n>1?'<small>За одну копию</small><br>':'')+tint(desc)+'</p>'+itemDeltas(p,key);
 if(meta?.lore)h+='<p class="loreText">'+meta.lore+'</p>';
 if(lastChance(i))h+='<p>Спасение сработает один раз за забег.</p>';
 if(pair){
  const other=gearList(p.h).find(a=>a[0]===pair[0]);
  if(other)h+='<div class="pairRead"><b>'+(p.it[pair[0]]?'✓ В паре · ':'В пару · ')+other[1]+'</b><p>'+tint(pair[1])+'</p></div>'
 }
 return h
}
let pendingWeapon=-1;
function showDetail(kind,i,fromBattle=false){
 const p=game?.ps[me];if(!p||game.phase==='play')return;
 let text='';
 if(kind==='gear'){
  if(!validGift(i)||!p.it[items[i][0]])return;
  text=ownedCard(p,i)
 }else{
  const w=p.ws[i];if(!w)return;
  const d=arsenal(p.h)[w.g],speed=attackPeriod(p,d.delay);
  text='<div class="cardTitle '+tierCss(w.r)+'">'+thumb(armArt(p.h,w.g),w.r)+'<div>'+tierChip(w.r)+'<h2 id="detailName">'+d.name+'</h2></div></div>'+
   '<p>'+tint(d.desc)+'</p><div class="deltaBox"><b>'+tint(armDamage(d,attackPower(p,w)))+'</b><p>Интервал · '+numText(1000*speed)+' мс</p>'+
   (p.h===2?'<p>Радиус · '+meleeRange(p,w)+'</p>':p.h===3?deviceNote(p,w):'')+'</div>'+
   collection(p,false)
 }
 let dialog=el.querySelector('#detailBox');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='detailBox';dialog.setAttribute('aria-labelledby','detailName');
  dialog.dataset.resume=fromBattle?'1':'0';
  dialog.addEventListener('cancel',e=>{e.preventDefault();hideDetail()});
  el.append(dialog)
 }
 dialog.innerHTML=text+btn('hideItem',dialog.dataset.resume==='1'?'Вернуться в бой':'Закрыть','gold cta');
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0
}
function hideDetail(){
 const dialog=el.querySelector('#detailBox');if(!dialog)return false;
 dialog.close();dialog.remove();
 if(dialog.dataset.resume==='1'&&game?.phase==='pause')action('resume');
 return true
}
function buildStats(p,open=false){
 const stats=heroTotals(p);
 let rows=coursesFor(p.h).map(([k,label,,unit,,,accent])=>{
  const value=stats[k]??attr(p,k);
  return '<div class="row"><span>'+label+'</span>'+tone(value<0?'ouch':accent,(k==='hp'?numText(value):plus(value))+unit)+'</div>'
 }).join('');
 const w=p.ws[0];
 if(w)for(const [label,value,unit] of [['Атака оружия',attackPower(p,w),''],['Интервал',1000*attackPeriod(p,arsenal(p.h)[w.g].delay),' мс'],['Скорость бега',moveSpeed(p),' ед./с'],['Поглощение',flatGuard(p),''],['Урон механизмов',devicePoints(p),''],['Заряды уклонения',p.charges?.evade||0,' / 20']]){
  rows+='<div class="row"><span>'+label+'</span>'+tone(value<0?'ouch':'xp',numText(value)+unit)+'</div>'
 }
 for(let s=0;s<5;s++)if(elementalPower(p,s)>0)
  rows+='<div class="row"><span>Сила · '+schools[s][0]+'</span>'+tone(schools[s][2],'+'+elementalPower(p,s))+'</div>';
 const fields=soloEngineer(p)&&p.fields?.length?'<p>'+p.fields.map(s=>fieldTraits[s][1]).join(' + ')+
  ' · +2 здоровья/с внутри каждого.'+(p.fields.length===2?'<br>'+fieldCombos[fieldKey(p)].join(' · ')+
  (fieldKey(p)===1?' Сейчас +'+gasHeal(p)+' здоровья.':'')+' Раз в 9 с в пересечении.':'')+'</p>':'';
 return '<details class="panel buildStats"'+(open?' open':'')+'><summary>Характеристики героя · Ур. '+p.lv+'</summary>'+fields+'<div class="grid">'+rows+'</div><p>Интервал первого оружия учитывает активные бонусы. Предметы снимают до 25 мс, оставляя минимум 62 мс перед применением ускорений от мутаций и навыков.</p></details>'
}
function pauseScreen(){
 let p=game.ps[me];
 show('pause','<div class="modal"><h1>Пауза</h1><div class="row"><b>'+heroes[p.h][0]+' · Ур. '+p.lv+'</b>'+money(p.coins)+'</div><p>'+difficulties[game.difficulty].name+' · '+worlds[game.world][0]+' · '+(game.mode===2?'∞ '+clockText(game.t)+(huntClock(game)?' · Волна '+fieldWave(game):' · Угроза '+game.d):'Волна '+game.wave)+' · '+p.kills+' побеждено</p>'+btn('resume','Продолжить','gold cta')+(!net&&game.mode===2?btn('saveExit','Сохранить и выйти','routeSave'):'')+sparkSummary(p)+bondSummary(p)+btn('fieldOpen',game.mode===2?'Враги и порталы ›':'Враги и волны ›','',2)+btn('inspect','Облик и снаряжение')+talentsPanel(p)+activeRules(p)+buildStats(p)+btn('guide','Цвета и эффекты')+btn('settings','Настройки')+btn('exit','Завершить забег')+'<section class="pauseItems"><h2>Предметы</h2>'+collection(p,true,true)+'</section>'+'</div>','overlay');
 if(pendingWeapon>=0){const i=pendingWeapon;pendingWeapon=-1;showDetail('weapon',i,true)}
}
function dockLine(p){
 const main=batterySize(p),heavy=heavyCount(p),temp=p.it.sentry;
 return '<div class="dockLine">'+img(talentPins[3][0])+'<div><b>Батарея · '+main+' '+(main===1?'обычная':main<5?'обычные':'обычных')+
  (heavy?' + '+heavy+' тяжёлые':'')+(temp?' + '+temp+' на 7 с':'')+'</b>'+
  '<small>Авто каждые 3 с · '+(capstone(p,2)?'Шагающие опоры':'Дальность +'+(8*talent(p,2)))+
  (capstone(p,1)?' · Гарпун':'')+'</small></div></div>'
}
function deviceNote(p,w){
 const n=attackPower(p,w);
 const row=(name,fixed,heavy=false)=>'<p>'+name+' · '+numText(n*mountPower(fixed,false,heavy,p))+
  ' урона · дальность '+numText(deviceReach(p,w,fixed,false,heavy))+'</p>';
 return row('Мобильная',false)+row('Опора',true)+(heavyCount(p)?row('Тяжёлая',true,true):'')
}
function shop(p,keep){
 let w=p.ws[inventory],title='Магазин';
 let h='<div class="row"><h1>'+title+'</h1>'+money(p.coins)+'<div class="row"><button class="square" data-go="guide" data-n="" aria-label="Цвета и эффекты">?</button>'+btn('pauseShop','☰','square')+'</div>'+'</div><p>'+(game.mode===2?'Портал '+game.wave:'Волна '+game.wave+' пройдена')+' · '+tone('heal','Здоровье '+Math.ceil(p.hp)+' / '+maxhp(p))+'</p>';
 if(p.ready){show('shop','<div class="modal"><h2>Ждём напарника</h2>'+btn('ready','Вернуться в магазин')+'</div>','overlay');return}
 if(storeWave!==game.wave){storeWave=game.wave;storePage=0;mutationPreview=-1;sealTier=-1}
 if(storePage===1)return labPage(p,keep);
 if(storePage===2&&(hasShelf(p)||hasRule(game,'command')))return artifactShelf(p,keep);
 h+=storeTabs(p,0)+waveReceipt(p)+sparkSummary(p,true)+shopForecast(p)+storeTools(p);
 if(p.it.vault)h+='<p class="interest">Золотой краб · в начале волны +'+money(interest(p))+'</p>';
 if(p.it.locker)h+='<p class="interest">Копировальная лапа готова · ищи ×2</p>';
 h+='<div class="label">'+armLabel(p.h)+' · '+p.ws.length+' / '+p.slots+'</div><div class="wrap racks">'+p.ws.map((a,i)=>armButton('selectGun',p.h,a,i,i===inventory)).join('')+'</div>';
 if(w){
  const fusion=w.r<maxRank&&p.ws.some(b=>b!==w&&b.g===w.g&&b.r===w.r);
  const next=w.r===maxRank?' · МАКС.':fusion?' → '+tierChip(w.r+1)+(p.it.tongs?' +'+money(8*p.it.tongs):''):'';
  h+='<div class="panel fuse">'+arsenal(p.h)[w.g].name+' · '+tierChip(w.r)+next+'<p>'+tint(armDamage(arsenal(p.h)[w.g],attackPower(p,w,false))+' · '+(w.r===maxRank?'Снова выпадет только после продажи':arsenal(p.h)[w.g].desc))+'</p>'+'<div class="bar">'+btn('main',p.h===3?'Первой':'В лапы','',inventory,inventory===0)+btn('merge','Слияние',fusion?'gold':'',inventory,!fusion)+btn('sell','Продать +'+Math.ceil(gunCost(w.g,w.r)*.6),'',inventory,p.ws.length===1)+'</div></div>'
 }
 if(p.h===3)h+=dockLine(p);
 if(specialRack(p.h))h+='<div class="rackNote">'+rackNote(p.h,p.mount)+'</div>';
 h+='<div class="bar">'+btn('style',mountNames(p.h)[p.mount]+' ↻')+(p.slots<8?btn('slot','+ Слот '+money(slotsCost(p)),'',0,p.coins<slotsCost(p)):'')+btn('roll',rollCost(p)?'Обновить '+money(rollCost(p)):'Бесплатно ↻','',0,p.coins<rollCost(p))+'</div><div class="stack">';
 p.shop.forEach((a,i)=>{
  if(!a||a.g!==undefined&&mastered(p,a.g))return;
  const isGun=a.g!==undefined,full=p.ws.length>=p.slots,match=isGun&&p.ws.some(w=>w.g===a.g&&w.r===a.r&&w.r<maxRank);
  const r=isGun?a.r:items[a.key][5];
  let text;
  if(isGun){
   const gun=arsenal(p.h)[a.g],damage=armDamage(gun,attackPower(p,a,false));
   const hint=match?(full?'Слияние сразу → '+rankLabel(r+1):'Есть пара'):full?'Нужен слот':gun.desc;
   text=thumb(armArt(p.h,a.g),r)+'<div><b>'+gun.name+'</b><p>'+tint(damage)+' · '+(match?tone('money',hint):tint(hint))+'</p>'+planWeapon(p,a.g)+'</div>'
  }else text=itemInfo(p.h,a.key,canCopy(p,a.key));
  h+=btn('buy',text+money(a.cost),'item '+tierCss(r),i,p.coins<a.cost||isGun&&full&&!match||a.key===26&&p.hp>=maxhp(p))
 });
 h+='</div>'+bondSummary(p)+btn('inspect','Облик и снаряжение','kitOpen')+talentsPanel(p)+buildStats(p,keep&&$('.buildStats')?.open)+'<div class="label">Предметы</div>'+collection(p)+'<div class="bottom">'+btn('ready',net?'ГОТОВ':game.mode===2?'НА АРЕНУ ►':'ВОЛНА '+(game.wave+1)+' ►','gold cta')+'</div>';
 show('shop',h,'shop',keep)
}
let personalTab=false;
function skillList(p){
 const h=p.h,accent=heroes[h][4];
 return '<div class="talentList" style="--classInk:'+accent+'">'+skillTrees[h].map(([name,help,effect],i)=>{
  const rank=talent(p,i),value=rank;
  const bars=talentColors.map((c,n)=>'<i style="--stripe:'+c+'" class="'+(n<rank?'earned':'')+'"></i>').join('');
  const valueLine='<em style="color:'+(value?talentColors[value-1]:accent)+'">'+effect(value)+'</em>';
  const card='<div class="tapPin">'+img(talentPins[h][i])+'<div>'+bars+'</div></div><div>'+
   '<div class="skillName"><b>'+name+'</b><small>'+rank+' / '+talentMax+'</small></div>'+
   '<p>'+help+'</p>'+valueLine+(h===3&&!hasCrewPilot(p)?'<p><b>'+pilotSkills[i]+'</b> · '+pilotHelp(p,i,rank||1)+'</p>':'')+finalTalent(h,i,rank)+'</div>';
  return '<div class="classCard info">'+card+'</div>'
 }).join('')+'</div>'
}
function selectUltimate(p){
 if(p.h!==3)return '';
 if(hasCrewPilot(p)){
  const [title,desc]=crewSkills[p.maneuver];
  return '<section class="pilotPanel"><small>'+img(armArt(3,crewIds[p.maneuver]))+' '+title+' · до конца забега</small><p>'+desc+'</p></section>'
 }
 const k=pilotChoice(p);
 return '<section class="pilotPanel"><small>УЛЬТА · '+pilotSkills[k]+'</small><div>'+pilotSkills.map((label,i)=>{
  const active=i===k,locked=i>0&&!talent(p,i);
  return btn('ultimate',img(talentPins[3][i])+(locked?'Откр. '+numerals[0]:['Разгон','Гарпуны','Купол'][i]),active?'pilotOn':'',i,locked||active)
 }).join('')+'</div><p>'+pilotHelp(p,k)+'</p></section>'
}
function talentsPanel(p){
 const points=p.talents.reduce((a,b)=>a+b,0);
 return selectUltimate(p)+'<details class="panel talentSummary"><summary>'+heroes[p.h][1]+' · Таланты '+points+' / '+(talentMax*p.talents.length)+'</summary>'+skillList(p)+'</details>'
}
function classHelp(preview=1,stay=false){
 const q=hero(config(),0),a=heroes[q.h];q.solo=setupType==='solo'||setupType==='heroes';
 let extra=q.h===3?'<p>Каждые 3 с установки перестраиваются вокруг героя. Повторяют устройства по порядку, начиная с первого слота. Первая опора наносит 50% урона с 85% дальности. На IV ранге «Батареи» добавляются две тяжёлые с дальностью 102%. В одиночном режиме опоры делят мощность реактора. От неё зависит и прибавка за попадание. Если залп разделён на несколько снарядов, они делят бонус между собой. Урон опор смотри в карточке устройства.</p><p>В одиночной игре в ветке «Жар» открываются пять приёмов. Выбирай перед стартом, с любым оружием. Каждые пять рангов «Жара» усиливают приём, до пяти раз. В кооперативе приёмы зависят от талантов забега.</p>':
  q.h===2?'<p>В лапах основное оружие. Остальные бьют сами, когда враг в зоне удара. Меняй стойку между волнами.</p><p>«Землетрясение» бьёт по площади и стягивает к тебе рядовых врагов в радиусе 245. Пока ты неуязвим, они преследуют тебя и оставляют напарника в покое. Боссы, стражи и тени сопротивляются.</p><p>'+dojoStances.map((a,i)=>a+' · '+stanceNotes[i]).join('<br>')+'</p>':'';
 show('classHelp',top(a[1],'closeClass')+'<div class="panel bio"><div class="row"><h2 style="color:'+a[4]+'">'+a[0]+'</h2><b>'+a[2]+' · '+a[8]+' с</b></div><p>'+heroText(a)+'</p>'+extra+'</div>'+
  '<div class="label">Таланты класса</div><p>В бою открой «Усилить» → «'+a[1]+'». Один ранг стоит одно очко уровня.</p>'+
  '<div class="bar rankPreview" aria-label="Предпросмотр ранга">'+talentColors.map((col,j)=>btn('previewRank','Ранг '+numerals[j],preview===j+1?'on':'',j+1)).join('')+'</div>'+
  skillList({...q,talents:[preview,preview,preview]})+'<div class="bottom">'+btn('closeClass','Назад','gold cta')+'</div>','classHelp',stay)
}
function levelScreen(p){
 if(game.learner!=null&&game.learner!==p.id)return show('upgrade','<div class="modal center"><h2>Выбор усиления</h2><p>Напарник тратит очки. Бой продолжится после его выбора.</p></div>','overlay level');
 const choices=p.choices.map(n=>{
  if(n<items.length)return btn('choose',itemInfo(p.h,n)+'<span class="buy">Взять</span>','item '+tierCss(items[n][5]),n);
  const j=n-items.length,[,label,,unit,sprite,desc,color]=coursesFor(p.h)[j],r=p.grades[n];
  const card=thumb(itemSprites[sprite],r)+'<div><b>'+tone(color,label)+'</b><p>'+tint(desc)+'</p></div><strong>'+plus(gainAt(p,j,r))+unit+'</strong>';
  return btn('choose',card,'item stat '+tierCss(r),n)
 }).join('');
 const reroll=btn('reroll','Другой выбор '+money(respecPrice(p)),'',0,p.coins<respecPrice(p));
 const content=choices?'<div class="row"><span>Выбери одно улучшение</span>'+money(p.coins)+btn('guide','Цвета','levelGuide')+'</div>'+choices+reroll:'<p class="center">Напарник выбирает улучшение</p>';
 const h=p.h;
 const tabs='<div class="bar growthTabs">'+btn('growthTab','Общие',personalTab?'':'on',0)+
   btn('growthTab',img(talentPins[h][0])+heroes[h][1],personalTab?'on':'',1)+'</div>';
 const mode=personalTab?talentMap(p):content;
 show('upgrade','<div class="modal"><h1>Уровень '+p.lv+'</h1><p class="center">Доступно '+pointText(p.spare)+'</p>'+tabs+mode+collection(p,false)+btn('later','Отложить','flat')+'</div>','overlay level');
 if(personalTab)openAtlas(true)
}
function syncUI(force=false){
 if(!game)return;
 let p=game.ps[me],phase=game.phase;
 let key=phase+':'+p.ready+':'+(phase==='play'?0:p.spare)+':'+game.wave+':'+game.oaths;
 if(phase==='play'&&screenName==='play'&&lastPhase===key)return;
 if(!force&&key===lastPhase)return;
 let keep=screenName==='shop'&&phase==='shop';lastPhase=key;
 if(phase!=='upgrade'){personalTab=false;lesson=-1}
 if(phase==='play'){show('play','');bind='';return}
 if(phase==='pause'){pauseScreen();return}
 if(phase==='shop'){
  const arrive=screenName==='play'&&!p.ready;
  if(!keep)inventory=-1;
  bankProgress(p);checkpoint();shop(p,keep);
  if(arrive)el.classList.add('shopArrival');
  return
 }
 if(phase==='upgrade'){
  if((screenName==='play'||screenName==='shop')&&p.h===3&&p.talents.some(r=>r<talentMax)){
   personalTab=true;atlasCompact=false;atlasCamera=null
  }
  return levelScreen(p)
 }
 if(phase==='lost'||phase==='won'){
  bankProgress(p);rememberItem();if(!net)forget(game.mode);
  let won=phase==='won',num=game.wave-(won?0:1);if(game.mode===2){cfg.best=Math.max(num,cfg.best);cfg.records[game.difficulty]=Math.max(num,cfg.records[game.difficulty]);persist()}
  show(phase,'<div class="modal center"><h1>'+(won?'Победа!':'Забег окончен')+'</h1><h3>'+difficulties[game.difficulty].name+' · '+worlds[game.world][0]+'</h3><p>'+(game.mode===2?'Время · '+clockText(game.t)+'<br>Пройдено порталов · ':'Пройдено волн · ')+num+'<br>Побеждено врагов · '+p.kills+'<br>Уровень · '+p.lv+'</p>'+sparkSummary(p)+(net?'':btn('paths','Развитие · '+costArt(account.sparks),'',0))+collection(p)+(won&&game.mode===1?btn('extend','Продолжить без лимита','gold'):'')+(net?'':btn('retry','Ещё раз','gold'))+btn('home','Главное меню')+'</div>','overlay')
 }
}
const waitClock=(t,until)=>clockText(Math.max(0,Math.ceil(until-t-1e-7))).replace(/^0/,'');
function encounterStrip(g){
 const clock=huntClock(g),panel=$('#encounters');
 if(!clock){
  if(!panel.hidden){panel.hidden=true;hud.classList.remove('scheduled')}
  return
 }
 panel.hidden=false;hud.classList.add('scheduled');
 const gate=g.route.portal,t=g.t;
 function set(id,icon,name,note,color,live){
  const el=$(id),key=name+note+color;
  if(el.dataset.signal===key)return;
  el.dataset.signal=key;el.classList.toggle('live',!!live);el.style.setProperty('--tone',color);
  el.innerHTML=img(icon)+'<div><b>'+name+'</b><span>'+note+'</span></div>'
 }
 if(!gate)set('#gateSignal',arches[0][0],'Портал','через '+waitClock(t,g.route.next),'#d4adff');
 else if(gate.state===0)set('#gateSignal',arches[0][0],'К порталу',waitClock(t,gate.until),gate.until-t<=6?'#ff9773':'#edc2ff',true);
 else if(gate.state===1)set('#gateSignal',arches[1][0],'Страж','в бою','#ffa377',true);
 else set('#gateSignal',arches[2][0],'Магазин','открыт','#70ffbe',true);
 if(clock.chests.length)set('#huntSignal',trophyBox,'Сундук','забери','#ffdf83',true);
 else if(clock.lair)set('#huntSignal',hoardCrown,'Хранитель','найди','#ffcf63',true);
 else if(g.en.some(e=>e.hoarder&&e.hp>0))set('#huntSignal',hoardCrown,'Хранитель','в бою','#ffa66f',true);
 else set('#huntSignal',hoardCrown,'Охота','через '+waitClock(t,clock.huntAt),'#ffd784')
}
function routeHint(g,p){
 const gate=g.route?.portal,c=huntClock(g);
 if(c){
  if(canEnterGate(g,p))return '';
  if(gate?.state===1&&g.t-gate.called<2.8)return 'Победи стража\nМагазин откроется сразу';
  if(g.t-c.opened<2.4)return '+2 мутагена · +'+(c.prize===-1?55:25)+' монет';
  if(c.chests.length&&g.t-c.chests[c.chests.length-1].at<3)return 'Хранитель пал! Подойди к сундуку';
  if(g.t-c.woke<2.4)return 'Хранитель проснулся!';
  if(g.t-c.spotted<3.5)return 'Золотая корона указывает на хранителя\nПобеди его и забери сундук';
  if(g.t-c.missed<2.5)return 'Портал погас. Следующий через две волны';
  if(g.t<3.2)return 'Доживи до первого портала\nВолны идут без остановки боя';
  if(!gate)return ''
 }
 if(!gate)return g.route&&g.time<2.7?'Следующий портал через '+Math.ceil(Math.max(0,g.route.next-g.t))+' с':'';
 if(gate.state===0&&g.t-gate.born<3.8)return 'Иди к порталу по стрелке\nПобеди стража, чтобы открыть магазин';
 if(gate.state===1&&g.t-gate.called<2.4)return 'Страж приближается!';
 if(gate.state===2&&!canEnterGate(g,p)&&g.t-gate.won<4.5)return 'Страж побеждён!\nВернись к порталу';
 return ''
}
function hudUpdate(){
 let p=game.ps[me],h=heroes[p.h],id=p.h+'-'+p.skin+'-'+(hasCrewPilot(p)?'crew'+p.maneuver:p.h===3?pilotChoice(p):0)+'-'+p.ws.map(w=>w.g+':'+w.r).join(',')+'-'+p.slots+'-'+game.wave+'-'+game.d;
 if(bind!==id){
  bind=id;$('#avatar').innerHTML=img(Wardrobe.portrait(p.h,p.skin));$('#belt').innerHTML=Array.from({length:p.slots},(_,i)=>p.ws[i]?'<button aria-label="'+arsenal(p.h)[p.ws[i].g].name+'" data-go="seeWeapon" data-n="'+i+'" class="'+tierCss(p.ws[i].r)+'">'+img(armArt(p.h,p.ws[i].g))+tierCorner(p.ws[i].r)+'</button>':'<div></div>').join('');
  $('#round').textContent=huntClock(game)?'∞ · ВОЛНА '+fieldWave(game):game.mode===2?'УГРОЗА '+game.d:'ВОЛНА '+game.wave+'/'+([20,40,'∞'][game.mode]);const sk=$('#skill'),pilot=p.h===3;
  sk.innerHTML=(hasCrewPilot(p)?img(armArt(3,crewIds[p.maneuver])):pilot?img(talentPins[3][pilotChoice(p)]):moons[p.h])+'<span></span>';
  sk.setAttribute('aria-label',hasCrewPilot(p)?crewSkills[p.maneuver][0]:pilot?pilotSkills[pilotChoice(p)]:h[2])
 }
 $('#hp').style.width=100*p.hp/maxhp(p)+'%';$('#hpNum').textContent=Math.ceil(p.hp)+'/'+maxhp(p);
 $('#xp i').style.width=Math.min(100,p.xp*100/need(p))+'%';
 const cash=$('#wallet'),balance=numText(p.coins)+'/'+p.mutagen;
 if(cash.dataset.n!==balance){cash.innerHTML=money(p.coins)+serum(p.mutagen);cash.dataset.n=balance}
 gatherHud(game.collection);
 encounterStrip(game);
 $('#portalEnter').hidden=!canEnterGate(game,p);
 $('#timer').classList.toggle('longTime',game.mode===2&&game.t>=6000);
 let left=Math.max(0,Math.ceil(game.dur-game.time));$('#timer').textContent=game.mode===2?clockText(game.t):game.collection?(game.collection.flying?'СБОР':Math.max(1,Math.ceil(collectSeconds-game.collection.elapsed))+' с'):left?'00:'+String(left).padStart(2,'0'):'БОСС';
 let boss=game.en.reduce((a,e)=>e.boss&&e.hp>0&&(!a||dist(p,e)<dist(p,a))?e:a,null)||game.en.find(e=>e.hp>0&&(e.warden||e.copy!==undefined||e.chief));$('#boss').hidden=!boss;
 hudExtras(p,boss);
 if(boss){
  const hp=boss.hp*100/boss.max,bar=$('#boss i');
  bar.style.width=hp+'%';
  bar.style.background=boss.ward>0?'linear-gradient(to right,#2989ad '+(5000/hp)+'%,#c23965 0)':'';
  $('#boss b').textContent=boss.hoarder?'ХРАНИТЕЛЬ СУНДУКА':boss.keeper?'СТРАЖ ПОРТАЛА':boss.chief?'ВОЖАК':boss.warden?'СТРАЖ':boss.copy!==undefined?'ДВОЙНИК':(boss.ward>0?'ЩИТ '+Math.ceil(boss.ward)+' с · ':boss.fury?'⚡ ':'')+worlds[boss.biome??game.world][2]}
 $('#skill span').textContent=p.cd>0?Math.ceil(p.cd):'';$('#skill').firstElementChild.style.opacity=p.cd>0?.28:1;
 $('#hint').textContent=game.collection?'':p.hp<=0?'Напарник может продолжить':game.mode!==2&&game.time<1.9?difficulties[game.difficulty].name+' · Волна '+game.wave+'\n'+formations[game.formation][0]:
 scorched(game,p)?(p.heat>=overheatAt?'Перегрев! Уклонение не спасёт':p.heat>0?'До перегрева '+seconds(Math.ceil((overheatAt-p.heat)*10)/10):'Огонь блокирует лечение!')+'\nВыйди из круга':
 !game.difficulty&&p.heat>0?'Луч элиты!\nШагни в сторону от линии':
 game.wave===rangedWave&&game.shells.some(z=>z.t>0&&!z.hot&&onRail(p,z))?'Шагни в сторону от линии!':
 game.wave===eliteWave&&game.shells.some(z=>z.t>0&&z.hot&&dist(z,p)<z.r)?'Элитный миномётчик!\nВыйди из красного круга!':
 game.mode===2?routeHint(game,p):
 game.wave===1&&game.time<5&&p.motion<.1?($('#desktop')&&matchMedia('(pointer:fine)').matches?'Двигайся на WASD или стрелками':'Веди пальцем по арене')+'\nНа ходу атаки идут вперёд':
 game.wave===5&&game.bossIn&&game.time<4?'В этой волне босс стреляет':
 game.wave===rangedWave&&game.time<4?'Появятся стрелки!\nУбей стрелка, чтобы погасить выстрел':''
}
function coop(){
 if(nativeApp)return show('coop','<div class="modal"><h1>Кооператив</h1><p>Два телефона с одинаковой версией игры в одной доверенной сети Wi-Fi. Компьютер не нужен. Комната действует, пока открыта игра.</p>'+btn('host','Создать комнату','gold')+btn('join','Войти по коду')+btn('home','Назад')+'</div>','overlay');
 show('coop','<div class="modal"><h1>Кооператив</h1>'+(location.protocol.startsWith('http')?'<p>Открой игру на двух телефонах по одному адресу. Первый игрок создаёт комнату, второй вводит код. Вы управляете разными героями на общей арене.</p>'+btn('host','Создать комнату','gold')+btn('join','Войти по коду'):'<p>Для двух телефонов нужен общий сервер из комплекта игры. Запусти «Pew-Paws-LAN.cmd» на компьютере и открой показанный адрес в браузерах обоих телефонов в той же Wi-Fi сети.</p>')+btn('home','Назад')+'</div>','overlay')
}
