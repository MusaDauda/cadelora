var C={bg:'#000000',card:'#0A0A0A',sunken:'#050505',ink:'#FAFAFA',ink2:'#A6A6A6',muted:'#7A7A7A',hair:'#1A1A1A',strong:'#2C2C2C',success:'#4CC38A',failed:'#F87171',retry:'#E8B84A',running:'#8FB4E8',unknown:'#A8A0B8',cancelled:'#8A8A8A',focus:'#8AB4F8'};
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
'unlock':'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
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
'wifi-off':'<path d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0 1 19 12.55M5 12.55a10.94 10.94 0 0 1 5.17-2.39M10.71 5.05A16 16 0 0 1 22.58 9M1.42 9a15.91 15.91 0 0 1 4.7-2.88M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/>',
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
'github':'<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
'slack':'<path d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5zM20.5 10H19V8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM10 14.5c0 .83-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5S2.67 13 3.5 13h5c.83 0 1.5.67 1.5 1.5zM10 20.5c0 .83-.67 1.5-1.5 1.5S7 21.33 7 20.5V19h1.5c.83 0 1.5.67 1.5 1.5zM14.5 7H16v1.5c0 .83-.67 1.5-1.5 1.5S13 9.33 13 8.5 13.67 7 14.5 7zM20.5 13c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5h5zM8.5 7C7.67 7 7 6.33 7 5.5S7.67 4 8.5 4 10 4.67 10 5.5 9.33 7 8.5 7zM13 14.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5z"/>'
};
function svgIcon(parent,name,x,y,size,color){var p=ICONS[name]||ICONS.dot;var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p.replace(/currentColor/g,color)+'</svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='icon/'+name;n.fills=[];n.clipsContent=false;return n;}
function brandMark(parent,x,y,size,color){var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 48 48" fill="none"><path d="M37 15.5A16 16 0 1 0 37 32.5" stroke="'+color+'" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="24" r="3.4" fill="'+color+'"/></svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='brand/mark';n.fills=[];n.clipsContent=false;return n;}
function T(parent,x,y,str,o){o=o||{};var t=figma.createText();parent.appendChild(t);var f=o.mono?(o.fw==='m'?FONT.jm:FONT.jr):(FONT[o.fw||'r']);t.fontName=f;t.fontSize=o.size||12;t.characters=str;t.fills=[{type:'SOLID',color:hex(o.color||C.ink)}];if(o.ls!==undefined)t.letterSpacing={value:o.ls,unit:'PIXELS'};if(o.lh)t.lineHeight={value:o.lh,unit:'PIXELS'};if(o.w){t.resize(o.w,4);t.textAutoResize='HEIGHT';t.x=x;t.y=y;if(o.align)t.textAlignHorizontal=o.align;}else{t.textAutoResize='WIDTH_AND_HEIGHT';t.x=x;t.y=y;}if(o.name)t.name=o.name;return t;}
function card(parent,x,y,w,h,o){o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=o.fill===null?[]:[{type:'SOLID',color:hex(o.fill||C.card)}];f.cornerRadius=o.r===undefined?10:o.r;if(o.border!==false){f.strokes=[{type:'SOLID',color:hex(o.border||C.hair)}];f.strokeWeight=o.bw||1;f.strokeAlign='INSIDE';}else f.strokes=[];f.clipsContent=o.clip===undefined?false:o.clip;if(o.shadow){f.effects=[{type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:o.shadow},offset:{x:0,y:16},radius:48,spread:0,visible:true,blendMode:'NORMAL'}];}return f;}
function rect(parent,x,y,w,h,fill,o){o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=fill?[{type:'SOLID',color:hex(fill)}]:[];if(o.border){f.strokes=[{type:'SOLID',color:hex(o.border)}];f.strokeWeight=1;f.strokeAlign='INSIDE';}else f.strokes=[];if(o.r!==undefined)f.cornerRadius=o.r;f.clipsContent=false;if(o.opacity!==undefined)f.opacity=o.opacity;return f;}
function hline(parent,x,y,w,color){return rect(parent,x,y,w,1,color||C.hair);}
function vline(parent,x,y,h,color){return rect(parent,x,y,1,h,color||C.hair);}
function circle(parent,x,y,d,fill,stroke,bw){var e=figma.createEllipse();parent.appendChild(e);e.x=x;e.y=y;e.resize(d,d);e.fills=fill?[{type:'SOLID',color:hex(fill)}]:[];if(stroke){e.strokes=[{type:'SOLID',color:hex(stroke)}];e.strokeWeight=bw||1;e.strokeAlign='INSIDE';}else e.strokes=[];return e;}
function chip(parent,x,y,label,color,iconName,o){o=o||{};var h=o.h||22;var pad=o.pad||8;var size=o.size||10.5;var tw=label.length*size*0.58;var hasIcon=!!iconName;var w=o.w||Math.round(pad*2+tw+(hasIcon?16:0));var f=card(parent,x,y,w,h,{fill:mix(color,C.card,0.13),border:mix(color,C.card,0.34),r:h/2});if(hasIcon)svgIcon(f,iconName,pad,Math.round((h-12)/2),12,color);T(f,hasIcon?pad+15:pad,Math.round((h-size*1.36)/2)-0.5,label,{size:size,fw:'m',color:color});return f;}
function chipW(label,size,iconName,pad){size=size||10.5;pad=pad||8;return Math.round(pad*2+label.length*size*0.58+(iconName?16:0));}
function btn(parent,x,y,label,o){o=o||{};var variant=o.v||'secondary';var h=o.h||32;var size=o.size||12;var hasIcon=!!o.icon;var pad=o.pad||14;var w=o.w||Math.round(label.length*size*0.555+pad*2+(hasIcon?18:0));var bg=variant==='primary'?C.ink:variant==='dangerSolid'?C.failed:variant==='disabled'?'#0D0D0D':variant==='ghost'?null:variant==='danger'?'#0E0808':C.card;var bd=variant==='primary'?C.ink:variant==='dangerSolid'?C.failed:variant==='disabled'?C.hair:variant==='ghost'?null:variant==='danger'?mix(C.failed,C.card,0.45):C.strong;var fg=variant==='primary'?'#0A0A0A':variant==='dangerSolid'?'#1A0505':variant==='disabled'?'#5E5E5E':variant==='danger'?C.failed:C.ink;var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.cornerRadius=o.r===undefined?7:o.r;f.fills=bg?[{type:'SOLID',color:hex(bg)}]:[];if(bd){f.strokes=[{type:'SOLID',color:hex(bd)}];f.strokeWeight=1;f.strokeAlign='INSIDE';}else f.strokes=[];f.clipsContent=false;if(hasIcon)svgIcon(f,o.icon,pad-3,Math.round((h-14)/2),14,fg);T(f,hasIcon?pad+15:pad,Math.round((h-size*1.36)/2)-0.5,label,{size:size,fw:'m',color:fg});return f;}
function btnW(label,size,iconName,pad){size=size||12;pad=pad||14;return Math.round(label.length*size*0.555+pad*2+(iconName?18:0));}
function input(parent,x,y,w,val,o){o=o||{};var h=o.h||34;if(o.focus){var ring=figma.createFrame();parent.appendChild(ring);ring.x=x-3;ring.y=y-3;ring.resize(w+6,h+6);ring.cornerRadius=(o.r||7)+3;ring.fills=[];ring.strokes=[{type:'SOLID',color:hex(C.focus)}];ring.strokeWeight=1;ring.strokeAlign='INSIDE';ring.opacity=0.45;}
var f=card(parent,x,y,w,h,{fill:o.fill||C.sunken,border:o.focus?C.focus:(o.border||C.strong),r:o.r||7});var tx=12;if(o.icon){svgIcon(f,o.icon,10,Math.round((h-14)/2),14,o.iconColor||C.muted);tx=30;}T(f,tx,Math.round((h-(o.size||12)*1.36)/2)-0.5,val,{size:o.size||12,mono:o.mono,color:o.placeholder?C.muted:(o.color||C.ink)});if(o.right){T(f,w-12-(o.rightW||40),Math.round((h-11*1.36)/2)-0.5,o.right,{size:11,mono:o.rightMono,color:C.muted,w:o.rightW||40,align:'RIGHT'});}if(o.chevron)svgIcon(f,'chevron-down',w-24,Math.round((h-14)/2),14,C.muted);return f;}
function avatar(parent,x,y,initials,d,o){o=o||{};var c=circle(parent,x,y,d,o.bg||'#1F1F1F',o.border||null);T(parent,x,Math.round(y+(d-(o.size||10)*1.36)/2)-0.5,initials,{size:o.size||10,fw:'m',color:o.fg||C.ink,w:d,align:'CENTER'});return c;}
function toggle(parent,x,y,on,o){o=o||{};var w=36,h=20;var f=card(parent,x,y,w,h,{fill:on?C.ink:C.sunken,border:on?C.ink:C.strong,r:10});circle(f,on?w-17:3,3,14,on?'#0A0A0A':'#7A7A7A');return f;}
function checkbox(parent,x,y,checked,o){o=o||{};var d=16;var f=card(parent,x,y,d,d,{fill:checked?C.ink:C.sunken,border:checked?C.ink:C.strong,r:4});if(checked)svgIcon(f,'check',2,2,12,'#0A0A0A');return f;}
function kbd(parent,x,y,label){var w=Math.max(20,label.length*6.5+10);var f=card(parent,x,y,w,20,{fill:'#111111',border:C.strong,r:5});T(f,0,3,label,{size:10.5,mono:true,color:C.ink2,w:w,align:'CENTER'});return f;}
function badgeNum(parent,x,y,n,color){var w=n>9?22:18;var c=card(parent,x,y,w,18,{fill:mix(color,C.card,0.18),border:mix(color,C.card,0.4),r:9});T(c,0,2,String(n),{size:10,fw:'m',color:color,w:w,align:'CENTER'});return c;}
function newScreen(page,name,x){var old=page.children.filter(function(c){return c.name===name;});for(var i=0;i<old.length;i++)old[i].remove();var f=figma.createFrame();page.appendChild(f);f.name=name;f.resize(1440,900);f.x=x;f.y=0;f.fills=[{type:'SOLID',color:hex(C.bg)}];f.clipsContent=true;return f;}
function sidebar(root,active){var s=card(root,0,0,212,900,{fill:C.sunken,border:false,r:0});vline(s,211,0,900,C.hair);brandMark(s,16,15,20,C.ink);T(s,42,15,'cadelora',{size:16,fw:'b',color:C.ink,ls:-0.4});var ws=card(s,10,46,192,44,{fill:'#0C0C0C',border:'#1E1E1E',r:8});circle(ws,12,10,22,'#1B1B1B');T(ws,12,14,'A',{size:10,fw:'b',color:C.ink,w:22,align:'CENTER'});T(ws,42,8,'Acme Production',{size:12,fw:'sb',color:C.ink});T(ws,42,24,'us-east-1 · Pro plan',{size:9.5,color:C.muted});svgIcon(ws,'chevron-down',170,15,14,C.muted);var items=[['Runs','play-circle','1,284'],['Actions','shield','7'],['Schedules','calendar','9'],['Batches','layers','2'],['Queues','list','6'],['Workers','server','14'],['Sandboxes','box','2']];var y=104;for(var i=0;i<items.length;i++){navItem(s,items[i][0],items[i][1],items[i][2],y,active===items[i][0]);y+=34;}T(s,24,352,'WORKSPACE',{size:9.5,fw:'sb',color:C.muted,ls:1.1});y=372;var items2=[['Usage & billing','credit-card',''],['Settings','sliders','']];for(var j=0;j<items2.length;j++){navItem(s,items2[j][0],items2[j][1],items2[j][2],y,active===items2[j][0]);y+=34;}hline(s,0,792,212,C.hair);var foot=[['Status','pulse',true],['Docs','book',true]];var fy=806;for(var k=0;k<foot.length;k++){svgIcon(s,foot[k][1],18,fy+1,16,C.ink2);T(s,44,fy-1,foot[k][0],{size:12,color:C.ink2});if(foot[k][2])svgIcon(s,'arrow-up-right',44+foot[k][0].length*6.4+8,fy+3,11,C.muted);fy+=30;}svgIcon(s,'sun',18,fy+1,16,C.ink2);T(s,44,fy-1,'Light',{size:12,color:C.ink2});return s;}
function navItem(s,label,icon,count,y,active){var f=card(s,10,y,192,30,{fill:active?'#141414':null,border:active?'#242424':null,r:6});if(active)svgIcon(f,icon,10,8,15,C.ink);else svgIcon(f,icon,10,8,15,'#8A8A8A');T(f,34,6,label,{size:12,fw:active?'m':'r',color:active?C.ink:C.ink2});if(count)T(f,0,8,count,{size:10.5,color:active?C.ink2:C.muted,w:170,align:'RIGHT'});}
function topbar(root,crumb,o){o=o||{};var t=card(root,212,0,1228,46,{fill:C.bg,border:false,r:0});hline(t,0,45,1228,C.hair);var cx=28;for(var i=0;i<crumb.length;i++){var last=i===crumb.length-1;T(t,cx,15,crumb[i],{size:11.5,fw:last?'m':'r',color:last?C.ink:C.muted});cx+=crumb[i].length*6.1+10;if(!last){T(t,cx,15,'/',{size:11.5,color:C.muted});cx+=10;}}var sb=card(t,748,9,286,28,{fill:C.sunken,border:C.hair,r:7});svgIcon(sb,'search',10,7,14,C.muted);T(sb,30,7,'Search runs, queues, workers...',{size:11,color:C.muted});var k=card(sb,256,5,24,18,{fill:'#111111',border:C.strong,r:4});T(k,0,2,'⌘K',{size:9,color:C.ink2,w:24,align:'CENTER'});var env=card(t,1046,11,88,24,{fill:C.card,border:C.hair,r:12});circle(env,10,9,6,C.success);T(env,22,5,'production',{size:10.5,color:C.ink2});svgIcon(t,'bell',1136,14,18,C.ink2);circle(t,1150,13,5,C.retry,C.bg,1.5);var av=circle(t,1178,10,26,C.ink);T(t,1178,16,'MO',{size:10,fw:'b',color:'#0A0A0A',w:26,align:'CENTER'});return t;}
function pageHead(root,title,sub){T(root,240,62,title,{size:19,fw:'b',color:C.ink,ls:-0.2});if(sub)T(root,240,89,sub,{size:12,color:C.muted,w:880});}
var TABS=['General','Members','Roles','API keys','Webhooks','Audit log','SSO','Data & privacy'];
function settingsTabs(root,active){var x=240;for(var i=0;i<TABS.length;i++){var lab=TABS[i];var w=Math.round(lab.length*6.1+30);var on=lab===active;T(root,x+15,122,lab,{size:12,fw:on?'m':'r',color:on?C.ink:C.ink2});if(on)rect(root,x+15,143,w-30,2,C.ink);x+=w;}hline(root,240,146,1176,C.hair);}
function metric(root,x,y,w,label,value,sub,o){o=o||{};var f=card(root,x,y,w,o.h||82,{fill:C.card,border:C.hair,r:10});T(f,16,12,label,{size:10.5,fw:'m',color:C.muted});T(f,16,28,value,{size:22,fw:'b',color:C.ink,ls:-0.3});if(sub)T(f,16,58,sub,{size:10.5,color:C.muted});return f;}
function callout(parent,x,y,w,h,color,iconName,title,body,o){o=o||{};var f=card(parent,x,y,w,h,{fill:mix(color,C.card,0.09),border:mix(color,C.card,0.3),r:o.r===undefined?10:o.r});svgIcon(f,iconName,16,16,18,color);if(title)T(f,44,12,title,{size:12,fw:'sb',color:C.ink});if(body)T(f,44,title?30:14,body,{size:11.5,color:C.ink2,w:w-64,lh:17});return f;}
function scrim(root,op){var f=rect(root,0,0,1440,900,'#000000');f.opacity=op===undefined?0.74:op;return f;}
function toast(root,msg,color,iconName,o){o=o||{};var w=o.w||520;var f=card(root,(1440-w)/2,836,w,44,{fill:'#121212',border:C.strong,r:10,shadow:0.5});svgIcon(f,iconName||'alert-circle',16,13,18,color||C.retry);T(f,44,14,msg,{size:12,color:C.ink,w:w-100});if(o.action)T(f,w-84,14,o.action,{size:12,fw:'m',color:C.ink2});return f;}
function stepper(root,steps,activeIdx,y){var x=240;for(var i=0;i<steps.length;i++){var done=i<activeIdx;var on=i===activeIdx;var col=on?C.ink:done?C.success:C.muted;var c=card(root,x,y,26,26,{fill:on?C.ink:C.sunken,border:on?C.ink:done?mix(C.success,C.card,0.5):C.strong,r:13});if(done)svgIcon(c,'check',6,6,14,C.success);else T(c,0,5,String(i+1),{size:11,fw:'m',color:on?'#0A0A0A':C.muted,w:26,align:'CENTER'});T(root,x+36,y+6,steps[i],{size:12,fw:on?'m':'r',color:on?C.ink:done?C.ink2:C.muted});x+=36+steps[i].length*6.4+34;if(i<steps.length-1){hline(root,x-28,y+13,18,C.strong);}}
return x;}
function bar(parent,x,y,w,h,pct,color,bg){var rr=99;var track=figma.createFrame();parent.appendChild(track);track.x=x;track.y=y;track.resize(w,h);track.cornerRadius=rr;track.fills=[{type:'SOLID',color:hex(bg||C.hair)}];track.strokes=[];track.clipsContent=true;var fw=Math.round(w*Math.max(0,Math.min(100,pct))/100);if(fw>0){if(fw<h)fw=h;if(fw>w)fw=w;var fill=figma.createFrame();track.appendChild(fill);fill.x=0;fill.y=0;fill.resize(fw,h);fill.cornerRadius=rr;fill.fills=[{type:'SOLID',color:hex(color||C.ink)}];fill.strokes=[];}return track;}
function radio(parent,x,y,selected){var f=card(parent,x,y,16,16,{fill:selected?C.ink:C.sunken,border:selected?C.ink:C.strong,r:8});if(selected){circle(f,4,4,8,'#0A0A0A');}return f;}
