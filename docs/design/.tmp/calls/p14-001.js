var C={bg:'#000000',card:'#0A0A0A',sunken:'#050505',panel:'#0C0C0C',inset:'#111111',hover:'#141414',raised:'#1A1A1A',ink:'#FAFAFA',ink2:'#A6A6A6',muted:'#8A8A8A',disabled:'#5E5E5E',hair:'#1A1A1A',strong:'#2C2C2C',success:'#4CC38A',failed:'#F87171',retry:'#E8B84A',running:'#8FB4E8',unknown:'#A8A0B8',cancelled:'#8A8A8A',info:'#7CB7F5',maintenance:'#C9A6F0',degraded:'#F2A65A',focus:'#8AB4F8'};
var FONT={r:{family:'Inter',style:'Regular'},m:{family:'Inter',style:'Medium'},sb:{family:'Inter',style:'Semi Bold'},b:{family:'Inter',style:'Bold'},jr:{family:'JetBrains Mono',style:'Regular'},jm:{family:'JetBrains Mono',style:'Medium'}};
var ICONS={'alert-circle':'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>','alert-triangle':'<path d="M12 3.5L2.5 20h19L12 3.5z"/><path d="M12 9.5v4.5"/><path d="M12 17.2h.01"/>','arrow-left':'<path d="M19 12H5M11 6l-6 6 6 6"/>','arrow-up-right':'<path d="M7 17L17 7M7 7h10v10"/>','ban':'<circle cx="12" cy="12" r="10"/><path d="M4.93 4.93l14.14 14.14"/>','bell':'<path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9z"/><path d="M10 21h4"/>','book':'<path d="M4 5a2 2 0 012-2h12v16H6a2 2 0 00-2 2V5z"/><path d="M6 19h12"/>','box':'<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>','building':'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01M10 21v-3h4v3"/>','calendar':'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>','check':'<path d="M5 12.5l4.5 4.5L19 7.5"/>','check-circle':'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>','chevron-down':'<path d="M6 9l6 6 6-6"/>','chevron-right':'<path d="M9 18l6-6-6-6"/>','chevrons-up-down':'<path d="M7 15l5 5 5-5M7 9l5-5 5 5"/>','clock':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>','copy':'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>','credit-card':'<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/>','download':'<path d="M12 4v11M7.5 11l4.5 4.5L16.5 11M4 20h16"/>','external':'<path d="M8 16L16 8M9 8h7v7"/>','eye':'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>','globe':'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>','hard-drive':'<path d="M22 12H2M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11zM6 16h.01M10 16h.01"/>','help-circle':'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>','history':'<path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/>','info':'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>','key':'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>','layers':'<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16.5l9 5 9-5"/>','list':'<path d="M8 6h13M8 12h13M8 18h13M3.2 6h.01M3.2 12h.01M3.2 18h.01"/>','lock':'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>','message':'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>','minus-circle':'<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>','moon':'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>','more':'<circle cx="5" cy="12" r="1.5" fill="CURRENT" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="CURRENT" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="CURRENT" stroke="none"/>','play-circle':'<circle cx="12" cy="12" r="9"/><path d="M10 8.4l6 3.6-6 3.6V8.4z"/>','plus':'<path d="M12 5v14M5 12h14"/>','pulse':'<path d="M3 12h4l2.5-6 4 12 2.5-6h5"/>','refresh':'<path d="M20 11a8 8 0 10-2.3 6.3"/><path d="M20 5v6h-6"/>','search':'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>','server':'<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>','share':'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/>','shield':'<path d="M12 3l8 3v6c0 4.5-3.2 8.2-8 9.5C7.2 20.2 4 16.5 4 12V6l8-3z"/>','shield-check':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>','sliders':'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>','terminal':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>','users':'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 5a3.5 3.5 0 010 7"/><path d="M18 14.5a6 6 0 013.5 5.5"/>','wrench':'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>','x':'<path d="M6 6l12 12M18 6L6 18"/>','x-circle':'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>','zap':'<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>'};
var LOGO_PATHS={};
var LOGO_COLOR={"claude":"#D97757","googlegemini":"#9B8CFF","stripe":"#7A73FF","cloudflare":"#F38020","amazons3":"#FF9900","googlecloud":"#6BA4FF","minio":"#E0566E","modal":"#8CF06A","flydotio":"#9B7BFF","e2b":"#FAFAFA","archil":"#FAFAFA","slack":"#FAFAFA","github":"#FAFAFA","openai":"#FAFAFA","cursor":"#FAFAFA","google":"#FAFAFA","microsoft":"#FAFAFA","ubuntu":"#F38020","python":"#6BA4FF","nodedotjs":"#8CC84B","go":"#5DC9E2","vercel":"#FAFAFA","anthropic":"#FAFAFA"};
var NAV_ITEMS=[['Runs','play-circle','1,284'],['Actions','alert-circle','7'],['Schedules','calendar','9'],['Batches','layers','2'],['Queues','list','6'],['Workers','server','14'],['Sandboxes','box','3']];
var MANAGE_ITEMS=[['Notifications','bell','3'],['Usage & billing','credit-card',''],['Settings','sliders','']];
var NAV_ALIAS={runs:'Runs',actions:'Actions',approvals:'Actions',schedules:'Schedules',batches:'Batches',queues:'Queues',customers:'Queues',fair:'Queues',workers:'Workers',sandboxes:'Sandboxes',notifications:'Notifications',usage:'Usage & billing','usage & billing':'Usage & billing',settings:'Settings'};
var SETTINGS_TABS=['General','Members','Roles','API keys','Webhooks','AI connections','Approval policies','Storage & files','Audit log','SSO','Data & privacy'];
var SETTINGS_ALIAS={'agent access':'AI connections','compliance':'Data & privacy','incident tools':'General','customer portal':'Data & privacy'};
function P(parent,str,x,y,w,size,style,color,lh){if(typeof parent==='string'){}return T(parent,str,x,y,clampSize(size),style,color,{w:w,lh:lh||145});}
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
function badgeNum(parent,x,y,n,color,label){var txt=label!==undefined?String(label):String(n);var w=Math.max(20,Math.round(txt.length*6.4+10));var c=card(parent,x,y,w,18,{fill:mix(color,C.card,0.18),border:mix(color,C.card,0.4),r:9});var t=T(c,0,0,txt,{size:11,fw:'m',color:color});t.resize(w,18);t.textAutoResize='NONE';t.textAlignHorizontal='CENTER';t.textAlignVertical='CENTER';t.x=0;t.y=0;return c;}
function bar(parent,x,y,w,h,pct,color,bgHex,r){rect(parent,x,y,w,h,bgHex||'#242424',r===undefined?h/2:r);var fw=Math.max(0,Math.min(w,Math.round(w*pct/100)));if(fw>0)rect(parent,x,y,fw,h,color||C.ink,r===undefined?h/2:r);return fw;}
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
function btnI(parent,x,y,w,h,label,variant,iconName,opts){opts=opts||{};return btn(parent,x,y,label,{w:w,h:h,size:opts.size||12,v:variant,icon:iconName,padX:opts.padX});}
async function buildScreens(list){await loadFonts();var page=getDiffPage();await figma.setCurrentPageAsync(page);var result=[];for(var i=0;i<list.length;i++){var s=list[i];var f=newScreen(page,s.name,s.idx*1500);s.fn(f);result.push({name:f.name,id:f.id,x:f.x,y:f.y,w:f.width,h:f.height});}return {page:page.name,count:page.children.length,built:result};}
function card(parent,x,y,w,h,o){o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=o.fill===null||o.fill===undefined&&o.fill===false?[]:[paint(o.fill||C.card)];if(o.fillOpacity!==undefined)f.opacity=o.fillOpacity;f.cornerRadius=o.r===undefined?10:o.r;if(o.border===false||o.border===null){f.strokes=[];}else{f.strokes=[paint(o.border||C.hair)];f.strokeWeight=o.bw||1;f.strokeAlign='INSIDE';}f.clipsContent=o.clip===undefined?false:o.clip;if(o.shadow){f.effects=[{type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:o.shadow},offset:{x:0,y:16},radius:48,spread:0,visible:true,blendMode:'NORMAL'}];}if(o.name)f.name=o.name;return f;}
function cardBox(parent,name,x,y,w,h,opts){opts=opts||{};var c=frame(parent,name,x,y,w,h,opts.fill||C.card,opts.r===undefined?10:opts.r,opts.stroke||C.hair,1,true);return c;}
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
function donut(parent,x,y,size,segs,thick){var sw=thick||12;var r=40,circ=2*Math.PI*r;var circles='<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="#242424" stroke-width="'+sw+'"/>';var off=0;for(var i=0;i<segs.length;i++){var f=Math.max(0,Math.min(1,segs[i].v));if(f<=0)continue;var len=f*circ;circles+='<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="'+(segs[i].c.charAt(0)==='#'?segs[i].c:'#'+segs[i].c)+'" stroke-width="'+sw+'" stroke-dasharray="'+len.toFixed(2)+' '+circ.toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 50 50)"/>';off+=len;}var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 100 100">'+circles+'</svg>';var n=figma.createNodeFromSvg(svg);n.name='Donut';n.fills=[];parent.appendChild(n);n.x=x;n.y=y;return n;}
function dot(parent,x,y,size,color){return ellipse(parent,x,y,size,size,color);}
function drawerShell(f,x,w,opts){opts=opts||{};var d=frame(f,opts.name||'Drawer',x,0,w,900,C.card,0,null,0,true);rect(d,0,0,1,900,C.strong,0);shadowLeft(d);return d;}
function ellipse(parent,x,y,w,h,fillHex,strokeHex,sw){var n=figma.createEllipse();n.resize(w,h);n.fills=fillHex?[paint(fillHex)]:[];if(strokeHex){n.strokes=[paint(strokeHex)];n.strokeWeight=sw||1;n.strokeAlign='INSIDE';}parent.appendChild(n);n.x=x;n.y=y;return n;}
function fieldLbl(parent,str,x,y){return T(parent,str,x,y,11,'Semi Bold',C.muted,{ls:6});}
function fontFor(key){if(key==='jb')return {family:'JetBrains Mono',style:'Bold'};if(key==='jm')return FONT.jm;if(key==='jr')return FONT.jr;return FONT[key]||FONT.r;}
function frame(parent,name,x,y,w,h,fillHex,r,strokeHex,sw,clip){var f=figma.createFrame();f.name=name||'Frame';f.resize(w,h);f.fills=fillHex?[paint(fillHex)]:[];if(r)f.cornerRadius=r;if(strokeHex){f.strokes=[paint(strokeHex)];f.strokeWeight=sw||1;f.strokeAlign='INSIDE';}f.clipsContent=clip===undefined?true:clip;parent.appendChild(f);f.x=x;f.y=y;return f;}
function fullScrim(f,opacity){return scrim(f,opacity===undefined?0.72:opacity);}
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
function iconButton(parent,x,y,size,iconName,color){return iconBtn(parent,x,y,iconName,{size:size,color:color||C.ink2});}
function inp(parent,x,y,w,h,value,o){return input(parent,x,y,w,value,Object.assign({h:h},o||{}));}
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
function kpi(f,x,y,w,h,value,labelText,valueColor){var c=frame(f,'KPI',x,y,w,h,C.card,10,C.hair,1,true);T(c,value,14,12,22,'Semi Bold',valueColor||C.ink);T(c,labelText,14,42,11,'Regular',C.muted);return c;}
function label(parent,str,x,y){return T(parent,str,x,y,12,'Semi Bold',C.ink2);}
async function loadFonts(){var all=[FONT.r,FONT.m,FONT.sb,FONT.b,FONT.jr,FONT.jm];for(var i=0;i<all.length;i++){try{await figma.loadFontAsync(all[i]);}catch(e){}}}
function miniStat(parent,x,y,w,labelText,value,valueColor){T(parent,labelText,x,y,11,'Semi Bold',C.muted,{ls:4});T(parent,value,x,y+17,13,'Semi Bold',valueColor||C.ink);}
function mix(a,b,t){var ca=hex(a),cb=hex(b);var la=0.2126*ca.r+0.7152*ca.g+0.0722*ca.b,lb=0.2126*cb.r+0.7152*cb.g+0.0722*cb.b;var wa=la<lb?(1-t):t;return '#'+[ca.r*wa+cb.r*(1-wa),ca.g*wa+cb.g*(1-wa),ca.b*wa+cb.b*(1-wa)].map(function(v){var s=Math.round(Math.max(0,Math.min(1,v))*255).toString(16);return s.length<2?'0'+s:s;}).join('');}
function modalShell(f,x,y,w,h,name){var m=frame(f,name||'Modal',x,y,w,h,C.card,14,C.strong,1,true);shadowUp(m);return m;}
function navRowV3(s,label,iconName,count,y,active){var f=card(s,8,y,196,32,{fill:active?'#121212':null,border:active?'#242424':false,r:8});if(active)rect(f,0,9,2,14,C.ink);svgIcon(f,iconName,12,Math.round((32-15)/2),15,active?C.ink:C.muted);T(f,38,Math.round((32-16)/2),label,{size:12,fw:active?'m':'r',color:active?C.ink:C.ink2,lh:16});if(count){var t=T(f,0,Math.round((32-15)/2),count,{size:11,mono:true,color:active?C.ink2:C.muted,lh:15});t.resize(180,15);t.textAutoResize='NONE';t.textAlignHorizontal='RIGHT';t.x=0;t.y=Math.round((32-15)/2);}f.name='nav/'+label;return f;}
function newScreen(page,name,x){var old=page.children.filter(function(c){return c.name===name;});for(var i=0;i<old.length;i++)old[i].remove();var f=figma.createFrame();page.appendChild(f);f.name=name;f.resize(1440,900);f.x=x;f.y=0;f.fills=[{type:'SOLID',color:hex(C.bg)}];f.clipsContent=true;return f;}
function normNav(active){if(!active)return '';if(NAV_ALIAS[String(active).toLowerCase()])return NAV_ALIAS[String(active).toLowerCase()];return active;}
function normStyle(style){if(!style)return 'r';var s=String(style).toLowerCase();if(s.indexOf('mono')>=0)return s.indexOf('medium')>=0?'jm':(s.indexOf('bold')>=0?'jb':'jr');if(s.indexOf('semi')>=0)return 'sb';if(s.indexOf('bold')>=0)return 'b';if(s.indexOf('medium')>=0)return 'm';return 'r';}
function paint(h,opacity){return {type:'SOLID',color:hex(h),opacity:opacity===undefined?1:opacity};}
function progress(parent,x,y,w,h,pct,color,track){card(parent,x,y,w,h,{fill:track||'#242424',border:false,r:h/2});if(pct>0)card(parent,x,y,Math.max(h,Math.round(w*pct)),h,{fill:color||C.ink,border:false,r:h/2});}
function radioDot(parent,x,y,selected,size){var s=size||16;var outer=ellipse(parent,x,y,s,s,selected?C.ink:null,selected?C.ink:C.strong,selected?2:1.5);if(selected)ellipse(parent,x+4,y+4,s-8,s-8,C.card);return outer;}
function rect(parent,x,y,w,h,fill,o,r2,s2){var strokeHex=null,sw=1;if(typeof o==='number'){var rr=o;strokeHex=r2;sw=s2||1;o={r:rr,border:strokeHex};}o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=fill?[paint(fill)]:[];if(o.border){f.strokes=[paint(o.border)];f.strokeWeight=o.bw||1;f.strokeAlign='INSIDE';}if(o.r!==undefined)f.cornerRadius=o.r;if(o.opacity!==undefined)f.opacity=o.opacity;f.clipsContent=false;if(o.name)f.name=o.name;return f;}
function screen(page,name,index){var old=page.children.filter(function(c){return c.name===name;});for(var i=0;i<old.length;i++)old[i].remove();var f=frame(page,name,index*1500,0,1440,900,C.bg,0,null,0,true);return f;}
function scrim(root,op){var f=rect(root,0,0,1440,900,'#000000');f.opacity=op===undefined?0.74:op;f.name='Scrim';return f;}
function seg(parent,x,y,w,h,items,activeIdx){return segmented(parent,x,y,w,h,items,activeIdx,{});}
function segmented(parent,x,y,w,h,options,selected,o){o=o||{};var f=card(parent,x,y,w,h,{fill:C.sunken,border:C.hair,r:o.r||8});var cw=w/options.length;for(var i=0;i<options.length;i++){var on=i===selected;if(on)card(f,i*cw+2,2,cw-4,h-4,{fill:'#1C1C1C',border:C.strong,r:6});var t=T(f,i*cw,0,options[i],{size:clampSize(o.size||12),fw:on?'m':'r',color:on?C.ink:C.muted,lh:16});t.resize(cw,h);t.textAutoResize='NONE';t.textAlignHorizontal='CENTER';t.textAlignVertical='CENTER';t.x=i*cw;t.y=0;}return f;}
function select(parent,x,y,w,h,label,o){o=o||{};return input(parent,x,y,w,label,{h:h,chevron:true,bg:o.bg,icon:o.icon,size:12,color:C.ink});}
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
function settingsTabsB(f,active,y){return settingsTabs(f,active,y===undefined?124:y);}
function shadowLeft(node){node.effects=[{type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:0.78},offset:{x:-28,y:0},radius:64,spread:0,visible:true,blendMode:'NORMAL'}];}
function shadowUp(node){node.effects=[{type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:0.72},offset:{x:0,y:24},radius:60,spread:0,visible:true,blendMode:'NORMAL'}];}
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
function statusDotRow(parent,x,y,color,title,sub,w){circle(parent,x,y+5,6,color);T(parent,title,x+16,y,12,'Semi Bold',C.ink,{w:(w||280)-16,h:18});T(parent,sub,x+16,y+17,11,'Regular',C.muted,{w:(w||280)-16,h:16});}
function stepper(parent,x,y,w,steps,activeIdx){var stepW=Math.floor(w/steps.length);for(var i=0;i<steps.length;i++){var s=steps[i];var cx=x+i*stepW;var done=i<activeIdx,active=i===activeIdx;var c=circle(parent,cx,y,22,done?C.ink:(active?mix(C.card,C.focus,0.18):C.sunken),active?C.focus:(done?C.ink:C.strong),active?2:1);if(done)svgIcon(parent,'check',cx+5,y+5,12,C.card);else{var nt=T(parent,cx,y,String(i+1),{size:11,fw:'sb',color:active?C.focus:C.muted});nt.resize(22,22);nt.textAutoResize='NONE';nt.textAlignHorizontal='CENTER';nt.textAlignVertical='CENTER';nt.x=cx;nt.y=y;}var lbl=T(parent,cx+30,y+3,s,{size:12,fw:active?'sb':'m',color:active?C.ink:(done?C.ink2:C.muted)});if(i<steps.length-1)rect(parent,cx+30+Math.round(lbl.width)+12,y+11,Math.max(8,stepW-42-Math.round(lbl.width)-12),1,done?mix(C.card,C.ink,0.35):C.hair);}}
function svgIcon(parent,name,x,y,size,color){color=col(color);var p=ICONS[name];if(!p){throw new Error('missing icon '+name);}var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p.replace(/currentColor/g,color)+'</svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='icon/'+name;n.fills=[];n.clipsContent=false;return n;}
function tableHeaderRow(f,x,y,w,cols){rect(f,x,y,w,38,C.sunken,0);for(var i=0;i<cols.length;i++){T(f,cols[i][1],x+cols[i][0],y+12,11,'Semi Bold',C.muted,{ls:4});}}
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
function tag(parent,x,y,label,o){o=o||{};var h=o.h||20;var f=card(parent,x,y,10,h,{fill:o.fill||C.sunken,border:o.border||C.hair,r:o.r===undefined?6:o.r});var ic=o.icon?svgIcon(f,o.icon,0,0,12,o.color||C.ink2):null;var t=T(f,0,0,label,{size:clampSize(o.size||11),mono:!!o.mono,fw:'m',color:o.color||C.ink2});var cw=(ic?12+5:0)+t.width;var w=Math.max(o.w||0,Math.ceil(cw+16));f.resize(w,h);var sx=Math.round((w-cw)/2);if(ic){ic.x=sx;ic.y=Math.round((h-12)/2);}t.x=sx+(ic?17:0);t.y=Math.round((h-t.lineHeight.value)/2);f.name='tag/'+label;return f;}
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
var BATCH1 = [
'CD-126 · Billing — Spend limits',
'CD-127 · Create spend limit',
'CD-128 · Usage ledger — Why charged?',
'CD-129 · Schedule — Time changes'
];
function build127(page) {
  var f = screen(page, BATCH1[1], 1);
  paintSpendControls(f);
  fullScrim(f, 0.76);

  var d = drawerShell(f, 920, 520, { name: 'Drawer — Create spend limit' });
  T(d, 'NEW SPEND LIMIT', 24, 20, 10, 'Semi Bold', C.muted, { ls: 6 });
  iconButton(d, 520 - 24 - 28, 18, 28, 'x', C.ink2);
  T(d, 'Create spend limit', 24, 38, 18, 'Bold', C.ink);
  P(d, 'Set a spend limit for a customer, queue, task, or schedule. Running runs always finish.', 24, 68, 456, 12, 'Regular', C.muted, 150);
  hline(d, 0, 112, 520);

  // SCOPE
  fieldLbl(d, 'APPLIES TO', 24, 126);
  inp(d, 24, 144, 472, 36, 'Queue · invoices', { icon: 'layers', chevron: true });
  T(d, 'Acme Production  →  Customer acme  →  Queue invoices', 24, 188, 10.5, 'Regular', C.muted);
  T(d, 'Applies to about 14 runs a day · 2 tasks', 24, 204, 10.5, 'Regular', C.muted);

  // CAP
  fieldLbl(d, 'CAP', 24, 232);
  inp(d, 24, 250, 250, 40, '25,000', { focus: true, mono: true, suffix: 'min' });
  select(d, 284, 250, 212, 40, 'worker-minutes / month', { bg: C.sunken });
  T(d, 'Current use this cycle: 21,600 min (86%). 3,400 min remain before the cap.', 24, 298, 11, 'Regular', C.muted);

  // ACTION AT CAP
  fieldLbl(d, 'AT LIMIT', 24, 324);
  var acts = [
    { t: 'Pause new runs in this queue', s: 'New runs wait until the cycle resets. Running runs finish.', on: true },
    { t: 'Block new runs', s: 'New runs are refused right away with a clear message.', on: false },
    { t: 'Limit to 1 at a time', s: 'Keep the queue moving with one worker instead of stopping.', on: false }
  ];
  for (var i = 0; i < acts.length; i++) {
    var a = acts[i];
    var ay = 342 + i * 66;
    var ac = frame(d, 'Action/' + a.t, 24, ay, 472, 58, a.on ? mix(C.card, C.ink, 0.045) : C.sunken, 9, a.on ? C.focus : C.hair, a.on ? 1.5 : 1, true);
    radioDot(ac, 16, 21, a.on);
    T(ac, a.t, 46, 10, 12, 'Semi Bold', C.ink);
    T(ac, a.s, 46, 29, 10.5, 'Regular', C.muted);
  }

  // Priority floor
  T(d, 'Keep urgent work running', 24, 548, 11.5, 'Semi Bold', C.ink);
  T(d, 'Runs with priority 8 or higher still start at the limit.', 24, 566, 10.5, 'Regular', C.muted);
  toggle(d, 460, 548, true);

  // Alerts
  fieldLbl(d, 'ALERT THRESHOLDS', 24, 600);
  var tx = 24;
  var ths = ['70%', '85%', '95%'];
  for (var j = 0; j < ths.length; j++) {
    var tc = thresholdChip(d, tx, 618, ths[j]);
    tx += tc.width + 8;
  }
  var addT = frame(d, 'Add threshold', tx, 618, 10, 26, C.card, 99, C.strong, 1, true);
  icon(addT, 'plus', 9, 7, 12, C.ink2, 2);
  var at = T(addT, 'Add threshold', 26, 0, 11, 'Medium', C.ink2);
  at.y = (26 - at.height) / 2;
  addT.resize(26 + at.width + 12, 26);
  toggle(d, 24, 660, true);
  T(d, 'Daily spike alert (3× normal usage)', 70, 656, 11.5, 'Semi Bold', C.ink);
  T(d, 'Notifies billing@acme.dev and #ops-alerts.', 70, 674, 10.5, 'Regular', C.muted);

  // Preview
  var pv = frame(d, 'What happens at the limit', 24, 704, 472, 88, C.sunken, 8, C.hair, 1, true);
  T(pv, 'What happens at the limit', 14, 12, 11.5, 'Semi Bold', C.ink);
  T(pv, '86% of limit', 0, 12, 10.5, 'Mono', C.retry, { w: 472 - 14, h: 14, align: 'RIGHT' });
  P(pv, 'New runs in queue invoices wait. Running runs finish. 3,400 minutes remain.', 14, 32, 444, 11, 'Regular', C.ink2, 145);
  bar(pv, 14, 70, 444, 5, 86, C.retry, '1A1A1A');

  // Footer
  hline(d, 0, 828, 520);
  P(d, 'Changes are written to the audit log.', 24, 846, 210, 10.5, 'Regular', C.muted, 140);
  btn(d, 278, 848, 80, 34, 'Cancel', 'default');
  btn(d, 344, 848, 152, 34, 'Create spend limit', 'primary');
}
function paintSpendControls(f) {
  sidebar(f, 'usage');
  topbar(f, ['Acme Production', 'Usage & billing', 'Spend limits']);
  header(f, 'Spend limits', 'Set a limit before the bill arrives. Running runs finish; new work follows your rules.', [
    { label: 'Invoice simulator', variant: 'secondary', w: 132 },
    { label: 'Create spend limit', variant: 'primary', w: 150 }
  ]);
  spendTabs(f, 'Spend limits');

  // Forecast card
  var fc = cardBox(f, 'Forecast card', 236, 176, 576, 126);
  T(fc, 'Forecast · November 2026', 18, 14, 12.5, 'Semi Bold', C.ink);
  chip(fc, 0, 12, 'Overage projected', 'retry', 'alert-triangle', { h: 22 }).x = 576 - 18 - 146;
  T(fc, '182,000 / 150,000 min by Nov 28', 18, 42, 16, 'Bold', C.ink);
  T(fc, '≈ $48 overage', 330, 46, 12.5, 'Semi Bold', C.retry);
  bar(fc, 18, 78, 540, 8, 82.4, C.ink, '1A1A1A');
  rect(fc, 18 + Math.round(540 * 0.824), 78, Math.round(540 * 0.176), 8, C.retry, 4);
  rect(fc, 18 + Math.round(540 * 0.824) - 1, 72, 2, 20, C.strong, 1);
  T(fc, 'cap 150k', 18 + Math.round(540 * 0.824) - 22, 90, 9.5, 'Regular', C.muted);
  T(fc, "At the current rate you'll pass 150k minutes on Nov 22.", 18, 104, 11, 'Regular', C.muted);
  T(fc, 'Simulate invoice →', 0, 104, 11, 'Semi Bold', C.ink, { w: 576 - 18, h: 14, align: 'RIGHT' });

  // Spike card
  var sp = cardBox(f, 'Spike card', 828, 176, 584, 126);
  T(sp, 'Spike detected · 3.1× at 14:20', 18, 14, 12.5, 'Semi Bold', C.ink);
  chip(sp, 0, 12, 'Anomaly', 'retry', 'pulse', { h: 22 }).x = 584 - 18 - 92;
  T(sp, '62% of the spike came from customer acme · invoice.render', 18, 40, 11.5, 'Regular', C.ink2);
  var vals = [6, 8, 7, 10, 9, 12, 11, 14, 10, 13, 16, 12, 18, 14, 11, 22, 36, 28, 15, 12, 9, 8, 7, 6];
  for (var i = 0; i < vals.length; i++) {
    var bh = Math.round(vals[i] * 0.72);
    rect(sp, 18 + i * 11, 104 - bh, 7, bh, i === 16 || i === 17 ? C.retry : '2A2A2A', 2);
  }
  T(sp, '3.1×', 436, 40, 24, 'Bold', C.retry);
  T(sp, 'vs 7-day median', 436, 72, 10, 'Regular', C.muted);
  T(sp, 'View customer usage →', 0, 100, 11, 'Semi Bold', C.ink, { w: 584 - 18, h: 14, align: 'RIGHT' });

  // Policy table
  var tc = cardBox(f, 'Spend limits', 236, 318, 1176, 430);
  T(tc, 'Spend limits', 20, 14, 13, 'Semi Bold', C.ink);
  T(tc, 'Limits apply to worker minutes. If two overlap, the stricter one wins.', 20, 34, 11, 'Regular', C.muted);
  input(tc, 842, 14, 186, 28, 'Search limits…', { placeholder: true, icon: 'search', bg: C.sunken });
  select(tc, 1040, 14, 116, 28, 'All levels', { bg: C.sunken });
  tableHeaderRow(tc, 0, 58, 1176, [[20, 'APPLIES TO'], [430, 'LIMIT'], [590, 'CURRENT USE'], [820, 'AT LIMIT'], [994, 'ALERTS'], [1096, 'OWNER']]);
  var rows = [
    { lvl: 0, name: 'Acme Production', sub: 'Workspace · all queues', cap: '150,000 min / mo', pct: 13, use: '13% · 19,530 min', action: 'Pause new runs', alerts: '70 · 85 · 95%', owner: 'Musa A.', col: C.ink },
    { lvl: 1, name: 'acme', sub: 'Customer · all queues', cap: '$250.00 / mo', pct: 35, use: '35% · $88.40', action: 'Block new runs', alerts: '70 · 90%', owner: 'Lena K.', col: C.ink },
    { lvl: 2, name: 'invoices', sub: 'Queue · 2 tasks', cap: '25,000 min / mo', pct: 86, use: '86% · 21,600 min', action: 'Limit to 1 at a time', alerts: '70 · 85%', owner: 'Lena K.', col: C.retry },
    { lvl: 1, name: 'reports', sub: 'Queue · 3 tasks', cap: '40,000 min / mo', pct: 46, use: '46% · 18,200 min', action: 'Pause new runs', alerts: '85%', owner: 'Diego F.', col: C.ink },
    { lvl: 2, name: 'invoice.render', sub: 'Task · queue invoices', cap: '8,000 min / mo', pct: 99, use: '99% · 7,920 min', action: 'Pause task', alerts: '70 · 90 · 95%', owner: 'Priya R.', col: C.failed },
    { lvl: 1, name: 'nightly-settlement', sub: 'Schedule · queue invoices', cap: '6,000 min / mo', pct: 18, use: '18% · 1,100 min', action: 'Pause new runs', alerts: '85%', owner: 'Priya R.', col: C.ink }
  ];
  for (var r = 0; r < rows.length; r++) {
    var d = rows[r];
    var ry = 96 + r * 50;
    var ix = 20 + d.lvl * 14;
    if (d.lvl > 0) T(tc, '↳', ix - 12, ry, 11, 'Regular', C.muted, { h: 50 });
    T(tc, d.name, ix, ry + 8, 12, 'Semi Bold', d.lvl === 0 ? C.ink : C.ink, { h: 16 });
    T(tc, d.sub, ix, ry + 26, 10.5, 'Regular', C.muted, { h: 14 });
    T(tc, d.cap, 430, ry, 11.5, d.lvl === 0 ? 'Semi Bold' : 'Mono', d.lvl === 0 ? C.ink : C.ink2, { h: 50 });
    bar(tc, 590, ry + 22, 78, 4, d.pct, d.col === C.ink ? C.ink2 : d.col, '1A1A1A');
    T(tc, d.use, 678, ry, 10.5, 'Medium', d.col === C.ink ? C.ink2 : d.col, { h: 50 });
    T(tc, d.action, 820, ry, 11.5, 'Regular', C.ink2, { h: 50 });
    T(tc, d.alerts, 994, ry, 10.5, 'Mono', C.muted, { h: 50 });
    T(tc, d.owner, 1096, ry, 11, 'Regular', C.ink2, { h: 50 });
    icon(tc, 'more', 1142, ry + 18, 15, C.muted, 2);
    if (r < rows.length - 1) hline(tc, 0, ry + 50, 1176);
  }
  hline(tc, 0, 396, 1176);
  T(tc, '6 limits · strictest limit applies · changes are logged', 20, 396, 11, 'Regular', C.muted, { h: 34 });
  T(tc, 'Export usage (CSV) →', 0, 396, 11, 'Semi Bold', C.ink, { w: 1176 - 20, h: 34, align: 'RIGHT' });

  // At-cap banner
  var bc = frame(f, 'At-cap banner', 236, 760, 1176, 76, mix(C.card, C.retry, 0.06), 10, mix(C.card, C.retry, 0.28), 1, true);
  icon(bc, 'alert-triangle', 18, 18, 18, C.retry, 2);
  T(bc, '1 limit reached: invoice.render has used 99% of its 8,000 min', 46, 13, 12, 'Semi Bold', C.ink);
  T(bc, 'New runs wait until the cycle resets. 2 runs already running will finish. Blocked runs appear in Usage.', 46, 34, 11, 'Regular', C.ink2);
  T(bc, 'View blocked runs →', 0, 0, 11.5, 'Semi Bold', C.ink, { w: 1176 - 20, h: 76, align: 'RIGHT' });

  T(f, 'Spend limits, alerts, and the usage ledger are included on every plan. Forecast is on Pro and above.', 236, 850, 11, 'Regular', C.muted);
}
function spendTabs(f, active) {
  return tabsRow(f, 236, 124, 1176, ['Usage', 'Invoices', 'Spend limits', 'Sandbox usage', 'Payment'], active);
}
function thresholdChip(parent, x, y, labelText) {
  var c = frame(parent, 'Threshold/' + labelText, x, y, 10, 26, C.sunken, 99, C.strong, 1, true);
  icon(c, 'check', 9, 7, 12, C.success, 2.6);
  var t = T(c, labelText, 26, 0, 11, 'Semi Bold', C.ink);
  t.y = (26 - t.height) / 2;
  c.resize(26 + t.width + 12, 26);
  return c;
}
await loadFonts(); var page=figma.root.children.find(p=>p.name==='14 - Differentiators B'); if(!page){page=figma.createPage();page.name='14 - Differentiators B';} await figma.setCurrentPageAsync(page); build127(page); return {count:page.children.length, names:page.children.map(c=>c.name)};