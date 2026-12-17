/* Page 08 — Workers: CD-063..CD-065 */
var page = figma.root.children.find(function(p){return p.name==='08 - Flow 06: Workers';});
await figma.setCurrentPageAsync(page);
await loadFonts();

/* CD-063 Workers list */
(function(){
  var root=newScreen(page,'CD-063 · Workers list',0);
  sidebar(root,'Workers');
  topbar(root,{crumbs:[{label:'Workers',icon:'server'}]});
  pageHeader(root,'Workers','Processes connected to your workspace that run tasks.',[{label:'Worker logs',icon:'terminal'},{label:'Add worker',v:'primary',icon:'plus'}]);
  var kpis=[
    {v:'12 / 14',l:'Workers online',c:'2 stale or lost'},
    {v:'37 / 48',l:'Slots in use',c:'77% of capacity'},
    {v:'1.8s',l:'Median check-in',c:'Last 24 hours'},
    {v:'2 versions',l:'Version skew',c:'11 on v1.4.2 · 3 older'}
  ];
  for(var k=0;k<kpis.length;k++) kpiCard(root,236+k*298,144,282,80,kpis[k].v,kpis[k].l,kpis[k].c);
  tabs(root,236,244,[{label:'All',count:14},{label:'Healthy',count:11},{label:'Draining',count:1},{label:'Stale',count:1},{label:'Lost',count:1}],'All');
  searchInput(root,236,284,260,'Search workers, IDs, or queues…');
  select(root,508,284,140,'All queues',{h:32,size:12});
  select(root,660,284,140,'Last 15 min',{h:32,size:12});
  rT(root,1368,292,'Auto-refresh off',{size:12,color:C.muted,lh:16});
  iconBtn(root,1380,284,'refresh',{size:32});
  var tbl=card(root,236,332,1176,500,{fill:C.card,border:C.hair,r:10,clip:true});
  tableHead(tbl,0,1176,[{label:'Worker',x:20},{label:'Type',x:250},{label:'Queues',x:360},{label:'Slots',x:740,align:'right'},{label:'Last seen',x:780},{label:'Status',x:900}]);
  var rows=[
    {name:'worker-07',region:'prod-us-east-1a',type:'general',ticon:'server',queues:'payments, emails, reports',slots:'6 / 8',pct:0.75,seen:'1s ago',status:'Healthy',tone:'success',sicon:'check-circle'},
    {name:'worker-08',region:'prod-us-east-1b',type:'general',ticon:'server',queues:'payments, webhooks',slots:'4 / 8',pct:0.5,seen:'2s ago',status:'Healthy',tone:'success',sicon:'check-circle'},
    {name:'worker-11',region:'prod-us-east-1a',type:'batch',ticon:'layers',queues:'exports, reports',slots:'8 / 8',pct:1,seen:'1s ago',status:'Draining',tone:'retry',sicon:'pause',bar:C.retry},
    {name:'worker-12',region:'prod-us-east-1c',type:'general',ticon:'server',queues:'emails, webhooks',slots:'2 / 8',pct:0.25,seen:'3s ago',status:'Healthy',tone:'success',sicon:'check-circle'},
    {name:'worker-14',region:'prod-us-east-2a',type:'general',ticon:'server',queues:'exports',slots:'1 / 8',pct:0.12,seen:'4s ago',status:'Healthy',tone:'success',sicon:'check-circle'},
    {name:'worker-15',region:'prod-us-east-1b',type:'batch',ticon:'layers',queues:'reports, exports',slots:'3 / 8',pct:0.37,seen:'1s ago',status:'Healthy',tone:'success',sicon:'check-circle'},
    {name:'worker-03',region:'prod-us-east-1a',type:'ephemeral',ticon:'zap',queues:'reports',slots:'0 / 4',pct:0,seen:'4m 12s ago',status:'Stale',tone:'cancelled',sicon:'clock'},
    {name:'worker-09',region:'prod-us-west-2b',type:'general',ticon:'server',queues:'payments',slots:'0 / 8',pct:0,seen:'6h 18m ago',status:'Lost',tone:'failed',sicon:'alert-triangle'}
  ];
  for(var i=0;i<rows.length;i++){
    var r=rows[i], ry=36+i*52;
    statusTile(tbl,20,ry+13,'cancelled',r.ticon,26,14);
    T(tbl,56,ry+8,r.name,{size:13,fw:'sb',color:C.ink,lh:18,mono:true});
    T(tbl,56,ry+27,r.region,{size:11,color:C.muted,lh:16});
    tag(tbl,250,ry+16,r.type,{icon:r.ticon});
    T(tbl,360,ry+17,r.queues,{size:12,color:C.ink2,lh:16});
    rT(tbl,740,ry+8,r.slots,{size:12,color:C.ink,lh:16,mono:true});
    rect(tbl,684,ry+29,56,4,C.hair,{r:2});
    if(r.pct>0) rect(tbl,684,ry+29,Math.max(3,Math.round(56*r.pct)),4,r.bar||C.ink,{r:2});
    T(tbl,780,ry+17,r.seen,{size:12,color:C.muted,lh:16});
    chip(tbl,900,ry+14,r.status,{tone:r.tone,icon:r.sicon,h:24});
    svgIcon(tbl,'more',1140,ry+18,16,C.muted);
    hline(tbl,0,ry+51,1176,C.subtle);
  }
  hline(tbl,0,452,1176,C.hair);
  T(tbl,20,468,'Showing 1–8 of 14 workers · 8 per page',{size:12,color:C.muted,lh:16});
  var pg=['Previous','1','2','Next'], pws=[78,28,28,54], tot=0;
  for(var p=0;p<pws.length;p++) tot+=pws[p]+(p?6:0);
  var px=1156-tot;
  for(var p2=0;p2<pg.length;p2++){
    var pw=pws[p2], active=p2===1;
    var pb=card(tbl,px,462,pw,28,{fill:active?'#1A1A1A':null,border:active?'#2C2C2C':'#1E1E1E',r:6});
    cT(pb,pw/2,6,pg[p2],{size:11,fw:active?'sb':'m',color:active?C.ink:C.muted,lh:16,mono:p2>0&&p2<3});
    px+=pw+6;
  }
  svgIcon(root,'info',236,850,14,C.muted);
  T(root,258,849,'Workers stay listed for 24 hours after they stop checking in.',{size:12,color:C.muted,lh:16});
  var lk=T(root,0,849,'Worker health docs',{size:12,fw:'m',color:C.ink2,lh:16});
  lk.x=1412-Math.ceil(lk.width)-18; svgIcon(root,'arrow-up-right',lk.x+Math.ceil(lk.width)+6,850,13,C.muted);
})();

