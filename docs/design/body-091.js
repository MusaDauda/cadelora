var page=figma.root.children.find(function(p){return p.name==='10 - Flow 08: Settings';});
await figma.setCurrentPageAsync(page);
await loadFonts();
var root=newScreen(page,'CD-091 · Audit log',15000);
sidebar(root,'Settings');
topbar(root,['Acme Production','Settings']);
pageHead(root,'Audit log','Every change in Acme Production, who made it, and what changed. Entries are immutable and retained for 1 year.');
btn(root,1312,64,'Export CSV',{icon:'download',w:104});
settingsTabs(root,'Audit log');
input(root,240,164,256,'Search actor, action, or target...',{icon:'search',h:32,placeholder:true,size:11.5});
input(root,508,164,142,'All event types',{h:32,chevron:true,size:11.5,color:C.ink2});
input(root,660,164,122,'All actors',{h:32,chevron:true,size:11.5,color:C.ink2});
input(root,792,164,126,'All outcomes',{h:32,chevron:true,size:11.5,color:C.ink2});
input(root,928,164,118,'Last 7 days',{h:32,chevron:true,size:11.5,color:C.ink2});
input(root,1056,164,146,'All interfaces',{h:32,chevron:true,size:11.5,color:C.ink2});
T(root,1212,173,'248 events',{size:11,color:C.muted,w:88,align:'RIGHT'});
var tc=card(root,240,212,1176,602,{fill:C.card,border:C.hair,r:10});
var th=card(tc,0,0,1176,34,{fill:C.sunken,border:false,r:0});hline(tc,0,34,1176,C.hair);
var cols=[[16,'TIME'],[120,'ACTOR'],[316,'ACTION'],[574,'TARGET'],[770,'BEFORE → AFTER'],[950,'INTERFACE'],[1036,'IP ADDRESS']];
for(var i=0;i<cols.length;i++)T(tc,cols[i][0],11,cols[i][1],{size:9.5,fw:'sb',color:C.muted,ls:0.8});
var days=[
['TODAY · 16 DEC 2026','4 events',[
['14:32:08 UTC','AC','Ada Chen','Owner','Updated spend limit','workspace.spend_limit.updated','Workspace · Acme Production','850,000 → 1,200,000 units','UI',C.ink2,'203.0.113.42'],
['13:18:44 UTC','MO','Marcus Okafor','Admin','Created API key','api_key.created','key_7f2c…9a1d · ci-deploy','— → read + write','UI',C.ink2,'198.51.100.17'],
['11:05:12 UTC','GL','Grace Liu','Member','Replayed run','run.replayed','run_9f3k…c21a','Failed → Queued','UI',C.ink2,'192.0.2.88'],
['09:41:57 UTC','SY','System','Automation','Erasure preview completed','privacy.erasure.preview','Workspace · Acme Production','3,412 runs · 2 files','System',C.muted,'—']]],
['YESTERDAY · 15 DEC 2026','4 events',[
['22:14:03 UTC','MO','Marcus Okafor','Admin','Revoked API key','api_key.revoked','key_41b8…0c7e · legacy-worker','Active → Revoked','UI',C.ink2,'198.51.100.17'],
['18:02:36 UTC','AC','Ada Chen','Owner','Invited member','member.invited','daniel@acme.dev','— → Admin','UI',C.ink2,'203.0.113.42'],
['16:47:19 UTC','SY','Webhook worker','Automation','Disabled webhook','webhook.disabled','wh_2d9e…44b1 · billing-events','Active → Disabled (12 failures)','System',C.muted,'10.0.4.12'],
['10:12:51 UTC','DR','Daniel Reyes','Admin','Updated queue fair share','queue.fair_share.updated','Queue · payments','40% → 55%','API',C.running,'198.51.100.94']]],
['MONDAY · 14 DEC 2026','2 events',[
['17:26:40 UTC','AC','Ada Chen','Owner','Enabled SSO enforcement','sso.enforcement_enabled','Domain · acme.dev','Off → On (4 emergency owners)','UI',C.ink2,'203.0.113.42'],
['08:33:05 UTC','SY','System','Automation','Purged run history','retention.purged','1,284 runs older than 30 days','1,284 → 0 retained','System',C.muted,'—']]]
];
var y=34;
for(var d=0;d<days.length;d++){
  var dh=card(tc,0,y,1176,28,{fill:'#070707',border:false,r:0});hline(tc,0,y,1176,C.hair);T(tc,16,y+8,days[d][0],{size:9.5,fw:'sb',color:C.muted,ls:0.8});T(tc,0,y+8,days[d][1],{size:10,color:C.muted,w:1160,align:'RIGHT'});y+=28;
  var rows=days[d][2];
  for(var r=0;r<rows.length;r++){
    var row=rows[r];
    T(tc,16,y+15,row[0],{size:10,mono:true,color:C.ink2});
    avatar(tc,120,y+10,row[1],24,{bg:row[1]==='SY'?'#141414':'#1F1F1F',size:9.5});
    T(tc,152,y+7,row[2],{size:11.5,fw:'m',color:C.ink});
    T(tc,152,y+23,row[3],{size:10,color:C.muted});
    T(tc,316,y+7,row[4],{size:11.5,color:C.ink});
    T(tc,316,y+23,row[5],{size:9.5,mono:true,color:C.muted});
    T(tc,574,y+15,row[6],{size:10.5,color:C.ink2});
    T(tc,770,y+15,row[7],{size:10.5,color:C.ink2});
    var cw=row[8]==='System'?58:row[8]==='API'?44:38;
    var ic=card(tc,950,y+11,cw,20,{fill:'#0F0F0F',border:'#262626',r:5});
    T(ic,0,3,row[8],{size:9.5,fw:'m',color:row[9],w:cw,align:'CENTER'});
    T(tc,1036,y+15,row[10],{size:10,mono:true,color:C.muted});
    hline(tc,0,y+43,1176,'#141414');
    y+=44;
  }
}
var fy=y;hline(tc,0,fy,1176,C.hair);
T(tc,16,fy+15,'Showing 10 of 248 events',{size:11,color:C.muted});
var pg=card(tc,1024,fy+9,136,28,{fill:C.sunken,border:C.hair,r:6});
svgIcon(pg,'chevron-left',8,7,14,C.muted);T(pg,24,6,'1',{size:11,fw:'m',color:C.ink});T(pg,42,6,'2',{size:11,color:C.muted});T(pg,60,6,'3',{size:11,color:C.muted});T(pg,84,6,'…',{size:11,color:C.muted});T(pg,102,6,'25',{size:11,color:C.muted});svgIcon(pg,'chevron-right',116,7,14,C.ink2);
svgIcon(root,'lock',240,830,13,C.muted);T(root,260,829,'Audit log is append-only. Entries cannot be edited or deleted. Exports include all filtered events.',{size:11,color:C.muted});
T(root,1100,829,'Last entry 14:32:08 UTC · Fresh',{size:11,color:C.muted,w:316,align:'RIGHT'});
return 'CD-091 built';
