'use strict';
const Workshop=(()=>{
  const {tasks,paths,clean,instruction}=Practice;
  const {lessons}=Learning;
  const task=id=>tasks.find(t=>t.id===id);
  const lesson=id=>lessons.find(l=>l.id===id);
  const demos={jimeng:'从「开始创作」进入，先确认积分再试画。',aippt:'在输入框粘贴大纲，检查分页后再选版式。',ima:'用对话框提问，引用材料前核对资料范围。',feishu:'进入多维表格后，用空白表练习，不要导入真实客户信息。'};
  let state,openStudy,classes,backTo,route=-1,temporary=false;
  const completed=t=>state.steps[t.id].length;
  const left=t=>t.steps.findIndex((_,i)=>!state.steps[t.id].includes(i));
  const label=t=>completed(t)===t.steps.length?'已完成 · 复习':completed(t)?'继续 · '+completed(t)+' / '+t.steps.length:t.desc;
  const active=l=>state.done.includes(l.id);
  const starred=l=>state.stars.includes(l.id);
  function save(){
    temporary=!persist('practice',state);
    update();
  }
  function toggle(list,id){
    if(list.includes(id))list.splice(list.indexOf(id),1);
    else list.push(id);
  }
  function picture(t){
    return `<span class="taskArt art-${t.id}" aria-hidden="true"><i class="twinkle"></i><i class="prop"></i><img src="assets/sheep.png" width="56" alt=""><i class="paw"></i></span>`;
  }
  function tiles(all){
    const sorted=tasks.slice();
    const current=task(state.recent);
    if(current&&completed(current)&&left(current)>=0&&sorted.indexOf(current)>(all?0:2))sorted.unshift(...sorted.splice(sorted.indexOf(current),1));
    return sorted.slice(0,all?tasks.length:3).map(t=>`<button class="job job-${t.id}" data-job="${t.id}">
      <span><strong>${t.name}</strong><small>${label(t)}</small></span>${picture(t)}</button>`).join('');
  }
  function landing(){
    $('#workbench').innerHTML=`<div class="sectionLine"><h2>实战工作台</h2><button data-work-list>全部 6 项 ${icon('ArrowUpRight')}</button></div>
      <div class="jobTiles">${tiles(false)}</div>`;
    $('#mobileWork').title='打开全部六个实战任务';
  }
  function directory(){
    openStudy('work','工作台',`<div class="lesson allJobs"><p class="lessonKicker">选一件想完成的事</p><h2 id="detailTitle">实战工作台</h2>
      <div class="jobTiles">${tiles(true)}</div><p class="privacy">${notice()}</p></div>`);
  }
  function notice(){
    return temporary?'浏览器未允许保存，进度仅本次有效。':'进度和课程收藏仅保存在此浏览器。填写的文字在关闭窗口后清空。';
  }
  function result(t){
    return `<details class="contrastSample"><summary>查看成果对比 <small>本站示例</small></summary>
      <div><small>初稿</small><p>${t.before}</p><small>改进后</small><p>${t.after}</p>
      <button data-lesson="${t.id}">看完整示例与教程 →</button></div></details>`;
  }
  function work(t){
    state.recent=t.id;
    save();
    const fields=t.steps.map(s=>s[3]);
    const l=lesson(t.id);
    openStudy('job-'+t.id,'实战任务',`<div class="lesson jobPage job-${t.id}">
      <div class="jobHead"><p class="lessonKicker">实战工作台　约 ${t.time} 分钟</p><h2 id="detailTitle">${t.name}</h2>${picture(t)}</div>
      <div class="jobTrack"><progress max="${t.steps.length}" aria-label="实战进度"></progress><b aria-live="polite"></b></div>
      <div class="jobSteps" role="group" aria-label="切换步骤"></div>
      <div class="stepBody"></div>${result(t)}
      <h3>交付前检查</h3><p>${l.check}</p><p>${l.fix}</p>
      <div class="resourceLinks"><button data-template="${t.id}">填写完整模板</button><button data-lesson="${t.id}">场景教程</button></div>
      <p class="privacy">${notice()}</p></div>`);
    const page=$('.jobPage'),body=page.querySelector('.stepBody'),steps=page.querySelector('.jobSteps');
    function show(i,focus=false){
      const step=t.steps[i], [title,id,hint,,,manual]=step;
      const tool=Explore.live().find(x=>x.id===id);
      const checked=state.steps[t.id].includes(i);
      const finished=left(t)<0;
      page.querySelector('progress').value=completed(t);
      page.querySelector('.jobTrack b').textContent=finished?'全部完成':completed(t)+' / '+t.steps.length+' 步';
      steps.innerHTML=t.steps.map(([name],n)=>`<button aria-pressed="${i===n}" data-step="${n}"><b>${state.steps[t.id].includes(n)?'✓':n+1}</b>${name}</button>`).join('');
      body.innerHTML=`<h3 tabindex="-1">${i+1}. ${title}</h3><p>${hint}</p>
        <label>${manual?'检查内容':'替换为自己的素材'}<textarea maxlength="3000" rows="2" placeholder="请输入已脱敏的内容"></textarea></label>
        <div class="jobPrompt"><b>${manual?'操作清单':'提示词预览'}</b><output></output></div>
        <div class="stepTools"><button class="copyStep">${manual?'复制清单':'复制提示词'}</button>${tool?claim(tool.d,'打开 '+tool.d.name):''}</div>
        <p class="privacy">复制后自行使用，外部工具可能收费。请勿填写敏感信息。</p>
        <div class="finishRow"><button class="markStep ${checked?'':'primary'}" aria-pressed="${checked}">${checked?'✓ 已完成 · 撤销':'完成这一步'+(completed(t)<t.steps.length-1?'，继续 →':'')}</button>
        ${checked&&!finished?'<button class="jumpStep">继续练习 →</button>':''}${finished?'<button data-lesson="'+t.id+'">复习成果 →</button>':''}</div>`;
      const input=body.querySelector('textarea'),copy=body.querySelector('.copyStep');
      input.value=fields[i];
      input.oninput=()=>{
        fields[i]=input.value;
        body.querySelector('output').textContent=input.value.trim()?instruction(step,input.value):'先填入练习内容。';
        copy.disabled=!input.value.trim();
      };
      input.oninput();
      copy.onclick=async()=>{
        const value=instruction(step,fields[i]);
        try{
          await navigator.clipboard.writeText(value);
          copy.textContent='已复制';
          setTimeout(()=>{copy.textContent=manual?'复制清单':'复制提示词'},1400);
        }catch{
          const output=body.querySelector('output'),range=document.createRange();
          range.selectNodeContents(output);
          window.getSelection().removeAllRanges();
          window.getSelection().addRange(range);
          copy.textContent='请手动复制上方文字';
        }
      };
      body.querySelector('.markStep').onclick=()=>{
        toggle(state.steps[t.id],i);state.recent=t.id;save();
        page.querySelector(':scope > .privacy').textContent=notice();
        show(!checked&&left(t)>=0?left(t):i,true);
      };
      const next=body.querySelector('.jumpStep');
      if(next)next.onclick=()=>show(left(t),true);
      if(focus){
        body.querySelector('h3').focus({preventScroll:true});
        steps.scrollIntoView({block:'nearest'});
      }
    }
    steps.onclick=e=>{
      const b=e.target.closest('[data-step]');
      if(b){show(Number(b.dataset.step));steps.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
    };
    show(left(t)<0?t.steps.length-1:left(t));
  }
  function filter(l){
    if(route===paths.length)return starred(l);
    return route<0||paths[route][1].split(' ').includes(l.id);
  }
  function ordered(){
    return route>=0&&route<paths.length?paths[route][1].split(' ').map(lesson):lessons;
  }
  function resetRoute(restore=false){
    route=restore?state.route:-1;
    if(!restore){state.route=-1;temporary=!persist('practice',state)}
  }
  function dashboard(){
    const hub=$('#learnProgress');
    if(!hub)return;
    const list=ordered().filter(filter);
    const next=list.find(l=>l.id===state.last&&!active(l))||list.find(l=>!active(l))||list[0];
    const count=list.filter(active).length;
    hub.innerHTML=`<div class="learnTop"><div><b>${route<0?'我的进度':route===paths.length?'收藏课程':paths[route][0]}</b>
      <span>${count} / ${list.length} 节</span><progress max="${list.length||1}" value="${count}" aria-label="课程进度"></progress></div>
      <button data-work-list>实战工作台 →</button></div>
      ${next?'<button class="resumeStudy" data-lesson="'+next.id+'">'+icon('BookOpen')+(active(next)?'重新练习':next.id===state.last?'继续学习':'开始学习')+' · '+next.title+' →</button>':'打开一节课，点「收藏课程」即可在这里找到它。'}
      <div class="routeList">${[...paths.map(p=>p[0]),'收藏课程 '+state.stars.length].map((name,i)=>`<button data-route="${i}" aria-pressed="${i===route}">${name}</button>`).join('')}</div>`;
  }
  function controls(l){
    return `<div class="courseActions"><button data-star-course="${l.id}"></button><button data-done-course="${l.id}"></button></div>`;
  }
  function sync(){
    for(const b of document.querySelectorAll('[data-star-course],[data-done-course]')){
      const star=b.hasAttribute('data-star-course');
      const l=lesson(b.dataset.starCourse||b.dataset.doneCourse);
      const on=star?starred(l):active(l);
      b.setAttribute('aria-pressed',on);
      b.innerHTML=icon(star?'Bookmark':'Check')+(star?(on?'已收藏课程':'收藏课程'):(on?'已完成 · 撤销':'标记完成'));
    }
    for(const n of document.querySelectorAll('.practiceNote'))n.textContent=notice();
    const shelf=$('#starredList');
    if(shelf)shelf.innerHTML=state.stars.length?'<div class="resourceLinks">'+state.stars.map(id=>'<button data-lesson="'+id+'">'+lesson(id).title+'</button>').join('')+'</div>':'<p>在教程里点「收藏课程」，就能从背包回来继续练习。</p><a class="primary wide" href="#academy">去 AI 学院</a>';
    const grid=$('.allJobs .jobTiles');
    if(grid)grid.innerHTML=tiles(true);
  }
  function update(){
    landing();dashboard();sync();
    if(location.hash==='#academy'&&$('#courseGrid'))classes();
  }
  function visit(l){
    state.last=l.id;
    save();
  }
  function poster(l,templateMode){
    return `<div class="posterLab">
      <div class="mockPoster"><div><b>周末去看山</b><span>周六 08:30 · 南门长椅旁集合</span></div>
        <svg aria-hidden="true" viewBox="106 7 94 71"><use href="#sheepFlight"/></svg></div>
      <div><b>试试改变构图</b><p>本站排版示例，切换两种提示词看主体位置的变化。</p>
        <div class="courseActions"><button data-composition="center" aria-pressed="false">初稿</button><button data-composition="corner" aria-pressed="true">改进后</button></div>
        <p class="posterHint">小羊移到右下方，顶部留出一片天空放标题。</p>
        ${templateMode?'':'<button class="assistLink" data-template="'+l.id+'">用这条提示词 →</button>'}
      </div></div>`;
  }
  function product(t,l){
    const linked=tasks.find(x=>x.id===l.id&&x.steps.some(s=>s[1]===t.id))||tasks.find(x=>x.steps.some(s=>s[1]===t.id));
    const shot=Object.hasOwn(demos,t.id)?`<details class="officialShot"><summary>查看官网界面 <small>2026.12.18</small></summary>
      <a href="assets/workshop/${t.id}.jpg" target="_blank" rel="noopener" aria-label="在新窗口查看大图"><img loading="lazy" src="assets/workshop/${t.id}.jpg" width="1240" height="740" alt="${t.d.name} 公开首页截图"></a><p>${demos[t.id]} <a href="${t.d.url}" target="_blank" rel="noopener noreferrer">官网来源 ↗</a></p></details>`:'';
    return shot+`<div class="resourceLinks"><button data-lesson="${l.id}">查看成品示例</button>${linked?'<button data-job="'+linked.id+'">跟着做 · '+linked.name+'</button>':''}</div>`;
  }
  function init(open,render,restore){
    state=clean(read('practice',{}));openStudy=open;classes=render;backTo=restore;
    landing();
    $('#savedLearning').onclick=()=>{
      openStudy('savedLessons','收藏课程','<div class="lesson"><h2 id="detailTitle">收藏课程</h2><div id="starredList"></div></div>');
      sync();
    };
    document.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if(!b)return;
      const x=b.dataset;
      if(x.composition){
        const lab=b.closest('.posterLab'),center=x.composition==='center';
        lab.classList.toggle('crowded',center);
        for(const btn of lab.querySelectorAll('[data-composition]'))btn.setAttribute('aria-pressed',b===btn);
        lab.querySelector('.posterHint').textContent=center?'让小羊占满画面中央。标题和主体挤在一起，集合时间不容易看清。':'小羊移到右下方，顶部留出一片天空放标题。';
        const template=lab.querySelector('[data-template]');
        if(template)template.hidden=center;
      }
      if(x.workList!==undefined)return directory();
      if(x.job){
        if(!backTo('job-'+x.job))work(task(x.job));
        return;
      }
      if(x.route!==undefined){
        route=+x.route===route?-1:+x.route;
        state.route=route<paths.length?route:-1;
        temporary=!persist('practice',state);
        $('#classQuery').value='';
        classes(true);dashboard();$('#learnProgress [data-route="'+x.route+'"]').focus({preventScroll:true});
      }
      if(x.starCourse||x.doneCourse){
        toggle(x.starCourse?state.stars:state.done,x.starCourse||x.doneCourse);
        save();
      }
    });
  }
  return {init,filter,poster,resetRoute,ordered,dashboard,active,starred,visit,controls,sync,product,task};
})();
