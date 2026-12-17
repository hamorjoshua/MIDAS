import * as g from './game.mjs';
import {search,replay} from './search.mjs';
import {measure} from './portfolio.mjs';

const legacy=process.argv.includes('--v2');
const board=legacy?g.scenarioV2:g.scenario;
const original=Array.from({length:1744},(_,i)=>({...board(i+48),founders:board(0).founders}));
const previous={};
for(const level of ['lesson','standard']){
  previous[level]={strict:measure(g.previousPlan,original,false,level),repair:measure(g.previousPlan,original,true,level)};
}
const uses={B:{},F:{},N:{}};
for(const k in uses)uses[k]={bought:0,used:0,without:{win:0,loss:0,illegal:0},example:null};
const bait={W:{exposed:0,pivotal:0,disrupted:0},V:{exposed:0,pivotal:0,disrupted:0}};
const recovery={choice:0,affected:0,allRepliesRescued:0,example:null};
let routes=0,concessions=0,anyPivotal=0;
const buckets={},bySeed=[];

// After observing V's changed reply, can U replace exactly one later
// instruction and then resume the original plan? Let both rivals react.
function rescue(plan,z,state,start) {
  const revised=plan.slice();
  for(let i=start;i<plan.length;i++) {
    const legal=g.orders(state,i+1,z);
    for(const move of legal) {
      if(move===plan[i])continue;
      revised[i]=move;
      if(replay(revised,z,undefined,state,i).win)return {turn:i+1,move};
    }
    if(!legal.includes(plan[i]))break;
    revised[i]=plan[i];
    state=g.step(state,plan[i],i+1,z);
  }
  return null;
}

function audit(plan,score,z,seed) {
  routes++;
  if(score.districts===3)concessions++;
  const flags=score.powers||'none';
  buckets[flags]=(buckets[flags]||0)+1;
  const events=[],states=[],active=new Set();
  let s=g.initial(z);
  for(const [j,m] of plan.entries()){
    states.push(s);
    if(m!=='-'){
      const index='ABCD'.indexOf(m.at(-3))*3+ +m.at(-2)-1;
      const old=s.stacks[index].at(-1),owner=m.at(-4);
      if(m.endsWith('2'))active.add('B');
      if(old!==owner && (s.powers.includes('F') || m[0]==='F'))active.add('F');
      if(owner!=='U' && owner!==old)active.add('N');
    }
    s=g.step(s,m,j+1,z,e=>events.push(e));
  }
  for(const k of score.powers){
    const u=uses[k];u.bought++;
    if(!active.has(k))continue;
    u.used++;
    // Reverse only the privilege. Convert doubles to single layers and
    // nominations to ordinary support for the current top owner.
    let alt=g.initial(z),status='loss';
    for(const [j,order] of plan.entries()){
      let m=order.length===5 && order[0]===k?order.slice(1):order;
      if(m!=='-' && k==='B' && m.endsWith('2'))m=m.slice(0,-1)+'1';
      if(m!=='-' && k==='N' && m.at(-4)!=='U'){
        const i='ABCD'.indexOf(m.at(-3))*3+ +m.at(-2)-1;
        m=m.slice(0,-4)+alt.stacks[i].at(-1)+m.slice(-3);
      }
      if(!g.orders(alt,j+1,z).includes(m)){status='illegal';break;}
      alt=g.step(alt,m,j+1,z);
    }
    if(status!=='illegal' && g.verdict(alt).win)status='win';
    u.without[status]++;
    if(!u.example || (u.example.without!=='loss' && status==='loss'))
      u.example={seed,plan:plan.join(' '),score,without:status};
  }
  const matches={V:[],W:[]};
  for(const [j,e] of events.entries()){
    const i=e.index;
    if(i<0)continue;
    const start=Math.floor(i/3)*3;
    const ok=s.stacks.slice(start,start+3).every((stack,k)=>stack.length===z.heights[start+k]);
    const before=e.before.stacks[i];
    if(e.rival==='W' && !ok && before.at(-1)==='U' && s.stacks[i].at(-1)==='W' &&
       before.length+1===s.stacks[i].length)matches.W.push(j);
    if(e.rival==='V' && ok && before.length+1===z.heights[i] &&
       s.stacks.slice(start,start+3).some(stack=>stack.endsWith('U')))matches.V.push(j);
  }
  let depends=false;
  for(const who of ['V','W']){
    if(!matches[who].length)continue;
    const row=bait[who];
    row.exposed++;
    let loss=false,broken=false,choice=false,affected=false,unrecoverable=false;
    for(const j of matches[who]){
      const after=g.withoutProject(states[j],plan[j],j+1,z,events[j].index);
      const result=replay(plan,z,undefined,after,j+1);
      if(result.illegal)broken=true;
      else if(!result.win)loss=true;
      // Denying V its only affordable project forces a pass. Count such
      // cases in the historical probe above, but only test actual choices here.
      if(who!=='V'||after.stacks.every((x,i)=>x===events[j].before.stacks[i]))continue;
      choice=true;
      if(result.win)continue;
      affected=true;
      const edit=rescue(plan,z,after,j+1);
      if(!edit)unrecoverable=true;
      else recovery.example??={seed,plan:plan.join(' '),replyTurn:j+1,excluded:events[j].index,edit};
    }
    if(choice)recovery.choice++;
    if(affected) {
      recovery.affected++;
      if(!unrecoverable)recovery.allRepliesRescued++;
    }
    if(loss){row.pivotal++;depends=true;}
    if(broken)row.disrupted++;
  }
  if(depends)anyPivotal++;
}

for(let seed=0;seed<5;seed++){
  const z=board(seed);
  const r=search(z,48,{visit:(p,s)=>audit(p,s,z,seed)});
  bySeed.push({seed,routes:r.found});
}
console.log(JSON.stringify({version:legacy?2:g.rulesVersion,previous,bySeed,routes,concessions,buckets,uses,bait,anyPivotal,recovery},null,2));
