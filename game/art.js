// Sprites are authored directly on a coarse grid. All edges share a one-pixel ink line.
const ink='#200f32',ivory='#fff2db',gold='#ffc537',hot='#ff726b',cy='#55f4ea',navy='#393563',black='#352743',pale='#c2b4db';
function sheet(w,h=w){let el=document.createElement('canvas');el.width=w;el.height=h;return el}
function make(w,h,fn,edge=ink){
 let el=sheet(w,h),c=el.getContext('2d'),a=new Array(w*h);
 function R(x,y,b,d,col){for(let i=Math.max(0,x);i<Math.min(w,x+b);i++)for(let j=Math.max(0,y);j<Math.min(h,y+d);j++)a[j*w+i]=col}
 function E(x,y,b,d,col){for(let i=-b;i<=b;i++)for(let j=-d;j<=d;j++)if((i/(b+.35))**2+(j/(d+.35))**2<=1)R(x+i,y+j,1,1,col)}
 function L(x,y,u,v,col,n=1){let s=Math.max(Math.abs(u-x),Math.abs(v-y),1);for(let i=0;i<=s;i++)R(Math.round(x+(u-x)*i/s),Math.round(y+(v-y)*i/s),n,n,col)}
 fn(R,E,L);
 for(let i=0;i<a.length;i++){let color=a[i]||((a[i-1]||a[i+1]||a[i-w]||a[i+w])&&edge);if(color){c.fillStyle=color;c.fillRect(i%w,Math.floor(i/w),1,1)}}
 return el
}
const faceSprites=heroes.map((_,h)=>make(32,26,(R,E,L)=>{
 if(h===0){
  for(let x of [7,21]){L(x,3,x-1,10,black,4);L(x,4,x+2,9,'#f493ad',2)}
  E(16,15,11,8,'#692183');E(16,14,10,8,'#bd52db');E(16,15,9,7,'#8633ad');E(16,16,8,6,'#30203e');
  E(16,12,2,2,gold);E(17,11,1,1,black);R(12,16,2,3,gold);R(19,16,2,3,gold);
  for(let x of [8,23]){R(x,18,2,1,ivory);R(x,20,2,1,ivory)}
  R(15,19,3,1,ivory);R(16,19,1,1,black);
 }else if(h===1){
  let lime='#c1ff35';L(3,3,14,9,black,5);E(4,5,3,3,black);L(8,4,6,9,lime);L(10,6,8,10,lime);L(3,12,14,10,'#443965',4);E(4,14,3,2,'#443965');
  E(19,16,10,7,'#433762');E(19,15,9,6,'#30264e');E(20,20,8,3,ivory);R(16,15,2,3,lime);R(24,15,2,3,lime);
  R(20,18,2,1,'#fa87a1');R(19,20,3,1,ink);R(13,19,2,1,'#ff94ad');R(26,19,2,1,'#ff94ad')
 }else if(h===2){
  E(16,4,5,3,black);R(13,7,7,2,gold);for(let x of [8,24])E(x,10,3,3,black);
  E(16,16,11,7,'#ecd3de');E(16,15,10,7,ivory);
  for(let x of [12,21]){E(x,15,3,2,black);R(x,14,1,1,'#fff');R(x+(x<16?-4:2),18,3,1,'#ff97a8')}
  R(16,17,2,1,ink);R(15,19,4,1,ink)
 }else if(h===4){
  E(16,16,11,7,'#c56b46');E(16,15,11,6,'#f2ab65');
  for(let x of [6,26]){E(x,13,3,3,'#b66347');E(x,12,2,2,'#e99b5a')}
  E(17,9,9,5,'#22213e');R(9,10,17,1,gold);R(11,11,14,2,ink);
  E(17,8,1,1,gold);R(15,6,1,1,gold);R(18,6,1,1,gold);
  L(10,14,13,15,ink,2);L(23,15,26,14,ink,2);
  E(19,19,7,4,ivory);E(19,17,3,1,black);R(16,21,7,2,black);R(17,20,1,2,ivory);R(21,20,1,2,ivory)
 }else{
  for(let i=0;i<5;i++){E(4+i*3,6+i*2,3,3,'#872e34');E(4+i*3,5+i*2,3,2,'#da4933')}
  E(18,15,7,4,'#922232');E(18,14,6,3,'#ef5b31');E(23,17,4,3,ink);R(24,16,2,1,gold);
  L(22,15,26,8,ink);L(24,15,29,10,ink);
  E(25,21,5,2,'#787787');R(24,21,6,1,ink);E(21,21,1,1,gold);L(24,22,26,20,gold);
  E(28,14,2,2,'#ed5836');R(14,8,9,3,navy);R(20,8,4,2,gold);R(13,8,4,2,'#f39841')
 }
}));
const foes=worlds.map((w,m)=>Array.from({length:5},(_,k)=>make(24,23,(R,E,L)=>{
 let a=['#a5ce78','#ff8bae','#ba784b','#7397bc'][m],shade=['#629765','#c44e91','#895043','#4d5c86'][m];
 if(k===1)a=['#83c997','#f4a769','#da9357','#c967b8'][m];
 R(8,14,9,6,shade);R(8,15,9,4,k===2?'#ef9945':w[8]);R(10,16,2,2,pale);
 for(let x of [5,17]){L(x,16,x+1,13,shade,2);E(x+1,14,1,1,a)}
 if(m===0){
  E(12,10,7,5,shade);E(12,9,7,5,a);R(7,4,9,2,black);R(6,5,3,3,'#533156');R(9,3,5,2,'#59345e');R(14,6,3,1,'#69375a');
  if(k===1){R(12,3,3,3,'#fa643c');R(15,2,2,3,'#ff994b')}
  if(k===2){E(12,6,7,4,'#d86a33');R(5,6,16,2,gold);R(11,3,2,4,'#ffe898')}
  if(k===3)L(7,5,17,7,ivory,2)
 }else if(m===1){
  E(12,10,7,5,shade);E(12,9,7,5,a);E(9,7,4,3,ivory);E(15,6,4,3,ivory);E(12,4,3,2,ivory);E(12,3,1,1,hot);R(8,6,2,1,cy);
  if(k===2||k===3){E(4,8,2,3,gold);E(20,8,2,3,gold)}
 }else if(m===2){
  for(const x of [6,18]){E(x,5,3,3,shade);E(x,5,2,2,a)}
  E(12,10,7,6,a);E(12,13,3,2,'#f5bc80');R(11,12,3,1,ink);L(12,5,12,8,shade);R(11,6,3,1,shade);
  if(k===3)R(5,6,14,2,cy);
 }else{
  R(5,6,15,9,shade);R(6,5,13,7,a);R(4,8,17,4,'#251d40');L(14,7,16,3,cy);R(16,2,2,2,hot);R(9,13,6,1,cy);
 }
 for(let x of [9,16]){E(x,10,2,2,ink);R(x,9,1,2,k===3?'#fb8aff':'#ff4754');R(x+1,10,1,1,'#ffcf80')}
 R(11,13,4,2,ink);R(12,13,1,1,ivory);
 if(k===4){R(7,4,11,2,gold);for(let x of [7,12,16])R(x,2,2,3,gold);R(11,4,2,1,'#ff5656')}
})));
const weaponSprites=guns.map((w,g)=>make(24,14,(R,E,L)=>{
 let c=w[7],a='#716d92';
 R(3,5,16,4,ink);R(3,4,9,3,a);R(4,4,7,1,pale);R(6,8,3,4,black);R(2,5,3,3,navy);
 if([0,4,5,7,8].includes(g)){L(10,8,12,10,a,2);R(12,5,7,2,navy);R(13,5,5,1,c);R(19,5,2,3,c)}
 if(g===1){R(7,4,14,2,navy);R(10,7,7,2,'#bb5533');R(2,6,5,3,'#c87540');R(19,5,3,1,c)}
 if(g===2){R(10,5,13,2,a);R(9,2,6,2,black);R(14,2,1,2,c);R(2,5,6,3,'#a26255');R(11,7,2,3,navy)}
 if(g===3){R(2,3,16,6,'#506559');R(4,4,13,1,'#a2b884');R(16,3,3,6,gold);E(19,6,3,2,hot)}
 if(g===6){R(10,3,12,7,black);for(let i=3;i<10;i+=3)R(11,i,10,1,a);R(17,3,2,7,gold);E(7,9,3,3,navy)}
 if(g===9){E(15,6,5,5,a);E(15,6,3,3,c);E(15,6,2,2,navy)}
 if(g===4||g===7)for(let j=11;j<18;j+=3)R(j,3,1,6,c);
 if(g===5)E(15,5,3,2,c)
}));
const icons=effectColor.map((color,n)=>make(18,18,(R,E,L)=>{
 const c=color;
 if(n===0){E(8,10,6,5,'#c34d41');E(8,9,5,4,c);L(9,6,12,2,gold,2);R(5,7,3,2,ivory)}
 if(n===1){for(let j=0;j<6;j++){R(8-Math.floor(j*.7),2+j,5,1,c);R(8-Math.floor(j*.7),9+j,4,1,c)}R(4,7,9,2,c)}
 if(n===2){E(8,8,6,6,c);E(8,8,4,4,navy);R(2,8,13,1,c);R(8,2,1,13,c);R(8,8,2,2,ivory)}
 if(n===3){L(4,11,11,4,gold,4);L(4,11,11,4,c,2);L(11,4,14,2,ivory,2)}
 if(n===4){R(2,9,14,6,ivory);R(2,4,7,8,c);R(8,8,6,4,c);R(2,7,5,2,ivory)}
 if(n===5){E(6,7,4,4,c);E(12,7,4,4,c);for(let i=0;i<7;i++)R(3+i,8+i,13-i*2,1,c);R(5,5,2,2,ivory)}
 if(n===6){R(3,3,12,8,c);E(8,10,5,4,c);R(5,5,7,5,navy);R(8,4,1,9,ivory)}
 if(n===7){R(2,4,14,11,ivory);R(5,2,8,3,ivory);R(4,8,10,3,c);R(8,5,3,9,c)}
 if(n===8){R(3,3,4,9,c);R(11,3,4,9,c);R(5,10,8,4,c);R(3,3,4,3,ivory);R(11,3,4,3,ivory)}
 if(n===9){E(9,10,6,6,c);E(9,10,4,4,navy);R(8,6,2,5,ivory);R(8,1,3,2,c)}
 if(n===10){R(2,5,14,8,c);R(4,6,10,5,navy);R(6,7,2,3,c);R(11,7,2,3,c);R(8,2,2,3,ivory)}
 if(n===11){for(let j=-6;j<7;j++){let w=6-Math.abs(j);R(8-w,8+j,2*w+1,1,c);R(8-w,8+j,1,1,ivory)}R(7,6,2,3,ivory)}
 if(n===12){E(9,9,6,6,'#d57b29');E(8,8,6,6,c);E(8,8,4,4,'#ed9224');R(7,5,2,7,gold);R(4,4,2,2,ivory)}
}));
const dotTexture=sheet(96);{
 const c=dotTexture.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffffff80');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,96,96)
}
const lights=new Map();
function light(c,x,y,r,color,alpha=.5){
 if(!lights.has(color)){let b=sheet(96),d=b.getContext('2d');d.drawImage(dotTexture,0,0);d.globalCompositeOperation='source-in';d.fillStyle=color;d.fillRect(0,0,96,96);lights.set(color,b)}
 let old=c.globalAlpha;c.globalAlpha*=alpha;c.globalCompositeOperation='lighter';c.drawImage(lights.get(color),x-r,y-r,2*r,2*r);c.globalAlpha=old;c.globalCompositeOperation='source-over'
}
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function oval(c,x,y,r,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fill()}
function line(c,x,y,x2,y2,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
function ring(c,x,y,r,col,w=2,part=1){c.beginPath();c.arc(x,y,r,-Math.PI/2,part*TAU-Math.PI/2);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function pic(c,img,x,y,s=1,flip=false){
 c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);
 c.drawImage(img,-Math.round(img.width*s/2),-Math.round(img.height*s/2),Math.round(img.width*s),Math.round(img.height*s));c.restore()
}
function print(c,txt,x,y,size=14,color=ivory,align='center'){
 c.textAlign=align;c.textBaseline='middle';c.font='1000 '+size+'px Arial, sans-serif';c.lineWidth=3;c.lineJoin='round';c.strokeStyle=ink;c.strokeText(txt,x,y);c.fillStyle=color;c.fillText(txt,x,y)
}
