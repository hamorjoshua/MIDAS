import {initial,orders,step,horizon,verdict} from './tools/balance/game.mjs';
import {charterVerdict,complete,dealCharter,districts} from './tools/balance/charter.mjs';

const el=id=>document.getElementById(id);
const powers={B:'Double +6',F:'Waiver +3',N:'Nomination +2'};
const names=codes=>[...codes].map(code=>powers[code]).join(', ')||'None';
const houses=values=>values.map((n,i)=>'UVW'[i]+' '+n).join(' · ');
let book,seed,board,history;

function label(move){
  if(move==='-')return 'Pass';
  const prefix=move.length===5?powers[move[0]]+' · ':'';
  return prefix+move.slice(-3,-1)+' · '+move.at(-4)+' · '+move.at(-1)+' course'+(move.endsWith('2')?'s':'');
}
function preview(){
  const turn=history.length;
  let reply;
  const after=step(history.at(-1),el('order').value,turn,board,event=>{reply=event;});
  const result=verdict(after);
  const old=reply.before.stacks[reply.index]?.at(-1);
  const payment=old&&old!==reply.rival?' and pays '+old+' one coin':'';
  const messages=[reply.rival+(reply.index<0?' passes.':' builds on '+reply.project+payment+'.'),
    'U cash '+after.cash[0]+' · Target '+result.goal+' · Score '+houses(after.scores)];
  if(turn%4===0){
    const due=districts[turn/4-1];
    messages.push(due+(complete(after,board,due)?' opens.':' fails.'));
  }
  if(turn>=12&&!complete(after,board,'C'))messages.push(turn===12?
    'C fails with this order. Change the draft or undo an earlier move.':'Charter lost. Undo to the C deadline.');
  else if(after.done+4-Math.floor(turn/4)<3)messages.push('Three districts are now impossible.');
  el('preview').innerHTML=messages.join('<br>');
}
function render(){
  const state=history.at(-1),turn=history.length,done=turn>horizon;
  const result=charterVerdict(state,board);
  el('turn').textContent='Seed '+seed+' · '+(done?'Final accounts':'Period '+turn+' / 16');
  el('account').textContent='Score '+houses(state.scores)+' · Target '+result.goal+
    ' · Cash '+houses(state.cash)+' · Privileges '+names(state.powers);
  el('ledger').innerHTML=[...districts].map((d,i)=>{
    const deadline=4*(i+1);
    const closed=turn>deadline;
    const status=closed?(complete(state,board,d)?'Complete':'Failed'):turn<=deadline-8?'Upcoming':'Open';
    const title='<b class="'+(d==='C'?'charter':'')+'">'+d+' · '+status+' · Due '+deadline+(d==='C'?' · Required':'')+'</b>';
    return title+state.stacks.slice(i*3,i*3+3).map((stack,j)=>{
      const top=stack.at(-1);
      return '<div class="'+(top==='U'?'mine ':'')+(closed?'closed':'')+'">'+d+(j+1)+' · '+top+
        '<br>'+stack.length+' / '+board.heights[i*3+j]+'</div>';
    }).join('');
  }).join('');
  el('calendar').textContent='Rivals · '+board.schedule.match(/.{4}/g).join(' · ');
  el('undo').disabled=turn===1;
  el('sign').hidden=done;
  el('draft').hidden=done;
  el('finish').textContent='';
  if(done){
    el('finish').textContent=(result.win?'Charter won.':result.standard?'Standard won, but C failed.':'Charter missed.')+
      ' Completed '+state.done+' / 4 · C '+(result.built?'complete':'failed')+'.';
    return;
  }
  const legal=orders(state,turn,board);
  const groups=[];
  for(const key of ['',...Object.keys(powers)]){
    const group=document.createElement('optgroup');
    group.label=key?'Adopt '+powers[key]:'Current privileges';
    for(const m of legal){
      if((m.length===5?m[0]:'')===key)group.append(new Option(label(m),m));
    }
    if(group.children.length)groups.push(group);
  }
  el('order').replaceChildren(...groups);
  preview();
}
function start(){
  try{
    const choice=Number(el('seed').value);
    board=dealCharter(choice,book);
    seed=choice;
    history=[initial(board)];
    el('desk').hidden=false;
    el('error').textContent='';
    render();
  }catch(error){el('error').textContent=error.message;}
}
el('deal').onsubmit=event=>{event.preventDefault();start();};
el('undo').onclick=()=>{history.pop();render();};
el('order').onchange=preview;
el('sign').onclick=()=>{
  history.push(step(history.at(-1),el('order').value,history.length,board));
  render();
};
try{
  book=await fetch('./docs/balance/MIDAS-concessions.json').then(response=>response.json());
  const seeds=book.rows.map(r=>r.seed).sort((a,b)=>a-b);
  el('seed').replaceChildren(...seeds.map(n=>new Option(n,n)));
  el('new').disabled=false;
  start();
}catch{el('error').textContent='Could not load the charter book. Serve this folder over HTTP.';}
