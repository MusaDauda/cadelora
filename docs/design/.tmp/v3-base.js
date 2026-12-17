var C={bg:'#000000',card:'#0A0A0A',sunken:'#050505',panel:'#0C0C0C',inset:'#111111',hover:'#141414',raised:'#1A1A1A',ink:'#FAFAFA',ink2:'#A6A6A6',muted:'#8A8A8A',disabled:'#5E5E5E',hair:'#1A1A1A',strong:'#2C2C2C',success:'#4CC38A',failed:'#F87171',retry:'#E8B84A',running:'#8FB4E8',unknown:'#A8A0B8',cancelled:'#8A8A8A',info:'#7CB7F5',maintenance:'#C9A6F0',degraded:'#F2A65A',focus:'#8AB4F8'};
var P={bg:'#F7F7F5',card:'#FFFFFF',sunken:'#EFEFEC',ink:'#0A0A0A',ink2:'#525252',muted:'#686868',hair:'#E4E4DF',strong:'#CFCFC8',success:'#1F7840',failed:'#B3261E',retry:'#8A5A00',running:'#2F5FA8',unknown:'#5E5878',cancelled:'#646464',focus:'#0B6EC5'};
var FONT={r:{family:'Inter',style:'Regular'},m:{family:'Inter',style:'Medium'},sb:{family:'Inter',style:'Semi Bold'},b:{family:'Inter',style:'Bold'},jr:{family:'JetBrains Mono',style:'Regular'},jm:{family:'JetBrains Mono',style:'Medium'}};
async function loadFonts(){var all=[FONT.r,FONT.m,FONT.sb,FONT.b,FONT.jr,FONT.jm];for(var i=0;i<all.length;i++){try{await figma.loadFontAsync(all[i]);}catch(e){}}}
function hex(h){if(typeof h!=='string')return {r:0,g:0,b:0};h=h.replace('#','');if(h.length===3){h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];}return {r:parseInt(h.substring(0,2),16)/255,g:parseInt(h.substring(2,4),16)/255,b:parseInt(h.substring(4,6),16)/255};}
function hexToRgb(h){return hex(h);}
function paint(h,opacity){return {type:'SOLID',color:hex(h),opacity:opacity===undefined?1:opacity};}
function mix(a,b,t){var ca=hex(a),cb=hex(b);return '#'+[ca.r*t+cb.r*(1-t),ca.g*t+cb.g*(1-t),ca.b*t+cb.b*(1-t)].map(function(v){var s=Math.round(Math.max(0,Math.min(1,v))*255).toString(16);return s.length<2?'0'+s:s;}).join('');}
var ICONS={'alert-circle':'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>','alert-triangle':'<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>','archive':'<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>','arrow-left':'<path d="M19 12H5M12 19l-7-7 7-7"/>','arrow-right':'<path d="M5 12h14M12 5l7 7-7 7"/>','arrow-up-right':'<path d="M7 17L17 7M7 7h10v10"/>','ban':'<circle cx="12" cy="12" r="10"/><path d="M4.93 4.93l14.14 14.14"/>','bell':'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>','book':'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>','box':'<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>','building':'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>','calendar':'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>','check':'<path d="M20 6L9 17l-5-5"/>','check-circle':'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>','chevron-down':'<path d="M6 9l6 6 6-6"/>','chevron-left':'<path d="M15 18l-6-6 6-6"/>','chevron-right':'<path d="M9 18l6-6-6-6"/>','chevron-up':'<path d="M18 15l-6-6-6 6"/>','chevrons-up-down':'<path d="M7 15l5 5 5-5M7 9l5-5 5 5"/>','circle':'<circle cx="12" cy="12" r="10"/>','clock':'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>','command':'<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>','copy':'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>','credit-card':'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>','database':'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>','dot':'<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>','download':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>','edit':'<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>','external-link':'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14L21 3"/>','eye':'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>','file-text':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>','filter':'<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>','github':'<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>','globe':'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>','hard-drive':'<path d="M22 12H2M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11zM6 16h.01M10 16h.01"/>','help-circle':'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>','history':'<path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/>','inbox':'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>','info':'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>','key':'<circle cx="7.5" cy="15.5" r="3.5"/><path d="M10 13l9-9M15 8l3 3M18 5l3 3"/>','layers':'<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>','link':'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>','list':'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>','loader':'<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>','lock':'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>','log-out':'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>','mail':'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>','message':'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>','minus':'<path d="M5 12h14"/>','moon':'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>','more':'<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>','pause':'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>','play':'<path d="M5 3l14 9-14 9V3z"/>','play-circle':'<circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4V8z"/>','plus':'<path d="M12 5v14M5 12h14"/>','pulse':'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>','refresh':'<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>','rotate-ccw':'<path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>','scale':'<path d="M12 3v18M5 7l7-4 7 4M3 12h6l-3 6-3-6zM15 12h6l-3 6-3-6z"/>','search':'<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>','send':'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>','server':'<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 6.5h.01M6 17.5h.01"/>','share':'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/>','shield':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>','shield-check':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>','slack':'<path d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5zM20.5 10H19V8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM10 14.5c0 .83-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5S2.67 13 3.5 13h5c.83 0 1.5.67 1.5 1.5zM10 20.5c0 .83-.67 1.5-1.5 1.5S7 21.33 7 20.5V19h1.5c.83 0 1.5.67 1.5 1.5zM14.5 7H16v1.5c0 .83-.67 1.5-1.5 1.5S13 9.33 13 8.5 13.67 7 14.5 7zM20.5 13c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5h5zM8.5 7C7.67 7 7 6.33 7 5.5S7.67 4 8.5 4 10 4.67 10 5.5 9.33 7 8.5 7zM13 14.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5z"/>','sliders':'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>','sun':'<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>','terminal':'<path d="M4 17l6-6-6-6M12 19h8"/>','trash':'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>','unlock':'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>','upload':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>','user':'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>','user-plus':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>','users':'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>','webhook':'<path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2"/><path d="M6 17l3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06"/><path d="M12 6l3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8"/>','wifi-off':'<path d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0 1 19 12.55M5 12.55a10.94 10.94 0 0 1 5.17-2.39M10.71 5.05A16 16 0 0 1 22.58 9M1.42 9a15.91 15.91 0 0 1 4.7-2.88M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/>','wrench':'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>','x':'<path d="M18 6L6 18M6 6l12 12"/>','x-circle':'<circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/>','zap':'<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>'};
var LOGO_PATHS=__LOGOS__;
var LOGO_COLOR={"claude":"#D97757","googlegemini":"#9B8CFF","stripe":"#7A73FF","cloudflare":"#F38020","amazons3":"#FF9900","googlecloud":"#6BA4FF","minio":"#E0566E","modal":"#8CF06A","flydotio":"#9B7BFF","e2b":"#FAFAFA","archil":"#FAFAFA","slack":"#FAFAFA","github":"#FAFAFA","openai":"#FAFAFA","cursor":"#FAFAFA","google":"#FAFAFA","microsoft":"#FAFAFA","ubuntu":"#F38020","python":"#6BA4FF","nodedotjs":"#8CC84B","go":"#5DC9E2","vercel":"#FAFAFA","anthropic":"#FAFAFA"};
function col(c){if(!c)return '#FAFAFA';return c.charAt(0)==='#'?c:'#'+c;}
function svgIcon(parent,name,x,y,size,color){color=col(color);var p=ICONS[name]||ICONS.dot;var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p.replace(/currentColor/g,color)+'</svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='icon/'+name;n.fills=[];n.clipsContent=false;return n;}
function icon(parent,name,x,y,size,color,sw){return svgIcon(parent,name,x,y,size,color||C.ink2);}
function brandMark(parent,x,y,size,color){var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 48 48" fill="none"><path d="M37 15.5A16 16 0 1 0 37 32.5" stroke="'+color+'" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="24" r="3.4" fill="'+color+'"/></svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='brand/mark';n.fills=[];n.clipsContent=false;return n;}
function logoNode(parent,name,x,y,size,color){var p=LOGO_PATHS[name];if(!p)return svgIcon(parent,'box',x,y,size,color||C.ink2);var c=col(color||LOGO_COLOR[name]||'#FAFAFA');var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24"><path fill="'+c+'" d="'+p+'"/></svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='logo/'+name;n.fills=[];n.clipsContent=false;return n;}
function logoTile(parent,name,x,y,size,o){o=o||{};var f=card(parent,x,y,size,size,{fill:o.fill||'#141414',border:o.border||'#242424',r:o.r===undefined?Math.round(size*0.25):o.r});f.name='logo-tile/'+name;var ls=o.logoSize||Math.round(size*0.58);logoNode(f,name,Math.round((size-ls)/2),Math.round((size-ls)/2),ls,o.color||LOGO_COLOR[name]||'#FAFAFA');return f;}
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
function clampSize(s){s=s||12;if(s<11)return 11;if(s<12)return 12;if(s<13)return 13;if(s<14)return 14;if(s<15)return 15;if(s<16)return 16;if(s<18)return 18;if(s<20)return 20;if(s<24)return 24;return s;}
function normStyle(style){if(!style)return 'r';var s=String(style).toLowerCase();if(s.indexOf('mono')>=0)return s.indexOf('medium')>=0?'jm':(s.indexOf('bold')>=0?'jb':'jr');if(s.indexOf('semi')>=0)return 'sb';if(s.indexOf('bold')>=0)return 'b';if(s.indexOf('medium')>=0)return 'm';return 'r';}
function fontFor(key){if(key==='jb')return {family:'JetBrains Mono',style:'Bold'};if(key==='jm')return FONT.jm;if(key==='jr')return FONT.jr;return FONT[key]||FONT.r;}
function T(parent,a,b,c,d,e,f,g,h){
var x,y,str,o,key,size,color;
if(typeof b==='string'){
str=b;x=c;y=d;size=e;var st=f;color=g||'#FAFAFA';o=h||{};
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
x=b;y=c;str=d;o=e||{};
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
function P(parent,str,x,y,w,size,style,color,lh){return T(parent,str,x,y,clampSize(size),style,color,{w:w,lh:lh||145});}
function card(parent,x,y,w,h,o){o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=o.fill===null||o.fill===undefined&&o.fill===false?[]:[paint(o.fill||C.card)];if(o.fillOpacity!==undefined)f.opacity=o.fillOpacity;f.cornerRadius=o.r===undefined?10:o.r;if(o.border===false||o.border===null){f.strokes=[];}else{f.strokes=[paint(o.border||C.hair)];f.strokeWeight=o.bw||1;f.strokeAlign='INSIDE';}f.clipsContent=o.clip===undefined?false:o.clip;if(o.shadow){f.effects=[{type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:o.shadow},offset:{x:0,y:16},radius:48,spread:0,visible:true,blendMode:'NORMAL'}];}if(o.name)f.name=o.name;return f;}
function frame(parent,name,x,y,w,h,fillHex,r,strokeHex,sw,clip){var f=figma.createFrame();f.name=name||'Frame';f.resize(w,h);f.fills=fillHex?[paint(fillHex)]:[];if(r)f.cornerRadius=r;if(strokeHex){f.strokes=[paint(strokeHex)];f.strokeWeight=sw||1;f.strokeAlign='INSIDE';}f.clipsContent=clip===undefined?true:clip;parent.appendChild(f);f.x=x;f.y=y;return f;}
function rect(parent,x,y,w,h,fill,o,r2,s2){var strokeHex=null,sw=1;if(typeof o==='number'){var rr=o;strokeHex=r2;sw=s2||1;o={r:rr,border:strokeHex};}o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=fill?[paint(fill)]:[];if(o.border){f.strokes=[paint(o.border)];f.strokeWeight=o.bw||1;f.strokeAlign='INSIDE';}if(o.r!==undefined)f.cornerRadius=o.r;if(o.opacity!==undefined)f.opacity=o.opacity;f.clipsContent=false;if(o.name)f.name=o.name;return f;}
function ellipse(parent,x,y,w,h,fillHex,strokeHex,sw){var n=figma.createEllipse();n.resize(w,h);n.fills=fillHex?[paint(fillHex)]:[];if(strokeHex){n.strokes=[paint(strokeHex)];n.strokeWeight=sw||1;n.strokeAlign='INSIDE';}parent.appendChild(n);n.x=x;n.y=y;return n;}
function hline(parent,x,y,w,color){return rect(parent,x,y,w,1,color||C.hair);}
function vline(parent,x,y,h,color){return rect(parent,x,y,1,h,color||C.hair);}
function circle(parent,x,y,d,fill,stroke,bw){var e=figma.createEllipse();parent.appendChild(e);e.x=x;e.y=y;e.resize(d,d);e.fills=fill?[paint(fill)]:[];if(stroke){e.strokes=[paint(stroke)];e.strokeWeight=bw||1;e.strokeAlign='INSIDE';}else e.strokes=[];return e;}
function statusDef(key){var map={success:{c:C.success,icon:'check-circle'},failed:{c:C.failed,icon:'x-circle'},retry:{c:C.retry,icon:'clock'},running:{c:C.running,icon:'play-circle'},unknown:{c:C.unknown,icon:'help-circle'},cancelled:{c:C.cancelled,icon:'minus-circle'},info:{c:C.info,icon:'info'}};return map[key]||map.cancelled;}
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
function pchip(parent,x,y,label,color,iconName,o){o=o||{};o.bg=P.card;return chip(parent,x,y,label,color,iconName,o);}
function chipW(label,size,iconName,pad){size=clampSize(size||11);pad=pad||10;return Math.round(pad*2+label.length*size*0.56+(iconName?20:0));}
function tag(parent,x,y,label,o){o=o||{};var h=o.h||20;var f=card(parent,x,y,10,h,{fill:o.fill||C.sunken,border:o.border||C.hair,r:o.r===undefined?6:o.r});var ic=o.icon?svgIcon(f,o.icon,0,0,12,o.color||C.ink2):null;var t=T(f,0,0,label,{size:clampSize(o.size||11),mono:!!o.mono,fw:'m',color:o.color||C.ink2});var cw=(ic?12+5:0)+t.width;var w=Math.max(o.w||0,Math.ceil(cw+16));f.resize(w,h);var sx=Math.round((w-cw)/2);if(ic){ic.x=sx;ic.y=Math.round((h-12)/2);}t.x=sx+(ic?17:0);t.y=Math.round((h-t.lineHeight.value)/2);f.name='tag/'+label;return f;}
function tagChip(parent,x,y,label,color,o){o=o||{};return tag(parent,x,y,label,{h:o.h||24,size:o.size||11,mono:o.mono,color:color||C.ink2,fill:o.fill||C.sunken,border:o.border||C.hair,icon:o.icon,w:o.w});}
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
function pbtn(parent,x,y,label,o){o=o||{};var h=o.h||32;var variant=o.v||'secondary';var bg=variant==='primary'?P.ink:(variant==='ghost'?null:P.card);var bd=variant==='primary'?P.ink:(variant==='ghost'?null:P.strong);var fg=variant==='primary'?'#FFFFFF':(o.fg||P.ink);var f=btn(parent,x,y,label,{w:o.w||0,h:h,size:o.size||12,v:variant,icon:o.icon,pad:o.pad});f.fills=bg?[paint(bg)]:[];if(bd){f.strokes=[paint(bd)];}else f.strokes=[];for(var i=0;i<f.children.length;i++){var ch=f.children[i];if(ch.type==='TEXT')ch.fills=[paint(fg)];else if(ch.type==='FRAME'||ch.type==='GROUP'){for(var j=0;j<ch.children.length;j++){}}}
(function rec(n){if(n.type==='VECTOR'||n.type==='LINE'){n.strokes=[paint(fg)];}if(n.children)for(var k=0;k<n.children.length;k++)rec(n.children[k]);})(f);
return f;}
function btnI(parent,x,y,w,h,label,variant,iconName,opts){opts=opts||{};return btn(parent,x,y,label,{w:w,h:h,size:opts.size||12,v:variant,icon:iconName,padX:opts.padX});}
function btnW(label,size,iconName,pad){size=clampSize(size||12);pad=pad||14;return Math.round(label.length*size*0.55+pad*2+(iconName?21:0));}
function iconBtn(parent,x,y,name,o){o=o||{};var size=o.size||32;var ic=o.iconSize||16;var state=o.state||'idle';var fill=state==='active'?'#1A1A1A':(state==='hover'?'#141414':(o.fill||null));var border=state==='active'?C.strong:(state==='hover'?'#242424':(o.border||false));var f=card(parent,x,y,size,size,{fill:fill,border:border,r:o.r===undefined?8:o.r});svgIcon(f,name,Math.round((size-ic)/2),Math.round((size-ic)/2),ic,state==='idle'?(o.color||C.ink2):C.ink);f.name='iconbtn/'+name;return f;}
function iconButton(parent,x,y,size,iconName,color){return iconBtn(parent,x,y,iconName,{size:size,color:color||C.ink2});}
function input(parent,x,y,w,a,b,c,d){
var val,h=34,o={};
if(typeof b==='number' && typeof a==='number'){
h=a;val=b;o=c||{};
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
function pInput(parent,x,y,w,val,o){o=o||{};o.fill=o.fill||'#FFFFFF';o.border=o.border||P.strong;o.color=o.color||P.ink;if(o.focusColor===undefined)o.focusColor=P.focus;return input(parent,x,y,w,val,o);}
function select(parent,x,y,w,h,label,o){o=o||{};return input(parent,x,y,w,label,{h:h,chevron:true,bg:o.bg,icon:o.icon,size:12,color:C.ink});}
function inp(parent,x,y,w,h,value,o){return input(parent,x,y,w,value,Object.assign({h:h},o||{}));}
function toggle(parent,x,y,on,o){o=o||{};var w=36,h=20;var f=card(parent,x,y,w,h,{fill:on?C.ink:C.sunken,border:on?C.ink:C.strong,r:10});circle(f,on?w-17:3,3,14,on?'#0A0A0A':'#8A8A8A');return f;}
function checkbox(parent,x,y,checked,o){var d=16;var f=card(parent,x,y,d,d,{fill:checked?C.ink:C.sunken,border:checked?C.ink:C.strong,r:4});if(checked)svgIcon(f,'check',2,2,12,'#0A0A0A');return f;}
function radio(parent,x,y,checked,o){var d=16;var f=card(parent,x,y,d,d,{fill:checked?C.ink:C.sunken,border:checked?C.ink:C.strong,r:8});if(checked)circle(f,4,4,8,'#0A0A0A');return f;}
function radioDot(parent,x,y,selected,size){var s=size||16;var outer=ellipse(parent,x,y,s,s,selected?C.ink:null,selected?C.ink:C.strong,selected?2:1.5);if(selected)ellipse(parent,x+4,y+4,s-8,s-8,C.card);return outer;}
function avatar(parent,x,y,initials,d,o){o=o||{};var c=circle(parent,x,y,d,o.bg||'#1F1F1F',o.border||null);var fs=clampSize(o.size||Math.round(d*0.36));T(parent,x,y+Math.round((d-fs*1.35)/2),initials,{size:fs,fw:'m',color:o.fg||C.ink,w:d,align:'CENTER',lh:Math.round(fs*1.35)});return c;}
function kbd(parent,x,y,label){var w=Math.max(22,label.length*6.5+12);var f=card(parent,x,y,w,20,{fill:'#141414',border:C.strong,r:5});var t=T(f,0,0,label,{size:11,mono:true,color:C.ink2});t.resize(w,20);t.textAutoResize='NONE';t.textAlignHorizontal='CENTER';t.textAlignVertical='CENTER';t.x=0;t.y=0;f.name='kbd/'+label;return f;}
function badgeNum(parent,x,y,n,color,label){var txt=label!==undefined?String(label):String(n);var w=Math.max(20,Math.round(txt.length*6.4+10));var c=card(parent,x,y,w,18,{fill:mix(color,C.card,0.18),border:mix(color,C.card,0.4),r:9});var t=T(c,0,0,txt,{size:11,fw:'m',color:color});t.resize(w,18);t.textAutoResize='NONE';t.textAlignHorizontal='CENTER';t.textAlignVertical='CENTER';t.x=0;t.y=0;return c;}
function emailChip(parent,x,y,label){var h=26;var f=card(parent,x,y,10,h,{fill:'#111111',border:C.strong,r:6});var t=T(f,0,0,label,{size:11,fw:'m',color:C.ink2});var cw=9+t.width+6+10;var w=Math.max(10,Math.ceil(cw+8));f.resize(w,h);t.x=9;t.y=Math.round((h-t.lineHeight.value)/2);svgIcon(f,'x',9+Math.round(t.width)+6,Math.round((h-10)/2),10,C.muted);f.name='email/'+label;return f;}
function progress(parent,x,y,w,h,pct,color,track){card(parent,x,y,w,h,{fill:track||'#242424',border:false,r:h/2});if(pct>0)card(parent,x,y,Math.max(h,Math.round(w*pct)),h,{fill:color||C.ink,border:false,r:h/2});}
function bar(parent,x,y,w,h,pct,color,bgHex,r){rect(parent,x,y,w,h,bgHex||'#242424',r===undefined?h/2:r);var fw=Math.max(0,Math.min(w,Math.round(w*pct/100)));if(fw>0)rect(parent,x,y,fw,h,color||C.ink,r===undefined?h/2:r);return fw;}
var NAV_ITEMS=[['Runs','play-circle','1,284'],['Actions','alert-circle','7'],['Schedules','calendar','9'],['Batches','layers','2'],['Queues','list','6'],['Workers','server','14'],['Sandboxes','box','3']];
var MANAGE_ITEMS=[['Notifications','bell','3'],['Usage & billing','credit-card',''],['Settings','sliders','']];
var NAV_ALIAS={runs:'Runs',actions:'Actions',approvals:'Actions',schedules:'Schedules',batches:'Batches',queues:'Queues',customers:'Queues',fair:'Queues',workers:'Workers',sandboxes:'Sandboxes',notifications:'Notifications',usage:'Usage & billing','usage & billing':'Usage & billing',settings:'Settings'};
function normNav(active){if(!active)return '';if(NAV_ALIAS[String(active).toLowerCase()])return NAV_ALIAS[String(active).toLowerCase()];return active;}
function navRowV3(s,label,iconName,count,y,active){var f=card(s,8,y,196,32,{fill:active?'#121212':null,border:active?'#242424':false,r:8});if(active)rect(f,0,9,2,14,C.ink);svgIcon(f,iconName,12,Math.round((32-15)/2),15,active?C.ink:C.muted);T(f,38,Math.round((32-16)/2),label,{size:12,fw:active?'m':'r',color:active?C.ink:C.ink2,lh:16});if(count){var t=T(f,0,Math.round((32-15)/2),count,{size:11,mono:true,color:active?C.ink2:C.muted,lh:15});t.resize(180,15);t.textAutoResize='NONE';t.textAlignHorizontal='RIGHT';t.x=0;t.y=Math.round((32-15)/2);}f.name='nav/'+label;return f;}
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
function crumbIcon(label){var l=String(label).toLowerCase();var map={runs:'play-circle',actions:'alert-circle',approvals:'shield-check',schedules:'calendar',batches:'layers',queues:'list',customers:'building',workers:'server',sandboxes:'box',settings:'sliders','usage & billing':'credit-card','ai connections':'message','approval policies':'shield-check','storage & files':'hard-drive','storage & artifacts':'hard-drive','customer portal':'globe','share link':'share','spend controls':'credit-card','spend limits':'credit-card','usage ledger':'credit-card','agent access':'shield-check','incident tools':'wrench','compliance':'shield-check','data freshness':'refresh','replay':'refresh','replay history':'history','batch results':'layers','schedule':'calendar','data status':'pulse'};return map[l]||null;}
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
function pageHead(root,title,sub,o){o=o||{};T(root,236,64,title,{size:24,fw:'sb',color:C.ink,ls:-0.4,lh:32});if(sub)T(root,236,99,sub,{size:13,color:C.muted,w:o.subW||860,lh:18});}
function header(f,title,subtitle,actions,opts){
opts=opts||{};
if(opts.back){var bt=T(f,236,64,'← '+opts.back,{size:12,fw:'m',color:C.ink2});}
T(f,236,64,title,{size:24,fw:'sb',color:C.ink,ls:-0.4,lh:32});
if(subtitle)T(f,236,99,subtitle,{size:13,color:C.muted,lh:18});
if(actions&&actions.length){var total=0;for(var i=0;i<actions.length;i++)total+=actions[i].w||120;total+=(actions.length-1)*8;var ax=1412-total;for(var j=0;j<actions.length;j++){var a=actions[j];btn(f,ax,66,a.label,{w:a.w||120,h:32,size:12,v:a.variant||a.v||'secondary',icon:a.icon});ax+=(a.w||120)+8;}}
return 124;
}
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
var SETTINGS_TABS=['General','Members','Roles','API keys','Webhooks','AI connections','Approval policies','Storage & files','Audit log','SSO','Data & privacy'];
var SETTINGS_ALIAS={'agent access':'AI connections','compliance':'Data & privacy','incident tools':'General','customer portal':'Data & privacy'};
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
function settingsTabsX(root,active){return settingsTabs(root,active,124);}
function callout(parent,x,y,w,h,color,iconName,title,body,o){o=o||{};var f=card(parent,x,y,w,h,{fill:mix(color,C.card,o.tint===undefined?0.09:o.tint),border:mix(color,C.card,0.3),r:o.r===undefined?10:o.r});svgIcon(f,iconName,16,o.iconY||Math.round((h-18)/2),18,color);if(title)T(f,44,o.titleY||(body?10:Math.round((h-16)/2)),title,{size:12,fw:'sb',color:C.ink,lh:16});if(body)T(f,44,o.bodyY||(title?29:14),body,{size:12,color:C.ink2,w:w-64,lh:17});return f;}
function metric(root,x,y,w,label,value,sub,o){o=o||{};var f=card(root,x,y,w,o.h||80,{fill:C.card,border:C.hair,r:10});T(f,16,12,label,{size:11,fw:'m',color:C.muted,lh:14});T(f,16,30,value,{size:22,fw:'sb',color:C.ink,ls:-0.3,lh:26});if(sub)T(f,16,60,sub,{size:11,color:C.muted,lh:14});return f;}
function kpi(f,x,y,w,h,value,labelText,valueColor){var c=frame(f,'KPI',x,y,w,h,C.card,10,C.hair,1,true);T(c,value,14,12,22,'Semi Bold',valueColor||C.ink);T(c,labelText,14,42,11,'Regular',C.muted);return c;}
function sectionTitle(parent,str,x,y,color){if(typeof x==='string'){return T(parent,16,y===undefined?12:y,str,{size:11,fw:'sb',color:color||C.muted,ls:0.8,lh:14});}return T(parent,str,x,y,12,'Semi Bold',color||C.muted,{ls:6});}
function fieldLbl(parent,str,x,y){return T(parent,str,x,y,11,'Semi Bold',C.muted,{ls:6});}
function eyebrow(parent,str,x,y,color){return T(parent,str,x,y,11,'Semi Bold',color||C.muted,{ls:6});}
function label(parent,str,x,y){return T(parent,str,x,y,12,'Semi Bold',C.ink2);}
function divider(parent,x,y,w,color){return rect(parent,x,y,w,1,color||C.hair,0);}
function tableHeaderRow(f,x,y,w,cols){rect(f,x,y,w,38,C.sunken,0);for(var i=0;i<cols.length;i++){T(f,cols[i][1],x+cols[i][0],y+12,11,'Semi Bold',C.muted,{ls:4});}}
function linkText(parent,str,x,y,size,color){return T(parent,str,x,y,clampSize(size||12),'Semi Bold',color||C.ink);}
function segmented(parent,x,y,w,h,options,selected,o){o=o||{};var f=card(parent,x,y,w,h,{fill:C.sunken,border:C.hair,r:o.r||8});var cw=w/options.length;for(var i=0;i<options.length;i++){var on=i===selected;if(on)card(f,i*cw+2,2,cw-4,h-4,{fill:'#1C1C1C',border:C.strong,r:6});var t=T(f,i*cw,0,options[i],{size:clampSize(o.size||12),fw:on?'m':'r',color:on?C.ink:C.muted,lh:16});t.resize(cw,h);t.textAutoResize='NONE';t.textAlignHorizontal='CENTER';t.textAlignVertical='CENTER';t.x=i*cw;t.y=0;}return f;}
function seg(parent,x,y,w,h,items,activeIdx){return segmented(parent,x,y,w,h,items,activeIdx,{});}
function scrim(root,op){var f=rect(root,0,0,1440,900,'#000000');f.opacity=op===undefined?0.74:op;f.name='Scrim';return f;}
function fullScrim(f,opacity){return scrim(f,opacity===undefined?0.72:opacity);}
function toast(root,msg,color,iconName,o){o=o||{};var w=o.w||520;var f=card(root,(1440-w)/2,836,w,44,{fill:'#121212',border:C.strong,r:10,shadow:0.5});svgIcon(f,iconName||'alert-circle',16,13,18,color||C.retry);T(f,44,14,msg,{size:12,color:C.ink,w:w-100,lh:16});if(o.action)T(f,w-84,14,o.action,{size:12,fw:'m',color:C.ink2});return f;}
function cardBox(parent,name,x,y,w,h,opts){opts=opts||{};var c=frame(parent,name,x,y,w,h,opts.fill||C.card,opts.r===undefined?10:opts.r,opts.stroke||C.hair,1,true);return c;}
function shadowUp(node){node.effects=[{type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:0.72},offset:{x:0,y:24},radius:60,spread:0,visible:true,blendMode:'NORMAL'}];}
function shadowLeft(node){node.effects=[{type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:0.78},offset:{x:-28,y:0},radius:64,spread:0,visible:true,blendMode:'NORMAL'}];}
function focusRing(parent,x,y,w,h,r){var ring=rect(parent,x-3,y-3,w+6,h+6,null,(r||8)+3,C.focus,2);ring.name='Focus ring';ring.opacity=0.9;return ring;}
function drawerShell(f,x,w,opts){opts=opts||{};var d=frame(f,opts.name||'Drawer',x,0,w,900,C.card,0,null,0,true);rect(d,0,0,1,900,C.strong,0);shadowLeft(d);return d;}
function modalShell(f,x,y,w,h,name){var m=frame(f,name||'Modal',x,y,w,h,C.card,14,C.strong,1,true);shadowUp(m);return m;}
function miniStat(parent,x,y,w,labelText,value,valueColor){T(parent,labelText,x,y,11,'Semi Bold',C.muted,{ls:4});T(parent,value,x,y+17,13,'Semi Bold',valueColor||C.ink);}
function kvRows(parent,x,y,w,rows,opts){opts=opts||{};var lh=opts.rowH||30;for(var i=0;i<rows.length;i++){var r=rows[i];T(parent,r.k,x,y+i*lh,opts.labelSize||12,'Regular',C.muted,{w:r.kw||120,h:lh});if(r.badge){chip(parent,x+(r.kw||120),y+i*lh+(lh-24)/2,r.v,r.key,r.icon,{h:24});}else{T(parent,r.v,x+(r.kw||120),y+i*lh,opts.valSize||12,r.strong?'Semi Bold':(r.mono?'Mono':'Regular'),r.strong?C.ink:C.ink2,{w:w-(r.kw||120),h:lh,align:r.align||'LEFT'});}}}
function lineItem(parent,x,y,w,labelText,value,opts){opts=opts||{};T(parent,labelText,x,y,opts.size||12,'Regular',C.muted,{w:w-110,h:22});T(parent,value,x+w-120,y,opts.size||12,opts.mono?'Mono':'Semi Bold',opts.color||C.ink,{w:120,h:22,align:'RIGHT'});}
function statusDotRow(parent,x,y,color,title,sub,w){circle(parent,x,y+5,6,color);T(parent,title,x+16,y,12,'Semi Bold',C.ink,{w:(w||280)-16,h:18});T(parent,sub,x+16,y+17,11,'Regular',C.muted,{w:(w||280)-16,h:16});}
function stepper(parent,x,y,w,steps,activeIdx){var stepW=Math.floor(w/steps.length);for(var i=0;i<steps.length;i++){var s=steps[i];var cx=x+i*stepW;var done=i<activeIdx,active=i===activeIdx;var c=circle(parent,cx,y,22,done?C.ink:(active?mix(C.card,C.focus,0.18):C.sunken),active?C.focus:(done?C.ink:C.strong),active?2:1);if(done)svgIcon(parent,'check',cx+5,y+5,12,C.card);else{var nt=T(parent,cx,y,String(i+1),{size:11,fw:'sb',color:active?C.focus:C.muted});nt.resize(22,22);nt.textAutoResize='NONE';nt.textAlignHorizontal='CENTER';nt.textAlignVertical='CENTER';nt.x=cx;nt.y=y;}var lbl=T(parent,cx+30,y+3,s,{size:12,fw:active?'sb':'m',color:active?C.ink:(done?C.ink2:C.muted)});if(i<steps.length-1)rect(parent,cx+30+Math.round(lbl.width)+12,y+11,Math.max(8,stepW-42-Math.round(lbl.width)-12),1,done?mix(C.card,C.ink,0.35):C.hair);}}
function donut(parent,x,y,size,segs,thick){var sw=thick||12;var r=40,circ=2*Math.PI*r;var circles='<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="#242424" stroke-width="'+sw+'"/>';var off=0;for(var i=0;i<segs.length;i++){var f=Math.max(0,Math.min(1,segs[i].v));if(f<=0)continue;var len=f*circ;circles+='<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="'+(segs[i].c.charAt(0)==='#'?segs[i].c:'#'+segs[i].c)+'" stroke-width="'+sw+'" stroke-dasharray="'+len.toFixed(2)+' '+circ.toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 50 50)"/>';off+=len;}var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 100 100">'+circles+'</svg>';var n=figma.createNodeFromSvg(svg);n.name='Donut';n.fills=[];parent.appendChild(n);n.x=x;n.y=y;return n;}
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
function pMetric(parent,x,y,w,h,label,value,sub,iconName,iconColor){var f=card(parent,x,y,w,h,{fill:P.card,border:P.hair,r:10});T(f,16,14,label,{size:12,fw:'m',color:P.muted,lh:15});T(f,16,34,value,{size:24,fw:'sb',color:P.ink,ls:-0.4,lh:28});if(sub)T(f,16,68,sub,{size:11,color:P.muted,lh:14});if(iconName){circle(f,w-16-34,14,34,P.sunken,P.hair,1);svgIcon(f,iconName,w-16-34+9,23,16,iconColor||P.ink2);}return f;}
function getDiffPage(){var p=null;var all=figma.root.children;for(var i=0;i<all.length;i++){if(all[i].name==='13 - Differentiators A')p=all[i];}if(!p){p=figma.createPage();p.name='13 - Differentiators A';}return p;}
function newScreen(page,name,x){var old=page.children.filter(function(c){return c.name===name;});for(var i=0;i<old.length;i++)old[i].remove();var f=figma.createFrame();page.appendChild(f);f.name=name;f.resize(1440,900);f.x=x;f.y=0;f.fills=[{type:'SOLID',color:hex(C.bg)}];f.clipsContent=true;return f;}
async function buildScreens(list){await loadFonts();var page=getDiffPage();await figma.setCurrentPageAsync(page);var result=[];for(var i=0;i<list.length;i++){var s=list[i];var f=newScreen(page,s.name,s.idx*1500);s.fn(f);result.push({name:f.name,id:f.id,x:f.x,y:f.y,w:f.width,h:f.height});}return {page:page.name,count:page.children.length,built:result};}
function screen(page,name,index){var f=frame(page,name,index*1500,0,1440,900,C.bg,0,null,0,true);return f;}
function dot(parent,x,y,size,color){return ellipse(parent,x,y,size,size,color);}