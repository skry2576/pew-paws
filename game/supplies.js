// Non-blocking level feedback. Avoid replacing the HUD while a finger is down.
const countRules=rules=>artifacts.reduce((n,[k])=>n+Number(!!(rules&Rule[k])),0);
function pointText(n){
 const many=n%100>=11&&n%100<=14;
 return n+' '+(many?'очков':n%10===1?'очко':n%10>=2&&n%10<=4?'очка':'очков')+' усиления'
}
const serum=n=>'<span class="serum">'+img(mutagenIcon)+n+'</span>';
function gatherHud(stage){
 const note=$('#gather');
 const active=!!stage;
 if(note.hidden===active){
  note.hidden=!active;hud.classList.toggle('collecting',active);
  $('#skill').disabled=active
 }
 if(!active)return;
 const flying=stage.flying&&stage.hadLoot;
 if(note.dataset.kind!==String(flying)){
  note.dataset.kind=flying;
  note.querySelector('b').textContent=flying?'Сбор остатков':'Волна пройдена';
  note.querySelector('span').textContent=flying?'Зачисляется 30% добычи':'Подбирай сейчас · получишь 100%'
 }
 note.querySelector('i').style.transform='scaleX('+(flying?clamp((stage.elapsed-collectSeconds)/reelSeconds,0,1):Math.max(0,1-stage.elapsed/collectSeconds))+')'
}
function hudExtras(p,boss){
 const {t,lab,time}=game,points=$('#points'),dock=$('#fieldMail');
 const alert=p.spare>0&&t-p.levelAt<2.55,amt=pointText(p.spare);
 const buttonId=p.spare+'-'+p.lv+'-'+alert;
 points.hidden=!!game.rush||!!game.siege||!!game.collection||!p.spare||p.hp<=0;dock.classList.toggle('bossUp',!!boss);
 if(points.dataset.key!==buttonId){
  points.dataset.key=buttonId;
  points.className=alert?'newPoint':'';
  points.innerHTML=alert?'<b>Новый уровень · '+p.lv+'</b><span>+1 очко усиления'+(p.spare>1?' · всего '+p.spare:'')+' ›</span>':'<b>↑ '+p.spare+'</b> Усилить';
  points.setAttribute('aria-label','Доступно '+amt+'. Выбрать усиление')
 }
 let html='';
 for(let i=0;i<p.boosts.length;i++)if(activeBoost(p,i))html+='<span style="--tone:'+boosts[i][2]+'">'+img(itemSprites[boosts[i][3]])+'<b>'+Math.ceil(p.boosts[i])+'</b></span>';
 const strip=$('#timers');if(strip.dataset.v!==html){strip.innerHTML=html;strip.dataset.v=html}
 let text='',color=cy,icon;
 if(game.collection)text='';
 else if(lab?.open&&t-lab.at<2.6){
  text='Лаборатория · +1 мутация на выбор';color='#71ffc6';icon=labs[1]
 }else if(game.symbol>=0&&time<4.65){
  text='Запомни знак · '+symbols[game.symbol];color=gold;icon=artifactIcons[17]
 }else if(p.found&&t-p.lootAt<2.1){
  const {k,i,r}=p.found;
  if(k===0){text=boosts[i][0]+(boosts[i][1]?' · '+boosts[i][1]+' с':' · +25');color=boosts[i][2];icon=itemSprites[boosts[i][3]]}
  if(k===1){
   const pair=bondFor[i];
   text=pair&&linked(p,pair.key)&&p.it[items[i][0]]===1?'Связка · '+pair.name:gearList(p.h)[i][1]+' · '+rarities[r];
   color=tiers[r];icon=gearIcon(p.h,i)
  }
  if(k===2){text='Печать · '+rarities[r];color=tiers[r];icon=artifactIcons[0]}
  if(k===3){text=mutations[i][1];color=mutations[i][3];icon=anatomy[i]}
  if(k===4){text=coursesFor(p.h)[i][1]+' · '+rarities[r];color=tiers[r];icon=itemSprites[training[i][4]]}
  if(k===5){text='Загадка · '+surpriseName(p.h,i);color=artifacts[15][3];icon=artifactIcons[15]}
  if(k===7){text=capstone(p,i)?'IV · '+engineerFinal[i][0]:talentUI(p)[i][0]+' · '+numerals[r];color=talentColors[r];icon=talentArt(p.h,i)}
  if(k===8){text=gearList(p.h)[i][1]+' · спасение';color=tiers[redTier];icon=gearIcon(p.h,i)}
  if(k===6){text='Компенсация · +'+i;color=gold;icon=coinSprite}
 }else if(lab&&!lab.open&&game.wave===1&&time>5&&time<8){
  text='Домик со спиралью · +1 вариант мутации';color='#71ffc6';icon=labs[0]
 }
 const badge=$('#findBadge');badge.hidden=!text;
 if(text&&badge.dataset.note!==text){
  badge.dataset.note=text;badge.style.color=color;badge.innerHTML=img(icon)+'<span>'+text+'</span>'
 }
}
function ruleDescription(key,desc,rush,solo){
 if(rush&&key==='kin')return 'Каждые 30 секунд вплоть до натиска выбирается один вид обычных врагов.';
 if(rush&&key==='evolution')return 'Каждые 30 секунд вплоть до натиска враги получают одно усиление.';
 if(rush&&key==='sacrifice')return 'Предметы с врагов выпадают чаще. Сундуки появляются в обычном темпе.';
 if(solo&&key==='honor')return 'Все новые враги становятся элитными с 6-й волны «Осады», с 02:30 в «Разгоне» и с 5-й волны «Бесконечности». Они дают больше наград, получают +45% здоровья и +20% урона.';
 return desc
}
function ruleScreen(stay=false){
 const count=countRules(allowedRules()),rush=setupType==='solo'&&cfg.mode===0,rows=artifacts.map(([k,title,desc,col],i)=>{
  if(rush&&rushRulesOff.includes(k))return '';
  desc=ruleDescription(k,desc,rush,setupType==='solo');
  const on=!!(cfg.rules&Rule[k]);
  const legend=i===19&&validGift(cfg.legacy)?'<small>Сейчас · '+gearList(cfg.h)[cfg.legacy][1]+'</small>':'';
  return '<button class="ruleCard'+(on?' chosen':'')+'" aria-pressed="'+on+'" data-go="rule" data-n="'+i+'" style="--tone:'+col+'">'+
   img(artifactIcons[i])+'<div><strong>'+title+'</strong><p>'+tint(desc)+'</p>'+legend+'</div><span>'+(on?'✓':'+')+'</span></button>'
 }).join('');
 show('artifacts',top('Артефакты','rulesDone')+
  '<div class="rulesBar row"><b>Выбрано '+count+' / '+(artifacts.length-(rush?rushRulesOff.length:0))+'</b>'+btn('clearRules','Сбросить','flat',0,!count)+'</div>'+
  '<p class="ruleIntro">Меняют правила всего забега. Можно сочетать любые. В кооперативе выбор ведущего действует на обоих.</p><div class="stack">'+rows+'</div>'+
  '<div class="bottom">'+btn('rulesDone',count?'ГОТОВО · '+count:'БЕЗ АРТЕФАКТОВ','gold cta')+'</div>','rulePage',stay)
}
function activeRules(p){
 if(!game.rules)return '';
 const bits=artifacts.map(([k,title,desc,a],i)=>hasRule(game,k)?'<div class="miniRule">'+img(artifactIcons[i])+'<div><b style="color:'+a+'">'+title+'</b><p>'+tint(ruleDescription(k,desc,game.rush,game.trio))+'</p></div></div>':'').join('');
 let foot='';
 if(hasRule(game,'evolution'))foot+='<p>У врагов · '+enemyGifts.map((x,i)=>x+' ×'+game.evolution[i]).join(' · ')+'</p>';
 if(hasRule(game,'enigma'))foot+='<p>Следующее умение · '+surpriseName(p.h,p.surprise)+'</p>';
 if(hasRule(game,'prestige'))foot+='<p>Клятвы · '+game.oaths+'/3</p>';
 return '<details class="activeRules panel"><summary>Артефакты · '+countRules(game.rules)+'</summary>'+foot+bits+'</details>'
}
function dressedPreview(p,extra=-1,focus=-1){
 const cv=$('#outfit');if(!cv)return;
 const d=cv.getContext('2d'),mut=extra<0||mutated(p,extra)?p.mutations:[...p.mutations,extra];
 const q={...p,convoy:false,face:1,hp:Math.max(1,p.hp),x:0,y:0,inv:0,walk:0,motion:0,special:0,mutations:mut,mount:0,ws:[],focus};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,start=performance.now();
 const backdrop=sheet(320,148),c=backdrop.getContext('2d');
 const tone=extra<0?heroes[p.h][4]:mutations[extra][3];
 const b=c.createLinearGradient(0,0,0,148);b.addColorStop(0,'#1a1333');b.addColorStop(1,'#644989');c.fillStyle=b;c.fillRect(0,0,320,148);
 light(c,160,79,116,tone,.37);
 for(let j=0;j<54;j++){
  const x=mod(j*57,314),y=mod(13+j*3*j,120);
  box(c,x,y,2,2,j%5?'#ffffff77':tone)
 }
 for(const x of [23,272]){
  box(c,x,12,24,107,'#34224e');box(c,x+3,20,18,92,'#261941');box(c,x+9,25,6,70,tone);
  box(c,x+10,25,2,66,ivory);box(c,x-4,11,32,9,'#6b5294');box(c,x-4,96,32,7,'#6b5294')
 }
 box(c,0,119,320,29,'#2a1d44');oval(c,160,125,90,14,'#110c23');oval(c,160,121,89,13,tone);oval(c,160,120,84,11,'#42325d');
 let last=-100;
 function paint(ms){
  if(!cv.isConnected)return;
  if(ms-last>70){
   last=ms;
   const t=game.t+(ms-start)/1000;
   d.imageSmoothingEnabled=false;d.drawImage(backdrop,0,0,cv.width,cv.height);d.save();
   const plan=kitPlan(q);
   const scale=Math.min(2.2,116/(plan.top+16),146/plan.width);
   d.scale(2,2);
   d.translate(160,121-15*scale);d.scale(scale,scale);
   body(d,q,t);d.restore()
  }
  if(!reduced)requestAnimationFrame(paint)
 }
 paint(start)
}
const outfitView='<canvas id="outfit" width="640" height="296" aria-label="Облик со всеми находками"></canvas>';
function equipmentPanel(id=-1,stay=false){
 const p=game.ps[me],owned=wearIndex(p).flat(),ids=[...new Set([p.wearNow,...p.worn,...owned])].filter(i=>owned.includes(i));
 if(!ids.includes(id))id=ids[0]??-1;
 const heading=heroes[p.h][0]+' · '+suitName(p.h,p.skin);
 function details(i){
  if(i>=actionCount){
   const j=(i-actionCount)%3,[name,,effect]=talentUI(p)[j],rank=talent(p,j);
   return [name+' '+numerals[rank-1],effect(rank)+(capstone(p,j)?' · '+engineerFinal[j].join('. '):''),talentArt(p.h,j),talentColors[rank-1],heroes[p.h][1]]
  }
  if(i<items.length){
   const [key,name,desc,,,r]=gearList(p.h)[i];return [name+' ×'+p.it[key],desc,gearIcon(p.h,i),tiers[r],rarities[r]]
  }
  const [key,name,,unit,sprite,desc,color]=coursesFor(p.h)[i-items.length];
  return [name+' '+plus(p.up[key])+unit,desc,itemSprites[sprite],powerColors[color],'Усиление']
 }
 let html=top('Снаряжение','inspectDone')+'<div class="kitTop"><h3>'+heading+'</h3>'+outfitView;
 if(id>=0){
  const [title,desc,icon,color,type]=details(id);
  html+='<div class="miniRule panel">'+img(icon)+'<div><strong style="color:'+color+'">'+title+'</strong> <small>'+type+'</small><p>'+(id<items.length?itemText(p,id,desc):tint(desc))+'</p></div></div>'
 }
 html+='</div>';
 if(id>=0){
  html+='<p class="kitTip">Нажми на находку, чтобы подсветить её. Повторы добавляют отделку и чешую на плаще.</p><div class="kitList">'+ids.map(i=>{
   const [name,,icon,col]=details(i);
   return '<button aria-label="'+name+'" data-go="inspectOne" data-n="'+i+'" class="'+(i===id?'on':'')+'" style="--tone:'+col+'">'+img(icon)+'</button>'
  }).join('')+'</div>'
 }else html+='<p class="kitTip">Подбери предмет или потрать очко усиления, чтобы увидеть изменение на герое.</p>';
 const group=(name,cards)=>cards.length?'<h3 class="label">'+name+'</h3>'+cards.join(''):'';
 const row=(title,desc,icon,col)=>'<div class="miniRule">'+img(icon)+'<div><b style="color:'+col+'">'+title+'</b><p>'+tint(desc)+'</p></div></div>';
 html+=group('Временные эффекты',boosts.flatMap(([name,,col,icon,desc],i)=>activeBoost(p,i)?[row(name+' · '+Math.ceil(p.boosts[i])+' с',desc,itemSprites[icon],col)]:[]));
 html+=group('Мутации',p.mutations.map(i=>row(mutations[i][1],mutationInfo(p.h,i)[2],anatomy[i],mutations[i][3])));
 html+=group('Питомцы',p.followers.map(i=>row(gearList(p.h)[i][1],(p.h===2?'Бьёт вблизи с силой ':'Стреляет с силой ')+followerPower(items[i][5])+' до бонуса инженерии.',allyBud,tiers[items[i][5]])));
 html+=activeRules(p)+'<div class="bottom">'+btn('inspectDone',game.phase==='shop'?'В МАГАЗИН':'К ПАУЗЕ','gold cta')+'</div>';
 show('inspect',html,'gearViewer',stay);dressedPreview(p,-1,id)
}
let storePage=0,storeWave=-1,mutationPreview=-1,sealTier=-1;
function shelfHead(p,title){
 return '<div class="row">'+btn('store','‹','square',0)+'<h1>'+title+'</h1>'+money(p.coins)+'</div>'
}
function storeTabs(p,selected){
 const price=mutationCost(p),count=p.labMenu.length,ready=!mutationBlocked(game,p)&&count&&p.mutagen>=price;
 const tag=mutationBlocked(game,p)?'До следующей волны':count?(ready?'Доступна покупка':'Мутаген · '+p.mutagen+' / '+price):'Всё собрано';
 return '<nav class="storeTabs" aria-label="Магазины">'+
  btn('store',img(coinSprite)+'<span>Снаряжение<small>Монеты · '+numText(p.coins)+'</small></span>',selected?'':'active',0)+
  btn('store',img(mutagenIcon)+'<span>Мутации<small>'+tag+'</small></span>','bioShop'+(selected?' active':'')+(ready?' funded':''),1)+'</nav>'
}
function waveReceipt(p){
 if(game.mode===2)return '<div class="waveReceipt">'+serum('+'+p.mutagenWave+' с прошлого портала · '+p.mutagen+' всего')+'</div>';
 const q=p.returned;
 const haul=q&&(q.coins||q.xp)?'<span>Сбор 30% <b>+'+numText(q.coins)+' мон.</b>'+(game.siege?'':' <b>+'+numText(q.xp)+' опыта</b>')+'</span>':'';
 const parts=p.scrap.map((n,r)=>n?'<strong style="color:'+tiers[r]+'">'+rarities[r]+' '+numText(n/10)+'</strong>':'').filter(Boolean).join(' ');
 const built=q?.built?.length?'Собрано целых · '+q.built.length:'';
 const progress=parts||built?'<details class="partsMeter"><summary>Доли предметов · '+[parts,built].filter(Boolean).join(' · ')+'</summary>'+
  '<p>За оставленный предмет получаешь 0,3 его редкости. Доли копятся между волнами. При целой единице получишь вещь, заполнившую шкалу, или доступную замену той же редкости.</p></details>':'';
 return '<div class="waveReceipt">'+haul+serum('+'+p.mutagenWave+' за волну · '+p.mutagen+' всего')+'</div>'+progress
}
function labPage(p,stay){
 const price=mutationCost(p),plan=currentPlan(p.h);
 let html='<div class="row">'+btn('store',ico.back,'square',0)+'<h1>Мутации</h1>'+serum(p.mutagen)+'</div>'+storeTabs(p,1);
 if(!p.labMenu.length){
  html+='<div class="labStage">'+outfitView+'</div><div class="panel center"><h2>Активно · '+p.mutations.length+' из '+mutations.length+'</h2><p>'+(p.mutations.length===mutations.length?'Все мутации собраны.':'Новая партия появится после следующей волны.')+'</p></div>'+btn('store','В МАГАЗИН','gold cta',0);
  show('shop',html,'labPage',false);dressedPreview(p);return
 }
 if(!p.labMenu.includes(mutationPreview))mutationPreview=p.labMenu.includes(plan?.mutation)?plan.mutation:p.labMenu[0];
 html+='<div class="labStage">'+outfitView+'<div class="labTag">Примерка · '+mutations[mutationPreview][1]+'</div></div>'+
  '<p class="labLead">Активно · '+p.mutations.length+' / '+mutations.length+' · Мутации складываются. Каждый враг с шансом 5% даёт 1 мутаген.'+
  (limitedLab(game)?' На волнах 4–9 доступна одна мутация за визит.':'')+
  (game.lab?.open?' Лаборатория открыла пятый вариант.':'')+'</p>';
 html+='<div class="stack">'+p.labMenu.map(i=>{
  const [,name,desc,tone]=mutationInfo(p.h,i);
  const tip=plan?.mutation===i?'<small class="pairBonus">Сборка «'+plan.name+'»</small>':'';
  return '<button class="ruleCard'+(i===mutationPreview?' chosen':'')+'" style="--tone:'+tone+'" data-go="tryMutation" data-n="'+i+'" aria-pressed="'+(i===mutationPreview)+'">'+img(anatomy[i])+'<div><strong>'+name+'</strong><p>'+tint(desc)+'</p>'+tip+'</div><span>'+(i===mutationPreview?'✓':'›')+'</span></button>'
 }).join('')+'</div>';
 html+='<div class="bottom">'+btn('mutate',mutationBlocked(game,p)?'Мутация уже выбрана':mutations[mutationPreview][1]+' · '+serum(price),'cta buyMutation',mutationPreview,mutationBlocked(game,p)||price>p.mutagen)+'</div>';
 show('shop',html,'labPage',stay);dressedPreview(p,mutationPreview)
}
function hasShelf(p){
 return p.seals.some(n=>n>0)||hasRule(game,'delusion')||hasRule(game,'prestige')||hasRule(game,'devotion')
}
function artifactShelf(p,stay){
 let html=shelfHead(p,'Артефакты');
 if(hasRule(game,'delusion')){
  html+='<div class="label">Наваждение</div><div class="panel">';
  if(p.guess===-1)html+='<h3>Какой знак был в начале волны?</h3><p>Верный ответ вернёт ставку и даст предмет. Ошибка стоит 10 монет.</p><div class="symbolGrid">'+symbols.map((s,i)=>btn('recall',moons[i]+'<span>'+s+'</span>','',i,p.coins<10)).join('')+'</div>';
  else html+='<strong>'+(p.guess===game.symbol?'Верно! '+(p.found?.k===1?gearList(p.h)[p.found.i][1]:'Бонус получен'):'Потрачено 10 монет')+'</strong><p>Знак волны · '+symbols[game.symbol]+'</p>';
  html+='</div>'
 }
 if(hasRule(game,'prestige')){
  html+='<div class="label">Восхождение · '+game.oaths+'/3</div><div class="panel"><p>Ещё один страж и +20 монет каждому герою в следующих волнах.</p>';
  html+=game.oaths===3?'<strong>Все клятвы приняты</strong>':game.oathWave===game.wave?'<strong>Клятва принята</strong>':btn('vow','Принести клятву','pledge');
  html+='</div>'
 }
 if(hasRule(game,'devotion')){
  const ids=items.map((_,i)=>i).filter(i=>validGift(i)&&p.it[items[i][0]]);
  html+='<div class="label">Преданность · '+p.followers.length+'/3</div><div class="panel">';
  if(p.offered||p.followers.length>=3)html+='<strong>Питомец в команде</strong><p>'+p.followers.map(n=>gearList(p.h)[n][1]).join(' · ')+'</p>';
  else if(!ids.length)html+='<p>Найди или купи предмет, чтобы отдать его питомцу.</p>';
  else html+='<h3>Отдай предмет питомцу</h3><p>Бонус вещи исчезнет. Питомец останется до конца забега. Чем выше редкость, тем больше урон.</p><div class="tagList">'+ids.map(i=>btn('offer',img(gearIcon(p.h,i))+'Отдать · '+gearList(p.h)[i][1],tierCss(items[i][5]),i)).join('')+'</div>';
  html+='</div>'
 }
 if(hasRule(game,'command')){
  const first=p.seals.findIndex(n=>n>0);
  if(!p.seals[sealTier])sealTier=first;
  html+='<div class="label">Печати выбора</div>';
  if(first===-1)html+='<p>Все печати использованы.</p>';
  else{
   html+='<div class="bar">'+p.seals.map((n,i)=>btn('sealTier',rankLabel(i)+' ×'+n,tierCss(i)+(i===sealTier?' on':''),i,!n)).join('')+'</div>';
   const ids=items.map((_,i)=>i).filter(i=>claimable(p,i)&&items[i][5]===sealTier);
   html+='<p>За одну печать выбери один предмет. Неиспользованные печати сохранятся.</p><div class="stack sealList">';
   if(!ids.length)html+=btn('cashSeal','Обменять печать на '+money(12+sealTier*6),'',sealTier);
   else html+=ids.map(i=>btn('claim',itemInfo(p.h,i)+'<span class="buy">Взять</span>','item '+tierCss(sealTier),i)).join('');
   html+='</div>'
  }
 }
 show('shop',html+'<div class="bottom">'+btn('store','В МАГАЗИН','gold cta',0)+'</div>','shop specialShelf',stay)
}
function storeTools(p){
 let h='<div class="storeTools">';
 if(p.spare)h+=btn('points','↑ '+pointText(p.spare)+' ›','trainBtn');
 if(hasShelf(p))h+=btn('store',img(artifactIcons[0])+'Артефакты'+(p.seals.some(n=>n>0)?' · '+p.seals.reduce((a,b)=>a+b,0):' ›'),'',2);
 h+='</div>';
 if(hasRule(game,'sacrifice'))h+='<p>«Добыча» · предметы только с врагов. Здесь доступны оружие и лечение.</p>';
 return h
}
function rememberItem(){
 if(!game||!game.ps[me])return;
 const current=game.ps[me].legacy;
 if(validGift(current)&&!lastChance(current)&&cfg.legacy!==current){cfg.legacy=current;persist()}
}
function specialBack(){
 if(hideDetail())return true;
 if(screenName==='modes'){home();return true}
 if(screenName==='setup'&&setupType==='solo'){modeMenu();return true}
 if(screenName==='settings'){if(game)pauseScreen();else home();return true}
 if(screenName==='paths'){closePath();return true}
 if(screenName==='rebirth'){showPath();return true}
 if(screenName==='tactics'){closeField();return true}
 if(screenName==='setup'&&setupType==='heroes'){
  if(styleBack==='home')home();else setup(styleBack);return true
 }
 if(screenName==='classHelp'){setup(setupType);return true}
 if(screenName==='artifacts'){setup(setupType);return true}
 if(screenName==='inspect'){syncUI(true);return true}
 if(screenName==='shop'&&storePage){storePage=0;shop(game.ps[me],false);return true}
 if(game?.phase==='upgrade'){
  if(game.learner==null||game.learner===me)action('later');
  return true
 }
 return false
}
