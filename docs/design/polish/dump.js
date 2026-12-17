var out=[];
figma.root.children.forEach(function(p){
  var o={name:p.name, id:p.id, count:p.children.length, frames:[]};
  out.push(o);
});
// only load pages 16-20
for (var i=0;i<figma.root.children.length;i++){
  var p=figma.root.children[i];
  if(!/^(16|17|18|19|20) -/.test(p.name)) continue;
  await p.loadAsync();
  var o=out[i];
  o.frames=p.children.map(function(c){return {id:c.id,name:c.name,x:Math.round(c.x),y:Math.round(c.y),w:Math.round(c.width),h:Math.round(c.height),type:c.type};});
}
return JSON.stringify(out);
