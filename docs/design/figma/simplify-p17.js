
var C={bg:'#000000',card:'#0A0A0A',sunken:'#050505',inset:'#111111',ink:'#FAFAFA',ink2:'#A6A6A6',muted:'#8A8A8A',hair:'#1A1A1A',strong:'#2C2C2C',success:'#4CC38A',failed:'#F87171',retry:'#E8B84A',running:'#8FB4E8',focus:'#8AB4F8'};
var FONT={r:{family:'Inter',style:'Regular'},m:{family:'Inter',style:'Medium'},sb:{family:'Inter',style:'Semi Bold'},b:{family:'Inter',style:'Bold'},jr:{family:'JetBrains Mono',style:'Regular'},jm:{family:'JetBrains Mono',style:'Medium'}};
async function loadFonts(){var all=[FONT.r,FONT.m,FONT.sb,FONT.b,FONT.jr,FONT.jm];for(var i=0;i<all.length;i++){try{await figma.loadFontAsync(all[i]);}catch(e){}}}
function hex(h){h=h.replace('#','');if(h.length===3){h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];}return {r:parseInt(h.substring(0,2),16)/255,g:parseInt(h.substring(2,4),16)/255,b:parseInt(h.substring(4,6),16)/255};}
function mix(a,b,t){var ca=hex(a),cb=hex(b);return '#'+[ca.r*t+cb.r*(1-t),ca.g*t+cb.g*(1-t),ca.b*t+cb.b*(1-t)].map(function(v){var s=Math.round(Math.max(0,Math.min(1,v))*255).toString(16);return s.length<2?'0'+s:s;}).join('');}
var ICONS={
'plus':'<path d="M12 5v14M5 12h14"/>',
'clock':'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
'chevron-right':'<path d="M9 18l6-6-6-6"/>',
'chevron-down':'<path d="M6 9l6 6 6-6"/>',
'copy':'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
'check':'<path d="M20 6L9 17l-5-5"/>',
'message':'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
'lock':'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
'alert-triangle':'<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>'
};
function svgIcon(parent,name,x,y,size,color){var p=ICONS[name]||ICONS[name]||ICONS.clock;var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p.replace(/currentColor/g,color)+'</svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='icon/'+name;n.fills=[];n.clipsContent=false;return n;}
var LOGO_PATHS={"claude":"m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z","openai":"M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z","cursor":"M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23","googlegemini":"M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"};
var LOGO_COLOR={claude:'#D97757',googlegemini:'#9B8CFF',openai:'#FAFAFA',cursor:'#FAFAFA'};
function logoNode(parent,name,x,y,size,color){var c=color||LOGO_COLOR[name]||'#FAFAFA';var p=LOGO_PATHS[name];var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24"><path fill="'+c+'" d="'+p+'"/></svg>';var n=figma.createNodeFromSvg(s);parent.appendChild(n);n.x=x;n.y=y;n.name='logo/'+name;n.fills=[];n.clipsContent=false;return n;}
function T(parent,x,y,str,o){o=o||{};var t=figma.createText();parent.appendChild(t);var f=o.mono?(o.fw==='m'?FONT.jm:FONT.jr):(FONT[o.fw||'r']);t.fontName=f;t.fontSize=o.size||12;t.characters=str;t.fills=[{type:'SOLID',color:hex(o.color||C.ink)}];if(o.ls!==undefined)t.letterSpacing={value:o.ls,unit:'PIXELS'};if(o.lh)t.lineHeight={value:o.lh,unit:'PIXELS'};if(o.w){t.resize(o.w,4);t.textAutoResize='HEIGHT';t.x=x;t.y=y;if(o.align)t.textAlignHorizontal=o.align;}else{t.textAutoResize='WIDTH_AND_HEIGHT';t.x=x;t.y=y;}if(o.name)t.name=o.name;return t;}
function card(parent,x,y,w,h,o){o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=o.fill===null?[]:[{type:'SOLID',color:hex(o.fill||C.card)}];f.cornerRadius=o.r===undefined?10:o.r;if(o.border!==false){f.strokes=[{type:'SOLID',color:hex(o.border||C.hair)}];f.strokeWeight=o.bw||1;f.strokeAlign='INSIDE';}else f.strokes=[];f.clipsContent=o.clip===undefined?false:o.clip;return f;}
function rect(parent,x,y,w,h,fill,o){o=o||{};var f=figma.createFrame();parent.appendChild(f);f.x=x;f.y=y;f.resize(w,h);f.fills=fill?[{type:'SOLID',color:hex(fill)}]:[];if(o.border){f.strokes=[{type:'SOLID',color:hex(o.border)}];f.strokeWeight=1;f.strokeAlign='INSIDE';}else f.strokes=[];if(o.r!==undefined)f.cornerRadius=o.r;f.clipsContent=false;return f;}
function hline(parent,x,y,w,color){return rect(parent,x,y,w,1,color||C.hair);}
function vline(parent,x,y,h,color){return rect(parent,x,y,1,h,color||C.hair);}
function circle(parent,x,y,d,fill,stroke,bw){var e=figma.createEllipse();parent.appendChild(e);e.x=x;e.y=y;e.resize(d,d);e.fills=fill?[{type:'SOLID',color:hex(fill)}]:[];if(stroke){e.strokes=[{type:'SOLID',color:hex(stroke)}];e.strokeWeight=bw||1;e.strokeAlign='INSIDE';}else e.strokes=[];return e;}
function logoTile(parent,name,x,y,size,o){o=o||{};var f=card(parent,x,y,size,size,{fill:o.fill||'#141414',border:o.border||'#242424',r:o.r===undefined?Math.round(size*0.25):o.r});var ls=o.logoSize||Math.round(size*0.58);logoNode(f,name,Math.round((size-ls)/2),Math.round((size-ls)/2),ls,o.color||LOGO_COLOR[name]||'#FAFAFA');f.name='logo-tile/'+name;return f;}
function toggle(parent,x,y,on){var w=36,h=20;var f=card(parent,x,y,w,h,{fill:on?C.ink:C.sunken,border:on?C.ink:C.strong,r:10});var k=figma.createEllipse();f.appendChild(k);k.x=on?w-17:3;k.y=3;k.resize(14,14);k.fills=[{type:'SOLID',color:hex(on?'#0A0A0A':'#7A7A7A')}];k.strokes=[];f.name='toggle/'+(on?'on':'off');return f;}
function chip(parent,x,y,label,o){o=o||{};var h=o.h||20;var size=o.size||10.5;var lh=o.lh||13;var padX=o.padX||8;var color=o.color||C.muted;var f=card(parent,x,y,10,h,{fill:o.fill||'#141414',border:o.border||C.strong,r:h/2});var ic=o.icon?svgIcon(f,o.icon,0,0,12,color):null;var t=T(f,0,0,label,{size:size,fw:'sb',color:color,lh:lh});var contentW=(ic?17:0)+t.width;var w=Math.ceil(contentW+padX*2);f.resize(w,h);var sx=Math.round((w-contentW)/2);if(ic){ic.x=sx;ic.y=Math.round((h-12)/2);}t.x=sx+(ic?17:0);t.y=Math.round((h-lh)/2);f.name='chip/'+label;return f;}
function btn(parent,x,y,label,o){o=o||{};var v=o.v||'secondary';var h=o.h||32;var size=o.size||12;var lh=o.lh||16;var padX=o.padX||14;var bg=v==='primary'?C.ink:C.card;var bd=v==='primary'?C.ink:C.strong;var fg=v==='primary'?'#0A0A0A':C.ink;var f=card(parent,x,y,10,h,{fill:bg,border:bd,r:7});var ic=o.icon?svgIcon(f,o.icon,0,0,16,fg):null;var t=T(f,0,0,label,{size:size,fw:'sb',color:fg,lh:lh});var contentW=(ic?22:0)+t.width;var w=o.w?Math.max(o.w,Math.ceil(contentW+12)):Math.ceil(contentW+padX*2);f.resize(w,h);var sx=Math.round((w-contentW)/2);if(ic){ic.x=sx;ic.y=Math.round((h-16)/2);}t.x=sx+(ic?22:0);t.y=Math.round((h-lh)/2);f.name='btn/'+label;return f;}
function select(parent,x,y,w,h,value,o){o=o||{};var f=card(parent,x,y,w,h,{fill:C.sunken,border:C.strong,r:7});T(f,12,Math.round((h-16)/2),value,{size:12,fw:'r',color:C.ink,lh:16});svgIcon(f,'chevron-down',w-12-14,Math.round((h-14)/2),14,C.muted);f.name='select/'+value;return f;}
function radio(parent,x,y,on){var e=figma.createEllipse();parent.appendChild(e);e.x=x;e.y=y;e.resize(16,16);e.fills=[{type:'SOLID',color:hex(C.sunken)}];e.strokes=[{type:'SOLID',color:hex(on?C.ink:C.strong)}];e.strokeWeight=1;e.strokeAlign='INSIDE';if(on){circle(parent,x+4,y+4,8,C.ink);}return e;}
function tabs(parent,items,active,y){var x=236;var gap=28;for(var i=0;i<items.length;i++){var on=items[i]===active;var t=T(parent,x,y,items[i],{size:12,fw:on?'sb':'m',color:on?C.ink:C.muted,lh:16});if(on)rect(parent,x,y+24,Math.round(t.width),2,C.ink,{r:1});x+=Math.round(t.width)+gap;}hline(parent,236,y+25,1176,C.hair);}
function layoutActions(parent,actions,rightEdge,y){var nodes=actions.map(function(a){return btn(parent,0,y,a.label,a);});var x=rightEdge;for(var i=nodes.length-1;i>=0;i--){x-=nodes[i].width;nodes[i].x=x;x-=8;}return nodes;}
function absOf(n){var x=0,y=0,p=n;while(p&&p.type!=='PAGE'&&p.type!=='DOCUMENT'){x+=p.x;y+=p.y;p=p.parent;}return {x:x,y:y};}
function findTextAt(root,str,ax,ay){var rootAbs=absOf(root);var found=null;(function w(n){if(found)return;if(n.type==='TEXT'&&n.characters===str){var a=absOf(n);if(Math.abs((a.x-rootAbs.x)-ax)<=3&&Math.abs((a.y-rootAbs.y)-ay)<=3){found=n;return;}}if(n.children)for(var i=0;i<n.children.length;i++)w(n.children[i]);})(root);if(!found)throw new Error('not found: '+str+' @'+ax+','+ay);return found;}
function setText(root,str,ax,ay,newStr){var t=findTextAt(root,str,ax,ay);t.characters=newStr;return t;}
function delText(root,str,ax,ay){var t=findTextAt(root,str,ax,ay);t.remove();return true;}


/* ---------- rebuild CD-161 · Settings — AI access ---------- */
function build161(fr){
  T(fr,236,74,'AI access',{size:24,fw:'sb',lh:30,color:C.ink});
  T(fr,236,106,'Apps and agents connected to Acme Production.',{size:13,lh:20,color:C.muted});
  layoutActions(fr,[{label:'View audit log',v:'secondary'},{label:'Add connection',v:'primary',icon:'plus'}],1412,76);
  tabs(fr,['AI access','AI assistant'],'AI access',139);

  // pending approval notice
  var nb=card(fr,236,184,1176,40,{fill:mix(C.card,C.retry,0.08),border:mix(C.card,C.retry,0.24),r:8});
  svgIcon(nb,'clock',14,13,14,C.retry);
  T(nb,38,12,'Claude is waiting to replay run_66e2…1b4d. Expires in 4 min.',{size:12,lh:16,color:C.ink2});
  var rv=T(nb,0,12,'Review',{size:12,fw:'sb',lh:16,color:C.ink});
  rv.x=1176-16-Math.round(rv.width);

  // connected apps card
  var c1=card(fr,236,240,1176,368,{fill:C.card,border:C.hair,r:10});
  T(c1,20,18,'Connected apps',{size:14,fw:'sb',lh:18,color:C.ink});
  var cnt=T(c1,0,20,'5 connected',{size:11.5,lh:15,color:C.muted});
  cnt.x=1176-20-Math.round(cnt.width);
  T(c1,20,64,'APP',{size:10.5,fw:'sb',lh:14,color:C.muted,ls:0.85});
  T(c1,470,64,'ACCESS',{size:10.5,fw:'sb',lh:14,color:C.muted,ls:0.85});
  T(c1,860,64,'LAST USED',{size:10.5,fw:'sb',lh:14,color:C.muted,ls:0.85});
  hline(c1,0,88,1176,C.hair);

  var apps=[
    {name:'Claude',sub:'Claude Desktop · Ada',access:'View and replay runs · approval',used:'2 min ago',logo:'claude'},
    {name:'ChatGPT',sub:'ChatGPT · Ada',access:'View runs and usage',used:'1h ago',logo:'openai'},
    {name:'Codex',sub:'Codex CLI · Musa',access:'View and start runs',used:'18m ago',logo:'openai'},
    {name:'Cursor',sub:'Cursor · Musa',access:'View and replay runs · approval',used:'Yesterday',logo:'cursor'},
    {name:'Gemini',sub:'Gemini · Ada',access:'View runs and usage',used:'3 days ago',logo:'googlegemini'}
  ];
  for(var i=0;i<apps.length;i++){
    var a=apps[i];var ry=88+i*56;
    logoTile(c1,a.logo,20,ry+14,28,{r:7,logoSize:16});
    T(c1,60,ry+11,a.name,{size:13,fw:'sb',lh:17,color:C.ink});
    T(c1,60,ry+30,a.sub,{size:11.5,lh:14,color:C.muted});
    T(c1,470,ry+20,a.access,{size:12,lh:16,color:C.ink2});
    T(c1,860,ry+20,a.used,{size:12,lh:16,color:C.ink2});
    var rk=T(c1,0,ry+20,'Revoke',{size:12,fw:'m',lh:16,color:C.ink2});
    rk.x=1176-20-Math.round(rk.width);
    if(i<apps.length-1)hline(c1,0,ry+56,1176,C.hair);
  }

  // default access card
  var c2=card(fr,236,628,740,186,{fill:C.card,border:C.hair,r:10});
  T(c2,20,18,'Default access for new apps',{size:14,fw:'sb',lh:18,color:C.ink});
  T(c2,20,40,'Applies when you add a connection.',{size:11.5,lh:15,color:C.muted});
  var opts=[
    {label:'Read only',desc:'Can view runs and usage',on:false},
    {label:'Ask before changes',desc:'Replays need approval',on:true},
    {label:'Trusted',desc:'Approved actions run without asking',on:false}
  ];
  for(var j=0;j<opts.length;j++){
    var o=opts[j];var oy=68+j*34;
    radio(c2,20,oy+9,o.on);
    T(c2,48,oy+8,o.label,{size:12.5,fw:'m',lh:17,color:C.ink});
    T(c2,220,oy+9,o.desc,{size:11.5,lh:15,color:C.muted});
  }

  // advanced card
  var c3=card(fr,996,628,416,186,{fill:C.card,border:C.hair,r:10});
  svgIcon(c3,'chevron-down',20,21,14,C.ink2);
  T(c3,40,18,'Advanced',{size:14,fw:'sb',lh:18,color:C.ink});
  T(c3,20,52,'Connection endpoint',{size:11.5,lh:15,color:C.muted});
  var fld=card(c3,20,74,376,36,{fill:C.inset,border:C.strong,r:7});
  T(fld,12,10,'https://mcp.cadelora.dev/mcp',{size:11.5,mono:true,lh:15,color:C.ink2});
  svgIcon(fld,'copy',350,11,14,C.muted);
  T(c3,20,122,'Paste this URL into your AI app.',{size:11.5,lh:15,color:C.muted});
}

/* ---------- rebuild CD-167 · Settings — AI assistant ---------- */
function build167(fr){
  T(fr,236,74,'AI assistant',{size:24,fw:'sb',lh:30,color:C.ink});
  T(fr,236,106,'What Ask Cadelora can read and do in Acme Production.',{size:13,lh:20,color:C.muted});
  layoutActions(fr,[{label:'View audit log',v:'secondary'}],1412,76);
  tabs(fr,['AI access','AI assistant'],'AI assistant',139);

  // enable card
  var c1=card(fr,236,184,1176,88,{fill:C.card,border:C.hair,r:10});
  var tile=card(c1,20,26,36,36,{fill:'#141414',border:'#242424',r:9});
  svgIcon(tile,'message',9,9,18,C.ink);
  var tt=T(c1,70,24,'Ask Cadelora',{size:14,fw:'sb',lh:18,color:C.ink});
  chip(c1,70+Math.round(tt.width)+8,23,'Beta',{h:20,size:10.5,lh:13,color:C.muted,fill:'#141414',border:C.strong});
  T(c1,70,46,'Answers questions about runs, queues, logs, and usage.',{size:12,lh:16,color:C.ink2});
  toggle(c1,1120,34,true);
  var onT=T(c1,0,36,'On',{size:12,fw:'m',lh:16,color:C.ink2});
  onT.x=1120-8-Math.round(onT.width);

  // access card
  var c2=card(fr,236,288,1176,216,{fill:C.card,border:C.hair,r:10});
  T(c2,20,18,'What it can read',{size:14,fw:'sb',lh:18,color:C.ink});
  var reads=['Runs and logs','Queues and usage','Help docs'];
  for(var i=0;i<reads.length;i++){
    var ry=58+i*44;
    T(c2,20,ry+12,reads[i],{size:12.5,fw:'m',lh:17,color:C.ink});
    toggle(c2,504,ry+12,true);
    if(i<reads.length-1)hline(c2,20,ry+44,520,C.hair);
  }
  vline(c2,580,20,176,C.hair);
  T(c2,608,18,"What it can't do",{size:14,fw:'sb',lh:18,color:C.ink});
  T(c2,608,40,'Always on. These cannot be changed.',{size:11.5,lh:15,color:C.muted});
  var cant=['Change billing or plans','Delete runs, schedules, or files','Read file contents or secrets','Invite people or change roles'];
  for(var k=0;k<cant.length;k++){
    var cy=68+k*28;
    circle(c2,612,cy+7,4,'#5E5E5E');
    T(c2,628,cy,cant[k],{size:12.5,lh:17,color:C.ink2});
  }

  // actions and data card
  var c3=card(fr,236,520,1176,228,{fill:C.card,border:C.hair,r:10});
  T(c3,20,18,'Action permissions',{size:14,fw:'sb',lh:18,color:C.ink});
  T(c3,20,40,'What Ask Cadelora can do without asking.',{size:11.5,lh:15,color:C.muted});
  var acts=[['Preview a replay','Allowed'],['Start a replay or test run','Needs approval'],['Start or pause runs','Needs approval']];
  for(var m=0;m<acts.length;m++){
    var ay=70+m*44;
    T(c3,20,ay+13,acts[m][0],{size:12.5,fw:'m',lh:17,color:C.ink});
    select(c3,500,ay+7,170,30,acts[m][1]);
    if(m<acts.length-1)hline(c3,20,ay+44,660,C.hair);
  }
  vline(c3,712,20,188,C.hair);
  T(c3,740,18,'Data and model',{size:14,fw:'sb',lh:18,color:C.ink});
  T(c3,740,40,'Your data is not used to train models.',{size:11.5,lh:15,color:C.muted});
  var dy=70;
  T(c3,740,dy+13,'Keep conversations',{size:12.5,fw:'m',lh:17,color:C.ink});
  select(c3,1030,dy+7,126,30,'30 days');
  dy=114;
  T(c3,740,dy+13,'Quote log lines in answers',{size:12.5,fw:'m',lh:17,color:C.ink});
  toggle(c3,1120,dy+12,true);
  dy=158;
  T(c3,740,dy+13,'Model',{size:12.5,fw:'m',lh:17,color:C.ink});
  var mv=T(c3,0,dy+13,'OpenAI · US',{size:12,fw:'m',lh:17,color:C.ink2});
  mv.x=1156-Math.round(mv.width);

  // audit footer
  T(fr,236,772,'Questions, answers, and actions are recorded in the audit log.',{size:11.5,lh:15,color:C.muted});
  var le=T(fr,0,772,'Last entry 2 min ago',{size:11.5,lh:15,color:C.muted});
  le.x=1412-Math.round(le.width);
}

/* ---------- trim CD-165 / CD-166 ---------- */
function trim165(fr){
  delText(fr,'Answers use this run, its attempts, logs, and queue.',824,48);
  setText(fr,'Attempt 5 timed out after 38 seconds. Earlier attempts failed for the same reason, so the run stopped after 5 attempts. No report was sent to the customer.',824,224,'Attempt 5 timed out after 38s. Earlier attempts failed the same way, and no report was sent.');
  setText(fr,'Worker w-05 picked it up on attempt 1.',1028,314,'Worker w-05 · attempt 1');
  setText(fr,'The renderer call began as usual.',1028,348,'Renderer call started');
  setText(fr,'No response after 38 seconds.',1028,382,'No response in 38s');
  setText(fr,'All 5 attempts were used. No report was sent.',1028,416,'5 of 5 attempts used');
  setText(fr,'The report renderer is slow right now. 3 of the last 20 report runs timed out.',866,638,'The report renderer timed out in 3 of the last 20 report runs.');
  delText(fr,'Answers can be wrong. Check the evidence before you act.',824,750);
  setText(fr,"Answers use this run's logs and queue. Nothing is sent without your approval.",824,856,'Answers can be wrong. Actions need your approval.');
}
function trim166(fr){
  setText(fr,"Ask about runs, queues, logs, and usage in Acme Production. Answers include the evidence they're based on.",236,106,'Ask about runs, queues, logs, and usage in Acme Production.');
  delText(fr,'Answers use workspace data.',252,844);
  delText(fr,'Answers use runs, logs, queues, usage, and docs',504,151);
  setText(fr,'Attempt 5 timed out after 38 seconds. Earlier attempts failed the same way, so the run stopped after 5 attempts. No report was sent to the customer.',528,336,'Attempt 5 timed out after 38s. Earlier attempts failed the same way, and no report was sent.');
  setText(fr,'All five failed with the same renderer timeout.',568,549,'All five failed the same way.');
  setText(fr,'The report renderer is slow right now. 3 of the last 20 report runs timed out.',570,658,'The report renderer timed out in 3 of the last 20 report runs.');
  delText(fr,'Answers use workspace data. Check the evidence before you act.',528,774);
  setText(fr,"Ask Cadelora can read runs, logs, queues, usage, and docs. It can't change billing or delete data.",236,879,"Reads runs, logs, queues, usage, and docs. Can't change billing or delete data.");
}

var pg=figma.root.children.find(function(p){return p.name.indexOf('17 -')===0;});
await pg.loadAsync(); await figma.setCurrentPageAsync(pg); await loadFonts();
var log=[];
var f161=pg.children.find(function(c){return c.name.indexOf('CD-161')===0;});
var keep161=f161.children.filter(function(c){return c.name&&c.name.indexOf('App Chrome')===0;});
f161.children.slice().forEach(function(c){if(keep161.indexOf(c)<0)c.remove();});
build161(f161); log.push('CD-161 rebuilt, chrome kept '+keep161.length);
var f167=pg.children.find(function(c){return c.name.indexOf('CD-167')===0;});
var keep167=f167.children.filter(function(c){return c.name&&c.name.indexOf('App Chrome')===0;});
f167.children.slice().forEach(function(c){if(keep167.indexOf(c)<0)c.remove();});
build167(f167); log.push('CD-167 rebuilt, chrome kept '+keep167.length);
var f165=pg.children.find(function(c){return c.name.indexOf('CD-165')===0;});
trim165(f165); log.push('CD-165 trimmed');
var f166=pg.children.find(function(c){return c.name.indexOf('CD-166')===0;});
trim166(f166); log.push('CD-166 trimmed');
return log.join(' | ');
