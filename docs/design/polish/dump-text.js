var out=[];
var pg=figma.root.children.find(function(p){return p.name.indexOf(PAGE_PREFIX)==0;});
await pg.loadAsync();
pg.children.forEach(function(fr){
  var arr=[];
  (function walk(n){
    if(n.type==='TEXT'){
      arr.push(n.characters+' ['+n.fontSize+']');
    }
    if(n.children) n.children.forEach(walk);
  })(fr);
  out.push('## '+fr.name+'\n'+arr.join(' | '));
});
return out.join('\n\n');
