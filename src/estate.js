// South facade and courts. Geometry uses the same north-up plan grid as the markers.
function streetGate(id,n){
 const x=byId[id].x;
 landmark(id,10.3,5.2,{gate:true,rich:true,tile:blue,name:n,height:4.24,base:.95,roofH:3.08});
 // Paired stone lions flank each main gate.
 for(let t of both)local(x+t*7.22,Z(1487),0,()=>{
  box(0,.28,0,2.42,.54,2.25,stone);box(0,.91,0,1.9,.79,1.74,pearl,6);box(0,1.46,0,2.19,.3,2.08,ivory);
  lump(0,2.17,-.23,.91,.91,1.02,stone,7,0,.08);lump(0,3.29,.15,.91,.91,.9,pearl,7,0,.08);
  for(let s of both){
   rod([s*.48,1.66,.5],[s*.35,2.8,.38],.27,pearl,.37);
   lump(s*.68,3.94,.14,.32,.34,.29,stone,5,0);lump(s*.38,3.43,.94,.11,.08,.09,gray,4,0)
  }
  lump(0,3.04,.91,.56,.32,.32,ivory,6,0);lump(0,3.22,1.13,.24,.18,.19,stone,5,0)
 })
}
const slate=0xe0dbd4,ash=0xf4efdb;
function portal(x,z,w=24,c=gray,opt={}){
 lodge(x,z,w,12,{gate:true,tile:c,height:3.1,base:.48,roofH:1.95,...opt})
}
function frontages(){
 // Ningrong Street, the staggered gate recesses and the private alley.
 lot(579,state.early?rear:514,609,1480,'#d5be99');
 if(!state.early)lot(579,rear,609,-190,'#d5be99');
 for(const x of [89,1100])lineZ(x,rear,1480,brick,3.65);
 for(const x of [579,609]){
  lineZ(x,state.early?rear:514,1480,brick,3.65);
  if(!state.early)lineZ(x,rear,-190,brick,3.65)
 }
 for(const [l,r] of [[89,315],[354,579],[609,835],[874,1100]])lineX(l,r,rear,brick,3.45);
 portal(335,rear,39,blue);portal(855,rear,39,blue);
 for(const [l,r] of [[89,222],[240,292],[378,430],[448,539],[562,579],[609,626],[651,712],[731,812],[898,946],[966,1100]])
  lineX(l,r,1480,brick,3.95);
 for(const x of survey.axes){
  for(let k of both)fence(X(x+k*43),Z(1480),X(x+k*22),Z(1462),brick,3.95);
  lot(x-38,1460,x+38,1499,'#eadab9')
 }
 for(const x of [231,439,550,639,722,956])portal(x,1480,x===639||x===550?23:18,slate);
 streetGate('rong','敕造荣国府');streetGate('ning','敕造宁国府');
 for(const x of [205,254,278,392,417,464,518,660,748,783,924,998,1078])plant(x,1505,7.1,x%2?'old':'leaf');
 for(const x of [579,609])for(let i=0;i<7;i++)shrub(X(x+(x===579?4:-4)),Z(586+i*133),.93);
 for(const x of [69,1119]){
  for(let y=rear+27;y<1470;y+=random(23,41)){
   plant(x+random(-3,3),y,random(4.5,8.5),pick(['pine','old','leaf','pink','leaf']));
   if(rand()>.48)shrub(X(x+3),Z(y+13),1.7)
  }
 }
}
// A long expanse of paving separates the street gates from the first ceremonial gates.
// Narrow stone paths mark the axes. Planting stays along the flanks.
function forecourt(x,z,l,r){
 const t=z-12;
 lot(l,t,r,1462,'#d4bd98');
 lot(l+18,z+21,r-18,1457,'#dcccaf');
 lot(x-12,z-13,x+12,1465,'#f3e5c6');
 for(const k of both){
  lot(x+12*k-1.32,z-11,x+12*k+1.32,1463,'#aa987d');
  const mid=k<0?l+17:r-17;
  for(let y=z+39;y<1436;y+=57){
   lot(mid-10,y-12,mid+10,y+12,'#9caa64');
   plant(mid,y,random(6.2,8.8),y%2?'old':'pine');shrub(X(mid+7),Z(y+6),1.13)
  }
  plant(x+k*44,z+32,8.4,'old');plant(x+k*44,1423,6.8,'leaf');
  for(const y of [z+20,1447]){
   const a=X(x+k*20);
   box(a,.32,Z(y),1.2,.64,1.2,stone);box(a,1.5,Z(y),.25,2.7,.25,walnut);lamp(a,3.25,Z(y))
  }
 }
}
function sideYard(l,t,r,b,tile,mainRoom=true){
 const m=(l+r)/2,y=t+24;
 lot(l,t,r,b,'#d2c3aa');courtyard(l,t,r,b);
 if(mainRoom)outbuilding(m,y,(r-l)*.59,20,0,tile);
 for(const k of both){
  const x=k<0?l+11:r-11;
  outbuilding(x,(t+b)*.5+9,(b-t)*.47,14,PI/2,slate);
  plant(m+k*(r-l)*.19,t+(b-t)*(k<0?.42:.68),random(5.4,7.2),k<0?'pink':'leaf')
 }
 outbuilding(m,b-18,(r-l)*.42,13,0,tile)
}
function serviceRow(l,t,r,b,n){
 // Narrow service courts line the side walls. Use a light roof for secondary structures.
 const d=(b-t)/n,mid=(l+r)/2;
 lot(l,t,r,b,'#c8b89e');lineZ(l,t,b);lineZ(r,t,b);
 for(let i=0;i<n;i++){
  const y=t+i*d;
  lineX(l,r,y);
  outbuilding(mid,y+11,r-l-14,13,0,i%2?ash:slate);
  for(const k of both)outbuilding(mid+k*((r-l)/2-8),y+d*.58,d*.58,10,PI/2,i%2?gray:ash);
  if(i%2)shrub(X(mid),Z(y+d*.74));
  else plant(mid+5,y+d*.66,5.6,'leaf')
 }
 lineX(l,mid-7,b);lineX(mid+7,r,b)
}
function servantsAndRear(){
 const t=rear+2,b=rear+92;
 for(const [left,right] of [[89,315],[874,1100]]){
  for(let i=0;i<3;i++){
   const l=left+i*(right-left)/3;
   serviceRow(l,t,l+(right-left)/3,b,1)
  }
 }
 serviceRow(353,t,427,b,1);
 lot(428,t,577,b,'#d9c6a5');
 lineZ(505,t,b);lineX(428,527,b);lineX(558,579,b);
 outbuilding(466,t+18,56,16,0,ash);plant(477,t+49,7.1,'white');plant(452,t+63,7,'white');
 landmark('pear',11.7,5.36,{tile:blue});
 plant(564,b-15,6.5,'white');shrub(X(526),Z(b-13));
 serviceRow(89,rear+111,162,381,state.early?2:4);
}
function rongHouse(){
 // West and east wings of Rong's large outer court.
 forecourt(335,1186,198,451);
 lot(200,891,243,1460,'#d8c5a9');lot(425,876,450,1460,'#dbcaab');
 serviceRow(110,1146,197,1452,3);
 outbuilding(206,1330,63,13,PI/2,gray);
 sideYard(110,931,219,1117,slate,false);lodge(165,986,62,24,{name:'外书房',tile:blue});
 walk(164,1004,164,1034);
 sideYard(state.early?425:449,931,578,1147,slate,false);
 landmark('she',16,7.15,{tile:blue});
 crag(X(550),Z(1080),3.9,4.5);plant(458,1087,6.9,'old');
 serviceRow(451,1147,578,1299,1);lineZ(451,1299,1460);
 outbuilding(508,1309,95,13,0,ash);outbuilding(507,1384,126,18,PI/2,ash);
 for(let y=1345;y<1460;y+=36)plant(548,y,6.5,'leaf');
 // The main axis has a forecourt, ceremonial gate, great hall, inner gate and Rongxi Hall.
 lot(244,565,425,1195,'#cdb699');lot(266,592,403,1167,'#cebfaa');
 lot(324,697,346,1191,'#dfcfb7');
 lineZ(244,565,1195);lineZ(425,565,1195);
 for(let k of both){
  const x=335+k*78;
  lineX(335+k*22,335+k*81,1187);
  lineX(335+k*21,335+k*90,879);
  outbuilding(x,1076,120,16,PI/2);outbuilding(x,917,48,16,PI/2);
  outbuilding(x,817,71,17,PI/2);
  walk(335+k*64,975,335+k*80,975);
  walk(x,600,x,716);walk(x,616,x-k*31,616);
  for(const y of [906,991,1108,1153])plant(335+k*49,y,6.6,y===906?'white':'pine')
 }
 plant(277,799,9.8,'white');plant(386,803,10,'court');crag(X(384),Z(807),1.45,1.6);
 portal(335,1186,39,blue,{height:3.75,name:'仪门',roofH:2.51});
 portal(335,879,39,teal,{height:3.83,name:'内仪门',roofH:2.63});
 landmark('hall',20,8.6,{tile:gray,rich:true,name:'荣府大厅'});
 landmark('rongxi',24.5,9.6,{name:'荣禧堂',rich:true,tile:ochre,height:5.88,roofH:3.87});
 lineX(245,424,565);outbuilding(335,575,148,15,0,blue);
 outbuilding(335,622,66,19,0,slate);
 for(let k of both)plant(335+k*47,668,8,k<0?'white':'pink');
 // The lower roofs east of Rongxi Hall frame Lady Wang's side court.
 lot(426,564,561,870,'#d7c9b0');courtyard(426,564,503,750);
 landmark('wang',9.7,5.65,{tile:gray});
 outbuilding(465,670,41,15);walk(435,600,435,713);
 plant(483,622,6.7,'pink');serviceRow(504,565,560,750,2);
 sideYard(426,769,560,870,ash);
 // West route from the side gate to the hanging-flower gate, Jia Mu and Feng.
 lot(110,503,243,870,'#d6c7aa');courtyard(110,503,243,870,175,26);
 lot(163,573,187,868,'#eee0c5');
 landmark('flower',6.6,3.53,{open:true,gate:true,tile:teal,height:3.45,roofH:2.07});
 lodge(175,775,49,20,{open:true,tile:gray});
 outbuilding(175,676,57,19,0,slate);
 landmark('matriarch',16.2,7.24,{name:'荣庆堂',tile:teal,rich:true,height:4.72});
 for(let k of both){
  const x=175+53*k;
  walk(x,575,x,765);walk(x,778,x,857);walk(x,859,175+k*14,859);
  plant(175+k*34,629,7.7,k<0?'pink':'white');plant(175+k*33,729,7.1,'old');
  shrub(X(175+k*33),Z(815),2.15)
 }
 lineX(110,244,565);outbuilding(175,516,109,16);
 lot(110,397,273,503,'#d8c9b1');courtyard(110,397,273,503);
 lodge(175,435,53,24,{name:'大花厅',tile:gray});walk(116,410,269,410);walk(264,411,264,484);
 plant(136,468,6,'white');plant(237,450,7,'pink');
 lot(282,380,386,504,'#d2c6af');courtyard(282,380,386,504,336);
 landmark('feng',11.5,5.72,{tile:blue});
 outbuilding(294,450,51,14,PI/2);plant(369,461,6.56,'pink');plant(316,479,6.4,'old');
 lineX(241,394,514);lineZ(386,505,565);lineX(390,559,536);lineZ(560,536,565);
 outbuilding(432,515,70,14,0,gray);
 lodge(466,460,39,16,{tile:gray,height:3.35});
 if(!state.early){
  serviceRow(504,380,578,515,1);
  lineZ(492,380,498);lineX(391,491,496);plant(411,441,6.4,'leaf')
 }
}
function ningHouse(){
 forecourt(855,1248,717,978);
 lineZ(978,1208,1480);
 serviceRow(978,1208,1080,1439,2);
 outbuilding(1031,1451,82,15,0,ash);
 // Shrine occupies a separate, elongated western precinct.
 lot(645,858,765,1208,'#cfbe9d');courtyard(645,858,765,1208,705,42);
 lot(655,873,755,1083,'#e0d5b7');lot(692,873,716,1142,'#f4eddb');
 lineX(645,672,1084);lineX(738,765,1084);
 landmark('shrine',15.3,7.61,{name:'贾氏宗祠',rich:true,tile:blue,height:5.26});
 lodge(704,1069,62,21,{gate:true,tile:blue,height:4.2});
 for(let k of both){
  walk(704+k*50,894,704+k*50,1070);
  for(let y of [945,997,1033,1143])plant(704+k*33,y,8.2,'pine')
 }
 lineZ(717,1208,1480);lineZ(765,1095,1206);
 courtyard(646,759,765,858);
 lodge(704,781,62,24,{tile:teal,name:'丛绿堂'});
 plant(666,825,6.6,'old');plant(738,816,7.8,'white');
 // Ning's route is offset from Rong's first gate. The inner gates are opposite one another.
 lot(766,650,945,1258,'#d4c5ab');lot(782,665,930,1225,'#dfceb0');
 lot(845,724,865,1247,'#f1e5c9');
 lineX(765,945,650);lineZ(766,650,1256);lineZ(945,650,1256);
 for(const k of both){
  const x=855+k*78;
  lineX(855+k*21,855+k*89,1248);lineX(855+k*21,855+k*89,878);
  lineX(855+k*16,855+k*86,946);
  walk(x,680,x,863);walk(x,863,855+k*25,863);
  outbuilding(x,925,41,14,PI/2);
  outbuilding(x,1078,128,17,PI/2);walk(x,1144,x,1235);
  walk(855+k*52,992,x,992);
  for(const y of [789,898,1052,1186])plant(855+k*(y===789?56:50),y,7.4,y===789?'pink':'old');
  plant(855+k*61,689,7,'pine')
 }
 portal(855,1248,39,slate,{name:'仪门',height:3.61});
 portal(855,945,26,gray,{height:2.87,base:.3});
 portal(855,879,39,teal,{name:'内仪门',height:3.62});
 landmark('ninghall',17.8,8.6,{tile:blue,rich:true,height:4.96});
 lodge(855,991,47,28,{tile:gray,name:'内厅'});
 landmark('main',18.4,8.25,{name:'宁府正堂',rich:true,tile:ochre});
 sideYard(949,932,1080,1188,slate,false);
 landmark('keqing',13.6,5.98,{tile:gray,name:'贾蓉院'});
 lodge(1022,1094,53,21,{tile:gray});plant(985,1122,7.2,'white');
 lot(949,504,1079,870,'#d0c3aa');courtyard(949,504,1079,870,1014);
 outbuilding(1014,526,82,22);outbuilding(1014,618,68,22);
 walk(961,545,961,851);walk(1068,544,1068,790);
 landmark('you',15.2,6.9,{tile:gray});landmark('office',10,4.9,{tile:teal});
 plant(983,656,7.6,'pink');plant(1044,563,8.2,'old');plant(985,800,7.5,'white');
 portal(1014,868,24);
 lineX(949,1078,484);
 for(let y=890;y<1196;y+=63)plant(966,y,7,'leaf');
}
function oldEastCourt(){
 // The full eastern compound of Rong before the site of the garden was cleared.
 lot(182,154,485,381,'#c7bca1');lot(202,176,460,358,'#ded0ad');
 lineX(89,483,154);lineZ(181,153,381);lineZ(486,153,473);
 lineX(181,444,381);lineX(201,487,196);
 for(let x of [284,396])lineZ(x,197,380);
 for(let [x,z,w,d] of [[237,227,59,18],[243,267,43,20],[341,273,46,21],[428,218,49,20],[431,293,50,22],[368,361,32,14],[428,407,52,19]])outbuilding(x,z,w,d,0,slate);
 walk(194,234,194,309);walk(473,241,473,348);walk(296,207,296,300);
 for(const [x,z] of [[221,331],[255,310],[347,231],[366,324],[417,340],[460,268],[302,341],[439,440],[272,374]])plant(x,z,7.4,z%2?'pink':'leaf');
 serviceRow(507,154,579,380,2);serviceRow(507,380,579,515,1);
}
function eastGarden(){
 const end=state.early?154:-190;
 // The eastern strip survives the northward extension.
 serviceRow(970,end,1100,463,state.early?3:6);
 lineZ(949,end,650);lineX(875,949,end);
 lineZ(875,rear,end);
 const pineBeds=[[769,162,6],[765,363,8],[898,477,6],[790,516,6],[910,586,7],[735,678,7],[675,711,7]];
 for(const [x,z,h] of pineBeds)if(x>751||z>514)plant(x,z,h,'pine');
 lot(799,167,916,495,'#d5c7ad');
 courtyard(799,167,916,495,857,39);
 for(const x of [809,906]){
  walk(x,184,x,339,teal);walk(x,360,x,474);
  plant(x+(x<857?19:-19),308,6.9,'pink')
 }
 landmark('tian',14.33,7.32,{layers:2,rich:true,tile:teal,height:4.65});
 lineX(801,915,352);
 landmark('deng',14.9,7.45,{layers:2,tile:gray});
 walk(823,471,888,471);plant(889,373,6.4,'white');plant(829,379,5.21,'pine');
 const h=byId.xi;
 landmark('xi',11.5,6.53,{tile:teal,noStairs:true,base:1.21});
 gallery(h.x-6,h.z,h.x-15,h.z);gallery(h.x-15,h.z,h.x-15,h.z-6);
 crag(X(866),Z(596),9,7.7);crag(X(786),Z(625),8.6,6.45);
 crag(X(706),Z(674),8.8,5.56);crag(X(904),Z(555),5.6,6.61);
 lodge(859,565,41,17,{open:true,tile:teal});lodge(744,622,38,18,{open:true,tile:blue,a:-.72});
 trail(pathInGrid('M670 712 Q688 659 732 638 Q742 578 833 572 L864 533 L858 495'),2.47);
 if(state.early){
  trail(pathInGrid('M628 115 C678 168 613 270 635 374 Q678 415 628 555 L658 704'),2.2);
  pond(pathInGrid('M620 38 Q650 66 682 66 C699 86 721 66 745 110 C761 132 746 156 770 184 C800 230 759 241 784 275 L795 300 Q745 263 746 324 Q763 356 796 308 C800 352 783 371 722 384 Q705 410 741 422 C752 444 725 454 739 480 C744 536 706 519 716 564 L694 570 Q690 527 668 572 L643 622 L633 630 Q638 591 659 561 C675 526 636 444 677 396 C701 346 747 301 692 267 C676 233 754 183 720 160 Q649 163 665 99 C693 54 634 74 620 38Z'));
  lotus(X(722),Z(211));lotus(X(715),Z(374));lotus(X(682),Z(499));
  bridge(X(722),Z(366),16.5,3.36,PI/2,1.76);
  for(let [x,z,w,d,n] of [[641,280,5,51,9],[646,145,7,13,4],[637,505,5,24,5],[768,470,8,32,8],[779,78,12,7,6],[826,115,10,12,6],[672,185,7,10,4]])grove(X(x),Z(z),w,d,n)
 }else{
  pond(pathInGrid('M617 -310 Q655 -261 712 -244 Q737 -219 751 -201 C797 -158 790 -151 815 -144 Q884 -89 849 -56 Q868 -31 859 -11 C795 -49 791 75 857 1 Q880 33 843 61 L845 107 Q816 90 805 111 L792 158 L781 436 Q787 533 726 535 Q720 508 703 537 L656 590 L631 626 Q639 550 690 533 L751 525 C785 492 750 168 768 130 L774 66 Q790 47 764 17 Q739 -18 770 -92 C788 -142 700 -213 689 -201 Q651 -215 617 -310Z'));
  lotus(X(801),Z(-66));lotus(X(767),Z(456));
  for(const [x,z,w,d,n] of [[653,-224,10,4,5],[756,-194,4,6,4],[880,-64,4,15,5],[871,64,6,22,6],[912,66,9,27,6],[785,-257,9,7,5]])grove(X(x),Z(z),w,d,n);
  walk(873,-154,927,-154,slate);walk(927,-154,927,-72,slate);walk(927,-72,897,-72);
  walk(897,-72,897,19);walk(897,19,923,19);walk(923,19,923,123);walk(923,123,868,123);
  outbuilding(889,-155,39,16);outbuilding(859,124,39,16);
  bridge(X(774),Z(307),11.2,3,PI/2,1.2)
 }
 // A narrow channel runs behind the shrine towards the street outlet.
 pond(pathInGrid('M636 621 Q646 643 639 701 L636 1091 Q637 1129 676 1107 L718 1114 Q763 1100 758 1120 L755 1265 Q769 1284 772 1231 L768 1108 C762 1081 705 1101 689 1092 Q645 1109 645 1085 L646 700 Q656 642 636 621Z'));
 pond(pathInGrid('M719 1221 Q658 1231 682 1318 C692 1369 675 1406 675 1527 L688 1527 C680 1455 704 1383 692 1317 Q670 1245 719 1235Z'));
 bridge(X(704),Z(1105),12,6,0,1.34);
 for(let [x,z,w,d,n] of [[683,581,12,7,6],[867,629,20,4,7],[809,542,7,9,5],[928,350,4,53,9],[633,793,5,28,6],[664,1273,9,22,7],[633,1410,5,31,6]])grove(X(x),Z(z),w,d,n);
 for(const x of [622,700])for(const y of [1195,1344,1390,1454])plant(x,y,6.8,'pine')
}
function banana(x,z){
 for(let i=0;i<5;i++){
  let s=random(.76,1.23);
  local(x+random(-1.57,1.57),z+random(-1.57,1.57),i*1.53,()=>{
   rod([0,0,0],[0,3*s,0],.23,olive,.14);
   for(let j=0;j<8;j++)local(0,0,j*.78,()=>{
    let top=random(3.4,5.3)*s,d=random(1.65,2.7),c=pick([0x606b3e,0x8c9247,0x7c8c48]);
    const tip=u=>[u*d,2.7*s+u*(top-2.7*s-.68)+sin(PI*u)*.84,0];
    for(let i=0;i<7;i++){
     const a=i/7,b=(i+1)/7;
     rod(tip(a),tip(b),.033,0xada268,.03,4);
     for(const t of both){
      const edge=u=>add(tip(u),[.13,-.25,.39*t],sin(u*PI)**.65);
      poly(tip(a),tip(b),edge(b),edge(a),tint(c,i%2?1.03:.96));
      rod(tip(a),edge(min(1,a+.12)),.014,olive,.009,3)
     }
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
// Register the garden drawing without changing its aspect ratio.
function park(){
 const gx=u=>X(GX(u)),gz=v=>Z(GZ(v));
 const bed=(l,t,r,b,c)=>lot(GX(l),GZ(t),GX(r),GZ(b),c);
 const link=(x,y,u,v,c)=>gallery(gx(x),gz(y),gx(u),gz(v),c);
 const ridge=(x,y,r,h)=>crag(gx(x),gz(y),r,h);
 const sprig=(x,y,h,k)=>tree(gx(x),gz(y),h,k);
 const border=(x,y,u,v)=>fence(gx(x),gz(y),gx(u),gz(v),ivory,3.12);
 const aisle=(str,w=2.44)=>trail(gardenPath(str),w);
 const edge=[[545,1021],[210,1021],[210,291],[940,291],[940,1193],[720,1193],[720,1021],[605,1021]];
 for(let i=1;i<edge.length;i++)border(...edge[i-1],...edge[i]);
 // Stone paths meander around hills, two branches of water and the walled palace.
 aisle('M575 1020 C571 979 654 994 660 950 Q653 910 575 908 L575 821 C624 777 687 824 757 759 L798 724 C808 701 774 680 776 656 L936 656',3.24);
 aisle('M575 908 C524 891 504 930 469 962 L394 981 M368 866 L325 826 L301 806 Q287 758 337 714 L394 668 L429 608 L388 568');
 aisle('M573 812 C493 797 472 738 406 750 L377 781 L316 763 M393 790 L348 814 L331 876 Q305 912 276 920');
 aisle('M260 357 C260 405 326 416 380 418 L430 416 Q453 462 461 505 L441 616 Q443 680 478 695 L575 709 L575 653',3.07);
 aisle('M297 418 Q245 464 330 505 L310 587 Q309 618 353 624 M435 395 C465 344 489 399 617 393 L710 355 Q771 360 781 431 L717 518');
 aisle('M680 573 L719 538 L745 535 M775 664 Q799 626 868 639 L895 596 L876 471 M695 808 Q751 803 793 863 L902 890 L923 924 L897 1050 L843 1159 Q764 1143 748 1139 L734 1018 Q714 954 678 956');
 // North-west branch past the farm and across the southern waterside terraces.
 pond(gardenPath('M239 346 C300 333 292 348 342 352 Q362 355 352 407 C360 442 434 404 439 469 Q453 503 426 561 L420 620 C433 713 455 718 561 732 Q715 764 727 708 L738 670 C684 631 698 480 780 484 C811 472 833 517 860 457 Q889 407 899 291 L911 291 Q892 496 812 532 Q823 569 844 592 L817 636 L776 674 Q774 764 709 780 C622 834 482 774 450 747 L403 710 Q356 720 345 695 L355 664 C420 661 395 606 399 551 C427 428 373 468 341 427 C314 404 310 376 245 369Z'));
 pond(gardenPath('M237 354 Q209 413 243 478 Q253 490 233 556 C203 658 237 704 220 768 Q210 848 246 908 L216 956 L221 993 Q246 980 263 994 Q294 969 323 986 L347 952 Q315 929 342 882 C401 900 450 866 511 887 Q565 907 617 879 Q706 850 751 925 C813 990 881 951 940 988 L940 968 Q778 932 767 899 C755 839 662 839 630 830 Q581 842 539 822 Q519 810 494 846 Q460 854 403 839 C343 807 313 868 288 903 C226 889 267 789 299 755 Q344 729 335 679 L324 633 L303 655 Q330 700 261 741 Q218 704 255 631 L250 570 C267 535 306 467 251 440 Q225 400 254 357Z'));
 for(const [x,y] of [[749,588],[808,556],[542,754],[361,855],[855,958],[270,971],[331,377],[405,625]])lotus(gx(x),gz(y));
 for(const [x,y,l,w,a,h] of [[575,855,16,5.74,0,2.14],[490,856,13,2.9,0,1.3],[754,693,12.2,4.1,PI/2,1.54],[326,688,11,2.75,PI/2,1.24],[327,389,8.6,3.19,-.61,1.03],[413,609,9,2.85,PI/2,1.18],[249,752,9.3,3,PI/2,1.16],[896,966,10,2.9,-.16,1.23]])bridge(gx(x),gz(y),l,w,a,h);
 landmark('qin',5.29,5.29,{y:2.38,base:.38,open:true,rich:true,height:4.16,roofH:3.7,tile:teal,noStairs:true});
 // The main gate is west of the protruding southern garden residence.
 landmark('gate',10.86,4.7,{tile:teal,gate:true,height:4.13,roofH:2.87});
 ridge(568,958,7,6.6);ridge(520,976,4.8,4.3);ridge(623,949,4.7,4.66);
 // The palace faces the south. Jia Yin Hall and the audience hall share the tower's axis.
 bed(469,416,679,659,'#dbcca6');bed(556,450,594,698,'#eee2c0');
 border(469,417,679,417);
 for(const k of both){
  const x=574+k*104;
  border(x,418,x,653);border(x,653,575+k*38,653);
  link(x-k*8,424,x-k*8,646,teal);link(575,425,x-k*8,425,teal);
  for(const y of [465,579])outbuilding(GX(x-13*k),GZ(y),34,16,PI/2,slate);
  building(gx(x-k*13),gz(643),5.2,5.2,{tile:ochre,open:true,height:3.32,layers:2});
  sprig(575+k*57,495,6.13,'old');sprig(575+k*46,599,6.9,'pink')
 }
 landmark('palace',15.4,7.4,{rich:true,name:'顾恩思义',tile:ochre,height:4.84});
 landmark('tower',14,7.67,{rich:true,tile:ochre,layers:2,height:4.61});
 landmark('jia',11.63,5.2,{tile:teal});
 arch(gx(575),gz(709));
 // West of Qinfang Stream.
 const retreat=(id,w,tile,r=10.7,a=0)=>{
  const p=byId[id];local(p.x,p.z,a,()=>{
   wall(0,-5.79,2*r);for(const k of both){
    wall(k*r,1.7,15,PI/2);wall(k*(r/2+1.13),9.2,r-2.17)
   }
   moon(0,9.2);building(0,0,w,5.67,{tile,name:p.name,height:4.06});
   gallery(-r+1.95,-2,-r+1.95,8,gray);shrub(-4.5,6.3);shrub(4.5,6.4)
  })
 };
 retreat('xiao',11.21,teal,10.54,-.44);
 for(const p of [[357,922,2.41],[385,907,3.33],[431,913,3.2],[457,936,2.8],[437,981,1.72],[345,938,2.3]])bamboo(gx(p[0]),gz(p[1]),p[2]);
 sprig(368,970,6.38,'white');
 landmark('di',4.56,4.56,{open:true,tile:teal,base:1.1,noStairs:true,roofH:3.32});link(286,944,287,893);
 landmark('zi',8.4,5.75,{layers:2,tile:gray,height:3.74,a:.62});link(267,824,300,817);
 landmark('qiu',11.66,5.27,{tile:teal});link(386,798,351,784);sprig(468,806,6.4,'pink');
 landmark('ou',8.48,4.61,{tile:teal,noStairs:true,base:1.36,a:.08});
 link(360,681,330,692,teal);link(402,682,421,717,teal);
 bridge(gx(382),gz(645),9.3,2.32,0,.88);
 landmark('dao',10.2,5.38,{tile:0xf9cf93,a:.47,roofH:3.41,wall:0xe0c68e});
 local(gx(286),gz(601),.45,()=>{
  for(let j=0;j<4;j++){
   let z=j*1.49;
   box(0,.19,z,11.9,.37,1.4,0x95743b);
   for(let k=0;k<4;k++)box(0,.44,z-.54+k*.36,11.61,.46,.24,pick([0xb2a362,0xb1a25f,0xaba56d]))
  }
  for(let k=0;k<15;k++)box(-6+k*.86,.69,5.77,.12,1.4,.12,walnut);
  for(let t of [.39,1])box(0,t,5.77,12.7,.14,.12,walnut)
 });
 landmark('liao',8.59,4.35,{tile:gray});link(315,478,373,478,gray);
 retreat('bao',10.17,blue,9.5);
 ridge(380,391,2.7,4.4);ridge(438,392,2.88,4.92);sprig(440,343,6.02,'leaf');
 // East hill and lakeshore, temple and the secluded red court.
 landmark('ao',9.5,5.15,{tile:teal,noStairs:true,base:1.16});
 link(746,527,722,531,gray);
 ridge(571,345,8.38,6.85);
 landmark('tu',6.83,6.83,{open:true,rich:true,tile:ochre,y:4.32,roofH:4.18,noStairs:true});
 retreat('cui',10.86,gray,11.5,.06);
 building(gx(862),gz(710),10.29,4.76,{tile:gray});link(903,713,904,776);
 retreat('yi',14.5,ochre,14.5);
 sprig(794,1066,7.25,'pink');banana(gx(868),gz(1066));
 outbuilding(GX(831),GZ(1137),32,15,0,blue);link(781,1099,781,1140);link(878,1098,875,1144);
 for(const p of [[264,325,6.5,6.15],[492,335,8,6.16],[643,346,7.41,6.2],[773,366,9.16,10.2],[831,388,6.45,7.32],[883,556,4.7,6.3],[868,606,4.21,6.98],[701,885,7.12,5.54],[775,920,4.9,5.6],[435,716,3.11,3.74],[460,986,4.4,3.3]])ridge(...p);
 for(const [x,y,w,d,n] of [[273,309,15,3,6],[304,442,12,10,6],[369,461,8,5,4],[311,669,6,7,5],[358,752,9,8,5],[471,824,3,5,3],[269,724,4,4,3],[330,973,7,6,6],[438,875,9,5,6],[506,925,8,3,4],[486,383,7,4,5],[622,319,10,5,7],[727,421,11,6,9],[877,370,5,13,6],[917,530,3,21,6],[879,614,12,5,7],[855,766,10,3,5],[849,891,17,6,10],[914,848,4,22,9],[757,1125,5,17,7],[853,1172,20,4,9],[921,1084,4,22,10],[714,637,5,6,5],[642,811,7,3,5],[255,516,4,12,6]]){
  grove(gx(x),gz(y),w,d,n,['leaf','old','pink','white','leaf','pine'],4.63,7.96)
 }
}
function buildWorld(){
 resetMesh();positionSites(state.early);landscape();servantsAndRear();
 frontages();rongHouse();ningHouse();eastGarden();
 if(state.early)oldEastCourt();else park();
 attendants()
}
