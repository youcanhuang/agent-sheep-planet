import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('./docs/'+name,import.meta.url),'utf8');
const {Explore,Learning}=runInNewContext(
  ['deals','mainland','sync','catalog','learning','explore'].map(name=>read(name+'.js')).join('\n')+
  '\nfunction days(){return Infinity}\n;({Explore,Learning})'
);
const live=Explore.live();
const query=(term='',tags=[],items=live)=>Explore.select(items,-1,'全部工具',term,'2026-12-17',tags);

test('每款工具有功能、特点、具体用途和对应的课程、模板与技能',()=>{
  assert.equal(live.length,47);
  const skills=new Set(JSON.parse(read('skill-guide.json')).map(s=>s.slug));
  assert.equal(new Set(live.map(t=>t.outcome)).size,live.length);
  for(const t of live){
    assert(t.ability&&t.feature&&t.outcome.length>=10,t.id);
    assert.equal(new Set(Explore.tags(t).slice(0,4)).size,4,t.id);
    for(const tag of [t.ability,t.feature]){
      const lesson=Learning.lessons.find(l=>l.id===Explore.lessonForTag(tag,t));
      assert(lesson?.prompt&&skills.has(lesson.skill),t.id);
      assert(Explore.tagLessons(tag).has(lesson.id),tag);
    }
  }
});
test('搜索标签与直接点击标签得到相同的工具集合',()=>{
  const ids=list=>Array.from(list,t=>t.id).sort();
  for(const [,labels] of Explore.groupTags(live)){
    for(const tag of labels){
      const expected=live.filter(t=>Explore.tags(t).includes(tag));
      assert.deepEqual(ids(query(tag)),ids(expected),tag);
      assert.deepEqual(ids(query('',[tag])),ids(expected),tag);
    }
  }
  assert.equal(query('生成字幕')[0].id,'jianying');
  assert.equal(query('模拟面试')[0].id,'qianwen');
  assert.equal(query('找到原文和日期，方便核实引用')[0].id,'metaso');
});
test('筛选条件取交集并区分免费额度、试用、安装和未确认价格',()=>{
  const make=(market,kind,check)=>{
    const t=live.find(t=>t.id==='jimeng');
    return {...t,d:{...t.d,market,kind,check}};
  };
  const items=[make('国内','免费额度','matched'),make('海外','免费额度','matched'),
    make('国内','免费额度','network'),make('国内','免费试用','matched'),make('国内','免费安装','matched')];
  const result=query('视频生成',['国内版','新手友好','免费额度'],items);
  assert.equal(result.length,1);
  assert.equal(result[0],items[0]);
  assert.equal(query('免费试用',[],items)[0],items[3]);
  assert.equal(query('仅下载免费',[],items)[0],items[4]);
  assert.equal(query('费用待核对',[],items)[0],items[2]);
  assert.equal(query('视频生成',['文案写作'],items).length,0);
});
