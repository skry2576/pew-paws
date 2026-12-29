// The map has its own camera. No event here changes the arena zoom or joystick.
// Keep the camera relative to the root when a purchase grows a new row.
let atlasCamera=null,atlasCompact=false;
function treeNotice(message){
 // Occupy the hint row, never the purchase button or a tappable node.
 const tools=el.querySelector('.atlasTools'),line=el.querySelector('.treeMessage');
 if(!tools||!line){
  const panel=el.querySelector('.treePanel');
  if(panel){const note=document.createElement('p');note.className='treeMessage';note.textContent=message;panel.before(note)}
  return
 }
 tools.classList.add('hasNote');line.textContent=message;
 setTimeout(()=>{if(line.isConnected){tools.classList.remove('hasNote');line.textContent=''}},1850)
}
function openAtlas(personal=false){
 const map=$('.pathMap');
 if(!map)return;
 const back=personal?'later':'treeBack',key=personal?'run'+game.ps[me].h:'path'+pathTab+'-'+cfg.h+'-'+pathSchool;
 const details=$('.treePanel'),pin=map.querySelector('[aria-pressed=true]');
 const buy=details?.querySelector('.rankBuy,.rankParent');
 let dock;
 if(buy){
  dock=document.createElement('div');dock.className='rankDock';dock.append(buy);
  details.after(dock)
 }
 if(atlasCompact){
  const scroll=document.createElement('div');scroll.className='mapScroll';
  map.before(scroll);scroll.append(map);scroll.scrollLeft=(scroll.scrollWidth-scroll.clientWidth)/2;
  scroll.insertAdjacentHTML('beforebegin',btn('atlasExpand','Развернуть дерево','atlasExpand'));
  if(dock){el.querySelector('.bottom')?.remove();el.append(dock)}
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
  row.append(toggle,schoolsRow);head.append(row,switcher);
  const picker=el.querySelector('.crewTree');if(picker)head.append(picker)
 }
 if(ascend)head.append(ascend);
 const stage=document.createElement('div');stage.id='atlasWindow';
 stage.tabIndex=0;stage.setAttribute('aria-label','Перетаскивай дерево. Масштаб меняется двумя пальцами или колёсиком');
 stage.append(map);
 const tools=document.createElement('div');tools.className='atlasTools';
 const hint=matchMedia('(pointer:fine)').matches?'Колесо · масштаб':'Щипок · масштаб';
 const route=map.dataset.total?btn('nextPoint','<b>'+map.dataset.total+'</b> · К доступному ›','atlasNext','',!map.querySelector('.open')):'';
 tools.innerHTML='<div class="atlasHint">'+(route||'<small>Тяни карту · '+hint+'</small>')+'</div>'+
  '<span role="status" class="treeMessage"></span><div class="atlasScale">'+
  '<button aria-label="Уменьшить">−</button><button aria-label="Дерево целиком">100%</button><button aria-label="Увеличить">+</button></div>';
 const [minus,fit,plus]=tools.querySelectorAll('.atlasScale button');
 el.classList.add('atlasView');el.replaceChildren(head,stage,tools,details);if(dock){el.classList.add('hasRanks');el.append(dock)}el.scrollTop=0;
 if(!atlasCamera||key!==atlasCamera.key)atlasCamera={key,zoom:0,x:0,y:0};
 const a=atlasCamera;
 const minimum=()=>clamp(.95*stage.clientHeight/map.offsetHeight,.12,.55);
 // x and y are the root's screen coordinates in fractions of viewport width.
 function draw(){
  const w=stage.clientWidth,h=stage.clientHeight,mw=map.offsetWidth*a.zoom,mh=map.offsetHeight*a.zoom;
  if(!w||!h)return;
  const x=clamp(w*a.x,-mw/2+Math.min(w*.32,mw/2),w+mw/2-Math.min(w*.32,mw/2));
  const y=clamp(w*a.y,Math.min(h*.32,mh/2)-mh,h-Math.min(h*.32,mh/2));
  a.x=x/w;a.y=y/w;
  map.style.transform='translate3d('+Math.round(x-mw/2)+'px,'+Math.round(y)+'px,0) scale('+a.zoom+')';
  fit.textContent=Math.round(a.zoom*100)+'%';
  minus.disabled=a.zoom<=minimum();plus.disabled=a.zoom>=2.6
 }
 function reset(){
  const w=stage.clientWidth,h=stage.clientHeight;
  a.zoom=clamp(Math.min(.99*w/map.offsetWidth,.95*h/map.offsetHeight),minimum(),1.45);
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
  z=clamp(z,minimum(),2.6);
  const ratio=z/a.zoom,w=stage.clientWidth;
  a.x=x/w+(a.x-x/w)*ratio;a.y=y/w+(a.y-y/w)*ratio;
  a.zoom=z;draw()
 }
 if(!a.zoom){
  reset();
  if(a.zoom<.94){a.zoom=.94;a.y=.04}
 }else if(a.zoom<.69)a.zoom=.94;
 reveal();
 stage.addEventListener('focusin',e=>{
  if(!e.target.matches('.treePin:focus-visible'))return;
  const s=stage.getBoundingClientRect(),r=e.target.getBoundingClientRect();
  if(r.left<s.left||r.right>s.right||r.top<s.top||r.bottom>s.bottom){
   a.x+=(s.left+s.width/2-r.left-r.width/2)/s.width;
   a.y+=(s.top+s.height/2-r.top-r.height/2)/s.width;draw()
  }
 });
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
  else if(e.key==='0')reset();
  else if(e.key==='Home'){a.x=.5;a.y=.04;a.zoom=1;draw()}
  else return;
  e.preventDefault()
 });
}

