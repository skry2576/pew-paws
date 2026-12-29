'use strict';
const {Game,cast,branch,improve,startSeed}=require('./pilot.cjs');
// Fork at the start of each checkpoint. The active route continues through
// the shop. Both branches get identical stats, inventory, enemies and seed.
const levels=[5,7,10,15],rows=[];
function advance(g,frame,arm,moving){
 const p=g.ps[0];
 let hits=0,taken=0,n=0;
 while(g.phase==='play'&&n++<3600){
  const t=++frame*.018+arm*1.45,old=p.hp;
  if(moving)cast(g,p);
  g.step(1/60,[moving?{x:Math.cos(t),y:Math.sin(t)}:{}]);
  if(old>p.hp){hits++;taken+=old-p.hp}
 }
 return {frame,hits,taken:Math.round(taken),passed:g.phase==='shop',sec:+g.time.toFixed(1)}
}
for(const arm of [0,4,7,9]){
 startSeed(3,arm,0);
 const cfg={h:3,g:arm,mode:0,difficulty:1,mount:arm%3,world:0};
 const g=new Game(cfg,[cfg]),p=g.ps[0];let frame=0;
 for(let stage=1;stage<=15;stage++){
  const level=p.lv,devices=g.pets.length,rank=p.ws.map(w=>w.r);
  let idle;
  if(levels.includes(stage))branch(g,copy=>{idle=advance(copy,frame,arm,false)});
  const moving=advance(g,frame,arm,true);frame=moving.frame;
  if(idle||!moving.passed)rows.push({arm,stage,level,devices,rank,idle,moving});
  if(!moving.passed)break;
  if(p.spare&&p.talents[0]<4){
   g.action(0,'points');while(g.phase==='upgrade'&&p.talents[0]<4&&p.spare)g.action(0,'talent',0);
   if(g.phase==='upgrade')g.action(0,'later')
  }
  improve(g,p);g.action(0,'ready')
 }
}
console.table(rows.map(r=>({weapon:r.arm,wave:r.stage,level:r.level,mounts:r.devices,
 ranks:r.rank.join('/'),idleDamage:r.idle?.taken,idle:r.idle?.passed,activeDamage:r.moving.taken,active:r.moving.passed})));
for(const stage of levels){
 const set=rows.filter(r=>r.stage===stage);
 const won=key=>set.filter(r=>r[key]?.passed).length;
 const lv=set.map(r=>r.level);
 if(set.length)console.log(stage,Math.min(...lv),Math.max(...lv),won('idle'),won('moving'),set.length)
}
