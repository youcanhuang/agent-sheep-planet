import {check} from './check.mjs';
// 只从固定官网取证。国区商店的匹配只涵盖安装价格。
export const mainlandSources=[
  ['deepseekchat','https://www.deepseek.com/zh/download/','DeepSeek 客户端','免费体验与全球领先 AI 模型'],
  ['metaso','https://metaso.cn/','秘塔AI搜索','扫码免费使用'],
  ['jimeng','https://jimeng.jianying.com/','即梦','平台免费积分.{0,10}每日登录赠送积分'],
  ['canvacn','https://www.canva.cn/pricing/','免费版','限量免费使用 *AI *功能'],
  ['jianying','https://www.jianying.com/web/mobile_portal','剪映','免费剪辑工具'],
  ['klingcn','https://apps.apple.com/cn/app/id6670396916','可灵AI.{0,90}免费 *(?:[·・]|分享|App)'],
  ['aippt','https://www.aippt.cn/help/ai-agreement','AiPPT *账号初始具备免费体验次数'],
  ['ima','https://apps.apple.com/cn/app/id6737188438','腾讯AI知识管家.{0,90}免费 *(?:[·・]|分享|App)'],
  ['comate','https://comate.baidu.com/zh','文心快码','个人免费使用'],
  ['feishu','https://www.feishu.cn/hc/zh-CN/articles/949255360693','工作流或自动化流程的运行次数限制','基础版.{0,75}免费.{0,90}[1-9][0-9,]* *次/月','次月 *1 *日']
].map(([id,url,...patterns])=>({id,url,patterns,market:'国内'}));

export function checkMainland(previous,load,now=Date.now()){
  const baseline=Date.parse('2026-12-17T12:07:00+08:00');
  const rows=mainlandSources.map(({id})=>{
    const last=previous?.rows?.find(r=>r.id===id)?.confirmed;
    return {id,confirmed:Number.isSafeInteger(last)&&last>=baseline&&last<=now?last:baseline};
  });
  return check({rows},load,now,mainlandSources);
}
