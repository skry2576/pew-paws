// Low-resolution animation cels. Bake the outlines, pockets of shade and
// bright cores once. Crowds reuse the same frames at different offsets.
const PixelFire=(()=>{
 const frames=(n,w,h,draw)=>Array.from({length:n},(_,k)=>make(w,h,(R,E,L)=>draw(R,E,L,k,k/n),null));
 const round=Math.round;
 const heat=['#8e2849','#dc3c30','#ff6a24','#ffb527','#ffe75a','#fffaCA'];
 const ember=frames(8,23,29,(R,E,L,k,u)=>{
  const phase=u*TAU;
  for(let n=0;n<5;n++){
   const a=phase+n*2.46,x=4+n*3.5;
   const h=round((n===2?19:n===1?13:9)+4*sin(a));
   for(let j=0;j<h;j++){
    const v=j/h;
    const bend=round(x+v*(2.2*sin(a+v*6)+1.3*sin(v*9-a)));
    const w=round((1-v)*(3+sin(a+v*6))*(n===2?1.45:.85));
    R(bend-w,23-j,w*2+1,1,heat[0])
   }
  }
  E(11,21,9,5,heat[0]);
  for(let n=0;n<5;n++){
   const a=phase+n*2.46,x=4+n*3.5,h=round((n===2?19:n===1?13:9)+4*sin(a))-1;
   for(let j=0;j<h;j++){
    const v=j/h,b=round(x+v*(2.2*sin(a+v*6)+1.3*sin(v*9-a)));
    const w=round((1-v)*(2.3+sin(a+v*6))*(n===2?1.5:.8));
    R(b-w,23-j,w*2+1,1,heat[v>.68?1:2]);
    if(j<.7*h)R(b-(w>>1),23-j,(w>>1)*2+1,1,heat[3])
   }
  }
  E(11,21,8,4,heat[2]);E(11,21,6,3,heat[3]);
  for(let i=-1;i<=1;i++){
   const a=phase+i*4,h=round((i?6:9)+2*sin(a));
   for(let j=0;j<h;j++){
    const w=round((1-j/h)*2),x=11+i*3+round(sin(j*.55+a));
    R(x-w,22-j,1+w*2,1,heat[4]);if(j<.5*h)R(x,22-j,2,1,heat[5])
   }
  }
  E(11,22,4,1,heat[5]);
  for(let i=0;i<5;i++){
   const v=mod(u+i*.4,1);
   R(round(2+i*4+sin(i*5+phase)),round(13-12*v),v<.65?2:1,2,heat[i%2?2:4])
  }
 });
 // Fire rolls off the muzzle in three differently timed jets. Each flame
 // curls back around its own core, breaking into coals at the outer edge.
 const jet=frames(8,90,100,(R,E,L,k,u)=>{
  const blobs=[],reach=42+40*Math.min(1,u*2.6);
  for(let lane=-2;lane<=2;lane++){
   const a=.23*lane,wind=TAU*u+lane*3.75;
   for(let j=0;j<12;j++){
    const v=mod(j/12+u*.64+lane*.35,1);
    if(v<u*.36)continue;
    const d=(reach-10)*v+6,off=sin(v*12-wind)*v*3.8;
    const x=round(cos(a)*d+sin(wind+v*14)*2),y=round(50+sin(a)*d+off);
    const r=round((3+v*6)*(1-v**5)*(.84+.25*sin(v*19+wind))*(1-.32*u));
    const core=Math.max(1,r);
    blobs.push([x,y,core,v]);
    // Curled flame tips drawn along the direction of travel.
    for(let i=1;i<core*2;i++){
     const d=Math.max(1,round(core*(1-i/core/2)*.8));
     const X=x+i,Y=y+round((sin(i*.58+wind+v*7)*.41+lane*.29)*i);
     R(X,Y-d,2,2*d,heat[1]);
     if(d>=2)R(X,Y-d+1,1,d,heat[3])
    }
   }
  }
  for(let layer=0;layer<4;layer++)for(const [x,y,r,v] of blobs){
   const size=r-layer*1.45;
   if(size<0)continue;
   E(x-layer,round(y+sin(x*.4)*layer),round(size*1.24),round(size),heat[layer===3&&v<.55?5:layer+1]);
   if(layer===0&&v>.5)R(x+r+2,y-3,2,2,heat[3])
  }
 });
 const blast=frames(11,58,58,(R,E,L,k,u)=>{
  const p=1-(1-u)**4;
  const clouds=Array.from({length:10},(_,i)=>{
   const a=i*2.4,d=(i===0?0:12+sin(i*9)*6)*p;
   return [round(29+d*cos(a)),round(31+d*sin(a)-u*u*9),round((6+7*p+2*cos(i*7))*(1-u*u))]
  });
  for(let i=0;i<4;i++)for(const [x,y,n] of clouds){
   const r=n-i*2;
   if(r<1)continue;
   E(x-i,y-i,r,r,u<.48?heat[i+(u<.24?2:1)]:['#422a4f','#774065','#ab5863',u<.65?'#ff9434':'#e17d72'][i])
  }
  if(u<.48){E(28,28,round(13-20*u),round(13-20*u),heat[4]);E(27,28,round(11-20*u),round(11-20*u),heat[5])}
  for(let i=0;i<19;i++){
   const a=i*TAU/19,d=(21+6*sin(i*45))*p;
   R(round(28+d*cos(a)),round(28+d*sin(a)+u*u*6),i%3?2:1,u>.65?1:3,heat[(i%4)+2])
  }
 });
 const frost=frames(8,56,56,(R,E,L,k,u)=>{
  const f=1-(1-u)**4;
  for(let j=0;j<12;j++){
   const a=TAU*j/12+u*.14,s=sin(a),d=cos(a);
   const len=(j%2?23:27)*f,start=round(len*(u*.67+.15));
   for(let r=start;r<len;r++){
    const w=round((j%2?2:3.7)*Math.max(0,sin((r-start)/(len-start)*Math.PI)));
    for(let h=-w;h<=w;h++)
     R(round(27+r*d-h*s),round(27+r*s+h*d),2,2,h===-w?'#4385d5':h<0?'#4dd9ff':h===0?'#ffffff':'#b6f8ff')
   }
   for(const side of [-1,1]){
    const x=27+d*len*.69,y=27+s*len*.69;
    L(round(x),round(y),round(x+6*cos(a+side)),round(y+6*sin(a+side)),'#baffff')
   }
  }
 });
 const whirl=frames(10,52,52,(R,E,L,k,u)=>{
  E(26,26,10,9,'#251343');E(26,26,7,6,'#12071e');
  for(let j=0;j<3;j++)for(let i=0;i<54;i++){
   const v=i/54,a=j*TAU/3+v*3.25-u*TAU,r=8+v*v*16;
   const x=round(25+cos(a)*r),y=round(25+sin(a)*r);
   E(x,y,round(4-4*v),round(3-3*v),v>.68?'#7c47e9':'#ab76fa');
   R(x,y,2,2,v<.42?'#f9ecff':'#da9cff');
   if(i%11===0)R(round(x+2*cos(a)),round(y+3*sin(a)),2,2,'#f89ff2')
  }
 });
 const crystal=frames(6,27,17,(R,E,L,k,u)=>{
  for(let i=0;i<5;i++){
   const n=[7,11,8,13,8][i],x=3+5*i,tilt=i-2;
   for(let j=0;j<n;j++){
    const w=round(3*(1-(j/n)**3)),b=x+round(tilt*j/n);
    R(b-w,14-j,w*2+1,1,'#38689f');R(b-w+1,14-j,w*2,1,'#3db2e9');
    R(b,14-j,w,1,'#a6f5ff');if(j<n-2)R(b+1,14-j,1,1,ivory)
   }
   if(i===k)R(x-1,12-n,3,2,'#fff')
  }
 });
 const poison=frames(10,28,31,(R,E,L,k,u)=>{
  for(let i=0;i<4;i++){
   const f=mod(u+i*.25,1),x=round(14+(i%2?1:-1)*(9+sin(f*7+i)*2)),y=round(27-24*f),r=round(2+sin(f*3));
   E(x,y,r,r,'#347b54');E(x,y-1,r-1,r-1,'#b7f354');
   R(x-1,y-2,2,1,'#f3ffad');if(f>.85)R(x+2,y-4,1,1,'#dbe962')
  }
 });
 const spores=frames(10,33,30,(R,E,L,k,u)=>{
  for(let i=0;i<3;i++){
   const a=TAU*(i/3+u);
   const x=round(16+cos(a)*12),y=round(15+sin(a)*11);
   E(x,y,3,2,'#ad3178');R(x-1,y-4,2,8,'#fe669a');R(x-4,y-1,8,2,'#ff86cd');
   E(x,y,1,1,'#ffedbe');R(x+2,y+3,2,1,'#fea5c8')
  }
 });
 const flash=frames(6,24,21,(R,E,L,k,u)=>{
  for(let i=0;i<9;i++){
   const a=i*2.4,u1=round(5+u*5);
   for(let j=0;j<3;j++){
    const d=round((4+u1+2*sin(a*13))*u)-j*2;
    if(d<0)continue;
    const x=round(11+cos(a)*d),y=round(10+sin(a)*d);
    R(x,y,u>.55?1:2,2,j?gold:ivory)
   }
  }
  if(k<3){E(11,10,6-2*k,5-k,gold);E(11,10,4-k,4-k,ivory)}
 });
 const cannon=frames(5,29,19,(R,E,L,k,u)=>{
  for(let i=0;i<3;i++){
   const a=round((1-u)*(.9+sin(i)*.1)*9);
   E(7+i*5,9,Math.max(0,a-i*2),Math.max(0,a-1-i*3),heat[i+1])
  }
  R(2,7,round(23-16*u),5,heat[3]);R(1,8,round(15-11*u),3,heat[5]);
  for(let i=0;i<4;i++)R(round(17+6*u+i),round(3+i*4),i+1,1,heat[3])
 });
 const barb=make(27,13,(R,E,L)=>{
  R(1,5,20,3,'#419ac7');R(1,6,23,1,'#e6ffff');
  for(let i=0;i<3;i++){
   L(2+i*3,3,5+i*3,6,'#4897cd');L(2+i*3,9,5+i*3,6,'#66eaf9')
  }
  for(let j=-5;j<=5;j++)R(15,6+j,11-2*Math.abs(j),1,j<0?'#ffdf83':'#ff8f50');
  R(14,5,9,2,ivory);R(14,6,5,1,cy)
 });
 // Bake the soft edges of each moving silhouette only once. The spill
 // follows the flames rather than a circle under the enemy's feet.
 const heatmaps=new Map();
 function radiant(c,frame,x,y,w,h,amount=1){
  const glow=(c.ppView?.glow??100)/100;
  if(!glow||!amount||!c.globalAlpha)return;
  let spill=heatmaps.get(frame);
  const pad=Math.ceil(frame.width*.48);
  if(!spill){
   spill=sheet(frame.width+2*pad,frame.height+2*pad);
   const b=spill.getContext('2d');
   b.globalCompositeOperation='lighter';
   for(const [radius,alpha] of [[.32,.95],[.115,.66]]){
    b.globalAlpha=alpha;b.filter='blur('+round(frame.width*radius)+'px)';
    b.drawImage(frame,pad,pad)
   }
   b.filter='none';b.globalCompositeOperation='source-in';b.globalAlpha=1;
   b.fillStyle='#ff681e';b.fillRect(0,0,spill.width,spill.height);
   heatmaps.set(frame,spill)
  }
  const a=pad*w/frame.width,b=pad*h/frame.height;
  c.save();c.imageSmoothingEnabled=true;c.globalCompositeOperation='lighter';
  c.globalAlpha*=glow*amount;c.drawImage(spill,x-a,y-b,w+2*a,h+2*b);c.restore()
 }
 function fire(c,x,y,t,scale=1,flip=false){
  const f=ember[mod(Math.floor(t*14),8)],d=y-9*scale;
  radiant(c,f,x-11*scale,d-14*scale,23*scale,29*scale,.86+.1*sin(t*8));
  pic(c,f,x,d,scale,flip)
 }
 function status(c,e,t,full){
  c.save();c.globalAlpha*=fxOpacity(c);
  const x=e.x,y=e.y,r=e.rad,phase=t+(e.id||0)*.381;
  const s=clamp(r/12,.8,1.85),k=mod(Math.floor(phase*12),10);
  if(e.fire>0){
   if(full)light(c,x,y-4*s,41*s,'#ff5b16',.37);
   fire(c,x-r*.52,y+r*.94,phase,.84*s,true);
   if(full||e.boss)fire(c,x+r*.73,y+r*.39,phase+.24,.57*s)
  }
  if(e.stasis>0||e.ice>0){
   if(full)light(c,x,y,28*s,'#42daff',.43);
   pic(c,crystal[k%6],x,y+.95*r,s*(e.stasis>0?1.13:.66))
  }
  if(e.poison>0)pic(c,poison[k],x,y-r*.4,s);
  if(e.void>0&&full){
   c.save();c.globalAlpha*=.68;pic(c,whirl[k],x,y+r*.49,s*.72);c.restore()
  }
  if(e.blight>0)pic(c,spores[k],x,y-r*.26,s);
  c.restore()
 }
 function impact(c,x,y,age,s=1){
  if(age>=0&&age<.21&&flashLevel(c)){
   c.save();c.globalAlpha*=flashLevel(c)*fxOpacity(c);pic(c,flash[Math.floor(age/.21*6)],x,y,s);c.restore()
  }
 }
 function muzzle(c,x,y,a,u,s=1){
  if(!flashLevel(c))return;
  c.save();c.globalAlpha*=flashLevel(c)*fxOpacity(c);c.translate(round(x),round(y));c.rotate(a);pic(c,cannon[Math.min(4,Math.floor(u*5))],10*s,0,s);c.restore()
 }
 // A tiny, palette-cached rail strip and an electrical arc share the same
 // endpoint transform. The long rail is textured, the electrical path forks.
 const strips=new Map();
 function strip(col,bolt,frame){
  const id=col+'/'+Number(bolt)+'/'+frame;
  if(strips.has(id))return strips.get(id);
  const sprite=make(83,19,(R,E,L)=>{
   if(bolt){
    let y=9;
    for(let i=0;i<8;i++){
     const x=i*10+1,end=i===7?9:round(9+sin(i*4.6+frame*2.2)*5);
     L(x,y,x+10,end,col,3);L(x+1,y+1,x+11,end+1,'#eeffff');
     if(i%2)L(x+3,y,x+9,y+(i%4===1?-6:5),col);
     y=end
    }
   }else{
    R(0,7,83,5,col);R(0,9,83,1,ivory);
    for(let j=0;j<6;j++){
     const x=(j*14+frame*5)%80;
     R(x,4,3,3,col);R(x,12,3,3,col);R(x+2,6,2,7,ivory);
     R(x+6,3,3,1,col);R(x+8,15,2,1,col)
    }
   }
  },null);
  if(strips.size>96)strips.clear();
  strips.set(id,sprite);return sprite
 }
 const durations={plant:.43,minePlant:.6,pulse:.14,harpoon:.24,zap:.23,ray:.16,flame:.235,well:.47,frost:.36,
  kindle:.26,boom:.48,reel:.74,mutagen:.68,ascend:.73};
 function play(c,f,t,full,g){
  const {x,y,k,c:col,r,b}=f;
  if(!Object.prototype.hasOwnProperty.call(durations,k))return false;
  const duration=f.travel?.34:durations[k],age=t-f.t,u=age/duration;
  if(u<0||u>=1)return true;
  const power=f.heavy?1.32:1,fade=clamp((1-u)*2,0,1);
  c.save();
  c.globalAlpha*=fade*fxOpacity(c);
  if(k==='flame'||k==='well'||k==='frost'||k==='boom')c.globalAlpha*=(c.ppView?.area??100)/100;
  if(k==='pulse'){
   muzzle(c,x,y,r,u,power);
   if(f.travel){
    c.translate(x,y);c.rotate(r);c.translate(105*u,0);
    if(familyOf(b)===1){c.rotate(12*u);pic(c,sawBlade,0,0)}
    else if(familyOf(b)===3)for(const j of [-1,0,1])pic(c,missile,0,j*22*u);
    else for(const j of [-1,1])box(c,0,j*5,9,3,gold)
   }
  }else if(k==='flame'){
   const d=clamp(b,28,350);
   c.translate(round(x),round(y));c.rotate(r);
   if(full)light(c,d*.52,0,d*.7,'#ff6019',.34);
   radiant(c,jet[Math.floor(u*8)],11,-round(d*.57),round(d),round(d*1.14),full?.83:.55);
   c.globalAlpha*=full?.74:.56;
   c.drawImage(jet[Math.floor(u*8)],11,-round(d*.57),round(d),round(d*1.14));
   if(full&&u<.54&&flashLevel(c)){c.globalAlpha*=flashLevel(c);pic(c,cannon[Math.floor(u*6)],16,0,power)}
  }else if(k==='kindle'){
   const target=g?.en?.find(e=>e.id===f.to),dx=(target?.x??r)-x,dy=(target?target.y-5:b)-y;
   for(let i=trailOn(c)?countBits(c,4):0;i>=0;i--){
    const a=Math.max(0,u-i*.048),s=1-i*.17;
    const X=x+dx*a,Y=y+dy*a-4*a*(1-a)*24;
    if(!i&&full)light(c,X,Y,22,col,.84);
    fire(c,X,Y,t+i*.17,s*.78)
   }
  }else if(k==='zap'||k==='harpoon'||k==='ray'){
   const d=Math.min(1000,Math.hypot(r-x,b-y)),bolt=k==='zap',hook=k==='harpoon';
   const h=bolt?26:hook?11:clamp(f.size||2,1,7)*3.6;
   const end=hook?d*Math.min(1,u*1.58):d;
   c.translate(round(x),round(y));c.rotate(Math.atan2(b-y,r-x));
   c.drawImage(strip(col,bolt,Math.floor(u*4)),0,-round(h/2),Math.max(1,round(end)),round(h));
   if(hook)pic(c,barb,end,0,1.18);
   if(full){
    if(!bolt&&flashLevel(c))light(c,0,0,19,col,.62*flashLevel(c));
    if(flashLevel(c))light(c,end,0,24,col,.67*flashLevel(c));impact(c,end,0,u*.18,.86)
   }
  }else if(k==='frost'||k==='well'){
   const cold=k==='frost',size=clamp(r,5,260),scale=cold?size/28:size/26*(1-u*.69);
   if(full)light(c,x,y,size*.98,col,.4);
   c.globalAlpha*=cold?.68:.66;
   pic(c,cold?frost[Math.floor(u*8)]:whirl[Math.floor(u*10)],x,y,scale)
  }else if(k==='boom'){
   const size=clamp(r,20,152);
   if(full&&u<.56&&flashLevel(c))light(c,x,y,size*1.22,col,.78*(1-u)*flashLevel(c));
   c.globalAlpha*=full?.87:.62;
   pic(c,blast[Math.floor(u*11)],x,y,size/32,!!(f.id%2));
   if(full&&u<.28)impact(c,x,y,u*.6,1.7)
  }else if(k==='minePlant')pic(c,chargeMine,x,y,1);
  else if(k==='plant'||k==='ascend'){
   const size=k==='plant'?r:34,tint=b&&k==='plant'?gold:col;
   if(full)light(c,x,y,size*1.3,tint,.62);
   for(let i=0,n=countBits(c,8);i<n;i++){
    const a=i*TAU/n+u*.34,d=size*(.5+u*.56);
    pic(c,flash[Math.floor(u*6)],x+cos(a)*d,y+sin(a)*d*.5-17*u,.57)
   }
   if(k==='ascend'&&Number.isInteger(r)&&r>=0&&r<3)pic(c,talentPins[3][r],x,y-31-u*31,1.14)
  }else if(k==='mutagen'){
   const p=g?.ps?.[r],q=clamp((u-.2)/.8,0,1)**2;
   const X=x+((p?.x??x)-x)*q,Y=y+((p?.y??(y-25))-y)*q-32*sin(u*Math.PI);
   if(full)light(c,X,Y,26,col,.71);
   pic(c,mutagenIcon,X,Y,.84-.22*q);
   if(u<.52)print(c,'+1',X+12,Y-6,11,col)
  }else if(k==='reel'){
   if(full)for(const p of g?.ps||[])if(p.hp>0)for(let i=0,n=countBits(c,10);i<n;i++){
    const a=i*TAU/n+u*1.09,d=92*(1-u)+14;
    pic(c,flash[Math.floor(u*6)],p.x+d*cos(a),p.y+d*sin(a),.56)
   }
  }
  c.restore();return true
 }
 return {fire,play,status,muzzle,impact}
})();

