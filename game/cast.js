// Pew Paws cast • face and body artwork share a native 1px grid. The same
// head layer is used on the HUD and on the full-size actor. Light comes from
// upper left, with plum shadows and small warm reflected highlights.
const furColors={
 coal:'#261531',shadow:'#3c2649',fur:'#513757',glint:'#826180',
 pink:'#ff8998',light:'#ffb0af',cream:'#fff8e4',shade:'#e9b9b7',toe:'#bd838f',
 violet:'#8d37b4',iris:'#ba55dc',edge:'#e38cf4',grape:'#4c1c71',
 navy:'#212047',blue:'#353264',periwinkle:'#575092',lime:'#bdfa41',lemon:'#fff492'
};
function castHead(h,blink=false,ear=0){
 if(h===3)return pixels(39,32,dredgerIcon);
 return pixels(48,36,(R,E,L,P,S)=>{
  const {coal,shadow,fur,glint,pink,light,cream,shade,toe,violet,iris,edge,grape,navy,blue,periwinkle,lime,lemon}=furColors;
  function eye(x,y,main,deep,wide=false){
   if(blink){
    S(deep,x-2,y,x-1,y+1,x+1,y+1,x+2,y);R(x-1,y+2,3,1,main);return
   }
   // Tapered oval, with the same one-pixel key light on every face.
   R(x-1,y-3,3,7,deep);R(x-2,y-2,5,5,deep);
   if(wide){E(x,y,3,3,deep);E(x,y,2,2,main)}
   else R(x-1,y-2,3,5,main);
   R(x-1,y-2,1,2,'#fffce9');R(x,y-2,1,1,'#fffce9')
  }
  function cheeks(x,y){R(x-2,y,5,2,pink);R(x-1,y-1,3,1,light);R(x-1,y+2,3,1,pink)}
  function smile(x,y,col){
   S(col,x-3,y,x-2,y+1,x-1,y+1,x,y,x+1,y+1,x+2,y+1,x+3,y);
   R(x,y-1,1,1,col)
  }
  if(h===0){
   // Luna • pointed ears outside the hood, a crescent on the dark forehead.
   for(let j of [-1,1]){
    const x=n=>24+j*n;
    P(coal,x(5),10,x(10),4,x(14),2,x(15),3,x(16),14,x(13),19);
    P(shadow,x(8),10,x(12),5,x(14),4,x(15),13,x(11),15);
    P('#bc5f8b',x(9),11,x(13),6,x(14),7,x(14),14,x(12),16);
    P(light,x(10),11,x(13),8,x(14),12,x(12),14);
    S(fur,x(6),9,x(12),4,x(14),4)
   }
   P(grape,5,23,8,16,14,10,22,6,27,6,33,10,40,17,42,22,42,26,38,30,32,31,28,34,18,34,13,31,8,30,5,27);
   P(violet,6,22,9,16,16,10,22,6,27,6,35,12,40,19,41,24,37,27,29,27,18,30,9,29,6,26);
   P(iris,6,23,11,15,17,10,23,7,28,8,34,13,25,10,20,13,9,24,9,27,7,26);
   S(edge,7,22,9,18,15,12,21,8,24,7,27,7);R(14,12,3,1,'#ffc7fc');
   P(coal,9,24,11,20,20,13,25,10,28,11,36,17,40,23,39,27,35,29,29,30,24,32,18,30,12,29,9,27);
   P(shadow,11,24,16,19,25,13,28,13,36,20,38,24,37,27,30,28,26,30,20,29,14,28);
   S('#612874',8,24,10,20,15,16,24,10,27,10,35,16,40,22);
   S(iris,10,29,15,30,21,33,27,33,31,31);
   E(26,16,3,3,'#ffb928');E(26,15,3,3,gold);E(27,14,2,2,shadow);
   R(23,15,1,2,lemon);R(28,17,1,1,lemon);R(29,13,1,1,lemon);
   eye(19,23,'#ffd440','#72432e');eye(33,23,'#ffd440','#72432e');
   for(let j of [-1,1]){
    S(cream,26+j*11,24,26+j*14,23);S('#e6bfdc',26+j*10,26,26+j*14,27)
   }
   R(25,25,3,1,light);smile(26,26,cream)
  }
  if(h===1){
   // Neon • two long, rounded flight ears, with stripes on the top ear only.
   const u=ear;
   P(navy,32,15,23,7+u,15,3+u,9,2+u,6,4+u,6,8+u,9,11+u,19,12+u,25,17);
   P(blue,30,14,21,7+u,14,4+u,9,3+u,7,5+u,7,7+u,11,9+u,20,10+u);
   S(periwinkle,8,6+u,10,4+u,14,4+u,21,7+u);
   for(let x of [14,20]){
    const y=x===14?4+u:6+u;
    P(lime,x,y,x+2,y+1,x,y+4,x-1,y+6,x-3,y+5,x-2,y+2);
    L(x,y,x+1,y+1,lemon)
   }
   P(navy,27,14,21,12,15,11-u,9,12-u,3,16-u,1,20-u,2,23-u,6,24-u,13,20-u,23,19);
   P(blue,24,14,16,12-u,10,13-u,4,17-u,3,20-u,6,22-u,14,18-u,21,17);
   S(periwinkle,3,19-u,6,16-u,12,13-u,17,13-u);
   P(navy,15,24,18,17,23,13,29,11,34,11,39,13,44,19,45,25,42,30,36,33,24,33,18,30,15,27);
   P(blue,16,24,20,17,25,13,31,12,35,12,40,15,44,21,44,26,36,29,22,30,17,27);
   P('#403d75',17,21,20,17,27,13,32,12,37,14,29,14,25,16,21,22,19,26,17,25);
   S(periwinkle,17,22,20,17,25,14,30,12,33,12);R(23,15,3,1,'#8870ac');
   P(shade,17,25,24,26,32,24,36,26,44,25,43,29,37,32,25,32,20,30);
   P(cream,17,25,24,26,30,23,34,23,39,26,44,25,42,28,37,31,26,31,20,29);
   eye(26,22,lime,'#436039');eye(39,22,lime,'#436039');
   cheeks(21,27);cheeks(42,27);
   R(31,24,3,2,pink);R(31,24,2,1,light);smile(32,27,coal)
  }
  if(h===2){
   // Yokozuna • fan-shaped chonmage with a gold tie and rounded cheek fur.
   P(coal,17,10,14,6,16,3,21,1,27,1,32,3,34,6,30,11);
   for(let j=-2;j<=2;j++){
    const x=24+j*4,y=2+Math.abs(j);
    L(x,y,23+j*2,8,fur,3);L(x,y,22+j*2,8,shadow);R(x,y,2,1,glint)
   }
   R(19,8,11,4,brass[1]);R(20,8,9,2,gold);R(21,8,3,1,lemon);
   for(let x of [11,37]){
    E(x,14,5,5,coal);E(x,13,4,4,fur);E(x,14,3,3,shadow);R(x-2,10,3,1,glint)
   }
   P(toe,6,25,8,18,14,12,22,9,27,9,35,12,40,18,42,25,41,29,36,32,30,34,18,34,10,31,7,28);
   E(24,22,17,11,shade);
   P(cream,7,25,9,18,15,12,22,10,28,10,35,13,40,20,41,26,39,29,32,31,18,32,12,30,8,28);
   E(24,19,13,8,'#fffaf0');
   for(let j of [-1,1]){
    const x=26+j*8;
    E(x,21,5,4,fur);E(x,20,5,4,shadow);E(x+j*2,22,3,3,shadow);
    eye(x-j,20,'#301b36',coal,true);
    if(!blink){R(x-j-1,18,2,2,'#fff9ee');R(x-j+1,22,1,1,glint)}
    cheeks(x+j*4,26)
   }
   R(25,22,3,1,coal);R(26,23,1,1,coal);smile(26,25,coal);
   S('#ffdcd4',14,29,20,31,28,31)
  }
  if(h===4){
   const honey='#ffb873',tan='#e8884b',red='#a34a42',lightTan='#ffda90';
   E(24,22,17,12,red);E(24,21,17,12,tan);E(24,21,16,11,honey);
   for(let j of [-1,1]){
    let x=n=>24+j*n;
    P(red,x(11),13,x(15),9,x(20),11,x(22),16,x(21),20,x(18),21,x(15),17);
    P(tan,x(12),12,x(16),10,x(20),12,x(21),17,x(19),19,x(16),15);
    S(lightTan,x(14),12,x(17),12,x(20),15);
    S(red,x(9),13,x(6),16,x(5),19)
   }
   P(shade,8,24,17,23,24,18,29,18,36,23,41,24,38,30,31,34,18,33,12,30);
   P(cream,9,24,16,23,24,19,28,19,35,24,40,24,37,29,31,32,18,32,12,29);
   if(!blink){for(let x of [18,34]){E(x,21,2,2,coal);R(x-1,21,1,1,ivory)}}
   L(13,17,20,20,coal,2);L(32,20,38,17,coal,2);
   S(tan,20,15,24,17,25,19);S(tan,30,15,28,17,28,19);
   E(26,28,10,6,toe);E(26,27,10,6,cream);
   E(26,23,4,2,coal);R(24,22,3,1,glint);
   S(coal,20,30,21,28,23,27,26,28,29,27,32,29,32,30);
   R(26,25,1,3,coal);R(19,25,1,1,toe);R(33,25,1,1,toe);
   for(let x of [22,30]){P(coal,x-2,28,x,25,x+1,28);R(x-1,27,2,1,ivory)}
   // The navy peaked cap is worn at a slant.
   P(navy,9,12,11,7,21,3,31,1,36,3,39,7,38,10,34,13,18,14);
   P(blue,10,11,13,7,22,4,32,2,36,4,38,8,30,7,20,9);
   S('#625a9a',13,8,20,5,29,3,33,3);
   P(coal,14,12,32,9,38,11,36,14,29,15,21,15);
   S(gold,13,12,19,10,27,9,34,9,37,11);S(lemon,19,10,26,9);
   L(24,11,27,14,periwinkle,2);L(25,11,28,14,ivory);
   E(29,7,2,1,gold);R(26,5,1,2,gold);R(28,4,2,2,lemon);R(31,5,1,2,gold);E(14,12,1,1,gold)
  }
 })
}
const faceSprites=heroes.map((_,h)=>castHead(h));
const blinkFaces=heroes.map((_,h)=>h===3?faceSprites[h]:castHead(h,true));
const flyingEars=[castHead(1,false,-1),faceSprites[1],castHead(1,false,1)];

