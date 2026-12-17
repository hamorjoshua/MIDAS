import * as g from './game.mjs';

export const name={U:'You',V:'North',W:'West'};
export const districts=['Arcade','Market','Harbor','Citadel'];
export const privilege={B:'Double',N:'Nominate'};
export const points=x=>x<0?'−'+(-x):x?'+'+x:'0';
export const due=j=>4*(1+Math.floor(j/3));

export function resume({seed,history}){
  const deal=g.deals.find(d=>d.seed===seed);
  if(!deal||!Array.isArray(history)||history.length>16)throw Error('Unknown ledger');
  const z=g.scenario(seed), courses=[...z.founders].map(()=>['Founding']);
  let s=g.initial(z);
  for(const [i,m] of history.entries()){
    if(!g.orders(s,i+1,z).includes(m))throw Error('Invalid order');
    if(m!=='-'){
      const j=g.ids.indexOf(m.slice(-3,-1));
      for(let n=0;n<Number(m.at(-1));n++)courses[j].push('You');
    }
    s=g.step(s,m,i+1,z,({index,rival})=>{
      if(index>=0)courses[index].push(name[rival]);
    });
  }
  return {deal,z,s,courses,t:history.length+1,history};
}
export function verb(s,m){
  if(m==='-')return {label:'Pass',cost:0,fee:'No fee'};
  const j=g.ids.indexOf(m.slice(-3,-1)), top=s.stacks[j].at(-1);
  const patron=m.at(-4), n=+m.at(-1), changed=top!==patron;
  const label=n===2?'Double':patron==='U'?(changed?'Take bond':'Build'):
    (changed?'Nominate ':'Support ')+name[patron];
  return {label,cost:n+Number(changed),fee:changed?'1 to '+(top==='U'?'you':name[top]):'No fee'};
}
export function reply({rival,project,candidates}){
  const who=name[rival];
  if(project==='-')return who+' passes · no affordable work';
  const [a,b]=candidates.slice().sort((x,y)=>y.score-x.score);
  const why=!b?'only affordable site':
    rival==='V'&&due(a.j)!==due(b.j)?'earliest deadline':
    rival==='V'&&a.seal!==b.seal?'can finish it':
    rival==='W'&&(a.seal&&a.steal)!==(b.seal&&b.steal)?'takes and seals it':
    a.steal!==b.steal?'can take the name':a.n!==b.n?'tallest site':'first site in a tie';
  return who+' → '+project+' · '+why;
}
export function opens(s,z,d){
  return z.heights.slice(3*d,3*d+3).every((h,i)=>s.stacks[3*d+i].length===h);
}
export function contributions(s,z,d){
  const sign=opens(s,z,d)?1:-1;
  return z.heights.slice(3*d,3*d+3).map((h,i)=>({j:3*d+i,owner:s.stacks[3*d+i].at(-1),score:sign*h}));
}
export function forecast({s,z,t},m,d){
  if(!g.orders(s,t,z).includes(m))throw Error('Illegal draft');
  let event;
  const next=g.step(s,m,t,z,e=>event=e);
  let at=next;
  for(let p=t+1;p<=4*d+4;p++)at=g.step(at,'-',p,z);
  const scores=[0,0,0];
  for(const {score,owner} of contributions(at,z,d))scores[g.houses.indexOf(owner)]+=score;
  return {next,reply:reply(event),scores,total:at.scores[0],open:opens(at,z,d)};
}
// Hold the other results fixed. Attribute a pivotal score only when removing
// that one entry changes the verdict. Separate the three-district condition.
export function finding({s,z,deal}){
  const result=g.verdict(s,deal.level);
  const sites=districts.flatMap((_,d)=>contributions(s,z,d));
  if(s.done<3){
    const j=z.heights.findIndex((h,i)=>s.stacks[i].length<h);
    return 'Too few districts opened. '+g.ids[j]+' fell short in '+districts[Math.floor(j/3)]+'.';
  }
  for(const {owner,score,j} of sites.toReversed()){
    const scores=s.scores.slice();
    scores[g.houses.indexOf(owner)]-=score;
    if(g.verdict({...s,scores},deal.level).win!==result.win){
      return g.ids[j]+' was pivotal. Without its '+points(score)+' for '+(owner==='U'?'you':name[owner])+', the result flips.';
    }
  }
  const major=sites.filter(x=>x.owner==='U').sort((a,b)=>result.win?b.score-a.score:a.score-b.score)[0];
  return 'No single score decided it.'+(major?' Your '+g.ids[major.j]+' scored '+points(major.score)+'.':' You held no names.');
}
