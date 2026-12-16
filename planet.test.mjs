import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {recordQuotas} from './lib/quota-history.mjs';

const read=name=>readFileSync(new URL('./docs/'+name,import.meta.url),'utf8');
const {Insights,deals,amounts}=runInNewContext(
  ['deals.js','sync.js','insights.js'].map(read).join('\n')+'\n;({Insights,deals,amounts})'
);
const blank={at:0,samples:[]};
const day=86400000, at=Date.parse('2026-01-02T00:00:00+08:00');
const snapshot=(time,amount,state='matched')=>({at:time,rows:[{id:'manus',amount,state,confirmed:time}]});

test('真实历史只引用目录中的定量项目，按时间严格递增',()=>{
  const log=JSON.parse(read('quota-history.json'));
  assert(Insights.validate(log,Date.now()));
  assert(log.samples.length>0);
  assert.deepEqual(Object.keys(Insights.units).sort(),Object.keys(amounts).sort());
  for(const [,values] of log.samples)for(const id in values)assert(deals.some(d=>d.id===id));
});
test('网络失败、待核对和同一批重试不产生新数值，跨北京时间零点只统计当天变化',()=>{
  const first=recordQuotas(blank,snapshot(at-50,100));
  const lost=recordQuotas(first,snapshot(at-30,900,'network'));
  assert.deepEqual(lost.samples,first.samples);
  const second=recordQuotas(lost,snapshot(at,150));
  assert.deepEqual(recordQuotas(second,snapshot(at,150)),second);
  const third=recordQuotas(second,snapshot(at+2,80));
  const fourth=recordQuotas(third,snapshot(at+3,80));
  const line=Insights.timelines(fourth.samples).get('manus');
  assert.equal(Insights.changes(line,at).length,2);
  assert.equal(Insights.changes(line,at+1)[0].prior,150);
  assert.equal(Insights.changes(line,at+3).length,0);
  assert.equal(Insights.changes(line,at-100).length,2);
});
test('历史保留窗口前的最近基准点，拒绝倒序、未来时间和非法额度',()=>{
  let h=recordQuotas(blank,snapshot(at,5));
  h=recordQuotas(h,snapshot(at+day,10));
  h=recordQuotas(h,snapshot(at+100*day,15));
  assert.deepEqual(h.samples.map(([t])=>t),[at+day,at+100*day]);
  assert.throws(()=>recordQuotas(h,snapshot(at,3)));
  assert.throws(()=>recordQuotas(blank,snapshot(at,-3)));
  assert(!Insights.validate(h,at));
  for(const values of [{manus:0},{manus:'100'},{unknown:5},{manus:1000001},{constructor:1}]){
    assert(!Insights.validate({at,samples:[[at,values]]},at));
  }
  assert(!Insights.validate({at,samples:[[at,{manus:1}],[at-1,{manus:2}]]},at));
});
test('全部用途有真实产品，匹配严格保留地区、身份和核对要求',()=>{
  const ids=new Set(deals.map(d=>d.id));
  for(const row of JSON.parse(read('catalog.json')).rows)ids.add(row.id);
  const prefs={role:'不限身份',market:'不限',checked:false};
  for(const [goal,group] of Object.entries(Insights.goals)){
    for(const id of group)assert(ids.has(id),id);
    assert(Insights.recommend(deals,{...prefs,goal}).length);
  }
  const eligible=deals.map(d=>({...d,check:d.id==='trae'?'network':'matched'}));
  const pick=role=>Insights.recommend(eligible,{goal:'写代码',role,market:'国内',checked:true});
  assert(pick('在校学生').some(x=>x.d.id==='traecampus'));
  assert(pick('开发者').every(x=>x.d.market==='国内'&&x.d.check==='matched'&&x.d.kind!=='学生优惠'));
  assert.equal(Insights.recommend(eligible,{...prefs,goal:'做短视频',market:'国内'}).length,0);
});
test('费用和认证不凭空推断，节日按日期切换',()=>{
  const terms=id=>Insights.conditions(deals.find(d=>d.id===id));
  assert.equal(terms('githubcopilot').card,'无需绑卡');
  assert.equal(terms('manus').renewal,'续费规则待确认');
  assert(terms('lovable').student);
  assert.equal(Insights.scene('2026-12-25'),'winter');
  assert.equal(Insights.scene('2027-01-01'),'newyear');
  assert.equal(Insights.scene('2026-02-17'),'spring');
  assert.equal(Insights.scene('2026-12-17'),'meadow');
});
test('桌面安装配置使用相对路径，两个图标的像素尺寸正确',()=>{
  const m=JSON.parse(read('manifest.json'));
  assert.equal(m.start_url,'./');assert.equal(m.scope,'./');assert.equal(m.display,'standalone');
  assert.deepEqual(m.icons.map(x=>x.sizes),['192x192','512x512']);
  for(const img of m.icons){
    const bytes=readFileSync(new URL('./docs/'+img.src,import.meta.url));
    assert.equal(bytes.readUInt32BE(0),0x89504e47);
    assert.equal(img.sizes,bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20));
  }
});
