var page=figma.root.children.find(function(p){return p.name==='10 - Flow 08: Settings';});
await figma.setCurrentPageAsync(page);
await loadFonts();
function seg(parent,x,y,opts,active,ow){ow=ow||44;var w=opts.length*ow+4;var f=card(parent,x,y,w,32,{fill:C.sunken,border:C.hair,r:7});for(var i=0;i<opts.length;i++){var on=opts[i]===active;var o=card(f,2+i*ow,2,ow,28,{fill:on?C.ink:null,border:null,r:5});T(o,0,6,opts[i],{size:11,fw:on?'m':'r',color:on?'#0A0A0A':C.ink2,w:ow,align:'CENTER'});}return f;}
function actionChip(parent,x,y,label,color,iconName){var h=20;var w=label.length*9.5*0.58+16+14;var f=card(parent,x,y,w,h,{fill:mix(color,C.card,0.12),border:mix(color,C.card,0.32),r:5});svgIcon(f,iconName,6,4,12,color);T(f,21,4,label,{size:9.5,fw:'m',color:color});return f;}

/* ---------------- CD-096 Erasure dry-run ---------------- */
var root=newScreen(page,'CD-096 · Erasure dry-run',22500);
sidebar(root,'Settings');
topbar(root,['Acme Production','Settings','Data & privacy','Erasure request']);
pageHead(root,'Erasure request','Preview exactly what will be removed before anything is deleted.');
btn(root,1224,64,'Back to Data & privacy',{icon:'arrow-left',w:192});
settingsTabs(root,'Data & privacy');
stepper(root,['Subject','Preview','Confirm & erase'],1,166);
var strip=card(root,240,212,1176,68,{fill:C.card,border:C.hair,r:10});
var st=card(strip,18,17,34,34,{fill:'#101010',border:C.hair,r:8});svgIcon(st,'user',8,8,18,C.ink2);
T(strip,68,13,'customer@example.com',{size:13,fw:'sb',color:C.ink});
T(strip,68,35,'User ID usr_8c2e…41f9 · first seen 4 Mar 2026 · last active 15 Dec 2026',{size:10.5,color:C.muted});
chip(strip,748,23,'Preview · nothing deleted',C.running,'eye');
T(strip,0,27,'Preview generated 14:36:08 UTC · valid 1 hour',{size:10.5,color:C.muted,w:1152,align:'RIGHT'});
var lc=card(root,240,296,760,452,{fill:C.card,border:C.hair,r:10});
T(lc,24,20,'This erasure will remove',{size:14,fw:'sb',color:C.ink});
T(lc,24,42,'Counts are based on data linked to this email or user ID at 14:36 UTC.',{size:11,color:C.muted});
var tiles=[['RUNS','3,412','across 6 queues'],['LOG LINES','9,118','retained for 30 days'],['FILES','2 files','48.2 MB total'],['SCHEDULED RUNS','0','nothing to cancel']];
for(var i=0;i<4;i++){var tf=card(lc,24+i*180,72,170,84,{fill:C.sunken,border:C.hair,r:8});T(tf,14,12,tiles[i][0],{size:9.5,fw:'sb',color:C.muted,ls:0.8});T(tf,14,29,tiles[i][1],{size:20,fw:'b',color:C.ink,ls:-0.3});T(tf,14,59,tiles[i][2],{size:10,color:C.muted});}
var tb=card(lc,0,180,760,268,{fill:'#070707',border:false,r:0});hline(lc,0,180,760,C.hair);hline(lc,0,208,760,C.hair);hline(lc,0,448,760,C.hair);
var hc=[[24,'DATA'],[300,'RECORDS'],[430,'ACTION'],[560,'DETAILS']];
for(var h=0;h<hc.length;h++)T(lc,hc[h][0],190,hc[h][1],{size:9.5,fw:'sb',color:C.muted,ls:0.8});
var rows=[['Runs & attempts','3,412','Delete','failed','x-circle','6 queues · 30-day retention'],['Logs & payloads','9,118 lines','Delete','failed','x-circle','Includes request payloads'],['Files','2 files · 48.2 MB','Delete','failed','x-circle','Stored in us-east-1'],['Schedules owned by subject','0','None','muted','minus','No schedules match'],['Webhook deliveries','14','Delete','failed','x-circle','Endpoint URLs redacted'],['Audit log entries','6','Keep','success','lock','Retained 1 year by policy'],['Invoices & tax records','3','Keep','success','lock','Anonymized, kept 7 years']];
for(var r=0;r<rows.length;r++){var ry=208+r*32;T(lc,24,ry+9,rows[r][0],{size:11,color:C.ink});T(lc,300,ry+9,rows[r][1],{size:10.5,mono:true,color:C.ink2});actionChip(lc,430,ry+6,rows[r][2],C[rows[r][3]],rows[r][4]);T(lc,560,ry+9,rows[r][5],{size:10.5,color:C.muted});if(r<rows.length-1)hline(lc,0,ry+31,760,'#141414');}
var ra=card(root,1024,296,392,230,{fill:C.card,border:C.hair,r:10});
T(ra,16,16,'Subject',{size:12.5,fw:'sb',color:C.ink});
var sr=[['Email','customer@example.com',true],['User ID','usr_8c2e…41f9',true],['Workspace','Acme Production',false],['First seen','4 Mar 2026',false],['Last active','15 Dec 2026',false],['Auth method','Email + passkey',false]];
for(var s=0;s<sr.length;s++){var sy=48+s*28;if(s>0)hline(ra,16,sy-5,360,'#141414');T(ra,16,sy,sr[s][0],{size:10.5,color:C.muted});T(ra,150,sy,sr[s][1],{size:sr[s][2]?10:10.5,mono:sr[s][2],color:C.ink,w:226,align:'RIGHT'});}
var rb=card(root,1024,542,392,218,{fill:C.card,border:C.hair,r:10});
T(rb,16,16,'When you confirm',{size:12.5,fw:'sb',color:C.ink});
var stg=[['Anonymize','Immediately · replaces identifying details with a secure code'],['Schedule','24-hour grace period · cancel any time'],['Purge','Within 24 hours · receipt emailed to owners']];
for(var g=0;g<stg.length;g++){var gy=48+g*40;var n=card(rb,16,gy,20,20,{fill:C.sunken,border:C.strong,r:10});T(n,0,3,String(g+1),{size:10,fw:'m',color:C.ink2,w:20,align:'CENTER'});T(rb,46,gy-1,stg[g][0],{size:11.5,fw:'m',color:C.ink});T(rb,46,gy+15,stg[g][1],{size:10,color:C.muted});}
hline(rb,16,170,360,C.hair);
T(rb,16,182,'Only data linked to this subject is removed. Shared queues, settings, and other members are untouched.',{size:10,color:C.muted,w:360,lh:14});
svgIcon(root,'info',240,782,14,C.muted);T(root,260,781,'Nothing has been deleted yet. You can re-run this preview any time before confirming.',{size:11,color:C.muted});
btn(root,986,774,'Run preview again',{icon:'refresh',w:144});
btn(root,1122,774,'Cancel',{w:84});
btn(root,1218,774,'Continue to confirmation',{v:'primary',w:198});

