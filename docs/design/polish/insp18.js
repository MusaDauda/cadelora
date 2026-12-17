var pg=figma.root.children.find(function(p){return p.name.indexOf('18 -')===0;});
await pg.loadAsync();
var out=[];
function dump(n,d,maxd){if(d>maxd)return '';var s='';for(var i=0;i<d;i++)s+='  ';var o=s+n.type+' "'+n.name+'" '+Math.round(n.x)+','+Math.round(n.y)+' '+Math.round(n.width)+'x'+Math.round(n.height);if(n.type==='TEXT')o+=' fs='+n.fontSize+' "'+n.characters.slice(0,40)+'"';var r=o+'\n';if(n.children)n.children.forEach(function(c){r+=dump(c,d+1,maxd);});return r;}
['CD-168','CD-170','CD-172','CD-173'].forEach(function(id){
 var f=pg.children.find(function(c){return c.name.indexOf(id)===0;});
 out.push('#### '+id);
 f.children.forEach(function(c){
  if(c.y>=56&&c.y<120) out.push(dump(c,0,1));
  if(id==='CD-168'&&c.width>=1100&&c.height>300){out.push('TABLE '+c.name+' '+c.x+','+c.y+' '+c.width+'x'+c.height); c.children.slice(0,40).forEach(function(k){out.push(dump(k,0,1));});}
  if(id==='CD-170'&&c.width>=300&&c.height>=100&&c.y<200){out.push('CARD '+c.name+' '+c.x+','+c.y+' '+c.width+'x'+c.height); c.children.slice(0,16).forEach(function(k){out.push(dump(k,0,2));});}
  if(id==='CD-172'&&c.width>=200&&c.height>=60&&c.y<260){out.push('KPI '+c.x+','+c.y+' '+c.width+'x'+c.height);}
 });
});
return out.join('\n').slice(0,14000);
