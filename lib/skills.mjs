import {readFile,writeFile,rename} from 'node:fs/promises';
import guide from '../docs/skill-guide.json' with {type:'json'};

const path=new URL('../docs/skill-stats.json',import.meta.url);
const published='https://youcanhuang.github.io/agent-sheep-planet/skill-stats.json';
const day=t=>new Date(t+28800000).toISOString().slice(0,10);
const tracked=Map.groupBy(guide,item=>item.repo);
const validRepo=s=>typeof s==='string'&&/^[\w-]+\/[\w.-]+$/.test(s)&&!s.includes('..');
const count=n=>Number.isSafeInteger(n)&&n>=0;
const skillPath=/^(?:\.github\/)?skills\/(?:\.curated\/)?[a-z0-9_-]+\/SKILL\.md$/i;

async function get(url){
  const response=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:'error',
    headers:{'User-Agent':'SheepPlanet-SkillDirectory','Accept':'application/json'}});
  if(!response.ok)throw Error(String(response.status));
  return response.json();
}
const api=endpoint=>get('https://api.github.com/'+endpoint);

export function screenDirectory(tree,dir){
  const files=tree.filter(f=>f.path.startsWith(dir+'/')&&f.type!=='tree');
  const risks=[];
  if(files.some(f=>f.mode==='120000'||f.mode==='160000'))risks.push('含链接或子模块');
  if(files.some(f=>f.mode==='100755'||/\.(sh|cmd|ps1|bat|py|mjs|js|ts|exe|rb|cjs)$/i.test(f.path)))risks.push('含脚本或可执行文件');
  if(files.some(f=>/\/(?:package\.json|requirements\.txt|pyproject\.toml|Dockerfile)$/i.test(f.path)))risks.push('含依赖配置');
  return risks;
}
export function snapshot(old,meta,tree,now,items){
  if(!count(meta.stargazers_count)||!Number.isFinite(Date.parse(meta.pushed_at))||
    meta.full_name!==items[0].repo||meta.archived||meta.disabled||meta.fork||
    !Array.isArray(tree.tree)||tree.truncated||!tree.tree.length)throw Error('invalid repository');
  const stars=meta.stargazers_count;
  const history=Object.fromEntries(Object.entries(old.history).filter(([date,n])=>
    date>=day(now-30*86400000)&&date<day(now)&&count(n)));
  history[day(now)]=stars;
  const folders=new Map(tree.tree.filter(f=>f.type==='tree').map(f=>[f.path,f.sha]));
  const changed=items.filter(d=>folders.get(d.dir)!==d.folder).map(d=>d.slug);
  return {stars,pushed:meta.pushed_at,checked:now,history,changed};
}

export async function refreshSkills(previous,load=api,now=Date.now()){
  const repos={},queue=new Map(),failed=new Set();
  const add=row=>queue.set(row.repo+'/'+row.dir,row);
  // 只记录未知仓库与目录的地址，不下载或执行候选代码。
  for(const [repo,items] of tracked){
    const old=previous.repos[repo];
    try{
      const meta=await load('repos/'+repo);
      const tree=await load('repos/'+repo+'/git/trees/'+encodeURIComponent(meta.default_branch)+'?recursive=1');
      repos[repo]=snapshot(old,meta,tree,now,items);
      const known=new Map(items.map(d=>[d.dir,d]));
      for(const item of tree.tree){
        if(item.type!=='blob'||!skillPath.test(item.path))continue;
        const dir=item.path.slice(0,-9);
        if(!known.has(dir))add({repo,dir,reason:'未收录目录',risks:screenDirectory(tree.tree,dir)});
      }
      for(const d of items)if(repos[repo].changed.includes(d.slug))add({repo,dir:d.dir,reason:'目录有变动，待复核',risks:screenDirectory(tree.tree,d.dir)});
    }catch{
      failed.add(repo);repos[repo]={...old,stale:true};
      for(const c of previous.candidates)if(c.repo===repo)add(c);
    }
  }
  let searchFailed=false;
  try{
    const result=await load('search/repositories?q=topic%3Aagent-skills+stars%3A%3E%3D100+archived%3Afalse+fork%3Afalse&sort=stars&order=desc&per_page=40');
    if(!Array.isArray(result.items))throw Error('format');
    for(const r of result.items){
      if(!validRepo(r.full_name)||r.archived||r.fork||r.disabled||!count(r.stargazers_count)||r.stargazers_count<100||tracked.has(r.full_name))continue;
      add({repo:r.full_name,dir:'',reason:'新仓库线索',stars:r.stargazers_count});
    }
  }catch{
    searchFailed=true;
    for(const c of previous.candidates)if(!c.dir)add(c);
  }
  return {at:now,repos,candidates:[...queue.values()],searchFailed,failed:failed.size};
}

export async function updateSkills(){
  const seed=JSON.parse(await readFile(path,'utf8'));
  let previous=seed;
  if(process.env.GITHUB_ACTIONS==='true'){
    try{
      const live=await get(published+'?v='+Date.now());
      if(live.at>=seed.at&&live.at<=Date.now()+600000&&Array.isArray(live.candidates)&&
        [...tracked.keys()].every(repo=>count(live.repos?.[repo]?.stars)&&live.repos[repo].history))previous=live;
    }catch(error){
      if(error.message!=='404')throw Error('Cannot read previous skill history');
    }
  }
  // 沿用每小时的工作流，每个北京时间自然日只取一次快照。
  const data=day(previous.at)===day(Date.now())?previous:await refreshSkills(previous);
  const tmp=new URL(path.href+'.tmp');
  await writeFile(tmp,JSON.stringify(data,null,2)+'\n');
  await rename(tmp,path);
  console.log('skill repositories',tracked.size,'unavailable',data.failed||0,'candidates',data.candidates.length);
}
