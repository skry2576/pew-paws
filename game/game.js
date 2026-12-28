// Shared fixed-step simulation. No DOM or external resources.
function weapon(g,r=0){return {g,r,cd:0,a:0,k:0,n:0}}
function hero(config,id){
 const h=config.h,it=Object.fromEntries(items.map(t=>[t[0],0]));
 return {id,h,it,x:id*55,y:0,dx:1,dy:0,face:1,walk:0,motion:0,mount:config.mount,hp:heroes[h][6],inv:0,cd:0,special:0,jump:0,slots:2,ws:[weapon(config.g)],coins:0,kills:0,lv:1,xp:0,heal:0,guard:0,spare:0,aura:1,ice:2,grenade:1,drone:0,choices:[],shop:[],roll:0,ready:false};
}
function hopHeight(p){
 return p.h===1&&p.special>0?Math.abs(sin(p.special*Math.PI*4))*22:0
}
function grip(p,i,t){
 const y=p.y-hopHeight(p);
 let a=p.ws[i].a,hand=p.mount===0&&!i;
 if(hand){
  const w=p.ws[0],bearing=w.bearing??a,dx=cos(bearing),dy=sin(bearing);
  const side=w.side||(Math.abs(dx)<.15?p.face:Math.sign(dx));
  const rise=Math.abs(sin(p.walk))*p.motion*2;
  // Move the grip to the shoulder as the barrel aims up. The same position
  // drives both the illustrated paws and the projectile origin.
  if(p.h===3)return {x:p.x+dx*15+side*31*Math.max(0,-dy)**3,y:y+12+dy*8-rise};
  return {x:p.x+dx*16+side*22*Math.max(0,-dy)**3,y:y+1+dy*10-rise}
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
 if(p.mount===0&&i===0){
  w.bearing=bearing;
  const dx=cos(bearing);
  if(Math.abs(dx)>.3||!w.side)w.side=Math.abs(dx)<.15?p.face:Math.sign(dx);
  if(target)w.a=angle(grip(p,i,t),target)
 }else{delete w.bearing;delete w.side}
}
function muzzle(p,i,t){
 const w=p.ws[i],o=grip(p,i,t),length=w.g===3?21:17;
 return {x:o.x+cos(w.a)*length,y:o.y+sin(w.a)*length}
}
class Game{
 constructor(cfg,players){
  this.mode=cfg.mode;this.start=cfg.world;this.max=[20,40,Infinity][this.mode];this.wave=0;this.ps=players.map(hero);this.uid=0;this.t=0;this.fxid=0;this.fx=[];this.startWave();
 }
 startWave(){
  this.wave++;this.world=this.mode===0?this.start:mod(this.start+Math.floor((this.wave-1)/10),4);
  this.phase='play';this.time=0;this.en=[];this.shots=[];this.loot=[];this.pets=[];this.pools=[];this.echoes=[];this.blasts=[];this.fx=[];
  this.dur=Math.min(34,21+this.wave);this.spawnCD=.4;this.bossIn=this.wave%5===0;this.elite=this.wave%((this.mode===0)?20:10)===0;
  this.d=this.wave+(this.mode===0?this.start*2:0);
  for(const p of this.ps){
   p.x=320+p.id*55;p.y=320;p.ready=false;p.cd=p.special=p.jump=0;p.inv=1;p.guard=0;p.planted=0;p.compass=8;
   p.coins+=interest(p);
   p.hp=Math.min(maxhp(p),Math.max(1,p.hp)+(this.wave>1?Math.ceil(maxhp(p)*.23):0));p.ws.forEach(w=>{w.cd=0;w.k=0});
  }
  for(let i=0;i<13;i++){
   let a=(i+rand(-.22,.22))*TAU/13;
   this.spawn(a,rand(138,188)/Math.max(.6,Math.abs(cos(a))),i===7?1:0)
  }
 }
 effect(k,x,y,c='',r=0,b=0){this.fx.push({id:++this.fxid,k,x,y,c,r,b,t:this.t});if(this.fx.length>165)this.fx.shift()}
 spawn(a,d,kind){
  let p=pick(this.ps.filter(p=>p.hp>0));if(!p)return;
  let boss=kind===4,scalar=1+(this.d-1)*.132+Math.pow(Math.max(0,this.d-9),1.72)*.034;
  let hp=[21,14,57,34,this.elite?610:330][kind]*scalar*(this.ps.length===2?1.45:1);
  const speed=[41,75,32,48,56][kind]*rand(.9,1.12)*Math.min(2,1+.025*this.d);
  let e={id:++this.uid,kind,boss,hp,max:hp,x:p.x+d*cos(a),y:p.y+d*sin(a),rad:[12,10,17,13,this.elite?32:26][kind],speed,phase:rand(0,6),face:1,hit:0,fire:0,ice:0,tick:0,cd:boss?2:rand(2.2,4),knx:0,kny:0,blade:0};
  this.en.push(e);return e;
 }
 nearest(o,list=this.en,skip=null,range=99999){
  let best=null,dd=range*range;
  for(let e of list){if(e.hp<=0||skip?.includes(e.id))continue;
   let d=(o.x-e.x)**2+(o.y-e.y)**2;if(d<dd){best=e;dd=d}}
  return best
 }
 bomb(p,x,y,r,dmg,col='#ff9644',knock=0){
  r*=1+.25*p.it.blast;this.effect('boom',x,y,col,r);
  for(let e of this.en)if(e.hp>0&&Math.abs(x-e.x)<r+e.rad&&Math.hypot(x-e.x,y-e.y)<r+e.rad){
   if(knock){const a=Math.atan2(e.y-y,e.x-x);e.knx=cos(a)*knock;e.kny=sin(a)*knock}
   this.hurt(p,e,dmg,false);
  }
 }
 poison(p,e,strength){
  if(e.hp<=0)return;
  // A fresh dose refreshes the stack. Keep its damage bounded for rapid fire.
  e.doses=e.poison>0?Math.min(5,e.doses+1):1;
  e.toxin=Math.max(e.poison>0?e.toxin:0,strength);
  if(!(e.poison>0))e.toxicTick=.5;
  e.poison=3;e.source=p.id
 }
 hazards(dt){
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
   if(this.shots.length>=240)continue;
   const p=this.ps[v.owner];if(p.hp<=0)continue;
   this.launch(p,v,v.a,v.g,v.n,v.crit,v.boost,false,v.chill);
   this.effect('ring',v.x,v.y,'#ad81ff',14)
  }
 }
 hurt(p,e,n,crit){
  if(!e||e.hp<=0)return;
  if(e.boss||e.kind===2)n*=1+p.it.fin*.35;
  if(p.it.quartz&&(e.ice>0||e.stasis>0))n*=1+.4*p.it.quartz;
  e.hp-=n;e.hit=.081;
  this.effect('hit',e.x+rand(-6,6),e.y-e.rad,crit?'#fff065':'#fff4fa',Math.round(n),crit?1:0);
  if(e.hp>0)return;
  p.kills++;const boss=e.boss, worth=boss?9:e.kind===2?3:1;
  if(p.it.sludge){
   p.slain=((p.slain||0)+1)%5;
   if(!p.slain){
    if(this.pools.length>=8)this.pools.shift();
    this.pools.push({x:e.x,y:e.y,r:53,life:3,tick:0,owner:p.id});
    this.effect('ring',e.x,e.y,'#a2ff56',53)
   }
  }
  if(p.it.leech&&Math.random()<p.it.leech*.1)p.hp=Math.min(maxhp(p),p.hp+1);
  this.effect('pop',e.x,e.y,worlds[this.world][7],e.rad);
  this.loot.push({x:e.x,y:e.y,v:worth,g:boss?15:Math.random()<.46?worth:0,age:0});
  if(boss||Math.random()<.15*p.it.frag)this.blasts.push([p,e.x,e.y,boss?118:56,boss?100:19+4*p.it.frag,'#ff8536']);
  else if(crit||p.kills%4===0)this.effect('boom',e.x,e.y,crit?'#ffce40':'#ff7e35',crit?43:31);
 }
 damage(p,n){
  if(p.hp<=0||p.inv>0||Math.random()<p.it.luck*.08)return;
  if(p.it.shield&&p.guard<=0){p.guard=14-2*(p.it.shield-1);p.inv=.66;this.effect('ring',p.x,p.y,'#80cfff',44);return}
  if(p.it.gills){
   let count=0;
   for(let e of this.en)if(e.hp>0&&dist(p,e)<=156){
    if(e.poison>0)count++;
    this.poison(p,e,6)
   }
   n*=1-.04*Math.min(count,5);this.effect('ring',p.x,p.y,'#a0eb56',156)
  }
  p.hp=Math.max(0,p.hp-Math.max(1,Math.round(n*(1-.09*p.it.armor))));p.inv=.73;
  this.effect('ouch',p.x,p.y,'#ff4857',26,p.id);
  if(p.it.urchin){
   for(let i=0;i<10;i++){
    const a=i*TAU/10+this.t;
    this.launch(p,p,a,2,19*p.it.urchin*(1+p.it.power*.18),false,false,true)
   }
   this.effect('ring',p.x,p.y,'#ec89fa',52)
  }
  if(p.it.nova)this.bomb(p,p.x,p.y,78,44*p.it.nova,'#ff5977',235);
  if(p.hp<=0&&p.it.heart){p.it.heart=0;p.hp=Math.ceil(maxhp(p)*.5);p.inv=3;this.effect('ring',p.x,p.y,'#ffff9b',130)}
 }
 skill(p){
  if(p.cd>0||p.hp<=0||this.phase!=='play')return;
  p.cd=cool(p);this.effect('ring',p.x,p.y,heroes[p.h][4],104);
  if(p.it.stasis){
   this.effect('ring',p.x,p.y,'#8bf3ff',205);
   for(const e of this.en)if(dist(e,p)<205){
    if(e.boss)e.ice=Math.max(e.ice,2);else e.stasis=2
   }
  }
  for(let i=0;i<p.it.sentry;i++)this.pets.push({owner:p.id,k:0,x:p.x+(i?35:-35),y:p.y-14,a:0,life:7,cd:0});
  if(p.h===0)p.special=p.inv=3;
  if(p.h===1){p.jump=3;p.special=.75;p.inv=1}
  if(p.h===2){p.special=p.inv=3;this.bomb(p,p.x,p.y,148,140*(1+p.it.power*.18),'#ffd461',535)}
  if(p.h===3)this.pets.push({owner:p.id,k:0,x:p.x,y:p.y+12,a:0,life:18,cd:0});
  if(p.h===4)for(let i=0;i<3;i++)this.pets.push({owner:p.id,k:1,x:p.x+18*(i-1),y:p.y+25,a:0,life:16,cd:0});
 }
 launch(p,o,a,g,n,crit,boost=false,pet=false,chill=false){
  let def=guns[g],speed=def[4]*(1+p.it.shell*.22);
  this.shots.push({x:o.x,y:o.y,a,g,n,crit,chill,dx:cos(a)*speed,dy:sin(a)*speed,t:g===1?.48:1.45,hits:[],owner:p.id,pierce:def[5]+(pet?0:p.it.pierce),blast:boost?62:def[6]})
 }
 shoot(p,w,i,dt){
  w.k=Math.max(0,w.k-dt*7);w.cd-=dt;
  const o=p.mount===0&&i===0?p:grip(p,i,this.t);
  const reach=w.g===1?155:w.g===2?232:182;
  let e=null,best=Infinity;
  for(let unit of this.en){
   let x=unit.x-p.x,y=unit.y-p.y;
   if(unit.hp<=0||x*x+y*y*.57>reach*reach)continue;
   let score=(unit.x-o.x)**2+(unit.y-o.y)**2;
   if(score<best){best=score;e=unit}
  }
  const aim=e?angle(o,e):(p.face===1?0:Math.PI);
  const g=w.g,def=guns[g],it=p.it;
  const hand=p.mount===0&&i===0,from=hand?(w.bearing??w.a):w.a;
  const delta=Math.atan2(sin(aim-from),cos(aim-from)),locked=Math.abs(delta)<=dt*23;
  const bearing=mod(from+clamp(delta,-dt*23,dt*23)+Math.PI,TAU)-Math.PI;
  const close=e&&dist(o,e)<(hand?50:42);
  poseWeapon(p,i,this.t,bearing,locked&&!close?e:null);
  if(!e||!locked){w.cd=Math.max(0,w.cd);return}
  if(w.cd>0||this.shots.length>210)return;
  w.n++;w.cd=Math.max(0,w.cd)+def[2]/(1+it.rate*.15+(p.motion>.6?it.skates*.20:0));w.k=1;
  const a=w.a,tip=muzzle(p,i,this.t);
  this.effect('fire',tip.x,tip.y,def[7],a,g);
  let count=def[3]+it.multi+(w.r>=5?1:0);
  const chill=it.quartz&&w.n%5===0,echo=it.echo&&w.n%4===0;
  const boost=it.star>0&&w.n%Math.max(2,9-it.star)===0;
  for(let j=0;j<count;j++){
   const crit=(p.h===0&&p.special>0)||Math.random()<.05+(p.h===0?.20:0)+it.crit*.09;
   const dmg=def[1]*gpower(w.r)*(1+it.power*.18+(p.planted>=.6?it.anchor*.35:0)+(p.hp<maxhp(p)*.5?it.rage*.4:0))*(crit?2+it.force*.55:1);
   let dir=a+(j-(count-1)/2)*(g===1?.112:.061)+(g===6?rand(-.074,.074):0);
   const origin=close?o:tip;
   this.launch(p,origin,dir,g,dmg,crit,boost,false,chill);
   if(echo&&this.echoes.length<48)this.echoes.push({owner:p.id,x:origin.x,y:origin.y,a:dir,g,n:dmg*.5*it.echo,crit,boost,chill,at:this.t+.18})
  }
 }
 lightning(p,e,n,chains){
  let z=e,seen=[e.id];while(chains-->0){
   let to=this.nearest(z,this.en,seen,156);if(!to)return;
   seen.push(to.id);this.effect('zap',z.x,z.y,'#7affff',to.x,to.y);
   this.hurt(p,to,n,false);n*=.83;z=to
  }
 }
 bullets(dt){
  for(let s of this.shots){
   s.t-=dt;if(s.t<=0)continue;
   const ox=s.x,oy=s.y;s.x+=s.dx*dt;s.y+=s.dy*dt;
   if(s.enemy){
    for(let p of this.ps)if(p.hp>0&&dist(s,p)<17){this.damage(p,s.n);s.t=0;break}
    continue
   }
   const p=this.ps[s.owner],it=p.it,vx=s.x-ox,vy=s.y-oy;
   for(let e of this.en){
    if(e.hp<=0||Math.abs(s.x-e.x)>e.rad+45||Math.abs(s.y-e.y)>e.rad+45||s.hits.includes(e.id))continue;
    const t=clamp(((e.x-ox)*vx+(e.y-oy)*vy)/(vx*vx+vy*vy||1),0,1);
    if(Math.hypot(ox+vx*t-e.x,oy+vy*t-e.y)>e.rad+(s.g===9?10:4))continue;
    s.hits.push(e.id);
    if(s.chill)e.ice=2;
    if(it.venom&&Math.random()<it.venom*.25)this.poison(p,e,Math.max(2,s.n*.08));
    this.hurt(p,e,s.n,s.crit);
    if(s.blast)this.bomb(p,e.x,e.y,s.blast,s.n*.76,guns[s.g][7]);
    if(s.g===4||Math.random()<it.shock*.12)this.lightning(p,e,s.n*.7,s.g===4?2:1);
    if(s.g===7||Math.random()<it.frost*.2)e.ice=2;
    if(Math.random()<it.fire*.19){e.fire=3;e.arson=p.id;e.burn=Math.max(e.burn||0,s.n*.23)}
    if(Math.random()<it.ric*.2&&s.hits.length<5){
     let to=this.nearest(e,this.en,s.hits,175);
     if(to){s.a=angle(e,to);const v=Math.hypot(s.dx,s.dy);s.dx=v*cos(s.a);s.dy=v*sin(s.a);break}
    }
    if(--s.pierce<0){s.t=0;break}
   }
  }
  this.shots=this.shots.filter(s=>s.t>0)
 }
 updateHero(p,input,dt){
  if(p.hp<=0)return;
  let x=input?.x||0,y=input?.y||0,n=Math.hypot(x,y);
  if(n>.06){p.dx=x/n;p.dy=y/n;if(Math.abs(x)>.1)p.face=Math.sign(x)}
  p.motion+=(Math.min(1,n)-p.motion)*(1-Math.exp(-dt*18));
  p.planted=n<.06?Math.min(1,p.planted+dt):0;
  if(p.it.compass&&(p.compass-=dt)<=0){
   p.compass=8;for(const l of this.loot)l.pull=true;
   this.effect('ring',p.x,p.y,'#92aaff',178)
  }
  const speed=heroes[p.h][7]*(1+p.it.speed*.10);
  let step=dt*speed*p.motion;
  if(p.h===1&&p.special>0){step=dt*410;if(p.special-dt<=(p.jump-1)*.25){p.jump--;this.bomb(p,p.x,p.y,82,89*(1+p.it.power*.18),'#c5ff54',125)}}
  p.x+=step*p.dx;p.y+=step*p.dy;p.walk+=step*.085;
  p.inv-=dt;p.cd=Math.max(0,p.cd-dt);p.special=Math.max(0,p.special-dt);p.guard-=dt;
  p.heal+=dt*(p.it.regen*.5+(p.h===4?2/3:0));
  if(p.heal>=1){p.heal--;p.hp=Math.min(maxhp(p),p.hp+1)}
  p.ws.forEach((w,i)=>this.shoot(p,w,i,dt));
  if(p.it.aura&&(p.aura-=dt)<=0){this.bomb(p,p.x,p.y,81,p.it.aura*22,'#ff933d');p.aura=2}
  if(p.it.mint&&(p.ice-=dt)<=0){this.effect('ring',p.x,p.y,'#88edff',186);for(let e of this.en)if(dist(p,e)<186){e.ice=3;this.hurt(p,e,p.it.mint*31,false)}p.ice=6}
  if(p.it.boom&&(p.grenade-=dt)<=0){let e=this.nearest(p);if(e){this.bomb(p,e.x,e.y,82,65*p.it.boom);p.grenade=4}}
  if(p.it.drone&&(p.drone-=dt)<=0){for(let i=0;i<p.it.drone;i++){
   let o=satellite(p,i,this.t,true),to=this.nearest(o,this.en,null,350);
   if(to)this.launch(p,o,angle(o,to),0,16*machine(p),false,false,true)
  }p.drone=.35}
  for(let i=0;i<p.it.orbit;i++){let o=satellite(p,i,this.t);for(let e of this.en)if(e.blade<=0&&dist(e,o)<e.rad+10){e.blade=.27;this.hurt(p,e,35+7*p.it.power,false)}}
 }
 updateEnemy(e,dt){
  let p=this.nearest(e,this.ps);if(!p||e.hp<=0)return;
  e.hit-=dt;e.ice-=dt;e.blade-=dt;
  if(e.poison>0){
   e.poison-=dt;e.toxicTick-=dt;
   if(e.toxicTick<=1e-7){
    this.hurt(this.ps[e.source],e,e.doses*e.toxin,false);e.toxicTick+=.5
   }
  }
  if(e.fire>0){e.fire-=dt;e.tick-=dt;if(e.tick<=0){this.hurt(this.ps[e.arson],e,e.burn,false);e.tick=.5}}
  if(e.hp<=0)return;
  if(e.stasis>0){e.stasis=Math.max(0,e.stasis-dt);return}
  e.cd-=dt;
  let d=dist(p,e);if(!e.boss&&d>670){let a=rand(0,TAU);e.x=p.x+cos(a)*460;e.y=p.y+sin(a)*460;d=460}
  // Recompute pursuit each step. No stop distance, no path nodes or inter-enemy blocking.
  let chase=e.boss&&d>265?Math.max(e.speed,Math.min(650,d*.97)):e.speed;
  let a=angle(e,p),stride=Math.min(d,chase*(e.ice>0?.6:1)*dt);
  e.x+=cos(a)*stride+e.knx*dt;e.y+=sin(a)*stride+e.kny*dt;
  e.knx*=Math.exp(-9*dt);e.kny*=Math.exp(-9*dt);
  if(Math.abs(p.x-e.x)>1)e.face=Math.sign(p.x-e.x);
  e.phase+=stride*.155;
  if(d<e.rad+9)this.damage(p,(e.boss?21:e.kind===2?13:8)+this.d*.62);
  if((e.kind===2||e.boss)&&e.cd<=0&&d<(e.boss?230:92)){
   e.target={x:p.x,y:p.y,r:e.boss?82:48,t:.92};e.cd=e.boss?2.75:4;
   if(e.boss&&this.world===3)e.target.cross=true;
  }
  if(e.target&&(e.target.t-=dt)<=0){
   let z=e.target;this.effect('boom',z.x,z.y,'#ff394e',z.r);for(let h of this.ps)if(dist(z,h)<z.r||z.cross&&(Math.abs(z.x-h.x)<13||Math.abs(z.y-h.y)<13)&&dist(z,h)<350)this.damage(h,19+this.d);
   if(z.cross){this.effect('zap',z.x-350,z.y,cyber(),z.x+350,z.y);this.effect('zap',z.x,z.y-350,cyber(),z.x,z.y+350)}
   function cyber(){return '#ff46a4'}
   if(e.boss&&this.world===2&&this.en.length<114)for(let i=0;i<3;i++)this.spawn(a+i*2.08,166,1)
   e.target=null;
  }
  if((e.kind===3||e.boss)&&d<330&&(e.shoot=(e.shoot??1)-dt)<=0){
   let spiral=e.boss&&this.world===1;
   e.shoot=spiral?.5:e.boss?2.6:3.2;let count=spiral?4:e.boss?(this.elite?14:9):1;
   for(let j=0;j<count;j++){let b=(spiral?this.t*.63:a)+j*TAU/count;this.shots.push({x:e.x,y:e.y,dx:cos(b)*116,dy:sin(b)*116,t:3.6,enemy:true,n:10+this.d*.66})}
  }
 }
 updatePets(dt){
  for(let o of this.pets){
   o.life-=dt;o.cd-=dt;let p=this.ps[o.owner],e=this.nearest(o,this.en,null,365),to=e||p;o.a=angle(o,to);
   if(o.k===1&&dist(o,to)>19){o.x+=cos(o.a)*dt*195;o.y+=sin(o.a)*dt*195}
   if(e&&o.cd<=0){
    if(!o.k){this.launch(p,o,o.a,0,22*machine(p),false,false,true);o.cd=.21;this.effect('fire',o.x,o.y,'#ffd259',o.a,0)}
    else if(dist(o,e)<33){this.hurt(p,e,27*machine(p),false);o.cd=.32}
   }
  }this.pets=this.pets.filter(o=>o.life>0)
 }
 take(p,l,inCombat=true){
  p.coins+=l.g*(1+p.it.gold*.25);p.xp+=l.v*(1+p.it.xp*.25+p.it.compass*.1);
  if(p.it.cracker&&inCombat){
   p.picked=((p.picked||0)+1)%5;
   if(!p.picked)this.bomb(p,p.x,p.y,80,maxhp(p)*.4*p.it.cracker,'#ff95bc')
  }
  while(p.xp>=need(p)){p.xp-=need(p);p.lv++;p.spare++;this.effect('ring',p.x,p.y,'#6ffeff',70)}
 }
 step(dt,inputs){
  if(this.phase!=='play')return;
  this.time+=dt;this.t+=dt;
  this.fx=this.fx.filter(f=>this.t-f.t<.76);
  if(this.time<this.dur&&(this.spawnCD-=dt)<=0&&this.en.length<120){
   let p=this.d;let count=1+Math.floor(p/6)+(this.ps.length-1);
   for(let i=0;i<Math.min(8,count);i++){
    let lead=this.ps[0],a=this.ps.length===1&&lead.motion>.4&&Math.random()<.55?Math.atan2(lead.dy,lead.dx)+rand(-.92,.92):rand(0,TAU),kind=Math.random()<.15&&p>=3?2:Math.random()<.13&&p>=4?3:Math.random()<.23&&this.time>4?1:0;
    this.spawn(a,Math.min(385,212/Math.max(.55,Math.abs(cos(a)))),kind)
   }
   this.spawnCD=clamp(.59-.034*p,.24,.55)*rand(.74,1.19)
  }
  if(this.bossIn&&this.time>this.dur*.45){this.bossIn=false;for(let i=0;i<Math.min(4,1+Math.floor(this.wave/50));i++)this.spawn(-Math.PI/2+i*1.9,245,4)}
  this.ps.forEach((p,j)=>this.updateHero(p,inputs[j],dt));
  this.updatePets(dt);this.hazards(dt);this.bullets(dt);
  for(let e of this.en)this.updateEnemy(e,dt);
  for(let i=0;i<8&&this.blasts.length;i++)this.bomb(...this.blasts.shift());
  this.en=this.en.filter(e=>e.hp>0);
  if(this.ps.every(p=>p.hp<=0)){this.phase='lost';return}
  for(let l of this.loot){
   l.age+=dt;const p=this.nearest(l,this.ps);if(!p)continue;
   if(dist(l,p)<94+p.it.mag*55||l.age>7||l.pull){
    l.pull=true;const a=angle(l,p),step=Math.min(dist(l,p),dt*375);
    l.x+=cos(a)*step;l.y+=sin(a)*step;
    if(dist(l,p)<17){this.take(p,l);l.gone=true}
   }
  }
  this.loot=this.loot.filter(l=>!l.gone);
  if(this.time>=this.dur&&!this.en.some(e=>e.boss)){
   for(const l of this.loot)this.take(this.nearest(l,this.ps),l,false);
   this.loot=[];
   for(let p of this.ps){p.coins+=33+this.wave*3;p.roll=0;p.ready=false;this.offers(p)}
   this.phase=this.wave>=this.max?'won':'shop'
  }
  if(this.phase!=='won'&&this.ps.some(p=>p.spare>0)){
   this.after=this.phase;this.ps.forEach(p=>this.choose(p));
   if(this.ps.some(p=>p.spare>0))this.phase='upgrade'
  }
 }
 pool(p){return items.map((_,i)=>i).filter(i=>items[i][0]!=='heal'&&p.it[items[i][0]]<items[i][4])}
 choose(p){
  p.choices=[];if(!p.spare)return;
  const options=this.pool(p);
  while(p.choices.length<3&&options.length)p.choices.push(options.splice(Math.floor(rand(0,options.length)),1)[0]);
  if(!p.choices.length){p.coins+=5*p.spare;p.spare=0}
 }
 offers(p){
  const pool=this.pool(p);p.shop=[];
  for(let i=0;i<3;i++){
   let g=i===0&&p.ws.length?pick(p.ws).g:Math.floor(rand(0,guns.length)),r=Math.min(5,Math.floor(Math.random()*(1+this.wave/6)));
   if(!i)r=Math.min(5,p.ws.find(w=>w.g===g)?.r||0);
   p.shop.push({g,r,cost:gunCost(g,r)})
  }
  for(let j=0;j<4&&pool.length;j++){const key=pool.splice(Math.floor(rand(0,pool.length)),1)[0];p.shop.push({key,cost:items[key][3]})}
  if(p.hp<maxhp(p))p.shop.push({key:26,cost:11})
 }
 addItem(p,i){
  let k=items[i][0];p.it[k]++;if(k==='life'||k==='heal')p.hp=Math.min(maxhp(p),p.hp+(k==='life'?25:45));
 }
 action(id,act,n){
  const p=this.ps[id];if(!p)return;
  if(act==='skill')return this.skill(p);
  if(act==='pause'&&this.phase==='play'){this.phase='pause';return}
  if(act==='resume'&&this.phase==='pause'){this.phase='play';return}
  if(act==='extend'&&this.phase==='won'&&this.mode===1){this.mode=2;this.max=Infinity;this.phase='shop';return}
  if(act==='choose'&&this.phase==='upgrade'&&p.choices.includes(n)){
   this.addItem(p,n);p.spare--;this.choose(p);
   if(this.after==='shop'&&p.it[items[n][0]]>=items[n][4])p.shop=p.shop.map(a=>a?.key===n?null:a);
   if(this.ps.every(x=>x.spare===0))this.phase=this.after;
   return
  }
  if(this.phase!=='shop')return;
  if(act==='ready'){
   p.ready=!p.ready;if(this.ps.every(x=>x.ready))this.startWave();return
  }
  if(p.ready)return;
  if(act==='style')p.mount=(p.mount+1)%3;
  if(act==='roll'&&p.coins>=rollCost(p)){p.coins-=rollCost(p);p.roll++;this.offers(p)}
  if(act==='slot'&&p.slots<8&&p.coins>=slotsCost(p)){p.coins-=slotsCost(p);p.slots++}
  if(act==='buy'&&p.shop[n]){
   const a=p.shop[n];if(p.coins<a.cost)return;
   if(a.g!==undefined){
    let old=p.ws.find(w=>w.g===a.g&&w.r===a.r&&w.r<6);
    if(p.ws.length<p.slots)p.ws.push(weapon(a.g,a.r));else if(old)old.r++;else return
   }else{
    const [key,,,,cap]=items[a.key];if(key!=='heal'&&p.it[key]>=cap)return;
    if(key==='heal'&&p.hp>=maxhp(p))return;
    this.addItem(p,a.key)
   }
   p.coins-=a.cost;p.shop[n]=null
  }
  let w=p.ws[n];if(!w)return;
  if(act==='main')p.ws.unshift(...p.ws.splice(n,1));
  if(act==='sell'&&p.ws.length>1){p.coins+=Math.ceil(gunCost(w.g,w.r)*.6);p.ws.splice(n,1)}
  if(act==='merge'&&w.r<6){let other=p.ws.findIndex(x=>x!==w&&x.r===w.r&&x.g===w.g);if(other!==-1){w.r++;p.ws.splice(other,1)}}
 }
}
function satellite(p,i,t,isDrone=false){
 let a=(isDrone?-1.7:3.35)*t+i*TAU/(isDrone?p.it.drone:p.it.orbit),r=isDrone?42:64;
 return {x:p.x+cos(a)*r,y:p.y+sin(a)*r-(isDrone?22:0)}
}
function machine(p){return (p.h===3?1.3:1)*(1+p.it.mech*.3)*(1+p.it.power*.18)}
