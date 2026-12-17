import {drag,play} from './interaction.mjs';
import * as g from './tools/balance/game.mjs';
import {resume,name,districts,privilege,points,verb,forecast,opens,finding,contributions} from './tools/balance/ledger.mjs';

const $=s=>document.querySelector(s), modal=$('dialog'), key='midas.street.4';
let game,site=null,power='',draft=null,showPowers=false;
function notice(){$('#alert').textContent='Device storage unavailable. This game will last until you leave.'}
try{
  const save=localStorage.getItem(key);
  if(save)game=resume(JSON.parse(save));
}catch(e){$('#alert').textContent='Could not restore the ledger. Starting the Lesson.'}
game??=resume({seed:g.deals[0].seed,history:[]});
function install(seed,history){
  game=resume({seed,history});
  try{localStorage.setItem(key,JSON.stringify({seed,history}))}catch{notice()}
  modal.close();
  showPowers=false;site=firstSite();draft=null;power='';render(true);
}
function clear(){site=draft=null;power='';render()}
function show(title,body){
  $('dialog h2').textContent=title;
  $('dialog section').innerHTML=body;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
$('#boards').onclick=()=>show('Choose a street',
  '<p>A new game replaces the signed ledger on this device.</p>'+g.deals.map(d=>
    '<button data-board="'+d.seed+'">'+(game.deal===d?'Restart · ':'')+d.name+'<small>'+d.level+' · target '+g.targets[d.level]+'</small></button>').join(''));
$('#help').onclick=()=>show('The patron’s seal',
  '<p>Open at least three districts, meet your target and beat North and West. Ties lose.</p>'+
  '<p>Each period brings one coin and one order. Tap a building or drag from the purse. Drop high to take the name, low to support its patron. Dotted stone shows the rival reply. Choose a seal to change the order. Sign to make it permanent. The scheduled rival also receives one coin and builds once if able.</p>'+
  '<p>The top course owns the name. Take a bond to replace it or support the current patron. Each course costs one coin. Changing a name pays an extra coin to its old patron. Full buildings are sealed and pay their patron once at the next deadline, including today.</p>'+
  '<p>Every four periods, all three buildings must be full. Each patron scores the required height of their buildings if the district opens, or loses that much if it fails.</p>'+
  '<p>Double allows two courses under your name on a site you own. Nominate lets you put a rival’s name on a course. Each privilege raises your target once and stays active.</p>'+
  '<p>North prefers earlier deadlines, then seals, takeovers and taller sites. West prefers sealing takeovers, then other takeovers and taller sites. Ties go to the first site.</p>');
let carrying=false;
function building(j,preview){
  const {s,z}=game,stack=preview.next.stacks[j],height=z.heights[j];
  const id=g.ids[j],n=stack.length,sealed=n===height;
  const paid=game.courses[j],signed=s.stacks[j].length,patron=stack.at(-1);
  const payer=i=>{
    if(!i)return stack[i];
    if(i<signed)return ({You:'U',North:'V',West:'W'})[paid[i]];
    return preview.rival===j&&i===n-1?stack[i]:'U';
  };
  const courses=Array.from({length:height},(_,i)=>{
    const ghost=preview.rival===j&&i===n-1;
    return `<span class="course ${stack[i]?payer(i):'plan'} ${ghost?'reply':i>=signed?'mine':''}"></span>`;
  }).join('');
  return `<button class="site ${patron} ${sealed?'sealed':''}" data-site="${j}" aria-pressed="${site===j}"
    aria-label="${id}, ${signed} of ${height} built, ${name[s.stacks[j].at(-1)]} on top. Preview ${n} of ${height} for ${name[patron]}">
    <span class="tower" style="--n:${n}">
      ${courses}<b class="lintel">${name[patron]}</b>
    </span>
    <span class="id">${id} · ${sealed?'Sealed':n+'/'+height}</span>
  </button>`;
}
function block(d,preview){
  const {s,z,t}=game,end=4*d+4;
  const closed=t>end, open=closed&&opens(s,z,d);
  const stake=z.heights.slice(d*3,d*3+3).reduce((a,b)=>a+b,0);
  return `<section class="block ${closed?open?'lit':'ruin':''}" style="--storm:${closed?0:Math.max(0,4-end+t-1)/5}">
    <div class="sky"><h2>${districts[d]}</h2>
      <b>${closed?open?'Opened':'Fell':t<=end-8?'From '+(end-7):'Due '+end} · ${stake} at stake</b></div>
    <div class="sites">${[0,1,2].map(i=>building(3*d+i,preview)).join('')}</div>
  </section>`;
}
function inspect(d){
  const {s,z,courses,t}=game;
  const status=t>4*d+4?(opens(s,z,d)?'Opened':'Failed'):'Due in period '+(d*4+4);
  show(districts[d]+' · '+status,contributions(s,z,d).map(({j,score})=>
    '<p><b>'+g.ids[j]+' · '+name[s.stacks[j].at(-1)]+' · '+s.stacks[j].length+'/'+z.heights[j]+(t>d*4+4?' · '+points(score):'')+'</b><br>'+
    [...s.stacks[j]].map((p,i)=>'Course '+(i+1)+' · '+name[p]+' · '+(i?'paid by '+courses[j][i]:'founding stone')).join('<br>')+'</p>').join(''));
}
function sheet(d){
  const {s,z,t}=game,goal=g.verdict(s,game.deal.level).goal;
  const district=site===null?d:Math.floor(site/3);
  const end=4*district+4;
  const pass=forecast(game,'-',district);
  const selected=draft?forecast(game,draft,district):null;
  const active=site!==null;
  const id=g.ids[site],owner=active?name[s.stacks[site].at(-1)]:'';
  const powers=['','B','N'].filter(p=>!p||!s.powers.includes(p));
  const moves=active?g.orders(s,t,z).filter(m=>m.slice(-3,-1)===id && (m.length===5?m[0]:'')===power):[];
  const choices=moves.concat('-').map(m=>{
    const v=verb(s,m), f=m==='-'?pass:forecast(game,m,district);
    const fee=m==='-'?'Keep '+(s.cash[0]+1)+' cash':v.fee+' · '+name[m.at(-4)]+' on top';
    return `<button data-move="${m}" data-seal="${v.label}" aria-pressed="${draft===m}">
      <span>${v.label}${v.cost?' · '+v.cost:''}<small>${fee}</small></span>
      <strong aria-label="Your score ${f.total}">${f.total}</strong></button>`;
  }).join('');

  const target=goal+(g.fees[power]??0);
  const tabs=showPowers&&powers.length>1&&active?`<div class="row">${powers.map(p=>
    `<button data-power="${p}" aria-pressed="${p===power}">${p?privilege[p]+' +'+g.fees[p]:'As is'}</button>`).join('')}</div>`:'';
  const f=selected??pass;
  const oldName=active&&draft!=='-'?(draft?' · was ':' · ')+owner:'';
  return `<section id="sheet">
    <div class="line">
      <button id="purse" aria-pressed="${carrying}" aria-label="Pick up stone, ${s.cash[0]+1} cash">${s.cash[0]+1}</button>
      <h2>${carrying?'Place stone':active?id+oldName:'Pick a site'}</h2>
      ${active&&powers.length>1?`<button data-powers aria-expanded="${showPowers}">${power?privilege[power]:'Privileges'} · ${target}</button>`:`<b>Target ${target}</b>`}
    </div>
    ${tabs}
    <div class="slots">${choices}</div>
    <div class="prediction" aria-live="polite"><b>${f.reply}</b>
      <span>${districts[district]} ${f.open?'opens':'falls'} at ${end} · You ${points(f.scores[0])}</span></div>
    <div class="actions"><button data-undo ${active||draft||carrying?'':'disabled'}>Undo</button>
      <button class="primary" data-sign ${draft?'':'disabled'}>${draft?'Seal period '+t:'Pick a seal'}</button></div>
    <details><summary>Patrons and fees</summary>
      <p>Totals beside the seals assume later passes through period ${end}. Cash includes today’s stipend.</p>
      <p>If you pass · ${pass.reply}. ${districts[district]} ${pass.open?'opens':'fails'}.</p>
      ${f.scores.map((n,i)=>`<p>${name[g.houses[i]]} · ${points(n)} district points · Pass ${points(pass.scores[i])} · Seal income ${s.income[i]}</p>`).join('')}
      <p>Double adds six to your target. Nominate adds two. Once bought, a privilege stays active.</p>
    </details>
  </section>`;
}
// Open the bond book at a contested building without signing a choice.
function firstSite(){
  const {s,t,z}=game;
  const available=g.orders(s,t,z).filter(m=>m!=='-').map(m=>g.ids.indexOf(m.slice(-3,-1)));
  return available.find(j=>s.stacks[j].at(-1)!=='U')??available[0]??null;
}

function render(follow=false){
  const {deal,z,s,t}=game,d=Math.floor((t-1)/4),final=t>16,result=g.verdict(s,deal.level);
  $('#boards').textContent=deal.name;
  const ledgerOpen=$('#sheet details')?.open??matchMedia('(min-width:970px)').matches;
  const last=$('.street')?.scrollLeft??0,focused=document.activeElement;
  const restore=['site','move','power','powers','jump'].find(key=>key in focused.dataset);
  const preview={next:s,rival:-1};
  if(!final)preview.next=g.step(s,draft??'-',t,z,e=>preview.rival=e.index);
  const stats=`<div class="line stakes"><b>${final?'Settlement':'Period '+t+' / 16'}</b>
    <span>${s.done} / 3 open · Target ${result.goal+(g.fees[power]??0)}</span></div>
    <div class="patrons">${[...g.houses].map((p,i)=>`<b class="${p}" data-patron="${p}">${name[p]} · ${s.scores[i]}</b>`).join('')}</div>`;
  const street=`<nav>${districts.map((x,i)=>`<button data-jump="${i}" aria-pressed="${i===d}">${x}<small>
    ${i<d?opens(s,z,i)?'Opened':'Fell':'By '+(4*i+4)}</small></button>`).join('')}</nav>
    <div class="street" aria-label="Districts in deadline order">${districts.map((_,i)=>block(i,preview)).join('')}</div>`;
  const books=`<details><summary>Building accounts</summary><div class="row">${districts.map((x,i)=>
    `<button data-see="${i}">${x}</button>`).join('')}</div></details>`;
  const end=final?`<section class="ending"><h2>${result.win?'Your name endures':'The council declines'}</h2>
    <p>${finding(game)}</p><p>Open a district to see who paid for each course.</p></section>`:'';
  $('#game').innerHTML=`<div class="play"><div class="board">${stats}${end}${street}</div>
    <div class="desk">${final?'':sheet(d)}${books}</div></div>`;
  const next=final?3:site===null?d:Math.floor(site/3);
  if(!final)$('#sheet details').open=ledgerOpen;
  if(follow)jump(next);else $('.street').scrollLeft=last;
  if(restore){
    const selector=restore==='power'?'[data-powers]':'[data-'+restore+'="'+focused.dataset[restore]+'"]';
    $(selector)?.focus({preventScroll:true});
  }
}
function jump(i){
  const street=$('.street'),block=street.children[i];
  street.scrollLeft=block.offsetLeft-(street.clientWidth-block.clientWidth)/2;
}
function place(j,support=false){
  const {s,z,t}=game,d=Math.floor(j/3);
  if(t>16||t>4*d+4||t<=4*d-4||s.stacks[j].length===z.heights[j])return inspect(d);
  const patron=s.stacks[j].at(-1);
  const twice=power==='B'&&patron==='U'&&!support;
  const order=power+(support?patron:'U')+g.ids[j]+(twice?'2':'1');
  const legal=g.orders(s,t,z);
  site=j;
  draft=legal.includes(order)?order:legal.find(m=>m.slice(-3,-1)===g.ids[j]&&(m.length===5?m[0]:'')===power)??null;
  carrying=showPowers=false;
  render();
}
drag('#purse','.site',()=> 'Place stone',(_,target,e)=>{
  const rect=target.getBoundingClientRect();
  place(+target.dataset.site,e.clientY>rect.top+rect.height*.63);
});
function sign(){
  const {s,t,z}=game;
  let rival;
  g.step(s,draft,t,z,x=>rival=x);
  const tower=j=>$('[data-site="'+j+'"] .tower');
  const patron=p=>$('[data-patron="'+p+'"]');
  play((fly,animate)=>{
    if(draft!=='-'){
      const j=g.ids.indexOf(draft.slice(-3,-1)),old=s.stacks[j].at(-1);
      fly($('#purse'),tower(j),'<i class="stone"></i>',0,390);
      if(draft.endsWith('2'))fly($('#purse'),tower(j),'<i class="stone"></i>',130,390);
      if(old!==draft.at(-4))fly($('#purse'),patron(old),'<i class="coin"></i>',260,370);
    }
    if(rival.index>=0)fly(patron(rival.rival),tower(rival.index),'<i class="stone '+rival.rival+'"></i>',480,440);
    const project=document.querySelector('.reply');
    animate(project,[{opacity:.1},{opacity:1}],340,590);
    if(t%4===0)animate(document.querySelectorAll('.block')[t/4-1],[{filter:'brightness(1.5)'},{filter:'none'}],330,660);
    else animate($('.stakes'),[{opacity:.35},{opacity:1}],340,600);
  },()=>install(game.deal.seed,[...game.history,draft]));
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button'),b=button?.dataset;
  if(!b)return;
  if('board' in b){carrying=false;install(+b.board,[])}
  if('jump' in b)jump(+b.jump);
  if('see' in b)inspect(+b.see);
  if('site' in b)place(+b.site);
  if(button.id==='purse'){carrying=!carrying;render()}
  if('powers' in b){showPowers=!showPowers;render()}
  if('power' in b){power=b.power;draft=null;showPowers=false;render()}
  if('move' in b){
    carrying=showPowers=false;draft=b.move;
    if(draft==='-')power='';
    render();
  }
  if('undo' in b){carrying=showPowers=false;clear()}
  if('sign' in b&&draft){carrying=false;sign()}
});
site=firstSite();
render(true);
