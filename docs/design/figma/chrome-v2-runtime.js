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
'clock':'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
'copy':'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
'external-link':'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14L21 3"/>',
'refresh':'<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
'download':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
'upload':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
'plus':'<path d="M12 5v14M5 12h14"/>',
'minus':'<path d="M5 12h14"/>',
'more':'<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
'trash':'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
'shield':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
'shield-check':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
'globe':'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
'mail':'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>',
'users':'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
'user':'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
'webhook':'<path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2"/><path d="M6 17l3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06"/><path d="M12 6l3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8"/>',
'file-text':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
'arrow-up-right':'<path d="M7 17L17 7M7 7h10v10"/>',
'sun':'<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
'moon':'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
'command':'<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>',
'pause':'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
'play':'<path d="M5 3l14 9-14 9V3z"/>',
'check-circle':'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>',
'loader':'<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>',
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
function toggle(parent,x,y,on,o){o=o||{};var w=36,h=20;var f=card(parent,x,y,w,h,{fill:on?C.ink:C.sunken,border:on?C.ink:C.strong,r:10});circle(f,on?w-17:3,3,14,on?'#0A0A0A':'#7A7A7A');return f;}
function checkbox(parent,x,y,checked,o){o=o||{};var d=16;var f=card(parent,x,y,d,d,{fill:checked?C.ink:C.sunken,border:checked?C.ink:C.strong,r:4});if(checked)svgIcon(f,'check',2,2,12,'#0A0A0A');return f;}
function newScreen(page,name,x){var old=page.children.filter(function(c){return c.name===name;});for(var i=0;i<old.length;i++)old[i].remove();var f=figma.createFrame();page.appendChild(f);f.name=name;f.resize(1440,900);f.x=x;f.y=0;f.fills=[{type:'SOLID',color:hex(C.bg)}];f.clipsContent=true;return f;}
/* Page 20 — App Chrome: shared helpers (extends design/figma-prelude.js) */
ICONS['chevron-up'] = '<path d="M6 15l6-6 6 6"/>';
ICONS['log-out'] = '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>';
ICONS['help-circle'] = '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>';
ICONS['monitor'] = '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>';
ICONS['camera'] = '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>';
ICONS['user-plus'] = '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>';
ICONS['check-check'] = '<path d="M18 6L7 17l-5-5"/><path d="M22 10l-7.5 7.5L13 16"/>';
ICONS['inbox'] = '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>';
ICONS['map-pin'] = '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>';
ICONS['cpu'] = '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>';
ICONS['git-branch'] = '<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>';
ICONS['chevrons-up-down'] = '<path d="M7 15l5 5 5-5M7 9l5-5 5 5"/>';

