/* Page 06 — Batches: CD-052..CD-056 */
var page = figma.root.children.find(function(p){return p.name==='06 - Flow 04: Batches';});
await figma.setCurrentPageAsync(page);
await loadFonts();

function build052(root){
  sidebar(root,'Batches');
  topbar(root,{crumbs:[{label:'Batches',icon:'layers'},{label:'January statements'}]});
  detailHeader(root,'January statements',[{label:'Running',tone:'running'}],
    [{text:'bat_7f3a…91c2',copy:true},{text:'· send_invoice'},{text:'· payments'},{text:'· started 12m ago by ada@acme.dev'},{text:'· 4,820 inputs'}],
    [{label:'Export results',icon:'download'},{label:'Cancel batch',v:'danger',icon:'x'}]);
  tabs(root,236,150,[{label:'Overview'},{label:'Failed items',count:28},{label:'All runs',count:4820}],'Overview');
  var kpis=[
    {v:'2,988',l:'Processed',c:'62% of 4,820 runs'},
    {v:'2,960',l:'Succeeded',c:'99.1% of processed'},
    {v:'28',l:'Failed',c:'0.9% of processed',vc:C.failed},
    {v:'1,832',l:'Running & waiting',c:'12 running · 1,820 queued'}
  ];
  for(var k=0;k<kpis.length;k++) kpiCard(root,236+k*298,190,282,80,kpis[k].v,kpis[k].l,kpis[k].c,{vcolor:kpis[k].vc});
  /* progress card */
  var pc=card(root,236,286,776,318,{fill:C.card,border:C.hair,r:10});
  sectionTitle(pc,16,14,'Progress');
  var liveTxt='Live · updates every 2s';
  var ltw=tWidth(pc,liveTxt,{size:11});
  rT(pc,760,16,liveTxt,{size:11,color:C.muted,lh:16});
  circle(pc,760-ltw-12,21,6,C.running);
  var dn=donutSvg(176,68,16,[
    {pct:61.41,color:C.success},{pct:0.58,color:C.failed},{pct:0.25,color:C.running},{pct:37.76,color:'#4A4A4A'}
  ]);
  dn.name='Progress donut'; pc.appendChild(dn); dn.x=24; dn.y=50;
  cT(pc,112,104,'62%',{size:24,fw:'sb',color:C.ink,lh:32,ls:-0.4});
  cT(pc,112,138,'processed',{size:11,color:C.muted,lh:16});
  cT(pc,112,156,'2,988 of 4,820',{size:11,color:C.muted,lh:16});
  var legend=[['Succeeded','2,960','61.4%',C.success],['Failed','28','0.6%',C.failed],['Running','12','0.2%',C.running],['Queued','1,820','37.8%','#4A4A4A']];
  for(var i=0;i<legend.length;i++){
    var ly=62+i*38;
    circle(pc,228,ly+5,8,legend[i][3]);
    T(pc,246,ly,legend[i][0],{size:12,color:C.ink2,lh:18});
    rT(pc,704,ly-1,legend[i][1],{size:13,fw:'sb',color:C.ink,lh:18});
    rT(pc,752,ly+1,legend[i][2],{size:11,color:C.muted,lh:16});
    if(i<legend.length-1) hline(pc,228,ly+26,524,'#121212');
  }
  T(pc,24,250,'Runs processed 2,988 of 4,820',{size:12,color:C.muted,lh:16});
  rT(pc,752,250,'About 7 min remaining · 68 runs/min',{size:12,color:C.muted,lh:16});
  rect(pc,24,278,728,8,C.hair,{r:4});
  rect(pc,24,278,447,8,C.success,{r:4});
  rect(pc,471,278,4,8,C.failed);
  rect(pc,475,278,2,8,C.running);
  rect(pc,477,278,275,8,'#4A4A4A',{r:4});
  /* live activity */
  var la=card(root,1028,286,384,318,{fill:C.card,border:C.hair,r:10});
  sectionTitle(la,16,14,'Live activity');
  T(la,16,40,'68 runs/min',{size:22,fw:'sb',color:C.ink,lh:28,ls:-0.3});
  T(la,16,68,'throughput · last 15 min',{size:11,color:C.muted,lh:16});
  T(la,16,86,'80',{size:11,color:C.muted,lh:16});
  T(la,16,114,'40',{size:11,color:C.muted,lh:16});
  T(la,16,142,'0',{size:11,color:C.muted,lh:16});
  var vals=[24,32,28,40,46,42,54,50,60,58,68,64,72,68,80];
  var bc=barChartSvg(328,70,vals,80,{padL:0,padR:0,topY:2,bottom:10,gap:6,color:'#8AB4F8'});
  bc.name='Throughput chart'; la.appendChild(bc); bc.x=40; bc.y=82;
  T(la,40,156,'-15m',{size:11,color:C.muted,lh:16});
  cT(la,204,156,'-5m',{size:11,color:C.muted,lh:16});
  rT(la,368,156,'now',{size:11,color:C.ink2,lh:16});
  hline(la,16,176,352,C.hair);
  var acts=[
    ['run_8d21…77be succeeded','cus_1042 · inv_8821 · 14.2s · 12s ago',C.success],
    ['run_66e2…1b4d failed','cus_2210 · inv_8840 · card declined · 31s ago',C.failed],
    ['run_9f3k…c21a running','cus_3311 · inv_8852 · attempt 2 of 5 · now',C.running],
    ['run_4a02…d9e1 succeeded','cus_5104 · inv_8867 · 15.1s · 44s ago',C.success]
  ];
  for(var a=0;a<acts.length;a++){
    var ay=184+a*31;
    circle(la,16,ay+6,6,acts[a][2]);
    T(la,30,ay,acts[a][0],{size:12,fw:'m',color:C.ink,lh:16});
    T(la,30,ay+15,acts[a][1],{size:11,color:C.muted,lh:16});
  }
  /* latest runs */
  var tbl=card(root,236,620,1176,240,{fill:C.card,border:C.hair,r:10,clip:true});
  sectionTitle(tbl,16,14,'Latest runs in this batch');
  var vl=T(tbl,0,15,'View all 4,820 runs',{size:12,fw:'m',color:C.ink2,lh:16});
  vl.x=1160-Math.ceil(vl.width)-16; svgIcon(tbl,'arrow-right',vl.x+Math.ceil(vl.width)+5,16,13,C.muted);
  tableHead(tbl,40,1176,[{label:'Status',x:20},{label:'Run',x:160},{label:'Input',x:460},{label:'Duration',x:800,align:'right'},{label:'Worker',x:880}]);
  var runs=[
    ['Succeeded','success','run_8d21…77be','12s ago','cus_1042 · inv_8821','200 OK',C.muted,'14.2s','w-07'],
    ['Failed','failed','run_66e2…1b4d','31s ago','cus_2210 · inv_8840','Card declined',C.failed,'18.4s','w-03'],
    ['Running','running','run_9f3k…c21a','now','cus_3311 · inv_8852','Attempt 2 of 5',C.muted,'—','w-07'],
    ['Succeeded','success','run_4a02…d9e1','44s ago','cus_5104 · inv_8867','200 OK',C.muted,'15.1s','w-12'],
    ['Succeeded','success','run_7b91…e3c0','1m ago','cus_6233 · inv_8870','200 OK',C.muted,'16.8s','w-05']
  ];
  for(var r=0;r<runs.length;r++){
    var rr=runs[r], ry=76+r*32;
    chip(tbl,20,ry+4,rr[0],{tone:rr[1],h:24});
    T(tbl,160,ry+1,rr[2],{size:12,color:C.ink,lh:15,mono:true});
    T(tbl,160,ry+16,rr[3],{size:11,color:C.muted,lh:14});
    T(tbl,460,ry+1,rr[4],{size:12,color:C.ink2,lh:15});
    T(tbl,460,ry+16,rr[5],{size:11,color:rr[6],lh:14});
    rT(tbl,800,ry+8,rr[7],{size:12,color:rr[7]==='—'?C.muted:C.ink2,lh:16,mono:true});
    T(tbl,880,ry+8,rr[8],{size:12,color:C.muted,lh:16,mono:true});
    svgIcon(tbl,'more',1136,ry+8,16,C.muted);
    if(r<runs.length-1) hline(tbl,0,ry+31,1176,C.subtle);
  }
}

