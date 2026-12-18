import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {webcrypto} from 'node:crypto';
import {allEntries} from './lib/entrances.mjs';
const path=n=>new URL('docs/'+n,import.meta.url);
const read=n=>readFileSync(path(n),'utf8');
const parts=['deals','mainland','sync','catalog','learning','additions','explore','tool-notes','chooser','prompts','utility'];
const {Explore,Learning,Additions,Chooser,Prompts,Utility}=runInNewContext(
  parts.map(k=>read(k+'.js')).join('\n')+'\nfunction days(){return Infinity}\n;({Explore,Learning,Additions,Chooser,Prompts,Utility})');
const all=Explore.live();
test('4.6 首屏和入口检查均含 65 款不同应用，新增 18 款不混入福利',async()=>{
  assert.equal(all.length,65);
  const urls=await allEntries();
  assert.equal(urls.length,65);
  assert.equal(new Set(all.map(t=>t.id)).size,65);
  for(const t of all){
    assert(urls.some(u=>u.id===t.id&&u.url===t.d.url&&u.url.startsWith('https://')));
    assert.doesNotMatch(Chooser.profile(t),/NaN|undefined/);
    assert(Chooser.alternatives(t,all).length);
    assert(Learning.lessons.some(l=>l.id===t.lesson));
  }
  assert.equal(Additions.tools.length,18);
  for(const t of Additions.tools){
    assert(t.d.directory&&t.outcome&&t.notes.length===4&&t.d.steps.length===3&&Prompts.find(t.template),t.id);
    assert(!t.d.brand||existsSync(path('assets/apps46/'+t.id+'.png')));
  }
});
test('新增应用支持名称搜索，条件筛选和文字检索结果一致',()=>{
  const search=(q,filters=[])=>Explore.select(all,-1,'全部工具',q,'2026-12-18',filters);
  for(const t of Additions.tools)assert.equal(search(t.d.name)[0]?.id,t.id,t.id);
  for(const [,tags] of Explore.groupTags(all))for(const tag of tags){
    const ids=list=>[...list].map(t=>t.id).sort();
    assert.deepEqual(ids(search(tag)),ids(search('',[tag])),tag);
  }
  assert(search('',['本地处理','无需注册']).some(t=>t.id==='obsidian'));
  assert(!search('',['免费可用']).some(t=>t.d.check!=='matched'));
});
test('50 套模板均有关联、示例和精确占位符，填入原文后只增加选择的风格和篇幅',()=>{
  assert.equal(Prompts.all.length,50);
  assert.equal(new Set(Prompts.all.map(t=>t.id)).size,50);
  for(const t of Prompts.all){
    assert(t.category&&t.title&&Object.keys(t.fields).length>=2);
    assert.deepEqual([...new Set([...t.prompt.matchAll(/【([^】]+)】/g)].map(m=>m[1]))].sort(),Object.keys(t.fields).sort());
    assert.doesNotMatch(Prompts.build(t,t.fields),/【|undefined/);
    assert.match(Prompts.build(t,t.fields,'专业严谨','详细'),/专业严谨.*\n.*详细/);
    assert(!t.course||Learning.lessons.some(l=>l.id===t.course));
  }
});
test('百宝箱 12 项可搜索，入口和本地组件存在',()=>{
  assert.equal(Utility.items.length,12);
  for(const t of Utility.items)assert(Utility.match(t.title).some(x=>x.id===t.id),t.id);
  for(const name of ['qrcode','pdf-lib','webp','markdown-it'])assert(existsSync(path('vendor/'+name+'.js')));
  assert.equal(Utility.match('我想把一张20MB的图片压缩到2MB')[0]?.id,'compress');
});
test('PDF 页码保留次序，拒绝无效范围',()=>{
  assert.deepEqual([...Utility.pages('3，1-2',3)],[2,0,1]);
  for(const bad of ['0','4','3-2','-1','1-','1,','1,A','1.5',''])assert.throws(()=>Utility.pages(bad,3));
});
test('横竖图居中适配，提取色板排除透明像素',()=>{
  assert.deepEqual([...Utility.geometry(1200,600,300,300,'cover')],[-150,0,600,300]);
  assert.deepEqual([...Utility.geometry(1200,600,300,300,'contain')],[0,75,300,150]);
  assert.equal(Utility.palette([0,0,0,0,255,0,0,255])[0],'#FF0000');
});
test('去重、空行、英文和中文计数符合说明',()=>{
  assert.equal(Utility.unique('a\n a \r\nb  b\n\n',true,true),'a\nb b');
  assert.equal(Utility.stats('小羊 planet 46').units,4);
  assert.equal(Utility.stats('小羊 planet 46').han,2);
  assert.equal(Utility.duration(125),'2 分 5 秒');
});
test('本地生成密码遵守长度及所选字符组，拒绝空集合',()=>{
  for(const n of [8,20,128]){
    const result=Utility.password(n,Utility.sets,webcrypto);
    assert.equal(result.length,n);
    for(const group of Utility.sets)assert([...result].some(c=>group.includes(c)));
  }
  assert.throws(()=>Utility.password(5,Utility.sets,webcrypto));
  assert.throws(()=>Utility.password(20,[],webcrypto));
});
