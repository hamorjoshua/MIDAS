import {drag,play} from './interaction.mjs';
import * as g from './tools/balance/game.mjs';
import {resume,name,districts,privilege,points,verb,forecast,opens,finding,contributions} from './tools/balance/ledger.mjs';
import {createTips} from './tips.mjs';
import {hints,privilegesVisible} from './hints.mjs';
import {report,outlook} from './tools/balance/story.mjs';
import {tell,foresee} from './story-ui.mjs';
import {createTerms} from './terms.mjs';
import {glossary} from './glossary.mjs';

createTerms(glossary,document.querySelector('#game'));

const guide=createTips('MIDAS',hints);
const $=s=>document.querySelector(s), modal=$('dialog'), key='midas.street.4';
let game,site=null,power='',draft=null,fresh=false;
function notice(){$('#alert').textContent='Device storage unavailable. This game will last until you leave.'}
try{
  const save=localStorage.getItem(key);
  if(save)game=resume(JSON.parse(save));
}catch(e){$('#alert').textContent='Could not restore the ledger. Starting the Lesson.'}
game??=resume({seed:g.deals[0].seed,history:[]});
function install(seed,history){
  if(!history.length)guide.restart();
  game=resume({seed,history});
  try{localStorage.setItem(key,JSON.stringify({seed,history}))}catch{notice()}
  modal.close();
  site=firstSite();draft=null;power='';render(true);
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
// Complete elevation, drawn at the required height even when a reply is pending.
function plan(height){
  const floors=Array.from({length:height},(_,i)=>`<path d="M3 ${30+i*40}H97 M13 ${32+i*40}v35m74 0V${32+i*40}"/>`).join('');
  return `<svg class="elevation" aria-hidden="true" viewBox="0 0 100 ${height*40+30}" preserveAspectRatio="none"
    style="height:calc(var(--h)*${height+.75})">
    <path d="M3 ${height*40+30}V30L50 3L97 30V${height*40+30} M15 24L50 9L85 24Z"/>${floors}</svg>`;
}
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
    return `<span class="course ${stack[i]?payer(i):'plan'} ${ghost?'reply':i>=signed&&i<n?'mine':''}"></span>`;
  }).join('');
  return `<button class="site ${patron} ${sealed?'sealed':''}" data-site="${j}" aria-pressed="${site===j}"
    aria-label="${id}, ${signed} of ${height} built, ${name[s.stacks[j].at(-1)]} on top. Preview ${n} of ${height} for ${name[patron]}">
    <span class="tower" style="--n:${n}">
      ${courses}${plan(height)}<b class="lintel">${name[patron]}</b>
    </span>
    <span class="id">${id} · ${sealed?'Sealed':n+'/'+height}</span>
  </button>`;
}
function block(d,preview){
  const {s,z,t}=game,end=4*d+4;
  const closed=t>end, open=closed&&opens(s,z,d);
  return `<section class="block ${closed?open?'lit':'ruin':''}" style="--storm:${closed?0:Math.max(0,6-end+t)/7}">
    <div class="sky"><h2>${districts[d]}</h2>
      <b>${closed?open?'Opened':'Fell':t<=end-8?'From '+(end-7):'By '+end}</b></div>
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
  const {s,z,t}=game;
  const district=site===null?d:Math.floor(site/3);
  const end=4*district+4;
  const pass=forecast(game,'-',district);
  const selected=draft?forecast(game,draft,district):null;
  const active=site!==null;
  const id=g.ids[site],owner=active?name[s.stacks[site].at(-1)]:'';
  const moves=active?g.orders(s,t,z).filter(m=>m.slice(-3,-1)===id && (m.length===5?m[0]:'')===power):[];
  const seals=!privilegesVisible(game.deal,t)?'':['B','N'].map(p=>{
    const paid=s.powers.includes(p);
    const label=privilege[p]+(paid?' ✓':' +'+g.fees[p]);
    return `<button data-power="${p}" aria-pressed="${power===p}" ${paid?'disabled':''}>${label}</button>`;
  }).join('');
  const f=selected??pass;
  const summary=draft?verb(s,draft):null;
  const detail=summary?`${summary.cost} coin${summary.cost===1?'':'s'}${summary.fee==='No fee'?'':', '+summary.fee} · total ${f.total}`:'';
  const actions=moves.concat('-').map(m=>`<option value="${m}" ${draft===m?'selected':''}>${verb(s,m).label}</option>`).join('');
  return `<section id="sheet">
    <div class="line purse">
      <button id="purse" aria-pressed="${carrying}" aria-label="Pick up stone, ${s.cash[0]+1} cash">${s.cash[0]+1}</button>
      ${seals}
    </div>
    <div class="orderLine">
      <b>${carrying?'Place':active&&draft!=='-'?id:'Site'}</b>
      <select id="move" aria-label="Order at ${active?id:'this site'}">
        ${draft?'':'<option selected disabled value="">Choose</option>'}${actions}
      </select>
      <span aria-live="polite">${detail||'Tap a site or pass'}</span>
    </div>
    <p id="outlook" class="outlook"></p>
    <div class="actions"><button data-undo ${active||power||draft||carrying?'':'disabled'}>Undo</button>
      <button class="primary" data-sign ${draft?'':'disabled'}>Seal period ${t}</button></div>
    <details><summary>Patrons and fees</summary>
      <div class="prediction"><b>${f.reply}</b>
      <span>${districts[district]} ${f.open?'opens':'falls'} at ${end} · You ${points(f.scores[0])}</span></div>
      <p>${active?id+' · '+owner+' currently on top. ':''}Totals assume later passes through period ${end}. Cash includes today’s stipend.</p>
      ${moves.concat('-').map(m=>{
        const v=verb(s,m),entry=forecast(game,m,district);
        return `<p>${v.label} · ${v.cost} coins · ${v.fee} · total ${entry.total}</p>`;
      }).join('')}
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
  const restore=['site','power','jump'].find(key=>key in focused.dataset);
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
    <div class="desk"><section id="story" class="story" aria-live="polite" hidden></section>${final?'':sheet(d)}${books}</div></div>`;
  const next=final?3:site===null?d:Math.floor(site/3);
  if(!final)$('#sheet details').open=ledgerOpen;
  tell($('#story'),lastReport(),fresh);
  fresh=false;
  if(!final&&draft){
    const district=site===null?d:Math.floor(site/3);
    foresee($('#outlook'),'If you seal:',outlook(forecast(game,draft,district),district,4*district+4));
  }
  guide.update({turn:t,done:final,game,reply:preview.rival>=0,
    legacy:game.history.length>0,saveId:deal.seed+'-'+game.history.join(',')});
  if(follow)jump(next);else $('.street').scrollLeft=last;
  if(restore){
    const selector='[data-'+restore+'="'+focused.dataset[restore]+'"]';
    $(selector)?.focus({preventScroll:true});
  }
}
// Rebuild the last signed period from the saved ledger, so the report survives a reload.
function lastReport(){
  const {deal,history}=game;
  if(!history.length)return null;
  const before=resume({seed:deal.seed,history:history.slice(0,-1)}), m=history.at(-1);
  let event;
  const next=g.step(before.s,m,before.t,before.z,e=>event=e);
  return report(before,m,next,event);
}
function jump(i){
  const street=$('.street'),block=street.children[i];
  street.scrollLeft=block.offsetLeft-(street.clientWidth-block.clientWidth)/2;
}
function place(j,support=false){
  const {s,z,t}=game,d=Math.floor(j/3);
  if(t>16||t>4*d+4||t<=4*d-4||s.stacks[j].length===z.heights[j])return inspect(d);
  const patron=s.stacks[j].at(-1);
  const twice=(power==='B'||s.powers.includes('B'))&&patron==='U'&&!support;
  const order=power+(support?patron:'U')+g.ids[j]+(twice?'2':'1');
  const legal=g.orders(s,t,z);
  site=j;
  const matches=legal.filter(m=>m.slice(-3,-1)===g.ids[j]&&(m.length===5?m[0]:'')===power);
  const nomination=power==='N'&&!support&&matches.find(m=>!['U',patron].includes(m.at(-4)));
  draft=nomination||(matches.includes(order)?order:matches[0]??null);
  carrying=false;
  render();
}
drag('#purse','.site',()=> 'Place stone',(_,target,e)=>{
  const rect=target.getBoundingClientRect();
  place(+target.dataset.site,e.clientY>rect.top+rect.height*.63);
});
function sign(){
  const {s,t,z}=game;
  let rival;
  const next=g.step(s,draft,t,z,x=>rival=x);
  const tower=j=>$('[data-site="'+j+'"] .tower');
  const patron=p=>$('[data-patron="'+p+'"]');
  play($('.street'),({fly,animate,at})=>{
    function nameTop(j,stack){
      const node=tower(j),holder=stack.at(-1);
      node.style.setProperty('--n',stack.length);
      const title=node.querySelector('.lintel');
      title.textContent=name[holder];
      node.parentElement.className='site '+holder+(stack.length===z.heights[j]?' sealed':'');
      node.parentElement.querySelector('.id').textContent=g.ids[j]+' · '+(stack.length===z.heights[j]?'Sealed':stack.length+'/'+z.heights[j]);
    }
    s.stacks.forEach((stack,j)=>{
      nameTop(j,stack);
      tower(j).querySelectorAll('.mine,.reply').forEach(node=>node.className='course plan');
    });
    function lay(j,from,to,builder){
      jump(Math.floor(j/3));
      const count=to.length-from.length;
      for(let i=0;i<count;i++){
        const index=from.length+i,course=tower(j).children[index];
        fly(builder==='U'?$('#purse'):patron(builder),course,`<i class="stone ${builder}"></i>`,i*85,204);
        at(188+i*85,()=>{
          course.className='course '+builder;
          nameTop(j,to.slice(0,index+1));
          animate(tower(j).querySelector('.lintel'),[{translate:'0 26px'},{translate:'0'}],118);
        });
      }
      if(from.at(-1)!==to.at(-1))fly(tower(j),patron(from.at(-1)),'<i class="coin"></i>',190,165);
    }
    if(draft!=='-'){
      const j=g.ids.indexOf(draft.slice(-3,-1));
      lay(j,s.stacks[j],rival.before.stacks[j],'U');
    }
    if(rival.index>=0)at(376,()=>lay(rival.index,rival.before.stacks[rival.index],next.stacks[rival.index],rival.rival));
    if(t%4===0)at(722,()=>{
      const d=t/4-1,lit=opens(next,z,d),block=$('.street').children[d];
      jump(d);
      block.classList.add(lit?'lit':'ruin');
      block.querySelector('.sky b').textContent=lit?'Opened':'Fell';
      contributions(next,z,d).forEach(({j,score,owner},i)=>{
        const node=tower(j);
        node.insertAdjacentHTML('beforeend',`<i class="${lit?'lantern':'falling'}"></i>
          <strong class="award ${owner}">${name[owner]} ${points(score)}</strong>`);
        animate(node.querySelector('.award'),[{translate:'0 65px',opacity:0},{translate:'0',opacity:1}],185,i*32,'both');
        animate(node.querySelector('i'),lit?[{opacity:0},{opacity:1,filter:'brightness(1.9)'}]:
          [{transform:'none'},{transform:'translateY(35%) rotate(28deg)',opacity:.15}],230,i*32,'both');
      });
    });
  },()=>{fresh=true;install(game.deal.seed,[...game.history,draft])},t%4===0?1200:1000);
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button'),b=button?.dataset;
  if(!b)return;
  if('board' in b){carrying=false;install(+b.board,[])}
  if('jump' in b)jump(+b.jump);
  if('see' in b)inspect(+b.see);
  if('site' in b)place(+b.site);
  if(button.id==='purse'){carrying=!carrying;render()}
  if('power' in b){
    power=power===b.power?'':b.power;
    draft=null;
    if(site!==null)place(site);else render();
  }
  if('undo' in b){carrying=false;clear()}
  if('sign' in b&&draft){carrying=false;sign()}
});
document.addEventListener('change',event=>{
  if(event.target.id!=='move')return;
  draft=event.target.value;
  if(draft==='-')power='';
  carrying=false;
  render();
  $('#move').focus({preventScroll:true});
});
site=firstSite();
render(true);
