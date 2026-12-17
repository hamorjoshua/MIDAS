export const rulesVersion=4, catalogSize=10752;
export const targets=Object.freeze({"lesson":22,"standard":31,"distinction":35});
export const game='MIDAS', horizon=16, checkpoint=4;
// The street offers exactly these four deals. Other seeds are lab inputs.
export const deals=[
  {seed:4,level:'lesson',name:'First stones'},
  {seed:1,level:'standard',name:'Merchant Row'},
  {seed:10,level:'standard',name:'The Canal'},
  {seed:11,level:'standard',name:'High Court'}
];
export const ids=Array.from({length:12},(_,j)=>'ABCD'[Math.floor(j/3)]+(1+j%3));
export const houses='UVW', fees=Object.freeze({B:6,N:2});
const permutations=['UVW','VWU','WUV','UWV','VUW','WVU'];
const calendars=7*256;
const opening=['UVW','WVU','VUW','WUV'];

export function scenario(seed) {
  if (!Number.isInteger(seed)||seed<0||seed>=catalogSize) throw RangeError('Invalid seed');
  // Each group of four periods gives two moves to each sponsor.
  const calendar=seed*613%calendars;
  let id=Math.floor(calendar/7);
  let schedule='';
  for(let j=0;j<4;j++) {
    schedule+=['VWVW','VWWV','WVVW','WVWV'][id%4];
    id=Math.floor(id/4);
  }
  // Preserve the founding names and rival calendar from rules 3.
  const first=(Math.floor(seed/calendars)+seed%calendars)%6;
  const ledger=256*(calendar%7)+Math.floor(calendar/7);
  const offsets=[0,ledger%6,Math.floor(ledger/6)%6,Math.floor(ledger/36)%6];
  const founders=opening.map((district,i)=>{
    const names=permutations[(first+offsets[i])%6];
    return [...district].map(x=>names[houses.indexOf(x)]).join('');
  }).join('');
  // Vary the work due at each deadline. Distribute each total as evenly
  // as possible, rotating the taller sites independently of the patrons.
  let layout=(seed*7919+3191)%catalogSize;
  function take(n){
    const digit=layout%n;
    layout=Math.floor(layout/n);
    return digit;
  }
  const totals=[9+take(3),9+take(3),9+take(3),9+take(3)];
  const heights=totals.flatMap(total=>{
    const shift=take(3);
    return [0,1,2].map(j=>Math.floor((total+(j+shift)%3)/3));
  });
  return {founders,heights,schedule};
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
function price(s,j,name,n) {
  return n + Number(name!==s.stacks[j].at(-1));
}
function place(s,i,j,b,n) {
  const old=s.stacks[j].at(-1);
  const cost=price(s,j,b,n);
  s.cash[i]-=cost;
  s.cash[houses.indexOf(old)]+=cost-n;
  s.stacks[j]+=b.repeat(n);
}
export function orders(s,t,z) {
  const legal=['-'],projects=available(s,t,z);
  for (const add of ['','B','N']) {
    if (add && s.powers.includes(add)) continue;
    const powers=s.powers+add;
    for (const j of projects) {
      const old=s.stacks[j].at(-1);
      for(const b of houses) {
        if (b!=='U' && b!==old && !powers.includes('N')) continue;
        if (price(s,j,b,1)<=s.cash[0]+1) legal.push(add+b+ids[j]+'1');
      }
      if (old==='U' && powers.includes('B') && s.cash[0]+1>=2 &&
          s.stacks[j].length+2<=z.heights[j]) legal.push(add+'U'+ids[j]+'2');
    }
  }
  return legal;
}
export function step(input,m,t,z,observe) {
  if(m.length===5&&!Object.hasOwn(fees,m[0]))throw RangeError('Unknown privilege');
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
  const candidates=[];
  for (const j of available(s,t,z)) {
    if (price(s,j,b,1)>s.cash[i]) continue;
    const n=s.stacks[j].length, seal=n+1===z.heights[j], steal=s.stacks[j].at(-1)!==b;
    // Multipliers exceed all lower criteria combined. First index breaks remaining ties.
    const local=20*seal+10*steal;
    const score=i===1 ? -100*Math.floor(j/3)+local+n : 20*(seal&&steal)+10*steal+n;
    if (observe) candidates.push({j,score,seal,steal,n});
    if (score>value) {best=j;value=score;}
  }
  if (observe) observe({rival:b,candidates,project:ids[best]??'-',index:best,
    before:{...s,cash:s.cash.slice(),stacks:s.stacks.slice(),scores:s.scores.slice(),income:s.income.slice()}});
  if (best!==-1) place(s,i,best,b,1);
  // A seal earns one coin at the next settlement, including today's.
  for(let j=0;j<12;j++){
    if(input.stacks[j].length<z.heights[j] && s.stacks[j].length===z.heights[j])
      s.income[houses.indexOf(s.stacks[j].at(-1))]++;
  }
  if (t%4===0) {
    const idx=3*(t/4-1), district=[idx,idx+1,idx+2];
    const ok=district.every(j=>s.stacks[j].length===z.heights[j]);
    if (ok) s.done++;
    for (const j of district) {
      const sponsor=houses.indexOf(s.stacks[j].at(-1));
      s.scores[sponsor]+=ok?z.heights[j]:-z.heights[j];
    }
    for (let j=0;j<3;j++) s.cash[j]+=s.income[j];
    s.income.fill(0);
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
export const lanes=[0,1,2,3,'finish'];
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
