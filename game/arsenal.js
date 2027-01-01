// Workshop sprites and articulated weapon poses. Dojo supplies the
// matching hand equipment, wardrobe frames and contact animations.
function teeth(R,E,L,P,S,x,y,r){
 for(let i=0;i<10;i++){
  const a=i*TAU/10,pt=(b,l)=>[x+Math.round(cos(b)*l),y+Math.round(sin(b)*l)];
  P(i%2?iron[4]:ivory,...pt(a-.36,r-3),...pt(a,r),...pt(a+.2,r-4))
 }
 E(x,y,r-2,r-2,iron[2]);E(x,y,r-3,r-3,iron[4]);E(x,y,r-4,r-4,iron[3]);
 E(x,y,3,3,ink);E(x,y,2,2,'#8cc944');R(x-1,y-1,2,2,ivory)
}
const sawBlade=pixels(23,23,(...a)=>teeth(...a,11,11,10));
const chargeMine=pixels(23,19,(R,E,L,P,S)=>{
 for(let i=0;i<3;i++){R(2+7*i,9,5,8,ink);R(3+7*i,12,3,4,iron[3]);R(3+7*i,13,3,2,iron[1])}
 E(11,9,9,5,iron[0]);E(11,8,9,5,'#ac315f');E(11,7,8,4,'#f55c80');
 E(11,6,6,3,ink);E(11,6,4,2,'#f64f8e');R(9,5,4,2,ivory);
 for(let x of [4,10,16])R(x,11,3,1,gold)
});
const modulesArt=machines.map(({key,color})=>pixels(38,29,(R,E,L,P,S)=>{
 const shell=(x,y,w,h,m=iron[2],hi=iron[4])=>{
  P(ink,x+3,y,x+w-2,y,x+w,y+2,x+w,y+h-2,x+w-2,y+h,x+2,y+h,x,y+h-2,x,y+3);
  R(x+1,y+2,w-2,h-4,m);R(x+2,y+1,w-4,h-4,m);
  R(x+3,y+1,w-5,2,hi);R(x+2,y+3,2,2,hi);R(x+2,y+h-4,w-4,3,iron[1])
 };
 const hub=(x,y,r,c=color)=>{
  E(x,y,r,r,iron[0]);E(x,y,r-1,r-1,iron[2]);E(x,y-1,r-2,r-2,iron[4]);
  E(x,y,r-3,r-3,ink);E(x,y,r-4,r-4,c);R(x-1,y-1,2,2,ivory)
 };
 const fin=(x,y,tint=gold)=>{R(x,y,3,6,iron[0]);R(x,y,2,5,tint);R(x,y,2,2,ivory)};
 if(key==='twin'){
  for(const y of [6,16]){
   shell(12,y,23,8);R(25,y+2,9,4,ink);R(25,y+2,8,1,iron[4]);
   R(31,y+2,3,4,brass[1]);R(31,y+2,3,2,gold);
   for(let x of [20,23,26])fin(x,y+1)
  }
  shell(4,5,15,19,brass[1],brass[3]);R(8,6,9,6,brass[2]);R(7,7,7,2,brass[4]);
  R(3,11,12,8,ink);R(4,12,10,4,'#b65a27');R(5,12,8,3,gold);R(6,12,3,2,ivory);hub(16,14,5)
 }
 if(key==='saw'){
  shell(4,6,17,17,'#4d8161','#9fe357');L(7,10,13,6,ink,2);L(8,13,15,8,ink,2);
  R(4,14,8,7,iron[1]);R(4,14,7,2,color);R(5,17,5,1,iron[3]);
  teeth(R,E,L,P,S,24,14,12);E(24,14,6,6,ink);E(24,14,5,5,'#488367');R(21,12,7,5,'#82d534');
  L(23,13,25,15,ivory,2);L(10,19,21,11,iron[0],3);L(11,18,21,11,gold)
 }
 if(key==='rail'){
  shell(3,6,15,17,'#23577e','#74d0ef');R(4,9,3,9,ink);R(4,9,2,9,cy);
  for(const y of [6,17]){
   P(iron[1],11,y,29,y,36,y+2,36,y+5,13,y+5);
   R(13,y,17,3,iron[3]);R(15,y,13,1,ivory);
   R(16,y+3,19,2,'#4c83ab');R(26,y+2,2,3,iron[1]);R(31,y+2,3,3,cy);
   for(let x of [13,17,21])fin(x,y-1,'#6acbe6')
  }
  R(16,12,20,4,'#317cb9');R(16,13,21,2,cy);R(20,13,13,1,ivory);
  hub(12,14,6)
 }
 if(key==='hive'){
  R(8,4,19,20,iron[1]);R(8,4,13,3,iron[4]);shell(3,7,12,15,rust[2],rust[5]);
  R(3,10,8,8,rust[2]);R(3,10,7,4,rust[4]);R(4,10,5,2,rust[6]);R(4,16,6,3,ink);R(5,16,4,1,gold);
  shell(11,2,21,24,rust[3],rust[5]);
  for(let y of [5,15])for(let x of [14,23]){
   R(x,y,7,8,iron[1]);R(x+1,y+1,6,6,iron[4]);E(x+4,y+4,3,3,ink);E(x+4,y+4,2,2,rust[4]);R(x+4,y+2,2,2,ivory)
  }
  for(const y of [8,18]){R(31,y-2,2,5,ink);R(32,y-1,2,3,rust[4]);R(34,y,1,1,brass[4])}
 }
 if(key==='tesla'){
  shell(5,17,24,9,'#644899','#c792ff');R(14,8,7,15,iron[1]);R(15,9,4,12,iron[3]);R(16,9,1,11,ivory);
  for(let i=0;i<3;i++){
   let y=11+i*4;E(17,y,9-i,2,ink);R(9+i,y-1,17-i*2,2,'#d18143');R(11+i,y-1,8,1,gold);R(22-i,y-1,2,1,ivory)
  }
  E(17,6,6,5,ink);E(17,6,5,4,'#874ad0');E(17,5,4,3,color);E(16,4,2,1,ivory);
  S(color,3,15,6,10,3,9,9,4,8,7,12,6);S(color,22,5,29,4,26,7,33,10,29,11,34,16);
  S(ivory,20,6,26,5,24,7,31,10);R(14,21,7,2,color)
 }
 if(key==='torch'){
  shell(4,7,19,17,rust[2],rust[4]);R(9,3,7,7,iron[1]);R(8,3,9,3,brass[2]);R(10,3,6,1,brass[4]);
  R(5,10,12,8,iron[0]);R(6,11,10,5,rust[3]);R(7,11,8,2,brass[3]);
  for(let x of [8,12])R(x,11,2,6,iron[1]);
  P(ink,16,10,24,9,28,6,30,7,30,21,25,22,21,19,16,19);
  P(brass[1],17,11,23,10,28,8,28,20,22,17,17,17);
  R(19,11,4,3,brass[3]);fin(17,10,iron[3]);R(25,7,4,15,rust[3]);R(26,8,2,10,brass[3]);
  P(rust[4],29,9,36,7,33,13,36,15,31,20,30,17,28,18);
  P(gold,29,11,34,9,31,13,34,15,31,16,29,18);R(29,13,3,3,ivory)
 }
 if(key==='miner'){
  shell(3,15,31,11,iron[2],'#f994ab');shell(7,7,13,13,'#a13766','#ff80ac');
  for(const x of [8,16,24]){E(x,21,4,4,ink);E(x,21,2,2,iron[3]);R(x,20,1,2,ivory)}
  L(6,16,14,6,iron[0],4);L(7,15,14,6,brass[2],2);R(14,5,11,5,iron[1]);R(14,5,9,2,brass[3]);L(22,5,27,10,iron[1],3);
  E(14,7,4,4,ink);E(14,7,3,3,iron[3]);R(13,6,2,2,ivory);
  E(27,13,7,5,ink);E(27,12,6,4,'#e33e75');E(27,11,4,2,color);R(25,10,4,2,ivory);
  S(gold,21,14,25,16,29,16,33,14);R(5,6,3,6,iron[2]);R(4,4,5,4,color);R(5,4,2,2,ivory)
 }
 if(key==='cryo'){
  shell(5,10,24,14,'#385fa3','#72edff');
  for(let x of [8,12,16,20,24]){
   const h=x===16?1:x%8===0?7:5,t=x<16?-3:x>16?3:0;
   P('#267ac6',x-4,15,x+t-3,h+2,x+t,h,x+t+3,h+3,x+3,15,x,19);
   P('#73e7ff',x-3,14,x+t-2,h+2,x+t,h,x+1,13,x,16);
   S(ivory,x-2,11,x+t-2,h+3,x+t,h,x+t+2,h+4)
  }
  R(5,16,24,5,iron[1]);R(7,17,20,2,iron[3]);
  for(const x of [7,22]){R(x,14,4,9,'#337bb9');R(x,14,4,3,cy);R(x,14,2,2,ivory)}
  hub(16,18,6)
 }
 if(key==='laser'){
  shell(2,8,27,14,'#934263','#ff7994');
  for(let x of [4,9,14]){R(x,5,4,19,ink);R(x,6,3,16,iron[2]);R(x,6,3,3,iron[4]);R(x,12,3,5,color)}
  E(23,14,10,10,ink);E(23,14,9,9,iron[2]);E(23,13,8,8,iron[4]);
  E(24,14,7,7,ink);E(25,14,6,6,'#9d134b');E(25,14,5,5,'#fc235b');E(26,14,3,4,color);
  R(23,10,3,2,ivory);R(26,13,3,3,ivory);R(29,13,7,3,'#fb3466');R(29,14,8,1,ivory)
 }
 if(key==='well'){
  for(const j of [-1,1]){
   P(iron[1],4,14,5,14+8*j,14,14+12*j,26,14+10*j,32,14+5*j,22,14+5*j,17,14+8*j,13,14+6*j);
   S(color,5,14+6*j,14,14+11*j,25,14+9*j,31,14+5*j);S(ivory,12,14+10*j,16,14+10*j,24,14+9*j);
   R(28,13+6*j,4,3,gold)
  }
  E(18,14,10,9,ink);E(18,14,9,8,'#793cc9');E(18,14,7,7,'#ca77ff');E(18,14,6,6,ink);
  S('#fc8afb',4,19,10,18,19,14,28,11,33,10);S(ivory,6,19,14,17,21,14,28,12);
  E(18,14,4,4,'#160e2a');R(15,9,4,1,ivory);R(21,18,2,1,color)
 }
}));

