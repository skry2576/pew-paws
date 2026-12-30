'use strict';
const heroes=[
 ['Луна','Ассасин','Тень','+20% к шансу крита. На 3 с уходит в тень и наносит только критические удары.','#c689ff',0,100,166,13],
 ['Неон','Спринтер','Рывок','+25% к скорости. Три взрывных прыжка по направлению движения.','#b5fa41',1,100,207,10],
 ['Ёкодзуна','Танк','Землетрясение','Ближний бой. +50% здоровья. Притягивает врагов и неуязвим 3 с.','#79bcff',2,150,150,12],
 ['Левиафан','Инженер','Спецприём','Каждые 3 с обновляет опоры. Перед боем выбери один из пяти приёмов. Инженерия +30%.','#ff825b',3,108,160,11],
 ['Адмирал','Командир','Подкрепление','+2 здоровья каждые 3 с. Зовёт на 16 с трёх щенков. Они атакуют твою цель.','#ffd768',4,115,163,14]
];
const defaultLooks=[1,3,1,0,3];
function looksFor(a){return defaultLooks.map((v,i)=>Number.isInteger(a?.[i])&&a[i]>=0&&a[i]<6?a[i]:v)}
const worlds=[
 ['Мёртвый город','Зомби-апокалипсис','Мясной гигант','#ff8665','#454769','#383c59','#686787','#96bc70','#81455a'],
 ['Сахарный лес','Конфетный кошмар','Королева карамели','#ff9ccd','#815473','#6f4966','#be799b','#ffc16e','#d2478a'],
 ['Комната 13','Мир игрушек','Мишка-кошмар','#f7be4d','#326379','#315168','#578694','#d59355','#6381b2'],
 ['Ночной сектор','Киберпанк','Ядро сети','#55ecff','#283453','#262843','#4c5081','#88a0b9','#b13f9f']
];
const classicModes=['Кампания','Путешествие','Бесконечный'];
const modes=['Разгон','Осада','Бесконечность'];
const roster=[0,4,3,2]; // Saved hero IDs are stable, including retired slots.
const modeLead=[
 '6 слотов оружия и 3 пассивки. Ищи сундуки, разломы и мини-боссов. Через 5 минут начнётся натиск.',
 '10 волн по минуте. После каждой выбери усиление и загляни в оба магазина.',
 'Выживай сколько сможешь. Победи стража портала, чтобы попасть в магазин.'
];
const modeLimit=g=>g.trio?(g.mode===1?10:Infinity):[20,40,Infinity][g.mode];
// Difficulty belongs to the run. Zero is a valid choice, including on a
// phone which used to save only the hero, map and mode.
const difficulties=[
 // name, tint, HP, hit, speed, spawn rate, mortar interval, warning, reward, extra roles
 ['Прогулка','#82efbc',.84,.8,.88,.81,4.3,1.55,0,-1],
 ['Охота','#6bdaff',1,1,1,1,4.05,1.32,0,0],
 ['Штурм','#febb57',1.22,1.21,1.09,1.14,3.6,1.17,6,1],
 ['Кошмар','#ff758a',1.47,1.46,1.18,1.28,3.15,1.04,12,2]
].map(([name,color,hp,hit,speed,rate,interval,warning,bonus,advance])=>({name,color,hp,hit,speed,rate,interval,warning,bonus,advance}));
const validDifficulty=n=>Number.isInteger(n)&&n>=0&&n<difficulties.length;
const difficultyOf=n=>validDifficulty(n)?n:1;
const formations=[
 ['Кольцо','Ищи просвет между плотными группами'],
 ['Прорыв','Уходи поперёк жёлтых полос рывка'],
 ['Батарея','Меняй направление и сближайся со стрелками'],
 ['Бастион','Оглушай громил и оставляй путь для отхода'],
 ['Босс','Держи путь отхода открытым. На половине здоровья босс ускоряется']
];
const rangedWave=6;
const formationFor=wave=>wave<rangedWave?[0,0,3,3,4][wave-1]:[0,1,2,3,4,1,0,3,2,4][(wave-1)%10];
// Secondary species change behaviour, not the base silhouette of an
// artillery warning. They are assigned only to non-scripted reinforcements.
// name, base kind, first pressure band, health, speed, tint, read
const species=[
 null,
 ['Следопыт',0,3,.92,1.08,'#8dffd5','Упреждает бег по прямой. Сверни перед контактом.'],
 ['Гончая',1,4,1.07,.96,'#ffd65f','Ускоряется вблизи. Вымани её из толпы и смени направление.'],
 ['Дуплет',3,5,1.08,.9,'#ff9bdb','Два выстрела с зазором посередине. Пройди между ними.'],
 ['Щитоносец',2,6,1.06,.83,'#89cbff','Первый прямой удар гасит бронепластина. Яд и огонь проходят сквозь неё.'],
 ['Звонарь',0,7,1.38,.82,'#f1bc58','Временно ускоряет четырёх соседей. Бей по янтарному колоколу.'],
 ['Осколочник',1,8,1.2,.91,'#ff896c','Перед рывком фиксирует жёлтую дорожку. После разгона уязвим.'],
 ['Капканщик',3,9,1.14,.87,'#d1aeff','Целится в точку впереди тебя. Выйди из фиолетового ромба до удара.'],
 ['Хранитель',0,10,1.6,.77,'#94ffc7','Трижды лечит ближайшего раненого союзника. Не может лечить боссов.']
];
const traits=[
 null,['Бастион','#91ddff','Лазурные щиты дают две пластины против прямого урона.'],
 ['Погоня','#ff9958','Оранжевый след. По мере ранения разгоняется.'],
 ['Пульсар','#ff8edf','Розовые лучи. Каждые 5 с выпускает шесть пуль издалека.'],
 ['Регент','#a6ff88','Зелёная корона. Раз в 4 с ускоряет до четырёх союзников.']
];
const bossCueNames=['Костяные пики','Леденцовый обруч','Двойная кувалда','Перегрузка'];
const bossTints=['#ffa46a','#ff88ce','#ffcb56','#62ebff'];
const mounts=['В лапах','Орбита','Манипуляторы'];
// The three talent tracks belong to a run. Metamorphosis translates the
// same ranks to the new hero rather than removing spent points.
const talentMax=4;
const skillTrees=[
 [
  ['Теневые клинки','Крит из оружия наносит 35% урона соседним целям раз в 0,35 с.',r=>'Доп. целей · '+r],
  ['Острый край','Выстрелы из любого оружия сильнее при крите.',r=>'Урон крита +'+22*r+'%'],
  ['Длинная ночь','Продлевает Тень и неуязвимость.',r=>'Тень · '+seconds(3+.5*r)]
 ],[
  ['Серия прыжков','Каждый прыжок заканчивается взрывом.',r=>'Прыжков · '+(3+r)],
  ['Разгон','Ускоряет стрельбу во время бега.',r=>'Темп огня +'+12*r+'%'],
  ['Громкий след','Расширяет и усиливает взрыв при приземлении.',r=>'Радиус +'+12*r+' · урон +'+25*r+'%']
 ],[
  ['Эхо удара','После удара каждые 0,6 с расходится волна с половиной урона.',r=>'Доп. волн · '+r],
  ['В упор','Удары оружием сильнее по врагам в радиусе 95.',r=>'Урон вблизи +'+12*r+'%'],
  ['Стойка','Добавляет здоровье, продлевает притяжение и неуязвимость.',r=>'Здоровье +'+15*r+' · '+seconds(3+r*.5)]
 ],[
  ['Батарея','Добавляет по одной опоре за ранг.',r=>r===4?'5 обычных + 2 тяжёлые':'Турелей за раз · '+(1+r)],
  ['Крупный калибр','Усиливает мобильные и стационарные турели.',r=>'Урон турелей +'+7*r+'%'],
  ['Автономность','Опоры бьют дальше. Спецприём дольше защищает от урона.',r=>'Дальность +'+8*r+' · Защита +'+seconds(+(.1*r).toFixed(1))]
 ],[
  ['Большая стая','С каждым вызовом приходит больше щенков.',r=>'Щенков · '+(3+r)],
  ['Взять след','Щенки сильнее кусают и бегут быстрее.',r=>'Урон +'+25*r+'% · бег +'+10*r+'%'],
  ['Полевой лазарет','При вызове лечит команду, продлевает службу щенков.',r=>'Лечение +'+8*r+' · '+seconds(16+r*2)]
 ]
];
const seconds=v=>String(v).replace('.',',')+' с';
const talent=(p,j)=>p.talents?.[j]||0;
const engineerFinal=[
 ['Близнецы','К полной батарее добавляются две тяжёлые турели. Они копируют первые два устройства и бьют в 1,5 раза сильнее обычных опор.'],
 ['Бронебойный залп','Каждая пятая атака установки дополнительно прошивает до двух целей. Гарпун игнорирует бронепластины.'],
 ['Шагающий док','На опорах вырастают крабьи ноги. Они идут за тобой, сохраняют строй и продолжают стрелять на ходу.']
];
const capstone=(p,j)=>p.h===3&&talent(p,j)===talentMax;
const heavyCount=p=>capstone(p,0)?2:0;
const soloEngineer=p=>p?.h===3&&p.solo===true;
// Permanent mounts share the reactor. Each extra foundation increases the
// combined output. Borrowed, short-lived mounts cannot lower it mid-fight.
const reactorLoad=p=>soloEngineer(p)?1+.075*(batterySize(p)+heavyCount(p)-1):1;
const mountPower=(fixed,mirror,heavy,p)=>{
 const power=mirror?.12:fixed?(heavy?.75:.5)/reactorLoad(p):1;
 // Mobile weapons and the extra fixed battery both inherit Rush bonuses.
 // Split the latter over the extra supports, without changing fire cadence.
 return p?.rush&&soloEngineer(p)?power*(fixed?.81:.97)/(1+.07*(p.ws.length-1)):power
};
const mountReach=(fixed,mirror,heavy)=>fixed&&!mirror?(heavy?1.02:.85):1;
const deviceReach=(p,w,fixed=false,mirror=false,heavy=false)=>{
 const base=deviceDef(p,w.g).reach+attr(p,'range')+15*tuning(p,w.g);
 return Math.max(95,base*mountReach(fixed,mirror,heavy)+(fixed&&!mirror?8*talent(p,2):0))
};
const harpoonFactor=.5;
const turretMounts=['Эскорт','Орбита','Манипуляторы'];
const mountNames=h=>h===2?dojoStances:h===3?turretMounts:mounts;
const batterySize=p=>1+talent(p,0)+(p.h===3?castGear(p,0):0);
const dockPeriod=3,serviceLife=()=>dockPeriod;
const sentryPower=p=>p.h===3?1+talent(p,1)*.07:1;
const pilotSkills=['Перегрузка','Залп гарпунов','Защитный купол'];
function pilotChoice(p){
 if(p.ultimate===0||smallInt(p.ultimate,2)&&talent(p,p.ultimate)>0)return p.ultimate;
 return p.talents.indexOf(Math.max(...p.talents))
}
const pilotTime=(p,k,r=talent(p,k))=>(k===0?3:2)+r*.5+castGear(p,1);
const hookCount=(p,r=talent(p,1))=>r+2+castGear(p,1);
const hookStrength=r=>34+10*r;
function pilotHelp(p,k,r=talent(p,k)){
 if(k===0)return 'Опоры и мобильные устройства стреляют чаще. Интервал короче на 20% в течение '+seconds(pilotTime(p,k,r))+'.';
 if(k===1)return 'Гарпунов за залп · '+hookCount(p,r)+'. Каждый наносит '+hookStrength(r)+' урона и прошивает две цели.';
 return 'Перехватывает снаряды в радиусе 108 и поглощает '+(8+5*r)+' урона за '+seconds(pilotTime(p,k,r))+'.'
}
const kennelSize=p=>3+talent(p,0)+(p.h===4?castGear(p,0):0);
const rarities=['Обычная','Необычная','Редкая','Эпическая','Легендарная'];
const tiers=['#f9f5ff','#6ebcff','#ce92ff','#ffe35c','#ff6879'];
const redTier=tiers.length-1,tierStart=[1,2,4,6,8];
const talentColors=[tiers[0],tiers[1],tiers[2],tiers[redTier]];
// name, dmg, seconds per shot, spread count, speed, penetration, blast, color, description
const guns=[
 ['Автомат',14,.148,1,565,0,0,'#ffcb42','Короткие интервалы между выстрелами'],
 ['Дробовик',13,.64,7,468,0,0,'#ff8339','Семь дробин широким веером'],
 ['Винтовка',90,.63,1,915,4,0,'#88ebff','Пробивает пять целей на одной линии'],
 ['Ракетница',48,.81,1,340,0,70,'#ff6340','Ракеты взрываются и задевают толпу'],
 ['Тесла',31,.51,1,625,0,0,'#67fcff','Разряд перескакивает на двух соседей'],
 ['Плазма',28,.38,1,424,1,34,'#ff78ea','Две цели и розовые вспышки плазмы'],
 ['Миниган',8,.077,1,532,0,0,'#ffed89','Плотный поток с небольшим разбросом'],
 ['Криолуч',24,.31,1,635,1,0,'#83bfff','Ледяной след замедляет цели на 40%'],
 ['Дуэт',14,.29,2,550,0,0,'#ffaf70','Парные пистолеты, узкий веер'],
 ['Диск',47,.64,1,330,6,0,'#a3ff83','Сквозное лезвие для плотных рядов']
];
// A saved weapon is a slot number and a fusion rank. Each class interprets
// that number in its own rack, including on a Metamorphosis wave.
const ringRadius=245;
const dojoStances=['Натиск','Стойкость','Размах'];
const stanceNotes=['+15% к скорости ударов','+12% к защите','+18% к радиусу ударов'];
const martial=[
 // key, label, damage, seconds, reach, full arc in degrees, push, colour, description
 ['fists','Кулаки сумо',15,.28,59,103,78,'#ff9965','Каждый третий удар вдвое сильнее и отталкивает'],
 ['fan','Боевой веер',17,.45,77,192,194,'#ff89bf','Широкий взмах отбрасывает толпу перед тобой'],
 ['spear','Яри',25,.47,112,0,74,'#7df4ee','Длинный выпад пронзает весь ряд врагов'],
 ['maul','Молот ринга',27,.78,86,116,235,'#ffc357','Удар по земле оглушает врагов перед тобой'],
 ['claw','Огненные когти',13,.29,64,113,40,'#ff6a4b','Поджигают врагов на 3 с'],
 ['sword','Катана',19,.44,83,132,61,'#d19bff','Режущая дуга с +20% к шансу крита'],
 ['guard','Щит стража',17,.43,69,137,265,'#72cfff','Толчок щитом сбивает вражеские пули'],
 ['axe','Ледяная секира',21,.56,76,149,99,'#66edff','Рубящий удар замедляет врагов на 40%'],
 ['tonfa','Парные тонфа',12,.42,65,120,53,'#ffe482','Два удара крест-накрест с интервалом 0,18 с'],
 ['staff','Тени синоби',12,.6,79,360,134,'#a3ef72','Двое ниндзя обходят круг и бьют сюрикенами всех вокруг']
].map(([key,name,damage,delay,reach,arc,push,color,desc])=>({key,name,damage,delay,reach,arc,push,color,desc,count:key==='tonfa'?2:1}));
const machines=[
 // key, label, damage, seconds, reach, pulse count, colour, description
 ['twin','Спарка',12,.23,170,2,'#ffce50','Два гвоздемёта бьют в одну цель'],
 ['saw','Пиломёт',32,.62,150,1,'#a3fc79','Зубчатый диск ранит и на обратном пути'],
 ['rail','Рельсотрон',74,.69,235,1,'#75eaff','Мгновенно прошивает весь ряд врагов'],
 ['hive','Ракетный улей',18,.84,205,3,'#ff835b','Три самонаводящиеся мини-ракеты с подрывом'],
 ['tesla','Катушка Теслы',35,.47,175,1,'#c69aff','Разряд прыгает ещё на три цели'],
 ['torch','Плавильня',15,.19,130,1,'#ff7058','Поджигает всех в огненном конусе'],
 ['miner','Минёр',83,.78,170,1,'#ff79a9','Ставит мину на пути врага. Взводится за 0,3 с'],
 ['cryo','Криобашня',42,.51,170,1,'#6dedff','Холод по площади. Каждый 3-й удар обездвиживает'],
 ['laser','Лазерный резак',10,.124,180,1,'#ff6281','Луч раскаляется на одной цели до двойного урона'],
 ['well','Гравиякорь',55,.74,185,1,'#c395ff','Стягивает группу врагов и наносит урон']
].map(([key,name,damage,delay,reach,count,color,desc])=>({key,name,damage,delay,reach,count,color,desc}));
const firearms=guns.map(([name,damage,delay,count,,,,color,desc])=>({name,damage,delay,count,color,desc}));
const rackType=h=>h===2?1:h===3?2:0;
// Five schools per hero. Each line evolves one of the ten original frames
// through four independent designs. The frame determines grip and collision,
// the prefix determines the technique. Existing saves retain the same slots.
const schools=[
 ['Жар','#ff9354','fire','Поджог','Огонь бьёт каждые полсекунды и может перекинуться на соседа.'],
 ['Яд','#b7ec5a','poison','Отрава','Яд накапливается до пяти доз.'],
 ['Холод','#68dbff','ice','Иней','Замедление даёт время разбить лёд.'],
 ['Бездна','#bc95ff','void','Разлом','Стягивает цели. Третья метка схлопывает разлом.'],
 ['Заражение','#ff77af','blight','Споры','Инфекция пульсирует и переходит к соседу при гибели носителя.']
];
const framesByRack=[[0,3,1,6,7,2,5,9,4,8],[0,4,1,8,7,6,3,2,5,9],[5,3,0,1,7,2,9,6,4,8]];
const designs=[
 [
  'Огниво|Лисий огонь|Зарница|Жар-птица',
  'Жаровня|Печная труба|Горыныч|Змеиный полдень',
  'Волчья ягода|Чёрная смола|Омут|Туман Лешего',
  'Крапива|Дурман|Полынный град|Лихо',
  'Позёмка|Вьюжник|Белая мгла|Дыхание Морозко',
  'Морозная игла|Хрустальный глаз|Зимний бор|Стрела Севера',
  'Уголь ночи|Тёмная луна|Глухая чаща|Сердце Кощея',
  'Месячный серп|Жернов|Волчок тьмы|Колесо судьбы',
  'Пуховик|Серпантин спор|Пляска искр|Голос болота',
  'Луговые росы|Две поганки|Ведьмин шёпот|Близнецы Мары'
 ],[
  'Пыхтящий ствол|Огненный вал|Красный всадник|Стальной Фауст',
  'Горн кузнеца|Каминная искра|Чёрный уголь|Солнечная печать',
  'Терновник|Кислый дождь|Розовая изгородь|Колодец феи',
  'Пчельник|Осиный рой|Лесная злоба|Клык Линдвурма',
  'Иней на ели|Ледяное веретено|Холодная флейта|Белая госпожа',
  'Тонкий лёд|Стеклянное перо|Хрустальный пик|Охотник зимы',
  'Грот|Звёздный прах|Лунная шахта|Зов Лорелеи',
  'Сумеречный круг|Тихий жернов|Чёрный пряник|Мельница теней',
  'Шалфей|Паучий ток|Звон колокольцев|Марш крыс',
  'Мох и кора|Грибные колпачки|Сёстры бузины|Дикий хоровод'
 ],[
  'Искры дохио|Кулаки кузни|Вулканический хлопок|Ладони Фудзи',
  'Угольные когти|Когти лисы|Три фитиля|Когти они',
  'Веер тумана|Горький шёлк|Ядовитый ветер|Веер тэнгу',
  'Тонфа шмеля|Двойное жало|Крылья шершня|Клыки Ороти',
  'Синий топор|Зуб ледника|Снежная луна|Секира юки-онна',
  'Щит изморози|Зеркало пруда|Ледяной утёс|Панцирь гэмбу',
  'Чёрный молот|Колокол сумерек|Кузня пустоты|Молот затмения',
  'Яри ночи|Тёмный выпад|Пика без дна|Копьё приливов',
  'Клинок пыльцы|Сливовый срез|Сад духов|Катана кицунэ',
  'Бамбуковый бо|Зелёный вихрь|Круг цикад|Посох кодама'
 ],[
  'Паяльное сопло|Горячий ключ|Термальный риф|Океанская печь',
  'Буй огня|Сопло гейзера|Пусковая рама|Подводный вулкан',
  'Кассета игл|Батарея шипов|Игольный док|Обойма крылатки',
  'Диск ската|Циркулярный яд|Пила мурены|Узел медузы',
  'Холодный вентиль|Камера льда|Солёная шуга|Полярный дозорный',
  'Штырь льда|Шпала шельфа|Криогарпун|Ускоритель айсбергов',
  'Якорь впадины|Насос глубин|Приливный захват|Предел давления',
  'Донный заряд|Ловушка ныряльщика|Складка дна|Мина горизонта',
  'Планктонный ток|Блок ветвления|Колония разрядов|Сеть сифонофор',
  'Светляк|Фитолуч|Линза планктона|Маяк цветения'
 ],[
  'Костёр прерий|Рыжий след|Ствол кузнеца|Полуночный экспресс',
  'Динамит|Сигнальная ракета|Грохот каньона|Залп огненной горы',
  'Полынный дробовик|Змеиная дробь|Болотная картечь|Челюсти бухты',
  'Иглы кактуса|Хвост гремучника|Крапчатый гром|Рой пустоши',
  'Снежный патруль|Луч Аляски|Северный фонарь|Ветер Юкона',
  'Белый след|Прицел старателя|Серебряный гребень|Винтовка ледника',
  'Копоть|Пыль затмения|Ночной тоннель|Призрачный поезд',
  'Диск шерифа|Тень подковы|Лассо полуночи|Колесо бури',
  'Разряд топи|Провода болот|Ток лесопилки|Шторм Миссисипи',
  'Левый и правый|Болотные огни|Братство шляп|Два фантома'
 ]
].map(hero=>hero.map(row=>row.split('|')));
const familyOf=g=>g%10;
const schoolLine=(h,g)=>framesByRack[rackType(h)].indexOf(familyOf(g));
const schoolOf=(h,g)=>Math.floor(schoolLine(h,g)/2);
const designDepth=g=>Math.floor(g/10);
const byLine=(h,line,depth)=>framesByRack[rackType(h)][line]+10*depth;
const branchCosts=[2,5,9,15],styleCosts=[5,10,16];
const armCount=50;
const techniques=[
 ['Искра','Импульс раз в 1,1 с накладывает эффект на цель.'],
 ['Проводник','Эффект переходит на второго врага в радиусе 105.'],
 ['Резонанс','Повторный удар по цели с эффектом вызывает всплеск.'],
 ['Каскад','Периодическая волна задевает до четырёх врагов вокруг цели.']
];
// Cadence, base damage, reach, count and special strikes all affect the
// weapon's budget. Discount broad attacks by their additional coverage.
function evolveArm(h,g,base){
 const d=designDepth(g),f=familyOf(g),line=schoolLine(h,g),school=line>>1,odd=line%2;
 const source=base[f],name=designs[h][line][d-1],color=schools[school][1];
 const tempo=(odd?[1.13,.8,1.21,.96]:[.86,1.12,.78,1.16])[d-1];
 const delay=+Math.max(.072,source.delay*tempo).toFixed(3);
 const ballistic=h!==2&&h!==3;
 const split=ballistic&&((d===2&&!odd)||(d===4&&odd))&&f!==1;
 const count=source.count+(split?1:0);
 const broad=h===2&&source.arc>0&&source.arc<360&&(d===2||d===4);
 const area=broad?1.1:1;
 const cost=[.93,.895,.87,.84][d-1];
 const damage=+(source.damage*delay/source.delay*source.count/count*cost/area).toFixed(2);
 const desc=schools[school][0]+' · '+techniques[d-1][1];
 const out={...source,damage,count,delay,color,name,desc,school,depth:d,frame:f};
 if(h===2){
  out.arc=broad?Math.min(360,source.arc+32):source.arc;
  out.push=Math.round(source.push*([.8,1.25,.85,1.1][d-1]))
 }else if(h===3)out.reach=source.reach+[14,-6,18,8][d-1];
 return out
}
const weaponBooks=heroes.map((_,h)=>{
 const base=h===2?martial:h===3?machines:firearms;
 const book=base.slice(0,10);
 for(let g=10;g<armCount;g++)book.push(evolveArm(h,g,base));
 return book
});
martial.push(...weaponBooks[2].slice(10));
// Current solo designs keep the old family numbers so legacy inventory and
// the paired game can continue using their original weapon definitions.
const dojoIds=[4,0,3,1,8,10,2,7,11,5,6,12,9,13,14];
const dojoSchool=g=>Math.floor(dojoIds.indexOf(g)/3);
const isDojo=p=>p?.h===2&&!!p.dojo;
const kataWeapons=martial.slice();
for(const [g,name,damage,delay,reach,arc,push,color,desc] of [
 [0,'Кулаки грома',14,.37,59,78,88,'#ffb644','Третий удар вдвое сильнее, отбрасывает, поджигает и оглушает на 0,45 с.'],
 [4,'Лапа Они',20,.48,72,116,53,'#ff853c','Взмах трёх когтей поджигает на 3 с. Удар по горящей цели разносит искру на соседа.'],
 [1,'Змеиный веер',18,.59,85,168,69,'#8ce775','Раскрывается на ходу. Сметает врагов широкой дугой и оставляет на них яд. До 5 доз.'],
 [2,'Яри инея',30,.51,112,0,62,'#74e8ff','Пронзает строй и замедляет на 2 с. Повторный выпад по охлаждённой цели раскалывает лёд.'],
 [5,'Лунный серп',23,.55,87,142,48,'#c691ff','Катана рассекает толпу. Третий разрез одной цели схлопывает разлом и стягивает врагов.'],
 [9,'Алые синоби',15,.75,78,360,35,'#ff80af','Двое синоби обходят героя с сюрикенами. Заражение передаётся при гибели врага.']
])kataWeapons[g]={key:martial[g].key,name,damage,delay,reach,arc,push,color,desc,count:1};
const dojoExtensions=[
 [3,'pound','Дарума',36,.88,82,95,178,'#ffc253','Молот бьёт в землю. По горящей цели удар выпускает вторую вспышку и оглушает на 0,6 с.'],
 [8,'cross','Парные саи',19,.39,63,106,32,'#a8f878','Встречный удар двух клинков. Каждая доза яда на жертве даёт +4 урона. Вторая рука оставляет дозу.'],
 [10,'chain','Кусаригама',29,.70,113,135,82,'#bcff53','Серп на цепи подтягивает врага и передаёт его яд ближайшему соседу. Если яда нет, оставляет дозу.'],
 [7,'axe','Северная секира',27,.79,88,161,139,'#9eeaff','Разрубает лёд широким взмахом. Если поймала замедленного врага, замораживает его соседей.'],
 [11,'umbrella','Зонт метели',18,.71,71,150,93,'#66cfff','Раскрывшись, морозит врагов и ловит один снаряд. Перехват восстанавливает 3 здоровья.'],
 [6,'mirror','Зеркало ночи',23,.79,74,360,21,'#c695fc','Тёмный диск стягивает врагов со всех сторон. За три цели с разломом даёт 0,5 с защиты, раз в 4 с.'],
 [12,'disc','Колесо затмения',17,.96,116,0,24,'#a28afe','Кольцо прорезает строй и возвращается. На обратном пути схлопывает уже открытый разлом.'],
 [13,'mask','Маска тэнгу',29,.61,78,96,58,'#ff7798','Маска впивается в цель. Укус носителя спор лечит на 3 раз в 2 с и заражает следующего врага.'],
 [14,'ink','Кисть скверны',22,.66,84,172,28,'#ff59b1','Кисть заражает целую дугу. Три и более задетые цели выпускают споровый взрыв.']
];
for(const [g,key,name,damage,delay,reach,arc,push,color,desc] of dojoExtensions)
 kataWeapons[g]={key,name,damage,delay,reach,arc,push,color,desc,count:1};
