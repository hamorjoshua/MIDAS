// Select solely on the original training block. Reuse the same repair policy
// as the published fixed-plan benchmark, without charter-aware corrections.
import {readFileSync} from 'node:fs';
import * as g from './game.mjs';
import {split} from './portfolio.mjs';
import {charterVerdict} from './charter.mjs';
import {witness} from './concessions.mjs';

const {training,unseen}=split();
const path=new URL('../../docs/balance/MIDAS-alternatives.json',import.meta.url);
const prior=JSON.parse(readFileSync(path)).differentFounders.fixed.plan;
const candidates=new Set([prior.join(' ')]);
for(const seed of training){
  for(const lane of [0,1,3,null]){
    const route=witness(seed,lane,false);
    if(route)candidates.add(route.orders);
  }
}

function measure(plan,seeds){
  let standard=0,charter=0;
  for(const seed of seeds){
    const z=g.scenario(seed);
    let state=g.initial(z);
    for(const [i,request] of plan.entries()){
      const move=g.repair(state,request,i+1,z);
      state=g.step(state,move,i+1,z);
    }
    const score=charterVerdict(state,z);
    if(score.standard)standard++;
    if(score.win)charter++;
  }
  return {standard,charter};
}

const options=[...candidates].map(line=>line.split(' ')).map(plan=>({plan,train:measure(plan,training)}));
const best=options.slice().sort((a,b)=>b.train.charter-a.train.charter)[0];
console.log({candidates:options.length,training:training.length,evaluation:unseen.length,
  prior:measure(prior,unseen),best:{...best,held:measure(best.plan,unseen)}});
