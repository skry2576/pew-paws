// Leviathan's workshop. These are the in-game masters, including the
// portraits. Only deliberate integer-frame changes are made to the poses.
const crewFrames={};
function crewSheet(g,draw){
 crewFrames[g]=Array.from({length:8},(_,i)=>pixels(48,40,(R,E,L,P,S)=>{
  const a=i*Math.PI/4;
  const ember=(x,y,len,dx)=>{
   P('#e63e26',x-3,y,x-3,y-3,x-1,y-2,x+dx,y-len,x+2,y-4,x+3,y-5,x+3,y,x,y+1);
   P('#ff9d20',x-2,y,x-1,y-4,x,y-2,x+dx,y-len+2,x+2,y,x,y+1);
   R(x-1,y-2,3,3,'#fff997');R(x,y-3,1,3,ivory)
  };
  draw(R,E,L,P,S,i,a,ember)
 }))
}
// Tiny skydrake with horned goggles, brass fuel tank and articulated wings.
crewSheet(15,(R,E,L,P,S,i,a,ember)=>{
 const [wine,shade,red,bright,coral,apricot,cream]=rust;
 const flap=[0,2,6,10,12,10,6,2][i],paw=Math.round(2*sin(a)),tail=Math.round(2*cos(a));
 P(wine,25,18,23,8,19,4+flap,23,4+flap,28,8,32,17);
 P(red,26,16,25,10,21,5+flap,27,8,30,16);
 // Wing bones fan open at the wrist. The trailing edge folds in thirds.
 P(wine,23,21,18,18,12,18+flap,14,14+flap,4,13+flap,9,9+flap,16,7+flap,8,2+flap,17,3+flap,23,8,21,15);
 P(bright,22,19,18,15,9,13+flap,6,12+flap,13,9+flap,19,8+flap,12,3+flap,19,5+flap,22,9,20,15);
 P(cream,6,12+flap,18,9+flap,11,14+flap,10,12+flap);
 P(apricot,12,18+flap,19,10+flap,18,16+flap,16,15+flap);
 S(coral,9,2+flap,17,3+flap,21,6+Math.floor(flap/2));L(8,11+flap,13,9+flap,coral);
 // Forked tail and rear feet.
 P(shade,21,28,16,33,10,32+tail,5,28+tail,11,29+tail,18,25);
 L(10,30+tail,17,28,coral);ember(5,29+tail,6,-2);
 for(const [x,y] of [[19,29+paw],[28,26-paw]]){
  L(x+2,y-4,x-2,y+1,wine,4);L(x+2,y-3,x-1,y,bright,3);
  R(x-2,y+2,4,2,red);R(x-1,y+3,2,2,cream);R(x+2,y+3,1,2,apricot)
 }
 E(23,24,8,6,wine);E(23,23,7,5,red);E(27,23,6,4,apricot);
 P(wine,22,26,25,17,32,16,33,21,27,27);
 P(bright,21,24,26,17,32,16,32,21,26,26);
 L(26,25,31,19,cream,3);L(23,26,26,26,coral);
 // Rounded boiler on the saddle.
 R(12,20,9,10,ink);R(11,22,11,6,ink);R(13,20,7,9,brass[0]);R(12,22,8,6,red);
 R(13,21,2,7,coral);R(12,20,9,2,brass[2]);R(13,20,6,1,brass[4]);R(12,28,9,1,gold);
 R(15,18,4,2,brass[1]);R(16,18,2,1,ivory);R(10,23,2,4,'#228894');R(10,23,1,3,cy);
 R(16,24,3,3,gold);R(17,23,1,3,ivory);
 // Ears, head, open jaw and tusks.
 P(wine,32,19,26,19,23,16,28,16,24,11,33,14);P(red,31,18,26,18,28,16,25,13,32,15);
 E(35,16,6,6,shade);E(35,15,6,5,bright);
 P(wine,36,16,43,16,45,18,45,21,39,20,40,24,36,23,32,20);
 P(coral,34,16,42,16,44,18,44,19,38,19,35,21);
 P(cream,31,19,34,19,38,23,40,23,39,24,34,23);
 R(42,17,1,1,wine);R(43,20,1,2,ivory);
 P(cream,30,12,26,10,25,6,29,9,33,9);L(27,10,30,12,apricot);
 P(cream,40,10,37,5,41,7,42,11);L(39,9,42,11,apricot);
 for(const [x,y,r] of [[41,12,3],[34,12,4]]){
  E(x,y,r,r,ink);E(x,y,r-1,r-1,gold);E(x,y,r-2,r-2,'#21577a');
  R(x-1,y-1,2,2,'#27dfed');R(x-1,y-1,1,1,ivory);R(x,y+1,2,1,'#64fcff')
 }
 R(37,16,2,2,ink);R(38,16,1,1,ivory);R(35,18,2,1,hot)
});
// The furnace walks on alternating piston pairs and drives a striped ram.
crewSheet(13,(R,E,L,P,S,i,a,ember)=>{
 const bob=Math.round(sin(a)),ram=[0,0,-1,-2,0,4,10,6][i];
 const pivot=(x,y,r)=>{
  E(x,y,r,r,iron[0]);E(x,y,r-1,r-1,brass[1]);E(x-1,y-1,r-2,r-2,gold);
  R(x-1,y-1,3,3,'#883933');R(x-1,y-1,1,1,ivory)
 };
 for(const [x,j] of [[14,1],[29,-1],[5,-1],[20,1]]){
  const y=27+j*bob*2;
  L(17,22,x,y-1,ink,5);L(17,22,x+1,y-1,iron[2],3);
  P(ink,x+1,y-3,x+5,y,x+5+j,y+7,x+j,y+7,x-1,y+1);
  P(rust[2],x+1,y,x+4,y,x+4+j,y+6,x+j,y+6);L(x+2,y,x+1+j,y+5,rust[4],2);
  L(x+1+j,y+6,x+3+j,y+6,gold);pivot(x+1,y,3)
 }
 L(6,13,6,21,ink,5);L(7,12,7,20,rust[2],3);L(7,12,14,12,rust[3],3);
 R(7,15,3,1,iron[4]);R(6,18,5,2,brass[1]);R(6,18,4,1,gold);
 R(11,9,7,8,iron[0]);R(12,9,5,6,brass[1]);R(13,9,2,6,gold);
 ember(14,8,6+bob,bob-1);R(10,8,9,3,iron[0]);R(11,8,7,2,brass[2]);R(12,8,4,1,ivory);
 const ax=31+Math.round(ram*.4),ay=10+Math.round(ram*.24),hx=40,hy=16+ram;
 L(23,16,ax,ay,ink,6);L(24,16,ax,ay,iron[3],4);
 L(ax,ay,hx-1,hy+1,ink,5);L(ax+1,ay,hx,hy+1,iron[2],3);L(ax+3,ay,hx+2,hy,iron[4]);
 pivot(ax+2,ay+1,4);pivot(hx,hy+1,3);
 P(iron[0],10,16,15,12,26,12,31,18,31,26,27,29,12,28,8,23);
 P(iron[2],10,16,16,13,25,13,30,18,21,21,15,22,11,25);
 L(15,14,24,14,iron[4]);R(20,11,6,2,brass[0]);R(21,10,4,2,brass[3]);
 P(brass[0],17,18,21,16,28,17,30,20,29,26,26,27,19,27,17,25);
 E(24,22,6,5,rust[3]);E(24,23,5,4,'#ff9d2e');E(24,24,4,3,brass[4]);
 for(const x of [19,22,25,28]){R(x,18,1,9,brass[0]);R(x+1,18,1,5,rust[2])}
 L(18,18,29,18,iron[0]);L(20,17,28,17,brass[2]);L(20,27,27,27,gold);
 pivot(13,21,5);L(11,23,15,19,ink);R(12,18,2,1,brass[4]);
 // Hammer tilts down when the piston extends.
 const x=hx-1,y=hy;
 P(ink,x-5,y+1,x+4,y-3,x+7,y+7,x-2,y+11);
 P('#a22e29',x-4,y+2,x+4,y-1,x+6,y+7,x-1,y+10);
 for(const b of [4,7]){L(x-1,y+b+1,x+4,y+b-1,gold,2);L(x,y+b+1,x+4,y+b,ivory)}
 L(x-5,y+1,x+3,y-2,iron[2],4);L(x-5,y+1,x+3,y-2,iron[4]);L(x-1,y,x+1,y+2,iron[3]);
 L(x-1,y+10,x+6,y+7,iron[0],2);L(x,y+10,x+6,y+8,rust[4])
});
// A revolving Fresnel lens, catwalk rail, anchor and wave-worn rocks.
crewSheet(25,(R,E,L,P,S,i,a)=>{
 for(const [x,y,r] of [[14,34,5],[32,33,5],[36,35,3],[9,36,3]]){
  E(x,y,r,3,iron[1]);E(x-1,y-1,r-1,2,iron[2]);L(x-r+2,y-2,x,y-3,iron[4])
 }
 S('#227987',10,31,12,26,17,26,19,22);S(cy,11,31,13,27,17,27);
 P('#721f43',19,19,29,19,33,35,15,35);
 P('#dd3243',20,19,28,19,31,35,18,35);L(21,20,19,35,hot,2);
 P('#ffecbb',18,27,30,24,31,29,17,32);R(18,27,2,4,'#efada0');
 R(15,34,18,2,iron[0]);R(16,34,16,1,brass[2]);
 E(26,25,2,2,ink);R(25,24,2,8,ink);L(22,27,30,27,ink,2);
 S(ink,22,29,22,31,26,33,30,31,30,29);R(26,25,1,8,gold);L(23,27,29,27,gold);
 S(gold,22,30,26,32,30,30);R(26,25,1,1,ivory);
 R(16,11,16,11,iron[0]);R(17,11,14,10,'#ae5326');R(18,12,12,7,'#ff9633');
 R(20,12,1,7,brass[0]);R(29,12,1,7,brass[0]);R(18,13,1,4,gold);
 const u=25+Math.round(sin(a)*2);
 E(u,15,5,5,brass[0]);E(u,15,4,4,gold);E(u,15,3,3,brass[4]);E(u,15,2,2,'#ffffff');
 L(12,9,12,21,iron[0],2);L(12,9,12,20,brass[2]);L(11,14,17,14,ink,2);L(11,14,16,14,gold);bolt(R,E,12,9);
 R(14,19,20,5,ink);R(15,20,18,1,gold);
 for(let x=16;x<34;x+=4)R(x,20,1,3,brass[2]);
 R(14,23,20,1,brass[1]);R(16,19,16,1,ivory);R(19,23,10,1,gold);
 E(24,5,2,2,brass[2]);R(23,4,2,1,ivory);
 P(ink,13,11,18,7,24,6,30,7,35,11);P('#e52e3a',15,10,20,7,26,7,32,10);
 L(19,8,23,7,hot);R(20,8,2,1,ivory);R(14,10,21,2,brass[1]);R(15,10,18,1,gold);R(22,10,7,1,ivory)
});
// The floating bell contracts while six ribbon tentacles move out of phase.
crewSheet(23,(R,E,L,P,S,i,a,ember)=>{
 const b=Math.round(cos(a)),rim=20+b;
 for(let j=0;j<6;j++){
  const x=12+4*j,y=rim+1,m=j*1.15+a,dx=Math.round(3*cos(m)),dy=Math.round(2*sin(m));
  const far=j===5?43+dx:x+j*2-7+dx,last=j===5?y-2+dy:y+12+dy;
  const half=j===5?35+dx:x+dx,yy=j===5?y+4:y+6;
  L(x,y,half,yy,'#8f2359',3);L(half,yy,far,last,'#a33d83',2);
  L(x,y+1,half+1,yy,j===3?hot:'#d958a4',2);
  S(j===3?'#ffcf79':'#f987d4',x,y,half,yy,far,last,far+1,last+2);
  S(j===3?'#fff478':'#ffc2ee',x+1,y,half+1,yy,far+1,last);
  if(j===5){R(far,last-1,3,3,gold);R(far+1,last,1,1,ivory)}
 }
 P('#a52f78',7,rim-2,10,11,18,6,25,4,34,8,39,14,40,rim-2,37,rim+2,11,rim+2);
 E(23,14+b,14,9,'#db4385');E(24,13+b,13,9,'#8e489d');E(24,12+b,11,8,'#643c88');
 P('#fe76bd',10,rim,10,14,14,9,18,8,14,12,13,17,16,rim);
 E(26,15+b,10,7,'#de3c62');E(26,16+b,8,6,'#ff7846');
 E(26,17+b,6,5,gold);ember(25,17+b,8+b,1);
 S('#ffa7dd',9,14+b,13,9+b,19,5+b,27,5+b,34,8+b,37,13+b);
 S(ink,17,rim-5,22,rim-3,23,rim-1,18,rim-2,17,rim-5);
 P(ink,18,rim-5,23,rim-3,23,rim-1,19,rim-2);
 P(ink,33,rim-5,28,rim-3,27,rim-1,32,rim-2);
 R(21,rim-3,1,1,ivory);R(29,rim-3,1,1,ivory);
 R(12,rim,24,5,ink);R(13,rim,22,3,brass[1]);R(14,rim,19,1,brass[4]);R(20,rim+1,9,1,brass[2]);
 for(const x of [16,33])bolt(R,E,x,rim+1);
 L(16,9+b,19,7+b,'#f28fce',2);R(18,7+b,3,2,ivory);R(15,10+b,1,2,ivory);
 S('#ffa9db',28,7+b,32,9+b,34,12+b);R(32,9+b,2,2,ivory);R(36,14+b,2,3,'#fff1ec')
});
// The manta has two asymmetric wings in three-quarter view. The tail runs
// through a separate set of anchors, preserving its curled tip.
crewSheet(35,(R,E,L,P,S,i,a)=>{
 const f=Math.round(3*sin(a)),ta=Math.round(2*cos(a)),deep='#25203f',blue='#364478',steel='#6374a4';
 S(brass[1],23,18,16,15,11,15+ta,6,16+ta,3,13+ta,6,9+ta,11,8+ta,14,9+ta);
 S(gold,23,17,16,14,11,14+ta,6,15+ta,3,12+ta,6,9+ta,11,8+ta);
 R(13,8+ta,3,2,'#ff823c');R(14,8+ta,1,1,ivory);
 P(deep,22,19,28,12,26,8-f,23,6-f,32,7-f,39,12,41,21);
 P(steel,27,15,31,11,28,8-f,34,10-f,38,18);
 P(rust[3],29,7-f,35,9-f,40,15,41,20,38,18,36,14,34,10);
 S(gold,29,7-f,35,9-f,39,15,40,19);L(36,11,39,16,'#fff8a4');
 P('#1a172f',13,15,21,13,29,14,39,17,45,23,44,27,40,26,35,27,30,24,18,22);
 P(blue,15,15,22,14,30,15,39,18,44,23,43,25,38,23,31,23);
 P(steel,24,15,30,15,38,18,43,22,32,19);
 L(31,15,38,17,'#5bcdcf');R(33,16,2,1,ivory);
 P(deep,33,21,41,22,42,25,36,25);L(36,22,40,23,gold,2);R(38,23,2,1,ivory);
 for(const j of [0,1,2]){const x=19+j*4;L(x,15,x+4,19,ink,3);L(x,14,x+4,18,brass[1],2);L(x,14,x+3,16,gold)}
 P(deep,24,17,14,22,5,21+f,11,26+f,23,30+f,32,29,38,27,33,23);
 P(blue,23,18,15,23,8,23+f,17,26+f,27,28+f,34,26,30,22);
 S('#49a1bf',12,22+f,18,22,23,19);L(22,21,28,26,steel,2);L(29,26,35,26,iron[4]);
 P(rust[3],5,21+f,12,25+f,21,26+f,23,23,28,29+f,17,29+f,10,26+f);
 P(gold,7,23+f,15,27+f,22,27+f,24,26+f,27,29+f,17,29+f,11,26+f);
 L(18,28+f,25,28+f,brass[4]);bolt(R,E,25,22);R(32,19,3,1,gold)
});
// The poison vent inflates, the valves open and the pressure gauge bends.
crewSheet(10,(R,E,L,P,S,i,a)=>{
 const h=Math.round(1.5*sin(a)),green='#a9ed42',metal='#397278';
 for(let j=0;j<3;j++){
  const x=12+j*7,y=11-j%2*4;
  R(x,y,6,11,iron[1]);R(x+1,y,3,9,metal);R(x-1,y-1,8,3,brass[1]);R(x,y-1,6,1,gold);
  E(x+4+Math.round(sin(a+j)),y-4,2,2,green)
 }
 P(metal,13,18,4,15,6,21,4,27,14,25);
 E(23,23,14+h,10+h,'#1f3a50');E(23,22,13+h,9+h,metal);E(23,21,11+h,8+h,'#56ada2');
 R(12,23,21,6,iron[1]);R(14,24,18,3,'#78bd36');R(14,25,17,1,'#d7ff57');
 for(let x=16;x<=30;x+=4)R(x,23,1,6,iron[1]);
 E(30,19,5,4,ink);E(30,19,4,3,green);R(31,18,1,4,ink);R(29,17,2,2,ivory);
 E(20,19,4,4,ink);E(20,19,3,3,brass[2]);E(20,19,2,2,ivory);L(20,20,19+h,17,rust[2]);
 R(34,22,6,5,ink);R(35,23,5,2,brass[1]);R(38,21,3,7,brass[2]);R(39,22,1,4,ivory);
 for(const x of [13,26]){L(x+2,29,x,34,ink,4);R(x,32,7,3,metal);R(x,32,6,1,cy)}
});
// The other four schools use the same pixel grid. Each drawing has its own
// silhouette. A second material identifies the secondary element on hybrids.
for(const [g,k] of deepWorkshop)crewSheet(g,(R,E,L,P,S,i,a,ember)=>{
 const s=schoolOf(3,g),j=partnerOf(g),col=schools[s][1],other=j<0?gold:schools[j][1];
 const dark=['#682445','#174947','#235188','#362564','#79314c'][s];
 const mid=['#d84d3b','#4b9c46','#458ed3','#6d4dbf','#ca4168'][s];
 const shine=['#ffe08b','#e9ff8a','#c4fbff','#ecc9ff','#ffc198'][s];
 const f=Math.round(sin(a)*2),b=Math.round(cos(a)*2);
 const eye=(x,y,r=3,hue=other)=>{
  E(x,y,r,r,ink);E(x,y,r-1,r-1,hue);
  R(x,y-1,1,3,ink);R(x-1,y-1,1,1,ivory)
 };
 const orb=(x,y,r,hue=col)=>{
  E(x,y,r+1,r+1,ink);E(x,y,r,r,dark);E(x,y-1,r-1,r-1,hue);
  R(x-1,y-r+1,2,1,ivory);R(x+2,y,1,1,shine)
 };
 const gem=(x,y,r,hue=col)=>{
  P(dark,x-r,y,x,y-r-3,x+r,y,x,y+r+3);
  P(hue,x-r+1,y,x,y-r-2,x+r-1,y,x,y+r);
  P(shine,x-r+1,y,x,y-r-2,x-1,y+2);L(x-1,y-r,x-2,y,ivory)
 };
 const foot=(x,y,w)=>{
  R(x-w,y,w*2,5,ink);R(x-w+2,y+1,w*2-4,2,iron[2]);R(x-w+3,y+1,w*2-10,1,iron[4]);
  for(let j of [-1,1]){R(x+j*(w-3),y,2,4,brass[2]);R(x+j*(w-3),y+1,2,1,gold)}
 };
 const fin=(x,y,h,z,hue=col)=>{
  P(dark,x-4,y,x+z,y-h,x+4,y+1);P(hue,x-2,y-1,x+z,y-h+1,x+2,y-1);L(x-2,y-1,x+z,y-h+1,shine)
 };
 const coil=(x,y,w,h)=>{
  R(x,y,w,h,ink);R(x+1,y+1,w-2,h-2,iron[2]);
  R(x+2,y+1,2,h-2,iron[4]);R(x+w-3,y+1,2,h-2,iron[1]);
  for(let j=2;j<h-1;j+=4){R(x,y+j,w,2,mid);R(x+1,y+j,w-3,1,other)}
 };
 switch(k){
  case 'viper':{
   // Articulated centipede. Its back arches as the feet take turns.
   for(let j=0;j<7;j++){
    const x=6+4*j,y=24-Math.round(9*sin(j*.49)+cos(a+j)*1.5),kick=(j%2?b:-b);
    L(x,y,x-3+kick,y+6,dark,2);L(x-3+kick,y+6,x-3+kick,y+10,other,2);
    E(x,y,5,5,ink);E(x,y,4,4,mid);E(x,y-1,3,3,other);
    R(x-1,y-3,2,1,shine)
   }
   L(34,21,37,11+b,dark,2);L(35,22,42,16-f,col,2);
   orb(37,11+b,2,other);orb(42,16-f,2,other);
   E(34,24,7,6,dark);E(35,23,6,5,mid);eye(37,22,3);
   L(37,27,42,26,ivory,2);L(37,29,41,30,shine);break
  }
  case 'eel':{
   const segs=10;
   for(let t=0;t<segs;t++){
    const x=5+t*3,y=21+Math.round(6*sin(a+t*.68)),r=t<3?t+1:4;
    E(x,y,r+1,r+1,ink);E(x,y,r,r,mid);E(x,y-1,r-1,r-1,col);R(x,y-2,1,1,shine)
   }
   const x=5+segs*3,y=21+Math.round(5*sin(a+segs*.68));
   fin(x-1,y-3,6,-4,other);E(x,y,7,6,dark);E(x+2,y-1,6,4,col);
   R(x+3,y+1,6,2,ink);R(x+6,y+1,1,2,ivory);eye(x+2,y-2);break
  }
  case 'urchin':case 'star':{
   const n=k==='star'?5:12;
   for(let j=0;j<n;j++){
    const r=j*TAU/n+a/n-Math.PI/2,dx=cos(r),dy=sin(r);
    const x=24+Math.round(dx*17),y=20+Math.round(dy*17);
    if(n===5){
     const u=Math.round(5*dy),v=Math.round(5*dx);
     P(mid,24-u,20+v,x,y,24+u,20-v);L(24,20,x,y,col,2)
    }else{L(23,19,x-1,y-1,dark,3);L(24,20,x,y,col)}
    R(x,y,2,2,shine)
   }
   E(24,20,10,10,dark);E(24,19,9,8,mid);
   for(const x of [21,29])eye(x,19,4);
   L(23,24,27,24,col);R(19,12,5,2,shine);break
  }
  case 'fang':case 'narwhal':{
   const tusk=k==='narwhal';
   P(mid,12,18,3,11+b,5,20,3,29-b,13,24);L(5,15+b,10,20,col);
   if(tusk){
    fin(20,17,9,-3);L(30,18,45,11,shine,2);
    for(let j=0;j<3;j++)L(33+3*j,17-2*j,34+3*j,19-2*j,gold)
   }else for(let j=0;j<5;j++)fin(13+j*4,17,7+j%3*3,-6+f,j%2?other:col);
   E(22,21,14,8,dark);E(23,20,12,7,mid);E(26,24,9,4,shine);
   if(!tusk)for(let x=16;x<26;x+=4)L(x,15,x-3,26,col,2);
   P(col,16,22,24,21,18,30+f,13,29+f);eye(30,18,4);L(32,24,35,23,ink);break
  }
  case 'siphon':{
   // Three glass catch vessels drain into a violet waterwheel.
   foot(23,31,16);
   for(let j=0;j<3;j++){
    const x=8+j*6,y=11-j*3;
    R(x-1,y-1,6,4,iron[2]);R(x,y,4,2,shine);R(x,y+3,4,16,ink);
    R(x+1,y+3,1,15,iron[4]);R(x,y+6+(i+3*j)%6,4,3,col);
    L(x+2,24,x+5,28,brass[2],2);L(x+5,28,29,28,brass[2],2)
   }
   E(31,22,10,10,dark);E(31,22,9,9,brass[2]);E(31,22,8,8,ink);
   for(let j=0;j<4;j++){
    const q=j*Math.PI/2+a/2;
    L(31,22,31+Math.round(cos(q)*7),22+Math.round(sin(q)*7),other,3)
   }
   orb(31,22,3,col);break
  }
  case 'pump':{
   for(const x of [11,30]){coil(x,14+(x===11?f:-f),6,14);R(x+1,9,4,6,brass[2])}
   foot(24,30,14);E(24,20,10,11,dark);E(23,19,8,10,mid);E(24,18,7,8,ink);
   R(22,6,5,6,iron[3]);R(20,5,9,3,gold);
   P(col,19,21,24,11+b,29,21,26,24,21,24);R(21,19,2,3,ivory);
   break
  }
  case 'floe':case 'brinicle':{
   const down=k==='brinicle';
   for(const [x,h] of [[13,12],[32,17],[23,23]]){
    if(!down)fin(x,30,h+(x===23?b:0),x<20?-4:3);
    else{P(mid,x-5,10,x,10+h,x+6,10);P(col,x-4,11,x,7+h,x+3,11);L(x-3,12,x,5+h,ivory)}
   }
   foot(23,down?8:29,16);orb(24,down?12:26,4,other);break
  }
  case 'reef':{
   // Carnivorous polyp with two opposing rows of teeth.
   for(let j=0;j<6;j++){
    const x=11+j*5,y=32+(j%2?f:-f);
    L(24,24,x,y,mid,4);L(x,y,x-3+b,y+3,col,2)
   }
   E(24,20,14,13,dark);E(24,20,12,12,mid);E(24,20,10,11,ink);
   for(let side of [-1,1]){
    const x=24+side*11;
    L(x,22,x+side*5,12,other,2);L(x+side*5,12,x+side*4,7+f,other,2);
    orb(x+side*4,7+f,3,other);
    for(let j=0;j<4;j++){
     const y=11+4*j;
     P(shine,x,y,x-side*(5+f),y+3,x,y+5)
    }
   }
   eye(24,20,4,other);break
  }
  case 'shell':case 'clam':{
   const gap=k==='clam'?6+f:4;
   for(let j=0;j<7;j++){
    const x=24+(j-3)*4;L(24,27,x,11+Math.abs(j-3)*2,dark,4);
    E(x,10+Math.abs(j-3)*2,4,5,mid);L(x,10+Math.abs(j-3)*2,24,24,col,2)
   }
   E(24,24,17,8,ink);E(24,27,16,5,mid);
   E(24,23,14,gap,dark);orb(24,22,5,other);
   if(k==='shell'){P(iron[3],13,16,36,16,34,27,24,35,14,27);P(dark,15,18,34,18,32,26,24,32,16,26);gem(24,24,4)}
   break
  }
  case 'penguin':{
   E(24,21,10,14,iron[0]);E(24,20,9,13,dark);E(25,24,7,9,ivory);
   for(const j of [-1,1]){
    L(23+j*8,19,23+j*14,24+j*f,mid,4);R(21+j*5,32,7,3,gold);eye(25+j*4,16,3,ivory)
   }
   R(18,8,11,2,shine);R(14,19,20,3,col);R(14,21,4,6,col);
   P(gold,25,18,31,18,27,20);orb(36,26+f,4);break
  }
  case 'comet':case 'flies':{
   const many=k==='flies';
   for(let j=0;j<(many?3:1);j++){
    const x=many?[15,22,34][j]:29,y=many?[14+f,27-b,17-f][j]:20;
    if(many){
     E(x-3,y-6,4,5+b,shine);E(x+3,y-5,3,3-f,other);orb(x,y,5);eye(x+2,y,2)
    }else{
     for(const j of [-1,0,1])P(j?mid:col,26,15+4*j,4+Math.abs(j)*6,20+8*j+f,25,25+4*j);
     gem(x,y,10,col);L(27,12,29,18,ivory);L(29,18,36,20,shine)
    }
   }
   break
  }
  case 'anchor':{
   E(23,9,6,6,iron[0]);E(23,9,5,5,other);E(23,9,3,3,dark);
   L(21,13,21,31,dark,6);R(22,14,3,17,iron[3]);R(22,14,1,17,shine);
   P(mid,5,20,14,25,11,26,23,31,36,25,33,24,43,18,40,29,38,27,24,36,9,29,7,31);
   S(col,7,24,12,28,23,33,37,26,41,21);R(12,15,23,4,iron[2]);R(13,15,21,1,iron[4]);orb(23,17,4+b%2);break
  }
  case 'octo':case 'anemone':{
   const coral=k==='anemone';
   for(let j=0;j<7;j++){
    const x=6+j*6,v=Math.round(3*sin(j+a)),y=coral?8+j%2*5+v:30+v;
    L(23,22,x,y,mid,3);L(23,22,x+1,y,col);
    orb(x+1,y,2,coral?other:shine)
   }
   E(24,coral?26:15,11,10,dark);E(24,coral?24:13,10,8,mid);
   if(coral)foot(24,30,14);else R(18,8,6,2,shine);
   for(const x of [20,29])eye(x,coral?24:17,4,ivory);
   break
  }
  case 'angler':{
   P(dark,12,18,3,12,6,22,3,31,14,27);E(22,22,14,11,dark);E(21,21,12,9,mid);
   P(ink,27,18,39,20,37,28,23,29);
   for(let x=26;x<36;x+=4){P(ivory,x,19,x+2,23,x+3,19);P(ivory,x-1,28,x,25,x+1,28)}
   eye(24,15,4);S(col,17,15,16,9,21,4,34,4+b,38,10+b);orb(38,11+b,3,gold);break
  }
  case 'sun':{
   // The three hot lenses outline the targeting triangle.
   const pts=[[9,28+f],[23,7+b],[39,28-f]];
   for(let j=0;j<3;j++){
    const [x,y]=pts[j],[x2,y2]=pts[(j+1)%3];
    L(x,y,x2,y2,dark,5);L(x,y,x2,y2,mid,3);L(x,y,x2,y2,other)
   }
   for(const [x,y] of pts)orb(x,y,4,other);
   E(24,22,7,7,dark);E(24,22,6,6,ink);ember(24,25,10+b,f);break
  }
  case 'moon':case 'flare':{
   const crescent=k==='moon',flare=k==='flare';
   if(flare)for(let j=0;j<8;j++){
    const q=TAU*j/8+a/4,dx=Math.round(15*cos(q)),dy=Math.round(15*sin(q));
    L(24,20,24+dx,20+dy,mid,2);E(24+dx,20+dy,2,2,other)
   }
   E(24,20,13,13,dark);E(24,19,12,12,mid);E(24,19,10,10,col);E(crescent?28:24,18,9,9,ink);
   if(flare)gem(24,18,5,other);else eye(crescent?27:24,19,6,other);
   L(7,23+f,41,16-f,iron[3],2);L(10,23+f,37,16-f,shine);
   if(crescent)orb(35,15-f,3);break
  }
  case 'plankton':case 'lantern':case 'drift':{
   const icy=k==='drift',lamp=k==='lantern',x=24+f;
   if(lamp){foot(24,30,12);coil(19,8,10,24);R(14,8,20,4,brass[1]);R(16,9,16,1,other)}
   else if(icy){
    for(let j=0;j<5;j++)E(10+7*j,21+j%2*4,6,6,shine);
    for(let j=0;j<5;j++)R(11+j*6,30+(i+j*5)%6,2,2,other)
   }else{
    for(let j=0;j<3;j++)orb(7+4*j,28-j*3+f,2+j%2);
    E(x-4,13,6,7,mid);E(x+5,13,5,7,col)
   }
   orb(lamp?24:x,20,lamp?8:7,other);eye((lamp?24:x)+2,20,4,col);
   if(lamp){R(15,27,18,2,brass[3]);L(17,10,17,28,iron[2]);L(31,10,31,28,iron[2])}
   break
  }
  case 'gill':{
   // The vanes fold into a narrow, breathing fan.
   for(let side of [-1,1])for(let h=0;h<4;h++){
    const x=24+side*(16-h*2+b),y=10+5*h;
    P(dark,24,29,x-side*4,y+6,x,y,24,y+4);
    L(24,25,x,y,mid,4);L(24,24,x,y-1,col,2);L(x,y,x-side*4,y+1,shine)
   }
   E(24,20,6,10,dark);R(22,10,4,15,mid);orb(24,13,4);eye(25,14,3);
   R(23,23,3,8,brass[2]);foot(24,30,9);break
  }
  case 'coral':{
   for(let z=-2;z<3;z++){
    const x=24+z*7,y=10+Math.abs(z)*4+Math.round(2*cos(z+a));
    L(22,30,x-2,y,dark,5);L(23,29,x-1,y,mid,3);
    L(x,y+5,x-3,y+1,col,2);L(x,y+4,x+4,y-1,col,2);orb(x,y-1,3)
   }
   orb(24,25,6);eye(25,25);
   foot(24,30,14);break
  }
  case 'kiln':case 'probe':case 'geysers':{
   const tall=k==='probe',dual=k==='geysers';
   foot(24,31,15);
   for(const z of (dual?[-1,1]:[0])){
    const x=24+z*10,h=tall?12:dual?19:17,w=dual?5:tall?7:11;
    coil(x-w,h,2*w,32-h);
    if(tall){
     for(let q=0;q<3;q++)orb(x+q*5-6,h-5+Math.round(sin(q+a)*2),2,other)
    }else if(z===-1)gem(x,h-7,4,col);
    else ember(x,h-3,9+b,f);
    R(x-w-2,h-3,w*2+4,4,iron[2]);R(x-w,h-3,w*2,2,shine);
    if(!dual)orb(x,24,5,tall?col:other)
   }
   break
  }
  case 'steam':case 'mist':{
   const spray=k==='mist';
   if(spray){
    P(dark,7,15,19,13,36,19,35,27,9,25);coil(13,12,10,15);
    E(11,20,6,9,mid);E(11,20,4,6,col);R(31,17,6,12,iron[2]);R(33,17,2,11,shine);
    for(let j=0;j<3;j++)R(39+(i+j)%5,17+j*6,2,2,other)
   }else{
    for(let x of [10,30])coil(x,14,8,18);
    P(mid,10,14,17,8,31,8,38,14,36,17,29,12,18,12,14,17);
    S(col,10,14,17,8,31,8,38,14);orb(24,19+f,4,other)
   }
   foot(24,30,15);break
  }
  case 'prism':{
   for(const x of [10,38])gem(x,20+(x<24?b:-b),4,other);
   P(dark,12,28,24,4+f,36,28);P(col,15,26,24,8+f,33,26);
   P(shine,15,26,24,8+f,22,23);P(ink,20,23,24,16,28,23);
   R(24,19,3,3,other);foot(24,29,13);break
  }
  default:throw new Error(k)
 }
});
const crewImage=(g,t,phase=0)=>crewFrames[g][mod(Math.floor(t*10+phase),8)];
function drawCompanion(c,o,w,t,i,fixed){
 const g=w.g,flip=cos(w.a)<0,side=flip?-1:1,kick=(fixed?w.kick:w.k)||0;
 const size=o.heavy?1.56:fixed?1.18:.99,hover=g===15||g===23||g===35||[11,20,21,12,39,14,28,26,37,49,38].includes(g);
 const x=o.x,y=o.y+(hover?Math.round(2*sin(5*t+i))-3:0);
 const f=g===13?(kick>0?3+Math.round((1-kick)*4):Math.floor(t*5)%3):mod(Math.floor(t*10+i),8);
 if(fixed){
  oval(c,x,o.y+15*size,17*size,5*size,'#160d2980');
  const r=o.heavy?20:14,b=Math.round(o.y+21*size);
  box(c,x-r,b,r*2,3,ink);box(c,x-r+1,b+1,Math.round((2*r-2)*clamp(o.life/(o.duration||3),0,1)),1,o.heavy?gold:cy)
 }
 if(g===35&&w.away>t)return;
 const cy0=y-Math.round((fixed?-1:0)+kick*2);
 pic(c,crewFrames[g][f],x,cy0,size,flip);
 if(w.r){box(c,x-9,cy0-17*size,8,4,ink);box(c,x-8,cy0-17*size+1,6,2,tiers[rankTier(w.r)])}
 const fire=g===25||g===13||g===15,point=g===13?0:g===25?2:g===15?17:6;
 if(fire||kick>.1){
  light(c,x+point*side*size,cy0+(g===25?-5:0),size*(17+9*kick),g===25?'#ffe55d':machines[g].color,.16+.23*kick*flashLevel(c)+.055*sin(t*14))
 }
}
const gasPuffs=Array.from({length:5},(_,j)=>pixels(32,24,(R,E,L,P,S)=>{
 for(let i=0;i<5;i++){
  const x=5+i*5,y=14-Math.round(sin(i+j*.8)*2+(i>0&&i<4?3:0));
  const r=4+i%2;
  E(x,y,r+1,r,'#428253');E(x,y-1,r,r,'#7eca40');E(x-1,y-2,r-1,r-2,'#b8ee55');
  R(x-2,y-r,3,1,'#eaff86')
 }
 R(9+j,2,2,2,'#cdff59');R(24-j,4,2,2,'#a4e45b')
},null));
const fuseArt=Array.from({length:4},(_,k)=>pixels(19,20,(R,E,L,P,S)=>{
 E(9,12,6,6,rust[1]);E(9,11,5,5,rust[3]);E(8,10,3,3,'#ff902c');R(6,8,3,2,ivory);
 R(7,5,5,2,brass[1]);R(7,5,4,1,gold);S('#cb6a34',9,5,10,3,12,2,14,3);
 R(13+k%2,2,3,3,gold);R(14,1+k%2,1,4,ivory);R(12,3,5,1,brass[4])
}));
const panicEye=pixels(17,11,(R,E,L,P)=>{
 E(8,5,7,4,ivory);E(8,5,4,4,brass[2]);E(8,5,2,3,ink);
 L(2,9,14,1,ink,2);L(2,8,14,0,hot)
});
const spiralVenom=pixels(15,14,(R,E,L,P,S)=>{
 E(7,7,6,5,'#4a254d');S('#ceff53',1,7,3,3,10,2,13,5,12,9,8,12,4,10,4,6,7,5,10,6,9,8,7,8);
 R(3,3,3,1,ivory);R(7,7,2,1,gold)
});
function plusPixel(c,x,y,n){
 box(c,x-3*n,y-n,7*n,3*n,'#076668');box(c,x-n,y-3*n,3*n,7*n,'#076668');
 box(c,x-2*n,y,5*n,n,'#acffb9');box(c,x,y-2*n,n,5*n,'#d2ffda')
}
function gasCloud(c,x,y,r,t,count){
 for(let j=0;j<count;j++){
  const a=TAU*j/count+t*.24,sc=.82+.3*sin(t*3+j);
  const puff=gasPuffs[mod(Math.floor(t*7)+j,5)];
  pic(c,puff,x+cos(a)*r,y+sin(a)*r-4*sin(t*4+j),sc*(.78+r/112),j%2)
 }
}
// Ground contours and support units are independent of optional hit numbers,
// particle density and flash intensity. Crosses denote a friendly zone.
function drawFields(c,p,t,full){
 for(const z of p.gardens||[]){
  const {x,y,r,s}=z,col=schools[s][1],active=dist(z,p)<=r;
  const available=s===1&&p.gasBurnt>t?1-(p.gasBurnt-t)/.65:1;
  const visible=fxOpacity(c)*(c.ppView?.area??100)/100;
  c.save();c.globalAlpha*=.24+.76*visible;
  oval(c,x,y,r,r,col+(active?'22':'12'));
  for(let j=0;j<120;j++){
   const a=TAU*j/120,u=x+Math.round(cos(a)*r/2)*2,v=y+Math.round(sin(a)*r/2)*2;
   box(c,u-1,v-1,j%5?3:4,j%5?3:4,j%5?col+'be':ivory)
  }
  c.restore();
  c.save();c.globalAlpha*=visible;
  if(!s){
   const n=full?18:10;
   c.globalAlpha*=.72;
   for(let j=0;j<n;j++){
    const a=TAU*j/n,u=cos(a)*r,v=sin(a)*r;
    PixelFire.fire(c,x+u,y+v+5,t+j*.18,.54+.12*sin(t*6+j*3),j%2)
   }
  }else if(s===1){
   c.globalAlpha*=.56*available;
   gasCloud(c,x,y,r*.9,t,full?16:9);
   c.globalAlpha*=.45;gasCloud(c,x,y,r*.52,t*1.2,full?10:5)
  }else{
   c.globalAlpha*=.83;
   for(let j=0;j<(full?16:8);j++){
    const a=TAU*j/(full?16:8)+t*(s===3?-.84:.12),d=r-8+sin(j*13+t*3)*5;
    pic(c,sigils[schools[s][2]],x+cos(a)*d,y+sin(a)*d,1.1)
   }
  }
  c.restore();
  const u=y-5;
  oval(c,x,y+6,16,5,ink);oval(c,x,y+5,15,4,col);
  pic(c,crewImage([13,10,17,29,24][s],t),x,u,.89,s%2);
  plusPixel(c,x-1,y+9,2);
  if(active&&p.hp<maxhp(p)){
   c.save();c.globalAlpha*=visible;
   const k=mod(t+(s%2)*.5,1);plusPixel(c,p.x+(s%2?22:-22),p.y-k*36-6,1.5);c.restore()
  }
 }
 const b=p.bloom,age=t-b?.t;
 if(!(age>=0&&age<.77))return;
 const u=age/.77,r=132*Math.sqrt(u),col=b.key===1?'#ffb539':schools[b.key%10][1];
 c.save();c.globalAlpha*=clamp(2*(1-u),0,1)*fxOpacity(c)*(c.ppView?.area??100)/100;
 light(c,b.x,b.y,140,col,.55*flashLevel(c));
 for(let j=0,n=full?18:9;j<n;j++){
  const a=j*TAU/n,x=b.x+r*cos(a),y=b.y+r*sin(a);
  if(b.key===1){
   if(j%2)pic(c,gasPuffs[j%5],x,y,1.25);
   PixelFire.fire(c,x,y+8,t+j*.49,1.18-u*.52,j%2)
  }else pic(c,sigils[schools[p.fields[j%2]][2]],x,y,2.1-u);
  if(b.inside&&(b.key===1||b.key===13||b.key===24)&&j%3===0)
   plusPixel(c,b.x+r*.57*cos(a),b.y+r*.48*sin(a)-u*32,2)
 }
 c.restore()
}
function lavaCrack(c,x,y,a,r,n,t){
 for(let j=0;j<n;j++){
  const dir=a+(j-(n-1)/2)*Math.min(.36,TAU/n),dx=cos(dir),dy=sin(dir);
  let q=x,v=y;
  for(let h=1;h<=8;h++){
   const b=sin(23*j+10*h)*Math.min(6,r*.06);
   const u=Math.round((x+dx*r*h/8-dy*b)*.5)*2,w=Math.round((y+dy*r*h/8+dx*b)*.5)*2;
   line(c,q,v,u,w,'#732532',5);line(c,q,v,u,w,'#ff712b',3);
   line(c,q,v,u,w,'#fff699',1.5);
   if(h===5&&j%2===0)PixelFire.fire(c,u,w+4,t+j*.09,.64);
   q=u;v=w
  }
 }
}
function drawFlight(c,v,t){
 const isRay=v.k==='rayfish';
 const u=clamp((t-v.start)/(v.end-v.start),0,1);
 if(isRay){
  const a=v.angle,side=cos(a)<0;
  c.save();c.translate(v.px,v.py);c.rotate(a);if(side)c.scale(1,-1);
  if(trailOn(c)){
   c.save();c.globalAlpha*=fxOpacity(c);
   for(let j=0;j<6;j++){
    c.globalAlpha*=.84;
    const off=j*7+10;
    box(c,-off,-11+j,8,3,j<2?'#fff171':'#fa6b27');
    box(c,-off,9-j,8,3,j<2?'#fff171':'#fa6b27')
   }
   c.restore()
  }
  pic(c,crewImage(35,t),0,0,v.heavy?1.35:1.07);
  c.restore()
 }else{
  const f=Math.min(1,u*4),dx=cos(v.a)*12,dy=sin(v.a)*12;
  const x=v.x+(v.tx-v.x)*f+v.arm*(16+9*sin(f*Math.PI));
  const y=v.y+(v.ty-v.y)*f-42*sin(f*Math.PI)-f*10;
  if(u>.65)light(c,x,y,19,v.poisoned?'#bbff42':'#ff6721',flashLevel(c)*.57);
  c.save();c.globalAlpha*=fxOpacity(c);
  pic(c,fuseArt[Math.floor(t*12)%4],x+dx*(1-f),y+dy*(1-f),.68+.34*u);
  c.restore()
 }
}
function crewFx(c,f,t,full){
 if(!['split','smoke','duel','testJelly','testRay','shoal','sleet'].includes(f.k))return false;
 const u=(t-f.t)/.6;if(u<0||u>=1)return true;
 c.save();c.globalAlpha*=fxOpacity(c)*clamp((1-u)*2.3,0,1);
 const {x,y,r:a,b}=f;
 if(f.k==='shoal'||f.k==='sleet'){
  c.globalAlpha*=(c.ppView?.area??100)/100;
  const fan=f.k==='sleet',r=(fan?b:a)*Math.min(1,Math.sqrt(u*1.75));
  const count=full&&r>48?12:7;
  for(let i=0;i<count;i++){
   const s=fan?(f.g??2):f.to>=0&&i%2?f.to:b;
   const q=fan?a+(i/(count-1)-.5)*1.47:(TAU*i/count)+(b===3?-1:1)*u*.77;
   const offset=r*(.82+.12*cos(i*4+u*11));
   const X=x+offset*cos(q),Y=y+offset*sin(q);
   const scale=.94+.34*sin(u*Math.PI+i);
   if(s===0)PixelFire.fire(c,X,Y,t+i*.27,scale*.73);
   else if(s===1){pic(c,gasPuffs[i%5],X,Y,scale*.75);box(c,X,Y-8,3,3,'#dcff77')}
   else if(s===2){
    const dx=Math.round(5*cos(q)),dy=Math.round(5*sin(q));
    box(c,X-dx,Y-dy,4,4,'#4b8cd2');box(c,X,Y,5,5,'#66dfff');box(c,X+dx,Y+dy,3,3,'#e2ffff')
   }else if(s===3){
    for(let k=0;k<4;k++){
     const z=q+.048*k;box(c,x+offset*cos(z),y+offset*sin(z),6-k,6-k,k?'#ae70ff':'#ffdfff')
    }
   }else pic(c,sigils.blight,X,Y,scale*1.26)
  }
  if(full)light(c,x,y,r,f.c,.21)
 }else if(f.k==='split'){
  c.globalAlpha*=(c.ppView?.area??100)/100;
  const r=b*Math.min(1,Math.sqrt(u*3));
  light(c,x+cos(a)*r*.5,y+sin(a)*r*.5,r*.73,'#ff581d',.4*flashLevel(c));
  lavaCrack(c,x,y,a,r,5,t)
 }else if(f.k==='smoke'){
  c.globalAlpha*=.61*(c.ppView?.area??100)/100;
  gasCloud(c,x,y,a*Math.sqrt(u),t,full?15:8)
 }else if(f.k==='duel'){
  if(u<.32)for(let j=0;j<3;j++){
   const rad=a+(j-1)*.24;
   box(c,x+cos(rad)*b*u*3,y+sin(rad)*b*u*3,6,5,j===1?ivory:f.c)
  }
 }else if(f.k==='testRay'){
  const r=Math.sin(Math.PI*u)*96;
  drawFlight(c,{k:'rayfish',px:x+cos(a)*r,py:y+sin(a)*r,angle:u<.5?a:a+Math.PI,start:f.t,end:f.t+.6},t)
 }else for(let j=-1;j<=1;j++)
  drawFlight(c,{k:'jelly',x,y,a,arm:j,start:f.t,end:f.t+.6,tx:x+cos(a)*81,ty:y+sin(a)*81},t);
 c.restore();return true
}
function pilotAura(c,p,t,full){
 const f=p.crewCast;if(!f)return;
 const {x,y,k,range}=f,u=(t-f.t)/.72;
 if(u<0||u>1&&k!==4||k===0)return;
 const swing=p.swing,v=(t-swing?.t)/.24;
 if(k===4&&(!swing||v>=1))return;
 c.save();c.globalAlpha*=fxOpacity(c)*(c.ppView?.area??100)/100;
 if(k===4){
  const {x,y,face}=swing,dir=face*(swing.k%2?-1:1);
  // A curved, tapered sting stays attached to the ray through reversals.
  const head=dir*TAU*v;
  for(let j=56;j>=0;j--){
   const u=j/56,a=head-dir*3.03*u,r=range-22*sin(u*3.14);
   const q=x+cos(a)*r,z=y+sin(a)*r,w=Math.round(2+9*(1-u));
   box(c,q-w-2,z-w-2,2*w+4,2*w+4,'#892944');
   box(c,q-w,z-w,2*w+1,2*w+1,j%8<2?'#ffae40':'#ff641f');
   box(c,q-w*.6,z-w*.6,w+2,w+2,u<.33?ivory:gold);
   if(j%7===0&&full){
    light(c,q,z,43,'#ff721b',.57*flashLevel(c));
    PixelFire.fire(c,q+cos(a)*9,z+sin(a)*9+6,t-j*.012,.65+.42*u)
   }
  }
  c.translate(x+cos(head)*range,y+sin(head)*range);c.rotate(head+dir*Math.PI*.5);
  pic(c,crewImage(35,t),0,0,2.18)
 }else{
  c.globalAlpha*=Math.min(1,(1-u)*1.8);
  const r=Math.sqrt(Math.min(1,u*1.66))*range;
  if(k===1){
   light(c,x,y,r*.82,'#ff7140',.68*flashLevel(c));
   lavaCrack(c,x,y,0,r,full?18:12,t);
   // Lift chunks of pavement away from the fissures, then drop them.
   for(let j=0,n=full?16:8;j<n;j++){
    const a=j*TAU/n+.23,d=r*(.7+.22*cos(13*j)),s=j%3+2;
    const x1=x+cos(a)*d,y1=y+sin(a)*d,z=y1-(16+4*s)*sin(Math.PI*u);
    oval(c,x1,y1+5,s*2,s,'#170c2780');
    box(c,x1-s,z-s,3*s,3*s,'#4c2531');box(c,x1-s,z-s,2*s,s,'#ff8a39');
    box(c,x1,z,2*s,s,'#ac4938');box(c,x1+s,z-2*s,s,s,'#fff89f');
    if(full&&j%2===0)PixelFire.fire(c,x1,y1+2,t+j*.1,.88)
   }
   pic(c,crewFrames[13][6],x+32,y+15,1.85)
  }else if(k===2){
   light(c,x,y-27,Math.max(64,r),'#ffe795',.88*flashLevel(c));
   // Discrete fans of light project away from the Fresnel lens.
   const spokes=full?12:8;
   for(let j=0;j<spokes;j++){
    const a=j*TAU/spokes+u*1.2,reach=r*(.74+.18*cos(j*4));
    for(let h=0;h<18;h++){
     const w=3+Math.floor(h/5),d=23+(reach-23)*h/18;
     box(c,x+cos(a)*d-w,y-48+sin(a)*d-w,2*w,2*w,h<10?'#ffef9770':'#ffd66035')
    }
    const q=x+cos(a)*reach,z=y-48+sin(a)*reach;
    box(c,q-3,z-12,6,24,gold);box(c,q-10,z-3,20,6,gold);
    box(c,q-2,z-9,4,18,ivory);box(c,q-7,z-2,14,4,ivory)
   }
   pic(c,crewImage(25,t),x,y-48,1.92);
   light(c,x,y-54,51,'#fff1a9',.96*flashLevel(c))
  }else{
   gasCloud(c,x,y,r,t,full?24:12);
   pic(c,crewImage(23,t),x,y-47,1.8);
   for(let j=0;j<7;j++)pic(c,spiralVenom,x+cos(TAU*j/7)*r*.78,y+sin(TAU*j/7)*r*.78,1.2)
  }
 }
 c.restore()
}
