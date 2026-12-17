/* Page 06 — Batches: CD-048..CD-051 */
var page = figma.root.children.find(function(p){return p.name==='06 - Flow 04: Batches';});
await figma.setCurrentPageAsync(page);
await loadFonts();

/* ============================ CD-048 · Batches list ============================ */
(function(){
  var root=newScreen(page,'CD-048 · Batches list',0);
  sidebar(root,'Batches');
  topbar(root,{crumbs:[{label:'Batches',icon:'layers'}]});
  pageHeader(root,'Batches','Run one task across many inputs and track them as one batch.',[{label:'New batch',v:'primary',icon:'plus'}]);
  var kpis=[
    {v:'2',l:'Active batches',c:'1 running · 1 queued'},
    {v:'6,060',l:'Inputs in active batches',c:'4,820 running · 1,240 queued'},
    {v:'98.7%',l:'Member success rate',c:'Last 30 days'},
    {v:'28',l:'Failed items to review',c:'In January statements',vc:C.failed}
  ];
  for(var k=0;k<kpis.length;k++) kpiCard(root,236+k*298,144,282,80,kpis[k].v,kpis[k].l,kpis[k].c,{vcolor:kpis[k].vc});
  tabs(root,236,244,[{label:'All',count:6},{label:'Running',count:1},{label:'Queued',count:1},{label:'Completed',count:3},{label:'Cancelled',count:1}],'All');
  searchInput(root,236,284,260,'Search batches or tasks…');
  select(root,508,284,140,'All tasks',{h:32,size:12});
  select(root,660,284,140,'All queues',{h:32,size:12});
  rT(root,1368,292,'Updated 4s ago',{size:12,color:C.muted,lh:16});
  iconBtn(root,1380,284,'refresh',{size:32});
  var tbl=card(root,236,332,1176,444,{fill:C.card,border:C.hair,r:10,clip:true});
  tableHead(tbl,0,1176,[{label:'Batch',x:20},{label:'Task',x:330},{label:'Progress',x:540},{label:'Status',x:820},{label:'Started',x:980},{label:'Duration',x:1110,align:'right'}]);
  var rows=[
    {name:'January statements',id:'bat_7f3a…91c2',task:'send_invoice',sub:'payments · v14',pct:62,count:'2,988 of 4,820',tone:'running',status:'Running',started:'12m ago',dur:'12m 04s',bar:C.running},
    {name:'February prep — dunning emails',id:'bat_2c9e…40aa',task:'send_dunning_email',sub:'emails · v6',pct:0,count:'0 of 1,240',tone:'cancelled',status:'Queued',started:'Not started',dur:'—',bar:'#4A4A4A',statusIcon:'clock'},
    {name:'December statements',id:'bat_5d18…c7b3',task:'send_invoice',sub:'payments · v14',pct:100,count:'4,500 of 4,500',tone:'success',status:'Completed',started:'Yesterday',dur:'17m 42s',bar:C.success},
    {name:'Q4 usage reconciliation',id:'bat_9a4f…12d8',task:'aggregate_usage',sub:'reports · v3',pct:100,count:'3,200 of 3,200',tone:'success',status:'Completed',started:'Dec 14',dur:'9m 18s',bar:C.success},
    {name:'Backfill invoice PDFs',id:'bat_1b77…e9f0',task:'render_invoice_pdf',sub:'documents · v8',pct:41,count:'1,024 of 2,500',tone:'cancelled',status:'Cancelled',started:'Dec 12',dur:'6m 03s',bar:C.cancelled,statusIcon:'x-circle'},
    {name:'November statements',id:'bat_6e20…a5f1',task:'send_invoice',sub:'payments · v14',pct:100,count:'4,310 of 4,310',tone:'success',status:'Completed',started:'Dec 1',dur:'15m 21s',bar:C.success}
  ];
  for(var i=0;i<rows.length;i++){
    var r=rows[i], ry=36+i*60;
    T(tbl,20,ry+12,r.name,{size:13,fw:'sb',color:C.ink,lh:18});
    T(tbl,20,ry+32,r.id,{size:11,color:C.muted,lh:16,mono:true});
    svgIcon(tbl,'copy',20+tWidth(tbl,r.id,{size:11,mono:true})+6,ry+34,12,C.muted);
    T(tbl,330,ry+12,r.task,{size:12,color:C.ink,lh:18});
    T(tbl,330,ry+32,r.sub,{size:11,color:C.muted,lh:16});
    rect(tbl,540,ry+18,150,6,C.hair,{r:3});
    if(r.pct>0) rect(tbl,540,ry+18,Math.max(4,Math.round(150*r.pct/100)),6,r.bar,{r:3});
    rT(tbl,780,ry+10,r.pct+'%',{size:12,fw:'sb',color:r.pct===100?C.ink:C.ink2,lh:16});
    T(tbl,540,ry+32,r.count,{size:11,color:C.muted,lh:16});
    chip(tbl,820,ry+18,r.status,{tone:r.tone,icon:r.statusIcon||null,h:24});
    T(tbl,980,ry+21,r.started,{size:12,color:r.started==='Not started'?C.muted:C.ink2,lh:16});
    rT(tbl,1110,ry+21,r.dur,{size:12,color:r.dur==='—'?C.muted:C.ink2,lh:16,mono:true});
    svgIcon(tbl,'more',1140,ry+21,16,C.muted);
    hline(tbl,0,ry+59,1176,C.subtle);
  }
  hline(tbl,0,396,1176,C.hair);
  T(tbl,20,412,'Showing 1–6 of 6 batches',{size:12,color:C.muted,lh:16});
  rT(tbl,1132,412,'Rows per page: 25',{size:11,color:C.muted,lh:16});
  svgIcon(tbl,'chevron-down',1142,414,12,C.muted);
  svgIcon(root,'info',236,792,14,C.muted);
  T(root,258,791,'Batches and their runs are kept for 30 days. Export results before they expire.',{size:12,color:C.muted,lh:16});
  var lk=T(root,0,791,'Learn about batches',{size:12,fw:'m',color:C.ink2,lh:16});
  lk.x=1412-Math.ceil(lk.width)-18; svgIcon(root,'arrow-up-right',lk.x+Math.ceil(lk.width)+6,792,13,C.muted);
})();

