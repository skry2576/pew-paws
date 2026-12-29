'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const read=k=>fs.readFileSync(path.join(__dirname,k),'utf8');
const {Game,actionCount,visibleEnemy,visibleShot,visiblePlayer,extraOptions,netActions}=new Function(read('data.js')+'\n'+read('game.js')+'\nreturn {Game,actionCount,visibleEnemy,visibleShot,visiblePlayer,extraOptions,netActions};')();
const file=path.join(__dirname,'Pew-Paws.html');
if(!fs.existsSync(file))require('./build.cjs');
const rooms=new Map(),host=process.env.LAN==='1'?'0.0.0.0':'127.0.0.1',port=Number(process.env.PORT)||8174;
const localHost = ip=>!require('node:net').isIPv4(ip)?false:/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);
const ips=new Set(['127.0.0.1','localhost']);
for(const list of Object.values(os.networkInterfaces()))for(const n of list)if(localHost(n.address))ips.add(n.address);
const limits=new Map();
function allowedRate(ip,join){
 const now=Date.now(),k=(join?'join:':'play:')+ip;
 if(!limits.has(k)||now>limits.get(k).end)limits.set(k,{n:0,end:now+(join?60000:1000)});
 return ++limits.get(k).n<=(join?12:95)
}
function player(cfg){
 if(!cfg||!extraOptions(cfg))throw Error();
 for(const [k,max] of Object.entries({h:4,g:49,mount:2,mode:2,world:3}))if(!Number.isInteger(cfg[k])||cfg[k]<0||cfg[k]>max)throw Error();
 return {cfg:{h:cfg.h,g:cfg.g,mount:cfg.mount,mode:cfg.mode,difficulty:cfg.difficulty,world:cfg.world,looks:cfg.looks,rules:cfg.rules,legacy:cfg.legacy,card:cfg.card},token:crypto.randomBytes(20).toString('hex'),at:Date.now(),seq:0,joy:{x:0,y:0}}
}
function snapshot(g,last){
 const {blasts,echoes,...rest}=g;
 return {...rest,ps:g.ps.map(visiblePlayer),fx:g.fx.filter(x=>x.id>last),shots:g.shots.map(visibleShot),en:g.en.map(visibleEnemy)}
}
const allowed=new Set(netActions);
const server=http.createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 const send=(n,data)=>{res.writeHead(n,{'Content-Type':'application/json'});res.end(JSON.stringify(data))};
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Referrer-Policy','no-referrer');
 const ip=req.socket.remoteAddress,addr=(req.headers.host||'').split(':')[0];
 if(!localHost(ip)||!ips.has(addr)||req.headers.host!==addr+':'+port)return send(403,{});
 if(!allowedRate(ip,req.url==='/room/join'||req.url==='/room/host'))return send(429,{});
 if(req.method==='GET'&&['/','/Pew-Paws.html'].includes(req.url)){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(file).pipe(res);return}
 if(req.method!=='POST'||!req.url.startsWith('/room/'))return send(404,{});
 if(req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return send(403,{});
 let body='';req.on('data',s=>{body+=s;if(body.length>4096)req.destroy()});
 req.on('end',()=>{
  try{
   const o=JSON.parse(body),k=req.url.slice(6);let room=rooms.get(o.code);
   if(k==='host'||k==='join'){
    let u=player(o.cfg);
    if(k==='host'){
     if(rooms.size>=12)return send(429,{});
     let code;do{code=String(crypto.randomInt(100000,1000000))}while(rooms.has(code));
     rooms.set(code,{users:[u],born:Date.now()});return send(200,{code,id:0,token:u.token})
    }
    if(!room)return send(404,{});if(room.users.length>1)return send(409,{});
    room.users.push(u);room.g=new Game(room.users[0].cfg,room.users.map(p=>p.cfg));return send(200,{code:o.code,id:1,token:u.token})
   }
   if(!room)return send(200,{closed:true});
   let id=room.users.findIndex(u=>u.token===o.token);if(id<0)return send(403,{});
   if(k==='leave'){rooms.delete(o.code);return send(200,{})}
   let p=room.users[id];p.at=Date.now();
   if(!room.g)return send(200,{});
   if(k!=='step')return send(404,{});
   for(let ax of ['x','y'])p.joy[ax]=Number.isFinite(o.joy?.[ax])?Math.max(-1,Math.min(1,o.joy[ax])):0;
   if(Number.isSafeInteger(o.seq)&&o.seq>p.seq&&Array.isArray(o.actions)){
    for(const [a,n] of o.actions.slice(0,12))if(allowed.has(a)&&Number.isInteger(n)&&n>=0&&n<actionCount)room.g.action(id,a,n);
    p.seq=o.seq;
   }
   send(200,{state:snapshot(room.g,o.lastEffect||0)})
  }catch{send(400,{})}
 });
});
let before=performance.now(),acc=0;
server.maxConnections=48;
server.requestTimeout=10000;
server.headersTimeout=8000;
setInterval(()=>{for(const [key,v] of limits)if(Date.now()>v.end)limits.delete(key)},60000).unref();
setInterval(()=>{
 const now=performance.now();acc+=Math.min((now-before)/1000,.1);before=now;const at=Date.now();
 while(acc>=1/60){
  acc-=1/60;
  for(let [code,r] of rooms){
   if(r.users.some(u=>at-u.at>90000)||!r.g&&at-r.born>600000){rooms.delete(code);continue}
   if(!r.g)continue;
   if(r.users.some(u=>at-u.at>2600)&&r.g.phase==='play')r.g.action(0,'pause',0);
   r.g.step(1/60,r.users.map(u=>at-u.at>360?{}:u.joy))
  }
 }
},12);
server.listen(port,host,()=>{
 console.log('Pew Paws  http://127.0.0.1:'+port+'/');
 if(host!=='127.0.0.1')for(let ip of ips)if(ip!=='localhost'&&ip!=='127.0.0.1')console.log('Wi-Fi   http://'+ip+':'+port+'/')
 console.log('Ctrl+C to stop.')
});
