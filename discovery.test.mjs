import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {discover,education,models,news} from './lib/discover.mjs';

const at=Date.UTC(2026,11,15,2);
const card=(id,title,body)=>'<div class="pack-offer-card"><h3 id="'+id+'">'+title+'</h3><h5>Offer</h5><p>'+body+'</p></div>';
const edu=card('studio','Studio','Free 3-month subscription for students.');
const model={id:'org/test:free',name:'Test (free)',architecture:{output_modalities:['text']},pricing:{prompt:'0',completion:'0'}};
const rss='<item><title>New credits</title><link>https://openai.com/index/new-grant/</link><pubDate>Mon, 14 Dec 2026 00:00:00 GMT</pubDate></item>';
const load=async(_,s)=>({models:JSON.stringify({data:[model,model]}),education:edu,news:rss})[s];
test('官方学生福利逐字核验，拒绝附加扣费或相同产品条款变化',()=>{
  const jet=card('jetbrains','JetBrains','A free subscription for students, to be renewed annually.');
  assert.equal(education(jet).rows[0].category,'编程开发');
  assert.equal(education(jet.replace('annually','monthly')).review.length,1);
  assert.equal(education(edu).rows[0].category,'软件限免');
  assert.equal(education(edu.replace('students.','students. Fee applies.')).rows.length,0);
});
test('免费模型必须同时符合价格、类型和标识限制',()=>{
  for(const change of [{pricing:{}},{pricing:{prompt:'0',completion:'1'}},{pricing:{...model.pricing,request:'0.01'}},
    {expiration_date:'2026-11-12'},{id:'org/test'},{name:'<script>'},{id:'../test:free'},{architecture:{output_modalities:['image']}}]){
    assert.equal(models(JSON.stringify({data:[{...model,...change}]}),at).rows.length,0);
  }
});
test('公告只进审核清单，拒绝站外链接和过时公告',()=>{
  assert.equal(news(rss,at).review.length,1);
  assert.equal(news(rss,at).rows.length,0);
  assert.equal(news(rss.replace('openai.com','example.com'),at).review.length,0);
  assert.equal(news(rss,at+181*86400000).review.length,0);
});
test('连续运行去重，跨天复核保留首次收录时间，异常保留，撤回下架',async()=>{
  const first=await discover({},load,at);
  assert.equal(first.rows.length,2);
  const second=await discover(first,load,at+86400000);
  assert(second.rows.every(d=>d.added===at&&d.confirmed===second.at));
  const offline=await discover(second,async()=>{throw Error()},second.at+1000);
  assert(offline.rows.every(d=>d.pending&&d.confirmed===second.at));
  assert.deepEqual(offline.review,first.review);
  const paid={...model,pricing:{prompt:'2',completion:'1'}};
  const changed=await discover(offline,(_,s)=>s==='models'?JSON.stringify({data:[paid]}):load(_,s),offline.at+1);
  assert(changed.rows.find(d=>d.source==='models').withdrawn);
  const recovered=await discover(changed,load,changed.at+1);
  assert(recovered.rows.every(d=>!d.withdrawn&&d.added===at));
});
const read=file=>readFileSync(new URL('./docs/'+file,import.meta.url),'utf8');
const ctx=runInNewContext([read('deals.js'),read('sync.js'),read('catalog.js'),
  '({validCatalog,expand,terms,grade})'].join('\n'));
const data=JSON.parse(read('catalog.json'));
test('上线目录通过浏览器校验，拦截重复 ID、外链注入、脚本和错误时间',()=>{
  assert(ctx.validCatalog(data));
  for(const row of data.rows){
    const item=ctx.expand(row);
    assert(['openrouter.ai','education.github.com'].includes(new URL(item.url).hostname));
    assert.equal(ctx.terms(item).length,3);
    assert(['A','B','S'].includes(ctx.grade(item)));
  }
  for(const change of [{key:'https://example.org'},{name:'<img>'},{intro:'" onclick='},{confirmed:-1},{added:data.at+1}]){
    assert(!ctx.validCatalog({...data,rows:[{...data.rows[0],...change}]}));
  }
  assert(!ctx.validCatalog({...data,rows:[...data.rows,data.rows[0]]}));
});
test('相同型号带冲突报价时不自动收录',async()=>{
 const conflict=await discover({},(_,s)=>s==='models'?JSON.stringify({data:[model,{...model,pricing:{}}]}):load(_,s),at);
 assert(!conflict.rows.some(d=>d.source==='models'));
});
test('定时任务从上次发布继承收录日期，初次上线使用种子，网络故障停止覆盖',async()=>{
  const {publishedHistory}=await import('./lib/discover.mjs');
  const seed={...data,at:data.at-2000,review:[]};
  const get=async url=>Response.json(url.includes('review.json')?[{reason:'待审核'}]:data);
  const old=await publishedHistory(seed,get);
  assert.equal(old.at,data.at);
  assert.equal(old.review.length,1);
  assert.equal(await publishedHistory(seed,async()=>new Response(null,{status:404})),seed);
  await assert.rejects(publishedHistory(seed,async()=>new Response(null,{status:503})));
  await assert.rejects(publishedHistory(seed,async()=>Response.json({rows:[]})));
});