/* ============================ CD-049 · New batch — task & inputs ============================ */
(function(){
  var root=newScreen(page,'CD-049 · New batch — task & inputs',1);
  sidebar(root,'Batches');
  topbar(root,{crumbs:[{label:'Batches',icon:'layers'},{label:'New batch'}]});
  T(root,236,72,'New batch',{size:24,fw:'sb',color:C.ink,lh:32,ls:-0.4});
  T(root,236,108,'Run one task across many inputs. Each input becomes its own run.',{size:13,color:C.muted,lh:20});
  stepper(root,148,0);
  var c=card(root,236,228,776,580,{fill:C.card,border:C.hair,r:10});
  T(c,20,18,'Task',{size:12,fw:'m',color:C.ink2,lh:16});
  select(c,20,40,728,'send_invoice',{h:36,icon:'play-circle',fw:'m'});
  T(c,20,84,'Version 14 (active) · defined in your payments project',{size:11,color:C.muted,lh:16});
  hline(c,20,104,728,C.hair);
  T(c,20,116,'Input source',{size:12,fw:'m',color:C.ink2,lh:16});
  var o1=card(c,20,138,356,64,{fill:'#0F0F0F',border:C.ink,r:8});
  svgIcon(o1,'upload',16,20,20,C.ink);
  T(o1,46,12,'Upload CSV or JSONL',{size:13,fw:'sb',color:C.ink,lh:18});
  T(o1,46,32,'Up to 10,000 rows · 10 MiB',{size:11,color:C.muted,lh:16});
  var ok=card(o1,322,23,18,18,{fill:C.ink,r:9}); svgIcon(ok,'check',3,3,12,'#0A0A0A');
  var o2=card(c,392,138,356,64,{fill:C.sunken,border:C.hair,r:8});
  svgIcon(o2,'file-text',16,20,20,C.ink2);
  T(o2,46,12,'Paste rows',{size:13,fw:'sb',color:C.ink2,lh:18});
  T(o2,46,32,'Paste JSON or CSV text · up to 1,000 rows',{size:11,color:C.muted,lh:16});
  var fr=card(c,20,212,728,56,{fill:C.sunken,border:C.hair,r:8});
  var fb=card(fr,11,11,34,34,{fill:C.card,border:C.hair,r:8}); svgIcon(fb,'file-text',9,9,16,C.ink2);
  T(fr,58,9,'invoice_inputs_jan.csv',{size:13,fw:'sb',color:C.ink,lh:18});
  T(fr,58,28,'4,820 rows · 612 KB · uploaded 2m ago',{size:11,color:C.muted,lh:16});
  chip(fr,516,16,'4,820 valid',{tone:'success',h:24});
  btn(fr,650,14,'Remove',{v:'ghost',h:28});
  T(c,20,282,'Column mapping',{size:12,fw:'sb',color:C.ink,lh:16});
  rT(c,748,283,'Auto-mapped 3 of 3 columns',{size:11,color:C.success,lh:16});
  var map=card(c,20,302,728,116,{fill:C.sunken,border:C.hair,r:8,clip:true});
  rect(map,0,0,728,28,'#070707'); hline(map,0,28,728,C.hair);
  T(map,12,7,'CSV column',{size:11,fw:'sb',color:C.muted,lh:14});
  T(map,250,7,'Task field',{size:11,fw:'sb',color:C.muted,lh:14});
  T(map,470,7,'First row value',{size:11,fw:'sb',color:C.muted,lh:14});
  var mr=[['customer_id','input.customer_id','cus_1042'],['invoice_id','input.invoice_id','inv_8821'],['amount_cents','input.amount_cents','2400']];
  for(var m=0;m<mr.length;m++){
    var my=28+m*29;
    if(m>0) hline(map,0,my,728,C.subtle);
    T(map,12,my+6,mr[m][0],{size:12,color:C.ink2,lh:16,mono:true});
    svgIcon(map,'arrow-right',214,my+7,14,C.muted);
    T(map,250,my+6,mr[m][1],{size:12,color:C.ink,lh:16,mono:true});
    T(map,470,my+6,mr[m][2],{size:12,color:C.muted,lh:16,mono:true});
  }
  T(c,20,430,'Preview first 3 rows',{size:12,fw:'sb',color:C.ink,lh:16});
  rT(c,748,431,'Showing 3 of 4,820 rows',{size:11,color:C.muted,lh:16});
  var prev=card(c,20,450,728,104,{fill:C.sunken,border:C.hair,r:8,clip:true});
  rect(prev,0,0,728,28,'#070707'); hline(prev,0,28,728,C.hair);
  var pcols=[['customer_id',12],['invoice_id',190],['amount_cents',350],['due_date',510]];
  for(var p=0;p<pcols.length;p++) T(prev,pcols[p][1],7,pcols[p][0],{size:11,fw:'m',color:C.muted,lh:14,mono:true});
  var prow=[['cus_1042','inv_8821','2400','2027-01-31'],['cus_2210','inv_8840','8900','2027-01-31'],['cus_3311','inv_8852','12500','2027-01-31']];
  for(var pr=0;pr<prow.length;pr++){
    var py=28+pr*25;
    if(pr>0) hline(prev,0,py,728,C.subtle);
    for(var pc=0;pc<pcols.length;pc++) T(prev,pcols[pc][1],py+5,prow[pr][pc],{size:11,color:C.ink2,lh:16,mono:true});
  }
  var help=card(root,1028,228,384,312,{fill:C.card,border:C.hair,r:10});
  sectionTitle(help,16,14,'How batches work');
  var tips=[['One task, many inputs','Each input row becomes its own run with its own retries and logs.'],['One atomic start','All 4,820 runs start together when you press Start.'],['Track as one','Watch progress, retry only failed items, and export results.']];
  for(var t=0;t<tips.length;t++){
    var ty=48+t*54;
    var num=card(help,16,ty+1,22,22,{fill:C.sunken,border:C.hair,r:11});
    cT(num,11,3,String(t+1),{size:11,fw:'sb',color:C.ink2,lh:16});
    T(help,50,ty,tips[t][0],{size:12,fw:'sb',color:C.ink,lh:16});
    T(help,50,ty+18,tips[t][1],{size:11,color:C.muted,lh:16,w:316});
  }
  hline(help,16,212,352,C.hair);
  T(help,16,226,'Input limits',{size:11,fw:'sb',color:C.muted,lh:16,ls:0.6,upper:true});
  var lims=[['Max inputs per batch','10,000'],['Max file size','10 MiB'],['Accepted formats','CSV · JSONL · paste']];
  for(var l=0;l<lims.length;l++){
    var ly=248+l*21;
    T(help,16,ly,lims[l][0],{size:12,color:C.muted,lh:16});
    rT(help,368,ly,lims[l][1],{size:12,fw:'m',color:C.ink2,lh:16});
  }
  var tpl=card(root,1028,556,384,252,{fill:C.card,border:C.hair,r:10});
  sectionTitle(tpl,16,14,'Start from a template');
  var tpls=[['Invoice statement run','send_invoice · 4,820 inputs'],['Dunning email sweep','send_dunning_email · 1,240 inputs']];
  for(var q=0;q<tpls.length;q++){
    var tr=card(tpl,16,48+q*66,352,56,{fill:C.sunken,border:C.hair,r:8});
    svgIcon(tr,'file-text',12,19,16,C.ink2);
    T(tr,38,9,tpls[q][0],{size:12,fw:'sb',color:C.ink,lh:16});
    T(tr,38,27,tpls[q][1],{size:11,color:C.muted,lh:16});
    svgIcon(tr,'chevron-right',322,20,16,C.muted);
  }
  T(tpl,16,192,'Templates prefill the task, queue and concurrency. You can change anything before starting.',{size:11,color:C.muted,lh:16,w:344});
  footerBar(root,828,'Step 1 of 3 · Task & inputs',[{label:'Cancel',v:'secondary'},{label:'Continue',v:'primary',iconRight:'arrow-right'}]);
})();

