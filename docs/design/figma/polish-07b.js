/* Page 07 — Queues: CD-060..CD-062 */
var page = figma.root.children.find(function(p){return p.name==='07 - Flow 05: Queues';});
await figma.setCurrentPageAsync(page);
await loadFonts();

/* CD-060 Queue settings */
(function(){
  var root=newScreen(page,'CD-060 · Queue detail — Settings',3);
  sidebar(root,'Queues');
  topbar(root,{crumbs:[{label:'Queues',icon:'list'},{label:'payments'}]});
  detailHeader(root,'payments',[{label:'Active',tone:'success'},{label:'Fair share on',tone:'info',icon:'scale'}],
    [{text:'q_payments',copy:true},{text:'· 6 workers connected · 48 slots'},{text:'· created Oct 2, 2026'},{text:'· updated 2d ago'}],
    [{label:'Pause queue',icon:'pause'}]);
  tabs(root,236,150,['Overview','Fair share','Settings'],'Settings');
  var c=card(root,236,190,776,600,{fill:C.card,border:C.hair,r:10});
  sectionTitle(c,20,18,'General');
  T(c,20,50,'Queue name',{size:12,fw:'m',color:C.ink2,lh:16});
  field(c,20,70,356,'payments',{h:36,fw:'sb'});
  T(c,20,114,'Shown in run details and the API.',{size:11,color:C.muted,lh:16});
  T(c,396,50,'Queue ID',{size:12,fw:'m',color:C.ink2,lh:16});
  field(c,396,70,360,'q_payments',{h:36,mono:true,color:C.ink2,copy:true,fill:C.sunken,border:C.hair});
  T(c,396,114,'Copy this ID for the API or support.',{size:11,color:C.muted,lh:16});
  T(c,20,142,'Description',{size:12,fw:'m',color:C.ink2,lh:16});
  field(c,20,162,736,'Billing, invoicing and receipt runs',{h:36});
  hline(c,20,218,736,C.hair);
  sectionTitle(c,20,232,'Concurrency & rate');
  T(c,20,262,'Max runs at once',{size:12,fw:'m',color:C.ink2,lh:16});
  field(c,20,282,356,'48',{h:36,mono:true,right:'runs'});
  T(c,20,326,'Across all customers. 6 workers currently provide 48 slots.',{size:11,color:C.muted,lh:16});
  T(c,396,262,'Max starts per minute',{size:12,fw:'m',color:C.ink2,lh:16});
  field(c,396,282,360,'600',{h:36,mono:true,right:'runs / min'});
  T(c,396,326,'Applies to the queue as a whole.',{size:11,color:C.muted,lh:16});
  hline(c,20,352,736,C.hair);
  sectionTitle(c,20,366,'Retries');
  T(c,20,396,'Default max attempts',{size:12,fw:'m',color:C.ink2,lh:16});
  select(c,20,416,356,'5 attempts',{h:36});
  T(c,20,460,'Applies to each run unless the task overrides it.',{size:11,color:C.muted,lh:16});
  T(c,396,396,'Retry delay',{size:12,fw:'m',color:C.ink2,lh:16});
  segmented(c,396,416,240,36,['Exponential','Linear','Fixed'],0);
  T(c,396,460,'Starts at 30s and doubles after each attempt.',{size:11,color:C.muted,lh:16});
  hline(c,20,488,736,C.hair);
  sectionTitle(c,20,502,'Fair share');
  toggle(c,20,532,true);
  T(c,64,530,'Share this queue fairly across customers',{size:12,fw:'m',color:C.ink,lh:16});
  T(c,64,548,'Turns are weighted per customer. When one falls behind, its next runs go first.',{size:11,color:C.muted,lh:16});
  var lk=T(c,0,534,'Configure fair share',{size:12,fw:'m',color:C.ink2,lh:16});
  lk.x=756-Math.ceil(lk.width)-16; svgIcon(c,'arrow-right',lk.x+Math.ceil(lk.width)+5,536,13,C.muted);
  /* summary */
  var sum=card(root,1028,190,384,256,{fill:C.card,border:C.hair,r:10});
  sectionTitle(sum,16,14,'Queue summary');
  var kvs=[['Status','Active'],['Workers','6 connected'],['Slots','38 of 48 used'],['Fair share','On · 3 customers'],['Rate limit','600 starts/min'],['Default retries','5 attempts'],['Last saved','Dec 14 · 09:12 UTC']];
  for(var i=0;i<kvs.length;i++){
    var ky=48+i*28;
    T(sum,16,ky,kvs[i][0],{size:12,color:C.muted,lh:16});
    rT(sum,368,ky,kvs[i][1],{size:12,fw:'m',color:C.ink2,lh:16});
  }
  var chg=card(root,1028,462,384,192,{fill:C.card,border:C.hair,r:10});
  sectionTitle(chg,16,14,'Recent changes');
  var changes=[
    ['Rate limit changed 480 → 600','ada@acme.dev · 2d ago'],
    ['Fair share enabled','ada@acme.dev · Dec 2, 2026'],
    ['Retries changed 3 → 5','marcus@acme.dev · Nov 18, 2026']
  ];
  for(var j=0;j<changes.length;j++){
    var cy=48+j*48;
    circle(chg,16,cy+5,6,C.running);
    T(chg,30,cy,changes[j][0],{size:12,fw:'m',color:C.ink,lh:16});
    T(chg,30,cy+17,changes[j][1],{size:11,color:C.muted,lh:16});
  }
  var warn=card(root,1028,670,384,120,{fill:C.card,border:C.hair,r:10});
  var wic=card(warn,16,16,32,32,{fill:'#251F12',border:'#4D3E1D',r:16});
  svgIcon(wic,'pause',8,8,16,C.retry);
  T(warn,58,16,'Pausing stops new runs from starting',{size:12,fw:'sb',color:C.ink,lh:16});
  T(warn,58,34,'Running runs keep going. Waiting runs stay queued until you resume.',{size:11,color:C.muted,lh:16,w:310});
  btn(warn,16,80,'Pause queue',{v:'secondary',h:28,icon:'pause'});
  footerBar(root,828,'Last saved Dec 14, 2026 at 09:12 UTC by ada@acme.dev',[{label:'Discard',v:'secondary'},{label:'Save changes',v:'primary'}]);
})();

