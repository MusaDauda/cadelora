var defs={
'CD-174':['Settings',[{label:'Settings',icon:'sliders'},{label:'Storage providers'}]],
'CD-175':['Settings',[{label:'Settings',icon:'sliders'},{label:'Storage providers'},{label:'Routing rules'}]],
'CD-176':['Settings',[{label:'Settings',icon:'sliders'},{label:'Sandbox providers'}]],
'CD-177':['Sandboxes',[{label:'Sandboxes',icon:'box'},{label:'Create sandbox'}]]
};
var pg=figma.root.children.find(function(p){return p.name.indexOf('19 -')===0;});
await pg.loadAsync(); await figma.setCurrentPageAsync(pg); await loadFonts();
var out=[];
for(var k in defs){var fr=pg.children.find(function(c){return c.name.indexOf(k)===0;}); if(!fr){out.push(k+':missing');continue;} replaceShell(fr,defs[k][0],defs[k][1]); normalizeContent(fr); out.push(k+':ok');}
return out.join(',');
