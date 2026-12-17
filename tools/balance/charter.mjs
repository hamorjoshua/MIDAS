import * as g from './game.mjs';
import {deal} from './deal.mjs';

export const districts='ABCD';
export const charterVersion='charter-1';
export function complete(state, board, district) {
  const start=districts.indexOf(district)*3;
  return board.heights.slice(start,start+3).every((height,j)=>state.stacks[start+j].length===height);
}

export function charterVerdict(state,board) {
  const standard=g.verdict(state);
  const built=complete(state,board,'C');
  return {...standard,built,standard:standard.win,win:standard.win && built};
}

// The charter adds a condition to Standard. Never silently substitute the
// ordinary proof, even on a seed already verified by the regular dealer.
export function dealCharter(seed,book) {
  if(book.rules!==g.rulesVersion || book.charter!==charterVersion)throw Error('Wrong charter version');
  const row=book.rows.find(row=>row.seed===seed);
  const line=row?.all??row?.AOpen??row?.BOpen??row?.DOpen??row?.extra;
  if(!line)throw Error('Missing charter proof');
  const {board}=deal(seed,{game:g.game,version:book.rules,seed,orders:line.orders});
  const z=board.scenario;
  const state=line.orders.split(' ').reduce((s,m,i)=>g.step(s,m,i+1,z),g.initial(z));
  if(!charterVerdict(state,z).win)throw Error('Charter proof did not complete C');
  return z;
}
