// Field objects use the same integer grid and ink keyline as the cast.
const portalTones=[
 ['#482182','#8a51f3','#d7a2ff','#fff5ff'],
 ['#731d49','#ed524f','#ff9c54','#fff1a0'],
 ['#154e61','#18b893','#74ffd7','#efffed']
];
function archFrame(state,frame){
 const [shade,mid,lit,core]=portalTones[state],metal='#625685',edge='#b5b4de';
 return make(48,53,(R,E,L)=>{
  // The spiral winds in as a guardian approaches. Three distinct seals
  // (gem, closed padlock and open door) remain legible without the glow.
  E(24,26,17,21,ink);E(24,26,16,20,metal);E(24,26,15,19,edge);
  E(24,26,14,18,ink);E(24,26,13,17,lit);E(24,26,12,16,mid);
  for(let y=-15;y<=15;y++)for(let x=-11;x<=11;x++){
   const d=Math.hypot(x/11,y/15);if(d>1)continue;
   const f=mod(Math.atan2(y,x)*3/TAU-d*2+frame/12,1);
   const color=d<.43?ink:f>.94&&d>.67?lit:f>.68?mid:f>.49?shade:ink;
   R(x+24,y+26,1,1,color)
  }
  for(let j=-2;j<=2;j++){
   const a=j*.55,x=Math.round(24+sin(a)*16),y=Math.round(26-cos(a)*20);
   E(x,y,3,3,ink);E(x,y,2,2,metal);R(x-1,y-2,3,1,edge);
   R(x-1,y,3,1,j===0?gold:lit);R(x,y-1,1,3,lit);R(x,y,1,1,core)
  }
  for(const side of [-1,1]){
   const x=24+17*side;
   R(x-3,20,7,25,ink);R(x-2,20,5,23,metal);R(x-2,20,1,22,edge);
   R(x+1,20,2,22,'#403660');R(x,20,1,19,mid);
   for(const y of [20,31,40]){
    R(x-4,y,9,4,ink);R(x-3,y,7,3,metal);R(x-3,y,7,1,edge);R(x-1,y+1,3,1,gold)
   }
   const y=15+Math.round(sin(frame*TAU/12+side));
   for(let i=-4;i<=4;i++){
    const w=Math.floor((4-Math.abs(i))*.68);
    R(x-w-1,y+i,2*w+3,1,ink);R(x-w,y+i,2*w+1,1,mid);R(x-w,y+i,1,1,lit)
   }
   R(x-1,y-1,2,2,core);R(x-4,43,9,3,ink);R(x-3,43,7,2,edge)
  }
  if(state===1){
   E(24,24,3,4,lit);E(24,24,2,3,ink);R(19,24,11,8,ink);
   R(20,25,9,6,gold);R(20,25,9,1,core);R(23,27,3,2,ink);R(24,29,1,1,ink)
  }else if(state===2){
   R(19,21,10,12,core);R(21,23,7,10,shade);R(20,21,6,11,mid);
   R(21,22,4,9,lit);R(24,26,1,2,ink);R(18,32,13,1,core)
  }else{
   for(let i=-6;i<=6;i++){const w=Math.round((6-Math.abs(i))*.7);
    R(24-w,26+i,w*2+1,1,lit);if(w>1)R(25-w,26+i,w*2-1,1,shade)}
   R(23,24,3,5,core);R(22,25,5,2,core)
  }
  for(let i=0;i<3;i++){
   const x=10-3*i,y=42+i*3;R(x,y,49-2*x,4,ink);R(x+1,y,47-2*x,2,metal);
   R(x+1,y,47-2*x,1,i===0?lit:edge);R(x+4,y+1,3,1,shade);R(23,y,3,1,core)
  }
 })
}
const arches=portalTones.map((_,i)=>Array.from({length:12},(_,j)=>archFrame(i,j)));
const stationArt=landmarks.map(({color},i)=>make(32,32,(R,E,L)=>{
 R(3,25,26,5,ink);R(4,25,24,3,'#686586');R(5,25,22,1,'#cfc4df');R(9,28,14,1,color);
 if(i===0){
  R(4,12,24,14,'#803c38');R(5,13,22,10,'#cc6a30');
  R(4,10,24,8,ink);R(6,8,20,9,'#d9772c');R(6,9,20,3,'#ffbe3f');
  R(5,16,22,1,gold);R(6,19,20,1,'#ffa33a');
  for(const x of [7,22]){R(x,8,3,17,'#ffc750');R(x,8,1,17,ivory);R(x,16,3,2,'#8f4840')}
  R(12,14,8,8,ink);R(13,15,6,6,gold);R(14,15,4,1,ivory);R(15,17,2,3,ink);
  R(12,5,7,1,ivory);R(15,2,1,7,ivory)
 }else if(i===1){
  R(8,6,16,19,'#404671');E(16,15,6,9,'#609fc7');E(16,16,5,7,'#382267');
  for(let j=0;j<11;j++){const x=Math.round(3*cos(j*.64));R(15+x,10+j,2,1,'#ff81cc');R(15-x,10+j,2,1,color);if(j%3===0)R(16-Math.abs(x),10+j,1+2*Math.abs(x),1,ivory)}
  R(10,9,1,7,ivory);R(22,14,1,6,'#79fff2');
  for(const y of [5,22]){R(6,y,20,4,ink);R(8,y,16,2,'#b284d3');R(10,y,9,1,ivory)}
  R(12,3,8,2,navy);R(14,3,4,1,color)
 }else{
  R(10,6,12,8,'#453d6b');R(12,8,8,4,ink);R(12,6,8,1,ivory);
  R(4,11,24,14,'#39858a');R(5,11,22,12,'#b2fadd');R(5,11,22,2,ivory);
  R(6,15,20,7,'#258375');R(8,14,16,9,'#105556');
  R(14,13,4,11,color);R(10,16,12,4,color);R(11,16,10,1,ivory);R(14,13,4,1,ivory);
  for(const x of [5,24])R(x,15,3,5,'#497188')
 }
}));

