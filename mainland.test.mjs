import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {mainlandSources,checkMainland} from './lib/mainland.mjs';
import {parseQuota} from './lib/check.mjs';
const read=name=>readFileSync(new URL('./docs/'+name,import.meta.url),'utf8');
const {Mainland,Toolkit,Insights,allDeals,terms,useCatalog}=runInNewContext(
  ['deals','mainland','sync','catalog','insights','toolkit'].map(id=>read(id+'.js')).join('\n')+
  '\n;({Mainland,Toolkit,Insights,allDeals,terms,useCatalog})'
);
const byId=id=>allDeals().find(d=>d.id===id);
test('国内扩展目录保留原 42 条之外的独立入口和官网核对规则',()=>{
  assert.equal(Mainland.products.length,10);
  assert.equal(new Set(allDeals().map(d=>d.id)).size,52);
  for(const d of Mainland.products){
    const source=mainlandSources.find(s=>s.id===d.id);
    assert.equal(source.url,d.source||d.url);
    assert.equal(d.market,'国内');assert.equal(source.market,d.market);
    assert.equal(new URL(d.url).protocol,'https:');
    assert.equal(new URL(source.url).protocol,'https:');
    assert(d.mark||existsSync(new URL('./docs/assets/'+(d.icon||d.id)+'.svg',import.meta.url)));
    assert.equal(d.steps.length,2);assert(d.limits&&d.benefit&&terms(d).length===3);
    if(d.kind==='免费安装')assert.match(terms(d)[1],/服务另计/);
  }
});
test('九类工具、国内教程、平替与推荐均可在福利广场找到',()=>{
  assert.equal(Toolkit.groups.length,9);
  for(const g of Toolkit.groups){
    assert.equal(new Set(g.cn).size,3);assert(g.example&&g.use&&g.global.length);
    for(const id of g.cn)assert.equal(byId(id)?.market,'国内',id);
    for(const id of g.global)assert.equal(byId(id)?.market,'海外',id);
  }
  assert.equal(Toolkit.localKits.length,6);
  for(const k of Toolkit.localKits){
    for(const id of k.ids)assert.equal(byId(id)?.market,'国内',id);
    assert.equal(k.steps.length,3);assert(k.prompt);
  }
  for(const t of Toolkit.topics){
    const alt=Toolkit.alternatives(t);
    assert.equal(byId(alt.ids[0]).market,'国内');
    assert(alt.ids.every(byId));assert(t.ids.every(id=>alt.ids.includes(id)));
  }
  for(const goal in Insights.goals){
    assert(Insights.localGoals[goal].every(byId));
    const items=Insights.recommend(allDeals(),{goal,role:'不限身份',market:'国内',checked:false});
    assert(items.length&&items.every(x=>x.d.market==='国内'));
  }
});
test('免费安装不推断免费使用，拒绝付费条款和缺少赠送条件的页面',()=>{
  const parse=(id,s)=>parseQuota(mainlandSources.find(x=>x.id===id),s);
  assert.equal(parse('jimeng','即梦 平台免费积分：每日登录赠送积分'),null);
  assert.throws(()=>parse('jimeng','即梦 平台积分：每日付费领取'),/format/);
  assert.throws(()=>parse('klingcn','可灵AI 价格 18 元'),/format/);
  assert.throws(()=>parse('aippt','免费注册 AiPPT'),/format/);
});
test('保留人工核对时间，网络错误和超过 36 小时的资料不可标为已匹配',async()=>{
  const now=Date.now();
  const data=JSON.parse(read('catalog.json'));
  const failed=await checkMainland(null,async()=>{throw Error('network')},now);
  assert(failed.rows.every(r=>r.state==='network'&&r.confirmed<=now));
  assert(useCatalog({...data,mainland:failed}));
  assert(Mainland.products.every(d=>d.check!=='matched'));
  const report={at:now,rows:failed.rows.map(d=>({...d,state:'matched',confirmed:now}))};
  Mainland.refresh(report,now);
  assert(Mainland.products.every(d=>d.check==='matched'));
  Mainland.refresh(report,now+36*3600000+1);
  assert(Mainland.products.every(d=>d.check==='stale'));
});
