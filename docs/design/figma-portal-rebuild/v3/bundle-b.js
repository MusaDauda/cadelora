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
function newScreen(page,name,x){var old=page.children.filter(function(c){return c.name===name;});for(var i=0;i<old.length;i++)old[i].remove();var f=figma.createFrame();page.appendChild(f);f.name=name;f.resize(1440,900);f.x=x;f.y=0;f.fills=[{type:'SOLID',color:hex(C.bg)}];f.clipsContent=true;return f;}
function scrim(root,op){var f=rect(root,0,0,1440,900,'#000000');f.opacity=op===undefined?0.74:op;return f;}
async function getDiffPage(){var p=null;var all=figma.root.children;for(var i=0;i<all.length;i++){if(all[i].name==='13 - Differentiators A')p=all[i];}if(!p){p=figma.createPage();p.name='13 - Differentiators A';}await figma.setCurrentPageAsync(p);return p;}
async function buildScreens(list){await loadFonts();var page=await getDiffPage();var result=[];for(var i=0;i<list.length;i++){var s=list[i];var f=newScreen(page,s.name,s.idx*1500);s.fn(f);result.push({name:f.name,id:f.id,x:f.x,y:f.y,w:f.width,h:f.height});}return {page:page.name,count:page.children.length,built:result};}// Portal v3 helpers — Obsidian tokens, senior product scale (body 13-14, titles 24-32, min 11.5)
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