const dojoArm=(p,g)=>isDojo(p)?kataWeapons[g]:martial[g];
const dojoGear=s=>dojoIds[s*3];
const dojoChoice=g=>dojoIds.includes(g)?g:dojoGear(schoolOf(2,g))??0;
// The advancing edge of the slash is shared by hit detection and art.
const sweepProgress=(g,u)=>{
 const a=g===9?.18:g===0||g===2?.31:.205,b=g===9?.89:g===0||g===2?.42:.64;
 const t=clamp((u-a)/(b-a),0,1);return t*t*(3-2*t)
};
const sweepSign=w=>w.n%2?1:-1;
const sweepAngle=(w,u)=>{
 const g=w.g,reach=kataWeapons[g].arc*Math.PI/180;
 return sweepSign(w)*((g===9?Math.PI*1.38:reach)*(sweepProgress(g,u)-(g===9?.25:.5)))
};
const dojoArc=g=>g===1||g===4||g===5||g===7||g===8||g===9||g===10||g===14;
const dojoEdge=g=>g===9?.18:g===12?.16:dojoArc(g)?.205:g===3?.44:.36;
const dojoEnd=g=>g===9?.89:g===12?.83:dojoArc(g)?.64:dojoEdge(g);
const discPhase=u=>Math.sin(Math.PI*clamp((u-.16)/.67,0,1));
const slotLimit=p=>p.armory&&p.rush?6:8;
const mastery=(path,s,h)=>s<0?0:(path?.[byLine(h,s*2,0)]||0)+(path?.[byLine(h,s*2+1,0)]||0);
machines.push(...weaponBooks[3].slice(10));
// The first five fire blueprints and the poison vent keep existing save
// ids. LAN uses the previous chassis tuning for this solo workbench.
const legacyMounts=machines.slice();
for(const [g,program,name,damage,delay,reach,count,color,desc] of [
 [15,'drake','Фитиль',17,.94,152,4,'#ff8c34','Дышит веером огня в четыре такта. Второе дыхание · гибель врага от выдоха продлевает его на такт, до двух раз.'],
 [13,'hammer','Горн',74,1.04,148,1,'#ff6331','Разбивает землю молотом. Закалка · за удар по трём врагам даёт щит в 2 ед. за каждые 50 здоровья, до 12. Раз в 3 с.'],
 [25,'lens','Маяк',17,.205,255,1,'#ffe46c','Держит луч на одной цели. Сквозной свет · с третьего импульса луч пробивает строй и снимает одну бронепластину.'],
 [23,'jelly','Физалия',28,1.08,206,3,'#ff7c9d','Три бомбы прилипают к врагам и взрываются через 0,75 с. Катализ · на отравленной цели вспыхивает облако, обжигая всю группу.'],
 [35,'rayfish','Жароскат',39,1.06,205,2,'#ff9853','Пролетает сквозь врагов и возвращается. Дожиг · на обратном пути сразу наносит весь оставшийся урон своего ожога.'],
 [10,'smoker','Дымник',54,.86,158,1,'#a9df4d','Выпускает едкое облако вокруг себя. Конденсат · за каждую дозу яда на цели вспышка получает ещё 3 урона.']
]){
 const def={...machines[g],name,damage,delay,reach,count,color,desc,program};
 machines[g]=weaponBooks[3][g]=def
}
// Five main designs per school, followed by three late elemental hybrids.
// The original slot is permanent. A program controls both the weapon and
// all of its stationary, heavy and mirrored mounts.
const deepWorkshop=[
 [11,'eel','Мурена',55,.71,177,'Кусает цель и перескакивает на следующую, перенося до трёх доз яда.'],
 [20,'urchin','Морской ёж',48,.83,187,'Бьёт иглами в восемь сторон. Ближние враги получают двойную дозу.'],
 [21,'fang','Крылатка',80,1.05,238,'Пробивает ряд шипом. С каждой отравленной целью набирает +6 урона, до +30.'],
 [30,'pump','Капельник',35,.48,192,'Нагнетает яд в одну цель. Пятая доза лопается и лечит на 4, не чаще раза в 3 с.'],
 [17,'floe','Айсберг',57,.90,188,'Ледяная плита бьёт по площади. В центре примораживает обычных врагов на 0,6 с.'],
 [12,'narwhal','Нарвал',72,.91,247,'Копьё пробивает ряд. От уже замедленных целей летят осколки в двух соседей.'],
 [27,'shell','Щитник',46,.78,148,'Морозит всех вокруг и разрушает ближайший вражеский снаряд.'],
 [22,'penguin','Гагарка',29,.37,199,'Три снежка в одну цель разбивают лёд и оглушают на секунду.'],
 [37,'comet','Хвост кометы',61,1,215,'Метель расходится веером. Добивание замедленного врага продлевает холод на соседях.'],
 [19,'anchor','Якорь впадины',59,.91,185,'Удар якоря стягивает врагов. В центре вдвое быстрее накапливаются разломы.'],
 [16,'clam','Раковина',70,1.03,181,'Захлопывается на цели. Повторное сжатие игнорирует пластину и дробит броню.'],
 [29,'octo','Затвор',38,.68,173,'Связывает три цели. Если они уже отмечены Бездной, стягивает их в треугольник.'],
 [26,'angler','Удильщик',76,.98,230,'Гарпун цепляет противника и подтягивает к приманке. Чем дальше цель, тем сильнее удар.'],
 [39,'moon','Чёрная луна',48,.80,190,'Выталкивает врагов из центра. По краю орбиты наносит второй удар.'],
 [14,'plankton','Огонёк',42,.66,185,'Споры скачут от одной цели к другой. Уже заражённая цель продлевает цепочку.'],
 [18,'lantern','Светляк',32,.42,225,'Помечает жертву. Каждое четвёртое попадание выращивает вокруг неё три очага.'],
 [24,'coral','Полип',46,.78,143,'Пульсирует по кругу. Три заражённые цели лечат на 3, раз в 4 с.'],
 [28,'star','Звезда рифа',52,.86,190,'Выбрасывает пять лучей. Смерть цели передаёт заражение до четырёх раз.'],
 [34,'gill','Жабры',59,.87,176,'Поглощают споры в конусе. За каждого носителя дают +4 урона, до +24.'],
 [33,'kiln','Серный котёл',55,.88,175,'Жар и яд. Огненный выброс оставляет на отравленных целях до трёх новых доз.'],
 [45,'steam','Паровая арка',56,.84,193,'Жар и холод. Кипяток прошивает ряд и сбивает один снаряд на пути.'],
 [43,'flare','Коронограф',72,1.1,213,'Жар и Бездна. Вращающийся разлом собирает цели и поджигает их в центре.'],
 [31,'mist','Роса рифа',46,.79,166,'Яд и холод. Разлетается ледяным аэрозолем вокруг героя и оружия.'],
 [40,'siphon','Сифон',65,.94,210,'Яд и Бездна. Сливает дозы яда ближайших врагов в одну цель.'],
 [41,'viper','Сороконожка',44,.78,181,'Яд и заражение. Каждая отравленная жертва заражает соседа. До четырёх за залп.'],
 [32,'brinicle','Ледяной палец',66,1.02,205,'Холод и Бездна. Разлом примораживает цели в узкой полосе поперёк удара.'],
 [47,'drift','Снежная плесень',48,.81,165,'Холод и заражение. Заражает вокруг цели, за каждого носителя +2 к щиту, до 10.'],
 [42,'geysers','Пара гейзеров',58,.88,194,'Холод и жар. Два выброса бьют в цель и за её спину. Повторный удар слабее.'],
 [36,'reef','Рифовая пасть',64,.93,192,'Бездна и заражение. Поглощает споры, чтобы сразу схлопнуть одну метку разлома.'],
 [49,'sun','Красное смещение',44,.73,181,'Бездна и жар. Линия огня связывает цель и двух самых далёких от неё соседей.'],
 [46,'probe','Чёрный курильщик',54,.85,161,'Бездна и яд. Вращает вокруг себя облако. Каждая доза яда усиливает притяжение.'],
 [38,'flies','Рой искр',45,.67,177,'Заражение и жар. Горящий носитель выпускает до трёх огненных спор.'],
 [44,'anemone','Актиния',51,.78,156,'Заражение и яд. Захватывает до шести целей щупальцами и переносит яд с первой.'],
 [48,'prism','Призма льда',65,.95,240,'Заражение и холод. Луч разветвляется надвое за первой целью.']
];
for(const [g,program,name,damage,delay,reach,desc] of deepWorkshop){
 const d=machines[g];
 machines[g]=weaponBooks[3][g]={...d,program,name,damage,delay,reach,count:1,desc}
}
const hybridsBySchool=[[33,45,43],[31,40,41],[32,47,42],[36,49,46],[38,44,48]];
const partnerOf=g=>{
 const s=schoolOf(3,g),index=hybridsBySchool[s].indexOf(g);
 return index<0?-1:(s+index+1)%5
};
const deviceDef=(p,g)=>p?.solo===false?legacyMounts[g]:p?.armory?fieldBooks[3][g]:machines[g];
const gunBooks=weaponBooks.map((rack,h)=>rack.map((d,g)=>{
 const f=familyOf(g),v=guns[f];if(g<10||h===2||h===3)return v;
 const speed=Math.round(v[4]*[1,1.18,.94,1.12,.9][d.depth]);
 return [d.name,d.damage,d.delay,d.count,speed,v[5],v[6],d.color,d.desc]
}));
const gunSpec=(h,g)=>gunBooks[h][g];
// New solo equipment lives at stable IDs. Pre-2.6 runs and LAN keep their
// original fifty-entry racks and never run the loadout passives below.
const rushKit=p=>!!(p.armory&&p.rush);
const gunIds=[0,3,10,1,6,11,7,2,12,5,9,13,4,8,14];
const dockIds=[15,13,23,10,20,30,17,12,27,19,29,16,18,24,28];
const soloIds=[gunIds,[],dojoIds,dockIds,gunIds];
const kitSlot=(h,g)=>soloIds[h].indexOf(g);
const kitSchool=(h,g)=>Math.floor(kitSlot(h,g)/3);
const gearFor=(h,s,i=0)=>soloIds[h][s*3+i];
const soloChoice=(h,g)=>soloIds[h].includes(g)?g:h===3&&!g?dockIds[0]:gearFor(h,Math.max(0,schoolOf(h,g)||0))??0;
const fieldWeapons=[
 // id, name, damage, delay, projectiles, speed, pierce, area, passive action
 [0,'Жар-птица',13,.16,1,580,0,0,'Каждый третий выстрел оставляет ожог. Пули пробивают горящих врагов.'],
 [3,'Самовар',46,.85,1,370,0,71,'Граната поджигает. Взрыв по горящей цели разбрасывает угли на соседей.'],
 [10,'Горыныч',9,.29,3,350,1,0,'Выпускает три короткие струи пламени. От контакта с ядом вспыхивает облако.'],
 [1,'Гремучая соль',11,.68,7,470,0,0,'Залп дроби оставляет две дозы яда. Дробь добивает накопивших пять доз.'],
 [6,'Крапива',7,.09,1,520,0,0,'Каждая четвёртая игла отравляет. За каждую дозу яда цель получает +2 урона.'],
 [11,'Болотная дудка',26,.65,2,416,0,0,'Самонаводящиеся дротики оставляют яд. Повторное отравление переходит к соседу.'],
 [7,'Вьюга',21,.33,1,660,1,0,'Криолуч замедляет две цели. Третье попадание по замедленной цели примораживает её.'],
 [2,'Белая ночь',73,.71,1,960,4,0,'Пуля пронзает строй. По замедленным врагам выбивает осколки в соседей.'],
 [12,'Снежный ком',37,.76,1,305,2,0,'Катится сквозь три цели и морозит их. С каждой встречей растёт и бьёт на 14 сильнее.'],
 [5,'Омут',24,.42,1,450,1,33,'Заряд пробивает две цели и стягивает врагов. Третья метка схлопывает разлом.'],
 [9,'Кольца ночи',39,.65,1,328,5,0,'Диск возвращается. Обратный удар по цели с разломом ставит ещё две метки.'],
 [13,'Чёрный колокол',40,.88,1,330,0,62,'Звон собирает толпу в одной точке. Разлом на жертве расширяет взрыв на 32.'],
 [4,'Лихорадка',27,.53,1,625,0,0,'Ток скачет к двум соседям и заражает их. От носителя перескакивает ещё дальше.'],
 [8,'Близнецы',12,.31,2,550,0,0,'Первый ствол заражает. Второй лечит на 2 при попадании по носителю раз в 1,5 с.'],
 [14,'Царь-гриб',32,.77,1,359,0,44,'Семя расцветает в три побега при встрече с заражённым. Раз в 0,7 с.']
];
const columnWeapons=[
 [0,'Барсук',14,.16,1,565,0,0,'Танк поджигает каждой четвёртой очередью. Эскорт добивает горящую цель.'],
 [3,'Гром',48,.84,1,364,0,70,'Ракетная батарея поджигает цель. По метке ракета ищет врага сама.'],
 [10,'Саламандра',8,.31,3,380,1,0,'Огнемёт на гусеницах испаряет яд. Над отравленной целью вспыхивает облако.'],
 [1,'Броневик',11,.65,7,461,0,0,'Залп из семи дробин отравляет. По уже отмеченной цели даёт ещё одну дозу.'],
 [6,'Шершень',7,.086,1,525,0,0,'Вертолёт отравляет каждой четвёртой пулей. Бьёт сильнее за каждую дозу.'],
 [11,'Скорпион',25,.64,2,438,0,0,'Паук ищет две цели ракетами с ядом. По отравленной жертве травит соседа.'],
 [7,'Полюс',23,.34,1,638,1,0,'Снегоход охлаждает цели. Эскорт по холодной цели иногда останавливает её.'],
 [2,'Рельс',73,.69,1,927,4,0,'Рельсотрон пробивает строй и раскалывает лёд в осколки.'],
 [12,'Торос',38,.78,1,307,2,0,'Корабль выпускает ледяной таран. Пробивает трёх и наращивает урон по пути.'],
 [5,'Сокол',26,.43,1,440,1,33,'Штурмовик метит Бездной. Третья метка стягивает врагов и взрывается.'],
 [9,'Пила',42,.67,1,339,5,0,'Гусеничный резак возвращает свои диски. Попадание на возврате схлопывает метку.'],
 [13,'Гравитон',41,.88,1,333,0,60,'Гравитационная пушка собирает врагов под огонь колонны. Разлом увеличивает область.'],
 [4,'Катушка',28,.52,1,617,0,0,'Катушка превращает молнию в цепочку заражения. Дальность цепи растёт от спор.'],
 [8,'Стриж',12,.31,2,547,0,0,'Истребитель заражает из первой пушки. Вторая лечит на 2 от носителя раз в 1,5 с.'],
 [14,'Шмель',34,.80,1,340,0,46,'Бомбардировщик рассеивает споры. По носителю три осколка летят в соседей раз в 0,7 с.']
];
const fieldBooks=weaponBooks.map((rack,h)=>h===2?kataWeapons:rack.slice());
// Balance per pulse, including coverage and simultaneous fixed mounts.
// Keep the original machine table intact for saves using the previous kit.
const dockDamage=[9,56,28,14,31,35,39,72,21,34,24,70,24,30,40];
dockIds.forEach((g,i)=>{fieldBooks[3][g]={...machines[g],damage:dockDamage[i]}});
const fieldSpecs=gunBooks.map(row=>row.slice());
for(const [h,list] of [[0,fieldWeapons],[4,columnWeapons]]){
 for(const [g,name,damage,delay,count,speed,pierce,blast,desc] of list){
  const color=schools[kitSchool(h,g)][1];
  fieldBooks[h][g]={g,name,damage,delay,count,color,desc};
  fieldSpecs[h][g]=[name,damage,delay,count,speed,pierce,blast,color,desc]
 }
}
const armDef=(p,g)=>p.armory?fieldBooks[p.h][g]:p.h===3?deviceDef(p,g):p.h===2?dojoArm(p,g):arsenal(p.h)[g];
const shotSpec=(p,g)=>p.armory?fieldSpecs[p.h][g]:gunSpec(p.h,g);
const supportTraits={
 guard:['Броня от здоровья','guard',1],blade:['+4 к уклонению','evade',4],vigor:['+22 к запасу HP','hp',22],
 haste:['+6 к темпу атак','haste',6],scope:['+24 к дальности','range',24],pace:['+7 к скорости движения','pace',7],
 skill:['−0,8 с ожидания умения','skillTime',.8],leech:['+7 к шансу вампиризма','drain',7],
 toxic:['+3 к урону яда','poison',3],bloom:['+3 к урону заражения','blight',3],fire:['+2 к урону огня','fire',2],
 ice:['+3 к урону льда','ice',3],void:['+5 к урону Бездны','void',5],regen:['+1 HP в секунду','regen',1],
 critical:['+5 к шансу крита','crit',5],burden:['+1 HP/с за 180 HP','healing',1],armor:['+4 к броне','armor',4],
 shield:['+1 к защите от удара','shell',1],heal:['+4 HP при использовании умения','castHeal',4],
 range:['+12 к сбору','pickup',12],aim:['+8 к удаче','luck',8]
};
const supportByHero=[
 'haste vigor fire toxic pace leech armor critical ice void blade skill bloom regen aim','',
 'fire vigor guard toxic blade leech critical ice heal blade shield void pace regen bloom',
 'fire guard vigor toxic critical leech ice scope armor void skill shield haste burden bloom',
 'armor guard fire toxic haste leech ice critical vigor void blade skill bloom pace heal'
].map(row=>row.split(' '));
const supportKey=(h,g)=>supportByHero[h][kitSlot(h,g)];
const armPerk=(h,g)=>supportKey(h,g)==='guard'?'+1 к защите от удара за 90 HP':supportTraits[supportKey(h,g)]?.[0]||'';
const siblingId=(h,g)=>{const n=kitSlot(h,g);return gearFor(h,Math.floor(n/3),(n+1)%3)};
const passiveNames=[
 ['titan','Сердце великана','Сразу даёт запас HP. Каждые 10 убийств он растёт, вплоть до 750 убийств.','honeyCore'],
 ['mass','Тяжёлый удар','Запас HP усиливает весь урон.','life'],
 ['sap','Живая вода','Чем выше максимум HP, тем быстрее регенерация.','freshFlask'],
 ['fang','Клык упыря','Часть нанесённого урона возвращается здоровьем.','leech'],
 ['blood','Кровавый разгон','Лечение и вампиризм накапливают урон.','medallion'],
 ['scar','Красная черта','Чем меньше HP осталось, тем выше урон и вампиризм.','heartcore'],
 ['wind','На острие','Бонус к уклонению. Чем выше уклонение, тем чаще атаки.','trailShoes'],
 ['counter','Ответ тени','Уклонение выпускает круговой удар. Его сила зависит от шанса уклонения.','soap'],
 ['plating','Стальная воля','Дополнительная броня. Защита усиливает урон.','armor'],
 ['choir','Пять печатей','Каждая разная стихия в арсенале усиливает стихийный урон.','echo'],
 ['pest','Катализатор','Урон растёт за каждый разный эффект на цели.','vial'],
 ['twins','Единство','Пары и тройки оружия одной стихии разгоняют весь урон.','amplify'],
 ['sight','Сердце охотника','Растёт шанс крита. Чем он выше, тем сильнее крит.','crit'],
 ['stride','С разбега','Скорость передвижения усиливает удары на бегу.','speed'],
 ['rally','Боевой клич','Больше оружия — чаще умение. После умения растёт темп атак.','hourHand']
];
const passiveByKey=Object.fromEntries(passiveNames.map((r,i)=>[r[0],i]));
const traitUnits=[1,1.35,1.8,2.45,3.3];
const traitLevel=(p,k)=>p.forceKit?.[k]||0;
const traitAmp=points=>Math.sqrt(Math.max(0,points));
function refreshKit(p){
 if(!p.armory)return;
 const values=p.forceKit={},types=[0,0,0,0,0],seen=new Set(),m=p.mods;
 for(const {g} of p.ws){
  if(seen.has(g)||kitSlot(p.h,g)<0)continue;
  seen.add(g);types[kitSchool(p.h,g)]++;
  const [,stat,n]=supportTraits[supportKey(p.h,g)];
  m[stat]=(m[stat]||0)+n
 }
 values.elements=types.filter(Boolean).length;
 values.schools=types;
 values.pairs=types.reduce((v,n)=>v+n*(n-1)/2,0);
 for(const r of p.traits||[])values[passiveNames[r.id][0]]=traitAmp(r.points);
 if(values.wind)m.evade=(m.evade||0)+6*values.wind;
 if(values.plating)m.armor=(m.armor||0)+8*values.plating;
 if(values.sight)m.crit=(m.crit||0)+9*values.sight;
 if(values.stride)m.pace=(m.pace||0)+7*values.stride;
 if(values.choir)m.elem=(m.elem||0)+9*values.choir*values.elements
}
const giantLife=(p,t=traitLevel(p,'titan'))=>Math.floor(t*(40+Math.min(150,2*Math.floor((p.kills||0)/10))));
const woundFactor=p=>clamp(1-p.hp/maxhp(p),0,1);
const traitPower=(p,k,t=traitLevel(p,k))=>{
 if(!t)return 0;
 const mounted=p.forceKit||{};
 switch(k){
 case 'mass':return Math.min(200,t*maxhp(p)/10);
 case 'blood':return Math.min(65*t,(p.bloodFed||0)*t*.18);
 case 'scar':return 65*woundFactor(p)*t;
 case 'twins':return (mounted.pairs||0)*10*t;
 case 'stride':return p.motion>.35?Math.max(0,moveSpeed(p)-120)*.32*t:0;
 case 'plating':return (shieldPct(p)+Math.max(0,flatGuard(p))*3)*.86*t;
 default:return 0
 }
};
function buildPower(p){
 if(!p.traits?.length)return 0;
 let total=0;
 for(const v of p.traits)total+=traitPower(p,passiveNames[v.id][0]);
 return total
}
const traitRegen=(p,t=traitLevel(p,'sap'))=>t?Math.min(24,maxhp(p)*t/64):0;
const traitCooldown=(p,t=traitLevel(p,'rally'))=>Math.min(4,(p.ws?.length||0)*t*.32);
const traitLeech=p=>.018*traitLevel(p,'fang')+(traitLevel(p,'scar')?.027*traitLevel(p,'scar')*woundFactor(p):0);
const traitLeechLimit=p=>Math.max(4,maxhp(p)*.085);
const dodgeBurst=(p,t=traitLevel(p,'counter'))=>Math.round(t*(24+2*dodgePct(p)));
const targetMarks=e=>Number(e.fire>0)+Number(e.poison>0)+Number(e.ice>0)+Number(e.void>0)+Number(e.blight>0);
const canUseWeapon=(p,g)=>Number.isInteger(g)&&g>=0&&g<armCount&&
 (p.armory?soloIds[p.h].includes(g):g<10||(p.path?.[familyOf(g)]||0)>=designDepth(g));
