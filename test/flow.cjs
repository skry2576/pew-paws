'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const files=['data','game','flow'].map(k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8')).join('\n');
function verify(){
 const make=(h=0,g=0)=>Game.solo({mode:0,h,g,world:0,difficulty:1,mount:0,view:{w:390,h:844}});
 const eq=assert.deepEqual;
 const rehydrate=g=>Object.setPrototypeOf(JSON.parse(JSON.stringify(g)),Game.prototype);
 const pickup=(g,source='field')=>{
  const p=g.ps[0];
  g.crates.push({id:++g.uid,x:p.x,y:p.y,source});g.rushPrize()
 };
 const equip=p=>{
  p.ws=armIds(p.h,true).slice(0,6).map(id=>weapon(id,0));
  p.traits=[0,1,2].map(id=>({id,rank:1,points:1,tier:0}));
  rebuildGear(p);p.hp=maxhp(p)
 };
 {
  // A level and a field box earned in the same frame are one visit.
  const g=make(),p=g.ps[0];g.en=[];g.spawnCD=1000;
  g.crates.push({id:++g.uid,x:p.x,y:p.y});g.level(p);g.step(1/60,[{}]);
  eq(g.phase,'upgrade');eq(g.flowStops,1);eq(g.flowCount(p),2);
  const old=structuredClone(g.lootQueue[0]);assert(validRushFlow(p,g));
  const saved=rehydrate(g),q=saved.ps[0];saved.action(0,'forge',q.ws[0].g);
  eq(saved.phase,'reel');eq(saved.flowStops,1);eq(saved.reel,old);
  for(let i=0;i<4;i++)saved.action(0,'spin');
  eq(saved.reel.free,0);saved.action(0,'takeReward',0);eq(saved.phase,'play');
  eq(saved.opened,1);eq(q.ws[0].r,1);eq(saved.flowCount(q),0);
  saved.t=4;pickup(saved);eq(saved.phase,'play');eq(saved.lootQueue.length,1);
  saved.t=5;pickup(saved,'captain');eq(saved.lootQueue.length,2);
  const resumed=rehydrate(saved),hero=resumed.ps[0];assert(validRushFlow(hero,resumed));
  resumed.openFlow(hero,true);eq(resumed.flowStops,1);eq(resumed.phase,'reel');
  resumed.action(0,'takeReward',0);eq(resumed.phase,'reel');eq(resumed.reel.source,'captain');
  eq(resumed.reel.free,3);resumed.action(0,'takeReward',0);eq(resumed.phase,'play');
  eq(resumed.opened,3);eq(resumed.flowCount(hero),0)
 }
 {
  // Selections remain valid when an earlier reward fills a passive slot.
  const g=make(),p=g.ps[0];equip(p);p.traits.pop();rebuildGear(p);
  g.rollRewards=()=>[3,4,5].map(trait=>({trait,tier:1}));
  g.flowAt=g.t;pickup(g);pickup(g);eq(g.phase,'play');
  g.t=13;g.rushPrize();eq(g.phase,'reel');eq(g.flowStops,1);
  g.action(0,'takeReward',0);eq(g.phase,'reel');
  eq(g.reel.options.map(c=>c.trait).sort(),[0,1,3]);
  g.action(0,'takeReward',1);eq(g.phase,'play');eq(p.traits.length,3);
  assert(validRushFlow(p,{}));assert(!validRushFlow(p,{lootQueue:[{}]}));
  assert(!validRushFlow(p,{autoPicks:['a9999']}));
  assert(!validRushFlow(p,{autoPicks:['p0','p0']}));
  g.flowAt=g.t;pickup(g);p.hp=maxhp(p)*.2;g.rushPrize();eq(g.phase,'reel')
 }
 {
  const g=make(),p=g.ps[0];equip(p);
  const book=p.ws[0];g.autoPicks=['p1','a'+book.g];g.level(p);g.rushPrize();
  eq(g.phase,'play');eq(book.r,1);eq(p.spare,0);
  g.rollRewards=()=>[0,1,2].map(trait=>({trait,tier:0}));
  pickup(g);eq(p.traits[1].rank,2);eq(g.phase,'play');eq(g.opened,1);
  g.rollRewards=()=>[0,1,2].map(trait=>({trait,tier:trait===2?2:0}));
  pickup(g);eq(g.phase,'reel');eq(p.traits[1].rank,2);g.action(0,'takeReward',2);
  eq(p.traits[2].rank,2);g.rollRewards=()=>[0,1,2].map(trait=>({trait,tier:0}));
  g.offerChest(p,{source:'captain',id:++g.uid});eq(g.phase,'reel');
  g.action(0,'takeReward',0);p.ws.pop();rebuildGear(p);g.level(p);g.t+=13;
  g.rushPrize();eq(g.phase,'upgrade');eq(book.r,1);assert(p.choices.some(id=>!p.ws.some(w=>w.g===id)))
 }
 {
  // The flow mark for stackable gear never applies to unowned or capped items.
  const g=make(),p=g.ps[0];equip(p);
  const id=items.findIndex(([k])=>k==='life'),key=items[id][0];
  assert(items[id][5]<2&&items[id][4]>1);
  g.autoPicks=['i'+id];g.rollRewards=()=>[{item:id,tier:items[id][5]},{trait:0,tier:0},{trait:2,tier:1}];
  pickup(g);eq(g.phase,'reel');g.action(0,'takeReward',0);
  pickup(g);eq(g.phase,'play');eq(p.it[key],2);p.it[key]=items[id][4];g.t+=13;
  pickup(g);eq(g.phase,'reel');assert(!g.reel.options.some(v=>v.item===id))
 }
 for(const gun of [10,17]){
  const g=make(3,gun),p=g.ps[0];g.level(p);
  for(let i=0;i<20;i++){g.chooseWeapons(p);eq(p.choices[1],15);eq(p.choices.length,4);eq(new Set(p.choices).size,4)}
 }
 {
  // A chest every 5 s and a level every 15 s. Measure actual returns
  // to combat rather than the number of taps within a visit.
  const g=make(),p=g.ps[0];equip(p);
  let visits=0,choices=0;
  for(let s=1;s<=180;s++){
   g.t=g.time=s;if(s%15===0)g.level(p);
   if(s%10===5||s%10===0)pickup(g);else g.rushPrize();
   if(g.phase==='play')continue;
   visits++;
   while(g.phase!=='play'){
    if(g.phase==='upgrade')g.action(0,'forge',p.choices[0]);
    else if(g.phase==='reel')g.action(0,'takeReward',0);
    else assert.fail(g.phase);
    assert(++choices<=48)
   }
  }
  eq(visits,g.flowStops);eq(choices+g.flowCount(p),48);
  assert(visits<=18,'more than 6 interruptions/minute');
  console.log(choices+' decisions + '+g.flowCount(p)+' saved, '+visits+' visits / 3 min. Auto repeats, rare, captain, slot changes, daily-compatible engineer guide and checkpoint OK')
 }
}
let seed=104729;
const math=Object.assign(Object.create(Math),{random:()=>((seed=seed*16807%2147483647)/2147483647)});
new Function('assert','Math',files+'\n;('+verify+')()')(assert,math);
