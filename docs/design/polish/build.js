const fs=require('fs');
const dir='design/polish/';
const paths=JSON.parse(fs.readFileSync('design/logos/logo-paths.json','utf8'));
const needed=['claude','openai','googlegemini','cursor','archil','amazons3','cloudflare','googlecloud','minio','modal','flydotio','e2b','nodedotjs','python','go','ubuntu','stripe'];
const colors={claude:'#D97757',googlegemini:'#9B8CFF',stripe:'#7A73FF',cloudflare:'#F38020',amazons3:'#FF9900',googlecloud:'#6BA4FF',minio:'#E0566E',modal:'#8CF06A',flydotio:'#9B7BFF',openai:'#FAFAFA',cursor:'#FAFAFA',archil:'#FAFAFA',e2b:'#FAFAFA',nodedotjs:'#8CC84B',python:'#6BA4FF',go:'#5DC9E2',ubuntu:'#F38020'};
let lp={}; needed.forEach(n=>lp[n]=paths[n]);
let logos='var LOGO_PATHS='+JSON.stringify(lp)+';\nvar LOGO_COLOR='+JSON.stringify(colors)+';\n';
logos+='function logoSvg(name,size,color){var p=LOGO_PATHS[name];if(!p)throw new Error("missing logo "+name);return \'<svg xmlns="http://www.w3.org/2000/svg" width="\'+size+\'" height="\'+size+\'" viewBox="0 0 24 24"><path fill="\'+color+\'" d="\'+p+\'"/></svg>\';}\n';
logos+='function logoNode(parent,name,x,y,size,color){var c=color||LOGO_COLOR[name]||"#FAFAFA";var n=figma.createNodeFromSvg(logoSvg(name,size,c));parent.appendChild(n);n.x=x;n.y=y;n.name="logo/"+name;n.fills=[];n.clipsContent=false;return n;}\n';
logos+='function logoTile(parent,name,x,y,size,o){o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(size,size);f.cornerRadius=o.r===undefined?Math.round(size*0.25):o.r;f.fills=[{type:"SOLID",color:lhex(o.fill||"#141414")}];f.strokes=[{type:"SOLID",color:lhex(o.border||"#242424")}];f.strokeWeight=1;f.strokeAlign="INSIDE";f.clipsContent=false;f.name="logo-tile/"+name;var ls=o.logoSize||Math.round(size*0.58);logoNode(f,name,Math.round((size-ls)/2),Math.round((size-ls)/2),ls,o.color||LOGO_COLOR[name]||"#FAFAFA");return f;}\n';
function minify(src){
  return src.replace(/\r/g,'').replace(/\/\*[\s\S]*?\*\//g,'').split('\n').map(l=>l.trim()).filter(l=>l && !l.startsWith('//')).join('\n');
}
const core=fs.readFileSync(dir+'core.js','utf8');
const v3=minify(fs.readFileSync(dir+'v3.js','utf8')+'\n'+fs.readFileSync(dir+'normalize.js','utf8'));
const out=core+'\n'+logos+'\n'+v3;
fs.writeFileSync(dir+'rt.js',out);
console.log('rt.js',out.length,'logos',logos.length,'v3',v3.length);
