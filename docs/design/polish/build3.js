const fs=require('fs');
const {minifyJS}=require('./minify.js');
const rt=fs.readFileSync('design/polish/rt.js','utf8');
const base=rt.slice(0,29263);
const fixes=minifyJS(fs.readFileSync('design/polish/fixes.js','utf8'));
fs.writeFileSync('design/polish/rt-fix.js',base+'\n'+fixes);
let n=fs.readFileSync('design/polish/normalize.js','utf8');
function extract(src,name){const i=src.indexOf('function '+name);let depth=0,j=src.indexOf('{',i),k=j;for(;k<src.length;k++){if(src[k]==='{')depth++;else if(src[k]==='}'){depth--;if(depth===0){k++;break;}}}return src.slice(i,k);}
const pre="function isChrome(n){return n.name&&n.name.indexOf('App Chrome')===0;}function eachContent(root,fn){(function w(n){if(isChrome(n))return;fn(n);if(n.children)n.children.slice().forEach(w);})(root);}function rgbHex(c){if(!c)return'';return[c.r,c.g,c.b].map(function(v){var s=Math.round(v*255).toString(16);return s.length<2?'0'+s:s;}).join('').toUpperCase();}function setFillHex(n,h,op){n.fills=[{type:'SOLID',color:hex(h),opacity:op===undefined?1:op}];}function textHex(t){if(t.fills&&t.fills[0]&&t.fills[0].type==='SOLID')return rgbHex(t.fills[0].color);return'';}";
const post=fs.readFileSync('design/polish/rt-fix.js','utf8')+'\n'+minifyJS(pre+extract(n,'normalizeKPIs')+'\n'+extract(n,'cleanGlyphs'));
fs.writeFileSync('design/polish/rt-post.js',post);
console.log('fix',fs.readFileSync('design/polish/rt-fix.js','utf8').length,'post',post.length);
