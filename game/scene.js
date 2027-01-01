const fieldCache=new Map();
function terrain(world){
 if(fieldCache.has(world))return fieldCache.get(world);
 const el=sheet(640),c=el.getContext('2d'),w=worlds[world];let seed=155+world;
 function rnd(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 const b=(...args)=>box(c,...args),l=(...args)=>line(c,...args);
 b(0,0,640,640,w[5]);
 if(world===0||world===3){
  for(let i=0;i<640;i+=32){b(i,318,18,4,'#e5bb724d');b(318,i,4,18,'#e5bb724d')}
  for(let i of [0,460])for(let j of [0,460]){
   b(i,j,180,180,'#262339');b(i+(i?6:-6),j+(j?6:-6),180,180,w[6]);
   for(let k=0;k<180;k+=36){b(i+k,j,2,180,w[5]);b(i,j+k,180,2,w[5])}
   for(let k=0;k<5;k++){b(225+k*40,j+(j?22:106),18,50,'#c5c7cf42');b(i+(i?22:106),225+k*40,50,18,'#c5c7cf42')}
   if(world===3){b(i,j+(j?4:170),180,3,cy);b(i+(i?3:173),j,3,178,'#ff5fc5')}
  }
  for(let i=0;i<29;i++){let x=rnd(640),y=rnd(640);for(let s=0;s<6;s++){let a=x+rnd(14)-3,h=y+rnd(15)-5;l(x,y,a,h,'#21142f53',2);x=a;y=h}}
  for(let [x,y] of [[88,331],[396,415],[546,207]]){
   oval(c,x,y,17,14,'#28233c');oval(c,x,y,15,12,w[6]);oval(c,x,y,13,10,w[4]);
   for(let j=-8;j<=8;j+=4)b(x+j,y-7,2,14,'#201d3c')
  }
 }else{
  for(let i=0;i<640;i+=64)for(let j=0;j<640;j+=64){
   b(i+1,j+1,62,62,(i+j)%128?w[5]:w[4]);b(i+2,j+2,60,2,'#ffffff10');
   if(world===2)for(let x of [16,48])for(let y of [16,48]){oval(c,x+i,y+j,8,6,'#17284455');oval(c,x+i,y+j-2,7,5,'#5393aa39')}
   else if(rnd(3)===2){let x=i+16+rnd(30),y=j+16+rnd(30);oval(c,x,y,10,9,'#df79a236');oval(c,x,y,5,4,'#42173c42')}
  }
 }
 for(let i=0;i<1500;i++){let x=rnd(640),y=rnd(640);b(x,y,2+rnd(5),2,pick(['#1613281c','#fffedc12']))}
 for(let i=0;i<39;i++){
  let x=8+rnd(596),y=8+rnd(591);
  if(world===1){for(let j=0;j<5;j++)b(x+rnd(21),y+rnd(15),5,2,pick(['#ffabb3','#ffc872','#8acfff']))}
  else {b(x,y,7,5,'#19172b66');b(x+1,y-2,5,4,'#a295984c');b(x+9,y+3,3,3,'#17163066')}
 }
 // Low profile scenery remains traversable.
 for(let [x,y] of [[94,97],[493,139],[149,518],[558,579]]){
  if(world===0){
   b(x-14,y+5,30,7,ink);b(x-11,y+3,24,6,hot);
   for(let i=0;i<6;i++)b(x-9+i,y-i*4,18-i*2,4,i===2||i===4?ivory:'#ec692e');
   b(x-2,y-21,3,3,gold);
   b(x+17,y+8,32,4,'#211c34');b(x+17,y+5,32,4,'#c35233');b(x+34,y+5,5,4,pale);
  }else if(world===1){
   l(x,y,x+10,y+29,ivory,5);oval(c,x,y,19,19,ink);oval(c,x,y,17,17,hot);ring(c,x,y,12,ivory,4,.78);ring(c,x,y,6,ivory,4,.7);
  }else if(world===2){
   for(let i=0;i<3;i++){let X=x+i*12,Y=y+i*6;b(X,Y,25,19,ink);b(X+2,Y+2,21,14,['#b54868','#e7924d','#537dec'][i]);b(X+5,Y-2,5,4,ivory);b(X+14,Y-2,5,4,ivory)}
  }else{b(x,y,36,24,ink);for(let k=0;k<3;k++)b(x+3,y+k*6+4,30,3,k===1?cy:'#7060dd');light(c,x,y,65,cy,.26)}
  light(c,x-38,y+8,74,world===0?'#ff9842':w[3],.26)
 }
 if(world===0){
  for(let [x,y,fire] of [[180,65,true],[470,564,false]]){
   c.save();c.translate(x,y);c.rotate(fire?-.21:.14);
   oval(c,2,5,50,23,'#130e2977');
   for(let s of [-1,1])for(let j of [-1,1])b(s*24-7,j*17-4,14,9,ink);
   b(-46,-16,92,32,ink);b(-39,-20,75,40,ink);
   let color=fire?'#ac5d54':'#e69b39';
   b(-43,-14,86,28,color);b(-37,-17,71,34,color);b(-28,-15,49,29,'#221b38');
   b(-26,-13,45,25,'#393555');b(-16,-14,24,29,fire?'#54344d':'#f3ac3f');b(-14,-13,22,4,fire?'#733e4a':'#ffc55b');
   b(39,-12,5,5,ivory);b(39,7,5,5,ivory);b(-44,-12,4,5,hot);b(-44,7,4,5,hot);
   l(10,-10,16,2,'#8891b8',1);l(16,2,12,11,'#8891b8',1);
   if(fire){
    for(let j=0;j<8;j++){
     let dx=-29+j*8,dy=rnd(25)+8;
     b(dx,-dy,8,dy+8,'#c14236');b(dx+2,3-dy,6,dy,'#ff8531');b(dx+3,12-dy,5,dy-8,gold);
     b(dx+rnd(7),-dy-rnd(8),3,3,gold)
    }
    light(c,-4,-7,90,'#ff6025',.58)
   }else{b(-11,-6,12,9,ivory);b(-8,-4,7,4,ink)}
   c.restore()
  }
  for(let [x,y] of [[149,151],[503,493],[53,534],[553,119]]){
   oval(c,x,y,8,5,ink);b(x-4,y-43,8,42,ink);b(x-1,y-43,2,38,'#675478');
   b(x-4,y-51,26,7,ink);b(x+10,y-45,14,15,ink);b(x+13,y-43,8,11,'#ffae38');b(x+15,y-41,4,7,ivory);
   light(c,x+17,y-34,65,'#ffad44',.55)
  }
  for(let [x,y] of [[126,440],[397,116],[353,518],[551,252],[251,238],[59,183],[198,587]]){
   for(let n=0;n<9;n++){
    let X=x+rnd(35)-17,Y=y+rnd(23)-11;
    b(X,Y,5+rnd(5),3+rnd(4),'#291f38a0');b(X,Y-2,5,3,n%3?'#756788':'#ad9d95')
   }
  }
 }
 fieldCache.set(world,el);return el
}

// Render sleeves and paws separately so a character holds a gun with the
// same two paws it runs with. Nothing is baked into the weapon silhouette.
const grips=heroes.map((_,h)=>pixels(12,12,(R,E,L,P,S)=>{
 const {fur,shadow,glint,cream,shade}=furColors;
 if(h===3){E(6,6,4,4,iron[2]);bolt(R,E,6,6);return}
 const dark=h===0||h===2;
 E(6,6,4,4,dark?shadow:shade);E(6,5,4,3,dark?fur:cream);
 R(4,3,3,1,dark?glint:'#fff');if(h===2)R(8,6,1,1,'#dc88a4')
}));
// Small integer-grid sleeve stamps avoid antialiased strokes between pixels.
const sleeveBrushes=heroes.map((_,h)=>{
 const f=furColors;
 const base=[f.grape,f.navy,f.shadow,ink,f.navy][h],mid=[f.violet,f.blue,f.fur,ink,f.blue][h];
 const r=h===2?4:3;
 return [ink,base,mid].map((color,i)=>pixels(12,12,(R,E)=>E(6,6,i===0?r+1:i===1?r:1,i===0?r+1:i===1?r:1,color),null))
});
function sleeves(c,p,ax,ay,dx,dy,t){
 const h=p.h,sign=p.ws[0].side||(dx<0?-1:1);
 const kit=Wardrobe.hands(p),trim=kit?.trim||[gold,furColors.lime,furColors.fur,null,gold][h];
 const arm=h===2?16:h===4?12:9,center=p.y-hopHeight(p);
 const lift=gaitOffset(p),turn=p.motion>.1?Wardrobe.gait(h,runPose(p)).turn*p.face:0;
 const drop=clamp((-dy-.32)/.52,0,1),ease=drop*drop*(3-2*drop);
 const toGrid=(x,origin)=>Math.round((x-origin)/1.25);
 for(let j of [1,-1]){
  const side=j*sign,upper=p.x+side*arm+turn,top=center+(h===2&&p.skin!==0?-21:kit?-10:-7)+lift;
  const guard=j>0?ease:0;
  const handle=j>0?8:-6;
  const wx=ax+handle*dx,wy=ay+handle*dy+4-ease*3;
  const tx=wx+(upper+sign*3-wx)*guard,ty=wy+(top+9-wy)*guard;
  // Keep the elbow below the shoulder as the wrist follows recoil. A
  // shorter reach means a deeper bend rather than a shrinking sleeve.
  const range=Math.hypot(tx-upper,ty-top),len=h===2?17:12;
  const bend=Math.sqrt(Math.max(1,len*len-range*range*.25));
  const ex=upper+(tx-upper)*.42+side*bend*.53;
  const ey=top+(ty-top)*.48+bend*.8+sin(p.walk+.35)*p.motion*j*.8;
  for(let i=0;i<3;i++){
   const brush=(kit?.brush||sleeveBrushes[h])[i],q=i===2?-1:0;
   function dab(a,b,x,y){
    const u=toGrid(a,p.x),v=toGrid(b,center);
    const du=toGrid(x,p.x)-u,dv=toGrid(y,center)-v;
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(du),Math.abs(dv))/(i===2?1:2)));
    for(let k=0;k<=n;k++){
     const sx=u+Math.round(du*k/n),sy=v+Math.round(dv*k/n)+q;
     const edge=kit?10:8,w=kit?20:15;
     c.drawImage(brush,Math.round(p.x+sx*1.25)-edge,Math.round(center+sy*1.25)-edge,w,w)
    }
   }
   dab(upper,top,ex,ey);dab(ex,ey,tx,ty)
  }
  if(h===1&&j<0){
   for(const [x,y] of [[2,-7],[0,-6],[-2,-5],[-3,-3],[-3,-1],[-2,1],[0,2],[2,3]]){
    box(c,ex+x*sign-1,ey+y,3,2,trim)
   }
  }else if(h===4&&j<0){
   for(const n of [0,4])for(let k=0;k<4;k++)box(c,ex+(n+k-1)*sign,ey+2-k*2,2,2,trim)
  }else if(h!==2){
   const x=tx*.62+ex*.38,y=ty*.62+ey*.38;
   box(c,x-1,y-3,2,4,trim);box(c,x,y+1,2,2,trim)
  }
  if(j===1){
   pic(c,kit?.grip||grips[h],tx,ty,h===2?1:.86);
   wristGear(c,p,tx,ty,sign,false,t);
   if(mutated(p,7))pic(c,anatomy[7],tx+3*sign,ty+3,.39,sign<0)
  }
 }
}
function drawArmament(c,p,i,t){
 if(p.h===2)return i===0?drawMelee(c,p,p.ws[0],t):undefined;
 const w=p.ws[i],o=grip(p,i,t),hand=handHeld(p,i);
 const a=w.a,dx=cos(a),dy=sin(a);
 const ax=o.x-w.k*4*dx,ay=o.y-w.k*4*dy;
 const paws=hand;
 // The rider's dragon is already drawn beneath him during flight.
 if(p.h===3&&p.flight>0&&w.g===15)return;
 if(p.h===3)return drawModule(c,o,w,t,i,false,false,p.solo===false);
 if(paws)sleeves(c,p,ax,ay,dx,dy,t);
 c.save();c.translate(Math.round(ax),Math.round(ay));c.rotate(a);if((paws&&w.side?w.side:dx)<0)c.scale(1,-1);
 const custom=p.armory&&p.h===0&&w.g>=10;
 pic(c,custom?FieldArt.gun(w.g,Math.floor(t*10)%4):ordnance[p.h][w.g],0,0,custom?1.09:familyOf(w.g)===3?1.35:1.22);
 if(w.r)box(c,-6,-5,7,2,tiers[rankTier(w.r)]);c.restore();
 if(paws){
  const drop=clamp((-dy-.32)/.52,0,1);
  const x=ax-6*dx,y=ay-6*dy+4-3*drop*drop*(3-2*drop);
  pic(c,Wardrobe.hands(p)?.grip||grips[p.h],x,y,p.h===2?1.04:.88);
  wristGear(c,p,x,y,p.face,false,t);
  if(mutated(p,7))pic(c,anatomy[7],x-4*p.face,y+4,.42,p.face>0)
 }
}
function rearWeapon(p,i,t){
 if(p.h===2||handHeld(p,i))return false;
 return grip(p,i,t).y<p.y-hopHeight(p)-17
}
function body(c,p,t,fx=true){
 const h=p.h,m=p.motion,v=heroes[h][4],y=p.y-hopHeight(p);
 const held=h===2&&fx&&p.ws.length?p.ws[0]:null;
 const dir=held?guardSide(p,held,t):p.face,lean=held&&!(trialSumo(p)&&isAura(held.g))?weightPose(held,t):0;
 if(p.hp<=0){print(c,'✚',p.x,p.y,32,hot);return}
 if(fx)oval(c,p.x,p.y+13,19,6,'#160c2a94');
 if(fx&&p.flight>0){
  const side=p.face;
  if(trailOn(c))for(let j=0;j<4;j++){
   c.save();c.globalAlpha*=fxOpacity(c)*(1-j*.19);
   PixelFire.fire(c,p.x-p.dx*(30+12*j),y+26-p.dy*(30+12*j),t-j*.11,.92-j*.1);
   c.restore()
  }
  pic(c,crewImage(15,t),p.x+9*side,y+17,2.32,side<0)
 }
 if(lean){
  const [x,y]=Wardrobe.balance[lean];
  c.save();c.translate(dir*Math.round(x*1.25),Math.round(y*1.25))
 }
 if(h===0&&p.special>0)c.globalAlpha=.48;
 if(fx&&!p.convoy&&p.mount===2&&h!==2)for(let i=0;i<p.ws.length;i++){
  const w=p.ws[i],o=grip(p,i,t),side=i%2?1:-1;
  const ax=o.x-cos(w.a)*w.k*4,ay=o.y-sin(w.a)*w.k*4;
  const elbowX=p.x+side*(31+Math.floor(i/2)*3+sin(p.walk+i)*3*m)-p.dx*m*6;
  const elbowY=y+(o.y-y)*.54+(o.y<y?10:-10)+sin(p.walk+i)*m*3;
  for(let width of [7,4,1]){
   const col=width===7?ink:width===4?'#867597':'#ead4af';
   line(c,p.x+side*10,y,elbowX,elbowY,col,width);line(c,elbowX,elbowY,ax,ay,col,width)
  }
  oval(c,elbowX,elbowY,5,5,ink);box(c,elbowX-2,elbowY-2,5,5,v)
 }
 if(fx&&p.convoy)drawFormation(c,p,t,true);
 if(fx&&!p.convoy)for(let i=0;i<p.ws.length;i++)if(rearWeapon(p,i,t))drawArmament(c,p,i,t);
 c.save();c.translate(Math.round(p.x),Math.round(y));c.scale(dir,1);
 if(fx&&(p.inv>0||p.it.shield&&p.guard<=0))ring(c,0,-6,31,p.inv>0?v:'#79cafa',1.6);
 genome(c,p,t,false);
 if(fx&&p.worn)dressBack(c,p,t);
 const joints=drawActor(c,p,t,fx&&handHeld(p,0)&&p.ws.length>0,lean);
 if(fx&&p.worn)wear(c,p,t,joints);
 genome(c,p,t,true,joints);
 c.restore();c.globalAlpha=1;
 if(!fx)return;
 if(p.convoy)drawFormation(c,p,t,false);
 else for(let i=0;i<p.ws.length;i++)if(!rearWeapon(p,i,t))drawArmament(c,p,i,t);
 if(p.worn)timedWear(c,p,t);
 if(lean)c.restore();
}
// Compact glyphs keep stacked effects legible even in low-effects mode.
const sigils={
 void:make(9,9,(R,E)=>{E(4,4,3,3,powerColors.void);E(4,4,1,1,ink);R(5,2,2,1,ivory)}),
 blight:make(9,9,(R,E)=>{for(const [x,y] of [[4,2],[2,5],[6,5]])E(x,y,1,1,powerColors.blight);R(4,4,1,4,ivory)}),
 fire:make(9,9,(R)=>{
  R(4,1,1,2,powerColors.fire);R(3,2,2,4,powerColors.fire);R(2,4,5,3,powerColors.fire);
  R(2,3,1,2,powerColors.fire);R(6,3,1,2,powerColors.fire);R(3,6,3,2,gold);R(4,4,1,3,ivory)
 }),
 poison:make(9,9,(R,E)=>{
  E(4,5,2,2,powerColors.poison);R(3,2,3,3,powerColors.poison);R(4,1,1,2,powerColors.poison);
  R(3,4,1,2,ivory);R(5,6,1,1,'#41b46a')
 }),
 ice:make(9,9,(R,E,L)=>{
  R(1,4,7,1,powerColors.ice);R(4,1,1,7,powerColors.ice);
  L(2,2,6,6,powerColors.ice);L(2,6,6,2,powerColors.ice);R(3,3,3,3,ivory)
 }),
 mark:make(9,9,(R,E,L)=>{
  L(1,4,4,1,powerColors.mark);L(4,1,7,4,powerColors.mark);
  L(1,4,4,7,powerColors.mark);L(4,7,7,4,powerColors.mark);R(4,4,1,1,ivory)
 })
};
function statusRow(c,e,sc,bar){
 const frost=e.ice>0||e.stasis>0,count=(e.fire>0)+(e.poison>0)+frost+(e.void>0)+(e.blight>0)+(e.mark>0);
 if(!count)return;
 let x=Math.round(e.x-count*6),y=Math.round(e.y-sc*13-(bar?17:11));
 if(e.fire>0){c.drawImage(sigils.fire,x,y,12,12);x+=12}
 if(e.poison>0){c.drawImage(sigils.poison,x,y,12,12);x+=12}
 if(frost){c.drawImage(sigils.ice,x,y,12,12);x+=12}
 if(e.void>0){c.drawImage(sigils.void,x,y,12,12);x+=12}
 if(e.blight>0){c.drawImage(sigils.blight,x,y,12,12);x+=12}
 if(e.mark>0)c.drawImage(sigils.mark,x,y,12,12)
}
// Hazard cues survive the reduced-effects setting. Geometry uses exactly
// the collision radius, warning time and locked aim in the simulation.
const batterySight=make(17,17,(R,E,L)=>{
 E(8,8,6,6,'#be284d');E(8,8,5,5,'#ff9476');E(8,8,4,4,ink);
 R(7,1,3,5,'#ffc47a');R(7,11,3,5,'#ffc47a');
 R(1,7,5,3,'#ffc47a');R(11,7,5,3,'#ffc47a');R(7,7,3,3,'#ff5d65')
});
const powderKeg=make(15,20,(R,E,L)=>{
 R(4,1,7,5,'#a62d66');R(5,2,5,4,ivory);
 E(7,11,6,7,'#7b224c');E(7,10,5,6,'#fa424e');
 R(2,9,11,3,ink);R(2,9,11,2,'#ffb944');R(4,6,2,3,'#ffdfb3');
 R(5,13,5,1,'#ffd166');R(6,15,3,1,ivory)
});
const spur=make(17,13,(R,E,L)=>{
 for(let i of [0,5]){
  L(3+i,2,7+i,6,'#ff794c',3);L(7+i,6,3+i,10,'#ff794c',3);
  L(3+i,2,7+i,6,'#fff296',2);L(7+i,6,3+i,10,'#fff296',2)
 }
});
function drawRush(c,e,t){
 const z=e.dash;
 c.save();c.translate(e.x,e.y);c.rotate(z.a);
 if(z.t>0){
  box(c,0,-17,z.length,34,'#ffaa3444');
  for(const j of [-1,1]){
   box(c,0,j*17-1,z.length,3,ink);box(c,0,j*17,z.length,2,'#ffad42')
  }
  for(let x=16+mod(t*65,33);x<z.length-7;x+=33)pic(c,spur,x,0,.9);
  box(c,z.length-2,-17,3,36,'#fff694')
 }else{
  for(let k=-1;k<=1;k++)box(c,-53+k*7,k*8,48,3, k?gold:ivory)
 }
 c.restore()
}
function drawShell(c,z,t,top,full){
 const {x,y,r,line:a}=z,live=z.t>0,progress=clamp(1-z.t/z.span,0,1);
 if(!z.hot){
  // A marksman's sight line, followed by a single flash. No ground fire.
  const len=railLength(z),w=railWidth;
  c.save();c.translate(z.ox,z.oy);c.rotate(Math.atan2(y-z.oy,x-z.ox));
  if(!top&&live)box(c,0,-w,len,w*2,z.beam?'#61f3ff42':'#c897ff38');
  if(top&&live){
   const col=z.t<.28?'#fff9c9':z.beam?'#8efff8':'#e7a9ff';
   for(let side of [-1,1]){
    box(c,0,side*w-2,len,4,'#341245');box(c,0,side*w-1,len,2,col);
    for(let k=16;k<len-10;k+=37){
     const tip=k+progress*9;
     line(c,tip-6,side*10,tip,side*5,col,2)
    }
   }
   box(c,0,-1,progress*len,2,'#fcdeff')
  }else if(top&&z.beam){
   c.globalAlpha=clamp((beamDuration+z.t)*5,0,1);
   box(c,0,-w,len,w*2,'#1377986f');
   for(const side of [-1,1]){
    box(c,0,side*w-1,len,2,'#91fff9');
    for(let i=0;i+13<len;i+=22){
     const y=side*(5+sin(i+t*11)*3);
     line(c,i,y,i+12,-y,'#57ecff',2)
    }
   }
   box(c,0,-1,len,3,'#efffff')
  }else if(top){
   c.globalAlpha=clamp(1+z.t/emberLife(z),0,1);
   box(c,0,-w,len,w*2,'#dc83fe85');box(c,0,-5,len,10,'#e297ff');box(c,0,-2,len,4,ivory)
  }
  c.restore();return
 }
 if(!top){
  oval(c,x,y,r,r,live?'#ff204c3f':'#b72437a6');
  if(live&&a!==undefined){
   c.save();c.translate(x,y);c.rotate(a);
   const end=barrageHalf,half=barrageWidth;
   c.translate(barrageGap(z),0);
   box(c,-half,-end,half*2,end*2,'#9d3cfb59');
   for(let j of [-1,1]){
    box(c,j*half-2,-end,5,2*end,'#301540');
    box(c,j*half-1,-end,3,2*end,'#ed9aff');
    box(c,-half,j*end-2,2*half,3,'#ed9aff');
    for(let k=-end+16;k<end;k+=32){
     const h=half*(1-progress*.75)*j;
     line(c,h,k-6,h-j*6,k,'#ffdfff',2);
     line(c,h,k+6,h-j*6,k,'#ffdfff',2)
    }
   }
   c.restore()
  }
  if(!live){
   if(full)light(c,x,y,r*1.55,'#ff6f28',.51);
   for(let j=0;j<13;j++){
    const h=mod(j*.37+t*1.7,1),d=r*(.55+.28*sin(j*14.9)),u=x+cos(j*2.4)*d,v=y+sin(j*2.4)*d;
    PixelFire.fire(c,u,v+4,t+j*.23,.7+h*.24)
   }
  }
  return
 }
 c.save();
 if(live){
  const col=z.t<.32?'#fffbcd':'#ff6362';
  ring(c,x,y,r,'#40132f',5);ring(c,x,y,r,col,2.7);
  ring(c,x,y,r-4,'#ffd6a3',2.5,progress);
  for(let j=0;j<4;j++){
   c.save();c.translate(x,y);c.rotate(j*TAU/4);
   box(c,r-3,-3,11,6,ink);box(c,r-2,-2,9,4,col);c.restore()
  }
  const u=z.ox+(x-z.ox)*progress,v=z.oy+(y-z.oy)*progress-110*sin(progress*Math.PI);
  if(full)light(c,u,v,19,'#ff8436',.74);
  pic(c,powderKeg,u,v,1.13);
  // A readable warning at the rim even if the centre is behind the hero.
  const Y=y+r+7;box(c,x-6,Y-10,12,20,ink);box(c,x-3,Y-8,6,10,col);box(c,x-3,Y+4,6,4,col);
  if(a!==undefined){
   c.translate(x,y);c.rotate(a);
   for(const s of [-1,1])box(c,barrageGap(z)+s*barrageWidth-1,-barrageHalf,2,barrageHalf*2,'#f5bcff')
  }
 }else{
  const life=emberLife(z);
  c.globalAlpha=clamp((z.t+life)*4,0,1);
  ring(c,x,y,r,z.hot?'#ff3c56':'#ff6a39',3);
  ring(c,x,y,r-3,'#ffe575',2,1+z.t/life)
 }
 c.restore()
}
function enemy(c,e,world,t,full=true,g=null){
 if(e.soul){pic(c,echoSpirit,e.x,e.y+Math.round(sin(e.phase)*3),1,e.face<0);return}
 if(e.copy!==undefined){shadowHero(c,e,t);return}
 world=e.biome??world;
 const factor=e.boss?(e.keeper||e.hoarder?2:3):e.chief||e.warden?2:1;
 let sc=factor*(e.kind===4?(e.rad/factor>26?4.5:3.75):[2,1.65,2.65,2][e.kind]),s=sin(e.phase),w=worlds[world];
 oval(c,e.x,e.y+sc*7,sc*8,sc*3,'#170d2788');
 if(full)ArenaShine.steps(c,e,t);
 if(e.airUntil>t||e.blindUntil>t||e.charmedUntil>t){
  const lift=e.airUntil>t?66*sin((e.airUntil-t)*Math.PI/2):0;
  const jitter=e.blindUntil>t?Math.round(sin(t*48+e.id)*2):0;
  e={...e,x:e.x+jitter,y:e.y-lift};
  if(e.blindUntil>t||e.charmedUntil>t){
   pic(c,e.blindUntil>t?panicEye:spiralVenom,e.x,e.y-sc*12-14+sin(t*9)*2,1.25)
  }
 }
 c.save();c.translate(Math.round(e.x),Math.round(e.y));c.scale(e.face,1);
 if(!e.role&&!e.boss)for(let side of [-1,1]){
  let x=(side*3+s*side)*sc,y=(6-Math.max(s*side,0)*3)*sc;
  box(c,x-2*sc,y,4*sc,4*sc,ink);box(c,x-sc,y,2*sc,2*sc,navy)
 }
 if(e.kind===1&&!e.role)c.rotate(.33);
 const sprite=e.boss?titanSprite(e,world,t):e.role?wildSheets[world][e.role][s>0?1:0]:foes[world][e.kind];
 const offset=e.boss?-sc*1.6:-(2+Math.abs(s))*sc,k=e.boss?sc*.44:sc*.8;
 pic(c,sprite,0,offset,k);
 if(e.hit>0&&flashLevel(c)){c.globalCompositeOperation='lighter';c.globalAlpha=.52*flashLevel(c)*fxOpacity(c);pic(c,sprite,0,offset,k)}
 c.restore();
 if(e.fire>0||e.ice>0||e.stasis>0||e.poison>0||e.void>0||e.blight>0)PixelFire.status(c,e,t,full);
 if(e.plates||e.haste||e.trait)traitAura(c,e,t,sc);
 if(full&&(e.boss||e.elite||e.warden||e.chief)&&countBits(c,3)){
  const u=mod(t*.83+e.id*.41,1);
  if(u<.5)twinkle(c,e.x+cos(u*TAU)*(e.rad+5),e.y-e.rad*(.6+u),9*sin(TAU*u),e.warden?cy:gold)
 }
 if(e.gunner)pic(c,batterySight,e.x+e.face*13,e.y-sc*6,1.12);
 if(full&&(e.kind===3||e.boss))ArenaShine.charge(c,e,g);
 if(e.rush)pic(c,spur,e.x,e.y-sc*10-4,1,e.face<0);
 if(!e.hoarder&&(e.elite||e.warden||e.chief||e.fury))pic(c,crest,e.x,e.y-sc*10-3,e.warden||e.chief||e.fury?1.42:.8);
 if(e.ward>0){
  const radius=e.rad+13;
  ring(c,e.x,e.y,radius,'#322a60',5);ring(c,e.x,e.y,radius,'#89f6ff',3,e.ward/wardTime);
  for(let j=0;j<4;j++){
   const a=j*TAU/4+t*1.3;
   box(c,e.x+cos(a)*radius-3,e.y+sin(a)*radius-3,6,6,'#e0ffff')
  }
 }
 if(e.hoarder)huntMark(c,e,t,e.awoke===undefined);
 const bar=e.boss||e.warden||e.chief||e.elite&&e.gunner||e.kind===2&&e.hp<e.max||c.ppView?.bars===2||c.ppView?.bars===1&&e.hp<e.max;
 statusRow(c,e,sc,bar);
 if(bar){
  const barY=e.y-sc*13-3-(e.chief||e.warden||e.fury||e.elite&&e.gunner?9:0);
  const half=21*factor;
  box(c,e.x-half-1,barY,half*2+2,5,ink);box(c,e.x-half,barY+1,Math.ceil(half*2*e.hp/e.max),3,hot);
  if(e.ward>0)box(c,e.x-half,barY+1,half,3,'#89f6ff')
 }
}
// Put combat text on top of the flashes. Reserve space around the player's
// face, then separate simultaneous numbers from pellets and status ticks.
function combatText(c,labels,ox,oy){
 const placed=[{x:ox,y:oy-13,w:31,h:36}];
 c.save();
 for(const priority of [true,false])for(const a of labels){
  if(a.hero!==priority)continue;
  let {text,x,y,size,color,alpha}=a;
  const w=Math.ceil(String(text).length*size*.32)+2,h=Math.ceil(size*.55)+1;
  for(let i=0;i<5;i++){
   const prev=y;
   for(const b of placed)if(Math.abs(x-b.x)<w+b.w&&Math.abs(y-b.y)<h+b.h)y=b.y-h-b.h;
   if(y===prev)break
  }
  // Keep a hit next to its target even during chain explosions.
  if(!priority&&a.y-y>56)continue;
  placed.push({x,y,w,h});
  c.globalAlpha=alpha;print(c,text,x,y,size,color)
 }
 c.restore()
}
function showFx(c,f,t,maxFx,labels,g){
 if(classFx(c,f,t,maxFx,g))return;
 let age=Math.max(0,t-f.t),x=f.x,y=f.y,r=f.r,b=f.b,col=f.c;
 if(f.k==='spark'&&age<.75){
  const dy=y-16-age*48;light(c,x,dy,23,col,.45);
  if(maxFx)for(let i=0,n=countBits(c,5);i<n;i++){
   const a=age*6+i*TAU/n,d=11+age*18;
   twinkle(c,x+d*cos(a),dy+sin(a)*d*.67,6-4*age,col)
  }
  box(c,x-2,dy-8,4,16,col);box(c,x-6,dy-2,12,4,col);box(c,x-1,dy-3,2,6,ivory);
  print(c,'+1',x+14,dy,12,col);return
 }
 if(f.k==='fire'&&maxFx&&(f.id*37)%100<(c.ppView?.particles??100)&&b!==3&&t>=f.t&&age<.63){
  const sx=x-cos(r)*17-age*(30+sin(f.id)*55),sy=y-sin(r)*17-78*age+202*age*age;
  c.save();c.globalAlpha*=fxOpacity(c);box(c,sx,sy,5,3,gold);box(c,sx+2,sy,2,1,ivory);c.restore()
 }
 c.save();
 if(f.k==='fire'&&age<.13&&flashLevel(c)){
  if(maxFx)light(c,x,y,36,col,.62*flashLevel(c));
  PixelFire.muzzle(c,x,y,r,age/.13)
 }else if(f.k==='hit'&&age<.53){
  c.globalAlpha=1-age*age*3.5;
  if(maxFx)ArenaShine.strike(c,f,age);
  if(age<.21&&flashLevel(c)){
   if(maxFx&&age<.11)light(c,x,y+11,18,'#ffeaac',.4*flashLevel(c));
   PixelFire.impact(c,x,y+11,age,b?1.32:maxFx?.9:.58)
  }
  const drift=(f.id%3-1)*age*35;
  if(!c.ppView||c.ppView.numbers===2||b&&c.ppView.numbers===1)labels.push({text:b?r+'!':r,x:x+drift,y:y-23-51*age,size:b?20:14,color:col,alpha:c.globalAlpha,hero:false})
 }else if(f.k==='float'&&age<.73){
  c.globalAlpha=Math.min(1,(.73-age)*4);
  const label=b===2?'УВОРОТ':b===4?'БЛОК':(b===0?'−':'+')+r;
  if(b!==0||!c.ppView||c.ppView.numbers===2)labels.push({text:label,x:x+(b===1?-11:9),y:y-10-47*age,size:b===0?19:b===2||b===4?13:15,color:col,alpha:c.globalAlpha,hero:b!==3})
 }else if((f.k==='ring'||f.k==='ouch')&&age<.49){
  let q=age/.49,rs=r*(1-(1-q)**4);
  c.globalAlpha=(1-q)*fxOpacity(c);
  if(flashLevel(c))light(c,x,y,rs*(maxFx?1.7:1.1),col,(maxFx?.81:.27)*flashLevel(c));
  c.globalAlpha*=.26+.74*flashLevel(c);ring(c,x,y,rs,col,4*(1-q)+1);
  if(maxFx&&f.k==='ouch')for(let i=0,n=countBits(c,9);i<n;i++){
   let a=i*2.4+f.id,d=rs*(.48+(i*13%9)*.105),u=x+cos(a)*d,v=y+sin(a)*d+q*q*21,z=(1-q)*(i%3+1)*3;
   box(c,u,v,z,z,i%4?col:ivory)
  }

 }
 c.restore()
}
// Area attacks go behind combatants. Small projectiles, floating
// numbers and warning telegraphs stay above them.
const groundFx=new Set(['flame','well','frost','boom','plant','reel','smoke','split','shoal','sleet']);
const crossFx=new Set(['zap','ray','harpoon','kindle']);
function renderWorld(c,g,p,width,height,zoom,full,shake,video){
 const previous=c.ppView;c.ppView=video;
 let t=g.t,z=zoom,ox=p.x,oy=p.y;
 if(p.hp<=0){let mate=g.ps.find(q=>q.hp>0);if(mate){ox=mate.x;oy=mate.y}}
 const camera=cameraAt({x:ox,y:oy,solo:p.solo,rush:p.rush},width/z,height/z);ox=camera.x;oy=camera.y;
 c.imageSmoothingEnabled=false;
 c.save();c.translate(width/2+sin(t*151)*shake,height*.52+cos(t*149)*shake);c.scale(z,z);c.translate(-ox,-oy);
 let W=width/2/z+100,H=height*.56/z+100,visible=e=>Math.abs(e.x-ox)<W+(e.boss?110:0)&&Math.abs(e.y-oy)<H+(e.boss?110:0);
 const tile=terrain(g.world);
 for(let x=Math.floor((ox-W)/640)*640;x<ox+W;x+=640)for(let y=Math.floor((oy-H)/640)*640;y<oy+H;y+=640)c.drawImage(tile,x,y,641,641);
 if(bounded(p))perimeter(c,ox,oy,W,H,mapHalf(p));
 if(full)ArenaShine.drift(c,g.world,t,ox,oy,W,H);
 for(const q of g.ps)if(soloEngineer(q)&&q.hp>0)drawFields(c,q,t,full);
 for(let a of g.pools||[])if(visible(a)){
  c.save();c.globalAlpha=Math.min(1,a.life*2);
  c.globalAlpha*=.6;pic(c,puddle,a.x,a.y,a.r/20);
  for(let j=0;j<9;j++){
   const angle=j*2.4,x=a.x+cos(angle)*a.r*.60,y=a.y+sin(angle)*a.r*.60;

   if(full&&j<countBits(c,9)){let q=mod(t*1.4+j*.45,1);box(c,x,y-10*q,5-q*3,5-q*3,'#abff5a');box(c,x,y-10*q,2,2,ivory)}
  }
  c.restore()
 }
 for(const a of g.traps||[])if(visible(a)){
  if(a.k===2){
   const armed=a.tick<=0;
   oval(c,a.x,a.y+7,14,5,'#160e2688');pic(c,chargeMine,a.x,a.y,1.12);
   if(armed){
    const pulse=.5+.5*sin(18*t);ring(c,a.x,a.y,14+6*pulse,machines[6].color,1);
    light(c,a.x,a.y-3,20,machines[6].color,.54+pulse*.44)
   }
  }else if(a.k===0){
   const armed=a.tick<=0;
   oval(c,a.x,a.y+5,13,6,'#130d26b8');pic(c,itemSprites[70],a.x,a.y,1.11);
   if(armed&&sin(t*19)>.1){box(c,a.x-2,a.y-6,4,4,powerColors.trap);light(c,a.x,a.y,17,powerColors.trap,.87)}
  }else{
   c.save();c.globalAlpha=Math.min(1,a.life*2);
   oval(c,a.x,a.y+4,16,9,'#d8413669');
   if(full)light(c,a.x,a.y,27,powerColors.fire,.72);
   for(let j=0;j<3;j++){
    const x=a.x-9+8*j,y=a.y+3*sin(j+a.y+8*t);
    PixelFire.fire(c,x,y,t+j*.15,.78)
   }
   c.restore()
  }
 }
 fieldObjects(c,g,p,t,visible,full);
 drawLab(c,g,p,z,width,height,full,camera);
 for(const b of g.hazardsAt||[])if(visible(b)){
  oval(c,b.x,b.y,b.r,b.r,'#fa325228');ring(c,b.x,b.y,b.r,'#ff696b',2);
  ring(c,b.x,b.y,b.r*(1-b.t/1.3),'#ffbc75',2);pic(c,redCharge,b.x,b.y-2,1+Math.round((1.3-b.t)*3)*.08)
 }
 for(const e of g.en)if(e.dash)drawRush(c,e,t);
 for(const b of g.shells||[])drawShell(c,b,t,false,full);
 for(let l of g.loot)if(visible(l)){
  if(trailOn(c)&&g.collection?.flying&&l.home!==undefined){
   const u=(g.collection.elapsed-collectSeconds-l.wait)/.68,q=g.ps[l.home];
   const color=l.item!==undefined?tiers[items[l.item][5]]:l.boost!==undefined?boosts[l.boost][2]:l.g?gold:cy;
   // Repeat the actual flight curve, including the delay between pickups.
   if(u>0)for(let j=full?4:2;j>0;j--){
    const k=Math.max(0,u-.024*j),f=k*k*(3-2*k),a=4*k*(1-k);
    const x=l.ox+(q.x-l.ox)*f+l.bend*a,y=l.oy+(q.y-l.oy)*f-a*(22+Math.abs(l.bend));
    box(c,x-2,y-2,6-j,6-j,color+['','ef','bc','84','46'][j])
   }
  }
  LootShine.draw(c,g,l,full,p.h)
 }
 const fx=g.fx,labels=[];
 // Draw the newest bursts behind the actors and cap simultaneous chains.
 if(full)for(let j=fx.length-1,left=14;j>=0&&left>0;j--){
  const f=fx[j];if(f.k!=='pop'||t-f.t>=.49||!visible(f))continue;
  ArenaShine.shatter(c,f,t-f.t,full);left--
 }
 for(const f of fx)if(groundFx.has(f.k)&&visible(f))classFx(c,f,t,full,g);
 for(const q of g.ps)if(hasCrewPilot(q)&&q.hp>0)pilotAura(c,q,t,full);
 for(const e of g.en)if(e.target)drawSmash(c,e,t,full);
 for(const e of g.en)if(!e.boss&&!e.warden&&!e.chief&&visible(e))enemy(c,e,g.world,t,full,g);
 for(const e of g.en)if((e.boss||e.warden||e.chief)&&visible(e))enemy(c,e,g.world,t,full,g);
 for(const v of g.flights||[])if(v.k!=='drake')drawFlight(c,v,t);
 const clock=huntClock(g);
 if(clock?.lair&&visible(clock.lair))enemy(c,clock.lair,g.world,t,full);
 drawChests(c,clock,t,visible);
 for(const f of fx)if(crossFx.has(f.k)&&visible(f))PixelFire.play(c,f,t,full,g);
 for(const h of g.ps)if(h.h===4&&h.huntUntil>t&&(h.convoy||g.pets.some(o=>o.k===1&&o.owner===h.id))){
  const q=g.en.find(x=>x.id===h.quarry);if(!q)continue;
  const x=q.x,y=q.y-q.rad-21+Math.round(sin(t*6)*2);
  for(const j of [-1,1]){line(c,x+j*6,y-5,x,y,ink,5);line(c,x+j*6,y-5,x,y,gold,2)}
 }
 if(full&&video?.ambient!==false&&g.world===0){
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   let x=180+(Math.round((ox-180)/640)+i)*640,y=65+(Math.round((oy-65)/640)+j)*640;
   if(Math.abs(x-ox)>W||Math.abs(y-oy)>H)continue;
   light(c,x,y-9,66+6*sin(t*9),'#ff7834',.26);
   for(let k=0,n=countBits(c,12);k<n;k++){let q=mod(t+k*.53,1);box(c,x+sin(k*2.7)*22+sin(t*5+k)*4,y-8-q*55,3,5,k%2?gold:'#ff7133')}
  }
 }
 for(let o of g.pets){
  if(!visible(o))continue;
  if(o.k===5){
   pic(c,allyBud,o.x,o.y+sin(11*t)*2,1.12,cos(o.a)<0);
   pic(c,gearIcon(g.ps[o.owner].h,g.ps[o.owner].followers[o.i]),o.x+5,o.y+7,.53)
  }else if(o.k===2){
   if(full)light(c,o.x,o.y,34,powerColors.shock,.8);
   oval(c,o.x,o.y+10,16,6,'#130d2699');pic(c,itemSprites[100],o.x,o.y,1.8)
  }else if(o.k===3){
   if(full)light(c,o.x,o.y,26,powerColors.mech,.66);
   pic(c,itemSprites[115],o.x,o.y,1.18,cos(o.a)<0);c.save();c.translate(o.x,o.y+4);c.rotate(o.a);
   if(cos(o.a)<0)c.scale(1,-1);
   pic(c,armArt(g.ps[o.owner].h,o.g??g.ps[o.owner].ws[0].g),12,0,.69);c.restore()
  }else if(o.k===4){
   if(full)light(c,o.x,o.y,23,powerColors.heal,.6);
   pic(c,itemSprites[71],o.x,o.y,1.16)
  }else if(o.k===1){
   const frame=mod(Math.floor(t*14+o.x*.04),4),flip=cos(o.a)<0;
   oval(c,o.x,o.y+10,10,3,'#230d3b77');
   pic(c,houndBody[frame],o.x,o.y+4,1,flip);
   pic(c,Wardrobe.portrait(4,g.ps[o.owner]?.looks?.[4]),o.x+(flip?-2:2),o.y-6+(frame%2),.63,flip)
  }else if(o.g!==undefined&&g.ps[o.owner].h===3){
   drawModule(c,o,o,t,0,true,capstone(g.ps[o.owner],2),g.ps[o.owner].solo===false)
  }else{
   const gId=0,m=o.kick||0;
   oval(c,o.x,o.y+20,21,5,'#180d2e88');
   pic(c,turretBase,o.x,o.y+9,1.64);
   c.save();c.translate(Math.round(o.x),Math.round(o.y));c.rotate(o.a);
   if(cos(o.a)<0)c.scale(1,-1);
   pic(c,weaponSprites[gId],-m*4,0,gId===3?1.35:1.22);
   if(o.r)box(c,-7,-6,8,2,tiers[rankTier(o.r)]);
   c.restore();
   const cap=o.duration||7;
   box(c,o.x-10,o.y+23,21,4,ink);box(c,o.x-9,o.y+24,Math.ceil(19*clamp(o.life/cap,0,1)),2,o.life<3?hot:guns[gId][7])
  }
 }
 for(let q of g.ps){
  if(q.h===3&&q.hp>0)engineerAura(c,q,t);
  if(q.h===2&&q.hp>0&&q.special>0)drawDohyo(c,q,t,full);
  if(q.it.anchor&&q.hp>0&&q.planted>=.6){
   oval(c,q.x,q.y+13,30,12,'#ffbd4866');
   for(let a of [-1,1]){box(c,q.x+a*27-3,q.y+11,6,7,gold);box(c,q.x+a*27-3,q.y+11,6,2,ivory)}
  }
  if(full&&trailOn(c)&&q.hp>0&&q.motion>.14){
   c.save();c.globalAlpha*=fxOpacity(c);
   const skating=q.it.skates&&q.motion>.6,col=skating?gold:heroes[q.h][4],speed=skating||q.special>0&&q.h===1?80:36;
   for(let k=0,n=countBits(c,6);k<n;k++){
    const age=mod(t*2.7+k*.17,1),s=(1-age)*5,dx=-q.dx*age*speed,dy=-q.dy*age*speed;
    const x=q.x+dx+sin(k*2)*9,y=q.y+10+dy+cos(k*5)*5;
    box(c,x,y,s,s,k%2?col:skating?'#ff5b2a':'#bdaecf88');
    if(skating||q.special>0||q.h===1)light(c,x,y,12,col,(1-age)*.5)
   }
   c.restore()
  }
  for(let i=0;i<q.it.drone;i++){let o=satellite(q,i,t,true);pic(c,gearIcon(q.h,20),o.x,o.y,.95)}
  for(let i=0;i<q.it.orbit;i++){let o=satellite(q,i,t);ring(c,o.x,o.y,8,cy,3);line(c,o.x-8,o.y,o.x+8,o.y,ivory,3);light(c,o.x,o.y,22,cy)}
  if(q.hp>0){oval(c,q.x,q.y+12,24,9,q.id===p.id?'#76ffff':'#ffd659');oval(c,q.x,q.y+12,21,7,'#364968')}
  if(q.hp>0){
   skillShine(c,g,q,t,full);
   if(full)ArenaShine.gather(c,q,t)
  }
  body(c,q,t);
  if(g.ps.length>1&&q.hp>0){const top=q.y-equipmentBounds(q).top-10-hopHeight(q);box(c,q.x-17,top,34,5,ink);box(c,q.x-16,top+1,32*q.hp/maxhp(q),3,q.id===p.id?cy:gold)}
 }
 for(let s of g.shots)if(visible(s)){
  if(s.enemy)continue;
  if(s.field&&s.arm!==3){FieldArt.shot(c,s,t,full);continue}
  let color=s.device===undefined?(s.arm>=10?schools[schoolOf(0,s.arm)][1]:guns[s.g][7]):machines[s.device].color;if(full)light(c,s.x,s.y,18,color,.7);
  if(s.device!==undefined&&familyOf(s.device)===1){
   c.save();c.translate(Math.round(s.x),Math.round(s.y));c.rotate(t*15);pic(c,sawBlade,0,0,1.08);c.restore();continue
  }
  if(s.g===3){
   c.save();c.translate(Math.round(s.x),Math.round(s.y));c.rotate(s.a);
   c.save();c.globalAlpha*=fxOpacity(c);
   if(full&&trailOn(c))for(let j=0,n=countBits(c,4);j<n;j++){
    let d=3+mod(t*23+j*4,16),size=5-Math.floor(d/5);
    box(c,-9-d,Math.round(sin(d*.6)*2)-size/2,size,size,'#f9c19b9e')
   }
   box(c,-16,-2,12,4,'#ff592e');box(c,-13,-1,8,2,'#fff899');
   c.restore();pic(c,missile,0,0,1.25);c.restore();continue
  }
  const tail=trailOn(c)?5+9*fxOpacity(c):5;
  line(c,s.x,s.y,s.x-tail*cos(s.a),s.y-tail*sin(s.a),color,4);box(c,s.x-2,s.y-2,5,4,ivory);
  if(s.g===9)ring(c,s.x,s.y,9,color,3)
 }
 let cnt=0;
 for(let j=fx.length-1;j>=0;j--){
  const f=fx[j];if(f.k==='pop'||groundFx.has(f.k)||crossFx.has(f.k)||!visible(f))continue;
  if(f.k==='hit'){
   const number=!video||video.numbers===2||f.b&&video.numbers===1;
   if(t-f.t>=(number?.53:.21)||!number&&!flashLevel(c)||cnt++>(full?13:6))continue
  }
  showFx(c,f,t,full,labels,g)
 }
 if(labels.length)combatText(c,labels,ox,oy);
 // Incoming shots must remain legible above crits and pickup glints.
 for(const s of g.shots)if(s.enemy&&visible(s))ArenaShine.hostile(c,s,t,full);
 for(const b of g.shells||[])drawShell(c,b,t,true,full);
 for(const q of g.ps)if(q.hp>0&&scorched(g,q)){
  const x=Math.round(q.x),y=Math.round(q.y)+35;
  oval(c,x,y,13,12,ink);box(c,x-3,y-8,6,16,'#78ffbe');box(c,x-8,y-3,16,6,'#78ffbe');
  line(c,x-8,y+8,x+8,y-8,ink,7);line(c,x-8,y+8,x+8,y-8,'#ff475f',4)
  if(q.heat>0){
   // One gauge per player, independent of the number of overlapping fires.
   const heat=Math.min(1,q.heat/overheatAt),red=heat>=1;
   box(c,x-20,y+12,40,9,ink);
   for(let i=0;i<6;i++){
    const w=clamp(Math.round(5*(heat*6-i)),0,5),left=x-17+i*6;
    box(c,left,y+14,5,5,'#59304b');
    if(w)box(c,left,y+14,w,5,red?'#ff465e':i<3?'#ffde62':'#ff913e')
   }
   if(red)box(c,x-17,y+14,35,1,'#ffe6b3')
  }
 }
 portalArrow(c,g,p,ox,oy,width,height,z);
 huntArrow(c,g,p,ox,oy,width,height,z);
 c.restore();
 fieldMap(c,g,p,width,height);
 criticalBorder(c,p,width,height,t,full);
 c.ppView=previous
}
// Screen-space, outside camera shake and zoom. The centre stays clear even
// at 1 HP. Reduced effects uses a steady, non-pulsating edge.
let edgeMask=null;
function criticalBorder(c,p,w,h,t,full){
 const edge=(c.ppView?.border??100)/100;
 const fraction=p.hp/maxhp(p);if(!edge||!(fraction>0&&fraction<.32))return;
 if(!edgeMask||edgeMask.width!==w||edgeMask.height!==h){
  edgeMask=sheet(w,h);const a=edgeMask.getContext('2d'),r=Math.min(w,h)*.133;
  for(const [x,y,u,v,b,d] of [[0,0,r,0,w,h],[w,0,w-r,0,w,h],[0,0,0,r,w,h],[0,h,0,h-r,w,h]]){
   const g=a.createLinearGradient(x,y,u,v);
   g.addColorStop(0,'#eb153ef5');g.addColorStop(.22,'#e51334aa');
   g.addColorStop(.6,'#e511373d');g.addColorStop(1,'#d6002400');
   a.fillStyle=g;a.fillRect(0,0,b,d)
  }
 }
 c.save();c.globalAlpha=clamp((.32-fraction)/.23,0,1)*edge*(.33+(full?.035*flashLevel(c)*sin(t*3.8):0));
 c.drawImage(edgeMask,0,0,w,h);c.restore()
}
