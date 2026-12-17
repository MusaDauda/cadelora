var ids=['CD-150','CD-152','CD-159','CD-160','CD-162','CD-165','CD-171','CD-153','CD-154','CD-155','CD-156','CD-157','CD-158','CD-164','CD-167','CD-173','CD-175','CD-176','CD-177'];
var out=[];
var pages=figma.root.children.filter(function(p){return /^(16|17|18|19) -/.test(p.name);});
for(var i=0;i<pages.length;i++){await pages[i].loadAsync();}
for(var k=0;k<ids.length;k++){
  var fr=null;
  for(var i=0;i<pages.length;i++){var f=pages[i].children.find(function(c){return c.name.indexOf(ids[k])===0;});if(f)fr=f;}
  if(!fr) continue;
  out.push('## '+fr.name);
  fr.children.forEach(function(c){
    if(c.y<56 && c.height<800) return; // skip shell
    out.push('  '+c.type+' "'+c.name+'" '+Math.round(c.x)+','+Math.round(c.y)+' '+Math.round(c.width)+'x'+Math.round(c.height)+' fill='+(c.fills&&c.fills[0]?JSON.stringify(c.fills[0].color)+' op='+c.fills[0].opacity:'none')+' kids='+(c.children?c.children.length:0));
  });
}
return out.join('\n');
