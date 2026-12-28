const canvas=document.querySelector('canvas'),layer=document.querySelector('#actions'),statusText=document.querySelector('#status'),bg=new Image();
let c=canvas.getContext('2d',{alpha:false}),meta={loot:0,wins:0,best:0,mute:false},s;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const storageKey='brinebound.dive.1';
try{
 const data=JSON.parse(localStorage.getItem(storageKey));
 if(data&&data.run&&data.meta){s=data.run;meta=data.meta}
}catch{}
s=s||fresh(meta);
// Older saves use the same lattice and treasure IDs. Continue the existing reef.
s.features??={};s.drops??=0;
let precise=false;
let panel='',prev='',flight=null,downAt=-500,toast=null,angle=0,pointer=null,held=0,previousTime=0,audio,lastUI='';
function save(){try{localStorage.setItem(storageKey,JSON.stringify({run:s,meta}))}catch{}}
function tell(msg,ms=1600){toast={msg,until:time+ms};statusText.textContent=msg}
function fx(f,end,duration,delay=0,amp=.05,type='sine'){
 if(meta.mute)return;
 try{
  audio=audio||new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const t=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
  osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(amp,t+.01);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+duration+.01);
 }catch{}
}
function soundToggle(){meta.mute=!meta.mute;save();fx(390,980,.15)}
function swap(){
 if(flight||modal())return;
 [s.now,s.next]=[s.next,s.now];fx(550,250,.16);save();
}
function arm(){
 if(flight||modal())return;
 if(s.charge<cap(s)){tell('Fais éclater des bulles pour charger l’onde');return}
 s.bomb=!s.bomb;fx(150,s.bomb?980:70,.28);save();
}
function openPanel(mode){
 if(flight||s.state!=='play')return;
 held=0;pointer=null;prev=panel;panel=mode;fx(330,160,.12);
}
function back(){panel=panel==='help'||panel==='confirm'?prev:'';prev='';fx(170,380,.1)}
function restart(){panel='';s=fresh(meta);dust=[];angle=0;downAt=-500;toast=null;fx(520,115,.32);announceReef();save()}
function announceReef(){
 if(s.state==='play'&&!s.shots)tell(stages[s.level][6],3100)
}
function choose(v){
 if(s.state!=='draft'||!s.choices.includes(v))return;
 s.relics.push(v);s.level++;level(s);dust=[];downAt=-500;angle=0;
 fx(220,1250,.46);announceReef();save();
}
function launch(){
 if(modal()||flight)return;
 toast=null;flight={...trace(s,angle),t:time};fx(110,680,.2);
 for(const seg of flight.segments.slice(1))fx(900,240,.12,seg.dist/1950,.025);
}
function settle(){
 const p=flight,old=s.charge,res=impact(s,p,meta);
 flight=null;
 const x=px(p.slot),y=py(p.slot,res.start);
 if(!reduced)for(const effect of res.effects)dust.push({type:'feature',...effect,t:time,life:500});
 // One cue per phenomenon rather than one oscillator per affected cell.
 for(const kind of new Set(res.effects.map(e=>e.kind))){
  const [f,end,duration,amp]={
   mine:[175,39,.32,.11],jet:[780,105,.27,.055],
   prism:[365,1640,.29,.05],frost:[1580,720,.16,.03]
  }[kind];
  fx(f,end,duration,.055,amp,'triangle')
 }
 if(res.pop.length){
  fx(res.bomb?105:340,res.bomb?28:960,.3,0,.1);
  for(let i=0;i<Math.min(7,res.pop.length);i++)fx(470+i*50,1300,.1,.036*i,.033);
  if(res.fall.length)fx(480,70,.55,.09,.05);
  if(!reduced){
   const add=([j,k],type,u,v)=>dust.push({type,x:px(j),y:py(j,res.start),k,t:time+u,v:Math.random()*160-80,life:v});
   res.pop.forEach(a=>add(a,'burst',Math.hypot(px(a[0])-x,py(a[0],res.start)-y)*.39,390));
   res.fall.forEach(a=>add(a,'fall',0,710));
  }
  dust.push({type:'label',x:Math.min(W-112,Math.max(112,x)),y:Math.max(135,y+42),str:(res.fall.length?'Chute  ':p.bounce?'Rebond  ':'')+'+'+res.earned,t:time,life:930,color:gold});
 }else fx(235,102,.14);
 if(s.d!==res.start){if(!reduced)downAt=time;tell('Le plafond descend !');fx(95,40,.44)}
 else if(res.blocked)tell('L’ancre retient le plafond');
 else if(res.riptide)tell('Ressac • Dernières bulles, onde rechargée');
 else if(old<cap(s)&&s.charge===cap(s))tell('Onde prête • Active-la avant de tirer');
 else if(s.miss===pressure(s)-1&&!res.pop.length)tell('Prochaine erreur • le plafond descend');
 else if(res.converted)tell('Méduse • Ton tir devient un prisme');
 else if(!s.level&&!res.pop.length&&s.shots<5)tell('Échange la réserve pour changer de symbole');
 else if(!s.level&&s.shots===1)tell('Vise les attaches pour provoquer une chute');
 else if(surge(s)&&s.shots%surge(s)===surge(s)-1)tell('Courant • descente au prochain tir');
 if(s.state!=='play'){held=0;pointer=null;fx(s.state==='lost'?210:250,s.state==='lost'?35:1150,.5,.28)}
 save();
}
function fit(){
 const a=canvas.clientWidth,b=canvas.clientHeight;
 compact=a/b<1.17;
 const unit=compact?Math.min(a/556,b/927):Math.min(a/1110,b/856);
 w=a/unit;h=b/unit;bx=(w-W)/2;by=compact?h/2-310:h/2-355;
 const ratio=Math.min(2.5,window.devicePixelRatio||1,2400/Math.max(a,b));
 canvas.width=Math.round(a*ratio);canvas.height=Math.round(b*ratio);scale=unit*ratio;lastUI='';
}
function syncButtons(){
 const fingerprint=buttons.map(b=>b.key+' '+b.text).join('|');
 if(fingerprint===lastUI)return;lastUI=fingerprint;
 layer.replaceChildren();
 for(const b of buttons){
  const el=document.createElement('button');el.textContent=b.text;el.setAttribute('aria-label',b.text);
  Object.assign(el.style,{left:b.x/w*100+'%',top:b.y/h*100+'%',width:b.a/w*100+'%',height:b.b/h*100+'%'});
  el.onclick=()=>{hover='';b.fn();el.blur()};
  el.onpointerenter=()=>hover=b.key;el.onpointerleave=()=>hover='';
  layer.append(el);
 }
}
function point(e){
 const bounds=canvas.getBoundingClientRect();
 return [(e.clientX-bounds.left)/bounds.width*w-bx,(e.clientY-bounds.top)/bounds.height*h-by];
}
function clamp(a){return Math.max(-1.215,Math.min(1.215,a))}
function aim(e){
 const [x,y]=point(e);
 if(modal()||flight||x<0||x>W||y<0||y>Y-14)return false;
 angle=clamp(Math.atan2(x-X,Y-y));return true;
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||!aim(e))return;
 pointer=e.pointerId;canvas.setPointerCapture(pointer);
};
canvas.onpointermove=e=>{if(e.isPrimary&&(pointer===e.pointerId||e.pointerType==='mouse'))aim(e)};
canvas.onpointerup=e=>{
 if(pointer===e.pointerId){pointer=null;if(aim(e))launch()}
};
canvas.onpointercancel=()=>pointer=null;
canvas.oncontextmenu=e=>{e.preventDefault();swap()};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 precise=e.shiftKey;
 const key=e.key.toLowerCase();
 if(key==='escape'||key==='p'){if(panel)back();else openPanel('pause');return}
 if(modal())return;
 if(key==='arrowleft'||key==='arrowright'){e.preventDefault();held=key==='arrowleft'?-1:1;angle=clamp(angle+held*(precise?.0025:.012))}
 if(key==='x')swap();
 if(key==='c')arm();
 if(key==='m')soundToggle();
 if(key==='h')openPanel('help');
 if(key===' '||key==='enter'){
  if(e.target.tagName==='BUTTON')return;
  e.preventDefault();launch();
 }
});
window.addEventListener('keyup',e=>{precise=e.shiftKey;if(e.key.startsWith('Arrow'))held=0});
window.addEventListener('blur',()=>{held=0;pointer=null});
window.addEventListener('resize',fit);
function frame(t){
 time=t;
 if(held&&!modal()&&!flight)angle=clamp(angle+held*(precise?.00026:.00108)*Math.min(45,t-previousTime));
 if(flight&&(t-flight.t)*1.95>=flight.dist)settle();
 previousTime=t;paint();requestAnimationFrame(frame);
}
bg.src='abyss.webp';document.fonts?.load('600 18px Space').catch(()=>{});fit();createSprites();save();
requestAnimationFrame(t=>{time=t;if(s.level)announceReef();frame(t)});
