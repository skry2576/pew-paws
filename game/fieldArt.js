// Compact silhouettes for the five additional cat guns and five new
// motor-pool hulls. Movable parts have their own four-frame animation.
const FieldArt=(()=>{
 const dk='#1e1531',bed='#423052',steel='#73688b',chrome='#b6c5cd',ice='#c5fcff',white='#fff6da',
  oak='#93423a',red='#f63756',pink='#ff94af',butter='#ffe888',gold='#ffac26',brown='#6f2f33',orange='#ff7823',
  pine='#14515b',green='#31aa75',lime='#acf55e',celeste='#45c4ff',blue='#405daa',berry='#97308a',purple='#a659f4',lilac='#e695ff';
 const bikes={},sticks={};
 function gun(g,f=0){
  const key=g*4+f;
  if(!sticks[key])sticks[key]=pixels(44,30,(R,E,L,P,S)=>{
   const u=[0,1,2,1][f];
   P(dk,11,14,24,15,20,25,12,25,14,20,1,23,1,11);
   P(oak,2,13,13,15,14,18,2,21);P(gold,14,23,17,16,22,16,18,23);
   R(2,13,2,8,gold);R(3,14,8,2,orange);R(8,17,4,2,brown);
   if(g===10){
    R(7,8,23,12,dk);R(8,9,18,9,red);R(8,10,14,2,orange);
    for(let j=0;j<3;j++){
     const x=28-j*3,y=7+j*6;
     R(x-4,y-2,15,7,dk);R(x-3,y-1,12,5,oak);R(x,y-1,9,2,gold);R(x+6,y,4,4,orange);
     R(x+9,y+1,2+u,2,butter);R(x+3,y,2,2,white)
    }
    E(14,12,7,6,dk);E(14,12,5,5,gold);P(red,11,15,12,9,14,12,17,7,18,13,15,16);R(14,13,2,2,white)
   }else if(g===11){
    R(8,11,33,9,dk);R(10,12,32,5,pine);R(11,12,30,2,lime);
    for(const x of [9,16,29,37]){
     R(x,10,3,11,oak);R(x,11,2,8,gold);R(x,11,2,2,butter)
    }
    R(19,5,10,7,dk);R(20,3,8,3,bed);R(20,6,8,6,green);R(21,7+u,6,4-u,lime);
    R(21,6,2,4,white);R(25,8,1,1,white);
    P(pine,30,9,32,4,41,2,36,9);S(lime,29,11,36,6,40,4)
   }else if(g===12){
    R(9,9,26,11,dk);R(9,10,25,9,blue);R(11,11,21,3,chrome);
    for(let i=0;i<3;i++){R(10+5*i,11,3,6,pine);R(10+5*i,11,2,4,ice)}
    E(32,14,10,10,dk);E(32,13,8,8,blue);E(32,13,6+u,6+u,celeste);E(32,13,5,5,ice);
    R(31,8,2,11,white);R(27,12,10,2,white);R(31,12,3,3,celeste);
    S(white,13,7,17,3,23,7)
   }else if(g===13){
    R(7,9,20,11,dk);R(8,11,18,7,purple);R(9,11,13,2,lilac);
    P(dk,18,9,26,6,33,6,40,2,40,26,33,22,26,22,18,19);
    P(berry,20,10,30,8,38,5,38,23,29,20,20,18);R(22,11,11,3,lilac);
    E(37,14,5,12,gold);E(38,14,3,10,dk);E(39,14,2,4+u,purple);
    R(23,9,3,12,gold);R(23,11,2,3,white);R(9,4+u,6,4,lilac)
   }else{
    R(7,10,34,9,dk);R(8,11,31,6,pine);R(10,11,29,2,lime);
    for(const x of [12,24,33]){
     R(x-2,9,5,11,white);R(x+1,10,2,9,pink);
     E(x,8-u,7,5,berry);E(x,7-u,6,4,red);R(x-3,5-u,3,2,white);R(x+2,6-u,2,2,pink);
     R(x+1,18,3,3,green)
    }
   }
     });
  return sticks[key]
 }
 function vehicle(g,f=0,fire=false){
  const key=g*8+f+(fire?4:0);
  if(!bikes[key])bikes[key]=pixels(56,40,(R,E,L,P,S)=>{
   const k=fire?3:0,d=[0,1,2,1][f],c=schools[g-10][1];
   const tracks=(x,y,count)=>{
    R(x,y,count*7+4,10,dk);E(x+1,y+4,4,4,dk);E(x+count*7+3,y+4,4,4,dk);
    for(let j=0;j<count;j++){
     const u=x+5+j*7;
     E(u,y+4,3,3,steel);E(u,y+4,2,2,bed);R(u-1,y+3,2,2,c);
     R(u+f-2,y+8,3,1,chrome)
    }
   };
   const window=(x,y)=>{
    R(x,y,11,7,dk);R(x+1,y+1,9,4,pine);R(x+2,y+1,6,2,ice);R(x+1,y+1,2,3,white)
   };
   if(g===10){
    tracks(8,26,5);
    R(5,18,41,10,dk);R(6,19,38,7,oak);R(8,19,34,3,orange);R(35,23,9,2,gold);
    for(const x of [7,15]){
     R(x,9,9,16,dk);E(x+4,9,4,3,dk);R(x+1,9,7,14,red);R(x+2,8,2,14,pink);
     R(x+1,11,7,3,bed);R(x+1,18,7,3,bed);R(x+2,11,5,1,steel);R(x+2,18,5,1,steel);
    }
    R(24,9,15,13,dk);R(25,10,12,10,orange);window(26,13);
    R(36-k,11,17,8,dk);R(37-k,12,15,5,steel);R(41-k,12,11,2,chrome);
    R(49-k,10,4,10,dk);R(50-k,11,2,8,gold);
    P(red,52-k,18,51-k,15,54-k,9+d,55-k,15);R(53-k,14,1,3,butter)
   }
   if(g===11){
    for(let j=0;j<4;j++){
     const x=9+11*j,y=23+3*((j+f)%2),dx=j<2?-5:5;
     L(x-1,y,x+dx-1,34-d,dk,4);L(x,y,x+dx,34-d,green,2);
     R(x+dx-2,34-d,6,3,dk);R(x+dx-2,34-d,4,1,lime)
    }
    S(dk,20,23,5,16,7,6,21,4);S(lime,20,21,7,15,9,7,22,5);
    R(14,2,15,7,dk);R(15,3,11,4,green);R(24,4,6,3,lime);
    E(28,22,18,9,dk);E(27,21,16,7,green);E(18,19,10,7,pine);E(17,17,7,4,lime);
    R(14,16,6,2,white);window(31,18);
    for(const y of [11,24]){R(37-k,y,14,5,dk);R(40-k,y+1,12,2,lime);R(45-k,y,3,5,steel)}
   }
   if(g===12){
    for(let j=0;j<3;j++){const x=3+j*15;R(x,32+d,14,2,celeste);R(x+4,34+d,9,2,ice)}
    P(dk,3,22,34,22,53,17,43,32,14,32);
    P(blue,5,23,35,23,50,20,42,30,14,30);S(ice,6,24,36,24,49,21);
    R(12,15,22,9,dk);R(14,16,18,7,white);R(16,9,15,10,blue);window(19,10);
    R(14,5,3,15,steel);R(7+d,4,17-2*d,4,dk);R(9+d,5,13-2*d,2,ice);
    E(37-k,16,8,7,dk);E(37-k,16,6,5,blue);E(39-k,15,4+d,4+d,ice);R(39-k,12,2,7,white);
    for(let j=0;j<4;j++)R(16+j*6,26,3,2,ice)
   }
   if(g===13){
    tracks(9,26,5);R(6,19,39,9,dk);R(7,20,36,6,purple);R(7,21,35,2,lilac);
    E(23,18,11,9,dk);E(22,17,9,7,steel);window(15,15);
    L(26,16,37-k,7,dk,7);L(27,16,38-k,7,chrome,4);
    for(let j=0;j<3;j++){
     const x=29+j*6-k,y=15-j*4;
     E(x,y,5,7,dk);E(x,y,4,6,purple);E(x+1,y,3,4,berry);R(x,y-4+d,3,3,lilac)
    }
    E(46-k,7,4+d,4+d,lilac);E(46-k,7,3,3,bed);R(46-k,6,2,2,white)
   }
   if(g===14){
    P(dk,1,8,12,8,22,15,51,17,55,22,42,26,12,24,1,27,8,19);
    P(red,3,10,12,10,22,16,49,18,53,22,42,24,12,22,4,25,10,19);
    P(dk,24,16,14,3,24,3,42,19,30,34,17,36,27,22);
    P(berry,26,16,17,4,23,4,40,19,29,33,19,34,30,20);
    for(const y of [6,25]){
     R(19,y,17,7,dk);R(20,y+1,15,4,pink);R(20,y+1,8,2,white);R(33,y,3,6,red);
     const h=[6,3,1,4][f];R(37,y+3-h,2,1+h*2,chrome);R(37,y+1,3,4,gold)
    }
    window(39,15);E(23,21,6,5,dk);E(23,20,5,4,pink);R(20,19,3,2,white);
    R(3,19,7-d,2,orange)
   }
     });
  return bikes[key]
 }
 const bullets=[];
 for(const g of gunIds)bullets[g]=pixels(28,24,(R,E,L,P,S)=>{
  const color=schools[kitSchool(0,g)][1];
  if(g===0||g===6||g===8){
   R(5,10,13,4,color);R(12,9,7,6,dk);R(13,10,7,4,color);R(16,11,5,2,white);
   R(9,10,2,2,white);if(g===6){R(4,12,4,1,lime);R(10,8,2,1,lime)}
   if(g===8){P(pink,16,10,14,6,18,7,19,10);P(pink,16,14,14,18,18,17,19,14)}
  }
  if(g===1||g===11||g===7||g===2){
   const tint=g===1||g===11?lime:ice;
   P(color,4,12,17,7,23,12,17,17);P(tint,7,12,17,8,21,12,17,14);R(13,10,6,2,white);
   if(g===11||g===2){R(2,11,14,2,white);P(color,8,11,4,6,10,9);P(color,8,12,4,18,10,13)}
   if(g===7){S(ice,10,7,16,12,10,17);R(7,9,1,7,celeste)}
  }
  if(g===3||g===10){
   P(red,1,5,14,9,11,3,21,9,23,14,19,19,5,20,9,15,3,11,12,12);
   P(orange,3,7,15,11,14,8,21,12,19,17,8,18,13,14);
   E(17,13,4,3,butter);R(16,12,4,2,white)
  }
  if(g===5||g===13){
   E(15,12,g===5?6:9,g===5?5:9,purple);E(15,12,5,5,lilac);E(15,12,3,4,dk);R(10,9,3,2,white);
   if(g===13){S(pink,5,17,10,17,21,10,25,5);R(24,5,2,2,white)}
  }
  if(g===9){
   for(let j=0;j<6;j++){
    const a=j*TAU/6,pt=(x,y)=>[14+Math.round(x*cos(a)-y*sin(a)),12+Math.round(x*sin(a)+y*cos(a))];
    P(purple,...pt(2,0),...pt(10,-5),...pt(7,5));S(lilac,...pt(3,-1),...pt(10,-5),...pt(8,2))
   }
   E(14,12,4,4,white);E(14,12,3,3,dk)
  }
  if(g===4){P(red,2,6,13,7,11,4,24,12,14,11,19,17,6,18,11,12);S(white,6,8,15,9,13,12,15,15,8,16)}
  if(g===12){
   E(14,12,10,10,blue);E(14,12,9,9,celeste);E(14,11,7,7,ice);E(12,9,5,4,white);R(16,13,3,3,celeste);R(12,17,2,1,blue)
  }
  if(g===14){
   for(let k=0;k<6;k++){
    E(14+Math.round(7*cos(k*TAU/6)),12+Math.round(7*sin(k*TAU/6)),3,3,pink)
   }
   E(14,12,7,7,berry);E(14,11,5,5,red);R(12,8,4,3,white);R(18,11,2,1,pink)
  }
 });
 function shot(c,s,t,full){
  const g=s.arm,col=schools[kitSchool(0,g)][1],twist=g===9||g===12||g===13||g===14;
  c.save();c.translate(Math.round(s.x),Math.round(s.y));c.rotate(s.a);
  if(full&&trailOn(c)){
   c.save();c.globalAlpha*=fxOpacity(c);
   if(g===10)PixelFire.fire(c,-8,5,t,.88,true);
   else for(let i=0;i<3;i++){
    const u=mod(t*4+i*.33,1),size=Math.round(4*(1-u));
    c.globalAlpha*=.72;box(c,-9-u*15,Math.round(sin(i*4+t*12)*3)-size/2,size+1,size,col)
   }
   c.restore();light(c,0,0,17,col,.48*flashLevel(c))
  }
  if(twist)c.rotate(t*(g===9?26:9));
  pic(c,bullets[g],0,0,g===12?1+s.hits.length*.31:g===1?.71:g===10?1.24:1);
  c.restore()
 }
 return {gun,vehicle,bullets,shot}
})();
