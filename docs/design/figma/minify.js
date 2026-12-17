const fs=require('fs');
function minify(src){
  let out=''; let i=0; const n=src.length;
  while(i<n){
    const c=src[i], d=src[i+1];
    if(c==='/'&&d==='*'){ i+=2; while(i<n && !(src[i]==='*'&&src[i+1]==='/')) i++; i+=2; continue; }
    if(c==='/'&&d==='/'){ i+=2; while(i<n && src[i]!=='\n') i++; continue; }
    if(c==='\''||c==='"'||c==='`'){
      const q=c; out+=c; i++;
      while(i<n){ const ch=src[i]; out+=ch; i++; if(ch==='\\'){ out+=src[i]; i++; continue;} if(ch===q) break; }
      continue;
    }
    if(/\s/.test(c)){
      // collapse whitespace
      let j=i; while(j<n && /\s/.test(src[j])) j++;
      const prev=out[out.length-1]; const next=src[j];
      if(prev && next && !/[({[,;:=]/.test(prev) && !/[)}\],;:=]/.test(next)) out+=' ';
      i=j; continue;
    }
    out+=c; i++;
  }
  return out;
}
const files=process.argv.slice(2);
for(const f of files){ const m=minify(fs.readFileSync(f,'utf8')); const out=f.replace(/\.js$/,'.min.js'); fs.writeFileSync(out,m); console.log(out, m.length); }
