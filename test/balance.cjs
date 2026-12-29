'use strict';
// Run against the actual shop, combat and pickup code with no browser or save.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=k=>fs.readFileSync(path.join(__dirname,'..','game',k+'.js'),'utf8');
let seed=790374,lock;
const math=Object.assign(Object.create(Math),{random:()=>lock??((seed=seed*16807%2147483647)/2147483647)});
const {Game,Rule,hero,weapon,arsenal,mastered,maxRank,items,levelHealth,critScale,attackPower,hitBonus,hitPoints,rebuildGear,fitsClass}=
 new Function('Math',read('data')+'\n'+read('game')+'\nreturn {Game,Rule,hero,weapon,arsenal,mastered,maxRank,items,levelHealth,critScale,attackPower,hitBonus,hitPoints,rebuildGear,fitsClass}')(math);
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
const item=k=>items.findIndex(a=>a[0]===k);
function setup(h=2,duo=false,rules=0){
 const cfg={h,g:0,mount:0,mode:2,difficulty:1,world:0,rules};
 const g=new Game(cfg,duo?[cfg,cfg]:[cfg]);
 g.en=[];g.phase='shop';
 for(const p of g.ps)p.coins=10000;
 return [g,...g.ps]
}
// Neither the first weapon nor any other ID is guaranteed. Test every class,
// opening, ordinary reroll and the independent stock of a co-op partner.
let empty=0,rounds=0;
for(let h=0;h<5;h++){
 const [g,p,q]=setup(h,true);
 for(let n=0;n<100;n++){g.offers(p);assert(p.shop.every(o=>o.g===undefined||o.g<10))}
 p.path.fill(4);q.path.fill(4);
 const freq=arsenal(h).map(()=>0);
 for(let i=0;i<6000;i++){
  g.wave=1+i%21;
  g.offers(p);const guns=p.shop.filter(o=>o.g!==undefined);
  assert.equal(p.shop.length,7);
  assert.equal(new Set(guns.map(o=>o.g)).size,guns.length);
  for(const o of guns){
   assert(arsenal(h)[o.g]);freq[o.g]++;
   assert(g.wave>1||o.r===0)
  }
  const ids=p.shop.filter(o=>o.key!==undefined).map(o=>o.key);
  assert.equal(new Set(ids).size,ids.length);
  rounds++;if(!guns.length)empty++
 }
 const mean=freq.reduce((s,x)=>s+x)/freq.length;
 for(const n of freq)assert(n>mean*.7&&n<mean*1.3);
 for(let id=0;id<freq.length;id++){
  p.slots=3;p.ws=[weapon(id,maxRank-1),weapon((id+1)%freq.length),weapon(id,maxRank-1)];
  p.shop=[{g:id,r:0,cost:16},{key:0,cost:18}];
  g.action(0,'merge',2);assert(mastered(p,id));assert.equal(p.shop[0],null);assert.equal(p.shop[1].cost,18);
  for(let j=0;j<8;j++){
   p.coins=10000;p.roll=0;
   g.action(0,'roll',0);assert(!p.shop.some(o=>o?.g===id))
  }
  const cash=p.coins;
  p.shop=[{g:id,r:0,cost:5}];g.action(0,'buy',0);
  assert.equal(p.coins,cash);assert.equal(p.ws.length,2);
  // Make the every-slot weapon roll deterministic, including rank and ID.
  g.wave=1;lock=(id+.01)/freq.length;
  const pick=()=>{let n=0;math.random=()=>++n%3===0?lock:0};
  pick();g.offers(q);assert.equal(q.shop[0].g,id);
  g.action(0,'sell',p.ws.findIndex(w=>w.g===id));assert(!mastered(p,id));
  pick();g.offers(p);assert.equal(p.shop[0].g,id);assert.equal(p.shop[0].r,0);
  g.action(0,'buy',0);assert(p.ws.some(w=>w.g===id&&w.r===0));
  lock=undefined;math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 }
 p.ws=[weapon(0,maxRank-1),weapon(1)];p.slots=2;
 p.shop=[{g:0,r:maxRank-1,cost:3},{g:0,r:2,cost:5}];
 g.action(0,'buy',0);assert(mastered(p,0));assert.deepEqual(p.shop,[null,null]);
 p.ws=[weapon(0,maxRank-1)];g.addItem(p,item('press'));g.rewardWave(p);
 assert(mastered(p,0));assert(!p.shop.some(o=>o?.g===0));
 const [rare,t]=setup(h,false,Rule.sacrifice);
 t.ws=[weapon(0,maxRank)];
 for(let k=0;k<50;k++){rare.offers(t);assert(t.shop.every(o=>o.g!==undefined&&o.g!==0))}
}
assert(empty>rounds*.07&&empty<rounds*.13);
console.log('Random stock, fusion, press, sale, rerolls and co-op OK. No weapons in '+empty+'/'+rounds+' ordinary shops.');
// The same percentage bonus cannot multiply several conditional bonuses.
{
 const [g,p,q]=setup(0,true);
 for(const k of ['pepper','cannon','quartz','pawprint','fin','match','lure'])g.addItem(p,item(k));
 const e=g.spawn(0,168,2);e.hp=e.max=100000;e.mark=1;e.ice=1;
 near(hitBonus(p,e,false,'fire'),1);near(hitPoints(p,e,false,'fire'),1+2+3+2+2+3);
 near(hitBonus(q,e,false,'fire'),1);near(hitPoints(q,e,false,'fire'),2);
 for(const a of [p,q])for(const k of ['abyss','ember'])g.addItem(a,item(k));
 e.kind=0;e.mark=0;e.ice=0;
 for(let i=0;i<16;i++)g.hurt(p,e,0,true);
 near(e.hp,97000);
 g.hurt(q,e,0,true);near(e.hp,97000*.97);
 g.t=.499;g.hurt(p,e,0,true);near(e.hp,97000*.97);
 g.t=.5;g.hurt(p,e,0,true);near(e.hp,97000*.97*.97);
 const other=g.spawn(0,120,4);other.hp=other.max=1e6;
 for(let i=0;i<12;i++)g.hurt(p,other,0,true);
 near(other.hp,997000);
 g.addItem(p,item('bellows'));g.ignite(p,other,0);
 for(let j=0;j<30;j++){g.updateEnemy(other,1/60);g.t+=1/60}
 // Bellows, finisher, elemental, mark and the marked-elite pair are flat.
 near(other.hp,997000*.9985-2-2-1-2-3)
}
{
 const [g,p,q]=setup(2,true);
 near(levelHealth(0),1);near(levelHealth(4),1.48);near(levelHealth(10),2.2);
 for(let j=1;j<1001;j++)assert(levelHealth(j)>levelHealth(j-1));
 const first=g.spawn(0,100,0);const hp=first.hp;
 p.lv=21;q.lv=1;
 const next=g.spawn(0,100,0);near(next.hp,hp*2.2);near(first.hp,hp);
 p.lv=q.lv=11;near(g.spawn(0,100,0).hp,next.hp);
 for(let i=0;i<10;i++)assert(attackPower(p,weapon(i))<hp)
}
// Each unordered pair at its first rank must give finite, bounded
// stats. Neither an ordinary pair nor an elemental pair can explode in power.
let checked=0;
for(let h=0;h<5;h++){
 const p=hero({h,g:0,mount:0},0),target={x:p.x+60,y:p.y,hp:80,max:80,ice:1,mark:1,kind:2};
 p.planted=1;
 const test=()=>{rebuildGear(p);return attackPower(p,p.ws[0])*hitBonus(p,target,true,'shock')*critScale(p,true)+hitPoints(p,target,true,'shock')};
 const base=test();
 for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
  const a=items[i][0],b=items[j][0];
  if(a==='heal'||b==='heal'||!fitsClass(h,i)||!fitsClass(h,j))continue;
  p.it[a]=1;p.it[b]=1;
  const value=test();assert(value>0&&value<base*2.1,[h,a,b,value/base].join(' '));
  p.it[a]=0;p.it[b]=0;checked++
 }
}
assert.equal(checked,5*178*177/2);
console.log('Level health, normal strikes, per-target HP effects and '+checked+' first-rank combinations OK.');
