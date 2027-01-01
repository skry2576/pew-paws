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
function drawLab(c,g,p,z,width,height,full,center=p){
 const a=g.lab;if(!a)return;
 const t=g.t,v=a.open?'#ffdf78':'#63ffcf',distX=a.x-center.x,distY=a.y-center.y,ax=width*.42/z,ay=height*.31/z;
 const off=Math.max(Math.abs(distX/ax),Math.abs(distY/ay));
 if(off>1.08&&!a.open&&p.hp>0&&(!g.sites||c.ppView?.map===false)){
  let x=center.x+distX/off,y=center.y+distY/off,theta=angle(center,a);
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
const shafts=tiers.map(tint=>{
 const im=sheet(38,125),a=im.getContext('2d');
 for(const [width,opacity] of [[34,.09],[22,.16],[12,.23],[6,.73],[2,.98]]){
  const beam=a.createLinearGradient(0,125,0,0);
  beam.addColorStop(0,width===2?ivory:tint);beam.addColorStop(.35,tint+'c8');
  beam.addColorStop(1,tint+'00');a.fillStyle=beam;a.globalAlpha=opacity;
  a.fillRect(19-width/2,0,width,125)
 }
 return im
});
function lightPillar(c,x,y,r,t,tint,full){
 const start=clamp(t/.18,0,1),k=(1-(1-start)**3);
 const h=Math.round((57+21*r)*k*(1+.04*sin(t*4)));
 if(h<1)return;
 c.save();
 c.globalCompositeOperation='lighter';c.globalAlpha=(full?.97:.64)*fxOpacity(c);
 c.drawImage(shafts[r],Math.round(x-19),Math.round(y-h),38,h);
 c.restore();
 c.save();c.globalAlpha*=fxOpacity(c);
 oval(c,x,y+6,13,4,tint+'aa');
 if(full){
  light(c,x,y,32+6*r,tint,.63);
  for(let j=0,n=countBits(c,4+2*r);j<n;j++){
   const u=mod(t*(.65+.03*j)+.618*j,1),sx=x+sin(j*9+u)*10,sy=y-u*h,w=j%3===0?3:2;
   box(c,sx,sy,w,w,j%2?tint:ivory)
  }
 }
 if(t<.43){c.globalAlpha*=1-t/.43;ring(c,x,y,14+45*t,tint,2)}
 c.restore()
}
const mutagenIcon=make(22,24,(R,E,L)=>{
 const glass='#bafaff',edge='#4380ad',fluid='#41f8ba';
 E(10,15,7,7,edge);E(10,14,7,6,glass);E(10,14,6,5,navy);
 R(7,5,7,7,edge);R(8,5,5,8,'#20385b');R(7,6,1,4,glass);
 R(6,2,9,4,ink);R(7,1,7,4,'#bd6456');R(7,1,7,2,gold);
 R(5,5,11,2,edge);R(6,5,9,1,ivory);
 E(10,16,5,4,'#00978d');R(5,13,11,3,fluid);R(8,12,5,2,fluid);R(6,16,6,2,fluid);
 R(8,14,2,2,ivory);R(11,16,2,2,'#bcffdc');R(10,9,2,2,fluid);L(5,12,4,14,ivory)
});
const fieldMagnet=make(23,23,(R,E)=>{
 for(const [x,c] of [[3,'#ff5078'],[14,'#599aff']]){
  R(x,3,6,12,c);R(x,3,6,4,ivory);R(x,6,6,1,'#9edbff');R(x+1,8,1,6,'#ffddf0')
 }
 R(4,14,15,3,'#f3467c');R(5,17,13,2,'#b83180');R(7,19,9,1,'#842b8a');
 R(12,14,7,3,'#4485ff');R(12,17,5,2,'#474acf');R(9,13,5,2,ink);R(6,15,2,2,ivory);R(9,16,2,1,'#ffa8cd')
});
function extraLoot(c,g,l,full,h){
 const gift=l.item!==undefined,b=boosts[l.boost],r=gift?items[l.item][5]:b[5],a=gift?tiers[r]:b[2];
 const x=l.x,y=l.y-5+sin(l.age*5)*2-(l.age<.35?Math.sin(l.age*Math.PI/.35)*(gift?17:l.pull?3:10):0);
 if(l.boost===4){
  if(full)light(c,x,y,65,a,.8);
  oval(c,x,l.y+12,19,6,'#17133488');
  pic(c,fieldMagnet,x,y,2);
  for(const side of [-1,1]){
   const t=mod(l.age*1.4+(side>0?.5:0),1),s=1-t;
   pic(c,side<0?coinSprite:crystalSprite,x+side*(11+10*s),y-15-s*21,.45+s*.45)
  }
  return
 }
 if(gift&&c.ppView?.beams!==false)lightPillar(c,x,l.y,r,l.age,a,full);
 oval(c,x,l.y+6,10,4,'#17133490');
 if(full)light(c,x,y,29,a,.82);
 oval(c,x,y,12,12,ink);ring(c,x,y,11,a,2);
 const icon=gift?hasRule(g,'command')?artifactIcons[0]:gearIcon(h,l.item):itemSprites[b[3]];
 pic(c,icon,x,y,Math.min(.88,21/Math.max(icon.width,icon.height)));
 if(gift){for(let j=0;j<=r;j++)box(c,x-r*2-1+j*4,y+10,3,3,a)}
 else{box(c,x+4,y-11,10,5,ink);box(c,x+7,y-14,5,10,ink);box(c,x+5,y-10,8,3,a);box(c,x+8,y-13,3,9,a)}
 if(full&&countBits(c,3)){
  // A highlight travels around the rim, never through the item icon.
  const phase=l.age*(gift?3.1:2.4)+(gift?l.item:l.boost)*2.4;
  const u=cos(phase),v=sin(phase);
  twinkle(c,x+u*11,y+v*11,4+r,a,.79);
  if(gift&&r>=2&&countBits(c,2))twinkle(c,x-u*11,y-v*11,3+r*.5,a,.68)
 }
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
  case 12: // Salamander
   P('#9a2a48',1,20,11,22,15,17,19,16,17,5,23,12,24,5,27,8,29,19,24,26,12,29,5,27);
   P(a,2,22,13,24,20,19,20,12,23,17,27,11,26,20,23,24,14,27,7,26);
   P('#fff0a2',11,25,22,22,24,18,23,23,18,25);R(12,10,3,4,a);R(27,2,2,3,v);break;
  case 13: // Fangs
   for(const x of [5,18]){
    P('#569046',x,5,x+10,6,x+10,20,x+4,29,x,17);
    P(v,x+1,7,x+8,7,x+7,18,x+4,25,x+2,18);R(x,5,11,5,a);R(x+3,5,6,2,v);R(x+1,12,2,5,'#bbecca')
   }break;
  case 14:
   P('#3477a9',3,29,4,17,11,8,21,4,30,5,19,11,13,19,13,28,8,25);
   P(a,5,24,7,17,12,10,26,5,17,11,10,21,10,25);
   S(v,5,20,7,15,13,9,22,6);P('#5eebd7',4,23,13,20,11,27,5,29);break;
  case 15:
   P('#7c49b5',16,1,20,11,30,5,25,16,30,25,20,21,16,31,12,22,2,26,7,15,2,7,12,11);
   E(16,16,11,10,a);E(16,16,9,8,'#1b1435');S('#fa7dff',3,20,12,19,21,14,29,11);S(v,9,11,13,7,18,7);R(24,5,2,2,v);break;
  case 16:
   for(const [x,y,r] of [[6,19,5],[24,15,6],[14,10,8]]){
    L(x,y,15,29,'#72508b',4);L(x,y,15,28,'#e4ffb6',2);E(x,y,r,r-2,'#c3427e');E(x,y-1,r-1,r-3,a);
    R(x-2,y-3,3,2,v);R(x+2,y-1,2,2,'#faff9e')
   }break;
  case 17:
   P('#406289',5,28,9,18,9,9,17,11,22,18,12,23,11,29);
   P(a,7,25,14,11,19,14,12,20,11,26);E(18,12,9,9,'#4689ab');E(18,12,8,7,a);
   E(18,12,6,5,d);E(16,12,3,3,a);R(15,10,2,2,v);S(v,22,2,26,4,29,9);break;
  case 18:
   for(const pts of [[4,28,13,23,18,9],[15,20,25,18,27,9],[13,23,7,15,8,10],[18,11,14,5]]){
    for(let j=2;j<pts.length;j+=2){
     const x=pts[j-2],y=pts[j-1],u=pts[j],w=pts[j+1];
     L(x,y,u,w,'#de4b65',6);L(x,y-1,u,w-1,a,4);R(u-1,w-2,3,2,v)
    }
   }break;
  case 19:
   R(7,4,18,3,'#a56246');R(6,3,20,2,v);R(4,25,24,4,'#8a4242');R(6,25,20,2,a);
   for(let j=0;j<3;j++){
    const y=6+j*6;L(8,y,23,y+3,'#bf6e44',4);L(23,y+3,8,y+6,a,3);R(8,y+4,4,2,v)
   }break;
  case 20:
   P('#a03359',7,3,19,5,18,17,23,24,29,24,24,29,15,28,10,21);
   P(a,9,5,16,6,15,18,20,25,25,26,18,26,12,20);R(11,8,4,2,v);
   for(let y=11;y<21;y+=4)R(12,y,6,2,'#cf4776');E(25,24,3,3,v);break;
  case 21:
   for(let k=0;k<6;k++){
    const x=16+Math.round(9*cos(k*TAU/6)),y=16+Math.round(9*sin(k*TAU/6));
    E(x,y,6,6,'#c64997');E(x,y-1,5,5,a);R(x-2,y-3,4,2,v)
   }E(16,16,6,6,'#dc734a');E(16,15,5,4,gold);R(14,12,3,3,v);break;
  case 22:
   P('#438675',1,7,10,12,14,10,16,4,17,14,24,13,27,6,27,17,20,21,28,27,20,26,14,20,7,22,2,20,11,17);
   S(a,3,9,12,15,20,17,24,15,27,11);S(a,14,18,21,24,26,26);P(a,8,15,2,17,4,21,11,18);R(14,11,3,3,v);break;
  case 23:
   for(let k=-2;k<=2;k++){
    const x=6+Math.round(23*cos(k*.45)),y=16+Math.round(15*sin(k*.45));
    P('#da825e',4,10,x,y,5,22);L(9,15,x,y,a,2);R(x-1,y-1,2,2,v)
   }E(5,16,4,8,'#f4967f');R(6,12,4,3,a);break;
  case 24:
   for(const k of [-1,0,1]){
    const x=k?24:29,y=16+11*k;L(2,16,x-7,y+3,a,2);L(x-7,y+3,x,y,v,1);E(x,y,2,2,a);R(x,y-1,1,1,v)
   }break;
  case 25:
   P('#a92451',2,13,4,6,11,4,16,10,20,4,27,5,30,12,26,21,16,29,6,20);
   P(a,4,12,7,7,11,7,16,13,21,7,26,8,27,13,24,18,16,25,7,18);
   S(v,4,16,11,16,14,12,17,20,21,15,28,15);R(8,8,4,3,v);break;
  case 26:
   P('#8056ad',2,28,10,18,12,12,8,4,15,9,17,14,22,11,23,2,26,10,23,17,15,20,25,20,30,16,26,23,12,25,9,30);
   S(a,4,28,12,20,15,15,12,7);S(a,14,18,21,15,24,10,24,5);S(v,12,22,21,22,26,20);R(22,4,3,3,v);break;
  case 27:
   for(let j=2;j>=0;j--)for(let k=0;k<2;k++){
    const x=7+11*k+(j%2)*5,y=7+j*8;
    P('#864588',x-6,y-4,x+6,y-4,x+6,y+2,x,y+7,x-6,y+1);
    P(j===1?'#abf4ec':a,x-5,y-3,x+4,y-3,x+4,y+1,x,y+5,x-4,y);R(x-3,y-2,5,2,v)
   }break;
  case 28:
   for(const [r,k] of [[13,'#ec6baa'],[11,gold],[9,'#63ebce'],[7,a]]){
    for(let j=0;j<28;j++){
     const b=j*TAU/28;R(15+Math.round(r*cos(b)),15+Math.round(r*sin(b)),2,2,k)
    }
   }R(4,21,4,2,v);R(21,4,4,3,v);break;
  case 29:
   for(const [x,y] of [[11,4],[23,11],[5,15]]){
    P('#675dba',x-3,y+4,x+1,y-2,x+6,y+2,x+5,26,x,30,x-4,25);
    P(a,x-2,y+5,x+1,y,x+5,y+3,x+2,24,x,27);
    L(x+1,y+1,x+1,y+9,v,2);R(x,23,4,2,'#d3fcff')
   }break;
  case 11:
   E(16,17,14,6,'#dd9054');E(16,16,14,6,a);E(16,16,11,4,ink);R(4,13,7,2,v);
   for(const [x,y] of [[5,7],[25,10],[15,23]]){R(x-1,y-4,3,9,a);R(x-4,y-1,9,3,a);R(x-1,y-1,3,3,v)}break
 }
}));
const headHeights=[
 [52,52,52,52,54,48],[64,44,66,55,64,59],[65,70,65,70,66,70],[29,30,30,30,30,30],[54,61,49,60,51,50]
];
// Highest opaque pixel across all walking and idle frames.
const roofFor=p=>p.skin===5?[50,62,74,30,52][p.h]:[
 [57,57,55,57,58],[68,48,70,60,70],[68,74,68,74,69],[30,30,30,30,30],[54,63,53,63,55]
][p.h][p.skin]||65;
function attachment(p){
 const floor=headHeights[p.h][p.skin]||51;
 const eyes=[
  [29,30,29,28,26,28],[24,25,24,23,24,24],[29,45,43,42,41,41],[12,12,12,12,12,12],[28,32,32,31,35,30]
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
 const peak=Math.max(roofFor(p),crown,mutated(p,21)?shelf+25:0,mutated(p,26)?headHeights[p.h][p.skin]+21:0,mutated(p,15)?eyes+33:0,mutated(p,1)?eyes+26:0,mutated(p,6)?shelf+(crown?19:12):0,mutated(p,9)?shelf+18:0);
 const top=peak+(mutated(p,11)?24:0);
 const left=back+Math.max(p.h===3?19:12,mutated(p,4)?40:0,mutated(p,0)?36:0,mutated(p,5)?25:0,mutated(p,2)?23:0,mutated(p,8)?13:0);
 const right=back+Math.max(p.h===3?19:12,mutated(p,0)?36:0,mutated(p,10)?31:0,mutated(p,8)?13:0);
 const extra=[12,14,15,16,17,18,22,23,26,29].some(i=>mutated(p,i))?back+36:0;
 return {w,eyes,floor,shelf,top,peak,left:Math.max(extra,left),right:Math.max(extra,right),back}
}
// Draw in anatomical depth order, independent of purchase order. The
// reactor is below the right wing and the tail curls outside the shell.
function genome(c,p,t,front,joints){
 if(!p.mutations?.length)return;
 const {w,eyes,shelf,peak,back}=equipmentBounds(p),beat=Math.round(1.6*sin(t*5));
 const low=p.h===3?-4:p.h===2?-9:0,head=p.h===3?20:eyes+11;
 const lift=gaitOffset(p),shift=weightShift(p),has=i=>mutated(p,i);
 const stamp=(i,x,y,s,flip=false)=>pic(c,anatomy[i],x+shift,y+lift,s,flip);
 if(!front){
  if(has(12))stamp(12,-back-14,low+3+beat,1.2,true);
  if(has(15)){
   const x=back+16+Math.round(4*cos(t*2)),y=-eyes-15+beat;
   light(c,x,y,15,'#a586ff',.52);stamp(15,x,y,.72)
  }
  if(has(16))stamp(16,back+5,-eyes+4+beat,.9);
  if(has(23))for(const j of [-1,1])stamp(23,j*(back+14),low-13,.96,j<0);
  if(has(29))stamp(29,-back-7,-eyes-7+beat,.88,true);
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
 if(has(17))for(const j of [-1,1])stamp(17,j*(w+4+beat),-eyes-11,.6,j<0);
 if(has(18))for(const j of [-1,1])stamp(18,j*(w+6),low-10,.7,j<0);
 if(has(26))for(const j of [-1,1])stamp(26,j*(p.h===1?22:19),-headHeights[p.h][p.skin]-6,.97,j<0);
 if(has(19)||has(22))for(const {x,y} of joints?.feet||[]){
  if(has(22))pic(c,anatomy[22],x+(x<0?-6:6),y+2,p.h===3?.31:.47,x<0);
  if(has(19))pic(c,anatomy[19],x,y+4,p.h===3?.27:.39)
 }
 if(has(21))stamp(21,has(6)||p.it?.crown?-8:0,-shelf-(has(6)||p.it?.crown?14:5)+beat,.63);
 if(has(27))for(const j of [-1,1])stamp(27,j*(w-6),low-2,.45,j<0);
 if(has(14))for(const j of [-1,1])stamp(14,j*(w+11),low+2-beat,.71,j<0);
 if(has(2))stamp(2,-w,-6+low,.56,true);
 if(has(8))for(const j of [-1,1])stamp(8,j*(p.h===2?18:w+4),-eyes+9,.59,j<0);
 if(has(1))for(const j of [-1,1])stamp(1,j*(p.h===3?16:14),-head-3,.69,j<0);
 if(has(9))for(const j of [-1,1]){
  const wide=has(6)||p.it?.crown?15:12;
  stamp(9,j*(wide+beat),-shelf-6,.73,j<0)
 }
 if(has(6))stamp(6,0,-shelf-(p.it?.crown?10:2),.72);
 if(has(3))stamp(3,p.h===3?9:p.h===1?6:3,-head+1,.48);
 const snout=p.h===3?16:p.h===1?4:2,lip=p.h===3?-6:-eyes+(p.h===2?11:9);
 if(has(13))stamp(13,snout,lip,.38);
 if(has(20))stamp(20,snout+5,lip+4+(has(13)?3:0)+beat,.4);
 if(has(24))for(const j of [-1,1])stamp(24,snout+j*(w+4),lip-2+.5*beat,.68,j<0);
 if(has(25))stamp(25,p.h===3?-5:3,low-4,.31+.034*sin(7*t));
 if(has(28))for(const j of [-1,1])stamp(28,(p.h===3?10:1)+j*(p.h===2?9:8),-eyes,.49,j<0);
 if(has(11))stamp(11,0,-peak-11+beat,.88);
 if(has(7))for(const {x,y} of joints?.hands||[])pic(c,anatomy[7],x,y+2,.47,x<0)
}
// The wrist, ankle and back are anatomical sockets. Doubling a shoe adds
// another sole or seam there. It will never be moved to an empty hat slot.
const uniform={
 crown:'crown',hat:'bowl carrot',plume:'clover coral pearl luck fin',
 mask:'lens crit mintgum lure',scarf:'ribbon gills shock',cape:'mantle tide abyss',
 plate:'armor shield plush plate patch nova rage',belt:'life clock mag spring pin anchor',
 pouch:'vault gold voucher bait fare pillow soap tongs acorn seed urchin locker hook',
 boot:'speed skates runner boot comet sock pawprint',glove:'force ram leech nail venom',
 pack:'rush nurse sludge orbit fan battery mech gyro bellows heartcore drone',
 rack:'power shell pierce multi blast ric meteor shelling salvo cannon boom sentry echo frag wick star mine cracker',
 staff:'',flask:'regen tea juice straw match mint pepper vial flask mist fire snow pollen',
 tail:'phoenix ember',drive:'rate scale relay tower transmit amplify press mirrorbot crowd',
 amulet:'skill xp aura frost heart stasis quartz compass bead medal'
};
const adornment={
 crown:'crown',hat:'cap',plume:'ear feather horn branch',mask:'mirror eye mask',
 scarf:'scarf',cape:'cape',plate:'chest shield scale',belt:'belt buoy rope',
 pouch:'fruit pot key hook anchor bell drum',boot:'boots',glove:'glove',
 pack:'stove tank chimney valve gauge',rack:'drill brush flute bolt',staff:'staff',
 flask:'flask bottle bud lantern',tail:'tail flame',drive:'coil dish',
 amulet:'locket crystal orb tooth seal badge clock'
};
const bodyParts=Object.keys(uniform),partOf=rows=>Object.fromEntries(bodyParts.flatMap(part=>rows[part].split(' ').filter(Boolean).map(key=>[key,part])));
const byKey=partOf(uniform),byForm=partOf(adornment);
const skillParts=['plate','flask','glove','rack','glove','rack','amulet','drive','mask','pack','mask','plate','cape','boot','plume','pouch'];
const wearKeys=Object.fromEntries(items.map(([k],i)=>[k,i]));
function garment(h,id){
 if(id>=actionCount)return ['drive','plate','amulet'][(id-actionCount)%3];
 if(id>=items.length)return skillParts[id-items.length];
 const [k,,,,,,,meta]=items[id];
 if(meta)return byForm[meta.form];
 if(h===2){
  if(['shell','cannon','salvo','ric'].includes(k))return 'glove';
  if(['mine','boom'].includes(k))return 'boot'
 }
 if(h===3&&['power','cannon','shell','multi'].includes(k))return 'drive';
 return byKey[k]
}
function wearIndex(p){
 const seen=new Set(),slots=bodyParts.map(()=>[]);
 function mount(id){
  if(!Number.isInteger(id)||seen.has(id))return;
  const j=id-items.length;
  if(j<0){if(!validGift(id)||!p.it[items[id][0]])return}
  else if(j<training.length){if(!p.up[training[j][0]])return}
  else if(id<actionCount+p.h*3||id>=actionCount+p.h*3+3||!talent(p,(id-actionCount)%3))return;
  const which=bodyParts.indexOf(garment(p.h,id));
  seen.add(id);slots[which].push(id)
 }
 for(let i=(p.worn?.length||0)-1;i>=0;i--)mount(p.worn[i]);
 for(const key in p.it)if(p.it[key]>0)mount(wearKeys[key]);
 training.forEach(([k],j)=>{if(p.up[k])mount(items.length+j)});
 for(let j=0;j<3;j++)mount(actionCount+p.h*3+j);
 return slots
}
// Rabbits need extra room for the ears, the engineer for the folded shell.
function rodTip(p,shape,order,bob=0){
 const col=order>>1,j=(order%2?1:-1)*(p.h===3?-1:1),dx=p.h===1?13:p.h===3?9:0,dy=p.h===1||p.h===3?9:0;
 return {x:j*(shape.back+9+dx+10*col),y:-shape.eyes-19-dy-5*col+bob,a:j*(.31+dx*.011+.073*col)}
}
function rackPlan(p){
 const parts=Object.create(null),shape=equipmentBounds(p),copies=[],weave=[];
 wearIndex(p).forEach((ids,j)=>{
  const name=bodyParts[j],a=parts[name]=[];
  for(const id of ids){
   const item=items[id],amount=item?Math.min(item[4],p.it[item[0]]):1;
   for(let n=0;n<amount;n++){
    const layer={id,name,order:a.length};
    a.push(layer);copies.push(layer);
    // The first piece changes the silhouette. Two more embroider it.
    // Long collections grow into alternating panels of scale mail.
    if(layer.order>=3&&name!=='staff')weave.push(layer)
   }
  }
 });
 const s=weave.length>200?2:weave.length>90?3:4;
 const rows=Math.floor(36/s),side=shape.back+(p.h===3?6:3);
 let width=Math.max(40,shape.left,shape.right),top=shape.top;
 for(let i=0;i<weave.length;i++){
  const a=weave[i],j=i%2?-1:1,col=Math.floor(i/(2*rows)),row=Math.floor(i/2)%rows;
  a.x=j*(side+col*s+Math.round(5*row/rows));a.y=-23+row*s+Math.min(4,col);
  width=Math.max(width,Math.abs(a.x)+s+3)
 }
 const n=parts.staff.length;
 if(n){
  const pt=rodTip(p,shape,n-1);
  width=Math.max(width,Math.abs(pt.x)+17);
  top=Math.max(top,17-pt.y)
 }
 if(parts.crown.length||parts.hat.length||parts.plume.length)top=Math.max(top,shape.shelf+24);
 if(parts.drive.length||parts.cape.length||parts.tail.length)width=Math.max(width,shape.back+28);
 return {parts,copies,weave,s,shape,width,top,cloth:{}}
}
const mounted=new WeakMap();
function kitPlan(p){
 const key=p.worn||p,entry=mounted.get(key),revision=p.wearVersion||0;
 const bits=(p.mutations||[]).reduce((m,i)=>m|1<<i,0);
 if(entry&&entry.h===p.h&&entry.skin===p.skin&&entry.bits===bits&&entry.revision===revision)return entry.plan;
 const plan=rackPlan(p);
 mounted.set(key,{h:p.h,skin:p.skin,bits,revision,plan});return plan
}
// New art for worn objects. No shop-icon canvas is used in battle.
function weaveColors(id,h){
 // Pigment follows the school, the chosen class or the original item.
 if(id>=actionCount)return [heroes[h][4],'#755198',gold];
 if(id>=items.length)return [powerColors[coursesFor(h)[id-items.length][6]],'#473275',heroes[h][4]];
 const [key,,,,,rarity,,meta]=items[id];
 if(meta)return enamelOf(id);
 if(key==='crown')return [gold,'#ce6933','#ff4f65'];
 if(key==='ribbon'||lastChance(id))return ['#ff5462','#97324a',gold];
 if(key==='mantle')return ['#bf85ff','#54306c','#f68ecb'];
 const j=id%7;
 return [['#fb8c45','#84d8ff','#b5e7ae','#ffa4d4','#6ffce5','#ff6f7d',gold][j],
  ['#954145','#376694','#378278','#945c9e','#287995','#993040','#9d5931'][j],rarity?tiers[rarity]:ivory]
}
const clothSprites=new Map();
function clothArt(part,id,h){
 const key=part+'-'+h+'-'+id;
 if(clothSprites.has(key))return clothSprites.get(key);
 const [a,b,u]=weaveColors(id,h),d='#32253e',v=ivory,k=items[id]?.[0],form=items[id]?.[7]?.form;
 const makeCloth=(x,y,f)=>clothSprites.set(key,pixels(x,y,f));
 switch(part){
  case 'crown':makeCloth(24,16,(R,E,L,P)=>{
   P(b,2,3,8,7,12,1,16,7,21,3,19,13,4,13);
   P(a,2,3,8,7,12,1,16,7,21,3,19,10,4,10);
   R(4,12,16,2,gold);R(7,7,2,2,v);E(12,9,2,3,u);R(11,7,2,2,v)
  });break;
  case 'hat':makeCloth(30,16,(R,E,L,P,S)=>{
   P(b,5,11,6,4,10,2,21,2,24,5,24,12);R(8,4,13,6,a);
   R(6,8,18,3,d);R(17,8,4,3,gold);R(2,11,26,3,b);R(3,11,23,1,a);S(v,9,5,11,3,16,3)
  });break;
  case 'plume':makeCloth(17,23,(R,E,L,P)=>{
   P(b,3,21,3,12,9,4,16,1,14,9,10,10,14,11,6,18);
   P(a,4,16,5,10,14,3,10,9);L(3,20,12,6,u,1);R(1,18,6,3,gold)
  });break;
  case 'mask':makeCloth(32,11,(R,E,L,P,S)=>{
   for(const x of [2,18]){
    S(b,x,2,x+11,2,x+10,8,x+2,8,x,2);R(x,1,12,2,a);
    R(x+1,3,2,2,v);R(x+8,8,3,1,u)
   }R(13,3,6,2,b);R(14,3,4,1,u)
  });break;
  case 'scarf':makeCloth(30,18,(R,E,L,P,S)=>{
   P(b,3,3,10,6,21,5,27,2,24,9,10,10);
   S(a,4,3,10,5,21,4,27,2);R(9,6,12,2,a);
   P(a,5,6,10,8,5,16,1,13);E(8,7,4,3,b);R(6,5,4,2,u)
  });break;
  case 'cape':makeCloth(40,32,(R,E,L,P,S)=>{
   P(b,14,2,26,2,29,11,38,29,30,26,24,30,19,28,9,30,2,26,8,20);
   P(a,14,3,10,17,5,24,13,21,20,7,24,4);
   P(a,26,4,29,16,35,25,29,22,23,10);S(u,8,23,4,26,10,28,14,27);S(u,31,23,36,27,30,24,26,28)
  });break;
  case 'plate':makeCloth(27,17,(R,E,L,P,S)=>{
   P(b,2,4,8,1,13,5,18,1,24,4,22,9,20,9,20,13,13,15,6,13,6,9,3,9);
   P(a,2,4,7,2,13,6,19,2,24,4,21,8,13,11,5,8);
   S(v,4,4,8,3,12,6);S(u,6,10,13,13,20,10);
   R(11,6,5,4,b);R(12,6,3,3,u);R(12,6,1,1,v)
  });break;
  case 'belt':makeCloth(28,9,(R,E,L,P,S)=>{
   R(2,2,24,5,b);R(2,2,24,2,a);R(11,1,7,7,gold);R(12,2,5,5,d);R(14,3,3,2,u);
   for(const x of [4,7,21,24])R(x,4,1,2,v)
  });break;
  case 'pouch':makeCloth(13,14,(R,E,L,P)=>{
   R(3,1,7,4,'#874744');R(1,4,11,8,'#714047');R(3,4,8,6,b);R(2,3,9,3,a);
   R(5,5,3,4,gold);R(5,5,1,1,v);R(3,10,6,1,u)
  });break;
  case 'boot':makeCloth(16,13,(R,E,L,P,S)=>{
   P(b,2,2,10,2,10,6,13,7,14,9,14,10,2,10);
   P(a,4,3,9,3,9,7,13,8,13,9,4,9);
   R(1,1,10,3,b);R(2,1,8,1,u);R(6,4,4,1,v);R(7,6,4,1,v);R(2,10,13,1,d);
   if(k==='boot')for(let x of [3,7,11])R(x,10,2,2,u);
   if(k==='skates'||k==='comet')for(let x of [4,12])E(x,10,2,1,u)
  });break;
  case 'glove':makeCloth(13,12,(R,E,L,P,S)=>{
   E(7,5,5,4,b);E(8,4,4,3,a);E(5,7,3,2,a);R(2,4,3,6,b);R(2,5,2,4,u);R(7,2,3,1,v);R(10,4,1,2,u)
  });break;
  case 'pack':makeCloth(18,28,(R,E,L,P,S)=>{
   R(5,2,7,5,d);R(4,4,10,21,b);E(9,5,5,3,a);
   R(4,6,9,16,a);R(3,9,12,3,d);R(3,19,12,3,d);R(6,5,2,13,v);R(9,7,2,13,b);
   R(3,9,11,1,u);R(3,19,11,1,u);R(4,24,9,2,d);R(2,13,3,5,gold)
  });break;
  case 'rack':makeCloth(18,28,(R,E,L,P,S)=>{
   for(const x of [3,8,13]){
    const y=x===8?2:5;
    P(a,x-1,16,x-1,y+2,x,y,x+2,y+2,x+2,17);R(x,y+3,1,6,v);R(x-1,y+1,3,2,u)
   }
   P('#71434b',2,13,16,13,14,25,4,25);R(2,13,14,4,b);R(2,14,14,1,a);R(4,22,10,2,gold);R(8,17,3,4,u)
  });break;
  case 'staff':makeCloth(21,75,(R,E,L,P,S)=>{
   R(8,12,5,61,d);R(9,15,3,57,'#a86442');R(9,16,1,54,'#f2b46f');
   for(const y of [18,23,49,68]){R(7,y,7,3,b);R(8,y,5,1,u)}
   P(b,2,5,6,13,14,13,18,5,18,14,11,19,4,14);
   S(gold,2,6,5,13,10,16,16,13,18,6);P(a,10,1,14,6,12,11,8,11,6,6);
   P(u,10,2,10,9,7,6);R(9,3,2,3,v);R(14,14,2,6,a);R(15,19,2,4,u)
  });break;
  case 'flask':makeCloth(11,16,(R,E,L,P,S)=>{
   R(4,1,4,5,'#964744');E(5,9,4,5,u);E(5,10,3,3,b);R(2,8,7,2,a);R(3,6,1,6,v);
   R(3,4,6,2,gold);R(4,1,4,2,'#dd9a57')
  });break;
  case 'tail':makeCloth(30,25,(R,E,L,P,S)=>{
   P(b,2,18,13,14,18,9,19,2,25,6,28,13,25,19,13,23,5,22);
   P(a,3,19,16,16,22,10,21,3,26,10,26,15,19,19,8,21);
   P(u,13,17,18,12,20,5,24,7,21,13,18,17);R(20,6,2,3,v)
  });break;
  case 'drive':makeCloth(18,24,(R,E,L,P,S)=>{
   R(7,4,2,18,d);E(8,3,2,2,a);R(8,2,1,2,v);
   E(8,15,7,7,b);E(8,15,6,6,a);E(8,15,5,5,d);
   for(const j of [-1,1]){L(8,15,8+4*j,12,b,2);L(8,15,8+3*j,19,u,2)}
   E(8,15,2,2,a);R(7,13,2,2,v)
  });break;
  case 'amulet':makeCloth(17,15,(R,E,L,P,S)=>{
   S(gold,1,1,4,5,8,7,12,5,15,1);P(b,4,9,8,5,12,9,8,13);
   P(a,5,9,8,6,11,9,8,12);R(7,7,2,2,v);R(7,11,2,1,u)
  });break
 }
 return clothSprites.get(key)
}
function pinFocus(c,x,y,s,col){
 const a=Math.ceil(s*.5),b=Math.max(2,Math.ceil(s*.28));
 for(const i of [-1,1])for(const j of [-1,1]){
  const u=x+i*a,v=y+j*a;
  box(c,u-(i>0?b-1:0),v,b,1,col);box(c,u,v-(j>0?b-1:0),1,b,col)
 }
}
function litLayer(p,t){
 return p.focus>=0?p.focus:t-p.wearAt<1.35?p.wearNow:-1
}
function scaleMail(plan,h){
 const {width,s,weave}=plan,cv=sheet(2*width,48),c=cv.getContext('2d');
 for(const {id,x,y,order} of weave){
  const [a,b,u]=weaveColors(id,h);
  box(c,width+x-s*.5,y+26,s+1,s+1,ink);
  box(c,width+x-s*.5,y+26,s,s,order%2?a:b);
  box(c,width+x-s*.5,y+26,s-1,1,order%2?u:a)
 }
 return cv
}
function garmentPiece(c,p,part,rows,x,y,z,hot,flip=false){
 if(!rows.length)return;
 const cv=clothArt(part,rows[0].id,p.h),w=cv.width*z,h=cv.height*z;
 pic(c,cv,x,y,z,flip);
 for(let i=1;i<Math.min(rows.length,3);i++){
  const [a,b,u]=weaveColors(rows[i].id,p.h),j=i*2-3;
  const cx=Math.round(x+j*w*.26),cy=Math.round(y+h*.17),r=Math.max(1,Math.round(w*.09));
  box(c,cx-r,cy-2,2*r+1,4,b);box(c,cx-r,cy-2,r*2,3,a);box(c,cx-r,cy-2,r,1,u)
 }
 if(hot>=0&&rows.some(q=>q.id===hot&&q.order<3))pinFocus(c,x,y,Math.max(10,w,h),gold)
}
function dressBack(c,p,t){
 const plan=kitPlan(p),{shape:{w,eyes,back},parts,cloth,weave}=plan,hot=litLayer(p,t);
 const low=p.h===2?-9:p.h===3?-4:0,bob=Math.round(sin(t*4+p.walk)*1.7);
 c.save();c.translate(Math.round(weightShift(p)),Math.round(gaitOffset(p)));
 const put=(n,x,y,z,flip=false)=>garmentPiece(c,p,n,parts[n],x,y,z,hot,flip);
 if(weave.length){
  if(!cloth.mail)cloth.mail=scaleMail(plan,p.h);
  c.drawImage(cloth.mail,-plan.width,-26);
  if(hot>=0)for(const a of weave)if(a.id===hot)pinFocus(c,a.x,a.y,plan.s+2,gold)
 }
 put('cape',-6-bob,low-3,p.h===2?1.57:1.34);
 put('tail',-back-9,low+3+bob,.98,true);
 put('pack',-back+1,low-11,1);
 put('rack',back-3,low-12,.96);
 put('drive',-back-8,low-16,.95);
 for(const layer of parts.staff){
  const {id,order:i}=layer,{x,y,a}=rodTip(p,plan.shape,i,bob);
  c.save();c.translate(x,y);c.rotate(a);
  const z=(13-y)/(64*cos(a));
  pic(c,clothArt('staff',id,p.h),0,31*z,z);
  if(id===hot)pinFocus(c,0,0,21,gold);
  c.restore()
 }
 c.restore()
}
function wristGear(c,p,x,y,sign,wrapped=false,t=0){
 if(!p.worn)return;
 const a=kitPlan(p).parts.glove;
 if(!a.length)return;
 const hot=litLayer(p,t);
 if(wrapped||p.h===3){
  // Keep the panda's actual fist weapons and the engineer's pincers readable.
  const [v,b,u]=weaveColors(a[0].id,p.h);
  x-=sign*(p.h===3?6:5);
  box(c,x-3,y-5,7,10,ink);box(c,x-2,y-4,5,8,b);box(c,x-1,y-4,3,8,v);box(c,x-2,y-4,5,2,u);
  for(let j=1;j<a.length&&j<3;j++)box(c,x-2,y-3+3*j,5,2,weaveColors(a[j].id,p.h)[0]);
  if(hot>=0&&a.some(q=>q.id===hot))pinFocus(c,x,y,12,gold)
 }else garmentPiece(c,p,'glove',a,x,y,p.h===2?1.17:.9,hot,sign<0)
}
function wear(c,p,t,joints){
 const {parts,shape:{w,eyes,shelf}}=kitPlan(p),hot=litLayer(p,t);
 const h=p.h,hull=h===3,sumo=h===2,low=sumo?p.skin===0?-2:-10:hull?-4:0;
 const z=sumo?1.26:hull?1.08:.95,bob=Math.round(sin(4*t)*1.2);
 const put=(n,x,y,scale=z,flip=false)=>garmentPiece(c,p,n,parts[n],x,y,scale,hot,flip);
 c.save();c.translate(Math.round(weightShift(p)),Math.round(gaitOffset(p)));
 put('plate',0,low-4,z);
 put('belt',0,low+4,z);
 put('pouch',-w+4,low+6,.85*z);
 put('flask',w-5,low+4,.85*z);
 put('scarf',0,low-7,z);
 put('amulet',1,low-3,.82*z);
 put('mask',hull?8:0,-eyes-(mutated(p,28)?9:0),hull?.67:sumo?1.07:.89);
 put('hat',0,-shelf+2,.98);
 put('crown',0,-shelf-(parts.hat.length?9:1),.89);
 put('plume',-12,-shelf-4+bob,.83,true);
 c.restore();
 for(const {x,y,angle} of joints?.feet||[]){
  if(!parts.boot.length)break;
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle);
  put('boot',0,hull?-1:-2,hull?.52:sumo?1.07:.87,sumo&&x<0);c.restore()
 }
 for(const {x,y} of joints?.hands||[])wristGear(c,p,x,y,x<0?-1:1,false,t)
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
// All coin faces and gem facets are drawn once. Even a field covered with
// uncollected loot needs only one sprite blit per distant pickup.
const LootShine=(()=>{
 const coins=[6,6,5,4,2,1,2,4,5,6].map((w,k)=>make(18,18,(R,E,L)=>{
  const edge=k<5?1:-1,x=k<5?8:9;
  E(x+edge*2,9,w,6,'#ad511f');E(x+edge,8,w,6,'#fa8a1a');
  for(let j=4;j<=12;j+=3)R(x+edge*(w+1),j,1,1,'#ffde6e');
  E(x,8,w,6,gold);E(x,7,w,5,'#fff075');
  if(w>1){
   E(x,8,w-1,5,'#d76b0e');E(x,9,w-1,4,'#ffac1d');
   R(x-1,5,2,7,'#ffed76');R(x,5,1,4,'#ffffca');
   if(w>3){R(x-2,6,1,2,'#ffda45');R(x-2,11,5,1,'#ffda45')}
  }
  const z=Math.round((w-1)*sin(k*.63-1));
  L(x+z,4,x+z-1,6,'#fffed2',2);
  R(x-1,2,3,1,ivory)
 }));
 const gems=Array.from({length:8},(_,k)=>make(16,18,(R,E,L)=>{
  // The bright edge changes as the light moves across the cut.
  for(let j=-7;j<=7;j++){
   const w=Math.round((7-Math.abs(j))*.85),p=Math.round(w*.45*sin(k*TAU/8));
   R(8-w,8+j,2*w+1,1,j<0?'#64eeff':'#308eda');
   R(8+p,8+j,w-p+1,1,j<0?'#37b5f6':'#215ebe');
   R(8-w,8+j,1,1,j<=0?'#dbffff':'#53ccff');
   R(8+p,8+j,1,1,j<0?'#f8ffff':'#85edff')
  }
  L(3,8,12,8,'#a4fcff');R(5,5,2,2,k<4?'#ffffff':'#abfff9')
 }));
 function trail(c,g,l,color,n){
  // Visual only. The collection sweep already draws its exact curved path.
  if(!n||!l.pull||l.home!==undefined||!trailOn(c))return;
  let dx=0,dy=0,d=Infinity;
  for(const p of g.ps)if(p.hp>0){
   const a=l.x-p.x,b=l.y-p.y,m=a*a+b*b;
   if(m<d){dx=a;dy=b;d=m}
  }
  if(!d||d===Infinity)return;
  const step=Math.min(8,3+l.age*80)/Math.sqrt(d);
  c.save();
  for(let i=1;i<=n;i++){
   c.globalAlpha=fxOpacity(c)*(.92-.19*i);
   box(c,l.x+dx*step*i-1,l.y+dy*step*i-1,5-i,5-i,color)
  }
  c.restore()
 }
 function spray(c,l,color,seed,n){
  const u=l.age/.39;
  if(!n||u>=1)return;
  c.save();c.globalAlpha*=fxOpacity(c)*(1-u*u);
  for(let j=0;j<n;j++){
   const a=seed*TAU+j*2.4,r=(5+u*15)*(1+j%2*.34);
   const x=l.x+cos(a)*r,y=l.y+sin(a)*r*.58-52*u*(1-u),w=u>.66?1:2;
   box(c,x,y,w,w+1,color);
   if(j%2===0)box(c,x,y-1,w,1,ivory)
  }
  c.restore()
 }
 function draw(c,g,l,full,h){
  const special=l.item!==undefined||l.boost!==undefined,money=!!l.g;
  const color=special?(l.item!==undefined?tiers[items[l.item][5]]:boosts[l.boost][2]):money?gold:cy;
  // A stationary drop's coordinates keep neighbouring pickups out of phase.
  // While moving, use its birth time so rapid movement won't cause flicker.
  const seed=mod(l.pull||l.home!==undefined?(g.t-l.age)*3.81:l.x*.039+l.y*.057,1);
  const accent=full&&(special||l.age<.4||g.loot.length<=128||mod(seed*47,1)*g.loot.length<128);
  if(accent){
   if(l.age<.39)spray(c,l,color,seed,countBits(c,special?8:5));
   if(l.pull)trail(c,g,l,color,countBits(c,4))
  }
  if(special){extraLoot(c,g,l,full,h);return}
  const age=l.age,spin=seed+age*(money?1.27:1.04);
  const hop=age<.32?4*(age/.32)*(1-age/.32):age<.46?(.46-age)*(age-.32)*48:0;
  const x=l.x,y=l.y+sin(age*5+seed*TAU)*1.6-hop*(l.pull?5:money?17:13);
  if(accent){
   if(hop>0)oval(c,x,l.y+5,6,2,'#1c102c88');
   light(c,x,y,money?25:22,color,.54+.15*cos(spin*TAU))
  }
  const frames=money?coins:gems;
  const sprite=frames[full?Math.floor(mod(spin,1)*frames.length):0];
  c.drawImage(sprite,Math.round(x)-sprite.width/2,Math.round(y)-9);
  if(accent&&countBits(c,3)){
   const phase=mod(age*.57+seed,1);
   if(phase<.21){
    const pulse=sin(phase*Math.PI/.21);
    twinkle(c,x-5+phase*47,y-6,3+6*pulse,color,pulse)
   }
  }
 }
 return {draw}
})();