// Admin shell for portal settings / share modal — same 212 rail + 46 topbar geometry as the console, min 11.5px type
var NAV_PRIMARY_V3 = [['Runs', 'play-circle', '1,284'], ['Actions', 'shield-check', '7'], ['Schedules', 'calendar', '9'], ['Batches', 'layers', '2'], ['Queues', 'list', '6'], ['Workers', 'server', '14']];
var NAV_WORKSPACE_V3 = [['Customers', 'building', ''], ['Approvals', 'inbox', '3'], ['Usage & billing', 'credit-card', ''], ['Settings', 'sliders', '']];
function navItemV3(s, label, icon, count, y, active) {
  var f = card(s, 10, y, 192, 30, { fill: active ? '#141414' : null, border: active ? C.strong : false, r: 6 });
  svgIcon(f, icon, 10, 8, 15, active ? C.ink : '#8A8A8A');
  T(f, 34, 6, label, { size: 13, fw: active ? 'm' : 'r', color: active ? C.ink : C.ink2 });
  if (count) T(f, 0, 7, count, { size: 11.5, color: active ? C.ink2 : C.muted, w: 170, align: 'RIGHT' });
}
function sidebarV3(root, active) {
  var s = card(root, 0, 0, 212, 900, { fill: C.sunken, border: false, r: 0 });
  vline(s, 211, 0, 900, C.hair);
  brandMark(s, 16, 15, 20, C.ink);
  T(s, 42, 14, 'cadelora', { size: 17, fw: 'b', color: C.ink, ls: -0.4 });
  var ws = card(s, 10, 46, 192, 44, { fill: '#0C0C0C', border: '#1E1E1E', r: 8 });
  circle(ws, 12, 10, 22, '#1B1B1B');
  T(ws, 12, 13, 'A', { size: 11.5, fw: 'b', color: C.ink, w: 22, align: 'CENTER' });
  T(ws, 42, 7, 'Acme Production', { size: 13, fw: 'sb', color: C.ink });
  T(ws, 42, 24, 'us-east-1 · Pro plan', { size: 11, color: C.muted });
  svgIcon(ws, 'chevron-down', 170, 15, 14, C.muted);
  var y = 104;
  for (var i = 0; i < NAV_PRIMARY_V3.length; i++) { navItemV3(s, NAV_PRIMARY_V3[i][0], NAV_PRIMARY_V3[i][1], NAV_PRIMARY_V3[i][2], y, active === NAV_PRIMARY_V3[i][0]); y += 34; }
  T(s, 24, 336, 'WORKSPACE', { size: 11, fw: 'sb', color: C.muted, ls: 1.0 });
  y = 356;
  for (var j = 0; j < NAV_WORKSPACE_V3.length; j++) { navItemV3(s, NAV_WORKSPACE_V3[j][0], NAV_WORKSPACE_V3[j][1], NAV_WORKSPACE_V3[j][2], y, active === NAV_WORKSPACE_V3[j][0]); y += 34; }
  hline(s, 0, 792, 212, C.hair);
  var foot = [['Status', 'pulse'], ['Docs', 'book']];
  var fy = 806;
  for (var k = 0; k < foot.length; k++) {
    svgIcon(s, foot[k][1], 18, fy + 1, 16, C.ink2);
    T(s, 44, fy - 2, foot[k][0], { size: 13, color: C.ink2 });
    svgIcon(s, 'arrow-up-right', 44 + foot[k][0].length * 6.9 + 6, fy + 3, 11, C.muted);
    fy += 30;
  }
  svgIcon(s, 'sun', 18, fy + 1, 16, C.ink2);
  T(s, 44, fy - 2, 'Light', { size: 13, color: C.ink2 });
  return s;
}
function topbarV3(root, crumb) {
  var t = card(root, 212, 0, 1228, 46, { fill: C.bg, border: false, r: 0 });
  hline(t, 0, 45, 1228, C.hair);
  var cx = 28;
  for (var i = 0; i < crumb.length; i++) {
    var last = i === crumb.length - 1;
    var ct = T(t, cx, 14, crumb[i], { size: 12.5, fw: last ? 'm' : 'r', color: last ? C.ink : C.muted });
    cx += ct.width + 10;
    if (!last) { T(t, cx, 14, '/', { size: 12.5, color: C.hair }); cx += 10; }
  }
  var sb = card(t, 671, 9, 316, 28, { fill: C.sunken, border: C.hair, r: 7 });
  svgIcon(sb, 'search', 10, 7, 14, C.muted);
  T(sb, 30, 6, 'Search runs, queues, workers...', { size: 12, color: C.muted });
  var k = card(sb, 280, 5, 28, 18, { fill: '#111111', border: C.strong, r: 4 });
  T(k, 0, 2, '⌘K', { size: 11, color: C.ink2, w: 28, align: 'CENTER' });
  var env = card(t, 996, 11, 104, 24, { fill: C.card, border: C.hair, r: 12 });
  circle(env, 10, 9, 6, C.success);
  T(env, 22, 5, 'production', { size: 11.5, color: C.ink2 });
  svgIcon(env, 'chevron-down', 84, 6, 12, C.muted);
  var bell = card(t, 1112, 9, 28, 28, { fill: C.card, border: C.hair, r: 7 });
  svgIcon(bell, 'bell', 6, 6, 16, C.ink2);
  circle(bell, 18, 4, 5, C.retry, C.card, 1.5);
  circle(t, 1152, 10, 26, C.ink);
  T(t, 1152, 15, 'MO', { size: 11.5, fw: 'b', color: '#0A0A0A', w: 26, align: 'CENTER' });
  return t;
}
// Batch 3B v3: CD-121 Settings → Customer portal, CD-122 Share link — Create & manage
// Admin console (212 sidebar + 46 topbar), content grid x=236..1412 (1176), 760/16/400 columns.

function settingsTabsV3(f, active, y) {
  var items = ['General', 'Members', 'Roles', 'API keys', 'Webhooks', 'Audit log', 'SSO', 'Data & privacy', 'Customer portal'];
  var x = 236;
  var gap = 22;
  for (var i = 0; i < items.length; i++) {
    var on = items[i] === active;
    var t = T(f, x, y, items[i], { size: 13.5, fw: on ? 'sb' : 'r', color: on ? C.ink : C.ink2 });
    if (on) rect(f, x, y + 25, Math.round(t.width), 2, C.ink, { r: 1 });
    x += t.width + gap;
  }
  hline(f, 236, y + 27, 1176, C.hair);
}

