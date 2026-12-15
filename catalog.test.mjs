import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sources} from './lib/rules.mjs';
import {check,parseQuota} from './lib/check.mjs';
const read=name=>readFileSync(new URL('./docs/'+name,import.meta.url),'utf8');
const {deals,valid}=runInNewContext(read('deals.js')+'\n'+read('sync.js')+'\n;({deals,valid})');
const data=JSON.parse(read('status-v2.json'));
test('40 款产品、42 条记录，来源与图标逐一对应',()=>{
  assert.equal(new Set(deals.map(d=>d.product||d.id)).size,40);
  assert.equal(deals.length,42);
  assert.equal(new Set(deals.map(d=>d.id)).size,42);
  assert.deepEqual(sources.map(s=>s.id),Array.from(deals,d=>d.id));
  for(const [i,d] of deals.entries()){
    assert.equal(sources[i].url,d.source||d.url);
    assert.equal(sources[i].market,d.market);
    for(const url of [d.url,d.source||d.url])assert.equal(new URL(url).protocol,'https:');
    assert(existsSync(new URL('./docs/assets/'+d.id+'.svg',import.meta.url)));
    assert(d.steps.length===2&&d.benefit&&d.limits);
    if(d.amountText)assert(d.benefit.includes(d.amountText));
    if(d.ends)assert(Number.isFinite(Date.parse(d.ends)));
  }
});
test('两版的原有 21 项数据完全一致，拒绝重复、缺项和无效数字',()=>{
  const legacy=JSON.parse(read('status.json'));
  assert.equal(legacy.rows.length,21);
  assert.deepEqual(legacy,{...data,rows:data.rows.slice(0,21)});
  assert(valid(data));
  assert(!valid(legacy));
  const bad=structuredClone(data);
  bad.rows[0].amount=-10;
  assert(!valid(bad));
  bad.rows[0]=bad.rows[1];assert(!valid(bad));
});
test('额度与刷新条件变化时严格核对',()=>{
  const kit=id=>sources.find(s=>s.id===id);
  const quota=(id,t)=>parseQuota(kit(id),t);
  const text='Free 150 credits/day. Free accounts have a lifetime allowance of free credits. daily free refill stops';
  assert.equal(quota('genspark',text),150);
  assert.throws(()=>quota('genspark',text.replace('day','month')),/format/);
  assert.throws(()=>quota('genspark',text+' '+text.replace('150','250')),/conflict/);
  const promo='完成学生认证即可领取 2,000 积分，90 天内有效，截止至 2026 年 12 月 31 日';
  assert.equal(quota('traecampus',promo),2000);
  assert.throws(()=>quota('traecampus',promo.replace('2026','2025')),/format/);
});
test('检查失败时保留上次额度和时间',async()=>{
  const failed=await check(data,async()=>{throw Error('timeout')});
  assert.deepEqual(failed.rows,data.rows.map(d=>({...d,state:'network'})));
});
