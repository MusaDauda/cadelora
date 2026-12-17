var page = figma.root.children.find(function(p){return p.name==='17 - Integrated App B';});
await page.loadAsync();
await figma.loadFontAsync({family:'Inter',style:'Medium'});
var fr = page.children.find(function(c){return c.name.indexOf('CD-166')===0;});
var side = fr.children.find(function(c){return c.name==='Conversations';});
if(side){ side.children.forEach(function(c){ if(c.name==='model-pill/openai') c.remove(); }); }
var conv = fr.children.find(function(c){return c.name==='Conversation';});
var f=figma.createFrame(); conv.appendChild(f); f.x=206; f.y=15; f.resize(72,22); f.cornerRadius=11;
f.fills=[{type:'SOLID',color:lhex('#111111')}]; f.strokes=[{type:'SOLID',color:lhex('#242424')}]; f.strokeWeight=1; f.strokeAlign='INSIDE'; f.clipsContent=false; f.name='model-pill/openai';
logoNode(f,'openai',9,4,14);
var t=figma.createText(); f.appendChild(t); t.fontName={family:'Inter',style:'Medium'}; t.fontSize=10; t.characters='OpenAI';
t.fills=[{type:'SOLID',color:lhex('#A6A6A6')}]; t.x=28; t.y=4;
return 'fix17 ok';
