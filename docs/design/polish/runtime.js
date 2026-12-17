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
/* Cadelora logo prelude — generated from design/logos/logo-paths.json */
var LOGO_PATHS = {"amazonaws":"M6.763 10.036c0 .296.032.535.088.71.064.176.144.368.256.576.04.063.056.127.056.183 0 .08-.048.16-.152.24l-.503.335a.383.383 0 0 1-.208.072c-.08 0-.16-.04-.239-.112a2.47 2.47 0 0 1-.287-.375 6.18 6.18 0 0 1-.248-.471c-.622.734-1.405 1.101-2.347 1.101-.67 0-1.205-.191-1.596-.574-.391-.384-.59-.894-.59-1.533 0-.678.239-1.23.726-1.644.487-.415 1.133-.623 1.955-.623.272 0 .551.024.846.064.296.04.6.104.918.176v-.583c0-.607-.127-1.03-.375-1.277-.255-.248-.686-.367-1.3-.367-.28 0-.568.031-.863.103-.295.072-.583.16-.862.272a2.287 2.287 0 0 1-.28.104.488.488 0 0 1-.127.023c-.112 0-.168-.08-.168-.247v-.391c0-.128.016-.224.056-.28a.597.597 0 0 1 .224-.167c.279-.144.614-.264 1.005-.36a4.84 4.84 0 0 1 1.246-.151c.95 0 1.644.216 2.091.647.439.43.662 1.085.662 1.963v2.586zm-3.24 1.214c.263 0 .534-.048.822-.144.287-.096.543-.271.758-.51.128-.152.224-.32.272-.512.047-.191.08-.423.08-.694v-.335a6.66 6.66 0 0 0-.735-.136 6.02 6.02 0 0 0-.75-.048c-.535 0-.926.104-1.19.32-.263.215-.39.518-.39.917 0 .375.095.655.295.846.191.2.47.296.838.296zm6.41.862c-.144 0-.24-.024-.304-.08-.064-.048-.12-.16-.168-.311L7.586 5.55a1.398 1.398 0 0 1-.072-.32c0-.128.064-.2.191-.2h.783c.151 0 .255.025.31.08.065.048.113.16.16.312l1.342 5.284 1.245-5.284c.04-.16.088-.264.151-.312a.549.549 0 0 1 .32-.08h.638c.152 0 .256.025.32.08.063.048.12.16.151.312l1.261 5.348 1.381-5.348c.048-.16.104-.264.16-.312a.52.52 0 0 1 .311-.08h.743c.127 0 .2.065.2.2 0 .04-.009.08-.017.128a1.137 1.137 0 0 1-.056.2l-1.923 6.17c-.048.16-.104.263-.168.311a.51.51 0 0 1-.303.08h-.687c-.151 0-.255-.024-.32-.08-.063-.056-.119-.16-.15-.32l-1.238-5.148-1.23 5.14c-.04.16-.087.264-.15.32-.065.056-.177.08-.32.08zm10.256.215c-.415 0-.83-.048-1.229-.143-.399-.096-.71-.2-.918-.32-.128-.071-.215-.151-.247-.223a.563.563 0 0 1-.048-.224v-.407c0-.167.064-.247.183-.247.048 0 .096.008.144.024.048.016.12.048.2.08.271.12.566.215.878.279.319.064.63.096.95.096.502 0 .894-.088 1.165-.264a.86.86 0 0 0 .415-.758.777.777 0 0 0-.215-.559c-.144-.151-.416-.287-.807-.415l-1.157-.36c-.583-.183-1.014-.454-1.277-.813a1.902 1.902 0 0 1-.4-1.158c0-.335.073-.63.216-.886.144-.255.335-.479.575-.654.24-.184.51-.32.83-.415.32-.096.655-.136 1.006-.136.175 0 .359.008.535.032.183.024.35.056.518.088.16.04.312.08.455.127.144.048.256.096.336.144a.69.69 0 0 1 .24.2.43.43 0 0 1 .071.263v.375c0 .168-.064.256-.184.256a.83.83 0 0 1-.303-.096 3.652 3.652 0 0 0-1.532-.311c-.455 0-.815.071-1.062.223-.248.152-.375.383-.375.71 0 .224.08.416.24.567.159.152.454.304.877.44l1.134.358c.574.184.99.44 1.237.767.247.327.367.702.367 1.117 0 .343-.072.655-.207.926-.144.272-.336.511-.583.703-.248.2-.543.343-.886.447-.36.111-.734.167-1.142.167zM21.698 16.207c-2.626 1.94-6.442 2.969-9.722 2.969-4.598 0-8.74-1.7-11.87-4.526-.247-.223-.024-.527.272-.351 3.384 1.963 7.559 3.153 11.877 3.153 2.914 0 6.114-.607 9.06-1.852.439-.2.814.287.383.607zM22.792 14.961c-.336-.43-2.22-.207-3.074-.103-.255.032-.295-.192-.063-.36 1.5-1.053 3.967-.75 4.254-.399.287.36-.08 2.826-1.485 4.007-.215.184-.423.088-.327-.151.32-.79 1.03-2.57.695-2.994z","amazons3":"M20.913 13.147l.12-.895c.947.576 1.258.922 1.354 1.071-.16.031-.562.046-1.474-.176zm-2.174 7.988a.547.547 0 0 0-.005.073c0 .084-.207.405-1.124.768a10.28 10.28 0 0 1-1.438.432c-1.405.325-3.128.504-4.853.504-4.612 0-7.412-1.184-7.412-1.704a.547.547 0 0 0-.005-.073L1.81 5.602c.135.078.28.154.432.227.042.02.086.038.128.057.134.062.272.122.417.18l.179.069c.154.058.314.114.478.168.043.013.084.029.13.043.207.065.423.127.646.187l.176.044c.175.044.353.087.534.127a23.414 23.414 0 0 0 .843.17l.121.023c.252.045.508.085.768.122.071.011.144.02.216.03.2.027.4.053.604.077l.24.027c.245.026.49.05.74.07l.081.009c.275.022.552.04.83.056l.233.012c.21.01.422.018.633.025a33.088 33.088 0 0 0 2.795-.026l.232-.011c.278-.016.555-.034.83-.056l.08-.008c.25-.02.497-.045.742-.072l.238-.026c.205-.024.408-.05.609-.077.07-.01.141-.019.211-.03.261-.037.519-.078.772-.122l.111-.02c.215-.04.427-.082.634-.125l.212-.047c.186-.041.368-.085.546-.13l.166-.042c.225-.06.444-.122.654-.189.04-.012.077-.026.115-.038a10.6 10.6 0 0 0 .493-.173c.058-.021.114-.044.17-.066.15-.06.293-.12.43-.185.038-.017.079-.034.116-.052.153-.073.3-.15.436-.228l-.976 7.245c-2.488-.78-5.805-2.292-7.311-3a1.09 1.09 0 0 0-1.088-1.085c-.6 0-1.088.489-1.088 1.088 0 .6.488 1.089 1.088 1.089.196 0 .378-.056.537-.148 1.72.812 5.144 2.367 7.715 3.15zm-7.42-20.047c5.677 0 9.676 1.759 9.75 2.736l-.014.113c-.01.033-.031.067-.048.101-.015.028-.026.057-.047.087-.024.033-.058.068-.09.102-.028.03-.051.06-.084.09-.038.035-.087.07-.133.105-.04.03-.074.06-.119.091-.053.036-.116.071-.177.107-.05.03-.095.06-.15.09-.068.036-.147.073-.222.11-.059.028-.114.057-.177.085-.084.038-.177.074-.268.111-.068.027-.13.054-.203.082-.097.036-.205.072-.31.107-.075.026-.148.053-.228.079-.111.035-.233.069-.35.103-.085.024-.165.05-.253.073-.124.034-.258.065-.389.098-.093.022-.181.046-.278.068-.139.032-.287.061-.433.091-.098.02-.191.041-.293.06-.155.03-.32.057-.482.084-.1.018-.198.036-.302.052-.166.026-.342.048-.515.072-.11.014-.213.03-.325.044-.181.023-.372.041-.56.06-.11.012-.218.025-.332.036-.188.016-.386.029-.58.043-.122.009-.24.02-.364.028-.207.012-.422.02-.635.028-.12.005-.234.012-.354.016a35.605 35.605 0 0 1-2.069 0c-.12-.004-.234-.011-.352-.016-.214-.008-.43-.016-.637-.028-.122-.008-.238-.02-.36-.027-.195-.015-.394-.028-.584-.044-.11-.01-.215-.024-.324-.035-.19-.02-.384-.038-.568-.06l-.315-.044c-.176-.024-.355-.046-.525-.073-.1-.015-.192-.033-.29-.05-.167-.028-.335-.055-.494-.086-.096-.018-.183-.038-.276-.056-.151-.032-.305-.062-.45-.095-.09-.02-.173-.043-.26-.064-.138-.034-.277-.067-.407-.102-.082-.022-.157-.046-.235-.069a11.75 11.75 0 0 1-.368-.108c-.075-.024-.141-.049-.213-.073-.11-.037-.223-.075-.325-.113-.067-.025-.125-.051-.188-.077-.096-.038-.195-.076-.282-.115-.06-.027-.11-.054-.166-.08-.08-.039-.162-.077-.233-.116-.052-.028-.094-.055-.142-.084-.063-.038-.13-.075-.185-.113-.043-.029-.075-.058-.113-.086-.048-.037-.098-.073-.139-.11-.032-.029-.054-.057-.08-.087-.033-.035-.069-.07-.093-.104-.02-.03-.031-.058-.046-.086-.018-.035-.039-.068-.049-.102l-.015-.113c.076-.977 4.074-2.736 9.748-2.736zm12.182 12.124c-.118-.628-.84-1.291-2.31-2.128l.963-7.16a.531.531 0 0 0 .005-.073C22.16 1.581 16.447 0 11.32 0 6.194 0 .482 1.581.482 3.851a.58.58 0 0 0 .005.072L2.819 21.25c.071 2.002 5.236 2.75 8.5 2.75 1.805 0 3.615-.188 5.098-.531.598-.138 1.133-.3 1.592-.48 1.18-.467 1.789-1.053 1.813-1.739l.945-7.018c.557.131 1.016.197 1.389.197.54 0 .902-.137 1.134-.413a.956.956 0 0 0 .21-.804Z","anthropic":"M17.3041 3.541h-3.6718l6.696 16.918H24Zm-10.6082 0L0 20.459h3.7442l1.3693-3.5527h7.0052l1.3693 3.5528h3.7442L10.5363 3.5409Zm-.3712 10.2232 2.2914-5.9456 2.2914 5.9456Z","archil":"M3.5 20.5V11.2C3.5 6.68 7.12 3 11.55 3h.9C16.88 3 20.5 6.68 20.5 11.2v9.3h-4.1v-9.1c0-2.55-2.05-4.6-4.6-4.6s-4.6 2.05-4.6 4.6v9.1H3.5Zm8.05-8.9h4.1v4.1h-4.1v-4.1Z","claude":"m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z","cloudflare":"M16.5088 16.8447c.1475-.5068.0908-.9707-.1553-1.3154-.2246-.3164-.6045-.499-1.0615-.5205l-8.6592-.1123a.1559.1559 0 0 1-.1333-.0713c-.0283-.042-.0351-.0986-.021-.1553.0278-.084.1123-.1484.2036-.1562l8.7359-.1123c1.0351-.0489 2.1601-.8868 2.5537-1.9136l.499-1.3013c.0215-.0561.0293-.1128.0147-.168-.5625-2.5463-2.835-4.4453-5.5499-4.4453-2.5039 0-4.6284 1.6177-5.3876 3.8614-.4927-.3658-1.1187-.5625-1.794-.499-1.2026.119-2.1665 1.083-2.2861 2.2856-.0283.31-.0069.6128.0635.894C1.5683 13.171 0 14.7754 0 16.752c0 .1748.0142.3515.0352.5273.0141.083.0844.1475.1689.1475h15.9814c.0909 0 .1758-.0645.2032-.1553l.12-.4268zm2.7568-5.5634c-.0771 0-.1611 0-.2383.0112-.0566 0-.1054.0415-.127.0976l-.3378 1.1744c-.1475.5068-.0918.9707.1543 1.3164.2256.3164.6055.498 1.0625.5195l1.8437.1133c.0557 0 .1055.0263.1329.0703.0283.043.0351.1074.0214.1562-.0283.084-.1132.1485-.204.1553l-1.921.1123c-1.041.0488-2.1582.8867-2.5527 1.914l-.1406.3585c-.0283.0713.0215.1416.0986.1416h6.5977c.0771 0 .1474-.0489.169-.126.1122-.4082.1757-.837.1757-1.2803 0-2.6025-2.125-4.727-4.7344-4.727","cursor":"M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23","e2b":"M3.5 3.5h10.2v4.1H7.6v3.1h5.1v4.1H7.6v5.7H3.5V3.5Zm12.1 0h4.9v4.1h-4.9V3.5Zm0 8.4h4.9v4.1h-4.9v-4.1Zm0 4.7h4.9v4.1h-4.9v-4.1Z","flydotio":"M11.987 0c-2.45-.01-5.002.925-6.541 2.897-1.17 1.502-1.664 3.474-1.49 5.356.29 2.112 1.476 3.96 2.676 5.672a41.5 41.5 0 0 0 4.216 4.831c-1.063.832-1.943 2.286-1.357 3.644.821 2.32 4.665 2.05 5.122-.372.39-1.288-.694-2.533-1.428-3.309 2.388-2.431 4.706-5.036 6.17-8.145.595-1.32.902-2.802.614-4.24-.28-2.341-1.823-4.473-3.967-5.46C14.76.266 13.364.016 11.987 0m-.236 1.577v15.534C9.881 13.483 7.724 9.266 8.73 5.069c.35-1.539 1.253-3.309 3.02-3.492m1.996.04c1.534.357 3.031 1.096 3.906 2.48 1.3 1.93 1.318 4.55.1 6.521-1.268 2.395-3.06 4.463-4.916 6.415 1.472-2.974 3.074-6.106 3.182-9.5-.043-2.08-.438-4.612-2.272-5.916M11.97 20.103c.848.342 1.597 1.983.153 2.173-.664.15-1.367-.599-.995-1.222.213-.355.488-.73.842-.95","github":"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12","go":"M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z","google":"M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z","googlecloud":"M12.19 2.38a9.344 9.344 0 0 0-9.234 6.893c.053-.02-.055.013 0 0-3.875 2.551-3.922 8.11-.247 10.941l.006-.007-.007.03a6.717 6.717 0 0 0 4.077 1.356h5.173l.03.03h5.192c6.687.053 9.376-8.605 3.835-12.35a9.365 9.365 0 0 0-2.821-4.552l-.043.043.006-.05A9.344 9.344 0 0 0 12.19 2.38zm-.358 4.146c1.244-.04 2.518.368 3.486 1.15a5.186 5.186 0 0 1 1.862 4.078v.518c3.53-.07 3.53 5.262 0 5.193h-5.193l-.008.009v-.04H6.785a2.59 2.59 0 0 1-1.067-.23h.001a2.597 2.597 0 1 1 3.437-3.437l3.013-3.012A6.747 6.747 0 0 0 8.11 8.24c.018-.01.04-.026.054-.023a5.186 5.186 0 0 1 3.67-1.69z","googlegemini":"M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81","microsoft":"M0 0v11.408h11.408V0zm12.594 0v11.408H24V0zM0 12.594V24h11.408V12.594zm12.594 0V24H24V12.594z","minio":"M13.2072.006c-.6216-.0478-1.2.1943-1.6211.582a2.15 2.15 0 0 0-.0938 3.0352l3.4082 3.5507a3.042 3.042 0 0 1-.664 4.6875l-.463.2383V7.2853a15.4198 15.4198 0 0 0-8.0174 10.4862v.0176l6.5487-3.3281v7.621L13.7794 24V13.6817l.8965-.4629a4.4432 4.4432 0 0 0 1.2207-7.0292l-3.371-3.5254a.7489.7489 0 0 1 .037-1.0547.7522.7522 0 0 1 1.0567.0371l.4668.4863-.006.0059 4.0704 4.2441a.0566.0566 0 0 0 .082 0 .06.06 0 0 0 0-.0703l-3.1406-5.1425-.1484.1425.1484-.1445C14.4945.3926 13.8287.0538 13.2072.006Zm-.9024 9.8652v2.9941l-4.1523 2.1484a13.9787 13.9787 0 0 1 2.7676-3.9277 14.1784 14.1784 0 0 1 1.3847-1.2148z","modal":"M4.89 5.57 0 14.002l2.521 4.4h5.05l4.396-7.718 4.512 7.709 4.996.037L24 14.057l-4.857-8.452-5.073-.015-2.076 3.598L9.94 5.57Zm.837.729h3.787l1.845 3.252H7.572Zm9.189.021 3.803.012 4.228 7.355-3.736-.027zm-9.82.346L6.94 9.914l-4.209 7.389-1.892-3.3Zm9.187.014 4.297 7.343-1.892 3.282-4.3-7.344zm-6.713 3.6h3.79l-4.212 7.394H3.361Zm11.64 4.109 3.74.027-1.893 3.281-3.74-.027z","nodedotjs":"M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z M19.099,13.993 c0-1.9-1.284-2.406-3.987-2.763c-2.731-0.361-3.009-0.548-3.009-1.187c0-0.528,0.235-1.233,2.258-1.233 c1.807,0,2.473,0.389,2.747,1.607c0.024,0.115,0.129,0.199,0.247,0.199h1.141c0.071,0,0.138-0.031,0.186-0.081 c0.048-0.054,0.074-0.123,0.067-0.196c-0.177-2.098-1.571-3.076-4.388-3.076c-2.508,0-4.004,1.058-4.004,2.833 c0,1.925,1.488,2.457,3.895,2.695c2.88,0.282,3.103,0.703,3.103,1.269c0,0.983-0.789,1.402-2.642,1.402 c-2.327,0-2.839-0.584-3.011-1.742c-0.02-0.124-0.126-0.215-0.253-0.215h-1.137c-0.141,0-0.254,0.112-0.254,0.253 c0,1.482,0.806,3.248,4.655,3.248C17.501,17.007,19.099,15.91,19.099,13.993z","openai":"M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z","pagerduty":"M16.965 1.18C15.085.164 13.769 0 10.683 0H3.73v14.55h6.926c2.743 0 4.8-.164 6.61-1.37 1.975-1.303 3.004-3.484 3.004-6.007 0-2.716-1.262-4.896-3.305-5.994zm-5.5 10.326h-4.21V3.113l3.977-.027c3.62-.028 5.43 1.234 5.43 4.128 0 3.113-2.248 4.292-5.197 4.292zM3.73 17.61h3.525V24H3.73Z","python":"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088","slack":"M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z","stripe":"M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z","ubuntu":"M17.61.455a3.41 3.41 0 0 0-3.41 3.41 3.41 3.41 0 0 0 3.41 3.41 3.41 3.41 0 0 0 3.41-3.41 3.41 3.41 0 0 0-3.41-3.41zM12.92.8C8.923.777 5.137 2.941 3.148 6.451a4.5 4.5 0 0 1 .26-.007 4.92 4.92 0 0 1 2.585.737A8.316 8.316 0 0 1 12.688 3.6 4.944 4.944 0 0 1 13.723.834 11.008 11.008 0 0 0 12.92.8zm9.226 4.994a4.915 4.915 0 0 1-1.918 2.246 8.36 8.36 0 0 1-.273 8.303 4.89 4.89 0 0 1 1.632 2.54 11.156 11.156 0 0 0 .559-13.089zM3.41 7.932A3.41 3.41 0 0 0 0 11.342a3.41 3.41 0 0 0 3.41 3.409 3.41 3.41 0 0 0 3.41-3.41 3.41 3.41 0 0 0-3.41-3.41zm2.027 7.866a4.908 4.908 0 0 1-2.915.358 11.1 11.1 0 0 0 7.991 6.698 11.234 11.234 0 0 0 2.422.249 4.879 4.879 0 0 1-.999-2.85 8.484 8.484 0 0 1-.836-.136 8.304 8.304 0 0 1-5.663-4.32zm11.405.928a3.41 3.41 0 0 0-3.41 3.41 3.41 3.41 0 0 0 3.41 3.41 3.41 3.41 0 0 0 3.41-3.41 3.41 3.41 0 0 0-3.41-3.41z","vercel":"m12 1.608 12 20.784H0Z","visa":"M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z"};
var LOGO_COLOR = {"claude":"#D97757","googlegemini":"#9B8CFF","stripe":"#7A73FF","cloudflare":"#F38020","amazons3":"#FF9900","amazonaws":"#FF9900","googlecloud":"#6BA4FF","minio":"#E0566E","modal":"#8CF06A","flydotio":"#9B7BFF","google":"#FAFAFA","microsoft":"#FAFAFA","github":"#FAFAFA","openai":"#FAFAFA","cursor":"#FAFAFA","slack":"#FAFAFA","archil":"#FAFAFA","e2b":"#FAFAFA","nodedotjs":"#8CC84B","python":"#6BA4FF","go":"#5DC9E2","ubuntu":"#F38020","pagerduty":"#4CC38A","visa":"#FAFAFA","anthropic":"#FAFAFA","vercel":"#FAFAFA"};
function lhex(h){h=h.replace('#','');if(h.length===3){h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];}return {r:parseInt(h.substring(0,2),16)/255,g:parseInt(h.substring(2,4),16)/255,b:parseInt(h.substring(4,6),16)/255};}
function logoSvg(name,size,color){var p=LOGO_PATHS[name];if(!p)throw new Error('missing logo '+name);return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24"><path fill="'+color+'" d="'+p+'"/></svg>';}
function logoNode(parent,name,x,y,size,color){var c=color||LOGO_COLOR[name]||'#FAFAFA';var n=figma.createNodeFromSvg(logoSvg(name,size,c));parent.appendChild(n);n.x=x;n.y=y;n.name='logo/'+name;n.fills=[];n.clipsContent=false;return n;}
function logoTile(parent,name,x,y,size,o){o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(size,size);f.cornerRadius=o.r===undefined?Math.round(size*0.25):o.r;f.fills=[{type:'SOLID',color:lhex(o.fill||'#141414')}];f.strokes=[{type:'SOLID',color:lhex(o.border||'#242424')}];f.strokeWeight=1;f.strokeAlign='INSIDE';f.clipsContent=false;f.name='logo-tile/'+name;var ls=o.logoSize||Math.round(size*0.58);logoNode(f,name,Math.round((size-ls)/2),Math.round((size-ls)/2),ls,o.color||LOGO_COLOR[name]||'#FAFAFA');return f;}
function absOf(n){var x=0,y=0,p=n;while(p&&p.type!=='PAGE'&&p.type!=='DOCUMENT'){x+=p.x;y+=p.y;p=p.parent;}return {x:x,y:y};}
function findText(root,str,ax,ay,tol){tol=tol===undefined?3:tol;var res=null;var walk=function(n){if(res)return;if(n.type==='TEXT'&&n.characters===str){var a=absOf(n);if((ax===undefined||Math.abs(a.x-ax)<=tol)&&(ay===undefined||Math.abs(a.y-ay)<=tol)){res=n;return;}}if(n.children)for(var i=0;i<n.children.length;i++)walk(n.children[i]);};walk(root);if(!res)throw new Error('text not found: '+str+' @'+ax+','+ay);return res;}
function findTextContains(root,part,ax,ay,tol){tol=tol===undefined?4:tol;var res=null;var walk=function(n){if(res)return;if(n.type==='TEXT'&&n.characters.indexOf(part)>=0){var a=absOf(n);if((ax===undefined||Math.abs(a.x-ax)<=tol)&&(ay===undefined||Math.abs(a.y-ay)<=tol)){res=n;return;}}if(n.children)for(var i=0;i<n.children.length;i++)walk(n.children[i]);};walk(root);if(!res)throw new Error('text contains not found: '+part+' @'+ax+','+ay);return res;}
function findNamedNear(root,name,ax,ay,tol){tol=tol===undefined?3:tol;var res=null;var walk=function(n){if(res)return;if(n.name===name||n.name.indexOf(name)===0){var a=absOf(n);if(Math.abs(a.x-ax)<=tol&&Math.abs(a.y-ay)<=tol){res=n;return;}}if(n.children)for(var i=0;i<n.children.length;i++)walk(n.children[i]);};walk(root);if(!res)throw new Error('node not found: '+name+' @'+ax+','+ay);return res;}
function replaceIcon(fr,iconName,ax,ay,logoName,size,color){var n=findNamedNear(fr,'icon/'+iconName,ax,ay,4);var par=n.parent;var lx=n.x,ly=n.y,lw=n.width,lh=n.height;n.remove();return logoNode(par,logoName,lx+(lw-size)/2,ly+(lh-size)/2,size,color);}
function shiftText(fr,str,ax,ay,dx,dy){var t=findText(fr,str,ax,ay);t.x+=dx;if(dy)t.y+=dy;return t;}
function shiftTextContains(fr,part,ax,ay,dx,dy){var t=findTextContains(fr,part,ax,ay);t.x+=dx;if(dy)t.y+=dy;return t;}
function addLogoAt(fr,name,ax,ay,size,color){return logoNode(fr,name,ax-fr.x,ay-fr.y,size,color);}
function addTileAt(fr,name,ax,ay,size,o){return logoTile(fr,name,ax-fr.x,ay-fr.y,size,o);}
function removeNamedNear(fr,name,ax,ay,tol){var n=findNamedNear(fr,name,ax,ay,tol);n.remove();}
function removeText(fr,str,ax,ay){var t=findText(fr,str,ax,ay);t.remove();}
/* ===== Cadelora v3 polish runtime (App Chrome shell + normalization) ===== */
C.muted = '#8A8A8A';
C.ink2 = '#A6A6A6';
C.hair = '#1A1A1A';
var EXTRA_ICONS = {
  'edit':'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  'x-circle':'<circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/>',
  'minus-circle':'<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>',
  'eye':'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  'zap':'<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
  'replay':'<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  'grid':'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  'share':'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/>',
  'send':'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
  'history':'<path d="M3 3v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L3 9"/><path d="M12 7v5l3 2"/>',
  'message':'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  'ban':'<circle cx="12" cy="12" r="10"/><path d="M4.93 4.93l14.14 14.14"/>',
  'scale':'<path d="M12 3v18M7 21h10M5 7l-3 6a3 3 0 0 0 6 0L5 7zM19 7l-3 6a3 3 0 0 0 6 0l-3-6zM5 7h14"/>',
  'file':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  'link':'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  'hard-drive':'<path d="M22 12H2M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><path d="M6 16h.01M10 16h.01"/>',
  'key':'<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M16 7l3 3M14 9l2 2"/>',
  'terminal':'<path d="M4 17l6-5-6-5M12 19h8"/>',
  'info':'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  'lock':'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'dot':'<circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
  'pause':'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  'play':'<path d="M6 3l14 9-14 9V3z"/>',
  'users':'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  'download':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  'upload':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  'copy':'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  'trash':'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
  'shield':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  'shield-check':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  'help-circle':'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>',
  'alert-circle':'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  'alert-triangle':'<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
  'clock':'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  'refresh':'<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  'check-circle':'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>',
  'loader':'<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>',
  'circle':'<circle cx="12" cy="12" r="10"/>',
  'more':'<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
  'chevron-down':'<path d="M6 9l6 6 6-6"/>',
  'chevron-right':'<path d="M9 18l6-6-6-6"/>',
  'chevron-left':'<path d="M15 18l-6-6 6-6"/>',
  'chevron-up':'<path d="M6 15l6-6 6 6"/>',
  'arrow-left':'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  'arrow-up-right':'<path d="M7 17L17 7M7 7h10v10"/>',
  'external-link':'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14L21 3"/>',
  'mail':'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>',
  'globe':'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  'plus':'<path d="M12 5v14M5 12h14"/>',
  'minus':'<path d="M5 12h14"/>',
  'x':'<path d="M18 6L6 18M6 6l12 12"/>',
  'check':'<path d="M20 6L9 17l-5-5"/>',
  'box':'<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>',
  'archive':'<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
  'file-text':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  'search':'<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
  'bell':'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  'pulse':'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  'book':'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  'sliders':'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  'credit-card':'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  'server':'<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 6.5h.01M6 17.5h.01"/>',
  'list':'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  'layers':'<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
  'calendar':'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  'play-circle':'<circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4V8z"/>',
  'sun':'<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
  'moon':'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  'monitor':'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  'log-out':'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
  'chevrons-up-down':'<path d="M7 15l5 5 5-5M7 9l5-5 5 5"/>',
  'command':'<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>',
  'cpu':'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'
};
EXTRA_ICONS['cpu']='<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>';
EXTRA_ICONS['chevronDown']=EXTRA_ICONS['chevron-down'];
EXTRA_ICONS['chevronRight']=EXTRA_ICONS['chevron-right'];
EXTRA_ICONS['alert']=EXTRA_ICONS['alert-triangle'];
EXTRA_ICONS['dots']=EXTRA_ICONS['more'];
EXTRA_ICONS['external']=EXTRA_ICONS['external-link'];
for (var k in EXTRA_ICONS) ICONS[k] = EXTRA_ICONS[k];

function rgbHex(c){ if(!c) return ''; return [c.r,c.g,c.b].map(function(v){var s=Math.round(v*255).toString(16);return s.length<2?'0'+s:s;}).join('').toUpperCase(); }
function setFillHex(n, h, op){ n.fills=[{type:'SOLID',color:hex(h), opacity: op===undefined?1:op}]; }
function textHex(t){ if(t.fills && t.fills[0] && t.fills[0].type==='SOLID') return rgbHex(t.fills[0].color); return ''; }

/* ---------- App Chrome v3 ---------- */
function navRowV3(s, label, iconName, count, y, active) {
  var f = card(s, 8, y, 196, 32, { fill: active ? '#121212' : null, border: active ? '#242424' : false, r: 8 });
  if (active) { var bar = rect(f, 0, 9, 2, 14, C.ink); bar.cornerRadius = 1; }
  svgIcon(f, iconName, 11, 8, 16, active ? C.ink : '#8A8A8A');
  T(f, 36, 8, label, { size: 12.5, fw: active ? 'm' : 'r', color: active ? C.ink : C.ink2, lh: 16 });
  if (count) T(f, 0, 8.5, count, { size: 11, color: active ? C.ink2 : C.muted, w: 180, align: 'RIGHT', mono: true, lh: 15 });
  return f;
}
function sidebarV3(root, active) {
  var s = card(root, 0, 0, 212, 900, { fill: C.sunken, border: false, r: 0 });
  s.name = 'App Chrome / Sidebar';
  vline(s, 211, 0, 900, '#171717');
  brandMark(s, 16, 16, 24, C.ink);
  T(s, 47, 19.5, 'cadelora', { size: 15.5, fw: 'b', color: C.ink, ls: -0.35, lh: 19 });
  hline(s, 0, 55, 212, '#171717');
  T(s, 20, 73, 'Workspace', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  var items = [
    ['Runs', 'play-circle', '1,284'],
    ['Actions', 'alert-circle', '7'],
    ['Schedules', 'calendar', '9'],
    ['Batches', 'layers', '2'],
    ['Queues', 'list', '6'],
    ['Workers', 'server', '14'],
    ['Sandboxes', 'box', '3']
  ];
  var y = 96;
  for (var i = 0; i < items.length; i++) { navRowV3(s, items[i][0], items[i][1], items[i][2], y, active === items[i][0]); y += 34; }
  T(s, 20, y + 16, 'Manage', { size: 11, fw: 'sb', color: C.muted, ls: 0.8, lh: 16 });
  y += 38;
  var items2 = [['Notifications', 'bell', '3'], ['Usage & billing', 'credit-card', ''], ['Settings', 'sliders', '']];
  for (var j = 0; j < items2.length; j++) { navRowV3(s, items2[j][0], items2[j][1], items2[j][2], y, active === items2[j][0]); y += 34; }
  hline(s, 0, 792, 212, '#171717');
  var foot = [['Status', 'pulse'], ['Docs', 'book']];
  var fy = 806;
  for (var k = 0; k < foot.length; k++) {
    svgIcon(s, foot[k][1], 18, fy + 6, 16, C.ink2);
    var ft = T(s, 44, fy + 6, foot[k][0], { size: 12.5, color: C.ink2, lh: 16 });
    svgIcon(s, 'arrow-up-right', 44 + Math.round(ft.width) + 8, fy + 9, 11, C.muted);
    fy += 30;
  }
  svgIcon(s, 'moon', 18, fy + 6, 16, C.ink2);
  T(s, 44, fy + 6, 'Dark', { size: 12.5, color: C.ink2, lh: 16 });
  kb2(s, 160, fy + 4, '⌘L', { h: 20, size: 11, lh: 15, w: 30 });
  root.insertChild(0, s);
  return s;
}
function topbarV3(root, o) {
  o = o || {};
  var t = card(root, 212, 0, 1228, 56, { fill: C.bg, border: false, r: 0 });
  t.name = 'App Chrome / Topbar';
  hline(t, 0, 55, 1228, '#171717');
  var ws = o.ws || {};
  var wsbg = card(t, 24, 10, 174, 36, { fill: ws.active ? '#161616' : null, border: ws.active ? '#2C2C2C' : false, r: 8 });
  wsTile2(wsbg, 5, 5, 26, 'AP', '#4F6BED', '#8B5CF6', { fs: 9.5 });
  T(wsbg, 39, 10, 'Acme Production', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  svgIcon(wsbg, ws.active ? 'chevron-up' : 'chevron-down', 154, 11, 14, ws.active ? C.ink : C.muted);
  vline(t, 208, 16, 24, '#1F1F1F');
  var crumbs = o.crumbs || [{ label: 'Runs', icon: 'play-circle' }];
  var cx = 222;
  for (var i = 0; i < crumbs.length; i++) {
    var c = crumbs[i];
    var last = i === crumbs.length - 1;
    if (c.icon) { svgIcon(t, c.icon, cx, 20.5, 15, last ? C.ink2 : '#8A8A8A'); cx += 21; }
    var ct = T(t, cx, 20.5, c.label, { size: c.mono ? 12 : 12, fw: last ? 'sb' : 'r', color: last ? C.ink : C.ink2, mono: c.mono, lh: 16 });
    cx += Math.round(ct.width) + 9;
    if (!last) { svgIcon(t, 'chevron-right', cx, 22, 12, '#5E5E5E'); cx += 18; }
  }
  var sr = o.search || {};
  var sb = card(t, 612, 12, 284, 32, { fill: sr.active ? '#111111' : '#0A0A0A', border: sr.active ? '#3A3A3A' : '#1E1E1E', r: 8 });
  if (sr.focus) { var ring = card(t, 609, 9, 290, 38, { fill: null, border: C.focus, r: 10 }); ring.opacity = 0.4; }
  svgIcon(sb, 'search', 10, 8.5, 15, sr.active ? C.ink : C.muted);
  if (sr.text) {
    var st = T(sb, 32, 8, sr.text, { size: 12, fw: 'm', color: C.ink, lh: 16 });
    if (sr.caret) rect(sb, 32 + Math.round(st.width) + 2, 9, 1.5, 14, C.ink);
    kb2(sb, 240, 6, 'esc', { w: 34 });
  } else {
    T(sb, 32, 8, sr.placeholder || 'Search or jump to…', { size: 12, color: C.muted, lh: 16 });
    kb2(sb, 240, 6, '⌘K', { w: 34 });
  }
  var env = o.env || {};
  var ep = card(t, 904, 12, 156, 32, { fill: env.hover ? '#121212' : '#0A0A0A', border: env.hover ? '#242424' : '#1E1E1E', r: 8 });
  circle(ep, 8, 10, 12, C.success).opacity = 0.16;
  circle(ep, 11, 13, 6, C.success);
  T(ep, 24, 8, 'production', { size: 12, fw: 'sb', color: C.ink, lh: 16 });
  T(ep, 96, 8.5, 'US East', { size: 11, color: C.muted, lh: 15 });
  svgIcon(ep, 'chevron-down', 133, 9.5, 13, C.muted);
  iconBtn2(t, 1070, 12, 'help-circle', { state: o.helpState || 'idle' });
  var bell = o.bell || {};
  var bb = iconBtn2(t, 1110, 12, 'bell', { state: bell.active ? 'active' : 'idle' });
  if (bell.count) {
    var str = String(bell.count);
    var bw = str.length > 1 ? 22 : 19;
    var bdg = card(bb, 32 - bw, 0, bw, 18, { fill: C.ink, border: '#000000', r: 9, bw: 1.5 });
    T(bdg, 0, 1, str, { size: 11, fw: 'b', color: '#0A0A0A', w: bw, align: 'CENTER', lh: 16 });
  }
  vline(t, 1154, 16, 24, '#1F1F1F');
  var av = o.avatar || {};
  var ab = card(t, 1168, 12, 32, 32, { fill: av.active ? '#161616' : null, border: av.active ? '#2C2C2C' : false, r: 9 });
  avatar2(ab, 2, 2, 28, 'MO', '#5B7CFA', '#A855F7', { presence: C.success, fs: 10.5 });
  root.insertChild(1, t);
  return t;
}

function removeOldShell(root) {
  var kids = root.children.slice();
  kids.forEach(function (c) {
    if (c.type === 'FRAME' && c.x <= 1 && c.y <= 1 && Math.round(c.width) === 212 && Math.round(c.height) === 900) c.remove();
    else if (c.type === 'FRAME' && c.y <= 1 && c.height <= 48 && c.width >= 1200 && c.x >= 200 && c.x <= 220) c.remove();
    else if (c.type === 'RECTANGLE' && Math.abs(c.y - 46) <= 1 && c.height <= 2 && c.width >= 1200) c.remove();
  });
}
function isScrim(n) {
  return (n.width >= 1390 && n.height >= 800) || (n.height >= 850 && n.x >= 600 && n.width <= 700);
}
function replaceShell(root, active, crumbs) {
  removeOldShell(root);
  var kids = root.children.slice();
  var scrimIdx = -1;
  for (var i = 0; i < kids.length; i++) { if (isScrim(kids[i])) { scrimIdx = i; break; } }
  kids.forEach(function (c, idx) {
    var overlay = scrimIdx >= 0 && idx >= scrimIdx;
    if (overlay) return;
    if (c.y >= 56) c.y += 12;
  });
  sidebarV3(root, active);
  topbarV3(root, { crumbs: crumbs, bell: { count: 3 } });
  // make sure scrim + overlay are still topmost
  if (scrimIdx >= 0) {
    var overlays = root.children.filter(function (c) { return c.name !== 'App Chrome / Sidebar' && c.name !== 'App Chrome / Topbar' && isScrim(c); });
    overlays.forEach(function (o) { root.appendChild(o); });
    // move any nodes that were after scrim and are not overlay (e.g. stray avatars) under the scrim
    var after = root.children.slice();
    var sIdx = -1;
    for (var j = 0; j < after.length; j++) { if (isScrim(after[j])) { sIdx = j; break; } }
    // find non-overlay nodes after first scrim: those with y>56 and small (stray labels) and not dialog/drawer
    for (var j = after.length - 1; j > sIdx; j--) {
      var n = after[j];
      if (isScrim(n)) continue;
      if (n.x < 600 && n.width < 500 && n.height < 120) {
        // stray content node; move before scrim
        var si = root.children.findIndex(function (c) { return isScrim(c); });
        root.insertChild(si, n);
      }
    }
  }
}

/* ---------- content normalization ---------- */
function isChrome(n) { return n.name && n.name.indexOf('App Chrome') === 0; }
function eachContent(root, fn) {
  (function w(n) {
    if (isChrome(n)) return;
    fn(n);
    if (n.children) n.children.slice().forEach(w);
  })(root);
}
function normalizeColors(root) {
  var map = { '7A7A7A': '8A8A8A', '6E6E6E': '8A8A8A', '707070': '8A8A8A', '757575': '8A8A8A', '666666': '8A8A8A', '5E5E5E': '8A8A8A', '4A4A4A': '8A8A8A', '3D3D3D': '8A8A8A', '808080': '8A8A8A' };
  eachContent(root, function (n) {
    if (n.type !== 'TEXT') return;
    if (/disabled/i.test(n.name)) return;
    var h = textHex(n);
    if (map[h]) { var op = n.fills[0].opacity; setFillHex(n, map[h], op); }
  });
}
function normalizeType(root) {
  eachContent(root, function (n) {
    if (n.type !== 'TEXT') return;
    var fs = n.fontSize, fw = n.fontName.style;
    var ns = fs;
    if (fs < 11) ns = 11;
    else if (fs === 11.5) ns = 12;
    else if (fs === 12) ns = 12.5;
    else if (fs === 12.5) ns = 13;
    if (ns !== fs) { n.fontSize = ns; }
    // section titles: semibold/bold 12.5-14 -> 15
    if ((fw === 'Semi Bold' || fw === 'Bold') && fs >= 12.5 && fs <= 14.2 && n.characters.length <= 46) {
      n.fontSize = 15; n.lineHeight = { value: 22, unit: 'PIXELS' };
    }
    // KPI values: bold 18-22 -> 22/28 semibold
    if ((fw === 'Bold' || fw === 'Semi Bold') && fs >= 17.5 && fs <= 22.5 && n.characters.length <= 12) {
      n.fontSize = 22; n.fontName = FONT.sb; n.lineHeight = { value: 28, unit: 'PIXELS' };
      if (n.letterSpacing === undefined || n.letterSpacing.value === 0) n.letterSpacing = { value: -0.2, unit: 'PIXELS' };
    }
  });
}
function normalizeTitle(root) {
  var title = null, sub = null;
  root.children.forEach(function (c) {
    if (c.type !== 'TEXT') return;
    if (c.y < 130 && c.fontSize >= 18 && c.fontSize <= 26 && (!title || c.y < title.y)) title = c;
  });
  if (!title) return;
  var oldTitleY = title.y;
  title.fontName = FONT.sb;
  title.fontSize = 24;
  title.lineHeight = { value: 30, unit: 'PIXELS' };
  title.letterSpacing = { value: -0.4, unit: 'PIXELS' };
  title.y = oldTitleY;
  var ty = title.y;
  root.children.forEach(function (c) {
    if (c.type !== 'TEXT' || c === title) return;
    if (c.y > oldTitleY + 10 && c.y < oldTitleY + 48 && c.fontSize <= 14 && c.fontSize >= 11) {
      if (!sub || c.y < sub.y) sub = c;
    }
  });
  if (sub) {
    sub.fontSize = 13;
    sub.lineHeight = { value: 20, unit: 'PIXELS' };
    sub.y = ty + 32;
  }
}
function iconNameFrom(n) {
  var nm = (n.name || '').replace(/^icon[\/-]?/, '').replace(/^icon/, '');
  if (!nm) nm = 'dot';
  return ICONS[nm] ? nm : 'dot';
}
function isChipFrame(n) {
  if (n.type !== 'FRAME') return false;
  if (n.name && /^(chip-|chip\/|pill\/|status-|tag-)/.test(n.name)) return true;
  if (n.height >= 18 && n.height <= 24 && n.width <= 230 && n.cornerRadius >= 10 && n.children && n.children.length >= 1 && n.children.length <= 2) {
    var texts = n.children.filter(function (c) { return c.type === 'TEXT'; });
    if (texts.length !== 1) return false;
    var others = n.children.filter(function (c) { return c.type !== 'TEXT'; });
    if (others.length === 0) return true;
    if (others.length === 1 && /icon/i.test(others[0].name)) return true;
  }
  return false;
}
function rebuildChip(n) {
  var kids = n.children.slice();
  var label = kids.find(function (c) { return c.type === 'TEXT'; });
  if (!label) return;
  var iconNode = kids.find(function (c) { return c.type !== 'TEXT'; });
  var isLogo = iconNode && iconNode.name && iconNode.name.indexOf('logo/') === 0;
  var ico = null, icoName = null;
  if (iconNode) {
    if (isLogo) icoName = 'logo';
    else icoName = iconNameFrom(iconNode);
    iconNode.remove();
  }
  var lc = textHex(label) || 'A6A6A6';
  var neutral = ['A6A6A6', '8A8A8A', 'FAFAFA', 'FFFFFF'].indexOf(lc) >= 0;
  var fill, border, color;
  if (neutral) { fill = '#141414'; border = '#2C2C2C'; color = (lc === 'FAFAFA' || lc === 'FFFFFF') ? '#FAFAFA' : '#A6A6A6'; }
  else { fill = mix(lc, '#0A0A0A', 0.12); border = mix(lc, '#0A0A0A', 0.30); color = '#' + lc; }
  var oldH = n.height, oldY = n.y;
  label.fontName = FONT.sb; label.fontSize = 11; label.lineHeight = { value: 16, unit: 'PIXELS' };
  setFillHex(label, color);
  label.textAutoResize = 'WIDTH_AND_HEIGHT';
  var gap = 6;
  var icoSize = 14;
  if (isLogo && icoName === 'logo') {
    // re-add real logo with original name
    var nm = (iconNode && iconNode.name) || '';
    ico = logoNode(n, nm.replace('logo/', ''), 0, 0, 14, '#FAFAFA');
    icoName = 'logo';
  } else if (icoName) {
    ico = svgIcon(n, icoName, 0, 0, icoSize, color);
  }
  var contentW = (ico ? icoSize + gap : 0) + label.width;
  var padX = 10;
  var w = Math.ceil(contentW + padX * 2);
  n.fills = [{ type: 'SOLID', color: hex(fill) }];
  n.strokes = [{ type: 'SOLID', color: hex(border) }];
  n.strokeWeight = 1; n.strokeAlign = 'INSIDE';
  n.cornerRadius = 12;
  n.resize(w, 24);
  n.y = oldY - (24 - oldH) / 2;
  n.name = 'v3chip/' + label.characters;
  var startX = Math.round((w - contentW) / 2);
  if (ico) { ico.x = startX; ico.y = 5; }
  label.x = startX + (ico ? icoSize + gap : 0);
  label.y = 4;
}
function normalizeChips(root) {
  var list = [];
  eachContent(root, function (n) { if (isChipFrame(n)) list.push(n); });
  // outer first; skip chips nested inside chips
  list.forEach(function (n) {
    var p = n.parent, nested = false;
    while (p && p !== root) { if (list.indexOf(p) >= 0) { nested = true; break; } p = p.parent; }
    if (!nested) rebuildChip(n);
  });
}
function normalizeTabCounts(root) {
  eachContent(root, function (n) {
    if (n.type === 'FRAME' && n.name === 'Tab count' && n.children && n.children[0] && n.children[0].type === 'TEXT') {
      var t = n.children[0];
      t.fontName = FONT.sb; t.fontSize = 11; t.lineHeight = { value: 16, unit: 'PIXELS' };
      t.textAutoResize = 'WIDTH_AND_HEIGHT';
      var w = Math.max(22, Math.ceil(t.width) + 12);
      n.resize(w, 18); n.cornerRadius = 9;
      t.textAutoResize = 'NONE'; t.resize(w, 16); t.x = 0; t.y = 1; t.textAlignHorizontal = 'CENTER';
      n.y = n.y - 1;
    }
  });
}
function isButtonFrame(n) {
  if (n.type !== 'FRAME') return false;
  if (/^(btn|button)/i.test(n.name)) return true;
  if (n.height < 26 || n.height > 44) return false;
  if (!n.children || n.children.length < 1 || n.children.length > 2) return false;
  var texts = n.children.filter(function (c) { return c.type === 'TEXT'; });
  if (texts.length !== 1) return false;
  var t = texts[0];
  var others = n.children.filter(function (c) { return c.type !== 'TEXT'; });
  if (others.length > 1) return false;
  if (others.length === 1) {
    var ic = others[0];
    if (ic.x > n.width / 2) return false;
    if (!/icon/i.test(ic.name)) return false;
  }
  if (n.cornerRadius < 5 || n.cornerRadius > 12) return false;
  var left = t.x, right = n.width - (t.x + t.width);
  if (left < 6 || right < 6) return false;
  if (Math.abs(left - right) > Math.max(6, n.width * 0.1)) return false;
  // exclude inputs with dark inset fill + muted text left aligned
  return true;
}
function rebuildButton(n) {
  var h = n.height;
  var kids = n.children.slice();
  var label = kids.find(function (c) { return c.type === 'TEXT'; });
  var iconNode = kids.find(function (c) { return c.type !== 'TEXT'; });
  var icoName = null;
  if (iconNode) { icoName = iconNameFrom(iconNode); iconNode.remove(); }
  var size = h <= 28 ? 11.5 : (h >= 36 ? 13 : 12);
  var lh = h >= 36 ? 20 : 16;
  var iconSize = h <= 30 ? 14 : 16;
  var gap = h >= 36 ? 8 : 6;
  var color = textHex(label) || 'FAFAFA';
  label.fontName = FONT.sb; label.fontSize = size; label.lineHeight = { value: lh, unit: 'PIXELS' };
  label.textAutoResize = 'WIDTH_AND_HEIGHT';
  var ico = icoName ? svgIcon(n, icoName, 0, 0, iconSize, '#' + color) : null;
  var contentW = (ico ? iconSize + gap : 0) + label.width;
  if (contentW > n.width - 16) {
    var nw = Math.ceil(contentW + 28);
    var dx = (nw - n.width) / 2;
    n.x -= dx;
    n.resize(nw, h);
  }
  var startX = Math.round((n.width - contentW) / 2);
  if (ico) { ico.x = startX; ico.y = Math.round((h - iconSize) / 2); }
  label.x = startX + (ico ? iconSize + gap : 0);
  label.y = Math.round((h - lh) / 2);
  n.name = 'v3btn/' + label.characters;
}
function normalizeButtons(root) {
  var list = [];
  eachContent(root, function (n) { if (isButtonFrame(n)) list.push(n); });
  list.forEach(function (n) {
    var p = n.parent, nested = false;
    while (p && p !== root) { if (list.indexOf(p) >= 0) { nested = true; break; } p = p.parent; }
    if (!nested) rebuildButton(n);
  });
  // icon-only buttons: small square frames with one icon child
  eachContent(root, function (n) {
    if (n.type !== 'FRAME' || n.children.length !== 1) return;
    if (n.width < 24 || n.width > 40 || Math.abs(n.width - n.height) > 1) return;
    var c = n.children[0];
    if (c.type !== 'FRAME' || !/icon/i.test(c.name)) return;
    if (n.name && n.name.indexOf('v3') === 0) return;
    c.x = Math.round((n.width - c.width) / 2);
    c.y = Math.round((n.height - c.height) / 2);
  });
}
function normalizeContent(root) {
  normalizeColors(root);
  normalizeType(root);
  normalizeTitle(root);
  normalizeChips(root);
  normalizeButtons(root);
  normalizeTabCounts(root);
}
