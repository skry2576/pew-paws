// Shared fixed-step simulation. No DOM or external resources.
const swarmLimit=384,openingCount=28,hpScale=1.12;
function weapon(g,r=0){return {g,r,cd:0,a:0,k:0,n:0}}
function followMount(p,o,dt){
 const x=p.x+o.anchorX-o.x,y=p.y+o.anchorY-o.y,d=Math.hypot(x,y);
 const walk=Math.min(dt*(d>145?325:192),Math.max(0,d-11));
 o.walking=walk>0;
 if(walk>0){
  o.x+=x*walk/d;o.y+=y*walk/d;
  o.stride=((o.stride||0)+walk/34)%1
 }
}
function hero(config,id){
 const h=config.h,it=Object.fromEntries(items.map(t=>[t[0],0]));
 const looks=looksFor(config.looks),card=validCard(config.card)?config.card:trainingCard(profileOf(),h);
 return {id,h,looks,maneuver:h===3?(card.maneuver??0):undefined,core:card.core.slice(),perks:vector(card.perks,perkCount,rankLimit),fields:chosenFields(card.perks||[],card.fields),echo:card.echo.slice(),path:card.path.slice(),study:vector(card.study,10,2),minor:vector(card.minor,minorStats.length,45),style:card.style,skin:looks[h],boosts:boosts.map(()=>0),seals:tiers.map(()=>0),mutations:[],talents:[0,0,0],followers:[],worn:[],legacy:-1,it,up:{},mods:{},rerolls:0,x:id*55,y:0,dx:1,dy:0,face:1,walk:0,motion:0,mount:config.mount,hp:heroes[h][6],inv:0,cd:0,special:0,jump:0,slots:2,ws:[weapon(config.g)],coins:0,kills:0,lv:1,xp:0,heal:0,guard:0,spare:0,aura:1,ice:2,grenade:1,drone:0,choices:[],shop:[],roll:0,ready:false};
}
function hopHeight(p){
 if(p.flight>0)return 38*sin(p.flight*Math.PI/.8);
 return p.h===1&&p.special>0?Math.abs(sin(p.special*Math.PI*4))*22:0
}
// Each chassis is a real firing origin, including the two light escorts.
// Move the formation over time so a change of direction cannot teleport it.
function formColumn(p,t,dt=0){
 if(!p.convoy)return;
 if(!p.escorts)p.escorts=[familyOf(p.ws[0].g)===0?4:0,familyOf(p.ws[0].g)===8?5:8].map(g=>({...weapon(g),escort:true}));
 if(p.it.dogEscort&&p.escorts.length===2)p.escorts.push({...weapon(7),escort:true});
 if(!p.it.dogEscort&&p.escorts.length>2)p.escorts.length=2;
 const reserves=p.reserves||[],total=p.ws.length+p.escorts.length;
 const place=(unit,index,count,outer)=>{
  const orbit=p.mount===1,columns=p.mount===2;
  const rad=(outer?120:61+Math.max(0,count-5)*5);
  const a=TAU*index/count+(orbit?t*(outer?-.7:.92):Math.sin(t*.9)*.11)+(columns?-.64:-Math.PI*.12);
  let dx=rad*cos(a),dy=rad*.92*sin(a)-6;
  if(columns){
   const lane=index%2?1:-1,rows=Math.ceil(count/2);
   dx=lane*(outer?108:54+Math.abs(Math.floor(index/2)-rows/2)*6);
   dy=(Math.floor(index/2)-(rows-1)/2)*42-12+Math.sin(a+t*2)*4
  }else if(!orbit){
   dx*=p.face;dx-=p.dx*p.motion*12;dy-=p.dy*p.motion*12
  }
  const x=worldAt(p,p.x+dx,12),y=worldAt(p,p.y+dy,12);
  if(dt<=0||!Number.isFinite(unit.x)){unit.x=x;unit.y=y}
  else{
   const delta=Math.min(1,dt*(11+talent(p,1)));
   unit.x+=delta*(x-unit.x);unit.y+=delta*(y-unit.y)
  }
  unit.pop=Math.max(0,(unit.pop||0)-dt)
 };
 p.ws.forEach((w,i)=>place(w,i,total,false));
 p.escorts.forEach((w,i)=>place(w,i+p.ws.length,total,false));
 reserves.forEach((w,i)=>place(w,i,reserves.length,true))
}
const convoyPower=p=>.78*(1+.08*talent(p,1))*engineering(p);
const reserveSize=p=>kennelSize(p)+(p.convoy&&p.it.dogWing?2:0);
const reserveSpan=p=>16+2*talent(p,2)+5*castGear(p,1);
function grip(p,i,t){
 if(p.convoy&&Number.isFinite(p.ws[i]?.x))return p.ws[i];
 const y=p.y-hopHeight(p);
 if(p.h===3&&p.mount===0){
  const row=Math.floor(i/2),side=i%2?1:-1;
  const escort=[[-44,41],[6,69],[-80,26],[38,32]][row];
  return {x:p.x+side*escort[1]-p.dx*p.motion*5,y:y+escort[0]+sin(t*3+i)*2}
 }
 let a=p.ws[i].a,hand=handHeld(p,i);
 if(hand){
  const w=p.ws[0],bearing=w.bearing??a,dx=cos(bearing),dy=sin(bearing);
  const side=w.side||(Math.abs(dx)<.15?p.face:Math.sign(dx));
  const rise=(1.25+1.75*(.5-.5*cos(2*p.walk-1.15)))*p.motion;
  // Move the grip to the shoulder as the barrel aims up. The same position
  // drives both the illustrated paws and the projectile origin.
  const gripX=[15,14,20,0,15][p.h],gripY=p.skin<5?(p.h===2?(p.skin===0?-5:-11):-3):p.h===2?-13:1;
  // Stay on the current shoulder through a vertical shot and carry the
  // stock across the chest when the target moves to the opposite side.
  const carry=w.carry??side;
  return {x:p.x+dx*gripX+carry*(p.h===0?21:p.h===2?28:24)*Math.max(0,-dy)**3,
   y:y+gripY+dy*9-rise+Math.max(0,-dy)*(1-Math.abs(carry))*10}
 }
 let order=p.mount===0?i-1:i,count=p.ws.length-(p.mount===0?1:0);
 if(p.mount===1||p.mount===0){let an=t*.94+order*TAU/count;return {x:p.x+cos(an)*46,y:y+sin(an)*41-5}}
 // Springy rear-mounted arms follow the stride. An outer elbow on each side bends backwards.
 const side=order%2?1:-1, row=Math.floor(order/2),s=sin(p.walk+order*2.1)*p.motion;
 const offsets=[[-35,36],[10,48],[-11,56],[31,32]][row];
 return {x:p.x+side*(offsets[1]+s*3)-p.dx*p.motion*4,y:y+offsets[0]+cos(p.walk+order)*p.motion*3+sin(t*3+order)*2}
}
// Both the gallery and the simulation use the same shoulder, barrel and muzzle.
function poseWeapon(p,i,t,bearing,target){
 const w=p.ws[i];
 w.a=bearing;
 if(handHeld(p,i)){
  w.bearing=bearing;
  const dx=cos(bearing);
  if(Math.abs(dx)>.3||!w.side)w.side=Math.abs(dx)<.15?p.face:Math.sign(dx);
  w.carry=w.carry===undefined||sin(bearing)>-.3?w.side:w.carry+clamp(w.side-w.carry,-.22,.22);
  if(target)w.a=angle(grip(p,i,t),target)
 }else{delete w.bearing;delete w.side;delete w.carry}
}
function muzzle(p,i,t){
 const w=p.ws[i];
 return barrel(grip(p,i,t),w.a,w.g)
}
function barrel(o,a,g){
 const length=familyOf(g)===3?21:17;
 return {x:o.x+cos(a)*length,y:o.y+sin(a)*length}
}
// Omit simulation-only timers and ownership tables from each LAN snapshot.
function smashZones(z){
 if(z.pattern!==0&&z.pattern!==2)return [z];
 const ends=[{x:z.x+z.ax,y:z.y+z.ay},{x:z.x-z.ax,y:z.y-z.ay}];
 if(z.pattern===0)ends.push(z);
 return ends
}
function smashContact(p,z){
 if(z.cross&&(Math.abs(p.x-z.x)<13&&Math.abs(p.y-z.y)<350||Math.abs(p.y-z.y)<13&&Math.abs(p.x-z.x)<350))return true;
 return smashZones(z).some(o=>{
  const d=dist(p,o);return d<z.r&&d>=(z.hole||0)
 })
}
function visibleEnemy({id,x,y,rad,hp,max,kind,boss,role,trait,haste,plates,recovery,phase,face,hit,ice,fire,poison,void:rift,blight,stasis,target,mark,elite,biome,soul,copy,skin,gun,warden,gunner,chief,rush,keeper,dash,fury,ward}){
 return {id,x,y,rad,hp,max,kind,boss,role,trait,haste:haste||undefined,plates:plates||undefined,recovery:recovery||undefined,phase,face,elite:elite||undefined,biome,soul:soul?1:undefined,copy,skin,gun,warden,gunner,chief,rush,keeper,dash,fury,ward:ward||undefined,hit:hit>0?1:0,ice:ice>0?1:0,fire:fire>0?1:0,poison:poison>0?1:0,void:rift>0?1:undefined,blight:blight>0?1:undefined,stasis:stasis>0?1:0,mark:mark>0?1:0,target:target||undefined}
}
// A projectile only needs enemies whose expanded bounds cover its end
// position. Insert in spawn order so piercing, ricochets and RNG stay stable.
// For a sparse wave a direct scan costs less than building the buckets.
const cellId=(x,y)=>x+y*65536;
function shotGrid(enemies){
 const cells=new Map();
 for(const e of enemies){
  if(e.hp<=0)continue;
  const r=e.rad+45,x1=Math.floor((e.x+r)/96),y1=Math.floor((e.y+r)/96);
  for(let y=Math.floor((e.y-r)/96);y<=y1;y++)for(let x=Math.floor((e.x-r)/96);x<=x1;x++){
   const key=cellId(x,y),list=cells.get(key);
   if(list)list.push(e);else cells.set(key,[e])
  }
 }
 return cells
}
function bestWeapon(p){
 let best=p.ws[0],score=0;
 for(const w of p.ws){
  const d=armDef(p,w.g),value=d.damage*d.count*rankDamage(p,w.r)/d.delay;
  if(value>score){score=value;best=w}
 }
 return best
}
// One counter per owner and effect. A copy adds one charge per eligible
// event. Carry surplus between volleys, waves and checkpoints.
const chargeLimits={fruitIce:12,cheese:7,spice:4,fork:5,fangBlade:6,timeBand:16,crit:32,evade:20,shock:16,fire:12,frag:16,frost:12,ric:12,venom:11,
 leech:10,straw:18,xp:12,gold:10,compass:16,ribbon:8};
function chargeItem(p,key,amount=p.it[key]){
 if(!amount)return false;
 const counters=p.charges??={},limit=chargeLimits[key];
 const sum=(counters[key]||0)+amount;
 counters[key]=sum>=limit?sum-limit:sum;
 return sum>=limit
}
const evadeCharges=p=>p.it.luck+p.it.soap+p.it.pillow;
const hastePct=p=>attr(p,'haste')+skillTempo(p)+(p.it?.rollers&&p.motion>.5?moveSpeed(p)>175?8:5:0)+(traitLevel(p,'wind')?dodgePct(p)*windRate(p):0)+(p.rallyTime>0?rhythmBonus(p)*traitLevel(p,'rally'):0)+rackTempo(p)+(p.h===1&&p.motion>.6?12*talent(p,1):0);
function cutMs(p){
 const it=p.it,moving=p.motion>.6?it.skates*5:0;
 const crowd=it.crowd?Math.min(8,Math.floor((p.near||0)/4)):0;
 const clock=it.clock?Math.min(8,Math.floor(((p.unhurt||0)+1e-8)/2)):0;
 const workshop=it.shelling?Math.min(8,new Set(p.ws.map(x=>x.g)).size):0;
 const tuning=it.rate*4+it.fan*6+it.spring*2+(specialRack(p.h)?it.shell*3:0)
  +it.battery*signalCount(it)*3-(it.pin+it.nail+it.bowl)*3;
 return Math.min(25,tuning+moving+crowd+clock+workshop)
}
const rateScale=p=>Math.max(.4,1+hastePct(p)*.01);
// Carry only the fraction of a tick left after a cooldown expires. Idling
// or missing a target must never bank extra shots for the next engagement.
function advanceWeapon(w,dt){
 w.cd=w.cd>0?w.cd-dt:0;
 if(Math.abs(w.cd)<1e-9)w.cd=0
}
// No item can take a native weapon below 62 ms, even a fast repeater.
// Apply class and mutation haste afterwards. Keep the simulation tick floor.
const adjustedMs=(p,delay)=>Math.min(cutMs(p),Math.max(0,delay*1000-62));
const attackPeriod=(p,delay)=>Math.max(1/60,(delay-adjustedMs(p,delay)/1000)/rateScale(p));
// Item rounds redistribute the salvo's power. Reinforcement V +2 still
// grants one full native round, including after migrating an old weapon.
const bonusSalvo=(it,w)=>it.salvo&&w.n%5===0;
const salvoPower=(it,w)=>1+it.multi*.08+(bonusSalvo(it,w)?.10:0);
function volley(it,w,base){
 const native=base+Number(reinforced(w.r));
 const count=native+it.multi+(bonusSalvo(it,w)?4:0);
 return {count,share:native*salvoPower(it,w)/count}
}
const impactPower=(it,w)=>salvoPower(it,w)+(reinforced(w.r)?.24:0);
const devicePoints=p=>p.it.mech+.5*p.it.spring+(linked(p,'drive')?1:0)+
 (p.it.scale?clamp(Math.floor((attr(p,'elem')+p.it.match)/8),0,3):0);
const machineHit=(p,base)=>base*machine(p)+devicePoints(p);
function weaponPoints(p,standing=true){
 const it=p.it;
 const runner=!it.runner?0:p.rush?(runningNow(p)?wheelDamage(p):0):clamp(Math.floor(speedSurplus(p)/6),0,6)*.5;
 const life=it.bullRing?Math.min(4,Math.floor(maxhp(p)/100)):0;
 const kills=it.stoker?Math.min(8,Math.floor(Math.max(0,p.kills-(p.stokerAt??p.kills))/30)):0;
 return life+kills+it.power*.5+it.pepper+it.cannon*2+it.amplify*signalCount(it)
  +it.pearl*clamp(Math.floor(attr(p,'luck')/20),0,4)*.5+runner
  +(standing&&p.planted>=.6?it.anchor*(soloEngineer(p)?.5:1):0)+(p.hp<maxhp(p)*.5?it.rage*2:0)
}
function attackPower(p,w,standing=true){
 if(p.convoy)return (armBase(p,w)+weaponPoints(p,standing)+devicePoints(p))*convoyPower(p);
 return armBase(p,w)+weaponPoints(p,standing)+(p.h===3?devicePoints(p):0)
}
// Only the source and the enemy share this cooldown. A shotgun or a row of
// turrets can hit several targets, without stripping one life bar per volley.
function healthSlice(p,e,key,t,fraction){
 const k=key+p.id;
 if(t+1e-7<e[k])return 0;
 e[k]=t+.5;
 return e.hp*fraction*(eliteTarget(e)?.1:1)
}
const markedWith=(e,s)=>e[schools[s][2]]>0||(s===2&&e.stasis>0);
const elementalHit=kind=>kind==='fire'||kind==='shock'||kind==='ice'||kind==='poison'||kind==='plasma'||kind==='void'||kind==='blight';
function hitBonus(p,e,crit,kind){
 const pct=generalDamage(p)+(elementalHit(kind)?attr(p,'elem'):0);
 return Math.max(.2,1+pct*.01)
}
function hitPoints(p,e,crit,kind){
 const it=p.it,cold=e.ice>0||e.stasis>0;
 let n=elementalHit(kind)?it.match:0;
 if(crit)n+=it.force*3+it.mintgum*2+(linked(p,'duel')?3:0);
 if(eliteTarget(e))n+=2*it.fin+(e.mark>0&&linked(p,'hunt')?3:0);
 if(p.motion>.6&&linked(p,'stride'))n++;
 if(cold)n+=2*it.quartz+(linked(p,'ice')?2:0);
 if(linked(p,'ring')&&dist(p,e)<=95)n+=2;
 if(e.mark>0)n+=2;
 if(e.hp===e.max)n+=3*(it.pawprint+(it.optic||0));
 return n
}
function inCut(x,y,dir,length,arc,e){
 const dx=e.x-x,dy=e.y-y,r=e.rad||0;
 if(dx*dx+dy*dy>(length+r)**2)return false;
 if(arc>=360||dx*dx+dy*dy<=r*r)return true;
 const dot=dx*cos(dir)+dy*sin(dir),cross=Math.abs(dx*sin(dir)-dy*cos(dir));
 if(!arc)return dot>=0&&cross<=r+11;
 const half=arc*Math.PI/360;
 // Include a circular enemy's edge, without catching targets behind the grip.
 return dot>=cos(half)*Math.hypot(dx,dy)||(dot*cos(half)+cross*sin(half)>0&&cross*cos(half)-dot*sin(half)<=r)
}
const fireDuration=3.64,beamDuration=5.4;
const emberLife=z=>z.beam?beamDuration:z.hot?fireDuration:.14;
// HP rises quickly with the early levels. Speed and damage keep the slower
// curve, so picking up experience never causes a sudden jump in enemy hits.
// Scale squad density by levels for all solo expeditions and for the
// engineer in solo campaigns. Never refill an existing target.
function squadSize(g){
 const p=g.ps[0];
 if(trialRush(p)){
  g.rushBatch=(g.rushBatch||0)+1;
  return g.crowd*(g.d>=6&&g.rushBatch%2===0?3:2)
 }
 if(!soloEngineer(p)&&!huntClock(g))return 2*g.crowd*Math.min(8,Math.floor(g.d/6)+g.ps.length);
 // Extra bodies are accounted for in thirds. Across three calls level
 // 12 sends 7 instead of 6 enemies. Level 17 sends 12. No wave cliff.
 const units=(g.thirds||0)+g.crowd*(6+clamp(p.lv-11,0,42));
 g.thirds=units%3;
 return Math.floor(units/3)
}
function engineerPressure(p){
 if(!soloEngineer(p))return 0;
 const gain=Math.max(0,p.lv-1);
 return gain*gain/(144+gain*gain)
}
function levelHealth(gain){
 return 1+.12*Math.min(gain,10)+.045*clamp(gain-10,0,10)+
  .016*clamp(gain-20,0,50)+.003*Math.max(0,gain-70)
}
// The first ten waves retain the early pressure ramp. A 50-weapon pool
// cannot sustain cubic enemy HP in the campaign. Smooth the growth up to
// wave 40 and accelerate it again in deep Endless without a level ceiling.
function waveHealth(age){
 const early=Math.min(9,age),mid=Math.max(0,age-9),deep=Math.max(0,age-39);
 return 1+early*(.105+early*(.014+.00165*early))+mid*(.47+.0075*mid)+.025*deep*deep
}
const eliteWave=11,wardTime=3,railWidth=17,railTail=96;
// The clock visible on the HUD controls the first crown. Difficulty never
// subtracts waves from this gate. The paired rules are kept separately.
const crownStart=g=>g.rush||g.siege?6:g.mode===2?5:g.mode===1?20:10;
const crownOpen=g=>g.ps.length>1||(g.route?.clock?fieldWave(g):g.d)>=crownStart(g);
function crownSlot(g){
 if(g.ps.length>1)return true;
 if(!crownOpen(g)||(g.nextCrown||0)>g.t)return false;
 const limit=Math.min(4,1+Math.floor(Math.max(0,g.d-crownStart(g))/6));
 let n=0;
 for(const e of g.en)if(e.hp>0&&!e.boss&&(e.elite||e.chief)&&++n>=limit)return false;
 return true
}
// Ordinary marksmen fire a single telegraphed shot. The lane is fixed
// at launch. A dead shooter cannot finish a telegraph.
const railLength=z=>Math.min(z.limit??Infinity,Math.hypot(z.x-z.ox,z.y-z.oy)+railTail);
function onRail(p,z){
 const a=angle({x:z.ox,y:z.oy},z),dx=p.x-z.ox,dy=p.y-z.oy;
 const u=dx*cos(a)+dy*sin(a);
 return u>=0&&u<=railLength(z)&&Math.abs(dy*cos(a)-dx*sin(a))<railWidth
}
const overheatAt=1.7;
const moveSpeed=p=>attr(p,'stridePoint')+heroes[p.h][7]*Math.max(.4,1+pace(p)*.01)+
 shoeSpeed(p)+8*p.it.sock+6*p.it.soap-3*(p.it.plush+p.it.lens)+(p.escape>0?p.it.rush*12:0)+
 10*p.it.waders+18*Number(!!mutated(p,19))+8*(p.triggers?.channel1?.length||0);
