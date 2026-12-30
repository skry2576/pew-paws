// Yokozuna. All six outfits share shoulder, ear and foot anchors.
// Each frame is inked at native resolution, including eyes and sash.
const Dojo=(()=>{
 const lineInk='#21152f',night='#2d213f',fur='#3c304c',lightFur='#615073',lilac='#9986a0',snow='#fff6e7',
  ice='#fffefa',suede='#ebaeb5',cream='#f6dfd2',skinShadow='#d69498',ruby='#bd2c45',scarlet='#f44545',sun='#ffce4d',gloss='#fffeb0';
 const colors=[
  ['#81213c','#df3341','#ff7e56'],['#542565','#9a419a','#e575cc'],['#214071','#2580ae','#6be3ea'],
  ['#1e4f49','#328654','#a4e15a'],['#892858','#f05b89','#ffabc6'],['#513455','#95526a','#e69368']
 ];
 const frames=new Map(),profiles=[];
 const costumes=['Красный пояс','Чемпион','Высокий удар','Росток','Сакура','Мастер'];
 function frame(v,pose=16,armed=false,form=0){
  const key=(((v*19+pose)*2+Number(armed))*64+form);
  if(frames.has(key))return frames.get(key);
  const gait=Wardrobe.gait(2,pose),{lift,turn,lag}=gait;
  const [low,base,hi]=colors[v]||colors[0];
  const joints={hands:[],feet:[]},blink=pose===18;
  const lean=form?Math.floor((form-1)/10):0;
  const x=40+turn+(lean===2?1:lean===1?-1:0),y=26+lift+(lean===1?2:lean===4?-1:0);
  const c=pixels(80,80,(R,E,L,P,S)=>{
   function puff(x,y,r=5){
    E(x,y,r+1,r,lineInk);E(x,y-1,r,r-1,fur);R(x-3,y-3,4,1,lightFur);
    for(let z=-3;z<=3;z+=3)R(x+z,y+2,1,2,lineInk)
   }
   function petal(x,y,col=hi){
    for(const [a,b] of [[0,-3],[-3,-1],[3,-1],[-2,2],[2,2]])E(x+a,y+b,2,2,col);
    E(x,y,2,2,base);R(x,y-1,2,2,sun)
   }
   const kick=v===2&&!form&&!gait.running;
   // The weight-bearing foot is fixed while the trailing foot rolls through.
   for(let s of [-1,1]){
    const step=gait.leg(s),brace=Wardrobe.foothold(form,s,gait.running);
    const u=40+s*10+step.dx+brace.x+(kick&&s>0?11:0),v=68+step.dy+brace.y-(kick&&s>0?8:0);
    L(x+s*8,57,u, v-2,lineInk,5);
    E(u,v-5,6,7,lineInk);E(u,v-6,5,5,fur);E(u+1,v,7,4,lineInk);
    E(u+1,v-1,6,3,fur);R(u-2,v-3,5,2,lightFur);R(u-3,v-7,8,2,base);
    for(let j=0;j<3;j++)R(u+2*j,v+1,1,2,lilac);
    joints.feet.push({x:(u+1-40)*1.25,y:(v-40)*1.25-25,angle:step.angle})
   }
   const belt=55+lift;
   E(x-16,belt,4,4,lineInk);E(x-17,belt-1,3,3,fur);
   // Cotton rope, mawashi and a soft round belly. No armour.
   E(x,47+lift,19,17,lineInk);E(x,47+lift,18,16,fur);
   E(x+1,belt-7,15,13,suede);E(x+1,belt-9,14,13,snow);
   E(x+3,belt-9,10,7,ice);L(x-3,belt-5,x+1,belt-4,suede);
   P(low,x-18,belt-4,x-9,belt-2,x+12,belt-2,x+18,belt-5,x+16,belt+4,x+7,belt+5,x+5,belt+9,x-6,belt+9,x-11,belt+6,x-17,belt+3);
   P(base,x-17,belt-3,x-7,belt,x+9,belt,x+17,belt-4,x+16,belt+1,x+7,belt+4,x+4,belt+8,x-5,belt+8,x-8,belt+4,x-16,belt+2);
   S(hi,x-16,belt-2,x-9,belt,x+8,belt+1,x+16,belt-3);
   for(const q of [-12,-7,-2,3,8,13]){
    L(x+q,belt+(Math.abs(q)>9?-1:2),x+q-1,belt+5,sun);
    R(x+q-2,belt+5,3,1,gloss)
   }
   if(v===1||v===5)for(let j=-15;j<=14;j+=4){
    const dy=belt+2-Math.floor(j*j/64);E(x+j,dy,2,2,tan);L(x+j-1,dy+1,x+j+1,dy-1,gloss,2)
   }
   R(x-4,belt,9,6,low);R(x-3,belt+1,7,4,sun);R(x-1,belt,3,6,hi);
   if(v===4){
    petal(x+10,belt+1);
    P(low,x+8,belt+3,x+18,belt+4,x+21,belt+8,x+12,belt+7);
    L(x+10,belt+3,x+17,belt+5,hi)
   }
   if(v===3){
    for(let j=-1;j<=1;j++)P(hi,x+j*8-4,belt+4,x+j*8+4,belt+4,x+j*8+1,belt+11)
   }
   if(v===1){R(x-7,belt+5,15,5,low);R(x-6,belt+5,13,3,base);R(x-3,belt+5,7,4,sun);R(x-1,belt+5,3,3,ruby)}
   if(!armed){
    for(let s of [-1,1]){
     const step=gait.leg(-s),u=x+s*(v===1?20:kick?22:17)+Math.round(4*step.arm),q=47+lift+Math.round(s*step.arm*3)+(kick?-s*6:v===5?2:v===3?3:v===4?-2:0);
     E(x+s*16,42+lift,6,7,night);E(x+s*16,41+lift,5,5,fur);puff(u,q,6);
     R(u-4,q+2,9,2,v===1?sun:cream);R(u-3,q+3,6,1,v===1?tan:suede);
     for(let j=0;j<3;j++){R(u-4+3*j,q-3,2,3,lightFur);R(u-4+3*j,q-3,2,1,lilac)}
     joints.hands.push({x:(u-40)*1.25,y:(q-40)*1.25-25,angle:0})
    }
   }
   const trailing=Math.round(lag*.7),mx=x+2;
   if(v===1||v===0||v===2||v===5){
    const l=x-16;
    P(low,l,y-5,l-12,y-11+trailing,l-10,y-5+trailing,l-14,y-2+trailing,l,y-2);
    P(base,l,y-6,l-10,y-9+trailing,l-8,y-6+trailing,l-12,y-3+trailing,l,y-3);
    P(base,l,y-5,l-10,y+4-trailing,l-4,y+4-trailing,l,y-1);
    L(l-7,y-7+trailing,l,y-5,hi)
   }
   for(let s of [-1,1]){
    const u=x+15*s,q=y-10+(s>0?1:0);
    E(u,q,7,7,lineInk);E(u,q-1,6,6,fur);E(u,q,4,4,lightFur);E(u,q+1,3,3,'#c77988');
    R(u-3,q-5,4,1,lilac)
   }
   E(x,y+1,20,15,lineInk);E(x,y-2,18,15,lineInk);
   E(x,y-1,18,15,suede);E(x,y+4,19,11,suede);
   E(x,y-2,17,14,snow);E(x,y+3,19,10,snow);
   E(x+2,y-5,14,10,ice);R(x-5,y-16,7,1,snow);
   for(let s of [-1,1]){
    const u=mx+s*9;
    E(u,y+2,6,7,night);E(u+s,y+3,6,5,night);E(u,y+1,5,5,fur);
    E(u+s*2,y+3,3,2,lightFur);
    const ex=u-2*s+1;
    if(blink){L(ex-2,y+3,ex+2,y+2,lineInk,2)}
    else{
     E(ex,y+2,3,4,lineInk);E(ex+1,y+3,1,2,'#8c5171');R(ex,y+2,2,2,'#432443');R(ex-1,y,2,2,ice);
     R(ex+1,y+4,1,1,sun)
    }
    L(u+3*s,y-5,u-4*s,y-2,lineInk,2);
    if(v===5){L(u+4*s,y-6,u-4*s,y-3,lilac,3);L(u+4*s,y-6,u-4*s,y-3,'#feebd4')}
    E(u+3*s,y+8,3,1,'#fa9598');R(u+3*s-1,y+7,2,1,'#ffd3bd')
   }
   E(mx,y+8,6,4,cream);E(mx,y+7,5,4,ice);
   E(mx,y+5,3,2,lineInk);R(mx-1,y+4,3,1,lightFur);
   S(night,mx-3,y+8,mx-2,y+9,mx,y+8,mx+2,y+9,mx+4,y+8);
   if(lean===2){R(mx-2,y+9,5,2,night);R(mx-1,y+10,3,1,'#ff6491')}
   if(v===5){
    for(let s of [-1,1]){P(lilac,mx,y+9,mx+s*9,y+8,mx+s*7,y+12,mx+s*2,y+11);L(mx+s*2,y+8,mx+s*8,y+9,snow)}
    P(lilac,mx-4,y+12,mx+4,y+12,mx+2,y+18,mx-1,y+20);P(cream,mx-3,y+12,mx+3,y+12,mx+1,y+17);
   }
   if(v===1||v===5){
    const q=x-4;
    E(q,y-17,7,4,night);E(q+1,y-19,5,3,fur);R(q-2,y-21,4,1,lightFur);
    R(q-3,y-17,7,2,sun);R(q-3,y-17,4,1,gloss)
   }
   if(v===3){
    L(x,y-14,x+3+trailing,y-21,low,2);P(base,x+2,y-19,x-7,y-21,x-5,y-18,x+2,y-17);
    P(hi,x+2,y-20,x+9,y-22,x+7,y-19,x+2,y-17);L(x+3,y-19,x+7,y-21,'#d5ff87');
   }
   if(v!==3&&v!==4){
    P(low,x-16,y-11,x+15,y-12,x+17,y-7,x+1,y-6,x-17,y-7);
    P(base,x-15,y-10,x+14,y-11,x+16,y-8,x+1,y-7,x-16,y-8);
    L(x-13,y-10,x+13,y-11,hi);
    if(v===2){P(low,x+11,y-11,x+19,y-15,x+26,y-14,x+18,y-11,x+21,y-9,x+14,y-7);L(x+14,y-11,x+22,y-14,hi,2);for(let z=-1;z<2;z++)L(mx+6*z,y-11,mx-2+z*6,y-8,ivory,2)}
    else{E(mx,y-10,4,4,low);E(mx,y-10,3,3,sun);R(mx-2,y-11,5,2,gloss);R(mx-1,y-12,2,5,scarlet)}
   }else if(v===4){L(x-16,y-6,x-19,y+4,base);E(x-19,y+4,2,2,sun);petal(x-11,y-9);petal(x-17,y-6,'#ffcde0');petal(x-7,y-13)}
   else{L(x-11,y-11,x-4,y-13,cream,2);R(x-8,y-11,4,2,ice);L(x+1,y-18,x+12,y-15,low,2);L(x+5,y-17,x+11,y-15,hi,2)}
  });
  c.joints=joints;
  if(frames.size>420)frames.delete(frames.keys().next().value);
  frames.set(key,c);return c
 }
 function portrait(v){
  if(!profiles[v]){
   const p=sheet(46),d=p.getContext('2d');d.imageSmoothingEnabled=false;
   d.drawImage(frame(v,16,true),-17,0);profiles[v]=p
  }
  return profiles[v]
 }
 function actor(c,p,t,holding,lean){
  const form=holding&&p.ws.length?1+familyOf(p.ws[0].g)+10*lean:0;
  const pose=p.motion>.1?runPose(p):16+(mod(t+p.id,4.3)>4.16?2:Number(sin(t*3)>0));
  const a=frame(p.skin,pose,holding,form);pic(c,a,0,-25,1.25);return a.joints
 }
 const tan='#c48446';
 const weapons=martial.map(({key,color,depth=0},g)=>pixels(64,44,(R,E,L,P,S)=>{
  const hi=g>9?color:[scarlet,'#ff7097','#55e7d9',sun,'#ff7945','#d3a3ff','#78cffe','#77edf8','#ffd679','#9bea58'][g%10];
  const mid=g>9?['#b73633','#439532','#407bc4','#8252bc','#bf4160'][schoolOf(2,g)]:
    ['#bd2636','#cd3055','#247c88','#ae5035','#cf322d','#8050c9','#4070ae','#289cc8','#ab542b','#3b8a51'][g%10];
  const metal='#77829d',silver='#c9d9f0',deep='#4c344f';
  const hilt=(len)=>{
   R(3,19,len,7,night);R(4,20,len-2,5,mid);R(5,20,len-2,1,hi);
   for(let i=6;i<len-1;i+=4){L(i,21,i-2,24,night);R(i+1,22,1,1,ivory)}
   R(2,18,4,9,tan);R(3,19,2,6,sun);R(3,19,2,2,gloss)
  };
  const seal=(x,y,r=5)=>{
   E(x,y,r+1,r+1,night);E(x,y,r,r,tan);E(x,y-1,r-1,r-1,sun);
   P(mid,x-r+2,y,x,y-r+1,x+r-2,y,x,y+r-2);R(x-1,y-2,2,2,gloss)
  };
  if(key==='fists'||key==='claw'){
   const fire=key==='claw',low=fire?night:mid,bright=fire?'#80505a':hi;
   // Thumb and overlapping knuckles, with a wrapped wrist at (10,22).
   P(lineInk,4,17,14,16,21,11,31,12,36,15,37,26,31,31,15,30,4,27);
   E(23,21,12,9,low);E(24,19,10,7,bright);E(24,18,8,5,fire?'#a37361':'#ff744e');
   R(18,13,9,2,fire?sun:'#ffb08b');R(17,15,4,2,cream);
   for(let j=0;j<4;j++){
    const y=14+j*4,x=[30,33,34,32][j];
    E(x,y,4,3,lineInk);E(x,y,3,2,low);R(x-2,y-2,5,3,bright);R(x,y-2,3,1,fire?sun:'#ffaca1')
   }
   E(21,26,8,5,lineInk);E(21,26,7,4,low);E(22,25,5,2,bright);R(20,24,5,1,cream);
   R(4,14,12,16,night);R(5,15,10,14,ivory);R(5,25,10,4,suede);
   for(let j=0;j<3;j++)L(5,16+j*4,14,19+j*4,'#b49aaa');
   R(7,14,3,16,mid);R(8,15,1,9,sun);
   if(fire){
    for(let j=0;j<3;j++){
     const y=13+6*j;P(ruby,30,y,41,y-2,50,y+1,56,y+5,46,y+2,32,y+4);
     P(hi,33,y,43,y-1,52,y+3,35,y+2);L(34,y,46,y,gloss)
    }
   }else seal(22,19,5)
  }else if(key==='spear'){
   hilt(38);R(24,20,15,5,'#824a38');R(25,20,13,1,sun);
   P(mid,32,20,27,12,19,7,24,14,15,13,23,18,28,17);
   P(hi,32,21,26,15,17,12,25,18);P(mid,34,24,30,31,19,34,25,30,20,27,30,27);
   L(32,25,26,29,hi,2);R(31,17,4,11,sun);R(32,18,2,6,gloss);
   P(metal,33,22,38,15,59,22,38,29);
   P(hi,34,22,40,17,58,22,39,26);
   P(ice,35,21,39,16,57,22);L(38,22,51,22,mid);R(37,20,2,4,gloss)
  }else if(key==='sword'){
   hilt(19);E(20,22,4,8,night);E(20,22,3,7,sun);R(19,18,2,9,tan);
   P(mid,21,19,39,18,51,15,61,10,58,17,49,22,34,25,21,25);
   P(hi,22,20,38,19,51,16,59,12,53,19,38,23,22,24);
   P(ice,22,23,42,20,54,17,59,13,57,17,48,21,34,24,22,24);
   S(silver,27,21,35,21,44,19,52,17);L(30,22,34,19,ice);L(39,21,42,18,ice);
   R(22,19,4,7,tan);R(23,20,2,4,sun)
  }else if(key==='fan'){
   const pts=[];
   for(let j=0;j<=9;j++){
    const a=-1.27+j*2.54/9;
    pts.push([10+Math.round(21*cos(a)),22+Math.round(20*sin(a))])
   }
   for(let j=0;j<9;j++){
    const a=pts[j],b=pts[j+1];P(j%2?hi:mid,8,22,...a,...b);
    L(...a,...b,cream,2);L(9,22,...a,tan)
   }
   L(9,22,...pts[9],tan);E(22,21,4,4,ivory);E(22,21,3,3,ruby);seal(9,22,4)
  }else if(key==='guard'){
   P(night,5,9,18,4,31,10,30,26,25,34,18,39,9,33,5,24);
   P(sun,6,10,18,6,30,11,28,26,24,32,18,37,10,32,7,24);
   P(mid,9,12,18,8,27,12,26,25,22,31,18,34,12,30,9,24);
   P(hi,9,12,18,8,18,34,12,30,9,24);S(ice,10,12,16,10,18,10);
   for(let j=0;j<3;j++){E(13+j*5,16+(j%2?-3:0),2,2,ivory)}
   seal(18,23,6)
  }else if(key==='maul'||key==='axe'){
   hilt(42);
   if(key==='maul'){
    P(night,26,10,30,6,47,6,52,11,52,34,48,38,29,38,26,34);
    R(28,10,22,24,mid);R(29,11,3,22,hi);R(44,11,4,19,hi);
    for(let u of [8,30]){
     R(25,u,28,6,night);R(26,u+1,26,4,metal);R(27,u+1,24,2,silver);R(28,u+1,5,1,ice);
     for(let x of [29,46])R(x,u+2,2,2,sun)
    }
    seal(39,22,7)
   }else{
    P(mid,28,14,39,9,49,6,46,17,51,23,57,25,52,33,42,39,27,37,21,33,32,28,36,21);
    P(hi,31,14,47,7,43,16,49,25,55,26,49,32,39,35,26,34,34,29,38,22);
    P(silver,22,33,38,34,47,31,56,25,53,32,43,38,31,37);
    S(ice,22,33,31,36,42,37,51,32,56,26);L(37,13,45,9,ice,2);
    seal(39,21,5)
   }
  }else if(key==='tonfa'){
   R(7,12,7,18,tan);R(8,12,2,18,hi);
   P(lineInk,2,10,37,9,43,12,41,16,2,16);
   R(3,11,37,5,mid);R(5,11,32,2,hi);
   for(let x of [3,15,35]){R(x,10,4,7,tan);R(x,10,2,7,sun);R(x,11,3,1,ivory)}
   R(6,27,9,3,sun)
  }else{
   hilt(52);R(23,20,28,4,'#b36c32');R(24,20,27,1,sun);
   for(let x of [18,22,43,47,51]){R(x,18,3,9,mid);R(x,18,2,8,hi);R(x,19,2,1,ice)}
   seal(54,22,5)
  }
  if(depth){
   for(let j=0;j<depth;j++){const x=5+j*3;R(x,19,2,5,mid);R(x,19,2,2,hi)}
   const x=[24,22,36,38,23,23,18,39,20,52][g%10];
   for(let j=0;j<depth;j++)R(x+2*j,16-(j%2)*2,2,2,gloss)
  }
 }));
 const star=pixels(26,26,(R,E,L,P,S)=>{
  for(let j=0;j<4;j++){
   const pt=(x,y)=>[13+Math.round(x*cos(j*TAU/4)-y*sin(j*TAU/4)),13+Math.round(x*sin(j*TAU/4)+y*cos(j*TAU/4))];
   P('#889eb9',...pt(0,0),...pt(3,-11),...pt(7,-8),...pt(3,-7),...pt(5,1));
   P('#eefffd',...pt(1,-1),...pt(3,-11),...pt(5,-9))
  }
  E(13,13,6,6,night);E(13,13,5,5,sun);E(13,13,3,3,night);R(11,9,4,1,ivory)
 });
 const ninja=Array.from({length:4},(_,j)=>pixels(33,30,(R,E,L,P,S)=>{
  const v=[0,1,2,1][j];
  P(ruby,14,15,8,18,1,15+v,4,19,0,21,8,22,17,17);
  L(3,18+v,9,20,scarlet);
  E(18,19,6,5,night);L(14,20,10,23-v,fur,3);L(19,22,20+v,26,fur,3);
  E(12,6,3,3,night);E(24,6,3,3,night);
  E(18,11,9,8,night);E(18,10,8,7,fur);R(12,7,14,2,lightFur);
  R(13,10,14,5,cream);L(16,10,18,12,lineInk,2);L(24,12,26,10,lineInk,2);
  R(13,15,13,2,night);R(13,17,10,2,scarlet);L(22,19,28,17-v,fur,2);L(26,18-v,31,12-v,ice)
 }));
 const icons=weapons.map((im,g)=>{
  const out=sheet(48,42),c=out.getContext('2d');c.imageSmoothingEnabled=false;
  const f=familyOf(g),s=f===1||f===6?1:f===3||f===7?.8:f===0?.84:.89;
  c.translate(24,21);c.rotate(f===1||f===6?0:f===0?-.26:-.56);c.scale(s,s);
  const x=[21,18,32,27,29,32,18,30,21,30][f];
  c.drawImage(im,-x,-22);
  if(f===9)c.drawImage(star,0,-6,22,22);
  return out
 });

 // A long weapon stays attached to its front hand. Extra reach on a thrust
 // is drawn as a lacquered shaft between a rigid socket and a rigid point.
 function stamp(c,g,x,y,a,scale,distance=0,flip=false){
  const k=familyOf(g),im=weapons[g];
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(a);c.scale(scale,flip?-scale:scale);
  const z=Math.round(distance/scale),ext=k===2?Math.max(0,z-49):0;
  if(ext){
   c.drawImage(im,0,0,25,44,-10,-22,25,44);
   box(c,14,-4,ext+2,9,night);box(c,14,-2,ext+2,5,'#8e4c3e');
   box(c,14,-2,ext+2,2,'#e0974a');box(c,14,-2,ext+2,1,'#ffe27d');
   for(let j=23;j<ext+14;j+=21){
    box(c,j,-3,5,7,'#523349');box(c,j+1,-3,2,7,'#ffb848');box(c,j+1,-3,2,2,ivory)
   }
   c.drawImage(im,25,0,39,44,15+ext,-22,39,44)
  }else c.drawImage(im,-10,-22);
  c.restore()
 }
 function wield(c,p,w,t){
  const rig=clubPose(p,w,t),{front,back,side,dual,span}=rig;
  const k=familyOf(w.g),worn=k===0||k===4;
  const live=w.span>0?(t-w.at)/w.span:-1;
  const punch=live<0||live>1?0:smoothStep((live-.19)/.17)*(1-smoothStep((live-.44)/.36));
  const heavy=k===0&&w.n%3===0,reach=meleeRange(p,w);
  const step=k===2?10:k===0?5:k===5?4:0;
  const near=rig.cross?back:front,far=rig.cross?front:back,lead=rig.cross?-1:1;
  // Use the same shoulder anchors on every skin, including the vintage one.
  const diff=-22+gaitOffset(p)-rig.shoulder;
  rig.shoulder+=diff;near.y+=diff;far.y+=diff;
  for(const paw of span?[near,far]:[near]){
   paw.x+=Math.round(step*punch*cos(near.a));paw.y+=Math.round(step*punch*sin(near.a))
  }
  c.save();c.translate(Math.round(p.x),Math.round(p.y));c.scale(side,1);
  const render=(paw,second)=>{
   let size=[.81,1.26,1.31,1.04,.76,1.12,1.1,1.05,.89,1.1][k];
   const kick=second?0:punch;
   size+=kick*[heavy?1.38:.96,.93,.07,.72,.62,1.09,.72,.76,.55,.36][k];
   const tip=k===2?Math.max(0,reach-Math.hypot(paw.x,paw.y))*kick:0;
   if(span){
    c.save();c.translate(Math.round(paw.x),Math.round(paw.y));c.rotate(paw.a);
    box(c,-span-7,-4,span+8,9,lineInk);box(c,-span-6,-2,span+7,5,tan);box(c,-span-6,-2,span+7,1,sun);
    for(let i=4;i<span+4;i+=4)box(c,-i,-1,2,4,night);
    box(c,-span-8,-3,4,7,sun);box(c,-span-8,-3,3,2,ivory);
    c.restore()
   }
   if(!second&&kick>.12&&[1,4,5,7,8].includes(k)&&trailOn(c)){
    const sign=k===7?1:w.n%2?1:-1;
    for(let j=3;j>0;j--){
     c.save();c.globalAlpha*=fxOpacity(c)*.37*kick/j;
     stamp(c,w.g,paw.x,paw.y,paw.a-j*.155*sign,size-j*.047);c.restore()
    }
   }
   stamp(c,w.g,paw.x,paw.y,paw.a,size,tip,second&&k!==8);
   if(w.r){box(c,paw.x-2,paw.y+5,6,4,lineInk);box(c,paw.x-1,paw.y+6,4,2,tiers[rankTier(w.r)])}
  };
  sumoArm(c,p,rig,far,-lead);
  if(dual)render(far,true);
  sumoArm(c,p,rig,near,lead);render(near,false);
  for(const [paw,j] of [[far,-lead],[near,lead]]){
   if(!worn)pic(c,wrappedPaw,paw.x,paw.y,1,j<0);
   wristGear(c,p,paw.x,paw.y,j,worn,t);
   if(mutated(p,7))pic(c,anatomy[7],paw.x+4*j,paw.y+4,.43,j<0)
  }
  c.restore()
 }
 function flare(c,x,y,u,col,full){
  const n=full?8:4;
  for(let j=0;j<n;j++){
   const r=(9+(j%3)*6)*(1+u),a=TAU*j/n,q=Math.round(x+r*cos(a)),z=Math.round(y+r*sin(a));
   box(c,q-2,z-2,6,6,col);box(c,q-1,z-2,3,4,ivory)
  }
 }
 function effect(c,f,u,full){
  const g=f.g??0,k=familyOf(g),d=martial[g],a=f.r||0,dir=f.side||1;
  const col=f.c||d.color,reach=clamp(f.b||40,24,480);
  const rise=Math.min(1,u*4),alpha=Math.min(1,(1-u)*1.55);
  c.save();c.translate(Math.round(f.x),Math.round(f.y));c.rotate(a);
  c.globalAlpha*=fxOpacity(c)*(f.off?.8:1)*alpha;
  if(k===9){
   c.globalAlpha=Math.min(1,(1-u)*5)*fxOpacity(c)*(f.off?.76:1);
   // The blades turn independently of the orbit. Both shadows face their
   // own tangent, so the lower one never moves backwards.
   for(let j=0;j<2;j++){
    const theta=dir*TAU*(u*.97-.05)+j*Math.PI,r=reach*(.61+.18*sin(u*Math.PI));
    const x=r*cos(theta),y=r*sin(theta),facing=cos(theta+dir*Math.PI/2);
    c.save();c.translate(x,y);c.rotate(-a);
    pic(c,ninja[Math.floor(12*u)%4],0,0,1.35,facing<0);c.restore();
    const q=theta+dir*.27,z=r+12;
    c.save();c.translate(cos(q)*z,sin(q)*z);c.rotate(theta+u*TAU*3);
    pic(c,star,0,0,1.58);c.restore()
   }
  }else if(k===0||k===6||k===2){
   const extended=reach*(.79+.21*rise-.22*smoothStep((u-.5)*2));
   if(f.off){
    if(k===2)stamp(c,g,12,0,0,1.04,extended-12);
    else stamp(c,g,extended-(k===0?33:21),0,0,f.heavy?1.85:1.35)
   }
   const tip=Math.min(extended,k===2?reach:k===0?108:91);
   if(full)light(c,tip,0,k===2?31:49,col,.54*flashLevel(c));
   if(k!==2){
    const x=tip-4,y=-6,s=f.heavy?2.05:1.37;
    if(!f.off&&k===0&&f.heavy){
     c.save();c.globalAlpha*=.49;stamp(c,g,x-38,y,0,s);c.restore()
    }
    flare(c,x,y,u,col,full);
    for(let j=0;j<3;j++)if(full){
     const x1=x-18+18*j,y1=y+13+Math.round(sin(j*2.1)*11+u*u*17);
     box(c,x1-5,y1-3,10,6,'#c78469');box(c,x1-1,y1-5,5,5,'#ffdd98')
    }
   }else{
    for(let j=0;j<4;j++){
     const x=tip-8-j*14,y=(j%2?1:-1)*(7+u*16);
     box(c,x-1,y-4,3,9,col);box(c,x-4,y,9,2,ivory)
    }
   }
  }else if(k===3){
   if(f.off)stamp(c,g,reach*.29,-32,.42,1.69);
   const x=reach*.66;
   for(let j=0;j<(full?10:6);j++){
    const theta=j*TAU/(full?10:6),r=10+u*reach*.43;
    const xx=x+cos(theta)*r,y=sin(theta)*r*.65,z=y-sin(u*Math.PI)*(13+j%3*8);
    oval(c,xx,y,7,3,'#27193099');box(c,xx-6,z-5,13,12,'#572d46');box(c,xx-4,z-6,10,7,'#b16f5b');
    box(c,xx-4,z-6,8,3,col);box(c,xx-4,z-5,2,3,ivory)
   }
   light(c,x,0,reach*.7,'#ff8855',.5*flashLevel(c))
  }else{
   const half=d.arc*Math.PI/360,theta=dir*half*(-.35+1.27*(1-(1-u)**3));
   if(k===8){
    if(f.off)stamp(c,g,reach*.27,8,-dir*.94+u*1.8,1.72);
    flare(c,reach*.75,dir*11,u,col,full)
   }else{
    const size=k===1?2.39:k===4?1.55:k===7?1.94:2.12;
    const reach0=k===1?24:k===4?46:k===7?43:51;
    const start=Math.max(13,reach*.93-reach0*size);
    // Short, stepped afterimages retain the blade's curvature, guard and tip.
    if(f.off&&full&&trailOn(c))for(let j=3;j>=1;j--){
     const q=theta-j*dir*.14;c.save();c.globalAlpha*=.27/j;
     stamp(c,g,cos(q)*start,sin(q)*start,q,size);c.restore()
    }
    if(f.off){
     c.save();c.globalAlpha*=f.off?.92:.61;
     stamp(c,g,cos(theta)*start,sin(theta)*start,theta,size);c.restore()
    }
    const q=cos(theta)*reach*.84,z=sin(theta)*reach*.84;
    if(k===1){
     for(let j=0;j<5;j++){
      const x=q+sin(1.6*j)*(u*37+11),y=z+cos(2.4*j)*(u*39+17);
      box(c,x-3,y-3,8,6,'#f566aa');box(c,x,y-5,4,7,'#ffc9dd')
     }
    }else if(k===4){if(full)for(let j=-1;j<=1;j++)PixelFire.fire(c,q+j*8,z+j*14,f.t+u*.3,1.1)}
    else flare(c,q,z,u,col,full)
   }
  }
  c.restore()
 }

 return {actor,frame,portrait,costumes,weapons,icons,star,ninja,wield,effect}
})();
