import {readFile,writeFile,rename} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const root=new URL('../docs/',import.meta.url);
const path=new URL('entrances.json',root);
const day=t=>new Date(t+28800000).toISOString().slice(0,10);
const states=['reachable','restricted','region','missing','unknown'];

// 只检查代码中收录的固定入口，不接受外部目录、用户输入或重定向提供的抓取目标。
export async function entries(){
  const code=await Promise.all(['deals','mainland','explore'].map(name=>readFile(new URL(name+'.js',root),'utf8')));
  const rows=runInNewContext(code.join('\n')+'\n;[...deals,...Mainland.products].filter(d=>Explore.tools.some(t=>t.id===d.id)).map(({id,url})=>({id,url}))');
  return Array.from(rows);
}

export async function allEntries(){
  const code=await readFile(new URL('additions.js',root),'utf8');
  const apps=runInNewContext(code+'\n;Additions.tools.map(t=>({id:t.id,url:t.d.url}))');
  return [...await entries(),...apps];
}

export function classify(status,html='',location=''){
  if(/app-unavailable-in-region|unavailable in (your )?(country|region)|所在地区暂不支持/i.test(location+' '+html))return 'region';
  if([401,403,429].includes(status)||/<title[^>]*>\s*(?:just a moment|请稍候|access denied|安全验证|verify you are human)/i.test(html))return 'restricted';
  if([404,410].includes(status))return 'missing';
  if(status>=300&&status<400)return 'unknown';
  return status===200&&/<(?:html|head|title|body)\b/i.test(html)?'reachable':'unknown';
}

async function visit(url){
  const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(9000),
    headers:{Accept:'text/html','User-Agent':'SheepPlanet/4.6 (public link check)'}});
  const reader=r.body?.getReader();
  let text='';
  try{
    if(r.status===200&&reader){
      const decoder=new TextDecoder();
      while(text.length<32768){
        const {done,value}=await reader.read();
        if(done)break;
        text+=decoder.decode(value,{stream:true});
      }
    }
  }finally{await reader?.cancel()}
  return classify(r.status,text,r.headers.get('location')||'');
}
export async function inspect(rows,check=visit,now=Date.now()){
  const byHost=new Map();
  for(const {id,url} of rows){
    const u=new URL(url);
    if(u.protocol!=='https:'||u.username||u.password||u.port)throw Error('Unexpected tool URL');
    if(!byHost.has(u.host))byHost.set(u.host,[]);
    byHost.get(u.host).push({id,url});
  }
  const queue=[...byHost.values()],result=[];
  async function worker(){
    while(queue.length){
      for(const {id,url} of queue.shift()){
        let state='unknown';
        try{const value=await check(url);if(states.includes(value))state=value}catch{}
        result.push({id,url,state});
      }
    }
  }
  await Promise.all(Array.from({length:6},worker));
  return {at:now,rows:result.sort((a,b)=>a.id.localeCompare(b.id))};
}
export async function updateEntrances(){
  const rows=await allEntries(), now=Date.now();
  let last;
  if(process.env.GITHUB_ACTIONS==='true'){
    try{
      const r=await fetch('https://youcanhuang.github.io/agent-sheep-planet/entrances.json',{signal:AbortSignal.timeout(7000)});
      if(r.ok)last=await r.json();
    }catch{}
  }
  const fresh=Number.isSafeInteger(last?.at)&&last.at<=now&&day(last.at)===day(now)&&
    Array.isArray(last.rows)&&last.rows.length===rows.length&&rows.every(t=>last.rows.some(r=>r.id===t.id&&r.url===t.url&&states.includes(r.state)));
  const report=fresh?{at:last.at,rows:rows.map(({id,url})=>({id,url,state:last.rows.find(r=>r.id===id).state}))}:await inspect(rows);
  await writeFile(new URL(path.href+'.tmp'),JSON.stringify(report)+'\n');
  await rename(new URL(path.href+'.tmp'),path);
}
