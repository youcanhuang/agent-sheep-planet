'use strict';
const skillSaved=new Set();
const checkedDocs=new Set(['frontend-design','internal-comms','receiving-code-review','requesting-code-review','test-driven-development','verification-before-completion','writing-plans']);
function updateSavedCounts(){
  $('#count').textContent=saved.size+skillSaved.size;
  $('#count').hidden=!(saved.size+skillSaved.size);
  $('#savedTab').hash=skillSaved.size&&!saved.size?'saved-skills':'saved';
  const links=$('.savedSwitch').querySelectorAll('a');
  links[0].textContent='工具与福利 '+saved.size;links[1].textContent='技能收藏 '+skillSaved.size;
}
const skillMode=()=>['#skills','#saved-skills'].includes(location.hash);
const skillTopics={'全部技能':'LayoutGrid','编程开发':'CodeXml','设计创作':'Palette','自媒体运营':'Flame','办公效率':'BriefcaseBusiness','自动化':'Workflow','搜索研究':'Search','技能开发':'Bot'};
const rankNames=['精选推荐','热门技能','7 天飙升榜','最新收录','潜力技能'];
const preferred=['frontend-design','baoyu-xhs-images','writing-plans','openai-docs','pptx','gws-workflow-meeting-prep','vercel-react-best-practices','copywriting','microsoft-docs'];
let skillItems=[],skillRank=rankNames[0],skillTopic='全部技能',skillReady=false,skillTime=0;
const skillDay=t=>new Date(t+28800000).toISOString().slice(0,10);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const starsLabel=n=>n.toLocaleString('en-US');
const starIcon='<svg class="icon starIcon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.5 7 .9-5.2 5 .99 7.1L12 18l-6 3.5 1-7.1-5-5 7-.9Z"/></svg>';
function toSkill(row,stats,now){
  if(!/^[a-z0-9-]+\/[a-z0-9-]+$/i.test(row.repo)||!/^([.]github\/)?skills\/([.]curated\/)?[a-z0-9_-]+$/i.test(row.dir)||
    !/^[a-z0-9-]+$/.test(row.slug)||![row.commit,row.folder].every(s=>/^[a-f0-9]{40}$/.test(s))||
    !Object.hasOwn(skillTopics,row.category)||!Array.isArray(row.risks)||!Number.isSafeInteger(row.added))throw Error('guide');
  const info=stats.repos[row.repo];
  if(!Number.isSafeInteger(info?.stars)||info.stars<0||!Number.isSafeInteger(info.checked)||info.checked>now+600000||
      !Number.isFinite(Date.parse(info.pushed))||!Array.isArray(info.changed))throw Error('stats');
  const stale=info.stale||now-info.checked>36*3600000,changed=info.changed.includes(row.slug);
  const past=info.history[skillDay(info.checked-7*86400000)];
  const growth=!stale&&Number.isSafeInteger(past)&&past>=0?info.stars-past:null;
  const stars=info.stars,tier=stars>=10000?'S':stars>=1000?'A':stars>=100?'B':'观察';
  const repoURL='https://github.com/'+row.repo;
  const licenseURL=row.licensePath&&/^[.a-zA-Z0-9_/-]+$/.test(row.licensePath)&&!row.licensePath.includes('..')?repoURL+'/blob/'+row.commit+'/'+row.licensePath:repoURL;
  const command=row.reviewed===true&&checkedDocs.has(row.slug)&&['anthropics/skills','obra/superpowers'].includes(row.repo)&&!stale&&!changed?'npx skills@1.11.0 add '+row.repo+'@'+row.commit+' --skill '+row.slug:'';
  return {...row,id:'skill-'+row.slug,skill:true,name:row.title,benefit:row.intro,steps:[row.prompt],
    stars,tier,growth,changed,stale,command,licenseURL,kind:'Skills',cycle:row.slug,date:skillDay(info.checked),
    updated:skillDay(Date.parse(info.pushed)),url:repoURL+'/tree/'+row.commit+'/'+row.dir};
}
function showHub(){
  const skills=skillMode(),favorites=location.hash==='#saved-skills'||location.hash==='#saved';
  $('#skillHub').hidden=!skills;
  Studio.show();
  $('.savedSwitch').hidden=!favorites;
  $('.packTools').hidden=!favorites;
  const links=$('.savedSwitch').querySelectorAll('a');
  updateSavedCounts();
  for(const link of links)link.classList.toggle('active',link.hash===location.hash);
  if(skills)$('#guide span').textContent='技能指南';
  $('#guide').setAttribute('aria-label',$('#guide span').textContent);
  if(skills){resetSkills();if(skillTime&&Date.now()-skillTime>3600000)loadSkills()}
}
function resetSkills(){
  skillRank=rankNames[0];skillTopic='全部技能';
  $('#sq').value='';$('#agent').selectedIndex=$('#skillRepo').selectedIndex=$('#skillTier').selectedIndex=0;
  $('#installable').checked=false;renderSkills();
}
function skillSave(d){
  const active=skillSaved.has(d.id);
  return `<button class="square skillSave" data-skill="save" aria-label="${active?'取消收藏':'收藏'}${esc(d.name)}" aria-pressed="${active}">${icon('Bookmark')}</button>`;
}
function skillCard(d){
  const growth=d.growth===null?'7 天数据积累中':'近 7 天 '+(d.growth>0?'+':'')+starsLabel(d.growth);
  const status=d.stale?'数据待更新':d.changed?'变更待复核':d.command?'可复制安装命令':'安装前需复核';
  return `<section class="skillCard" data-sid="${d.id}">
    <div class="product"><span class="skillMark" data-topic="${d.category}">${icon(skillTopics[d.category])}</span>
      <div class="identity"><h2><button data-skill="details">${esc(d.name)}</button></h2><p>${d.slug}</p></div>${skillSave(d)}</div>
    <p class="skillIntro">${esc(d.intro)}</p>
    <div class="skillTags"><span class="grade g${d.tier}">${d.tier} 级</span><span>${d.category}</span><span>${esc(d.agent)}</span></div>
    <div class="skillRepo"><a href="${d.url}" target="_blank" rel="noopener noreferrer">${d.repo}${icon('ArrowUpRight')}</a><b title="整个仓库的 Star 数">${starIcon}${starsLabel(d.stars)}</b></div>
    <div class="skillMeta"><span>仓库更新 ${d.updated}</span><span>${growth}</span></div>
    <div class="skillState"><span>${esc(d.license)}</span><span class="${d.command?'available':''}">${status}</span></div>
    <div class="bottom"><div class="links"><button data-skill="prompt">复制提示词</button><button data-skill="share">文案与海报</button></div>
      <button class="claim" data-skill="details">查看教程</button></div>
  </section>`;
}
function selectSkills(items,rank){
  const top=d=>preferred.indexOf(d.slug)===-1?100:preferred.indexOf(d.slug);
  if(rank==='最新收录')return items.sort((a,b)=>b.added-a.added||b.updated.localeCompare(a.updated));
  if(rank==='热门技能')return items.sort((a,b)=>b.stars-a.stars);
  if(rank==='7 天飙升榜'||rank==='潜力技能'){
    return items.filter(d=>d.growth>0&&(rank!=='潜力技能'||d.stars<10000&&d.growth>=Math.max(10,d.stars*.05)))
      .sort((a,b)=>b.growth-a.growth||b.stars-a.stars);
  }
  return items.sort((a,b)=>top(a)-top(b));
}
function renderSkills(){
  if(!skillReady)return;
  const words=$('#sq').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const agent=$('#agent').value,repo=$('#skillRepo').value,tier=$('#skillTier').value,only=$('#installable').checked;
  const items=skillItems.filter(d=>(location.hash!=='#saved-skills'||skillSaved.has(d.id))&&
    (skillTopic==='全部技能'||skillTopic===d.category)&&(!only||d.command)&&(!repo||repo===d.repo)&&
    (!tier||tier===d.tier)&&(agent==='全部助手'||d.agent.includes(agent))&&
    words.every(w=>[d.name,d.slug,d.repo,d.intro,d.category,d.agent,d.prompt,d.license].join(' ').toLowerCase().includes(w)));
  const matches=selectSkills(items,skillRank);
  $('#sqClear').hidden=!$('#sq').value;
  for(const button of document.querySelectorAll('[data-rank]'))button.setAttribute('aria-pressed',button.dataset.rank===skillRank);
  for(const button of document.querySelectorAll('[data-topic-filter]'))button.setAttribute('aria-pressed',button.dataset.topicFilter===skillTopic);
  const trend=skillRank==='7 天飙升榜'||skillRank==='潜力技能';
  const waiting=trend&&items.length&&!items.some(d=>d.growth!==null);
  const stale=skillItems.some(d=>d.stale);
  $('#skillNote').textContent=matches.length+' 个技能 · '+(trend?'按仓库 7 天净增 Star 排序，同一仓库共享增量':'Star 为整个仓库的收藏数')+(stale?' · 部分仓库数据待更新':'');
  const message=waiting?'正在积累每日 Star 记录。满 7 天后显示真实增量。':trend&&items.length?'当前没有符合增长条件的技能。':
    location.hash==='#saved-skills'&&!skillSaved.size?'还没有收藏技能。点击技能卡片的书签即可收藏。':'没有找到匹配的技能，请尝试其他关键词。';
  $('#skillGrid').innerHTML=matches.length?matches.map(skillCard).join(''):`<div class="skillEmpty">${icon('SearchX')}<p>${message}</p>
    ${location.hash==='#saved-skills'&&!skillSaved.size?'<a href="#skills" class="primary">逛技能库</a>':'<button class="primary" data-skill="reset">查看全部</button>'}</div>`;
}
function skillLoading(){
  $('#skillGrid').setAttribute('aria-busy','true');
  $('#skillGrid').innerHTML=Array.from({length:3},(_,i)=>`<article class="skillSkeleton" aria-hidden="true"><div class="skeletonLine wide"></div><div class="skeletonLine"></div><div class="skeletonBlock"></div><div class="skeletonLine short"></div></article>`).join('');
}
function skillHelp(){
  openDialog(`<h2 id="detailTitle">如何使用技能库</h2>
    <h3>先看技能能做什么</h3><p>Skills 是给 AI 助手用的任务说明包。打开教程，看示例并核对所需软件。适用助手是建议的使用环境，未经逐个安装验证。</p>
    <h3>如何看榜单</h3><p>Star 衡量整个仓库的收藏量。S 级从 10,000 起，A 级从 1,000 起，B 级从 100 起。每天记录一次。飙升榜比较相隔 7 天的真实数据。潜力技能来自不足一万 Star、净增至少 10 且达到当前总数 5% 的仓库。最新收录按本站入库时间排序。</p>
    <h3>先核对来源和权限</h3><p>查看 GitHub 原文和许可。高收藏量不保证安全。本站只为部分检查过的纯文档版本提供命令。复制不会自动安装。安装前请检查目标目录、依赖和权限，避免覆盖同名技能。</p>
    <div class="note">首次尝试请用空白测试项目和虚构资料。不要把账号密钥或私人文件粘贴给未知工具。外部服务可能收费。</div>`);
}
function skillDetails(d){
  const reason=d.stale?'仓库核对已过期':d.changed?'当前目录已变化，等待重新检查':'本站尚未完成该版本的安装检查';
  const dependency=d.repo==='googleworkspace/cli'?'需 Google Workspace 命令行工具、相关共享技能及账号授权。':
    d.slug.startsWith('figma')?'需连接获授权的 Figma 服务。':d.slug.startsWith('notion')?'需连接获授权的 Notion 工作区。':
    d.slug.startsWith('gh-')?'需安装 GitHub 命令行工具并登录。':'先查看原文列出的工具与依赖。';
  openDialog(`<h2 id="detailTitle">${esc(d.name)}</h2><p>${d.slug} · ${esc(d.agent)}</p>
    <p>${esc(d.intro)}</p>
    <h3>使用示例</h3><div class="skillExample">${esc(d.prompt)}</div>
    <div class="links" data-sid="${d.id}"><button data-skill="prompt">复制提示词</button><button data-skill="share">文案与海报</button>${skillSave(d)}</div>
    <h3>安装与使用</h3>
    <ol><li>打开 <a href="${d.url}" target="_blank" rel="noopener noreferrer">GitHub 技能目录 ↗</a>，阅读 SKILL.md 和附带文件。${dependency}</li>
    <li>${d.command?'在装有 Node.js 22.20 或更高版本的环境中，进入空白项目，运行下方命令。它会下载第三方安装工具并添加指定版本的技能，按提示选择助手和当前项目。':'请先核对权限，再参照仓库说明或助手的技能管理器导入此目录。不要运行来源不明的脚本。'}</li>
    <li>重新打开助手，确认技能列表中出现 ${d.slug}。指定该技能，换成自己的示例素材，粘贴上方提示词测试。</li></ol>
    ${d.command?`<code class="installCode">${esc(d.command)}</code><button class="primary" id="copyInstall">复制安装命令</button>`:`<p class="warn">${reason}，暂不提供安装命令。</p>`}
    <h3>权限与许可</h3><p>${d.risks.length?esc(d.risks.join(' · '))+'。':''}${d.reviewed?'已检查固定版本的目录和文本，未实际运行。':'已检查目录文件类型和技能说明，附带文件未逐行审核。'}请勿在示例中填入真实密钥。</p>
    <div class="source"><a href="${d.licenseURL}" target="_blank" rel="noopener noreferrer">${esc(d.license)} ↗</a> 核对于 ${d.date}</div>
    <p>${d.repo} · ${starsLabel(d.stars)} Star · 版本 ${d.commit.slice(0,8)}</p>`);
  if(d.command)$('#copyInstall').onclick=e=>copyText(d.command,e.currentTarget);
}
async function loadSkills(){
  if(!skillReady){
    $('#skillStats').innerHTML='<span class="loadingText" role="status">正在读取技能目录…</span>';
    skillLoading();
  }
  try{
    const files=await Promise.all(['skill-guide.json','skill-stats.json'].map(async file=>{
      const response=await fetch(file,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)});
      if(!response.ok)throw Error('offline');return response.json();
    }));
    const [rows,stats]=files;
    const items=rows.map(row=>toSkill(row,stats,Date.now()));
    if(!items.length||new Set(items.map(d=>d.id)).size!==items.length)throw Error('duplicate');
    skillItems=items;skillReady=true;skillTime=Date.now();
    const repos=[...new Set(items.map(d=>d.repo))];
    const selected=$('#skillRepo').value;
    $('#skillRepo').innerHTML='<option value="">全部仓库</option>'+repos.map(r=>'<option>'+r+'</option>').join('');
    if(repos.includes(selected))$('#skillRepo').value=selected;
    $('#skillStats').innerHTML=`<span><b>${items.length}</b> 个技能</span><span><b>${repos.length}</b> 个仓库</span><span>更新于 ${skillDay(stats.at)}</span>`;
    $('#skillGrid').removeAttribute('aria-busy');
    renderSkills();
  }catch{
    const localPreview=location.protocol==='file:';
    $('#skillStats').innerHTML=localPreview?'本地预览受限':'暂时无法更新技能目录';
    if(!skillReady)$('#skillGrid').innerHTML=`<div class="skillEmpty" role="alert">${icon(localPreview?'Globe2':'RefreshCw')}<h2>${localPreview?'本地预览无法读取技能目录':'技能目录暂时不可用'}</h2><p>${localPreview?'Safari 的本地文件安全策略会阻止读取同目录 JSON。请打开线上页面，或通过本地服务器访问。':'网络连接或数据校验失败，请稍后重试。'}</p>${localPreview?'<a class="primary" target="_blank" rel="noopener" href="https://youcanhuang.github.io/agent-sheep-planet/#skills">打开线上技能库</a>':''}<button id="skillRetry" class="secondaryAction">重新加载</button></div>`;
    if($('#skillRetry'))$('#skillRetry').onclick=loadSkills;
    if(skillReady){for(const d of skillItems){d.command='';d.stale=true;d.growth=null}renderSkills()}
    $('#skillGrid').removeAttribute('aria-busy');
  }finally{Assistant.refreshSkills();if($('#toolQuery').value)Studio.render()}
}
function initSkills(){
  const existing=read('skillSaved',[]);
  if(Array.isArray(existing))for(const id of existing)if(/^skill-[a-z0-9-]+$/.test(id))skillSaved.add(id);
  $('.skillRanks').innerHTML=rankNames.map(r=>`<button data-rank="${r}">${r}</button>`).join('');
  $('#skillCategories').innerHTML=Object.entries(skillTopics).map(([k,v])=>`<button data-topic-filter="${k}">${icon(v)}${k}</button>`).join('');
  $('#sq').oninput=renderSkills;
  $('#sqClear').onclick=()=>{$('#sq').value='';renderSkills();$('#sq').focus()};
  $('#skillSearch').onsubmit=e=>{e.preventDefault();renderSkills();$('#sq').blur();$('.skillRanks').scrollIntoView()};
  $('.skillFilters').onchange=renderSkills;$('#skillReset').onclick=resetSkills;
  $('#skillTop').onclick=()=>window.scrollTo(0,0);$('#skillHelp').onclick=skillHelp;
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-skill],[data-topic-filter],[data-rank]');
    if(button?.dataset.rank){skillRank=button.dataset.rank;return renderSkills()}
    if(button?.dataset.topicFilter){skillTopic=button.dataset.topicFilter;return renderSkills()}
    if(button?.dataset.skill==='reset')return resetSkills();
    const root=e.target.closest('[data-sid]');
    if(!root||e.target.closest('a')||(!button&&!root.classList.contains('skillCard')))return;
    const d=skillItems.find(x=>x.id===root.dataset.sid);
    if(!d)return;
    switch(button?.dataset.skill){
      case 'prompt':return copyText(d.prompt,button);
      case 'share':return sharing(d);
      case 'save':{
        if(skillSaved.has(d.id))skillSaved.delete(d.id);else skillSaved.add(d.id);
        if(!persist('skillSaved',[...skillSaved]))toast('当前浏览器仅临时保存');
        updateSavedCounts();
        if(popup.open)button.outerHTML=skillSave(d);
        renderSkills();return;
      }
      default:skillDetails(d);
    }
  });
  showHub();
  loadSkills();
  function refreshHub(){
    if(!document.hidden&&skillMode()&&Date.now()-skillTime>3600000)loadSkills();
  }
  document.addEventListener('visibilitychange',refreshHub);
  setInterval(refreshHub,300000);
}