function workerHeader(root,active){
  sidebar(root,'Workers');
  topbar(root,{crumbs:[{label:'Workers',icon:'server'},{label:'worker-07',mono:true}]});
  detailHeader(root,'worker-07',[{label:'Healthy',tone:'success'}],
    [{text:'prod-us-east-1a'},{text:'·'},{text:'w_7f3a92c1',copy:true},{text:'· v1.4.2'},{logo:'ubuntu',text:'Ubuntu 24.04'},{text:'· enrolled Jan 12, 2026'}],[]);
  iconBtn(root,1380,78,'more',{size:32});
  btnRow(root,1372,78,[{label:'Drain worker',icon:'pause'}]);
  tabs(root,236,150,['Health','Runs','Permissions','Logs'],active);
}

/* CD-064 Health */
(function(){
  var root=newScreen(page,'CD-064 · Worker detail — Health',1);
  workerHeader(root,'Health');
  var cap=card(root,236,190,776,290,{fill:C.card,border:C.hair,r:10});
  sectionTitle(cap,16,14,'Capacity · last 60 minutes');
  T(cap,16,38,'The worker checks in and reports available slots. Sampled every 60 seconds.',{size:12,color:C.muted,lh:16});
  T(cap,20,72,'8',{size:11,color:C.muted,lh:16});
  T(cap,20,128,'4',{size:11,color:C.muted,lh:16});
  T(cap,20,184,'0',{size:11,color:C.muted,lh:16});
  var vals=[4,5,4,6,5,6,5,4,6,5,8,8,6,5,6,7,6,5,4,6,7,5,6,5];
  var bc=barChartSvg(704,122,vals,8,{padL:0,padR:0,topY:2,bottom:6,gap:8,color:'#8AB4F8'});
  bc.name='Capacity chart'; cap.appendChild(bc); bc.x=48; bc.y=72;
  T(cap,48,206,'60m ago',{size:11,color:C.muted,lh:16});
  cT(cap,400,206,'30m ago',{size:11,color:C.muted,lh:16});
  rT(cap,752,206,'now',{size:11,color:C.ink2,lh:16});
  hline(cap,16,232,744,C.hair);
  T(cap,16,250,'Peak 8 / 8 · Average 5.6 / 8 · Full 8% of samples',{size:11,color:C.muted,lh:16});
  rT(cap,760,250,'8 slots · agent v1.4.2',{size:11,color:C.muted,lh:16});
  /* health */
  var hc=card(root,1028,190,384,204,{fill:C.card,border:C.hair,r:10});
  sectionTitle(hc,16,14,'Health');
  chip(hc,16,42,'Healthy',{tone:'success',h:24});
  T(hc,16,76,'Last seen 1s ago · 10:42:03 UTC',{size:11,color:C.muted,lh:16});
  var hr=[['Last seen','1s'],['Uptime','3d 4h 12m'],['Agent version','v1.4.2'],['Check-in time','12 ms'],['Region','us-east-1a'],['Enrolled','Jan 12, 2026']];
  for(var j=0;j<hr.length;j++){
    var yy=100+j*16;
    T(hc,16,yy,hr[j][0],{size:11,color:C.muted,lh:14});
    rT(hc,368,yy,hr[j][1],{size:11,fw:'m',color:C.ink2,lh:14});
  }
  /* queues */
  var qc=card(root,1028,410,384,160,{fill:C.card,border:C.hair,r:10});
  sectionTitle(qc,16,14,'Queues');
  var ml=T(qc,0,15,'Manage permissions',{size:12,fw:'m',color:C.ink2,lh:16});
  ml.x=368-Math.ceil(ml.width)-14; svgIcon(qc,'arrow-right',ml.x+Math.ceil(ml.width)+4,16,12,C.muted);
  var qr=[['payments','6 / 8'],['emails','0 / 2'],['reports','0 / 2']];
  for(var q=0;q<qr.length;q++){
    var qy=48+q*30;
    T(qc,16,qy,qr[q][0],{size:12,color:C.ink2,lh:16});
    rT(qc,368,qy,qr[q][1],{size:11,color:C.muted,lh:16,mono:true});
  }
  T(qc,16,136,'Fair share applies across 3 queues.',{size:11,color:C.muted,lh:16});
  /* runs in progress */
  var rp=card(root,1028,586,384,160,{fill:C.card,border:C.hair,r:10});
  sectionTitle(rp,16,14,'Runs in progress');
  var rc=chip(rp,0,12,'8 running',{tone:'running',h:24}); rc.x=368-rc.width;
  var rpr=[['run_9f3k…c21a','payments','12s'],['run_4d8d…d912','billing','2m'],['run_a7f2…8e11','webhooks','21m']];
  for(var r=0;r<rpr.length;r++){
    var ry=48+r*26;
    T(rp,16,ry,rpr[r][0],{size:11,color:C.ink2,lh:16,mono:true});
    T(rp,170,ry,rpr[r][1],{size:11,color:C.muted,lh:16});
    rT(rp,368,ry,rpr[r][2],{size:11,color:C.muted,lh:16});
  }
  T(rp,16,132,'+5 more runs',{size:11,color:C.muted,lh:16});
  var vr=T(rp,0,131,'View runs',{size:12,fw:'m',color:C.ink2,lh:16});
  vr.x=368-Math.ceil(vr.width)-14; svgIcon(rp,'arrow-right',vr.x+Math.ceil(vr.width)+4,132,12,C.muted);
  /* check-ins */
  var ci=card(root,236,496,776,250,{fill:C.card,border:C.hair,r:10,clip:true});
  sectionTitle(ci,16,14,'Recent check-ins');
  T(ci,16,38,'Every check-in reports capacity and confirms the worker is responding.',{size:12,color:C.muted,lh:16});
  var live=chip(ci,0,12,'Live',{tone:'running',h:24}); live.x=760-live.width;
  tableHead(ci,60,776,[{label:'Time',x:16},{label:'Check-in',x:120},{label:'Runs checked in',x:250},{label:'Queues checked',x:390},{label:'Round trip',x:760,align:'right'}]);
  var crows=[
    ['10:42:03','6 runs','payments · emails · reports','18 ms'],
    ['10:41:58','6 runs','payments · emails · reports','21 ms'],
    ['10:41:53','5 runs','payments · emails · reports','17 ms'],
    ['10:41:48','6 runs','payments · emails · reports','19 ms'],
    ['10:41:43','6 runs','payments · emails · reports','22 ms'],
    ['10:41:38','4 runs','payments · emails · reports','16 ms']
  ];
  for(var c=0;c<crows.length;c++){
    var cy=96+c*25;
    T(ci,16,cy+4,crows[c][0],{size:11,color:C.muted,lh:16,mono:true});
    svgIcon(ci,'check',120,cy+5,12,C.success);
    T(ci,136,cy+3,'Received',{size:11,color:C.success,lh:16});
    T(ci,250,cy+3,crows[c][1],{size:11,color:C.ink2,lh:16});
    T(ci,390,cy+3,crows[c][2],{size:11,color:C.muted,lh:16});
    rT(ci,760,cy+4,crows[c][3],{size:11,color:C.muted,lh:16,mono:true});
    if(c<crows.length-1) hline(ci,0,cy+24,776,C.subtle);
  }
})();

