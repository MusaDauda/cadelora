var page=figma.root.children.find(function(p){return p.name==='10 - Flow 08: Settings';});
await figma.setCurrentPageAsync(page);
await loadFonts();
function seg(parent,x,y,opts,active,ow){ow=ow||44;var w=opts.length*ow+4;var f=card(parent,x,y,w,32,{fill:C.sunken,border:C.hair,r:7});for(var i=0;i<opts.length;i++){var on=opts[i]===active;var o=card(f,2+i*ow,2,ow,28,{fill:on?C.ink:null,border:null,r:5});T(o,0,6,opts[i],{size:11,fw:on?'m':'r',color:on?'#0A0A0A':C.ink2,w:ow,align:'CENTER'});}return f;}

/* ---------------- CD-092 SSO domain verify ---------------- */
var root=newScreen(page,'CD-092 · SSO — domain verify',16500);
sidebar(root,'Settings');
topbar(root,['Acme Production','Settings','Single sign-on']);
pageHead(root,'Single sign-on','Require your team to sign in through your identity provider. Owned by Ada Chen.');
btn(root,1264,64,'View setup guide',{icon:'book',w:152});
settingsTabs(root,'SSO');
stepper(root,['Verify domain','Choose provider','Configure','Test sign-in','Enforce'],0,166);
var lc=card(root,240,224,760,544,{fill:C.card,border:C.hair,r:10});
var tile=card(lc,24,24,38,38,{fill:'#101010',border:C.hair,r:9});svgIcon(tile,'globe',9,9,20,C.running);
T(lc,74,22,'Verify ownership of acme.dev',{size:15,fw:'sb',color:C.ink});
T(lc,74,46,'Add a TXT record to your DNS provider. We check every 60 seconds — most domains verify within a few minutes.',{size:11,color:C.muted,w:640});
T(lc,24,92,'DOMAIN',{size:9.5,fw:'sb',color:C.muted,ls:0.8});
input(lc,24,110,420,'acme.dev',{icon:'globe',h:38,size:13});
chip(lc,458,118,'Pending check',C.retry,'clock');
btn(lc,620,113,'Check now',{v:'primary',icon:'refresh',w:116});
var dns=card(lc,24,168,712,120,{fill:C.sunken,border:C.hair,r:8});
T(dns,16,14,'HOSTNAME',{size:9.5,fw:'sb',color:C.muted,ls:0.8});
T(dns,16,33,'_cadelora-challenge.acme.dev',{size:11.5,mono:true,color:C.ink});
var txtb=card(dns,648,11,44,20,{fill:'#101010',border:C.strong,r:5});T(txtb,0,3,'TXT',{size:9.5,fw:'m',color:C.ink2,w:44,align:'CENTER'});
svgIcon(dns,'copy',678,29,15,C.ink2);
hline(dns,0,60,712,C.hair);
T(dns,16,72,'VALUE',{size:9.5,fw:'sb',color:C.muted,ls:0.8});
T(dns,16,91,'cadelora-verify=8f2c1d9a4b7e6f03a5c8d1e2',{size:11.5,mono:true,color:C.ink});
svgIcon(dns,'copy',678,86,15,C.ink2);
btn(lc,24,302,'Copy record',{icon:'copy',w:118});
svgIcon(lc,'arrow-up-right',156,311,13,C.muted);T(lc,176,310,'Open DNS instructions',{size:11.5,color:C.ink2});
T(lc,376,310,'Last checked 14:31:52 UTC · attempt 4',{size:10.5,color:C.muted,w:360,align:'RIGHT'});
callout(lc,24,352,712,78,C.retry,'alert-triangle','TXT record not found yet','DNS changes can take up to 48 hours to propagate. We will keep checking every 60 seconds and email ada@acme.dev when the record verifies.');
hline(lc,24,448,712,C.hair);
T(lc,24,462,'RECENT CHECKS',{size:9.5,fw:'sb',color:C.muted,ls:0.8});
T(lc,24,482,'14:31:52 UTC',{size:10,mono:true,color:C.muted});T(lc,140,482,'No TXT record found at _cadelora-challenge.acme.dev',{size:10.5,color:C.ink2});T(lc,620,482,'1.2s',{size:10,mono:true,color:C.muted,w:116,align:'RIGHT'});
T(lc,24,500,'14:30:52 UTC',{size:10,mono:true,color:C.muted});T(lc,140,500,'No TXT record found at _cadelora-challenge.acme.dev',{size:10.5,color:C.ink2});T(lc,620,500,'1.1s',{size:10,mono:true,color:C.muted,w:116,align:'RIGHT'});
var ra=card(root,1024,224,392,246,{fill:C.card,border:C.hair,r:10});
T(ra,16,16,'What happens next',{size:12.5,fw:'sb',color:C.ink});
var steps=[['Verify domain','Proves you control acme.dev. Nothing changes for members yet.'],['Connect your identity provider','Okta, Entra ID, Google Workspace, or any SAML 2.0 / OIDC provider.'],['Test sign-in, then enforce','Only @acme.dev members route to SSO. Emergency owners keep access.']];
for(var i=0;i<steps.length;i++){var sy=48+i*62;var n=card(ra,16,sy,20,20,{fill:C.sunken,border:C.strong,r:10});T(n,0,3,String(i+1),{size:10,fw:'m',color:C.ink2,w:20,align:'CENTER'});T(ra,46,sy-1,steps[i][0],{size:11.5,fw:'m',color:C.ink});T(ra,46,sy+16,steps[i][1],{size:10.5,color:C.muted,w:326,lh:15});}
var rb=card(root,1024,486,392,274,{fill:C.card,border:C.hair,r:10});
T(rb,16,16,'Before you start',{size:12.5,fw:'sb',color:C.ink});
var checks=[['You can edit DNS records for acme.dev','Cloudflare, Route 53, or your DNS admin'],['You are an admin in your identity provider','Okta admin console access'],['Two emergency owners exist','Ada Chen and Marcus Okafor']];
for(var j=0;j<checks.length;j++){var cy=50+j*48;svgIcon(rb,'check-circle',16,cy,16,C.success);T(rb,40,cy-1,checks[j][0],{size:11.5,color:C.ink});T(rb,40,cy+15,checks[j][1],{size:10.5,color:C.muted});}
hline(rb,16,202,360,C.hair);
svgIcon(rb,'book',16,220,15,C.ink2);T(rb,40,220,'Read the SSO setup guide',{size:11.5,color:C.ink2});svgIcon(rb,'arrow-up-right',180,224,11,C.muted);
svgIcon(rb,'message',16,246,15,C.ink2);T(rb,40,246,'Talk to support',{size:11.5,color:C.ink2});

