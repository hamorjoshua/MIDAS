// Re-plan from the start when a privilege is unavailable. Replaying a
// double-investment line with single layers answers a different question.
import * as g from './game.mjs';
import {search,replay} from './search.mjs';
import {split,measure} from './portfolio.mjs';
const rows=[],width=24;
const treatments={
  free:{lanes:[undefined]},
  withoutB:{allow:(_,m)=>!m.startsWith('B')},
  withoutF:{allow:(_,m)=>!m.startsWith('F')},
  withoutN:{allow:(_,m)=>!m.startsWith('N')},
  ordinary:{allow:(_,m)=>m.length<=4},
  finish:{lanes:['finish'],allow:(s,m,t)=>s.done===Math.floor((t-1)/4)}
};
for(const seed of split().unseen.slice(0,32)){
  const z=g.scenario(seed), row={seed};
  for(const [label,treatment] of Object.entries(treatments)){
    let best;
    search(z,width,{...treatment,visit:(plan,score)=>{
      if(label==='finish'&&score.districts!==4)return;
      const margin=score.scores[0]-score.goal;
      if(!best||margin>best.margin)best={plan:plan.join(' '),margin,powers:score.powers,completed:score.districts};
    }});
    row[label]=best??null;
  }
  rows.push(row);
}
const summary={};
for(const k of Object.keys(treatments)){
  const found=rows.map(x=>x[k]).filter(Boolean);
  summary[k]={found:found.length,allFour:found.filter(x=>x.completed===4).length};
}
// Can a fixed plan exploit the founding signature? Learn one per first district
// using only training boards. Compare with independently changing B, C and D.
const {training,unseen}=split();
function layout(i,mixed){
  const z=g.scenario(i);
  if(!mixed)return z;
  const stacks=[z.founders.slice(0,3)];
  for(let d=1;d<4;d++){
    const k=(Math.floor(i/6**d)+i)%6;
    stacks.push(g.scenario(k*1792).founders.slice(d*3,d*3+3));
  }
  return {...z,founders:stacks.join('')};
}
function bench(mixed){
  const train=training.map(i=>layout(i,mixed)),held=unseen.map(i=>layout(i,mixed));
  const options=[g.previousPlan,...g.references,...train.flatMap(z=>search(z,12).examples.map(x=>x.plan))];
  function best(group){
    const a=train.filter(group),b=held.filter(group);
    const selected=options.map(plan=>({plan,train:measure(plan,a,true).wins})).sort((x,y)=>y.train-x.train)[0];
    return {...selected,held:measure(selected.plan,b,true)};
  }
  const fixed=best(()=>true);
  const families=Array.from(new Set(train.map(z=>z.founders.slice(0,3)))).map(initial=>({initial,...best(z=>z.founders.startsWith(initial))}));
  return {fixed,families,byFounder:families.reduce((n,x)=>n+x.held.wins,0)};
}
console.log(JSON.stringify({width,summary,rows,synchronized:bench(false),differentFounders:bench(true)},null,2));
