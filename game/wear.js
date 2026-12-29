// Independent pixel layers for buildings, pickups, run rules and equipment.
const labs=[false,true].map(open=>pixels(42,44,(R,E,L,P,S)=>{
 const a=open?'#ffe477':'#68ffce',b=open?'#ff813a':'#1fc7be',roof='#8e4ead';
 // Foundation, masonry, two vertical tanks and their pipes.
 R(3,37,36,4,'#413467');R(5,36,32,2,'#998ab6');R(7,19,28,17,'#514174');R(9,18,24,17,'#796494');
 for(const x of [4,33]){
  R(x,11,5,25,ink);R(x+1,12,3,23,'#71678d');R(x+1,21,3,9,b);R(x+2,22,1,6,ivory);
  R(x,12,5,2,'#b4a6c6');R(x,30,5,2,'#b4a6c6');R(x,20,5,1,ink)
 }
 R(29,6,5,12,ink);R(30,6,3,11,'#6b5b89');R(29,6,6,2,ivory);
 P(ink,2,20,8,12,32,12,40,20,39,24,3,24);
 P(roof,4,19,9,13,31,13,37,19);R(4,19,34,3,'#b65eae');
 for(let i=0;i<8;i++){R(5+i*4,19,2,4,i%2?'#685098':'#f9a5db');R(5+i*4,22,2,1,ivory)}
 R(15,24,12,13,ink);R(16,25,10,12,open?'#ffe6ac':'#294263');R(18,25,1,12,b);
 if(!open){R(21,25,1,12,ink);R(20,29,3,3,ink);R(20,30,3,1,a)}
 else{R(19,25,6,10,'#ffb755');R(20,26,1,7,ivory);R(18,35,8,2,ivory)}
 for(let x of [9,28]){R(x,25,5,8,ink);R(x+1,26,3,5,a);R(x+1,27,2,1,ivory)}
 R(13,37,16,2,'#d7c3dc');R(12,39,18,2,'#796ca0');R(12,39,18,1,'#f3e1ec');
 E(21,12,9,9,ink);E(21,12,8,8,'#332454');E(21,12,7,7,'#1e183d');
 // Potion sign with a luminous double helix.
 for(let j=-5;j<=5;j++){
  const dx=Math.round(3.7*Math.sin(j*.54));if(j%2===0)L(21-dx,12+j,21+dx,12+j,'#ad83dd');
  R(20+dx,12+j,2,1,a);R(21-dx,12+j,2,1,'#fc9adb')
 }
 R(17,4,5,1,ivory);R(16,5,2,1,ivory)
}));
const echoSpirit=pixels(19,21,(R,E,L,P,S)=>{
 E(9,9,7,7,'#82a1ef');P('#82a1ef',2,9,16,9,15,18,12,15,9,18,7,15,2,18);
 E(8,8,6,6,'#96fcff');E(8,9,5,3,'#493a80');R(6,8,1,3,ivory);R(10,8,1,3,ivory);R(6,4,4,1,ivory)
});
const allyBud=pixels(24,24,(R,E,L,P,S)=>{
 P('#5de1c7',10,12,3,9,2,3,9,5,12,9,16,3,22,2,20,9,14,12);E(12,15,8,6,'#ffae70');E(12,14,7,5,'#ffe47c');
 R(8,12,2,4,ink);R(15,12,2,4,ink);R(11,16,3,1,'#a45565');R(7,17,2,1,'#ff7789');R(16,17,2,1,'#ff7789');R(5,8,3,1,ivory)
});
const redCharge=pixels(18,18,(R,E,L)=>{
 E(8,10,6,6,'#983456');E(8,9,5,5,'#f3465b');R(7,4,3,4,ink);R(7,6,2,5,ivory);R(7,12,2,2,ivory);L(9,4,13,1,gold);R(13,1,2,2,ivory)
});
const crest=pixels(16,11,(R,E,L,P)=>{P(gold,1,3,5,6,8,1,11,6,14,3,13,9,3,9);R(7,5,2,2,ivory);R(4,8,9,1,'#ef804c')});
const artifactIcons=artifacts.map(([,name,,a],i)=>pixels(22,22,(R,E,L,P,S)=>{
 const v='#fff9e5',d='#584983';
 function gem(x,y,r,col=a){P(col,x,y-r,x+r,y,x,y+r,x-r,y);R(x-1,y-r+2,2,2,v)}
 function eye(x,y){E(x,y,3,3,a);R(x-1,y-2,2,4,ink);R(x-1,y-2,1,2,v)}
 switch(i){
  case 0:gem(11,11,8);gem(11,11,5,d);S(v,7,11,10,14,16,7);break;
  case 1:P(a,3,6,8,10,11,5,14,10,19,6,16,17,6,17);R(6,15,11,2,v);gem(11,11,3,'#ea6b46');break;
  case 2:for(const [x,y] of [[7,7],[15,6],[7,15],[15,14]])gem(x,y,3);break;
  case 3:P(a,4,3,17,3,13,8,16,10,9,19,11,12,7,10);S(v,8,4,11,7,8,9,13,11,10,17);break;
  case 4:P(a,3,5,11,2,18,5,17,13,11,19,5,13);P('#e88637',11,5,16,6,15,13,11,16);R(10,6,2,8,v);R(7,9,8,2,v);break;
  case 5:for(let j of [4,11,18]){E(j,8,2,3,a);R(j-2,13,5,4,d);R(j-1,13,3,3,a)}break;
  case 6:for(let y of [5,9,13,17]){R(2+(y%8),y,12,3,a);R(3+y%8,y,6,1,v)}break;
  case 7:P(a,2,6,9,8,11,13,14,5,20,3,18,11,12,14,12,19,9,19,9,15,4,13);S(v,4,9,10,13,17,7);break;
  case 8:E(11,10,7,7,a);P(a,4,9,18,9,17,18,13,15,11,18,8,15,4,18);R(8,8,2,5,ink);R(13,8,2,5,ink);break;
  case 9:E(10,12,7,7,a);R(9,4,4,3,d);S(gold,12,4,16,3,19,6);R(6,8,3,2,v);gem(17,4,2,gold);break;
  case 10:for(let j of [-1,1]){L(4,11-j*7,17,11+j*7,a,2);R(3,10-j*7,3,2,v);R(16,10+j*7,3,2,v)}gem(11,11,3,gold);break;
  case 11:P(a,3,7,7,4,11,7,15,4,19,7,18,12,11,19,4,12);S(ink,11,7,9,10,13,12,11,18);R(5,6,3,2,v);break;
  case 12:E(11,9,8,7,a);R(6,12,11,6,a);for(let x of [7,15])E(x,9,2,2,ink);for(let x of [8,11,14])R(x,15,1,4,ink);break;
  case 13:for(let x of [7,15]){P(x===7?d:a,x-4,4,x,8,x+3,4,x+4,14,x,18,x-4,14);R(x-2,10,4,2,v)}break;
  case 14:for(let j of [-1,1]){P(a,10,11,11+j*9,3,11+j*9,10,11+j*5,12,11+j*8,17,11+j*4,18);L(11+j*3,10,11+j*7,7,v)}R(10,6,3,12,d);break;
  case 15:E(11,11,8,8,a);E(11,11,6,6,d);R(8,6,7,2,v);R(13,7,2,4,v);R(10,10,4,2,v);R(10,12,2,2,v);R(10,15,2,2,v);break;
  case 16:E(11,13,5,5,a);for(let [x,y] of [[4,9],[9,5],[14,5],[18,9]])E(x,y,2,2,a);R(10,11,2,3,v);break;
  case 17:P(d,1,11,7,6,15,6,21,11,15,16,7,16);eye(11,11);S(v,3,10,9,5,15,6,19,9);break;
  case 18:P(a,2,17,11,3,19,17);P(d,8,17,11,12,14,17);R(10,3,2,6,v);R(6,17,11,2,v);break;
  case 19:E(11,11,8,8,a);E(11,11,6,6,d);R(1,4,8,6,ink);P(v,3,3,3,10,10,10);gem(11,12,3);break
 }
}));
// Each talent has a 24 px pin used in the class tab and on the harness.
const talentPins=skillTrees.map((tree,h)=>tree.map((_,j)=>pixels(24,24,(R,E,L,P,S)=>{
 const a=heroes[h][4],v='#fff4db',d='#534275',f='#ff5c76',b='#4b9bda';
 function spark(x,y){R(x-3,y,7,1,v);R(x,y-3,1,7,v);R(x-1,y-1,3,3,gold)}
 function paw(x,y,r){
  E(x,y,r,r-1,a);E(x,y-1,r-2,r-3,v);
  for(let i=-1;i<=1;i++)E(x+i*5,y-9+Math.abs(i)*2,2,3,a)
 }
 function tower(x,y){
  R(x-4,y-1,9,5,d);R(x-5,y+3,11,2,'#9487b3');R(x-2,y-6,4,6,'#d29e69');
  R(x-4,y-9,9,6,a);R(x-3,y-9,5,2,'#ffdc85');R(x+3,y-8,5,3,'#847c99');R(x+7,y-9,2,5,v);R(x-3,y,5,1,cy)
 }
 switch(h*3+j){
  case 0:for(let i of [0,1,2]){
   let x=4+i*7;P(a,x-2,18,x-2,9,x+3,3,x+2,16,x,20);L(x-1,13,x+1,7,v);R(x-2,16,4,2,'#8559bd')
  }break;
  case 1:P(a,2,19,6,10,21,2,15,16,5,21);S(v,5,18,16,8,20,4);R(3,11,5,5,d);spark(17,16);break;
  case 2:E(11,12,9,9,a);E(15,9,7,7,d);spark(17,7);R(7,16,4,2,v);break;
  case 3:for(let i=0;i<3;i++){const y=12-i*4,x=3+i*7;P(i===2?v:a,x,y+8,x+1,y-2,x+5,y+2,x+5,y+6,x+3,y+4)}break;
  case 4:P(a,3,19,10,3,18,3,13,10,21,10,8,21,11,13,4,13);L(10,9,14,5,v);R(3,5,5,2,'#5ddb9b');break;
  case 5:E(12,16,10,4,a);E(12,15,8,3,d);P(a,5,14,3,6,10,10,13,2,15,10,21,7,18,15);spark(12,13);break;
  case 6:for(let r of [9,6,3]){E(12,12,r,r,a);E(12,12,r-2,r-2,d)}spark(12,12);break;
  case 7:paw(12,15,7);R(4,18,15,3,'#ef536c');R(9,18,5,3,gold);break;
  case 8:P(a,3,5,12,2,21,5,19,15,12,21,5,15);P(b,12,4,19,6,17,14,12,18);R(10,6,4,11,v);R(6,10,12,3,v);break;
  case 9:tower(7,12);tower(14,17);break;
  case 10:P(a,3,16,6,11,13,7,17,5,20,10,8,20);L(4,18,17,8,v,2);L(12,6,19,14,d,3);spark(18,5);break;
  case 11:R(6,3,12,18,d);R(8,5,8,14,'#32283b');R(9,2,6,2,v);for(let r of [6,10,14])R(9,r,6,3,r===6?a:gold);break;
  case 12:paw(11,16,6);spark(18,6);break;
  case 13:P(a,3,6,10,9,17,6,21,11,16,18,12,20,6,18);P(f,6,10,11,12,19,9,15,16,11,17);R(4,5,2,5,v);L(15,3,20,5,v,2);break;
  case 14:P(f,3,9,4,5,8,4,12,7,16,4,20,5,21,11,12,21,3,12);R(7,10,11,3,v);R(11,7,3,10,v);break
 }
})));
function drawLab(c,g,p,z,width,height,full){
 const a=g.lab;if(!a)return;
 const t=g.t,v=a.open?'#ffdf78':'#63ffcf',distX=a.x-p.x,distY=a.y-p.y,ax=width*.42/z,ay=height*.31/z;
 const off=Math.max(Math.abs(distX/ax),Math.abs(distY/ay));
 if(off>1.08&&!a.open&&p.hp>0){
  let x=p.x+distX/off,y=p.y+distY/off,theta=angle(p,a);
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(theta);
  for(let j of [-1,1]){line(c,8,7*j,16,0,ink,6);line(c,8,7*j,16,0,v,3)}
  c.restore();oval(c,x-2*cos(theta),y-2*sin(theta),11,11,ink);pic(c,labs[0],x-2*cos(theta),y-2*sin(theta),.44)
 }
 if(off>1.65)return;
 const x=a.x,y=a.y;
 oval(c,x,y+6,33,10,'#140f298c');
 if(!a.open)for(let j=0;j<14;j++){
  const theta=j*TAU/14+t*.5;
  box(c,x+38*cos(theta)-1,y+38*sin(theta)-1,3,3,j%2?'#80ffb899':v)
 }
 if(full)light(c,x,y-22,56,v,.42);
 pic(c,labs[Number(a.open)],x,y-16,1.2);
 if(!a.open){
  const yy=y-50+Math.round(2*sin(t*5));
  for(let j of [-1,1]){line(c,x+j*6,yy-5,x,yy,ink,6);line(c,x+j*6,yy-5,x,yy,v,3)}
 }else if(full)for(let i=0;i<4;i++){
  const u=mod(t*.86+i*.25,1);box(c,x-13+i*9,y-36-u*18,3,3,i%2?ivory:v)
 }
}
function extraLoot(c,g,l,full,h){
 const gift=l.item!==undefined,b=boosts[l.boost],r=gift?items[l.item][5]:b[5],a=gift?tiers[r]:b[2];
 const x=l.x,y=l.y-5+sin(l.age*5)*2;
 oval(c,x,l.y+6,10,4,'#17133490');
 if(full)light(c,x,y,29,a,.82);
 oval(c,x,y,12,12,ink);ring(c,x,y,11,a,2);
 const icon=gift?hasRule(g,'command')?artifactIcons[0]:gearIcon(h,l.item):itemSprites[b[3]];
 pic(c,icon,x,y,Math.min(.88,21/Math.max(icon.width,icon.height)));
 if(gift){for(let j=0;j<=r;j++)box(c,x-r*2-1+j*4,y+10,3,3,a)}
 else{box(c,x+4,y-11,10,5,ink);box(c,x+7,y-14,5,10,ink);box(c,x+5,y-10,8,3,a);box(c,x+8,y-13,3,9,a)}
}
// Each sprite has an attachment point. The same layers are drawn in the
// outfit viewer, mutation preview and arena. Heads and muzzle stay clear.
const anatomy=mutations.map(([,,,a],i)=>pixels(32,32,(R,E,L,P,S)=>{
 const v='#fff9e4',d='#513670';
 switch(i){
  case 0:
   P('#2679a9',1,27,7,13,26,3,30,3,28,13,20,19,26,20,21,26,8,28);
   P(a,3,24,9,13,28,4,25,12);P(a,5,26,18,20,23,21,19,25);
   S(v,6,19,11,13,24,7);S(v,18,21,8,25,14,18);S('#3676ad',9,13,15,14,17,9);break;
  case 1:
   P('#c75b47',8,28,9,18,17,14,21,6,24,2,26,15,24,22,18,28);
   P(a,10,24,12,17,19,14,24,4,23,17,17,22);L(15,17,21,21,'#b5614d',2);
   S(v,12,18,20,12,23,6);R(8,24,9,3,'#e78349');break;
  case 2:
   P('#367c79',2,27,3,11,12,4,24,5,29,15,26,26,18,29);
   P(a,5,15,11,6,17,10,15,19,9,22);P('#68c1a3',20,9,24,8,27,16,24,22,18,18);P('#4ba489',12,24,18,21,24,25,17,27);
   S(v,6,14,11,7,14,9);S(v,20,12,22,10,24,13);break;
  case 3:
   P('#bd427c',2,16,10,8,22,8,30,16,20,23,11,23);
   P('#ffeacb',4,16,11,10,21,10,27,16,21,21,11,21);
   E(16,15,6,6,a);E(16,15,3,6,'#462149');R(13,12,3,3,v);R(15,3,2,4,a);R(15,25,2,4,a);break;
  case 4:
   S('#4c6876',2,24,10,25,18,23,24,18,21,9,16,6);
   for(const [x,y] of [[6,24],[12,24],[19,22],[23,17],[21,12]]){
    E(x,y,4,4,'#393657');E(x-1,y-1,3,2,'#688c73');R(x-2,y-2,3,1,a)
   }
   P('#4f9b3e',24,12,19,3,10,2,4,11,10,9,15,12,16,16);
   P(a,23,11,17,4,11,4,6,9,13,7,16,13);S(v,10,6,14,4,17,6);E(9,16,1,2,a);break;
  case 5:
   for(const [x,y] of [[9,12],[17,3],[26,14]]){
    P('#645bb7',x-6,26,x-4,y+6,x+2,y,x+4,25);
    P(a,x-3,25,x-2,y+6,x+1,y+1,x+2,22);L(x,y+4,x-2,y+12,v)
   }
   P('#9b89fd',6,25,18,22,28,25,26,29,8,30);break;
  case 6:
   for(const [x,y,r] of [[9,17,6],[23,14,6],[14,9,9]]){
    R(x-2,y,5,25-y,'#fff1be');E(x,y,r,5,'#208c6e');E(x,y-2,r-1,4,a);R(x-2,y-6,3,3,v);R(x+3,y-3,2,2,v)
   }break;
  case 7:
   for(let j=0;j<3;j++){
    const x=3+7*j,y=8+2*j;
    P('#a93168',x,y,x+6,y-4,x+11,y+12,x+11,y+17,x+4,y+10);
    P(a,x+1,y,x+5,y-2,x+10,y+13);L(x+6,y+3,x+9,y+11,v)
   }break;
  case 8:
   P('#2682a3',5,13,26,5,22,14,30,15,22,20,24,26,13,24,5,21);
   P(a,6,14,25,7,18,15,27,16,18,19,23,24,9,20);
   S(v,6,16,19,12);S('#2f8bc5',5,18,18,18,14,22);break;
  case 9:
   L(8,26,14,17,d,3);L(14,17,18,9,ivory,2);
   E(20,8,6,6,'#ee833b');E(19,7,5,4,a);R(17,4,4,2,v);P(a,6,23,13,22,16,29,3,29);break;
  case 10:
   P('#b62a47',2,27,5,14,15,4,14,13,24,2,21,15,30,9,22,24,12,28);
   P(a,5,26,8,17,12,13,12,19,22,6,18,19,26,15,20,23);
   P('#fff6ad',6,26,13,19,12,24,20,19,16,25);break;
  case 11:
   E(16,17,14,6,'#dd9054');E(16,16,14,6,a);E(16,16,11,4,ink);R(4,13,7,2,v);
   for(const [x,y] of [[5,7],[25,10],[15,23]]){R(x-1,y-4,3,9,a);R(x-4,y-1,9,3,a);R(x-1,y-1,3,3,v)}break
 }
}));
const headHeights=[
 [52,52,52,52,54,48],[64,44,66,55,64,59],[53,67,57,64,61,60],[29],[54,61,49,60,51,50]
];
// Highest opaque pixel across all walking and idle frames.
const roofFor=p=>p.skin===5?[50,62,68,30,52][p.h]:[
 [57,57,55,57,58],[68,48,70,60,70],[59,70,64,67,63],[30],[54,63,53,63,55]
][p.h][p.skin]||65;
function attachment(p){
 const floor=headHeights[p.h][p.skin]||51;
 const eyes=[
  [29,30,29,28,26,28],[24,25,24,23,24,24],[29,45,43,42,41,41],[12],[28,32,32,31,35,30]
 ][p.h][p.skin]??26;
 const chin=p.h===2?(p.skin===0?17:30):p.h===3?5:p.h===1?12:p.h===4?14:13;
 return {floor,eyes,chin,w:p.h===2?23:p.h===3?26:16}
}
function gaitOffset(p){
 if(p.h===3||!(p.motion>.1))return 0;
 return Wardrobe.gait(p.h,runPose(p)).lift*1.25
}
function weightShift(p){
 return p.h!==3&&p.skin!==5&&p.motion>.1?Wardrobe.gait(p.h,runPose(p)).turn*1.25:0
}
function equipmentBounds(p){
 const {w,eyes,floor}=attachment(p),back=p.h===3?31:w;
 const brow=p.h===1?Math.min(floor,eyes+19):p.h===2?Math.min(floor,eyes+16):floor;
 // Raise headgear enough to leave the third eye open, including on the sumo skins.
 const shelf=mutated(p,3)&&(p.it?.crown||mutated(p,6))?Math.max(brow,p.h===3?31:eyes+22):brow;
 const crown=p.it?.crown?shelf+8:0;
 const peak=Math.max(roofFor(p),crown,mutated(p,1)?eyes+26:0,mutated(p,6)?shelf+(crown?19:12):0,mutated(p,9)?shelf+18:0);
 const top=peak+(mutated(p,11)?24:0);
 const left=back+Math.max(p.h===3?19:12,mutated(p,4)?40:0,mutated(p,0)?36:0,mutated(p,5)?25:0,mutated(p,2)?23:0,mutated(p,8)?13:0);
 const right=back+Math.max(p.h===3?19:12,mutated(p,0)?36:0,mutated(p,10)?31:0,mutated(p,8)?13:0);
 return {w,eyes,floor,shelf,top,peak,left,right,back}
}
// Draw in anatomical depth order, independent of purchase order. The
// reactor is below the right wing and the tail curls outside the shell.
function genome(c,p,t,front){
 if(!p.mutations?.length)return;
 const {w,eyes,shelf,peak,back}=equipmentBounds(p),beat=Math.round(1.6*sin(t*5));
 const low=p.h===3?-4:p.h===2?-9:0,head=p.h===3?20:eyes+11;
 const lift=gaitOffset(p),shift=weightShift(p),has=i=>mutated(p,i);
 const stamp=(i,x,y,s,flip=false)=>pic(c,anatomy[i],x+shift,y+lift,s,flip);
 if(!front){
  if(has(0))for(const j of [-1,1]){
   stamp(0,j*(back+14+beat),-16+beat+low-(has(10)||has(4)?7:0),1.32,j<0)
  }
  if(has(4)){
   const base=-back-(has(2)?26:18);
   line(c,-w,low+5+lift,base,low+11+lift,'#272038',7);
   line(c,-w,low+4+lift,base,low+10+lift,'#8baf63',3);
   stamp(4,base,low+4+beat,1.11,true)
  }
  if(has(10))stamp(10,back+18,low-5+beat,1.16);
  if(has(5))stamp(5,-back-9,-30+low-(has(0)?4:0),1,true);
  if(has(2))stamp(2,-back-4,-7+low,1.16,true);
  return
 }
 if(has(2))stamp(2,-w,-6+low,.56,true);
 if(has(8))for(const j of [-1,1])stamp(8,j*(p.h===2?18:w+4),-eyes+9,.59,j<0);
 if(has(1))for(const j of [-1,1])stamp(1,j*(p.h===3?16:14),-head-3,.69,j<0);
 if(has(9))for(const j of [-1,1]){
  const wide=has(6)||p.it?.crown?15:12;
  stamp(9,j*(wide+beat),-shelf-6,.73,j<0)
 }
 if(has(6))stamp(6,0,-shelf-(p.it?.crown?10:2),.72);
 if(has(3))stamp(3,p.h===3?9:p.h===1?6:3,-head+1,.48);
 if(has(11))stamp(11,0,-peak-11+beat,.88);
 if(has(7)&&!(p.ws.length&&handHeld(p,0))){
  for(const j of [-1,1]){
   const running=p.motion>.1,arm=running?Wardrobe.gait(p.h,runPose(p)).leg(j).arm:0;
   const raised=p.h===2&&!running&&(p.skin===1||p.skin===5)&&j<0;
   const x=p.h===3?j*28:j*(w-2)+arm*(p.h===2?7:5);
   stamp(7,x,raised?-25:low+4-5*arm,.47,j<0)
  }
 }
}
// Attach garments, medals, field equipment, ammunition and power cells.
// All 119 persistent items have a socket and a unique original miniature.
const sockets=[
 'crit lens lure luck pearl crown pepper clover xp coral quartz mintgum',
 'power shell pin nail pierce multi blast ric star salvo echo cannon meteor wick fin shelling pawprint',
 'armor shield gills soap life plush tea patch heart heartcore mantle stasis rage nova plate pillow bowl',
 'speed skates runner boot comet sock spring crowd seed rush tide',
 'skill fire frost match straw shock venom leech mint bead aura force clock ribbon medal ram',
 'tower nurse mech drone mirrorbot sentry relay bellows transmit amplify battery gyro scale press fan rate orbit',
 'mag compass vault gold voucher hook bait fare urchin juice tongs locker acorn',
 'regen anchor frag boom sludge cracker mine vial flask ember mist snow abyss phoenix'
].map(s=>new Set(s.split(' ')));
const places=items.map(([key],i)=>{const a=sockets.findIndex(s=>s.has(key));return a>=0?a:i%8});
const trainingSocket=[2,7,4,1,4,1,4,1,0,5,0,2,3,3,6,6];
function socketPos(p,{w,eyes,shelf}){
 if(p.h===3)return [[-14,-21],[24,6],[-11,-4],[-8,9],[5,0],[28,-16],[-27,7],[-30,-9]];
 const base=p.h===2?-7:0;
 return [[-11,-Math.min(shelf-4,eyes+12)],[w+1,4+base],[-w+3,-7+base],[-9,12],
  [0,-3+base],[w+2,-eyes-6],[-w-6,7+base],[-w-3,-eyes+1]]
}
const wearKeys=Object.fromEntries(items.map(([k],i)=>[k,i]));
function wearIndex(p){
 const seen=new Set(),slots=Array.from({length:8},()=>[]);
 function mount(id){
  if(!Number.isInteger(id)||seen.has(id))return;
  const j=id-items.length;
  if(j<0){if(!validGift(id)||!p.it[items[id][0]])return}
  else if(!training[j]||!p.up[training[j][0]])return;
  seen.add(id);slots[j<0?places[id]:trainingSocket[j]].push(id)
 }
 // Preserve older equipment on its preferred body part. A full slot
 // extends onto the harness. Nothing is removed to highlight a pickup.
 for(let i=(p.worn?.length||0)-1;i>=0;i--)mount(p.worn[i]);
 for(const key in p.it)if(p.it[key]>0)mount(wearKeys[key]);
 training.forEach(([k],j)=>{if(p.up[k])mount(items.length+j)});
 for(const [key,j] of [['crown',0],['ribbon',4],['speed',3]]){
  const slot=slots[j],i=slot.indexOf(wearKeys[key]);
  if(i>0)slot.unshift(...slot.splice(i,1))
 }
 for(let j=0;j<3;j++)if(talent(p,j))slots[[5,2,7][j]].push(actionCount+p.h*3+j);
 for(let j of [6,2,5,7,4,0,3,1])if(!slots[j].length){
  const donor=slots.reduce((a,b)=>b.length>a.length?b:a,[]);
  if(donor.length>1)slots[j].push(donor.pop())
 }
 return slots
}
// Distribute each owned copy, including duplicates, exactly once. The
// two straps taper toward the hips and expand by columns in long runs.
function rackPlan(p){
 const bySlot=wearIndex(p),torso=[],spare=[],duplicates=[];
 for(let j=0;j<bySlot.length;j++)for(let k=0;k<bySlot[j].length;k++){
  const id=bySlot[j][k];
  if(!k)torso.push({id,j});else spare.push(id);
  if(id<items.length){
   const it=items[id],count=Math.min(it[4],p.it[it[0]]);
   for(let n=1;n<count;n++)duplicates.push(id)
  }
 }
 const extra=spare.concat(duplicates),points=[],shape=equipmentBounds(p);
 const n=extra.length,s=n<=10?10:n<=24?9:n<=42?8:n<=72?7:n<=128?6:n<=200?5:4;
 const rows=Math.min(Math.ceil(n/2),Math.floor(65/s)),anchors=socketPos(p,shape);
 let width=Math.max(40,shape.left,shape.right),top=shape.top;
 for(let i=0;i<n;i++){
  const j=i%2?1:-1,col=Math.floor(i/(2*rows)),row=Math.floor(i/2)%rows;
  const pad=Math.max(0,Math.min(rows,Math.ceil((n-col*2*rows)/2))-1);
  // The first few charms hug the shoulders. On a long run the outer
  // tassels fan out behind the wing tips, leaving the mutations visible.
  const drop=Math.round(Math.min(11,pad*s*.5-12)-row*s);
  const left=j<0,tip=(left?shape.left:shape.right)-shape.back;
  const bend=Math.round(3*Math.cos((drop+6)/15));
  const space=col?Math.max(0,tip-16-s):0;
  const x=j*(shape.back+Math.max(16,15+bend)+col*(s+1)+space);
  const y=drop-Math.min(9,col)+(col%2?1:0);
  points.push({x,y,j,col,row,id:extra[i]});
  width=Math.max(width,Math.abs(x)+s*.5+2);top=Math.max(top,-y+s*.5+2)
 }
 return {torso,points,s,anchors,shape,width,top}
}
const mounted=new WeakMap();
function kitPlan(p){
 const key=p.worn||p,entry=mounted.get(key),revision=p.wearVersion||0;
 const bits=(p.mutations||[]).reduce((m,i)=>m|1<<i,0);
 if(entry&&entry.h===p.h&&entry.skin===p.skin&&entry.bits===bits&&entry.revision===revision)return entry.plan;
 const plan=rackPlan(p);
 mounted.set(key,{h:p.h,skin:p.skin,bits,revision,plan});return plan
}
const wearShapes={
 crown:pixels(20,15,(R,E,L,P)=>{
  P('#f88132',2,3,6,6,10,1,14,6,18,3,16,12,4,12);P(gold,3,4,7,7,10,2,13,7,17,4,16,9,4,9);R(4,10,12,2,gold);R(9,7,3,4,'#ff5868');R(10,7,1,1,ivory)
 }),
 shoe:pixels(14,11,(R,E,L,P)=>{
  R(2,2,6,6,'#25afba');R(4,4,7,5,'#53e8ca');R(9,6,4,3,'#28a8bc');R(2,8,11,2,'#fff5ea');R(4,4,4,1,ivory)
 }),
 scarf:pixels(26,16,(R,E,L,P,S)=>{
  P('#d52856',1,12,4,6,11,4,11,2,23,2,21,7,12,8,8,12,5,10);
  S('#ff8883',5,7,12,4,21,4);R(11,4,4,5,'#fc3652')
 }),
 pack:pixels(16,18,(R,E,L,P)=>{
  R(3,2,10,14,'#4f3454');R(2,4,11,10,'#734862');R(2,3,10,6,'#bb705f');R(4,1,7,2,'#f8a464');R(4,9,7,4,'#39254d');R(7,6,2,5,gold);
  R(3,14,3,2,'#d3775b');R(10,14,3,2,'#d3775b')
 }),
 band:pixels(19,10,(R,E,L,P)=>{
  P('#663b47',1,2,8,4,17,2,16,6,11,8,5,7,1,5);L(3,3,6,4,gold);L(13,4,16,3,gold)
 })
};
function gearArt(id,h){
 if(id>=actionCount){
  const h=Math.floor((id-actionCount)/3),j=(id-actionCount)%3;
  return {icon:talentPins[h][j],col:heroes[h][4],stat:true}
 }
 const stat=id>=items.length,t=stat?coursesFor(h)[id-items.length]:null;
 return {icon:stat?itemSprites[t[4]]:gearIcon(h,id),col:stat?powerColors[t[6]]:tiers[items[id][5]],stat}
}
function charm(c,id,x,y,size,h){
 const {icon,col,stat}=gearArt(id,h);
 if(stat){
  oval(c,x,y,size*.51,size*.51,ink);ring(c,x,y,size*.46,col,Math.max(.75,size*.1))
 }
 c.drawImage(icon,x-size*.5,y-size*.5,size,size)
}
function pinFocus(c,x,y,s,col){
 const a=Math.ceil(s*.5),b=Math.max(2,Math.ceil(s*.28));
 for(const i of [-1,1])for(const j of [-1,1]){
  const u=x+i*a,v=y+j*a;
  box(c,u-(i>0?b-1:0),v,b,1,col);box(c,u,v-(j>0?b-1:0),1,b,col)
 }
}
// Bake the straps once per inventory revision at the arena's 2x resolution.
// They stay attached to the shoulder as a single animated layer.
function shoulderRack(plan,tone,h){
 const {s,points,width}=plan,H=94,X=Math.ceil(width);
 const plate=sheet(X*4,H*2),c=plate.getContext('2d');
 c.imageSmoothingEnabled=false;c.setTransform(2,0,0,2,2*X,138);
 // Join the closest stud of every column, including short end straps.
 const links=[[],[]];
 for(const pin of points){
  const side=links[pin.j<0?0:1],prev=side[pin.col];
  if(!prev||Math.abs(pin.y+9)<Math.abs(prev.y+9))side[pin.col]=pin
 }
 for(const side of links)for(let i=0;i<side.length;i++){
  const {x,y,j}=side[i],prev=side[i-1];
  const ox=prev?.x??j*(plan.shape.back+2),oy=prev?.y??-5;
  line(c,ox,oy,x,y,ink,4);line(c,ox,oy,x,y,tone,1.5)
 }
 for(let i=0;i<points.length;i++){
  const {row,x,y}=points[i];
  if(row){
   const from=points[i-2];
   line(c,from.x,from.y,x,y,ink,s*.86);
   line(c,from.x,from.y,x,y,'#694459',s*.55)
  }
  if(s>5){box(c,x-s*.4,y-s*.4,s*.8,s*.8,ink);box(c,x-s*.28,y-s*.28,s*.56,s*.56,'#584066')}
 }
 for(let a of points)charm(c,a.id,a.x,a.y,s,h);
 return plate
}
function wear(c,p,t,focus=-1){
 const plan=kitPlan(p),{s,shape,torso,anchors,points}=plan,h=p.h;
 const lift=gaitOffset(p),shift=weightShift(p),tone=heroes[p.h][4];
 const newest=t-p.wearAt<1.75?(p.wearNow??p.worn[0]):-1;
 const hot=focus>=0?focus:newest;
 c.save();c.translate(Math.round(shift),Math.round(lift));
 if(points.length){
  const plate=plan.plate||(plan.plate=shoulderRack(plan,tone,h));
  c.drawImage(plate,-plate.width/4,-69,plate.width/2,plate.height/2);
  if(hot>=0)for(const q of points)if(q.id===hot)pinFocus(c,q.x,q.y,s,gold)
 }
 for(const {id,j} of torso){
  const {col,stat}=gearArt(id,h),key=stat?null:items[id][0];
  const [x,y]=anchors[j],selected=hot===id;
  if(selected)light(c,x,y,10,col,.47);
  if(key==='crown'){
   const cy=-shape.shelf+1;pic(c,wearShapes.crown,0,cy,.97);
   if(selected)pinFocus(c,0,cy,18,gold);
   continue
  }
  if(j===3&&['speed','skates','runner','boot','comet','sock'].includes(key)&&p.h!==3){
   const gait=Wardrobe.gait(p.h,p.motion>.1?runPose(p):Wardrobe.rest);
   const wide=p.h===2?p.skin===0?20:17:p.h===1&&p.skin===3?12:9;
   const offset=p.h===1&&p.skin===3?-4:0;
   for(const v of [-1,1]){
    const q=gait.leg(v),fx=Math.round(offset+v*wide+q.dx*1.25-shift),fy=Math.round(12+q.dy*1.25-lift);
    c.save();c.translate(fx,fy);c.rotate(q.angle);
    pic(c,wearShapes.shoe,0,0,p.h===2?1:.85);
    if(key==='skates'||key==='comet')for(const off of [-3,3])box(c,off-1,4,3,2,key==='skates'?'#ff706d':cy);
    if(selected)pinFocus(c,0,0,12,gold);c.restore()
   }
   continue
  }
  if(key==='ribbon'&&j===4){
   pic(c,wearShapes.scarf,x-4,y-3,.72);
   if(selected)pinFocus(c,x-4,y-3,16,gold);continue
  }
  if(j===0||j===1||j===2||j===3){
   box(c,x-5,y-2,10,5,ink);box(c,x-5,y,10,1,col)
  }
  if(j===4)pic(c,wearShapes.band,x-2,y-2,.83);
  if(j===5){line(c,x-4,y+5,x,y,ink,3);line(c,x-4,y+5,x,y,col,1)}
  if(j===7||j===6)pic(c,wearShapes.pack,x,y,.75);
  charm(c,id,x,y,10,h);
  if(selected)pinFocus(c,x,y,11,gold)
 }
 c.restore()
}
function timedWear(c,p,t){
 const {w}=attachment(p),x=p.x,y=p.y-hopHeight(p),s=p.face;
 const cross=(x,y,a)=>{box(c,x-3,y-1,7,3,a);box(c,x-1,y-3,3,7,a);box(c,x,y,1,1,ivory)};
 // Temporary boosts have distinct body effects and separate precise HUD timers.
 if(activeBoost(p,0)||p.found?.k===0&&p.found.i===6&&t-p.lootAt<1.2)for(const j of [1,-1]){
  const u=mod(t*1.45+j*.25,1);
  cross(x+(w+9)*j+Math.round(2*sin(8*u)),y+8-u*31,activeBoost(p,0)?boosts[0][2]:boosts[6][2])
 }
 if(activeBoost(p,1))for(let j of [0,1,2]){
  const u=mod(t*2+j/3,1);
  box(c,x-s*(w+4+u*10)-3,y-9+j*5,7,2,boosts[1][2])
 }
 if(activeBoost(p,2))for(let j of [-1,1]){
  const xx=x+j*w,yy=y+2;
  light(c,xx,yy,12,boosts[2][2],.7);pic(c,sigils.fire,xx,yy+Math.round(2*sin(t*8)),.95)
 }
 if(activeBoost(p,3))ring(c,x,y-10,w+17,boosts[3][2],1.7);
 if(activeBoost(p,4))for(let j of [-1,1]){
  const r=mod(t,1)*13;box(c,x+j*(w+16-r),y+8,3,3,boosts[4][2]);
  oval(c,x+j*(w+5),y+8,3,2,boosts[4][2])
 }
 if(activeBoost(p,5))for(let j of [1,-1])for(let i=0;i<3;i++)box(c,x+j*10-s*(6+4*i),y+12-i,4,2,boosts[5][2]);
 if(activeBoost(p,7))for(let j of [-1,1])pic(c,sigils.ice,x+j*(w+5),y+11+sin(t*5+j)*2,1.1)
}
function shadowHero(c,e,t){
 const y=e.y+Math.round(sin(t*6)),x=e.x;
 oval(c,x,y+11,20,6,'#942858');light(c,x,y-4,35,'#fe176d',.4);
 const q={h:e.copy,skin:e.skin,id:0,walk:e.phase,motion:1};
 c.save();c.translate(x,y);c.scale(e.face*.84,.84);c.filter='brightness(0.55) sepia(1) hue-rotate(260deg) saturate(5)';
 if(e.copy===2){
  const w=weapon(e.gun);
  Object.assign(q,{ws:[w],face:1,x:0,y:0,mutations:[]});
  drawActor(c,q,t,true);drawMelee(c,q,w,t)
 }else{
  drawActor(c,q,t,true);c.filter='none';pic(c,armArt(e.copy,e.gun),e.copy===3?-34:20,e.copy===3?-38:0,.95)
 }
 c.restore();
 print(c,'ТЕНЬ',x,y-58,10,'#ffa6dc');box(c,x-16,y-51,32,4,ink);box(c,x-15,y-50,Math.ceil(30*e.hp/e.max),2,'#ff4894')
}
