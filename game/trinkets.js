// Every item has its own 24px inventory illustration. The bright ridge and
// reflected edge stay inside the silhouette, including on the smaller shop tiles.
const itemSprites=items.map(([key])=>pixels(24,24,(R,E,L,P,S)=>{
 const [dk,plum,violet,lilac,pink,rose,red,fire,peach,lemon,mint,teal,sea,sky,blue,ice,white]=
 ['#241433','#643471','#a75bdd','#dd9cff','#ff97bf','#ed4568','#ac2d46','#ff752b','#ffbc77','#fff583','#9aff9b','#32d4a6','#167987','#55d8ff','#3870c1','#acfaff','#fff7de'];
 const [metal,steel,silver]=iron.slice(2,5);
 const shine=(x,y,c=white)=>{R(x-1,y,3,1,c);R(x,y-1,1,3,c);R(x,y,1,1,white)};
 const star=(x,y,c=gold)=>{P(c,x,y-5,x+1,y-1,x+4,y,x+1,y+1,x,y+5,x-1,y+1,x-4,y,x-1,y-1);shine(x,y,lemon)};
 const gem=(x,y,r,hi,mid,lo)=>{
  P(lo,x-r,y-1,x-Math.floor(r/2),y-r,x+Math.floor(r/2),y-r,x+r,y-1,x,y+r+1);
  P(mid,x-r+1,y-2,x-2,y-r+1,x+2,y-r+1,x+r-1,y-1,x,y+r-1);
  P(hi,x-r+1,y-1,x-2,y-r+1,x+1,y-r+1,x,y);
  S(white,x-r+2,y-2,x-2,y-r+1,x,y-r+1);S(hi,x+1,y+r-2,x+3,y);
 };
 function heart(x,y,r,hi,mid,lo){
  for(let j of [-1,1]){E(x+j*(r-1),y,r,r,lo);E(x+j*(r-1),y-1,r,r-1,mid)}
  P(lo,x-r*2+1,y+1,x+r*2-1,y+1,x,y+r*2+1);
  P(mid,x-r*2+2,y,x+r*2-2,y,x,y+r*2-1);
  S(hi,x-r*2+3,y+1,x-r*2+2,y-1,x-r,y-r+1,x-2,y-r+1);
  R(x-r-1,y-r+2,2,2,white);R(x+r,y-r+1,2,1,hi)
 }
 const can=(hi,mid,lo)=>{
  R(6,5,12,14,lo);E(11,18,6,2,lo);R(7,5,9,14,mid);R(8,6,2,12,hi);
  for(let y of [5,17]){R(5,y,14,3,dk);R(6,y,12,2,steel);R(8,y,4,1,white)}
  E(12,5,6,2,metal);E(12,4,5,1,silver);R(10,4,4,1,dk)
 };
 const disc=(r,hi,mid,lo,x=12,y=12)=>{
  E(x,y,r,r,lo);E(x,y-1,r-1,r-1,mid);S(hi,x-r+2,y+1,x-r+2,y-2,x-2,y-r+2,x+1,y-r+2)
 };
 const boltShape=(hi,mid,lo)=>{
  P(lo,13,2,20,2,14,10,19,10,7,22,9,14,4,14);
  P(mid,13,2,18,2,11,10,17,10,8,20,11,12,5,12);
  S(hi,7,11,13,3,16,3);S(hi,11,12,14,12,10,16)
 };
 function wheel(x,y){E(x,y,3,3,dk);E(x,y,2,2,steel);E(x,y,1,1,lemon);R(x-1,y-1,1,1,white)}
 switch(key){
  case 'power': // Powder keg with a lit fuse
   can(peach,rose,red);R(6,9,12,6,red);R(7,10,10,4,gold);S(red,8,13,11,10,14,13);
   S(brass[1],12,4,14,2,16,3,18,3);shine(19,3,gold);break;
  case 'rate':
   disc(9,silver,metal,dk);E(12,12,7,7,sea);
   for(let i=0;i<5;i++){
    const a=i*TAU/5,at=(r,d)=>[12+Math.round(cos(a+d)*r),12+Math.round(sin(a+d)*r)];
    P(sky,...at(1,0),...at(7,.2),...at(6,.75),...at(3,1));S(ice,...at(2,.4),...at(6,.75))
   }
   bolt(R,E,12,12);break;
  case 'crit':
   disc(8,ice,blue,dk);E(12,12,6,6,dk);E(12,12,5,5,sea);
   R(11,2,2,20,rose);R(2,11,20,2,rose);R(10,10,4,4,dk);R(11,11,2,2,lemon);
   S(ice,8,9,10,7,13,7);break;
  case 'force':
   for(let j=0;j<3;j++){
    let x=2+j*5;
    P(plum,x,17,x+2,10,x+9,3,x+6,10,x+4,18,x+2,20);
    P(peach,x+1,16,x+3,10,x+8,4,x+5,10,x+3,18);
    L(x+2,14,x+5,8,lemon);R(x+3,12,1,3,white)
   }
   break;
  case 'speed':
   P('#215e67',4,6,11,5,13,11,20,14,21,18,3,18);
   P(teal,5,6,10,6,12,12,18,14,19,16,4,16);
   S(mint,4,13,8,14,12,11);R(3,17,18,2,white);R(5,7,5,1,ice);
   L(11,12,14,10,white);L(13,13,16,11,white);
   for(let i=0;i<3;i++)R(1+i,9+i*2,5-i,1,lemon);break;
  case 'life':
   heart(11,10,5,pink,rose,red);shine(17,6);R(10,9,3,7,white);R(8,11,7,3,white);break;
  case 'armor':
   P(sea,3,6,11,3,19,5,21,13,16,19,8,20,3,16);
   P(teal,4,6,11,3,18,6,19,13,15,18,9,18,4,15);
   S(sea,4,6,8,9,7,14,4,15);S(sea,11,3,11,7,8,9,16,9,18,6);S(sea,7,14,12,16,17,13,16,9);
   R(11,16,1,3,sea);L(6,6,9,5,mint,2);R(10,10,4,1,mint);R(10,11,1,2,white);R(16,15,2,1,gold);break;
  case 'regen':
   P(steel,6,7,9,3,15,3,18,7,18,20,6,20);
   R(6,8,9,12,white);R(15,8,3,12,ice);R(9,3,7,2,blue);L(7,7,10,5,sky,2);
   R(6,10,9,8,sky);R(7,11,7,5,blue);R(10,12,2,3,white);R(8,13,6,1,white);R(7,19,7,1,ice);
   shine(19,6,lemon);break;
  case 'mag':
   E(11,13,9,8,red);E(11,12,9,7,rose);E(11,12,4,4,dk);
   R(7,4,9,9,null);R(2,4,5,9,rose);R(16,4,5,9,rose);
   for(let x of [2,16]){R(x,3,5,5,steel);R(x,3,4,4,white);R(x,9,1,4,pink)}
   S(pink,4,15,7,18,11,19);S(lemon,12,3,10,7,13,7,11,11);break;
  case 'skill':
   R(10,1,5,4,brass[1]);R(9,1,7,2,gold);L(17,6,19,4,gold,2);
   disc(9,lemon,gold,brass[1],12,13);E(12,13,7,7,dk);E(12,13,6,6,blue);
   for(let [x,y] of [[12,7],[12,18],[6,12],[17,12]])R(x,y,2,2,sky);
   S(white,12,8,12,13,16,15);R(11,12,2,2,gold);break;
  case 'pierce':
   P(brass[0],3,15,13,5,19,11,9,21);L(4,15,13,6,brass[2],5);L(4,15,12,7,lemon,2);
   P(steel,12,6,21,2,18,11);P(white,13,6,21,2,16,8);L(3,15,9,21,gold,2);L(10,9,15,14,red);break;
  case 'multi':
   for(let [x,y] of [[3,8],[15,8],[9,2]]){
    P(brass[1],x,y+4,x+2,y,x+4,y+3,x+4,y+12,x,y+12);
    R(x,y+4,4,7,gold);R(x+1,y+4,1,7,lemon);R(x,y+10,5,1,red);R(x+2,y+1,1,2,white)
   }break;
  case 'blast':
   E(10,14,8,7,dk);E(10,13,7,6,plum);E(9,12,6,5,metal);
   R(10,5,5,4,dk);R(11,6,3,1,silver);S(brass[2],13,5,14,3,17,4);star(18,5,fire);R(6,9,3,2,white);
   L(7,13,12,17,rose,2);L(7,17,12,12,rose,2);break;
  case 'shock':boltShape(white,lemon,fire);shine(5,5,sky);shine(18,17,sky);break;
  case 'fire':
   P(red,4,8,8,11,9,2,14,5,16,10,19,6,21,14,17,20,9,21,4,17);
   P(fire,5,12,9,14,11,4,15,13,18,10,19,16,15,20,9,19);
   P(lemon,8,15,10,16,13,10,16,16,14,20,10,20);R(12,16,2,3,white);break;
  case 'leech':
   P(red,3,4,12,6,20,4,17,13,15,10,10,10,7,15);
   for(let x of [4,15]){P(steel,x,7,x+5,8,x+2,19);P(white,x,7,x+4,8,x+2,15)}
   E(11,17,2,3,red);P(rose,9,17,11,13,13,18,11,19);R(10,17,1,1,pink);break;
  case 'aura':
   E(12,14,10,6,red);E(12,13,10,6,fire);E(12,13,8,4,lemon);E(12,13,7,3,dk);
   for(let [x,y] of [[3,8],[7,5],[13,3],[18,7]]){
    P(fire,x,y+5,x+1,y,x+3,y+3,x+2,y+6);R(x+1,y+3,1,2,lemon)
   }R(8,17,5,1,white);break;
  case 'orbit':
   disc(7,lilac,violet,plum);E(13,10,5,5,pink);E(14,9,3,3,lilac);
   S(steel,4,13,2,17,4,20,10,19,19,13,22,7,20,5,17,5);
   S(ice,3,17,4,18,9,17,18,12,21,8);shine(7,18);R(14,7,2,1,white);break;
  case 'frag':
   for(let x of [4,9,14]){R(x,6,5,14,red);R(x+1,5,3,14,rose);R(x+1,5,1,12,peach)}
   R(4,11,15,5,dk);R(7,10,9,7,metal);R(8,11,7,5,dk);R(10,12,3,3,fire);R(11,13,1,1,lemon);
   S(gold,12,5,13,2,18,3);shine(19,3);break;
  case 'frost':
   for(let j=0;j<6;j++){
    let a=j*TAU/6,xy=(r,d)=>[12+Math.round(r*sin(a+d)),12+Math.round(r*cos(a+d))];
    L(...xy(1,0),...xy(9,0),blue,2);L(...xy(1,0),...xy(9,0),ice);
    for(let k of [1,-1])L(...xy(5,0),...xy(8,k*.4),sky)
   }E(12,12,3,3,white);R(11,11,3,3,sky);break;
  case 'drone':
   for(let x of [4,19]){R(x-1,5,3,7,steel);R(x-3,4,7,2,teal);R(x-1,4,3,1,ice)}
   E(12,12,9,6,metal);E(12,11,8,6,silver);R(7,7,7,1,white);
   R(5,10,14,6,dk);R(6,11,12,4,sea);
   for(let x of [8,14]){R(x,11,2,3,ice);R(x,18,2,3,teal)}R(11,17,2,1,gold);break;
  case 'shield':
   P(brass[1],3,5,12,2,21,5,19,16,12,22,5,16);
   P(gold,3,5,12,2,20,5,18,15,12,20,5,15);
   P(blue,5,6,12,4,18,6,17,14,12,18,7,14);
   P(sky,6,6,12,4,12,17,7,13);
   S(white,4,6,11,3,14,4);star(12,11,lemon);break;
  case 'xp':gem(12,11,9,ice,sky,blue);shine(7,6);break;
  case 'gold':
   E(11,13,9,7,red);E(11,12,9,6,rose);E(10,12,8,5,pink);
   R(5,17,3,4,rose);R(14,17,3,4,rose);P(rose,13,9,17,4,17,10);
   R(16,12,6,4,rose);R(17,12,5,3,peach);R(18,13,1,2,red);R(20,13,1,2,red);R(14,10,2,2,dk);
   R(6,7,6,1,plum);E(9,4,3,2,gold);R(8,3,2,3,lemon);R(5,10,2,2,white);break;
  case 'luck':
   L(7,20,14,10,sea,2);
   for(let x of [7,16])for(let y of [7,15]){
    E(x,y,4,4,sea);E(x,y-1,4,3,teal);E(x-1,y-2,2,2,mint);
    L(x,y,12,11,'#96e757')
   }E(12,11,2,2,gold);shine(17,5);break;
  case 'fin':
   L(4,19,18,5,brass[0],3);L(4,19,18,5,peach);
   P(steel,6,5,13,7,17,11,19,18,12,16,7,12,4,8);
   P(silver,6,6,10,8,15,13,17,17,12,15,6,10);S(white,5,9,7,12,12,15,17,17);
   L(10,5,17,12,red,2);bolt(R,E,13,9);break;
  case 'heal':
   R(7,4,10,6,steel);R(9,6,6,2,dk);R(3,7,18,13,red);R(3,7,17,11,rose);R(4,8,15,1,pink);
   R(3,12,18,2,red);R(10,9,4,9,white);R(7,12,10,3,white);break;
  case 'star':
   P(violet,3,6,9,8,12,2,14,9,21,5,17,12,22,16,15,16,15,22,10,17,4,20,6,14,1,13,7,11);
   P(lilac,3,7,11,11,18,8,15,12,20,15,13,14,8,18,10,13,5,13);star(12,12,lemon);shine(19,4);break;
  case 'rage':
   heart(12,10,5,peach,fire,red);P(plum,11,4,15,10,11,13,14,18,10,13,12,10);
   S(lemon,12,5,14,10,10,13,13,18);R(17,9,2,2,white);break;
  case 'nova':
   for(let j=0;j<3;j++){let x=5+j*5;R(x,5,5,9,red);R(x,5,4,6,rose);R(x,6,3,1,pink)}
   R(5,11,13,7,rose);R(7,16,11,4,red);R(8,17,8,2,gold);
   P(red,3,10,9,9,13,12,10,15,7,13,6,16,3,15);S(pink,3,11,8,10,11,12);shine(18,4,lemon);break;
  case 'shell':
   P(brass[0],5,12,15,3,21,2,19,8,10,17);
   P(gold,5,12,15,3,20,2,18,7,9,15);L(6,12,16,3,lemon,2);L(14,5,18,9,red);
   for(let j=0;j<3;j++)L(2+j*3,16+j*2,5+j*3,13+j*2,j===1?sky:ice);break;
  case 'mech':
   for(let i=0;i<8;i++){
    let a=TAU*i/8,x=10+Math.round(8*sin(a)),y=10+Math.round(8*cos(a));R(x,y,4,4,brass[1]);R(x,y,3,3,gold)
   }
   disc(8,lemon,gold,brass[1]);E(12,12,5,5,brass[0]);E(12,13,4,4,metal);E(12,13,3,3,dk);S(white,9,15,12,17,15,15);break;
  case 'ric':
   P(steel,16,4,21,6,21,18,16,20);R(16,5,2,14,ice);R(18,8,1,7,blue);
   L(2,17,13,11,teal,2);L(5,6,13,11,gold,2);P(lemon,2,4,10,5,5,10);shine(14,11);break;
  case 'mint':
   E(12,10,7,6,blue);E(6,12,4,4,blue);E(18,12,4,4,blue);
   E(6,11,4,3,ice);E(18,11,4,3,ice);E(12,9,6,5,ice);E(11,7,4,3,white);
   for(let i=0;i<3;i++){L(7+i*6,16,4+i*6,20,sky,2);R(6+i*6,16,1,2,white)}break;
  case 'heart':
   E(12,4,6,2,gold);E(12,4,4,1,dk);
   for(let j of [-1,1]){let x=12+j*10;P(steel,x,7,x,12,x-j*5,17,x-j*9,11);L(x-j,9,x-j*5,13,white,2)}
   heart(12,13,3,pink,rose,red);shine(12,12);break;
  case 'boom':
   E(15,5,4,3,steel);E(15,5,2,1,dk);R(8,5,6,4,dk);L(13,7,19,14,steel,2);
   E(10,14,7,7,'#304937');E(10,13,6,6,'#84a343');
   for(let x of [7,12])R(x,8,1,11,'#365c49');
   for(let y of [11,16])R(4,y,13,1,'#365c49');
   R(8,8,3,2,lemon);R(5,12,2,2,mint);R(9,12,2,2,gold);break;
  case 'venom':
   R(10,3,6,6,brass[1]);R(11,3,3,4,peach);
   R(8,6,9,3,silver);R(9,6,4,1,white);E(12,15,8,7,sea);E(12,14,7,7,ice);
   E(12,14,6,6,metal);P(teal,6,13,10,14,17,12,18,16,15,20,9,20,6,17);
   E(12,15,4,3,mint);R(10,17,5,2,mint);R(9,14,2,2,sea);R(13,14,2,2,sea);R(12,10,2,2,mint);shine(6,11);break;
  case 'gills':
   P(sea,3,5,12,2,21,5,21,14,16,18,8,18,3,14);
   P(metal,5,6,12,3,19,6,18,13,12,16,6,13);
   for(let x of [8,16]){
    E(x,9,3,3,dk);E(x,9,2,2,teal);R(x-1,8,2,1,mint);
    let b=x===8?4:20;E(b,16,2,3,steel);R(b-1,14,2,4,sea);R(b-1,15,2,1,ice)
   }
   E(12,16,5,5,dk);E(12,16,4,4,mint);E(12,16,3,3,sea);
   for(let x of [10,12,14])R(x,14,1,5,dk);break;
  case 'sludge':
   can(mint,teal,sea);R(5,9,14,7,dk);R(6,10,12,5,'#61782d');
   P(lemon,12,9,16,15,8,15);R(12,11,1,2,plum);R(12,14,1,1,plum);
   S(mint,12,5,15,5,17,7,18,12);E(20,18,1,2,mint);E(5,3,2,2,teal);R(4,2,1,1,white);break;
  case 'skates':
   P(red,6,3,13,3,14,9,20,11,21,15,5,15);
   P(rose,7,4,12,4,13,10,18,11,20,13,6,13);
   R(6,14,15,2,steel);R(7,4,6,2,white);
   for(let x of [8,18])wheel(x,18);
   P(fire,1,5,9,9,8,13,2,13,5,11,1,10,4,9);R(6,10,4,2,lemon);S(white,14,12,16,10,17,10);break;
  case 'anchor':
   E(12,5,4,4,blue);E(12,5,2,2,dk);R(10,8,5,11,blue);R(11,8,2,11,sky);
   P(blue,2,12,8,14,6,15,12,18,18,15,16,14,22,12,21,17,20,16,12,22,4,17,3,18);
   S(ice,3,13,4,15,12,19,19,15,20,13);R(5,8,15,3,brass[1]);R(6,8,13,2,gold);R(7,8,7,1,lemon);break;
  case 'cracker':
   P(rose,3,20,6,8,16,17);P(gold,4,19,8,10,10,12);P(pink,6,8,16,16,12,17);
   L(5,14,9,18,lemon,2);E(11,12,3,2,plum);star(16,7,lemon);shine(7,4,teal);R(19,13,2,2,sky);
   S(pink,12,11,11,8,14,4);R(18,3,2,1,white);break;
  case 'vault':
   for(let j of [-1,1]){
    let x=12+j*8;
    E(x,10,3,4,brass[1]);E(x,9,3,3,gold);R(x,5,1,3,dk);R(x-2,8,2,1,lemon);L(x,12,12,15,brass[1],2);
    L(x,19,12,15,gold,2);L(x,16,12,14,peach)
   }
   disc(6,lemon,gold,brass[1],12,14);E(12,14,4,4,brass[1]);R(9,13,2,2,dk);R(13,13,2,2,dk);R(11,16,2,1,lemon);shine(12,5);break;
  case 'stasis':
   P(blue,6,5,18,5,14,12,18,19,6,19,10,12);P(ice,7,5,17,5,13,12,16,18,8,18,11,12);
   P(sky,8,7,16,7,12,12);P(blue,8,18,12,15,16,18);R(12,12,1,2,white);
   for(let y of [3,18]){R(4,y,16,3,brass[1]);R(5,y,14,2,gold);R(6,y,7,1,lemon)}
   shine(19,10,ice);break;
  case 'echo':
   for(let i=0;i<3;i++){
    let x=i*4+2,y=i*2+3;P([plum,violet,lilac][i],x,y,x+6,y+5,x,y+11,x,y+8,x+3,y+5,x,y+3)
   }
   S(white,11,9,14,12,11,15);S(sky,17,7,20,10,21,14,19,17);shine(18,4);break;
  case 'quartz':
   gem(9,11,7,ice,sky,blue);gem(16,14,5,lilac,violet,plum);S(white,10,4,8,9,11,10,9,15);shine(17,5,ice);break;
  case 'sentry':
   for(let x of [4,18])L(10,13,x,19,steel,2);
   R(4,18,4,3,metal);R(16,18,4,3,metal);R(10,11,4,6,dk);
   R(10,6,11,6,metal);R(13,7,8,2,silver);R(19,5,3,8,dk);R(20,6,1,5,peach);
   R(3,4,11,10,brass[1]);R(4,5,9,7,gold);R(5,5,7,1,lemon);E(9,9,3,3,dk);E(9,9,2,2,sky);R(8,8,2,2,white);break;
  case 'urchin':
   for(let j=0;j<10;j++){
    let a=j*TAU/10,x=12+Math.round(10*cos(a)),y=12+Math.round(10*sin(a));L(11,11,x,y,violet,2);L(12,12,x,y,pink)
   }
   E(12,12,7,7,plum);E(12,11,6,5,violet);E(12,13,5,4,dk);R(9,12,2,3,gold);R(14,12,2,3,gold);R(9,7,4,1,lilac);shine(16,8);break;
  case 'compass':
   disc(9,lemon,gold,brass[1]);E(12,12,7,7,plum);E(12,12,6,6,blue);
   P(rose,18,5,14,14,10,10);P(ice,10,10,14,14,6,19);R(11,11,3,3,white);
   E(8,8,3,3,lemon);E(9,7,2,2,blue);shine(17,6);break;
  case 'voucher':
   P(brass[1],2,9,17,3,21,6,19,9,22,10,22,14,6,21,3,18,5,15,2,13);
   P(gold,3,9,17,3,20,6,17,8,21,11,21,13,6,19,4,18,6,15,3,13);
   L(4,10,17,5,lemon);L(7,18,20,12,peach);for(let j=0;j<4;j++)R(14+j,7+j*2,1,1,red);
   star(10,12,fire);shine(19,4);break;
  default:throw Error('Missing item sprite: '+key)
 }
}));
