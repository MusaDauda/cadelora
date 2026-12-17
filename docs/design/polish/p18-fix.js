var pg=figma.root.children.find(function(p){return p.name.indexOf('18 -')===0;});
await pg.loadAsync(); await figma.setCurrentPageAsync(pg); await loadFonts();
function fr(id){return pg.children.find(function(c){return c.name.indexOf(id)===0;});}
function normChip(f){var ic=f.children.find(function(c){return c.type!=='TEXT';});var t=f.children.find(function(c){return c.type==='TEXT';});if(!t)return;var nm=ic?ic.name.replace(/^icon[\/-]?/,''):null;var col='A6A6A6';if(ic){ic.remove();}f.resize(f.width,24);f.cornerRadius=12;var i2=nm?svgIcon(f,nm,0,0,14,'#A6A6A6'):null;t.fontName=FONT.sb;t.fontSize=11;t.lineHeight={value:16,unit:'PIXELS'};t.textAutoResize='WIDTH_AND_HEIGHT';var cw=(i2?14+6:0)+t.width;var w=Math.ceil(cw+20);f.resize(w,24);var sx=Math.round((w-cw)/2);if(i2){i2.x=sx;i2.y=5;}t.x=sx+(i2?20:0);t.y=4;f.name='v3chip/'+t.characters;}
function kebab(f,old){var p=old.parent;var x=old.x,y=old.y;old.remove();var b=card(p,x,y,28,28,{fill:null,border:false,r:6});b.name='iconbtn/more';svgIcon(b,'more',6,6,16,'#8A8A8A');return b;}
function styleBtnParent(p,bg,bd,fg){p.fills=bg?[{type:'SOLID',color:hex(bg)}]:[];p.strokes=bd?[{type:'SOLID',color:hex(bd)}]:[];p.strokeWeight=1;p.strokeAlign='INSIDE';p.children.forEach(function(c){if(c.type==='TEXT'){c.fills=[{type:'SOLID',color:hex(fg)}];}else if(c.type==='FRAME'&&/icon/i.test(c.name)){var nm=c.name.replace('icon/','');var ix=c.x,iy=c.y,isz=c.width;c.remove();svgIcon(p,nm,ix,iy,isz,fg);}});}
function swapChipLogo(chip,logo){var ic=chip.children.find(function(c){return c.type!=='TEXT';});var t=chip.children.find(function(c){return c.type==='TEXT';});if(!ic||!t)return;var ix=ic.x,iy=ic.y;ic.remove();logoNode(chip,logo,ix,iy,14);}

