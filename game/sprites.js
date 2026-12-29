// Original sprite masters. Everything, including idle and gait frames, is inked on
// the same integer grid before scaling. P draws a filled silhouette, S a polyline.
function pixels(w,h,draw,edge=ink){
 return make(w,h,(R,E,L)=>{
  function S(color,...xy){
   for(let i=2;i<xy.length;i+=2)L(xy[i-2],xy[i-1],xy[i],xy[i+1],color)
  }
  function P(color,...xy){
   let top=h,bottom=0;
   for(let i=1;i<xy.length;i+=2){top=Math.min(top,xy[i]);bottom=Math.max(bottom,xy[i])}
   for(let y=top;y<bottom;y++){
    let cuts=[];
    for(let i=0,j=xy.length-2;i<xy.length;j=i,i+=2){
     let v=xy[i+1],u=xy[j+1];
     if((v>y)!==(u>y))cuts.push(Math.round(xy[i]+(y-v)*(xy[j]-xy[i])/(u-v)))
    }
    cuts.sort((a,b)=>a-b);
    for(let k=1;k<cuts.length;k+=2)R(cuts[k-1],y,cuts[k]-cuts[k-1]+1,1,color)
   }
   S(color,...xy,xy[0],xy[1])
  }
  draw(R,E,L,P,S)
 },edge)
}
const rust=['#381834','#762139','#ae2b3d','#e44438','#ff7045','#ffab62','#ffe89c'];
const iron=['#20152e','#392947','#655374','#9482a0','#d3c6cc','#fff3cf'];
const brass=['#723332','#bd642e','#f29a30','#ffcf44','#fff5a0'];
function bolt(R,E,x,y){
 E(x,y,2,2,iron[0]);E(x,y,1,1,brass[1]);R(x-1,y-1,2,2,brass[3]);R(x-1,y-1,1,1,ivory);R(x,y,1,1,brass[0])
}
// Leviathan has the same pixel pitch and upper-left key light as the other
// four. On the portrait, the angled lamp, yellow eyes and two different jaws
// form three separate shapes, even in the tiny HUD.
const hullNames=['Медный краб','Полярная станция','Нефритовый риф','Морской призрак','Чёрный курильщик','Царский наутилус'];
const hullPalette=[rust,
 ['#171c41','#253766','#2c5394','#4586bd','#7ddaff','#ccf6ff','#ebfff4'],
 ['#102a40','#155059','#217b71','#27aa79','#4cdd9f','#aff9b7','#f8ffe2'],
 ['#261138','#472050','#773881','#ad47b8','#e072f2','#ffb9ff','#fff0db'],
 ['#180f27','#302641','#43344a','#574054','#ff592b','#ffaa4b','#ffed95'],
 ['#4a1933','#89333b','#b95634','#e08131','#ffbb40','#ffda96','#ffffc1']];