// The floor is row 56 and the aiming pivot is (32,44). Offset the upper
// body during a gait, keeping the support foot in contact with the ground.
function castFrame(h,pose,holding){
 const move=pose<8,t=pose*TAU/8,step=move?sin(t):0;
 const lift=move?Math.round(Math.abs(step)*(h===2?1:2)):pose===9?1:0;
 const swing=Math.round(step*3),y=43-lift,idle=pose===9?1:0;
 const {coal,shadow,fur,glint,pink,light,cream,shade,toe,violet,iris,edge,grape,navy,blue,periwinkle,lime,lemon}=furColors;
 const base=pixels(64,64,(R,E,L,P,S)=>{
  if(h===0){
   // A curved cat tail is separate from the tapering satin cape.
   const a=44+Math.round(step*2)+idle;
   S(ink,23,49,16,50,10,51,6,48,5,a-4,7,a-7,11,a-8,14,a-6,14,a-2,11,a-1);
   L(19,48,9,49,shadow,3);L(9,49,5,a+1,shadow,3);L(5,a+1,6,a-5,shadow,3);
   S(fur,7,a+3,7,a-4,9,a-6,12,a-6,13,a-4,12,a-2,10,a-2);
   S(glint,6,a-3,7,a-6,11,a-7,13,a-5);
   P(grape,29,y-10,21,y-8,16,y-2,13,y+3+swing,9,y+5+swing,13,y+8+swing,24,y+6,30,y+8,42,y+6,39,y-7);
   P(violet,26,y-9,19,y-6,14,y+4+swing,11,y+5+swing,17,y+5+swing,25,y);
   S(iris,23,y-7,18,y-3,15,y+3+swing,12,y+5+swing);
   S(edge,20,y-4,17,y+1+swing,15,y+3+swing);
   S('#9e3db8',14,y+7+swing,21,y+5,28,y+7)
  }
  if(h===1){
   E(19,y+1,5,5,toe);E(18,y,5,4,shade);E(18,y-1,4,4,cream);
   R(15,y-3,2,2,'#fff')
  }
  if(h===4){
   E(18,y+2,5,4,'#9b4d45');E(17,y+1,5,3,'#e58b54');
   S('#ffcf8e',13,y+1,15,y-1,18,y-1)
  }
  // Paws, sneakers, sumo stance and bulldog toes.
  for(let j of [-1,1]){
   const x=32+j*[6,10,12,0,9][h]+swing*j;
   const heel=54-Math.round(Math.max(0,step*j)*(h===1?6:4));
   if(h===0){
    E(x,heel-3,4,5,coal);E(x+1,heel,4,2,coal);
    R(x-2,heel-2,6,3,fur);R(x-1,heel-2,3,1,glint)
   }
   if(h===1){
    const knee=x+3+Math.round(j*step*2);
    L(29+j*4,y+2,knee-3,heel-7,navy,7);L(knee-3,heel-7,x-3,heel-4,navy,6);
    L(30+j*5,y+2,knee-2,heel-6,blue,4);L(knee-2,heel-6,x-2,heel-4,blue,4);
    if(j<0)L(26,y+3,x-3,heel-4,lime,2);else R(knee,heel-6,2,4,lime);
    P(navy,x-5,heel+2,x-5,heel-2,x-2,heel-5,x+2,heel-5,x+6,heel-2,x+6,heel+2);
    R(x-4,heel,10,2,cream);R(x-4,heel-2,9,2,'#75a737');
    P(lime,x-4,heel-1,x-2,heel-4,x+2,heel-4,x+5,heel-1);
    R(x-2,heel-3,4,1,lemon)
   }
   if(h===2){
    E(x,heel-7,6,6,toe);E(x,heel-8,6,5,cream);E(x,heel-3,6,5,coal);
    E(x,heel-4,5,3,shadow);E(x,heel,6,3,coal);
    for(let a of [-4,0,4]){E(x+a,heel+1,1,1,pink);R(x+a,heel,1,1,light)}
   }
   if(h===4){
    E(x,heel-5,5,6,'#aa5144');E(x,heel-6,4,5,'#ec9956');
    E(x+1,heel,5,3,toe);E(x+1,heel-1,5,3,cream);R(x-2,heel+1,8,1,cream);
    R(x,heel,1,2,shade);R(x+3,heel,1,2,shade)
   }
  }
  // Explicit costumes. Dark outlines keep the visible layers apart.
  if(h===0){
   E(32,y-1,10,9,coal);E(32,y-2,9,8,grape);R(25,y-1,15,6,'#642583');
   R(24,y+2,17,2,coal);R(31,y+1,5,3,fur);R(32,y+2,3,1,grape);
   S(iris,24,y-3,26,y+4,29,y+6);R(30,y+5,6,1,violet)
  }else if(h===1){
   E(31,y-2,10,9,navy);E(31,y-3,9,8,blue);
   R(33,y-6,2,11,lime);R(34,y-6,1,10,'#85b134');
   L(24,y+1,28,y-1,periwinkle,2);R(24,y+4,15,2,navy);
   R(26,y+4,4,1,lime);R(37,y+4,2,1,lime)
  }else if(h===2){
   E(32,y-6,17,15,coal);E(32,y-6,16,14,shadow);E(33,y-3,15,12,toe);
   E(33,y-4,15,11,shade);E(34,y-5,14,10,cream);S('#e9bcaa',33,y-1,34,y,36,y);
   P(navy,16,y+1,23,y+3,42,y+3,48,y+1,48,y+6,39,y+9,35,y+13,29,y+13,25,y+9,16,y+6);
   R(20,y+5,24,2,blue);R(29,y+8,8,4,blue);
   S('#79424c',15,y-1,19,y-1,25,y+1,39,y+1,45,y-1,49,y-1);
   R(17,y+3,30,4,'#a96055');
   for(let j=0;j<8;j++){
    const x=16+j*4,v=y+(j===0||j===7?0:j===1||j===6?1:2);
    L(x+1,v,x+4,v+3,'#854b48',2);L(x,v,x+3,v+3,'#db9e79',2);
    L(x,v,x+2,v+2,'#ffe2aa',2);R(x,v,2,1,cream)
   }
   for(let j of [-1,0,1]){
    let x=32+j*6,v=y+6;
    S(toe,x,v,x+1,v+1,x,v+3,x+2,v+5);
    L(x-1,v,x,v+1,cream,2);L(x,v+2,x-1,v+3,cream,2);R(x,v+4,2,1,cream)
   }
  }else{
   E(31,y,13,10,navy);E(31,y-1,12,9,blue);
   P(navy,21,y-6,30,y-2,34,y+2,41,y-4,40,y+5,34,y+8,24,y+7);
   S(gold,21,y-5,27,y-4,26,y-2,32,y+1,40,y-4);
   S(periwinkle,21,y+4,31,y+6,41,y+5);
   for(let x of [28,36]){E(x,y+3,1,1,gold);R(x,y+2,1,1,lemon)}
   E(39,y-1,2,2,brass[1]);R(38,y-2,3,3,gold);R(39,y-2,1,2,lemon)
  }
 });
 const c=base.getContext('2d');
 c.imageSmoothingEnabled=false;
 const head=pose===10?blinkFaces[h]:h===1?flyingEars[move?Math.round(sin(t-.8))+1:1+idle]:faceSprites[h];
 const headY=[5,5,0,0,5][h]-Math.min(lift,h===2?0:2);
 c.drawImage(head,h===1?3:8,headY);
 if(h===0||h===1){
  const collar=h===0?grape:navy,border=h===0?iris:lime;
  box(c,24,y-5,17,3,coal);box(c,25,y-5,15,2,collar);box(c,26,y-5,13,1,border);
  if(h===0){box(c,31,y-6,7,5,ink);box(c,32,y-5,5,3,gold);box(c,33,y-4,3,1,grape)}
 }
 if(!holding){
  const arms=pixels(64,64,(R,E,L,P,S)=>{
   for(let j of [-1,1]){
    const x=32+j*[10,10,15,0,12][h]+(j===-1?1:0)+Math.round(swing*j*.7);
    let v=y+Math.round(swing*j*.68);
    if(h===2){
     const front=j<0;
     v-=front?8:3;
     E(x,v,7,7,coal);E(x,v-1,6,6,shadow);
     if(front){
      E(x,v,5,5,coal);E(x,v+2,3,2,pink);
      for(let i of [-1,0,1]){E(x+i*3,v-3+Math.abs(i),1,1,pink);R(x+i*3,v-4+Math.abs(i),1,1,light)}
      E(x+5,v,1,1,pink);R(x-1,v,2,1,light)
     }else S(fur,x-2,v-5,x+1,v-5,x+4,v-2)
     continue
    }
    const sleeve=[grape,blue,null,null,blue][h];
    E(x,v-2,5,5,h===0?coal:navy);E(x,v-3,4,4,sleeve);
    S(h===0?iris:h===1?lime:gold,x-3,v-4,x-3,v-2,x-1,v);
    if(h===4)S(gold,x-1,v-6,x-1,v-4,x+1,v-2);
    const px=x+2;
    E(px,v+2,4,4,coal);E(px,v+2,3,3,h===0?shadow:shade);E(px,v+1,3,3,h===0?fur:cream);
    R(px-2,v,2,1,h===0?glint:'#fff')
   }
  });
  c.drawImage(arms,0,0)
 }
 return base
}
const castCache=new Map();
function castPose(h,pose,holding){
 const key=(h*11+pose)*2+Number(holding);
 if(!castCache.has(key))castCache.set(key,castFrame(h,pose,holding));
 return castCache.get(key)
}
function drawActor(c,p,t,holding=false){
 const moving=p.motion>.1,phase=moving?Math.floor(mod(p.walk,TAU)*8/TAU):mod(Math.floor(t*5),8);
 if(p.h===3){
  pic(c,dredger[Number(moving)][phase],-3,-4,1.25);return
 }
 const pose=moving?phase:mod(t+p.id,4.3)>4.16?10:8+Number(sin(t*3)>0);
 pic(c,castPose(p.h,pose,holding),0,-15,1.25)
}