var BRAND = {
  claude: '<g stroke="#D97757" stroke-width="2.1" stroke-linecap="round" fill="none"><path d="M12 3.2v17.6M3.2 12h17.6M5.8 5.8l12.4 12.4M18.2 5.8L5.8 18.2"/><path d="M12 3.2v4M12 16.8v4M3.2 12h4M16.8 12h4" stroke-width="2.6"/></g>',
  openai: '<g fill="none" stroke="#FAFAFA" stroke-width="1.7"><ellipse cx="12" cy="7.4" rx="3.1" ry="5.4"/><ellipse cx="12" cy="7.4" rx="3.1" ry="5.4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="7.4" rx="3.1" ry="5.4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.4" fill="#FAFAFA" stroke="none"/></g>',
  github: '<path fill="#FAFAFA" d="M12 .6C5.7.6.6 5.7.6 12c0 5.1 3.3 9.4 7.8 10.9.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.2-1.3-5.2-5.7 0-1.3.4-2.3 1.2-3.1-.1-.3-.5-1.5.1-3 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.5.2 2.7.1 3 .7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.2 5.7.4.4.8 1.1.8 2.1v3.2c0 .3.2.7.8.6A11.4 11.4 0 0 0 23.4 12C23.4 5.7 18.3.6 12 .6z"/>',
  google: '<path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.4z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9l3.3-2.6z"/><path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.9 5.5l3.3 2.6C7.2 7.8 9.4 6.1 12 6.1z"/>',
  microsoft: '<rect x="2" y="2" width="9" height="9" fill="#F25022"/><rect x="13" y="2" width="9" height="9" fill="#7FBA00"/><rect x="2" y="13" width="9" height="9" fill="#00A4EF"/><rect x="13" y="13" width="9" height="9" fill="#FFB900"/>',
  slack: '<rect x="10.4" y="2" width="3.2" height="8.4" rx="1.6" fill="#36C5F0"/><rect x="13.6" y="10.4" width="8.4" height="3.2" rx="1.6" fill="#2EB67D"/><rect x="10.4" y="13.6" width="3.2" height="8.4" rx="1.6" fill="#ECB22E"/><rect x="2" y="10.4" width="8.4" height="3.2" rx="1.6" fill="#E01E5A"/>',
  figma: '<path fill="#F24E1E" d="M8.5 2H12v6.7H8.5a3.35 3.35 0 1 1 0-6.7z"/><path fill="#FF7262" d="M12 2h3.5a3.35 3.35 0 1 1 0 6.7H12V2z"/><path fill="#A259FF" d="M12 8.7h3.5a3.35 3.35 0 1 1 0 6.7H12V8.7z"/><path fill="#1ABCFE" d="M8.5 8.7H12v6.7H8.5a3.35 3.35 0 1 1 0-6.7z"/><path fill="#0ACF83" d="M8.5 15.4H12v3.3a3.35 3.35 0 1 1-3.5-3.3z"/>',
  vercel: '<path fill="#FAFAFA" d="M12 3l10 17.5H2L12 3z"/>',
  linear: '<circle cx="12" cy="12" r="9.2" fill="none" stroke="#FAFAFA" stroke-width="1.7"/><path d="M4.6 14.6l4.8 4.8M4.1 11.2l8.7 8.7M5.1 7.8l11.1 11.1M7.6 5.1l11.3 11.3" stroke="#FAFAFA" stroke-width="1.5" stroke-linecap="round"/>',
  stripe: '<rect x="2" y="2" width="20" height="20" rx="5" fill="#635BFF"/><path fill="#fff" d="M12.3 10.2c-1.6-.5-2.2-.8-2.2-1.4 0-.5.4-.8 1.2-.8 1 0 2 .3 3 .8V6.3a8 8 0 0 0-3-.5c-2.5 0-4.2 1.3-4.2 3.3 0 2.2 1.7 3 4 3.7 1.6.5 2 .9 2 1.5s-.5 1-1.4 1c-1.1 0-2.4-.4-3.5-1v2.6c1.1.5 2.3.7 3.5.7 2.6 0 4.4-1.2 4.4-3.4 0-2.3-1.8-3.2-3.8-3.8z"/>',
  notion: '<rect x="2" y="2" width="20" height="20" rx="4" fill="#FAFAFA"/><path fill="#0A0A0A" d="M7 17V7l2.2-.3 5 7.6V7h2v10l-2 .3-5.2-7.9V17H7z"/>'
};

function gradFill(node, c1, c2) {
  node.fills = [{
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[1, 0, 0], [0, 1, 0]],
    gradientStops: [
      { position: 0, color: { r: hex(c1).r, g: hex(c1).g, b: hex(c1).b, a: 1 } },
      { position: 1, color: { r: hex(c2).r, g: hex(c2).g, b: hex(c2).b, a: 1 } }
    ]
  }];
}

function brandGlyph(parent, name, x, y, size) {
  var body = BRAND[name] || BRAND.claude;
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24">' + body + '</svg>';
  var n = figma.createNodeFromSvg(svg);
  parent.appendChild(n);
  n.x = x; n.y = y; n.name = 'brand/' + name;
  n.fills = []; n.clipsContent = false;
  return n;
}

function logoTile(parent, name, x, y, size, o) {
  o = o || {};
  var pal = {
    claude: ['#1B1411', '#3D2A20'],
    openai: ['#0F0F0F', '#2A2A2A'],
    github: ['#101010', '#262626'],
    google: ['#101010', '#262626'],
    slack: ['#101010', '#262626'],
    figma: ['#101010', '#262626'],
    linear: ['#101010', '#262626'],
    vercel: ['#0F0F0F', '#242424'],
    stripe: ['#12101F', '#2A2550'],
    notion: ['#101010', '#262626']
  };
  var p = pal[name] || ['#111111', '#262626'];
  var f = card(parent, x, y, size, size, { fill: o.fill || p[0], border: o.border || p[1], r: o.r === undefined ? Math.round(size * 0.27) : o.r });
  var gs = Math.round(size * 0.56);
  brandGlyph(f, name, Math.round((size - gs) / 2), Math.round((size - gs) / 2), gs);
  return f;
}

function avatarGrad(parent, x, y, size, initials, c1, c2, o) {
  o = o || {};
  var e = figma.createEllipse();
  parent.appendChild(e);
  e.x = x; e.y = y; e.resize(size, size);
  gradFill(e, c1 || '#5B7CFA', c2 || '#A855F7');
  e.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.14 } }];
  e.strokeWeight = 1; e.strokeAlign = 'INSIDE';
  var fs = o.fs || Math.round(size * 0.34);
  T(parent, x, y + Math.round((size - fs * 1.36) / 2) - 0.5, initials, { size: fs, fw: 'sb', color: '#FFFFFF', w: size, align: 'CENTER' });
  if (o.presence) {
    var d = Math.round(size * 0.3);
    if (d < 9) d = 9;
    circle(parent, x + size - d - 1, y + size - d - 1, d + 2, '#000000');
    circle(parent, x + size - d, y + size - d, d, o.presence);
  }
  return e;
}

