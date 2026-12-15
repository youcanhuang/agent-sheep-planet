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
  }
];