/* ============================ CD-050 · New batch — queue & concurrency ============================ */
(function(){
  var root=newScreen(page,'CD-050 · New batch — queue & concurrency',2);
  sidebar(root,'Batches');
  topbar(root,{crumbs:[{label:'Batches',icon:'layers'},{label:'New batch'}]});
  T(root,236,72,'New batch',{size:24,fw:'sb',color:C.ink,lh:32,ls:-0.4});
  T(root,236,108,'Choose where the runs go and how many can run at once.',{size:13,color:C.muted,lh:20});
  stepper(root,148,1);
  var c=card(root,236,228,776,580,{fill:C.card,border:C.hair,r:10});
  T(c,20,18,'Queue',{size:12,fw:'m',color:C.ink2,lh:16});
  select(c,20,40,728,'payments',{h:36,icon:'list',fw:'m'});
  circle(c,20,92,6,C.success);
  T(c,34,86,'6 workers connected · 48 slots · 14 runs waiting · fair share on',{size:12,color:C.muted,lh:18});
  hline(c,20,112,728,C.hair);
  T(c,20,124,'Concurrency',{size:13,fw:'sb',color:C.ink,lh:18});
  rT(c,748,125,'Max runs at once',{size:11,color:C.muted,lh:16});
  var st=card(c,20,148,150,36,{fill:C.inset,border:C.strong,r:8});
  svgIcon(st,'minus',10,11,14,C.muted);
  cT(st,75,10,'25',{size:13,fw:'sb',color:C.ink,lh:16});
  svgIcon(st,'plus',126,11,14,C.ink2);
  T(c,186,157,'Runs wait in the queue once 25 are running.',{size:12,color:C.muted,lh:18});
  rect(c,20,212,728,4,C.hair,{r:2});
  rect(c,20,212,182,4,C.ink,{r:2});
  circle(c,195,207,14,C.ink);
  T(c,20,224,'1',{size:11,color:C.muted,lh:16});
  cT(c,202,224,'25 runs',{size:11,fw:'m',color:C.ink2,lh:16});
  rT(c,748,224,'100',{size:11,color:C.muted,lh:16});
  hline(c,20,252,728,C.hair);
  T(c,20,264,'Rate limit',{size:13,fw:'sb',color:C.ink,lh:18});
  rT(c,748,265,'Optional',{size:11,color:C.muted,lh:16});
  var rl=field(c,20,288,200,'120',{h:36,mono:true});
  rT(rl,188,10,'runs / min',{size:11,color:C.muted,lh:16});
  T(c,236,297,'Leave empty for no limit. The queue allows up to 600 starts per minute.',{size:11,color:C.muted,lh:16});
  hline(c,20,340,728,C.hair);
  T(c,20,352,'Failure handling',{size:13,fw:'sb',color:C.ink,lh:18});
  var fo1=card(c,20,376,728,56,{fill:'#0F0F0F',border:C.strong,r:8});
  radio(fo1,16,20,true);
  T(fo1,44,9,'Continue on failure',{size:13,fw:'sb',color:C.ink,lh:18});
  T(fo1,44,28,'Failed inputs are listed at the end so you can retry only those.',{size:11,color:C.muted,lh:16});
  chip(fo1,624,16,'Recommended',{tone:'success',h:24});
  var fo2=card(c,20,438,728,56,{fill:C.sunken,border:C.hair,r:8});
  radio(fo2,16,20,false);
  T(fo2,44,9,'Stop batch on first failure',{size:13,fw:'sb',color:C.ink2,lh:18});
  T(fo2,44,28,'Queued inputs are cancelled as soon as any run fails.',{size:11,color:C.muted,lh:16});
  hline(c,20,508,728,C.hair);
  T(c,20,520,'Retries',{size:13,fw:'sb',color:C.ink,lh:18});
  select(c,20,542,340,'Workspace default (5 attempts)',{h:36});
  T(c,376,551,'Applies to each run individually. A task-level policy overrides it.',{size:11,color:C.muted,lh:16});
  var sum=card(root,1028,228,384,244,{fill:C.card,border:C.hair,r:10});
  sectionTitle(sum,16,14,'Batch so far');
  var kvs=[['Task','send_invoice',true],['Queue','payments'],['Inputs','4,820 rows'],['File','invoice_inputs_jan.csv',true],['Max runs','25 running at once'],['On failure','Continue on failure'],['Retries','5 attempts']];
  for(var i=0;i<kvs.length;i++){
    var ky=48+i*26;
    T(sum,16,ky,kvs[i][0],{size:12,color:C.muted,lh:16});
    rT(sum,368,ky,kvs[i][1],{size:12,fw:'m',color:C.ink2,lh:16,mono:kvs[i][2]});
  }
  var cap=card(root,1028,488,384,228,{fill:C.card,border:C.hair,r:10});
  sectionTitle(cap,16,14,'Capacity right now');
  chip(cap,300,12,'Active',{tone:'success',h:24});
  T(cap,16,42,'payments · 6 workers · 48 slots',{size:11,color:C.muted,lh:16});
  rect(cap,16,68,352,8,C.hair,{r:4});
  rect(cap,16,68,117,8,C.running,{r:4});
  rect(cap,133,68,183,8,C.ink,{r:4});
  var lg=[['16 in use',C.running,16],['25 for this batch',C.ink,116],['7 free','#3A3A3A',254]];
  for(var l=0;l<lg.length;l++){circle(cap,lg[l][2],90,6,lg[l][1]);T(cap,lg[l][2]+12,84,lg[l][0],{size:11,color:C.ink2,lh:16});}
  T(cap,16,116,'This batch can use up to 25 of the 32 free slots.',{size:12,color:C.ink2,lh:18});
  T(cap,16,140,'Runs beyond that wait in the queue. Fair share still applies.',{size:11,color:C.muted,lh:16,w:344});
  T(cap,16,194,'Capacity updates live as workers connect or disconnect.',{size:11,color:C.muted,lh:16});
  var note=card(root,1028,732,384,76,{fill:C.card,border:C.hair,r:10});
  svgIcon(note,'info',16,16,16,C.muted);
  T(note,40,14,'You can change concurrency after the batch starts',{size:12,fw:'sb',color:C.ink,lh:16});
  T(note,40,33,'The new limit applies to runs that have not started yet. Running runs are not interrupted.',{size:11,color:C.muted,lh:16,w:328});
  footerBar(root,828,'Step 2 of 3 · Queue & concurrency',[{label:'Back',v:'secondary'},{label:'Continue',v:'primary',iconRight:'arrow-right'}]);
})();

