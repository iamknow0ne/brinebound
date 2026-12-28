// The board is an odd-row offset hex lattice. A single analytic ray solver
// handles both the dotted preview and the moving projectile.
const W=528,H=732,D=48,R=D/2,V=D*Math.sqrt(3)/2,X=W/2,Y=655,LINE=574;
const stages=[
  ['Lagune',80,6,4,0,5,'La lumière filtre encore entre les branches du récif.'],
  ['Nacrière',330,7,4,4,4,'Les huîtres ont refermé leurs coquilles.'],
  ['Caldeira',720,7,5,0,4,'Le fond se soulève tous les six tirs.'],
  ['Épave',1210,8,5,6,4,'Les perles roulent entre les membrures du navire.'],
  ['Faille',2160,8,5,0,3,'Le fond se soulève tous les cinq tirs.'],
  ['Léviathan',3980,9,5,8,3,'Un dernier gardien retient la lumière des abysses.']
];
const treasures=[
 ['Poumon','Une erreur de plus avant la descente.'],
 ['Miroir','Après un rebond, une paire suffit.'],
 ['Dynamo','L’onde se charge en 16 unités au lieu de 24.'],
 ['Ouragan','Le rayon de l’onde passe à deux anneaux.'],
 ['Siphon','Une chute de 4 bulles ou plus annule la pression accumulée.'],
 ['Ancre','Une fois par récif, le plafond reste en place.'],
 ['Ammonite','Chaque tir réussi après rebond donne 5 unités de charge.'],
 ['Étincelle','Commence chaque récif avec l’onde prête.'],
 ['Couronne','Après deux tirs réussis de suite, le troisième détruit aussi les bulles voisines.'],
 ['Alvéole','Les bulles détachées donnent 4 unités de charge au lieu de 2.']
];
const pick=a=>a[Math.floor(Math.random()*a.length)], id=(r,c)=>r*11+c, row=i=>Math.floor(i/11), col=i=>i%11;
const px=i=>R+col(i)*D+(row(i)%2)*R,py=(i,d)=>32+(row(i)+d)*V;
function near(i){
 const r=row(i),c=col(i),s=r%2;
 return [[r,c-1],[r,c+1],[r-1,c+s-1],[r-1,c+s],[r+1,c+s-1],[r+1,c+s]]
   .filter(([a,b])=>a>=0&&b>=0&&b<11-a%2).map(([a,b])=>id(a,b));
}
function flood(source,accept){
 const seen=new Set(source),queue=[...source];
 for(const p of queue)for(const j of near(p))if(!seen.has(j)&&accept(j)){seen.add(j);queue.push(j)}
 return seen;
}
function positions(s){return Object.keys(s.grid).map(Number)}
function ranks(meta){return [2,6,13].filter(n=>meta.loot>=n).length}
const cap=s=>s.relics.includes(2)?16:24;
const pressure=s=>stages[s.level][5]+Number(s.relics.includes(0))+Number(s.rank>=3);
const surge=s=>[0,0,6,0,5,5][s.level];
const pearlCount=s=>positions(s).filter(i=>s.grid[i]===5).length;
function objective(s){
 const total=stages[s.level][4];
 return total?'Perles libérées   '+(total-pearlCount(s))+' / '+total:'Vide le récif';
}
function pool(s){return [...new Set(Object.values(s.grid).filter(v=>v!==5))]}
function loadColor(s,except){
 const a=pool(s),b=a.filter(v=>v!==except);
 return pick(b.length?b:a)??0;
}
function level(s){
 const [,,rows,n,pearls]=stages[s.level], grid={};
 // Grow clusters in runs of varying lengths. Keep a jagged silhouette.
 for(let r=0;r<rows;r++){
  let run=0,k;
  for(let c=0;c<11-r%2;c++){
   const j=id(r,c);
   if(r===rows-1&&Math.random()<.30)continue;
   if(!run--){
    const next=Array.from({length:n},(_,i)=>i).filter(v=>v!==k);
    k=pick(next);run=Math.random()<.7?1:0;
   }
   grid[j]=k;
  }
 }
 if(!s.level){
  // First shot is always a readable opening, even on a new random reef.
  grid[59]=grid[60]=0;grid[56]=grid[57]=1;grid[62]=grid[63]=2;
 }
 for(let a=0;a<pearls;a++){
  const r=1+Math.floor(a/2)*2,c=1+(a%2)*5+Math.floor(Math.random()*3);
  grid[id(r,c)]=5;
 }
 Object.assign(s,{grid,miss:0,d:0,combo:0,shots:0,anchor:s.relics.includes(5),bomb:false,state:'play',choices:[],charge:s.relics.includes(7)?cap(s):Math.min(cap(s),s.charge)});
 s.now=s.level?loadColor(s):0;s.next=s.level?loadColor(s,s.now):1;
 return s;
}
function fresh(meta){return level({level:0,points:0,total:0,removed:0,rank:ranks(meta),charge:[0,5,12,12][ranks(meta)],relics:[]})}
function trace(s,angle){
 const cells=positions(s),segments=[];
 let x=X,y=Y,vx=Math.sin(angle),vy=-Math.cos(angle),dist=0;
 const ceiling=py(0,s.d);
 for(let bounce=0;bounce<12;bounce++){
  const wall=vx>0?(W-R-x)/vx:vx<0?(R-x)/vx:Infinity;
  let length=(ceiling-y)/vy,hit=null;
  for(const i of cells){
   const dx=px(i)-x,dy=py(i,s.d)-y,t=dx*vx+dy*vy;
   if(t<=0)continue;
   const square=(D*.945)**2-(dx*vy-dy*vx)**2;
   if(square<0)continue;
   const entry=Math.max(0,t-Math.sqrt(square));
   if(entry<length){length=entry;hit=i}
  }
  const bank=wall<length;
  length=Math.min(wall,length);
  segments.push({x,y,vx,vy,length,dist});
  x+=length*vx;y+=length*vy;dist+=length;
  if(bank){vx=-vx;continue}
  let options=hit===null?Array.from({length:11},(_,i)=>i):near(hit);
  options=options.filter(i=>s.grid[i]===undefined);
  if(!options.length)options=[...new Set(cells.flatMap(near))].filter(i=>s.grid[i]===undefined);
  const delta=i=>(px(i)-x)**2+(py(i,s.d)-y)**2;
  const slot=options.sort((a,b)=>delta(a)-delta(b))[0];
  return {segments,slot,bounce,dist,x,y};
 }
 throw Error('angle outside playable cone');
}
function impact(s,path,meta){
 const {slot,bounce}=path,g=s.grid,bomb=s.bomb,has=n=>s.relics.includes(n);
 s.shots++;s.total++;
 g[slot]=s.now;
 let burst=bomb?new Set([slot]):flood([slot],j=>g[j]===s.now);
 const expand=()=>{for(const j of [...burst])for(const n of near(j))if(g[n]!==undefined)burst.add(n)};
 if(bomb){expand();if(has(3))expand();s.charge=0;s.bomb=false}
 else if(burst.size<(bounce&&has(1)?2:3))burst.clear();
 if(burst.size&&has(8)&&s.combo%3===2)expand();
 // Pearls open when an adjacent cluster bursts.
 for(const j of [...burst])for(const n of near(j))if(g[n]===5)burst.add(n);
 const result={pop:[],fall:[],start:s.d,earned:0,blocked:false,bomb};
 for(const j of burst){result.pop.push([j,g[j]]);delete g[j]}
 const held=flood(positions(s).filter(j=>row(j)===0),j=>g[j]!==undefined);
 for(const j of positions(s))if(!held.has(j)){result.fall.push([j,g[j]]);delete g[j]}
 const count=result.pop.length,drops=result.fall.length;
 if(count){
  s.combo++;
  result.earned=Math.round((count*10+drops*25)*(1+.25*Math.min(6,s.combo-1)+.5*Number(bounce>0)));
  s.points+=result.earned;s.removed+=count+drops;
  if(!bomb)s.charge=Math.min(cap(s),s.charge+count+drops*(has(9)?4:2)+(bounce&&has(6)?5:0));
  if(drops>=4&&has(4))s.miss=0;
 }else{s.combo=0;s.miss++}
 if(s.miss>=pressure(s)||(surge(s)&&s.shots%surge(s)===0)){
  if(s.anchor){s.anchor=false;result.blocked=true}else s.d++;
  s.miss=0;
 }
 const keys=positions(s);
 if(!keys.length||(stages[s.level][4]&&!pearlCount(s))){
  meta.loot++;s.points+=500;
  if(s.level===5){s.state='won';meta.wins++}
  else{
   s.state='draft';
   const ids=treasures.map((_,i)=>i).filter(i=>!has(i));
   while(s.choices.length<3)s.choices.push(ids.splice(Math.floor(Math.random()*ids.length),1)[0]);
  }
 }else if(keys.some(j=>py(j,s.d)+R>=LINE))s.state='lost';
 if(s.state==='play'){
  s.now=pool(s).includes(s.next)?s.next:loadColor(s);
  s.next=loadColor(s,s.now);
 }
 meta.best=Math.max(meta.best,s.points);
 return result;
}
