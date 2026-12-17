var page=figma.root.children.find(function(p){return p.name==='12 - Global';});
await figma.setCurrentPageAsync(page);
await loadFonts();
function keycap(parent,x,y,label){var w=Math.max(22,label.length*6.2+12);var f=card(parent,x,y,w,22,{fill:'#111111',border:C.strong,r:5});T(f,0,4,label,{size:10.5,mono:true,color:C.ink2,w:w,align:'CENTER'});return w;}
function keyRow(parent,x,y,keys,desc){var cx=x;for(var i=0;i<keys.length;i++){if(keys[i]==='then'){T(parent,cx+4,y+5,'then',{size:10,color:C.muted});cx+=28;}else{cx+=keycap(parent,cx,y,keys[i])+4;}}T(parent,x+128,y+4,desc,{size:11.5,color:C.ink2});}
function drawRunsUnderlay(root){
  sidebar(root,'Runs');
  topbar(root,['Acme Production','Runs']);
  T(root,240,62,'Runs',{size:19,fw:'b',color:C.ink,ls:-0.2});
  T(root,240,89,'Every run in your workspace.',{size:12,color:C.muted});
  btn(root,1132,64,'Bulk action',{w:104});
  btn(root,1248,64,'Run a task',{v:'primary',w:122});
  var ms=[['Runs','1,284','Runs · last 24h'],['Failure rate','2.9%','72 of 2,480 runs'],['Slowest 5% duration','41s','Last 24 hours'],['Running now','23','14 workers online']];
  for(var m=0;m<4;m++){metric(root,240+m*297,124,285,ms[m][0],ms[m][1],ms[m][2],{h:76});}
  var tabs2=[['All','1,284',true],['Running','23',false],['Failed','37',false],['Retrying','12',false],['Queued','4',false],['Succeeded','1,212',false]];
  var tx=240;for(var t=0;t<tabs2.length;t++){var lw=tabs2[t][0].length*6.2+8;T(root,tx,218,tabs2[t][0],{size:11.5,fw:tabs2[t][2]?'m':'r',color:tabs2[t][2]?C.ink:C.ink2});T(root,tx+lw,218,tabs2[t][1],{size:10.5,color:C.muted});if(tabs2[t][2])rect(root,tx,238,lw+tabs2[t][1].length*5.8,2,C.ink);tx+=lw+tabs2[t][1].length*5.8+28;}
  hline(root,240,240,1176,C.hair);
  input(root,240,252,252,'Search by run ID or task...',{icon:'search',h:32,size:11.5,placeholder:true});
  input(root,504,252,140,'All queues',{h:32,chevron:true,size:11.5,color:C.ink2});
  input(root,656,252,140,'Last 24 hours',{h:32,chevron:true,size:11.5,color:C.ink2});
  chip(root,808,257,'Needs attention',C.retry,'alert-triangle');
  var sc=card(root,956,257,152,22,{fill:C.card,border:C.hair,r:11});T(sc,12,4,'Saved: Failed this week',{size:10.5,color:C.ink2});
  T(root,1240,261,'Relative time',{size:10.5,color:C.muted,w:176,align:'RIGHT'});
  var tc=card(root,240,298,1176,482,{fill:C.card,border:C.hair,r:10});
  card(tc,0,0,1176,34,{fill:C.sunken,border:false,r:0});hline(tc,0,34,1176,C.hair);
  var cols=[[54,'STATUS'],[172,'RUN'],[318,'TASK'],[486,'QUEUE'],[622,'ATTEMPTS'],[724,'DURATION'],[826,'STARTED']];
  for(var c=0;c<cols.length;c++)T(tc,cols[c][0],11,cols[c][1],{size:9.5,fw:'sb',color:C.muted,ls:0.8});
  checkbox(tc,20,10,false);
  var rr=[['Running','running','loader','run_9f3k…c21a','send_invoice','payments','2/5','—','12s ago'],['Succeeded','success','check','run_8d21…77be','send_receipt','emails','1/5','3.2s','2m ago'],['Retrying','retry','refresh','run_7a18…9e03','deliver_webhook','webhooks','3/5','—','5m ago'],['Failed','failed','x','run_66e2…1b4d','generate_report','reports','5/5','18.4s','31m ago'],['Unknown','unknown','alert-circle','run_51c8…40aa','export_data','exports','1/5','—','1h ago'],['Queued','cancelled','clock','run_44b8…0d12','charge_card','billing','0/5','—','2h ago'],['Cancelled','cancelled','x-circle','run_39a5…6c77','send_receipt','emails','2/5','1.1s','3h ago']];
  for(var r=0;r<rr.length;r++){var ry=34+r*48;checkbox(tc,20,ry+16,false);chip(tc,54,ry+13,rr[r][0],C[rr[r][1]],rr[r][2]);T(tc,172,ry+17,rr[r][3],{size:10.5,mono:true,color:C.ink});T(tc,318,ry+17,rr[r][4],{size:11.5,color:C.ink2});T(tc,486,ry+17,rr[r][5],{size:11.5,color:C.muted});T(tc,622,ry+17,rr[r][6],{size:11,color:C.ink2});T(tc,724,ry+17,rr[r][7],{size:11,color:C.muted});T(tc,826,ry+17,rr[r][8],{size:11,color:C.muted});svgIcon(tc,'more',1140,ry+17,14,C.muted);hline(tc,0,ry+47,1176,'#141414');}
  T(tc,18,420,'Showing 7 of 1,284 runs',{size:11,color:C.muted});
  var pg=card(tc,1016,414,144,28,{fill:C.sunken,border:C.hair,r:6});svgIcon(pg,'chevron-left',8,7,14,C.muted);T(pg,26,6,'1',{size:11,fw:'m',color:C.ink});T(pg,46,6,'2',{size:11,color:C.muted});T(pg,66,6,'3',{size:11,color:C.muted});T(pg,92,6,'…',{size:11,color:C.muted});T(pg,112,6,'184',{size:11,color:C.muted});svgIcon(pg,'chevron-right',124,7,14,C.ink2);
}

