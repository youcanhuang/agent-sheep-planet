'use strict';
const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(el => el.outerHTML = icon(el.dataset.i));
const types = {'全部福利':'LayoutGrid','通用助手':'Bot','编程开发':'CodeXml','办公效率':'BriefcaseBusiness','创意设计':'Palette','智能体搭建':'Workflow','云资源':'Cloud','软件限免':'Ticket','免费资源':'Gift'};
const tags = {'免费额度':'green','免费试用':'orange','学生优惠':'purple','开源免费':'sky','免费安装':'slate','资格申请':'purple','限时活动':'orange'};
const defaultFilters = {category:'全部福利',collection:'',market:'不限',kind:'不限',cycle:'不限',status:'不限',grade:'不限'};
const state = {...defaultFilters, saved:location.hash==='#saved'};
const collections = ['今日精选','最新福利','热门福利','新人专享','每日可领','学生专享','即将结束','开源免费'];
const featured=['deepseekchat','jimeng','metaso','aippt','canvacn','doubao','jianying','kimi','antigravity','manus','opencode','trae','claudecode','genspark','openclaw','gemini','codex','githubcopilot','deepseek'];
const rank=d=>(d.market==='国内'?0:100)+(d.check==='matched'?0:30)+(featured.includes(d.id)?featured.indexOf(d.id):featured.length);
function today(){return new Date(Date.now()+8*3600000).toISOString().slice(0,10)}
function days(d){return d.ends?(Date.parse(d.ends)-Date.parse(today()))/86400000:Infinity}
function timeLabel(d){
  const left=days(d);
  if(left<0)return '已结束';
  if(!d.ends)return d.cycle;
  return (left===0?'今日截止':'剩 '+left+' 天')+' · '+Number(d.ends.slice(5,7))+' 月 '+Number(d.ends.slice(8))+' 日';
}
let picks=[];
function inCollection(d,group){
  switch(group){
    case '今日精选':return picks.includes(d);
    case '今日新增':return isNew(d);
    case '7 天内截止':return days(d)>=0&&days(d)<=7;
    case '热门福利':return featured.includes(d.id);
    case '新人专享':return d.newUser||['runway','bailian'].includes(d.id);
    case '每日可领':return d.cycle==='每日刷新';
    case '学生专享':return d.kind==='学生优惠';
    case '即将结束':return days(d)>=0&&days(d)<=30;
    case '开源免费':return d.kind==='开源免费';
    default:return true;
  }
}
const storageKey='wool-planet-v1:';
function read(key, fallback) {
  try {return JSON.parse(localStorage.getItem(storageKey+key)) ?? fallback}
  catch {return fallback}
}
function persist(key, value){
  try {localStorage.setItem(storageKey+key,JSON.stringify(value));return true}
  catch {return false}
}
const existing = read('saved',[]);
const saved = new Set(Array.isArray(existing)?existing.filter(x=>typeof x==='string'&&/^[a-z0-9-]+$/.test(x)):[]);
const results=$('#results'), query=$('#query'), popup=$('dialog'), filters=$('#filters');
let timer;
function toast(message){
  clearTimeout(timer);
  $('#toast').textContent=message;
  $('#toast').hidden=false;
  timer=setTimeout(()=>$('#toast').hidden=true,2100);
}
function setTheme(dark) {
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('#theme').innerHTML=icon(dark?'Sun':'Moon');
  $('#theme').title=dark?'切换浅色模式':'切换深色模式';
  $('#theme').setAttribute('aria-label',$('#theme').title);
}
Companion.init();
$('#theme').onclick=()=>{
  const dark=document.documentElement.dataset.theme!=='dark';
  Companion.setMode(dark?'dark':'light');
};
function setView(list){
  results.classList.toggle('list',list);
  $('#gridView').setAttribute('aria-pressed',!list);
  $('#listView').setAttribute('aria-pressed',list);
}
setView(read('list',false));
$('#gridView').onclick=()=>{setView(false);persist('list',false)};
$('#listView').onclick=()=>{setView(true);persist('list',true)};

