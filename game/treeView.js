// The map has its own camera. No event here changes the arena zoom or joystick.
// Keep the camera relative to the root when a purchase grows a new row.
let atlasCamera=null,atlasCompact=false;
function openAtlas(personal=false){
 const map=$('.pathMap');
 if(!map)return;
 const back=personal?'later':'treeBack',key=personal?'run'+game.ps[me].h:'path'+pathTab+'-'+cfg.h+'-'+pathSchool;
 const details=$('.treePanel'),pin=map.querySelector('[aria-pressed=true]');
 if(atlasCompact){
  map.insertAdjacentHTML('beforebegin',btn('atlasExpand','Развернуть дерево','atlasExpand'));
  return
 }
 const tabRow=$(personal?'.growthTabs':'.pathBar');
 const schoolsRow=$('.schoolTabs'),switcher=$('.picks'),ascend=$('.ascend');
 const hero=!personal&&pathTab===1;
 const title=personal?'<b>Ур. '+game.ps[me].lv+' · '+pointText(game.ps[me].spare)+'</b>':pathWallet();
 const bar='<div class="atlasHead">'+btn(back,ico.back,'square')+title+
    btn('atlasShrink','Обзор','atlasBrief')+'</div>';
 const head=document.createElement('header');
 head.innerHTML=bar;
 head.querySelector('[data-go="'+back+'"]').setAttribute('aria-label',personal?'Вернуться к забегу':'Назад');
 head.append(tabRow);
 if(hero){
  const row=document.createElement('div');row.className='atlasClasses';
  const toggle=document.createElement('button');
  toggle.innerHTML=img(Wardrobe.portrait(cfg.h,cfg.looks[cfg.h]))+' ▾';
  toggle.setAttribute('aria-label','Герой · '+heroes[cfg.h][0]+'. Сменить');
  toggle.setAttribute('aria-expanded','false');
  switcher.hidden=true;
  toggle.onclick=()=>{switcher.hidden=!switcher.hidden;toggle.setAttribute('aria-expanded',String(!switcher.hidden));reveal()};
  row.append(toggle,schoolsRow);head.append(row,switcher)
 }
 if(ascend)head.append(ascend);
 const stage=document.createElement('div');stage.id='atlasWindow';
 stage.tabIndex=0;stage.setAttribute('aria-label','Перетаскивай дерево. Масштаб меняется двумя пальцами или колёсиком');
 stage.append(map);
 const tools=document.createElement('div');tools.className='atlasTools';
 tools.innerHTML='<small>Тяни карту · '+(matchMedia('(pointer:fine)').matches?'масштаб колёсиком':'масштаб двумя пальцами')+'</small>'+
  '<button aria-label="Уменьшить">−</button><button aria-label="Дерево целиком">100%</button><button aria-label="Увеличить">+</button>';
 const [minus,fit,plus]=tools.querySelectorAll('button');
 el.classList.add('atlasView');el.replaceChildren(head,stage,tools,details);el.scrollTop=0;
 if(!atlasCamera||key!==atlasCamera.key)atlasCamera={key,zoom:0,x:0,y:0};
 const a=atlasCamera;
 // x and y are the root's screen coordinates in fractions of viewport width.
 function draw(){
  const w=stage.clientWidth,h=stage.clientHeight,mw=map.offsetWidth*a.zoom,mh=map.offsetHeight*a.zoom;
  if(!w||!h)return;
  const x=clamp(w*a.x,-mw/2+Math.min(w*.32,mw/2),w+mw/2-Math.min(w*.32,mw/2));
  const y=clamp(w*a.y,Math.min(h*.32,mh/2)-mh,h-Math.min(h*.32,mh/2));
  a.x=x/w;a.y=y/w;
  map.style.transform='translate3d('+Math.round(x-mw/2)+'px,'+Math.round(y)+'px,0) scale('+a.zoom+')';
  fit.textContent=Math.round(a.zoom*100)+'%';
  minus.disabled=a.zoom<=.55;plus.disabled=a.zoom>=2.6
 }
 function reset(){
  const w=stage.clientWidth,h=stage.clientHeight;
  a.zoom=clamp(Math.min(.99*w/map.offsetWidth,.95*h/map.offsetHeight),.55,1.45);
  a.x=.5;a.y=(h-map.offsetHeight*a.zoom)/(2*w);draw()
 }
 function reveal(){
  draw();
  if(!pin)return;
  const s=stage.getBoundingClientRect(),r=pin.getBoundingClientRect(),gap=s.width*.028;
  a.x+=(Math.max(0,s.left+gap-r.left)-Math.max(0,r.right+gap-s.right))/s.width;
  a.y+=(Math.max(0,s.top+gap-r.top)-Math.max(0,r.bottom+gap-s.bottom))/s.width;draw()
 }
 function zoom(z,x=stage.clientWidth/2,y=stage.clientHeight/2){
  z=clamp(z,.55,2.6);
  const ratio=z/a.zoom,w=stage.clientWidth;
  a.x=x/w+(a.x-x/w)*ratio;a.y=y/w+(a.y-y/w)*ratio;
  a.zoom=z;draw()
 }
 if(!a.zoom){
  reset();
  if(a.zoom<.94){zoom(.94);reveal()}
 }else reveal();
 fit.onclick=reset;minus.onclick=()=>zoom(a.zoom/1.2);plus.onclick=()=>zoom(a.zoom*1.2);
 stage.addEventListener('wheel',e=>{
  e.preventDefault();const r=stage.getBoundingClientRect();
  zoom(a.zoom*Math.exp(-clamp(e.deltaY,-150,150)*.0018),e.clientX-r.left,e.clientY-r.top)
 },{passive:false});
 const touches=new Map();
 let drag=false;
 function centre(){
  const [p,q]=touches.values();
  return q?{x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.max(10,Math.hypot(q.x-p.x,q.y-p.y))}:p
 }
 stage.addEventListener('pointerdown',e=>{
  if(e.button!==0||touches.size>=2)return;
  if(!touches.size)drag=false;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  (e.target.closest('.treePin')||stage).setPointerCapture(e.pointerId);
  if(touches.size===2)drag=true
 });
 stage.addEventListener('pointermove',e=>{
  const pos=touches.get(e.pointerId);
  if(!pos)return;
  if(!drag&&Math.hypot(e.clientX-pos.x,e.clientY-pos.y)<5)return;
  drag=true;
  const before=centre();
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const after=centre(),r=stage.getBoundingClientRect();
  a.x+=(after.x-before.x)/r.width;a.y+=(after.y-before.y)/r.width;
  if(after.d)zoom(a.zoom*after.d/before.d,after.x-r.left,after.y-r.top);
  else draw()
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,e=>touches.delete(e.pointerId));
 stage.addEventListener('click',e=>{if(drag&&e.detail){e.preventDefault();e.stopPropagation()}},true);
 stage.addEventListener('dragstart',e=>e.preventDefault());
 stage.addEventListener('keydown',e=>{
  const delta={ArrowRight:[-1,0],ArrowLeft:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
  if(delta){a.x+=delta[0]*.13;a.y+=delta[1]*.13;draw()}
  else if(e.key==='+'||e.key==='=')zoom(a.zoom*1.2);
  else if(e.key==='-')zoom(a.zoom/1.2);
  else if(e.key==='0'||e.key==='Home')reset();
  else return;
  e.preventDefault()
 });
}
