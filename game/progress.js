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
 if(screenName!=='paths'||!unlockNode(account,cfg.h,kind,n))return;
 if(kind==='arm')focusArm=selectedPoint=n;
 if(kind==='minor')selectedPoint=minorId(n);
 if(kind==='core'||kind==='echo')selectedPoint=n*10+(kind==='core'?Math.min(3,account.core[n]):Math.min(2,account.echo[n]));
 if(kind==='study')selectedPoint=200+2*n+Math.min(1,account.studies[cfg.h][n]);
 const saved=writeProfile();
 showPath(true);
 if(!saved)return treeNotice(progressNotice);
 if(kind==='style')treeNotice('Стиль · '+styleNames[cfg.h][n]);
 if(kind==='study')treeNotice('Специализация · '+schools[Math.floor(n/2)][0]);
 if(kind==='arm')treeNotice('Открыто · '+arsenal(cfg.h)[n].name);
 if(kind==='minor'){
  const [stat,value]=minorStats[minorInfo(n).stat],[,name,,unit]=coursesFor(cfg.h)[courseIndex[stat]];
  treeNotice(name+' +'+numText(value/100)+unit)
 }
 if(kind==='core'&&account.core[n]===4&&prestigeGain(account))treeNotice('Доступно перерождение')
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
function pathBuy(v,action,index,echo=false){
 const have=echo?account.cores:account.sparks;
 return btn(action,'Взять '+costArt(v.price,echo),have>=v.price?'gold':'',index,have<v.price)
}
const treeHint='<div class="mapKey"><span>✓ Открыто</span><span>+ Доступно</span><span>┄ Дальше</span></div>';
function basePage(echo=false){
 const n=prestigeGain(account),kind=echo?'echo':'core',ranks=account[kind];
 const link=n?btn('reform','Переродиться · +'+costArt(n,true),'gold ascend'):
  '<p>Заверши ветку на вкладке «База». За каждую ветку IV уровня получишь ядро.</p>';
 const rules='<details class="yieldInfo"><summary>Как получать Искры</summary><p>За волны, с шансом 1% за каждого побеждённого врага и по одной за каждые 500 заработанных за забег монет. Покупки не мешают накоплению. Продажа оружия не считается.</p>'+
  difficulties.map((a,i)=>'<div class="row"><b style="color:'+a.color+'">'+a.name+'</b><span>'+waveSparks(20,i)+' за 20 волн</span></div>').join('')+
  '<p>Искры сохраняются после волны и в конце забега. Потрать их перед следующим стартом.</p></details>';
 const labels=echo?echoNames:baseNames,colors=['#91f3c1','#ff9b84','#ffda77'];
 const glyphs=echo?[itemSprites[5],talentPins[cfg.h][1],itemSprites[7]]:[itemSprites[6],itemSprites[0],coinSprite];
 const amounts=echo?echoStep:[4,10,5],units=echo?echoStat:['к здоровью','урона каждой пятой атакой при попадании, не чаще раза за 0,6 с','монет в начале забега'];
 const nodes=[];
 for(let k=0;k<3;k++){
  const rank=ranks[k],first=echo?Math.max(1,rank-1):1,last=echo?rank+2:Math.min(4,rank+2);
  for(let row=0;row<4&&first+row<=last;row++){
   const j=first+row,id=k*10+row;
   const x=180+(k-1)*[98,141,115,75][row];
   const name=echo?echoNames[k]:treeNodes[k][j-1];
   nodes.push({id,k,j,x,y:[101,183,264,342][row]+(k===1?9:0),color:colors[k],icon:glyphs[k],kind:'basic',
    title:name+' '+(echo?j:numerals[j-1]),type:echo?echoNodes[k][(j-1)%4]:labels[k],short:row===0?labels[k]:echo?'+'+numText(j*amounts[k])+'%':numerals[j-1],
    owned:rank>=j,ready:rank===j-1,price:echo?1:commonCosts[j-1],parents:[row?id-1:-1]})
  }
 }
 const picked=nodes.find(v=>v.id===selectedPoint);
 const v=nodes.find(v=>v.ready&&v.k===picked?.k)||picked||nodes.find(v=>v.ready)||nodes[0];
 const k=v.k,rank=ranks[k],unit=echo?'%':'';
 const sum=n=>'+'+numText(n*amounts[k])+unit;
 // A tap on any rank of this branch always offers the next unowned rank.
 // Keep the control in a fixed position when the visible echo rows roll over.
 const cap=echo?Number.MAX_SAFE_INTEGER:4,full=rank>=cap,next=full?rank:rank+1;
 const price=echo?1:commonCosts[rank],enough=!full&&(echo?account.cores:account.sparks)>=price;
 const action=btn(echo?'echoBuy':'sparkBuy',full?'Максимум':'Улучшить '+costArt(price,echo),
  'rankBuy'+(enough?' gold':''),k,!enough);
 const panel='<section class="armDetail treePanel rankPanel" style="--tint:'+v.color+'">'+
  '<div class="row"><div aria-live="polite"><small>'+labels[k]+' · Ур. '+rank+(echo?'':' / 4')+'</small>'+
   '<h2>'+tone('heal',sum(rank))+(full?'':' → '+sum(next))+'</h2></div>'+action+'</div>'+
   '<p>'+units[k]+'</p><small>'+(full?'Ветка завершена':enough?'Удерживай «Улучшить» для нескольких рангов':
    (echo?'Не хватает ядер':'Не хватает искр'))+'</small></section>';
 const intro=echo?'<div class="pathIntro"><h2>Перерождения · '+account.cycles+'</h2><p>Ядра дают постоянные проценты. Повторные бонусы складываются. Число перерождений не ограничено.</p>'+link+'</div>':
  (n?btn('treeTab','Доступно перерождение · +'+costArt(n,true),'gold ascend',2):'');
 return intro+pathMap(echo?heartIcon:sparkIcon,nodes,v.id,echo?'#ffa4c9':'#ffe17d',echo?'Дерево перерождений':'Общее дерево')+
  treeHint+panel+(echo?'':'<p class="mapTip">Усиления действуют для всех героев со следующего забега.</p>'+rules)
}
function finalTalent(h,k,rank){
 if(h!==3||rank!==talentMax)return '';
 const [name,desc]=engineerFinal[k];
 return '<p class="finalTalent"><strong>IV · '+name+'</strong> '+desc+'</p>'
}
let lesson=-1;
function talentMap(p){
 const h=p.h,tree=skillTrees[h],nodes=[];
 for(let k=0;k<3;k++){
  const rank=talent(p,k);
  for(let j=1;j<=Math.min(rank+2,talentMax);j++){
   const id=k*10+j;
   nodes.push({id,k,j,title:tree[k][0]+' '+numerals[j-1],type:heroes[h][1],short:numerals[j-1],
    x:180+(k-1)*[0,95,137,112,73][j],y:[0,96,174,253,325][j]+(k===1?10:0),
    color:talentColors[j-1],kind:'basic',icon:talentPins[h][k],owned:j<=rank,ready:j===rank+1,parents:[j>1?id-1:-1]})
  }
 }
 const planned=currentPlan(h)?.skill;
 const v=nodes.find(a=>a.id===lesson)||nodes.find(a=>a.ready&&a.k===planned)||nodes.find(a=>a.ready)||nodes[0];
 const [,desc,effect]=tree[v.k],text='<p>'+tint(desc)+'</p><p>'+tint(effect(v.j))+'</p>'+(h===3?'<p class="pilotPreview"><b>Ульта · '+pilotSkills[v.k]+'</b> · '+pilotHelp(p,v.k,v.j)+'</p>':'')+finalTalent(h,v.k,v.j);
 const action=v.owned?'':v.ready?btn('talent','Взять · 1 очко','gold',v.k):btn('lesson','К узлу','',v.id-1);
 return pathMap(Wardrobe.portrait(h,p.skin),nodes,v.id,heroes[h][4],'Таланты на этот забег','lesson')+pointDetail(v,text,action)
}
function confirmRebirth(){
 const n=prestigeGain(account);if(!n)return;
 const reset=baseNames.filter((_,j)=>account.core[j]===4).slice(0,n);
 show('rebirth','<div class="modal center"><h2>Перерождение</h2><p>Вернутся к началу ветки «'+reset.join('», «')+'». Их бонусы придётся купить заново.</p><p>У тебя останутся Искры, открытые облики, оружие, стили, все узлы характеристик, постоянные специализации и все усиления за ядра.</p>'+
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
const minorId=n=>1000+n;
const routes=['Атака','Поддержка','Выживание'];
const courseIndex=Object.fromEntries(training.map(([k],i)=>[k,i]));
function addMinorNodes(nodes,h,s,start){
 const reach=new Map(nodes.map(v=>[v.id,v.owned?0:v.ready?1:2]));
 const totals=minorRanks(account,h),begin=minorPerSchool*s;
 for(let n=begin;n<begin+minorPerSchool;n++){
  const info=minorInfo(n),{lane,stage,cell,depth,stat,price}=info;
  const id=minorId(n),owned=minorOwned(account,h,n),parents=minorParents(n).map(minorId);
  if(!parents.length){
   if(lane===1)parents.push(201+4*s,203+4*s);
   else parents.push(start[lane===0?0:1]+40)
  }
  const distance=owned?0:1+Math.min(...parents.map(i=>reach.get(i)??Infinity));
  if(distance>2)continue;
  reach.set(id,distance);
  const [key,amount]=minorStats[stat],[,title,,unit,i,desc]=coursesFor(h)[courseIndex[key]];
  const side=!cell?0:cell>4?1:-1;
  const x=180+(lane-1)*196+side*[0,49,68,60,39][depth],y=439+stage*335+depth*67;
  const color=['#ff9d78','#81e6ff','#7af0b3'][lane];
  nodes.push({id,n,lane,stage,x,y,color,price,icon:itemSprites[i],unit,amount,rank:totals[stat],
   kind:'minor'+(!cell?' junction':''),title,type:routes[lane]+' · '+(stage+1)+'/5',desc,
   short:'+'+numText(amount/100)+unit,owned,ready:distance===1,parents})
 }
}
function schoolTotal(nodes){
 return nodes.filter(n=>n.owned).length+' / '+(15+minorPerSchool)
}
function nextPoint(){
 const list=[...el.querySelectorAll('.treePin')],index=list.findIndex(b=>b.getAttribute('aria-pressed')==='true');
 const open=[...list.slice(index+1),...list.slice(0,index+1)].find(v=>v.classList.contains('open'));
 if(open){selectedPoint=Number(open.dataset.n);showPath(true)}
}
function gunTree(){
 const h=cfg.h,s=pathSchool,[name,color,sigil,mark]=schools[s],nodes=[];
 const start=[0,1].map(side=>byLine(h,2*s+side,0));
 const bought=start.filter(f=>account.path[h][f]>0).map(f=>f+10);
 const active=account.using[h],rack=arsenal(h),plan={h,study:account.studies[h]};
 const schoolIcon=sigils[sigil];
 for(let side=0;side<2;side++){
  const f=start[side];
  for(let j=1;j<=weaponHorizon(h,f);j++){
   const g=f+10*j,x=[0,93,80,91,139][j];
   nodes.push({id:g,x:side?360-x:x,y:[0,90,187,279,349][j],color,icon:armArt(h,g),kind:'gun',
    title:rack[g].name,type:techniques[j-1][0]+' '+numerals[j-1],short:numerals[j-1],
    owned:ownsGun(h,g),ready:unlockReady(account,h,g),price:branchCosts[j-1],parents:[j===1?-1:g-10]})
  }
 }
 // Both first weapons feed the shared fork. Its two upgrades are independent.
 if(bought.length)for(let side=0;side<2;side++){
  const k=s*2+side,rank=account.studies[h][k];
  const name=side?['Меткий глаз','Быстрая лапа','Стальной хват','Настройка турелей','Стволы стаи'][h]:['Пламя','Токсин','Озноб','Коллапс','Мицелий'][s];
  for(let step=1;step<=2;step++){
   const id=200+k*2+step-1;
   nodes.push({id,k,step,x:side?215:145,y:step===1?157:237,color:side?'#8de6ff':color,icon:side?talentPins[h][0]:schoolIcon,
    kind:'study',title:name+' '+numerals[step-1],short:side?(h===3?'Турели':'Оружие'):schools[s][0],type:'Специализация',
    owned:step<=rank,ready:step===rank+1,price:studyCosts[step-1],parents:step===1?bought:[id-1]})
  }
 }
 for(let j=0;j<3;j++){
  const i=s*3+j,g=styleGear(h,i),have=ownsStyle(account,h,i);
  if(!have&&(!bought.length||designDepth(g)+1>weaponHorizon(h,g)))continue;
  nodes.push({id:100+i,i,x:[32,327,33][j],y:[128,233,326][j],color:'#f7bbff',icon:talentPins[h][j],
   kind:'style',title:styleNames[h][i],type:'Стиль',short:'Стиль',active:active===i,
   owned:have,ready:styleReady(account,h,i),price:styleCosts[j],parents:[g]})
 }
 addMinorNodes(nodes,h,s,start);
 const v=nodes.find(a=>a.id===selectedPoint)||nodes.find(a=>a.id===focusArm)||nodes.find(a=>a.ready)||nodes[0];
 let details='',action='';
 if(v.kind==='gun'){
  const g=v.id,d=rack[g],power=(d.damage+calibration(plan,g))*(h===3?1.3:1);
  details='<p>'+tint(armDamage(d,power))+' · раз в '+seconds(+d.delay.toFixed(3))+'</p><p>'+tint(d.desc)+'</p>';
  if(designDepth(g)===1&&!bought.length)details+='<p>Первая покупка откроет развилку стихии и '+(h===3?'турелей':'оружия')+'.</p>';
  action=v.owned?btn('takeArm','Экипировать','gold',g):v.ready?pathBuy(v,'learnGun',g):''
 }else if(v.kind==='study'){
  const bonus=v.step*2;
  const text=v.k%2?'Оружие школы «'+name+'» получает +'+bonus+' базового урона в секунду.'+
   (h===3?' Дальность турелей +'+(v.step*15)+'.':h===2?' Радиус удара +'+(v.step*6)+'.':''):
   '+'+(v.step*schoolDamage[s])+' урона за каждое срабатывание эффекта «'+mark+'». Работает и с предметами.';
  details='<p>'+tint(text)+'</p><p>Постоянно для героя · '+heroes[h][0]+'</p>';
  if(v.ready)action=pathBuy(v,'learnStudy',v.k)
 }else if(v.n!==undefined){
  const sum=n=>'+'+numText(n*v.amount/100)+v.unit;
  const step=v.owned?v.rank:v.rank+1;
  details='<p>'+tint(v.short)+' · '+v.desc+'</p><p>У героя во всех школах '+tone('heal',sum(v.rank))+
   (v.owned?'':' → '+tone('heal',sum(step)))+' · со следующего забега</p>';
  if(v.ready)action=pathBuy(v,'learnMinor',v.n)
 }else{
  const i=v.i;
  details='<p>'+tint(styleTriggers[h][i%3])+' '+schools[s][4]+'</p>'+
   '<small>'+rack[styleGear(h,i)].name+(challengeStyle[h]===i?' · Задание на облик':'')+'</small>'+
   '<details><summary>Предметы сборки</summary><div class="styleItems">'+coachItems(h,i)+'</div></details>';
  action=v.owned?btn('equipStyle',v.active?'Снять':'Выбрать',v.active?'on':'gold',v.active?-1:i):v.ready?pathBuy(v,'learnStyle',i):''
 }
 if(!v.owned&&!v.ready){
  const pre=nodes.find(a=>v.parents.includes(a.id)&&a.ready)||nodes.find(a=>v.parents.includes(a.id));
  if(pre){details+='<p>Сначала открой «'+pre.title+'».</p>';action=btn('treePoint','К узлу','',pre.id)}
 }
 return '<div class="pathArms" style="--tint:'+color+'"><div class="row treeTotals"><b>'+heroes[h][0]+'</b><span>Оружие '+availableGuns(h)+' / 50 · Стили '+(account.plans[h].toString(2).split('1').length-1)+' / 15</span></div>'+
  schoolTabs(s,'branch')+pathMap(schoolIcon,nodes,v.id,color,name+' · '+heroes[h][0],'treePoint',schoolTotal(nodes))+treeHint+pointDetail(v,details,action)+'</div>'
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
 if(pathTab===3)drawSuit();else openAtlas()
}
function weaponChoices(h,g){
 const ids=armPage<0?Array.from({length:10},(_,i)=>i):Array.from({length:8},(_,i)=>byLine(h,2*armPage+Math.floor(i/4),1+i%4));
 return schoolTabs(armPage,'rackPage')+'<div class="picks rackPick'+(armPage<0?'':' schoolRack')+'" aria-label="'+armLabel(h)+'">'+
  ids.filter(i=>i<10||designDepth(i)<=weaponHorizon(h,i)).map(i=>ownsGun(h,i)?armButton('gun',h,{g:i,r:0},i,i===g):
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
  case 'treeTab':selectedPoint=-1;atlasCompact=false;pathTab=n;return showPath();
  case 'branch':chooseBranch(n);return showPath(true);
  case 'treePoint':
   selectedPoint=n;atlasCompact=false;showPath(true);
   return;
  case 'learnStudy':return invest('study',n);
  case 'learnMinor':return invest('minor',n);
  case 'nextPoint':return nextPoint();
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
    writeProfile();selectedPoint=-1;pathTab=2;showPath();treeNotice('Перерождение · '+account.cycles+' · Ядер '+account.cores)
   }
   return;
  case 'reformNo':return showPath();
  case 'viewSkin':skinPeek=n;return showPath(true);
  case 'dressSkin':
   if(ownedLook(account,cfg.h,n)){cfg.looks[cfg.h]=n;persist();showPath(true);toast('Облик надет')}
   return;
  case 'trackLook':
   pathTab=1;chooseBranch(planBranch(challengeStyle[cfg.h]));{
    const g=styleGear(cfg.h,challengeStyle[cfg.h]);
    focusArm=familyOf(g)+10*Math.min(designDepth(g),1+account.path[cfg.h][familyOf(g)]);
    if(styleReady(account,cfg.h,challengeStyle[cfg.h]))selectedPoint=100+challengeStyle[cfg.h]
   }return showPath();
  case 'trackSchool':
   if(!game){fieldBack=null;selectHero(fieldHero);persist();setup('solo');if(fieldHero===3)armPage=planSchool;openPath(1)}
   return;
  case 'rackPage':armPage=n;return setup(setupType,true);
  case 'lockArm':return openPath(1,n);
  case 'bookHero':selectHero(n);persist();return book(bookTab,-1,false,bookTier)
 }
}
const pathActions=new Set(['paths','treeBack','treeHero','treeTab','branch','treePoint','learnStudy','learnMinor','nextPoint','sparkBuy','echoBuy','learnGun','learnStyle','equipStyle','takeArm','reform','reformAccept','reformNo','viewSkin','dressSkin','trackLook','trackSchool','rackPage','lockArm','bookHero']);
