// Pew Paws cast • face and body artwork share a native 1px grid. The same
// head layer is used on the HUD and on the full-size actor. Light comes from
// upper left, with plum shadows and small warm reflected highlights.
const furColors={
 coal:'#261531',shadow:'#3c2649',fur:'#513757',glint:'#826180',
 pink:'#ff8998',light:'#ffb0af',cream:'#fff8e4',shade:'#e9b9b7',toe:'#bd838f',
 violet:'#8d37b4',iris:'#ba55dc',edge:'#e38cf4',grape:'#4c1c71',
 navy:'#212047',blue:'#353264',periwinkle:'#575092',lime:'#bdfa41',lemon:'#fff492'
};
// Hand-placed pixels from the three selected designs, at one common pitch.
// Neon 04: the long ears counterbalance his low, forward stance.
function sprinterHead(blink,bend){
 return pixels(49,39,(R,E,L,P,S)=>{
  const edge='#251537',mid='#403764',low='#31264e',cream='#fff5f8',green='#cbf532';
  const u=bend;
  P(low,33,16,29,10,24,6+u,16,2+u,10,1+u,7,2+u,6,4+u,7,8+u,11,10+u,20,11+u,27,16);
  P(mid,31,15,27,10,23,7+u,16,3+u,10,2+u,7,4+u,8,7+u,12,9+u,21,10+u);
  S('#5a4b78',8,4+u,10,3+u,15,3+u);
  for(const x of [14,19]){
   const y=x===14?2+u:4+u;
   P(green,x,y,x+1,y+1,x-1,y+3,x-2,9+u,x-3,9+u,x-3,y+4)
  }
  P(low,26,15,17,12-u,10,12-u,4,14-u,2,17-u,1,20-u,3,23-u,8,24-u,18,20,24,19);
  P(mid,24,15,15,13-u,9,13-u,4,15-u,2,19-u,4,22-u,9,22-u,17,19,23,18);
  S('#534875',4,17-u,9,14-u,16,14-u);
  P(edge,18,26,20,19,24,15,29,13,35,13,40,15,44,19,47,27,47,31,44,34,40,36,27,36,21,34,18,31);
  P(mid,19,27,21,20,25,16,29,14,35,14,40,16,44,21,46,27,46,30,38,34,25,34,19,30);
  P(mid,20,16,24,13,29,13,31,14,24,17,21,21,19,19);
  S(low,18,21,21,19,23,19);
  S('#534675',22,21,25,17,30,15,36,15);
  P('#eddce8',19,30,24,30,31,28,37,26,44,29,46,29,45,32,40,35,27,35,22,33);
  P(cream,19,29,29,29,35,26,38,26,44,29,46,29,43,32,39,34,28,34,23,32);
  for(const x of [30,42]){
   if(blink)R(x-1,26,3,1,green);
   else{R(x-1,23,3,4,green);R(x,22,1,6,green);R(x,22,1,1,'#edf96c')}
  }
  for(const x of [27,44]){E(x,29,1,1,'#ff889f');R(x-1,29,3,2,'#ff91a9')}
  R(35,26,3,1,'#ff84a2');R(36,27,1,1,'#ff84a2');
  S(edge,33,29,34,30,35,30,36,29,37,30,38,30,39,29);R(36,28,1,1,edge)
 })
}
// Yokozuna 02: small face, wide eyes and a five-section tied topknot.
function sumoHead(blink){
 return pixels(36,32,(R,E,L,P,S)=>{
  const black='#291831',grey='#44324b',iv='#fff6f8',blush='#ff91ad';
  for(const x of [6,30]){
   E(x,14,4,4,black);E(x,13,3,3,grey);E(x,15,3,2,black)
  }
  P(black,12,10,9,7,10,4,14,2,20,1,25,3,27,6,25,9,22,11);
  for(let i=-2;i<=2;i++){
   const x=18+i*3,y=2+Math.abs(i);
   P(grey,x-1,y+1,x,y,x+1,y,x+2,y+1,18+2*i,8,17+2*i,8);
   L(x-1,y+1,x+1,y,'#5f4861')
  }
  for(const x of [-5,-2,2,5])L(18+x,3+Math.abs(x>>2),18+Math.round(x*.59),8,black);
  R(14,9,9,3,'#a9613f');R(15,9,7,2,gold);R(16,9,3,1,'#fff28b');
  P('#edddec',3,23,6,17,11,13,16,11,21,11,27,13,32,18,34,23,33,27,29,29,23,30,15,30,8,28,4,26);
  P(iv,4,23,7,17,12,13,17,12,22,12,27,14,31,18,33,24,30,27,25,29,16,29,10,28,5,25);
  for(let j of [-1,1]){
   const x=21+j*6;
   E(x,19,3,3,grey);E(x+j,20,3,2,grey);
   if(!blink){E(x,19,2,2,black);R(x,18,2,2,iv);R(x+1,19,1,1,'#eadcea')}
   else S('#1c0f29',x-2,20,x,19,x+2,20);
   E(x+j*3,24,2,1,blush);R(x+j*3-1,23,3,1,'#ffa9b6')
  }
  R(20,21,2,1,black);S(black,18,23,19,24,20,24,21,23,22,24,23,24,24,23)
 })
}
// Admiral 04: low visor, folded ears, pronounced jowls and white teeth.
function captainHead(blink){
 return pixels(42,38,(R,E,L,P,S)=>{
  const black='#281329',fur='#eba16c',fold='#a95d49',honey='#ffc383',iv='#fff3e8',cream='#ffe3d5';
  P(fold,4,23,7,14,12,10,29,10,36,14,38,21,39,29,35,34,28,36,12,35,4,32,2,27);
  P(fur,5,23,8,14,13,11,29,11,35,15,37,20,38,29,34,33,12,34,4,31,3,27);
  P(honey,4,25,9,17,16,15,23,16,26,21,20,29,5,31);
  P(fold,13,13,9,11,5,12,1,16,1,19,4,22,7,22,9,16,10,15,12,16);
  P(fur,11,13,7,12,2,16,2,19,4,21,6,21,8,15);
  P(fold,30,12,35,11,40,15,40,19,38,21,36,20,35,16,32,15);
  P(fur,32,13,35,12,39,15,39,19,37,19,36,15);
  S(fold,15,16,19,17,22,20,22,22);S(fold,21,14,23,16,25,21);
  S(fold,26,14,28,16,28,21,31,17,34,16);
  S('#b86d4d',14,16,18,17,22,21);
  if(!blink){
   P(black,15,20,20,22,19,24,17,24,16,23);
   P(black,31,22,35,20,34,23,33,24,32,24)
  }
  L(14,20,21,22,black);L(31,22,35,19,black);
  P(cream,4,28,8,25,16,25,21,22,27,21,33,24,37,27,38,30,34,34,13,34,6,32);
  P(iv,5,28,9,25,18,25,24,22,33,25,36,28,31,32,11,33,5,31);
  P(fold,12,33,13,29,18,24,23,21,29,21,36,25,38,29,38,33,36,35,13,35);
  P(iv,13,32,14,29,18,25,23,22,29,22,35,25,37,29,37,33,35,35,15,35);
  E(26,24,3,2,black);R(24,23,4,1,'#553146');R(26,26,1,3,black);
  S(black,19,35,20,31,22,29,25,28,27,28,31,29,33,32,34,35);
  for(const x of [23,30]){P(black,x-2,29,x-1,26,x,26,x+1,29);R(x-1,27,1,2,'#ffffff')}
  P(cream,20,35,22,31,24,29,29,29,32,32,33,35);
  S(black,21,30,25,29,29,29,32,30);
  const cap='#393662',deep='#231936';
  P(deep,7,11,9,7,16,3,22,1,27,1,31,2,33,5,33,8,31,11,32,14,14,14,10,12);
  P(cap,8,10,11,7,18,3,25,2,30,3,32,6,31,9,25,7,18,8,12,11);
  S('#534e85',10,8,17,4,22,3);
  P(deep,12,12,18,10,25,9,31,11,32,13,17,13);
  L(21,11,23,13,'#e7e2ff',1);L(22,11,24,13,'#ddd8ff');
  L(13,11,19,9,gold,2);R(19,9,10,1,gold);L(28,9,31,10,gold);
  E(13,11,1,1,gold);R(13,10,1,1,'#fff5a4');
  for(const [x,y] of [[20,5],[23,3],[26,5]]){R(x,y,2,1,gold);R(x,y,1,1,'#ffeb7d')}
  R(22,6,3,2,gold);R(23,5,1,1,'#ffdc56')
 })
}
function castHead(h,blink=false,ear=0){
 if(h===1)return sprinterHead(blink,ear);
 if(h===2)return sumoHead(blink);
 if(h===4)return captainHead(blink);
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
 })
}
const faceSprites=heroes.map((_,h)=>castHead(h));
const blinkFaces=heroes.map((_,h)=>h===3?faceSprites[h]:castHead(h,true));
const flyingEars=[castHead(1,false,-1),faceSprites[1],castHead(1,false,1)];