/* ---------------- CD-104 Command palette ---------------- */
var root=newScreen(page,'CD-104 · Command palette',0);
drawRunsUnderlay(root);
scrim(root,0.76);
var pal=card(root,340,78,760,642,{fill:C.card,border:C.strong,r:12,shadow:0.75});
svgIcon(pal,'search',20,19,18,C.ink2);
T(pal,48,16,'replay run_9f3k',{size:15,color:C.ink});
rect(pal,158,15,2,24,C.focus);
var esc=keycap(pal,706,17,'esc');
T(pal,660,20,'Clear',{size:10.5,color:C.muted,w:38,align:'RIGHT'});
hline(pal,0,56,760,C.hair);
T(pal,20,70,'All',{size:11.5,fw:'m',color:C.ink});rect(pal,20,94,22,2,C.ink);
T(pal,78,70,'Runs',{size:11.5,color:C.ink2});T(pal,112,70,'3',{size:10.5,color:C.muted});
T(pal,160,70,'Queues',{size:11.5,color:C.ink2});T(pal,210,70,'2',{size:10.5,color:C.muted});
T(pal,260,70,'Workers',{size:11.5,color:C.ink2});T(pal,318,70,'1',{size:10.5,color:C.muted});
T(pal,368,70,'Schedules',{size:11.5,color:C.ink2});T(pal,436,70,'1',{size:10.5,color:C.muted});
hline(pal,0,96,760,C.hair);
T(pal,20,104,'QUICK ACTIONS',{size:9.5,fw:'sb',color:C.muted,ls:0.9});
var q1=card(pal,8,124,744,46,{fill:'#141414',border:C.strong,r:8});
var qi=card(q1,10,9,28,28,{fill:'#222222',border:C.strong,r:6});svgIcon(qi,'refresh',7,7,14,C.ink);
T(q1,50,7,'Replay run_9f3k…c21a',{size:12.5,fw:'m',color:C.ink});
T(q1,50,25,'Retry a failed run with the same payload · payments',{size:10.5,color:C.muted});
keycap(q1,708,12,'↵');
var q2=card(pal,8,172,744,46,{fill:null,border:false,r:8});
var qi2=card(q2,10,9,28,28,{fill:'#121212',border:C.hair,r:6});svgIcon(qi2,'x-circle',7,7,14,C.ink2);
T(q2,50,7,'Cancel run_9f3k…c21a',{size:12.5,fw:'m',color:C.ink});
T(q2,50,25,'Stop a running run',{size:10.5,color:C.muted});
keycap(q2,694,12,'⌘↵');
T(pal,20,230,'RUNS',{size:9.5,fw:'sb',color:C.muted,ls:0.9});
T(pal,0,230,'3 matches',{size:10,color:C.muted,w:740,align:'RIGHT'});
var runRows=[['run_9f3k…c21a','send_invoice','Failed','failed','x','payments','31m ago'],['run_9f3k2…b8e1','send_invoice','Succeeded','success','check','payments','2h ago'],['run_7c1a…0d22','send_invoice','Running','running','loader','payments','12s ago']];
for(var i=0;i<runRows.length;i++){var ry=250+i*44;T(pal,20,ry+14,runRows[i][0],{size:10.5,mono:true,color:C.ink});T(pal,170,ry+14,runRows[i][1],{size:11.5,color:C.ink2});chip(pal,310,ry+11,runRows[i][2],C[runRows[i][3]],runRows[i][4]);T(pal,450,ry+14,runRows[i][5],{size:10.5,color:C.muted});T(pal,610,ry+14,runRows[i][6],{size:10.5,color:C.muted,w:120,align:'RIGHT'});if(i<2)hline(pal,16,ry+43,728,'#141414');}
T(pal,20,394,'QUERIES',{size:9.5,fw:'sb',color:C.muted,ls:0.9});
var qr=[['Failed in payments · last 24h','Saved query'],['My runs · last 7 days','Saved query']];
for(var q=0;q<qr.length;q++){var qy=414+q*38;svgIcon(pal,'filter',20,qy+11,14,C.muted);T(pal,46,qy+10,qr[q][0],{size:11.5,color:C.ink});T(pal,0,qy+11,qr[q][1],{size:10,color:C.muted,w:720,align:'RIGHT'});if(q===0)hline(pal,16,qy+37,728,'#141414');}
T(pal,20,502,'GO TO',{size:9.5,fw:'sb',color:C.muted,ls:0.9});
var gr=[['list','Queues → payments','6 queues'],['server','Workers → worker-w-07','Healthy']];
for(var g=0;g<gr.length;g++){var gy=522+g*38;svgIcon(pal,gr[g][0],20,gy+11,14,C.muted);T(pal,46,gy+10,gr[g][1],{size:11.5,color:C.ink});T(pal,0,gy+11,gr[g][2],{size:10,color:C.muted,w:720,align:'RIGHT'});if(g===0)hline(pal,16,gy+37,728,'#141414');}
hline(pal,0,598,760,C.hair);
var kx=16;var w1=keycap(pal,kx,610,'↑');kx+=w1+2;var w2=keycap(pal,kx,610,'↓');kx+=w2+8;T(pal,kx,614,'Navigate',{size:10.5,color:C.muted});kx+=64;var w3=keycap(pal,kx,610,'↵');kx+=w3+8;T(pal,kx,614,'Open',{size:10.5,color:C.muted});kx+=44;var w4=keycap(pal,kx,610,'⌘↵');kx+=w4+8;T(pal,kx,614,'New tab',{size:10.5,color:C.muted});kx+=58;var w5=keycap(pal,kx,610,'esc');kx+=w5+8;T(pal,kx,614,'Close',{size:10.5,color:C.muted});
T(pal,420,614,'1,284 runs · 9 schedules · 6 queues',{size:10,color:C.muted,w:324,align:'RIGHT'});

