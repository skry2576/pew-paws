const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'../game/'+f+'.js'),'utf8');
const create=new Function('host','post','options',`
const location={origin:'test'},config=()=>({mode:0,mount:0,h:host?0:4,g:host?3:1,world:0,...options});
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
a.game().phase='shop';a.game().ps.forEach(p=>{a.game().offers(p);p.shop[0]={g:0,r:0,cost:23};p.coins=100});a.sendWifi();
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
assert(choice>=275&&choice<291);
assert.equal(guest.coins,95);assert.equal(guest.grades[choice],3);
b.wifiAction('choose',291);assert.equal(guest.spare,1);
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
const wrong=structuredClone(b.game());wrong.ps[1].choices=[291];
assert.throws(()=>b.receiveWifi(JSON.stringify({state:wrong})));
console.log('Co-op OK. Join, movement, summons, shop, rerolls, stats, 388 enemies and 380 shots in '+bytes+' bytes.');
// A second room uses the new actions across the actual in-memory Wi-Fi bridge.
{
 const profile=make=>create(make[0],make[1],{rules:make[0]?7:8,difficulty:make[0]?3:0,looks:make[0]?[2,0,1,0,3]:[1,0,3,0,4]});
 let h,j;
 h=profile([true,x=>j.receiveWifi(x.slice(7))]);j=profile([false,x=>h.receiveWifi(x.slice(7))]);j.join();
 const g=h.game(),[first,second]=g.ps;h.sendWifi();
 assert.equal(g.difficulty,3);assert.equal(j.game().difficulty,3);
 assert.equal(g.rules,7);assert.equal(j.game().rules,7);assert.equal(g.en.length,56);
 assert.equal(first.skin,2);assert.equal(second.skin,4);assert.equal(j.game().ps[1].skin,4);
 first.spare=2;second.spare=1;h.sendWifi();j.wifiAction('points',0);h.sendWifi();
 assert.equal(j.game().learner,1);assert.equal(g.phase,'upgrade');
 h.wifiAction('later',0);assert.equal(g.phase,'upgrade');j.wifiAction('later',0);h.sendWifi();
 assert.equal(j.game().phase,'play');assert.equal(second.spare,1);
 j.wifiAction('points',0);h.sendWifi();j.wifiAction('choose',j.game().ps[1].choices[0]);
 assert.equal(g.phase,'play');assert.equal(second.spare,0);assert.equal(first.spare,2);
 second.x=g.lab.x;second.y=g.lab.y;h.step();assert(g.lab.open);
 g.take(second,{item:0});g.take(second,{boost:7});h.sendWifi();
 assert.equal(j.game().ps[1].seals[0],1);assert.equal(j.game().ps[1].boosts[7],6);
 first.mutagen=second.mutagen=4;
 g.loot.push({x:900,y:850,v:1,g:1,age:1});g.time=g.dur;h.step();h.sendWifi();
 assert.equal(j.game().collection.flying,false);
 for(let frame=0;frame<240&&g.collection;frame++){h.step();if(frame===185){h.sendWifi();assert(j.game().collection.flying)}}
 h.sendWifi();assert.equal(j.game().phase,'shop');
 const guestPick=j.game().ps[1].labMenu[0];j.wifiAction('mutate',guestPick);h.sendWifi();
 assert.deepEqual(j.game().ps[1].mutations,[guestPick]);assert.equal(first.mutations.length,0);
 j.wifiAction('mutate',second.labMenu[1]);assert.equal(second.mutations.length,1);
 h.wifiAction('mutate',first.labMenu[0]);j.wifiAction('claim',0);h.sendWifi();
 assert.equal(j.game().ps[1].it.power,1);assert.equal(second.seals[0],0);assert.equal(first.mutations.length,1);
 h.wifiAction('ready',0);j.wifiAction('ready',0);h.sendWifi();assert.equal(j.game().wave,2);
 assert.equal(j.game().ps[1].mutations[0],guestPick);assert.equal(j.game().ps[0].spare,2);
 for(const [k,v] of [['mutations',[30]],['mutations',[0,0]],['worn',[291]],['seals',[1,2]],['labMenu',[999]],['skin',7],['found',{k:1,r:0,i:275}],['mutagen',-1],['labMenu',[0,1,2,3,4,5]]]){
  const invalid=structuredClone(j.game());invalid.ps[1][k]=v;
  assert.throws(()=>j.receiveWifi(JSON.stringify({state:invalid})))
 }
 console.log('Wi-Fi rules, personal outfits, points, lab, seals, boost timers, next wave and packet bounds OK.');
}

// Each engineer controls their own talent budget and battery. Both clients
// see the same gun order, ranks, positions and remaining deployment times.
{
 let host,guest;
 host=create(true,x=>guest.receiveWifi(x.slice(7)),{h:3,g:7});
 guest=create(false,x=>host.receiveWifi(x.slice(7)),{h:3,g:3});
 guest.join();const g=host.game(),[p,q]=g.ps;
 p.spare=1;q.spare=3;host.sendWifi();
 guest.wifiAction('points',0);host.sendWifi();host.wifiAction('talent',1);
 assert.deepEqual(p.talents,[0,0,0]);assert.equal(p.spare,1);
 for(const j of [0,0,2]){guest.wifiAction('talent',j);host.sendWifi()}
 const seen=guest.game().ps[1];
 assert.equal(seen.spare,0);assert.deepEqual(seen.talents,[2,0,1]);
 assert.equal(seen.found.k,7);assert.equal(g.phase,'play');
 host.wifiAction('points',0);host.wifiAction('talent',1);host.sendWifi();
 assert.deepEqual(guest.game().ps[0].talents,[0,1,0]);
 p.ws[0].r=2;q.ws[0].r=3;
 host.wifiAction('skill',0);guest.wifiAction('skill',0);host.sendWifi();
 const fields=({owner,g,r,life})=>[owner,g,r,life];
 assert.deepEqual(guest.game().pets.map(fields),[[0,7,2,18],...Array(3).fill([1,3,3,21])]);
 for(let i=0;i<60;i++)host.step();
 host.sendWifi();assert.equal(guest.game().pets[1].life,20);
 for(const [k,v] of [['talents',[1,5,0]],['talents',[0,0]],['talents',[.5,1,0]],['wearNow',306]]){
  const bad=structuredClone(guest.game());bad.ps[1][k]=v;
  assert.throws(()=>guest.receiveWifi(JSON.stringify({state:bad})))
 }
 const bad=structuredClone(guest.game());bad.pets[1].r=7;
 assert.throws(()=>guest.receiveWifi(JSON.stringify({state:bad})));
 console.log('Two engineers. Separate point budgets and matching turret loadouts OK.');
}
{
 let host,guest;
 host=create(true,x=>guest.receiveWifi(x.slice(7)),{h:2,g:2,difficulty:0});
 guest=create(false,x=>host.receiveWifi(x.slice(7)),{h:3,g:6});
 guest.join();
 const g=host.game(),[tank,engineer]=g.ps;
 g.en=[];g.spawnCD=20;
 const e=g.spawn(0,50,0);e.x=tank.x+50;e.y=tank.y;e.hp=e.max=5000;
 for(let k=0;k<12;k++)host.step();
 host.sendWifi();const state=guest.game();
 assert.equal(state.difficulty,0);
 assert.equal(state.ps[0].ws[0].g,2);assert.equal(state.ps[1].ws[0].g,6);
 assert(state.fx.some(f=>f.k==='cut'&&f.g===2));
 assert(state.traps.some(a=>a.k===2&&a.owner===1));
 const old=structuredClone(state);
 for(const [i,gId] of [0,1,3].entries()){
  g.shots=[];const w=engineer.ws[0];w.g=gId;w.cd=0;
  g.operate(engineer,w,0,1);host.sendWifi();
  const shots=guest.game().shots;
  assert.equal(shots.length,[2,1,3][i]);
  assert(shots.every(s=>s.device===gId&&s.hits===undefined&&s.seek===undefined));
 }
 for(const f of [
  s=>{s.fx.find(o=>o.k==='cut').g=50},
  s=>{s.traps[0].r=null},
  s=>{s.shots=[{g:0,device:15,x:0,y:0}]}
 ]){
  const bad=structuredClone(old);f(bad);
  assert.throws(()=>guest.receiveWifi(JSON.stringify({state:bad})))
 }
 console.log('Mixed Wi-Fi team. Sword arcs, mines, twin nails, discs and rockets OK.')
}
// The guest should see the same danger markers as the host, including
// after the impact and at the boundary of snapshot time rounding.
{
 let host,guest;
 host=create(true,x=>guest.receiveWifi(x.slice(7)),{difficulty:2,h:2,g:5});
 guest=create(false,x=>host.receiveWifi(x.slice(7)),{difficulty:0});
 guest.join();const g=host.game();
 g.mode=2;g.wave=24;g.startWave();
 const p=g.ps[0],e=g.en[0];e.gunner=true;e.elite=true;g.bombard(e,p,true);
 g.bombard(g.en[1],g.ps[1]);g.spawn(0,180,4);
 p.heat=2.23;
 e.chief=true;e.rush=true;e.dash={a:.3,t:.4,length:130};
 host.sendWifi();const snapshot=guest.game();
 assert.equal(snapshot.difficulty,2);assert.equal(snapshot.formation,g.formation);
 assert.equal(snapshot.shells[0].x,p.x);assert.equal(snapshot.shells[0].hot,true);
 assert.equal(snapshot.shells[0].span,1.17);assert.equal(snapshot.en[0].chief,true);
 assert.equal(snapshot.shells[1].hot,false);assert.equal(snapshot.ps[0].heat,2.23);
 assert.equal(snapshot.en.at(-1).ward,3);
 assert.deepEqual(snapshot.en[0].dash,e.dash);
 for(const adjust of [
  x=>x.ps[0].heat=-.1,x=>x.ps[1].heat=3.65,x=>x.en[1].ward=1,x=>x.en.at(-1).ward=4,
  x=>x.shells[0].beam=true,x=>x.shells[1].beam=1,
  x=>x.difficulty=4,x=>x.formation=5,x=>x.shells[0].span=.1,x=>x.shells[0].r=100,
  x=>x.shells[0].gap=250,x=>x.shells[0].hot=1,x=>x.en[0].dash.length=900
 ]){
  const invalid=structuredClone(snapshot);adjust(invalid);
  assert.throws(()=>guest.receiveWifi(JSON.stringify({state:invalid})))
 }
 g.shells[0].t=-3.6399;e.dash.length=.0001;host.sendWifi();
 assert.equal(guest.game().shells[0].t,-3.64);
 console.log('Co-op difficulty, charge and artillery snapshots OK.')
}