/* ---------------- CD-093 / CD-094 provider config ---------------- */
function drawProviderPage(root){
  sidebar(root,'Settings');
  topbar(root,['Acme Production','Settings','Single sign-on']);
  pageHead(root,'Single sign-on','Require your team to sign in through your identity provider. Owned by Ada Chen.');
  btn(root,1264,64,'View setup guide',{icon:'book',w:152});
  settingsTabs(root,'SSO');
  stepper(root,['Verify domain','Choose provider','Configure','Test sign-in','Enforce'],2,166);
  var lc=card(root,240,216,760,640,{fill:C.card,border:C.hair,r:10});
  var pt=card(lc,24,20,38,38,{fill:'#101010',border:C.strong,r:9});T(pt,0,11,'OK',{size:11,fw:'b',color:C.ink,w:38,align:'CENTER'});
  T(lc,74,18,'Okta',{size:15,fw:'sb',color:C.ink});
  T(lc,74,42,'SAML 2.0 · acme.okta.com',{size:11,color:C.muted});
  btn(lc,624,24,'Change provider',{w:112,h:30,size:11});
  hline(lc,0,78,760,C.hair);
  T(lc,24,92,'Service provider details',{size:12,fw:'sb',color:C.ink});
  T(lc,24,112,'Copy these values into your identity provider\'s SAML configuration.',{size:10.5,color:C.muted});
  var sp=card(lc,24,136,712,156,{fill:C.sunken,border:C.hair,r:8});
  var sprows=[['ACS URL','https://console.cadelora.dev/auth/sso/acme/saml/acs'],['ENTITY ID / AUDIENCE URI','https://console.cadelora.dev/auth/sso/acme/metadata'],['SIGN-ON URL (IDP-INITIATED)','https://console.cadelora.dev/auth/sso/acme/saml/sso']];
  for(var i=0;i<sprows.length;i++){var yy=12+i*52;T(sp,16,yy,sprows[i][0],{size:9.5,fw:'sb',color:C.muted,ls:0.8});T(sp,16,yy+19,sprows[i][1],{size:11,mono:true,color:C.ink});svgIcon(sp,'copy',678,yy+16,15,C.ink2);if(i<2)hline(sp,0,yy+44,712,'#141414');}
  svgIcon(lc,'download',24,305,14,C.ink2);T(lc,44,304,'Download SP metadata XML',{size:11.5,color:C.ink2});T(lc,580,304,'Updated 2 minutes ago',{size:10.5,color:C.muted,w:156,align:'RIGHT'});
  T(lc,24,340,'Identity provider details',{size:12,fw:'sb',color:C.ink});
  T(lc,24,360,'Paste the metadata URL from Okta, or enter the values manually.',{size:10.5,color:C.muted});
  T(lc,24,388,'METADATA URL',{size:9.5,fw:'sb',color:C.muted,ls:0.8});
  input(lc,24,406,480,'https://acme.okta.com/app/exk1d9c2/sso/saml/metadata',{h:36,size:10.5,mono:true});
  btn(lc,516,408,'Fetch',{w:74,h:32});
  svgIcon(lc,576+16,415,14,C.success);T(lc,596,414,'Fetched 14:30 UTC',{size:10.5,color:C.muted});
  var fl=[['EMAIL ATTRIBUTE','email',24,220],['DISPLAY NAME ATTRIBUTE','displayName',264,220],['GROUPS ATTRIBUTE (OPTIONAL)','groups',504,232]];
  for(var j=0;j<fl.length;j++){T(lc,fl[j][2],460,fl[j][0],{size:9.5,fw:'sb',color:C.muted,ls:0.8});input(lc,fl[j][2],478,fl[j][3],fl[j][1],{h:36,size:11,mono:true});}
  hline(lc,24,532,712,C.hair);
  svgIcon(lc,'shield-check',24,548,16,C.success);T(lc,48,547,'Signing certificate',{size:11.5,fw:'m',color:C.ink});T(lc,180,548,'SHA256 4f:9a:2c:71:…:e1 · expires 14 Oct 2027',{size:10.5,mono:true,color:C.muted});T(lc,560,548,'Download .pem',{size:11,color:C.ink2,w:176,align:'RIGHT'});
  hline(lc,0,582,760,C.hair);
  T(lc,24,605,'Saved as draft · 14:32 UTC',{size:10.5,color:C.muted});
  btn(lc,382,596,'Test connection',{w:132});
  btn(lc,526,596,'Save & continue',{v:'primary',w:142});
  btn(lc,678,596,'Cancel',{v:'ghost',w:58,pad:10});
  var ra=card(root,1024,216,392,236,{fill:C.card,border:C.hair,r:10});
  T(ra,16,16,'Attribute mapping',{size:12.5,fw:'sb',color:C.ink});
  T(ra,16,36,'Read from the signed SAML response.',{size:10.5,color:C.muted});
  var maps=[['Email','email'],['Display name','displayName'],['Groups','groups'],['Role','groups']];
  for(var k=0;k<maps.length;k++){var my=66+k*34;if(k>0)hline(ra,16,my-6,360,'#141414');T(ra,16,my,maps[k][0],{size:11.5,color:C.ink2});T(ra,180,my,maps[k][1],{size:10.5,mono:true,color:C.ink,w:196,align:'RIGHT'});}
  T(ra,16,210,'Email must match the member\'s Cadelora email exactly.',{size:10.5,color:C.muted});
  var rb=card(root,1024,468,392,192,{fill:C.card,border:C.hair,r:10});
  T(rb,16,16,'Role mapping',{size:12.5,fw:'sb',color:C.ink});
  T(rb,16,36,'Members are assigned the highest matching role.',{size:10.5,color:C.muted});
  var roles=[['cadelora-owners','Owner',C.ink2],['cadelora-admins','Admin',C.ink2],['cadelora-members','Member',C.ink2]];
  for(var m=0;m<roles.length;m++){var ry=64+m*34;var rb2=card(rb,16,ry,116,24,{fill:C.sunken,border:C.hair,r:5});T(rb2,0,5,roles[m][0],{size:10,mono:true,color:C.ink2,w:116,align:'CENTER'});svgIcon(rb,144,ry+5,14,C.muted);T(rb,166,ry+3,roles[m][1],{size:11.5,fw:'m',color:C.ink});}
  T(rb,16,168,'Everyone else',{size:11,color:C.muted});T(rb,180,168,'Member (default)',{size:11,color:C.ink2,w:196,align:'RIGHT'});
  var rc=card(root,1024,676,392,180,{fill:C.card,border:C.hair,r:10});
  T(rc,16,16,'Require SSO for acme.dev',{size:12,fw:'sb',color:C.ink});
  toggle(rc,340,14,false);
  T(rc,16,36,'Available after a successful test sign-in. Members will no longer be able to use password or passkey.',{size:10.5,color:C.muted,w:310,lh:15});
  hline(rc,16,78,360,C.hair);
  T(rc,16,92,'Emergency owners',{size:11.5,fw:'m',color:C.ink});
  avatar(rc,16,114,'AC',24,{bg:'#1F1F1F',size:9.5});avatar(rc,34,114,'MO',24,{bg:'#2A2A2A',size:9.5});avatar(rc,52,114,'+2',24,{bg:'#141414',size:9});
  T(rc,88,112,'Ada Chen, Marcus Okafor, +2',{size:10.5,color:C.ink2});
  T(rc,88,128,'Can always sign in with password or passkey.',{size:10,color:C.muted});
}
var root=newScreen(page,'CD-093 · SSO — provider config',18000);
drawProviderPage(root);

