'use strict';
// No browser or timing dependency. Work directly with the production rules.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
const fields='Game,items,weapon,attackPeriod,attackPower,impactPower,volley,mutagenChance,mutations,mutationCost,loadoutPlans,styleGear,schools,skillTrees,bonds,moveSpeed,followMount,grip,fitsClass,machines,critPct,critScale,hitBonus,hitPoints,schoolHit,deviceReach,mountPower,serviceLife,capstone,harpoonFactor,rebuildGear,collectSeconds,salvageShare,reelSeconds';
let roll=.63;
const math=Object.assign(Object.create(Math),{random:()=>roll});
const {Game,items,weapon,attackPeriod,attackPower,impactPower,volley,mutagenChance,mutations,mutationCost,loadoutPlans,styleGear,schools,skillTrees,bonds,moveSpeed,followMount,grip,fitsClass,machines,critPct,critScale,hitBonus,hitPoints,schoolHit,deviceReach,mountPower,serviceLife,capstone,harpoonFactor,rebuildGear,collectSeconds,salvageShare,reelSeconds}=
 new Function('Math',source('data')+'\n'+source('game')+'\nreturn {'+fields+'}')(math);
const near=(a,b)=>assert(Math.abs(a-b)<.00001,a+' vs '+b);
const dt=1/60,frame=(g,n,input={})=>{for(let j=0;j<n;j++)g.step(dt,[input,{}])};
function arena(g=0,n=1){
 const c={h:3,mode:0,g,mount:0,world:0,difficulty:1};
 const game=new Game(c,Array(n).fill(c));
 game.en=[];game.spawnCD=1e7;game.lab=null;
 return [game,...game.ps]
}
function dummy(g,x,y=0){
 const e=g.spawn(0,100,0);e.x=320+x;e.y=320+y;e.hp=e.max=1e6;e.speed=0;
 return e
}
assert.equal(collectSeconds,3);near(salvageShare,.3);
{
 const [g,p]=arena();p.spare=1;
 // Walk to a drop AFTER the last combat tick. Full value, no hostile actions.
 g.time=g.dur;g.loot=[{x:500,y:320,v:2,g:2,age:1},{x:-240,y:730,v:1,g:1,age:1}];
 frame(g,1);assert(g.collection);assert(!g.en.length&&!g.shots.length);
 g.action(0,'skill');g.action(0,'points');assert.equal(p.cd,0);assert.equal(g.phase,'play');
 frame(g,75,{x:1,y:0});assert(p.x>480);near(p.coins,2);near(p.xp,2);
 g.action(0,'pause');frame(g,60);near(g.collection.elapsed,1.25);g.action(0,'resume');
 frame(g,104);assert(!g.collection.flying);frame(g,1);assert(g.collection.flying);
 frame(g,20);assert(g.loot[0].x>-240);near(p.coins,2);
 frame(g,34);assert.equal(g.phase,'shop');assert(!g.loot.length);
 near(p.coins,36+2.3);near(p.xp,2.3);near(p.book.income,p.coins);
 assert.deepEqual(p.returned,{coins:.3,xp:.3});
 const after=p.coins;frame(g,12);near(p.coins,after);
 assert.equal(p.labMenu.length,4);
 p.mutagen=8;const [a,b,c]=p.labMenu;
 for(const i of [a,b,c,a])g.action(0,'mutate',i);
 assert.deepEqual(p.mutations,[a,b]);assert.equal(p.mutagen,0);
 assert.equal(mutationCost(p),6);assert.equal(p.coins,after);
 g.action(0,'ready');assert.equal(g.phase,'play');assert(!g.collection);
 assert.equal(p.returned,null);assert.equal(p.mutagenWave,0)
}
{
 const [g,p,q]=arena(0,2);
 g.finishCombat();g.loot=Array.from({length:10},(_,i)=>({x:-110-i,y:310,g:1,v:1,age:1}));
 g.loot.push({x:1280,y:320,g:1,v:1,age:1,boost:3});frame(g,234);
 near(p.returned.coins,3);near(p.returned.xp,3);near(q.returned.coins,.3);near(q.boosts[3],.9)
}
{
 const [g,p]=arena();g.finishCombat();
 g.loot=[{x:2350,y:310,g:1,v:1,age:1},{x:320,y:320,boost:4,age:1}];
 frame(g,95);near(p.coins,1);near(p.xp,1);assert.equal(g.loot.length,0);
 frame(g,110);assert.equal(g.phase,'shop');near(p.returned.coins,0)
}
{
 const [g,p]=arena();
 for(const r of [.04999,.05,.051]){
  const e=dummy(g,192);roll=r;g.hurt(p,e,2e6);roll=.63
 }
 assert.equal(p.mutagen,1);assert.equal(p.mutagenWave,1);assert.equal(p.kills,3)
}
{
 const [g,p,q]=arena(2,2);
 q.talents=[4,4,4];g.refreshBattery(q);g.skill(q);p.talents=[3,4,4];p.spare=1;p.ws=[weapon(2,3),weapon(4,1),weapon(5,2)];p.slots=3;
 g.skill(p);const remaining=p.cd;assert(remaining>0);g.action(0,'points');g.action(0,'talent',0);
 assert.equal(p.cd,remaining);g.refreshBattery(p);let own=g.pets.filter(o=>o.owner===0);
 assert.equal(own.length,7);assert.deepEqual(own.filter(o=>o.heavy).map(o=>[o.g,o.r]),[[2,3],[4,1]]);
 near(deviceReach(p,p.ws[0],true),235*.85+32);near(deviceReach(p,p.ws[0],true,false,true),235*1.02+32);
 assert.equal(serviceLife(p),3);assert.equal(g.pets.length,14);
 const x=own[0].x;p.x+=156;g.updatePets(.1);assert(own[0].walking&&own[0].x>x);
 p.it.cast30=1;p.it.sentry=2;p.cd=0;g.refreshBattery(p);g.skill(p);
 own=g.pets.filter(o=>o.owner===0);assert.equal(g.pets.length,17);assert.equal(own.length,10);
 assert.equal(own.filter(o=>o.heavy).length,2);assert.equal(own.filter(o=>o.aux).length,2)
}
{
 const [g,p]=arena(0);p.talents=[0,4,0];
 const w=p.ws[0],a=dummy(g,55,-44),b=dummy(g,86,-44),c=dummy(g,110,-44);
 for(const e of [a,b,c])e.plates=3;
 for(let i=0;i<5;i++){w.cd=0;g.operate(p,w,0,dt)}
 assert.equal(g.fx.filter(f=>f.k==='harpoon').length,1);assert.equal(a.plates,3);
 near(1e6-a.hp,attackPower(p,w)*2*harpoonFactor);near(a.hp,b.hp);near(c.hp,1e6)
}
{
 const [g,p]=arena(5),a=dummy(g,60),b=dummy(g,114),c=dummy(g,155);
 g.ignite(p,a,12);g.t=.36;g.updateEnemy(a,dt);assert(b.emberAt&&!b.fire);assert(g.fx.some(f=>f.k==='kindle'));
 g.t+=.26;g.updateEnemy(b,dt);assert(b.fire>0);near(b.burn,6);assert(!b.leapAt&&!c.fire);
 p.it.wick=1;g.hurt(p,b,2e6);assert(c.emberAt);g.t+=.26;g.updateEnemy(c,dt);near(c.burn,6)
}
{
 const [g,p]=arena();
 for(let wave=0;wave<2;wave++){
  g.finishCombat();
  g.loot=Array.from({length:wave===0?3:7},()=>({x:-320,y:485,g:0,v:0,item:0,age:2}));
  frame(g,234);
  assert.equal(p.it.power,wave===0?0:3);assert.equal(p.scrap[0],wave===0?9:0);
  if(!wave)g.action(0,'ready')
 }
 assert.equal(p.returned.built.length,3);
 g.action(0,'ready');g.finishCombat();
 const rare=items.findIndex(a=>a[5]===2);
 for(let i=0;i<4;i++)g.take(p,{item:0},false,.3);
 g.take(p,{item:rare},false,.3);
 assert.deepEqual(p.scrap,[2,0,3,0,0]);assert.equal(p.it.power,4);
 g.take(p,{item:0},false);assert.equal(p.it.power,5);assert.equal(p.scrap[0],2)
}
// Measure the incremental Executioner damage of each chassis against a
// single heavy. Compare the actual direct hits, secondary blasts and mines.
{
 function hit(gun,fin,heavy,party=1){
  const [g,p]=arena(gun,party);
  const e=dummy(g,48);e.kind=2;e.rad=28;
  p.it.fin=fin;p.talents[0]=4;p.it.multi=1;p.it.echo=1;
  const pod={...weapon(gun),x:p.x,y:p.y,a:0,kick:0,n:3,heavy};
  g.operate(p,pod,0,dt,true);
  const share=mountPower(true,false,heavy,p);
  if(party===1)near(g.echoes[0].bonusScale,share*.1);
  for(const shot of g.shots)shot.seek=e.id;
  for(let j=0;j<12;j++)g.bullets(dt);
  for(const trap of g.traps)g.detonate(trap);
  return 1e6-e.hp
 }
 for(let k=0;k<10;k++)for(const heavy of [false,true]){
  const mount=(heavy?.75:.5)/1.45;
  const amount=([0,1,3].includes(k)?machines[k].count*1.08:1)*(k===3?2:1);
  near(hit(k,1,heavy)-hit(k,0,heavy),2*mount*amount)
 }
 near(hit(2,1,false,2)-hit(2,0,false,2),2)
}
// Direct stationary damage, not a playthrough. A single unarmoured target
// is kept in every firing arc. No item procs, DOT, echo or overkill.
const plans=loadoutPlans[3].slice().sort((a,b)=>a.style-b.style);
assert.deepEqual(plans.map(a=>a.style),Array.from({length:15},(_,i)=>i));
const sum=values=>values.reduce((a,b)=>a+b,0),n=v=>Math.round(v*10)/10;
function direct(p,w,fixed=false,heavy=false){
 const d=machines[w.g],key=d.program||d.key;
 const chance=fixed&&!p.it.gyro?0:critPct(p)*.01;
 const period=attackPeriod(p,d.delay);
 const focus=key==='laser'?2:1;
 const kind=d.program?schools[d.school][2]:({torch:'fire',tesla:'shock',cryo:'ice',laser:'plasma'})[key]||'mech';
 const target={hp:90,max:100,x:p.x+100,y:p.y,ice:key==='cryo'?1:0,mark:0};
 const output=mountPower(fixed,false,heavy,p);
 const strength=attackPower(p,w)*output*focus;
 const hit=(crit,n)=>{
  const firing={r:w.r,n},bore=output*(p.it.pierce+(crit?p.it.nail*3:0));
  const base=strength*(crit?critScale(p):1);
  const damage=(n,c,type,share=1)=>(n+output*share*(schoolHit(p,type)+(p.it.heartcore&&['fire','shock','poison'].includes(type)?3:0)))*
   hitBonus(p,target,c,type)+output*share*hitPoints(p,target,c,type);
  let value=0;
  if(['twin','hive','saw'].includes(key)){
   const {count,share}=volley(p.it,firing,d.count);
   const shot=(base+(key==='saw'?bore:0))*share;
   value=count*(key==='saw'?2:1)*damage(shot,crit,'mech',share);
   if(key==='hive')value+=count*damage(shot*.76,false,'blast',share)
  }else value=(d.program?d.count:1)*damage(base*impactPower(p.it,firing)+bore,crit,kind);
  if(capstone(p,1)&&n===5)value+=damage(base*harpoonFactor*d.count,false,'piercing');
  return value
 };
 const average=n=>(1-chance)*hit(false,n)+chance*hit(true,n);
 return (average(1)*4+average(5))/(period*5)
}
function fleet(a,mode,march=false){
 const [g,p]=arena();
 p.ws=[weapon(a.target),weapon(a.partner)];p.path.fill(4);
 p.talents=mode===2?[4,4,4]:[0,0,0];
 if(mode===1)p.talents[a.skill]=4;
 if(mode){
  p.style=a.style;p.mutations.push(a.mutation);
  for(const i of [...bonds[a.pair].ids,a.extra]){
   assert(fitsClass(3,i));g.addItem(p,i);assert.equal(p.it[items[i][0]],1)
  }
  rebuildGear(p)
 }
 g.refreshBattery(p);
 if(march){
  // Eight seconds on a straight path, one pursuer 54 units behind.
  // Integrate range coverage, without simulating shots or spawning enemies.
  let pods=g.pets.filter(o=>o.k===0);const vel=moveSpeed(p);
  const steps=8/dt;let total=0;p.motion=1;p.advancing=true;
  const inRange=(o,w,fixed)=>Math.hypot(o.x-p.x+54,o.y-p.y)<deviceReach(p,w,fixed,false,w.heavy);
  const rates=pods.map(o=>direct(p,o,true,o.heavy)),mobile=p.ws.map(w=>direct(p,w));
  for(let j=0;j<steps;j++){
   p.x+=vel*dt;
   if(j&&(j%180)===0){g.refreshBattery(p);pods=g.pets.filter(o=>o.k===0)}
   p.ws.forEach((w,i)=>{if(inRange(grip(p,i,j*dt),w,false))total+=mobile[i]});
   pods.forEach((o,i)=>{
    if(capstone(p,2))followMount(p,o,dt);
    if(inRange(o,o,true))total+=rates[i]
   })
  }
  return Math.round(total/steps)
 }
 const mobile=sum(p.ws.map(w=>direct(p,w)));
 const fixed=sum(g.pets.filter(o=>o.k===0).map(o=>direct(p,o,true,o.heavy)));
 return Math.round(mobile+fixed)
}
const base=machines.slice(0,10).map((d,i)=>{
 const [,p]=arena(i),w=p.ws[0];
 return [d.name,n(direct(p,w)),n(direct(p,w,true)),n(direct(p,w,true,true)),n(deviceReach(p,w,true)),n(deviceReach(p,w,true,false,true))]
});
const routes=plans.map(a=>{
 assert.equal(a.target,styleGear(3,a.style));assert.notEqual(a.g,a.partner);
 assert(machines[a.target]&&machines[a.partner]&&mutations[a.mutation]);
 const stages=[fleet(a,0),fleet(a,1),fleet(a,1,true),fleet(a,2)];assert(stages.every(n=>Number.isFinite(n)&&n>0));
 assert(stages[3]>stages[0]);
 return [schools[Math.floor(a.style/3)][0],a.name,machines[a.target].name,machines[a.partner].name,skillTrees[3][a.skill][0],mutations[a.mutation][1],...stages]
});
for(let i=0;i<5;i++)assert.equal(new Set(plans.slice(i*3,i*3+3).map(a=>a.skill)).size,3);
function price(count){
 return sum(Array.from({length:count},(_,i)=>mutationCost({mutations:Array(i)})))
}
function chanceAtLeast(n,k){
 if(n<k)return 0;
 let term=(1-mutagenChance)**n,below=term;
 for(let i=1;i<k;i++){
  term*=(n-i+1)/i*mutagenChance/(1-mutagenChance);
  below+=term
 }
 return Math.min(100,Math.max(0,Math.round((1-below)*1000)/10))
}
const odds=[40,60,80,100,120,160,200].map(k=>[k,n(mutagenChance*k),...[1,2,3].map(j=>chanceAtLeast(k,price(j))+'%')]);
const costs=[1,2,3,4,6,10,15,20,30].map(k=>[k,price(k),Math.round(price(k)/mutagenChance)]);
const rows=t=>t.map(r=>'| '+r.join(' | ')+' |').join('\n');
const guide=`# Левиафан · 2.4.0

Команда \`node test/engineer.cjs\` проверяет границы наград и берёт характеристики из боевого кода. Пересобрать этот файл можно аргументом \`--write\`.

## Мастерская

![Пять школ, 25 помощников и 15 устройств двух стихий](docs/Workshop.png)

У Левиафана 10 стартовых устройств и 40 чертежей из пяти школ. В «Развитии» открой «Ветки», выбери Левиафана и «Жар». Здесь можно заранее выбрать один из пяти приёмов. Перед стартом выбор доступен и на экране снаряжения. Внутри забега менять приём нельзя.

| Помощник | Самостоятельная атака | Приём спасения |
| --- | --- | --- |
| Фитиль | Выдох в четыре такта. Добивание продлевает его до шести тактов. | Полёт на драконе в течение 0,8 с. Проведи пальцем, чтобы направить его. Без движения он выберет свободный путь. |
| Горн | Молот бьёт по сектору. Попадание по троим даёт щит, зависящий от запаса здоровья. | Подбрасывает врагов в радиусе 216 на 2 с. |
| Маяк | Луч с третьего импульса по одной цели пробивает ряд и снимает пластину брони. | Ослепляет врагов в радиусе 315 на 3 с. |
| Физалия | Три липких бомбы. На отравленной цели взрыв захватывает всю группу. | В радиусе 260 враги на 4 с переключаются друг на друга. |
| Жароскат | На обратном пути сразу наносит оставшийся урон своего ожога. | Пять круговых ударов в радиусе 205, последний отбрасывает сильнее. |

Горн, Маяк и Физалия также гасят уже выпущенные снаряды затронутых врагов. Варианты открываются вместе с чертежами за 1, 3, 5, 8 и 10 рангов жара. На драконе можно летать с первого забега.

### Первые десять рангов

Вложи пять рангов в один начальный узел жара и ещё пять в начальный узел яда. Каждые 3 с Горн и Дымник размещают поля у героя. Оба восстанавливают по 2 здоровья за секунду внутри. На пересечении огонь воспламеняет газ через 1,5 с, а затем раз в 9 с. Взрыв ранит врагов и лечит на 20 плюс 2 за каждые полные 50 максимального здоровья, до 32. У героя со 108 здоровья первые 1,5 с в обоих полях восстановят 6 + 24 = 30. За пределами пересечения взрыв не лечит. Перенос опор не сбрасывает таймер.

Остальные пары дают ещё девять реакций. Например, пар от огня и холода даёт щит на 18, а яд с Бездной стягивает врагов и лечит на 3 за каждую цель, до 18. Все десять пар и двадцать направлений передачи силы проверяет команда \`node test/workshop.cjs\`.

## Левиафан против толпы

В одиночном режиме неподвижная турель, двойник и эхо получают прибавки к попаданию пропорционально своей мощности. У дополнительных снарядов общий бонус делится вместе с уроном залпа. Заряды, отдельные эффекты с перезарядкой и награды за убийство по-прежнему считаются для всего героя.

Пример с «Палачом». Основное устройство, пять обычных опор и две тяжёлые попали по громиле по одному разу. Один предмет раньше давал 8 × 2 = 16 ед. Теперь прибавка равна 2 × (1 + (5 × 0,5 + 2 × 0,75) / 1,45) ≈ 7,52. «Раздвоитель» на «Спарке» превращает два снаряда в три. Весь залп мобильной «Спарки» получит 2 × 2 × 1,08 = 4,32 урона от «Палача», по 1,44 на снаряд.

«Чугунный якорь» даёт 0,5 ед. урона за копию, «Бронедверь» поглощает 1 ед. урона, «Белый коралл» восстанавливает 1 здоровья в секунду. Все три включаются спустя 0,6 с в покое. «Трубочка» лечит за каждые 18 попаданий до двух раз в секунду. Участки кривой роста врагов приведены в [расчёте баланса](MATH.md).

### Что произойдёт, если перестать двигаться

Воспроизвести сравнение можно командой \`node test/engineerStages.cjs\`. Одиночный первый мир, сложность «Охота», четыре старта со «Спаркой», «Катушкой Теслы», «Криобашней» и «Гравиякорем». Первая цель прокачки — «Батарея» IV. На входе в выбранную волну бой копируется вместе с инвентарём, запасом здоровья и состоянием генератора случайных чисел. Одна копия бездействует. Во второй герой движется по кругу и включает доступную способность. В магазин и дальше идёт вторая копия.

| Волна | Уровень героя в начале | Пережили без управления | Пережили на ходу с умением |
| ---: | ---: | ---: | ---: |
| 5 | 11–12 | 4 из 4 | 4 из 4 |
| 7 | 15–16 | 0 из 4 | 4 из 4 |
| 10 | 18–20 | 0 из 4 | 3 из 4 |
| 15 | 25–29 | 0 из 3 | 3 из 3 |

В версии 2.4.0 одна из четырёх сборок погибла на 10-й волне при движении. До 15-й дошли три. С другой добычей, сложностью или стратегией результаты могут измениться. В формулах подкреплений нет проверки седьмой волны и штрафа за отсутствие движения.

## Отсчёт после боя в кампании

После победы над последним обязательным противником и окончания таймера угрозы исчезают. В течение ${collectSeconds} с игрок двигается и забирает добычу целиком. Баффы приостановлены. Остатки прилетают за ${reelSeconds} с. Монеты и опыт учитываются с коэффициентом ${salvageShare}. Округление до шести знаков сохраняет дроби между находками, покупками и волнами.

Из 10 монет при ручном сборе 6 получится 6 + 4 × 0,3 = 7,2. Прибавка за каждые 500 монет использует фактический заработок. Если магнит сработал до отсечки, притянутые предметы уже считаются собранными. Оставленное снаряжение добавляет 0,3 в отдельную шкалу своей редкости. Когда сумма достигает единицы, выдаётся предмет, заполнивший шкалу, или равная по редкости замена. Из 4 таких предметов получится один и ещё 0,2 в запасе. У временных эффектов меняется длительность, у аптечки — количество здоровья. В кооперативе адресат определяется в момент начала полёта, приоритет у живого героя подходящего класса.

## Мутаген

Каждое убийство даёт независимый шанс ${mutagenChance*100}% получить единицу убившему. Покупки каждого игрока оплачиваются из его запаса. Без домика есть четыре предложения. При активации домика оба игрока получают пятый вариант. Купленные мутации не повторяются.

При K убийствах ожидаемый доход равен K × 0,05. Вероятность накопить хотя бы m равна единице минус сумма биномиальных вероятностей от нуля до m − 1. Столбцы показывают вероятность оплатить указанное суммарное число покупок с нулевого баланса.

| Убийства | Средний доход | Первая | Две | Три |
| ---: | ---: | ---: | ---: | ---: |
${rows(odds)}

Каждая пара покупок дороже предыдущей на 2. Среднее число убийств до нужного баланса равно полной цене, делённой на 0,05. Этот расчёт не учитывает, когда именно выпадет нужный вариант.

| Куплено | Всего потрачено | Среднее число убийств |
| ---: | ---: | ---: |
${rows(costs)}

## Одна установка

Урон в секунду по неподвижной цели в пределах досягаемости, базовый ранг оружия, без предметов и других талантов. При шаге 1/60 с остаток задержки переносится в следующий выстрел. Для длинной серии использован средний период, учтён базовый крит мобильной установки. Опоре для крита нужен гиростабилизатор. Учтены два прохода пилы, попадание и взрыв ракеты, полный нагрев резака. Дальность опор до прибавки за «Автономность».

| Устройство | Мобильное | Опора | Тяжёлая | Дальность опоры | Дальность тяжёлой |
| --- | ---: | ---: | ---: | ---: | ---: |
${rows(base)}

Автоматические опоры перемещаются каждые 3 с. Отсчёт до следующего выстрела, нагрев и номер атаки сохраняются. Базовые коэффициенты опор составляют 0,5 и 0,75, дальность 85% и 102%. В одиночной игре урон каждой делится на 1 + 0,075 × (число постоянных опор − 1). Временные опоры берут текущую мощность, не увеличивая нагрузку. IV ранг «Батареи» ставит 5 обычных и 2 тяжёлые. С одним оружием до критов это 1 + (5 × 0,5 + 2 × 0,75) / 1,45 ≈ 3,76 мощности одного устройства. «Двойной кондуктор» добавляет одну обычную, «Запасная опора» — до двух временных на 7 с. Общий предел с экипировкой равен десяти.

«Крупный калибр» даёт +7% к урону за ранг. На IV ранге каждый пятый цикл добавляет гарпун с половиной базового залпа по двум целям на линии. «Автономность» даёт 8 ед. дальности за ранг, на IV включает ходьбу. В новом одиночном забеге эти ветки улучшают выбранный до боя спецприём и опоры. Для прежних сохранённых забегов остались перегрузка, залп гарпунов и купол.

## Пятнадцать сборок

Для каждой строки взяты два устройства I ранга. «Старт» включает одно развёртывание без талантов, предметов и мутаций. «IV» добавляет одну рекомендованную ветку до максимума, пару предметов, третью вещь и мутацию. «Все» добавляет ещё две ветки IV ранга. Подсказки не выдают снаряжение бесплатно.

| Школа | Сборка | Основа | Поддержка | Сначала | Мутация | Старт | IV | IV на ходу | Все |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: |
${rows(routes)}

«IV на ходу» моделирует 8 секунд движения по прямой с одной целью на 54 единицы позади. Каждую 1/60 с учитываются фактические радиусы, движение опор вслед за героем и перенос строя на 3-й и 6-й секунде. Включён бонус связки на бегу. Для сопоставимости предполагается, что цель сама движется с той же скоростью.

В остальных столбцах указан прямой урон в секунду по одной неподвижной цели в пересечении всех зон обстрела, без эффектов нажатия на способность. Расчёт игнорирует нагрев до выхода на режим, задержки взрывов, рассеивание ракет и потерю цели. В таблице учтены постоянные модификаторы предметов и мутаций. Урон со временем, цепные попадания по соседям, заморозка, предметные срабатывания и активации стилей сюда не входят. Строки помогают сравнивать огневую мощь с одинаковыми условиями. Для оценки контроля толпы и живучести нужны другие показатели.
`;
if(process.argv.includes('--write'))fs.writeFileSync(path.join(__dirname,'../ENGINEER.md'),guide);
console.log('Engineer rules, 15 plans, 10 chassis, wave collection, co-op and probability thresholds OK.');
