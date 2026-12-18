'use strict';
const Prompts=(()=>{
  const groups={'日常生活':'ask','职场办公':'weekly','学习研究':'study','小红书':'social','内容创作':'social','短视频':'video','求职面试':'resume','电商运营':'shop','AI 绘画':'poster','AI 编程':'code','个人成长':'ask'};
  const original=['日常生活','学习研究','职场办公','职场办公','学习研究','求职面试','小红书','AI 绘画','短视频','电商运营','短视频','学习研究','AI 编程','职场办公'];
  const extra=[
    ["trip","日常生活","周末旅行安排","目的地","苏州老城","偏好","两天，步行少，喜欢园林","按上午、下午列出可调整的路线，估计路程并给雨天替代。未知开放时间标注待查。"],
    ["cook","日常生活","冰箱食材配菜","食材","番茄、鸡蛋、米饭","要求","两人份，一口炒锅","写两道家常菜的用量、准备顺序和做法。缺少的调料单独列出。"],
    ["comparebuy","日常生活","购物决策对比","候选","A 款 1.2 升，B 款 1.6 升","使用场景","两人用的小厨房","按容量、占地、清洗难度列对比表。未给参数请标为待查，再列出购买前最值得确认的两件事。"],
    ["invite","日常生活","活动邀请函","活动","周六上午十点在公园读书","对象","读书小组的伙伴","写一份自然的邀请，标明活动、集合、准备物和回复方式，缺失项留空。"],
    ["sheet","职场办公","Excel 表格公式","表格结构","A 列日期，B 列品类，C 列金额","目标","统计书籍类金额，排除空行","给出可直接使用的公式，说明放在哪个单元格、范围和条件。提供三行测试数据与预期总额。"],
    ["meeting","职场办公","会议纪要与跟进","会议记录","周二前校对，周五试运行，负责人未定","读者","项目组","输出已定事项、待办、负责人、截止时间和未决问题。区分提议和结论，不能推断负责人。"],
    ["mail","职场办公","工作邮件回复","来信要点","对方询问样稿进度","我的安排","周三先发第一版供校对","拟一行主题和正文，先回答对方问题，再写下一步和需要对方确认的事，不增加承诺。"],
    ["process","职场办公","梳理工作流程","流程","设计稿提交、审核、退回修改、确认","例外","资料不全时退回","给出起点、操作、判断、分支和终点，再用箭头连成可照画的流程。检查退回后能否重新进入。"],
    ["daily","职场办公","每日工作简报","记录","核对十条记录，剩两条，明早继续","收件人","小组负责人","先写今日完成的数量，再说卡点与明日第一件事。不要把剩余项算成已完成。"],
    ["topics","小红书","小红书选题日历","账号主题","小空间收纳","读者","刚租房的上班族","安排七个不重复的选题，逐个给真实场景、拍摄素材和读者能学会的一件事。"],
    ["titles","小红书","小红书标题改写","内容","用三个旧纸箱收纳桌面","语气","像朋友分享","分别用问题、过程、结果写三个标题。保留真实数字，每个不超过二十字，不虚构体验。"],
    ["article","内容创作","公众号长文排版","草稿","读书会总结，附三条共读建议","读者","第一次参加共读的同学","把内容改成短导语、三个小标题和结尾行动建议，标出适合插图的位置，保留原意。"],
    ["voice","短视频","短视频口播稿","主题","怎么给桌面留下空位","时长","30 秒","以一个具体困扰开场，写出可直接朗读的逐句台词和停顿，最后给出一个能立刻完成的动作。"],
    ["subtitles","短视频","短视频字幕断句","旁白","今天先把桌面清空，再找出真正每天都用的东西。","字幕要求","每行最多十二字","按意群断句，不改动原文。每条单独一行，标出需要较长停顿的地方。"],
    ["podcast","短视频","播客访谈提纲","嘉宾方向","独立书店主理人","主题","一次读书会如何筹备","按开场、故事、方法和收尾设计八个开放式问题。每个问题加一条基于事实的追问。"],
    ["translate","学习研究","外文双语精读","原文","Practice is most effective when spaced over time.","目标","理解学习方法","逐句给原文和中文译文，单列术语、条件与可能的歧义。不要补写原文没有的结论。"],
    ["literature","学习研究","文献对照表","论文摘录","甲研究观察一周，乙研究观察四周。","问题","观察期限有何差别","按论文、样本、设计、结果、局限整理证据表。只用输入材料，缺失内容明确标出，禁止编造引文。"],
    ["mindmap","学习研究","思维导图大纲","笔记","光合作用需要光，原料有水和二氧化碳。","层级","三级以内","用缩进列表输出中心主题、一级分支、下级关键词，每个节点表达一个概念，最后列出待核对项。"],
    ["mistakes","学习研究","错题复盘","题目","计算 3 加 4 乘 5","原解","先加再乘，得 35","找到第一个出错步骤，解释原因，给一个提示后再给正确解法，最后附一道同类题。"],
    ["outline","学习研究","文档重点提取","原文","第 2 页，活动周六开始；第 3 页，需自带笔记本。","关注点","时间与准备事项","按问题、结论、页码和原句整理表格。每条结论都要有出处，未出现的信息标为未知。"],
    ["notes","学习研究","知识卡片整理","笔记","间隔练习是把复习安排在不同日期。","已有主题","复习策略、记忆","拆成独立知识卡。每张写标题、原意、例子、来源以及与已有主题的双向链接。"],
    ["intro","求职面试","一分钟自我介绍","岗位","内容运营","经历","参与六期校报排版，负责选题整理","按岗位匹配点、具体经历、未来贡献写一段可口述的自我介绍。不要虚构量化成绩。"],
    ["interview","求职面试","逐题模拟面试","职位","产品助理","侧重点","如何整理用户反馈","扮演面试官，一次问一题并等待我作答。根据我的回答追问细节，最后给出三条改进建议。"],
    ["jd","求职面试","岗位匹配分析","职位要求","会整理报表并协助推进活动","个人经验","负责读书会报名统计","列出已匹配、缺证据、待提升三类内容。给每项能力一个可以准备的面试事例。"],
    ["goodsphoto","电商运营","商品主图设计","商品","透明水杯，刻度清晰","环境","白色桌面，柔和侧光","写一条商品摄影提示词，说明主体比例、背景、阴影和留白，保留真实形状，不添加不存在的配件或标识。"],
    ["goodstitle","电商运营","商品标题优化","商品信息","400 毫升透明刻度水杯","购买场景","日常办公使用","写五条标题，按品类、材质信息、可验证的特点排列。没有给出的材质不要猜测。"],
    ["service","电商运营","客服回复话术","顾客问题","杯子能否放进洗碗机","已知信息","说明书暂未注明","先明确目前无法确认，再给核对步骤和需要补充的型号信息。写简短和详细两个版本，不做无依据承诺。"],
    ["cover","AI 绘画","小红书封面构图","主体","一张小木桌与一本打开的书","风格","暖色自然光，简洁","生成 3:4 竖版无字封面提示词。主体在下方三分之一，顶部留标题空间，给两种构图和避免项。"],
    ["landscape","AI 绘画","风景插画提示词","景物","山间木屋与溪水","风格","淡彩水粉，清晨","给出可直接使用的风景绘画提示词，分别描写近景、中景、远景及光线方向，保持统一透视。"],
    ["portrait","AI 绘画","原创人物设定","角色","背着相机的成年旅行者","氛围","傍晚海边，胶片感","写原创角色肖像提示词，交代服装、动作、视线、镜头和背景，保持人物比例和手部自然。"],
    ["wireframe","AI 编程","网站页面草图","产品","家庭阅读记录页","主要操作","添加书名、勾选读完、按月份筛选","输出电脑和手机版布局草图，用文字标出各区域、操作顺序、空白状态和错误提示。"],
    ["debug","AI 编程","排查报错原因","现象","提交空白表单仍然新增了记录","预期行为","不新增，并显示必填提示","先列出最小复现步骤和需要查看的代码，区分事实和推测。确认原因后再给最小修复和回归测试。"],
    ["explain","AI 编程","读懂一段代码","代码","const total = items.reduce((n, x) => n + x, 0)","基础","只学过变量和加法","从输入和输出开始解释，逐步演示三个数字的执行过程，再讲空数组的情况，保留原代码。"],
    ["readplan","个人成长","制定读书计划","书籍目标","读完一本 240 页的书","时间","四周，每周读五天","给出每周和每日页数，安排复述和补读时间，并检查总页数能否完成。"],
    ["goals","个人成长","季度目标拆解","目标","做三个公开练习网页","资源","十二周，每周三小时","将目标拆成每月里程碑、每周交付和第一天可做的事，预留测试时间，写出验收标准。"],
    ["schedule","个人成长","时间管理与复盘","任务","完成汇报、回复邮件、整理资料","可用时间","下午两点到五点","先排最需要专注的任务，合理分配时长和休息，核对总用时，附下班前的复盘问题。"]
  ].map(([id,type,title,a,av,b,bv,request])=>{
    const course=groups[type],lesson=Learning.lessons.find(l=>l.id===course);
    return {id,type,title,course,category:type,fields:{[a]:av,[b]:bv},prompt:a+'【'+a+'】。'+b+'【'+b+'】。'+request,
      level:lesson.level,tools:'deepseekchat doubao qianwen',sample:title};
  });
  const all=[...Learning.lessons.map((l,i)=>({...l,category:original[i]})),...extra];
  const find=id=>all.find(t=>t.id===id);
  const styles=['默认风格','专业严谨','轻松口语','温和友好','条理清晰'];
  const lengths=['默认篇幅','精简','适中','详细'];
  function build(l,values,style,length){
    const text=Learning.promptFor(l,values);
    return [text,styles.includes(style)&&style!==styles[0]?'表达风格采用'+style+'的语气。':'',lengths.includes(length)&&length!==lengths[0]?'篇幅偏好为'+length+'，优先遵守前面规定的时间、字数和格式。':''].filter(Boolean).join('\n');
  }
  let saved={},current='全部',render;
  function init(redraw){
    render=redraw;
    const value=read('myPrompts',{});
    for(const l of all){
      const item=value?.[l.id];
      if(item&&styles.includes(item.style)&&lengths.includes(item.length))saved[l.id]={style:item.style,length:item.length};
    }
    document.addEventListener('click',e=>{
      const b=e.target.closest('[data-prompt-cat]');
      if(!b)return;
      current=b.dataset.promptCat;
      render();
    });
  }
  function tabs(){
    current='全部';
    return '<div class="promptTabs" role="group" aria-label="模板分类">'+['全部','我的收藏',...Object.keys(groups)].map(name=>`<button data-prompt-cat="${name}">${name}</button>`).join('')+'</div><span id="promptCount" role="status"></span>';
  }
  const accept=l=>current==='全部'||(current==='我的收藏'?!!saved[l.id]:l.category===current);
  function sync(count){
    for(const b of document.querySelectorAll('[data-prompt-cat]'))b.setAttribute('aria-pressed',current===b.dataset.promptCat);
    $('#promptCount').textContent=count+' 个模板';
  }
  const options=values=>values.map(s=>'<option>'+s+'</option>').join('');
  function editor(l,open,drafts,exhibit){
    const targets=Explore.live().filter(t=>['deepseekchat','doubao','qianwen','openai','claude','gemini'].includes(t.id));
    open(l.id,'模板',`<div class="lesson promptEditor"><p class="lessonKicker">提示词模板 · ${l.category}</p>
      <h2 id="detailTitle">${l.course?l.title:l.type+'模板'}</h2>
      <p>浏览器本地拼接。关闭后清空素材，收藏只记住模板、风格和篇幅。</p>
      <form id="makePrompt">${Object.entries(l.fields).map(([name,sample])=>`<label>${name}<textarea maxlength="3000" rows="2" placeholder="${sample}"></textarea></label>`).join('')}
        <div class="resourceLinks"><button type="button" id="fillExample">填入示例</button><button type="reset">清空</button><button type="button" id="starPrompt"></button></div>
        <div class="twin"><select aria-label="风格" id="promptStyle">${options(styles)}</select><select aria-label="篇幅" id="promptLength">${options(lengths)}</select></div>
        <h3>提示词预览</h3><output id="promptPreview"></output>
        <p id="copyMessage" role="status"></p><button class="primary wide">复制提示词</button>
        <div class="twin sendPrompt"><select aria-label="选择 AI 工具">${options(targets.map(t=>t.d.name))}</select><button type="button">复制并打开 ↗</button></div>
        <p class="privacy">只打开官网，需自行粘贴后发送。请勿填写敏感信息。</p></form>
      ${l.course?'':'<h3>效果示例</h3>'+exhibit(l,true)}<button class="assistLink" data-lesson="${l.course||l.id}">查看相关教程 →</button></div>`);
    const form=$('#makePrompt'),fields=[...form.querySelectorAll('textarea')],preview=$('#promptPreview'),msg=$('#copyMessage');
    const style=$('#promptStyle'),length=$('#promptLength'),star=$('#starPrompt'),draft=drafts.get(l.id);
    style.value=draft?.style||saved[l.id]?.style||styles[0];
    length.value=draft?.length||saved[l.id]?.length||lengths[0];
    fields.forEach((f,i)=>f.value=draft?.values[i]||'');
    const update=()=>{
      const values=fields.map(f=>f.value);
      drafts.set(l.id,{values,style:style.value,length:length.value});
      preview.textContent=build(l,Object.fromEntries(Object.keys(l.fields).map((k,i)=>[k,values[i]])),style.value,length.value);
      const missing=Object.keys(l.fields).filter((_,i)=>!values[i].trim());
      msg.textContent=missing.length?'还需填写「'+missing.join('、')+'」，否则会保留占位文字。':'已填完整，可复制使用。';
      const old=saved[l.id];
      star.textContent=!old?'收藏模板':old.style!==style.value||old.length!==length.value?'更新收藏':'取消收藏';
      star.setAttribute('aria-pressed',!!old);
    };
    form.oninput=update;
    form.onreset=e=>{e.preventDefault();fields.forEach(f=>f.value='');update()};
    $('#fillExample').onclick=()=>{fields.forEach(f=>f.value=f.placeholder);update()};
    star.onclick=()=>{
      if(star.textContent==='取消收藏')delete saved[l.id];
      else saved[l.id]={style:style.value,length:length.value};
      const ok=persist('myPrompts',saved);update();
      if(!ok)msg.textContent='浏览器未允许保存，收藏仅本次有效。';
      if(location.hash==='#templates')render();
    };
    form.onsubmit=e=>{e.preventDefault();copyText(preview.textContent,form.querySelector('.primary'))};
    const openBtn=form.querySelector('.sendPrompt button');
    openBtn.onclick=async()=>{
      const target=targets[form.querySelector('.sendPrompt select').selectedIndex];
      if(!target)return;
      const tab=window.open('about:blank','_blank');
      if(tab)tab.opener=null;
      try{
        await navigator.clipboard.writeText(preview.textContent);
        if(tab&&!tab.closed){tab.location.replace(target.d.url);msg.textContent='已复制，请在新窗口粘贴。'}
        else msg.innerHTML='已复制，浏览器拦截了窗口。<a href="'+target.d.url+'" target="_blank" rel="noopener noreferrer">手动打开官网 ↗</a>';
      }catch{
        tab?.close();msg.textContent='浏览器未允许复制，请先手动复制预览内容。';
        const range=document.createRange();range.selectNodeContents(preview);getSelection().removeAllRanges();getSelection().addRange(range);
      }
    };
    update();
  }
  const matches=q=>q?extra.filter(l=>[l.title,l.type].some(s=>Explore.compact(s).includes(q))).slice(0,3):[];
  return {all,find,build,init,editor,tabs,sync,accept,matches,reset:()=>current='全部'};
})();
