/* Page 19 — storage & compute provider logos */
var page = figma.root.children.find(function(p){return p.name==='19 - Storage & compute providers';});
await page.loadAsync();

/* CD-174 */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-174')===0;});
  var t = findText(fr,'Archil',256,198);
  var card = t.parent;
  card.children.forEach(function(c){ if(c.y>=30 && c.y<=65) c.x += 48; });
  logoTile(card,'archil',20,34,36,{logoSize:22});
  replaceIcon(fr,'hard-drive',261,399,'archil',16);
  replaceIcon(fr,'database',261,455,'amazons3',16);
  replaceIcon(fr,'cloud',261,511,'cloudflare',16);
  replaceIcon(fr,'box',261,567,'googlecloud',16);
  replaceIcon(fr,'server',261,623,'minio',16);
})();

/* CD-175 */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-175')===0;});
  replaceIcon(fr,'cloud',2085,254,'cloudflare',16);
  replaceIcon(fr,'hard-drive',2085,308,'archil',16);
  replaceIcon(fr,'database',2085,362,'amazons3',16);
  replaceIcon(fr,'hard-drive',2085,416,'archil',16);
  var fbs = [
    ['Archil US',2376,245,'archil'],
    ['Amazon S3 EU',2376,299,'amazons3'],
    ['Archil US',2376,353,'archil'],
    ['Amazon S3 US',2376,407,'amazons3']
  ];
  fbs.forEach(function(f){
    shiftText(fr,f[0],f[1],f[2],20,0);
    addLogoAt(fr,f[3],f[1],f[2],14);
  });
})();

/* CD-176 */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-176')===0;});
  var t = findText(fr,'Archil',3256,198);
  var card = t.parent;
  card.children.forEach(function(c){ if(c.y>=30 && c.y<=65) c.x += 48; });
  logoTile(card,'archil',20,34,36,{logoSize:22});
  replaceIcon(fr,'box',3261,407,'archil',16);
  replaceIcon(fr,'zap',3261,463,'modal',16);
  replaceIcon(fr,'globe',3261,519,'flydotio',16);
  replaceIcon(fr,'terminal',3261,575,'e2b',16);
  [['Archil',3256,732,'archil'],['Modal',3544,732,'modal'],['Fly.io',3832,732,'flydotio'],['E2B',4120,732,'e2b']].forEach(function(f){
    addLogoAt(fr,f[3],f[1],f[2]-2,16);
    shiftText(fr,f[0],f[1],f[2],22,0);
  });
})();

/* CD-177 */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-177')===0;});
  [['JS',4768,205,'nodedotjs'],['PY',4948,205,'python'],['GO',5128,205,'go'],['UB',5308,205,'ubuntu']].forEach(function(r){
    var t = findText(fr,r[0],r[1],r[2]);
    var par = t.parent;
    t.remove();
    logoNode(par,r[3],5,5,16);
  });
  var auto = findText(fr,'Automatic (recommended)',4796,511).parent;
  auto.children.forEach(function(c){ if(c.type==='TEXT' && c.y>=0 && c.y<30) c.x += 22; });
  logoNode(auto,'archil',36,8,18);
  [['Archil',4792,571,'archil'],['Modal',5153,571,'modal'],['Fly.io',4792,635,'flydotio'],['E2B',5153,635,'e2b']].forEach(function(r){
    var t = findText(fr,r[0],r[1],r[2]);
    var par = t.parent;
    par.children.forEach(function(c){ if(c.type==='TEXT' && c.x>=30) c.x += 22; });
    logoNode(par,r[3],32,8,18);
  });
})();

return 'page19 ok';
