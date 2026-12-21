// Scaled for viewing. The two perpendicular lanes and the central processional axes stay legible.
function gardenCourt(x,z,name,tile,w=14,a=0){
 local(x,z,a,()=>{
  const r=w/2+5.5;
  wall(0,-6.1,r*2);wall(-r,2.3,16.8,PI/2);wall(r,2.3,16.8,PI/2);
  for(let t of both)wall(t*(r/2+1.06),10.7,r-2.05);
  moon(0,10.7);building(0,0,w,6.65,{name,tile,height:4.8});
  gallery(-r+1.83,-1,-r+1.83,9,gray);
  shrub(-4,7.6);rock(-5.6,8,1.1,1.63);shrub(5.96,7.44)
 })
}
function banana(x,z){
 for(let i=0;i<5;i++){
  let s=random(.76,1.23);
  local(x+random(-1.57,1.57),z+random(-1.57,1.57),i*1.53,()=>{
   rod([0,0,0],[0,3*s,0],.23,olive,.14);
   for(let j=0;j<8;j++)local(0,0,j*.78,()=>{
    let top=random(3.4,5.3)*s,d=random(1.65,2.7),c=pick([0x59853c,0x7eaa43,0x75a337]);
    for(let t of both){
     poly([0,2.7*s,0],[1.5,top,0],[1.6,top-.31,t*.49],null,c,5);
     poly([1.6,top-.31,t*.49],[1.5,top,0],[d,top-.75,0],null,c,5)
    }
   })
  })
 }
}
function arch(x,z){
 local(x,z,0,()=>{
  for(let u of [-8,-4,4,8]){
   box(u,3.12,0,.56,6.24,.62,pearl);box(u,.65,0,1.2,1.29,1.15,stone);
   box(u,6.26,0,1.18,.37,1.17,pearl)
  }
  for(let t of both)local(t*6,0,0,()=>{box(0,5.55,0,4.26,1.16,.63,ivory);crown(5.3,2.26,6.27,1.3,teal)});
  box(0,6,0,8.6,2.21,.9,pearl);crown(10,3.2,7.47,1.65,teal,true);sign('省亲别墅',.61,6,5.3)
 })
}
function park(){
 // The central residence looks out across the two channels of the creek.
 building(-43,-75,20,8.82,{rich:true,name:'顾恩思义',tile:ochre});
 building(-43,-54.6,19.4,9.1,{rich:true,name:'大观楼',layers:2,tile:ochre,height:5.26});
 for(let t of both){
  gallery(-43+t*20,-80,-43+t*20,-48,ochre);gallery(-43+t*20,-79,-43+t*9,-79,ochre);
  building(-43+t*19,-53,6.61,6.61,{open:true,tile:ochre,layers:2,height:3.56});
  tree(-43+t*14,-65,8,'old');tree(-43+t*15,-74,7.6,'pink');
 }
 arch(-43,-44);
 building(-43,7,16,6.75,{rich:true,name:'大观园',tile:teal,gate:true});
 crag(-44,-3.1,7.2,7.6);crag(-34,-4,4.22,5.2);tree(-51,-5,7,'old');
 // West: the bamboo court, island, water terrace, paddy and herb garden.
 gardenCourt(-78,-6.8,'潇湘馆',teal,12.8,-.09);
 for(const p of [[-69.3,-3.3,2.3],[-88,-12.9,3.5],[-66,-12.4,3.4],[-91,-2,2.8],[-72,1.4,1.8]])bamboo(...p);
 tree(-84,1,6.8,'white');rock(-68.7,.38,1.24,2.2);
 building(-110,-8,5.44,5.44,{name:'滴翠亭',tile:teal,roofH:3.85,base:1.21,noStairs:true});
 gallery(-110,-8,-116,-14,teal);
 const g=ground;g.beginPath();g.ellipse(-120,-23,11.68,9,.29,0,tau);g.fillStyle='#b0b675';g.fill();g.strokeStyle='#dbd3ac';g.lineWidth=1.1;g.stroke();
 bridge(-113,-32,12,3.26,.54,1.45);tree(-128,-24,7,'old');shrub(-114,-17);
 for(let i=0;i<11;i++){let t=random(.3,2.9);rock(-120+cos(t)*11.19,-23+sin(t)*8.74,random(.49,1.12))}
 gallery(-110,-8,-102,-13,teal);gallery(-102,-13,-98,-13,teal);
 building(-120,-23,10.82,6.61,{layers:2,tile:gray,name:'缀锦楼',a:.25});
 building(-79,-32.7,15.3,6.9,{tile:teal,name:'秋爽斋',a:-.11});
 gallery(-89,-33,-94,-29);tree(-69,-31,7,'pink');
 building(-115,-58,12.55,7.01,{tile:0xaf8548,name:'稻香村',a:.04,roofH:3.65,wall:0xe0c68e});
 wing(-126,-54,8,4.35,PI/2,olive);
 for(let j=0;j<4;j++){
  let z=-48.61+j*2.1;
  box(-113,.19,z,17.8,.37,1.91,0x95743b);
  for(let k=0;k<5;k++)box(-113,.44,z-.82+k*.39,17.34,.46,.27,pick([0xb2b642,0xc3bc4d,0xb6ae36]))
 }
 for(let k=0;k<20;k++)box(-124+k*1.16,.69,-40.9,.12,1.4,.12,walnut);
 for(let t of [.39,1])box(-113,t,-40.9,23.5,.14,.12,walnut);
 building(-87,-56.7,10.42,5.68,{name:'藕香榭',tile:teal,noStairs:true,base:1.38,a:.17});
 gallery(-92,-56,-99.2,-51.4,teal);gallery(-99.2,-51.4,-104,-51.4,teal);
 gallery(-82,-58,-79,-62,teal);
 for(const [x,z,w,d] of [[-88,-61,2.2,4],[-85,-63,7,1.95],[-82.5,-67,1.9,8]]){
  box(x,.78,z,w,.35,d,0xac833e);for(let t of both)rail([x+t*(w>3?0:.78)-w*.5*(w>3),.92,z+t*(w>3?.74:0)-d*.5*(w<3)],[x+t*(w>3?0:.78)+w*.5*(w>3),.92,z+t*(w>3?.74:0)+d*.5*(w<3)],0x966532,.9)
 }
 building(-116,-82,11,5.83,{tile:gray,name:'蓼风轩',a:-.11});
 gallery(-121,-78,-107,-72,gray);
 gardenCourt(-86.7,-83,'蘅芜苑',blue,13.7);
 crag(-93.1,-74.3,3.6,5.4);crag(-82,-75.5,3.45,4.63);tree(-74.2,-78.7,8,'leaf');
 // East: the hillside, temple, peach blossoms and the second bank.
 building(-5,-53,9,5.63,{name:'凹晶溪馆',tile:teal,a:.47});
 crag(-11,-67,6.4,6.8);
 building(-9,-67,6.85,6.85,{open:true,rich:true,tile:ochre,y:4.4,roofH:4.2,name:'凸碧山庄',noStairs:true});
 gardenCourt(27,-66,'栊翠庵',gray,11.15,-.16);
 grove(27,-50,22,8,7,['pink','white','pink'],5.3,8.6);
 building(21.5,-33,15,7.69,{name:'嘉荫堂',rich:true,tile:gray});
 gallery(30,-32,37,-37);gallery(37,-37,37,-44);
 building(-10,-90,13.66,6.04,{name:'梨香院',tile:gray});
 fence(-21,-95,-21,-83);fence(-21,-83,-13,-83);fence(-7,-83,1,-83);fence(1,-83,1,-95);
 gardenCourt(22,2,'怡红院',ochre,16.65,.021);
 tree(14,8.4,8,'pink');banana(29,8.4);
 gallery(33.64,1,33.64,10,teal);
 for(let x of [-136,45])fence(x,-95,x,6,ivory,3);
 fence(-136,-95,45,-95,ivory,3);fence(-136,7,-51,7);fence(-35,7,6,7);fence(6,7,6,17);fence(6,17,45,17);fence(45,17,45,6);
 for(let p of [[-125,-66,5,8],[-56,-89,12,10],[-28,-89,5.6,7],[-25,-6,5,6],[34,-79,5.54,8],[1,-26,6.3,7],[-118,-4,4,5],[-9,-8,3,5]])crag(...p);
 for(const [x,z,w,d,n] of [[-124,0,19,9,5],[-107,-33,12,7,4],[-103,-66,11,10,4],[-132,-84,6,17,6],[-116,-92,26,3,5],[-105,-82,5,17,4],[-60,-87,18,8,8],[-26,-89,16,7,6],[15,-91,12,9,4],[34,-83,15,10,7],[40,-47,5,39,6],[5,-32,6,11,5],[8,4,7,14,3],[40,3,4,17,4],[-21,1,22,6,6],[-63,0,5,12,4],[-56,-27,10,3,3],[-34,-29,10,3,3],[-67,-52,4,17,3],[-16,-56,4,16,4],[-100,0,11,7,3]])grove(x,z,w,d,n);
 for(let [x,z] of [[-88,-24],[-123,-37],[-115,-35],[-60,-15],[-32,-9],[15,-4],[36,-20],[-113,-65],[-78,-51],[13,-45]])tree(x,z,7.4,'pink')
}
function eastGarden(){
 fence(46,-94,138,-94);fence(139,-94,139,86);
 fence(95,-94,95,31);
 building(77,-43,15,8.3,{name:'天香楼',layers:2,rich:true,tile:teal});
 gallery(68,-47,68,-29);gallery(68,-29,84,-29);
 building(76,-7,12.5,7.53,{name:'登仙阁',layers:2,tile:gray});
 building(70,-68,10.94,6.83,{name:'凝曦轩',a:.16,tile:gray});
 crag(82,-81,10.4,14.3);crag(70,16,10.6,9.7);
 crag(57,-74,5,8);crag(86,-22,5,9);
 for(let [x,z,w,d,n] of [[65,-90,30,6,7],[84,-69,10,10,5],[90,-45,6,26,6],[69,-19,21,8,6],[87,11,6,33,7],[62,9,13,10,4],[36,28,24,5,5],[54,-4,4,13,3],[88,-84,10,12,5]])grove(x,z,w,d,n);
 fence(95,-13,139,-13);
 for(let j=0;j<2;j++){
  const z=-84+j*37;
  wing(117,z,23,6,0,blue);wing(104,z+12,16.5,4.6,PI/2);wing(131,z+12,16.5,4.6,PI/2);
  wing(117,z+21,16,4.4);
  paving(117,z+11,14,12,'#dcc9a7');
  tree(110,z+7,8,'pink');tree(126,z+15,8.1,'leaf');grove(116,z+28,27,4,6);
 }
 wing(118,-3,24.2);gallery(102,-3,102,20);gallery(133,-3,133,20);tree(110,9,7.5,'old');tree(127,14,8.9,'pink');wing(117,19,15)
}
function streetGate(x,n){
 building(x,85.3,22,7.89,{gate:true,rich:true,tile:blue,name:n,height:5.66,roofH:4.14});
 // Paired stone lions flank each main gate.
 for(let t of both)local(x+t*9.41,93,0,()=>{
  box(0,.28,0,2.42,.54,2.25,stone);box(0,.91,0,1.9,.79,1.74,pearl,6);box(0,1.46,0,2.19,.3,2.08,ivory);
  lump(0,2.17,-.23,.91,.91,1.02,stone,7,0,.08);lump(0,3.29,.15,.91,.91,.9,pearl,7,0,.08);
  for(let s of both){
   rod([s*.48,1.66,.5],[s*.35,2.8,.38],.27,pearl,.37);
   lump(s*.68,3.94,.14,.32,.34,.29,stone,5,0);lump(s*.38,3.43,.94,.11,.08,.09,gray,4,0)
  }
  lump(0,3.04,.91,.56,.32,.32,ivory,6,0);lump(0,3.22,1.13,.24,.18,.19,stone,5,0)
 })
}
function mansions(){
 const w=(x1,x2,z,col=ivory,h)=>fence(x1,z,x2,z,col,h),v=(x,z1,z2,col=ivory,h)=>fence(x,z1,x,z2,col,h);
 const gates=[[-139,-113],[-103,-88],[-66,-54],[-44,-6],[6,45],[55,62],[84,97],[107,139]];
 for(let [a,b] of gates)w(a,b,86,brick,4.3);
 for(let x of [-108,-49,50,102])building(x,86,8.7,4.4,{gate:true,tile:gray,height:3.63,base:.4});
 streetGate(-77,'敕造荣国府');streetGate(73,'敕造宁国府');
 v(-139,8,86,brick,4);v(-6,7,86,brick,4);v(6,19,86,brick,4);v(-98,28,86);v(-56,12,86);
 // Rong. The side gate, covered walks and back lane are separate from the reception axis.
 building(-77,25,22,9.3,{name:'荣禧堂',rich:true,tile:ochre});
 building(-77,48,19.8,7.57,{tile:gray,rich:true,name:'荣府大厅'});
 building(-77,67.4,12,4.34,{gate:true,tile:teal,height:3.88});
 for(let t of both){
  gallery(-77+t*17,21,-77+t*17,40);wing(-77+t*17,53,17.81,4.7,PI/2);
  gallery(-77+t*17,67.4,-77+t*6.12,67.4);
  tree(-77+t*11.71,36,7.47,t<0?'old':'white');tree(-77+t*10.88,59.3,6.76,'leaf');
  tree(-77+t*17.36,75.6,7.93,'old');shrub(-77+t*11.72,75.6)
 }
 building(-118,17,15.26,5.14,{tile:gray});
 building(-116,34.2,19.4,7.92,{name:'荣庆堂',tile:teal,rich:true,height:4.69});
 building(-93.9,15.4,12,5.67,{tile:gray});w(-137,-100,25);
 wing(-132,42,21,4,PI/2);gallery(-102,29,-102,55);gallery(-132,54,-115,54);
 building(-108,54,8.3,4.86,{open:true,gate:true,tile:teal,roofH:2.94,name:'垂花门'});
 wing(-124,66,14.5,5.65);wing(-134,73,17,4.26,PI/2);
 tree(-121.8,46,8.8,'pink');tree(-105.7,42,6.9,'leaf');tree(-135,20,7.4,'pine');tree(-119,75,8,'old');
 building(-42.1,26.3,14.3,6.91,{name:'王夫人院',tile:gray});
 wing(-16.9,28.6,11.5,5.85);wing(-42,46,14.42);
 v(-29,10,48);w(-55,-9,53);gallery(-53,23,-53,44);
 tree(-47,37,7.5,'white');tree(-22,43,8,'pine');tree(-36,13,7,'pink');
 building(-23.4,62,16.3,7.2,{name:'贾赦院',tile:gray});
 wing(-43.2,67.1,13,4.7,PI/2);wing(-15,78,10.3,4.6);grove(-32,75,10,9,5,['leaf','pink','pine'],5.8,8.1);
 crag(-13,70,3.45,4.41);
 // Ning. Shrine on the west, halls in the centre, daily living quarters to the east.
 v(49,29,86);v(96,27,86);w(49,139,27);w(9,48,43);
 building(73,36,20.7,8.95,{name:'宁府正堂',rich:true,tile:ochre});
 building(73,56.25,18.33,7.61,{name:'宁府大厅',rich:true,tile:teal,height:4.9});
 building(73,70.8,11,4.45,{gate:true,tile:gray,height:3.51});
 for(let t of both){
  wing(73+t*17,41,17.64,4.49,PI/2);gallery(73+t*18,50,73+t*18,71);gallery(73+t*18,70.8,73+t*5.75,70.8);
  tree(73+t*12,63,6.83,'leaf');tree(73+t*14,78,6.8,'old');shrub(73+t*11,48)
 }
 building(27,51.3,17.45,7.7,{name:'贾氏宗祠',rich:true,tile:blue,height:5.3});
 building(27,72.2,12,5,{gate:true,tile:gray});gallery(11.3,51,11.3,72);gallery(42,51,42,72);
 for(let x of [17,37]){tree(x,64,8,'pine');tree(x,78.6,7.3,'old')}
 building(117,35.8,17,6.59,{name:'尤氏院',tile:gray});wing(132,46,13.7,4.5,PI/2);
 building(109,56,12.81,5.77,{name:'抱厦',tile:teal});wing(128,58,10.56,4.9);
 w(97,138,64);building(117.2,72,13.6,5.59,{tile:gray});
 tree(106,44,8.8,'pink');tree(125,50,6.44,'pine');tree(129.3,79.5,6.76,'white');
 for(let t of both){
  for(let i=0;i<29;i++){
   const x=t*random(141,144),z=i*6.3-90;
   tree(x,z,random(5.1,9.7),pick(['leaf','pine','pink','old']));
   if(i%4===0)rock(x+random(-1,1),z+2,2)
  }
 }
 for(let x=-134;x<=136;x+=6){
  if(x<32||x>64)tree(x+random(-1,1),random(-100,-96),random(6,12.55),pick(['pine','leaf','pink','leaf','old']));
  if([73,-77,-108,-49,50,102,0].every(k=>abs(x-k)>10)){
   tree(x,random(97,100),random(5.2,7.62),pick(['old','leaf','white','pink']));shrub(x+2.45,99,1.66)
  }
 }
 gallery(-26.6,22,-26.6,39,gray);wing(-17.6,49,12.8,4.17);tree(-13.7,38,6.76,'pink');
 wing(-126,77.3,11.7,4.75);tree(-100.8,69,6,'white');shrub(-104,77.5);
 for(let [x,z,h,t] of [[-18,15,7,'leaf'],[-34,32,6,'pink'],[39,40,8,'old'],[117,24,6,'white'],[135,72,7.3,'pink'],[104,76,7,'pine'],[-83,13,6,'white'],[-54,15,6,'pink'],[92,32,6,'white'],[16,35,7,'pink'],[-111,70,5.81,'pine']])tree(x,z,h,t);
 for(let x of [-131,-100,-59,-34,-11,12,40,91,121,135])tree(x,89.2,random(5,7.56),pick(['old','leaf','pink']));
}
function buildWorld(){
 building=frameObject(building);wing=frameObject(wing);gallery=frameObject(gallery,3.2);
 tree=frameObject(tree,3);landscape();park();eastGarden();mansions()
}
