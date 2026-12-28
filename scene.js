const aqua='#7effea',cream='#ffefce',gold='#ffd082',ink='#041823',white='#efffff',dim='#b9e2e5',red='#ff886e',tau=Math.PI*2;
const palette=[
 ['#49ffdf','#00bdad','#016176','#00283e'],
 ['#ff887b','#f34566','#9b1655','#350a39'],
 ['#ffda51','#ffa316','#bf5620','#441e31'],
 ['#d4a0ff','#a05aff','#4931b4','#230e61'],
 ['#7abbff','#3a80ff','#2148c3','#061950'],
 ['#fff8cc','#f9d7ab','#b27461','#532e2b']
];
let buttons=[],dust=[],spheres=[],w,h,bx,by,compact,scale,hover='',time=0;
function line(x,y,a,b,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function disc(x,y,r,fill,stroke,width=1){
 c.beginPath();c.arc(x,y,r,0,tau);
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function rect(x,y,a,b,fill,stroke,r=0,width=1){
 c.beginPath();c.roundRect(x,y,a,b,r);
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function ring(x,y,r,a,b,color,width=1){c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function path(d,fill,stroke,width=1){
 const p=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function label(t,x,y,size,color=white,align='center',serif=false,max=2000){
 c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
 c.font=(serif?'':'600 ')+size+'px '+(serif?'Georgia,serif':'Space,Arial,sans-serif');
 c.fillText(t,x,y,max);
}
function stops(g,...colors){
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function glow(x,y,r,f){disc(x,y,r,stops(c.createRadialGradient(x,y,0,x,y,r),f,f.slice(0,7)+'00'))}
function star(x,y,r,f=gold){c.save();c.translate(x,y);c.scale(r/10,r/10);path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',f);c.restore()}
const marks=[
 'M0 -11L9 0L0 11L-9 0Z M0 -5L-4 0L0 5L4 0Z',
 'M-10 -5Q0 -14 10 -5L9 3L0 10L-9 3Z M0 4L5 0L5 -3Q0 -6 -5 -3L-5 0Z',
 'M0 -11L11 8H-11Z M0 -3L-3.5 4H3.5Z',
 'M-4 -10L0 -5L4 -10L10 -4L5 0L10 4L4 10L0 5L-4 10L-10 4L-5 0L-10 -4Z',
 'M-11 0Q0 -16 11 0Q0 16 -11 0Z M-4 0A4 4 0 1 0 4 0A4 4 0 1 0 -4 0',
 'M0 -15L4 -5L13 -8L8 0L13 8L4 5L0 15L-4 5L-13 8L-8 0L-13 -8L-4 -5Z'
];
function createSprites(){
 const main=c;
 spheres=palette.map(([hi,mid,dark,deep],i)=>{
  const sprite=document.createElement('canvas');sprite.width=sprite.height=160;
  c=sprite.getContext('2d');c.scale(3,3);c.translate(26,26);
  disc(.1,1.3,23.7,'#010813a8');
  disc(0,0,22.75,stops(c.createRadialGradient(-7,-8,0,0,0,23),hi,mid,dark,deep,mid),hi,1.2);
  disc(0,0,20,null,deep+'7f',1.2);
  glow(4,11,15,hi+'df');
  ring(0,0,19,.4,2.2,hi,2.1);
  c.save();c.rotate(-.63);c.scale(1,.58);
  disc(-1,-18,11,stops(c.createLinearGradient(0,-29,0,-8),'#ffffffd0','#ffffff00'));
  disc(-5,-24,3.8,'#ffffffea');
  c.restore();disc(11,-12,1.7,'#ffffffcf');
  c.translate(0,1.3);path(marks[i],deep+'95');c.translate(0,-1.3);
  path(marks[i],i===5?'#74371e':'#f7ffff');
  if(i===5){star(0,0,7,cream);ring(0,0,21,0,tau,gold,2)}
  return sprite;
 });
 c=main;
}
function bubble(k,x,y,r=R){
 if(k===undefined)return;
 const e=r*26/24;c.drawImage(spheres[k],x-e,y-e,e*160/78,e*160/78);
}
function action(key,text,x,y,a,b,fn){
 buttons.push({key,text,x,y,a,b,fn});return hover===key;
}
const clock=()=>reduced?0:time*.001;
// Grade the painting once on arrival. Four inks map the shadows, water,
// coral and specular light, keeping the detail of the original painting.
const depths=[
 null,
 ['#011c25','#006353','#64d8a4','#fffac8',.59],
 ['#130d1c','#632224','#db6330','#ffdd8f',.78],
 ['#101420','#4d4735','#bb8858','#fff5a2',.71],
 ['#030922','#0b3382','#268dd1','#8afaff',.74],
 ['#100921','#531437','#b83953','#ffac6f',.78],
 ['#061f35','#25548a','#72bfe5','#ecfffe',.83],
 ['#120d38','#492982','#d169c4','#ffcbeb',.81],
 ['#090920','#232043','#984134','#ff631e',.86],
 ['#161222','#6e492e','#e8a163','#fff19d',.72],
 ['#03122e','#1c2673','#736ce6','#65fcff',.82],
 ['#041028','#023d59','#3fccac','#c6fffd',.85],
 ['#04191f','#144831','#8eb834','#f8f273',.8],
 ['#040213','#211337','#76379b','#ff7246',.9]
];
let scenery=null,sceneKey='';
function painting(){
 const recipe=depths[s.level];
 if(!recipe)return bg;
 const key=s.level+'/'+bg.width;
 if(scenery&&sceneKey===key)return scenery;
 const image=document.createElement('canvas'),W=image.width=bg.width,H=image.height=bg.height;
 const d=image.getContext('2d',{willReadFrequently:true});
 d.drawImage(bg,0,0);
 try{
  const ramp=d.createLinearGradient(0,0,256,0);
  [0,.24,.53,1].forEach((q,i)=>ramp.addColorStop(q,recipe[i]));
  const px=d.getImageData(0,0,W,H),p=px.data;
  d.fillStyle=ramp;d.fillRect(0,0,256,1);
  const lut=d.getImageData(0,0,256,1).data,f=recipe[4];
  for(let i=0;i<p.length;i+=4){
   const j=((p[i]*65+p[i+1]*147+p[i+2]*44)>>8)*4;
   p[i]+=f*(lut[j]-p[i]);p[i+1]+=f*(lut[j+1]-p[i+1]);p[i+2]+=f*(lut[j+2]-p[i+2]);
  }
  d.putImageData(px,0,0);
 }catch{d.fillStyle=recipe[1]+'66';d.fillRect(0,0,W,H)}
 scenery=image;sceneKey=key;return image;
}
function leviathan(x,y,r,t,color){
 c.save();c.translate(x,y);c.rotate(-.08+.045*Math.sin(t*.6));c.scale(r,r);
 const dark='#050922';
 c.save();c.translate(-122,6);c.rotate(.27*Math.sin(t*1.8));
 path('M7 6Q-32 19 -79 62Q-63 25 -45 -2Q-85 -53 -83 -74Q-29 -19 6 -6Z',dark);c.restore();
 path('M-128 0Q-43 -17 -16 -37L-30 -72Q-6 -65 22 -41C113 -52 155 -8 134 16Q88 55 -9 36L-55 71L-30 29Q-71 10 -128 12Z',stops(c.createLinearGradient(0,-37,0,45),dark,'#07081c','#162537'));
 path('M-128 0Q-43 -17 -16 -37L-30 -72Q-6 -65 22 -41Q109 -49 138 -9',null,color+'86',1.8);
 path('M136 9Q104 18 70 11',null,dark,3);
 for(let i=0;i<8;i++){const x=85+6*i;path('M'+x+' 14l3 5l2 -6Z',color+'89')}
 glow(87,-11,19,color+'be');disc(87,-11,4,color);disc(88,-12,1.3,white);
 for(let j=0;j<13;j++)disc(44-j*11,-24+j*2.3,2.4-j*.12,color+'88');
 c.restore();
}
function spires(t,ice,obsidian){
 const tint=ice?'#7ceaff':'#ff6233';
 for(let i=0;i<18;i++){
  const n=i/17,x=w*n,y=ice?0:h;
  const length=(70+Math.sin(i*37)*40)*(1+Math.abs(n-.5)*2.1);
  c.save();c.translate(x,y);c.scale(1,ice?1:-1);c.rotate(.22*Math.cos(i));
  const size=28+13*Math.cos(i*41);
  c.scale(size/30,length/120);
  path('M-35 -30L-25 46L4 120L22 40L30 -30Z',stops(c.createLinearGradient(0,0,0,122),ice?'#062d47':'#100f23',ice?'#2a7394da':'#151529ed',tint+'c1'));
  path('M-23 42L4 120L-4 35L4 -30Z',ice?'#b9fdff54':obsidian?'#6443966f':'#a638315f');
  path('M4 120L22 40L30 -30',null,tint+'92',1.6);c.restore();
 }
 for(let i=0;i<64;i++){
  const q=(i*.382+t*(.034+.011*(i%4)))%1;
  const x=w*((i*.6727)%1)+14*Math.sin(i+t*2),y=h*(ice?q:1-q);
  const a=1+i%3*.65;
  if(i%4===0)glow(x,y,a*7,tint+'80');
  disc(x,y,a,ice?'#ceffffad':'#ff9b4dda');
 }
 if(!ice)for(const x of [w*.12,w*.89])glow(x,h-96,260,obsidian?'#ac59ff4c':'#ff590f77');
}
function reefScenery(t){
 const k=s.level;
 c.save();
 if(k===1||k===9||k===11){
  c.globalCompositeOperation='lighter';
  const col=k===1?'#99fdd4':k===9?'#ffba51':'#48ffba';
  for(let i=0;i<54;i++){
   const x=w*i/53,y=(k===11?180:60)+50*Math.sin(i*.22+t*.4)+23*Math.sin(i*.42+t*.59);
   const length=k===11?220:k===9?400:185;
   const shade=stops(c.createLinearGradient(0,y-length*.5,0,y+length*.5),col+'00',col+'1d',col+'00');
   const a=w*.026;
   c.beginPath();c.moveTo(x,y-length*.5);c.lineTo(x+a,y-length*.5);c.lineTo(x-a,y+length*.5);c.lineTo(x-a*2,y+length*.5);c.fillStyle=shade;c.fill();
  }
 }
 if(k===2||k===8||k===6||k===11)spires(t,k===6||k===11,k===8);
 if(k===3){
  for(const side of [-1,1]){
   c.save();c.translate(w*(side===1?.93:.05),-20);c.rotate(side*(.33+.025*Math.cos(t)));
   for(let j=0;j<15;j++){
    c.save();c.translate(0,j*26);c.scale(j%2?.42:1,1);
    rect(-10,0,20,36,null,'#0e171cdb',10,7);ring(0,10,9,3.2,5.6,'#dea35488',2);c.restore();
   }
   c.translate(0,380);c.rotate(-side*.48);
   path('M0 0V98 M-31 16H31 M-55 60Q-10 135 55 60M-55 60L-52 82M-55 60L-34 68M55 60L52 82M55 60L34 68',null,'#07111bd9',10);disc(0,-8,12,null,'#07111bd9',8);c.restore();
  }
 }
 if(k===4||k===10){
  c.globalCompositeOperation='lighter';
  for(let j=0;j<8;j++){
   const y=(j*137+52)%h;
   c.beginPath();
   for(let i=0;i<=36;i++){
    const x=w*i/36,phase=x*.008+j+t*.7;
    c.lineTo(x,y+47*Math.sin(phase)+13*Math.cos(i*.72+t));
   }
   c.lineWidth=j%3+1;c.strokeStyle=k===4?'#44e9ff23':'#817aff36';c.stroke();
  }
 }
 if(k===5||k===12||k===13){
  const n=k===12?3:1;
  for(let i=0;i<n;i++){
   const speed=k===13?24:47,r=k===13?2:k===12?.49+i*.13:1.24;
   const x=(t*speed+w*(k===13?.39:.35)+i*w*.35)%(w+640*r)-320*r;
   leviathan(x,h*(.27+i*.105)+30*Math.sin(t*.39+i),r,t+i,k===12?'#ccff55':'#ff7447');
  }
 }
 if(k===7||k===13){
  for(let i=0;i<7;i++){
   const y=h+80-(t*(6+i*2)+h*(i*.672+.55))%(h+205);
   medusa(w*(.05+.15*i)+24*Math.sin(t*.61+i),y,18+i%3*12,t+i,k===13);
  }
 }
 c.restore();
}
function shafts(t,depth){
 const distance=h*.68,y=-h*.07;
 c.save();c.globalCompositeOperation='lighter';
 const haze=stops(c.createLinearGradient(0,y,0,distance),'#acfffad4','#52fbff59','#55d4ec00');
 c.fillStyle=haze;
 for(let i=0;i<12;i++){
  const l=w*(.5+.022*(i-5.5)+.013*Math.sin(t*.41+i*5.7)),width=(i%3+1)*w*.009;
  const end=l+(l-w*.5)*3.3+h*.072*Math.cos(i*31.7+t*.27);
  c.globalAlpha=(.044+.025*Math.cos(i*1.6+t))*(1-.63*depth);
  c.beginPath();c.moveTo(l,y);c.lineTo(l+width,y);c.lineTo(end+width*2,distance);c.lineTo(end-width,distance);c.closePath();c.fill();
 }
 c.restore();
}
function shoal(t,depth){
 for(let bank=0;bank<2;bank++){
  const speed=bank?27:40,dir=bank?1:-1;
  const drift=(t*speed+w*(bank?.34:.27))%(w+422)-210;
  for(let i=0;i<12;i++){
   const z=5+(i*19)%7,phase=i*2.39+bank*5+t;
   const x=(bank?drift:w-drift)+i*13*dir+15*Math.sin(phase*.4);
   if(x<-15||x>w+15)continue;
   const y=h*(bank?.38:.19)+26*Math.cos(i*11)+17*Math.cos(phase*.68)-dir*(i-6)*4;
   c.save();c.translate(x,y);c.rotate(-.16+.1*Math.sin(phase));c.scale(dir*z,z);
   c.globalAlpha=.52-.14*depth;
   c.fillStyle='#001923';
   c.beginPath();c.moveTo(-.64,0);c.quadraticCurveTo(.26,-.63,1,0);c.quadraticCurveTo(.43,.58,-.64,0);
   const tail=-1.24+.19*Math.sin(phase*6);
   c.lineTo(tail,.29);c.lineTo(tail,-.29);c.closePath();c.fill();
   c.beginPath();c.moveTo(-.61,-.04);c.quadraticCurveTo(.3,-.67,.96,0);
   c.strokeStyle=depth>.5?'#56bef1':'#77e4d4';c.lineWidth=.066;c.stroke();
   c.restore();
  }
 }
}
function medusa(x,y,r,t,cold){
 c.save();c.translate(x,y);c.rotate(.29*Math.sin(t*.3));c.scale(r,r);
 const pulse=Math.sin(t*1.83),a=1+.09*pulse;
 const warm=cold?'#57e0ff':'#ffb068',veil=cold?'#236ac6':'#f05435';
 c.globalCompositeOperation='lighter';
 glow(0,-.27,1.58,warm+'19');
 for(let j=0;j<7;j++){
  const x=(j-3)*.204;
  c.beginPath();c.moveTo(x,0);
  for(let k=1;k<=12;k++){
   const v=k/12,y=v*(1.38+(j*19%5)*.24);
   c.lineTo(x+.24*v*Math.sin(t*2-y*4+j*.44)+.26*y*Math.sin(y-t*.77),y);
  }
  c.strokeStyle=warm+(j%2?'73':'4c');c.lineWidth=j%2?.014:.047;c.stroke();
 }
 c.scale(a,1-.08*pulse);c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-1,-1.23,1,-1.23,1,0);
 for(let i=0;i<6;i++)c.quadraticCurveTo(1-(i+.5)/3,.17,1-(i+1)/3,0);
 c.fillStyle=stops(c.createLinearGradient(0,-.94,0,.07),warm+'9d',veil+'43',warm+'ab');c.fill();
 c.strokeStyle=warm+'d4';c.lineWidth=.021;c.stroke();
 for(let i=-2;i<3;i++){c.beginPath();c.moveTo(.13*i,-.88);c.quadraticCurveTo(.38*i,-.62,.39*i,0);c.strokeStyle=warm+'64';c.stroke()}
 c.restore();
}
function backdrop(){
 const depth=s.level/(stages.length-1),t=clock();
 const ratio=Math.max(w/(bg.width||1),h/(bg.height||1))*(1+depth*.15);
 if(bg.width)c.drawImage(painting(),(w-bg.width*ratio)/2,(h-bg.height*ratio)/2,bg.width*ratio,bg.height*ratio);
 else rect(0,0,w,h,ink);
 shafts(t,depth);
 shoal(t,depth);
 reefScenery(t);
 if(!compact){
  for(let i=0;i<3;i++){
   const x=i===2?w-bx*.32:bx*(i?.33:.65),y=h+94-(t*(i?8:11)+h*(i===0?.85:i===1?.73:.53))%(h+282);
   medusa(x+33*Math.sin(t*.36+i),y,i===1?10:17,t+i*5,depth>.58||!i);
  }
 }
 rect(0,0,w,h,stops(c.createLinearGradient(0,0,0,h),'#000d18a0','#00101e00','#00101e05','#0009138a'));
 for(let i=0;i<76;i++){
  const y=h-((i*359.3+t*(8+i%5*6))%h),x=(i*878.13)%w+15*Math.sin(i+t*.9);
  if(i%11===0){
   const r=3+i%5;disc(x,y,r,'#a1fef614','#9bffed77',.8);ring(x,y,r*.79,3.8,4.7,'#e5ffffce',1.45);
  }else disc(x,y,1+i%3*.55,i%3?'#a1fef64a':null,'#9bffed55',.7);
 }
}
function seal(x,y,size,color){
 c.save();c.translate(x,y);c.scale(size/24,size/24);
 ring(0,0,20,-1.33,4.47,color,1.4);
 path('M0 -18C-17 -12 -18 13 -2 14C13 15 18 -6 5 -10C-6 -14 -15 5 -3 8C7 10 10 -4 2 -4C-3 -4 -4 3 0 3',null,color,2);
 star(0,-20,5,color);c.restore();
}
function brand(x,y){
 seal(x+22,y,23,gold);
 label('BRINEBOUND',x+55,y-(compact?11:4),compact?24:29,cream,'left',true);
 c.save();
 c.translate(x+55,y+(compact?17:28));
 c.font='italic 21px Georgia,serif';
 c.fillStyle=cream;c.shadowColor=ink;c.shadowBlur=5;
 const dedication='Un jeu pour Maman';
 c.fillText(dedication,0,0);
 c.translate(c.measureText(dedication).width+16,-1);
 // Draw the heart in red even on devices without a colour emoji font.
 path('M0 9C-2 7 -10 1 -10 -4C-10 -10 -3 -12 0 -6C3 -12 10 -10 10 -4C10 1 2 7 0 9Z','#ff525b');
 c.restore();
}
function menuIcons(x,y){
 const list=[['sound',meta.mute?'Activer le son':'Couper le son',soundToggle],['help','Comment jouer',()=>openPanel('help')],['pause','Pause et reliques',()=>openPanel('pause')]];
 for(let i=0;i<3;i++){
  let a=x+i*(compact?58:56),[key,text,fn]=list[i];
  const hot=!modal()&&action(key,text,a-26,y-27+(compact?by-154:0),52,54,fn),col=hot?aqua:cream;
  disc(a,y,22,'#061b27bf',hot?aqua:'#c0efeb66');
  c.save();c.translate(a,y);
  if(!i){path('M-11 -4H-7L-1 -10V10L-7 4H-11Z',col);
   if(meta.mute)path('M3 -4L11 4 M3 4L11 -4',null,col,2);else{ring(-2,0,8,-.81,.81,col,2);ring(-2,0,12,-.8,.8,col,2)}
  }else if(i===1)label('?',0,1,24,col);
  else{rect(-7,-8,5,16,col);rect(2,-8,5,16,col)}
  c.restore();
 }
}
function plate(x,y,width,title){
 label(title,x,y,15,aqua,'left');
 const a=c.measureText(title).width;
 line(x+a+16,y,x+width-9,y,'#bde7df77');star(x+width,y,5);
}
function score(n){return n.toLocaleString('fr-FR')}
function hud(){
 const [name,depth]=stages[s.level],center=bx+X;
 const tide=surge(s)?surge(s)-s.shots%surge(s):0,turns=tide+' tir'+(tide===1?'':'s');
 if(compact){
  const a=bx,b=bx+W;
  c.save();c.translate(0,by-154);
  brand(a,33);menuIcons(b-141,33);
  line(a,70,b,70,'#a6dbde67');
  label((s.level+1)+'/'+stages.length+'   '+name,a,97,23,cream,'left',false,243);
  label(objective(s),b,97,19,aqua,'right',false,W-253);
  label(score(s.points)+' pts',a,126,17,white,'left');
  pressureGauge(b-238,126,238);c.restore();
  label(surge(s)?'Courant dans '+turns:'Vise et relâche  •  Assemble 3 symboles',center,by+H+29,17,dim);
  return;
 }
 const side=Math.min(292,bx-64),left=bx-side-36,right=bx+W+36,top=472;
 brand(Math.max(28,left),44);menuIcons(Math.min(w-146,right+side-118),44);
 c.save();c.shadowColor='#00121d';c.shadowBlur=6;
 for(const x of [left,right])rect(x-18,top-52,side+36,310,stops(c.createLinearGradient(0,top-52,0,top+258),'#00132300','#001222d9','#001325cf','#001322c9','#00112300'),null,16);
 plate(left,top,side,'RÉCIF   '+String(s.level+1).padStart(2,'0')+'  /  '+stages.length);
 label(name,left,top+52,46,cream,'left',true,side);
 label(objective(s),left,top+100,20,white,'left',false,side);
 const step=(side-18)/(stages.length-1);
 for(let i=0;i<stages.length;i++){
  const x=left+9+i*step,y=top+142;
  if(i<stages.length-1)line(x,y,x+step,y,i<s.level?gold:'#6f9c9b');
  disc(x,y,i===s.level?5:3.3,i<=s.level?gold:ink,i<=s.level?gold:'#729da4');if(i===s.level){disc(x,y,8,null,gold);star(x,y,4,ink)}
 }
 label('− '+score(depth)+' m',left,top+188,18,dim,'left');
 if(surge(s))label('Courant • '+turns,left+side,top+188,15,gold,'right');
 plate(right,top,side,'SCORE');
 label(score(s.points),right,top+53,48,cream,'left');
 if(s.combo>1)label('Série '+s.combo,right+side,top+53,18,aqua,'right');
 label('Record   '+score(meta.best),right,top+99,17,dim,'left');
 pressureGauge(right,top+143,side);
 label('Reliques   '+s.relics.length,right,top+189,16,gold,'left');
 const perRow=Math.max(4,Math.floor((side-94)/23));
 for(let i=0;i<s.relics.length;i++)rune(s.relics[i],right+side-11-i%perRow*23,top+189+Math.floor(i/perRow)*22,9);
 c.restore();
 label('Vise et relâche pour tirer   •   Assemble au moins 3 symboles',center,h-22,16,dim);
}
function pressureGauge(x,y,a){
 label('Pression',x,y,17,dim,'left');
 const n=pressure(s),step=(a-89)/n;
 for(let i=0;i<n;i++)rect(x+89+i*step,y-6,step-4,12,i<s.miss?red:'#071e2b','#92b7b7',3);
}
function rune(k,x,y,r){
 c.save();c.translate(x,y);c.rotate(Math.PI/4);rect(-r*.7,-r*.7,r*1.4,r*1.4,ink,gold,r*.2,1.2);c.rotate(-Math.PI/4);
 c.scale(r*.05,r*.05);path(marks[k%6],k>=6?gold:aqua);
 if(k>=6)ring(0,0,14,0,tau,gold,1.4);
 c.restore();
}
// Keep the underlying match symbol readable on every special.
const rainbow=['#ff667d','#ffa532','#fff38b','#56ff9c','#4ce9ff','#9691ff','#fc7eff'];
function special(kind,x,y){
 const t=clock(),pulse=.5+.5*Math.sin(t*4.5+x*.03);
 c.save();c.translate(x,y);
 if(kind==='mine'){
  disc(0,0,20,null,'#551719',4);
  disc(0,0,20,null,'#ff9348',2);
  for(let i=0;i<8;i++){
   c.rotate(tau/8);
   path('M-5 -16L0 -25L5 -16Z','#ff622d','#571320',1.5);
   disc(0,-18,1.9,pulse>.5?'#fff5b6':'#ffaf62');
  }
 }else if(kind==='prism'){
  disc(0,0,19,'#052645c9','#130e30',6);
  c.save();c.rotate(t*1.3);
  for(let i=0;i<7;i++)ring(0,0,20,tau*i/7,tau*(i+1)/7+.015,rainbow[i],4.7);
  star(20,0,5,white);c.restore();
  path('M-11 -3L-6 -9H6L11 -3L0 10Z','#a0e9ff',white,1.65);
  path('M-10 -3H10L0 9Z','#ce7aea');path('M-4 -3L0 -9L4 -3L0 9Z','#fff2c0');
 }else if(kind==='jet'){
  for(const d of [-1,1]){
   c.save();c.scale(d,1);
   path('M9 -11L24 0L9 11L13 0Z','#c0ffff','#003545',2);
   path('M14 -10H20M14 10H20',null,'#81ffff',2.2);c.restore();
  }
  for(const y of [-17,17])line(-11,y,11,y,'#acffff',2);
 }else if(kind==='frost'){
  path('M-12 -20L11 -20L22 -8L21 11L9 21L-10 21L-22 8L-22 -8Z','#acf3ff58','#dffeff',2.2);
  path('M-20 8L-14 -7L-10 -19L-2 -12L7 -18L14 -7L21 -8L11 -20H-12L-22 -8Z M-18 10L-6 14L3 10L10 15L18 11L9 20H-10Z','#9ae1ffd0');
  star(13,-14,6,white);star(-14,12,4,'#e1fbff');
 }
 c.restore();
}
function featureEffect(p,u){
 c.save();c.translate(p.x,p.y);c.globalCompositeOperation='lighter';
 const e=1-(1-u)*(1-u),fade=(1-u)*(1-u);
 c.globalAlpha=fade;
 if(p.kind==='jet'){
  const end=W*e;
  for(const d of [-1,1]){
   c.save();c.scale(d,1);
   rect(0,-20,end,40,stops(c.createLinearGradient(0,-20,0,20),'#00c7f600','#30e1ffbf','#00c7f600'));
   line(0,0,end,0,white,6*(1-u));
   for(let j=0;j<6;j++){
    const r=(j%2?1:-1)*(3+j*2.7),v=end*(.4+j*.11);
    line(v*.4,r,v,r,'#82ffff',1.4);
   }
   c.restore();
  }
 }else if(p.kind==='frost'){
  glow(0,0,72,'#b3eeffa0');
  for(let j=0;j<11;j++){
   c.save();c.rotate(j*2.4);
   c.translate(0,18+e*(j%3*13+37));c.rotate(j+u*5);
   path('M-4 0L0 -12L5 0L1 7Z','#acefffcb','#f1feff',1.1);c.restore();
  }
 }else if(p.kind==='prism'){
  for(let j=0;j<7;j++){
   c.rotate(tau/7);const r=15+e*(63+j*3);
   ring(0,0,r,-.46,.46,rainbow[j],8*(1-u));star(r,0,9,rainbow[j]);
  }
 }else{
  glow(0,0,142,'#ff823fa8');
  ring(0,0,20+115*e,0,tau,'#ffb971',6*(1-u));
  for(let j=0;j<13;j++){
   c.rotate(tau/13);const r=30+e*(51+j%3*18);
   line(0,.41*r,0,r,'#ff9137',4*(1-u));disc(0,r,3.8,cream);
  }
 }
 c.restore();
}
function wake(dist,color){
 // Follow the true ray backwards so that the tail bends at each bank.
 c.save();c.globalCompositeOperation='lighter';
 for(let i=1;i<=16;i++){
  const z=dist-i*7;if(z<0)break;
  const a=flight.segments.find(v=>v.dist+v.length>=z);if(!a)continue;
  const x=a.x+a.vx*(z-a.dist),y=a.y+a.vy*(z-a.dist),q=1-i/17;
  c.globalAlpha=q*q*.17;disc(x,y,18*q,color);
  c.globalAlpha=q*.77;
  const off=(i%2?1:-1)*(12+i*.86);
  disc(x+a.vy*off,y-a.vx*off,1+i%3,null,'#d1ffff',1.1);
 }
 for(const a of flight.segments.slice(1)){
  const u=(dist-a.dist)/180;
  if(u>=0&&u<1){c.globalAlpha=1-u;disc(a.x,a.y,12+u*38,null,color,3);star(a.x,a.y,13,cream)}
 }
 c.restore();
}
function launcher(){
 const active=s.bomb?gold:palette[s.now][0],y=Y;
 glow(X,y,90,active+'4a');
 c.save();c.translate(X,y);c.rotate(angle);
 if(!reduced&&flight){
  const u=Math.min(1,(time-flight.t)/170);
  c.translate(0,10*Math.sin(u*Math.PI));
  glow(0,-69,44*(1-u)+.1,active+'98');
 }
 path('M-27 -20L-20 -66Q0 -77 20 -66L27 -20Z',stops(c.createLinearGradient(-24,0,24,0),'#030d17','#326876','#082531','#010913'),gold,2);
 rect(-23,-70,46,9,ink,gold,3,2);
 rect(-19,-67,38,3,active);
 path('M-9 -44L0 -55L9 -44',null,active,2);
 c.restore();
 disc(X,y,46,'#011420',gold,1.6);disc(X,y,38,'#113642',aqua);
 for(let i=0;i<40;i++){const a=i*tau/40;line(X+41*Math.sin(a),y+41*Math.cos(a),X+45*Math.sin(a),y+45*Math.cos(a),i%5?'#527984':gold,i%5?1:3)}
 if(!flight){
  if(s.bomb){disc(X,y,32,'#704631',gold,3);star(X,y,24,cream);glow(X,y,37,'#ffb8397f')}
  else bubble(s.now,X,y,34);
 }
 const left=91,right=W-91;
 const swapHot=!modal()&&action('swap','Échanger les deux bulles',bx+left-74,by+y-49,148,114,swap);
 const boomHot=!modal()&&action('bomb','Armer ou désarmer l’onde',bx+right-74,by+y-49,148,114,arm);
 disc(left,y-5,33,'#021926',swapHot?white:'#418e99',1.8);
 bubble(s.next,left,y-5,24);
 c.save();c.translate(left+43,y-5);path('M-4 -5H11L5 -11 M11 5H-4L2 11',null,swapHot?white:aqua,2.5);c.restore();
 label('Échanger'+(compact?'':'  X'),left,y+49,17,swapHot?white:dim);
 const full=s.charge>=cap(s),cc=full?gold:aqua;
 if(full){
  glow(right,y-5,57+6*Math.cos(clock()*4),'#ffaf3969');
  for(let j=0;j<3;j++){
   const a=clock()*1.7+j*tau/3;star(right+40*Math.cos(a),y-5+40*Math.sin(a),5,gold);
  }
 }
 disc(right,y-5,33,s.bomb?'#b36921':'#031721',boomHot?white:'#376677',1.8);
 if(s.charge)ring(right,y-5,33,-Math.PI/2,tau*s.charge/cap(s)-Math.PI/2,cc,4);
 star(right,y-5,16,cc);
 for(let i=0;i<4;i++)ring(right,y-5,20,.36+i*Math.PI/2,1.21+i*Math.PI/2,cc,2);
 label(s.bomb?'Désarmer':full?'Onde'+(compact?'':'  C'):'Onde  '+s.charge+'/'+cap(s),right,y+49,17,full?gold:dim);
}
function reef(){
 c.save();c.translate(bx,by);
 rect(-6,-6,W+12,H+12,'#00152370','#a7efe960',23,1.4);
 rect(-1,-1,W+2,H+2,stops(c.createLinearGradient(0,0,0,H),'#00162270','#00142555','#011421e8'),'#86daccaa',18,1.5);
 for(const a of [0,W]){for(let i=0;i<14;i++)line(a,i*V+34,a+(a? -5:5),i*V+34,'#a2dbdd73',1.4);star(a,16,6);star(a,H-16,6)}
 c.save();c.beginPath();c.roundRect(0,0,W,H,16);c.clip();
 const shift=Math.max(0,1-(time-downAt)/320),d=s.d-shift*shift;
 if(d>0){
  rect(0,0,W,d*V,'#071c2a99');
  line(0,6+d*V,W,6+d*V,gold,2);
  for(let i=0;i<11;i++)star(24+i*48,d*V+6,3);
 }
 const cells=positions(s),danger=cells.some(i=>py(i,s.d)>LINE-86);
 if(danger){
  c.save();c.globalAlpha=.68+.25*Math.sin(clock()*6);
  rect(0,LINE-54,W,54,stops(c.createLinearGradient(0,LINE-54,0,LINE),'#ff553300','#ff553355'));c.restore();
 }
 c.setLineDash([6,9]);line(5,LINE,W-5,LINE,danger?red:'#ffbc878a',danger?3:1.6);c.setLineDash([]);
 for(const a of [0,W]){c.save();c.translate(a,LINE);c.scale(a?-1:1,1);path('M0 -9L15 0L0 9Z',danger?red:gold);c.restore()}
 for(const j of cells)bubble(s.grid[j],px(j),py(j,d));
 for(const j of cells)if(s.features?.[j])special(s.features[j],px(j),py(j,d));
 const color=s.bomb?gold:palette[s.now][0];
 if(!flight&&s.state==='play'){
  const p=trace(s,angle),a=px(p.slot),b=py(p.slot,s.d);
  for(const seg of p.segments){
   const {x,y,vx,vy,length,dist}=seg;
   if(dist>0){glow(x,y,26,color+'90');star(x,y,10)}
   for(let l=(reduced?0:time/55)%21;l<length;l+=21)if(dist+l>76)disc(x+vx*l,y+vy*l,3.2,color);
  }
  c.save();c.globalAlpha=.4;if(s.bomb)star(a,b,16,cream);else bubble(s.now,a,b);c.restore();disc(a,b,22,null,color,2);
  if(s.bomb){disc(a,b,s.relics.includes(3)?116:69,'#ffcf7428',gold)}
 }else if(flight){
  const dist=Math.min(flight.dist,(time-flight.t)*1.95),seg=flight.segments.find(v=>v.dist+v.length>=dist)||flight.segments.at(-1),x=seg.x+seg.vx*(dist-seg.dist),y=seg.y+seg.vy*(dist-seg.dist);
  if(!reduced)wake(dist,color);
  glow(x,y,52,color+'a0');if(s.bomb){disc(x,y,R,'#c38c41',gold);star(x,y,15)}else bubble(s.now,x,y);
 }
 launcher();
 effects();
 c.restore();c.restore();
}
function effects(){
 dust=dust.filter(p=>time<p.t+p.life);
 for(const p of dust){
  const u=(time-p.t)/p.life;
  if(u<0){if(p.type==='burst')bubble(p.k,p.x,p.y);continue}
  c.save();c.globalAlpha=Math.min(1,2*(1-u));
  if(p.type==='feature')featureEffect(p,u);
  if(p.type==='fall'){
   const x=p.x+p.v*u,y=p.y+780*u*u-95*u;
   for(let i=0;i<3;i++)disc(x+Math.cos(i+p.v)*14,y-i*36*u,3+i,null,'#abf9ff85',1.1);
   c.translate(x,y);c.rotate(u*p.v*.047);bubble(p.k,0,0,24*(1-u*.4));
  }
  if(p.type==='burst'){
   const f=palette[p.k][0];
   const e=1-(1-u)*(1-u);
   if(u<.5)glow(p.x,p.y,45*(1-u),f+'ac');
   ring(p.x,p.y,18+e*30,0,tau,f,2.4*(1-u));
   for(let i=0;i<8;i++){
    const a=i*tau/8+p.v,x=p.x+Math.sin(a)*(8+e*52),y=p.y+Math.cos(a)*(8+e*52)+u*u*27;
    if(i%2)star(x,y,6*(1-u),white);else disc(x,y,4*(1-u),f);
   }
  }
  if(p.type==='label'){
   c.shadowColor=ink;c.shadowBlur=6;
   const y=p.y-(reduced?18:u*65);
   label(p.str,p.x,y,29,p.color);
   if(s.combo>1)label('Série ×'+s.combo,p.x,y+25,17,aqua);
  }
  c.restore();
 }
 if(toast&&time<toast.until){
  c.save();c.globalAlpha=Math.min(1,(toast.until-time)/235);
  rect(55,478,W-110,43,'#071a2aed','#ffd9867d',14);label(toast.msg,X,500,18,cream,'center',false,W-135);c.restore();
 }
}
function modal(){return panel||s.state!=='play'}
function wrap(txt,x,y,a,size,col){
 const words=txt.split(' ');let run='',lines=[];
 c.font='600 '+size+'px Space,Arial,sans-serif';
 for(const word of words){
  if(c.measureText(run+' '+word).width>a){lines.push(run);run=''}
  run+=(run?' ':'')+word;
 }
 lines.push(run);lines.forEach((v,i)=>label(v,x,y+i*(size+5),size,col,'left'));
}
let relicPage=0;
function dialog(){
 const mode=panel||s.state;
 rect(0,0,w,h,'#000d18a8');
 const a=506,x=w/2-a/2,y=h/2-328,left=x+31,center=w/2;
 rect(x-5,y-5,a+10,666,'#08263199','#7fa6a666',27);
 rect(x,y,a,656,stops(c.createLinearGradient(x,y,x+a,y+656),'#123945fd','#051c2afa','#041521fe'),'#f7d798b5',22,1.3);
 line(x+34,y+44,x+190,y+44,'#e5c27c66');line(x+316,y+44,x+a-34,y+44,'#e5c27c66');seal(center,y+44,27,gold);
 const title={pause:'En surface',help:'Carnet de plongée',draft:'Trésor du récif',lost:'Coque brisée',won:'L’aube retrouvée',confirm:'Faire surface ?'}[mode];
 label(title,center,y+109,41,cream,'center',true);
 function btn(key,t,dy,fn,primary=false){
  const hot=action(key,t,left,y+dy,a-62,57,fn),fill=hot?white:primary?aqua:'#113340';
  rect(left,y+dy,a-62,57,fill,primary?aqua:'#86c8cf88',12);label(t,center,y+dy+29,20,hot||primary?ink:white);
 }
 if(mode==='draft'){
  label('Récif '+(s.level+1)+' sur '+stages.length+'   •   Choisis une relique',center,y+157,19,aqua);
  s.choices.forEach((v,i)=>{
   const [name,desc]=treasures[v],dy=y+197+i*124;
   const hot=action('relic'+i,name+'. '+desc,left-5,dy,454,111,()=>choose(v));
   rect(left-5,dy,454,111,hot?'#26535a':'#092331',hot?gold:'#73aeb277',13,1.5);
   rune(v,left+42,dy+55,32);
   label(name,left+92,dy+28,22,cream,'left');wrap(desc,left+92,dy+56,345,16,dim);
  });
  label('Prochaine escale   •   '+stages[s.level+1][0],center,y+606,18,gold);
 }else if(mode==='help'){
  label('Tir et rebond',left,y+158,19,aqua,'left');
  wrap('Vise et relâche ou utilise ← → et Espace. Rebondis sur les parois. Avec 3 symboles, le groupe éclate et libère les perles voisines. Les grappes détachées tombent.',left,y+184,444,16,white);
  const keys=[
   ['mine','Mine','Frappe les bulles voisines.'],['prism','Prisme','Accepte tous les symboles.'],
   ['jet','Jet','Balaie toute sa rangée.'],['frost','Givre','Absorbe un coup ou fond près d’un éclat.']
  ];
  keys.forEach(([kind,name,desc],i)=>{
   const cy=y+267+i*43;
   c.save();c.translate(left+18,cy);c.scale(.79,.79);bubble(i,0,0);special(kind,0,0);c.restore();
   label(name,left+50,cy,17,gold,'left');label(desc,left+129,cy,16,white,'left',false,314);
  });
  label('Réserve et pression',left,y+436,19,aqua,'left');
  wrap('X échange les bulles. Chaque éclat charge l’onde. Arme-la avec C puis tire. Un tir raté augmente la pression. À jauge pleine ou en cas de courant, le plafond descend. Évite la ligne orange.',left,y+462,444,16,white);
  btn('back','Retour',570,back,true);
 }else if(mode==='pause'){
  label(stages[s.level][0]+'   •   '+score(s.points)+' points',center,y+153,18,dim);
  if(!s.relics.length){
   label('Reliques',center,y+234,28,gold,'center',true);
   wrap('Termine ce récif pour choisir ta première relique. Ses pouvoirs durent toute la plongée.',left,y+283,433,19,white);
  }
  const pages=Math.ceil(s.relics.length/3);
  if(relicPage>=pages)relicPage=0;
  s.relics.slice(relicPage*3,relicPage*3+3).forEach((v,i)=>{
   const dy=y+189+i*65;rune(v,left+13,dy+10,15);label(treasures[v][0],left+41,dy,17,gold,'left');
   wrap(treasures[v][1],left+41,dy+21,403,15,white);
  });
  if(pages>1){
   for(const dir of [-1,1]){
    const a=dir<0?left:left+292,txt=dir<0?'Précédentes':'Suivantes';
    const hot=action('relicPage'+dir,txt,a,y+378,152,42,()=>{relicPage=(relicPage+dir+pages)%pages});
    rect(a,y+381,152,36,hot?'#26535a':'#092331','#73aeb277',10);label(txt,a+76,y+399,16,hot?white:aqua);
   }
   label((relicPage+1)+' / '+pages,center,y+399,16,dim);
  }
  btn('continue','Reprendre',428,back,true);btn('tips','Comment jouer',497,()=>openPanel('help'));btn('reset','Nouvelle plongée',566,()=>openPanel('confirm'));
 }else if(mode==='confirm'){
  label('Ta plongée actuelle sera perdue.',center,y+228,21,white);
  label('Tes découvertes et ton record seront conservés.',center,y+270,17,dim);
  btn('cancel','Revenir à la pause',451,()=>openPanel('pause'),true);btn('restart','Recommencer',524,restart);
 }else{
  label(mode==='won'?'Les récifs ont retrouvé la lumière.':'Le récif a franchi la ligne de sécurité.',center,y+164,19,aqua);
  label(score(s.points)+' pts',center,y+239,49,cream,'center',true);
  label('Récif '+(s.level+1)+' / '+stages.length+'    •    '+s.total+' tirs    •    '+s.removed+' éclats',center,y+303,18,white);
  plate(left,y+364,442,'EXPLORATION  •  RANG '+ranks(meta));
  const n=ranks(meta);
  wrap(['Dégage 2 récifs au total pour commencer avec 5 unités de charge.','Tu démarres avec 5 unités. Atteins 6 récifs pour en obtenir 12.','Tu démarres avec 12 unités. Atteins 13 récifs pour résister à une erreur de plus.','Tu démarres avec 12 unités et résistes à une erreur de plus par cycle.'][n],left,y+406,445,18,white);
  label('Récifs dégagés   '+meta.loot+'     •     Victoires   '+meta.wins,center,y+515,17,gold);
  btn('again','Replonger',563,restart,true);
 }
}
function paint(){
 buttons=[];c.setTransform(scale,0,0,scale,0,0);c.lineJoin='round';
 backdrop();hud();reef();if(modal())dialog();syncButtons();
}
