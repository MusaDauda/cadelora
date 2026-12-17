/* Page 17 — integrated app B logos */
await figma.loadFontAsync({family:'Inter',style:'Medium'});
var page = figma.root.children.find(function(p){return p.name==='17 - Integrated App B';});
await page.loadAsync();

function modelPill(parent,x,y){
  var f=figma.createFrame(); parent.appendChild(f); f.x=x; f.y=y; f.resize(72,22); f.cornerRadius=11;
  f.fills=[{type:'SOLID',color:lhex('#111111')}]; f.strokes=[{type:'SOLID',color:lhex('#242424')}]; f.strokeWeight=1; f.strokeAlign='INSIDE'; f.clipsContent=false; f.name='model-pill/openai';
  logoNode(f,'openai',9,4,14);
  var t=figma.createText(); f.appendChild(t); t.fontName={family:'Inter',style:'Medium'}; t.fontSize=10; t.characters='OpenAI';
  t.fills=[{type:'SOLID',color:lhex('#A6A6A6')}]; t.x=28; t.y=4;
  return f;
}

/* CD-161 Settings — AI access */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-161')===0;});
  [
    ['CL',4756,281,'claude'],
    ['GP',4756,339,'openai'],
    ['CX',4756,397,'openai'],
    ['CU',4756,455,'cursor'],
    ['GM',4756,513,'googlegemini']
  ].forEach(function(r){
    var t = findText(fr,r[0],r[1],r[2]);
    var par = t.parent; var pabs = absOf(par);
    var ell = findNamedNear(fr,'Ellipse',r[1],r[2]-8,5);
    var eabs = absOf(ell);
    ell.remove(); t.remove();
    logoTile(par,r[3],eabs.x-pabs.x,eabs.y-pabs.y,28,{r:7,logoSize:17});
  });
})();

/* CD-165 Ask Cadelora drawer */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-165')===0;});
  var drawer = fr.children.find(function(c){return c.name.indexOf('Drawer')===0;});
  modelPill(drawer,212,19);
})();

/* CD-166 Ask Cadelora assistant */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-166')===0;});
  var conv = fr.children.find(function(c){return c.name.indexOf('Conversation')===0;});
  modelPill(conv,206,15);
})();

/* CD-167 Settings — AI assistant */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-167')===0;});
  addLogoAt(fr,'openai',14710,682,16);
})();

return 'page17 ok';