function build054(root){
  sidebar(root,'Batches');
  topbar(root,{crumbs:[{label:'Batches',icon:'layers'},{label:'January statements'}]});
  detailHeader(root,'January statements',[{label:'Completed with failures',tone:'retry',icon:'alert-triangle'}],
    [{text:'bat_7f3a…91c2',copy:true},{text:'· send_invoice'},{text:'· payments'},{text:'· completed in 17m 42s · started by ada@acme.dev'}],
    [{label:'Export results',icon:'download'},{label:'Retry 28 failed',v:'primary',icon:'rotate-ccw'}]);
  tabs(root,236,150,[{label:'Overview'},{label:'Failed items',count:28},{label:'All runs',count:4820}],'Overview');
  var bn=card(root,236,190,1176,72,{fill:'#251F12',border:'#4D3E1D',r:10});
  var bni=card(bn,20,18,36,36,{fill:'#251F12',border:'#4D3E1D',r:18});
  svgIcon(bni,'alert-triangle',9,9,18,C.retry);
  T(bn,70,15,'Batch finished with 28 failed runs',{size:13,fw:'sb',color:C.ink,lh:18});
  T(bn,70,36,'4,792 of 4,820 runs succeeded. Succeeded runs are kept. Retrying failed items only creates runs for those 28 inputs.',{size:12,color:C.ink2,lh:18});
  btnRow(bn,1160,20,[{label:'View failed items',v:'secondary'}]);
  var kpis=[
    {v:'17m 42s',l:'Total duration',c:'4,820 runs'},
    {v:'4,792',l:'Succeeded',c:'99.4% of inputs'},
    {v:'28',l:'Failed',c:'0.6% of inputs',vc:C.failed},
    {v:'$18.42',l:'Final cost',c:'1,228 worker-minutes'}
  ];
  for(var k=0;k<kpis.length;k++) kpiCard(root,236+k*298,278,282,80,kpis[k].v,kpis[k].l,kpis[k].c,{vcolor:kpis[k].vc});
  /* failed preview */
  var fc=card(root,236,374,776,300,{fill:C.card,border:C.hair,r:10});
  sectionTitle(fc,16,14,'Failed items (28)');
  var vl=T(fc,0,15,'View all 28',{size:12,fw:'m',color:C.ink2,lh:16});
  vl.x=760-Math.ceil(vl.width)-16; svgIcon(fc,'arrow-right',vl.x+Math.ceil(vl.width)+5,16,13,C.muted);
  tableHead(fc,42,776,[{label:'Status',x:16},{label:'Run',x:130},{label:'Input',x:300},{label:'Error',x:480}]);
  var fr=[
    ['run_66e2…1b4d','cus_2210 · inv_8840','Card declined'],
    ['run_71a0…9c33','cus_4108 · inv_8891','Customer not found'],
    ['run_5b19…e7d2','cus_5502 · inv_8903','Invalid amount']
  ];
  for(var f=0;f<fr.length;f++){
    var fy=78+f*48;
    chip(fc,16,fy+12,'Failed',{tone:'failed',h:24});
    T(fc,130,fy+15,fr[f][0],{size:12,color:C.ink,lh:16,mono:true});
    T(fc,300,fy+15,fr[f][1],{size:12,color:C.ink2,lh:16,mono:true});
    T(fc,480,fy+15,fr[f][2],{size:12,fw:'m',color:C.ink2,lh:16});
    svgIcon(fc,'more',744,fy+16,16,C.muted);
    hline(fc,0,fy+47,776,C.subtle);
  }
  hline(fc,0,230,776,C.hair);
  T(fc,16,246,'Failed runs keep their logs and input for 30 days. Retry only the items you need.',{size:11,color:C.muted,lh:16});
  /* cost card */
  var cc=card(root,1028,374,384,300,{fill:C.card,border:C.hair,r:10});
  sectionTitle(cc,16,14,'Cost & usage');
  var cr=[['Worker-minutes','1,228'],['Rate','$0.015 / min'],['Estimate','$18.60'],['Final cost','$18.42']];
  for(var c=0;c<cr.length;c++){
    var cy=50+c*26, bold=c===3;
    T(cc,16,cy,cr[c][0],{size:12,color:bold?C.ink:C.muted,lh:16});
    rT(cc,368,cy-(bold?1:0),cr[c][1],{size:bold?14:12,fw:bold?'sb':'m',color:C.ink,lh:bold?20:16});
  }
  svgIcon(cc,'check-circle',16,165,14,C.success);
  T(cc,36,164,'You came in $0.18 under the estimate.',{size:11,color:C.success,lh:16});
  hline(cc,16,190,352,C.hair);
  T(cc,16,204,'Spend limit',{size:12,fw:'m',color:C.ink2,lh:16});
  rT(cc,368,205,'$258.42 of $500 used this month',{size:11,color:C.muted,lh:16});
  rect(cc,16,232,352,6,C.hair,{r:3});
  rect(cc,16,232,182,6,C.ink,{r:3});
  T(cc,16,248,'This batch used 3.7% of your monthly limit.',{size:11,color:C.muted,lh:16});
  /* progress line */
  var pc=card(root,236,690,1176,140,{fill:C.card,border:C.hair,r:10});
  sectionTitle(pc,16,14,'Runs processed');
  rT(pc,1160,15,'4,820 of 4,820 · 100%',{size:12,fw:'m',color:C.ink2,lh:16});
  rect(pc,16,52,1144,8,C.success,{r:4});
  rect(pc,16+1137,52,7,8,C.failed,{r:2});
  circle(pc,16,79,8,C.success); T(pc,30,74,'4,792 succeeded',{size:12,color:C.ink2,lh:18});
  circle(pc,168,79,8,C.failed); T(pc,182,74,'28 failed',{size:12,color:C.ink2,lh:18});
  rT(pc,1160,74,'Completed 11:00:15 UTC',{size:11,color:C.muted,lh:16});
  T(pc,16,104,'Succeeded runs are kept. Retry failed items above to create new runs for those 28 inputs only.',{size:11,color:C.muted,lh:16});
  svgIcon(root,'info',236,846,14,C.muted);
  T(root,258,845,'Batches and their runs are kept for 30 days. Export results before they expire.',{size:12,color:C.muted,lh:16});
  var lk=T(root,0,845,'Learn about batches',{size:12,fw:'m',color:C.ink2,lh:16});
  lk.x=1412-Math.ceil(lk.width)-18; svgIcon(root,'arrow-up-right',lk.x+Math.ceil(lk.width)+6,846,13,C.muted);
}

