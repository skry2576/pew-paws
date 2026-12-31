// An open visit is stored as the usual upgrade/reel screen plus its queue.
// Older saves have none of the optional fields and remain directly usable.
function validRushFlow(p,s){
 if(s.flowAt!=null&&(!Number.isFinite(s.flowAt)||s.flowAt<0||s.flowAt>s.t))return false;
 if(s.flowTotal!=null&&!smallInt(s.flowTotal,Number.MAX_SAFE_INTEGER))return false;
 if(s.flowStops!=null&&!smallInt(s.flowStops,Number.MAX_SAFE_INTEGER))return false;
 if(s.autoPicks!=null){
  const valid=k=>{
   if(typeof k!=='string'||!/^[api]\d{1,5}$/.test(k))return false;
   const n=+k.slice(1);
   return k[0]==='i'?validGift(n):k[0]==='a'?armIds(p.h,true).includes(n):smallInt(n,sealCount(p)-1)
  };
  if(!Array.isArray(s.autoPicks)||s.autoPicks.length>items.length+9||
     new Set(s.autoPicks).size!==s.autoPicks.length||!s.autoPicks.every(valid))return false
 }
 if(s.lootQueue==null)return true;
 return trialRush(p)&&Array.isArray(s.lootQueue)&&s.lootQueue.every(r=>
  r&&smallInt(r.id,Number.MAX_SAFE_INTEGER)&&['field','captain','rift'].includes(r.source)&&
  r.free===3&&Array.isArray(r.options)&&r.options.length===3&&r.options.every(v=>
   v&&smallInt(v.tier,4)&&(r.source!=='rift'||v.tier>=3)&&
   (v.item!=null?v.trait==null&&r.source!=='captain'&&validGift(v.item)&&items[v.item][5]===v.tier:
    smallInt(v.trait,sealCount(p)-1))))
}
function rushFlowHud(p){
 let el=$('#flowOpen');
 const on=trialRush(p)&&game.phase==='play'&&!game.rift;
 const count=on?game.flowCount(p):0;
 if(on&&game.flowNotice){
  const key=game.flowNotice,id=+key.slice(1);
  const title=key[0]==='a'?armDef(p,id)?.name:key[0]==='p'?passiveNames[id]?.[1]:gearList(p.h)[id]?.[1];
  if(title)toast('Автовыбор · '+title);
  delete game.flowNotice
 }
 if(!count){
  if(el)el.hidden=true;
  return
 }
 if(!el){
  el=document.createElement('button');el.id=el.dataset.go='flowOpen';
  $('#fieldMail').prepend(el)
 }
 el.hidden=false;
 const seconds=Math.max(1,Math.ceil(game.flowAt+13-game.t)),label=count+'-'+seconds+'-'+p.spare;
 if(el.dataset.label===label)return;
 el.dataset.label=label;
 const boxes=count-p.spare;
 const text=[p.spare?'Ур. +'+p.spare:'',boxes?'Сундуки '+boxes:''].filter(Boolean).join(' · ');
 el.innerHTML='<b>'+text+'</b><span>Открыть сейчас · '+seconds+' с</span>';
 el.setAttribute('aria-label',text+'. Открыть сейчас или через '+seconds+' секунд')
}
function flowProgress(p){
 if(!trialRush(p)||!(game.flowTotal>1))return '';
 const left=game.flowCount(p),total=game.flowTotal,boxes=left-p.spare;
 if(left>total)return '';
 const label=[p.spare?'Уровни '+p.spare:'',boxes?'Сундуки '+boxes:''].filter(Boolean).join(' · ');
 return '<div class="flowProgress"><strong>Выбор '+(total-left+1)+' / '+total+'</strong><span>'+label+'</span></div>'
}
let flowSeenRoll;
function flowSkipAnimation(p,roll){
 const repeat=flowSeenRoll===roll.options;
 flowSeenRoll=roll.options;
 return repeat||trialRush(p)&&roll.free===3&&roll.source==='field'&&game.flowTotal>game.flowCount(p)
}
function flowMarks(p){
 const out=p.ws.filter(w=>w.r<maxRank).map(w=>({key:'a'+w.g,title:armDef(p,w.g).name,icon:armArt(p.h,w.g)}));
 for(const t of p.traits)out.push({key:'p'+t.id,title:passiveNames[t.id][1],icon:skillSeals[t.id]});
 for(let i=0;i<items.length;i++){
  const [key,,,,,tier]=items[i];
  if(tier<2&&p.it[key]>0&&claimable(p,i))out.push({key:'i'+i,title:gearList(p.h)[i][1],icon:gearIcon(p.h,i)})
 }
 return out
}
function flowSettings(p){
 const picked=flowMarks(p).filter(v=>game.autoPicks?.includes(v.key)).length;
 return btn('flowPrefs','Автовыбор'+(picked?' · '+picked:'')+' ›','flowSettings')
}
function flowFooter(p){
 const save=btn('saveExit','Сохранить и выйти','flat');
 if(!trialRush(p)||p.ws.length<6&&p.traits.length<3)return save;
 return '<div class="flowFooter">'+flowSettings(p)+save+'</div>'
}
function flowPrefs(p){
 const marks=flowMarks(p),selection=game.autoPicks||[];
 let html='<article class="modal flowPrefs"><h1>Автовыбор</h1>'+
  '<p>Отметь повторы на этот забег. При совпадении нескольких вариантов первым берётся последний отмеченный.</p>';
 for(const [kind,title,desc] of [
  ['a','Оружие','Когда заняты все 6 мест, уровень сразу повышает ранг отмеченного оружия.'],
  ['p','Пассивки','После выбора трёх пассивок можно автоматически усиливать их повторами.'],
  ['i','Предметы','Можно ещё раз взять уже найденную вещь, пока не достигнут её предел.']
 ]){
  const buttons=marks.map(({key,icon,title},i)=>{
   if(key[0]!==kind)return '';
   const active=selection.includes(key);
   return btn('flowPick',img(icon)+'<span>'+title+'</span><b>'+(active?'✓':'＋')+'</b>','flowMark'+(active?' active':''),i)
  }).join('');
  if(buttons)html+='<section><h3>'+title+'</h3><p>'+desc+'</p><div class="flowGrid">'+buttons+'</div></section>'
 }
 html+='<p>Автовыбор сундуков действует с тремя пассивками. Фиолетовые, жёлтые, красные награды и трофеи разломов и боссов выбираешь сам.</p>'+
  '<div class="flowFooter">'+btn('flowClear','Снять отметки','flat',0,!selection.length)+btn('flowBack','Готово','gold')+'</div></article>';
 show('flowPrefs',html,'overlay',screenName==='flowPrefs')
}
function rushFlowTap(act,n){
 if(!act?.startsWith('flow')||net||!game)return false;
 const p=game.ps[me];
 if(!trialRush(p))return false;
 if(act==='flowOpen'){
  if(game.phase!=='play'||game.rift||!game.flowCount(p))return false;
  game.openFlow(p,true);syncUI(true);return true
 }
 if(!['upgrade','reel','pause'].includes(game.phase))return true;
 if(act==='flowBack'){syncUI(true);return true}
 if(act==='flowPick'||act==='flowClear'){
  if(screenName!=='flowPrefs')return true;
  if(act==='flowClear')game.autoPicks=[];
  else{
   const key=flowMarks(p)[n]?.key;if(!key)return true;
   const keys=game.autoPicks??=[],i=keys.indexOf(key);
   if(i<0)keys.unshift(key);else keys.splice(i,1)
  }
  checkpoint()
 }
 flowPrefs(p);return true
}
