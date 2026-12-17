import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=file=>readFileSync(new URL('./docs/'+file,import.meta.url),'utf8');
const {Explore,Learning,Toolkit}=runInNewContext(
  ['deals','mainland','sync','catalog','toolkit','learning','explore'].map(name=>read(name+'.js')).join('\n')+
  '\nfunction days(d){return d.ends?-1:Infinity}\n;({Explore,Learning,Toolkit})');
const live=Explore.live(), ids=new Set(live.map(t=>t.id));
const skills=new Set(JSON.parse(read('skill-guide.json')).map(d=>d.slug));
const select=(group,scene=-1,query='',day='2026-12-17')=>Explore.select(live,scene,group,query,day);
test('探索广场的工具、场景与课程完整关联，活动和资格申请留在福利中心',()=>{
  assert.equal(ids.size,47);
  assert.equal(live.length,Explore.tools.length);
  assert.equal(Explore.scenes.length,12);
  for(const t of live){
    assert(t.use&&t.example&&Explore.difficulty[t.level]&&t.scenes.length);
    assert(t.scenes.every(n=>Explore.scenes[n]));
    assert(!['学生优惠','限时活动','资格申请'].includes(t.d.kind));
  }
  Explore.scenes.forEach((row,i)=>{
    assert(select('全部工具',i).length>=2);
    assert(Learning.lessons.some(l=>l.id===row[2]));
  });
});
test('用途别名、每日轮换、版本与免费额度筛选',()=>{
  assert(select('全部工具',-1,'剪视频').some(t=>t.id==='jianying'));
  assert(select('全部工具',-1,'ppt').some(t=>t.id==='aippt'));
  assert(select('国内版').every(t=>t.d.market==='国内'));
  assert.equal(select('今日精选').length,6);
  assert.notEqual(select('今日精选')[0].id,select('今日精选',-1,'','2026-12-18')[0].id);
  const inputs=[['免费额度','matched'],['免费安装','matched'],['免费额度','stale'],['免费试用','matched']].map(([kind,check])=>({...live[0],d:{kind,check}}));
  const eligible=Explore.select(inputs,-1,'有免费额度','','2026-12-17');
  assert.equal(eligible.length,1);
  assert.equal(eligible[0],inputs[0]);
});
test('五阶段课程、成品、工具、选学技能及六套组合均有对应内容',()=>{
  assert.equal(Learning.levels.length,5);
  assert.equal(new Set(Learning.lessons.map(l=>l.id)).size,14);
  assert.equal(new Set(Learning.lessons.map(l=>l.kit).filter(Number.isInteger)).size,6);
  for(let n=1;n<=5;n++)assert(Learning.lessons.some(l=>l.level===n));
  for(const l of Learning.lessons){
    assert(l.title&&l.type&&l.minutes>0&&l.sample&&l.fix&&l.check);
    assert(l.pages?.length===5||l.lines?.length>=3||l.id==='poster'&&l.lines.length===2);
    assert.equal(l.steps.length,3);
    assert(l.tools.split(' ').every(id=>ids.has(id)),l.id);
    assert(skills.has(l.skill),l.skill);
    if(l.kit!==undefined)assert(Toolkit.kits[l.kit]&&Toolkit.localKits[l.kit]);
  }
});
test('模板字段与占位符严格对应，保留空值标识，不解析用户输入中的特殊字符',()=>{
  for(const l of Learning.lessons){
    const placeholders=[...l.prompt.matchAll(/【([^】]+)】/g)].map(m=>m[1]);
    assert.deepEqual([...new Set(placeholders)].sort(),Object.keys(l.fields).sort());
    assert.equal(Learning.promptFor(l,{}),l.prompt);
    assert.doesNotMatch(Learning.promptFor(l,l.fields),/【/);
    const data='<img> $& 【示例】\n第二行';
    assert(Learning.promptFor(l,{[placeholders[0]]:data}).includes(data));
  }
});
