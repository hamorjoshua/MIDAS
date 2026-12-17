import {tip,opening} from './tips.mjs';
import {ids,orders} from './tools/balance/game.mjs';
import {forecast} from './tools/balance/ledger.mjs';

export const privilegesVisible=(deal,turn)=>deal.level!=='lesson' || turn>=3;
const block=i=>'.street .block:nth-child('+(i+1)+')';
const site=i=>'[data-site="'+i+'"]';
const finished=({game:{s,z}})=>s.stacks.findIndex((row,j)=>row.length===z.heights[j]);
function takeover({game:{s,t,z}}){
  const legal=orders(s,t,z);
  return ids.findIndex((id,i)=>s.stacks[i].at(-1)!=='U' && legal.includes('U'+id+'1'));
}
function needsHelp({game,turn}){
  const district=Math.floor((turn-1)/4);
  return !forecast(game,'-',district).open && game.s.stacks.some((row,j)=>
    Math.floor(j/3)===district && row.at(-1)!=='U' && row.length<game.z.heights[j]);
}

export const hints=[
  opening('street','The street','Build each tower to its marked height. Only the top course carries a name. A finished building keeps it.',block(0)),
  opening('purse','Your purse','You get one coin each period and each course costs one coin. Drag a stone from the purse onto a building to lay it.','#purse'),
  opening('deadlines','District deadlines','Finish all three buildings in a district by its deadline. If it fails, every patron with a name there loses points.','nav'),
  opening('seal','Seal the period','Lay a stone or pass, then seal. Nothing is final until you seal.','[data-sign]'),
  tip('rival','The rival’s turn','The rival on duty builds one course in its own name. Look for the dotted course to see where it will go.',
    '.course.reply',s=>s.turn===2 && s.reply,true),
  tip('name','Take a name','Drop a stone high to put your name on a rival’s building. Pay one extra coin to the patron you replace.',
    s=>site(takeover(s)),s=>s.turn>1 && takeover(s)>=0,true),
  tip('support','Support a patron','Drop a stone low to build under the rival’s name. You keep the existing name and bring the district closer to opening.',
    s=>block(Math.floor((s.turn-1)/4)),s=>s.turn>1 && needsHelp(s)),
  tip('sealed','Sealed buildings','A finished building keeps its name for good. Its patron earns one coin at the next deadline, including today’s.',
    s=>site(finished(s))+' .lintel',s=>finished(s)>=0),
  tip('opening','Opening day','The Arcade is due in period 4. If it opens, each patron gains the height of each building in their name. If it fails, they lose that much.',
    block(0),s=>s.turn>=3 && s.turn<=4),
  tip('powers','Privilege seals','Double lays two stones on a building you own. Nominate builds in either rival’s name. Double raises your target by 6 and Nominate by 2.',
    '#sheet .purse',s=>s.turn>=3),
  tip('harbor','A new district','Harbor is available for work from period 5. Check the district tabs to plan around overlapping deadlines.',
    block(2),s=>s.turn>=5 && s.turn<=12),
  tip('final','The last deadline','Open three districts and reach your target by period 16. You must also outscore both rivals.',
    '.stakes',s=>s.turn>=13)
];
