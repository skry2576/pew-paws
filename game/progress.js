// Touch-friendly progression hub. Focus previews are harmless. Currency
// changes only on a labelled purchase or the second rebirth button.
const sparkIcon=pixels(22,22,(R,E,L,P,S)=>{
 P('#297692',11,1,15,7,21,11,15,15,11,21,7,15,1,11,7,7);
 P('#75f9e4',11,1,14,8,20,11,14,13,11,19,8,13,2,11,8,8);
 P('#ebffcc',11,4,12,10,16,11,12,12,11,16,10,12,6,11,10,10);
 R(4,3,2,2,ivory);R(16,17,2,2,ivory)
});
const heartIcon=pixels(22,22,(R,E,L,P,S)=>{
 P('#b65345',11,1,20,7,19,16,11,21,3,16,2,7);
 P('#ffe05d',11,2,19,7,18,15,11,19,4,15,3,7);
 E(11,10,6,6,'#994751');E(11,9,5,5,'#ff7856');R(9,6,4,4,ivory);S(ivory,5,8,8,5,12,4)
});
const lockIcon=pixels(14,16,(R,E)=>{
 E(7,6,4,5,'#ebe5ff');E(7,6,2,3,navy);R(1,6,12,9,'#b892e3');R(2,7,10,6,'#eed7ff');R(6,9,3,4,ink)
});
const sparkArt=()=>img(sparkIcon);
const costArt=(n,core=false)=>'<span class="sparkCost">'+img(core?heartIcon:sparkIcon)+n+'</span>';
let pathTab=0,pathSchool=0,focusArm=10,skinPeek=0,pathOrigin=null;
function chooseBranch(s){
 const h=cfg.h;pathSchool=clamp(s,0,4);
 const k=2*pathSchool;
 focusArm=byLine(h,k,Math.min(4,account.path[h][byLine(h,k,0)]+1))
}
function openPath(tab=0,focus=-1){
 if(game){
  if(!['lost','won'].includes(game.phase)||net)return;
  syncSparks();home()
 }
 pathOrigin={screen:screenName,type:setupType,y:el.scrollTop};
 pathTab=clamp(tab,0,3);skinPeek=pathTab===3&&focus>=0?focus:cfg.looks[cfg.h];
 if(pathTab===1&&focus>=10){pathSchool=schoolOf(cfg.h,focus);focusArm=focus}
 else chooseBranch(armPage>=0?armPage:account.using[cfg.h]>=0?planBranch(account.using[cfg.h]):0);
 showPath()
}
function closePath(start=false){
 const prev=pathOrigin;pathOrigin=null;
 if(start)setup(['host','join','solo'].includes(prev?.type)&&prev?.screen==='setup'?prev.type:'solo');
 else if(prev?.screen==='setup')setup(prev.type);
 else home();
 if(!start)el.scrollTop=prev?.y||0
}
function invest(kind,n){
 if(screenName!=='paths'||!unlockNode(account,cfg.h,kind,n))return;
 if(kind==='arm')focusArm=n;
 if(!writeProfile())toast(progressNotice);
 else if(kind==='style')toast('Выбран стиль «'+styleNames[cfg.h][n]+'»');
 else if(kind==='arm')toast('В арсенале · '+arsenal(cfg.h)[n].name);
 else if(kind==='core'&&account.core[n]===4&&prestigeGain(account))toast('Ветка завершена! Доступно перерождение');
 showPath(true)
}
function pathWallet(){
 return '<div class="pathWallet">'+costArt(account.sparks)+
  '<span>Искры</span><b></b>'+costArt(account.cores,true)+'<span>Ядра</span></div>'
}
function coreLane(echo,k){
 const kind=echo?'echo':'core',rank=account[kind][k],price=echo?1:commonCosts[rank];
 const wallet=echo?account.cores:account.sparks,tree=(echo?echoNodes:treeNodes)[k],title=(echo?echoNames:baseNames)[k];
 const glyph=echo?[itemSprites[5],talentPins[cfg.h][1],itemSprites[7]][k]:[itemSprites[6],itemSprites[0],coinSprite][k];
 const amount=(echo?[3,10,9]:[4,10,5])[k],initial=rank*amount;
 const what=echo?['к здоровью','урона до 6 целям в радиусе 195 при нажатии умения','к радиусу сбора'][k]:
  ['к здоровью','урона каждой пятой атакой при попадании, до 1 раза за 0,6 с','монет в начале забега'][k];
 const bars=tree.map((step,i)=>'<i class="'+(i<rank?'spent':i===rank?'at':'')+'" title="'+step+'">'+(i<rank?'✓':numerals[i])+'</i>').join('');
 return '<article class="pathLane"><div class="laneName">'+img(glyph)+'<div><small>'+title+' · '+rank+' / 4</small><b>'+tree[Math.min(3,rank)]+'</b></div>'+
  (rank<4?btn(echo?'echoBuy':'sparkBuy','Взять '+costArt(price,echo),'buyRank'+(wallet>=price?' lit':''),k,wallet<price):'<strong>Готово</strong>')+'</div>'+
  '<div class="laneSteps">'+bars+'</div><p><b>+'+initial+(rank<4?' → +'+(initial+amount):'')+'</b> '+what+'.</p></article>'
}
function basePage(echo=false){
 const n=prestigeGain(account),left=12-account.cores-account.echo.reduce((a,b)=>a+b,0);
 const link=!left?'<p>Все ядра получены.</p>':n?btn('reform','Переродиться · +'+costArt(n,true),'gold ascend'):
  '<p>Доведи одну общую ветку до IV. При перерождении за неё получишь ядро.</p>';
 const rules='<details class="yieldInfo"><summary>Как получать Искры</summary><p>За волны, с шансом 1% за каждого побеждённого врага и по одной за каждые 500 заработанных за забег монет. Покупки не мешают накоплению. Продажа оружия не считается.</p>'+
  difficulties.map((a,i)=>'<div class="row"><b style="color:'+a.color+'">'+a.name+'</b><span>'+waveSparks(20,i)+' за 20 волн</span></div>').join('')+
  '<p>Искры сохраняются после волны и в конце забега. Потрать их перед следующим стартом.</p></details>';
 return '<div class="pathIntro"><h2>'+(echo?'Перерождение · '+account.cycles:'Общие усиления')+'</h2>'+
  (echo?'<p>Навыки за ядра остаются навсегда. Перерождение возвращает завершённые общие ветки на начало. Оружие, стили и облики сохраняются.</p>'+link:
  '<p>Действуют для всей пятёрки со следующего забега.</p>'+(n?btn('treeTab','Доступно перерождение · +'+costArt(n,true),'gold ascend',2):''))+'</div>'+
  [0,1,2].map(k=>coreLane(echo,k)).join('')+(echo?'':rules)
}
function confirmRebirth(){
 const n=prestigeGain(account);if(!n)return;
 const reset=baseNames.filter((_,j)=>account.core[j]===4).slice(0,n);
 show('rebirth','<div class="modal center"><h2>Перерождение</h2><p>Вернутся к началу ветки «'+reset.join('», «')+'». Их бонусы придётся купить заново.</p><p>У тебя останутся Искры, открытые облики, оружие, стили и все усиления за ядра.</p>'+
  btn('reformAccept','Получить '+costArt(n,true),'gold')+btn('reformNo','Оставить усиления')+'</div>','overlay')
}
function schoolTabs(value,act,all=false){
 return '<div class="schoolTabs'+(all?' basePick':'')+'">'+(all?btn(act,'База',value===-1?'on':'',-1):'')+
  schools.map(([title,a,id],s)=>'<button data-go="'+act+'" data-n="'+s+'" style="--school:'+a+'" class="'+(value===s?'active':'')+'" aria-pressed="'+(value===s)+'">'+img(sigils[id])+'<span>'+title+'</span></button>').join('')+'</div>'
}
function coachItems(h,i){
 const s=planBranch(i),j=i%3;
 const ids=[wearKeys['tale'+h+'_'+(s*4+[0,2,1][j])],wearKeys['channel'+s+[3,2,1][j]],wearKeys['cast'+h+((s+j)%4)]];
 return ids.map(n=>'<span>'+img(gearIcon(h,n))+items[n][1]+'</span>').join('')
}
function styleCard(h,i){
 const g=styleGear(h,i),owned=ownsStyle(account,h,i),active=account.using[h]===i,ready=styleReady(account,h,i);
 const cost=styleCosts[i%3],arm=arsenal(h)[g],label=styleNames[h][i];
 const action=owned?btn('equipStyle',active?'✓ Снять':'Выбрать',active?'on':'',active?-1:i):
  ready?btn('learnStyle','Взять '+costArt(cost),'',i,account.sparks<cost):
  btn('node',img(lockIcon)+' К узлу','',g);
 return '<article class="styleCard'+(active?' chosen':'')+'"><div class="row"><b>'+label+'</b>'+action+'</div>'+
  '<p>'+styleTriggers[h][i%3]+'</p><small>'+(!ready?'Открой':'Оружие')+' · '+arm.name+(challengeStyle[h]===i?' · Задание на облик':'')+'</small>'+
  '<details><summary>Предметы сборки</summary><div class="styleItems">'+coachItems(h,i)+'</div></details></article>'
}
function gunTree(){
 const h=cfg.h,s=pathSchool,d=arsenal(h)[focusArm],depth=designDepth(focusArm);
 const owned=ownsGun(h,focusArm),cost=branchCosts[depth-1],ready=unlockReady(account,h,focusArm);
 const tracks=[0,1].map(side=>{
  const g=byLine(h,s*2+side,0);
  return '<div class="gunBranch"><span>'+img(armArt(h,g))+'</span>'+
   [1,2,3,4].map(step=>{
    const id=g+step*10,have=ownsGun(h,id),lit=unlockReady(account,h,id);
    return '<button data-go="node" data-n="'+id+'" class="'+(id===focusArm?'focus ':'')+(have?'have':lit?'ready':'locked')+'" aria-label="'+arsenal(h)[id].name+'">'+img(armArt(h,id))+'<small>'+(have?'✓':branchCosts[step-1])+'</small></button>'
   }).join('')+'</div>'
 }).join('');
 const take=owned?btn('takeArm','Экипировать','gold',focusArm):
  ready?btn('learnGun','Открыть '+costArt(cost),account.sparks>=cost?'gold':'',focusArm,account.sparks<cost):
  btn('node','К истоку','',familyOf(focusArm)+(account.path[h][familyOf(focusArm)]+1)*10);
 return '<div class="pathArms" style="--tint:'+schools[s][1]+'"><div class="row treeTotals"><b>'+heroes[h][0]+'</b><span>Оружие '+availableGuns(h)+' / 50 · Стили '+(account.plans[h].toString(2).split('1').length-1)+' / 15</span></div>'+
  schoolTabs(s,'branch')+'<div class="treeLines">'+tracks+'</div>'+
  '<section class="armDetail"><div class="row"><div><small>'+techniques[depth-1][0]+' · '+numerals[depth-1]+'</small><h2>'+d.name+'</h2></div>'+take+'</div>'+
  '<p>'+tint(armDamage(d,d.damage*(h===3?1.3:1)))+' · раз в '+seconds(+d.delay.toFixed(3))+'</p><p>'+tint(d.desc)+'</p>'+
  (!owned&&!ready?'<small>Нужен предыдущий узел · '+arsenal(h)[focusArm-10].name+'</small>':'')+'</section>'+
  '<h3>'+schools[s][0]+' · стили</h3><p>'+schools[s][4]+' Выбор стиля не меняет оружие.</p>'+
  [0,1,2].map(j=>styleCard(h,3*s+j)).join('')+'</div>'
}

