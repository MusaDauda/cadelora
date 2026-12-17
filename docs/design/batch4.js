var page=figma.root.children.find(function(p){return p.name==='11 - Flow 09: Status';});
await figma.setCurrentPageAsync(page);
await loadFonts();
function seg(parent,x,y,opts,active,ow){ow=ow||44;var w=opts.length*ow+4;var f=card(parent,x,y,w,32,{fill:C.sunken,border:C.hair,r:7});for(var i=0;i<opts.length;i++){var on=opts[i]===active;var o=card(f,2+i*ow,2,ow,28,{fill:on?C.ink:null,border:null,r:5});T(o,0,6,opts[i],{size:11,fw:on?'m':'r',color:on?'#0A0A0A':C.ink2,w:ow,align:'CENTER'});}return f;}
function statusMeta(s){if(s==='Operational')return [C.success,'check-circle'];if(s==='Degraded performance')return [C.retry,'alert-triangle'];if(s==='Major outage')return [C.failed,'x-circle'];if(s==='Under maintenance')return [C.running,'wrench'];return [C.unknown,'alert-circle'];}
function barColor(ci,bi,variant){
  if(ci===6 && bi<78)return '#1F1F1F';
  if(variant==='operational'||variant==='maintenance'){
    if(ci===0&&bi===34)return C.retry;if(ci===1&&bi===52)return C.retry;if(ci===5&&(bi===20||bi===44))return C.retry;if(ci===3&&bi===67)return C.retry;
  }
  if(variant==='degraded'){
    if(ci===0&&bi>=84)return C.retry;if(ci===1&&bi>=83)return C.retry;if(ci===5&&bi>=87)return C.retry;if(ci===0&&bi===34)return C.retry;
  }
  if(variant==='incident'){
    if(ci===1&&bi>=86)return C.failed;if(ci===0&&bi>=86)return C.retry;if(ci===5&&bi>=85)return C.retry;if(ci===3&&bi>=88)return C.retry;
  }
  if(variant==='maintenance'){if(ci===3&&bi>=87)return C.running;}
  return C.success;
}
var CFG={
  operational:{name:'CD-100 · Status — operational',x:0,color:C.success,icon:'check-circle',headline:'All systems operational',sub:'Last updated 16 Dec 2026 at 14:42:08 UTC · refreshes every 60 seconds',uptime:'99.98%',
    bannerTitle:'No active incidents',bannerBody:'All components are operating normally. Next scheduled maintenance: 20 Dec 2026 at 02:00 UTC.',bannerChip:'',bannerTime:'',bannerLink:true,
    compStatus:['Operational','Operational','Operational','Operational','Operational','Operational','Operational'],compUptime:['99.99%','99.97%','99.99%','99.95%','100%','99.92%','100%'],
    recent:[['Resolved','12 Dec 2026','Elevated webhook retries','Resolved in 42m'],['Resolved','28 Nov 2026','Worker fleet failover','Resolved in 11m'],['Resolved','20 Nov 2026','Scheduled maintenance','Completed on time']],
    hist:[['Resolved',C.success,'12 Dec 2026','Elevated API latency in us-east-1','Requests to the Runs API were slower than normal for 18 minutes. Cause: database connection limits after a deploy.','Resolved in 18m · Postmortem available'],['Resolved',C.success,'28 Nov 2026','Webhook deliveries delayed','Retries were delayed by up to 6 minutes for 42 minutes. Cause: upstream email provider incident.','Resolved in 42m · Postmortem available']]},
  degraded:{name:'CD-101 · Status — degraded',x:1500,color:C.retry,icon:'alert-triangle',headline:'Degraded performance',sub:'Last updated 16 Dec 2026 at 14:42:08 UTC · some services are slower than usual. Runs are delayed but will start.',uptime:'99.91%',
    bannerTitle:'Degraded performance — New runs',bannerBody:'New runs are slower than usual in us-east-1. Runs are queued safely and will start as capacity recovers.',bannerChip:'Investigating',bannerTime:'Posted 12 min ago · next update in 15 min',
    compStatus:['Degraded performance','Degraded performance','Operational','Operational','Operational','Operational','Operational'],compUptime:['99.94%','99.82%','99.99%','99.95%','100%','99.92%','100%'],
    recent:[['Investigating','16 Dec 2026','Elevated API latency in us-east-1','Started 14:10 UTC · 32 min ago'],['Resolved','12 Dec 2026','Elevated webhook retries','Resolved in 42m'],['Resolved','28 Nov 2026','Worker fleet failover','Resolved in 11m']],
    hist:[['Investigating',C.retry,'16 Dec 2026','Elevated API latency in us-east-1','Summary: The Runs API is slower than usual (4.2s, up from 1.1s). Impact: new runs may take longer to start. Cause: database connection limits. We are scaling the pool now.','Started 14:10 UTC · 32 min ago · Next update in 15 min'],['Resolved',C.success,'12 Dec 2026','Webhook deliveries delayed','Retries were delayed by up to 6 minutes for 42 minutes. Cause: upstream email provider incident.','Resolved in 42m · Postmortem available']]},
  incident:{name:'CD-102 · Status — incident',x:3000,color:C.failed,icon:'x-circle',headline:'Major service outage',sub:'Last updated 16 Dec 2026 at 14:42:08 UTC · new runs are unavailable in us-east-1. We are actively working on a fix.',uptime:'99.71%',
    bannerTitle:'Major outage — New runs & API',bannerBody:'Runs are queued and will start once the fix rolls out in us-east-1. No data has been lost.',bannerChip:'Identified',bannerTime:'Posted 34 min ago · next update in 10 min',
    compStatus:['Degraded performance','Major outage','Operational','Operational','Operational','Degraded performance','Operational'],compUptime:['99.91%','99.41%','99.99%','99.93%','100%','99.71%','100%'],
    recent:[['Identified','16 Dec 2026','New run delays in us-east-1','Started 14:08 UTC · 34 min ago'],['Investigating','16 Dec 2026','Webhook deliveries delayed','Started 14:26 UTC · 16 min ago'],['Resolved','12 Dec 2026','Elevated API latency in us-east-1','Resolved in 18m']],
    hist:[['Identified',C.failed,'16 Dec 2026','Run ingestion delays in us-east-1','Summary: runs are queued and will start once the fix rolls out. Impact: ~1,100 runs delayed. Root cause: a database lock during an upgrade. We are rolling it back.','Started 14:08 UTC · 34 min ago · Next update in 10 min'],['Resolved',C.success,'12 Dec 2026','Elevated API latency in us-east-1','Requests to the Runs API were slower than normal for 18 minutes. Cause: database connection limits after a deploy.','Resolved in 18m · Postmortem available']]},
  maintenance:{name:'CD-103 · Status — maintenance',x:4500,color:C.running,icon:'wrench',headline:'Scheduled maintenance in progress',sub:'Last updated 16 Dec 2026 at 14:42:08 UTC · worker fleet upgrades are underway in us-east-1. Queued runs resume automatically.',uptime:'99.98%',
    bannerTitle:'Scheduled maintenance — Worker fleet (us-east-1)',bannerBody:'We are upgrading workers to v2.8.4. Queued runs will resume automatically at 16:00 UTC. No action is needed on your side.',bannerChip:'In progress',bannerTime:'Started 14:00 UTC · ends 16:00 UTC',
    compStatus:['Operational','Operational','Operational','Under maintenance','Operational','Operational','Operational'],compUptime:['99.99%','99.97%','99.99%','99.95%','100%','99.92%','100%'],
    recent:[['In progress','16 Dec 2026','Worker fleet upgrade to v2.8.4','Started 14:00 UTC · ends 16:00 UTC'],['Resolved','12 Dec 2026','Elevated webhook retries','Resolved in 42m'],['Resolved','28 Nov 2026','Worker fleet failover','Resolved in 11m']],
    hist:[['In progress',C.running,'16 Dec 2026','Worker fleet upgrade to v2.8.4','Summary: We are upgrading 14 workers in us-east-1. Impact: up to 2-minute delays for queued runs. No action needed; queued runs resume automatically.','Started 14:00 UTC · Ends 16:00 UTC · 1h 18m remaining'],['Resolved',C.success,'12 Dec 2026','Elevated API latency in us-east-1','Requests to the Runs API were slower than normal for 18 minutes. Cause: database connection limits after a deploy.','Resolved in 18m · Postmortem available']]}
};
var COMP=['API','New runs','Scheduler','Worker fleet','Dashboard','Webhooks','Status page'];
function buildStatus(variant){
  var cfg=CFG[variant];
  var root=newScreen(page,cfg.name,cfg.x);
  var nav=card(root,0,0,1440,64,{fill:C.bg,border:false,r:0});hline(nav,0,63,1440,C.hair);
  brandMark(nav,80,21,22,C.ink);T(nav,108,20,'cadelora',{size:17,fw:'b',color:C.ink,ls:-0.4});
  vline(nav,200,20,24,C.hair);T(nav,218,23,'Status',{size:13,fw:'sb',color:C.ink});
  T(nav,1010,25,'History',{size:11.5,color:C.ink2});T(nav,1076,25,'Status API',{size:11.5,color:C.ink2});
  btn(nav,1162,17,'Sign in',{w:80,h:30});
  btn(nav,1252,17,'Subscribe',{v:'primary',w:108,h:30});
  var ht=card(root,80,92,44,44,{fill:mix(cfg.color,'#000000',0.13),border:mix(cfg.color,'#000000',0.34),r:11});svgIcon(ht,cfg.icon,11,11,22,cfg.color);
  T(root,140,88,cfg.headline,{size:30,fw:'b',color:C.ink,ls:-0.7});
  T(root,140,132,cfg.sub,{size:11.5,color:C.muted});
  T(root,1120,90,cfg.uptime,{size:26,fw:'b',color:C.ink,ls:-0.4,w:240,align:'RIGHT'});
  T(root,1120,124,'90-DAY UPTIME · ALL COMPONENTS',{size:9,fw:'sb',color:C.muted,ls:0.8,w:240,align:'RIGHT'});
  var bn=card(root,80,168,1280,72,{fill:mix(cfg.color,'#000000',0.09),border:mix(cfg.color,'#000000',0.28),r:10});
  svgIcon(bn,cfg.icon,20,25,20,cfg.color);
  T(bn,54,13,cfg.bannerTitle,{size:13,fw:'sb',color:C.ink});
  T(bn,54,34,cfg.bannerBody,{size:11.5,color:C.ink2,w:880,lh:16});
  if(cfg.bannerLink){svgIcon(bn,'arrow-right',1114,29,14,C.ink2);T(bn,1136,27,'View incident history',{size:11.5,color:C.ink2});}
  else{var cw=chipW(cfg.bannerChip,10.5,cfg.icon);chip(bn,1260-20-cw,14,cfg.bannerChip,cfg.color,cfg.icon);T(bn,1000,46,cfg.bannerTime,{size:10.5,color:C.muted,w:240,align:'RIGHT'});}
  /* components */
  var cc=card(root,80,256,900,366,{fill:C.card,border:C.hair,r:10});
  T(cc,20,15,'Components',{size:13,fw:'sb',color:C.ink});
  seg(cc,548,7,['Uptime','Performance'],'Uptime',74);
  seg(cc,712,7,['24h','7d','30d','90d'],'90d',40);
  hline(cc,0,44,900,C.hair);
  for(var i=0;i<7;i++){
    var ry=44+i*46;
    if(i>0)hline(cc,0,ry,900,'#141414');
    T(cc,20,ry+14,COMP[i],{size:12.5,fw:'m',color:C.ink});
    var st=cfg.compStatus[i];var meta=statusMeta(st);
    chip(cc,160,ry+12,st,meta[0],meta[1]);
    for(var b=0;b<90;b++){rect(cc,320+b*5.5,ry+14,4,18,barColor(i,b,variant),{r:1});}
    T(cc,816,ry+15,cfg.compUptime[i],{size:11.5,color:C.ink2,w:64,align:'RIGHT'});
  }
  /* right subscribe */
  var sa=card(root,1000,256,360,188,{fill:C.card,border:C.hair,r:10});
  T(sa,16,16,'Subscribe to updates',{size:12.5,fw:'sb',color:C.ink});
  T(sa,16,36,'Get notified when incidents open, update, or resolve.',{size:10.5,color:C.muted,w:320});
  input(sa,16,70,328,'you@company.com',{h:34,size:11.5,placeholder:true,icon:'mail'});
  btn(sa,16,112,'Subscribe',{v:'primary',w:328,h:34});
  svgIcon(sa,'arrow-up-right',16,162,12,C.ink2);T(sa,34,160,'RSS feed',{size:11,color:C.ink2});
  svgIcon(sa,'arrow-up-right',132,162,12,C.ink2);T(sa,150,160,'Webhook / JSON',{size:11,color:C.ink2});
  /* recent incidents */
  var sb=card(root,1000,460,360,244,{fill:C.card,border:C.hair,r:10});
  T(sb,16,16,'Recent incidents',{size:12.5,fw:'sb',color:C.ink});
  T(sb,0,20,'View all',{size:10.5,color:C.muted,w:344,align:'RIGHT'});
  for(var r=0;r<cfg.recent.length;r++){
    var it=cfg.recent[r];var iy=44+r*66;if(r>0)hline(sb,16,iy-6,328,'#141414');
    if(it[0]){var mm=it[0]==='Investigating'?[C.retry,'alert-triangle']:it[0]==='Identified'?[C.failed,'x-circle']:it[0]==='In progress'?[C.running,'wrench']:[C.success,'check-circle'];chip(sb,16,iy,it[0],mm[0],mm[1]);}
    T(sb,0,iy+5,it[1],{size:10,color:C.muted,w:344,align:'RIGHT'});
    T(sb,16,iy+27,it[2],{size:11.5,fw:'m',color:C.ink});
    T(sb,16,iy+43,it[3],{size:10,color:C.muted});
  }
  var sc=card(root,1000,720,360,114,{fill:C.card,border:C.hair,r:10});
  T(sc,16,14,'How uptime is calculated',{size:11.5,fw:'sb',color:C.ink});
  T(sc,16,34,'Based on checks every minute from 3 regions. Planned maintenance is excluded. These numbers also determine SLA credits.',{size:10.5,color:C.muted,w:328,lh:15});
  T(sc,16,98,'Data refreshed 14:42:08 UTC',{size:10,mono:true,color:C.muted});
  /* incident history */
  T(root,80,642,'Incident history',{size:13,fw:'sb',color:C.ink});
  svgIcon(root,'arrow-right',860,646,12,C.muted);T(root,878,644,'View all incidents',{size:11,color:C.ink2});
  for(var h=0;h<2;h++){
    var hc=cfg.hist[h];var hx=80+h*460;
    var hcard=card(root,hx,666,440,150,{fill:C.card,border:C.hair,r:10});
    chip(hcard,14,14,hc[0],hc[1],hc[0]==='Resolved'?'check-circle':hc[0]==='Investigating'?'alert-triangle':hc[0]==='Identified'?'x-circle':'wrench');
    T(hcard,0,20,hc[2],{size:10.5,color:C.muted,w:410,align:'RIGHT'});
    T(hcard,14,46,hc[3],{size:12.5,fw:'sb',color:C.ink});
    T(hcard,14,66,hc[4],{size:10.5,color:C.ink2,w:412,lh:15});
    T(hcard,14,124,hc[5],{size:10,color:C.muted});
  }
  hline(root,80,846,1280,C.hair);
  T(root,80,860,'Based on checks every minute from 3 regions · Data refreshed 16 Dec 2026, 14:42:08 UTC',{size:10.5,color:C.muted});
  T(root,1080,860,'Status API   ·   RSS   ·   Docs   ·   cadelora.com',{size:10.5,color:C.muted,w:280,align:'RIGHT'});
}
buildStatus('operational');
buildStatus('degraded');
buildStatus('incident');
buildStatus('maintenance');
return 'batch4 built';
