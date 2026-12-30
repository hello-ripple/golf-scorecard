const assert=require('node:assert/strict');
const {HOLES,shots,holeStats,totals,normaliseRound}=require('./scoring.js');
for(const tee of ['white','red']){
 const r=normaliseRound({tee,handicap:17});
 assert.equal(HOLES.length,18);
 assert.equal(totals(r).par,63);
 assert.equal(new Set(HOLES.map(h=>h[tee].si)).size,18);
 for(let hc=0;hc<=54;hc++){
  r.handicap=hc;assert.equal(totals(r).shots,hc);
  for(const h of HOLES)r.scores[h.id]=h[tee].par+shots(hc,h[tee].si);
  assert.equal(totals(r).points,36);assert.equal(totals(r).net,63);
 }
 r.scores={};r.handicap=17;const h=HOLES[0];r.scores[h.id]='P';
 assert.equal(totals(r).points,0);assert.equal(totals(r).played,1);assert.equal(totals(r).numeric,0);
 r.scores[h.id]=h[tee].par+shots(17,h[tee].si)-1;
 assert.equal(holeStats(h,r).points,3);
 assert.equal(totals(r).numeric,1);
}
assert.equal(shots(18,18),1);assert.equal(shots(19,1),2);assert.equal(shots(54,18),3);
assert.deepEqual(normaliseRound({handicap:99,tee:'bad',scores:{'10':'P','11':21,'12a':3.5,'12b':4}}),{player:'',tee:'white',handicap:54,scores:{'10':'P','12b':4}});
console.log('Scoring tests passed: both tees, each handicap 0–54, net par, pickups, validation.');