function hullCrest(v,R,E,L,P,S,x,y){
 if(!v)return;
 const [,lo,,mid,hi,lit]=hullPalette[v];
 for(const j of [-1,1]){
  const a=x+j*7;
  if(v===1){P(lo,a-j*3,y+3,a+j*2,y-4,a+j*4,y+2,a+j*1,y+5);L(a+j,y-1,a,y+3,lit);R(a+2*j,y+1,1,1,ivory)}
  if(v===2){L(a,y+4,a+j*4,y-1,mid,2);S(hi,a,y+4,a+j*2,y,a,y-3);E(a+j*4,y-2,2,2,hi);R(a+j*4,y-3,1,2,lit)}
  if(v===3){P(mid,a-j*3,y+2,a+j*6,y-2,a+j*3,y+2,a+j*5,y+4,a-j,y+4);L(a,y+1,a+4*j,y,lit)}
  if(v===4){R(a-1,y-2,4,7,lo);R(a,y-1,2,4,mid);R(a-1,y-2,4,2,hi);R(a,y-3,2,1,lit)}
  if(v===5){P(mid,a-j*5,y+1,a+j*4,y-4,a+j*3,y+4,a-j*2,y+5);L(a,y+1,a+j*3,y-2,lit);R(a,y+2,3,2,'#ff677a')}
 }
}
function dredgerIcon(R,E,L,P,S,variant=0){
 const [dark,low,mid,red,rim,hot]=hullPalette[variant];
 E(20,17,12,8,dark);E(19,16,12,8,low);
 for(const j of [-1,1]){
  let x=n=>20+j*n;
  S(dark,x(7),13,x(9),7,x(13),3,x(17),3);
  S(rim,x(7),13,x(10),7,x(13),4,x(17),4);
  P(mid,x(4),12,x(12),9,x(11),13,x(14),17,x(7),16);
  S(rim,x(6),12,x(11),10,x(10),13,x(12),15);
  P(iron[0],x(1),17,x(9),14,x(10),18,x(8),22,x(5),24,x(4),22,x(2),24);
  P(brass[2],x(2),18,x(8),16,x(7),19,x(4),20);
  S('#ffef61',x(3),18,x(7),17,x(5),19);R(x(6),17,1,2,'#fffadc')
 }
 hullCrest(variant,R,E,L,P,S,20,6);
 // Raised brass sight.
 R(14,4,9,6,iron[0]);R(15,4,5,5,brass[1]);R(15,4,5,3,brass[3]);R(16,5,2,2,brass[0]);
 E(22,6,4,4,iron[0]);E(22,6,3,3,iron[2]);E(22,6,2,2,gold);R(21,5,2,2,'#fffbcb');
 P(dark,9,16,11,12,16,9,23,9,28,12,31,16,24,15,20,20,16,15);
 P(mid,10,15,14,11,19,10,24,10,29,15,24,14,20,18,16,14);
 P(red,11,14,16,11,23,10,27,13,23,13,20,16,17,13);
 S(rim,12,13,16,11,22,11,26,12);R(15,11,4,1,hot);S(rim,19,12,20,17,21,13);
 // The large mechanical jaw with a brass bolt.
 P(iron[0],2,22,4,16,10,14,7,18,7,21,10,23,13,20,13,17,16,21,14,27,9,30,5,29);
 P(iron[2],2,22,5,17,9,15,6,19,7,22,11,24,14,21,14,25,10,28,5,27);
 S(iron[4],3,21,5,17,9,15);S(iron[3],11,25,14,21);L(3,22,5,23,gold);
 E(8,26,3,3,iron[0]);bolt(R,E,8,26);
 P(low,25,23,27,19,31,23,33,18,30,14,35,16,38,21,37,26,32,29,28,28);
 P(red,26,21,30,25,34,21,32,15,37,19,37,23,34,26,29,27);
 S(rim,33,16,36,19,36,23,33,25);R(34,18,2,2,hot);
 S(iron[3],16,22,17,24,17,26);S(iron[3],24,22,23,24,23,26)
}
function dredgerFrame(frame,idle,variant=0){
 const t=TAU*frame/(idle?8:16),bob=Math.round(sin(idle?t:t*2)*(idle?.55:.8));
 const [dark,low,mid,red,rim,hot]=hullPalette[variant];
 const joints={feet:[],hands:[]};
 const cv=pixels(76,44,(R,E,L,P,S)=>{
  // Tail fan trails two steps behind the thorax.
  const sway=i=>Math.round(sin(t-2.4+i*.34)*(idle?1:2)),u=sway(0);
  for(let [i,x,y] of [[-1,2,10],[1,16,5],[0,8,4]]){
   let v=y+u;
   P(dark,10,15+u,x-1,v+2,x-1,v,x+1,v-2,x+5,v-2,x+7,v+1,14,12+u);
   P(mid,11,14+u,x,v+1,x+1,v-1,x+5,v-1,x+6,v+1,13,12+u);
   P(red,11,12+u,x,v,x+2,v-1,x+5,v,x+4,v+2);
   S(rim,x,v+1,x+2,v-1,x+5,v);R(x+2,v-1,2,1,hot);
   S(low,x+3,v+1,11,13+u)
  }
  // The outline of each plate shows through in the joint gap.
  const links=[[11,13],[12,16],[15,18],[19,18],[23,17],[27,17],[31,18]];
  for(let i=0;i<links.length;i++){
   let [x,y]=links[i];y+=sway(i);const r=i<2?3:i<4?4:5;
   P(dark,x-r,y+2,x-r+1,y-2,x,y-r,x+4,y-1,x+4,y+4,x-1,y+4,x-3,y+5);
   P(low,x-r+1,y+2,x-r+2,y-2,x,y-r+1,x+4,y-1,x+3,y+3,x-2,y+3);
   P(mid,x-r+1,y+2,x-r+2,y-1,x,y-r+1,x+3,y-1,x+3,y+1,x,y);
   P(red,x-r+1,y+1,x-r+2,y-1,x+1,y-r+1,x+3,y-1,x,y-2);
   S(rim,x-r+1,y+1,x-r+2,y-1,x,y-r+1,x+3,y-r+2);
   if(i>2){P(low,x,y-r+1,x-1,y-r-1,x+4,y-r+1,x+3,y-1);L(x,y-r,x+4,y-r+2,red)}
  }
  for(let i=0;i<5;i++){
   // Successive pairs pull against the ground and fold on recovery.
   const v=mod(t-i*TAU/5,TAU)/TAU,x=25+4*i,y=20+i+bob;
   const push=idle?0:v<.62?1-2*v/.62:-cos((v-.62)*Math.PI/.38);
   const rise=idle||v<.62?0:sin((v-.62)*Math.PI/.38);
   const tip=x-8+Math.round(push*3),foot=30+i-Math.round(rise*3);
   const joint=x-5+Math.round(push*1.5),knee=Math.round((y+foot)*.5-rise*2);
   L(x,y,joint,knee,dark,3);L(joint,knee,tip,foot-2,dark,2);
   joints.feet.push({x:(tip-38)*1.25-3,y:(foot-22)*1.25-4,angle:0});
   S(dark,tip,foot-2,tip,foot,tip+1,foot+1);
   L(x,y,joint,knee,mid,2);S(rim,x,y,joint,knee,tip,foot-2);R(joint-1,knee,2,1,hot)
  }
  // Far claw and fine feelers rise above the face.
  const f=bob+Math.round(sin(t+.3)*(idle?.6:2)),tip=Math.round(sin(t+.4)*2);
  joints.hands.push({x:31,y:f*1.25-4,angle:0});
  L(49,22,59,17+f,dark,4);L(50,22,59,17+f,mid,3);L(51,22,59,17+f,rim);
  P(low,57,21+f,60,16+f,63,15+f,62,17+f,67,17+f,72,21+f,74,26+f,73,32+f,70,26+f,66,23+f,64,24+f,64,22+f,61,23+f,59,25+f);
  P(mid,58,21+f,61,17+f,67,18+f,72,22+f,73,29+f,70,24+f,65,21+f,60,22+f);
  P(red,59,21+f,61,17+f,66,18+f,71,21+f,72,25+f,68,21+f,63,20+f);
  S(rim,60,19+f,62,18+f,67,19+f,71,22+f);R(62,18+f,3,1,hot);
  S(dark,55,23,59,16,59+tip,10,56+tip,6,52+tip,5,49+tip,6);
  S(rim,56,23,60,16,60+tip,10,57+tip,6,52+tip,4,49+tip,5);
  // Segmented shell and brass turret. The warm optics match the portrait.
  const y=15+bob;
  E(41,y+6,11,7,dark);E(41,y+5,10,6,mid);
  for(let i=0;i<3;i++){
   let x=31+i*4,v=y+2+i;
   P(dark,x-2,v+3,x+3,v-3,x+8,v-1,x+6,v+4,x-1,v+6);
   P(mid,x-1,v+3,x+3,v-2,x+7,v,x+4,v+3,x,v+5);
   S(red,x,v+3,x+3,v-1,x+6,v);R(x+2,v+2,1,1,brass[3])
  }
  S(iron[0],33,y+1,32,y+4,35,y+7,40,y+8,44,y+6);
  S(iron[3],32,y+1,31,y+4,34,y+7,39,y+8,44,y+6);
  for(let j=0;j<3;j++)R(33+j*3,y+(j?7:5),1,1,ivory);
  R(34,y-1,11,6,iron[0]);R(35,y+1,9,3,brass[1]);R(35,y+1,8,1,brass[4]);R(36,y+2,5,1,brass[2]);
  R(37,y-5,5,6,iron[1]);R(38,y-5,1,5,iron[3]);
  hullCrest(variant,R,E,L,P,S,39,y-8);
  R(32,y-9,15,7,iron[0]);R(33,y-8,13,5,iron[2]);R(33,y-8,13,1,iron[4]);
  R(35,y-10,7,9,brass[0]);R(35,y-9,6,7,brass[2]);R(35,y-9,6,1,brass[4]);
  R(36,y-7,3,3,brass[0]);R(37,y-7,1,2,gold);
  E(47,y-6,4,4,ink);E(47,y-6,3,3,iron[2]);E(47,y-6,2,2,gold);R(46,y-7,2,2,'#fffec2');
  // Wide, angular mask, with the eyes as the brightest feature.
  P(iron[0],41,y+7,47,y+1,54,y+3,59,y+9,57,y+12,56,y+11,54,y+14,52,y+12,49,y+13,46,y+10);
  P(low,40,y+4,45,y,48,y-1,52,y+1,52,y-1,58,y+5,59,y+9,51,y+6,47,y+6);
  P(mid,41,y+4,46,y,53,y+2,57,y+5,58,y+7,52,y+5,44,y+4);
  P(red,42,y+3,46,y,51,y+2,56,y+4,53,y+4,48,y+2);
  S(rim,42,y+3,46,y,50,y+1,54,y+3);S(low,51,y+2,48,y+5);
  R(45,y+2,2,1,hot);R(52,y+3,1,1,hot);
  L(49,y+8,51,y+9,brass[2],2);L(49,y+8,51,y+9,'#fff96a');
  R(54,y+9,2,2,brass[3]);R(54,y+9,2,1,'#fff56d');
  S(low,56,y+10,61,y+6,64,y+1,64+tip,y-5,61+tip,y-8);
  S(rim,57,y+10,62,y+6,65,y+1,65+tip,y-5,62+tip,y-8);
  // Hydraulic claw with an actual open jaw, linked to the walking gait.
  const x=45+Math.round(sin(t)*(idle?.55:2)),a=32+bob,gap=2+Math.round(cos(t)*1.1);
  joints.hands.push({x:(x-36)*1.25-3,y:(a-22)*1.25-4,angle:0});
  L(39,23+bob,x-1,a-1,iron[0],5);L(39,24+bob,x-1,a-1,iron[2],3);
  L(40,24+bob,x,a,brass[2],2);L(40,24+bob,x,a,brass[4]);
  P(iron[0],x,a,x+6,a-3,x+11,a-3-gap,x+16,a-2-gap,x+21,a+4-gap,x+15,a+1-gap,x+11,a+1-gap,x+9,a+3-gap,x+6,a+2);
  P(iron[2],x+4,a-1,x+11,a-2-gap,x+15,a-1-gap,x+19,a+2-gap,x+15,a-gap,x+11,a-gap,x+6,a+1);
  S(iron[4],x+6,a-2,x+11,a-2-gap,x+15,a-1-gap,x+18,a+1-gap);
  P(iron[0],x-1,a+1,x+5,a-1,x+10,a+2,x+11,a+1,x+14,a+4,x+18,a+4,x+23,a+2,x+19,a+6,x+15,a+8,x+7,a+7,x+1,a+4);
  P(iron[2],x,a+1,x+5,a,x+13,a+4,x+19,a+5,x+16,a+7,x+7,a+6,x+2,a+3);
  S(iron[4],x+5,a,x+12,a+4,x+18,a+5,x+21,a+3);
  for(let i=0;i<3;i++)L(x+7+i*3,a+1+i,x+4+i*3,a+4+i,brass[3],2);
  E(x,a,4,4,iron[0]);E(x,a,3,3,iron[3]);E(x,a+1,3,2,iron[1]);bolt(R,E,x,a)
 });
 cv.joints=joints;return cv
}
const dredger=[true,false].map(idle=>Array.from({length:idle?8:16},(_,i)=>dredgerFrame(i,idle)));

