'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
const render=read('wear');
const {hero,Game,items,training,heroes,mutations,kitPlan,actionCount,aidStart,trialStart,validGift,wearIndex,talentMax,fitsClass,garment,rodTip,bodyParts}=new Function(
 read('data')+'\n'+read('game')+'\n'+render.slice(render.indexOf('const headHeights='),render.indexOf('function weaveColors('))+
 '\nreturn {hero,Game,items,training,heroes,mutations,kitPlan,actionCount,aidStart,trialStart,validGift,wearIndex,talentMax,fitsClass,garment,rodTip,bodyParts}')();
const all=items.map((_,i)=>i).filter(validGift),full=mutations.map((_,i)=>i);
const badges=training.map((_,j)=>items.length+j);
const gear=p=>kitPlan(p).copies.map(q=>q.id);
const sorted=ids=>[...ids].sort((a,b)=>a-b);
const check=(p,plan)=>{
 const {weave,s,parts,copies,width,top,shape}=plan;
 assert(Number.isFinite(width+top)&&width>0&&top>0);
 const coords=new Set();
 for(const {x,y,id} of weave){
  assert(y-s*.5>=-40&&y+s*.5<=25&&Math.abs(x)+s*.5<=width);
  const key=x+','+y;
  assert(!coords.has(key),'shared scales');coords.add(key)
 }
 for(const {id,order,name} of copies){
  assert(bodyParts.includes(name));
  assert.equal(garment(p.h,id),name);
  assert.equal(parts[name][order].id,id);
  const f=items[id]?.[7]?.form;
  if(f==='boots'||f==='staff'||f==='glove')assert.equal(name,f==='boots'?'boot':f);
  if(name==='staff'){
   const {x,y}=rodTip(p,shape,order);
   assert(Math.abs(x)>shape.back&&Math.abs(x)<width&&y<-shape.eyes&&y>-top)
  }
 }
};
let sets=0,total=0;
for(let h=0;h<heroes.length;h++){
 const cfg={h,g:0,mount:0,mode:0,world:0},g=h===1?new Game(cfg,[cfg]):Game.solo({...cfg,mode:1}),p=g.ps[0];
 const ids=all.filter(i=>i<trialStart&&fitsClass(h,i)&&(p.trio||i<aidStart));assert.equal(ids.length,h===1?215:h===4?243:231);
 const expected=[],talents=[0,1,2].map(j=>actionCount+h*3+j);
 for(const id of ids){
  const [key,,,,cap]=items[id];
  for(let n=0;n<cap;n++){
   g.addItem(p,id);expected.push(id);
   assert.equal(kitPlan(p),kitPlan(p));
   assert.deepEqual(sorted(gear(p)),sorted(expected));
   if(n)assert.equal(p.it[key],n+1);
   if(expected.length<=50||expected.length%20===0)check(p,kitPlan(p))
  }
 }
 assert.equal(expected.length,h===1?504:h===4?532:520);
 p.spare=3;
 g.action(0,'points');
 for(let j=0;j<3;j++){g.action(0,'talent',j);expected.push(talents[j])}
 for(const id of badges){p.grades[id]=0;g.train(p,id);expected.push(id)}
 assert.equal(new Set(wearIndex(p).flat()).size,ids.length+badges.length+talents.length);
 assert.equal(gear(p).length,expected.length);
 total=expected.length;
 for(let v=0;v<6;v++){
  p.skin=v;
  for(const m of [[],full,[0,5,6,10,11],[2,4,8]]){
   p.mutations=[...m];const first=kitPlan(p);
   p.mutations.reverse();
   assert.equal(first,kitPlan(p));assert.deepEqual(sorted(gear(p)),sorted(expected));
   check(p,first);
   for(let t of [0,4,90,1e4]){g.t=t;assert.equal(first,kitPlan(p))}
   sets++
  }
 }
 // A consumed item must disappear even if it remains in pickup history.
 const heart=items.findIndex(([key])=>key==='heart');
 p.it.heart=0;p.wearVersion++;
 assert(!gear(p).includes(heart));assert.equal(gear(p).length,total-1)
}
for(const h of [0,2,3,4]){
 const g=Game.solo({mode:0,h,g:0,mount:0,world:0}),p=g.ps[0],ids=[];
 for(const i of g.pool(p).filter(i=>i>=trialStart)){
  for(let n=0;n<items[i][4];n++){g.addItem(p,i);ids.push(i)}
 }
 assert.deepEqual(sorted(gear(p)),ids);
 for(const id of ids)assert(bodyParts.includes(garment(h,id)));
 check(p,kitPlan(p))
}
console.log(sets+' equipment sets, '+total+' simultaneous item copies, training and talents. Order, layout and removal OK.');
