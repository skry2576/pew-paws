// Sprites are authored directly on a coarse grid. All edges share a one-pixel ink line.
const ink='#200f32',ivory='#fff2db',gold='#ffc537',hot='#ff726b',cy='#55f4ea',navy='#393563',black='#352743',pale='#c2b4db';
function sheet(w,h=w){let el=document.createElement('canvas');el.width=w;el.height=h;return el}
function make(w,h,fn,edge=ink){
 let el=sheet(w,h),c=el.getContext('2d'),a=new Array(w*h);
 function R(x,y,b,d,col){for(let i=Math.max(0,x);i<Math.min(w,x+b);i++)for(let j=Math.max(0,y);j<Math.min(h,y+d);j++)a[j*w+i]=col}
 function E(x,y,b,d,col){for(let i=-b;i<=b;i++)for(let j=-d;j<=d;j++)if((i/(b+.35))**2+(j/(d+.35))**2<=1)R(x+i,y+j,1,1,col)}
 function L(x,y,u,v,col,n=1){let s=Math.max(Math.abs(u-x),Math.abs(v-y),1);for(let i=0;i<=s;i++)R(Math.round(x+(u-x)*i/s),Math.round(y+(v-y)*i/s),n,n,col)}
 fn(R,E,L);
 for(let i=0;i<a.length;i++){let color=a[i]||((i%w&&a[i-1]||i%w<w-1&&a[i+1]||a[i-w]||a[i+w])&&edge);if(color){c.fillStyle=color;c.fillRect(i%w,Math.floor(i/w),1,1)}}
 return el
}
const coinSprite=make(18,18,(R,E)=>{
 E(9,9,6,6,'#d57b29');E(8,8,6,6,gold);E(8,8,4,4,'#ed9224');
 R(7,5,2,7,'#ffde54');R(4,4,2,2,ivory)
});
const crystalSprite=make(18,18,(R,E)=>{
 for(let j=-6;j<7;j++){let w=6-Math.abs(j);R(8-w,8+j,2*w+1,1,'#97dbff');R(8-w,8+j,1,1,ivory)}
 R(7,6,2,3,ivory)
});
const dotTexture=sheet(96);{
 const c=dotTexture.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffffff80');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,96,96)
}
const lights=new Map();
// Only an arena (or the settings sample) binds visual preferences.
const countBits=(c,n)=>Math.round(n*(c.ppView?.particles??100)/100);
const fxOpacity=c=>1-(c.ppView?.transparency??0)/100;
const flashLevel=c=>(c.ppView?.flash??100)/100;
const trailOn=c=>c.ppView?.trails!==false;
// Pixel highlights share a tiny atlas. The caller supplies the envelope so
// a coin, a crit and a lingering ember can all have different rhythms.
const glintAtlas=new Map();
function twinkle(c,x,y,size,color,alpha=1){
 const strength=flashLevel(c)*fxOpacity(c);
 if(strength<=0||alpha<=0||size<1.2)return;
 let frame=glintAtlas.get(color);
 if(!frame){
  frame=make(17,17,(R,E)=>{
   for(let j=0;j<=8;j++){
    const w=j<2?3:j<4?2:j<6?1:0;
    for(let d=-1;d<=1;d+=2){
     R(8-w,8+j*d,1+2*w,1,color);
     if(j<7)R(8+j*d,8-w,1,1+2*w,color)
    }
   }
   E(8,8,2,2,'#ffffef');R(8,2,1,13,'#fff');R(4,8,9,1,'#fff')
  },null);
  if(glintAtlas.size>=64)glintAtlas.clear();
  glintAtlas.set(color,frame)
 }
 const r=Math.round(size),before=c.globalAlpha;
 c.globalAlpha=before*Math.min(1,alpha)*Math.sqrt(flashLevel(c))*fxOpacity(c);
 c.drawImage(frame,Math.round(x)-r,Math.round(y)-r,2*r+1,2*r+1);
 c.globalAlpha=before
}
function light(c,x,y,r,color,alpha=.5){
 if(c.ppView){if(!c.ppView.glow)return;alpha*=c.ppView.glow/100*fxOpacity(c);if(!alpha)return}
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
