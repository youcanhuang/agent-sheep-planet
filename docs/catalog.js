'use strict';
const site='https://youcanhuang.github.io/agent-sheep-planet/';
const extras=[];
const allDeals=()=>{
  const seen=new Set();
  return [...deals,...Mainland.products,...extras].filter(d=>d?.id&&!seen.has(d.id)&&seen.add(d.id));
};
const isActive=d=>!d.withdrawn&&days(d)>=0;
const isNew=d=>ctime(d.added).slice(0,10)===today();
const ageLimit=36*3600000;
const dateStamp=t=>{
  const value=ctime(t);
  if(!/^\d{4}-\d{2}-\d{2}/.test(value))return value;
  return value.slice(5,10).replace('-','月')+'日'+(value.length>10?' '+value.slice(11):'');
};
let catalogAt=0,catalogWarning='',mainlandReport;
function validCatalog(data){
  if(!Number.isSafeInteger(data?.at)||data.at<=0||data.at>Date.now()+600000||
    !Array.isArray(data.rows)||!data.rows.length||data.rows.length>3000)return false;
  const keys=new Set(),ids=new Set();
  return data.rows.every(r=>{
    if(!r||ids.has(r.id)||keys.has(r.key)||typeof r.key!=='string'||r.key.length>120)return false;
    ids.add(r.id);keys.add(r.key);
    if(r.source==='models'){
      if(!/^model-[a-f0-9]{20}$/.test(r.id)||!/^[-a-z0-9.]+\/[-a-z0-9.]+:free$/i.test(r.key)||r.key.includes('..'))return false;
    }else if(r.source!=='education'||r.id!=='edu-'+r.key||!/^[-a-z0-9]+$/.test(r.key))return false;
    return ['name','intro','benefit','category'].every(k=>typeof r[k]==='string'&&r[k].length>0&&r[k].length<200&&!/[<>&"'\u0000-\u001f]/.test(r[k]))&&
      [r.added,r.confirmed].every(t=>Number.isSafeInteger(t)&&t>0&&t<=data.at)&&r.added<=r.confirmed;
  });
}
function expand(r){
  const {id,key,source,name,category,benefit,intro,added,confirmed,withdrawn,pending}=r;
  const student=source==='education';
  const url=student?'https://education.github.com/pack#'+key:'https://openrouter.ai/'+key;
  return {id,name,category,benefit,intro,added,withdrawn,student,external:true,market:'海外',url,
    pending,checked:confirmed,confirmed:ctime(confirmed),kind:student?'学生优惠':'免费额度',
    sourceLabel:student?'查看 GitHub 学生包':'查看模型定价',action:student?'去申请':'看模型',
    cycle:student?'需学生认证':'有用量限制',
    limits:student?'需先通过 GitHub Education 学生认证。具体地区、账号、绑卡和续费要求以合作方为准。使用期限从合作方规定的时间起算。':
      '仅限 OpenRouter 上标记为 :free 的版本。账号、地区、频率和可用性有限制，其他版本及附加服务可能收费。请勿上传敏感内容。',
    steps:student?['在 GitHub 学生开发包页面登录并完成学生认证。','找到 '+name+'，查看合作方条款，确认费用和续订设置后再激活。']:
      ['在 OpenRouter 登录并打开 '+key+'。','确认当前模型带有 :free 且输入和输出单价均为零，再开始使用。'],
    tags:student?'GitHub 学生包 '+key:'OpenRouter API 免费模型 '+key};
}
function refreshExtras(){
  Mainland.refresh(mainlandReport,Date.now());
  for(const d of extras)d.check=d.pending?'network':Date.now()-d.checked>ageLimit?'stale':'matched';
}
function useCatalog(data){
  if(!validCatalog(data)||data.at<catalogAt)return false;
  catalogAt=data.at;
  mainlandReport=Array.isArray(data.mainland?.rows)&&data.mainland.rows.length===Mainland.products.length&&
    data.mainland.rows.every(r=>r&&typeof r.id==='string')?data.mainland:undefined;
  extras.splice(0,extras.length,...data.rows.map(expand));
  catalogWarning=['models','education'].some(k=>data.status?.[k]!=='ok')?'部分来源待复查':'';
  refreshExtras();
  return true;
}
async function loadCatalog(signal){
  try{
    const r=await fetch(new URL('catalog.json',location.protocol==='file:'?site:document.baseURI),
      {cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal});
    if(!r.ok)throw Error();
    const data=await r.json();
    if(!useCatalog(data))throw Error();
    persist('catalog',data);
  }catch{
    catalogWarning=catalogAt?'新目录同步失败，显示存档':'新目录暂不可用';
  }
}
const topIds=new Set(['claudecode','traecampus','githubcopilot','opencode','edu-microsoft','edu-heroku','edu-jetbrains','edu-github-copilot','edu-mongodb','edu-datacamp','edu-educative']);
function grade(d){
  if(topIds.has(d.id))return 'S';
  return ['免费安装','免费试用'].includes(d.kind)||['traeteam','lovable'].includes(d.id)?'B':'A';
}
const requirements={
  tencentcloud:'实名主账号首次开通',bailian:'北京地域指定模型 · 新用户',claudecode:'开源贡献者 · 需审核',
  traecampus:'内地高校在读学生',traeteam:'中国版会员',lovable:'需学生认证',githubcopilot:'个人 Free 账号',
  opencode:'内置免费模型 · 免注册',kimi:'Mac / Windows 新用户',gamma:'新账号',runway:'首次注册',
  'edu-microsoft':'学生认证 · 年满 18 岁',gemini:'符合条件的 Google 账号',notebooklm:'符合条件的 Google 账号',
  suno:'免费模型 · 非商用',elevenlabs:'免费版 · 非商用',trae:'国内版个人用户',workbuddy:'体验版账号'
};
function terms(d){
  const audience=d.audience||requirements[d.id]||(d.student?'GitHub 学生认证':d.external?'OpenRouter 账号':
    d.kind==='免费安装'?'国区 iPhone 用户':d.kind==='开源免费'?'自行安装或部署':d.kind==='免费试用'?'符合试用条件的账号':'免费版用户');
  const cost=d.id==='edu-notion'?'教育版权益':d.id==='edu-github-copilot'?'学生版权益':d.id==='lovable'?'付费五折':d.id==='traeteam'?'会员内限免':d.id==='claudecode'?'获批后免费':
    d.kind==='开源免费'||d.kind==='免费安装'?'安装免费，服务另计':d.kind==='免费试用'?'试用期免费':
    d.student?'指定权益免费':d.external?'文本单价为零':'额度内免费';
  return [audience,d.cost||cost,d.id==='githubcopilot'?'无需绑卡':d.id==='opencode'?'仅限免费模型':'绑卡要求待确认'];
}
function dailySelection(live){
  const pool=live.filter(d=>d.check==='matched'&&grade(d)!=='B');
  const date=Math.floor(Date.parse(today())/86400000);
  const selected=[];
  for(const [items,end] of [[pool.filter(d=>d.market==='国内'),3],[pool.filter(d=>grade(d)==='S'),4],[pool.filter(d=>!d.student&&!d.external),5],[pool,5]]){
    for(let i=0;i<items.length&&selected.length<end;i++){
      const d=items[(date+i)%items.length];
      if(!selected.includes(d))selected.push(d);
    }
  }
  return selected;
}
