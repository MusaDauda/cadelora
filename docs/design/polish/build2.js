const fs=require('fs');
const {minifyJS}=require('./minify.js');
const dir='design/polish/';
const paths=JSON.parse(fs.readFileSync('design/logos/logo-paths.json','utf8'));
const needed=['claude','openai','googlegemini','cursor','archil','amazons3','cloudflare','googlecloud','minio','modal','flydotio','e2b','nodedotjs','python','go','ubuntu'];
const colors={claude:'#D97757',googlegemini:'#9B8CFF',cloudflare:'#F38020',amazons3:'#FF9900',googlecloud:'#6BA4FF',minio:'#E0566E',modal:'#8CF06A',flydotio:'#9B7BFF',openai:'#FAFAFA',cursor:'#FAFAFA',archil:'#FAFAFA',e2b:'#FAFAFA',nodedotjs:'#8CC84B',python:'#6BA4FF',go:'#5DC9E2',ubuntu:'#F38020'};
let lp={}; needed.forEach(n=>lp[n]=paths[n]);
let logos='var LOGO_PATHS='+JSON.stringify(lp)+';\nvar LOGO_COLOR='+JSON.stringify(colors)+';\n';
logos+='function logoSvg(name,size,color){var p=LOGO_PATHS[name];if(!p)throw new Error("missing logo "+name);return \'<svg xmlns="http://www.w3.org/2000/svg" width="\'+size+\'" height="\'+size+\'" viewBox="0 0 24 24"><path fill="\'+color+\'" d="\'+p+\'"/></svg>\';}\n';
logos+='function logoNode(parent,name,x,y,size,color){var c=color||LOGO_COLOR[name]||"#FAFAFA";var n=figma.createNodeFromSvg(logoSvg(name,size,c));parent.appendChild(n);n.x=x;n.y=y;n.name="logo/"+name;n.fills=[];n.clipsContent=false;return n;}\n';

const core=minifyJS(fs.readFileSync(dir+'core.js','utf8'));
const v3=minifyJS(fs.readFileSync(dir+'v3.js','utf8')+'\n'+fs.readFileSync(dir+'normalize.js','utf8')+'\n'+fs.readFileSync(dir+'fixes.js','utf8'));
const out=core+'\n'+logos+'\n'+v3;
fs.writeFileSync(dir+'rt.js',out);
console.log('rt',out.length,'core',core.length,'logos',logos.length,'v3',v3.length);