/* ---------------- CD-105 Notifications ---------------- */
var root=newScreen(page,'CD-105 · Notifications',1500);
drawRunsUnderlay(root);
scrim(root,0.55);
var np=card(root,940,56,464,684,{fill:C.card,border:C.strong,r:12,shadow:0.75});
T(np,18,16,'Notifications',{size:14,fw:'sb',color:C.ink});
chip(np,132,15,'3 unread',C.focus,'dot');
T(np,0,20,'Mark all as read',{size:11,color:C.ink2,w:430,align:'RIGHT'});
hline(np,0,56,464,C.hair);
T(np,18,68,'All',{size:11.5,fw:'m',color:C.ink});rect(np,18,90,18,2,C.ink);
T(np,66,68,'Unread',{size:11.5,color:C.ink2});T(np,114,68,'3',{size:10.5,color:C.muted});
T(np,148,68,'Runs',{size:11.5,color:C.ink2});T(np,186,68,'2',{size:10.5,color:C.muted});
T(np,220,68,'Workspace',{size:11.5,color:C.ink2});T(np,292,68,'4',{size:10.5,color:C.muted});
hline(np,0,92,464,C.hair);
var notifs=[
['x-circle',C.failed,true,'Run failed after 5 attempts','4m ago','run_66e2…1b4d · generate_report in reports failed with upstream 503.','View run · Replay'],
['credit-card',C.retry,true,'85% of monthly spend limit used','1h ago','$425 of $500 used · resets 1 Jan. Limit reached in ~3 days.','View usage · Raise limit'],
['server',C.unknown,true,'Worker worker-w-12 is stale','2h ago','A worker hasn\'t checked in for 3m. Its 2 runs will be retried automatically.','View worker'],
['webhook',C.failed,false,'Webhook billing-events was disabled','5h ago','12 consecutive deliveries failed. Events are queued for 24 hours.','View webhook · Re-enable'],
['calendar',C.retry,false,'daily-invoice-report missed a run','Yesterday','Missed the 06:00 UTC window and ran at 06:04 UTC. 1 missed run recorded.','View schedule · View missed runs'],
['users',C.success,false,'Grace Liu joined Acme Production','Yesterday','Accepted your invite as Member. 12 of 20 seats now used.','View members']
];
for(var n=0;n<notifs.length;n++){
  var it=notifs[n];var iy=92+n*92;
  var nt=card(np,16,iy+13,32,32,{fill:mix(it[1],C.card,0.12),border:mix(it[1],C.card,0.3),r:8});svgIcon(nt,it[0],8,8,16,it[1]);
  T(np,60,iy+11,it[3],{size:12,fw:'m',color:C.ink});
  T(np,0,iy+12,it[4],{size:10,color:C.muted,w:430,align:'RIGHT'});
  T(np,60,iy+29,it[5],{size:10.5,color:C.ink2,w:372,lh:15});
  T(np,60,iy+64,it[6],{size:10.5,fw:'m',color:C.ink2});
  if(it[2])circle(np,440,iy+17,6,C.focus);
  if(n<notifs.length-1)hline(np,0,iy+91,464,'#141414');
}
hline(np,0,644,464,C.hair);
svgIcon(np,'sliders',18,660,14,C.ink2);T(np,40,658,'Notification settings',{size:11,color:C.ink2});
svgIcon(np,'arrow-right',364,660,12,C.muted);T(np,382,658,'View all',{size:11,color:C.ink2});

