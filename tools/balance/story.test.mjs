import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './game.mjs';
import {resume,forecast} from './ledger.mjs';
import {report,outlook,answer} from './story.mjs';

test('turn reports match the engine period by period',()=>{
  for(const deal of g.deals){
    const history=[];
    for(let t=1;t<=g.horizon;t++){
      const game=resume({seed:deal.seed,history});
      const legal=g.orders(game.s,t,game.z);
      const m=legal[(deal.seed*7+t*3)%legal.length];
      let event;
      const next=g.step(game.s,m,t,game.z,e=>event=e);
      const {title,lines}=report(game,m,next,event);
      const text=lines.map(l=>l.text).join(' ');
      assert.ok(title.startsWith('Period '+t));
      assert.doesNotMatch(text,/undefined|NaN/);
      if(t%4===0)assert.match(text,/(Arcade|Market|Harbor|Citadel) (opened|fell)/);
      assert.match(text,/^You (passed|took|built|laid|put)/);
      for(const l of lines)assert.ok(l.text.split(/\s+/).length<=30,l.text);
      const d=Math.floor((t-1)/4);
      assert.doesNotMatch(outlook(forecast(game,m,d),d,4*d+4),/undefined|NaN/);
      history.push(m);
    }
  }
});

test('rival replies read as plain sentences',()=>{
  assert.equal(answer('West → A1 · takes and seals it'),'West builds on A1 (takes and seals it)');
  assert.equal(answer('North passes · no affordable work'),'North passes (no affordable work)');
});
