// Small painted surfaces shared by WebGL and the software renderer. The first
// four cells are roof tile, lattice, a painted architrave and a carved panel.
// The other cells hold sprays of leaves, needles, flowers and rock textures.
const pigments=surface(1024);
function paintPigments(){
 const s=pigments,old=seed;
 seed=317;
 const outline='#49372a';
 const dab=(x,y,w,h,col)=>{s.fillStyle=col;s.fillRect(x,y,w,h)};
 function rule(x,y,u,v,col=outline,w=1){
  s.strokeStyle=col;s.lineWidth=w;s.beginPath();s.moveTo(x,y);s.lineTo(u,v);s.stroke()
 }
 function border(x,y,w,h,col=outline,t=1){
  s.strokeStyle=col;s.lineWidth=t;s.strokeRect(x,y,w,h)
 }
 function cell(i,paint){
  s.save();s.translate(i%4*256,floor(i/4)*256);s.beginPath();s.rect(0,0,256,256);s.clip();paint();s.restore()
 }
 cell(0,()=>{
  dab(0,0,256,256,'#968877');
  for(let i=0;i<8;i++){
   const x=i*32;
   for(let y=-32;y<256;y+=32){
    const c=pick(['#a89982','#97897a','#998a78','#a29986','#9f907f']);
    dab(x,y,32,32,c);s.strokeStyle='#675641';s.lineWidth=1.6;
    s.beginPath();s.moveTo(x,y+29);s.quadraticCurveTo(x+18,y+36,x+32,y+29);s.stroke();
    for(let j=0;j<8;j++){
     const a=x+random(6,27);
     rule(a,y+3,a+.4,y+29,pick(['#593d2538','#fbd8a849']),random(.5,1.4))
    }
   }
   dab(x,0,4.4,256,'#4a392f');dab(x+4,0,4,256,'#baa78d');dab(x+8,0,1.6,256,'#6f5e50');
   dab(x+10,0,3.5,256,'#70574775');
   for(let j=0;j<8;j++)rule(x,j*32+9,x+9,j*32+8,'#514334',1.5)
  }
 });
 cell(1,()=>{
  dab(0,0,256,256,'#664130');
  dab(9,6,238,244,'#be9467');dab(14,11,228,234,'#e2c799');
  for(let x=14;x<=242;x+=38)rule(x,11,x,245,outline,6);
  for(let y=11;y<=245;y+=26)rule(14,y,242,y,outline,4.4);
  for(let x=14;x<242;x+=38)for(let y=11;y<245;y+=26){
   border(x+9,y+5,20,16,'#754636',2.8);
   rule(x+19,y,x+19,y+5,outline,2);rule(x+19,y+21,x+19,y+26,outline,2)
  }
  border(4,3,248,250,'#3d2b22',4)
 });
 cell(2,()=>{
  dab(0,0,256,256,'#465e55');
  for(let y of [4,240])dab(0,y,256,9,'#b1895d');
  border(8,26,240,204,'#362f28',7);border(13,32,230,192,'#cd9d69',3);
  for(let k of both)for(let i=0;i<4;i++){
   let x=128+k*(29+21*i),y=i%2?102:148;
   s.beginPath();s.ellipse(x,y,12,32,k*.53,0,tau);
   s.fillStyle=i%2?'#927b52':'#748573';s.fill();s.strokeStyle='#c3a06d';s.lineWidth=3;s.stroke()
  }
  s.save();s.translate(128,128);s.scale(.45,1);s.rotate(PI/4);
  dab(-48,-48,96,96,'#97573d');border(-50,-50,100,100,'#eed19b',6);
  border(-35,-35,70,70,'#ce975d',4);s.restore()
 });
 cell(3,()=>{
  dab(0,0,256,256,'#92503b');border(3,6,250,244,'#422e24',7);
  for(let x=10;x<250;x+=60){
   border(x,20,55,215,'#573326',6);border(x+4,26,47,203,'#ce90663b',4);
   border(x+7,37,41,181,'#aa7750',3);
   for(let y of [58,198])border(x+18,y-10,18,20,'#562e20',2)
  }
 });
 for(let i=0;i<6;i++)cell(4+i,()=>{
  const pine=i===0||i===4,bloom=i===2||i===3;
  const shades=[
   ['#39463b','#475644','#55634d','#7c804f','#687453'],
   ['#686b3f','#87864e','#a39e61','#727943','#909555'],
   ['#d58f72','#f1b394','#c57d68','#ecc2a8','#de9c80'],
   ['#f5e6c9','#faf2d9','#d7bea2','#fff1dc','#fff7e5'],
   ['#3d584e','#566450','#5b6d51','#877c4a','#50614e'],
   ['#927e40','#827542','#b69e58','#988747','#9b914e']
  ][i];
  s.lineCap='round';
  const twig=(x,y,l,a,n)=>{
   const nx=x+l*cos(a),ny=y+l*sin(a);
   s.beginPath();s.moveTo(x,y);s.quadraticCurveTo((x+nx)*.5+random(-6,6),(y+ny)*.5+random(-6,6),nx,ny);
   s.lineWidth=n*1.0+.95;s.strokeStyle='#503827';s.stroke();
   if(n){
    twig(nx,ny,l*.66,a-random(.22,1),n-1);
    twig(nx,ny,l*.7,a+random(.25,.84),n-1)
   }else{
    const leafColor=pick(shades);
    if(pine){
     for(let j=0;j<46;j++){
      const t=a+random(-1.85,1.85),r=random(9,27);
      rule(nx,ny,nx+cos(t)*r,ny+sin(t)*r,j%3?pick(shades):'#354033',random(.8,2.3))
     }
    }else if(bloom){
     for(let j=0;j<5;j++){
      const t=j*tau/5+a;
      s.beginPath();s.ellipse(nx+cos(t)*5.5,ny+sin(t)*6,random(7,12),random(4.6,6),t,0,tau);
      s.fillStyle=pick(shades);s.fill();s.strokeStyle='#7b503d';s.lineWidth=1.25;s.stroke()
     }
     dab(nx-1.5,ny-1,3,3,'#915d27')
    }else for(let j=0;j<6;j++){
     const t=a+random(-1.86,1.86),r=random(5,19);
     s.beginPath();s.ellipse(nx+cos(t)*r,ny+sin(t)*r,random(7,14),random(3.7,7),t,0,tau);
     s.fillStyle=j%2?pick(shades):leafColor;s.fill();s.lineWidth=1.3;s.strokeStyle='#43432c';s.stroke()
    }
   }
  };
  for(let j=0;j<(bloom?5:11);j++)twig(128,128,random(20,39),j*2.4,3)
 });
 // Small fans of tapering, double-curved bamboo leaves, in three ink washes.
 for(let i=0;i<3;i++)cell(10+i,()=>{
  const hue=[['#424b32','#515c39','#616f4b'],['#576242','#78804c','#7c8a55'],['#465d46','#607253','#6f7a48']][i];
  for(let j=0;j<9;j++){
   const a=j*.7+random(-.2,.2),r=random(40,83),x=128+cos(a)*r,y=128+sin(a)*r;
   rule(128,128,x,y,'#4f452a',2);
   for(let n=0;n<6;n++){
    const t=mix(.39,1,n/5),b=a+(n%2?-1:1)*random(.31,1.36);
    s.save();s.translate(mix(128,x,t),mix(128,y,t));s.rotate(b);
    const l=random(31,66),w=random(5,11);
    s.beginPath();s.moveTo(0,0);s.quadraticCurveTo(l*.3,-w,l,w*.87);
    s.quadraticCurveTo(l*.28,w,0,0);s.fillStyle=pick(hue);s.fill();
    s.strokeStyle='#383323';s.lineWidth=1.05;s.stroke();
    rule(0,0,l*.74,w*.28,'#cdc37a7d',.9);s.restore()
   }
  }
 });
 // Broken strokes on the faces of the garden rocks.
 cell(13,()=>{
  dab(0,0,256,256,'#ece5dc');
  for(let i=0;i<38;i++){
   let x=random(-40,300),y=rand()*238;
   for(let j=0;j<5;j++){
    const u=x+random(-5,17),v=y+random(3,33);
    rule(x,y,u,v,j===0?'#4b413897':'#76644964',random(.9,3.3));
    rule(x+2,y,u+2,v,'#ffffff84',2.45);
    x=u;y=v
   }
  }
  for(let i=0;i<120;i++)dab(rand()*256,rand()*256,random(2,8),random(1,3),'#60553752');
  border(1,1,254,254,'#61473184',5)
 });
 seed=old
}
// Generate a seamless, irregular warp and weft once. Its size stays constant
// in screen space as if the scene were painted onto one piece of silk.
function silkWeave(){
 const s=surface(384),im=s.createImageData(384,384),old=seed;
 seed=988;
 const warp=Array.from({length:384},(_,i)=>random(-9,9)+[0,8,-9,1][i%4]);
 for(let y=0;y<384;y++){
  let row=random(-10,10)+[0,12,-8][y%3];
  for(let x=0;x<384;x++){
   const j=(y*384+x)*4,d=rand()+rand()+rand()-1.5;
   im.data[j]=70;im.data[j+1]=43;im.data[j+2]=17;
   im.data[j+3]=max(0,23+warp[x]+row+d*33)
  }
 }
 s.putImageData(im,0,0);
 for(let i=0;i<1500;i++){
  s.fillStyle=pick(['#45240c1b','#fff8d336','#502e1011']);
  s.fillRect(rand()*384,rand()*384,random(.3,5.3),random(.3,1.45))
 }
 document.documentElement.style.setProperty('--silk','url("'+s.canvas.toDataURL()+'")');
 seed=old
}
