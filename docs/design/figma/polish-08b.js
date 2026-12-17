/* Page 08 — Workers: CD-066..CD-068 */
var page = figma.root.children.find(function(p){return p.name==='08 - Flow 06: Workers';});
await figma.setCurrentPageAsync(page);
await loadFonts();

function workerHeader2(root,active){
  sidebar(root,'Workers');
  topbar(root,{crumbs:[{label:'Workers',icon:'server'},{label:'worker-07',mono:true}]});
  detailHeader(root,'worker-07',[{label:'Healthy',tone:'success'}],
    [{text:'prod-us-east-1a'},{text:'·'},{text:'w_7f3a92c1',copy:true},{text:'· v1.4.2'},{logo:'ubuntu',text:'Ubuntu 24.04'},{text:'· enrolled Jan 12, 2026'}],[]);
  iconBtn(root,1380,78,'more',{size:32});
  btnRow(root,1372,78,[{label:'Drain worker',icon:'pause'}]);
  tabs(root,236,150,['Health','Runs','Permissions','Logs'],active);
}

/* CD-066 Permissions */
(function(){
  var root=newScreen(page,'CD-066 · Worker detail — Permissions',3);
  workerHeader2(root,'Permissions');
  var bn=card(root,236,190,1176,48,{fill:'#181F26',border:'#2C3E51',r:8});
  svgIcon(bn,'info',16,16,16,C.info);
  T(bn,42,15,'Permissions decide which queues this worker can use. Changes apply within 5 seconds. Running runs finish normally.',{size:12,color:C.ink2,lh:18});
  var hl=T(bn,0,16,'How permissions work',{size:12,fw:'m',color:C.ink2,lh:16});
  hl.x=1160-Math.ceil(hl.width)-16; svgIcon(bn,'arrow-up-right',hl.x+Math.ceil(hl.width)+5,17,12,C.muted);
  /* queue access */
  var qa=card(root,236,254,760,500,{fill:C.card,border:C.hair,r:10});
  sectionTitle(qa,16,14,'Queue access');
  T(qa,16,38,'Choose what this worker can do on each queue.',{size:12,color:C.muted,lh:16});
  var qtag=chip(qa,0,12,'3 of 6 queues',{tone:'cancelled',icon:false,h:24}); qtag.x=744-qtag.width;
  tableHead(qa,64,760,[{label:'Queue',x:16}]);
  var colCenters=[338,438,538,638], colLabels=['Take runs','Run tasks','Check in','Drain'];
  for(var c=0;c<colLabels.length;c++) cT(qa,colCenters[c],74,colLabels[c],{size:11,fw:'sb',color:C.muted,lh:16});
  var qrows=[
    ['payments','6,245 runs / day',true,true,true,false],
    ['emails','342 runs / day',true,true,true,false],
    ['reports','186 runs / day',true,true,true,true],
    ['webhooks','96 runs / day',false,false,false,false],
    ['exports','47 runs / day',false,false,false,false],
    ['billing','12 runs / day',false,false,false,false]
  ];
  for(var j=0;j<qrows.length;j++){
    var r=qrows[j], ry=100+j*56;
    T(qa,16,ry+10,r[0],{size:13,fw:'sb',color:C.ink,lh:18});
    T(qa,16,ry+29,r[1],{size:11,color:C.muted,lh:16});
    for(var t=0;t<4;t++) toggle(qa,colCenters[t]-18,ry+18,r[2+t]);
    if(j<qrows.length-1) hline(qa,0,ry+55,760,C.subtle);
  }
  hline(qa,0,436,760,C.hair);
  T(qa,16,452,'Changes apply to new runs. Running runs finish normally.',{size:11,color:C.muted,lh:16});
  /* role */
  var role=card(root,1012,254,400,180,{fill:C.card,border:C.hair,r:10});
  sectionTitle(role,16,14,'Worker role');
  var rt=tag(role,0,12,'Production worker',{icon:'server'}); rt.x=384-rt.width;
  T(role,16,44,'Takes up to 8 slots from payments, emails, and reports. Can drain gracefully.',{size:12,color:C.muted,lh:18,w:368});
  T(role,16,100,'Enrollment token',{size:11,color:C.muted,lh:16});
  T(role,16,118,'prod-…-81',{size:12,color:C.ink2,lh:16,mono:true});
  svgIcon(role,'copy',16+tWidth(role,'prod-…-81',{size:12,mono:true})+7,120,13,C.muted);
  rT(role,384,100,'Created',{size:11,color:C.muted,lh:16});
  rT(role,384,118,'Jan 12, 2026',{size:12,color:C.ink2,lh:16});
  var cr=T(role,16,150,'Change role',{size:12,fw:'m',color:C.ink2,lh:16});
  svgIcon(role,'arrow-right',16+Math.ceil(cr.width)+5,152,12,C.muted);
  /* permission changes */
  var gc=card(root,1012,450,400,214,{fill:C.card,border:C.hair,r:10});
  sectionTitle(gc,16,14,'Permission changes');
  var al=T(gc,0,15,'Audit log',{size:12,fw:'m',color:C.ink2,lh:16});
  al.x=384-Math.ceil(al.width)-16; svgIcon(gc,'arrow-up-right',al.x+Math.ceil(al.width)+4,16,12,C.muted);
  var chg=[
    ['MO','Mika Okafor','Gave reports · Run tasks','2h ago'],
    ['SYS','System','Revoked exports · Take runs','1d ago'],
    ['MO','Mika Okafor','Gave emails · Take runs','3d ago'],
    ['MO','Mika Okafor','Enrolled worker-07','Jan 12, 2026']
  ];
  for(var g=0;g<chg.length;g++){
    var gy=46+g*42;
    if(chg[g][0]==='SYS'){
      var ic=card(gc,16,gy,20,20,{fill:C.inset,border:C.hair,r:10});
      svgIcon(ic,'cpu',4,4,12,C.muted);
    } else {
      var av=card(gc,16,gy,20,20,{fill:C.raised,border:C.strong,r:10});
      cT(av,10,2,chg[g][0],{size:11,fw:'sb',color:C.ink2,lh:16});
    }
    T(gc,44,gy-2,chg[g][1],{size:12,fw:'m',color:C.ink,lh:16});
    T(gc,44,gy+15,chg[g][2],{size:11,color:C.muted,lh:16});
    rT(gc,384,gy+2,chg[g][3],{size:11,color:C.muted,lh:16});
  }
  footerBar(root,828,'2 unsaved permission changes',[{label:'Discard',v:'secondary'},{label:'Save changes',v:'primary'}]);
})();