const arsenal=h=>weaponBooks[h];
const armLabel=h=>h===2?'Ближний бой':h===3?'Инженерные установки':'Оружие';
const handHeld=(p,i)=>!p.convoy&&p.h!==3&&(p.h===2||p.mount===0)&&i===0;
const stanceGuard=p=>p.h===2&&p.mount===1?12:0;
const rackTempo=p=>p.h===2&&p.mount===0?15:0;
// Double the final, rounded radius for all ten player weapons. Rival shadows
// retain the listed base reach. Preview and combat share the same calculation.
const strikeRadius=(reach,stance,bonus=0)=>2*Math.round((reach+clamp(bonus*.12,-6,16))*(stance===2?1.18:1));
// A school forks after its first weapon. Elemental bonuses apply once per
// damage tick, while tuning belongs to weapons of this school only.
const schoolDamage=[1,1,2,6,2];
const damageSchool={fire:0,poison:1,ice:2,void:3,blight:4};
const schoolHit=(p,kind)=>{
 const s=damageSchool[kind];return s===undefined?0:(p.it?elementalPower(p,s):(p.study?.[s*2]||0)*schoolDamage[s])
};
const tuning=(p,g)=>p.armory?(p.study?.[kitSchool(p.h,g)*2+1]||0):g<10?0:p.study?.[schoolOf(p.h,g)*2+1]||0;
const calibration=(p,g)=>{
 const d=armDef(p,g);
 return (p.armory?Math.ceil(mastery(p.path,kitSchool(p.h,g),p.h)/2):0)+tuning(p,g)*2*d.delay/d.count
};
const meleeRange=(p,w)=>strikeRadius(dojoArm(p,w.g).reach,p.mount,attr(p,'range'))+6*tuning(p,w.g);
const armBase=(p,w,bonus=0)=>{
 const v=armDef(p,w.g),rank=v.damage*(rushKit(p)?rushPower[w.r]:gpower(w.r))+(p.temper||0)*2+attr(p,'ranged')+calibration(p,w.g);
 if(p.h===2)return (rank+attr(p,'melee')*.35)*(1+bonus)+p.it.pierce;
 return p.h===3?rank*engineering(p,bonus)*sentryPower(p):rank*(1+bonus)
};
const specialRack=h=>h===2||h===3;
const items=[
 // key,name,effect,cost,max,rarity,modifiers
 ['power','Порох','+0,5 к урону оружия',18,15,0],
 ['rate','Турбина','−4 мс между атаками',19,10,0],
 ['crit','Прицел','Крит за 32 заряда. Каждая копия даёт 1 заряд за атаку',16,8,0],
 ['force','Острый коготь','+3 урона при критическом попадании',18,9,1],
 ['speed','Кеды','+6 ед. скорости бега в секунду',15,6,0],
 ['life','Большое сердце','+25 к здоровью и лечение на 25',18,12,0],
 ['armor','Панцирь','Поглощает 1 урона от удара. Минимум 1 урона проходит',23,6,0],
 ['regen','Тёплое молоко','+1 здоровья каждые 2 с',19,8,0],
 ['mag','Магнит','+55 к радиусу сбора добычи',14,6,0],
 ['skill','Секундомер','−0,35 с базового ожидания способности',20,8,0],
 ['pierce','Сердечник','Пуля пробивает ещё одного врага',34,4,1],
 ['multi','Раздвоитель','+1 снаряд. Урон залпа растёт на 8% за копию и делится между всеми снарядами',62,2,3],
 ['blast','Фугас','+5 к радиусу взрыва',21,6,0],
 ['shock','Грозовая цепь','Молния на 16 урона за 16 зарядов. Каждая копия даёт 1 заряд за попадание',27,5,1],
 ['fire','Напалм','Поджог на 3 с за 12 зарядов. Каждая копия даёт 1 заряд за попадание',21,5,0],
 ['leech','Клык','Каждые 10 убийств лечат на 1 за копию',26,4,1],
 ['aura','Кольцо огня','Раз в 2 с обжигает ближайших врагов',29,6,1],
 ['orbit','Спутник','Вращающееся вокруг героя лезвие',32,5,1],
 ['frag','Детонатор','Взрыв за 16 зарядов. За копию +4 к базовым 19 урона и 1 заряд за убийство',27,5,1],
 ['frost','Вечный лёд','Холод на 2 с за 12 зарядов. Каждая копия даёт 1 заряд за попадание',19,5,0],
 ['drone','Мини-дрон','Ещё один летающий помощник',38,3,1],
 ['shield','Купол','Блокирует один удар каждые 14 с. Улучшения сокращают перезарядку',28,5,1],
 ['xp','Кристалл','+1 опыта за каждые 12 находок с опытом',18,6,0],
 ['gold','Копилка','+1 монета за каждые 10 находок с монетами',15,6,0],
 ['luck','Счастливый ус','Уклонение за 20 зарядов. Каждая копия даёт 1 заряд за входящую атаку',24,5,1],
 ['fin','Палач','+2 урона по громилам, вожакам, боссам и элите',17,8,1],
 ['heal','Аптечка','Восстанавливает 45 здоровья',11,9999,0],
 ['star','Сверхновая','Каждый 8-й выстрел запускает взрывной снаряд',54,4,3],
 ['rage','Последний шанс','+2 к урону оружия при здоровье ниже половины',18,5,1],
 ['nova','Контрудар','При получении урона срабатывает импульс',22,5,1],
 ['shell','Скоростной патрон','+36 ед. скорости полёта снарядов в секунду',14,4,0],
 ['mech','Редуктор','+1 к урону турелей, дронов, питомцев и мин',17,8,0],
 ['ric','Рикошет','Рикошет за 12 зарядов. Каждая копия даёт 1 заряд за попадание',27,5,2],
 ['mint','Снежная буря','Раз в 6 с вызывает волну холода',29,6,1],
 ['heart','Запасная жизнь','Раз за забег вернись с половиной здоровья и щитом на 3 с. Расходуется',58,1,4],
 ['boom','Гранатомёт','Автограната каждые 4 с. Улучшения повышают урон',35,6,2],
 // New keys stay at the end. Saved loot tables and LAN choices use these indices.
 ['venom','Жало бездны','Отравление на 3 с за 11 зарядов. +1 заряд за попадание за копию. До 5 доз яда',24,4,0],
 ['gills','Жабры титана','Поглощает 1 урона за каждого отравленного врага рядом, до 3. При ранении выпускает яд',32,1,1],
 ['sludge','Бочка с тиной','Каждое 5-е убийство оставляет ядовитую лужу на 3 с. Уровень усиливает яд',30,3,1],
 ['skates','Огнеролики','На бегу −5 мс между атаками',22,3,1],
 ['anchor','Чугунный якорь','+1 к урону оружия после 0,6 с без движения',21,3,1],
 ['cracker','Хлопушка','Каждая 5-я находка в бою взрывается на 14 урона за уровень',28,3,1],
 ['vault','Золотой краб','+5 монет перед новой волной, если накоплено хотя бы 30',29,1,1],
 ['stasis','Часы полярника','Способность замораживает врагов поблизости на 2 с и замедляет боссов',57,1,3],
 ['echo','Эхо глубин','Каждый 4-й залп повторяется через 0,18 с с 10% урона за уровень',58,2,3],
 ['quartz','Хрупкий кварц','+2 урона по замедленным и замороженным целям. Каждый 5-й залп охлаждает',23,3,1],
 ['sentry','Запасной ствол','При активации способности ставит ещё одну турель на 7 с за уровень',59,2,3],
 ['urchin','Морской ёж','При ранении выпускает 10 пробивных игл. Урон игл растёт с уровнем',22,4,1],
 ['compass','Лунный компас','Каждые 8 с притягивает добычу со всей арены. Ещё +1 опыта за каждые 16 находок с опытом',26,1,1],
 ['voucher','Золотой билет','Первое обновление витрины в каждом магазине бесплатно',17,1,0],
 // 50–69. Everyday equipment. Last column changes the same stats as training.
 ['plush','Мягкая набивка','+18 к здоровью, −3 ед. скорости бега в секунду',14,4,0,{hp:18}],
 ['tea','Иван-чай','+0,8 здоровья в секунду, −5 к дальности',15,4,0,{regen:.8,range:-5}],
 ['straw','Трубочка','+1 здоровья за каждые 18 попаданий, −2 монеты за волну',17,4,0,{harvest:-2}],
 ['match','Копчёный фитиль','+1 к урону стихий, −3 к здоровью',15,4,0,{hp:-3}],
 ['ram','Лапа боксёра','Удар лапой раз в 1,2 с. +12 к урону вблизи',17,6,0,{melee:12}],
 ['pin','Булавка','+1 к урону каждой пули, +3 мс между атаками',17,5,0,{ranged:1}],
 ['fan','Карманный фен','−6 мс между атаками, −4 к дальности',19,5,0,{range:-4}],
 ['mintgum','Мятная жвачка','+2 к урону крита, +10 к дальности',18,4,0,{range:10}],
 ['spring','Заводной ключ','+0,5 к урону механизмов, −2 мс между атаками',17,5,0],
 ['lens','Дальний глаз','+38 к дальности, −3 ед. скорости бега в секунду',16,4,0,{range:38}],
 ['bowl','Железная миска','Поглощает 1 урона от удара, +3 мс между атаками',18,4,0],
 ['soap','Скользкое мыло','+6 ед. скорости бега в секунду. +1 заряд уклонения за входящую атаку, нужно 20',18,4,0],
 ['sock','Гоночный носок','+8 ед. скорости бега в секунду, −6 к дальности',14,3,0,{range:-6}],
 ['clover','Счастливый лист','+18 к удаче. Чаще встречаются редкие находки',15,6,0,{luck:18}],
 ['seed','Монетное семя','+7 монет за волну, −2 к здоровью',16,6,0,{harvest:7,hp:-2}],
 ['pepper','Огненный перец','+1 к урону оружия, −3 к здоровью',19,4,0,{hp:-3}],
 ['hook','Кошкин крюк','Каждая 3-я находка сразу летит к герою',17,1,0],
 ['juice','Сок в пакете','Каждая 8-я находка лечит на 2 за уровень',17,3,0],
 ['fare','Жетон метро','−2 монеты с цены оружия и предметов',18,4,0],
 ['bead','Искра в бусине','Каждая 6-я находка бьёт молнией на 24 урона за уровень',19,4,0],
 // 70–89. Specialised tools, traps and partners.
 ['mine','Мина-липучка','Раз в 4 с оставляет мину. Взрыв наносит 70 урона за уровень',29,4,1],
 ['nurse','Дрон-медик','Восстанавливает 6 здоровья каждые 5 с за уровень',31,3,1],
 ['relay','Криореле','Холод наносит ещё 10 урона за уровень при первом замедлении',26,4,1],
 ['bellows','Кузнечные мехи','Горение наносит ещё 2 урона за каждый такт огня',30,1,1],
 ['wick','Шнур салюта','Когда горящий враг погибает, пламя переходит на соседа в радиусе 95',32,1,1],
 ['ribbon','Алая лента','Каждые 8 убийств критом дают по 1 монете за копию',29,3,1],
 ['pearl','Лунная жемчужина','+0,5 к урону оружия за каждые 20 удачи, до +2 за копию',30,2,1],
 ['boot','Шипованная подошва','Уклонение наносит 55 урона вокруг за уровень и отбрасывает врагов',29,3,1],
 ['pillow','Подушка путника','Уклонение лечит на 4. +1 заряд уклонения за входящую атаку, нужно 20',31,3,1],
 ['coral','Белый коралл','Стоя на месте, восстанавливаешь 2 здоровья в секунду за уровень',27,3,1],
 ['bait','Мешок приманки','+12 монет за волну. В начале каждой волны выходят ещё 4 громилы',27,2,1,{harvest:12}],
 ['nail','Хищный шип','Крит пробивает ещё одну цель. +3 мс между атаками',30,1,1],
 ['pawprint','След охотника','+3 урона по целям с полным здоровьем',26,3,1],
 ['plate','Бронедверь','Поглощает 2 урона от удара после 0,6 с без движения',31,2,1],
 ['acorn','Янтарный орех','+4 к макс. здоровью при каждом новом уровне героя',32,1,1],
 ['rush','Баллон с газом','После ранения +12 ед. скорости бега в секунду на 3 с',25,2,1],
 ['lure','Лисья маска','Метка на 4 с после крита. По отмеченной цели +2 урона',33,1,1],
 ['scale','Шестерня грозы','+1 к урону механизмов за каждые 8 очков силы стихий, до +3',29,1,1],
 ['vial','Густой сироп','Яд складывается до 8 раз и остаётся на цели ещё 2 с',32,1,1],
 ['tongs','Щипцы мастера','При слиянии оружия возвращают 8 монет за уровень',30,3,1],
 // 90–107. Build-defining passives and three linked signal parts.
 ['cannon','Фарфоровая пушка','+2 к урону оружия. Входящий урон выше на 1',43,2,2],
 ['crowd','Громкоговоритель','−1 мс между атаками за каждых 4 врагов в радиусе 200, до −8 мс',46,1,2],
 ['runner','Беговое колесо','+0,5 к урону оружия за каждые 6 ед. дополнительной скорости бега, до +3',39,1,2],
 ['snow','Хрустальный снег','Убийство замедленной цели даёт ледяной взрыв на 38 урона за уровень',42,3,2],
 ['mist','Ядовитый туман','Убийство отравленной цели заражает врагов в радиусе 90',42,1,2],
 ['clock','Тахометр','−1 мс между атаками каждые 2 с, до −8 мс. Ранение сбрасывает бонус',42,1,2],
 ['patch','Аптечный пластырь','+1 здоровья в секунду. Ещё +1, если здоровья меньше половины',42,1,2,{regen:1}],
 ['tide','Отлив','Раз в 5 с ударная волна отбрасывает врагов и наносит 36 урона за уровень',45,3,2],
 ['locker','Копировальная лапа','Даёт вторую копию при покупке предмета, если обе помещаются в лимит. Одноразовая',56,1,3],
 ['gyro','Гиростабилизатор','Стационарные турели и дроны могут наносить критический урон. +3% к шансу крита',60,1,3,{crit:3}],
 ['tower','Грозовой маяк','С начала волны ставит башню. Молния бьёт до 4 целей каждые 1,3 с',61,1,3],
 ['flask','Термошок','Огонь по охлаждённой цели вызывает взрыв на 60 урона раз в секунду',58,1,3],
 ['transmit','Сигнал • Антенна','+22 к дальности и ещё +22 за каждую другую часть «Сигнала»',38,1,2],
 ['amplify','Сигнал • Усилитель','+1 к урону оружия за каждую часть «Сигнала», включая эту',44,1,2],
 ['battery','Сигнал • Батарея','−3 мс между атаками за каждую часть «Сигнала», включая эту',43,1,2],
 ['meteor','Звёздный дождь','Каждое 12-е убийство вызывает 3 взрыва по 55 урона за уровень',60,2,3],
 ['shelling','Мастерская','−1 мс между атаками за каждый вид оружия, до −8 мс',45,1,2],
 ['carrot','Красный маячок','Один раз за волну при здоровье ниже 40% замораживает толпу на 3 с. Боссы замедляются',58,1,3],
 // 108–119. Legendary relics.
 ['press','Звёздный пресс','Перед каждым магазином бесплатно усиливает одно из самых слабых орудий',85,1,4],
 ['abyss','Пасть бездны','Крит снимает 3% текущего здоровья, у сильных врагов 0,3%. Раз в 0,5 с на цель',76,1,4],
 ['ember','Солнечная печь','Горение снимает ещё 1,5% текущего здоровья, у сильных врагов 0,15%. Раз в 0,5 с на цель',75,1,4],
 ['pollen','Золотая пыльца','Вся добыча сразу летит к герою. +20 к удаче',68,1,4,{luck:20}],
 ['salvo','Орган залпа','Каждый 5-й залп выпускает ещё 4 снаряда. Общий урон залпа +10%, делится между снарядами',78,1,4],
 ['phoenix','Алый феникс','Один раз за забег спасает от гибели, возвращает 30% здоровья и взрывается на 200 урона',88,1,4],
 ['crown','Солнечная корона','После каждой волны +2 к здоровью и +0,5% к урону. До 12 срабатываний за забег',71,1,4],
 ['mirrorbot','Робот-двойник','Дрон повторяет атаку сильнейшего оружия с 12% его базовой мощности',87,1,4],
 ['comet','Кометные коньки','На бегу оставляешь огненный след. +5% к скорости бега',69,1,4,{pace:5}],
 ['mantle','Мантия затмения','+6% к уклонению. После уклонения все выстрелы критические в течение 1 с',76,1,4,{evade:6}],
 ['medal','Медаль наставника','+10% к следующим улучшениям характеристик при повышении уровня',80,1,4],
 ['heartcore','Сердце реактора','+60 здоровья. Молния, яд и горение наносят ещё 3 урона',90,1,4,{hp:60}]
];
// The first 120 indices stay stable across 1.x saves. Class drops have a
// physical garment and an effect. Do not infer game mechanics from flavour text.
const oldItemCount=items.length,traditions=['Русские сказки','Немецкие сказки','Японские предания','Глубоководная мастерская','Американские легенды'];
const loreRows=[
 [
  ["Перо Жар-птицы","Светящееся перо в руках Ивана-царевича."],
  ["Заслонка Емели","Печь сама везёт Емелю в город."],
  ["Череп Василисы","Огонь в глазницах черепа на ограде Яги."],
  ["Огненный перст","Чудо-юдо сращивает головы огненным пальцем в «Иване Быковиче»."],
  ["Пест Яги","Яга погоняет ступу пестом в «Василисе Прекрасной»."],
  ["Вода из копытца","Вода из следа превращает Иванушку в козлёнка."],
  ["Склянки ворона","Ворон доставляет волку живую и мёртвую воду."],
  ["Дружина груздей","Грузди дружно идут на войну в сказке «Грибы»."],
  ["Хвоя Морозко","Морозко щёлкает и трещит на еловых ветках."],
  ["Хвост из проруби","Волк ловит рыбу хвостом по совету лисы."],
  ["Лисья льдинка","Тает ледяная избушка лисы из сказки про зайца и петуха."],
  ["Кисельный берег","Молочная река с кисельными берегами укрывает детей от гусей-лебедей."],
  ["Скорлупа Кощея","Кощеева смерть спрятана в яйце внутри утки."],
  ["Блюдце провидицы","Яблочко на серебряном блюдечке показывает дальние края."],
  ["Калинов мост","Переход через Смородину, у которого Иван Быкович встречает чудо-юдо."],
  ["Око Лиха","Сказка о кузнеце и Лихе одноглазом."],
  ["Шляпка боровика","В сказке «Грибы» боровик собирает лесное войско."],
  ["Крошки Колобка","Колобок катится по дороге от одного встречного к другому."],
  ["Саженец Хаврошечки","На месте зарытых косточек коровушки вырастает чудесная яблоня."],
  ["Ботва репки","Вытянуть репку удаётся только длинной цепочкой помощников."]
 ],
 [
  ["Синий огонёк","Солдат достаёт из колодца негасимый синий огонь в сказке братьев Гримм."],
  ["Башмак Румпеля","Румпельштильцхен скачет на одной ноге у костра."],
  ["Хлеб Метелицы","В сказке о госпоже Метелице героиня спасает хлеб из печи и взбивает перины."],
  ["Засов Гретель","Гретель запирает печь с ведьмой в «Гензеле и Гретель»."],
  ["Румяный бочок","Отравлена только красная часть яблока в сказке «Белоснежка»."],
  ["Шип спящей розы","Изгородь из шипов закрывает замок в «Шиповничке» братьев Гримм."],
  ["Три змеиных листка","В сказке братьев Гримм змея оживляет другую змею тремя листьями."],
  ["Зубец королевы","Замаскированная королева дарит Белоснежке отравленный гребень."],
  ["Пух госпожи Хольды","Снег идёт, когда госпожа Хольда взбивает перину."],
  ["Сапожок эльфа","Ночные помощники шьют обувь в сказке Гримм о сапожнике."],
  ["Зимняя земляника","Девочка находит землянику под снегом в «Трёх лесных человечках»."],
  ["Медвежья шуба","Зимний гость у Беляночки и Розочки оказывается заколдованным принцем."],
  ["Мяч из колодца","Золотой мяч падает в глубокий колодец в «Короле-лягушонке»."],
  ["Эхо Лорелеи","Рейнское предание о песне у скалы Лорелей."],
  ["Ключ семи воронов","В сказке Гримм косточка служит ключом к стеклянной горе."],
  ["Пояс портняжки","Портняжка вышивает на поясе напоминание о семи поверженных мухах."],
  ["Семена рапунцеля","В сказке Гримм отец Рапунцель забирается за салатом в огород колдуньи."],
  ["Гамельнская дудка","Пёстрый крысолов ведёт крыс за собой по улицам Гамельна."],
  ["Горшочек каши","У братьев Гримм каша переливается за край заколдованного горшочка."],
  ["Бременский хор","Четверо животных пугают разбойников в «Бременских музыкантах»."]
 ],
 [
  ["Кремень Кати-кати","В сказке о горе Кати-кати за спиной тануки высекают искры."],
  ["Лисьи огни Одзи","По преданию, под Новый год лисы собирались у дерева в Одзи."],
  ["Перечная мазь","В той же сказке жгучий перец попадает на обожжённую спину."],
  ["Пепел цветения","В сказке о старике Ханасака зола заставляет зацвести голые ветви."],
  ["Осколок Насу","По легенде, скала Сэссё-сэки источала ядовитые испарения."],
  ["Шаг сороконожки","Легенда о Хидэсато рассказывает об огромной горной сороконожке."],
  ["Восьмая кадка","Восемь чанов помогли усыпить восьмиглавого змея Ороти."],
  ["Молот Гэнно","В легенде монах Гэнно разбил гибельную скалу на три части."],
  ["Вздох Юки-онны","В сказании о снежной женщине дыхание выглядит как белый дым."],
  ["Шляпа Дзидзо","В зимней сказке старик укрывает от снега шесть каменных фигур."],
  ["Журавлиный шёлк","В сказке о благодарном журавле ткань соткана из собственных перьев птицы."],
  ["Маска Намахагэ","В зимнем обряде на полуострове Ога носят грозные маски и соломенные плащи."],
  ["Блюдце Окику","Призрак у колодца Химэдзи вновь и вновь насчитывает девять тарелок."],
  ["Ларец Урасимы","Рыбак Урасима получает запретную шкатулку, хранящую тайну ушедших лет."],
  ["Гребень Ёми","В мифе об Идзанаги зубец гребня освещает подземное царство Ёми."],
  ["Жемчуг отлива","В японских преданиях парные драгоценности повелевают морскими приливами."],
  ["Зонт на одной ноге","В японском фольклоре старые зонты могут оживать и пускаться в пляс."],
  ["Чешуйка Амабиэ","Согласно поверью, рисунок морского существа Амабиэ служил оберегом."],
  ["Алая печать","В Японии красным оберегам приписывали силу отгонять духа оспы."],
  ["Кисть Сёки","Сёки, герой китайских преданий, в Японии известен как укротитель демонов."]
 ],
 [
  ["Чёрный курильщик","Подводная труба над горячим источником выбрасывает тёмную струю."],
  ["Клапан продувки","Сброс давления в контуре подводного аппарата."],
  ["Термопара","Датчик у края горячего источника следит за перепадом температур."],
  ["Шлаковый ковш","У жерла оседают твёрдые частицы из горячей струи."],
  ["Рассол впадины","В донной котловине плотный рассол скапливается под обычной морской водой."],
  ["Донный сифон","Всасывающую трубку держит манипулятор подводного робота."],
  ["Солевой осадок","Во льду полярных морей остаются карманы концентрированного рассола."],
  ["Кассета сорбента","Сменный фильтр в замкнутом контуре батискафа."],
  ["Ледяной палец","Из-под морского льда вниз растёт полая ледяная трубка."],
  ["Полярный буй","Дрейфующий прибор всплывает и измеряет температуру по пути."],
  ["Холодный затвор","Створки шлюза сходятся под давлением глубины."],
  ["Ледовый трал","Буксируемая сеть ловит обломки льда."],
  ["Глубиномер","Давление воды выдаёт глубину погружения."],
  ["Фонарь удильщика","Глубоководная рыба приманивает добычу огоньком над пастью."],
  ["Эхолот впадины","Активный сонар улавливает отражённый звуковой импульс."],
  ["Грузовая лебёдка","Кабельный барабан соединяет глубоководный аппарат с кораблём."],
  ["Обросший болт","На погружённых частях судов скапливаются морские наросты."],
  ["Морской снег","Мелкие хлопья медленно опускаются сквозь толщу воды."],
  ["Скребок докера","В доке корпус очищают от подводных наростов."],
  ["Запасной кабель","Подводный робот получает питание по кабелю с судна."]
 ],
 [
  ["Закалённый бур","В американской балладе рабочий с молотом состязается с паровой буровой машиной."],
  ["Фонарь Чикаго","Рассказ о корове и опрокинутом фонаре во время пожара в Чикаго был городской легендой."],
  ["Огонёк Мако","На железной дороге у Мако в Северной Каролине рассказывали о блуждающем свете."],
  ["Шкура гамберу","У зверя из баек лесорубов пули отскакивали от шкуры, но сам он легко вспыхивал."],
  ["Жало-кольцо","Змея-обруч из баек лесорубов катилась колесом и жалила кончиком хвоста."],
  ["Фляга Аризоны","Колючая кактусовая кошка в рассказах Юго-Запада собирает сок по кругу."],
  ["Клык из сугроба","Белая ядовитая змея из лесных баек прячется в снежных наносах."],
  ["Слеза сквонка","В Пенсильвании рассказывают о сквонке, способном растаять в собственных слезах."],
  ["Синий снежок","В небылицах американских лесорубов бывала зима, когда снег падал синим."],
  ["След Бейба","В рассказах о лесорубе Поле Баньяне его спутник Бейб — исполинский синий бык."],
  ["Застывший приказ","В небылицах лесорубов слова застывали на лету и оттаивали лишь весной."],
  ["Котелок Джека","В зимней байке шляпа Джека вмёрзла в лёд и удержала своего хозяина."],
  ["Лассо Пекоса","Легендарный ковбой Пекос Билл, по одной из небылиц, набросил лассо на смерч."],
  ["Рог из Джерси","В сосновых лесах Нью-Джерси рассказывали о рогатом крылатом существе."],
  ["Хвост прятуна","В лесных байках зверь хайдбихайнд скрывается за стволом дерева."],
  ["Стук у Беллов","В легенде из Теннесси семью Белл преследовал беспокойный дух."],
  ["Смола ходэга","В висконсинских байках ходэг обмазывается смолой и обрастает листьями."],
  ["Слух из Мэриленда","Мэрилендские газеты разносили байки о летающем чудовище сналлигастере."],
  ["Прах Новой Англии","Легенды Новой Англии связывали загадочные семейные недуги с вампирами."],
  ["Сучок метателя","Лесорубы рассказывали о скрытном агропелтере, швырявшем ветки из дупла."]
 ]
];
const relicForms=[
 'feather stove mask glove staff bottle bottle cap crown tail crystal boots locket mirror belt eye cap belt branch glove',
 'lantern boots belt shield fruit glove branch crown scarf boots fruit cape orb horn key belt branch flute pot horn',
 'crystal flame glove branch locket boots bottle staff scarf cap cape mask mirror chest crown orb staff scale seal brush',
 'chimney valve coil tank tank valve crystal chest crystal buoy glove anchor gauge lantern dish hook bolt scarf glove coil',
 'drill lantern flame cape glove bottle tooth bottle orb boots badge cap rope horn tail bell branch ear flask branch'
].map(s=>s.split(' '));
const reactWith=[[3,2,0,4,1],[1,4,4,2,3],[2,2,4,1,0],[1,2,3,4,0],[3,2,0,1,0]];
const classTest=['Критический удар','Удар на бегу','Удар в радиусе 130','Удар установки','Попадание отряда'];
const loreFinish=['Метка переходит на двух врагов поблизости.','Восстанови 3 здоровья.','Заморозь ближайшего врага на 1 с.','Сними 0,8 с ожидания умения.','Ближние враги получают 17 урона.'];
const passiveLengths=[230,265,170,210,230];
const firstMark=['поджог','отрава','иней','разлом','споры'];
const relicClass=i=>items[i]?.[7]?.h??-1;
const fitsClass=(h,i)=>relicClass(i)===-1||relicClass(i)===h;
function relic(k,name,desc,cost,r,form,h=-1,s=-1,mode='',v=0,lore='',modifiers={}){
 items.push([k,name,desc,cost,1,r,modifiers,{h,s,form,mode,v,lore}])
}
loreRows.forEach((row,h)=>row.forEach(([name,lore],i)=>{
 const s=i>>2,m=i%4,term=schools[s][0],partner=reactWith[h][s],fin=(h+s)%5;
 const v=[1.45+.15*((s+h)%4),passiveLengths[h]+(s%3)*20,partner,fin][m];
 const desc=[
  classTest[h]+' накладывает эффект «'+term+'» раз в '+seconds(+v.toFixed(2))+'.',
  'Каждые '+v+' ед. пути наложи «'+term+'» на две ближайшие цели.',
  '«'+term+'» и «'+schools[partner][0]+'» вместе дают +24 урона при попадании раз в 1 с.',
  'Убей врага с эффектом «'+term+'». '+loreFinish[fin]+' Раз в 2 с.'
 ][m];
 relic('tale'+h+'_'+i,name,desc,[17,28,31,44][m],[0,1,1,2][m],relicForms[h][i],h,s,'tale'+m,v,lore)
}));
const castRelics=[
 [
  ['Маска сумерек','Тень длится на 0,75 с дольше.','mask'],
  ['Серп новолуния','Вход в тень ранит до 5 врагов на 38.','hook'],
  ['Сапоги кикиморы','Выход из тени замораживает врагов на 1,4 с в радиусе 160.','boots'],
  ['Чёрный соболь','Крит в тени лечит на 3. Раз в полсекунды.','cape']
 ],[
  ['Подмётки великана','У рывка на один прыжок больше.','boots'],
  ['Обруч Шварцвальда','+24 к радиусу каждого приземления.','belt'],
  ['Рукавицы кузнеца','+24 урона при приземлении.','glove'],
  ['Плащ охотника','В конце серии прыжков восстанови 12 здоровья.','cape']
 ],[
  ['Тяжёлый маваси','+26 к радиусу землетрясения и повторных толчков.','belt'],
  ['Барабан тайко','У землетрясения один дополнительный толчок.','drum'],
  ['Шнур святилища','Первый толчок лечит на 12 здоровья.','rope'],
  ['Повязка ёкодзуны','После толчка неуязвимость и притяжение длятся на 0,6 с дольше.','crown']
 ],[
  ['Двойной кондуктор','+1 обычная турель при каждой автоматической установке.','coil'],
  ['Бак батискафа','+1 с неуязвимости при применении спецприёма.','tank'],
  ['Сонар стапеля','При развёртывании заморозь врагов на 2 с в радиусе 195.','dish'],
  ['Набор водолаза','При развёртывании восстанови каждому герою 8 здоровья.','chest']
 ],[
  ['Свисток рейнджера','По команде приходит ещё один щенок.','flute'],
  ['Фляга каравана','Стая остаётся на поле на 5 с дольше.','bottle'],
  ['Звезда шерифа','Укус щенка наносит ещё 5 урона.','badge'],
  ['Горн фронтира','При вызове стаи вылечи каждого героя на 10.','horn']
 ]
];
castRelics.forEach((row,h)=>row.forEach(([name,desc,form],j)=>{
 const r=[[1,2,1,3],[3,1,1,2],[1,3,1,2],[3,1,2,1],[3,1,2,1]][h][j];
 relic('cast'+h+j,name,desc,[0,28,47,60][r],r,form,h,-1,'cast',j)
}));
const castGear=(p,i)=>p.it['cast'+p.h+i]||0;
const channelItems=[
 ['Угольный посох','Башмаки саламандры','Тигель магмы','Лента заката','Пылающий рог'],
 ['Кривой посох','Сапожки болотника','Колба гадюки','Лента дурмана','Зуб виверны'],
 ['Посох метели','Ледоходы','Термос стужи','Лента снега','Полярная корона'],
 ['Посох провала','Обувь затмения','Колба сингулярности','Лента пустоты','Разбитое зеркало'],
 ['Посох спор','Сапоги мицелия','Споровый мешок','Лента трутовика','Грибной венец']
];
channelItems.forEach((row,s)=>row.forEach((name,j)=>{
 const tag='«'+schools[s][0]+'»';
 const text=['Каждые 4 с наложи '+tag+' на 2 цели в радиусе 210.',
  '+8 к скорости в единицах за секунду. Каждые 340 ед. пути оставь '+tag+' на ближайшем враге.',
  'При нажатии умения наложи '+tag+' максимум на 5 целей.',
  'Каждое 7-е попадание оружия накладывает '+tag+' раз в 0,9 с.',
  'Попадание по цели с эффектом '+tag+' даёт всплеск на 19 урона в радиусе 68 раз в 1,8 с.'][j];
 relic('channel'+s+j,name,text,[25,16,24,17,48][j],[1,0,1,0,2][j],['staff','boots','bottle','scarf',['horn','tooth','crown','mirror','cap'][s]][j],-1,s,'channel'+j,j)
}));
const rescueKeys=['hourglass','lifeBuoy','phoenix','heart','garnet'];
const lastChance=i=>rescueKeys.includes(items[i]?.[0]);
relic('hourglass','Часы последнего мига','При смертельном ударе с 70% здоровья или выше отмени удар и заморозь врагов на 2 с. Расходуется.',82,4,'clock',-1,-1,'save');
relic('lifeBuoy','Спасательный круг','При гибели вернись с 45 здоровья и щитом на 2,5 с. Оттолкни врагов. Расходуется.',86,4,'buoy',-1,-1,'save');
relic('garnet','Гранатовый настой','Пережив удар с остатком не более 25% здоровья, вылечи 40 и получи щит на 1,5 с. Расходуется.',74,4,'bottle',-1,-1,'save');
relic('hourHand','Минутная стрелка','Сокращает базовое ожидание способности на 1 с.',31,1,'clock');
relic('sigil','Камень отклика','Кнопка умения даёт 35 урона по 4 ближайшим целям.',42,2,'orb');
relic('barkskin','Берестяные латы','После нажатия умения поглощают 12 урона от одного попадания.',25,1,'chest');
relic('supply','Пояс снабжения','После применения умения получи 3 монеты. Раз в 8 с.',18,0,'belt');
relic('waders','Высокие ботинки','+10 ед. скорости в секунду и +6 здоровья.',19,0,'boots',-1,-1,'',0,'',{hp:6});
relic('gyre','Окно прилива','Если на цели сразу три разных эффекта, нанеси 34 урона и прерви обычного врага на 0,6 с. Раз в 2 с.',59,3,'mirror');
relic('mortarKit','Комплект ловчего','С первым попаданием по элитному врагу задержи его на 0,7 с. Боссы получают 36 урона.',40,2,'rope');
// Append only. Saves keep item indices, including the legacy level-up
// offset. Combinations use the actual vitality and elemental power of a
// build. They never require a specific second item or count a bonus twice.
const dockItemStart=items.length;
const vitalityKit=[
 ['ballast','Водолазный пояс',24,0,19,'belt',''],
 ['airbag','Воздушный мешок',32,1,29,'tank',''],
 ['pressureHull','Прочный корпус',42,2,44,'chest',''],
 ['whaleBone','Кость кита',20,1,28,'tooth','Каждые 50 максимального здоровья усиливают пятое попадание на 2. До 12 урона, раз в 0,6 с.'],
 ['plasmaBag','Пакет плазмы',18,1,26,'bottle','Каждые 50 максимального здоровья добавляют 2 лечения от аптечки. До 12.'],
 ['brine','Целебный рассол',16,1,27,'valve','Каждые 100 максимального здоровья дают ещё 2 лечения за 5 с при движении. До 6.'],
 ['ironShell','Киль',24,2,41,'shield','Умение даёт щит в 2 ед. за каждые 50 максимального здоровья. До 12 на один удар.'],
 ['bathy','Батисфера',22,2,37,'gauge','За каждые 100 максимального здоровья +2 к силе Бездны. До 6.'],
 ['bloodPearl','Кровавая жемчужина',26,2,43,'orb','За каждые 100 максимального здоровья +2 к силе яда. До 6.'],
 ['smelter','Теплообменник',28,3,58,'coil','За каждые 100 максимального здоровья +2 к силе огня. До 6.'],
 ['graft','Живой коралл',22,2,39,'branch','За каждые 100 максимального здоровья +2 к силе заражения. До 6.'],
 ['iceTank','Бак с хладагентом',20,1,34,'tank','За каждые 100 максимального здоровья +2 к силе холода. До 6.']
];
for(const [key,name,hp,r,cost,form,desc] of vitalityKit)
 relic(key,name,'+'+hp+' к максимуму здоровья.'+(desc?' '+desc:''),cost,r,form,-1,-1,'vital',0,'',{hp});
