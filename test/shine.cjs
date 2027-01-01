'use strict';
// This test inspects the renderer's draw commands. No browser, saves or network.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=k=>fs.readFileSync(path.join(__dirname,'..','game',k+'.js'),'utf8');
const document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){},drawImage(){}})})};
const source=read('data')+'\n'+read('game')+'\n'+read('art')+'\n'+read('particles')+'\n'+
 read('wear').slice(read('wear').indexOf('const LootShine='))+'\n'+read('display').split('cfg.video=videoPrefs(')[0];
const math=Object.create(Math);
const {Game,ArenaShine:fx,LootShine:loot,videoPresets}=new Function('Math','document',source+
 '\nreturn {Game,ArenaShine,LootShine,videoPresets}')(math,document);
const g=Game.solo({mode:0,h:0,g:0,world:0,difficulty:1,mount:0,view:{w:390,h:844}});
const p=g.ps[0],e=g.spawn(0,120,3,false,p);e.shoot=.1;e.reload=1;
const draws=[],stack=[];
function record(...parts){assert(parts.every(Number.isFinite));draws.push(parts)}
const c={globalAlpha:1,ppView:videoPresets[2][1],fillRect:record,drawImage:(_, ...a)=>record(...a),
 save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},beginPath(){},ellipse(){},fill(){}};
math.random=()=>{throw Error('rendering consumed combat randomness')};
const paint=fn=>{
 draws.length=0;fn();assert.equal(c.globalAlpha,1);assert.equal(stack.length,0);return draws.slice()
};
const cue=()=>paint(()=>fx.charge(c,e,g));
g.d=5;assert.equal(cue().length,0);
g.d=6;assert(cue().length>0);
e.stasis=1;assert.equal(cue().length,0);e.stasis=0;
e.x=p.x+300;assert.equal(cue().length,0);e.x=p.x+120;
const impact={x:14,y:17,c:'#fffebb',r:15,b:1,id:39};
const shot={x:22,y:7,dx:45,dy:-90};
const before=JSON.stringify(g);
for(const [,preset] of videoPresets){
 c.ppView=preset;
 const one=()=>paint(()=>{
  for(let w=0;w<4;w++)fx.drift(c,w,1.3,0,0,260,480);
  fx.strike(c,impact,.09);fx.shatter(c,impact,.14,true);fx.hostile(c,shot,1.3,true);
  for(const gold of [1,0])for(const pull of [true,false]){
   const l=Object.freeze({x:131,y:44,g:gold,pull,age:.14});loot.draw(c,g,l,true,0)
  }
 });
 assert.deepEqual(one(),one())
}
c.ppView={...videoPresets[2][1],transparency:100,particles:0};
assert.equal(paint(()=>fx.shatter(c,impact,.14,true)).length,0);
assert.equal(paint(()=>fx.hostile(c,shot,1.3,true)).length,1);
assert.equal(paint(()=>loot.draw(c,g,{x:6,y:1,g:1,age:1},true,0)).length,1);
assert.equal(JSON.stringify(g),before);
console.log('Shine OK: charge gates, 4 worlds, 3 presets, visible shots & loot, deterministic, no state writes.');
