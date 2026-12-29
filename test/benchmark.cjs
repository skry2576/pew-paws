'use strict';
// Fixed input experiments. Pressing a skill is independent of steering.
// node test/benchmark.cjs [difficulty digits] [waves] [repeats] [styles] [world] [heroes] [slots]
// The same seed is reused across every style and difficulty. No save files.
// These are controlled input scenarios, not estimates of human win rates.
const fs=require('node:fs'),path=require('node:path');
const [level='1',waves='1',loops='3',tests='still,orbit',map='0',team='01234',gear='0123456789']=process.argv.slice(2);
if(!/^[0-3]+$/.test(level)||!Number.isInteger(+loops)||+loops<1||+loops>100||
 !Number.isInteger(+waves)||+waves<1||+waves>40||!/^[0-3]$/.test(map)||
 !/^(?:[0-4]+|[0-4]\+[0-4](?:,[0-4]\+[0-4])*)$/.test(team)||!/^[0-9]+$/.test(gear)||
 tests.split(',').some(s=>!/^(still|orbit|guard|run|stop[1-9]\d*)$/.test(s)))throw Error('See the benchmark examples in BALANCE.md');
let seed;
const read=k=>fs.readFileSync(path.join(__dirname,'..','game',k+'.js'),'utf8');
const {Game,dist,maxhp,items,training,slotsCost,mutationCost,shieldPct}=new Function('Math',read('data')+'\n'+read('game')+'\nreturn {Game,dist,maxhp,items,training,slotsCost,mutationCost,shieldPct}')(
 Object.assign(Object.create(Math),{random:()=>((seed=seed*16807%2147483647)/2147483647)}));
const want='power armor crit mech rate skill multi rage life star mycelium regen shield sentry guard mirrorbot gyro pierce ram speed mag leech juice boot drain frost snow pearl quartz hammer blade'.split(' ');
function improve(g,p){
 const act=(k,n=0)=>g.action(p.id,k,n);
 if(p.hp>0&&p.spare){
  act('points');
  for(let i=0;p.spare&&i<60;i++){
   const idx=[0,1,2].find(j=>p.talents[j]<(p.h===3||p.h===1?3:2));
   if(idx!==undefined)act('talent',idx);
   else{
    const pref=['dmg','haste',p.h===2?'melee':p.h===3?'mech':'ranged','armor','hp','evade','regen','drain','crit','pace','elem','harvest','range','luck'];
    const rate=n=>n<items.length?(want.includes(items[n][0])?22:2):((pref.includes(training[n-items.length][0])?17-pref.indexOf(training[n-items.length][0]):4)+p.grades[n]*5);
    act('choose',[...p.choices].sort((a,b)=>rate(b)-rate(a))[0])
   }
  }
 }
 if(g.lab?.open&&p.labMenu.length&&p.coins>=mutationCost(p))act('mutate',p.labMenu[0]);
 for(let k=0;k<3;k++){
  for(let i=p.ws.length-1;i>=0;i--)act('merge',i);
  if(p.hp<maxhp(p)*.56)act('buy',p.shop.findIndex(a=>a?.key===26));
  for(const [i,o] of p.shop.entries())if(o&&o.g!==undefined&&o.cost<=p.coins){
   const dup=p.ws.find(v=>v.g===o.g&&v.r===o.r);
   if(p.ws.length===p.slots&&!dup&&p.coins>=slotsCost(p)+o.cost)act('slot');
   act('buy',i)
  }
  for(let i=p.ws.length-1;i>=0;i--)act('merge',i);
  for(const [i,o] of p.shop.entries())if(o&&o.key!==undefined&&want.includes(items[o.key][0]))act('buy',i);
  if(p.coins<42)break;
  if(k<2)act('roll')
 }
}
function trial(level,mode,id,roster,type){
 seed=19133+id*6037+roster[0]*9401+type*571;
 const cfg=roster.map((h,i)=>({h,g:(type+i*4)%10,mode:+waves>20?1:0,world:+map,mount:h===2?(type+id)%3:0,difficulty:level}));
 const g=new Game(cfg[0],cfg),events=[];
 const stop=mode.startsWith('stop')?Number(mode.slice(4)):0;
 const moving=stop||['orbit','run'].includes(mode),skill=stop||['guard','run'].includes(mode);
 let step=0;
 while(g.wave<=+waves&&g.phase==='play'&&step++<Math.max(90,+waves*90)*60){
  const input=g.ps.map((p,j)=>{
   if(skill&&p.hp>0&&p.cd<=0&&(p.h===3||g.en.some(e=>e.hp>0&&dist(e,p)<=115)))g.skill(p);
   if(!moving||stop&&g.wave>stop)return {};
   const a=step*.018+j*1.55+(id*10+type)*1.45;
   return {x:Math.cos(a),y:Math.sin(a)}
  });
  g.step(1/60,input);
  if(g.phase!=='play'){
   events.push({wave:g.wave,pass:g.phase!=='lost',sec:+g.time.toFixed(2),players:g.ps.map(p=>({hp:p.hp,max:maxhp(p),lv:p.lv,k:p.kills,cash:Math.round(p.coins),arms:p.ws.length,r:Math.max(...p.ws.map(w=>w.r)),items:p.worn.length,armor:shieldPct(p)}))});
   if(g.phase!=='shop'||g.wave>=+waves)break;
   for(let p of g.ps){improve(g,p);g.action(p.id,'ready',0)}
  }
 }
 if(g.phase==='play')throw Error('Timed out on wave '+g.wave);
 return events
}
for(const diff of [...level].map(Number))for(const style of tests.split(',')){
 const results=[];
 for(const group of team.includes('+')?team.split(','):[...team])for(let arm of [...gear].map(Number))for(let id=0;id<+loops;id++){
  const events=trial(diff,style,id,group.split('+').map(Number),arm);
  if(!events.length)throw Error('No result');
  results.push({group,arm,id,events})
 }
 const mean=f=>Math.round(10*results.reduce((s,v)=>s+f(v.events.at(-1).players[0],v),0)/results.length)/10;
 const complete=(t,w=+waves)=>t.events[w-1]?.pass;
 const check=w=>results.filter(r=>complete(r,w)).length;
 console.log(diff,style,'n',results.length,'passed',Array.from({length:+waves},(_,i)=>check(i+1)).join('/'),'sec',mean((p,v)=>v.events.at(-1).sec),'hp%',mean(p=>100*p.hp/p.max),'kills',mean(p=>p.k),'lv',mean(p=>p.lv),'cash',mean(p=>p.cash),'byHero',[...new Set(results.map(t=>t.group))].map(group=>results.filter(t=>t.group===group&&complete(t)).length).join('/'),'bySlot',[...gear].map(g=>results.filter(t=>t.arm==+g&&complete(t)).length).join('/'));
}
