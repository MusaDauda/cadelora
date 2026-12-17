/* 01 Foundations — Brand & Logos: partner wall */
var page = figma.root.children.find(function(p){ return p.name === '01 - Foundations'; });
await figma.setCurrentPageAsync(page);
var f = page.children.find(function(c){ return c.name === 'Foundations / Brand & Logos'; });
function hex(h){h=String(h).replace('#','');return {r:parseInt(h.substring(0,2),16)/255,g:parseInt(h.substring(2,4),16)/255,b:parseInt(h.substring(4,6),16)/255};}
function solid(h){var c=hex(h);return {type:'SOLID',color:{r:c.r,g:c.g,b:c.b,a:1}};}
function T(parent,x,y,str,o){
  o=o||{}; var t=figma.createText(); parent.appendChild(t);
  t.fontName=o.fw==='sb'?{family:'Inter',style:'Semi Bold'}:{family:'Inter',style:'Regular'};
  t.fontSize=o.size||11; t.fills=[solid(o.color||'#FAFAFA')]; t.lineHeight={unit:'PIXELS',value:o.lh||16};
  t.characters=str; t.textAutoResize='WIDTH_AND_HEIGHT'; t.x=x; t.y=y; return t;
}
function card(parent,x,y,w,h,o){
  o=o||{}; var fr=figma.createFrame(); parent.appendChild(fr); fr.x=x; fr.y=y; fr.resize(w,h);
  fr.fills=[solid(o.fill||'#0A0A0A')]; fr.cornerRadius=o.r===undefined?10:o.r;
  if(o.border){fr.strokes=[solid(o.border)];fr.strokeWeight=1;fr.strokeAlign='INSIDE';}else fr.strokes=[];
  fr.clipsContent=false; return fr;
}
function brandLogo(parent,name,x,y,size,color){
  var d=(typeof LOGO_PATHS!=='undefined'&&LOGO_PATHS[name])||'';
  var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24"><path fill="'+color+'" d="'+d+'"/></svg>';
  var n=figma.createNodeFromSvg(s); parent.appendChild(n); n.x=x; n.y=y; n.name='logo/'+name; n.fills=[]; n.clipsContent=false; return n;
}
var logos = [
  ['claude','Claude','AI connection','#D97757'], ['openai','OpenAI','AI connection','#FAFAFA'], ['googlegemini','Gemini','AI connection','#9B8CFF'], ['cursor','Cursor','AI connection','#FAFAFA'],
  ['anthropic','Anthropic','Reference','#FAFAFA'], ['github','GitHub','Auth and CI','#FAFAFA'], ['google','Google','Auth','#FAFAFA'], ['microsoft','Microsoft','Auth','#FAFAFA'],
  ['slack','Slack','Notifications','#FAFAFA'], ['stripe','Stripe','Billing','#7A73FF'], ['visa','Visa','Payments','#FAFAFA'], ['vercel','Vercel','Reference','#FAFAFA'],
  ['cloudflare','Cloudflare','Storage','#F38020'], ['amazonaws','AWS','Reference','#FAFAFA'], ['amazons3','Amazon S3','Storage','#FF9900'], ['googlecloud','Google Cloud','Storage','#6BA4FF'],
  ['modal','Modal','Sandbox','#8CF06A'], ['flydotio','Fly.io','Sandbox','#9B7BFF'], ['minio','MinIO','Storage','#E0566E'], ['nodedotjs','Node.js','Runtime','#FAFAFA'],
  ['python','Python','Runtime','#FAFAFA'], ['go','Go','Runtime','#FAFAFA'], ['ubuntu','Ubuntu','Runtime','#FAFAFA'], ['pagerduty','PagerDuty','Webhook','#FAFAFA'],
  ['archil','Archil','Storage','#FAFAFA'], ['e2b','E2B','Sandbox','#FAFAFA']
];
for (var l = 0; l < logos.length; l++) {
  var lx = 704 + (l % 4) * 168, ly = 192 + Math.floor(l / 4) * 80;
  var cell = card(f, lx, ly, 160, 72, { fill: '#0A0A0A', border: '#1F1F1F', r: 10 });
  var tile = card(cell, 12, 12, 28, 28, { fill: '#141414', border: '#242424', r: 7 });
  brandLogo(tile, logos[l][0], 5, 5, 18, logos[l][3]);
  T(cell, 48, 12, logos[l][1], { size: 11.5, fw: 'sb', color: '#FAFAFA', lh: 16 });
  T(cell, 48, 30, logos[l][2], { size: 11, color: '#8A8A8A', lh: 16 });
}
