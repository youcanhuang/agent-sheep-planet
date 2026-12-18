'use strict';
const Studio=(()=>{
  const {scenes,groups,difficulty}=Explore;
  const {lessons,levels,promptFor}=Learning;
  let scene=-1, group=groups[0], level=0;
  const byLesson=id=>lessons.find(l=>l.id===id);
  const byTool=id=>Explore.live().find(t=>t.id===id);
  let plan=Explore.intent('');
  // 返回时复用同一个节点，保留讲义页码、输入和滚动位置。关闭窗口即释放。
  const trail=[];
  const drafts=new Map();
  function openStudy(key,label,body){
    const panel=$('#panel');
    if(!popup.open){
      trail.length=0;
      drafts.clear();
    }else if(!panel.dataset.view){
      trail.length=0;
    }else{
      const top=popup.scrollTop,focus=document.activeElement;
      const nodes=Array.from(panel.childNodes);
      trail.push({key:panel.dataset.view,label:panel.dataset.label,top,focus,nodes});
      if(trail.length>12)trail.shift();
    }
    const previous=trail.at(-1);
    openDialog((previous?'<button class="panelBack">← 返回'+previous.label+'</button>':'')+body);
    panel.dataset.view=key;
    panel.dataset.label=label;
    if(previous){
      $('.panelBack').onclick=()=>{
        const last=trail.pop();
        panel.replaceChildren(...last.nodes);
        panel.dataset.view=last.key;
        panel.dataset.label=last.label;
        const save=panel.querySelector('.save');
        if(save)save.outerHTML=saveButton(byTool(save.dataset.id).d);
        Chooser.refresh();Chooser.syncLinks();Workshop.sync();
        popup.scrollTop=last.top;
        (last.focus?.isConnected&&last.focus!==document.body?last.focus:$('.close')).focus({preventScroll:true});
      };
      $('.panelBack').focus({preventScroll:true});
    }
  }
  const selected=new Set();
  const focusTag=t=>[...selected].reverse().find(s=>s===t.ability||s===t.feature)||
    [t.ability,t.feature].find(s=>Explore.compact(s)===plan.tagKey);
  const lessonFor=t=>byLesson(focusTag(t)?Explore.lessonForTag(focusTag(t),t):
    t.d.directory?t.lesson:plan.lesson||(scene>=0&&t.scenes.includes(scene)?scenes[scene][2]:t.lesson));
  const tagButton=(label,style='')=>`<button class="tagChoice ${style}" data-tool-tag="${label}" aria-pressed="${selected.has(label)}">${label}</button>`;
  let expanded=false;
  function renderTags(items,count){
    const [[name,features],...rest]=Explore.groupTags(items);
    const row=([label,choices])=>`<div class="tagRow" role="group" aria-label="${label}"><strong>${label}</strong><div>${choices.map(x=>tagButton(x)).join('')}</div></div>`;
    const popular=features.filter(x=>items.filter(t=>t.ability===x||t.feature===x).length>1);
    const visible=expanded?features:features.filter(x=>popular.includes(x)||selected.has(x));
    $('#tagChoices').innerHTML=row([name,visible])+rest.map(row).join('');
    $('#tagChoices .tagRow div').insertAdjacentHTML('beforeend',`<button id="allFeatures" aria-expanded="${expanded}">${expanded?'收起':'全部功能与特点'}${icon('ChevronDown')}</button>`);
    $('#tagDone').textContent='查看 '+count+' 款工具';
    $('#activeTags').hidden=!selected.size;
    $('#activeTags').innerHTML=[...selected].map(x=>`<button data-tool-tag="${x}" aria-label="移除标签 ${x}">${x}${icon('X')}</button>`).join('');
    $('#tagToggle').classList.toggle('active',selected.size>0);
  }
  function togglePanel(open){
    const sheet=$('#filterSheet'),panel=$('#tagPanel');
    panel.hidden=!open;
    if(open&&innerWidth<=760){
      sheet.append(panel);
      if(!sheet.open){sheet.showModal();$('#tagChoices').scrollTop=0}
    }else if(sheet.open){
      sheet.close();
      $('#tagHome').append(panel);
    }
    $('#tagToggle').setAttribute('aria-expanded',open);
  }
  function changeTag(label,button){
    const fromPanel=button.closest('#tagPanel');
    if(selected.has(label))selected.delete(label);
    else{
      const exclusive=Explore.groupTags(Explore.live()).find(([,options,single])=>single&&options.includes(label));
      exclusive?.[1].forEach(value=>selected.delete(value));
      selected.add(label);
    }
    render();
    if(fromPanel){
      $('#tagChoices [data-tool-tag="'+label+'"]')?.focus({preventScroll:true});
    }else{
      togglePanel(false);
      $('#tagToggle').focus({preventScroll:true});
      $('.catalogBar').scrollIntoView({block:'start'});
    }
  }
  const toolsFor=l=>l.tools.split(' ').map(byTool).filter(Boolean);
  const dayIndex=()=>Math.floor(Date.parse(today())/86400000);
  function show(){
    const hash=location.hash;
    const school=['#academy','#templates'].includes(hash);
    const benefits=hash==='#benefits'||hash==='#saved';
    const membership=hash==='#membership';
    $('#dealsHub').hidden=!benefits;
    $('#schoolHub').hidden=!school;
    $('#boxHub').hidden=hash!=='#box';
    $('#membershipHub').hidden=!membership;
    $('#exploreHub').hidden=school||benefits||membership||skillMode()||hash==='#box';
    const active=school?'academyTab':membership?'membershipTab':hash==='#benefits'?'benefitsTab':hash==='#skills'?'skillsTab':
      hash==='#saved'||hash==='#saved-skills'?'savedTab':'allTab';
    for(const link of document.querySelectorAll('header a:not(.brand)')){
      if(link.id===active)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    Chooser.refresh();
    if(school)schoolPage(hash==='#templates');
    if(membership)Commercial.show();
    $('#guide span').textContent=benefits?'领取指南':'新手指南';
  }
  function toolCard(t){
    const {d}=t;
    const fee=Explore.fee(d);
    const label=t.scenes.includes(scene)?scene:t.scenes.includes(plan.scene)?plan.scene:t.scenes[0];
    return `<article class="toolCard" data-card="${t.id}">
      <div class="product">${logo(d)}<div class="identity"><h2><button data-product="${t.id}">${d.name}</button></h2>
      <p>${scenes[label][0]} · ${d.market}版</p></div>${Chooser.toggleButton(t)}</div>${saveButton(d)}
      <p class="toolUse">${t.outcome}</p>
      <div class="toolTags" role="group" aria-label="点击标签筛选同类工具">${tagButton(t.ability,'ability')}${tagButton(t.feature,'feature')}${tagButton(difficulty[t.level])}${tagButton(fee,fee==='免费额度'?'free':'')}</div>
      <div class="bottom"><button data-product="${t.id}">${icon('LayoutList')}使用示例</button><button data-lesson="${lessonFor(t).id}">${icon('BookOpen')}场景教程</button>${claim(d,'去官网')}</div>
    </article>`;
  }
  function resources(list){
    const box=$('#relatedResults');
    box.replaceChildren();box.hidden=true;
    // 选标签后让筛选栏留在原位，相关课程和模板紧跟已选条件。
    if(selected.size)$('#activeTags').after(box);
    else $('.catalogBar').before(box);
    const tagged=list[0]&&focusTag(list[0]);
    if((!plan.raw&&!tagged)||(selected.size&&!list.length))return;
    const matches=values=>plan.raw&&values.some(v=>Explore.compact(v).includes(plan.key||plan.raw));
    const ids=list.map(t=>t.id);
    const lessonsFound=lessons.filter(l=>l.id===plan.lesson||matches([l.title,l.type])||(!plan.lesson&&ids.length<=4&&l.tools.split(' ').some(id=>ids.includes(id))));
    const l=tagged?lessonFor(list[0]):byLesson(plan.lesson)||lessonsFound[0];
    const skill=skillItems.find(s=>matches([s.name,s.slug]))||
      skillItems.find(s=>s.slug===(plan.raw.includes('封面')?'baoyu-cover-image':l?.skill));
    const active=allDeals().filter(isActive);
    const offer=list[0]?.d||(!plan.market&&!plan.free&&!plan.cost&&!selected.size&&group===groups[0]&&active.find(d=>matches([d.name,d.benefit])));
    const item=(action,id,key,title,i)=>`<button data-${action}="${id}">${icon(i)}<span><small>${key}</small><b>${esc(title)}</b></span></button>`;
    const rows=[];
    if(plan.raw&&!selected.size){
      for(const t of Utility.match(plan.raw).slice(0,3))rows.push(item('local',t.id,'本机处理 · 百宝箱',t.title,t.icon));
      for(const prompt of Prompts.matches(plan.key||plan.raw))rows.push(item('template',prompt.id,'提示词模板',prompt.title,'BookMarked'));
    }
    if(l){
      const course=plan.raw.includes('小红书')&&plan.raw.includes('封面')?byLesson('social'):l;
      if(Workshop.task(l.id))rows.push(item('job',l.id,'实战工作台',Workshop.task(l.id).name,'BriefcaseBusiness'));
      rows.push(item('lesson',course.id,'实战教程',course.title,'BookOpen'));
      rows.push(item('template',l.id,'提示词模板',l.type,'BookMarked'));
    }
    if(skill)rows.push(item('study-skill',skill.slug,'相关技能',skill.name,'CodeXml'));
    if(offer?.directory){
      const t=Prompts.find(list[0].template);
      if(t&&!rows.some(r=>r.includes('data-template="'+t.id+'"')))rows.push(item('template',t.id,'提示词模板',t.title,'BookMarked'));
    }else if(offer)rows.push(item('open',offer.id,'福利与限制',offer.name,'Gift'));
    if(rows.length){
      box.innerHTML=rows.join('');
      box.hidden=false;
    }
  }
  function render(){
    if($('#exploreHub').hidden)return;
    const q=$('#toolQuery').value;
    plan=Explore.intent(q);
    const items=Explore.live();
    const list=Explore.select(items,scene,group,q,today(),[...selected]);
    renderTags(items,list.length);
    const lesson=lessons[dayIndex()%lessons.length];
    $('#dailyPractice').innerHTML=`<button data-lesson="${lesson.id}"><b>每日一练</b><strong>${lesson.title}</strong><span>${lesson.minutes} 分钟　→</span></button>`;
    for(const b of document.querySelectorAll('[data-use]'))b.setAttribute('aria-pressed',+b.dataset.use===scene);
    for(const b of document.querySelectorAll('[data-curation]'))b.setAttribute('aria-pressed',groups[b.dataset.curation]===group);
    $('#clearScene').hidden=scene<0;
    $('#toolClear').hidden=!q;
    $('#toolSearch kbd').hidden=!!q;
    $('#exploreHub').classList.toggle('searching',!!plan.raw);
    $('#clearTools').hidden=!(q||selected.size||scene!==-1||group!==groups[0]);
    $('#toolCount').textContent=(scene<0?'':scenes[scene][0]+' · ')+list.length+' 款工具';
    $('#filterNote').textContent=group==='国内版'?'按产品版本分类，实际可用地区以官网为准。':group==='有免费额度'?'仅显示免费额度已核对的工具。':plan.free?'仅展示已查到免费用法的工具，具体功能限制请看详情。':'';
    resources(list);
    const msg=$('#relatedResults').hidden?'试试更短的关键词，或清空筛选。':'上方有相关内容，也可以换个关键词。';
    const hasResource=!$('#relatedResults').hidden&&!list.length;
    $('#toolGrid').innerHTML=list.map(toolCard).join('')||(hasResource?'<div class="emptyTools"><button data-reset-tools>查看全部工具</button></div>':`<div class="emptyTools"><img src="assets/sheep.png" width="58" alt=""><h3>没有匹配的工具</h3><p>${msg}</p><button data-reset-tools>查看全部工具</button><a href="#benefits">查找福利与模型</a></div>`);
  }
  function product(t){
    if(!t)return;
    const {d}=t,l=lessonFor(t);
    const similar=Chooser.alternatives(t,Explore.live());
    const related=lessons.filter(x=>x.id!==l.id&&x.tools.split(' ').includes(t.id)).slice(0,2);
    const skill=skillItems.find(s=>s.slug===l.skill);
    openStudy(t.id,'工具详情',`<div class="product">${logo(d)}<div class="identity"><h2 id="detailTitle">${d.name}</h2><p>${difficulty[t.level]} · ${d.market}版</p></div></div>
      <div class="decisionActions">${Chooser.toggleButton(t)}<button id="compareCurrent">选择工具对比</button></div>
      ${Chooser.profile(t)}${d.directory?'<div class="resourceLinks"><button data-template="'+t.template+'">配套模板 · '+Prompts.find(t.template).title+'</button></div>':Workshop.product(t,l)}
      <h3>相关练习</h3><div class="resourceLinks">${[l,...related].map(x=>`<button data-lesson="${x.id}">${x.title}</button>`).join('')}
      <button data-template="${l.id}">${l.type}模板</button>${skill?`<button data-study-skill="${skill.slug}">技能 · ${esc(skill.name)}</button>`:''}</div>
      <h3>费用与限制</h3>${d.directory?'<p>'+(d.check==='matched'?'2026-12-18 核对 · '+d.benefit:'费用待核对，请在官网确认。')+'</p>':checkLine(d)+'<p>'+(d.check==='matched'?'已核对':'待核对，以下为上次记录')+' · '+d.benefit+'</p>'}<p>${d.limits}</p>
      <div data-link-info="${d.id}">${Chooser.linkInfo(d)}</div>
      ${d.directory?'':'<button class="assistLink" data-open="'+d.id+'">核对状态、领取条件和步骤 →</button>'}
      <h3>同类工具</h3><div class="resourceLinks">${similar.map(x=>`<button data-product="${x.id}">${x.d.name}</button>`).join('')}</div>
      <div class="modalActions">${saveButton(d)}${claim(d,'前往官网')}</div>`);
    Chooser.refresh();
    $('#trySample').onclick=e=>copyText(t.example,e.currentTarget);
  }
  function schoolPage(templates){
    level=0;
    if(!templates)Workshop.resetRoute(true);
    $('#schoolHub h1').textContent=templates?'提示词模板库':'AI 学院';
    $('#schoolHub .hero p').innerHTML=templates?'<span>填入你的素材，预览完整提示词，再复制到合适的工具。</span><span>填内容，预览，再复制。</span>':'<span>从找到工具到完成作品，按任务练习。</span><span>跟着示例，做出可复用的成果。</span>';
    for(const a of document.querySelectorAll('#schoolHub .launch a'))a.classList.toggle('selected',a.hash===location.hash);
    $('#schoolBody').innerHTML=`${templates?'':'<section id="learnProgress" aria-label="学习进度与路线"></section>'}<div class="sectionLine"><h2>${templates?'按任务选模板':'按阶段选课'}</h2>
      <label class="classSearch">${icon('Search')}<input type="search" id="classQuery" aria-label="搜索${templates?'模板':'课程'}" placeholder="搜索主题、标签或工具" maxlength="80"></label></div>
      ${templates?Prompts.tabs():'<div class="studyPath" role="group" aria-label="学习阶段">'+['全部课程',...levels].map((x,i)=>`<button data-level="${i}">${i?'<b>0'+i+'</b> ':''}${x}</button>`).join('')+'</div>'}
      <div id="courseGrid"></div>`;
    $('#classQuery').oninput=classes;
    Workshop.dashboard();
    classes();
  }
  function classes(){
    const templates=location.hash==='#templates';
    const q=Explore.intent($('#classQuery').value);
    const tagged=Explore.tagLessons($('#classQuery').value);
    for(const b of document.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',+b.dataset.level===level);
    const cards=(templates?Prompts.all:Workshop.ordered()).map(l=>{
      if(templates&&!Prompts.accept(l))return '';
      if(!templates&&!Workshop.filter(l))return '';
      const names=toolsFor(l).map(t=>t.d.name);
      if(level&&level!==l.level)return '';
      if(q.raw&&!tagged.has(l.id)&&q.lesson!==l.id&&![...names,l.title,l.sample,l.type,l.prompt,l.category||'',levels[l.level-1]].some(text=>Explore.compact(text).includes(q.key||q.raw)))return '';
      return `<button class="courseCard level${l.level}" data-${templates?'template':'lesson'}="${l.id}">
        <span class="courseMeta"><span>${templates?l.type:'0'+l.level+'　'+levels[l.level-1]}</span>${templates?Object.keys(l.fields).length+' 项可填':l.minutes+' 分钟'}</span>
        <strong>${!templates&&Workshop.starred(l)?icon("Bookmark"):""}${l.title}</strong><span class="courseSample">${templates?'填写 '+Object.keys(l.fields).join('、'):'示例 · '+l.sample}</span>
        <span class="courseEnd">${names.slice(0,2).join(' / ')}<b>${templates?'用模板':Workshop.active(l)?'✓ 已完成':'开始练习'} →</b></span></button>`;
    }).join('');
    if(templates)Prompts.sync((cards.match(/data-template=/g)||[]).length);
    $('#courseGrid').innerHTML=cards||'<div class="emptyTools"><img src="assets/sheep.png" width="58" alt="">没找到匹配内容。<button data-level="0" data-reset-class>查看全部</button></div>';
  }
  function exhibit(l,templateMode=false){
    const style='exhibit level'+l.level+' exhibit-'+l.id;
    if(l.id==='poster')return '<div class="exhibit posterExhibit">'+Workshop.poster(l,templateMode)+'</div>';
    if(l.pages)return `<div class="${style}">
      <div class="samplePage" aria-live="polite"><b>${l.pages[0][0]}</b><span>${l.pages[0][1]}</span></div>
      <div class="sampleNav" role="group" aria-label="示例页码">${l.pages.map((_,i)=>`<button data-flip="${i}" data-deck="${l.id}" aria-pressed="${!i}">${i+1}</button>`).join('')}</div>
    </div>`;
    if(l.id==='code')return `<div class="${style}"><b>${l.sample}</b>${l.lines.map((x,i)=>`<label><input type="checkbox" ${i===0?'checked':''}><span>${x}</span></label>`).join('')}</div>`;
    if(l.id==='study')return `<div class="${style}"><b>${l.sample}</b>${l.lines[0]}<details><summary>核对答案</summary>${l.lines.slice(1).join('<br>')}</details></div>`;
    return `<div class="${style}"><b>${l.sample}</b>${l.lines.map(x=>`<span>${x}</span>`).join('')}</div>`;
  }
  function lesson(l){
    const options=toolsFor(l);
    Workshop.visit(l);
    const sequence=location.hash==='#academy'?Workshop.ordered().filter(Workshop.filter):lessons;
    const at=sequence.indexOf(l);
    const next=at<0?lessons[lessons.indexOf(l)+1]:sequence[at+1];
    const skill=skillItems.find(s=>s.slug===l.skill);
    openStudy(l.id,'教程',`<div class="lesson"><p class="lessonKicker">第 ${l.level} 阶段 · ${levels[l.level-1]}　约 ${l.minutes} 分钟</p><h2 id="detailTitle">${l.title}</h2>
      ${Workshop.controls(l)}
      <h3>成品示例</h3>${exhibit(l)}
      ${Workshop.task(l.id)?'<button class="assistLink" data-job="'+l.id+'">进入实战工作台，分步练习 →</button>':''}
      <h3>可选工具</h3><div class="resourceLinks">${options.map(({d})=>claim(d,d.name)).join('')}</div>
      <p>${l.cost||'使用已有对话额度可先试做，超额或使用付费功能前请核对价格。'}</p>
      <h3>跟着做</h3><ol>${l.steps.map(s=>'<li>'+s+'</li>').join('')}</ol>
      <div class="exampleBox">${l.prompt}<button data-template="${l.id}">填写并复制模板 →</button></div>
      <h3>遇到问题</h3><p>${l.fix}</p><h3>完成检查</h3><p>${l.check}</p>
      <div class="resourceLinks">${l.kit===undefined?'':`<button data-helper="academy" data-lesson-kit="${l.kit}">查看国内外组合与整套收藏</button>`}
      ${skill?`<button data-study-skill="${skill.slug}">选学技能 · ${esc(skill.name)}</button>`:''}</div>
      <p class="privacy practiceNote"></p>
      <button class="primary wide" id="nextClass">${next?'下一课 · '+next.title:'回到学习路线'}</button></div>`);
    Workshop.sync();
    $('#nextClass').onclick=()=>{
      if(next)lesson(next);
      else {popup.close();location.hash='academy';window.scrollTo(0,0)}
    };
  }
  function init(){
    $('#scenes').innerHTML=scenes.map(([name],n)=>`<button data-use="${n}"><i class="sceneIcon" aria-hidden="true" style="--tile:${n}"></i>${name}</button>`).join('');
    const mobile=matchMedia('(max-width:760px)');
    function placeSkills(){
      if(mobile.matches)$('.actions').prepend($('#skillsTab'));
      else $('#benefitsTab').before($('#skillsTab'));
    }
    placeSkills();
    mobile.addEventListener('change',placeSkills);
    $('#moreScenes').onclick=()=>{
      const expanded=$('#scenes').classList.toggle('expanded');
      $('#moreScenes').setAttribute('aria-expanded',expanded);
      $('#moreScenes span').textContent=expanded?'收起':'展开全部';
      if(!expanded&&scene>=8){scene=-1;render()}
    };
    $('#toolGroups').innerHTML=groups.map((g,n)=>`<button data-curation="${n}">${g}</button>`).join('');
    popup.addEventListener('close',()=>{
      if(!popup.open){
        trail.length=0;
        drafts.clear();
        if($('#panel').dataset.view||$('#manual'))$('#panel').replaceChildren();
      }
    });
    const input=$('#toolQuery');
    Prompts.init(classes);Treasure.init();
    Chooser.init();
    Workshop.init(openStudy,reset=>{if(reset)level=0;classes()},key=>{
      if(!popup.open||trail.at(-1)?.key!==key||!$('.panelBack'))return false;
      $('.panelBack').click();return true;
    });
    const sheet=$('#filterSheet');
    sheet.addEventListener('cancel',e=>{e.preventDefault();togglePanel(false)});
    sheet.onclick=e=>{if(e.target===sheet)togglePanel(false)};
    $('#closeSheet').onclick=()=>togglePanel(false);
    $('#resetSheet').onclick=()=>{
      selected.clear();expanded=false;input.value='';scene=-1;group=groups[0];render();
      $('#tagChoices').scrollTop=0;
    };
    mobile.addEventListener('change',()=>togglePanel(!$('#tagPanel').hidden));
    window.addEventListener('hashchange',()=>togglePanel(false));
    $('#tagToggle').onclick=()=>togglePanel($('#tagPanel').hidden);
    $('#tagDone').onclick=()=>{
      togglePanel(false);
      $('#tagToggle').focus({preventScroll:true});
      $('.catalogBar').scrollIntoView({block:'start'});
    };
    $('#exploreHub').addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!$('#tagPanel').hidden){togglePanel(false);$('#tagToggle').focus()}
    });
    const reset=()=>{selected.clear();expanded=false;togglePanel(false);input.value='';scene=-1;group=groups[0];$('#toolGroups').scrollLeft=0;render()};
    $('#exploreTop').onclick=()=>window.scrollTo(0,0);
    $('#allTab').addEventListener('click',reset);
    $('.brand').addEventListener('click',reset);
    $('#clearTools').onclick=reset;
    $('#clearScene').onclick=()=>{scene=-1;render()};
    $('#toolClear').onclick=()=>{input.value='';render();input.focus()};
    input.oninput=()=>{scene=-1;group=groups[0];$('#toolGroups').scrollLeft=0;render()};
    $('#toolSearch').onsubmit=e=>{
      e.preventDefault();input.blur();
      if(/平替|替代/.test(input.value))return Assistant.alternatives(input.value);
      render();($('#relatedResults').hidden?$('.catalogBar'):$('#relatedResults')).scrollIntoView({block:'start'});
    };
    document.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if(!b){
        const card=e.target.closest('[data-card]');
        if(card&&!e.target.closest('a')&&!window.getSelection()?.toString())product(byTool(card.dataset.card));
        return;
      }
      const x=b.dataset;
      if(x.toolTag)return changeTag(x.toolTag,b);
      if(b.id==='allFeatures'){
        expanded=!expanded;
        renderTags(Explore.live(),document.querySelectorAll('.toolCard').length);
        $('#allFeatures').focus({preventScroll:true});
        if(!expanded)$('#tagPanel').scrollIntoView({block:'nearest'});
        return;
      }
      const previous=trail.at(-1);
      if(b.closest('#panel')&&$('.panelBack')&&previous&&((x.lesson===previous.key&&previous.label==='教程')||
        (x.template===previous.key&&previous.label==='模板')||(x.product===previous.key&&previous.label==='工具详情'))){
        $('.panelBack').click();
        return;
      }
      if(x.flip!==undefined){
        const deck=b.closest('.exhibit');
        const page=byLesson(x.deck).pages[+x.flip];
        deck.querySelector('.samplePage b').textContent=page[0];
        deck.querySelector('.samplePage span').textContent=page[1];
        for(const item of deck.querySelectorAll('[data-flip]'))item.setAttribute('aria-pressed',item===b);
      }else if(x.use!==undefined){scene=scene===+x.use?-1:+x.use;group=groups[0];input.value='';render()}
      else if(x.curation!==undefined){group=groups[x.curation];render();b.scrollIntoView({inline:'nearest',block:'nearest'})}
      else if(x.resetTools!==undefined)reset();
      else if(x.level!==undefined){
        if(x.resetClass!==undefined){$('#classQuery').value='';Prompts.reset()}
        level=+x.level;Workshop.resetRoute();Workshop.dashboard();classes();
      }else if(x.product)product(byTool(x.product));
      else if(x.lesson)lesson(byLesson(x.lesson));
      else if(x.template)Prompts.editor(Prompts.find(x.template),openStudy,drafts,exhibit);
      else if(x.studySkill){
        const d=skillItems.find(s=>s.slug===x.studySkill);
        if(d)skillDetails(d);
      }
    });
  }
  return {init,show,render,toolCard};
})();
