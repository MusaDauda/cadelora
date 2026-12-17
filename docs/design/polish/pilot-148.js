var page=figma.root.children.find(function(p){return p.name.indexOf('16 -')===0;});
await page.loadAsync(); await figma.setCurrentPageAsync(page); await loadFonts();
var fr=page.children.find(function(c){return c.name.indexOf('CD-148')===0;});
replaceShell(fr,'Actions',[{label:'Actions',icon:'alert-circle'}]);
normalizeContent(fr);
return 'ok '+fr.children.length;
