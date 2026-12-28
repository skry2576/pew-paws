// Only this packaged document receives the Android message port.
const nativeApp=location.origin==='https://appassets.androidplatform.net';
let channel=null,version='',autoUpdate=true;
function tell(msg){if(channel)channel.postMessage(msg)}
const controls=new Set(['ready','pause','resume','extend','skill','slot','roll','merge','main','style','buy','sell','choose']);
function validChoice(q){
 return q&&['h','g','mount','mode','world'].every((k,i)=>Number.isInteger(q[k])&&q[k]>=0&&q[k]<[5,10,3,3,4][i])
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
  state.shots=game.shots.map(({x,y,a,g,enemy})=>({x,y,a,g,enemy}));
  if(game.phase!=='play'){state.en=[];state.loot=[];state.pets=[];state.shots=[];state.fx=[];}
  tell('packet '+JSON.stringify({state,rev:s.rev},(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v))
 }else{
  tell('packet '+JSON.stringify({joy:input(),actions:s.pending.splice(0,10)}))
 }
}
// The guest never sends HTML, filenames or executable code. Reject unexpected text in a snapshot.
function validState(g){
 if(!g||!Array.isArray(g.ps)||g.ps.length!==2||!['play','shop','pause','upgrade','won','lost'].includes(g.phase))return false;
 for(const p of g.ps)if(!heroes[p.h]||!Number.isInteger(p.slots)||p.slots<2||p.slots>8||!Array.isArray(p.ws)||p.ws.length>8||
   !Array.isArray(p.choices)||!Array.isArray(p.shop)||p.shop.length>12||!p.it||
   !Number.isInteger(p.it.drone)||p.it.drone<0||p.it.drone>3||!Number.isInteger(p.it.orbit)||p.it.orbit<0||p.it.orbit>5)return false;
 return Array.isArray(g.pools)&&g.pools.length<=8&&Array.isArray(g.en)&&g.en.length<150&&Array.isArray(g.shots)&&g.shots.length<500&&Array.isArray(g.fx)&&g.fx.length<=165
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
   if(Array.isArray(a)&&controls.has(a[0])&&Number.isInteger(a[1])&&a[1]>=0&&a[1]<items.length){
    game.action(1,a[0],a[1]);s.rev++;syncUI()
   }
  }
 }else{
  let g=m.state;if(!validState(g))throw Error();
  if(game&&game.wave===g.wave&&game.phase==='play'&&g.phase==='play'){
   g.fx=game.fx.filter(f=>g.t-f.t<.75).concat(g.fx);
   s.interp=new Map();s.frame=performance.now();
   game.ps.forEach(p=>s.interp.set('p'+p.id,[p.x,p.y]));game.en.forEach(e=>s.interp.set(e.id,[e.x,e.y]))
  }else s.interp=null;
  game=g;syncUI(s.ack!==m.rev&&g.phase==='shop');s.ack=m.rev
 }
}
function nativeEvent(text){
 if(typeof text!=='string')return;
 const [kind,a,b]=text.split(' ',3);
 if(kind==='version'){
  version=a;autoUpdate=b==='true';if(screenName==='settings')settings();return
 }
 if(kind==='pause'){if(game?.phase==='play')action('pause');return}
 if(kind==='back'){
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
 if(kind==='disconnected'){home();toast('Связь прервана. Проверь Wi-Fi, адрес и код комнаты.')}
}
if(nativeApp)window.addEventListener('message',e=>{
 if(channel||e.data!=='pew-paws'||e.ports.length!==1)return;
 channel=e.ports[0];channel.onmessage=msg=>nativeEvent(msg.data);tell('init');tell('menu')
});