ICONS['smartphone'] = '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>';

function chip2(parent, x, y, label, color, iconName, o) {
o = o || {};
var h = o.h || 24;
var size = o.size || 11;
var lh = o.lh || Math.round(size * 1.27);
var fw = o.fw || 'sb';
var iconSize = o.iconSize || 14;
var gap = o.gap !== undefined ? o.gap : 6;
var padX = o.padX !== undefined ? o.padX : (iconName ? 10 : 9);
var f = card(parent, x, y, o.w || 10, h, {
fill: o.fill || mix(color, C.card, 0.13),
border: o.border || mix(color, C.card, 0.34),
r: h / 2
});
var ic = iconName ? svgIcon(f, iconName, 0, 0, iconSize, color) : null;
var t = T(f, 0, 0, label, { size: size, fw: fw, color: color, lh: lh });
var tw = t.width;
var contentW = (ic ? iconSize + gap : 0) + tw;
var w = o.w ? Math.max(o.w, Math.ceil(contentW + 12)) : Math.ceil(contentW + padX * 2);
f.resize(w, h);
var startX = Math.round((w - contentW) / 2);
if (ic) { ic.x = startX; ic.y = Math.round((h - iconSize) / 2); }
t.x = startX + (ic ? iconSize + gap : 0);
t.y = Math.round((h - lh) / 2);
f.name = 'chip/' + label;
return f;
}
function btn2(parent, x, y, label, o) {
o = o || {};
var variant = o.v || 'secondary';
var h = o.h || 32;
var size = o.size || 12;
var lh = o.lh || Math.round(size * 1.25);
var iconSize = o.iconSize || 16;
var gap = o.gap !== undefined ? o.gap : 6;
var padX = o.padX !== undefined ? o.padX : 14;
var bg = variant === 'primary' ? C.ink : variant === 'dangerSolid' ? C.failed : variant === 'disabled' ? '#0D0D0D' : variant === 'ghost' ? null : variant === 'danger' ? '#0E0808' : C.card;
var bd = variant === 'primary' ? C.ink : variant === 'dangerSolid' ? C.failed : variant === 'disabled' ? C.hair : variant === 'ghost' ? null : variant === 'danger' ? mix(C.failed, C.card, 0.45) : C.strong;
var fg = variant === 'primary' ? '#0A0A0A' : variant === 'dangerSolid' ? '#1A0505' : variant === 'disabled' ? '#5E5E5E' : variant === 'danger' ? C.failed : C.ink;
var f = card(parent, x, y, 10, h, { fill: bg, border: bd, r: o.r === undefined ? 7 : o.r });
var ic = o.icon ? svgIcon(f, o.icon, 0, 0, iconSize, o.iconColor || fg) : null;
var t = T(f, 0, 0, label, { size: size, fw: o.fw || 'sb', color: fg, lh: lh });
var contentW = (ic ? iconSize + gap : 0) + t.width;
var w = o.w ? Math.max(o.w, Math.ceil(contentW + 12)) : Math.ceil(contentW + padX * 2);
f.resize(w, h);
var startX = Math.round((w - contentW) / 2);
if (ic) { ic.x = startX; ic.y = Math.round((h - iconSize) / 2); }
t.x = startX + (ic ? iconSize + gap : 0);
t.y = Math.round((h - lh) / 2);
f.name = 'btn/' + label;
return f;
}
function iconBtn2(parent, x, y, name, o) {
o = o || {};
var size = o.size || 32;
var ic = o.iconSize || 16;
var state = o.state || 'idle';
var fill = state === 'active' ? '#1A1A1A' : state === 'hover' ? '#141414' : (o.fill || null);
var border = state === 'active' ? '#2C2C2C' : state === 'hover' ? '#242424' : (o.border || false);
var f = card(parent, x, y, size, size, { fill: fill, border: border, r: o.r === undefined ? 8 : o.r });
svgIcon(f, name, Math.round((size - ic) / 2), Math.round((size - ic) / 2), ic, state === 'idle' ? (o.color || C.ink2) : C.ink);
f.name = 'iconbtn/' + name;
return f;
}
function kb2(parent, x, y, label, o) {
o = o || {};
var h = o.h || 20;
var size = o.size || 10;
var lh = o.lh || Math.round(size * 1.3);
var f = card(parent, x, y, 10, h, { fill: o.fill || '#141414', border: o.border || '#2C2C2C', r: o.r === undefined ? 5 : o.r });
var t = T(f, 0, 0, label, { size: size, mono: true, color: o.color || C.ink2, lh: lh });
var w = o.w || Math.max(20, Math.ceil(t.width) + 12);
f.resize(w, h);
t.resize(w, lh);
t.textAutoResize = 'HEIGHT';
t.textAlignHorizontal = 'CENTER';
t.x = 0;
t.y = Math.round((h - lh) / 2);
f.name = 'kbd/' + label;
return f;
}
function avatar2(parent, x, y, size, initials, c1, c2, o) {
o = o || {};
var e = figma.createEllipse();
parent.appendChild(e);
e.x = x; e.y = y; e.resize(size, size);
gradFill(e, c1 || '#5B7CFA', c2 || '#A855F7');
e.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.14 } }];
e.strokeWeight = 1; e.strokeAlign = 'INSIDE';
var fs = o.fs || Math.round(size * 0.34);
var lh = Math.round(fs * 1.25);
T(parent, x, Math.round(y + (size - lh) / 2), initials, { size: fs, fw: 'sb', color: '#FFFFFF', w: size, align: 'CENTER', lh: lh });
if (o.presence) {
var d = Math.round(size * 0.3);
if (d < 9) d = 9;
circle(parent, x + size - d - 1, y + size - d - 1, d + 2, '#000000');
circle(parent, x + size - d, y + size - d, d, o.presence);
}
return e;
}
function wsTile2(parent, x, y, size, initials, c1, c2, o) {
o = o || {};
var f = figma.createFrame();
parent.appendChild(f);
f.x = x; f.y = y; f.resize(size, size);
f.cornerRadius = o.r === undefined ? Math.round(size * 0.26) : o.r;
gradFill(f, c1 || '#4F6BED', c2 || '#8B5CF6');
f.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 0.16 } }];
f.strokeWeight = 1; f.strokeAlign = 'INSIDE';
f.clipsContent = false;
var fs = o.fs || Math.round(size * 0.36);
var lh = Math.round(fs * 1.25);
T(f, 0, Math.round((size - lh) / 2), initials, { size: fs, fw: 'sb', color: '#FFFFFF', w: size, align: 'CENTER', lh: lh });
return f;
}
function select2(parent, x, y, w, h, value, o) {
o = o || {};
var lh = o.lh || 15;
var f = card(parent, x, y, w, h, { fill: o.fill || '#050505', border: o.border || '#2C2C2C', r: 7 });
var tx = 12;
if (o.icon) {
svgIcon(f, o.icon, 11, Math.round((h - 15) / 2), 15, C.ink2);
tx = 34;
}
T(f, tx, Math.round((h - lh) / 2), value, { size: o.size || 12, fw: o.fw || 'r', color: o.color || C.ink, lh: lh });
svgIcon(f, 'chevron-down', w - 25, Math.round((h - 14) / 2), 14, C.muted);
return f;
}
function input2(parent, x, y, w, val, o) {
o = o || {};
var h = o.h || 36;
var size = o.size || 12;
var lh = o.lh || Math.round(size * 1.25);
var f = card(parent, x, y, w, h, { fill: o.fill || C.sunken, border: o.border || C.strong, r: 7 });
var tx = 12;
if (o.icon) {
svgIcon(f, o.icon, 10, Math.round((h - 15) / 2), 15, o.iconColor || C.muted);
tx = 32;
}
T(f, tx, Math.round((h - lh) / 2), val, { size: size, mono: o.mono, color: o.placeholder ? C.muted : (o.color || C.ink), lh: lh });
if (o.right) T(f, 0, Math.round((h - 13) / 2), o.right, { size: 11, color: C.muted, w: w - 12, align: 'RIGHT', lh: 13 });
if (o.chevron) svgIcon(f, 'chevron-down', w - 24, Math.round((h - 14) / 2), 14, C.muted);
return f;
}
function searchRow2(parent, x, y, w, placeholder, o) {
o = o || {};
var h = o.h || 36;
var f = card(parent, x, y, w, h, { fill: o.fill || '#111111', border: o.border || '#222222', r: 8 });
svgIcon(f, 'search', 11, Math.round((h - 15) / 2), 15, C.muted);
T(f, 34, Math.round((h - 14) / 2), placeholder, { size: 11.5, color: C.muted, lh: 14 });
if (o.kbd) kb2(f, w - 12 - (o.kbdW || 28), Math.round((h - 20) / 2), o.kbd, { w: o.kbdW || 28 });
return f;
}
function rtext2(parent, rightX, y, str, o) {
o = o || {};
var t = T(parent, 0, y, str, o);
t.x = rightX - Math.round(t.width);
return t;
}
function ctext2(parent, cx, y, str, o) {
o = o || {};
var t = T(parent, 0, y, str, o);
t.x = cx - Math.round(t.width / 2);
return t;
}
function sectionLabel2(parent, x, y, label, o) {
o = o || {};
return T(parent, x, y, label, { size: o.size || 9.5, fw: 'sb', color: o.color || C.muted, ls: o.ls === undefined ? 0.85 : o.ls, lh: o.lh || 12 });
}
function navRow20v2(s, label, iconName, count, y, active) {
var f = card(s, 8, y, 196, 30, { fill: active ? '#121212' : null, border: active ? '#242424' : false, r: 7 });
if (active) rect(f, 0, 8, 2, 14, '#FAFAFA');
svgIcon(f, iconName, 11, 7.5, 15, active ? C.ink : '#8A8A8A');
T(f, 36, 7.5, label, { size: 12, fw: active ? 'm' : 'r', color: active ? C.ink : C.ink2, lh: 15 });
if (count) T(f, 0, 8.5, count, { size: 10, color: active ? C.ink2 : C.muted, w: 180, align: 'RIGHT', mono: true, lh: 13 });
return f;
}
function sidebar20v2(root, active) {
var s = card(root, 0, 0, 212, 900, { fill: C.sunken, border: false, r: 0 });
vline(s, 211, 0, 900, C.hair);
brandMark(s, 16, 17, 22, C.ink);
T(s, 45, 18.5, 'cadelora', { size: 15.5, fw: 'b', color: C.ink, ls: -0.35, lh: 19 });
svgIcon(s, 'chevrons-up-down', 182, 21.5, 13, '#5A5A5A');
hline(s, 0, 55, 212, C.hair);
T(s, 20, 74, 'Workspace', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9, lh: 12 });
var items = [
['Runs', 'play-circle', '1,284'],
['Actions', 'alert-circle', '7'],
['Schedules', 'calendar', '9'],
['Batches', 'layers', '2'],
['Queues', 'list', '6'],
['Workers', 'server', '14'],
['Sandboxes', 'box', '3']
];
var y = 94;
for (var i = 0; i < items.length; i++) {
navRow20v2(s, items[i][0], items[i][1], items[i][2], y, active === items[i][0]);
y += 34;
}
T(s, 20, y + 18, 'Manage', { size: 9.5, fw: 'sb', color: C.muted, ls: 0.9, lh: 12 });
y += 38;
var items2 = [
['Notifications', 'bell', '3'],
['Usage & billing', 'credit-card', ''],
['Settings', 'sliders', '']
];
for (var j = 0; j < items2.length; j++) {
navRow20v2(s, items2[j][0], items2[j][1], items2[j][2], y, active === items2[j][0]);
y += 34;
}
hline(s, 0, 792, 212, C.hair);
var foot = [['Status', 'pulse', true], ['Docs', 'book', true]];
var fy = 808;
for (var k = 0; k < foot.length; k++) {
svgIcon(s, foot[k][1], 18, fy + 7, 16, C.ink2);
var ft = T(s, 44, fy + 7.5, foot[k][0], { size: 12, color: C.ink2, lh: 15 });
svgIcon(s, 'arrow-up-right', 44 + Math.round(ft.width) + 8, fy + 9.5, 11, C.muted);
fy += 30;
}
svgIcon(s, 'moon', 18, fy + 7, 16, C.ink2);
T(s, 44, fy + 7.5, 'Dark', { size: 12, color: C.ink2, lh: 15 });
kb2(s, 156, fy + 6, '⌘L', { h: 18, size: 9 });
return s;
}
function topbar20v2(root, o) {
o = o || {};
var t = card(root, 212, 0, 1228, 56, { fill: C.bg, border: false, r: 0 });
var hl = rect(t, 0, 0, 1228, 1, '#FFFFFF'); hl.opacity = 0.04;
hline(t, 0, 55, 1228, C.hair);
var ws = o.ws || {};
var wsbg = card(t, 24, 10, 174, 36, { fill: ws.active ? '#161616' : (ws.hover ? '#111111' : null), border: ws.active ? '#2C2C2C' : (ws.hover ? '#222222' : false), r: 8 });
wsTile2(wsbg, 5, 5, 26, 'AP', '#4F6BED', '#8B5CF6', { fs: 9.5 });
T(wsbg, 39, 10.5, 'Acme Production', { size: 12, fw: 'sb', color: C.ink, lh: 15 });
svgIcon(wsbg, ws.active ? 'chevron-up' : 'chevron-down', 154, 11, 14, ws.active ? C.ink : C.muted);
vline(t, 208, 16, 24, '#1F1F1F');
var crumbs = o.crumbs || [{ label: 'Runs', icon: 'play-circle' }];
var cx = 222;
for (var i = 0; i < crumbs.length; i++) {
var c = crumbs[i];
var last = i === crumbs.length - 1;
if (c.icon) {
svgIcon(t, c.icon, cx, 20.5, 15, last ? C.ink2 : '#6E6E6E');
cx += 21;
}
var ct = T(t, cx, 20.5, c.label, { size: c.mono ? 11.5 : 12, fw: last ? 'sb' : 'r', color: last ? C.ink : C.ink2, mono: c.mono, lh: 15 });
cx += Math.round(ct.width) + 9;
if (!last) {
svgIcon(t, 'chevron-right', cx, 22, 12, '#4A4A4A');
cx += 18;
}
}
var sr = o.search || {};
var sb = card(t, 612, 12, 284, 32, { fill: sr.active ? '#111111' : '#0A0A0A', border: sr.active ? '#3A3A3A' : '#1E1E1E', r: 8 });
if (sr.focus) {
var ring = card(t, 609, 9, 290, 38, { fill: null, border: C.focus, r: 10 });
ring.opacity = 0.4;
}
svgIcon(sb, 'search', 10, 8.5, 15, sr.active ? C.ink : C.muted);
if (sr.text) {
var st = T(sb, 32, 9, sr.text, { size: 11.5, fw: 'm', color: C.ink, lh: 14 });
if (sr.caret) rect(sb, 32 + Math.round(st.width) + 2, 9, 1.5, 14, C.ink);
kb2(sb, 240, 6, 'esc', { w: 34 });
} else {
T(sb, 32, 9, sr.placeholder || 'Search or jump to…', { size: 11.5, color: C.muted, lh: 14 });
kb2(sb, 240, 6, '⌘K', { w: 34 });
}
var env = o.env || {};
var ep = card(t, 904, 12, 156, 32, { fill: env.hover ? '#121212' : '#0A0A0A', border: env.hover ? '#242424' : '#1E1E1E', r: 8 });
circle(ep, 8, 10, 12, C.success).opacity = 0.16;
circle(ep, 11, 13, 6, C.success);
T(ep, 24, 9, 'production', { size: 11.5, fw: 'sb', color: C.ink, lh: 14 });
T(ep, 97, 9.5, 'US East', { size: 10.5, color: C.muted, lh: 13 });
svgIcon(ep, 'chevron-down', 133, 9.5, 13, C.muted);
iconBtn2(t, 1070, 12, 'help-circle', { state: o.helpState || 'idle' });
var bell = o.bell || {};
var bb = iconBtn2(t, 1110, 12, 'bell', { state: bell.active ? 'active' : 'idle' });
if (bell.count) {
var str = String(bell.count);
var bw = str.length > 1 ? 21 : 17;
var bdg = card(bb, 32 - bw, 1, bw, 17, { fill: C.ink, border: '#000000', r: 8.5, bw: 1.5 });
T(bdg, 0, 2, str, { size: 9.5, fw: 'b', color: '#0A0A0A', w: bw, align: 'CENTER', lh: 12 });
}
vline(t, 1154, 16, 24, '#1F1F1F');
var av = o.avatar || {};
var ab = card(t, 1168, 12, 32, 32, { fill: av.active ? '#161616' : null, border: av.active ? '#2C2C2C' : false, r: 9 });
avatar2(ab, 2, 2, 28, 'MO', '#5B7CFA', '#A855F7', { presence: C.success, fs: 10.5 });
if (av.hover) card(t, 1168, 12, 32, 32, { fill: null, border: '#242424', r: 9 });
return t;
}
function popover2(parent, x, y, w, h, o) {
o = o || {};
var f = card(parent, x, y, w, h, { fill: o.fill || '#0B0B0B', border: o.border || '#2C2C2C', r: o.r === undefined ? 14 : o.r });
f.effects = [
{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.6 }, offset: { x: 0, y: 24 }, radius: 56, spread: 0, visible: true, blendMode: 'NORMAL' },
{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.4 }, offset: { x: 0, y: 4 }, radius: 12, spread: 0, visible: true, blendMode: 'NORMAL' }
];
var hl = rect(f, 1, 0, w - 2, 1, '#FFFFFF'); hl.opacity = 0.06;
return f;
}
function dimContent(root, opacity) {
var d = rect(root, 0, 56, 1440, 844, '#000000');
d.opacity = opacity === undefined ? 0.6 : opacity;
return d;
}
function fadeBelowTopbar(root) {
for (var i = 0; i < 14; i++) {
var r = rect(root, 212, 56 + i, 1228, 1, '#000000');
r.opacity = 0.55 * Math.pow(1 - i / 14, 2);
}
}
function pageTitle20v2(root, title, sub, actions) {
T(root, 236, 78, title, { size: 20, fw: 'b', color: C.ink, ls: -0.3, lh: 24 });
if (sub) T(root, 236, 107, sub, { size: 12, color: C.muted, lh: 15 });
if (actions && actions.length) {
var x = 1412;
for (var i = actions.length - 1; i >= 0; i--) {
var a = actions[i];
btn2(root, x - a.w, 80, a.label, { w: a.w, h: 32, v: a.v || 'secondary', icon: a.icon, size: 12 });
x -= a.w + 8;
}
}
}
function tabRow20v2(root, items, active, y, o) {
o = o || {};
var x = 236;
var total = o.width || 1176;
for (var i = 0; i < items.length; i++) {
var it = items[i];
var lab = typeof it === 'string' ? it : it.label;
var on = lab === active;
var t = T(root, x, y, lab, { size: 12, fw: on ? 'sb' : 'm', color: on ? C.ink : C.muted, lh: 15 });
var tw = Math.round(t.width);
if (it.count !== undefined) {
var cntStr = typeof it.count === 'number' ? String(it.count).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : String(it.count);
var badge = chip2(root, x + tw + 7, y - 1.5, cntStr, on ? C.ink2 : C.muted, null, {
h: 18, size: 10, lh: 13, padX: 6,
fill: on ? '#1A1A1A' : '#0F0F0F', border: on ? '#2C2C2C' : '#1E1E1E'
});
tw += 7 + badge.width;
}
if (on) rect(root, x, y + 22, tw, 2, C.ink);
x += tw + 26;
}
hline(root, 236, y + 24, total, C.hair);
}
function statusTile2(parent, x, y, tone, iconName, size, iconSize) {
size = size || 26; iconSize = iconSize || 14;
var t = ROW_TONE[tone] || ROW_TONE.queued;
var f = card(parent, x, y, size, size, { fill: t[0], border: t[1], r: Math.round(size * 0.27) });
svgIcon(f, iconName || 'play-circle', Math.round((size - iconSize) / 2), Math.round((size - iconSize) / 2), iconSize, t[2]);
return f;
}
function runStatusChip2(parent, x, y, label, tone, h) {
var icon = tone === 'failed' ? 'alert-triangle' : tone === 'retry' ? 'clock' : tone === 'running' ? 'loader' : tone === 'queued' ? 'clock' : 'check-circle';
return chip2(parent, x, y, label, ROW_TONE[tone][2], icon, { h: h || 24, size: 11, fw: 'sb', iconSize: 14, padX: 10 });
}
function runsContent20(root) {
pageTitle20v2(root, 'Runs', 'Every run in Acme Production, newest first.', [
{ label: 'Export', w: 94, icon: 'download' },
{ label: 'Run task', w: 112, v: 'primary', icon: 'play' }
]);
var kpis = [
{ label: 'Running now', value: '18', chip: 'Live', tone: 'running' },
{ label: 'Succeeded · last 24h', value: '1,284', chip: '+8.2%', tone: 'success' },
{ label: 'Needs attention', value: '7', chip: '2 new', tone: 'failed' },
{ label: 'Success rate', value: '96.4%', chip: 'of 1,331 finished', tone: 'neutral' }
];
for (var k = 0; k < kpis.length; k++) {
var kx = 236 + k * 298;
var kc = card(root, kx, 136, 282, 72, { fill: C.card, border: C.hair, r: 10 });
T(kc, 16, 12, kpis[k].label, { size: 10.5, fw: 'm', color: C.muted, lh: 13 });
T(kc, 16, 31, kpis[k].value, { size: 21, fw: 'b', color: C.ink, ls: -0.4, lh: 25 });
if (kpis[k].tone === 'neutral') {
rtext2(kc, 266, 28.5, kpis[k].chip, { size: 10.5, color: C.muted, lh: 13 });
} else {
var ch = chip2(kc, 0, 24, kpis[k].chip, ROW_TONE[kpis[k].tone][2], null, { h: 22, size: 11, lh: 14, padX: 9 });
ch.x = 282 - 16 - ch.width;
}
}
tabRow20v2(root, [{ label: 'All', count: 1284 }, { label: 'Running', count: 18 }, { label: 'Needs attention', count: 7 }, { label: 'Succeeded', count: 1246 }], 'All', 224);
searchRow2(root, 930, 220, 180, 'Filter runs…', { h: 30 });
var sel1 = card(root, 1118, 220, 118, 30, { fill: C.card, border: '#242424', r: 7 });
T(sel1, 11, 8, 'All statuses', { size: 11, color: C.ink2, lh: 14 });
svgIcon(sel1, 'chevron-down', 96, 8.5, 13, C.muted);
var sel2 = card(root, 1244, 220, 134, 30, { fill: C.card, border: '#242424', r: 7 });
svgIcon(sel2, 'clock', 10, 8, 14, C.muted);
T(sel2, 30, 8, 'Last 24 hours', { size: 11, color: C.ink2, lh: 14 });
svgIcon(sel2, 'chevron-down', 111, 8.5, 13, C.muted);
iconBtn2(root, 1382, 220, 'more', { size: 30, iconSize: 15 });
var tc = card(root, 236, 268, 1176, 568, { fill: C.card, border: C.hair, r: 10, clip: true });
rect(tc, 0, 0, 1176, 36, C.sunken);
hline(tc, 0, 36, 1176, C.hair);
var heads = [['RUN', 20], ['TASK', 260], ['QUEUE', 470], ['STATUS', 590], ['ATTEMPT', 720], ['DURATION', 820], ['STARTED', 930]];
for (var h = 0; h < heads.length; h++) sectionLabel2(tc, heads[h][1], 12, heads[h][0], { size: 9.5 });
var rows = [
{ id: 'run_9f3k2a', task: 'Generate invoice PDF', ver: 'v2.4.1', queue: 'billing', status: 'Running', tone: 'running', attempt: '1 of 3', dur: '1.2s', started: '14:32:08' },
{ id: 'run_8c1d04', task: 'Sync Stripe payouts', ver: 'v1.9.0', queue: 'payments', status: 'Failed', tone: 'failed', attempt: '3 of 3', dur: '4.8s', started: '14:30:41' },
{ id: 'run_7b22e1', task: 'Export usage report', ver: 'v3.1.2', queue: 'reports', status: 'Succeeded', tone: 'success', attempt: '1 of 1', dur: '12.4s', started: '14:28:19' },
{ id: 'run_6a90cc', task: 'Send dunning email', ver: 'v2.0.7', queue: 'billing', status: 'Retry in 2m', tone: 'retry', attempt: '2 of 5', dur: '0.9s', started: '14:26:02' },
{ id: 'run_5f18b7', task: 'Reconcile ledger', ver: 'v1.9.0', queue: 'payments', status: 'Succeeded', tone: 'success', attempt: '1 of 1', dur: '8.1s', started: '14:24:55' },
{ id: 'run_4e77a0', task: 'Index customer files', ver: 'v0.8.3', queue: 'storage', status: 'Running', tone: 'running', attempt: '1 of 2', dur: '3.6s', started: '14:23:30' },
{ id: 'run_3d02f9', task: 'Refresh FX rates', ver: 'v1.9.0', queue: 'payments', status: 'Queued', tone: 'queued', attempt: '1 of 1', dur: '—', started: '14:22:14' },
{ id: 'run_2c91be', task: 'Render monthly statement', ver: 'v2.4.1', queue: 'reports', status: 'Succeeded', tone: 'success', attempt: '1 of 1', dur: '22.7s', started: '14:20:08' }
];
for (var r = 0; r < rows.length; r++) {
var d = rows[r];
var ry = 36 + r * 62;
if (r === 0) rect(tc, 0, ry, 1176, 62, '#0E0E0E');
if (r > 0) hline(tc, 0, ry, 1176, '#141414');
var iconName = d.tone === 'failed' ? 'alert-triangle' : d.tone === 'success' ? 'check' : d.tone === 'retry' ? 'refresh' : d.tone === 'queued' ? 'clock' : 'play';
statusTile2(tc, 20, ry + 18, d.tone, iconName, 26, 14);
T(tc, 56, ry + 16, d.id, { size: 11.5, mono: true, fw: 'm', color: C.ink, lh: 15 });
T(tc, 56, ry + 34, d.tone === 'running' ? 'Started 2m ago' : d.tone === 'failed' ? 'Failed 3m ago' : 'Finished', { size: 10, color: C.muted, lh: 12 });
T(tc, 260, ry + 16, d.task, { size: 12, fw: 'm', color: C.ink, lh: 15 });
T(tc, 260, ry + 34, d.ver, { size: 10, mono: true, color: C.muted, lh: 12 });
T(tc, 470, ry + 23.5, d.queue, { size: 11.5, color: C.ink2, lh: 15 });
runStatusChip2(tc, 590, ry + 19, d.status, d.tone, 24);
T(tc, 720, ry + 23.5, d.attempt, { size: 11.5, color: C.ink2, lh: 15 });
T(tc, 820, ry + 23.5, d.dur, { size: 11, mono: true, color: d.dur === '—' ? C.muted : C.ink2, lh: 15 });
T(tc, 930, ry + 23.5, d.started, { size: 11, mono: true, color: C.ink2, lh: 15 });
svgIcon(tc, 'more', 1136, ry + 23, 16, C.muted);
}
hline(tc, 0, 532, 1176, C.hair);
T(tc, 20, 543, 'Showing 1–8 of 1,284 runs', { size: 11, color: C.muted, lh: 14 });
var pb = [['Previous', 82], ['1', 28], ['2', 28], ['3', 28], ['Next', 58]];
var px = 1176 - 20 - (82 + 28 + 28 + 28 + 58 + 4 * 6);
for (var p = 0; p < pb.length; p++) {
var pw = pb[p][1];
var pbg = card(tc, px, 538, pw, 24, { fill: p === 1 ? '#1A1A1A' : null, border: p === 1 ? '#2C2C2C' : (p === 0 || p === 4 ? '#1E1E1E' : null), r: 6 });
T(pbg, 0, 5.5, pb[p][0], { size: 10.5, fw: p === 1 ? 'm' : 'r', color: p === 1 ? C.ink : C.muted, w: pw, align: 'CENTER', mono: p > 0 && p < 4, lh: 13 });
px += pw + 6;
}
}
