import * as g from './game.mjs';
import {publish} from './field.mjs';

const board=g.scenario(0);
function resolve(s,m,t,z=board){
  if(!g.orders(s,t,z).includes(m))throw Error('Invalid trial '+m);
  let reply;
  const after=g.step(s,m,t,z,e=>reply=e);
  return {after,reply,delta:after.scores[0]-s.scores[0]};
}
function row(s,z,d){
  const n='ABCD'.indexOf(d)*3;
  return s.stacks.slice(n,n+3).map((x,j)=>[d+(j+1),x.at(-1),x.length,z.heights[n+j]]);
}
const cases=[];
const a=g.initial(board);
a.cash=[0,2,3];
a.stacks.splice(0,3,'UUU','VUU','WWW');
const pay=resolve(a,'WA31',4),pass=resolve(a,'-',4);
if(pay.delta!==6 || pass.delta!==-6 || pass.reply.project!=='B2') throw Error('Update support case');
cases.push({id:'support',title:'One course short',tag:'A · Deadline today',
  rows:row(a,board,'A'),facts:'You have one coin to spend. A takeover costs two. West acts after you. It will take B2 if you leave the last course of A3 to it.',
  question:'Which choice gives your house the higher score at the close?',
  answers:['Pass and keep the coin','Finish A3 under West’s name','Both score the same'],key:1,
  why:'Support gives West four points and secures six for you. Passing leaves A3 unfinished and charges you six. Your swing is twelve points.'});
const start=g.initial(board);
const watch=resolve(start,'UA31',1);
if(watch.reply.project!=='A3'||watch.after.cash[0]!==5)throw Error('Update rival case');
cases.push({id:'reply',title:'A new name on the bond',tag:'A · Period 1',
  rows:row(start,board,'A'),facts:'You take A3 for two coins. North then builds in A. It seals if it can. Otherwise it prefers a takeover and then the tallest eligible project. Ties go to the lower number.',
  question:'Where will North build, and who gets the displacement fee?',
  answers:['A1 · you receive one','A2 · nobody receives a fee','A3 · you receive one'],key:2,
  why:'A3 now stands two courses high. Neither A1 nor A3 can be sealed by North. It takes the taller project, and you receive one immediately.'});
const z=g.scenario(2);
const b='UA31 UA31 UA11 UA21 UC21 UC21 BUC22'.split(' ').reduce((s,m,j)=>resolve(s,m,j+1,z).after,g.initial(z));
const shift=resolve(b,'UC12',8,z),rescue=resolve(b,'UB31',8,z);
if(shift.delta!==0||rescue.delta!==-2 || rescue.reply.project!=='B1' || shift.reply.project!=='B1')throw Error('Update concession case');
cases.push({id:'concession',title:'The next square is open',tag:'B · Deadline today',
  rows:row(b,z,'B'),facts:'North will seal B1 after either order. Your double investment privilege lets you add two courses to C1, which you own. A has already opened. You need three successful squares out of four.',
  question:'Which move leaves you with fewer losses today?',
  answers:['Start two courses on C1','Take B3 with one course','Both lose the same amount'],key:0,
  why:'B3 needs four courses. Even with North’s help, B cannot open. Taking B3 costs you two points. Let B fail on purpose and put the work into C.'});
const c=g.initial(board);
c.stacks.splice(6,3,'V','UUUU','W');
const nominate=resolve(c,'NVC21',12),own=resolve(c,'UC21',12);
if(nominate.delta!==0||own.delta!==-5||g.verdict(nominate.after).goal-g.verdict(own.after).goal!==2)throw Error('Update nomination case');
cases.push({id:'nomination',title:'A signature for North',tag:'C · Deadline today',
  rows:row(c,board,'C'),facts:'C cannot open today. You have enough cash for either option. You can seal C2 in your name or adopt Nomination and seal it in North’s name. The privilege adds two to your personal target.',
  question:'Compared with signing yourself, how does naming North change your margin to target?',
  answers:['Five points better','Three points better','Two points worse'],key:1,
  why:'Signing yourself locks in a five-point loss. Naming North avoids that loss and raises your target by two. You are three points closer.'});

publish({game:g.game,title:'A Name in Stone',cases,
  guide:'You are U. North is V and West is W. The top name takes the full height as points if all three buildings finish on time. If any falls short, each owner loses its actual height. A sealed name cannot change.',
  note:'Cases 1 and 4 isolate a decision using a constructed position. Cases 2 and 3 use campaign positions. Ask why the player made the choice before revealing any answers.'});