// All variants retain their family's collision origin, guard and animation.
// Additions are stamped on the native pixel grid, before zoom and recoil.
function forge(base,h,g){
 if(g<10)return base;
 const w=base.width,height=base.height,im=sheet(w,height),c=im.getContext('2d');
 const d=designDepth(g),s=schoolOf(h,g),f=familyOf(g),hue=schools[s][1];
 const low=['#ac344a','#437138','#255892','#653ca1','#ac275a'][s];
 const trim=['#eb9efe','#d3f66c','#ffdf72','#78ffdd','#f4a144'][h];
 const anchor=h===2?[20,19,25,27,18,18,17,24,21,29][f]:h===3?15:15;
 const y=Math.floor(height/2);
 const rear=pixels(w,height,(R,E,L,P,S)=>{
  const x=anchor;
  if(h===0){
   P(low,3,y,2,2,6,4,10,2,12,y);S(hue,3,3,5,6,10,3,10,6);
   if(d>=3)P(trim,3,y,2,height-3,11,y+2)
  }
  if(h===1){
   for(let j=0;j<d;j++){
    const a=4+j*4;P(low,a+3,y,a,2,a+3,3,a+7,y);L(a+1,3,a+4,6,hue)
   }
   P(trim,4,y,2,y+6,9,y)
  }
  if(h===4){
   L(3,y-5,7,y+2,low,3);R(4,y-6,8,3,trim);R(7,y-7,3,4,hue);
   if(d%2===0)for(let j=-1;j<=1;j++)L(17,y+1,12+5*j,y+6,low,2)
  }
  if(h===2||h===3){
   const a=h===2?x:17;
   for(const j of [-1,1]){
    const cy=y+j*(6+d);
    if(d===1||d===4){P(low,a-5,y,a-10,cy,a-4,cy,a+7,y);L(a-8,cy,a-2,cy-j*3,hue,2)}
    if(d===2||d===4){P(low,a,y,a+8,cy+j,a+13,cy,a+5,y);L(a+4,cy-j*2,a+11,cy,trim,2)}
    if(d===3){E(a+3,cy,4,3,low);E(a+3,cy-1,2,2,hue);R(a+2,cy-2,3,1,ivory)}
    if(h===3){R(3,y-8,4,16,low);R(4,y-7,2,12,hue);R(5,cy-j*2,5,2,trim)}
   }
  }
 });
 c.drawImage(rear,0,0);c.drawImage(base,0,0);
 const face=pixels(w,height,(R,E,L,P,S)=>{
  const x=anchor;
  if(h===2){
   if(f===0||f===4){
    for(let j=-1;j<2;j++){const v=y+j*5;P(low,25,v-2,28+d*2,v,25,v+2);L(26,v-1,28+d*2,v,hue)}
   }else if(f===6||f===1){
    for(const sign of [-1,1]){S(low,x+2,y,x+6,y+sign*7,x+12,y+sign*5);L(x+5,y+sign*7,x+12,y+sign*6,hue)}
   }else{
    const reach=f===5?37:f===8?31:36;
    P(low,x,y+1,reach-7,y-2-d,reach,y-3,reach-5,y+1);
    S(hue,x,y,reach-6,y-d-2,reach,y-3);L(x,y,reach-5,y-1,ivory)
   }
  }else if(h===3){
   for(let j=0;j<d;j++)R(7+j*3,y+4,2,2,trim);
   R(x+4,y-4,4+d,2,low);R(x+5,y-4,3+d,1,hue);
   if([4,6,7,9].includes(f)){L(x-4,y+6,x+6,y+6,trim);R(x+1,y-8,3,3,hue)}
   else{R(w-9,y-3,3,7,low);R(w-8,y-2,1,5,hue)}
  }else{
   R(6,y-2,17,4,low);R(7,y-2,15,2,hue);R(8,y-2,4,1,ivory);
   if(d===1){R(17,y-5,8,2,low);R(19,y-5,5,1,hue)}
   if(d===2){R(18,y+2,9,2,trim);R(24,y+2,6,2,hue)}
   if(d===3){R(x-4,y-6,11,3,low);R(x-3,y-6,8,1,trim);R(x+4,y-5,2,2,ivory)}
   if(d===4){P(low,19,y,24,y-6,29,y-5,25,y-1);S(hue,20,y-1,24,y-5,28,y-5);L(18,y+1,28,y+6,trim,2)}
   R(8,y,3,2,trim);R(23,y-2,2,4,hue)
  }
  if(s===0)P(hue,x-3,y+1,x-1,y-4,x+1,y-2,x+3,y-5,x+4,y+1,x,y+3);
  if(s===1){E(x,y,3,3,low);E(x,y,2,2,hue);R(x-2,y-4,3,3,hue)}
  if(s===2){P(hue,x-4,y,x,y-4,x+5,y,x,y+4);R(x,y-2,1,5,ivory)}
  if(s===3){E(x,y,4,3,hue);E(x,y,2,2,ink);L(x-4,y+1,x+3,y-1,trim)}
  if(s===4)for(const [a,b] of [[-2,0],[1,-2],[2,2]])E(x+a,y+b,2,2,hue);
  R(x-1,y-1,2,2,ivory)
 });
 c.drawImage(face,0,0);return im
}
const ordnance=heroes.map((_,h)=>specialRack(h)?[]:arsenal(h).map((v,g)=>forge(weaponSprites[familyOf(g)],h,g)));
for(let i=10;i<armCount;i++){
 modulesArt[i]=forge(modulesArt[i],3,i)
}
const dojoIcons=Dojo.icons;
const installationIcons=modulesArt.map((img,g)=>{
 if(crewFrames[g])return crewFrames[g][0];
 const out=sheet(44,40),c=out.getContext('2d');c.imageSmoothingEnabled=false;
 pic(c,turretBase,22,28,1.21);pic(c,img,22,15,1);return out
});
const armArt=(h,g)=>{
 const current=typeof modernUI==='function'&&modernUI();
 if(h===2)return current&&Kata.icons[g]||dojoIcons[g];
 if(h===3)return installationIcons[g];
 if(h===4&&convoyUI())return current&&g>=10&&g<=14?FieldArt.vehicle(g):Garage.sprite(g);
 return current&&h===0&&g>=10&&g<=14?FieldArt.gun(g):ordnance[h][g]
};

