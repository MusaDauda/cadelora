var pg=figma.root.children.find(function(p){return p.name.indexOf('16 -')===0;});
await pg.loadAsync();
return pg.children.map(function(f){return f.name.split(' ')[0]+':'+f.children.filter(function(c){return c.name.indexOf('App Chrome')===0;}).length+':'+Math.round(f.children[0].y);}).join(' | ');
