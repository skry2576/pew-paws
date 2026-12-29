'use strict';
// Two portal windows with a new profile. Keep moving in a circle while
// searching. Follow the arrow and orbit the guard once it arrives.
// No inventory, damage, spawn or character stat overrides.
const assert=require('node:assert/strict');
const {Game,startSeed,cast,improve}=require('./pilot.cjs');
const now=Date.now,dt=1/60;
function travel(h){
 startSeed(h,0,3);
 const q={g:0,difficulty:1,mount:h===2?1:0,mode:2,world:0,h,view:{w:370,h:820}};
 const g=new Game(q,[q]),p=g.ps[0],stops=[];
 let a=.9,hp5;
 while(g.t<215&&(g.phase==='play'||g.phase==='shop')){
  if(g.phase==='shop'){
   assert(!g.route.portal);assert(p.shop.length>0);assert.equal(p.book.waves,stops.length+1);
   stops.push({t:+g.t.toFixed(1),hp:Math.ceil(p.hp)});
   if(stops.length===2)break;
   improve(g,p,true);g.action(0,'ready');assert.equal(g.phase,'play')
  }
  if(g.d>=5&&hp5===undefined)hp5=Math.ceil(p.hp);
  const gate=g.route.portal,boss=g.en.find(o=>o.keeper&&o.hp>0);
  if(p.spare>0)improve(g,p);
  if(!gate)a+=dt*(stops.length?.62:1.42);
  else if(!boss)a=Math.atan2(gate.y-p.y,gate.x-p.x);
  else{
   const gap=Math.hypot(boss.x-p.x,boss.y-p.y);
   a=Math.atan2(boss.y-p.y,boss.x-p.x)+Math.max(0,Math.min(2.8,Math.PI/2+(120-gap)*.022))
  }
  if(boss||p.hp<58)cast(g,p);
  g.step(dt,[{x:Math.cos(a),y:Math.sin(a)}])
 }
 return {h,first:stops[0]?.t,hp:stops[0]?.hp,hp5,second:stops[1]?.t,end:g.phase,elapsed:+g.t.toFixed(1),level:p.lv}
}
try{
 Date.now=()=>340725;
 const rows=Array.from({length:5},(_,h)=>travel(h));
 console.table(rows);
 assert(rows.every(row=>row.first>64&&row.first<96&&row.hp>0))
}finally{Date.now=now}
