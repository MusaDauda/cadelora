var pages=figma.root.children.filter(function(p){return /^(16|17|18|19) -/.test(p.name);});
for(var i=0;i<pages.length;i++){await pages[i].loadAsync();}
await loadFonts();
function fr(id){for(var i=0;i<pages.length;i++){var f=pages[i].children.find(function(c){return c.name.indexOf(id)===0;});if(f)return f;}}
function styleBtnParent(p,bg,bd,fg){p.fills=bg?[{type:'SOLID',color:hex(bg)}]:[];p.strokes=bd?[{type:'SOLID',color:hex(bd)}]:[];p.strokeWeight=1;p.strokeAlign='INSIDE';p.children.forEach(function(c){if(c.type==='TEXT'){c.fills=[{type:'SOLID',color:hex(fg)}];}else if(c.type==='FRAME'&&/icon/i.test(c.name)){var nm=c.name.replace('icon/','');var ix=c.x,iy=c.y,isz=c.width;c.remove();svgIcon(p,nm,ix,iy,isz,fg);}});}
function makeIconBtn(btn,iconName){var oldH=btn.height,oldRight=btn.x+btn.width,cy=btn.y+oldH/2;btn.children.slice().forEach(function(c){c.remove();});btn.resize(32,32);btn.x=oldRight-32;btn.y=Math.round(cy-16);btn.cornerRadius=8;svgIcon(btn,iconName,8,8,16,'#FAFAFA');}

/* 1. clean old underlines + dedupe */
pages.forEach(function(pg){pg.children.forEach(function(f){
  var under=f.children.filter(function(c){return c.type==='RECTANGLE'&&c.name==='tab-underline';});
  if(under.length>1)under.slice(1).forEach(function(c){c.remove();});
  var divs=f.children.filter(function(c){return c.name==='tabs-divider';});
  if(divs.length>1)divs.slice(1).forEach(function(c){c.remove();});
  f.children.slice().forEach(function(c){
    if((c.type==='FRAME'||c.type==='RECTANGLE')&&c.height<=3&&c.width<400&&c.y>=145&&c.y<=180&&c.name!=='tab-underline'&&c.name!=='tabs-divider')c.remove();
  });
  fixTabCounts(f);
});});

/* CD-148 columns + buttons */
(function(){var f=fr('CD-148'); var tb=f.children.find(function(c){return c.width>=1100&&c.height>300;});
 cadelora.children.forEach(function(c){
  if(c.type==='TEXT'){if(Math.round(c.x)===404)c.x=420;else if(Math.round(c.x)===540)c.x=560;else if(Math.round(c.x)===676)c.x=700;}
 });
 var btns=cadelora.children.filter(function(c){return c.type==='FRAME'&&c.name.indexOf('v3btn')===0;}).sort(function(a,b){return a.x-b.x;});
 for(var i=0;i+1<btns.length;i+=2){var b2=btns[i+1],b1=btns[i];b2.x=1156-b2.width;b1.x=b2.x-8-b1.width;}
})();

/* CD-151 / CD-152 */
['CD-151','CD-152'].forEach(function(id){var f=fr(id);
 var title=f.children.find(function(c){return c.type==='TEXT'&&c.fontSize===24;});
 var sub=findText(f,'6 workers · 48 slots in use · updated 2d ago',true);
 if(title&&sub)sub.y=title.y+28;
 findAllText(f,'Why this order?',true).forEach(function(t){if(t.fontSize>=14&&(!t.parent||t.parent.name.indexOf('v3btn')!==0))t.characters='How turns are chosen';});
 var chart=null; findAllText(f,'Share of runs over the last hour',true).forEach(function(t){chart=topAncestor(t,f);});
 if(chart){var map={'232,184,74':'138,180,248','168,160,184':'94,127,168','143,180,232':'138,180,248'};
  (function walk(n){var fill=n.fills&&n.fills[0];if(fill&&fill.type==='SOLID'&&fill.color){var k=[fill.color.r,fill.color.g,fill.color.b].map(function(v){return Math.round(v*255);}).join(',');if(map[k])n.fills=[{type:'SOLID',color:hex('#'+map[k].split(',').map(function(x){return ('0'+parseInt(x).toString(16)).slice(-2);}).join(''))}];}
   if(n.children)n.children.forEach(walk);})(chart);
 }
});

/* CD-153 remove bottom next scheduled card */
(function(){var f=fr('CD-153');
 findAllText(f,'Next scheduled run',true).forEach(function(t){var top=topAncestor(t,f);if(top&&top!==t&&top.y>600)top.remove();});
})();

/* CD-154 restore contact support primary + download icon buttons */
(function(){var f=fr('CD-154');
 var share=findText(f,'Share this run',true);
 if(share&&share.parent&&share.parent.type==='FRAME'){var sb=share.parent;var c=sb.parent;var y=sb.y;var nb=card(c,16,y,152,32,{fill:'#FAFAFA',border:'#FAFAFA',r:8});nb.name='v3btn/Contact support';svgIcon(nb,'mail',13,8,16,'#0A0A0A');T(nb,35,8,'Contact support',{size:12,fw:'sb',color:'#0A0A0A',lh:16});styleBtnParent(sb,'#0A0A0A','#2C2C2C','#FAFAFA');sb.x=176;}
 findAllText(f,'Files',true).forEach(function(t){var top=topAncestor(t,f);if(top&&top.x>800&&t.fontSize>=14){top.children.slice().forEach(function(c){if(c.type==='FRAME'&&c.name.indexOf('v3btn/Download')===0)makeIconBtn(c,'download');});}});
})();

