import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './game.mjs';
import {replay,search} from './search.mjs';
const z=g.scenario(0);
function play(plan,scenario=z) {
  let s=g.initial(scenario);
  for(const [i,m] of plan.entries()) {
    assert(g.orders(s,i+1,scenario).includes(m));
    s=g.step(s,m,i+1,scenario);
    if(s.lost) break;
  }
  return s;
}

test('all reference solutions replay as wins',()=>{
  for (const plan of g.references) assert(replay(plan,z).win);
});
test('distinct layouts and deterministic step without input mutation',()=>{
  const layouts=new Set();
  for(let i=0;i<1792;i++) layouts.add(JSON.stringify(g.scenario(i)));
  assert.equal(layouts.size,1792);
  for(let i=0;i<8;i++) {
    const board=g.scenario(i),s=g.initial(board);
    const before=JSON.stringify([board,s]),m=g.orders(s,1,board).at(-1);
    const first=g.step(s,m,1,board);
    assert.deepEqual(g.step(s,m,1,board),first);
    assert.equal(JSON.stringify([board,s]),before);
  }
});
test('search discovers a winning route on a generated board and reproduces it',()=>{
  const board=g.scenario(2);
  const r=search(board,48);
  assert(r.found>0);
  for (const ex of r.examples) assert.deepEqual(replay(ex.plan,board),ex.score);
});

test('the new signatory pays compensation immediately',()=>{
  const a=play(['UA31']);
  assert.equal(a.stacks[2],'WUV');
  assert.deepEqual(a.cash,[5,2,4]);
  assert(!g.orders(g.initial(z),1,z).includes('BUA22'));
});
test('privileges change the personal target and completed districts',()=>{
  const [p,q]=g.references.map(plan=>play(plan));
  assert.deepEqual([p.scores,q.scores],[[33,-3,1],[35,0,16]]);
  assert.deepEqual([p.done,q.done,g.verdict(p).goal,g.verdict(q).goal],[3,4,28,34]);
  assert.deepEqual([p.cash[0],q.cash[0]],[22,14]);
});

test('six founding arrangements and a legal repair that buys no new privilege',()=>{
  const founders=new Set();
  for(let i=0;i<6;i++){
    const board=g.scenario(i*1792);
    assert.deepEqual(board.heights,z.heights);
    assert.equal(board.schedule,z.schedule);
    founders.add(board.founders);
    const s=g.initial(board);
    for(let j=0;j<12;j+=3)assert.equal(s.stacks.slice(j,j+3).sort().join(''),'UVW');
    const alt=g.repair(s,'UD32',1,board);
    assert(g.orders(s,1,board).includes(alt));
    assert.equal(alt.length,4);
  }
  assert.equal(founders.size,6);
});

test('money and signatures for the matched four-district and ordinary comparisons',async()=>{
  const {readFileSync}=await import('node:fs');
  const report=JSON.parse(readFileSync(new URL('../../docs/balance/MIDAS-alternatives.json',import.meta.url)));
  assert.equal(report.rows.length,32);
  let wins=0;
  for(const r of report.rows){
    const z=g.scenario(r.seed);
    assert.equal(z.heights.reduce((a,b)=>a+b)-12-2*g.horizon,7);
    for(const k of Object.keys(report.summary)){
      const x=r[k];
      if(!x)continue;
      const plan=x.plan.split(' '),result=replay(plan,z);
      assert(result.win);
      assert.equal(result.scores[0]-result.goal,x.margin);
      if(k.startsWith('without'))assert(!result.powers.includes(k.at(-1)));
      if(k==='ordinary')assert.equal(result.powers,'');
      if(k==='finish'){
        assert.equal(result.districts,4);
        assert(plan.filter(m=>m.endsWith('2')).length>=7);
        wins++;
      }
    }
    assert(r.ordinary);
  }
  assert.equal(wins,report.summary.finish.found);
});
