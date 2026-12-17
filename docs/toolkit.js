'use strict';
const Toolkit = (()=>{
  const cycles=['每日刷新','每周刷新','每月刷新'];
  function period(cycle,day){
    if(cycle===cycles[0])return day;
    if(cycle===cycles[2])return day.slice(0,7);
    if(cycle===cycles[1]){
      const date=new Date(day+'T00:00:00Z');
      date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);
      return date.toISOString().slice(0,10);
    }
    return null;
  }
  function marked(d,at,day){
    if(!at)return false;
    const recorded=new Date(at+28800000).toISOString().slice(0,10);
    return period(d.cycle,day)===period(d.cycle,recorded);
  }
  function streak(days,day){
    let cursor=Date.parse(day),n=0;
    if(!days.has(day))cursor-=86400000;
    while(days.has(new Date(cursor).toISOString().slice(0,10))){n++;cursor-=86400000}
    return n;
  }
  // 按具体用途匹配。只引用目录中的产品，额度和核对状态由当前目录提供。
  const topics=[
    ['ChatGPT','chatgpt|gpt4|gpt5|聊天|写作|对话助手','写作与问答','claude perplexity gemini','写作可试 Claude，查资料可试后两款。各自的联网、文件和对话限制不同。'],
    ['Midjourney','midjourney|mj|生图|画图|绘画|生成图片','图片生成','openai runway','适合从文字生成配图。风格控制、分辨率和导出范围因套餐而异。'],
    ['Photoshop','photoshop|ps|修图|图片编辑','制作配图','openai runway','适合重新生成一张配图。需要精修图层或处理 PSD 文件时，这些工具无法完整替代。'],
    ['PowerPoint','powerpoint|ppt|演示文稿|幻灯片|演示稿','制作演示稿','gamma claude','Gamma 可生成演示稿，Claude 适合整理逐页大纲。请先检查导出格式与水印。'],
    ['Cursor','cursor|copilot|写代码|编程|代码补全|claudecode','辅助编程','trae githubcopilot codex','代码补全和智能体任务的计费方式不同。先用一个小文件试改。'],
    ['Notion AI','notion|笔记|文档总结|论文|文献','整理资料','notebooklm qwen openai','适合阅读和归纳资料。团队权限、数据库和原有笔记仍需单独管理。'],
    ['Perplexity Pro','perplexity|深度研究|联网搜索|查资料|检索','搜索与研究','gemini claude notebooklm','前两款适合查找线索，NotebookLM 适合从已有资料整理依据。'],
    ['Sora','sora|可灵|文生视频|视频生成|短视频','视频创作','runway','先做短镜头测试。注册赠送的积分只发一次，请先核对可用模型。'],
    ['Zapier','zapier|自动化|工作流','流程自动化','make','适合把重复操作串成流程。先检查所需应用能否连接，再估算每次运行的消耗。'],
    ['Claude','claude|克劳德','文稿与文件','openai qwen','通用问答可试 ChatGPT，论文阅读可试通义智文。长文档请先测试可上传的大小。']
  ].map(([name,aliases,task,ids,note])=>({name,aliases:aliases.split('|'),task,ids:ids.split(' '),note}));
  function lookup(value){
    const q=value.normalize('NFKC').toLowerCase().replace(/[\s._-]/g,'');
    if(!q)return;
    const hits=topics.flatMap(topic=>topic.aliases.filter(alias=>
      /^[a-z]{2}$/.test(alias)?new RegExp('(^|[^a-z])'+alias+'($|[^a-z])').test(q):q.includes(alias)
    ).map(alias=>({topic,length:alias.length})));
    return hits.sort((a,b)=>b.length-a.length)[0]?.topic;
  }
  const kits=[
    ['小红书图文','做一篇 5 页的经验分享','claude openai','content-strategy baoyu-xhs-images',
      ['挑一个读者常问的问题，把真实经历整理成三条建议。','用 Claude 写分镜，再用 ChatGPT 生成不带字的配图。','用图文技能排版，逐页核对事实和图片授权。'],
      '请把【我的经验】写成面向【读者】的 5 页小红书图文。第一页用具体问题做标题，中间三页各写一步和一个例子，最后一页给检查清单。每页附一条无文字配图描述，缺少的事实请问我。'],
    ['AI 短视频','做一段 30 秒的练习短片','claude runway elevenlabs','speech transcribe',
      ['先写 5 个镜头，朗读旁白并计时。','用 Runway 试做一个关键镜头，再决定如何分配剩余积分。','用授权声音试配音，核对字幕。免费配音不含商业授权。'],
      '围绕【主题】写一份 30 秒竖屏短片脚本，分成 5 个镜头。逐镜列出时长、主体动作、景别、旁白和字幕。总时长严格为 30 秒，旁白便于自然朗读。'],
    ['零基础编程','做一个能用的待办网页','trae githubcopilot','frontend-design webapp-testing',
      ['先画出输入框和待办列表，在两个编程工具中选一个。','复制提示词，先让助手生成一个能在浏览器打开的文件。','用网页测试技能检查空输入、完成状态和刷新后的数据。'],
      '我是初学者。请为【学习计划】做一个单文件待办网页，支持添加、勾选、筛选，刷新后保留本机记录。适配手机和键盘操作。逐步解释保存和打开方式，最后列出 4 个手动测试。'],
    ['大学生学习','把论文整理成复习卡片','qwen notebooklm','pdf pptx',
      ['选一篇允许上传的论文，先用通义智文提取核心观点。','把原文放入 NotebookLM，逐条核对原文出处。','用 PDF 或演示文稿技能制作复习材料，保留引用。'],
      '只根据【论文原文】整理研究问题、方法、证据和局限。每点标出页码或章节，找不到依据就写未提及。最后出 5 道自测题，把答案放在文末。'],
    ['办公提效','把周报变成汇报演示稿','workbuddy gamma','xlsx pptx',
      ['移除客户信息，用表格技能检查数字和单位。','用 WorkBuddy 整理进度、风险和下周计划。','把大纲放进 Gamma 生成初稿，复核数字、导出和水印限制。'],
      '将【脱敏周报】整理为 5 页汇报。依次写本周结论、目标进度、关键数据、未解决问题、下周行动。每页给一个标题和最多三条要点。缺失的数据留空。'],
    ['电商文案','准备一版商品详情页','perplexity claude','customer-research copywriting',
      ['用搜索工具收集用户常见问题，记录出处。','按商品规格写卖点，把没有证据的宣传语单独标出。','用文案技能精简标题，核对价格、规格和售后承诺。'],
      '根据【商品规格】和【顾客常见问题】写一版详情页。给出两个标题、三条有依据的卖点、五条问答。把没有依据的结论列为待确认，不虚构评价、销量或功效。']
  ].map(([name,aim,ids,skills,steps,prompt])=>({name,aim,ids:ids.split(' '),skills:skills.split(' '),steps,prompt}));
  return {cycles,period,marked,streak,topics,lookup,kits};
})();
