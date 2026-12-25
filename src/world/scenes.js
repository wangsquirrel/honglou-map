// Local maps are painted once, then sampled at the camera's position.
const margin=370,localW=1600,localH=1080;
function paintSheet(id){
 const canvas=document.createElement('canvas'),d=1.5;
 canvas.width=(localW+margin*2)*d;canvas.height=(localH+margin*2)*d;
 const c=canvas.getContext('2d',{alpha:false});
 c.scale(d,d);c.translate(margin,margin);
 const heavenly=id==='dream',order=['jing','nan','yang','su','dream','county'];
 const {rn,one,box,line,form,stroke,oval,wash,sprig,crag,vapor,pine,grove,will,boat,bridge,hall,gate,pagoda,landmark}=brush(c,order.indexOf(id));
 const turf='#dfc88e',land='#e9d7ac',moss='#7d875c',sand='#eddfbd',jade='#90ad9e';
 const left=-margin,right=1600+margin,top=-margin,bottom=1080+margin;
 box(left,top,canvas.width,canvas.height,heavenly?'#f3e6c5':land);
 for(let j=0;j<180;j++)wash(rn(left,right),rn(top,bottom),rn(80,340),rn(38,220),one(['#ae8c4130','#fff7db87','#a4a36d4a']));
 function mountains(x,y,w,h,n,strength=.63){
  for(let i=0;i<n;i++){
   const xp=x+rn(-.5,.5)*w,yp=y+rn(-.18,.12)*h;
   crag(xp,yp,rn(70,187),rn(.41,1.18)*h,one(['#5e806e','#4d736a','#847753','#677c53']),strength,i%2===0);
   if(i%2)grove(xp,yp,44,rn(15,33),6)
  }
 }
 function curve(p,width,color){c.lineWidth=width;c.strokeStyle=color;c.stroke(p)}
 function route(d,w=9){
  const p=new Path2D(d);curve(p,w+2,'#997749ae');curve(p,w,'#f6e7bf');curve(p,.8,'#b398635c')
 }
 function waves(x,y,w,h){
  for(let i=0;i<w*h/134;i++){
   const a=rn(x,x+w),b=rn(y,y+h);
   line(one(['#e3deb392','#486e6866','#fdf5cd8c']),rn(.6,1.35),a,b,a+6,b-.85,a+rn(11,32),b)
  }
 }
 function river(d,w){
  // Broader rivers have irregular banks. Use the tangent to each bend to
  // displace the two shores independently and clip the water lines to them.
  const arc=document.createElementNS('http://www.w3.org/2000/svg','path');
  arc.setAttribute('d',d);
  const length=arc.getTotalLength(),sides=[[],[]];
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(let i=0;i<=length+5;i+=5){
   const p=arc.getPointAtLength(i),a=arc.getPointAtLength(Math.max(0,i-6)),z=arc.getPointAtLength(i+6);
   const angle=Math.atan2(z.y-a.y,z.x-a.x);
   for(const sign of [-1,1]){
    const spread=w*(.49+.044*Math.cos(i/14+sign)+.089*Math.sin(i/48+sign)+rn(-.028,.028))*sign;
    const x=p.x-Math.sin(angle)*spread,y=p.y+Math.cos(angle)*spread;
    l=Math.min(l,x);t=Math.min(t,y);r=Math.max(x,r);b=Math.max(b,y);
    sides[(sign+1)/2].push([x,y])
   }
  }
  const path=new Path2D();
  for(const [x,y] of sides[0].concat(sides[1].reverse()))path.lineTo(x,y);
  path.closePath();curve(path,6,'#64724777');curve(path,3,'#f1dfb7');
  c.fillStyle=jade;c.fill(path);curve(path,1,'#687451');
  c.save();c.clip(path);waves(l,t,r-l,b-t);c.restore()
 }
 function pond(d,x,y,w,h){
  const path=new Path2D(d);curve(path,16,'#76814e4a');curve(path,6,'#847b4e');curve(path,4,'#ead69e');
  c.fillStyle=jade;c.fill(path);c.save();c.clip(path);waves(x,y,w,h);c.restore()
 }
 function villages(x,y,w,h,count){
  for(let i=0;i<count;i++){
   const xp=rn(x,x+w),yp=rn(y,y+h);
   wash(xp,yp,57,23,'#8384484c');
   if(i%3===0)grove(xp,yp,28,rn(16,33),7);
   else{
    const z=rn(.58,1.2);
    sprig(xp,yp,z,z,()=>{
     hall(0,0,32,12,false,false,true);
     hall(20,5,24,9,false,false,true);
     pine(-13,3,18)
    })
   }
  }
 }
 function wall(d,axes,blocks,fill='#dbbf8a'){
  const path=new Path2D(d);
  c.save();c.clip(path);c.fillStyle=fill;c.fillRect(0,0,1600,1080);
  for(let i=0;i<67;i++)wash(rn(160,1480),rn(210,1000),rn(30,230),rn(26,135),one(['#fcf3d0a3','#90885b77','#f7dcad9c']));
  const [x,y,w,h,n]=blocks;
  for(let i=0;i<n;i++){
   const a=rn(x,x+w),b=rn(y,y+h);
   const ww=rn(23,65),hh=rn(19,43);
   box(a,b,ww,hh,one(['#c5a37057','#a0a26652','#ecd7ac9e']),'#8f74494a',.85);
   if(i%4)hall(a+ww*.5,b+hh*.54,Math.min(38,ww*.85),rn(6,11),false,false,true);
   else grove(a+ww*.5,b+hh*.5,ww*.43,17,5);
  }
  axes.forEach(d=>route(d,11));c.restore();
  c.save();c.translate(1,8);curve(path,13,'#635338c7');c.restore();
  curve(path,14,'#635230');curve(path,11,'#cfb586');curve(path,6,'#b7a179');
  c.save();c.setLineDash([4,4]);curve(path,7,'#605a49');curve(path,5,'#d8c899');c.restore()
 }
 function anchors(){
  for(const [name,x,y,k,level] of [...sheets[id]].sort((a,b)=>a[2]-b[2])){
   if(k==='lane'||k==='story')continue;
   const factor=(heavenly?1.32:level===0?1.22:level===1?.91:.68)*Math.sqrt(vertical());
   if(k==='willow')will(x,y,56);
   else if(k==='grove')grove(x,y,51,48,19);
   else if(k==='cliff')mountains(x,y,80,73,4);
   else{
    wash(x,y,87*factor,36*factor,'#efe3bc');
    sprig(x,y,factor,factor/vertical(),()=>landmark(k,0,0,10))
   }
  }
 }
 for(let i=0;i<290;i++){
  const x=rn(left,right),y=rn(top,bottom),w=rn(30,112),h=rn(12,44);
  if(!heavenly)for(let n=0;n<5;n++){
   const a=x-n*3,b=y+n*h/5;
   line('#99855055',.86,a,b,a+w*.6,b-3,a+w,b+1)
  }
  if(i%4===0&&!heavenly)grove(x,y,w*.5,18,6)
 }
 mountains(810,61,2310,207,26,.35);
 for(let i=0;i<21;i++)vapor(rn(left,right),rn(-29,107),rn(130,330),rn(8,28),.68);
 if(id==='jing'){
  mountains(178,357,410,211,17);mountains(1324,271,440,155,11);
  mountains(1477,802,390,197,11,.43);mountains(160,992,550,152,13);
  villages(60,475,245,262,9);villages(1220,276,200,316,7);
  river('M-390 156 Q420 200 784 110 C962 65 1057 94 1240 135 S1568 266 1990 128',34);
  river('M-400 960 C150 905 192 1006 470 1030 S722 883 998 849 S1300 947 1980 871',62);
  river('M1515 203 Q1189 344 1239 581 T1042 853',24);
  for(const r of ['M800 -350L798 240','M-390 449Q261 414 377 495','M1176 478 L1399 437 L1980 403','M782 744C596 761 461 801 373 845L226 1390','M374 856 L583 915','M1020 749 Q1080 814 1085 859'])route(r,12);
  wall('M401 221 L1184 221 L1184 741 L377 741 L377 295 Z',
   ['M798 211L800 739','M380 501L688 503L688 568','M481 254L481 713','M557 713L555 488','M561 572L800 572','M919 741L917 477L1175 478','M463 651L1184 651','M637 235L638 461','M1025 220L1027 500'],[380,242,760,470,129]);
  box(743,264,238,160,'#dbb885','#984c2d',5);box(758,276,207,134,'#ecd29d','#994529',1.4);
  hall(861,302,70,21,true);hall(797,359,38,13,true);hall(939,360,38,13,true);
  box(602,483,176,87,'#e8d3a4','#725940',2);line('#84603a',2,700,482,700,566);
  for(let i=0;i<6;i++)hall(623+i*26,510,21,8,false,false,true);
  gate(808,742,43);gate(1184,468,33);boat(1316,887,.98);
 }else if(id==='nan'){
  river('M-160 1530 Q231 972 192 738 C167 500 123 279 537 97 Q796 -13 910 -380',149);
  river('M427 158 L388 9 Q330 -160 421 -380',56);
  mountains(1281,353,470,243,21);mountains(1230,796,369,112,8);
  mountains(449,335,216,125,8);villages(1130,858,292,100,7);
  wall('M498 194 L648 222 L691 342 L806 321 L953 297 L1113 312 L1203 468 L1176 587 L1267 697 L1153 766 L990 795 L894 874 L747 893 L571 838 L481 762 L471 597 L412 514 L458 433 L434 325 Z',
    ['M567 202L574 440 L560 713 L711 844','M435 512 L1081 523 L1204 492','M879 309 L863 825','M654 660L1112 702','M719 424 L714 731','M520 732L859 748'],[427,243,782,566,124]);
  pond('M724 229C666 135 778 111 858 126 Q890 91 959 129T1010 224Q919 297 815 265T724 229Z',680,96,370,172);
  pond('M318 653 C291 585 350 529 418 592 Q452 667 398 719 Q333 744 318 653Z',300,540,150,186);
  river('M1930 1044 Q1497 800 1215 759 T951 802 Q876 835 744 796 T506 726 Q435 523 185 482',25);
  river('M951 805 Q746 1060 474 840 Q380 778 292 874 L183 919',19);
  bridge(715,788,61);bridge(956,812,61);gate(715,881,50);
  boat(209,752,1.46);boat(325,248,1.13);boat(220,349,1.26);pagoda(1109,517,.98);
 }else if(id==='yang'){
  mountains(627,211,1030,124,23,.45);villages(231,286,447,158,8);
  river('M804 -391 Q1069 242 1150 254 C1327 336 1054 549 1104 671 S939 841 910 972',72);
  river('M-400 906 Q523 875 813 948 T2010 905',143);
  pond('M359 345 Q423 353 440 415 T526 438 Q616 492 524 544 T462 627 Q420 710 345 634 T389 508 Q438 462 359 345Z',300,350,260,370);
  river('M455 630 Q454 776 696 810 L1021 808',31);
  route('M630 428Q523 335 460 289L192 284L-400 316',11);
  villages(1298,510,234,200,12);mountains(1440,376,288,135,9,.48);
  wall('M596 401L835 371 L995 354L1090 436L1044 658L985 768 L755 761L576 690Z',
   ['M585 533L1100 502','M659 408L737 758','M869 366L873 760','M604 652 L1072 620'],[571,362,491,361,62]);
  river('M452 523 Q604 574 789 603 T1111 598',21);
  bridge(700,575,54);bridge(905,608,52);gate(1046,649,44);
  for(let j=0;j<7;j++)will(559+j*8,438+j*46,42);
  boat(1127,383,1.03);boat(995,952,1.5);boat(471,914,1);
  pagoda(867,682,.81);
 }else if(id==='su'){
  mountains(234,256,315,115,12);mountains(1381,276,317,176,13,.53);
  pond('M-400 870 Q324 758 466 903C567 1001 643 990 734 1460 L-400 1460 Z',-42,793,686,682);
  river('M930 -400 Q430 225 660 431 T522 908 Q438 1026 749 1460',52);
  river('M34 -430 C-19 202 337 229 676 429',38);
  river('M669 436 L793 224 L1186 265 L1214 655 L1117 842 L676 796 Z',41);
  wall('M696 444 L813 252 L1163 286 L1188 655L1102 815L711 773Z',
   ['M743 459L1146 486','M735 588L1160 608','M818 269L835 786','M1007 272 L1016 812'],[704,281,443,505,65]);
  for(const x of [779,895,1074]){
   river('M'+x+' 321 l13 481',15);
   for(const y of [457,570,703])bridge(x+7,y+6,31)
  }
  river('M680 477 L853 490 L1202 519 Q1303 607 2010 626',23);
  river('M671 733 Q851 662 1201 732',18);
  route('M-398 415 Q467 406 680 451 M485 424 L472 564L508 731 M470 579 L314 573',15);
  villages(1326,644,213,129,10);grove(1317,757,56,37,14);
  bridge(669,447,81);bridge(640,705,66);gate(976,799,44);
  for(let i=0;i<11;i++)will(366+i*23,297+i*10,41);
  villages(229,467,162,191,7);boat(826,709,.8);boat(393,982,1.42);
 }else if(id==='county'){
  mountains(554,288,883,185,19);mountains(1398,500,316,175,9);
  river('M-402 846 Q330 631 690 772 T1250 736 Q1662 616 2000 932',60);
  route('M-390 632 L106 593 Q311 546 488 545 L1150 545',14);
  wall('M476 313 L1037 320 L1164 405 L1129 686 L457 676 Z',
    ['M474 528 L1139 534','M702 313 L699 700','M834 530 L867 704'],[469,334,633,322,69]);
  gate(464,538,50);gate(867,687,47);bridge(853,806,88);
  villages(147,349,272,152,11);villages(954,922,393,116,10);boat(543,725,1.14);
 }else{
  wash(760,414,1400,805,'#b0bf986b');oval(776,133,40,40/vertical(),'#d7784588');
  mountains(275,357,380,236,13,.76);mountains(1317,346,350,198,11);
  river('M895 -360 C1702 124 1759 175 1236 224 Q999 279 1228 352 Q1489 440 1979 356',38);
  mountains(950,822,860,252,19,.45);mountains(117,840,296,250,12,.76);
  pond('M-390 750 Q170 901 264 755 Q423 760 546 858 T896 865 Q1061 771 1207 875 T2080 758 L2080 1480 L-390 1480Z',-391,767,2398,740);
  for(let j=0;j<48;j++)vapor(rn(-91,1744),rn(250,914),rn(100,302),rn(9,48),.98);
  route('M458 724 Q538 714 609 594 Q664 500 815 520 Q976 582 1040 639 Q1177 681 1210 777',8);
  for(let j=0;j<8;j++)grove(645+j*52,526+Math.sin(j)*56,24,26,6);
  for(let j=0;j<7;j++)vapor(rn(207,1481),rn(851,994),230,29,.87)
 }
 anchors();
 for(let i=0;i<46;i++){
  const x=rn(left,right),y=rn(top,bottom);
  if(x<120||x>1440||y<50||y>989)vapor(x,y,rn(87,389),rn(7,23),.68)
 }
 return canvas
}
