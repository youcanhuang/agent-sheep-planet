import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {entries,classify,inspect} from './lib/entrances.mjs';

const scripts=['deals','mainland','sync','catalog','learning','explore','tool-notes','chooser'];
const {Explore,ToolNotes,Chooser}=runInNewContext(scripts.map(k=>readFileSync(new URL('./docs/'+k+'.js',import.meta.url),'utf8')).join('\n')+
  '\nfunction days(){return Infinity}\n;({Explore,ToolNotes,Chooser})');
const all=Explore.live();
test('工具说明覆盖所有在架工具，三步练习与替代项不缺失',()=>{
  assert.equal(Object.keys(ToolNotes).length,all.length);
  for(const t of all){
    assert.equal(ToolNotes[t.id].length,4);
    assert(ToolNotes[t.id].every(s=>s.length>3));
    assert(t.d.steps[0]&&t.example);
    const alternatives=Chooser.alternatives(t,all);
    assert(alternatives.length>0&&alternatives.every(x=>x.id!==t.id));
    assert.doesNotMatch(Chooser.profile(t),/undefined|NaN/);
  }
});
test('历史记录清理、全角去重与长度限制',()=>{
  assert.deepEqual([...Chooser.nextHistory([null,'PPT','写周报'],' ｐｐｔ ')],['ｐｐｔ','写周报']);
  assert.equal(Chooser.nextHistory(['1','2','3','4','5','6'],'7').length,6);
  assert.equal(Chooser.nextHistory({},'   ').length,0);
  assert.equal(Chooser.nextHistory([], 'x'.repeat(121)).length,0);
});
test('搜索联想覆盖工具、标签、练习和最近搜索',()=>{
  for(const [q,kind] of [['deepseek','工具'],['字幕','标签'],['面试','练习'],['自定义','最近搜索']]){
    const rows=Chooser.suggest(q,['自定义内容'],all);
    assert(rows.length<=6&&rows.some(x=>x[1]===kind),q);
  }
});
test('官网入口检查严格区分响应、验证、地区、超时及页面缺失',async()=>{
  assert.equal(classify(200,'<title>Just a moment...</title>'),'restricted');
  assert.equal(classify(302,'','/app-unavailable-in-region'),'region');
  assert.equal(classify(302,'','/login'),'unknown');
  assert.equal(classify(403),'restricted');
  assert.equal(classify(404),'missing');
  assert.equal(classify(200,'<html>'),'reachable');
  assert.equal(classify(200,'{}'),'unknown');
  const links=await entries();
  assert.equal(links.length,47);
  assert(links.every(r=>all.some(t=>t.id===r.id&&t.d.url===r.url)));
  const result=await inspect(links,async()=>{throw Error('timeout')});
  assert(result.rows.every(r=>r.state==='unknown'));
  await assert.rejects(inspect([{id:'abc',url:'http://example.com/'}],async()=>{}));
});
test('链接换址、报告过期或状态异常时不显示旧的成功结果',()=>{
  const d=all[0].d, at=Date.now(),report={at,rows:[{id:d.id,url:d.url,state:'reachable'}]};
  assert.equal(Chooser.status(d,report,at),'reachable');
  assert.equal(Chooser.status({...d,url:'https://example.com/'},report,at),'');
  assert.equal(Chooser.status(d,report,at+37*3600000),'');
  report.rows[0].state='bad';
  assert.equal(Chooser.status(d,report,at),'');
});