/* CD-155 enabled + preview labels */
(function(){var f=fr('CD-155');
 findAllText(f,'Enabled',true).forEach(function(t){t.textAutoResize='WIDTH_AND_HEIGHT';});
 var pv=null; findAllText(f,'Preview as customer',true).forEach(function(t){if(t.parent&&t.parent.type==='FRAME'&&t.parent.width>300&&t.parent.width<460)pv=t.parent;});
 if(pv){['Overview','Running','Waiting','Needs attention','Beta Labs','Your work at a glance'].forEach(function(lab){findAllText(pv,lab,true).forEach(function(t){t.textAutoResize='WIDTH_AND_HEIGHT';});});}
})();

/* CD-156 remove bottom export link */
(function(){var f=fr('CD-156');
 findAllText(f,'Export usage (CSV)',true).forEach(function(t){if(t.y>650)t.remove();});
 f.children.slice().forEach(function(c){if(c.y>700&&c.x>1300&&(c.type==='FRAME'||c.type==='INSTANCE'))c.remove();});
})();

/* CD-158 rail fixes */
(function(){var f=fr('CD-158');
 findAllText(f,'New York',true).forEach(function(t){var top=topAncestor(t,f);if(top&&top.x>900)t.characters='UTC';});
 findAllText(f,'The schedule keeps its normal next run.',true).forEach(function(t){var top=topAncestor(t,f);if(top&&top.x>900)top.remove();});
})();

/* CD-166 preview replay style */
(function(){var f=fr('CD-166');
 findAllText(f,'Preview replay',true).forEach(function(t){if(t.parent&&t.parent.type==='FRAME'&&t.parent.height<=40)styleBtnParent(t.parent,'#0A0A0A','#2C2C2C','#FAFAFA');});
})();

/* CD-167 beta chip + audit link */
(function(){var f=fr('CD-167');
 var title=findText(f,'Ask Cadelora is on',true); var beta=findText(f,'Beta',true);
 if(title&&beta&&beta.parent&&title.parent&&beta.parent.parent===title.parent){beta.parent.x=title.x+title.width+10;beta.parent.fills=[{type:'SOLID',color:hex('#141414')}];beta.parent.strokes=[{type:'SOLID',color:hex('#2C2C2C')}];beta.parent.cornerRadius=6;}
 findAllText(f,'View audit log',true).forEach(function(t){var top=topAncestor(t,f);if(top&&top.y>600)t.remove();});
 f.children.slice().forEach(function(c){if(c.y>720&&c.x>1250&&(c.type==='FRAME'||c.type==='INSTANCE'))c.remove();});
})();

/* CD-168 resume + view cost */
(function(){var f=fr('CD-168');
 findAllText(f,'Resume',true).forEach(function(t){if(t.parent&&t.parent.type==='FRAME'&&t.parent.height<=34)styleBtnParent(t.parent,'#0A0A0A','#2C2C2C','#FAFAFA');});
 findAllText(f,'View cost',true).forEach(function(t){if(t.parent&&t.parent.type==='FRAME'&&t.parent.height<=34&&t.parent.parent&&t.parent.parent.width>=1100){var p=t.parent;var par=p.parent;var x=p.x,y=p.y;p.remove();var b=card(par,x,y,28,28,{fill:null,border:false,r:6});b.name='iconbtn/more';svgIcon(b,'more',6,6,16,'#8A8A8A');}});
})();

/* CD-170 stray logo */
(function(){var f=fr('CD-170'); f.children.slice().forEach(function(c){if(c.name==='logo/openai'&&c.y<200)c.remove();});})();

/* CD-173 runtime logos */
(function(){var f=fr('CD-173');
 [['Node 22','nodedotjs'],['Python 3.12','python'],['Go 1.24','go'],['Ubuntu','ubuntu']].forEach(function(pair){
  findAllText(f,pair[0],true).forEach(function(t){var p=t.parent;if(!p||p.type!=='FRAME'||p.width>140)return;var ic=p.children.find(function(c){return c.type!=='TEXT';});if(!ic)return;var ix=ic.x,iy=ic.y;ic.remove();logoNode(p,pair[1],ix,iy,14);t.x=30;});
 });
})();

/* CD-175 remove resume */
(function(){var f=fr('CD-175');
 findAllText(f,'Resume',true).forEach(function(t){if(t.parent&&t.parent.type==='FRAME'&&t.parent.height<=40)t.parent.remove();});
})();

/* CD-176 shift status chips */
(function(){var f=fr('CD-176'); var tb=topAncestor(findText(f,'PROVIDER',true),f);
 cadelora.children.forEach(function(c){if(c.type==='FRAME'&&c.name.indexOf('v3chip')===0&&Math.round(c.x)===590)c.x=500;});
})();
return 'fix3 done';
