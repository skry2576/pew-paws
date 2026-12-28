// The stock follows the pose. Check that the shot still passes through the
// selected enemy for every hero and angle, including forward and rear poses.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
const {Game,guns,grip}=new Function(read('data')+'\n'+read('game')+'\nreturn {Game,guns,grip}')();
const dt=1/60;
let total=0;
for(let h=0;h<5;h++)for(let g=0;g<10;g++)for(let mount=0;mount<3;mount++){
 for(const special of h===1?[0,.125]:[0])for(const r of [20,55,125])for(let j=0;j<16;j++){
  const cfg={h,g,mount,mode:0,world:0},game=new Game(cfg,[cfg]),p=game.ps[0];
  p.motion=.8;p.walk=j/2;
  if(special){
   const ground=grip(p,0,0);p.special=special;
   assert(Math.abs(ground.y-grip(p,0,0).y-22)<.001)
  }
  game.en=[];const e=game.spawn(j*Math.PI/8,r,0);e.speed=0;
  for(let i=0;i<22&&!game.shots.length;i++)game.shoot(p,p.ws[0],0,dt);
  assert.equal(game.shots.length,guns[g][3]);const o=grip(p,0,0),fx=game.fx.find(f=>f.k==='fire');
  assert(Math.abs(Math.hypot(o.x-fx.x,o.y-fx.y)-(g===3?21:17))<.001);
  for(let i=0;i<85&&e.hp===e.max;i++)game.bullets(dt);
  assert(e.hp<e.max,JSON.stringify({h,g,mount,r,j,special}));
  total++
 }
}
console.log(total,'aim cases OK');
