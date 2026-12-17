var pg=figma.root.children.find(function(p){return p.name.indexOf('19 -')===0;});
await pg.loadAsync(); await figma.setCurrentPageAsync(pg); await loadFonts();
function fr(id){return pg.children.find(function(c){return c.name.indexOf(id)===0;});}
function kebabAt(tb,x,y){var b=card(tb,x,y,28,28,{fill:null,border:false,r:6});b.name='iconbtn/more';svgIcon(b,'more',6,6,16,'#8A8A8A');return b;}
function fixDefaultCard(f,label){
 var t=findText(f,label,true); if(!t)return; var c=topAncestor(t,f);
 c.children.forEach(function(k){if(k.type==='FRAME'&&k.name.indexOf('v3btn/Test connection')===0)k.x=1014;else if(k.type==='FRAME'&&k.name.indexOf('v3btn/Configure')===0)k.x=910;});
}

/* CD-174 */
(function(){var f=fr('CD-174');
 fixDefaultCard(f,'DEFAULT STORAGE PROVIDER');
 var tb=topAncestor(findText(f,'PROVIDER',true),f);
 var confs=[];
 cadelora.children.slice().forEach(function(c){
  if(c.type==='FRAME'&&(c.name.indexOf('v3btn/Test connection')===0||c.name.indexOf('v3btn/Set as default')===0)){c.remove();return;}
  if(c.type==='FRAME'&&c.width===101&&c.height===26&&c.children.some(function(k){return k.type==='TEXT'&&k.characters==='Default';})){c.remove();return;}
  if(c.type==='FRAME'&&c.name.indexOf('v3btn/Configure')===0){c.x=1048;confs.push(c);}
 });
 confs.forEach(function(c){kebabAt(tb,1128,c.y-1);});
 var ft=findText(f,'Changing the default only affects new files. Existing files stay where they are. Storage is $0.50 per GiB-month · egress $0.15 per GB.',true);
 if(ft)ft.characters='Changing the default only affects new files. Existing files stay where they are.';
 findAllText(f,'Cadelora never shows keys or storage addresses on this page.',true).forEach(function(t){t.remove();});
 setTabs(f,SETTINGS_TABS,'Storage','General',20,12);
})();

/* CD-175 */
(function(){var f=fr('CD-175');
 setTabs(f,SETTINGS_TABS,'Storage','General',20,12);
 var tb=topAncestor(findText(f,'WHEN',true),f);
 if(tb){var h=T(tb,20,52,'#',{size:11,fw:'sb',color:'#8A8A8A',ls:0.8,lh:13});}
 findAllText(f,'Resume',true).forEach(function(t){if(t.parent&&t.parent.name&&t.parent.name.indexOf('v3btn')===0)t.parent.remove();});
 findAllText(f,'Nordwind GmbH · EU',true).forEach(function(t){t.characters='Northwind GmbH · EU';});
 findAllText(f,'Nordwind GmbH · EU customer · CSV file',true).forEach(function(t){t.characters='Northwind GmbH · EU customer · CSV file';});
})();

/* CD-176 */
(function(){var f=fr('CD-176');
 fixDefaultCard(f,'DEFAULT SANDBOX PROVIDER');
 var s1=findText(f,'US East · Short commands and full sandbox · $0.24/hour (1 CPU / 2 GB)',true); if(s1)s1.characters='US East · Short commands and full sandbox · 1 CPU / 2 GB';
 var s2=findText(f,'Same price on every provider. Storage is $0.50 per GiB-month · egress $0.15 per GB.',true); if(s2)s2.characters='Same price on every provider.';
 var tb=topAncestor(findText(f,'PROVIDER',true),f);
 var confs=[];
 cadelora.children.slice().forEach(function(c){
  if(c.type==='TEXT'&&c.characters==='YOUR PRICE'){c.remove();return;}
  if(c.type==='TEXT'&&c.characters==='$0.24/hr'){c.remove();return;}
  if(c.type==='FRAME'&&(c.name.indexOf('v3btn/Set as default')===0)){c.remove();return;}
  if(c.type==='FRAME'&&c.width===101&&c.height===26&&c.children.some(function(k){return k.type==='TEXT'&&k.characters==='Default';})){c.remove();return;}
  if(c.type==='FRAME'&&c.name.indexOf('v3btn/Configure')===0){c.x=1048;confs.push(c);return;}
  if(c.type==='TEXT'){if(Math.round(c.x)===590)c.x=500;else if(Math.round(c.x)===742)c.x=640;else if(Math.round(c.x)===874)c.x=784;return;}
  if(c.type==='FRAME'&&c.width>=120&&c.name.indexOf('v3chip')===0&&Math.round(c.x)===590){c.x=500;return;}
  if(c.type==='FRAME'&&c.width===36&&c.height===20&&Math.round(c.x)===830){c.x=740;return;}
 });
 confs.forEach(function(c){kebabAt(tb,1128,c.y-1);});
 setTabs(f,SETTINGS_TABS,'Sandboxes','General',20,12);
})();
return 'p19 fixes done';
