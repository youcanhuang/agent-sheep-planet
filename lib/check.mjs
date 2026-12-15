import {visible} from './parse.mjs';
import {sources} from './rules.mjs';
export function parseQuota(source,text) {
  const amounts=new Set();
  for(const pattern of source.patterns) {
    const matches=[...text.matchAll(new RegExp(pattern,'gi'))];
    if(!matches.length) throw Error('format');
    for(const [,raw] of matches) {
      if(raw===undefined) continue;
      if(!/^(?:[1-9]\d{0,6}|[1-9]\d{0,2}(?:,\d{3}){1,2})k?$/i.test(raw)) throw Error('format');
      const n=parseInt(raw.replaceAll(',',''),10)*(/k$/i.test(raw)?1000:1);
      if(n>1000000) throw Error('format');
      amounts.add(n);
    }
  }
  if(amounts.size>1) throw Error('conflict');
  return [...amounts][0]??null;
}
async function download(s){
  const response=await fetch(s.url,{signal:AbortSignal.timeout(14000),headers:{
    'Accept-Language':s.market==='国内'?'zh-CN,zh;q=0.9':'en-US,en;q=0.9',
    'User-Agent':'SheepPlanet/1.0 (public pricing monitor)'}});
  const target=new URL(response.url);
  if(!response.ok||target.protocol!=='https:'||target.hostname!==new URL(s.url).hostname) throw Error('network');
  const buffers=[];let bytes=0;
  for await(const chunk of response.body){
    bytes+=chunk.length;
    if(bytes>4500000)throw Error('format');
    buffers.push(chunk);
  }
  return visible(Buffer.concat(buffers).toString('utf8'));
}
export async function check(previous,load=download,at=Date.now()){
  const rows=await Promise.all(sources.map(async source=>{
    const id=source.id;
    try{
      const amount=parseQuota(source,await load(source));
      return {id,amount,state:'matched',confirmed:at};
    }catch(e){
      const last=previous?.rows?.find(x=>x.id===id);
      const state=['format','conflict'].includes(e.message)?e.message:'network';
      return {id,amount:last?.amount??null,state,confirmed:last?.confirmed??null};
    }
  }));
  return {version:1,at,rows};
}