/* CD-061 Pause queue confirm */
(function(){
  var src=page.children.find(function(c){return c.name.indexOf('CD-058')===0;});
  var old=page.children.find(function(c){return c.name.indexOf('CD-061')===0;});
  if(old) old.remove();
  var root=src.clone(); root.name='CD-061 · Pause queue confirm'; root.x=4*1500; root.y=0; page.appendChild(root);
  modalScrim(root);
  var m=card(root,566,200,520,466,{fill:C.card,border:C.strong,r:14,shadow:0.6,name:'Modal'});
  iconBtn(m,472,22,'x',{size:28});
  T(m,28,24,'Pause payments queue?',{size:18,fw:'sb',color:C.ink,lh:24,ls:-0.2});
  T(m,28,52,'14 runs waiting · 8 running',{size:12,color:C.muted,lh:16});
  T(m,28,80,'New runs stay queued until you resume. Running runs finish normally.',{size:13,color:C.ink2,lh:20,w:464});
  var box=card(m,28,132,464,112,{fill:C.sunken,border:C.hair,r:8});
  var imp=[['14 runs waiting','Stay queued',C.cancelled],['8 runs running','Finish normally',C.running],['6 workers','Stay connected',C.success]];
  for(var i=0;i<imp.length;i++){
    var iy=12+i*28;
    circle(box,14,iy+5,7,imp[i][2]);
    T(box,30,iy,imp[i][0],{size:12,fw:'m',color:C.ink,lh:16});
    rT(box,450,iy,imp[i][1],{size:11,color:C.muted,lh:16});
    if(i<imp.length-1) hline(box,14,iy+21,436,C.subtle);
  }
  T(m,28,260,'Reason (optional)',{size:12,fw:'sb',color:C.ink,lh:16});
  field(m,28,282,464,'Billing provider maintenance window',{h:38,placeholder:true});
  T(m,28,326,'Shown in the audit log and the queue header.',{size:11,color:C.muted,lh:16});
  checkbox(m,28,358,false);
  T(m,50,357,'Resume automatically after 1 hour',{size:12,color:C.ink2,lh:18});
  hline(m,28,390,464,C.hair);
  btn(m,28,406,'Keep queue running',{v:'secondary',h:36});
  var bw=btnW(m,'Pause queue',{v:'primary',h:36});
  btn(m,492-bw,406,'Pause queue',{v:'primary',h:36,w:bw});
})();

