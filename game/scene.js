const fieldCache=new Map();
function terrain(world){
 if(fieldCache.has(world))return fieldCache.get(world);
 const el=sheet(640),c=el.getContext('2d'),w=worlds[world];let seed=155+world;
 function rnd(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 const b=(...args)=>box(c,...args),l=(...args)=>line(c,...args);
 b(0,0,640,640,w[5]);
 if(world===0||world===3){
  for(let i=0;i<640;i+=32){b(i,318,18,4,'#e5bb724d');b(318,i,4,18,'#e5bb724d')}
  for(let i of [0,460])for(let j of [0,460]){
   b(i,j,180,180,'#262339');b(i+(i?6:-6),j+(j?6:-6),180,180,w[6]);
   for(let k=0;k<180;k+=36){b(i+k,j,2,180,w[5]);b(i,j+k,180,2,w[5])}
   for(let k=0;k<5;k++){b(225+k*40,j+(j?22:106),18,50,'#c5c7cf42');b(i+(i?22:106),225+k*40,50,18,'#c5c7cf42')}
   if(world===3){b(i,j+(j?4:170),180,3,cy);b(i+(i?3:173),j,3,178,'#ff5fc5')}
  }
  for(let i=0;i<29;i++){let x=rnd(640),y=rnd(640);for(let s=0;s<6;s++){let a=x+rnd(14)-3,h=y+rnd(15)-5;l(x,y,a,h,'#21142f53',2);x=a;y=h}}
  for(let [x,y] of [[88,331],[396,415],[546,207]]){
   oval(c,x,y,17,14,'#28233c');oval(c,x,y,15,12,w[6]);oval(c,x,y,13,10,w[4]);
   for(let j=-8;j<=8;j+=4)b(x+j,y-7,2,14,'#201d3c')
  }
 }else{
  for(let i=0;i<640;i+=64)for(let j=0;j<640;j+=64){
   b(i+1,j+1,62,62,(i+j)%128?w[5]:w[4]);b(i+2,j+2,60,2,'#ffffff10');
   if(world===2)for(let x of [16,48])for(let y of [16,48]){oval(c,x+i,y+j,8,6,'#17284455');oval(c,x+i,y+j-2,7,5,'#5393aa39')}
   else if(rnd(3)===2){let x=i+16+rnd(30),y=j+16+rnd(30);oval(c,x,y,10,9,'#df79a236');oval(c,x,y,5,4,'#42173c42')}
  }
 }
 for(let i=0;i<1500;i++){let x=rnd(640),y=rnd(640);b(x,y,2+rnd(5),2,pick(['#1613281c','#fffedc12']))}
 for(let i=0;i<39;i++){
  let x=8+rnd(596),y=8+rnd(591);
  if(world===1){for(let j=0;j<5;j++)b(x+rnd(21),y+rnd(15),5,2,pick(['#ffabb3','#ffc872','#8acfff']))}
  else {b(x,y,7,5,'#19172b66');b(x+1,y-2,5,4,'#a295984c');b(x+9,y+3,3,3,'#17163066')}
 }
 // Low profile scenery remains traversable.
 for(let [x,y] of [[94,97],[493,139],[149,518],[558,579]]){
  if(world===0){
   b(x-14,y+5,30,7,ink);b(x-11,y+3,24,6,hot);
   for(let i=0;i<6;i++)b(x-9+i,y-i*4,18-i*2,4,i===2||i===4?ivory:'#ec692e');
   b(x-2,y-21,3,3,gold);
   b(x+17,y+8,32,4,'#211c34');b(x+17,y+5,32,4,'#c35233');b(x+34,y+5,5,4,pale);
  }else if(world===1){
   l(x,y,x+10,y+29,ivory,5);oval(c,x,y,19,19,ink);oval(c,x,y,17,17,hot);ring(c,x,y,12,ivory,4,.78);ring(c,x,y,6,ivory,4,.7);
  }else if(world===2){
   for(let i=0;i<3;i++){let X=x+i*12,Y=y+i*6;b(X,Y,25,19,ink);b(X+2,Y+2,21,14,['#b54868','#e7924d','#537dec'][i]);b(X+5,Y-2,5,4,ivory);b(X+14,Y-2,5,4,ivory)}
  }else{b(x,y,36,24,ink);for(let k=0;k<3;k++)b(x+3,y+k*6+4,30,3,k===1?cy:'#7060dd');light(c,x,y,65,cy,.26)}
  light(c,x-38,y+8,74,world===0?'#ff9842':w[3],.26)
 }
 if(world===0){
  for(let [x,y,fire] of [[180,65,true],[470,564,false]]){
   c.save();c.translate(x,y);c.rotate(fire?-.21:.14);
   oval(c,2,5,50,23,'#130e2977');
   for(let s of [-1,1])for(let j of [-1,1])b(s*24-7,j*17-4,14,9,ink);
   b(-46,-16,92,32,ink);b(-39,-20,75,40,ink);
   let color=fire?'#ac5d54':'#e69b39';
   b(-43,-14,86,28,color);b(-37,-17,71,34,color);b(-28,-15,49,29,'#221b38');
   b(-26,-13,45,25,'#393555');b(-16,-14,24,29,fire?'#54344d':'#f3ac3f');b(-14,-13,22,4,fire?'#733e4a':'#ffc55b');
   b(39,-12,5,5,ivory);b(39,7,5,5,ivory);b(-44,-12,4,5,hot);b(-44,7,4,5,hot);
   l(10,-10,16,2,'#8891b8',1);l(16,2,12,11,'#8891b8',1);
   if(fire){
    for(let j=0;j<8;j++){
     let dx=-29+j*8,dy=rnd(25)+8;
     b(dx,-dy,8,dy+8,'#c14236');b(dx+2,3-dy,6,dy,'#ff8531');b(dx+3,12-dy,5,dy-8,gold);
     b(dx+rnd(7),-dy-rnd(8),3,3,gold)
    }
    light(c,-4,-7,90,'#ff6025',.58)
   }else{b(-11,-6,12,9,ivory);b(-8,-4,7,4,ink)}
   c.restore()
  }
  for(let [x,y] of [[149,151],[503,493],[53,534],[553,119]]){
   oval(c,x,y,8,5,ink);b(x-4,y-43,8,42,ink);b(x-1,y-43,2,38,'#675478');
   b(x-4,y-51,26,7,ink);b(x+10,y-45,14,15,ink);b(x+13,y-43,8,11,'#ffae38');b(x+15,y-41,4,7,ivory);
   light(c,x+17,y-34,65,'#ffad44',.55)
  }
  for(let [x,y] of [[126,440],[397,116],[353,518],[551,252],[251,238],[59,183],[198,587]]){
   for(let n=0;n<9;n++){
    let X=x+rnd(35)-17,Y=y+rnd(23)-11;
    b(X,Y,5+rnd(5),3+rnd(4),'#291f38a0');b(X,Y-2,5,3,n%3?'#756788':'#ad9d95')
   }
  }
 }
 fieldCache.set(world,el);return el
}
function body(c,p,t,fx=true){
 const h=p.h,dir=p.face,m=p.motion,s=sin(p.walk)*m,up=Math.abs(s)*3,v=heroes[h][4];
 if(p.hp<=0){print(c,'✚',p.x,p.y,32,hot);return}
 if(fx)oval(c,p.x,p.y+13,19,6,'#160c2a94');
 if(h===0&&p.special>0)c.globalAlpha=.48;
 if(fx&&p.mount===2)for(let i=0;i<p.ws.length;i++){
  const w=p.ws[i],o=grip(p,i,t),side=i%2?1:-1;
  const ax=o.x-cos(w.a)*w.k*4,ay=o.y-sin(w.a)*w.k*4;
  const elbowX=p.x+side*(31+Math.floor(i/2)*3+sin(p.walk+i)*3*m)-p.dx*m*6;
  const elbowY=p.y+(o.y-p.y)*.54+(o.y<p.y?10:-10)+sin(p.walk+i)*m*3;
  for(let width of [7,4,1]){
   const col=width===7?ink:width===4?'#867597':'#ead4af';
   line(c,p.x+side*10,p.y,elbowX,elbowY,col,width);line(c,elbowX,elbowY,ax,ay,col,width)
  }
  oval(c,elbowX,elbowY,5,5,ink);box(c,elbowX-2,elbowY-2,5,5,v)
 }
 c.save();c.translate(Math.round(p.x),Math.round(p.y));c.scale(dir,1);
 if(h===1&&p.special>0)c.translate(0,-Math.abs(sin(p.special*Math.PI*4))*22);
 const b=(...a)=>box(c,...a),l=(...a)=>line(c,...a);
 if(h===3){
  // Shell links and jointed walking legs travel with the body.
  for(let i=0;i<4;i++){
   let x=-17+8*i,off=sin(p.walk*1.55+i*Math.PI)*m*4;
   for(let sign of [-1,1]){
    let kx=x-4+off,ky=sign*(12+cos(i+t*4)*1.5),tx=x-9+off,ty=sign*(18-Math.max(0,off));
    l(x,0,kx,ky,ink,5);l(kx,ky,tx,ty,ink,4);l(x,0,kx,ky,'#dd5538',3);l(kx,ky,tx,ty,'#ab3736',2)
   }
  }
  for(let i=4;i>=0;i--){let y=-3-i*1.7+sin(t*4-i*.65)*(1+m)*1.5;oval(c,-13-i*5,y,6,6,ink);oval(c,-13-i*5,y-1,5,4,i%2?'#b43933':'#e8653f')}
  pic(c,faceSprites[h],0,-4,2)
 }else{
  if(h===0){let d=Math.round(sin(t*4)*2+s*2);l(-5,8,-19,4+d,ink,5);ring(c,-21,2+d,5,ink,4,.8)}
  if(h===1)oval(c,-12,6,6,6,ivory);
  if(h===4)oval(c,-15,4,4,5,'#d78346');
  for(let side of [-1,1]){
   let x=side*(h===2?12:7)+s*side*4,y=11-Math.max(0,s*side)*6;
   b(x-5,y-3,12,8,ink);b(x-3,y,9,4,h===1?'#b2f640':h===4?ivory:'#554155')
  }
  c.translate(0,-Math.round(up+sin(t*3)*.85));
  if(h===0){b(-14,0,22,10,ink);b(-15,3,21,6,'#9726a1');b(-17-s*2,6,12,4,'#6d2382')}
  let z=h===2?17:h===4?13:10;
  oval(c,0,2,z+1,h===2?15:11,ink);
  oval(c,0,2,z-1,h===2?13:9,h===0?'#61277d':h===2?ivory:h===4?'#1b2b57':'#312551');
  if(h===2){b(-15,6,30,6,'#30326a');b(-16,5,32,4,'#e3b48c');for(let j=-11;j<14;j+=10)b(j,8,3,6,ivory)}
  if(h===4){b(-10,0,19,2,gold);b(1,3,3,3,gold)}
  if(h===1)LimeTrim();
  function LimeTrim(){b(-7,-1,14,2,v);b(-6,2,2,7,v)}
  pic(c,faceSprites[h],h===1?-5:0,h===2?-22:-15,2);
  for(let side of [-1,1]){
   let x=side*z+s*side*3,y=2+side*s*3;
   if(p.mount===0&&side===1)x-=5;
   oval(c,x,y,5,6,ink);oval(c,x,y-1,4,4,h===4||h===1?ivory:black);
   if(h===2&&side===-1)oval(c,x,y,3,3,'#fa88a0')
  }
 }
 c.restore();c.globalAlpha=1;
 if(!fx)return;
 if(p.inv>0||p.it.shield&&p.guard<=0)ring(c,p.x,p.y-6,31,p.inv>0?v:'#79cafa',1.6);
 if(h===3&&!p.ws.length)return;
 for(let i=0;i<p.ws.length;i++){
  const w=p.ws[i],o=grip(p,i,t),a=w.a,k=w.k*4,dx=cos(a),dy=sin(a),ax=o.x-k*dx,ay=o.y-k*dy;
  if(p.mount===0&&i===0){
   const col=h===4||h===1?ivory:black;
   for(let offset of [-7,4]){
    let xx=ax+offset*dx,yy=ay+offset*dy+3;
    line(c,p.x+offset,p.y+3,xx,yy,ink,8);line(c,p.x+offset,p.y+3,xx,yy,col,5)
   }
  }
  c.save();c.translate(Math.round(ax),Math.round(ay));c.rotate(a);if(dx<0)c.scale(1,-1);
  pic(c,weaponSprites[w.g],0,0,1.65);
  if(p.mount===0&&!i){oval(c,-5,4,4,4,ink);oval(c,-5,4,3,3,h===4||h===1?ivory:black)}
  if(w.r)box(c,-6,-5,7,2,tiers[w.r]);c.restore()
 }
}
function enemy(c,e,world,t){
 let sc=e.kind===4?(e.rad>26?4.5:3.75):[2,1.65,2.65,2][e.kind],s=sin(e.phase),w=worlds[world];
 oval(c,e.x,e.y+sc*7,sc*8,sc*3,'#170d2788');
 c.save();c.translate(Math.round(e.x),Math.round(e.y));c.scale(e.face,1);
 for(let side of [-1,1]){
  let x=(side*3+s*side)*sc,y=(6-Math.max(s*side,0)*3)*sc;
  box(c,x-2*sc,y,4*sc,4*sc,ink);box(c,x-sc,y,2*sc,2*sc,navy)
 }
 if(e.kind===1)c.rotate(.33);
 pic(c,foes[world][e.kind],0,-(2+Math.abs(s))*sc,sc);
 if(e.hit>0){c.globalCompositeOperation='lighter';c.globalAlpha=.6;pic(c,foes[world][e.kind],0,-(2+Math.abs(s))*sc,sc)}
 c.restore();
 if(e.fire>0){
  light(c,e.x,e.y,27,'#ff5d16',.8);
  for(let j=0;j<4;j++){let u=mod(t*2+j*.33,1),x=e.x+sin(j*5+t)*10,y=e.y-23*u;box(c,x,y,5,9,'#ff7234');box(c,x+1,y+4,3,5,gold)}
 }
 if(e.ice>0)light(c,e.x,e.y,28,'#42daff',.6);
 if(e.boss||e.kind===2&&e.hp<e.max){
  box(c,e.x-22,e.y-sc*13-3,44,5,ink);box(c,e.x-21,e.y-sc*13-2,Math.ceil(42*e.hp/e.max),3,hot)
 }
}
function showFx(c,f,t,maxFx){
 let age=Math.max(0,t-f.t),x=f.x,y=f.y,r=f.r,b=f.b,col=f.c;
 c.save();
 if(f.k==='fire'&&age<.13){
  const a=1-age/.13;c.translate(x,y);c.rotate(r);c.globalAlpha=a;
  light(c,0,0,maxFx?53:29,col,maxFx?.83:.5);box(c,0,-3,19,6,col);box(c,3,-8,5,16,col);box(c,0,-1,14,3,'#fff');
  if(maxFx){line(c,3,0,13,-10,col,2);line(c,4,0,14,10,col,2);box(c,19,-1,5,2,ivory)}
 }else if(f.k==='hit'&&age<.53){
  c.globalAlpha=1-age*age*3.5;
  if(age<.11){light(c,x,y+11,21,'#ffeaac');box(c,x-7,y+8,15,3,ivory);box(c,x,y+2,3,16,ivory)}
  if(age<.22&&maxFx)for(let i=0;i<5;i++){let a=i*TAU/5+f.id,d=age*130;line(c,x+cos(a)*d,y+11+sin(a)*d,x+cos(a)*(d+6),y+11+sin(a)*(d+6),i%2?gold:ivory,2)}
  print(c,r,x,y-16-42*age,b?20:13,col)
 }else if((f.k==='ring'||f.k==='boom'||f.k==='ouch'||f.k==='pop')&&age<.49){
  let q=age/.49,rs=r*(1-(1-q)**4);
  c.globalAlpha=1-q;
  if(f.k!=='pop'){
   if(maxFx&&f.k==='boom'){
    let size=Math.min(84,r)*(1-q)*(.65+.35*sin(q*4));
    for(let i=0;i<8;i++){
     const a=i*TAU/8+f.id,u=x+cos(a)*rs*.48,v=y+sin(a)*rs*.48-12*q;
     const s=size*(.23+.10*sin(f.id+i*1.631));
     box(c,u-s,v-s*.75,2*s,1.5*s,q<.48?'#ed492b':'#663943');
     box(c,u-s*.68,v-s,1.36*s,2*s,q<.48?'#ed492b':'#663943');
     box(c,u-.72*s,v-.67*s,1.42*s,1.28*s,col);
     if(q<.42)box(c,u-s*.4,v-s*.4,s*.85,s*.85,'#ffe74c')
    }
   }
   light(c,x,y,rs*(maxFx?1.7:1.1),col,maxFx?.81:.27);ring(c,x,y,rs,col,4*(1-q)+1);
   if(maxFx&&f.k==='boom'&&q<.5){light(c,x,y,r,'#fff7c2',.81);ring(c,x,y,rs*.78,ivory,5*(1-2*q))}
  }
  if(maxFx&&f.k!=='ring')for(let i=0;i<(f.k==='boom'?22:9);i++){
   let a=i*2.4+f.id,d=rs*(.48+(i*13%9)*.105),u=x+cos(a)*d,v=y+sin(a)*d+q*q*21,z=(1-q)*(i%3+1)*3;
   box(c,u,v,z,z,i%4?col:ivory);if(i%4===1&&f.k==='boom')light(c,u,v,16,col,.6)
  }
 }else if(f.k==='zap'&&age<.24){
  c.globalAlpha=1-age/.24;
  let X=x,Y=y;for(let j=1;j<=7;j++){let nx=x+(r-x)*j/7+(j===7?0:sin(j*4+f.id)*9),ny=y+(b-y)*j/7+(j===7?0:cos(j*3+f.id)*9);line(c,X,Y,nx,ny,col,5);line(c,X,Y,nx,ny,ivory,2);X=nx;Y=ny}
 }
 c.restore()
}
function renderWorld(c,g,p,width,height,zoom,full,shake){
 let t=g.t,z=zoom,ox=p.x,oy=p.y;
 if(p.hp<=0){let mate=g.ps.find(q=>q.hp>0);if(mate){ox=mate.x;oy=mate.y}}
 c.imageSmoothingEnabled=false;
 c.save();c.translate(width/2+sin(t*151)*shake,height*.52+cos(t*149)*shake);c.scale(z,z);c.translate(-ox,-oy);
 let W=width/2/z+100,H=height*.56/z+100,visible=e=>Math.abs(e.x-ox)<W&&Math.abs(e.y-oy)<H;
 const tile=terrain(g.world);
 for(let x=Math.floor((ox-W)/640)*640;x<ox+W;x+=640)for(let y=Math.floor((oy-H)/640)*640;y<oy+H;y+=640)c.drawImage(tile,x,y,641,641);
 for(let l of g.loot)if(visible(l)){
  light(c,l.x,l.y,16,l.g?gold:cy,.5);pic(c,icons[l.g?12:11],l.x,l.y+sin(l.age*6)*2,l.g?1:.85)
 }
 for(let e of g.en)if(e.target){
  let {x,y,r,t:remain}=e.target;oval(c,x,y,r,r,'#ff244632');ring(c,x,y,r,'#ff525f',3);ring(c,x,y,r*(1-remain),'#ff8b82',2)
  if(e.target.cross){box(c,x-13,y-350,26,700,'#ff245976');box(c,x-350,y-13,700,26,'#ff245976')}
 }
 for(let e of g.en)if(visible(e))enemy(c,e,g.world,t);
 if(full&&g.world===0){
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   let x=180+(Math.round((ox-180)/640)+i)*640,y=65+(Math.round((oy-65)/640)+j)*640;
   if(Math.abs(x-ox)>W||Math.abs(y-oy)>H)continue;
   light(c,x,y-9,66+6*sin(t*9),'#ff7834',.26);
   for(let k=0;k<12;k++){let q=mod(t+k*.53,1);box(c,x+sin(k*2.7)*22+sin(t*5+k)*4,y-8-q*55,3,5,k%2?gold:'#ff7133')}
  }
 }
 for(let o of g.pets){
  if(o.k===1){pic(c,faceSprites[4],o.x,o.y+sin(15*t)*2,1.2,cos(o.a)<0)}
  else {box(c,o.x-10,o.y-9,20,20,ink);box(c,o.x-7,o.y-7,14,15,gold);c.save();c.translate(o.x,o.y);c.rotate(o.a);pic(c,weaponSprites[6],6,0,1.5);c.restore()}
 }
 for(let q of g.ps){
  if(full&&q.hp>0&&q.motion>.14){
   const col=heroes[q.h][4],speed=q.special>0&&q.h===1?80:36;
   for(let k=0;k<6;k++){
    const age=mod(t*2.7+k*.17,1),s=(1-age)*5,dx=-q.dx*age*speed,dy=-q.dy*age*speed;
    const x=q.x+dx+sin(k*2)*9,y=q.y+10+dy+cos(k*5)*5;
    box(c,x,y,s,s,k%2?col:'#bdaecf88');
    if(q.special>0||q.h===1)light(c,x,y,12,col,(1-age)*.5)
   }
  }
  for(let i=0;i<q.it.drone;i++){let o=satellite(q,i,t,true);pic(c,icons[10],o.x,o.y,1.2)}
  for(let i=0;i<q.it.orbit;i++){let o=satellite(q,i,t);ring(c,o.x,o.y,8,cy,3);line(c,o.x-8,o.y,o.x+8,o.y,ivory,3);light(c,o.x,o.y,22,cy)}
  if(q.hp>0){oval(c,q.x,q.y+12,24,9,q.id===p.id?'#76ffff':'#ffd659');oval(c,q.x,q.y+12,21,7,'#364968')}
  body(c,q,t);
  if(g.ps.length>1&&q.hp>0){box(c,q.x-17,q.y-49,34,5,ink);box(c,q.x-16,q.y-48,32*q.hp/maxhp(q),3,q===p?cy:gold)}
 }
 for(let s of g.shots)if(visible(s)){
  if(s.enemy){light(c,s.x,s.y,25,'#ff112a');oval(c,s.x,s.y,8,8,'#ff4363');oval(c,s.x,s.y,4,4,ivory);continue}
  let color=guns[s.g][7];if(full)light(c,s.x,s.y,18,color,.7);
  line(c,s.x,s.y,s.x-14*cos(s.a),s.y-14*sin(s.a),color,s.g===3?7:4);box(c,s.x-2,s.y-2,5,4,ivory);
  if(s.g===9)ring(c,s.x,s.y,9,color,3)
 }
 const fx=g.fx;let cnt=0;
 for(let j=fx.length-1;j>=0;j--){
  const f=fx[j];if(!visible(f))continue;
  if(f.k==='hit'&&cnt++>(full?19:7))continue;
  if(f.k==='fire'&&full){
   let a=t-f.t;if(a>=0&&a<.63){
    let x=f.x-cos(f.r)*17-a*(30+sin(f.id)*55),y=f.y-sin(f.r)*17-78*a+202*a*a;
    box(c,x,y,5,3,gold);box(c,x+2,y,2,1,ivory)
   }
  }
  showFx(c,f,t,full)
 }
 c.restore();
}