/* ---------------- CD-106 Conflict 409 ---------------- */
var root=newScreen(page,'CD-106 · Conflict (409)',3000);
drawRunsUnderlay(root);
scrim(root,0.78);
var md=card(root,410,196,620,420,{fill:C.card,border:C.strong,r:12,shadow:0.65});
var mt=card(md,28,28,42,42,{fill:mix(C.retry,C.card,0.14),border:mix(C.retry,C.card,0.34),r:10});svgIcon(mt,'alert-triangle',10,10,22,C.retry);
T(md,84,24,'This run was already replayed',{size:17,fw:'sb',color:C.ink,ls:-0.2});
T(md,84,50,'The run changed on the server.',{size:10,color:C.muted});
svgIcon(md,'x',574,30,18,C.muted);
T(md,28,92,'run_9f3k…c21a changed while you were reviewing it. Your replay was not applied and nothing was charged.',{size:11.5,color:C.ink2,w:564,lh:17});
var cb=card(md,28,136,564,140,{fill:C.sunken,border:C.hair,r:8});
T(cb,16,12,'YOU SAW',{size:9.5,fw:'sb',color:C.muted,ls:0.8});T(cb,286,12,'NOW',{size:9.5,fw:'sb',color:C.muted,ls:0.8});
vline(cb,268,12,112,C.hair);
chip(cb,16,34,'Failed',C.failed,'x');
T(cb,16,66,'attempt 5 of 5 · ended 14:31:58 UTC',{size:10.5,color:C.ink2});
T(cb,16,84,'Replayed 0 times',{size:10.5,color:C.muted});
svgIcon(cb,'arrow-right',246,42,16,C.muted);
chip(cb,286,34,'Queued',C.cancelled,'clock');
T(cb,286,66,'Replay #1 · queued by Marcus Okafor',{size:10.5,color:C.ink2});
T(cb,286,84,'Queued 12s ago · attempt 0 of 5',{size:10.5,color:C.muted});
hline(cb,0,104,564,C.hair);
T(cb,16,115,'This run changed while you were viewing it. Reload to see the latest version.',{size:9.5,mono:true,color:C.muted});
svgIcon(md,'info',28,292,14,C.muted);
T(md,48,291,'Nothing was changed. This conflict was recorded in the audit log.',{size:10.5,color:C.muted});
hline(md,0,330,620,C.hair);
btn(md,28,352,'Copy run ID',{icon:'copy',w:120,h:38});
btn(md,356,352,'Close',{w:80,h:38});
btn(md,448,352,'View queued run',{v:'primary',w:144,h:38});