// Small carried items are still identifiable when copied onto the outfit.
const dojoTokens={
 power:pixels(24,24,(R,E,L,P,S)=>{
  P('#95493a',3,10,9,5,16,5,21,10,19,19,5,19);R(5,11,13,6,ivory);
  R(8,3,7,5,ivory);R(7,7,9,3,'#c52a49');E(12,14,3,3,'#e34947');R(8,5,6,1,brass[3]);
 }),
 shell:pixels(24,24,(R,E,L,P,S)=>{
  R(4,5,15,13,iron[3]);for(let i=0;i<4;i++)L(5+i*3,6,3+i*3,15,ivory,3);
  E(17,11,5,6,iron[3]);E(17,10,4,5,ivory);E(17,11,2,3,'#7a324b');
  R(3,9,10,4,rust[3]);R(4,9,6,1,rust[5]);L(10,12,7,19,rust[3],2);
 }),
 sentry:pixels(24,24,(R,E,L)=>{
  R(4,7,16,12,'#9c3150');E(12,17,8,3,'#8a2741');E(12,7,9,4,brass[2]);E(12,6,8,3,ivory);
  for(let x=5;x<20;x+=5){L(x,11,x+2,17,gold);L(x+2,17,x+4,11,gold)}
  E(12,6,3,1,'#dd414c');R(7,19,10,1,gold)
 }),
 drone:pixels(24,24,(R,E)=>{
  R(2,10,20,4,iron[3]);R(10,2,4,20,iron[3]);E(12,12,8,8,ink);E(12,12,7,7,iron[3]);
  E(13,13,6,6,iron[2]);E(9,8,2,2,ivory);R(18,10,3,2,gold);R(10,18,2,3,gold)
 }),
 mine:pixels(24,24,(R,E,L,P)=>{
  P(iron[1],5,3,15,3,15,11,21,14,21,20,4,20);
  R(5,5,9,9,iron[3]);R(7,9,6,6,iron[2]);R(5,4,9,3,gold);
  R(13,13,6,3,iron[4]);R(5,18,16,2,brass[2]);R(7,5,6,1,ivory)
 }),
 boom:pixels(24,24,(R,E,L)=>{
  E(11,15,9,4,'#742444');E(11,15,8,3,gold);E(11,15,5,2,ink);
  L(5,4,7,12,'#c12e53',3);L(16,4,13,12,'#c12e53',3);L(11,2,11,12,gold,2);
  R(10,7,2,7,ivory);R(5,11,3,2,gold);R(15,11,3,2,gold)
 }),
 salvo:dojoIcons[3],cannon:dojoIcons[0],mirrorbot:dojoIcons[8],
 tower:pixels(24,24,(R,E,L,P)=>{
  E(9,13,6,7,iron[1]);E(9,12,5,6,iron[3]);
  for(let i=0;i<3;i++){R(3+i*4,4-i%2*2,3,8,iron[1]);R(4+i*4,5-i%2*2,2,5,iron[4])}
  P('#b980fe',19,3,13,12,17,12,13,21,21,10,17,10);L(18,6,16,11,ivory);
  R(4,16,10,4,'#c12e53');R(4,16,10,1,gold)
 })
};
const workshopTokens={
 sentry:turretBase,boom:chargeMine,
 cannon:pixels(24,24,(R,E,L,P,S)=>{
  E(11,12,9,9,iron[2]);E(11,12,7,7,iron[4]);E(11,12,6,6,ink);
  E(11,12,5,5,'#d0376a');E(11,11,3,4,'#ff7d80');R(10,9,2,4,ivory);
  S(ink,17,4,15,9,18,11,15,14,16,20);R(5,6,2,2,ivory)
 }),
 shell:pixels(24,24,(R,E,L,P)=>{
  L(5,18,17,4,ink,4);L(6,17,17,5,iron[4],2);L(4,16,11,9,brass[1],5);
  L(4,15,10,9,gold,3);E(17,5,3,3,iron[2]);E(17,5,1,1,ivory);
  E(6,17,4,4,ink);E(6,17,3,3,iron[3]);E(6,17,1,1,cy);
  L(15,14,15,19,cy);L(18,12,18,16,cy)
 })
};
function gearIcon(h,i){
 const key=items[i][0];
 if(h===2)return dojoTokens[key]||itemSprites[i];
 if(h===3)return workshopTokens[key]||itemSprites[i];
 return itemSprites[i]
}
const smoothStep=n=>{const a=clamp(n,0,1);return a*a*(3-2*a)};
// Local coordinates in a right-facing pose. The front and rear paws, weapon
// and hit direction all mirror together. Each weapon has its own guard.
//     wrist x,y from shoulder · angle · scale · rear x,y,angle · grip span
const guards=[
 [22, 5,-.85, .96, -22, 5,-1.24, 0], // raised gloves
 [26, 1,-.94,1.15, -10, 5, 0,    0], // fan above the shoulder
 [16,10,-.16,1.54,   0, 0, 0,   26], // level spear
 [24, 1,-1.12,1.27,  0, 0, 0,   15], // hammer over one shoulder
 [22,13,-.34,1.03, -22, 6,-2.40, 0], // claws spread
 [13, 5,-.75,1.42,   0, 0, 0,   15], // centre guard, both paws on the hilt
 [11, 6,-.03,1.25, -12, 4, 0,    0], // tucked behind the shield
 [15, 4,-.47,1.28,   0, 0, 0,   21], // axe across the chest
 [22, 5,-1.23,1.03,-15,13,-.39,  0], // high block, low counter
 [13,10,-.37,1.32,   0, 0, 0,   28]  // staff across both forearms
];
const guardSide=(p,w,t)=>w.span&&t>=w.at&&(p.motion<.1||t<w.at+w.span+.12)?(w.hand||p.face):p.face;
function weightPose(w,t){
 const u=w.span?(t-w.at)/w.span:1;
 if(u<.08||u>=.79)return 0;
 if(u<.28)return 1;
 if(u>=.54)return 3;
 return sin(w.a)<-.65?4:sin(w.a)>.65?5:2
}
const turnTo=(a,b,u)=>a+Math.atan2(sin(b-a),cos(b-a))*u;
function clubPose(p,w,t){
 const u=w.span?(t-w.at)/w.span:1;
 const key=martial[w.g].key,side=guardSide(p,w,t);
 const [gx,gy,ga,scale,hx,hy,ha,span]=guards[familyOf(w.g)];
 const dual=key==='fists'||key==='claw'||key==='tonfa';
 const straight=key==='spear'||key==='guard'||key==='fists';
 const heavy=key==='fists'&&w.n%3===0;
 const rear=dual&&w.n%2===0&&!heavy;
 const phase=p.motion*sin(p.walk+.2),rise=weightShift(p);
 const shoulder=(p.skin===0?-14:p.skin===5?-20:-22)+gaitOffset(p);
 const breath=sin(t*3.7)*.92+p.motion*cos(2*p.walk)*.45;
 // The end of anticipation, impact (same .36 as Game.swing), follow-through
 // and recovery are measured in fractions of this particular attack.
 const live=u>=0&&u<1,wind=live?smoothStep(u/.21):0;
 const hit=live?smoothStep((u-.21)/.15):0,follow=live?smoothStep((u-.36)/.18):0;
 const ease=live?1-smoothStep((u-.54)/.46):0;
 const ready=wind*ease,coil=(wind-hit)*ease,push=(hit-.44*follow)*ease;
 const dir=clamp(Math.atan2(sin(w.a),side*cos(w.a)),-Math.PI/2,Math.PI/2);
 const travel=straight?.05:key==='maul'?1.12:key==='staff'?1.35:key==='claw'?.63:.84;
 const cut=key==='maul'||key==='axe'?1:w.n%2?1:-1;
 const arc=cut*travel*(.86*follow*ease-coil);
 const aim=clamp(dir*ready+arc,-1.71,1.71);
 const drift=phase*1.5*(1-ready);
 const cap=p.skin===0?16:20;
 let x=gx+rise+drift,y=gy+breath-.55*drift,a=ga+.035*drift;
 let bx=hx+rise-.68*drift,by=hy+breath+.68*drift,b=ha-.045*drift;
 const reach=straight?15:key==='maul'?8:10;
 if(span){
  // Solve both wrists along one rigid shaft. A vertical swing passes over
  // the outside shoulder. Never draw a free hand below a two-handed weapon.
  a=clamp(turnTo(a,dir,ready)+arc,-1.5,1.55);
  const dx=cos(a),dy=sin(a);
  const midX=gx-.5*span*cos(ga),midY=gy-.5*span*sin(ga);
  const center=midX*(1-ready)+2*ready-4*coil+(reach*dx+2)*push+rise+drift;
  const outside=key==='maul'||key==='axe'?22:17;
  const cx=Math.max(center,outside*smoothStep((-dy-.39)/.6));
  const cy=clamp(midY+breath-2*coil+push*(dy*7+(key==='maul'?4:0))-.5*drift,
   Math.abs(dy)*span*.5-6,cap+1-Math.abs(dy)*span*.5);
  x=cx+dx*span*.5;y=cy+dy*span*.5;
  bx=x-dx*span;by=y-dy*span;b=a
 }else if(rear){
  // Pass the rear fist across the chest as the lead arm folds back.
  // The hand that lands the blow is painted in front of the guarding one.
  x-=22*push;y+=4*push;a-=.63*ready;
  bx-=2*coil;bx+=(34+11*cos(aim))*push;
  by+=3*coil+(1+10*sin(aim))*push;
  b=turnTo(b,dir,ready)+arc
 }else{
  const extend=reach+(heavy?4:0);
  x+=-5*coil+cos(aim)*extend*push;
  y+=-3*coil+sin(aim)*10*push;
  a=turnTo(a,dir,ready)+arc;
  bx-=2*push;by-=4*push;b-=.26*push
 }
 if(!span){
  y=clamp(y,-6,cap);by=clamp(by,-6,cap);
  // Above the horizon, lift beside the ear rather than over the eyes.
  if(key==='guard')a*=.24;
  if(sin(a)<-.42)x=Math.max(x,(key==='fan'?27:21)*smoothStep((-sin(a)-.42)/.43));
  if(dual&&!rear&&sin(b)<-.65)bx=Math.min(bx,-18*smoothStep((-sin(b)-.65)/.3))
 }
 return {side,shoulder,rise,span,dual,cross:rear&&push>.05,scale,front:{x,y:shoulder+y,a},back:{x:bx,y:shoulder+by,a:b}}
}
// The palm curls around the handle. Highlights and the thumb stay on the
// fingers, independent of the angle of the blade.
const wrappedPaw=make(16,16,(R,E,L)=>{
 E(8,8,6,5,'#2e203b');E(8,7,5,4,'#45324e');
 for(let i=0;i<3;i++){
  const x=4+3*i,y=5+(i===0?1:0);
  R(x,y,3,5,'#211329');R(x,y,2,4,'#55405d');R(x,y,2,1,'#7a5d76')
 }
 E(12,9,2,2,'#2a1936');R(10,8,4,2,'#624966');R(11,8,2,1,'#91758a')
});
function sumoArm(c,p,rig,wrist,j){
 const shoulder=j*(p.skin===0?18:15)+rig.rise,top=rig.shoulder;
 const dx=wrist.x-shoulder,dy=wrist.y-top;
 // A folded arm is foreshortened. Its elbow sits outside the torso but
 // above the sash, so the silhouette never looks like a second hanging paw.
 const bend=Math.sqrt(Math.max(0,1-(dx*dx+dy*dy)/1156));
 const ex=shoulder+.4*dx+j*(1+3*bend),ey=top+.49*dy+1+(rig.dual?3:5)*bend;
 const kit=Wardrobe.hands(p)?.brush||sleeveBrushes[2];
 for(let layer=0;layer<3;layer++){
  const brush=kit[layer],size=brush.width*1.19;
  const draw=(x,y,u,v)=>{
   const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))*.72));
   for(let i=0;i<=steps;i++){
    const X=Math.round(x+(u-x)*i/steps),Y=Math.round(y+(v-y)*i/steps);
    c.drawImage(brush,X-Math.round(size/2),Y-Math.round(size/2)-(layer===2?2:0),Math.round(size),Math.round(size))
   }
  };
  draw(shoulder,top,ex,ey);draw(ex,ey,wrist.x,wrist.y)
 }
}
function drawMelee(c,p,w,t){if(isDojo(p))return Kata.draw(c,p,t);Dojo.wield(c,p,w,t)}
// A fixed base and a mobile sled use the same bearings and attack frames.
// Articulated legs use a stance phase followed by a short, raised swing.
// They stay anchored to the same chassis across recoil and aim changes.
const crawlerFrames=Array.from({length:8},(_,n)=>pixels(37,23,(R,E,L,P,S)=>{
 for(const rear of [true,false])for(const side of [-1,1]){
  const u=mod(n/8+(side<0?.5:0)+(rear?.5:0),1),a=u*TAU;
  const x=18+side*(rear?12:14)+Math.round(cos(a)*2);
  const y=(rear?12:20)-Math.max(0,Math.round(sin(a)*5));
  const hip=18+side*4,knee=18+side*(rear?10:12),top=(rear?3:10)-Math.round(sin(a)*2);
  for(const [col,size] of [[ink,5],[rear?'#526284':'#7494b2',3],[rear?'#88aabc':'#b4f2f4',1]]){
   const off=(size-1)/2;
   L(hip-off,9-off,knee-off,top-off,col,size);L(knee-off,top-off,x-off,y-off,col,size)
  }
  E(knee,top,2,2,iron[0]);R(knee-1,top-1,3,2,rear?gold:cy);
  R(x-2,y-1,5,3,iron[0]);R(x-2,y-1,4,1,brass[3])
 }
}));
const siegeBase=pixels(35,25,(R,E,L,P,S)=>{
 E(17,14,15,8,iron[0]);E(17,12,14,7,iron[3]);E(17,11,11,6,iron[1]);
 for(const side of [-1,1]){
  const x=17+side*11;
  R(x-3,5,7,15,iron[0]);R(x-2,4,5,14,brass[1]);R(x-2,5,5,5,brass[3]);
  R(x-2,5,4,2,brass[4]);R(x-2,10,5,8,iron[1]);
  for(let i=0;i<3;i++)R(x-1,11+i*2,3,1,i<2?'#ffb142':'#ff632e');
  R(x-3,19,7,4,iron[0]);R(x-2,19,5,2,iron[3]);R(x-2,19,3,1,ivory);
  E(x+side*3,9,2,2,iron[0]);R(x+side*3-1,8,2,2,cy)
 }
 E(17,11,7,7,ink);E(17,11,6,6,brass[2]);E(17,10,4,4,iron[2]);
 R(10,14,15,6,iron[0]);R(11,15,13,4,'#2e3458');
 for(let j=-1;j<=1;j++){L(15+j*4,16,17+j*4,18,gold);L(17+j*4,18,19+j*4,16,ivory)}
 R(12,20,11,2,iron[2]);R(14,20,7,1,cy)
});
function drawModule(c,o,w,t,i=0,fixed=false,crawler=false,legacy=false){
 if(!legacy&&crewFrames[w.g])return drawCompanion(c,o,w,t,i,fixed);
 const d=machines[w.g],a=w.a,dx=cos(a),dy=sin(a),x=Math.round(o.x),y=Math.round(o.y);
 const kick=clamp((fixed?w.kick:w.k)||0,0,1);
 if(fixed){
  const heavy=o.heavy,width=heavy?33:21,baseY=y+(heavy?28:23)+(crawler?5:0);
  oval(c,x,baseY-4,heavy?31:21,heavy?8:5,'#180d2e88');
  if(crawler)pic(c,crawlerFrames[o.walking?Math.floor(o.stride*8)%8:0],x,y+10,heavy?1.94:1.55);
  pic(c,heavy?siegeBase:turretBase,x,y+9,heavy?1.78:1.66);
  if(heavy)for(const side of [-1,1])light(c,x+side*20,y+13,13,'#ff9e44',.4+.21*sin(t*12));
  box(c,x-(width>>1),baseY,width,4,ink);
  box(c,x-(width>>1)+1,baseY+1,Math.ceil((width-2)*clamp(o.life/(o.duration||7),0,1)),2,!o.aux?(o.life<.38?gold:cy):o.life<3?hot:heavy?gold:d.color)
 }else{
  const jet=2+Math.round(1.2*sin(21*t+i));
  for(const off of [-9,9]){
   box(c,x+off-2,y+13,4,jet+3,'#3b9ce1');box(c,x+off-1,y+14,2,jet+3,'#96ffff')
  }
  pic(c,gunCradle,x,y+8,1.16);box(c,x-3,y+9,6,2,d.color)
 }
 const upright=[4,6,7,9].includes(familyOf(w.g));
 c.save();c.translate(x,y-(fixed?o.heavy?5:1:0));
 if(upright){c.translate(0,-kick*3);if(dx<0)c.scale(-1,1)}
 else{c.rotate(a);if(dx<0)c.scale(1,-1);c.translate(-kick*3,0)}
 pic(c,modulesArt[w.g],0,0,fixed?o.heavy?1.72:1.20:1.08);
 if(w.r){box(c,-10,-9,8,4,ink);box(c,-9,-8,6,2,tiers[rankTier(w.r)])}
 c.restore();
 if(kick>.1&&flashLevel(c))light(c,x+dx*13,y+dy*13,20,d.color,.62*kick*flashLevel(c))
}

