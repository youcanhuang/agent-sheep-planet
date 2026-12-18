import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {feedbackServer} from './functions/feedback/server.mjs';

const feedback={area:'技能库',category:'功能建议',message:'仅管理员可见的测试内容',item:''};
async function preview(t,file=':memory:'){
  const secret=randomBytes(24).toString('hex');
  const server=feedbackServer({file,secret});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const stop=()=>new Promise(resolve=>server.close(resolve));
  t.after(()=>server.listening?stop():undefined);
  const origin='http://127.0.0.1:'+server.address().port;
  const post=(path,body,headers)=>fetch(origin+path,{method:'POST',headers:{origin,'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
  return {
    stop,send:body=>post('/api/feedback',body),
    review:body=>post('/api/moderate',body,{Authorization:'Bearer '+secret}),
    wall:()=>fetch(origin+'/api/feedback').then(r=>r.json()),
    get:path=>fetch(origin+path),post
  };
}
test('反馈默认私密，只有管理员可审核，墙上仅出现公开摘要，允许撤下',async t=>{
  const {send,review,wall,post,get}=await preview(t);
  assert.equal((await send(feedback)).status,201);
  assert.deepEqual((await wall()).rows,[]);
  const list={action:'list',status:'pending'};
  assert.equal((await post('/api/moderate',list)).status,401);
  assert.equal((await get('/api/moderate')).status,405);
  assert.equal((await get('/.local/feedback/preview.sqlite')).status,404);
  const {rows:[row]}=await (await review(list)).json();
  assert.equal(row.message,feedback.message);
  const item={id:row.id,status:'pending',action:'publish',summary:'增加技能示例'};
  for(const summary of [' ','不要公开 a@example.org','https://example.org','字'.repeat(241)])
    assert.equal((await review({...item,summary})).status,400);
  assert.equal((await post('/api/moderate',item)).status,401);
  assert.equal((await review(item)).status,200);
  assert.equal((await review(item)).status,409);
  const {rows}=await wall();
  assert.equal(rows[0].summary,item.summary);
  assert.deepEqual(Object.keys(rows[0]).sort(),['category','published','summary']);
  assert.equal((await review({...item,status:'published',action:'hide'})).status,200);
  assert.equal((await wall()).rows.length,0);
  assert.equal((await (await review({...list,status:'hidden'})).json()).rows.length,1);
});
test('禁止伪造状态、超长内容、跨站请求和批量提交，支持单项福利反馈',async t=>{
  const {post,send,wall}=await preview(t);
  assert.equal((await post('/api/feedback',feedback,{origin:'https://example.org'})).status,403);
  for(const changes of [{status:'published'},{message:'   '},{category:'未定义'},{message:'字'.repeat(501)},{message:'a'.repeat(4100)},{item:'foo'}])
    assert.equal((await send({...feedback,...changes})).status,400);
  assert.equal((await send({area:'福利详情',category:'入口打不开',message:'',item:'test-1'})).status,201);
  for(let i=0;i<3;i++)assert.equal((await send(feedback)).status,201);
  assert.equal((await send(feedback)).status,429);
  assert.deepEqual((await wall()).rows,[]);
});
test('本地数据库重启后保留审核队列，不会自动公开原文',async t=>{
  const folder=mkdtempSync(join(tmpdir(),'sheep-review-'));
  t.after(()=>rmSync(folder,{recursive:true,force:true}));
  const file=pathToFileURL(join(folder,'preview.sqlite'));
  const first=await preview(t,file);
  assert.equal((await first.send(feedback)).status,201);
  await first.stop();
  const second=await preview(t,file);
  const queue=await (await second.review({action:'list',status:'pending'})).json();
  assert.equal(queue.rows[0].message,feedback.message);
  assert.deepEqual((await second.wall()).rows,[]);
});