function option(field,value,mark='') {
  return `<button data-field="${field}" data-value="${value}">${mark}${value}</button>`;
}
$('.collections').innerHTML=collections.map(label=>option('collection',label)).join('');
const categoryRow=$('#categoryRow');
function categoriesOpen(open){
  categoryRow.classList.toggle('expanded',open);
  $('#categoryToggle').setAttribute('aria-expanded',open);
}
$('#categoryToggle').onclick=()=>categoriesOpen(!categoryRow.classList.contains('expanded'));
$('.categories').innerHTML=Object.entries(types).map(([label,i])=>option('category',label,icon(i))).join('');
filters.innerHTML=[
  ['market','产品地区',['不限','国内','海外']],
  ['kind','福利类型',['不限',...Object.keys(tags)]],
  ['status','核对状态',['不限','已核对','待核对']],
  ['grade','福利评级',['不限','S 级','A 级','B 级']],
  ['cycle','刷新周期',['不限','每日刷新','每周刷新','每月刷新','其他']]
].map(([field,label,values])=>`<div role="group" aria-label="${label}"><span>${label}</span>${values.map(v=>option(field,v)).join('')}</div>`).join('');
$('#shortcuts').innerHTML='<button id="any">全部</button>'+option('market','国内')+option('status','已核对',icon('Check'))+option('status','待核对')+option('grade','S 级');
$('#any').onclick=()=>{state.market=state.status=state.grade='不限';render()};
const order=$('#order');
order.onchange=()=>{
  if(state.collection==='最新福利'&&order.value!=='最新收录')state.collection='';
  render();
};
const filterOptions = document.querySelectorAll('button[data-field]');
filterOptions.forEach(b=>b.onclick=()=>{
  const {field,value}=b.dataset;
  if(field==='category'&&value===defaultFilters.category){state.collection='';order.value='推荐排序'}
  if(field==='collection'){
    state.collection=state.collection===value?'':value;
    order.value=({'最新福利':'最新收录','即将结束':'即将截止'})[state.collection]||'推荐排序';
  }else if(b.closest('#shortcuts')&&state[field]===value)state[field]='不限';
  else state[field]=value;
  categoriesOpen(false);
  render();
});
function toggleFilters(open) {
  filters.hidden=!open;
  $('#filterToggle').setAttribute('aria-expanded',open);
}
$('#filterToggle').onclick=()=>toggleFilters(filters.hidden);
function badge(d){return `<span class="tag ${tags[d.kind]}">${d.kind}</span>`}
function logo(d){
  if(d.brand)return '<span class="logo brandIcon"><img src="assets/apps46/'+d.id+'.png" alt=""></span>';
  if(d.directory)return '<span class="logo appMonogram">'+esc(d.mark)+'</span>';
  if(['metaso','canvacn','ima','aippt','feishu'].includes(d.id))return '<span class="logo brandIcon"><img src="assets/workshop/'+d.id+(d.id==='ima'?'.svg':'.png')+'" alt=""></span>';
  if(d.mark)return '<span aria-hidden="true" class="logo localMark '+d.id+'">'+d.mark+'</span>';
  if(d.external)return '<span class="logo generated '+(d.student?'student':'model')+'">'+icon(types[d.category]||'Cloud')+'</span>';
  return `<span class="logo ${d.id}"><img src="assets/${d.icon||d.id}.svg" alt=""></span>`}
