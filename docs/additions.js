'use strict';
// 独立收录应用，不将官网入口视作已核对的福利。
const Additions=(()=>{
  const rows=[
    ["wpsai","https://ai.wps.cn/","WPS AI","国内","3","表格分析","数据图表","检查表格异常，把数字变成汇报图表","weekly","桌面端 中文界面","需要汇总数据的办公用户","从一张脱敏的收支表开始。","找出空行和重复项，再按月份汇总收入与支出。","复算合计并标明单位。","AI 权益与办公软件会员可能不同，请在使用前查看剩余次数","Excel 公式 WPS","sheet"],
    ["tingwu","https://tingwu.aliyun.com/","通义听悟","国内","3 5 6","语音转写","会议纪要","把会议录音整理为文字与行动清单","weekly","网页端 中文界面","需要整理讨论的同学和同事","选一段已获同意的练习录音。","把讨论按发言人整理，列出已确认的结论和待办。","对照原声复查人名、数字和时间。","时长与转写限制以账户为准，先征得录音参与者同意","音频转文字 录音转文字 听写","meeting"],
    ["immerse","https://immersivetranslate.com/zh-Hans/","沉浸式翻译","海外","5 11","双语翻译","原文对照","在外文网页和 PDF 中对照阅读译文","study","浏览器插件 手机端 中文界面","外文资料读者","安装扩展，打开一篇公开文章。","切换到双语对照，摘录一段原文和对应译文。","核对否定词和专有名词。","扫描版 PDF 等高级功能需核对 Pro 权限","翻译英文 论文翻译","translate"],
    ["picwish","https://picwish.cn/","佐糖","国内","1 10","图片抠图","商品换底","把商品照片换成统一白底，方便上架","shop","网页端 中文界面 无需下载","小店店主和设计新手","选择一张有权使用的商品照。","去掉背景，换成白底并保留商品边缘。","放大查看透明边缘和反光区域。","高清下载、批量额度和使用授权请在导出前确认","抠图 换背景 PicWish","goodsphoto"],
    ["photopea","https://www.photopea.com/","Photopea","海外","1 10","图片编辑","图层处理","在浏览器分层修改海报或 PSD 文件","poster","网页端 无需下载 本地处理","需要临时修改设计稿的人","在浏览器打开一份练习图片副本。","新增文字图层，输入活动时间，保留原图。","另存分层文件和预览图，分别打开确认。","普通编辑在设备上处理，外部服务另计，复杂图层会占用较多内存","修图 PSD 在线PS","cover"],
    ["xmind","https://xmind.cn/","Xmind","国内","5 3","思维导图","知识梳理","把一章笔记拆成有层级的知识地图","study","网页端 桌面端 中文界面","需要梳理重点的学生","用章节标题建立中心主题。","按概念、例子、疑问分三支，每支写两个关键词。","收起分支，用标题复述要点。","注意高级主题、导出格式及水印限制","脑图 导图","mindmap"],
    ["processon","https://www.processon.com/","ProcessOn","国内","3 9","流程图","在线协作","把跨部门审批步骤画成一张流程图","flow","网页端 中文界面 无需下载","需要讲清流程的团队","在空白画布放入起点和终点。","画出提交、审核、通过或退回，补上重提路径。","逐条走通通过和退回两种情况。","核对私有文件数量和共享权限","画流程图 导图","process"],
    ["editor135","https://www.135editor.com/","135编辑器","国内","7 0","公众号排版","图文样式","把公众号长文排成手机易读的段落","social","网页端 中文界面 无需下载","公众号新手","粘贴自己的纯文字草稿。","按导语、正文、结尾统一字号和段间距。","用手机预览标题、换行和配图。","付费样式、素材授权和平台同步条件需单独确认","微信排版 微信公众号","article"],
    ["xiumi","https://xiumi.us/","秀米","国内","7 1","公众号排版","H5 设计","把活动信息排成邀请页与微信推文","social","网页端 中文界面 无需下载","活动与社群运营者","整理活动标题、时间和地点。","做一页读书会邀请，把报名方式放在页面末尾。","检查手机显示和链接目标。","留意素材权限、作品存储和发布限制","H5 邀请函","invite"],
    ["heygen","https://www.heygen.com/","HeyGen","海外","2 7","数字人","口播视频","把简短讲稿做成虚拟讲解视频","video","网页端 无需下载","短视频讲解者","选择平台允许使用的演示角色。","用三句话介绍读书会，先试听一小段。","检查读音、字幕和肖像授权。","先核对生成时长、导出水印和授权，入口可能受地区限制","虚拟人 英文口播","voice"],
    ["audacity","https://www.audacityteam.org/","Audacity","海外","6 2","音频剪辑","录音降噪","剪掉口播空白并调整音量和底噪","sound","桌面端 本地处理 无需注册 无需 API Key","播客与视频创作者","安装桌面版，导入自己录的音频副本。","剪去开头空白，用一段环境声试做轻度降噪。","对比处理前后，确认人声没有失真。","开源桌面编辑器，外部插件和素材另查授权","播客 音频编辑","podcast"],
    ["elicit","https://elicit.com/","Elicit","海外","5 11","文献检索","论文对照","按研究问题整理多篇论文的方法和样本","study","网页端 无需下载","准备综述的研究者","提出一个范围明确的研究问题。","比较分散练习与集中练习，列出各研究的样本规模和测量方式。","回到原文核对研究设计和结论。","高级筛选和提取数量可能受套餐限制","科研 论文检索","literature"],
    ["consensus","https://consensus.app/","Consensus","海外","11 5","文献检索","证据归纳","从研究问题出发查看相关论文与不同结论","sources","网页端 无需下载","需要追溯论据的读者","输入一个可以检验的问题。","间隔学习能否提高单词记忆？按实验对象和时长比较论文。","确认结论适用范围和原文出处。","检索与深度分析次数可能不同，摘要需回原文复核","科研 搜论文","literature"],
    ["excalidraw","https://excalidraw.com/","Excalidraw","海外","1 3 4","在线白板","手绘草图","用简单方框画出页面结构和操作路径","code","网页端 无需下载 无需注册","产品设计与开发新手","打开空白画布，先画三个矩形。","画一个待办页，用箭头连接输入、勾选和筛选。","导出预览图，检查箭头方向。","基础画板与付费协作空间有区别，分享前检查权限","原型图 草图","wireframe"],
    ["designkit","https://www.designkit.com/","Designkit","海外","1 10 7","商品设计","营销素材","用商品照片制作多个尺寸的推广图","shop","网页端 无需下载","电商内容制作者","准备有使用权的商品图和规格。","同一款杯子制作方形主图与竖版详情图，保留刻度细节。","对照实物核实颜色和尺寸。","生成额度、导出清晰度及商业使用权需分开确认","电商设计 商品图","goodsphoto"],
    ["pdf24","https://tools.pdf24.org/zh/","PDF24 Tools","海外","3 5","PDF 处理","合并拆分","按指定顺序合并 PDF，拆出需要的页面","study","网页端 无需下载 无需注册 中文界面","处理非敏感文档的人","在官网选择合并或拆分工具。","把公开练习资料的封面排在正文前面，导出合并文件。","核对总页数和页面次序。","在线处理会上传文件，敏感材料建议用本站本地工具","PDF 合并 拆分 压缩","outline"],
    ["ilovepdf","https://www.ilovepdf.com/zh-cn","iLovePDF","海外","3 5","PDF 处理","文档转换","将练习 PDF 转为方便继续编辑的文档","study","网页端 无需下载 中文界面","经常处理文档的用户","选择需要的转换类型。","将一页公开表格转为可编辑文档并复查列宽。","检查特殊符号、合并单元格和分页。","在线转换会上传文件，注意大小、批次和扫描识别限制","转换Word PDF转Word","outline"],
    ["obsidian","https://obsidian.md/","Obsidian","海外","5 8 0","知识库","双向链接","把读书笔记用链接连接成个人知识库","knowledge","桌面端 手机端 本地处理 无需注册 无需 API Key","整理长期笔记的人","在本机新建空白笔记库。","给两条笔记添加双向关联，记录每条观点的来源。","打开反向链接，核对来源是否可追溯。","本地基础笔记和付费同步、发布服务分别计费","Markdown 笔记","notes"]
  ];
  // 费用按公开说明人工核对，和自动检测的入口状态分开。未明确的额度不参与免费筛选。
  const pricing={
    wpsai:['需 AI 权益','体验需登录有 AI 权益的账号','https://ai.wps.cn/landing'],
    immerse:['有免费版','标准非扫描 PDF 可免费翻译','https://immersivetranslate.com/zh-Hans/docs/features/pdf/'],
    photopea:['有免费版','可免费使用浏览器图片编辑器'],
    xmind:['有免费版','基础导图有免费版，无水印导出另查套餐','https://xmind.cn/pricing/'],
    processon:['有免费版','免费版限制部分导出格式和清晰度','https://www.processon.com/upgrade?pos=1_1'],
    heygen:['有免费版','免费方案有水印和时长限制','https://www.heygen.com/pricing'],
    audacity:['开源免费','免费开源音频编辑器'],
    elicit:['有免费版','基础检索免费，深度报告有用量限制','https://elicit.com/pricing'],
    consensus:['有免费版','有免费方案，进阶检索受套餐限制','https://help.consensus.app/en/articles/10087865-subscription-plans'],
    excalidraw:['开源免费','社区版开源，付费协作服务另计','https://github.com/excalidraw/excalidraw'],
    pdf24:['有免费版','官网提供免费的 PDF 处理工具'],
    ilovepdf:['有免费版','基础版免费，处理量有限','https://www.ilovepdf.com/zh-cn/pricing'],
    obsidian:['有免费版','基础笔记免费，官方同步等增值功能另计','https://obsidian.md/pricing']
  };
  const tools=rows.map(([id,url,name,market,scene,ability,feature,outcome,lesson,ways,audience,first,example,check,limits,tags,template])=>{
    const access=ways.match(/无需 API Key|\S+/g);
    const d={id,url,name,market,intro:outcome,kind:'应用',added:Date.parse('2026-12-18T00:00:00+08:00'),steps:[first,example,check],limits,tags,
      audience,category:scene[0]==='1'?'创意设计':'办公效率',directory:true,benefit:'请查看官网当日说明',cost:'费用按官网规则',mark:name.slice(0,2),
      brand:!['immerse','heygen','elicit'].includes(id)};
    if(id==='obsidian'||id==='photopea'){
      access.push('软件可商用');
      d.termsURL=id==='obsidian'?'https://obsidian.md/license':'https://www.photopea.com/privacy.html';
      d.limits+='。仅指软件的使用许可，素材、字体和第三方内容须单独核对';
    }
    if(id==='xmind')access.push('无水印导出需升级');
    if(id==='heygen')access.push('免费版有水印');
    if(pricing[id]){
      const [kind,benefit,source=url]=pricing[id];
      Object.assign(d,{kind,benefit,source,check:'matched',checked:Date.parse('2026-12-18T09:00:00+08:00')});
    }
    return {id,d,ability,feature,outcome,lesson,template,access,scenes:scene.split(' ').map(Number),level:['photopea','audacity','obsidian','immerse'].includes(id)?1:0,
      use:ability+' · '+feature,example,notes:[audience,outcome,limits,check]};
  });
  return {tools};
})();
