var defs={
'CD-148':['Actions',[{label:'Actions',icon:'alert-circle'}]],
'CD-149':['Actions',[{label:'Actions',icon:'alert-circle'},{label:'Send refund'}]],
'CD-150':['Actions',[{label:'Actions',icon:'alert-circle'},{label:'Send refund'}]],
'CD-151':['Queues',[{label:'Queues',icon:'list'},{label:'payments'}]],
'CD-152':['Queues',[{label:'Queues',icon:'list'},{label:'payments'}]],
'CD-155':['Settings',[{label:'Settings',icon:'sliders'},{label:'Customer portal'}]],
'CD-156':['Usage & billing',[{label:'Usage & billing',icon:'credit-card'},{label:'Spend limits'}]],
'CD-157':['Schedules',[{label:'Schedules',icon:'calendar'},{label:'nightly-settlement'}]]
};
var pg=figma.root.children.find(function(p){return p.name.indexOf('16 -')===0;});
await pg.loadAsync(); await figma.setCurrentPageAsync(pg); await loadFonts();
var out=[];
for(var k in defs){var fr=pg.children.find(function(c){return c.name.indexOf(k)===0;}); if(!fr){out.push(k+':missing');continue;} replaceShell(fr,defs[k][0],defs[k][1]); normalizeContent(fr); out.push(k+':ok');}
['CD-153','CD-154'].forEach(function(k){var fr=pg.children.find(function(c){return c.name.indexOf(k)===0;}); if(fr){normalizeColors(fr);normalizeType(fr);normalizeChips(fr);normalizeButtons(fr);cleanGlyphs(fr);out.push(k+':portal');}});
return out.join(',');
