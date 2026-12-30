// Native 80 × 80 pose renderer. Each frame is generated locally, once.
const Wardrobe=(()=>{
const black='#220e2b',cache=new Map(),palette=new Map();
function color(code){
 if(typeof code==='number')return code;
 if(!code)return 0;
 if(palette.has(code))return palette.get(code);
 if(!/^#[a-f\d]{6}$/i.test(code))throw Error('Invalid colour '+code);
 const n=(Number.parseInt(code.slice(1),16)*256+255)>>>0;palette.set(code,n);return n
}
function path(s){
 if(Array.isArray(s))return s;
 if(cache.has(s))return cache.get(s);
 const a=s.match(/[-+]?(?:\d*\.)?\d+|[QCLMZ]/gi);
 let i=0,x=0,y=0,v=[];
 const pt=(a,b)=>{if(!Number.isFinite(a+b))throw Error('Invalid path '+s+' at '+i);x=a;y=b;v.push(x,y)};
 while(i<a.length){
  let k=a[i];
  if(k==='Q'||k==='C'){
   i++;let x0=x,y0=y,x1=+a[i++],y1=+a[i++],x2=+a[i++],y2=+a[i++],x3,y3;
   let c=k==='C';if(c){x3=+a[i++];y3=+a[i++]}
   for(let j=1;j<=12;j++){const t=j/12,u=1-t;
    if(c)pt(u*u*u*x0+3*t*u*u*x1+3*t*t*u*x2+t*t*t*x3,u*u*u*y0+3*t*u*u*y1+3*t*t*u*y2+t*t*t*y3);
    else pt(u*u*x0+2*u*t*x1+t*t*x2,u*u*y0+2*u*t*y1+t*t*y2)
   }
  }else if(k==='Z'){i++;pt(v[0],v[1])}
  else if(k==='M'||k==='L')i++;
  else pt(+a[i++],+a[i++])
 }
 cache.set(s,v);return v
}
function raster(w,h){return {w,h,data:new Uint32Array(w*h)}}
function pen(b,x0=0,y0=0,unit=8,bx=b.w/2,by=b.h-8){
 let ox=bx-x0/unit,oy=by-y0/unit,ang=0,cx=1,sy=0;
 const {w,h,data}=b;
 const at=(x,y)=>[ox+(cx*x-sy*y)/unit,oy+(sy*x+cx*y)/unit];
 function disk(q,x,y,rx,ry){
  if(!(rx>0&&ry>0))return;
  const yMin=Math.max(0,Math.ceil(y-ry)),yMax=Math.min(h-1,Math.floor(y+ry));
  for(let j=yMin;j<=yMax;j++){
   const d=rx*Math.sqrt(Math.max(0,1-((j-y)/ry)**2));
   const l=Math.max(0,Math.ceil(x-d-.0001)),r=Math.min(w,1+Math.floor(x+d+.0001));
   if(l<r)data.fill(q,j*w+l,j*w+r)
  }
 }
 function e(f,x,y,rx,ry=rx,edge=black,t=12){
  const [a,c]=at(x,y),s=edge?t*.5:0;
  if(edge)disk(color(edge),a,c,(rx+s)/unit,(ry+s)/unit);
  disk(color(f),a,c,(rx-s)/unit,(ry-s)/unit)
 }
 const o=(f,x,y,rx,ry=rx)=>e(f,x,y,rx,ry,null);
 function stroke(q,r,xy,close){
  for(let i=close?0:2;i<xy.length;i+=2){
   const j=i===0?xy.length-2:i-2,x=xy[j],y=xy[j+1],u=xy[i],v=xy[i+1];
   const a=u-x,b=v-y,mag=a*a+b*b;
   let l=Math.max(0,Math.ceil(Math.min(x,u)-r)),k=Math.min(w-1,Math.floor(Math.max(x,u)+r));
   let m=Math.max(0,Math.ceil(Math.min(y,v)-r)),n=Math.min(h-1,Math.floor(Math.max(y,v)+r));
   for(let yy=m;yy<=n;yy++)for(let xx=l;xx<=k;xx++){
    let f=mag?Math.max(0,Math.min(1,((xx-x)*a+(yy-y)*b)/mag)):0;
    if((xx-x-f*a)**2+(yy-y-f*b)**2<=r*r+.00001)data[yy*w+xx]=q
   }
  }
 }
 function geom(points){
  const raw=path(points),xy=[];
  for(let i=0;i<raw.length;i+=2){xy.push(ox+(cx*raw[i]-sy*raw[i+1])/unit,oy+(sy*raw[i]+cx*raw[i+1])/unit)}
  return xy
 }
 function s(f,points,edge=black,t=12){
  const xy=geom(points),q=color(f);
  let min=h,max=0;
  for(let i=1;i<xy.length;i+=2){if(xy[i]<min)min=xy[i];if(xy[i]>max)max=xy[i]}
  for(let y=Math.max(0,Math.ceil(min));y<=Math.min(h-1,Math.floor(max));y++){
   const cuts=[];
   for(let i=0,j=xy.length-2;i<xy.length;j=i,i+=2){
    const a=xy[i+1],b=xy[j+1];
    if((a>y)!==(b>y))cuts.push(xy[i]+(y-a)*(xy[j]-xy[i])/(b-a))
   }
   cuts.sort((a,b)=>a-b);
   for(let i=0;i+1<cuts.length;i+=2){
    const l=Math.max(0,Math.ceil(cuts[i]-.0001)),r=Math.min(w,Math.floor(cuts[i+1]+.0001)+1);
    if(r>l)data.fill(q,y*w+l,y*w+r)
   }
  }
  if(edge)stroke(color(edge),t/2/unit,xy,true)
 }
 const f=(v,p)=>s(v,p,null),l=(v,t,p)=>stroke(color(v),t/2/unit,geom(p),false);
 function box(v,x,y,dx,dy,edge=null,t=12){
  if(ang||edge)return s(v,[x,y,x+dx,y,x+dx,y+dy,x,y+dy],edge,t);
  const [ix,iy]=at(x,y),q=color(v),a=Math.max(0,Math.round(ix)),b=Math.min(w,Math.round(ix+dx/unit));
  for(let j=Math.max(0,Math.round(iy));j<Math.min(h,Math.round(iy+dy/unit));j++)if(a<b)data.fill(q,j*w+a,j*w+b)
 }
 function line(v,t,...a){l(v,t,a)}
 function band(v,t,p,ed=black,border=11){const xy=geom(p);stroke(color(ed),(t/2+border)/unit,xy,false);stroke(color(v),t/2/unit,xy,false)}
 function move(x,y,draw,r=0,px=0,py=0){
  const sav=[ox,oy,ang,cx,sy],[a,b]=at(px+x,py+y);
  ang+=r;cx=Math.cos(ang);sy=Math.sin(ang);
  ox=a-(px*cx-py*sy)/unit;oy=b-(sy*px+cx*py)/unit;
  draw();[ox,oy,ang,cx,sy]=sav
 }
 function dot(v,x,y,dx=1,dy=dx){
  const [ix,iy]=at(x,y),a=Math.round(ix-(dx-1)*.5),b=Math.round(iy-(dy-1)*.5);
  for(let j=b;j<b+dy;j++)if(j>=0&&j<h&&a<w&&a+dx>0)data.fill(color(v),j*w+Math.max(0,a),j*w+Math.min(w,a+dx))
 }
 return {s,f,l,e,o,box,line,band,move,dot,at,unit}
}

// Coordinates use the original character turnaround sheets as drawing units.
// The sole lands on row 72. The two gun grips are drawn in the arena.
const LOOKS={
 0:['Алый шарф','Полумесяц','Тигрица','Авиатор','Киберкошка'],
 1:['Молния','Механик','Звёздочка','Ночной спринт','Бит'],
 2:['Красный пояс','Чемпион','Высокий удар','Росток','Сакура'],
 4:['Корги','Овчарка','Далматин','Бульдог','Ретривер']
};
const origins={0:[270,620,995,1350,1710],1:[250,623,960,1340,1694],2:[208,588,958,1330,1700],4:[262,620,965,1327,1687]};
const bases=[629,640,669,610,632];
const K='#230e2b',eyes='#210a26',cream='#fff3f2',pale='#edd7e2',white='#fffafa',peach='#ff8aa3',rose='#e95381',milk='#fff0dc',
 grape='#422b51',coal='#30233f',coalLo='#21172f',coalHi='#51415d',gold='#ffd029',lightGold='#fff58d',amber='#e79125';
function details(d,m){
 const {s,f,e,o,l,line,dot,box,band,move}=d;
 function eye(x,y,col=eyes,wink=false,rx=11,ry=19){
  if(wink||m.blink){l(col,12,[x-13,y+2,x+3,y-5,x+13,y+2]);return}
  if(rx>=10&&rx<13&&ry>=16){
   dot(col,x,y,3,3);dot(col,x,y,1,5)
  }else o(col,x,y,rx,ry)
 }
 function cheek(x,y,r=13){o(peach,x,y,r,r*.86);if(r>=12)dot('#ffb2ba',x-3,y-4,2,1)}
 function smile(x,y,col=eyes,k=1){
  if(k>.9&&k<1.1){
   dot(col,x,y);dot(col,x-24,y);dot(col,x+24,y);dot(col,x-12,y+8,2,1);dot(col,x+12,y+8,2,1)
  }else l(col,9*k,[x-17*k,y,x-14*k,y+7*k,x-8*k,y+7*k,x,y+1*k,x+7*k,y+7*k,x+13*k,y+7*k,x+17*k,y])
 }
 function mouth(x,y,size=1){
  let u=size;
  s(rose,[x-18*u,y-3*u,x-13*u,y+18*u,x-5*u,y+24*u,x+6*u,y+24*u,x+13*u,y+19*u,x+18*u,y-4*u],K,8);
  o('#ff8b9b',x,y+14*u,10*u,7*u);smile(x,y-8*u,K,1.12*u)
 }
 function star(x,y,r,col=gold,ed=K){
  let a=[];for(let j=0;j<10;j++){let v=j*Math.PI/5-1.57,q=r*(j%2?.56:1);a.push(x+Math.cos(v)*q,y+Math.sin(v)*q)}
  s(col,a,ed,10);dot(lightGold,x-3,y-7,2,1)
 }
 function lens(x,y,main,shade,bright,w=38){
  e(shade,x,y,w,w*.87,K,12);e(main,x,y,w-10,w*.87-10,K,8);
  o(bright,x-6,y-5,w*.52,w*.39);dot(white,x-8,y-9,2,1);dot(white,x-14,y-3,1,1)
 }
 function paw(x,y,c,r=24,shade=null){
  m.anchor('hands',x,y);
  e(c,x,y,r,r*.93,K,10.8);
  if(shade)l(shade,8,[x-r*.54,y+r*.38,x-r*.26,y+r*.61,x+r*.31,y+r*.6])
 }
 function stripe(x,y,accent,du=0){
  l(accent,11,[x+11,y-25,x-4,y-12,x-12,y+7,x-12,y+19]);
  if(du)l(accent,8,[x+24,y-21,x+8,y-7,x+1,y+11,x+2,y+20])
 }
 return {eye,cheek,smile,mouth,star,lens,paw,stripe}
}
// One stride comprises two footfalls. The numbers describe one side in
// contact, compression, push-off, heel recovery and forward reach. The
// other side starts halfway through the cycle. Positions are in pixels.
const runFrames=16,rest=runFrames;
const travel=[6,4,2,0,-2,-4,-6,-7,-7,-6,-5,-3,-1,2,5,7];
const clearance=[0,0,0,0,0,0,1,2,4,5,6,6,5,4,3,1];
const roll=[0,0,0,0,.03,.11,.24,.37,.46,.48,.40,.28,.11,-.09,-.20,-.16];
const reach=[-5,-6,-6,-5,-3,-1,2,4,5,6,6,5,3,1,-2,-4];
const bounce=[1,0,0,1,2,3,3,2];
const gaitFrames=new Map();
function gait(h,pose){
 const id=h*(runFrames+3)+pose;
 if(gaitFrames.has(id))return gaitFrames.get(id);
 const running=pose<runFrames,phase=running?pose*Math.PI/8:0;
 const stride=[.55,.88,.67,.7,.62][h],power=[.72,.92,.62,.6,.68][h];
 const lift=running?-Math.round(1+bounce[pose%8]*power*.8):pose===rest+1?-1:0;
 const lag=running?Math.round(-1.55*Math.cos(phase*2-.7)):pose===rest+1?-1:0;
 const turn=running?Math.round(Math.cos(phase-.8)):0;
 function limb(j){
  const f=(pose+(j===1?0:8))%16;
  if(!running)return {dx:0,dy:0,angle:0,arm:0,sweep:0,heel:0};
  const arm=reach[f]/6,heel=clearance[f]/6;
  // A three-quarter view foreshortens the far foot on its way back.
  const depth=travel[f]*(travel[f]*j<0?.46:1);
  return {dx:Math.round(stride*depth+j*heel*2),dy:-Math.round(clearance[f]*power),
   angle:roll[f]*power,arm,sweep:Math.cos((f-1)*Math.PI/8),heel:clearance[f]/6}
 }
 const far=limb(1),near=limb(-1);
 const state={running,phase,lift,lag,turn,leg:j=>j>0?far:near};
 gaitFrames.set(id,state);return state
}
// A bent upper arm drives a shorter forearm. Both end in a solid cuff,
// even at the rear extreme. The wrist leads the elbow on the return.
function runningPaws(d,m,b,center,style){
 const {band,l,line,e,o}=d;
 const {h,v,leg}=m,big=h===2;
 const [base,lit,trim,tip]=wool[h][v];
 const {shoulder,span,y,reach,radius,bend}=style;
 for(const j of [1,-1]){
  const {arm,sweep}=leg(j),x=center+j*span;
  const a=x+j*13-Math.round(sweep*reach*.32);
  const bY=y+Math.round((1-sweep*sweep)*13-sweep*7);
  const px=x+Math.round((arm*(j<0?.92:.6)+.17)*reach);
  const py=y+Math.round((.54-arm*1.15-arm*arm*.28)*bend);
  const width=radius*1.84;
  const linework=[x,shoulder,a,bY,px,py];
  band(base,width,linework,K,big?12:10);
  l(lit,big?19:12,[x-4,shoulder+5,a-5,bY-7,px-4,py-10]);
  if(!big){
   // Trim lies perpendicular to the forearm, never across the face.
   const dx=px-a,dy=py-bY,z=Math.max(1,Math.hypot(dx,dy));
   const cx=px-dx*.45,cy=py-dy*.45,rx=dy*radius*.8/z,ry=-dx*radius*.8/z;
   if(z>19)line(trim,10,cx-rx,cy-ry,cx+rx,cy+ry);
   if(h===4&&v===0)line(gold,11,x-17,shoulder-6,x+18,shoulder-6)
  }
  b.paw(px,py,tip,radius,big?'#312237':tip===cream||tip===milk?pale:lit);
  if(big){
   for(let r of [-1,1])line(K,8,px+r*12,py+8,px+r*11,py+21);
   if(v===1&&j<0){o('#fb92a6',px+11,py+4,17,12);o('#ffadb9',px+8,py-11,7,6)}
  }else if(h===1||h===0)o(tip===cream?white:lit,px-6,py-10,9,4)
 }
}
// Foot offsets in body pixels, indexed by the equipped weapon. The leading
// foot follows the attack side. The sole still lands on the gait's contact row.
const footwork=[
 [0,0,0],[5,5,0],[1,4,1],[4,7,2],[6,2,0],[7,3,1],
 [1,6,2],[4,1,3],[3,6,0],[3,3,2],[6,6,1]
];
// Offset the leg endpoints by the weight transfer in the upper body.
// Each stance keeps its own planted feet, even when the sprite is mirrored.
const balance=[[0,0],[-2,1],[3,1],[1,1],[1,-1],[1,2]];
const formCount=(footwork.length-1)*balance.length+1;
function foothold(form,j,running){
 const stance=form?(form-1)%10+1:0,lean=form?Math.floor((form-1)/10):0;
 const [x,y]=balance[lean];
 const [back,front,depth]=footwork[stance];
 const span=running?.42:1;
 return {x:j*Math.round((j>0?front:back)*span)-x,y:(j>0?-Math.round(depth*span):0)-y}
}
function model(h,v,pose=rest,armed=false,form=0){
 const out=raster(80,80),u=8,X=origins[h][v],Y=bases[h],d=pen(out,X,Y,u,40,72);
 const state=gait(h,pose),{running:walking,phase:t,leg}=state;
 const m={h,v,X,Y,pose,armed,form,walking,t,leg,up:u*state.lift,blink:pose===rest+2,
  waft:state.lag*u,turn:state.turn*u};
 // Expose the endpoints in the exact transform that painted this frame.
 // Equipment follows the planted paw, including a high kick and a lean.
 out.joints={feet:[],hands:[]};
 m.anchor=(which,x,y,angle=0)=>{
  const [u,v]=d.at(x,y);
  out.joints[which].push({x:(u-40)*1.25,y:(v-40)*1.25-25,angle})
 };
 const b=details(d,m);
 if(h===0)catLook(d,m,b);
 else if(h===1)bunnyLook(d,m,b);
 else if(h===2)sumoLook(d,m,b);
 else if(h===4)dogLook(d,m,b);
 return out
}
function catLook(d,m,b){
 const {s,f,e,o,l,line,dot,box,band,move}=d,{eye,cheek,smile,lens,paw}=b;
 const {v,X:x,up,waft,walking,armed}=m,orange='#ffa34b',tan='#ac4a37',teal='#13bdba',mint='#60f2c3',
 grey='#59678f',hotpink='#fc6796',red='#ed2241',deep='#30243d',purple='#8536aa',violet='#ae48cd';
 const coats=[cream,deep,orange,cream,grey],sleeves=[cream,'#7c319a',orange,hotpink,'#393757'];
 const fore=[cream,'#362744',orange,cream,cream],toes=[cream,deep,milk,cream,cream];
 // Each tail has its own contour and offset from the supporting foot.
 move(m.turn,up,()=>{
  if(v===0){
   band(cream,48,'221 569 Q131 609 114 540');band(deep,41,'116 550 L113 534',K,9);
   l('#f4dce8',9,'127 571 Q171 588 196 566');
   move(0,waft,()=>{
    s('#c70c36','203 475 Q139 425 104 378 Q68 322 26 379 L57 370 Q79 383 99 413 Q139 468 203 481');
    s(red,'215 456 Q163 472 111 437 Q34 390 11 482 Q43 452 76 482 Q117 516 178 486 L215 491');
    f('#ff4760','24 451 Q53 412 105 444 L135 466 Q72 425 24 451')
   },-.0018*waft,204,469)
  }else if(v===1){
   band('#342441',26,'523 565 C456 605 459 540 485 500 C530 439 449 437 450 482');
   l('#55405c',8,'451 474 Q455 447 485 463');
   s('#642481','592 438 Q531 491 487 590 Q523 602 597 575 L720 587 L742 590 Q696 479 672 453');
   s(purple,'583 440 Q532 505 493 579 L486 598 L530 585 Q576 556 619 468',K,10);
   f(violet,'567 471 Q527 532 505 579 L526 571 Q554 518 586 491')
  }else if(v===2){
   band(orange,65,'967 554 C834 620 805 543 871 479');l(tan,17,'813 520 Q837 490 864 504');
   l(tan,16,'823 557 Q844 528 860 534');l(tan,14,'877 584 L886 558');
   l('#ffd68c',9,'837 481 Q856 454 874 459')
  }else if(v===3){
   band(cream,60,'1288 556 Q1198 601 1195 488');
   f('#ed9650','1165 495 Q1160 438 1208 461 Q1225 472 1222 500 L1197 487 L1186 499 L1174 491');
   f(deep,'1164 531 L1177 535 L1190 522 L1221 534 L1249 552 L1235 578 Q1180 577 1164 531')
  }else{
   band(grey,50,'1658 563 C1571 622 1543 516 1570 488');
   l(mint,14,'1543 500 Q1555 488 1585 501');l(mint,12,'1545 547 Q1560 522 1582 529');l(mint,12,'1580 577 L1597 557')
  }
 },-.0024*waft,x-69,549);
 for(let j of [1,-1]){
  const stride=m.leg(j),a=x+j*48+stride.dx*8,y=618+stride.dy*8;
  const knee=x+j*40+Math.round(stride.dx*3+stride.heel*24);
  band(coats[v],43,[x+j*40,555+up,knee,580+up-stride.heel*20,a-7,y-16]);
  move(0,0,()=>{
  m.anchor('feet',a,y-12,stride.angle);
  s(toes[v],[a-24,y-28,a+11,y-32,a+21,y-18,a+24,y-2,a+13,y+6,a-18,y+6,a-26,y-5]);
  line(v===1?'#4e355c':'#edd5df',8,a-14,y-3,a+11,y-3)
  },stride.angle,a,y-8)
 }
 move(m.turn,up,()=>{
  e(coats[v],x,516,88,85);
  if(v===0){
   s('#372139','179 449 Q169 486 195 527 L237 547 L309 528 L339 460 L316 436');
   s(red,'176 432 Q243 418 355 435 L352 468 Q279 493 195 470 L174 496 L159 477 L178 465');
   f('#fc4862','193 441 Q248 423 313 445 L288 461 Q243 439 196 461');l('#ad1537',10,'228 462 Q265 467 284 475')
  }else if(v===1){
   s('#5d287e','546 458 Q611 402 689 452 L730 573 Q647 613 537 582');
   l('#ad46cb',12,'589 471 L553 568 L628 576');l(deep,17,'623 482 L650 583');
   f(deep,'545 537 L679 540 L697 566 L554 560')
  }else if(v===2){
   e(milk,1004,538,52,62);band(deep,19,'945 455 L1063 567',K,7);
   box(teal,984,478,25,21,K,7);band('#2a213b',17,'906 539 Q972 580 1055 541',K,6)
  }else if(v===3){
   s(hotpink,'1263 467 L1308 423 L1407 436 L1443 506 L1447 592 L1383 591 L1385 554 L1348 554 L1340 595 L1250 592');
   box('#903156',1270,546,151,19,K,8);box('#fc87a3',1271,547,48,44,K,9);box('#d53a73',1276,550,37,14);dot(K,1294,557,1,1);
   box('#ffd379',1349,552,31,18,K,8)
  }else{
   s('#302748','1618 453 L1655 415 L1771 421 L1801 539 L1779 592 L1637 587 L1606 516');
   l(mint,16,'1621 456 L1665 438 L1699 482 L1746 485 L1787 442');
   box('#1e1b34',1631,539,157,38);box('#5b6292',1691,542,43,28,K,8);dot(mint,1714,557,3,1)
  }
  if(v===0){
   s(deep,'270 266 Q340 182 362 206 Q390 248 375 339');f('#fb899c','322 257 L351 231 L362 302');
   s(cream,'164 335 Q136 282 177 219 Q196 189 256 258 Q342 249 391 328 L404 354 L387 356 Q419 424 333 439 Q224 438 178 433 L147 415 L167 404 L127 377 L151 369 L130 353');
   f('#ff8794','172 311 Q159 285 188 234 L233 276');l('#bc3d62',9,'190 239 L225 272 L214 284');
   eye(261,369);eye(349,365);cheek(239,396);cheek(364,396);smile(309,389);
   line(K,10,194,377,219,382);line(K,9,197,404,217,399);line(K,9,379,382,401,378);line(K,10,378,401,399,409)
  }else if(v===1){
   s(deep,'504 329 Q493 253 520 212 Q535 191 607 252 L653 245 Q707 180 721 214 Q741 249 721 338');
   f('#ff8ba2','524 288 L533 230 L575 264');f('#ff8ba2','680 257 L709 228 L716 287');
   s('#8d33a9','488 379 Q561 236 639 237 Q701 238 760 328 Q793 365 748 410 L704 443 Q666 465 616 448 Q580 453 539 453 L489 430 Q449 414 488 379');
   f('#ac45bf','483 389 Q561 263 638 252 Q685 247 722 300 Q676 270 644 281 Q571 329 483 414');
   s('#342544','508 393 Q553 349 605 311 L666 275 Q720 301 753 362 L750 390 Q712 441 662 445 L620 433 L569 425 L520 417',K,12);
   f('#402a51','526 380 L645 300 L679 296 L600 356 L560 402');
   l('#59206a',13,'498 408 Q563 340 657 284 L705 307');
   o(gold,660,326,25,25);o('#342544',670,317,21,19);
   eye(607,371,gold,false,11,18);eye(699,369,gold,false,10,18);
   smile(651,392,'#fff1ee',1.04);
   line(cream,9,543,384,569,387);line(cream,9,545,410,568,404);
   line(cream,9,720,386,744,376);line(cream,9,723,401,735,405);
   s(purple,'538 425 Q581 420 627 443 Q700 427 714 440 L690 462 L650 465 L599 453 Q559 460 529 450');
   box(gold,635,445,37,31,K,9);dot(deep,654,461,2,1)
  }else if(v===2){
   s(orange,'878 388 L902 359 Q873 235 929 207 Q956 201 985 255 L1046 253 Q1088 178 1104 217 Q1127 266 1110 330 L1143 395 L1118 392 L1144 421 Q1116 452 1052 452 L968 458 L907 438 L869 405 L894 399');
   f('#ff8891','914 294 L930 235 L959 263');f('#ff879c','1066 252 L1094 232 L1108 290');
   l(tan,11,'916 286 L930 236 L956 265');l(tan,11,'1067 252 L1094 230 L1105 272');
   for(let k=0;k<3;k++)line(tan,14,995+30*k,259,1006+29*k,296);
   f(milk,'951 405 Q1041 353 1094 406 L1113 419 L1087 441 L1000 449 Q952 437 951 405');
   s(teal,'878 320 Q969 282 1107 299 L1128 326 L1063 323 Q955 326 875 368');
   s(teal,'884 321 Q816 356 804 366 Q789 319 823 304 L873 291 L811 273 L810 238 Q865 239 888 300');
   f('#0c908f','866 280 L882 291 L822 316');
   line(tan,12,1019,338,1020,350);line(tan,12,1055,335,1054,349);
   eye(987,374);l(K,15,'1072 380 L1097 361');smile(1041,398);cheek(959,402);cheek(1108,401);
   line(K,9,917,381,941,383);line(K,9,920,410,942,405);line(K,9,1122,375,1142,373);line(K,9,1120,403,1145,404)
  }else if(v===3){
   s(cream,'1225 350 L1239 321 Q1218 235 1250 205 Q1275 188 1330 246 L1380 246 Q1434 167 1456 224 L1467 318 L1491 366 L1480 373 L1500 396 Q1488 442 1409 453 L1313 451 L1245 430 L1212 407 L1230 394 L1208 371 L1234 375');
   f('#e69849','1232 313 L1234 253 L1254 205 L1274 211 L1314 246 L1296 321 Q1274 394 1222 378 L1245 357');
   f(deep,'1369 257 L1395 238 L1425 206 L1442 216 L1458 310 L1477 349 Q1448 319 1394 325');
   l(K,12,'1230 310 Q1221 225 1250 207 Q1270 185 1325 245');f('#ff96ac','1411 253 L1439 224 L1450 270');
   band(deep,18,'1229 334 L1324 289 L1448 289',K,8);
   lens(1330,294,'#f55991','#f8f7fe','#ff96bb',42);lens(1431,289,'#ef427e','#fff7fc','#ff94bc',37);
   eye(1344,375);eye(1435,370);cheek(1311,402);cheek(1457,396);smile(1395,395);
   line(K,10,1272,380,1298,386);line(K,10,1275,413,1295,408);line(K,10,1462,385,1492,380);line(K,10,1465,404,1492,418)
  }else{
   s(grey,'1585 329 Q1581 237 1609 207 Q1643 201 1683 248 L1754 246 Q1816 180 1829 214 L1843 328 L1860 355 L1840 359 L1857 397 Q1830 450 1764 451 L1682 453 L1622 444 L1585 423 L1566 399 L1593 394 L1574 375 L1599 370 L1566 339');
   s('#33e9e2','1606 306 L1615 246 L1655 277',K,10);s('#33e9e2','1785 267 L1815 235 L1820 290',K,10);
   s(cream,'1668 226 L1725 224 L1703 188 Q1757 192 1780 245 Q1792 272 1750 308 L1735 283 L1685 276 L1713 259 L1669 258 L1696 244');
   line('#9aabd0',10,1741,251,1751,279);
   f(cream,'1584 383 L1611 374 Q1646 362 1705 398 L1750 369 L1817 360 L1842 399 L1813 430 L1777 444 L1695 445 L1623 436 L1584 404 L1614 401');
   eye(1702,369);line(K,11,1684,350,1715,359);cheek(1673,403);
   dot(K,1751,378,2,1);smile(1753,397);
   box(deep,1812,322,49,60,K,12);dot(mint,1844,339,2,1);
   box('#269999',1761,339,71,58,K,10);box('#1dcec2',1770,347,54,42);
   dot('#adffe3',1798,368,4,1);dot('#adffe3',1798,368,1,3);dot(white,1779,353,2,1);
   line(K,9,1630,379,1655,385);line(K,9,1626,412,1653,406)
  }
  if(v===1){box(gold,637,446,34,29,K,8);dot(deep,653,461,2,1)}
  if(walking&&!armed)runningPaws(d,m,b,x,{shoulder:484,span:73,y:523,reach:40,radius:25,bend:26});
  if(!walking&&!armed)for(const j of [1,-1]){
   const a=x+j*78,b=522;
   band(sleeves[v],47,[x+j*55,471,a-10,b-16],K,11);
   if(v===2||v===4)line(v===2?teal:mint,13,a-29,b-17,a+1,b-26);
   else if(v===1||v===3)line(v===1?violet:'#fb9eb7',10,a-20,b-25,a-7,b-37);
   paw(a+4,b+4,fore[v],24,v===1?coalHi:pale)
  }
 })
}
function bunnyLook(d,m,b){
 const {s,f,e,o,l,line,dot,box,band,move}=d,{eye,cheek,smile,paw,lens,star}=b;
 const {v,up,waft,armed,walking}=m,ink='#39345b',dark='#2b2445',lime='#c4ee24',aqua='#03b5bd',sea='#027887',
 cobalt='#1d55bd',sky='#30b3ff',ice='#d0dcff',coral='#fc4560',red='#e22245',pink='#ff9fc1',tangerine='#ff851a',hazel='#e88969';
 const x=m.X-(v===1?12:v===3?30:0),Y=m.Y,coats=[cream,milk,pink,ink,ice],trim=[tangerine,aqua,coral,lime,sky],kit=['#213160',gold,red,ink,sky];
 move(m.turn,up,()=>{
  if(v===0)move(0,waft,()=>{
   s(tangerine,'157 369 Q97 347 44 334 L41 308 Q100 282 158 350');
   s(tangerine,'157 357 Q68 340 26 403 L62 421 Q101 378 148 378');line('#ffac25',10,46,402,63,388,98,373)
  },waft*.004,150,360);
  e(cream,x-(v===3?121:134),555+waft,38,41);l(pale,12,[x-(v===3?145:158),568+waft,x-(v===3?122:135),580+waft])
 });
 for(const j of [1,-1]){
  const stride=m.leg(j),kick=v===2&&j===1&&!walking;
  const a=x+j*(v===3?78:kick?85:54)+stride.dx*8,y=Y-22+stride.dy*8-(kick?41:0);
  const knee=x+j*46+Math.round(stride.dx*3+stride.heel*27);
  band(v===3?ink:coats[v],52,[x+j*39,541+up,knee,572+up-stride.heel*17,a-10,y-12]);
  if(v===3)line(lime,11,x+j*42,553+up,knee-6,568+up-stride.heel*17,a-23,y-20);
  move(a,y,()=>{
   m.anchor('feet',0,0,kick?-.54:stride.angle);
   s(trim[v],'-47 9 Q-41 -27 -14 -24 L14 -24 Q39 -22 44 4 L44 15 Q38 23 -38 19 Q-48 17 -47 9',K,11);
   f(white,'-41 7 L38 4 L39 12 L-39 13');line(white,9,-21,-9,-5,-7,3,-15);
   if(v===4)s(white,'-19 -16 Q-46 -48 -55 -43 Q-57 -31 -46 -25 L-55 -24 Q-48 -7 -25 -2',K,8)
  },kick?-.54:stride.angle)
 }
 move(m.turn,up,()=>{
  const dx=v===3?6:0;
  s(kit[v],[x-76,460,x+68,446,x+91,560,x+68,588,x-66,590,x-92+dx,555]);
  line(v===0?tangerine:v===1?amber:v===2?'#ff7a89':v===4?cobalt:dark,13,x-82,562,x,570,x+81,560);
  if(v===1||v===4||v===0){line(K,14,x+25,465,x+31,539,x+17,578);line(v===0?sky:aqua,8,x+25,465,x+31,539,x+17,578)}
  if(v===0){s(cream,'213 467 L297 466 L258 502');line(tangerine,12,212,484,204,545)}
  else{band(v===3?lime:kit[v],v===3?22:39,[x-67,471,x+9,481,x+67,478],K,10);
   if(v!==3)for(let i=-2;i<=2;i++)line(v===1?amber:v===4?cobalt:'#bf203f',8,x+27*i,468,x+27*i,488)}
  if(v===0){
   move(0,0,()=>{
    s(cream,'182 314 C132 262 75 188 138 154 Q237 124 244 313');
    f(peach,'209 303 C189 275 123 196 162 188 Q210 174 222 306')
   },waft*.004,210,314);
   move(0,0,()=>{
    s(cream,'268 310 C245 237 219 151 281 141 Q374 137 333 319');
    f(peach,'295 307 C291 271 261 185 292 179 Q343 174 315 304')
   },waft*.003,290,320);
   s(cream,'129 389 Q141 300 256 299 Q363 284 377 399 Q382 475 253 473 Q112 476 129 389');
   s(tangerine,'134 372 Q134 303 263 299 Q358 291 370 360 Q235 331 134 372');
   s('#ffe311','268 280 L304 282 L292 309 L310 311 L263 377 L270 327 L246 327',K,10);
   eye(232,393);eye(331,393);line(K,11,218,370,243,381);line(K,11,320,381,340,368)
  }else if(v===1){
   s(hazel,'485 370 Q497 265 614 273 Q728 260 754 391 Q753 464 621 455 Q481 464 485 370');
   f(milk,'495 405 L584 410 Q605 407 630 383 Q647 372 673 401 L744 405 Q717 456 633 449 L533 448');
   move(0,0,()=>{
    s(hazel,'528 359 C509 461 515 540 439 520 C363 495 433 380 508 307 Q537 282 556 289',K,11);
    f(milk,'511 392 Q508 501 471 502 Q429 499 511 392');l(hazel,20,'543 302 L518 327 L516 358');
    l(K,12,'526 350 L519 385')
   },waft*.005,516,349);
   move(0,0,()=>{
    s(hazel,'707 317 C781 379 845 494 763 520 Q697 524 708 438 Q745 425 707 317',K,12);
    f(milk,'729 405 C763 441 786 501 751 503 Q724 495 719 443 L732 420')
   },-waft*.005,710,341);
   band(sea,17,'510 346 Q615 228 731 344',K,10);lens(576,302,aqua,'#43e8d7','#9cffff',44);lens(684,301,aqua,'#43e8d7','#9cffff',41);
   eye(587,384);eye(683,384)
  }else if(v===2){
   move(0,0,()=>{
    s(pink,'868 317 C828 269 761 135 852 124 Q923 119 926 308');
    f(milk,'881 299 C840 210 837 177 868 174 Q900 174 907 304')
   },waft*.004,879,309);
   s(pink,'822 391 Q841 278 958 296 C953 154 1086 192 1093 258 Q1100 339 1024 286 L1008 309 Q1105 453 997 460 L905 459 Q810 458 822 391');
   f(milk,'838 404 L909 413 L949 394 Q977 367 1014 400 L1058 414 Q1032 468 869 448 L843 432');
   f(milk,'978 301 L994 251 L1018 293 L995 292');line(K,11,996,254,1003,275,1029,296);
   star(885,317,54);eye(925,386);eye(1024,387,eyes,true)
  }else if(v===3){
   move(0,0,()=>{
    s(ink,'1380 322 Q1344 229 1221 196 C1145 183 1134 256 1201 265 Q1298 274 1342 329');
    l(lime,19,'1240 206 Q1218 230 1215 255');l(lime,15,'1275 217 Q1253 240 1243 266')
   },waft*.004,1354,314);
   s(ink,'1240 392 Q1258 290 1360 301 Q1462 303 1476 408 Q1487 494 1352 485 Q1224 476 1240 392');
   f(cream,'1244 425 L1342 428 Q1375 387 1416 417 L1471 429 Q1452 492 1320 473 L1279 462');
   move(0,0,()=>{
    s(ink,'1328 308 C1279 282 1125 278 1109 344 C1106 429 1221 359 1290 345',K,12);
    f(ink,'1267 322 L1325 301 L1366 335 L1297 364 L1295 344 L1266 339');
    l('#4c466e',9,'1131 328 Q1183 286 1286 300')
   },waft*.004,1294,319);
   eye(1338,398,lime);eye(1433,398,lime)
  }else{
   move(0,0,()=>{
    s(ice,'1587 319 Q1515 144 1609 125 Q1707 116 1637 305');
    f(peach,'1603 302 Q1574 174 1618 173 Q1657 170 1621 294')
   },waft*.004,1610,304);
   move(0,0,()=>{
    s(ice,'1667 285 Q1727 151 1846 244 Q1892 325 1810 305 L1737 277 L1714 316');
    f(peach,'1699 271 Q1747 219 1792 293 L1756 285 L1728 291')
   },-waft*.004,1702,284);
   s(ice,'1568 388 Q1571 274 1694 270 Q1795 282 1810 404 C1817 487 1589 503 1568 418');
   f(cream,'1590 409 Q1649 307 1702 364 L1738 366 Q1785 325 1799 402 Q1812 463 1692 462 Q1594 465 1590 409');
   band(cobalt,24,'1562 394 Q1570 259 1712 291',K,10);
   s(cream,'1649 317 Q1673 273 1735 269 L1722 292 Q1769 284 1752 327 L1737 326 L1745 345 L1715 340 Q1701 366 1665 335',K,10);
   e(cobalt,1575,399,50,56);e('#287aec',1561,399,42,51,K,10);
   f(white,'1538 372 L1587 397 L1577 415 L1552 418 L1548 407 L1567 406 L1541 397 L1540 390 L1568 396 L1538 381');
   eye(1671,392);eye(1764,392)
  }
  let fx=[286,640,977,1392,1720][v],fy=[404,389,396,410,402][v];
  f(peach,[fx-12,fy-5,fx+12,fy-5,fx,fy+9]);smile(fx,fy+16);
  cheek(fx-69,fy+20);cheek(fx+61,fy+20);
  if(v===2&&!walking&&!armed)move(1049,598,()=>{
   s(coral,'-46 11 Q-40 -22 -12 -22 L15 -22 Q43 -21 42 13 L36 20 L-35 20 Q-49 19 -46 11');
   line(cream,10,-36,8,37,8);line(cream,8,-23,-10,-8,-8,6,-12)
  },-.47);
  if(walking&&!armed)runningPaws(d,m,b,x,{shoulder:496,span:79,y:535,reach:52,radius:26,bend:31});
  if(!walking&&!armed)for(let j of [1,-1]){
   let a=x+j*80,y=531;
   band(v===0?cream:kit[v],53,[x+j*61,495,a,y-11],K,11);
   if(v!==0)for(let r=0;r<(v===3?1:2);r++)line(v===3?lime:v===1?amber:white,10,a-18,y-30+r*14,a-12,y-23+r*14,a+17,y-24+r*14);
   paw(a+6,y+11,v===3?cream:coats[v]===pink?milk:coats[v],26,pale)
  }
 })
}
function sumoLook(d,m,b){
 const {s,f,e,o,l,line,dot,box,band,move}=d,{eye,cheek,smile,mouth}=b;
 const {v,X:x,up,waft,armed,walking}=m,fur='#3a2a45',shade='#2e203b',hi='#493a52',pad='#fe8fa9',
 whiteP='#fff4f6',low='#e7cfe3',red='#dd2734',navy='#272969',tang='#fe8b1c',jade='#17865d',pink='#f23b7a',spring='#a0d421';
 const cloth=[red,navy,tang,jade,pink][v],fold=['#9d182e','#181b44','#d4450a','#08634c','#b5275a'][v],kick=v===2&&!walking&&!armed;
 function padFoot(a,y,j){
  m.anchor('feet',a,y,m.leg(j).angle);
  e(shade,a,y,48,27);o(fur,a-4,y-7,36,13);
  for(let r of [1,0,-1])e(pad,a+j*(17+r*18),y+10,13,11,K,6)
 }
 function hand(a,y,rot=0,z=1){
  m.anchor(kick&&a===1089?'feet':'hands',a,y,rot);
  move(a,y,()=>{
   e(fur,0,0,61*z,56*z);o(shade,0,24*z,46*z,23*z);
   for(let j=0;j<4;j++){let c=(j-1.5)*27*z,k=(Math.abs(j-1.5)>1?-13:-38)*z;
    e(fur,c,k,24*z,24*z,K,9);o(fur,c,k+11,18*z,21*z);o(pad,c,k,13*z,13*z)}
   o(pad,0,11,31*z,24*z);o('#ffa3b8',-4,4,24*z,13*z)
  },rot)
 }
 function knot(a,y,j,small){
  let n=small?3:5;
  for(let i=0;i<n;i++){
   let r=(i-(n-1)*.5);
   move(0,0,()=>{
    s(fur,[a-13,y,a-20,y-59,a-11,y-67,a+14,y-67,a+21,y-54,a+12,y],K,8);
    line(hi,16,a-7,y-52,a+7,y-51)
   },r*.39,a,y)
  }
  e(j,a,y,32,16,K,8);line(j===gold?lightGold:'#ff5a57',8,a-18,y-6,a+8,y-9)
 }
 function flower(a,y,r,c){
  for(let i=0;i<5;i++)move(0,0,()=>{
   e(c,a,y-r*.53,r*.39,r*.53,K,r*.17);o(c,a,y-r*.29,r*.23,r*.38)
  },Math.PI*2*i/5,a,y);
  for(let i=0;i<5;i++)move(0,0,()=>line(gold,7,a,y,a,y-r*.4),Math.PI*2*i/5,a,y);
  dot(lightGold,a,y,1)
 }
 for(let j of [1,-1]){
  if(kick&&j===1)continue;
  const stride=m.leg(j),step=foothold(m.form,j,walking);
  const a=x+j*(v===0?131:111)+(stride.dx+step.x)*8,y=642+(stride.dy+step.y)*8;
  const knee=x+j*99+stride.dx*3+stride.heel*24+step.x*6;
  band(shade,90,[x+j*88,552+up,knee,584+up,a,y-18],K,12);
  e(fur,knee,y-50,51,45);o(hi,knee-j*8,y-65,29,18);
  move(0,0,()=>padFoot(a+j*3,y-4,j),stride.angle,a,y-4)
 }
 move(m.turn,up,()=>{
  if(v===2){
   move(0,waft,()=>{
    s(tang,'853 269 Q799 200 761 221 L746 254 L784 250 L855 285');
    s(tang,'852 273 Q798 258 757 289 L777 317 L848 282');line('#ffc128',9,770,292,821,276)
   });
   if(!armed&&!walking){m.anchor('hands',1085,268);band(shade,80,'1045 361 Q1113 315 1080 266');e(fur,1085,268,42,32);
    l(K,8,'1071 247 L1063 269 L1073 279');l(K,8,'1090 259 L1085 273 L1094 283')}
  }
  const cy=[486,455,475,461,462][v],rx=[171,152,142,163,153][v],yy=[564,516,520,552,537][v];
  move(0,0,()=>{
   const depth=v===0?123:v===1?101:v===2?67:v===3?126:112;
   e(whiteP,x,cy,rx,depth);o(low,x,cy+28,rx-10,depth-29);
   o(whiteP,x+10,cy,rx-18,depth-24);
   e(fur,x,cy-69,rx-6,84,K,9);o(whiteP,x+12,cy+1,rx-34,Math.min(89,depth));
   if(v===0){o(whiteP,x,cy+20,70,57);o(low,x,cy+47,80,18)}
   let a=rx-12,dy=v===1?45:26;
   s(fold,[x-a,yy-6,x+a,yy-6,x+74,yy+53,x+33,yy+65,x-37,yy+65,x-94,yy+41]);
   band(cloth,34,[x-a,yy-dy,x-a+27,yy-10,x-61,yy+9,x+60,yy+9,x+a-21,yy-10,x+a,yy-dy],K,11);
   if(v===1){
    band('#f5d8c5',32,'450 480 Q501 526 591 517 Q694 518 711 481',K,10);
    for(let j=-3;j<=3;j++){let xx=x+j*37,y=516-3.3*j*j;
     move(0,0,()=>{
      e('#ffecd6',xx,y,26,16,'#603445',7);o(cream,xx-4,y-6,17,8)
     },.76-.1*j,xx,y)}
    for(let j=-1;j<=1;j++){
     let xx=x+18+j*59,y=539-Math.abs(j)*7;
     move(xx,y,()=>s(white,'-4 0 L23 16 L9 30 L20 45 L5 59 L14 71 L-6 89 L-22 70 L-12 55 L-25 43 L-11 27 L-24 13',K,9))
    }
   }else{
    let c=v===3?gold:cloth;
    for(let j=-1;j<=1;j++)s(c,[x+j*25-12,yy+13,x+j*25+10,yy+13,x+j*37+16,yy+(j?70:84),x+j*37-15,yy+(j?70:84)],K,8);
    if(v===3)for(let j of [-1,1])e(gold,x+j*32,yy+14,20,18,K,8);
    box(c,x-(v===4?57:30),yy-13,v===4?114:60,44,K,9);line(v===3?lightGold:v===4?peach:v===2?gold:'#ff5965',10,x-20,yy,x+16,yy);
    if(v===4)flower(x,yy+10,34,cream)
   }
  },kick?-.36:0,x,480);
  if(!armed&&!walking){
   if(v===0)for(let j of [1,-1]){
    let a=x+j*88,y=629;m.anchor('hands',a,y);
    band(shade,91,[x+j*101,456,x+j*117,519,a,y-28]);band(fur,74,[x+j*99,452,x+j*108,524,a,y-44],null,0);
    e(fur,a,y,43,39);for(let i of [-1,1])line(K,8,a+13*i,y+13,a+11*i,y+28)
   }
   if(v===1||v===4)for(let j of [1,-1]){
    if(v===1&&j===-1)continue;
    let a=x+j*130,y=v===1?433:452;m.anchor('hands',a,y);
    band(shade,73,[x+j*91,385,x+j*145,414,a,y],K,12);
    l(fur,56,[x+j*119,395,x+j*145,415,a,y-5]);line(K,8,a-10,y+4,a+2,y+12)
   }
   if(v===2){
    m.anchor('hands',841,398);band(fur,79,'866 390 Q767 415 831 424');e(fur,841,398,36,29,K,9);
    line(K,8,835,396,842,410,853,411);
    if(kick){band(shade,96,'1029 507 L1081 461');l(fur,59,'1030 503 L1068 468');hand(1089,452,.39,.98)}
   }
  }
  if(v===1&&!walking&&!armed){
   let a=454,y=359+waft;
   band(shade,83,[524,378,463,401,a,y]);line(fur,60,497,388,a,y);
  }
  let hx=[211,580,944,1330,1695][v],hy=[378,293,298,302,308][v],fw=[112,114,113,117,119][v];
  move(0,0,()=>{
   for(let j of [-1,1]){
    let a=hx+j*(fw-36),y=hy-68;
    e(fur,a,y,39,38);o(hi,a-6,y-13,19,13);o(coalLo,a,y+5,21,20)
   }
   if(v===0)knot(hx,hy-98,red,true);
   if(v===1)knot(hx-10,hy-83,gold,false);
   if(v===3){
    band('#62932f',8,[hx,hy-64,hx,196],K,9);
    for(let j of [1,-1]){
     move(hx,204,()=>{s(spring,[0,0,j*17,-31,j*64,-37,j*32,-4],K,8);line('#708b27',7,j*9,-6,j*41,-23)})
    }
   }
   move(hx,hy,()=>{
    s(whiteP,'-112 12 C-87 -118 70 -107 111 3 C175 112 -147 120 -112 12');
    l(low,9,'-102 39 Q-78 78 -23 78');
    if(v===0){box(fur,-26,-88,54,35,K,8);line(K,7,-6,-83,-6,-53)}
    if(v===2)move(0,0,()=>{
     s(tang,'-116 -29 Q-41 -115 65 -70 Q105 -49 101 -32 Q-16 -76 -116 -8',K,10);
     l('#ffb52e',9,'-85 -50 Q-39 -79 53 -68')
    },.035);
    if(v===4){
     s(whiteP,'-26 -71 Q-51 -93 -21 -109 L-16 -93 Q-12 -121 28 -111 L14 -88 L33 -86 L18 -62 L-16 -59',K,9);
     flower(76,-66+waft*.25,48,pad)
    }
    for(let j of [-1,1]){
     const a=10+j*49,y=4+(v===1?-16:v===0?7:0),wink=v===3||v===4&&j===1;
     if(wink){l(K,14,[a-22,y-2,a-12,y-14,a+7,y-15,a+22,y-2])}
     else{
      move(0,0,()=>{
       o(fur,a,y,25,29);o(coalLo,a,y+1,19,22);if(!m.blink){o(eyes,a-j*5,y-4,15,15);dot(white,a-j*7,y-7,2)}else line(cream,8,a-10,y,a+9,y)
      },j*-.59,a,y);
      if(v===0)line(K,14,a-j*20,y-14,a+j*15,y-37)
     }
     cheek(6+j*75,y+31,17)
    }
    let fx=10,fy=[20,0,8,8,8][v];dot(K,fx,fy,2,1);
    if(v===2||v===4)mouth(fx,fy+22,1.05);else smile(fx,fy+14)
   })
  },v===1?-.05:v===2?-.16:0,hx,hy);
  if(v===3&&!armed&&!walking)for(let j of [-1,1]){
   m.anchor('hands',x+j*34,397);
   band(shade,74,[x+j*106,400,x+j*80,423,x+j*31,416,x+j*26,393]);
   line(fur,55,x+j*113,400,x+j*75,411,x+j*34,402,x+j*26,390)
  }
  if(v===1&&!walking&&!armed)hand(454,359+waft,-.12);
  if(walking&&!armed)runningPaws(d,m,b,x,{shoulder:cy-60,span:128,y:cy-8,reach:52,radius:43,bend:48})
 })
}
function dogLook(d,m,b){
 const {s,f,e,o,l,line,dot,box,band,move}=d,{eye,cheek,smile,mouth,star,paw}=b;
 const {v,X:x,up,waft,armed,walking}=m,navy='#29254f',blue='#3c3b70',khaki='#65643d',olive='#45432d',orange='#f96416',hot='#ff994a',
 red='#dc2444',teal='#16b4bd',sea='#10769a',brown='#804334',straw='#ffbf71',bisque='#ffe7cf',spot='#49394e',rust='#ea965e',sable='#b35e45';
 const coat=[navy,khaki,orange,navy,brown][v],fur=[hot,straw,cream,rust,'#ffc780'][v],feet=[cream,straw,cream,bisque,bisque][v];
 function rank(a,y){
  s(gold,[a-18,y-13,a,y-3,a+19,y-13,a+18,y+4,a,y+14,a-18,y+3],K,7)
 }
 function medal(a,y){
  e(gold,a,y,30,29,K,9);star(a,y,21,lightGold,amber)
 }
 function happy(a,y){
  e(eyes,a,y,18,12,eyes,4);line(eyes,8,a,y+8,a,y+24);mouth(a-3,y+30,1.06)
 }
 move(m.turn,up,()=>{
  move(0,0,()=>{
   if(v===0){
    band(hot,62,'193 543 Q79 609 110 530');s(cream,'119 504 Q71 493 78 564 L99 580 L100 548 L109 554 L109 532 L127 529',K,8);line(hot,14,122,538,115,551,115,577)
   }
   if(v===1){
    s(spot,'545 588 Q395 589 431 470 Q442 438 492 415 Q467 485 518 512');
    f(straw,'538 593 Q440 580 428 512 L450 521 L451 486 Q484 556 535 563')
   }
   if(v===2){
    band(cream,24,'905 563 Q773 609 805 501');o(spot,818,532,13);o(spot,840,571,11)
   }
   if(v===3)band(rust,34,'1204 511 Q1151 461 1167 525');
   if(v===4){
    s(fur,'1634 579 Q1583 645 1516 580 L1531 574 Q1499 554 1507 515 L1536 522 Q1529 490 1545 479 Q1576 541 1620 527');
    l('#ffdb9a',14,'1526 542 Q1532 563 1575 587')
   }
  },waft*.006,x-90,541);
  if(v===2){box(spot,843,450,50,79,K,10);line(K,12,855,454,840,411);dot(gold,862,468,2,1)}
  if(v===4)move(0,waft,()=>{
   s(teal,'1674 425 Q1618 452 1558 411 Q1524 396 1503 419 L1529 435 L1512 458 Q1546 437 1572 462 Q1593 487 1649 457 L1680 467');
   l('#48dbd4',9,'1514 417 L1546 415 L1583 437')
  })
 });
 for(let j of [1,-1]){
  const stride=m.leg(j),a=x+j*62+stride.dx*8,y=603+stride.dy*8;
  const knee=x+j*56+stride.dx*4+stride.heel*18;
  band(fur,56,[x+j*54,538+up,knee,571+up-stride.heel*13,a-2,y-10]);
  move(0,0,()=>{m.anchor('feet',a,y,stride.angle);band(feet,54,[a-5,y,a+7,y],K,10);
  if(v!==2)o(fur,a,y-18,31,14);
  if(v===2)o(spot,a-j*5,y-1,13,9);
  if(v===3||v===4)for(let i of [-1,1])line(rust,7,a+11*i,y+12,a+11*i,y+20)
  },stride.angle,a,y)
 }
 move(m.turn,up,()=>{
  s(fur,[x-98,491,x+100,488,x+100,577,x+69,600,x-65,600,x-98,581]);
  if(v===0)o(cream,x-2,558,53,44);
  s(coat,[x-95,429,x+95,426,x+113,554,x+86,584,x-78,584,x-114,554]);
  if(v===0||v===3){
   s(cream,[x-52,438,x+60,438,x+9,483]);
   l(gold,11,[x-91,453,x-41,457,x+1,488,x+34,465,x+82,456]);
   if(v===0)star(x+63,479,22);
   for(let j of [-1,1])e(gold,x+19+j*22,561,12,11,K,7);
   if(v===3)rank(x+65,463)
  }
  if(v===1||v===4){
   band(coat,24,[x-85,441,x-7,456,x+85,445],K,11);
   line(K,9,x+15,465,x+15,580);
   for(let j=-2;j<=1;j++){
    let a=x+j*48-13;
    box(coat,a,522,45,56,K,10);line(v===1?olive:'#a95931',9,a+4,553,a+37,556);dot(K,a+23,538,1)
   }
   if(v===1){rank(x+50,450);rank(x+50,464)}
  }
  if(v===2){
   line(K,10,x+22,450,x+16,580);line('#cdc8de',19,x-99,534,x+103,534);
   s(gold,[1006,452,1030,444,1049,453,1046,472,1030,485,1010,472],K,8)
  }
  if(v===0){
   for(let j of [-1,1])move(0,0,()=>{
    let a=248+109*j;
    e(hot,a,294,51,78);o(peach,a,297,29,49)
   },.32*j+waft*.003,248+109*j,294);
   s(hot,'133 380 C147 222 377 220 388 373 L405 386 L395 395 C414 457 282 476 213 447 Q149 446 143 423 L126 415 L138 403 L127 400');
   f(cream,'145 417 Q180 378 253 384 Q313 380 273 288 L334 296 Q295 368 365 377 L396 389 L389 399 Q406 432 328 442 L287 469 L234 442 L168 436');
   s(red,'157 340 C126 300 292 153 333 252 L326 299 Q265 282 193 343 Q164 355 157 340');
   l('#aa1431',16,'161 333 Q181 346 219 313 Q269 269 321 281');star(286,257,28);
   eye(255,362);eye(345,355);cheek(227,391,16);cheek(370,386);happy(317,373)
  }
  if(v===1){
   for(let j of [-1,1])move(0,0,()=>{
    s(spot,[620+j*110,323,620+j*108,244,620+j*89,159,620+j*67,165,620+j*9,253]);
    f(peach,[620+j*99,294,620+j*85,191,620+j*46,247])
   },waft*.003,620+j*75,290);
   s(spot,'500 368 C492 216 708 179 747 333 Q794 393 692 435 L645 458 L615 435 Q506 429 500 368');
   f(straw,'513 369 L547 341 Q592 283 628 324 L700 326 L728 309 L751 346 Q787 384 693 429 L646 448 L623 429 Q534 419 513 391');
   o(straw,623,283,20,14);o(straw,683,282,15,13);
   eye(622,331);eye(700,322);line(K,11,604,307,637,322);line(K,10,690,317,708,303);
   o(spot,677,381,52,39);cheek(588,361);e(eyes,699,360,22,13);dot('#573450',694,354,2,1);
   line(K,9,697,370,697,395);smile(695,395,eyes,1.45);
   band(spot,19,'510 341 Q544 247 607 238',K,10);box(khaki,491,296,57,90,K,11);box('#4b4b67',480,319,44,57,K,11);
   band('#66577b',8,'518 374 Q551 406 585 398',K,9);e(coal,601,400,19,14,K,8)
  }
  if(v===2){
   move(0,0,()=>s(spot,'1011 259 C1037 164 1199 329 1110 374 Q1057 404 1057 320'),-waft*.008,1036,263);
   s(cream,'872 338 Q877 215 1005 230 Q1076 235 1092 356 Q1109 416 1015 423 L993 447 L971 427 Q832 431 872 338');
   move(0,0,()=>{
    s(cream,'930 254 Q914 208 845 261 C771 306 790 347 842 379 Q906 436 921 274 L938 268');
    o(spot,879,283,18,21);o(spot,831,316,18,21);o(spot,877,349,13,15);
    l(cream,16,'926 247 L936 264 L939 279')
   },waft*.006,931,253);
   for(let [a,y,r] of [[964,266,18],[1017,260,13],[1004,288,10],[920,402,13]])o(spot,a,y,r,r*.88);
   eye(949,331);eye(1051,319,eyes,true);cheek(933,364);cheek(1068,361);happy(1016,344)
  }
  if(v===3){
   s(rust,'1187 377 Q1191 250 1308 227 Q1437 213 1466 370 Q1484 464 1283 442 Q1178 441 1187 377');
   move(0,0,()=>{
    s(rust,'1260 252 Q1196 237 1178 302 Q1173 347 1234 327 L1247 278');
    l(rust,19,'1254 265 L1274 282');line(K,10,1238,313,1247,279,1256,286)
   },waft*.01,1249,271);
   s(rust,'1416 244 Q1479 238 1475 309 Q1450 349 1438 299',K,10);
   l(sable,10,'1295 298 Q1320 295 1345 318');l(sable,9,'1347 276 Q1376 296 1364 333');l(sable,9,'1383 324 Q1393 296 1416 297');
   s(navy,'1227 251 Q1220 201 1340 165 Q1439 144 1406 247');
   l(blue,19,'1241 229 Q1298 181 1369 173');band(gold,15,'1271 250 Q1348 213 1401 239',K,9);
   s(navy,'1276 259 Q1327 232 1400 243 L1418 271 L1300 269');line(cream,9,1333,250,1351,265);
   e(gold,1350,206,16,11,K,7);for(let j of [-1,0,1])e(gold,1350+j*17,j?191:181,8,8,K,6);
   eye(1301,342);eye(1418,336);line(K,12,1285,326,1322,338);line(K,12,1403,336,1428,319);
   f(bisque,'1195 381 Q1273 428 1329 332 L1377 361 L1403 442 L1242 428 Q1193 416 1195 381');
   s('#ffe7e1','1277 430 Q1267 371 1332 354 Q1365 303 1411 347 Q1482 375 1454 437 Q1435 461 1420 430 Q1383 372 1340 432 Q1298 468 1277 430',K,9);
   e(coalLo,1374,353,24,14,K,8);dot('#644960',1368,349,3,1);line(K,10,1374,362,1374,387);
   l(K,10,'1336 425 Q1341 368 1411 395 L1421 426');
   for(let j of [-1,1]){let a=1380+j*26;s(white,[a-8,390,a,368,a+8,390],K,7)}
  }
  if(v===4){
   s(fur,'1570 302 Q1619 223 1662 226 Q1727 190 1780 230 Q1842 227 1850 311 Q1888 419 1785 406 L1708 436 Q1561 409 1570 302');
   for(let j of [-1,1])move(1700,0,()=>{
    s(fur,[j*72,237,j*109,237,j*145,288,j*166,299,j*151,313,j*171,356,j*152,393,j*127,410,j*88,389,j*91,302,j*84,263],K,12);
    line(fur,17,j*88,245,j*100,267,j*79,303);line(rust,9,j*111,278,j*132,321,j*136,356)
   // The ear is drawn in head-local coordinates, so its hinge is local too.
   },-j*waft*.004,j*95,251);
   o(bisque,1747,365,85,58);eye(1703,309);eye(1783,303);
   l(rust,10,'1684 268 Q1703 237 1724 263');l(rust,10,'1761 259 Q1775 239 1792 257');
   cheek(1679,343);cheek(1810,337);happy(1763,329);
   band(teal,31,'1633 425 Q1701 454 1794 431',K,11);l(sea,10,'1653 431 L1713 446 L1784 436');medal(1731,447)
  }
  if(walking&&!armed)runningPaws(d,m,b,x,{shoulder:482,span:95,y:521,reach:47,radius:29,bend:32});
  if(!walking&&!armed)for(let j of [1,-1]){
   let a=x+j*99,y=525;
   band(coat,58,[x+j*83,482,a,y-13]);
   line(v===2?'#cbc2d6':v===4?straw:v===1?olive:gold,13,a-20,y-30,a+21,y-39);
   if(v===0){
    let q=x+j*93;
    for(let i of [-1,0,1])line(gold,9,q+13*i,459,q+17*i,477);
    band(gold,17,[q-21,452,q+21,452],K,8)
   }
   paw(a+6,y+14,feet,28,v===1?rust:pale)
  }
  if(v===4)medal(1731,445);
  if(v===1){rank(665,448);rank(665,465)}
  if(v===2)rank(1027,455);
  if(v===3)star(1381,458,22)
 })
}
// Convert packed RGBA to native bytes only on the first use of each pose.
// All portraits, arm brushes and combat frames reuse their canvases.
const frames=new Map(),faces=new Map(),brushes=new Map();
function frame(h,v,pose=rest,armed=false,form=0){
  if(h===2)return Dojo.frame(v,pose,armed,form);
 const id=(((h*5+v)*(runFrames+3)+pose)*2+Number(armed))*formCount+form;
 if(!frames.has(id)){
  const a=model(h,v,pose,armed,form),cv=sheet(a.w,a.h),c=cv.getContext('2d'),q=c.createImageData(a.w,a.h);
  for(let j=0;j<a.data.length;j++){
   const col=a.data[j],i=j*4;
   if(col){q.data[i]=col>>>24;q.data[i+1]=(col>>>16)&255;q.data[i+2]=(col>>>8)&255;q.data[i+3]=255}
  }
  c.putImageData(q,0,0);cv.joints=a.joints;frames.set(id,cv)
 }
 return frames.get(id)
}
function portrait(h,v){
  if(h===2)return Dojo.portrait(v);
 if(h===3&&v&&typeof hullIcons!=='undefined')return hullIcons[v];
 if(!LOOKS[h]?.[v])return faceSprites[h];
 const key=h*5+v;
 if(!faces.has(key)){
  const size=h===1?50:h===2?42:44,q=sheet(size),c=q.getContext('2d'),bottom=[50,53,42,0,51][h];
  const shift=h===1&&v===3?-7:h===1&&v===1?-2:h===2&&v===1?-2:0;
  c.drawImage(frame(h,v,rest,true),size/2-40-shift,size-bottom);
  faces.set(key,q)
 }
 return faces.get(key)
}
const wool={
 0:[[cream,pale,'#ee2146',cream],['#65258b','#9c44af',gold,'#362744'],['#ff9b46','#ffcf72','#08cebf','#ffb15d'],['#fc6796','#ffafc7','#ffc393',cream],['#343856','#59678f','#60f2c3',cream]],
 1:[[cream,white,'#ff851a',cream],[gold,'#fff58d','#f29e25',milk],['#e22245','#ff6480',white,milk],['#39345b','#494270','#c4ee24',cream],['#30b3ff','#60dcff',white,cream]],
 2:Array.from({length:5},()=>['#30233f','#493a52','#3a2a45','#3a2a45']),
 4:[['#29254f','#3c3b70',gold,cream],['#65643d','#939158','#45432d','#ffbf71'],['#f96416','#ff994a','#cdc8de',cream],['#29254f','#3c3b70',gold,cream],['#804334','#b56a3e','#ffbf71',milk]]
};
function hands(p){
 const h=p.h,v=p.skin,key=h*5+v;if(!LOOKS[h]?.[v])return null;
 if(!brushes.has(key)){
  const [mid,lit,trim,tip]=wool[h][v],r=h===2?5:3;
  const brush=[K,mid,lit].map((col,i)=>make(16,16,(R,E)=>E(8,8,i===0?r+1:i===1?r:1,i===0?r+1:i===1?r:1,col),null));
  const grip=make(14,14,(R,E)=>{
   E(7,7,h===2?5:4,4,tip);E(7,6,h===2?4:3,3,tip);R(5,4,3,1,tip===cream?white:lit);
   if(h===2){R(6,7,1,3,K);R(9,7,1,3,K)}
  },K);
  brushes.set(key,{brush,grip,trim})
 }
 return brushes.get(key)
}
return {frame,portrait,hands,names:LOOKS,gait,foothold,runFrames,rest,balance,formCount}
})();