function skinPage(){
 const h=cfg.h,n=skinPeek,unlocked=ownedLook(account,h,n),selected=n===cfg.looks[h],j=goalForSkin(h,n);
 const i=challengeStyle[h],g=styleGear(h,i);
 const description=j===1?'Включи стиль «'+styleNames[h][i]+'» и пройди 20 волн за один забег, сохраняя в арсенале «'+arsenal(h)[g].name+'».':
  lookGoals[j]?.[1]||'Стартовый облик героя.';
 const max=[20,20,40,20,4][j]||1,v=unlocked?max:Math.min(max,account.records[h][j]||0);
 const portraits=Array.from({length:6},(_,v)=>'<button data-go="viewSkin" data-n="'+v+'" class="'+(v===n?'on ':'')+(ownedLook(account,h,v)?'':'locked')+'" aria-label="'+suitName(h,v)+'">'+img(Wardrobe.portrait(h,v))+(ownedLook(account,h,v)?'':img(lockIcon))+'</button>').join('');
 return '<div class="row treeTotals"><b>'+heroes[h][0]+'</b><span>Облики · '+(account.owned[h].toString(2).split('1').length-1)+' / 6</span></div>'+
  '<div class="closet">'+portraits+'</div><div class="awardStage"><canvas id="skinPreview" width="320" height="146"></canvas><h2>'+suitName(h,n)+'</h2></div>'+
  '<article class="pathLane awardGoal"><div class="row"><b>'+(lookGoals[j]?.[0]||'Начало пути')+'</b><span>'+(unlocked?'Открыто':v+' / '+max)+'</span></div>'+
  '<div class="goalBar"><i style="width:'+(v*100/max)+'%"></i></div><p>'+description+'</p>'+
  (unlocked?btn('dressSkin',selected?'Надето':'Надеть облик','gold',n,selected):j===1?btn('trackLook','Показать ветку','',i):'')+'</article>'
}
function drawSuit(){
 const cv=$('#skinPreview');if(!cv)return;
 const c=cv.getContext('2d'),q=hero(config(),0);
 q.skin=skinPeek;q.motion=0;q.x=0;q.y=0;
 const k=q.h===3?2.25:Math.min(2.12,103/roofFor(q));
 c.imageSmoothingEnabled=false;
 function render(t){
  if(!cv.isConnected)return;
  c.clearRect(0,0,320,146);
  light(c,160,76,110,heroes[q.h][4],.48);
  c.save();c.translate(160,q.h===3?78:106);c.scale(k,k);
  oval(c,0,12,23,5,'#1e0c38a9');drawActor(c,q,t/1000,false);c.restore();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(render)
 }
 render(0)
}
function showPath(stay=false){
 const tabs=['База','Ветки','Ядра','Облики'].map((name,i)=>btn('treeTab',name,pathTab===i?'on':'',i)).join('');
 const select=pathTab===1||pathTab===3?heroPicks().replaceAll('data-go="hero"','data-go="treeHero"'):'';
 const body=pathTab===0?basePage():pathTab===1?gunTree():pathTab===2?basePage(true):skinPage();
 show('paths',top('Развитие','treeBack')+pathWallet()+(progressNotice?'<p>'+progressNotice+'</p>':'')+
 '<div class="bar pathBar">'+tabs+'</div>'+select+body+'<div class="bottom">'+btn('treeBack','Готово','cta')+'</div>','pathView',stay);
 if(pathTab===3)drawSuit()
}
function weaponChoices(h,g){
 const ids=armPage<0?Array.from({length:10},(_,i)=>i):Array.from({length:8},(_,i)=>byLine(h,2*armPage+Math.floor(i/4),1+i%4));
 return schoolTabs(armPage,'rackPage')+'<div class="picks rackPick'+(armPage<0?'':' schoolRack')+'" aria-label="'+armLabel(h)+'">'+
  ids.map(i=>ownsGun(h,i)?armButton('gun',h,{g:i,r:0},i,i===g):
    '<button class="locked" data-go="lockArm" data-n="'+i+'" aria-label="Открыть ветку · '+arsenal(h)[i].name+'">'+img(armArt(h,i))+img(lockIcon)+'</button>').join('')+'</div>'
}
function prepPaths(){
 const i=account.using[cfg.h];
 return '<div class="prepPaths">'+btn('paths',sparkArt()+account.sparks+' · Развитие ›','',0)+
  btn('paths',i<0?'Выбрать стиль ›':styleNames[cfg.h][i]+' ›','',1)+'</div>'
}
function pathTap(act,n){
 switch(act){
  case 'paths':return openPath(n);
  case 'treeBack':return closePath();
  case 'treeHero':selectHero(n);chooseBranch(0);skinPeek=cfg.looks[cfg.h];persist();return showPath(true);
  case 'treeTab':pathTab=n;return showPath();
  case 'branch':chooseBranch(n);return showPath(true);
  case 'node':focusArm=n;return showPath(true);
  case 'sparkBuy':return invest('core',n);
  case 'echoBuy':return invest('echo',n);
  case 'learnGun':return invest('arm',n);
  case 'learnStyle':return invest('style',n);
  case 'equipStyle':
   if(n===-1||ownsStyle(account,cfg.h,n)){
    account.using[cfg.h]=n;writeProfile();showPath(true)
   }
   return;
  case 'takeArm':
   if(currentArm(cfg.h,n)){armPage=schoolOf(cfg.h,n);persist();closePath(true)}
   return;
  case 'reform':return confirmRebirth();
  case 'reformAccept':
   if(screenName==='rebirth'&&rebirth(account)){
    writeProfile();pathTab=2;showPath();toast('Перерождение · '+account.cycles+' · Ядер '+account.cores)
   }
   return;
  case 'reformNo':return showPath();
  case 'viewSkin':skinPeek=n;return showPath(true);
  case 'dressSkin':
   if(ownedLook(account,cfg.h,n)){cfg.looks[cfg.h]=n;persist();showPath(true);toast('Облик надет')}
   return;
  case 'trackLook':
   pathTab=1;chooseBranch(planBranch(challengeStyle[cfg.h]));focusArm=styleGear(cfg.h,challengeStyle[cfg.h]);return showPath();
  case 'trackSchool':
   if(!game){fieldBack=null;selectHero(fieldHero);persist();setup('solo');openPath(1)}
   return;
  case 'rackPage':armPage=n;return setup(setupType,true);
  case 'lockArm':return openPath(1,n);
  case 'bookHero':selectHero(n);persist();return book(bookTab,-1,false,bookTier)
 }
}
const pathActions=new Set(['paths','treeBack','treeHero','treeTab','branch','node','sparkBuy','echoBuy','learnGun','learnStyle','equipStyle','takeArm','reform','reformAccept','reformNo','viewSkin','dressSkin','trackLook','trackSchool','rackPage','lockArm','bookHero']);
