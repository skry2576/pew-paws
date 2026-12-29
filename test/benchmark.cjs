'use strict';
// Fixed input experiments. Pressing a skill is independent of steering.
// node test/benchmark.cjs [difficulty digits] [waves] [repeats] [styles] [world] [heroes] [slots]
// The same seed is reused across every style and difficulty. No save files.
// These are controlled input scenarios, not estimates of human win rates.
const [level='1',waves='1',loops='3',tests='still,orbit',map='0',team='01234',gear='0123456789']=process.argv.slice(2);
if(!/^[0-3]+$/.test(level)||!Number.isInteger(+loops)||+loops<1||+loops>100||
 !Number.isInteger(+waves)||+waves<1||+waves>40||!/^[0-3]$/.test(map)||
 !/^(?:[0-4]+|[0-4]\+[0-4](?:,[0-4]\+[0-4])*)$/.test(team)||!/^[0-9]+$/.test(gear)||
 tests.split(',').some(s=>!/^(still|orbit|guard|run|stop[1-9]\d*)$/.test(s)))throw Error('See the benchmark examples in BALANCE.md');
const {Game,maxhp,shieldPct,startSeed,cast,improve}=require('./pilot.cjs');
function trial(level,mode,id,roster,type){
 startSeed(roster[0],type,id);
 const cfg=roster.map((h,i)=>({h,g:(type+i*4)%10,mode:+waves>20?1:0,world:+map,mount:h===2?(type+id)%3:0,difficulty:level}));
 const g=new Game(cfg[0],cfg),events=[];
 const stop=mode.startsWith('stop')?Number(mode.slice(4)):0;
 const moving=stop||['orbit','run'].includes(mode),skill=stop||['guard','run'].includes(mode);
 let step=0;
 while(g.wave<=+waves&&g.phase==='play'&&step++<Math.max(90,+waves*90)*60){
  const input=g.ps.map((p,j)=>{
   if(skill)cast(g,p);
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