/* CD-065 Runs */
(function(){
  var root=newScreen(page,'CD-065 · Worker detail — Runs',2);
  workerHeader(root,'Runs');
  var wr=card(root,236,190,1176,500,{fill:C.card,border:C.hair,r:10,clip:true});
  sectionTitle(wr,16,14,'Runs by worker-07');
  T(wr,16,38,'Current and recent runs handled by this worker. Showing the last 24 hours.',{size:12,color:C.muted,lh:16});
  var vl=T(wr,0,15,'Open in Runs',{size:12,fw:'m',color:C.ink2,lh:16});
  vl.x=1160-Math.ceil(vl.width)-14; svgIcon(wr,'arrow-right',vl.x+Math.ceil(vl.width)+4,16,12,C.muted);
  tableHead(wr,64,1176,[{label:'Status',x:20},{label:'Run',x:150},{label:'Task',x:380},{label:'Queue',x:560},{label:'Duration',x:800,align:'right'},{label:'Started',x:960,align:'right'}]);
  var rows=[
    ['Running','running','run_9f3k…c21a','Attempt 2 of 5','send_invoice','payments','—','2m ago'],
    ['Running','running','run_4d8d…d912','Attempt 1 of 5','charge_card','billing','—','4m ago'],
    ['Succeeded','success','run_8d21…77be','Attempt 1 of 5','send_receipt','emails','3.2s','12m ago'],
    ['Failed','failed','run_66e2…1b4d','Attempt 5 of 5','generate_report','reports','18.4s','31m ago'],
    ['Succeeded','success','run_a7f2…8e11','Attempt 1 of 5','sync_payouts','payments','2.1s','1h ago'],
    ['Succeeded','success','run_7b91…e3c0','Attempt 2 of 5','send_invoice','payments','16.8s','2h ago']
  ];
  for(var i=0;i<rows.length;i++){
    var r=rows[i], ry=100+i*56;
    chip(wr,20,ry+16,r[0],{tone:r[1],h:24});
    T(wr,150,ry+10,r[2],{size:12,color:C.ink,lh:16,mono:true});
    T(wr,150,ry+28,r[3],{size:11,color:C.muted,lh:16});
    T(wr,380,ry+20,r[4],{size:12,color:C.ink2,lh:16});
    T(wr,560,ry+20,r[5],{size:12,color:C.ink2,lh:16});
    rT(wr,800,ry+20,r[6],{size:12,color:r[6]==='—'?C.muted:C.ink2,lh:16,mono:true});
    rT(wr,960,ry+20,r[7],{size:12,color:C.muted,lh:16});
    svgIcon(wr,'more',1140,ry+20,16,C.muted);
    if(i<rows.length-1) hline(wr,0,ry+55,1176,C.subtle);
  }
  hline(wr,0,436,1176,C.hair);
  T(wr,20,452,'Showing 6 of 37 runs · last 24 hours',{size:12,color:C.muted,lh:16});
  var lk=T(wr,0,452,'View all 37 runs',{size:12,fw:'m',color:C.ink2,lh:16});
  lk.x=1156-Math.ceil(lk.width)-14; svgIcon(wr,'arrow-right',lk.x+Math.ceil(lk.width)+4,453,12,C.muted);
  svgIcon(root,'info',236,710,14,C.muted);
  T(root,258,709,'Runs are kept for 30 days. Open a run to see logs, attempts, and payloads.',{size:12,color:C.muted,lh:16});
})();
return 'Workers 063-065 built: '+page.children.length;
