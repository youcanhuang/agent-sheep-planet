// 手动核对日期。修改某项福利时，请同时检查领取入口、条件与规则链接。
const checkedOn = '2026-12-15';
const deals = [
  {
    id:'manus', name:'Manus', category:'通用助手', market:'海外', kind:'免费额度',
    intro:'通用 AI 智能体', benefit:'每天免费领取 300 积分', cycle:'每日刷新',
    limits:'免费版积分适合简单问答。同时可执行 1 个任务，可设置 2 个定时任务。不同任务消耗的积分不同。',
    steps:['打开 Manus，登录个人账号。','选择 Free 免费版，在账户中查看当天的可用积分。'],
    url:'https://manus.im/', source:'https://help.manus.im/en/articles/11711111-what-is-the-current-membership-pricing-for-manus'
  },
  {
    id:'trae', name:'TRAE 国内版', category:'编程开发', market:'国内', kind:'免费额度',
    intro:'字节跳动 AI 编程工具', benefit:'每月赠送 500 积分', cycle:'每月刷新',
    limits:'适用于国内版个人免费套餐。积分按任务消耗，免费版最多同时运行 2 个云端任务。',
    steps:['打开国内版官网，进入「定价」，在「免费 Free」下选择「免费使用」。','按提示下载并登录，在账户中查看当月积分。'],
    url:'https://www.trae.cn/',source:'https://www.trae.cn/pricing'
  },
  {
    id:'githubcopilot', name:'GitHub Copilot', category:'编程开发', market:'海外', kind:'免费额度',
    intro:'代码补全与编程助手', benefit:'每月 2,000 次代码补全', cycle:'每月刷新',
    limits:'适用于个人 Free 套餐，无需信用卡。这里统计的是代码补全次数，聊天和智能体任务另有使用限制。',
    steps:['登录 GitHub，在个人套餐 Free 栏点 Get started。','在 VS Code 等编辑器中启用 Copilot，用同一账号登录。'],
    url:'https://github.com/features/copilot/plans'
  },
  {
    id:'claude', name:'Claude', category:'通用助手', market:'海外', kind:'免费额度',
    intro:'Anthropic 智能助手', benefit:'免费联网搜索、写作和运行代码', cycle:'分时限额',
    limits:'每 5 小时和每周都有用量限制。可发送的消息数会随模型、对话长度和附件大小变化。这里指 Claude 对话产品。',
    steps:['在支持的地区打开 Claude 并登录。','使用 Free 套餐发起对话，遇到限制时查看页面提示的恢复时间。'],
    url:'https://claude.ai/', source:'https://claude.com/pricing'
  },
  {
    id:'qoder', name:'Qoder CN', category:'编程开发', market:'国内', kind:'免费试用',
    intro:'阿里云智能编程助手', benefit:'Pro 试用 14 天，含 300 积分', cycle:'试用 14 天',
    limits:'个人体验版包含两周 Pro 试用和 300 Credits（积分）。代码补全也有次数限制，是否可试用以登录后的账户为准。',
    steps:['前往 Qoder 国内官网，下载并登录客户端。','打开个人套餐页，确认体验版和试用到期时间。'],
    url:'https://qoder.cn/', source:'https://help.aliyun.com/zh/lingma/billing-description', tags:'通义灵码 阿里巴巴 两周'
  },
  {
    id:'lovable', name:'Lovable', category:'编程开发', market:'海外', kind:'学生优惠',
    intro:'用自然语言搭建网站和应用', benefit:'学生专享 Pro 月付五折', cycle:'最长 12 个月',
    limits:'需验证在读身份。五折适用于每月 100 积分的 Pro 月付方案，最长 12 个月。这是付费折扣，请核对续费价格和日期。',
    steps:['用学校邮箱登录，点击 Get the student discount。','验证学生身份，检查结算页的套餐和折扣，确认需要后再订阅。'],
    url:'https://lovable.dev/students', tags:'大学生 教育 50% 半价 5折'
  },
  {
    id:'codex', name:'OpenAI Codex', category:'编程开发', market:'海外', kind:'免费额度',
    intro:'OpenAI 编程智能体', benefit:'ChatGPT 免费账号可用 Codex', cycle:'动态限额',
    limits:'免费套餐的额度随账号和任务变化，不含 Codex Cloud 云端任务。使用 API 密钥的费用单独计算。',
    steps:['前往 Codex 官网，选择适合电脑的客户端或编辑器插件。','使用 ChatGPT 账号登录，确认使用的是 Free 套餐。'],
    url:'https://openai.com/codex/', source:'https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan'
  },
  {
    id:'workbuddy', name:'WorkBuddy', category:'办公效率', market:'国内', kind:'免费额度',
    intro:'腾讯桌面办公智能体', benefit:'体验版每月 500 积分', cycle:'每月刷新',
    limits:'WorkBuddy 和 WorkBuddy Code 在同一账号下共用积分。付费会员不会再额外获得体验版的 500 积分。',
    steps:['从官网选择对应系统的客户端，安装后登录。','查看体验版积分，输入文件整理或表格分析任务。'],
    url:'https://www.workbuddy.cn/app-download/', source:'https://www.workbuddy.cn/docs/workbuddy/Pricing', tags:'CodeBuddy 自动化'
  },
  {
    id:'runway', name:'Runway', category:'创意设计', market:'海外', kind:'免费额度',
    intro:'AI 视频与图片创作', benefit:'注册赠送 125 积分', cycle:'一次性赠送',
    limits:'Free 套餐提供一次性积分，不会每月补发。可用模型和导出功能以免费套餐为准。',
    steps:['在 Free 套餐下点击 Start Free 并注册。','创建项目，生成前查看所选模型的积分消耗。'],
    url:'https://runway.com/pricing'
  },
  {
    id:'tencentcloud', name:'腾讯云智能体开发平台', category:'智能体搭建', market:'国内', kind:'免费额度',
    intro:'创建智能体与知识库', benefit:'体验版每月 15,000 PU', cycle:'每月刷新',
    limits:'需实名认证的主账号首次开通并手动领取。PU 是平台的资源计量单位，当月未用完的额度不累计。其他云服务可能另行收费。',
    steps:['在产品页点「立即体验」，根据系统引导领取 0 元体验版。','在「平台管理」的「计费资源」中确认套餐与剩余额度。'],
    url:'https://cloud.tencent.com/product/adp', source:'https://cloud.tencent.com/document/product/1759/139268',tags:'腾讯云 ADP 工作流'
  },
  {
    id:'kiro', name:'Kiro', category:'编程开发', market:'海外', kind:'免费额度',
    intro:'支持规格文档的编程智能体', benefit:'免费版每月 50 积分', cycle:'每月刷新',
    limits:'Kiro Free 仅支持部分模型。积分根据任务消耗，50 积分对应的请求数会变化。',
    steps:['从 Kiro 官网下载并登录。','保留 Kiro Free 套餐，在用量页面查看积分。'],
    url:'https://kiro.dev/pricing/',tags:'AWS 亚马逊'
  },
  {
    id:'notion', name:'Notion AI', category:'办公效率', market:'海外', kind:'免费试用',
    intro:'笔记整理与文档写作', benefit:'免费试用 AI 写作与总结', cycle:'限量试用',
    limits:'试用量有限，官方没有承诺固定的免费次数。用完后，继续使用相关功能需要升级工作区。',
    steps:['登录 Notion，在工作区打开文档。','选择一段内容并调用 AI，确认试用提示后再生成。'],
    url:'https://www.notion.com/product/ai',source:'https://www.notion.com/help/complimentary-ai-responses'
  },
  {
    id:'n8n', name:'n8n Cloud', category:'智能体搭建', market:'海外', kind:'免费试用',
    intro:'自动化工作流与 AI 智能体', benefit:'Pro 试用期可运行 1,000 次', cycle:'试用 14 天',
    limits:'云端试用期为 14 天，工作流最多执行 1,000 次，计算资源按 Starter 规格提供。外接的付费模型可能另行计费。',
    steps:['在 n8n 官网选择 Start free trial，创建云端工作区。','确认试用结束日，在到期前导出需要保留的工作流。'],
    url:'https://n8n.io/pricing/',source:'https://docs.n8n.io/manage-cloud/cloud-free-trial/', tags:'自动化 workflow'
  },
  {
    id:'perplexity', name:'Perplexity', category:'通用助手', market:'海外', kind:'免费额度',
    intro:'AI 搜索与资料研究', benefit:'免费基础搜索，附少量 Pro 搜索', cycle:'动态限额',
    limits:'Standard 免费版支持基础搜索。专业搜索和文件上传次数有限，系统自动选择模型。',
    steps:['打开 Perplexity，登录并保留 Standard 免费版。','输入问题进行搜索，查看专业搜索的剩余额度。'],
    url:'https://www.perplexity.ai/',source:'https://www.perplexity.ai/help-center/en/articles/11187416-which-perplexity-subscription-plan-is-right-for-you'
  },
  {
    id:'suno', name:'Suno', category:'创意设计', market:'海外', kind:'免费额度',
    intro:'AI 歌曲与音乐生成', benefit:'每天 50 点歌曲创作额度', cycle:'每日刷新',
    limits:'仅适用于免费模型和标准功能。免费版生成的歌曲不含商业使用权。',
    steps:['在 Free 套餐下选择 Join Suno for free。','登录后打开 Create，查看当天可用的歌曲积分。'],
    url:'https://suno.com/pricing', tags:'作曲 音频 积分'
  },
  {
    id:'bailian', name:'阿里云百炼', category:'智能体搭建', market:'国内', kind:'免费试用',
    intro:'模型调用与智能体应用开发', benefit:'新用户享 90 天模型免费额度', cycle:'有效期 90 天',
    limits:'仅限华北 2（北京）符合条件的模型。额度因模型而异，有效期从开通、模型发布或申请获批中最晚的日期算起。用完或过期后继续调用可能扣费。',
    steps:['阅读官方规则并完成实名认证，点击「免费体验」。首次开通后系统自动发放额度。','在北京地域确认模型剩余额度，先开启「免费额度用完即停」再调用，避免额外费用。'],
    url:'https://www.aliyun.com/product/bailian',source:'https://help.aliyun.com/zh/model-studio/new-free-quota', tags:'API 新人 阿里云 千问'
  },
  {
    id:'openai', name:'ChatGPT', category:'通用助手', market:'海外', kind:'免费额度',
    intro:'OpenAI 对话助手', benefit:'免费上传文件、分析和生成图片', cycle:'动态限额',
    limits:'免费版的对话、文件上传、分析和图片生成都有使用限制。具体额度与恢复时间请查看账户提示。',
    steps:['在支持的地区打开 ChatGPT 并登录。','保留 Free 套餐，在输入框添加文件或提出绘图需求。'],
    url:'https://chatgpt.com/',source:'https://help.openai.com/en/articles/9275245-chatgpt-free-tier-faq'
  },
  {
    id:'make', name:'Make', category:'智能体搭建', market:'海外', kind:'免费额度',
    intro:'可视化自动化工作流', benefit:'免费版每月 1,000 积分', cycle:'每月刷新',
    limits:'积分用于工作流操作，每次运行可能消耗多个积分。连接第三方模型时，请另查对方收费规则。',
    steps:['在 Free 套餐点击 Get started，创建账户。','新建工作流，试运行后查看已用积分。'],
    url:'https://www.make.com/pricing', tags:'自动化 无代码'
  },
  {
    id:'elevenlabs', name:'ElevenLabs', category:'创意设计', market:'海外', kind:'免费额度',
    intro:'AI 配音与语音生成', benefit:'每月 10,000 语音积分', cycle:'每月刷新',
    limits:'不同语音模型的积分消耗不同。免费版不含商业授权，请在发布前查看使用规则。',
    steps:['在 Free 套餐下点击 Build for free，注册或登录。','打开文字转语音，选择可用模型并检查积分。'],
    url:'https://elevenlabs.io/pricing',tags:'声音 音频 文字转语音'
  },
  {
    id:'qwen', name:'通义智文', category:'办公效率', market:'国内', kind:'免费额度',
    intro:'阿里云 AI 阅读助手', benefit:'免费阅读论文和提取文档要点', cycle:'按功能限额',
    limits:'支持论文、图书、文档和网页阅读。文件大小、支持格式及用量以工具页面显示为准。',
    steps:['打开通义智文，点击「访问新版」或「立即参与」并登录。','选择可公开的文档，尝试提取要点或针对内容提问。'],
    url:'https://www.tongyi.com/zhiwen'
  },
  {
    id:'grok', name:'Grok Build', category:'编程开发', market:'海外', kind:'免费额度',
    intro:'原 Cursor 编程智能体', benefit:'免费版含限量编程请求', cycle:'动态限额',
    limits:'Free 方案提供有限的 Grok Build 智能体请求。第三方模型可能单独计费，使用前请确认模型和价格。',
    steps:['在官网选择个人 Free 方案并登录。','找到 Grok Build，确认有剩余免费额度再提交编程任务。'],
    url:'https://grok.com/pricing',tags:'xAI Cursor'
  },
  {
    "id": "kimi",
    "name": "Kimi Work",
    "category": "办公效率",
    "market": "国内",
    "kind": "免费试用",
    "intro": "月之暗面桌面智能体",
    "benefit": "新人试用，可设 2 个定时任务",
    "cycle": "限量试用",
    "limits": "免费账号可在 Mac 或 Windows 使用。新用户有少量体验额度，最多可设 2 个定时任务。任务仍会消耗额度。",
    "steps": [
      "从 Kimi 官网进入 Kimi Work，选择电脑系统并安装。",
      "登录免费账号，确认可用额度，再试一次文件整理任务。"
    ],
    "url": "https://www.kimi.com/",
    "tags": "Kimi Agent 智能助手 文件 办公自动化",
    "newUser": true,
    "source": "https://www.kimi.com/resources/kimi-work-introduction"
  },
  {
    "id": "genspark",
    "name": "Genspark",
    "category": "通用助手",
    "market": "海外",
    "kind": "免费额度",
    "intro": "多步骤研究与演示文稿",
    "benefit": "每天 100 积分，有累计上限",
    "cycle": "每日刷新",
    "limits": "免费账号有累计赠送上限，达到后不再每日补充。运行 Super Agent 需要一定余额。免费账户不能下载或导出文件。",
    "steps": [
      "进入官网并使用 Free 套餐。",
      "查看积分余额，再打开 Super Agent 完成搜索或整理任务。"
    ],
    "url": "https://www.genspark.ai/",
    "tags": "Super Agent PPT 搜索",
    "amountText": "100",
    "source": "https://www.genspark.ai/helpcenter/credits-guide"
  },
  {
    "id": "antigravity",
    "name": "Google Antigravity",
    "category": "编程开发",
    "market": "海外",
    "kind": "免费额度",
    "intro": "Google 智能编程工作区",
    "benefit": "个人免费版每周补充额度",
    "cycle": "每周刷新",
    "limits": "个人基础方案无需订阅。官方给出刷新周期，可完成的任务数取决于模型和工作量。",
    "steps": [
      "在定价页找到个人免费方案，选择 Get started。",
      "登录 Google 账号，在使用页面查看剩余额度和刷新时间。"
    ],
    "url": "https://antigravity.google/pricing/",
    "tags": "谷歌 反重力 Gemini CLI Code Assist"
  },
  {
    "id": "opencode",
    "name": "OpenCode",
    "category": "编程开发",
    "market": "海外",
    "kind": "开源免费",
    "intro": "开源编程助手",
    "benefit": "内置免费模型，无需注册",
    "cycle": "按模型限额",
    "limits": "仅标明免费的模型适用。接入其他模型或自己的密钥时，按对应服务商的规则收费。",
    "steps": [
      "从官网选择适合电脑的版本。",
      "在模型选择器中找免费模型，先用小任务体验。"
    ],
    "url": "https://opencode.ai/",
    "tags": "Open Code 终端 CLI"
  },
  {
    "id": "gemini",
    "name": "Gemini",
    "category": "通用助手",
    "market": "海外",
    "kind": "免费额度",
    "intro": "Google 深度研究助手",
    "benefit": "免费账号可用深度研究",
    "cycle": "动态限额",
    "limits": "未订阅 Google AI 方案也可以使用 Deep Research。研究任务消耗较高，高峰时可能暂时不可用，账号和地区也会影响功能。",
    "steps": [
      "登录 Gemini，在工具菜单中选 Deep Research。",
      "输入研究问题，阅读计划和额度提示，再启动研究。"
    ],
    "url": "https://gemini.google.com/",
    "tags": "谷歌 Deep Research",
    "source": "https://support.google.com/gemini/answer/16275805?hl=zh-Hans"
  },
  {
    "id": "notebooklm",
    "name": "NotebookLM",
    "category": "办公效率",
    "market": "海外",
    "kind": "免费额度",
    "intro": "Google 个人资料库",
    "benefit": "每本笔记可加 50 个资料来源",
    "cycle": "免费版上限",
    "limits": "免费方案适用于符合条件的 Google 账号。这里统计每本笔记中的外部资料，笔记来源另算。音频、对话和生成报告另有限额。",
    "steps": [
      "打开 NotebookLM 并登录 Google 账号。",
      "新建笔记本，添加一份有权使用的资料，按来源提问。"
    ],
    "url": "https://notebooklm.google.com/",
    "tags": "Gemini Notebook 谷歌 知识库 学习",
    "amountText": "50",
    "source": "https://support.google.com/gemininotebook/answer/16213268?hl=zh-Hans"
  },
  {
    "id": "junie",
    "name": "Junie Lite",
    "category": "编程开发",
    "market": "海外",
    "kind": "免费额度",
    "intro": "JetBrains 编程智能体",
    "benefit": "登录即可使用免费基础模型",
    "cycle": "动态限额",
    "limits": "JetBrains 免费账号也可用 Lite。当前未公布固定次数，模型容量用尽时请求可能暂停。切换其他模型前请核对费用。",
    "steps": [
      "进入 Junie 官网，选择支持的开发工具。",
      "登录 JetBrains 账号并选 Junie Lite。"
    ],
    "url": "https://junie.jetbrains.com/",
    "tags": "IDE JetBrains AI",
    "source": "https://junie.jetbrains.com/docs/junie-lite.html"
  },
  {
    "id": "gamma",
    "name": "Gamma",
    "category": "办公效率",
    "market": "海外",
    "kind": "免费额度",
    "intro": "AI 演示文稿与网页",
    "benefit": "新用户获 400 积分",
    "cycle": "一次性赠送",
    "limits": "免费版的初始积分用完后不会自动补充。每次生成、修改内容前，先确认积分消耗。",
    "steps": [
      "选择 Free 方案注册账号。",
      "在工作区查看余额，输入提纲生成一份演示文稿。"
    ],
    "url": "https://gamma.app/pricing",
    "tags": "PPT 幻灯片",
    "newUser": true,
    "amountText": "400",
    "source": "https://help.gamma.app/en/articles/7834324-how-do-credits-work-in-gamma"
  },
  {
    "id": "doubao",
    "name": "豆包",
    "category": "通用助手",
    "market": "国内",
    "kind": "免费安装",
    "intro": "字节跳动 AI 助手",
    "benefit": "iPhone 版可免费下载",
    "cycle": "功能另计",
    "limits": "中国区 App Store 将此应用列为免费下载。工作任务等功能是否收费、账号是否有赠送额度，请查看应用内提示。网页版权益可能不同。",
    "steps": [
      "从官网找到对应客户端，或点下方商店链接查看中国区应用。",
      "确认开发者和下载价格。使用「工作任务」前先查看消耗说明。"
    ],
    "url": "https://www.doubao.com/chat/",
    "tags": "豆包工作 智能体",
    "action": "去官网",
    "sourceLabel": "查看应用商店",
    "source": "https://apps.apple.com/cn/app/id6459478672"
  },
  {
    "id": "deepseek",
    "name": "DeepSeek Harness",
    "category": "通用助手",
    "market": "国内",
    "kind": "开源免费",
    "intro": "可扩展的桌面智能体",
    "benefit": "桌面预览版开放测试，源码公开",
    "cycle": "开放测试",
    "limits": "桌面工具可下载，项目按 MIT 许可开源。模型服务、外部插件和计算资源可能另外收费。只授予任务必需的文件权限。",
    "steps": [
      "从官网选择适配的 macOS 或 Windows 版本。",
      "按需启用插件和模型，先用一份非敏感文件测试。"
    ],
    "url": "https://www.deepseek.com/zh/harness/",
    "tags": "深度求索 Deep Seek 插件"
  },
  {
    "id": "qianwen",
    "name": "千问",
    "category": "通用助手",
    "market": "国内",
    "kind": "免费安装",
    "intro": "阿里 AI 助手",
    "benefit": "iPhone 版可免费下载",
    "cycle": "功能另计",
    "limits": "中国区 App Store 将此应用列为免费下载。定时任务等功能是否收费、账号是否有赠送额度，请查看应用内提示。网页版权益可能不同。",
    "steps": [
      "从官网找到对应客户端，或点下方商店链接查看中国区应用。",
      "确认开发者和下载价格。使用「定时任务」前先查看消耗说明。"
    ],
    "url": "https://www.qianwen.com/chat/",
    "tags": "Qwen 通义千问 阿里",
    "action": "去官网",
    "sourceLabel": "查看应用商店",
    "source": "https://apps.apple.com/cn/app/id6466733523"
  },
  {
    "id": "yuanbao",
    "name": "腾讯元宝",
    "category": "通用助手",
    "market": "国内",
    "kind": "免费安装",
    "intro": "搜索、创作与录音整理",
    "benefit": "iPhone 版可免费下载",
    "cycle": "功能另计",
    "limits": "中国区 App Store 将此应用列为免费下载。录音总结等功能是否收费、账号是否有赠送额度，请查看应用内提示。网页版权益可能不同。",
    "steps": [
      "从官网找到对应客户端，或点下方商店链接查看中国区应用。",
      "确认开发者和下载价格。使用「录音总结」前先查看消耗说明。"
    ],
    "url": "https://yuanbao.tencent.com/app",
    "tags": "Yuanbao 腾讯",
    "action": "去官网",
    "sourceLabel": "查看应用商店",
    "source": "https://apps.apple.com/cn/app/id6480446430"
  },
  {
    "id": "minimax",
    "name": "MiniMax Code",
    "category": "通用助手",
    "market": "国内",
    "kind": "免费安装",
    "intro": "多步骤任务与编程助手",
    "benefit": "iPhone 版可免费下载",
    "cycle": "功能另计",
    "limits": "中国区 App Store 将此应用列为免费下载。多步骤任务等功能是否收费、账号是否有赠送额度，请查看应用内提示。网页版权益可能不同。",
    "steps": [
      "从官网找到对应客户端，或点下方商店链接查看中国区应用。",
      "确认开发者和下载价格。使用「多步骤任务」前先查看消耗说明。"
    ],
    "url": "https://agent.minimax.cn/",
    "tags": "MiniMax Agent 海螺",
    "action": "去官网",
    "sourceLabel": "查看应用商店",
    "source": "https://apps.apple.com/cn/app/id6446482834"
  },
  {
    "id": "chatglm",
    "name": "智谱清言",
    "category": "通用助手",
    "market": "国内",
    "kind": "免费安装",
    "intro": "智谱多智能体协作",
    "benefit": "iPhone 版可免费下载",
    "cycle": "功能另计",
    "limits": "中国区 App Store 将此应用列为免费下载。自动规划等功能是否收费、账号是否有赠送额度，请查看应用内提示。网页版权益可能不同。",
    "steps": [
      "从官网找到对应客户端，或点下方商店链接查看中国区应用。",
      "确认开发者和下载价格。使用「自动规划」前先查看消耗说明。"
    ],
    "url": "https://chatglm.cn/",
    "tags": "AgentMore GLM ChatGLM",
    "action": "去官网",
    "sourceLabel": "查看应用商店",
    "source": "https://apps.apple.com/cn/app/id6450893458"
  },
  {
    "id": "openclaw",
    "name": "OpenClaw",
    "category": "通用助手",
    "market": "海外",
    "kind": "开源免费",
    "intro": "跨设备个人 AI 助手",
    "benefit": "MIT 许可，可在本机运行",
    "cycle": "自行部署",
    "limits": "软件可自行安装。在线模型、云服务器和第三方服务可能收费，本地模型也需要自己的计算资源。连接聊天工具前请检查授权范围。",
    "steps": [
      "打开项目主页，阅读官方入门指南。",
      "选择本地模型或核对所用模型的费用，按需连接消息渠道。"
    ],
    "url": "https://openclaw.ai/",
    "tags": "龙虾 小龙虾 自托管",
    "source": "https://github.com/openclaw/openclaw"
  },
  {
    "id": "hermesagent",
    "name": "Hermes Agent",
    "category": "通用助手",
    "market": "海外",
    "kind": "开源免费",
    "intro": "Nous Research 个人助手",
    "benefit": "MIT 许可，支持自行托管",
    "cycle": "自行部署",
    "limits": "软件可自行安装。在线模型、云服务器和第三方服务可能收费，本地模型也需要自己的计算资源。官方代管服务另有套餐。",
    "steps": [
      "打开项目仓库，阅读安装和系统要求。",
      "选择合适的模型提供方，先在测试目录使用。"
    ],
    "url": "https://github.com/NousResearch/hermes-agent",
    "tags": "爱马仕 自托管",
    "source": "https://hermesagent.com/"
  },
  {
    "id": "dify",
    "name": "Dify",
    "category": "智能体搭建",
    "market": "海外",
    "kind": "开源免费",
    "intro": "智能体与工作流搭建平台",
    "benefit": "社区版支持自行部署",
    "cycle": "自行部署",
    "limits": "个人可部署社区版。Dify 许可证对多租户服务等场景另有限制，商业使用请先查条款。模型调用与服务器费用另计。",
    "steps": [
      "在项目主页阅读部署说明，先检查电脑或服务器配置。",
      "按需配置模型与知识库，测试工作流前核对模型费用。"
    ],
    "url": "https://github.com/langgenius/dify",
    "tags": "知识库 自动化 自托管",
    "source": "https://github.com/langgenius/dify/blob/main/LICENSE"
  },
  {
    "id": "cline",
    "name": "Cline",
    "category": "编程开发",
    "market": "海外",
    "kind": "开源免费",
    "intro": "开源编程智能体",
    "benefit": "免费安装编辑器插件或命令行版",
    "cycle": "自行安装",
    "limits": "软件可自行安装。在线模型、云服务器和第三方服务可能收费，本地模型也需要自己的计算资源。模型的用量与授权单独核算。",
    "steps": [
      "从项目主页进入编辑器扩展或桌面端下载入口。",
      "选择自己的模型，核对费用后，在测试项目中使用。"
    ],
    "url": "https://github.com/cline/cline",
    "tags": "VS Code 插件 CLI"
  },
  {
    "id": "claudecode",
    "name": "Claude Code",
    "category": "编程开发",
    "market": "海外",
    "kind": "资格申请",
    "intro": "开源贡献者支持计划",
    "benefit": "符合条件可申请 6 个月 Ultra",
    "cycle": "需要审核",
    "limits": "Anthropic 为符合条件的开源维护者和贡献者提供 Claude Ultra 申请渠道。需提交项目和贡献证明，获批后按套餐使用 Claude Code。普通 Claude 免费账号不自动获得该权益。",
    "steps": [
      "阅读 Claude for Open Source 的资格条件，确认自己的贡献记录。",
      "在官网申请，等待审核。以获批通知中的期限和权益为准。"
    ],
    "url": "https://claude.com/contact-sales/claude-for-oss",
    "action": "去申请",
    "tags": "Claude Code Anthropic 开源贡献者"
  },
  {
    "id": "traecampus",
    "name": "TRAE 高校计划",
    "category": "编程开发",
    "market": "国内",
    "kind": "学生优惠",
    "intro": "国内版学生认证活动",
    "benefit": "学生认证可领 2,000 积分",
    "cycle": "限时活动",
    "limits": "面向中国内地高校在读大学生，新老用户均可参加。活动信息来自 TRAE 社区汇总，积分发放后 90 天有效。请先确认账号中仍有活动入口。",
    "steps": [
      "登录 TRAE 国内版，进入「管理账号」。",
      "选择「学生认证」，核对活动时间和额度，按提示完成认证。"
    ],
    "url": "https://www.trae.cn/",
    "product": "trae",
    "ends": "2026-12-31",
    "sourceLabel": "查看社区活动说明",
    "tags": "校园 大学生 教育",
    "amountText": "2,000",
    "source": "https://forum.trae.cn/t/topic/180097"
  },
  {
    "id": "traeteam",
    "name": "TRAE Agent Team",
    "category": "编程开发",
    "market": "国内",
    "kind": "限时活动",
    "intro": "中国版会员体验活动",
    "benefit": "会员限时体验多智能体协作",
    "cycle": "限时活动",
    "limits": "仅限 TRAE 中国版会员。免费体验该功能的时段为 12 月 14 日至 12 月 20 日 23:59（北京时间）。社区投稿活动另有截止日期，参与投稿并不保证获奖。",
    "steps": [
      "阅读活动帖的「上新福利」，确认账号的会员状态。",
      "进入 TRAE 中国版查看 Agent Team 提示，核对使用条件后再启动任务。"
    ],
    "url": "https://forum.trae.cn/t/topic/612674",
    "product": "trae",
    "ends": "2026-12-20",
    "action": "看活动",
    "sourceLabel": "查看活动说明"
  }
];
