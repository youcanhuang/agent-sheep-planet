'use strict';
const Studio=(()=>{
  const {scenes,groups,difficulty}=Explore;
  const {lessons,levels,promptFor}=Learning;
  let scene=-1, group=groups[0], level=0;
  const byLesson=id=>lessons.find(l=>l.id===id);
  const byTool=id=>Explore.live().find(t=>t.id===id);
  const lessonFor=t=>byLesson(scenes[t.scenes.includes(scene)?scene:t.scenes[0]][2]);
  const toolsFor=l=>l.tools.split(' ').map(byTool).filter(Boolean);
  const dayIndex=()=>Math.floor(Date.parse(today())/86400000);
  function show(){
    const hash=location.hash;
    const school=['#academy','#templates'].includes(hash);
    const benefits=hash==='#benefits'||hash==='#saved';
    $('#dealsHub').hidden=!benefits;
    $('#schoolHub').hidden=!school;
    $('#exploreHub').hidden=school||benefits||skillMode();
    const active=school?'academyTab':hash==='#benefits'?'benefitsTab':hash==='#skills'?'skillsTab':
      hash==='#saved'||hash==='#saved-skills'?'savedTab':'allTab';
    for(const link of document.querySelectorAll('nav a')){
      if(link.id===active)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    if(school)schoolPage(hash==='#templates');
    $('#guide span').textContent=benefits?'领取指南':'新手指南';
  }
  function toolCard(t){
    const {d}=t;
    const fee=d.kind==='免费安装'?'仅核对安装':d.kind==='开源免费'?'开源项目':d.check==='matched'?d.kind:'费用待核对';
    return `<article class="toolCard">
      <div class="product">${logo(d)}<div class="identity"><h2><button data-product="${t.id}">${d.name}</button></h2>
      <p>${scenes[t.scenes[0]][0]} · ${d.market}版</p></div></div>${saveButton(d)}
      <p class="toolUse">${t.use}</p>
      <div class="toolTags"><span>${difficulty[t.level]}</span><span>${fee}</span></div>
      <div class="bottom"><button data-product="${t.id}">使用示例</button><button data-lesson="${lessonFor(t).id}">场景教程</button>${claim(d,'去官网')}</div>
    </article>`;
  }
  function render(){
    if($('#exploreHub').hidden)return;
    const q=$('#toolQuery').value;
    const list=Explore.select(Explore.live(),scene,group,q,today());
    const lesson=lessons[dayIndex()%lessons.length];
    $('#dailyPractice').innerHTML=`<button data-lesson="${lesson.id}"><b>每日一练</b><strong>${lesson.title}</strong><span>${lesson.minutes} 分钟　→</span></button>`;
    for(const b of document.querySelectorAll('[data-use]'))b.setAttribute('aria-pressed',+b.dataset.use===scene);
    for(const b of document.querySelectorAll('[data-curation]'))b.setAttribute('aria-pressed',groups[b.dataset.curation]===group);
    $('#clearScene').textContent=scene<0?'全部场景':'取消场景筛选';
    $('#clearScene').disabled=scene<0;
    $('#toolClear').hidden=!q;
    $('#toolSearch kbd').hidden=!!q;
    $('#clearTools').hidden=!(q||scene!==-1||group!==groups[0]);
    $('#toolCount').textContent=(scene<0?'':scenes[scene][0]+' · ')+list.length+' 款工具'+(group==='国内版'?' · 实际可用地区以官网为准':group==='有免费额度'?' · 仅显示已核对的额度项目':'');
    $('#toolGrid').innerHTML=list.map(toolCard).join('')||'<div class="emptyTools"><h3>没有匹配的工具</h3><p>试试简短的用途，或清空筛选。</p><button data-reset-tools>查看全部工具</button><a href="#benefits">查找福利与模型</a></div>';
  }
  function product(t){
    if(!t)return;
    const {d}=t,l=lessonFor(t);
    const similar=Explore.live().filter(x=>x.id!==t.id&&x.scenes.includes(t.scenes[0])).slice(0,3);
    const related=lessons.filter(x=>x.id!==l.id&&x.tools.split(' ').includes(t.id)).slice(0,2);
    const skill=skillItems.find(s=>s.slug===l.skill);
    openDialog(`<div class="product">${logo(d)}<div class="identity"><h2 id="detailTitle">${d.name}</h2><p>${difficulty[t.level]} · ${d.market}版</p></div></div>
      <h3>适合做什么</h3><p>${t.use}。</p><p>适合${t.scenes.map(i=>scenes[i][0]).join('、')}等场景。</p>
      <h3>第一次试试这个</h3><div class="exampleBox">${t.example}<button id="trySample">复制示例</button></div>
      <h3>相关练习</h3><div class="resourceLinks">${[l,...related].map(x=>`<button data-lesson="${x.id}">${x.title}</button>`).join('')}
      <button data-template="${l.id}">${l.type}模板</button>${skill?`<button data-study-skill="${skill.slug}">技能 · ${esc(skill.name)}</button>`:''}</div>
      <h3>费用与限制</h3><p>${d.check==='matched'?'已核对':'待核对，以下为上次记录'} · ${d.benefit}</p><p>${d.limits}</p>
      <button class="assistLink" data-open="${d.id}">核对状态、领取条件和步骤 →</button>
      <h3>同类工具</h3><div class="resourceLinks">${similar.map(x=>`<button data-product="${x.id}">${x.d.name}</button>`).join('')}</div>
      <div class="modalActions">${saveButton(d)}${claim(d,'前往官网')}</div>`);
    $('#trySample').onclick=e=>copyText(t.example,e.currentTarget);
  }
  function schoolPage(templates){
    level=0;
    $('#schoolHub h1').textContent=templates?'提示词模板库':'AI 学院';
    $('#schoolHub .hero p').innerHTML=templates?'<span>填入你的素材，预览完整提示词，再复制到合适的工具。</span><span>填内容，预览，再复制。</span>':'<span>从提问到自动化，每次练习完成一件小作品。</span><span>跟着示例，动手做一遍。</span>';
    for(const a of document.querySelectorAll('#schoolHub .launch a'))a.classList.toggle('selected',a.hash===location.hash);
    $('#schoolBody').innerHTML=`<div class="sectionLine"><h2>${templates?'按任务选模板':'学习路线'}</h2>
      <label class="classSearch">${icon('Search')}<input type="search" id="classQuery" aria-label="搜索${templates?'模板':'课程'}" placeholder="搜索主题或工具" maxlength="80"></label></div>
      ${templates?'':'<div class="studyPath" role="group" aria-label="学习阶段">'+['全部课程',...levels].map((x,i)=>`<button data-level="${i}">${i?'<b>0'+i+'</b> ':''}${x}</button>`).join('')+'</div>'}
      <div id="courseGrid"></div>`;
    $('#classQuery').oninput=classes;
    classes();
  }
  function classes(){
    const templates=location.hash==='#templates';
    const q=$('#classQuery').value.trim().toLowerCase();
    for(const b of document.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',+b.dataset.level===level);
    const cards=lessons.map(l=>{
      const names=toolsFor(l).map(t=>t.d.name);
      if((level&&level!==l.level)||![...names,l.title,l.sample,l.type,l.prompt,levels[l.level-1]].join(' ').toLowerCase().includes(q))return '';
      return `<button class="courseCard level${l.level}" data-${templates?'template':'lesson'}="${l.id}">
        <span class="courseMeta"><span>${templates?l.type:'0'+l.level+'　'+levels[l.level-1]}</span>${templates?Object.keys(l.fields).length+' 项可填':l.minutes+' 分钟'}</span>
        <strong>${l.title}</strong><span class="courseSample">${templates?'填写 '+Object.keys(l.fields).join('、'):'示例 · '+l.sample}</span>
        <span class="courseEnd">${names.slice(0,2).join(' / ')}<b>${templates?'用模板':'开始练习'} →</b></span></button>`;
    }).join('');
    $('#courseGrid').innerHTML=cards||'<div class="emptyTools">没找到匹配内容。<button data-level="0" data-reset-class>查看全部</button></div>';
  }
  function exhibit(l){
    const style='exhibit level'+l.level+' exhibit-'+l.id;
    if(l.pages)return `<div class="${style}">
      <div class="samplePage" aria-live="polite"><b>${l.pages[0][0]}</b><span>${l.pages[0][1]}</span></div>
      <div class="sampleNav" role="group" aria-label="示例页码">${l.pages.map((_,i)=>`<button data-flip="${i}" data-deck="${l.id}" aria-pressed="${!i}">${i+1}</button>`).join('')}</div>
    </div>`;
    if(l.id==='code')return `<div class="${style}"><b>${l.sample}</b>${l.lines.map((x,i)=>`<label><input type="checkbox" ${i===0?'checked':''}><span>${x}</span></label>`).join('')}</div>`;
    if(l.id==='study')return `<div class="${style}"><b>${l.sample}</b>${l.lines[0]}<details><summary>核对答案</summary>${l.lines.slice(1).join('<br>')}</details></div>`;
    return `<div class="${style}"><b>${l.sample}</b>${l.lines.map(x=>`<span>${x}</span>`).join('')}${l.id==='poster'?'<img src="assets/sheep.png" alt="">':''}</div>`;
  }
  function lesson(l){
    const options=toolsFor(l);
    const skill=skillItems.find(s=>s.slug===l.skill);
    openDialog(`<div class="lesson"><p class="lessonKicker">第 ${l.level} 阶段 · ${levels[l.level-1]}　约 ${l.minutes} 分钟</p><h2 id="detailTitle">${l.title}</h2>
      <h3>成品示例</h3>${exhibit(l)}
      <h3>可选工具</h3><div class="resourceLinks">${options.map(({d})=>claim(d,d.name)).join('')}</div>
      <p>${l.cost||'使用已有对话额度可先试做，超额或使用付费功能前请核对价格。'}</p>
      <h3>跟着做</h3><ol>${l.steps.map(s=>'<li>'+s+'</li>').join('')}</ol>
      <div class="exampleBox">${l.prompt}<button data-template="${l.id}">填写并复制模板 →</button></div>
      <h3>遇到问题</h3><p>${l.fix}</p><h3>完成检查</h3><p>${l.check}</p>
      <div class="resourceLinks">${l.kit===undefined?'':`<button data-helper="academy" data-lesson-kit="${l.kit}">查看国内外组合与整套收藏</button>`}
      ${skill?`<button data-study-skill="${skill.slug}">选学技能 · ${esc(skill.name)}</button>`:''}</div>
      <button class="primary wide" id="nextClass">${l===lessons.at(-1)?'回到学习路线':'下一课 · '+lessons[lessons.indexOf(l)+1].title}</button></div>`);
    $('#nextClass').onclick=()=>{
      const next=lessons[lessons.indexOf(l)+1];
      if(next)lesson(next);
      else {popup.close();location.hash='academy';schoolPage(false);window.scrollTo(0,0)}
    };
  }
  function template(l){
    openDialog(`<div class="lesson"><h2 id="detailTitle">${l.type}模板</h2>
      <p>可搭配 ${toolsFor(l).map(t=>t.d.name).join('、')} 等工具。仅在本页拼接文字，关闭后清空。请勿填写敏感信息。</p>
      <form id="makePrompt">${Object.entries(l.fields).map(([name,sample])=>`<label>${name}<textarea maxlength="3000" rows="2" placeholder="${sample}"></textarea></label>`).join('')}
      <div class="resourceLinks"><button type="button" id="fillExample">填入示例</button><button type="reset">清空</button></div>
      <h3>提示词预览</h3><output id="promptPreview"></output>
      <button class="primary wide">复制提示词</button><p role="status" id="copyMessage"></p></form>
      <h3>效果示例</h3>${exhibit(l)}<button class="assistLink" data-lesson="${l.id}">查看完整教程 →</button></div>`);
    const form=$('#makePrompt'),fields=[...form.querySelectorAll('textarea')],preview=$('#promptPreview');
    const update=()=>{
      preview.textContent=promptFor(l,Object.fromEntries(Object.keys(l.fields).map((key,i)=>[key,fields[i].value])));
      $('#copyMessage').textContent=fields.some(f=>!f.value.trim())?'未填内容会保留为【占位文字】。':'';
    };
    form.oninput=update;
    form.onreset=e=>{e.preventDefault();fields.forEach(f=>f.value='');update()};
    $('#fillExample').onclick=()=>{fields.forEach(f=>f.value=f.placeholder);update()};
    form.onsubmit=e=>{e.preventDefault();copyText(preview.textContent,form.querySelector('.primary'))};
    update();
  }
  function init(){
    $('#scenes').innerHTML=scenes.map(([name,i],n)=>`<button data-use="${n}">${icon(i)}${name}</button>`).join('');
    $('#toolGroups').innerHTML=groups.map((g,n)=>`<button data-curation="${n}">${g}</button>`).join('');
    popup.addEventListener('close',()=>{
      if(!popup.open&&$('#makePrompt'))$('#panel').replaceChildren();
    });
    const input=$('#toolQuery');
    const reset=()=>{input.value='';scene=-1;group=groups[0];render()};
    $('#exploreTop').onclick=()=>window.scrollTo(0,0);
    $('#allTab').addEventListener('click',reset);
    $('.brand').addEventListener('click',reset);
    $('#clearTools').onclick=reset;
    $('#clearScene').onclick=()=>{scene=-1;render()};
    $('#toolClear').onclick=()=>{input.value='';render();input.focus()};
    input.oninput=()=>{scene=-1;group=groups[0];render()};
    $('#toolSearch').onsubmit=e=>{
      e.preventDefault();input.blur();
      if(/平替|替代/.test(input.value))return Assistant.alternatives(input.value);
      render();$('#toolGroups').scrollIntoView();
    };
    document.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if(!b)return;
      const x=b.dataset;
      if(x.flip!==undefined){
        const deck=b.closest('.exhibit');
        const page=byLesson(x.deck).pages[+x.flip];
        deck.querySelector('.samplePage b').textContent=page[0];
        deck.querySelector('.samplePage span').textContent=page[1];
        for(const item of deck.querySelectorAll('[data-flip]'))item.setAttribute('aria-pressed',item===b);
      }else if(x.use!==undefined){scene=scene===+x.use?-1:+x.use;group=groups[0];input.value='';render()}
      else if(x.curation!==undefined){group=groups[x.curation];render()}
      else if(x.resetTools!==undefined)reset();
      else if(x.level!==undefined){
        if(x.resetClass!==undefined)$('#classQuery').value='';
        level=+x.level;classes();
      }else if(x.product)product(byTool(x.product));
      else if(x.lesson)lesson(byLesson(x.lesson));
      else if(x.template)template(byLesson(x.template));
      else if(x.studySkill){
        const d=skillItems.find(s=>s.slug===x.studySkill);
        if(d)skillDetails(d);
      }
    });
  }
  return {init,show,render};
})();
