const fs=require('node:fs'),assert=require('node:assert/strict');process.chdir(__dirname);
const {Game,hero,items,weapon}=new Function(fs.readFileSync('../game/data.js','utf8')+'\n'+fs.readFileSync('../game/game.js','utf8')+'\nreturn {Game,hero,items,weapon}')()
let seed=245499;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
const cfg={h:0,g:0,mode:0,world:0,mount:0},dt=1/60;
let g=new Game(cfg,[cfg]);let p=g.ps[0];let e=g.en[0];p.hp=500;
for(let i=0;i<120;i++){let d=Math.hypot(e.x-p.x,e.y-p.y);g.updateEnemy(e,dt);assert(Math.hypot(e.x-p.x,e.y-p.y)<d)}
g.phase='shop';p.coins=800;p.shop=[{g:0,r:0,cost:10}];g.action(0,'buy',0);g.action(0,'merge',0);assert.equal(p.ws[0].r,1);
for(let i=0;i<6;i++)g.action(0,'slot');assert.equal(p.slots,8);
g.phase='play';p.hp=0;g.step(dt,[{}]);assert.equal(g.phase,'lost');
console.log('Pursuit, KO, merge, slots OK')
for(let mode=0;mode<3;mode++){
 let q={...cfg,mode};g=new Game(q,[q]);for(let i=1;i<=(mode===0?20:mode===1?40:115);i++){
  assert.equal(g.wave,i);assert.equal(g.world,mode?Math.floor((i-1)/10)%4:0);
  if(mode===2){
   const gate=g.route.portal||((g.t=g.route.next),g.openGate(),g.route.portal);
   p=g.ps[0];p.x=gate.x;p.y=gate.y;g.updateField(dt);
   g.hurt(p,g.en.find(e=>e.id===gate.guard),1e12);
   g.en=g.en.filter(e=>e.hp>0);g.action(0,'portal');assert.equal(g.phase,'shop');
   g.action(0,'ready');continue
  }
  g.time=g.dur;g.step(dt,[{}]);
  if(i%5===0){assert(g.en.some(e=>e.boss));g.en=[];g.step(dt,[{}])}
  for(let j=0;j<240&&g.collection;j++)g.step(dt,[{}]);
  if(i===g.max){assert.equal(g.phase,'won');if(mode===1){g.action(0,'extend');assert.equal(g.mode,2)}}
  else {assert.equal(g.phase,'shop');g.action(0,'ready')}
 }
}
console.log('Campaign, journey, endless to 115, boss gates OK')
for(let h=0;h<5;h++)for(let gi=0;gi<10;gi++){
 let q={...cfg,h,g:gi,mount:gi%3};g=new Game(q,[q]);p=g.ps[0];let avg=0,steps=0
 for(let i=0;i<2200;i++){
  if(g.phase==='upgrade')g.action(0,'choose',p.choices[0]);
  if(g.phase!=='play')break;
  if(i===30)g.skill(p);g.step(dt,[{}]);
  avg+=g.en.filter(e=>Math.abs(e.x-p.x)<200&&Math.abs(e.y-p.y)<385).length;steps++;
 }
 if(g.phase!=='shop')console.log('stationary',h,gi,g.phase);assert(Number.isFinite(p.hp));
 if(h===0)console.log('gun',gi,'kills',p.kills,'avg onscreen',(avg/steps).toFixed(2),'hp',p.hp,'level',p.lv);
}
console.log('All 50 hero/weapon combinations OK')
for(let h=0;h<5;h++){
 const q={...cfg,h,mount:h%3,world:h%4,mode:2};g=new Game(q,[q]);p=g.ps[0];p.ws=Array.from({length:8},(_,i)=>weapon(i,2));
 for(let j=0;j<items.length;j++)g.addItem(p,j);
 g.wave=29;g.startWave();for(let i=0;i<1300;i++){
  if(g.phase==='upgrade')g.action(0,'choose',p.choices[0]);
  if(i%100===0)g.skill(p);
  g.step(dt,[{x:Math.sin(i/45),y:Math.cos(i/45)}]);
 }
 assert(p.hp>0&&p.kills>0)
}
console.log('Full builds and four worlds OK')
