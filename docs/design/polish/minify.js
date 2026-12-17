function minifyJS(src){
  src=src.replace(/\r/g,'');
  // remove block comments
  src=src.replace(/\/\*[\s\S]*?\*\//g,'');
  let out='', i=0, n=src.length, prev='';
  let lastWord='';
  function isId(c){return /[A-Za-z0-9_$]/.test(c);}
  while(i<n){
    const c=src[i], d=src[i+1];
    if(c==='/' && d==='/'){ // line comment
      while(i<n && src[i]!=='\n') i++;
      continue;
    }
    if(c==='"' || c==="'" || c==='`'){
      const q=c; out+=c; i++;
      while(i<n){ out+=src[i]; if(src[i]==='\\'){ out+=src[i+1]||''; i+=2; continue;} if(src[i]===q){ i++; break;} i++; }
      prev=q; lastWord=''; continue;
    }
    if(c==='/'){
      // regex if previous significant token suggests
      const isRegex = /[=(:,!&|?{};\n]/.test(prev) || prev==='' || lastWord==='return';
      if(isRegex){
        out+='/'; i++;
        let inClass=false;
        while(i<n){ const ch=src[i]; out+=ch; i++; if(ch==='\\'){ out+=src[i]||''; i++; continue;} if(ch==='[') inClass=true; else if(ch===']') inClass=false; else if(ch==='/' && !inClass) break; }
        while(i<n && /[a-z]/i.test(src[i])){ out+=src[i]; i++; }
        prev='/'; lastWord=''; continue;
      }
    }
    if(/\s/.test(c)){
      // collapse whitespace to single space, will trim later
      while(i<n && /\s/.test(src[i])) i++;
      const nc=src[i];
      if(nc===undefined) break;
      const need = isId(prev) && isId(nc);
      if(need && out[out.length-1]!==' ') out+=' ';
      continue;
    }
    out+=c;
    if(isId(c)){ lastWord+=c; } else { lastWord=''; }
    if(!/\s/.test(c)) prev=c;
    i++;
  }
  // remove spaces around punctuation (safe outside strings? out contains strings; do token-aware again is complex) -> skip
  // join safe newlines
  out=out.replace(/[;{}]\n(?![\/\s]*\/)/g,'');
  return out;
}
module.exports={minifyJS};
