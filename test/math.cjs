'use strict';
// Pure arithmetic. The formulas below import the actual game tables and
// coefficients. No random combat, saved profiles, browser or server needed.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
const fields='Game,hero,weapon,heroes,arsenal,attackPower,critPct,critScale,hitBonus,rateScale,gunSpec,familyOf,schoolOf,schools,meleeRange,difficulties,waveSparks,items,validGift,fitsClass,lastChance,styleCosts,branchCosts,commonCosts';
const {Game,hero,weapon,heroes,arsenal,attackPower,critPct,critScale,hitBonus,rateScale,gunSpec,familyOf,schoolOf,schools,meleeRange,difficulties,waveSparks,items,validGift,fitsClass,lastChance,styleCosts,branchCosts,commonCosts}=
 new Function('Math',read('data')+'\n'+read('game')+'\nreturn {'+fields+'}')(Object.assign(Object.create(Math),{random:()=>.5}));
const out=(file,text)=>fs.writeFileSync(path.join(__dirname,'..',file),text.trimEnd()+'\n');
const f=n=>+n.toFixed(2),pct=n=>+(n*100).toFixed(3)+'%',sum=a=>a.reduce((n,x)=>n+x,0);
const csv=[['Герой','Слот','Оружие','Школа','Дистанция','Урон I','Период в кадрах','Циклов в сек','Контактов за цикл I','Ожидаемый урон за цикл I','Урон в сек I','Урон в сек IV','Урон в сек IV+3','Особенность']];
const summary=[];
for(let h=0;h<heroes.length;h++){
 const p=hero({h,g:0,mount:0},0),list=[];
 for(const [g,d] of arsenal(h).entries()){
  const firearm=h!==2&&h!==3,k=d.key;
  const chance=Math.min(1,(critPct(p)+(k==='sword'?20:0))/100);
  let left=d.delay/rateScale(p),frames=0;
  do{left-=1/60;frames++}while(left>0);
  // Exact count of fixed 60 Hz ticks, including rounding in the real loop.
  const range=h===2?meleeRange(p,{g}):h===3?d.reach:familyOf(g)===1?155:familyOf(g)===2?232:182;
  const direct=k==='fists'?4/3:k==='laser'?2:1;
  const blast=(firearm&&gunSpec(h,g)[6]||k==='hive')?1.76:1;
  const contacts=d.count*(k==='saw'?2:1);
  function cycle(rank){
   const base=attackPower(p,weapon(g,rank));
   const bonus=rank<5?1:firearm||['twin','saw','hive'].includes(k)?1+1/d.count:1.24;
   return base*contacts*direct*blast*bonus*(1+chance*(critScale(p,firearm)-1))
  }
  const rate=60/frames,values=[0,3,6].map(r=>f(rate*cycle(r)));
  list.push(values[0]);
  csv.push([heroes[h][0],g,d.name,g<10?'База':schools[schoolOf(h,g)][0],range,f(attackPower(p,weapon(g))),frames,f(rate),contacts,
   f(cycle(0)),...values,k==='laser'?'луч нагрет':k==='saw'?'оба прохода':k==='fists'?'среднее трёх атак':k==='tonfa'?'включает второй удар':blast>1?'с взрывом на цели':'прямой урон'])
 }
 list.sort((a,b)=>a-b);
 summary.push([heroes[h][0],list[0],f((list[24]+list[25])/2),list.at(-1)])
}
assert.equal(csv.length,251);
out('docs/Weapons.csv',csv.map(row=>row.join(',')).join('\n'));
const table=rows=>rows.map(row=>'| '+row.join(' | ')+' |').join('\n');
const waves=[],bossRows=[];
for(const w of [1,2,5,6,10,15,20,25,30,40,50,80,120]){
 const stats=[];
 const level=w+Math.floor(w*.4);
 for(let difficulty=0;difficulty<4;difficulty++){
  const cfg={h:0,g:0,world:0,difficulty,mount:0,mode:2},game=new Game(cfg,[cfg]);
  game.ps[0].lv=level;game.wave=w-1;game.startWave();
  game.time=game.dur*.45;
  const basic=game.spawn(0,90,0).max,boss=game.spawn(0,90,4).max;
  stats.push(Math.round(basic));
  if(difficulty===1&&w%5===0)bossRows.push([w,level,Math.round(boss),f(.55*game.dur),Math.ceil(boss/(.55*game.dur))])
 }
 waves.push([w,level,...stats])
}
const currency=difficulties.map(({name,bonus},d)=>{
 const minCoins=20*(33+bonus)+3*20*21/2;
 return [name,waveSparks(5,d),waveSparks(10,d),waveSparks(20,d),waveSparks(40,d),minCoins,waveSparks(20,d)+Math.floor(minCoins/500)+10]
});
const pool=items.map((_,i)=>i).filter(i=>validGift(i)&&fitsClass(0,i)),red=pool.filter(i=>items[i][5]===3);
const band=red.filter(lastChance).length,total=5*(red.length-band)+band;
const cost=10*sum(branchCosts)+5*sum(styleCosts);
out('MATH.md',`# Pew Paws · баланс 2.0

Расчёт воспроизводится командой \`node test/math.cjs\`. Таблица [всех 250 вариантов](docs/Weapons.csv) содержит урон, период в кадрах и ожидаемый урон в секунду по одной цели для рангов I, IV и IV +3. Уровни и точность игрока не моделируются случайными числами.

## Оружие без предметов

| Герой | Минимум | Медиана | Максимум |
| --- | ---: | ---: | ---: |
${table(summary)}

Стойка 0, одна неподвижная цель, все дробины и парные удары попали. Числа для I ранга. Среднее за цикл равно урону попадания × числу контактов × (1 + шанс крита × (множитель крита − 1)) с поправками конкретного оружия. Темп учитывает шаг игры 1/60 с. Кулаки усреднены по трём ударам, у тонфа два контакта. Для лазера взят полный нагрев, для пилы учтён обратный проход, для взрывного снаряда прямой удар вместе с 0,76 удара от взрыва. У дублей на старших рангах учтены дополнительные снаряды или бонус к удару.

Урон по толпе, догорание, прогрев лазера, задержка поиска новой цели, мины до взрыва и способности за рамками этой оценки. Узкий сектор и удар по всем вокруг решают разные задачи. Высокая строка в таблице не гарантирует победу.

## Как растёт здоровье

Один игрок без модификаторов. Для сравнения взят один и тот же условный уровень на каждой сложности, номер волны плюс целая часть от 40% номера. На 45% времени волны ещё нет прибавки от её финальной фазы. У рядового врага 29 × 1,12 базовых HP. Первые десять повышений уровня добавляют по 12% базы, следующие десять по 4,5%, ещё пятьдесят по 1,6%, затем по 0,3%. У живых врагов нет мгновенного роста HP.

| Волна | Ур. героя | Прогулка | Охота | Штурм | Кошмар |
| ---: | ---: | ---: | ---: | ---: | ---: |
${table(waves)}

После десятой волны к достигнутому множителю добавляется 0,47 × t + 0,0075 × t², где t — количество волн сверх десяти. После сороковой добавляется 0,025 × (волна − 40)². В бесконечном режиме остаётся рост урона, скорости и темпа атак даже после сотой волны.

### Боссы на «Охоте» в бесконечном режиме

| Волна | Ур. героя | HP одного босса | Секунд до таймера | Нужный урон в секунду |
| ---: | ---: | ---: | ---: | ---: |
${table(bossRows)}

Последний столбец — здоровье одного босса, делённое на оставшееся время. Это ориентир при непрерывном попадании. С 25-й волны половина HP защищена первые три секунды. Если таймер истёк, битва продолжается. На поздних волнах босс получает растущий урон в дополнительное время. С 50-й волны может прийти несколько боссов. Сравнивать нужно с общей отдачей арсенала, а не с одной пушкой.

## Цена развития

| Сложность | 5 волн | 10 волн | 20 волн | 40 волн | Базовые монеты за 20 волн | Пример за 20 волн и 1000 убийств |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
${table(currency)}

Четыре столбца волн показывают только гарантированные искры. В примере учтена одна за каждые 500 заработанных монет и математическое ожидание 10 за тысячу убийств. Отдельное испытание с шансом 1% на каждого врага даёт стандартное отклонение 3,15 искры при тысяче убийств. Монеты с врагов и предметов увеличат результат. Продажи, компенсации за слияние и стартовая сумма исключены. Расходы на покупки не снижают накопленный доход. Бонус сложности начисляется по пройденным волнам. На «Кошмаре» вдвое больше именно этой части.

Полная ветка общего усиления стоит ${sum(commonCosts)} искр. Завершённая ветка обменивается на ядро, максимум 12 ядер на все постоянные улучшения. У одного героя оружие стоит ${10*sum(branchCosts)} искр, стили ещё ${5*sum(styleCosts)}. На пять героев потребуется ${5*cost} искр без учёта общих веток. Новые стили, покупки оружия в дереве и достижения сохраняются при перерождении.

## Магазин и спасение

В обычном магазине при доступном ассортименте каждая из семи карточек с вероятностью 28% предлагает оружие. В среднем 1,96 оружия. Вероятность остаться без оружия в продаже за волну равна 0,72⁷ или ${pct(.72**7)}. Внутри магазина нет повторов одного образца. При двух и более занятых слотах с ростом коллекции часть оружейных предложений ориентируется на слияние одинакового ранга. Для 50 доступных моделей доля таких попыток составляет 32%. Если подходящей пары нет, выбор идёт из всего доступного пула. Максимальный ранг исключён до продажи.

Каждому классу доступны ${pool.length} постоянных предметов и аптечка. В полной красной группе ${red.length} предметов, включая ${band} способов спасения. Обычный красный предмет имеет вес 5, каждый спасательный — вес 1. На 20-й волне без удачи шанс красного цвета у первой карточки составляет ${pct(13*.0023)}. Шанс любого спасения с этой карточки с учётом категории составляет ${pct(.72*13*.0023*band/total)}, конкретного — ${pct(.72*13*.0023/total)}. Состав оставшихся предметов меняет шансы. Правило «Выбор» позволяет потратить красную печать на конкретную вещь. При «Одной жизни» все пять недоступны.

Школы различаются эффектами. Огонь обновляет длительность, яд копит пять доз по умолчанию, холод снижает скорость, третья метка Бездны наносит 44 по области. Заражение наносит четыре импульса по 4 и переходит максимум дважды. Таймеры предметов общие для всех снарядов владельца. Для 178 постоянных предметов одного класса число неупорядоченных пар равно 178 × 177 / 2. Для пяти классов это 78 765 проверок параметров прямого удара по условной цели. Проверка не предсказывает все перестановки событий в бою.
`);
console.log('Calculated',csv.length-1,'weapons. Boss HP and target DPS:',bossRows.filter(v=>[5,20,40].includes(v[0])));