// Shoulder launcher. The flared exhaust, optic and red warhead are deliberately
// distinct from the thin silhouette of a rifle, even when shown in the belt.
const rocketLauncher=pixels(34,18,(R,E,L,P,S)=>{
 const [shadow,low,mid,hi,shine]=['#16223a','#22434a','#38736a','#7db57a','#d7f59a'];
 P(iron[0],6,10,15,10,15,14,12,14,11,16,7,16);
 R(8,12,3,4,iron[2]);R(9,12,2,1,iron[4]);R(12,12,2,2,brass[2]);
 P(iron[0],16,10,21,10,19,15,16,15);R(17,12,2,3,iron[2]);
 R(9,3,2,3,iron[0]);R(15,3,2,3,iron[0]);R(8,2,10,3,iron[1]);R(9,2,6,1,iron[4]);R(16,1,3,4,iron[0]);R(17,2,2,2,cy);R(18,2,1,1,ivory);
 R(3,5,24,7,shadow);R(4,5,21,6,mid);R(4,6,20,2,hi);R(5,6,18,1,shine);R(6,10,18,1,low);
 for(let j of [6,14]){R(j,5,2,7,low);R(j,6,1,2,mid)}
 for(let j=0;j<3;j++)R(8+j*2,8,1,2,shadow);
 // Rear vent.
 P(iron[0],1,3,6,5,6,11,1,13);R(1,4,2,8,iron[2]);R(1,5,2,2,iron[4]);R(4,5,1,7,brass[1]);R(4,6,1,4,brass[3]);
 R(16,5,5,7,iron[1]);for(let j=0;j<2;j++){L(17+j*3,6,15+j*3,10,brass[2]);L(18+j*3,6,16+j*3,10,brass[3])}
 R(21,4,3,9,iron[0]);R(22,4,1,8,iron[3]);R(22,5,1,2,ivory);
 R(24,6,3,5,iron[2]);R(24,6,3,2,iron[4]);
 P(rust[1],26,5,28,5,32,8,28,11,26,11);
 P('#f9423d',26,5,28,5,32,8,29,9,26,9);
 S('#ffab62',26,6,28,6,30,7);R(26,5,1,6,ivory);R(27,6,2,1,'#fff69b');R(31,8,2,1,brass[3])
});
const missile=pixels(17,9,(R,E,L,P,S)=>{
 P('#ea333b',1,1,6,3,6,5,1,7,2,4);
 R(2,3,11,3,iron[3]);R(3,3,9,1,ivory);R(5,2,2,5,brass[2]);R(6,2,1,4,brass[4]);
 P('#ef3538',10,2,12,2,15,4,12,6,10,6);
 R(10,2,1,5,ivory);R(11,3,2,1,'#ffbc62')
});
const hullIcons=hullNames.map((_,i)=>pixels(39,32,(...args)=>dredgerIcon(...args,i)));
const hullFrames=new Map();
function leviathanFrame(variant,moving,phase){
 if(!variant)return dredger[Number(moving)][phase];
 const id=variant*32+Number(moving)*16+phase;
 if(!hullFrames.has(id))hullFrames.set(id,dredgerFrame(phase,!moving,variant));
 return hullFrames.get(id)
}
// Shared grip and metal ramp, with a different silhouette for each weapon.
const weaponSprites=guns.map((def,g)=>g===3?rocketLauncher:pixels(32,18,(R,E,L,P,S)=>{
 const [d,low,mid,hi,edge]=iron,glow=def[7],wood='#914134',oak='#da7845',shine='#ffad5d';
 const handle=(x,y)=>{
  P(d,x,y,x+5,y,x+3,y+6,x-1,y+6);R(x,y+1,3,4,mid);R(x,y+2,2,1,hi)
 };
 const tube=(x,y,w)=>{
  R(x,y,w,3,low);R(x,y,w,1,hi);R(x+w-4,y-1,4,5,mid);R(x+w-3,y,2,1,edge)
 };
 const stock=(c,b)=>{
  P(c,1,7,8,7,10,10,6,10,2,13,1,13);
  S(b,2,10,2,8,8,8);R(1,7,1,7,low)
 };
 if(g===8){
  for(let i=0;i<2;i++){
   const x=3+i*9,y=2+i*6;
   R(x-1,y-1,19,6,d);R(x,y,17,4,i?hi:wood);R(x,y,16,1,i?ivory:shine);
   handle(x+1,y+2);R(x+5,y+2,5,2,low);R(x+14,y,2,4,i?glow:gold);R(x+6,y+4,4,1,mid)
  }
  return
 }
 handle(9,10);
 if(g===0){
  stock(wood,shine);tube(16,7,14);
  P(low,13,8,17,8,19,13,22,14,21,16,16,15);L(16,11,19,14,mid,2);
  R(7,5,15,6,low);R(8,6,13,3,mid);R(9,6,7,1,edge);R(14,4,3,2,hi);
  R(17,6,8,4,wood);R(17,6,7,2,oak);R(18,6,5,1,shine);R(25,4,1,4,low);R(27,7,2,3,gold);
  R(9,8,4,1,gold);R(15,7,1,4,d)
 }else if(g===1){
  stock(wood,oak);L(3,11,7,9,shine);
  R(8,5,21,6,low);R(8,5,21,2,hi);R(11,6,16,1,edge);R(9,8,18,1,mid);
  R(7,7,7,4,wood);R(8,7,5,2,oak);R(7,6,2,5,brass[2]);
  R(15,9,11,4,wood);R(16,9,9,2,shine);for(let i=18;i<25;i+=2)R(i,10,1,2,wood);
  R(27,5,2,6,mid);R(29,6,1,4,glow)
 }else if(g===2){
  stock(wood,shine);tube(12,7,19);R(6,6,13,4,mid);R(8,6,8,1,edge);R(14,8,3,5,wood);R(9,8,8,2,oak);
  R(10,3,2,4,low);R(15,3,2,4,low);R(7,2,12,3,mid);R(9,2,7,1,edge);
  R(6,1,3,5,low);R(17,1,4,5,d);R(18,2,3,3,glow);R(19,2,1,2,ivory);L(21,10,24,13,hi)
 }else if(g===6){
  R(4,4,12,9,low);R(6,2,8,3,d);R(7,2,6,1,hi);R(5,5,8,3,mid);
  for(let i=4;i<=12;i+=4){R(12,i,18,3,d);R(12,i,17,1,hi);R(14,i,6,1,edge)}
  for(let x of [12,22,27]){R(x,3,2,12,mid);R(x,4,1,6,x===22?gold:edge)}
  E(8,11,5,5,d);E(8,10,4,4,mid);E(8,10,3,3,low);bolt(R,E,8,10);
  R(22,3,2,12,brass[1]);R(22,4,2,8,gold);R(22,5,1,2,ivory)
 }else{
  R(3,5,17,7,low);R(4,6,15,4,mid);R(5,6,12,1,edge);
  R(6,7,7,4,d);R(7,8,5,2,glow);R(8,8,2,1,ivory);
  if(g===4){
   tube(15,7,13);
   for(let i=0;i<4;i++){
    R(15+i*3,4+i%2,2,9-i%2*2,'#1787b7');R(15+i*3,5+i%2,1,5,glow);R(15+i*3,6,1,2,ivory)
   }
   S(glow,13,5,17,2,19,4,23,2,26,4);E(28,8,2,2,cy);R(28,7,1,2,ivory)
  }else if(g===5){
   E(20,8,7,6,d);E(20,8,6,5,'#9534b7');E(20,8,5,4,glow);E(21,8,3,2,'#ffe7ff');
   R(13,3,3,11,hi);R(13,4,2,7,edge);R(24,3,3,11,mid);R(24,4,1,8,edge);
   R(27,6,3,5,'#bf56cf');R(28,7,2,3,glow);R(18,5,2,1,ivory)
  }else if(g===7){
   P('#33639d',14,5,24,4,29,8,24,12,14,12);
   P(glow,15,7,25,5,30,8,23,9,16,10);
   S('#d6fbff',17,8,25,6,29,8);R(16,4,2,9,hi);
   for(let a of [0,1,2]){let x=17+a*3;P('#467ba7',x,5,x+4,2,x+2,6);R(x+3,3,1,2,glow)}
   R(15,10,8,2,'#4e9de6');R(18,10,4,1,cy)
  }else{
   for(let i=0;i<8;i++){let a=i*Math.PI/4;L(19,7,19+Math.round(7*cos(a)),7+Math.round(6*sin(a)),edge,3)}
   E(20,8,7,7,mid);E(20,8,6,6,glow);E(20,8,5,5,d);E(20,8,4,4,hi);bolt(R,E,20,8);
   R(11,12,9,2,'#346e63');R(12,13,9,1,glow);S(ivory,15,6,17,4,20,3)
  }
 }
}));
// World-specific materials share role cues. Runners have wings/fins, heavies
// wear a visor, ranged enemies have a glowing focus, bosses a spiked crown.
const foes=worlds.map((w,m)=>Array.from({length:5},(_,k)=>pixels(30,28,(R,E,L,P,S)=>{
 let [low,mid,hi,glint]=[
  ['#385056','#629465','#a5ce78','#d6ee98'],['#903065','#d95385','#ff98aa','#fff3c9'],
  ['#613447','#a65343','#dc8652','#ffc487'],['#352555','#4d5489','#7996c0','#a1f6ff']
 ][m];
 const beam=k===3?'#ef89ff':k===1?'#fff257':'#ff4b4d',coat=k===2?'#b64b32':k===3?'#7241a6':w[8];
 if(k===1&&m===0){mid='#319979';hi='#75dca2';glint='#c0fb9f'}
 P(ink,9,15,20,15,22,22,18,25,11,25,8,21);
 R(10,16,11,7,coat);R(11,19,2,4,glint);R(15,19,2,3,low);R(16,19,1,1,gold);
 for(let j of [-1,1]){
  const x=15+8*j;
  L(x-j*3,20,x,16,ink,4);E(x,18,k===2?4:3,k===2?4:3,low);
  E(x,17,2,2,hi);R(x-1,16,2,1,glint);R(x,18,1,2,mid)
 }
 if(m===3){
  R(5,6,21,12,low);R(6,5,19,11,mid);R(7,5,17,4,hi);R(8,5,12,1,glint);
  R(5,9,21,7,ink);R(6,10,19,5,'#302954');R(11,16,9,2,hi);
  for(let x of [4,24]){R(x,9,3,8,mid);R(x,10,3,3,cy)}
  S(low,17,7,20,3,22,3);E(22,3,1,1,hot);R(21,2,1,1,ivory);
  R(10,7,7,1,cy)
 }else{
  if(m===2)for(let x of [7,23]){
   E(x,7,4,4,low);E(x,6,3,3,hi);E(x,7,2,2,mid)
  }
  E(15,13,10,7,low);E(15,12,10,7,mid);E(15,11,9,7,hi);
  S(glint,7,12,8,8,12,6,17,5);
  if(m===0){
   P('#3b203c',5,10,6,6,9,6,9,4,14,5,16,3,20,5,23,5,25,10,21,8,18,9,17,7,13,9,10,8);
   S('#704363',6,7,10,7,11,5,14,6,17,4,20,6);R(11,6,2,1,'#98617a');
   S(mid,6,13,8,14,7,16,10,17);R(22,15,2,2,mid);R(19,9,2,1,glint)
  }else if(m===1){
   for(let [x,y] of [[9,9],[15,6],[21,8]]){
    E(x,y,5,4,'#e97886');E(x,y-1,5,3,glint);E(x-1,y-2,3,2,ivory)
   }
   E(16,3,2,2,'#d73359');R(15,2,2,1,'#ffafa7');L(18,2,20,1,'#6edc93');
   R(8,7,2,1,cy);R(13,6,1,2,hot);R(19,7,2,1,gold);R(22,6,1,2,'#bb69ca')
  }else{
   S(low,13,5,15,7,15,11);R(13,7,4,1,mid);R(14,9,3,1,mid);
   E(16,16,5,3,glint);R(14,14,4,2,low)
  }
 }
 for(let x of [11,20]){
  E(x,12,3,3,low);E(x,12,2,3,ink);
  R(x,11,2,3,beam);R(x+1,11,1,1,ivory);
  if(m===2&&x===11){L(x-1,11,x+1,13,'#ffa198');L(x+1,11,x-1,13,'#ffa198')}
  if(k===4||k===2){let j=x===11?1:-1;L(x-j*3,9,x+j*2,10,ink)}
 }
 R(13,16,6,2,ink);R(14,16,1,1,ivory);R(17,17,1,1,ivory);
 if(m===3){R(13,16,6,1,cy);R(15,16,1,1,low)}
 if(k===1){
  P('#ee4455',3,5,11,4,15,8,9,8,12,10,6,9);S('#ff9952',4,5,10,5,14,7);R(6,6,4,1,brass[3]);
  S('#ffdc61',2,11,7,12,5,13,8,14)
 }
 if(k===2){
  E(15,7,10,5,'#903333');E(15,6,9,4,'#ef6226');R(5,7,21,3,'#9a3736');R(5,7,21,2,gold);
  S('#ffbc79',8,6,10,4,15,3,19,4);R(14,3,3,5,gold);R(15,3,1,4,ivory);
  R(9,19,13,3,'#e9622b');R(13,19,5,3,gold)
 }
 if(k===3){
  for(let x of [5,24]){E(x,12,2,4,'#6c318d');R(x,10,1,4,beam)}
  L(22,12,25,24,ink,2);R(23,16,2,2,gold);E(23,11,3,3,'#6c318d');E(23,11,2,2,beam);R(23,10,1,2,ivory);
  S('#fff5d4',7,8,11,7,16,8,21,7)
 }
 if(k===4){
  P(brass[1],6,2,11,5,15,1,20,5,24,2,23,8,7,8);S(gold,7,3,12,6,15,2,19,6,23,3);
  R(7,6,17,2,gold);R(8,6,5,1,ivory);E(15,6,2,2,'#a6254a');R(14,5,2,2,hot);R(14,5,1,1,ivory);
  for(let x of [5,22]){R(x,17,4,4,brass[0]);R(x,17,4,2,gold)}
 }
})));
// Compact floating gun cradle. Recoil affects only the barrel.
const gunCradle=pixels(26,20,(R,E,L,P,S)=>{
 P(iron[1],2,9,6,4,20,4,24,9,22,15,4,15);
 P(iron[3],3,8,8,5,18,5,23,8,20,12,6,12);
 E(13,7,7,5,brass[1]);E(13,6,6,4,brass[3]);R(10,5,6,1,ivory);
 for(const x of [3,18]){
  R(x,8,5,6,ink);R(x,8,5,2,'#fb7449');R(x+1,13,3,2,'#358ed2');R(x+1,15,3,2,cy);R(x+2,17,1,1,ivory)
 }
 R(9,9,8,5,iron[1]);R(10,10,6,2,cy);R(12,10,2,1,ivory)
});
const houndBody=[0,1,2,3].map(n=>pixels(23,16,(R,E,L,P,S)=>{
 const a=n===1?2:n===3?-2:0;
 E(11,7,7,5,'#633845');E(11,6,7,4,'#e0803e');E(11,6,5,3,'#ffe4b8');
 L(6,7,2,4+a,'#fdc366',2);
 for(const j of [-1,1]){
  const x=11+j*(4+a),y=12+(n===0?j:n===2?-j:0);
  R(x-1,8,3,y-8,'#af5939');R(x-1,y,4,2,ivory)
 }
 R(6,5,12,2,'#dd315f');R(10,6,3,3,gold)
}));
const turretBase=pixels(23,19,(R,E,L,P,S)=>{
 for(let j of [-1,1]){
  const a=11+j*8;
  L(11,7,a,14,iron[0],4);L(11,7,a,14,iron[3],2);L(11,7,a,13,gold);
  R(a-2,14,5,3,iron[1]);R(a-2,14,5,1,gold);R(a-1,15,2,1,iron[3])
 }
 R(8,2,7,9,iron[1]);R(9,3,4,5,iron[3]);R(10,3,1,4,ivory);
 E(11,10,7,6,iron[0]);E(11,9,6,5,brass[1]);E(11,8,6,4,gold);
 R(8,13,7,4,iron[1]);R(9,14,5,2,iron[3]);R(9,14,4,1,gold);
 R(7,9,9,3,iron[1]);R(9,10,5,1,cy);R(7,6,8,1,brass[4])
});

const puddle=pixels(42,42,(R,E,L,P,S)=>{
 E(21,21,19,19,'#356654');E(21,21,18,18,'#81e757');
 for(let k=0;k<11;k++){
  const x=21+Math.round(cos(2.4*k)*15),y=21+Math.round(sin(2.4*k)*15);
  E(x,y,4,4,'#64b84e');E(x,y,3,3,'#91ef5c')
 }
 E(21,21,16,16,'#4aaa51');E(21,21,14,14,'#3e8351');
 S('#c3ff66',6,14,8,10,13,7);S('#abf354',33,27,31,31,26,33);
 for(const [x,y] of [[11,23],[16,27],[28,12],[30,17],[21,9],[24,25]]){
  E(x,y,2,2,'#307450');E(x,y-1,2,1,'#8bdb46');R(x-1,y-2,2,1,'#c5fd82')
 }
},null);
