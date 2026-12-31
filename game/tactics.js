// The tactical guide reads the same gear, enemies and difficulty profiles
// as the arena. Tracking a plan is local to this player, also in co-op.
let planSchool=0,fieldBack=null,fieldHero=0,fieldWorld=0,fieldTab=0;
const planTraits={
 guard:[0,1,2],vigor:[0,1,8],regen:[2,4,3],burden:[0,2,4],heal:[4,14,0],shield:[8,0,1],
 blade:[6,7,13],pace:[13,6,7],leech:[3,4,5],critical:[12,3,4],scope:[12,10,9],haste:[12,3,14],
 fire:[11,9,10],ice:[10,9,11],toxic:[11,10,3],void:[10,11,9],bloom:[10,9,4],armor:[8,0,1],skill:[14,11,12],aim:[12,6,13]
};
const planEquipment=['lifeVest','life','medallion','leech','freshFlask','heartcore','trailShoes','pillow','armor','echo','vial','amplify','crit','speed','hourHand'];
const fieldPlans=soloIds.map((ids,h)=>ids.map((g,i)=>{
 const s=Math.floor(i/3),partner=h===2?[3,4,4,8,1,1,7,11,7,12,5,5,13,14,9][i]:siblingId(h,g);
 const traits=planTraits[supportKey(h,g)];
 const kit=h===4?['dogMedic','dogFlare','dogArmor','dogRadio','dogTracer','dogChain','dogEscort','dogScope','dogScreen','dogWing','dogArmor','dogFlare','dogMarshal','dogMedic','dogWing'][i]:planEquipment[traits[0]];
 const pair=bonds.findIndex(b=>b.ids.includes(items.findIndex(t=>t[0]===planEquipment[traits[1]])));
 return {g,h,partner,traits,style:i,skill:i%3,name:fieldBooks[h][g].name,pair:Math.max(0,pair),extra:items.findIndex(t=>t[0]===kit)}
}));
// Keep bookmark indices 0..14. Only the display order changes for the
// sumo's four attack forms. Every example has a compatible second school.
const sumoPlans=[
 // attack form order, four per school
 ['smelter',0,1,17],['whaleBone',0,1,16],['lifeVest',0,1,2],['fieldMed',0,15,16],
 ['bloodPearl',0,10,17],['bullRing',0,1,3],['firstAid',2,3,4],['medallion',0,2,15],
 ['iceTank',0,1,10],['ironShell',0,8,14],['scripture',0,4,15],['spikeMask',8,15,20],
 ['medallion',0,2,4],['bathy',0,1,11],['armor',0,8,20],['sampler',2,14,15],
 ['graft',0,1,10],['scripture',2,3,4],['pulseWatch',0,4,14],['royalJelly',0,2,15]
];
function rushPlans(extended){
 return fieldPlans.map((row,h)=>armIds(h,extended).map((g,i)=>{
  const a=row[i],partner=reactionPartner(h,g,extended),name=h===2&&extended?rushKata[g].name:a.name;
  let kit,traits;
  if(h===2&&extended){
   [kit,...traits]=sumoPlans[sumoArms.indexOf(g)]
  }else{
   const key=supportKey(h,g,true);
   traits=[...planTraits[key]];
   if(h===2){
    if(!traits.some(n=>n<3||n===8))traits[2]=0;
    kit=['lifeVest','ironShell','medallion'][i%3]
   }else if(extended){
    if(h===3||h===4)traits[2]=g%2?16:18;
    else if(key==='pace'||key==='blade'||key==='aim')kit=key==='pace'?'runner':'speed';
    else if(traits[0]===11)traits[2]=17
   }
  }
  return {g,h,partner,traits,style:i,name,extra:kit?items.findIndex(v=>v[0]===kit):a.extra}
 }))
}
const trialPlans=rushPlans(true),priorRushPlans=rushPlans(false);
function guidePlans(h){
 return trialUI()?trialPlans[h]:rushUI()?priorRushPlans[h]:modernUI()?fieldPlans[h]:loadoutPlans[h]
}
function elementLabel(s){
 const [name,color,icon]=schools[s];
 return '<span style="color:'+color+'">'+img(sigils[icon])+name+'</span>'
}
function reactionLabel(r){
 return '<div class="reactionTags">'+elementLabel(r.a)+'<i>+</i>'+elementLabel(r.b)+'</div>'
}
function reactionGuide(p,h){
 const counts=p?.forceKit.schools||[];
 const active=reactions.filter(r=>hasReaction(counts,r));
 const intro='<p>Попади по одной цели оружием двух стихий за 2 с. Порядок любой. У каждой связки свой откат 2 с.</p>';
 const rows=reactions.map((r,i)=>{
  const on=active.includes(r),progress=Number(counts[r.a]>0)+Number(counts[r.b]>0);
  return (i===2?'<h2>Поддержка холода</h2><p>Один удар холодом может запустить все четыре реакции сразу.</p>':'')+
   '<article class="panel linked reactionBox'+(on?' readyMix':'')+'" style="--accent:'+schools[r.a][1]+'">'+
   '<div class="row"><h3>'+r.name+'</h3>'+(p?'<b class="'+(on?'done':'')+'">'+(on?'✓ Готова':progress+' / 2')+'</b>':'')+'</div>'+
   reactionLabel(r)+'<p>'+tint(r.desc)+'</p></article>'
 }).join('');
 const gear=guidePairs(p||catalogueHero(h)).map(b=>pairPanel(h,b,p)).join('');
 return '<div class="row fieldTitle"><h2>Стихии оружия</h2>'+(p?'<b>'+active.length+' / 6</b>':'')+'</div>'+intro+rows+
  '<h2>Предметы</h2><p>Примеры сочетаний. Прибавку даёт сама характеристика, её можно получить и из других источников.</p>'+gear
}
function buildPage(p,h){
 const {rush}=fieldMode(),accent=schools[planSchool][1];
 const plans=guidePlans(h),quad=trialUI()&&h===2;
 const row=plans.filter(a=>kitSchool(h,a.g)===planSchool);
 if(quad)row.sort((a,b)=>sumoForm(a.g)-sumoForm(b.g));
 const cards=row.map(plan=>{
  const {g,partner,extra,traits,style}=plan,def=rackUI(h)[g];
  const active=cfg.plans[h]===style,mix=rush&&reactionBetween(planSchool,kitSchool(h,partner));
  const parts=[g,partner].map(i=>'<span class="part'+(p?.ws.some(w=>w.g===i)?' owned':'')+'">'+img(armArt(h,i))+'<span>'+rackUI(h)[i].name+'</span></span>');
  const seals=traits.map(id=>'<span class="part'+(p?.traits?.some(r=>r.id===id)?' owned':'')+'">'+img(skillSeals[id])+'<span>'+passiveNames[id][1]+'</span></span>');
  return '<article class="panel route'+(active?' routeOn':'')+'" style="--accent:'+accent+'">'+
   '<div class="routeTitle">'+img(armArt(h,g))+'<div><h2>'+(quad?forms[sumoForm(g)]+' · ':'')+def.name+'</h2><strong>'+tint(armPerk(h,g,rush))+'</strong></div></div>'+
   '<div class="parts">'+parts.join('<b>+</b>')+'</div>'+
   (mix?'<div class="planMix">'+reactionLabel(mix)+'<b>'+mix.name+'</b><p>'+tint(mix.desc)+'</p></div>':'')+
   '<p>'+tint(def.desc)+'</p>'+
   '<p>'+tint(rackUI(h)[partner].desc)+'</p>'+
   (rush?'<h3>Три пассивки</h3><div class="parts">'+seals.join('')+'</div>':'<p>Талант · '+talentUI({h,convoy:h===4})[plan.skill][0]+'</p>')+
   '<div class="lastPart"><span>Ищи в '+(rush?'сундуке':'магазине')+'</span>'+pairArt(h,extra,p)+'</div>'+
   btn('trackPlan',p?active?'Снять отметку':'Отмечать в наградах':active&&cfg.h===h&&cfg.g===g?'✓ Выбрано':'Начать с этим оружием',active?'on':'',style)+'</article>'
 }).join('');
 return (p?'':rosterButtons('planHero',h))+'<div class="row fieldTitle"><h2 style="color:'+heroes[h][4]+'">'+heroes[h][0]+'</h2><span>'+plans.length+' сборок</span></div>'+
  schoolTabs(planSchool,'planSchool')+(rush?
   '<div class="panel duetHelp">Попади по одной цели за 2 с. '+(planSchool===2?'Холод помогает каждой стихии. Четыре связки могут сработать одновременно.':'Жар сочетается с ядом, бездна с заражением. Холод поддерживает обе пары.')+'</div>':
   '<p>Два разных вида оружия школы «'+schools[planSchool][0]+'» дают +'+schoolDamage[planSchool]+' к урону стихии. Три дают +'+schoolDamage[planSchool]*2+'.</p>'+
   '<div class="panel duetHelp"><b style="color:'+accent+'">Парный удар</b> · '+pairTechniques[h][planSchool][0]+
   '<p>Возьми два разных вида оружия этой школы и порази обоими одну цель за 2 с. Откат приёма 2 с.</p></div>')+cards
}
cfg.plans=heroes.map((_,h)=>smallInt(cfg.plans?.[h],Math.max(loadoutPlans[h].length,trialPlans[h].length)-1)?cfg.plans[h]:-1);
cfg.records=difficulties.map((_,i)=>Number.isSafeInteger(cfg.records?.[i])?Math.max(0,cfg.records[i]):0);
function currentPlan(h){return guidePlans(h)?.[cfg.plans[h]]}
function planStart(h,a){
 if(a.target===undefined)return a.g;
 return a.g+10*Math.min(account.path[h][a.g],designDepth(a.target))
}
function planWeapon(p,g){
 const a=currentPlan(p.h);
 const id=p.armory?g:familyOf(g);
 if(!a||![a.g,a.partner].includes(id))return '';
 return '<small class="pairBonus">'+(a.partner===id?'Поддержка':'Основа')+' · '+a.name+'</small>'
}
function focusPlans(){
 const i=currentPlan(fieldHero)?.style??(game?.ps[me]?.style??account.using[fieldHero]);
 planSchool=trialUI()&&fieldHero===2&&i>=15?i-15:i>=0?planBranch(i):0
}
const enemyRoles=[
 ['Толпа','Обходит с флангов. Оставь себе просвет. Пробивай ряды насквозь или бей по площади.'],
 ['Бегун','С шестой волны ищи стрелки над головой. Этот бегун живучее обычного. Перед рывком он выбирает направление. Шагни поперёк жёлтой дорожки.'],
 ['Громила','Первые пять волн медленно сближается и бьёт при касании. С шестой готовит удар по кругу. Отойди после замаха.'],
 ['Стрелок','С шестой волны пускает снаряды. При гибели стрелка его атаки исчезают.']
];
const bossWays=[
 'Выставляет три костяных пика поперёк пути. Выйди из ряда до удара.',
 'Пускает снаряды по спирали. В центре леденцового обруча есть безопасное место.',
 'Опускает две кувалды и зовёт шестерых бегунов. Оставь атаку по площади до их появления.',
 'Бьёт крестом через центр метки. Уходи по диагонали сразу за обе линии.'
];
function fieldOpen(tab=0){
 fieldBack={page:screenName,y:el.scrollTop,stats:$('.buildStats')?.open};
 fieldHero=game?.ps[me].h??cfg.h;focusPlans();
 fieldWorld=game?.world??(cfg.mode===1&&['host','join'].includes(setupType)?0:cfg.world);
 fieldPage(tab)
}
function closeField(){
 if(game)syncUI(true);
 else if(fieldBack?.page==='book')book(bookTab,bookSelected);
 else setup(setupType);
 if(fieldBack?.stats&&$('.buildStats'))$('.buildStats').open=true;
 el.scrollTop=fieldBack?.y||0;fieldBack=null
}
function trackPlan(i){
 const h=fieldHero,plan=guidePlans(h)[i];
 if(!plan||game&&h!==game.ps[me].h)return;
 if(game&&cfg.plans[h]===i){
  cfg.plans[h]=-1;persist();return fieldPage(0)
 }
 cfg.plans[h]=i;
 if(!game){
  const g=planStart(h,plan);
  selectHero(h);currentArm(h,g);armPage=g<10?-1:schoolOf(h,g);
  if(plan.style!==undefined&&plan.style<15&&ownsStyle(account,h,plan.style)){
   account.using[h]=plan.style;writeProfile()
  }
  if(h===2&&i<15)cfg.styles[h]=i%3
 }
 persist();
 if(!game&&fieldBack?.page==='book'){fieldBack=null;setup('solo')}
 else closeField();
 toast('Сборка «'+plan.name+'» · подсказки включены')
}
function itemSignal(p,i){
 const plan=currentPlan(p.h);
 if(p.style>=0&&items[i][7]?.s===planBranch(p.style))return '<small class="pairBonus">Стиль · '+styleNames[p.h][p.style]+'</small>';
 if(plan&&(plan.extra===i||!p.armory&&bonds[plan.pair].ids.includes(i))&&!p.it[items[i][0]])
  return '<small class="pairBonus">Для сборки «'+plan.name+'»</small>';
 return ''
}
function pairArt(h,i,p){
 const row=gearList(h)[i],owned=p&&p.it[row[0]];
 return '<span class="part '+tierCss(row[5])+(owned?' owned':'')+'">'+img(gearIcon(h,i))+'<span>'+(owned?'✓ ':'')+row[1]+'</span></span>'
}
function pairPanel(h,b,p){
 const count=p?bondCount(p,b):0;
 return '<div class="panel linked" style="--accent:'+powerColors[b.color]+'"><div class="row"><h3>'+b.name+'</h3>'+
  (p?'<b class="'+(count===2?'done':'')+'">'+(count===2?'Активна':count+' / 2')+'</b>':'')+'</div>'+
  '<div class="parts">'+pairArt(h,b.ids[0],p)+'<b>+</b>'+pairArt(h,b.ids[1],p)+'</div><p>'+effectText(p||fieldMode(),b.desc)+'</p></div>'
}
function planPage(p){
 if(modernUI())return buildPage(p,fieldHero);
 const picks=p?'':rosterButtons('planHero',fieldHero);
 const h=fieldHero,hero=heroes[h];
 const dock=h===3,rack=rackUI(h);
 const guide=loadoutPlans[h].map((a,i)=>({a,i})).filter(({a})=>!dock||planBranch(a.style)===planSchool)
 .sort((u,v)=>(u.a.style||0)-(v.a.style||0)).map(({a,i})=>{
  const start=p?a.g:planStart(h,a);
  const pair=bonds[a.pair],gun=rack[start],track=cfg.plans[h]===i;
  const locked=dock&&!ownsStyle(account,h,a.style);
  const detail=dock?'<div class="dockPlan"><b style="color:'+schools[planSchool][1]+'">'+styleNames[h][a.style]+
   ((p?p.style:account.using[h])===a.style?' ✓':locked?' · в развитии':'')+'</b><p>'+styleTriggers[h][a.style%3]+'</p>'+
   (start!==a.target?'<p>Цель ветки · '+rack[a.target].name+'</p>':'')+
   '<div>'+img(armArt(h,a.partner))+'<span>'+rack[a.partner].name+'</span><b style="color:'+mutations[a.mutation][3]+'">'+mutations[a.mutation][1]+'</b></div>'+
   '<p>IV · '+engineerFinal[a.skill][0]+'</p></div>':'';
  const parts=pair.ids.map(k=>pairArt(h,k,p)).join('<b>+</b>');
  return '<article class="panel route'+(track?' routeOn':'')+'" style="--accent:'+(dock?schools[planSchool][1]:hero[4])+'">'+
   '<div class="routeTitle">'+img(armArt(h,start))+'<div><h2>'+a.name+'</h2><strong>'+gun.name+' · талант «'+talentUI({h,convoy:h===4&&convoyUI()})[a.skill][0]+'»</strong></div></div>'+
   detail+'<div class="parts">'+parts+'</div>'+
   '<p><b>'+tone(pair.color,pair.name)+'</b> · '+effectText(p||fieldMode(),pair.desc)+'</p>'+
   '<p>'+tint(a.tip)+'</p><div class="lastPart"><span>Дальше</span>'+pairArt(h,a.extra,p)+'</div>'+
   btn('trackPlan',p?(track?'✓ Снять отметку':p.rush?'Отмечать при выборе':'Отмечать в магазине'):(track&&cfg.h===h&&cfg.g===start&&(!dock||locked||account.using[h]===a.style)?'✓ Выбрано':'Выбрать оружие и сборку'),track?'on':'',i)+'</article>'
 }).join('');
 const track=p?'<div class="panel route"><b>'+(p.style>=0?'Стиль · '+styleNames[h][p.style]:'Без постоянного стиля')+'</b>'+
  (p.style>=0?'<p>'+styleTrigger(h,p.style%3)+'</p><div class="styleItems">'+coachItems(h,p.style)+'</div>':'<p>Выбери стиль в разделе «Развитие» перед следующим забегом.</p>')+'</div>':btn('trackSchool','15 стилей для героя · Развитие ›','fieldLink');
 return picks+track+'<div class="row fieldTitle"><h2 style="color:'+hero[4]+'">'+hero[0]+'</h2><span>'+(dock?'15 сборок':hero[1])+'</span></div>'+
  (dock?schoolTabs(planSchool,'planSchool')+'<p>'+(p?'Отметка подскажет, какое оружие, предметы и мутацию взять. Стиль можно сменить перед забегом.':'Выбор экипирует доступное устройство и открытый стиль. Закрытый стиль можно освоить в развитии, пока сохранится текущий.')+'</p>'+guide:
  '<p>'+(p?'Отметь сборку, чтобы видеть подсказки при выборе усилений.':'Выбери сборку. Прокачай указанный талант и следи за отмеченными вещами.')+'</p>'+guide)
}
function fieldMode(){
 const mode=game?.mode??cfg.mode,solo=game?game.trio:!['host','join'].includes(setupType);
 return {rush:solo&&mode===0,siege:solo&&mode===1,endless:mode===2}
}
function stageRate(i){
 const {rush,endless}=fieldMode(),rate=sparkRate(i);
 if(rush&&i===3&&(!game||rushEconomy(game.ps[me].book)))return '3 за минуту';
 return rush?rate.replace('волну','минуту'):endless?rate.replace('волну','портал').replace('каждую','каждый').replace('4-ю','4-й').replace('2-ю','2-й'):rate
}
function enemyPage(){
 const tabs='<div class="grid grounds">'+worlds.map((w,i)=>btn('fieldWorld',w[0],i===fieldWorld?'on':'',i)).join('')+'</div>';
 const row=(icon,name,desc,color)=>'<div class="legendLine">'+img(icon)+'<div><b style="color:'+color+'">'+name+'</b><p>'+desc+'</p></div></div>';
 const w=fieldWorld,all=enemyRoles.map(([name,desc],i)=>row(foes[w][i],name,desc,i===1?gold:ivory)).join('');
 const {rush,siege,endless}=fieldMode();
 const fieldGuide='<div class="panel bookEnemies"><h3>На арене</h3>'+(rush?
  (modernUI()?row(Garage.chest[0],'Сундук каждые 10 с','Забирай награды вместе или открой их раньше кнопкой на арене. Выбери одну вещь или пассивку. На каждый сундук есть три бесплатных перекрутки.',gold)+
  row(skillSeals[0],'Мини-босс несёт пассивку','В 00:35 на поле выходит первый вожак. Следующий приходит через 55 с, если предыдущий побеждён. Если заняты все три места, одно улучшение будет как минимум фиолетовым.','#e5acff')+
  row(arches[0][0],'Разлом','Первый разлом в 00:50. Войди внутрь. Внешний бой и часы замрут, а стражи подстроятся под твою сборку. В награду выбери жёлтый или красный трофей. Если последний страж не получает урон 20 с, можно уйти без трофея. Следующий разлом через 65 с.',tiers[3]):
  row(Garage.chest[0],'Сундук каждые 10 с','Подойди, чтобы забрать усиленный предмет.',gold))+
  (trialUI()?row(foes[w][4],'Щитоносцы и стрелки','На высоких сложностях щитоносцы идут парой наперерез. Меняй направление. Стрелку нужно попасть в кадр и подойти на дистанцию атаки. Убей его, чтобы погасить снаряды.',ivory):'')+
  row(crest,'Натиск с 05:00',game&&!rushEconomy(game.ps[me].book)?'Для этого сохранения действует прежнее удвоение Искр каждые 10 с с 05:00.':'Натиск даёт +2 Искры за выход и ещё +2 каждые 10 с, всего до +12. Множитель повышает очки рекорда. С 05:10 скорость, здоровье и сила врагов удваиваются каждые 10 с.','#ff8794'):
  landmarks.map((a,k)=>row(stationArt[k],a.name,'Останься в круге '+seconds(a.time)+' · '+a.reward,a.color)).join('')+
  (endless?row(hoardCrown,'Хранитель сундука','Каждую пятую волну ищи золотую корону. Подойди и победи хранителя. Сундук даёт редкую вещь, 25 монет и 2 мутагена.','#ffd068')+
  row(arches[0][0],'Портал','Каждую третью волну на поиск даётся 32 с. Следуй за стрелкой. При встрече со стражем таймер остановится. Победи его, чтобы открыть магазин.','#dbaaff'):''))+'</div>';
 return tabs+fieldGuide+'<div class="panel bookEnemies">'+
  row(batterySight,'Наводчик',(rush?'Появляется после 02:30. ':'Появляется с 6-й волны. ')+'Уйди с сиреневой линии или убей стрелка. Его прицел, снаряды и огонь исчезнут.','#dfadff')+
  (rush||siege?row(crest,'Элита',rush?'Усиленные противники появляются с 02:30.':'Усиленные противники появляются с шестой волны.',gold):
  row(gearIcon(0,26),'Элитный миномётчик',(endless?'Элита приходит с 5-й волны. ':'')+'С 11-й волны следи за прицелом. После взрыва красный круг горит 3,64 с. Внутри нельзя лечиться. На «Прогулке» вместо огня узкий голубой луч. Он бьёт 5,4 с и не мешает лечению.','#ffab73')+
  row(gearIcon(0,items.findIndex(it=>it[0]==='ember')),'Перегрев','После 1,7 с в огне или под лучом попадания усиливаются. Уклонение от них не сработает, защита поможет вполовину. Шаг в сторону сразу сбрасывает перегрев.','#ff756a')+
  row(powderKeg,'Огонь на опережение','Фиолетовая полоса отрезает путь. Сверни или задержись между полосой и кругом, пока не упал снаряд.','#d7abff'))+
  row(crest,'Вожак','Крупная корона и полоска здоровья. Он быстрее и сильнее.'+(siege?'':' За победу даёт 5 опыта и 6 монет.'),'#ffc557')+
  all+species.slice(1).map(([title,kind,band,hp,speed,tone,tip],i)=>row(wildSheets[w][i+1][0],title,tip,tone)).join('')+
  '<h3>Особенности элиты</h3>'+traits.slice(1).map(([title,tone,tip])=>row(crest,title,tip,tone)).join('')+
  (rush?'':row(titanSheets[w][0][1],worlds[w][2]+' · '+bossCueNames[w],bossWays[w]+' При половине здоровья ускоряется.'+(endless?' Страж выходит при приближении к порталу.':' Босс приходит на каждой пятой волне.'),worlds[w][3]))+'</div>'+(endless||rush?'':
  '<h2>Волны</h2><p>Первые 5 волн враги атакуют вблизи. Первым стреляет босс на 5-й волне. С 6-й действует обычный цикл.</p><div class="panel rotation">'+formations.map(([title,desc],i)=>{
   const n=Array.from({length:10},(_,k)=>k+1).filter(k=>formationFor(siege?k:k+10)===i).join(' / ');
   return '<div><b>'+title+' · '+n+'</b><p>'+desc+'</p></div>'
  }).join('')+'<p>'+(siege?'После десятой волны в магазине можно завершить осаду. ':'Цикл повторяется каждые 10 волн. ')+'В движении оружие и установки ищут ближайшего врага в секторе 120° по ходу бега. Если впереди пусто или ты стоишь, они целятся в ближайшего вокруг.</p></div>')
}
function riskPage(p){
 const {rush,siege,endless}=fieldMode();
 const unit=rush?'минуту':endless?'портал':'волну',length=rush?5:siege?10:20;
 const value=game?.difficulty??cfg.difficulty,pc=n=>Math.round(n*100)+'%';
 const details=[
  'Дольше видно прицел. Враги медленнее, а их удары слабее.',
  'Стартовый баланс. Есть время среагировать на прицел и сменить позицию.',
  'Громилы крепче, а вожаки появляются чаще.',
  trialUI()?'Щитоносцы перехватывают героя. Выйди из круга за 0,92 с до удара щитом. Круг за тобой не движется.':'Враги быстрее и опаснее с первой волны. Самое короткое предупреждение.'
 ];
 return '<p>Показатели врагов по сравнению с «Охотой». Выбор действует до конца забега. Вдвоём сложность задаёт хозяин комнаты.</p>'+
  difficulties.map((v,i)=>'<div class="panel tierRow" style="--accent:'+v.color+'"><div class="row"><h3>'+v.name+(i===value?'  ✓':'')+'</h3><strong>'+(v.bonus?'+'+v.bonus+' монет за '+unit:'')+'</strong></div>'+
   '<div class="statsRow"><span>Здоровье<b>'+pc(v.hp)+'</b></span><span>Урон<b>'+pc(v.hit)+'</b></span><span>Частота<b>'+pc(v.rate)+'</b></span><span>Прицел<b>'+seconds(v.warning)+'</b></span></div>'+
   '<p>'+details[i]+'</p><p class="rewardHint">Искры · '+stageRate(i)+' · '+(waveSparks(length,i)+(rush&&i===3&&(!game||rushEconomy(game.ps[me].book))?length:0))+' за '+length+(rush?' минут до натиска':endless?' порталов':' волн')+'</p>'+(cfg.records[i]?'<small>Рекорд · '+cfg.records[i]+' этапов'+'</small>':'')+
   (!p&&setupType!=='join'&&i!==value?btn('setRisk','Выбрать','',i):'')+'</div>').join('')+
  '<div class="panel"><h3>Что растёт с героем</h3><p>В каждой волне натиск усиливается к концу. Новые враги получают больше здоровья, урона и скорости с уровнем героя. Вдвоём учитывается средний уровень. В одиночной игре Левиафана дополнительный прирост плавно зависит от уровня инженера. Враги на поле не лечатся при твоём повышении.</p><h3>Бесконечный режим</h3><p>Угроза растёт со временем и от числа пройденных порталов. Страж открывает проход к магазину. У тебя есть отдельное сохранение. Очки за порталы начисляются по тем же правилам, что за волны.</p><h3>Разгон</h3>'+(trialUI()?'<p>Новым врагам добавляют здоровье время боя, уровень, мощь оружия и развитие героя. Уже раненые враги сохраняют текущее здоровье. Бонусы от вещей указаны целиком.</p>':'')+'<p>Выбери до шести оружий за уровни. Три пассивки можно развивать дальше в сундуках. В новых забегах за натиск можно получить до 12 дополнительных Искр.</p><h3>Осада</h3><p>По одному усилению после каждой из десяти минутных волн. На волнах 4–9 в новых забегах можно купить одну мутацию за визит. В конце волны у тебя есть три секунды на сбор по полной цене. Затем остатки летят к тебе. За оставшиеся монеты ты получишь 30% с сохранением дробной части. Оставленная вещь даёт 0,3 предмета своей редкости. Накопи единицу для получения целого предмета.</p></div>'
}
function fieldPage(tab){
 fieldTab=tab;
 const tabs='<div class="bar fieldTabs">'+['Сборки','Связки','Враги','Сложность'].map((v,i)=>btn('fieldTab',v,i===tab?'on':'',i)).join('')+'</div>';
 const p=game?.ps[me];
 const body=tab===0?planPage(p):tab===1?rushUI()?reactionGuide(p,fieldHero):'<p>Собери оба предмета у одного героя. Бонус действует, пока у тебя есть пара. Копии усиливают сами вещи.</p>'+
   [...bonds].sort((a,b)=>p?bondCount(p,b)-bondCount(p,a):0).map(b=>pairPanel(fieldHero,b,p)).join(''):
   tab===2?enemyPage():riskPage(p);
 show('tactics',top('Тактика','fieldDone')+tabs+body+'<div class="bottom">'+btn('fieldDone','Назад','gold cta')+'</div>','field')
}
function pickDanger(){
 const choice=difficulties.map((v,i)=>'<button class="'+(cfg.difficulty===i?'chosenRisk':'')+'" data-go="difficulty" data-n="'+i+'" aria-pressed="'+(cfg.difficulty===i)+'" style="--risk:'+v.color+'">'+v.name+'</button>').join('');
 return '<div class="row riskLabel">'+btn('fieldOpen','Сложность ›','learnClass',3)+btn('fieldOpen',img(itemSprites[8])+' Сборки и враги ›','learnClass',0)+'</div><div class="bar riskPick">'+choice+'</div><div class="yieldLine">'+sparkArt()+' Искры · '+stageRate(cfg.difficulty)+'</div>'
}
function shopForecast(p){
 if(game.siege&&game.wave>=game.max)return '<p class="center">Все десять волн пройдены. Можно завершить осаду.</p>';
 if(game.mode===2){
  const w=worlds[mod(game.start+Math.floor(game.wave/10),worlds.length)];
  return btn('fieldOpen',img(arches[2][0])+'<div><b style="color:#8bffe0">'+w[0]+' · Угроза '+Math.max(game.wave+1,game.d)+'</b><p>Бой продолжится с того же места. Следующий портал через '+(huntClock(game)?waitClock(game.t,game.route.next):game.route?gateRest+' с':'1:04')+'.</p></div><span>›</span>','forecast',2)
 }
 const next=game.wave+1,style=formationFor(next),info=formations[style];
 const d=difficulties[game.difficulty],plan=currentPlan(p.h);
 const world=game.mode===0?game.world:mod(game.start+Math.floor(game.wave/10),worlds.length);
 const depth=endlessDepth(game.mode,next);
 const tip=next===5?'Первый босс стреляет. Его снаряды исчезнут при победе':
  next===rangedWave?'Появятся стрелки. Устрани их, чтобы погасить снаряды':
  next===crownStart(game)?'С этого момента могут появляться элитные враги с короной':
  next===eliteWave&&next>crownStart(game)?(game.difficulty?'Элитный миномётчик оставляет огонь. Выйди за красный круг':'Сойди с голубой линии луча элиты'):
  depth>0&&style===4?'Голубой щит защищает половину здоровья босса первые 3 с':
  depth>0&&style===0&&next%10===1?'Бесконечный режим · урон +'+Math.round(depth*10)+'%, темп атак +'+Math.round(depth*12)+'%':info[1];
 const icon=style===2?batterySight:foes[world][[0,1,3,2,4][style]];
 return btn('fieldOpen',img(icon)+'<div><b style="color:'+d.color+'">'+d.name+' · '+next+' · '+(style===4?worlds[world][2]:info[0])+'</b><p>'+tip+'</p></div><span>›</span>','forecast',2)+
  (plan?'<p class="tracking">Сборка «'+plan.name+'» · '+(p.armory?[plan.g,plan.partner].filter(g=>p.ws.some(o=>o.g===g)).length:bondCount(p,bonds[plan.pair]))+' / 2</p>':'')
}
function bondSummary(p){
 const names=rushKit(p)?reactions.filter(r=>hasReaction(p.forceKit.schools,r)).map(r=>tone(schools[r.a][2],r.name)):
  bonds.filter(b=>linked(p,b.key)).map(b=>tone(b.color,b.name));
 if(rushKit(p))for(const b of guidePairs(p))if(bondCount(p,b)===2)names.push(tone(b.color,b.name));
 return btn('fieldOpen',names.length?'Связки · '+names.length+' ›':'Сборки и связки ›','kitOpen',names.length?1:0)+
  (names.length?'<p class="pairNames">'+names.join(' · ')+'</p>':'')
}
