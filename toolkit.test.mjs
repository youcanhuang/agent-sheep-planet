import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('./docs/'+name,import.meta.url),'utf8');
const {deals,Toolkit}=runInNewContext(read('deals.js')+'\n'+read('toolkit.js')+'\n;({deals,Toolkit})');
const {cycles,marked,streak,lookup,kits,topics}=Toolkit;
test('每日、周一、月初按北京时间更新，普通领取标记保留',()=>{
  const at=Date.parse('2026-12-31T15:59:59Z');
  const check=(i,day)=>marked({cycle:cycles[i]},at,day);
  assert(check(0,'2026-12-31'));
  assert(!check(0,'2027-01-01'));
  assert(check(1,'2027-01-03'));
  assert(!check(1,'2027-01-04'));
  assert(!check(2,'2027-01-01'));
  assert(marked({cycle:'一次性赠送'},at,'2027-02-12'));
  assert(!marked({cycle:cycles[0]},undefined,'2027-01-01'));
  assert(marked({cycle:cycles[0]},at+1000,'2027-01-01'));
});
test('当日重复标记只算一天，断签后重算',()=>{
  const days=new Set(['2026-12-31','2027-01-01','2027-01-01','2027-01-04']);
  for(const [day,n] of [['01',2],['02',2],['03',0],['04',1]])assert.equal(streak(days,'2027-01-'+day),n);
});
test('平替支持中文、全角和英文别名，不能误匹配普通单词',()=>{
  assert.equal(lookup('有没有免费的 Chat GPT 平替？').name,'ChatGPT');
  assert.equal(lookup('想做 ＰＰＴ').name,'PowerPoint');
  assert.equal(lookup('不想买 PS 了').name,'Photoshop');
  assert.equal(lookup('Claude Code').name,'Cursor');
  assert.equal(lookup('apps'),undefined);
  assert.equal(lookup(''),undefined);
  assert.equal(lookup('随便看看'),undefined);
  for(const t of topics){
    assert.equal(lookup(t.name),t);
    assert(t.ids.length>0);
    for(const id of t.ids)assert.equal(deals.find(d=>d.id===id)?.kind,'免费额度',id);
  }
});
test('每个组合都有可用目录项、技能和具体教程',()=>{
  const skills=JSON.parse(read('skill-guide.json'));
  assert(kits.length>=6);
  for(const k of kits){
    assert(k.steps.length>=3&&k.prompt.includes('【'));
    assert(k.skills.length>=2&&k.ids.length>=2);
    for(const slug of k.skills)assert(skills.some(s=>s.slug===slug),slug);
    for(const id of k.ids)assert(deals.some(d=>d.id===id&&d.kind==='免费额度'),id);
  }
});