/* ---------------- CD-107 Keyboard HUD ---------------- */
var root=newScreen(page,'CD-107 · Keyboard HUD',4500);
drawRunsUnderlay(root);
scrim(root,0.8);
var md=card(root,310,92,820,716,{fill:C.card,border:C.strong,r:12,shadow:0.75});
T(md,28,22,'Keyboard shortcuts',{size:17,fw:'sb',color:C.ink,ls:-0.2});
T(md,28,48,'Press ? any time to open this cheatsheet.',{size:11,color:C.muted});
svgIcon(md,'x',774,28,18,C.muted);
hline(md,0,80,820,C.hair);
input(md,28,94,764,'Search shortcuts...',{icon:'search',h:36,size:11.5,placeholder:true,right:'esc',rightW:30});
T(md,28,150,'NAVIGATION',{size:9.5,fw:'sb',color:C.muted,ls:0.9});
var navRows=[[['⌘','K'],'Command palette'],[['G','then','R'],'Go to Runs'],[['G','then','S'],'Go to Schedules'],[['G','then','Q'],'Go to Queues'],[['G','then','W'],'Go to Workers'],[['G','then','U'],'Usage & billing'],[['G','then',','],'Settings']];
for(var i=0;i<navRows.length;i++)keyRow(md,28,170+i*30,navRows[i][0],navRows[i][1]);
T(md,28,398,'LISTS',{size:9.5,fw:'sb',color:C.muted,ls:0.9});
var listRows=[[['J','/','K'],'Move down / up'],[['X'],'Select row'],[['⌘','A'],'Select all'],[['⇧','Click'],'Select range'],[['Esc'],'Clear selection']];
for(var i=0;i<listRows.length;i++)keyRow(md,28,418+i*30,listRows[i][0],listRows[i][1]);
T(md,426,150,'ACTIONS',{size:9.5,fw:'sb',color:C.muted,ls:0.9});
var actRows=[[['R'],'Replay selected run'],[['C'],'Cancel selected run'],[['/'],'Focus search'],[['N'],'New schedule'],[['E'],'Export CSV'],[['⌘','Enter'],'Open in new tab']];
for(var i=0;i<actRows.length;i++)keyRow(md,426,170+i*30,actRows[i][0],actRows[i][1]);
T(md,426,368,'GENERAL',{size:9.5,fw:'sb',color:C.muted,ls:0.9});
var genRows=[[['?'],'Keyboard shortcuts'],[['⌘','B'],'Toggle sidebar'],[['T'],'Toggle theme'],[['Esc'],'Close dialog or panel']];
for(var i=0;i<genRows.length;i++)keyRow(md,426,388+i*30,genRows[i][0],genRows[i][1]);
T(md,426,526,'RUN DETAIL',{size:9.5,fw:'sb',color:C.muted,ls:0.9});
var runRows2=[[['L'],'Live logs'],[['P'],'Payload'],[['A'],'Files'],[['[','/',']'],'Previous / next attempt']];
for(var i=0;i<runRows2.length;i++)keyRow(md,426,546+i*30,runRows2[i][0],runRows2[i][1]);
hline(md,0,682,820,C.hair);
T(md,28,696,'Shortcuts are disabled while typing in a field. Press ? to reopen.',{size:10.5,color:C.muted});
T(md,560,696,'Customize shortcuts',{size:10.5,color:C.ink2,w:232,align:'RIGHT'});

