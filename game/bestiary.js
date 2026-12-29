// Large enemies are authored at a second pixel scale. Feet, jaw, weapon
// and antenna paths are sampled at whole pixels, never stretched at runtime.
const bossInks=[
 ['#352039','#4e3652','#654353','#547266','#869650','#b7c75e','#ffe498','#9d2940','#ff5d55'],
 ['#481643','#792956','#b04276','#ae476a','#e76783','#ffadb1','#fff4be','#883555','#ffd857'],
 ['#321832','#543044','#75413c','#813b31','#af5b35','#e2834d','#ffc47b','#882245','#fa5365'],
 ['#191638','#2b265c','#4d4289','#284273','#436ca1','#65b4ce','#bcffff','#922678','#ff4ea7']
];
function titanFrame(m,frame,rage){
 const charge=frame>=8&&frame<12,slam=frame===12,rest=frame===13;
 const t=frame*TAU/8,u=charge?frame-7:0,s=frame<8?Math.round(2*sin(t)):0;
 const y=slam?4:rest?2:charge?-Math.floor(u/2):m===1||m===3?s:Math.min(1,Math.abs(s));
 const [d,lo,mid,shade,skin,hi,lite,scar,blood]=bossInks[m];
 const lens=rage?'#ff3c50':charge?'#fff9c9':m===3?cy:m===1?gold:'#ff8158';
 const enamel='#ffddbb',white='#fffbe1';
 return pixels(60,58,(R,E,L,P,S)=>{
  function eye(x,v,b=4){
   E(x,v,b,b,d);E(x,v,b-2,b-1,scar);R(x-1,v-2,3,5,lens);R(x,v-2,2,2,white)
  }
  function rivet(x,v){E(x,v,1,1,d);R(x,v-1,1,1,lite)}
  function coil(x,v,r){
   E(x,v,r,r,lo);E(x,v,r-1,r-1,blood);E(x,v-1,r-2,r-2,lite);
   S(scar,x+4,v-2,x+2,v-4,x-2,v-4,x-4,v-1,x-4,v+1,x-2,v+3,x+2,v+3,x+3,v+1,x+2,v-1,x,v-1,x-1,v,x,v+1);
   R(x-3,v-4,3,2,white)
  }
  if(m===0||m===2){
   // The two grounded bosses transfer weight between short, independent legs.
   for(const j of [-1,1]){
    const x=29+j*8,v=47+y-Math.max(0,s*j);
    E(x,v-3,6,7,d);E(x,v-3,5,6,lo);R(x-3,v-8,8,7,mid);
    E(x+1,v+2,7,3,d);E(x+1,v+1,6,3,m===0?shade:skin);R(x-5,v+3,13,1,mid);
    for(let k=0;k<3;k++)R(x+3-k*3,v,2,2,m===0?enamel:hi)
   }
  }
  if(m===0){
   // The Undertaker. Bone gauntlet and a leaking, strapped-in boiler.
   const head=17+y;
   for(let i=0;i<4;i++){
    const x=12+i*5,v=14+y+Math.abs(i-2);
    P(scar,x,v+8,x+2,v-5,x+6,v+6);
    P(enamel,x+1,v+3,x+2,v-6,x+4,v+1);R(x+1,v-1,1,2,white)
   }
   R(10,19+y,11,18,lo);E(14,21+y,5,5,mid);R(9,20+y,5,13,'#8a5150');
   R(10,21+y,2,10,'#cf7656');R(8,27+y,9,3,d);rivet(11,28+y);
   E(29,32+y,16,13,lo);E(29,30+y,16,12,shade);E(27,28+y,14,11,skin);
   E(34,33+y,11,9,hi);R(26,37+y,15,4,skin);S(lite,37,29+y,38,31+y,38,33+y);
   P('#623b4d',15,22+y,20,16+y,41,40+y,36,43+y);
   S('#bf684d',15,22+y,32,39+y,36,42+y);
   R(18,39+y,23,5,lo);R(19,39+y,22,2,'#995543');R(27,39+y,7,5,d);R(28,40+y,5,3,gold);R(29,41+y,3,1,lo);
   for(let i=0;i<3;i++)L(34+i*2,32+y+i,36+i*2,29+y+i,scar);
   for(const j of [-1,1]){
    const big=j===1,x=j===1?47:11,v=34+y+(big?Math.round(s/2):s)-u*(big?4:3)+(slam?5:0);
    L(29+13*j,25+y,x-2,v-2,lo,6);E(x,v,7,9,lo);E(x,v-1,7,8,shade);
    E(x-1,v-3,6,6,skin);E(x,v-5,5,3,hi);S(lite,x-4,v-6,x-2,v-8,x+1,v-8);
    R(x-7,v,15,3,mid);R(x-6,v,13,1,scar);rivet(x-3,v+1);rivet(x+4,v+1);
    for(let k=0;k<3;k++){
     const a=x-5+k*4;E(a,v+5,2,3,lo);R(a-1,v+3,3,4,hi);
     R(a-1,v+3,2,1,lite);R(a-1,v+7,2,big?3:1,enamel)
    }
   }
   E(32,head,12,11,d);E(32,head,11,10,shade);E(33,head-1,10,9,skin);
   P(hi,23,head-3,26,head-8,38,head-8,43,head-4,42,head+1,33,head,26,head+1);
   P(d,21,head-2,22,head-9,25,head-9,27,head-13,31,head-10,38,head-12,42,head-7,38,head-5,35,head-7,30,head-4,26,head-6);
   S('#8d5362',23,head-6,26,head-8,28,head-10,31,head-8,35,head-9);
   eye(28,head,4);eye(39,head,3);L(35,head-3,42,head-5,lo,2);
   P(scar,25,head+5,32,head+4,42,head+3,40,head+10,31,head+11);
   R(27,head+5,14,charge||slam?6:4,d);
   for(let i=0;i<5;i++)R(28+i*3,head+5,2,i%2?1:3,enamel);
   R(30,head+(charge?10:8),7,2,blood);R(32,head+10,2,3,scar);
   S(lo,23,head+1,25,head+2,23,head+4,26,head+5);R(22,head+3,2,1,lite)
  }
  if(m===1){
   // Melted sugar: layered skirts, waved twins and a striped sceptre.
   for(const j of [-1,1]){
    const dx=30+j*16,b=21+y+s*j;
    for(let i=0;i<3;i++){
     const x=dx+i*j*2,v=b+7*i;
     E(x,v,5,7,lo);E(x,v-1,5,6,shade);E(x+1,v-3,4,4,hi);
     S(lite,x-3,v-4,x,v-6,x+2,v-5);R(x-3,v+2,5,2,skin)
    }
   }
   for(let k=2;k>=0;k--){
    let b=28+y+6*k,half=8+4*k;
    P(lo,30,b-6,30-half,b+6,30+half,b+6);
    P(shade,30,b-5,31-half,b+4,29+half,b+4);
    for(let x=30-half+2;x<=30+half-1;x+=5){
     const curl=Math.round(sin(t+x)*2);
     E(x,b+4,3,4,lo);E(x,b+3,3,4,hi);E(x,b+2,2,3,lite);
     R(x-1,b+3,2,4+curl,k===1?blood:skin)
    }
    R(27,b,6,4,blood);R(29,b,2,2,white)
   }
   for(let j of [-1,1]){
    const x=30+20*j,v=30+y+(j<0?2:-1)-u*2+(slam?8:0);
    L(30+j*8,29+y,x-1,v-2,lo,5);L(30+8*j,29+y,x,v,blood,2);
    if(j===1){
     L(x-2,v+10,x+2,v-10,lo,3);L(x-1,v+10,x+3,v-10,lite,2);
     for(let k=-3;k<3;k++)R(x+1-k,v+k*3,3,2,scar);
     coil(x+2,v-11,6)
    }else coil(x,v-5,5);
    E(x,v+1,4,4,lo);E(x,v,3,4,hi);R(x-2,v-2,5,3,lite)
   }
   E(30,20+y,13,11,lo);E(30,20+y,12,10,lite);E(29,22+y,9,8,'#ffcd9d');
   E(30,16+y,13,7,skin);
   for(const x of [19,25,33,40]){
    const b=18+y-Math.round(Math.abs(x-30)*.3);
    E(x,b,5,5,shade);E(x,b-1,5,5,hi);E(x,b-2,4,3,lite);
    R(x-2,b-3,3,1,white);R(x+1,b-1,1,2,blood)
   }
   for(let j of [-1,1]){
    const x=30+6*j;eye(x,22+y,3);L(x+4*j,18+y,x,20+y,d,2);R(x-2,26+y,4,1,skin)
   }
   R(28,25+y,5,charge?4:2,lo);R(29,25+y,1,2,white);R(31,25+y,1,2,white);
   P(lo,20,5+y,26,8+y,30,1+y,34,8+y,40,5+y,37,14+y,23,14+y);
   P(gold,22,7+y,27,10+y,30,4+y,33,10+y,38,7+y,36,13+y,24,13+y);
   R(24,12+y,13,1,lite);E(30,10+y,2,2,blood);R(29,9+y,2,2,white);
   if(!charge){R(13,45+y,2,4,hi);R(42,49-y,2,3,lite)}
  }
  if(m===2){
   // A toy repaired with the wrong parts. The key turns on every other step.
   const v=18+y;
   R(27,v+3,6,18,lo);
   for(let j of [-1,1]){
    const x=29+j*(12+s);
    E(x,v-7,7,7,d);E(x,v-7,6,6,skin);E(x,v-6,4,4,mid);E(x,v-6,3,3,hi);
    R(x-3,v-12,6,1,lite)
   }
   E(29,35+y,13,11,d);E(29,34+y,12,11,mid);E(29,33+y,11,10,skin);
   E(30,37+y,8,7,hi);E(30,37+y,6,6,lite);
   S(scar,28,33+y,31,36+y,29,38+y,32,40+y,31,42+y);
   for(let j=0;j<3;j++)R(28,35+y+3*j,5,1,lo);
   for(const j of [-1,1]){
    const x=30+j*20,v=35+y+j*s-u*4+(slam?4:0);
    L(29+j*9,31+y,x-1,v-1,d,5);L(29+j*9,31+y,x,v,hi,3);
    for(let k=0;k<4;k++)L(30+j*(10+2*k),28+y-Math.round(u*k*.7),31+j*(12+2*k),33+y-Math.round(u*k*.7),lo,2);
    E(x,v,7,7,lo);E(x,v-1,6,7,skin);
    R(x-6,v-3,13,7,hi);R(x-5,v-3,11,2,lite);
    L(x-7,v-15,x+3,v+8,d,3);L(x-7,v-15,x+4,v+8,mid,2);
    P(lo,x-8,v-13,x+6,v-17,x+8,v-8,x-6,v-4);
    P(blood,x-7,v-12,x+5,v-15,x+6,v-9,x-5,v-6);
    for(const k of [-4,2])L(x+k,v-12,x+k+2,v-7,scar,2);
    L(x-5,v-12,x+4,v-14,lite);
    R(x-4,v,9,4,mid);for(let k=-3;k<=3;k+=3)R(x+k,v,2,3,lite)
   }
   E(29,v+1,14,11,d);E(29,v,13,11,skin);E(28,v-3,11,7,hi);
   P(mid,30,v-10,38,v-8,42,v-4,42,v+5,35,v+8,30,v+2);
   S(lo,30,v-10,32,v-7,30,v-3,31,v+1);
   R(29,v-7,5,1,d);R(29,v-4,4,1,d);
   E(23,v,5,5,d);E(23,v,4,4,'#774260');
   L(21,v-2,25,v+2,'#ffd9a8',2);L(21,v+2,25,v-2,'#ffd9a8',2);eye(36,v,4);
   E(29,v+6,7,4,lite);R(26,v+3,7,2,d);R(28,v+5,3,2,lo);
   S(d,23,v+6,26,v+8,29,v+7,33,v+9,39,v+5);
   for(let x=25;x<=36;x+=3)R(x,v+7,1,3,d);
   P(scar,20,28+y,30,30+y,39,28+y,37,35+y,29,32+y,22,35+y);
   R(27,29+y,6,4,blood);R(28,29+y,2,2,white);
   const handle=Math.max(2,4+s);
   R(27,v-13,4,5,'#99502f');E(29-handle,v-14,handle,3,gold);E(29+handle,v-14,handle,3,gold);
   R(27-handle,v-15,3,2,mid);R(28+handle,v-15,3,2,mid);
   R(28,v-16,3,5,lite)
  }
  if(m===3){
   // Floating network hub with an iris, two articulated antennae and rails.
   const v=27+y,b=charge?2+u:1;
   for(let j of [-1,1]){
    const x=30+14*j;
    P(lo,x-5*j,v+5,x,v-2,x+7*j,v+12,x+j*(4+s),v+19);
    P(mid,x-2*j,v+5,x,v+1,x+5*j,v+12,x+4*j,v+16);
    L(x,v+4,x+3*j,v+13,blood);
    P(d,x-6*j,v-11,x+1*j,v-22,x+5*j,v-24,x+2*j,v-8);
    L(x-j,v-12,x+3*j,v-21,hi,2);R(x+2*j,v-22,3,4,lens);
    const a=30+22*j,h=v+2+j*s-u*2+(slam?6:0);
    L(x-1,v-5,a-2,h,d,5);L(x,v-4,a,h,hi,2);
    P(d,a-j*4,h-10,a+j*2,h-14,a+j*6,h-10,a+j*6,h+6,a-j*3,h+15,a-j*1,h+7,a-j*5,h+3);
    P(mid,a-j*3,h-9,a+j*2,h-12,a+j*5,h-9,a+j*5,h+4,a-j*1,h+11,a,h+5,a-j*4,h+2);
    P(skin,a-j*2,h-8,a+j*2,h-11,a+j*4,h-9,a+j*4,h-3,a,h+2);
    L(a+4*j,h-8,a+4*j,h,lens,2);R(a-2,h-7,5,2,lite);
    for(let l=0;l<3;l++)L(a+3*j,h+1+l*2,a-j,h+3+l*2,d)
   }
   P(d,12,v,18,v-14,30,v-20,43,v-14,48,v,40,v+12,30,v+17,20,v+12);
   P(shade,14,v,20,v-13,30,v-18,41,v-13,46,v,39,v+11,30,v+15,21,v+11);
   P(skin,16,v-2,22,v-13,30,v-16,40,v-12,44,v-2,30,v+2);
   S(lite,17,v-3,22,v-12,29,v-15);
   E(30,v,13,13,d);E(30,v,12,12,mid);E(30,v,11,11,lo);
   for(let q=0;q<8;q++){
    const a=q*TAU/8+t*.25,x=30+Math.round(11*cos(a)),h=v+Math.round(11*sin(a));
    R(x-1,h-1,3,3,q%2?hi:lens);R(x,h-1,1,1,lite)
   }
   E(30,v,9,9,d);E(30,v,8,5+b/2|0,scar);E(30,v,8,4+Math.floor(b*.5),blood);
   P(lens,23,v,30,v-4-b,37,v,30,v+4+b);
   E(30+s,v,3,5,d);R(29+s,v-3,3,5,lite);R(32+s,v-3,2,2,white);
   for(const j of [-1,1]){
    S(hi,30+j*13,v+3,30+j*9,v+10,30+j*3,v+13);
    L(30+j*5,v+14,30+j*2,v+19,lens,2)
   }
  }
  if(rage){
   const sparkle=charge?gold:'#ff7870';
   for(let j of [-1,1]){
    const x=30+23*j,v=16+3*j+s;
    R(x,v,1,7,sparkle);R(x-2,v+3,5,1,sparkle);R(x,v+3,1,1,white)
   }
  }
 })
}
const titanSheets=worlds.map((_,world)=>[false,true].map(fury=>
 Array.from({length:14},(_,i)=>titanFrame(world,i,fury))));