// The floor is row 56 and the aiming pivot is (32,44). Offset the upper
// body during a gait, keeping the support foot in contact with the ground.
function classicJoints(h){
 const joints={feet:[],hands:[]};
 joints.put=(part,x,y,angle=0)=>joints[part].push({x:(x-(h===2?36:32))*1.25,y:(y-(h===2?38:32))*1.25-(h===2?23:15),angle});
 return joints
}
function castFrame(h,pose,holding,form){
 if(h===2)return sumoFrame(pose,holding,form);
 if(h!==0)return trackFrame(h,pose,holding);
 const joints=classicJoints(h),state=Wardrobe.gait(h,pose),step=sin(state.phase),lift=-state.lift;
 const swing=Math.round(step*3),y=43-lift,idle=pose===Wardrobe.rest+1?1:0;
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
  for(const j of [-1,1]){
   const leg=state.leg(j),x=32+j*6+leg.dx,heel=54+leg.dy;
   joints.put('feet',x+1,heel,leg.angle);
   L(32+j*4,y+3,x,heel-3,shadow,6);
   E(x,heel-3,4,5,coal);E(x+1,heel,4,2,coal);
   R(x-2,heel-2,6,3,fur);R(x-1,heel-2,3,1,glint)
  }
  E(32,y-1,10,9,coal);E(32,y-2,9,8,grape);R(25,y-1,15,6,'#642583');
  R(24,y+2,17,2,coal);R(31,y+1,5,3,fur);R(32,y+2,3,1,grape);
  S(iris,24,y-3,26,y+4,29,y+6);R(30,y+5,6,1,violet)
 });
 const c=base.getContext('2d');
 c.drawImage(pose===Wardrobe.rest+2?blinkFaces[h]:faceSprites[h],8,5-lift);
 box(c,24,y-5,17,3,coal);box(c,25,y-5,15,2,grape);box(c,26,y-5,13,1,iris);
 box(c,31,y-6,7,5,ink);box(c,32,y-5,5,3,gold);box(c,33,y-4,3,1,grape);
 if(!holding)c.drawImage(pixels(64,64,(R,E,L,P,S)=>{
  for(const j of [-1,1]){
   const arm=state.leg(j).arm,x=32+j*10+Math.round(arm*5),v=y-Math.round(4*arm);
   joints.put('hands',x+2,v+2);
   L(32+9*j,y-4,x,v-2,coal,8);L(32+9*j,y-4,x,v-2,grape,6);
   E(x,v-2,5,5,coal);E(x,v-3,4,4,grape);
   S(iris,x-3,v-4,x-3,v-2,x-1,v);
   E(x+2,v+2,4,4,coal);E(x+2,v+2,3,3,shadow);E(x+2,v+1,3,3,fur);
   R(x,v,2,1,glint)
  }
 }),0,0);
 base.joints=joints;return base
}
function trackFrame(h,pose,holding){
 const joints=classicJoints(h),state=Wardrobe.gait(h,pose),move=state.running,t=state.phase,up=-state.lift;
 const rabbit=h===1,y=43-up,sky='#443962',deep='#271637';
 const {pink,cream,navy,blue,periwinkle,lemon}=furColors,green='#c6f136',ivory='#fff4ef';
 const frame=pixels(64,64,(R,E,L,P,S)=>{
  if(rabbit){
   E(20,y+1,4,5,deep);E(19,y+1,4,4,'#e9dce9');E(19,y,3,3,'#fff7fa');
   E(20,y-2,2,1,'#fff7fa')
  }else{
   E(18,y+2,6,6,'#95473c');E(17,y+2,5,5,'#ea9564');E(17,y+1,4,4,'#f7b575');
   E(20,y,4,4,navy)
  }
  for(let j of [1,-1]){
   const leg=state.leg(j),stride=leg.dx,heel=55+leg.dy;
   joints.put('feet',32+j*(rabbit&&!move?10:9)+stride,heel-1,leg.angle);
   if(rabbit){
    let x=32+j*(move?9:10)+stride,knee=33+j*6+Math.round(stride*.5);
    L(29+j*4,y,knee-3,heel-8,deep,7);L(knee-3,heel-8,x-3,heel-4,deep,7);
    L(30+j*4,y+1,knee-2,heel-7,sky,5);L(knee-2,heel-7,x-2,heel-4,sky,5);
    L(31+j*5,y+1,knee-2,heel-7,green,2);L(knee-2,heel-7,x-2,heel-4,green,2);
    P(deep,x-5,heel+1,x-5,heel-2,x-2,heel-5,x+2,heel-5,x+6,heel-2,x+6,heel+1);
    R(x-4,heel-1,10,2,'#fff4e8');R(x-4,heel-2,9,2,'#90aa23');
    P(green,x-4,heel-1,x-1,heel-4,x+2,heel-4,x+5,heel-1);R(x,heel-3,3,1,lemon)
   }else{
    let x=32+j*9+stride;L(32+j*8,y+3,x-1,heel-5,deep,7);L(32+j*8,y+3,x-1,heel-5,ivory,5);
    E(x-1,heel-5,5,6,'#bb634b');E(x-1,heel-5,4,5,'#f7af6a');
    P('#d89b8a',x-5,heel+1,x-5,heel-2,x+2,heel-3,x+5,heel-2,x+5,heel+1);
    R(x-4,heel-2,9,3,ivory);R(x-1,heel,1,2,'#c08f7f');R(x+2,heel,1,2,'#c08f7f')
   }
  }
  if(rabbit){
   P(deep,21,y+3,23,y-4,28,y-9,39,y-7,42,y+4,37,y+7,29,y+6);
   P(sky,22,y+2,25,y-5,30,y-7,38,y-6,40,y+3,36,y+5,29,y+5);
   S('#645782',24,y-1,27,y-5,30,y-6);
   R(35,y-5,1,9,navy);R(36,y-5,1,8,green);R(24,y+3,4,1,green);
   R(27,y-8,13,3,green)
  }else{
   P(deep,17,y+4,19,y-6,26,y-11,42,y-9,46,y-5,46,y+7,39,y+9,27,y+9);
   P('#363563',18,y+3,20,y-6,26,y-9,42,y-8,45,y-5,45,y+6,39,y+8,28,y+8);
   P(navy,25,y-5,40,y-1,44,y+1,44,y+6,40,y+7,30,y+7);
   P(cream,30,y-9,39,y-9,35,y-3);
   S(gold,19,y-8,25,y-7,24,y-5,32,y-2,35,y-2,41,y-6,44,y-5);
   S('#655c8c',19,y+1,24,y+5,28,y+6);
   for(let x of [29,36]){E(x,y+4,2,2,deep);E(x,y+4,1,1,gold);R(x,y+3,1,1,lemon)}
   L(26,y+5,26,y+7,gold);
   P(gold,39,y-7,43,y-7,43,y-4,41,y-3,39,y-4);
   R(40,y-6,2,2,'#f99d29');R(40,y-7,2,1,lemon)
  }
 });
 const c=frame.getContext('2d');
 const head=pose===Wardrobe.rest+2?blinkFaces[h]:rabbit?flyingEars[move?Math.round(sin(2*t-.8))+1:pose===Wardrobe.rest+1?2:1]:faceSprites[h];
 c.drawImage(head,rabbit?4:12,(rabbit?2:3)-up);
 if(!holding)c.drawImage(pixels(64,64,(R,E,L,P,S)=>{
  for(let j of [1,-1]){
   const arm=state.leg(j).arm,x=32+j*(rabbit?9:12)+Math.round(arm*(rabbit?5:4)),v=y-Math.round(arm*4);
   joints.put('hands',x+3,v+1);
   L(32+j*8,y-4,x,v-2,deep,8);L(32+j*8,y-4,x,v-2,rabbit?sky:blue,6);
   E(x,v-2,5,5,deep);E(x,v-2,4,4,rabbit?sky:blue);
   if(rabbit){
    S(green,x+1,v-6,x-2,v-5,x-3,v-1,x+1,v+1);
    R(x-4,v-4,1,4,green)
   }else{
    L(x-4,v-1,x-1,v-5,gold);L(x-3,v+1,x+1,v-4,gold);
    L(x-3,v-6,x+1,v-6,lemon)
   }
   E(x+3,v+1,4,4,deep);E(x+3,v+1,3,3,'#eabab2');E(x+4,v,3,3,ivory)
  }
 }),0,0);
 frame.joints=joints;return frame
}
function sumoFrame(pose,holding,form=0){
 const joints=classicJoints(2),state=Wardrobe.gait(2,pose),shift=Math.round(sin(state.phase)*2);
 const y=3+state.lift,k='#281932',m='#41314b',s='#594461',w='#fff4f5',shade='#ebdaef',p='#ff92ac';
 const base=pixels(72,76,(R,E,L,P,S)=>{
  for(const j of [-1,1]){
   const leg=state.leg(j),step=Wardrobe.foothold(form,j,state.running),x=36+j*14+leg.dx+step.x,v=66+leg.dy+step.y;
   joints.put('feet',x+j,v,leg.angle);
   E(x,v-10,6,7,k);E(x,v-10,5,6,shade);R(x-4,v-11,8,4,w);
   E(x,v-5,6,6,k);E(x,v-5,5,5,m);E(x+j,v,5,3,k);E(x+j,v-1,4,2,m);
   for(const a of [-3,0,3]){
    E(x+j+a,v+1,1,1,'#bd6279');R(x+j+a-1,v+1,2,2,p);R(x+j+a,v+1,1,1,'#ffc0c9')
   }
  }
  E(36,y+37,19,16,k);E(36,y+37,18,15,m);
  E(38,y+39,16,13,shade);E(39,y+37,15,12,w);
  S('#fffafb',33,y+30,40,y+28,47,y+31);E(47,y+40,3,3,'#fff7f6');
  if(!holding&&!state.running){
   E(52,y+34,6,7,k);E(52,y+34,5,6,m);
   S(s,50,y+30,54,y+31,56,y+34);S(k,54,y+35,52,y+36,51,y+39)
  }
  // The blue mawashi is visible under the rope, between the legs.
  P(k,16,y+47,22,y+46,50,y+46,56,y+48,55,y+54,45,y+56,41,y+59,30,y+59,26,y+56,17,y+54);
  P('#282352',17,y+49,54,y+49,54,y+53,41,y+55,40,y+58,31,y+58,27,y+55,17,y+53);
  P('#373577',17,y+48,29,y+52,48,y+52,54,y+48,54,y+51,43,y+54,26,y+54,17,y+51);
  S('#5c5092',18,y+50,24,y+52,30,y+53,45,y+53);
  // Three folded white shide. They swing independently below the belt.
  for(let j of [-1,0,1]){
   let x=38+j*8,v=y+50+(j?0:1);
   for(let i=0;i<3;i++){
    let a=x+Math.round(shift*i/3),b=v+i*3;
    P(k,a-3,b+2,a,b-1,a+3,b+1,a,b+5);
    P(w,a-2,b+2,a,b,a+2,b+1,a,b+4);
    R(a-1,b+2,2,1,shade)
   }
  }
  for(let i=0;i<8;i++){
   const x=16+i*5,v=y+42+Math.round((1-((i-3.5)/3.5)**2)*4);
   E(x+2,v+2,3,3,k);E(x+2,v+2,2,2,'#cc906a');
   P('#ffdbb8',x-1,v,x+1,v-1,x+5,v+3,x+4,v+5,x+1,v+4,x,v+2);
   L(x,v,x+2,v+2,'#fff1d5',2);S('#9c614e',x-1,v+1,x,v+3,x+2,v+5)
  }
  if(!holding&&!state.running){E(20,y+30,7,7,k);E(20,y+30,6,6,m)}
 });
 const c=base.getContext('2d');
 c.drawImage(pose===Wardrobe.rest+2?blinkFaces[2]:faceSprites[2],17+Math.round(shift*.5),y);
 if(!holding)c.drawImage(pixels(72,76,(R,E,L,P,S)=>{
  if(state.running)for(const j of [-1,1]){
   const arm=state.leg(j).arm,a=36+j*15+Math.round(arm*5),b=y+36-Math.round(arm*5);
   joints.put('hands',a,b);
   L(36+14*j,y+29,a,b,k,12);L(36+14*j,y+29,a,b,m,10);
   E(a,b,6,6,k);E(a,b,5,5,m);E(a,b-1,3,2,s)
  }
  if(state.running)return;
  const x=17+shift,v=y+28+shift;
  joints.put('hands',x,v);
   E(x+1,v+1,8,8,k);E(x,v,7,7,m);
  for(const [a,b] of [[-6,-2],[-3,-5],[1,-6],[5,-4]]){
   E(x+a,v+b,2,3,k);E(x+a,v+b,1,2,p);R(x+a-1,v+b-1,2,2,'#ffacbb')
  }
  E(x,v+2,4,3,p);E(x,v+1,3,2,'#ffa1b5');R(x-2,v,2,1,'#ffc3cf');
  S(s,x-4,v+6,x,v+7,x+4,v+6)
 }),0,0);
 base.joints=joints;return base
}
const castCache=new Map();
function castPose(h,pose,holding,form=0){
 const key=((h*(Wardrobe.runFrames+3)+pose)*2+Number(holding))*Wardrobe.formCount+form;
 if(!castCache.has(key))castCache.set(key,castFrame(h,pose,holding,form));
 return castCache.get(key)
}
const runPose=p=>Math.floor(mod(p.walk,TAU)*Wardrobe.runFrames/TAU);
function drawActor(c,p,t,holding=false,lean=0){
 if(p.h===2)return Dojo.actor(c,p,t,holding,lean);
 const form=holding&&p.h===2&&p.ws?.length?p.ws[0].g%10+1+lean*10:0;
 const moving=p.motion>.1,phase=moving?runPose(p):mod(Math.floor(t*5),8);
 if(p.h===3){
  const sprite=leviathanFrame(p.skin,moving,phase);
  pic(c,sprite,-3,-4,1.25);return sprite.joints
 }
 const pose=moving?phase:Wardrobe.rest+(mod(t+p.id,4.3)>4.16?2:Number(sin(t*3)>0));
 const standard=Wardrobe.names[p.h]?.[p.skin];
 const sprite=standard?Wardrobe.frame(p.h,p.skin,pose,holding,form):castPose(p.h,pose,holding,form);
 pic(c,sprite,0,standard?-25:p.h===2?-23:-15,1.25);
 return sprite.joints
}
