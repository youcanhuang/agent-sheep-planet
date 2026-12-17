'use strict';
const Explore=(()=>{
  // 场景可交叉。工具与福利按原目录 ID 关联，限时活动、资格申请和模型留在福利中心。
  const scenes=[
    ['写作助手','BookOpen','weekly'],['图片设计','Palette','poster'],['视频创作','LayoutList','video'],
    ['办公提效','BriefcaseBusiness','slides'],['编程开发','CodeXml','code'],['学习研究','GraduationCap','study'],
    ['音频音乐','SunMedium','sound'],['自媒体运营','Flame','social'],['智能体','Bot','knowledge'],
    ['自动化','Workflow','flow'],['电商运营','Gift','shop'],['搜索调研','Search','sources']
  ];
  // 名称、适用任务、示例和难度为编辑整理。难度指完成本例需要的准备工作。
  const tools=[
    ['deepseekchat','0 3 7 10 5','写周报、润色文案，提炼长文重点','把三条工作记录整理为进展、问题和下一步。'],
    ['jimeng','1 2 7 10','用文字构思海报背景和短视频镜头','画一张雨后街角的竖版背景，左上角给标题留白。'],
    ['metaso','11 5 10','找资料、追溯来源，整理调研线索','查找一座博物馆的开放公告，列出原文链接和日期。'],
    ['jianying','2 6 7','剪辑手机素材，给短片加字幕与配乐','导入一段自己的视频，剪掉片头空白，给第一句话配字幕。'],
    ['canvacn','1 3 7 10','排版图文封面、商品海报和演示稿','挑一张竖版模板，把主标题改成两行，缩小检查可读性。'],
    ['aippt','3 5','把汇报主题整理成页面大纲和演示初稿','用读书会周报生成五页大纲，每页只讲一个结论。'],
    ['doubao','0 7 5','对话找灵感，改写口播稿和生活清单','把一段旅行笔记改成三句自然的开场白，保留地名。'],
    ['trae','4','用自然语言描述一个网页，边写边改','在空目录中做一个单文件倒计时页面，加入暂停按钮。',1],
    ['ima','8 5 11','把个人资料放在一起，带着问题阅读','用两份公开活动通知建资料库，比较它们的集合时间。'],
    ['feishu','9 3 10','用表格跟进进度，设置到期提醒','建一张选题表，筛选今天到期、还没有完成的稿件。',1],
    ['qwen','5 11','阅读长文，提取论文中的证据和局限','从公开论文中提取研究问题、方法和局限，标出原文位置。'],
    ['klingcn','2 1 7','把一张照片变成有动作的短镜头','上传自有风景照，尝试只让树叶摆动，保持镜头固定。'],
    ['workbuddy','3 9','把分散的桌面工作资料整理成汇报','在空白练习目录放两份示例周报，先列合并计划，不改原件。',1],
    ['qianwen','0 5 10','梳理观点、改写简历，练习面试问答','根据一段真实经历追问三个面试问题，不补造业绩。'],
    ['yuanbao','11 0 3','搜索公开信息，提取会议记录的要点','从一段模拟会议记录中列出待办和截止日期。'],
    ['comate','4','补全代码，用中文读懂已有函数','解释一段计算平均数的函数，给出空列表的处理方法。',1],
    ['qoder','4','拆解编程需求，梳理代码修改步骤','先列出待办列表所需的数据和交互，再写最小示例。',1],
    ['tencentcloud','8 9','搭建带资料库的智能问答应用','用一页虚构活动说明建立测试助手，提问文中没有的信息。',2],
    ['bailian','8 9 4','试验不同模型，设计知识库应用','先核对费用，再比较两个模型对同一份虚构资料的回答。',2],
    ['kimi','3 11','整理多份资料，规划分步研究任务','给出两段公开材料，列出共识和需要继续查证的部分。',1],
    ['openai','0 1 3 5 7','用对话打磨草稿，设计图像和练习题','先问清读者和目的，再将这段说明改成一页入门指南。'],
    ['claude','0 3 10 4','梳理长文结构，修改文案和代码','逐段检查商品文案，把没有规格支持的承诺单独列出。'],
    ['perplexity','11 5','围绕问题查找来源，比较不同说法','找两份讨论同一主题的原始资料，说明分歧来自哪里。'],
    ['notebooklm','5 8 11','围绕指定材料提问，整理复习线索','导入一份公开资料，生成五道能从原文找到答案的问题。'],
    ['gamma','3 1','把文字大纲变成演示页面','把春游计划分成路线、预算、注意事项三页。'],
    ['notion','3 0','从笔记提取行动项，搭建文档结构','把一篇会议笔记分成已决定、待讨论、下一步三段。'],
    ['runway','2 1 7','尝试短镜头构图和图像动态效果','试做一个固定机位的窗边镜头，只有窗帘随风移动。',1],
    ['suno','6 7','用文字描述风格，构思原创背景音乐','创作轻快的木吉他纯音乐，前奏简短，结尾自然渐弱。'],
    ['elevenlabs','6 2','将短句变成旁白，试听语速和停顿','使用获授权的声音试读“清晨，我们在山脚下集合”。'],
    ['make','9 3','用可视化步骤连接日常任务','用三条虚构记录测试过滤条件，先不连接发送操作。',1],
    ['n8n','9 8','把数据筛选和处理串成可重复的流程','手动触发一个测试流程，只保留状态为未完成的记录。',2],
    ['dify','8 9','设计知识库问答和多步处理流程','用公开说明文档测试检索，找不到依据时返回未提及。',2],
    ['manus','8 11 3','拆解多步骤任务，生成调研提纲','比较三种活动场地需要查哪些信息？先给计划，不要预订。',1],
    ['chatglm','8 0','尝试多个角色协作起草内容','分别以作者和校对员的视角修改一段活动通知。'],
    ['gemini','11 5 0','梳理研究方向，提炼材料中的不同观点','给出三条研究问题，并说明各自需要查找什么证据。'],
    ['genspark','11 3','从调研问题整理出汇报框架','把两个产品的公开资料整理成一页对照表，注明来源。'],
    ['githubcopilot','4','在编辑器中补全函数和测试用例','为待办列表的空输入和重复提交写两个测试。',1],
    ['codex','4 9','理解项目代码，分步实现和检查改动','阅读练习项目，解释数据保存在哪里，先不修改文件。',1],
    ['kiro','4','把想法写成可检验的开发需求','为倒计时按钮列出开始、暂停、归零三个验收场景。',1],
    ['antigravity','4','规划网页开发和浏览器检查步骤','列出需要手动检查的三种手机宽度和预期布局。',1],
    ['opencode','4','在自己的开发环境中分析代码并排查问题','先阅读示例程序，解释为什么空任务也能保存。',2],
    ['junie','4','在编程项目中拆分和跟进开发任务','列出新增一个筛选按钮会涉及的界面与测试文件。',1],
    ['minimax','4 8','让助手将编程任务拆成可执行步骤','将待办页拆成输入、展示和保存三个独立练习。',1],
    ['deepseek','8 4','尝试可扩展的桌面智能体任务','在隔离的练习目录中列出文件用途，先不给写入权限。',2],
    ['openclaw','8 9','规划跨设备的个人助手任务','只用虚构日程起草当天摘要，先不连接个人账号。',2],
    ['hermesagent','8 9','搭建个人任务助手，测试重复流程','根据虚构任务清单生成一份每日摘要，不连接外部服务。',2],
    ['cline','4','在编辑器中逐步审阅代码修改建议','只分析一段报错原因，逐条解释修复建议。',2]
  ].map(([id,keys,use,example,level=0])=>({id,scenes:keys.split(' ').map(Number),use,example,level}));
  const aliases=['写文案 写文章 写周报 润色','画画 绘画 生图 做海报 做封面','剪视频 剪辑 做视频 短视频','做PPT 幻灯片 表格 办公','写代码 做网页 建站 编程','读论文 复习 阅读','配音 配乐 作曲','小红书 抖音 自媒体','知识库 助手','工作流 提醒','商品 淘宝','查资料 找资料 搜索'];
  const difficulty=['新手友好','需简单配置','进阶使用'];
  const groups=['全部工具','今日精选','新手必备','常用推荐','最新收录','国内版','有免费额度','小众精选','编辑推荐'];
  const lists={'常用推荐':'deepseekchat doubao jianying openai claude canvacn metaso qianwen trae jimeng','小众精选':'ima make dify workbuddy qwen n8n notebooklm comate','编辑推荐':'metaso feishu jimeng deepseekchat notebooklm trae suno gamma'};
  const live=()=>{const map=new Map(allDeals().filter(isActive).map(d=>[d.id,d]));return tools.filter(t=>map.has(t.id)).map(t=>({...t,d:map.get(t.id)}))};
  // 按目标匹配课程，工具名、场景与收费条件仍独立过滤，避免搜索一个品牌却推荐整类工具。
  const tasks=[
    ['poster',1,/小红书.{0,5}封面|封面|海报|插画|画画|画图|生图|配图|绘画|图片设计|文生图/,'jimeng canvacn klingcn runway'],
    ['video',2,/剪.{0,3}视频|视频剪辑|分镜|加字幕|短片|视频|抖音/,'jianying klingcn jimeng runway'],
    ['slides',3,/ppt|powerpoint|幻灯片|演示文稿|演示稿/,'aippt canvacn gamma genspark'],
    ['resume',0,/简历|求职|面试/,'qianwen deepseekchat claude'],
    ['social',7,/小红书|自媒体|种草笔记|图文笔记|xhs/,'deepseekchat canvacn jimeng doubao'],
    ['weekly',0,/周报|工作总结|工作汇报|日报|月报/,'deepseekchat workbuddy notion doubao'],
    ['sound',6,/音乐|音频|配乐|配音|作曲|旁白|歌曲/,'suno elevenlabs jianying'],
    ['study',5,/复习|阅读|论文|读文献|读书笔记|读pdf/,'qwen ima notebooklm'],
    ['shop',10,/商品|电商|详情页|淘宝|卖点/,'metaso deepseekchat claude'],
    ['knowledge',8,/知识库|智能体|问答助手/,'ima notebooklm dify tencentcloud'],
    ['flow',9,/自动化|流程自动|工作流|到期提醒|任务提醒/,'feishu make n8n'],
    ['code',4,/代码|网页|网站|写程序|编程|建站|待办页/,'trae comate qoder githubcopilot'],
    ['sources',11,/查资料|找资料|搜索调研|查出处|核实|找来源/,'metaso yuanbao perplexity'],
    ['ask',0,/日常生活|提问|周末计划|安排行程/,'deepseekchat doubao']
  ];
  const compact=s=>s.normalize('NFKC').toLowerCase().replace(/[\s，。！？、？!?,]+/g,'');
  function intent(search){
    const raw=compact(search);
    const stripped=raw.replace(/^(请问|请|能不能|可以|想要|我要|我想|帮我|给我|推荐|找个|找一个|适合|如何|怎么|用什么|用ai|一个|一份|一篇|一张)+/,'')
      .replace(/(的)?(提示词模板|提示词|模板|教程|工具|软件|技能|福利|怎么用|有哪些|推荐|一下|吗|呢)+$/,'');
    const task=tasks.find(([, ,pattern])=>pattern.test(stripped));
    const market=/国内|国产/.test(raw)?'国内':/海外|国外/.test(raw)?'海外':'';
    const free=raw.includes('免费')&&!/平替|替代/.test(raw);
    const key=stripped.replace(/国内版?|国产|海外版?|国外|免费(额度|的)?/g,'').replace(/^的|的$/g,'');
    return {raw,key,free,market,lesson:task?.[0],scene:task?.[1],preferred:task?task[3].split(' '):[]};
  }
  function matchTools(items,scene,search){
    const plan=intent(search);
    const {raw,key,market,free,preferred}=plan;
    if(!raw)return items.filter(t=>scene<0||t.scenes.includes(scene));
    const words=search.normalize('NFKC').trim().toLowerCase().split(/\s+/);
    const names=items.filter(t=>{
      const name=compact(t.d.name).replace(/国内版$/,'');
      return name.length>=2&&raw.includes(name);
    });
    const named=names.filter(t=>!names.some(other=>other!==t&&compact(other.d.name).length>compact(t.d.name).length&&compact(other.d.name).includes(compact(t.d.name))));
    const score=t=>{
      if(scene>=0&&!t.scenes.includes(scene)||market&&market!==t.d.market)return 0;
      if(free&&!(t.d.kind==='免费额度'&&t.d.check==='matched'))return 0;
      if(named.length)return named.includes(t)?100:0;
      const idx=preferred.indexOf(t.id);
      if(idx>=0)return 80-idx;
      const title=compact(t.d.name);
      const text=compact([t.d.name,t.d.intro,t.use,t.example,t.d.tags,...t.scenes.map(i=>scenes[i][0]+(plan.lesson?'':' '+aliases[i]))].join(' '));
      if(key&&title.includes(key))return 70;
      if(text.includes(raw)||words.every(w=>text.includes(w)))return 60;
      if(key&&text.includes(key))return 50;
      if(plan.lesson&&!['slides','resume','weekly','ask','poster','video'].includes(plan.lesson)&&t.scenes.includes(plan.scene))return 30;
      return !key&&(market||free)?10:0;
    };
    return items.map(t=>[t,score(t)]).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]).map(([t])=>t);
  }
  function select(items,scene,group,search,day){
    let list=matchTools(items,scene,search);
    if(group==='今日精选'&&list.length){
      const start=Math.floor(Date.parse(day)/86400000)%list.length;
      return list.slice(start).concat(list.slice(0,start)).slice(0,6);
    }
    if(group==='新手必备')return list.filter(t=>!t.level);
    if(group==='国内版')return list.filter(t=>t.d.market==='国内');
    if(group==='有免费额度')return list.filter(t=>t.d.kind==='免费额度'&&t.d.check==='matched');
    if(group==='最新收录')return list.sort((a,b)=>b.d.added-a.d.added);
    return lists[group]?list.filter(t=>lists[group].split(' ').includes(t.id)):list;
  }
  return {scenes,tools,difficulty,groups,live,select,intent,compact};
})();
