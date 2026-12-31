const fs=require('node:fs'),path=require('node:path');
const read=k=>fs.readFileSync(path.join(__dirname,k),'utf8');
const pack=k=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,k+'.png')).toString('base64');
const web=process.argv.includes('--web');
if(web&&process.argv.includes('--android'))throw Error('Choose one platform');
const tracks=['','sugar','clockwork','sector'].map(k=>k&&fs.readFileSync(path.join(__dirname,'music',k+'.mp3')).toString('base64'));
const core=['data','game','art','sprites','bestiary','cast','looks','trinkets','wear','particles','crew','convoy','fieldArt','dojo','kata','arsenal','field','scene','ui','rushUI','flow','display','supplies','tactics','progress','treeView','mobile','daily','audio','client',...(web?['web']:[])].map(k=>read(k+'.js')).join('\n').replace('/* MUSIC */[]',()=>JSON.stringify(tracks));
new Function(core);
let html=read('index.html');
if(web)html=html.replace('<script>',()=>read('web.html')+'\n<script>');
html=html.replace('/* css */',()=>['styles','daily','flow'].map(k=>read(k+'.css')).join('\n')+(web?'\n'+read('web.css'):'')).replace('/* core */',()=>core).replaceAll('@ROOF@',pack('roof')).replaceAll('@LOGO@',pack('logo')).replace(/\r\n?/g,'\n');
if(web){
 const id=require('node:crypto').createHash('sha256').update(html).digest('hex').slice(0,12);
 html=html.replace('@BUILD@',id);
 fs.writeFileSync(path.join(__dirname,'../docs/version.json'),JSON.stringify({id})+'\n');
}
const hash=require('node:crypto').createHash('sha256').update(html.split('<script>')[1].split('</script>')[0]).digest('base64');
const connect=process.argv.includes('--android')?"'none'":"'self'";
html=html.replace('<meta charset="utf-8">',`<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'sha256-${hash}'; connect-src ${connect}; base-uri 'none'; form-action 'none'; frame-src 'none'">`);
const out=web?path.join(__dirname,'../docs/index.html'):path.resolve(process.argv[2]||path.join(__dirname,'Pew-Paws.html'));
fs.writeFileSync(out,html);
console.log(out,fs.statSync(out).size);