/* CD-067 Add worker menu (clone of CD-063) */
(function(){
  var src=page.children.find(function(c){return c.name.indexOf('CD-063')===0;});
  var old=page.children.find(function(c){return c.name.indexOf('CD-067')===0;});
  if(old) old.remove();
  var root=src.clone(); root.name='CD-067 · Add worker menu'; root.x=4*1500; root.y=0; page.appendChild(root);
  rect(root,212,56,1228,844,'#000000',{opacity:0.55,name:'Scrim'});
  var pop=popover(root,1072,118,340,300,{name:'Add worker menu'});
  T(pop,16,14,'Add a worker',{size:11,fw:'sb',color:C.muted,lh:16,ls:0.8,upper:true});
  var m1=card(pop,10,38,320,68,{fill:'#141414',border:'#2C2C2C',r:8});
  var t1=card(m1,12,18,32,32,{fill:C.inset,border:C.hair,r:8}); svgIcon(t1,'server',8,8,16,C.ink2);
  T(m1,54,13,'Long-lived worker',{size:13,fw:'sb',color:C.ink,lh:18});
  T(m1,54,33,'Runs on a server or VM you manage. Takes work until you pause it.',{size:11,color:C.muted,lh:16,w:250});
  var m2=card(pop,10,112,320,68,{fill:C.sunken,border:C.hair,r:8});
  var t2=card(m2,12,18,32,32,{fill:C.inset,border:C.hair,r:8}); svgIcon(t2,'zap',8,8,16,C.ink2);
  T(m2,54,13,'Ephemeral executor',{size:13,fw:'sb',color:C.ink,lh:18});
  T(m2,54,33,'Starts, takes available work, then stops. Best for bursts or isolated jobs.',{size:11,color:C.muted,lh:16,w:250});
  hline(pop,16,194,308,C.hair);
  var l1=T(pop,16,208,'Compare worker types',{size:12,fw:'m',color:C.ink2,lh:16});
  svgIcon(pop,'arrow-up-right',16+Math.ceil(l1.width)+5,209,12,C.muted);
  var l2=T(pop,16,234,'Read the worker docs',{size:12,fw:'m',color:C.ink2,lh:16});
  svgIcon(pop,'arrow-up-right',16+Math.ceil(l2.width)+5,235,12,C.muted);
  kbd(pop,16,266,'Esc',{h:20});
  T(pop,50,268,'to close',{size:11,color:C.muted,lh:16});
  kbd(pop,258,266,'↵',{h:20});
  T(pop,292,268,'to choose',{size:11,color:C.muted,lh:16});
})();