/* ---------------- CD-094 SSO test sign-in ---------------- */
var root=newScreen(page,'CD-094 · SSO — test sign-in',19500);
drawProviderPage(root);
scrim(root,0.78);
var md=card(root,430,180,580,500,{fill:C.card,border:C.strong,r:12,shadow:0.65});
var mt=card(md,28,26,42,42,{fill:mix(C.success,C.card,0.14),border:mix(C.success,C.card,0.34),r:10});svgIcon(mt,'shield-check',10,10,22,C.success);
T(md,84,24,'Test sign-in passed',{size:17,fw:'sb',color:C.ink,ls:-0.2});
T(md,84,48,'Okta · SAML 2.0 · acme.okta.com',{size:11,color:C.muted});
svgIcon(md,'x',534,28,18,C.muted);
T(md,28,92,'We sent a test sign-in through Okta and mapped it to ada@acme.dev. No production session was created.',{size:11.5,color:C.ink2,w:524,lh:17});
var rb=card(md,28,140,524,196,{fill:C.sunken,border:C.hair,r:8});
var rows=[['Identity provider','Okta'],['Email','ada@acme.dev'],['Display name','Ada Chen'],['Groups','owners, engineering'],['Mapped role','Owner'],['Response time','1.42s']];
for(var i=0;i<rows.length;i++){var yy=14+i*29;T(rb,16,yy,rows[i][0],{size:11,color:C.muted});if(rows[i][0]==='Mapped role'){svgIcon(rb,'shield-check',180,yy+1,14,C.success);T(rb,200,yy,rows[i][1],{size:11.5,fw:'m',color:C.ink});}else{T(rb,180,yy,rows[i][1],{size:rows[i][0]==='Email'||rows[i][0]==='Groups'?10.5:11.5,mono:rows[i][0]==='Email'||rows[i][0]==='Groups',fw:rows[i][0]==='Mapped role'?'m':'r',color:C.ink});}}
chip(md,434,147,'Verified',C.success,'check-circle');
T(md,28,352,'Assertion ID  _a3f9c2e1…8b04   ·   Issuer  http://www.okta.com/exk1d9c2',{size:10,mono:true,color:C.muted});
hline(md,0,386,580,C.hair);
svgIcon(md,'info',28,404,14,C.muted);T(md,48,403,'Recorded in the audit log as sso.test_sign_in.',{size:10.5,color:C.muted});
btn(md,330,398,'Run again',{icon:'refresh',w:108,h:34});
btn(md,450,398,'Done',{v:'primary',w:82,h:34});
svgIcon(md,'arrow-up-right',28,452,12,C.muted);T(md,46,451,'View audit entry',{size:11,color:C.ink2});