function previewAttack(p,w,t,o,target){
 const d=armDef(p,w.g),a=w.a,side=Math.abs(cos(a))<.25?p.face:Math.sign(cos(a));
 const f={id:1,k:'pulse',x:o.x,y:o.y,c:d.color,r:a,b:w.g,g:w.g,t};
 w.n++;
 if(p.h===2){
  w.at=t;w.span=isDojo(p)?.76:.41;w.hand=side;
  if(trialSumo(p)&&isAura(w.g))return {...f,k:'pulse',b:meleeRange(p,w)};
  return {...f,k:'cut',kata:isDojo(p),b:meleeRange(p,w),side:w.n%2?1:-1,t:t+w.span*.36,heavy:w.n%3===0}
 }
 const x=o.x+cos(a)*14,y=o.y+sin(a)*14;
 if(d.program==='smoker')return {...f,k:'smoke',r:91};
 if(d.program==='hammer')return {...f,k:'split',b:94};
 if(d.program==='lens')return {...f,k:'ray',r:target.x,b:target.y,size:4};
 if(d.program==='jelly')return {...f,k:'testJelly'};
 if(d.program==='rayfish'){w.away=t+.55;return {...f,k:'testRay'}}
 if(d.program==='drake')return {...f,k:'flame',b:103};
 if(d.program){
  const s=schoolOf(3,w.g);
  if(['fang','steam','narwhal','angler','prism'].includes(d.program))
   return {...f,k:d.program==='angler'?'harpoon':'ray',r:target.x,b:target.y,size:3.6};
  if(['comet','gill'].includes(d.program))return {...f,k:'sleet',g:s,b:95};
  return {...f,...target,k:'shoal',r:49,b:s,to:partnerOf(w.g)}
 }
 if(familyOf(w.g)===5)return {...f,k:'flame',b:103};
 if(familyOf(w.g)===4)return {...f,x,y,k:'zap',r:target.x,b:target.y};
 if(familyOf(w.g)===7||familyOf(w.g)===9)return {...f,...target,k:familyOf(w.g)===7?'frost':'well',r:familyOf(w.g)===7?43:62};
 if(familyOf(w.g)===6)return {...f,...target,k:'minePlant',r:29};
 if(familyOf(w.g)===2||familyOf(w.g)===8)return {...f,x,y,k:'ray',r:target.x,b:target.y,size:familyOf(w.g)===2?4:2.5};
 return {...f,x,y,travel:true}
}
function arcBand(c,x,y,r,start,end,color,w){
 c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function swingFx(c,f,u,full){Dojo.effect(c,f,u,full)}
function classFx(c,f,t,full,g){
 if(f.kata)return true;
 if(f.k!=='cut')return PixelFire.play(c,f,t,full,g)||crewFx(c,f,t,full);
 const u=(t-f.t)/(familyOf(f.g)===9?.49:.225);
 if(u>=0&&u<1)swingFx(c,f,u,full);
 return true
}

function drawDohyo(c,p,t,full){
 // Inward chevrons mark the effective area without obscuring telegraphs.
 const a=heroes[2][4],time=mod(1-p.special,.78)/.78;
 c.save();c.translate(p.x,p.y);c.globalAlpha=Math.min(1,p.special*3)*fxOpacity(c);
 for(let j=0;j<12;j++){
  c.rotate(TAU/12);
  const x=ringRadius-(ringRadius-42)*time;
  arcBand(c,0,0,ringRadius,-.16,.16,a,2);
  if(full&&j%2===0){
   line(c,x,0,x+7,5,a,2);line(c,x,0,x+7,-5,a,2);
   box(c,x,0,3,2,ivory)
  }
 }
 c.restore()
}

// Small, class-specific cels travel with the skill, behind the actor. Derive
// each phase from the existing combat clocks so pausing also freezes the art.
const skillCels={
 moon:pixels(15,15,(R,E,L,P,S)=>{
  P('#9d62ea',9,1,6,3,5,6,6,9,10,11,13,10,11,13,6,13,2,10,1,6,3,3,6,1);
  S('#fdf4ff',8,1,5,2,2,5,2,8,4,10,6,11,10,11);
  S('#edacff',6,3,4,5,4,8,7,10);R(11,4,2,2,ivory)
 },null),
 petal:make(9,8,(R,E,L)=>{
  R(2,2,5,4,'#e75982');R(1,1,3,4,'#ffa6b7');R(5,1,3,3,'#ffb3cf');
  R(3,5,3,2,'#ff987e');L(1,1,3,3,'#fff6de');R(6,1,2,1,ivory)
 },null),
 bubble:make(10,10,(R,E)=>{
  E(5,5,4,4,'#88f5a0');E(5,5,3,3,'#275e8399');
  R(2,3,2,2,'#ecffff');R(5,2,2,1,'#d7ffec');R(5,7,2,1,'#edff5f')
 },null),
 stripes:make(13,10,(R,E,L)=>{
  for(const y of [0,4])for(let i=-5;i<=5;i++){
   const z=y+Math.floor(Math.abs(i)*.65);
   R(6+i,z,1,3,'#f79536');R(6+i,z,1,2,y?gold:'#fff1ab')
  }
 },null)
};
function skillShine(c,g,p,t,full){
 if(!full||p.hp<=0||!fxOpacity(c)||!countBits(c,8))return;
 const h=p.h,x=p.x,y=p.y,base=c.globalAlpha,opacity=base*fxOpacity(c);
 if((h===0||h===2)&&p.special>0){
  const moon=h===0,age=3+.5*talent(p,2)+(moon?.75*castGear(p,0):.6*castGear(p,3))-p.special;
  const fade=clamp(p.special*3,0,1),burst=clamp(1-age*1.65,0,1);
  const color=moon?'#ca86ff':'#ffb386';
  c.save();
  light(c,x,y-6,64+22*burst,color,fade*(.23+.35*burst*flashLevel(c)));
  if(moon){
   // A pair of moons peels away from the shadow, leaving a short violet wake.
   for(let j=0;j<2;j++){
    const r=43+19*sin(Math.PI*burst),a=2.7*age+j*Math.PI-.58;
    for(let i=trailOn(c)?countBits(c,5):0;i>=0;i--){
     const q=a-i*.102,X=x+cos(q)*r,Y=y-11+sin(q)*r*.8;
     c.globalAlpha=opacity*fade*(1-.15*i);
     if(i)box(c,X-2,Y-2,5-i*.55,5-i*.55,color);
     else{
      pic(c,skillCels.moon,X,Y,1.17,j===1);
      c.globalAlpha=base;twinkle(c,X+(j?-6:6),Y-6,5+2*sin(t*9+j*3),color,fade)
     }
    }
   }
  }
  // Sumo petals tumble into the pull. Lunar sparks drift in the opposite direction.
  for(let i=0,n=countBits(c,moon?12:22);i<n;i++){
   const u=mod(age*(moon?1.2:.93)+i*.38197,1),a=i*2.4+u*(moon?.6:1.55);
   const r=moon?29+31*u:(38+125*(1-u)**2)*(1-.32*burst);
   const X=x+cos(a)*r,Y=y+sin(a)*r-(moon?u*28:15*sin(u*Math.PI));
   const pulse=sin(u*Math.PI)*fade;
   c.globalAlpha=opacity*pulse;
   if(!moon&&i%3){
    const size=.64+.69*Math.abs(cos(u*7+i));
    pic(c,skillCels.petal,X,Y,size,i%2)
   }else{c.globalAlpha=base;twinkle(c,X,Y,3+5*pulse,color,pulse)}
  }
  c.restore()
 }else if(h===3&&p.crewCast){
  const f=p.crewCast,k=f.k,age=t-f.t,span=k===0?.8:k===4?1.08:.92;
  if(age<0||age>=span)return;
  const fade=Math.min(1,(span-age)*5)*(c.ppView?.area??100)/100;
  const color=k===3?'#a7ff84':k===2?'#ffeb83':'#ffae43';
  c.save();
  for(let i=0,n=countBits(c,k===2?15:21);i<n;i++){
   const u=mod(age*1.73+i*.382,1),a=i*2.4;
   let X,Y;
   if(!k){
    if(!trailOn(c)||!(p.flight>0))break;
    const d=23+u*93,wing=(i%2?1:-1)*(20+u*18+6*sin(14*t+i));
    X=x-p.dx*d+p.dy*wing;Y=y-hopHeight(p)+20-p.dy*d-p.dx*wing-u*u*18
   }else if(k===4){
    const swing=p.swing;
    if(!swing)break;
    const angle=swing.face*(swing.k%2?-1:1)*((t-swing.t)/.24*TAU-u*3.1);
    const r=f.range-10+u*(36*sin(a)-12);
    X=swing.x+cos(angle)*r;Y=swing.y+sin(angle)*r-13*u
   }else{
    const d=Math.min(1,Math.sqrt(age*2.25))*Math.min(160,f.range)*(.58+.26*cos(i*7)+.16*u);
    X=f.x+cos(a)*d+6*sin(7*u+i);
    Y=f.y+sin(a)*d-u*(k===3?66:34)-(k===2?37:0)
   }
   const q=sin(u*Math.PI);
   c.globalAlpha=opacity*fade*q;
   if(k===3&&i%2)pic(c,skillCels.bubble,X,Y,.7+.65*u);
   else if(k===2||i%3===0){c.globalAlpha=base;twinkle(c,X,Y,3+q*(k===2?6:4),color,fade*q)}
   else{
    const size=Math.round(1+q*3);
    box(c,X,Y,size,size+2,'#ff722f');box(c,X,Y,size,2,'#ffed93')
   }
  }
  c.restore()
 }else if(h===4&&p.reserves?.length){
  // Gold rank insignia rise from each actual vehicle as it joins the column.
  const age=reserveSpan(p)-p.reserves[0].life;
  c.save();
  for(let i=0;i<p.reserves.length;i++){
   const o=p.reserves[i],u=age-.075*i;
   if(u<0||!Number.isFinite(o.x))continue;
   if(u<.88){
    const q=sin(Math.PI*u/.88),Y=o.y-19-20*u;
    c.globalAlpha=opacity*q;pic(c,skillCels.stripes,o.x,Y,1.35);
    c.globalAlpha=base;twinkle(c,o.x+8,Y-3,6,gold,q);c.globalAlpha=opacity*q;
    if(trailOn(c))for(let j=1,n=countBits(c,4);j<=n;j++)
     box(c,o.x+(x-o.x)*j*.12,o.y+(y-o.y)*j*.12,6-j,6-j,j===1?ivory:gold)
   }
   const phase=mod(t*.78+i*.377,1);
   if(phase<.26){
    c.globalAlpha=base*clamp(o.life*2,0,1);
    twinkle(c,o.x+11,o.y-12,7,gold,sin(Math.PI*phase/.26))
   }
  }
  c.restore()
 }
}
