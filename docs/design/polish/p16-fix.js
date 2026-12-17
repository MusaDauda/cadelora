var pg=figma.root.children.find(function(p){return p.name.indexOf('16 -')===0;});
await pg.loadAsync(); await figma.setCurrentPageAsync(pg); await loadFonts();
function fr(id){return pg.children.find(function(c){return c.name.indexOf(id)===0;});}
function tableOf(root,hdr){var h=findText(root,hdr,true);return h?topAncestor(h,root):null;}
function removeBtnWhere(root,label,test){var n=0;findAllText(root,label,true).forEach(function(t){if(t.parent&&t.parent.name&&t.parent.name.indexOf('v3btn')===0&&test(t)){t.parent.remove();n++;}});return n;}
function relabelChip(chip,newLabel){var label=chip.children.find(function(c){return c.type==='TEXT';});var ic=chip.children.find(function(c){return c.type!=='TEXT';});label.characters=newLabel;label.textAutoResize='WIDTH_AND_HEIGHT';var cw=(ic?ic.width+6:0)+label.width;var w=Math.ceil(cw+20);chip.resize(w,24);var sx=Math.round((w-cw)/2);if(ic)ic.x=sx;label.x=sx+(ic?ic.width+6:0);}
function neutralChip(chip){var label=chip.children.find(function(c){return c.type==='TEXT';});var ic=chip.children.find(function(c){return c.type!=='TEXT';});var nm=ic?ic.name.replace('icon/',''):null;if(ic){var ix=ic.x,iy=ic.y,isz=ic.width;ic.remove();if(nm)svgIcon(chip,nm,ix,iy,isz,'#A6A6A6');}if(label)label.fills=[{type:'SOLID',color:hex('#A6A6A6')}];chip.fills=[{type:'SOLID',color:hex('#141414')}];chip.strokes=[{type:'SOLID',color:hex('#2C2C2C')}];}
function iconOnly(btn,iconName){var oldH=btn.height,oldRight=btn.x+btn.width,cy=btn.y+oldH/2;btn.children.slice().forEach(function(c){c.remove();});btn.resize(32,32);btn.x=oldRight-32;btn.y=Math.round(cy-16);btn.cornerRadius=8;svgIcon(btn,iconName,8,8,16,'#FAFAFA');}

/* CD-148 */
(function(){var f=fr('CD-148');
 f.children.slice().forEach(function(c){if(/^avatar/.test(c.name))c.remove();});
 var tb=tableOf(f,'ACTION');
 cadelora.children.slice().forEach(function(c){
  if(c.type==='TEXT'&&c.characters==='STATUS'){c.remove();return;}
  if(c.name&&c.name.indexOf('v3chip/Needs a check')===0){c.remove();return;}
  if(c.type==='TEXT'&&Math.round(c.x)===660)c.x=540;
  else if(c.type==='TEXT'&&Math.round(c.x)===796)c.x=676;
  else if(c.type==='FRAME'&&c.name.indexOf('v3btn')===0){if(Math.round(c.x)===890)c.x=770;else if(Math.round(c.x)===1042)c.x=922;}
 });
 findAllText(f,'Page 1 of 1',true).forEach(function(t){t.remove();});
 var ft=findText(f,'7 actions need a check. Showing 1–7 of 7.',true); if(ft)ft.characters='Showing 1–7 of 7';
})();

/* CD-150 remove stray stripe pill */
(function(){var f=fr('CD-150'); f.children.slice().forEach(function(c){if(c.type==='FRAME'&&(c.name==='pill/stripe'||c.name==='v3chip/Stripe'))c.remove();});})();

/* CD-151 */
(function(){var f=fr('CD-151');
 findAllText(f,'Why this order?',true).forEach(function(t){
   if(t.parent&&t.parent.name&&t.parent.name.indexOf('v3btn')===0){t.parent.remove();return;}
   if(t.x>900&&t.fontSize>=14)t.characters='How turns are chosen';
 });
 var s=findText(f,'3 active · 1 waiting',true); if(s)s.characters='3 with waiting runs';
 var s2=findText(f,'Beta Labs · one run waiting',true); if(s2)s2.characters='Beta Labs · waiting now';
 var s3=findText(f,'Largest share',true); if(s3)s3.characters='Largest actual share';
 var s4=findText(f,'October 2026 · 42,180 runs',true); if(s4)s4.characters='November 2026 · 42,180 runs';
 findAllText(f,'Guaranteed',true).forEach(function(t){if(t.parent&&t.parent.name&&t.parent.name.indexOf('v3chip')===0)relabelChip(t.parent,'Guaranteed slot');});
})();

/* CD-152 drawer title */
(function(){var f=fr('CD-152'); var t=findText(f,'Fair share simulator',true); if(t){t.fontSize=18;t.fontName=FONT.sb;t.lineHeight={value:24,unit:'PIXELS'};}})();