const focusItems=['Фитиль маяка','Ядовитая железа','Вечный айсберг','Чёрная жемчужина','Коралловый мицелий'];
focusItems.forEach((name,s)=>relic('focus'+s,name,'+4 к силе школы «'+schools[s][0]+'». Усиливает все её источники.',28,1,
 ['flame','bottle','crystal','orb','cap'][s],-1,s,'focus',s));
const catalysts=[
 ['Горючий яд','Горячий лёд','Пламя глубин','Споровый фитиль'],
 ['Едкий дым','Солёный лёд','Чёрный рассол','Плесневый настой'],
 ['Белый пар','Морозная кислота','Лёд впадины','Кристалл спор'],
 ['Звёздный уголь','Зелёная бездна','Камень кометы','Грибная воронка'],
 ['Зольная почва','Питательный раствор','Семена ледника','Сумрачная губка']
];
for(let s=0;s<5;s++)for(let j=0;j<4;j++){
 const src=j+(j>=s?1:0);
 relic('link'+s+src,catalysts[s][j],'+2 к силе школы «'+schools[s][0]+'». Каждые 4 ед. собственной силы школы «'+schools[src][0]+'» дают ещё +2 к первой, до +8.',36,2,
 ['coil','bottle','crystal','mirror','branch'][src],-1,s,'link',src)
}
// New gear follows the 2.4 catalogue. Never insert rows above old indices.
const aidStart=items.length;
const aidKit=[
 // key, name, art, grade, life, passive recovery, extra effect
 ['linen','Льняная повязка','scarf',0,10,.25],
 ['pear','Груша с мёдом','fruit',0,8,.4],
 ['tinCup','Походная кружка','pot',0,0,.8],
 ['lifeVest','Спасательный жилет','chest',0,20,0],
 ['herbPouch','Травяной сбор','belt',0,6,0,'Ещё 1 здоровья в секунду при движении.'],
 ['pulseWatch','Пульсометр','gauge',1,15,.65],
 ['trailShoes','Походные сапоги','boots',1,12,0,'Каждые 400 ед. пути восстанавливают 4 здоровья.'],
 ['firstAid','Сумка санитара','chest',1,16,0,'Каждое десятое убийство лечит на 3.'],
 ['freshFlask','Родниковая фляга','bottle',1,8,0,'После 4 с без урона восстанавливает 2 здоровья в секунду.'],
 ['emberSoup','Обед из термоса','stove',1,25,0,'Новый уровень лечит на 15.'],
 ['willow','Кора ивы','branch',2,22,.85],
 ['medallion','Пульс прилива','locket',2,10,0,'Каждые 100 максимального здоровья добавляют 1 лечения в секунду, до 4.'],
 ['sampler','Кроветворный фильтр','tank',2,18,0,'Когда осталось меньше трети здоровья, восстанавливает 4 в секунду.'],
 ['fieldMed','Резерв медслужбы','badge',2,18,.5,'Умение лечит ещё на 12.'],
 ['royalJelly','Маточное молочко','flask',3,32,1.5],
 ['honeyCore','Сердце пасеки','orb',3,40,.5,'Вдвое больше лечения от аптечек.']
];
for(const [key,name,art,r,hp,regen,note] of aidKit){
 const lines=[hp&&'+'+hp+' к максимуму здоровья.',regen&&'+'+String(regen).replace('.',',')+' здоровья в секунду.',note];
 relic(key,name,lines.filter(Boolean).join(' '),[18,28,43,60][r],r,art,-1,-1,'',0,'',{hp,regen})
}
// Only for the Admiral's solo column. All twelve perks depend on a vehicle,
// the command target, or the call-in. No generic damage multipliers.
const convoyStart=items.length;
const fieldGear=[
 ['dogRadio','Полевая рация','Сопровождение и резерв держат цель основной техники 3,2 с вместо 1,7 с. Дальность по метке растёт с 230 до 310.',18,0,'dish'],
 ['dogFuel','Запасная канистра','Каждые 240 ед. пути сокращают ожидание подкрепления на 0,5 с.',19,0,'tank'],
 ['dogFlare','Сигнальная ракета','При вызове подкрепления каждая прибывшая машина выпускает самонаводящуюся ракету на 18 урона, если есть цель.',29,1,'flame'],
 ['dogMedic','Санитарный борт','Каждые 10 попаданий сопровождения и резерва лечат Адмирала на 2. Не чаще раза в секунду.',30,1,'chest'],
 ['dogTracer','Трассирующая лента','Каждый третий залп машины сопровождения или резерва пробивает ещё двух врагов.',32,1,'belt'],
 ['dogScope','Корректировщик','Попадание сопровождения или резерва по метке основной техники наносит ещё 12 урона. Раз в 0,6 с на цель.',32,1,'eye'],
 ['dogScreen','Зенитный радар','Машины отряда перехватывают вражеский снаряд в радиусе 44. Один перехват каждые 1,5 с на весь отряд.',43,2,'gauge'],
 ['dogArmor','Дымовая шашка','При вызове подкрепления Адмирал неуязвим на 2 с. Каждая прибывшая машина добавляет 0,2 с, до 4 с всего.',45,2,'flask'],
 ['dogChain','Эстафета огня','При гибели отмеченной цели метка переходит на соседа в радиусе 180. Новая цель получает ракету на 26 урона. Раз в секунду.',46,2,'bolt'],
 ['dogEscort','Ключ от «Полюса»','К постоянному сопровождению присоединяется «Полюс». Его ледяные снаряды замедляют врагов.',66,3,'key'],
 ['dogWing','Лётный шеврон','При каждом вызове в резерв дополнительно прилетают «Сокол» и «Стриж». Оба участвуют в стартовом залпе.',68,3,'badge'],
 ['dogMarshal','Жезл маршала','Попадание основной техники по элите или боссу мгновенно вызывает полный резерв со всеми эффектами. Раз в 30 с. Не расходует умение.',92,4,'staff']
];
for(const row of fieldGear)relic(...row,4);
const fieldItem=i=>i>=convoyStart&&i<convoyStart+fieldGear.length;
// Rush percentages are additive per stat. Keep the catalogue immutable
// so equipment in a paused siege or a LAN session has its original effect.
const rushBoosts=items.map(([k,,,,,tier,m,meta])=>{
 const grade=[1,1.3,1.7,2.2,3][tier];
 let stat='dmg',amount=14,title='к урону';
 if(m?.hp>0||m?.regen>0||['life','regen','shield','armor','coral','leech','juice','bowl','nurse','straw'].includes(k)){
  stat='vitality';amount=9;title='к максимуму здоровья'
 }else if(m?.haste>0||['rate','battery','spring','soap','runner','luck','trigger','multi','mag','gold','xp','compass'].includes(k)){
  stat='haste';amount=9;title='к скорости атак'
 }else if(meta?.s>=0||m?.elem>0||['fire','frost','venom','shock','flask','wick','echo'].includes(k)){
  stat='elem';amount=22;title='к урону стихий'
 }
 const n=Math.round(grade*amount);
 return {stat,n,text:'+'+n+'% '+title}
});
const rushExcluded=new Set(['fare','voucher','locker']);
const rushRulesOff=['command','devotion','delusion','prestige','metamorph','vengeance'];
const kitBonus=(p,i)=>p?.rush&&validGift(i)?rushBoosts[i].text:'';
const emergencyHeal=p=>p.it.honeyCore?2:1;
function recovery(p){
 const a=p.it;
 let rate=traitRegen(p)+attr(p,'healing')*Math.floor(maxhp(p)/180)+a.regen*.5+(p.h===4?2/3:0)+attr(p,'regen')+(p.planted>=.6?a.coral*(soloEngineer(p)?1:2):0);
 if(a.brine&&p.motion>.3)rate+=hpSteps(p,100)/5;
 if(a.patch&&p.hp<maxhp(p)*.5)rate++;
 if(a.herbPouch&&p.motion>.3)rate++;
 if(a.freshFlask&&p.unhurt>=4)rate+=2;
 if(a.medallion)rate+=Math.min(4,Math.floor(maxhp(p)/100));
 if(a.sampler&&3*p.hp<maxhp(p))rate+=4;
 return rate
}
const hpSteps=(p,size=50)=>2*Math.min(300/size,Math.floor(maxhp(p)/size));
const vitalSource=['smelter','bloodPearl','iceTank','bathy','graft'];
function ownElement(p,s){
 if(!p.it)return 0;
 return (p.study?.[2*s]||0)*schoolDamage[s]+2*perkLevel(p,s,1)+(p.elementGear?.[s]||0)
  +(p.mods?.[schools[s][2]]||0)+(p.it[vitalSource[s]]?hpSteps(p,100):0)
}
function elementalPower(p,s){
 let value=ownElement(p,s);
 if(p.armory){
  const pairs=p.forceKit?.schools?.[s]||0;
  if(pairs>1)value+=schoolDamage[s]*(pairs-1)
 }
 const list=p.conversions?.[s];
 if(list)for(const {from,rank,item} of list){
  const raw=ownElement(p,from);
  if(rank)value+=2*Math.min(rank,Math.floor(raw/2));
  if(item)value+=2*Math.min(4,Math.floor(raw/4))
 }
 return value
}
function syncElements(p){
 p.elementGear=schools.map((_,s)=>p.it['focus'+s]?4:0);
 p.conversions=schools.map(()=>[]);p.trained=[];
 for(let s=0;s<5;s++){
  const start=s*perkSize;
  if(p.perks?.slice(start,start+perkSize).some(Boolean))p.trained.push(s);
  for(let j=1;j<=4;j++){
   const from=otherSchool(s,j),rank=perkLevel(p,s,5+j),item=p.it['link'+s+from]||0;
   if(item)p.elementGear[s]+=2;
   if(rank||item)p.conversions[s].push({from,rank,item})
  }
 }
}
const blockedRescue=(p,i)=>lastChance(i)&&(p.oneLife||p.usedSaves?.includes(i));
const regularSlot=(p,i)=>(i<aidStart||!!p.trio)&&(!fieldItem(i)||!!p.convoy)&&(!p.rush||!rushExcluded.has(items[i][0]))&&(i<dockItemStart||p.solo!==false)&&fitsClass(p.h,i)&&!blockedRescue(p,i);
const triggerGroups=['tale0','tale1','tale2','tale3','channel0','channel1','channel2','channel3','channel4'];
const mod=(a,b)=>((a%b)+b)%b, clamp=(v,l,h)=>Math.max(l,Math.min(v,h)),rand=(l,h)=>l+Math.random()*(h-l), pick=a=>a[Math.floor(Math.random()*a.length)], TAU=Math.PI*2, cos=Math.cos, sin=Math.sin;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
// Stable bit positions are part of the local save and co-op protocol.
// A rule changes a whole run. Equipment and mutations belong to one hero.
const artifacts=[
 ['command','Выбор','Вместо случайных предметов с врагов падают печати. В магазине выбери за печать любой доступный предмет её редкости.','#71f7c8'],
 ['sacrifice','Добыча','Предметы с врагов выпадают чаще. Обычный магазин продаёт только оружие и лечение.','#ffc15a'],
 ['swarms','Рой','Вдвое больше рядовых врагов, у каждого вдвое меньше здоровья. Предел на арене остаётся общим.','#81e991'],
 ['glass','Стекло','Герои наносят в 5 раз больше урона. Остаётся 10% максимального здоровья.','#75e6ff'],
 ['honor','Честь','С 5-й волны в бесконечном режиме, 10-й в кампании и 20-й в путешествии все новые враги элитные. У них на 45% больше здоровья и на 20% больше урона. Они щедрее.','#ffcc6e'],
 ['kin','Стая','В каждой волне один случайный вид обычных врагов. Боссы и призраки остаются.','#c897ff'],
 ['dissonance','Разлад','Враги всех четырёх миров перемешаны. Чужаки перенимают свойство родного мира.','#ff92cc'],
 ['evolution','Эволюция','После каждой волны враги наследуют одно усиление. До 12 усилений за забег.','#a3ef69'],
 ['soul','Душа','После гибели обычных врагов вылетают быстрые огоньки. Огонёк живёт до 7 секунд.','#9fe7ff'],
 ['spite','Месть','Убитые враги оставляют на земле две бомбы. Выйди из красных кругов за 1,3 секунды.','#ff7069'],
 ['chaos','Хаос','Взрывы героев задевают всю команду, включая самого стрелка. Пули врагов могут ранить других врагов.','#ff9066'],
 ['frailty','Хрупкость','Красные зоны ударов и бомб наносят двойной урон. Любой такой удар может стать последним.','#ffc4da'],
 ['death','Одна жизнь','Гибель любого героя завершает забег для всей команды. Предметы спасения отключены.','#ff718b'],
 ['vengeance','Двойник','В волнах 3, 6, 9 и далее вторгается тёмная копия каждого героя. Победи её ради редкой добычи.','#bc92ff'],
 ['metamorph','Перевёртыш','В начале каждой волны меняется класс героя. Слоты получают оружие нового класса с прежними рангами. Вещи, доля здоровья и ранги талантов сохраняются.','#ffc46f'],
 ['enigma','Загадка','Умение также запускает лечащий импульс, заморозку, грозу или залп (у Ёкодзуны — топот). После каждого применения эффект меняется.','#99e6ff'],
 ['devotion','Преданность','В магазине отдай предмет питомцу. Он будет сражаться до конца забега. Можно приручить троих.','#ff9ca0'],
 ['delusion','Наваждение','Запомни знак в начале волны. В магазине угадай его за 10 монет и получи предмет. При успехе ставка вернётся.','#ebadff'],
 ['prestige','Восхождение','Каждый магазин предлагает клятву. Каждая добавляет стража и 20 монет во все следующие волны. До трёх клятв.','#ffd961'],
 ['rebirth','Наследие','Начни с последним предметом, полученным в прошлом забеге. Если его нет, получишь один обычный предмет.','#6cfcba']
];
const Rule=Object.fromEntries(artifacts.map(([id],i)=>[id,1<<i])),ruleCount=1<<artifacts.length;
const ruleBits=v=>Number.isInteger(v)&&v>=0&&v<ruleCount?v:0;
const hasRule=(g,k)=>!!(g.rules&Rule[k]);
const symbols=['Луна','Молния','Лапа','Якорь'];
const surprises=['Лечение','Мороз','Гроза','Залп'];
const enemyGifts=['Панцирь','Спринт','Ярость','Колчан'];
// Name, duration, tint, icon in the item atlas, description, tier.
const boosts=[
 ['Регенерация',8,'#68f6b0',7,'+4 здоровья в секунду',1],
 ['Форсаж',7,'#ffd35b',1,'+12% к скорости атаки',1],
 ['Ярость',8,'#ff805d',0,'+10% к урону',1],
 ['Щит',3,'#86d9ff',21,'Неуязвимость',2],
 ['Магнит',6,'#cf91ff',8,'Притягивает всю добычу',2],
 ['Спринт',7,'#5ffff5',4,'+12% к скорости бега',0],
 ['Аптечка',0,'#ff93b7',26,'Сразу лечит на 25 здоровья',0],
 ['Криозаряд',6,'#78dcff',19,'Атаки замедляют врагов',2]
];
// Mutation slots are permanent for the current run, unlike timed pick-ups.
const mutations=[
 ['wings','Стрекоза','+8% к скорости бега и +4% к уклонению. За спиной вырастают крылья.','#6be4ff',{pace:8,evade:4}],
 ['horn','Таран','+2% к урону. +20 к ближнему бою. Рога наносят дополнительный удар каждые 2 с.','#ffc674',{melee:20,dmg:2}],
 ['shell','Панцирь','+35 здоровья и +5% к защите. Спину закрывают костяные пластины.','#82f4b8',{hp:35,armor:5}],
 ['eye','Третий глаз','+5% к шансу крита и +55 к дальности. На лбу открывается глаз.','#ff9fc7',{crit:5,range:55}],
 ['tail','Ядовитое жало','+3% к силе стихий. Каждое третье попадание отравляет цель. Появляется хвост с жалом.','#b6ef5f',{elem:3}],
 ['prism','Кристаллы','+8% к силе стихий. Гребень каждые 4 с выпускает ледяные осколки.','#b6b4ff',{elem:8}],
 ['spore','Грибница','+2% к вампиризму. +2 здоровья в секунду. На голове растут светящиеся грибы.','#6bf8b0',{regen:2,drain:2}],
 ['claw','Когти','+5% к урону и +4% к вампиризму. На лапах вырастают когти.','#ff8499',{dmg:5,drain:4}],
 ['gill','Жабры','Умение заряжается на 10% быстрее. На щеках появляются плавники.','#6ff7e0',{}],
 ['coil','Антенны','+8% к инженерии. Усики бьют цепной молнией каждые 3 с.','#fbda65',{mech:8}],
 ['fin','Реактор','+10% к скорости атаки. На спине пульсируют огненные лопасти.','#ff9352',{haste:10}],
 ['halo','Звёздная пыль','+2% к шансу крита. +40 к удаче, +12 монет после волны. Над головой вращается созвездие.','#ffe578',{luck:40,harvest:12,crit:2}]
];
// Extra growths. A single trigger per wearer keeps a dense crowd from
// multiplying the number of ticks generated by the same mutation.
mutations.push(
 ['salamander','Саламандра','+3% к силе стихий. За каждые 235 ед. пути подожги 2 цели. Огненный хвост.','#ff9951',{elem:3}],
 ['fang','Клык гидры','+3% к силе стихий. Каждые 4 с отрави до трёх целей. Двойные клыки.','#b5ec5c',{elem:3}],
 ['mantis','Ледоруб','+2% к темпу атак. Каждое 6-е попадание сковывает обычного врага на 0,7 с. Раз в 1 с. Серповидные лезвия.','#73dfff',{haste:2}],
 ['sink','Чёрная звезда','+2% к шансу крита. Раз в 4 с три метки Бездны схлопываются на ближайшей цели. Спутник за плечом.','#a495ff',{crit:2}],
 ['bud','Плесневик','+3% к силе стихий. Каждые 265 ед. пути заражай двух врагов. Цветущая грибница.','#ff77af',{elem:3}],
 ['echoEar','Слух глубин','+4% к инженерии. Умение наносит ещё 30 урона по 5 врагам в радиусе 180. Отростки-локаторы.','#87eadf',{mech:4}],
 ['coral','Коралловые лёгкие','+2% к защите. +18 здоровья. Каждый раз при нажатии способности восстанови 7. Риф на плечах.','#ffa08f',{hp:18,armor:2}],
 ['tendon','Пружинные лапы','+3% к скорости бега. +18 ед. скорости в секунду. На ступнях вырастают пружины.','#fbdf5b',{pace:3}],
 ['siphon','Хоботок','+2% к вампиризму. За каждые 15 убийств восстанови 4 здоровья. Хоботок под маской.','#fd7b8f',{drain:2}],
 ['bloom','Цветение','+2% к уклонению. При получении уровня получи ещё 6 монет. Цветок на макушке.','#ffb1ec',{evade:2}],
 ['roots','Живые корни','+3% к силе стихий. Каждый десятый собранный трофей замедляет до 4 врагов холодом. Корни у лап.','#9ce4b5',{elem:3}],
 ['spines','Морской ёж','+3% к защите. Получив урон, ответь иглами на 28 урона в радиусе 105. Иглы на спине.','#ffe2a9',{armor:3}],
 ['radar','Усы сонара','+2% к шансу крита. +48 к радиусу сбора и +30 к дальности. Неоновые усы.','#82e8f7',{range:30,crit:2}],
 ['twin','Сдвоенное сердце','+3% к защите. +28 здоровья и +1 к регенерации в секунду. На груди пульсирует второе сердце.','#ff7786',{hp:28,regen:1,armor:3}],
 ['antlers','Рога затмения','+2% к урону. После применения умения наложи Бездну на 5 целей. Ветвистые рога.','#c7a3ff',{dmg:2}],
 ['scaleTail','Чешуя тритона','+3% к уклонению. При получении урона зарази до 3 врагов. Раз в 2 с. Перламутровая чешуя.','#ef97cc',{evade:3}],
 ['mirror','Радужка','+2% к шансу крита. Крит по элите раз в 1,5 с наносит дополнительно 32 урона. Вокруг глаз радужные кольца.','#f2c3ff',{crit:2}],
 ['quartz','Кварцевый нарост','+3% к темпу атак. −1 с базового ожидания умения и +10 здоровья. Кварц на спине.','#a2bdff',{hp:10,haste:3}]
);
const mutagenChance=.05,collectSeconds=3,reelSeconds=.86,salvageShare=.30;
const mutationCost=p=>4+Math.floor(p.mutations.length/2)*2;
const labSlots=g=>g.lab?.open?5:4;
const wrapNumber=x=>Math.round(x*1e6)/1e6;
const mutated=(p,i)=>p.mutations?.includes(i);
const activeBoost=(p,i)=>(p.boosts?.[i]||0)>0;
const boostValue={regen:[0,4],haste:[1,12],dmg:[2,10],pace:[5,12]};
const validGift=i=>Number.isInteger(i)&&i>=0&&i<items.length&&items[i][0]!=='heal';
const claimable=(p,i)=>validGift(i)&&regularSlot(p,i)&&p.it[items[i][0]]<items[i][4];
const usableSeal=(p,r)=>items.some((a,i)=>a[5]===r&&claimable(p,i));
const skinId=(p,h)=>p.looks?.[h]??defaultLooks[h];
// Progress belongs to this device. Only the equipped branch, basic training
// and permanent ranks travel with a local co-op character.
// A full five-rank cell costs 35 sparks, the former cost of one core.
// The first four steps preserve old HP, combo and purse values.
const rankLimit=5,baseLimit=100,commonCosts=[3,5,7,9,11];
const baseNames=['Стойкость','Серия','Запасы'],echoNames=['Сердце','Мастерство','Проводник'];
const baseValue=(i,r)=>Math.min(r,4)*[4,10,5][i]+Math.max(0,r-4)*2;
const baseCost=r=>commonCosts[r%rankLimit];
const completeRanks=r=>Math.floor(r/rankLimit);
const perkSize=15,perkCount=schools.length*perkSize;
const perkSlot=(s,k)=>s*perkSize+k;
const fieldTraits=[
 ['Горн','Огненный круг','Огонь обжигает врагов и лечит тебя внутри круга.'],
 ['Дымник','Ядовитый смог','Облако накапливает дозы яда на врагах и лечит тебя.'],
 ['Айсберг','Ледяная гавань','Стужа замедляет врагов и лечит тебя.'],
 ['Затвор','Водоворот','Разлом стягивает врагов и лечит тебя.'],
 ['Полип','Риф спор','Споры заражают врагов вокруг и лечат тебя.']
];
const fieldCombos={
 1:['Огненный туман','Огонь поджигает газ. Взрыв ранит врагов и восстанавливает тебе 20–32 здоровья.'],
 2:['Паровой щит','Пар замораживает толпу на 2 с и даёт щит на 18 урона.'],
 3:['Солнечная воронка','Воронка сжимает горящих врагов в одну точку и обжигает их.'],
 4:['Огненные споры','Раскалённые споры разносят пожар за границы кругов.'],
 12:['Ядовитый лёд','Замороженные враги получают по 3 дозы яда и урон за каждую дозу.'],
 13:['Токсичный слив','Водоворот засасывает отравленных врагов. Каждая цель лечит на 3, до 18.'],
 14:['Цветение','Каждая доза яда подпитывает споры. Заражённые разносят их дальше.'],
 23:['Ледяной разлом','Замёрзших врагов затягивает в центр и разбивает ледяной волной.'],
 24:['Криоспоры','Споры примораживают врагов на 2 с и возвращают тебе 12 здоровья.'],
 34:['Колония бездны','Разлом стягивает толпу. Споры наносят урон за каждого врага рядом.']
};
const pairCode=(s,q)=>10*Math.min(s,q)+Math.max(s,q);
const fieldKey=p=>p.fields?.length===2?pairCode(...p.fields):-1;
const fieldRadius=112,fieldRest=9;
const gasHeal=p=>20+hpSteps(p);
const learnedFields=perks=>[0,1,2,3,4].filter(s=>perks.slice(s*15,s*15+15).reduce((x,y)=>x+y,0)>=5);
function chosenFields(perks,list){
 const known=learnedFields(perks);
 return [...new Set([...(Array.isArray(list)?list.filter(s=>known.includes(s)):[]),...known])].slice(0,2)
}
const otherSchool=(s,k)=>(s+k)%schools.length;
const perkLevel=(p,s,k)=>p.perks?.[perkSlot(s,k)]||0;
const perkCost=(n,r)=>[1,2,2,3,4][n%5]+Math.floor(r/2);
function perkParents(n){
 const k=n%5;
 return k===0?[]:k===1?[n-1]:k===2?[n-2]:k===3?[n-1,n-2]:[n-1]
}
function perkReady(a,h,n){
 if(!smallInt(n,perkCount-1))return false;
 const r=a.perks[h],parents=perkParents(n);
 return r[n]<rankLimit&&(r[n]>0||!parents.length||parents.some(i=>r[i]===rankLimit))
}
function schoolRanks(a,h,s){
 return a.perks[h].slice(s*perkSize,(s+1)*perkSize).reduce((total,r)=>total+r,0)
}
const crewIds=[15,13,25,23,35];
const schoolGear=(h,s)=>Array.from({length:8},(_,i)=>byLine(h,2*s+i%2,1+(i>>1)));
const gearRanks=[1,3,5,8,10,16,20,25];
const crewSkills=[
 ['Верхом на Фитиле','Взмываешь на драконе и 0,8 с летишь сквозь врагов, поджигая их. Направляй полёт пальцем. Без движения дракон ищет просвет.'],
 ['Удар Горна','Бьёшь молотом о землю. Все враги в радиусе 216 взлетают на 2 с. Удар срывает атаки и сбивает их снаряды.'],
 ['Белая вспышка','Маяк ослепляет врагов в радиусе 315 на 3 с. Они дрожат и теряют цель. Их снаряды гаснут.'],
 ['Нейротоксин','Физалия отравляет врагов в радиусе 260. На 4 с они забывают о тебе и атакуют друг друга.'],
 ['Пять приливов','Жароскат пять раз бьёт хвостом по кругу в радиусе 205. Каждый удар отбрасывает толпу. Можно двигаться.']
];
const hasCrewPilot=p=>soloEngineer(p)&&smallInt(p.maneuver,4);
const knowsCrew=(path,i)=>smallInt(i,4)&&(i===0||path?.[familyOf(crewIds[i])]>=designDepth(crewIds[i]));
const crewRank=(p)=>Math.min(5,Math.floor((p.perks||[]).slice(0,15).reduce((v,n)=>v+n,0)/5));
const crewGuard=p=>.45+.1*talent(p,2)+castGear(p,1);
const mainGear=(h,s)=>schoolGear(h,s).slice(0,h===3?5:8);
function grantMilestones(a,h,s){
 const total=schoolRanks(a,h,s);
 schoolGear(h,s).forEach((g,j)=>{
  if(total>=gearRanks[j])a.path[h][familyOf(g)]=Math.max(a.path[h][familyOf(g)],designDepth(g))
 });
 for(let i=s*3;i<s*3+3;i++){
  if(total>=[1,8,10][i%3]&&styleReady(a,h,i))a.plans[h]|=1<<i
 }
}
// Collapse a former nine-seal cluster into one five-rank passive. The old
// stat bonuses remain on the profile. Excess seals are refunded only once.
function oldPerks(a){
 let refund=0;
 const ranks=a.forks.map(groups=>groups.map((mask,n)=>{
  const paid=mask.toString(2).split('1').length-1;
  refund+=Math.max(0,paid-rankLimit)*(1+Math.floor((n%5)/2));
  return Math.min(rankLimit,paid)
 }));
 a.perks=ranks;a.sparks=Math.min(a.sparks+refund,Number.MAX_SAFE_INTEGER);
 for(let h=0;h<heroes.length;h++)for(let s=0;s<schools.length;s++)grantMilestones(a,h,s)
}
const echoStep=[3,2,6];
const echoStat=['к максимальному здоровью','к урону','к радиусу сбора добычи'];
const echoPct=(p,i)=>p.classicEcho?0:(p.echo?.[i]||0)*echoStep[i];
const lootRadius=p=>(80+p.it.mag*55+(mutated(p,24)?48:0))*(1+echoPct(p,2)/100)+(p.classicEcho?9*p.echo[2]:0);
const studyCosts=[4,9];
const echoNodes=[
 ['Пульс','Горячая кровь','Второе сердце','Стальная воля'],
 ['Отклик','Прилив','Отголосок','Высший приём'],
 ['Сборщик','Ловец','Маяк','Полюс']
];
const styleNames=[
 'Огни ночи|Алый силуэт|Пепельный шаг|Змеиный коготь|Яд в тени|Болотный след|Стеклянная лапа|Полярная ночь|Ледяная тропа|Тёмный прицел|Полночь|Сквозь зеркало|Волчий лишай|Споровый плащ|Грибная дорожка',
 'Шальная искра|Огненный трамплин|Горячие пятки|Бег с шипами|Ядовитая посадка|Полынный след|Снежный ком|Ледяной прыжок|Конькобежец|Живой компас|Прыжок в разлом|Чёрная эстафета|Споровый забег|Шляпки дождевиков|Зелёная молния',
 'Раскалённый кулак|Извержение|Огненный круг|Касание змеи|Чаша яда|Шипы арены|Ледяная хватка|Лавина|Скользящий щит|Тяжесть бездны|Падение звезды|Утёс|Бамбуковый лес|Сад на ринге|Путь мха',
 'Огненный контакт|Горячая опора|Плавильный цех|Едкая смазка|Ловушка ската|Химический след|Холодный запуск|Криостанция|Дрейф льдины|Перепад давления|Глубинный узел|Тёмный трал|Нити колонии|Коралловый док|Донный шлейф',
 'Залп заката|Огненная стая|Марш углей|Ядовитая пуля|Клыки койота|Тропа гремучника|Полярный дозор|Снежные гончие|Холодный марш|Звёздный выстрел|Дозор бездны|Полночный поход|Странный свист|Зелёная стая|Споровый эскорт'
].map(row=>row.split('|'));
const styleTriggers=[
 ['Крит наносит метку стихии раз в 1 с.','При входе в тень отметь до 6 целей.','После 260 шагов накрой ближайшую пару.'],
 ['Каждое четвёртое попадание на бегу передаёт эффект.','На приземлении отметь до 3 врагов.','После 220 шагов ударь по трём преследователям.'],
 ['Каждое третье попадание вблизи передаёт эффект.','Землетрясение накладывает эффект на 8 целей.','После 180 шагов накрой до 4 целей рядом.'],
 ['Каждое пятое попадание установки передаёт эффект.','С установкой базы отметь до 6 целей.','После 240 шагов ударь от ближайшей базы по 3 целям.'],
 ['Каждое четвёртое попадание отряда передаёт эффект.','При вызове подкрепления отметь до 7 целей.','После 230 шагов порази 3 цели вокруг щенка.']
];
const planBranch=i=>Math.floor(i/3),styleDepth=i=>i%3+1;
function styleGear(h,i,depth=styleDepth(i)){
 const side=i%3===1?1:0;
 return byLine(h,planBranch(i)*2+side,depth)
}
const smallInt=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n;
const vector=(a,len,limit)=>Array.from({length:len},(_,i)=>smallInt(a?.[i],limit)?a[i]:0);
const isVector=(a,len,limit)=>Array.isArray(a)&&a.length===len&&a.every(n=>smallInt(n,limit));
const lookGoals=[
 ['Чемпион','Пройди 10 волн «Осады» или доживи до натиска в «Разгоне».'],
 ['Своя школа','Собери стиль героя и пройди с ним 20 порталов.'],
 ['За горизонтом','Войди в 40 порталов за один бесконечный забег.'],
 ['Без пощады','Пройди 20 порталов на сложности «Кошмар».'],
 ['Вокруг света','Пройди «Осаду» или доживи до натиска «Разгона» во всех четырёх мирах.']
];
const challengeStyle=[0,8,10,4,12];
const skinForGoal=(h,n)=>(defaultLooks[h]+1+n)%6;
const goalForSkin=(h,v)=>mod(v-defaultLooks[h]-1,6);
function profileOf(raw={},previousLooks=null){
 const a=raw&&typeof raw==='object'?raw:{};
 const owned=vector(a.owned,5,63);
 for(let h=0;h<5;h++){
  owned[h]|=1<<defaultLooks[h];
  if(previousLooks&&smallInt(previousLooks[h],5))owned[h]|=1<<previousLooks[h]
 }
 const core=vector(a.core,3,baseLimit),echo=vector(a.echo,3,Number.MAX_SAFE_INTEGER);
 // Credit the last rank of already completed cells so prestige stays available.
 if(!a.treeVersion)for(let i=0;i<3;i++)if(core[i]===4)core[i]=5;
 const studies=heroes.map((_,h)=>vector(a.studies?.[h],10,2));
 const path=heroes.map((_,h)=>vector(a.path?.[h],10,4));
 const forks=heroes.map((_,h)=>vector(a.forks?.[h],minorCount/forkSize,511));
 const plans=vector(a.plans,5,32767);
 const using=heroes.map((_,h)=>smallInt(a.using?.[h],14)&&plans[h]>>a.using[h]&1?a.using[h]:-1);
 const count=n=>smallInt(n,Number.MAX_SAFE_INTEGER)?n:0;
 const receipts=Array.isArray(a.receipts)?a.receipts.filter(r=>isVector(r,2,Number.MAX_SAFE_INTEGER)).slice(-24):[];
 const out={treeVersion:1,sparks:count(a.sparks),earned:count(a.earned),cycles:count(a.cycles),cores:count(a.cores),core,echo,path,plans,using,owned,studies,forks,
  records:heroes.map((_,h)=>vector(a.records?.[h],5,1e9)),worlds:vector(a.worlds,5,15),receipts};
 if(a.treeVersion)out.perks=heroes.map((_,h)=>vector(a.perks?.[h],perkCount,rankLimit));
 else oldPerks(out);
 out.fields=chosenFields(out.perks[3],a.fields);
 out.maneuver=knowsCrew(path[3],a.maneuver)?a.maneuver:0;
 return out
}
function unlockReady(a,h,g){
 return g>=10&&g<armCount&&a.path[h][familyOf(g)]+1===designDepth(g)
}
function styleReady(a,h,i){
 const g=styleGear(h,i);
 return a.path[h][familyOf(g)]>=designDepth(g)
}
const ownedLook=(a,h,n)=>!!(a.owned[h]>>n&1);
const ownsStyle=(a,h,i)=>smallInt(i,14)&&!!(a.plans[h]>>i&1);
function studyReady(a,h,n){
 if(!smallInt(n,9)||a.studies[h][n]>=studyCosts.length)return false;
 const s=n-(n%2);
 return a.path[h][byLine(h,s,0)]>0||a.path[h][byLine(h,s+1,0)]>0
}
// Each school has three stat paths. Five forks per path, with one
// junction and two independent four-point routes. Bits encode ownership,
// never the size of a bonus. A player may complete either route to go on.
const minorStats=[
 ['dmg',8],['haste',10],['crit',8],['melee',12],['ranged',2],
 ['elem',15],['mech',12],['range',50],['pace',10],['luck',25],
 ['hp',100],['armor',8],['regen',2],['evade',6],['drain',8]
];
const forkSize=9,forksPerLane=5,minorLanes=3,minorPerSchool=forkSize*forksPerLane*minorLanes;
const minorCount=minorPerSchool*schools.length;
const minorOwned=(a,h,n)=>!!(a.forks[h][Math.floor(n/forkSize)]&(1<<(n%forkSize)));
function minorInfo(n){
 const school=Math.floor(n/minorPerSchool),group=Math.floor(n/forkSize),lane=Math.floor(group/5)%3,
  stage=group%5,cell=n%forkSize,depth=cell===0?0:(cell-1)%4+1;
 // Rotate the two routes so every stat appears nine times per school.
 const cycle=[0,1,2,1,2,3,4,3,4];
 const stat=5*lane+(stage+cycle[cell]+school)%5;
 return {school,lane,stage,cell,depth,stat,price:1+Math.floor(stage/2)}
}
function minorParents(n){
 const cell=n%forkSize;
 if(cell)return [cell===5?n-5:n-1];
 return Math.floor(n/forkSize)%5?[n-5,n-1]:[]
}
function minorGate(a,h,school,lane){
 if(lane===1)return [0,1].some(k=>a.studies[h][2*school+k]>=2);
 return a.path[h][byLine(h,2*school+(lane===2?1:0),0)]>=4
}
function minorReady(a,h,n){
 if(!smallInt(n,minorCount-1)||minorOwned(a,h,n))return false;
 const {school,lane}=minorInfo(n),via=minorParents(n);
 return via.length?via.some(prev=>minorOwned(a,h,prev)):minorGate(a,h,school,lane)
}
function minorRanks(a,h){
 const out=minorStats.map(()=>0);
 for(let n=0;n<minorCount;n++)if(minorOwned(a,h,n))out[minorInfo(n).stat]++;
 return out
}
function minorBonuses(ranks){
 const out={};
 for(const [i,[stat,step]] of minorStats.entries()){
  if(ranks[i])out[stat]=ranks[i]*step/100
 }
 return out
}
function unlockNode(a,h,kind,n){
 if(!smallInt(h,4)||!Number.isInteger(n))return false;
 if(kind==='perk'){
  if(!perkReady(a,h,n))return false;
  const cost=perkCost(n,a.perks[h][n]);if(a.sparks<cost)return false;
  a.sparks-=cost;a.perks[h][n]++;
  grantMilestones(a,h,Math.floor(n/perkSize));
  if(h===3)a.fields=chosenFields(a.perks[h],a.fields);return true
 }
 if(kind==='core'||kind==='echo'){
  if(!smallInt(n,2)||a[kind][n]>=(kind==='core'?baseLimit:Number.MAX_SAFE_INTEGER))return false;
  const currency=kind==='echo'?'cores':'sparks',price=kind==='echo'?1:baseCost(a[kind][n]);
  if(a[currency]<price)return false;
  a[currency]-=price;a[kind][n]++;return true
 }
 if(kind==='minor'&&minorReady(a,h,n)){
  const {price,cell}=minorInfo(n);
  if(a.sparks<price)return false;
  a.sparks-=price;a.forks[h][Math.floor(n/forkSize)]|=1<<cell;
  return true
 }
 if(kind==='study'&&studyReady(a,h,n)){
  const price=studyCosts[a.studies[h][n]];
  if(a.sparks<price)return false;
  a.sparks-=price;a.studies[h][n]++;return true
 }
 if(kind==='arm'&&unlockReady(a,h,n)){
  const cost=branchCosts[designDepth(n)-1];
  if(a.sparks<cost)return false;
  a.sparks-=cost;a.path[h][familyOf(n)]++;return true
 }
 if(kind==='style'&&smallInt(n,14)&&!ownsStyle(a,h,n)&&styleReady(a,h,n)){
  const cost=styleCosts[n%3];if(a.sparks<cost)return false;
  a.sparks-=cost;a.plans[h]|=1<<n;a.using[h]=n;return true
 }
 return false
}
function prestigeGain(a){
 return Math.min(Number.MAX_SAFE_INTEGER-a.cores,a.core.reduce((sum,r)=>sum+completeRanks(r),0))
}
function rebirth(a){
 const gain=prestigeGain(a);if(!gain)return false;
 let left=gain;
 for(let i=0;i<3&&left;i++){
  const used=Math.min(left,completeRanks(a.core[i]));a.core[i]-=used*rankLimit;left-=used
 }
 a.cores+=gain;a.cycles++;return true
}
function trainingCard(a,h){
 return {core:a.core.slice(),maneuver:h===3?a.maneuver:undefined,fields:h===3?a.fields.slice():[],perks:a.perks[h].slice(),echo:a.echo.slice(),path:a.path[h].slice(),study:a.studies[h].slice(),minor:minorRanks(a,h),style:a.using[h]}
}
function validCard(v){
 return !!v&&(v.maneuver===undefined||knowsCrew(v.path,v.maneuver))&&(v.fields===undefined||Array.isArray(v.fields)&&v.fields.length<=2&&v.fields.every(i=>smallInt(i,4)))&&isVector(v.core,3,baseLimit)&&(v.perks===undefined||isVector(v.perks,perkCount,rankLimit))&&isVector(v.echo,3,Number.MAX_SAFE_INTEGER)&&isVector(v.path,10,4)&&
  (v.study===undefined||isVector(v.study,10,2))&&
  (v.minor===undefined||isVector(v.minor,minorStats.length,45))&&
  (v.style===-1||smallInt(v.style,14))
}
const sparkPace=[0,4,2,1];
const waveSparks=(w,d)=>w+(sparkPace[d]?Math.floor(w/sparkPace[d]):0);
const sparkRate=d=>['1 за волну','1 за волну + 1 за каждую 4-ю','1 за волну + 1 за каждую 2-ю','2 за волну'][d];
const receiptBase=b=>waveSparks(b.waves,b.diff)+b.drops+Math.floor(b.income/500);
const receiptTotal=b=>Math.min(Number.MAX_SAFE_INTEGER,receiptBase(b)*(b.multiplier||1));
function earn(p,n){
 p.coins=wrapNumber(p.coins+n);
 if(n>0&&p.book)p.book.income=wrapNumber(p.book.income+n)
}
function awardRun(a,p){
 const b=p.book,h=b.hero,total=receiptTotal(b),badges=[];
 let receipt=a.receipts.find(r=>r[0]===b.id);
 if(!receipt){receipt=[b.id,0];a.receipts.push(receipt);if(a.receipts.length>24)a.receipts.shift()}
 // A saved solo run can outlive the rolling list after many co-op games.
 const paid=Math.max(receipt[1],smallInt(b.paid,Number.MAX_SAFE_INTEGER)?b.paid:0);
 const add=Math.max(0,total-paid);
 a.sparks=Math.min(Number.MAX_SAFE_INTEGER,a.sparks+add);
 a.earned=Math.min(Number.MAX_SAFE_INTEGER,a.earned+add);
 b.paid=receipt[1]=paid+add;
 const w=b.waves;
 if(b.trio?b.mode===0&&w>=5||b.mode===1&&w>=10:b.mode===0&&w>=20)a.worlds[h]|=1<<b.world;
 const steps=[b.trio?(b.mode===1?2*w:b.mode===0?4*w:0):b.mode===0?w:0,b.styleWaves,b.mode===2?w:0,b.diff===3?w:0,!b.trio&&b.mode===1&&w>=40?4:a.worlds[h].toString(2).split('1').length-1];
 const caps=[20,20,40,20,4];
 for(let i=0;i<5;i++){
  a.records[h][i]=Math.max(a.records[h][i],Math.min(caps[i],steps[i]));
  const n=skinForGoal(h,i);
  if(a.records[h][i]>=caps[i]&&!ownedLook(a,h,n)){a.owned[h]|=1<<n;badges.push(n)}
 }
 return {add,badges,total}
}
const maxhp=p=>Math.max(1,Math.round((heroes[p.h][6]+giantLife(p)+p.it.life*25+attr(p,'hp')+baseValue(0,p.core?.[0]||0)+(p.classicEcho?3*(p.echo?.[0]||0):0)+(p.h===2?15*talent(p,2):0))*(1+(echoPct(p,0)+attr(p,'vitality'))/100)*(p.glass?.1:1)));
const cool=p=>Math.max(6,heroes[p.h][8]-attr(p,'skillTime')-traitCooldown(p)-p.it.skill*.35-p.it.hourHand-Number(!!mutated(p,29)))/(1+(mutated(p,8)?.1:0));
const need=p=>Math.floor(8+4*p.lv+Math.pow(p.lv,1.32));
const slotsCost=p=>20+(p.slots-2)*15;
const rollCost=p=>p.it.voucher&&p.roll===0?0:6+p.roll*3;
const interest=p=>p.it.vault&&p.coins>=30?5:0;
// The new yellow rank is halfway between the old purple and red ones.
const priceStep=r=>r<3?r:r===3?2.5:r-1;
const gunCost=(g,r)=>Math.ceil((23+(familyOf(g)>=3?5:0))*1.52**priceStep(r));
const followerPower=r=>[20,32,44,50,56][r];
const rushPower=[1,1.29,1.62,2.04,2.54,3.12,3.83,4.66];
const rankPower=[1,1.55,2.55,3.35,4.4,7.7,13.6,24];
const reinforced=r=>r>=redTier+2;
const maxRank=rankPower.length-1,gpower=r=>rankPower[r];
const mastered=(p,g)=>p.ws.some(w=>w.g===g&&w.r>=maxRank);
const weaponPool=p=>(p.armory?soloIds[p.h]:arsenal(p.h).map((_,i)=>i)).filter(i=>canUseWeapon(p,i)&&!mastered(p,i));
// Five equipment rarities. Red weapons can be reinforced three more times.
const rankTier=r=>Math.min(redTier,r), numerals=['I','II','III','IV','V'];
const rankLabel=r=>numerals[rankTier(r)]+(r>redTier?' +'+(r-redTier):'');
const rarityOf=r=>rankLabel(r)+' · '+rarities[rankTier(r)];
const powerColors={
 normal:'#fff7ea',crit:'#ffe056',fire:'#ff903c',poison:'#a3f55c',ice:'#68e5ff',
 piercing:'#abfcff',shock:'#bf97ff',blast:'#ffb769',mech:'#86bcff',melee:'#ffa1ca',void:'#bd94ff',blight:'#ff77af',mark:'#ff6bba',plasma:'#ed8cff',
 heal:'#68f6b0',ouch:'#ff586f',evade:'#89bbff',money:'#ffd563',xp:'#6df9ff',trap:'#ff85a4'
};
// Key, title, bonus by tier, unit, existing icon, short help, accent.
const training=[
 ['hp','Здоровье',[12,22,34,42,50],'',5,'Максимум и текущее здоровье','heal'],
 ['regen','Регенерация',[0.5,1,1.5,1.9,2.4],'/с',7,'Восстановление здоровья в бою','heal'],
 ['drain','Вампиризм',[2,4,6,8,10],'%',15,'Шанс вернуть 1 здоровье при попадании, до 6 раз в секунду','heal'],
 ['dmg','Общий урон',[3,5,7,9,12],'%',0,'Усиливает любой урон героя','normal'],
 ['melee','Ближний бой',[10,18,30,38,46],'',54,'Удар лапой вокруг героя каждые 1,2 с. Усиливает лезвия','melee'],
 ['ranged','Стрельба',[1,2,4,6,7],'',55,'Дополнительный урон каждой пуле','normal'],
 ['elem','Сила стихий',[5,7,10,13,16],'%',53,'Огонь, холод, яд, Бездна, заражение, электричество и плазма','fire'],
 ['haste','Скорострельность',[4,6,8,10,12],'%',1,'Чаще стреляет всё оружие','normal'],
 ['crit','Шанс крита',[2,4,6,8,10],'%',2,'Вероятность критического выстрела','crit'],
 ['mech','Инженерия',[5,7,10,13,16],'%',31,'Урон дронов, турелей, мин и подкрепления','mech'],
 ['range','Дальность',[18,32,50,63,76],'',59,'Радиус поиска цели для оружия','normal'],
 ['armor','Защита',[2,4,6,8,10],'%',6,'Снижение входящего урона до 75%','evade'],
 ['evade','Уклонение',[2,4,6,8,10],'%',24,'Шанс избежать урона до 70%','evade'],
 ['pace','Скорость бега',[3,5,7,9,12],'%',4,'Движение по арене','xp'],
 ['luck','Удача',[10,20,35,45,55],'',63,'Больше шансов на редкие предметы и улучшения','poison'],
 ['harvest','Доход',[5,9,15,20,24],'',64,'Дополнительные монеты в конце волны','money']
];

