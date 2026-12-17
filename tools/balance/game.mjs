import {search} from './search.mjs';

export const rulesVersion=3, catalogSize=10752;
export const targets=Object.freeze({"lesson":24,"standard":28,"distinction":32});
export const game='MIDAS', horizon=16, checkpoint=4;
export const references=[
  'UA31 UA31 UA11 UA21 UB31 UB21 UB31 UB11 UD31 UD31 UD31 UD11 UD11 UD11 UD21 UD21'.split(' '),
  'BUA12 UB11 UA31 UB12 UC22 UC22 UB31 UB21 UC31 UC11 UC31 UD22 UD22 UD31 UD31 UD32'.split(' ')
];
const ids=Array.from({length:12},(_,j)=>'ABCD'[Math.floor(j/3)]+(1+j%3));
const houses='UVW', fees={B:6,F:3,N:2};
const permutations=['UVW','VWU','WUV','UWV','VUW','WVU'];
const calendars=7*256;
const opening=['UVW','WVU','VUW','WUV'];

// Earlier saves use their own board. Keep the old generator for paired trials.
export const scenarioV2=seed=>generate(seed,false);
export const scenario=seed=>generate(seed,true);

function generate(seed,localFounders) {
  // Each group of four periods gives two moves to each sponsor.
  const calendar=seed*613%calendars;
  let id=calendar;
  const middle=[[4,4,4],[3,4,5],[5,4,3],[4,5,3],[3,5,4],[4,3,5],[5,3,4]][id%7];
  id=Math.floor(id/7);
  let schedule='';
  for(let j=0;j<4;j++) {
    schedule+=['VWVW','VWWV','WVVW','WVWV'][id%4];
    id=Math.floor(id/4);
  }
  // Keep A for a paired comparison. Group calendars by height before
  // extracting base-six offsets, so B sees all six orders in training.
  // Each A sees every later ledger eight or nine times.
  const first=(Math.floor(seed/calendars)+seed%calendars)%6;
  const ledger=localFounders ? 256*(calendar%7)+Math.floor(calendar/7) : 0;
  const offsets=[0,ledger%6,Math.floor(ledger/6)%6,Math.floor(ledger/36)%6];
  const founders=opening.map((district,i)=>{
    const names=permutations[(first+offsets[i])%6];
    return [...district].map(x=>names[houses.indexOf(x)]).join('');
  }).join('');
  return {founders,heights:[3,3,4,...middle,4,5,5,5,5,5],schedule};
}
export function initial(z=scenario(0)) {
  return {stacks:[...z.founders],cash:[5,3,3],scores:[0,0,0],income:[0,0,0],powers:'',done:0};
}
function available(s,t,z) {
  const list=[];
  for (let j=0;j<12;j++) {
    const end=4*(1+Math.floor(j/3));
    if (t<=end && t>end-8 && s.stacks[j].length<z.heights[j]) list.push(j);
  }
  return list;
}
function price(s,i,j,name,n,powers) {
  return n + +(name!==s.stacks[j].at(-1) && (i!==0 || !powers.includes('F')));
}
function place(s,i,j,b,n) {
  const old=s.stacks[j].at(-1);
  const cost=price(s,i,j,b,n,s.powers);
  s.cash[i]-=cost;
  s.cash[houses.indexOf(old)]+=cost-n;
  s.stacks[j]+=b.repeat(n);
}
export function orders(s,t,z) {
  const legal=['-'],projects=available(s,t,z);
  for (const add of ['','B','F','N']) {
    if (add && s.powers.includes(add)) continue;
    const powers=s.powers+add;
    for (const j of projects) {
      const old=s.stacks[j].at(-1);
      for(const b of houses) {
        if (b!=='U' && b!==old && !powers.includes('N')) continue;
        if (price(s,0,j,b,1,powers)<=s.cash[0]+1) legal.push(add+b+ids[j]+'1');
      }
      if (old==='U' && powers.includes('B') && s.cash[0]+1>=2 &&
          s.stacks[j].length+2<=z.heights[j]) legal.push(add+'U'+ids[j]+'2');
    }
  }
  return legal;
}
export function step(input,m,t,z,observe) {
  return simulate(input,m,t,z,observe,-1);
}
// For attribution experiments only. Change one response to the next legal
// candidate, then resume normal rival play on the resulting position.
export function withoutProject(input,m,t,z,excluded) {
  return simulate(input,m,t,z,null,excluded);
}
function simulate(input,m,t,z,observe,excluded) {
  const s={...input,stacks:input.stacks.slice(),scores:input.scores.slice(),
    income:input.income.slice(),cash:input.cash.slice()};
  s.cash[0]++;
  if (m!=='-') {
    if (m.length===5) s.powers=[...s.powers,m[0]].sort().join('');
    place(s,0,ids.indexOf(m.slice(-3,-1)),m.at(-4),+m.at(-1));
  }
  const b=z.schedule[t-1],i=houses.indexOf(b);
  s.cash[i]++;
  let best=-1,value=-Infinity;
  for (const j of available(s,t,z)) {
    if (j===excluded || price(s,i,j,b,1,'')>s.cash[i]) continue;
    const n=s.stacks[j].length, seal=n+1===z.heights[j], steal=s.stacks[j].at(-1)!==b;
    // Multipliers exceed all lower criteria combined. First index breaks remaining ties.
    const local=z.mandate==='incumbent'?20*seal-10*steal:20*seal+10*steal;
    const score=i===1 ? -100*Math.floor(j/3)+local+n : 20*(seal&&steal)+10*steal+n;
    if (score>value) {best=j;value=score;}
  }
  if (observe) observe({rival:b,project:ids[best]??'-',index:best,
    before:{...s,cash:s.cash.slice(),stacks:s.stacks.slice(),scores:s.scores.slice(),income:s.income.slice()}});
  if (best!==-1) place(s,i,best,b,1);
  if (t%4===0) {
    const idx=3*(t/4-1), district=[idx,idx+1,idx+2];
    const ok=district.every(j=>s.stacks[j].length===z.heights[j]);
    if (ok) s.done++;
    for (const j of district) {
      const sponsor=houses.indexOf(s.stacks[j].at(-1));
      s.scores[sponsor]+=(ok?1:-1)*s.stacks[j].length;
      if (ok) s.income[sponsor]++;
    }
    for (let j=0;j<3;j++) s.cash[j]+=s.income[j];
  }
  return s;
}
export function verdict(s,level='standard') {
  if (!Object.hasOwn(targets,level)) throw new RangeError('Unknown target level');
  const target=targets[level];
  const goal=[...s.powers].reduce((sum,x)=>sum+fees[x],target);
  return {win:s.done>=3 && s.scores[0]>=goal && s.scores[0]>Math.max(...s.scores.slice(1)),
    scores:s.scores, goal, districts:s.done, powers:s.powers};
}
// One search lane per district that the player could afford to lose.
export const lanes=[0,1,2,3];
// Dealer only. Try conceding C without privileges before the general
// search. Otherwise, competing privilege purchases can crowd these lines
// out of even a broad beam. The dealer certifies the returned orders.
export function construct(z) {
  const ordinary=search(z,8,{lanes:[2],allow:(_,move)=>move.length<=4});
  return ordinary.examples[0]?.plan??null;
}
export function rank(s,t,z,skip) {
  if(skip==='finish'){
    // Protect completed deadlines, reward progress at the current one and
    // value the ability to add a second layer on our next move.
    let value=150*s.done+1.6*s.scores[0]+Math.min(5,s.cash[0]);
    const d=Math.floor(t/4);
    for(let j=3*d;j<Math.min(3*d+6,12);j++){
      const n=s.stacks[j].length,mine=s.stacks[j].at(-1)==='U';
      const urgent=j<3*d+3;
      value+=(urgent?5:2.5)*n+(mine?n+2:0)+(n===z.heights[j]&&mine?4:0);
    }
    return value;
  }
  if (skip!==undefined) {
    const current=Math.floor(t/4);
    let value=2*s.scores[0]+11*s.done-.72*(verdict(s).goal-targets.standard)+Math.min(s.cash[0],4)*.45;
    for(let i=current;i<Math.min(4,current+2);i++) {
      const weight=i===current?1:.70;
      for (let j=i*3;j<i*3+3;j++) {
        const n=s.stacks[j].length, mine=s.stacks[j].at(-1)==='U';
        if (i===skip) value-=mine?n*weight:0;
        else value+=weight*(1.6*n+(mine?n*(n===z.heights[j]?1.75:.5):0));
      }
    }
    return value;
  }
  const goal=verdict(s).goal;
  let value=s.scores[0]+8*s.done-.5*goal+.5*Math.min(s.cash[0],4);
  for (let j=3*Math.floor(t/4);j<Math.min(12,3*Math.floor(t/4)+6);j++) {
    const n=s.stacks[j].length, urgent=Math.floor(j/3)===Math.floor(t/4);
    const stake=s.stacks[j].at(-1)==='U'?n*(n===z.heights[j]?1:.4):0;
    value+=(urgent?1:.5)*(.7*n+stake);
  }
  return value;
}
// Ledger, current height and final signatory are sufficient for every future order.
export function key(s,t) {
  const future=s.stacks.slice(3*Math.floor(t/4)).map(x=>x.length+x.at(-1));
  return JSON.stringify([future,s.cash,s.scores,s.income,s.powers,s.done]);
}
export const impossible = (s,t)=>s.done+4-Math.floor(t/4)<3;

// Test harness only. Pick a nearby legal instruction without looking at the reply,
// outcomes or future calendar. Never introduce an unrequested privilege.
export function repair(s,requested,t,z,options=orders(s,t,z)) {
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

// Previously published stress plan, retained for comparisons.
export const previousPlan='UA31 UA31 UA11 UA21 UB31 UB21 UB11 UB11 UD31 UD31 UD31 UD11 UD11 UD11 UD21 UD21'.split(' ');
