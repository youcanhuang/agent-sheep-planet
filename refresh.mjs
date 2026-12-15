import {readFile,writeFile,rename} from 'node:fs/promises';
import {check} from './lib/check.mjs';
import {sources} from './lib/rules.mjs';
import assert from 'node:assert/strict';

const file=new URL('docs/status.json',import.meta.url);
const previous=JSON.parse(await readFile(file,'utf8'));
const report=await check(previous);
assert.equal(report.rows.length,21);
assert.deepEqual(report.rows.map(x=>x.id),sources.map(x=>x.id));
assert(report.at>previous.at);
for(const row of report.rows){
  assert.deepEqual(Object.keys(row).sort(),['amount','confirmed','id','state']);
  assert(row.amount===null||(Number.isInteger(row.amount)&&row.amount>0&&row.amount<=1000000));
  assert(row.confirmed===null||Number.isSafeInteger(row.confirmed)&&row.confirmed<=report.at);
  assert(['matched','format','conflict','network'].includes(row.state));
}
const pending=report.rows.filter(x=>x.state!=='matched');
console.log('matched',21-pending.length,'pending',pending.map(x=>x.id+':'+x.state).join(', '));
console.log('changed',report.rows.filter((x,i)=>x.amount!==previous.rows[i].amount).map(x=>x.id).join(', '));
if(report.rows.every(x=>x.state==='network'))throw Error('All connections failed. Check the network before publishing.');
const tmp=new URL('docs/status.tmp',import.meta.url);
await writeFile(tmp,JSON.stringify(report,null,2)+'\n');
await rename(tmp,file);