// The saved ID, price, stack cap and rarity stay stable when a new wave
// changes class. Pick one description for every place an item is shown.
const closeGear={
 crit:['Чутьё бойца','Крит за 32 заряда. Каждая копия даёт 1 заряд за атаку'],
 ram:['Лапа боксёра','+12 к ближнему бою. Усиливает атаки оружия и удар лапой каждые 1,2 с'],
 power:['Мел сумоиста','+0,5 к урону оружия'],
 pierce:['Тяжёлый сердечник','+1 к урону каждого удара'],
 multi:['Раздвоитель','+8% к урону каждого удара'],
 drone:['Железный спутник','Вращается вокруг тебя и таранит врагов вблизи'],
 star:['Сверхновая','Каждый 8-й удар взрывается вокруг тебя. Улучшения сокращают интервал'],
 shell:['Бинты бойца','−3 мс между ударами'],
 mech:['Редуктор','+1 к урону спутников, питомцев, тяжёлой пяты, грозовой ладони и двойника'],
 ric:['Отмашка','Дополнительная цель за 12 зарядов. Каждая копия даёт 1 заряд за результативный удар'],
 boom:['Топот','Если враг рядом, раз в 4 с наносит 65 урона за уровень и отталкивает'],
 sentry:['Барабан ринга','+1 дополнительная волна с половиной урона после «Землетрясения»'],
 urchin:['Морской ёж','При ранении отталкивает врагов вокруг и наносит по 38 урона за уровень'],
 mine:['Тяжёлая пята','Топот раз в 4 с. По 70 урона за уровень всем вокруг'],
 nail:['Хищный шип','+3 к урону крита, +3 мс между атаками'],
 cannon:['Фарфоровый кастет','+2 к урону оружия. Входящий урон выше на 1'],
 gyro:['Гиростабилизатор','+3% к шансу крита. Спутники и грозовая ладонь тоже могут наносить критический урон'],
 tower:['Грозовая ладонь','Раз в 1,3 с бьёт ближнюю цель и передаёт разряд ещё трём врагам'],
 salvo:['Тяжёлый замах','Каждый 5-й удар получает +10% к урону'],
 mirrorbot:['Теневой двойник','Вблизи повторяет атаку сильнейшего оружия с 12% базовой мощности']
};
const workshopGear={
 coral:['Белый коралл','Через 0,6 с без движения даёт +1 здоровья в секунду за копию в одиночном режиме.'],
 plate:['Бронедверь','Через 0,6 с без движения поглощает 1 урона за копию в одиночном режиме.'],
 straw:['Трубочка','+1 здоровья за 18 попаданий, −2 монеты за этап. В одиночном режиме срабатывает до 2 раз в секунду.'],
 anchor:['Чугунный якорь','Через 0,6 с без движения даёт +0,5 к урону установок за копию в одиночном режиме.'],
 power:['Силовой привод','+0,5 к урону всех установок'],
 boom:['Подрывной модуль','Каждые 4 с вызывает взрыв под ближайшим врагом. По 65 урона за уровень'],
 cannon:['Хрупкий реактор','+2 к урону оружия. Входящий урон выше на 1'],
 ram:['Гидравлическая клешня','+12 к гидравлике. Клешня бьёт вокруг тебя раз в 1,2 с'],
 mech:['Редуктор','+1 к урону установок, дронов и питомцев'],
 pierce:['Сердечник','+1 пробитие гвоздям и ракетам, +1 урона остальным установкам'],
 multi:['Раздвоитель','+1 снаряд. Общий урон залпа или атаки +8% за копию'],
 star:['Сверхновая','Каждая 8-я атака вызывает взрыв. Улучшения сокращают интервал'],
 shell:['Сервопривод','−3 мс между атаками. Снаряды летят на 36 ед./с быстрее. Мины взводятся на 20 мс раньше'],
 sentry:['Запасная опора','За каждый уровень умение ставит ещё одну копию устройства на 7 с'],
 nail:['Хищный шип','Крит даёт +1 пробитие гвоздям и ракетам, остальным +3 урона. +3 мс между атаками'],
 salvo:['Орган залпа','Каждая 5-я атака наносит на 10% больше урона. У стрелковых установок залп делится ещё на 4 снаряда'],
 mirrorbot:['Робот-двойник','Дрон повторяет атаку сильнейшего устройства с 12% его мощности']
};
function rackItems(overrides){
 return items.map(([key,name,desc,...rest])=>{
  const pair=overrides[key]||[name,desc.replaceAll('стрельбы','атаки').replace('каждой пуле','каждой атаке')
   .replace('Каждый 4-й залп','Каждая 4-я атака')
   .replace('Каждый 5-й залп','Каждая 5-я атака').replace('все выстрелы','все атаки')];
  return [key,...pair,...rest]
 })
}
const itemSets=[items,rackItems(closeGear),rackItems(workshopGear)];
const gearList=h=>itemSets[rackType(h)];
// Each ingredient belongs to exactly one named pair. Extra copies improve
// the item's base effect, never multiply its pair bonus.
const bonds=[
 ['duel','Точный расчёт','crit','force','Ещё +3 урона за критическое попадание.','crit'],
 ['hunt','Большая охота','fin','lure','+3 урона по отмеченным громилам, элите и боссам.','mark'],
 ['stride','С ходу','speed','skates','Ещё +1 урона на бегу.','xp'],
 ['ice','Ледокол','frost','quartz','Замедленные и замороженные цели получают ещё 2 урона.','ice'],
 ['ring','На ринге','armor','ram','+2 урона по врагам в радиусе 95 от героя.','melee'],
 ['guard','Второе дыхание','life','shield','Блок купола восстанавливает 8 здоровья.','heal'],
 ['drive','Двойной привод','spring','mech','Ещё +1 к урону механизмов.','mech'],
 ['arc','Высокое напряжение','shock','drone','Цепная молния перескакивает ещё на одну цель.','shock'],
 ['aid','Дежурная смена','skill','nurse','Импульс медика сокращает ожидание способности на 1 с.','heal'],
 ['learn','Собиратель','mag','xp','Каждая десятая находка в бою даёт ещё 3 опыта.','xp']
].map(([key,name,a,b,desc,color])=>({key,name,a,b,desc,color,ids:[a,b].map(k=>items.findIndex(t=>t[0]===k))}));
const bondFor=Object.fromEntries(bonds.flatMap(b=>b.ids.map(i=>[i,b])));
const bondCount=(p,b)=>Number(!!p.it[b.a])+Number(!!p.it[b.b]);
const completesBond=(p,i)=>bondFor[i]&&!p.it[items[i][0]]&&bondCount(p,bondFor[i])===1;
// Indices are persistent bookmarks. Keep existing rows in save order.
const loadoutPlans=[
 [
  ['Из тени',6,0,0,'nail','Частые попадания в «Тени» разносят критический урон по соседям. Оставь способность для плотной группы.'],
  ['Охота на босса',2,1,1,'pierce','Лови громил и босса на одной линии. Первый крит ставит метку, последующие удары сильнее.']
 ],[
  ['На скорости',9,2,1,'runner','Веди толпу за собой и прорезай ряды диском. Сохраняй рывок для выхода из окружения.'],
  ['Холодный след',7,3,2,'snow','Замедляй передний ряд и перепрыгивай через него. После приземления разворачивайся к группе.']
 ],[
  ['Сумо',0,4,1,'orbit','Выбери «Натиск». Стяни толпу «Землетрясением» и вложи третий удар в ближайшего громилу.'],
  ['Живая стена',6,5,2,'tide','Выбери «Стойкость». Сбивай пули щитом, а от обстрела отходи. Купол страхует от пропущенного удара.']
 ],[
  // The fifteen dockyard plans are tied to progression below.
 ],[
  ['Спасательный отряд',3,8,2,'shield','Отбрасывай толпу взрывами и чаще вызывай резерв. Береги подкрепление для общего лечения.'],
  ['Сбор припасов',4,9,0,'juice','Петляй между скоплениями добычи. Отряд держит цель, пока ты собираешь добычу.']
 ]
].map((rows,h)=>rows.map(([name,g,pair,skill,extra,tip])=>({
 name,h,g,pair,skill,extra:items.findIndex(t=>t[0]===extra),tip
})));
// style, title, first talent, bond, third item, support frame, mutation, field lesson
loadoutPlans[3]=[
 [7,'Огневая линия',0,6,'sentry',7,9,'Подведи громилу под огонь Гагарки. Пока криобашня замедляет подмогу, три снежка подряд оглушат его.'],
 [12,'Грозовая сеть',1,7,'scale',8,10,'Веди толпу через очаги заражения. Огонёк продлит цепь на носителях спор, а лазерный резак добьёт одиночек.'],
 [0,'Бегущий огонь',0,6,'wick',9,12,'Стягивай врагов в одну точку. Зажги передний ряд и дай огню перескочить на тех, кто подходит с тыла.'],
 [1,'Паровой удар',1,8,'flask',7,8,'Заморозь группу у края круга. Подожги отравленных врагов липкими бомбами Физалии.'],
 [2,'Плавучая печь',2,2,'cast31',3,0,'Веди толпу за собой по дуге. На вылете Жароскат подожжёт преследователей, на развороте дожжёт их.'],
 [3,'Капельница',1,0,'gyro',8,4,'Дай врагам войти в смог Дымника. Пока отрава набирает силу, сосредоточь луч резака на вожаке.'],
 [4,'Токсичная гавань',0,8,'mist',9,13,'Собери толпу гравиякорем. Встань так, чтобы шип Крылатки пробил ряд отравленных врагов и набрал силу перед вожаком.'],
 [5,'Зелёный кильватер',2,2,'venom',6,7,'Веди преследователей через мины. Держи ближайшего громилу на прицеле Капельника до пятой дозы, чтобы вылечиться.'],
 [6,'Ледокол',1,3,'relay',2,14,'Веди ряд врагов под рельсотрон. В центре удара Айсберг ненадолго приморозит их к земле.'],
 [8,'Полярный конвой',2,5,'cast32',5,5,'Разверни веер Хвоста кометы поперёк погони. Плавильня добьёт замедлившихся врагов вблизи.'],
 [9,'Эпицентр',0,7,'cast30',4,15,'Сосредоточь якоря у перекрёстка. Чем плотнее скопление вокруг разлома, тем больше соседей заденет разряд.'],
 [10,'Дальний лов',1,8,'mine',9,8,'Держи Удильщика на краю толпы. Гарпун с расстояния бьёт сильнее и тянет врага прямо под гравиякорь.'],
 [11,'Глубинный трал',2,4,'cast33',1,2,'Направь пилы к краю орбиты Чёрной луны. Она отбросит врагов из центра прямо под второй удар.'],
 [13,'Коралловый док',0,1,'gyro',0,3,'Подойди к краю группы и направь Спарку на слабого носителя. При его гибели Звезда рифа заразит соседей.'],
 [14,'Рифовый сборщик',2,9,'compass',3,16,'Собери заражённых в плотную группу. Жабры поглотят споры и усилят залп, а Ракетный улей накроет остатки толпы.']
].map(([style,name,skill,pair,key,partner,mutation,tip])=>{
 const target=styleGear(3,style);
 return {name,h:3,g:familyOf(target),target,style,skill,pair,extra:items.findIndex(t=>t[0]===key),partner,mutation,tip}
});
const bondKeys=Object.fromEntries(bonds.map(b=>[b.key,b]));
function linked(p,key){
 const {a,b}=bondKeys[key];
 return !!(p.it[a]&&p.it[b])
}
const surpriseName=(h,j)=>h===2&&j===3?'Топот':surprises[j];
const mutationInfo=(h,j)=>h===2&&j===5?['prism','Кристаллы','+8% к силе стихий. Каждые 4 с вокруг тебя расходится волна холода.',mutations[j][3]]:mutations[j];
function drills(h){
 const tank=h===2;
 const names={
  haste:['Темп атак',tank?'Сокращает интервал между ударами':'Ускоряет мобильные и стационарные устройства'],
  ranged:[tank?'Сила удара':'Мощность','Дополнительный урон каждой атаке оружия'],
  crit:['Шанс крита','Вероятность критического попадания'],
  ...(tank?{
   range:['Дальность','Каждые 8 очков дают около 2 ед. к радиусу удара, максимум +32 до бонуса стойки'],
   melee:['Ближний бой','35% бонуса усиливает каждый удар. Усиливает лезвия и удар лапой раз в 1,2 с'],
   mech:['Инженерия','Усиливает спутников, питомцев, тяжёлую пяту, грозовую ладонь и двойника']
  }:{
   melee:['Гидравлика','Усиливает лезвия и удар клешнёй вокруг героя каждые 1,2 с'],
   mech:['Инженерия','Усиливает все установки, дронов, питомцев и мины']
  })
 };
 return training.map(t=>{
  const desc=names[t[0]];if(!desc)return t;
  const a=t.slice();a[1]=desc[0];a[5]=desc[1];if(tank&&['ranged','haste','range'].includes(a[0]))a[6]='melee';
  return a
 })
}
const courses=[training,drills(2),drills(3)],coursesFor=h=>courses[rackType(h)];
const actionCount=items.length+training.length;
const extraOptions=q=>
 (q.card===undefined||validCard(q.card))&&
 (q.g===undefined||canUseWeapon(q.card||{},q.g))&&
 (q.difficulty===undefined||validDifficulty(q.difficulty))&&
 (q.looks===undefined||Array.isArray(q.looks)&&q.looks.length===heroes.length&&q.looks.every(v=>Number.isInteger(v)&&v>=0&&v<=5))&&
 (q.rules===undefined||q.rules===ruleBits(q.rules))&&
 (q.legacy===undefined||q.legacy===-1||validGift(q.legacy));
