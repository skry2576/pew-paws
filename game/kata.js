// Auxiliary relics are built in right-facing grip coordinates. Alternate
// frames are redrawn, so the parasol folds and the demon can bite.
function forgeKata(cel){
 const dk='#23102f',deep='#441c43',ink='#672956',plum='#a3337d',red='#e83b52',pink='#ff659a',
  baby='#ffbedb',lilac='#c48aff',purple='#824fda',blue='#3265b2',sky='#55c5fa',cyan='#9dfbff',
  leaf='#39b375',mint='#96ee67',lime='#ebff89',rust='#aa4537',orange='#ff7628',gold='#ffc94e',cream='#fffbb1',snow='#fffef6';
 const grip=(R,x,y,w)=>{
  R(x,y-4,w,9,dk);R(x+1,y-3,w-2,7,rust);R(x+1,y-3,w-2,2,gold);R(x+1,y+2,w-2,1,deep);
  R(x+2,y-2,w-4,5,ink);
  for(let j=3;j<w-2;j+=6){R(x+j,y-2,2,5,dk);R(x+j,y-2,2,2,plum)}
  R(x+1,y-3,3,6,gold);R(x+1,y-3,3,2,cream)
 };
 const hammer=cel(88,60,14,31,(R,E,L,P,S)=>{
  grip(R,1,31,46);R(32,23,16,16,dk);R(34,25,12,12,orange);
  for(const y of [3,44]){
   R(38,y,43,13,dk);R(40,y+2,39,9,rust);R(42,y+2,37,5,orange);
   R(43,y+2,30,2,gold);R(45,y+2,18,1,cream)
  }
  E(59,30,24,21,dk);E(58,29,21,19,rust);E(57,27,19,17,red);
  E(56,25,17,12,baby);E(56,23,16,11,cream);E(56,22,15,9,snow);
  for(const j of [-1,1]){
   const x=56+j*8;
   E(x,24,5,5,rust);E(x,23,4,4,gold);E(x,23,3,3,dk);R(x-j,21,2,2,snow);
   S(dk,56+j*2,21,56+j*7,17,56+j*13,17,56+j*15,16);
   S(dk,56+j*2,22,56+j*7,18,56+j*13,18);
   S(rust,56+j*2,30,56+j*6,31,56+j*10,29);
   S(gold,56+j*6,37,56+j*10,39,56+j*14,36);
   E(58+j*19,31,2,3,gold)
  }
  R(54,29,5,1,dk);P(cream,56,34,59,39,56,44,53,39);
  R(40,15,5,2,cream);R(42,13,6,2,cream)
 });
 const sai=cel(65,36,11,18,(R,E,L,P,S)=>{
  grip(R,1,18,23);
  for(const j of [-1,1]){
   const t=18+j*12;
   P(dk,17,18,23,t,38,t-2*j,29,t+4*j,25,t+4*j,24,18);
   P(mint,19,18,24,t+j,35,t-j,26,t+3*j,23,18);
   L(23,t,32,t,cream)
  }
  P(dk,20,13,42,14,64,18,42,22,20,23);
  P(leaf,21,15,42,15,61,18,42,21,21,21);P(lime,22,15,42,15,61,18,22,18);L(27,16,44,16,snow);
  E(21,18,6,6,dk);E(21,18,4,4,gold);E(21,18,3,3,plum);R(20,16,2,2,baby)
 });
 const sickle=cel(60,54,8,36,(R,E,L,P,S)=>{
  grip(R,1,36,41);R(32,21,7,24,dk);
  P(dk,26,28,29,14,40,5,49,2,58,1,49,9,45,21,45,34,40,45,29,51,14,51,22,44,26,37);
  P(leaf,28,28,31,15,41,6,50,3,55,3,47,9,43,21,43,34,39,43,29,49,17,49,24,44,28,36);
  P(mint,36,24,41,12,51,4,46,10,41,20,41,34,37,42,29,47,20,49,32,41,36,33);
  S(snow,53,3,46,9,42,20,42,34,38,43,29,48,19,49);
  P(lime,32,28,33,17,40,10,36,20);E(33,35,6,6,deep);E(33,34,4,4,gold);E(33,34,2,2,plum);
  R(9,28,3,15,dk);R(9,29,2,13,gold)
 });
 const axe=cel(90,65,16,33,(R,E,L,P,S)=>{
  grip(R,2,33,68);
  for(const j of [-1,1]){
   const q=(...xy)=>xy.map((u,i)=>i%2?33+j*u:u);
   P(dk,...q(42,4,46,12,36,22,49,20,45,28,58,24,68,31,69,23,82,18,87,6,71,1));
   P(blue,...q(44,5,49,12,40,20,53,17,48,26,59,22,67,29,67,22,81,16,85,6,70,3));
   P(sky,...q(49,8,62,9,75,5,84,7,80,15,65,22,56,18,45,19,57,13));
   P(cyan,...q(52,17,67,13,81,7,78,15,65,21,59,17,48,19));
   S(snow,...q(54,18,68,15,81,8,84,6));P(snow,...q(62,18,75,13,67,19))
  }
  E(61,33,9,9,dk);E(61,32,7,7,gold);P(blue,61,26,67,32,61,38,55,32);
  P(cyan,61,27,64,32,61,36,58,32);L(61,28,61,34,snow)
 });
 const parasols=Array.from({length:8},(_,j)=>cel(76,94,10,47,(R,E,L,P,S)=>{
  grip(R,1,47,60);
  const reach=6+j*5,tip=58,back=12+3*j;
  for(const d of [-1,1]){
   const edge=i=>[back+Math.round(Math.sin(i*.51)*3),47+d*Math.round(reach*i/4)];
   for(let i=0;i<4;i++){
    const [x,y]=edge(i),[b,z]=edge(i+1);
    P(dk,tip,47,x-2,y,b-2,z,tip-6,47+d*reach*.5);
    P(i%2?sky:blue,tip-1,47,x,y,b,z,tip-8,47+d*reach*.46);
    L(tip-2,47,b,z,cyan);R(b-3,z-1,4,3,dk);R(b-3,z-1,3,2,gold)
   }
   const a=47+d*reach;
   P(dk,back-1,a,46,a-d*2,59,47+d*reach*.6,66,47,tip-5,47,back+4,a-d*5);
   P(blue,back+2,a-d,46,a-d*3,58,47+d*reach*.58,64,47,tip-3,47,back+8,a-d*6);
   S(snow,back+4,a-d,45,a-d*3,56,47+d*reach*.6,63,47);
   for(let k=1;k<4;k++){
    const u=Math.round(47+d*k*reach*.2),x=56-k*3;
    R(x-2,u,5,1,snow);R(x,u-2,1,5,(j<3?cyan:snow))
   }
  }
  R(61,44,10,7,dk);R(63,45,6,4,gold);R(63,45,4,2,cream)
 }));
 const mirror=cel(66,66,9,33,(R,E,L,P,S)=>{
  E(33,33,29,29,dk);E(33,33,27,27,rust);E(32,32,26,26,gold);E(32,32,24,24,deep);
  for(let j=0;j<8;j++){
   const a=TAU*j/8,x=32+Math.round(cos(a)*26),y=32+Math.round(sin(a)*26);
   P(dk,x-6,y,x,y-6,x+6,y,x,y+6);P(j%2?lilac:gold,x-4,y,x,y-5,x+5,y,x,y+5);
   P(cream,x-4,y,x,y-4,x+4,y,x,y-1)
  }
  E(32,32,19,19,plum);E(32,31,18,18,purple);E(32,31,15,15,dk);
  P(lilac,14,31,22,24,32,21,42,24,50,31,42,38,32,41,22,38);
  P(snow,15,31,26,25,40,25,49,31,38,38,28,38);
  E(32,31,8,9,deep);E(32,31,6,7,plum);P(gold,32,24,35,31,32,38,29,31);R(34,26,3,3,snow);
  S(baby,23,15,30,13,37,14);R(21,41,3,3,pink)
 });
 const ring=cel(58,58,29,29,(R,E,L,P,S)=>{
  for(let i=0;i<5;i++){
   const a=TAU*i/5,pt=(x,y)=>[29+Math.round(cos(a)*x-sin(a)*y),29+Math.round(sin(a)*x+cos(a)*y)];
   P(dk,...pt(11,0),...pt(17,-15),...pt(27,-4),...pt(26,8),...pt(20,16),...pt(17,6));
   P(purple,...pt(13,0),...pt(17,-13),...pt(26,-4),...pt(25,8),...pt(21,14),...pt(19,5));
   P(lilac,...pt(17,-12),...pt(25,-4),...pt(24,8),...pt(21,14),...pt(22,2));S(snow,...pt(22,-7),...pt(26,0),...pt(25,8),...pt(21,13));
   const [x,y]=pt(16,-3);E(x,y,4,4,dk);E(x,y,3,3,gold);R(x-1,y-2,2,2,snow)
  }
 });
 const masks=Array.from({length:4},(_,j)=>cel(74,70,9,35,(R,E,L,P,S)=>{
  for(let k=0;k<4;k++){
   P(dk,26,17+k*8,5,9+k*10,9,21+k*9,24,32+k*7);
   P(plum,23,18+k*8,7,12+k*10,11,20+k*9,24,30+k*7);L(9,16+k*10,21,23+k*8,pink)
  }
  const lift=j*3;
  P(dk,12,21,22,11,39,10,54,25,61,46,49,56+lift,22,52+lift,15,42);
  P(rust,14,21,24,13,39,12,51,26,55,42,23,44,17,39);
  P(red,17,22,28,13,38,14,49,26,50,39,33,42,20,37);
  P(dk,25,23,21,3,34,14,38,23);P(gold,26,20,23,6,32,15,36,21);L(24,8,28,17,cream);
  P(dk,39,18,49,3,48,22,42,24);P(gold,41,18,48,6,46,20,44,22);
  P(dk,19,25,32,29,47,26,43,34,32,36);P(cream,23,28,32,31,43,28,41,33,33,34);R(36,29,3,6,dk);
  P(dk,45,33,67,30,71,34,68,39,46,39);
  R(45,33,24,5,red);R(49,33,18,2,baby);R(64,33,4,1,snow);
  P(dk,27,42,56,40,61,46,52,54+lift,26,50+lift);
  for(let k=0;k<3;k++)P(snow,31+k*8,42,38+k*8,42,36+k*8,47+(k===2?3:0));
  P(pink,29,46+lift,45,47+lift,54,50+lift,48,54+lift,31,52+lift);
  P(gold,40,49+lift,46,42+lift,46,50+lift);
  E(19,37,6,6,deep);E(19,36,4,4,gold);E(19,36,2,2,pink)
 }));
 const brush=cel(94,36,14,18,(R,E,L,P,S)=>{
  grip(R,1,18,61);
  R(41,11,16,14,dk);R(42,12,13,12,gold);R(44,12,3,12,red);R(42,13,13,2,cream);
  P(dk,54,12,63,5,77,5,92,16,87,15,92,21,79,20,86,26,71,25,65,31,54,24);
  P(baby,55,13,64,6,76,7,86,15,83,21,72,23,65,29,55,23);
  P(snow,55,14,65,7,76,7,63,11,69,12,58,17,69,16,56,21);
  P(plum,63,23,72,14,65,16,73,6,84,12,90,16,83,15,90,20,76,19,84,24,73,22,66,28);
  P(pink,70,16,76,8,85,14,76,13,83,17,74,16,70,21);
  E(84,28,2,3,red);R(84,26,1,2,baby)
 });
 return {masters:{3:hammer,8:sai,10:sickle,7:axe,11:parasols[7],6:mirror,12:ring,13:masks[0],14:brush},masks,parasols}
}