/* ---------------- CD-097 Erasure confirm ---------------- */
function drawPrivacyBase(root){
  sidebar(root,'Settings');
  topbar(root,['Acme Production','Settings','Data & privacy']);
  pageHead(root,'Data & privacy','Control what Acme Production keeps, export workspace data, and handle erasure requests.');
  btn(root,1112,64,'Privacy policy',{icon:'external-link',w:130});
  btn(root,1252,64,'Start erasure request',{v:'primary',icon:'trash',w:164});
  settingsTabs(root,'Data & privacy');
  var m1=metric(root,240,164,381,'RUN HISTORY RETAINED','30 days','1,284 runs older than 30 days purged at 12:00 UTC');
  var m2=metric(root,637,164,381,'FILES STORED','42.6 GB','18,204 files · 2 files pending purge');
  var m3=metric(root,1034,164,382,'LAST RETENTION PURGE','Today · 12:00 UTC','Succeeded in 42s · 1,284 runs, 3.1 GB removed');m3.children[1].fontSize=18;
  var lc=card(root,240,266,760,346,{fill:C.card,border:C.hair,r:10});
  T(lc,24,20,'Data retention',{size:14,fw:'sb',color:C.ink});
  T(lc,24,42,'New runs use these settings. Changes apply at the next scheduled purge, daily at 12:00 UTC.',{size:11,color:C.muted});
  T(lc,24,84,'Run history',{size:12,fw:'m',color:C.ink});T(lc,24,103,'Runs, attempts, logs, and payloads are deleted after this period.',{size:10.5,color:C.muted});seg(lc,512,80,['7d','14d','30d','90d','365d'],'30d',46);
  hline(lc,24,136,712,'#141414');
  T(lc,24,150,'Files',{size:12,fw:'m',color:C.ink});T(lc,24,169,'Outputs and files attached to runs are deleted after this period.',{size:10.5,color:C.muted});seg(lc,558,146,['7d','30d','90d','365d'],'90d',46);
  hline(lc,24,202,712,'#141414');
  T(lc,24,216,'Audit log',{size:12,fw:'m',color:C.ink});T(lc,24,235,'Security and admin events. Fixed by compliance policy and cannot be shortened.',{size:10.5,color:C.muted});
  var lockc=card(lc,586,212,150,28,{fill:C.sunken,border:C.hair,r:7});svgIcon(lockc,'lock',10,8,12,C.muted);T(lockc,28,6,'1 year · locked',{size:10.5,color:C.ink2});
  hline(lc,0,292,760,C.hair);
  T(lc,24,312,'Saved 2 hours ago by Ada Chen',{size:10.5,color:C.muted});
  btn(lc,506,300,'Discard',{v:'ghost',w:72});btn(lc,590,300,'Save changes',{v:'primary',w:146});
  var rc=card(root,1024,266,392,346,{fill:C.card,border:C.hair,r:10});
  T(rc,16,20,'Erasure requests',{size:14,fw:'sb',color:C.ink});T(rc,0,24,'View all',{size:11,color:C.muted,w:376,align:'RIGHT'});
  T(rc,16,44,'Completed requests are kept in the audit log for 1 year.',{size:10.5,color:C.muted});
  var er=[['customer@example.com','ER-2041 · 12 Nov 2026','Removed 812 runs and 4 files'],['user@acme.dev','ER-2038 · 28 Oct 2026','Removed 2,104 runs and 19 files']];
  for(var i=0;i<er.length;i++){var ey=84+i*106;if(i>0)hline(rc,16,ey-14,360,'#141414');T(rc,16,ey,er[i][0],{size:11.5,mono:true,color:C.ink});chip(rc,282,ey-2,'Completed',C.success,'check-circle');T(rc,16,ey+22,er[i][1],{size:10.5,color:C.muted});T(rc,16,ey+42,er[i][2],{size:10.5,color:C.ink2});svgIcon(rc,'arrow-up-right',16,ey+63,11,C.muted);T(rc,32,ey+61,'View receipt',{size:10.5,color:C.ink2});}
  T(rc,16,312,'Each request anonymizes data, schedules deletion, then deletes it.',{size:10.5,color:C.muted});
  var bc=card(root,240,632,1176,210,{fill:C.card,border:C.hair,r:10});
  T(bc,20,18,'Exports',{size:14,fw:'sb',color:C.ink});T(bc,20,40,'Download a copy of workspace data. Files expire after 7 days.',{size:10.5,color:C.muted});btn(bc,1018,18,'Request export',{icon:'download',w:138});
  hline(bc,0,72,1176,C.hair);hline(bc,0,102,1176,C.hair);
  var hcols=[[20,'EXPORT'],[360,'SCOPE'],[600,'SIZE'],[730,'REQUESTED'],[900,'STATUS']];
  for(var h=0;h<hcols.length;h++)T(bc,hcols[h][0],80,hcols[h][1],{size:9.5,fw:'sb',color:C.muted,ls:0.8});
  var ex=[['Full workspace export','Runs, schedules, queues, members, settings','2.4 GB','15 Dec 2026, 09:12 UTC','Ready'],['Run history export','Runs and logs · last 90 days','864 MB','16 Dec 2026, 14:18 UTC','Preparing 64%'],['Audit log export','All audit events · CSV','248 events','16 Dec 2026, 14:32 UTC','Ready']];
  for(var x=0;x<ex.length;x++){var xy=102+x*36;T(bc,20,xy+10,ex[x][0],{size:11.5,fw:'m',color:C.ink});T(bc,360,xy+10,ex[x][1],{size:10.5,color:C.ink2});T(bc,600,xy+10,ex[x][2],{size:10.5,mono:true,color:C.ink2});T(bc,730,xy+10,ex[x][3],{size:10.5,color:C.muted});if(ex[x][4]==='Ready'){chip(bc,900,xy+7,'Ready',C.success,'check-circle');svgIcon(bc,1092,xy+10,14,C.ink2);T(bc,1112,xy+9,'Download',{size:11,fw:'m',color:C.ink});}else{chip(bc,900,xy+7,'Preparing 64%',C.running,'loader');T(bc,1028,xy+10,'~40s left',{size:10,color:C.muted});T(bc,1092,xy+9,'Cancel',{size:11,fw:'m',color:C.ink2});}if(x<2)hline(bc,0,xy+35,1176,'#141414');}
}
var root=newScreen(page,'CD-097 · Erasure confirm',24000);
drawPrivacyBase(root);
scrim(root,0.78);
var md=card(root,410,176,620,548,{fill:C.card,border:C.strong,r:12,shadow:0.65});
var mt=card(md,28,28,42,42,{fill:mix(C.failed,C.card,0.14),border:mix(C.failed,C.card,0.34),r:10});svgIcon(mt,'alert-triangle',10,10,22,C.failed);
T(md,84,26,'Confirm erasure',{size:17,fw:'sb',color:C.ink,ls:-0.2});
T(md,84,50,'This action cannot be undone.',{size:11,color:C.muted});
svgIcon(md,'x',574,30,18,C.muted);
T(md,28,92,'You are about to permanently erase data for customer@example.com. Runs are anonymized immediately and purged within 24 hours.',{size:11.5,color:C.ink2,w:564,lh:17});
var sb=card(md,28,140,564,152,{fill:C.sunken,border:C.hair,r:8});
var srows=[['Subject','customer@example.com',true],['Will remove','3,412 runs · 9,118 log lines · 2 files',false],['Will keep','6 audit entries · 3 invoices (anonymized)',false],['Grace period','24 hours · cancel from Data & privacy',false]];
for(var i=0;i<srows.length;i++){var sy=12+i*34;if(i>0)hline(sb,16,sy-6,532,'#141414');T(sb,16,sy,srows[i][0],{size:10.5,color:C.muted});T(sb,132,sy,srows[i][1],{size:srows[i][2]?10.5:11,mono:srows[i][2],color:C.ink,w:416,align:'LEFT'});}
T(md,28,310,'TYPE ACME PRODUCTION TO CONFIRM',{size:9.5,fw:'sb',color:C.muted,ls:0.8});
input(md,28,330,564,'Acme Production',{focus:true,h:40,size:12.5});
svgIcon(md,'check-circle',560,342,16,C.success);
T(md,28,380,'Matches workspace name · Acme Production',{size:10.5,color:C.muted});
checkbox(md,28,406,true);
T(md,52,405,'I understand this data cannot be recovered.',{size:11.5,color:C.ink2});
T(md,52,423,'A receipt will be emailed to all owners and recorded in the audit log.',{size:10.5,color:C.muted});
hline(md,0,458,620,C.hair);
svgIcon(md,'download',28,490,14,C.ink2);T(md,48,489,'Download preview report',{size:11.5,color:C.ink2});
btn(md,314,480,'Cancel',{w:88,h:38});
btn(md,414,480,'Erase 3,412 runs',{v:'dangerSolid',w:178,h:38});

