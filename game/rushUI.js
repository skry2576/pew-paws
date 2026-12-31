// Diamond seals visually separate passive skills from square loot icons.
const sealPalette=['#fd586e','#ffac4e','#69ffbb','#e54869','#ff627e','#dc4d9b','#98edfc','#b189ff','#ffba6d','#ac83fd','#9de75f','#e9a8fa','#ffbd55','#72e8ff','#ffdc70','#59ecff','#ffd74a','#89fc84','#c298ff','#ffa458','#ff945f'];
const skillSeals=passiveNames.map(([key,,,icon],i)=>{
 const color=sealPalette[i],out=pixels(44,44,(R,E,L,P,S)=>{
  P('#21112c',22,0,43,22,22,43,0,22);P(color,22,2,41,22,22,41,2,22);
  P('#422255',22,5,38,22,22,38,5,22);P('#271334',22,10,34,22,22,34,10,22);
  S('#fff5cd',6,19,22,3,27,8);
  R(19,2,7,5,'#4b2240');R(20,2,5,4,color);R(21,2,2,2,'#fff9ee');
  for(const x of [3,41]){R(x-2,20,4,5,'#401c34');R(x-1,20,2,3,'#ffca63')}
  P('#261337',15,35,22,33,29,35,22,43);P(color,17,36,22,35,27,36,22,41);R(21,36,2,3,'#fffaaf')
 });
 const c=out.getContext('2d');c.imageSmoothingEnabled=false;
 pic(c,itemSprites[items.findIndex(a=>a[0]===icon)],22,21,1.22);
 return out
});

