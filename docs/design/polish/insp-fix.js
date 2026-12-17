var out=[];
var pages=figma.root.children.filter(function(p){return /^(16|17|18|19) -/.test(p.name);});
for(var i=0;i<pages.length;i++){await pages[i].loadAsync();}
function get(id){for(var i=0;i<pages.length;i++){var f=pages[i].children.find(function(c){return c.name.indexOf(id)===0;});if(f)return f;}}
function dump(n,d,maxd){if(d>maxd)return '';var s='';for(var i=0;i<d;i++)s+='  ';var o=s+n.type+' "'+n.name+'" '+Math.round(n.x)+','+Math.round(n.y)+' '+Math.round(n.width)+'x'+Math.round(n.height)+' r='+(n.cornerRadius||0);if(n.type==='TEXT')o+=' fs='+n.fontSize+' fw='+n.fontName.style+' "'+n.characters.slice(0,40)+'"';if(n.fills&&n.fills[0]&&n.fills[0].color)o+=' fill='+[n.fills[0].color.r,n.fills[0].color.g,n.fills[0].color.b].map(function(v){return Math.round(v*255);}).join(',');var r=o+'\n';if(n.children)n.children.forEach(function(c){r+=dump(c,d+1,maxd);});return r;}
['CD-158','CD-161','CD-166','CD-167'].forEach(function(id){
 var f=get(id); out.push('#### '+id);
 f.children.forEach(function(c){
  if(c.type==='TEXT'&&c.y<180&&c.fontSize<=14.5) out.push(dump(c,0,0));
  if(c.type==='RECTANGLE'&&c.height<=3) out.push(dump(c,0,0));
  if(c.type==='FRAME'&&c.height<=3&&c.width<1200) out.push(dump(c,0,0));
  if(id==='CD-166'&&c.type==='FRAME'&&c.name.indexOf('v3btn')===0) out.push(dump(c,0,1));
  if(id==='CD-167'&&c.type==='FRAME'&&c.y<260&&c.height<120) out.push(dump(c,0,2));
 });
});
return out.join('\n').slice(0,12000);
