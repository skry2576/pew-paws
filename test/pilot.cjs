'use strict';
// A reproducible shop and input policy for both benchmarks. No player stat
// overrides. Decisions go through the same actions as the game's controls.
const fs=require('node:fs'),path=require('node:path');
let seed;
const read=k=>fs.readFileSync(path.join(__dirname,'..','game',k+'.js'),'utf8');
const {Game,dist,maxhp,items,training,slotsCost,mutationCost,shieldPct,dodgePct}=new Function('Math',read('data')+'\n'+read('game')+'\nreturn {Game,dist,maxhp,items,training,slotsCost,mutationCost,shieldPct,dodgePct}')(
 Object.assign(Object.create(Math),{random:()=>((seed=seed*16807%2147483647)/2147483647)}));
function startSeed(h,arm,id){seed=19133+id*6037+h*9401+arm*571}
function branch(g,run){
 const saved=seed;
 const copy=Object.assign(Object.create(Game.prototype),structuredClone(g));
 try{return run(copy)}finally{seed=saved}
}
function cast(g,p){
 if(p.hp>0&&p.cd<=0&&(p.h===3||g.en.some(e=>e.hp>0&&dist(e,p)<=115)))g.skill(p)
}
const regular='power armor crit mech rate skill multi rage life star mycelium regen shield sentry guard mirrorbot gyro pierce ram speed mag leech juice boot drain frost snow pearl quartz hammer blade'.split(' ');
const wall='armor life luck shield plush pillow acorn bowl soap plate heart phoenix crown heartcore skill'.split(' ');
const defensive=[...wall,...'power crit force rate multi leech gyro nurse anchor coral regen frost quartz mech ram boot rage mirrorbot tide tower'.split(' ')];
function improve(g,p,defend=false){
 const want=defend?defensive:regular;
 const act=(k,n=0)=>g.action(p.id,k,n);
 if(p.hp>0&&p.spare){
  act('points');
  for(let i=0;p.spare&&i<60;i++){
   const idx=defend?(p.h===2?[2,1,0]:[0,1,2]).find(j=>p.talents[j]<(p.h===2&&j===2?4:2)):
    [0,1,2].find(j=>p.talents[j]<(p.h===3||p.h===1?3:2));
   if(idx!==undefined)act('talent',idx);
   else{
    const pref=['dmg','haste',p.h===2?'melee':p.h===3?'mech':'ranged','armor','hp','evade','regen','drain','crit','pace','elem','harvest','range','luck'];
    if(defend)pref.splice(0,6,'evade','armor','hp','dmg','haste',pref[2]);
    const rate=n=>{
     if(n<items.length){
      const key=items[n][0];
      if(defend&&wall.includes(key))return 24;
      return want.includes(key)?(defend?13:22):2
     }
     const position=pref.indexOf(training[n-items.length][0]);
     return (position<0?4:17-position)+p.grades[n]*5
    };
    act('choose',[...p.choices].sort((a,b)=>rate(b)-rate(a))[0])
   }
  }
 }
 if(g.lab?.open&&p.labMenu.length&&p.coins>=mutationCost(p))act('mutate',p.labMenu[0]);
 for(let k=0;k<3;k++){
  for(let i=p.ws.length-1;i>=0;i--)act('merge',i);
  if(defend)for(const [i,o] of p.shop.entries())if(o&&o.key!==undefined&&wall.includes(items[o.key][0]))act('buy',i);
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
module.exports={Game,maxhp,shieldPct,dodgePct,startSeed,branch,cast,improve};
