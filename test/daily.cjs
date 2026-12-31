'use strict';
// A synthetic local calendar and an in-memory journal. No game files or real saves are written.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'../game',k+'.js'),'utf8');
let date=0;
class Clock extends Date{
 constructor(...args){super(...(args.length?args:[Clock.now()]))}
 static now(){return new Date(2026,11,28+date,12).getTime()}
}
function test(){
 const day=20815,db={},messages=[],copy=v=>JSON.parse(JSON.stringify(v));
 const readRecord=(k,valid)=>valid(db[k])?copy(db[k]):null;
 const writeRecord=(k,v,valid)=>{assert(valid(v));db[k]=copy(v);return true};
 const meta=()=>db['pewpaws:daily:1'];
 const cfg={mode:0,h:0,looks:[0,0,0,0,0]},account=profileOf();
 const toast=t=>messages.push(t),btn=(a,b)=>'<button>'+b+'</button>',img=String,ico={team:'team',paw:'paw'},armArt=()=>'',top=()=>'',Wardrobe={portrait:()=>''};
 let screen='';
 const saved=()=>null,show=(n,text)=>screen=text,numText=String;
 const selectHero=h=>cfg.h=h,currentArm=(h,g)=>cfg.g=g,setup=()=>{};
 const select=id=>Daily.click('dailyPick',id);
 const make=(h,g=0,mode=0)=>{
  const a=Game.solo({mode,h,g,mount:0,difficulty:1,world:0,view:{w:390,h:844}});
  a.en=[];a.spawnCD=999;Daily.attach(a);return a
 };
 const enemy=g=>{
  const p=g.ps[0],e=g.spawn(0,20,0,true,p);
  Object.assign(e,{x:p.x+20,y:p.y,hp:1e6,max:1e6,rad:9,plates:0});return e
 };
 const held=(g,ids)=>{const p=g.ps[0];p.ws=ids.map(i=>weapon(i));rebuildGear(p)};
 const strikes=(g,e,ids)=>{for(const id of ids)g.weaponHit(g.ps[0],e,1,false,'normal',false,id)};
 const journal=()=>{Daily.click('dailyOpen');assert(screen.includes('Прошлые задания'))};
 assert(Daily.card().includes('взрыв газа'));assert.equal(meta().day,day);
 assert.equal(make(3,15).daily,undefined,'optional task');
 select(6);assert.equal(meta().chosen,6);select(0);assert.equal(meta().chosen,0);
 Daily.click('dailyPrep',0);assert.deepEqual([cfg.mode,cfg.h,cfg.g],[0,3,15]);
 const gas=make(3,15),p=gas.ps[0];
 p.lv=2;p.spare=1;gas.chooseWeapons(p);
 assert(p.choices.includes(10));assert(Daily.label(gas,10));assert(!Daily.label(gas,15));
 held(gas,[15,10]);const e=enemy(gas);
 for(let i=0;i<4;i++){gas.t+=3;strikes(gas,e,[15,10])}
 assert.equal(gas.daily.n,4);assert(!meta().wins[day]);
 const savedTask=copy(gas.daily);
 setDay(1);journal();assert.equal(meta().day,day+1);
 select(1);
 gas.daily=copy(savedTask);Daily.attach(gas);assert.deepEqual(gas.daily,savedTask);
 gas.t+=3;strikes(gas,e,[15,10]);assert.equal(meta().wins[day],0);
 const stamps=messages.length;
 gas.daily=copy(savedTask);Daily.attach(gas);gas.t+=3;strikes(gas,e,[15,10]);assert.equal(messages.length,stamps);
 const snow=make(2,17),bear=snow.ps[0],w=bear.ws[0];
 for(let i=0;i<9;i++)enemy(snow);
 w.cd=0;snow.pulseAura(bear,w,.02);assert.equal(snow.daily.n,9);
 w.cd=0;snow.pulseAura(bear,w,.02);assert.equal(snow.daily.n,9,'count distinct enemies');
 enemy(snow);w.cd=0;snow.pulseAura(bear,w,.02);assert.equal(meta().wins[day+1],1);assert(!meta().frame);
 setDay(2);select(2);
 const shop=make(0,0,2),buyer=shop.ps[0];
 shop.phase='shop';buyer.slots=3;buyer.coins=500;buyer.shop=[{g:3,r:0,cost:10},{g:1,r:0,cost:10}];
 shop.action(0,'buy',0);assert.equal(shop.daily.n,0);
 shop.route.entered=1;shop.action(0,'buy',1);
 assert.equal(meta().wins[day+2],2);assert(meta().frame);
 setDay(3);select(3);
 const full=make(4,7);held(full,[0,3,10,5,9,13]);Daily.attach(full);
 full.chooseWeapons(full.ps[0]);assert.equal(full.daily.id,7,'full rack gets a reachable alternative');
 const alt=copy(full.daily);full.daily.n=11;Daily.attach(full);assert.equal(full.daily.n,11);
 assert(alt.substitute);assert(Daily.panel(full).includes('Долгая смена'));
 const cold=make(0,7),cat=cold.ps[0],target=enemy(cold);
 cold.chooseWeapons(cat);assert(cat.choices.includes(0)&&cat.choices.includes(1));
 held(cold,[7,0]);cold.chooseWeapons(cat);assert(cat.choices.includes(1));
 held(cold,[7,0,1]);strikes(cold,target,[7,0]);cold.t+=3;strikes(cold,target,[7,0]);
 assert.equal(cold.daily.n,1);strikes(cold,target,[1]);assert.equal(cold.daily.n,2);assert.equal(meta().wins[day+3],3);
 const paid=copy(meta().wins);
 setDay(-1);journal();assert.equal(meta().day,day+3);assert.deepEqual(meta().wins,paid);
 Daily.click('dailyPractice',day);
 full.phase='pause';Daily.attach(full);assert.equal(full.daily.n,11,'cancelling new practice preserves slot progress');
 Daily.click('dailyPractice',day);
 const practice=make(3,15);assert(practice.daily.practice);
 for(let i=0;i<5;i++)Daily.event(practice,'mix','gas');
 assert.deepEqual(meta().wins,paid);
 const legacy={trio:false,ps:[{solo:true}]},lan={trio:false,ps:[{},{}]};
 Daily.attach(lan);Daily.attach(legacy);assert(!legacy.daily&&!lan.daily);
 setDay(5);select(4);const basic=make(0),foe=enemy(basic);
 basic.hurt(basic.ps[0],foe,1e9);assert.equal(basic.daily.n,1);
 basic.ps[0].book.drops=3;basic.ps[0].book.multiplier=4;
 const total=Daily.result(basic);assert(total.includes('Новый рекорд')&&total.includes('До ядра'));
 assert(!Daily.result(basic).includes('Новый рекорд'));assert.equal(meta().best['0_0_1'],12);
 setDay(7);journal();assert(meta().frame);assert.deepEqual(meta().today,{});assert.equal(meta().best['0_0_1'],12);
 assert.equal(account.sparks,0);assert.equal(account.cores,0);
 console.log('Daily · four combat hooks, fallback, slot resume, local rollover, rewind, weekly frame, archive and records OK')
}
const rng=Object.assign(Object.create(Math),{random:()=>.47});
const core=['data','game','daily'].map(read).join('\n');
const source=test.toString().slice(test.toString().indexOf('{')+1,-1);
new Function('assert','Date','Math','setDay',core+'\n'+source)(assert,Clock,rng,d=>date=d);
