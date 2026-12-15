# 羊毛星球

[打开福利广场](https://youcanhuang.github.io/agent-sheep-planet/)

这是一个非商业的 AI 工具福利导航。领取、试用和订阅均在各自官网完成。收藏保存在浏览器，不上传账号、密码或收藏记录。

网页在打开时获取最新检查结果，保持前台打开时每五分钟同步一次。GitHub Actions 计划在每小时第 17 分钟检查官网，无需维护者的电脑开机。云端排队可能导致延迟，请以页面上的实际检查时间为准。超过 36 小时未更新会标为待核对。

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
- 运行 `node --test` 核对目录、图标和兼容性。输出 fail 0 表示测试通过。
- [云端工作流](https://github.com/youcanhuang/agent-sheep-planet/actions/workflows/refresh.yml) 检查并测试通过后，保存两份结果，再将 `docs/` 发布到 GitHub Pages。所有官网都无法访问或测试失败时，网站保留上次发布的版本。维护者可在工作流页面选择 Run workflow 和 main 分支，手动重新核对。

图标许可见 [LICENSE.txt](docs/assets/LICENSE.txt)。产品名称和商标归各自权利人所有。
