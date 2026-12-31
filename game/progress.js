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
 selectedPoint=-1;const h=cfg.h;pathSchool=clamp(s,0,4);
 const k=2*pathSchool;
 focusArm=byLine(h,k,Math.min(4,account.path[h][byLine(h,k,0)]+1))
}
function openPath(tab=0,focus=-1){
 if(game){
  if(!['lost','won'].includes(game.phase)||net)return;
  syncSparks();home()
 }
 selectedPoint=-1;atlasCompact=false;atlasCamera=null;
 pathOrigin={screen:screenName,type:setupType,y:el.scrollTop};
 pathTab=clamp(tab,0,3);skinPeek=pathTab===3&&focus>=0?focus:cfg.looks[cfg.h];
 if(pathTab===1&&focus>=10){pathSchool=schoolOf(cfg.h,focus);focusArm=designDepth(focus)<=weaponHorizon(cfg.h,focus)?focus:familyOf(focus)+10*(account.path[cfg.h][familyOf(focus)]+1)}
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
 if(screenName!=='paths')return false;
 const h=cfg.h,before=availableGuns(h);
 if(!unlockNode(account,h,kind,n))return false;
 if(kind==='perk')selectedPoint=n;
 if(kind==='core'||kind==='echo'){
  const step=kind==='core'?Math.min(baseLimit/rankLimit-1,completeRanks(account.core[n])):Math.min(2,account.echo[n]);
  selectedPoint=n*100+step
 }
 const saved=writeProfile();
 showPath(true);
 if(!saved){treeNotice(progressNotice);return false}
 if(kind==='perk'){
  const s=pathSchool,total=schoolRanks(account,h,s),g=schoolGear(h,s)[gearRanks.indexOf(total)];
  if(h===3&&total===5)treeNotice(account.fields.length===2&&account.fields.includes(s)?fieldCombos[fieldKey(account)][0]:fieldTraits[s][1]);
  else if(g!==undefined&&availableGuns(h)>before)treeNotice(modernUI()?'Мастерство · '+schools[s][0]+' · '+mastery(account.path[h],s,h)+'/8':'Открыто · '+rackUI(h)[g].name);
  else if(account.perks[h][n]===rankLimit)treeNotice('Пассивка изучена · 5/5')
 }
 if(kind==='core'&&account.core[n]%rankLimit===0)treeNotice('Ядра за перерождение · '+prestigeGain(account));
 return true
}
function pathWallet(){
 return '<div class="pathWallet">'+costArt(account.sparks)+
  '<span>Искры</span><b></b>'+costArt(account.cores,true)+'<span>Ядра</span></div>'
}
// The map owns only visible nodes, so deep unlocks are also absent from
// keyboard navigation and accessibility labels. All spending goes via unlockNode.
let selectedPoint=-1;
const weaponHorizon=(h,g)=>Math.min(4,account.path[h][familyOf(g)]+2);
function pathMap(icon,nodes,focus,tint,label,select='treePoint',count=''){
 const height=Math.max(...nodes.map(v=>v.y))+41;
 const half=Math.max(180,...nodes.map(v=>Math.abs(v.x-180)+32)),width=half*2,left=180-half;
 const pos=new Map(nodes.map(v=>[v.id,v]));pos.set(-1,{x:180,y:34});
 let edges='',buttons='';
 for(const v of nodes){
  const state=v.owned?'lit':v.ready?'open':'mist';
  for(const parent of v.parents){
   const from=pos.get(parent);if(!from)continue;
   const {x,y}=from,bend=(y+v.y)/2;
   const route='M'+x+' '+y+' C'+x+' '+bend+' '+v.x+' '+bend+' '+v.x+' '+v.y;
   edges+='<path class="socket" d="'+route+'"/><path class="route '+state+'" stroke="'+v.color+'" d="'+route+'"/>'
  }
  const selected=v.id===focus,mark=v.owned?(v.active?'★':'✓'):v.ready?'+':'';
  const name=v.title+' · '+(v.owned?'открыто':v.ready?'можно открыть':'нужен предыдущий узел');
  buttons+='<button type="button" data-go="'+select+'" data-n="'+v.id+'" aria-pressed="'+selected+'" aria-label="'+name+'" class="treePin '+state+' '+v.kind+'" style="--tone:'+v.color+';left:'+((v.x-left)*100/width)+'%;top:'+(v.y*100/height)+'%">'+
   '<span>'+img(v.icon)+'</span>'+(mark?'<b>'+mark+'</b>':'')+'<small>'+v.short+'</small></button>'
 }
 return '<div class="pathMap" role="group" aria-label="'+label+'" data-total="'+count+'" style="--tint:'+tint+';--map-width:'+(width/3.6)+'%;--atlas-width:'+(width*.97/3.6)+'%;aspect-ratio:'+width+'/'+height+'">'+
  '<svg viewBox="'+left+' 0 '+width+' '+height+'" aria-hidden="true"><g class="orbit"><circle cx="180" cy="34" r="104"/><circle cx="180" cy="34" r="110"/><circle cx="180" cy="34" r="205"/><path d="M0 34H360M180 0V'+height+'"/></g>'+edges+'</svg>'+
  '<div class="originPin" style="top:'+(3400/height)+'%">'+img(icon)+'</div>'+buttons+'</div>'
}
function pointDetail(v,content,button){
 const state=v.active?'Выбран':v.owned?'Открыто':v.ready?'Доступно':'Следующий шаг';
 return '<section class="armDetail treePanel" aria-live="polite" style="--tint:'+v.color+'">'+
  '<div class="row"><div><small>'+v.type+' · '+state+'</small><h2>'+v.title+'</h2></div>'+button+'</div>'+content+'</section>'
}
const treeHint='<div class="mapKey"><span>✓ Открыто</span><span>+ Доступно</span><span>┄ Дальше</span></div>';
function basePage(echo=false){
 const n=prestigeGain(account),kind=echo?'echo':'core',ranks=account[kind];
 const link=n?btn('reform','Переродиться · +'+costArt(n,true),'gold ascend'):
  '<p>Собери 5 рангов в одной ветви «Базы». Каждый полный узел даёт ядро при перерождении.</p>';
 const rules='<details class="yieldInfo"><summary>Как получать Искры</summary><p>За каждую полную минуту «Разгона», волну «Осады» или портал «Бесконечности». В новых забегах «Разгона» на «Кошмаре» — 3 Искры в минуту. Натиск даёт +2 Искры в 05:00 и ещё по 2 каждые 10 с, всего до +12. Множитель повышает очки рекорда. Ещё по одной с шансом 1% за каждого побеждённого врага и по одной за каждые 500 заработанных за забег монет. Покупки не мешают накоплению. Продажа оружия не считается.</p>'+
  difficulties.map((a,i)=>'<div class="row"><b style="color:'+a.color+'">'+a.name+'</b><span>'+waveSparks(20,i)+' за 20 волн или порталов</span></div>').join('')+'</details>';
 const labels=echo?echoNames:baseNames,colors=['#91f3c1','#ff9b84','#ffda77'];
 const glyphs=echo?[itemSprites[5],talentArt(cfg.h,1),itemSprites[7]]:[itemSprites[5],itemSprites[0],coinSprite];
 const units=echo?echoStat:['к максимуму здоровья','урона при каждом пятом попадании, раз в 0,6 с','монет в начале забега'];
 const nodes=[],limit=echo?Number.MAX_SAFE_INTEGER:baseLimit;
 for(let k=0;k<3;k++){
  const rank=ranks[k],cell=echo?rank:completeRanks(rank),first=echo?Math.max(0,cell-2):0;
  const cap=echo?Number.MAX_SAFE_INTEGER:baseLimit/rankLimit;
  for(let j=first;j<Math.min(cell+2,cap);j++){
   const row=j-first,id=k*100+row,done=j<cell;
   const count=clamp(rank-j*rankLimit,0,rankLimit);
   const x=180+(k-1)*[98,129,110,83,112,135][row%6];
   nodes.push({id,k,j,x,y:105+row*80+(k===1?9:0),color:colors[k],icon:glyphs[k],kind:'basic',
    title:labels[k]+' · '+(j+1),type:labels[k],short:echo?(row===0?labels[k]:'+'+numText((j+1)*echoStep[k])+'%'):labels[k]+' '+count+'/5',
    owned:done,ready:j===cell,parents:[row?id-1:-1]})
  }
 }
 const chosen=nodes.find(v=>v.id===selectedPoint);
 const k=chosen?.k??nodes.find(v=>v.ready)?.k??0;
 const v=nodes.find(n=>n.k===k&&n.ready)||nodes.filter(n=>n.k===k).at(-1);
 const rank=ranks[k],full=rank>=limit;
 const amount=r=>echo?r*echoStep[k]:baseValue(k,r);
 const format=r=>'+'+numText(amount(r))+(echo?'%':'');
 const price=echo?1:baseCost(rank),enough=!full&&(echo?account.cores:account.sparks)>=price;
 const action=btn(echo?'echoBuy':'sparkBuy',full?'Максимум':'Улучшить '+costArt(price,echo),
   'rankBuy'+(enough?' gold':''),k,!enough);
 const panel='<section class="armDetail treePanel rankPanel" style="--tint:'+v.color+'">'+
  '<div class="row"><small>'+labels[k]+' · Ур. '+rank+(echo?'':' / '+baseLimit)+'</small><b>'+tone('heal',format(rank))+
  (full?'':' → '+format(rank+1))+'</b></div><p>'+units[k]+'</p>'+
  '<small>'+(full?'Ветка завершена':!enough?(echo?'Нужно больше ядер':'Нужно больше искр'):echo?'Удерживай для покупки нескольких рангов':'Удерживай для прокачки · 5 рангов дают ядро')+'</small>'+action+'</section>';
 const intro=echo?'<div class="pathIntro"><h2>Перерождения · '+account.cycles+'</h2><p>Ядра дают постоянные проценты. Число перерождений не ограничено.</p>'+link+'</div>':
  (n?btn('treeTab','Доступно перерождение · +'+costArt(n,true),'gold ascend',2):'');
 return intro+pathMap(echo?heartIcon:sparkIcon,nodes,v.id,echo?'#ffa4c9':'#ffe17d',echo?'Дерево перерождений':'Общее дерево')+
  treeHint+panel+(echo?'':'<p class="mapTip">Усиления действуют со следующего забега. Каждый полный узел даёт ядро при перерождении.</p>'+rules)
}
function finalTalent(h,k,rank){
 if(h!==3||rank!==talentMax)return '';
 const [name,desc]=engineerFinal[k];
 return '<p class="finalTalent"><strong>IV · '+name+'</strong> '+desc+'</p>'
}
let lesson=-1;
function talentMap(p){
 const h=p.h,tree=talentUI(p),nodes=[];
 for(let k=0;k<3;k++){
  const rank=talent(p,k);
  for(let j=1;j<=Math.min(rank+2,talentMax);j++){
   const id=k*10+j;
   nodes.push({id,k,j,title:tree[k][0]+' '+numerals[j-1],type:heroes[h][1],short:numerals[j-1],
    x:180+(k-1)*[0,95,137,112,73][j],y:[0,96,174,253,325][j]+(k===1?10:0),
    color:talentColors[j-1],kind:'basic',icon:talentArt(h,k),owned:j<=rank,ready:j===rank+1,parents:[j>1?id-1:-1]})
  }
 }
 const planned=currentPlan(h)?.skill;
 const v=nodes.find(a=>a.id===lesson)||nodes.find(a=>a.ready&&a.k===planned)||nodes.find(a=>a.ready)||nodes[0];
 const [,desc,effect]=tree[v.k],text='<p>'+tint(desc)+'</p><p>'+tint(effect(v.j))+'</p>'+(h===3&&!hasCrewPilot(p)?'<p class="pilotPreview"><b>Ульта · '+pilotSkills[v.k]+'</b> · '+pilotHelp(p,v.k,v.j)+'</p>':'')+finalTalent(h,v.k,v.j);
 const action=v.owned?'':v.ready?btn('talent','Взять · 1 очко','gold',v.k):btn('lesson','К узлу','',v.id-1);
 return pathMap(Wardrobe.portrait(h,p.skin),nodes,v.id,heroes[h][4],'Таланты на этот забег','lesson')+pointDetail(v,text,action)
}
function confirmRebirth(){
 const n=prestigeGain(account);if(!n)return;
 const reset=baseNames.map((name,j)=>completeRanks(account.core[j])?name+' −'+completeRanks(account.core[j])*rankLimit:'').filter(Boolean);
 show('rebirth','<div class="modal center"><h2>Перерождение</h2><p>Будут обменены полные узлы базы. '+reset.join(' · ')+'. Ранги незаконченного узла сохранятся.</p><p>У тебя останутся Искры, открытые облики, оружие, стили, все узлы характеристик, постоянные специализации и все усиления за ядра.</p>'+
  btn('reformAccept','Получить '+costArt(n,true),'gold')+btn('reformNo','Оставить усиления')+'</div>','overlay')
}
function schoolTabs(value,act,all=false){
 return '<div class="schoolTabs'+(all?' basePick':'')+'">'+(all?btn(act,'База',value===-1?'on':'',-1):'')+
  schools.map(([title,a,id],s)=>'<button data-go="'+act+'" data-n="'+s+'" style="--school:'+a+'" class="'+(value===s?'active':'')+'" aria-pressed="'+(value===s)+'">'+img(sigils[id])+'<span>'+title+'</span></button>').join('')+'</div>'
}
function coachItems(h,i){
 if(h===3){
  const plan=loadoutPlans[h].find(a=>a.style===i);
  return [...bonds[plan.pair].ids,plan.extra].map(n=>'<span>'+img(gearIcon(h,n))+gearList(h)[n][1]+'</span>').join('')
 }
 const s=planBranch(i),j=i%3;
 const ids=[wearKeys['tale'+h+'_'+(s*4+[0,2,1][j])],wearKeys['channel'+s+[3,2,1][j]],wearKeys['cast'+h+((s+j)%4)]];
 return ids.map(n=>'<span>'+img(gearIcon(h,n))+items[n][1]+'</span>').join('')
}
// Five ranks change one passive in place. No micro-percent milestones.
const passiveLabels=[
 ['Запал','Белый жар','Ожог','Искры по ветру','Вспышка','Горячая смесь','Огненный залп','Горячий след','Теплообмен','Закалка','Ответный огонь'],
 ['Капля','Концентрат','Коррозия','Испарение','Ядовитый туман','Реактив','Впрыск','Кислотный след','Противоядие','Антитела','Выброс яда'],
 ['Иней','Глубокий холод','Хрупкость','Изморозь','Раскол','Переохлаждение','Снежный залп','Гололёд','Талая вода','Ледяная броня','Метель'],
 ['Трещина','Глубина','Сжатие','Эхо разлома','Схлопывание','Резонанс','Воронка','Отлив','Обмен массой','Горизонт','Отдача'],
 ['Споры','Колония','Паразит','Посев','Цветение','Симбиоз','Обсеменение','Грибница','Питательная среда','Мицелий','Облако спор']
];
function perkText(s,k,r){
 const labels=passiveLabels[s],term=schools[s][0],mark='«'+schools[s][3]+'»',n=2*r;
 const hit=mark+' и '+n+' урона';
 const named=(j,description)=>[labels[j],description];
 if(k===0)return named(0,'Каждое 12-е попадание наносит '+hit+'. Раз в 2 с на героя.');
 if(k===1)return named(1,'+'+n+' к силе школы «'+term+'». Усиливает попадания стихии и периодический урон.');
 if(k===2)return named(2,'Удар по цели с эффектом '+mark+' наносит ещё '+(2*n)+' урона. Раз в секунду.');
 if(k===3)return named(3,'Если цель с эффектом '+mark+' погибнет, он перейдёт на '+r+' соседей в радиусе 145. Раз в 3 с.');
 if(k===4)return named(4,'Удар по громиле или боссу с эффектом '+mark+' вызывает взрыв на '+(8*r)+' урона. Раз в 3 с.');
 if(k===5)return named(5,'Удар по врагу с эффектом '+mark+' и любой второй стихией наносит '+(6*r)+' дополнительного урона. Раз в 2 с.');
 if(k<10){
  const src=otherSchool(s,k-5),from=schools[src][0];
  return [from+' → '+term,'Каждые 2 ед. силы школы «'+from+'» дают +2 к силе школы «'+term+'». Предел +'+n+'. Учитываются собственные пассивки и предметы источника.']
 }
 if(k===10)return named(6,'При использовании умения ближайшие '+r+' враг'+(r===1?'':r<5?'а':'ов')+' получают '+mark+'.');
 if(k===11)return named(7,'За каждые 240 ед. пути ближайший враг получает '+hit+'.');
 if(k===12)return named(8,'Гибель врага с эффектом '+mark+' восстанавливает '+n+' здоровья. Раз в 6 с.');
 if(k===13)return named(9,'Если рядом есть цель с эффектом '+mark+', умение даёт щит от '+n+' урона до следующего удара.');
 return named(10,'Когда тебя ранят, ответный импульс наносит '+hit+' врагам в радиусе 120. Раз в 6 с.')
}
function nextPoint(){
 const list=[...el.querySelectorAll('.treePin')],index=list.findIndex(b=>b.getAttribute('aria-pressed')==='true');
 const open=[...list.slice(index+1),...list.slice(0,index+1)].find(v=>v.classList.contains('open'));
 if(open){selectedPoint=Number(open.dataset.n);showPath(true)}
}
function fieldSummary(s,total){
 const pair=account.fields,code=fieldKey(account);
 const active=pair.includes(s),[tool,name,rule]=fieldTraits[s];
 const header=total<5?name+' · '+total+'/5':active?'✓ '+name:'Подключить · '+name;
 const body=total<5?'Вложи 5 рангов в эту школу. ':active?'':'Заменить поле в следующем забеге · ';
 const swap=total>=5&&!active?pair.map((q,i)=>btn('fieldSwap',fieldTraits[q][0],'',2*s+i)).join(' '):'';
 const link=code<0?'Изучи ещё одну школу до 5 рангов, чтобы соединить поля.':
  '<b>'+fieldCombos[code][0]+'</b> · '+fieldCombos[code][1];
 return '<details class="perkStyles emitterChoice"><summary>'+img(sigils[schools[s][2]])+header+' ›</summary>'+
  '<p>'+body+swap+'</p><p>'+tool+' · '+rule+' Внутри +2 здоровья в секунду.</p>'+
  '<p>'+pair.map(k=>fieldTraits[k][0]).join(' + ')+(pair.length?' · ':'')+link+'</p></details>'
}
function crewPicker(tree=false){
 const k=account.maneuver??0,path=account.path[3];
 return '<section class="crewPicker'+(tree?' crewTree':'')+'" aria-label="Спецприём до забега">'+
  '<div class="crewRow"><b>Спецприём<br><span>'+machines[crewIds[k]].name+'</span></b>'+
  crewIds.map((g,i)=>{
   const unlocked=knowsCrew(path,i);
   return btn('pickCrew',img(armArt(3,g))+'<small>'+(unlocked?(k===i?'✓':''):gearRanks[i])+'</small>',
    k===i?'activeCrew':unlocked?'':'closedCrew',i).replace('<button ','<button aria-pressed="'+(i===k)+'" aria-label="'+crewSkills[i][0]+(unlocked?'':'. Нужно рангов Жара — '+gearRanks[i])+'" ')
  }).join('')+'</div><p aria-live="polite" class="crewInfo"'+(tree?' hidden':'')+'><b>'+crewSkills[k][0]+'</b> · '+crewSkills[k][1]+'</p></section>'
}
function pickCrew(i){
 if(cfg.h!==3||!smallInt(i,4)||!el.querySelector('.crewPicker'))return;
 const owned=knowsCrew(account.path[3],i);
 if(owned){account.maneuver=i;writeProfile()}
 const tree=screenName==='paths',box=el.querySelector('.crewPicker');
 box.outerHTML=crewPicker(tree);
 const help=el.querySelector('.crewInfo');
 help.hidden=false;
 help.innerHTML='<b>'+(owned?'✓ ':('Жар · '+schoolRanks(account,3,0)+'/'+gearRanks[i]+' рангов · '))+crewSkills[i][0]+'</b> · '+crewSkills[i][1]+(tree?' '+btn('hideCrew','Свернуть','hideCrew'):'');
 // A locked portrait only previews. Do not alter the equipped maneuver.
 if(!owned)el.querySelectorAll('.crewRow button')[i].classList.add('peekCrew')
}
function gunTree(){
 const h=cfg.h,s=pathSchool,[name,color,sigil]=schools[s],nodes=[],ranks=account.perks[h];
 const scores=schoolRanks(account,h,s),gear=schoolGear(h,s),active=account.using[h];
 const next=gear.findIndex(g=>!ownsGun(h,g)),rack=rackUI(h);
 const icons=[itemSprites[0],sigils[sigil],itemSprites[25],itemSprites[21],itemSprites[38],talentArt(h,1),
  ...[1,2,3,4].map(k=>sigils[schools[otherSchool(s,k)][2]]),talentArt(h,0),itemSprites[4],itemSprites[5],itemSprites[21],itemSprites[32]];
 const lanes=['Удары','Стихии','Защита'],colors=[color,'#b29aff','#65e4c5'];
 const distance=new Map();
 for(let k=0;k<perkSize;k++){
  const id=perkSlot(s,k),lane=Math.floor(k/5),cell=k%5,rank=ranks[id];
  const owned=rank===rankLimit,ready=perkReady(account,h,id),parents=perkParents(id);
  const far=owned?0:ready?1:1+Math.min(...parents.map(i=>distance.get(i)??Infinity));
  distance.set(id,far);if(far>2)continue;
  const x=180+(lane-1)*134+[0,-35,35,0,0][cell],y=[101,184,184,268,349][cell]+(lane===1?12:0);
  const [title,desc]=perkText(s,k,Math.min(rank+1,rankLimit));
  nodes.push({id,x,y,k,rank,owned,ready,title,desc,price:perkCost(id,rank),type:lanes[lane],short:rank+'/5',
   color:colors[lane],icon:icons[k],kind:'minor passivePin'+(cell?'':' junction')+(rank?' partial':''),parents:parents.length?parents:[-1]})
 }
 const v=nodes.find(a=>a.id===selectedPoint)||nodes.find(a=>a.ready&&a.rank)||nodes.find(a=>a.ready)||nodes[0];
 const enough=v.ready&&account.sparks>=v.price;
 // The five ranks always target the same id, even after the graph opens up.
 const pre=nodes.find(a=>v.parents.includes(a.id)&&a.ready);
 const action=!v.owned&&!v.ready&&pre?btn('treePoint','К предыдущему узлу','rankParent',pre.id):
  btn('perkBuy',v.owned?'Максимум':!v.ready?'Закрыто':'Улучшить '+costArt(v.price),'rankBuy'+(enough?' gold':''),v.id,!enough);
 const mode=v.owned?'Изучено':v.ready?'Далее · '+(v.rank+1)+'/5':'Нужно 5/5 выше';
 const bar='<div class="rankTicks">'+Array.from({length:5},(_,j)=>'<i class="'+(j<v.rank?'filled':j===v.rank&&v.ready?'pending':'')+'"></i>').join('')+'</div>';
 const reward=modernUI()?'Оружие · +'+Math.ceil(mastery(account.path[h],s,h)/2)+' урона':next<0?'Все образцы открыты':img(armArt(h,gear[next]))+rack[gear[next]].name+' · ещё '+Math.max(0,gearRanks[next]-scores)+' ур.';
 const options=Array.from({length:3},(_,i)=>s*3+i).filter(i=>ownsStyle(account,h,i));
 const style=options.length?'<details class="perkStyles"><summary>Стиль · '+(active<0?'выбрать':styleNames[h][active])+'</summary>'+
   options.map(i=>btn('equipStyle',(i===active?'✓ ':'')+styleNames[h][i],i===active?'on':'',i===active?-1:i)+'<p>'+styleTrigger(h,i%3)+'</p>').join('')+'</details>':'';
 const details='<section class="armDetail treePanel rankPanel" style="--tint:'+v.color+'">'+
  '<div class="row"><small>'+v.type+' · '+mode+'</small><span class="perkGift">'+reward+'</span></div>'+
  '<div class="row"><h2>'+v.title+'</h2>'+bar+'</div><p>'+tint(v.desc)+'</p>'+(h===3?fieldSummary(s,scores):'')+style+action+'</section>';
 return '<div class="pathArms" style="--tint:'+color+'"><div class="row treeTotals"><b>'+heroes[h][0]+'</b><span>'+scores+' / '+(perkSize*rankLimit)+' · '+name+'</span></div>'+
  schoolTabs(s,'branch')+(h===3&&s===0?crewPicker(true):'')+pathMap(sigils[sigil],nodes,v.id,color,name+' · '+heroes[h][0],'treePoint',scores+' / '+(perkSize*rankLimit))+treeHint+details+'</div>'
}
function skinPage(){
 const h=cfg.h,n=skinPeek,unlocked=ownedLook(account,h,n),selected=n===cfg.looks[h],j=goalForSkin(h,n);
 const i=challengeStyle[h],g=modernUI()?gearFor(h,planBranch(i),i%3):styleGear(h,i);
 const description=j===1?'Включи стиль «'+styleNames[h][i]+'» и пройди 20 порталов за один забег, сохраняя в арсенале «'+rackUI(h)[g].name+'».':
  lookGoals[j]?.[1]||'Стартовый облик героя.';
 const max=[20,20,40,20,4][j]||1,v=unlocked?max:Math.min(max,account.records[h][j]||0);
 const portraits=Array.from({length:6},(_,v)=>'<button data-go="viewSkin" data-n="'+v+'" class="'+(v===n?'on ':'')+(ownedLook(account,h,v)?'':'locked')+'" aria-label="'+suitName(h,v)+'">'+img(Wardrobe.portrait(h,v))+(ownedLook(account,h,v)?'':img(lockIcon))+'</button>').join('');
 return '<div class="row treeTotals"><b>'+heroes[h][0]+'</b><span>Облики · '+(account.owned[h].toString(2).split('1').length-1)+' / 6</span></div>'+
  '<div class="closet">'+portraits+'</div><div class="awardStage"><canvas id="skinPreview" width="320" height="146"></canvas><h2>'+suitName(h,n)+'</h2></div>'+
  '<article class="pathLane awardGoal"><div class="row"><b>'+(lookGoals[j]?.[0]||'Начало пути')+'</b><span>'+(unlocked?'Открыто':j===0?Math.floor(100*v/max)+'%':v+' / '+max)+'</span></div>'+
  '<div class="goalBar"><i style="width:'+(v*100/max)+'%"></i></div><p>'+description+'</p>'+
  (unlocked?btn('dressSkin',selected?'Надето':'Надеть облик','gold',n,selected):j===1?btn('trackLook','Показать ветку','',i):'')+'</article>'
}
function drawSuit(){
 const cv=$('#skinPreview');if(!cv)return;
 const c=cv.getContext('2d'),q=demoHero();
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
 if(pathTab===3)drawSuit();else openAtlas()
}
function weaponChoices(h,g){
 if(modernUI()){
  const s=kitSchool(h,g),quad=h===2&&trialUI();
  return schoolTabs(s,'rackPage')+'<div class="kitPick'+(quad?' four':'')+'" style="--element:'+schools[s][1]+'">'+
   armIds(h,trialUI()).filter(id=>kitSchool(h,id)===s).map(id=>btn('gun',img(armArt(h,id))+
    (quad?'<small>'+forms[sumoForm(id)]+'</small>':'')+'<span>'+rackUI(h)[id].name+'</span>',id===g?'selectedKit':'',id)).join('')+'</div>'
 }
 const ids=armPage<0?Array.from({length:10},(_,i)=>i):mainGear(h,armPage);
 const button=i=>ownsGun(h,i)?armButton('gun',h,{g:i,r:0},i,i===g):
    '<button class="locked" data-go="lockArm" data-n="'+i+'" aria-label="Открыть ветку · '+rackUI(h)[i].name+'">'+img(armArt(h,i))+img(lockIcon)+'</button>';
 let out=schoolTabs(armPage,'rackPage')+'<div class="picks rackPick'+(armPage<0||ids.length===5?'':' schoolRack')+'" aria-label="'+armLabel(h)+'">'+
  ids.filter(i=>i<10||h===3||designDepth(i)<=weaponHorizon(h,i)).map(button).join('')+'</div>';
 if(h===3&&armPage>=0){
  const hybrid=hybridsBySchool[armPage];
  if(hybrid.some(i=>ownsGun(h,i)))out+='<div class="picks rackPick crossGear"><small>Две стихии</small>'+hybrid.map(button).join('')+'</div>'
 }
 return out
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
  case 'treeTab':selectedPoint=-1;atlasCompact=false;pathTab=n;return showPath();
  case 'branch':chooseBranch(n);return showPath(true);
  case 'treePoint':
   selectedPoint=n;atlasCompact=false;showPath(true);
   return;
  case 'perkBuy':return invest('perk',n);
  case 'pickCrew':return pickCrew(n);
  case 'hideCrew':return el.querySelector('.crewInfo').hidden=true;
  case 'fieldSwap':{
   const school=n>>1,slot=n%2;
   if(pathTab===1&&cfg.h===3&&account.fields.length===2&&!account.fields.includes(school)&&
      learnedFields(account.perks[3]).includes(school)){
    account.fields[slot]=school;writeProfile();showPath(true);
    treeNotice(fieldCombos[fieldKey(account)][0])
   }
   return
  }
  case 'nextPoint':return nextPoint();
  case 'sparkBuy':return invest('core',n);
  case 'echoBuy':return invest('echo',n);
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
    writeProfile();selectedPoint=-1;pathTab=2;showPath();treeNotice('Перерождение · '+account.cycles+' · Ядер '+account.cores)
   }
   return;
  case 'reformNo':return showPath();
  case 'viewSkin':skinPeek=n;return showPath(true);
  case 'dressSkin':
   if(ownedLook(account,cfg.h,n)){cfg.looks[cfg.h]=n;persist();showPath(true);toast('Облик надет')}
   return;
  case 'trackLook':
   pathTab=1;chooseBranch(planBranch(challengeStyle[cfg.h]));return showPath();
  case 'trackSchool':
   if(!game){fieldBack=null;selectHero(fieldHero);persist();setup('solo');if(fieldHero===3)armPage=planSchool;openPath(1)}
   return;
  case 'rackPage':armPage=n;
    if(modernUI()&&smallInt(n,4)){currentArm(cfg.h,cfg.h===2&&trialUI()?sumoArms[n*4]:gearFor(cfg.h,n));persist()}
    return setup(setupType,true);
  case 'lockArm':return openPath(1,n);
  case 'bookHero':selectHero(n);persist();return book(bookTab,-1,false,bookTier)
 }
}
const pathActions=new Set(['paths','treeBack','treeHero','treeTab','branch','treePoint','perkBuy','pickCrew','hideCrew','fieldSwap','nextPoint','sparkBuy','echoBuy','equipStyle','takeArm','reform','reformAccept','reformNo','viewSkin','dressSkin','trackLook','trackSchool','rackPage','lockArm','bookHero']);
