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
  // 每行由易到难，工具名称和权益沿用广场。短名称只用于窄屏表格。
  const names={deepseekchat:'DeepSeek',metaso:'秘塔搜索',jimeng:'即梦',canvacn:'可画',klingcn:'可灵',feishu:'飞书',qwen:'通义智文',
    ima:'腾讯 ima',trae:'TRAE',qoder:'Qoder',workbuddy:'WorkBuddy',tencentcloud:'腾讯云',bailian:'百炼',kimi:'Kimi Work',
    githubcopilot:'Copilot',codex:'Codex',notebooklm:'NotebookLM',perplexity:'Perplexity',openai:'ChatGPT',n8n:'n8n'};
  const groups=[
    ['问答写作','改文案、想点子','deepseekchat doubao qianwen','openai claude gemini','把【原文】改成一段 100 字以内、朋友聊天一样自然的文字，保留事实和数字。'],
    ['查找资料','找来源、查事实','metaso yuanbao deepseekchat','perplexity gemini claude','请帮我查找【主题】的三份原始资料，列出标题、发布日期和链接。找不到的请直接说明。'],
    ['图片设计','画配图、做海报','jimeng canvacn klingcn','openai runway gamma','做一张竖版春游海报，浅蓝天空、绿色草地和一只白色小羊。顶端留出三分之一空白放标题。'],
    ['视频剪辑','做短片、加字幕','jianying jimeng klingcn','runway elevenlabs suno','做一段 5 秒的清晨镜头，窗边的植物轻轻摇动，镜头缓慢向前移动。'],
    ['文档与 PPT','做汇报、排版','aippt canvacn workbuddy','gamma notion claude','把【周报】分成 5 页演示稿。每页一个标题、三个要点，只用原文数据。'],
    ['学习阅读','读论文、做笔记','qwen ima deepseekchat','notebooklm openai perplexity','只根据【资料】提炼三个结论，每条注明原文位置，再出三道自测题。'],
    ['写代码','做网页、改报错','trae comate qoder','githubcopilot codex kiro','帮我做一个用浏览器打开的单文件倒计时网页。请解释怎么保存、运行和测试。'],
    ['自动化办公','定提醒、跑流程','feishu workbuddy kimi','make n8n manus','每周五提醒我检查本周未完成的任务，先给出设置步骤，不向任何人发送消息。'],
    ['知识库问答','让 AI 读懂资料','ima tencentcloud bailian','notebooklm','只根据知识库回答【问题】，每个结论给出来源。资料不足时告诉我缺少什么。']
  ].map(([name,use,cn,global,example])=>({name,use,cn:cn.split(' '),global:global.split(' '),example}));
  const localKits=[
    ['deepseekchat jimeng canvacn','用 DeepSeek 写出五页文案，一页只讲一个要点。','把每页的配图描述粘贴到即梦，先试一张图。','用可画排版，或直接在手机相册里给图加字。检查授权再导出。'],
    ['deepseekchat jimeng jianying','把下面的话发给 DeepSeek，先朗读一遍旁白并计时。','用即梦试做一个短镜头，积分不够时可以自己拍。','把片段导入剪映，录制旁白、加字幕，导出前核对会员标记。'],
    ['trae comate','先选 TRAE 国内版，已有编程软件也可试文心快码。','粘贴下面的话，把生成的内容保存为 index.html。','双击用浏览器打开，试试添加、勾选和刷新。'],
    ['qwen deepseekchat','把允许上传的论文放进通义智文，先读摘要和结论。','把需要复习的公开片段和下面的话一起发给 DeepSeek。','对照原文核查引用，再遮住答案自己答一遍。'],
    ['workbuddy aippt canvacn','去掉姓名、客户信息和内部数字，用 WorkBuddy 整理大纲。','把大纲粘贴到 AiPPT，检查体验次数后再生成。','也可以直接在可画的免费模板里排版，逐页核对数字。'],
    ['metaso deepseekchat','用秘塔搜索查找买家常问的问题，打开原文核实。','把确认过的商品规格和问题发给 DeepSeek，粘贴下方提示词。','把文案和产品说明逐项核对，去掉没有依据的宣传语。']
  ].map(([ids,...steps],i)=>({...kits[i],ids:ids.split(' '),steps}));
  const localAlternatives={
    ChatGPT:['deepseekchat metaso','日常对话先用 DeepSeek，想看原文出处可试秘塔。'],
    Midjourney:['jimeng canvacn','先用即梦生成配图，再到可画加标题。两款工具都有额度限制。'],
    Photoshop:['canvacn jimeng','做海报用可画，调整画面可试即梦。复杂图层和 PSD 精修仍需专业软件。'],
    PowerPoint:['aippt canvacn','AiPPT 适合起草，可画适合排版。下载前检查格式和费用。'],
    Cursor:['trae comate','先用 TRAE 国内版写小网页，想在现有编辑器里补全代码可试文心快码。'],
    'Notion AI':['qwen deepseekchat','阅读论文可试通义智文，整理文字可用 DeepSeek。团队权限和数据库需单独管理。'],
    'Perplexity Pro':['metaso deepseekchat','先搜原始资料，再归纳要点。请打开引用链接核实。'],
    Sora:['jimeng jianying','即梦适合生成短镜头，剪映用来剪辑已有素材。先检查积分和导出权限。'],
    Zapier:['feishu','适合从表格触发提醒。先检查可连接的应用和团队运行额度。'],
    Claude:['deepseekchat qwen','用 DeepSeek 修改文稿，用通义智文阅读论文。先检查文件大小限制。']
  };
  function alternatives(topic){
    const [local,note]=localAlternatives[topic.name];
    return {ids:[...new Set([...local.split(' '),...topic.ids])],note};
  }
  return {cycles,period,marked,streak,topics,lookup,kits,names,groups,localKits,alternatives};
})();
