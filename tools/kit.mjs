// Standalone installs use only their pinned local files. Sibling checkouts
// are needed here, when maintaining the common tools.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
const base=resolve(fileURLToPath(new URL('../../',import.meta.url)));
const games=['MIDAS','ATLAS','ARGUS','THEMIS','DAEDALUS'];
const flags=process.argv.slice(2);
if(flags.some(x=>x!=='--write'))throw Error('Usage: npm run kit [-- --write]');
const write=flags.includes('--write');
const groups=[
  ['MIDAS',games,['balance.mjs','search.mjs','stress.mjs','transfer.mjs','portfolio.mjs',
    'catalog.mjs','deal.mjs','audit.mjs','report.mjs','validation.mjs','suite.test.mjs']],
  ['MIDAS',['MIDAS','ATLAS'],['field.mjs','field.html','field.test.mjs','results.mjs']],
  ['MIDAS',['MIDAS','ARGUS','THEMIS'],['reading.mjs','reading.html']],
  ['ATLAS',['ATLAS','DAEDALUS'],['cover.mjs']],
  ['ARGUS',['ARGUS','THEMIS'],['predict.mjs']],
  ['ARGUS',['ARGUS','DAEDALUS'],['openings.mjs']]
];
const file=(g,f)=>join(base,g,'tools','balance',f);
const sha=body=>createHash('sha256').update(body).digest('hex');
const changes=[];
function check(g,f,bytes){
  const path=file(g,f);
  if(!existsSync(path) || !readFileSync(path).equals(bytes))changes.push({path,bytes});
}
for(const g of games){
  const config=JSON.parse(readFileSync(join(base,g,'package.json')));
  if(config.name!==g.toLowerCase()+'-balance')throw Error('Unexpected repository '+g);
  const files={};
  for(const [source,targets,names] of groups){
    if(!targets.includes(g))continue;
    for(const name of names){
      const data=readFileSync(file(source,name));
      check(g,name,data);
      files[name]={source,sha256:sha(data)};
    }
  }
  check(g,'kit-lock.json',Buffer.from(JSON.stringify({files},null,2)+'\n'));
}
for(const {path,bytes} of changes){
  if(write)writeFileSync(path,bytes);
  console.log(write?'Updated':'Drift in',path);
}
if(changes.length&&!write)process.exitCode=1;
if(!changes.length)console.log('All five checkouts match their shared sources and locks.');
