// One pack, no network requests. Only the playing track is decoded.
const gameAudio=(()=>{
 const songs=/* MUSIC */[];
 // Timing and timbre for the game's original swept tones.
 // Group, minimum gap, start/end Hz, duration, peak, noise, attack.
 const palette={
  fire:   ['attack',.113,182, 55,.115,.16,.54,.002],
  cut:    ['attack',.122,261, 88,.146,.14,.68,.012],
  pulse:  ['attack',.128,357, 81,.138,.13,.12,.004],
  ray:    ['attack',.132,620,154,.137,.10,.11,.006],
  well:   ['attack',.168,171, 46,.219,.14,.20,.014],
  frost:  ['attack',.144,345,644,.179,.09,.31,.011],
  flame:  ['attack',.249,126, 58,.275,.107,.88,.029],
  plant:  ['aura',  .620,178, 63,.192,.14,.19,.008],
  harpoon:['attack',.235,307, 96,.174,.102,.17,.005],
  reel:   ['loot',  .680,285,551,.387,.097,.08,.037],
  ascend: ['level', .770,290,704,.345,.112,.02,.028],
  zap:    ['attack',.134,475,113,.108,.11,.38,.004],
  boom:   ['blast', .255,137, 44,.304,.20,.49,.008],
  ring:   ['aura',  .520,310,487,.171,.063,.05,.012],
  click:  ['ui',    .075,515,306,.078,.092,.05,.003],
  ouch:   ['hurt',  .400,244, 71,.213,.19,.26,.006],
  omen:   ['warn', 1.450,128,248,.30,.15,.17,.026],
  level:  ['level', .770,354,674,.27,.106,.01,.013],
  treasure:['loot', .480,460,611,.26,.107,.02,.009]
 };
 const priority=['hurt','warn','loot','level','ui','attack','blast','aura'];
 const ambient=g=>g==='attack'||g==='blast'||g==='aura';
 const pending=new Map(),after=new Map(),voices=new Set(),samples=new Map();
 let ac,master,fx,battle,score,track,requested=0,serial=0,loading=false;
 let pressure=0,count=0,previous=0,softUntil=0,variation=0,lastTrackGain=-1,lastBattleGain=1;
 function bus(to,volume=1){
  const b=ac.createGain();b.gain.value=volume;b.connect(to);return b
 }
 function smooth(gain,value,seconds=.025){
  const p=gain.gain,t=ac.currentTime;
  p.cancelScheduledValues(t);p.setTargetAtTime(value,t,seconds)
 }
 function start(){
  if(document.hidden||!cfg.sound){if(ac)levels();return}
  try{
   if(!ac){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    ac=new AC();
    const limiter=ac.createDynamicsCompressor();
    limiter.threshold.value=-10;limiter.ratio.value=10;limiter.knee.value=6;
    limiter.attack.value=.004;limiter.release.value=.18;limiter.connect(ac.destination);
    master=bus(limiter,.88);fx=bus(master);battle=bus(fx);score=bus(master,0);
    levels()
   }
   if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{})
  }catch{ac=null}
 }
 function levels(){
  if(!ac)return;
  smooth(master,cfg.sound&&!document.hidden ? .88:0,.01);
  smooth(fx,cfg.fxLevel*.01);
  music()
 }
 function sample(k,r){
  const id=k+(k==='treasure'?r:'');
  if(samples.has(id))return samples.get(id);
  let [,,from,to,d,amp,hiss,rise]=palette[k];
  if(k==='treasure'){to=[515,582,655,781][r];from=to*.73}
  const rate=24000,buffer=ac.createBuffer(1,Math.ceil(rate*d),rate),a=buffer.getChannelData(0);
  // Local noise must never advance gameplay's random sequence. Precompute the
  // short tail once, so a full arena costs no more oscillators than one gun.
  let seed=7,phase=0,noise=0;
  const filter=k==='boom'||k==='flame' ? .14:k==='cut' ? .48:.32;
  for(let i=0;i<a.length;i++){
   const t=i/rate,u=t/d;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   noise+=filter*(seed/2147483648-1-noise);
   const freq=from*(to/from)**Math.min(1,k==='treasure'?t/.053:u*1.4);
   phase+=6.2831853*freq/rate;
   const tone=Math.sin(phase)+.17*Math.sin(phase*2.01);
   const env=Math.min(1,t/rise)*Math.exp(-4.3*u)*Math.min(1,(d-t)*200);
   a[i]=amp*env*((1-hiss)*tone+2.2*hiss*noise)
  }
  samples.set(id,buffer);return buffer
 }
 function add(k,f,p){
  if(!ac||!cfg.sound||!cfg.fxLevel||document.hidden||ac.state!=='running')return;
  if(k==='ring'&&f){
   if(f.r===70&&f.c==='#6ffeff')k='level';
   else if(f.r<50)return
  }
  const spec=palette[k];if(!spec||k==='ouch'&&f&&f.b!==p.id)return;
  const group=spec[0],quiet=ambient(group);
  let gain=1;
  if(quiet&&p){
   const d2=(p.x-f.x)**2+(p.y-f.y)**2;
   if(d2>490000)return;
   gain=1/(1+d2/115600);count++
  }
  // Seven mounts may deploy on the same tick. Only one heavy latch
  // competes for the aura voice. Winning it does not raise the mix gain.
  const r=k==='treasure'?clamp(f?.r|0,0,3):0;
  const rank=r+gain+(k==='plant'?(f?.b?3:2):k==='ascend'||k==='harpoon'?1.2:0);
  if((pending.get(group)?.rank??-1)<rank)pending.set(group,{k,r,gain,rank})
 }
 function play(group,c,t){
  const quiet=ambient(group);
  // Leave room for alerts. Do not queue missed events for a later frame.
  if((after.get(group)??0)>t||voices.size>=(quiet?3:6))return;
  const src=ac.createBufferSource(),v=bus(quiet?battle:fx,c.gain);
  src.buffer=sample(c.k,c.r);
  if(quiet)src.playbackRate.value=[1,.955,1.028,.98,1.055][variation++%5];
  else if(group!=='ui')softUntil=Math.max(softUntil,t+.25);
  src.connect(v);voices.add(src);
  src.onended=()=>{voices.delete(src);src.disconnect();v.disconnect()};
  src.start(t);after.set(group,t+palette[c.k][1]*(quiet?1+pressure*.75:1))
 }
 function frame(){
  if(!ac)return;
  music();
  const t=ac.currentTime;
  pressure=Math.min(1,pressure*Math.exp((previous-t)*3)+count*.037);previous=t;count=0;
  if(pending.size&&cfg.sound&&cfg.fxLevel&&!document.hidden){
   for(const group of priority){
    const c=pending.get(group);if(c)play(group,c,t)
   }
  }
  pending.clear();
  const target=(softUntil>t ? .47:1)*(1-.43*pressure);
  if(Math.abs(lastBattleGain-target)>.015){
   smooth(battle,target,target<lastBattleGain ? .018:.12);lastBattleGain=target
  }
 }
 function retire(){
  if(!track)return;
  const {src,fade}=track;
  smooth(fade,0,.052);src.stop(ac.currentTime+.32);track=null
 }
 async function decode(id,ticket){
  loading=true;
  try{
   const data=atob(songs[id]),bytes=new Uint8Array(data.length);
   for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
   const buffer=await ac.decodeAudioData(bytes.buffer);
   if(ticket!==serial||id!==requested)return;
   const src=ac.createBufferSource(),fade=bus(score,0);
   src.buffer=buffer;src.loop=true;src.connect(fade);
   src.onended=()=>{src.disconnect();fade.disconnect()};
   src.start();smooth(fade,1,.15);track={src,fade}
  }catch{
   if(ticket===serial)toast('Не удалось воспроизвести музыку')
  }finally{
   loading=false;
   if(ticket!==serial&&requested)decode(requested,serial)
  }
 }
 function music(){
  const preview=screenName==='settings'&&cfg.track;
  const active=game&&game.phase!=='lost'&&game.phase!=='won';
  const next=cfg.sound&&cfg.musicLevel&&(preview||active)?cfg.track||game.world:0;
  if(requested!==next){
   requested=next;++serial;retire();
   if(next&&!loading)decode(next,serial)
  }
  const volume=(!preview&&game?.phase==='pause'?0:!preview&&game?.phase!=='play' ? .55:1)*cfg.musicLevel*.009;
  if(lastTrackGain!==volume){
   smooth(score,volume,volume ? .1:.022);lastTrackGain=volume
  }
 }
 function visibility(){
  if(!ac)return;
  pending.clear();levels();
  if(document.hidden){
   for(const src of voices)src.stop(ac.currentTime+.05);
   ac.suspend().catch(()=>{})
  }else if(cfg.sound)start()
 }
 return {start,add,frame,levels,visibility}
})();
function audioStart(){gameAudio.start()}
function sound(kind){gameAudio.add(kind)}
