'use strict';
// 与原有 42 项分开维护，旧版状态文件和离线分享包的结构保持不变。
const Mainland=(()=>{
  const reviewed=Date.parse('2026-12-17T12:07:00+08:00');
  const products=[
    {
      id:'deepseekchat',name:'DeepSeek',icon:'deepseek',category:'通用助手',intro:'日常问答、写作和文件提取',
      url:'https://chat.deepseek.com/',source:'https://www.deepseek.com/zh/download/',
      benefit:'官方客户端可免费对话',cycle:'按服务限制',audience:'个人用户',tags:'深度求索 聊天 总结 网页',
      limits:'免费说明适用于个人客户端。网页功能以登录后显示为准，开发者接口单独计费。',
      steps:['打开对话页，或从官方规则页下载手机应用。','输入问题，再补充用途和字数，让它改写第一版回答。']
    },
    {
      id:'metaso',name:'秘塔 AI 搜索',mark:'秘',category:'通用助手',intro:'搜索资料，回到原文核对出处',
      url:'https://metaso.cn/',benefit:'手机端可扫码免费使用',cycle:'按功能限额',audience:'手机用户',tags:'秘塔AI搜索 学术 联网 查资料',
      limits:'官网提供手机端免费入口。深度研究、文件处理和开发者接口的限制需另查，不保证全部免费。',
      steps:['在官网输入具体问题，手机用户也可从官方入口打开移动端。','打开引用链接，对照作者、发布日期和原文。']
    },
    {
      id:'jimeng',name:'即梦 AI',category:'创意设计',intro:'用文字生成图片和短视频',
      url:'https://jimeng.jianying.com/',benefit:'每日登录可获免费积分',cycle:'每日刷新',tags:'即梦AI 生图 文生图 视频生成 海报',
      limits:'登录后查看当日赠送和有效期。不同模型、尺寸和时长消耗不同，部分功能需会员或额外积分。',
      steps:['登录即梦，先查看积分余额和当天的赠送记录。','选择图片或视频，输入画面描述。确认预估消耗后再生成。']
    },
    {
      id:'canvacn',name:'Canva 可画',mark:'C',category:'创意设计',intro:'套用模板做海报、封面和演示稿',
      url:'https://www.canva.cn/',source:'https://www.canva.cn/pricing/',benefit:'免费版可限量使用 AI 设计',cycle:'按功能限额',
      audience:'可画中国版用户',tags:'海报 设计 小红书 PPT Canva可画',appStore:'https://apps.apple.com/cn/app/id897446215',
      limits:'适用中国版。高级素材、部分导出选项及超额生成可能收费，商用前请检查每项素材的许可。',
      steps:['选免费版，搜索「海报」或「演示文稿」，选一个免费模板。','换上自己的标题和图片，下载前查看是否混入付费元素。']
    },
    {
      id:'jianying',name:'剪映',category:'创意设计',intro:'剪短视频、配字幕和音乐',
      url:'https://www.jianying.com/web/mobile_portal',benefit:'可免费使用基础剪辑工具',cycle:'功能另计',tags:'剪视频 剪辑 字幕 剪映专业版',
      audience:'手机或电脑用户',cost:'基础剪辑免费',
      limits:'基础剪辑和会员素材分开。智能字幕、特效及导出选项可能收费，用短素材试导出后再做整条视频。',
      steps:['从官网选择手机或电脑版本，导入自己拍摄的素材。','先剪掉开头和结尾的空白，预览后检查导出页的收费提示。']
    },
    {
      id:'klingcn',name:'可灵 AI',category:'创意设计',intro:'将文字或照片变成视频',
      url:'https://klingai.kuaishou.com/',source:'https://apps.apple.com/cn/app/id6670396916',sourceLabel:'查看国区应用商店',
      benefit:'国区 iPhone / iPad 版免费下载',cycle:'功能另计',kind:'免费安装',audience:'国区苹果设备用户',tags:'可灵AI 图片 视频 快手 Kling',
      limits:'含应用内购买。免费下载不代表生成免费，先看账号的灵感值、模型单价和导出限制。',
      steps:['从官网进入，或打开下方国区应用商店查看下载页。','选一张有使用权的照片，输入动作描述，确认消耗后再生成。']
    },
    {
      id:'aippt',name:'AiPPT',mark:'P',category:'办公效率',intro:'输入主题，生成演示稿大纲和初稿',
      url:'https://www.aippt.cn/',source:'https://www.aippt.cn/help/ai-agreement',benefit:'新账号有免费体验次数',cycle:'初次体验',kind:'免费试用',newUser:true,
      tags:'PPT 幻灯片 演示文稿',audience:'新账号',
      limits:'次数以账号显示为准。生成、模板使用、下载和导出可能分别收费，先确认能否导出所需格式。',
      steps:['登录后查看剩余体验次数，输入汇报主题和听众。','先修改大纲再生成，导出前确认格式与费用。']
    },
    {
      id:'ima',name:'腾讯 ima',mark:'ima',category:'办公效率',intro:'把自己的文件整理成可提问的知识库',
      url:'https://ima.qq.com/',source:'https://apps.apple.com/cn/app/id6737188438',sourceLabel:'查看国区应用商店',
      benefit:'国区 iPhone 版免费下载',cycle:'功能另计',kind:'免费安装',tags:'腾讯ima 笔记 总结 知识库 阅读',
      limits:'应用内含付费项目。知识库容量、问答次数和其他设备权益以账号为准。只上传有权限的非敏感资料。',
      steps:['打开官网，选择适合的客户端，新建一个知识库。','加入一篇公开文章，提问时指定只根据该文章回答。']
    },
    {
      id:'comate',name:'文心快码',category:'编程开发',intro:'百度编程助手，补全和解释代码',
      url:'https://comate.baidu.com/zh',benefit:'提供个人免费使用入口',cycle:'按功能限额',tags:'百度 Baidu Comate 代码 编程 插件',
      limits:'个人版与企业版权益不同。模型、请求次数和编辑器支持情况以当前版本为准。',
      steps:['在官网选择个人入口，按自己的编程软件选择安装方式。','打开练习文件，选一小段代码，请助手解释每一行。']
    },
    {
      id:'feishu',name:'飞书多维表格',mark:'飞',category:'办公效率',intro:'用表格自动提醒和跟进任务',
      url:'https://www.feishu.cn/product/base',source:'https://www.feishu.cn/hc/zh-CN/articles/949255360693',
      benefit:'基础免费版有自动化运行额度',cycle:'每月刷新',tags:'飞书 自动化 工作流 低代码',audience:'基础版团队',
      limits:'工作流和自动化共用运行额度，按团队版本和权限提供。官网按世界时月初恢复，折合北京时间每月 1 日早上 8 点。AI 功能另计。',
      steps:['新建多维表格，添加任务名称、负责人和截止日期。','在自动化中设定到期提醒，先用自己的测试记录检查效果。']
    }
  ].map(d=>({market:'国内',kind:'免费额度',action:'去官网',added:reviewed,checked:reviewed,...d}));
  function refresh(report,now){
    for(const d of products){
      const row=report?.rows?.find(r=>r.id===d.id);
      const ok=row&&Number.isSafeInteger(report.at)&&report.at>=reviewed&&report.at<=now+600000&&
        ['matched','network','format','conflict'].includes(row.state)&&Number.isSafeInteger(row.confirmed)&&
        row.confirmed>=reviewed&&row.confirmed<=report.at&&(row.state!=='matched'||row.confirmed===report.at);
      d.checked=ok?row.confirmed:reviewed;
      d.confirmed=ctime(d.checked);
      d.check=now-d.checked>ageLimit?'stale':ok?row.state:'matched';
    }
  }
  return {products,refresh};
})();