function titanSprite(e,m,t){
 const z=e.target,phase=z?8+clamp(Math.floor(4*(1-z.t/z.span)),0,3):
  e.recovery>0?(e.recovery>.16?12:13):Math.floor(t*(e.fury?11:7))%8;
 return titanSheets[m][e.fury?1:0][phase]
}
// Four families share their battle language but not their faces or palette.
function speciesSprite(m,k,step){
 const [d,lo,mid,shade,skin,hi,lite,scar,blood]=bossInks[m];
 const signal=species[k][5],v=14+step;
 return pixels(32,30,(R,E,L,P,S)=>{
  if(k===1||k===2||k===6){
   // Running profile with long forelimbs and a tail.
   S(lo,11,v+4,5,v+1,4,v-3,2,v-5+step);
   S(hi,11,v+3,6,v,5,v-4,3,v-5+step);
   E(14,v+4,9,5,lo);E(15,v+2,8,5,skin);
   for(let j of [-1,1]){
    const x=15+j*(7+step);
    L(x,v+4,x+3*j,v+9-j*step,lo,3);R(x+2*j,v+9-j*step,4,2,hi)
   }
   R(10,v,7,3,shade);L(11,v-1,14,v-2,lite);
   if(k===6)for(let j=0;j<4;j++){
    const x=5+j*4;
    P(scar,x+2,v,x-2,v-6-j,x+5,v);L(x-1,v-5-j,x+3,v-1,signal,2)
   }
  }else{
   for(let j of [-1,1]){
    const x=15+j*5;
    R(x-2,v+6-j*step,5,5,mid);R(x-2,v+9-j*step,6,2,shade)
   }
   P(lo,9,v,21,v,24,v+7,19,v+10,10,v+10,7,v+7);
   R(10,v+2,11,6,shade);R(13,v+2,4,7,skin);R(9,v+6,13,2,d);
   R(14,v+6,4,2,signal);E(6,v+4,3,3,skin);E(24,v+5,3,3,skin)
  }
  const x=k===2||k===6||k===1?20:15,y=v-3;
  if(m===0){
   E(x,y,8,7,shade);E(x+1,y,7,6,hi);P(skin,x-8,y,x-6,y-6,x,y-8,x+7,y-6,x+7,y-3,x+2,y-5);
   S(mid,x-6,y,x-3,y+2,x-5,y+4,x-1,y+5);
   R(x-2,y+4,8,2,lo);R(x-1,y+4,1,2,lite);R(x+3,y+4,1,1,lite)
  }
  if(m===1){
   E(x,y,8,7,skin);E(x,y-1,8,6,hi);
   for(let j=-1;j<=1;j++){E(x+j*5,y-4,4,4,lite);R(x+j*5,y-5,2,1,scar)}
   E(x-1,y-8,2,2,blood);R(x-2,y-9,2,1,ivory);
   R(x+2,y+4,4,1,scar)
  }
  if(m===2){
   for(let i of [-1,1]){E(x+i*6,y-5,4,4,shade);E(x+i*6,y-5,2,2,lite)}
   E(x,y,8,7,skin);E(x+1,y-1,7,6,hi);
   S(lo,x-1,y-6,x+1,y-3,x,y);R(x-2,y-3,5,1,lo);
   E(x+1,y+4,4,2,lite);R(x,y+3,3,2,mid)
  }
  if(m===3){
   P(lo,x-8,y-4,x-4,y-7,x+5,y-7,x+8,y-3,x+8,y+4,x+5,y+6,x-6,y+6,x-8,y+2);
   R(x-7,y-4,14,8,skin);R(x-5,y-6,10,2,hi);R(x-6,y-2,15,6,d);
   R(x-5,y-5,8,1,lite);L(x-6,y-3,x-9,y-8,blood,2);R(x-3,y+4,7,1,cy)
  }
  for(let j of [-1,1]){
   E(x+2+4*j,y+1,2,2,d);R(x+2+4*j,y,2,3,signal);R(x+2+4*j,y,1,1,ivory)
  }
  if(k===1){
   S(d,x-6,y-5,x-3,y-3,x,y-6,x+7,y-5);
   E(x+1,y-5,3,3,shade);E(x+1,y-5,2,2,signal);R(x+1,y-6,1,3,d)
  }
  if(k===2){
   for(let j of [-1,1])P(scar,x+j*6,y-2,x+j*8,y-9,x+j,y-4);
   R(x-7,y+4,15,2,lo);for(let a=0;a<4;a++)R(x-5+a*3,y+4,2,3,lite)
  }
  if(k===3){
   for(let j of [-1,1]){
    const x=15+10*j,a=y+4+j*step;
    R(x-3,a,7,7,lo);R(x-2,a,5,6,mid);E(x,a,3,3,d);
    R(x-2,a-2,5,4,signal);R(x-1,a-1,3,2,lite)
   }
  }
  if(k===4){
   R(5,y-5,21,4,mid);R(7,y-5,17,1,hi);R(14,y-7,3,5,signal);
   for(let j of [-1,1]){
    const a=15+8*j;
    P(d,a-6,y+4,a+3,y+2,a+6,y+3,a+5,y+11,a,y+15,a-5,y+12);
    P(skin,a-5,y+5,a+4,y+3,a+4,y+10,a,y+13,a-4,y+11);
    L(a-4,y+6,a+4,y+4,lite);S(signal,a-3,y+8,a,y+10,a+3,y+7)
   }
  }
  if(k===5||k===8){
   L(5,y-4,6,y+13,lo,2);
   if(k===5){
    E(5,y,4,5,'#bd6838');R(1,y+2,9,3,gold);R(3,y-3,3,6,lite);R(4,y+4,3,2,signal);
    L(10,y-7,18,y-9,lite,2);R(13,y-7,5,1,gold)
   }else{
    E(5,y-1,4,4,shade);R(4,y-4,3,7,signal);R(2,y-2,7,3,signal);
    P(shade,4,y-3,9,y-8,16,y-10,25,y-6,27,y-3);
    R(8,y-5,15,2,signal);R(14,y-9,4,4,lite);
    R(23,y+6,6,5,lo);R(24,y+7,4,3,signal)
   }
  }
  if(k===7){
   for(let j of [-1,1]){
    const a=15+10*j;
    S(d,a,y+12,a+3*j,y+6,a+j*3,y+1,a,y-2);L(a+2*j,y,a+j*2,y+6,signal,2);
    R(a-2,y+10,5,2,signal);R(a,y,3,2,lite)
   }
   E(15,y-5,4,3,lo);R(12,y-6,7,2,signal);R(15,y-7,1,4,lite)
  }
 })
}
const wildSheets=worlds.map((_,m)=>species.map((v,k)=>v?[speciesSprite(m,k,0),speciesSprite(m,k,1)]:null));
function traitAura(c,e,t,sc){
 const col=traits[e.trait]?.[1]||'#abe3ff';
 if(e.plates>0)for(const side of [-1,1]){
  const x=e.x+side*(e.rad+4);
  box(c,x-2,e.y-9,4,17,ink);box(c,x-1,e.y-8,2,15,col);
  box(c,x-side*3-1,e.y-11,3,3,col)
 }
 if(e.trait)for(let j=0;j<3;j++){
  const a=t*2.5+TAU*j/3;
  box(c,e.x+cos(a)*(e.rad+5)-2,e.y-sc*3+sin(a)*sc*8,4,4,col)
 }
 if(e.haste>0)for(let j=0;j<2;j++)box(c,e.x-e.face*13-8,e.y+2+j*4,10,2,gold)
}
function drawSmash(c,e,t,full){
 const z=e.target,life=clamp(1-z.t/z.span,0,1);
 const tone=z.pattern===4?'#d1aaff':'#ff566f',m=z.pattern;
 c.save();
 if(z.cross){
  box(c,z.x-13,z.y-350,26,700,'#ff245969');box(c,z.x-350,z.y-13,700,26,'#ff245969');
  for(let j of [-1,1]){
   box(c,z.x+j*13,z.y-350,2,700,tone);box(c,z.x-350,z.y+j*13,700,2,tone)
  }
 }
 for(const o of smashZones(z)){
  const {x,y}=o,r=z.r;
  c.beginPath();c.arc(x,y,r,0,TAU);
  if(z.hole){c.moveTo(x+z.hole,y);c.arc(x,y,z.hole,0,TAU,true)}
  c.fillStyle=tone+'44';c.fill('evenodd');
  ring(c,x,y,r,ink,5);ring(c,x,y,r,tone,3);
  ring(c,x,y,r,ivory,3,life);
  if(z.hole){
   ring(c,x,y,z.hole,ink,5);ring(c,x,y,z.hole,'#77ffcd',3)
  }else if(m===4){
   for(let j=0;j<4;j++){
    const a=TAU*j/4;line(c,x+cos(a)*27,y+sin(a)*27,x-sin(a)*27,y+cos(a)*27,tone,2)
   }
  }else if(m===0){
   for(let i=-1;i<=1;i++){
    const len=10+life*11-5*Math.abs(i);
    box(c,x+i*7-2,y+9-len,4,len,'#ffdfac');box(c,x+i*7-1,y+7-len,2,3,ivory)
   }
  }else if(m===2){
   box(c,x-3,y-4,6,21,gold);box(c,x-12,y-11,24,11,'#ff825a');box(c,x-10,y-10,20,3,ivory)
  }
  if(full)for(let j=0;j<6;j++){
   const a=TAU*j/6+t,rr=r+8-6*life;
   box(c,x+cos(a)*rr-2,y+sin(a)*rr-2,4,4,life>.75?ivory:tone)
  }
 }
 c.restore()
}
