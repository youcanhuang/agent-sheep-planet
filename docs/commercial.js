'use strict';

// 商业化基础层。支付和身份验证由部署环境注入，前端不保存密钥，也不自行判定已付款。
const Commercial=(()=>{
  const root=()=>document.querySelector('#membershipHub');
  const dialog=()=>document.querySelector('#commerceDialog');
  const body=()=>document.querySelector('#commerceDialogBody');
  const config=Object.freeze({
    mode:'preview',
    authEndpoint:'',
    billingEndpoint:'',
    ...((window.SHEEP_COMMERCIAL_CONFIG&&typeof window.SHEEP_COMMERCIAL_CONFIG==='object')?window.SHEEP_COMMERCIAL_CONFIG:{})
  });
  const plans=[
    {id:'free',name:'免费探索',price:'0',unit:'永久',eyebrow:'建立信任',desc:'查工具、看福利、学基础，用免费功能先完成一次任务。',features:['65 款应用目录','已核对的福利信息','基础搜索与对比','基础课程和 20 套模板','本机收藏'],cta:'当前方案'},
    {id:'discover',name:'发现会员',price:'19',annual:'199',unit:'每月',eyebrow:'省时间',desc:'把变化中的额度和条件，整理成你能持续使用的清单。',features:['额度变化和到期提醒','额度历史与高级筛选','无限工具对比','50 套提示词模板','个性化工具推荐','跨设备同步'],cta:'开通发现会员',featured:true},
    {id:'practice',name:'实战会员',price:'49',annual:'399',unit:'每月',eyebrow:'做出成果',desc:'从找到工具到完成作品，获得完整的练习路线和服务。',features:['包含发现会员全部权益','6 套实战工作流','14 个实战任务','每月主题挑战','每月一次线上答疑','每月一次作业点评'],cta:'开通实战会员'},
    {id:'team',name:'团队版',price:'299',annual:'2999',unit:'每月起',eyebrow:'统一协作',desc:'给工作室和小团队建立共享的 AI 工具工作台。',features:['最多 5 个成员','共享工具清单和模板','管理员权限','团队选型清单','季度培训与咨询'],cta:'申请团队版',team:true}
  ];
  let annual=true;

  const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const price=plan=>annual&&plan.annual?plan.annual:plan.price;
  const billingLabel=()=>config.billingEndpoint?'支付通道已配置':'支付通道待接入';
  const authLabel=()=>config.authEndpoint?'账号服务已配置':'账号服务待接入';
  const status=()=>config.mode==='live'&&config.billingEndpoint?'live':'preview';
  const planCard=plan=>`<article class="commercePlan ${plan.featured?'isFeatured':''}" data-plan="${plan.id}">
    ${plan.featured?'<span class="commerceBadge">推荐</span>':''}
    <p class="commerceEyebrow">${plan.eyebrow}</p><h2>${plan.name}</h2>
    <p class="commerceDesc">${plan.desc}</p>
    <div class="commercePrice"><strong>¥${price(plan)}</strong><span>${plan.id==='free'?'永久':annual?'每年':'每月'}</span></div>
    <ul>${plan.features.map(item=>`<li><span aria-hidden="true">✓</span>${item}</li>`).join('')}</ul>
    <button class="commerceCta ${plan.featured?'primary':''}" data-commerce-plan="${plan.id}" ${plan.id==='free'?'disabled':''}>${plan.cta}</button>
  </article>`;

  function render(){
    const el=root();
    if(!el)return;
    el.innerHTML=`<section class="commerceHero">
      <div class="commerceHeroCopy"><p class="commerceKicker">小羊星球 · 商业化版本</p>
        <h1>把找到工具，变成完成任务。</h1>
        <p>免费信息继续开放。会员获得更快的选型、更及时的提醒和更完整的实战支持。</p>
        <div class="commerceHeroActions"><button class="primary" data-commerce-scroll="plans">查看会员方案</button><button data-commerce-action="account">登录与同步</button></div>
        <small class="commerceTrust">不代领第三方福利，不保存第三方密码。费用和限制以官方页面为准。</small>
      </div><div class="commerceOrbit" aria-hidden="true"><span>找工具</span><span>比条件</span><span>做成果</span><b>羊毛<br>星球</b></div>
    </section>
    <section class="commerceValue"><div><b>01</b><strong>降低选择成本</strong><span>按任务、地区和条件筛选工具。</span></div><div><b>02</b><strong>减少踩坑</strong><span>追踪额度、期限、续费和使用限制。</span></div><div><b>03</b><strong>帮助完成</strong><span>用模板、课程和工作流做出结果。</span></div></section>
    <section class="commerceSection" id="commercePlans"><div class="commerceSectionHead"><div><p class="commerceKicker">会员方案</p><h2>先免费探索，再按需要升级</h2><p>基础信息免费。收费服务围绕提醒、同步、模板和实战支持。</p></div><div class="commerceBillingToggle" role="group" aria-label="选择计费周期"><button data-commerce-cycle="monthly" aria-pressed="${!annual}">月付</button><button data-commerce-cycle="annual" aria-pressed="${annual}">年付 <em>省约 20%</em></button></div></div><div class="commercePlans">${plans.map(planCard).join('')}</div></section>
    <section class="commerceSection commerceComparison"><div class="commerceSectionHead"><div><p class="commerceKicker">权益边界</p><h2>收费的是服务效率，不是信息门槛</h2></div></div><div class="commerceRuleGrid"><div><b>免费开放</b><p>基础目录、已核对福利、入门课程、基础搜索和基础隐私说明。</p></div><div><b>会员增强</b><p>额度提醒、个性化推荐、完整模板、跨设备同步、工作流和实战服务。</p></div><div><b>团队服务</b><p>共享空间、管理员、选型清单、培训和团队工作流支持。</p></div></div></section>
    <section class="commerceSection commerceStatus"><div><p class="commerceKicker">接入状态</p><h2>商业化基础已就绪</h2><p>当前页面是可验证的商业化预览。接入正式账号和支付服务后，按钮即可切换为真实开通流程。</p></div><div class="commerceIntegrations"><span class="${config.authEndpoint?'ready':''}"><i></i>${authLabel()}</span><span class="${config.billingEndpoint?'ready':''}"><i></i>${billingLabel()}</span><span class="ready"><i></i>本机免费功能可继续使用</span></div></section>
    <footer class="commerceFooter"><span>会员服务不改变第三方工具的价格、额度和服务条款。</span><div><button data-commerce-doc="service">服务说明</button><button data-commerce-doc="privacy">隐私说明</button><button data-commerce-action="account">管理账号</button></div></footer>`;
  }

  function openDialog(title,content,actions=''){
    const el=dialog();
    if(!el||!body())return;
    body().innerHTML=`<button class="close square" data-commerce-close aria-label="关闭">×</button><p class="commerceKicker">小羊星球会员</p><h2 id="commerceDialogTitle">${title}</h2>${content}${actions}`;
    el.showModal();
  }

  function openPlan(id){
    const plan=plans.find(item=>item.id===id);
    if(!plan||plan.id==='free')return;
    if(plan.id==='team'){
      openDialog('申请团队版','<p>团队版需要共享空间、成员权限和服务协议。正式接入后，这里会打开团队申请表。</p><div class="commerceDialogNote">当前为预览模式，没有提交任何申请。</div>','<button class="primary" data-commerce-close>知道了</button>');
      return;
    }
    if(config.billingEndpoint){
      const url=new URL(config.billingEndpoint,location.href);
      url.searchParams.set('plan',plan.id);url.searchParams.set('cycle',annual?'annual':'monthly');
      location.href=url.href;return;
    }
    openDialog('准备开通'+plan.name,`<p>你选择了 <strong>${plan.name}</strong>，价格为 <strong>¥${price(plan)}</strong>/${annual?'年':'月'}。</p><div class="commerceDialogNote"><b>支付通道待接入</b><br>页面已经保留会员方案和开通参数。接入正式支付服务后，这个按钮会跳转到安全结算页。</div>`,'<button class="primary" data-commerce-close>返回方案</button>');
  }

  function account(){
    if(config.authEndpoint){location.href=config.authEndpoint;return;}
    openDialog('登录与同步','<p>登录后可以同步收藏、学习进度和会员权益。</p><div class="commerceDialogNote"><b>账号服务待接入</b><br>当前网站仍可使用本机收藏，不会要求输入第三方账号密码。</div>','<button class="primary" data-commerce-close>继续使用免费版</button>');
  }

  function documentNotice(kind){
    const docs={
      service:['服务说明','羊毛星球提供工具整理、福利核验、学习内容和会员服务。第三方工具的账号、费用、额度与服务条款由对应平台负责。会员权益以开通时页面显示为准，正式上线前还需要补充支付、退款和客服规则。当前文本为产品预览，需在发布前完成审核。'],
      privacy:['隐私说明','当前 4.6 版本的收藏、学习进度和领取记录主要保存在浏览器本地。网站不会要求你提交第三方工具的密码或密钥。正式接入账号、支付和同步后，只收集提供会员服务所必需的数据，并在服务端校验权益。当前文本为产品预览，需在发布前完成隐私合规审核。']
    };
    const item=docs[kind]||docs.service;
    openDialog(item[0],`<p>${item[1]}</p><div class="commerceDialogNote"><b>发布前检查</b><br>正式收费前需要补充运营主体、客服入口、支付说明和适用的服务条款。</div>`,'<button class="primary" data-commerce-close>知道了</button>');
  }

  function show(){
    render();
    const el=root();
    if(!el||el.dataset.bound)return;
    el.dataset.bound='1';
    el.addEventListener('click',event=>{
      const cycle=event.target.closest('[data-commerce-cycle]');
      if(cycle){annual=cycle.dataset.commerceCycle==='annual';render();return}
      const plan=event.target.closest('[data-commerce-plan]');
      if(plan){openPlan(plan.dataset.commercePlan);return}
      const action=event.target.closest('[data-commerce-action]');
      if(action&&action.dataset.commerceAction==='account'){account();return}
      const doc=event.target.closest('[data-commerce-doc]');
      if(doc){documentNotice(doc.dataset.commerceDoc);return}
      const scroll=event.target.closest('[data-commerce-scroll]');
      if(scroll)document.querySelector('#commercePlans')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
  }

  document.addEventListener('click',event=>{
    if(event.target.closest('[data-commerce-close]'))dialog()?.close();
  });
  document.addEventListener('DOMContentLoaded',()=>{
    const el=dialog();
    el?.addEventListener('click',event=>{if(event.target===el)el.close()});
  });
  return {show,plans,config,require:(plan)=>{
    if(plan==='free')return true;
    openPlan(plan);return false;
  },status};
})();