/* CD-153 portal */
(function(){var f=fr('CD-153');
 findAllText(f,'Overview',true).forEach(function(t){if(t.y<80)t.textAutoResize='WIDTH_AND_HEIGHT';});
 findAllText(f,'Runs',true).forEach(function(t){if(t.y<80)t.textAutoResize='WIDTH_AND_HEIGHT';});
 findAllText(f,'Schedules',true).forEach(function(t){if(t.y<80)t.textAutoResize='WIDTH_AND_HEIGHT';});
 findAllText(f,'Usage',true).forEach(function(t){if(t.y<80)t.textAutoResize='WIDTH_AND_HEIGHT';});
 findAllText(f,'Support',true).forEach(function(t){if(t.y<80)t.textAutoResize='WIDTH_AND_HEIGHT';});
 // freshness chip neutral
 var u=findText(f,'Updated 12s ago',true); if(u&&u.parent&&u.parent.name.indexOf('v3chip')===0)neutralChip(u.parent);
 // needs review -> needs a check
 findAllText(f,'Needs review',true).forEach(function(t){if(t.parent&&t.parent.name.indexOf('v3chip')===0)relabelChip(t.parent,'Needs a check');});
 // download buttons -> icon only
 var filesTitle=findText(f,'Recent files',true); var filesCard=topAncestor(filesTitle,f);
 filesCard.children.slice().forEach(function(c){if(c.type==='FRAME'&&c.name.indexOf('v3btn/Download')===0)iconOnly(c,'download');});
 // remove bottom duplicate next scheduled card
 var ns=findAllText(f,'Next scheduled run',true); ns.forEach(function(t){if(t.y>700){var top=topAncestor(t,f);if(top)top.remove();}});
 // replace fair share card with support card
 var fs=findText(f,'Your fair share',true); if(fs){var c=topAncestor(fs,f); var g={x:c.x,y:c.y,w:c.width,h:c.height}; c.remove();
   var nc=card(f,g.x,g.y,g.w,g.h,{fill:'#0A0A0A',border:'#1A1A1A',r:10});
   T(nc,16,16,'Need a hand?',{size:15,fw:'sb',color:'#FAFAFA',lh:22});
   T(nc,16,48,'Send us a run ID and we will take a look. We usually reply within one business day.',{size:12.5,color:'#A6A6A6',w:g.w-32,lh:19});
   var b=card(nc,16,g.h-56,148,32,{fill:'#0A0A0A',border:'#2C2C2C',r:8}); b.name='v3btn/Contact support';
   svgIcon(b,'mail',13,8,16,'#FAFAFA'); T(b,35,8,'Contact support',{size:12,fw:'sb',color:'#FAFAFA',lh:16});
 }
})();

/* CD-154 portal */
(function(){var f=fr('CD-154');
 findAllText(f,'Runs',true).forEach(function(t){if(t.y<80)t.textAutoResize='WIDTH_AND_HEIGHT';});
 removeBtnWhere(f,'Contact support',function(t){return t.y<200;});
 var pr=findText(f,'Provider ref',true); if(pr)pr.characters='Provider reference';
 var filesTitle=null; findAllText(f,'Files',true).forEach(function(t){if(t.x>900&&t.fontSize>=14)filesTitle=t;});
 if(filesTitle){var filesCard=topAncestor(filesTitle,f); filesCard.children.slice().forEach(function(c){if(c.type==='FRAME'&&c.name.indexOf('v3btn/Download')===0)iconOnly(c,'download');});}
})();

/* CD-155 */
(function(){var f=fr('CD-155');
 setTabs(f,SETTINGS_TABS,'Customer portal','General',20,12);
 var en=findAllText(f,'Enabled',true); en.forEach(function(t){if(t.x>900)t.textAutoResize='WIDTH_AND_HEIGHT';});
 var ssl=findText(f,'SSL active · managed by Cadelora',true); if(ssl)ssl.characters='HTTPS enabled';
 removeBtnWhere(f,'Preview as customer',function(t){return t.y<200;});
 // preview mini labels auto width
 ['Overview','Running','Waiting','Needs attention'].forEach(function(lab){findAllText(f,lab,true).forEach(function(t){if(t.x>1000)t.textAutoResize='WIDTH_AND_HEIGHT';});});
})();

/* CD-156 */
(function(){var f=fr('CD-156');
 setTabs(f,BILLING_TABS,'Spend limits','Usage',24,12);
 var t=findText(f,'Create limit',true); if(t)t.characters='Create spend limit';
})();

/* CD-157 */
(function(){var f=fr('CD-157');
 setTabs(f,SCHEDULE_TABS,'Upcoming runs','Overview',24,12);
 var sub=findText(f,'Clock changes are marked. Nothing shifts without notice.',true); if(sub)sub.characters='Clock changes are marked. Runs start at the next valid time.';
 findAllText(f,'14 · clock change',true).forEach(function(t){t.characters='14 · clock';});
 findAllText(f,'7 · repeated',true).forEach(function(t){t.characters='7 · repeat';});
})();
return 'p16 fixes done';
