/* Cadelora Polish Library — App Chrome shell + v3.1 components (Batches / Queues / Workers) */
var C = {
  bg:'#000000', card:'#0A0A0A', sunken:'#050505', panel:'#0C0C0C', inset:'#111111', hover:'#141414', raised:'#1A1A1A',
  ink:'#FAFAFA', ink2:'#A6A6A6', muted:'#8A8A8A', disabled:'#5E5E5E',
  hair:'#1A1A1A', subtle:'#141414', strong:'#2C2C2C', focus:'#8AB4F8',
  success:'#4CC38A', failed:'#F87171', retry:'#E8B84A', running:'#8FB4E8', unknown:'#A8A0B8', cancelled:'#8A8A8A',
  info:'#7CB7F5', maintenance:'#C9A6F0', degraded:'#F2A65A',
  chart:['#FAFAFA','#8AB4F8','#A6A6A6','#5E7FA8','#7A7A7A']
};
var STATUS = {
  success:{c:'#4CC38A', bg:'#122019', bd:'#1E4230', icon:'check-circle'},
  failed:{c:'#F87171', bg:'#271616', bd:'#512929', icon:'alert-triangle'},
  retry:{c:'#E8B84A', bg:'#251F12', bd:'#4D3E1D', icon:'refresh'},
  running:{c:'#8FB4E8', bg:'#1A1E25', bd:'#323D4D', icon:'loader'},
  unknown:{c:'#A8A0B8', bg:'#1D1C1F', bd:'#39373E', icon:'help-circle'},
  cancelled:{c:'#8A8A8A', bg:'#191919', bd:'#303030', icon:'clock'},
  info:{c:'#7CB7F5', bg:'#181F26', bd:'#2C3E51', icon:'info'},
  maintenance:{c:'#C9A6F0', bg:'#211D26', bd:'#43394F', icon:'wrench'},
  degraded:{c:'#F2A65A', bg:'#261D14', bd:'#503922', icon:'alert-circle'}
};
var FONT = {r:{family:'Inter',style:'Regular'},m:{family:'Inter',style:'Medium'},sb:{family:'Inter',style:'Semi Bold'},b:{family:'Inter',style:'Bold'},jr:{family:'JetBrains Mono',style:'Regular'},jm:{family:'JetBrains Mono',style:'Medium'}};
async function loadFonts(){var all=[FONT.r,FONT.m,FONT.sb,FONT.b,FONT.jr,FONT.jm];for(var i=0;i<all.length;i++){try{await figma.loadFontAsync(all[i]);}catch(e){}}}
function hex(h){h=String(h||'#000000').replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];return {r:parseInt(h.substring(0,2),16)/255,g:parseInt(h.substring(2,4),16)/255,b:parseInt(h.substring(4,6),16)/255};}
function solid(h,a){var c=hex(h);return {type:'SOLID',color:{r:c.r,g:c.g,b:c.b,a:a===undefined?1:a}};}
function mix(a,b,t){var ca=hex(a),cb=hex(b);return '#'+[ca.r*t+cb.r*(1-t),ca.g*t+cb.g*(1-t),ca.b*t+cb.b*(1-t)].map(function(v){var s=Math.round(Math.max(0,Math.min(1,v))*255).toString(16);return s.length<2?'0'+s:s;}).join('');}
ICONS['scale']='<path d="M12 3v18M5 7h14M7 7l-4 8h8L7 7zM17 7l-4 8h8l-4-8zM8 21h8"/>';
ICONS['arrow-up']='<path d="M12 19V5M5 12l7-7 7 7"/>';
ICONS['arrow-down']='<path d="M12 5v14M19 12l-7 7-7-7"/>';
ICONS['columns']='<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>';
function defaultLH(size){return size<=11?16:(size<=12?16:(size<=13?20:Math.round(size*1.38)));}
function T(parent,x,y,str,o){
  o=o||{};
  var size=Math.max(11,o.size||12);
  var t=figma.createText(); parent.appendChild(t);
  var fam=o.mono?(o.fw==='m'||o.fw==='sb'||o.fw==='b'?FONT.jm:FONT.jr):(FONT[o.fw||'r']||FONT.r);
  t.fontName=fam; t.fontSize=size;
  var lh=o.lh||defaultLH(size);
  t.lineHeight={unit:'PIXELS',value:lh};
  if(o.ls!==undefined) t.letterSpacing={unit:'PIXELS',value:o.ls};
  var s=String(str); if(o.upper) s=s.toUpperCase();
  t.characters=s;
  t.fills=[solid(o.color||C.ink,o.opacity)];
  if(o.w!==undefined && o.boxH!==undefined){
    t.textAutoResize='NONE'; t.resize(o.w,o.boxH); t.textAlignHorizontal=o.align||'LEFT'; t.textAlignVertical=o.valign||'CENTER';
  } else if(o.w!==undefined){
    t.resize(o.w,4); t.textAutoResize='HEIGHT'; t.textAlignHorizontal=o.align||'LEFT';
  } else {
    t.textAutoResize='WIDTH_AND_HEIGHT'; if(o.align) t.textAlignHorizontal=o.align;
  }
  t.x=x; t.y=y; t.name=o.name||s.slice(0,48);
  return t;
}
function tWidth(parent,str,o){
  o=o||{}; var size=Math.max(11,o.size||12);
  var t=figma.createText(); parent.appendChild(t);
  var fam=o.mono?(o.fw==='m'||o.fw==='sb'||o.fw==='b'?FONT.jm:FONT.jr):(FONT[o.fw||'r']||FONT.r);
  t.fontName=fam; t.fontSize=size;
  if(o.ls!==undefined) t.letterSpacing={unit:'PIXELS',value:o.ls};
  t.characters=String(str); t.textAutoResize='WIDTH_AND_HEIGHT';
  var w=Math.ceil(t.width); t.remove(); return w;
}
function rT(parent,rightX,y,str,o){o=o||{};var w=tWidth(parent,str,o);return T(parent,rightX-w,y,str,o);}
function cT(parent,cx,y,str,o){o=o||{};var w=tWidth(parent,str,o);return T(parent,cx-w/2,y,str,o);}
function rect(parent,x,y,w,h,fill,o){
  o=o||{}; var f=figma.createFrame(); parent.appendChild(f); f.x=x; f.y=y; f.resize(w,h);
  f.fills=fill?[solid(fill,o.opacity)]:[];
  if(o.border){ f.strokes=[solid(o.border)]; f.strokeWeight=o.bw||1; f.strokeAlign='INSIDE'; } else f.strokes=[];
  if(o.r!==undefined) f.cornerRadius=o.r;
  f.clipsContent=!!o.clip; if(o.name) f.name=o.name; return f;
}
function card(parent,x,y,w,h,o){
  o=o||{}; var f=figma.createFrame(); parent.appendChild(f); f.x=x; f.y=y; f.resize(w,h);
  f.fills=o.fill===null?[]:[solid(o.fill||C.card,o.fillOpacity)];
  f.cornerRadius=o.r===undefined?10:o.r;
  if(o.border){ f.strokes=[solid(o.border)]; f.strokeWeight=o.bw||1; f.strokeAlign='INSIDE'; } else f.strokes=[];
  f.clipsContent=o.clip===undefined?false:o.clip;
  if(o.opacity!==undefined) f.opacity=o.opacity;
  if(o.shadow){
    f.effects=[
      {type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:o.shadow},offset:{x:0,y:24},radius:56,spread:0,visible:true,blendMode:'NORMAL'},
      {type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:o.shadow*0.45},offset:{x:0,y:4},radius:12,spread:0,visible:true,blendMode:'NORMAL'}
    ];
  }
  if(o.name) f.name=o.name; return f;
}
function hline(parent,x,y,w,color){return rect(parent,x,y,w,1,color||C.hair);}
function vline(parent,x,y,h,color){return rect(parent,x,y,1,h,color||C.hair);}
function circle(parent,x,y,d,fill,stroke,bw){var e=figma.createEllipse();parent.appendChild(e);e.x=x;e.y=y;e.resize(d,d);e.fills=fill?[solid(fill)]:[];if(stroke){e.strokes=[solid(stroke)];e.strokeWeight=bw||1;e.strokeAlign='INSIDE';}else e.strokes=[];return e;}
function svgIcon(parent,name,x,y,size,color,sw){
  var p=ICONS[name]||ICONS.dot;
  var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="'+(sw||2)+'" stroke-linecap="round" stroke-linejoin="round">'+p.replace(/currentColor/g,color)+'</svg>';
  var n=figma.createNodeFromSvg(s); parent.appendChild(n); n.x=x; n.y=y; n.name='icon/'+name; n.fills=[]; n.clipsContent=false; return n;
}
function brandMark(parent,x,y,size,color){
  var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 48 48" fill="none"><path d="M37 15.5A16 16 0 1 0 37 32.5" stroke="'+color+'" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="24" r="3.4" fill="'+color+'"/></svg>';
  var n=figma.createNodeFromSvg(s); parent.appendChild(n); n.x=x; n.y=y; n.name='brand/mark'; n.fills=[]; n.clipsContent=false; return n;
}
function brandLogo(parent,name,x,y,size,color){
  var d=(typeof LOGO_PATHS!=='undefined'&&LOGO_PATHS[name])||'';
  if(!d) return svgIcon(parent,'circle',x,y,size,color);
  var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24"><path fill="'+color+'" d="'+d+'"/></svg>';
  var n=figma.createNodeFromSvg(s); parent.appendChild(n); n.x=x; n.y=y; n.name='logo/'+name; n.fills=[]; n.clipsContent=false; return n;
}
function gradFill(node,c1,c2){
  node.fills=[{type:'GRADIENT_LINEAR',gradientTransform:[[1,0,0],[0,1,0]],gradientStops:[
    {position:0,color:{r:hex(c1).r,g:hex(c1).g,b:hex(c1).b,a:1}},
    {position:1,color:{r:hex(c2).r,g:hex(c2).g,b:hex(c2).b,a:1}}
  ]}];
}
/* ---------- chips / tags / pills ---------- */
function chip(parent,x,y,label,o){
  o=o||{};
  var tone=o.tone||'cancelled'; var st=STATUS[tone]||STATUS.cancelled;
  var h=o.h||24, size=Math.max(11,o.size||11), lh=o.lh||16, fw=o.fw||'sb';
  var iconName=o.icon===false?null:(o.icon||st.icon); var ic=o.ic||14; var gap=iconName?6:0;
  var color=o.color||st.c; var bg=o.bg||st.bg; var bd=o.bd||st.bd;
  var tw=tWidth(parent,label,{size:size,fw:fw});
  var contentW=(iconName?ic+gap:0)+tw;
  var w=o.w?Math.max(o.w,contentW+16):contentW+20;
  var f=card(parent,x,y,w,h,{fill:bg,border:bd,r:h/2,name:'chip/'+label});
  var startX=Math.round((w-contentW)/2);
  if(iconName) svgIcon(f,iconName,startX,Math.round((h-ic)/2),ic,color);
  T(f,startX+(iconName?ic+gap:0),Math.round((h-lh)/2),label,{size:size,fw:fw,color:color,lh:lh,name:'label'});
  return f;
}
function tag(parent,x,y,label,o){
  o=o||{}; var h=o.h||20, size=11, lh=16, iconName=o.icon||null, ic=12, gap=iconName?5:0;
  var tw=tWidth(parent,label,{size:size,fw:'m'}); var contentW=(iconName?ic+gap:0)+tw;
  var w=contentW+16; var f=card(parent,x,y,w,h,{fill:o.fill||C.inset,border:o.border||C.hair,r:6,name:'tag/'+label});
  var startX=Math.round((w-contentW)/2);
  if(iconName) svgIcon(f,iconName,startX,Math.round((h-ic)/2),ic,o.iconColor||C.muted);
  T(f,startX+(iconName?ic+gap:0),Math.round((h-lh)/2),label,{size:size,fw:'m',color:o.color||C.ink2,lh:lh});
  return f;
}
function countBadge(parent,x,y,n,o){
  o=o||{}; var str=String(n); var h=o.h||18, lh=14, tw=tWidth(parent,str,{size:11,fw:'sb',mono:o.mono});
  var w=Math.max(h,tw+12); var f=card(parent,x,y,w,h,{fill:o.fill||C.raised,border:o.border||C.strong,r:h/2});
  cT(f,w/2,Math.round((h-lh)/2),str,{size:11,fw:o.fw||'sb',color:o.color||C.ink2,lh:lh,mono:o.mono});
  return f;
}
function pill(parent,x,y,label,o){
  o=o||{}; var h=o.h||30, size=Math.max(11,o.size||12), lh=16, fw=o.fw||'m';
  var iconName=o.icon||null, ic=14, gap=iconName?6:0, dot=o.dot;
  var tw=tWidth(parent,label,{size:size,fw:fw});
  var contentW=(iconName?ic+gap:0)+(dot?6+gap:0)+tw;
  var w=o.w||(contentW+24);
  var f=card(parent,x,y,w,h,{fill:o.fill||C.card,border:o.border||C.strong,r:h/2,name:'pill/'+label});
  var startX=Math.round((w-contentW)/2);
  var cx=startX;
  if(dot){circle(f,cx,Math.round((h-6)/2),6,dot);cx+=6+gap;}
  if(iconName){svgIcon(f,iconName,cx,Math.round((h-ic)/2),ic,o.iconColor||C.muted);cx+=ic+gap;}
  T(f,cx,Math.round((h-lh)/2),label,{size:size,fw:fw,color:o.color||C.ink,lh:lh});
  return f;
}
/* ---------- buttons ---------- */
function btnSpec(o){
  o=o||{}; var size=o.h||32;
  var sp=size<=32?{h:32,pad:12,fs:12,lh:16,ic:14,gap:6,r:8}:size<=36?{h:36,pad:14,fs:13,lh:20,ic:16,gap:8,r:10}:{h:40,pad:16,fs:13,lh:20,ic:16,gap:8,r:10};
  return {h:o.h||sp.h,pad:o.padX||sp.pad,fs:o.size||sp.fs,lh:o.lh||sp.lh,ic:o.iconSize||sp.ic,gap:o.gap!==undefined?o.gap:sp.gap,r:o.r===undefined?sp.r:o.r};
}
function btnW(parent,label,o){
  o=o||{}; var sp=btnSpec(o); var tw=tWidth(parent,label,{size:sp.fs,fw:'sb'});
  var icons=(o.icon?1:0)+(o.iconRight?1:0);
  return Math.max(o.w||0, sp.pad*2+tw+icons*(sp.ic+sp.gap));
}
function btn(parent,x,y,label,o){
  o=o||{}; var sp=btnSpec(o); var variant=o.v||'secondary'; var state=o.state||'default';
  var bg,fg,bd;
  if(variant==='primary'){bg='#FAFAFA';fg='#0A0A0A';bd='#FAFAFA';}
  else if(variant==='secondary'){bg='#0A0A0A';fg='#FAFAFA';bd='#2C2C2C';}
  else if(variant==='ghost'){bg=null;fg='#A6A6A6';bd=null;}
  else if(variant==='danger'){bg='#1A1011';fg='#F87171';bd='#6E3535';}
  else if(variant==='dangerSolid'){bg='#F87171';fg='#0A0A0A';bd='#F87171';}
  else if(variant==='disabled'){bg='#111111';fg='#5E5E5E';bd='#1F1F1F';}
  if(state==='hover'){if(variant==='primary')bg='#E6E6E6';else if(variant==='secondary'){bg='#141414';bd='#3A3A3A';}else if(variant==='ghost'){bg='#141414';fg='#FAFAFA';}}
  var iconName=o.icon, iconRight=o.iconRight;
  var tw=tWidth(parent,label,{size:sp.fs,fw:'sb'});
  var icons=(iconName?1:0)+(iconRight?1:0);
  var contentW=(iconName?sp.ic+sp.gap:0)+tw+(iconRight?sp.gap+sp.ic:0);
  var w=o.w?Math.max(o.w,contentW+sp.pad*2):contentW+sp.pad*2;
  var f=card(parent,x,y,w,sp.h,{fill:bg,border:bd,r:sp.r,name:'btn/'+variant+'/'+label});
  var startX=Math.round((w-contentW)/2);
  if(iconName) svgIcon(f,iconName,startX,Math.round((sp.h-sp.ic)/2),sp.ic,fg);
  var tx=startX+(iconName?sp.ic+sp.gap:0);
  T(f,tx,Math.round((sp.h-sp.lh)/2),label,{size:sp.fs,fw:'sb',color:fg,lh:sp.lh,name:'label'});
  if(iconRight) svgIcon(f,iconRight,tx+tw+sp.gap,Math.round((sp.h-sp.ic)/2),sp.ic,fg);
  return f;
}
function btnRow(parent,rightX,y,actions){
  var gap=8, total=0, ws=[];
  for(var i=0;i<actions.length;i++){var w=btnW(parent,actions[i].label,actions[i]);ws.push(w);total+=w+(i?gap:0);}
  var x=rightX-total;
  for(var j=0;j<actions.length;j++){
    var a=actions[j]; btn(parent,x,y,a.label,{v:a.v||'secondary',icon:a.icon,iconRight:a.iconRight,h:a.h||32,size:a.size,w:ws[j]});
    x+=ws[j]+gap;
  }
  return x;
}
function iconBtn(parent,x,y,name,o){
  o=o||{}; var size=o.size||32, ic=o.iconSize||16, state=o.state||'idle';
  var fill=state==='active'?'#1A1A1A':state==='hover'?'#141414':(o.fill||null);
  var border=state==='active'?'#2C2C2C':state==='hover'?'#242424':(o.border||null);
  var f=card(parent,x,y,size,size,{fill:fill,border:border,r:o.r===undefined?8:o.r,name:'iconbtn/'+name});
  svgIcon(f,name,Math.round((size-ic)/2),Math.round((size-ic)/2),ic,state==='idle'?(o.color||C.ink2):C.ink);
  return f;
}
function toggle(parent,x,y,on,o){
  o=o||{}; var w=36,h=20;
  var f=card(parent,x,y,w,h,{fill:on?C.ink:C.inset,border:on?C.ink:C.strong,r:10});
  circle(f,on?w-17:3,3,14,on?'#0A0A0A':C.muted);
  return f;
}
function checkbox(parent,x,y,checked,o){
  o=o||{}; var d=16;
  var f=card(parent,x,y,d,d,{fill:checked?C.ink:C.inset,border:checked?C.ink:C.strong,r:4});
  if(checked) svgIcon(f,'check',2,2,12,'#0A0A0A');
  return f;
}
function radio(parent,x,y,selected){
  var e=figma.createEllipse(); parent.appendChild(e); e.x=x; e.y=y; e.resize(16,16);
  e.fills=[solid(selected?C.ink:C.inset)]; e.strokes=[solid(selected?C.ink:C.strong)]; e.strokeWeight=1.5; e.strokeAlign='INSIDE';
  if(selected) circle(parent,x+5,y+5,6,C.bg);
  return e;
}
function kbd(parent,x,y,label,o){
  o=o||{}; var h=o.h||20, lh=14, size=11;
  var tw=tWidth(parent,label,{size:size,fw:'m',mono:true}); var w=o.w||Math.max(24,tw+12);
  var f=card(parent,x,y,w,h,{fill:'#141414',border:'#2C2C2C',r:5});
  cT(f,w/2,Math.round((h-lh)/2),label,{size:size,fw:'m',mono:true,color:C.ink2,lh:lh});
  return f;
}
function field(parent,x,y,w,value,o){
  o=o||{}; var h=o.h||36, lh=18, size=13;
  var f=card(parent,x,y,w,h,{fill:o.fill||C.inset,border:o.border||C.strong,r:o.r===undefined?10:o.r});
  var tx=12;
  if(o.icon){svgIcon(f,o.icon,11,Math.round((h-15)/2),15,o.iconColor||C.muted);tx=34;}
  T(f,tx,Math.round((h-lh)/2),value,{size:size,fw:o.fw||'r',color:o.placeholder?C.muted:(o.color||C.ink),lh:lh,mono:o.mono});
  if(o.right) rT(f,w-12,Math.round((h-16)/2),o.right,{size:11,color:C.muted,lh:16});
  if(o.chevron) svgIcon(f,'chevron-down',w-26,Math.round((h-14)/2),14,C.muted);
  if(o.copy) svgIcon(f,'copy',w-30,Math.round((h-15)/2),15,C.muted);
  return f;
}
function select(parent,x,y,w,value,o){
  o=o||{}; var h=o.h||36;
  var f=field(parent,x,y,w,value,{h:h,icon:o.icon,chevron:true,color:o.color,size:o.size,fw:o.fw,mono:o.mono});
  return f;
}
function searchInput(parent,x,y,w,placeholder,o){
  o=o||{}; var h=o.h||32, lh=16;
  var f=card(parent,x,y,w,h,{fill:o.fill||C.inset,border:o.border||C.strong,r:8});
  svgIcon(f,'search',10,Math.round((h-15)/2),15,C.muted);
  T(f,32,Math.round((h-lh)/2),placeholder,{size:12,color:C.muted,lh:lh});
  if(o.kbd) kbd(f,w-12-(o.kbdW||32),Math.round((h-20)/2),o.kbd,{w:o.kbdW||32});
  return f;
}
function segmented(parent,x,y,w,h,items,active,o){
  o=o||{}; var segW=Math.floor(w/items.length);
  var f=card(parent,x,y,w,h,{fill:C.inset,border:C.strong,r:8});
  for(var i=0;i<items.length;i++){
    var on=i===active;
    if(on) rect(f,2+i*segW,2,segW-4,h-4,C.ink,{r:6});
    cT(f,2+i*segW+segW/2,Math.round((h-16)/2),items[i],{size:12,fw:on?'sb':'m',color:on?'#0A0A0A':C.ink2,lh:16});
  }
  return f;
}
/* ---------- headings / KPI / tabs ---------- */
function sectionTitle(parent,x,y,label,o){
  o=o||{}; return T(parent,x,y,label,{size:o.size||15,fw:'sb',color:o.color||C.ink,lh:o.lh||22});
}
function kpiCard(parent,x,y,w,h,value,label,ctx,o){
  o=o||{};
  var c=card(parent,x,y,w,h||80,{fill:C.card,border:C.hair,r:10});
  T(c,16,12,label,{size:11,fw:'m',color:C.muted,lh:14});
  T(c,16,30,value,{size:o.vsize||22,fw:'sb',color:o.vcolor||C.ink,lh:28,ls:-0.3,mono:o.mono});
  if(ctx) T(c,16,h?h-22:56,ctx,{size:11,color:C.muted,lh:14});
  if(o.chip) chip(c,w-16-tWidth(c,o.chip,{size:11,fw:'sb'})-20,10,o.chip,{tone:o.chipTone||'cancelled',h:22,icon:o.chipIcon||false});
  return c;
}
function tabs(parent,x,y,items,active,o){
  o=o||{}; var cx=x; var total=o.width||1176;
  for(var i=0;i<items.length;i++){
    var it=items[i]; var label=typeof it==='string'?it:it.label; var on=label===active;
    var t=T(parent,cx,y,label,{size:12,fw:on?'sb':'m',color:on?C.ink:C.muted,lh:16});
    var tw=Math.ceil(t.width);
    if(it.count!==undefined){
      var b=countBadge(parent,cx+tw+7,y-1,it.count,{h:18,fill:on?'#1A1A1A':'#0F0F0F',border:on?'#2C2C2C':'#1E1E1E',color:on?C.ink2:C.muted,mono:true});
      tw+=7+b.width;
    }
    if(on) rect(parent,cx,y+22,tw,2,C.ink);
    cx+=tw+26;
  }
  hline(parent,x,y+24,total,C.hair);
  return cx;
}
function pageHeader(root,title,sub,actions){
  T(root,236,72,title,{size:24,fw:'sb',color:C.ink,lh:32,ls:-0.4});
  if(sub) T(root,236,108,sub,{size:13,color:C.muted,lh:20,w:860});
  if(actions&&actions.length) btnRow(root,1412,78,actions);
}
function detailHeader(root,title,chips,metaParts,actions){
  var t=T(root,236,72,title,{size:24,fw:'sb',color:C.ink,lh:32,ls:-0.4});
  var cx=236+Math.ceil(t.width)+12;
  if(chips){for(var i=0;i<chips.length;i++){var ch=chip(root,cx,76,chips[i].label,{tone:chips[i].tone,icon:chips[i].icon,h:24});cx+=ch.width+8;}}
  if(metaParts&&metaParts.length){
    var mx=236, my=110;
    for(var m=0;m<metaParts.length;m++){
      var p=metaParts[m];
      if(p.icon){svgIcon(root,p.icon,mx,my+1,14,p.iconColor||C.muted);mx+=18;if(p.iconText){T(root,mx,my,p.iconText,{size:12,color:C.muted,lh:18});mx+=Math.ceil(tWidth(root,p.iconText,{size:12}))+8;}}
      else if(p.logo){brandLogo(root,p.logo,mx,my+2,14,p.logoColor||C.ink2);mx+=19;T(root,mx,my,p.text,{size:12,color:C.muted,lh:18});mx+=Math.ceil(tWidth(root,p.text,{size:12}))+8;}
      else if(p.copy){
        T(root,mx,my,p.text,{size:12,color:C.muted,lh:18,mono:true});mx+=Math.ceil(tWidth(root,p.text,{size:12,mono:true}))+4;
        var cb=card(root,mx,my+1,20,18,{fill:null,border:null,r:5}); svgIcon(cb,'copy',3,2,14,C.muted); mx+=24;
      }
      else if(p.link){T(root,mx,my,p.text,{size:12,fw:'m',color:C.ink2,lh:18});mx+=Math.ceil(tWidth(root,p.text,{size:12,fw:'m'}))+8;}
      else if(p.text!==undefined){T(root,mx,my,p.text,{size:12,color:p.color||C.muted,lh:18});mx+=Math.ceil(tWidth(root,p.text,{size:12}))+8;}
    }
  }
  if(actions&&actions.length) btnRow(root,1412,78,actions);
}
/* ---------- App Chrome shell ---------- */
function navRow(s,label,iconName,count,y,active){
  var f=card(s,8,y,196,30,{fill:active?'#121212':null,border:active?'#242424':false,r:7});
  if(active) rect(f,0,8,2,14,C.ink);
  svgIcon(f,iconName,11,7.5,15,active?C.ink:C.muted);
  T(f,36,7.5,label,{size:12,fw:active?'m':'r',color:active?C.ink:C.ink2,lh:15});
  if(count) rT(f,188,8,count,{size:11,color:active?C.ink2:C.muted,mono:true,lh:14});
  return f;
}
function sidebar(root,active){
  var s=card(root,0,0,212,900,{fill:C.sunken,border:false,r:0});
  vline(s,211,0,900,C.hair);
  brandMark(s,16,17,22,C.ink);
  T(s,45,18.5,'cadelora',{size:15.5,fw:'b',color:C.ink,ls:-0.35,lh:19});
  svgIcon(s,'chevrons-up-down',182,21.5,13,'#5A5A5A');
  hline(s,0,55,212,C.hair);
  T(s,20,74,'Workspace',{size:11,fw:'sb',color:C.muted,ls:0.8,lh:14,upper:true});
  var items=[['Runs','play-circle','1,284'],['Actions','alert-circle','7'],['Schedules','calendar','9'],['Batches','layers','2'],['Queues','list','6'],['Workers','server','14'],['Sandboxes','box','3']];
  var y=96;
  for(var i=0;i<items.length;i++){navRow(s,items[i][0],items[i][1],items[i][2],y,active===items[i][0]);y+=34;}
  T(s,20,y+14,'Manage',{size:11,fw:'sb',color:C.muted,ls:0.8,lh:14,upper:true});
  y+=36;
  var items2=[['Notifications','bell','3'],['Usage & billing','credit-card',''],['Settings','sliders','']];
  for(var j=0;j<items2.length;j++){navRow(s,items2[j][0],items2[j][1],items2[j][2],y,active===items2[j][0]);y+=34;}
  hline(s,0,792,212,C.hair);
  var fy=808;
  var foot=[['Status','pulse',true],['Docs','book',true]];
  for(var k=0;k<foot.length;k++){
    svgIcon(s,foot[k][1],18,fy+7,16,C.ink2);
    var ft=T(s,44,fy+7.5,foot[k][0],{size:12,color:C.ink2,lh:15});
    svgIcon(s,'arrow-up-right',44+Math.ceil(ft.width)+8,fy+9.5,11,C.muted);
    fy+=30;
  }
  svgIcon(s,'moon',18,fy+7,16,C.ink2);
  T(s,44,fy+7.5,'Dark',{size:12,color:C.ink2,lh:15});
  kbd(s,152,fy+6,'⌘L',{h:18});
  return s;
}
function wsTile(parent,x,y,size,initials){
  var f=figma.createFrame(); parent.appendChild(f); f.x=x; f.y=y; f.resize(size,size); f.cornerRadius=Math.round(size*0.26);
  gradFill(f,'#4F6BED','#8B5CF6');
  f.strokes=[solid('#FFFFFF',0.16)]; f.strokeWeight=1; f.strokeAlign='INSIDE'; f.clipsContent=false;
  cT(f,size/2,Math.round((size-14)/2),initials,{size:11,fw:'sb',color:'#FFFFFF',lh:14});
  return f;
}
function avatar(parent,x,y,size,initials,presence){
  var e=figma.createEllipse(); parent.appendChild(e); e.x=x; e.y=y; e.resize(size,size);
  gradFill(e,'#5B7CFA','#A855F7'); e.strokes=[solid('#FFFFFF',0.16)]; e.strokeWeight=1; e.strokeAlign='INSIDE';
  cT(parent,x+size/2,Math.round(y+(size-14)/2),initials,{size:11,fw:'sb',color:'#FFFFFF',lh:14});
  if(presence){
    var d=10; circle(parent,x+size-d-1,y+size-d-1,d+2,'#000000'); circle(parent,x+size-d,y+size-d,d,presence);
  }
  return e;
}
function topbar(root,o){
  o=o||{};
  var t=card(root,212,0,1228,56,{fill:C.bg,border:false,r:0});
  hline(t,0,55,1228,C.hair);
  var ws=o.ws||{};
  var wsbg=card(t,24,10,174,36,{fill:ws.active?'#161616':null,border:ws.active?'#2C2C2C':false,r:8});
  wsTile(wsbg,5,5,26,'AP');
  T(wsbg,39,10.5,'Acme Production',{size:12,fw:'sb',color:C.ink,lh:15});
  svgIcon(wsbg,ws.active?'chevron-up':'chevron-down',154,11,14,ws.active?C.ink:C.muted);
  vline(t,208,16,24,'#1F1F1F');
  var crumbs=o.crumbs||[{label:'Runs',icon:'play-circle'}];
  var cx=222;
  for(var i=0;i<crumbs.length;i++){
    var c=crumbs[i], last=i===crumbs.length-1;
    if(c.icon){svgIcon(t,c.icon,cx,20.5,15,last?C.ink2:C.muted);cx+=21;}
    var ct=T(t,cx,20.5,c.label,{size:12,fw:last?'sb':'r',color:last?C.ink:C.ink2,mono:c.mono,lh:15});
    cx+=Math.ceil(ct.width)+9;
    if(!last){svgIcon(t,'chevron-right',cx,22,12,'#4A4A4A');cx+=18;}
  }
  var sr=o.search||{};
  var sb=card(t,612,12,284,32,{fill:sr.active?'#111111':'#0A0A0A',border:sr.active?'#3A3A3A':'#1E1E1E',r:8});
  svgIcon(sb,'search',10,8.5,15,sr.active?C.ink:C.muted);
  T(sb,32,9,sr.placeholder||'Search or jump to…',{size:12,color:C.muted,lh:14});
  kbd(sb,240,6,'⌘K',{w:34});
  var env=o.env||{};
  var ep=card(t,904,12,156,32,{fill:env.hover?'#121212':'#0A0A0A',border:env.hover?'#242424':'#1E1E1E',r:8});
  circle(ep,8,10,12,C.success).opacity=0.16;
  circle(ep,11,13,6,C.success);
  T(ep,24,9,'production',{size:12,fw:'sb',color:C.ink,lh:14});
  T(ep,97,9.5,'US East',{size:11,color:C.muted,lh:13});
  svgIcon(ep,'chevron-down',133,9.5,13,C.muted);
  iconBtn(t,1070,12,'help-circle',{state:o.helpState||'idle'});
  var bell=o.bell||{};
  var bb=iconBtn(t,1110,12,'bell',{state:bell.active?'active':'idle'});
  if(bell.count){
    var str=String(bell.count); var bw=str.length>1?22:18;
    var bdg=card(bb,32-bw,1,bw,17,{fill:C.ink,border:'#000000',r:8.5,bw:1.5});
    cT(bdg,bw/2,2,str,{size:11,fw:'b',color:'#0A0A0A',lh:13});
  }
  vline(t,1154,16,24,'#1F1F1F');
  var av=o.avatar||{};
  var ab=card(t,1168,12,32,32,{fill:av.active?'#161616':null,border:av.active?'#2C2C2C':false,r:9});
  avatar(ab,2,2,28,'MO',C.success);
  return t;
}
function newScreen(page,name,index){
  var old=page.children.filter(function(c){return c.name===name;});
  for(var i=0;i<old.length;i++)old[i].remove();
  var f=figma.createFrame(); page.appendChild(f); f.name=name; f.resize(1440,900); f.x=index*1500; f.y=0;
  f.fills=[solid(C.bg)]; f.clipsContent=true; return f;
}
/* ---------- wizard / footer / modal ---------- */
function stepper(root,y,step){
  var c=card(root,236,y,1176,64,{fill:C.card,border:C.hair,r:10});
  var steps=[['Task & inputs','Choose a task and add inputs'],['Queue & concurrency','Pick a queue and set limits'],['Estimate & start','Review cost and start']];
  var colW=392;
  for(var i=0;i<3;i++){
    var sx=i*colW, done=i<step, active=i===step;
    var circ=card(c,sx+24,20,24,24,{fill:done?'#1E4230':(active?C.ink:C.card),border:done?'#1E4230':(active?null:C.strong),r:12});
    if(done) svgIcon(circ,'check',5,5,14,C.success);
    else cT(circ,12,4,String(i+1),{size:12,fw:'sb',color:active?'#0A0A0A':C.muted,lh:16});
    T(c,sx+60,13,steps[i][0],{size:13,fw:active?'sb':'m',color:active?C.ink:(done?C.ink2:C.muted),lh:20});
    T(c,sx+60,33,steps[i][1],{size:11,color:C.muted,lh:16});
    if(i>0) vline(c,sx,16,32,C.hair);
  }
  return c;
}
function footerBar(root,y,leftText,buttons){
  var h=900-y;
  rect(root,212,y,1228,h,C.bg,{name:'Footer bar'});
  hline(root,236,y,1176,C.hair);
  if(leftText) T(root,236,y+26,leftText,{size:12,color:C.muted,lh:16});
  if(buttons&&buttons.length) btnRow(root,1412,y+16,buttons);
}
function modalScrim(root){
  var s=rect(root,212,56,1228,844,'#000000',{opacity:0.72,name:'Scrim'});
  return s;
}
function popover(parent,x,y,w,h,o){
  o=o||{};
  var f=card(parent,x,y,w,h,{fill:'#0B0B0B',border:'#2C2C2C',r:14,shadow:0.6,name:o.name||'popover'});
  var hl=rect(f,1,0,w-2,1,'#FFFFFF'); hl.opacity=0.06;
  return f;
}
/* ---------- tables ---------- */
function tableHead(parent,y,w,cols,o){
  o=o||{};
  rect(parent,0,y,w,36,C.sunken);
  hline(parent,0,y+36,w,C.hair);
  for(var i=0;i<cols.length;i++){
    var c=cols[i];
    if(c.align==='right'){
      rT(parent,c.x,y+10,c.label,{size:11,fw:'sb',color:C.muted,lh:16});
    } else {
      T(parent,c.x,y+10,c.label,{size:11,fw:'sb',color:C.muted,lh:16});
    }
  }
}
function statusTile(parent,x,y,tone,iconName,size,iconSize){
  size=size||26; iconSize=iconSize||14; var st=STATUS[tone]||STATUS.cancelled;
  var f=card(parent,x,y,size,size,{fill:st.bg,border:st.bd,r:Math.round(size*0.27)});
  svgIcon(f,iconName||st.icon,Math.round((size-iconSize)/2),Math.round((size-iconSize)/2),iconSize,st.c);
  return f;
}
/* ---------- charts ---------- */
function polarPt(cx,cy,r,deg){var rad=(deg-90)*Math.PI/180;return [cx+r*Math.cos(rad),cy+r*Math.sin(rad)];}
function donutSvg(size,r,sw,segs){
  var cx=size/2,cy=size/2,angles=[],total=0;
  for(var i=0;i<segs.length;i++){var a=segs[i].pct>0?segs[i].pct*3.6:0;if(a>0&&a<2.6)a=2.6;angles.push(a);total+=a;}
  var scale=total>0?360/total:1;
  var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'">';
  s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="#161616" stroke-width="'+sw+'"/>';
  var start=0;
  for(var j=0;j<segs.length;j++){
    var sweep=angles[j]*scale; if(sweep<=0)continue;
    var a0=start,a1=Math.min(360,start+sweep);
    var p0=polarPt(cx,cy,r,a0),p1=polarPt(cx,cy,r,a1);
    var large=(a1-a0)>180?1:0;
    s+='<path d="M '+p0[0].toFixed(2)+' '+p0[1].toFixed(2)+' A '+r+' '+r+' 0 '+large+' 1 '+p1[0].toFixed(2)+' '+p1[1].toFixed(2)+'" fill="none" stroke="'+segs[j].color+'" stroke-width="'+sw+'"/>';
    start=a1;
  }
  s+='</svg>';
  return figma.createNodeFromSvg(s);
}
function lineChartSvg(w,h,series,maxY,o){
  o=o||{}; var padL=o.padL||0, padR=o.padR||0, topY=o.topY||8, baseY=h-(o.bottom||22);
  var plotH=baseY-topY, n=series[0].values.length;
  var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">';
  var grids=[topY,(topY+baseY)/2,baseY];
  for(var g=0;g<grids.length;g++) s+='<line x1="'+padL+'" y1="'+grids[g]+'" x2="'+(w-padR)+'" y2="'+grids[g]+'" stroke="#1C1C1C" stroke-width="1"/>';
  var x0=padL, x1=w-padR;
  for(var i=0;i<series.length;i++){
    var vals=series[i].values, pts=[];
    for(var p=0;p<vals.length;p++){
      var px=x0+p*((x1-x0)/(n-1));
      var py=baseY-(vals[p]/maxY)*plotH;
      pts.push(px.toFixed(1)+' '+py.toFixed(1));
    }
    if(series[i].fill){
      s+='<path d="M '+x0+' '+baseY+' L '+pts.join(' L ')+' L '+x1+' '+baseY+' Z" fill="'+series[i].color+'" fill-opacity="0.08"/>';
    }
    s+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+series[i].color+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
  }
  s+='</svg>';
  return figma.createNodeFromSvg(s);
}
function barChartSvg(w,h,values,maxY,o){
  o=o||{}; var padL=o.padL||0, padR=o.padR||0, topY=o.topY||6, baseY=h-(o.bottom||20);
  var plotH=baseY-topY, n=values.length, gap=o.gap!==undefined?o.gap:4;
  var bw=(w-padL-padR-gap*(n-1))/n;
  var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">';
  var grids=[topY,(topY+baseY)/2,baseY];
  for(var g=0;g<grids.length;g++) s+='<line x1="'+padL+'" y1="'+grids[g]+'" x2="'+(w-padR)+'" y2="'+grids[g]+'" stroke="#1C1C1C" stroke-width="1"/>';
  for(var i=0;i<n;i++){
    var bh=Math.max(2,(values[i]/maxY)*plotH);
    var bx=padL+i*(bw+gap);
    var color=o.colors?o.colors[i]:(o.color||'#8AB4F8');
    s+='<rect x="'+bx.toFixed(1)+'" y="'+(baseY-bh).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="2" fill="'+color+'"/>';
  }
  s+='</svg>';
  return figma.createNodeFromSvg(s);
}
function sparkBars(parent,x,y,w,h,bars,o){
  o=o||{}; var n=bars.length, gap=o.gap!==undefined?o.gap:4;
  var bw=(w-gap*(n-1))/n;
  for(var i=0;i<n;i++){
    var bh=Math.max(3,(bars[i]/o.max)*h);
    var recent=i>=n-4;
    rect(parent,x+i*(bw+gap),y+h-bh,bw,bh,o.color||'#8AB4F8',{r:2,opacity:o.flat?0.45:(recent?1:0.55)});
  }
}
