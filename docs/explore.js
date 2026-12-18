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
  // 只描述目录中有依据的用法。功能、特点、能完成的事、对应练习、已确认的使用入口。
  // 费用由实时福利状态决定，不在这里写死。未标注的入口表示尚未整理。
  const profiles={
    deepseekchat:['文案写作','长文提炼','把零散工作记录整理成一份周报','weekly','网页端 手机端'],
    jimeng:['图片生成','视频生成','从一句描述做出海报背景和短片素材','poster',''],
    metaso:['联网搜索','来源追溯','找到原文和日期，方便核实引用','sources','网页端 手机端'],
    jianying:['视频剪辑','字幕配乐','给手机拍的短片剪掉空白、配上字幕','video','手机端 桌面端'],
    canvacn:['海报设计','模板排版','套用现成版式，做出图文封面或演示稿','poster','网页端 手机端'],
    aippt:['PPT 制作','主题转大纲','输入汇报主题，先拿到一份逐页初稿','slides','网页端'],
    doubao:['文案写作','对话改写','把旅行笔记改成自然的短视频开场白','social','手机端'],
    trae:['AI 编程','对话建站','用日常语言描述需求，边看网页边修改','code','桌面端'],
    ima:['知识库','文档问答','把几份资料放在一起，直接提问找答案','knowledge','手机端'],
    feishu:['自动化','到期提醒','从选题表里找出今天要交的稿件','flow',''],
    qwen:['文档阅读','长文提炼','读论文时快速找出研究方法和局限','study','网页端'],
    klingcn:['视频生成','图生视频','让自己拍的风景照变成动态短镜头','video','手机端'],
    workbuddy:['文档整理','多文件汇总','把同事分开写的周报合成一份汇报','weekly','桌面端'],
    qianwen:['文案写作','模拟面试','用真实经历改简历，提前练习面试追问','resume','手机端'],
    yuanbao:['联网搜索','会议纪要','从会议记录里找出待办和截止日期','sources','手机端'],
    comate:['AI 编程','代码补全','读懂陌生函数，再补上遗漏的处理步骤','code','编辑器插件'],
    qoder:['AI 编程','任务拆解','把模糊的功能想法拆成具体开发步骤','code','桌面端'],
    tencentcloud:['知识库','问答助手','让访客直接询问活动时间和报名条件','knowledge','网页端'],
    bailian:['智能体','模型对比','用同一份资料比较不同模型的回答','knowledge','网页端'],
    kimi:['文档整理','多文件汇总','对照多份材料，列出共识和待查问题','sources','桌面端'],
    openai:['文案写作','图片生成','把草稿改成新手能读懂的图文指南','ask','网页端'],
    claude:['文案写作','长文审校','找出商品文案中缺少依据的承诺','shop','网页端'],
    perplexity:['联网搜索','来源追溯','对照原始资料，看清两种说法的分歧','sources','网页端'],
    notebooklm:['知识库','文档问答','围绕自己的课件出题，检查复习盲点','study','网页端'],
    gamma:['PPT 制作','大纲转页面','把文字大纲排成可展示的演示页面','slides','网页端'],
    notion:['文档整理','会议纪要','把会议笔记分成已定事项和后续行动','weekly',''],
    runway:['视频生成','图像动效','先试看镜头里的光影和物体怎么动','video','网页端'],
    suno:['音乐生成','风格定制','按短片的节奏和情绪创作一段配乐','sound','网页端'],
    elevenlabs:['语音合成','文字转语音','先试听旁白，调整语速和停顿','sound','网页端'],
    make:['自动化','可视化编排','连起日常任务，减少重复筛选和转录','flow','网页端'],
    n8n:['自动化','数据筛选','把筛选待办的步骤做成可重复的流程','flow','网页端'],
    dify:['知识库','可视化编排','让助手依据文档回答常见问题','knowledge','自托管'],
    manus:['智能体','任务拆解','把调研目标拆成一份资料收集清单','sources','网页端'],
    chatglm:['文案写作','多角色协作','从作者和校对员两个角度检查通知','ask','手机端'],
    gemini:['资料调研','深度研究','理清研究方向，列出每个问题所需证据','sources','网页端'],
    genspark:['资料调研','PPT 制作','把调研结果做成带出处的汇报对照表','slides','网页端'],
    githubcopilot:['AI 编程','代码补全','写函数时顺手补齐容易漏掉的测试','code','编辑器插件'],
    codex:['AI 编程','项目分析','改代码前先弄清数据存在哪里','code','桌面端 编辑器插件'],
    kiro:['AI 编程','需求文档','把功能想法写成可以逐条验收的清单','code','桌面端'],
    antigravity:['AI 编程','网页检查','列出手机网页需要检查的尺寸和布局','code',''],
    opencode:['AI 编程','错误排查','找出表单为什么会接受空白内容','code','桌面端 命令行'],
    junie:['AI 编程','项目分析','加功能前先列出受影响的文件和测试','code',''],
    minimax:['AI 编程','任务拆解','把一个小项目拆成能逐步练习的任务','code','手机端'],
    deepseek:['智能体','本地文件','整理文件前先弄清每份资料的用途','flow','桌面端'],
    openclaw:['智能体','跨设备','把分散的日程整理成当天的行动清单','flow','自托管'],
    hermesagent:['智能体','重复任务','把每天整理待办的步骤交给个人助手','flow','自托管'],
    cline:['AI 编程','错误排查','看懂每条修复建议，再决定是否采用','code','桌面端 编辑器插件 命令行']
  };
  const profile=id=>{
    const [ability,feature,outcome,lesson,access]=profiles[id];
    return {ability,feature,outcome,lesson,access:access?access.split(' '):[]};
  };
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
  ].map(([id,keys,use,example,level=0])=>({id,...profile(id),scenes:keys.split(' ').map(Number),use,example,level}));
  // 应用目录独立于福利数据，允许只加载基础目录。
  if(typeof Additions!=='undefined')tools.push(...Additions.tools);
  const aliases=['写文案 写文章 写周报 润色','画画 绘画 生图 做海报 做封面','剪视频 剪辑 做视频 短视频','做PPT 幻灯片 表格 办公','写代码 做网页 建站 编程','读论文 复习 阅读','配音 配乐 作曲','小红书 抖音 自媒体','知识库 助手','工作流 提醒','商品 淘宝','查资料 找资料 搜索'];
  const difficulty=['新手友好','需简单配置','进阶使用'];
  const fee=d=>d.check!=='matched'?'费用待核对':d.kind==='免费安装'?'仅下载免费':d.kind==='开源免费'?'开源项目':d.kind;
  const usable=d=>d.check==='matched'&&(['免费额度','有免费版'].includes(d.kind)||d.directory&&d.kind==='开源免费');
  const conditions=t=>[
    ...(t.access.includes('手机端')?['手机可用']:[]),
    ...(t.access.includes('网页端')?['无需下载']:[]),
    ...(usable(t.d)?['免费可用']:[]),
    ...t.access.filter(s=>['中文界面','本地处理','无需注册','无需 API Key','软件可商用','无水印导出需升级','免费版有水印'].includes(s))
  ];
  const tags=t=>[...new Set([t.ability,t.feature,difficulty[t.level],fee(t.d),t.d.market+'版',...t.access,...conditions(t)])];
  const groupTags=items=>[
    ['功能与特点',[...new Set(items.flatMap(t=>[t.ability,t.feature]))]],
    ['产品版本',['国内版','海外版'],true],['费用',[...new Set(items.map(t=>fee(t.d)))],true],
    ['上手难度',difficulty,true],['使用方式',[...new Set(items.flatMap(t=>t.access.filter(s=>!conditions(t).includes(s))))]],
    ['使用条件',[...new Set(items.flatMap(conditions))]]
  ];
  function tagLessons(search){
    const {tagKey}=intent(search);
    const result=new Set();
    for(const t of tools){
      for(const tag of [t.ability,t.feature]){
        if(compact(tag)===tagKey)result.add(lessonForTag(tag,t));
      }
    }
    return result;
  }
  const lessonForTag=(tag,t)=>{
    if(['视频生成','视频剪辑','图生视频','图像动效','字幕配乐'].includes(tag))return 'video';
    if(['图片生成','海报设计','模板排版'].includes(tag))return 'poster';
    if(tag==='PPT 制作')return 'slides';
    if(tag==='联网搜索'||tag==='来源追溯')return 'sources';
    if(tag==='知识库')return 'knowledge';
    return t.lesson;
  };
  const groups=['全部工具','今日精选','新手必备','常用推荐','最新收录','国内版','有免费额度','小众精选','编辑推荐'];
  const lists={'常用推荐':'deepseekchat doubao jianying openai claude canvacn metaso qianwen trae jimeng','小众精选':'ima make dify workbuddy qwen n8n notebooklm comate','编辑推荐':'metaso feishu jimeng deepseekchat notebooklm trae suno gamma'};
  const live=()=>{
    const map=new Map(allDeals().filter(isActive).map(d=>[d.id,d]));
    return tools.filter(t=>t.d?.directory||map.has(t.id)).map(t=>t.d?t:{...t,d:map.get(t.id)});
  };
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
    const cost=['仅下载免费','免费安装','免费试用','开源免费'].find(word=>raw.includes(word));
    const free=!cost&&raw.includes('免费')&&!/平替|替代/.test(raw);
    const key=stripped.replace(cost||'','').replace(/国内版?|国产|海外版?|国外|免费(额度|的)?/g,'').replace(/^的|的$/g,'');
    const tagKey=['免费可用','有免费版','免费版有水印'].includes(raw)?raw:key.replace(/^(制作|生成)字幕$/,'字幕配乐').replace(/^ai写作$/,'文案写作');
    return {raw,key,tagKey,free,market,cost:({'免费安装':'仅下载免费','开源免费':'开源项目'})[cost]||cost,lesson:task?.[0],scene:task?.[1],preferred:task?task[3].split(' '):[]};
  }
  function matchTools(items,scene,search){
    const plan=intent(search);
    const {raw,key,tagKey,market,free,preferred}=plan;
    if(!raw)return items.filter(t=>scene<0||t.scenes.includes(scene));
    const words=search.normalize('NFKC').trim().toLowerCase().split(/\s+/);
    const names=items.filter(t=>{
      const name=compact(t.d.name).replace(/国内版$/,'');
      return name.length>=2&&raw.includes(name);
    });
    const named=names.filter(t=>!names.some(other=>other!==t&&compact(other.d.name).length>compact(t.d.name).length&&compact(other.d.name).includes(compact(t.d.name))));
    const exactTag=tagKey&&items.some(t=>tags(t).some(s=>compact(s)===tagKey));
    const score=t=>{
      if(scene>=0&&!t.scenes.includes(scene)||market&&market!==t.d.market)return 0;
      if(free&&!usable(t.d))return 0;
      if(plan.cost&&fee(t.d)!==plan.cost)return 0;
      if(named.length)return named.includes(t)?100:0;
      if(exactTag)return tags(t).some(s=>compact(s)===tagKey)?95:0;
      if(key&&compact(t.outcome)===key)return 90;
      const idx=preferred.indexOf(t.id);
      if(idx>=0)return 80-idx;
      const title=compact(t.d.name);
      const text=compact([t.d.name,t.d.intro,t.use,t.example,t.d.tags,t.outcome,...tags(t),...t.scenes.map(i=>scenes[i][0]+(plan.lesson?'':' '+aliases[i]))].join(' '));
      if(key&&title.includes(key))return 70;
      if(text.includes(raw)||words.every(w=>text.includes(w)))return 60;
      if(key&&text.includes(key))return 50;
      if(plan.lesson&&!['slides','resume','weekly','ask','poster','video'].includes(plan.lesson)&&t.scenes.includes(plan.scene))return 30;
      return !key&&(market||free||plan.cost)?10:0;
    };
    return items.map(t=>[t,score(t)]).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]).map(([t])=>t);
  }
  function select(items,scene,group,search,day,selected=[]){
    const list=matchTools(items,scene,search).filter(t=>selected.every(tag=>tags(t).includes(tag)));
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
  return {scenes,tools,difficulty,groups,live,select,intent,compact,fee,tags,groupTags,lessonForTag,tagLessons};
})();