// All positions come from the simulation clock, never from combat RNG or
// wall time. Rendering at 30 and 60 fps visits the same particle paths.
const ArenaShine=(()=>{
 const round=Math.round,PI=Math.PI;
 const palettes=[
  ['#ff9448','#ffe194'],['#ffb8ec','#fffab0'],['#ffca69','#a0f4ff'],['#68f7ff','#ff7ae2']
 ];
 function drift(c,world,t,ox,oy,w,h){
  if(c.ppView?.ambient===false||!fxOpacity(c))return;
  const n=countBits(c,35);if(!n)return;
  const [col,rim]=palettes[world],alpha=c.globalAlpha;
  // Repeat in world space so the camera never drags the dust with it.
  for(let i=0;i<n;i++){
   const a=i*2.39996,u=mod(t*(.21+.068*(i%4))+i*.38196,1),v=sin(PI*u);
   const x0=mod(83+i*217.73+21*sin(a+u*5)+u*18,576);
   const y0=mod(i*135.42+(world===1||world===2?1:-1)*u*112,576);
   const xStart=x0+Math.ceil((ox-w-x0)/576)*576;
   const yStart=y0+Math.ceil((oy-h-y0)/576)*576;
   for(let x=xStart;x<=ox+w;x+=576)for(let y=yStart;y<=oy+h;y+=576){
    const color=i%3?col:rim;
    c.globalAlpha=alpha*fxOpacity(c)*v*.72;
    if(world===3)box(c,x,y,2,6,color);
    else if(world===2)box(c,x,y,i%2?4:2,i%2?2:4,color);
    else box(c,x,y,2,world===0?3:2,color);
    c.globalAlpha=alpha;
    if(i%3===0&&v>.66){
     const f=(v-.66)*2.94;
     light(c,x,y,19,color,f*.48);
     twinkle(c,x,y,2+5*f,color,.95*f)
    }
   }
  }
 }
 // Scatter from a single point, with bright tips and short tapered tails.
 // A fixed seed from the event rotates each fan without allocating sprites.
 function spray(c,x,y,id,col,u,n,span,fall){
  if(!n||u<0||u>=1)return;
  const out=1-(1-u)**3,fade=(1-u*u),alpha=c.globalAlpha;
  const a=alpha*fxOpacity(c)*fade;
  if(a<.03)return;
  const trail=trailOn(c);
  for(let j=0;j<n;j++){
   const k=id*.69+j*2.39996,l=span*(.57+mod(id*7+j*13,23)*.019);
   const dx=cos(k)*l,dy=sin(k)*l*.88;
   const px=x+out*dx,py=y+out*dy+fall*u*(u-.42);
   const r=j%3?2:3;
   if(trail&&u<.68){
    const v=Math.max(0,u-.074),d=out-1+(1-v)**3;
    c.globalAlpha=a*.55;
    box(c,px-d*dx,py-d*dy-fall*(u-v)*(u+v-.42),r,r,col);
    box(c,px-d*dx*.49,py-d*dy*.49-fall*.5*(u-v)*(u+v-.42),r,r,col)
   }
   c.globalAlpha=a;
   box(c,px-1,py-1,r,r,j%2?col:'#fff3bb');
   if(j%5===0&&u>.08&&u<.8){
    c.globalAlpha=alpha;
    twinkle(c,px,py,2+5*sin((u-.08)*PI/.72),col,fade)
   }
  }
  c.globalAlpha=alpha
 }
 // Tiny flecks lift away from a running foot. One puff per long stride,
 // tied to the animation phase, so a stopped or frozen foe emits no trail.
 function steps(c,e,t){
  if(!trailOn(c)||e.stasis>0||e.airUntil>t||e.speed<=0||!fxOpacity(c))return;
  const heavy=e.boss||e.chief||e.warden,fast=e.kind===1||e.haste>0||e.dash;
  if(!heavy&&!fast&&!e.elite)return;
  const u=mod(e.phase/TAU+(e.id||0)*.39,1);
  if(u>.6)return;
  const n=countBits(c,heavy?6:3),a=c.globalAlpha;
  c.globalAlpha=a*(1-u/.6)*.64*fxOpacity(c);
  for(let i=0;i<n;i++){
   const s=i%2?1:-1;
   const x=e.x+s*(e.rad*.55+i*2+u*13)-e.face*(9+u*18);
   const y=e.y+e.rad*.89-sin(u*4)*(5+(i%3)*5),w=heavy?5:3;
   box(c,x,y,w+1,w,e.dash||e.elite?'#ffc475':'#c3b9df')
  }
  c.globalAlpha=a
 }
 // Use the enemy's actual reload clock. Artillery and smash attacks have
 // separate telegraphs, so never paint the projectile cue on those.
 function charge(c,e,g){
  if(!g||!(e.kind===3||e.boss)||e.gunner||e.role===7||e.captain||e.riftGuard||
     !(e.shoot>0&&e.shoot<.34*e.reload)||!fxOpacity(c)||!flashLevel(c)||
     e.stasis>0||e.airUntil>g.t||e.blindUntil>g.t||e.charmedUntil>g.t||
     g.d<rangedWave&&!(g.d===5&&e.boss))return;
  let who=null,d=330;
  for(const p of g.ps)if(p.hp>0){
   const z=dist(p,e);
   if(z<d){who=p;d=z}
  }
  if(!who||g.rush&&(!g.views||!clearShot(g,e,who)))return;
  const u=1-e.shoot/(.34*e.reload),col='#ff465c',a=angle(e,who);
  const x=e.x+cos(a)*e.rad*.94,y=e.y+sin(a)*e.rad*.94-3;
  const f=u*flashLevel(c);
  light(c,x,y,19+15*u,col,f);
  const alpha=c.globalAlpha;
  c.globalAlpha=alpha*f*fxOpacity(c);
  for(let i=0,n=countBits(c,6);i<n;i++){
   const r=(1-u)*18+4,b=TAU*i/n+u*1.14;
   box(c,x+cos(b)*r-1,y+sin(b)*r-1,3,3,col)
  }
  c.globalAlpha=alpha;twinkle(c,x,y,3+u*8,col,u)
 }
 const hostileCore=make(21,21,(R,E)=>{
  E(10,10,8,8,'#74102d');E(10,10,8,7,'#fc2547');
  E(10,10,6,6,'#ff6947');E(10,10,4,4,'#ffdd9e');
  E(10,10,3,3,'#fffdf3');R(5,5,3,2,'#ffb7a0')
 });
 function hostile(c,s,t,full){
  const x=s.x,y=s.y;
  if(full&&trailOn(c)&&fxOpacity(c)){
   const a=c.globalAlpha,dx=s.dx||0,dy=s.dy||0;
   for(let j=countBits(c,5);j>=1;j--){
    const u=j*.036,k=sin(t*16+j*.86)*j*.005,w=9-j;
    c.globalAlpha=a*(.86-j*.12)*fxOpacity(c);
    box(c,x-dx*u-dy*k-w/2,y-dy*u+dx*k-w/2,w,w,j>2?'#ff365f':'#ffb361')
   }
   c.globalAlpha=a
  }
  light(c,x,y,27,'#ff103b',.72);
  c.drawImage(hostileCore,round(x)-10,round(y)-10)
 }
 function shatter(c,f,age,full){
  const u=age/.49;
  if(!full||u<0||u>=1||!fxOpacity(c))return;
  const {x,y,id,c:col}=f,large=f.r>=25,span=clamp(f.r*1.52+17,28,102);
  if(u<.5&&flashLevel(c)){
   const k=1-u*2;
   light(c,x,y,span*1.24,col,k*.84*flashLevel(c));
   twinkle(c,x,y-4,span*.43*k,col,k)
  }
  spray(c,x,y,id,col,u,countBits(c,large?19:11),span,large?50:34)
 }
 function strike(c,f,age){
  if(age<0||age>=.23)return;
  const u=age/.23,crit=f.b===1,col=crit?gold:f.c||ivory;
  const x=f.x,y=f.y+11;
  if(crit){
   twinkle(c,x,y,18*(1-u),col,1-u*u);
   light(c,x,y,39,col,.48*(1-u)*flashLevel(c))
  }
  spray(c,x,y,f.id,col,u,countBits(c,crit?9:5),crit?46:27,9)
 }
 const receipts=new WeakMap();
 function gather(c,p,t){
  if(!p.book||!fxOpacity(c)||!countBits(c,6))return;
  let state=receipts.get(p);
  const income=p.book.income;
  if(!state||t<state.t||t-state.t>.25){
   receipts.set(p,{income,xp:p.xp,lv:p.lv,t,at:-1});return
  }
  const paid=income>state.income;
  if((paid||p.xp>state.xp||p.lv>state.lv)&&(t-state.at>.19||paid&&!state.gold)){
   state.at=t;state.gold=paid;state.left=sin(t*19)<0?-1:1
  }
  state.t=t;state.income=income;state.xp=p.xp;state.lv=p.lv;
  const u=(t-state.at)/.38;
  if(u<0||u>=1)return;
  const x=p.x+state.left*(21+u*7),y=p.y+13-u*32,col=state.gold?gold:cy;
  twinkle(c,x,y,10*sin(PI*u),col);
  light(c,x,y,26,col,.61*(1-u));
  spray(c,x,p.y+9,state.at,col,u,countBits(c,6),18,-14)
 }
 return {drift,steps,charge,hostile,shatter,strike,gather}
})();
