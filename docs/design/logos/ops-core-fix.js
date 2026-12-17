['Regular','Medium','Semi Bold','Bold'].forEach(function(s){});
for (const s of ['Regular','Medium','Semi Bold','Bold']) { await figma.loadFontAsync({family:'Inter',style:s}); }

var p9 = figma.root.children.find(function(p){return p.name.indexOf('09 -')===0;});
await p9.loadAsync();

/* CD-077 header buttons: remove duplicate Manage billing and lay out 3 buttons cleanly */
(function(){
  var fr=p9.children.find(function(c){return c.name.indexOf('CD-077')===0;});
  var frames=fr.children.filter(function(c){return c.type==='FRAME' && c.y===64;});
  function hasText(f,txt){var found=false;(function w(n){if(n.type==='TEXT'&&n.characters.indexOf(txt)>=0)found=true;if(n.children)n.children.forEach(w);})(f);return found;}
  var manages=frames.filter(function(f){return hasText(f,'Manage billing in Stripe');});
  // remove the duplicate (the one without logo or the right-hand one)
  manages.slice(1).forEach(function(f){f.remove();});
  var manage=manages[0];
  var exp=frames.find(function(f){return hasText(f,'Export CSV');});
  var change=frames.find(function(f){return hasText(f,'Change plan');});
  if(exp){exp.x=996;exp.y=64;}
  if(manage){manage.x=1100;manage.y=64;}
  if(change){change.x=1298;change.y=64;}
})();

/* Visa text: logo + last four only */
['CD-077','CD-079'].forEach(function(key){
  var fr=p9.children.find(function(c){return c.name.indexOf(key)===0;});
  (function walk(n){
    if(n.type==='TEXT' && n.characters==='Visa •••• 4242'){
      n.characters='•••• 4242';
    }
    if(n.children) n.children.forEach(walk);
  })(fr);
});

/* CD-148 small breathing room after avatars */
var p16 = figma.root.children.find(function(p){return p.name.indexOf('16 -')===0;});
await p16.loadAsync();
(function(){
  var fr=p16.children.find(function(c){return c.name.indexOf('CD-148')===0;});
  var ys=[408,464,520,576,632,688,744];
  (function walk(n){
    if(n.type==='TEXT' && ys.indexOf(Math.round(absOf(n).y))>=0){
      var a=absOf(n);
      if(a.x>540 && a.x<550 && ['Acme Production','Northwind Labs','Gamma Studio','Delta Freight'].indexOf(n.characters)>=0) n.x += 2;
    }
    if(n.children) n.children.forEach(walk);
  })(fr);
})();

return 'core fix ok';
