// Read only files explicitly supplied by the facilitator. Never upload responses.
import {readFileSync} from 'node:fs';
import {game} from './game.mjs';
const page=readFileSync(new URL('../../playtest.html',import.meta.url),'utf8');
const pack=JSON.parse(page.match(/<script id="pack" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const cases=pack.cases.map(c=>({id:c.id,correct:0,confidentErrors:0,seconds:[],taps:0}));
const layouts=[];
const study=pack.cases.find(c=>c.followUp?.options)?.followUp;
const comparison=study?.prompts.map(({question})=>({question,attempts:0,correct:0}));
const files=process.argv.slice(2);
if(!files.length)throw Error('Supply one exported JSON file per session after --');
for(const file of files){
  const {game:id,answers,version,choices}=JSON.parse(readFileSync(file,'utf8'));
  if(id!==game||version!==1||!Array.isArray(answers)||answers.length!==cases.length)throw Error('Wrong or incomplete trial: '+file);
  if(choices!==undefined){
    if(!study||!Array.isArray(choices)||choices.length!==comparison.length||
      choices.some(n=>!Number.isInteger(n)||!study.options[n]))throw Error('Invalid comparison: '+file);
    choices.forEach((n,i)=>{
      comparison[i].attempts++;
      if(n===study.prompts[i].key)comparison[i].correct++;
    });
  }
  for(const [i,row] of cases.entries()){
    const a=answers[i],c=pack.cases[i];
    if(!a || a.id!==c.id || ![1,2,3,4,5].includes(a.certainty) ||
        !Array.isArray(a.inspected) || a.inspected.some(n=>!Number.isInteger(n)||n<1||n>(c.roll?.length??0)) ||
        !Number.isInteger(a.seconds)||a.seconds<0 ||
        !Array.from('ABCD'.slice(0,c.answers.length)).includes(a.pick))throw Error('Invalid response: '+file);
    if(a.layout){
      const {viewport,minWidth,minHeight,overflow}=a.layout;
      if(c.roll?.length!==13||![viewport,minWidth,minHeight].every(n=>Number.isSafeInteger(n)&&n>0)||typeof overflow!=='boolean')throw Error('Invalid roll measurement');
      layouts.push({id:a.id,viewport,minWidth,minHeight,overflow});
    }
    if(a.pick==='ABCD'[c.key])row.correct++;
    else if(a.certainty>=4)row.confidentErrors++;
    row.seconds.push(a.seconds);
    row.taps+=a.inspected.length;
  }
}
function median(values){
  values.sort((a,b)=>a-b);
  const n=values.length;
  return (values[Math.floor(n/2)]+values[Math.floor((n-1)/2)])/2;
}
console.log(JSON.stringify({game,sessions:files.length,comparison,...(layouts.length?{layouts}:{}),cases:cases.map(({seconds,...rest})=>({
  ...rest,medianSeconds:median(seconds)
}))},null,2));
