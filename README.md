# 羊毛星球

[打开福利广场](https://youcanhuang.github.io/agent-sheep-planet/)

羊毛星球 3.0 收录 AI 工具、免费模型、云资源、软件限免和学习素材。领取、试用和订阅均在各自官网完成。收藏保存在浏览器，不上传账号、密码或收藏记录。

网页在打开时获取最新检查结果，保持前台打开时每五分钟同步一次。GitHub Actions 计划在每小时第 17 分钟检查官网，无需维护者的电脑开机。云端排队可能导致延迟，请以页面上的实际检查时间为准。超过 36 小时未更新会标为待核对。

## 3.0 功能

- 「今日快报」汇总北京时间今天首次收录的在架福利、今天最后一次额度变动和 7 天内截止的活动。上涨和减少按福利项目计数。数据未加载时用横线表示未知。
- 「帮我找羊毛」根据用途、身份、产品地区和核对状态推荐至多六项。按本站整理的用途和产品说明在本机匹配，不发送个人资料，也不调用外部模型。匹配不代表具备领取资格。
- 「福利对比」最多同时查看三项。详情里的限制标签区分已知条件和待确认事项。额度、绑卡、续费、资格最终以官网为准。
- 「我的收藏」打开背包，查看站内提醒和领取记录。提醒包括收藏后最近七天内的额度变化、临期和下架。启用此功能前的收藏没有原始收藏时间，会显示近七天的动态。领取记录由用户手动标记，不访问任何第三方账号。清除浏览器数据会清除本机记录。
- 右上角的设置按钮可选择自动昼夜、固定日夜和节日场景。首次使用时自动昼夜按设备本地时间 7 点和 19 点切换，已选过主题的用户保留手动设置。春节场景依赖设备支持农历。也可手动选择场景。
- 通过设置或页脚添加到桌面。请使用正式 HTTPS 地址，图标和启动路径均相对站点目录。网络不可用时无法保证打开网站。浏览器显示的选项可能不同，参见 [MDN 安装指南](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) 和 [Apple 主屏幕指南](https://support.apple.com/zh-cn/guide/iphone/iphea86e5236/ios)。

## 查看更新和发布记录

- [Git 提交历史](https://github.com/youcanhuang/agent-sheep-planet/commits/main/)可以查看每次改动。点开“更新福利额度与核对状态”，就能对比两次核对结果。
- [GitHub Actions 运行记录](https://github.com/youcanhuang/agent-sheep-planet/actions/workflows/refresh.yml)可以查看每小时的任务。点开一次运行，查看 `check`（核对和测试）与 `deploy`（发布网站）是否成功。
- [GitHub Pages 部署记录](https://github.com/youcanhuang/agent-sheep-planet/deployments)可以查看网站发布历史。选择 `github-pages`，查看当前生效的版本。

自动任务先把核对结果保存到 Git，再发布网站。要确认新数据已经上线，请查看部署状态，并对照[福利广场](https://youcanhuang.github.io/agent-sheep-planet/)显示的检查时间。

## 数据维护

- `docs/deals.js` 保存产品说明和官方链接。
- `lib/rules.mjs` 指定官网地址和核对条件。自动检查只识别指定的关键条款及额度。信息不全或相互矛盾时保留历史记录，标记待核对。
- 使用 Node.js 22 或更新版本，运行 `npm ci --ignore-scripts` 安装依赖，然后用 `npm run check` 生成检查结果。看到 matched 和 pending 表示已完成。仅检查不会发布。
- `docs/status-v2.json` 包含 40 款产品的 42 项记录，`docs/status.json` 为旧分享包保留最初的 21 项。两份文件由同一次检查生成，仅含代号、额度、检查时间与状态。发布日常检查结果时要同时提交两份文件。
- 活动截止日按北京时间计算，过期后从福利广场下架，已有收藏标注“已结束”。独立网页文件同步对应版本的额度和状态，新增产品和界面以在线版为准。
- `docs/quota-history.json` 的初始记录取自已保存的 8 次 `status-v2.json` 核对。此后每次检查仅追加本次成功匹配的数值，保留最近 90 天和每个产品此前最后一个基准点。详情最近列表最多展示 90 次。初次记录、未确认和非数字项目不算涨跌。增加新定量项目需在 `docs/insights.js` 同步填写单位。
- 运行 `node --test` 核对目录、图标、历史、推荐和兼容性。输出 fail 0 表示测试通过。
- [云端工作流](https://github.com/youcanhuang/agent-sheep-planet/actions/workflows/refresh.yml) 检查并测试通过后，将两版基础核对结果和额度历史存入 Git，再将 `docs/` 发布到 GitHub Pages。所有官网都无法访问或测试失败时，网站保留上次发布的版本。维护者可在工作流页面选择 Run workflow 和 main 分支，手动重新核对。

图标许可见 [LICENSE.txt](docs/assets/LICENSE.txt)。产品名称和商标归各自权利人所有。

## 新福利与人工审核

每小时的任务通过 `lib/discover.mjs` 读取三个公开来源。仓库中的扩展目录和审核清单为初始快照。每次云端运行先读取上次发布的目录，生成最新目录及清单，随网页同时发布。浏览器每五分钟同步 `docs/catalog.json`。检查日期和首次收录日期分开保存，按北京时间统计。旧目录的两个收录时间来自初版和扩展版的实际提交记录。7 天内截止从今天算到第 7 天，专区展示 30 天内的活动。未过期且未撤回的记录计入在架总数，待核对项单独标识。

- [GitHub 学生包](https://education.github.com/pack)按产品代号去重。已审译文保存在 `lib/education.json`。只有产品名及权益全文摘要相同，或完全符合可识别的新订阅句式时才自动收录。认证后的使用期限不等于申请截止日。
- [OpenRouter 目录](https://openrouter.ai/docs/api/api-reference/models/list-all-models-and-their-properties)只接受带免费标记、文本输出、输入与输出价格均为零、没有其他非零计价项的具体模型。价格冲突、附加费及不明确的下架日期进入审核。调用次数和地区以平台为准。
- [OpenAI 公告](https://openai.com/news/rss.xml)从近 180 天的公告中按关键词提取线索，不能直接证明能领。只进入审核清单。
- [待审核清单](https://youcanhuang.github.io/agent-sheep-planet/review.json)供维护者检查，公开可见，只存来源链接、代号、原因、日期或条款摘要。人工确认学生包原文后可在 `lib/education.json` 增加对应条目，填写名称、分类、简介、权益译文及清单中的 hash。公告需要单独制定官网核对规则后方可上线。不要向清单写入个人资料。
- 来源超时会保留旧记录并标记待核对。来源撤下或已审条件改变时从广场移除，历史收藏可查看。核对只说明指定条款匹配，无法代为核实个人账号资格。

评级为编辑判断。今日精选从匹配项中轮换，优先展示部分 S 级及常用 AI 工具。文案与海报在浏览器生成，无需外部生成服务。海报二维码指向本站首页。失效反馈打开公开 GitHub Issue 草稿，需用户登录并确认提交。

## Skills 技能库

[打开技能库](https://youcanhuang.github.io/agent-sheep-planet/#skills)。首批收录 9 个仓库的 67 个技能，每个技能包含中文介绍、示例、适用助手、版本链接及许可提示。提示词和分享文案在浏览器生成，技能与福利分开收藏。助手对应关系是使用建议，未逐个安装测试。

- `docs/skill-guide.json` 为精选目录。以仓库和技能路径去重。每条固定到核对过的提交，记录目录指纹，避免自动切到尚未复查的新版本。
- `lib/skills.mjs` 沿用现有小时任务，每个北京时间自然日记录一次 [GitHub 仓库信息](https://docs.github.com/en/rest/repos/repos)与[文件目录](https://docs.github.com/en/rest/git/trees)。保留最近 30 天和当天的数据。云端从上次发布的 [skill-stats.json](https://youcanhuang.github.io/agent-sheep-planet/skill-stats.json) 读取历史，仓库内同名文件是首批快照。
- Star 和最近推送时间属于仓库。S、A、B 级的门槛分别是 10,000、1,000 和 100 Star。飙升榜只比较同一仓库相隔七天的真实记录。潜力榜仅展示不足一万 Star 且七天净增至少 10、达到当前总数 5% 的仓库对应的技能。缺失历史不估算。
- 自动发现会检查现有仓库的新技能目录，并在 GitHub 搜索带 agent-skills 话题、至少 100 Star 的热门仓库。新线索保存在上述数据文件的 candidates 字段，只记录公开地址和初筛信息。维护者核对用途、许可、脚本和权限后再整理中文条目。未经审核的线索不进入精选列表。
- 安装命令使用 [Skills 命令行工具](https://github.com/vercel-labs/skills/blob/main/docs/commands.md) 和指定的提交编号。首批只为 7 个检查过的纯文档目录提供复制。出现目录变化、仓库不可用或记录超过 36 小时，暂停提供命令。静态检查不保证绝对安全。网站本身不执行安装。
- 运行 `node --test` 检查目录、热度历史、权限提示及旧站兼容性。成功时显示 `fail 0`。
