var pg=figma.root.children.find(function(p){return p.name.indexOf('17 -')===0;});
await pg.loadAsync(); await figma.setCurrentPageAsync(pg); await loadFonts();
function fr(id){return pg.children.find(function(c){return c.name.indexOf(id)===0;});}
function styleBtnParent(p,bg,bd,fg){p.fills=bg?[{type:'SOLID',color:hex(bg)}]:[];p.strokes=bd?[{type:'SOLID',color:hex(bd)}]:[];p.strokeWeight=1;p.strokeAlign='INSIDE';p.children.forEach(function(c){if(c.type==='TEXT'){c.fills=[{type:'SOLID',color:hex(fg)}];}else if(c.type==='FRAME'&&/icon/i.test(c.name)){var nm=c.name.replace('icon/','');var ix=c.x,iy=c.y,isz=c.width;c.remove();svgIcon(p,nm,ix,iy,isz,fg);}});}
function removeTextAndLink(root,label,test){findAllText(root,label,true).forEach(function(t){if(test(t))t.remove();});}

/* CD-158 */
(function(){var f=fr('CD-158');
 setTabs(f,SCHEDULE_TABS,'Missed runs','Overview',24,12);
 var b=findText(f,'Run it now',true); if(b)b.characters='Run now';
 var ban=findText(f,'The schedule is active again. Run it now to start a catch-up run. Missed runs don\'t use worker time.',true);
 if(ban)ban.characters='The schedule is active again. Run now to start a catch-up run.';
 findAllText(f,'New York',true).forEach(function(t){if(t.x>900)t.characters='UTC';});
 findAllText(f,'The schedule keeps its normal next run.',true).forEach(function(t){if(t.x>900)t.remove();});
})();

/* CD-159 */
(function(){var f=fr('CD-159');
 var c=findText(f,'Original run',true); if(c&&c.parent){var chip=c.parent;var card=chip.parent;card.children.forEach(function(k){if(k.type==='TEXT'&&k.characters.indexOf('run_66e2')===0&&k.x>chip.x)k.x=chip.x+chip.width+10;});}
})();

/* CD-161 */
(function(){var f=fr('CD-161');
 setTabs(f,SETTINGS_TABS,'AI access','Members',20,12);
 findAllText(f,'Connections can only do what their policy allows. Revoking access takes effect immediately.',true).forEach(function(t){t.remove();});
 findAllText(f,'View audit log',true).forEach(function(t){if(t.y>800)t.remove();});
 f.children.slice().forEach(function(c){if(c.y>830&&c.x>1250&&(c.type==='FRAME'||c.type==='INSTANCE'))c.remove();});
 var sub=findText(f,'Each app has its own permissions. Revoking access takes effect immediately.',true); if(sub)sub.characters='Each app has its own permissions.';
 findAllText(f,'Revoke',true).forEach(function(t){if(t.parent&&t.parent.name&&t.parent.name.indexOf('v3btn')===0)styleBtnParent(t.parent,null,false,'#A6A6A6');});
})();

/* CD-162 */
(function(){var f=fr('CD-162');
 findAllText(f,'Reset worker access',true).forEach(function(t){if(t.parent&&t.parent.name&&t.parent.name.indexOf('v3btn')===0){if(t.y<200)styleBtnParent(t.parent,'#0A0A0A','#2C2C2C','#FAFAFA'); else styleBtnParent(t.parent,'#F87171','#F87171','#1A0505');}});
})();

/* CD-164 */
(function(){var f=fr('CD-164');
 setTabs(f,SETTINGS_TABS,'Compliance','Members',20,12);
 findAllText(f,'Packs are kept for 90 days. Downloads are recorded in the audit log.',true).forEach(function(t){t.remove();});
 findAllText(f,'View audit log',true).forEach(function(t){if(t.y>800)t.remove();});
 f.children.slice().forEach(function(c){if(c.y>830&&c.x>1250&&(c.type==='FRAME'||c.type==='INSTANCE'))c.remove();});
})();

/* CD-166 */
(function(){var f=fr('CD-166');
 findAllText(f,'Which workers stopped responding?',true).forEach(function(t){t.characters='Which workers stopped?';});
 findAllText(f,'Ask Cadelora can read runs, logs, queues, usage, and docs. It can\'t change billing or delete data.',true).forEach(function(t){t.y=872;});
 findAllText(f,'AI assistant settings',true).forEach(function(t){if(t.y>860)t.remove();});
 findAllText(f,'Preview replay',true).forEach(function(t){if(t.parent&&t.parent.name&&t.parent.name.indexOf('v3btn')===0)styleBtnParent(t.parent,'#0A0A0A','#2C2C2C','#FAFAFA');});
 f.children.slice().forEach(function(c){if(c.y>875&&c.x>1250&&(c.type==='FRAME'||c.type==='INSTANCE'))c.remove();});
})();

/* CD-167 */
(function(){var f=fr('CD-167');
 setTabs(f,SETTINGS_TABS,'AI assistant','Members',20,12);
 var t=null; findAllText(f,'Ask Cadelora is on',true).forEach(function(x){t=x;}); if(!t)findAllText(f,'Ask Cadelora is on',false).forEach(function(x){if(x.fontSize>=15)t=x;});
 if(t){var chip=findText(f,'Beta',true); if(chip&&chip.parent&&chip.parent.name.indexOf('v3chip')===0&&chip.parent.parent===t.parent){chip.parent.x=t.x+t.width+10;}}
 findAllText(f,'View audit log',true).forEach(function(x){if(x.y>600)x.remove();});
 f.children.slice().forEach(function(c){if(c.y>700&&c.x>1250&&(c.type==='FRAME'||c.type==='INSTANCE'))c.remove();});
 findAllText(f,'The assistant can\'t change billing or delete data, even with approval.',true).forEach(function(x){x.remove();});
})();
return 'p17 fixes done';
