var defs={
'CD-158':['Schedules',[{label:'Schedules',icon:'calendar'},{label:'nightly-settlement'}]],
'CD-159':['Runs',[{label:'Runs',icon:'play-circle'},{label:'run_66e2…1b4d',mono:true}]],
'CD-160':['Batches',[{label:'Batches',icon:'layers'},{label:'November invoices'}]],
'CD-161':['Settings',[{label:'Settings',icon:'sliders'},{label:'AI access'}]],
'CD-162':['Workers',[{label:'Workers',icon:'server'}]],
'CD-163':['',[{label:'Data status',icon:'pulse'}]],
'CD-164':['Settings',[{label:'Settings',icon:'sliders'},{label:'Compliance'}]],
'CD-165':['Runs',[{label:'Runs',icon:'play-circle'},{label:'run_66e2…1b4d',mono:true}]],
'CD-166':['',[{label:'Ask Cadelora',icon:'message'}]],
'CD-167':['Settings',[{label:'Settings',icon:'sliders'},{label:'AI assistant'}]]
};
var pg=figma.root.children.find(function(p){return p.name.indexOf('17 -')===0;});
await pg.loadAsync(); await figma.setCurrentPageAsync(pg); await loadFonts();
var out=[];
for(var k in defs){var fr=pg.children.find(function(c){return c.name.indexOf(k)===0;}); if(!fr){out.push(k+':missing');continue;} replaceShell(fr,defs[k][0],defs[k][1]); normalizeContent(fr); out.push(k+':ok');}
return out.join(',');
