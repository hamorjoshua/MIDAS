import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from './game.mjs';
import {deal} from './deal.mjs';
import {replay,search} from './search.mjs';
import {measure,split} from './portfolio.mjs';
const reportFor=name=>JSON.parse(readFileSync(new URL('../../docs/balance/MIDAS-'+name+'.json',import.meta.url)));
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
test('each A signature admits every later ledger and keeps its original calendar',()=>{
  const layouts=new Set();
  const counts=new Map();
  for(let i=0;i<g.catalogSize;i++){
    const current=g.scenario(i),previous=g.scenarioV2(i);
    layouts.add(JSON.stringify(current));
    assert.equal(current.schedule,previous.schedule);
    assert.deepEqual(current.heights,previous.heights);
    assert.equal(current.founders.slice(0,3),previous.founders.slice(0,3));
    for(let j=0;j<12;j+=3)assert.equal([...current.founders.slice(j,j+3)].sort().join(''),'UVW');
    counts.set(current.founders,(counts.get(current.founders)??0)+1);
  }
  assert.equal(layouts.size,g.catalogSize);
  assert.equal(counts.size,6**4);
  for(const n of counts.values())assert(n===8||n===9);
  assert.deepEqual(g.scenario(0),g.scenarioV2(0));
});
test('deterministic step without input mutation',()=>{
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
test('the uncached dealer finds ordinary wins missed by the general beam',()=>{
  for(const seed of [4951,7772,8285]){
    const result=deal(seed);
    assert.equal(result.status,'verified');
    assert.equal(result.board.seed,seed);
    assert.equal(result.board.standardVerified,true);
    const z=g.scenario(seed);
    const witness=replay(g.construct(z),z);
    assert(witness.win);
    assert.equal(witness.powers,'');
  }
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

test('both the original and retrained six-plan selectors replay on all evaluation boards',()=>{
  const report=reportFor('alternatives');
  assert.equal(report.version,g.rulesVersion);
  const {training,unseen}=split();
  for(let i=0;i<12;i+=3)assert.equal(new Set(training.map(seed=>g.scenario(seed).founders.slice(i,i+3))).size,6);
  const oldBoards=unseen.map(g.scenarioV2),newBoards=unseen.map(g.scenario);
  function evaluate({families},boards,start){
    assert.equal(new Set(families.map(x=>x.initial)).size,6);
    let byFounder=0,covered=0;
    for(const {plan,initial} of families){
      const group=boards.filter(z=>z.founders.startsWith(initial,start));
      byFounder+=measure(plan,group,true).wins;
      covered+=group.length;
    }
    assert.equal(covered,480);
    return byFounder;
  }
  const {synchronized:old,differentFounders:current,previousPlans}=report;
  assert.equal(evaluate(old,oldBoards,0),317);
  assert.equal(measure(old.fixed.plan,oldBoards,true).wins,183);
  assert.equal(evaluate(old,newBoards,0),previousPlans.A);
  assert.equal(measure(old.fixed.plan,newBoards,true).wins,previousPlans.fixed);
  assert.equal(measure(current.fixed.plan,newBoards,true).wins,current.fixed.held.wins);
  for(const [district,selector] of Object.entries({A:current,...current.later})){
    assert.equal(evaluate(selector,newBoards,3*'ABCD'.indexOf(district)),selector.byFounder);
    assert(selector.byFounder<old.byFounder);
  }
  assert(Math.max(current.fixed.held.wins,previousPlans.fixed,previousPlans.A)<old.byFounder);
});

test('one later correction rescues a campaign after V changes a reply',()=>{
  const report=reportFor('patronage');
  assert.equal(report.version,g.rulesVersion);
  const {seed,plan,replyTurn,excluded,edit}=report.recovery.example;
  const z=g.scenario(seed),orders=plan.split(' ');
  assert(replay(orders,z).win);
  const state=play(orders.slice(0,replyTurn-1),z);
  const move=orders[replyTurn-1];
  g.step(state,move,replyTurn,z,event=>{
    assert.equal(event.rival,'V');
    assert.equal(event.index,excluded);
  });
  const changed=g.withoutProject(state,move,replyTurn,z,excluded);
  assert(!replay(orders,z,undefined,changed,replyTurn).win);
  assert(edit.turn>replyTurn);
  orders[edit.turn-1]=edit.move;
  assert(replay(orders,z,undefined,changed,replyTurn).win);
});

test('money and signatures for the matched four-district and ordinary comparisons',()=>{
  const report=reportFor('alternatives');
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
