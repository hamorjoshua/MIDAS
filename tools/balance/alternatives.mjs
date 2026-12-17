// Re-plan from the start when a privilege is unavailable. Replaying a
// double-investment line with single layers answers a different question.
import * as g from './game.mjs';
import {search} from './search.mjs';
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
// Train both strategies separately on each ruleset. The evaluation seeds
// keep their A signatures, calendars and heights in both arms.
const {training,unseen}=split();
function bench(layout,checkLater=false){
  const train=training.map(layout),held=unseen.map(layout);
  const options=[g.previousPlan,...g.references,...train.flatMap(z=>search(z,12).examples.map(x=>x.plan))];
  function best(group){
    const a=train.filter(group),b=held.filter(group);
    const selected=options.map(plan=>({plan,train:measure(plan,a,true).wins})).sort((x,y)=>y.train-x.train)[0];
    return {...selected,held:measure(selected.plan,b,true)};
  }
  function selector(start){
    const signatures=new Set(train.map(z=>z.founders.slice(start,start+3)));
    if(signatures.size!==6)throw Error('Training omitted a signature');
    const families=[...signatures].map(initial=>({
      initial,...best(z=>z.founders.startsWith(initial,start))
    }));
    return {families,byFounder:families.reduce((n,x)=>n+x.held.wins,0)};
  }
  const result={fixed:best(()=>true),...selector(0)};
  // Check that the same shortcut did not simply move to another district.
  if(checkLater)result.later={B:selector(3),C:selector(6),D:selector(9)};
  return result;
}
const synchronized=bench(g.scenarioV2);
const differentFounders=bench(g.scenario,true);
function confirm(seeds,layout,plans){
  const boards=seeds.map(layout);
  const wins=({families},start)=>families.reduce((n,{initial,plan})=>
    n+measure(plan,boards.filter(z=>z.founders.startsWith(initial,start)),true).wins,0);
  const result={fixed:measure(plans.fixed.plan,boards,true).wins,A:wins(plans,0)};
  if(plans.later){
    for(const [district,selector] of Object.entries(plans.later)){
      result[district]=wins(selector,3*'ABCD'.indexOf(district));
    }
  }
  return result;
}
// Replay the old plans unchanged, too. Retraining could discard a durable plan.
const previousPlans=confirm(unseen,g.scenario,synchronized);
// Exclude both 480-seed development blocks and test the stored choices
// again on the rest of the catalogue without further plan selection.
const rest=split(true).unseen.slice(960);
const remaining={
  total:rest.length,
  synchronized:confirm(rest,g.scenarioV2,synchronized),
  differentFounders:confirm(rest,g.scenario,differentFounders)
};
console.log(JSON.stringify({version:g.rulesVersion,width,summary,rows,synchronized,differentFounders,previousPlans,remaining},null,2));
