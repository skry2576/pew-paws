const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'../game/'+f+'.js'),'utf8');
const create=new Function('host','post',`
const location={origin:'test'},config=()=>({mode:0,mount:0,h:host?0:4,g:host?3:1,world:0});
let net={wifi:true,host,connected:true,since:0,ack:0,rev:0,pending:[],remote:{}},game=null,lastPhase='',acc=0;
const input=()=>({x:.7,y:0}),syncUI=()=>{};
${read('data')}
${read('game')}
${read('mobile')}
channel={postMessage:post};
return {join(){tell('packet '+JSON.stringify({config:config()}))},receiveWifi,sendWifi,wifiAction,game:()=>game,net,
 step(){game.step(1/60,[{},net.remote])}};
`);
let a,b,bytes=0;
a=create(true,x=>{bytes=Buffer.byteLength(x)-7;b.receiveWifi(x.slice(7))});
b=create(false,x=>a.receiveWifi(x.slice(7)));
b.join();
b.wifiAction('skill',0);
for(let i=0;i<120;i++){a.step();if(i%3===0)a.sendWifi()}
assert.equal(b.game().ps[1].h,4);
assert.equal(b.game().pets.length,3);assert(b.game().ps[1].x>390);
assert(Math.abs(a.game().t-b.game().t)<.05);
b.wifiAction('pause',0);a.sendWifi();assert.equal(b.game().phase,'pause');
a.wifiAction('resume',0);a.sendWifi();assert.equal(b.game().phase,'play');
a.game().phase='shop';a.game().ps.forEach(p=>{a.game().offers(p);p.coins=100});a.sendWifi();
b.wifiAction('buy',0);a.sendWifi();assert.equal(b.game().ps[1].ws.length,2);
b.wifiAction('ready',0);a.wifiAction('ready',0);a.sendWifi();assert.equal(b.game().wave,2);
a.game().phase='upgrade';a.game().after='play';
const guest=a.game().ps[1];guest.spare=1;guest.choices=[49];
a.sendWifi();b.wifiAction('choose',49);a.sendWifi();
assert.equal(b.game().ps[1].it.voucher,1);assert.equal(b.game().phase,'play');
guest.it.sludge=1;
for(let i=0;i<5;i++)a.game().hurt(guest,a.game().spawn(0,100,0),500,false);
a.sendWifi();assert.equal(b.game().pools.length,1);
assert(!Object.hasOwn(b.game(),'echoes'));
const world=a.game();
world.phase='upgrade';guest.lv=25;guest.spare=1;guest.coins=100;world.choose(guest);a.sendWifi();
assert.equal(b.game().ps[1].choices.length,5);
b.wifiAction('reroll',0);a.sendWifi();
const choice=b.game().ps[1].choices[0];
assert(choice>=120&&choice<136);
assert.equal(guest.coins,95);assert.equal(guest.grades[choice],3);
b.wifiAction('choose',136);assert.equal(guest.spare,1);
b.wifiAction('choose',choice);a.sendWifi();
assert.equal(b.game().phase,'play');assert.equal(Object.keys(b.game().ps[1].up).length,1);
for(const n of [70,71,100,115,116])world.addItem(guest,n);
world.startWave();guest.motion=1;world.equipment(guest,1.4);
assert.equal(world.traps[0].k,0);
world.en[0].mark=4;
while(world.en.length<384)world.spawn(.1*world.en.length,350,world.en.length%4);
for(let j=0;j<4;j++)world.spawn(j,340,4);
for(let j=0;j<380;j++)world.launch(guest,guest,j,3,1,false);
for(let j=0;j<165;j++)world.effect('hit',guest.x,guest.y,'#ff6bba',100);
for(let j=0;j<850;j++)world.loot.push({x:752.345,y:123.789,v:1,g:1,age:5.543,pull:false});
a.sendWifi();assert(bytes<280000);assert.equal(b.game().en.length,388);
assert.equal(b.game().en[0].mark,1);assert(!Object.hasOwn(b.game().en[0],'tick'));
assert.deepEqual(b.game().traps.map(t=>t.k),[0,1]);
assert.deepEqual(b.game().pets.map(z=>z.k),[2,3,4]);
const wrong=structuredClone(b.game());wrong.ps[1].choices=[136];
assert.throws(()=>b.receiveWifi(JSON.stringify({state:wrong})));
console.log('Co-op OK. Join, movement, summons, shop, rerolls, stats, 388 enemies and 380 shots in '+bytes+' bytes.');
