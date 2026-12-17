var pages=figma.root.children.filter(function(p){return /^(16|17|18|19) -/.test(p.name);});
var log=[];
for(var i=0;i<pages.length;i++){
  await pages[i].loadAsync();
  pages[i].children.forEach(function(fr){
    normalizeKPIs(fr); cleanGlyphs(fr); fixHeaderChips(fr); fixSubtitleCollision(fr); fixTabCounts(fr);
    log.push(fr.name.split(' ')[0]);
  });
}
return log.length+' frames';
