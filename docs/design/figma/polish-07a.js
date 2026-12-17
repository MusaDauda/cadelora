/* Page 07 — Queues: CD-057..CD-059 */
var page = figma.root.children.find(function(p){return p.name==='07 - Flow 05: Queues';});
await figma.setCurrentPageAsync(page);
await loadFonts();

/* CD-057 Queues overview */
(function(){
  var root=newScreen(page,'CD-057 · Queues overview',0);
  sidebar(root,'Queues');
  topbar(root,{crumbs:[{label:'Queues',icon:'list'}]});
  pageHeader(root,'Queues','Waiting, running, and failed work by queue.',[{label:'Fair share settings',icon:'scale'},{label:'New queue',v:'primary',icon:'plus'}]);
  var kpis=[
    {v:'6 queues',l:'Queue health',c:'3 active · 1 paused · 2 need attention'},
    {v:'74',l:'Runs waiting',c:'Across all queues'},
    {v:'17',l:'Running now',c:'Across all queues'},
    {v:'40s',l:'Typical wait',c:'payments · 95% under 1m 12s'}
  ];
  for(var k=0;k<kpis.length;k++) kpiCard(root,236+k*298,144,282,80,kpis[k].v,kpis[k].l,kpis[k].c,{vsize:k===0?22:22});
  tabs(root,236,244,[{label:'All',count:6},{label:'Active',count:3},{label:'Paused',count:1},{label:'Needs attention',count:2}],'All');
  searchInput(root,236,284,260,'Search queues…');
  select(root,508,284,160,'All customers',{h:32,size:12});
  select(root,680,284,150,'Busiest first',{h:32,size:12});
  rT(root,1368,292,'Updated 2s ago',{size:12,color:C.muted,lh:16});
  iconBtn(root,1380,284,'refresh',{size:32});
  var queues=[
    {name:'payments',id:'q_payments',workers:'6 workers connected',chip:'Active',tone:'success',waiting:'14',running:'8',failed:'3',rate:'412/min',oldest:'Oldest waiting 12s · typical 40s',bars:[12,14,10,18,22,16,20,26,24,30,22,28,32,26,30,34,28,36],flat:false,color:C.running},
    {name:'emails',id:'q_emails',workers:'4 workers connected',chip:'Active',tone:'success',waiting:'3',running:'4',failed:'0',rate:'96/min',oldest:'Oldest waiting 2s · typical 6s',bars:[8,10,9,12,11,14,12,10,13,15,12,14,16,13,15,17,14,16],flat:false,color:C.running},
    {name:'reports',id:'q_reports',workers:'2 workers connected',chip:'Paused',tone:'cancelled',icon:'pause',waiting:'37',running:'0',failed:'5',rate:'0/min',oldest:'Paused by you · 2h ago',bars:[3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],flat:true,color:'#3A3A3A'},
    {name:'exports',id:'q_exports',workers:'3 workers connected',chip:'Active',tone:'success',waiting:'6',running:'2',failed:'0',rate:'34/min',oldest:'Oldest waiting 18s · typical 1m 12s',bars:[6,8,7,9,10,8,12,11,14,10,13,15,12,14,16,13,15,17],flat:false,color:C.running},
    {name:'webhooks',id:'q_webhooks',workers:'5 workers connected',chip:'Rate limited',tone:'retry',icon:'refresh',waiting:'12',running:'3',failed:'1',rate:'140/min',oldest:'Rate limited · retrying automatically',bars:[16,18,22,20,26,24,28,30,26,32,28,34,30,36,32,34,30,36],flat:false,color:C.running},
    {name:'documents',id:'q_documents',workers:'0 workers connected',chip:'No workers',tone:'failed',icon:'alert-triangle',waiting:'2',running:'0',failed:'0',rate:'0/min',oldest:'No workers · oldest wait 4m 10s',bars:[3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],flat:true,color:'#3A3A3A'}
  ];
  for(var i=0;i<queues.length;i++){
    var q=queues[i], col=i%3, row=Math.floor(i/3);
    var cx=236+col*396, cy=328+row*236;
    var c=card(root,cx,cy,384,216,{fill:C.card,border:C.hair,r:10});
    T(c,16,13,q.name,{size:15,fw:'sb',color:C.ink,lh:22});
    var ch=chip(c,0,12,q.chip,{tone:q.tone,icon:q.icon||null,h:24}); ch.x=368-ch.width;
    T(c,16,37,q.id,{size:11,color:C.muted,lh:16,mono:true});
    T(c,16+tWidth(c,q.id,{size:11,mono:true})+8,37,'· '+q.workers,{size:12,color:C.muted,lh:16});
    var nums=[[q.waiting,'Waiting'],[q.running,'Running'],[q.failed,'Failed · 24h'],[q.rate,'Throughput']];
    for(var n=0;n<nums.length;n++){
      T(c,16+n*90,62,nums[n][0],{size:20,fw:'sb',color:C.ink,lh:24,ls:-0.2});
      T(c,16+n*90,88,nums[n][1],{size:11,color:C.muted,lh:16});
    }
    T(c,16,110,'Waiting · last 24h',{size:11,color:C.muted,lh:16});
    sparkBars(c,16,132,352,36,q.bars,{max:36,color:q.flat?'#3A3A3A':C.running,gap:5,flat:q.flat});
    hline(c,16,180,352,C.hair);
    var oc=q.tone==='failed'?C.failed:(q.tone==='retry'?C.retry:C.muted);
    T(c,16,192,q.oldest,{size:11,color:oc,lh:16});
    var lk=T(c,0,191,'Open',{size:12,fw:'m',color:C.ink2,lh:16});
    lk.x=368-Math.ceil(lk.width)-16; svgIcon(c,'arrow-right',lk.x+Math.ceil(lk.width)+5,193,12,C.muted);
  }
  T(root,236,804,'6 queues · 3 active · 1 paused · 2 need attention',{size:12,color:C.muted,lh:16});
  var lk2=T(root,0,804,'Fair share guide',{size:12,fw:'m',color:C.ink2,lh:16});
  lk2.x=1412-Math.ceil(lk2.width)-18; svgIcon(root,'arrow-up-right',lk2.x+Math.ceil(lk2.width)+6,805,13,C.muted);
})();