function sealDesc(p,id){
 if(trialRush(p)&&id===0)return 'Сразу даёт запас HP. Он растёт каждые 20 убийств вплоть до '+titanMax(p)+'.';
 if(id===11)return 'Первая белая копия даёт +2% урона за каждую основную пару и +1% за каждую связку холода. Предел +12%.';
 if(id===7)return 'При уклонении бьёт по кругу. За каждый процент уклонения первая белая копия даёт 1 урон, максимум 12.';
 if(id===13)return 'Только на бегу. Первая белая копия даёт +1% урона за каждые 4 ед./с сверх базовой скорости. Предел +12%.';
 return passiveNames[id][2]
}
function buildLine(p,id){
 const key=passiveNames[id][0],t=traitLevel(p,key),v=traitPower(p,key,t);
 const num=n=>numText(Math.round(n*10)/10);
 switch(key){
 case 'titan':return 'Сейчас +'+giantLife(p)+' HP · максимум '+maxhp(p);
 case 'mass':return maxhp(p)+' HP → +'+num(v)+'% урона';
 case 'sap':return maxhp(p)+' HP → +'+num(traitRegen(p))+' HP/с';
 case 'fang':return 'Вампиризм '+num(t*100*fangRate(p))+'% · до '+num(traitLeechLimit(p))+' HP/с';
 case 'blood':return '+'+num(v)+'% урона · до +'+num(bloodLimit(p)*t)+'%';
 case 'scar':return 'Сейчас +'+num(v)+'% урона · до +'+num(t*100*scarRate(p))+'% вампиризма';
 case 'wind':return num(dodgePct(p))+'% уклонения → +'+num(dodgePct(p)*windRate(p))+'% темпа';
 case 'counter':return num(dodgePct(p))+'% уклонения → '+dodgeBurst(p)+' урона при уклонении';
 case 'plating':return num(shieldPct(p))+'% брони → +'+num(v)+'% урона';
 case 'choir':return 'Стихий '+p.forceKit.elements+' → +'+num(choirRate(p)*t*p.forceKit.elements)+'% урона стихий';
 case 'pest':return '+'+num(marksPower(p)*t)+'% урона за эффект';
 case 'twins':return 'Связок '+p.forceKit.pairs+' → +'+num(v)+'% урона';
 case 'sight':return num(critPct(p))+'% критов · сила ×'+num(critScale(p,p.h===0));
 case 'stride':return 'Сверх базы '+num(speedSurplus(p))+' ед./с → +'+num(strideDamage(p,t))+'% на бегу';
 case 'rally':return 'Откат '+num(cool(p))+' с · +'+num(t*rhythmBonus(p))+'% темпа на 4 с';
 case 'space':{
  const w=p.ws[0],reach=p.h===2?meleeRange(p,{...w,bloom:6}):0;
  return 'Радиус +'+num((skillSize(p)-1)*100)+'%'+(reach?' · '+armDef(p,w.g).name+' до '+Math.round(reach):'')
 }
 case 'rhythm':return 'Темп +'+num(skillTempo(p))+'% · откат умения '+num(cool(p))+' с';
 case 'endure':return 'Длительность +'+num(linger(p))+' с';
 case 'echoCast':return 'Каждое 6-е попадание · повтор '+num(echoHit(p)*100)+'%';
 case 'harvest':return 'Радиус сбора '+Math.round(lootRadius(p))+' · +'+Math.round(5*t)+' HP за 100 монет';
 case 'riposte':return 'Ответ на '+ripostePower(p)+' урона · радиус '+Math.round(areaAt(p,140));
 default:return ''
 }
}
// Preview the effects that actually change at the next HP threshold.
function lifeLinks(p,q){
 if(maxhp(q)===maxhp(p))return '';
 const changes=[];
 const delta=(n,label)=>{if(n>=.005)changes.push('+'+numText(n)+label)};
 delta(traitPower(q,'mass')-traitPower(p,'mass'),'% урона');
 delta(traitRegen(q)-traitRegen(p),' HP/с');
 delta(flatGuard(q)-flatGuard(p),' защиты');
 if(p.it.bullRing)delta(Math.min(4,Math.floor(maxhp(q)/100))-Math.min(4,Math.floor(maxhp(p)/100)),' от перстня');
 if(attr(p,'healing')||p.it.medallion)delta(recovery(q)-recovery(p)-traitRegen(q)+traitRegen(p),' HP/с от снаряжения');
 return changes.length?'<strong class="lifeLinks">↳ '+tint(changes.join(' · '))+'</strong>':''
}
function nextTrait(p,id,tier){
 const traits=p.traits.map(t=>({...t})),held=traits.find(t=>t.id===id);
 if(held)held.points+=traitUnits[tier];else traits.push({id,points:traitUnits[tier]});
 const q={...p,traits};rebuildGear(q);return tint(buildLine(q,id))+lifeLinks(p,q)
}
function sealSlots(p,detail=false){
 if(!rushKit(p))return '';
 let row='<div class="traitSlots'+(detail?' traitDetail':'')+'">';
 for(let i=0;i<3;i++){
  const r=p.traits[i];
  if(!r)row+='<div class="vacantTrait">◇ <span>Свободно</span></div>';
  else{
   const name=passiveNames[r.id][1],desc=sealDesc(p,r.id);
   row+='<div class="'+tierCss(r.tier)+'">'+img(skillSeals[r.id])+'<div><b>'+name+' · '+r.rank+'</b>'+
    (detail?'<p>'+desc+'</p><strong>'+tint(buildLine(p,r.id))+'</strong>':'')+'</div></div>'
  }
 }
 return row+'</div>'
}
function passiveShelf(p){
 if(!rushKit(p))return talentsPanel(p);
 return (trialRush(p)?flowSettings(p):'')+'<div class="label">Пассивки · '+p.traits.length+' / 3</div>'+sealSlots(p,true)
}
function wheelArt(p,v){
 return v.trait!==undefined?skillSeals[v.trait]:gearIcon(p.h,v.item)
}
function rewardCard(p,v,j){
 const {tier,trait,item}=v,old=p.traits.find(t=>t.id===trait);
 const plan=currentPlan(p.h),star=plan&&(trait!==undefined?plan.traits?.includes(trait):plan.extra===item);
 let title,desc,kind;
 if(trait!==undefined){
  title=passiveNames[trait][1];kind=old?'Пассивка '+old.rank+' → '+(old.rank+1):'Пассивка';
  desc=sealDesc(p,trait)+'<strong class="kitBoost">'+nextTrait(p,trait,tier)+'</strong>'
 }else{
  const key=items[item][0],q={...p,it:{...p.it,[key]:p.it[key]+1}};
  rebuildGear(q);
  title=gearList(p.h)[item][1];desc=itemText(p,item)+lifeLinks(p,q);kind=fieldItem(item)?'Отряд':'Предмет';
  if(key==='speed')desc=tint('+'+Math.round(moveSpeed(q)-moveSpeed(p))+' ед./с к скорости бега.');
  if(key==='speed'||key==='runner'){
   const info=[Math.round(moveSpeed(q))+' ед./с'];
   if(q.it.runner)info.push('Колесо +'+wheelDamage(q)+' к урону на бегу');
   if(traitLevel(q,'stride'))info.push('С разбега +'+numText(strideDamage(q))+'%');
   desc+='<strong class="lifeLinks">'+info.join(' · ')+'</strong>'
  }
 }
 return btn('takeReward','<span class="drumIcon">'+img(wheelArt(p,v))+'<i>'+(j+1)+'</i></span><div><small>'+(star?'★ Сборка · ':'')+kind+' · '+rarityOf(tier)+'</small><b>'+title+'</b><p>'+desc+'</p></div><span class="prizeCheck">›</span>','item drumChoice '+tierCss(tier),j)
}
function showDrums(p){
 const roll=game.reel,{options,free,source}=roll;
 const name=source==='rift'?'Сундук разлома':source==='captain'?'Трофей мини-босса':'Сундук №'+game.opened;
 const note=source==='rift'?'Только жёлтая и красная редкость':source==='captain'?'Только пассивные навыки':'Предметы и пассивные навыки';
 const seals=traitPool(p),loot=game.pool(p).filter(i=>source!=='rift'||items[i][5]>=3);
 const dom=options.map((v,j)=>{
  let lane='';
  for(let n=0;n<=8;n++){
   const frame=n===8?wheelArt(p,v):source==='captain'||!loot.length||n%2?
    skillSeals[seals[(j*7+n+game.opened+free)%seals.length]]:gearIcon(p.h,loot[(roll.id+j*29+n*17+free*3)%loot.length]);
   lane+='<span>'+img(frame)+'</span>'
  }
  return '<span class="drum '+tierCss(v.tier)+'" style="--drum:'+j+'"><span class="drumLane">'+lane+'</span><i>'+(j+1)+'</i></span>'
 }).join('');
 const html='<article class="modal prizeBox tripleBox">'+flowProgress(p)+'<div class="rollHead">'+img(Garage.chest[source==='rift'?4:source==='captain'?2:0])+
  '<div><h2>'+name+'</h2><small>'+note+'</small></div></div>'+
  btn('skipRoll',dom,'tripleWindow')+'<div class="rollInvite">Выбери одну награду</div>'+
  '<div class="rewardStack">'+options.map((v,j)=>rewardCard(p,v,j)).join('')+'</div>'+
  '<div class="row passiveHint">Пассивки · '+p.traits.length+' / 3<span>'+(p.traits.length===3?'Усиливаются выбранные':'')+'</span></div>'+sealSlots(p)+
  btn('spin',free?'Перекрутить бесплатно · '+free+'/3':'Перекрутки закончились','spinFree',0,!free)+flowFooter(p)+'</article>';
 show('reel',html,'overlay reel');
 const box=el.querySelector('.tripleBox');
 const reveal=()=>{
  if(!box.isConnected||box.classList.contains('revealed'))return;
  box.classList.add('revealed');if(!document.hidden)sound('treasure')
 };
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||flowSkipAnimation(p,roll))reveal();
 else{box.querySelector('.drum:last-child .drumLane').addEventListener('animationend',reveal,{once:true});setTimeout(reveal,1200)}
}
function kitLink(h,g,p){
 if(kitSlot(h,g)<0)return '';
 const s=kitSchool(h,g),rush=p?rushKit(p):rushUI(),support=supportKey(h,g,rush);
 const intro=p&&support==='guard'?' · сейчас '+Math.floor(maxhp(p)/90):p&&support==='burden'?' · сейчас '+Math.floor(maxhp(p)/180)+' HP/с':'';
 if(rush){
  const counts=p?.forceKit?.schools||[],selected=counts[s]>0,owned=p?.ws.some(w=>w.g===g);
  const rows=reactionsBySchool[s].map(r=>{
   const other=oppositeSchool(r,s),ready=counts[other]>0;
   const sign=ready?selected?'✓ ':'+ ':'';
   return '<span style="color:'+schools[other][1]+'">'+sign+schools[other][0]+(ready?' · '+r.name:'')+'</span>'
  });
  const hint=selected&&!owned?' · повтор стихии':'';
  return '<span class="perkLine">'+tint(armPerk(h,g,true)+intro)+'</span><span class="comboLine">'+
   '<b style="color:'+schools[s][1]+'">'+schools[s][0]+'</b> × '+rows.join(' / ')+hint+'</span>'
 }
 const partner=p?.ws.find(w=>w.g!==g&&kitSchool(h,w.g)===s)?.g;
 const same=partner??siblingId(h,g);
 const note=partner!==undefined?' · '+pairTechniques[h][s][0]:'';
 return '<span class="perkLine">'+tint(armPerk(h,g)+intro)+'</span><span class="comboLine" style="color:'+schools[s][1]+'">'+
  (partner!==undefined?'✓ ':'')+'Связка · '+rackUI(h)[same].name+' · +'+schoolDamage[s]+' к урону стихии'+note+'</span>'
}
function fieldLevel(p){
 const h=p.h,open=p.choices.filter(g=>g>=0&&!p.ws.some(w=>w.g===g));
 const tracked=g=>planWeapon(p,g)?'★ ':'';
 const current=p.ws.map(w=>{
  const d=armDef(p,w.g),ready=p.choices.includes(w.g),later=ready?{...w,r:w.r+1}:w;
  const next=ready?rankLabel(w.r)+' → '+rankLabel(w.r+1):'Макс.';
  const extra=trialSumo(p)&&isAura(w.g)?' · радиус '+Math.round(meleeRange(p,{...w,bloom:6}))+' → '+Math.round(meleeRange(p,{...later,bloom:6})):'';
  const detail=ready?'Урон '+numText(attackPower(p,w,false))+' → '+numText(attackPower(p,later,false))+extra:'Максимум';
  return btn('forge',img(armArt(h,w.g))+'<span>'+tracked(w.g)+d.name+'</span><strong>'+next+'</strong><small>'+detail+'</small>','forgeHeld '+tierCss(later.r),w.g,!ready)
 }).join('');
 const cards=open.map(g=>{
  const d=armDef(p,g);
  return btn('forge',thumb(armArt(h,g),0)+'<div><b>'+(typeof Daily!=='undefined'?Daily.label(game,g):'')+tracked(g)+d.name+'</b><p>'+tint(d.desc)+'</p>'+kitLink(h,g,p)+'</div><span class="prizeCheck">+</span>','item forgeNew '+tierCss(0),g)
 }).join('');
 const all=p.choices[0]===-1;
 const markup='<article class="modal forgePanel">'+flowProgress(p)+'<h1>Уровень '+(p.lv-p.spare+1)+'</h1><div class="row"><b>Оружие · '+p.ws.length+' / 6</b><span>'+pointText(p.spare)+'</span></div>'+
  '<div class="forgeHeldRow">'+current+'</div>'+
  (all?btn('forge','Закалить весь арсенал · +2 к урону','gold cta',-1):'')+
  (open.length?'<div class="label">Усиль оружие сверху или выбери новое</div>'+cards+
   btn('reroll','Другой выбор '+money(respecPrice(p)),'',0,p.coins<respecPrice(p)):'')+
  sealSlots(p)+flowFooter(p)+'</article>';
 show('upgrade',markup,'overlay level')
}
