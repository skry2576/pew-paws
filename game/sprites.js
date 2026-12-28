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
// A frontal portrait is drawn separately: antennae, two unequal pincers and the
// light on the central crown must stay legible even in the 32px combat HUD.
function dredgerIcon(R,E,L,P,S){
 const [dark,mul,red,fire,coral,light]=rust;
 for(let j of [-1,1]){
  let x=n=>19+j*n;
  S(dark,x(4),16,x(9),5,x(13),2,x(17),2);
  S(coral,x(4),15,x(10),5,x(13),3,x(16),3);
  R(x(16),2,2,1,brass[3])
 }
 E(19,7,5,4,iron[0]);E(19,6,4,3,iron[3]);E(19,7,3,3,iron[1]);
 E(19,7,2,2,brass[2]);R(18,5,2,3,brass[4]);
 P(dark,6,14,10,10,15,10,18,8,21,8,27,11,32,14,30,21,25,25,22,24,19,28,16,24,13,25,8,21);
 for(let j of [-1,1]){
  let x=n=>19+j*n;
  P(red,x(1),10,x(7),10,x(13),8,x(11),14,x(14),17,x(9),17,x(1),20);
  P(fire,x(3),12,x(9),11,x(12),9,x(9),13,x(11),14,x(6),14);
  S(light,x(5),11,x(8),11,x(11),10);
  P(iron[0],x(2),19,x(9),16,x(8),21,x(3),23);
  P('#fa742b',x(2),20,x(8),17,x(7),20,x(3),21);
  L(x(3),20,x(7),18,'#ffde32');L(x(4),20,x(6),19,brass[4]);
  S(iron[3],x(7),22,x(5),24,x(5),26);
  R(x(10),14,1,1,brass[3])
 }
 P(mul,10,15,13,10,19,8,24,10,28,15,23,15,19,20,15,16);
 P(fire,11,14,15,10,19,9,23,10,27,14,22,13,19,18,16,14);
 S(coral,12,13,15,11,19,10,22,10,25,12);S(light,14,12,17,10,19,10);
 S(brass[2],19,11,19,16);R(19,11,1,2,brass[4]);R(18,21,3,2,red);R(19,21,1,3,coral);
 // Steel and enamel jaws framing the portrait.
 P(iron[0],2,20,4,15,9,14,6,18,8,22,11,20,12,18,14,21,12,27,8,30,4,28);
 P(iron[2],2,21,4,16,8,15,5,19,8,24,11,22,12,20,12,25,8,28,4,27);
 S(iron[4],3,21,4,17,7,15);S(iron[3],9,25,12,21);S(brass[3],3,22,5,24);
 bolt(R,E,7,26);
 P(mul,26,23,27,19,30,24,33,18,31,14,35,16,37,21,35,27,31,29,28,28);
 P(fire,27,21,30,26,35,21,32,15,36,18,36,23,33,27,29,27);
 S(coral,33,16,36,20,35,23,33,25);R(34,18,2,2,light);R(30,26,2,1,light)
}
// Eight articulated poses; the front follows the stride while the tail lags.
function dredgerFrame(frame,idle){
 const t=TAU*frame/8;
 return pixels(70,42,(R,E,L,P,S)=>{
  const [dark,mul,red,fire,coral,light]=rust;
  const bob=Math.round(sin(t)*(idle?.55:1.1));
  // Distant pincer and antennae behind the head.
  let far=bob+Math.round(sin(t+.4)*(idle?.6:2));
  P(dark,40,21,48,14+far,57,14+far,60,17+far,48,18+far,45,22);
  L(45,17+far,52,15+far,fire,2);R(51,15+far,2,1,light);
  P(mul,54,18+far,56,14+far,59,13+far,58,15+far,62,15+far,66,18+far,68,23+far,67,28+far,65,23+far,61,20+far,59,21+far,59,19+far,56,21+far);
  P(fire,55,18+far,57,15+far,61,16+far,65,18+far,67,22+far,67,25+far,64,20+far,60,18+far,57,18+far);
  S(coral,56,16+far,60,16+far,64,18+far,66,21+far);R(59,16+far,3,1,light);
  const tip=Math.round(sin(t+.4)*2);
  S(dark,49,21,54,14,55+tip,9,54+tip,6,51+tip,4,47+tip,4);
  S(coral,50,21,55,14,56+tip,9,55+tip,6,51+tip,3,48+tip,3);
  // Farther legs move a half step ahead of the visible legs.
  for(let i=0;i<4;i++){
   let u=22+4*i,v=14+i+Math.round(cos(t+i)*1.5);
   S(mul,u,15+i,u+3,v-4,u+7,v-3,u+9,v);S(coral,u+2,v-3,u+4,v-4,u+6,v-3)
  }
  // Fan and curved tail. A dark rim separates each of the seven plates.
  let q=Math.round(sin(t-2)*(idle?1:2));
  for(let [x,y] of [[2,10+q],[6,5+q],[13,6+q]]){
   P(mul,10,14+q,x-1,y+2,x,y-1,x+3,y-2,x+5,y,11,13+q);
   P(fire,10,12+q,x,y+1,x+1,y-1,x+3,y-1,x+4,y,10,11+q);
   S(coral,x,y+1,x+1,y-1,x+3,y-1);R(x+1,y-1,1,1,light)
  }
  const links=[[9,12],[10,14],[13,15],[16,15],[20,15],[24,16],[28,17]];
  for(let i=0;i<links.length;i++){
   let [x,y]=links[i];y+=Math.round(sin(t-2+i*.34)*(idle?1:2));
   let r=i<3?3:4;
   P(dark,x-r,y+2,x-r+1,y-2,x+1,y-r,x+4,y-1,x+3,y+4,x,y+3,x-2,y+5);
   P(red,x-r+1,y+2,x-r+1,y-1,x+1,y-r+1,x+3,y-1,x+2,y+2,x,y+1);
   S(coral,x-r+1,y,x-1,y-r+2,x+1,y-r+1,x+2,y-r+2);
   R(x-1,y-2,1,1,light);R(x+1,y,1,1,mul);
   if(i>2)S(fire,x-1,y-3,x-2,y-5,x+3,y-3)
  }
  for(let i=0;i<5;i++){
   const wave=t+i*2.32,x=23+i*4,y=17+i+Math.round(bob*.5);
   let u=x-5+Math.round(sin(wave)*(idle?.3:2)),v=y+4,foot=v+6-Math.round(Math.max(0,cos(wave))*(idle?0:3));
   L(x,y,u,v,dark,3);L(u,v,u-3,foot-2,dark,2);S(dark,u-3,foot-2,u-3,foot,u-2,foot+1);
   S(fire,x,y+1,u+1,v,u-2,foot-2);R(u,v,2,1,light);R(u-2,foot-1,1,1,red)
  }
  // Thorax, articulated breast plates and optics.
  E(36,19+bob,10,6,dark);E(36,18+bob,9,5,red);
  for(let i=0;i<3;i++){
   let x=28+i*4,y=16+i+bob;
   P(dark,x-2,y+3,x+2,y-2,x+8,y,x+4,y+4,x,y+5);
   P(red,x-1,y+3,x+2,y-1,x+6,y,x+3,y+3,x,y+4);
   S(coral,x,y+2,x+2,y,x+4,y);R(x+2,y+2,1,1,brass[3])
  }
  // Brass sentry, lens and braided hydraulic hose.
  const y=12+bob;
  L(28,y+1,32,y+5,iron[0],3);L(32,y+5,40,y+5,iron[0],3);
  S(iron[3],28,y+2,33,y+6,39,y+6);for(let j=0;j<4;j++)R(31+j*2,y+(j?6:5),1,1,ivory);
  R(30,y+2,10,4,iron[1]);R(31,y+3,8,2,iron[2]);R(31,y,9,5,iron[0]);R(32,y+1,7,2,brass[2]);R(32,y+1,6,1,brass[4]);
  R(33,y-4,4,5,iron[1]);R(34,y-4,1,4,iron[3]);
  R(30,y-7,12,6,iron[0]);R(31,y-6,10,4,iron[2]);R(31,y-6,11,1,iron[4]);
  R(32,y-8,6,7,brass[0]);R(32,y-7,5,5,brass[2]);R(32,y-7,5,1,brass[4]);R(34,y-5,2,2,brass[0]);R(34,y-5,1,1,ivory);
  E(42,y-4,3,3,ink);E(42,y-4,2,2,brass[1]);R(41,y-5,3,3,brass[3]);R(42,y-5,1,2,'#fffec2');
  // Deep visor and twin yellow slits.
  P(iron[0],38,y+8,42,y+4,51,y+6,54,y+11,52,y+12,52,y+14,49,y+12,47,y+14,44,y+11,40,y+11);
  P(mul,37,y+6,40,y+2,43,y+1,46,y+3,47,y+1,53,y+6,54,y+10,48,y+8,44,y+7);
  P(fire,38,y+5,41,y+2,46,y+4,47,y+3,52,y+6,53,y+8,47,y+6,43,y+6);
  S(coral,39,y+4,42,y+2,46,y+4,49,y+4,52,y+7);
  S(mul,46,y+4,44,y+6);R(41,y+3,2,1,light);R(47,y+5,1,1,brass[4]);
  L(45,y+9,47,y+10,brass[2],2);L(45,y+9,47,y+10,'#ffff71');R(50,y+10,2,1,'#fff56d');
  S(mul,51,y+10,55,y+7,58,y+2,58+tip,y-3,56+tip,y-5);S(coral,52,y+10,56,y+7,59,y+2,59+tip,y-3);
  // Near claw: two jaws move around a fixed brass pivot.
  const x=42+Math.round(sin(t)*(idle?.5:2)),a=29+bob,gap=2+Math.round(cos(t)*1.1);
  L(37,21+bob,x-1,a-1,iron[0],5);L(37,22+bob,x-1,a-1,iron[2],3);
  L(38,22+bob,x,a,brass[2],2);L(38,22+bob,x,a,brass[4]);
  P(iron[0],x,a,x+6,a-3,x+10,a-3-gap,x+15,a-1-gap,x+19,a+3-gap,x+14,a+1-gap,x+10,a+1-gap,x+8,a+3-gap,x+6,a+2);
  P(iron[2],x+4,a-1,x+10,a-2-gap,x+14,a-1-gap,x+17,a+1-gap,x+10,a-gap,x+6,a+1);
  S(iron[4],x+6,a-2,x+10,a-2-gap,x+14,a-1-gap,x+16,a-gap);
  P(iron[0],x-1,a+1,x+5,a-1,x+10,a+2,x+10,a+1,x+13,a+3,x+17,a+3,x+21,a+1,x+18,a+5,x+14,a+7,x+7,a+7,x+1,a+4);
  P(iron[2],x,a+1,x+5,a,x+13,a+4,x+18,a+4,x+15,a+6,x+7,a+6,x+2,a+3);
  S(iron[4],x+5,a,x+12,a+4,x+17,a+4,x+20,a+2);
  for(let i=0;i<3;i++)L(x+6+i*3,a+1+i,x+4+i*3,a+3+i,brass[3],2);
  E(x,a,4,4,iron[0]);E(x,a,3,3,iron[3]);E(x,a+1,3,2,iron[1]);bolt(R,E,x,a)
 })
}
const dredger=[true,false].map(idle=>Array.from({length:8},(_,i)=>dredgerFrame(i,idle)));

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
// Portraits also form the top layer of the walking sprites, except for the
// dredger whose face-on icon and long three-quarter view use different poses.
function portrait(h,blink=false){
 if(h===3)return pixels(39,32,dredgerIcon);
 return pixels(39,32,(R,E,L,P,S)=>{
  const blush='#ff8291',cream='#ffefd3',coal='#241934',milk='#fff7e5',shade='#cb98a3',fur='#43315a';
  function eye(x,y,col,glow=false){
   if(blink){S(glow?col:coal,x-1,y+1,x+1,y+2,x+3,y+1);return}
   E(x+1,y+1,2,3,'#1c132e');R(x,y,3,4,col);R(x,y+3,2,1,glow?'#fff9a8':'#866396');
   R(x,y,2,2,'#fffce4');R(x+1,y+1,1,1,col)
  }
  function smile(x,y,nose){
   R(x-1,y,3,1,nose);R(x,y+1,1,1,nose);
   S(coal,x-3,y+2,x-2,y+3,x-1,y+3,x,y+2,x+1,y+3,x+2,y+3,x+3,y+2)
  }
  if(h===0){
   const purple='#632784',lilac='#b656d9',rim='#f497f2';
   for(let j of [-1,1]){
    let x=n=>19+n*j;
    P(coal,x(4),10,x(11),2,x(13),2,x(14),13,x(11),15);
    P(purple,x(6),10,x(12),3,x(13),13);
    P('#dd699b',x(8),9,x(12),5,x(12),12);
    S(lilac,x(6),9,x(11),3,x(12),3);
    R(x(12),5,1,3,blush)
   }
   E(19,18,15,11,'#49205b');E(19,17,15,11,purple);
   E(19,16,14,10,'#9039ad');E(19,15,13,9,lilac);
   P('#8d34ac',5,18,9,12,14,9,19,8,26,9,32,15,33,20,26,26,12,26);
   S(rim,7,13,10,10,15,8,19,7,22,7);R(11,9,3,1,'#ffd5f2');
   E(19,20,12,8,'#441b5b');E(19,20,11,7,'#2a1b42');E(20,21,10,6,'#342346');
   P(coal,11,18,19,14,27,17,22,16,20,19,18,17,16,18);
   S(lilac,8,21,11,25,15,27,21,28,27,26,30,23);
   E(19,11,3,3,'#63315c');E(19,10,3,3,brass[3]);E(20,9,2,2,'#a847bf');R(17,9,1,2,ivory);R(21,12,1,1,brass[4]);
   for(let x of [14,24])eye(x,18,'#ffbf27',true);
   for(let j of [-1,1]){
    L(20+j*9,22,20+j*13,21,cream);L(20+j*9,23,20+j*12,24,'#e0abbc');
    R(20+j*8,21,2,1,'#9a507b')
   }
   R(19,22,3,1,blush);S(milk,18,23,19,24,20,23,21,24,22,23)
  }else if(h===1){
   const lime='#c6ff35',a='#7771ab',v='#554980',deep='#282344';
   P(deep,24,14,15,6,8,2,3,2,1,5,3,9,12,11,18,16);
   P(v,23,13,14,7,7,3,3,3,2,5,4,7,12,8);
   S(a,3,4,6,3,12,6,16,9);L(10,5,7,9,lime,2);L(14,7,11,10,lime);
   P(v,20,12,12,11,5,13,1,17,2,21,6,21,11,18,21,17);
   P(deep,18,13,11,12,4,15,2,18,3,20,7,19,13,16);
   S(a,3,16,7,13,12,12);L(9,13,10,17,lime,2);
   E(23,20,13,9,deep);E(23,19,12,9,v);E(24,19,11,8,deep);
   P(fur,13,19,13,15,18,12,23,11,29,12,33,16,29,15,26,17,25,15,21,18,21,16);
   S(a,15,14,19,11,25,10,30,12);S(v,15,18,17,14,21,12);
   E(24,24,10,5,shade);E(25,24,10,4,cream);E(24,23,5,3,milk);
   eye(19,18,lime,true);eye(28,18,lime,true);
   R(15,22,4,2,blush);R(32,22,3,2,blush);smile(25,22,'#e06e84');
   S(lime,12,18,13,21,15,24);R(11,19,2,2,'#ffffab')
  }else if(h===2){
   E(19,5,7,4,coal);E(18,4,5,3,fur);S('#806584',14,4,16,2,19,2);R(18,4,2,4,coal);
   R(15,7,9,3,brass[1]);R(15,7,8,2,brass[3]);R(16,7,3,1,milk);
   for(let x of [8,30]){E(x,12,5,5,coal);E(x,11,4,4,fur);E(x,12,3,3,'#80506b');S('#a57581',x-2,11,x,9,x+2,10)}
   E(19,19,15,11,'#a97183');E(19,18,15,11,'#e8bfba');E(19,17,14,10,cream);E(20,16,12,8,milk);
   for(let j of [-1,1]){
    let x=20+j*6;
    E(x,18,4,4,fur);E(x-j,17,3,4,coal);R(x,20,3,1,'#573354');
    eye(x-1,16,'#492f4d');R(x+j*5-2,22,4,2,blush);R(x+j*5-1,22,2,1,'#ffb6ac')
   }
   E(20,22,5,4,cream);smile(20,21,coal);R(19,21,1,1,fur);
   S('#c18c8c',14,27,18,28,23,28,26,27)
  }else{
   const brown='#9f4d44',ginger='#e6884c',sand='#ffc378',nav='#222249',sky='#48528e';
   E(20,20,14,10,brown);E(20,19,13,9,ginger);E(20,19,12,8,sand);
   for(let j of [-1,1]){
    let x=19+j*13;
    E(x,16,4,5,brown);E(x,15,4,4,ginger);R(x-1,14,3,3,brown);L(x-2,13,x+1,12,sand)
   }
   P(cream,17,14,23,15,24,19,30,21,30,26,25,29,15,29,11,24,15,21,18,20);
   eye(13,17,'#53303d');eye(26,17,'#53303d');
   L(11,15,16,16,brown);L(25,16,30,15,brown);
   E(21,26,8,4,shade);E(21,26,7,3,coal);R(19,27,4,2,'#f27f91');
   for(let x of [16,26]){E(x,23,5,3,cream);R(x-1,23,1,1,'#c58067');R(x+1,24,1,1,'#c58067');R(x,26,2,2,milk)}
   E(21,21,3,2,coal);R(19,20,3,1,'#76536c');
   P(nav,6,10,9,6,18,2,24,2,33,7,33,11,29,15,10,14);
   P(sky,7,10,10,6,18,3,24,3,32,7,32,10,24,7,13,11);
   S('#8a94cc',9,8,14,5,20,3,24,3,29,6);R(8,11,24,2,brass[2]);R(10,11,21,1,brass[4]);
   P(iron[0],12,13,32,12,30,14,24,15,18,15);R(19,14,8,1,'#554068');
   E(20,9,4,4,nav);E(20,7,1,1,brass[4]);R(20,7,1,5,brass[3]);S(brass[3],17,9,18,11,22,11,23,9);R(18,8,5,1,brass[2])
  }
 })
}
const faceSprites=heroes.map((_,i)=>portrait(i));
const blinkFaces=heroes.map((_,i)=>i===3?faceSprites[i]:portrait(i,true));