function build058(root){
  sidebar(root,'Queues');
  topbar(root,{crumbs:[{label:'Queues',icon:'list'},{label:'payments'}]});
  detailHeader(root,'payments',[{label:'Active',tone:'success'},{label:'Fair share on',tone:'info',icon:'scale'}],
    [{text:'q_payments',copy:true},{text:'· 6 workers connected · 48 slots'},{text:'· created Oct 2, 2026'},{text:'· updated 2d ago'}],
    [{label:'Pause queue',icon:'pause'},{label:'Edit settings',icon:'edit'}]);
  tabs(root,236,150,['Overview','Fair share','Settings'],'Overview');
  var kpis=[['14','Waiting','Oldest waiting 12s'],['8','Running now','38 of 48 slots used'],['40s','Typical wait','95% start under 1m 12s']];
  for(var k=0;k<kpis.length;k++) kpiCard(root,236+k*396,190,384,80,kpis[k][0],kpis[k][1],kpis[k][2]);
  /* depth chart */
  var dc=card(root,236,286,776,318,{fill:C.card,border:C.hair,r:10});
  sectionTitle(dc,16,14,'Depth over time');
  rect(dc,168,24,14,2,C.running); T(dc,188,17,'Waiting',{size:11,color:C.ink2,lh:16});
  rect(dc,246,24,14,2,C.ink2); T(dc,266,17,'Running',{size:11,color:C.ink2,lh:16});
  svgIcon(dc,'clock',676,20,14,C.muted);
  T(dc,696,19,'Last 24 hours',{size:11,color:C.muted,lh:16});
  svgIcon(dc,'chevron-down',748,21,12,C.muted);
  var chart=lineChartSvg(700,160,[
    {values:[8,10,9,12,14,11,13,16,18,15,12,14,17,19,22,20,18,16,19,21,17,15,13,14],color:C.running,fill:true},
    {values:[4,5,4,6,7,5,6,8,9,8,6,7,8,9,10,9,8,7,9,10,8,7,6,8],color:C.ink2,fill:true}
  ],40,{topY:6,bottom:26});
  chart.name='Depth chart'; dc.appendChild(chart); chart.x=52; chart.y=54;
  T(dc,24,56,'40',{size:11,color:C.muted,lh:16});
  T(dc,24,116,'20',{size:11,color:C.muted,lh:16});
  T(dc,30,176,'0',{size:11,color:C.muted,lh:16});
  T(dc,52,212,'00:00',{size:11,color:C.muted,lh:16});
  T(dc,220,212,'06:00',{size:11,color:C.muted,lh:16});
  T(dc,390,212,'12:00',{size:11,color:C.muted,lh:16});
  T(dc,560,212,'18:00',{size:11,color:C.muted,lh:16});
  rT(dc,752,212,'now',{size:11,color:C.ink2,lh:16});
  /* crosshair + tooltip */
  rect(dc,577,62,1,126,'#2C2C2C');
  circle(dc,573,113,8,C.running);
  circle(dc,573,151,8,C.ink2);
  var tip=card(dc,604,64,146,50,{fill:C.inset,border:C.strong,r:8});
  T(tip,10,6,'18:00',{size:11,color:C.muted,lh:14});
  T(tip,10,22,'21 waiting · 10 running',{size:11,fw:'m',color:C.ink,lh:16});
  var db=card(dc,24,236,728,54,{fill:C.sunken,border:C.hair,r:8});
  var depths=[['Waiting','14',C.running,16],['Running','8',C.ink2,184],['Failed · 24h','3',C.failed,352],['Completed · 24h','1,204',C.success,520]];
  for(var d=0;d<depths.length;d++){
    circle(db,depths[d][3],14,6,depths[d][2]);
    T(db,depths[d][3]+12,7,depths[d][0],{size:11,color:C.muted,lh:16});
    T(db,depths[d][3]+12,24,depths[d][1],{size:14,fw:'sb',color:C.ink,lh:18});
  }
  /* health */
  var hc=card(root,1028,286,384,318,{fill:C.card,border:C.hair,r:10});
  sectionTitle(hc,16,14,'Queue health');
  var rows=[
    ['Workers','6 connected',true],
    ['Slots in use','38 of 48 used',false],
    ['Oldest waiting','12s',false],
    ['Fair share','On · 3 customers',false],
    ['Rate limit','600 starts/min',false],
    ['Default retries','5 attempts',false],
    ['Last changed','Dec 14 · ada@acme.dev',false]
  ];
  var ys=[52,86,136,170,204,238,272];
  for(var r=0;r<rows.length;r++){
    var yy=ys[r];
    T(hc,16,yy+4,rows[r][0],{size:12,color:C.muted,lh:16});
    rT(hc,368,yy+4,rows[r][1],{size:12,fw:'m',color:C.ink2,lh:16});
    if(rows[r][2]){ var wv=tWidth(hc,rows[r][1],{size:12,fw:'m'}); circle(hc,368-wv-12,yy+9,6,C.success); }
    if(r===1){
      rect(hc,16,yy+28,352,6,C.hair,{r:3});
      rect(hc,16,yy+28,278,6,C.running,{r:3});
    } else if(r<rows.length-1 && r!==1) {
      hline(hc,16,yy+27,352,C.subtle);
    }
  }
  /* recent runs */
  var rc=card(root,236,620,776,244,{fill:C.card,border:C.hair,r:10,clip:true});
  sectionTitle(rc,16,14,'Recent runs');
  var vl=T(rc,0,15,'View all runs',{size:12,fw:'m',color:C.ink2,lh:16});
  vl.x=760-Math.ceil(vl.width)-16; svgIcon(rc,'arrow-right',vl.x+Math.ceil(vl.width)+5,16,13,C.muted);
  tableHead(rc,40,776,[{label:'Status',x:16},{label:'Run',x:128},{label:'Task',x:300},{label:'Duration',x:580,align:'right'},{label:'Started',x:700,align:'right'}]);
  var rr=[
    ['Succeeded','success','run_8d21…77be','send_invoice','14.2s','12s ago'],
    ['Running','running','run_9f3k…c21a','send_invoice','—','2m ago'],
    ['Failed','failed','run_66e2…1b4d','send_invoice','18.4s','31s ago'],
    ['Succeeded','success','run_4a02…d9e1','charge_card','2.1s','44s ago'],
    ['Succeeded','success','run_7b91…e3c0','send_receipt','3.4s','1m ago']
  ];
  for(var i2=0;i2<rr.length;i2++){
    var row2=rr[i2], ry=76+i2*32;
    chip(rc,16,ry+4,row2[0],{tone:row2[1],h:24});
    T(rc,128,ry+8,row2[2],{size:12,color:C.ink,lh:16,mono:true});
    T(rc,300,ry+8,row2[3],{size:12,color:C.ink2,lh:16});
    rT(rc,580,ry+8,row2[4],{size:12,color:row2[4]==='—'?C.muted:C.ink2,lh:16,mono:true});
    rT(rc,700,ry+8,row2[5],{size:12,color:C.muted,lh:16});
    svgIcon(rc,'more',744,ry+8,16,C.muted);
    if(i2<rr.length-1) hline(rc,0,ry+31,776,C.subtle);
  }
  /* fair share snapshot */
  var fc=card(root,1028,620,384,244,{fill:C.card,border:C.hair,r:10});
  sectionTitle(fc,16,14,'Fair share snapshot');
  var fl=T(fc,0,15,'Open',{size:12,fw:'m',color:C.ink2,lh:16});
  fl.x=368-Math.ceil(fl.width)-16; svgIcon(fc,'arrow-right',fl.x+Math.ceil(fl.width)+5,16,13,C.muted);
  T(fc,16,38,'Share of turns · last 1,000 dispatches',{size:11,color:C.muted,lh:16});
  var fs=[['Acme Production','62%','#8AB4F8'],['Acme Staging','18%','#5E7FA8'],['Partner Sandbox','20%','#A6A6A6']];
  for(var f2=0;f2<fs.length;f2++){
    var fy=64+f2*44;
    T(fc,16,fy,fs[f2][0],{size:12,fw:'m',color:C.ink,lh:16});
    rT(fc,368,fy,fs[f2][1],{size:12,fw:'sb',color:C.ink,lh:16});
    rect(fc,16,fy+21,352,5,C.hair,{r:3});
    rect(fc,16,fy+21,Math.round(352*parseInt(fs[f2][1],10)/100),5,fs[f2][2],{r:3});
  }
  circle(fc,16,204,6,C.retry);
  T(fc,28,198,'Partner Sandbox is next in line.',{size:11,color:C.retry,lh:16});
}