function draw121(f) {
  sidebarV3(f, 'Settings');
  topbarV3(f, ['Acme Production', 'Settings', 'Customer portal']);

  T(f, 236, 62, 'Customer portal', { size: 28, fw: 'b', color: C.ink, ls: -0.6 });
  T(f, 236, 100, 'Choose what customers can see and do in their branded portal.', { size: 14, color: C.ink2 });

  var previewBtn = pvBtn(f, 0, 66, 'Preview as customer', { icon: 'eye', h: 38, size: 13, pad: 15, v: 'primary' });
  previewBtn.x = 1412 - previewBtn.width;
  var openBtn = pvBtn(f, 0, 66, 'Open portal', { icon: 'external-link', h: 38, size: 13, pad: 14 });
  openBtn.x = previewBtn.x - 12 - openBtn.width;

  settingsTabsV3(f, 'Customer portal', 134);

  // ---------- Portal access ----------
  var c1 = pvCard(f, 236, 180, 760, 236);
  T(c1, 24, 18, 'Portal access', { size: 17, fw: 'sb', color: C.ink, ls: -0.2 });
  T(c1, 24, 44, 'Customers can sign in at portal.acme.com.', { size: 13, color: C.ink2 });
  T(c1, 760 - 24 - 38 - 10 - 56, 21, 'Enabled', { size: 13, fw: 'm', color: C.ink2, w: 56, align: 'RIGHT' });
  pvToggle(c1, 760 - 24 - 38, 19, true);

  T(c1, 24, 80, 'Custom domain', { size: 12.5, fw: 'm', color: C.ink2 });
  pvInput(c1, 24, 102, 340, 'portal.acme.com', { h: 42, size: 13.5, mono: true, icon: 'globe' });
  pvChip(c1, 376, 109, 'Verified', C.success, 'check-circle', { h: 28, size: 12.5, pad: 11 });
  T(c1, 484, 116, 'HTTPS active · checked 2 min ago', { size: 12.5, color: C.muted });

  T(c1, 24, 162, 'Branding', { size: 12.5, fw: 'm', color: C.ink2 });
  card(c1, 24, 184, 40, 40, { fill: C.sunken, border: C.strong, r: 8 });
  T(c1, 24, 192, 'A', { size: 15, fw: 'b', color: C.ink, w: 40, align: 'CENTER' });
  T(c1, 74, 182, 'acme-logo.svg', { size: 13.5, fw: 'sb', color: C.ink });
  T(c1, 74, 202, 'Shown in the portal header', { size: 12, color: C.muted });
  pvBtn(c1, 256, 188, 'Replace', { h: 32, size: 12.5, pad: 12 });

  T(c1, 392, 162, 'Support link', { size: 12.5, fw: 'm', color: C.ink2 });
  pvInput(c1, 392, 184, 344, 'support@acme.dev', { h: 40, size: 13.5, icon: 'mail' });

  // ---------- Fields customers can see ----------
  var c2 = pvCard(f, 236, 432, 760, 396);
  T(c2, 24, 18, 'Fields customers can see', { size: 17, fw: 'sb', color: C.ink, ls: -0.2 });
  T(c2, 24, 44, 'Choose what customers see. Hidden fields never leave Cadelora.', { size: 13, color: C.ink2 });

  var centers = [480, 590, 700];
  var colNames = ['Hidden', 'Redacted', 'Visible'];
  T(c2, 24, 80, 'Field', { size: 12, fw: 'm', color: C.muted });
  for (var c = 0; c < 3; c++) {
    T(c2, centers[c] - 45, 80, colNames[c], { size: 12, fw: 'm', color: C.muted, w: 90, align: 'CENTER' });
  }
  hline(c2, 24, 100, 712, C.hair);
  var vis = [
    ['Payload', 'Input data sent with the run', 1],
    ['Result', 'Outputs and return values', 2],
    ['Logs', 'Run log lines', 1],
    ['Files', 'Files produced by the run', 2],
    ['Worker', 'Which worker ran the task', 0],
    ['Queue details', 'Queue and scheduling details', 0],
    ['Usage', 'Usage and billing impact', 2]
  ];
  for (var r = 0; r < vis.length; r++) {
    var ry = 100 + r * 36;
    if (r > 0) hline(c2, 24, ry, 712, C.hair);
    T(c2, 24, ry + 9, vis[r][0], { size: 13.5, fw: 'sb', color: C.ink });
    T(c2, 150, ry + 10, vis[r][1], { size: 12.5, color: C.muted });
    for (var k = 0; k < 3; k++) {
      pvRadio(c2, centers[k] - 9, ry + 9, k === vis[r][2]);
    }
  }
  hline(c2, 24, 352, 712, C.hair);
  T(c2, 24, 366, 'Hidden fields are removed before the page loads.', { size: 12.5, color: C.muted });
  T(c2, 760 - 24 - 150, 366, 'Preview as customer →', { size: 12.5, fw: 'm', color: C.ink2, w: 150, align: 'RIGHT' });

  // ---------- Preview as customer ----------
  var pv = pvCard(f, 1012, 180, 400, 272);
  T(pv, 20, 18, 'Preview as customer', { size: 17, fw: 'sb', color: C.ink, ls: -0.2 });
  var live = pvChip(pv, 0, 15, 'Live', C.running, 'eye', { h: 26, size: 12, pad: 10 });
  live.x = 400 - 20 - live.width;

  var mock = card(pv, 20, 52, 360, 136, { fill: C.bg, border: C.hair, r: 10, clip: true });
  card(mock, 0, 0, 360, 32, { fill: C.sunken, border: false, r: 0 });
  hline(mock, 0, 31, 360, C.hair);
  brandMark(mock, 12, 9, 14, C.ink);
  T(mock, 30, 8, 'cadelora', { size: 12, fw: 'b', color: C.ink, ls: -0.3 });
  T(mock, 360 - 12 - 60, 9, 'Acme', { size: 11.5, fw: 'm', color: C.ink2, w: 60, align: 'RIGHT' });
  T(mock, 14, 42, 'Your work with Acme', { size: 13.5, fw: 'sb', color: C.ink, ls: -0.2 });
  var tiles = [['Running', '2'], ['Waiting', '5'], ['Attention', '1']];
  for (var t = 0; t < tiles.length; t++) {
    var tc = card(mock, 14 + t * 112, 64, 104, 48, { fill: C.card, border: C.hair, r: 8 });
    T(tc, 10, 6, tiles[t][0], { size: 11.5, color: C.muted });
    T(tc, 10, 21, tiles[t][1], { size: 17, fw: 'b', color: C.ink });
  }
  circle(mock, 14, 123, 5, C.success);
  T(mock, 24, 117, 'Updated 12s ago · 12 runs in the last 24 hours', { size: 11.5, color: C.muted });

  T(pv, 20, 198, 'What customers see at portal.acme.com', { size: 12.5, color: C.muted });
  pvBtn(pv, 20, 220, 'View as customer', { icon: 'external-link', h: 36, size: 13, pad: 13 });

  // ---------- Allowed actions ----------
  var aa = pvCard(f, 1012, 468, 400, 192);
  T(aa, 20, 18, 'Allowed actions', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(aa, 20, 42, 'What customers can do in the portal', { size: 12.5, color: C.muted });
  var acts = [['View runs', true], ['Download files', true], ['Cancel waiting runs', true], ['Request a replay', false], ['Manage webhooks', false]];
  for (var a = 0; a < acts.length; a++) {
    var ay = 70 + a * 23;
    pvCheckbox(aa, 20, ay, acts[a][1]);
    T(aa, 48, ay - 2, acts[a][0], { size: 13, color: acts[a][1] ? C.ink : C.muted });
  }

  // ---------- Sessions & sharing ----------
  var ss = pvCard(f, 1012, 676, 400, 152);
  T(ss, 20, 16, 'Sessions and sharing', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(ss, 400 - 20 - 100, 19, 'Manage links →', { size: 12.5, fw: 'm', color: C.ink2, w: 100, align: 'RIGHT' });
  T(ss, 20, 50, 'Session lifetime', { size: 12.5, fw: 'm', color: C.ink2 });
  pvInput(ss, 20, 70, 148, '7 days', { h: 38, size: 13, chevron: true });
  T(ss, 196, 50, 'Watermark links', { size: 13, fw: 'sb', color: C.ink });
  T(ss, 196, 70, 'Adds the viewer\'s email to shared pages', { size: 12, color: C.muted, w: 134, lh: 16 });
  pvToggle(ss, 400 - 20 - 38, 50, true);
  hline(ss, 20, 118, 360, C.hair);
  T(ss, 20, 126, 'Links expire automatically and can be revoked.', { size: 12, color: C.muted });

  // ---------- Save bar ----------
  rect(f, 212, 840, 1228, 60, C.sunken);
  hline(f, 212, 840, 1228, C.hair);
  circle(f, 236, 867, 6, C.retry);
  T(f, 250, 859, '3 unsaved changes', { size: 13, fw: 'm', color: C.ink });
  T(f, 400, 860, 'Changes apply to new portal sessions.', { size: 12.5, color: C.muted });
  var save = pvBtn(f, 0, 852, 'Save changes', { h: 36, size: 13, pad: 16, v: 'primary' });
  save.x = 1412 - save.width;
  var disc = pvBtn(f, 0, 852, 'Discard', { h: 36, size: 13, pad: 14 });
  disc.x = save.x - 10 - disc.width;
}

function drawShareBackdrop(f) {
  sidebarV3(f, 'Runs');
  topbarV3(f, ['Acme Production', 'Runs', 'run_9f3k']);

  svgIcon(f, 'arrow-left', 236, 67, 14, C.ink2);
  T(f, 256, 65, 'Runs', { size: 12.5, fw: 'm', color: C.ink2 });
  T(f, 304, 65, '/', { size: 12.5, color: C.strong });
  T(f, 318, 65, 'run_9f3k', { size: 12.5, mono: true, color: C.muted });

  var st = pvChip(f, 236, 92, 'Succeeded', C.success, 'check-circle', { h: 28, size: 12, pad: 10 });
  T(f, 236 + st.width + 14, 88, 'Send receipt', { size: 24, fw: 'b', color: C.ink, ls: -0.4 });
  var share = pvBtn(f, 0, 88, 'Share', { icon: 'share', h: 36, size: 13, pad: 14, v: 'primary' });
  share.x = 1412 - share.width;
  var replay = pvBtn(f, 0, 88, 'Replay', { h: 36, size: 13, pad: 14 });
  replay.x = share.x - 10 - replay.width;
  T(f, 236, 132, 'Task send_receipt · Queue invoices · Started 2h ago · Completed in 42s', { size: 13, color: C.muted });

  var stats = [
    ['Created', '10:40:11'],
    ['Started', '10:40:11'],
    ['Finished', '10:40:53'],
    ['Duration', '42s'],
    ['Queue', 'invoices']
  ];
  for (var i = 0; i < stats.length; i++) {
    var sc = card(f, 236 + i * 238, 158, 224, 70, { fill: C.card, border: C.hair, r: 10 });
    T(sc, 16, 12, stats[i][0], { size: 12, fw: 'm', color: C.muted });
    T(sc, 16, 34, stats[i][1], { size: 14, fw: 'm', color: C.ink });
  }

  var at = card(f, 236, 246, 760, 172, { fill: C.card, border: C.hair, r: 10 });
  T(at, 18, 16, 'Attempts', { size: 15, fw: 'sb', color: C.ink });
  var ar = card(at, 16, 48, 728, 74, { fill: C.sunken, border: C.hair, r: 9 });
  T(ar, 16, 14, 'Attempt 1', { size: 12, fw: 'm', color: C.muted });
  T(ar, 92, 11, 'Succeeded in 25s', { size: 14, fw: 'sb', color: C.ink });
  T(ar, 92, 34, 'Started 10:40:11 · 1 attempt', { size: 12.5, color: C.muted });
  var ach = pvChip(ar, 0, 23, 'Succeeded', C.success, 'check-circle', { h: 28, size: 12, pad: 10 });
  ach.x = 728 - 16 - ach.width;

  var tabs = ['Summary', 'Logs', 'Payload', 'Events', 'Files'];
  var tx = 236;
  for (var t = 0; t < tabs.length; t++) {
    var on = t === 0;
    var tt = T(f, tx, 438, tabs[t], { size: 13.5, fw: on ? 'sb' : 'r', color: on ? C.ink : C.ink2 });
    if (on) rect(f, tx, 462, Math.round(tt.width), 2, C.ink, { r: 1 });
    tx += tt.width + 26;
  }
  hline(f, 236, 464, 760, C.hair);

  var res = card(f, 236, 480, 760, 150, { fill: C.card, border: C.hair, r: 10 });
  T(res, 18, 16, 'Result', { size: 15, fw: 'sb', color: C.ink });
  var rf = [['Receipt', 'rcpt_3a9f7', 18, true], ['Delivered to', 'ada@acme.dev', 204, false], ['Provider reference', 'msg_8821ac', 390, true], ['Files', 'receipt.pdf · 84 KB', 590, false]];
  for (var r = 0; r < rf.length; r++) {
    T(res, rf[r][2], 52, rf[r][0], { size: 12, fw: 'm', color: C.muted });
    T(res, rf[r][2], 72, rf[r][1], { size: 13, mono: rf[r][3], color: C.ink2 });
  }
  T(res, 18, 114, 'Files from this run are kept for 30 days.', { size: 12, color: C.muted });

  var log = card(f, 236, 646, 760, 222, { fill: C.card, border: C.hair, r: 10 });
  T(log, 18, 16, 'Output log', { size: 15, fw: 'sb', color: C.ink });
  var lines = [
    '10:40:11  attempt 1 started',
    '10:40:11  task send_receipt started',
    '10:40:12  loaded invoice inv_8821',
    '10:40:13  rendered receipt.pdf (84 KB)',
    '10:40:53  delivered to ada@acme.dev · ok'
  ];
  for (var li = 0; li < lines.length; li++) T(log, 18, 48 + li * 22, lines[li], { size: 12.5, mono: true, color: li === 4 ? C.success : C.ink2 });

  var prov = card(f, 1012, 246, 400, 176, { fill: C.card, border: C.hair, r: 10 });
  T(prov, 18, 16, 'How it started', { size: 15, fw: 'sb', color: C.ink });
  T(prov, 18, 50, 'Trigger', { size: 12, color: C.muted });
  T(prov, 18, 68, 'Schedule · Nightly invoices', { size: 13, color: C.ink2 });
  T(prov, 18, 98, 'Requested by', { size: 12, color: C.muted });
  T(prov, 18, 116, 'Schedule', { size: 13, color: C.ink2 });
  T(prov, 18, 144, 'Request ID', { size: 12, color: C.muted });
  T(prov, 18, 162, 'req_2b7d91e0', { size: 13, mono: true, color: C.ink2 });

  var vis = card(f, 1012, 438, 400, 176, { fill: C.card, border: C.hair, r: 10 });
  T(vis, 18, 16, 'What people can see', { size: 15, fw: 'sb', color: C.ink });
  T(vis, 18, 46, 'Follows your customer portal visibility settings.', { size: 12.5, color: C.muted, w: 364, lh: 17 });
  var chips = [['Run summary', C.success, 'check'], ['Logs · redacted', C.success, 'check'], ['Files', C.success, 'check'], ['Payload · hidden', C.cancelled, 'lock']];
  var cx = 18;
  for (var c = 0; c < chips.length; c++) {
    var ch = pvChip(vis, cx, 92, chips[c][0], chips[c][1], chips[c][2], { h: 26, size: 11.5, pad: 9 });
    cx += ch.width + 7;
  }
}

function draw122(f) {
  drawShareBackdrop(f);
  scrim(f, 0.80);

  var m = pvCard(f, 264, 30, 912, 840, { fill: C.card, border: C.strong, r: 16, shadow: 0.8 });

  // Header
  var ht = card(m, 24, 22, 40, 40, { fill: mix(C.ink, C.card, 0.07), border: C.strong, r: 10 });
  svgIcon(ht, 'link', 11, 11, 18, C.ink2);
  T(m, 78, 20, 'Share this run', { size: 24, fw: 'b', color: C.ink, ls: -0.5 });
  T(m, 78, 52, 'Anyone with the link can view this run until it expires or is revoked.', { size: 13.5, color: C.ink2 });
  pvIconBtn(m, 912 - 24 - 32, 24, 32, 'x', { fill: null, border: C.hair, iconSize: 18, color: C.muted });
  hline(m, 0, 88, 912, C.hair);

  // Resource summary
  var sel = card(m, 24, 104, 864, 76, { fill: C.sunken, border: C.hair, r: 10 });
  card(sel, 14, 19, 38, 38, { fill: mix(C.running, C.card, 0.14), border: mix(C.running, C.card, 0.32), r: 9 });
  svgIcon(sel, 'play-circle', 24, 29, 18, C.running);
  T(sel, 64, 15, 'Send receipt', { size: 14.5, fw: 'sb', color: C.ink });
  T(sel, 64, 38, 'run_9f3k', { size: 12.5, mono: true, color: C.muted });
  T(sel, 134, 38, '·  Nightly invoices  ·  completed in 42s', { size: 12.5, color: C.muted });
  var sch = pvChip(sel, 0, 24, 'Succeeded', C.success, 'check-circle', { h: 28, size: 12, pad: 10 });
  sch.x = 864 - 14 - 16 - 10 - sch.width;
  svgIcon(sel, 'chevron-down', 864 - 14 - 16, 30, 16, C.muted);

  // Expiry presets
  T(m, 24, 200, 'Link expires', { size: 13, fw: 'm', color: C.ink2 });
  var ttls = [
    ['1 hour', 'Short-lived', ''],
    ['24 hours', 'Recommended', 'Expires Dec 17 at 10:42 UTC'],
    ['7 days', 'For this week', ''],
    ['30 days', 'Long-lived', '']
  ];
  for (var t = 0; t < ttls.length; t++) {
    var on = t === 1;
    var tc = card(m, 24 + t * 219, 222, 207, 78, {
      fill: on ? '#151515' : C.card,
      border: on ? C.ink : C.hair,
      r: 10
    });
    T(tc, 14, 11, ttls[t][0], { size: 14, fw: 'sb', color: C.ink });
    T(tc, 14, 33, ttls[t][1], { size: 12.5, color: on ? C.ink2 : C.muted });
    if (on) {
      T(tc, 14, 53, ttls[t][2], { size: 11.5, color: C.muted });
      circle(tc, 207 - 14 - 18, 14, 18, C.ink);
      svgIcon(tc, 'check', 207 - 14 - 18 + 3, 17, 12, '#0A0A0A');
    }
  }

  // Watermark option
  var opt = card(m, 24, 316, 864, 72, { fill: C.sunken, border: C.hair, r: 10 });
  T(opt, 16, 13, 'Watermark viewed pages with viewer email', { size: 14, fw: 'sb', color: C.ink });
  T(opt, 16, 35, 'Adds a subtle watermark to logs and files.', { size: 12.5, color: C.muted });
  pvToggle(opt, 864 - 16 - 38, 25, true);

  // Visibility
  T(m, 24, 404, 'What people can see', { size: 13, fw: 'm', color: C.ink2 });
  T(m, 912 - 24 - 130, 404, 'Edit visibility →', { size: 12.5, fw: 'm', color: C.ink2, w: 130, align: 'RIGHT' });
  var chips = [['Run summary', C.success, 'check'], ['Logs · redacted', C.success, 'check'], ['Files', C.success, 'check'], ['Payload · hidden', C.cancelled, 'lock']];
  var cx = 24;
  for (var c = 0; c < chips.length; c++) {
    var ch = pvChip(m, cx, 426, chips[c][0], chips[c][1], chips[c][2], { h: 28, size: 12, pad: 10 });
    cx += ch.width + 8;
  }
  T(m, 24, 464, 'Follows your customer portal visibility settings.', { size: 12.5, color: C.muted });

  // Link preview + copy + create
  T(m, 24, 492, 'Link preview', { size: 13, fw: 'm', color: C.ink2 });
  var lp = card(m, 24, 514, 600, 46, { fill: C.sunken, border: C.strong, r: 9 });
  svgIcon(lp, 'link', 14, 15, 16, C.muted);
  T(lp, 40, 14, 'cadelora.app/s/9f3k-a8f2c1', { size: 13, mono: true, color: C.ink });
  pvIconBtn(lp, 600 - 8 - 30, 8, 30, 'copy', { fill: null, border: C.hair, r: 7, iconSize: 15 });
  var create = pvBtn(m, 0, 514, 'Create link', { icon: 'link', h: 46, size: 13.5, pad: 18, v: 'primary' });
  create.x = 912 - 24 - create.width;
  T(m, 24, 574, 'Anyone with the link can view this run until it expires or is revoked. New links are shown once, so copy before closing.', { size: 12.5, color: C.muted, w: 864, lh: 17 });
  hline(m, 0, 608, 912, C.hair);

  // Existing links
  T(m, 24, 626, 'Existing links for this run', { size: 16, fw: 'sb', color: C.ink, ls: -0.2 });
  T(m, 912 - 24 - 180, 629, '2 active · 1 expired', { size: 12.5, color: C.muted, w: 180, align: 'RIGHT' });

  var tb = card(m, 24, 662, 864, 140, { fill: C.card, border: C.hair, r: 10, clip: true });
  card(tb, 0, 0, 864, 32, { fill: C.sunken, border: false, r: 0 });
  hline(tb, 0, 32, 864, C.hair);
  var th = [['Link', 14], ['Created by', 320], ['Expires', 446], ['Views', 556], ['Status', 610]];
  for (var h = 0; h < th.length; h++) T(tb, th[h][1], 9, th[h][0], { size: 12, fw: 'm', color: C.muted });

  var links = [
    ['cadelora.app/s/9f3k-a8f2c1', 'Maya Okafor', 'in 3h', '12', 'Active', C.success, 'check-circle', true],
    ['cadelora.app/s/9f3k-b4d9e2', 'Daniel Reyes', 'Dec 18, 2026', '4', 'Active', C.success, 'check-circle', true],
    ['cadelora.app/s/9f3k-71c0a4', 'Maya Okafor', 'Expired Dec 14', '7', 'Expired', C.cancelled, 'clock', false]
  ];
  for (var r = 0; r < links.length; r++) {
    var ry = 32 + r * 36;
    if (r > 0) hline(tb, 0, ry, 864, C.hair);
    T(tb, 14, ry + 10, links[r][0], { size: 12.5, mono: true, color: C.ink });
    svgIcon(tb, 'copy', 222, ry + 11, 14, C.muted);
    T(tb, 320, ry + 10, links[r][1], { size: 13, color: C.ink2 });
    T(tb, 446, ry + 10, links[r][2], { size: 13, color: C.ink2 });
    T(tb, 556, ry + 10, links[r][3], { size: 13, mono: true, color: C.ink2 });
    pvChip(tb, 610, ry + 7, links[r][4], links[r][5], links[r][6], { h: 24, size: 11.5, pad: 9 });
    if (links[r][7]) {
      var rv = pvBtn(tb, 0, ry + 5, 'Revoke', { h: 28, size: 12, pad: 10, v: 'danger' });
      rv.x = 864 - 14 - rv.width;
    } else {
      T(tb, 864 - 14 - 60, ry + 10, '—', { size: 13, color: C.muted, w: 60, align: 'RIGHT' });
    }
  }

  T(m, 24, 824, 'Links only work for this run. Revoking takes effect immediately.', { size: 12.5, color: C.muted });
  var close = pvBtn(m, 0, 814, 'Done', { h: 32, size: 12.5, pad: 16 });
  close.x = 912 - 24 - close.width;
}

var BATCH3B = [
  { name: 'CD-121 · Settings → Customer portal', idx: 12, fn: draw121 },
  { name: 'CD-122 · Share link — Create & manage', idx: 13, fn: draw122 }
];
return await buildScreens(BATCH3B);
