/* Core billing + settings logos */
await figma.loadFontAsync({family:'Inter',style:'Medium'});

function makePill(parent, name, label, x, y, w){
  var f=figma.createFrame(); parent.appendChild(f); f.x=x; f.y=y; f.resize(w,22); f.cornerRadius=11;
  f.fills=[{type:'SOLID',color:lhex('#111111')}]; f.strokes=[{type:'SOLID',color:lhex('#242424')}]; f.strokeWeight=1; f.strokeAlign='INSIDE'; f.clipsContent=false; f.name='pill/'+name;
  logoNode(f,name,9,4,14);
  var t=figma.createText(); f.appendChild(t); t.fontName={family:'Inter',style:'Medium'}; t.fontSize=10; t.characters=label;
  t.fills=[{type:'SOLID',color:lhex('#A6A6A6')}]; t.x=28; t.y=4;
  return f;
}

/* Page 09 — billing */
var p9 = figma.root.children.find(function(p){return p.name.indexOf('09 -')===0;});
await p9.loadAsync();

// Manage billing in Stripe buttons: widen left and add Stripe mark
p9.children.forEach(function(fr){
  var btns=[];
  (function walk(n){
    if(n.type==='TEXT' && n.characters.indexOf('Manage billing in Stripe')>=0) btns.push(n);
    if(n.children) n.children.forEach(walk);
  })(fr);
  btns.forEach(function(t){
    var par=t.parent;
    par.x -= 20; par.resize(par.width+20, par.height);
    t.x += 20;
    logoNode(par,'stripe',14,8,16);
  });
});

// Visa marks on payment rows
p9.children.forEach(function(fr){
  var vs=[];
  (function walk(n){
    if(n.type==='TEXT' && n.characters==='Visa •••• 4242') vs.push(n);
    if(n.children) n.children.forEach(walk);
  })(fr);
  vs.forEach(function(t){
    var par=t.parent; var pabs=absOf(par); var nabs=absOf(t);
    if(fr.name.indexOf('CD-079')===0){
      // shift both lines in the compact payment method card
      t.x += 28;
      try{ var exp=findText(fr,'Expires 08/28 · billing@acme.dev',nabs.x,nabs.y+22); exp.x += 28; }catch(e){}
    } else {
      t.x += 28;
    }
    logoNode(par,'visa',nabs.x-pabs.x,nabs.y-pabs.y-3,22);
  });
});

// CD-074 checkout waiting pill
(function(){
  var fr=p9.children.find(function(c){return c.name.indexOf('CD-074')===0;});
  var card=findText(fr,'Confirming your payment',7920,324).parent;
  makePill(card,'stripe','Payments by Stripe',230,262,140);
})();

// CD-075 checkout success pill in receipt card
(function(){
  var fr=p9.children.find(function(c){return c.name.indexOf('CD-075')===0;});
  var receipt=findText(fr,'Receipt',9496,394).parent;
  makePill(receipt,'stripe','Paid via Stripe',352,12,112);
})();

// CD-078 secure checkout by Stripe
(function(){
  var fr=p9.children.find(function(c){return c.name.indexOf('CD-078')===0;});
  var t=findText(fr,'Secure checkout by Stripe',13924,690);
  t.x += 22;
  addLogoAt(fr,'stripe',13924,690,16);
})();

/* Page 10 — API keys and webhooks */
var p10 = figma.root.children.find(function(p){return p.name.indexOf('10 -')===0;});
await p10.loadAsync();

// CD-084 API keys: GitHub for CI deploy pipeline, Stripe for Billing exporter
(function(){
  var fr=p10.children.find(function(c){return c.name.indexOf('CD-084')===0;});
  [
    ['CI deploy pipeline',4756,329,'cdlr_live_a91d••••••••77be','github'],
    ['Billing exporter',4756,437,'cdlr_live_2b6f••••••••1b4d','stripe']
  ].forEach(function(r){
    var name=findText(fr,r[0],r[1],r[2]);
    // key line is directly below; find by substring prefix at same x
    var key=null;
    (function walk(n){
      if(n.type==='TEXT' && n.characters.indexOf(r[3].slice(0,14))===0){var a=absOf(n); if(Math.abs(a.x-r[1])<=4 && Math.abs(a.y-(r[2]+18))<=4) key=n;}
      if(n.children) n.children.forEach(walk);
    })(fr);
    name.x += 22;
    if(key) key.x += 22;
    addLogoAt(fr,r[4],r[1],r[2]+1,16);
  });
})();

// CD-087 webhooks: Slack and PagerDuty endpoint marks
(function(){
  var fr=p10.children.find(function(c){return c.name.indexOf('CD-087')===0;});
  [
    ['Slack alerts',9256,404,'slack'],
    ['PagerDuty bridge',9256,516,'pagerduty']
  ].forEach(function(r){
    var name=findText(fr,r[0],r[1],r[2]);
    var url=null;
    (function walk(n){
      if(n.type==='TEXT' && n.characters.indexOf('https://')===0){var a=absOf(n); if(Math.abs(a.x-r[1])<=4 && Math.abs(a.y-(r[2]+19))<=4) url=n;}
      if(n.children) n.children.forEach(walk);
    })(fr);
    name.x += 22;
    if(url) url.x += 22;
    addLogoAt(fr,r[3],r[1],r[2]+1,16);
  });
})();

return 'core ok';
