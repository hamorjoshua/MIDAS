import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from './game.mjs';
import {resume,forecast,verb,finding} from './ledger.mjs';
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

test('each A signature admits every later ledger and valid district heights',()=>{
  const layouts=new Set();
  const counts=new Map();
  for(let i=0;i<g.catalogSize;i++){
    const current=g.scenario(i);
    layouts.add(JSON.stringify(current));
    for(let j=0;j<12;j+=3){
      const height=current.heights.slice(j,j+3).reduce((a,b)=>a+b);
      assert(height>=9&&height<=11);
    }
    for(let j=0;j<12;j+=3)assert.equal([...current.founders.slice(j,j+3)].sort().join(''),'UVW');
    counts.set(current.founders,(counts.get(current.founders)??0)+1);
  }
  assert.equal(layouts.size,g.catalogSize);
  assert.equal(counts.size,6**4);
  for(const n of counts.values())assert(n===8||n===9);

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

test('every offered game wins on legal replay and restores identical payers',()=>{
  for(const {seed,level} of g.deals){
    const board=g.scenario(seed);
    let example;
    for(const width of [8,16,32,64,128,256]){
      example=search(board,width,{level}).examples[0];
      if(example)break;
    }
    assert(example);
    const game=resume({seed,history:example.plan});
    assert.deepEqual(g.verdict(game.s,level),example.score);
    assert.equal(example.score.win,true);
    assert(!finding(game).includes('undefined'));
    assert.deepEqual(game.s.stacks.map(x=>x.length),game.courses.map(x=>x.length));
    assert.deepEqual(game.s,play(example.plan,board));
  }
});
test('every missing building charges the full required heights to all three patrons',()=>{
  const board={...z,founders:'UUUVVVWWWUUU',heights:[4,4,4,...z.heights.slice(3)]};
  const s=g.initial(board);
  s.stacks[0]=s.stacks[1]='UUUU';
  s.cash=[0,0,0];
  const end=g.step(s,'-',4,board);
  assert.deepEqual(end.scores,[-12,0,0]);
  assert.equal(end.done,0);
});
test('an early seal pays once at the next deadline even in a later district',()=>{
  const board={...z,founders:'VVVUUUVVVWWW',heights:Array(12).fill(4),schedule:'VVVVVVVVVVVVVVVV'};
  const s=g.initial(board);
  s.stacks[3]='UUU';
  const sealed=g.step(s,'UB11',3,board);
  assert.equal(sealed.income[0],1);
  assert.equal(sealed.cash[0],s.cash[0]);
  const due=g.step(sealed,'-',4,board);
  assert.equal(due.income[0],0);
  assert.equal(due.cash[0],sealed.cash[0]+2);
  assert.equal(g.step(due,'-',5,board).income[0],0);
  const same=g.step(s,'UB11',4,board);
  assert.equal(same.cash[0],s.cash[0]+1);
  assert.equal(same.income[0],0);
  assert.notEqual(g.key(sealed,3),g.key({...sealed,income:[0,0,0]},3));
});
test('stipend, compensation, support and nomination agree with the signed history',()=>{
  const game=resume({seed:4,history:[]});
  const {s,z}=game;
  assert.deepEqual(verb(s,'UA11'),{label:'Take bond',cost:2,fee:'1 to North'});
  assert.equal(verb(s,'VA11').label,'Support North');
  const signed=resume({seed:4,history:['VA11']});
  assert.equal(signed.courses[0][1],'You');
  assert.equal(signed.s.stacks[0][1],'V');
  const options=g.orders({...s,cash:[0,3,3]},1,z);
  assert(options.includes('VA11'));
  assert(!options.includes('UA11'));
  assert(!options.some(m=>m.startsWith('F')));
  assert.throws(()=>resume({seed:4,history:['FUA11']}));
  assert.throws(()=>resume({seed:2,history:[]}));
  for(const m of g.orders(s,1,z)){
    const result=forecast(game,m,0);
    assert.deepEqual(result.next,resume({seed:4,history:[m]}).s);
    assert.deepEqual(result.scores,play([m,'-','-','-'],z).scores);
    assert.match(result.reply,/West/);
  }
  const n=resume({seed:4,history:['NWA11']});
  assert.equal(g.verdict(n.s).goal,g.targets.standard+2);
  assert(!g.orders(n.s,2,n.z).some(m=>m.startsWith('N')));
  const both={...s,powers:'BN'};
  assert.equal(g.verdict(both,'lesson').goal,g.targets.lesson+8);
});

test('the twelve seed fixtures match the rules and targets',()=>{
  const data=JSON.parse(readFileSync(new URL('../../scenarios.json',import.meta.url)));
  assert.equal(data.rules,g.rulesVersion);
  assert.equal(data.game,g.game);
  assert.deepEqual(data.targets,g.targets);
  assert.equal(new Set(data.boards.map(row=>row.seed)).size,12);
  for(const row of data.boards)assert.deepEqual(row.scenario,g.scenario(row.seed));
});

test('bond totals include intervening deadlines for a later district',()=>{
  const game=resume({seed:g.deals[0].seed,history:[]});
  for(const m of g.orders(game.s,1,game.z)){
    const ledger=resume({seed:game.deal.seed,history:[m,...Array(7).fill('-')]});
    assert.equal(forecast(game,m,1).total,ledger.s.scores[0]);
  }
});
