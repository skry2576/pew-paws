// Every item has its own 24px inventory illustration. The bright ridge and
// reflected edge stay inside the silhouette, including on the smaller shop tiles.
// Each form has a dedicated pixel silhouette. Accent, clasp and metal trim
// distinguish the five schools without adding a separate rarity badge.
function enamelOf(i){
 const meta=items[i][7],tone=meta.s>=0?schools[meta.s][1]:meta.h>=0?heroes[meta.h][4]:tiers[items[i][5]];
 const shade=['#ad3548','#507530','#26699a','#783da5','#ae396d'][meta.s]||['#753983','#3e7131','#275c8e','#a23640','#99601f'][meta.h]||'#ad3246';
 const trim=['#ffd575','#95efc4','#f3afa9','#81dbeb','#efb36c'][meta.h]||['#c5fcff','#ffb753','#ed90fc','#f9ee8b'][i%4];
 return [tone,shade,trim]
}
function drawRelic(i,R,E,L,P,S){
 const row=items[i],{form,h,s}=row[7],key=row[0];
 const [a,b,m]=enamelOf(i),d='#281833',v='#fff5d6',u='#696082',g='#c7b6ba',k='#764247';
 function jewel(x,y,r=3){
  P(b,x-r,y,x,y-r,x+r,y,x,y+r+1);P(a,x-r+1,y,x,y-r+1,x+r-1,y,x,y+r-1);
  R(x-1,y-1,2,2,v)
 }
 function orb(x,y,r=7){
  E(x,y,r,r,b);E(x,y-1,r-1,r-1,a);S(m,x-r+2,y-1,x-2,y-r+1,x+2,y-r+1);
  R(x-3,y-4,2,2,v);R(x+1,y-3,1,1,v)
 }
 function buckle(x,y){
  R(x-3,y-2,7,5,k);R(x-2,y-2,5,4,m);R(x-1,y-1,3,2,b);R(x,y-1,2,1,v)
 }
 if(key==='hourglass'){
  R(5,2,14,3,k);R(5,2,14,1,m);R(5,19,14,3,k);R(5,19,14,1,m);
  for(let x of [6,17])R(x,4,1,15,m);
  P(g,7,5,16,5,15,9,12,12,16,18,7,18,11,12,8,9);
  P(a,8,7,15,7,12,11,11,11);P(a,8,18,11,15,13,15,15,18);
  R(11,10,1,7,m);R(8,5,2,2,v);R(13,15,1,2,v);return
 }
 switch(form){
 case 'feather': case 'tail': case 'ear':
  P(b,3,20,5,11,9,6,18,2,21,5,18,12,14,15,9,15,10,17);
  P(a,6,15,9,8,19,3,18,9,14,13);
  S(m,3,21,11,11,16,7);L(12,10,13,7,v);L(10,12,15,12,b);
  if(form==='feather'){E(16,7,3,3,m);E(16,7,2,2,b);R(15,6,2,2,v)}
  if(form==='ear'){L(8,11,11,9,d,2);R(6,17,6,2,m)}
  break;
 case 'stove': case 'chest': case 'tank': case 'pot': case 'drum':
  if(form==='stove'){R(5,2,5,10,k);R(4,2,7,2,m)}
  if(form==='tank'){R(9,2,5,4,u);R(10,2,3,2,a)}
  E(12,13,9,8,d);R(4,7,16,12,b);E(12,7,8,3,a);R(5,9,14,8,b);
  E(12,7,7,2,form==='pot'?d:m);R(6,10,2,6,a);R(4,17,16,2,m);
  if(form==='drum'){
   for(let x=5;x<18;x+=5)S(m,x,10,x+2,16,x+5,10);
   L(3,2,12,7,k,2);L(4,2,13,7,v)
  }else if(form==='stove'||form==='pot'){E(12,14,4,4,d);P(a,9,16,11,12,12,14,14,11,15,16);R(11,15,2,2,m)}
  else buckle(13,13);
  break;
 case 'mask':case 'shield':case 'scale':
  P(b,3,4,10,5,12,2,15,5,21,4,19,15,12,21,5,15);
  P(a,5,6,11,7,12,4,15,7,19,6,17,14,12,18,7,14);
  S(m,5,8,7,14,12,18,17,14,19,8);
  if(form==='mask'){
   for(let j of [-1,1]){L(12+j*6,8,12+j*2,11,d,2);R(12+j*4,11,2,1,v)}
   R(10,14,5,2,d);R(11,14,1,1,v);R(13,14,1,1,v)
  }else{if(form==='scale')for(let j=0;j<3;j++)S(b,7,7+j*3,12,10+j*3,17,7+j*3);else jewel(12,10,4)}
  break;
 case 'glove':
  P(b,5,17,2,10,4,8,7,10,7,5,9,3,12,4,13,2,16,3,17,5,20,5,21,10,19,14,16,17,16,21,5,21);
  R(8,5,10,8,a);E(13,12,6,5,a);R(4,10,3,5,a);
  for(let x of [10,14,18]){R(x,5,2,4,m);R(x,4,2,2,v);R(x-1,9,3,2,b)}
  R(5,16,13,4,b);R(5,16,13,1,m);buckle(11,18);break;
 case 'staff':case 'brush':case 'flute':case 'drill':case 'bolt':
  L(3,18,17,4,k,4);L(3,18,17,4,m,2);L(5,19,17,7,b);
  for(let x of [5,9,13])L(x,19-x,x+3,22-x,b,2);
  if(form==='staff'){
   E(16,7,6,6,b);E(16,6,5,5,d);jewel(16,6,4);
   S(a,12,10,10,9,11,4,14,2);L(15,12,20,9,m)
  }else if(form==='flute'){for(let x of [9,12,15])R(x,21-x,2,2,d);R(3,16,4,4,a)}
  else if(form==='brush'){P(a,12,9,15,3,21,1,20,8,15,12);L(15,7,19,3,v)}
  else if(form==='bolt'){R(12,5,8,7,u);L(12,3,19,10,g,3);L(13,3,20,10,v)}
  else{P(u,7,11,21,2,13,17);for(let x=8;x<17;x+=4)L(x,15-Math.floor(x/2),x+4,18-Math.floor(x/2),a,2)}
  break;
 case 'bottle':case 'flask':case 'lantern':case 'chimney':
  if(form==='lantern'){E(12,7,5,5,m);E(12,7,4,4,d)}
  else{R(9,2,6,6,k);R(10,2,4,2,m);R(8,5,8,2,g)}
  if(form==='chimney'){R(7,7,10,14,u);R(8,7,3,14,g);S(a,7,17,12,14,10,11,16,9);R(5,18,14,3,d);break}
  E(12,14,8,7,u);R(8,6,8,5,g);E(12,14,7,6,g);
  P(b,5,13,10,11,17,12,19,16,16,19,9,20,6,17);
  E(12,15,6,3,a);R(7,11,2,5,v);R(9,9,2,2,v);R(14,14,2,2,m);
  if(form==='lantern'){R(4,8,16,2,k);R(4,18,16,3,k);R(11,11,2,5,v);R(5,19,14,1,m)}
  if(form==='flask')buckle(13,15);break;
 case 'fruit':case 'bud':case 'cap':case 'bell':
  if(form==='cap'){
   R(9,11,7,10,k);R(10,12,4,8,v);E(12,11,10,5,b);E(12,9,9,6,a);
   R(4,11,16,3,b);R(7,5,4,3,v);R(14,8,3,2,m);R(5,9,2,2,m);break
  }
  if(form==='bell'){
   E(12,5,3,3,k);E(12,5,1,1,m);E(12,19,3,2,b);E(12,11,7,7,b);
   P(a,4,17,7,7,15,6,20,17);R(3,16,18,3,m);R(8,8,2,6,v);break
  }
  E(9,13,7,7,b);E(14,13,7,7,a);E(9,12,5,5,a);
  L(11,8,14,2,k,2);E(8,5,4,2,m);R(5,10,3,3,v);R(8,9,2,1,v);break;
 case 'crown':case 'horn':
  if(form==='horn'){
   P(b,3,3,7,4,11,11,19,12,21,20,14,21,7,18,4,12);
   P(a,5,5,10,13,18,14,18,18,11,18,6,13);
   L(13,12,12,19,m,2);L(18,11,19,20,m,2);L(5,5,8,11,v);break
  }
  P(b,2,4,8,10,12,2,16,10,22,4,19,19,5,19);
  P(a,4,8,9,13,12,5,15,13,20,8,18,16,6,16);
  R(5,16,15,2,m);jewel(12,13);R(11,2,3,3,v);break;
 case 'crystal': case 'tooth':
  if(form==='tooth'){
   P(b,4,4,8,2,18,5,19,12,16,18,6,22,11,14,9,10,4,9);
   P(v,5,5,16,6,18,12,14,17,9,20,13,13,10,9,6,9);
   R(5,5,13,3,a);L(12,9,13,13,m);break
  }
  P(b,2,8,8,3,17,3,21,9,13,21,10,21);
  P(a,3,8,9,4,16,4,20,9,12,19);S(m,8,4,6,9,12,18,15,9,13,4);
  R(4,8,16,1,v);R(7,5,3,2,v);break;
 case 'boots':
  P(b,6,3,20,3,18,16,21,20,3,20,2,16,4,13,8,12);
  P(a,8,5,19,5,16,13,17,17,4,17,6,14,10,13);
  R(6,3,15,4,m);R(6,3,11,1,v);R(3,18,18,3,d);R(4,18,16,1,m);
  L(8,12,14,15,b,2);L(5,15,8,14,v);buckle(15,10);break;
 case 'belt':case 'scarf':case 'cape':case 'rope':
  if(form==='cape'){
   P(b,2,20,6,7,10,3,17,4,22,21,15,18,11,22,8,17);
   P(a,4,18,9,6,15,6,19,17,14,14,11,19,8,14);
   E(12,6,6,4,m);E(12,5,5,3,d);jewel(12,10,3);break
  }
  if(form==='scarf'){P(b,12,9,3,18,9,17,7,22,19,11);R(11,12,5,9,a);R(11,17,5,2,m)}
  if(form==='rope'){
   for(let j=0;j<3;j++){E(11+j,11+j,9-j,8-j,b);E(11+j,11+j,8-j,7-j,a);E(11+j,11+j,7-j,6-j,d)}
   L(10,15,19,21,m,2);break
  }
  E(12,11,10,6,b);R(2,10,21,5,a);E(12,8,9,3,d);
  S(m,3,13,10,16,18,15,21,13);buckle(14,14);break;
 case 'flame':
  P(b,4,18,3,9,8,12,10,2,16,11,19,6,21,16,15,21,9,21);
  P(a,6,17,9,14,11,7,15,15,18,12,17,18,12,20);
  P(m,9,19,12,12,15,19);R(11,17,2,3,v);break;
 case 'branch':
  S(k,4,21,10,16,13,5,18,2);L(5,21,15,6,k,2);
  for(const [x,y,j] of [[6,10,1],[14,4,-1],[18,12,-1],[7,15,1]]){
   P(b,x+j*5,y+4,x-j*3,y,x-j*2,y-4,x+j*3,y-2);
   P(a,x+j*4,y+2,x-j*2,y-1,x-j*2,y-3,x+j*2,y-1);L(x,y-1,x+j*3,y+2,m)
  }
  R(11,14,3,3,v);break;
 case 'hook':case 'anchor':case 'key':
  if(form==='key'){
   L(3,18,16,5,k,4);L(3,18,16,5,m,2);orb(16,7,5);E(16,7,2,2,d);
   L(5,17,8,20,a,2);L(8,14,10,16,a,2);break
  }
  E(12,5,4,4,b);E(12,5,2,2,d);R(10,8,5,12,b);R(11,8,3,12,g);R(11,8,1,9,v);
  const sides=form==='hook'?[1]:[-1,1];
  for(let j of sides){
   P(u,12,21,12+j*8,16,12+j*9,10,12+j*4,13,12+j*6,14,12,17);
   L(12,19,12+j*6,15,a,2);R(12+j*8,11,2,2,m)
  }
  R(5,8,15,3,a);R(6,8,11,1,v);break;
 case 'coil':case 'valve':case 'dish':
  if(form==='coil'){
   R(9,3,7,17,u);R(10,3,2,14,g);R(6,18,12,3,b);
   for(let j=0;j<4;j++){L(5,6+j*3,17,4+j*3,b,3);L(5,6+j*3,17,4+j*3,a,2);R(6,6+j*3,3,1,v)}
   R(11,1,3,3,m)
  }else if(form==='dish'){
   R(10,13,4,7,u);R(6,19,13,3,g);E(11,12,8,6,b);
   P(a,2,6,7,13,14,16,19,19,10,18,5,15);
   L(3,5,19,17,v,2);L(11,11,16,5,g,2);E(17,5,3,3,m);R(17,4,2,2,v)
  }else{
   E(12,12,10,10,b);E(12,12,9,9,a);E(12,12,6,6,d);
   for(let j=0;j<6;j++){const t=j*TAU/6;L(11,11,11+Math.round(cos(t)*7),11+Math.round(sin(t)*7),g,2)}
   jewel(12,12,4);S(v,4,10,6,6,10,4)
  }
  break;
 case 'seal':case 'badge':case 'buoy':case 'mirror':case 'eye':case 'clock':case 'orb':case 'locket':case 'gauge':
  if(form==='badge'||form==='seal'){
   P(b,12,1,15,8,22,9,17,14,18,21,12,18,5,21,7,14,2,9,9,8);
   P(m,12,3,14,10,20,10,15,14,16,19,12,16,8,19,9,14,4,10,10,10);
   jewel(12,12,4);break
  }
  if(form==='locket'){P(k,4,2,9,2,15,11,10,12);P(m,19,2,14,2,9,11,14,12);orb(12,14);jewel(12,14);break}
  if(form==='mirror'){L(5,20,15,9,k,3);L(5,20,15,9,m);orb(14,9,8);E(14,9,5,6,g);L(10,9,15,4,v,2);L(14,12,18,8,v);break}
  orb(12,12,9);
  if(form==='eye'){E(12,12,7,5,v);E(12,12,4,5,b);R(11,8,3,8,d);R(10,9,2,2,v)}
  if(form==='orb'){L(6,16,17,7,m);jewel(12,12,4)}
  if(form==='buoy'){
   R(10,3,5,18,v);R(3,10,18,5,v);E(12,12,5,5,b);E(12,12,4,4,d);R(7,6,2,2,m)
  }
  if(form==='clock'||form==='gauge'){
   E(12,12,6,6,d);
   for(const [x,y] of [[12,7],[7,12],[17,12],[12,17]])R(x,y,1,1,v);
   L(12,12,16,8,a,2);if(form==='clock')L(12,12,9,9,m,2);E(12,12,1,1,v)
  }
  break;
 default:throw Error('Missing relic form '+form)
 }
 // Small inlaid enamel pins keep differently crafted members of a family distinct.
 const n=(i-120)%9;
 const x=6+n,y=9+(i*7%5);
 if(h>=0){R(x,y,2,2,b);R(x,y,1,1,m)}
 if(s>=0&&h<0){R(7+s*2,12,2,2,b);R(7+s*2,12,1,1,v)}
}
// Supplies keep their silhouette at 24 pixels in the reel and on the ground.
function drawSupply(key,R,E,L,P,S){
 const d='#2e183e',plum='#602449',lilac='#af96ba',snow='#fef5da',rose='#ee3753',pink='#ff91a1',wine='#a3214b',
  ember='#ef7235',sun='#ffb22c',cream='#fff184',oak='#8c4038',leaf='#62c84f',lime='#d5fa57',pine='#197951',
  mint='#8dffdf',sea='#15baba',deep='#266196',aqua='#79dafa',blue='#4781e5',steel='#6a597f',sand='#e19a56';
 const light=(x,y,k=snow)=>{R(x-1,y,3,1,k);R(x,y-1,1,3,k)};
 const heart=(x,y,a=rose,b=pink)=>{
  P(wine,x-4,y,x-4,y-2,x-3,y-3,x-1,y-3,x,y-2,x+1,y-3,x+3,y-3,x+4,y-2,x+4,y,x,y+4);
  P(a,x-3,y,x-3,y-2,x-2,y-3,x,y-1,x+2,y-3,x+3,y-2,x+3,y,x,y+3);
  R(x-3,y-2,2,2,b);R(x+1,y-2,2,1,b);R(x-2,y-2,1,1,snow)
 };
 const sprig=(x,y,side)=>{
  P(pine,x,y,x+side,y-4,x+side*6,y-5,x+side*5,y-1,x+side*2,y);
  S(leaf,x+side,y-2,x+side*2,y-4,x+side*5,y-5,x+side*4,y-3,x+side*2,y-2);
  L(x+side*2,y-3,x+side*4,y-4,lime)
 };
 switch(key){
 case 'linen':
  P(lilac,2,17,15,4,19,4,21,7,21,10,9,22,5,21,2,18);
  P(snow,2,16,15,3,19,3,21,6,21,8,8,21,5,20,2,17);
  for(const i of [0,3,6,9,12])L(4+i,14-i,9+i,19-i,'#d5b8c6');
  P(plum,6,12,12,6,18,12,12,18);P(rose,7,12,12,7,17,12,12,17);
  R(9,11,7,2,snow);R(11,9,2,7,snow);break;
 case 'pear':
  S(oak,11,8,11,4,9,2,8,2);R(10,4,2,4,oak);sprig(12,6,1);
  P(pine,9,6,13,6,16,11,19,14,19,18,16,21,8,21,4,17,5,13);
  E(11,15,7,5,leaf);P(lime,6,13,9,7,13,7,15,13,13,18,9,19,6,16);
  P(ember,8,10,9,6,13,6,16,10,17,14,15,15,14,11,10,12,9,16,7,15);
  P(sun,7,11,9,6,13,6,15,10,12,9,9,12,8,14);S(cream,8,10,10,7,12,7);light(10,9);R(12,17,2,1,cream);break;
 case 'tinCup':
  R(15,9,7,8,steel);R(16,10,5,6,lilac);R(17,11,3,4,d);R(19,9,2,1,snow);
  P(deep,3,8,17,8,16,19,14,21,6,21,4,19);R(4,10,11,9,blue);R(5,10,3,8,aqua);
  R(4,19,12,1,lilac);R(6,19,5,1,snow);E(10,8,7,2,snow);R(5,7,11,2,oak);
  S(snow,8,6,7,4,8,2);S(aqua,12,6,13,4,12,2);light(11,14);R(10,13,3,3,snow);break;
 case 'lifeVest':
  P(rose,3,9,6,3,9,2,15,2,18,4,21,9,21,19,15,21,9,21,3,19);
  P(d,8,3,16,3,15,8,12,12,9,8);R(11,10,2,11,d);
  for(const x of [3,13]){
   R(x,9,8,10,ember);R(x+1,8,6,6,sun);R(x+1,15,5,4,sun);
   R(x,10,8,2,snow);R(x,15,8,2,plum);R(x+1,9,1,5,cream)
  }
  S(cream,4,8,6,4,8,3);S(sun,16,3,19,7,19,9);R(9,14,6,4,d);R(10,15,4,2,lilac);R(11,15,2,1,snow);break;
 case 'herbPouch':
  sprig(10,8,-1);sprig(13,9,1);S(leaf,11,9,12,2,13,3,13,6);light(18,4,cream);
  P(oak,7,8,17,8,20,16,18,21,5,21,4,16);E(11,15,7,5,sand);E(10,14,5,4,'#ffce78');
  R(6,8,12,2,plum);R(7,8,10,1,rose);S(rose,13,8,18,12,20,11);
  sprig(10,18,1);L(9,18,12,15,pine);R(6,14,1,2,snow);break;
 case 'pulseWatch':
  R(8,2,9,20,steel);R(9,2,6,19,rose);R(10,2,2,19,pink);
  E(12,12,8,8,deep);E(12,11,8,7,lilac);E(11,10,7,6,snow);E(12,11,6,6,d);
  S(sea,7,13,9,13,11,9,13,16,15,12,17,12);S(mint,6,12,9,12,11,8,13,15,15,11,18,11);
  R(20,10,2,4,sun);L(8,7,10,6,aqua);R(10,19,4,1,wine);break;
 case 'trailShoes':
  for(const [x,y] of [[7,3],[2,8]]){
   P(d,x,y,x+9,y,x+9,y+5,x+13,y+7,x+14,y+11,x+13,y+13,x+1,y+13,x,y+12);
   P(oak,x+1,y+1,x+8,y+1,x+8,y+6,x+12,y+8,x+13,y+10,x+2,y+10);
   R(x+1,y+1,8,3,ember);R(x+2,y+1,5,2,sun);R(x+2,y+4,3,5,sand);
   R(x+1,y+10,13,2,lilac);R(x+2,y+10,10,1,snow);R(x+9,y+8,3,2,sun);
   L(x+6,y+5,x+8,y+4,snow);L(x+7,y+7,x+9,y+6,snow)
  }break;
 case 'firstAid':
  R(7,3,10,6,steel);R(8,3,8,2,lilac);R(9,5,6,2,d);R(3,7,18,14,wine);R(2,9,20,10,wine);
  R(3,8,17,11,rose);R(4,7,15,2,pink);R(3,9,2,7,pink);R(2,12,20,2,plum);
  for(const x of [5,17]){R(x,11,2,5,sun);R(x,11,2,2,cream)}
  R(8,10,8,8,rose);heart(12,13,snow,cream);R(4,8,3,1,snow);break;
 case 'freshFlask':
  R(9,2,7,7,deep);R(10,3,5,6,mint);R(8,2,9,3,oak);R(9,2,6,2,sand);
  P(deep,8,7,16,7,20,12,19,18,16,21,8,21,4,18,4,12);
  E(12,14,7,6,aqua);E(11,14,6,5,sea);
  S(mint,5,12,8,9,13,8,16,10);R(6,12,2,4,snow);
  P(blue,9,16,13,10,16,15,16,17,13,19,10,18);P(mint,10,16,13,11,15,16,14,18,11,17);R(11,15,2,2,snow);light(19,6);break;
 case 'emberSoup':
  R(3,9,18,3,wine);E(12,10,9,3,snow);E(12,10,8,2,sun);
  for(const x of [8,12,16]){S(cream,x,7,x-1,5,x,3);R(x-1,9,2,2,x===12?leaf:rose)}
  P(wine,3,11,7,13,17,13,21,11,20,15,16,20,8,20,4,15);
  P(rose,4,12,9,14,18,13,17,16,14,19,9,19,6,16);
  R(8,20,9,2,oak);R(8,20,6,1,sun);R(6,14,2,2,pink);light(13,16,cream);
  L(16,10,21,3,oak,2);L(16,9,21,3,sand);break;
 case 'willow':
  sprig(14,10,1);sprig(13,7,-1);L(11,14,14,4,pine,2);
  P(plum,3,20,5,14,4,12,13,5,17,6,20,11,18,14,10,21,4,21);
  P(oak,3,19,6,13,5,12,13,6,16,6,19,11,9,20);
  P(sand,5,15,13,7,15,7,16,9,7,18);L(4,18,14,9,cream);L(9,19,17,12,sand);
  E(7,18,4,3,oak);E(7,17,3,3,sand);E(7,17,2,2,cream);E(7,17,1,1,oak);R(6,17,2,1,cream);light(19,16,lime);break;
 case 'medallion':
  S(oak,3,3,11,12,13,12,21,3);S(sun,3,2,11,10,13,10,21,2);
  for(const x of [4,7,17,20])R(x-1,x>12?22-x:x-2,2,2,cream);
  E(12,14,8,7,oak);E(12,13,8,7,sun);E(12,13,6,6,cream);E(12,13,5,5,deep);
  P(blue,8,13,12,9,16,13,14,16,10,16);S(mint,7,14,10,11,13,11,14,13,11,14,12,15,16,15);
  R(11,19,3,2,sun);light(7,9);light(17,17,cream);break;
 case 'sampler':
  R(4,3,11,4,deep);R(5,4,8,2,aqua);R(6,6,7,13,lilac);E(9,18,3,3,lilac);
  R(7,7,5,12,snow);R(7,12,5,7,rose);R(8,19,3,2,wine);R(7,14,2,4,pink);
  for(const y of [8,11,14,17])R(10,y,3,1,steel);
  S(deep,14,4,18,4,21,7,21,13,18,16,14,16);S(mint,15,3,18,3,21,6,21,10);
  P(wine,17,12,20,16,20,19,18,20,15,19,15,16);P(rose,17,12,19,16,19,18,16,18,16,15);R(16,16,1,2,snow);break;
 case 'fieldMed':
  P(deep,6,12,18,12,19,22,12,19,5,22);P(blue,7,13,11,14,9,19,6,20);P(aqua,12,14,16,13,18,20,14,18);
  for(const side of [-1,1]){
   const x=12+side*10;P(lilac,x,5,12,9,12,15,x-side*4,14,x-side,10);
   for(let j=0;j<3;j++)L(x-side*j,5+3*j,12,9+j*2,snow,2)
  }
  E(12,10,6,7,oak);E(12,9,6,6,sun);E(12,9,5,5,cream);E(12,9,4,4,rose);
  R(9,8,7,2,snow);R(11,6,2,7,snow);break;
 case 'royalJelly':
  P(oak,6,10,18,10,21,14,19,20,16,21,7,21,4,17);
  E(12,15,7,5,ember);E(11,15,6,4,sun);R(5,9,14,3,oak);R(5,9,13,2,cream);
  P(ember,5,3,9,6,12,2,16,6,19,3,18,9,6,9);
  P(sun,5,3,9,6,12,2,15,6,19,3,17,8,7,8);R(11,5,3,3,wine);R(11,5,2,2,pink);
  R(7,10,2,5,cream);R(8,11,3,2,cream);E(8,15,1,1,cream);L(6,17,8,19,snow);
  P(oak,11,15,14,13,17,15,17,17,14,19,11,17);R(12,15,4,2,cream);R(13,14,2,4,cream);light(3,9);break;
 case 'honeyCore':
  P(oak,3,7,12,2,21,7,21,16,12,22,3,16);P(sun,3,7,12,2,20,7,20,15,12,20,3,15);
  P(cream,5,8,12,4,18,8,18,15,12,19,5,15);P(ember,6,9,12,5,18,9,18,14,12,18,6,14);
  S(snow,4,8,12,3,18,6);S(oak,4,16,7,14);S(sun,16,14,20,16);R(11,3,2,4,sun);
  heart(12,12);light(18,7);light(4,15,cream);break;
 default:throw Error('Unknown medical item '+key)
 }
}
// Badges, supplies and on-board kit. Kept on the same 24 px grid as loot.
function drawFieldKit(key,R,E,L,P,S){
 const dk='#271938',iron='#535172',steel='#9797ad',pearl='#fff9de',ice='#bdfbff',sky='#49dcff',blue='#32668f',
  pine='#315651',leaf='#668442',pea='#c3da68',lime='#8eff76',sea='#32c28e',rust='#9c3c3b',red='#ee474b',
  coral='#ff9175',oak='#864131',gold='#ffb12d',light='#fff397',night='#41294e';
 const bolt=(x,y)=>{R(x-1,y-1,3,3,iron);R(x-1,y-1,2,2,ice);R(x,y,1,1,steel)};
 const sparkle=(x,y)=>{R(x-2,y,5,1,light);R(x,y-2,1,5,light);R(x,y,1,1,pearl)};
 const plus=(x,y,c)=>{R(x-1,y-4,3,9,c);R(x-4,y-1,9,3,c)};
 const chevron=(x,y,col)=>{P(col,x-5,y-2,x,y,x+5,y-2,x+5,y+1,x,y+4,x-5,y+1)};
 switch(key){
 case 'dogRadio':
  R(5,2,3,10,dk);R(5,1,2,8,steel);R(12,5,4,4,iron);R(13,5,2,1,gold);
  R(4,7,14,15,pine);R(4,7,12,14,leaf);R(5,7,10,1,pea);R(6,9,9,5,dk);
  R(7,10,7,3,sea);R(8,10,2,2,lime);R(12,11,1,1,pearl);
  for(let j=0;j<3;j++)R(6,15+2*j,6,1,dk);
  R(13,15,3,4,oak);R(13,15,2,3,red);R(13,15,1,1,pearl);
  S(lime,15,3,18,4,19,7);S(lime,16,1,20,2,22,5,22,8);R(17,6,1,1,ice);break;
 case 'dogFuel':
  R(10,2,9,7,pine);R(11,2,7,2,pea);R(12,4,5,3,dk);
  R(4,5,4,4,iron);L(3,5,6,3,steel,2);P(pine,4,10,8,6,19,6,21,8,21,21,4,21);
  P(leaf,4,10,9,7,18,7,18,20,4,20);S(pea,4,19,4,10,8,7,17,7);
  L(7,10,15,17,pine,2);L(15,10,7,17,pine,2);
  P(oak,9,14,12,9,15,14,15,17,13,18,10,18,9,17);
  P(gold,10,14,12,10,14,14,14,16,12,17,10,16);R(11,13,1,3,light);break;
 case 'dogFlare':
  P(red,4,12,11,11,12,19,9,22,7,17,1,15);P(gold,2,20,3,16,7,18,3,22);R(4,17,2,2,pearl);
  P(iron,5,13,12,4,20,2,19,10,10,18);P(ice,6,12,13,4,20,2,18,7,9,16);
  P(red,13,4,20,2,19,10);L(14,4,18,3,coral);L(9,9,14,13,red,2);R(10,9,2,2,pearl);
  L(6,13,10,17,gold);sparkle(6,5);sparkle(18,17);break;
 case 'dogMedic':
  R(8,3,9,6,iron);R(9,3,7,2,steel);R(10,5,5,2,dk);
  R(2,7,20,14,rust);R(2,7,18,12,red);R(3,7,15,2,coral);R(3,7,5,1,pearl);
  R(4,7,2,13,iron);R(17,7,2,13,iron);R(4,7,1,10,steel);R(17,7,1,10,steel);
  plus(11,13,pearl);bolt(5,14);bolt(18,14);break;
 case 'dogTracer':
  R(2,11,20,4,iron);
  for(let j=0;j<4;j++){
   const x=2+5*j,y=4-(j%2)*2;
   R(x,y+6,5,13,night);R(x,y+5,4,13,oak);R(x,y+6,3,11,gold);R(x,y+7,1,8,light);
   P(j===2?sky:red,x,y+5,x+1,y+1,x+2,y,x+3,y+1,x+4,y+5);R(x+1,y+2,1,3,pearl);
   R(x,y+11,5,3,iron);R(x,y+11,3,2,steel);R(x,y+16,4,1,oak)
  }break;
 case 'dogScope':
  for(const x of [6,16]){
   R(x-1,4,5,13,pine);R(x,4,3,2,pea);R(x-2,7,7,9,leaf);R(x-1,8,2,6,pea)
  }
  R(9,9,6,6,steel);bolt(12,11);
  for(const x of [6,17]){
   E(x,16,5,5,dk);E(x,16,4,4,steel);E(x,16,3,3,blue);E(x,15,2,2,sky);
   R(x-2,14,2,2,pearl);R(x+1,17,1,1,ice)
  }break;
 case 'dogScreen':
  E(11,12,10,10,iron);E(11,11,9,9,steel);E(11,11,8,8,pine);E(11,11,6,6,sea);E(11,11,5,5,pine);
  L(11,3,11,19,sea);L(3,11,19,11,sea);P(leaf,11,11,13,4,17,6,18,9);
  L(11,11,17,6,lime);R(14,6,3,2,pearl);R(7,13,2,2,lime);R(13,15,2,2,red);R(5,7,2,2,light);
  R(10,10,3,3,lime);R(10,10,1,1,pearl);break;
 case 'dogArmor':
  E(16,5,4,3,steel);E(19,3,3,2,ice);E(15,4,3,2,pearl);R(11,4,3,6,steel);
  R(6,6,9,15,dk);R(5,8,12,12,iron);R(5,9,10,10,steel);R(6,10,2,9,ice);
  R(5,12,12,5,rust);R(5,12,10,4,red);R(6,12,2,4,coral);R(9,13,4,2,pearl);
  R(6,5,7,3,leaf);R(7,5,4,1,pea);E(5,5,3,3,gold);E(5,5,2,2,dk);break;
 case 'dogChain':
  R(2,3,3,19,iron);R(2,3,1,17,steel);R(2,2,3,3,gold);
  P(rust,5,4,10,3,19,6,22,4,19,10,22,16,16,16,9,13,5,15);
  P(red,5,4,10,3,17,6,20,6,17,10,20,14,16,14,10,11,5,13);
  P(light,7,5,14,8,10,9,17,13,8,10,11,8);S(coral,6,4,10,3,16,5);sparkle(13,18);break;
 case 'dogEscort':
  P(oak,2,18,14,6,18,10,6,22);L(3,18,13,8,gold,4);L(3,18,13,8,light);
  L(7,18,10,21,gold,2);L(10,15,12,17,light,2);
  E(16,7,6,6,blue);E(16,6,5,5,sky);E(16,6,4,4,blue);
  L(16,2,16,10,ice);L(12,4,20,8,ice);L(12,8,20,4,ice);R(15,5,3,3,pearl);sparkle(18,16);break;
 case 'dogWing':
  for(let j=0;j<3;j++){
   const y=5+j*3;
   P(oak,1+j*2,y,12,y+4,22-j*2,y,20-j*2,y+4,12,y+7,3+2*j,y+4);
   P(gold,1+2*j,y,12,y+3,22-j*2,y,20-j*2,y+2,12,y+6,3+2*j,y+3);
   L(2+j*2,y,10,y+3,light);L(21-j*2,y,14,y+3,light)
  }
  E(12,11,5,6,oak);E(12,10,4,5,blue);P(ice,12,5,14,10,16,12,13,12,12,15,11,12,8,12,10,10);
  chevron(12,18,gold);break;
 case 'dogMarshal':
  L(3,19,14,8,oak,3);L(3,18,14,7,light,2);L(5,17,12,10,rust,2);
  for(let i=0;i<3;i++)L(4+i*3,16-i*3,7+i*3,19-i*3,gold,2);
  P(oak,10,3,15,4,18,1,19,5,23,7,19,10,19,14,14,12,10,14,11,9,8,7,12,6);
  P(gold,11,3,15,5,18,1,18,6,22,7,18,9,18,13,15,10,11,12,13,8,9,7,13,6);
  E(15,7,3,3,rust);E(15,7,2,2,red);R(14,6,2,2,pearl);
  sparkle(6,6);sparkle(17,18);break;
 default:throw Error('Unknown field kit '+key)
 }
}
// Rush relics. Keep the metal, food and glass silhouettes readable at 24 px.
function drawTrialItem(key,R,E,L,P,S){
 const [ink,dk,purple,grey,light,iv]=iron,[wood,rust,orange,yellow,lemon]=brass;
 const red='#be2948',coral='#ff5154',pink='#ff91be',wine='#751c4a',lime='#afff69',green='#53c259',leaf='#207563',jade='#53f0be',sea='#285386',blue='#4888f0',aqua='#5ee6ff',snow='#d5fffc',violet='#b35aee';
 const star=(x,y,c=lemon)=>{L(x-2,y,x+2,y,c);L(x,y-2,x,y+2,c);R(x,y,1,1,iv)};
 const band=(x,y,w,c=orange)=>{R(x,y,w,3,wood);R(x,y,w-1,2,c);R(x+1,y,2,1,lemon)};
 const heart=(x,y)=>{P(wine,x-4,y-1,x-2,y-3,x,y-2,x+2,y-3,x+4,y-1,x+4,y+1,x,y+5,x-4,y+1);
  P(coral,x-3,y-1,x-2,y-2,x,y,x+2,y-2,x+3,y-1,x+3,y+1,x,y+3,x-3,y+1);R(x-2,y-1,2,1,iv)};
 const bolt=(x,y,c)=>P(c,x+2,y-6,x-4,y+1,x,y+1,x-2,y+6,x+4,y-1,x,y-1);
 switch(key){
 case 'rice':
  L(14,12,20,3,grey,3);L(14,11,20,2,snow,2);E(20,3,2,2,light);R(19,2,2,1,iv);
  E(11,11,9,5,rust);E(11,10,8,5,lemon);E(10,9,6,4,iv);
  for(const [x,y] of [[9,8],[5,10],[12,9],[10,6],[16,10]])R(x,y,2,1,orange);
  P(sea,2,12,20,12,18,18,14,21,8,21,4,18);P(blue,3,12,17,12,15,18,11,20,6,18);
  R(2,12,19,2,snow);R(5,14,2,3,aqua);P(iv,10,14,13,14,14,16,11,18,9,16);break;
 case 'cell':
  R(10,1,5,4,grey);R(10,1,4,2,snow);R(6,4,13,17,purple);R(7,4,10,16,leaf);
  R(7,7,9,11,green);R(8,8,2,9,lime);band(6,3,13);band(6,18,13);
  bolt(12,12,dk);bolt(13,11,lemon);star(19,7);break;
 case 'sauce':
  P(wine,5,10,9,6,9,4,15,4,15,6,18,10,18,21,5,21);
  P(coral,6,10,10,6,13,6,16,10,16,20,6,20);R(9,2,7,4,red);R(10,2,4,3,orange);
  R(7,9,2,11,pink);R(6,11,11,7,lemon);R(7,11,3,7,iv);R(10,12,3,5,red);R(9,13,6,2,red);S(iv,8,9,10,7,12,7);break;
 case 'timeBand':
  P(wood,4,16,8,20,17,9,21,4,16,1,12,5);L(4,18,17,5,rust,6);L(3,19,17,5,coral,4);
  E(11,12,8,8,rust);E(11,11,8,8,yellow);E(11,11,6,6,dk);E(11,11,5,5,aqua);E(12,11,4,4,snow);
  S(purple,11,7,11,11,14,13);R(10,10,3,3,red);R(10,10,1,1,iv);star(18,5);break;
 case 'sprout':
  S(leaf,12,10,11,17,7,21,5,21);S(lime,12,12,12,17,9,20);
  for(let j=0;j<4;j++){
   const x=[7,16,7,16][j],y=j<2?6:14;
   E(x,y,5,4,leaf);E(x,y-1,4,3,green);R(x-2,y-3,4,2,lime);R(x-2,y-3,2,1,iv);
   L(11,10,x,y,lime)
  }
  E(11,10,2,2,yellow);star(19,18);break;
 case 'runnerSocks':case 'rollers':
  for(const x of [1,7]){
   const y=key==='rollers'?1:x===1?5:2,c=key==='rollers'?violet:coral;
   P(purple,x,y,x+9,y,x+8,y+9,x+14,y+12,x+14,y+15,x+1,y+15,x,y+13);
   P(key==='rollers'?blue:light,x+1,y+1,x+8,y+1,x+7,y+10,x+13,y+12,x+12,y+14,x+1,y+14);
   R(x+1,y+1,4,10,iv);R(x,y,10,3,c);R(x+1,y+4,7,1,c);R(x+10,y+11,4,4,c);R(x+1,y+11,3,3,c);
   if(key==='rollers'){
    R(x,y+15,14,2,grey);
    for(const u of [3,10]){E(x+u,19,3,3,wine);E(x+u,19,2,2,orange);R(x+u-1,18,2,2,lemon)}
   }
  }
  break;
 case 'cactus':
  for(const [x,y,w,h] of [[2,7,5,6],[17,5,4,7],[4,11,14,4],[8,2,8,17]]){
   R(x,y,w,h,leaf);R(x,y,w-1,h-1,green);R(x+1,y,2,h-1,lime)
  }
  for(const [x,y] of [[11,4],[10,9],[13,12],[3,8],[19,8]])R(x,y,1,2,iv);
  E(15,3,3,2,coral);E(14,2,2,1,pink);R(14,3,2,1,yellow);
  R(7,16,10,6,wood);R(8,16,7,5,rust);band(5,15,14);break;
 case 'fruitIce':
  P(sea,3,7,13,2,21,6,21,16,12,22,3,18);
  P(blue,3,7,12,11,12,21,3,17);P(aqua,12,11,20,7,20,16,12,20);P(snow,3,7,13,2,20,6,12,11);
  P(aqua,6,7,13,4,17,6,12,9);S(iv,4,16,4,8,12,11,20,7);L(12,11,12,20,snow);
  S(snow,7,11,9,14,7,16,10,18);star(18,3,iv);break;
 case 'cheese':
  P(rust,2,12,16,3,21,7,21,18,3,21);P(yellow,3,11,20,7,20,17,3,20);P(lemon,2,11,16,3,20,7);
  for(const [x,y] of [[12,8],[6,14],[17,11],[12,16],[19,17]]){E(x,y,2,2,orange);E(x,y-1,2,1,x%2?leaf:rust);R(x,y-1,1,1,lime)}
  R(3,11,4,1,iv);break;
 case 'optic':
  S(grey,1,11,4,5,7,5,8,6);S(grey,18,6,20,6,22,11);
  R(1,9,22,4,dk);R(1,9,22,1,light);
  for(const x of [2,13]){
   P(dk,x,9,x+8,9,x+8,14,x+6,17,x+2,17,x,14);
   P(sea,x+1,10,x+7,10,x+7,14,x+5,16,x+2,16,x+1,13);L(x+2,14,x+6,10,aqua,2);R(x+1,10,3,1,snow)
  }
  star(19,8);break;
 case 'brass':
  L(6,18,19,11,wood,6);L(5,17,18,11,orange,4);L(6,18,16,13,yellow);
  for(let j=3;j>=0;j--){
   const x=5+4*j,y=13-2*j;E(x,y,4,4,rust);E(x,y-1,4,3,yellow);E(x,y,2,2,dk);R(x-2,y-3,3,1,iv)
  }
  star(17,3);break;
 case 'trophy':
  for(const x of [6,17]){E(x,8,4,5,orange);E(x,8,2,3,dk)}
  R(10,13,4,7,rust);R(10,14,2,5,yellow);R(5,19,13,3,wood);band(6,18,11);
  P(rust,5,3,18,3,17,11,11,16,6,11);P(yellow,6,4,16,4,15,11,11,14,7,10);R(8,5,2,5,lemon);
  band(4,2,16,yellow);E(12,9,3,3,red);star(12,9);break;
 case 'skipRing':case 'bullRing':
  E(11,13,9,8,rust);E(11,12,9,8,yellow);E(11,13,6,6,wood);E(11,14,5,5,dk);S(lemon,3,10,4,8,6,7);
  if(key==='bullRing'){
   P(iv,1,2,7,7,16,7,22,2,20,8,14,11,7,11,3,8);P(wine,6,4,17,4,14,12,9,12);
   R(8,4,7,4,coral);R(9,6,1,2,ink);R(13,6,1,2,ink);band(9,9,6)
  }else{
   P(leaf,5,5,8,2,14,2,17,5,11,11);P(jade,6,5,9,2,14,2,16,5,11,9);P(snow,7,5,10,2,12,5);star(18,5)
  }
  break;
 case 'juiceRed':case 'spice':{
  const spicy=key==='spice';
  R(9,4,6,7,light);E(12,15,8,7,purple);E(11,14,7,7,snow);E(12,15,6,6,spicy?rust:wine);
  E(11,15,5,5,spicy?yellow:coral);R(6,10,11,2,spicy?lemon:pink);S(iv,6,15,6,12,9,9,9,7);
  R(10,2,4,4,rust);band(8,4,8);R(8,13,2,2,iv);
  if(spicy){P(red,19,7,16,16,13,17,14,13,15,8);S(green,16,9,19,7,20,4);R(17,8,2,2,leaf)}
  else star(18,5,pink);
  break
 }
 case 'bloodGlass':
  P(wine,2,14,5,2,11,5,16,1,21,14,12,22);P(red,3,14,6,4,11,8,16,3,20,13,12,20);
  P(coral,3,14,6,4,11,10,11,18);P(pink,6,5,8,8,6,13,4,13);S(iv,4,11,6,5,8,7);
  P(wine,12,18,12,10,17,5,18,12);R(14,9,2,3,coral);star(18,6);break;
 case 'plug':
  for(const x of [7,15]){R(x,2,3,10,grey);R(x,2,2,7,snow);R(x,2,2,2,orange)}
  L(12,18,12,22,sea,4);P(sea,4,8,20,8,18,16,15,19,9,19,5,16);P(blue,4,8,17,8,16,16,10,18,6,15);
  R(4,8,16,2,aqua);R(5,8,4,1,iv);bolt(12,13,lemon);break;
 case 'filterMask':
  E(12,10,9,8,leaf);E(12,9,8,7,green);R(9,12,7,9,grey);band(9,16,7);R(10,19,5,1,dk);
  for(const x of [7,16]){
   E(x,10,4,4,dk);E(x,10,3,3,sea);R(x-2,8,3,2,aqua);R(x-2,8,1,1,snow)
  }
  for(const x of [2,17]){R(x,14,5,6,purple);R(x,14,4,5,light);R(x+1,15,2,3,dk)}
  R(10,3,4,2,lime);break;
 case 'stoker':
  P(red,3,15,6,5,8,10,12,1,16,10,19,7,21,16,16,21,8,21);
  P(orange,4,16,7,10,9,14,12,6,15,14,18,11,20,15,15,20,9,20);
  P(lemon,8,18,12,10,16,17,14,21,10,21);
  L(6,20,15,11,wood,4);L(6,20,15,11,orange);
  L(9,9,17,17,dk,6);L(9,9,17,17,grey,4);L(10,7,19,16,snow);R(11,10,3,3,iv);star(5,7);break;
 case 'spikeMask':
  for(const [x,y] of [[2,2],[11,1],[21,2],[2,13],[21,13]])P(yellow,x,y,x<10?9:14,10,x<10?8:10,16);
  P(wine,4,5,19,5,18,16,12,22,5,16);P(coral,5,6,18,6,17,15,12,20,6,15);
  P(dk,5,8,10,11,10,14,6,12);P(dk,18,8,13,11,13,14,17,12);
  L(6,10,9,12,lemon);L(17,10,14,12,lemon);R(11,6,2,5,orange);
  P(iv,7,14,9,15,9,19);P(iv,16,14,14,15,14,19);R(11,15,2,3,wine);break;
 case 'fangBlade':
  L(3,21,10,14,wood,4);L(3,20,10,13,red,2);
  P(wine,6,13,13,11,21,1,21,9,17,15,10,18);P(light,7,13,14,11,20,3,19,10,15,15,10,17);
  P(iv,8,14,15,10,20,3,17,11,12,15);P(coral,10,16,14,11,13,14,17,12,14,15);
  L(4,11,12,19,rust,3);L(4,10,13,19,yellow);E(8,15,2,2,red);R(7,14,2,1,snow);
  E(19,18,2,2,coral);L(19,15,19,18,coral);R(18,18,1,1,iv);break;
 case 'scripture':
  P(wine,3,4,17,1,21,18,6,22,3,20);P(lemon,4,5,17,2,20,17,5,20);
  P(leaf,3,4,17,1,20,15,5,19);P(green,6,5,16,2,19,14,8,17);S(jade,7,16,5,5,16,2);
  S(yellow,7,18,5,5,16,2,19,14,8,17);heart(12,9);P(red,13,17,16,16,17,21,15,20,14,22);star(18,4);break;
 case 'fork':
  L(3,21,12,12,wood,5);L(3,20,12,11,red,3);L(3,19,12,10,pink);
  for(const [x,y] of [[14,2],[18,5],[21,9]]){L(x,y,x-6,y+6,rust,3);L(x,y,x-6,y+6,yellow,2);L(x-1,y,x-6,y+5,lemon)}
  L(8,9,14,15,orange,4);L(8,8,15,15,lemon);E(10,13,3,3,wood);E(10,13,2,2,yellow);R(9,12,2,2,snow);star(5,5);break;
 case 'batteryCore':
  E(12,12,10,10,purple);E(12,12,9,9,grey);E(12,12,8,8,dk);E(12,12,7,7,sea);
  for(const [x,y] of [[2,4],[16,4],[2,16],[16,16]]){R(x,y,6,4,rust);R(x,y,5,3,yellow);R(x+1,y,2,2,lemon)}
  E(12,12,6,6,blue);E(12,12,5,5,aqua);bolt(12,12,iv);star(15,4,aqua);star(7,18);break;
 default:throw Error('Unknown Rush relic '+key)
 }
}
const itemSprites=items.map(([key],i)=>pixels(24,24,(R,E,L,P,S)=>{
 if(i>=trialStart)return drawTrialItem(key,R,E,L,P,S);
 if(fieldItem(i))return drawFieldKit(key,R,E,L,P,S);
 if(i>=aidStart&&i<aidStart+aidKit.length)return drawSupply(key,R,E,L,P,S);
 if(i>=oldItemCount)return drawRelic(i,R,E,L,P,S);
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
  case 'plush':
   for(const x of [6,17]){E(x,7,4,4,rose);E(x,7,2,2,pink)}
   E(12,13,9,8,rose);E(12,12,8,7,pink);E(12,15,5,3,peach);
   for(const x of [8,16])R(x,11,2,3,dk);
   R(11,14,3,2,plum);S(white,6,10,9,7,12,7);R(17,16,2,2,white);break;
  case 'tea':
   R(14,10,7,8,peach);R(15,12,4,4,plum);E(10,18,8,2,peach);
   P(white,3,9,17,9,15,17,12,19,7,19,4,16);
   E(10,9,7,2,lemon);E(10,9,5,1,teal);
   S(mint,9,7,6,4,9,2);S(white,13,6,12,4,14,2);R(6,12,3,4,mint);break;
  case 'straw':
   P(violet,4,9,18,9,16,21,7,21);P(pink,5,10,16,10,14,20,8,20);L(6,14,15,12,rose,3);
   L(12,8,15,2,white,2);R(15,2,6,2,rose);R(3,8,16,2,white);shine(10,14);break;
  case 'match':
   for(let j=0;j<2;j++){L(3+j*5,19,12+j*5,8,brass[1],3);L(3+j*5,19,12+j*5,8,peach,2)}
   E(12,8,2,3,red);P(rose,17,11,13,7,17,2,18,5,20,4,21,9,19,11);
   P(gold,16,10,17,5,20,9,19,11);R(17,9,2,2,lemon);break;
  case 'ram':
   R(5,15,12,6,red);R(6,16,10,3,white);R(8,17,5,1,rose);
   E(10,10,7,7,red);E(10,8,7,6,rose);E(17,13,4,4,red);E(18,12,3,3,rose);
   R(6,5,7,2,pink);R(5,7,2,2,white);S(red,16,7,15,11,11,12);break;
  case 'pin':
   L(3,20,16,6,metal,2);L(4,20,16,7,white);
   P(blue,7,7,10,6,15,2,21,8,17,12,16,16);
   P(sky,8,7,11,7,16,3,20,7,15,12);L(14,2,21,9,sea,2);shine(14,7);break;
  case 'fan':
   P(plum,8,10,13,10,16,20,11,21);L(11,12,14,19,rose,2);
   R(7,6,14,7,rose);E(7,9,5,5,red);E(7,8,4,4,pink);E(7,8,3,3,plum);
   for(let j of [-2,0,2])L(5,8+j,9,8+j,lilac);
   R(14,7,5,2,pink);R(20,6,2,7,peach);break;
  case 'mintgum':
   for(let j of [-1,1])P(mint,12+j*4,12,12+j*10,6,12+j*10,17);
   disc(7,mint,teal,sea);S(white,7,14,12,13,11,10,15,10,15,14,11,16);shine(10,7);break;
  case 'spring':
   for(let x of [7,16]){disc(5,lemon,gold,brass[1],x,7);E(x,7,2,2,dk)}
   R(10,9,4,12,brass[1]);R(10,10,2,10,gold);R(14,15,4,2,gold);R(14,19,4,2,gold);shine(6,4);break;
  case 'lens':
   L(2,18,16,6,dk,5);L(3,18,16,6,blue,3);L(4,17,16,6,sky);
   L(13,5,18,11,brass[1],4);L(15,5,19,10,gold,3);E(19,7,3,4,sea);E(19,6,2,3,sky);
   S(lemon,3,16,6,20,9,20);shine(18,5);break;
  case 'bowl':
   P(metal,2,8,22,8,19,17,15,20,8,20,4,17);P(steel,3,9,19,9,16,17,9,18,5,16);
   E(12,8,10,4,white);E(12,8,8,3,metal);E(12,9,6,1,silver);R(6,13,3,2,white);
   R(11,13,3,4,gold);R(10,14,5,2,gold);break;
  case 'soap':
   P(sea,2,12,14,6,21,10,21,15,10,21,2,17);P(sky,3,12,14,7,20,10,20,13,10,18,3,15);
   P(ice,3,12,13,7,20,10,10,15);E(6,5,3,3,teal);E(6,5,2,2,ice);E(16,4,2,2,white);shine(9,11);break;
  case 'sock':
   P(blue,4,3,14,3,13,12,19,12,22,15,21,19,17,21,6,19,4,16);
   P(white,5,5,13,5,12,14,18,13,20,17,16,19,6,18);
   R(4,3,11,3,rose);R(5,7,8,2,rose);E(19,16,2,3,rose);R(5,15,4,3,red);break;
  case 'clover':
   L(12,11,17,21,sea,2);
   for(const j of [-1,1])for(const i of [-1,1]){
    let x=11+j*4,y=10+i*4;E(x,y,4,4,sea);E(x,y-1,4,3,teal);R(x-2,y-3,3,2,mint)
   }
   shine(11,10,lemon);break;
  case 'seed':
   S(teal,12,16,11,6,14,4);P(mint,11,10,5,9,2,4,7,4);P(teal,12,8,15,3,21,2,19,6,16,8);
   disc(6,lemon,gold,brass[1],12,16);R(11,12,2,7,brass[1]);R(13,13,1,5,lemon);break;
  case 'pepper':
   P(red,3,18,9,16,12,7,16,5,21,8,20,14,15,19,7,20);
   P(rose,5,18,10,16,13,8,18,7,18,14,13,18);
   S(peach,9,17,12,14,14,9);P(teal,11,6,14,4,19,5,21,9,16,7,16,10);
   S(mint,16,5,17,3,20,2);break;
  case 'hook':
   E(16,5,3,3,gold);E(16,5,1,1,dk);S(steel,17,8,17,15,14,19,8,21,4,17,4,11);
   S(white,16,8,16,15,13,18,8,20,5,16,5,12);
   P(silver,3,14,5,9,9,14);L(15,9,18,10,rose,2);shine(9,19);break;
  case 'juice':
   P(red,5,6,15,6,19,9,19,20,5,20);R(6,9,10,11,fire);R(7,10,2,8,peach);
   R(5,5,11,4,lemon);S(white,12,9,15,2,20,2);E(12,15,3,3,gold);L(12,12,14,11,mint,2);break;
  case 'fare':
   disc(10,ice,sky,blue);
   E(12,12,7,7,sea);R(7,7,10,9,lemon);R(8,8,8,4,blue);
   for(let x of [8,14]){R(x,13,2,2,white);R(x,16,2,2,steel)}R(11,8,2,4,gold);break;
  case 'bead':
   disc(9,lilac,violet,plum);boltShape(lemon,gold,red);R(2,7,2,9,steel);R(20,7,2,9,steel);shine(6,6);break;
  case 'mine':
   for(let x of [3,10,17])R(x,15,4,5,dk);
   E(12,14,10,5,metal);E(12,11,8,5,steel);E(12,11,7,3,dk);E(12,10,5,3,red);
   R(8,8,8,3,rose);R(10,8,4,1,pink);shine(12,4,rose);R(5,14,3,2,gold);R(16,14,3,2,gold);break;
  case 'nurse':
   for(let x of [2,15]){R(x,6,7,2,ice);R(x+3,8,1,4,blue)}
   R(5,10,15,9,sea);R(6,9,13,9,white);R(11,10,3,7,rose);R(9,12,7,3,rose);
   R(7,18,2,3,sky);R(16,18,2,3,sky);break;
  case 'relay':
   for(let v of [6,11,16]){R(v,2,2,20,steel);R(2,v,20,2,silver)}
   R(4,4,16,16,blue);R(6,6,12,12,sea);
   for(let j of [-1,1])L(7,12+j*4,16,12-j*4,ice,2);R(11,6,2,12,white);shine(12,12);break;
  case 'bellows':
   P(red,3,12,7,7,14,6,21,3,18,10,18,14,21,19,9,18);
   P(fire,4,12,9,8,18,6,16,11,17,16,10,16);
   for(let v of [7,10,13])L(v,10,v+1,15,red,2);
   S(gold,6,9,19,3,21,4);L(6,15,20,19,brass[1],2);R(2,10,5,4,steel);R(2,10,5,1,white);break;
  case 'wick':
   S(steel,3,20,7,13,13,17,18,12,13,7,8,9,5,5);
   S(peach,4,20,8,14,13,18,19,12,13,6,8,8,5,4);
   for(let [x,y] of [[7,14],[12,17],[17,11],[12,7]])R(x,y,3,3,red);shine(5,4,gold);shine(20,16,fire);break;
  case 'ribbon':
   P(red,3,4,10,6,12,11,16,7,21,5,17,13,13,15,18,21,12,19,9,15,4,21,6,13);
   L(5,5,14,17,rose,3);L(17,6,6,17,pink,2);disc(4,lemon,gold,brass[1]);R(11,10,2,4,rose);break;
  case 'pearl':
   P(plum,2,13,3,6,9,3,12,6,16,3,21,6,22,13,18,20,6,20);
   for(let i=0;i<5;i++)L(12,17,4+i*4,6+i%2*2,violet,2);
   disc(6,white,ice,blue,12,12);
   P(lilac,2,12,9,17,16,17,21,12,20,18,15,21,7,21,3,18);
   S(white,3,14,9,18,15,18,20,15);shine(12,9);break;
  case 'boot':
   P(metal,5,3,15,3,13,11,20,13,21,17,4,17);R(6,5,7,8,steel);R(5,4,11,3,red);
   for(let i=0;i<3;i++){L(7,8+i*2,11,9+i*2,peach);P(silver,5+i*6,17,9+i*6,17,6+i*6,21)}
   R(4,15,18,2,gold);break;
  case 'pillow':
   P(blue,2,5,5,7,13,5,20,3,20,9,22,18,17,17,8,20,3,20,4,16);
   P(lilac,3,6,5,8,19,4,18,11,21,16,14,16,5,19,5,13);
   S(white,5,9,14,6,17,6);R(10,9,4,7,white);R(8,11,8,3,white);break;
  case 'coral':
   for(let [x,y] of [[4,9],[8,4],[13,8],[18,4],[19,12]]){
    L(10,18,x,y,sky,3);L(10,16,x,y,white,2);E(x,y,2,2,ice)
   }
   E(12,19,8,2,blue);L(6,18,14,19,silver);break;
  case 'bait':
   P(brass[1],5,3,17,3,14,8,21,15,20,19,13,21,5,20,3,14,9,8);
   E(11,15,7,5,peach);R(7,6,9,3,red);
   S(rose,10,15,13,11,17,13,14,16,18,18);
   R(12,12,1,2,dk);R(6,12,2,5,lemon);break;
  case 'nail':
   P(metal,3,21,11,8,16,12);P(white,4,20,11,8,13,10);
   P(steel,9,4,14,2,22,9,19,15);L(10,4,19,13,silver,2);L(13,3,21,10,ice);
   L(9,12,12,15,rose,2);shine(17,6);break;
  case 'pawprint':
   for(let [x,y] of [[4,10],[9,5],[15,5],[20,10]]){E(x,y,2,3,red);E(x,y-1,2,2,peach)}
   E(12,16,6,5,red);E(12,15,5,4,fire);L(9,14,11,12,lemon,2);R(14,15,3,3,rose);break;
  case 'plate':
   R(4,2,16,20,metal);R(5,3,13,18,steel);R(6,4,11,13,silver);
   R(7,6,10,4,dk);R(8,7,8,2,teal);
   for(let v of [8,11,14])R(v,5,1,5,metal);
   R(13,13,4,2,gold);for(let y of [6,16])R(2,y,4,3,metal);break;
  case 'acorn':
   P(brass[1],5,9,18,8,18,15,12,21,6,17);E(12,13,5,5,gold);R(8,12,2,4,lemon);
   E(12,8,8,4,red);R(5,7,14,3,fire);L(12,6,14,2,brass[1],2);
   P(teal,14,5,15,2,21,2,19,5);shine(12,11);break;
  case 'rush':
   can(ice,sky,blue);R(9,2,5,4,metal);R(12,2,6,2,rose);
   R(7,9,10,6,sea);for(let x of [8,12])S(white,x,10,x+3,12,x,14);break;
  case 'lure':
   P(red,3,3,11,8,20,3,20,13,12,21,4,14);P(white,4,5,11,10,19,5,18,14,12,20,5,14);
   for(let j of [-1,1]){L(12+j*3,13,12+j*5,10,rose,2);R(11+j*4,13,3,1,plum)}
   R(11,16,3,2,dk);shine(12,9,gold);break;
  case 'scale':
   for(let i=0;i<8;i++)R(10+Math.round(8*cos(i*TAU/8)),10+Math.round(8*sin(i*TAU/8)),4,4,steel);
   disc(8,ice,blue,metal);E(12,12,6,6,plum);boltShape(white,sky,blue);break;
  case 'vial':
   E(12,15,7,6,sea);E(12,14,6,6,ice);R(9,4,7,7,ice);R(8,4,9,2,white);R(10,2,5,3,fire);
   E(12,15,5,4,teal);R(8,13,9,3,mint);E(13,10,1,1,teal);shine(9,13);break;
  case 'tongs':
   for(let j of [-1,1]){
    S(silver,12+j*2,3,12+j*6,6,12+j*5,9,12-j*4,19);
    L(11+j*5,6,11-j*4,18,steel,2);L(11-j*2,14,11-j*5,20,rose,3)
   }
   bolt(R,E,12,11);shine(12,5,gold);break;
  case 'cannon':
   L(5,13,17,4,plum,5);L(5,12,17,3,lilac,4);L(5,12,17,3,white,2);
   L(14,3,19,9,violet,3);L(15,3,20,8,ice);R(4,16,17,3,steel);
   wheel(7,18);wheel(17,18);shine(9,9);break;
  case 'crowd':
   L(8,12,10,20,metal,4);R(4,8,6,7,red);P(rose,7,9,17,3,17,19,7,14);
   E(17,11,4,8,pink);E(18,11,3,6,plum);E(17,11,2,2,lemon);R(3,9,5,2,white);
   R(10,17,3,3,steel);L(11,9,13,5,pink);break;
  case 'runner':
   disc(10,mint,teal,sea);E(12,12,7,7,dk);
   for(let j=0;j<6;j++)L(12,12,12+Math.round(cos(j*1.047)*7),12+Math.round(sin(j*1.047)*7),sky);
   bolt(R,E,12,12);R(3,6,6,1,lemon);R(2,9,6,1,lemon);R(2,12,4,1,lemon);break;
  case 'snow':
   for(let j of [-1,1])for(let v of [-1,1]){L(12,12,12+j*7,12+v*7,sky,2);R(11+j*7,11+v*7,3,3,white)}
   gem(12,12,white,sky,blue,sea);R(11,2,3,6,ice);R(11,16,3,6,ice);
   S(white,4,12,12,8,19,12);shine(12,12);break;
  case 'mist':
   for(let [x,y,r] of [[6,11,4],[12,8,6],[18,12,4],[12,15,5]]){E(x,y,r,r,sea);E(x,y-1,r-1,r-1,teal)}
   E(12,11,6,5,mint);R(9,13,7,5,mint);R(8,10,3,3,plum);R(14,10,3,3,plum);
   for(let v of [10,13])R(v,16,1,3,sea);shine(7,7);E(5,20,1,1,teal);break;
  case 'clock':
   disc(10,silver,steel,metal);E(12,12,8,8,dk);
   for(let j=0;j<9;j++){const a=2.6+j*.5;R(11+Math.round(cos(a)*7),11+Math.round(sin(a)*7),2,2,j>5?rose:mint)}
   L(11,12,16,6,red,2);L(12,12,17,6,rose);bolt(R,E,12,12);R(9,16,6,1,ice);break;
  case 'patch':
   for(let j of [-1,1]){L(3,10-7*j,16,10+6*j,brass[1],5);L(4,11-7*j,17,11+6*j,peach,3)}
   R(8,8,9,9,white);R(11,9,3,7,rose);R(9,11,7,3,rose);break;
  case 'tide':
   P(blue,2,18,7,14,10,7,16,4,20,6,22,11,17,9,16,13,21,17,21,20,2,20);
   P(sky,3,18,8,14,11,7,17,5,20,9,16,8,14,13,18,18);
   S(white,4,17,8,13,11,7,16,5,19,6,21,9);S(ice,15,15,18,17,21,17);E(5,8,2,2,ice);break;
  case 'locker':
   for(let x of [3,10]){R(x,x-1,11,13,plum);R(x+1,x,9,11,violet);R(x+2,x+1,6,2,lilac);
    R(x+4,x+4,3,6,pink);R(x+3,x+6,5,2,pink)}
   shine(16,16);break;
  case 'gyro':
   disc(8,lemon,gold,brass[1]);E(12,12,6,6,dk);gem(12,12,4,white,sky,sea);
   L(2,15,20,7,blue,2);L(3,15,20,8,ice);R(11,2,2,4,gold);R(11,19,2,3,gold);shine(4,15);break;
  case 'tower':
   P(steel,5,20,9,8,15,8,19,20);R(4,18,16,3,metal);R(9,12,6,4,plum);R(10,12,2,4,sky);
   disc(6,ice,violet,plum,12,7);S(white,13,3,10,7,14,7,11,12);shine(5,7);shine(19,6);break;
  case 'flask':
   E(12,15,8,6,blue);R(9,4,7,10,ice);R(8,3,9,3,steel);
   P(sky,11,8,12,17,8,19,5,16,8,12);P(rose,13,8,15,12,19,14,18,19,12,19);
   S(lemon,13,10,11,14,14,15,10,20);shine(8,15);break;
  case 'transmit':case 'amplify':case 'battery':{
   const hue=key==='transmit'?ice:key==='amplify'?pink:mint;
   R(4,5,16,15,plum);R(5,5,14,13,violet);R(6,7,12,10,dk);
   for(let x of [6,10,14])R(x,19,3,3,steel);
   if(key==='transmit'){
    L(9,5,6,2,sky,2);L(14,5,18,2,sky,2);
    for(let j=0;j<3;j++)R(8+j*3,13-j*2,2,2+j*2,hue)
   }else if(key==='amplify'){
    E(12,12,4,4,hue);E(12,12,3,3,red);R(11,10,2,4,white);R(10,11,4,2,white);R(7,3,9,2,rose)
   }else{
    R(8,2,8,3,teal);for(let i=0;i<3;i++)R(8,8+i*3,8,2,hue)
   }
   R(6,5,7,1,hue);shine(18,6);break
  }
  case 'meteor':
   for(const [x,y] of [[5,13],[12,18],[18,9]]){
    P(rose,x-3,y,x+3,y-7,x+2,y);L(x,y,x+3,y-5,gold);
    disc(3,peach,fire,red,x,y);R(x-1,y-1,2,2,lemon)
   }break;
  case 'shelling':
   R(3,7,18,14,red);R(3,8,18,5,rose);R(9,3,7,4,steel);R(10,4,5,3,dk);
   R(4,15,16,4,fire);R(10,11,4,5,dk);R(11,12,2,3,gold);R(5,9,5,1,pink);break;
  case 'carrot':
   P(red,6,18,8,6,12,4,16,6,18,18);R(9,7,6,9,rose);R(10,7,2,7,white);R(4,17,16,4,steel);
   for(let j of [-1,1]){L(12+j*7,8,12+j*9,6,peach,2);L(12+j*7,11,12+j*9,12,peach,2)}
   shine(12,4,lemon);break;
  case 'press':
   R(4,2,16,4,steel);R(6,6,3,14,metal);R(16,6,3,14,metal);R(3,19,18,3,red);
   R(10,6,5,3,rose);R(5,9,15,3,gold);R(5,9,15,1,lemon);
   R(5,16,15,3,gold);shine(12,14);shine(4,12,fire);shine(19,14,fire);break;
  case 'abyss':
   disc(10,rose,red,plum);E(12,12,8,7,dk);
   for(let x of [6,10,14]){P(white,x,7,x+4,7,x+2,12);P(peach,x,17,x+4,17,x+2,14)}
   S(pink,9,4,14,4,18,6);shine(12,12,red);break;
  case 'ember':
   for(let i=0;i<8;i++){let a=i*TAU/8;L(11+Math.round(cos(a)*6),11+Math.round(sin(a)*6),11+Math.round(cos(a)*10),11+Math.round(sin(a)*10),rose,2)}
   disc(8,gold,fire,red);E(12,12,5,5,gold);E(12,12,3,3,lemon);shine(11,11);break;
  case 'pollen':
   for(let [x,y] of [[12,6],[6,11],[18,11],[8,17],[16,17]])disc(4,lemon,gold,fire,x,y);
   E(12,12,4,4,red);E(12,12,3,3,gold);shine(12,11);shine(3,5,lemon);shine(21,18);break;
  case 'salvo':
   for(let j=-2;j<3;j++){let x=11+j*4,y=2+Math.abs(j)*3;R(x-1,y+2,4,18-y,brass[1]);R(x-1,y+2,2,16-y,gold);R(x-1,y,4,4,rose);R(x,y,2,1,lemon)}
   R(4,16,17,5,red);R(5,17,15,1,gold);shine(12,18);break;
  case 'phoenix':
   for(let j of [-1,1]){
    const x=n=>12+j*n;
    P(rose,x(1),14,x(10),4,x(9),14,x(6),17,x(2),17);
    P(fire,x(2),13,x(9),8,x(7),15,x(3),16);L(x(7),12,x(3),15,lemon)
   }
   P(gold,12,22,8,13,12,5,17,7,13,9,15,15);R(12,6,2,2,dk);shine(12,14);break;
  case 'crown':
   P(brass[1],2,6,8,11,12,3,16,11,22,6,19,20,5,20);
   P(gold,3,7,8,13,12,5,16,13,21,7,18,17,5,17);
   for(const x of [3,12,21])E(x,x===12?4:6,1,2,lemon);
   gem(12,13,3,pink,rose,red);R(6,18,13,1,white);shine(6,13);break;
  case 'mirrorbot':
   R(3,6,18,13,metal);R(4,5,16,12,silver);R(5,7,14,8,dk);
   for(let x of [7,14]){R(x,9,3,4,ice);R(x,9,3,1,white);R(x,19,3,3,sky)}
   R(11,2,2,5,metal);R(10,2,4,2,rose);R(2,9,2,6,gold);R(20,9,2,6,gold);break;
  case 'comet':
   P(red,2,14,9,14,5,8,11,9,11,2,18,9,21,17,8,18);L(6,12,15,15,gold,2);
   R(10,11,8,5,lilac);R(11,10,5,4,ice);R(7,15,14,2,blue);wheel(10,19);wheel(18,19);shine(18,6);break;
  case 'mantle':
   P(plum,2,19,6,6,11,3,18,6,22,20,15,17,12,22,8,17);
   P(violet,4,17,8,6,14,5,19,17,12,14,11,18,8,14);E(12,8,6,5,dk);
   E(12,8,3,3,gold);E(13,7,2,2,dk);S(lilac,4,16,6,8,10,4);shine(16,15);break;
  case 'medal':
   P(blue,3,2,9,2,14,11,9,15);P(rose,21,2,15,2,9,11,14,15);
   L(4,3,9,11,white);L(19,3,14,11,white);disc(7,lemon,gold,brass[1],12,15);star(12,15,fire);break;
  case 'heartcore':
   for(let j=0;j<6;j++){let a=j*TAU/6;R(10+Math.round(cos(a)*9),10+Math.round(sin(a)*9),4,4,gold)}
   disc(9,ice,steel,metal);E(12,12,7,7,dk);heart(12,10,3,pink,rose,red);shine(12,11,lemon);break;
  default:throw Error('Missing item sprite: '+key)
 }
}));
