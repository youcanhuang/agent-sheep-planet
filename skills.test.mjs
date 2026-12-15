import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import rows from './docs/skill-guide.json' with {type:'json'};
import stats from './docs/skill-stats.json' with {type:'json'};
import {refreshSkills,screenDirectory,snapshot} from './lib/skills.mjs';
const ui=runInNewContext(readFileSync('docs/skills.js','utf8')+'\n;({toSkill,selectSkills,skillDay})');
const now=stats.at;
const items=rows.map(d=>ui.toSkill(d,stats,now));

test('精选目录按仓库与路径去重，每条均有中文使用样例和固定版本',()=>{
  assert(rows.length>=50);
  assert.equal(new Set(rows.map(r=>r.repo+'/'+r.dir)).size,rows.length);
  assert.equal(new Set(items.map(r=>r.id)).size,rows.length);
  assert.equal(new Set(items.map(r=>r.category)).size,7);
  for(const d of items){
    assert(d.prompt&&d.intro&&d.license&&d.agent);
    assert.match(d.url,/^https:\/\/github\.com\/[\w-]+\/[\w-]+\/tree\/[a-f0-9]{40}\//);
    assert.equal(d.stars,stats.repos[d.repo].stars);
    if(d.command){
      assert(d.reviewed&&!d.risks.includes('含脚本或可执行文件'));
      assert.equal(d.command,'npx skills@1.11.0 add '+d.repo+'@'+d.commit+' --skill '+d.slug);
    }
  }
});
test('目录发生变化、数据过期或非法参数均不能产生可复制命令',()=>{
  const row=rows.find(d=>d.reviewed),fixture=structuredClone(stats);
  const info=fixture.repos[row.repo];info.stale=false;info.changed=[];info.checked=now;
  assert(ui.toSkill(row,fixture,now).command);
  assert(!ui.toSkill(row,fixture,now+37*3600000).command);
  info.changed.push(row.slug);assert(!ui.toSkill(row,fixture,now).command);
  for(const change of [{slug:'x && echo test'},{repo:'a/../b'},{commit:'latest'},{dir:'../etc'}])
    assert.throws(()=>ui.toSkill({...row,...change},fixture,now));
});
test('七天净增长必须有真实日期基线，飙升榜降序且潜力榜按热度过滤',()=>{
  const row=rows[0],fixture=structuredClone(stats),info=fixture.repos[row.repo];
  Object.assign(info,{history:{},stale:false,checked:now,stars:1300});
  assert.equal(ui.toSkill(row,fixture,now).growth,null);
  info.history[ui.skillDay(now-7*86400000)]=1100;
  const d=ui.toSkill(row,fixture,now);assert.equal(d.growth,200);
  const common=[d,{stars:12500,growth:500},{stars:700,growth:30},{stars:2500,growth:null},{stars:510,growth:-2}];
  assert.deepEqual(ui.selectSkills(common,'7 天飙升榜').map(d=>d.growth),[500,200,30]);
  assert.deepEqual(ui.selectSkills(common,'潜力技能').map(d=>d.growth),[200]);
});
test('快照保留最近一个月，复查同一天不会产生多条趋势数据',()=>{
  const d=rows[0],meta={full_name:d.repo,pushed_at:'2026-12-01T00:00:00Z',stargazers_count:2399};
  const tree={tree:[{path:d.dir,type:'tree',sha:d.folder}]};
  const old={history:{[ui.skillDay(now-31*86400000)]:1,[ui.skillDay(now-86400000)]:2200}};
  const next=snapshot(old,meta,tree,now,[d]);assert.deepEqual(next.changed,[]);
  tree.tree[0].sha='changed';
  const repeat=snapshot(next,meta,tree,now,[d]);
  assert.deepEqual(repeat.changed,[d.slug]);assert.equal(Object.keys(repeat.history).length,2);
  assert.throws(()=>snapshot(old,meta,{...tree,truncated:true},now,[d]));
});
test('发现新目录标记脚本及链接，只进入待审清单，失败保留旧值',async()=>{
  const files=[{path:'skills/sample/SKILL.md',type:'blob'},{path:'skills/sample/tool.py',type:'blob'},
    {path:'skills/sample/link',mode:'120000',type:'blob'}];
  assert.equal(screenDirectory(files,'skills/sample').length,2);
  const data=await refreshSkills(stats,async path=>{
    if(path.startsWith('search/'))return {items:[{full_name:'demo/project',stargazers_count:123},{full_name:'demo/project',stargazers_count:123}]};
    if(path.includes('anthropics/skills'))return path.endsWith('recursive=1')?{tree:files}:
      {full_name:'anthropics/skills',default_branch:'main',pushed_at:'2026-12-01',stargazers_count:500000};
    throw Error('offline');
  },now+86400000);
  assert.equal(data.candidates.filter(d=>d.repo==='demo/project').length,1);
  assert(data.candidates.find(d=>d.dir==='skills/sample').risks.length>0);
  assert(data.repos['openai/skills'].stale);
  assert.deepEqual(data.repos['openai/skills'].history,stats.repos['openai/skills'].history);
  assert(!data.repos['demo/project']);
});