/* ---------------- CD-098 Delete workspace ---------------- */
function drawGeneralBase(root){
  sidebar(root,'Settings');
  topbar(root,['Acme Production','Settings','Workspace']);
  pageHead(root,'Workspace settings','Manage the workspace profile, region, and ownership for Acme Production.');
  settingsTabs(root,'General');
  var lc=card(root,240,224,760,356,{fill:C.card,border:C.hair,r:10});
  T(lc,24,20,'Workspace profile',{size:14,fw:'sb',color:C.ink});
  T(lc,24,42,'This name appears in the sidebar, audit log, and invoices.',{size:11,color:C.muted});
  T(lc,24,78,'WORKSPACE NAME',{size:9.5,fw:'sb',color:C.muted,ls:0.8});input(lc,24,96,360,'Acme Production',{h:36});
  T(lc,408,78,'WORKSPACE SLUG',{size:9.5,fw:'sb',color:C.muted,ls:0.8});input(lc,408,96,328,'acme-production',{h:36,mono:true,size:11});
  T(lc,24,150,'REGION',{size:9.5,fw:'sb',color:C.muted,ls:0.8});input(lc,24,168,360,'us-east-1 (N. Virginia)',{h:36,chevron:true});
  T(lc,408,150,'WORKSPACE ID',{size:9.5,fw:'sb',color:C.muted,ls:0.8});input(lc,408,168,328,'ws_4d9e2c71',{h:36,mono:true,size:11});
  T(lc,24,222,'Region is fixed at creation and cannot be changed.',{size:10.5,color:C.muted});
  hline(lc,0,262,760,C.hair);
  T(lc,24,278,'OWNER',{size:9.5,fw:'sb',color:C.muted,ls:0.8});avatar(lc,24,298,'AC',24,{bg:'#1F1F1F',size:9.5});T(lc,58,300,'Ada Chen',{size:11.5,fw:'m',color:C.ink});T(lc,58,316,'ada@acme.dev · Owner',{size:10.5,color:C.muted});
  btn(lc,610,296,'Save changes',{v:'primary',w:126});
  var rc=card(root,1024,224,392,200,{fill:C.card,border:C.hair,r:10});
  T(rc,16,20,'Plan & billing',{size:14,fw:'sb',color:C.ink});
  chip(rc,296,18,'Pro · Active',C.success,'check-circle');
  T(rc,16,58,'12 of 20 seats used',{size:11.5,color:C.ink2});T(rc,16,80,'Renews 1 Jan 2027 · $240 / month',{size:11.5,color:C.ink2});
  hline(rc,16,110,360,C.hair);
  btn(rc,16,128,'Manage plan',{w:112});btn(rc,140,128,'View invoices',{w:116});
  T(rc,16,174,'Workspace created 4 Mar 2026',{size:10.5,color:C.muted});
  var dc=card(root,240,604,1176,200,{fill:'#0B0707',border:mix(C.failed,C.card,0.34),r:10});
  T(dc,24,20,'Danger zone',{size:14,fw:'sb',color:C.failed});
  T(dc,24,58,'Transfer ownership',{size:12,fw:'m',color:C.ink});T(dc,24,77,'Make another owner the primary billing and security contact.',{size:10.5,color:C.muted});
  btn(dc,1030,58,'Transfer ownership',{w:146});
  hline(dc,24,112,1128,mix(C.failed,C.card,0.2));
  T(dc,24,132,'Delete workspace',{size:12,fw:'m',color:C.ink});T(dc,24,151,'Permanently delete Acme Production, its runs, schedules, queues, and workers.',{size:10.5,color:C.muted});
  btn(dc,1018,132,'Delete workspace',{v:'danger',icon:'trash',w:158});
}
var root=newScreen(page,'CD-098 · Delete workspace',25500);
drawGeneralBase(root);
scrim(root,0.78);
var md=card(root,410,170,620,552,{fill:C.card,border:C.strong,r:12,shadow:0.65});
var mt=card(md,28,28,42,42,{fill:mix(C.failed,C.card,0.14),border:mix(C.failed,C.card,0.34),r:10});svgIcon(mt,'alert-triangle',10,10,22,C.failed);
T(md,84,26,'Delete workspace',{size:17,fw:'sb',color:C.ink,ls:-0.2});
T(md,84,50,'Acme Production · 12 members · Pro plan',{size:11,color:C.muted});
svgIcon(md,'x',574,30,18,C.muted);
T(md,28,92,'This permanently deletes Acme Production and everything in it. Billing stops immediately. This cannot be undone.',{size:11.5,color:C.ink2,w:564,lh:17});
var ib=card(md,28,140,564,124,{fill:C.sunken,border:C.hair,r:8});
T(ib,16,14,'WILL BE DELETED',{size:9.5,fw:'sb',color:C.muted,ls:0.8});
var del=[['play-circle','1,284 runs'],['calendar','9 schedules'],['list','6 queues'],['server','14 workers'],['key','3 API keys'],['webhook','2 webhooks']];
for(var i=0;i<del.length;i++){var dx=16+(i%3)*180;var dy=36+Math.floor(i/3)*38;var df=card(ib,dx,dy,168,30,{fill:'#0F0F0F',border:C.hair,r:6});svgIcon(df,del[i][0],10,8,14,C.ink2);T(df,32,7,del[i][1],{size:11,color:C.ink});}
svgIcon(md,'info',28,280,14,C.muted);T(md,48,279,'Invoices and audit records are retained for 7 years, as required by law.',{size:10.5,color:C.muted});
T(md,28,312,'TYPE ACME PRODUCTION TO CONFIRM',{size:9.5,fw:'sb',color:C.muted,ls:0.8});
input(md,28,330,564,'Acme Production',{focus:true,h:40,size:12.5});
svgIcon(md,'check-circle',560,342,16,C.success);
T(md,28,378,'Matches workspace name',{size:10.5,color:C.muted});
checkbox(md,28,404,true);T(md,52,403,'I understand this deletes all runs, schedules, queues, and workers.',{size:11.5,color:C.ink2});
checkbox(md,28,430,true);T(md,52,429,'Notify all 12 members and send a final invoice.',{size:11.5,color:C.ink2});
hline(md,0,466,620,C.hair);
svgIcon(md,'download',28,498,14,C.ink2);T(md,48,497,'Export data first',{size:11.5,color:C.ink2});
btn(md,272,488,'Keep workspace',{w:124,h:38});
btn(md,408,488,'Delete Acme Production',{v:'dangerSolid',w:184,h:38});

