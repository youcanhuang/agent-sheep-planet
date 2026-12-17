import {parse} from 'node-html-parser';
import {createHash} from 'node:crypto';
import {readFile,writeFile,rename} from 'node:fs/promises';
import approved from './education.json' with {type:'json'};

const endpoints={
  education:'https://education.github.com/pack',
  models:'https://openrouter.ai/api/v1/models',
  news:'https://openai.com/news/rss.xml'
};
const digest=s=>createHash('sha256').update(s).digest('hex');
const day=t=>new Date(t+28800000).toISOString().slice(0,10);
const safeName=s=>typeof s==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9 .:+()-]{0,79}$/.test(s);
const slug=/^[a-z0-9][a-z0-9-]{0,59}$/;
const sourcePage=id=>endpoints.education+'#'+id;

// 已审译文只在原文完全一致时使用。对新产品仅接受含义明确的完整句式。
export function education(html){
  const cards=parse(html).querySelectorAll('.pack-offer-card');
  if(!cards.length)throw Error('invalid education catalog');
  const rows=[],review=[];
  for(const card of cards){
    const title=card.querySelector('h3'),key=title?.id,name=title?.text.trim();
    if(!key||!slug.test(key)||!safeName(name))continue;
    const text=card.querySelectorAll('h5 + p').map(p=>p.text.trim().replace(/\s+/g,' ')).join('|');
    const hash=digest(name+'\n'+text);
    const rule=approved[key];
    let info;
    if(rule?.hash===hash)info={category:rule.category,intro:rule.intro,benefit:rule.benefit};
    if(!rule){
      const months=text.match(/^Free ([1-9]|1[0-2])[- ]months? (?:subscription|trial)(?: for students)?\.$/i);
      const plan=text.match(/^Free (Pro|Essential|basic|Premium) (plan|subscription) while you(?:'re| are) a student\.$/i);
      if(months)info={category:'软件限免',intro:'学生订阅与试用',benefit:'学生可免费体验 '+months[1]+' 个月'};
      if(plan)info={category:'免费资源',intro:'学生专享订阅',benefit:'在读期间免费使用 '+plan[1]+' 套餐'};
    }
    if(!info){
      review.push({key,hash,url:sourcePage(key),reason:rule?'已核对条款有变动':'待确认资格与期限'});
      continue;
    }
    rows.push({id:'edu-'+key,key,name,...info});
  }
  return {rows,review};
}
export function models(raw,now){
  const data=JSON.parse(raw).data;
  if(!Array.isArray(data)||!data.length)throw Error('invalid model catalog');
  const rows=[],review=[];
  for(const m of data){
    const key=m?.id;
    if(typeof key!=='string'||!/^[-a-z0-9.]+\/[-a-z0-9.]+:free$/i.test(key)||key.length>120||key.includes('..'))continue;
    const name=typeof m.name==='string'&&m.name.replace(/\s*\(free\)$/i,'').trim();
    const price=m.pricing;
    // 不收录浮动别名、付费附加项、缺价、非文本输出或无法确认失效时间的模型。
    if(!safeName(name)||price?.prompt!=='0'||price?.completion!=='0'||
      !Object.values(price).every(v=>typeof v==='string'&&/^0(?:\.0+)?$/.test(v))||
      JSON.stringify(m.architecture?.output_modalities)!=='["text"]'||m.expiration_date!=null){
      review.push({key,reason:'需确认价格、模型类型或下架日期',url:'https://openrouter.ai/'+key});
      continue;
    }
    if(m.created*1000>now)continue;
    rows.push({id:'model-'+digest(key).slice(0,20),name,key,category:'免费资源',intro:'OpenRouter · 文本模型',benefit:'免费调用，文本输入与输出均为零单价'});
  }
  return {rows,review};
}
export function news(xml,now){
  const items=xml.match(/<item>[\s\S]*?<\/item>/gi);
  if(!items)throw Error('invalid announcement feed');
  const review=[];
  for(const item of items){
    const url=item.match(/<link>(https:\/\/openai\.com\/index\/[a-z0-9-]+)\/?<\/link>/i)?.[1];
    const published=Date.parse(item.match(/<pubDate>(.*?)<\/pubDate>/)?.[1]);
    if(!url||!(published<=now&&now-published<180*86400000))continue;
    if(/\b(?:free|credits|grants?|scholarships?|discounts?|giveaway|funding|fellowship)\b/i.test(item)){
      review.push({url,reason:'公告线索，需确认适用人群、金额与截止日',published:day(published)});
    }
  }
  return {rows:[],review};
}
async function download(url){
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(18000),
    headers:{'User-Agent':'SheepPlanet/2.0 (public offer monitor)','Accept-Language':'en-US'}});
  if(!response.ok)throw Error('unavailable');
  const chunks=[];let size=0;
  for await(const chunk of response.body){
    size+=chunk.length;if(size>6000000)throw Error('too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}
export async function discover(previous={},load=download,now=Date.now()){
  const rows=[],review=[],status={},seen=new Set();
  const parsers={education,models,news};
  const results=await Promise.allSettled(Object.entries(endpoints).map(async ([source,url])=>{
    const parsed=parsers[source](await load(url,source),now);
    if(source!=='news'&&!parsed.rows.length&&!parsed.review.length)throw Error('empty');
    return parsed;
  }));
  for(const [i,source] of Object.keys(endpoints).entries()){
    const old=(previous.rows||[]).filter(r=>r.source===source);
    const result=results[i];
    if(result.status==='rejected'){
      status[source]='offline';
      rows.push(...old.map(r=>({...r,pending:true})));
      review.push(...(previous.review||[]).filter(r=>r.source===source));
      continue;
    }
    status[source]='ok';
    for(const candidate of result.value.review)review.push({...candidate,source});
    const index=new Map(old.map(r=>[r.id,r]));
    const groups=Map.groupBy(result.value.rows,r=>r.id);
    for(const [id,group] of groups){
      const row=group[0],identity=source+':'+row.name.toLowerCase().replace(/[^a-z0-9]/g,'');
      if(group.some(r=>JSON.stringify(r)!==JSON.stringify(row))||seen.has(identity)||
          result.value.review.some(c=>c.key===row.key)){
        review.push({source,key:row.key,reason:'重复或条款冲突'});continue;
      }
      seen.add(identity);
      rows.push({...row,source,added:index.get(id)?.added??now,confirmed:now});
      index.delete(id);
    }
    // 撤下消失或条款变更的项目，保留收藏历史与首次收录时间。
    for(const row of index.values())rows.push({...row,withdrawn:true});
  }
  return {at:now,status,rows,review:[...new Map(review.map(r=>[r.url||r.key,r])).values()]};
}
const file=new URL('../docs/catalog.json',import.meta.url);
const queue=new URL('../docs/review.json',import.meta.url);
const published='https://youcanhuang.github.io/agent-sheep-planet/';

// Pages 发布整个 docs 目录，保留上次发布的数据，以免把重复发现算作新增。
export async function publishedHistory(seed,request=fetch){
  const get=async name=>{
    const res=await request(published+name+'?at='+Date.now(),{
      redirect:'error',signal:AbortSignal.timeout(15000),cache:'no-store'
    });
    if(name==='catalog.json'&&res.status===404)return null;
    if(!res.ok)throw Error('Cannot read published '+name);
    return res.json();
  };
  const current=await get('catalog.json');
  if(current===null)return seed;
  if(!Number.isSafeInteger(current?.at)||!Array.isArray(current.rows)||!current.rows.length||
     current.rows.length>3000||current.at>Date.now()+600000)throw Error('Invalid published catalog');
  if(current.at<=seed.at)return seed;
  const review=await get('review.json');
  if(!Array.isArray(review))throw Error('Invalid review queue');
  return {...current,review};
}
export async function updateCatalog(load){
  const read=async(path,fallback)=>JSON.parse(await readFile(path,'utf8').catch(e=>{
    if(e.code==='ENOENT')return fallback;throw e;
  }));
  const seed={...await read(file,'{}'),review:await read(queue,'[]')};
  const previous=process.env.GITHUB_ACTIONS==='true'?await publishedHistory(seed):seed;
  const {review,...catalog}=await discover(previous,load);
  const {checkMainland}=await import('./mainland.mjs');
  catalog.mainland=await checkMainland(previous.mainland);
  if(!catalog.rows.length)throw Error('No catalog available');
  for(const [target,value] of [[file,catalog],[queue,review]]){
    const tmp=new URL(target.href+'.tmp');
    await writeFile(tmp,JSON.stringify(value,null,2)+'\n');
    await rename(tmp,target);
  }
  console.log('discovery',catalog.status,'active',catalog.rows.filter(d=>!d.withdrawn).length,'review',review.length);
}