// The view survives tree redraws. Capturing on the button itself would
// release the finger the moment a purchase replaces that button.
let rankPress=null;
function endRankPress(){
 const state=rankPress;if(!state)return;
 rankPress=null;clearTimeout(state.timer);
 el.querySelector('.rankBuy')?.classList.remove('pressing');
 if(el.hasPointerCapture(state.id))el.releasePointerCapture(state.id)
}
function activeRankButton(s){
 const b=el.querySelector('.rankBuy');
 if(screenName!=='paths'||pathTab!==s.tab||!b||b.disabled||b.dataset.go!==s.go||Number(b.dataset.n)!==s.n)return null;
 const r=b.getBoundingClientRect();
 return s.x>=r.left&&s.x<=r.right&&s.y>=r.top&&s.y<=r.bottom?b:null
}
function repeatRank(s){
 if(rankPress!==s)return;
 if(!activeRankButton(s))return endRankPress();
 const key=s.go==='perkBuy'?'perk':s.go==='echoBuy'?'echo':'core';
 const values=key==='perk'?account.perks[cfg.h]:account[key],before=values[s.n];
 if(!invest(key,s.n))return endRankPress();
 s.count++;
 const next=activeRankButton(s);
 if(!next||values[s.n]!==before+1||progressNotice)return endRankPress();
 next.classList.add('pressing');
 s.timer=setTimeout(()=>repeatRank(s),s.count<4?190:110)
}
el.addEventListener('pointerdown',e=>{
 if(rankPress){endRankPress();return}
 const b=e.target.closest('.rankBuy');
 if(!b||b.disabled||e.button!==0||e.isPrimary===false)return;
 e.preventDefault();
 const s=rankPress={id:e.pointerId,tab:pathTab,go:b.dataset.go,n:Number(b.dataset.n),x:e.clientX,y:e.clientY,count:0};
 if(e.isTrusted)el.setPointerCapture(e.pointerId);
 b.classList.add('pressing');audioStart();sound('click');
 s.timer=setTimeout(()=>repeatRank(s),360)
});
document.addEventListener('pointermove',e=>{
 const s=rankPress;if(!s||e.pointerId!==s.id)return;
 s.x=e.clientX;s.y=e.clientY;
 if(!activeRankButton(s))endRankPress()
});
document.addEventListener('pointerup',e=>{
 const s=rankPress;if(!s||e.pointerId!==s.id)return;
 s.x=e.clientX;s.y=e.clientY;
 const single=!s.count&&activeRankButton(s);
 endRankPress();
 if(single)pathTap(s.go,s.n)
});
for(const type of ['pointercancel','lostpointercapture'])document.addEventListener(type,e=>{
 if(rankPress?.id===e.pointerId)endRankPress()
});
window.addEventListener('blur',endRankPress);
document.addEventListener('visibilitychange',endRankPress);
el.addEventListener('contextmenu',e=>{if(rankPress||e.target.closest('.rankBuy'))e.preventDefault()});
// Touch and mouse purchases happen on release or in repeatRank. Preserve
// keyboard and assistive technology clicks, which have zero click count.
el.addEventListener('click',e=>{
 if(e.detail&&e.target.closest('.rankBuy')){e.stopPropagation();e.preventDefault()}
},true);