// Darken the unplayable area and run a dotted rail along its four edges.
// Only the portion visible in the camera is painted.
function perimeter(c,ox,oy,w,h,radius=fieldHalf){
 const m=320-radius-17,M=320+radius+17;
 for(let j=0;j<2;j++){
  const cx=j?oy:ox,cy=j?ox:oy,w0=j?h:w,h0=j?w:h;
  c.save();if(j)c.transform(0,1,1,0,0,0);
  for(const sign of [-1,1]){
   const x=sign<0?m:M;
   if(Math.abs(cx-x)>w0+20)continue;
   const a=cy-h0,b=cy+h0;
   box(c,x,a,sign*(w0*2+24),h0*2,'#0c0824b5');
   const y1=Math.max(a,m),y2=Math.min(b,M);
   box(c,x-5,y1,10,y2-y1,ink);box(c,x-2,y1,4,y2-y1,'#65577c');
   for(let y=m+Math.ceil((y1-m)/40)*40;y<=y2;y+=40){
    box(c,x-6,y,12,12,ink);box(c,x-4,y+2,8,6,'#c88959');box(c,x-2,y+2,4,3,'#ffdb8f')
   }
  }
  c.restore()
 }
}

// The challenge carries a gold crown, a different silhouette from both
// the purple door and the little stationary supply cache.
const hoardCrown=make(40,22,(R,E,L)=>{
 for(let i=0;i<5;i++){
  const x=4+8*i,h=[4,7,1,7,4][i];
  E(x,h+2,2,2,gold);R(x-1,h+1,2,2,ivory);
  L(x,h+2,x+(2-i)*2,13,'#b35a2d',3);L(x,h+3,x+(2-i)*2,13,gold,2)
 }
 for(let j=4;j<36;j++){
  const d=14-Math.floor(Math.abs(20-j)*.5);
  R(j,Math.max(8,d),1,16-Math.max(8,d),gold)
 }
 R(7,12,27,7,'#9c462d');R(7,12,27,4,'#ffac26');R(7,12,27,1,'#fff2a1');
 R(9,17,23,2,gold);
 for(let x of [11,29]){R(x-1,14,3,2,'#ff5644');R(x-1,14,1,1,ivory)}
 E(20,13,5,6,ink);E(20,13,4,5,gold);E(20,13,3,4,'#92204c');E(20,12,2,3,'#ff465a');
 R(19,10,2,2,ivory)
});
const hoardMantle=make(38,29,(R,E,L)=>{
 // Enamel scales, a brass rim and jewelled clasps frame the guardian.
 for(let j=2;j<25;j++){
  const inset=Math.max(0,10-j,Math.floor((j-12)*.62));
  const x=3+inset,w=32-inset*2;
  R(x,j,w,1,ink);R(x+1,j,w-2,1,j<13?'#cf762a':'#8c392b');
  R(x+2,j,w-4,1,j<9?'#ffeb7b':'#ffc13a');
  if(j>4&&j<19)R(x+4,j,w-8,1,j<8?'#d34d50':j<14?'#963555':'#682751')
 }
 R(12,2,13,2,'#ffdf6d');R(8,5,6,2,ivory);R(5,8,3,5,'#fff7bd');
 for(const j of [12,18,24]){R(j,20,3,4,ink);R(j,20,3,2,gold)}
 E(20,12,6,7,ink);E(20,12,5,6,gold);E(20,12,3,4,'#8b233f');E(20,11,2,3,'#ff4c4f');
 R(18,9,2,2,ivory)
});
const trophyBox=make(40,34,(R,E,L)=>{
 R(5,9,30,21,ink);R(4,12,32,6,ink);R(7,7,26,3,ink);
 R(6,12,28,5,'#a92a49');R(7,10,26,4,'#e54952');R(9,8,22,3,'#ff7970');
 R(10,9,19,1,'#ffdd86');R(8,14,24,1,'#812043');
 R(6,19,28,10,'#74304f');R(7,19,26,6,'#c8394c');R(8,19,24,2,'#fb6357');
 R(5,16,30,1,gold);R(5,18,30,1,'#c97b36');
 for(const x of [6,30]){
  R(x,11,4,19,'#c47728');R(x,12,3,16,gold);R(x+1,12,1,12,ivory);
  R(x-1,24,6,5,'#ab5921');R(x-1,24,6,3,'#ffda52');R(x,24,3,2,ivory);
  R(x,16,4,2,'#ad4a2f')
 }
 R(8,28,24,2,'#e59131');R(8,28,24,1,'#ffdd64');
 for(const x of [11,27])R(x,22,2,2,'#ffcc4c');
 E(20,19,6,7,ink);E(20,19,5,6,'#ae5b29');E(20,18,5,5,gold);
 E(20,18,4,4,'#ffed8e');E(20,17,2,2,ink);R(19,18,3,4,ink);
 R(13,4,1,7,ivory);R(10,7,7,1,ivory);
 R(26,1,1,5,ivory);R(24,3,5,1,ivory)
});
function huntMark(c,e,t,sleeping){
 const x=Math.round(e.x),y=Math.round(e.y),z=y-84+Math.round(2*sin(t*4));
 light(c,x,z,43,gold,.42);
 pic(c,hoardCrown,x,z,1.53);
 for(const side of [-1,1]){
  const lift=sleeping?0:Math.round(sin(e.phase+side)*3);
  pic(c,hoardMantle,x+side*64,y-27+lift,1.56,side===1)
 }
 if(!sleeping)return;
 print(c,'ХРАНИТЕЛЬ',x,z-27,14,'#ffdb79');
 for(let j=0;j<32;j++){
  const a=j*TAU/32-t*.095;
  box(c,x+Math.round(huntWake*cos(a))-2,y+Math.round(huntWake*sin(a))-2,4,4,'#ffcd68bb')
 }
 for(let j=0;j<3;j++){
  const a=mod(t/2+j/3,1);
  print(c,'Z',x+57+a*25,y-58-a*39,Math.round(11+a*8),j%2?gold:ivory)
 }
}
function drawChests(c,clock,t,visible){
 if(!clock)return;
 for(const z of clock.chests){
  if(!visible(z))continue;
  const x=z.x,y=z.y,k=clamp((t-z.at)*2,0,1);
  const h=18+Math.round(44*4*k*(1-k)+3*sin(t*4));
  oval(c,x,y+3,34,10,'#1a0c2da8');
  c.save();c.globalAlpha*=fxOpacity(c);
  if(c.ppView?.beams!==false){
   const color=tiers[z.rank];
   for(let j=0;j<8;j++){
    c.save();c.globalAlpha*=.8-j*.09;
    box(c,x-6,y-16-j*14,12,14,color);box(c,x-2,y-16-j*14,4,14,ivory);c.restore()
   }
   light(c,x,y-40,68,color,.6)
  }
  for(let j=0,n=countBits(c,10);j<n;j++){
   const u=mod(t*.7+j*.38,1),a=x+Math.round(35*cos(j*1.7)),b=y-Math.round(u*74);
   box(c,a-1,b-4,3,9,gold);box(c,a-3,b,7,2,ivory)
  }
  c.restore();
  pic(c,trophyBox,x,y-h,2.1);
  if(countBits(c,3)){
   const u=mod((t-z.at)*.74,1),v=sin(u*Math.PI);
   twinkle(c,x-27+u*54,y-h-15,4+7*v,tiers[z.rank],v);
   if(u<.5)twinkle(c,x+24,y-h+8,7,gold,sin(u*TAU))
  }
  if(k>=1)print(c,'СУНДУК',x,y-h-45,14,'#ffdc68')
 }
}
function huntArrow(c,g,p,ox,oy,w,h,z){
 const clock=huntClock(g);if((!clock&&!g.rush)||p.hp<=0)return;
 const box=g.crates?.find(b=>b.source==='captain')||(g.crates||clock.chests).reduce((a,e)=>!a||dist(e,p)<dist(a,p)?e:a,null);
 const target=box||clock?.lair||g.en.find(e=>e.hoarder&&e.hp>0);
 if(!target)return;
 const dx=target.x-ox,dy=target.y-oy,n=Math.max(Math.abs(dx*z)/(w*.327),Math.abs(dy*z)/(h*.232));
 if(n<1.07)return;
 c.save();c.translate(ox+dx/n,oy+dy/n);c.scale(1/z,1/z);
 c.save();c.rotate(Math.atan2(dy,dx));
 for(const s of [-1,1]){
  line(c,12,s*8,21,0,ink,8);line(c,12,s*8,21,0,gold,4)
 }
 c.restore();oval(c,0,0,14,14,ink);ring(c,0,0,14,'#ffe496',2);
 pic(c,g.rush?(box?.source==='captain'?skillSeals[0]:Garage.chest[0]):box?trophyBox:hoardCrown,0,0,.65);
 if(g.rush){const gap=Math.round(dist(p,box));boxLabel(c,0,24,gap)}
 c.restore()
}

