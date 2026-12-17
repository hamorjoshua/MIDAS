// Plain-language turn report and move preview. Every figure comes from the engine's own states.
import * as g from './game.mjs';
import {name,districts,points,verb,reply,opens,contributions} from './ledger.mjs';

export const list=xs=>xs.length<2?xs.join(''):xs.slice(0,-1).join(', ')+' and '+xs.at(-1);
const coins=n=>n+' coin'+(n===1?'':'s');
// "West → A1 · takes and seals it" reads as "West builds on A1 (takes and seals it)".
export const answer=text=>text.replace(/^(\w+) → (\w+) · (.*)$/,'$1 builds on $2 ($3)').replace(/^(\w+) passes · (.*)$/,'$1 passes ($2)');

function mine(s,m){
  if(m==='-')return 'You passed and kept your coin.';
  const j=g.ids.indexOf(m.slice(-3,-1)), v=verb(s,m), top=s.stacks[j].at(-1);
  const patron=name[m.at(-4)];
  const what=v.label==='Take bond'?'took the name on '+g.ids[j]:v.label==='Build'?'built on '+g.ids[j]:
    v.label==='Double'?'laid two stones on '+g.ids[j]:v.label.startsWith('Support')?'built under '+patron+'’s name on '+g.ids[j]:
    'put '+patron+'’s name on '+g.ids[j];
  return 'You '+what+' for '+coins(v.cost)+(v.fee==='No fee'?'':' ('+v.fee.replace(/^1 to/,'1 went to')+')')+
    (m.length===5?'. That privilege raises your target by '+g.fees[m[0]]:'')+'.'+(top!=='U'&&m.at(-4)==='U'?' The name is yours now.':'');
}

// game is ledger.mjs resume() before the move. event is step's observer record.
export function report(game,m,next,event){
  const {s,z,t}=game, lines=[{text:mine(s,m)}];
  lines.push({text:answer(reply(event))+'.'});
  if(event.index>=0){
    const j=event.index, was=event.before.stacks[j].at(-1), now=next.stacks[j].at(-1);
    if(was!==now)lines.push({tone:was==='U'?'loss':undefined,text:name[now]+' took the name on '+g.ids[j]+' from '+(was==='U'?'you':name[was])+'.'});
  }
  const sealed=g.ids.flatMap((id,j)=>s.stacks[j].length<z.heights[j]&&next.stacks[j].length===z.heights[j]?[j]:[]);
  for(const j of sealed){
    const owner=next.stacks[j].at(-1);
    lines.push({tone:owner==='U'?'gain':undefined,text:g.ids[j]+' is sealed under '+(owner==='U'?'your name':name[owner]+'’s name')+'. '+
      (owner==='U'?'You get':name[owner]+' gets')+' 1 coin at the next deadline.'});
  }
  if(t%4===0){
    const d=t/4-1, lit=opens(next,z,d);
    const gained=next.scores.map((n,i)=>n-s.scores[i]);
    const missing=z.heights.flatMap((h,i)=>Math.floor(i/3)===d&&next.stacks[i].length<h?[g.ids[i]+' ('+next.stacks[i].length+'/'+h+')']:[]);
    lines.push({tone:lit?'gain':'loss',text:districts[d]+(lit?' opened':' fell: '+list(missing)+' unfinished')+
      '. You '+points(gained[0])+', North '+points(gained[1])+', West '+points(gained[2])+'.'});
  }
  lines.push({tone:'pace',text:pace(next,t,game.deal.level)});
  return {title:'Period '+t+(t%4===0?' · '+districts[t/4-1]+' deadline':''),lines};
}

export function pace(s,t,level){
  const {goal}=g.verdict(s,level);
  const best=Math.max(s.scores[1],s.scores[2]);
  const deadlines=4-Math.floor(t/4);
  return 'Score '+s.scores[0]+' / '+goal+', '+(s.scores[0]>best?'ahead of both rivals':s.scores[0]===best?'level with the best rival':'the best rival has '+best)+'. '+
    s.done+' / 3 districts open'+(deadlines?', '+deadlines+' deadline'+(deadlines===1?'':'s')+' left':'')+'. Next period: '+coins(s.cash[0]+1)+'.';
}

// f is ledger.mjs forecast() for the drafted move and the district it touches.
export function outlook(f,d,end){
  return answer(f.reply)+'. '+districts[d]+(f.open?' opens':' fails')+' at period '+end+
    ' if everyone passes after that, leaving you at '+points(f.total)+'.';
}