// Six melee silhouettes and animated follow-throughs for solo Yokozuna.
// Each weapon has a native pixel grid and a wrist socket. The smaller
// inventory images are rendered from these same masters.
const Kata=(()=>{
 const edge='#1f122e',black='#311e3b',violet='#624671',rose='#f63858',burgundy='#962645',
  rust='#bd382c',flame='#ff7125',apricot='#ffad43',sun='#ffdd52',honey='#ce7223',white='#fff7d6',flash='#fffffa',
  jade='#27885e',lime='#b0fa4c',mint='#eaffae',sea='#145663',aqua='#71edff',coral='#ff85a2';
 const cel=(w,h,x,y,draw)=>{
  const im=pixels(w,h,draw);im.socketX=x;im.socketY=y;return im
 };
 const glove=cel(47,39,8,20,(R,E,L,P,S)=>{
  // A padded glove, thumb under the palm, brocade cuff and a stitched bolt.
  P(edge,3,11,14,10,18,5,31,3,39,6,44,13,44,23,38,29,28,32,14,29,4,30);
  E(28,17,15,13,burgundy);E(28,15,14,11,'#d62643');
  E(28,13,13,9,'#ff4545');E(25,11,9,5,'#ff7456');
  S('#ffb878',17,11,21,7,29,6,35,8);R(20,8,6,2,white);R(28,7,2,1,white);
  S(rust,38,10,41,13,41,19,37,24);R(39,14,3,4,apricot);
  for(const [y,x] of [[12,38],[17,39],[22,37]]){
   L(x,y+1,x+3,y,burgundy);L(x+1,y+2,x+3,y+1,'#ff6c55')
  }
  P(edge,12,18,20,18,25,22,32,23,34,27,30,32,21,34,14,30);
  E(23,26,10,6,burgundy);E(23,25,9,5,rose);E(23,24,7,3,'#ff705c');
  L(19,21,25,22,'#ffcf9a',2);
  P(edge,2,10,15,10,17,27,15,31,3,31);R(3,12,12,17,honey);R(3,12,10,13,apricot);
  R(4,13,9,13,black);R(5,14,7,9,violet);R(3,12,2,15,sun);R(12,12,2,15,sun);
  P(sun,9,13,6,20,9,20,7,26,13,18,10,18,12,13);R(9,14,2,2,white);
  P(sun,29,10,21,17,26,17,23,22,33,14,28,14,32,9);L(26,14,30,10,white)
 });
 const paw=cel(70,58,10,29,(R,E,L,P,S)=>{
  // Palm facing the player. Three separate pads sit under curved hot talons.
  P(edge,3,19,15,16,20,11,35,10,46,14,50,28,45,44,30,49,14,39,4,39);
  E(29,29,18,17,black);E(28,27,15,14,'#4a2b46');E(25,24,11,9,'#69405a');
  P(edge,16,30,26,36,34,40,32,48,23,49,15,43);E(25,41,8,7,black);E(26,40,6,5,'#67405a');
  E(27,42,4,3,rust);E(27,41,3,2,apricot);
  for(const [x,y,j] of [[37,13,-1],[45,26,0],[40,40,1]]){
   P(edge,x-1,y-6,x+8,y-10,x+15,y-9,x+21,y-4,x+23,y+3,x+14,y-1,x+6,y+7);
   P(rust,x+1,y-5,x+8,y-9,x+15,y-8,x+21,y-3,x+22,y+2,x+14,y-2,x+5,y+5);
   P(flame,x+3,y-5,x+9,y-9,x+16,y-7,x+21,y-3,x+14,y-3,x+5,y+2);
   P(sun,x+3,y-4,x+10,y-8,x+16,y-7,x+21,y-2,x+12,y-4,x+6,y+1);
   S(flash,x+3,y-5,x+9,y-8,x+14,y-8,x+19,y-5);L(x+6,y-5,x+12,y-7,white,2);
   E(x,y,9,9,edge);E(x,y,8,8,black);E(x-1,y-2,7,5,'#68405b');R(x-4,y-7,6,2,'#a6646a');
   E(x+1,y,6,5,'#922d39');E(x+1,y-1,5,4,'#ff572a');E(x+1,y-2,4,3,apricot);
   R(x-2,y-4,4,2,white);S(flame,x-7,y+2,x-5,y+5,x-2,y+6);
   if(j)L(x-10,y-j*2,x-13,y-j*6,sun)
  }
  P(edge,15,28,19,21,25,19,30,22,34,28,32,35,24,38,17,35);
  E(24,29,8,7,burgundy);P('#f5472a',17,31,20,24,24,21,28,24,32,31,29,34,24,32,19,34);
  P(sun,20,31,20,26,23,28,25,22,29,28,29,31,25,30,22,32);R(23,28,3,3,white);
  P(edge,2,17,13,15,17,40,6,43);P(honey,3,18,12,16,16,39,7,41);
  L(6,19,9,39,sun,3);L(7,19,10,38,rust,2);L(11,18,14,38,apricot,2);
  for(const y of [20,28,36]){const x=8+((y-20)>>2);E(x,y,3,3,black);E(x,y,2,2,sun);R(x-1,y-1,2,2,white)}
 });
 const fans=Array.from({length:10},(_,j)=>cel(51,82,6,41,(R,E,L,P,S)=>{
  const spread=.12+1.095*j/9;
  const pt=(t,r)=>[6+Math.round(cos(t*spread)*r),41+Math.round(sin(t*spread)*r)];
  for(let k=0;k<12;k++){
   const u=(k-6)/6,v=u+1/6;
   P(edge,5,40,...pt(u,40),...pt((u+v)/2,42),...pt(v,40),7,42);
   P(k%2?sea:'#1a736a',...pt(u,9),...pt(u,39),...pt((u+v)/2,41),...pt(v,39),...pt(v,9));
   P(k%2?'#37bd71':'#79e74a',...pt(u,24),...pt(u,37),...pt(v,37),...pt(v,14));
   P(k%2?lime:mint,...pt(u,33),...pt(u,38),...pt(v,38),...pt(v,28));
   S(edge,...pt(u,7),...pt(u,38));S(sun,...pt(u,39),...pt((u+v)/2,40),...pt(v,39));
   if(k%2)S(apricot,...pt(u,9),...pt(u,21))
  }
  if(j>=4){
   // A jade serpent winds through the folds.
   for(const [tone,width] of [[edge,5],['#843da0',3],['#ff96e6',1]]){
    let prev=null;
    for(let m=0;m<28;m++){
     const u=(m-13)/15,r=26+sin(m*.41)*3,a=pt(u,r);
     if(prev)L(prev[0]-(width>>1),prev[1]-(width>>1),a[0]-(width>>1),a[1]-(width>>1),tone,width);prev=a
    }
   }
   const [x,y]=pt(-.73,28);
   P(edge,x-5,y+4,x-6,y-3,x,y-6,x+7,y-3,x+4,y+2,x,y+6);
   P('#b653c1',x-4,y+3,x-4,y-2,x,y-5,x+5,y-3,x+3,y+2,x,y+4);R(x+1,y-3,3,2,white);R(x+2,y-3,1,2,edge)
  }
  for(const s of [-1,1]){
   L(5,40,...pt(s,41),edge,3);L(6,41,...pt(s,40),sun);L(7,41,...pt(s,26),white)
  }
  E(6,41,5,5,edge);E(6,41,4,4,honey);E(6,40,3,3,sun);E(6,40,2,2,jade);R(5,39,2,1,mint)
 }));
 const yari=cel(111,32,25,16,(R,E,L,P,S)=>{
  R(2,13,85,7,edge);R(3,14,80,5,'#6a3f4f');R(3,14,80,2,'#e1a24c');R(4,14,72,1,white);
  for(let i=3;i<=60;i+=16){R(i,13,5,7,edge);R(i+1,14,3,5,'#448dbc');R(i+1,14,3,2,aqua)}
  P('#342344',72,15,58,8,52,9,43,4,50,12,58,14,67,14,59,21,45,21,52,27,43,29,62,29,74,19);
  P('#cc3756',70,15,54,10,47,7,51,11,66,15,71,18,61,22,49,22,56,26,49,28,61,27);
  S(coral,70,16,61,22,51,22);
  P(edge,73,16,70,4,81,10,93,11,109,16,91,21,79,23,70,29);
  P('#317bc0',75,16,71,6,82,11,93,12,108,16,88,21,78,22,72,27);
  P(aqua,72,7,82,12,94,12,107,16,81,16);P(white,78,15,84,12,94,12,107,16,91,14);
  P('#c1ffff',75,24,83,19,104,16,84,16);L(85,16,101,16,'#326ab0');
  R(66,11,7,11,edge);R(67,12,5,9,honey);R(67,13,5,4,sun);R(68,12,2,3,white)
 });
 const sword=cel(92,36,16,25,(R,E,L,P,S)=>{
  R(2,20,28,10,edge);R(3,21,24,8,'#814db1');R(3,21,26,2,'#f8a2ff');
  for(let i=5;i<23;i+=5){L(i,23,i+3,27,black,2);L(i+3,22,i,27,black)}
  R(2,20,4,10,honey);R(2,20,4,4,sun);
  P(edge,24,19,50,18,71,13,89,2,86,13,73,21,55,27,24,30);
  P('#7a4ea0',25,20,51,19,70,14,88,4,85,12,72,20,55,26,25,29);
  P('#d792ff',29,21,53,19,72,14,87,5,84,11,69,20,48,24,28,25);
  P('#fbe4ff',28,25,47,24,69,19,82,12,87,6,85,12,71,21,54,26,28,28);
  S(flash,28,27,48,26,64,22,79,15,85,10);S('#8b4bd0',33,24,51,21,72,16);
  E(26,24,5,10,edge);E(26,24,4,9,honey);E(25,22,3,7,sun);E(25,23,2,5,black);
  R(25,20,2,4,white);R(30,20,3,8,honey);R(30,21,3,4,sun)
 });
 const scroll=cel(39,24,12,13,(R,E,L,P,S)=>{
  R(3,5,33,15,edge);R(5,6,29,13,burgundy);R(7,7,25,10,rose);R(9,7,22,3,coral);
  for(const x of [4,28]){R(x,4,6,17,edge);R(x+1,5,4,15,honey);R(x+1,6,4,10,sun);R(x+1,7,3,2,white)}
  R(16,5,5,15,edge);R(17,5,3,15,violet);P(edge,12,13,19,6,26,13,19,20);P(sun,14,13,19,8,24,13,19,18);R(17,11,5,5,burgundy);R(18,12,3,3,white)
 });
 const shadows=Array.from({length:6},(_,i)=>cel(42,36,23,18,(R,E,L,P,S)=>{
  const dy=[0,1,2,1,0,1][i],lift=[2,0,-1,0,2,3][i];
  // A loose red scarf waves independently of the runner's two legs.
  for(let n=0;n<2;n++)for(let j=0;j<14;j++){
   const y=16+n*4+Math.round(sin(i*1.05+j*.39+n)*3)-Math.floor(j*(n?.16:.47));
   R(15-j,y,3,6,burgundy);R(15-j,y,3,3,rose);R(16-j,y,1,1,coral)
  }
  for(const sign of [-1,1]){
   const x=21+sign*Math.round(7+4*sin(i*1.047)),y=28+sign*lift;
   L(20,19,x,y,edge,5);L(21,20,x+1,y,black,3);R(x,y+1,7,4,edge);R(x+1,y+1,5,1,violet)
  }
  E(23,22,8,7,black);L(23,21,31,25,edge,4);R(30,23,5,4,rose);R(16,22,6,4,burgundy);
  E(23,12+dy,10,10,edge);E(23,11+dy,9,9,black);E(21,7+dy,6,4,'#58456c');
  S('#926b9e',16,8+dy,19,5+dy,24,5+dy);
  R(16,11+dy,18,6,edge);R(20,12+dy,14,4,coral);R(21,12+dy,12,3,white);
  R(25,12+dy,2,4,edge);R(31,12+dy,2,4,edge);R(14,9+dy,19,3,rose);
  R(23,8+dy,6,4,sun);R(25,9+dy,2,2,white);R(16,19+dy,14,3,rose);R(19,19+dy,10,1,coral);
  L(28,22,36,17+dy,edge,3);L(32,19,38,16+dy,white);
 }));
 const star=cel(28,28,14,14,(R,E,L,P,S)=>{
  for(let j=0;j<4;j++){
   const pt=(x,y)=>[14+Math.round(x*cos(j*TAU/4)-y*sin(j*TAU/4)),14+Math.round(x*sin(j*TAU/4)+y*cos(j*TAU/4))];
   P(edge,...pt(-5,0),...pt(-3,-9),...pt(3,-13),...pt(3,-5),...pt(6,0));
   P('#be64b7',...pt(-4,0),...pt(-2,-8),...pt(2,-12),...pt(2,-4),...pt(5,0));
   P(white,...pt(-4,0),...pt(-2,-8),...pt(2,-12),...pt(0,-7));
  }
  E(14,14,5,5,burgundy);E(14,14,4,4,sun);E(14,14,2,2,black)
 });
 const extensions=forgeKata(cel);
 const masters={...extensions.masters,0:glove,4:paw,1:fans[9],2:yari,5:sword,9:scroll};
 function place(c,im,x,y,a,z=1,flip=false){
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(a);c.scale(z,flip?-z:z);
  c.drawImage(im,-im.socketX,-im.socketY);c.restore()
 }
 const icons={};
 for(const g of dojoIds){
  const im=masters[g],out=sheet(64,56),ctx=out.getContext('2d');ctx.imageSmoothingEnabled=false;
  const [x,y,a,z]=({0:[13,32,-.22,1.24],1:[20,28,0,.68],2:[7,42,-.52,.69],4:[11,34,-.29,.81],5:[15,42,-.44,.73],9:[21,31,-.36,1.18],3:[18,33,-.23,.65],6:[13,28,0,.83],7:[14,30,-.25,.65],8:[13,36,-.39,.88],10:[14,38,-.16,.9],11:[16,30,-.22,.56],12:[32,28,0,.95],13:[11,28,0,.79],14:[10,39,-.4,.65]})[g];
  place(ctx,im,x,y,a,z);if(g===9){place(ctx,shadows[3],26,22,0,1.25);place(ctx,star,46,36,-.31,1.14)}
  if(g===8)place(ctx,im,15,24,.32,.86);
  icons[g]=out
 }
 // Ribbons are rasterized once in attack-local coordinates. They follow
 // the actual swept arc. Three separate hooked talons get three hot wakes.
 const wakes=new Map();
 function wake(g,frame){
  const id=g*32+frame;if(wakes.has(id))return wakes.get(id);
  const u=frame/24,arc=kataWeapons[g].arc*Math.PI/180;
  const start=smoothStep((u-.465)/.455),tip=sweepProgress(g,u);
  const lo=arc*(start-.5),hi=arc*(tip-.5),gap=hi-lo;
  const img=pixels(156,156,(R,E,L,P,S)=>{
   if(gap<.015)return;
   const pt=(v,r)=>[78+Math.round(cos(lo+v*gap)*r),78+Math.round(sin(lo+v*gap)*r)];
   const ribbon=(tint,radius,width,a=0,b=1)=>{
    const edge=[],back=[],n=Math.ceil((b-a)*gap*70);
    for(let i=0;i<=n;i++){
     const f=i/n,v=a+f*(b-a),r=typeof radius==='function'?radius(f):radius;
     const w=typeof width==='function'?width(f):width;
     edge.push(...pt(v,r+w*.5));back.unshift(...pt(v,r-w*.5))
    }
    if(n)P(tint,...edge,...back)
   };
   const strand=(a,b,r,width,colors)=>{
    for(let layer=0;layer<colors.length;layer++){
     const start=a+(b-a)*layer*.065;
     ribbon(colors[layer],v=>r-2*(1-v)+sin(v*3+layer)*.34,
      v=>width*(1-layer*.255)*Math.pow(v,.7)*(.86+.26*sin(v*3)),start,b)
    }
   };
   const spark=(f,r,k,hi)=>{
    const [x,y]=pt(f,r);R(x-k,y-k,k*2+1,k*2+1,hi);if(k)R(x,y,1,1,white)
   };
   if(g===4){
    const red='#c0272b',amber='#ff8521';
    for(const [line,r] of [37,47,57].entries()){
     ribbon('#91143185',f=>r+(f-1)*4, f=>9*f,0,1);
     for(let j=0;j<10;j++){
      const z=(j+1)/11,h=Math.round((3+sin(frame*.69+j*1.9+line*3)*2+z*2)*Math.min(1,gap*2));
      const r0=r-2*(1-z),side=(j%3?1:-1);
      const l=Math.min(.21,z*.88,.21/gap);
      P(j%2?red:flame,...pt(z,r0),...pt(z-l*.43,r0+side*h),...pt(z-l*.65,r0+side*h*.78),
       ...pt(z-l,r0+side*(h+2)),...pt(z-l*.61,r0+side*2),...pt(z-l*.36,r0+side),...pt(z,r0-1));
      if(j%3===0)spark(z-.055,r0+side*(h+4),0,amber)
     }
     strand(line===0?.12:0,1,r,8,[red,flame,apricot,sun]);
     ribbon(flash,r+.7,t=>.6+t*1.4,.48,1)
    }
   }
   if(g===1){
    ribbon('#12655192',39,v=>30*Math.sqrt(v));
    for(let n=0;n<29;n++){
     const f=(n+.7)/30,z=sin(n*9.2+u*7),r=40+z*9;
     const [x,y]=pt(f,r),size=Math.max(1,Math.round((2+4*f+sin(n))*Math.min(1,gap)));
     E(x,y,size+1,size+1,'#1f7457ce');E(x-1,y-1,size,size,'#54b652b0');
     if(n%2===0){E(x-1,y-1,Math.max(1,size-2),Math.max(1,size-2),'#98ee6d80');R(x-2,y-3,2,2,mint)}
    }
    strand(0,1,56,9,['#177e62','#46d559',lime,mint]);
    strand(.24,1,48,4,['#33a465','#a7f25e',lime]);
    ribbon('#b3ff6e',f=>51+2*sin(8*f+frame*.48),1,.3,.98);
    for(let j=0;j<12;j++){
     const f=(j+1)/13,r=60+Math.round(6*sin(j*2.8+u*6)),[x,y]=pt(f,r),k=j%3?1:2;
     if(j%3||gap<.35){spark(f,r,k-1,lime);continue}
     E(x,y,k+1,k+1,sea);E(x,y,k,k,j%2?'#78db60':'#d47df3');R(x-1,y-1,2,1,white)
    }
   }
   if(g===7){
    // The axe sheds angular ice chips along a faceted leading edge.
    ribbon('#305dc093',46,v=>24*v);
    strand(.03,1,55,8,['#2054a8','#35bbf3','#aefcff',flash]);
    strand(.28,1,45,4,['#3565c5','#86ddff',white]);
    for(let j=0;j<14;j++){
     const z=(j+.8)/15,h=3+Math.round((1+sin(j*6.7+frame*.4))*3);
     P('#378dd6',...pt(z,56),...pt(z-.034,57+h),...pt(z-.015,55+h),...pt(z+.04,54));
     P('#aeffff',...pt(z+.01,55),...pt(z-.024,57+h),...pt(z+.034,56));
     spark(z,60+h,0,'#eafaff')
    }
   }
   if(g===14){
    // Wicking paint with uneven, separate bristle marks.
    ribbon('#6c1845b0',49,v=>v*23);
    for(let line=0;line<6;line++){
     const b=37+line*3.6;
     ribbon(['#8a1c56','#a72268','#ec3d88','#ff74a6','#ffb9cc','#ff74b9'][line],
      v=>b+sin(v*11+line*.52+frame*.12)*1.45,v=>Math.pow(v,.4)*(3.6+sin(v*27+line)*1.5),.09*(line%3),1);
    }
    for(let j=0;j<17;j++){
     const f=(j+1)/18,br=sin(j*9.86+frame*.37),z=1+Math.round(2*f);
     const [x,y]=pt(f,47+br*15);E(x,y,z+1,z,'#cc2374');E(x,y,z,z-1,'#ff77b4');spark(f-.06,47+br*18,0,coral)
    }
   }
   if(g===8||g===10){
    const ring=g===10?52:46;
    strand(.03,1,ring,6,['#168667','#5dd648',lime,mint]);
    ribbon('#b1ffd4',v=>ring-4+sin(8*v)*2,v=>v*2,.27,.98);
    for(let j=0;j<11;j++){
     const z=(j+.6)/12,side=j%2?1:-1,b=ring+side*3;
     const h=4+3*sin(j*8+u*7);
     P(j%2?jade:'#45c269',...pt(z,b),...pt(z-.034,b+side*h),...pt(z-.086,b+side*(h+2)),...pt(z-.063,b+side),...pt(z+.017,b));
     P(lime,...pt(z,b),...pt(z-.079,b+side*(h+1)),...pt(z-.041,b+side));
     spark(z,ring+side*(h+6),0,mint)
    }
   }
   if(g===5){
    ribbon('#4d2099a8',v=>46+5*v, v=>18*v);
    strand(0,1,57,9,['#7424ac','#ac56fb','#e6c1ff','#fffaff']);
    ribbon('#ffeafa',v=>56+2*v,1.3,.23,1);
    ribbon('#de94ff',v=>39+9*v,1,.23,.9);
    for(let j=0;j<20;j++){
     const f=(j+1)/22,r=52+sin(j*14.2+frame*.39)*12;
     const [x,y]=pt(f,r);R(x,y,1,1,'#f184ff');
     if(j%4===1){R(x-1,y,3,1,'#df8fff');R(x,y-2,1,5,white)}
    }
   }
  },null);
  wakes.set(id,img);return img
 }
 const frost=Array.from({length:3},(_,i)=>cel(18,14,9,7,(R,E,L,P,S)=>{
  P('#3552a6',1,10,5,4,15,1+i,13,8,7,12);P('#75dafe',3,9,6,5,15,2+i,11,8,7,11);
  P(flash,4,8,6,4,14,2+i,10,6);S('#bbfff8',4,10,7,10,12,6)
 }));
 const leaf=cel(16,14,7,7,(R,E,L,P,S)=>{
  P('#228250',1,10,3,5,9,4,14,1,12,8,7,12,5,10);
  P('#9de234',2,9,6,5,9,5,13,2,8,9,6,11);L(2,10,11,5,mint)
 });
 const petal=cel(12,12,6,6,(R,E,L,P,S)=>{
  P('#df65e5',2,9,2,4,5,2,6,4,10,1,9,6,6,9);
  P('#ffc5ff',2,9,3,4,5,3,6,5,9,2,7,7)
 });
 function trail(c,g,w,u,r){
  if(u<.21||u>.94||!trailOn(c))return;
  const num=clamp(Math.round(u*24),6,22),im=wake(g,num);
  c.save();c.scale(1,sweepSign(w));c.globalAlpha*=Math.min(1,(.94-u)*5);
  pic(c,im,0,0,r/60);
  const a=(sweepProgress(g,u)-.5)*kataWeapons[g].arc*Math.PI/180;
  const z=r*.84;
  light(c,z*cos(a),z*sin(a),64,kataWeapons[g].color,.44*flashLevel(c));
  const progress=sweepProgress(g,u);
  for(let j=0;j<10;j++){
   const phase=(u-.245)-j*.036;
   if(phase<0||phase>.38)continue;
   const q=phase/.38,ang=(sweepProgress(g,u-phase)-.5)*kataWeapons[g].arc*Math.PI/180;
   const reach=r*(.64+.26*(j%3)/2+.16*q);
   const x=cos(ang)*reach,y=sin(ang)*reach-9*q;
   c.save();c.globalAlpha*=(1-q*q)*Math.min(1,progress*4);
   if(g===4){
    const s=.64+sin(j*1.65)*.18;
    c.translate(x,y);c.rotate(ang-.45);
    PixelFire.fire(c,0,0,(q+.13*j)*.45,s*(1.35-q),!!(j%2))
   }else{
    place(c,g===1?leaf:petal,x,y,ang-q*4,(1.22-.64*q)*Math.min(1.2,r/156));
    if(g===1){
     const w=2+j%3;box(c,x-5,y+8,w,w,lime);box(c,x-4,y+7,w-1,w-1,white)
    }
   }
   c.restore()
  }
  c.restore()
 }
 const puff=cel(26,17,13,10,(R,E,L,P,S)=>{
  E(11,10,10,5,'#803649');E(18,9,6,4,'#803649');
  E(17,8,6,4,apricot);E(10,9,8,5,apricot);E(10,7,7,4,sun);
  E(16,6,5,3,white);E(7,6,4,3,white);R(2,11,9,2,'#d45731')
 });
 function straightFx(c,w,u,r,heavy){
  if(u<.22||u>.86||!trailOn(c))return;
  const spear=w.g===2,col=kataWeapons[w.g].color;
  c.save();c.globalAlpha*=Math.min(1,(.86-u)*3)*smoothStep((u-.22)/.14);
  light(c,r-14,0,heavy?88:53,col,.54*flashLevel(c));
  for(let j=0;j<(heavy?16:10);j++){
   const d=(j%2?1:-1),v=(u-.28-.015*(j%5))/.48;
   if(v<0||v>=1)continue;
   c.save();c.globalAlpha*=1-v*v;
   if(spear){
    const x=r*(.46+.12*(j%5)+.22*v),y=d*(6+v*(9+3*(j%4)));
    place(c,frost[j%3],x,y,d*(.3+v*.8)+.44,1.07-.65*v)
   }else{
    const a=d*(.2+.15*j),k=(heavy?53:35)*v+12;
    place(c,puff,r-12+cos(a)*k,sin(a)*k,a+1.57,(heavy?1.4:.88)*(1-v))
   }
   c.restore()
  }
  c.restore()
 }
 function orbit(c,w,u,r,t){
  if(u<=0||u>1)return;
  const a=sweepAngle(w,u),appear=smoothStep((u-.02)/.16)*(1-smoothStep((u-.88)/.12));
  for(let j=0;j<2;j++){
   const h=a+Math.PI*j,s=sweepSign(w),rad=(r-16)*appear;
   const x=rad*cos(h),y=rad*sin(h),side=-sin(h)*s<0?-1:1;
   if(trailOn(c)){
    c.save();c.globalAlpha*=fxOpacity(c)*appear;
    light(c,x,y,54,rose,.36*flashLevel(c));
    for(let k=4;k>0;k--){
     const b=sweepAngle(w,u-k*.032)+Math.PI*j,fade=1-.19*k;
     const z=rad*(1-k*.04),tx=z*cos(b),ty=z*sin(b);
     c.save();c.globalAlpha*=fade*.52;
     place(c,shadows[(k+j)%6],tx,ty,0,1.13*appear*fade,side===-1);
     c.restore();box(c,tx+3*k,ty+2,3,3,k%2?coral:rose)
    }
    c.restore()
   }
   const f=Math.floor(t*24+j*3)%6;
   c.save();c.translate(x,y);c.scale(side,1);
   place(c,shadows[f],0,0,0,1.22*appear);
   place(c,star,19*appear,8,t*27+j,1.28*appear);c.restore()
  }
 }
 const chainLink=cel(15,9,7,4,(R,E)=>{
  E(7,4,7,4,black);E(7,4,6,3,sun);E(7,4,4,2,edge);R(3,1,6,1,white)
 });
 // Five talismans share a mounting point, not a silhouette. Each lamp,
 // bud, crystal, crescent and flower is drawn at inventory resolution.
 const talismans=auraList.map((_,s)=>cel(34,34,17,17,(R,E,L,P,S)=>{
  const core=auraList[s][5];
  if(!s){
   for(let i=0;i<2;i++){
    const tint=i?apricot:rose;
    P(tint,6+i*2,22,4+i*3,13,10,17+i*2,13,10+i*2,13,2+i*6,22-i,9+i*2,24,16+i*3,29-i*3,10+i*6,29-i*2,23,25-i*2,29-i*2,11+i,29-i*2)
   }
   P(sun,11,24,11,19,15,21,17,12,22,18,23,26,19,30,15,30);E(17,25,3,4,white);
   S(rust,4,24,9,29,14,30,21,30,25,28,30,22);S(white,14,4,18,8,21,14)
  }else if(s===1){
   E(15,24,11,6,sea);E(14,23,10,4,jade);E(13,23,7,2,lime);
   for(let j=0;j<4;j++){
    const x=15+Math.round(sin(j*1.1)*5),y=24-4*j;
    E(x,y,5,3,sea);E(x,y-1,4,3,jade);L(x-1,y,x+2,y,mint);R(x+2,y-2,2,2,lime)
   }
   P(sea,4,9,11,4,23,4,26,11,21,16,10,16);
   P(lime,6,9,12,5,21,5,24,11,20,14,11,14);L(11,13,7,20,rose);L(7,20,4,20,rose);R(7,21,1,2,rose);
   for(const x of [10,17]){E(x,10,2,2,edge);R(x,9,1,2,sun)}R(12,6,5,1,white);R(25,22,3,3,lime)
  }else if(s===2){
   for(const dir of [-1,1]){
    const x=j=>17+dir*j;
    P('#335daf',17,28,x(15),20,x(14),13,x(11),15,x(9),7,x(2),16);
    P(aqua,17,26,x(14),19,x(13),15,x(6),21,x(8),10,x(2),16);
    S(white,x(13),16,x(11),20,x(4),23);
   }
   P('#4288df',11,15,17,1,23,15,17,27);P(aqua,13,14,17,3,21,15,17,24);P(white,13,14,17,3,17,15);
   P('#74d2f6',4,24,13,24,17,26,23,24,29,24,24,29,12,29);
   S(white,8,25,13,27,21,27,26,25)
  }else if(s===3){
   E(16,17,13,13,'#6337ca');E(16,16,12,12,core);E(15,16,10,11,'#3a236d');
   E(19,13,10,10,edge);E(18,12,10,10,'#281844');
   S('#ffb5fa',5,22,10,27,17,28,23,26,27,22);
   S(white,5,15,7,10,12,6);P('#d69dff',19,5,21,11,27,14,21,16,19,22,17,16,11,14,17,11);
   R(17,12,5,4,white);R(26,5,3,3,flash);R(10,20,2,2,core)
  }else{
   for(let i=0;i<5;i++){
    const a=TAU*i/5-Math.PI/2,x=17+Math.round(cos(a)*9),y=17+Math.round(sin(a)*9);
    E(x,y,6,6,'#9b296a');E(x-1,y-1,5,5,core);E(x-2,y-2,3,3,'#ffb4ca');R(x-2,y-4,2,1,white);
    L(x,y,16,17,rose,2)
   }
   E(17,17,6,6,burgundy);E(17,17,4,4,sun);E(16,16,2,2,white)
  }
 }));
 talismans.forEach((im,s)=>{icons[15+s]=im;masters[15+s]=im});
 const spectrum=[['#cd3334','#ff7823','#ffd66a'],['#16966b','#71d947','#dcff76'],['#5478f3','#44d7fb','#ceffff'],['#6524b2','#a85afc','#ffd4ff'],['#c32973','#ff75b9','#ffe1ee']];
 const mandalas=new Map();
 function halo(s,frame){
  const code=s*16+frame;if(mandalas.has(code))return mandalas.get(code);
  const [deep,tone,tip]=spectrum[s],phase=frame*TAU/12;
  const im=pixels(136,136,(R,E,L,P,S)=>{
   const pt=(a,r)=>[68+Math.round(r*cos(a)),68+Math.round(r*sin(a))];
   for(let j=0;j<368;j++){
    const a=j*TAU/368,n=sin(6*a+phase),v=cos(3*a-phase);
    const r=55+(s===1?4*n:s===3?3*v:1.5*n),k=s===4?2:1;
    R(...pt(a,r-3),2,k,deep+'9a');R(...pt(a,r),2,2,tone+'ce');
    if(j%36<15)R(...pt(a,r+1),1,1,tip);
    if(s===0){const y=sin(a*24-phase*2);if(y>-.44)L(...pt(a,r),...pt(a+.07,55+5*y+2*n),tone+'db',2)}
    if(s===1||s===3)R(...pt(a,48-5*n),2,1,tone+'a8');
    if(s===3&&sin(3*a+phase)>.04)L(...pt(a,54),...pt(a-.15,42+9*v),deep+'6a',2)
   }
   for(let i=0;i<12;i++){
    const a=i*TAU/12,shift=sin(phase+i*3),r=55+2*shift;
    if(s===2){
     P(deep+'cb',...pt(a-.2,42),...pt(a,31+shift*4),...pt(a+.2,42),...pt(a,64));
     P(tone+'ca',...pt(a-.15,45),...pt(a,33+shift*4),...pt(a+.18,45),...pt(a,62));
     P(tip,...pt(a-.14,44),...pt(a,60),...pt(a,50));
     S(tip,...pt(a-.14,44),...pt(a,34+shift*4),...pt(a+.16,45))
    }
    if(s===1){
     const [x,y]=pt(a,r-5);
     E(x,y,5,5,deep+'cb');E(x,y,4,4,tone+'cc');E(x-1,y-1,2,2,tip);R(x-2,y-3,2,2,white);
     E(...pt(a+.13,r-12),2,2,tone)
    }
    if(s===3){
     const [x,y]=pt(a,r);
     R(x-4,y,9,1,tip);R(x,y-4,1,9,tip);R(x-1,y-1,3,3,white)
    }
    if(s===4){
     const [x,y]=pt(a,r);for(let j=0;j<5;j++)E(x+Math.round(4*cos(j*TAU/5)),y+Math.round(4*sin(j*TAU/5)),2,2,tone);
     E(x,y,2,2,sun);R(x-1,y-1,2,2,tip)
    }
    R(...pt(a+.2,37+shift*7),2,2,tip)
   }
  },null);
  mandalas.set(code,im);return im
 }
 function garden(c,p,w,t,r,num){
  const s=w.g-15,beat=clamp((t-(w.at??t))/(w.span||1),0,1),pulse=Math.max(0,1-beat*3);
  const a=t*(s%2?.24:-.24)+s*1.4;
  c.save();
  c.globalAlpha*=Math.min(1,(.58+pulse*.32)*fxOpacity(c))/Math.sqrt(num);
  light(c,0,0,r*1.15,auraList[s][5],.2+.13*pulse);
  c.save();c.rotate(a);pic(c,halo(s,Math.floor(t*9+s)%12),0,0,r/56);c.restore();
  if(trailOn(c)){
   if(pulse>0){
    c.save();c.globalAlpha*=pulse*.7;
    pic(c,halo(s,Math.floor(t*8)%12),0,0,r*(1-pulse*.65)/56);c.restore()
   }
   const dots=countBits(c,16);
   for(let j=0;j<dots;j++){
    const k=a+j*TAU/dots,rad=r*(.78+.14*sin(t*3+j*5));
    const x=cos(k)*rad,y=sin(k)*rad;
    if(s===0)PixelFire.fire(c,x,y,t+.17*j,.72+.22*sin(t*5+j),j%3===0);
    else if(s===1){box(c,x-1,y-1,4,4,lime);box(c,x-1,y-1,2,2,white)}
    else if(s===2)place(c,frost[j%3],x,y,k+t,.62);
    else if(s===3){light(c,x,y,13,'#bc60ff',.52);box(c,x-1,y-2,2,5,white)}
    else place(c,petal,x,y,k-t,.91)
   }
  }
  c.restore()
 }
 function prayer(c,p,w,t,echo,r){
  const s=w.g-15;
  garden(c,p,w,t,r,countAuras(p));
  const stage=sin(t*4+s)*2;
  if(!echo){
   for(const j of [-1,1]){
    const x=j*(22+stage),y=-14+gaitOffset(p)+stage;
    sumoArm(c,p,{rise:0,shoulder:-24,dual:true},{x,y},j);pic(c,wrappedPaw,x,y,1.14,j<0);
    wristGear(c,p,x,y,j,false,t)
   }
  }
  if(!echo)place(c,talismans[s],0,-3+stage,0,.67)
 }
 function pivot(c,p,t,q,side){
  sumoArm(c,p,{rise:0,shoulder:-20+gaitOffset(p),dual:true},q,side);
  pic(c,wrappedPaw,q.x,q.y,1.1,side<0);wristGear(c,p,q.x,q.y,side,false,t)
 }
 const swirlArt=new Map();
 function scytheWake(s,step){
  const id=s*7+step;if(swirlArt.has(id))return swirlArt.get(id);
  const [deep,tone,tip]=spectrum[s],sweep=step*.46;
  const im=pixels(144,144,(R,E,L,P)=>{
   const xy=(a,d)=>[72+Math.round(d*cos(a)),72+Math.round(d*sin(a))];
   for(let i=0;i<=166;i++){
    const u=i/166,a=(u-1)*sweep,r=61+sin(10*a+s*3)*1.35;
    const b=Math.ceil(u*(6+2*sin(a*11)));
    if(i>3)L(...xy(a,r-1-b),...xy(a,r+2),deep+'c1',2);
    if(u>.06)L(...xy(a,r-b*.64),...xy(a,r+1),tone,2);
    if(u>.3)L(...xy(a,r-1),...xy(a,r),tip,2);
    if(i%6<4&&u<.93)R(...xy(a,r-5-b),1,2,tone+'d6');
    if(i%4===1&&u>.19)R(...xy(a,64+sin(i*5)*3),2,2,i%3?tone:tip)
   }
  },null);swirlArt.set(id,im);return im
 }
 function whirling(c,p,w,t,echo,u,r){
  const g=w.g,s=dojoSchool(g),dir=sweepSign(w);
  const live=u>=0&&u<1,fade=live?smoothStep(u/.135)*(1-smoothStep((u-.83)/.17)):0;
  const a=turnTo(p.face<0?Math.PI+.42:-.42,w.a,fade)+dir*fullTurn(u)*TAU;
  const dx=cos(a),dy=sin(a);
  const grip={x:30*dx,y:-16+22*dy};
  const pointX=r*dx+4*dy,pointY=-10+r*dy-4*dx;
  if(echo&&!live)return;
  if(!echo)pivot(c,p,t,{x:-19*p.face,y:-16-4*fade},-p.face);
  if(echo){c.save();c.globalAlpha*=.75*fade}
  if(live&&u>.13&&trailOn(c)){
   c.save();c.globalAlpha*=fxOpacity(c)*fade;
   c.translate(0,-10);c.rotate(a);c.scale(1,dir);
   const im=scytheWake(s,Math.min(6,Math.ceil(fullTurn(u)*14)));
   pic(c,im,0,0,r/63);
   if(g===9){c.rotate(Math.PI);pic(c,im,0,0,r/63);c.rotate(Math.PI)}
   for(let j=0;j<countBits(c,13);j++){
    const theta=-j*.148;if(-theta>fullTurn(u)*TAU)break;
    const q=r*(.85+.1*sin(j*7+t*16)),x=cos(theta)*q,y=sin(theta)*q;
    if(g===3)PixelFire.fire(c,x,y,t+j*.18,.99-j*.043,j%2===0);
    if(g===10)place(c,leaf,x,y,t*3+j,.97-j*.041);
    if(g===11)place(c,frost[j%3],x,y,t*3+j,1.16-j*.049);
    if(g===6){box(c,x-2,y-4,3,10,'#d699ff');box(c,x-5,y-1,9,3,white)}
    if(g===9)place(c,petal,x,y,t*3+j,1-j*.035)
   }
   c.restore();light(c,pointX,pointY,53,spectrum[s][1],.46*flashLevel(c))
  }
  if(g===9){
   if(!echo)place(c,masters[9],grip.x,grip.y,a,1.02);
   if(live)for(let j=0;j<2;j++){
    const v=j*Math.PI+a,x=(r-11)*cos(v)*fade,y=-10+(r-11)*sin(v)*fade;
    place(c,shadows[Math.floor(t*24+3*j)%6],x,y,0,1.54*fade,dir*sin(v)>0);
    place(c,star,x-16*dir*sin(v),y+14*dir*cos(v),u*23+j,1.2*fade)
   }
  }else{
   const im=g===11?extensions.parasols[Math.round(7*fade)]:masters[g];
   const scale=(g===3?.72:g===11?.91:.8)+fade*(g===3?.55:g===10?.52:.38);
   const l=Math.max(0,r-30-(im.width-im.socketX)*scale)*fade;
   if(g===10){
    for(let k=0;k<l;k+=10)place(c,chainLink,grip.x+k*dx,grip.y+k*dy+4*sin(Math.PI*k/l),a,k%20?.8:1)
   }else if(l>1){
    for(const [h,col] of [[8,edge],[5,g===6?violet:rust],[2,sun]]){
     line(c,grip.x,grip.y,grip.x+dx*(l+4),grip.y+dy*(l+4),col,h)
    }
   }
   place(c,im,grip.x+dx*l,grip.y+dy*l,a,scale,dir<0)
  }
  if(!echo)pivot(c,p,t,grip,p.face);
  if(echo)c.restore()
 }
 function twinStrike(c,p,w,t,echo,u,r){
  const paired=w.g===8;
  const k=u>=0&&u<1?smoothStep((u-.14)/.21)*(1-smoothStep((u-.42)/.35)):0;
  const a=turnTo(p.face<0?Math.PI+.41:-.41,w.a,k);
  c.save();
  if(echo)c.globalAlpha*=.78*k;
  c.translate(0,-13);c.rotate(a);
  if(k&&trailOn(c)){
   const s=paired?1:4;light(c,r*k,0,50,spectrum[s][1],k*.34);
   c.save();c.globalAlpha*=fxOpacity(c)*k;
   for(let i=0;i<12;i++){
    const x=(.41+i*.05)*r*k;
    const y=(i%2?1:-1)*(12+(12-i)*sin(i*5+t*19));
    place(c,paired?leaf:petal,x,y,i+t*7,1.08-.042*i)
   }
   c.restore()
  }
  c.rotate(-a);c.translate(0,13);
  for(const j of [-1,1]){
   const x=21*j*p.face*(1-k)+k*(41*cos(a)-j*11*sin(a)),y=-13+k*(18*sin(a)+j*10*cos(a));
   if(paired||j>0){
    const im=paired?masters[8]:extensions.masks[Math.round(k*3)];
    const scale=paired?.81+.61*k:.81+.48*k;
    const l=Math.max(0,r-(im.width-im.socketX)*scale-41)*k;
    if(l>0){
     for(const [h,col] of [[9,edge],[6,paired?jade:burgundy],[2,white]])
      line(c,x,y,x+cos(a)*(l+4),y+sin(a)*(l+4),col,h)
    }
    place(c,im,x+l*cos(a),y+l*sin(a),a+j*.42*(1-k),scale,j<0)
   }
   if(!echo)pivot(c,p,t,{x,y},j*p.face)
  }
  c.restore()
 }
 function relicMove(c,p,w,t,echo,u,side,aim,r){
  const g=w.g,def=kataWeapons[g],arc=dojoArc(g),open=u>0&&u<1;
  const ready=open?smoothStep(u/.2)*(1-smoothStep((u-.69)/.31)):0;
  const kick=open?smoothStep((u-.17)/(g===3?.27:.19))*(1-smoothStep((u-.62)/.29)):0;
  const wind=ready-kick,sign=side*sweepSign(w),theta=arc?aim+side*sweepAngle(w,u):aim;
  const yaw=g===3?-1.7*wind:g===14?sign*.15*kick:0;
  const a=turnTo(g===3?-.81:g===6||g===13?-.06:g===11?-.71:-.36,theta,ready)+yaw;
  const hand=side,center=-16+gaitOffset(p),x=21+kick*16*cos(theta)-4*wind,y=center-14*wind+kick*10*sin(theta);
  const lead={x,y},pole=g===3||g===7||g===14;
  const back=pole?{x:x-17*cos(a),y:y-17*sin(a)}:{x:-19+(g===8?kick*33:0),y:center-5*kick};
  const rig={shoulder:center-5,rise:0,dual:!pole};
  const tint=def.color,traces=trailOn(c);
  c.save();c.scale(hand,1);
  if(echo)c.globalAlpha*=ready*.76;
  const z=masters[g];
  if(open&&traces){
   c.save();c.globalAlpha*=fxOpacity(c);c.translate(0,center);
   const pulse=Math.min(1,Math.max(0,1-Math.abs(u-dojoEdge(g)-.12)*3.5));
   if(arc){
    if(u>.21&&u<.94){
     const ink=wake(g,clamp(Math.round(u*24),6,22));
     c.save();c.rotate(aim);c.scale(1,sign);c.globalAlpha*=Math.min(1,(.94-u)*5);
     pic(c,ink,0,0,r/60);
     if(g===8){c.scale(1,-1);pic(c,ink,0,0,r/60)}
     c.restore()
    }
    const material=g===7?frost:g===14?[petal]:[leaf];
    for(let j=0;j<15;j++){
     const past=u-.021*j;
     if(past<.21||past>.66)continue;
     const b=aim+side*sweepAngle(w,past),q=(1-j/15);
     const radius=(g===10?.91:g===8?.77:.89)*r+sin(t*12+j)*5;
     const tx=cos(b)*radius,ty=sin(b)*radius;
     c.save();c.globalAlpha*=q;
     if(g===14){
      const k=2+j%5;oval(c,tx,ty,k*2,k,tint);box(c,tx+k*2,ty+4,k,k,coral);
      box(c,tx-1,ty-1,3,3,flash)
     }else{
      place(c,material[j%material.length],tx,ty,b+sign*j*.16,.7+.74*q);
      if(g===8)place(c,leaf,cos(2*aim-b)*radius,sin(2*aim-b)*radius,2*aim-b,.72+.57*q)
     }
     c.restore()
    }
   }
   if(g===6||g===11||g===3||g===13){
    const spread=def.arc*Math.PI/180;
    for(let j=0;j<15;j++){
     const age=(u-dojoEdge(g))/.49-(j%3)*.04;
     if(age<0||age>=1)continue;
     const d=aim+(j/14-.5)*spread,l=r*(g===6?1-age*.68:.62+.42*age);
     const tx=cos(d)*l,ty=sin(d)*l;
     c.save();c.globalAlpha*=1-age*age;
     if(g===3)PixelFire.fire(c,tx,ty,t+.04*j,.8+.36*sin(j*4),j%2===0);
     if(g===11)place(c,frost[j%3],tx,ty,d+.49,1.44-.72*age);
     if(g===13||g===6)place(c,petal,tx,ty,d+j+t*7,1.1-.42*age);
     c.restore()
    }
   }
   const radius=g===12?r*discPhase(u):r*.72;
   light(c,radius*cos(theta),radius*sin(theta),68,tint,(arc?kick:pulse)*.45*flashLevel(c));c.restore()
  }
  if(!echo){
   sumoArm(c,p,rig,back,-1);sumoArm(c,p,rig,lead,1)
  }
  if(g===10){
   const length=kick*(r-66),tx=x+length*cos(theta),ty=y+length*sin(theta);
   const n=Math.ceil(length/10);
   for(let k=0;k<n;k++){
    const v=k/n;
    place(c,chainLink,x+(tx-x)*v,y+(ty-y)*v+sin(Math.PI*v)*5*(1-kick),theta,k%2?1:.78)
   }
   place(c,z,tx,ty,a+kick*.49,.91+.32*kick)
  }else if(g===12){
   const d=discPhase(u),radius=(r-26)*d,tx=x*(1-d)+radius*cos(a),ty=center+(y-center)*(1-d)+radius*sin(a);
   place(c,z,tx,ty,t*4+u*12,.59+d*.55)
  }else if(g===8){
   place(c,z,back.x,back.y,turnTo(-2.22,2*aim-theta,ready),.71+kick*(r*.013-.71),true);
   place(c,z,x,y,a,.72+kick*(r*.014-.72))
  }else{
   const im=g===11?extensions.parasols[Math.round(7*kick)]:g===13?extensions.masks[Math.round(3*wind)]:z;
   const size=g===3?.77:g===6?.69:g===11?.98:g===13?.66:.83;
   const big=(r-32)/(g===3?70:g===6?72:g===7?72:g===11?62:g===13?63:75);
   place(c,im,x,y,a,size+kick*(big-size))
  }
  if(!echo)for(const [q,j] of [[back,-1],[lead,1]]){
   pic(c,wrappedPaw,q.x,q.y,1.11,j<0);
   wristGear(c,p,q.x,q.y,j,false,t);
   if(mutated(p,7))pic(c,anatomy[7],q.x+4*j,q.y+4,.43,j<0)
  }
  c.restore()
 }
 function attack(c,p,w,t,echo){
  const g=w.g,u=w.span?(t-w.at)/w.span:-1;
  const live=u>0&&u<1,side=guardSide(p,w,t),aim=Math.atan2(sin(w.a),side*cos(w.a));
  const r=meleeRange(p,w);
  if(trialSumo(p)&&isAura(g))return prayer(c,p,w,t,echo,r);
  if(echo&&!live)return;
  if(ringArm(p,g))return whirling(c,p,w,t,echo,u,r);
  if(trialSumo(p)&&(g===8||g===13))return twinStrike(c,p,w,t,echo,u,r);
  if(extensions.masters[g])return relicMove(c,p,w,t,echo,u,side,aim,r);
  const jab=g===0,pike=g===2,fire=g===4,fan=g===1,blade=g===5,shadow=g===9;
  const heavy=jab&&w.n%3===0,quick=jab||pike;
  const ready=live?smoothStep(u/.19)*(1-smoothStep((u-(quick?.44:.66))/(quick?.48:.34))):0;
  const kick=live?smoothStep((u-(quick?.14:.16))/(quick?.215:.19))*(1-smoothStep((u-(quick?.42:.59))/(quick?.34:.29))):0;
  const curl=ready*(1-kick),hand=side*sweepSign(w),swing=quick||shadow?0:sweepAngle(w,u)*side;
  const angle=aim+swing,rest=jab?-.86:pike?-.16:blade?-.66:fan?-.85:shadow?-.31:-.37;
  const reach=quick?(heavy?24:20):shadow?3:16;
  const baseX=blade?16:pike?18:fan?27:22,baseY=-17+gaitOffset(p);
  const near={x:baseX-4*curl+kick*reach*cos(angle),y:baseY-5*curl+kick*12*sin(angle)};
  const a=rest+ready*(angle-rest+(blade?.22:fire?.10*hand:fan?-.28*hand:0));
  const span=pike?24:blade?14:0;
  const far=span?{x:near.x-span*cos(a),y:near.y-span*sin(a)}:{x:-21-3*curl,y:baseY-2-5*kick};
  const reverse=jab&&w.n>0&&w.n%2===0;
  if(reverse){
   near.x=-21+(near.x+21)*kick;near.y+=Math.sin(kick*Math.PI)*11+3;
   far.x=baseX-9*kick;far.y=baseY-3+6*kick;
  }
  const rig={rise:0,shoulder:baseY-5,dual:!span};
  c.save();c.scale(side,1);
  if(echo)c.globalAlpha*=.77*ready;
  if(live){
   c.save();c.translate(0,-14);
   if(shadow){c.scale(side,1);orbit(c,w,u,r,t)}
   else{
    c.rotate(aim);c.scale(1,side);c.globalAlpha*=fxOpacity(c);
    if(quick)straightFx(c,w,u,r,heavy);else trail(c,g,w,u,r)
   }
   c.restore()
  }
  if(!echo){
   sumoArm(c,p,rig,far,reverse?1:-1);
   if(jab)place(c,glove,far.x,far.y,reverse?-.86-.31*kick:-1.92-.31*kick,reverse?.77:.71,!reverse);
   sumoArm(c,p,rig,near,reverse?-1:1)
  }
  const origin=echo?{x:cos(angle)*32,y:-14+sin(angle)*32}:near;
  if(!shadow||!echo){
   const im=fan?fans[Math.round(1+8*ready)]:masters[g];
   const small=jab?.77:pike?1.08:fire?.63:blade?.99:fan?1.10:.96;
   const extent=r-Math.max(8,origin.x*cos(angle)+(origin.y+14)*sin(angle));
   const big=jab?(trialSumo(p)?Math.min(3.55,extent/39):(heavy?2.55:1.97)):pike?extent/84:fire?extent/62:blade?extent/74:fan?Math.min(2.1,extent/46):1.13;
   place(c,im,origin.x,origin.y,reverse?a-1.06*(1-ready):a,small+(big-small)*kick,reverse||fire&&hand<0)
  }
  if(!echo)for(const [q,j] of [[far,-1],[near,1]]){
   const worn=jab||fire&&j>0;
   if(!worn)pic(c,wrappedPaw,q.x,q.y,1.13,j<0);
   wristGear(c,p,q.x,q.y,reverse?-j:j,worn,t);
   if(mutated(p,7))pic(c,anatomy[7],q.x+4*j,q.y+4,.43,j<0)
  }
  c.restore()
 }
 function draw(c,p,t){
  c.save();c.translate(Math.round(p.x),Math.round(p.y));
  for(let i=p.ws.length-1;i>=0;i--)attack(c,p,p.ws[i],t,i>0);
  c.restore()
 }
 return {masters,icons,place,fans,shadows,star,draw}
})();
