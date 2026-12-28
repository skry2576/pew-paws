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
let a,b;
a=create(true,x=>b.receiveWifi(x.slice(7)));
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
console.log('App message simulation OK: join, sync, controls, summon, pause, shop, next wave and new items.');
