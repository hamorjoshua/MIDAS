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

// Teaching order: the goal first, then one idea per tip. Three opening tips
// run before the first move; after that the game shows at most one a turn.
export const hints=[
  opening('goal','Your goal','Put your name on buildings. When a district opens, each building scores its height for the name on top. Reach your target and beat both rivals.','.stakes'),
  opening('deadlines','District deadlines','A district opens only if all three of its buildings are finished by its deadline. If not, every name there loses those points.','nav'),
  opening('purse','Your move','You get 1 coin each period. Drag a stone from your purse onto a building, at 1 coin a stone, or pass. Then seal.','#purse'),
  tip('rival','Rivals build too','After you seal, one rival adds a stone in its own name. The dotted stone shows where.',
    '.course.reply',s=>s.turn===2 && s.reply),
  tip('name','Take a name','Drop a stone on top of a rival’s building to put your name there. It costs 1 extra coin, paid to them.',
    s=>site(takeover(s)),s=>s.turn>1 && takeover(s)>=0),
  tip('support','Help finish','Drop a stone low to build under a rival’s name. Their name stays, but the district gets closer to opening, so your buildings there can score.',
    s=>block(Math.floor((s.turn-1)/4)),s=>s.turn>1 && needsHelp(s)),
  tip('sealed','Sealed buildings','A building at full height is sealed. Its name can’t change, and its owner gets 1 coin at the next deadline.',
    s=>site(finished(s))+' .lintel',s=>finished(s)>=0),
  tip('opening','First deadline','The Arcade is due in period 4. If all three buildings are finished, it opens and scores. If not, it fails and costs points.',
    block(0),s=>s.turn>=3 && s.turn<=4),
  tip('powers','Privilege seals','Double lays two stones at once. Nominate builds in either rival’s name. Each raises your target: Double by 6, Nominate by 2.',
    '#sheet .purse',s=>s.turn>=3),
  tip('harbor','New districts','Harbor opens for building in period 5 and Citadel in period 9. The tabs show each deadline.',
    block(2),s=>s.turn>=5 && s.turn<=12),
  tip('final','The finish','By period 16, open three districts, reach your target, and beat both rivals.',
    '.stakes',s=>s.turn>=13)
];
