import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const path=name=>new URL('./docs/'+name,import.meta.url);
const read=name=>readFileSync(path(name),'utf8');
const {Learning,Explore,Practice}=runInNewContext(['deals','mainland','sync','catalog','learning','explore','practice'].map(n=>read(n+'.js')).join('\n')+'\nfunction days(){return Infinity}\n;({Learning,Explore,Practice})');
const {tasks,paths,clean,instruction}=Practice;
const all=new Set(Learning.lessons.map(l=>l.id));
test('六个任务和二十四步均有真实目录入口、操作指引与成果对比',()=>{
  const live=Explore.live();
  assert.equal(new Set(tasks.map(t=>t.id)).size,6);
  for(const t of tasks){
    assert(all.has(t.id)&&t.name&&t.time>0&&t.before!==t.after&&t.desc);
    assert.equal(t.steps.length,4);
    for(const step of t.steps){
      assert(live.some(tool=>tool.id===step[1]&&tool.d.url.startsWith('https://')),step[1]);
      assert(step.slice(0,5).every(v=>v.length));
      assert(instruction(step).includes(step[3]));
      assert(instruction(step).includes(step[4]));
    }
  }
});
test('五条学习路线覆盖所有课程，路线内无重复或缺失',()=>{
  assert.equal(paths.length,5);
  const used=new Set();
  for(const [name,sequence] of paths){
    const ids=sequence.split(' ');
    assert(name&&ids.length>=2);
    assert.equal(new Set(ids).size,ids.length);
    for(const id of ids){assert(all.has(id));used.add(id)}
  }
  assert.deepEqual(used,all);
});
test('练习记录只接纳有效标识，清除无效序号、重复项和草稿字段',()=>{
  const value=clean({steps:{code:[0,0,'3',4,-1,3,null],weekly:'bad'},done:['ask','ask','not-in-list'],stars:['weekly','__proto__'],last:'<img>',recent:'code',route:42,fields:'private'});
  assert.deepEqual([...value.steps.code],[0,3]);
  assert.deepEqual([...value.done],['ask']);
  assert.deepEqual([...value.stars],['weekly']);
  assert.equal(value.last,'');
  assert.equal(value.recent,'code');
  assert.equal(value.route,-1);
  assert(!JSON.stringify(value).includes('private'));
  assert.deepEqual(clean(value),value);
  for(const dirty of [null,undefined,'bad',{},[]])assert.equal(clean(dirty).steps.weekly.length,0);
});
test('任务文字保持原样，变更练习材料不应修改初始示例',()=>{
  const step=tasks[0].steps[0],sample=step[3];
  const text='<img src=x> $& 【保留】\nabc';
  assert.equal(instruction(step,text),text+'\n'+step[4]);
  assert.equal(step[3],sample);
});
test('实战图标、品牌图标与公开截图均随网站提供',()=>{
  for(const file of ['props.svg','metaso.png','canvacn.png','aippt.png','ima.svg','feishu.png','jimeng.jpg','ima.jpg','aippt.jpg','feishu.jpg']){
    assert(existsSync(path('assets/workshop/'+file)),file);
  }
  for(const name of ['practice.js','workshop.js','workshop.css'])assert(read('index.html').includes(name+'?v='));
});
