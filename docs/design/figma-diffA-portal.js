// Customer portal (Paper light) helpers for CD-119..CD-122
function pchip(parent,x,y,label,color,iconName,o){o=o||{};o.bg=P.card;return chip(parent,x,y,label,color,iconName,o);}
function pbtn(parent,x,y,label,o){o=o||{};var h=o.h||32;var size=o.size||12;var pad=o.pad||14;var hasIcon=!!o.icon;var variant=o.v||'secondary';var bg=variant==='primary'?P.ink:variant==='ghost'?null:P.card;var bd=variant==='primary'?P.ink:variant==='ghost'?null:P.strong;var fg=variant==='primary'?'#FFFFFF':o.fg||P.ink;var f=card(parent,x,y,o.w||40,h,{fill:bg,border:bd,r:o.r===undefined?7:o.r});if(hasIcon)svgIcon(f,o.icon,pad-3,Math.round((h-14)/2),14,fg);var t=T(f,hasIcon?pad+15:pad,Math.round((h-size*1.36)/2)-0.5,label,{size:size,fw:'m',color:fg});if(!o.w)f.resize(Math.round(pad*2+t.width+(hasIcon?18:0)),h);return f;}
function pInput(parent,x,y,w,val,o){o=o||{};o.fill=o.fill||'#FFFFFF';o.border=o.border||P.strong;o.color=o.color||P.ink;if(o.focusColor===undefined)o.focusColor=P.focus;return input(parent,x,y,w,val,o);}
function portalShell(root,active){
  card(root,0,0,1440,64,{fill:P.card,border:false,r:0});
  hline(root,0,63,1440,P.hair);
  brandMark(root,32,22,20,P.ink);
  T(root,58,21,'cadelora',{size:15,fw:'b',color:P.ink,ls:-0.4});
  vline(root,150,20,24,P.hair);
  circle(root,166,21,22,P.sunken,P.hair,1);
  T(root,166,26,'A',{size:10,fw:'b',color:P.ink,w:22,align:'CENTER'});
  T(root,198,13,'Acme',{size:12,fw:'sb',color:P.ink});
  T(root,198,29,'Customer portal',{size:9.5,color:P.muted});
  var nav=['Home','Runs','Artifacts','Support'];
  var x=500;
  for(var i=0;i<nav.length;i++){
    var on=nav[i]===active;
    var t=T(root,x,24,nav[i],{size:12,fw:on?'m':'r',color:on?P.ink:P.ink2});
    if(on)rect(root,x,60,Math.round(t.width),2,P.ink);
    x+=t.width+30;
  }
  svgIcon(root,'message',1210,24,15,P.ink2);
  T(root,1231,23,'Contact support',{size:11.5,fw:'m',color:P.ink2});
  avatar(root,1380,18,'AC',28,{bg:P.ink,fg:'#FFFFFF',size:10});
}
function pMetric(parent,x,y,w,h,label,value,sub,iconName,iconColor){
  var f=card(parent,x,y,w,h,{fill:P.card,border:P.hair,r:10});
  T(f,16,14,label,{size:10.5,fw:'m',color:P.muted});
  T(f,16,32,value,{size:23,fw:'b',color:P.ink,ls:-0.4});
  if(sub)T(f,16,66,sub,{size:10.5,color:P.muted});
  if(iconName){circle(f,w-16-32,14,32,P.sunken,P.hair,1);svgIcon(f,iconName,w-16-32+8,22,16,iconColor||P.ink2);}
  return f;
}
