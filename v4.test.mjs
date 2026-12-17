import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('./docs/'+name,import.meta.url),'utf8');
const {Explore,Learning}=runInNewContext(
  ['deals','mainland','sync','catalog','learning','explore'].map(id=>read(id+'.js')).join('\n')+
  '\nfunction days(){return Infinity}\n;({Explore,Learning})'
);
const find=(q,list=Explore.live())=>Explore.select(list,-1,'全部工具',q,'2026-12-17');
test('完整需求、口语前缀和全角关键词均能关联到合适的工具和练习',()=>{
  for(const [term,id,lesson] of [
    ['我想做ＰＰＴ','aippt','slides'],['PPT','aippt','slides'],['帮我写周报','deepseekchat','weekly'],
    ['周报模板','deepseekchat','weekly'],['我想做小红书封面','jimeng','poster'],
    ['简历优化','qianwen','resume'],['请帮我剪视频','jianying','video'],['小红书','deepseekchat','social'],
    ['论文阅读','qwen','study'],['我想用剪映剪视频','jianying','video']
  ]){
    assert.equal(find(term)[0]?.id,id,term);
    assert.equal(Explore.intent(term).lesson,lesson,term);
    assert(Learning.lessons.some(l=>l.id===lesson&&l.prompt));
  }
});
test('明确产品优先，查询不会跨版本推荐，未知需求保持空结果',()=>{
  assert.deepEqual([...find('DeepSeek')].map(t=>t.id),['deepseekchat']);
  assert.deepEqual([...find('用剪映剪视频')].map(t=>t.id),['jianying']);
  for(const [q,market] of [['国内版 PPT','国内'],['海外 PPT','海外']]){
    const result=find(q);
    assert(result.length&&result.every(t=>t.d.market===market));
  }
  assert.equal(find('不存在的产品zxq666').length,0);
});
test('免费搜索不能把免费安装、过期额度或试用当成已核对的免费额度',()=>{
  const product=Explore.live().find(t=>t.id==='aippt');
  const items=[['免费安装','matched'],['免费额度','stale'],['免费试用','matched'],['免费额度','matched']].map(([kind,check])=>({...product,d:{...product.d,kind,check}}));
  const result=find('免费PPT',items);
  assert.equal(result.length,1);
  assert.equal(result[0],items[3]);
});
