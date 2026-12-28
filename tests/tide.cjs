// Run with node tests/tide.cjs. No browser, network or dependencies required.
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const {runInNewContext}=require('node:vm');
const math=Object.create(Math);
let seed=941;
math.random=()=>((seed=seed*16807%2147483647)/2147483647);
const {stages,treasures,level,fresh,near,row,positions,biome,frostCount,pearlCount,pressure,cap,impact,trace,flood}=runInNewContext(
 readFileSync(join(__dirname,'..','tide.js'),'utf8')+
 '\n;({stages,treasures,level,fresh,near,row,positions,biome,frostCount,pearlCount,pressure,cap,impact,trace,flood})',{Math:math});
const meta={wins:0,loot:0,best:0};
for(let i=0;i<stages.length;i++)for(let n=0;n<100;n++){
 const s=fresh(meta);s.level=i;
 if(n%2)s.relics=treasures.map((_,j)=>j);
 level(s);
 const keys=positions(s);
 const connected=flood(keys.filter(j=>row(j)===0),j=>j in s.grid);
 assert.equal(connected.size,keys.length,'floating reef '+i);
 assert.equal(pearlCount(s),stages[i][4]);
 assert.equal(frostCount(s),biome(s).frost||0);
 for(const j of Object.keys(s.features))assert(s.grid[j]<5);
 for(const angle of [0,.16,-.51,1.215,-1.215]){
  const p=trace(s,angle);
  assert(!(p.slot in s.grid)&&Number.isFinite(p.dist)&&p.dist>0);
  assert(row(p.slot)===0||near(p.slot).some(j=>j in s.grid));
 }
 if(!i){impact(s,trace(s,0),meta);assert(s.points>0)}
}
function test(grid,features={},relics=[],slot=0,mods={}){
 const s=Object.assign(fresh(meta),{grid,features,relics},mods);
 const event=impact(s,{slot,bounce:0},meta);
 return {s,event}
}
const chain=test({1:0,2:0,3:1,4:2,5:4,6:3,16:2},{1:'mine',2:'jet',4:'mine'});
assert.equal(chain.event.effects.length,3);
assert.equal(chain.event.pop.length+chain.event.fall.length,8);
assert.equal(chain.s.state,'draft');
assert.equal(new Set(chain.s.choices).size,3);
assert.equal(test({1:3,2:0},{1:'prism'}).event.pop.length,3);
assert.equal(test({1:3,2:0}).event.pop.length,0);
const ice=test({1:0,2:0,3:1},{2:'frost'});
assert.equal(ice.s.grid[2],0);
assert.equal(ice.s.features[2],undefined);
assert.equal(test({1:0,2:0,3:1},{2:'frost'},[15]).s.grid[2],undefined);
const tossed=test({1:1,2:1,3:3},{},[17],0,{jelly:true});
assert.equal(tossed.s.features[0],'prism');
assert.equal(tossed.s.charge,cap(tossed.s));
assert.equal(tossed.s.jelly,false);
const relics=Array.from({length:13},(_,i)=>i);
const last=test({1:0,2:0,3:5},{},relics,0,{level:stages.length-1});
assert.equal(last.s.state,'won');
assert.equal(meta.wins,1);
for(const i of [6,7,10,11]){
 const rules=biome({level:i});
 const {s}=test({1:0,2:0,8:2,12:3},{1:'frost'},[],0,{level:i,drops:(rules.drops||1)-1,relics:[15]});
 assert.equal(s.state,'draft','objective '+i);
}
const old=fresh(meta);delete old.features;delete old.drops;
impact(old,trace(old,0),meta);
assert.equal(old.shots,1);
assert(JSON.parse(JSON.stringify(old)).features);
console.log('PASS',stages.length*100,'generated reefs, chain reactions, shield, prism, riptide, objectives and old saves');
