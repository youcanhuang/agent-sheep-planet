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
    plan.lesson||(scene>=0&&t.scenes.includes(scene)?scenes[scene][2]:t.lesson));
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
    $('#tagPanel').hidden=!open;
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
    $('#dealsHub').hidden=!benefits;
    $('#schoolHub').hidden=!school;
    $('#exploreHub').hidden=school||benefits||skillMode();
    const active=school?'academyTab':hash==='#benefits'?'benefitsTab':hash==='#skills'?'skillsTab':
      hash==='#saved'||hash==='#saved-skills'?'savedTab':'allTab';
    for(const link of document.querySelectorAll('header a:not(.brand)')){
      if(link.id===active)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    if(school)schoolPage(hash==='#templates');
    $('#guide span').textContent=benefits?'领取指南':'新手指南';
  }
  function toolCard(t){
    const {d}=t;
    const fee=Explore.fee(d);
    const label=t.scenes.includes(scene)?scene:t.scenes.includes(plan.scene)?plan.scene:t.scenes[0];
    return `<article class="toolCard" data-card="${t.id}">
      <div class="product">${logo(d)}<div class="identity"><h2><button data-product="${t.id}">${d.name}</button></h2>
      <p>${scenes[label][0]} · ${d.market}版</p></div></div>${saveButton(d)}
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
    if(l){
      const course=plan.raw.includes('小红书')&&plan.raw.includes('封面')?byLesson('social'):l;
      rows.push(item('lesson',course.id,'实战教程',course.title,'BookOpen'));
      rows.push(item('template',l.id,'提示词模板',l.type,'BookMarked'));
    }
    if(skill)rows.push(item('study-skill',skill.slug,'相关技能',skill.name,'CodeXml'));
    if(offer)rows.push(item('open',offer.id,'福利与限制',offer.name,'Gift'));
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
    $('#filterNote').textContent=group==='国内版'?'按产品版本分类，实际可用地区以官网为准。':group==='有免费额度'||plan.free?'仅显示免费额度已核对的工具。':'';
    resources(list);
    const msg=$('#relatedResults').hidden?'试试更短的关键词，或清空筛选。':'上方有相关内容，也可以换个关键词。';
    $('#toolGrid').innerHTML=list.map(toolCard).join('')||`<div class="emptyTools"><h3>没有匹配的工具</h3><p>${msg}</p><button data-reset-tools>查看全部工具</button><a href="#benefits">查找福利与模型</a></div>`;
  }
  function product(t){
    if(!t)return;
    const {d}=t,l=lessonFor(t);
    const similar=Explore.live().filter(x=>x.id!==t.id&&x.scenes.includes(t.scenes[0])).slice(0,3);
    const related=lessons.filter(x=>x.id!==l.id&&x.tools.split(' ').includes(t.id)).slice(0,2);
    const skill=skillItems.find(s=>s.slug===l.skill);
    openStudy(t.id,'工具详情',`<div class="product">${logo(d)}<div class="identity"><h2 id="detailTitle">${d.name}</h2><p>${difficulty[t.level]} · ${d.market}版</p></div></div>
      <h3>能帮你做什么</h3><p>${t.outcome}。</p>
      <dl class="toolFacts"><dt>主要功能</dt><dd>${t.use}</dd><dt>使用特点</dt><dd>${t.feature}</dd>
      ${t.access.length?'<dt>使用方式</dt><dd>'+t.access.join('、')+'</dd>':''}
      <dt>适用场景</dt><dd>${t.scenes.map(i=>scenes[i][0]).join('、')}</dd></dl>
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
      <label class="classSearch">${icon('Search')}<input type="search" id="classQuery" aria-label="搜索${templates?'模板':'课程'}" placeholder="搜索主题、标签或工具" maxlength="80"></label></div>
      ${templates?'':'<div class="studyPath" role="group" aria-label="学习阶段">'+['全部课程',...levels].map((x,i)=>`<button data-level="${i}">${i?'<b>0'+i+'</b> ':''}${x}</button>`).join('')+'</div>'}
      <div id="courseGrid"></div>`;
    $('#classQuery').oninput=classes;
    classes();
  }
  function classes(){
    const templates=location.hash==='#templates';
    const q=Explore.intent($('#classQuery').value);
    const tagged=Explore.tagLessons($('#classQuery').value);
    for(const b of document.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',+b.dataset.level===level);
    const cards=lessons.map(l=>{
      const names=toolsFor(l).map(t=>t.d.name);
      if(level&&level!==l.level)return '';
      if(q.raw&&!tagged.has(l.id)&&q.lesson!==l.id&&![...names,l.title,l.sample,l.type,l.prompt,levels[l.level-1]].some(text=>Explore.compact(text).includes(q.key||q.raw)))return '';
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
    openStudy(l.id,'教程',`<div class="lesson"><p class="lessonKicker">第 ${l.level} 阶段 · ${levels[l.level-1]}　约 ${l.minutes} 分钟</p><h2 id="detailTitle">${l.title}</h2>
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
    openStudy(l.id,'模板',`<div class="lesson"><h2 id="detailTitle">${l.type}模板</h2>
      <p>可搭配 ${toolsFor(l).map(t=>t.d.name).join('、')} 等工具。仅在本页拼接文字，关闭后清空。请勿填写敏感信息。</p>
      <form id="makePrompt">${Object.entries(l.fields).map(([name,sample])=>`<label>${name}<textarea maxlength="3000" rows="2" placeholder="${sample}"></textarea></label>`).join('')}
      <div class="resourceLinks"><button type="button" id="fillExample">填入示例</button><button type="reset">清空</button></div>
      <h3>提示词预览</h3><output id="promptPreview"></output>
      <button class="primary wide">复制提示词</button><p role="status" id="copyMessage"></p></form>
      <h3>效果示例</h3>${exhibit(l)}<button class="assistLink" data-lesson="${l.id}">查看完整教程 →</button></div>`);
    const form=$('#makePrompt'),fields=[...form.querySelectorAll('textarea')],preview=$('#promptPreview');
    const update=()=>{
      drafts.set(l.id,fields.map(f=>f.value));
      preview.textContent=promptFor(l,Object.fromEntries(Object.keys(l.fields).map((key,i)=>[key,fields[i].value])));
      $('#copyMessage').textContent=fields.some(f=>!f.value.trim())?'未填内容会保留为【占位文字】。':'';
    };
    fields.forEach((f,i)=>f.value=drafts.get(l.id)?.[i]||'');
    form.oninput=update;
    form.onreset=e=>{e.preventDefault();fields.forEach(f=>f.value='');update()};
    $('#fillExample').onclick=()=>{fields.forEach(f=>f.value=f.placeholder);update()};
    form.onsubmit=e=>{e.preventDefault();copyText(preview.textContent,form.querySelector('.primary'))};
    update();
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
