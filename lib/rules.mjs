// 固定的公开规则页。每一条都要匹配，多个额度数值必须一致。
export const sources = [
  {
    "id": "manus",
    "url": "https://help.manus.im/en/articles/11711111-what-is-the-current-membership-pricing-for-manus",
    "market": "海外",
    "patterns": [
      "Free Plan Price: *\\$0 *\\/ *month\\] *Features: *Daily Refresh Credits: *([\\d,]+) credits provided daily for quickly answering simple questions",
      "supports 1 concurrent task",
      "supports 2 scheduled automations"
    ]
  },
  {
    "id": "trae",
    "url": "https://www.trae.cn/pricing",
    "market": "国内",
    "patterns": [
      "免费 *Free *[¥￥] *0 *每月 *([\\d,]+) *积分 *所有功能均可免费使用",
      "每月积分 *([\\d,]+) ",
      "支持 *2 *个云端任务同时执行"
    ]
  },
  {
    "id": "githubcopilot",
    "url": "https://github.com/features/copilot/plans",
    "market": "海外",
    "patterns": [
      "Free For getting started with GitHub Copilot\\. *\\$0 *USD Get started.{0,60}What's included: *([\\d,]+) completions per month",
      "No credit card required"
    ]
  },
  {
    "id": "claude",
    "url": "https://claude.com/pricing",
    "market": "海外",
    "patterns": [
      "Free for everyone Try Claude Limited usage every 5 hours and every week",
      "Search the web, create files, and run code"
    ]
  },
  {
    "id": "qoder",
    "url": "https://help.aliyun.com/zh/lingma/billing-description",
    "market": "国内",
    "patterns": [
      "订阅版本类型 *个人体验版.{0,80}单价 *免费",
      "Credits *额度 *有限的体验额度，含为期 *2 *周的试用及 *([\\d,]+) *Credits",
      "为期 *2 *周的 *Pro *试用及 *([\\d,]+) *Credits"
    ]
  },
  {
    "id": "lovable",
    "url": "https://lovable.dev/students",
    "market": "海外",
    "patterns": [
      "Student discount Get 50% off the Pro plan with 100 credits per month, billed monthly, for up to 12 months\\. Verify once with your school email"
    ]
  },
  {
    "id": "codex",
    "url": "https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan",
    "market": "海外",
    "patterns": [
      "Codex is included across ChatGPT plans, including Free and Go",
      "Codex Cloud is available.{0,220}It is not included with Free or Go"
    ]
  },
  {
    "id": "workbuddy",
    "url": "https://www.workbuddy.cn/docs/workbuddy/Pricing",
    "market": "国内",
    "patterns": [
      "版本 *体验版 *标准版.{0,30}月付 *免费.{0,180}基础积分 *\\/ *月 *([\\d,]+) ",
      "每月实得积分（限时） *([\\d,]+) ",
      "WorkBuddy Code 同一账号积分共享"
    ]
  },
  {
    "id": "runway",
    "url": "https://runway.com/pricing",
    "market": "海外",
    "patterns": [
      "Free forever\\..{0,85}\\$0 *\\/month *([\\d,]+) credits",
      "([\\d,]+) one-time credits to explore Runway's AI tools",
      "Includes ([\\d,]+) credits \\(one time\\)"
    ]
  },
  {
    "id": "tencentcloud",
    "url": "https://cloud.tencent.com/document/product/1759/139268",
    "market": "国内",
    "patterns": [
      "体验版套餐为账号级权益，领取后可在平台内长期使用，每月赠送 *([\\d,]+) *PU",
      "体验版 *0 *体验版免费领取，长期有效，每月赠送 *([\\d,]+) *PU",
      "已实名认证的主账号首次开通"
    ]
  },
  {
    "id": "kiro",
    "url": "https://kiro.dev/pricing/",
    "market": "海外",
    "patterns": [
      "KIRO FREE *\\$0 per month ([\\d,]+) credits",
      "perpetual Kiro Free tier, which includes ([\\d,]+) credits per month"
    ]
  },
  {
    "id": "notion",
    "url": "https://www.notion.com/help/complimentary-ai-responses",
    "market": "海外",
    "patterns": [
      "Everyone can try Notion AI for free",
      "upgrade to the Business or Enterprise Plan"
    ]
  },
  {
    "id": "n8n",
    "url": "https://docs.n8n.io/manage-cloud/cloud-free-trial/",
    "market": "海外",
    "patterns": [
      "new n8n Cloud trial, you have 14 days to try all the features of the Pro plan",
      "trial gives you Pro plan features with a limit of ([\\d,]+) executions"
    ]
  },
  {
    "id": "perplexity",
    "url": "https://www.perplexity.ai/help-center/en/articles/11187416-which-perplexity-subscription-plan-is-right-for-you",
    "market": "海外",
    "patterns": [
      "What do I get with the Free \\(Standard\\) plan\\?.{0,160}Practically unlimited basic searches.{0,60}Very limited amount of Pro Searches"
    ]
  },
  {
    "id": "suno",
    "url": "https://suno.com/pricing",
    "market": "海外",
    "patterns": [
      "Free forever.{0,80}Access to our free models.{0,32} ([\\d,]+) song credits per day",
      "No commercial rights"
    ]
  },
  {
    "id": "bailian",
    "url": "https://help.aliyun.com/zh/model-studio/new-free-quota",
    "market": "国内",
    "patterns": [
      "免费额度的有效期为 *90 *天，从开通阿里云百炼",
      "仅华北 *2（北京）地域模型享有免费额度",
      "免费额度用完后自动转为按量付费",
      "免费额度用完即停"
    ]
  },
  {
    "id": "openai",
    "url": "https://help.openai.com/en/articles/9275245-chatgpt-free-tier-faq",
    "market": "海外",
    "patterns": [
      "ChatGPT is free to use",
      "Free tier users can now:.{0,200}Upload images or files in your prompts Create images in ChatGPT"
    ]
  },
  {
    "id": "make",
    "url": "https://www.make.com/pricing",
    "market": "海外",
    "patterns": [
      "Free *\\$0 *\\/mo Exploring visual-first automation Get started Free includes: *([\\d,]+) credits\\/month"
    ]
  },
  {
    "id": "elevenlabs",
    "url": "https://elevenlabs.io/pricing",
    "market": "海外",
    "patterns": [
      "Free *\\$0 *\\/mo Build for free Text to Speech.{0,150} ([\\d,]+k?) credits per month Starter",
      "Free is \\$0 with ([\\d,]+) credits"
    ]
  },
  {
    "id": "qwen",
    "url": "https://www.tongyi.com/zhiwen",
    "market": "国内",
    "patterns": [
      "通义智文.{0,30}免费版.{0,20}文档阅读"
    ]
  },
  {
    "id": "grok",
    "url": "https://grok.com/pricing",
    "market": "海外",
    "patterns": [
      "Free *\\$0.{0,180}Limited Chat requests Limited Grok Build agent requests"
    ]
  },
  {
    "id": "kimi",
    "url": "https://www.kimi.com/resources/kimi-work-introduction",
    "market": "国内",
    "patterns": [
      "Kimi Work 面向免费用户开放",
      "新用户会获得有限的免费额度用于初次试用",
      "定时任务（最多 *2 *个）"
    ]
  },
  {
    "id": "genspark",
    "url": "https://www.genspark.ai/helpcenter/credits-guide",
    "market": "海外",
    "patterns": [
      "Free +([0-9,]+) credits/day",
      "Free accounts have a lifetime allowance of free credits",
      "daily free refill stops"
    ]
  },
  {
    "id": "antigravity",
    "url": "https://antigravity.google/pricing/",
    "market": "海外",
    "patterns": [
      "Experience Antigravity without a subscription plan",
      "Baseline agent quota refreshed weekly"
    ]
  },
  {
    "id": "opencode",
    "url": "https://opencode.ai/",
    "market": "海外",
    "patterns": [
      "open source coding agent",
      "free models. No account needed"
    ]
  },
  {
    "id": "gemini",
    "url": "https://support.google.com/gemini/answer/16275805?hl=zh-Hans",
    "market": "海外",
    "patterns": [
      "未订阅 Google AI 方案的用户.{0,80}Deep Research.{0,20}可能无法使用",
      "Deep Research.{0,12}这需要 Gemini"
    ]
  },
  {
    "id": "notebooklm",
    "url": "https://support.google.com/gemininotebook/answer/16213268?hl=zh-Hans",
    "market": "海外",
    "patterns": [
      "使用 Gmail 账号免费订阅",
      "所有来源（除笔记以外） *([0-9,]+) */ *笔记本"
    ]
  },
  {
    "id": "junie",
    "url": "https://junie.jetbrains.com/docs/junie-lite.html",
    "market": "海外",
    "patterns": [
      "Junie Lite is a free baseline model tier",
      "Junie Lite does not publish a quota number",
      "included automatically with every JetBrains account"
    ]
  },
  {
    "id": "gamma",
    "url": "https://help.gamma.app/en/articles/7834324-how-do-credits-work-in-gamma",
    "market": "海外",
    "patterns": [
      "Each new Free user receives ([0-9,]+) credits when initially signing up",
      "credits do not refresh"
    ]
  },
  {
    "id": "doubao",
    "url": "https://apps.apple.com/cn/app/id6459478672",
    "market": "国内",
    "patterns": [
      "豆包.{0,70}免费 *(?:[·・]|分享|App)"
    ]
  },
  {
    "id": "deepseek",
    "url": "https://www.deepseek.com/zh/harness/",
    "market": "国内",
    "patterns": [
      "DeepSeek Harness 面向全球开放测试并同步开源",
      "MIT"
    ]
  },
  {
    "id": "qianwen",
    "url": "https://apps.apple.com/cn/app/id6466733523",
    "market": "国内",
    "patterns": [
      "千问.{0,70}免费 *(?:[·・]|分享|App)"
    ]
  },
  {
    "id": "yuanbao",
    "url": "https://apps.apple.com/cn/app/id6480446430",
    "market": "国内",
    "patterns": [
      "元宝.{0,70}免费 *(?:[·・]|分享|App)"
    ]
  },
  {
    "id": "minimax",
    "url": "https://apps.apple.com/cn/app/id6446482834",
    "market": "国内",
    "patterns": [
      "MiniMax.{0,70}免费 *(?:[·・]|分享|App)"
    ]
  },
  {
    "id": "chatglm",
    "url": "https://apps.apple.com/cn/app/id6450893458",
    "market": "国内",
    "patterns": [
      "智谱清言.{0,70}免费 *(?:[·・]|分享|App)"
    ]
  },
  {
    "id": "openclaw",
    "url": "https://github.com/openclaw/openclaw",
    "market": "海外",
    "patterns": [
      "MIT license",
      "OpenClaw is an open-source AI assistant that runs on your own computer"
    ]
  },
  {
    "id": "hermesagent",
    "url": "https://hermesagent.com/",
    "market": "海外",
    "patterns": [
      "Hermes Agent is free and open source under the MIT license",
      "use any model provider"
    ]
  },
  {
    "id": "dify",
    "url": "https://github.com/langgenius/dify/blob/main/LICENSE",
    "market": "海外",
    "patterns": [
      "Dify is licensed under a modified version of the Apache License 2.0",
      "Multi-tenant service"
    ]
  },
  {
    "id": "cline",
    "url": "https://github.com/cline/cline",
    "market": "海外",
    "patterns": [
      "Apache-2.0 license",
      "open source coding agent in your IDE"
    ]
  },
  {
    "id": "claudecode",
    "url": "https://claude.com/contact-sales/claude-for-oss",
    "market": "海外",
    "patterns": [
      "6 months of free Claude Ultra",
      "Claude for Open Source Program",
      "Who should apply"
    ]
  },
  {
    "id": "traecampus",
    "url": "https://forum.trae.cn/t/topic/180097",
    "market": "国内",
    "patterns": [
      "完成学生认证即可领取 *([0-9,]+) *积分",
      "90 *天内有效",
      "截止至 *2026 *年 *12 *月 *31 *日"
    ]
  },
  {
    "id": "traeteam",
    "url": "https://forum.trae.cn/t/topic/612674",
    "market": "国内",
    "patterns": [
      "2026 *年 *12 *月 *14 *日 *00:00 *至 *12 *月 *20 *日 *23:59",
      "会员可免费使用 *Agent Team *功能"
    ]
  }
];
