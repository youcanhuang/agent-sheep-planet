'use strict';
// 数值只在同一条福利内比较，不把试用天数、价格和积分混为一谈。
const Insights = (() => {
  const units = {
    manus:'积分',trae:'积分',githubcopilot:'次补全',qoder:'积分',workbuddy:'积分',
    runway:'积分',tencentcloud:'PU',kiro:'积分',n8n:'次运行',suno:'点',make:'积分',
    elevenlabs:'语音积分',genspark:'积分',notebooklm:'个来源',gamma:'积分',traecampus:'积分'
  };
  function validate(data,now) {
    if (!Number.isSafeInteger(data?.at) || data.at<=0 || data.at>now+600000 ||
        !Array.isArray(data.samples) || data.samples.length>10000) return false;
    let last=0;
    return data.samples.every(row=>{
      if(!Array.isArray(row)||row.length!==2)return false;
      const [at,values]=row;
      if (!Number.isSafeInteger(at)||at<=last||at>data.at||!values||
          typeof values!=='object'||Array.isArray(values)) return false;
      last=at;
      return Object.entries(values).every(([id,n])=>Object.hasOwn(units,id)&&
        Number.isSafeInteger(n)&&n>0&&n<=1000000);
    });
  }
  function timelines(samples){
    const out=new Map();
    for(const [at,values] of samples)for(const [id,n] of Object.entries(values)){
      if(!out.has(id))out.set(id,[]);
      const points=out.get(id);
      points.push({at,n,prior:points.at(-1)?.n??null});
    }
    return out;
  }
  function changes(points, since) {
    return points.filter(p=>p.at>=since && p.prior!==null && p.n!==p.prior);
  }
  function conditions(d){
    const student=d.kind==='学生优惠'||d.student;
    let renewal='续费规则待确认',card='绑卡待确认';
    if(d.id==='githubcopilot')card='无需绑卡';
    if(d.kind==='开源免费'||d.kind==='免费安装'){
      card='服务费用另计';renewal='另购服务需核对';
    }
    if(d.id==='opencode')card='内置免费模型免注册';
    if(d.id==='lovable')renewal='付费月订阅，续费前核价';
    if(d.id==='traeteam')renewal='需已有会员';
    return {student:!!student,card,renewal,eligibility:student?'需学生认证':
      d.id==='claudecode'?'需贡献者审核':d.id==='traeteam'?'仅限会员':d.newUser?'限新用户':'按账号资格'};
  }
  // 任务清单来自本站已收录的产品说明。仅在匹配的方向内排序。
  const goals={
    '做短视频':['runway','elevenlabs','suno','openai','claude'],
    '做设计':['openai','runway','gamma','genspark'],
    '写代码':['githubcopilot','codex','trae','kiro','opencode','junie','claudecode','traecampus','qoder','antigravity','cline'],
    '学习研究':['notebooklm','qwen','perplexity','gemini','claude','edu-datacamp','edu-educative'],
    '搭建智能体':['dify','bailian','tencentcloud','make','n8n','hermesagent','openclaw'],
    '做自媒体':['claude','openai','notion','gamma','kimi','elevenlabs','genspark','suno'],
    '办公提效':['workbuddy','notion','kimi','qwen','gamma','genspark','make']
  };
  const roles={'不限身份':[], '在校学生':['notebooklm','qwen','edu-datacamp','traecampus'],
    '开发者':['githubcopilot','codex','opencode','dify','n8n','bailian'],
    '内容创作者':['runway','elevenlabs','openai','suno','claude'],
    '职场办公':['workbuddy','notion','gamma','kimi','qwen']};
  const localGoals={
    '做短视频':['jianying','jimeng','klingcn'],
    '做设计':['jimeng','canvacn','klingcn'],
    '写代码':['trae','comate','qoder'],
    '学习研究':['qwen','metaso','deepseekchat','ima','yuanbao'],
    '搭建智能体':['tencentcloud','bailian'],
    '做自媒体':['deepseekchat','jimeng','canvacn','jianying','doubao'],
    '办公提效':['workbuddy','aippt','feishu','deepseekchat','ima']
  };
  function recommend(items,{goal,role,market,checked}){
    const preferred=roles[role];
    if(!Array.isArray(goals[goal])||!Array.isArray(preferred))return [];
    const ids=[...new Set([...localGoals[goal],...goals[goal]])];
    const student=role==='在校学生';
    return items.flatMap(d=>{
      if((checked&&d.check!=='matched')||(market!=='不限'&&market!==d.market))return [];
      const needs=conditions(d).student;
      if(needs&&!student&&role!=='不限身份')return [];
      const rank=ids.indexOf(d.id);
      const education=student&&needs&&((goal==='写代码'&&d.category==='编程开发')||
        (goal==='学习研究'&&/学习|课程|教育|培训/.test(d.intro+' '+d.benefit)));
      if(rank<0&&!education)return [];
      const affinity=preferred.includes(d.id);
      const score=(rank<0?1:ids.length-rank)+(affinity?6:0)+(student&&needs?8:0)+(d.check==='matched'?20:0)+
        (market==='不限'&&d.market==='国内'?45:0);
      return [{d,score,why:student&&needs?'学生专享':affinity?'适合'+role:goal}];
    }).sort((a,b)=>b.score-a.score).slice(0,6);
  }
  function scene(date){
    const md=date.slice(5);
    if(md==='12-24'||md==='12-25')return 'winter';
    if(md==='01-01')return 'newyear';
    try{
      const parts=new Intl.DateTimeFormat('en-US-u-ca-chinese',{month:'numeric',day:'numeric',timeZone:'Asia/Shanghai'});
      if(parts.resolvedOptions().calendar==='chinese'){
        const lunar=Object.fromEntries(parts.formatToParts(new Date(date+'T04:00Z')).map(p=>[p.type,p.value]));
        if(Number(lunar.month)===1&&Number(lunar.day)<=7)return 'spring';
      }
    }catch{}
    return 'meadow';
  }
  return {units,validate,timelines,changes,conditions,goals,localGoals,roles,recommend,scene};
})();
