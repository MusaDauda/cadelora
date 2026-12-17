var names={};
var pages=figma.root.children.filter(function(p){return /^(16|17|18|19) -/.test(p.name);});
for(var i=0;i<pages.length;i++){await pages[i].loadAsync();}
for(var i=0;i<pages.length;i++){
  pages[i].children.forEach(function(fr){
    (function walk(n){
      if(n.name && (n.name.indexOf('icon')===0 || n.name.indexOf('logo')===0)) names[n.name]=(names[n.name]||0)+1;
      if(n.children) n.children.forEach(walk);
    })(fr);
  });
}
return JSON.stringify(names);
