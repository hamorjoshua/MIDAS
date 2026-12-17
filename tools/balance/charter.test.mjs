import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from './game.mjs';
import {split} from './portfolio.mjs';
import {complete,dealCharter,charterVerdict,districts} from './charter.mjs';
import {width,compare} from './concessions.mjs';

const book=JSON.parse(readFileSync(new URL('../../docs/balance/MIDAS-concessions.json',import.meta.url)));

test('matched deadlines and additional charter proofs all survive legal replay',()=>{
  assert.deepEqual(book.rows.map(r=>r.seed),split().unseen);
  assert.equal(book.width,width);
  assert.deepEqual(book.totals,{A:0,AOpen:377,B:0,BOpen:340,C:467,COpen:433,D:0,DOpen:3,all:77});
  for(const [key,n] of Object.entries(book.totals)){
    assert.equal(book.rows.filter(row=>row[key]).length,n);
  }
  for(const row of book.rows){
    const board=dealCharter(row.seed,book);
    assert.equal(!!row.extra,!(row.AOpen||row.BOpen||row.DOpen||row.all));
    for(const key of [...Object.keys(book.totals),'extra']){
      const route=row[key];
      if(!route)continue;
      const plan=route.orders.split(' ');
      assert.equal(plan.length,g.horizon);
      let state=g.initial(board);
      for(const [i,move] of plan.entries()){
        assert(g.orders(state,i+1,board).includes(move));
        state=g.step(state,move,i+1,board);
      }
      const score=charterVerdict(state,board);
      assert(score.standard);
      assert.equal(score.scores[0]-score.goal,route.margin);
      const failed=[...districts].filter(d=>!complete(state,board,d)).join('');
      if(key==='extra')assert(score.win);
      else{
        assert.equal(failed,key==='all'?'':key[0]);
        assert.equal(score.win,failed!=='C');
        if(key.length===1)assert.equal(score.powers,'');
      }
    }
  }
});

test('matched search is reproducible and the charter rejects a Standard-only witness',()=>{
  const row=book.rows[0];
  const {seed,...trials}=row;
  assert.deepEqual(compare(seed),trials);
  assert.throws(()=>dealCharter(seed,{...book,rows:[{seed,all:row.C}]}),/complete C/);
  assert.throws(()=>dealCharter(seed,{...book,charter:null}),/version/);
  assert.throws(()=>dealCharter(-1,book),/Missing/);
});
