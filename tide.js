// The board is an odd-row offset hex lattice. A single analytic ray solver
// handles both the dotted preview and the moving projectile.
const W=528,H=732,D=48,R=D/2,V=D*Math.sqrt(3)/2,X=W/2,Y=655,LINE=574;
// name, depth, rows, hues, pearls, error budget, arrival hint, current period,
// biome rules. Each new phenomenon gets a reef of its own before combinations.
const stages=[
 ['Lagune',80,6,4,0,5,'Tire au centre pour réunir trois symboles',0,{}],
 ['Nacrière',330,7,4,4,4,'Éclate un groupe près de chaque perle',0,{shape:'arch'}],
 ['Caldeira',720,7,4,0,4,'Une mine qui éclate frappe ses voisines',7,{mine:4,shape:'vents'}],
 ['Épave',1210,8,5,6,4,'Les prismes acceptent tous les symboles',0,{prism:5,shape:'wreck'}],
 ['Faille',2160,8,5,0,3,'Le jet balaie tout son rang',6,{jet:3,shape:'rift'}],
 ['Léviathan',3980,9,5,8,3,'Libère les huit perles du Léviathan',6,{prism:3,mine:3,shape:'fangs'}],
 ['Banquise',4260,8,5,0,4,'Un éclat voisin fait fondre la glace',0,{frost:11,thaw:true,shape:'arch'}],
 ['Cloches',4680,9,5,0,4,'Décroche 18 bulles ou vide le récif',6,{drops:18,jet:2,shape:'bells'}],
 ['Obsidienne',5340,9,5,0,4,'Brise les mines pour percer le givre',6,{mine:5,prism:2,frost:11,shape:'vents'}],
 ['Cathédrale',6020,10,5,8,3,'Vise un jet au-dessus des perles',5,{jet:2,prism:4,frost:6,shape:'arch'}],
 ['Sillage',7140,10,5,0,3,'Décroche 26 bulles ou vide le récif',5,{drops:26,mine:4,frost:8,shape:'wreck'}],
 ['Nuit polaire',8250,10,5,0,3,'Dégèle ou décroche les 22 cristaux',5,{frost:22,thaw:true,prism:4,jet:2,shape:'rift'}],
 ['Chimères',9690,10,5,0,3,'Fais sauter les ponts entre les cloches',5,{mine:3,prism:2,frost:12,shape:'bells'}],
 ['Abysse',10920,11,5,10,3,'Libère les dix perles de l’Abysse',5,{mine:3,prism:3,jet:1,frost:13,shape:'fangs'}]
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
 ['Alvéole','Les bulles détachées donnent 4 unités de charge au lieu de 2.'],
 ['Mèche','Dépose deux mines supplémentaires dans chaque récif.'],
 ['Opaline','Deux prismes supplémentaires par récif. Ils se lient à tous les symboles.'],
 ['Écume','Après chaque onde, récupère 5 unités de charge.'],
 ['Marée basse','Les courants attendent deux tirs de plus avant la descente.'],
 ['Lanterne','Fais éclater 6 bulles en un tir pour effacer une erreur.'],
 ['Thermes','Les frappes directes détruisent le givre et la bulle en un seul coup.'],
 ['Courant-jet','Un jet supplémentaire par récif. Le faire éclater balaie son rang.'],
 ['Méduse','La première erreur de chaque récif transforme ton tir en prisme.'],
 ['Rémora','Une erreur recharge ton onde de 3 unités.'],
 ['Pactole','Les chutes rapportent le double. Une chute de 6 bulles recharge toute l’onde.']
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
const biome=s=>stages[s.level][8];
const surge=s=>stages[s.level][7]&&stages[s.level][7]+(s.relics.includes(13)?2:0);
const pearlCount=s=>positions(s).filter(i=>s.grid[i]===5).length;
function objective(s){
 const total=stages[s.level][4],rules=biome(s);
 if(rules.drops)return 'Chutes   '+(s.drops||0)+' / '+rules.drops;
 if(rules.thaw)return 'Givre levé   '+(rules.frost-frostCount(s))+' / '+rules.frost;
 return total?'Perles libérées   '+(total-pearlCount(s))+' / '+total:'Vide le récif';
}
function pool(s){return [...new Set(Object.values(s.grid).filter(v=>v!==5))]}
function loadColor(s,except){
 const a=pool(s),b=a.filter(v=>v!==except);
 return pick(b.length?b:a)??0;
}
function frostCount(s){return Object.values(s.features||{}).filter(kind=>kind==='frost').length}
function silhouette(shape,r,c,rows){
 const x=c+(.5*(r%2)),k=Math.abs(5-x);
 switch(shape){
  case 'arch':return r<rows-4||k>=(r-rows+5)*.81;
  case 'rift':return r<2||Math.abs(x-(4+Math.sin(r*.7)*1.5))>1;
  case 'vents':return r<2||k<1.6||k>2.9;
  case 'wreck':return r<2||r>rows-3||Math.abs(x-3.5*Math.round(x/3.5))<1.25;
  case 'fangs':return r<rows-4||Math.abs(k-2.6)<(rows-r)*.65;
  case 'bells':return r<2||Math.min(...[1,5,9].map(n=>Math.abs(x-n)))<=(r<4?.55:1.55);
  default:return true;
 }
}
function level(s){
 const [,,rows,n,pearls]=stages[s.level], grid={},features={},rules=biome(s);
 // Leave a continuous top rail. Gaps lower down invite bank shots.
 for(let r=0;r<rows;r++){
  let run=0,k;
  for(let c=0;c<11-r%2;c++){
   const j=id(r,c);
   if(!silhouette(rules.shape,r,c,rows)||(r===rows-1&&Math.random()<.20)){run=0;continue}
   if(!run--){
    const next=Array.from({length:n},(_,i)=>i).filter(v=>v!==k);
    k=pick(next);run=Math.random()<.7?1:0;
   }
   grid[j]=k;
  }
 }
 if(!s.level){
  grid[59]=grid[60]=0;grid[56]=grid[57]=1;grid[62]=grid[63]=2;
 }
 const cells=Object.keys(grid).map(Number);
 const held=flood(cells.filter(i=>!row(i)),i=>i in grid);
 for(const i of cells)if(!held.has(i))delete grid[i];
 // Spread pearl pairs on opposite sides, even when a chasm crosses a row.
 for(let a=0;a<pearls;a++){
  const r=1+Math.floor(a/2)*2,x=1+(a%2)*5+Math.floor(Math.random()*3);
  const score=i=>Math.abs(row(i)-r)*2+Math.abs(col(i)-x);
  const at=[...held].filter(i=>row(i)&&grid[i]!==5).sort((i,j)=>score(i)-score(j))[0];
  grid[at]=5
 }
 const free=[...held].filter(i=>grid[i]!==5&&row(i)>0);
 const jets=new Set();
 function place(kind,count){
  for(let i=0;i<count;i++){
   const pool=free.filter(j=>!features[j]&&(kind!=='jet'||(row(j)>=2&&!jets.has(row(j)))));
   if(!pool.length)break;
   // Put the first specimen in view along the lower edge.
   const edge=pool.filter(j=>row(j)>=rows-3);
   const first=kind==='jet'?pool.filter(j=>row(j)===Math.floor(rows*.65)):edge;
   const at=pick(!i&&first.length?first:pool);
   features[at]=kind;if(kind==='jet')jets.add(row(at))
  }
 }
 place('jet',(rules.jet||0)+Number(s.relics.includes(16)));
 place('mine',(rules.mine||0)+(s.relics.includes(10)?2:0));
 place('prism',(rules.prism||0)+(s.relics.includes(11)?2:0));
 place('frost',rules.frost||0);
 Object.assign(s,{grid,features,riptide:false,drops:0,jelly:s.relics.includes(17),miss:0,d:0,combo:0,shots:0,anchor:s.relics.includes(5),bomb:false,state:'play',choices:[],charge:s.relics.includes(7)?cap(s):Math.min(cap(s),s.charge)});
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
 const rules=biome(s),effects=[],features=s.features={...s.features};
 const result={pop:[],fall:[],start:s.d,earned:0,blocked:false,bomb,effects};
 s.shots++;s.total++;
 g[slot]=s.now;
 const burst=bomb?new Set([slot]):flood([slot],j=>g[j]===s.now||features[j]==='prism');
 const adjacent=j=>{for(const n of near(j))if(n in g)burst.add(n)};
 const expand=()=>[...burst].forEach(adjacent);
 if(bomb){expand();if(has(3))expand();s.charge=has(12)?5:0;s.bomb=false}
 else if(burst.size<(bounce&&has(1)?2:3))burst.clear();
 if(burst.size&&has(8)&&s.combo%3===2)expand();
 // Set iteration processes each triggered mine/jet at most once, even in a loop.
 const thaw=new Set();
 for(const j of burst){
  const kind=features[j];
  if(kind==='frost'&&!has(15)){thaw.add(j);continue}
  if(kind==='mine')adjacent(j);
  if(kind==='jet')for(let c=0;c<11;c++){
   const k=id(row(j),c);if(k in g)burst.add(k)
  }
  if(g[j]!==5)for(const n of near(j)){
   if(g[n]===5)burst.add(n);
   if(features[n]==='frost')thaw.add(n)
  }
 }
 for(const i of new Set([...burst,...thaw])){
  const kind=features[i];
  if(kind){
   effects.push({kind,x:px(i),y:py(i,s.d)});delete features[i];
   if(kind==='frost'&&!has(15))continue;
  }
  if(burst.has(i)){result.pop.push([i,g[i]]);delete g[i]}
 }
 const held=flood(positions(s).filter(j=>row(j)===0),j=>j in g);
 for(const j of positions(s))if(!held.has(j)){
  result.fall.push([j,g[j]]);delete g[j];delete features[j]
 }
 const count=result.pop.length,drops=result.fall.length;
 s.drops=(s.drops||0)+drops;
 if(count){
  s.combo++;
  result.earned=Math.round((count*10+drops*(has(19)?50:25))*(1+.25*Math.min(6,s.combo-1)+.5*Number(bounce>0)));
  s.points+=result.earned;s.removed+=count+drops;
  if(!bomb)s.charge=Math.min(cap(s),s.charge+count+drops*(has(9)?4:2)+(bounce&&has(6)?5:0));
  if(drops>=6&&has(19))s.charge=cap(s);
  if(drops>=4&&has(4))s.miss=0;
  if(count>=6&&has(14))s.miss=Math.max(0,s.miss-1);
 }else{
  s.combo=0;s.miss++;
  if(s.jelly){s.jelly=false;features[slot]='prism';result.converted=true}
  if(has(18))s.charge=Math.min(cap(s),s.charge+3)
 }
 if(s.miss>=pressure(s)||(surge(s)&&s.shots%surge(s)===0)){
  if(s.anchor){s.anchor=false;result.blocked=true}else s.d++;
  s.miss=0;
 }
 const keys=positions(s);
 const cleared=!keys.length||(stages[s.level][4]&&!pearlCount(s))||
  (rules.thaw&&!frostCount(s))||(rules.drops&&s.drops>=rules.drops);
 if(cleared){
  meta.loot++;s.points+=500;
  if(s.level===stages.length-1){s.state='won';meta.wins++}
  else{
   s.state='draft';
   const ids=treasures.map((_,i)=>i).filter(i=>!has(i)&&
    (i!==15||stages.slice(s.level+1).some(l=>l[8].frost))&&
    (i!==13||stages.slice(s.level+1).some(l=>l[7])));
   while(s.choices.length<3)s.choices.push(ids.splice(Math.floor(Math.random()*ids.length),1)[0]);
  }
 }else if(keys.some(j=>py(j,s.d)+R>=LINE))s.state='lost';
 if(s.state==='play'){
  // A last wave for the scattered endgame, once per reef.
  if(keys.length<=8&&!s.riptide&&s.charge<cap(s)){
   s.riptide=true;s.charge=cap(s);result.riptide=true
  }
  s.now=pool(s).includes(s.next)?s.next:loadColor(s);
  s.next=loadColor(s,s.now);
 }
 meta.best=Math.max(meta.best,s.points);
 return result;
}
