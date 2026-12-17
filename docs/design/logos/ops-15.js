/* Page 15 — AI & infrastructure logos */
var page = figma.root.children.find(function(p){return p.name==='15 - AI & Infrastructure';});
await page.loadAsync();

/* CD-142 AI connections */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-142')===0;});
  // table rows
  replaceIcon(fr,'message',259,472,'claude',18);
  replaceIcon(fr,'command',259,538,'openai',18);
  replaceIcon(fr,'terminal',259,604,'cursor',18);
  replaceIcon(fr,'terminal',259,670,'openai',18);
  replaceIcon(fr,'globe',259,736,'googlegemini',18);
  // add connection cards
  replaceIcon(fr,'message',1100,344,'claude',18);
  replaceIcon(fr,'command',1100,398,'openai',18);
  replaceIcon(fr,'terminal',1100,452,'openai',18);
  replaceIcon(fr,'edit',1100,506,'cursor',18);
  replaceIcon(fr,'globe',1100,560,'googlegemini',18);
})();

/* CD-143 Claude Desktop connection */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-143')===0;});
  replaceIcon(fr,'message',1746,96,'claude',20);
  var appVal = findText(fr,'Claude Desktop',1752,213);
  appVal.x += 20;
  addLogoAt(fr,'claude',1752,213,14);
})();

/* CD-144 Storage & artifacts */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-144')===0;});
  // backend card
  var t = findText(fr,'Archil',3252,280);
  var card = t.parent;
  var sub = findText(fr,'Primary file store',3252,310);
  t.x += 38; sub.x += 38;
  logoTile(card,'archil',16,28,28,{r:7,logoSize:17});
  // storage mode segmented options
  [['Archil',4092,392,'archil'],['Amazon S3',4196,392,'amazons3'],['Local MinIO',4300,392,'minio']].forEach(function(r){
    var tt = findText(fr,r[0],r[1],r[2]);
    var par = tt.parent;
    logoNode(par,r[3],8,9,14);
    tt.x += 10; tt.resize(86, tt.height);
  });
  // provider column in storage-by-customer table
  [['archil',3412,625,'archil'],['archil',3412,663,'archil'],['minio',3412,701,'minio']].forEach(function(r){
    shiftText(fr,r[0],r[1],r[2],20,0);
    addLogoAt(fr,r[3],r[1],r[2]+1,14);
  });
})();

/* CD-145 Artifacts */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-145')===0;});
  var rows = [
    ['Archil',5021,267,'archil'],['Archil',5021,331,'archil'],['Archil',5021,395,'archil'],
    ['Archil',5021,459,'archil'],['MinIO',5021,523,'minio'],['Archil',5021,587,'archil'],
    ['Archil',5021,651,'archil'],['Archil',5021,715,'archil']
  ];
  rows.forEach(function(r){
    var t = findText(fr,r[0],r[1],r[2]);
    var par = t.parent;
    t.x += 12;
    logoNode(par,r[3],0,3,14);
  });
})();

/* CD-146 Sandbox workspace */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-146')===0;});
  var t = findText(fr,'Runs on isolated micro VMs · storage provider: Archil',7032,834);
  t.x += 20;
  addLogoAt(fr,'archil',7032,834,14);
})();

/* CD-147 Approval policies */
(function(){
  var fr = page.children.find(function(c){return c.name.indexOf('CD-147')===0;});
  // Slack notification cells
  var slackNodes=[];
  (function walk(n){
    if(n.type==='TEXT' && n.characters.indexOf('Slack')>=0){
      var a=absOf(n);
      if(a.x>8400 && a.x<8430 && a.y>330 && a.y<480) slackNodes.push(n);
    }
    if(n.children) n.children.forEach(walk);
  })(fr);
  slackNodes.forEach(function(t){
    var a=absOf(t);
    t.x += 18;
    addLogoAt(fr,'slack',a.x,a.y,14);
  });
  // pending approval cards: agent logo tile top-right
  var r1 = findText(fr,'Replay run',8604,544).parent;
  logoTile(r1,'claude',264,10,24,{r:6,logoSize:14});
  var r2 = findText(fr,'Run batch',8604,636).parent;
  logoTile(r2,'openai',264,10,24,{r:6,logoSize:14});
})();

return 'page15 ok';