/* ============================ CD-051 · New batch — estimate & start ============================ */
(function(){
  var root=newScreen(page,'CD-051 · New batch — estimate & start',3);
  sidebar(root,'Batches');
  topbar(root,{crumbs:[{label:'Batches',icon:'layers'},{label:'New batch'}]});
  T(root,236,72,'New batch',{size:24,fw:'sb',color:C.ink,lh:32,ls:-0.4});
  T(root,236,108,'Review the estimate, then start all 4,820 runs together.',{size:13,color:C.muted,lh:20});
  stepper(root,148,2);
  var c=card(root,236,228,776,580,{fill:C.card,border:C.hair,r:10});
  T(c,20,18,'Batch name',{size:12,fw:'m',color:C.ink2,lh:16});
  field(c,20,40,728,'January statements',{h:36,fw:'sb'});
  T(c,20,84,'Shown in the batches list, run history and exports.',{size:11,color:C.muted,lh:16});
  hline(c,20,104,728,C.hair);
  T(c,20,116,'Review',{size:13,fw:'sb',color:C.ink,lh:18});
  rT(c,748,117,'Edit steps above to change',{size:11,color:C.muted,lh:16});
  var rev=[['Task','send_invoice · version 14'],['Inputs','4,820 rows · invoice_inputs_jan.csv (612 KB)'],['Queue & concurrency','payments · up to 25 running · 120 starts/min'],['Failure handling','Continue on failure · 5 attempts per run']];
  for(var i=0;i<rev.length;i++){
    var ry=140+i*34;
    T(c,20,ry+9,rev[i][0],{size:12,color:C.muted,lh:16});
    T(c,168,ry+9,rev[i][1],{size:12,fw:'m',color:C.ink,lh:16});
    if(i<rev.length-1) hline(c,20,ry+33,728,C.subtle);
  }
  hline(c,20,286,728,C.hair);
  T(c,20,298,'Estimate',{size:13,fw:'sb',color:C.ink,lh:18});
  rT(c,748,299,'Based on the last 30 days of send_invoice runs',{size:11,color:C.muted,lh:16});
  var tiles=[['~18 min','Estimated duration','4,820 runs at 25 running'],['1,240','Worker-minutes','median 15.4s per run'],['$18.60','Estimated cost','$0.015 per worker-minute'],['4,820','Runs created','all start together']];
  for(var t=0;t<tiles.length;t++){
    var tile=card(c,20+t*184,322,176,92,{fill:C.sunken,border:C.hair,r:8});
    T(tile,12,10,tiles[t][0],{size:22,fw:'sb',color:C.ink,lh:28,ls:-0.3});
    T(tile,12,44,tiles[t][1],{size:11,fw:'m',color:C.ink2,lh:16});
    T(tile,12,62,tiles[t][2],{size:11,color:C.muted,lh:16});
  }
  T(c,20,426,'You are only charged for runs that execute. Estimates are usually within 10% of the final cost.',{size:11,color:C.muted,lh:16});
  var sp=card(c,20,452,728,108,{fill:C.sunken,border:C.hair,r:8});
  T(sp,14,12,'Spend limit',{size:12,fw:'sb',color:C.ink,lh:16});
  rT(sp,714,12,'$240 of $500 used this month',{size:12,color:C.ink2,lh:16});
  rect(sp,14,40,700,6,C.hair,{r:3});
  rect(sp,14,40,336,6,C.ink,{r:3});
  rect(sp,504,35,1,16,C.strong);
  rect(sp,609,35,1,16,C.strong);
  T(sp,496,56,'70%',{size:11,color:C.muted,lh:16});
  T(sp,601,56,'85%',{size:11,color:C.muted,lh:16});
  T(sp,14,76,"This batch is estimated at $18.60. After it runs, you'll have $241.40 left under your monthly limit.",{size:11,color:C.muted,lh:16,w:700});
  var next=card(root,1028,228,384,292,{fill:C.card,border:C.hair,r:10});
  sectionTitle(next,16,14,'What happens next');
  var steps=[['4,820 runs are created','All 4,820 runs start together.'],['Runs start as capacity allows','Up to 25 running on payments. The rest wait in the queue.'],['Progress opens live','Processed counts, failures and throughput update as runs finish.'],['Retry or export at the end','Only failed items can be retried. Export CSV or JSONL any time.']];
  for(var s=0;s<steps.length;s++){
    var sy=48+s*60;
    if(s<steps.length-1) vline(next,27,sy+24,36,C.hair);
    var nc=card(next,16,sy,22,22,{fill:C.sunken,border:C.hair,r:11});
    cT(nc,11,3,String(s+1),{size:11,fw:'sb',color:C.ink2,lh:16});
    T(next,50,sy,steps[s][0],{size:12,fw:'sb',color:C.ink,lh:16});
    T(next,50,sy+18,steps[s][1],{size:11,color:C.muted,lh:16,w:316});
  }
  var checks=card(root,1028,536,384,272,{fill:C.card,border:C.hair,r:10});
  sectionTitle(checks,16,14,'Before you start');
  var cl=['Spend limit covers the estimate','4,820 inputs is within the 10,000 limit','payments has 6 workers and 32 free slots','Succeeded runs are kept if you cancel'];
  for(var k=0;k<cl.length;k++){
    svgIcon(checks,'check',16,48+k*28,14,C.success);
    T(checks,38,47+k*28,cl[k],{size:12,color:C.ink2,lh:18});
  }
  var ib=card(checks,16,168,352,88,{fill:C.sunken,border:C.hair,r:8});
  svgIcon(ib,'info',12,13,16,C.muted);
  T(ib,36,12,'Starting is atomic',{size:12,fw:'sb',color:C.ink,lh:16});
  T(ib,36,31,"All 4,820 runs start together. If the batch can't start, nothing is charged and you can try again.",{size:11,color:C.muted,lh:16,w:300});
  footerBar(root,828,'Step 3 of 3 · Estimate & start',[{label:'Back',v:'secondary'},{label:'Start batch · 4,820 runs',v:'primary',icon:'play'}]);
})();
return 'Batches 048-051 built: '+page.children.length;
