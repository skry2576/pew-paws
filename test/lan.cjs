const assert=require('node:assert/strict'),fs=require('node:fs');
process.env.PORT='18356';
require('../game/server.cjs');
let url='http://127.0.0.1:18356/';
async function api(k,p){
 let r=await fetch(url+'room/'+k,{method:'POST',headers:{'Content-Type':'application/json',Origin:url.slice(0,-1)},body:JSON.stringify(p)});
 assert.equal(r.status,200,k);return await r.json()
}
function wait(ms){return new Promise(r=>setTimeout(r,ms))}
(async()=>{
 let c={h:4,g:9,mode:2,world:3,mount:1,rules:4,difficulty:2,looks:[2,1,4,0,4]};
 const html=await (await fetch(url)).text();assert(html.includes('Pew Paws')&&html.length>4000000)
 let a=await api('host',{cfg:c}),b=await api('join',{cfg:{...c,h:3,rules:1,difficulty:0},code:a.code});
 let snapshot=await api('step',{...a,joy:{x:-1},actions:[['skill',0]],seq:1});
 await wait(300);
 let s=(await api('step',{...b,joy:{x:1},actions:[['skill',0]],seq:1})).state;
 assert.equal(s.difficulty,2);assert.equal(s.rules,4);assert.equal(s.ps[0].skin,4);assert(s.en.length>=28);assert(s.lab&&!s.lab.open);
 assert.equal(s.pets.length,4);assert(s.ps[0].x<320);assert.equal(s.ps[0].h,4);assert.equal(s.ps[1].h,3)
 await wait(125);let paused=(await api('step',{...a,actions:[['pause',0]],seq:2})).state;
 assert(paused.ps[1].x>375);assert.equal(paused.phase,'pause')
 let g=(await api('step',{...b,actions:[['resume',0]],seq:2})).state;
 assert.equal(g.phase,'play');assert.equal(g.world,3);assert.equal(g.mode,2);
 await api('leave',a);assert((await api('step',b)).closed);
 console.log('Two clients OK. Host/join/movement/skills/shared pause/exit.');process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
