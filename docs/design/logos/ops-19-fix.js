var page = figma.root.children.find(function(p){return p.name.indexOf('19 -')===0;});
await page.loadAsync();
var fr = page.children.find(function(c){return c.name.indexOf('CD-176')===0;});
var card = fr.children.find(function(c){return c.type==='FRAME' && c.y===674 && Math.round(c.width)===1176;});
if(!card) card = fr.children.find(function(c){return c.type==='FRAME' && c.y===674;});
var moved=0;
card.children.forEach(function(c){
  if(c.type==='FRAME' && c.y===54 && c.x>=60){ c.x += 22; moved++; }
});
return 'moved '+moved;
