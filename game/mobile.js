// Only this packaged document receives the Android message port.
const nativeApp=location.origin==='https://appassets.androidplatform.net';
let channel=null,version='',availableVersion='',autoUpdate=true;
function updateMenuVersion(){
 const button=$('#appUpdate');
 if(!button)return;
 button.textContent=availableVersion?'Обновить · '+availableVersion:version?'v'+version+' · Проверить':'Проверить обновления';
 button.dataset.go=availableVersion?'install':'check';
 button.classList.toggle('newRelease',!!availableVersion)
}
function tell(msg){if(channel)channel.postMessage(msg)}
const controls=new Set(netActions);
function validChoice(q){
 return q&&extraOptions(q)&&['h','g','mount','mode','world'].every((k,i)=>Number.isInteger(q[k])&&q[k]>=0&&q[k]<[5,armCount,3,3,4][i])
}
function startWifi(){
 let host=setupType==='host',ip=$('#wifi-ip')?.value.trim(),pin=$('#code')?.value.trim();
 if(!host&&(!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)||!/^\d{6}$/.test(pin)))return toast('Нужны адрес и шесть цифр с первого экрана');
 if(!channel)return toast('Не удалось подключить модуль Wi-Fi. Перезапусти приложение.');
 closeNet();lastPhase='';lastEffect=0;bind='';acc=0;me=host?0:1;
 net={wifi:true,host,remote:{},pending:[],rev:0,ack:0,since:0,connected:false};
 show('waiting','<div class="modal center"><h2>Подключение по Wi-Fi…</h2>'+btn('home','Отмена')+'</div>','overlay');
 tell(host?'host':'join '+ip+' '+pin)
}
function wifiAction(act,n){
 if(!controls.has(act))return;
 if(net.host){game.action(0,act,n);syncUI(true);net.rev++}
 else{net.pending.push([act,n]);sendWifi()}
}
function sendWifi(){
 let s=net;if(!s?.connected)return;
 if(s.host){
  if(!game)return;
  let {blasts,echoes,...state}=game;
  state.fx=game.fx.filter(f=>f.id>s.since);s.since=game.fxid;
  state.ps=game.ps.map(visiblePlayer);
  state.shots=game.shots.map(visibleShot);
  state.en=game.en.map(visibleEnemy);
  if(game.phase!=='play'){state.en=[];state.loot=[];state.pets=[];state.shots=[];state.traps=[];state.pools=[];state.fx=[];}
  tell('packet '+JSON.stringify({state,rev:s.rev},(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v))
 }else{
  tell('packet '+JSON.stringify({joy:input(),actions:s.pending.splice(0,10)}))
 }
}
// The guest never sends HTML, filenames or executable code. Reject unexpected text in a snapshot.
function validState(g){
 const index=(n,limit)=>Number.isInteger(n)&&n>=0&&n<limit;
 const array=(a,limit)=>Array.isArray(a)&&a.length<=limit;
 const position=o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.y);
 const gun=w=>w&&index(w.g,armCount)&&index(w.r,maxRank+1);
 const distinct=(a,n)=>array(a,n)&&new Set(a).size===a.length;
 const mutation=i=>index(i,mutations.length);
 if(!g||!validDifficulty(g.difficulty)||!index(g.formation,formations.length)||
   !array(g.shells,6)||!g.shells.every(s=>position(s)&&Number.isFinite(s.ox)&&Number.isFinite(s.oy)&&
     (s.line===undefined||Number.isFinite(s.line)&&Number.isFinite(s.gap)&&s.gap>=120&&s.gap<=240)&&Number.isFinite(s.r)&&Number.isFinite(s.span)&&s.r>0&&s.r<=96&&s.span>=.8&&s.span<=2&&Number.isFinite(s.t)&&s.t<=s.span&&typeof s.hot==='boolean'&&typeof s.beam==='boolean'&&
     (!s.beam||!s.hot&&!g.difficulty&&(g.d||g.wave)>=eliteWave)&&s.t>=-emberLife(s))||
   !index(g.wave,1e10)||g.wave===0||!index(g.mode,3)||g.rules!==ruleBits(g.rules)||!index(g.oaths,4)||!index(g.oathWave,g.wave+1)||
   !array(g.evolution,4)||g.evolution.length!==4||!g.evolution.every(x=>index(x,13))||
   !array(g.hazardsAt,36)||!g.hazardsAt.every(b=>position(b)&&Number.isFinite(b.r)&&Number.isFinite(b.t))||
   g.lab&&(!position(g.lab)||typeof g.lab.open!=='boolean')||
   g.learner!=null&&!index(g.learner,2)||g.symbol!==-1&&!index(g.symbol,symbols.length))return false;
 const c=g.collection;
 if(c!=null&&(!['play','pause'].includes(g.phase)||!Number.isFinite(c.elapsed)||c.elapsed<0||c.elapsed>collectSeconds+reelSeconds+.1||
   typeof c.flying!=='boolean'||c.flying&&typeof c.hadLoot!=='boolean'))return false;
 const found=f=>{
  if(f==null)return true;
  if(!index(f.k,9)||!index(f.r,tiers.length))return false;
  return index(f.i,[boosts.length,items.length,tiers.length,mutations.length,training.length,4,37,3,items.length][f.k])
 };
 if(!g||!index(g.world,worlds.length)||!Array.isArray(g.ps)||g.ps.length!==2||
   !['play','shop','pause','upgrade','won','lost'].includes(g.phase))return false;
 for(const p of g.ps){
  if(p.heat!==undefined&&(!Number.isFinite(p.heat)||p.heat<0||p.heat>(g.difficulty?fireDuration:beamDuration)))return false;
  if(!validCard(p)||!validBook(p.book)||p.book.waves>g.wave||p.book.diff!==g.difficulty||
   !smallInt(p.kills,1e10)||p.book.drops>p.kills||typeof p.oneLife!=='boolean'||p.oneLife!==hasRule(g,'death')||
   !distinct(p.usedSaves,rescueKeys.length)||!p.usedSaves.every(lastChance))return false;
  if(!extraOptions(p)||!index(p.skin,6)||!index(p.id,2)||g.ps[p.id]!==p||
    !array(p.boosts,boosts.length)||p.boosts.length!==boosts.length||!p.boosts.every(n=>Number.isFinite(n)&&n>=0&&n<=16)||
    !array(p.seals,tiers.length)||p.seals.length!==tiers.length||!p.seals.every(n=>Number.isSafeInteger(n)&&n>=0)||
    !array(p.talents,3)||p.talents.length!==3||!p.talents.every(n=>index(n,talentMax+1))||
    !distinct(p.mutations,mutations.length)||!p.mutations.every(mutation)||
    !distinct(p.labMenu,labSlots(g))||!p.labMenu.every(i=>mutation(i)&&!p.mutations.includes(i))||!array(p.followers,3)||!p.followers.every(validGift)||
    !isVector(p.scrap,tiers.length,9)||!smallInt(p.mutagen,1e12)||!smallInt(p.mutagenWave,1e12)||
    p.returned!=null&&(!Number.isFinite(p.returned.coins)||p.returned.coins<0||!Number.isFinite(p.returned.xp)||p.returned.xp<0||
     p.returned.built!==undefined&&(!array(p.returned.built,540)||!p.returned.built.every(r=>index(r,tiers.length))))||
    hasRule(g,'enigma')&&!index(p.surprise,4)||
    p.wearNow!==undefined&&!index(p.wearNow,actionCount+heroes.length*3)||
    !distinct(p.worn,actionCount)||!p.worn.every(i=>index(i,actionCount))||!found(p.found)||
    !index(p.spare,1e10)||!index(p.lv,1e10)||!Number.isFinite(p.coins)||!Number.isFinite(p.hp))return false;
  if(!position(p)||!index(p.h,heroes.length)||!index(p.mount,mounts.length)||!index(p.slots,9)||p.slots<2||
   !array(p.ws,p.slots)||!p.ws.length||!p.ws.every(w=>gun(w)&&canUseWeapon(p,w.g))||!p.it||!p.up||!p.mods||
   !items.every(([key,,,,cap])=>index(p.it[key],cap+1)))return false;
  if(!array(p.choices,5)||!p.choices.every(i=>index(i,actionCount)&&(i<items.length||index(p.grades?.[i],tiers.length)))||
    !array(p.shop,12)||!p.shop.every(a=>a===null||a&&Number.isFinite(a.cost)&&(a.g===undefined?index(a.key,items.length):gun(a)&&canUseWeapon(p,a.g))))return false
 }
 return array(g.pools,8)&&array(g.traps,96)&&g.traps.every(a=>position(a)&&index(a.k,3)&&
   (a.k!==2||Number.isFinite(a.tick)&&Number.isFinite(a.r)))&&
  array(g.en,swarmLimit+4)&&g.en.every(e=>position(e)&&index(e.kind,5)&&
   (e.role===undefined||index(e.role,species.length)&&e.role>0&&species[e.role][1]===e.kind)&&
   (e.trait===undefined||index(e.trait,traits.length)&&e.trait>0&&e.elite===true)&&
   (e.target==null||position(e.target)&&index(e.target.pattern,6)&&e.target.r>0&&e.target.r<=110&&
    e.target.span>=.8&&e.target.span<=1.5&&e.target.t>=0&&e.target.t<=e.target.span&&
    (![0,2].includes(e.target.pattern)||Number.isFinite(e.target.ax)&&Number.isFinite(e.target.ay)))&&
   (e.ward===undefined||e.boss===true&&Number.isFinite(e.ward)&&e.ward>=0&&e.ward<=wardTime)&&
   (e.dash===undefined||e.dash&&Number.isFinite(e.dash.a)&&Number.isFinite(e.dash.t)&&Number.isFinite(e.dash.length)&&e.dash.length>=0&&e.dash.length<=230)&&
   (e.biome===undefined||index(e.biome,4))&&(e.copy===undefined||index(e.copy,5)&&index(e.skin,6)&&index(e.gun,armCount)))&&
  array(g.pets,96)&&g.pets.every(o=>position(o)&&index(o.owner,2)&&index(o.k,6)&&(o.k!==5||index(o.i,g.ps[o.owner].followers.length))&&(o.g===undefined||index(o.g,armCount))&&
   (o.k!==0||o.g===undefined||index(o.r,maxRank+1)&&Number.isFinite(o.kick)&&typeof o.heavy==='boolean'&&Number.isFinite(o.stride)))&&
  array(g.loot,1800)&&g.loot.every(l=>position(l)&&Number.isFinite(l.age)&&(l.item===undefined||validGift(l.item))&&
   (l.boost===undefined||index(l.boost,boosts.length))&&
   (!c?.flying||index(l.home,2)&&Number.isFinite(l.ox)&&Number.isFinite(l.oy)&&Number.isFinite(l.bend)&&Number.isFinite(l.wait)&&l.wait>=0&&l.wait<.15))&&
  array(g.shots,450)&&g.shots.every(s=>position(s)&&(s.enemy===true||index(s.g,guns.length))&&
   (s.arm===undefined||index(s.arm,armCount)&&familyOf(s.arm)===s.g)&&
   (s.device===undefined||index(s.device,armCount)&&[0,1,3].includes(familyOf(s.device))))&&
  array(g.fx,165)&&g.fx.every(f=>position(f)&&Number.isFinite(f.t)&&Number.isFinite(f.r)&&Number.isFinite(f.b)&&
   (f.k!=='treasure'||index(f.b,items.length)&&index(f.r,tiers.length))&&
   (f.k!=='cut'||index(f.g,martial.length)&&(f.side===undefined||f.side===1||f.side===-1))&&
   (f.k!=='mutagen'||index(f.r,2))&&(f.k!=='ray'||Number.isFinite(f.size)))
}
function sanitize(k,v){
 if(k==='__proto__'||k==='prototype'||k==='constructor'||k==='toString'||k==='valueOf')throw Error();
 if(typeof v==='string'&&!/^[a-zA-Z0-9#]{0,16}$/.test(v))throw Error();
 if(typeof v==='number'&&(!Number.isFinite(v)||Math.abs(v)>1e12))throw Error();
 return v
}
function receiveWifi(payload){
 const s=net;if(!s?.wifi)return;
 const m=JSON.parse(payload,sanitize);
 if(s.host){
  if(!game){
   if(!validChoice(m.config))throw Error();
   game=new Game(config(),[config(),m.config]);syncUI(true);sendWifi();return
  }
  for(let axis of ['x','y'])s.remote[axis]=Number.isFinite(m.joy?.[axis])?clamp(m.joy[axis],-1,1):0;
  if(Array.isArray(m.actions))for(const a of m.actions.slice(0,10)){
   if(Array.isArray(a)&&controls.has(a[0])&&Number.isInteger(a[1])&&a[1]>=0&&a[1]<actionCount){
    game.action(1,a[0],a[1]);s.rev++;syncUI()
   }
  }
 }else{
  let g=m.state;if(!validState(g))throw Error();
  if(game&&game.wave===g.wave&&game.phase==='play'&&g.phase==='play'){
   g.fx=game.fx.filter(f=>g.t-f.t<.75).concat(g.fx).slice(-165);
   s.interp=new Map();s.frame=performance.now();
   game.ps.forEach(p=>s.interp.set('p'+p.id,[p.x,p.y]));game.en.forEach(e=>s.interp.set(e.id,[e.x,e.y]))
  }else s.interp=null;
  game=g;syncUI(s.ack!==m.rev&&(g.phase==='shop'||g.phase==='upgrade'));s.ack=m.rev
 }
}
function nativeEvent(text){
 if(typeof text!=='string')return;
 const [kind,a,b]=text.split(' ',3);
 if(kind==='version'){
  version=a;autoUpdate=b==='true';updateMenuVersion();if(screenName==='settings')settings();return
 }
 if(kind==='release'){
  availableVersion=/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(a)?a:'';
  updateMenuVersion();return
 }
 if(kind==='pause'){backgroundSave();return}
 if(kind==='back'){
  if(screenName==='flowPrefs')return rushFlowTap('flowBack',0);
  if(screenName==='guide')return returnFromGuide();
  if(specialBack())return;
  if(game?.phase==='play')action('pause');
  else if(game?.phase==='pause')action('resume');
  else if(!game)home();return
 }
 const s=net;if(!s?.wifi)return;
 if(kind==='room'&&/^[0-9.]+$/.test(a)&&/^[0-9]{6}$/.test(b)){
  show('waiting','<div class="modal center"><h2>Комната по Wi-Fi</h2><p>Адрес первого телефона</p><h2>'+a+'</h2><p>Код на один вход</p><h1 style="color:#ffdf59;font-size:10cqw">'+b+'</h1><p>На втором телефоне выбери «Войти по коду» и введи адрес и код. Оба устройства должны быть в одной доверенной сети.</p>'+btn('home','Отмена')+'</div>','overlay');return
 }
 if(kind==='connected'){
  s.connected=true;
  if(!s.host)tell('packet '+JSON.stringify({config:config()}));
  s.timer=setInterval(sendWifi,48);return
 }
 if(kind==='packet'){
  try{receiveWifi(text.slice(7));return}catch{home();toast('Несовместимые версии игры');return}
 }
 if(kind==='disconnected'){home();toast('Связь прервана. Проверь версии игры, Wi-Fi, адрес и код комнаты.')}
}
if(nativeApp)window.addEventListener('message',e=>{
 if(channel||e.data!=='pew-paws'||e.ports.length!==1)return;
 channel=e.ports[0];channel.onmessage=msg=>nativeEvent(msg.data);tell('init');tell(screenName==='home'?'menu':'away')
});
