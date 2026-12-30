'use strict';
// Exercise the actual fixed-step solo kernel without a browser or a network.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=['data','game'].map(f=>fs.readFileSync(path.join(__dirname,'../game/'+f+'.js'),'utf8')).join('\n');
let seed=64970;
const rng=Object.assign(Object.create(Math),{random:()=>((seed=seed*16807%2147483647)/2147483647)});
function verify(){
 const dt=1/60,q=(mode,h=0,g=0)=>({mode,h,g,mount:0,world:0,difficulty:1}),
       start=(...a)=>Game.solo(q(...a));
 assert.deepEqual(roster,[0,4,3,2]);assert.equal(modes.length,3);
 for(const h of roster)for(let mode=0;mode<3;mode++){
  const game=start(mode,h);
  assert.equal(game.ps[0].h,h);assert.equal(game.max,mode===1?10:Infinity);
  assert.equal(game.ps[0].convoy,h===4);assert.equal(game.ps[0].lv,1);
  assert.deepEqual(game.ps[0].talents,[0,0,0])
 }
 assert.throws(()=>start(0,1));assert.throws(()=>start(3));
 const pair=new Game(q(0,1),[q(0,1),q(0,4)]);
 assert.ok(!pair.trio&&!pair.ps[1].convoy);assert.equal(pair.max,20);
 const rush=start(0),p=rush.ps[0];
 assert.equal(2*rushHalf,3516);
 p.x=p.y=320-rushHalf;
 let frames=0;
 while(p.x<320+rushHalf&&frames<2000){
  rush.steer(p,{x:1,y:1},dt);rush.walk(p,dt*moveSpeed(p)*p.motion,dt);frames++
 }
 assert.ok(Math.abs(frames*dt-30)<=dt+.00001,frames);
 assert.equal(p.y,320+rushHalf);
 const jump=t=>{rush.t=rush.time=t;rush.rushClock()};
 jump(10-dt);assert.equal(rush.crates.length,0);
 jump(10);assert.equal(rush.crates.length,1);
 const box=rush.crates[0];assert.ok(onMap(p,box));
 p.x=box.x;p.y=box.y;rush.rushPrize();assert.equal(rush.phase,'reel');
 assert.equal(rush.reel.options.length,3);assert.equal(rush.reel.free,3);
 rush.step(dt,[{}]);assert.equal(rush.t,10);
 for(let j=2;j>=0;j--){rush.action(0,'spin');assert.equal(rush.reel.free,j)}
 const end=rush.reel.options;rush.action(0,'spin');assert.equal(rush.reel.options,end);
 const index=end.findIndex(q=>q.item!==undefined),prize=end[index].item;
 assert.equal(kitBonus(p,prize),'');assert.ok(kitBonus({...p,rushV:undefined},prize));assert.equal(p.it[items[prize][0]],0);
 rush.action(0,'takeReward',index);rush.action(0,'takeReward',index);
 assert.equal(rush.opened,1);assert.equal(p.it[items[prize][0]],1);assert.equal(p.traits.length,0);
 jump(300-dt);assert.equal(rush.crates.length+1,29);
 jump(300);assert.equal(p.book.multiplier,2);assert.equal(p.book.waves,5);
 assert.equal(rush.crates.length+1,30);assert.ok(rush.crates.every(c=>onMap(p,c)));
 const e=rush.en[0];e.hp=e.max/2;
 const stats=()=>[e.hp,e.max,e.force,e.speed,rush.pressure().health,rush.pressure().pace,rush.pressure().force];
 const initial=stats();
 jump(310-dt);assert.deepEqual(stats(),initial);
 for(const tick of [310,310,320]){
  jump(tick);
  const factor=2**((tick-300)/10);
  assert.deepEqual(stats(),initial.map(x=>x*factor));assert.equal(p.book.multiplier,2*factor)
 }
 const profile=profileOf();
 assert.equal(awardRun(profile,p).add,receiptBase(p.book)*8);assert.equal(awardRun(profile,p).add,0);
 const levels=start(0),l=levels.ps[0];levels.en=[];levels.spawnCD=1e5;
 levels.take(l,{v:40,g:3});levels.step(dt,[{}]);
 assert.equal(levels.phase,'upgrade');assert.equal(l.spare,2);
 levels.action(0,'later');assert.equal(levels.phase,'upgrade');
 levels.action(0,'talent',1);assert.equal(levels.phase,'upgrade');
 levels.action(0,'choose',l.choices[0]);assert.equal(l.spare,2);
 assert.deepEqual(l.talents,[0,0,0]);assert.equal(l.slots,6);
 levels.action(0,'forge',l.choices[0]);assert.equal(l.ws[0].r,1);
 levels.action(0,'forge',l.choices[1]);assert.equal(levels.phase,'play');assert.equal(l.ws.length,2);
 l.ws=soloIds[l.h].slice(0,6).map(g=>weapon(g,maxRank));l.spare=2;l.ws[3].r--;
 levels.action(0,'points');assert.deepEqual(l.choices,[l.ws[3].g]);
 levels.action(0,'forge',l.choices[0]);assert.deepEqual(l.choices,[-1]);
 levels.action(0,'forge',-1);assert.equal(l.temper,1);assert.equal(levels.phase,'play');
  const siege=start(1,2),s=siege.ps[0];
 for(let wave=1;wave<=10;wave++){
  assert.equal(siege.dur,60);assert.equal(siege.wave,wave);
  siege.take(s,{v:1e5,g:5});assert.equal(s.lv,wave);assert.equal(s.xp,0);
  siege.time=60-2*dt;siege.step(dt,[{}]);assert.ok(!siege.collection);
  siege.step(dt,[{}]);assert.ok(siege.collection);
  assert.ok(!siege.en.length);
  siege.collectStep(3.3,[{}]);assert.equal(siege.phase,'upgrade');
  assert.ok(s.shop.some(Boolean)&&s.labMenu.length>=4);assert.equal(s.spare,1);
  siege.action(0,'later');assert.equal(siege.phase,'upgrade');
  siege.action(0,'choose',s.choices[0]);assert.equal(siege.phase,'shop');
  siege.action(0,'ready')
 }
 assert.equal(siege.phase,'won');assert.equal(s.book.waves,10);
 const dog=start(0,4),a=dog.ps[0];
 assert.equal(a.escorts.length,2);assert.ok(new Set([...a.ws,...a.escorts].map(w=>w.g)).size===3);
 dog.skill(a);assert.equal(a.reserves.length,3);dog.en=[];
 dog.updateColumn(a,15.9);assert.equal(a.reserves.length,3);dog.updateColumn(a,.11);
 assert.equal(a.reserves.length,0);assert.equal(a.escorts.length,2);
 const sumo=start(1,2),y=sumo.ps[0];
 const hit=g=>{
  sumo.en=[];const targets=[[55,0],[100,0],[60,51],[-50,0]].map(([x,z])=>{
   const j=sumo.arrive(0,0,0);j.x=y.x+x;j.y=y.y+z;j.hp=j.max=10000;return j
  });
  sumo.strike(y,{g,a:0,n:10,side:1});
  return targets.map(j=>j.hp<j.max)
 };
 assert.deepEqual(hit(2),[true,true,false,false]); // spear
 assert.deepEqual(hit(5),[true,true,true,false]);  // katana
 assert.deepEqual(hit(9),[true,true,true,true]);   // two shinobi
 const landed=[];sumo.kataContact=(_,v)=>landed.push(v);
 for(let i=1;i<=3;i++){
  sumo.t=i;sumo.swing(y,{...weapon(0),moving:true,at:i-.12,span:.30,n:i},0,dt)
 }
 assert.deepEqual(landed.map(v=>v.heavy),[false,false,true]);
 const endless=start(2,3),z=endless.ps[0];
 assert.ok(!bounded(z));endless.t=endless.time=64;endless.updateField(dt);
 const gate=endless.route.portal;z.x=gate.x;z.y=gate.y;endless.updateField(dt);
 endless.hurt(z,endless.en.find(x=>x.keeper),1e10);
 assert.equal(endless.phase,'shop');endless.action(0,'ready');assert.equal(endless.phase,'play');
 assert.equal(endless.wave,2);assert.equal(endless.max,Infinity);
 console.log('3 solo modes, 4 heroes, chests, surge, 10 waves, convoy, melee and portal OK')
}
new Function('Math','assert',source+'\n;('+verify.toString()+')()')(rng,assert);
