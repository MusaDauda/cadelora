/* Page 18 — sandboxes & AI compute logos */
await figma.loadFontAsync({family:'Inter',style:'Medium'});
await figma.loadFontAsync({family:'Inter',style:'Regular'});
var page = figma.root.children.find(function(p){return p.name==='18 - Sandboxes & AI compute';});
await page.loadAsync();

/* CD-168 — owner logos in Sandboxes table */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-168')===0;});
  var rows = [
    {y:280, kind:'you'},
    {y:344, kind:'claude'},
    {y:408, kind:'openai'},
    {y:472, kind:'you'},
    {y:536, kind:'you'},
    {y:600, kind:'googlegemini'}
  ];
  rows.forEach(function(r){
    var txt = r.kind==='you' ? 'You' : (r.kind==='claude' ? 'Claude Desktop' : (r.kind==='openai' ? 'Codex' : 'Gemini'));
    shiftText(fr,txt,738,r.y,24,0);
    if(r.kind==='you'){
      var c = figma.createEllipse(); fr.appendChild(c); c.x=738-fr.x; c.y=r.y-3; c.resize(20,20);
      c.fills=[{type:'SOLID',color:lhex('#1F1F1F')}]; c.strokes=[{type:'SOLID',color:lhex('#2C2C2C')}]; c.strokeWeight=1; c.strokeAlign='INSIDE'; c.name='avatar/you';
      var t = figma.createText(); fr.appendChild(t); t.fontName={family:'Inter',style:'Medium'}; t.fontSize=9.5; t.characters='Y';
      t.fills=[{type:'SOLID',color:lhex('#FAFAFA')}]; t.textAlignHorizontal='CENTER'; t.resize(20,12); t.x=738-fr.x; t.y=r.y+1; t.name='avatar-label';
    } else {
      addLogoAt(fr,r.kind,738,r.y-2,18);
    }
  });
})();

/* CD-169 — runtime choice logos */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-169')===0;});
  // selected Node: keep check but move it to the right edge
  var nodeT = findText(fr,'Node 22',1784,472);
  var nodePar = nodeT.parent;
  var chk = findNamedNear(fr,'icon/check',1764,474,4);
  chk.x = nodePar.width - 18; chk.y = 10;
  nodeT.x += 16;
  logoNode(nodePar,'nodedotjs',12,8,18);
  [['Python 3.12',1898,472,'python'],['Go 1.24',2028,472,'go'],['Ubuntu',2158,472,'ubuntu']].forEach(function(r){
    var t = findText(fr,r[0],r[1],r[2]);
    var par = t.parent;
    t.x += 24;
    logoNode(par,r[3],10,8,18);
  });
})();

/* CD-170 — Codex created-by */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-170')===0;});
  var hdr = findTextContains(fr,'Run by Codex',3236,114);
  hdr.x += 22;
  addLogoAt(fr,'openai',3236,112,16);
  var cd = findText(fr,'CD',4032,592);
  var par = cd.parent;
  var ell = findNamedNear(fr,'Ellipse',4032,586,5);
  ell.remove(); cd.remove();
  logoTile(par,'openai',14,14,32,{logoSize:18});
})();

/* CD-171 — AI action dialog */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-171')===0;});
  replaceIcon(fr,'message',4969,185,'claude',20);
  // runtime + storage provider icons inside dialog
  var rt = findText(fr,'Node 22',5108,402); rt.x += 20;
  addLogoAt(fr,'nodedotjs',5108,401,15);
  var ws = findText(fr,'Acme Production files',5108,506); ws.x += 20;
  addLogoAt(fr,'archil',5108,505,15);
  // background table owner
  var cd = findText(fr,'Claude Desktop',5238,344); cd.x += 22;
  addLogoAt(fr,'claude',5238,342,16);
})();

/* CD-172 — billing sandbox usage */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-172')===0;});
  var st = findTextContains(fr,'Storage $0.50',7032,612); st.x += 20;
  addLogoAt(fr,'archil',7032,611,15);
  var lab = figma.createText(); fr.appendChild(lab); lab.fontName={family:'Inter',style:'Regular'}; lab.fontSize=10.5; lab.characters='Runs on';
  lab.fills=[{type:'SOLID',color:lhex('#7A7A7A')}]; lab.x=7032-fr.x; lab.y=638; lab.name='label/runs-on';
  [['archil',7084],['modal',7110],['flydotio',7136],['e2b',7162]].forEach(function(r){
    addTileAt(fr,r[0],r[1],634,22,{r:6,logoSize:13});
  });
})();

/* CD-173 — sandbox policy AI apps */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-173')===0;});
  [
    {name:'Claude Desktop',sub:'Convert the customer export',y:206,logo:'claude'},
    {name:'Codex',sub:'Run the payments test suite',y:258,logo:'openai'},
    {name:'Gemini',sub:'Check shipment status pages',y:310,logo:'googlegemini'},
    {name:'ChatGPT',sub:'Summarize 12 support tickets',y:362,logo:'openai'}
  ].forEach(function(r){
    addLogoAt(fr,r.logo,8532,r.y-2,18);
    shiftText(fr,r.name,8532,r.y,24,0);
    shiftText(fr,r.sub,8532,r.y+18,24,0);
  });
  var adv = findText(fr,'ADVANCED',8532,730); adv.x += 20;
  addLogoAt(fr,'archil',8532,730,14);
})();

return 'page18 ok';
