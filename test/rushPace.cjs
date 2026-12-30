'use strict';
const fs=require('node:fs'),path=require('node:path');
// node test/rushPace.cjs 0 [heroes] [mobile|idle|walk|chase] [seed] [difficulty] [verbose]
const [mode='0',heroes='0432',strategy='mobile',seed='64970',difficulty='3',details='0']=process.argv.slice(2);
if(!/^0$/.test(mode)||!/^[0432]+$/.test(heroes)||!['mobile','idle','walk','chase'].includes(strategy)||
   !/^[0-3]$/.test(difficulty)||!Number.isInteger(+seed)||+seed<1||+seed>=2147483647)throw Error('See RUSH.md');
const kernel=new Function('opt','Math','Date','mode','hs','strategy','seed','difficulty','details',
 ['data','game'].map(k=>fs.readFileSync(path.join(__dirname,'../game/',k+'.js'),'utf8')).join('\n')+
 ';('+record.toString()+')()');
kernel({end:+(process.env.END||375),gun:+(process.env.GUN||0),veteran:process.env.VET==='1'},Object.create(Math),{now:()=>+seed},+mode,heroes,strategy,+seed,+difficulty,+details);
function record(){
 const base=seed;
 for(const code of hs){
  const h=+code;
  let state=base;
  Math.random=()=>((state=state*16807%2147483647)/2147483647);
  const card=trainingCard(profileOf(),h);
  if(opt.veteran){card.core=[35,35,35];card.echo=[8,10,6];card.path.fill(2);card.study.fill(1)}
  const g=Game.solo({h,g:opt.gun,card,mode,world:0,difficulty,mount:h===2?0:h===3?1:0,view:{w:400,h:852}});
  const p=g.ps[0],mobile=strategy==='mobile',report=[];
  let input={x:0,y:0},peak=0,next=30;
  const pickLevel=()=>{
   const newArm=p.choices.find(g=>g>=0&&!p.ws.some(w=>w.g===g));
   const main=p.ws.find(w=>w.r<maxRank);
   const next=newArm!=null&&(!main||p.lv%3!==0)?newArm:(main?.g??p.choices[0]);
   return g.action(0,'forge',next)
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
   if(strategy==='chase'){ax=path.x;ay=path.y}
   if(strategy==='walk'){
    path.x=input.x||1;path.y=input.y||.674;
    if(Math.abs(p.x-320)>rushHalf-12)path.x=Math.abs(path.x)*Math.sign(320-p.x);
    if(Math.abs(p.y-320)>rushHalf-12)path.y=Math.abs(path.y)*Math.sign(320-p.y);
    ax=path.x;ay=path.y
   }
   const o=Math.max(.0001,Math.hypot(ax,ay));
   input={x:ax/o,y:ay/o}
  };
  let hits=0,lost=0;const summary=()=>({hits,lost,regen:+recovery(p).toFixed(1),bonus:+generalDamage(p).toFixed(1),seconds:Math.round(g.t),combatSeconds:Math.round(g.rush?rushAge(g):g.t),level:p.lv,passives:p.traits?.map(t=>[t.id,t.rank]),rift:Math.round(g.riftTime||0),kills:p.kills,hp:Math.round(p.hp),maxHp:maxhp(p),
   weapons:p.ws.map(w=>w.r),items:Object.values(p.it).reduce((n,i)=>n+i,0),chests:g.opened||0,
   sparks:receiptTotal(p.book),enemyHealth:Math.round(g.pressure().health*29*hpScale*difficulties[difficulty].hp),mutagen:p.mutagen});
  for(let j=0;j<60*(opt.end+115);j++){
   if(g.phase==='upgrade'){pickLevel();continue}
   if(g.phase==='reel'){
    const score=v=>2*v.tier+(v.trait===undefined?(items[v.item][6]?.hp?6:3):[0,1,2,3,4].includes(v.trait)?12:2);
    const cards=g.reel.options,highest=Math.max(...cards.map(score));
    if(highest<7&&g.reel.free)g.action(0,'spin');else g.action(0,'takeReward',cards.findIndex(v=>score(v)===highest));
    continue
   }
   if(g.phase!=='play')break;
   if(strategy!=='idle'){
    if(mobile&&!p.cd&&!g.collection)g.skill(p);
    if(j%8===0)track()
   }
   const hp=p.hp;g.step(1/60,[input]);if(hp>p.hp){hits++;lost+=Math.round(hp-p.hp)}if(rushAge(g)>=opt.end)break;
   peak=Math.max(peak,g.en.length);
   if(rushAge(g)+1e-6>=next){
    report.push(summary());next+=mode===0?30:60
   }
  }
  console.log(JSON.stringify({mode,strategy,hero:heroes[h][0],result:g.phase,peak,...summary(),samples:details?report:undefined}))
 }
}
