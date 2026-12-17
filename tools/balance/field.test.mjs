// Test the offline controller without a browser or simulated participant data on disk.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {game} from './game.mjs';

test('all answers stay blind until the fourth prediction and export includes all four',async()=>{
  const page=readFileSync(new URL('../../playtest.html',import.meta.url),'utf8');
  const payload=page.match(/<script id="pack" type="application\/json">([\s\S]+?)<\/script>/)[1];
  const deck=JSON.parse(payload);
  assert.equal(deck.game,game);
  assert.equal(deck.cases.length,4);
  const nodes={},groups={};
  const get=id=>nodes[id]??={focus(){},click(){}};
  get('pack').textContent=payload;
  const read=get('read');
  read.querySelectorAll=selector=>{
    const name=selector.slice(6,-1);
    return groups[name]=[...read.innerHTML.matchAll(new RegExp('data-'+name+'="([0-9]+)"','g'))]
      .map(m=>({dataset:{[name]:m[1]},setAttribute(){}}));
  };
  read.querySelector=()=>null;
  const query=read.querySelectorAll;
  read.querySelectorAll=selector=>{
    if(selector==='[data-slot]'&&groups.slot?.length===13&&read.innerHTML.includes('data-slot="12"')){
      for(const button of groups.slot)button.getBoundingClientRect=()=>({width:46,height:64});
      return groups.slot;
    }
    return query(selector);
  };
  let saved;
  runInNewContext(page.match(/<script>([\s\S]+?)<\/script>/)[1],{
    document:{getElementById:get,createElement:get,documentElement:{clientWidth:360,scrollWidth:360}},window:{scrollTo(){}},
    Blob,URL:{createObjectURL(blob){saved=blob;return 'blob:trial';}},setTimeout(){}
  });
  for(const [i,c] of deck.cases.entries()){
    assert(!read.innerHTML.includes('id="save"'));
    assert(deck.cases.every(x=>!read.innerHTML.includes(x.why)));
    if(c.roll)groups.slot.at(-1).onclick();
    groups.pick[c.key].onclick();
    assert(get('next').disabled);
    groups.confidence[i].onclick();
    assert(!get('next').disabled);
    get('next').onclick();
  }
  assert(deck.cases.every(c=>read.innerHTML.includes(c.why)));
  const study=deck.cases.find(c=>c.followUp?.options)?.followUp;
  if(study){
    assert(!read.innerHTML.includes(study.answer));
    groups.reserve0[study.prompts[0].key].onclick();
    assert(get('compare').disabled);
    groups.reserve1[study.prompts[1].key].onclick();
    assert(!get('compare').disabled);
    get('compare').onclick();
    assert(get('comparison').textContent.includes(study.answer));
  }
  get('save').onclick();
  const output=JSON.parse(await saved.text());
  assert.equal(output.game,game);
  assert.equal(output.answers.length,4);
  assert.deepEqual(output.choices,study?.prompts.map(item=>item.key));
  for(const [i,a] of output.answers.entries()){
    const c=deck.cases[i];
    assert.equal(a.id,c.id);
    if(c.roll?.length===13)assert.deepEqual(a.layout,{viewport:360,minWidth:46,minHeight:64,overflow:false});
    else assert(!a.layout);
    assert.equal(a.pick,'ABCD'[c.key]);
    assert.equal(a.certainty,i+1);
    assert.deepEqual(a.inspected,c.roll?[c.roll.length]:[]);
  }
});

test('the scorer accepts a complete test export and rejects a mismatched game',async t=>{
  const {mkdtempSync,writeFileSync,rmSync}=await import('node:fs');
  const {tmpdir}=await import('node:os');
  const {execFileSync}=await import('node:child_process');
  const {join}=await import('node:path');
  const {fileURLToPath}=await import('node:url');
  const dir=mkdtempSync(join(tmpdir(),'field-test-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'test.json');
  const page=readFileSync(new URL('../../playtest.html',import.meta.url),'utf8');
  const pack=JSON.parse(page.match(/<script id="pack" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  const sample={game,version:1,answers:pack.cases.map(c=>({id:c.id,pick:'ABCD'[c.key],certainty:5,inspected:[],seconds:7}))};
  const score=()=>JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./results.mjs',import.meta.url)),file],{stdio:'pipe'}));
  writeFileSync(file,JSON.stringify(sample));
  assert(score().cases.every(x=>x.correct===1&&x.medianSeconds===7));
  const study=pack.cases.find(c=>c.followUp?.options)?.followUp;
  if(study){
    assert(score().comparison.every(x=>x.attempts===0));
    writeFileSync(file,JSON.stringify({...sample,choices:study.prompts.map(item=>item.key)}));
    assert(score().comparison.every(x=>x.attempts===1&&x.correct===1));
    writeFileSync(file,JSON.stringify({...sample,choices:[-1]}));
    assert.throws(score);
  }
  writeFileSync(file,JSON.stringify({...sample,game:'UNKNOWN'}));
  assert.throws(score);
});