/* CD-058 */
(function(){var root=newScreen(page,'CD-058 · Queue detail — Overview',1); build058(root);})();

/* CD-059 Fair share */
(function(){
  var root=newScreen(page,'CD-059 · Queue detail — Fair share',2);
  sidebar(root,'Queues');
  topbar(root,{crumbs:[{label:'Queues',icon:'list'},{label:'payments'}]});
  detailHeader(root,'payments',[{label:'Active',tone:'success'},{label:'Fair share on',tone:'info',icon:'scale'}],
    [{text:'q_payments',copy:true},{text:'· 6 workers connected · 48 slots'},{text:'· created Oct 2, 2026'},{text:'· updated 2d ago'}],
    [{label:'Pause queue',icon:'pause'},{label:'Edit settings',icon:'edit'}]);
  tabs(root,236,150,['Overview','Fair share','Settings'],'Fair share');
  var ex=card(root,236,190,1176,88,{fill:C.card,border:C.hair,r:10});
  var eic=card(ex,20,24,40,40,{fill:C.sunken,border:C.hair,r:20});
  svgIcon(eic,'scale',10,10,20,C.ink2);
  T(ex,74,18,'Fair share is on for payments',{size:15,fw:'sb',color:C.ink,lh:22});
  T(ex,74,43,'Each customer gets a turn at the queue based on its weight. When a customer falls behind, its next runs go first.',{size:12,color:C.ink2,lh:18});
  toggle(ex,1044,28,true);
  T(ex,1088,30,'On',{size:12,fw:'m',color:C.ink,lh:16});
  var hl=T(ex,0,54,'How fair share works',{size:12,fw:'m',color:C.ink2,lh:16});
  hl.x=1156-Math.ceil(hl.width)-16; svgIcon(ex,'arrow-up-right',hl.x+Math.ceil(hl.width)+5,55,13,C.muted);
  var kpis=[['3','Customers sharing','All 3 have runs waiting'],['62%','Top share','Acme Production · last 1,000 dispatches'],['30s','Average round length','Last 24 hours']];
  for(var k=0;k<kpis.length;k++) kpiCard(root,236+k*396,294,384,80,kpis[k][0],kpis[k][1],kpis[k][2]);
  /* customers card */
  var cc=card(root,236,390,776,280,{fill:C.card,border:C.hair,r:10});
  sectionTitle(cc,16,14,'Customers sharing this queue');
  rT(cc,760,17,"Weight sets each customer's share of turns",{size:11,color:C.muted,lh:16});
  tableHead(cc,40,776,[{label:'Customer',x:16},{label:'Weight',x:310,align:'right'},{label:'Waiting',x:380,align:'right'},{label:'Running',x:450,align:'right'},{label:'Share',x:480},{label:'Status',x:640}]);
  var wss=[
    ['Acme Production','This customer','5','6','5',62,'#8AB4F8','On time','success'],
    ['Acme Staging','Workspace · staging','2','1','1',18,'#5E7FA8','On time','success'],
    ['Partner Sandbox','External partner','3','7','2',20,'#A6A6A6','Behind its share','retry']
  ];
  for(var w=0;w<wss.length;w++){
    var row=wss[w], wy=72+w*60;
    T(cc,16,wy+9,row[0],{size:13,fw:'sb',color:C.ink,lh:18});
    T(cc,16,wy+28,row[1],{size:11,color:C.muted,lh:16});
    rT(cc,310,wy+19,row[2],{size:12,color:C.ink2,lh:16,mono:true});
    rT(cc,380,wy+19,row[3],{size:12,color:C.ink2,lh:16,mono:true});
    rT(cc,450,wy+19,row[4],{size:12,color:C.ink2,lh:16,mono:true});
    rect(cc,480,wy+25,70,5,C.hair,{r:3});
    rect(cc,480,wy+25,Math.round(70*row[5]/100),5,row[6],{r:3});
    rT(cc,606,wy+18,row[5]+'%',{size:12,fw:'sb',color:C.ink,lh:16});
    chip(cc,640,wy+18,row[7],{tone:row[8],h:24});
    if(w<wss.length-1) hline(cc,0,wy+59,776,C.subtle);
  }
  hline(cc,0,252,776,C.hair);
  T(cc,16,260,'Turns are recalculated after every dispatch. A customer that misses a turn carries it forward.',{size:11,color:C.muted,lh:16});
  /* next turns */
  var nt=card(root,1028,390,384,280,{fill:C.card,border:C.hair,r:10});
  sectionTitle(nt,16,14,'Next turns');
  var live=chip(nt,0,12,'Live',{tone:'running',h:24}); live.x=368-live.width;
  T(nt,16,38,'Who gets the next worker slots',{size:11,color:C.muted,lh:16});
  var turns=[
    ['Partner Sandbox','Behind by 2 turns — served first',C.retry],
    ['Acme Production','On target — 62% of recent turns',C.ink2],
    ['Acme Staging','Ahead by 1 turn — waits for the next round',C.muted]
  ];
  for(var t=0;t<turns.length;t++){
    var ty=64+t*54;
    var nc=card(nt,16,ty,22,22,{fill:C.sunken,border:C.hair,r:11});
    cT(nc,11,3,String(t+1),{size:11,fw:'sb',color:C.ink2,lh:16});
    T(nt,46,ty-1,turns[t][0],{size:12,fw:'sb',color:C.ink,lh:16});
    T(nt,46,ty+16,turns[t][1],{size:11,color:turns[t][2],lh:16});
  }
  T(nt,16,232,'A round is one pass through customers with runs waiting. The next round starts in about 12s.',{size:11,color:C.muted,lh:16,w:344});
  /* share chart */
  var sc=card(root,236,686,1176,174,{fill:C.card,border:C.hair,r:10});
  sectionTitle(sc,16,14,'Share over the last hour');
  var leg=[['Acme Production 62%','#8AB4F8'],['Acme Staging 18%','#5E7FA8'],['Partner Sandbox 20%','#A6A6A6']];
  var lx=716;
  for(var l=0;l<leg.length;l++){
    circle(sc,lx,22,7,leg[l][1]);
    T(sc,lx+12,16,leg[l][0],{size:12,color:C.ink2,lh:16});
    lx+=12+Math.ceil(tWidth(sc,leg[l][0],{size:12}))+26;
  }
  T(sc,20,52,'100%',{size:11,color:C.muted,lh:16});
  T(sc,28,98,'50%',{size:11,color:C.muted,lh:16});
  T(sc,36,144,'0%',{size:11,color:C.muted,lh:16});
  hline(sc,60,50,1084,'#1C1C1C'); hline(sc,60,96,1084,'#1C1C1C'); hline(sc,60,142,1084,'#1C1C1C');
  var buckets=[[58,20,22],[52,22,26],[48,24,28],[46,24,30],[48,24,28],[62,18,20]];
  var labels=['-60m','-50m','-40m','-30m','-20m','now'];
  var base=142, plotH=92, bw=100, gap=96.8;
  for(var b=0;b<buckets.length;b++){
    var bx=60+b*(bw+gap);
    var h1=plotH*buckets[b][0]/100, h2=plotH*buckets[b][1]/100, h3=plotH*buckets[b][2]/100;
    var y1=base-h1, y2=y1-h2, y3=y2-h3;
    rect(sc,bx,y1,bw,h1,'#8AB4F8');
    rect(sc,bx,y2,bw,h2,'#5E7FA8');
    rect(sc,bx,y3,bw,h3,'#A6A6A6',{r:2});
    cT(sc,bx+bw/2,150,labels[b],{size:11,color:b===5?C.ink2:C.muted,lh:16});
  }
})();
return 'Queues 057-059 built: '+page.children.length;
