import {readFile,writeFile,rename} from 'node:fs/promises';
import {check} from './lib/check.mjs';
import {sources} from './lib/rules.mjs';
import {recordQuotas} from './lib/quota-history.mjs';
import assert from 'node:assert/strict';

// 旧版网盘文件需要原有 21 项且次序不变。
const legacyIds='manus trae githubcopilot claude qoder lovable codex workbuddy runway tencentcloud kiro notion n8n perplexity suno bailian openai make elevenlabs qwen grok'.split(' ');
const legacy=new URL('docs/status.json',import.meta.url);
const file=new URL('docs/status-v2.json',import.meta.url);
const previous=JSON.parse(await readFile(file,'utf8'));
const expected=sources.map(s=>s.id);
assert.equal(sources.length,42);
assert.equal(new Set(expected).size,42);
assert.deepEqual(expected.slice(0,21),legacyIds);
assert.deepEqual(previous.rows.map(x=>x.id),expected);
const report=await check(previous);
assert.equal(report.rows.length,42);
assert.deepEqual(report.rows.map(x=>x.id),expected);
assert(report.at>previous.at);
for(const [i,row] of report.rows.entries()){
  assert.deepEqual(Object.keys(row).sort(),['amount','confirmed','id','state']);
  assert(row.amount===null||(Number.isInteger(row.amount)&&row.amount>0&&row.amount<=1000000));
  assert(row.confirmed===null||Number.isSafeInteger(row.confirmed)&&row.confirmed>0&&row.confirmed<=report.at);
  assert(['matched','format','conflict','network'].includes(row.state));
  if(row.state==='matched') assert.equal(row.confirmed,report.at);
  else {
    assert.equal(row.amount,previous.rows[i].amount);
    assert.equal(row.confirmed,previous.rows[i].confirmed);
  }
}
const pending=report.rows.filter(x=>x.state!=='matched');
console.log('matched',report.rows.length-pending.length,'pending',pending.map(x=>x.id+':'+x.state).join(', '));
console.log('changed',report.rows.filter((x,i)=>x.amount!==previous.rows[i].amount).map(x=>x.id).join(', '));
if(report.rows.every(x=>x.state==='network'))throw Error('All connections failed. Check the network before publishing.');
const logFile=new URL('./docs/quota-history.json',import.meta.url);
const log=recordQuotas(JSON.parse(await readFile(logFile,'utf8')),report);
const tempLog=new URL(logFile.href+'.tmp');
await writeFile(tempLog,JSON.stringify(log)+'\n');
await rename(tempLog,logFile);
const compat={...report,rows:report.rows.slice(0,21)};
for(const [target,data] of [[file,report],[legacy,compat]]){
  const tmp=new URL(target.href+'.tmp');
  await writeFile(tmp,JSON.stringify(data,null,2)+'\n');
  await rename(tmp,target);
}

// 扩展目录独立于两版旧数据，保留离线分享包兼容性。
const {updateCatalog}=await import('./lib/discover.mjs');
await updateCatalog();

const {updateSkills}=await import('./lib/skills.mjs');
await updateSkills();

// 入口探测失败不应中断福利核对或发布。
const {updateEntrances}=await import('./lib/entrances.mjs');
await updateEntrances().catch(()=>console.warn('本次官网入口检查未完成'));
