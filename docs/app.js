'use strict';
const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(el => el.outerHTML = icon(el.dataset.i));
const types = {'全部福利':'LayoutGrid','通用助手':'Bot','编程开发':'CodeXml','办公效率':'BriefcaseBusiness','创意设计':'Palette','智能体搭建':'Workflow'};
const tags = {'免费额度':'green','免费试用':'orange','学生优惠':'purple','开源免费':'sky','免费安装':'slate','资格申请':'purple','限时活动':'orange'};
const defaultFilters = {category:'全部福利',collection:'',market:'不限',kind:'不限',cycle:'不限',status:'不限'};
const state = {...defaultFilters, saved:location.hash==='#saved'};
const collections = {
  '热门羊毛':'Flame','新人专享':'Gift','每日可领':'CalendarDays',
  '学生专享':'GraduationCap','即将结束':'Timer','开源免费':'CodeXml'
};
const featured=['kimi','antigravity','manus','opencode','trae','claudecode','genspark','openclaw','gemini','codex','githubcopilot','deepseek'];
const rank=d=>featured.includes(d.id)?featured.indexOf(d.id):featured.length;
function today(){return new Date(Date.now()+8*3600000).toISOString().slice(0,10)}
function days(d){return d.ends?(Date.parse(d.ends)-Date.parse(today()))/86400000:Infinity}
function timeLabel(d){
  const left=days(d);
  if(left<0)return '已结束';
  if(!d.ends)return d.cycle;
  return (left===0?'今日截止':'剩 '+left+' 天')+' · '+Number(d.ends.slice(5,7))+' 月 '+Number(d.ends.slice(8))+' 日';
}
function inCollection(d,group){
  switch(group){
    case '热门羊毛':return featured.includes(d.id);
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
const saved = new Set(deals.filter(d=>Array.isArray(existing)&&existing.includes(d.id)).map(d=>d.id));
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
setTheme(read('dark',false));
$('#theme').onclick=()=>{
  const dark=document.documentElement.dataset.theme!=='dark';
  setTheme(dark);persist('dark',dark);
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
$('.collections').innerHTML=Object.entries(collections).map(([label,i])=>option('collection',label,icon(i))).join('');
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
  ['status','核对状态',['不限','已匹配','待核对']],
  ['cycle','刷新周期',['不限','每日刷新','每周刷新','每月刷新','其他']]
].map(([field,label,values])=>`<div role="group" aria-label="${label}"><span>${label}</span>${values.map(v=>option(field,v)).join('')}</div>`).join('');
const filterOptions = document.querySelectorAll('button[data-field]');
filterOptions.forEach(b=>b.onclick=()=>{
  const {field,value}=b.dataset;
  if(field==='category'&&value===defaultFilters.category)state.collection='';
  if(field==='collection'&&state.collection===value)state.collection='';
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
function logo(d){return `<span class="logo ${d.id}"><img src="assets/${d.id}.svg" alt=""></span>`}
function saveButton(d){
  const active=saved.has(d.id),label=(active?'取消收藏':'收藏')+d.name;
  return `<button class="save square" data-id="${d.id}" aria-label="${label}" title="${label}" aria-pressed="${active}">${icon('Bookmark')}</button>`;
}
function claim(d,label=d.action||(d.kind==='开源免费'?'看项目':'去领取')){
  if(days(d)<0)return '<span class="ended">活动已结束</span>';
  return `<a class="claim" target="_blank" rel="noopener noreferrer" href="${d.url}" aria-label="${d.name}，${label}（新窗口打开官网）">${label}${icon('ArrowUpRight')}</a>`;
}
function card(d){
  return `<article>
    <div class="product">${logo(d)}
      <div class="identity"><h2><button data-info="${d.id}" aria-label="${d.name}，查看福利详情">${d.name}</button></h2>
      <p>${d.intro}${days(d)<0?'<em>已结束</em>':d.check==='matched'?'':'<em>待核对</em>'}</p></div>
    </div>
    ${saveButton(d)}
    <div class="benefit">${badge(d)}<strong>${d.benefit}</strong></div>
    <div class="bottom"><span class="${d.ends?'deadline':''}">${icon(d.ends?'Timer':'Clock3')}${timeLabel(d)}</span>${claim(d)}</div>
  </article>`;
}
function match(d,words){
  if(state.saved && !saved.has(d.id))return false;
  if(!state.saved && days(d)<0)return false;
  if(!inCollection(d,state.collection))return false;
  if(state.status!=='不限'&&state.status!==(d.check==='matched'?'已匹配':'待核对'))return false;
  for(const key of ['market','kind','category']){
    if(state[key]!==defaultFilters[key]&&state[key]!==d[key])return false;
  }
  const cycle=['每日刷新','每周刷新','每月刷新'].includes(d.cycle)?d.cycle:'其他';
  if(state.cycle!=='不限'&&cycle!==state.cycle)return false;
  const info=[d.name,d.intro,d.kind,d.market,d.benefit,d.cycle,d.category,d.tags,d.limits].join(' ').toLowerCase().replaceAll(',','');
  return words.every(word=>info.includes(word));
}
function render(){
  const words=query.value.trim().toLowerCase().replaceAll(',','').split(/\s+/).filter(Boolean);
  const filtered=deals.filter(d=>match(d,words));
  if(state.collection==='即将结束')filtered.sort((a,b)=>days(a)-days(b));
  else if(!state.saved)filtered.sort((a,b)=>rank(a)-rank(b));
  $('#categoryToggle span').textContent=state.category;
  $('#categoryToggle').classList.toggle('active',state.category!==defaultFilters.category);
  const live=deals.filter(d=>days(d)>=0);
  const ending=$('[data-value="即将结束"]');
  ending.hidden=!live.some(d=>inCollection(d,'即将结束'))&&state.collection!=='即将结束';
  const total=new Set(live.map(d=>d.product||d.id)).size;
  $('#query').placeholder=innerWidth<560?'搜索 '+total+' 款 AI 工具…':'搜索 '+total+' 款 AI 工具、'+live.length+' 项福利…';
  results.innerHTML=filtered.map(card).join('');
  $('#count').textContent=saved.size;
  for(const [tab,selected] of [['#allTab',!state.saved],['#savedTab',state.saved]]){
    if(selected)$(tab).setAttribute('aria-current','page');else $(tab).removeAttribute('aria-current');
  }
  filterOptions.forEach(b=>b.setAttribute('aria-pressed',state[b.dataset.field]===b.dataset.value));
  const advanced=['market','kind','cycle','status'].filter(key=>state[key]!=='不限');
  $('#filterCount').textContent=advanced.length;
  $('#filterCount').hidden=!advanced.length;
  $('#filterToggle').classList.toggle('active',!!advanced.length);
  $('#clear').hidden=!query.value;$('kbd').hidden=!!query.value;
  const changed=state.collection||words.length||advanced.length||state.category!==defaultFilters.category;
  $('#summary').hidden=!state.saved&&!changed;
  $('#summary strong').textContent=(state.saved?'我的收藏':state.collection||'筛选结果')+' · '+filtered.length+' 项福利'+(advanced.length?'（'+advanced.map(k=>state[k]).join('、')+'）':'');
  $('#reset').hidden=!changed;
  const emptySaved=state.saved&&!saved.size;
  $('#empty').hidden=filtered.length>0;
  $('#empty').innerHTML=emptySaved?
    `${icon('Bookmark')}<h2>还没有收藏福利</h2><p>点卡片右上角的书签，就能在这里找到它。</p><a href="#all" class="primary">去福利广场</a>`:
    `${icon('SearchX')}<h2>没有找到匹配的福利</h2><p>试试更短的关键词，或清除当前筛选。</p><button class="primary">清除筛选</button>`;
  if(!emptySaved)$('#empty button').onclick=reset;
}
function reset(){
  Object.assign(state,defaultFilters);
  categoriesOpen(false);query.value='';$('.categories').scrollLeft=0;render();
}
function navigate(){
  state.saved=location.hash==='#saved';
  toggleFilters(false);reset();window.scrollTo(0,0);
}
window.addEventListener('hashchange',navigate);
document.querySelectorAll('header a').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)navigate()});
$('#reset').onclick=reset;
query.oninput=render;
$('#clear').onclick=()=>{query.value='';render();query.focus()};
$('#search').onsubmit=e=>{
  e.preventDefault();render();query.blur();
  if(innerWidth<760||$('.toolbar').getBoundingClientRect().top<0) $('.toolbar').scrollIntoView({block:'start'});
  else toast('找到 '+results.children.length+' 项福利');
};
document.addEventListener('keydown',e=>{
  if(popup.open||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='/'&&document.activeElement!==query){e.preventDefault();query.focus();query.select()}
  if(e.key==='Escape'&&document.activeElement!==query){toggleFilters(false);categoriesOpen(false)}
});
$('#top').onclick=()=>window.scrollTo(0,0);
$('#stamp').textContent='资料核对日期 '+checkedOn;
function openDialog(body){
  $('#panel').innerHTML=`<button class="close square" aria-label="关闭">${icon('X')}</button>`+body;
  $('.close').onclick=()=>popup.close();
  if(!popup.open)popup.showModal();popup.scrollTop=0;
}
popup.addEventListener('close',()=>delete popup.dataset.deal);
popup.addEventListener('click',e=>{if(e.target===popup)popup.close()});
function details(d){
  popup.dataset.deal=d.id;
  openDialog(`<div class="product">${logo(d)}<div class="identity"><h2 id="detailTitle">${d.name}</h2><p>${d.market} · ${d.category}</p></div></div>
    <div class="benefit">${badge(d)}<strong>${d.benefit}</strong></div>
    ${d.ends?'<p class="dateInfo">'+(days(d)<0?'已结束，以下为历史记录':'截止日期 '+d.ends+'（北京时间）')+'</p>':''}
    ${days(d)<0?'':checkNotice(d)}<h3>适用条件</h3><p>${d.limits}</p>
    <h3>${d.kind==='开源免费'||d.kind==='免费安装'?'使用步骤':'领取步骤'}</h3><ol>${d.steps.map(s=>`<li>${s}</li>`).join('')}</ol>
    <div class="source"><a target="_blank" href="${d.source||d.url}" rel="noopener noreferrer">${d.sourceLabel||'查看官方规则'}${icon('ExternalLink')}</a>上次记录 ${d.confirmed}</div>
    <div class="modalActions">${saveButton(d)}${claim(d,'前往官网')}</div>`);
}
$('#guide').onclick=()=>openDialog(`<h2 id="detailTitle">领取指南</h2>
  <h3>先看适用条件</h3><p>选择上方专区，再次点击可取消。热门羊毛为编辑精选。即将结束只显示 30 天内截止的活动。点击卡片查看限制、步骤和官方规则。地区指产品或版本的归属，实际可用范围以官网为准。</p>
  <h3>到官网领取</h3><p>点击「去领取」会在新窗口打开官方页面。部分福利登录后自动生效。免费安装仅指下载应用。开源工具接入的模型可能另计费。试用前请确认是否需要绑卡、是否会自动续费。学生折扣仍需付费。</p>
  <h3>在这台设备上收藏</h3><p>点击书签可收藏或取消。收藏保存在当前浏览器，清理网站数据、更换浏览器或移动本地文件后可能无法读取。</p>
  <div class="note">云端计划每小时检查一次官网。打开页面时同步最新结果，停留在前台时每 5 分钟同步一次。刷新页面不会重新检查官网。只更新明确的额度，待核对项保留历史信息。不代领、不收款，也不需要你的账号密码。</div>`);
document.addEventListener('click',e=>{
  const info=!e.target.closest('a,.save') && e.target.closest('article')?.querySelector('[data-info]');
  if(info){details(deals.find(d=>d.id===info.dataset.info));return}
  const b=e.target.closest('.save');
  if(!b)return;
  const id=b.dataset.id, d=deals.find(d=>d.id===id);
  if(saved.has(id))saved.delete(id);else saved.add(id);
  const stored=persist('saved',[...saved]);
  const inModal=popup.open;
  if(inModal)b.outerHTML=saveButton(d);
  if(state.saved&&!saved.has(id))render();
  else {
    $('#count').textContent=saved.size;
    const gridButton=results.querySelector('[data-id="'+id+'"]');
    if(gridButton)gridButton.outerHTML=saveButton(d);
  }
  const replacement=(inModal?popup:results).querySelector('[data-id="'+id+'"]');
  if(replacement)replacement.focus({preventScroll:true});
  else $('#savedTab').focus({preventScroll:true});
  if(!stored||!inModal)toast(!stored?'浏览器未允许保存，本次仅临时生效':saved.has(id)?'已加入我的收藏':'已取消收藏');
});
let currentDay=today();
function refreshDate(){
  if(today()===currentDay)return;
  currentDay=today();
  displayReport(current,$('#freshness').textContent.split(' · ')[0]);
}
setInterval(refreshDate,30000);
document.addEventListener('visibilitychange',refreshDate);
startUpdates();