const eliteTarget=e=>e.boss||e.elite||e.chief||e.kind===2;
// Each doubling after wave 20 adds one step. Smooth growth between steps.
const endlessDepth=(mode,wave)=>mode===2&&wave>20?Math.log2(wave/20):0;
const inFire=(p,z)=>z.hot&&z.t<=0&&z.t> -fireDuration&&dist(p,z)<z.r;
function scorched(g,p){
 return g.phase==='play'&&g.shells?.some(z=>inFire(p,z))
}
const barrageHalf=288,barrageWidth=36;
const barrageGap=z=>z.gap??155;
function onBarrage(p,z){
 if(z.line===undefined)return false;
 const x=p.x-z.x,y=p.y-z.y,c=cos(z.line),s=sin(z.line);
 return Math.abs(x*c+y*s-barrageGap(z))<barrageWidth&&Math.abs(y*c-x*s)<barrageHalf
}
function visibleShot({x,y,a,g,enemy,device,arm}){return {x,y,a,g,enemy,device,arm:arm>=10?arm:undefined}}
function visiblePlayer({proc,triggers,...player}){return player}
let runSerial=0;
// The session identifier is only for local reward receipts. Keep the drop
// generator independent of the enemy director, shopping and critical rolls.
function runBook(p,g){
 const id=runSerial=Math.max(Date.now()%1e11*10,runSerial+1);
 return {id,hero:p.h,world:g.start,mode:g.mode,diff:g.difficulty,waves:0,drops:0,income:0,styleWaves:0,rng:id%2147483646+1}
}
function sparkRoll(book){
 book.rng=book.rng*16807%2147483647;
 return book.rng/2147483647<.01
}
function validBook(b){
 return !!b&&smallInt(b.id,Number.MAX_SAFE_INTEGER)&&smallInt(b.hero,4)&&smallInt(b.world,3)&&
  smallInt(b.mode,2)&&smallInt(b.diff,3)&&smallInt(b.waves,1e9)&&smallInt(b.drops,1e12)&&
  smallInt(b.styleWaves,b.waves)&&Number.isFinite(b.income)&&b.income>=0&&b.income<1e14&&smallInt(b.rng,2147483646)
}
// Distance covered by Luna from rest in 20 seconds on the 60 Hz clock.
// Motion approaches 1 as exp(-18t). Subtract the geometric launch loss.
const motionRise=18,firstSteps=1/(60*Math.expm1(motionRise/60));
const fieldHalf=Math.floor(heroes[0][7]*(20-firstSteps)/(2*Math.SQRT2));
const fieldLo=320-fieldHalf,fieldHi=320+fieldHalf;
const insideField=(v,pad=0)=>clamp(v,fieldLo+pad,fieldHi-pad);
// Luna crosses the diagonal twice per minute on the finite Rush map.
// Siege and Endless keep free travel. The LAN field remains unchanged.
const rushHalf=Math.round(heroes[0][7]*(30-firstSteps)/(2*Math.SQRT2));
const rushSeconds=300;
// Keep headroom for base HP and damage calculations near Number.MAX_VALUE.
const rushAge=g=>g.t-(g.riftTime||0);
const rushFactor=g=>2**Math.min(960,Math.max(0,g.surge||0));
function riftWait(g){
 const r=g.rift;
 return r&&r.spawned===r.plan.count&&g.en.length===1&&g.en[0].id===r.lastId?Math.max(0,r.age-r.lastHit):0
}
const canAbandonRift=g=>!!g.rush&&g.phase==='play'&&riftWait(g)>=20-1e-7;
const bounded=p=>!p.solo||p.rush;
const mapHalf=p=>p.rush?rushHalf:fieldHalf;
const worldAt=(p,v,pad=0)=>!bounded(p)?v:clamp(v,320-mapHalf(p)+pad,320+mapHalf(p)-pad);
const onMap=(p,o,m=0)=>!bounded(p)||Math.max(Math.abs(o.x-320),Math.abs(o.y-320))<=mapHalf(p)-m;
const landmarks=[
 {name:'Кладовая',reward:'+12 монет',time:1.6,color:'#ffce67'},
 {name:'Инкубатор',reward:'+2 мутагена',time:2.2,color:'#c7a1ff'},
 {name:'Медстанция',reward:'+25 HP и щит на 3 с',time:1.25,color:'#67ffba'}
];
const gateCall=132,gateReach=78,gateRest=10,dangerStep=32;
const canEnterGate=(g,p)=>!!(g.route?.portal?.state===2&&p.hp>0&&dist(p,g.route.portal)<=gateReach);
// A hunt never advances through a pause, a shop or time spent outside the app.
// Absolute deadlines avoid accumulating a frame of drift per encounter.
const huntWake=182,chestReach=55,portalSpan=dangerStep,portalPeriod=3*dangerStep,huntPeriod=5*dangerStep;
const huntClock=g=>g.route?.clock;
const fieldWave=g=>1+Math.max(0,Math.floor((g.t-(huntClock(g)?.zero||0)+1e-7)/dangerStep));
const gateStage=g=>g.route?Math.max(g.wave,fieldWave(g)):g.wave;
const marketStage=g=>huntClock(g)?Math.max(g.wave,g.d-1):g.wave;
// The field timer repeats every 32 s whether or not the player visited the
// previous shop. Never leave the peak surge on for the entire expedition.
const waveFraction=g=>g.rush?Math.min(1,rushAge(g)/rushSeconds):huntClock(g)?mod(g.t-huntClock(g).zero,dangerStep)/dangerStep:g.time/g.dur;
const firstTrip=g=>huntClock(g)&&g.wave===1;
const limitedLab=g=>!!(g?.siege&&g.wave>=4&&g.wave<=9&&g.ps[0].book?.ruleset===280);
const mutationBlocked=(g,p)=>limitedLab(g)&&p.labUsed;
function secondGuardOpening(g){
 const door=g.route?.portal;
 return g.wave===2&&door?.state===1&&g.ps[0].book?.ruleset===280&&g.t-door.called<8
}
// A shop visit changes gear, never the underlying spawn budget. Interpolate
// from 96 to 224 seconds so the sixth wave does not double the crowd.
const warmup=g=>huntClock(g)?clamp((g.d-4+waveFraction(g))/4,0,1):1;
function initialFlow(g){
 if(trialRush(g.ps[0]))return g.surge>=0?1.7:.58+.27*Math.min(1,rushAge(g)/rushSeconds)+[0,.01,.035,.08][g.difficulty];
 if(g.rush)return g.surge>=0?1.7:.54+.46*rushAge(g)/rushSeconds;
 if(g.siege)return .68+.28*(g.d-1)/9;
 if(!huntClock(g))return 1;
 const p=g.ps[0];
 const pilot=soloEngineer(p);
 const ramp=warmup(g);
 const early=pilot?.55+.11*clamp((p.lv-1)/12,0,1):.38;
 const relief=firstTrip(g)&&g.route.portal?.state===1?.56:secondGuardOpening(g)?.85:1;
 return (early+(1-early)*ramp)*relief
}
function scheduledRoute(g,legacy=false){
 const r=g.route;
 if(!r||r.clock||g.ps.length!==1)return;
 // Older saves can contain a fight, an open gate or a paused trip to it.
 // Give an unvisited legacy gate a full window from the instant of resume.
 const zero=legacy?0:g.t-(g.wave-1)*dangerStep;
 const age=g.t-zero,slot=Math.floor((age+1e-7)/huntPeriod);
 r.clock={zero,huntAt:zero+slot*huntPeriod+4*dangerStep,chests:[],lair:null};
 if(r.portal){
  if(r.portal.state===0)r.portal.until=g.t+portalSpan;
  r.next=(r.portal.until||g.t)+2*dangerStep
 }else if(legacy){r.next=g.phase==='shop'||g.after==='shop'&&g.phase==='upgrade'?g.t+2*dangerStep:Math.max(g.t,r.next||0)}
 else r.next=g.t+2*dangerStep
}
function eventVitality(g,e,isHunt){
 // The first fight needs to work before any weapon purchases. Limit the
 // early guard relative to a single starter weapon, even after a missed gate.
 const p=g.ps[0],tier=Math.max(0,g.wave-1);
 const pilot=soloEngineer(p),level=Math.min(20,p.lv-1);
 // At equal levels one shopping trip raises the encounter budget to 2.5
 // starters. Keep the same class baseline instead of switching every hero
 // to the engineer's larger weapon budget after a single purchase.
 const limit=(pilot?620+32*level:354+13*level)*difficulties[g.difficulty].hp;
 const base=Math.min(e.max*(.34+.025*Math.min(8,tier)),limit*(1+tier*(.7+.8*tier)));
 return Math.max(1,Math.ceil(base*(isHunt?1.8:1)))
}
// Keep the requested radius at the edges. A point picked out of bounds
// rotates around the player instead of collapsing onto the nearest wall.
function fieldPoint(from,r,a,others=[],margin=92){
 let best,clearance=-1;
 for(let j=0;j<64;j++){
  const angle=a+2.39996322973*j,spot={x:from.x+cos(angle)*r,y:from.y+sin(angle)*r};
  if(!onMap(from,spot,margin))continue;
  const gap=others.reduce((n,o)=>o?Math.min(n,dist(spot,o)):n,Infinity);
  if(gap>=190)return spot;
  if(gap>clearance){clearance=gap;best=spot}
 }
 return best||{x:320,y:320}
}
// Camera coordinates are in logical world units, after zoom. The same
// limits are used by the renderer, the server and every entry path.
function viewSize(a){
 return {w:Number.isFinite(a?.w)?clamp(a.w,266,616):400,
  h:Number.isFinite(a?.h)?clamp(a.h,390,2250):900}
}
function cameraAt(p,w,h){
 if(!bounded(p))return {x:p.x,y:p.y};
 const mx=Math.min(fieldHalf,w*.31),my=Math.min(fieldHalf,h*.25);
 return {x:worldAt(p,p.x,mx),y:worldAt(p,p.y,my)}
}
function viewRect(g,i,pad=0){
 const follow=g.ps[i].hp>0?g.ps[i]:g.ps.find(p=>p.hp>0)||g.ps[i];
 const {w,h}=g.views[i],o=cameraAt(follow,w,h);
 return {l:o.x-w*.5-pad,r:o.x+w*.5+pad,t:o.y-h*.52-pad,b:o.y+h*.48+pad}
}
const inView=(e,r)=>e.x>=r.l&&e.x<=r.r&&e.y>=r.t&&e.y<=r.b;
// All Rush telegraphs start on-screen. Do not let the off-screen spawn
// director bypass this rule, even when the arena population is capped.
const threatRange=e=>e.boss?278:e.gunner?222:e.role===7?188:e.trait===3?204:e.chief?244:214;
function clearShot(g,e,p){
 if(!g.rush)return true;
 return !!(e&&p&&e.hp>0&&p.hp>0&&dist(e,p)<=threatRange(e)&&
  inView(e,viewRect(g,0,-Math.min(32,e.rad+8))))
}
function entryPoint(g,p,a,margin=56){
 // Actors start a full sprite beyond the longest visible edge, even for
 // partners on different sides of the arena. Try a new ray near a wall.
 const screens=g.ps.map((_,i)=>viewRect(g,i,margin+(g.ps.length>1?32:0)));
 for(let j=0;j<48;j++){
  const rad=a+Math.ceil(j/2)*(j%2?1:-1)*TAU/48,dx=cos(rad),dy=sin(rad);
  let d=0;
  for(let i=0;i<screens.length;i++)for(const r of screens){
   if(!inView({x:p.x+dx*d,y:p.y+dy*d},r))continue;
   const wx=Math.abs(dx)<1e-6?Infinity:((dx>0?r.r:r.l)-p.x)/dx;
   const wy=Math.abs(dy)<1e-6?Infinity:((dy>0?r.b:r.t)-p.y)/dy;
   d=Math.min(wx,wy)+2
  }
  const o={x:p.x+d*dx,y:p.y+d*dy};
  if(onMap(p,o)&&!screens.some(r=>inView(o,r)))return o
 }
 // Two bounded portrait viewports cannot cover all three columns.
 for(const x of [320-mapHalf(p),320,320+mapHalf(p)]){
  const o={x,y:worldAt(p,p.y)};if(!screens.some(r=>inView(o,r)))return o
 }
}
function keepSpawnInside(e,p){
 if(!bounded(p))return;
 if(Math.abs(e.x-320)>mapHalf(p))e.x=worldAt(p,2*p.x-e.x);
 if(Math.abs(e.y-320)>mapHalf(p))e.y=worldAt(p,2*p.y-e.y)
}
// Siege and Endless retain their original, school-specific techniques.
// Rush uses the cross-element reactions in Game.react instead.
const pairTechniques=[
 [
  ['Угли поджигают двух соседей.',(g,p,e)=>g.transmit(p,e,0,2,142,e)],
  ['Две дополнительные дозы яда.',(g,p,e)=>{g.poison(p,e,3);g.poison(p,e,3)}],
  ['Ледяные осколки бьют трёх соседей на 14.',(g,p,e)=>g.nearGroup(e,3,154,q=>{
   g.effect('zap',e.x,e.y,schools[2][1],q.x,q.y);g.hurt(p,q,14,false,'ice')
  },e)],
  ['Метка сразу схлопывается.',(g,p,e)=>{e.void=4;e.rift=2;g.afflict(p,e,3)}],
  ['Заражение прыгает на трёх соседей.',(g,p,e)=>g.transmit(p,e,4,3,180,e)]
 ],[],
 [
  ['Огненный удар волной отбрасывает толпу.',(g,p,e)=>g.blasts.push([p,e.x,e.y,118,19,schools[0][1],190,'fire'])],
  ['Лечение на 1 HP за дозу яда, до 5.',(g,p,e)=>g.restore(p,Math.min(5,e.poison>0?e.doses:0))],
  ['Заморозка вокруг цели на 0,7 с.',(g,p,e)=>g.freezeAt(e,103,.7)],
  ['Удар притягивает врагов к Ёкодзуне.',(g,p)=>{g.effect('well',p.x,p.y,schools[3][1],170);
   for(const q of g.en)if(q.hp>0&&!q.boss&&dist(q,p)<170){q.knx=(p.x-q.x)*4;q.kny=(p.y-q.y)*4}
  }],
  ['Споры дают щит на 1 за 50 HP, до 8.',(g,p)=>{p.bark=Math.max(p.bark||0,Math.min(8,Math.floor(maxhp(p)/50)))}]
 ],[
  ['Вокруг цели вспыхивает ядовитое облако.',(g,p,e)=>{g.effect('smoke',e.x,e.y,schools[1][1],106);
   for(const q of g.en)if(q.hp>0&&dist(q,e)<106){g.poison(p,q,3);g.ignite(p,q,4)}
  }],
  ['Отравленные враги рядом лечат на 2 HP каждый, до 6.',(g,p,e)=>g.restore(p,2*Math.min(3,
   g.en.filter(q=>q.hp>0&&q.poison>0&&dist(q,e)<155).length))],
  ['Лёд сбивает до трёх снарядов рядом с героем.',(g,p)=>{
   let left=3;
   for(const s of g.shots)if(s.enemy&&s.t>0&&dist(s,p)<215){
    s.t=0;g.effect('frost',s.x,s.y,schools[2][1],32);if(!--left)break
   }
  }],
  ['Метка сбрасывает задержку опор перед выстрелом.',(g,p)=>{
   for(const o of g.pets)if(o.owner===p.id&&o.g!==undefined){o.cd=0;g.effect('well',o.x,o.y,schools[3][1],29)}
  }],
  ['Заражение ускоряет перестройку опор на 1 с.',(g,p)=>{p.autoIn=Math.max(0,p.autoIn-1)}]
 ],[
  ['Ближайшая машина сопровождения пускает ракету.',(g,p,e)=>{
   const o=p.escorts?.length&&p.escorts.reduce((a,b)=>dist(a,e)<=dist(b,e)?a:b);
   if(o)g.columnRocket(p,o,e,24)
  }],
  ['Эскорт отравляет ещё две цели.',(g,p,e)=>g.transmit(p,e,1,2,170,e)],
  ['Лёд даёт колонне щит на 4 урона.',(g,p)=>{p.bark=Math.max(p.bark||0,4)}],
  ['Вызов резерва становится ближе на 1 с.',(g,p)=>{p.cd=Math.max(0,p.cd-1)}],
  ['Сопровождение делает внеочередной залп.',(g,p)=>{for(const o of p.escorts||[])o.cd=0}]
 ]
];
class Game{
 // Explicit opt-in keeps the previous paired protocol and legacy saves viable.
 static solo(cfg){
  if(!roster.includes(cfg.h)||!smallInt(cfg.mode,2))throw Error('Недоступная конфигурация забега');
  const q={...cfg,g:soloChoice(cfg.h,cfg.g,cfg.mode===0)};
  return new Game({...q,trio:true},[q])
 }
 constructor(cfg,players){
  this.trio=players.length===1&&cfg.trio===true;
  this.rush=this.trio&&cfg.mode===0;this.siege=this.trio&&cfg.mode===1;
  this.difficulty=difficultyOf(cfg.difficulty);this.mode=cfg.mode;this.start=cfg.world;this.max=modeLimit(this);this.wave=0;this.ps=players.map(hero);this.uid=0;this.t=0;this.fxid=0;this.fx=[];this.views=players.map(q=>viewSize(q.view));
  this.initRules(cfg,players);this.startWave();
 }
 // Run-wide switches are chosen by the host. Actors keep their own outfits,
 // followers and loot. The counters below are persisted between waves.
 initRules(cfg,players){
  this.rules=ruleBits(cfg.rules);if(this.rush)for(const k of rushRulesOff)this.rules&=~Rule[k];this.evolution=[0,0,0,0];this.oaths=0;this.oathWave=0;this.labMiss=0;
  for(const p of this.ps){
   p.solo=players.length===1;
   if(this.trio){
    p.trio=true;p.rush=this.rush;p.siege=this.siege;p.convoy=p.h===4;
    p.armory=1;p.dojo=true;if(p.rush)p.rushV=2;
    p.ws[0].g=soloChoice(p.h,p.ws[0].g,p.rush);
    if(p.rush){p.traits=[];p.slots=6;p.bloodFed=0}
    p.battle={healing:0,gas:0,gasTargets:0,frozen:0,chilled:0,damage:0,targets:0,mixes:0};
   }
   if(!p.solo){p.core=p.core.map(r=>Math.min(4,r));p.perks=[];p.fields=[];delete p.maneuver}
   rebuildGear(p);p.mutagen=0;p.scrap=tiers.map(()=>0);p.usedSaves=[];p.oneLife=hasRule(this,'death');p.glass=hasRule(this,'glass');p.hp=maxhp(p);p.book=runBook(p,this);if(this.trio){p.book.trio=true;p.book.ruleset=280}p.coins=baseValue(2,p.core[2]);
   if(hasRule(this,'rebirth')){
    const id=players[p.id].legacy;
    this.addItem(p,claimable(p,id)&&!lastChance(id)?id:drawItem(this.pool(p),0,p))
   }
   if(hasRule(this,'enigma'))p.surprise=Math.floor(rand(0,4))
  }
 }
 // Field encounters are optional. In endless mode they respawn in a new
 // place after a cooldown, independently of shops or elapsed difficulty.
 placeSite(k,previous=null){
  const from=this.ps.find(p=>p.hp>0)||this.ps[0];
  const avoid=[this.lab,this.route?.portal,...this.sites,...this.ps,previous];
  const serial=this.siteSerial++,turn=this.ps[0].book.id%997+serial*2.39996+k*.45;
  const r=[345,545,425][k]+(serial%4)*25;
  let site=fieldPoint(from,r,turn,avoid,62);
  if(from.solo&&previous&&inView(site,viewRect(this,0,65))){
   const heading=Math.atan2(from.dy,from.dx)+sin(turn)*1.17;
   site=entryPoint(this,from,heading,105)
  }
  this.sites.push({...site,k,charge:0,used:false,serial})
 }
 startField(){
  this.sites=[];this.siteSerial=this.wave*3;
  if(this.rush){
   this.route=null;this.crates=[];this.nextCrate=10;this.opened=0;this.surge=-1;
   this.riftTime=0;this.nextCaptain=35;this.nextRift=50;this.breach=this.rift=null;
   return
  }
  if(this.mode===2){
   this.route={portal:null,next:this.t,entered:Math.max(0,this.wave-1)};
   this.bossIn=false;scheduledRoute(this);if(!this.route.clock)this.openGate()
  }else this.route=null;
  for(let k=0;k<landmarks.length;k++)this.placeSite(k)
 }
 openGate(due=this.t){
  const r=this.route;if(!r||r.portal)return;
  const p=this.ps.find(q=>q.hp>0);if(!p)return;
  const angle=(p.book.id%997+this.wave*2.4+this.t*.15);
  const pt=fieldPoint(p,2*this.views[p.id].w,angle,[...this.sites,this.lab,...this.ps,r.clock?.lair,...(r.clock?.chests||[])],126);
  r.portal={...pt,state:0,born:this.t};
  if(r.clock)r.portal.until=due+portalSpan
 }
 launchHunt(){
  const p=this.ps[0],r=this.route,c=r.clock;
  const omit=[p,this.lab,r.portal,...this.sites,...c.chests];
  const a=r.portal?angle(p,r.portal)+2.76:p.book.id%997+this.d*1.97;
  let pt=fieldPoint(p,2.1*this.views[0].w,a,omit,118);
  if(inView(pt,viewRect(this,0,200)))pt=entryPoint(this,p,angle(p,pt),206);
  // This sleeping actor is born offscreen. Until challenged it is visible
  // but outside targeting, projectiles, splash damage and the live swarm.
  const e=this.spawn(0,0,4,true,p,true);
  e.x=pt.x;e.y=pt.y;e.hoarder=true;e.biome??=this.world;
  e.hp=e.max=eventVitality(this,e,true);e.force*=1.22;e.reload*=1.12;
  e.ward=0;e.rad=64;e.speed*=1.13;e.cd=1.8;e.shoot=1.4;
  c.lair=e;c.spotted=this.t
 }
 updateRoute(p){
  const r=this.route,c=r.clock,now=this.t+1e-7;
  if(r.portal?.state===0&&now>=r.portal.until){
   c.missed=this.t;r.portal=null
  }
  if(now>=r.next){
   const due=r.next+Math.floor((now-r.next)/portalPeriod)*portalPeriod;
   r.next=due+portalPeriod;
   // A fight or open door outlives its window, even across multiple cycles.
   if(!r.portal&&now<due+portalSpan)this.openGate(due)
  }
  if(now>=c.huntAt){
   c.huntAt+=huntPeriod*(1+Math.floor((now-c.huntAt)/huntPeriod));
   this.launchHunt()
  }
  if(c.lair&&dist(c.lair,p)<=huntWake){
   const e=c.lair;e.face=e.x>p.x?-1:1;e.awoke=this.t;
   this.en.push(e);c.lair=null;c.woke=this.t;
   this.effect('ring',e.x,e.y,'#ffbd4e',huntWake)
  }
  for(let j=c.chests.length-1;j>=0;j--){
   const chest=c.chests[j];
   if(now-chest.at<.5||dist(p,chest)>chestReach)continue;
   c.chests.splice(j,1);
   this.openChest(p,chest)
  }
 }
 dropChest(e,p){
  const c=huntClock(this),rank=Math.max(2,rollTier(marketStage(this)+1,attr(p,'luck')));
  const pool=this.pool(p).filter(i=>items[i][5]>=2);
  const item=drawItem(pool,rank,p);
  c.chests.push({x:e.x,y:e.y,at:this.t,rank,item});
  this.effect('treasure',e.x,e.y,tiers[rank],rank,item??-1)
 }
 openChest(p,chest){
  const c=huntClock(this);
  earn(p,25);p.mutagen+=2;p.mutagenWave+=2;
  let item=chest.item;
  if(item==null||!claimable(p,item)){
   const pool=this.pool(p).filter(i=>items[i][5]>=2);item=drawItem(pool,chest.rank,p)
  }
  if(item!==undefined)this.collectExtra(p,{item});
  else earn(p,30);
  c.opened=this.t;c.prize=item??-1;
  this.effect('ring',chest.x,chest.y,'#ffcf57',93)
 }
 updateField(dt){
  for(const s of this.sites){
   if(s.used)continue;
   const q=this.ps.find(p=>p.hp>0&&dist(p,s)<=59);
   const info=landmarks[s.k];
   s.charge=clamp(s.charge+(q?dt:-dt*.65),0,info.time);
   if(!q||s.charge<info.time-1e-8)continue;
   s.used=true;s.at=this.t;
   for(const p of this.ps)if(p.hp>0){
    if(s.k===0)earn(p,12);
    if(s.k===1){p.mutagen+=2;p.mutagenWave+=2}
    if(s.k===2){this.restore(p,25);p.boosts[3]=Math.max(3,p.boosts[3]||0)}
   }
   this.effect('ring',s.x,s.y,info.color,96)
  }
  const lead=this.ps[0];
  if(lead.solo)for(const s of [...this.sites])if(!s.used&&!s.charge&&dist(s,lead)>1480&&!inView(s,viewRect(this,0,124))){
   this.sites.splice(this.sites.indexOf(s),1);this.placeSite(s.k,s)
  }
  if(!this.route)return;
  const r=this.route;
  for(const s of [...this.sites])if(s.used&&this.t-s.at>=34){
   this.sites.splice(this.sites.indexOf(s),1);this.placeSite(s.k,s)
  }
  if(r.clock)this.updateRoute(this.ps[0]);
  else if(!r.portal&&this.t>=r.next)this.openGate();
  const gate=r.portal;if(!gate||gate.state!==0)return;
  const p=this.ps.find(q=>q.hp>0&&dist(q,gate)<=gateCall);if(!p)return;
  // A guardian has its own slot at swarm capacity. It approaches from
  // outside the shared view, on the far side of the portal.
  const guard=this.arrive(angle(p,gate),0,4,true,p);
  guard.keeper=true;guard.hp=guard.max=r.clock?eventVitality(this,guard,false):Math.ceil(guard.max*.68);
  guard.rad=this.elite?64:52;guard.ward=0;guard.speed*=1.04;
  gate.state=1;gate.guard=guard.id;gate.called=this.t;
  this.effect('ring',gate.x,gate.y,'#ff865e',gateCall)
 }
 enterGate(p){
  const automatic=huntClock(this)&&this.route.portal?.state===2&&p.hp>0;
  if(this.phase!=='play'||!(automatic||canEnterGate(this,p)))return;
  if(automatic)p.inv=Math.max(p.inv,.35);
  const r=this.route;
  r.entered=this.wave;r.portal=null;
  for(const q of this.ps)this.rewardWave(q);
  this.phase='shop'
 }
 leaveGate(){
  // Keep the live population, projectiles, loot, positions and cooldowns.
  // A visit increments rewards and route progress but never empties the map.
  this.wave++;this.time=0;this.phase='play';if(!this.route.clock)this.route.next=this.t+gateRest;
  this.d=gateStage(this);this.formation=formationFor(this.d);
  const world=mod(this.start+Math.floor((this.wave-1)/10),4);
  if(this.world!==world){
   for(const e of this.en)e.biome??=this.world;
   this.world=world
  }
  this.dur=Math.min(34,21+this.d);this.elite=this.wave%10===0;
  this.nextShell=this.d<rangedWave?this.dur+1:2.9;this.nextHeavy=1.5;
  this.nextLeader=this.d>=4-difficulties[this.difficulty].advance?this.dur*.31:this.dur+1;
  const spot=this.ps.find(q=>q.hp>0)||this.ps[0];
  const traps=this.hazardsAt;this.prepareWave(true);this.hazardsAt=traps;
  for(const p of this.ps){
   p.ready=false;p.waveDrops=0;p.nextDrop=1;p.waveItems=0;
   p.shop=p.trio?p.shop.filter(a=>a?.locked):[];p.inv=Math.max(p.inv,1.1);
   if(p.hp<=0){p.hp=Math.ceil(maxhp(p)*.3);p.x=spot.x;p.y=spot.y}
   earn(p,interest(p));
   for(let i=0;i<p.it.bait*4;i++)this.arrive(TAU*(i+.25)/(4*p.it.bait),0,2);
   const keep=(k,has,x,y,cd)=>{
    const live=o=>o.owner===p.id&&o.k===k;
    if(!has){this.pets=this.pets.filter(o=>!live(o));return}
    if(!this.pets.some(live))this.pets.push({owner:p.id,k,x:p.x+x,y:p.y+y,a:0,life:9999,cd})
   };
   keep(2,p.it.tower&&p.h!==2,42,23,.4);keep(3,p.it.mirrorbot&&p.h!==2,-48,0,.6);keep(4,p.it.nurse,0,-68,5);
   if(p.h===3)this.refreshBattery(p);
   else this.pets=this.pets.filter(o=>o.owner!==p.id||o.k!==0||o.g===undefined)
  }
  for(let j=0;j<this.oaths;j++){
   const e=this.arrive(-1.5+j*2,0,2,true);
   if(e){e.warden=true;e.hp=e.max*=3;e.rad=42;e.speed*=1.2}
  }
 }
 prepareWave(live=false){
  this.hazardsAt=[];this.learner=null;this.invaded=false;
  this.kin=hasRule(this,'kin')?Math.floor(rand(0,this.wave<rangedWave?3:4)):-1;
  this.symbol=hasRule(this,'delusion')?Math.floor(rand(0,symbols.length)):-1;
  this.crowd=hasRule(this,'swarms')?2:1;
  if(hasRule(this,'evolution')&&this.wave>1&&this.wave<=13)this.evolution[Math.floor(rand(0,4))]++;
  const place=!this.rush&&(this.wave<this.max||this.mode===1)&&this.ps.some(p=>p.mutations.length<mutations.length)&&
   (this.wave===1||this.labMiss>=2||Math.random()<.44);
  this.lab=null;
  if(place){
   const a=rand(0,TAU),r=this.wave===1?rand(104,136):rand(140,246);
   const pt=live?fieldPoint(this.ps.find(q=>q.hp>0)||this.ps[0],r,a,this.sites,52):
    {x:320+(this.ps.length-1)*24+Math.round(cos(a)*r),y:320+Math.round(sin(a)*r)};
   this.lab={...pt,open:false};
   this.labMiss=0
  }else this.labMiss++;
  if(live)this.pets=this.pets.filter(o=>o.k!==5);
  for(const p of this.ps){
   p.labMenu=[];p.labUsed=false;p.mutagenWave=0;p.returned=null;p.guess=-1;p.offered=false;p.waveItems=0;p.perkCD=0;p.trinketCD=0;
   if(!live){p.proc={};p.series=0;p.distance=0;p.signals=0;p.bark=0;
    p.flight=p.whips=0;p.crewCast=p.swing=null;
    p.gardens=[];p.fieldBeat=p.fieldReady=p.bloom=null;p.gardenLife=0;p.bloomAt=-100
   }
   if(!live){p.thorns=2;p.arc=3;p.splinters=4;p.toxinHits=0;p.levelAt=-10}
   if(this.wave>1||!p.found)p.lootAt=-10;
   if(hasRule(this,'metamorph')){
    const life=p.hp/maxhp(p);
    const priorHero=p.h;
    p.h=pick((this.trio?roster:heroes.map((_,i)=>i)).filter(i=>this.wave===1||i!==p.h));
    if(this.trio){p.convoy=p.h===4;p.escorts=p.reserves=null}
    if(p.armory){
     p.ws=p.ws.map(w=>weapon(soloIds[p.h][kitSlot(priorHero,w.g)]??soloIds[p.h][0],w.r));
     rebuildGear(p)
    }
    p.skin=skinId(p,p.h);p.hp=Math.ceil(life*maxhp(p))
   }
   for(let j=0;j<p.followers.length;j++)this.pets.push({owner:p.id,k:5,x:(live?p.x:320)+40*j,y:(live?p.y:320)+26,a:0,life:9999,cd:.45,i:j})
  }
 }
 discover(p){
  if(!this.lab||this.lab.open||p.hp<=0||dist(p,this.lab)>39)return;
  this.lab.open=true;this.lab.at=this.t;this.lab.by=p.id;
  this.effect('ring',this.lab.x,this.lab.y,'#70fbd2',108);
  for(const q of this.ps)this.stockLab(q)
 }
 stockLab(p){
  const open=new Set(mutations.map((_,i)=>i).filter(i=>!mutated(p,i)));
  // A legacy save may already have three offers. Keep them in their order.
  p.labMenu=(p.labMenu||[]).filter(i=>open.delete(i)).slice(0,labSlots(this));
  const pool=[...open];
  while(pool.length&&p.labMenu.length<labSlots(this))p.labMenu.push(pool.splice(Math.floor(rand(0,pool.length)),1)[0])
 }
 sign(p,k,i,r=0){
  p.lootAt=this.t;p.found={k,i,r};
  // The latest pickup can glow without displacing an older item.
  if(k===1||k===4||k===7){
   const id=k===1?i:k===4?items.length+i:actionCount+3*p.h+i;
   p.wearAt=this.t;p.wearNow=id;
   if(k!==7&&!p.worn.includes(id))p.worn.unshift(id);
   p.wearVersion=(p.wearVersion||0)+1
  }
 }
 treasure(p,l,e){
  if(e.soul)return;
  const boss=e.boss||e.copy!==undefined||e.warden,bonus=hasRule(this,'sacrifice'),
   luck=Math.min(.6,Math.max(0,attr(p,'luck'))*.003),first=this.wave===1&&p.waveDrops===0&&!boss;
  const guaranteed=!p.waveItems&&p.waveDrops>=(this.wave===1?7:21);
  const special=boss||guaranteed||p.trinketCD<=0&&p.waveItems<(bonus?7:2)&&Math.random()<(bonus?.092:.023)*(e.elite?1.4:1)*(1+luck);
  if(special&&!first){
   const r=Math.max(e.copy!==undefined?2:e.boss||e.warden?1:0,rollTier(marketStage(this)+(boss?3:0),attr(p,'luck')));
   const id=drawItem(this.pool(p),r,p);
   if(id!==undefined){
    l.item=id;p.waveItems++;this.effect('treasure',l.x,l.y,tiers[items[id][5]],items[id][5],id);p.trinketCD=bonus?2:9;
    return
   }
  }
  if(first||p.perkCD<=0&&(p.waveDrops===3||Math.random()<(trialRush(p)?.052:.12)*(1+luck))){
   l.boost=first?0:p.hp<maxhp(p)*.45&&Math.random()<.5?pick([0,6]):pick([0,1,1,2,2,3,4,5,6,7]);
   p.perkCD=trialRush(p)?7:3.45
  }
 }
 collectExtra(p,l,share=1){
  if(l.boost!==undefined){
   const i=l.boost,d=boosts[i];
   if(i===6)this.restore(p,(25+(p.it.plasmaBag?hpSteps(p):0))*share*emergencyHeal(p));
   else p.boosts[i]=Math.min(2*d[1],p.boosts[i]+d[1]*share*(trialRush(p)&&i!==4?.55:1));
   this.effect('ring',p.x,p.y,d[2],56);
   if(i===4&&share===1)for(const z of this.loot){z.pull=true;z.magnetic=true}
   this.sign(p,0,i,d[5])
  }
  if(l.item!==undefined){
   const r=items[l.item][5];
   // Integer tenths avoid rounding a third, sixth or tenth partial drop.
   // Each rarity has its own meter, including seals under Command.
   if(share<1){
    p.scrap[r]+=Math.round(10*share);
    if(p.scrap[r]<10)return;
    p.scrap[r]-=10;
    if(p.returned)(p.returned.built??=[]).push(r)
   }
   if(!usableSeal(p,r)){earn(p,12+6*r);this.sign(p,6,12+6*r);return}
   if(hasRule(this,'command')){p.seals[r]++;this.sign(p,2,r,r)}
   else this.addItem(p,claimable(p,l.item)?l.item:drawItem(this.pool(p),r,p));
   this.effect('ring',p.x,p.y,tiers[r],76)
  }
 }
 grow(p,dt){
  for(let i=0;i<p.boosts.length;i++)if(p.boosts[i]>0)p.boosts[i]=Math.max(0,p.boosts[i]-dt);
  p.perkCD-=dt;p.trinketCD-=dt;
  if(mutated(p,1)&&(p.thorns-=dt)<=0){
   p.thorns=2;this.bomb(p,p.x,p.y,83,35+attr(p,'melee'),mutations[1][3],155,'melee')
  }
  if(mutated(p,5)&&(p.splinters-=dt)<=0){
   p.splinters=4;
   if(p.h===2){
    this.bomb(p,p.x,p.y,89,52,powerColors.ice,105,'ice');
    for(const e of this.en)if(dist(p,e)<89+e.rad)e.ice=2
   }else for(let i=0;i<9;i++)this.launch(p,p,TAU*i/9,7,29,false,false,true,true)
  }
  if(mutated(p,9)&&(p.arc-=dt)<=0){
   p.arc=3;const e=this.aimEnemy(p,p,p.h===2?96:265);
   if(e){const n=machineHit(p,46);this.hurt(p,e,n,false,'shock');this.effect('zap',p.x,p.y-38,mutations[9][3],e.x,e.y);this.lightning(p,e,n,3)}
  }
 }
 ruleSkill(p){
  const i=p.surprise;if(!hasRule(this,'enigma'))return;
  if(i===0)for(const q of this.ps)this.restore(q,Math.ceil(maxhp(q)*.3));
  if(i===1)this.freeze(p,365,3);
  if(i===2)for(const e of this.en.filter(e=>e.hp>0&&dist(e,p)<300).slice(0,8)){
   this.effect('zap',p.x,p.y,powerColors.shock,e.x,e.y);this.hurt(p,e,85,false,'shock')
  }
  if(i===3){
   if(p.h===2)this.bomb(p,p.x,p.y,121,139,powerColors.melee,330,'melee');
   else for(let j=0;j<18;j++)this.launch(p,p,TAU*j/18,0,48,false,true,true)
  }
  this.sign(p,5,i);p.surprise=mod(i+1+Math.floor(rand(0,3)),4)
 }
 remnants(e){
  if(e.soul)return;
  if(hasRule(this,'spite')&&this.hazardsAt.length<35){
   const dir=rand(0,TAU);
   for(const j of [-1,1])this.hazardsAt.push({x:e.x+j*27*cos(dir),y:e.y+j*27*sin(dir),r:32,t:1.3})
  }
  if(hasRule(this,'soul')&&!e.boss&&this.en.length<swarmLimit){
   const z=this.arrive(e.phase,0,1,true);
   if(z){z.hp=z.max=Math.max(2,e.max*.23);z.speed=122;z.rad=8;z.soul=7;z.elite=false}
  }
 }
 ruleStep(dt){
  if(this.hazardsAt.length){
   for(const z of this.hazardsAt)if((z.t-=dt)<=0){
    this.effect('boom',z.x,z.y,'#ff525c',z.r);
    for(const p of this.ps)if(dist(z,p)<z.r)this.damage(p,(10+this.d*.42)*(hasRule(this,'frailty')?2:1))
   }
   this.hazardsAt=this.hazardsAt.filter(z=>z.t>0)
  }
  if(!this.invaded&&this.time>=this.dur*.35&&this.time<this.dur&&this.wave%3===0&&hasRule(this,'vengeance')){
   this.invaded=true;
   for(const p of this.ps){
    if(this.en.length>=swarmLimit){
     const j=this.en.findIndex(e=>!e.boss&&!e.warden&&e.copy===undefined);
     if(j<0)break;
     this.cancelAttacks(this.en[j]);this.en.splice(j,1)
    }
    const z=this.arrive(-1.6+p.id,0,this.wave<rangedWave?2:3,true);
    if(z){
     z.copy=p.h;z.skin=p.skin;z.gun=p.ws[0].g;z.speed=69;z.hp=z.max=z.max*4;z.rad=16;z.shoot=.7;
     this.effect('ring',z.x,z.y,'#dc8dff',65)
    }
   }
  }
 }
 shopRule(p,act,n){
  if(act==='mutate'&&!mutationBlocked(this,p)&&p.labMenu.includes(n)&&!mutated(p,n)&&p.mutagen>=mutationCost(p)){
   const prev=maxhp(p);p.mutagen-=mutationCost(p);p.mutations.push(n);p.labUsed=true;
   p.labMenu=p.labMenu.filter(i=>i!==n);rebuildGear(p);
   p.hp=Math.min(maxhp(p),p.hp+maxhp(p)-prev);this.sign(p,3,n);
   return
  }
  if(act==='cashSeal'&&hasRule(this,'command')&&Number.isInteger(n)&&n>=0&&n<tiers.length&&p.seals[n]>0&&!usableSeal(p,n)){
   p.seals[n]--;earn(p,12+6*n)
  }
  if(act==='claim'&&hasRule(this,'command')&&claimable(p,n)){
   let r=items[n][5];if(p.seals[r]>0){p.seals[r]--;this.addItem(p,n)}
  }
  if(act==='offer'&&hasRule(this,'devotion')&&!p.offered&&validGift(n)&&p.it[items[n][0]]>0&&p.followers.length<3){
   const key=items[n][0];p.it[key]--;p.wearVersion=(p.wearVersion||0)+1;p.followers.push(n);p.offered=true;
   rebuildGear(p);p.hp=Math.min(maxhp(p),p.hp);this.updatePrices(p)
  }
  if(act==='recall'&&hasRule(this,'delusion')&&p.guess===-1&&Number.isInteger(n)&&symbols[n]&&p.coins>=10){
   p.guess=n;
   if(n===this.symbol){
    const i=drawItem(this.pool(p),Math.max(1,rollTier(this.wave,attr(p,'luck'))));
    if(i===undefined)earn(p,25);else this.addItem(p,i)
   }else p.coins-=10
  }
  if(act==='vow'&&hasRule(this,'prestige')&&this.oaths<3&&this.oathWave!==this.wave){
   this.oaths++;this.oathWave=this.wave
  }
 }
 // The combat clock alone drives drops and pressure. Pauses, reels and
 // level choices never advance a deadline, even across an app restart.
 spawnCrate(){
  const p=this.ps[0],boxes=this.crates;
  // Reachable from today's position, with a random bearing and distance.
  const o=fieldPoint(p,rand(310,1180),rand(0,TAU),boxes,58);
  boxes.push({...o,at:this.t,id:++this.uid});
  this.effect('treasure',o.x,o.y,'#ffe45a',3)
 }
 // Freeze the run clock and the outside actors. The local simulation keeps
 // ticking so cooldowns, recoil and poison work during the encounter.
 measuredLoad(p){
  let dps=0;
  for(const w of p.ws){
   const d=armDef(p,w.g);
   const shots=p.h===2?impactPower(p.it,w):volley(p.it,w,d.count);
   const count=p.h===2?shots:shots.count*shots.share;
   const precision=p.h===3?.73:p.h===2?.88:familyOf(w.g)===1?.56:.79;
   const crit=(1+critPct(p)*.01*(critScale(p,p.h!==2)-1));
   dps+=Math.max(1,attackPower(p,w,false))*precision*count*crit/attackPeriod(p,d.delay)
  }
  if(p.convoy)dps+=27+(p.it.dogEscort?13:0);
  // Ignore the clock, active reserve and short invulnerability. A stronger
  // build still clears faster since only part of its damage is matched.
  const strength=Math.max(32,dps*(1+generalDamage(p)*.01));
  const bulk=Math.max(40,maxhp(p)),diff=[.85,1,1.12,1.24][this.difficulty];
  const hp=Math.round((42+Math.pow(strength,.88)*1.14)*diff);
  const hit=Math.round((7+Math.sqrt(bulk)*.55+Math.max(0,flatGuard(p))*.6)*diff);
  return {hp,hit,count:4+Math.min(2,Math.floor(p.ws.length/3)),strength:Math.round(strength)}
 }
 fieldEvents(p,now){
  if(now>=this.nextCaptain&&!this.en.some(e=>e.captain)){
   const e=this.arrive(rand(0,TAU),12,2,true,p),plan=this.measuredLoad(p);
   if(e){
    e.captain=true;e.chief=true;e.elite=false;e.rad=37;
    e.hp=e.max=Math.ceil(3.4*plan.hp*rushFactor(this));
    e.strikePower=Math.ceil(1.35*plan.hit*rushFactor(this));
    e.speed=Math.min(108,moveSpeed(p)*.59)*rushFactor(this);
    this.nextCaptain=now+55;this.captainAt=this.t
   }
  }
  if(now>=this.nextRift&&!this.breach){
   this.breach={...fieldPoint(p,Math.min(630,this.views[0].w*1.32),rand(0,TAU),this.crates,95),id:++this.uid};
   this.effect('well',this.breach.x,this.breach.y,'#d39aff',128)
  }
 }
 enterRift(p){
  const plan=this.measuredLoad(p);
  const frozen={};
  for(const key of ['en','loot','crates','shots','sites','pools','traps','shells','echoes','flights','hazardsAt']){
   frozen[key]=this[key];this[key]=[]
  }
  // Pending blasts have player references. Store just their parameters
  // so saving the frozen fight never duplicates a whole player object.
  const queued=this.blasts.map(([, ...args])=>args);
  this.rift={id:this.breach.id,x:p.x,y:p.y,frozen,queued,plan,spawned:0,next:0,age:0};
  this.breach=null;this.blasts=[];this.fx=[];p.inv=Math.max(p.inv,1);
  this.effect('well',p.x,p.y,'#d39aff',164)
 }
 riftStep(p,dt){
  const r=this.rift,{plan}=r;
  if(r.spawned===plan.count&&this.en.length===1&&r.lastId!==this.en[0].id){
   r.lastId=this.en[0].id;r.lastHit=r.age
  }
  this.riftTime+=dt;r.age+=dt;
  if(r.spawned>=plan.count||r.age<r.next)return;
  const j=r.spawned++,kind=[2,1,0][j%3];
  const e=this.arrive(j*2.399963+.24,0,kind,true,p);
  e.riftGuard=true;e.elite=false;e.warden=true;e.rad=kind===2?32:25;
  e.speed=[76,103,64][kind];e.force=1;e.strikePower=plan.hit;
  e.hp=e.max=Math.round(plan.hp*[.94,.8,1.18][kind]);
  r.next+=.72
 }
 closeRift(p,abandon=false){
  const {id,x,y,frozen,age,queued=[]}=this.rift;
  const dx=x-p.x,dy=y-p.y;
  for(const o of [...this.pets,...(p.gardens||[])]){o.x+=dx;o.y+=dy}
  if(this.nextCrown)this.nextCrown+=age;
  if(this.captainAt!=null)this.captainAt+=age;
  for(const e of frozen.en){
   for(const k of ['leapAt','emberAt','scoped','airUntil','charmedUntil','blindUntil','duelAt','rethink','abyss0','ember0'])if(e[k])e[k]+=age;
   if(e.duets)for(const mark of e.duets)if(mark)mark.until+=age
  }
  for(const v of frozen.echoes)v.at+=age;
  for(const v of frozen.flights)for(const key of ['start','end','next'])if(Number.isFinite(v[key]))v[key]+=age;
  Object.assign(this,frozen);
  this.rift=null;this.nextRift=rushAge(this)+65;
  p.x=x;p.y=y;p.inv=Math.max(p.inv,2);
  formColumn(p,this.t);this.fx=[];this.blasts=queued.map(args=>[p,...args]);
  if(abandon){this.effect('well',x,y,'#b390fd',114);return}
  this.effect('treasure',x,y,tiers[3],3);
  this.offerChest(p,{source:'rift',id})
 }
 rushClock(){
  const p=this.ps[0],now=rushAge(this)+1e-7;
  while(now>=this.nextCrate){this.spawnCrate();this.nextCrate+=10}
  if(rushKit(p))this.fieldEvents(p,now);
  const stage=Math.min(10,1+Math.floor(now/30));
  if(stage>this.d){
   this.d=this.wave=stage;this.formation=formationFor(stage);
   if(stage===rangedWave)this.nextShell=this.time+3;
   this.nextLeader=this.time+4;
   p.waveItems=p.waveDrops=0;p.nextDrop=1;
   if(hasRule(this,'kin'))this.kin=Math.floor(rand(0,stage<rangedWave?3:4));
   if(hasRule(this,'evolution'))this.evolution[Math.floor(rand(0,4))]++
  }
  const minutes=Math.floor(now/60);
  if(minutes>p.book.waves){
   this.creditStage(p,minutes);p.frozen=false;
   earn(p,Math.max(0,interest(p)+attr(p,'harvest')+difficulties[this.difficulty].bonus));
   for(let i=0;i<p.it.bait*4;i++)this.arrive(TAU*i/(4*p.it.bait),0,2,true)
  }
  if(now<rushSeconds)return;
  const step=Math.floor((now-rushSeconds)/10);
  if(this.surge===step)return;
  const prior=rushFactor(this);this.surge=step;
  const factor=rushFactor(this)/prior;
  // Carry the same missing-health fraction through a surge. New arrivals
  // receive the same multiplier once in pressure(), never on every frame.
  for(const e of this.en){
   e.hp*=factor;e.max*=factor;e.force*=factor;e.speed*=factor;
   if(e.strikePower)e.strikePower*=factor;
  }
  p.book.multiplier=Math.min(Number.MAX_SAFE_INTEGER,2*rushFactor(this));
  this.spawnCD=0;
  this.effect('ring',p.x,p.y,'#ff5775',228)
 }
 // Three independent drums stop on a *choice*. No inventory change until
 // the user takes a card. Store the stops and the remaining free spins.
 rollRewards(p,source,prior=[]){
  const grade=()=>source==='rift'?(Math.random()<.20?4:3):
   Math.max(source==='captain'?1:0,rollTier(Math.min(26,2+Math.floor(rushAge(this)/18)),attr(p,'luck')+14));
  const maxed=p.traits.length>=3;
  const eligible=traitPool(p);
  let pool=this.pool(p).filter(i=>source!=='rift'||items[i][5]>=3);
  const loose=pool.filter(i=>!prior.some(t=>t.item===i));
  if(loose.length>=3)pool=loose;
  const chosen=[],kinds=source==='captain'?[1,1,1]:[0,1,Math.random()<.45?1:0];
  for(let j=0;j<3;j++){
   const tier=grade();
   if(!kinds[j]){
    const item=drawItem(pool,tier,p);
    if(item!==undefined){chosen.push({item,tier:items[item][5]});continue}
   }
   const fresh=eligible.filter(id=>!prior.some(t=>t.trait===id));
   const options=fresh.length?fresh:eligible;
   // The first passive in a sumo chest favours an HP build. No forced
   // choice, extra roll of rarity or fourth slot when the three are full.
   const focus=p.h===2&&!maxed&&!chosen.some(v=>v.trait!=null)?
    options.filter(id=>sumoPillars.has(passiveNames[id][0])):[];
   const id=pick(focus.length?focus:options);
   chosen.push({trait:id,tier});eligible.splice(eligible.indexOf(id),1)
  }
  // A full loadout leaves only three distinct options at a captain.
  // Give one a purple focus, moving it on a spin that would otherwise
  // only reshuffle three blue upgrades. Natural higher rolls still count.
  if(source==='captain'&&maxed&&!chosen.some(v=>v.tier>=2)){
   const priorFocus=prior.find(v=>v.tier>=2)?.trait;
   pick(chosen.filter(v=>v.trait!==priorFocus)).tier=2
  }
  for(let j=2;j>0;j--){const k=Math.floor(Math.random()*(j+1));[chosen[k],chosen[j]]=[chosen[j],chosen[k]]}
  return chosen
 }
 // Keep the saved drum positions, rarity and free spins. Replace only
 // offers no longer legal for this build. No RNG and no owned-item edits.
 refreshRewards(p){
  if(!p.rush)return;
  const pool=this.pool(p);
  const replacement=(id,skip=[])=>pool.find(i=>items[i][5]===items[id][5]&&!skip.includes(i));
  for(const drops of [this.loot,this.rift?.frozen?.loot])for(const l of drops||[]){
   if(validGift(l.item)&&!rushFits(p.h,l.item))l.item=replacement(l.item)??l.item
  }
  if(!rushKit(p)||!this.reel?.options)return;
  const choices=this.reel.options,allowed=traitPool(p);
  for(let j=0;j<choices.length;j++){
   const {item,trait,tier}=choices[j];
   if(item!=null){
    if(claimable(p,item))continue;
    const id=replacement(item,choices.map(v=>v.item));
    if(id!=null){choices[j]={item:id,tier};continue}
   }else if(allowed.includes(trait))continue;
   const next=allowed.find(id=>!choices.some(v=>v.trait===id));
   if(next!=null)choices[j]={trait:next,tier}
  }
 }
 // In Rush the unit of interruption is a visit, not a card. Roll each
 // chest once at pickup and keep the three offers in the run checkpoint.
 // Points and loot can then be spent without a single intervening frame.
 makeRoll(p,box){
  const source=box.source||'field';
  return {options:this.rollRewards(p,source),source,free:3,id:box.id}
 }
 offerChest(p,box){
  if(trialRush(p)){
   (this.lootQueue??=[]).push(this.makeRoll(p,box));
   return this.openFlow(p)
  }
  this.reel=this.makeRoll(p,box);this.opened++;this.phase='reel'
 }
 flowCount(p){
  return p.spare+(this.lootQueue?.length||0)+Number(!!this.reel)
 }
 openFlow(p,manual=false){
  if(!trialRush(p)||this.phase!=='play'||!this.flowCount(p))return;
  // The next UI phase already writes its own checkpoint.
  delete this.flowDirty;
  this.flowAt=this.t;
  this.flowTotal=this.flowCount(p);
  if(!manual)this.flowStops=(this.flowStops||0)+1;
  if(p.spare)return this.action(0,'points');
  this.nextRoll(p)
 }
 nextRoll(p){
  if(!this.lootQueue?.length)return;
  this.reel=this.lootQueue.shift();this.opened++;this.phase='reel';
  // A previous choice or a floor pickup can cap an item or fill the
  // last passive slot. Keep every other offer, its tier and free spins.
  this.refreshRewards(p)
 }
 autoRoll(p,roll){
  // Only repeats explicitly selected by the player. Never spend a rare
  // offer, a captain trophy, a rift reward or a still vacant passive slot.
  if(!this.autoPicks?.length||p.traits.length<3||roll.source!=='field'||
     roll.options.some(v=>v.tier>=2))return false;
  for(const key of this.autoPicks){
   const j=roll.options.findIndex(v=>v.item!=null?
    key==='i'+v.item&&p.it[items[v.item][0]]>0&&claimable(p,v.item):
    key==='p'+v.trait&&p.traits.some(t=>t.id===v.trait));
   if(j<0)continue;
   this.reel=roll;
   this.rewardAction(p,'takeReward',j,true);
   if(this.reel){this.reel=null;return false}
   this.opened++;this.flowNotice=key;return true
  }
  return false
 }
 flowTick(p){
  if(!this.flowCount(p))return;
  if(p.spare&&p.levelAt===this.t)this.flowDirty=true;
  // A weapon mark cannot turn down a new weapon, including a partner
  // suggested by the daily task. Wait for all six weapon slots.
  if(p.spare&&p.ws.length===6&&this.autoPicks?.length){
   if(!p.choices.length)this.choose(p);
   while(p.spare){
    const key=this.autoPicks.find(v=>v[0]==='a'&&p.choices.includes(+v.slice(1)));
    if(!key)break;
    const before=p.spare;this.forgeChoice(p,+key.slice(1),true);
    if(p.spare===before)break;
    this.flowNotice=key;this.flowDirty=true
   }
  }
  const count=this.flowCount(p);
  if(!count)return;
  // Keep the first impression prompt, then leave time for uninterrupted
  // movement. Flush before danger, the surge and entry into another arena.
  const age=rushAge(this);
  if(this.flowAt==null||this.t-this.flowAt>=13-1e-7||count>=4||
     p.hp<=maxhp(p)*.35||age>=rushSeconds-1||
     this.breach&&dist(p,this.breach)<56)this.openFlow(p)
 }
 rewardAction(p,act,n,auto=false){
  const roll=this.reel;
  if(!roll?.options)return;
  if(act==='spin'&&roll.free>0){
   roll.options=this.rollRewards(p,roll.source,roll.options);roll.free--;return
  }
  if(act!=='takeReward'||!smallInt(n,2))return;
  const pick=roll.options[n];
  if(pick.item!==undefined){
   if(!claimable(p,pick.item))return;
   this.addItem(p,pick.item)
  }else{
   const old=maxhp(p),id=pick.trait;
   const held=p.traits.find(t=>t.id===id);
   if(!traitPool(p).includes(id))return;
   const entry=held||{id,points:0,rank:0,tier:0};
   entry.rank++;entry.points+=traitUnits[pick.tier];entry.tier=Math.max(entry.tier,pick.tier);
   if(!held)p.traits.push(entry);
   rebuildGear(p);p.hp=Math.min(maxhp(p),p.hp+Math.max(0,maxhp(p)-old));
   this.effect('ring',p.x,p.y,tiers[pick.tier],105)
  }
  this.reel=null;this.phase='play';
  if(!auto)this.nextRoll(p)
 }
 chooseWeapons(p){
  const available=weaponPool(p);
  p.choices=p.ws.filter(w=>w.r<maxRank).map(w=>w.g);
  const open=available.filter(g=>!p.ws.some(w=>w.g===g));
  if(p.ws.length<slotLimit(p))for(let j=0;j<3&&open.length;j++){
   const i=Math.floor(Math.random()*open.length);
   p.choices.push(open.splice(i,1)[0])
  }
  if(trialRush(p)&&p.h===3&&p.ws.length===1&&[10,17].includes(p.ws[0].g)&&
     p.lv-p.spare+1===2&&available.includes(15)){
   const j=p.choices.indexOf(15);
   if(j>1)p.choices[j]=p.choices[1];
   p.choices[1]=15
  }
  if(this.daily&&typeof Daily!=='undefined')Daily.guide(this,p,available);
  // Once all six max out, level-ups temper the whole arsenal. Capped
  // weapons remain out of the offer pool, even after reload.
  if(!p.choices.length)p.choices.push(-1)
 }
 forgeChoice(p,g,auto=false){
  if(!p.choices.includes(g))return;
  const w=p.ws.find(w=>w.g===g),before=maxhp(p);
  if(g===-1){
   if(p.ws.length<6||p.ws.some(q=>q.r<maxRank))return;
   p.temper=(p.temper||0)+1
  }else if(!canUseWeapon(p,g)||mastered(p,g))return;
  else if(w)this.reinforce(p,w);
  else if(p.ws.length<6)p.ws.push({...weapon(g),cd:.08});
  else return;
  rebuildGear(p);p.hp+=Math.max(0,maxhp(p)-before);
  p.spare--;p.rerolls=0;this.choose(p);
  if(!p.spare&&!auto){this.phase=this.after;this.learner=null;this.nextRoll(p)}
 }
 rushPrize(){
  const p=this.ps[0],j=this.crates.findIndex(c=>dist(p,c)<46);
  if(trialRush(p)){
   let index=j;
   while(index>=0){
    const [box]=this.crates.splice(index,1),roll=this.makeRoll(p,box);
    if(!this.autoRoll(p,roll))(this.lootQueue??=[]).push(roll);
    this.flowDirty=true;
    this.effect('treasure',box.x,box.y,tiers[Math.max(...roll.options.map(v=>v.tier))],2);
    index=this.crates.findIndex(c=>dist(p,c)<46)
   }
   return this.flowTick(p)
  }
  if(j<0)return;
  const [box]=this.crates.splice(j,1);
  if(rushKit(p))return this.offerChest(p,box);
  const pool=this.pool(p);
  const grade=rollTier(Math.min(26,2+Math.floor(this.t/18)),attr(p,'luck')+14);
  // Commit the prize once, before the reveal. A restored reel is read-only.
  const prize=drawItem(pool,grade,p)??pick(pool);
  if(prize==null){earn(p,50);this.restore(p,50);return}
  const strip=[];
  for(let k=0;k<13;k++)strip.push(k===10||!pool.length?prize:pool.splice(Math.floor(rand(0,pool.length)),1)[0]);
  this.addItem(p,prize);this.effect('treasure',box.x,box.y,tiers[items[prize][5]],items[prize][5],prize);
  this.reel={strip,prize,id:box.id};this.opened++;this.phase='reel'
 }
 level(p){
  p.lv++;p.spare++;if(mutated(p,21))earn(p,6);p.levelAt=this.t;
  if(p.it.acorn){const prev=maxhp(p);p.up.hp=(p.up.hp||0)+4;p.hp+=maxhp(p)-prev;p.wearVersion=(p.wearVersion||0)+1}
  if(p.it.emberSoup)this.restore(p,15);
  this.effect('ring',p.x,p.y,'#6ffeff',70)
 }
 // A level in Rush may offer a new arm or a rank. Only owned arms are
 // offered at capacity. No maxed arm can appear, even via a reroll.
 draftArm(p,level){
  const pool=weaponPool(p),held=pool.filter(g=>p.ws.some(w=>w.g===g));
  const list=p.ws.length>=8||held.length&&Math.random()<.44?held:pool;
  if(!list.length||Math.random()>.74)return null;
  const g=pick(list),owned=p.ws.find(w=>w.g===g);
  return {g,r:owned?owned.r+1:Math.min(3,rollTier(level,attr(p,'luck')))}
 }
 takeArm(p,n){
  const offer=p.draft;
  if(!offer||offer.g!==n||mastered(p,n)||!canUseWeapon(p,n))return false;
  const held=p.ws.find(w=>w.g===n);
  if(held)this.reinforce(p,held);
  else if(p.ws.length<8){p.ws.push(weapon(n,offer.r));p.slots=Math.max(p.slots,p.ws.length)}
  else return false;
  return true
 }
 startWave(){
  this.wave++;this.world=this.mode===0?this.start:mod(this.start+Math.floor((this.wave-1)/10),4);
  this.phase='play';this.time=0;this.collection=null;this.en=[];this.shots=[];this.loot=[];this.pets=[];this.pools=[];this.traps=[];this.echoes=[];this.flights=[];this.blasts=[];this.fx=[];
  this.dur=this.siege?60:this.rush?rushSeconds:Math.min(34,21+this.wave);this.spawnCD=.4;this.bossIn=this.wave%5===0;this.elite=this.wave%((this.mode===0)?20:10)===0;
  this.d=this.wave;this.nextCrown=0;
  this.formation=formationFor(this.wave);
  this.nextHeavy=.4;this.nextShell=this.wave<rangedWave?this.dur+1:[3.2,2.75,2.38,2][this.difficulty];this.volley=0;this.shells=[];
  this.nextLeader=this.wave>=4-difficulties[this.difficulty].advance?this.dur*.31:this.dur+1;
  this.prepareWave();
  for(const p of this.ps){
   if(this.trio){p.escorts=p.reserves=null}
   p.x=320+p.id*55;p.y=320;p.ready=false;p.cd=p.special=p.jump=0;p.inv=1;p.guard=0;p.planted=0;p.advancing=false;p.heat=0;p.compass=8;
   p.afters=0;p.bladeAt=0;p.quarry=-1;p.huntUntil=0;
   // Per-wave relics use one timer per owner, including in local co-op.
   p.drops??=0;p.waveDrops=0;p.nextDrop=1;
   p.mine=1.2;p.tide=5;p.trail=0;p.claws=.35;p.drainCD=0;
   p.escape=0;p.dark=0;p.unhurt=0;p.frozen=false;p.near=0;
   p.echoPalm=.6;p.thunderPalm=.4;
   if(p.it.tower&&p.h!==2)this.pets.push({owner:p.id,k:2,x:p.x+42,y:p.y+23,a:0,life:9999,cd:.4});
   if(p.it.mirrorbot&&p.h!==2)this.pets.push({owner:p.id,k:3,x:p.x-48,y:p.y,a:0,life:9999,cd:.6});
   if(p.it.nurse)this.pets.push({owner:p.id,k:4,x:p.x,y:p.y-68,a:0,life:9999,cd:5});
   earn(p,interest(p));
   p.hp=Math.min(maxhp(p),Math.max(1,p.hp)+(this.wave>1?Math.ceil(maxhp(p)*.23):0));p.ws=p.ws.map(w=>({...weapon(w.g,w.r),n:w.n||0}));
   formColumn(p,this.t);
  }
  for(const p of this.ps)for(let i=0;i<p.it.bait*4;i++)this.arrive(TAU*(i+.25)/(4*p.it.bait),0,2);
  for(let j=0;j<this.oaths;j++){
   const e=this.arrive(-1.5+j*2,0,2,true);
   if(e){e.warden=true;e.hp=e.max=e.max*3;e.rad=42;e.speed*=1.2}
  }
  for(const p of this.ps)if(p.h===3){
   p.overdrive=p.dome=p.screenHP=0;
   this.refreshBattery(p)
  }
  this.startField();
  const opening=(this.rush||this.siege?16:firstTrip(this)?soloEngineer(this.ps[0])?22:16:openingCount)*this.crowd;
  for(let i=0;i<opening;i++){
   const a=(i+rand(-.18,.18))*TAU/opening;
   // Stagger two rings just beyond the camera perimeter.
   this.arrive(a,i%2?27:0,i%openingCount===7||i%openingCount===21?1:0)
  }
 }
 effect(k,x,y,c='',r=0,b=0){const f={id:++this.fxid,k,x,y,c,r,b,t:this.t};this.fx.push(f);if(this.fx.length>165)this.fx.shift();return f}
 // Power is sampled only as a unit enters. Levelling never refills live
 // targets. Fixed thresholds leave most of a good build's advantage intact.
 trialPressure(p){
  const factor=rushFactor(this),minutes=clamp(rushAge(this)/60,0,5);
  const level=Math.max(0,p.lv-1),tier=this.difficulty;
  const profile=[.86,.94,1,1.08][tier];
  const strength=this.measuredLoad(p).strength;
  const budget=[84,70,51,59,85][p.h];
  const surplus=Math.sqrt(Math.max(1,strength/budget))-1;
  const growth=1+.18*minutes+.053*minutes*minutes;
  const levelScale=1+.038*Math.min(level,20)+.012*Math.max(0,level-20);
  const build=1+.21*Math.min(4,surplus);
  const bulk=Math.max(0,maxhp(p)/heroes[p.h][6]-1);
  // Permanent investment buys a real lead, while the increment in enemy
  // HP is logarithmic. Ignore wallet and loot-radius ranks completely.
  const sum=v=>v.reduce((a,n)=>a+n,0);
  const profilePower=Math.log1p(.003*baseValue(1,p.core[1])+.01*echoPct(p,1)+
    .007*sum(p.path)+.008*sum(p.study)+.0015*sum(p.perks)+.0007*sum(p.minor));
  // Hero damage already feeds measuredLoad. Keep the second (permanent)
  // scaling term small so training buys an advantage even on Nightmare.
  const tuned=currentRush(p);
  const challenge=(tuned?[.04,.1,.14,.18]:[.08,.23,.38,.78])[tier];
  const bulkCost=tuned?(tier===3?.2:.12):(tier===3?.42:.17);
  const profileCost=tier===3?(tuned?.1:.54):0;
  const guard=Math.max(0,flatGuard(p));
  return {
   load:build-1,health:factor*profile*growth*levelScale*build*(1+challenge*profilePower),
   force:factor*(1+.11*minutes+.008*level+bulkCost*Math.sqrt(bulk)+profileCost*profilePower+(tuned?.012:.026)*guard)*[.87,.94,1,1.12][tier],
   pace:factor*(1+.036*minutes+.03*Math.min(1.8,surplus)+.015*tier+(tuned?0:.065*Math.min(1,profilePower))),reload:1
  }
 }
 pressure(){
  if(trialRush(this.ps[0]))return this.trialPressure(this.ps[0]);
  const party=this.ps.reduce((sum,p)=>sum+p.lv-1,0)/this.ps.length;
  const levels=.041*Math.min(20,party)+.012*Math.min(50,Math.max(0,party-20));
  const stage=Math.max(0,this.d-2),load=engineerPressure(this.ps[0]);
  const heat=clamp((waveFraction(this)-.45)/.55,0,1);
  const age=this.d-1,depth=endlessDepth(this.mode,this.d);
  const opening=huntClock(this)&&!soloEngineer(this.ps[0])?.82+.18*warmup(this):1;
  const surgeFactor=this.rush?rushFactor(this):1;
  const levelScale=this.rush?1+.054*Math.min(party,20)+.018*Math.max(0,party-20):levelHealth(party);
  const growth=this.rush?(1+.12*age+.014*age*age):waveHealth(age);
  const surge=Math.min(3.15,Math.max(0,this.d-3)*.154)*[.52,1,1.16,1.30][this.difficulty];
  // Keep the first three waves unchanged, ramp each reinforcement only
  // once and cap the adjustment at the tenth wave.
  const lateSiege=this.siege&&this.ps[0].book?.ruleset===280?
   clamp((this.wave-4+waveFraction(this))/6,0,1)*[0,.05,.11,.18][this.difficulty]:0;
  return {
   // One curve for waves, instead of multiplying several polynomial ramps.
   load,health:surgeFactor*opening*levelScale*growth*(1+heat*.22)*(1+.46*load)*(1+lateSiege),
   force:surgeFactor*(1+.23*levels+.019*stage+heat*.14)*(1+.1*depth)*(1+.09*load),
   pace:surgeFactor*(1+.055*levels+.058*surge+.12*depth/(2+depth))*(1+.2*load)*(1+lateSiege*.45),
   reload:1+.12*depth
  }
 }
 cancelAttacks(e){
  e.target=null;delete e.dash;
  // In-place expiry also stops a shot later in the current bullet iterator.
  let bullets=false;
  for(const s of this.shots)if(s.enemy&&s.from===e.id){s.t=0;bullets=true}
  if(bullets)this.shots=this.shots.filter(s=>s.t>0);
  if(this.shells.some(z=>z.from===e.id)){
   for(const z of this.shells)if(z.from===e.id)z.t=-999;
   this.shells=this.shells.filter(z=>z.from!==e.id);
   for(const p of this.ps)if(!this.shells.some(z=>inFire(p,z)||z.beam&&z.t<=0&&onRail(p,z)))p.heat=0
  }
 }
 bombard(e,p,cutoff=false){
  if(e.airUntil>this.t||e.blindUntil>this.t||e.charmedUntil>this.t)return;
  if(this.d<rangedWave||e.hp<=0||this.shells.length>=6||!p||p.hp<=0||!clearShot(this,e,p))return;
  const profile=difficulties[this.difficulty],span=profile.warning;
  const radius=42+this.difficulty*3+(this.formation===2?5:0);
  // Only a late elite mortar may ignite the ground. Its occasional
  // second line leaves a safe gap between the blast and the cutoff.
  const elite=!!(this.d>=eliteWave&&e.gunner&&e.elite);
  const hot=elite&&this.difficulty>0,beam=elite&&!hot;
  const line=hot&&cutoff?Math.atan2(p.dy,p.dx):undefined;
  const gap=line!==undefined?Math.min(211,144+(this.d-3)*4.6):undefined;
  const heat=elite?1+Math.min(2,(this.d-5)*.092):1;
  this.shells.push({from:e.id,limit:this.rush?threatRange(e):undefined,x:p.x,y:p.y,ox:e.x,oy:e.y,r:radius,t:span,span,line,gap,hot,beam,
   n:(24+this.d*1.25)*heat*e.force*(hasRule(this,'frailty')?2:1),tick:0});
  if(e.gunner)e.shoot=profile.interval+.85
 }
 artillery(dt){
  if(!this.shells.length)return;
  for(const z of this.shells){
   if(this.rush&&z.t>0){
    const e=this.en.find(v=>v.id===z.from);
    if(!clearShot(this,e,this.ps[0])||!inView({x:z.ox,y:z.oy},viewRect(this,0,-6))){z.t=-999;continue}
    z.limit=threatRange(e)
   }
   z.t-=dt
  }
  // One exposure clock per player, even where volleys overlap. Safe ground
  // resets it immediately. A stationary player outside a fire is safe.
  if(this.d>=eliteWave)for(const p of this.ps){
   let inside=0;
   // If a shell landed during this step, exclude the time before impact.
   if(p.hp>0)for(const z of this.shells){
    if(inFire(p,z)||z.beam&&z.t<=0&&z.t> -emberLife(z)&&onRail(p,z))inside=Math.max(inside,-z.t)
   }
   p.heat=inside>0?Math.min(this.difficulty?fireDuration:beamDuration,(p.heat||0)+Math.min(dt,inside)):0
  }
  for(const z of this.shells){
   if(z.t>0||z.t<=-emberLife(z))continue;
   if(!z.hot&&!z.beam){
    if(!z.tick){
     for(const p of this.ps)if(p.hp>0&&onRail(p,z))this.damage(p,z.n*1.2);
     z.tick=1
    }
    continue
   }
   if(z.hot&&z.tick===0)this.effect('boom',z.x,z.y,'#ff4f54',z.r);
   // Only continuous exposure can overheat. The initial hit always allows a dodge.
   if(z.tick<(z.beam?7:5)&&-z.t>=z.tick*.88){
    for(const p of this.ps)if(p.hp>0){
     const hit=z.beam?onRail(p,z):dist(p,z)<z.r;
     if(hit){
      const searing=z.tick>0&&p.heat>=overheatAt;
      const scale=searing?.76+.65*(p.heat-overheatAt):z.tick?.46:1;
      this.damage(p,z.n*scale,searing)
     }
     else if(!z.tick&&onBarrage(p,z))this.damage(p,z.n*1.2)
    }
    if(z.tick===0&&z.line!==undefined){
     const a=z.line,dx=cos(a),dy=sin(a),x=z.x+dx*barrageGap(z),y=z.y+dy*barrageGap(z);
     this.effect('zap',x-dy*barrageHalf,y+dx*barrageHalf,'#ca83ff',x+dy*barrageHalf,y-dx*barrageHalf)
    }
    z.tick++
   }
  }
  this.shells=this.shells.filter(z=>z.t> -emberLife(z))
 }
 nextVolley(){
  const depth=endlessDepth(this.mode,this.d);
  const base=difficulties[this.difficulty].interval-(this.formation===2?.44:0)-Math.min(.56,this.d*.03);
  this.volley++;
  const standard=Math.max(2.65,base)-.45*depth/(1+depth);
  this.nextShell=this.time+Math.max(2,standard*(1-.18*engineerPressure(this.ps[0])))
 }
 huntFlanks(p){
  // Two slow, armoured packs leave a route towards the nearest crate.
  // Spawn them beyond the viewport just like the normal swarm. No hidden
  // penalty for standing still, no ranged attack or catch-up acceleration.
  this.flankAt=this.time+13;
  const box=this.nearest(p,this.crates);
  const heading=box?angle(p,box):p.advancing?Math.atan2(p.dy,p.dx):rand(0,TAU);
  for(const side of [-1,1])for(let i=0;i<3;i++){
   const guard=this.arrive(heading+side*(.81+.69*i),8,2,true,p);
   guard.role=4;guard.plates=3;guard.rad=19;
   guard.hp=guard.max=Math.round(guard.max*3.1);
   guard.speed*=1.42
  }
 }
 reinforcements(){
  const diff=difficulties[this.difficulty],d=this.d,f=this.formation;
  const party=this.ps.filter(p=>p.hp>0);
  if(!party.length)return;
  const band=d+diff.advance,late=waveFraction(this)>.72;
  const count=squadSize(this);
  const rangedUnlocked=this.d>=rangedWave;
  const squad=rangedUnlocked&&this.time>=this.nextShell&&(this.rush||this.route||this.time+diff.warning<this.dur);
  // Starting in the second set of ten waves, every other squad is elite.
  // On the deeper endless waves one extra squad per six brings a mortar.
  const veteran=d>=eliteWave&&(this.volley%2===0||this.mode===2&&d>(this.difficulty?40:20)&&this.volley%6===3);
  const cross=this.volley%4>=2;
  const leader=this.time>=this.nextLeader&&crownSlot(this)&&(!huntClock(this)||d>=4-diff.advance);
  // Early pressure is visible, walkable and strictly contact based.
  // Slow bruisers from opposite sides split the coverage of a cone.
  // Only the finite solo opening gets pairs. Their stride never changes.
  // From the second pack onward, split the lane with two unmistakable
  // shield bearers. The player can step through the gap or turn away.
  const lead=party[0];
  if(currentRush(lead)&&this.difficulty===1&&this.time<120&&this.time>=(this.flankAt||14)&&
    this.en.length<=swarmLimit-6&&this.kin<0)this.huntFlanks(lead);
  if(trialRush(lead)&&this.difficulty>=2&&this.time>=(this.pincerAt||13)&&this.en.length<swarmLimit-2&&this.kin<0){
   const a=lead.advancing?Math.atan2(lead.dy,lead.dx):rand(0,TAU);
   const threat=this.pressure().load;
   this.pincerAt=this.time+(this.difficulty===3?11.5-Math.min(4,threat*11):16);
   const shift=this.volley%2?-.1:.1;
   for(const side of [-1,1]){
    const sentry=this.arrive(a+shift+.29*side,6,2,true,lead);
    sentry.rad=19;sentry.hp=sentry.max=Math.round(sentry.hp*1.38);
    sentry.plates=1+Math.min(2,Math.floor(threat*6));sentry.role=4;sentry.speed*=1.68;
    sentry.intercept=true;
    if(this.difficulty===3)sentry.cd=0
   }
  }
  if(!rangedUnlocked&&this.time>=this.nextHeavy&&this.en.length<swarmLimit&&this.kin<0){
   this.nextHeavy+=2.5/initialFlow(this);
   const flank=!this.rush&&!this.route&&this.ps[0].solo&&this.difficulty>0;
   const a=flank?rand(-.52,.52)+(Math.floor(this.time/2.5)%2)*Math.PI:rand(0,TAU);
   const pair=flank&&d<=3&&this.time>2&&this.time<10;
   for(let j=0;j<=(pair?1:0)&&this.en.length<swarmLimit;j++){
    const tank=this.arrive(a+j*Math.PI,0,2,true);
    tank.hp=tank.max=tank.max*(this.rush?1.65:flank?3.15:huntClock(this)?1.5+1.2*warmup(this):2.7);tank.rad=19;tank.speed*=1.12
   }
  }
  let made=0;
  for(let i=0;i<count&&this.en.length<swarmLimit;i++){
   const q=party[(this.volley+i)%party.length];
   const guide=q.motion>.4&&Math.random()<(trialRush(q)?.55:f===1?.64:.49);
   const a=guide?Math.atan2(q.dy,q.dx)+rand(-1.13,1.13):rand(0,TAU);
   const chance=Math.random(),heavy=band>=3?(f===3?.24:.105):0;
   const ranged=rangedUnlocked&&band>=3?(f===2?.23:.082):0;
   const fast=this.time>4||band>1?(f===1?.41:.2):0;
   const gunner=squad&&i<party.length;
   const kind=gunner?3:chance<heavy?2:chance<heavy+ranged?3:chance<heavy+ranged+fast?1:0;
   const e=this.arrive(a,gunner?0:8,kind,false,q);
   if(!e)break;
   if(gunner){
    e.gunner=true;e.speed*=.66;e.hp=e.max=e.max*(1.33+.66*engineerPressure(this.ps[0]));
    if(veteran&&!e.elite&&crownSlot(this)){e.elite=true;e.hp=e.max=e.max*1.45;e.force*=1.2}
    if(!this.rush)this.bombard(e,q,cross);
    made++
   }else if(leader&&this.nextLeader<=this.time&&crownSlot(this)){
    e.chief=true;e.hp=e.max=e.max*(3.8+.35*this.difficulty);
    e.force*=1.22;e.speed*=1.09;e.rad=(e.rad+3)*2;
    this.nextLeader=this.ps.length===1?this.time+Math.max(12,20-.24*d):this.nextLeader+Math.max(4.8,10-this.difficulty*1.5-.15*d)
   }else if(rangedUnlocked&&e.kind===1&&Math.random()<(f===1?.32:.13)){
    e.rush=true;e.hp=e.max=e.max*3.2
   }
   this.decorate(e)
  }
  // At the mobile population limit, call on a living shooter instead of
  // spawning past the limit or silently cancelling the scheduled volley.
  if(squad&&made<party.length&&!this.rush){
   const spotter=this.en.find(e=>e.gunner&&e.elite&&e.hp>0&&e.stasis<=0)||
    this.en.find(e=>e.hp>0&&e.stasis<=0&&(e.gunner||e.kind===3||e.boss));
   if(spotter)while(made<party.length)this.bombard(spotter,party[(this.volley+made++)%party.length],cross)
  }
  if(made||this.rush&&squad)this.nextVolley();
  const surge=late?1.19:f===0&&this.time>4&&this.time<8?1.18:1;
  this.spawnCD=.91*clamp(.59-.034*d,.24,.55)*rand(.74,1.19)/(diff.rate*surge*initialFlow(this)*(1+.1*engineerPressure(this.ps[0])))
 }
 arrive(a,extra,kind,unique=false,target=null){
  const p=target??pick(this.ps.filter(p=>p.hp>0));if(!p)return;
  const pad=p.solo?(kind===4?212:66):(kind===4?156:43);
  const o=entryPoint(this,p,a,pad+extra);
  const e=this.spawn(a,0,kind,unique,p);e.x=o.x;e.y=o.y;
  // Spawn outside the viewport. The very first stride uses the same
  // pursuit speed as every other stride, including on tall phone screens.
  return e
 }
 // Low-level actor constructor. Live enemies always enter through arrive().
 spawn(a,d,kind,unique=false,target=null,sleeping=false){
  if(kind!==4&&!unique&&this.kin>=0)kind=this.kin;
  let p=target??pick(this.ps.filter(p=>p.hp>0));if(!p)return;
  const boss=kind===4;
  let hp=[29,20,72,43,330][kind]*(this.ps.length===2?1.45:1)*hpScale;
  const scale=this.pressure(),profile=difficulties[this.difficulty];
  hp*=scale.health*profile.hp;
  if(boss)hp*=(1+Math.min(3,(this.d-1)*.62))*(this.elite?1.24:1);
  const elite=hasRule(this,'honor')&&crownOpen(this),biome=hasRule(this,'dissonance')?Math.floor(rand(0,4)):undefined;
  const foreign=biome!==undefined&&biome!==this.world;
  hp*=(elite?1.45:1)*(1+this.evolution[0]*.14)*(foreign&&biome===0?1.2:1)/(boss||unique?1:this.crowd);
  const biomeSpeed=(biome??this.world)===1&&kind===1?1.1:1;
  const speed=biomeSpeed*[41,75,32,48,56][kind]*rand(.9,1.12)*Math.min(2,1+.025*this.d)*(1+this.evolution[1]*.07)*(foreign&&biome===1?1.25:1)*scale.pace*profile.speed;
  const force=(elite?1.2:1)*(1+this.evolution[2]*.11)*(foreign&&biome===2?1.25:1)*scale.force*profile.hit;
  const reload=((biome??this.world)===3&&kind===3?1.15:1)*(1+this.evolution[3]*.14+(foreign&&biome===3?.45:0))*profile.speed*scale.reload;
  let e={id:++this.uid,kind,boss,elite,biome,force,reload,hp,max:hp,x:p.x+d*cos(a),y:p.y+d*sin(a),rad:[12,10,17,13,this.elite?96:78][kind],speed,phase:rand(0,6),face:1,hit:0,fire:0,ice:0,tick:0,cd:boss?2:rand(2.2,4),knx:0,kny:0,blade:0,
   stasis:0,mark:0,thermal:0,poison:0,doses:0,toxicTick:0,toxin:0,source:0,burn:0,arson:0,target:null,shoot:kind===3&&!boss?Math.max(.54,1-.044*this.wave):1};
  if(boss&&this.mode===2&&this.wave>20){
   e.ward=wardTime;e.cd=.7;e.shoot=.55
  }
  keepSpawnInside(e,p);if(!sleeping)this.en.push(e);return e;
 }
 // Range is still measured from the muzzle, turret, pet or melee reach.
 // A moving player leads attacks into a 120° sector centred on the stick.
 // The hero is the sector origin even for a turret left behind on the map.
 aimEnemy(p,o,range,kind='device',skip=null){
  const ahead=p.advancing??p.motion>.1;
  let best=null,nearest=Infinity,front=null,lead=Infinity;
  const r2=range*range;
  for(const e of this.en){
   if(e.hp<=0||skip?.includes(e.id))continue;
   const x=e.x-p.x,y=e.y-p.y,dx=e.x-o.x,dy=e.y-o.y;
   const d2=dx*dx+dy*dy,fromHero=x*x+y*y;
   const reach=e.boss||e.warden||e.chief?(range+e.rad)**2:r2;
   if(kind==='gun'?x*x+y*y*.57>reach:kind==='melee'?d2>(range+e.rad)**2:d2>=reach)continue;
   // The second guardian is a deliberate target. Keep the existing range,
   // and only prefer it when the stick actually points toward the mark.
   if(e.keeper&&this.wave===2&&this.route?.portal?.guard===e.id&&p.book?.ruleset===280&&ahead&&kind!=='device'){
    const dot=x*p.dx+y*p.dy;
    if(dot>0&&4*dot*dot>=(kind==='melee'?1:3)*fromHero)return e
   }
   if(d2<nearest){best=e;nearest=d2}
   if(!ahead||fromHero>=lead)continue;
   const dot=x*p.dx+y*p.dy;
   if(dot>0&&4*dot*dot>=fromHero){front=e;lead=fromHero}
  }
  return front||best
 }
 nearest(o,list=this.en,skip=null,range=Infinity){
  let best=null,dd=range*range;
  for(let e of list){if(e.hp<=0||skip?.includes(e.id))continue;
   let d=(o.x-e.x)**2+(o.y-e.y)**2;if(d<dd){best=e;dd=d}}
  return best
 }
 bomb(p,x,y,r,dmg,col='#ff9644',knock=0,kind='blast',bonusScale=1,source=''){
  r=areaAt(p,r+5*p.it.blast);this.effect('boom',x,y,col,r);
  if(hasRule(this,'chaos')&&kind==='blast')for(const q of this.ps)if(dist({x,y},q)<r)this.damage(q,Math.max(2,dmg*.18));
  for(let e of this.en)if(e.hp>0&&Math.abs(x-e.x)<r+e.rad&&Math.hypot(x-e.x,y-e.y)<r+e.rad){
   if(knock){const a=Math.atan2(e.y-y,e.x-x);e.knx=cos(a)*knock;e.kny=sin(a)*knock}
   const before=e.hp;
   this.hurt(p,e,dmg,false,kind,0,bonusScale);
   if(source==='gas'&&p.battle&&e.hp<before){
    p.battle.gas+=before-Math.max(0,e.hp);
    if(!e.gasTarget){p.battle.gasTargets++;e.gasTarget=true}
   }
  }
 }
 poison(p,e,strength){
  if(e.hp<=0)return;
  // A fresh dose refreshes the stack. Keep its damage bounded for rapid fire.
  e.doses=e.poison>0?Math.min(p.it.vial?8:5,e.doses+1):1;
  e.toxin=Math.max(e.poison>0?e.toxin:0,strength);
  if(!(e.poison>0))e.toxicTick=.5;
  e.poison=(p.it.vial?5:3)+linger(p);e.source=p.id
 }
 hazards(dt){
  this.trapStep(dt);
  for(const pool of this.pools){
   pool.life-=dt;pool.tick-=dt;
   if(pool.tick<=0&&pool.life>0){
    const p=this.ps[pool.owner];pool.tick+=.6;
    for(const e of this.en)if(e.hp>0&&dist(e,pool)<pool.r+e.rad)this.poison(p,e,4*p.it.sludge)
   }
  }
  if(this.pools.length)this.pools=this.pools.filter(a=>a.life>0);
  while(this.echoes.length&&this.echoes[0].at<=this.t){
   const v=this.echoes.shift();
   const p=this.ps[v.owner];if(p.hp<=0)continue;
   if(v.kind===1){this.strike(p,{...v,off:true});continue}
   if(v.kind===2){this.runDevice(p,v);continue}
   if(this.shots.length>=240)continue;
   this.launch(p,v,v.a,v.g,v.n,v.crit,v.boost,false,v.chill);
   this.effect('ring',v.x,v.y,'#ad81ff',14)
  }
 }
 hurt(p,e,n,crit=false,kind='normal',hpBonus=0,bonusScale=1){
  if(!e||e.hp<=0||!p)return;
  const it=p.it;
  if(e.plates>0&&n>0&&['normal','mech','melee','plasma','shock'].includes(kind)){
   e.plates--;this.effect('ring',e.x,e.y,'#89cbff',29);
   n*=.16
  }
  // On-hit additions use the same fraction as the device that fired.
  // Timed procs and once-per-target effects have their own budgets.
  if(traitLevel(p,'pest'))n*=1+marksPower(p)*.01*traitLevel(p,'pest')*targetMarks(e);
  if(it.heartcore&&(kind==='fire'||kind==='shock'||kind==='poison'))n+=3*bonusScale;
  if(n>0)n+=schoolHit(p,kind)*bonusScale;
  if(n>0)n=n*hitBonus(p,e,crit,kind)+hitPoints(p,e,crit,kind)*bonusScale;
  if(crit&&it.lure)e.mark=4;
  if(p.glass)n*=5;
  // Overtime is a duel. The boss continues attacking, but its defence
  // crumbles so underpowered loadouts are not stuck chipping at it forever.
  if((e.hoarder||e.keeper&&this.route?.portal)&&this.d>20){
   const overtime=Math.max(0,this.t-(e.awoke??this.route.portal.called)-20);
   n*=1+(overtime/12)**2
  }
  // The quoted fractions of remaining life do not scale with damage buffs.
  if(crit&&it.abyss)n+=healthSlice(p,e,'abyss',this.t,.03);
  n+=hpBonus;
  // The blue half of a late boss's bar is protected only during its entrance.
  if(e.ward>0){
   n=Math.min(n,e.hp-e.max*.5);
   if(n<=0)return
  }
  if(n>0&&p.traits?.length&&p.hp>0&&p.hp<maxhp(p)){
   const share=traitLeech(p);
   if(share){
    const limit=traitLeechLimit(p);
    p.lifebank=Math.min(limit,(p.lifebank??limit)+Math.max(0,this.t-(p.lifeAt??this.t))*limit);
    p.lifeAt=this.t;
    const draw=Math.min(p.lifebank,Math.min(n,Math.max(0,e.hp))*share);
    p.lifebank-=draw;p.siphoned=(p.siphoned||0)+draw;
    const whole=Math.floor(p.siphoned);
    if(whole){p.siphoned-=whole;this.restore(p,whole)}
   }
  }
  if(n>0){
   if(e.riftGuard&&this.rift)this.rift.lastHit=this.rift.age;
   if(p.battle){
    p.battle.damage+=Math.min(n,e.hp);
    if(!e.counted){e.counted=true;p.battle.targets++}
   }
  }
  e.hp-=n;e.hit=.081;
  this.effect('hit',e.x+rand(-6,6),e.y-e.rad,crit?powerColors.crit:powerColors[kind],Math.max(1,Math.round(n)),crit?1:0);
  if(e.hp>0)return;
  this.cancelAttacks(e);p.kills++;
  if(this.daily&&typeof Daily!=='undefined')Daily.event(this,'kill');
  if(e.riftGuard||e.captain){
   if(e.captain){
    this.crates.push({x:e.x,y:e.y,id:++this.uid,at:this.t,source:'captain'});
    this.effect('treasure',e.x,e.y,'#bf8bff',2)
   }
   this.effect('pop',e.x,e.y,'#eb94fe',e.rad);return
  }
  this.onSlain(p,e);
  if(p.convoy&&p.it.dogChain&&p.quarry===e.id&&p.huntUntil>this.t){
   const next=this.nearest(e,this.en,[e.id],180);
   if(next&&this.readyAt(p,'dogChain',1)){
    this.designate(p,next);this.columnRocket(p,e,next,26)
   }
  }
  if(it.firstAid&&p.kills%10===0)this.restore(p,3);
  const gate=this.route?.portal;
  if(e.keeper&&gate?.guard===e.id&&gate.state===1){
   gate.state=2;gate.won=this.t;this.effect('ring',gate.x,gate.y,'#7fffd5',125)
  }
  // Mutagen is a separate roll on every credited kill. It is never gated
  // by the late-wave thinning of experience drops or by the coin roll.
  if(!this.rush&&Math.random()<mutagenChance){
   p.mutagen++;p.mutagenWave++;this.effect('mutagen',e.x,e.y,'#91ffc6',p.id)
  }
  if(sparkRoll(p.book)){
   p.book.drops++;this.effect('spark',e.x,e.y,'#8dffee',p.id)
  }
  const boss=e.boss, worth=boss?9:e.chief?5:e.kind===2?3:1;
  if(it.mist&&e.poison>0)for(const z of this.en)if(z.hp>0&&dist(e,z)<=90)this.poison(p,z,e.toxin||4);
  if(e.fire>0){
   if(it.wick)this.jumpFire(p,e,true);
   else if(e.leapAt)this.jumpFire(this.ps[e.arson],e,false)
  }
  if(it.snow&&(e.ice>0||e.stasis>0))this.blasts.push([p,e.x,e.y,63,38*it.snow,powerColors.ice,0,'ice']);
  if(it.meteor&&p.kills%12===0){
   for(let i=0;i<3;i++){
    const aim=this.nearest({x:e.x+cos(i*2.1)*118,y:e.y+sin(i*2.1)*118});
    if(aim)this.blasts.push([p,aim.x,aim.y,72,55*it.meteor,'#ff8f64'])
   }
  }
  if(crit&&it.ribbon&&chargeItem(p,'ribbon',1)){earn(p,it.ribbon);this.effect('float',e.x,e.y,powerColors.money,it.ribbon,3)}
  if(it.sludge){
   p.slain=((p.slain||0)+1)%5;
   if(!p.slain){
    if(this.pools.length>=8)this.pools.shift();
    this.pools.push({x:e.x,y:e.y,r:53,life:3,tick:0,owner:p.id});
    this.effect('ring',e.x,e.y,powerColors.poison,53)
   }
  }
  if(it.leech&&chargeItem(p,'leech',1))this.restore(p,it.leech);
  this.effect('pop',e.x,e.y,worlds[this.world][7],e.rad);
  // Keep the opening and all bosses generous. Later hordes award loot in
  // groups so hundreds of kills don't trigger a stream of level-up screens.
  // Per-player counters keep one partner from using up the other's drops.
  if(boss||e.warden||e.chief||e.copy!==undefined||--p.nextDrop<=0){
   p.drops++;
   const l={x:e.x,y:e.y,v:worth,g:boss?15:e.chief?6:Math.random()<(e.elite?.62:.46)?worth:0,age:0,pull:!!it.pollen||!!it.hook&&p.drops%3===0};
   if(this.siege)l.v=0;
   if(e.hoarder&&huntClock(this))this.dropChest(e,p);
   else this.treasure(p,l,e);
   if(!this.siege||l.g||l.item!==undefined||l.boost!==undefined)this.loot.push(l);
   if(!boss){
    p.waveDrops++;
    p.nextDrop=this.wave<=5?1:3**Math.min(4,Math.floor(p.waveDrops/60))
   }
  }
  this.remnants(e);
  if(boss||chargeItem(p,'frag'))this.blasts.push([p,e.x,e.y,boss?118:56,boss?100:19+4*it.frag,'#ff8536']);
  else if(crit||p.kills%4===0)this.effect('boom',e.x,e.y,crit?'#ffce40':'#ff7e35',crit?43:31);
  if(e.keeper&&gate?.guard===e.id&&huntClock(this))this.enterGate(p)
 }
 restore(p,n){
  if(p.hp<=0||p.hp>=maxhp(p)||scorched(this,p))return;
  if(!Number.isFinite(n)||n<=0)return;
  const healed=Math.min(n,maxhp(p)-p.hp);
  if(p.battle)p.battle.healing+=healed;
  p.hp+=healed;
  if(traitLevel(p,'blood'))p.bloodFed+=healed;
  if(p.it.scripture){
   p.verse=(p.verse||0)+healed;
   while(p.verse>=15){p.verse-=15;this.blasts.push([p,p.x,p.y,120,32,'#ffe394',35,'shock'])}
  }
  this.effect('float',p.x-17,p.y-42,powerColors.heal,healed,1)
 }
 freeze(p,range,seconds){
  range=areaAt(p,range);this.effect('ring',p.x,p.y,powerColors.ice,range);
  for(const e of this.en)if(e.hp>0&&dist(e,p)<range){
   if(e.boss)e.ice=Math.max(e.ice,seconds);else e.stasis=Math.max(e.stasis||0,seconds)
  }
 }
 jumpFire(p,e,wick){
  if(!wick){
   if(!e.leapAt||this.t<(p.proc.spread||0))return;
   e.leapAt=0
  }
  let target=null,best=(wick?95:68)**2;
  for(const q of this.en){
   if(q===e||q.hp<=0||q.fire>0||q.emberAt)continue;
   const d=(q.x-e.x)**2+(q.y-e.y)**2;
   if(d<best){target=q;best=d}
  }
  if(!target)return;
  if(!wick)p.proc.spread=this.t+.3;
  target.emberAt=this.t+.25;target.emberOwner=p.id;
  target.emberDamage=(e.burn||6)*(wick?1:.5);target.fullEmber=wick;
  this.effect('kindle',e.x,e.y-8,'#ff8536',target.x,target.y-5).to=target.id
 }
 ignite(p,e,n,secondary=false){
  if(e.hp<=0)return;
  const fresh=!(e.fire>0);
  if(fresh||n>e.burn)delete e.manta;
  if(fresh){e.tick=.01;e.leapAt=secondary?0:this.t+.35}
  e.burn=Math.max(fresh?0:e.burn,n);e.fire=(secondary?1.5:3)+linger(p);e.arson=p.id;
  if(e.ice>0&&p.it.flask&&!(e.thermal>0)){
   e.thermal=1;this.blasts.push([p,e.x,e.y,65,60,powerColors.fire,0,'fire'])
  }
 }
 damage(p,n,searing=false){
  if(p.hp<=0||p.inv>0||activeBoost(p,3))return;
  if(!searing&&(chargeItem(p,'evade',evadeCharges(p))||Math.random()<dodgePct(p)/100)){
   p.inv=.35;this.effect('float',p.x,p.y-45,powerColors.evade,0,2);
   const surge=dodgeBurst(p);
   if(surge>0)this.bomb(p,p.x,p.y,154,surge,powerColors.evade,100,'melee');
   if(p.it.boot)this.bomb(p,p.x,p.y,86,p.it.boot*55,powerColors.melee,180,'melee');
   if(p.it.pillow)this.restore(p,4*p.it.pillow);
   if(p.it.mantle)p.dark=1;
   return
  }
  if(p.it.shield&&p.guard<=0){
   if(linked(p,'guard'))this.restore(p,8);
   p.guard=14-2*(p.it.shield-1);p.inv=.66;this.effect('ring',p.x,p.y,powerColors.evade,44);this.effect('float',p.x,p.y-45,powerColors.evade,0,4);return}
  if(p.it.gills){
   let count=0;
   for(let e of this.en)if(e.hp>0&&dist(p,e)<=156){
    if(e.poison>0)count++;
    this.poison(p,e,6)
   }
   n-=Math.min(count,3);this.effect('ring',p.x,p.y,powerColors.poison,156)
  }
  const prior=p.hp,loss=Math.max(1,Math.round(n*(1-shieldPct(p)*(searing?.005:.01))-flatGuard(p)));
  const blocked=p.h===3&&p.dome>0?Math.min(loss,p.screenHP||0):0;
  if(blocked)p.screenHP-=blocked;
  const lost=Math.max(0,loss-blocked-(p.bark||0));p.bark=0;
  if(!lost){p.inv=.55;this.effect('ring',p.x,p.y,powerColors.evade,55);return}
  p.hp=Math.max(0,p.hp-lost);p.inv=.73;p.unhurt=0;p.escape=p.it.rush?3:0;
  this.effect('ouch',p.x,p.y,powerColors.ouch,26,p.id);
  this.effect('float',p.x+8,p.y-48,powerColors.ouch,lost,0);
  if(p.hp>0&&trialRush(p)){
   const spikes=p.it.cactus*2;
   if(spikes)this.nearGroup(p,spikes,areaAt(p,170),e=>{
    this.effect('zap',p.x,p.y,'#a4ee67',e.x,e.y);this.hurt(p,e,11,false,'normal')
   });
   if(p.it.plug)this.nearGroup(p,4,areaAt(p,135),e=>{
    this.effect('zap',p.x,p.y,powerColors.shock,e.x,e.y);this.hurt(p,e,17,false,'shock')
   });
   if(p.it.spikeMask)this.blasts.push([p,p.x,p.y,123,14+3*Math.max(0,flatGuard(p)),powerColors.melee,160,'melee']);
   if(traitLevel(p,'riposte'))this.blasts.push([p,p.x,p.y,140,ripostePower(p),powerColors.evade,125,'melee'])
  }
  if(p.hp>0)for(const s of p.trained||[]){
   const n=perkLevel(p,s,14);
   if(n&&this.readyAt(p,'retort'+s,6))for(const e of this.en)if(e.hp>0&&dist(p,e)<=120){
    this.afflict(p,e,s);this.hurt(p,e,0,false,schools[s][2],2*n)
   }
  }
  if(p.it.carrot&&!p.frozen&&p.hp<maxhp(p)*.4){p.frozen=true;this.freeze(p,350,3)}
  if(p.it.urchin){
   if(p.h===2)this.bomb(p,p.x,p.y,82,38*p.it.urchin,'#ec89fa',176,'melee');
   else for(let i=0;i<10;i++){
    const a=i*TAU/10+this.t;
    this.launch(p,p,a,2,19*p.it.urchin,false,false,true)
   }
   this.effect('ring',p.x,p.y,'#ec89fa',52)
  }
  if(p.it.nova)this.bomb(p,p.x,p.y,78,44*p.it.nova,'#ff5977',235);
  this.rescue(p,prior);
  if(mutated(p,23))this.bomb(p,p.x,p.y,105,28,'#ffe2a9',43,'melee');
  if(mutated(p,27)&&this.readyAt(p,'triton',2))this.transmit(p,p,4,3,170)
 }
 // Each proc clock belongs to its wearer, not a pellet, turret or pet.
 readyAt(p,key,wait){
  if((p.proc[key]||0)>this.t+1e-8)return false;
  p.proc[key]=this.t+wait;return true
 }
 nearGroup(o,n,r,callback,skip=null){
  const ids=skip?[skip.id]:[];
  for(let i=0;i<n;i++){
   const target=this.nearest(o,this.en,ids,r);if(!target)break;
   ids.push(target.id);callback(target)
  }
 }
 transmit(p,o,s,count,r,skip=null){
  this.nearGroup(o,count,r,e=>{
   this.effect('zap',o.x,o.y,schools[s][1],e.x,e.y);this.afflict(p,e,s)
  },skip)
 }
 afflict(p,e,s,hops=2){
  if(!p||e.hp<=0)return;
  if(s===0)this.ignite(p,e,3);
  if(s===1)this.poison(p,e,2.5);
  if(s===2){
   e.ice=Math.max(2+linger(p),e.ice||0);this.hurt(p,e,9,false,'ice')
  }
  if(s===3){
   e.rift=e.void>0?e.rift+1:1;e.void=4;
   const collapse=e.rift>=3,reach=collapse?116:67;
   if(collapse){e.rift=e.void=0;this.effect('well',e.x,e.y,schools[3][1],reach)}
   for(const q of this.en)if(q!==e&&q.hp>0&&(q.x-e.x)**2+(q.y-e.y)**2<=reach*reach){
    const tug=(collapse?7:3)*(q.boss?.12:1);
    q.knx=(e.x-q.x)*tug;q.kny=(e.y-q.y)*tug
   }
   if(collapse)this.blasts.push([p,e.x,e.y,92,44,schools[s][1],0,'void'])
  }
  if(s===4){
   if(!(e.blight>0))e.sporeTick=.75;
   e.hops=Math.max(e.blight>0?e.hops:0,hops);e.blight=3.05+linger(p);e.host=p.id
  }
 }
 // Per-target windows and per-hero cooldowns are separate for all six
 // reactions. A single cold hit can finish four pairs but never itself.
 react(p,e,g){
  const s=kitSchool(p.h,g),counts=p.forceKit.schools;
  if(!counts[s]||!p.ws.some(w=>w.g===g))return 0;
  const marks=e.duets??=[];
  let bonus=0;
  for(const r of reactionsBySchool[s]){
   if(!hasReaction(counts,r))continue;
   const last=marks[r.index];
   if(last?.s!==oppositeSchool(r,s)||last.until+1e-8<this.t||!this.readyAt(p,'mix_'+r.key,reactionWindow)){
    marks[r.index]={s,g,until:this.t+reactionWindow};
    continue
   }
   marks[r.index]=null;
   if(p.battle)p.battle.mixes++;
   if(this.daily&&typeof Daily!=='undefined')Daily.event(this,'mix',r.key);
   const doses=e.poison>0?Math.min(5,e.doses||0):0;
   switch(r.key){
    case 'gas':
     if(trialSumo(p)&&(g===3||last.g===3)&&!e.boss&&!e.warden&&!e.chief)
      e.stasis=Math.max(e.stasis||0,.45);
     this.effect('smoke',e.x,e.y,schools[1][1],areaAt(p,96));
     this.blasts.push([p,e.x,e.y,96,8+2*doses,schools[0][1],0,'fire',1,'gas']);
     break;
    case 'steam':
     this.effect('smoke',e.x,e.y,'#d4f8ff',areaAt(p,64));
     this.blasts.push([p,e.x,e.y,64,6,'#c1ebef',0,'ice']);
     break;
    case 'venom':
     this.effect('frost',e.x,e.y,'#b9ef8b',28);
     bonus+=2+doses;
     break;
    case 'lock':{
     const radius=areaAt(p,68);
     this.effect('frost',e.x,e.y,'#b5a9ff',radius);
     for(const q of this.en)if(q.hp>0&&dist(e,q)<radius){
      q.ice=Math.max(q.ice||0,.4);
      if(!q.boss&&!q.warden&&!q.chief)q.stasis=Math.max(q.stasis||0,.4)
     }
     break
    }
    case 'vortex':
    case 'spore':{
     const pull=r.key==='vortex',reach=areaAt(p,pull?130:90);
     if(pull){bonus+=12;this.effect('well',e.x,e.y,schools[3][1],reach)}
     this.nearGroup(e,pull?3:1,reach,q=>{
      if(pull&&!q.boss&&!q.chief&&!q.warden){
       q.knx=(e.x-q.x)*4;q.kny=(e.y-q.y)*4
      }
      this.effect('zap',e.x,e.y,schools[4][1],q.x,q.y);
      this.afflict(p,q,4,0)
     },e);
     break
    }
   }
  }
  return bonus
 }
 duet(p,e,g){
  const s=kitSchool(p.h,g);
  if(s<0||p.forceKit.schools[s]<2)return;
  const marks=e.duets??=[],last=marks[s];
  if(!last||last.until<this.t||last.g===g){marks[s]={g,until:this.t+2};return}
  if(!this.readyAt(p,'duet'+s,2))return;
  marks[s]=null;
  pairTechniques[p.h][s][1](this,p,e);
  this.effect('pop',e.x,e.y-e.rad,schools[s][1],20)
 }
 onStrike(p,e,crit,g){
  if(e.hp<=0)return;
  let extra=0;
  if(p.armory&&g>=0&&p.forceKit.pairs){
   if(rushKit(p))extra=this.react(p,e,g);else this.duet(p,e,g)
  }
  const it=p.it,m=p.triggers||{},melee=p.h===2,marks=p.series=(p.series||0)+1;
  if(trialRush(p)){
   if(it.brass&&dist(p,e)<=72)extra+=2*it.brass;
   if(it.trophy&&(e.elite||e.boss||e.warden||e.chief))extra+=4*it.trophy;
   if(chargeItem(p,'fruitIce')&&!e.boss&&!e.chief&&!e.warden){
    e.ice=Math.max(e.ice,.7+linger(p));e.stasis=Math.max(e.stasis||0,.7);
    this.effect('frost',e.x,e.y,powerColors.ice,26)
   }
   if(chargeItem(p,'cheese'))this.poison(p,e,2);
   if(crit&&chargeItem(p,'spice'))this.blasts.push([p,e.x,e.y,65,18,'#ffac67']);
   if(crit&&chargeItem(p,'fork'))extra+=40;
   if(chargeItem(p,'fangBlade')&&this.readyAt(p,'fangBlade',1))this.restore(p,2)
  }
  if((p.core[1]||it.whaleBone)&&marks%5===0&&this.readyAt(p,'combo',.6))
   extra+=baseValue(1,p.core[1])+(it.whaleBone?hpSteps(p):0);
  if(p.trained?.length){
   let combined;
   for(const s of p.trained){
    const lvl=k=>perkLevel(p,s,k);
    if(lvl(0)&&marks%12===0&&this.readyAt(p,'seal'+s,2)){
     this.afflict(p,e,s);extra+=2*lvl(0)
    }
    if(!markedWith(e,s))continue;
    if(lvl(2)&&this.readyAt(p,'edge'+s,1))extra+=4*lvl(2);
    if(lvl(4)&&eliteTarget(e)&&this.readyAt(p,'peak'+s,3))
     this.blasts.push([p,e.x,e.y,76,8*lvl(4),schools[s][1],0,schools[s][2]]);
    if(lvl(5)){
     combined??=schools.reduce((n,_,j)=>n+Number(markedWith(e,j)),0)>1;
     if(combined&&this.readyAt(p,'mix'+s,2))extra+=6*lvl(5)
    }
   }
  }
  // Keep the styles distinct even when several heroes carry the same gun.
  const running=p.motion>.46;
  const test=p.h===0?crit:p.h===1?running:melee?dist(e,p)<=130:true;
  if(test&&p.style>=0&&p.style%3===0&&p.h===p.book.hero){
   if(++p.signals%[1,4,3,5,4][p.h]===0&&this.readyAt(p,'style',p.h===0?1:.42))
    this.afflict(p,e,planBranch(p.style))
  }
  if(!p.armory&&g>=10&&canUseWeapon(p,g)&&!(soloEngineer(p)&&machines[g]?.program)){
   const s=schoolOf(p.h,g),depth=designDepth(g);
   if(this.readyAt(p,'arm'+g,[0,1.1,1.65,1.15,2.3][depth])){
    if(depth===3&&markedWith(e,s))this.blasts.push([p,e.x,e.y,73,23,schools[s][1],0,schools[s][2]]);
    this.afflict(p,e,s);
    if(depth===2||depth===4)this.transmit(p,e,s,depth===2?1:3,depth===2?105:138,e)
   }
  }
  if(test&&m.tale0)for(const i of m.tale0){
   const {v,s}=items[i][7];
   if(this.readyAt(p,i,v))this.afflict(p,e,s)
  }
  if(m.channel3&&marks%7===0)for(const i of m.channel3){
   if(this.readyAt(p,i,.9))this.afflict(p,e,items[i][7].s)
  }
  if(m.tale2)for(const i of m.tale2){
   const {v,s}=items[i][7];
   if(markedWith(e,s)&&markedWith(e,v)&&this.readyAt(p,i,1))extra+=24
  }
  if(m.channel4)for(const i of m.channel4){
   const {s}=items[i][7];
   if(markedWith(e,s)&&this.readyAt(p,i,1.8))
    this.blasts.push([p,e.x,e.y,68,19,schools[s][1],0,schools[s][2]])
  }
  if(it.gyre&&schools.reduce((n,_,s)=>n+Number(markedWith(e,s)),0)>=3&&this.readyAt(p,'gyre',2)){
   extra+=34;
   if(!eliteTarget(e))e.stasis=Math.max(e.stasis,.6)
  }
  if(it.mortarKit&&(e.elite||e.boss)&&!e['snared'+p.id]){
   e['snared'+p.id]=true;
   if(e.boss)extra+=36;else e.stasis=Math.max(e.stasis,.7)
  }
  if(mutated(p,14)&&!eliteTarget(e)&&marks%6===0&&this.readyAt(p,'mantis',1)){
   e.ice=2;e.stasis=Math.max(e.stasis,.7)
  }
  if(crit&&mutated(p,28)&&eliteTarget(e)&&this.readyAt(p,'iris',1.5))extra+=32;
  if(p.h===0&&crit&&p.special>0&&castGear(p,3)&&this.readyAt(p,'sable',.5))this.restore(p,3);
  return extra
 }
 onSlain(p,e){
  for(const s of p.trained||[])if(markedWith(e,s)){
   const jump=perkLevel(p,s,3),aid=perkLevel(p,s,12);
   if(jump&&this.readyAt(p,'jump'+s,3))this.transmit(p,e,s,jump,145,e);
   if(aid&&this.readyAt(p,'aid'+s,6))this.restore(p,2*aid)
  }
  if(e.blight>0&&e.hops>0){
   const other=this.nearest(e,this.en,[e.id],125);
   if(other){
    this.effect('zap',e.x,e.y,schools[4][1],other.x,other.y);
    this.afflict(this.ps[e.host],other,4,e.hops-1)
   }
  }
  if(mutated(p,20)&&p.kills%15===0)this.restore(p,4);
  if(p.triggers?.tale3)for(const i of p.triggers.tale3){
   const {s,v}=items[i][7];
   if(!markedWith(e,s)||!this.readyAt(p,i,2))continue;
   if(v===0)this.transmit(p,e,s,2,125,e);
   if(v===1)this.restore(p,3);
   if(v===2)this.nearGroup(e,1,180,z=>{
    z.ice=Math.max(z.ice,2);if(!z.boss)z.stasis=Math.max(z.stasis,1)
   },e);
   if(v===3)p.cd=Math.max(0,p.cd-.8);
   if(v===4)this.blasts.push([p,e.x,e.y,86,17,schools[s][1],0,schools[s][2]])
  }
 }
 travelProcs(p,step){
  const r=p.triggers||{},before=p.distance;
  p.distance+=step;
  const crossed=n=>Math.floor(before/n)<Math.floor(p.distance/n);
  if(step>0){
   if(p.convoy&&p.it.dogFuel&&crossed(240))p.cd=Math.max(0,p.cd-.5);
   if(p.it.trailShoes&&crossed(400))this.restore(p,4);
   if(p.style>=0&&p.h===p.book.hero&&p.style%3===2&&crossed([260,220,180,240,230][p.h])){
    const o=p.convoy?p.escorts?.[0]||p:p.h>=3?this.pets.reduce((best,q)=>q.owner===p.id&&q.k===p.h-3&&q.life>0&&(!best||dist(p,q)<dist(p,best))?q:best,null)||p:p;
    this.transmit(p,o,planBranch(p.style),[2,3,4,3,3][p.h],205)
   }
   if(crossed(240))for(const s of p.trained||[]){
    const rank=perkLevel(p,s,11);
    if(rank)this.nearGroup(p,1,225,e=>{this.afflict(p,e,s);this.hurt(p,e,0,false,schools[s][2],2*rank)})
   }
   if(r.tale1)for(const i of r.tale1){
    const {v,s}=items[i][7];if(crossed(v))this.transmit(p,p,s,2,230)
   }
   if(r.channel1&&crossed(340))for(const i of r.channel1)this.transmit(p,p,items[i][7].s,1,235);
   if(mutated(p,12)&&crossed(235))this.transmit(p,p,0,2,200);
   if(mutated(p,16)&&crossed(265))this.transmit(p,p,4,2,205)
  }
  if(this.time>=4&&this.readyAt(p,'staff',4)){
   if(r.channel0)for(const i of r.channel0)this.transmit(p,p,items[i][7].s,2,210);
   if(mutated(p,13))this.transmit(p,p,1,3,180);
   if(mutated(p,15))this.nearGroup(p,1,220,e=>{for(let j=0;j<3;j++)this.afflict(p,e,3)})
  }
 }
 castPattern(p){
  const it=p.it,m=p.triggers||{},r=castGear(p,1);
  if(p.style>=0&&p.h===p.book.hero&&p.style%3===1&&p.h!==1)
   this.transmit(p,p,planBranch(p.style),[6,3,8,6,7][p.h],215);
  if(m.channel2)for(const i of m.channel2)this.transmit(p,p,items[i][7].s,5,212);
  if(mutated(p,17))this.nearGroup(p,5,180,e=>this.hurt(p,e,0,false,'shock',30));
  if(mutated(p,18))this.restore(p,7);
  if(mutated(p,26))this.transmit(p,p,3,5,212);
  if(it.supply&&this.readyAt(p,'supply',8))earn(p,3);
  let guard=(it.barkskin?12:0)+(it.ironShell?hpSteps(p):0);
  for(const s of p.trained||[]){
   const n=perkLevel(p,s,10),r=perkLevel(p,s,13);
   if(n)this.transmit(p,p,s,n,230);
   if(r&&this.en.some(e=>e.hp>0&&markedWith(e,s)&&dist(p,e)<200))guard+=2*r
  }
  if(guard)p.bark=Math.max(p.bark||0,guard);
  if(it.sigil)this.nearGroup(p,4,192,e=>this.hurt(p,e,0,false,'shock',35));
  if(p.classicEcho&&p.echo[1])this.nearGroup(p,6,195,e=>this.hurt(p,e,0,false,'shock',10*p.echo[1]));
  if(p.h===0&&r)this.nearGroup(p,5,210,e=>this.hurt(p,e,0,false,'melee',38));
  if(p.h===2&&castGear(p,2))this.restore(p,12);
  if(p.h===3&&castGear(p,2))this.freeze(p,195,2);
  if((p.h===3||p.h===4)&&castGear(p,3))for(const q of this.ps)this.restore(q,p.h===3?8:10)
 }
 // Survival charms are single-use for the entire run. An already spent
 // charm cannot be bought, inherited, duplicated or used a second time.
 useSave(p,key,hp,shield){
  const i=items.findIndex(a=>a[0]===key);
  p.it[key]=0;(p.usedSaves??=[]).push(i);
  p.hp=clamp(hp,1,maxhp(p));p.inv=shield;p.wearVersion=(p.wearVersion||0)+1;
  p.worn=p.worn.filter(n=>n!==i);if(p.legacy===i)p.legacy=-1;
  p.shop=p.shop.map(a=>a?.key===i?null:a);p.choices=p.choices.filter(n=>n!==i);
  this.sign(p,8,i,redTier);this.effect('ring',p.x,p.y,tiers[redTier],106);
  this.effect('float',p.x,p.y-28,powerColors.heal,p.hp,1)
 }
 rescue(p,prior){
  if(hasRule(this,'death'))return;
  const it=p.it,h=maxhp(p);
  if(p.hp>0){
   if(it.garnet&&p.hp<=h*.25)this.useSave(p,'garnet',p.hp+40,1.5);
   return
  }
  if(it.hourglass&&prior>=h*.7){
   this.useSave(p,'hourglass',prior,1.8);this.freeze(p,185,2)
  }else if(it.lifeBuoy){
   this.useSave(p,'lifeBuoy',45,2.5);
   for(const e of this.en)if(!e.boss&&dist(p,e)<145){
    const a=angle(p,e);e.knx=cos(a)*480;e.kny=sin(a)*480
   }
  }else if(it.phoenix){
   this.useSave(p,'phoenix',Math.ceil(h*.3),2);this.bomb(p,p.x,p.y,156,200,powerColors.fire,360,'fire')
  }else if(it.heart)this.useSave(p,'heart',Math.ceil(h*.5),3)
 }
 refreshBattery(p){
  // Automatic foundations relocate as one group. Preserve each weapon's
  // countdown, sequence and heat. Never turn a relocation into a free shot.
  const mine=o=>o.owner===p.id&&o.k===0&&!o.aux;
  const previous=this.pets.filter(mine);
  this.pets=this.pets.filter(o=>!mine(o));
  const first=this.pets.length;
  this.deploy(p,batterySize(p),dockPeriod);
  if(heavyCount(p))this.deploy(p,heavyCount(p),dockPeriod,0,false,true);
  for(let i=first;i<this.pets.length;i++){
   const o=this.pets[i];
   const j=previous.findIndex(u=>u.g===o.g&&u.heavy===o.heavy);
   if(j>=0){
    const old=previous.splice(j,1)[0];
    for(const k of ['a','n','cd','heat','foe','focus','mountId','away'])if(old[k]!==undefined)o[k]=old[k]
   }
  }
  p.autoIn=dockPeriod;this.setGardens(p)
 }
 // Support emitters share the three-second placement clock, not the
 // weapon count. Their healing timer and reaction lock survive relocation.
 setGardens(p){
  p.gardens=[];
  if(!soloEngineer(p)||!p.fields?.length)return;
  const dir=p.face===-1?-1:1;
  p.gardens=p.fields.map((s,j)=>{
   const side=(j?1:-1)*dir;
   return {s,x:p.x+side*59,y:p.y+(j?29:14),r:areaAt(p,fieldRadius)}
  });
  p.fieldBeat??=this.t+1;p.fieldReady??=this.t+1.5;
  p.bloomAt??=-100
 }
 gardenStep(p,dt){
  const zones=p.gardens;
  if(!p.hp||!soloEngineer(p)||!zones?.length)return;
  const [a,b]=zones;
  // Accumulate time *inside* each field. Entering just before a damage
  // tick does not earn a full second of healing.
  const inA=dist(a,p)<=a.r,inB=b&&dist(b,p)<=b.r;
  p.gardenLife=(p.gardenLife||0)+dt*2*(Number(inA)+Number(!!inB));
  if(p.gardenLife>=2-1e-7){
   const amount=2*Math.floor((p.gardenLife+1e-7)/2);
   p.gardenLife=Math.max(0,p.gardenLife-amount);this.restore(p,amount)
  }
  if(this.t+1e-7>=p.fieldBeat){
   p.fieldBeat=this.t+1;
   for(const z of zones)for(const e of this.en){
    if(e.hp<=0||dist(e,z)>z.r+e.rad*.5)continue;
    this.afflict(p,e,z.s)
   }
  }
  if(!b||this.t+1e-7<p.fieldReady||dist(a,b)>a.r+b.r)return;
  const key=fieldKey(p),x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,r=132;
  const inside=inA&&inB;
  p.fieldReady=this.t+fieldRest;p.bloomAt=this.t;
  p.bloom={x,y,t:this.t,key,inside};
  const pulse=this.en.filter(e=>e.hp>0&&dist(e,{x,y})<=r+e.rad);
  if(inside){
   if(key===1)this.restore(p,gasHeal(p));
   if(key===2)p.bark=Math.max(p.bark||0,18);
   if(key===13)this.restore(p,Math.min(18,pulse.length*3));
   if(key===24)this.restore(p,12)
  }
  // Fire consumes the gas in one flash, then it reforms. No damage to
  // the player, no friendly-fire roll and no extra heals from echoes.
  if(key===1)p.gasBurnt=this.t+.65;
  if(key===4)this.nearGroup({x,y},8,225,e=>{this.ignite(p,e,6);this.afflict(p,e,4)});
  for(const e of pulse){
   if(e.hp<=0)continue;
   if(key===3||key===13||key===23||key===34){
    const pull=e.boss?.85:5;e.knx=(x-e.x)*pull;e.kny=(y-e.y)*pull
   }
   if(key===2||key===12||key===23||key===24){
    e.ice=Math.max(2,e.ice);
    if(!e.boss)e.stasis=Math.max(e.stasis||0,2)
   }
   let n=12,kind='mech';
   switch(key){
    case 1:n=34+4*(e.doses||0);kind='fire';this.ignite(p,e,7);break;
    case 2:n=17;kind='ice';break;
    case 3:n=32;kind='fire';this.ignite(p,e,9);break;
    case 4:n=19;kind='blight';break;
    case 12:for(let i=0;i<3;i++)this.poison(p,e,4);n=e.doses*8;kind='poison';break;
    case 13:n=26;kind='poison';this.poison(p,e,6);break;
    case 14:n=14+8*(e.doses||0);kind='blight';this.afflict(p,e,4,4);break;
    case 23:n=54;kind='ice';break;
    case 24:n=20;kind='blight';this.afflict(p,e,4);break;
    case 34:n=8+Math.min(48,6*pulse.length);kind='void';this.afflict(p,e,4);break
   }
   this.hurt(p,e,n,false,kind)
  }
 }
 // A pilot is chosen in the workshop and sealed into the run card.
 // Every control effect clears the victim's pending projectiles and tells.
 crewCast(p){
  const k=p.maneuver,r=crewRank(p),range=areaAt(p,[0,216,315,260,205][k]);
  p.inv=Math.max(p.inv,crewGuard(p)+(k===0?.8:k===4?.84:0));
  p.crewCast={x:p.x,y:p.y,t:this.t,k,range};
  if(!k){
   if(!p.advancing){
    // Pick the least crowded lane in front of the rider, including the
    // landing area. A directional input always overrides this choice.
    let best=Infinity;
    for(let j=0;j<12;j++){
     const a=(p.face<0?Math.PI:0)+TAU*j/12,x=cos(a),y=sin(a);
     let cost=0;
     for(const e of this.en)if(e.hp>0){
      const dx=e.x-p.x,dy=e.y-p.y,u=clamp(dx*x+dy*y,45,344);
      const gap=Math.hypot(dx-x*u,dy-y*u)-e.rad;
      cost+=Math.max(0,110-gap)*(u>260?3:1)
     }
     if(cost<best){best=cost;p.dx=x;p.dy=y}
    }
    if(Math.abs(p.dx)>.1)p.face=Math.sign(p.dx)
   }
   p.flight=.8;p.airHits=[];
   return
  }
  if(k===4){p.whips=5;p.whipAt=this.t;this.whip(p);return}
  for(const e of this.en)if(e.hp>0&&dist(p,e)<=range+e.rad){
   this.cancelAttacks(e);e.knx=e.kny=0;
   if(k===1){
    e.airUntil=this.t+2;
    this.hurt(p,e,machineHit(p,44+6*r),false,'fire')
   }else if(k===2){
    e.blindUntil=this.t+3;e.shoot=Math.max(e.shoot||0,.7);
    e.mark=Math.max(e.mark||0,3+.2*r)
   }else{
    this.poison(p,e,4+r);e.poison=Math.max(e.poison,4);
    e.charmedUntil=this.t+4;e.mindOwner=p.id;e.duelAt=this.t;
    e.rival=undefined
   }
  }
 }
 whip(p){
  const k=5-p.whips--;
  p.whipAt+=.21;
  p.swing={x:p.x,y:p.y,t:this.t,k,face:p.face};
  for(const e of this.en)if(e.hp>0&&dist(e,p)<=areaAt(p,205)+e.rad){
   const a=angle(p,e),push=(e.boss?110:270)+(k===4?95:0);
   e.knx=cos(a)*push;e.kny=sin(a)*push;
   if(e.dash)delete e.dash;
   this.hurt(p,e,machineHit(p,12+2*crewRank(p)),false,'fire',0,.2)
  }
 }
 pilotStep(p,dt){
  if(p.flight>0){
   for(const e of this.en)if(e.hp>0&&dist(e,p)<e.rad+areaAt(p,39)&&!p.airHits.includes(e.id)){
    p.airHits.push(e.id);this.ignite(p,e,6+crewRank(p));
    this.hurt(p,e,machineHit(p,38),false,'fire')
   }
   p.flight=Math.max(0,p.flight-dt);
   if(!p.flight){p.airHits=[];this.effect('ring',p.x,p.y,'#ffb147',58)}
  }
  while(p.whips>0&&this.t+1e-7>=p.whipAt)this.whip(p)
 }
 duel(e,dt){
  const p=this.ps[e.mindOwner];
  if(!p)return;
  let q=e.rival!=null&&this.en.find(z=>z.id===e.rival&&z.hp>0);
  if(!q||this.t>=e.rethink){
   q=this.nearest(e,this.en,[e.id],380);
   e.rival=q?.id;e.rethink=this.t+.45
  }
  if(!q)return;
  const a=angle(e,q),gap=dist(e,q)-q.rad-e.rad;
  e.face=cos(a)<0?-1:1;
  if(gap>6){
   const stride=Math.min(gap-4,e.speed*dt);
   e.x+=cos(a)*stride;e.y+=sin(a)*stride;e.phase+=stride*.155
  }else if(this.t>=e.duelAt){
   e.duelAt=this.t+.66;
   this.effect('duel',e.x,e.y,'#d3ff61',a,e.rad+16);
   this.hurt(p,q,(11+crewRank(p)+this.d*1.7)*(e.boss?2:e.kind===2?1.5:1),false,'poison',0,.35)
  }
 }
 pilotSkill(p){
  if(hasCrewPilot(p))this.crewCast(p);
  else this.legacyPilot(p);
  if(p.it.sentry){
   this.pets=this.pets.filter(o=>o.owner!==p.id||o.k!==0||!o.aux);
   this.deploy(p,p.it.sentry,7,batterySize(p),true)
  }
 }
 legacyPilot(p){
  const k=pilotChoice(p),r=talent(p,k);
  if(k===0)p.overdrive=pilotTime(p,k);
  if(k===1){
   const n=hookCount(p),used=[];
   for(let i=0;i<n;i++){
    const tgt=this.aimEnemy(p,p,areaAt(p,430),'device',used)||this.aimEnemy(p,p,areaAt(p,430));
    if(tgt)used.push(tgt.id);
    const a=tgt?angle(p,tgt):TAU*i/n+(p.face===1?0:Math.PI);
    this.harpoon(p,{x:p.x,y:p.y,a,n:hookStrength(r)/harpoonFactor,reach:areaAt(p,384)},{count:1})
   }
  }
  if(k===2){p.dome=pilotTime(p,k);p.screenHP=8+5*r}
 }
 deploy(p,count,life,start=0,aux=false,heavy=false){
  // A battery inherits the selected devices, fusion ranks and attack patterns.
  // Spread overlapping deployments while keeping the engineer's path clear.
  const placed=this.pets.filter(o=>o.k===0&&o.life>0);
  const near=this.ps.filter(q=>q.hp>0),pods=[];
  for(const q of near)if(q.h===3)q.ws.forEach((_,i)=>pods.push(grip(q,i,this.t)));
  const turn=placed.length*2.4+(aux?1.4:0);
  for(let j=0;j<count;j++){
   const startAngle=heavy?Math.PI*j-.28:TAU*j/count+(count===1?2.44:count===2?.66:Math.PI/2)+turn;
   // Try the intended formation first, then fill gaps in nearby rings.
   let x,y,a,best=-1;
   const rings=heavy?[101,129,152,177,198]:[74,97,122,146,165,184];
   for(let k=0;k<24*rings.length;k++){
    const r=Math.floor(k/24);
    const dir=startAngle+((k%2?1:-1)*Math.ceil((k%24)/2)+(r%2)*.5)*TAU/24;
    const u=worldAt(p,p.x+cos(dir)*rings[r],18),v=worldAt(p,p.y+sin(dir)*rings[r]*.94,18);
    let room=1;
    for(const q of near)room=Math.min(room,((u-q.x)**2+(v-q.y)**2)/(heavy?82:61)**2);
    for(const pod of pods)room=Math.min(room,((u-pod.x)**2+(v-pod.y)**2)/(heavy?58:43)**2);
    for(const o of placed)room=Math.min(room,((u-o.x)**2+(v-o.y)**2)/(heavy&&o.heavy?81:heavy||o.heavy?66:48)**2);
    if(room>best){x=u;y=v;a=dir;best=room}
    if(best>=1)break
   }
   const w=p.ws[(j+start)%p.ws.length];
   const o={owner:p.id,k:0,x,y,a,life,duration:life,cd:0};
   if(p.h===3)Object.assign(o,{g:w.g,r:w.r,n:0,kick:0,heavy,aux,stride:0,walking:false,anchorX:x-p.x,anchorY:y-p.y});
   placed.push(o);this.pets.push(o);
   this.effect('plant',x,y,powerColors.mech,heavy?34:22,heavy?1:0).auto=p.h===3&&!aux
  }
 }
 skill(p){
  if(p.cd>0||p.hp<=0||this.phase!=='play'||this.collection)return;
  p.cd=cool(p);this.ruleSkill(p);this.effect('ring',p.x,p.y,heroes[p.h][4],104);
  if(p.it.fieldMed)this.restore(p,12);
  if(attr(p,'castHeal'))this.restore(p,attr(p,'castHeal'));
  if(traitLevel(p,'rally'))p.rallyTime=4;
  if(p.it.stasis)this.freeze(p,205,2);
  if(p.h===0)p.special=p.inv=3+.5*talent(p,2)+.75*castGear(p,0);
  if(p.h===1){p.jump=3+talent(p,0)+castGear(p,0);p.special=.25*p.jump;p.inv=p.special+.25}
  if(p.h===2){
   p.special=p.inv=3+.5*talent(p,2)+.6*castGear(p,3);
   p.afters=talent(p,0)+p.it.sentry+castGear(p,1);p.afterCD=.6;
   this.bomb(p,p.x,p.y,148+26*castGear(p,0),140,'#ffd461',0,'melee')
  }
  if(p.h===3)this.pilotSkill(p);
  else if(p.h!==2&&p.it.sentry)this.deploy(p,p.it.sentry,7,0,true);
  if(p.h===4){
   const count=kennelSize(p);
   if(p.convoy)this.callReserve(p);
   else for(let i=0;i<count;i++){
    const a=TAU*i/count;
    this.pets.push({owner:p.id,k:1,x:p.x+cos(a)*38,y:p.y+sin(a)*34,a,life:16+talent(p,2)*2+5*castGear(p,1),cd:0})
   }
   if(talent(p,2))for(const q of this.ps)this.restore(q,8*talent(p,2))
  }
  this.castPattern(p)
 }
 classHit(p,e,s){
  if(p.h===0&&!s.pet&&s.crit&&talent(p,0)&&this.t>=p.bladeAt){
   // No recursive procs. Hit distinct neighbours of the original target.
   const ids=[e.id];
   for(let j=0;j<talent(p,0);j++){
    const unit=this.nearest(e,this.en,ids,142);
    if(!unit)break;
    p.bladeAt=this.t+.35;ids.push(unit.id);
    this.effect('zap',e.x,e.y,heroes[0][4],unit.x,unit.y);
    this.hurt(p,unit,s.n*.35,false,'melee')
   }
  }
  if(p.h===4&&!p.convoy&&!s.pet&&e.hp>0){
   p.quarry=e.id;p.huntUntil=this.t+1.7
  }
 }
 designate(p,e){
  p.quarry=e.id;p.huntUntil=this.t+(p.it.dogRadio?3.2:1.7)
 }
 columnRocket(p,o,target,n){
  if(!target)return;
  const shot=this.launch(p,o,angle(o,target),3,n,false,false,true);
  if(shot){shot.seek=target.id;shot.support=true;shot.t=2;shot.blast=46}
 }
 columnContact(p,e,s){
  const it=p.it;
  if(!s.pet){
   this.designate(p,e);
   if(it.dogMarshal&&(e.boss||e.elite||e.warden||e.chief)&&this.readyAt(p,'dogMarshal',30)){
    this.callReserve(p);
    if(talent(p,2))this.restore(p,8*talent(p,2))
   }
  }
  if(!s.support)return 0;
  let extra=0;
  if(p.armory){
   if(e.fire>0&&p.ws.some(w=>w.g===0))extra+=3;
   if(e.ice>0&&p.ws.some(w=>w.g===7)&&this.readyAt(p,'freezeConvoy',1.25)){
    const polar=currentRush(p);
    this.freezeAt(e,areaAt(p,polar?44:26),polar?.6:.42,linger(p))
   }
  }
  if(it.dogMedic){
   p.medicHits=Math.min(10,(p.medicHits||0)+1);
   if(p.medicHits===10&&this.readyAt(p,'dogMedic',1)){
    p.medicHits=0;this.restore(p,2)
   }
  }
  if(it.dogScope&&p.quarry===e.id&&p.huntUntil>this.t&&!(e.scoped>this.t)){
   e.scoped=this.t+.6;extra+=12
  }
  return extra
 }
 launch(p,o,a,g,n,crit,boost=false,pet=false,chill=false){
  if(p.h===2||this.shots.length>=380)return;
  const arm=g,def=pet?gunSpec(p.h,g):shotSpec(p,g),speed=def[4]+36*p.it.shell;g=familyOf(g);
  this.shots.push({x:o.x,y:o.y,a,g,arm,n,crit,chill,dx:cos(a)*speed,dy:sin(a)*speed,t:(g===1?.48:1.45)+Math.max(0,attr(p,'range'))/speed,hits:[],owner:p.id,pet:!!pet||p.h===3,pierce:def[5]+(pet?0:p.it.pierce)+(crit?p.it.nail:0),blast:boost?62:def[6]});
  return this.shots.at(-1)
 }
 weaponHit(p,e,amount,crit,type,chill=false,g=-1,bonusScale=1){
  if(e.hp<=0)return;
  const extra=this.onStrike(p,e,crit,g);
  if(g>=0&&traitLevel(p,'echoCast')&&p.series%6===0){
   const school=kitSchool(p.h,g);
   if(school>=0){
    this.afflict(p,e,school);
    this.effect('pop',e.x,e.y,schools[school][1],22);
    amount+=amount*echoHit(p)
   }
  }
  const it=p.it,cold=chargeItem(p,'frost')||activeBoost(p,7)||chill;
  const firstCold=cold&&e.ice<=0;
  if(cold)e.ice=2+linger(p);
  if(mutated(p,4)&&++p.toxinHits%3===0)this.poison(p,e,9+amount*.1);
  if(chargeItem(p,'venom'))this.poison(p,e,3);
  if(chargeItem(p,'fire'))this.ignite(p,e,6);
  if(it.straw&&chargeItem(p,'straw',1)&&(!soloEngineer(p)||this.readyAt(p,'straw',.5)))this.restore(p,it.straw);
  this.hurt(p,e,amount,crit,type,extra,bonusScale);
  if(firstCold&&it.relay)this.hurt(p,e,10*it.relay,false,'ice');
  if(p.drainCD<=0&&attr(p,'drain')>0&&p.hp<maxhp(p)&&Math.random()<attr(p,'drain')*.01){
   this.restore(p,1);p.drainCD=1/6
  }
 }
 // The same angle/return functions drive the wrist animation and the hit
 // volume. Only the newly crossed sector is live. A checkpoint can land
 // halfway through a swing without charging its effects a second time.
 kataSwing(p,w,i,dt){
  const g=w.g,d=dojoArm(p,g),it=p.it,range=meleeRange(p,w);
  if(trialSumo(p)&&isAura(g))return this.pulseAura(p,w,dt);
  const open=attackEdge(p,g);
  advanceWeapon(w,dt);
  if(w.moving){
   const end=attackEnd(p,g),u=Math.min(end,(this.t-w.at)/w.span);
   if(u>=open){
    if(!w.blow){
     const crit=chargeItem(p,'crit')||p.dark>0||Math.random()<critPct(p)*.01;
     const heavy=!g&&w.n%3===0;
     const n=attackPower(p,w)*(heavy?2:1)*(crit?critScale(p):1)*impactPower(it,w)+(crit?3*it.nail:0);
     const hit={g,a:w.a,n,crit,heavy,chill:it.quartz&&w.n%5===0,
      boost:it.star>0&&w.n%Math.max(2,9-it.star)===0,side:sweepSign(w),off:i>0};
     if(it.echo&&w.n%4===0&&this.echoes.length<48)
      this.echoes.push({...hit,owner:p.id,kind:1,n:n*.1*it.echo,at:this.t+.18});
     w.blow={...hit,ids:[],nSwing:w.n,from:open};
     const f=this.effect('cut',p.x,p.y,d.color,w.a,range);
     f.g=g;f.kata=true;f.heavy=heavy;
     if(g===11){
      const shot=this.shots.find(s=>s.enemy&&s.t>0&&inCut(p.x,p.y,w.a,range+8,d.arc,s));
      if(shot){shot.t=0;this.effect('pop',shot.x,shot.y,d.color,12);this.restore(p,3)}
     }
    }
    this.kataContact(p,w.blow,u);
    if(u>=end){w.blow=null;w.moving=false}
   }
   if(w.moving)return
  }
  if(w.cd>0)return;
  const foe=(g===11&&this.shots.find(s=>s.enemy&&s.t>0&&dist(p,s)<=range))||this.aimEnemy(p,p,range,'melee');
  if(!foe){w.cd=0;w.startAt=0;return}
  const period=attackPeriod(p,d.delay);
  if(i&&(w.at===undefined||this.t-w.at>period+.14)){
   w.startAt||=this.t+Math.min(.27,i*.058);
   if(this.t<w.startAt)return
  }
  w.startAt=0;w.n++;w.a=angle(p,foe);w.at=this.t;
  w.hand=Math.abs(cos(w.a))<.25?p.face:Math.sign(cos(w.a));
  w.span=Math.min(.82,period*.97);w.moving=true;w.cd+=period
 }
 // The aura grows for six seconds while moving as well as standing still.
 // Pulse once per cooldown. Each pulse marks its own weapon for combos.
 pulseAura(p,w,dt){
  w.bloom=Math.min(6,(w.bloom||0)+dt);
  advanceWeapon(w,dt);
  if(w.cd>0)return;
  const g=w.g,d=rushKata[g],reach=meleeRange(p,w),s=g-15;
  w.n++;w.span=attackPeriod(p,d.delay);w.at=this.t;w.cd+=w.span;
  let cases=0;
  const n=attackPower(p,w);
  const focus=p.ws.length===1?this.nearest(p,this.en,null,reach+10):null;
  for(const e of this.en)if(e.hp>0&&dist(e,p)<reach+e.rad){
   let extra=e===focus?13:0;
   if(s===0&&w.n%3===0)this.ignite(p,e,2.6);
   if(s===1){
    if(w.n%2===0)this.poison(p,e,2);
    if(e.poison>0&&e.doses>=5)extra+=5
   }
   if(s===2){
    if(w.n%4===0&&!e.chief&&!e.boss&&!e.warden)e.stasis=Math.max(e.stasis||0,.4);
    e.ice=Math.max(e.ice||0,.6+linger(p));
    if(this.daily&&typeof Daily!=='undefined')Daily.event(this,'aura',e.id)
   }
   if(s===3){
    if(w.n%3===0)this.afflict(p,e,3);
    if(dist(p,e)<reach*.5&&!e.boss){const a=angle(p,e);e.knx=cos(a)*145;e.kny=sin(a)*145}
   }
   if(s===4){
    if(w.n%3===0)this.afflict(p,e,4,1);
    if(e.blight>0)cases++
   }
   const crit=Math.random()<critPct(p)*.01;
   this.weaponHit(p,e,(n+extra)*(crit?critScale(p):1),crit,'melee',false,g)
  }
  if(cases>=3)this.restore(p,2)
 }
 kataContact(p,v,u){
  const g=v.g,d=dojoArm(p,g),reach=meleeRange(p,v),start=v.from;
  if(g===12&&start<.495&&u>.495)this.kataContact(p,v,.495);
  const back=g===12&&v.from>=.495;
  if(back&&!v.back){v.back=true;v.ids=[]}
  let angleA=v.a,angleB=v.a,arc=d.arc;
  if(ringArm(p,g)){
   // The edge sweeps through the entire angular interval crossed since
   // the previous tick. A list of touched ids prevents wrap-around hits.
   const prev=fullTurn(start),next=fullTurn(u),dir=v.side||1;
   angleA=v.a+dir*(prev+next)*Math.PI;
   angleB=angleA+Math.PI;
   arc=(next-prev)*360+5
  }else if(dojoArc(g)&&!(trialSumo(p)&&g===8)){
   const motion={g,n:v.nSwing};
   const a=sweepAngle(motion,start),b=sweepAngle(motion,u);
   angleA=v.a+(a+b)/2;angleB=g===9?angleA+Math.PI:v.a-(a+b)/2;
   arc=Math.abs(a-b)*180/Math.PI+2
  }
  let first=null;
  for(const e of this.en){
   if(e.hp<=0||v.ids.includes(e.id))continue;
   if(!inCut(p.x,p.y,angleA,reach,arc,e)&&!((g===9||g===8&&!trialSumo(p))&&inCut(p.x,p.y,angleB,reach,arc,e)))continue;
   if(g===12){
    const from=reach*discPhase(v.from),to=reach*discPhase(u),r=dist(p,e);
    if(r<Math.min(from,to)-e.rad-17||r>Math.max(from,to)+e.rad+17)continue
   }
   v.ids.push(e.id);first??=e;
   const icy=e.ice>0,burning=e.fire>0,doses=e.poison>0?e.doses:0,plague=e.blight>0;
   if(e.void>0)v.marked=(v.marked||0)+1;
   let n=v.n*(dist(p,e)<=95?1+talent(p,1)*.12:1);
   const stun=value=>{if(!e.boss&&!e.warden&&!e.chief)e.stasis=Math.max(e.stasis||0,value)};
   switch(g){
   case 0:
    if(v.heavy){stun(.45);this.ignite(p,e,3)}
    break;
   case 4:this.ignite(p,e,n*.18);if(burning&&this.readyAt(p,'clawSpread',.21))this.jumpFire(p,e,true);break;
   case 3:
    if(trialSumo(p)){
     if(v.nSwing%3===0)this.ignite(p,e,4);
     break
    }
    if(burning){stun(.6);if(!v.flash){v.flash=true;this.blasts.push([p,e.x,e.y,91,n*.52,d.color,70,'fire'])}}
    this.ignite(p,e,4);break;
   case 1:this.poison(p,e,3.4);break;
   case 8:n+=4*doses;this.poison(p,e,2.5);break;
   case 10:
    if(doses){const other=this.nearest(e,this.en,[e.id],153);
     if(other){
      for(let i=0;i<Math.min(5,doses);i++)this.poison(p,other,e.toxin);
      this.effect('zap',e.x,e.y,d.color,other.x,other.y)
     }
    }else this.poison(p,e,3);
    break;
   case 2:
    if(icy){n+=14;this.effect('frost',e.x,e.y,d.color,34)}
    break;
   case 7:if(icy&&!v.frost){v.frost=true;this.freezeAt(e,areaAt(p,88),.58,linger(p))}break;
   case 5:case 6:this.afflict(p,e,3);break;
   case 12:
    if(back&&e.void>0)e.rift=2;
    this.afflict(p,e,3);break;
   case 13:
    if(plague){
     if(this.readyAt(p,'maskDrink',2))this.restore(p,3);
     this.transmit(p,e,4,1,146,e)
    }
    this.afflict(p,e,4);break;
   case 9:case 14:
    this.afflict(p,e,4);
    if(g===14&&v.ids.length===3)this.blasts.push([p,e.x,e.y,115,n*.74,d.color,15,'blight']);
    break
   }
   const push=d.push*(e.boss?.1:e.kind===2?.2:.68)*(v.heavy?4:g===10||g===6?-2:1),a=angle(p,e);
   e.knx=cos(a)*push;e.kny=sin(a)*push;
   this.weaponHit(p,e,n,v.crit,'melee',v.chill||dojoSchool(g)===2,g)
  }
  v.from=u;
  if(g===6&&v.marked>=3&&this.readyAt(p,'mirrorGuard',4)){
   p.inv=Math.max(p.inv,.5);this.effect('ring',p.x,p.y,d.color,92)
  }
  if(!first||v.paid)return;
  v.paid=true;
  if(v.boost)this.bomb(p,p.x,p.y,reach/skillSize(p),v.n*.76,d.color,90,'melee');
  if(chargeItem(p,'shock'))this.lightning(p,first,16,1);
  if(chargeItem(p,'ric')){
   const q=this.nearest(p,this.en,[first.id],reach);
   if(q){this.effect('zap',first.x,first.y,d.color,q.x,q.y);this.hurt(p,q,v.n,false,'melee')}
  }
 }
 freezeAt(o,r,duration,extra=0){
  this.effect('frost',o.x,o.y,powerColors.ice,r);
  for(const q of this.en)if(q.hp>0&&dist(q,o)<r){
   q.ice=Math.max(q.ice||0,2+extra);
   if(!q.boss&&!q.warden&&!q.chief)q.stasis=Math.max(q.stasis||0,duration)
  }
 }
 // Lock an attack direction, wind up, then test the contact area on the
 // impact frame. A strike cannot follow an enemy out of reach.
 swing(p,w,i,dt){
  if(isDojo(p))return this.kataSwing(p,w,i,dt);
  const def=martial[w.g],range=meleeRange(p,w),it=p.it;
  advanceWeapon(w,dt);
  if(w.wind>0){
   w.wind-=dt;
   if(w.wind<=0){
    const target=this.en.find(e=>e.id===w.foe&&e.hp>0);
    if(target&&dist(target,p)<=range+target.rad){
     const d=angle(p,target)-w.a;
     w.a+=clamp(Math.atan2(sin(d),cos(d)),-.58,.58)
    }
    const crit=chargeItem(p,'crit')||p.dark>0||Math.random()<(critPct(p)+(def.key==='sword'?20:0))*.01;
    const heavy=def.key==='fists'&&w.n%3===0;
    const n=attackPower(p,w)*(heavy?2:1)*(crit?critScale(p):1)*impactPower(it,w)+(crit?3*it.nail:0);
    const blow={g:w.g,a:w.a,n,crit,heavy,chill:it.quartz&&w.n%5===0,
     boost:it.star>0&&w.n%Math.max(2,9-it.star)===0,side:w.n%2?1:-1,off:i>0};
    this.strike(p,blow);
    const echoes=(def.key==='tonfa'?1:0)+(it.echo&&w.n%4===0?it.echo*.1:0);
    if(echoes&&this.echoes.length<48)this.echoes.push({...blow,owner:p.id,kind:1,side:-blow.side,n:n*echoes,at:this.t+.18})
   }
   return
  }
  if(w.cd>0)return;
  const eligible=def.key==='guard'?this.shots.find(s=>s.enemy&&s.t>0&&dist(p,s)<=range):null;
  const foe=eligible||this.aimEnemy(p,p,range,'melee');
  if(!foe){w.cd=0;w.startAt=0;return}
  // Offset the opening strokes only. A parry is always immediate and the
  // delay is never added to the attack interval in sustained combat.
  if(i&&!eligible&&(w.at===undefined||this.t-w.at>attackPeriod(p,def.delay)+.14)){
   w.startAt||=this.t+Math.min(.18,i*.055);
   if(this.t<w.startAt)return
  }
  w.startAt=0;
  w.a=angle(p,foe);w.foe=foe.id;w.n++;
  w.hand=Math.abs(cos(w.a))<.25?p.face:Math.sign(cos(w.a));
  const period=attackPeriod(p,def.delay);
  w.cd+=period;
  w.span=Math.min(.5,Math.max(.09,period*.93));
  w.at=this.t;w.wind=w.span*.36;
 }
 strike(p,v){
  if(isDojo(p)){
   this.effect('pop',p.x+cos(v.a)*48,p.y+sin(v.a)*48,kataWeapons[v.g].color,14);
   return this.kataContact(p,{...v,ids:[],nSwing:v.side<0?2:1,from:attackEdge(p,v.g)},attackEnd(p,v.g))
  }
  const d=martial[v.g],it=p.it,length=meleeRange(p,v);
  const f=this.effect('cut',p.x,p.y,d.color,v.a,length);
  f.g=v.g;f.side=v.side;f.off=v.off;f.heavy=v.heavy;
  if(d.key==='guard')for(const s of this.shots){
   if(s.enemy&&s.t>0&&inCut(p.x,p.y,v.a,length+8,d.arc,s)){
    s.t=0;this.effect('ring',s.x,s.y,d.color,14)
   }
  }
  const cold=d.key==='axe'||v.chill;
  let first=null;
  for(const e of this.en){
   if(e.hp<=0||!inCut(p.x,p.y,v.a,length,d.arc,e))continue;
   const n=v.n*(dist(p,e)<=95?1+talent(p,1)*.12:1);
   if(!first)first=e;
   if(d.key==='maul'&&!e.boss)e.stasis=Math.max(e.stasis,.42);
   if(d.key==='claw')this.ignite(p,e,n*.24);
   const push=d.push*(e.boss?.1:e.kind===2?.2:.68)*(v.heavy?4:1),a=angle(p,e);
   e.knx=cos(a)*push;e.kny=sin(a)*push;
   this.weaponHit(p,e,n,v.crit,'melee',cold,v.g)
  }
  if(!first)return;
  if(v.boost)this.bomb(p,p.x,p.y,length,v.n*.76,d.color,90,'melee');
  if(chargeItem(p,'shock'))this.lightning(p,first,16,1);
  if(chargeItem(p,'ric')){
   const e=this.nearest(p,this.en,[first.id],length);
   if(e){this.effect('cut',p.x,p.y,d.color,angle(p,e),length).g=5;this.hurt(p,e,v.n,false,'melee')}
  }
 }
 // Pods, deployed bases and the mirror drone share a device programme.
 operate(p,w,i,dt,fixed=false,mirror=false){
  const d=deviceDef(p,w.g),it=p.it,o=fixed?w:grip(p,i,this.t);
  if(fixed)w.kick=Math.max(0,(w.kick||0)-dt*7);else w.k=Math.max(0,w.k-dt*7);
  advanceWeapon(w,dt);
  const reach=deviceReach(p,w,fixed,mirror,w.heavy);
  const e=this.aimEnemy(p,o,reach);
  const aim=e?angle(o,e):fixed?w.a:(p.face===1?0:Math.PI);
  const delta=Math.atan2(sin(aim-w.a),cos(aim-w.a));
  w.a=mod(w.a+clamp(delta,-dt*23,dt*23)+Math.PI,TAU)-Math.PI;
  if(!e||Math.abs(delta)>dt*23){w.cd=Math.max(0,w.cd);return}
  if(w.cd>0)return;
  w.cd+=attackPeriod(p,d.delay)*(p.overdrive>0?.8:1);w.n=(w.n||0)+1;
  if(fixed)w.kick=1;else w.k=1;
  if(d.program==='lens'||d.program==='penguin'){
   w.focus=w.foe===e.id?(w.focus||0)+1:1;w.foe=e.id
  }else if(d.key==='laser'&&!d.program){
   w.heat=w.foe===e.id?Math.min(8,(w.heat||0)+1):0;
   w.foe=e.id
  }
  const crit=p.dark>0||(!fixed||it.gyro>0)&&(chargeItem(p,'crit')||Math.random()<critPct(p)*.01);
  const output=mountPower(fixed,mirror,w.heavy,p);
  const n=attackPower(p,w)*output*(crit?critScale(p):1)*(1+(w.heat||0)*.125);
  const {count,share}=volley(it,w,d.count);
  const v={owner:p.id,x:o.x,y:o.y,a:w.a,g:w.g,n,crit,heavy:w.heavy,reach,foe:e.id,tx:e.x,ty:e.y,
   boost:it.star>0&&w.n%Math.max(2,9-it.star)===0,chill:it.quartz&&w.n%5===0,
   freeze:w.n%3===0,extra:count-d.count,share,impact:impactPower(it,w)};
  if(soloEngineer(p))v.bonusScale=output;
  if(d.program){
   v.fixed=fixed;v.slot=i;v.focus=w.focus;v.volley=w.n;
   if(fixed)v.mountId=w.mountId??=++this.uid;
   if(d.program==='rayfish'){
    v.lifetime=clamp(attackPeriod(p,d.delay)*.82,.24,.84);
    w.away=this.t+v.lifetime
   }
  }
  this.runDevice(p,v);
  if(!mirror&&capstone(p,1)&&w.n%5===0)this.harpoon(p,v,d);
  if(it.echo&&w.n%4===0&&this.echoes.length<48){
   const scale=.1*it.echo;
   this.echoes.push({...v,kind:2,n:n*scale,bonusScale:v.bonusScale===undefined?undefined:v.bonusScale*scale,at:this.t+.18})
  }
 }
 harpoon(p,v,d){
  // A single follow-up per attack, including multi-round launchers.
  const end=v.reach+46,x=cos(v.a),y=sin(v.a);
  let first=null,next=null,a=Infinity,b=Infinity;
  for(const e of this.en){
   if(e.hp<=0)continue;
   const dx=e.x-v.x,dy=e.y-v.y,dot=dx*x+dy*y;
   if(dot<0||dot>end+e.rad||Math.abs(dx*y-dy*x)>e.rad+6)continue;
   if(dot<a){next=first;b=a;first=e;a=dot}
   else if(dot<b){next=e;b=dot}
  }
  const length=next?Math.min(end,b+15):end;
  this.effect('harpoon',v.x,v.y,'#8efaff',v.x+x*length,v.y+y*length);
  const n=v.n*d.count*harpoonFactor;
  for(const e of [first,next])if(e)this.hurt(p,e,n,false,'piercing',0,v.bonusScale)
 }
 // Delayed attacks store IDs and coordinates only. A checkpoint can resume
 // a breath, fuse or return path without replaying its first hit.
 crewOrigin(p,v){
  return v.fixed?this.pets.find(o=>o.mountId===v.mountId)||v:
   p.ws[v.slot]?.g===v.g?grip(p,v.slot,this.t):v
 }
 crewHit(p,v,e,factor=1,kind='fire'){
  if(!e||e.hp<=0)return;
  const scale=(v.bonusScale??1)*factor,amount=v.power*factor;
  this.weaponHit(p,e,amount,v.crit,kind,v.chill,v.g,scale);
  if(v.triggered)return;
  v.triggered=true;
  if(v.boost)this.bomb(p,e.x,e.y,62,amount*.76,'#ff8345',0,'blast',scale);
  if(chargeItem(p,'shock'))this.lightning(p,e,16,1);
  if(chargeItem(p,'ric')){
   const other=this.nearest(e,this.en,[e.id],138);
   if(other){
    this.effect('zap',e.x,e.y,'#ffbd77',other.x,other.y);
    this.weaponHit(p,other,amount,v.crit,kind,v.chill,v.g,scale)
   }
  }
 }
 launchCrew(p,v,d,bore,target){
  this.flights??=[];
  v={...v,k:d.program,start:this.t,power:v.n*(v.impact??1)+bore};
  const {x,y,a,reach,k}=v;
  if(k==='drake'){
   v.beats=4;v.next=this.t;v.bonus=0;
   this.breathe(p,v);this.flights.push(v)
  }else if(k==='hammer'){
   let hits=0;
   this.effect('split',x,y,d.color,a,reach).heavy=v.heavy;
   for(const e of this.en)if(e.hp>0&&inCut(x,y,a,reach,104,e)){
    hits++;
    this.ignite(p,e,Math.min(5,v.power*.038),true);this.crewHit(p,v,e);
    if(!e.boss&&e.hp>0)e.stasis=Math.max(e.stasis,.25)
   }
   if(hits>=3&&this.readyAt(p,'temper',3)){
    p.bark=Math.max(p.bark||0,hpSteps(p));
    this.effect('ring',p.x,p.y,'#ffc870',34)
   }
  }else if(k==='lens'){
   const focused=v.focus>=3;
   const end=focused?{x:x+cos(a)*reach,y:y+sin(a)*reach}:target||{x:v.tx,y:v.ty};
   this.effect('ray',x,y-6,d.color,end.x,end.y).size=focused?4.6:2;
   if(!focused){
    if(target)this.ignite(p,target,v.power*.085,true);
    this.crewHit(p,v,target)
   }
   else for(const e of this.en)if(e.hp>0&&inCut(x,y,a,reach,0,e)){
    if(e.plates>0)e.plates--;
    this.ignite(p,e,v.power*.12,true);
    this.crewHit(p,v,e)
   }
  }else if(k==='jelly'){
   const skip=[];
   for(let i=0;i<3;i++){
    const e=(i&&this.aimEnemy(p,v,reach,'device',skip))||target;
    if(e)skip.push(e.id);
    this.flights.push({...v,foe:e?.id,tx:e?.x??v.tx,ty:e?.y??v.ty,arm:i-1,
     poisoned:e?.poison>0,end:this.t+.75,boost:!i&&v.boost,triggered:i!==0})
   }
  }else if(k==='rayfish'){
   v.px=x;v.py=y;v.angle=a;v.leg=0;v.hits=[];v.id=++this.uid;
   v.end=this.t+v.lifetime;this.flights.push(v)
  }else if(k==='smoker'){
   this.effect('smoke',x,y,d.color,reach);
   for(const e of this.en)if(e.hp>0&&dist(e,v)<=reach+e.rad){
    const power=v.power;
    v.power=power+3*(e.poison>0?e.doses:0)*(v.bonusScale??1);
    this.poison(p,e,3);this.crewHit(p,v,e,1,'poison');v.power=power
   }
  }else this.deepAttack(p,v,target)
 }
 deepAttack(p,v,tgt){
  if(!tgt?.hp||tgt.hp<0)return;
  const k=v.k,s=schoolOf(3,v.g),other=partnerOf(v.g),type=schools[s][2],col=schools[s][1];
  const {x,y,a,reach}=v,dir=cos(a),rise=sin(a),reachPt={x:x+reach*dir,y:y+reach*rise};
  const tint=other<0?col:schools[other][1],max=8;
  const used=new Set(),n=v.power;
  const mark=(e,j)=>{
   if(j===0)this.ignite(p,e,n*.062,true);
   if(j===1)this.poison(p,e,2);
   if(j===2)e.ice=Math.max(e.ice,1.75);
   if(j===3){
    if(e.void>0&&e.rift>=2)this.afflict(p,e,j);
    else{e.rift=e.void>0?(e.rift||0)+1:1;e.void=4}
   }
   if(j===4)this.afflict(p,e,j,k==='star'?4:2)
  };
  const hit=(e,factor=1,extra=0)=>{
   if(!(e?.hp>0)||used.has(e.id))return;
   used.add(e.id);
   mark(e,s);if(other>=0)mark(e,other);
   v.power=n+extra*(v.bonusScale??1);
   this.crewHit(p,v,e,factor,type);v.power=n
  };
  const ray=(o,to,width=2,c=col)=>this.effect('ray',o.x,o.y,c,to.x,to.y).size=width;
  const bolt=(o,to,c=col)=>this.effect('zap',o.x,o.y,c,to.x,to.y);
  const splash=(q,r,c=col)=>{
   const f=this.effect('shoal',q.x,q.y,c,r,s);
   f.to=other;f.species=k
  };
  const near=(q,r,act,limit=max)=>{
   let count=0;
   for(const e of this.en)if(e.hp>0&&dist(e,q)<=r+e.rad&&!used.has(e.id)){
    act(e);if(++count===limit)break
   }
  };
  const push=(q,e,force)=>{
   const b=angle(q,e),m=force*(e.boss?.16:1);
   e.knx=cos(b)*m;e.kny=sin(b)*m
  };
  const stop=fn=>{
   const shot=this.shots.find(o=>o.enemy&&o.t>0&&fn(o));
   if(shot){shot.t=0;this.effect('pop',shot.x,shot.y,col,24)}
  };
  const chill=(e,d)=>{if(!e.boss)e.stasis=Math.max(e.stasis,d)};
  const doses=e=>e.poison>0?e.doses:0;
  switch(k){
   case 'eel':{
    const q=this.nearest(tgt,this.en,[tgt.id],136),amount=clamp(doses(tgt),1,3);
    bolt(v,tgt);hit(tgt);
    if(q){bolt(tgt,q);hit(q,.62);for(let i=1;i<amount;i++)this.poison(p,q,2)}
    break
   }
   case 'urchin':case 'star':{
    const count=k==='star'?5:8;
    for(let i=0;i<count;i++){
     const b=a+i*TAU/count;
     ray(v,{x:x+cos(b)*reach,y:y+sin(b)*reach},1.45);
     for(const e of this.en)if(e.hp>0&&!used.has(e.id)&&inCut(x,y,b,reach,8,e)){
      hit(e);if(k==='urchin'&&dist(v,e)<82)this.poison(p,e,2)
     }
    }
    break
   }
   case 'fang':case 'narwhal':case 'steam':{
    const row=this.en.filter(e=>e.hp>0&&inCut(x,y,a,reach,0,e)).sort((a,b)=>dist(v,a)-dist(v,b));
    ray(v,reachPt,3);let extra=0,breaks=0;
    for(const e of row){
     const old=doses(e),ice=e.ice>0;
     hit(e,1,extra);
     if(k==='fang'&&old)extra=Math.min(30,extra+6);
     if(k==='narwhal'&&ice&&breaks++<2)this.nearGroup(e,2,116,q=>{bolt(e,q);hit(q,.4)},e)
    }
    if(k==='steam'){
     stop(q=>inCut(x,y,a,reach,0,q));
     for(let j=1;j<4;j++)splash({x:x+reach*dir*j/4,y:y+reach*rise*j/4},21,tint)
    }
    break
   }
   case 'pump':{
    const full=doses(tgt)>=4;ray(v,tgt,full?5:2);hit(tgt);
    if(full){
     tgt.doses=1;splash(tgt,57);
     if(this.readyAt(p,'pumped',3))this.restore(p,4)
    }
    break
   }
   case 'floe':{
    ray(v,tgt);splash(tgt,72);hit(tgt);chill(tgt,.6);
    near(tgt,72,e=>{if(dist(tgt,e)<34)chill(e,.6);hit(e,.76)});break
   }
   case 'shell':{
    stop(q=>dist(q,v)<reach);splash(v,reach);hit(tgt);near(v,reach,e=>hit(e,.82));break
   }
   case 'penguin':{
    const full=v.focus%3===0;
    ray(v,tgt,full?5:2);
    if(full){chill(tgt,1);splash(tgt,57)}
    hit(tgt,1,full?12:0);break
   }
   case 'comet':{
    this.effect('sleet',x,y,col,a,reach);
    let spread=true;
    for(const e of this.en)if(e.hp>0&&inCut(x,y,a,reach,87,e)){
     const cold=e.ice>0;hit(e);
     if(cold&&spread&&e.hp<=0){
      spread=false;this.nearGroup(e,4,138,q=>{q.ice=4;bolt(e,q)},e)
     }
    }
    break
   }
   case 'anchor':case 'flare':{
    splash(tgt,98);ray(v,tgt);
    const drag=e=>{
     const d=dist(tgt,e);if(d)push(tgt,e,-Math.min(400,d*6));
     hit(e,d<35?1:.63);
     if(d<35&&k==='anchor'&&e.hp>0)mark(e,3);
     if(d<35&&k==='flare')this.ignite(p,e,n*.11)
    };
    drag(tgt);near(tgt,98,drag);break
   }
   case 'clam':{
    const squeeze=tgt.void>0;
    if(squeeze&&tgt.plates>0)tgt.plates--;
    ray(v,tgt);splash(tgt,squeeze?68:34);
    hit(tgt,1,squeeze?18:0);break
   }
   case 'octo':{
    const tri=[tgt];this.nearGroup(tgt,2,149,e=>tri.push(e),tgt);
    const mid=tri.reduce((o,e)=>({x:o.x+e.x/tri.length,y:o.y+e.y/tri.length}),{x:0,y:0});
    const linked=tri.length===3&&tri.every(z=>z.void>0);
    tri.forEach((e,i)=>{
     bolt(i?tri[i-1]:v,e);if(linked)push(mid,e,-310);hit(e,i?.68:1)
    });
    if(linked)bolt(tri[2],tgt);break
   }
   case 'angler':{
    const d=dist(v,tgt);
    this.effect('harpoon',x,y,col,tgt.x,tgt.y);
    push(v,tgt,-Math.min(660,d*4));hit(tgt,1,4*Math.floor(d/60));break
   }
   case 'moon':{
    splash(v,reach);near(v,reach,e=>{
     const outer=dist(v,e)>reach*.65;
     push(v,e,242);hit(e);
     if(outer)this.hurt(p,e,n*.48,false,'void',0,0)
    },14);if(!used.has(tgt.id))hit(tgt);break
   }
   case 'plankton':{
    let o=v,e=tgt,steps=2;
    for(let j=0;j<steps&&e;j++){
     if(e.blight>0&&steps<5)steps++;
     bolt(o,e);hit(e,j?.58:1);o=e;e=this.nearest(o,this.en,[...used],113)
    }
    break
   }
   case 'lantern':{
    ray(v,tgt,2.6);hit(tgt);
    if(v.volley%4===0)this.nearGroup(tgt,3,118,q=>{splash(q,31);hit(q,.65)},tgt);
    break
   }
   case 'coral':{
    splash(v,reach);hit(tgt);near(v,reach,e=>hit(e,.7));
    if(used.size>=3&&this.readyAt(p,'coralAid',4))this.restore(p,3);
    break
   }
   case 'gill':{
    const fan=this.en.filter(e=>e.hp>0&&inCut(x,y,a,reach,94,e));
    const power=Math.min(6,fan.filter(e=>e.blight>0).length)*4;
    this.effect('sleet',x,y,col,a,reach).g=4;
    fan.forEach(e=>hit(e,1,power));break
   }
   case 'kiln':{
    this.effect('flame',x,y,col,a,reach);splash(tgt,74,tint);
    for(const e of this.en)if(e.hp>0&&inCut(x,y,a,reach,78,e)){
     const m=Math.min(2,doses(e));hit(e);
     for(let j=0;j<m;j++)this.poison(p,e,2)
    }
    break
   }
   case 'mist':{
    for(const o of [v,p]){splash(o,reach);near(o,reach,e=>hit(e,.82))}
    if(!used.has(tgt.id))hit(tgt);
    break
   }
   case 'siphon':{
    let sum=0;
    this.nearGroup(tgt,4,128,e=>{
     const m=Math.max(0,doses(e)-1);if(!m)return;
     const part=Math.min(4-sum,m);
     if(part){e.doses-=part;sum+=part;bolt(e,tgt,tint)}
    },tgt);
    ray(v,tgt);hit(tgt,1,6*sum);
    for(let j=0;j<sum;j++)this.poison(p,tgt,2);
    break
   }
   case 'viper':{
    const group=[tgt];this.nearGroup(tgt,3,130,e=>group.push(e),tgt);
    group.forEach((e,j)=>{
     const q=this.nearest(e,this.en,[e.id],113),old=doses(e);
     bolt(j?group[j-1]:v,e);hit(e,j?.54:1);
     if(q&&old){bolt(e,q,tint);this.afflict(p,q,4)}
    });break
   }
   case 'brinicle':{
    const ox=tgt.x+rise*101,oy=tgt.y-dir*101;
    ray(v,tgt);ray({x:ox,y:oy},{x:tgt.x-rise*101,y:tgt.y+dir*101},5,tint);
    for(const e of this.en)if(e.hp>0&&inCut(ox,oy,a+Math.PI/2,202,5,e)){
     hit(e);chill(e,.47)
    }
    break
   }
   case 'drift':{
    let fuel=0;splash(tgt,88);ray(v,tgt);
    near(tgt,88,e=>{if(e.blight>0)fuel+=2;hit(e,e===tgt?1:.6)});
    if(!used.has(tgt.id))hit(tgt);
    if(fuel)p.bark=Math.max(p.bark||0,Math.min(fuel,10));break
   }
   case 'geysers':{
    const behind={x:tgt.x+dir*65,y:tgt.y+rise*65};
    splash(tgt,52);splash(behind,52,tint);ray(v,tgt);
    for(const e of this.en)if(e.hp>0){
     const close=dist(e,tgt)<52+e.rad,far=dist(e,behind)<52+e.rad;
     if(close||far)hit(e);
     if(close&&far)this.hurt(p,e,n*.35,false,'fire',0,0)
    }
    break
   }
   case 'reef':{
    const ripe=tgt.blight>0;
    ray(v,tgt,3);hit(tgt);
    if(ripe&&tgt.void>0&&tgt.hp>0){tgt.blight=0;tgt.rift=2;this.afflict(p,tgt,3)}
    break
   }
   case 'sun':{
    const ends=this.en.filter(e=>e.hp>0&&e!==tgt&&dist(tgt,e)<137).sort((a,b)=>dist(b,tgt)-dist(a,tgt)).slice(0,2);
    ray(v,tgt);hit(tgt);
    for(const q of ends){
     ray(tgt,q,3,tint);
     for(const e of this.en)if(e.hp>0&&inCut(tgt.x,tgt.y,angle(tgt,q),dist(tgt,q)+1,0,e))hit(e,.67)
    }
    break
   }
   case 'probe':{
    splash(v,reach,tint);
    near(v,reach,e=>{push(v,e,-85-36*doses(e));hit(e)});
    if(!used.has(tgt.id))hit(tgt);
    break
   }
   case 'flies':{
    const burning=tgt.fire>0;
    bolt(v,tgt);hit(tgt);
    if(burning)this.nearGroup(tgt,3,159,e=>{this.effect('kindle',tgt.x,tgt.y,tint,e.x,e.y).to=e.id;hit(e,.54)},tgt);
    break
   }
   case 'anemone':{
    const m=doses(tgt);
    bolt(v,tgt);hit(tgt);
    this.nearGroup(v,5,reach,e=>{
     bolt(v,e,tint);hit(e,.56);
     for(let j=1;j<m;j++)this.poison(p,e,2)
    },tgt);
    break
   }
   case 'prism':{
    ray(v,tgt,4);hit(tgt);
    for(const b of [a-.54,a+.54]){
     ray(tgt,{x:tgt.x+cos(b)*145,y:tgt.y+sin(b)*145},2.5,tint);
     for(const e of this.en)if(e.hp>0&&inCut(tgt.x,tgt.y,b,145,9,e))hit(e,.74)
    }
    break
   }
  }
 }
 breathe(p,v){
  const o=this.crewOrigin(p,v),target=this.aimEnemy(p,o,v.reach);
  if(target){
   // A continuous breath follows its victim, without snapping to a new
   // target on the opposite side in the middle of a four-beat attack.
   const angleTo=angle(o,target),delta=angleTo-v.a;
   v.a=p.armory?v.a+clamp(Math.atan2(sin(delta),cos(delta)),-.5,.5):angleTo
  }
  const a=v.a;
  this.effect('flame',o.x,o.y,'#ff7925',a,v.reach).heavy=v.heavy;
  v.beats--;v.next+=.14;
  let slain=false;
  for(const e of this.en)if(e.hp>0&&inCut(o.x,o.y,a,v.reach,62,e)){
   this.ignite(p,e,v.power*.18);
   this.crewHit(p,v,e);
   if(e.hp<=0)slain=true
  }
  if(slain&&v.bonus<2){v.bonus++;v.beats++}
 }
 fuseBomb(p,v){
  const host=this.en.find(e=>e.id===v.foe&&e.hp>0);
  if(host){v.tx=host.x;v.ty=host.y;v.poisoned=host.poison>0}
  if(this.t+1e-7<v.end)return true;
  const x=v.tx,y=v.ty,r=(v.poisoned?78:40)+5*p.it.blast;
  this.effect('boom',x,y,v.poisoned?'#daff55':'#ff8252',r);
  if(v.poisoned)this.effect('smoke',x,y,'#a4e04e',r);
  for(const e of this.en)if(e.hp>0&&Math.hypot(x-e.x,y-e.y)<=r+e.rad){
   if(v.poisoned)this.ignite(p,e,Math.max(1,v.power*.21));
   else if(e===host)this.ignite(p,e,v.power*.064,true);
   this.crewHit(p,v,e,e===host?1:v.poisoned?.78:.44)
  }
  return false
 }
 mantaStep(p,v){
  const u=clamp((this.t-v.start)/v.lifetime,0,1),back=u>=.5;
  if(back&&!v.leg){v.leg=1;v.hits=[]}
  const o=back?this.crewOrigin(p,v):v;
  const x0=v.px,y0=v.py,a=v.a,s=sin(a),c=cos(a);
  const k=back?2*(1-u):u*2,h=back?sin(k*Math.PI)*22:0;
  const x=v.px=o.x+(v.x+v.reach*c-o.x)*k-s*h;
  const y=v.py=o.y+(v.y+v.reach*s-o.y)*k+c*h;
  const dx=x-x0,dy=y-y0;
  v.angle=Math.atan2(dy,dx);
  for(const e of this.en){
   if(e.hp<=0||v.hits.includes(e.id))continue;
   const t=clamp(((e.x-x0)*dx+(e.y-y0)*dy)/(dx*dx+dy*dy||1),0,1);
   if(Math.hypot(e.x-x0-t*dx,e.y-y0-t*dy)>e.rad+15)continue;
   v.hits.push(e.id);
   if(!back){
    const heat=v.power*.085;
    if(!(e.fire>0)||e.burn<=heat){
     this.ignite(p,e,heat,true);e.manta=v.id
    }
   }else if(e.manta===v.id&&e.fire>0){
    const ticks=Math.max(0,Math.ceil((e.fire-e.tick)/.5));
    const amount=e.burn*ticks;
    e.fire=0;e.manta=0;
    this.effect('boom',e.x,e.y,'#ff8033',28);
    if(amount)this.hurt(p,e,amount,false,'fire',0,0)
   }
   this.crewHit(p,v,e)
  }
  return u<1
 }
 moveCrew(){
  if(!this.flights?.length)return;
  this.flights=this.flights.filter(v=>{
   const p=this.ps[v.owner];if(!p||p.hp<=0)return false;
   if(v.k==='drake'){
    while(v.beats&&this.t+1e-7>=v.next)this.breathe(p,v);
    return v.beats>0
   }
   if(v.k==='jelly')return this.fuseBomb(p,v);
   return v.k==='rayfish'&&this.mantaStep(p,v)
  })
 }
 runDevice(p,v){
  const d=deviceDef(p,v.g),it=p.it,dx=cos(v.a),dy=sin(v.a);
  const target=this.en.find(e=>e.id===v.foe&&e.hp>0);
  const x=target?.x??v.tx,y=target?.y??v.ty;
  const type=d.key,bonusScale=v.bonusScale??1,bore=(it.pierce+(v.crit?it.nail*3:0))*bonusScale;
  if(d.program&&soloEngineer(p))return this.launchCrew(p,v,d,bore,target);
  const tip=(type==='rail'||type==='laser'?18:12)*(v.heavy?1.35:1);
  const ox=v.x+dx*tip,oy=v.y+dy*tip;
  if(type==='twin'||type==='saw'||type==='hive'){
   const count=d.count+v.extra,rocket=type==='hive',saw=type==='saw';
   const speed=(rocket?328:saw?508:621)+36*it.shell;
   const run=saw?(v.reach+18)/speed:Math.max(.75,(v.reach+68)/speed);
   const used=[];
   for(let j=0;j<count&&this.shots.length<380;j++){
    const center=j-(count-1)*.5,a=v.a+center*(rocket?.28:saw?.16:.035);
    const separation=type==='twin'?(j%2?3:-3):0;
    const near=Math.hypot(x-v.x,y-v.y)<38,l=near?0:tip;
    const z=rocket?(this.aimEnemy(p,v,v.reach,'device',used)||target):null;
    if(z)used.push(z.id);
    this.shots.push({owner:p.id,x:v.x+dx*l-dy*separation,y:v.y+dy*l+dx*separation,a,
     dx:cos(a)*speed,dy:sin(a)*speed,g:saw?9:rocket?3:0,t:saw?run*2:run,hits:[],pet:true,
     device:v.g,bonusScale:v.bonusScale===undefined?undefined:bonusScale*(v.share??1),
     n:(v.n+(saw?bore:0))*(v.share??1),crit:v.crit,chill:v.chill,blast:v.boost?62:rocket?43:0,
     pierce:saw?999:it.pierce+(v.crit?it.nail:0),turn:saw?run:0,seek:z?.id})
   }
   this.effect('pulse',ox,oy,d.color,v.a,v.g).heavy=v.heavy;return
  }
  const n=v.n*(v.impact??1)+bore;
  const ray=(endX,endY,width)=>{
   this.effect('ray',ox,oy,d.color,endX,endY).size=width*(v.heavy?1.35:1)
  };
  if(type==='miner'){
   const a=target?angle(target,this.nearest(target,this.ps)||p):v.a;
   const lead=Math.min(22,dist(v,{x,y})*.35);
   const mine={owner:p.id,k:2,g:v.g,x:x+cos(a)*lead,y:y+sin(a)*lead,tick:.3-it.shell*.02,life:3,
    n,crit:v.crit,chill:v.chill,r:v.boost?98:69,bonusScale:v.bonusScale};
   if(this.traps.length>=64){
    const pos=this.traps.findIndex(m=>m.k===2);
    if(pos>=0)this.detonate(this.traps.splice(pos,1)[0])
   }
   this.traps.push(mine);ray(mine.x,mine.y,1);return
  }
  let first=null;
  const hit=(e,kind,cold=false)=>{
   if(!first)first=e;
   this.weaponHit(p,e,n,v.crit,kind,cold||v.chill,v.g,bonusScale)
  };
  if(type==='rail'||type==='torch'){
   const beam=type==='rail';
   if(beam)ray(v.x+dx*v.reach,v.y+dy*v.reach,4);
   else this.effect('flame',v.x,v.y,'#ff762e',v.a,v.reach).heavy=v.heavy;
   for(const e of this.en)if(e.hp>0&&inCut(v.x,v.y,v.a,v.reach,beam?0:68,e)){
    if(!beam)this.ignite(p,e,n*.48);
    hit(e,beam?'mech':'fire')
   }
  }else if(type==='laser'||type==='tesla'){
   const coil=type==='tesla';
   if(coil)this.effect('zap',ox,oy,d.color,x,y);else ray(x,y,2.5);
   if(target){
    hit(target,coil?'shock':'plasma');
    if(coil)this.lightning(p,target,n*.77,3,bonusScale)
   }
  }else{
   const cold=type==='cryo',r=(cold?56:82)+it.blast*5;
   ray(x,y,1.5);
   this.effect(cold?'frost':'well',x,y,d.color,r);
   for(const e of this.en)if(e.hp>0&&Math.hypot(e.x-x,e.y-y)<=r+e.rad){
    if(cold&&v.freeze&&!e.boss)e.stasis=Math.max(e.stasis,.72);
    if(!cold){e.knx=(x-e.x)*(e.boss?2:7);e.kny=(y-e.y)*(e.boss?2:7)}
    hit(e,cold?'ice':'mech',cold)
   }
  }
  if(!first)return;
  if(v.boost)this.bomb(p,first.x,first.y,62,n*.76,d.color,0,'blast',bonusScale);
  if(chargeItem(p,'shock'))this.lightning(p,first,16,1);
  if(chargeItem(p,'ric')){
   const other=this.nearest(first,this.en,[first.id],138);
   if(other){this.effect('zap',first.x,first.y,d.color,other.x,other.y);hit(other,'mech')}
  }
 }
 detonate(m){
  const p=this.ps[m.owner],r=m.r+p.it.blast*5;
  m.life=0;this.effect('boom',m.x,m.y,machines[6].color,r);
  if(hasRule(this,'chaos'))for(const q of this.ps)if(dist(m,q)<r)this.damage(q,Math.max(2,m.n*.18));
  for(const e of this.en)if(e.hp>0&&dist(e,m)<=r+e.rad)this.weaponHit(p,e,m.n,m.crit,'mech',m.chill,m.g,m.bonusScale)
 }
 callReserve(p){
  const count=reserveSize(p),base=kennelSize(p);
  const columns=[3,6,7,9,5,2,4,1];
  p.reserves=Array.from({length:count},(_,j)=>({
   ...weapon(j>=base?[5,8][j-base]:columns[j%columns.length]),reserve:true,cd:.10*j,x:p.x,y:p.y,
   a:TAU*j/count,life:reserveSpan(p)
  }));
  if(p.it.dogFlare){
   const quarry=p.huntUntil>this.t&&this.en.find(e=>e.id===p.quarry&&e.hp>0&&dist(p,e)<450);
   const used=[];
   for(const w of p.reserves){
    const target=quarry||this.nearest(p,this.en,used,420)||this.nearest(p,this.en,null,420);
    if(target){used.push(target.id);this.columnRocket(p,w,target,18)}
   }
  }
  if(p.it.dogArmor){
   p.inv=Math.max(p.inv,Math.min(4,2+count*.2));
   this.effect('smoke',p.x,p.y,'#93caff',89)
  }
  this.effect('ring',p.x,p.y,'#ffd965',128)
 }
 updateColumn(p,dt){
  if(p.reserves?.length){
   for(const unit of p.reserves)unit.life-=dt;
   if(p.reserves[0].life<=0)p.reserves=[]
  }
  formColumn(p,this.t,dt);
  for(const row of [p.escorts,p.reserves||[]])for(const w of row){
   advanceWeapon(w,dt);
   const marked=p.huntUntil>this.t&&(!p.advancing||p.it.dogRadio)&&this.en.find(e=>e.id===p.quarry&&e.hp>0&&dist(e,w)<areaAt(p,p.it.dogRadio?310:230));
   const e=marked||this.aimEnemy(p,w,areaAt(p,210));
   if(!e){w.cd=Math.max(0,w.cd);continue}
   const delta=angle(w,e)-w.a,turn=Math.atan2(sin(delta),cos(delta));
   w.a+=clamp(turn,-dt*14,dt*14);
   if(Math.abs(turn)>.32||w.cd>0||this.shots.length>=279)continue;
   const def=gunSpec(p.h,w.g),count=def[3];
   // Light escorts deliver about one third of a starter's output together.
   // Reserve power is fixed instead of copying a red-rank primary gun.
   const delay=Math.max(.25,def[2]),factor=w.reserve?.28:.17;
   w.n++;w.cd+=delay/Math.sqrt(rateScale(p));w.pop=.125;
   const n=(def[1]/def[2]*delay+devicePoints(p))*factor*engineering(p)*(1+.08*talent(p,1))+(w.reserve?5*castGear(p,2):0);
   const tip=dist(w,e)<24?w:barrel(w,w.a,w.g);
   this.effect('fire',tip.x,tip.y,def[7],w.a,w.g).auto=true;
   for(let j=0;j<count;j++){
    const crit=!!p.it.gyro&&Math.random()<critPct(p)*.01;
    const shot=this.launch(p,tip,w.a+(j-(count-1)/2)*.083,w.g,n*(crit?critScale(p):1),crit,false,true);
    if(shot){
     shot.support=true;
     if(p.it.dogTracer&&w.n%3===0)shot.pierce+=2
    }
   }
  }
 }
 prepareRound(p,w,shot,enemy,j){
  if(!shot)return;
  const g=w.g;
  shot.field=true;shot.part=j;shot.burst=w.n;
  if(g===10){shot.t=.48;shot.pierce+=1}
  if(g===11){
   const target=j?this.nearest(p,this.en,[enemy.id],255):null;
   shot.seek=target?.id??enemy.id;shot.t=1.26
  }
  if(g===3&&p.convoy&&p.huntUntil>this.t)shot.seek=p.quarry;
  if(g===9){shot.t=1.49;shot.turn=.74}
 }
 fieldContact(p,e,s){
  const g=s.arm,lit=e.fire>0,doses=e.poison>0?e.doses:0,cold=e.ice>0,
   marked=e.void>0,infected=e.blight>0,tracked=p.convoy&&p.quarry===e.id&&p.huntUntil>this.t;
  let extra=0;
  switch(g){
  case 0:
   if(lit)s.pierce=Math.min(4,s.pierce+1);
   if(s.burst%(p.convoy?4:3)===0)this.ignite(p,e,3);
   break;
  case 3:
   this.ignite(p,e,4);
   if(lit)this.transmit(p,e,0,2,134,e);
   break;
  case 10:
   this.ignite(p,e,3.2);
   if(doses&&this.readyAt(p,'dragons',.63))this.blasts.push([p,e.x,e.y,91,19+doses*5,'#ff963f',31,'fire']);
   break;
  case 1:
   // Per target and per volley, never seven free poison stacks.
   if(e.salted!==s.burst){
    e.salted=s.burst;this.poison(p,e,2.4);
    if(!p.convoy||tracked)this.poison(p,e,2.4)
   }
   if(doses>=5)extra=4;
   break;
  case 6:if(s.burst%4===0)this.poison(p,e,1.8);extra=2*doses;break;
  case 11:this.poison(p,e,3);if(doses)this.transmit(p,e,1,1,150,e);break;
  case 7:
   if(cold&&!p.convoy&&((e.frostPulse=(e.frostPulse||0)+1)%3===0))this.freezeAt(e,30,.5);
   break;
  case 2:
   if(cold)this.nearGroup(e,2,146,q=>{
    this.effect('zap',e.x,e.y,'#90faff',q.x,q.y);q.ice=2;
    this.hurt(p,q,16,false,'ice')
   },e);
   break;
  case 12:extra=(s.hits.length-1)*14;s.chill=true;break;
  case 5:this.afflict(p,e,3);break;
  case 9:
   if(marked&&s.returning)e.rift=2;
   this.afflict(p,e,3);break;
  case 13:
   this.afflict(p,e,3);
   if(marked)s.blast+=32;
   this.effect('well',e.x,e.y,'#be91ff',s.blast+45);
   for(const q of this.en)if(q!==e&&q.hp>0&&!q.boss&&dist(q,e)<s.blast+45){
    q.knx=(e.x-q.x)*5;q.kny=(e.y-q.y)*5
   }
   break;
  case 4:
   this.afflict(p,e,4);
   this.nearGroup(e,infected?3:2,infected?198:144,q=>{
    this.effect('zap',e.x,e.y,'#ff84b4',q.x,q.y);this.afflict(p,q,4);
    this.hurt(p,q,s.n*.46,false,'shock')
   },e);
   break;
  case 8:
   if(s.part%2===0)this.afflict(p,e,4);
   else if(infected&&this.readyAt(p,'twinDrain',1.5))this.restore(p,2);
   break;
  case 14:
   this.afflict(p,e,4);
   if(infected&&this.readyAt(p,'sporeBomb',.7)){
    this.nearGroup(e,3,176,q=>{
     this.afflict(p,q,4);this.effect('zap',e.x,e.y,'#ff80aa',q.x,q.y);
     this.hurt(p,q,19,false,'blight')
    },e)
   }
  }
  return extra
 }
 shoot(p,w,i,dt){
  if(p.h===2)return this.swing(p,w,i,dt);
  if(p.h===3)return this.operate(p,w,i,dt);
  const hand=handHeld(p,i);
  w.k=Math.max(0,w.k-dt*7);
  advanceWeapon(w,dt);
  const o=hand?p:grip(p,i,this.t);
  const reach=areaAt(p,Math.max(95,(familyOf(w.g)===1?155:familyOf(w.g)===2?232:182)+attr(p,'range')));
  const e=this.aimEnemy(p,o,reach,p.convoy?'device':'gun');
  const aim=e?angle(o,e):(p.face===1?0:Math.PI);
  const g=w.g,f=familyOf(g),def=shotSpec(p,g),it=p.it;
  const from=hand?(w.bearing??w.a):w.a;
  const delta=Math.atan2(sin(aim-from),cos(aim-from)),locked=Math.abs(delta)<=dt*23;
  const bearing=mod(from+clamp(delta,-dt*23,dt*23)+Math.PI,TAU)-Math.PI;
  const close=e&&dist(o,e)<(hand?50:42);
  if(p.convoy)w.a=bearing;else poseWeapon(p,i,this.t,bearing,locked&&!close?e:null);
  if(!e||!locked){w.cd=Math.max(0,w.cd);return}
  if(w.cd>0||this.shots.length>210)return;
  w.n++;w.cd+=attackPeriod(p,def[2]);w.k=1;if(p.convoy)w.pop=.125;
  const a=w.a,tip=muzzle(p,i,this.t);
  this.effect('fire',tip.x,tip.y,def[7],a,f);
  const {count,share}=volley(it,w,def[3]);
  const chill=it.quartz&&w.n%5===0,echo=it.echo&&w.n%4===0;
  const boost=it.star>0&&w.n%Math.max(2,9-it.star)===0;
  const damage=attackPower(p,w)*share,aimed=chargeItem(p,'crit');
  for(let j=0;j<count;j++){
   const crit=aimed||(p.h===0&&p.special>0)||p.dark>0||Math.random()<critPct(p)*.01;
   const dmg=damage*(crit?critScale(p,true):1);
   const dir=a+(j-(count-1)/2)*(f===1?.112:.061)+(f===6?rand(-.074,.074):0);
   const origin=close?o:tip;
   const shot=this.launch(p,origin,dir,g,dmg,crit,boost,false,chill);
   if(p.armory)this.prepareRound(p,w,shot,e,j);
   if(echo&&this.echoes.length<48)this.echoes.push({owner:p.id,x:origin.x,y:origin.y,a:dir,g,n:dmg*.1*it.echo,crit,boost,chill,at:this.t+.18})
  }
 }
 lightning(p,e,n,chains,bonusScale=1){
  if(linked(p,'arc'))chains++;
  let z=e,seen=[e.id];while(chains-->0){
   let to=this.nearest(z,this.en,seen,156);if(!to)return;
   seen.push(to.id);this.effect('zap',z.x,z.y,powerColors.shock,to.x,to.y);
   this.hurt(p,to,n,false,'shock',0,bonusScale);n*=.83;z=to
  }
 }
 bullets(dt){
  const grid=this.en.length*this.shots.length>5000?shotGrid(this.en):null;
  for(let s of this.shots){
   s.t-=dt;if(s.t<=0)continue;
   if(s.turn&&s.t<=s.turn){
    if(s.field)s.returning=true;
    s.turn=0;s.dx*=-1;s.dy*=-1;s.a+=Math.PI;s.hits=[]
   }
   if(s.seek!==undefined){
    const foe=this.en.find(e=>e.id===s.seek&&e.hp>0)||this.aimEnemy(this.ps[s.owner],s,175);
    if(foe){
     s.seek=foe.id;
     const da=angle(s,foe)-s.a,speed=Math.hypot(s.dx,s.dy);
     s.a+=clamp(Math.atan2(sin(da),cos(da)),-12*dt,12*dt);
     s.dx=speed*cos(s.a);s.dy=speed*sin(s.a)
    }
   }
   const ox=s.x,oy=s.y;s.x+=s.dx*dt;s.y+=s.dy*dt;
   if(s.enemy){
    const admiral=this.ps[0];
    if(admiral?.convoy&&admiral.hp>0&&admiral.it.dogScreen&&!(admiral.proc.dogScreen>this.t)){
     const near=o=>dist(o,s)<=44;
     const unit=admiral.escorts?.find(near)||admiral.reserves?.find(near)||admiral.ws.find(near);
     if(unit){
      admiral.proc.dogScreen=this.t+1.5;s.t=0;
      this.effect('zap',unit.x,unit.y,'#9afff6',s.x,s.y);
      this.effect('pop',s.x,s.y,'#74fff0',10);continue
     }
    }
    if(this.ps.some(q=>q.h===3&&q.hp>0&&q.dome>0&&dist(q,s)<108)){
     this.effect('pop',s.x,s.y,'#74fff0',10);s.t=0;continue
    }
    if(hasRule(this,'chaos')){
     const list=grid?(grid.get(cellId(Math.floor(s.x/96),Math.floor(s.y/96)))||[]):this.en;
     const z=list.find(e=>e.id!==s.from&&e.hp>0&&dist(e,s)<e.rad+2);
     if(z){this.hurt(this.nearest(z,this.ps),z,s.n,false,'blast');s.t=0;continue}
    }
    for(let p of this.ps)if(p.hp>0&&dist(s,p)<17){this.damage(p,s.n);s.t=0;break}
    continue
   }
   const p=this.ps[s.owner],it=p.it,vx=s.x-ox,vy=s.y-oy;
   const near=grid?grid.get(cellId(Math.floor(s.x/96),Math.floor(s.y/96))):this.en;
   if(!near)continue;
   for(let e of near){
    if(e.hp<=0||Math.abs(s.x-e.x)>e.rad+45||Math.abs(s.y-e.y)>e.rad+45||s.hits.includes(e.id))continue;
    const t=clamp(((e.x-ox)*vx+(e.y-oy)*vy)/(vx*vx+vy*vy||1),0,1);
    if(Math.hypot(ox+vx*t-e.x,oy+vy*t-e.y)>e.rad+(s.g===9?10:s.field&&s.arm===12?10+3*s.hits.length:4))continue;
    s.hits.push(e.id);
    const type=s.g===7?'ice':s.g===4?'shock':s.g===5?'plasma':s.pet?'mech':'normal';
    const payload=s.field?this.fieldContact(p,e,s):0;
    const assisted=p.convoy?this.columnContact(p,e,s):0;
    this.weaponHit(p,e,s.n+assisted+payload,s.crit,type,s.chill||s.g===7,p.armory&&s.pet&&p.h!==3?-1:s.arm??s.device,s.bonusScale);
    if(p.h===0||p.h===4)this.classHit(p,e,s);
    if(s.blast)this.bomb(p,e.x,e.y,s.blast,s.n*.76,s.device!==undefined?machines[s.device].color:guns[s.g][7],0,'blast',s.bonusScale);
    if(s.g===4&&!s.field)this.lightning(p,e,s.n*.7,2);
    if(chargeItem(p,'shock'))this.lightning(p,e,16,1);
    if(chargeItem(p,'ric')&&s.hits.length<5&&(s.device===undefined||familyOf(s.device)!==1)){
     let to=this.nearest(e,this.en,s.hits,175);
     if(to){if(s.seek!==undefined)s.seek=to.id;s.a=angle(e,to);const v=Math.hypot(s.dx,s.dy);s.dx=v*cos(s.a);s.dy=v*sin(s.a);break}
    }
    if(--s.pierce<0){s.t=0;break}
   }
  }
  this.shots=this.shots.filter(s=>s.t>0)
 }
 equipment(p,dt){
  const it=p.it;
  if(it.filterMask){
   let near=0;
   for(const e of this.en)if(e.hp>0&&e.poison>0&&dist(e,p)<160&&++near===6)break;
   p.filterBonus=near
  }
  if(it.batteryCore&&this.readyAt(p,'batteryCore',4)){
   this.nearGroup(p,4,areaAt(p,250),e=>{
    this.effect('zap',p.x,p.y,powerColors.shock,e.x,e.y);
    this.hurt(p,e,28,false,'shock')
   })
  }
  p.escape-=dt;p.dark-=dt;p.drainCD-=dt;p.unhurt+=dt;
  if(it.crowd){
   let hits=0;
   for(const e of this.en)if(e.hp>0&&(e.x-p.x)**2+(e.y-p.y)**2<=40000&&++hits===32)break;
   p.near=hits
  }
  const claws=attr(p,'melee');
  if(claws&&(p.claws-=dt)<=0){
   p.claws=1.2;this.effect('ring',p.x,p.y,powerColors.melee,74);
   for(const e of this.en)if(dist(p,e)<74+e.rad)this.hurt(p,e,claws,false,'melee')
  }
  if(it.tide&&(p.tide-=dt)<=0){p.tide+=5;this.bomb(p,p.x,p.y,120,36*it.tide,'#73eaff',275)}
  if(p.h===2){
   if(it.tower&&(p.thunderPalm-=dt)<=0){
    const e=this.aimEnemy(p,p,96);
    if(e){
     const crit=it.gyro&&Math.random()<critPct(p)/100;
     const petHit=base=>machineHit(p,base)*(crit?critScale(p):1);
     p.thunderPalm=1.3;this.effect('zap',p.x,p.y-9,powerColors.shock,e.x,e.y);
     this.hurt(p,e,petHit(48),!!crit,'shock');this.lightning(p,e,petHit(42),3)
    }
   }
   if(it.mirrorbot&&(p.echoPalm-=dt)<=0){
    const w=bestWeapon(p),d=dojoArm(p,w.g),e=this.aimEnemy(p,p,meleeRange(p,w)+8);
    if(e){
     p.echoPalm=d.delay;
     this.strike(p,{g:w.g,a:angle(p,e),n:machineHit(p,d.damage*d.count*gpower(w.r)*.12),off:true,side:-1,crit:false})
    }
   }
  }
  if(it.mine&&(p.mine-=dt)<=0){
   p.mine+=4;
   if(p.h===2)this.bomb(p,p.x,p.y,84,machineHit(p,70*it.mine),powerColors.trap,120,'melee');
   else this.traps.push({k:0,x:p.x,y:p.y,life:13,tick:.28,owner:p.id})
  }
  if(it.comet&&p.motion>.5&&(p.trail-=dt)<=0){
   p.trail+=.2;this.traps.push({k:1,x:p.x-p.dx*12,y:p.y-p.dy*12,life:1.65,tick:.02,owner:p.id})
  }
 }
 trapStep(dt){
  if(!this.traps.length)return;
  for(const m of this.traps){
   m.life-=dt;m.tick-=dt;if(m.life<=0&&m.k===2){this.detonate(m);continue}
   if(m.life<=0||m.tick>0)continue;
   const p=this.ps[m.owner];
   if(m.k===2){
    if(this.nearest(m,this.en,null,52))this.detonate(m)
   }else if(!m.k){
    if(this.nearest(m,this.en,null,34)){m.life=0;this.bomb(p,m.x,m.y,84,machineHit(p,70*p.it.mine),powerColors.trap,120,'mech')}
   }else{
    m.tick=.35;
    for(const e of this.en)if(e.hp>0&&dist(e,m)<=e.rad+16)this.ignite(p,e,16)
   }
  }
  this.traps=this.traps.filter(m=>m.life>0)
 }
 steer(p,input,dt){
  let x=input?.x||0,y=input?.y||0,n=Math.hypot(x,y);
  p.advancing=n>.06||p.h===1&&p.special>0;
  if(n>.06){p.dx=x/n;p.dy=y/n;if(Math.abs(x)>.1)p.face=Math.sign(x)}
  p.motion+=(Math.min(1,n)-p.motion)*(1-Math.exp(-dt*motionRise));
  p.planted=n<.06?Math.min(1,p.planted+dt):0;
 }
 walk(p,step,dt){
  const x=p.x,y=p.y;
  p.x=worldAt(p,x+step*p.dx);p.y=worldAt(p,y+step*p.dy);
  const moved=Math.hypot(p.x-x,p.y-y);
  p.walk+=Math.min(dt*15.4,moved*(p.h===2?.054:.062));this.discover(p);
  if(moved<.001&&step>0){p.motion=0;p.advancing=false}
  return moved
 }
 updateHero(p,input,dt){
  if(p.hp<=0)return;
  this.steer(p,input,dt);
  if(p.it.compass&&(p.compass-=dt)<=0){
   p.compass=8;for(const l of this.loot)l.pull=true;
   this.effect('ring',p.x,p.y,'#92aaff',178)
  }
  this.equipment(p,dt);this.grow(p,dt);
  const speed=moveSpeed(p);
  let step=dt*speed*p.motion;
  if(p.flight>0){step=Math.min(dt,p.flight)*430;p.advancing=true;p.planted=0}
  if(p.h===1&&p.special>0){
   step=dt*410;
   if(p.jump>0&&p.special-dt<=(p.jump-1)*.25+1e-9){
    p.jump--;const r=talent(p,2);
    if(p.style>=0&&p.style%3===1&&p.h===p.book.hero)this.transmit(p,p,planBranch(p.style),3,160);
    if(!p.jump&&castGear(p,3))this.restore(p,12);
    this.bomb(p,p.x,p.y,82+r*12+24*castGear(p,1),89*(1+.25*r)+24*castGear(p,2),'#c5ff54',125)
   }
  }
  if(p.h===2&&p.afters>0&&(p.afterCD-=dt)<=1e-9){
   p.afters--;p.afterCD+=.6;
   this.bomb(p,p.x,p.y,148+26*castGear(p,0),70,heroes[2][4],p.special>0?0:265,'melee')
  }
  this.travelProcs(p,this.walk(p,step,dt));
  if(p.h===3){
   if(hasCrewPilot(p))this.pilotStep(p,dt);
   if(p.overdrive>0)p.overdrive=Math.max(0,p.overdrive-dt);
   if(p.dome>0){p.dome=Math.max(0,p.dome-dt);if(!p.dome)p.screenHP=0}
   p.autoIn=(p.autoIn||0)-dt;
   if(p.autoIn<=1e-8)this.refreshBattery(p);
   this.gardenStep(p,dt)
  }
  if(p.h===0&&p.special>0&&p.special<=dt&&castGear(p,2))this.freeze(p,160,1.4);
  p.inv-=dt;p.cd=Math.max(0,p.cd-dt);p.special=Math.max(0,p.special-dt);p.guard-=dt;
  if(p.rallyTime>0)p.rallyTime-=dt;
  p.heal+=dt*recovery(p);
  if(p.heal>=1){p.heal--;this.restore(p,1)}
  if(p.convoy)this.updateColumn(p,dt);
  p.ws.forEach((w,i)=>this.shoot(p,w,i,dt));
  if(p.it.aura&&(p.aura-=dt)<=0){this.bomb(p,p.x,p.y,81,p.it.aura*22,powerColors.fire,0,'fire');p.aura=2}
  if(p.it.mint&&(p.ice-=dt)<=0){this.effect('ring',p.x,p.y,'#88edff',186);for(let e of this.en)if(dist(p,e)<186){e.ice=3;this.hurt(p,e,p.it.mint*31,false,'ice')}p.ice=6}
  if(p.it.boom&&(p.grenade-=dt)<=0){
   const e=this.aimEnemy(p,p,p.h===2?94:99999);
   if(e){
    if(p.h===2)this.bomb(p,p.x,p.y,94,65*p.it.boom,'#ffbe38',260,'melee');
    else this.bomb(p,e.x,e.y,82,65*p.it.boom);
    p.grenade=4
   }
  }
  if(p.it.drone&&(p.drone-=dt)<=0){for(let i=0;i<p.it.drone;i++){
   let o=satellite(p,i,this.t,true),to=this.aimEnemy(p,o,p.h===2?38:350);
   if(p.h===2){
    if(to){
     const crit=p.it.gyro&&Math.random()<critPct(p)/100;
     this.hurt(p,to,machineHit(p,26)*(crit?critScale(p):1),!!crit,'melee');
     this.effect('ring',o.x,o.y,powerColors.melee,18)
    }
    continue
   }
   if(to){const crit=p.it.gyro&&Math.random()<critPct(p)/100;this.launch(p,o,angle(o,to),0,machineHit(p,16)*(crit?critScale(p):1),!!crit,false,true)}
  }p.drone=.35}
  for(let i=0;i<p.it.orbit;i++){let o=satellite(p,i,this.t);for(let e of this.en)if(e.blade<=0&&dist(e,o)<e.rad+10){e.blade=.27;this.hurt(p,e,35+attr(p,'melee'),false,'melee')}}
 }
 decorate(e){
  const band=this.d+difficulties[this.difficulty].advance;
  if(!e.gunner&&!e.chief&&!e.rush&&this.d>=rangedWave&&band>=3&&Math.random()<Math.min(.46,.13+.023*band)){
   const candidates=[];
   for(let i=1;i<species.length;i++){
    const a=species[i];if(a[1]===e.kind&&band>=a[2])candidates.push(i)
   }
   if(candidates.length)this.specialize(e,pick(candidates))
  }
  const solo=this.ps.length===1;
  if(solo?!crownOpen(this):this.d<eliteWave)return;
  const odds=solo?Math.min(.055,.012+.001*(this.d-crownStart(this))+.003*this.difficulty):
   Math.min(.19,.035+.006*(this.d-eliteWave)+.009*this.difficulty);
  if(e.elite||!e.gunner&&(e.chief||Math.random()<odds&&crownSlot(this))){
   if(solo)this.nextCrown=this.t+Math.max(5,12-.18*(this.d-crownStart(this)));
   if(!e.elite){e.elite=true;e.hp=e.max=e.max*1.32;e.force*=1.12}
   e.trait=1+Math.floor(Math.random()*4);e.eliteCD=2.5;
   if(e.trait===1)e.plates=2
  }
 }
 specialize(e,k){
  const [,kind,,hp,speed]=species[k];
  if(kind!==e.kind)return;
  e.role=k;e.hp=e.max=e.max*hp;e.speed*=speed;
  if(k===4)e.plates=1;
  if(k===6)e.rush=true;
  if(k===5||k===8)e.support=1.65;
  if(k===8)e.charges=3
 }
 inspire(e){
  let count=0;
  for(const q of this.en)if(q!==e&&q.hp>0&&!q.boss&&!q.haste&&(q.x-e.x)**2+(q.y-e.y)**2<126**2){
   q.haste=1.65;if(++count>=4)break
  }
  if(count)this.effect('ring',e.x,e.y,'#ffda79',88)
 }
 fieldRole(e,p,dt,d){
  if(e.haste>0)e.haste=Math.max(0,e.haste-dt);
  if(e.trait>=3&&(e.eliteCD-=dt)<=0){
   if(this.d>=rangedWave&&e.trait===3&&d>=85&&d<=340&&clearShot(this,e,p)){
    for(let j=0;j<6&&this.shots.length<450;j++){
     const a=angle(e,p)+TAU*(j+.38)/6;
     this.shots.push({x:e.x,y:e.y,dx:cos(a)*128,dy:sin(a)*128,t:this.rush?threatRange(e)/128:2.7,enemy:true,from:e.id,n:(7+this.d*.48)*e.force})
    }
   }
   if(e.trait===4)this.inspire(e);
   e.eliteCD=e.trait===3?5:4
  }
  if(e.support>0&&(e.support-=dt)<=0){
   if(e.role===5)this.inspire(e);
   if(e.role===8){
    let best=null,dd=145*145;
    for(const z of this.en)if(z!==e&&!z.boss&&!z.chief&&!z.warden&&!z.soul&&z.hp>0&&z.hp<z.max){
     const delta=(z.x-e.x)**2+(z.y-e.y)**2;
     if(delta<dd){dd=delta;best=z}
    }
    if(best){
     best.hp=Math.min(best.max,best.hp+Math.min(e.max*.18,best.max*.22));
     this.effect('zap',e.x,e.y,'#83ffbf',best.x,best.y);e.charges--
    }
   }
   if(e.role===5||e.charges>0)e.support=e.role===5?4:3.2
  }
 }
 beginSmash(e,p,biome){
  const pattern=e.boss?biome:e.role===7?4:5;
  // Coordinates are frozen once, on the first wind-up frame. Drawing uses
  // these very same discs, including the hollow centre of the candy ring.
  const span=[1.16,1.23,1.12,1.16,1.03,.92][pattern];
  const r=[42,107,57,62,43,48][pattern];
  const x=p.x+(pattern===4?p.dx*p.motion*48:0),y=p.y+(pattern===4?p.dy*p.motion*48:0);
  const z=e.target={x,y,r,span,t:span,pattern};
  if(pattern===0||pattern===2){
   const a=angle(e,p)+(pattern===0?Math.PI/2:0);
   z.ax=cos(a)*(pattern===0?72:49);z.ay=sin(a)*(pattern===0?72:49)
  }
  if(pattern===1)z.hole=39;
  if(pattern===3)z.cross=true;
  if(e.boss)this.effect('omen',e.x,e.y,bossTints[biome],biome);
  e.cd=e.boss?2.95:4
 }
 endSmash(e,biome,a){
  const z=e.target;
  for(const o of smashZones(z))this.effect('boom',o.x,o.y,e.boss?bossTints[biome]:'#ff556b',z.r);
  for(const h of this.ps)if(smashContact(h,z))
   this.damage(h,(19+this.d)*e.force*(hasRule(this,'frailty')?2:1));
  if(z.cross){
   this.effect('zap',z.x-350,z.y,'#ff46a4',z.x+350,z.y);
   this.effect('zap',z.x,z.y-350,'#ff46a4',z.x,z.y+350)
  }
  if(e.boss&&biome===2&&this.en.length<=swarmLimit-6)
   for(let i=0;i<6;i++)this.arrive(a+i*TAU/6,0,1);
  e.target=null;e.recovery=.32
 }
 updateEnemy(e,dt){
  let p=this.nearest(e,this.ps);if(!p||e.hp<=0)return;
  // A living sumo can pull normal enemies off a teammate during his
  // invulnerable stance. Bosses, wardens and player shadows resist it.
  let grapple=false;
  if(!e.boss&&!e.warden&&e.copy===undefined){
   let best=Infinity;
   for(const q of this.ps)if(q.h===2&&q.special>0&&q.hp>0){
    const d=(q.x-e.x)**2+(q.y-e.y)**2;
    if(d<best&&d<areaAt(q,ringRadius)**2){best=d;p=q;grapple=true}
   }
  }
  if(e.soul&&(e.soul-=dt)<=0){e.hp=0;this.cancelAttacks(e);return}
  const biome=e.biome??this.world;
  if(p.battle&&e.stasis>0&&e.ice>0){
   p.battle.frozen+=Math.min(dt,e.stasis,e.ice);
   if(!e.wasFrozen){e.wasFrozen=true;p.battle.chilled++}
  }
  e.hit-=dt;e.ice-=dt;e.blade-=dt;
  if(e.ward>0)e.ward=Math.max(0,e.ward-dt);
  if(e.mark>0)e.mark-=dt;if(e.thermal>0)e.thermal-=dt;
  if(e.void>0)e.void-=dt;
  if(e.blight>0){
   e.blight-=dt;e.sporeTick-=dt;
   if(e.sporeTick<=1e-7){this.hurt(this.ps[e.host],e,4,false,'blight');e.sporeTick+=.75}
  }
  if(e.poison>0){
   e.poison-=dt;e.toxicTick-=dt;
   if(e.toxicTick<=1e-7){
    this.hurt(this.ps[e.source],e,e.doses*e.toxin,false,'poison');e.toxicTick+=.5
   }
  }
  if(e.emberAt&&this.t>=e.emberAt){
   e.emberAt=0;
   if(!(e.fire>0))this.ignite(this.ps[e.emberOwner],e,e.emberDamage,!e.fullEmber)
  }
  if(e.fire>0){
   if(e.leapAt&&this.t>=e.leapAt)this.jumpFire(this.ps[e.arson],e,false);
   e.fire-=dt;e.tick-=dt;
   if(e.tick<=0){
    const src=this.ps[e.arson],extra=src.it.ember?healthSlice(src,e,'ember',this.t,.015):0;
    this.hurt(src,e,e.burn+src.it.bellows*2,false,'fire',extra);e.tick=.5
   }
  }
  if(e.hp<=0)return;
  if(e.stasis>0){e.stasis=Math.max(0,e.stasis-dt);return}
  if(e.airUntil>this.t||e.blindUntil>this.t)return;
  if(e.charmedUntil>this.t)return this.duel(e,dt);
  if(e.boss&&!e.fury&&e.hp<=e.max*.5){
   e.fury=true;e.reload*=1.38;e.speed*=1.18;
   this.effect('ring',e.x,e.y,'#ff5277',104)
  }
  e.cd-=dt*e.reload;
  const d=dist(p,e);
  // Never move a live pursuer between edges. At population pressure a
  // distant, unseen grunt can retire. Its replacement is a fresh arrival.
  if(this.en.length>swarmLimit*.8&&d>this.retireAt&&!e.boss&&!e.warden&&!e.chief&&
     e.copy===undefined&&!e.target&&!e.dash&&!e.fire&&!e.poison&&!e.blight&&
     !this.ps.some((_,i)=>inView(e,viewRect(this,i,144)))){
   e.hp=0;this.cancelAttacks(e);return
  }
  if(e.role||e.trait||e.haste)this.fieldRole(e,p,dt,d);
  if(e.recovery>0)e.recovery=Math.max(0,e.recovery-dt);
  if(e.rush&&!grapple){
   if(!e.dash&&d<188&&d>74){
    // Telegraph a fixed straight line. It never rotates after the warning.
    e.dash={a:angle(e,p),t:.86-.065*this.difficulty,length:d+38};
    e.face=cos(e.dash.a)<0?-1:1
   }
   if(e.dash){
    const z=e.dash;
    z.t-=dt;
    if(z.t>=0)return;
    const step=Math.min(z.length,dt*(e.ice>0?224:390));
    e.x+=cos(z.a)*step;e.y+=sin(z.a)*step;e.phase+=step*.11;z.length-=step;
    for(const h of this.ps)if(h.hp>0&&dist(e,h)<e.rad+9)this.damage(h,(32+this.d*.85)*e.force);
    if(z.length<=0){delete e.dash;delete e.rush;if(e.role===6){e.stasis=.38;e.plates=0}}
    return
   }
  }else if(e.dash){delete e.dash;delete e.rush}
  // Distance from the camera must never change an enemy's stride. Only
  // explicit skills, debuffs and the overtime duel affect pursuit here.
  let speed=e.speed;
  if(grapple)speed+=clamp((d-38)*3.8,0,345);
  if(!this.rush&&!this.route&&this.time>this.dur&&(e.boss||e.warden||e.copy!==undefined)){
   // Ease toward a running hero during overtime, then brake outside contact.
   const ease=clamp((this.time-this.dur)/4,0,1);
   const brake=clamp((d-e.rad-22)/96,0,1);
   const goal=Math.max(0,moveSpeed(p)*1.12-speed);
   speed+=goal*ease*ease*(3-2*ease)*brake
  }
  if(e.ice>0)speed*=.6;
  if(!grapple&&e.role===2&&d<105)speed*=1.42;
  if(e.trait===2)speed*=1+.4*(1-e.hp/e.max);
  if(e.haste>0)speed*=1.25;
  if(e.boss&&(e.target||e.recovery>0))speed*=e.target?.34:.55;
  let a=e.intercept&&!grapple&&d>61&&p.motion>.3?
   angle(e,{x:p.x+p.dx*Math.min(135,d*.61),y:p.y+p.dy*Math.min(135,d*.61)}):
   !grapple&&e.role===1&&d>54&&p.motion>.3?angle(e,{x:p.x+p.dx*43,y:p.y+p.dy*43}):angle(e,p);
  const stride=Math.min(d,speed*dt);
  e.x+=cos(a)*stride+e.knx*dt;e.y+=sin(a)*stride+e.kny*dt;
  e.knx*=Math.exp(-9*dt);e.kny*=Math.exp(-9*dt);
  if(Math.abs(p.x-e.x)>1)e.face=Math.sign(p.x-e.x);
  e.phase+=stride*.155;
  if(d<e.rad+9)this.damage(p,e.strikePower??((e.boss?21:e.kind===2?13:8)+this.d*.62)*e.force);
  if(e.riftGuard||e.captain)return;
  // Nightmare's two shield bearers can wind up a visible close smash
  // before the first ranged wave. The ground marker never follows a dodge.
  const early=this.d<rangedWave&&!(this.d===5&&e.boss);
  if(early&&!(e.intercept&&this.difficulty===3&&trialRush(p)))return;
  if(this.rush&&(e.kind===2||e.kind===3||e.boss||e.role===7||e.gunner||e.copy===2)&&!clearShot(this,e,p)){
   e.target=null;
   e.shoot=Math.max(.36,e.shoot||0);
   e.cd=Math.max(.24,e.cd||0);
   return
  }
  if((e.kind===2||e.boss||e.role===7)&&e.cd<=0&&!e.target&&d<(e.boss?230:e.role===7?240:early?116:92))
   this.beginSmash(e,p,biome);
  if(e.hp<=0)return;
  if(e.target&&(e.target.t-=dt)<=0)this.endSmash(e,biome,a);
  if(early||e.hp<=0)return;
  if(e.gunner){
   if((e.shoot-=dt*e.reload)<=0&&d<330&&(this.rush||this.route||this.time+difficulties[this.difficulty].warning<this.dur))this.bombard(e,p)
  }else if(e.copy===2){
   const w=martial[e.gun];
   if(d<w.reach&&(e.shoot-=dt*e.reload)<=0){
    e.shoot=1.25;
    const f=this.effect('cut',e.x,e.y,'#ff4d71',a,w.reach);f.g=e.gun;
    for(const q of this.ps)if(q.hp>0&&inCut(e.x,e.y,a,w.reach,w.arc,q))this.damage(q,(10+this.d*.66)*e.force)
   }
  }else if(e.role!==7&&(e.kind===3||e.boss)&&d<330&&(e.shoot=(e.shoot??1)-dt*e.reload)<=0){
   let spiral=e.boss&&biome===1;
   e.shoot=spiral?.5:e.boss?2.6:e.copy!==undefined?1.25:e.chief?2.2:3.2;
   const count=spiral?4:e.boss?(this.elite?14:9):e.chief?3:e.role===3?2:1;
   for(let j=0;j<count&&this.shots.length<450;j++){let b=e.role===3?a+(j-.5)*.44:e.chief?a+(j-1)*.29:(spiral?this.t*.63:a)+j*TAU/count;this.shots.push({x:e.x,y:e.y,dx:cos(b)*116,dy:sin(b)*116,t:this.rush?threatRange(e)/116:3.6,enemy:true,from:e.id,n:(10+this.d*.66)*e.force})}
  }
 }
 updatePets(dt){
  for(let o of this.pets){
   const p=this.ps[o.owner],it=p.it;
   if(o.k===0&&o.g!==undefined&&!o.aux&&p.h===3&&p.hp>0)o.life=p.autoIn;
   else if(o.k!==5&&o.k!==2&&o.k!==3&&o.k!==4)o.life-=dt;
   if(o.life<=0)continue;
   if(o.k===0&&o.g!==undefined){
    if(capstone(p,2)){followMount(p,o,dt);o.x=worldAt(p,o.x,16);o.y=worldAt(p,o.y,16)}
    this.operate(p,o,0,dt,true);continue
   }
   o.cd-=dt;
   if(o.k===5){
    let a=this.t*1.5+TAU*o.i/p.followers.length;
    o.x=p.x+cos(a)*58;o.y=p.y+sin(a)*46-5;
    let z=this.aimEnemy(p,o,p.h===2?37:310);
    if(z&&o.cd<=0&&p.hp>0){
     const r=items[p.followers[o.i]][5];o.a=angle(o,z);o.cd=.54;
     if(p.h===2){this.effect('cut',o.x,o.y,powerColors.melee,o.a,35).g=0;this.hurt(p,z,machineHit(p,followerPower(r)),false,'melee')}
     else this.launch(p,o,o.a,0,machineHit(p,followerPower(r)),false,false,true)
    }
    continue
   }
   if(o.k===4){
    o.x=p.x-32*p.face;o.y=p.y-38+sin(this.t*3)*7;
    if(o.cd<=0){
     o.cd+=5;
     if(linked(p,'aid'))p.cd=Math.max(0,p.cd-1);
     this.restore(p,6*it.nurse);this.effect('ring',o.x,o.y,powerColors.heal,26)}
    continue
   }
   if(o.k===3){
    o.x=p.x+cos(this.t*1.5)*58;o.y=p.y-26+sin(this.t*1.5)*47;
    if(p.h===3){
     const top=bestWeapon(p);
     if(o.g!==top.g){o.heat=0;o.foe=-1}
     o.g=top.g;o.r=top.r;o.cd+=dt;this.operate(p,o,0,dt,true,true);continue
    }
   }
   const hunt=o.k===1&&p.huntUntil>this.t?this.en.find(e=>e.id===p.quarry&&e.hp>0&&dist(o,e)<365):null;
   let e=(!p.advancing&&hunt)||this.aimEnemy(p,o,365),to=e||p;o.a=angle(o,to);
   if(o.k===1&&dist(o,to)>19){
    const step=dt*195*(1+.1*talent(p,1));o.x+=cos(o.a)*step;o.y+=sin(o.a)*step
   }
   if(!e||o.cd>0)continue;
   const crit=it.gyro>0&&Math.random()<critPct(p)/100,petHit=base=>machineHit(p,base)*(crit?critScale(p):1);
   if(o.k===0){this.launch(p,o,o.a,0,petHit(22),crit,false,true);o.cd=.21;this.effect('fire',o.x,o.y,'#ffd259',o.a,0)}
   if(o.k===1&&dist(o,e)<33){this.hurt(p,e,petHit(27)*(1+.25*talent(p,1)),crit,'melee',this.onStrike(p,e,crit,-1)+5*castGear(p,2));o.cd=.32}
   if(o.k===2){
    o.cd=1.3;this.effect('zap',o.x,o.y,powerColors.shock,e.x,e.y);
    this.hurt(p,e,petHit(48),crit,'shock');this.lightning(p,e,petHit(42),3)
   }
   if(o.k===3){
    const best=bestWeapon(p),def=gunSpec(p.h,best.g);o.cd=def[2];o.g=best.g;
    for(let j=0;j<def[3];j++)this.launch(p,o,o.a+(j-(def[3]-1)/2)*.09,best.g,petHit(def[1]*gpower(best.r)*.12),crit,false,true);
    this.effect('fire',o.x,o.y,def[7],o.a,familyOf(best.g))
   }
  }
  this.pets=this.pets.filter(o=>o.life>0)
 }
 recipient(l){
  // Class drops go to a living ally who can actually equip them.
  const h=l.item===undefined?-1:relicClass(l.item);
  if(h!==-1&&this.ps.length>1){
   const candidates=this.ps.filter(p=>p.h===h&&claimable(p,l.item));
   const recipient=this.nearest(l,candidates);if(recipient)return recipient
  }
  return this.nearest(l,this.ps,null,Infinity)
 }
 take(p,l,inCombat=true,share=1){
  this.collectExtra(p,l,share);
  const bonus=(key,value)=>value>0&&p.it[key]&&chargeItem(p,key,1)?p.it[key]:0;
  const tip=this.siege?bonus('xp',1)+bonus('compass',1):0;
  const coins=wrapNumber(((l.g||0)+bonus('gold',l.g)+tip)*share);
  const xp=this.siege?0:wrapNumber(((l.v||0)+bonus('xp',l.v)+bonus('compass',l.v))*share);
  earn(p,coins);p.xp=wrapNumber(p.xp+xp);
  if(xp>0&&chargeItem(p,'timeBand',p.it.timeBand?1:0))p.xp+=p.it.timeBand;
  if(coins&&traitLevel(p,'harvest')){
   p.harvested=(p.harvested||0)+coins;
   if(p.harvested>=100){this.restore(p,Math.floor(p.harvested/100)*Math.round(5*traitLevel(p,'harvest')));p.harvested%=100}
  }
  if(share<1&&p.returned){
   p.returned.coins=wrapNumber(p.returned.coins+coins);
   p.returned.xp=wrapNumber(p.returned.xp+xp)
  }
  if(inCombat){
   p.finds=(p.finds||0)+1;
   if(mutated(p,22)&&p.finds%10===0)this.transmit(p,p,2,4,173);
   if(linked(p,'learn')&&p.finds%10===0){if(this.siege)earn(p,3);else p.xp+=3}
   if(p.it.juice&&p.finds%8===0)this.restore(p,p.it.juice*2);
   if(p.it.bead&&p.finds%6===0){
    const z=this.aimEnemy(p,p,p.h===2?96:99999);
    if(z){this.hurt(p,z,24*p.it.bead,false,'shock');this.effect('zap',p.x,p.y,powerColors.shock,z.x,z.y)}
   }
  }
  if(p.it.cracker&&inCombat){
   p.picked=((p.picked||0)+1)%5;
   if(!p.picked)this.bomb(p,p.x,p.y,80,14*p.it.cracker,'#ff95bc')
  }
  while(!this.siege&&p.xp>=need(p)){p.xp=wrapNumber(p.xp-need(p));this.level(p)}
 }
 defeated(){
  return this.ps.every(p=>p.hp<=0)||hasRule(this,'death')&&this.ps.some(p=>p.hp<=0)
 }
 collectNearby(dt,safe=false){
  for(const l of this.loot){
   l.age+=dt;const p=this.recipient(l);if(!p)continue;
   if(activeBoost(p,4))l.magnetic=true;
   if(l.item!==undefined&&l.age<.38)continue;
   const distTo=dist(l,p);
   if(distTo>=lootRadius(p)&&!l.pull&&!l.magnetic)continue;
   l.pull=true;
   const step=Math.min(1,dt*Math.max(375/Math.max(.01,distTo),l.magnetic?7:0));
   l.x+=(p.x-l.x)*step;l.y+=(p.y-l.y)*step;
   if(dist(l,p)<17&&(l.item===undefined||l.age>=.42)){this.take(p,l,!safe);l.gone=true}
  }
  this.loot=this.loot.filter(l=>!l.gone)
 }
 finishCombat(){
  this.collection={elapsed:0,flying:false};
  for(const e of this.en.slice(-20))this.effect('pop',e.x,e.y,'#cca4fe',e.rad);
  for(const k of ['en','shots','shells','pools','traps','hazardsAt','echoes','flights','blasts','pets'])this[k]=[];
  for(const p of this.ps){
   p.flight=p.whips=0;p.gardens=[];p.heat=0;p.special=0;p.inv=0;p.jump=0;p.returned={coins:0,xp:0};
   p.ws.forEach(w=>{w.k=0})
  }
 }
 collectStep(dt,inputs){
  this.t+=dt;this.fx=this.fx.filter(f=>this.t-f.t<.76);
  const phase=this.collection;
  phase.elapsed+=dt;
  if(!phase.flying){
   for(const p of this.ps){
    if(p.hp<=0)continue;
    this.steer(p,inputs[p.id],dt);
    this.walk(p,dt*moveSpeed(p)*p.motion,dt);
    // Combat buffs keep their remaining duration until the next wave.
   }
   this.collectNearby(dt,true);
   if(phase.elapsed+1e-8<collectSeconds)return;
   phase.flying=true;phase.hadLoot=this.loot.length>0;
   for(const p of this.ps){p.motion=0;p.advancing=false}
   // Fix recipients at the cutoff so neither a nearby partner nor a late
   // magnet can change shares after the flight begins.
   this.loot.forEach((l,i)=>{
    const q=this.recipient(l)||this.ps.find(p=>p.hp>0);l.home=q.id;l.ox=l.x;l.oy=l.y;
    l.wait=(i*7%17)*.009;l.bend=(i%2?-1:1)*Math.min(38,dist(l,q)*.22)
   });
   if(this.loot.length)this.effect('reel',this.ps[0].x,this.ps[0].y,'#90fff4')
  }
  const time=phase.elapsed-collectSeconds;
  for(const l of this.loot){
   const p=this.ps[l.home];l.age+=dt;
   const u=clamp((time-l.wait)/.68,0,1),f=u*u*(3-2*u),arc=4*u*(1-u);
   l.x=l.ox+(p.x-l.ox)*f+l.bend*arc;
   l.y=l.oy+(p.y-l.oy)*f-arc*(22+Math.abs(l.bend));
   if(u>=1){
    this.take(p,l,false,l.magnetic?1:salvageShare);
    l.gone=true
   }
  }
  this.loot=this.loot.filter(l=>!l.gone);
  if(this.loot.length||time<.16||phase.hadLoot&&time<reelSeconds)return;
  this.collection=null;
  for(const p of this.ps)this.rewardWave(p);
  if(this.siege){
   const p=this.ps[0];this.phase='shop';this.level(p);this.action(0,'points')
  }else this.phase=this.wave>=this.max?'won':'shop'
 }
 step(dt,inputs){
  if(this.phase!=='play')return;
  this.retireAt=1030;
  for(let i=0;i<this.ps.length;i++){
   if(inputs[i]?.view)this.views[i]=viewSize(inputs[i].view);
   const v=this.views[i];this.retireAt=Math.max(this.retireAt,v.h*.64+192)
  }
  if(this.collection){this.collectStep(dt,inputs);return}
  // Older checkpoints may have been made while walking back to a won gate.
  if(huntClock(this)&&this.route.portal?.state===2)return this.enterGate(this.ps[0]);
  this.t+=dt;
  if(this.rift)this.riftStep(this.ps[0],dt);
  else{this.time+=dt;if(this.rush)this.rushClock()}
  if(this.route){
   const level=gateStage(this);
   if(level!==this.d){
    this.d=level;this.formation=formationFor(level);
    this.nextLeader=this.time+2.4;
    if(level===rangedWave)this.nextShell=this.time+2
   }
  }
  if(!this.rift){this.ruleStep(dt);this.artillery(dt)}
  this.fx=this.fx.filter(f=>this.t-f.t<.76);
  if(!this.rift&&(this.rush||this.route||this.time<this.dur)&&(this.spawnCD-=dt)<=0&&(this.en.length<swarmLimit||this.time>=this.nextShell))this.reinforcements();
  if(!this.route&&this.bossIn&&this.time>this.dur*.45){this.bossIn=false;this.arrive(-Math.PI/2,0,4)}
  this.ps.forEach((p,j)=>this.updateHero(p,inputs[j],dt));
  this.updatePets(dt);this.hazards(dt);this.moveCrew();this.bullets(dt);
  for(let e of this.en){this.updateEnemy(e,dt);if(this.ps.length>1||this.rush){e.x=worldAt(this.ps[0],e.x);e.y=worldAt(this.ps[0],e.y)}}
  for(let i=0;i<8&&this.blasts.length;i++)this.bomb(...this.blasts.shift());
  this.en=this.en.filter(e=>e.hp>0);
  if(this.phase==='shop')return;
  if(this.defeated()){this.phase='lost';return}
  if(this.rift){
   if(this.rift.spawned===this.rift.plan.count&&!this.en.length)this.closeRift(this.ps[0]);
   return
  }
  this.collectNearby(dt);
  if(this.defeated()){this.phase='lost';return}
  this.updateField(dt);
  // Bound old loot in a continuous run. Only settled overflow uses the
  // unattended share. A portal visit by itself moves no loot.
  if((this.rush||this.route)&&this.loot.length>1200){
   for(const l of this.loot.splice(0,this.loot.length-1150)){
    const q=this.recipient(l);if(q)this.take(q,l,false,l.magnetic?1:salvageShare)
   }
  }
  if(this.rush){
   const p=this.ps[0];
   if(trialRush(p)){
    this.rushPrize();
    if(this.phase==='play'&&this.breach&&dist(p,this.breach)<56)this.enterRift(p);
    return
   }
   if(p.spare)this.action(0,'points');
   else if(this.breach&&dist(p,this.breach)<56)this.enterRift(p);
   else this.rushPrize();
   return
  }
  if(this.siege&&this.time+1e-7>=this.dur)return this.finishCombat();
  if(!this.route&&this.time>=this.dur&&!this.en.some(e=>e.hp>0&&(e.boss||e.warden||e.copy!==undefined)))this.finishCombat()
 }
 pool(p){return items.map((_,i)=>i).filter(i=>claimable(p,i))}
 choose(p){
  p.choices=[];p.grades={};if(this.rush)p.draft=null;if(!p.spare)return;
  const level=Math.max(1,p.lv-p.spare+1),fortune=attr(p,'luck');
  if(rushKit(p))return this.chooseWeapons(p);
  if(this.rush)p.draft=this.draftArm(p,level);
  const options=training.map((_,i)=>i).filter(i=>{
   const k=training[i][0];
   if(k==='crit')return critPct(p)<100;
   if(k==='range'&&p.h===2)return attr(p,k)*.12<16;
   if(k==='armor')return shieldPct(p)<75;
   if(k==='evade')return dodgePct(p)<70;
   if(k==='drain')return attr(p,k)<100;
   return true
  });
  while(p.choices.length<4){
   const key=items.length+options.splice(Math.floor(rand(0,options.length)),1)[0];
   p.choices.push(key);p.grades[key]=rollTier(level,fortune,true)
  }
  // Players can still take a passive rather than a stat at any level.
  const extra=drawItem(this.pool(p),rollTier(level,fortune,true),p);
  if(extra!==undefined)p.choices.push(extra)
 }
 train(p,n){
  const id=n-items.length,k=training[id][0],before=maxhp(p);
  p.up[k]=(p.up[k]||0)+gainAt(p,id,p.grades[n]);
  p.hp+=maxhp(p)-before;this.sign(p,4,id,p.grades[n])
 }
 updatePrices(p){
  for(const entry of p.shop)if(entry)entry.cost=priceFor(p,entry.g===undefined?items[entry.key][3]:gunCost(entry.g,entry.r))
 }
 offers(p){
  const pool=this.pool(p),arms=weaponPool(p),fortune=attr(p,'luck');
  const weaponsOnly=hasRule(this,'sacrifice');
  // Pins travel with the offer, including its rank and price, across a
  // paid refresh, a later wave, a portal visit and a saved game.
  p.shop=p.trio?p.shop.filter(a=>{
   if(!a?.locked)return false;
   const bucket=a.g===undefined?pool:arms,id=a.g??a.key,j=bucket.indexOf(id);
   if(j<0||a.g!==undefined&&a.hero!==p.h)return false;
   bucket.splice(j,1);return true
  }):[];
  // All seven slots roll independently. Only after a weapon roll, partially
  // offset dilution of matching ranks when expanding from 10 to 50 arms.
  const fusionBias=p.ws.length>=2&&arms.length>10?.4*(1-10/arms.length):0;
  for(let i=p.shop.length;i<(weaponsOnly?3:7);i++){
   const r=rollTier(marketStage(this),fortune);
   const id=weaponsOnly||arms.length&&Math.random()<.28?undefined:drawItem(pool,r,p);
   if(id!==undefined)p.shop.push({key:id,cost:priceFor(p,items[id][3])});
   else if(arms.length){
    const pairs=fusionBias&&Math.random()<fusionBias?arms.filter(g=>p.ws.some(w=>w.g===g&&w.r===r)):null;
    const chosen=pick(pairs?.length?pairs:arms),g=arms.splice(arms.indexOf(chosen),1)[0];
    p.shop.push({g,r,cost:priceFor(p,gunCost(g,r))})
   }
  }
  if(p.hp<maxhp(p))p.shop.push({key:26,cost:priceFor(p,items[26][3])})
 }
 reinforce(p,w){
  if(w.r>=maxRank)return;
  w.r++;
  // Keep slot indices stable, including a remote player's pending tap.
  if(w.r===maxRank)p.shop=p.shop.map(o=>o?.g===w.g?null:o);
  p.coins+=8*p.it.tongs
 }
 addItem(p,i){
  const [k,,,,limit]=items[i],prev=maxhp(p);
  if(k==='heal'){p.hp=Math.min(prev,p.hp+(45+(p.it.plasmaBag?hpSteps(p):0))*emergencyHeal(p));return}
  if(!claimable(p,i))return;
  if(k==='stoker')p.stokerAt=p.kills;
  p.it[k]++;rebuildGear(p);this.sign(p,1,i,items[i][5]);
  if(k==='dogEscort')formColumn(p,this.t,1/60);
  if(this.rush&&this.phase&&p.it[k]===1&&['nurse','mirrorbot','tower'].includes(k)){
   const which={tower:2,mirrorbot:3,nurse:4}[k];
   if(p.h!==2||which===4)this.pets.push({k:which,owner:p.id,x:p.x+42,y:p.y+23,a:0,cd:.42,life:9999})
  }
  if(!lastChance(i)&&i<trialStart)p.legacy=i;
  if(p.it[k]>=limit){
   p.shop=p.shop.map(a=>a?.key===i?null:a);p.choices=p.choices.filter(n=>n!==i)
  }
  if(k==='fare')this.updatePrices(p);
  const current=maxhp(p);
  p.hp=Math.min(current,p.hp+Math.max(0,current-prev))
 }
 rewardWave(p){
  this.stockLab(p);this.creditStage(p,this.wave);
  earn(p,Math.max(0,33+this.wave*3+this.oaths*20+attr(p,'harvest')+difficulties[this.difficulty].bonus));p.roll=0;p.ready=false;this.offers(p)
 }
 creditStage(p,stage){
  if(stage<=p.book.waves)return;
  if(p.it.crown&&(p.crownWaves||0)<12){
   p.crownWaves=(p.crownWaves||0)+1;const prev=maxhp(p);
   p.up.hp=(p.up.hp||0)+2;p.up.dmg=(p.up.dmg||0)+.5;
   p.hp+=maxhp(p)-prev;p.wearVersion=(p.wearVersion||0)+1
  }
  if(p.it.press){
   let candidate=null;
   for(const gun of p.ws)if(gun.r<maxRank&&(!candidate||gun.r<candidate.r))candidate=gun;
   if(candidate)candidate.r++
  }
  p.book.waves=stage;
  if((!this.trio||this.mode===2)&&p.style===challengeStyle[p.book.hero]&&p.h===p.book.hero&&p.ws.some(w=>w.g===(p.armory?gearFor(p.h,planBranch(p.style),p.style%3):styleGear(p.h,p.style))))p.book.styleWaves++
 }
 action(id,act,n){
  const p=this.ps[id];if(!p)return;
  if(act==='ultimate'){
   if(p.h===3&&!hasCrewPilot(p)&&['pause','shop','upgrade'].includes(this.phase)&&smallInt(n,2)&&(n===0||talent(p,n)>0))p.ultimate=n;
   return
  }
  if(this.phase==='reel'&&rushKit(p))return this.rewardAction(p,act,n);
  if(act==='accept'&&this.phase==='reel'&&this.rush){this.phase='play';this.reel=null;return}
  if(act==='leaveRift'&&canAbandonRift(this))return this.closeRift(p,true);
  if(act==='portal')return this.enterGate(p);
  if(act==='skill')return this.skill(p);
  if(act==='pause'&&this.phase==='play'){this.phase='pause';return}
  if(act==='resume'&&this.phase==='pause'){this.phase='play';return}
  if(!this.trio&&act==='extend'&&this.phase==='won'&&this.mode===1){this.mode=2;this.max=Infinity;this.phase='shop';return}
  if(act==='points'&&!this.collection&&(this.phase==='play'||this.phase==='shop')&&p.spare>0&&!p.ready&&(p.hp>0||this.phase==='shop')){
   this.after=this.phase;this.learner=id;
   if(!p.choices.length)this.choose(p);
   this.phase='upgrade';return
  }
  if(this.phase==='upgrade'&&this.learner!=null&&id!==this.learner)return;
  if(this.phase==='upgrade'&&rushKit(p)&&act!=='reroll'){
   if(act==='forge'&&p.spare>0)this.forgeChoice(p,n);
   return
  }
  if(!this.siege&&!this.rush&&act==='later'&&this.phase==='upgrade'){this.phase=this.after;this.learner=null;return}
  if(act==='reroll'&&this.phase==='upgrade'&&p.spare>0&&p.coins>=respecPrice(p)){
   p.coins-=respecPrice(p);p.rerolls++;this.choose(p);return
  }
  if((act==='choose'||act==='talent'||act==='draft'&&this.rush)&&this.phase==='upgrade'&&p.spare>0){
   const personal=act==='talent',gift=act==='choose'&&n<items.length;
   if(act==='draft'){if(!this.takeArm(p,n))return}
   else if(personal){
    if(!Number.isInteger(n)||n<0||n>=skillTrees[p.h].length||talent(p,n)>=talentMax)return;
    const before=maxhp(p);
    p.talents[n]++;
    if(p.h===3&&!hasCrewPilot(p))p.ultimate=n;
    if(capstone(p,n)){
     this.effect('ascend',p.x,p.y,'#ffe996',n,p.id);
     if(p.h===3&&n===0)p.autoIn=Math.min(p.autoIn||0,.05)
    }
    this.sign(p,7,n,talent(p,n)-1);
    if(p.hp>0)p.hp+=maxhp(p)-before
   }else{
    if(!p.choices.includes(n))return;
    if(gift)this.addItem(p,n);else this.train(p,n)
   }
   p.rerolls=0;p.spare--;this.choose(p);
   if(gift&&this.after==='shop'&&p.it[items[n][0]]>=items[n][4])p.shop=p.shop.map(a=>a?.key===n?null:a);
   if(gift&&this.after==='shop'&&items[n][0]==='fare')this.updatePrices(p);
   if(!p.spare){this.phase=this.after;this.learner=null}
   return
  }
  if(this.phase!=='shop')return;
  if(act==='ready'){
   if(this.siege&&this.wave>=this.max){this.phase='won';return}
   p.ready=!p.ready;if(this.ps.every(x=>x.ready)){if(this.route)this.leaveGate();else this.startWave()}return
  }
  if(p.ready)return;
  if(['mutate','claim','cashSeal','offer','recall','vow'].includes(act))return this.shopRule(p,act,n);
  if(act==='pin'&&p.trio&&p.shop[n]&&p.shop[n].key!==26){
   const offer=p.shop[n];offer.locked=!offer.locked;
   if(offer.g!==undefined)offer.hero=p.h;
   return
  }
  if(act==='style')p.mount=(p.mount+1)%3;
  if(act==='roll'&&p.coins>=rollCost(p)){p.coins-=rollCost(p);p.roll++;this.offers(p)}
  if(act==='slot'&&p.slots<slotLimit(p)&&p.coins>=slotsCost(p)){p.coins-=slotsCost(p);p.slots++}
  if(act==='buy'&&p.shop[n]){
   const a=p.shop[n],paid=a.cost;if(p.coins<paid)return;
   if(a.g!==undefined){
    if(!canUseWeapon(p,a.g)||mastered(p,a.g)||a.hero!==undefined&&a.hero!==p.h)return;
    let old=p.ws.find(w=>w.g===a.g&&w.r===a.r&&w.r<maxRank);
    if(p.ws.length<p.slots){
     const max=maxhp(p);p.ws.push(weapon(a.g,a.r));
     if(p.armory){rebuildGear(p);p.hp+=Math.max(0,maxhp(p)-max)}
    }else if(old)this.reinforce(p,old);else return
   }else{
    const [key,,,,cap]=items[a.key];if(key!=='heal'&&!claimable(p,a.key))return;
    if(key==='heal'&&p.hp>=maxhp(p))return;
    const copy=canCopy(p,a.key);
    this.addItem(p,a.key);
    if(copy){p.it.locker--;this.addItem(p,a.key)}
   }
   p.coins-=paid;p.shop[n]=null;
   if(this.daily&&typeof Daily!=='undefined')Daily.event(this,'buy');
   if(items[a.key]?.[0]==='fare')this.updatePrices(p)
  }
  let w=p.ws[n];if(!w)return;
  if(act==='main')p.ws.unshift(...p.ws.splice(n,1));
  if(act==='sell'&&p.ws.length>1){p.coins+=Math.ceil(gunCost(w.g,w.r)*.6);p.ws.splice(n,1)}
  if(act==='merge'&&w.r<maxRank){
   const other=p.ws.findIndex(x=>x!==w&&x.r===w.r&&x.g===w.g);
   if(other!==-1){this.reinforce(p,w);p.ws.splice(other,1)}
  }
  if(p.armory&&(act==='sell'||act==='merge')){rebuildGear(p);p.hp=Math.min(p.hp,maxhp(p))}
 }
}
function satellite(p,i,t,isDrone=false){
 let a=(isDrone?-1.7:3.35)*t+i*TAU/(isDrone?p.it.drone:p.it.orbit),r=isDrone?42:64;
 return {x:p.x+cos(a)*r,y:p.y+sin(a)*r-(isDrone?22:0)}
}
function engineering(p,bonus=0){return (p.h===3?1.3:1)*(1+bonus+attr(p,'mech')*.01)}
function machine(p){return engineering(p)}
