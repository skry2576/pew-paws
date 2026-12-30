'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
function sheet(width,height=width){
 let image=new Uint8ClampedArray(width*height*4);
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:a=>{image=a.data},drawImage:()=>{},
  fillRect(x,y){const k=4*(x+y*width),n=parseInt(this.fillStyle.slice(1),16);image[k]=n>>16;image[k+1]=n>>8&255;image[k+2]=n&255;image[k+3]=255}};
 return {width,height,getContext:()=>ctx,read:()=>image}
}
const read=id=>fs.readFileSync(path.join(__dirname,'../game/'+id+'.js'),'utf8');
const code=read('looks'),wear=read('wear'),roof=wear.slice(wear.indexOf('const roofFor='),wear.indexOf('function attachment('));
const art=read('art'),ink=art.slice(art.indexOf('const ink='),art.indexOf('function sheet('));
const pixelGrid=art.slice(art.indexOf('function make('),art.indexOf('const coinSprite='))+read('sprites').split('const rust=')[0];
const actors=read('dojo').split(' const weapons=')[0]+' return {frame,portrait,costumes}})();';
const {Wardrobe,roofFor}=new Function('sheet',ink+pixelGrid+code+actors+'\n'+roof+'\nreturn {Wardrobe,roofFor}')(sheet);
let count=0;
const unique=new Set();
for(const h of [0,1,2,4]){
 assert.equal(Wardrobe.names[h].length,5);
 for(let v=0;v<(h===2?6:5);v++){
  const cap=roofFor({h,skin:v});
  for(const armed of [false,true]){
   const gait=new Set();
   for(let pose=0;pose<Wardrobe.runFrames+3;pose++){
    const frame=Wardrobe.frame(h,v,pose,armed),data=frame.read();count++;
    assert.equal(frame,Wardrobe.frame(h,v,pose,armed));
    assert.equal(frame.joints.feet.length,2,h+'/'+v+'/'+pose+' foot anchors');
    assert.equal(frame.joints.hands.length===0,armed,h+'/'+v+'/'+pose+' wrists');
    for(const j of [...frame.joints.feet,...frame.joints.hands]){
     assert(Number.isFinite(j.x+j.y+j.angle));
     const x=Math.round(j.x/1.25+40),y=Math.round((j.y+25)/1.25+40);
     assert(data[4*(80*y+x)+3],h+'/'+v+'/'+pose+' anchor outside body')
    }
    assert.equal(frame.width,80);assert.equal(frame.height,80);
    let painted=0;
    for(let j=3;j<data.length;j+=4)if(data[j]){
     painted++;assert.equal(data[j],255,'binary coverage');
     const n=j>>2,x=n%80,y=Math.floor(n/80);
     assert(Math.min(x,y)>0&&Math.max(x,y)<79,'clipped sprite');
     assert(75-1.25*y<=cap,'cropped ears or headgear')
    }
    assert(painted>500);
    const rendered=Buffer.from(data).toString('base64');
    if(pose<Wardrobe.runFrames)gait.add(rendered);
    if(pose===Wardrobe.rest)unique.add(rendered)
   }
   assert(gait.size>=14,'static run cycle')
  }
 }
}
assert.equal(unique.size,42);
console.log('Wardrobe OK.',count,'frames with clean silhouettes, distinct outfits and armed stances.');
