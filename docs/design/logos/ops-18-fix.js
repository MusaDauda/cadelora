var page = figma.root.children.find(function(p){return p.name==='18 - Sandboxes & AI compute';});
await page.loadAsync();
/* CD-171 remove stray background owner logo drawn over dialog */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-171')===0;});
  var n = findNamedNear(fr,'logo/claude',5238,342,5); n.remove();
  var cd = findText(fr,'Claude Desktop',5260,344); cd.x -= 22;
})();
/* CD-172 remove overlapping Runs on strip */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-172')===0;});
  try{ var lab = findNamedNear(fr,'label/runs-on',7032,638,5); lab.remove(); }catch(e){}
  [['archil',7084],['modal',7110],['flydotio',7136],['e2b',7162]].forEach(function(r){
    try{ var n = findNamedNear(fr,'logo-tile/'+r[0],r[1],634,5); n.remove(); }catch(e){}
  });
})();
return 'fix18 ok';
