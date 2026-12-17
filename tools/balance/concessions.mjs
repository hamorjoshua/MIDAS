// Compare all deadlines on the same boards without consulting the dealer.
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
import * as g from './game.mjs';
import {search} from './search.mjs';
import {split} from './portfolio.mjs';

import {districts,charterVersion} from './charter.mjs';
export const width = 16;

// A lane is only a preference. Enforce each closed deadline before expanding
// the next turn, and check the last one using the actual completion count.
export function witness(seed, skip, ordinary, budget=width, opening=null) {
  const board = g.scenario(seed);
  let best = null;
  search(board, budget, {
    lanes: [skip === null ? 'finish' : skip],
    allow(state, move, turn) {
      if (opening && turn === 1 && move[0] !== 'B') return false;
      if (opening === 'double' && move.length === 5 && move[0] !== 'B') return false;
      const closed = Math.floor((turn-1)/4);
      const expected = closed - Number(skip !== null && skip < closed);
      return state.done === expected && (!ordinary || move.length <= 4);
    },
    visit(plan, score) {
      if (score.districts !== (skip === null ? 4 : 3)) return;
      const margin = score.scores[0] - score.goal;
      if (!best || margin > best.margin) best = {orders:plan.join(' '), margin};
    }
  });
  return best;
}

export function compare(seed) {
  const results = {};
  for (const [index, district] of [...districts].entries()) {
    results[district] = witness(seed, index, true);
    results[district+'Open'] = witness(seed, index, false);
  }
  results.all = witness(seed, null, false);
  return results;
}

// Search misses remain in the matched results. Store additional proofs
// separately for the playable deck, never in the comparison totals.
function supplement(seed) {
  for (const budget of [8,16,32,64,128,256]) {
    for (const opening of ['double','any',null]) {
      for (const skip of [0,1,null,3]) {
        const found = witness(seed,skip,false,budget,opening);
        if (found) return {...found,budget,opening,skip};
      }
    }
  }
  throw Error('No charter proof for '+seed);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const rows = split().unseen.map(seed => ({seed, ...compare(seed)}));
  const totals = {};
  for (const key of Object.keys(rows[0]).filter(k => k !== 'seed')) {
    totals[key] = rows.filter(row => row[key]).length;
  }
  const missing = rows.filter(r => !(r.all || r.AOpen || r.BOpen || r.DOpen));
  for (const row of missing) row.extra = supplement(row.seed);
  console.log(totals, {supplemental:missing.length});
  const out = new URL('../../docs/balance/MIDAS-concessions.json', import.meta.url);
  writeFileSync(out, JSON.stringify({rules:g.rulesVersion, charter:charterVersion, width, totals, rows})+'\n');
}
