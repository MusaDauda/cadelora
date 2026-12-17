function summarize(n, d, maxd){
  if(d>maxd) return null;
  var o={n:n.name,t:n.type,x:Math.round(n.x),y:Math.round(n.y),w:Math.round(n.width),h:Math.round(n.height)};
  if(n.type==='TEXT'){o.ch=n.characters.slice(0,60);o.fs=n.fontSize;o.fw=n.fontName.style;o.lh=n.lineHeight&&n.lineHeight.value;}
  if(n.children&&n.children.length) o.c=n.children.map(function(c){return summarize(c,d+1,maxd);}).filter(Boolean);
  return o;
}
var res={};
var ids=['CD-148','CD-161','CD-168','CD-170','CD-174','CD-153'];
var pages=figma.root.children.filter(function(p){return /^(16|17|18|19) -/.test(p.name);});
for(var i=0;i<pages.length;i++){await pages[i].loadAsync();}
for(var k=0;k<ids.length;k++){
  var fr=null;
  for(var i=0;i<pages.length;i++){var f=pages[i].children.find(function(c){return c.name.indexOf(ids[k])===0;});if(f)fr=f;}
  if(!fr) continue;
  res[ids[k]]=fr.children.map(function(c){
    var o={n:c.name,t:c.type,x:Math.round(c.x),y:Math.round(c.y),w:Math.round(c.width),h:Math.round(c.height)};
    if(c.children&&c.children.length) o.kids=c.children.length;
    return o;
  });
}
return JSON.stringify(res);