/* CD-068 Stale / lost states */
(function(){
  var root=newScreen(page,'CD-068 · Worker stale/lost states',5);
  sidebar(root,'Workers');
  topbar(root,{crumbs:[{label:'Workers',icon:'server'}]});
  pageHeader(root,'Workers','Workers that stopped checking in. Runs held by offline workers are reassigned after 2 minutes.',[{label:'Worker logs',icon:'terminal'},{label:'Add worker',v:'primary',icon:'plus'}]);
  var bn=card(root,236,144,1176,64,{fill:'#251F12',border:'#4D3E1D',r:10});
  var bic=card(bn,16,14,36,36,{fill:'#251F12',border:'#4D3E1D',r:18});
  svgIcon(bic,'alert-triangle',9,9,18,C.retry);
  T(bn,66,11,'2 workers have stopped checking in',{size:13,fw:'sb',color:C.ink,lh:18});
  T(bn,66,31,'Runs on stale workers are reassigned after 2 minutes. No action is needed for those runs.',{size:12,color:C.ink2,lh:18});
  btnRow(bn,1160,18,[{label:'View affected runs',v:'secondary',h:28},{label:'Dismiss',v:'ghost',h:28}]);
  var kpis=[
    {v:'12 / 14',l:'Healthy',c:'All queues covered'},
    {v:'1',l:'Stale',c:'Last check-in 4m 12s ago'},
    {v:'1',l:'Lost',c:'Last check-in 6h 18m ago'},
    {v:'2',l:'Runs at risk',c:'Released within 1 minute',vc:C.failed}
  ];
  for(var k=0;k<kpis.length;k++) kpiCard(root,236+k*298,224,282,80,kpis[k].v,kpis[k].l,kpis[k].c,{vcolor:kpis[k].vc});
  /* stale card */
  var st=card(root,236,320,1176,232,{fill:C.card,border:C.hair,r:10,clip:true});
  sectionTitle(st,16,14,'Stale · check-in missed');
  var sc=chip(st,0,12,'1 worker',{tone:'retry',h:24}); sc.x=16+tWidth(st,'Stale · check-in missed',{size:15,fw:'sb'})+12;
  rT(st,1160,17,'Runs still held until expiry',{size:11,color:C.muted,lh:16});
  tableHead(st,44,1176,[{label:'Worker',x:20},{label:'Type',x:250},{label:'Queues',x:370},{label:'Runs at risk',x:700,align:'right'},{label:'Last check-in',x:760},{label:'Status',x:920}]);
  statusTile(st,20,93,'cancelled','zap',26,14);
  T(st,56,88,'worker-03',{size:13,fw:'sb',color:C.ink,lh:18,mono:true});
  T(st,56,107,'prod-us-east-1a · v1.4.0',{size:11,color:C.muted,lh:16});
  tag(st,250,96,'ephemeral',{icon:'zap'});
  T(st,370,104,'reports',{size:12,color:C.ink2,lh:16});
  rT(st,700,104,'2 runs',{size:12,fw:'m',color:C.retry,lh:16});
  T(st,760,104,'4m 12s ago',{size:12,color:C.muted,lh:16});
  chip(st,920,100,'Stale',{tone:'cancelled',icon:'clock',h:24});
  svgIcon(st,'more',1140,104,16,C.muted);
  hline(st,0,143,1176,C.subtle);
  T(st,16,158,'10.0.4.9:7077 · Runs held: run_9f3k…c21a (payments) · run_88e2…1b4d (reports). Released in 0m 48s. If worker-03 checks in before expiry, it reconnects automatically.',{size:12,color:C.muted,lh:18,w:840});
  btnRow(st,1160,154,[{label:'Drain worker',v:'secondary',h:28}]);
  /* lost card */
  var lo=card(root,236,568,1176,230,{fill:C.card,border:C.hair,r:10,clip:true});
  sectionTitle(lo,16,14,'Lost · removed or token revoked');
  var lc=chip(lo,0,12,'1 worker',{tone:'failed',h:24}); lc.x=16+tWidth(lo,'Lost · removed or token revoked',{size:15,fw:'sb'})+12;
  rT(lo,1160,17,'No runs held',{size:11,color:C.muted,lh:16});
  tableHead(lo,44,1176,[{label:'Worker',x:20},{label:'Type',x:250},{label:'Queues',x:370},{label:'Runs at risk',x:700,align:'right'},{label:'Last check-in',x:760},{label:'Status',x:920}]);
  statusTile(lo,20,93,'cancelled','server',26,14);
  T(lo,56,88,'worker-09',{size:13,fw:'sb',color:C.ink,lh:18,mono:true});
  T(lo,56,107,'prod-us-west-2b · v1.4.2',{size:11,color:C.muted,lh:16});
  tag(lo,250,96,'general',{icon:'server'});
  T(lo,370,104,'payments',{size:12,color:C.ink2,lh:16});
  rT(lo,700,104,'0 runs',{size:12,color:C.muted,lh:16});
  T(lo,760,104,'6h 18m ago',{size:12,color:C.failed,lh:16});
  chip(lo,920,100,'Lost',{tone:'failed',icon:'alert-triangle',h:24});
  svgIcon(lo,'more',1140,104,16,C.muted);
  hline(lo,0,143,1176,C.subtle);
  T(lo,16,158,'10.0.8.14:7077 · Token revoked by Mika Okafor on Jan 24, 2026 at 04:24 UTC. No runs were in progress. This worker will not reconnect unless re-enrolled.',{size:12,color:C.muted,lh:18,w:900});
  btnRow(lo,1160,154,[{label:'View audit log',v:'secondary',h:28}]);
  T(root,236,820,'Stale workers stay listed for 24 hours so you can inspect their last runs. Lost workers can be removed from the list.',{size:12,color:C.muted,lh:16});
  var lk=T(root,0,820,'Worker health docs',{size:12,fw:'m',color:C.ink2,lh:16});
  lk.x=1412-Math.ceil(lk.width)-18; svgIcon(root,'arrow-up-right',lk.x+Math.ceil(lk.width)+6,821,13,C.muted);
})();
return 'Workers 066-068 built: '+page.children.length;