/* CD-052 */
(function(){var root=newScreen(page,'CD-052 · Batch progress (running)',4); build052(root);})();

/* CD-053 */
(function(){
  var root=newScreen(page,'CD-053 · Batch progress — failed items',5);
  sidebar(root,'Batches');
  topbar(root,{crumbs:[{label:'Batches',icon:'layers'},{label:'January statements'}]});
  detailHeader(root,'January statements',[{label:'Running',tone:'running'},{label:'28 failed',tone:'failed',icon:'alert-triangle'}],
    [{text:'bat_7f3a…91c2',copy:true},{text:'· send_invoice'},{text:'· payments'},{text:'· started 12m ago by ada@acme.dev'},{text:'· 4,820 inputs'}],
    [{label:'Export failed items',icon:'download'},{label:'Retry 28 failed',v:'primary',icon:'rotate-ccw'}]);
  tabs(root,236,150,[{label:'Overview'},{label:'Failed items',count:28},{label:'All runs',count:4820}],'Failed items');
  var classes=[['Card declined','12','43%'],['Customer not found','8','29%'],['Invalid amount','6','21%'],['Upstream timeout','2','7%']];
  for(var k=0;k<classes.length;k++){
    var kc=card(root,236+k*298,190,282,76,{fill:C.card,border:C.hair,r:10});
    T(kc,14,12,classes[k][0],{size:11,fw:'m',color:C.muted,lh:14});
    T(kc,14,28,classes[k][1],{size:22,fw:'sb',color:C.failed,lh:28,ls:-0.3});
    rT(kc,268,48,classes[k][2]+' of failures',{size:11,color:C.muted,lh:16});
  }
  searchInput(root,236,282,260,'Search run, customer, or invoice…');
  select(root,508,282,170,'All error classes',{h:32,size:12});
  select(root,690,282,130,'Last hour',{h:32,size:12});
  rT(root,1412,290,'28 failed runs · sorted by most recent',{size:12,color:C.muted,lh:16});
  var tbl=card(root,236,330,1176,484,{fill:C.card,border:C.hair,r:10,clip:true});
  tableHead(tbl,0,1176,[{label:'Status',x:52},{label:'Run',x:176},{label:'Input',x:330},{label:'Error',x:490},{label:'Attempts',x:850,align:'right'},{label:'Failed at',x:1000,align:'right'}]);
  checkbox(tbl,16,10,false);
  var rows=[
    ['run_66e2…1b4d','cus_2210 · inv_8840','Card declined','The card was declined.','5/5','31s ago'],
    ['run_71a0…9c33','cus_4108 · inv_8891','Customer not found','No customer matches this ID.','5/5','2m ago'],
    ['run_5b19…e7d2','cus_5502 · inv_8903','Invalid amount','Amount must be positive.','1/1','3m ago'],
    ['run_2c8f…44ab','cus_6233 · inv_8920','Upstream timeout','Billing API timed out after 30s.','5/5','4m ago'],
    ['run_9d40…17fe','cus_7741 · inv_8934','Card declined','The card was declined.','5/5','5m ago'],
    ['run_3e77…a0c1','cus_8012 · inv_8955','Invalid amount','Amount must be positive.','1/1','6m ago'],
    ['run_8a12…6f90','cus_9120 · inv_8968','Upstream timeout','Billing API timed out after 30s.','5/5','7m ago'],
    ['run_c4d9…2b18','cus_9987 · inv_8971','Customer not found','No customer matches this ID.','5/5','8m ago']
  ];
  for(var i=0;i<rows.length;i++){
    var r=rows[i], ry=36+i*48;
    checkbox(tbl,16,ry+16,false);
    chip(tbl,52,ry+12,'Failed',{tone:'failed',h:24});
    T(tbl,176,ry+15,r[0],{size:12,color:C.ink,lh:16,mono:true});
    T(tbl,330,ry+15,r[1],{size:12,color:C.ink2,lh:16,mono:true});
    T(tbl,490,ry+7,r[2],{size:12,fw:'sb',color:C.ink,lh:16});
    T(tbl,490,ry+24,r[3],{size:11,color:C.muted,lh:16});
    rT(tbl,850,ry+15,r[4],{size:12,color:C.ink2,lh:16,mono:true});
    rT(tbl,1000,ry+15,r[5],{size:12,color:C.muted,lh:16});
    svgIcon(tbl,'more',1136,ry+16,16,C.muted);
    hline(tbl,0,ry+47,1176,C.subtle);
  }
  hline(tbl,0,420,1176,C.hair);
  T(tbl,20,432,'Showing 1–8 of 28 failed runs',{size:12,color:C.muted,lh:16});
  T(tbl,20,452,'Retrying creates new runs for these 28 inputs only. 4,792 succeeded runs stay untouched.',{size:11,color:C.muted,lh:16});
  var pages=['Previous','1','2','3','4','Next'];
  var widths=[78,28,28,28,28,54];
  var total=0; for(var p=0;p<widths.length;p++) total+=widths[p]+(p?6:0);
  var px=1156-total;
  for(var p2=0;p2<pages.length;p2++){
    var pw=widths[p2], active=p2===1;
    var pb=card(tbl,px,440,pw,28,{fill:active?'#1A1A1A':null,border:active?'#2C2C2C':'#1E1E1E',r:6});
    cT(pb,pw/2,6,pages[p2],{size:11,fw:active?'sb':'m',color:active?C.ink:C.muted,lh:16,mono:p2>0&&p2<5});
    px+=pw+6;
  }
})();

