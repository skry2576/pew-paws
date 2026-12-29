'use strict';
// Measure real hits from a seeded game. All choices use normal inputs,
// shops and drops. Each branch gets the same shop, health and RNG.
const path=require('node:path'),fs=require('node:fs');
const [policy='regular',roster='01234',arms='0123456789',loops='1',last='5',branches='1',diff='1',world='0',seed='0',mode='0']=process.argv.slice(2);
const base=path.join(__dirname,'..');
const {Game,cast,branch,improve,startSeed,maxhp}=require(path.resolve(base,'test/pilot.cjs'));
const {items,training,slotsCost,mutationCost}=new Function(fs.readFileSync(path.join(base,'game/data.js'),'utf8')+'\nreturn {items,training,slotsCost,mutationCost}')();
const want='power pepper crit rate ram spring mech force anchor fan quartz pawprint multi shock star cannon fin echo frost rage amplify fire venom mint shelling press crown mirrorbot gyro abyss ember clock blast'.split(' ');
function offense(g,p){
 const act=(a,k=0)=>g.action(p.id,a,k);
 if(p.spare&&p.hp>0){
  act('points');
  for(let i=0;p.spare&&i<70;i++){
   const priority=p.h===2?['melee','dmg','haste','crit','ranged']:p.h===3?['mech','dmg','haste','crit','ranged']:['dmg','ranged','crit','haste','elem'];
   const score=id=>{
    if(id<items.length)return want.includes(items[id][0])?10:1;
    const k=priority.indexOf(training[id-items.length][0]);
    return (k<0?2:9-k)+p.grades[id]*2
   };
   if(p.h===3&&p.talents[1]<2)act('talent',1);
   else if(p.h===2&&p.talents[1]<2)act('talent',1);
   else if(p.h===0&&!p.talents[1])act('talent',1);
   else act('choose',[...p.choices].sort((a,b)=>score(b)-score(a))[0]);
  }
 }
 if(g.lab?.open&&p.labMenu.length&&p.coins>=mutationCost(p))act('mutate',[7,1,3,9,5,4,0].find(k=>p.labMenu.includes(k))??p.labMenu[0]);
 for(let r=0;r<4;r++){
  for(let i=p.ws.length-1;i>=0;i--)act('merge',i);
  for(const [i,o] of p.shop.entries())if(o&&o.g!==undefined&&p.ws.some(w=>w.g===o.g&&w.r===o.r))act('buy',i);
  for(let i=p.ws.length-1;i>=0;i--)act('merge',i);
  for(const [i,o] of p.shop.entries())if(o&&o.key!==undefined&&want.includes(items[o.key][0]))act('buy',i);
  for(const [i,o] of p.shop.entries())if(o&&o.g!==undefined&&o.cost<=p.coins){
   if(p.ws.length===p.slots&&p.coins>=slotsCost(p)+o.cost)act('slot');
   act('buy',i)
  }
  if(p.coins<32||r===3)break;
  act('roll')
 }
}
let rec;
const hit=Game.prototype.hurt;
Game.prototype.hurt=function(p,e,n,crit,...more){
 const full=e?.hp>0&&e.hp===e.max;
 const value=hit.call(this,p,e,n,crit,...more);
 if(full&&e.hp<e.max&&!e.boss){
  const grp=e.kind===2||e.elite||e.chief?2:e.kind===1?1:0;
  rec.hit[grp]++;if(e.hp<=0){rec.one[grp]++;if(!crit)rec.plain[grp]++}
 }
 return value
};
function dodge(g,p){
 const z=g.shells.find(s=>s.t>0&&s.t<.58);
 if(z){
  const u=z.x-z.ox,v=z.y-z.oy;
  if(Math.abs((p.x-z.x)*v-(p.y-z.y)*u)<Math.hypot(u,v)*(z.hot?z.r+10:27))return {x:v,y:-u}
 }
 const s=g.shots.find(s=>s.enemy&&s.t>0&&Math.hypot(p.x-s.x,p.y-s.y)<60);
 if(s)return {x:s.dy,y:-s.dx};
 for(const e of g.en)if(e.target&&Math.hypot(p.x-e.target.x,p.y-e.target.y)<e.target.r+10)return {x:1,y:0};
 return {}
}
const results=[];
function play(g,arm,id,frame,style='run',after=0){
 const p=g.ps[0];
 while(g.wave<=+last&&g.phase==='play'){
  rec={h:p.h,arm,id,style,after,w:g.wave,lv:p.lv,hp:Math.round(p.hp),max:maxhp(p),weapons:p.ws.map(w=>w.g+'.'+w.r),it:Object.keys(p.it).filter(k=>p.it[k]).map(k=>k+(p.it[k]===1?'':p.it[k])),up:{...p.up},tal:[...p.talents],mut:[...p.mutations],hit:[0,0,0],one:[0,0,0],plain:[0,0,0]};
  let count=0,taken=0,near=0,boss=0,peak=0,move=0;
  const start=p.kills;
  while(g.phase==='play'&&count++<180*60){
   const a=++frame*.018+(id*10+arm)*1.45;
   const input=style==='run'?{x:Math.cos(a),y:Math.sin(a)}:style==='dodge'?dodge(g,p):{};
   if(style==='run')cast(g,p);
   const old=p.hp;
   g.step(1/60,[input]);
   if(p.hp<old)taken+=old-p.hp;
   if(input.x||input.y)move++;
   if(g.en.some(e=>e.boss))boss++;
   if(g.en.some(e=>(p.x-e.x)**2+(p.y-e.y)**2<48*48))near++;
   peak=Math.max(peak,g.en.length)
  }
  Object.assign(rec,{kills:p.kills-start,lvEnd:p.lv,pass:g.phase!=='lost'&&g.phase!=='play',sec:+g.time.toFixed(1),took:Math.round(taken),near:Math.round(100*near/count),walk:Math.round(100*move/count),boss:+(boss/60).toFixed(1),peak});
  results.push(rec);
  if(g.phase!=='shop'||g.wave>=+last)break;
  if(policy==='offense')offense(g,p);else improve(g,p,policy==='tank');
  const done=g.wave;
  g.action(p.id,'ready');
  if(style==='run'&&branches.split(',').includes(''+done)){
   for(const m of ['idle','dodge'])branch(g,copy=>play(copy,arm,id,frame,m,done))
  }
 }
}
for(const h of [...roster].map(Number))for(const arm of [...arms].map(Number))for(let i=0;i<+loops;i++){
 const id=i+(+seed);
 startSeed(h,arm,id);
 const cfg={h,g:arm,mode:+mode,world:+world,mount:h===2?(policy==='tank'?1:(arm+id)%3):0,difficulty:+diff};
 play(new Game(cfg,[cfg]),arm,id,0)
}
console.log('Rows are separate trials. The ratio is first-hit kills / fresh ordinary targets, including gunners, excluding bosses, runners and heavies.');
for(const after of [0,...branches.split(',').map(Number)]){
 for(const style of after?['idle','dodge']:['run']){
  for(let wave=after+1;wave<=Number(last);wave++){
   const a=results.filter(r=>r.style===style&&r.after===after&&r.w===wave);if(!a.length)break;
   const count=f=>a.reduce((n,r)=>n+f(r),0);
   const kills=count(r=>r.one[0]),hit=count(r=>r.hit[0]);
   console.log('after',after,style,'wave',wave,'pass',count(r=>+r.pass)+'/'+a.length,'one hit',kills+'/'+hit,Math.round(kills*100/Math.max(1,hit))+'%')
  }
 }
}
