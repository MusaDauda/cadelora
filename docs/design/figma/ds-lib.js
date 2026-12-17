/* Cadelora Design System v3.1 — shared Figma helpers */
var D = {
  bg:'#000000', sunken:'#050505', card:'#0A0A0A', panel:'#0C0C0C', inset:'#111111', hover:'#141414', raised:'#1A1A1A',
  ink:'#FAFAFA', ink2:'#A6A6A6', muted:'#8A8A8A', disabled:'#5E5E5E',
  hair:'#1A1A1A', strong:'#2C2C2C', focus:'#8AB4F8',
  success:'#4CC38A', failed:'#F87171', retry:'#E8B84A', running:'#8FB4E8', unknown:'#A8A0B8', cancelled:'#8A8A8A',
  info:'#7CB7F5', maintenance:'#C9A6F0', degraded:'#F2A65A',
  chart:['#FAFAFA','#8AB4F8','#A6A6A6','#5E7FA8','#7A7A7A']
};
var L = {
  bg:'#F7F7F5', sunken:'#EFEFEC', card:'#FFFFFF', panel:'#FFFFFF', inset:'#FFFFFF', hover:'#F0F0EE', raised:'#E9E9E5',
  ink:'#0A0A0A', ink2:'#525252', muted:'#686868', disabled:'#A0A0A0',
  hair:'#E4E4DF', strong:'#D2D2CC', focus:'#0B6EC5',
  success:'#1F7840', failed:'#B3261E', retry:'#8A5A00', running:'#2F5FA8', unknown:'#5E5878', cancelled:'#646464',
  info:'#1B5E9E', maintenance:'#6A3FA0', degraded:'#A3520B',
  chart:['#0A0A0A','#0B6EC5','#525252','#7C9BC4','#8A8A8A']
};
var STATUS = {
  dark: {
    success:{c:'#4CC38A', bg:'#122019', bd:'#1E4230', icon:'check-circle'},
    failed:{c:'#F87171', bg:'#271616', bd:'#512929', icon:'alert-triangle'},
    retry:{c:'#E8B84A', bg:'#251F12', bd:'#4D3E1D', icon:'refresh'},
    running:{c:'#8FB4E8', bg:'#1A1E25', bd:'#323D4D', icon:'loader'},
    unknown:{c:'#A8A0B8', bg:'#1D1C1F', bd:'#39373E', icon:'help-circle'},
    cancelled:{c:'#8A8A8A', bg:'#191919', bd:'#303030', icon:'clock'},
    info:{c:'#7CB7F5', bg:'#181F26', bd:'#2C3E51', icon:'info'},
    maintenance:{c:'#C9A6F0', bg:'#211D26', bd:'#43394F', icon:'wrench'},
    degraded:{c:'#F2A65A', bg:'#261D14', bd:'#503922', icon:'alert-circle'}
  },
  light: {
    success:{c:'#1F7840', bg:'#E4EFE8', bd:'#BCD7C6', icon:'check-circle'},
    failed:{c:'#B3261E', bg:'#F6E5E4', bd:'#E8BEBC', icon:'alert-triangle'},
    retry:{c:'#8A5A00', bg:'#F1EBE0', bd:'#DCCEB3', icon:'refresh'},
    running:{c:'#2F5FA8', bg:'#E6ECF5', bd:'#C1CFE5', icon:'loader'},
    unknown:{c:'#5E5878', bg:'#ECEBEF', bd:'#CFCDD7', icon:'help-circle'},
    cancelled:{c:'#646464', bg:'#ECECEC', bd:'#D1D1D1', icon:'clock'},
    info:{c:'#1B5E9E', bg:'#E4ECF3', bd:'#BBCFE2', icon:'info'},
    maintenance:{c:'#6A3FA0', bg:'#EDE8F4', bd:'#D2C5E3', icon:'wrench'},
    degraded:{c:'#A3520B', bg:'#F4EAE2', bd:'#E3CBB6', icon:'alert-circle'}
  }
};
var FONT = { r:{family:'Inter',style:'Regular'}, m:{family:'Inter',style:'Medium'}, sb:{family:'Inter',style:'Semi Bold'}, b:{family:'Inter',style:'Bold'}, jr:{family:'JetBrains Mono',style:'Regular'}, jm:{family:'JetBrains Mono',style:'Medium'} };
async function loadFonts(){
  var all=[FONT.r,FONT.m,FONT.sb,FONT.b,FONT.jr,FONT.jm];
  for(var i=0;i<all.length;i++){ try{ await figma.loadFontAsync(all[i]); }catch(e){} }
}
function hex(h){
  h=String(h||'#000000').replace('#','');
  if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  return {r:parseInt(h.substring(0,2),16)/255,g:parseInt(h.substring(2,4),16)/255,b:parseInt(h.substring(4,6),16)/255};
}
function solid(h,a){ var c=hex(h); return {type:'SOLID',color:{r:c.r,g:c.g,b:c.b,a:a===undefined?1:a}}; }
function mix(a,b,t){
  var ca=hex(a),cb=hex(b);
  return '#'+[ca.r*t+cb.r*(1-t),ca.g*t+cb.g*(1-t),ca.b*t+cb.b*(1-t)].map(function(v){
    var s=Math.round(Math.max(0,Math.min(1,v))*255).toString(16); return s.length<2?'0'+s:s;
  }).join('');
}
function T(parent,x,y,str,o){
  o=o||{};
  var t=figma.createText(); parent.appendChild(t);
  var fam=o.mono?(o.fw==='m'||o.fw==='sb'||o.fw==='b'?FONT.jm:FONT.jr):(FONT[o.fw||'r']||FONT.r);
  t.fontName=fam; t.fontSize=o.size||12;
  t.fills=[solid(o.color||D.ink)];
  var lh=o.lh===undefined?Math.round((o.size||12)*1.45):o.lh;
  t.lineHeight={unit:'PIXELS',value:lh};
  if(o.ls!==undefined) t.letterSpacing={unit:'PIXELS',value:o.ls};
  var s=String(str); if(o.upper) s=s.toUpperCase();
  t.characters=s;
  if(o.boxH!==undefined && o.w!==undefined){
    t.textAutoResize='NONE'; t.resize(o.w,o.boxH); t.textAlignHorizontal=o.align||'LEFT'; t.textAlignVertical=o.valign||'CENTER';
  } else if(o.w!==undefined){
    t.resize(o.w,4); t.textAutoResize='HEIGHT'; t.textAlignHorizontal=o.align||'LEFT';
  } else {
    t.textAutoResize='WIDTH_AND_HEIGHT'; if(o.align) t.textAlignHorizontal=o.align;
  }
  t.x=x; t.y=y; t.name=o.name||s.slice(0,40);
  return t;
}
function rect(parent,x,y,w,h,fill,o){
  o=o||{}; var f=figma.createFrame(); parent.appendChild(f); f.x=x; f.y=y; f.resize(w,h);
  f.fills=fill?[solid(fill,o.opacity)]:[];
  if(o.border){ f.strokes=[solid(o.border)]; f.strokeWeight=o.bw||1; f.strokeAlign='INSIDE'; } else f.strokes=[];
  if(o.r!==undefined) f.cornerRadius=o.r;
  f.clipsContent=false; if(o.name) f.name=o.name; return f;
}
function card(parent,x,y,w,h,o){
  o=o||{}; var f=figma.createFrame(); parent.appendChild(f); f.x=x; f.y=y; f.resize(w,h);
  f.fills=o.fill===null?[]:[solid(o.fill||D.card,o.fillOpacity)];
  f.cornerRadius=o.r===undefined?10:o.r;
  if(o.border){ f.strokes=[solid(o.border)]; f.strokeWeight=o.bw||1; f.strokeAlign='INSIDE'; } else f.strokes=[];
  f.clipsContent=o.clip===undefined?false:o.clip;
  if(o.opacity!==undefined) f.opacity=o.opacity;
  if(o.shadow){
    f.effects=[
      {type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:o.shadow},offset:{x:0,y:20},radius:52,spread:0,visible:true,blendMode:'NORMAL'},
      {type:'DROP_SHADOW',color:{r:0,g:0,b:0,a:o.shadow*0.5},offset:{x:0,y:4},radius:12,spread:0,visible:true,blendMode:'NORMAL'}
    ];
  }
  if(o.name) f.name=o.name;
  return f;
}
function hline(parent,x,y,w,color){ return rect(parent,x,y,w,1,color||D.hair); }
function vline(parent,x,y,h,color){ return rect(parent,x,y,1,h,color||D.hair); }
function circle(parent,x,y,d,fill,stroke,bw){
  var e=figma.createEllipse(); parent.appendChild(e); e.x=x; e.y=y; e.resize(d,d);
  e.fills=fill?[solid(fill)]:[];
  if(stroke){ e.strokes=[solid(stroke)]; e.strokeWeight=bw||1; e.strokeAlign='INSIDE'; } else e.strokes=[];
  return e;
}
function gradFill(node,c1,c2){
  node.fills=[{type:'GRADIENT_LINEAR',gradientTransform:[[1,0,0],[0,1,0]],gradientStops:[
    {position:0,color:{r:hex(c1).r,g:hex(c1).g,b:hex(c1).b,a:1}},
    {position:1,color:{r:hex(c2).r,g:hex(c2).g,b:hex(c2).b,a:1}}
  ]}];
}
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
  var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24"><path fill="'+color+'" d="'+d+'"/></svg>';
  var n=figma.createNodeFromSvg(s); parent.appendChild(n); n.x=x; n.y=y; n.name='logo/'+name; n.fills=[]; n.clipsContent=false; return n;
}
function chip(parent,x,y,label,o){
  o=o||{}; var theme=o.theme||'dark'; var st=STATUS[theme][o.tone||'cancelled'];
  var h=o.h||24, fs=o.size||11, lh=o.lh||16, fw=o.fw||'sb';
  var hasIcon=o.icon!==false; var iconName=o.icon||st.icon; var ic=o.ic||14;
  var padL=hasIcon?7:10, padR=o.padR||10, gap=hasIcon?6:0;
  var tmp=T(parent,0,0,label,{size:fs,fw:fw,color:st.c,lh:lh}); var tw=Math.ceil(tmp.width); tmp.remove();
  var w=o.w||(padL+ic+gap+tw+padR);
  var f=card(parent,x,y,w,h,{fill:o.fill||st.bg,border:o.bd||st.bd,r:o.r===undefined?h/2:o.r,name:'chip/'+label});
  if(hasIcon) svgIcon(f,iconName,padL,Math.round((h-ic)/2),ic,st.c);
  T(f,padL+(hasIcon?ic+gap:0),Math.round((h-lh)/2),label,{size:fs,fw:fw,color:st.c,lh:lh,name:'label'});
  return f;
}
function pill(parent,x,y,label,o){
  o=o||{}; var theme=o.theme||'dark'; var C=theme==='light'?L:D;
  var h=o.h||28, fs=o.size||11.5, lh=o.lh||16, fw=o.fw||'m';
  var icon=o.icon, ic=o.ic||14, close=o.close, count=o.count, dot=o.dot;
  var padL=(icon||dot)?10:12, padR=close?8:12, gap=6;
  var color=o.color||C.ink;
  var tmp=T(parent,0,0,String(label),{size:fs,fw:fw,color:color,lh:lh}); var tw=Math.ceil(tmp.width); tmp.remove();
  var countW=0; if(count!==undefined){ var ct=T(parent,0,0,String(count),{size:fs-1,fw:'m',color:o.countColor||C.muted,lh:lh}); countW=Math.ceil(ct.width); ct.remove(); }
  var w=o.w||(padL+(icon?ic+gap:(dot?6+gap:0))+tw+(count!==undefined?6+countW:0)+(close?6+12:0)+padR);
  var f=card(parent,x,y,w,h,{fill:o.fill||(theme==='light'?L.card:D.card),border:o.border||(theme==='light'?L.hair:D.hair),r:o.r===undefined?h/2:o.r,name:'pill/'+label});
  var cx=padL;
  if(dot){ circle(f,cx,Math.round((h-6)/2),6,dot); cx+=6+gap; }
  if(icon){ svgIcon(f,icon,cx,Math.round((h-ic)/2),ic,o.iconColor||o.color||C.ink2); cx+=ic+gap; }
  T(f,cx,Math.round((h-lh)/2),String(label),{size:fs,fw:fw,color:color,lh:lh,name:'label'});
  cx+=tw;
  if(count!==undefined){ T(f,cx+6,Math.round((h-lh)/2),String(count),{size:fs-1,fw:'m',color:o.countColor||C.muted,lh:lh}); cx+=6+countW; }
  if(close){ svgIcon(f,'x',cx+6,Math.round((h-12)/2),12,o.closeColor||C.muted); }
  return f;
}
function btn(parent,x,y,label,o){
  o=o||{}; var theme=o.theme||'dark'; var C=theme==='light'?L:D;
  var size=o.size||36;
  var sp=size===32?{h:32,pad:12,fs:12,lh:16,ic:14,gap:6,r:8}:size===40?{h:40,pad:16,fs:13,lh:20,ic:16,gap:8,r:10}:{h:36,pad:14,fs:13,lh:20,ic:16,gap:8,r:10};
  var h=sp.h, lh=sp.lh, fs=sp.fs, ic=sp.ic, gap=sp.gap;
  var variant=o.v||'primary'; var state=o.state||'default';
  var bg,fg,bd;
  if(theme==='dark'){
    if(variant==='primary'){ bg='#FAFAFA'; fg='#0A0A0A'; bd='#FAFAFA'; if(state==='hover') bg='#E6E6E6'; if(state==='pressed') bg='#CFCFCF'; }
    else if(variant==='secondary'){ bg='#0A0A0A'; fg='#FAFAFA'; bd='#2C2C2C'; if(state==='hover'){bg='#141414';bd='#3A3A3A';} if(state==='pressed'){bg='#1A1A1A';bd='#444444';} }
    else if(variant==='ghost'){ bg=null; fg='#A6A6A6'; bd=null; if(state==='hover'){bg='#141414';fg='#FAFAFA';} if(state==='pressed'){bg='#1A1A1A';fg='#FAFAFA';} }
    else if(variant==='danger'){ bg='#1A1011'; fg='#F87171'; bd='#6E3535'; if(state==='hover'){bg='#271616';bd='#8A4242';} if(state==='pressed'){bg='#321A1A';} }
    else if(variant==='dangerSolid'){ bg='#F87171'; fg='#0A0A0A'; bd='#F87171'; if(state==='hover') bg='#FF8A8A'; if(state==='pressed') bg='#E05F5F'; }
  } else {
    if(variant==='primary'){ bg='#0A0A0A'; fg='#FFFFFF'; bd='#0A0A0A'; if(state==='hover') bg='#262626'; if(state==='pressed') bg='#3A3A3A'; }
    else if(variant==='secondary'){ bg='#FFFFFF'; fg='#0A0A0A'; bd='#D2D2CC'; if(state==='hover'){bg='#F0F0EE';bd='#BDBDB6';} if(state==='pressed'){bg='#E9E9E5';} }
    else if(variant==='ghost'){ bg=null; fg='#525252'; bd=null; if(state==='hover'){bg='#EFEFEC';fg='#0A0A0A';} if(state==='pressed'){bg='#E9E9E5';fg='#0A0A0A';} }
    else if(variant==='danger'){ bg='#FFF5F4'; fg='#B3261E'; bd='#E3B4B0'; if(state==='hover'){bg='#FBE8E6';bd='#D99A95';} if(state==='pressed'){bg='#F6DDDA';} }
    else if(variant==='dangerSolid'){ bg='#B3261E'; fg='#FFFFFF'; bd='#B3261E'; if(state==='hover') bg='#C9342B'; if(state==='pressed') bg='#9C1F18'; }
  }
  if(variant==='disabled'||state==='disabled'){ bg=theme==='light'?'#EFEFEC':'#111111'; fg=theme==='light'?'#9A9A9A':'#5E5E5E'; bd=theme==='light'?'#E2E2DE':'#1F1F1F'; }
  var iconName=o.icon, iconRight=o.iconRight;
  var tmp=T(parent,0,0,label,{size:fs,fw:'sb',color:fg,lh:lh}); var tw=Math.ceil(tmp.width); tmp.remove();
  var icCount=(iconName?1:0)+(iconRight?1:0);
  var w=o.w||(sp.pad*2+tw+icCount*(ic+gap));
  if(state==='focus'){ card(parent,x-4,y-4,w+8,h+8,{fill:null,border:theme==='light'?L.focus:D.focus,r:sp.r+4,bw:2,name:'focus-ring'}); }
  var f=card(parent,x,y,w,h,{fill:bg,border:bd,r:sp.r,name:'btn/'+variant+'/'+label});
  var cx=sp.pad;
  if(iconName){ svgIcon(f,iconName,cx,Math.round((h-ic)/2),ic,fg); cx+=ic+gap; }
  T(f,cx,Math.round((h-lh)/2),label,{size:fs,fw:'sb',color:fg,lh:lh,name:'label'});
  cx+=tw;
  if(iconRight){ svgIcon(f,iconRight,cx+gap,Math.round((h-ic)/2),ic,fg); }
  return f;
}
function iconBtn(parent,x,y,iconName,o){
  o=o||{}; var theme=o.theme||'dark'; var C=theme==='light'?L:D;
  var s=o.size||36, ic=o.ic||16, state=o.state||'default';
  var bg=null, fg=C.ink2, bd=null;
  if(theme==='dark'){ if(state==='hover'){bg='#141414';fg=C.ink;} else if(state==='active'||state==='pressed'){bg='#1A1A1A';fg=C.ink;bd='#2C2C2C';} }
  else { if(state==='hover'){bg='#EFEFEC';fg=C.ink;} else if(state==='active'||state==='pressed'){bg='#E9E9E5';fg=C.ink;bd='#D2D2CC';} }
  if(o.v==='primary'){ bg=theme==='light'?L.ink:D.ink; fg=theme==='light'?'#FFFFFF':'#0A0A0A'; bd=bg; }
  if(o.v==='secondary'){ bg=theme==='light'?L.card:D.card; fg=C.ink; bd=C.strong; }
  if(state==='disabled'){ bg=theme==='light'?'#EFEFEC':'#111111'; fg=theme==='light'?'#9A9A9A':'#5E5E5E'; bd=theme==='light'?'#E2E2DE':'#1F1F1F'; }
  if(state==='focus'){ card(parent,x-4,y-4,s+8,s+8,{fill:null,border:C.focus,r:(s===32?8:s===40?10:10)+4,bw:2}); }
  var f=card(parent,x,y,s,s,{fill:bg,border:bd,r:s===32?8:10,name:'icon-btn/'+iconName});
  svgIcon(f,iconName,Math.round((s-ic)/2),Math.round((s-ic)/2),ic,fg);
  return f;
}
function avatar(parent,x,y,size,initials,o){
  o=o||{}; var c1=o.c1||'#5B7CFA', c2=o.c2||'#A855F7';
  var e=figma.createEllipse(); parent.appendChild(e); e.x=x; e.y=y; e.resize(size,size);
  gradFill(e,c1,c2); e.strokes=[solid('#FFFFFF',0.16)]; e.strokeWeight=1; e.strokeAlign='INSIDE';
  var fs=o.fs||Math.max(11,Math.round(size*0.36)); if(fs<11) fs=11; var lh=Math.round(fs*1.2);
  T(parent,x,Math.round(y+(size-lh)/2)-0.5,initials,{size:fs,fw:'sb',color:'#FFFFFF',lh:lh,w:size,align:'CENTER'});
  if(o.presence){ var d=Math.max(9,Math.round(size*0.3)); circle(parent,x+size-d-1,y+size-d-1,d+2,'#000000'); circle(parent,x+size-d,y+size-d,d,o.presence); }
  return e;
}
function field(parent,x,y,w,label,placeholder,o){
  o=o||{}; var theme=o.theme||'dark'; var C=theme==='light'?L:D;
  var h=o.h||36, r=o.r===undefined?10:o.r;
  if(label) T(parent,x,y,label,{size:12,fw:'m',color:o.labelColor||C.ink2,lh:16});
  var iy=label?y+24:y;
  var state=o.state||'default';
  var bg=theme==='light'?L.card:D.inset||D.inset;
  if(state==='disabled') bg=theme==='light'?'#F0F0EE':'#0C0C0C';
  var bd=state==='focus'?C.focus:state==='error'?C.failed:state==='disabled'?(theme==='light'?'#E2E2DE':'#1F1F1F'):C.strong;
  if(state==='focus'){ card(parent,x-4,iy-4,w+8,h+8,{fill:null,border:C.focus,r:r+4,bw:2,opacity:0.55}); }
  var f=card(parent,x,iy,w,h,{fill:bg,border:bd,r:r,name:'field/'+state});
  var tx=12;
  if(o.icon){ svgIcon(f,o.icon,11,Math.round((h-15)/2),15,state==='disabled'?C.disabled:C.muted); tx=34; }
  var valColor=state==='disabled'?C.disabled:(o.placeholder?C.muted:C.ink);
  T(f,tx,Math.round((h-20)/2),placeholder||'',{size:13,color:valColor,lh:20,w:w-tx-34});
  if(o.chevron) svgIcon(f,'chevron-down',w-26,Math.round((h-14)/2),14,state==='disabled'?C.disabled:C.muted);
  if(o.copy) svgIcon(f,'copy',w-28,Math.round((h-14)/2),14,C.muted);
  if(o.helper) T(parent,x,iy+h+6,o.helper,{size:11,color:state==='error'?C.failed:C.muted,lh:16,w:w});
  return f;
}
function checkbox(parent,x,y,state,o){
  o=o||{}; var theme=o.theme||'dark'; var C=theme==='light'?L:D; var d=16;
  var checked=state==='checked', ind=state==='indeterminate', dis=state==='disabled';
  var bg=checked||ind?C.ink:(theme==='light'?L.card:D.inset);
  var bd=dis?(theme==='light'?'#E2E2DE':'#1F1F1F'):(checked||ind?C.ink:C.strong);
  if(dis){ bg=theme==='light'?'#EFEFEC':'#111111'; }
  if(o.focus) card(parent,x-4,y-4,d+8,d+8,{fill:null,border:C.focus,r:6,bw:2,opacity:0.55});
  var f=card(parent,x,y,d,d,{fill:bg,border:bd,r:4});
  if(checked) svgIcon(f,'check',2,2,12,dis?C.disabled:(theme==='light'?'#FFFFFF':'#0A0A0A'));
  if(ind) rect(f,4,7,8,2,dis?C.disabled:(theme==='light'?'#FFFFFF':'#0A0A0A'),{r:1});
  if(o.label) T(parent,x+24,y-1,o.label,{size:12,color:dis?C.disabled:C.ink,lh:18});
  return f;
}
function toggle(parent,x,y,on,o){
  o=o||{}; var theme=o.theme||'dark'; var C=theme==='light'?L:D; var w=36,h=20;
  var dis=o.disabled;
  var bg=dis?(theme==='light'?'#DCDCD8':'#1F1F1F'):(on?(theme==='light'?L.ink:D.ink):(theme==='light'?'#DADAD5':D.raised));
  if(o.focus) card(parent,x-4,y-4,w+8,h+8,{fill:null,border:C.focus,r:14,bw:2,opacity:0.55});
  var f=card(parent,x,y,w,h,{fill:bg,border:on&&!dis?bg:(theme==='light'?'#D2D2CC':'#2C2C2C'),r:10});
  var kx=on?w-17:3;
  circle(f,kx,3,14,dis?(theme==='light'?'#B5B5B0':'#4A4A4A'):(on?(theme==='light'?'#FFFFFF':'#0A0A0A'):(theme==='light'?'#FFFFFF':'#A6A6A6')));
  return f;
}
function radio(parent,x,y,state,o){
  o=o||{}; var theme=o.theme||'dark'; var C=theme==='light'?L:D; var d=16;
  var checked=state==='checked', dis=state==='disabled';
  if(o.focus) card(parent,x-4,y-4,d+8,d+8,{fill:null,border:C.focus,r:12,bw:2,opacity:0.55});
  var e=figma.createEllipse(); parent.appendChild(e); e.x=x; e.y=y; e.resize(d,d);
  e.fills=[solid(checked?(theme==='light'?L.card:D.card):(theme==='light'?L.card:D.inset))];
  e.strokes=[solid(checked?C.ink:(dis?(theme==='light'?'#E2E2DE':'#1F1F1F'):C.strong))]; e.strokeWeight=1.5; e.strokeAlign='INSIDE';
  if(checked) circle(parent,x+5,y+5,6,dis?C.disabled:C.ink);
  if(o.label) T(parent,x+24,y-1,o.label,{size:12,color:dis?C.disabled:C.ink,lh:18});
  return e;
}
function kbd(parent,x,y,label,o){
  o=o||{}; var w=o.w||Math.max(20,Math.round(label.length*6.4+10));
  var f=card(parent,x,y,w,o.h||20,{fill:o.fill||'#141414',border:o.border||'#2C2C2C',r:o.r===undefined?5:o.r});
  T(f,0,Math.round(((o.h||20)-16)/2),label,{size:11,mono:true,color:o.color||D.ink2,lh:16,w:w,align:'CENTER'});
  return f;
}
function sectionTitle(parent,x,y,label,o){
  o=o||{}; return T(parent,x,y,label,{size:o.size||11,fw:'sb',color:o.color||D.muted,lh:16,ls:o.ls===undefined?0.8:o.ls,upper:o.upper===undefined?true:o.upper});
}
function boardShell(page,name,idx,o){
  o=o||{}; var theme=o.theme||'dark'; var C=theme==='light'?L:D;
  var f=figma.createFrame(); page.appendChild(f); f.x=idx*1500; f.y=0; f.resize(1440,900); f.name=name;
  f.fills=[solid(C.bg)]; f.clipsContent=true;
  if(theme==='dark'){ var wash=rect(f,0,0,1440,160,'#FFFFFF',{opacity:0.018}); wash.name='header-wash'; }
  T(f,72,44,o.eyebrow||'CADELORA DESIGN SYSTEM · V3.1',{size:11,fw:'sb',color:C.muted,lh:16,ls:0.8});
  T(f,72,66,o.title,{size:28,fw:'sb',color:C.ink,lh:34,ls:-0.5});
  if(o.subtitle) T(f,72,106,o.subtitle,{size:13,color:C.ink2,lh:20,w:o.subW||980});
  var mt=T(f,0,46,o.meta||'',{size:11,color:C.muted,lh:16,mono:true}); mt.x=1368-Math.round(mt.width);
  var pg=T(f,0,68,(o.pageLabel||'')+' · '+(idx+1)+' / '+(o.total||7),{size:11,color:C.muted,lh:16}); pg.x=1368-Math.round(pg.width);
  hline(f,72,144,1296,theme==='light'?'#DDDDD8':'#1F1F1F');
  hline(f,72,852,1296,theme==='light'?'#DDDDD8':'#1F1F1F');
  T(f,72,864,'Cadelora Design System · v3.1 · December 2026',{size:11,color:C.muted,lh:16});
  var ft=T(f,0,864,'Obsidian + Paper · Inter + JetBrains Mono',{size:11,color:C.muted,lh:16}); ft.x=1368-Math.round(ft.width);
  return f;
}
