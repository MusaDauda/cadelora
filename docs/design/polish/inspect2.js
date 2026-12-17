function dump(n,d,maxd){
  if(d>maxd) return '';
  var s='';
  for(var i=0;i<d;i++)s+='  ';
  var o=s+n.type+' "'+n.name+'" '+Math.round(n.x)+','+Math.round(n.y)+' '+Math.round(n.width)+'x'+Math.round(n.height);
  if(n.type==='TEXT') o+=' fs='+n.fontSize+' lh='+(n.lineHeight&&n.lineHeight.value)+' "'+n.characters.slice(0,30)+'"';
  var out=o+'\n';
  if(n.children) n.children.forEach(function(c){out+=dump(c,d+1,maxd);});
  return out;
}
var pages=figma.root.children.filter(function(p){return /^(16|17|18|19) -/.test(p.name);});
for(var i=0;i<pages.length;i++){await pages[i].loadAsync();}
var p16=pages.find(function(p){return p.name.indexOf('16 -')===0;});
var fr=p16.children.find(function(c){return c.name.indexOf('CD-148')===0;});
var table=fr.children.find(function(c){return c.name==='Actions table';});
var out='';
table.children.slice(0,26).forEach(function(c){out+=dump(c,0,2);});
var kpi=fr.children.filter(function(c){return c.name==='KPI';})[0];
out+='\n--- KPI ---\n'+dump(kpi,0,3);
var btn=fr.children.find(function(c){return c.name.indexOf('btn-')===0;});
out+='\n--- BTN ---\n'+dump(btn,0,3);
var p18=pages.find(function(p){return p.name.indexOf('18 -')===0;});
var f18=p18.children.find(function(c){return c.name.indexOf('CD-168')===0;});
out+='\n--- CD168 table first 30 ---\n';
f18.children.filter(function(c){return c.type==='FRAME'&&c.width===1176;})[0].children.slice(0,30).forEach(function(c){out+=dump(c,0,2);});
return out;