/* CD-168 */
(function(){var f=fr('CD-168');
 f.children.slice().forEach(function(c){if(/^avatar\//.test(c.name)||c.name==='avatar-label')c.remove();});
 // KPI copy
 var ks=f.children.filter(function(c){return c.type==='FRAME'&&Math.round(c.width)===285&&Math.round(c.height)===80;});
 ks.forEach(function(k){
  var ts=k.children.filter(function(c){return c.type==='TEXT';});
  if(ts.length<3)return;
  ts.sort(function(a,b){return a.y-b.y;});
  if(ts[0].characters==='Longest time left'){ts[0].characters='Sandbox limit';ts[1].characters='$35.04';ts[2].characters='of $40.00 this month';}
  if(ts[0].characters==='Cost today'){ts[1].characters='$0.19';}
 });
 var tb=f.children.find(function(c){return c.width>=1100&&c.height>300;});
 cadelora.children.slice().forEach(function(c){
  if(c.type==='FRAME'&&c.height===22&&c.children.length===2&&c.children.some(function(k){return k.type==='TEXT';})&&c.children.some(function(k){return k.type==='FRAME';})){normChip(c);return;}
  if(c.type==='FRAME'&&c.name.indexOf('v3btn/Resume')===0){styleBtnParent(c,'#0A0A0A','#2C2C2C','#FAFAFA');return;}
  if(c.type==='FRAME'&&c.children.length===1&&c.children[0].type==='TEXT'&&c.children[0].characters==='Stop'){kebab(c,c);return;}
  if(c.type==='FRAME'&&c.name.indexOf('v3btn/View cost')===0){kebab(c,c);return;}
 });
 var fp=findText(f,'Sandboxes are on for every workspace. Pro includes 2 hours + 2,500 commands a month, then a full sandbox is $0.24/hour (1 CPU / 2 GB) and commands are $0.25 per 1,000. You are not charged after you stop one.',true);
 if(fp)fp.characters='Sandboxes are on for every workspace. Included: 2 hours + 2,500 commands a month.';
})();

/* CD-171 background */
(function(){var f=fr('CD-171');
 f.children.slice().forEach(function(c){if(/^avatar\//.test(c.name)||c.name==='avatar-label')c.remove();});
 var ks=f.children.filter(function(c){return c.type==='FRAME'&&Math.round(c.width)===285&&Math.round(c.height)===80;});
 ks.forEach(function(k){var ts=k.children.filter(function(c){return c.type==='TEXT';});if(ts.length<3)return;ts.sort(function(a,b){return a.y-b.y;});if(ts[0].characters==='Longest time left'){ts[0].characters='Sandbox limit';ts[1].characters='$35.04';ts[2].characters='of $40.00 this month';}if(ts[0].characters==='Cost today'){ts[1].characters='$0.19';}});
 var fp=findText(f,'Sandboxes are on for every workspace. Pro includes 2 hours + 2,500 commands a month, then a full sandbox is $0.24/hour (1 CPU / 2 GB) and commands are $0.25 per 1,000. You are not charged after you stop one.',true);
 if(fp)fp.characters='Sandboxes are on for every workspace. Included: 2 hours + 2,500 commands a month.';
})();

/* CD-170 */
(function(){var f=fr('CD-170');
 // remove header Delete, add kebab
 var del=findText(f,'Delete',true);
 if(del&&del.parent&&del.y<200){var p=del.parent;var px=p.x,py=p.y;p.remove();var kb=card(f,px+16,py,30,30,{fill:null,border:false,r:8});kb.name='iconbtn/more';svgIcon(kb,'more',7,7,16,'#8A8A8A');}
 // remove duplicate stop timing text
 findAllText(f,'Stops at 24 h · pauses after 30 min idle',true).forEach(function(t){if(t.x>300)t.remove();});
 // progress track
 var cardEl=topAncestor(findText(f,'COST SO FAR',true),f);
 if(cardEl){cardEl.children.forEach(function(c){if(c.type==='FRAME'&&Math.round(c.width)===364&&Math.round(c.height)===6){c.fills=[{type:'SOLID',color:hex('#242424')}];c.cornerRadius=3;c.children.forEach(function(k){k.fills=[{type:'SOLID',color:hex('#FAFAFA')}];k.cornerRadius=3;});}});}
 // logo y
 f.children.forEach(function(c){if(c.name==='logo/openai'&&c.y<150)c.y=131;});
})();

/* CD-172 */
(function(){var f=fr('CD-172');
 setTabs(f,BILLING_TABS,'Sandbox usage','Usage',24,12);
 var ks=f.children.filter(function(c){return c.type==='FRAME'&&Math.round(c.width)===285&&Math.round(c.height)===80;}).sort(function(a,b){return a.x-b.x;});
 if(ks.length===4){ks[3].remove();ks[0].resize(384,80);ks[0].x=236;ks[1].resize(384,80);ks[1].x=632;ks[2].resize(384,80);ks[2].x=1028;}
 var bt=findText(f,'By customer',true); if(bt)bt.characters='By customer and workspace';
 findAllText(f,'32 h',true).forEach(function(t){t.characters='30 h';});
 var tot=findText(f,'Totals: 214 runs · 148 h · $35.04',true); if(tot)tot.characters='Totals: 214 runs · 146 h · $35.04';
 var prices=findText(f,'Prices',true);
 if(prices){var pc=topAncestor(prices,f);var g={x:pc.x,y:pc.y,w:pc.width,h:pc.height};pc.remove();var nc=card(f,g.x,g.y,g.w,g.h,{fill:'#0A0A0A',border:'#1A1A1A',r:10});T(nc,16,16,'Pricing',{size:15,fw:'sb',color:'#FAFAFA',lh:22});T(nc,16,46,'Usage is billed per second while a sandbox runs. Included hours are used first.',{size:12.5,color:'#A6A6A6',w:g.w-32,lh:19});var b=card(nc,16,g.h-52,130,30,{fill:'#0A0A0A',border:'#2C2C2C',r:8});b.name='v3btn/View pricing';T(b,14,7,'View pricing',{size:12,fw:'sb',color:'#FAFAFA',lh:16});svgIcon(b,'arrow-up-right',96,9,13,'#FAFAFA');}
})();

/* CD-173 */
(function(){var f=fr('CD-173');
 setTabs(f,SETTINGS_TABS,'Sandboxes','Members',20,12);
 findAllText(f,'Save changes',true).forEach(function(t){if(t.parent&&t.parent.type==='FRAME'&&t.y<200)styleBtnParent(t.parent,'#111111','#1F1F1F','#5E5E5E');});
 [['Node 22','nodedotjs'],['Python 3.12','python'],['Go 1.24','go'],['Ubuntu','ubuntu']].forEach(function(pair){
   findAllText(f,pair[0],true).forEach(function(t){if(t.parent&&t.parent.name&&t.parent.name.indexOf('v3chip')===0)swapChipLogo(t.parent,pair[1]);});
 });
 var adv=findText(f,'Sandboxes run on isolated micro VMs with storage from Archil. Provider detail only — nothing here changes how they work for you.',true);
 if(adv)adv.characters='Sandboxes run in isolated environments. Nothing here changes how they work for you.';
})();
return 'p18 fixes done';
