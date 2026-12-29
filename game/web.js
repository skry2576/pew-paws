// Only included in the standalone desktop edition.
function webNotes(){
 show('notes','<div class="modal webNotes"><h1>'+$('#edition').textContent+'</h1><ul>'+$('#webNews').innerHTML+'</ul><p>Сборка '+$('#desktop').dataset.build+' · Одиночная игра. Для кооператива по Wi-Fi установи APK на оба телефона.</p><a href="'+$('#apk').href+'" rel="noreferrer">Скачать APK для Android ↓</a>'+btn('home','Назад','gold')+'</div>','overlay')
}
function paintSky(){
 const sky=$('#sky'),c=sky.getContext('2d'),w=sky.width=Math.ceil(innerWidth/4),h=sky.height=Math.ceil(innerHeight/4);
 let seed=2764;
 const random=n=>Math.floor(n*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296));
 function rect(x,y,a,b,ink){c.fillStyle=ink;c.fillRect(x,y,a,b)}
 for(let i=0;i<w*h/390;i++){
  let x=random(w),y=random(h*.6);
  rect(x,y,1,1,['#bb88e5','#ffdbb4','#8357ac'][random(3)]);
  if(i%16===0){rect(x-1,y,3,1,'#ebbbe1');rect(x,y-1,1,3,'#ffe5dd')}
 }
 for(let i=0;i<w/12;i++){
  const x=random(w),y=Math.floor(.42*h)+random(h*.36);
  rect(x,y,12+random(40),1,'#ff9b9540');rect(x+7,y-1,4+random(16),1,'#ff9b952d')
 }
 for(let j=0;j<3;j++){
  let ink=['#683562','#39224e','#1b1433'][j];
  for(let x=-3;x<w;){
   let a=8+random(17),y=Math.floor(h*(.69+j*.09))+random(h*.12)-random(h*.14);
   rect(x,y,a,h-y,ink);rect(x+2,y-2,a-5,2,ink);
   if(random(3)===1){
    rect(x+4,y-9,1,9,ink);rect(x+4,y-10,1,1,'#ff7898');rect(x+2,y-5,5,1,ink)
   }
   for(let yy=y+2;yy<h;yy+=4)for(let xx=x+2;xx<x+a-2;xx+=4)
    if(!random(4))rect(xx,yy,2,2,['#ffb46699','#f07b9599','#9055b0a0'][random(3)]);
   x+=a+random(4)
  }
 }
}
paintSky();
window.addEventListener('resize',paintSky);
new ResizeObserver(resize).observe(shell);
function updatePanel(){
 const i=game?.ps[me]?.h??cfg.h;
 $('#webFace').innerHTML=img(Wardrobe.portrait(i,game?.ps[me]?.skin??cfg.looks[i]));
 $('#power').textContent=game||screenName==='setup'?heroes[i][2]:'Способность';
 $('#fresh').hidden=screenName!=='home'||!$('#fresh').hasAttribute('href')
}
new MutationObserver(updatePanel).observe(el,{childList:true});
updatePanel();
const keycaps=[...document.querySelectorAll('#desktop kbd[data-key]')];
function updateKeys(){
 for(const key of keycaps)key.classList.toggle('down',key.dataset.key.split(' ').some(code=>keys.has(code)))
}
for(const event of ['keydown','keyup','blur'])window.addEventListener(event,updateKeys);
document.addEventListener('keydown',e=>{
 if(e.code!=='Enter'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target!==document.body)return;
 const next=el.querySelector('button.gold.cta,button[data-go="solo"].gold');
 if(next&&(screenName==='home'||screenName==='pause'||screenName==='setup'&&setupType==='solo')){e.preventDefault();next.click()}
});
// Only a same-origin build identifier is fetched. Never reload an active run.
let checkingBuild=false;
async function checkWebBuild(){
 if(location.protocol!=='https:'||document.hidden||checkingBuild)return;
 checkingBuild=true;
 try{
  const response=await fetch('./version.json?t='+Date.now(),{cache:'no-store',credentials:'omit',redirect:'error'});
  if(!response.ok)return;
  const {id}=await response.json();
  if(typeof id!=='string'||!/^[0-9a-f]{12}$/.test(id)||id===$('#desktop').dataset.build)return;
  $('#fresh').href='?v='+id;
  updatePanel()
 }catch{}finally{checkingBuild=false}
}
checkWebBuild();
document.addEventListener('visibilitychange',checkWebBuild);
setInterval(checkWebBuild,60000);