/* CD-062 No workers */
(function(){
  var root=newScreen(page,'CD-062 · Queue — no workers state',5);
  sidebar(root,'Queues');
  topbar(root,{crumbs:[{label:'Queues',icon:'list'},{label:'documents'}]});
  detailHeader(root,'documents',[{label:'No workers',tone:'failed',icon:'alert-triangle'},{label:'Fair share on',tone:'info',icon:'scale'}],
    [{text:'q_documents',copy:true},{text:'· 0 workers connected · 12 slots'},{text:'· created Nov 4, 2026'},{text:'· last worker seen 3d ago'}],
    [{label:'Edit settings',icon:'edit'},{label:'Add worker',v:'primary',icon:'plus'}]);
  tabs(root,236,150,['Overview','Fair share','Settings'],'Overview');
  var bn=card(root,236,190,1176,88,{fill:'#271616',border:'#512929',r:10});
  var bic=card(bn,20,24,40,40,{fill:'#271616',border:'#512929',r:20});
  svgIcon(bic,'alert-triangle',10,10,20,C.failed);
  T(bn,74,18,'No workers are connected to documents',{size:15,fw:'sb',color:C.ink,lh:22});
  T(bn,74,44,"2 runs are waiting and will not start until a worker connects to this queue. Runs stay queued.",{size:12,color:C.ink2,lh:18});
  btnRow(bn,1160,28,[{label:'View setup guide',v:'secondary'}]);
  var kpis=[['2','Waiting','Oldest waiting 4m 10s',null],['0','Running now','No workers connected',null],['4m 10s','Oldest waiting','Starts when a worker connects',C.retry]];
  for(var k=0;k<kpis.length;k++) kpiCard(root,236+k*396,294,384,80,kpis[k][0],kpis[k][1],kpis[k][2],{vcolor:kpis[k][3]});
  /* connect worker */
  var conn=card(root,236,390,776,280,{fill:C.card,border:C.hair,r:10});
  sectionTitle(conn,16,14,'Connect a worker to documents');
  T(conn,16,38,'Choose how this queue takes runs.',{size:12,color:C.muted,lh:16});
  var o1=card(conn,16,62,360,192,{fill:'#0F0F0F',border:C.strong,r:8});
  T(o1,14,12,'Run a long-lived worker',{size:13,fw:'sb',color:C.ink,lh:18});
  var rec=chip(o1,0,10,'Recommended',{tone:'success',h:24}); rec.x=346-rec.width;
  T(o1,14,34,'Best for steady traffic. Keeps 12 slots available for documents.',{size:12,color:C.muted,lh:16,w:332});
  var cmd1=card(o1,14,74,332,58,{fill:'#050505',border:C.hair,r:8});
  T(cmd1,10,10,'curl -fsSL https://get.cadelora.dev/worker',{size:11,color:C.ink2,lh:18,mono:true});
  T(cmd1,10,30,'cadelora worker --queue documents',{size:11,color:C.ink2,lh:18,mono:true});
  svgIcon(cmd1,'copy',306,10,14,C.muted);
  T(o1,14,148,'Takes about 2 minutes. Requires a workspace token.',{size:11,color:C.muted,lh:16,w:332});
  var o2=card(conn,400,62,360,192,{fill:C.sunken,border:C.hair,r:8});
  T(o2,14,12,'Start an ephemeral executor',{size:13,fw:'sb',color:C.ink2,lh:18});
  T(o2,14,34,'Best for short bursts. Starts, takes up to 4 runs, then exits.',{size:12,color:C.muted,lh:16,w:332});
  var cmd2=card(o2,14,74,332,44,{fill:'#050505',border:C.hair,r:8});
  T(cmd2,10,13,'cadelora exec --queue documents --max-runs 4',{size:11,color:C.ink2,lh:18,mono:true});
  svgIcon(cmd2,'copy',306,12,14,C.muted);
  T(o2,14,134,'Good for CI jobs and one-off backfills.',{size:11,color:C.muted,lh:16,w:332});
  /* health */
  var hc=card(root,1028,390,384,280,{fill:C.card,border:C.hair,r:10});
  sectionTitle(hc,16,14,'Queue health');
  var rows=[
    ['Workers','0 connected',true,C.failed],
    ['Slots in use','0 of 12 used',false],
    ['Oldest waiting','4m 10s',false,C.retry],
    ['Fair share','On · 3 customers',false],
    ['Rate limit','600 starts/min',false],
    ['Last worker seen','3d ago',false]
  ];
  var ys=[52,86,136,170,204,238];
  for(var r=0;r<rows.length;r++){
    var yy=ys[r];
    T(hc,16,yy+4,rows[r][0],{size:12,color:C.muted,lh:16});
    rT(hc,368,yy+4,rows[r][1],{size:12,fw:'m',color:rows[r][3]||C.ink2,lh:16});
    if(rows[r][2]){ var wv=tWidth(hc,rows[r][1],{size:12,fw:'m'}); circle(hc,368-wv-12,yy+9,6,C.failed); }
    if(r===1){ rect(hc,16,yy+28,352,6,C.hair,{r:3}); }
    else if(r<rows.length-1 && r!==1) hline(hc,16,yy+27,352,C.subtle);
  }
  /* waiting runs */
  var wt=card(root,236,686,776,174,{fill:C.card,border:C.hair,r:10,clip:true});
  sectionTitle(wt,16,14,'Runs waiting for a worker');
  rT(wt,760,17,'2 runs · stored safely',{size:11,color:C.muted,lh:16});
  tableHead(wt,40,776,[{label:'Status',x:16},{label:'Run',x:120},{label:'Task',x:270},{label:'Attempts',x:450,align:'right'},{label:'Queued for',x:560,align:'right'},{label:'Created',x:680,align:'right'}]);
  var wr=[
    ['run_4f2a…8b1c','render_invoice_pdf','0/5','4m 10s','10:37:52 UTC'],
    ['run_8c1d…2e40','archive_contract','0/5','3m 52s','10:38:10 UTC']
  ];
  for(var w=0;w<wr.length;w++){
    var wy=76+w*36;
    chip(wt,16,wy+6,'Queued',{tone:'cancelled',icon:'clock',h:24});
    T(wt,120,wy+10,wr[w][0],{size:12,color:C.ink,lh:16,mono:true});
    T(wt,270,wy+10,wr[w][1],{size:12,color:C.ink2,lh:16});
    rT(wt,450,wy+10,wr[w][2],{size:12,color:C.ink2,lh:16,mono:true});
    rT(wt,560,wy+10,wr[w][3],{size:12,fw:'m',color:C.retry,lh:16});
    rT(wt,680,wy+10,wr[w][4],{size:11,color:C.muted,lh:16,mono:true});
    svgIcon(wt,'more',744,wy+10,16,C.muted);
    if(w<wr.length-1) hline(wt,0,wy+35,776,C.subtle);
  }
  T(wt,16,154,'Queued runs start automatically as soon as a worker connects.',{size:11,color:C.muted,lh:16});
  /* what still works */
  var still=card(root,1028,686,384,174,{fill:C.card,border:C.hair,r:10});
  sectionTitle(still,16,14,'What still works');
  var sw=['Triggering new runs — they queue safely','Viewing and exporting queued runs','Editing queue settings and fair share'];
  for(var s=0;s<sw.length;s++){
    svgIcon(still,'check',16,46+s*26,14,C.success);
    T(still,38,45+s*26,sw[s],{size:12,color:C.ink2,lh:18});
  }
  T(still,16,132,'Only taking and running runs needs a connected worker.',{size:11,color:C.muted,lh:16,w:344});
})();
return 'Queues 060-062 built: '+page.children.length;
