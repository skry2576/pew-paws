// Tiny radio-controlled machines. One shared axis per axle, muzzle or rotor.
// The icons and moving squadron use exactly the same masters.
const Garage=(()=>{
 const dark='#21182f',steel='#564d69',grey='#92889c',silver='#d8d5cf',
  pane='#195575',sky='#52cfeb',ice='#cbf5f9',olive='#577048',leaf='#a1be57',lime='#d7e97d',
  rust='#913644',red='#e65139',orange='#ff9353',sand='#e7b760',tan='#a2643f',cream='#fff0b6';
 const names=['Барсук','Броневик','Рельс','Гром','Катушка','Сокол','Шершень','Полюс','Стриж','Пила'];
 const cache=new Map();
 function sprite(g,f=0,shoot=false){
  const n=g%10,idx=g*12+f+(shoot?6:0);
  if(cache.has(idx))return cache.get(idx);
  const hue=g>=10?schools[schoolOf(4,g)][1]:[leaf,sand,sky,red,'#60f7dc','#ed73cb',gold,ice,'#ff9958',lime][n];
  const recoil=shoot?2:0,air=n===5||n===6||n===8;
  const art=pixels(56,40,(R,E,L,P,S)=>{
   const paw=(x,y,c=ivory)=>{
    R(x-2,y,5,2,c);R(x-1,y-1,3,3,c);R(x-3,y-2,1,1,c);
    R(x+2,y-2,1,1,c);R(x-1,y-3,2,1,c)
   };
   function paneAt(x,y,w=9,h=6){
    P(dark,x+2,y,x+w-2,y,x+w+1,y+h,x,y+h);
    P(pane,x+3,y+1,x+w-3,y+1,x+w-1,y+h-1,x+2,y+h-1);
    P(sky,x+3,y+1,x+w-3,y+1,x+w-2,y+3,x+3,y+3);
    L(x+4,y+1,x+3,y+3,ice)
   }
   function tire(x,y,r){
    E(x,y,r,r,dark);E(x,y,r-1,r-1,steel);E(x,y,r-2,r-2,dark);
    E(x,y,r-3,r-3,grey);R(x-1,y-1,2,2,hue);R(x+(f%3)-2,y-2,2,1,cream)
   }
   function treads(x=8,z=43,y=30){
    P(dark,x,y-3,x+3,y-5,z-3,y-5,z,y-2,z,y+2,z-5,y+6,x+5,y+6,x,y+1);
    P(steel,x+1,y-2,x+4,y-4,z-3,y-4,z-1,y,z-5,y+4,x+5,y+4,x+2,y+1);
    for(let j=x+6;j<z-2;j+=6){E(j,y,3,3,dark);E(j,y,2,2,grey);R(j-1,y-1,2,2,steel)}
    for(let j=x+5+(f%3);j<z-5;j+=3)R(j,y+4,2,1,grey)
   }
   function beam(x,y,w,h,c,l=cream){
    R(x,y,w,h,dark);R(x+1,y+1,w-2,h-2,c);R(x+2,y+1,w-4,1,l)
   }
   function cannon(x,y,w,col=hue){
    beam(x,y,w,5,steel,silver);beam(x+w-6,y-1,7,7,col);
    R(x+w-1,y+1,2,3,ink);R(x+5,y,3,4,grey);R(x+5,y,3,1,ivory)
   }
   function lightAt(x,y){
    R(x-1,y-1,5,5,dark);R(x,y,3,3,orange);R(x+1,y,2,2,cream)
   }
   const flag=(x,y)=>{L(x,y+12,x,y,dark);R(x,y,2,2,red);P(hue,x-1,y+2,x-6,y+1,x-8,y+4,x-1,y+5)};
   const rotor=(x,y,s)=>{
    const dx=Math.round([1,.62,.17,.62][f%4]*s),dy=[0,1,2,-1][f%4];
    L(x-dx,y-dy,x+dx,y+dy,steel,2);L(x-dx,y-dy,x+dx,y+dy,silver);
    R(x-dx,y-dy,2,2,hue);R(x+dx,y+dy,2,2,hue);
    R(x-2,y-1,5,4,dark);R(x-1,y-1,3,2,grey)
   };
   if(n===0||n===2||n===7){
    treads();flag(15,7);
    P(olive,7,25,12,19,36,19,46,24,42,28,9,28);
    R(13,20,23,4,n===7?grey:leaf);R(11,23,28,1,cream);R(22,25,10,2,dark);
    for(let j=10;j<41;j+=6)R(j,25,3,2,n===7?ice:olive);
    P(dark,13,21,15,12,19,10,30,10,34,14,34,22);
    const x=19-recoil;
    if(n===2){
     beam(x-3,11,19,11,steel);
     for(let j of [11,16]){beam(x+10,j,24,4,grey,sky);R(x+29,j+1,3,2,hue)}
     R(x+8,15,22,1,ice);R(x-2,7,5,4,steel);R(x-2,7,5,2,hue);
     for(let j=0;j<3;j++)R(x+j*4,14,2,5,hue)
    }else if(n===7){
     R(x-2,12,14,9,pane);cannon(x+7,12,17,sky);
     for(let j of [-1,1]){
      P(pane,x+4,15,x-6,9+3*j,x-4,16+5*j,x+4,19);
      P(ice,x+3,16,x-5,10+3*j,x-2,16+5*j)
     }
     for(let j=0;j<4;j++){R(x+12+j*3,10,2,10,sky);R(x+12+j*3,11,1,7,ice)}
     E(x+24,14,4,4,pane);E(x+24,14,3,3,ice);E(x+25,14,2,2,hue)
    }else{
     cannon(x+9,13,21,leaf);
     P(olive,x-5,20,x-2,11,x+8,11,x+13,15,x+12,20);
     P(hue,x-4,17,x-2,12,x+8,12,x+11,15,x+10,17);
     R(x-1,11,9,2,lime);beam(x,7,8,5,olive);R(x+6,9,2,2,sky);paw(x+2,17)
    }
    lightAt(39,23);R(9,23,3,2,red)
   }else if(n===1||n===3){
    flag(10,7);
    const rocket=n===3;
    P(rocket?rust:tan,6,27,7,18,24,18,29,12,37,12,42,20,48,22,48,28,43,31,8,30);
    R(8,19,29,8,hue);R(9,20,14,1,cream);
    paneAt(27,12,13,8);R(32,13,2,8,dark);
    R(27,22,10,6,rocket?red:sand);paw(31,25);lightAt(44,23);
    if(rocket){
     L(11,21,24,12,steel,3);
     for(let j=2;j>=0;j--){
      const y=6+j*4;
      P(dark,5,y+5,22,y-2,29,y-1,26,y+3,6,y+10);
      P(silver,7,y+6,23,y,27,y-1,25,y+2,7,y+8);
      P(hue,21,y+1,28,y-1,25,y+2,23,y+3);
      L(9,y+7,20,y+3,steel)
     }
    }else{
     beam(9,12,13,9,tan);R(13,9,6,4,steel);cannon(16-recoil,8,13,sand);
     R(10,16,10,2,steel);R(12,16,4,1,sky);R(7,24,19,3,tan)
    }
    for(let x of rocket?[11,22,38]:[15,38])tire(x,30,6)
   }else if(n===4){
    for(let z of [-1,1])for(let j=0;j<2;j++){
     const x=25+z*(9+j*6),y=26+(j?2:0),lift=(j===f%2?2:0);
     L(24,20,x,19+j*2,steel,4);L(x,20+j*2,x+z*4,y+4-lift,grey,3);
     R(x+z*4-1,y+4-lift,7,3,dark);R(x+z*4,y+3-lift,4,2,leaf);
     E(x+1,22+j*2,3,3,dark);E(x+1,22+j*2,2,2,hue)
    }
    E(26,20,12,8,steel);E(26,18,9,6,pane);R(20,16,12,3,sky);R(24,16,4,2,ice);
    for(let x of [18,32]){
     R(x-1,6,5,10,grey);
     for(let j=0;j<3;j++)beam(x-3,8+j*3,9,4,hue);
     E(x+1,6,4,4,pane);E(x+1,5,3,3,hue);R(x,3,2,2,ivory)
    }
    S(ice,21,6,25,4+f%3,26,7,30,5);paw(26,23)
   }else if(n===5){
    P(red,4,20,6,8,12,10,18,16,37,15,49,19,50,22,34,25,17,24);
    P(rust,15,17,22,6,28,5,32,18);P(hue,19,16,24,7,27,7,28,15);
    paneAt(23,10,15,7);R(10,18,30,2,silver);R(18,22,23,3,rust);R(42,18,4,7,sand);
    P(steel,23,20,38,20,25,33,14,33);P(hue,22,21,33,21,24,31,16,31);paw(23,28);
    const r=[10,6,2,6][f%4];R(47,21-r,2,2*r,grey);R(47,21-r,2,2,ivory);R(47,20+r,2,2,ivory);E(48,21,3,3,gold)
   }else if(n===6){
    P(olive,4,19,4,9,8,9,13,17,24,17,23,22,6,21);R(6,13,2,7,hue);
    L(20,30,43,30,grey,2);L(19,30,22,24,dark,2);L(37,30,39,23,dark,2);
    E(30,20,14,9,olive);E(29,18,12,7,leaf);R(34,14,6,2,lime);
    P(pane,31,14,38,14,43,19,43,23,31,22);L(32,15,38,15,ice);L(38,16,41,19,sky,2);
    L(34,16,35,21,sky);R(43,21,4,3,steel);lightAt(41,24);
    R(28,7,3,7,steel);beam(19,10,14,5,olive);paw(25,20);
    beam(19,23,17,6,steel);R(33,25,9,2,grey);R(37,24,2,4,hue);
    rotor(29,6,22);E(6,15,4,4,grey);L(3,14+f%3,9,16-f%3,hue,2)
   }else if(n===8){
    for(let x of [11,38]){
     R(x-1,9,3,12,steel);L(x,17,23,21,grey,3);rotor(x,8,9);
     beam(x-4,12,10,6,hue);beam(x-2,22,13,5,steel);R(x+9,23,2,3,orange)
    }
    E(25,20,12,8,steel);E(25,18,10,7,hue);R(18,12,12,2,cream);
    beam(20,16,16,7,dark,steel);R(23,18,9,3,sky);R(26,18,3,2,ice);
    E(25,26,4,4,dark);E(25,26,2,2,red)
   }else{
    treads(6,33);P(olive,6,26,9,14,19,11,30,21,33,27);paneAt(9,12,13,8);paw(16,24);
    beam(18,20,19,6,tan);E(37,21,11,11,steel);
    for(let j=0;j<8;j++){
     const a=j*TAU/8+f*.21,x=37+Math.round(10*cos(a)),y=21+Math.round(10*sin(a));
     P(silver,37,21,x,y,x+Math.round(5*cos(a+.7)),y+Math.round(5*sin(a+.7)),37+Math.round(10*cos(a+.5)),21+Math.round(10*sin(a+.5)))
    }
    E(37,21,9,9,dark);E(37,21,8,8,grey);E(37,21,6,6,hue);E(37,21,3,3,steel);R(36,20,2,2,ivory)
   }
   if(g>=10){
    const depth=Math.floor(g/10),x=air?18:10;
    for(let j=0;j<depth;j++){R(x+j*3,air?21:26,2,3,dark);R(x+j*3,air?21:26,1,2,hue)}
   }
  });
  cache.set(idx,art);return art
 }
 const chest=Array.from({length:5},(_,i)=>pixels(40,38,(R,E,L,P,S)=>{
  const y=15-i*2;
  E(20,31,17,3,'#5c3449');
  P('#612b46',5,17,34,17,34,30,30,33,8,33,5,30);R(6,19,27,9,'#aa4248');R(10,21,18,6,'#de6344');
  R(6,27,28,3,'#57203c');R(8,28,24,1,'#ff9e39');
  for(const x of [7,28]){
   R(x-1,18,5,12,tan);R(x,19,3,10,gold);R(x,19,1,8,cream);
   R(x-1,23,4,2,rust);R(x,23,2,1,ivory)
  }
  R(5,17,30,3,tan);R(6,17,28,1,ivory);
  if(i){R(7,y,26,18-y,gold);R(9,y,22,17-y,cream);R(14,y,12,17-y,ivory)}
  P('#683043',4,y+1,4,y-4,8,y-9,31,y-9,35,y-4,35,y+1);
  R(6,y-4,28,5,'#be4346');R(9,y-8,22,3,'#e95740');R(10,y-8,20,2,orange);
  for(const x of [7,28]){P(gold,x,y,x,y-5,x+2,y-8,x+5,y-8,x+3,y-5,x+3,y);R(x+1,y-5,1,5,ivory)}
  R(4,y,32,3,gold);R(5,y,30,1,cream);
  const z=y+2;
  E(20,z,6,6,rust);E(20,z,5,5,gold);E(20,z,4,4,cream);E(20,z,2,2,dark);R(19,z+1,3,3,dark);
  R(16,z-3,2,2,ivory)
 }));
 function draw(c,o,t,full=true,scale=1,current=false){
  const g=o.g||0,n=g%10,a=o.a||0,kick=clamp((o.pop||0)*8,0,1);
  const air=current&&g>=10?g===14:n===5||n===6||n===8;
  const f=mod(Math.floor(t*(air?16:10)+g),4);
  const v=scale*(o.reserve?.68:o.escort?.75:.94);
  const x=Math.round(o.x-2*kick*cos(a)),y=Math.round(o.y+(air?-9+Math.round(2*sin(6*t+n)):0));
  oval(c,o.x,o.y+12,18*v,4*v,'#140e2f75');
  pic(c,current&&g>=10?FieldArt.vehicle(g,f,kick>.48):sprite(g,f,kick>.48),x,y,v,cos(a)<0);
  if(kick>0){
   const dx=cos(a),dy=sin(a),q=x+dx*22*v,z=y+dy*13*v;
   c.save();c.globalAlpha*=fxOpacity(c);light(c,q,z,28*v,'#ffae51',.75*kick*flashLevel(c));
   if(full){
    c.translate(q,z);c.rotate(a);c.scale(v*kick,v*kick);
    box(c,-2,-4,12,9,orange);box(c,3,-7,3,15,gold);box(c,1,-2,16,5,ivory)
   }
   c.restore()
  }
 }
 function crate(c,o,t){
  const h=3*sin(4*t+o.x),y=o.y+h;
  oval(c,o.x,o.y+20,21,6,'#24173988');
  light(c,o.x,y,47,'#ffa836',.68+.18*sin(t*4));
  pic(c,chest[0],o.x,y,1.33);
  for(let j=0;j<3;j++){
   const z=(t*.87+.33*j)%1,x=o.x+Math.round(sin(j*12+z*2)*22);
   box(c,x-1,y-8-25*z,3,7,gold);box(c,x-3,y-6-25*z,7,3,ivory)
  }
 }
 return {draw,crate,chest,sprite,names}
})();

function drawFormation(c,p,t,behind){
 if(!p.escorts||p.preview)formColumn(p,t);
 for(const group of [p.escorts,p.ws,p.reserves||[]])for(const o of group){
  if((o.y<p.y-7)!==behind||!Number.isFinite(o.x))continue;
  c.save();
  if(o.reserve)c.globalAlpha*=clamp(o.life*2,.1,1);
  Garage.draw(c,o,t,trailOn(c),1,p.armory);
  if(o.reserve){
   box(c,o.x-12,o.y+15,24,4,'#1b142c');
   box(c,o.x-11,o.y+16,Math.ceil(22*o.life/reserveSpan(p)),2,'#ffcd60')
  }
  c.restore()
 }
}
