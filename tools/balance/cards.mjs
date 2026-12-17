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
function position(z,moves){
  return moves.split(' ').reduce((s,m,j)=>resolve(s,m,j+1,z).after,g.initial(z));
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
const second=g.scenario(252);
const firstReply=resolve(start,'UB31',1);
const secondReply=resolve(g.initial(second),'UB31',1,second);
if(!board.founders.startsWith('UVWWVU')||!second.founders.startsWith('UVWWUV')||
   firstReply.reply.project!=='A1'||secondReply.reply.project!=='A1'||
   firstReply.after.cash[0]!==6||secondReply.after.cash[0]!==5)throw Error('Update district comparison');
cases.push({id:'reply',title:'A new name on the bond',tag:'A · Period 1',
  rows:row(start,board,'A'),facts:'You take A3 for two coins. North then builds in A. It seals if it can. Otherwise it prefers a takeover and then the tallest eligible project. Ties go to the lower number.',
  question:'Where will North build, and who gets the displacement fee?',
  answers:['A1 · you receive one','A2 · nobody receives a fee','A3 · you receive one'],key:2,
  why:'A3 now stands two courses high. Neither A1 nor A3 can be sealed by North. It takes the taller project, and you receive one immediately.',
  followUp:{
    facts:'Try two openings with the same A. You have six coins. A course costs one coin and a takeover pays the old owner one more. You invest one course in B3, which starts in your name on one board and in North’s on the other. North takes A1 from you in both games.',
    question:'How much cash do you have after each reply?',
    answer:'Six coins on the first board and five on the second. Each course costs one. North pays you one for A1 both times. Only the second board makes you pay North for B3.'
  }});
const z=g.scenario(1906);
const b=position(z,'UA31 UA31 UA11 UA21 UC21 UC21 BUC22');
const shift=resolve(b,'UC12',8,z),rescue=resolve(b,'UB31',8,z);
if(shift.delta!==0||rescue.delta!==-2 || rescue.reply.project!=='B1' || shift.reply.project!=='B1')throw Error('Update concession case');
// Revisit the seed 3 recovery exercise only after all blind answers are in.
const late=g.scenario(3);
const d=position(late,'UA31 UA31 UA11 UA21 UC11 BUC12 UC21 UC32 UC32 UC21 UD21 UD32');
const {reply,after}=resolve(d,'UD32',13,late);
const single=resolve(after,'UD21',14,late),double=resolve(after,'UD22',14,late);
if(reply.rival!=='V'||reply.project!=='D1'||reply.before.cash[1]<2||
   reply.before.stacks.slice(9).join(' ')!=='VWVW WU UUUUU'||
   single.after.stacks[10]!=='WUUW'||double.after.stacks[10]!=='WUUUW'||
   resolve(single.after,'UD21',15,late).after.stacks[10]!=='WUUWU')throw Error('Update seal forecast');
cases.push({id:'concession',title:'The next square is open',tag:'B · Deadline today',
  rows:row(b,z,'B'),facts:'North will seal B1 after either order. Your double investment privilege lets you add two courses to C1, which you own. A has already opened. You need three successful squares out of four.',
  question:'Which move leaves you with fewer losses today?',
  answers:['Start two courses on C1','Take B3 with one course','Both lose the same amount'],key:0,
  why:'B3 needs four courses. Even with North’s help, B cannot open. Taking B3 costs you two points. Let B fail on purpose and put the work into C.',
  followUp:{
    facts:'Predict North’s reply. First rule out sealed or unaffordable buildings. At the earliest deadline, North prefers to seal, then to take over, then to build on the tallest project. The lower number breaks a tie. You just sealed D3. West has D1 at 4/5 and you have D2 at 2/5. North can afford either.',
    question:'Where does North build, and who gets paid?',
    answer:'North seals D1 and pays West one coin. Only D2 stays open. Add one course next turn and West brings it to 4/5, leaving the last course for you. Add two and West seals it.'
  }});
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
