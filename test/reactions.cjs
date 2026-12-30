'use strict';
// Use the shipped combat kernel. All weapon IDs, both hit orders and the
// complete 5-school loadout take less time to check than a single wave.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'../game',name+'.js'),'utf8');
const code=[read('data'),read('game'),read('tactics').split('function guidePlans')[0]].join('\n');
const rng=Object.assign(Object.create(Math),{random:()=>.44});
function check(){
 const eq=assert.deepEqual;
 const start=(h,g,mode=0)=>{
  const a=Game.solo({h,g,mode,mount:0,difficulty:3,world:0,view:{w:390,h:844}});
  a.en=[];a.spawnCD=999;return [a,a.ps[0]]
 };
 const dummy=(a,p,x=70)=>{
  const e=a.spawn(0,x,0,true,p);
  e.hp=e.max=1e5;e.x=p.x+x;e.y=p.y;e.rad=9;e.plates=0;return e
 };
 const item=k=>items.findIndex(v=>v[0]===k);
 const hit=(a,p,e,g)=>a.weaponHit(p,e,1,false,'normal',false,g);
 const take=(p,...ids)=>{p.traits=ids.map(id=>({id,points:1,rank:1,tier:0}));rebuildGear(p)};
 const expected={'01':'gas','02':'steam','12':'venom','23':'lock','24':'spore','34':'vortex'};
 let checks=0,on=0,plans=0;
 for(const h of roster){
  const [a,p]=start(h,0);
  const ids=armIds(h,true),e=dummy(a,p);
  for(const g of ids)for(const k of ids){
   if(g===k)continue;
   const [s,t]=[kitSchool(h,g),kitSchool(h,k)].sort();
   const key=expected[''+s+t],tag=[h,g,k,key].join('/');
   p.ws=[weapon(g),weapon(k)];take(p,11);
   eq(p.forceKit.pairs,key?1:0,tag);
   eq(traitPower(p,'twins'),!key?0:s===2||t===2?1:2,tag);
   p.proc={};a.t=0;a.fx=[];a.blasts=[];e.duets=[];
   hit(a,p,e,g);hit(a,p,e,g);
   assert(!Object.keys(p.proc).some(v=>v.startsWith('mix_')),tag);
   a.t=2.01;hit(a,p,e,k);
   assert(!Object.keys(p.proc).some(v=>v.startsWith('mix_')),tag+' expired');
   a.t=3;hit(a,p,e,g);
   const used=()=>Object.keys(p.proc).filter(v=>v.startsWith('mix_'));
   eq(used(),key?['mix_'+key]:[],tag);
   if(key){
    eq(p.proc['mix_'+key],5);
    a.t=3.5;hit(a,p,e,k);hit(a,p,e,g);eq(p.proc['mix_'+key],5);
    on++
   }
   checks++
  }
  for(const r of trialPlans[h]){
   const {g,partner,traits,extra}=r;
   assert(ids.includes(partner)&&reactionBetween(kitSchool(h,g),kitSchool(h,partner)));
   eq(new Set(traits).size,3);assert(regularSlot(p,extra));
   if(h===2){
    assert(traits.every(i=>![6,7,13].includes(i)));
    assert(traits.some(i=>[0,1,2,8,20].includes(i)))
   }
   plans++
  }
 }
 eq([checks,on,plans],[1010,516,65]);
 {
  const [a,p]=start(2,3);
  const bear=a.spawn(0,113,2,true,p);
  bear.intercept=true;bear.cd=0;bear.role=4;bear.speed=0;
  a.updateEnemy(bear,.01);assert(bear.target);eq(bear.target.span,.92);
  const hp=p.hp;p.y+=62;
  for(let i=0;i<57;i++)a.updateEnemy(bear,1/60);
  eq(p.hp,hp,'step out of the marked circle');eq(bear.target,null);
  eq(a.shots.length+a.shells.length,0,'no early projectile');
  p.y-=62;bear.cd=0;a.updateEnemy(bear,.01);assert(bear.target);
  a.hurt(p,bear,1e8);eq(bear.target,null,'death cancels windup')
 }
 {
  const [a,p]=start(0,0),e=dummy(a,p),f=dummy(a,p,82);
  p.ws=[0,1,3,4,5,7].map(g=>weapon(g));take(p,11);
  eq([p.forceKit.pairs,traitPower(p,'twins')],[6,8]);
  take(p); // Check the reaction damage in isolation from Unity.
  hit(a,p,e,0);hit(a,p,f,1);
  eq(p.proc.mix_gas,undefined,'separate targets');
  for(let j=0;j<5;j++)a.poison(p,e,2);
  hit(a,p,e,1);hit(a,p,e,4);hit(a,p,e,5);
  eq(e.hp,1e5-4-12);
  const prev=e.hp;hit(a,p,e,7);
  eq(prev-e.hp,1+7,'ice + full poison');
  for(const key of Object.values(expected))eq(p.proc['mix_'+key],2);
  eq(a.blasts.map(b=>b.slice(3,5)),[[96,18],[64,6]]);
  eq(f.stasis,.4);assert(f.blight>0&&f.knx<0);
  const second=dummy(a,p);a.t=.2;hit(a,p,second,0);hit(a,p,second,1);
  eq(a.blasts.length,2,'one cooldown per hero');
  a.t=2.1;hit(a,p,e,0);hit(a,p,e,1);eq(a.blasts.length,3)
 }
 for(const [s,infected] of [[2,1],[3,3]]){
  const [a,p]=start(0,4),e=dummy(a,p);
  const crowd=[10,20,30,40].map(x=>dummy(a,p,70+x));
  const g=gearFor(0,s);
  p.ws.push(weapon(g));rebuildGear(p);hit(a,p,e,g);hit(a,p,e,4);
  eq(crowd.filter(q=>q.blight>0).length,infected);
  eq(crowd.filter(q=>q.knx<0).length,s===2?0:3);
  assert(crowd.every(q=>!q.hops),'no secondary epidemic')
 }
 {
  const [a,p]=start(0,0);
  const stat=()=>[moveSpeed(p),weaponPoints(p),generalDamage(p)];
  p.motion=1;p.advancing=true;
  eq(stat(),[166,0,0]);assert(!traitPool(p).includes(13));
  a.addItem(p,item('speed'));eq(stat(),[182,0,0]);
  assert(traitPool(p).includes(13));a.addItem(p,item('runner'));
  eq(stat(),[182,2,0]);take(p,13);eq(stat(),[182,2,4]);
  p.advancing=false;eq(stat(),[182,0,0]);p.advancing=true;
  for(let i=1;i<6;i++)a.addItem(p,item('speed'));
  eq(stat(),[212,4,11]);
  take(p,7);eq(dodgeBurst(p),0);
  take(p,6,7);eq([dodgePct(p),dodgeBurst(p)],[4,4]);
  const e=dummy(a,p);p.inv=0;p.it.pillow=1;p.charges={evade:19};
  a.damage(p,12);eq(e.hp,1e5-4,'damage is only on the dodge');
  const old={...p,rushV:undefined,traits:[]};rebuildGear(old);eq(generalDamage(old),0)
 }
 {
  const [a,p]=start(2,3),e=dummy(a,p),lo=attackEdge(p,3),hi=attackEnd(p,3);
  for(let n=1;n<=4;n++){
   const v={g:3,a:0,n:11,ids:[],side:1,from:lo,nSwing:n};
   for(let j=0;j<40;j++)a.kataContact(p,v,lo+(hi-lo)*(j+1)/40);
   eq(v.ids.length,1);eq(e.fire>0,n>=3);eq(e.stasis,0);eq(a.blasts.length,0)
  }
  p.ws.push(weapon(1));rebuildGear(p);
  hit(a,p,e,3);hit(a,p,e,1);eq(e.stasis,.45);eq(a.blasts.length,1);
  const chief=dummy(a,p,74);chief.chief=true;a.t=2.1;
  hit(a,p,chief,1);hit(a,p,chief,3);eq(chief.stasis,0);
  eq(a.blasts.length,2)
 }
 for(const g of sumoArms){
  const [a,p]=start(2,g);
  eq([dodgePct(p),pace(p)],[0,0]);
  assert(a.pool(p).every(i=>!mobilityGear.has(items[i][0])));
  assert([...sumoGear].every(k=>claimable(p,item(k))));
  const allowed=traitPool(p);eq(allowed.length,18);
  for(const source of ['field','rift','captain']){
   let row=[];
   for(let j=0;j<4;j++){
    row=a.rollRewards(p,source,row);eq(row.length,3);
    assert(row.every(v=>v.item!=null?claimable(p,v.item):allowed.includes(v.trait)));
    assert(row.some(v=>[0,1,2,8,20].includes(v.trait)));
    if(source==='rift')assert(row.every(v=>v.tier>=3))
   }
  }
 }
 {
  const [a,p]=start(2,3);take(p,0,1,2);
  const keep=JSON.stringify(p.traits);
  a.reel={id:7,source:'field',free:1,options:[{item:4,tier:0},{trait:1,tier:3},{item:item('rice'),tier:0}]};
  a.refreshRewards(p);assert(a.reel.options[0].item!==4);
  eq(a.reel.options.slice(1),[{trait:1,tier:3},{item:item('rice'),tier:0}]);
  eq(a.reel.free,1);eq(JSON.stringify(p.traits),keep);
  eq(maxhp(p),170);eq(flatGuard(p),1);eq(recovery(p),170/195);
  a.addItem(p,item('rice'));eq(flatGuard(p),2);
  eq(traitPower(p,'mass'),184/45);eq(recovery(p),184/195);
  eq(a.pool(p).includes(4),false)
 }
 console.log(checks+' ordered pairs, '+on+' reactions, '+plans+' plans, four cold links, classes & saved offers OK')
}
new Function('Math','assert',code+'\n;('+check.toString()+')()')(rng,assert);