function actorFrame(h,pose){
 const phase=TAU*pose/8,step=pose<8?sin(phase):0,up=pose<8?Math.round(Math.abs(step)*2):pose===9?1:0;
 let x=26,y=33-up,r=[8,8,12,0,10][h];
 const [robe,fold,trim,paw]=[
  ['#752e99','#492058','#ff64b7','#493256'],['#333262','#20163a','#ccff33','#fff0d2'],
  ['#ffefd0','#c98d96','#f8cb91','#403152'],[],['#393f77','#222144','#ffc744','#fff0d2']
 ][h];
 const layer=pixels(52,48,(R,E,L,P,S)=>{
  if(h===0){
   const k=Math.round(step*1.5)+(pose===9?2:0);
   S('#2b173c',21,39,11,40,6,38,4,35+k,5,32+k,8,31+k,10,32+k);
   S('#694372',19,38,11,39,6,37,5,35+k,6,33+k,8,32+k);
   P(fold,25,y-5,13,y-4,6,y+1+k,2,y+2+k,7,y+5+k,17,y+6,23,y+4);
   P(robe,21,y-5,15,y-4,7,y+1+k,4,y+2+k,12,y+3,20,y+2);
   S(trim,5,y+2+k,9,y+1+k,14,y-3,19,y-4);S('#aa4ad2',5,y+4+k,13,y+4,16,y+3)
  }
  if(h===1){E(17,y+5,4,4,'#b689ac');E(16,y+4,3,3,ivory)}
  if(h===4){E(15,y+4,4,2,'#bd6939');E(14,y+3,3,2,'#ffb070')}
  for(let j of [-1,1]){
   let px=x+j*(r-4)+Math.round(step*j*3),py=43-Math.round(Math.max(0,step*j)*4);
   E(px,py-3,3,4,ink);E(px,py-2,2,3,fold);E(px+1,py,4,2,ink);E(px+1,py-1,3,2,h===1?'#91c24a':paw);
   R(px,py-2,3,1,h===1?trim:h===2?'#916383':h===0?'#976296':ivory);
   if(h===1){R(px-2,py,7,1,ivory);R(px,py-2,1,2,'#4c446e')}
  }
  E(x,y,r,8,fold);E(x,y-1,r-1,7,robe);R(x-r+2,y+4,2*r-4,2,fold);
  if(h===0){
   R(20,y+1,13,2,'#27142d');R(25,y+1,4,3,brass[2]);R(26,y+2,2,1,fold);R(20,y-5,2,5,'#c34abe');
   S(trim,22,y-4,26,y-2,30,y-5);R(26,y-2,2,2,gold)
  }else if(h===1){
   R(25,y-4,2,10,fold);R(26,y-3,1,8,trim);R(19,y+2,3,2,trim);R(31,y+2,3,2,trim);R(21,y-3,10,1,'#7775ba')
  }else if(h===2){
   E(x+1,y+1,10,6,'#fff7da');R(x,y+2,2,1,fold);
   P('#42385e',14,y+2,22,y+4,30,y+4,38,y+2,36,y+7,29,y+8,23,y+8,16,y+7);
   for(let j=0;j<6;j++)L(15+j*4,y+3,17+j*4,y+5,trim,2);
   for(let j=0;j<5;j++){R(18+j*4,y+6,2,4,brass[1]);R(18+j*4,y+6,1,4,trim)}
  }else{
   R(26,y-3,1,9,fold);S('#fff0d6',20,y-4,26,y+1,33,y-4);
   for(let j=0;j<2;j++)for(let k=0;k<2;k++)R(23+j*6,y+1+k*3,2,1,brass[3])
  }
  for(let j of [-1,1]){
   const u=x+j*r+Math.round(step*j*2),v=y+1+Math.round(step*j*3);
   E(u,v-2,4,4,ink);E(u,v-1,3,4,h===2?paw:robe);
   if(h!==2)R(u-3,v-1,7,2,trim);
   E(u,v+2,4,3,ink);E(u,v+2,3,3,paw);R(u-2,v,3,1,h===2||h===0?'#7f5779':'#ffffff');
   if(h===2&&j<0){R(u-1,v+2,3,2,'#fc8195');for(let k=-2;k<=2;k+=2)R(u+k,v,1,1,'#ff9d9f')}
  }
 });
 const c=layer.getContext('2d');c.imageSmoothingEnabled=false;
 c.drawImage(pose===10?blinkFaces[h]:faceSprites[h],h===1?3:7,h===2?Math.max(-1,1-up):1-up);
 return layer
}
const actorFrames=heroes.map((_,h)=>h===3?null:Array.from({length:11},(_,j)=>actorFrame(h,j)));
function drawActor(c,p,t){
 const moving=p.motion>.1;
 const h=p.h,phase=moving?Math.floor(mod(p.walk,TAU)*8/TAU):Math.floor(t*5)%8;
 if(h===3){
  pic(c,dredger[Number(moving)][phase],-3,-4,1.25);
 }else{
  const pose=moving?phase:mod(t+p.id,4.3)>4.16?10:8+Number(sin(t*3)>0);
  pic(c,actorFrames[h][pose],0,-14,1.5)
 }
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
const turretBase=pixels(23,19,(R,E,L,P,S)=>{
 for(let j of [-1,1]){
  const a=11+j*8;L(10,9,a,14,iron[0],3);L(10,9,a,14,iron[3]);R(a-2,14,5,3,iron[1]);R(a-2,14,5,1,gold)
 }
 E(11,9,7,6,iron[0]);E(11,8,6,5,brass[1]);E(11,7,6,4,gold);
 R(7,9,9,3,iron[1]);R(9,10,5,1,cy);R(7,5,8,1,brass[4])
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