function saveButton(d){
  const active=saved.has(d.id),label=(active?'取消收藏':'收藏')+d.name;
  return `<button class="save square" data-id="${d.id}" aria-label="${label}" title="${label}" aria-pressed="${active}">${icon('Bookmark')}</button>`;
}
function claim(d,label=d.action||(d.kind==='开源免费'?'看项目':'去领取')){
  if(d.withdrawn)return '<span class="ended">已下架</span>';
  if(days(d)<0)return '<span class="ended">活动已结束</span>';
  return `<a class="claim" target="_blank" rel="noopener noreferrer" href="${d.url}" aria-label="${d.name}，${label}（新窗口打开官网）">${label}${icon('ArrowUpRight')}</a>`;
}
function checkLine(d){
  const status=!isActive(d)?(d.withdrawn?'已下架':'已结束'):d.check==='matched'?'已核对':'待核对';
  const detail=status==='已核对'?'来源主要条款已匹配':'领取前请先查看官方规则';
  return '<span class="checkLine '+(status==='已核对'?'ok':'')+'" title="'+detail+'">'+status+(d.checked?' · '+(status==='已核对'?'':'上次 ')+dateStamp(d.checked):'')+'</span>';
}
function shareControls(d){
  return (isActive(d)?'<button data-action="copy">复制</button><button data-action="share">文案与海报</button>':'')+
    '<button data-action="more" aria-expanded="false">更多</button><span class="moreActions" hidden><button data-action="report">失效反馈</button></span>';
}
function card(d){
  return `<article data-offer="${d.id}">
    <div class="product">${logo(d)}
      <div class="identity"><h2><button data-info="${d.id}" aria-label="${d.name}，查看福利详情">${d.name}</button></h2>
      <p>${d.intro}</p></div>
    </div>
    ${saveButton(d)}
    <div class="benefit"><strong>${d.benefit}</strong></div>
    <div class="labels"><span class="grade g${grade(d)}">${grade(d)} 级</span>${badge(d)}<span class="${d.ends?'deadline':''}">${d.withdrawn?'已下架':timeLabel(d)}</span></div>
    <p class="terms">${terms(d).join(' · ')}${Planet.marked(d)?'<span class="logged">已领</span>':''}</p>
    <div class="meta">${checkLine(d)}<span>${isActive(d)?Planet.compareButton(d):''}<button data-action="details">查看详情</button></span></div>
    <div class="bottom"><div class="links">${shareControls(d)}</div>${claim(d)}</div>
  </article>`;
}
function overview(live){
  const due=live.filter(d=>inCollection(d,'7 天内截止')).sort((a,b)=>days(a)-days(b));
  const counts=[['在架福利',live.length],['今日新增',live.filter(isNew).length],['已核对',live.filter(d=>d.check==='matched').length],['7 天内截止',due.length]];
  $('#stats').innerHTML=counts.map(([label,n])=>`<button data-stat="${label}"><strong>${n}</strong>${label}</button>`).join('');
  $('#catalogWarning').hidden=!catalogWarning;
  $('#catalogWarning').textContent=catalogWarning;
  $('#notice').hidden=state.saved||!due.length||read('dismiss','')===today()+due.map(d=>d.id).join();
  $('#notice').innerHTML='<strong>'+icon('Timer')+'即将截止</strong>'+due.slice(0,2).map(d=>`<button data-due="${d.id}">${d.name}<b>${timeLabel(d).split(' · ')[0]}</b></button>`).join('')+
    '<button data-stat="7 天内截止">查看全部</button><button id="hideNotice" aria-label="今天不再提醒">'+icon('X')+'</button>';
  $('#hideNotice').onclick=()=>{persist('dismiss',today()+due.map(d=>d.id).join());$('#notice').hidden=true};
}
function statView(label){
  if(location.hash!=='#benefits'){history.replaceState(null,'','#benefits');showHub()}
  state.saved=false;
  Object.assign(state,defaultFilters);query.value='';
  if(label==='已核对')state.status='已核对';
  if(label==='待核对')state.status='待核对';
  if(['今日新增','7 天内截止'].includes(label))state.collection=label;
  order.value=label==='7 天内截止'?'即将截止':label==='今日新增'?'最新收录':'推荐排序';
  render();$('.toolbar').scrollIntoView();
}
function match(d,words){
  if(state.saved && !saved.has(d.id))return false;
  if(!state.saved&&!isActive(d))return false;
  if(state.grade!=='不限'&&grade(d)+' 级'!==state.grade)return false;
  if(!inCollection(d,state.collection))return false;
  if(state.status==='已核对'&&!isActive(d))return false;
  if(state.status!=='不限'&&state.status!==(d.check==='matched'?'已核对':'待核对'))return false;
  for(const key of ['market','kind','category']){
    if(key==='category'&&((state.category==='云资源'&&['bailian','tencentcloud'].includes(d.id))||
       (state.category==='免费资源'&&d.kind==='开源免费')))continue;
    if(state[key]!==defaultFilters[key]&&state[key]!==d[key])return false;
  }
  const cycle=['每日刷新','每周刷新','每月刷新'].includes(d.cycle)?d.cycle:'其他';
  if(state.cycle!=='不限'&&cycle!==state.cycle)return false;
  const info=[d.name,d.intro,d.kind,d.market,d.benefit,d.cycle,d.category,d.tags,d.limits,...terms(d)].join(' ').toLowerCase().replaceAll(',','');
  return words.every(word=>info.includes(word));
}
function render(){
  const words=query.value.trim().toLowerCase().replaceAll(',','').split(/\s+/).filter(Boolean);
  const live=allDeals().filter(isActive);
  picks=dailySelection(live);
  overview(live);
  Planet.update();
  const filtered=allDeals().filter(d=>match(d,words));
  if(state.saved)for(const t of Additions.tools)if(match(t.d,words))filtered.push(t.d);
  const topic=Toolkit.lookup(query.value);
  $('#altHint').hidden=state.saved||!topic;
  if(topic)$('#altHint').textContent='查看 '+topic.name+' 的免费平替 →';
  const byGrade=d=>['S','A','B'].indexOf(grade(d));
  const recommended=(a,b)=>rank(a)-rank(b)||Number(b.check==='matched')-Number(a.check==='matched')||byGrade(a)-byGrade(b);
  const compare={
    '最新收录':(a,b)=>b.added-a.added||recommended(a,b),
    '价值优先':(a,b)=>byGrade(a)-byGrade(b)||recommended(a,b),
    '即将截止':(a,b)=>days(a)-days(b)||recommended(a,b),
    '推荐排序':recommended
  };
  filtered.sort(compare[order.value]);
  $('#any').setAttribute('aria-pressed',state.market==='不限'&&state.grade==='不限'&&state.status==='不限');
  $('#categoryToggle span').textContent=state.category;
  $('#categoryToggle').classList.toggle('active',state.category!==defaultFilters.category);

  const ending=$('[data-value="即将结束"]');
  ending.hidden=!live.some(d=>inCollection(d,'即将结束'))&&state.collection!=='即将结束';
  results.innerHTML=filtered.map(d=>d.directory?Studio.toolCard(Additions.tools.find(t=>t.id===d.id)):card(d)).join('');
  updateSavedCounts();
  Studio.render();
  filterOptions.forEach(b=>b.setAttribute('aria-pressed',state[b.dataset.field]===b.dataset.value));
  const advanced=['market','kind','cycle','status','grade'].filter(key=>state[key]!=='不限');
  $('#filterCount').textContent=advanced.length;
  $('#filterCount').hidden=!advanced.length;
  $('#filterToggle').classList.toggle('active',!!advanced.length);
  $('#clear').hidden=!query.value;$('#search kbd').hidden=!!query.value;
  const changed=state.collection||words.length||advanced.length||state.category!==defaultFilters.category;
  $('#summary').hidden=!state.saved&&!changed;
  $('#summary strong').textContent=(state.saved?'我的背包':state.collection||'筛选结果')+' · '+filtered.length+(state.saved?' 项收藏':' 项福利')+(advanced.length?'（'+advanced.map(k=>state[k]).join('、')+'）':'');
  $('#reset').hidden=!changed;
  const emptySaved=state.saved&&!saved.size;
  $('#empty').hidden=filtered.length>0;
  $('#empty').innerHTML=emptySaved?
    `${icon('Bookmark')}<h2>还没有收藏工具或福利</h2><p>点卡片右上角的书签，就能在这里找到它。</p><a href="#all" class="primary">去探索广场</a>`:
    `${icon('SearchX')}<h2>没有找到匹配的福利</h2><p>试试更短的关键词，或清除当前筛选。</p><div class="emptySuggestions"><span>可以试试</span><button data-search="学生">学生福利</button><button data-search="每日刷新">每日刷新</button><button data-search="开源">开源工具</button></div><button class="primary">清除筛选</button>`;
  if(!emptySaved)$('#empty button').onclick=reset;
}
function reset(){
  Object.assign(state,defaultFilters);order.value='推荐排序';
  categoriesOpen(false);query.value='';$('.categories').scrollLeft=0;render();
}
function navigate(){
  if(popup.open)popup.close();
  state.saved=location.hash==='#saved';
  showHub();
  toggleFilters(false);reset();window.scrollTo(0,0);
}
window.addEventListener('hashchange',navigate);
document.querySelectorAll('header a').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)navigate()});
$('#reset').onclick=reset;
query.oninput=render;
$('#clear').onclick=()=>{query.value='';render();query.focus()};
$('#search').onsubmit=e=>{
  e.preventDefault();render();query.blur();
  if(!state.saved&&(!results.children.length||/平替|替代/.test(query.value))&&Toolkit.lookup(query.value)){
    Assistant.alternatives(query.value);return;
  }
  if(innerWidth<760||$('.toolbar').getBoundingClientRect().top<0) $('.toolbar').scrollIntoView({block:'start'});
  else toast('找到 '+results.children.length+' 项福利');
};
document.addEventListener('keydown',e=>{
  if(popup.open||e.metaKey||e.ctrlKey||e.altKey)return;
  const input=location.hash==='#box'?$('#boxSearch'):skillMode()?$('#sq'):!$('#exploreHub').hidden?$('#toolQuery'):!$('#schoolHub').hidden?$('#classQuery'):query;
  if(!input||e.target.closest('textarea'))return;
  if(e.key==='/'&&document.activeElement!==input){e.preventDefault();input.focus();input.select()}
  if(e.key==='Escape'&&document.activeElement!==query){toggleFilters(false);categoriesOpen(false)}
});
$('#top').onclick=()=>window.scrollTo(0,0);
$('#stamp').textContent='资料核对日期 '+checkedOn;
function openDialog(body){
  delete popup.dataset.deal;
  delete $('#panel').dataset.view;
  delete $('#panel').dataset.label;
  $('#panel').innerHTML=`<button class="close square" aria-label="关闭">${icon('X')}</button>`+body;
  $('.close').onclick=()=>popup.close();
  if(!popup.open)popup.showModal();
  popup.scrollTop=0;
}
popup.addEventListener('close',()=>delete popup.dataset.deal);
popup.addEventListener('click',e=>{if(e.target===popup)popup.close()});
function details(d){
  openDialog(`<div class="product">${logo(d)}<div class="identity"><h2 id="detailTitle">${d.name}</h2><p>${d.market} · ${d.category}</p></div></div>
    <div class="benefit">${badge(d)}<strong>${d.benefit}</strong></div>
    ${d.ends?'<p class="dateInfo">'+(days(d)<0?'已结束，以下为历史记录':'截止日期 '+d.ends+'（北京时间）')+'</p>':''}
    ${d.withdrawn?'<p class="warn">来源已撤下或变更条款，以下仅为历史信息。</p>':days(d)<0?'':checkNotice(d)}
    ${d.appStore?'<p>网页版如需额外验证，苹果用户也可<a class="assistLink" target="_blank" rel="noopener noreferrer" href="'+d.appStore+'">打开国区应用商店 ↗</a>。应用内含付费项目。</p>':''}
    ${state.saved&&Explore.tools.some(t=>t.id===d.id)&&isActive(d)?`<button class="assistLink" data-product="${d.id}">查看工具示例与场景教程 →</button>`:''}
    <h3>领取条件 · ${grade(d)} 级</h3><p>${terms(d).slice(0,2).join(' · ')}</p><p>${d.limits}</p>
    ${Planet.detailsExtra(d)}
    <h3>${d.kind==='开源免费'||d.kind==='免费安装'?'使用步骤':'领取步骤'}</h3><ol>${d.steps.map(s=>`<li>${s}</li>`).join('')}</ol>
    ${Explore.tools.some(t=>t.id===d.id)?'<div data-link-info="'+d.id+'" data-status-only>'+Chooser.linkInfo(d,true)+'</div>':''}
    <div class="source"><a target="_blank" href="${d.source||d.url}" rel="noopener noreferrer">${d.sourceLabel||'查看官方规则'}${icon('ExternalLink')}</a>${checkLine(d)}</div>
    <p class="added">收录于 ${ctime(d.added)}（北京时间）</p>
    <div class="links" data-offer="${d.id}">${shareControls(d)}</div>
    <div class="modalActions">${saveButton(d)}${claim(d,'前往官网')}</div>`);
  popup.dataset.deal=d.id;
}
$('#guide').onclick=()=>skillMode()?skillHelp():$('#dealsHub').hidden?openDialog(`<h2 id="detailTitle">从这里开始</h2>
  <h3>想找到合适的工具？</h3><p>输入任务或选一个场景，点「使用示例」看上手步骤。点卡片上的「对比」，可同时比较三款工具的费用、适用人群和局限。常用推荐和难度由编辑整理。国内版按产品版本分类，实际可用范围以官网为准。</p>
  <h3>想跟着做一遍？</h3><p>AI 学院按五个阶段安排练习。先看成品示例，打开模板，填入自己的材料，再复制给所选工具。提示词就是你给 AI 的任务说明。</p>
  <h3>想看免费范围？</h3><p>福利中心可以对比领取条件和额度。免费安装只代表下载免费。点书签把工具、福利或技能存到本机的「我的背包」。</p>
  <div class="resourceLinks"><button data-tool="finder">按用途选工具</button><button data-lesson="ask">开始第一课</button><button data-template="weekly">试用周报模板</button></div>`):openDialog(`<h2 id="detailTitle">领取指南</h2>
  ${Companion.tutorial}<h3>怎样看懂福利</h3><p>今日新增按北京时间首次收录计算。今日精选从近期匹配来源的福利中每天轮选 5 项，数量不足时按实际展示。S 级为编辑优选的长期订阅、较大额度或实用开发权益，A 级为常用资源，B 级为短期试用、安装或折扣。评级仅供参考。</p>
  <p>已核对表示来源的主要条款匹配，不保证账号符合资格。软件限免含认证后的限期使用权。7 天内截止按自然日计算，截止日当天仍会显示。</p>
  <h3>先看适用条件</h3><p>选择上方专区，再次点击可取消。热门福利为编辑精选。即将结束只显示 30 天内截止的活动。点击卡片查看限制、步骤和官方规则。地区指产品或版本的归属，实际可用范围以官网为准。</p>
  <h3>到官网领取</h3><p>点击「去领取」会在新窗口打开官方页面。部分福利登录后自动生效。免费安装仅指下载应用。开源工具接入的模型可能另计费。试用前请确认是否需要绑卡、是否会自动续费。部分学生折扣仍需付费。</p>
  <h3>在这台设备上收藏</h3><p>点击书签可收藏或取消。收藏保存在当前浏览器，清理网站数据、更换浏览器或移动本地文件后可能无法读取。</p>
  <div class="note">云端计划每小时检查一次官网。打开页面时同步最新结果，停留在前台时每 5 分钟同步一次。刷新页面不会重新检查官网。只更新明确的额度，待核对项保留历史信息。不代领、不收款，也不需要你的账号密码。</div>`);
