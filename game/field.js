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
function perimeter(c,ox,oy,w,h){
 const m=fieldLo-17,M=fieldHi+17;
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
function fieldObjects(c,g,p,t,visible,full){
 const gate=g.route?.portal;
 if(gate&&visible(gate)){
  const x=Math.round(gate.x),y=Math.round(gate.y),i=gate.state,col=portalTones[i][2];
  oval(c,x,y+8,56,15,'#150b29ae');
  if(full)light(c,x,y-36,91,col,.52+.18*sin(t*4));
  pic(c,arches[i][Math.floor(t*10)%12],x,y-37,2);
  if(i!==1){
   for(let j=0;j<20;j++){
    const a=j*TAU/20-t*.27,r=i===0?gateCall:gateReach;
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
 const loc=n=>Math.round(6+(n-fieldLo)*76/(2*fieldHalf));
 function pin(a,k,col){
  const x=loc(a.x),y=loc(a.y);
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
 for(const e of g.en)if(e.boss&&e.hp>0)pin(e,5,'#ff7884');
 const px=loc(p.x),py=loc(p.y);
 oval(c,px,py,4,4,ink);oval(c,px,py,2.8,2.8,ivory);
 c.restore()
}
function portalArrow(c,g,p,ox,oy,w,h,z){
 const gate=g.route?.portal;if(!gate||p.hp<=0)return;
 const a=gate.state===1?g.en.find(e=>e.id===gate.guard):gate;if(!a)return;
 const dx=a.x-ox,dy=a.y-oy,n=Math.max(Math.abs(dx*z)/(w*.419),Math.abs(dy*z)/(h*.292));
 if(n<1.04){
  // Paint signage over a crowd. Arrows stay at the viewport edge.
  if(gate.state!==1||Math.abs(gate.x-ox)<w*.43/z&&Math.abs(gate.y-oy)<h*.32/z){
   const caption=['ПОРТАЛ','СТРАЖ','МАГАЗИН'][gate.state],tone=portalTones[gate.state][2];
   c.save();c.translate(clamp(gate.x,ox-w*.5/z+48/z,ox+w*.5/z-48/z),gate.y-101);
   c.scale(1/z,1/z);box(c,-41,-10,82,20,'#1a102fe8');box(c,-36,9,72,2,tone);
   print(c,caption,0,0,13,tone);c.restore()
  }
  return
 }
 const angle=Math.atan2(dy,dx),col=portalTones[gate.state][2];
 c.save();c.translate(ox+dx/n,oy+dy/n);c.scale(1/z,1/z);
 c.save();c.rotate(angle);c.translate(Math.round(sin(g.t*5)),0);
 for(let i=-10;i<=10;i++){
  const x=20-Math.abs(i);
  box(c,x-2,i,7,1,ink);if(Math.abs(i)<9)box(c,x,i,3,1,col)
 }
 c.restore();oval(c,0,0,13,13,ink);oval(c,0,0,11,11,col);oval(c,0,0,8,8,ink);
 if(gate.state===1)print(c,'!',0,0,14,hot);
 else{box(c,-3,-5,7,11,col);box(c,-1,-3,3,9,navy);box(c,-2,-1,2,2,ivory)}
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