function boxLabel(c,x,y,gap){
 box(c,x-20,y-8,40,16,'#1c122fe8');print(c,String(gap),x,y,12,'#ffe59a')
}
function fieldObjects(c,g,p,t,visible,full){
 if(g.rush)for(const prize of g.crates)if(visible(prize)){
  if(prize.source==='captain'){
   oval(c,prize.x,prize.y+15,24,7,'#16092a85');
   if(full)light(c,prize.x,prize.y-10,61,'#ca72ff',.76+.12*sin(t*4));
   pic(c,skillSeals[0],prize.x,prize.y-9+3*sin(t*4),1.28);
   box(c,prize.x-40,prize.y-56,80,17,'#1a1129ec');print(c,'ПАССИВКА',prize.x,prize.y-48,12,'#fbd1ff')
  }else Garage.crate(c,prize,t)
 }
 const gate=g.breach||g.route?.portal;
 if(gate&&visible(gate)){
  const x=Math.round(gate.x),y=Math.round(gate.y),i=gate.state??0,col=portalTones[i][2];
  oval(c,x,y+8,56,15,'#150b29ae');
  if(full)light(c,x,y-36,91,col,.52+.18*sin(t*4));
  pic(c,arches[i][Math.floor(t*10)%12],x,y-37,2);
  if(i!==1){
   for(let j=0;j<20;j++){
    const a=j*TAU/20-t*.27,r=g.breach?56:i===0?gateCall:gateReach;
    box(c,x+Math.round(r*cos(a))-2,y+Math.round(r*sin(a))-2,4,4,j%5?col+'98':ivory)
   }
  }
 }
 for(const s of g.sites||[]){
  if(!visible(s)||s.used&&t-s.at>2.4)continue;
  const x=Math.round(s.x),y=Math.round(s.y),m=landmarks[s.k],col=m.color;
  if(s.used){
   c.save();c.globalAlpha=clamp(2.4-t+s.at,0,1);
   print(c,m.reward,x,y-45-(t-s.at)*14,15,col);c.restore();continue
  }
  oval(c,x,y+3,33,11,'#10091b9e');
  if(full)light(c,x,y-22,48,col,.38);
  for(let j=0;j<18;j++){
   const a=j*TAU/18+t*.3;
   box(c,x+Math.round(cos(a)*59)-2,y+Math.round(sin(a)*59)-2,4,4,col+'bd')
  }
  pic(c,stationArt[s.k],x,y-20,1.75);
  if(s.charge>0){
   box(c,x-38,y-64,76,10,ink);box(c,x-36,y-62,72,6,navy);
   box(c,x-36,y-62,Math.ceil(72*s.charge/m.time),6,col);
   print(c,m.reward,x,y-77,13,col)
  }else if(dist(s,p)<155)print(c,m.name,x,y-57,13,col)
 }
}
// The inset uses screen coordinates, so its hit-free footprint stays
// constant at every zoom. Shapes distinguish stations even in monochrome.
function fieldMap(c,g,p,width,height){
 if(!g.sites||c.ppView?.map===false)return;
 const u=width/400,x=12,y=height/u-241,w=88;
 c.save();c.scale(u,u);c.translate(x,y);
 box(c,0,0,w,w,'#100b24be');box(c,2,2,w-4,w-4,'#6f62957d');box(c,4,4,w-8,w-8,'#251537dc');
 for(const a of [0,w-6])for(const b of [0,w-6]){
  box(c,a,b,6,6,ink);box(c,a+1,b+1,4,4,'#bdabcd');box(c,a+1,b+1,3,2,'#efd9fd')
 }
 for(let i=1;i<4;i++){
  box(c,4,4+i*20,80,1,'#7059878f');box(c,4+i*20,4,1,80,'#7059878f')
 }
 function radar(a){
  if(bounded(p))return [a.x,a.y].map(n=>Math.round(44+(n-320)*38/mapHalf(p)));
  const dx=a.x-p.x,dy=a.y-p.y,scale=36/Math.max(990,Math.abs(dx),Math.abs(dy));
  return [44+Math.round(dx*scale),44+Math.round(dy*scale)]
 }
 function pin(a,k,col){
  const [x,y]=radar(a);
  box(c,x-4,y-4,9,9,ink);
  if(k===0){box(c,x-3,y-2,7,5,col);box(c,x-3,y,7,1,ink);box(c,x,y,1,1,ivory)}
  if(k===1){box(c,x-2,y-3,5,7,col);box(c,x-1,y-1,2,3,'#a53eae')}
  if(k===2){box(c,x-1,y-3,3,7,col);box(c,x-3,y-1,7,3,col)}
  if(k===3){box(c,x-3,y-3,7,7,col);box(c,x-2,y-2,5,5,ink)}
  if(k===4){ring(c,x,y,5,col,2);box(c,x-1,y-2,3,5,ivory)}
  if(k===5){box(c,x-3,y-3,7,7,col);box(c,x-1,y-1,3,3,hot)}
 }
 for(const s of g.sites)if(!s.used)pin(s,s.k,landmarks[s.k].color);
 if(g.lab&&!g.lab.open)pin(g.lab,3,'#88efbc');
 const gate=g.route?.portal;
 if(gate)pin(gate,4,portalTones[gate.state][2]);
 const clock=huntClock(g);
 if(clock?.lair)pic(c,hoardCrown,...radar(clock.lair),.38);
 if(g.breach)pin(g.breach,4,'#cf8cff');
 if(g.rush)for(const prize of g.crates)pin(prize,0,prize.source==='captain'?'#ffa6fa':'#ffd04c');
 if(clock)for(const box of clock.chests)pic(c,trophyBox,...radar(box),.36);
 for(const e of g.en)if((e.boss||e.riftGuard||e.captain)&&e.hp>0)pin(e,5,e.hoarder?gold:'#ff7884');
 const [px,py]=radar(p);
 oval(c,px,py,4,4,ink);oval(c,px,py,2.8,2.8,ivory);
 c.restore()
}
function portalArrow(c,g,p,ox,oy,w,h,z){
 const stranded=riftWait(g)>=8-1e-7;
 const gate=stranded?{state:1,guard:g.en[0].id}:g.breach||g.route?.portal;if(!gate||p.hp<=0)return;
 const a=gate.state===1?g.en.find(e=>e.id===gate.guard):gate;if(!a)return;
 const dx=a.x-ox,dy=a.y-oy,n=Math.max(Math.abs(dx*z)/(w*.419),Math.abs(dy*z)/(h*.292));
 if(n<1.04){
  // Paint signage over a crowd. Arrows stay at the viewport edge.
  if(stranded||gate.state!==1||Math.abs(gate.x-ox)<w*.43/z&&Math.abs(gate.y-oy)<h*.32/z){
   const caption=stranded?Math.ceil(dist(p,a))+' ед.':g.breach?'РАЗЛОМ':['ПОРТАЛ','СТРАЖ','МАГАЗИН'][gate.state],tone=portalTones[gate.state??0][2];
   c.save();c.translate(clamp(gate.x,ox-w*.5/z+48/z,ox+w*.5/z-48/z),gate.y-101);
   c.scale(1/z,1/z);box(c,-41,-10,82,20,'#1a102fe8');box(c,-36,9,72,2,tone);
   print(c,caption,0,0,13,tone);c.restore()
  }
  return
 }
 const angle=Math.atan2(dy,dx),col=portalTones[gate.state??0][2];
 c.save();c.translate(ox+dx/n,oy+dy/n);c.scale(1/z,1/z);
 c.save();c.rotate(angle);c.translate(3+Math.round(2*sin(g.t*5)),0);
 for(let i=-10;i<=10;i++){
  const x=20-Math.abs(i);
  box(c,x-4,i,10,1,ink);if(Math.abs(i)<9){box(c,x-2,i,6,1,col);box(c,x+2,i,2,1,ivory)}
 }
 c.restore();oval(c,0,0,15,15,ink);oval(c,0,0,13,13,col);oval(c,0,0,10,10,ink);
 if(stranded){
  print(c,'!',0,0,14,hot);
  const x=dx>0?-29:29;box(c,x-23,16,46,16,ink);print(c,Math.ceil(dist(p,a))+'',x,24,12,ivory)
 }else if(gate.state===1)print(c,'!',0,0,14,hot);
 else pic(c,arches[gate.state??0][Math.floor(g.t*10)%12],0,0,.4)
 c.restore()
}
function engineerAura(c,q,t){
 if(!(q.dome>0||q.overdrive>0))return;
 c.save();c.globalAlpha*=fxOpacity(c);
 if(q.dome>0){
  const a='#62ffcb';
  oval(c,q.x,q.y,108,108,'#44fbc419');
  for(let j=0;j<48;j++){
   const theta=j*TAU/48;
   const x=q.x+Math.round(108*cos(theta)),y=q.y+Math.round(108*sin(theta));
   box(c,x-2,y-2,5,5,j%4? a:'#dcfff9');
   if(j%4===0){box(c,x-1,y-5,2,10,a);box(c,x-5,y-1,10,2,a)}
  }
 }
 if(q.overdrive>0){
  light(c,q.x,q.y,60,'#ff8740',.52);
  for(let i=0;i<9;i++){
   const u=mod(t*1.45+i*.388,1),x=q.x+Math.round(cos(i*2.4)*29),y=q.y+14-Math.round(u*52);
   box(c,x-2,y,4,7,gold);box(c,x-1,y,2,3,ivory)
  }
 }
 c.restore()
}
