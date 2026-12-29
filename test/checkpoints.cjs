'use strict';
// node test/checkpoints.cjs [mode] [last] [splits] [heroes] [arms] [regular|tank] [styles] [difficulty] [seed index]
// Each split occurs AFTER buying upgrades for the completed wave. All
// input branches start with identical opening enemies, inventory and RNG.
const {Game,startSeed,branch,cast,improve}=require('./pilot.cjs');
const [mode='2',last='20',stops='10,12,15',team='2',gear='0',plan='tank',styles='idle',difficulty='1',repeat='0']=process.argv.slice(2);
const limit=+last,splits=stops.split(',').map(Number),controls=styles.split(',');
if(!/^[012]$/.test(mode)||!Number.isInteger(limit)||limit<2||limit>[20,40,10000][+mode]||
   !/^[0-4]+$/.test(team)||!/^[0-9]+$/.test(gear)||!/^[0-3]$/.test(difficulty)||!/^\d{1,4}$/.test(repeat)||
   splits.some(k=>!Number.isInteger(k)||k<1||k>=limit)||!['tank','regular'].includes(plan)||
   controls.some(k=>!['idle','guard','orbit','cast'].includes(k)))throw Error('See BALANCE.md');
const outcomes=[];
function play(g,step,arm,style,after){
 const p=g.ps[0],events=[];
 while(g.phase==='play'&&g.wave<=limit){
  let frames=0,boss=0;
  while(g.phase==='play'&&frames<60*180){
   frames++;step++;
   const angle=step*.018+(+repeat*10+arm)*1.45;
   const input=style==='run'||style==='orbit'?{x:Math.cos(angle),y:Math.sin(angle)}:{};
   if(style==='run'||style==='guard')cast(g,p);
   if(style==='cast'&&p.cd<=0)g.skill(p);
   g.step(1/60,[input]);
   if(g.en.some(e=>e.boss))boss++
  }
  if(g.phase==='play')throw Error('Timeout on wave '+g.wave+', hero '+p.h+', weapon '+arm+', '+style);
  events.push({wave:g.wave,pass:g.phase!=='lost',seconds:g.time,boss:boss/60});
  if(g.phase!=='shop'||g.wave>=limit)break;
  improve(g,p,plan==='tank');g.action(p.id,'ready');
  const split=g.wave-1;
  if(style==='run'&&splits.includes(split)){
   for(const next of controls)branch(g,copy=>play(copy,step,arm,next,split))
  }
 }
 outcomes.push({hero:p.h,arm,style,after,events})
}
for(const h of [...team].map(Number))for(const arm of [...gear].map(Number)){
 const cfg={h,g:arm,mode:+mode,world:0,difficulty:+difficulty,mount:h===2?(plan==='tank'?1:(arm+Number(repeat))%3):0};
 startSeed(h,arm,+repeat);
 play(new Game(cfg,[cfg]),0,arm,'run',0)
}
const runs=outcomes.filter(r=>!r.after);
console.log('mode',mode,'plan',plan,'difficulty',difficulty,'completed',runs.filter(r=>r.events[limit-1]?.pass).length,'of',runs.length,'through wave',limit);
for(const after of splits){
 const moving=runs.filter(r=>r.events[after-1]?.pass).map(r=>r.events.slice(after));
 for(const style of ['run',...controls]){
  const a=style==='run'?moving:outcomes.filter(r=>r.after===after&&r.style===style).map(r=>r.events);
  const passed=k=>k+after<=limit?a.filter(events=>events[k-1]?.pass).length:'-';
  const secs=a.map(events=>events[0].seconds);
  const mean=secs.length?(secs.reduce((a,b)=>a+b,0)/secs.length).toFixed(1):'-';
  console.log('after',after,style,'n',a.length,'+1',passed(1),'+2',passed(2),'+3',passed(3),'+5',passed(5),'to end',passed(limit-after),'first wave mean seconds',mean)
 }
}