document.addEventListener('click',e=>{
  const suggestion=e.target.closest('[data-search]');
  if(suggestion){query.value=suggestion.dataset.search;render();query.focus();return}
  const control=e.target.closest('[data-action],[data-stat],[data-due]');
  if(control){
    if(control.dataset.stat)return statView(control.dataset.stat);
    if(control.dataset.action==='more'){
      const menu=control.parentElement.querySelector('.moreActions');
      const expanded=control.getAttribute('aria-expanded')==='true';
      if(menu)menu.hidden=expanded;
      control.setAttribute('aria-expanded',String(!expanded));
      return;
    }
    const id=control.dataset.due||control.closest('[data-offer]').dataset.offer;
    const d=allDeals().find(item=>item.id===id);
    if(!d)return;
    if(control.dataset.action==='copy')return copyText(brief(d),control);
    if(control.dataset.action==='share')return sharing(d);
    if(control.dataset.action==='report')return feedback(d);
    return details(d);
  }
  const info=!e.target.closest('a,.save,[data-compare]') && e.target.closest('article')?.querySelector('[data-info]');
  if(info){details(allDeals().find(d=>d.id===info.dataset.info));return}
  const b=e.target.closest('.save');
  if(!b)return;
  const id=b.dataset.id, d=allDeals().find(d=>d.id===id)||Additions.tools.find(t=>t.id===id)?.d;
  if(saved.has(id))saved.delete(id);else saved.add(id);
  Planet.noteSaved(id);
  const stored=persist('saved',[...saved]);
  const inModal=popup.open, inExplore=!!b.closest('#toolGrid');
  const homeButton=$('#toolGrid [data-id="'+id+'"]');
  if(homeButton)homeButton.outerHTML=saveButton(d);
  if(inModal)b.outerHTML=saveButton(d);
  if(state.saved&&!saved.has(id))render();
  else {
    updateSavedCounts();
    const gridButton=results.querySelector('[data-id="'+id+'"]');
    if(gridButton)gridButton.outerHTML=saveButton(d);
  }
  const replacement=(inModal?popup:inExplore?$('#toolGrid'):results).querySelector('[data-id="'+id+'"]');
  if(replacement)replacement.focus({preventScroll:true});
  else $('#savedTab').focus({preventScroll:true});
  if(saved.has(id)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const bag=$('#savedTab');
    bag.classList.add('packed');
    setTimeout(()=>bag.classList.remove('packed'),550);
  }
  if(!stored||!inModal)toast(!stored?'浏览器未允许保存，本次仅临时生效':saved.has(id)?'已加入我的背包':'已取消收藏');
});
let currentDay=today();
function refreshDate(){
  if(today()===currentDay)return;
  currentDay=today();
  displayReport(current,$('#freshness').textContent.split(' · ')[0]);
}
setInterval(refreshDate,30000);
document.addEventListener('visibilitychange',refreshDate);
Planet.init();
Assistant.init();
Studio.init();
initSkills();
startUpdates();