/* ---------------- CD-108 Empty states set ---------------- */
var root=newScreen(page,'CD-108 · Empty states set',6000);
sidebar(root,null);
topbar(root,['Acme Production','Empty states']);
pageHead(root,'Empty states','Reusable empty states for first use, filters, selection, permissions, errors, and all-caught-up moments.');
var cards=[
{tag:'01 · FIRST USE',icon:'play-circle',color:C.ink2,title:'Nothing has run yet',body:'Run a task or wait for a schedule to fire. Runs will appear here with live status and timing.',btns:[['Run a task','primary',112,'play'],['View docs','secondary',92,null]]},
{tag:'02 · FILTERED EMPTY',icon:'search',color:C.ink2,chips:['Failed ×','payments ×','Last 24h ×'],title:'No runs match these filters',body:'Try removing a filter or widening the time range to the last 7 days.',btns:[['Clear all filters','secondary',152,'x']]},
{tag:'03 · NO SELECTION',icon:'box',color:C.ink2,title:'Select runs to take action',body:'Choose up to 100 runs to replay, cancel, or export. Your selection stays while you page.',btns:[['Select all 1,284','secondary',148,'check']]},
{tag:'04 · FORBIDDEN',icon:'lock',color:C.unknown,chip:'Forbidden',title:'You don\'t have access to Queues',body:'Ask an owner for access to Queues in Acme Production, or request access below.',btns:[['Request access','secondary',140,'mail']]},
{tag:'05 · ERROR',icon:'wifi-off',color:C.retry,meta:'Request timed out after 10s',title:'We couldn\'t load workers',body:'The API didn\'t respond in time. Your data is safe — check the status page or try again.',btns:[['Retry','primary',82,'refresh'],['Status page','secondary',120,'external-link']]},
{tag:'06 · ALL CAUGHT UP',icon:'bell',color:C.success,title:'You\'re all caught up',body:'New failures, spend alerts, and worker warnings will show up here.',btns:[['Notification settings','secondary',186,'sliders']]}
];
for(var i=0;i<cards.length;i++){
  var cd=cards[i];var col=i%3;var row=Math.floor(i/3);var cx=240+col*399;var cy=132+row*364;var cw=378;var ch=344;
  var f=card(root,cx,cy,cw,ch,{fill:C.card,border:C.hair,r:10});
  T(f,20,18,cd.tag,{size:9.5,fw:'sb',color:C.muted,ls:0.9});
  var tile=card(f,(cw-56)/2,58,56,56,{fill:mix(cd.color,'#0A0A0A',0.09),border:mix(cd.color,'#0A0A0A',0.24),r:14});svgIcon(tile,cd.icon,15,15,26,cd.color);
  var ty=136;var by=160;
  if(cd.chips){ty=164;by=188;var chipW=cd.chips[0].length*5.8+18;var chw=cd.chips[1].length*5.8+18;var ch3=cd.chips[2].length*5.8+18;var tot=chipW+chw+ch3+16;var sx=(cw-tot)/2;for(var c=0;c<3;c++){var ww=cd.chips[c].length*5.8+18;var cp=card(f,sx,124,ww,22,{fill:C.sunken,border:C.strong,r:11});T(cp,0,4,cd.chips[c],{size:10.5,color:C.ink2,w:ww,align:'CENTER'});sx+=ww+8;}}
  if(cd.chip){ty=160;by=184;var ccw=cd.chip.length*5.8+34;var ccp=card(f,(cw-ccw)/2,120,ccw,22,{fill:mix(C.unknown,C.card,0.13),border:mix(C.unknown,C.card,0.34),r:11});svgIcon(ccp,'lock',8,5,12,C.unknown);T(ccp,24,4,cd.chip,{size:10.5,fw:'m',color:C.unknown});}
  if(cd.meta){ty=160;by=184;T(f,0,126,cd.meta,{size:10,mono:true,color:C.muted,w:cw,align:'CENTER'});}
  T(f,20,ty,cd.title,{size:14,fw:'sb',color:C.ink,w:cw-40,align:'CENTER'});
  T(f,36,by,cd.body,{size:11.5,color:C.muted,w:cw-72,align:'CENTER',lh:17});
  var total=0;for(var b=0;b<cd.btns.length;b++)total+=cd.btns[b][2];total+=(cd.btns.length-1)*8;
  var bx=(cw-total)/2;var bw=0;
  for(var b=0;b<cd.btns.length;b++){var bt=cd.btns[b];var opt={w:bt[2],h:34};if(bt[1]==='primary')opt.v='primary';if(bt[3])opt.icon=bt[3];btn(f,bx,278,bt[0],opt);bx+=bt[2]+8;}
  T(f,0,320,'Used in: '+(['Runs · first run','Runs · filtered','Runs · bulk select','Queues · permission','Workers · request failed','Notifications · empty'][i]),{size:9.5,mono:true,color:C.muted,w:cw,align:'CENTER'});
}
return 'batch5 built';