/* ---------------- CD-095 Data & privacy ---------------- */
var root=newScreen(page,'CD-095 · Data & privacy',21000);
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
T(lc,24,84,'Run history',{size:12,fw:'m',color:C.ink});
T(lc,24,103,'Runs, attempts, logs, and payloads are deleted after this period.',{size:10.5,color:C.muted});
seg(lc,512,80,['7d','14d','30d','90d','365d'],'30d',46);
hline(lc,24,136,712,'#141414');
T(lc,24,150,'Files',{size:12,fw:'m',color:C.ink});
T(lc,24,169,'Outputs and files attached to runs are deleted after this period.',{size:10.5,color:C.muted});
seg(lc,558,146,['7d','30d','90d','365d'],'90d',46);
hline(lc,24,202,712,'#141414');
T(lc,24,216,'Audit log',{size:12,fw:'m',color:C.ink});
T(lc,24,235,'Security and admin events. Fixed by compliance policy and cannot be shortened.',{size:10.5,color:C.muted});
var lockc=card(lc,586,212,150,28,{fill:C.sunken,border:C.hair,r:7});svgIcon(lockc,'lock',10,8,12,C.muted);T(lockc,28,6,'1 year · locked',{size:10.5,color:C.ink2});
hline(lc,0,292,760,C.hair);
T(lc,24,312,'Saved 2 hours ago by Ada Chen',{size:10.5,color:C.muted});
btn(lc,506,300,'Discard',{v:'ghost',w:72});
btn(lc,590,300,'Save changes',{v:'primary',w:146});
var rc=card(root,1024,266,392,346,{fill:C.card,border:C.hair,r:10});
T(rc,16,20,'Erasure requests',{size:14,fw:'sb',color:C.ink});
T(rc,0,24,'View all',{size:11,color:C.muted,w:376,align:'RIGHT'});
T(rc,16,44,'Completed requests are kept in the audit log for 1 year.',{size:10.5,color:C.muted});
var er=[['customer@example.com','ER-2041 · 12 Nov 2026','Removed 812 runs and 4 files','Completed'],['user@acme.dev','ER-2038 · 28 Oct 2026','Removed 2,104 runs and 19 files','Completed']];
for(var i=0;i<er.length;i++){var ey=84+i*106;if(i>0)hline(rc,16,ey-14,360,'#141414');T(rc,16,ey,er[i][0],{size:11.5,mono:true,color:C.ink});chip(rc,282,ey-2,er[i][3],C.success,'check-circle');T(rc,16,ey+22,er[i][1],{size:10.5,color:C.muted});T(rc,16,ey+42,er[i][2],{size:10.5,color:C.ink2});svgIcon(rc,'arrow-up-right',16,ey+63,11,C.muted);T(rc,32,ey+61,'View receipt',{size:10.5,color:C.ink2});}
T(rc,16,312,'Each request anonymizes data, schedules deletion, then deletes it.',{size:10.5,color:C.muted});
var bc=card(root,240,632,1176,210,{fill:C.card,border:C.hair,r:10});
T(bc,20,18,'Exports',{size:14,fw:'sb',color:C.ink});
T(bc,20,40,'Download a copy of workspace data. Files expire after 7 days.',{size:10.5,color:C.muted});
btn(bc,1018,18,'Request export',{icon:'download',w:138});
var xh=card(bc,0,72,1176,30,{fill:C.sunken,border:false,r:0});hline(bc,0,72,1176,C.hair);hline(bc,0,102,1176,C.hair);
var hcols=[[20,'EXPORT'],[360,'SCOPE'],[600,'SIZE'],[730,'REQUESTED'],[900,'STATUS']];
for(var h=0;h<hcols.length;h++)T(bc,hcols[h][0],80,hcols[h][1],{size:9.5,fw:'sb',color:C.muted,ls:0.8});
var ex=[['Full workspace export','Runs, schedules, queues, members, settings','2.4 GB','15 Dec 2026, 09:12 UTC','Ready'],['Run history export','Runs and logs · last 90 days','864 MB','16 Dec 2026, 14:18 UTC','Preparing 64%'],['Audit log export','All audit events · CSV','248 events','16 Dec 2026, 14:32 UTC','Ready']];
for(var x=0;x<ex.length;x++){var xy=102+x*36;T(bc,20,xy+10,ex[x][0],{size:11.5,fw:'m',color:C.ink});T(bc,360,xy+10,ex[x][1],{size:10.5,color:C.ink2});T(bc,600,xy+10,ex[x][2],{size:10.5,mono:true,color:C.ink2});T(bc,730,xy+10,ex[x][3],{size:10.5,color:C.muted});if(ex[x][4]==='Ready'){chip(bc,900,xy+7,'Ready',C.success,'check-circle');svgIcon(bc,1092,xy+10,14,C.ink2);T(bc,1112,xy+9,'Download',{size:11,fw:'m',color:C.ink});}else{chip(bc,900,xy+7,'Preparing 64%',C.running,'loader');T(bc,1028,xy+10,'~40s left',{size:10,color:C.muted});T(bc,1092,xy+9,'Cancel',{size:11,fw:'m',color:C.ink2});}if(x<2)hline(bc,0,xy+35,1176,'#141414');}
return 'batch2 built';
