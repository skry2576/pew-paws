// Daily goals belong to the single-player shell. A task lives in the scene
// with its own start date. Its stamp and records live outside the three slots.
const Daily=(()=>{
 const key='pewpaws:daily:1',dayMs=86400000;
 const dayOf=d=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/dayMs);
 const weekOf=d=>d-((d+3)%7);
 const stamp=d=>{const t=new Date(d*dayMs);return String(t.getUTCDate()).padStart(2,'0')+'.'+String(t.getUTCMonth()+1).padStart(2,'0')};
 const tasks=[
  ['Гремучий газ','Вызови взрыв газа 5 раз.','Левиафан · Разгон','Начни с «Фитиля». Добавь «Дымник», чтобы огонь и яд попали в одного врага за 2 с.',5],
  ['Снежный лотос','Замедли аурой 10 разных врагов.','Ёкодзуна · Разгон','Возьми «Снежный лотос». Веди противников вдоль края ауры, пока она растёт.',10],
  ['За порталом','Победи стража и купи товар.','Любой герой · Бесконечность','Иди к порталу. После победы над стражем купи за монеты предмет или оружие в его магазине.',1],
  ['Ледяной дуэт','Вызови две разные реакции холода.','Луна или Адмирал · Разгон','Начни с холода. Добавь жар и яд. На одной цели соединяй холод с каждой стихией по очереди.',2],
  ['Чистая улица','Победи 280 врагов.','Любой герой · Любой режим','Уничтожай врагов в одном забеге. Победы учитываются с момента подключения задания.',280],
  ['На ходу','Победи 180 врагов в движении.','Любой герой · Любой режим','Двигайся во время добивания. Подойдут и атаки помощников.',180],
  ['Второе дыхание','Победи 160 врагов на перезарядке.','Любой герой · Любой режим','Активируй умение. Пока оно восстанавливается, каждая победа идёт в зачёт.',160],
  ['Долгая смена','После первой минуты победи 120 врагов.','Любой герой · Любой режим','Продержись минуту после начала задания, затем уничтожь 120 врагов в том же забеге.',120]
 ].map(([title,goal,who,tip,max])=>({title,goal,who,tip,max}));
 // Rotate the teaching goal every four days. The alternative never needs
 // equipment, shop luck, a free weapon slot or a particular hero.
 const options=d=>[(d+1)%4,4+Math.floor(d/3)%4];
 const validDay=d=>Number.isSafeInteger(d)&&d>=0&&d<=10000000;
 const validId=n=>Number.isInteger(n)&&n>=0&&n<tasks.length;
 const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const valid=v=>v?.version===1&&validDay(v.day)&&object(v.wins)&&object(v.best)&&object(v.today);
 const validTask=q=>object(q)&&q.version===1&&validDay(q.day)&&validId(q.id)&&options(q.day).includes(q.id)&&
  Number.isSafeInteger(q.n)&&q.n>=0&&q.n<=tasks[q.id].max&&Array.isArray(q.seen)&&q.seen.length<=10&&
  Number.isFinite(q.start)&&q.start>=0&&typeof q.practice==='boolean';
 const fresh=day=>({version:1,day,chosen:null,wins:{},frame:false,best:{},today:{}});
 const hasWin=(v,d)=>validId(v.wins[d]);
 const weekCount=(v,d)=>{let n=0;for(let i=weekOf(d);i<weekOf(d)+7;i++)if(hasWin(v,i))n++;return n};
 let cached=null,practice=null,wakeTimer=0;
 function commit(v){
  if(writeRecord(key,v,valid)){cached=v;return true}
  toast('Не удалось сохранить журнал. Проверь свободное место.');return false
 }
 function ledger(){
  const local=dayOf(new Date());
  let v=readRecord(key,valid)||cached;
  // Never reopen an earlier reward date if the local clock moves back.
  if(!v||v.day<local){
   v=v?{...v,day:local,chosen:null,today:{}}:fresh(local);
   commit(v)
  }
  return v
 }
 function live(v){
  if(practice)return practice;
  if(hasWin(v,v.day)||!options(v.day).includes(v.chosen))return null;
  return {day:v.day,id:v.chosen,practice:false}
 }
 function choose(id){
  const v=ledger();
  if(hasWin(v,v.day)||!options(v.day).includes(id))return false;
  practice=null;return commit({...v,chosen:id})
 }
 const activeSolo=g=>!!(g?.trio&&g.ps?.length===1&&g.ps[0]?.solo);
 const preferred=(id,h,mode)=>id===0?h===3&&mode===0:id===1?h===2&&mode===0:id===2?mode===2:
  id===3?(h===0||h===4)&&mode===0:true;
 function missing(id,p){
  const owned=new Set(p.ws.map(w=>w.g)),schools=new Set(p.ws.map(w=>kitSchool(p.h,w.g)));
  if(id===1)return owned.has(17)?[]:[17];
  if(id===0)return [0,1].filter(s=>!schools.has(s)).map(s=>s===0?15:10);
  if(id!==3)return [];
  const out=schools.has(2)?[]:[7];
  let others=schools.size-Number(schools.has(2));
  for(const s of [0,1])if(others<2&&!schools.has(s)){out.push(s===0?0:1);others++}
  return out
 }
 function possible(g,id){
  const p=g.ps[0];
  if(!preferred(id,p.h,g.mode))return false;
  if(id>=4||id===2)return true;
  return trialRush(p)&&p.ws.length+missing(id,p).length<=slotLimit(p)
 }
 const make=(g,info)=>({version:1,...info,n:0,seen:[],start:g.t});
 function keepAttempt(g,v,selected){
  const q=g.daily;
  if(!validTask(q)||q.day>v.day)return false;
  const done=q.n===tasks[q.id].max;
  // Resuming tomorrow keeps the exact challenge and progress of this run.
  // Choosing a different goal today deliberately starts a new counter.
  if(!selected)return true;
  if(q.practice||q.day<v.day)return !done;
  if(done)return true;
  if(!possible(g,q.id))return false;
  return selected.id===q.id||q.substitute&&!possible(g,selected.id)
 }
 function attach(g){
  if(!activeSolo(g))return;
  // Opening an existing slot from the replacement dialog cancels the
  // planned practice, without resetting that slot's live assignment.
  if(g.t>0||g.phase!=='play')practice=null;
  const v=ledger(),selected=live(v);
  paintFrame(v);
  if(keepAttempt(g,v,selected)){
   const q=g.daily;
   if(q.n===tasks[q.id].max&&!q.practice&&!hasWin(v,q.day))finish(g,q);
   return
  }
  delete g.daily;
  if(!selected)return;
  if(!possible(g,selected.id)){
   if(selected.practice)return;
   g.daily=make(g,{...selected,id:options(selected.day)[1],substitute:true});
   toast('Для этой сборки · '+tasks[g.daily.id].title)
  }else g.daily=make(g,selected);
  if(selected.practice)practice=null;
  // Existing rewards stay untouched. Guarantees begin with the next roll.
 }
 function finish(g,q){
  if(q.practice){toast('Тренировка пройдена · '+tasks[q.id].title);return}
  const v=ledger();
  if(hasWin(v,q.day))return;
  const next={...v,wins:{...v.wins,[q.day]:q.id}};
  next.frame=!!v.frame||weekCount(next,q.day)>=3;
  if(!commit(next))return;
  paintFrame(next);
  toast(next.frame&&!v.frame?'Задание выполнено · Рамка открыта!':'Задание дня выполнено · '+tasks[q.id].title)
 }
 function event(g,type,value){
  const q=g.daily;
  if(!q||!activeSolo(g)||!validId(q.id)||q.n>=tasks[q.id].max)return;
  const p=g.ps[0];
  switch(q.id){
   case 0:if(type!=='mix'||value!=='gas')return;break;
   case 1:if(type!=='aura'||q.seen.includes(value))return;q.seen.push(value);break;
   case 2:if(type!=='buy'||!g.route?.entered)return;break;
   case 3:if(type!=='mix'||!['steam','venom','lock','spore'].includes(value)||q.seen.includes(value))return;
    q.seen.push(value);break;
   case 4:if(type!=='kill')return;break;
   case 5:if(type!=='kill'||!(p.motion>.46))return;break;
   case 6:if(type!=='kill'||!(p.cd>0))return;break;
   case 7:if(type!=='kill'||g.t<q.start+60)return;break
  }
  if(++q.n===tasks[q.id].max)finish(g,q)
 }
 function guide(g,p,available){
  const q=g.daily;
  if(!activeSolo(g)||!validTask(q)||q.n===tasks[q.id].max||q.id>=4)return;
  if(!possible(g,q.id)){
   if(!q.practice){
    g.daily=make(g,{day:q.day,id:options(q.day)[1],practice:false,substitute:true});
    toast('Арсенал заполнен · '+tasks[g.daily.id].title)
   }
   return
  }
  // Replace only random new offers, never an upgrade or a held weapon.
  const want=missing(q.id,p);
  for(const item of want){
   if(!available.includes(item)||p.choices.includes(item))continue;
   for(let j=p.choices.length-1;j>=0;j--){
    const old=p.choices[j];
    if(old<0||want.includes(old)||p.ws.some(w=>w.g===old))continue;
    p.choices[j]=item;break
   }
  }
 }
 function label(g,id){
  const q=g?.daily;
  return activeSolo(g)&&validTask(q)&&q.n<tasks[q.id].max&&missing(q.id,g.ps[0]).includes(id)?'<span class="dayTag">◆ День</span> ':''
 }

 // Journals use the same storage helper as the wallet, but never write to it.
 function paintFrame(v){
  if(typeof document!=='undefined')document.getElementById('avatar')?.classList.toggle('dayCrown',!!v.frame)
 }
 function updateClock(){
  if(typeof document==='undefined')return;
  clearTimeout(wakeTimer);
  const now=new Date(),next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  wakeTimer=setTimeout(()=>{
   if(screenName==='home'){
    const b=el.querySelector('.dayCard');if(b)b.outerHTML=card()
   }else if(screenName==='daily')journal()
  },Math.max(1000,next-now+100))
 }
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
  if(document.hidden)return;
  if(screenName==='home'){const b=el.querySelector('.dayCard');if(b)b.outerHTML=card()}
  else if(screenName==='daily')journal()
 });
 const portrait=(id,h=cfg.h)=>img(Wardrobe.portrait(h,id));
 const icon=id=>id===0?img(armArt(3,15)):id===1?img(armArt(2,17)):id===3?img(armArt(0,7)):id===2?ico.team:ico.paw;
 function card(){
  practice=null;
  paintFrame({frame:false});
  updateClock();
  const v=ledger(),d=v.day,done=hasWin(v,d),id=done?v.wins[d]:live(v)?.id??options(d)[0];
  const title=done?'День засчитан':v.chosen===id?'Цель выбрана':'Задание дня';
  const sub=done?tasks[id].title:['Вызови взрыв газа 5 раз','Замедли аурой 10 врагов','Купи товар за порталом','Две реакции холода','Победи 280 врагов','180 побед в движении','160 на перезарядке','120 побед после минуты'][id];
  return btn('dailyOpen','<span class="dayIcon'+(v.frame?' dayCrown':'')+'">'+icon(id)+'</span><span class="dayCopy"><b>'+title+'</b><small>'+sub+'</small></span><strong>'+Math.min(3,weekCount(v,d))+'/3</strong><span>›</span>','dayCard'+(done?' complete':''))
 }
 function slots(){
  const out=[];
  for(const i of [0,1,2]){
   const v=saved(i);
   if(v?.scene?.trio)out.push({...v.scene,ps:[v.p]})
  }
  return out
 }
 function runLine(g,v){
  const q=g.daily,active=live(v);
  let title;
  if(keepAttempt(g,v,active)){
   title=stamp(q.day)+' · '+tasks[q.id].title+' · '+q.n+'/'+tasks[q.id].max
  }else if(active)title=tasks[possible(g,active.id)?active.id:options(active.day)[1]].title;
  if(!title)return '';
  return btn('continue','<span>'+modes[g.mode]+' · '+heroes[g.ps[0].h][0]+' ›</span><small>'+title+'</small>','dayResume',g.mode)
 }
 function journal(){
  updateClock();
  const v=ledger(),d=v.day,done=hasWin(v,d),picks=options(d),count=weekCount(v,d),start=weekOf(d);
  const progress=Array.from({length:7},(_,i)=>{
   const n=start+i,ok=hasWin(v,n);
   return '<div class="'+(n===d?'today ':'')+(ok?'checked':'')+'"><small>'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i]+'</small><b>'+(ok?'✓':new Date(n*dayMs).getUTCDate())+'</b></div>'
  }).join('');
  const row=done?[v.wins[d]]:picks;
  const cards=row.map(id=>{
   const t=tasks[id],on=v.chosen===id;
   const action=done?'<b>✓ Отметка уже в журнале</b>':on?btn('dailyPrep','Подготовить забег ›','gold',id):
    btn('dailyPick',v.chosen==null?'Выбрать задание':'Сменить бесплатно',v.chosen==null&&id===picks[0]?'daySelect':'',id);
   return '<article class="panel dayMission'+(on||done?' selected':'')+'"><div class="row"><span class="dayIcon">'+icon(id)+'</span><div><h3>'+t.title+'</h3><small>'+t.who+'</small></div></div><b>'+t.goal+'</b><p>'+t.tip+'</p>'+action+'</article>'
  }).join('');
  const history=Array.from({length:7},(_,i)=>{
   const day=d-1-i,id=hasWin(v,day)?v.wins[day]:options(day)[0];
   return btn('dailyPractice','<b>'+stamp(day)+'</b><span>'+tasks[id].title+'</span><strong>'+(hasWin(v,day)?'✓ ':'')+'›</strong>','dayHistory',day)
  }).join('');
  const resumes=slots().map(g=>runLine(g,v)).filter(Boolean).join('');
  const frame=v.frame?'Рамка героя открыта':'Рамка героя · '+Math.min(3,count)+' / 3';
  const summary='<section class="panel dayWeek"><div class="row"><span class="dayIcon'+(v.frame?' dayCrown':'')+'">'+portrait(cfg.looks[cfg.h])+'</span><div><h3>'+frame+'</h3><small>Неделя с '+stamp(start)+' по '+stamp(start+6)+'</small></div></div><div class="dayDays">'+progress+'</div><p>Три дня с отметкой за одну неделю открывают постоянную рамку. Можно с перерывами.</p></section>';
  show('daily',top('Задание дня')+'<div class="stack">'+summary+
   '<h3>'+stamp(d)+(done?' · Выполнено':' · Одна цель на выбор')+'</h3>'+
   (dayOf(new Date())<d?'<p>Часы переведены назад. Задание сменится после указанной даты.</p>':'')+cards+
   (!done?'<p>Одно задание за забег. Смена цели начнёт новый счёт. Если герою не подходит первая цель, в этом забеге действует вторая.</p>':'')+
   (resumes?'<h3>Продолжить забег</h3>'+resumes:'')+
   '<details class="dayArchive"><summary>Прошлые задания · тренировка</summary><p>Повтори задание без новой отметки. Начало нового забега подтверждается отдельно.</p>'+history+'</details></div>','dayPage')
 }
 function prepare(id){
  if(id===2)cfg.mode=2;
  else if(id<4){
   cfg.mode=0;
   const h=id===0?3:id===1?2:cfg.h===4?4:0;
   selectHero(h);currentArm(h,id===0?15:id===1?17:7)
  }
  setup('solo')
 }
 function click(act,n){
  if(act==='dailyOpen'){practice=null;return journal()}
  const v=ledger();
  if(act==='dailyPick'){choose(n);return journal()}
  if(act==='dailyPrep'&&live(v)?.id===n)return prepare(n);
  if(act==='dailyPractice'&&validDay(n)&&n<v.day&&n>=v.day-7){
   const id=hasWin(v,n)?v.wins[n]:options(n)[0];
   practice={day:n,id,practice:true};
   return prepare(id)
  }
  journal()
 }
 function hint(){
  const a=live(ledger());if(!a)return '';
  const id=preferred(a.id,cfg.h,cfg.mode)?a.id:a.practice?null:options(a.day)[1];
  if(id==null)return '<p class="dayHint">Смени героя, чтобы пройти тренировку.</p>';
  const t=tasks[id];
  return '<p class="dayHint" data-daily="'+id+'"><b>'+(a.practice?'Тренировка':id===a.id?'Задание дня':'Запасная цель')+' · '+t.title+'</b> '+t.goal+' '+(id===0||id===1||id===3?'Нужное оружие отмечено ◆.':'')+'</p>'
 }
 function panel(g){
  const q=g?.daily;
  if(!activeSolo(g)||!validTask(q))return '';
  const t=tasks[q.id],done=q.n===t.max;
  return '<section class="dayProgress"><div class="row"><b>'+(q.practice?'Тренировка':stamp(q.day))+' · '+t.title+'</b><strong>'+(done?'✓ ':'' )+q.n+' / '+t.max+'</strong></div>'+
   (done?'':'<p>'+t.goal+'</p>')+'</section>'
 }
 function coreHint(profile){
  if(prestigeGain(profile))return 'Ядро доступно · открой «Базу»';
  const need=Math.min(...profile.core.map(r=>{
   let cost=0;for(let i=r%rankLimit;i<rankLimit;i++)cost+=baseCost(i);
   return cost
  }));
  const n=Math.max(0,need-profile.sparks);
  return n?'До ядра осталось собрать '+n+' '+(n%10===1&&n!==11?'Искру':n%10>=2&&n%10<=4&&(n<12||n>14)?'Искры':'Искр'):'Хватает на ядро · прокачай «Базу»'
 }
 function result(g){
  if(!activeSolo(g))return '';
  const p=g.ps[0],k=[g.mode,p.h,g.difficulty].join('_');
  const score=g.mode===0?Math.min(Number.MAX_SAFE_INTEGER,receiptBase(p.book)*(p.book.multiplier||1)):p.book.waves;
  const v=ledger(),old=Number.isSafeInteger(v.best[k])?v.best[k]:0,today=Number.isSafeInteger(v.today[k])?v.today[k]:0;
  if(score>old||score>today)commit({...v,best:{...v.best,[k]:Math.max(old,score)},today:{...v.today,[k]:Math.max(today,score)}});
  const kind=['Очки','Волны','Порталы'][g.mode];
  return panel(g)+'<section class="dayProgress"><div class="row"><b>'+kind+' · '+numText(score)+'</b><strong>'+(score>old?'Новый рекорд!':'Рекорд · '+numText(old))+'</strong></div>'+
   '<p>'+heroes[p.h][0]+' · '+difficulties[g.difficulty].name+' · Лучшее за день '+numText(Math.max(score,today))+'</p><p>'+coreHint(account)+'</p></section>'
 }
 return {card,hint,click,attach,event,guide,label,panel,result}
})();
