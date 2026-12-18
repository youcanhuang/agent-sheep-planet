# 4.6 商业化接入说明

会员页位于 `#membership`，入口为主导航中的“会员服务”。

## 当前已完成

- 免费版、发现会员、实战会员和团队版的价格与权益展示
- 月付和年付切换
- 会员入口与移动端适配
- 账号、支付、同步服务的接入状态提示
- 真实支付未接入时的安全预览提示
- `Commercial.require(plan)` 权益校验入口

## 接入配置

在部署环境的页面配置中注入 `window.SHEEP_COMMERCIAL_CONFIG`。不要把私钥、服务端密钥或支付签名密钥写入前端。

```html
<script>
window.SHEEP_COMMERCIAL_CONFIG = {
  mode: 'live',
  authEndpoint: 'https://example.com/auth',
  billingEndpoint: 'https://example.com/checkout'
};
</script>
```

`billingEndpoint` 会收到两个查询参数。

- `plan` 为 `discover`、`practice` 或 `team`
- `cycle` 为 `monthly` 或 `annual`

正式服务需要在服务端完成以下工作。

1. 创建订单并验证支付回调。
2. 根据服务端订单状态返回会员权益。
3. 处理续费、退款、过期和重复回调。
4. 账号登录后同步收藏与学习进度。
5. 不使用前端本地值判定用户已经付款。

## 建议的权益字段

```text
plan
status
started_at
expires_at
order_id
user_id
```

当前网站仍支持本机免费收藏。支付和账号服务配置完成前，会员按钮只会显示预览提示，不会伪造开通成功。