/* CD-054 */
(function(){var root=newScreen(page,'CD-054 · Batch complete summary',6); build054(root);})();

/* CD-055 */
(function(){
  var root=newScreen(page,'CD-055 · Cancel batch confirm',7);
  build052(root);
  modalScrim(root);
  var m=card(root,566,210,520,456,{fill:C.card,border:C.strong,r:14,shadow:0.6,name:'Modal'});
  iconBtn(m,472,22,'x',{size:28});
  T(m,28,24,'Cancel January statements?',{size:18,fw:'sb',color:C.ink,lh:24,ls:-0.2});
  T(m,28,52,'4,820 inputs · started 12m ago',{size:12,color:C.muted,lh:16});
  T(m,28,80,'1,832 runs have not finished yet. Succeeded runs are kept. Running runs stop within a few seconds and queued runs are cancelled.',{size:13,color:C.ink2,lh:20,w:464});
  var box=card(m,28,136,464,132,{fill:C.sunken,border:C.hair,r:8});
  var imp=[['2,960','succeeded','Kept as-is',C.success],['12','running','Stopped within a few seconds',C.running],['1,820','queued','Cancelled · never started',C.cancelled],['28','failed','Kept for retry',C.failed]];
  for(var i=0;i<imp.length;i++){
    var iy=12+i*28;
    circle(box,14,iy+5,7,imp[i][3]);
    T(box,30,iy,imp[i][0],{size:12,fw:'sb',color:C.ink,lh:16});
    T(box,84,iy,imp[i][1],{size:12,color:C.ink2,lh:16});
    rT(box,450,iy,imp[i][2],{size:11,color:C.muted,lh:16});
    if(i<imp.length-1) hline(box,14,iy+21,436,C.subtle);
  }
  T(m,28,284,'Type the batch name to confirm',{size:12,fw:'sb',color:C.ink,lh:16});
  field(m,28,306,464,'January statements',{h:38,placeholder:true});
  T(m,28,352,"Type January statements exactly to enable cancel. This can't be undone.",{size:11,color:C.muted,lh:16});
  hline(m,28,378,464,C.hair);
  btn(m,28,394,'Keep running',{v:'secondary',h:36});
  var bw=btnW(m,'Cancel 1,832 runs',{v:'dangerSolid',h:36});
  btn(m,492-bw,394,'Cancel 1,832 runs',{v:'dangerSolid',h:36,w:bw});
})();

