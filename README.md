# 羊毛星球

[打开福利广场](https://youcanhuang.github.io/agent-sheep-planet/)

这是一个非商业的 AI 工具福利导航。领取、试用和订阅均在各自官网完成。收藏保存在浏览器，不上传账号、密码或收藏记录。

网页在打开时获取最新检查结果，保持前台打开时每五分钟同步一次。每日检查由维护者本机定时运行，设备关机、断网或调度暂停都会推迟更新。页面显示实际检查时间。超过 36 小时未更新会标为待核对。

## 数据维护

- `docs/deals.js` 保存产品说明和官方链接。
- `lib/rules.mjs` 指定官网地址和核对条件。自动检查只识别指定的关键条款及额度。信息不全或相互矛盾时保留历史记录，标记待核对。
- 使用 Node.js 22 或更新版本，运行 `npm ci --ignore-scripts` 安装依赖，然后用 `npm run check` 生成检查结果。看到 matched 和 pending 表示已完成。仅检查不会发布。
- `docs/status.json` 只保存产品代号、额度、检查时间与状态。GitHub Pages 从 main 分支的 docs 文件夹提供网站。

图标许可见 [LICENSE.txt](docs/assets/LICENSE.txt)。产品名称和商标归各自权利人所有。
