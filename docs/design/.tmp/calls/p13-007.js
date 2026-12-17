var C={bg:'#000000',card:'#0A0A0A',sunken:'#050505',panel:'#0C0C0C',inset:'#111111',hover:'#141414',raised:'#1A1A1A',ink:'#FAFAFA',ink2:'#A6A6A6',muted:'#8A8A8A',disabled:'#5E5E5E',hair:'#1A1A1A',strong:'#2C2C2C',success:'#4CC38A',failed:'#F87171',retry:'#E8B84A',running:'#8FB4E8',unknown:'#A8A0B8',cancelled:'#8A8A8A',info:'#7CB7F5',maintenance:'#C9A6F0',degraded:'#F2A65A',focus:'#8AB4F8'};
var P={bg:'#F7F7F5',card:'#FFFFFF',sunken:'#EFEFEC',ink:'#0A0A0A',ink2:'#525252',muted:'#686868',hair:'#E4E4DF',strong:'#CFCFC8',success:'#1F7840',failed:'#B3261E',retry:'#8A5A00',running:'#2F5FA8',unknown:'#5E5878',cancelled:'#646464',focus:'#0B6EC5'};
var FONT={r:{family:'Inter',style:'Regular'},m:{family:'Inter',style:'Medium'},sb:{family:'Inter',style:'Semi Bold'},b:{family:'Inter',style:'Bold'},jr:{family:'JetBrains Mono',style:'Regular'},jm:{family:'JetBrains Mono',style:'Medium'}};
var ICONS={'alert-circle':'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>','alert-triangle':'<path d="M12 3.5L2.5 20h19L12 3.5z"/><path d="M12 9.5v4.5"/><path d="M12 17.2h.01"/>','arrow-down':'<path d="M12 5v14M19 12l-7 7-7-7"/>','arrow-right':'<path d="M5 12h14M12 5l7 7-7 7"/>','arrow-up-right':'<path d="M7 17L17 7M7 7h10v10"/>','bell':'<path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9z"/><path d="M10 21h4"/>','book':'<path d="M4 5a2 2 0 012-2h12v16H6a2 2 0 00-2 2V5z"/><path d="M6 19h12"/>','box':'<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>','building':'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01M10 21v-3h4v3"/>','calendar':'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>','check':'<path d="M5 12.5l4.5 4.5L19 7.5"/>','check-circle':'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>','chevron-down':'<path d="M6 9l6 6 6-6"/>','chevron-right':'<path d="M9 18l6-6-6-6"/>','chevrons-up-down':'<path d="M7 15l5 5 5-5M7 9l5-5 5 5"/>','clock':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>','copy':'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>','credit-card':'<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/>','dot':'<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>','download':'<path d="M12 4v11M7.5 11l4.5 4.5L16.5 11M4 20h16"/>','edit':'<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>','external-link':'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14L21 3"/>','eye':'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>','file-text':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>','filter':'<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>','git-branch':'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M6 9v6M18 9a9 9 0 0 1-9 9"/>','globe':'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>','hard-drive':'<path d="M22 12H2M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11zM6 16h.01M10 16h.01"/>','help-circle':'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>','history':'<path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/>','info':'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>','key':'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>','layers':'<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16.5l9 5 9-5"/>','link':'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>','list':'<path d="M8 6h13M8 12h13M8 18h13M3.2 6h.01M3.2 12h.01M3.2 18h.01"/>','loader':'<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>','lock':'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>','mail':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>','message':'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>','minus':'<path d="M5 12h14"/>','minus-circle':'<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>','moon':'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>','pause':'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>','play-circle':'<circle cx="12" cy="12" r="9"/><path d="M10 8.4l6 3.6-6 3.6V8.4z"/>','plus':'<path d="M12 5v14M5 12h14"/>','pulse':'<path d="M3 12h4l2.5-6 4 12 2.5-6h5"/>','refresh':'<path d="M20 11a8 8 0 10-2.3 6.3"/><path d="M20 5v6h-6"/>','scale':'<path d="M12 3v18M5 7l7-4 7 4M3 12h6l-3 6-3-6zM15 12h6l-3 6-3-6z"/>','search':'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>','send':'<path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4 18-7z"/>','server':'<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>','share':'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/>','shield':'<path d="M12 3l8 3v6c0 4.5-3.2 8.2-8 9.5C7.2 20.2 4 16.5 4 12V6l8-3z"/>','shield-check':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>','sliders':'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>','trash':'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>','user':'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>','users':'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 5a3.5 3.5 0 010 7"/><path d="M18 14.5a6 6 0 013.5 5.5"/>','wrench':'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>','x':'<path d="M6 6l12 12M18 6L6 18"/>','x-circle':'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'};
var LOGO_PATHS={};
var LOGO_COLOR={"claude":"#D97757","googlegemini":"#9B8CFF","stripe":"#7A73FF","cloudflare":"#F38020","amazons3":"#FF9900","googlecloud":"#6BA4FF","minio":"#E0566E","modal":"#8CF06A","flydotio":"#9B7BFF","e2b":"#FAFAFA","archil":"#FAFAFA","slack":"#FAFAFA","github":"#FAFAFA","openai":"#FAFAFA","cursor":"#FAFAFA","google":"#FAFAFA","microsoft":"#FAFAFA","ubuntu":"#F38020","python":"#6BA4FF","nodedotjs":"#8CC84B","go":"#5DC9E2","vercel":"#FAFAFA","anthropic":"#FAFAFA"};
var NAV_ITEMS=[['Runs','play-circle','1,284'],['Actions','alert-circle','7'],['Schedules','calendar','9'],['Batches','layers','2'],['Queues','list','6'],['Workers','server','14'],['Sandboxes','box','3']];
var MANAGE_ITEMS=[['Notifications','bell','3'],['Usage & billing','credit-card',''],['Settings','sliders','']];
var NAV_ALIAS={runs:'Runs',actions:'Actions',approvals:'Actions',schedules:'Schedules',batches:'Batches',queues:'Queues',customers:'Queues',fair:'Queues',workers:'Workers',sandboxes:'Sandboxes',notifications:'Notifications',usage:'Usage & billing','usage & billing':'Usage & billing',settings:'Settings'};
var SETTINGS_TABS=['General','Members','Roles','API keys','Webhooks','AI connections','Approval policies','Storage & files','Audit log','SSO','Data & privacy'];
var SETTINGS_ALIAS={'agent access':'AI connections','compliance':'Data & privacy','incident tools':'General','customer portal':'Data & privacy'};
function T(parent,a,b,c,d,e,f,g,h){
var x,y,str,o,key,size,color;
if(typeof a==='string'){
str=a;x=b;y=c;size=d;var st=e;color=f||'#FAFAFA';o=g||{};if(typeof str!=='string'){throw new Error('T14 bad str '+typeof str+' '+String(str)+' a='+String(a)+' b='+String(b));}
key=normStyle(st);
var t=figma.createText();parent.appendChild(t);
t.fontName=fontFor(key);size=clampSize(size);t.fontSize=size;t.characters=str;
t.fills=[paint(color)];
var lsPx=o.ls?Math.min(0.8,Math.round(size*(o.ls/100)*10)/10):undefined;
if(lsPx)t.letterSpacing={value:lsPx,unit:'PIXELS'};
var lhPx=o.lh?Math.round(size*(o.lh/100)):Math.round(size*1.35);
t.lineHeight={value:lhPx,unit:'PIXELS'};
if(o.opacity!==undefined)t.opacity=o.opacity;
if(o.w!==undefined){t.textAutoResize='NONE';t.resize(o.w,o.h!==undefined?o.h:lhPx);t.textAlignHorizontal=o.align||'LEFT';t.textAlignVertical=o.h!==undefined?'CENTER':'TOP';}
else{t.textAutoResize='WIDTH_AND_HEIGHT';}
t.x=x;t.y=y;return t;
}
x=a;y=b;str=c;o=d||{};
key=o.mono?(o.fw==='m'?'jm':(o.fw==='sb'?'jm':'jr')):normStyle(o.fw);
var tt=figma.createText();parent.appendChild(tt);
tt.fontName=fontFor(key);size=clampSize(o.size||12);tt.fontSize=size;tt.characters=str;
tt.fills=[paint(o.color||C.ink)];
if(o.opacity!==undefined)tt.opacity=o.opacity;
if(o.ls!==undefined)tt.letterSpacing={value:Math.min(0.8,o.ls),unit:'PIXELS'};
var lh=o.lh?Math.round(o.lh):Math.round(size*1.35);
tt.lineHeight={value:lh,unit:'PIXELS'};
if(o.w){tt.resize(o.w,o.h!==undefined?o.h:4);tt.textAutoResize=o.h!==undefined?'NONE':'HEIGHT';tt.x=x;tt.y=y;if(o.align)tt.textAlignHorizontal=o.align;if(o.h!==undefined)tt.textAlignVertical='CENTER';}
else{tt.textAutoResize='WIDTH_AND_HEIGHT';tt.x=x;tt.y=y;}
if(o.name)tt.name=o.name;
return tt;
}
function avatar(parent,x,y,initials,d,o){o=o||{};var c=circle(parent,x,y,d,o.bg||'#1F1F1F',o.border||null);var fs=clampSize(o.size||Math.round(d*0.36));T(parent,x,y+Math.round((d-fs*1.35)/2),initials,{size:fs,fw:'m',color:o.fg||C.ink,w:d,align:'CENTER',lh:Math.round(fs*1.35)});return c;}
function badgeNum(parent,x,y,n,color,label){var txt=label!==undefined?String(label):String(n);var w=Math.max(20,Math.round(txt.length*6.4+10));var c=card(parent,x,y,w,18,{fill:mix(color,C.card,0.18),border:mix(color,C.card,0.4),r:9});var t=T(c,0,0,txt,{size:11,fw:'m',color:color});t.resize(w,18);t.textAutoResize='NONE';t.textAlignHorizontal='CENTER';t.textAlignVertical='CENTER';t.x=0;t.y=0;return c;}
function brandMark(parent,x,y,size,color){var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 48 48" fill="none"><path d="M37 15.5A16 16 0 1 0 37 32.5" stroke="'+color+'" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="24" r="3.4" fill="'+color+'"/></svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='brand/mark';n.fills=[];n.clipsContent=false;return n;}
function btn(parent,x,y,a,b,c,d,e,f2){
var label,o={},fixedW=0,h=32,size=12,iconName=null,variant='secondary',padX;
if(typeof a==='string'){
label=a;o=b||{};fixedW=o.w||0;h=o.h||32;size=o.size||12;iconName=o.icon||null;variant=o.v||'secondary';
} else {
fixedW=a;h=b;label=c;variant=d||'secondary';o=e||{};size=o.size||12;iconName=o.icon||null;
}
size=clampSize(size);if(h>=28&&size<12)size=12;
var lh=Math.round(size*1.35),iconSize=h>=36?16:(h>=28?15:14),gap=6;
padX=o.padX!==undefined?o.padX:(o.pad!==undefined?o.pad:(h>=36?16:14));
var bg,bd,fg;
if(variant==='primary'){bg=C.ink;bd=null;fg='#0A0A0A';}
else if(variant==='dangerSolid'){bg=C.failed;bd=C.failed;fg='#0A0A0A';}
else if(variant==='disabled'){bg='#111111';bd='#1F1F1F';fg='#5E5E5E';}
else if(variant==='ghost'){bg=null;bd=null;fg=C.ink2;}
else if(variant==='danger'){bg='#1A1011';bd='#6E3535';fg=C.failed;}
else if(variant==='active'){bg='#141414';bd=C.strong;fg=C.ink;}
else{bg=o.bg||C.card;bd=o.border||C.strong;fg=o.fg||C.ink;}
var r=o.r===undefined?(h<=32?8:10):o.r;
var f=card(parent,x,y,Math.max(10,fixedW||10),h,{fill:bg,border:bd===null?false:bd,r:r});
f.clipsContent=false;
var ic=iconName?svgIcon(f,iconName,0,0,iconSize,o.iconColor||fg):null;
var t=T(f,0,0,label,{size:size,fw:o.fw||'sb',color:fg,lh:lh});
var cw=(ic?iconSize+gap:0)+t.width;
var w=Math.max(fixedW||0,Math.ceil(cw+padX*2));
f.resize(w,h);
var sx=Math.round((w-cw)/2);
if(ic){ic.x=sx;ic.y=Math.round((h-iconSize)/2);}
t.x=sx+(ic?iconSize+gap:0);t.y=Math.round((h-lh)/2);
f.name='btn/'+label;
return f;
}
async function buildScreens(list){await loadFonts();var page=getDiffPage();await figma.setCurrentPageAsync(page);var result=[];for(var i=0;i<list.length;i++){var s=list[i];var f=newScreen(page,s.name,s.idx*1500);s.fn(f);result.push({name:f.name,id:f.id,x:f.x,y:f.y,w:f.width,h:f.height});}return {page:page.name,count:page.children.length,built:result};}
function callout(parent,x,y,w,h,color,iconName,title,body,o){o=o||{};var f=card(parent,x,y,w,h,{fill:mix(color,C.card,o.tint===undefined?0.09:o.tint),border:mix(color,C.card,0.3),r:o.r===undefined?10:o.r});svgIcon(f,iconName,16,o.iconY||Math.round((h-18)/2),18,color);if(title)T(f,44,o.titleY||(body?10:Math.round((h-16)/2)),title,{size:12,fw:'sb',color:C.ink,lh:16});if(body)T(f,44,o.bodyY||(title?29:14),body,{size:12,color:C.ink2,w:w-64,lh:17});return f;}
function card(parent,x,y,w,h,o){o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=o.fill===null||o.fill===undefined&&o.fill===false?[]:[paint(o.fill||C.card)];if(o.fillOpacity!==undefined)f.opacity=o.fillOpacity;f.cornerRadius=o.r===undefined?10:o.r;if(o.border===false||o.border===null){f.strokes=[];}else{f.strokes=[paint(o.border||C.hair)];f.strokeWeight=o.bw||1;f.strokeAlign='INSIDE';}f.clipsContent=o.clip===undefined?false:o.clip;if(o.shadow){f.effects=[{type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:o.shadow},offset:{x:0,y:16},radius:48,spread:0,visible:true,blendMode:'NORMAL'}];}if(o.name)f.name=o.name;return f;}
function checkbox(parent,x,y,checked,o){var d=16;var f=card(parent,x,y,d,d,{fill:checked?C.ink:C.sunken,border:checked?C.ink:C.strong,r:4});if(checked)svgIcon(f,'check',2,2,12,'#0A0A0A');return f;}
function chip(parent,x,y,label,colorOrKey,iconName,o){
o=o||{};
var color=colorOrKey;
if(typeof colorOrKey!=='string'||colorOrKey.charAt(0)!=='#'){var st=statusDef(colorOrKey);color=st.c;if(!iconName)iconName=st.icon;}
var h=o.h||24,size=clampSize(o.size||11),lh=o.lh?Math.round(o.lh):Math.round(size*1.35),fw=o.fw||'sb',iconSize=o.iconSize||14,gap=o.gap!==undefined?o.gap:6;
var padX=o.padX!==undefined?o.padX:(o.pad!==undefined?o.pad:(iconName?10:9));
var base=o.bg||C.card;
var f=card(parent,x,y,10,h,{fill:o.fill||mix(color,base,0.13),border:o.border||mix(color,base,0.34),r:h/2});
f.clipsContent=false;
var ic=iconName?svgIcon(f,iconName,0,0,iconSize,color):null;
var t=T(f,0,0,label,{size:size,fw:fw,color:color,lh:lh});
var tw=t.width,contentW=(ic?iconSize+gap:0)+tw;
var w=o.w?Math.max(o.w,Math.ceil(contentW+padX*2)):Math.ceil(contentW+padX*2);
f.resize(w,h);
var startX=Math.round((w-contentW)/2);
if(ic){ic.x=startX;ic.y=Math.round((h-iconSize)/2);}
t.x=startX+(ic?iconSize+gap:0);t.y=Math.round((h-lh)/2);
f.name='chip/'+label;
return f;
}
function circle(parent,x,y,d,fill,stroke,bw){var e=figma.createEllipse();parent.appendChild(e);e.x=x;e.y=y;e.resize(d,d);e.fills=fill?[paint(fill)]:[];if(stroke){e.strokes=[paint(stroke)];e.strokeWeight=bw||1;e.strokeAlign='INSIDE';}else e.strokes=[];return e;}
function clampSize(s){s=s||12;if(s<11)return 11;if(s<12)return 12;if(s<13)return 13;if(s<14)return 14;if(s<15)return 15;if(s<16)return 16;if(s<18)return 18;if(s<20)return 20;if(s<24)return 24;return s;}
function col(c){if(!c)return '#FAFAFA';return c.charAt(0)==='#'?c:'#'+c;}
function crumbIcon(label){var l=String(label).toLowerCase();var map={runs:'play-circle',actions:'alert-circle',approvals:'shield-check',schedules:'calendar',batches:'layers',queues:'list',customers:'building',workers:'server',sandboxes:'box',settings:'sliders','usage & billing':'credit-card','ai connections':'message','approval policies':'shield-check','storage & files':'hard-drive','storage & artifacts':'hard-drive','customer portal':'globe','share link':'share','spend controls':'credit-card','spend limits':'credit-card','usage ledger':'credit-card','agent access':'shield-check','incident tools':'wrench','compliance':'shield-check','data freshness':'refresh','replay':'refresh','replay history':'history','batch results':'layers','schedule':'calendar','data status':'pulse'};return map[l]||null;}
function dot(parent,x,y,size,color){return ellipse(parent,x,y,size,size,color);}
function ellipse(parent,x,y,w,h,fillHex,strokeHex,sw){var n=figma.createEllipse();n.resize(w,h);n.fills=fillHex?[paint(fillHex)]:[];if(strokeHex){n.strokes=[paint(strokeHex)];n.strokeWeight=sw||1;n.strokeAlign='INSIDE';}parent.appendChild(n);n.x=x;n.y=y;return n;}
function fontFor(key){if(key==='jb')return {family:'JetBrains Mono',style:'Bold'};if(key==='jm')return FONT.jm;if(key==='jr')return FONT.jr;return FONT[key]||FONT.r;}
function frame(parent,name,x,y,w,h,fillHex,r,strokeHex,sw,clip){var f=figma.createFrame();f.name=name||'Frame';f.resize(w,h);f.fills=fillHex?[paint(fillHex)]:[];if(r)f.cornerRadius=r;if(strokeHex){f.strokes=[paint(strokeHex)];f.strokeWeight=sw||1;f.strokeAlign='INSIDE';}f.clipsContent=clip===undefined?true:clip;parent.appendChild(f);f.x=x;f.y=y;return f;}
function getDiffPage(){var p=null;var all=figma.root.children;for(var i=0;i<all.length;i++){if(all[i].name==='13 - Differentiators A')p=all[i];}if(!p){p=figma.createPage();p.name='13 - Differentiators A';}return p;}
function header(f,title,subtitle,actions,opts){
opts=opts||{};
if(opts.back){var bt=T(f,236,64,'← '+opts.back,{size:12,fw:'m',color:C.ink2});}
T(f,236,64,title,{size:24,fw:'sb',color:C.ink,ls:-0.4,lh:32});
if(subtitle)T(f,236,99,subtitle,{size:13,color:C.muted,lh:18});
if(actions&&actions.length){var right=1412;for(var j=actions.length-1;j>=0;j--){var a=actions[j];var bf=btn(f,0,66,a.label,{w:a.w||120,h:32,size:12,v:a.variant||a.v||'secondary',icon:a.icon});bf.x=right-bf.width;right-=bf.width+8;}}
return 124;
}
function hex(h){if(typeof h!=='string')return {r:0,g:0,b:0};h=h.replace('#','');if(h.length===3){h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];}return {r:parseInt(h.substring(0,2),16)/255,g:parseInt(h.substring(2,4),16)/255,b:parseInt(h.substring(4,6),16)/255};}
function hline(parent,x,y,w,color){return rect(parent,x,y,w,1,color||C.hair);}
function icon(parent,name,x,y,size,color,sw){return svgIcon(parent,name,x,y,size,color||C.ink2);}
function iconBtn(parent,x,y,name,o){o=o||{};var size=o.size||32;var ic=o.iconSize||16;var state=o.state||'idle';var fill=state==='active'?'#1A1A1A':(state==='hover'?'#141414':(o.fill||null));var border=state==='active'?C.strong:(state==='hover'?'#242424':(o.border||false));var f=card(parent,x,y,size,size,{fill:fill,border:border,r:o.r===undefined?8:o.r});svgIcon(f,name,Math.round((size-ic)/2),Math.round((size-ic)/2),ic,state==='idle'?(o.color||C.ink2):C.ink);f.name='iconbtn/'+name;return f;}
function input(parent,x,y,w,a,b,c,d){
var val,h=34,o={};
if(typeof a==='number'){
h=a;val=String(b);o=c||{};
} else { val=a;o=b||{};h=o.h||34; }
var size=clampSize(o.size||12),lh=Math.round(size*1.35);
var fill=o.fill||C.sunken;var border=o.border||C.strong;if(o.focus)border=o.focusColor||C.focus;
var f=card(parent,x,y,w,h,{fill:fill,border:border,r:o.r||8});
if(o.focus){var ring=card(parent,x-3,y-3,w+6,h+6,{fill:null,border:o.focusColor||C.focus,r:(o.r||8)+3});ring.opacity=0.45;ring.name='Focus ring';}
var tx=12;
if(o.icon){svgIcon(f,o.icon,10,Math.round((h-15)/2),15,o.iconColor||C.muted);tx=32;}
var t=T(f,tx,Math.round((h-lh)/2),val,{size:size,mono:!!o.mono,color:o.placeholder?C.muted:(o.color||C.ink),lh:lh});
if(o.right){var rt=T(f,0,Math.round((h-15)/2),o.right,{size:11,mono:!!o.rightMono,color:C.muted,lh:15});rt.resize(o.rightW||40,15);rt.textAutoResize='NONE';rt.textAlignHorizontal='RIGHT';rt.x=w-12-(o.rightW||40);}
if(o.chevron)svgIcon(f,'chevron-down',w-25,Math.round((h-14)/2),14,C.muted);
if(o.caret)rect(f,tx+Math.round(t.width)+3,Math.round(h/2)-7,1.5,14,o.focusColor||C.focus);
f.name='input';
return f;
}
function kbd(parent,x,y,label){var w=Math.max(22,label.length*6.5+12);var f=card(parent,x,y,w,20,{fill:'#141414',border:C.strong,r:5});var t=T(f,0,0,label,{size:11,mono:true,color:C.ink2});t.resize(w,20);t.textAutoResize='NONE';t.textAlignHorizontal='CENTER';t.textAlignVertical='CENTER';t.x=0;t.y=0;f.name='kbd/'+label;return f;}
function label(parent,str,x,y){return T(parent,str,x,y,12,'Semi Bold',C.ink2);}
async function loadFonts(){var all=[FONT.r,FONT.m,FONT.sb,FONT.b,FONT.jr,FONT.jm];for(var i=0;i<all.length;i++){try{await figma.loadFontAsync(all[i]);}catch(e){}}}
function metric(root,x,y,w,label,value,sub,o){o=o||{};var f=card(root,x,y,w,o.h||80,{fill:C.card,border:C.hair,r:10});T(f,16,12,label,{size:11,fw:'m',color:C.muted,lh:14});T(f,16,30,value,{size:22,fw:'sb',color:C.ink,ls:-0.3,lh:26});if(sub)T(f,16,60,sub,{size:11,color:C.muted,lh:14});return f;}
function mix(a,b,t){var ca=hex(a),cb=hex(b);var la=0.2126*ca.r+0.7152*ca.g+0.0722*ca.b,lb=0.2126*cb.r+0.7152*cb.g+0.0722*cb.b;var wa=la<lb?(1-t):t;return '#'+[ca.r*wa+cb.r*(1-wa),ca.g*wa+cb.g*(1-wa),ca.b*wa+cb.b*(1-wa)].map(function(v){var s=Math.round(Math.max(0,Math.min(1,v))*255).toString(16);return s.length<2?'0'+s:s;}).join('');}
function navRowV3(s,label,iconName,count,y,active){var f=card(s,8,y,196,32,{fill:active?'#121212':null,border:active?'#242424':false,r:8});if(active)rect(f,0,9,2,14,C.ink);svgIcon(f,iconName,12,Math.round((32-15)/2),15,active?C.ink:C.muted);T(f,38,Math.round((32-16)/2),label,{size:12,fw:active?'m':'r',color:active?C.ink:C.ink2,lh:16});if(count){var t=T(f,0,Math.round((32-15)/2),count,{size:11,mono:true,color:active?C.ink2:C.muted,lh:15});t.resize(180,15);t.textAutoResize='NONE';t.textAlignHorizontal='RIGHT';t.x=0;t.y=Math.round((32-15)/2);}f.name='nav/'+label;return f;}
function newScreen(page,name,x){var old=page.children.filter(function(c){return c.name===name;});for(var i=0;i<old.length;i++)old[i].remove();var f=figma.createFrame();page.appendChild(f);f.name=name;f.resize(1440,900);f.x=x;f.y=0;f.fills=[{type:'SOLID',color:hex(C.bg)}];f.clipsContent=true;return f;}
function normNav(active){if(!active)return '';if(NAV_ALIAS[String(active).toLowerCase()])return NAV_ALIAS[String(active).toLowerCase()];return active;}
function normStyle(style){if(!style)return 'r';var s=String(style).toLowerCase();if(s.indexOf('mono')>=0)return s.indexOf('medium')>=0?'jm':(s.indexOf('bold')>=0?'jb':'jr');if(s.indexOf('semi')>=0)return 'sb';if(s.indexOf('bold')>=0)return 'b';if(s.indexOf('medium')>=0)return 'm';return 'r';}
function pInput(parent,x,y,w,val,o){o=o||{};o.fill=o.fill||'#FFFFFF';o.border=o.border||P.strong;o.color=o.color||P.ink;if(o.focusColor===undefined)o.focusColor=P.focus;return input(parent,x,y,w,val,o);}
function pMetric(parent,x,y,w,h,label,value,sub,iconName,iconColor){var f=card(parent,x,y,w,h,{fill:P.card,border:P.hair,r:10});T(f,16,14,label,{size:12,fw:'m',color:P.muted,lh:15});T(f,16,34,value,{size:24,fw:'sb',color:P.ink,ls:-0.4,lh:28});if(sub)T(f,16,68,sub,{size:11,color:P.muted,lh:14});if(iconName){circle(f,w-16-34,14,34,P.sunken,P.hair,1);svgIcon(f,iconName,w-16-34+9,23,16,iconColor||P.ink2);}return f;}
function pageHead(root,title,sub,o){o=o||{};T(root,236,64,title,{size:24,fw:'sb',color:C.ink,ls:-0.4,lh:32});if(sub)T(root,236,99,sub,{size:13,color:C.muted,w:o.subW||860,lh:18});}
function paint(h,opacity){return {type:'SOLID',color:hex(h),opacity:opacity===undefined?1:opacity};}
function pbtn(parent,x,y,label,o){o=o||{};var h=o.h||32;var variant=o.v||'secondary';var bg=variant==='primary'?P.ink:(variant==='ghost'?null:P.card);var bd=variant==='primary'?P.ink:(variant==='ghost'?null:P.strong);var fg=variant==='primary'?'#FFFFFF':(o.fg||P.ink);var f=btn(parent,x,y,label,{w:o.w||0,h:h,size:o.size||12,v:variant,icon:o.icon,pad:o.pad});f.fills=bg?[paint(bg)]:[];if(bd){f.strokes=[paint(bd)];}else f.strokes=[];for(var i=0;i<f.children.length;i++){var ch=f.children[i];if(ch.type==='TEXT')ch.fills=[paint(fg)];else if(ch.type==='FRAME'||ch.type==='GROUP'){for(var j=0;j<ch.children.length;j++){}}}
(function rec(n){if(n.type==='VECTOR'||n.type==='LINE'){n.strokes=[paint(fg)];}if(n.children)for(var k=0;k<n.children.length;k++)rec(n.children[k]);})(f);
return f;}
function pchip(parent,x,y,label,color,iconName,o){o=o||{};o.bg=P.card;return chip(parent,x,y,label,color,iconName,o);}
function portalShell(root,active){
card(root,0,0,1440,72,{fill:P.card,border:false,r:0});
hline(root,0,71,1440,P.hair);
brandMark(root,32,25,22,P.ink);
T(root,60,24,'cadelora',{size:16,fw:'b',color:P.ink,ls:-0.4,lh:20});
vline(root,158,24,24,P.hair);
circle(root,174,25,22,P.sunken,P.hair,1);
T(root,174,30,'A',{size:11,fw:'b',color:P.ink,w:22,align:'CENTER',lh:14});
T(root,206,15,'Acme',{size:12,fw:'sb',color:P.ink,lh:16});
T(root,206,31,'Customer portal',{size:11,color:P.muted,lh:14});
var nav=['Home','Runs','Files','Support'];
var x=520;
for(var i=0;i<nav.length;i++){
var on=nav[i]===active;
var t=T(root,x,28,nav[i],{size:13,fw:on?'sb':'m',color:on?P.ink:P.ink2,lh:16});
if(on)rect(root,x,68,Math.round(t.width),2,P.ink);
x+=Math.round(t.width)+30;
}
svgIcon(root,'message',1210,29,15,P.ink2);
T(root,1231,27,'Contact support',{size:12,fw:'m',color:P.ink2,lh:16});
avatar(root,1380,22,'AC',28,{bg:P.ink,fg:'#FFFFFF',size:11});
}
function progress(parent,x,y,w,h,pct,color,track){card(parent,x,y,w,h,{fill:track||'#242424',border:false,r:h/2});if(pct>0)card(parent,x,y,Math.max(h,Math.round(w*pct)),h,{fill:color||C.ink,border:false,r:h/2});}
function radio(parent,x,y,checked,o){var d=16;var f=card(parent,x,y,d,d,{fill:checked?C.ink:C.sunken,border:checked?C.ink:C.strong,r:8});if(checked)circle(f,4,4,8,'#0A0A0A');return f;}
function rect(parent,x,y,w,h,fill,o,r2,s2){var strokeHex=null,sw=1;if(typeof o==='number'){var rr=o;strokeHex=r2;sw=s2||1;o={r:rr,border:strokeHex};}o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=fill?[paint(fill)]:[];if(o.border){f.strokes=[paint(o.border)];f.strokeWeight=o.bw||1;f.strokeAlign='INSIDE';}if(o.r!==undefined)f.cornerRadius=o.r;if(o.opacity!==undefined)f.opacity=o.opacity;f.clipsContent=false;if(o.name)f.name=o.name;return f;}
function screen(page,name,index){var old=page.children.filter(function(c){return c.name===name;});for(var i=0;i<old.length;i++)old[i].remove();var f=frame(page,name,index*1500,0,1440,900,C.bg,0,null,0,true);return f;}
function scrim(root,op){var f=rect(root,0,0,1440,900,'#000000');f.opacity=op===undefined?0.74:op;f.name='Scrim';return f;}
function settingsTabs(root,active,y,x,w){
y=y===undefined?122:y;x=x===undefined?236:x;w=w===undefined?1176:w;
active=SETTINGS_ALIAS[String(active).toLowerCase()]||active;
var cx=x;
for(var i=0;i<SETTINGS_TABS.length;i++){
var lab=SETTINGS_TABS[i];var on=lab===active;
var t=T(root,cx,y,lab,{size:12,fw:on?'sb':'m',color:on?C.ink:C.muted,lh:16});
if(on)rect(root,cx,y+23,Math.round(t.width),2,C.ink);
cx+=Math.round(t.width)+18;
}
hline(root,x,y+25,w,C.hair);
return y+44;
}
function sidebar(root,active){
active=normNav(active);
var s=card(root,0,0,212,900,{fill:C.sunken,border:false,r:0});
vline(s,211,0,900,C.hair);
brandMark(s,16,17,22,C.ink);
T(s,45,18,'cadelora',{size:16,fw:'b',color:C.ink,ls:-0.4,lh:20});
svgIcon(s,'chevrons-up-down',180,22,13,'#6E6E6E');
hline(s,0,55,212,C.hair);
T(s,20,74,'Workspace',{size:11,fw:'sb',color:C.muted,ls:0.8,lh:14});
var y=94;
for(var i=0;i<NAV_ITEMS.length;i++){var it=NAV_ITEMS[i];navRowV3(s,it[0],it[1],it[2],y,active===it[0]);y+=34;}
T(s,20,y+20,'Manage',{size:11,fw:'sb',color:C.muted,ls:0.8,lh:14});
y+=40;
for(var j=0;j<MANAGE_ITEMS.length;j++){var m=MANAGE_ITEMS[j];navRowV3(s,m[0],m[1],m[2],y,active===m[0]);y+=34;}
hline(s,0,792,212,C.hair);
var fy=806;
var foot=[['Status','pulse',true],['Docs','book',true]];
for(var k=0;k<foot.length;k++){svgIcon(s,foot[k][1],18,fy+6,16,C.ink2);var ft=T(s,44,fy+6,foot[k][0],{size:12,color:C.ink2,lh:16});svgIcon(s,'arrow-up-right',44+Math.round(ft.width)+8,fy+9,11,C.muted);fy+=30;}
svgIcon(s,'moon',18,fy+6,16,C.ink2);
T(s,44,fy+6,'Theme',{size:12,color:C.ink2,lh:16});
var th=T(s,0,fy+6,'Dark',{size:11,color:C.muted,lh:16});th.resize(184,16);th.textAutoResize='NONE';th.textAlignHorizontal='RIGHT';th.x=8;th.y=fy+6;
s.name='Sidebar';
return s;
}
function statusDef(key){var map={success:{c:C.success,icon:'check-circle'},failed:{c:C.failed,icon:'x-circle'},retry:{c:C.retry,icon:'clock'},running:{c:C.running,icon:'play-circle'},unknown:{c:C.unknown,icon:'help-circle'},cancelled:{c:C.cancelled,icon:'minus-circle'},info:{c:C.info,icon:'info'}};return map[key]||map.cancelled;}
function svgIcon(parent,name,x,y,size,color){color=col(color);var p=ICONS[name];if(!p){throw new Error('missing icon '+name);}var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p.replace(/currentColor/g,color)+'</svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='icon/'+name;n.fills=[];n.clipsContent=false;return n;}
function tabsRow(root,x,y,a,b,c,d){
var items,active,o={},w=1176;
if(Array.isArray(a)){items=a;active=b;o=c||{};w=o.w||1176;}
else{w=a;items=b;active=c;}
var cx=x;
for(var i=0;i<items.length;i++){
var it=typeof items[i]==='string'?{label:items[i]}:items[i];
var on=it.label===active;
var t=T(root,cx,y,it.label,{size:12,fw:on?'sb':'m',color:on?C.ink:C.muted,lh:16});
var tw=Math.round(t.width);
if(it.count!==undefined&&it.count!==null&&it.count!==''){
var bd=badgeNum(root,cx+tw+7,y-1,String(it.count),on?C.ink2:C.muted);
tw+=7+bd.width;
}
if(on)rect(root,cx,y+24,tw,2,C.ink);
cx+=tw+24;
}
hline(root,x,y+26,w,C.hair);
return y+48;
}
function toggle(parent,x,y,on,o){o=o||{};var w=36,h=20;var f=card(parent,x,y,w,h,{fill:on?C.ink:C.sunken,border:on?C.ink:C.strong,r:10});circle(f,on?w-17:3,3,14,on?'#0A0A0A':'#8A8A8A');return f;}
function topbar(root,crumb,o){
o=o||{};
var t=card(root,212,0,1228,56,{fill:C.bg,border:false,r:0});
var hl=rect(t,0,0,1228,1,'#FFFFFF');hl.opacity=0.04;
hline(t,0,55,1228,C.hair);
t.name='Topbar';
var ws=card(t,24,10,174,36,{fill:null,border:false,r:8});
ws.name='Workspace switcher';
var wt=card(ws,5,5,26,26,{fill:'#161616',border:'#2C2C2C',r:7});
wt.fills=[{type:'GRADIENT_LINEAR',gradientTransform:[[1,0,0],[0,1,0]],gradientStops:[{position:0,color:{r:hex('#4F6BED').r,g:hex('#4F6BED').g,b:hex('#4F6BED').b,a:1}},{position:1,color:{r:hex('#8B5CF6').r,g:hex('#8B5CF6').g,b:hex('#8B5CF6').b,a:1}}]}];
var wtT=T(wt,0,0,'AP',{size:11,fw:'sb',color:'#FFFFFF'});wtT.resize(26,26);wtT.textAutoResize='NONE';wtT.textAlignHorizontal='CENTER';wtT.textAlignVertical='CENTER';wtT.x=0;wtT.y=0;
T(ws,39,10,'Acme Production',{size:12,fw:'sb',color:C.ink,lh:16});
svgIcon(ws,'chevron-down',154,11,14,C.muted);
vline(t,208,16,24,'#1F1F1F');
var crumbs=crumb||['Runs'];
if(crumbs.length&&typeof crumbs[0]==='string'&&crumbs[0].indexOf('Acme')===0)crumbs=crumbs.slice(1);
if(!crumbs.length)crumbs=['Runs'];
var cx=222;
for(var i=0;i<crumbs.length;i++){
var c=typeof crumbs[i]==='string'?{label:crumbs[i]}:crumbs[i];
var last=i===crumbs.length-1;
var ic=c.icon||(i===0?crumbIcon(c.label):null);
if(ic){svgIcon(t,ic,cx,20.5,15,last?C.ink2:C.muted);cx+=21;}
var ct=T(t,cx,20.5,c.label,{size:c.mono?12:12,fw:last?'sb':'r',color:last?C.ink:C.ink2,mono:!!c.mono,lh:16});
cx+=Math.round(ct.width)+9;
if(!last){svgIcon(t,'chevron-right',cx,22,12,'#4A4A4A');cx+=18;}
if(cx>585)break;
}
var sb=card(t,612,12,284,32,{fill:'#0A0A0A',border:'#1E1E1E',r:8});
sb.name='Search';
svgIcon(sb,'search',10,8.5,15,C.muted);
T(sb,32,8.5,'Search or jump to…',{size:12,color:C.muted,lh:15});
var kk=kbd(sb,240,6,'⌘K');
var ep=card(t,904,12,160,32,{fill:'#0A0A0A',border:'#1E1E1E',r:8});
ep.name='Environment';
circle(ep,8,10,12,C.success).opacity=0.16;circle(ep,11,13,6,C.success);
T(ep,24,8.5,'production',{size:12,fw:'sb',color:C.ink,lh:15});
T(ep,101,9,'US East',{size:11,color:C.muted,lh:14});
svgIcon(ep,'chevron-down',139,9.5,13,C.muted);
iconBtn(t,1070,12,'help-circle',{size:32});
var bb=iconBtn(t,1110,12,'bell',{size:32});
var bdg=card(bb,15,0,18,17,{fill:C.ink,border:'#000000',r:8.5,bw:1.5});
var bt=T(bdg,0,0,'3',{size:11,fw:'b',color:'#0A0A0A'});bt.resize(18,17);bt.textAutoResize='NONE';bt.textAlignHorizontal='CENTER';bt.textAlignVertical='CENTER';bt.x=0;bt.y=0;
vline(t,1154,16,24,'#1F1F1F');
var ab=card(t,1168,12,32,32,{fill:null,border:false,r:9});
var ae=figma.createEllipse();ab.appendChild(ae);ae.x=2;ae.y=2;ae.resize(28,28);
ae.fills=[{type:'GRADIENT_LINEAR',gradientTransform:[[1,0,0],[0,1,0]],gradientStops:[{position:0,color:{r:hex('#5B7CFA').r,g:hex('#5B7CFA').g,b:hex('#5B7CFA').b,a:1}},{position:1,color:{r:hex('#A855F7').r,g:hex('#A855F7').g,b:hex('#A855F7').b,a:1}}]}];
ae.strokes=[paint('#FFFFFF')];ae.strokeWeight=1;ae.strokeAlign='INSIDE';ae.opacity=1;
var at=T(ab,2,2,'MO',{size:11,fw:'sb',color:'#FFFFFF'});at.resize(28,28);at.textAutoResize='NONE';at.textAlignHorizontal='CENTER';at.textAlignVertical='CENTER';at.x=2;at.y=2;
circle(ab,22,22,11,'#000000');circle(ab,23.5,23.5,8,C.success);
return t;
}
function vline(parent,x,y,h,color){return rect(parent,x,y,1,h,color||C.hair);}

function draw116(f) {
  drawRunBackdrop(f);
  scrim(f, 0.62);
  var dx = 980, dw = 460;
  var d = card(f, dx, 0, dw, 900, { fill: C.card, border: false, r: 0, shadow: 0.8 });
  vline(d, 0, 0, 900, C.strong);
  T(d, 24, 22, 'Why this order?', { size: 15, fw: 'b', color: C.ink });
  T(d, 24, 46, 'run_9f3k · payments · 10:42:03', { size: 11, mono: true, color: C.muted });
  svgIcon(d, 'x', dw - 24 - 16, 24, 16, C.muted);
  hline(d, 0, 72, dw, C.hair);
  T(d, 24, 92, 'Turn order at 10:42:03', { size: 11.5, fw: 'sb', color: C.ink });
  T(d, 24, 112, 'Turns are how fair share decides who goes next.', { size: 10.5, color: C.muted });
  var snap = card(d, 24, 140, 412, 192, { fill: C.sunken, border: C.hair, r: 9 });
  var rows = [
    ['Beta Labs', 14, true],
    ['Gamma Studio', 9, false],
    ['Delta Freight', 4, false],
    ['Acme Production', 2, false]
  ];
  for (var i = 0; i < rows.length; i++) {
    var ry = 10 + i * 44;
    if (rows[i][2]) card(snap, 6, ry, 400, 40, { fill: mix(C.success, C.card, 0.08), border: mix(C.success, C.card, 0.3), r: 6 });
    T(snap, 14, ry + 8, rows[i][0], { size: 11.5, fw: rows[i][2] ? 'sb' : 'm', color: C.ink });
    T(snap, 264, ry + 9, String(rows[i][1]), { size: 11, mono: true, color: rows[i][2] ? C.success : C.ink2, w: 44, align: 'RIGHT' });
    if (rows[i][2]) chip(snap, 412 - 14 - 76, ry + 9, 'Next up', C.success, 'check', { size: 9.5, h: 20, pad: 7, bg: C.card });
    rect(snap, 150, ry + 19, 100, 5, '#1F1F1F', { r: 3 });
    rect(snap, 150, ry + 19, Math.round(100 * rows[i][1] / 14), 5, rows[i][2] ? C.success : C.unknown, { r: 3 });
  }
  T(d, 24, 354, 'What happened', { size: 11.5, fw: 'sb', color: C.ink });
  vline(d, 31, 396, 128, C.strong);
  var tl = [
    { y: 382, color: C.muted, title: '10:41:58 · A worker became free', sub: 'Worker w-07 finished its previous run.' },
    { y: 434, color: C.running, title: '10:42:03 · Acme\'s turn came up', sub: 'Acme had waited its full round, so run_9f3k took the free slot.' },
    { y: 498, color: C.success, title: '10:42:03 · Beta moves to the front', sub: 'Beta has waited 12m and has 14 turns saved, so it goes next.' }
  ];
  for (var t = 0; t < tl.length; t++) {
    circle(d, 25, tl[t].y + 3, 12, C.card, tl[t].color, 1.5);
    circle(d, 29, tl[t].y + 7, 4, tl[t].color);
    T(d, 52, tl[t].y, tl[t].title, { size: 11.5, fw: 'sb', color: C.ink });
    T(d, 52, tl[t].y + 19, tl[t].sub, { size: 10.5, color: C.ink2, w: 370, lh: 15 });
  }
  var ex = card(d, 24, 566, 412, 100, { fill: mix(C.unknown, C.card, 0.08), border: mix(C.unknown, C.card, 0.3), r: 9 });
  svgIcon(ex, 'info', 14, 14, 16, C.unknown);
  T(ex, 38, 12, 'How turns work', { size: 11, fw: 'sb', color: C.ink });
  T(ex, 38, 32, 'Each customer earns turns based on weight. Unused turns carry over, and whoever has the most goes next.', { size: 10.5, color: C.ink2, w: 356, lh: 15 });
  btn(d, 24, 686, 'Open fair share', { h: 32, size: 11.5, w: 152, icon: 'arrow-right' });
  T(d, 24, 736, 'Kept for 30 days · this decision was sampled', { size: 10, color: C.muted });
  hline(d, 0, 852, dw, C.hair);
  T(d, 24, 868, 'dsc_4a9f2c · payments · 10:42:03', { size: 10, mono: true, color: C.muted });
}
function drawRunBackdrop(f) {
  sidebar(f, 'Runs');
  topbar(f, ['Acme Production', 'Runs', 'run_9f3k']);
  T(f, 236, 64, '← Runs', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(f, 290, 64, '/', { size: 11.5, color: C.muted });
  T(f, 304, 64, 'run_9f3k', { size: 11.5, mono: true, color: C.muted });
  chip(f, 236, 88, 'Running', C.running, 'loader', { h: 24, size: 10.5 });
  T(f, 314, 92, 'run_9f3k', { size: 14, mono: true, color: C.ink });
  chip(f, 414, 90, 'Attempt 1 of 1', C.unknown, 'clock', { h: 22, size: 10 });
  btn(f, 1412 - 106, 86, 'Cancel run', { h: 32, size: 12, v: 'danger', w: 106 });
  btn(f, 1412 - 106 - 10 - 76, 86, 'Replay', { h: 32, size: 12, w: 76 });
  T(f, 236, 126, 'Task send_refund · Queue payments · Attempt 1 of 1 · Started 12s ago · Worker w-07', { size: 11.5, color: C.muted });
  var stats = [['CREATED', '10:41:58'], ['STARTED', '10:42:03'], ['DURATION', '12s'], ['ATTEMPTS', '1 of 1'], ['QUEUE', 'payments']];
  for (var i = 0; i < stats.length; i++) {
    var sc = card(f, 236 + i * 154, 154, 146, 52, { fill: C.card, border: C.hair, r: 8 });
    T(sc, 12, 9, stats[i][0], { size: 9.5, fw: 'sb', color: C.muted, ls: 0.6 });
    T(sc, 12, 24, stats[i][1], { size: 12, fw: 'm', color: C.ink });
  }
  var at = card(f, 236, 222, 760, 150, { fill: C.card, border: C.hair, r: 10 });
  T(at, 16, 14, 'Attempts', { size: 12, fw: 'sb', color: C.ink });
  T(at, 760 - 16 - 160, 16, 'Running on first attempt', { size: 10.5, color: C.muted, w: 160, align: 'RIGHT' });
  var ar = card(at, 12, 44, 736, 62, { fill: C.sunken, border: C.hair, r: 9 });
  T(ar, 14, 13, 'Attempt 1', { size: 10.5, fw: 'sb', color: C.muted });
  T(ar, 82, 10, 'Running on worker w-07', { size: 12, fw: 'm', color: C.ink });
  T(ar, 82, 29, 'Started 10:41:58 · time limit 30s', { size: 10.5, color: C.muted });
  chip(ar, 736 - 12 - 86, 19, 'Running', C.running, 'loader', { size: 10, h: 22 });
  T(at, 16, 118, '10:42:03  Sent to provider', { size: 10.5, mono: true, color: C.muted });
  var tabs = ['Summary', 'Logs', 'Payload', 'Events', 'Files'];
  var tx = 236;
  for (var t = 0; t < tabs.length; t++) {
    var on = t === 0;
    var tt = T(f, tx, 398, tabs[t], { size: 11.5, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted });
    if (on) rect(f, tx, 418, Math.round(tt.width), 2, C.ink);
    tx += tt.width + 26;
  }
  hline(f, 236, 420, 760, C.hair);
  var res = card(f, 236, 436, 760, 170, { fill: C.card, border: C.hair, r: 10 });
  T(res, 16, 14, 'Result', { size: 12, fw: 'sb', color: C.ink });
  var rf = [['Receipt', 'Pending'], ['Delivered to', 'ada@acme.dev'], ['Provider ref', '—'], ['Files', 'None yet']];
  for (var r = 0; r < rf.length; r++) {
    T(res, 16 + r * 184, 48, rf[r][0], { size: 10, color: C.muted });
    T(res, 16 + r * 184, 66, rf[r][1], { size: 11, color: C.ink2 });
  }
  var log = card(f, 236, 622, 760, 246, { fill: C.card, border: C.hair, r: 10 });
  T(log, 16, 14, 'Output log', { size: 12, fw: 'sb', color: C.ink });
  var lines = ['10:42:03  attempt 1 started on worker w-07', '10:42:03  task send_refund started', '10:42:04  loaded invoice inv_8821', '10:42:04  calling provider refund endpoint…'];
  for (var li = 0; li < lines.length; li++) T(log, 16, 44 + li * 20, lines[li], { size: 10.5, mono: true, color: li === 3 ? C.running : C.ink2 });
  var prov = card(f, 1012, 222, 400, 180, { fill: C.card, border: C.hair, r: 10 });
  T(prov, 14, 14, 'HOW IT STARTED', { size: 9.5, fw: 'sb', color: C.muted, ls: 1 });
  T(prov, 14, 42, 'Trigger', { size: 10, color: C.muted }); T(prov, 14, 56, 'Schedule · Nightly refunds', { size: 11, color: C.ink2 });
  T(prov, 14, 84, 'Requested by', { size: 10, color: C.muted }); T(prov, 14, 98, 'Scheduler', { size: 11, color: C.ink2 });
  T(prov, 14, 126, 'Request ID', { size: 10, color: C.muted }); T(prov, 14, 140, 'idem_2b7d91e0', { size: 11, mono: true, color: C.ink2 });
  var qg = card(f, 1012, 418, 400, 130, { fill: C.card, border: C.hair, r: 10 });
  T(qg, 14, 14, 'USAGE LIMIT', { size: 9.5, fw: 'sb', color: C.muted, ls: 1 });
  T(qg, 14, 42, 'Usage', { size: 10, color: C.muted }); T(qg, 14, 56, '1 run · returned when the run finishes', { size: 11, color: C.ink2 });
  T(qg, 14, 84, 'Spend limit', { size: 10, color: C.muted }); T(qg, 14, 98, '$239.80 of $500 used this month', { size: 11, color: C.ink2 });
}
function fairChrome(f, opts) {
  opts = opts || {};
  sidebar(f, 'Queues');
  topbar(f, ['Acme Production', 'Queues', 'payments']);
  T(f, 236, 64, '← Queues', { size: 11.5, fw: 'sb', color: C.ink2 });
  T(f, 298, 64, '/', { size: 11.5, color: C.muted });
  T(f, 312, 64, 'q_payments', { size: 11.5, mono: true, color: C.muted });
  T(f, 236, 86, 'payments', { size: 20, fw: 'b', color: C.ink, ls: -0.3 });
  chip(f, 352, 88, 'Active', C.success, 'check-circle', { h: 22, size: 10 });
  chip(f, 426, 88, 'Fair share on', C.running, 'scale', { h: 22, size: 10 });
  btn(f, 1412 - 112, 86, 'Edit settings', { h: 32, size: 12, w: 112 });
  btn(f, 1412 - 112 - 10 - 122, 86, 'Pause queue', { h: 32, size: 12, w: 122, icon: 'pause' });
  T(f, 236, 122, '6 workers · 48 slots · updated 2d ago', { size: 11.5, color: C.muted });
  var tabs = ['Overview', 'Fair share', 'Settings'];
  var tx = 236;
  for (var i = 0; i < tabs.length; i++) {
    var on = tabs[i] === 'Fair share';
    var t = T(f, tx, 148, tabs[i], { size: 12, fw: on ? 'm' : 'r', color: on ? C.ink : C.ink2 });
    if (on) rect(f, tx, 171, Math.round(t.width), 2, C.ink);
    tx += t.width + 28;
  }
  hline(f, 236, 173, 1176, C.hair);
  var ex = card(f, 236, 188, 1176, 64, { fill: C.card, border: C.hair, r: 10 });
  circle(ex, 20, 18, 28, C.sunken, C.hair, 1);
  svgIcon(ex, 'scale', 26, 24, 16, C.ink2);
  T(ex, 64, 13, 'Fair share keeps one busy customer from delaying everyone else.', { size: 12, fw: 'sb', color: C.ink });
  T(ex, 64, 34, 'Each customer gets turns based on their weight. No one can take more than their share while others are waiting.', { size: 11, color: C.ink2 });
  T(ex, 932, 25, 'How fair share works →', { size: 10.5, fw: 'm', color: C.ink2, w: 150, align: 'RIGHT' });
  toggle(ex, 1176 - 16 - 36, 22, true);
  T(ex, 1176 - 16 - 36 - 26, 24, 'On', { size: 11, fw: 'm', color: C.ink2 });
  var kpis = [
    ['Customers sharing', '4', '3 active · 1 waiting'],
    ['Largest share', '34%', 'Acme · last 1,000 turns'],
    ['Longest wait', '12m', 'Beta Labs · payments'],
    ['Typical wait', '4m 10s', '95% of runs wait under']
  ];
  for (var k = 0; k < kpis.length; k++) metric(f, 236 + k * 298, 268, 282, kpis[k][0], kpis[k][1], kpis[k][2]);
  var ch = card(f, 236, 360, 760, 232, { fill: C.card, border: C.hair, r: 10 });
  T(ch, 16, 14, 'Share of turns over the last hour', { size: 12.5, fw: 'sb', color: C.ink });
  var legend = [['Acme', C.ink], ['Beta', C.running], ['Gamma', C.retry], ['Delta', C.unknown]];
  var lx = 760 - 16;
  for (var l = legend.length - 1; l >= 0; l--) {
    var lw = legend[l][0].length * 6.2 + 14;
    lx -= lw;
    circle(ch, lx, 20, 6, legend[l][1]);
    T(ch, lx + 10, 16, legend[l][0], { size: 10, color: C.muted });
    lx -= 10;
  }
  var buckets = [
    [32, 30, 22, 16], [35, 29, 21, 15], [33, 31, 20, 16], [31, 33, 21, 15],
    [36, 27, 22, 15], [34, 29, 22, 15], [32, 30, 23, 15], [34, 28, 22, 16]
  ];
  drawStackedChart(ch, 30, 62, 700, 128, buckets);
  var labels = ['-60m', '-50m', '-40m', '-30m', '-20m', '-10m', '-5m', 'now'];
  var bw = Math.round((700 - 28 * 7) / 8);
  for (var b = 0; b < 8; b++) {
    T(ch, 30 + b * (bw + 28), 198, labels[b], { size: 9.5, color: C.muted, w: bw, align: 'CENTER' });
  }
  var dl = card(f, 236, 608, 760, 268, { fill: C.card, border: C.hair, r: 10 });
  T(dl, 16, 14, 'Customers', { size: 12.5, fw: 'sb', color: C.ink });
  T(dl, 760 - 16 - 280, 16, 'Unused turns carry over to the next round', { size: 10.5, color: C.muted, w: 280, align: 'RIGHT' });
  var dHeads = [['CUSTOMER', 16], ['WEIGHT', 208], ['TURNS SAVED', 298], ['RUNS', 390], ['TYPICAL WAIT', 474], ['LAST TURN', 590]];
  for (var dh = 0; dh < dHeads.length; dh++) T(dl, dHeads[dh][1], 48, dHeads[dh][0], { size: 9, fw: 'sb', color: C.muted, ls: 0.8 });
  hline(dl, 0, 66, 760, C.hair);
  var led = [
    ['Acme Production', 'Your workspace', '5', '2', '412', '12s', '10:42:06', false],
    ['Beta Labs', 'External partner', '2', '14', '188', '4m 10s', '10:42:03', true],
    ['Gamma Studio', 'External partner', '3', '9', '240', '48s', '10:42:09', false],
    ['Delta Freight', 'External partner', '1', '4', '92', '1m 02s', '10:42:12', false]
  ];
  for (var r = 0; r < led.length; r++) {
    var ry = 66 + r * 44;
    if (r > 0) hline(dl, 0, ry, 760, C.hair);
    var d = led[r];
    T(dl, 16, ry + 8, d[0], { size: 11.5, fw: 'm', color: C.ink });
    T(dl, 16, ry + 24, d[1], { size: 9.5, color: C.muted });
    card(dl, 208, ry + 9, 54, 26, { fill: C.sunken, border: C.strong, r: 6 });
    T(dl, 208, ry + 14, d[2], { size: 11, fw: 'm', color: C.ink, w: 32, align: 'CENTER' });
    svgIcon(dl, 'chevron-down', 242, ry + 16, 12, C.muted);
    T(dl, 298, ry + 15, d[3], { size: 11, mono: true, color: d[7] ? C.retry : C.ink2 });
    T(dl, 390, ry + 15, d[4], { size: 11, mono: true, color: C.ink2 });
    T(dl, 474, ry + 15, d[5], { size: 11, color: d[7] ? C.retry : C.ink2 });
    T(dl, 590, ry + 15, d[6], { size: 10.5, mono: true, color: C.muted });
    svgIcon(dl, 'chevron-right', 760 - 16 - 12, ry + 17, 12, C.muted);
  }
  T(dl, 16, 66 + 4 * 44 + 8, 'Weight sets each customer\'s share of turns. Changes need a reason and are saved to activity.', { size: 10, color: C.muted });
  var alert = card(f, 1012, 360, 400, 152, { fill: mix(C.retry, C.card, 0.07), border: mix(C.retry, C.card, 0.34), r: 10 });
  svgIcon(alert, 'alert-triangle', 16, 16, 18, C.retry);
  T(alert, 42, 14, 'Beta is waiting', { size: 12.5, fw: 'sb', color: C.ink });
  chip(alert, 400 - 16 - 96, 13, 'Waiting 12m', C.retry, 'clock', { size: 10, h: 22, pad: 8, bg: C.card });
  T(alert, 16, 46, '14 turns saved · typical wait 4m 10s', { size: 11, fw: 'm', color: C.ink2 });
  T(alert, 16, 66, 'Beta has waited 12m while Acme took 3 turns in a row. Lower Acme\'s weight or raise Beta\'s to even it out.', { size: 10.5, color: C.muted, w: 368, lh: 15 });
  btn(alert, 16, 108, 'Open simulator', { h: 30, size: 11.5, w: 128 });
  btn(alert, 154, 108, 'Apply weight', { h: 30, size: 11.5, v: 'primary', w: 114 });
  var nt = card(f, 1012, 524, 400, 164, { fill: C.card, border: C.hair, r: 10 });
  T(nt, 16, 14, 'Next turns', { size: 12.5, fw: 'sb', color: C.ink });
  T(nt, 16, 34, 'Who gets the next free slots', { size: 10.5, color: C.muted });
  chip(nt, 400 - 16 - 48, 13, 'Live', C.running, 'dot', { size: 10, h: 22, pad: 8 });
  var turns = [
    ['1', 'Beta Labs', 'Next in line · 14 turns saved', C.retry],
    ['2', 'Gamma Studio', '9 turns saved', C.ink2],
    ['3', 'Delta Freight', '4 turns saved', C.ink2]
  ];
  for (var n = 0; n < turns.length; n++) {
    var ty = 56 + n * 28;
    circle(nt, 16, ty + 2, 18, C.sunken, C.hair, 1);
    T(nt, 16, ty + 5, turns[n][0], { size: 9.5, fw: 'm', color: C.ink2, w: 18, align: 'CENTER' });
    T(nt, 42, ty + 2, turns[n][1], { size: 11.5, fw: 'm', color: C.ink });
    T(nt, 42, ty + 16, turns[n][2], { size: 10, color: turns[n][3] });
  }
  T(nt, 16, 144, 'A round covers every customer with runs waiting. Next in ~12s.', { size: 9.5, color: C.muted, w: 368 });
  var rp = card(f, 1012, 700, 400, 176, { fill: C.card, border: C.hair, r: 10 });
  T(rp, 16, 14, 'Fair-share report', { size: 12.5, fw: 'sb', color: C.ink });
  T(rp, 16, 34, 'November 2026 · 42,180 turns', { size: 10.5, color: C.muted });
  T(rp, 16, 66, 'Longest wait', { size: 10.5, color: C.muted });
  T(rp, 400 - 16 - 200, 66, '12m 04s · Beta Labs', { size: 10.5, color: C.ink2, w: 200, align: 'RIGHT' });
  T(rp, 16, 88, 'Biggest change', { size: 10.5, color: C.muted });
  T(rp, 400 - 16 - 200, 88, 'Beta · waiting longer', { size: 10.5, color: C.ink2, w: 200, align: 'RIGHT' });
  hline(rp, 16, 114, 368, C.hair);
  btn(rp, 16, 128, 'Open report', { h: 30, size: 11.5, w: 110 });
  T(rp, 138, 136, 'Export CSV', { size: 10.5, fw: 'm', color: C.ink2 });
}
return await buildScreens([{name:"CD-116 · Why this order?",idx:7,fn:draw116}]);