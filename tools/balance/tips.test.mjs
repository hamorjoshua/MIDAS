import test from 'node:test';
import assert from 'node:assert/strict';
import {nextTip} from '../../tips.mjs';
import {scenario,deals} from './game.mjs';
import {search,replay} from './search.mjs';
import {hints,privilegesVisible} from '../../hints.mjs';

test('opening notes follow teaching order, respect dialogs and stop at settlement',()=>{
  assert.equal(hints.length,11);
  assert.equal(new Set(hints.map(t=>t.id)).size,hints.length);
  for(const t of hints){
    assert.ok(t.title.split(' ').length>=2 && t.title.split(' ').length<=4,t.title);
    assert.ok(t.text.split('.').length<=4,t.id);
    assert.ok(t.text.split(/\s+/).length<=30,t.id+' is over 30 words');
  }
  // The goal comes first, and no more than three notes precede the first move.
  assert.equal(hints[0].id,'goal');
  assert.equal(hints.filter(t=>t.tutorial).length,3);
  const read=new Set(),state={turn:1};
  assert.equal(nextTip(hints,read,state,true),undefined);
  assert.equal(nextTip(hints,read,{...state,done:true}),undefined);
  for(const t of hints.filter(t=>t.tutorial && t.applies(state))){
    assert.equal(nextTip(hints,read,state),t);
    read.add(t.id);
  }
  assert.equal(read.size,3);
});

test('a legal winning Lesson survives the delayed controls',()=>{
  const board=scenario(deals[0].seed);
  const allow=(_,m,t)=>privilegesVisible(deals[0],t) || m.length<5;
  const {examples}=search(board,8,{level:'lesson',allow});
  assert.ok(examples.length);
  const {plan}=examples[0];
  assert.ok(plan.every((m,i)=>allow(null,m,i+1)));
  assert.ok(replay(plan,board,undefined,undefined,0,'lesson').win);
});
