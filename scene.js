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
function backdrop(){
 const ratio=Math.max(w/(bg.width||1),h/(bg.height||1))*(1+s.level*.05);
 if(bg.width)c.drawImage(bg,(w-bg.width*ratio)/2,(h-bg.height*ratio)/2,bg.width*ratio,bg.height*ratio);
 else rect(0,0,w,h,ink);
 const shades=['#00344310','#1165522e','#b520192b','#3e174943','#0000316a','#5a17274d'];
 rect(0,0,w,h,shades[s.level]);
 rect(0,0,w,h,stops(c.createLinearGradient(0,0,0,h),'#000d18a0','#00101e00','#00101e05','#0009138a'));
 if(!reduced)for(let i=0;i<78;i++){
  const y=h-((i*359.3+time*(.008+i%5*.006))%h),x=(i*878.13)%w+15*Math.sin(i+time*.0009);
  disc(x,y,1+i%3*.55,i%3?'#a1fef64a':null,'#9bffed55',.7);
 }
}
function seal(x,y,size,color){
 c.save();c.translate(x,y);c.scale(size/24,size/24);
 ring(0,0,20,-1.33,4.47,color,1.4);
 path('M0 -18C-17 -12 -18 13 -2 14C13 15 18 -6 5 -10C-6 -14 -15 5 -3 8C7 10 10 -4 2 -4C-3 -4 -4 3 0 3',null,color,2);
 star(0,-20,5,color);c.restore();
}
function brand(x,y){
 seal(x+22,y,23,gold);label('BRINEBOUND',x+55,y+1,compact?24:29,cream,'left',true);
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
  label((s.level+1)+'/6   '+name,a,97,23,cream,'left');
  label(objective(s),b,97,19,aqua,'right');
  label(score(s.points)+' pts',a,126,17,white,'left');
  pressureGauge(b-238,126,238);c.restore();
  label(surge(s)?'Courant dans '+turns:'Vise et relâche  •  Assemble 3 symboles',center,by+H+29,17,dim);
  return;
 }
 const side=Math.min(292,bx-64),left=bx-side-36,right=bx+W+36,top=472;
 brand(Math.max(28,left),44);menuIcons(Math.min(w-146,right+side-118),44);
 c.save();c.shadowColor='#00121d';c.shadowBlur=6;
 for(const x of [left,right])rect(x-18,top-52,side+36,310,stops(c.createLinearGradient(0,top-52,0,top+258),'#00132300','#001222d9','#001325cf','#001322c9','#00112300'),null,16);
 plate(left,top,side,'RÉCIF   0'+(s.level+1)+'  /  06');
 label(name,left,top+52,46,cream,'left',true,side);
 label(objective(s),left,top+100,20,white,'left',false,side);
 for(let i=0;i<6;i++){
  const x=left+9+i*(side-18)/5,y=top+142;
  if(i<5)line(x,y,x+(side-18)/5,y,i<s.level?gold:'#6f9c9b');
  disc(x,y,6,i<=s.level?gold:ink,i<=s.level?gold:'#729da4');if(i===s.level){disc(x,y,10,null,gold);star(x,y,5,ink)}
 }
 label('− '+score(depth)+' m',left,top+188,18,dim,'left');
 if(surge(s))label('Courant • '+turns,left+side,top+188,15,gold,'right');
 plate(right,top,side,'SCORE');
 label(score(s.points),right,top+53,48,cream,'left');
 if(s.combo>1)label('Série '+s.combo,right+side,top+53,18,aqua,'right');
 label('Record   '+score(meta.best),right,top+99,17,dim,'left');
 pressureGauge(right,top+143,side);
 label('Reliques   '+s.relics.length,right,top+189,16,gold,'left');
 for(let i=0;i<s.relics.length;i++)rune(s.relics[i],right+side-11-i*24,top+189,10);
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
function launcher(){
 const active=s.bomb?gold:palette[s.now][0],y=Y;
 glow(X,y,90,active+'4a');
 c.save();c.translate(X,y);c.rotate(angle);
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
 if(full)glow(right,y-5,57,'#ffaf3969');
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
 const danger=positions(s).some(i=>py(i,s.d)>LINE-86);
 c.setLineDash([6,9]);line(5,LINE,W-5,LINE,danger?red:'#ffbc878a',danger?3:1.6);c.setLineDash([]);
 for(const a of [0,W]){c.save();c.translate(a,LINE);c.scale(a?-1:1,1);path('M0 -9L15 0L0 9Z',danger?red:gold);c.restore()}
 for(const j of positions(s))bubble(s.grid[j],px(j),py(j,d));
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
  if(p.type==='fall')bubble(p.k,p.x+p.v*u,p.y+780*u*u-95*u,24*(1-u*.4));
  if(p.type==='burst'){
   const f=palette[p.k][0];
   ring(p.x,p.y,18+u*30,0,tau,f,2.4*(1-u));
   for(let i=0;i<8;i++){
    const a=i*tau/8+p.v,x=p.x+Math.sin(a)*(8+u*52),y=p.y+Math.cos(a)*(8+u*52)+u*u*27;
    if(i%2)star(x,y,6*(1-u),white);else disc(x,y,4*(1-u),f);
   }
  }
  if(p.type==='label'){
   c.shadowColor=ink;c.shadowBlur=6;
   label(p.str,p.x,p.y-u*65,29,p.color);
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
  label('Récif '+(s.level+1)+' sur 6   •   Choisis une relique',center,y+157,19,aqua);
  s.choices.forEach((v,i)=>{
   const [name,desc]=treasures[v],dy=y+197+i*124;
   const hot=action('relic'+i,name+'. '+desc,left-5,dy,454,111,()=>choose(v));
   rect(left-5,dy,454,111,hot?'#26535a':'#092331',hot?gold:'#73aeb277',13,1.5);
   rune(v,left+42,dy+55,32);
   label(name,left+92,dy+28,22,cream,'left');wrap(desc,left+92,dy+56,345,16,dim);
  });
  label('Prochaine escale   •   '+stages[s.level+1][0],center,y+606,18,gold);
 }else if(mode==='help'){
  const tips=[
   ['Tir et rebond','Vise et relâche, ou utilise ← → et Espace. Vise un mur pour contourner un obstacle.'],
   ['Groupes et perles','Assemble 3 symboles. Détache les grappes du plafond. Une perle dorée s’ouvre aussi si un groupe voisin éclate.'],
   ['Réserve et onde','Échange les bulles avec X. Chaque éclat charge l’onde. À pleine charge, arme-la avec C puis tire.'],
   ['Pression','Un tir sans éclat remplit la jauge. Une jauge pleine ou un courant abaisse le plafond. Évite la ligne orange.']
  ];
  tips.forEach(([t,b],i)=>{const a=y+161+104*i;label(t,left,a,19,aqua,'left');wrap(b,left,a+27,442,16.5,white)});
  btn('back','Retour',570,back,true);
 }else if(mode==='pause'){
  label(stages[s.level][0]+'   •   '+score(s.points)+' points',center,y+153,18,dim);
  if(!s.relics.length){
   label('Reliques',center,y+234,28,gold,'center',true);
   wrap('Termine ce récif pour choisir ta première relique. Ses pouvoirs durent toute la plongée.',left,y+283,433,19,white);
  }
  s.relics.forEach((v,i)=>{const dy=y+190+i*48;rune(v,left+13,dy+10,15);label(treasures[v][0],left+41,dy,17,gold,'left');label(treasures[v][1],left+41,dy+20,15,white,'left',false,403)});
  btn('continue','Reprendre',428,back,true);btn('tips','Comment jouer',497,()=>openPanel('help'));btn('reset','Nouvelle plongée',566,()=>openPanel('confirm'));
 }else if(mode==='confirm'){
  label('Ta plongée actuelle sera perdue.',center,y+228,21,white);
  label('Tes découvertes et ton record seront conservés.',center,y+270,17,dim);
  btn('cancel','Revenir à la pause',451,()=>openPanel('pause'),true);btn('restart','Recommencer',524,restart);
 }else{
  label(mode==='won'?'Les six récifs ont retrouvé la lumière.':'Le récif a franchi la ligne de sécurité.',center,y+164,19,aqua);
  label(score(s.points)+' pts',center,y+239,49,cream,'center',true);
  label('Récif '+(s.level+1)+' / 6    •    '+s.total+' tirs    •    '+s.removed+' éclats',center,y+303,18,white);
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