const netActions=['ready','pause','resume','extend','skill','slot','roll','merge','main','style','buy','sell','choose','talent','reroll','points','later','mutate','claim','cashSeal','offer','recall','vow','portal','ultimate'];
function attr(p,k){
 const bonus=boostValue[k];
 return (p.up?.[k]||0)+(p.mods?.[k]||0)+(bonus&&activeBoost(p,bonus[0])?bonus[1]:0)
}
function rebuildGear(p){
 const a=p.it,m=p.mods=minorBonuses(p.minor||[]);
 const active={};
 for(let j=oldItemCount;j<items.length;j++){
  const meta=items[j][7];
  if(a[items[j][0]]&&triggerGroups.includes(meta.mode))(active[meta.mode]??=[]).push(j)
 }
 p.triggers=active;
 for(const i of p.mutations||[])for(const [k,v] of Object.entries(mutations[i][4]))m[k]=(m[k]||0)+v;
 for(const [key,,,,,,mods] of items)if(mods&&a[key]){
  for(const k in mods)m[k]=(m[k]||0)+a[key]*mods[k]
 }
 if(p.rush)for(let i=0;i<items.length;i++){
  const count=a[items[i][0]];if(!count)continue;
  const {stat,n}=rushBoosts[i];m[stat]=(m[stat]||0)+count*n
 }
 if(a.transmit)m.range=(m.range||0)+signalCount(a)*22;
 refreshKit(p);syncElements(p)
}
const signalCount=a=>a.transmit+a.amplify+a.battery;
// Coins, seconds, points and event counters below never feed percentage stats.
// Red/gold equipment, level choices, mutations and permanent traits can do so.
const pace=p=>attr(p,'pace');
const shieldPct=p=>Math.min(75,stanceGuard(p)+attr(p,'armor'));
const flatGuard=p=>attr(p,'shell')+attr(p,'guard')*Math.floor(maxhp(p)/90)+p.it.armor+p.it.bowl+(p.planted>=.6?p.it.plate*(soloEngineer(p)?1:2):0)-p.it.cannon;
const dodgePct=p=>Math.min(70,attr(p,'evade'));
const critPct=p=>Math.min(100,5+(p.h===0?20:0)+attr(p,'crit'));
const generalDamage=p=>echoPct(p,1)+attr(p,'dmg')+buildPower(p);
const critScale=(p,shot=false)=>2+traitLevel(p,'sight')*.005*critPct(p)+(shot&&p.h===0?talent(p,1)*.22:0);
function canCopy(p,i){
 const [key,,,,cap]=items[i];
 return p.it.locker&&key!=='heal'&&key!=='locker'&&p.it[key]+1<cap
}
const priceFor=(p,n)=>Math.max(1,Math.ceil(n)-2*p.it.fare);
const respecPrice=p=>5+3*(p.rerolls||0);
const gainAt=(p,key,r)=>Math.round(training[key][2][r]*(p.it.medal?1.1:1)*100)/100;
// Rarity bands are nested. Yellow takes a slice of purple. It cannot
// displace a red offer or increase the existing chance of a rescue item.
function tierBands(stage,luck=0){
 const f=1+Math.max(0,luck)/100;
 const red=clamp((stage-7)*.0023*f,0,.08);
 const yellow=clamp((stage-5)*.0075*f,0,.09);
 const purple=clamp((stage-3)*.02*f,0,.25);
 const blue=clamp((stage-1)*.06*f,0,.60);
 return [1,blue,purple,yellow+red,red]
}
function tierChances(stage,luck=0){
 const bands=tierBands(stage,luck);
 return bands.map((v,i)=>v-(bands[i+1]||0))
}
function rollTier(stage,luck=0,level=false){
 if(level&&stage%5===0)return stage>=25?4:stage>=15?3:stage>=10?2:1;
 const bands=tierBands(stage,luck),chance=Math.random();
 for(let r=redTier;r>0;r--)if(chance<bands[r])return r;
 return 0
}
function drawItem(pool,r,p){
 // Never promote exhausted low-tier offers above the allowed rarity.
 for(let tier=r;tier>=0;tier--){
  let valid=pool.filter(i=>items[i][5]===tier);
  // Bias only within the rolled tier. If the column kit is exhausted, the
  // regular pool is untouched. No extra draw for other heroes or LAN.
  if(p?.convoy&&valid.length){
   const kit=valid.filter(fieldItem);
   if(kit.length&&Math.random()<.30)valid=kit
  }
  if(valid.length){const poolWeight=valid.reduce((n,i)=>n+(lastChance(i)?1:5),0);
   let ticket=Math.random()*poolWeight;
   const id=valid.find(i=>(ticket-=lastChance(i)?1:5)<0)??valid.at(-1);
   pool.splice(pool.indexOf(id),1);return id}
 }
}
