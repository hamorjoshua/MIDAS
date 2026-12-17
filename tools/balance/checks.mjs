import * as g from './game.mjs';
import {search} from './search.mjs';

// The two old shortcuts and a prior Double line remain regression probes.
export const benchmarks=[
  'UA31 UA31 UA11 UA21 UB11 UB11 UB21 UB31 UD21 UD21 UD21 UD31 UD31 UD31 UD11 UD11',
  'UA31 UA31 UA11 UA21 UB31 UB21 UB11 UB11 UD31 UD31 UD31 UD11 UD11 UD11 UD21 UD21',
  'UA31 UA31 UA11 UA21 UC11 BUC12 UC32 UC32 UC21 UD32 UC21 UD31 UD11 UD11 UD21 UD21'
].map(line=>line.split(' '));

// Value completed districts, owned seals and progress, with double weight
// on the nearer deadline. Price privileges against the extra target.
export function value(s,t,z){
  let v=100*s.done+3*s.scores[0]+Math.min(s.cash[0],5)/4-3*(g.verdict(s).goal-g.targets.standard);
  const start=3*Math.floor(t/4);
  for(let j=start;j<Math.min(12,start+6);j++){
    const n=s.stacks[j].length,mine=s.stacks[j].at(-1)==='U',full=n===z.heights[j];
    const stake=mine?(full?4*n:n):full?-2*n:0;
    v+=(j<start+3?2:1)*(4*n+stake);
  }
  return v;
}

// Constrain each deadline, even when the search lane prefers a different
// outcome. A missed search supplies no proof of impossibility.
function found(board,skip,ordinary){
  let win=false;
  search(board,16,{
    lanes:[skip??'finish'],
    allow(s,m,t){
      const closed=Math.floor((t-1)/4);
      return s.done===closed-Number(skip!==null&&skip<closed)&&(!ordinary||m.length<=4);
    },
    visit(plan,score){
      if(score.districts===(skip===null?4:3))win=true;
    }
  });
  return win;
}

export function strategies(sample,bot,plans){
  const counts={A:0,B:0,C:0,D:0,allFour:0,ordinaryC:0};
  for(const seed of sample){
    const board=g.scenario(seed);
    const {state,win}=bot(board);
    for(const [i,district] of [...'ABCD'].entries()){
      const ordinary=found(board,i,true);
      if(i===2&&ordinary)counts.ordinaryC++;
      const missed=win&&board.heights.slice(i*3,i*3+3).some((h,j)=>state.stacks[i*3+j].length<h);
      if(missed||ordinary||found(board,i,false))counts[district]++;
    }
    if((win&&state.done===4)||found(board,null,false))counts.allFour++;
  }
  const repaired=plans.map(plan=>sample.filter(seed=>{
    const z=g.scenario(seed);
    let s=g.initial(z);
    for(const [i,order] of plan.entries())s=g.step(s,repair(s,order,i+1,z),i+1,z);
    return g.verdict(s).win;
  }).length);
  const strongest=Math.max(...repaired);
  console.log('Most wins after legal substitutions',strongest);
  if(strongest>sample.length/4)throw Error('Repaired plan above 25%');
  return counts;
}
function repair(s,requested,t,z,options=g.orders(s,t,z)) {
  if(options.includes(requested)) return requested;
  const move=requested.slice(-4), power=requested.length===5?requested[0]:'';
  let best='-',least=Infinity;
  for (const candidate of options) {
    if(candidate==='-' || (candidate.length===5 && candidate[0]!==power)) continue;
    const alt=candidate.slice(-4);
    const cost=64*+(alt[1]!==move[1])+32*+(alt[0]!==move[0])+
      16*+(alt[2]!==move[2])+8*+(alt[3]!==move[3])+4*+(candidate.length!==requested.length);
    if (cost<least) {best=candidate;least=cost;}
  }
  return best;
}