/* ---------------- CD-099 Break-glass banner ---------------- */
var root=newScreen(page,'CD-099 · Break-glass banner',27000);
sidebar(root,'Runs');
topbar(root,['Acme Production','Runs']);
var bn=card(root,212,46,1228,64,{fill:mix(C.retry,'#000000',0.11),border:false,r:0});hline(bn,0,63,1228,mix(C.retry,'#000000',0.36));
svgIcon(bn,'lock',24,22,20,C.retry);
T(bn,54,12,'Read-only support session active',{size:12.5,fw:'sb',color:C.ink});
T(bn,54,32,'Signed in as support@cadelora.dev for incident 2041 · reason: customer escalation · expires 16:32 UTC (28:14 remaining)',{size:10.5,color:mix(C.retry,C.ink,0.62)});
svgIcon(bn,'arrow-up-right',952,25,12,C.ink2);T(bn,970,23,'Session log',{size:11,color:C.ink2});
btn(bn,1078,16,'End support session',{w:146,h:32,border:C.retry});
T(root,240,130,'Runs',{size:19,fw:'b',color:C.ink,ls:-0.2});
T(root,240,157,'Every run in your workspace.',{size:12,color:C.muted});
btn(root,1128,130,'Bulk action',{v:'disabled',icon:'lock',w:120});
btn(root,1258,130,'Run a task',{v:'disabled',icon:'lock',w:122});
var ms=[['Runs','1,284','Runs · last 24h'],['Failure rate','2.9%','72 of 2,480 runs'],['Slowest 5% duration','41s','Last 24 hours'],['Running now','23','14 workers online']];
for(var m=0;m<4;m++){var mf=metric(root,240+m*297,190,285,ms[m][0],ms[m][1],ms[m][2],{h:76});}
var tabs2=[['All','1,284',true],['Running','23',false],['Failed','37',false],['Retrying','12',false],['Queued','4',false],['Succeeded','1,212',false]];
var tx=240;for(var t=0;t<tabs2.length;t++){var lab=tabs2[t][0]+'  '+tabs2[t][1];T(root,tx,282,tabs2[t][0],{size:11.5,fw:tabs2[t][2]?'m':'r',color:tabs2[t][2]?C.ink:C.ink2});var lw=tabs2[t][0].length*6.2+8;T(root,tx+lw,282,tabs2[t][1],{size:10.5,color:C.muted});if(tabs2[t][2])rect(root,tx,302,tabs2[t][0].length*6.2+8+tabs2[t][1].length*5.8,2,C.ink);tx+=labs(tabs2[t]);}
function labs(a){return a[0].length*6.2+8+a[1].length*5.8+26;}
hline(root,240,304,1176,C.hair);
input(root,240,316,252,'Search by run ID or task...',{icon:'search',h:32,size:11.5,placeholder:true});
input(root,504,316,140,'All queues',{h:32,chevron:true,size:11.5,color:C.ink2});
input(root,656,316,140,'Last 24 hours',{h:32,chevron:true,size:11.5,color:C.ink2});
chip(root,808,321,'Needs attention',C.retry,'alert-triangle');
var sc=card(root,956,321,152,22,{fill:C.card,border:C.hair,r:11});T(sc,12,4,'Saved: Failed this week',{size:10.5,color:C.ink2});
T(root,1240,325,'Auto-refresh 30s',{size:10.5,color:C.muted,w:176,align:'RIGHT'});
var tc=card(root,240,360,1176,420,{fill:C.card,border:C.hair,r:10});
var th=card(tc,0,0,1176,34,{fill:C.sunken,border:false,r:0});hline(tc,0,34,1176,C.hair);
var cols=[[18,''],[54,'STATUS'],[172,'RUN'],[318,'TASK'],[486,'QUEUE'],[622,'ATTEMPTS'],[724,'DURATION'],[826,'STARTED']];
for(var c=0;c<cols.length;c++)if(cols[c][1])T(tc,cols[c][0],11,cols[c][1],{size:9.5,fw:'sb',color:C.muted,ls:0.8});
checkbox(tc,20,10,false);
var rr=[['Running','running','loader','run_9f3k…c21a','send_invoice','payments','2/5','—','12s ago'],['Succeeded','success','check','run_8d21…77be','send_receipt','emails','1/5','3.2s','2m ago'],['Retrying','retry','refresh','run_7a18…9e03','deliver_webhook','webhooks','3/5','—','5m ago'],['Failed','failed','x','run_66e2…1b4d','generate_report','reports','5/5','18.4s','31m ago'],['Unknown','unknown','alert-circle','run_51c8…40aa','export_data','exports','1/5','—','1h ago'],['Queued','cancelled','clock','run_44b8…0d12','charge_card','billing','0/5','—','2h ago']];
for(var r=0;r<rr.length;r++){var ry=34+r*48;checkbox(tc,20,ry+16,false);chip(tc,54,ry+13,rr[r][0],C[rr[r][1]],rr[r][2]);T(tc,172,ry+17,rr[r][3],{size:10.5,mono:true,color:C.ink});T(tc,318,ry+17,rr[r][4],{size:11.5,color:C.ink2});T(tc,486,ry+17,rr[r][5],{size:11.5,color:C.muted});T(tc,622,ry+17,rr[r][6],{size:11,color:C.ink2});T(tc,724,ry+17,rr[r][7],{size:11,color:C.muted});T(tc,826,ry+17,rr[r][8],{size:11,color:C.muted});svgIcon(tc,'lock',1136,ry+17,14,'#4A4A4A');hline(tc,0,ry+47,1176,'#141414');}
T(tc,18,388,'Showing 6 of 1,284 runs',{size:11,color:C.muted});
var pg=card(tc,1016,382,144,28,{fill:C.sunken,border:C.hair,r:6});svgIcon(pg,'chevron-left',8,7,14,C.muted);T(pg,26,6,'1',{size:11,fw:'m',color:C.ink});T(pg,46,6,'2',{size:11,color:C.muted});T(pg,66,6,'3',{size:11,color:C.muted});T(pg,92,6,'…',{size:11,color:C.muted});T(pg,112,6,'215',{size:11,color:C.muted});svgIcon(pg,'chevron-right',124,7,14,C.ink2);
svgIcon(root,'lock',240,794,13,C.muted);T(root,260,793,'Read-only session started 14:32 UTC by support@cadelora.dev · Start and exit are both recorded in the audit log.',{size:11,color:C.muted});
toast(root,'Replay is unavailable in read-only mode. End the support session to make changes.',C.retry,'lock',{w:620,action:'Dismiss'});
return 'batch3 built';
