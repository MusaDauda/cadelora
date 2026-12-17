var pg=figma.root.children.find(function(p){return p.name.indexOf('19 -')===0;});
await pg.loadAsync();
var out=[];
function dump(n,d,maxd){if(d>maxd)return '';var s='';for(var i=0;i<d;i++)s+='  ';var o=s+n.type+' "'+n.name+'" '+Math.round(n.x)+','+Math.round(n.y)+' '+Math.round(n.width)+'x'+Math.round(n.height);if(n.type==='TEXT')o+=' fs='+n.fontSize+' "'+n.characters.slice(0,36)+'"';var r=o+'\n';if(n.children)n.children.forEach(function(c){r+=dump(c,d+1,maxd);});return r;}
['CD-174','CD-176','CD-175'].forEach(function(id){
 var f=pg.children.find(function(c){return c.name.indexOf(id)===0;});
 out.push('#### '+id);
 f.children.forEach(function(c){
  if(id==='CD-174'&&c.width>=1100&&c.height>100&&c.y<700){out.push('BLOCK '+c.name+' '+c.x+','+c.y+' '+c.width+'x'+c.height); c.children.slice(0,60).forEach(function(k){out.push(dump(k,0,1));});}
  if(id==='CD-176'&&c.width>=1100&&c.height>100&&c.y<720){out.push('BLOCK '+c.name+' '+c.x+','+c.y+' '+c.width+'x'+c.height); c.children.slice(0,70).forEach(function(k){out.push(dump(k,0,1));});}
  if(id==='CD-175'&&c.width>=1100&&c.height>100&&c.y<720){out.push('BLOCK '+c.name+' '+c.x+','+c.y+' '+c.width+'x'+c.height); c.children.slice(0,40).forEach(function(k){out.push(dump(k,0,1));});}
 });
});
return out.join('\n').slice(0,15000);
