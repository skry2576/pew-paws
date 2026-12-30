'use strict';
const fs=require('node:fs'),path=require('node:path');
// node test/pace.cjs [0|1] [heroes] [mobile|idle] [seed] [difficulty] [verbose]
const [mode='0',heroes='0432',strategy='mobile',seed='64970',difficulty='1',details='0']=process.argv.slice(2);
if(!/^[01]$/.test(mode)||!/^[0432]+$/.test(heroes)||!['mobile','idle'].includes(strategy)||
   !/^[0-3]$/.test(difficulty)||!Number.isInteger(+seed)||+seed<1||+seed>=2147483647)throw Error('See MODES.md');
const kernel=new Function('Math','Date','mode','hs','strategy','seed','difficulty','details',
 ['data','game'].map(k=>fs.readFileSync(path.join(__dirname,'../game/',k+'.js'),'utf8')).join('\n')+
 ';('+record.toString()+')()');
kernel(Object.create(Math),{now:()=>+seed},+mode,heroes,strategy,+seed,+difficulty,+details);
function record(){
 const base=seed;
 for(const code of hs){
  const h=+code;
  let state=base;
  Math.random=()=>((state=state*16807%2147483647)/2147483647);
  const g=Game.solo({h,g:0,mode,world:0,difficulty,mount:h===2?0:h===3?1:0,view:{w:400,h:852}});
  const p=g.ps[0],mobile=strategy==='mobile',report=[];
  let input={x:0,y:0},peak=0,next=30;
  const pickLevel=()=>{
   if(rushKit(p)){
    const newArm=p.choices.find(g=>g>=0&&!p.ws.some(w=>w.g===g));
    const main=p.ws.find(w=>w.r<maxRank);
    const next=newArm!=null&&(!main||p.lv%3!==0)?newArm:(main?.g??p.choices[0]);
    return g.action(0,'forge',next)
   }
   if(p.draft&&(p.ws.length<5||Math.random()<.56))return g.action(0,'draft',p.draft.g);
   const key=h===2?1:h===3?0:h===4?1:0;
   if(talent(p,key)<3&&p.lv%4===2)return g.action(0,'talent',key);
   const weights={regen:9,hp:7,dmg:5,melee:h===2?9:2,elem:3,crit:5,ranged:6,haste:6,range:4,armor:7,drain:8};
   const score=i=>i<items.length?(items[i][6]?.hp?8:mode===0?8:5)+items[i][5]*2:(weights[training[i-items.length][0]]||1)+2*p.grades[i];
   g.action(0,'choose',p.choices.slice().sort((a,b)=>score(b)-score(a))[0]);
  };
  const shop=()=>{
   const afford=()=>p.shop.filter(a=>a&&a.cost<=p.coins);
   let j=0;
   while(afford().length&&j++<18){
    const a=afford().find(a=>a.g!==undefined&&p.ws.length<8&&(p.slots>p.ws.length||a.cost+slotsCost(p)<=p.coins))||
     afford().find(a=>a.key!==undefined&&(a.key!==26||p.hp<maxhp(p)-38));
    if(!a)break;
    if(a.g!==undefined&&p.slots===p.ws.length)g.action(0,'slot');
    g.action(0,'buy',p.shop.indexOf(a))
   }
   if(p.labMenu.length&&p.mutagen>=mutationCost(p))g.action(0,'mutate',p.labMenu[0]);
   g.action(0,'ready')
  };
  const track=()=>{
   const path={x:-Math.sin(g.t*.66),y:Math.cos(g.t*.66)};
   let box=g.crates?.reduce((a,c)=>!a||dist(c,p)<dist(a,p)?c:a,null);
   if(g.breach&&(!box||dist(g.breach,p)<dist(box,p)))box=g.breach;
   if(box){
    const d=Math.max(.01,dist(box,p));
    path.x=(box.x-p.x)/d;path.y=(box.y-p.y)/d
   }
   let dx=0,dy=0;
   for(const e of g.en){
    const d=Math.max(.01,dist(p,e)),gap=d-e.rad;if(gap>92)continue;
    const k=1.2*Math.min(2,40/Math.max(8,gap))**2;
    dx+=k*(p.x-e.x)/d;dy+=k*(p.y-e.y)/d
   }
   let ax=path.x+dx,ay=path.y+dy;
   const o=Math.max(.0001,Math.hypot(ax,ay));
   input={x:ax/o,y:ay/o}
  };
  const summary=()=>({seconds:Math.round(g.t),combatSeconds:Math.round(g.rush?rushAge(g):g.t),level:p.lv,passives:p.traits?.map(t=>[t.id,t.rank]),rift:Math.round(g.riftTime||0),kills:p.kills,hp:Math.round(p.hp),maxHp:maxhp(p),
   weapons:p.ws.map(w=>w.r),items:Object.values(p.it).reduce((n,i)=>n+i,0),chests:g.opened||0,
   sparks:receiptTotal(p.book),enemyHealth:Math.round(g.pressure().health*29*hpScale*difficulties[difficulty].hp),mutagen:p.mutagen});
  for(let j=0;j<60*(mode===0?394:665);j++){
   if(g.phase==='upgrade'){pickLevel();continue}
   if(g.phase==='shop'){shop();continue}
   if(g.phase==='reel'){
    if(!rushKit(p)){g.action(0,'accept');continue}
    const score=v=>2*v.tier+(v.trait===undefined?(items[v.item][6]?.hp?6:3):[0,1,2,3,4].includes(v.trait)?12:2);
    const cards=g.reel.options,highest=Math.max(...cards.map(score));
    if(highest<7&&g.reel.free)g.action(0,'spin');else g.action(0,'takeReward',cards.findIndex(v=>score(v)===highest));
    continue
   }
   if(g.phase!=='play')break;
   if(mobile){
    if(!p.cd&&!g.collection)g.skill(p);
    if(j%8===0)track()
   }
   g.step(1/60,[input]);
   peak=Math.max(peak,g.en.length);
   if(g.t+1e-6>=next){
    report.push(summary());next+=mode===0?30:60
   }
  }
  console.log(JSON.stringify({mode,strategy,hero:heroes[h][0],result:g.phase,peak,...summary(),samples:details?report:undefined}))
 }
}
