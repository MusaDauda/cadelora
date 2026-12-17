// Cadelora Differentiators A (CD-109..CD-125) — shared Figma helpers (Obsidian + Paper)
var C={bg:'#000000',card:'#0A0A0A',sunken:'#050505',ink:'#FAFAFA',ink2:'#A6A6A6',muted:'#7A7A7A',hair:'#1A1A1A',strong:'#2C2C2C',success:'#4CC38A',failed:'#F87171',retry:'#E8B84A',running:'#8FB4E8',unknown:'#A8A0B8',cancelled:'#8A8A8A',focus:'#8AB4F8'};
var P={bg:'#F7F7F5',card:'#FFFFFF',sunken:'#EFEFEC',ink:'#0A0A0A',ink2:'#525252',muted:'#6E6E6E',hair:'#E4E4DF',strong:'#CFCFC8',success:'#1F7840',failed:'#B3261E',retry:'#8A5A00',running:'#2F5FA8',unknown:'#5E5878',cancelled:'#646464',focus:'#0B6EC5'};
var FONT={r:{family:'Inter',style:'Regular'},m:{family:'Inter',style:'Medium'},sb:{family:'Inter',style:'Semi Bold'},b:{family:'Inter',style:'Bold'},jr:{family:'JetBrains Mono',style:'Regular'},jm:{family:'JetBrains Mono',style:'Medium'}};
async function loadFonts(){var all=[FONT.r,FONT.m,FONT.sb,FONT.b,FONT.jr,FONT.jm];for(var i=0;i<all.length;i++){try{await figma.loadFontAsync(all[i]);}catch(e){}}}
function hex(h){h=h.replace('#','');if(h.length===3){h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];}return {r:parseInt(h.substring(0,2),16)/255,g:parseInt(h.substring(2,4),16)/255,b:parseInt(h.substring(4,6),16)/255};}
function mix(a,b,t){var ca=hex(a),cb=hex(b);return '#'+[ca.r*t+cb.r*(1-t),ca.g*t+cb.g*(1-t),ca.b*t+cb.b*(1-t)].map(function(v){var s=Math.round(Math.max(0,Math.min(1,v))*255).toString(16);return s.length<2?'0'+s:s;}).join('');}
var ICONS={
'play-circle':'<circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4V8z"/>',
'calendar':'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
'layers':'<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
'list':'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
'server':'<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 6.5h.01M6 17.5h.01"/>',
'credit-card':'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
'sliders':'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
'pulse':'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
'book':'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
'search':'<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
'bell':'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
'chevron-down':'<path d="M6 9l6 6 6-6"/>',
'chevron-right':'<path d="M9 18l6-6-6-6"/>',
'chevron-left':'<path d="M15 18l-6-6 6-6"/>',
'check':'<path d="M20 6L9 17l-5-5"/>',
'x':'<path d="M18 6L6 18M6 6l12 12"/>',
'alert-triangle':'<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
'alert-circle':'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
'info':'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
'clock':'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
'copy':'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
'external-link':'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14L21 3"/>',
'lock':'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
'eye':'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
'refresh':'<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
'download':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
'upload':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
'filter':'<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
'plus':'<path d="M12 5v14M5 12h14"/>',
'minus':'<path d="M5 12h14"/>',
'more':'<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
'trash':'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
'shield':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
'shield-check':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
'key':'<circle cx="7.5" cy="15.5" r="3.5"/><path d="M10 13l9-9M15 8l3 3M18 5l3 3"/>',
'globe':'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
'mail':'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>',
'users':'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
'user':'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
'webhook':'<path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2"/><path d="M6 17l3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06"/><path d="M12 6l3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8"/>',
'file-text':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
'arrow-right':'<path d="M5 12h14M12 5l7 7-7 7"/>',
'arrow-left':'<path d="M19 12H5M12 19l-7-7 7-7"/>',
'arrow-up-right':'<path d="M7 17L17 7M7 7h10v10"/>',
'sun':'<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
'moon':'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
'terminal':'<path d="M4 17l6-6-6-6M12 19h8"/>',
'command':'<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>',
'pause':'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
'play':'<path d="M5 3l14 9-14 9V3z"/>',
'zap':'<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
'wrench':'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
'check-circle':'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>',
'x-circle':'<circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/>',
'loader':'<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>',
'database':'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
'hard-drive':'<path d="M22 12H2M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11zM6 16h.01M10 16h.01"/>',
'link':'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
'edit':'<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
'send':'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
'message':'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
'box':'<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>',
'archive':'<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
'rotate-ccw':'<path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
'building':'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
'circle':'<circle cx="12" cy="12" r="10"/>',
'dot':'<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>',
'inbox':'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
'history':'<path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/>',
'share':'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/>',
'scale':'<path d="M12 3v18M5 7l7-4 7 4M3 12h6l-3 6-3-6zM15 12h6l-3 6-3-6z"/>',
'git-branch':'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M6 9v6M18 9a9 9 0 0 1-9 9"/>',
'gauge':'<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
'arrow-down':'<path d="M12 5v14M19 12l-7 7-7-7"/>',
'corner-down-right':'<path d="M15 10l5 5-5 5"/><path d="M4 4v7a4 4 0 0 0 4 4h12"/>',
'panel-right':'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/>',
'square-check':'<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'
};
function svgIcon(parent,name,x,y,size,color){var p=ICONS[name]||ICONS.dot;var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p.replace(/currentColor/g,color)+'</svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='icon/'+name;n.fills=[];n.clipsContent=false;return n;}
function brandMark(parent,x,y,size,color){var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 48 48" fill="none"><path d="M37 15.5A16 16 0 1 0 37 32.5" stroke="'+color+'" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="24" r="3.4" fill="'+color+'"/></svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='brand/mark';n.fills=[];n.clipsContent=false;return n;}
function T(parent,x,y,str,o){o=o||{};var t=figma.createText();parent.appendChild(t);var f=o.mono?(o.fw==='m'?FONT.jm:FONT.jr):(FONT[o.fw||'r']);t.fontName=f;t.fontSize=o.size||12;t.characters=str;t.fills=[{type:'SOLID',color:hex(o.color||C.ink)}];if(o.opacity!==undefined)t.opacity=o.opacity;if(o.ls!==undefined)t.letterSpacing={value:o.ls,unit:'PIXELS'};if(o.lh)t.lineHeight={value:o.lh,unit:'PIXELS'};if(o.w){t.resize(o.w,4);t.textAutoResize='HEIGHT';t.x=x;t.y=y;if(o.align)t.textAlignHorizontal=o.align;}else{t.textAutoResize='WIDTH_AND_HEIGHT';t.x=x;t.y=y;}if(o.name)t.name=o.name;return t;}
function card(parent,x,y,w,h,o){o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=o.fill===null?[]:[{type:'SOLID',color:hex(o.fill||C.card)}];if(o.fillOpacity!==undefined)f.opacity=o.fillOpacity;f.cornerRadius=o.r===undefined?10:o.r;if(o.border!==false&&o.border!==null){f.strokes=[{type:'SOLID',color:hex(o.border||C.hair)}];f.strokeWeight=o.bw||1;f.strokeAlign='INSIDE';}else f.strokes=[];f.clipsContent=o.clip===undefined?false:o.clip;if(o.shadow){f.effects=[{type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:o.shadow},offset:{x:0,y:16},radius:48,spread:0,visible:true,blendMode:'NORMAL'}];}if(o.name)f.name=o.name;return f;}
function rect(parent,x,y,w,h,fill,o){o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=fill?[{type:'SOLID',color:hex(fill)}]:[];if(o.border){f.strokes=[{type:'SOLID',color:hex(o.border)}];f.strokeWeight=1;f.strokeAlign='INSIDE';}else f.strokes=[];if(o.r!==undefined)f.cornerRadius=o.r;f.clipsContent=false;if(o.opacity!==undefined)f.opacity=o.opacity;if(o.name)f.name=o.name;return f;}
function hline(parent,x,y,w,color){return rect(parent,x,y,w,1,color||C.hair);}
function vline(parent,x,y,h,color){return rect(parent,x,y,1,h,color||C.hair);}
function circle(parent,x,y,d,fill,stroke,bw){var e=figma.createEllipse();parent.appendChild(e);e.x=x;e.y=y;e.resize(d,d);e.fills=fill?[{type:'SOLID',color:hex(fill)}]:[];if(stroke){e.strokes=[{type:'SOLID',color:hex(stroke)}];e.strokeWeight=bw||1;e.strokeAlign='INSIDE';}else e.strokes=[];return e;}
function chip(parent,x,y,label,color,iconName,o){o=o||{};var h=o.h||22;var pad=o.pad||8;var size=o.size||10.5;var hasIcon=!!iconName;var f=card(parent,x,y,40,h,{fill:mix(color,o.bg||C.card,0.13),border:mix(color,o.bg||C.card,0.34),r:o.r===undefined?h/2:o.r});if(hasIcon)svgIcon(f,iconName,pad,Math.round((h-12)/2),12,color);var t=T(f,hasIcon?pad+15:pad,Math.round((h-size*1.36)/2)-0.5,label,{size:size,fw:'m',color:color});var w=o.w||Math.round(pad*2+t.width+(hasIcon?15:0));f.resize(w,h);return f;}
function chipW(label,size,iconName,pad){size=size||10.5;pad=pad||8;return Math.round(pad*2+label.length*size*0.58+(iconName?15:0));}
function btn(parent,x,y,label,o){o=o||{};var variant=o.v||'secondary';var h=o.h||32;var size=o.size||12;var hasIcon=!!o.icon;var pad=o.pad||14;var bg=variant==='primary'?C.ink:variant==='dangerSolid'?C.failed:variant==='disabled'?'#0D0D0D':variant==='ghost'?null:variant==='danger'?'#0E0808':o.bg||C.card;var bd=variant==='primary'?C.ink:variant==='dangerSolid'?C.failed:variant==='disabled'?C.hair:variant==='ghost'?null:variant==='danger'?mix(C.failed,C.card,0.45):o.border||C.strong;var fg=variant==='primary'?'#0A0A0A':variant==='dangerSolid'?'#1A0505':variant==='disabled'?'#5E5E5E':variant==='danger'?C.failed:o.fg||C.ink;var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(o.w||40,h);f.cornerRadius=o.r===undefined?7:o.r;f.fills=bg?[{type:'SOLID',color:hex(bg)}]:[];if(bd){f.strokes=[{type:'SOLID',color:hex(bd)}];f.strokeWeight=1;f.strokeAlign='INSIDE';}else f.strokes=[];f.clipsContent=false;if(hasIcon)svgIcon(f,o.icon,pad-3,Math.round((h-14)/2),14,fg);var t=T(f,hasIcon?pad+15:pad,Math.round((h-size*1.36)/2)-0.5,label,{size:size,fw:'m',color:fg});if(!o.w)f.resize(Math.round(pad*2+t.width+(hasIcon?18:0)),h);return f;}
function btnW(label,size,iconName,pad){size=size||12;pad=pad||14;return Math.round(label.length*size*0.555+pad*2+(iconName?18:0));}
function input(parent,x,y,w,val,o){o=o||{};var h=o.h||34;if(o.focus){var ring=figma.createFrame();parent.appendChild(ring);ring.x=x-3;ring.y=y-3;ring.resize(w+6,h+6);ring.cornerRadius=(o.r||7)+3;ring.fills=[];ring.strokes=[{type:'SOLID',color:hex(o.focusColor||C.focus)}];ring.strokeWeight=1;ring.strokeAlign='INSIDE';ring.opacity=0.5;}var f=card(parent,x,y,w,h,{fill:o.fill||C.sunken,border:o.focus?(o.focusColor||C.focus):(o.border||C.strong),r:o.r||7});var tx=12;if(o.icon){svgIcon(f,o.icon,10,Math.round((h-14)/2),14,o.iconColor||C.muted);tx=30;}var t=T(f,tx,Math.round((h-(o.size||12)*1.36)/2)-0.5,val,{size:o.size||12,mono:o.mono,color:o.placeholder?C.muted:(o.color||C.ink)});if(o.right){T(f,w-12-(o.rightW||40),Math.round((h-11*1.36)/2)-0.5,o.right,{size:11,mono:o.rightMono,color:C.muted,w:o.rightW||40,align:'RIGHT'});}if(o.chevron)svgIcon(f,'chevron-down',w-24,Math.round((h-14)/2),14,C.muted);if(o.caret){rect(f,tx+t.width+2,Math.round(h/2)-7,1.5,14,o.focusColor||C.focus);}return f;}
function avatar(parent,x,y,initials,d,o){o=o||{};var c=circle(parent,x,y,d,o.bg||'#1F1F1F',o.border||null);T(parent,x,Math.round(y+(d-(o.size||10)*1.36)/2)-0.5,initials,{size:o.size||10,fw:'m',color:o.fg||C.ink,w:d,align:'CENTER'});return c;}
function toggle(parent,x,y,on,o){o=o||{};var w=36,h=20;var f=card(parent,x,y,w,h,{fill:on?C.ink:C.sunken,border:on?C.ink:C.strong,r:10});circle(f,on?w-17:3,3,14,on?'#0A0A0A':'#7A7A7A');return f;}
function checkbox(parent,x,y,checked,o){o=o||{};var d=16;var f=card(parent,x,y,d,d,{fill:checked?C.ink:C.sunken,border:checked?C.ink:C.strong,r:4});if(checked)svgIcon(f,'check',2,2,12,'#0A0A0A');return f;}
function radio(parent,x,y,checked,o){o=o||{};var d=16;var f=card(parent,x,y,d,d,{fill:checked?C.ink:C.sunken,border:checked?C.ink:C.strong,r:8});if(checked)circle(f,4,4,8,'#0A0A0A');return f;}
function kbd(parent,x,y,label){var w=Math.max(20,label.length*6.5+10);var f=card(parent,x,y,w,20,{fill:'#111111',border:C.strong,r:5});T(f,0,3,label,{size:10.5,mono:true,color:C.ink2,w:w,align:'CENTER'});return f;}
function badgeNum(parent,x,y,n,color,label){var txt=label!==undefined?String(label):String(n);var w=label!==undefined?Math.max(18,Math.round(txt.length*5.8+12)):(n>9?22:18);var c=card(parent,x,y,w,18,{fill:mix(color,C.card,0.18),border:mix(color,C.card,0.4),r:9});T(c,0,2,txt,{size:10,fw:'m',color:color,w:w,align:'CENTER'});return c;}
function newScreen(page,name,x){var old=page.children.filter(function(c){return c.name===name;});for(var i=0;i<old.length;i++)old[i].remove();var f=figma.createFrame();page.appendChild(f);f.name=name;f.resize(1440,900);f.x=x;f.y=0;f.fills=[{type:'SOLID',color:hex(C.bg)}];f.clipsContent=true;return f;}

var NAV_PRIMARY=[['Runs','play-circle','1,284'],['Actions','shield-check','7'],['Schedules','calendar','9'],['Batches','layers','2'],['Queues','list','6'],['Workers','server','14']];
var NAV_WORKSPACE=[['Customers','building',''],['Approvals','inbox','3'],['Usage & billing','credit-card',''],['Settings','sliders','']];
function navItem(s,label,icon,count,y,active){var f=card(s,10,y,192,30,{fill:active?'#141414':null,border:active?C.strong:false,r:6});if(active)svgIcon(f,icon,10,8,15,C.ink);else svgIcon(f,icon,10,8,15,'#8A8A8A');T(f,34,6,label,{size:12,fw:active?'m':'r',color:active?C.ink:C.ink2});if(count)T(f,0,8,count,{size:10.5,color:active?C.ink2:C.muted,w:170,align:'RIGHT'});}
function sidebar(root,active){var s=card(root,0,0,212,900,{fill:C.sunken,border:false,r:0});vline(s,211,0,900,C.hair);brandMark(s,16,15,20,C.ink);T(s,42,15,'cadelora',{size:16,fw:'b',color:C.ink,ls:-0.4});var ws=card(s,10,46,192,44,{fill:'#0C0C0C',border:'#1E1E1E',r:8});circle(ws,12,10,22,'#1B1B1B');T(ws,12,14,'A',{size:10,fw:'b',color:C.ink,w:22,align:'CENTER'});T(ws,42,8,'Acme Production',{size:12,fw:'sb',color:C.ink});T(ws,42,24,'us-east-1 · Pro plan',{size:9.5,color:C.muted});svgIcon(ws,'chevron-down',170,15,14,C.muted);var y=104;for(var i=0;i<NAV_PRIMARY.length;i++){navItem(s,NAV_PRIMARY[i][0],NAV_PRIMARY[i][1],NAV_PRIMARY[i][2],y,active===NAV_PRIMARY[i][0]);y+=34;}T(s,24,336,'WORKSPACE',{size:9.5,fw:'sb',color:C.muted,ls:1.1});y=356;for(var j=0;j<NAV_WORKSPACE.length;j++){navItem(s,NAV_WORKSPACE[j][0],NAV_WORKSPACE[j][1],NAV_WORKSPACE[j][2],y,active===NAV_WORKSPACE[j][0]);y+=34;}hline(s,0,792,212,C.hair);var foot=[['Status','pulse'],['Docs','book']];var fy=806;for(var k=0;k<foot.length;k++){svgIcon(s,foot[k][1],18,fy+1,16,C.ink2);T(s,44,fy-1,foot[k][0],{size:12,color:C.ink2});svgIcon(s,'arrow-up-right',44+foot[k][0].length*6.4+8,fy+3,11,C.muted);fy+=30;}svgIcon(s,'sun',18,fy+1,16,C.ink2);T(s,44,fy-1,'Light',{size:12,color:C.ink2});return s;}
function topbar(root,crumb,o){o=o||{};var t=card(root,212,0,1228,46,{fill:C.bg,border:false,r:0});hline(t,0,45,1228,C.hair);var cx=28;for(var i=0;i<crumb.length;i++){var last=i===crumb.length-1;var ct=T(t,cx,15,crumb[i],{size:11.5,fw:last?'m':'r',color:last?C.ink:C.muted});cx+=ct.width+10;if(!last){T(t,cx,15,'/',{size:11.5,color:C.hair});cx+=10;}}var sb=card(t,671,9,316,28,{fill:C.sunken,border:C.hair,r:7});svgIcon(sb,'search',10,7,14,C.muted);T(sb,30,7,'Search runs, queues, workers...',{size:11,color:C.muted});var k=card(sb,282,5,26,18,{fill:'#111111',border:C.strong,r:4});T(k,0,2,'⌘K',{size:9,color:C.ink2,w:26,align:'CENTER'});var env=card(t,1004,11,96,24,{fill:C.card,border:C.hair,r:12});circle(env,10,9,6,C.success);T(env,22,5,'production',{size:10.5,color:C.ink2});svgIcon(env,'chevron-down',74,7,12,C.muted);var bell=card(t,1112,9,28,28,{fill:C.card,border:C.hair,r:7});svgIcon(bell,'bell',6,6,16,C.ink2);circle(bell,18,4,5,C.retry,C.card,1.5);var av=circle(t,1152,10,26,C.ink);T(t,1152,16,'MO',{size:10,fw:'b',color:'#0A0A0A',w:26,align:'CENTER'});return t;}
function pageHead(root,title,sub,o){o=o||{};T(root,236,62,title,{size:20,fw:'b',color:C.ink,ls:-0.3});if(sub)T(root,236,90,sub,{size:12,color:C.muted,w:o.subW||860,lh:17});}
function metric(root,x,y,w,label,value,sub,o){o=o||{};var f=card(root,x,y,w,o.h||80,{fill:C.card,border:C.hair,r:10});T(f,16,12,label,{size:10.5,fw:'m',color:C.muted});T(f,16,28,value,{size:22,fw:'b',color:C.ink,ls:-0.3});if(sub)T(f,16,56,sub,{size:10.5,color:C.muted});return f;}
function callout(parent,x,y,w,h,color,iconName,title,body,o){o=o||{};var f=card(parent,x,y,w,h,{fill:mix(color,C.card,o.tint===undefined?0.09:o.tint),border:mix(color,C.card,0.3),r:o.r===undefined?10:o.r});svgIcon(f,iconName,16,o.iconY||16,18,color);if(title)T(f,44,o.titleY||12,title,{size:12,fw:'sb',color:C.ink});if(body)T(f,44,o.bodyY||(title?30:14),body,{size:11.5,color:C.ink2,w:w-64,lh:17});return f;}
function scrim(root,op){var f=rect(root,0,0,1440,900,'#000000');f.opacity=op===undefined?0.74:op;return f;}
function toast(root,msg,color,iconName,o){o=o||{};var w=o.w||520;var f=card(root,(1440-w)/2,836,w,44,{fill:'#121212',border:C.strong,r:10,shadow:0.5});svgIcon(f,iconName||'alert-circle',16,13,18,color||C.retry);T(f,44,14,msg,{size:12,color:C.ink,w:w-100});if(o.action)T(f,w-84,14,o.action,{size:12,fw:'m',color:C.ink2});return f;}
function tabsRow(root,x,y,items,active,o){o=o||{};var cx=x;var gap=o.gap===undefined?24:o.gap;for(var i=0;i<items.length;i++){var lab=items[i];var on=lab===active;var t=T(root,cx,y,lab,{size:12,fw:on?'m':'r',color:on?C.ink:C.ink2});if(on)rect(root,cx,y+21,Math.round(t.width),2,C.ink);cx+=t.width+gap;}hline(root,x,y+23,o.w||1176,C.hair);return cx;}
function segmented(parent,x,y,w,h,options,selected,o){o=o||{};var f=card(parent,x,y,w,h,{fill:C.sunken,border:C.hair,r:o.r||6});var cw=w/options.length;for(var i=0;i<options.length;i++){var on=i===selected;if(on)card(f,i*cw+2,2,cw-4,h-4,{fill:'#1C1C1C',border:C.strong,r:4});T(f,i*cw,Math.round((h-10.5*1.36)/2)-0.5,options[i],{size:o.size||10.5,fw:on?'m':'r',color:on?C.ink:C.muted,w:cw,align:'CENTER'});}return f;}
function progress(parent,x,y,w,h,pct,color,track){card(parent,x,y,w,h,{fill:track||'#151515',border:false,r:h/2});if(pct>0)card(parent,x,y,Math.max(h,Math.round(w*pct)),h,{fill:color,border:false,r:h/2});}

async function getDiffPage(){var p=null;var all=figma.root.children;for(var i=0;i<all.length;i++){if(all[i].name==='13 - Differentiators A')p=all[i];}if(!p){p=figma.createPage();p.name='13 - Differentiators A';}await figma.setCurrentPageAsync(p);return p;}
async function buildScreens(list){await loadFonts();var page=await getDiffPage();var result=[];for(var i=0;i<list.length;i++){var s=list[i];var f=newScreen(page,s.name,s.idx*1500);s.fn(f);result.push({name:f.name,id:f.id,x:f.x,y:f.y,w:f.width,h:f.height});}return {page:page.name,count:page.children.length,built:result};}
// Portal v3 helpers — Obsidian tokens, senior product scale (body 13-14, titles 24-32, min 11.5)
function pvCard(parent, x, y, w, h, o) {
  o = o || {};
  return card(parent, x, y, w, h, {
    fill: o.fill || C.card,
    border: o.border === undefined ? C.hair : o.border,
    r: o.r === undefined ? 12 : o.r,
    shadow: o.shadow,
    clip: o.clip
  });
}

function pvChip(parent, x, y, label, color, iconName, o) {
  o = o || {};
  var h = o.h || 26;
  var size = o.size || 12;
  var pad = o.pad || 10;
  var bg = o.bg || C.card;
  var hasIcon = !!iconName;
  var f = card(parent, x, y, 10, h, {
    fill: mix(color, bg, 0.13),
    border: mix(color, bg, 0.34),
    r: o.r === undefined ? h / 2 : o.r
  });
  var ix = pad;
  if (hasIcon) {
    svgIcon(f, iconName, ix, Math.round((h - 14) / 2), 14, color);
    ix += 14 + 7;
  }
  var t = T(f, ix, 0, label, { size: size, fw: 'm', color: color });
  t.y = Math.round((h - t.height) / 2);
  f.resize(Math.round(ix + t.width + pad), h);
  return f;
}

function pvBtn(parent, x, y, label, o) {
  o = o || {};
  var h = o.h || 38;
  var size = o.size || 13;
  var pad = o.pad || 16;
  var hasIcon = !!o.icon;
  var variant = o.v || 'secondary';
  var bg = variant === 'primary' ? C.ink : variant === 'danger' ? mix(C.failed, C.card, 0.10) : variant === 'ghost' ? null : (o.bg || '#0D0D0D');
  var bd = variant === 'primary' ? C.ink : variant === 'danger' ? mix(C.failed, C.card, 0.42) : variant === 'ghost' ? null : (o.border || C.strong);
  var fg = variant === 'primary' ? '#0A0A0A' : variant === 'danger' ? C.failed : (o.fg || C.ink);
  var f = card(parent, x, y, o.w || 10, h, {
    fill: bg,
    border: bd,
    r: o.r === undefined ? 8 : o.r
  });
  var ic = o.ic || 16;
  var gap = 8;
  var t = T(f, 0, 0, label, { size: size, fw: 'm', color: fg });
  var contentW = (hasIcon ? ic + gap : 0) + t.width;
  var startX = o.w ? Math.round((o.w - contentW) / 2) : pad;
  if (hasIcon) {
    svgIcon(f, o.icon, startX, Math.round((h - ic) / 2), ic, fg);
    t.x = startX + ic + gap;
  } else {
    t.x = startX;
  }
  t.y = Math.round((h - t.height) / 2);
  if (!o.w) f.resize(Math.round(contentW + pad * 2), h);
  return f;
}

function pvIconBtn(parent, x, y, d, iconName, o) {
  o = o || {};
  var f = card(parent, x, y, d, d, {
    fill: o.fill || C.sunken,
    border: o.border || C.strong,
    r: o.r === undefined ? 8 : o.r
  });
  var s = o.iconSize || 16;
  svgIcon(f, iconName, Math.round((d - s) / 2), Math.round((d - s) / 2), s, o.color || C.ink2);
  return f;
}

function pvInput(parent, x, y, w, val, o) {
  o = o || {};
  var h = o.h || 40;
  var size = o.size || 13.5;
  var f = card(parent, x, y, w, h, {
    fill: o.fill || C.sunken,
    border: o.border || C.strong,
    r: o.r || 8
  });
  var tx = 14;
  if (o.icon) {
    svgIcon(f, o.icon, 13, Math.round((h - 16) / 2), 16, o.iconColor || C.muted);
    tx = 38;
  }
  var t = T(f, tx, 0, val, {
    size: size,
    mono: o.mono,
    color: o.placeholder ? C.muted : (o.color || C.ink)
  });
  t.y = Math.round((h - t.height) / 2);
  if (o.chevron) {
    svgIcon(f, 'chevron-down', w - 28, Math.round((h - 16) / 2), 16, C.muted);
  }
  return f;
}

function pvRadio(parent, x, y, checked) {
  var f = card(parent, x, y, 18, 18, {
    fill: C.sunken,
    border: checked ? C.ink : C.strong,
    r: 9
  });
  if (checked) circle(f, 5, 5, 8, C.ink);
  return f;
}

function pvCheckbox(parent, x, y, checked) {
  var f = card(parent, x, y, 18, 18, {
    fill: checked ? C.ink : C.sunken,
    border: checked ? C.ink : C.strong,
    r: 5
  });
  if (checked) svgIcon(f, 'check', 3, 3, 12, '#0A0A0A');
  return f;
}

function pvToggle(parent, x, y, on) {
  var f = card(parent, x, y, 38, 22, {
    fill: on ? C.ink : C.sunken,
    border: on ? C.ink : C.strong,
    r: 11
  });
  circle(f, on ? 19 : 3, 3, 16, on ? '#0A0A0A' : '#7A7A7A');
  return f;
}

function pvProgress(parent, x, y, w, h, pct, color, track) {
  card(parent, x, y, w, h, { fill: track || '#171717', border: false, r: h / 2 });
  if (pct > 0) card(parent, x, y, Math.max(h, Math.round(w * pct)), h, { fill: color, border: false, r: h / 2 });
}

// 64px portal top bar: brand lockup + divider + customer identity + centered tabs + live pill + support + avatar
function portalHeaderV3(root, active) {
  card(root, 0, 0, 1440, 64, { fill: '#080808', border: false, r: 0 });
  hline(root, 0, 63, 1440, '#1A1A1A');

  brandMark(root, 130, 20, 24, C.ink);
  T(root, 160, 18, 'cadelora', { size: 18, fw: 'b', color: C.ink, ls: -0.5 });
  vline(root, 264, 20, 24, C.hair);
  card(root, 282, 16, 32, 32, { fill: '#151515', border: C.strong, r: 8 });
  T(root, 282, 24, 'A', { size: 14, fw: 'b', color: C.ink, w: 32, align: 'CENTER' });
  T(root, 324, 14, 'Acme', { size: 15, fw: 'sb', color: C.ink });
  T(root, 324, 34, 'Customer portal', { size: 12, color: C.muted });

  var nav = ['Overview', 'Runs', 'Schedules', 'Usage', 'Support'];
  var gap = 32;
  var items = [];
  var total = 0;
  for (var i = 0; i < nav.length; i++) {
    var on = nav[i] === active;
    var t = T(root, 0, 22, nav[i], { size: 14, fw: on ? 'sb' : 'r', color: on ? C.ink : C.ink2 });
    items.push(t);
    total += t.width;
  }
  total += gap * (nav.length - 1);
  var nx = Math.round(704 - total / 2);
  for (var j = 0; j < items.length; j++) {
    items[j].x = nx;
    if (nav[j] === active) {
      rect(root, nx, 60, Math.round(items[j].width), 2, C.ink, { r: 1 });
    }
    nx += items[j].width + gap;
  }

  // right cluster anchored to content right edge 1310
  var av = circle(root, 1278, 16, 32, C.ink);
  T(root, 1278, 24, 'AC', { size: 12, fw: 'b', color: '#0A0A0A', w: 32, align: 'CENTER' });

  var support = pvBtn(root, 0, 14, 'Contact support', { icon: 'message', h: 36, size: 13, pad: 14 });
  support.x = 1266 - support.width;

  var live = card(root, 0, 17, 10, 30, { fill: mix(C.success, C.card, 0.10), border: mix(C.success, C.card, 0.28), r: 15 });
  circle(live, 12, 12, 6, C.success);
  var lt = T(live, 24, 0, 'Updated 12s ago', { size: 12.5, fw: 'm', color: C.success });
  lt.y = Math.round((30 - lt.height) / 2);
  live.resize(Math.round(24 + lt.width + 13), 30);
  live.x = support.x - 12 - live.width;
}

function pvMetricV3(parent, x, y, w, h, label, value, sub, iconName, color, valueSize) {
  var f = pvCard(parent, x, y, w, h);
  T(f, 20, 16, label, { size: 13, fw: 'm', color: C.ink2 });
  circle(f, w - 20 - 36, 14, 36, mix(color, C.card, 0.14), mix(color, C.card, 0.30), 1);
  svgIcon(f, iconName, w - 20 - 36 + 9, 23, 18, color);
  var t = T(f, 20, valueSize > 30 ? 48 : 58, value, { size: valueSize, fw: 'b', color: C.ink, ls: valueSize > 30 ? -1.0 : -0.5 });
  circle(f, 20, h - 30, 6, color);
  T(f, 33, h - 37, sub, { size: 12.5, color: C.muted });
  return f;
}

function pvSectionHead(parent, x, y, title, rightLabel, rightW) {
  T(parent, x, y, title, { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  if (rightLabel) T(parent, parent.width - x - (rightW || 120), y + 2, rightLabel, { size: 12.5, fw: 'm', color: C.ink2, w: rightW || 120, align: 'RIGHT' });
}

function pvFileTile(parent, x, y, d, iconName) {
  var f = card(parent, x, y, d, d, { fill: C.sunken, border: C.hair, r: 8 });
  var s = Math.round(d * 0.47);
  svgIcon(f, iconName, Math.round((d - s) / 2), Math.round((d - s) / 2), s, C.ink2);
  return f;
}
// Batch 3A v3: CD-119 Customer portal — Home, CD-120 Customer portal — Run detail
// 1440x900 · Obsidian · content 130..1310 (1180) · 748/24/408 two-column · filled to y=860

function draw119(f) {
  f.fills = [{ type: 'SOLID', color: hex(C.bg) }];
  portalHeaderV3(f, 'Overview');

  // Page head
  T(f, 130, 92, 'Your work with Acme', { size: 32, fw: 'b', color: C.ink, ls: -0.8 });
  T(f, 130, 138, 'Live status, schedules, and usage for Acme Production.', { size: 14.5, color: C.ink2 });
  var filt = card(f, 1140, 100, 170, 38, { fill: '#0D0D0D', border: C.strong, r: 8 });
  svgIcon(filt, 'calendar', 14, 11, 16, C.muted);
  T(filt, 38, 10, 'Last 24 hours', { size: 13, fw: 'm', color: C.ink });
  svgIcon(filt, 'chevron-down', 170 - 28, 11, 16, C.muted);
  T(f, 1000, 111, 'All times UTC', { size: 12, color: C.muted, w: 124, align: 'RIGHT' });

  // KPI row
  var metrics = [
    ['Running', '2', '2 tasks in progress', 'play-circle', C.running, 38],
    ['Waiting', '5', 'Oldest waiting 3m 12s', 'clock', C.cancelled, 38],
    ['Needs attention', '1', 'One payment step to review', 'alert-circle', C.retry, 38],
    ['Next scheduled run', 'Tonight 02:00', 'Nightly invoices · 8 runs · in 9h', 'calendar', C.running, 27]
  ];
  for (var i = 0; i < metrics.length; i++) {
    pvMetricV3(f, 130 + i * 299, 180, 283, 132, metrics[i][0], metrics[i][1], metrics[i][2], metrics[i][3], metrics[i][4], metrics[i][5]);
  }

  // Recent runs (left, 748 wide)
  var rr = pvCard(f, 130, 332, 748, 356);
  T(rr, 24, 18, 'Recent runs', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(rr, 24, 42, 'Last 24 hours · 12 runs', { size: 12.5, color: C.muted });
  T(rr, 748 - 24 - 110, 21, 'View all runs →', { size: 13, fw: 'm', color: C.ink2, w: 110, align: 'RIGHT' });

  var heads = [['Run', 24, 'LEFT'], ['Task', 160, 'LEFT'], ['Status', 330, 'LEFT'], ['Started', 520, 'LEFT'], ['Cost', 610, 'RIGHT']];
  for (var h = 0; h < heads.length; h++) {
    T(rr, heads[h][1], 74, heads[h][0], { size: 12, fw: 'm', color: C.muted, w: heads[h][2] === 'RIGHT' ? 56 : 120, align: heads[h][2] });
  }
  hline(rr, 0, 96, 748, C.hair);

  var runs = [
    ['run_9f3k', 'send_receipt', 'Succeeded', C.success, 'check-circle', '2h ago', '10:38 UTC', '$0.04'],
    ['run_8d21', 'send_refund', 'Needs attention', C.retry, 'alert-circle', '3h ago', '09:42 UTC', '$0.12'],
    ['run_7a10', 'deliver_webhook', 'Waiting to retry', C.retry, 'refresh', '4h ago', '08:55 UTC', '$0.02'],
    ['run_6e2b', 'generate_report', 'Failed', C.failed, 'x-circle', '5h ago', '07:30 UTC', '$0.18']
  ];
  for (var r = 0; r < runs.length; r++) {
    var ry = 96 + r * 56;
    if (r > 0) hline(rr, 0, ry, 748, C.hair);
    T(rr, 24, ry + 19, runs[r][0], { size: 13, mono: true, color: C.ink });
    T(rr, 160, ry + 19, runs[r][1], { size: 13, mono: true, color: C.ink2 });
    pvChip(rr, 330, ry + 15, runs[r][2], runs[r][3], runs[r][4], { h: 26, size: 12, pad: 10 });
    T(rr, 520, ry + 10, runs[r][5], { size: 13, color: C.ink2 });
    T(rr, 520, ry + 29, runs[r][6], { size: 12, color: C.muted });
    T(rr, 610, ry + 19, runs[r][7], { size: 12.5, mono: true, color: C.ink2, w: 56, align: 'RIGHT' });
    svgIcon(rr, 'chevron-right', 708, ry + 21, 14, C.muted);
  }
  hline(rr, 0, 320, 748, C.hair);
  svgIcon(rr, 'refresh', 24, 335, 13, C.muted);
  T(rr, 43, 332, 'Auto-refreshes every 15s', { size: 12, color: C.muted });
  T(rr, 748 - 24 - 170, 332, 'Showing 4 of 128 runs', { size: 12, color: C.muted, w: 170, align: 'RIGHT' });

  // Recent files (left, bottom)
  var rf = pvCard(f, 130, 700, 748, 160);
  T(rf, 24, 18, 'Recent files', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(rf, 748 - 24 - 140, 21, 'Kept for 30 days', { size: 12.5, color: C.muted, w: 140, align: 'RIGHT' });
  hline(rf, 0, 52, 748, C.hair);
  var files = [
    ['receipt_rcpt_3a9f.pdf', 'Receipt · 84 KB · from run_9f3k · 2h ago'],
    ['invoice_inv_8821.pdf', 'Invoice · 42 KB · from run_8d21 · 3h ago']
  ];
  for (var fi = 0; fi < files.length; fi++) {
    var fy = 52 + fi * 52;
    if (fi > 0) hline(rf, 0, fy, 748, C.hair);
    pvFileTile(rf, 24, fy + 9, 34, 'file-text');
    T(rf, 70, fy + 8, files[fi][0], { size: 13.5, fw: 'sb', color: C.ink });
    T(rf, 70, fy + 27, files[fi][1], { size: 12, color: C.muted });
    var dl = pvBtn(rf, 0, fy + 10, 'Download', { icon: 'download', h: 32, size: 12.5, pad: 12 });
    dl.x = 748 - 24 - dl.width;
  }

  // Right rail — Needs attention
  var alert = pvCard(f, 902, 332, 408, 142, { fill: mix(C.retry, C.card, 0.08), border: mix(C.retry, C.card, 0.32) });
  circle(alert, 20, 18, 32, mix(C.retry, C.card, 0.18), mix(C.retry, C.card, 0.34), 1);
  svgIcon(alert, 'alert-circle', 27, 25, 18, C.retry);
  T(alert, 62, 17, 'One payment step needs a check', { size: 15, fw: 'sb', color: C.ink, ls: -0.2 });
  T(alert, 20, 58, 'A $420.00 refund to Northwind is being confirmed with the provider. We\'ll update this run when we hear back.', { size: 13, color: C.ink2, w: 368, lh: 19 });
  T(alert, 20, 106, 'View run →', { size: 13, fw: 'm', color: C.ink });

  // Right rail — Upcoming
  var up = pvCard(f, 902, 490, 408, 170);
  T(up, 20, 18, 'Upcoming', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(up, 408 - 20 - 116, 21, 'View schedules →', { size: 12.5, fw: 'm', color: C.ink2, w: 116, align: 'RIGHT' });
  pvFileTile(up, 20, 54, 36, 'calendar');
  T(up, 68, 52, 'Nightly invoices', { size: 14, fw: 'sb', color: C.ink });
  T(up, 68, 72, 'Tonight at 02:00 UTC · 8 runs · in 9h', { size: 12.5, color: C.muted });
  hline(up, 68, 102, 320, C.hair);
  pvFileTile(up, 20, 112, 36, 'calendar');
  T(up, 68, 110, 'Weekly payout', { size: 14, fw: 'sb', color: C.ink });
  T(up, 68, 130, 'Thu, Dec 17 at 09:00 UTC · 1 run', { size: 12.5, color: C.muted });

  // Right rail — Usage
  var ul = pvCard(f, 902, 676, 408, 184);
  T(ul, 20, 18, 'Usage this month', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(ul, 408 - 20 - 96, 21, 'View usage →', { size: 12.5, fw: 'm', color: C.ink2, w: 96, align: 'RIGHT' });
  T(ul, 20, 46, '$239.80', { size: 32, fw: 'b', color: C.ink, ls: -0.9 });
  T(ul, 408 - 20 - 80, 58, '48% used', { size: 13, fw: 'm', color: C.ink2, w: 80, align: 'RIGHT' });
  T(ul, 20, 90, 'of $500.00 monthly limit', { size: 12.5, color: C.muted });
  pvProgress(ul, 20, 114, 368, 8, 0.48, C.ink, '#171717');
  T(ul, 20, 134, 'Resets Jan 1', { size: 12, color: C.muted });
  circle(ul, 408 - 20 - 74, 139, 6, C.success);
  T(ul, 408 - 20 - 62, 132, 'On track', { size: 12.5, fw: 'm', color: C.success, w: 62, align: 'RIGHT' });
  T(ul, 20, 154, 'Forecast: about $462.00 by Jan 1', { size: 12.5, color: C.ink2 });
}

function draw120(f) {
  f.fills = [{ type: 'SOLID', color: hex(C.bg) }];
  portalHeaderV3(f, 'Runs');

  // Breadcrumb
  svgIcon(f, 'arrow-left', 130, 89, 15, C.ink2);
  T(f, 151, 88, 'All runs', { size: 13, fw: 'm', color: C.ink2 });
  T(f, 209, 88, '/', { size: 13, color: C.strong });
  T(f, 221, 88, 'run_9f3k', { size: 13, mono: true, color: C.muted });

  // Title block
  var st = pvChip(f, 130, 120, 'Succeeded', C.success, 'check-circle', { h: 30, size: 12.5, pad: 11 });
  T(f, 130 + st.width + 14, 112, 'Send receipt', { size: 32, fw: 'b', color: C.ink, ls: -0.8 });
  T(f, 130, 162, 'Completed in 42s from the Nightly invoices schedule. Invoice inv_8821.', { size: 14, color: C.ink2 });

  var contact = pvBtn(f, 0, 120, 'Contact support', { icon: 'message', h: 40, size: 13.5, pad: 15 });
  contact.x = 1310 - contact.width;
  var share = pvBtn(f, 0, 120, 'Share', { icon: 'share', h: 40, size: 13.5, pad: 16, v: 'primary' });
  share.x = contact.x - 12 - share.width;

  // Stat row
  var stats = [
    ['Task', 'send_receipt', true, 14, 43],
    ['Started', '10:40:11 UTC', false, 15.5, 41],
    ['Finished', '10:40:53 UTC', false, 15.5, 41],
    ['Duration', '42s', false, 24, 36]
  ];
  for (var i = 0; i < stats.length; i++) {
    var sc = pvCard(f, 130 + i * 299, 200, 283, 96);
    T(sc, 20, 16, stats[i][0], { size: 12.5, fw: 'm', color: C.muted });
    T(sc, 20, stats[i][4], stats[i][1], { size: stats[i][3], fw: stats[i][2] ? 'm' : 'sb', mono: stats[i][2], color: C.ink });
    if (i === 3) T(sc, 283 - 20 - 110, 44, 'Attempt 1 of 1', { size: 12.5, color: C.muted, w: 110, align: 'RIGHT' });
  }

  // What happened
  var wh = pvCard(f, 130, 316, 748, 260);
  T(wh, 24, 18, 'What happened', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  var done = pvChip(wh, 0, 15, 'All steps complete', C.success, 'check-circle', { h: 26, size: 12, pad: 10 });
  done.x = 748 - 24 - done.width;
  rect(wh, 123, 68, 2, 136, C.hair, { r: 1 });
  var tl = [
    ['10:40:11', 'Started', 'Your run started from the Nightly invoices schedule.', '1s', false],
    ['10:40:12', 'Loaded invoice', 'Loaded invoice inv_8821 for Acme Production.', '1s', false],
    ['10:40:13', 'Created receipt', 'Generated receipt.pdf (84 KB) and attached it to the run.', '40s', false],
    ['10:40:53', 'Delivered', 'Sent the receipt to ada@acme.dev.', 'Done', true]
  ];
  for (var t = 0; t < tl.length; t++) {
    var ty = 64 + t * 47;
    T(wh, 24, ty + 1, tl[t][0], { size: 12, mono: true, color: C.muted });
    circle(wh, 118, ty + 4, 12, tl[t][4] ? C.success : C.card, C.success, 2);
    T(wh, 146, ty - 2, tl[t][1], { size: 14, fw: 'sb', color: C.ink });
    T(wh, 146, ty + 18, tl[t][2], { size: 13, color: C.ink2, w: 500, lh: 18 });
    T(wh, 748 - 24 - 56, ty + 1, tl[t][3], { size: 12, mono: true, color: tl[t][4] ? C.success : C.muted, w: 56, align: 'RIGHT' });
  }

  // Result
  var rs = pvCard(f, 130, 592, 748, 104);
  T(rs, 24, 16, 'Result', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  var del = pvChip(rs, 0, 13, 'Delivered', C.success, 'check', { h: 26, size: 12, pad: 10 });
  del.x = 748 - 24 - del.width;
  var rf = [
    ['Receipt', 'rcpt_3a9f7', 24, true],
    ['Delivered to', 'ada@acme.dev', 190, false],
    ['Provider reference', 'msg_8821ac', 360, true],
    ['Files', 'receipt.pdf · 84 KB', 552, false]
  ];
  for (var r = 0; r < rf.length; r++) {
    T(rs, rf[r][2], 50, rf[r][0], { size: 12, fw: 'm', color: C.muted });
    T(rs, rf[r][2], 68, rf[r][1], { size: 13.5, mono: rf[r][3], color: C.ink });
  }

  // Logs
  var lg = pvCard(f, 130, 712, 748, 148);
  T(lg, 24, 16, 'Logs', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  var red = pvChip(lg, 0, 13, 'Redacted', C.cancelled, 'lock', { h: 26, size: 12, pad: 10 });
  red.x = 748 - 24 - red.width;
  pvIconBtn(lg, red.x - 10 - 28, 12, 28, 'copy', { r: 7, iconSize: 14 });
  var well = card(lg, 20, 48, 708, 86, { fill: C.sunken, border: C.hair, r: 8 });
  var lines = [
    ['10:40:11', 'task send_receipt started', C.ink2],
    ['10:40:12', 'loaded invoice inv_8821', C.ink2],
    ['10:40:13', 'rendered receipt.pdf (84 KB)', C.ink2],
    ['10:40:53', 'delivered to ada@acme.dev · ok', C.success]
  ];
  for (var li = 0; li < lines.length; li++) {
    T(well, 16, 9 + li * 18, lines[li][0], { size: 12, mono: true, color: C.muted, lh: 18 });
    T(well, 92, 9 + li * 18, lines[li][1], { size: 12, mono: true, color: lines[li][2], lh: 18 });
  }

  // Details
  var dt = pvCard(f, 902, 316, 408, 228);
  T(dt, 20, 18, 'Details', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  var drows = [
    ['Run ID', 'run_9f3k', true],
    ['Task', 'send_receipt', true],
    ['Schedule', 'Nightly invoices', false],
    ['Requested by', 'Schedule', false],
    ['Started', '10:40:11 UTC', false],
    ['Finished', '10:40:53 UTC', false],
    ['Attempts', '1 of 1', false]
  ];
  for (var d = 0; d < drows.length; d++) {
    var dy = 52 + d * 25;
    T(dt, 20, dy, drows[d][0], { size: 12.5, color: C.muted });
    T(dt, 132, dy, drows[d][1], { size: 13, mono: drows[d][2], color: drows[d][2] ? C.ink : C.ink2 });
  }

  // Files
  var ar = pvCard(f, 902, 560, 408, 160);
  T(ar, 20, 18, 'Files', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(ar, 408 - 20 - 60, 22, '2 files', { size: 12, color: C.muted, w: 60, align: 'RIGHT' });
  var afiles = [
    ['receipt.pdf', 'PDF · 84 KB · Receipt'],
    ['invoice_inv_8821.pdf', 'PDF · 42 KB · Invoice']
  ];
  for (var fi = 0; fi < afiles.length; fi++) {
    var fy = 48 + fi * 56;
    if (fi > 0) hline(ar, 20, fy, 368, C.hair);
    pvFileTile(ar, 20, fy + 11, 34, 'file-text');
    T(ar, 66, fy + 9, afiles[fi][0], { size: 13.5, fw: 'sb', color: C.ink });
    T(ar, 66, fy + 28, afiles[fi][1], { size: 12, color: C.muted });
    pvIconBtn(ar, 408 - 20 - 32, fy + 12, 32, 'download', { iconSize: 15 });
  }

  // Need help
  var hp = pvCard(f, 902, 736, 408, 124, { fill: '#0C0C0C' });
  T(hp, 20, 16, 'Need help with this run?', { size: 15, fw: 'sb', color: C.ink, ls: -0.2 });
  T(hp, 20, 39, 'Send us run_9f3k and we\'ll take a look. We usually reply within one business day.', { size: 12.5, color: C.ink2, w: 368, lh: 17 });
  pvBtn(hp, 20, 80, 'Contact support', { icon: 'message', h: 32, size: 12.5, pad: 12, v: 'primary' });
}

var BATCH3A = [
  { name: 'CD-119 · Customer portal — Home', idx: 10, fn: draw119 },
  { name: 'CD-120 · Customer portal — Run detail', idx: 11, fn: draw120 }
];
return await buildScreens(BATCH3A);