/* CD-056 */
(function(){
  var root=newScreen(page,'CD-056 · Export batch results',8);
  build054(root);
  modalScrim(root);
  var m=card(root,560,152,540,594,{fill:C.card,border:C.strong,r:14,shadow:0.6,name:'Modal'});
  iconBtn(m,492,22,'x',{size:28});
  T(m,28,24,'Export results',{size:18,fw:'sb',color:C.ink,lh:24,ls:-0.2});
  T(m,28,52,'January statements · 4,820 runs',{size:12,color:C.muted,lh:16});
  T(m,28,86,'Format',{size:12,fw:'sb',color:C.ink,lh:16});
  var f1=card(m,28,106,236,72,{fill:'#0F0F0F',border:C.ink,r:8});
  svgIcon(f1,'file-text',14,16,18,C.ink);
  T(f1,40,10,'CSV',{size:13,fw:'sb',color:C.ink,lh:18});
  T(f1,40,30,'One row per run · about 2.1 MB',{size:11,color:C.muted,lh:16});
  var sel=card(f1,202,26,18,18,{fill:C.ink,r:9}); svgIcon(sel,'check',3,3,12,'#0A0A0A');
  var f2=card(m,276,106,236,72,{fill:C.sunken,border:C.hair,r:8});
  svgIcon(f2,'file-text',14,16,18,C.ink2);
  T(f2,40,10,'JSONL',{size:13,fw:'sb',color:C.ink2,lh:18});
  T(f2,40,30,'One object per line · about 3.4 MB',{size:11,color:C.muted,lh:16});
  T(m,28,196,'Include',{size:12,fw:'sb',color:C.ink,lh:16});
  var inc=[['All runs (4,820)',true],['Failed runs only (28)',false],['Succeeded runs only (4,792)',false]];
  for(var i=0;i<inc.length;i++){
    var iy=218+i*28;
    radio(m,28,iy,inc[i][1]);
    T(m,52,iy-1,inc[i][0],{size:12,fw:inc[i][1]?'m':'r',color:inc[i][1]?C.ink:C.ink2,lh:18});
  }
  hline(m,28,302,484,C.hair);
  T(m,28,316,'Options',{size:12,fw:'sb',color:C.ink,lh:16});
  var opts=[['Include input data',true],['Include error messages',true],['Include run logs (can be large)',false],['Email a copy to ada@acme.dev',false]];
  for(var o=0;o<opts.length;o++){
    var oy=338+o*28;
    checkbox(m,28,oy,opts[o][1]);
    T(m,52,oy-1,opts[o][0],{size:12,color:C.ink2,lh:18});
  }
  var ib=card(m,28,456,484,48,{fill:C.sunken,border:C.hair,r:8});
  svgIcon(ib,'info',12,16,16,C.muted);
  T(ib,36,15,"Exports are kept for 7 days and respect your workspace's data retention policy.",{size:11,color:C.muted,lh:16});
  hline(m,28,520,484,C.hair);
  btn(m,28,534,'Cancel',{v:'secondary',h:36});
  var bw=btnW(m,'Export CSV',{v:'primary',h:36,icon:'download'});
  btn(m,512-bw,534,'Export CSV',{v:'primary',h:36,icon:'download',w:bw});
})();
return 'Batches 052-056 built: '+page.children.length;
