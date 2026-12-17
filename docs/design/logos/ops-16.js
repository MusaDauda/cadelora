/* Page 16 — integrated app A */
await figma.loadFontAsync({family:'Inter',style:'Medium'});
var page = figma.root.children.find(function(p){return p.name==='16 - Integrated App A';});
await page.loadAsync();

function monogram(fr, initials, ax, ay, d, size){
  var c = figma.createEllipse(); fr.appendChild(c); c.x=ax-fr.x; c.y=ay; c.resize(d,d);
  c.fills=[{type:'SOLID',color:lhex('#1B1B1B')}]; c.strokes=[{type:'SOLID',color:lhex('#2E2E2E')}]; c.strokeWeight=1; c.strokeAlign='INSIDE'; c.name='avatar/'+initials.toLowerCase();
  var t = figma.createText(); fr.appendChild(t); t.fontName={family:'Inter',style:'Medium'}; t.fontSize=size; t.characters=initials;
  t.fills=[{type:'SOLID',color:lhex('#FAFAFA')}]; t.textAlignHorizontal='CENTER'; t.resize(d,12); t.x=ax-fr.x; t.y=ay+Math.round((d-11)/2); t.name='avatar-label';
}

/* CD-148 Actions table customer avatars */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-148')===0;});
  [
    ['Acme Production',522,408,'AP'],['Northwind Labs',522,464,'NL'],['Acme Production',522,520,'AP'],
    ['Gamma Studio',522,576,'GS'],['Delta Freight',522,632,'DF'],['Acme Production',522,688,'AP'],['Northwind Labs',522,744,'NL']
  ].forEach(function(r){
    shiftText(fr,r[0],r[1],r[2],22,0);
    monogram(fr,r[3],r[1],r[2]-3,18,8.5);
  });
})();

/* CD-150 Stripe context pill next to Reason */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-150')===0;});
  var pill=figma.createFrame(); fr.appendChild(pill); pill.x=3516-fr.x; pill.y=573; pill.resize(68,22); pill.cornerRadius=11;
  pill.fills=[{type:'SOLID',color:lhex('#111111')}]; pill.strokes=[{type:'SOLID',color:lhex('#242424')}]; pill.strokeWeight=1; pill.strokeAlign='INSIDE'; pill.clipsContent=false; pill.name='pill/stripe';
  logoNode(pill,'stripe',9,4,14);
  var t=figma.createText(); pill.appendChild(t); t.fontName={family:'Inter',style:'Medium'}; t.fontSize=10; t.characters='Stripe';
  t.fills=[{type:'SOLID',color:lhex('#A6A6A6')}]; t.x=28; t.y=4;
})();

/* CD-151 & CD-152 fair share customer avatars */
['CD-151','CD-152'].forEach(function(key){
  var fr = page.children.find(function(c){return c.name.indexOf(key)===0;});
  var x = key==='CD-151' ? 4754 : 6254;
  [
    ['Acme Production',687,'AP','Your workspace'],
    ['Beta Labs',731,'BL','External customer'],
    ['Gamma Studio',775,'GS','External customer'],
    ['Delta Freight',819,'DF','External customer']
  ].forEach(function(r){
    shiftText(fr,r[0],x,r[1],28,0);
    shiftText(fr,r[3],x,r[1]+15,28,0);
    monogram(fr,r[2],x,r[1]-5,22,9.5);
  });
});

return 'page16 ok';
