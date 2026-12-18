import {createServer} from 'node:http';
import {timingSafeEqual,createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';

const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
const digest=value=>createHash('sha256').update(value).digest();
const general=['功能建议','使用问题','推荐福利','技能反馈','其他'];
const issues=['入口打不开','活动已结束','额度或资格有变化','信息重复或错误'];
function valid({area,category,message,item}){
  if(typeof message!=='string'||message.length>500||typeof item!=='string')return false;
  if(area==='福利详情')return issues.includes(category)&&/^[a-z0-9_-]{1,128}$/i.test(item);
  return ['福利广场','技能库'].includes(area)&&general.includes(category)&&item===''&&!!message.trim();
}
async function readBody(req){
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return null;
  const chunks=[];
  let size=0;
  for await(const chunk of req){
    size+=chunk.length;
    if(size>4096)return null;
    chunks.push(chunk);
  }
  try{return JSON.parse(Buffer.concat(chunks).toString())}catch{return null}
}

// 本地单机预览。仅监听回环地址，不信任转发头，不把数据库放进 docs。
export function feedbackServer({file,secret}){
  if(typeof secret!=='string'||secret.trim().length<16)throw Error('管理员口令至少需要 16 个字符');
  const expected=digest(encodeURIComponent(secret));
  const db=new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY, area TEXT, category TEXT, item TEXT, message TEXT, created INTEGER,
    status TEXT NOT NULL DEFAULT 'pending', summary TEXT, published INTEGER
  );
  CREATE INDEX IF NOT EXISTS queue ON feedback(status,id);
  CREATE INDEX IF NOT EXISTS wall ON feedback(status,published);`);
  const insert=db.prepare('INSERT INTO feedback(area,category,item,message,created) VALUES(?,?,?,?,?)');
  const queue=db.prepare('SELECT id,area,category,item,message,created,summary FROM feedback WHERE status=? AND id<? ORDER BY id DESC LIMIT 21');
  const wall=db.prepare("SELECT category,summary,published FROM feedback WHERE status='published' AND published<? ORDER BY published DESC LIMIT 21");
  const change=db.prepare('UPDATE feedback SET status=?, summary=?, published=? WHERE id=? AND status=?');
  const lastPublication=db.prepare('SELECT max(published) AS last FROM feedback');
  let reset=0,attempts=0,submissions=0;
  const server=createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Frame-Options','DENY');
    const reply=(status,data={ok:false})=>{
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(data));
    };
    try{
      const host='127.0.0.1:'+server.address().port;
      if(req.headers.host!==host||!req.url.startsWith('/')||req.url.startsWith('//'))return reply(403);
      const {pathname:path,searchParams}=new URL(req.url,'http://'+host);
      const isPost=req.method==='POST';
      if(isPost&&req.headers.origin!=='http://'+host)return reply(403);
      const now=Date.now();
      if(now>=reset){reset=now+60000;attempts=submissions=0}
      if(path==='/api/feedback'){
        if(req.method==='GET'){
          const before=Number(searchParams.get('before')??Number.MAX_SAFE_INTEGER);
          if(!Number.isSafeInteger(before)||before<=0)return reply(400);
          const rows=wall.all(before);
          return reply(200,{rows:rows.slice(0,20),more:rows.length>20});
        }
        if(!isPost)return reply(405);
        if(++submissions>10)return reply(429);
        const body=await readBody(req);
        if(!body||!valid(body)||Object.keys(body).length!==4)return reply(400);
        insert.run(body.area,body.category,body.item,body.message.trim(),now);
        return reply(201,{ok:true});
      }
      if(path==='/api/moderate'){
        if(!isPost)return reply(405);
        if(attempts>=8)return reply(429);
        const auth=req.headers.authorization||'';
        if(!auth.startsWith('Bearer ')||!timingSafeEqual(digest(auth.slice(7)),expected)){
          attempts++;
          return reply(401);
        }
        const body=await readBody(req);
        if(!body)return reply(400);
        const {status,action,id,before=Number.MAX_SAFE_INTEGER}=body;
        if(action==='list'){
          if(!['pending','published','hidden'].includes(status)||!Number.isSafeInteger(before))return reply(400);
          const rows=queue.all(status,before);
          return reply(200,{rows:rows.slice(0,20),more:rows.length>20});
        }
        const publish=action==='publish';
        if(!Number.isSafeInteger(id)||!['pending','published','hidden'].includes(status)||
          !(publish&&status!=='published'||action==='hide'&&status!=='hidden'))return reply(400);
        const summary=publish&&typeof body.summary==='string'?body.summary.trim():'';
        if(publish&&(!summary||summary.length>240||/(?:1[3-9]\d{9}|@|https?:\/\/)/i.test(summary)))return reply(400);
        const when=publish?Math.max(now,(lastPublication.get().last||0)+1):null;
        if(!change.run(publish?'published':'hidden',summary,when,id,status).changes)return reply(409);
        return reply(200,{ok:true});
      }
      if(req.method!=='GET')return reply(405);
      const admin=['/admin.html','/admin.js','/admin.css'].includes(path);
      const name=path==='/'?'index.html':path.slice(1);
      if(!/^(assets\/)?[a-zA-Z0-9_-]+\.[a-z]+$/.test(name)||!mime[extname(name)])return reply(404);
      if(admin)res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
      const content=await readFile(new URL((admin?'./':'../../docs/')+name,import.meta.url));
      res.writeHead(200,{'Content-Type':mime[extname(name)]});
      res.end(content);
    }catch(error){reply(error.code==='ENOENT'?404:500)}
  });
  server.once('close',()=>db.close());
  return server;
}
