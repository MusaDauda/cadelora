var defs={
'CD-168':['Sandboxes',[{label:'Sandboxes',icon:'box'}]],
'CD-169':['Sandboxes',[{label:'Sandboxes',icon:'box'},{label:'New sandbox'}]],
'CD-170':['Sandboxes',[{label:'Sandboxes',icon:'box'},{label:'model-eval-lab'}]],
'CD-171':['Sandboxes',[{label:'Sandboxes',icon:'box'}]],
'CD-172':['Usage & billing',[{label:'Usage & billing',icon:'credit-card'},{label:'Sandbox usage'}]],
'CD-173':['Settings',[{label:'Settings',icon:'sliders'},{label:'Sandbox policy'}]]
};
var pg=figma.root.children.find(function(p){return p.name.indexOf('18 -')===0;});
await pg.loadAsync(); await figma.setCurrentPageAsync(pg); await loadFonts();
var out=[];
for(var k in defs){var fr=pg.children.find(function(c){return c.name.indexOf(k)===0;}); if(!fr){out.push(k+':missing');continue;} replaceShell(fr,defs[k][0],defs[k][1]); normalizeContent(fr); out.push(k+':ok');}
return out.join(',');
