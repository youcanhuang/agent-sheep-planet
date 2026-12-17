'use strict';
const Assistant=(()=>{
  let cycle=0, kit=Toolkit.kits[0];
  const active=ids=>ids.map(id=>deals.find(d=>d.id===id)).filter(d=>d&&isActive(d));
  const skills=()=>kit.skills.map(slug=>skillItems.find(d=>d.slug===slug)).filter(Boolean);
  const heading=name=>`<h2 id="detailTitle">${name}</h2>`;
  const choices=(key,names)=>`<div class="choices">${names.map((name,i)=>
    `<button data-${key}="${i}">${name}</button>`).join('')}</div>`;
  function select(key,index){
    for(const b of document.querySelectorAll('#panel [data-'+key+']')){
      b.setAttribute('aria-pressed',String(+b.dataset[key]===index));
    }
  }
  function product(d,task=false){
    return `<div class="assistRow">${logo(d)}
      <button class="inspect" data-inspect="${d.id}"><strong>${d.name}</strong><span>${d.benefit}</span>
      ${checkLine(d)}</button>
      <div class="assistActions">${task?Planet.markButton(d):saveButton(d)}
      <a target="_blank" rel="noopener noreferrer" href="${d.url}" aria-label="打开${d.name}官网">官网 ↗</a></div>
      ${task?'':`<details><summary>使用限制 · ${d.cycle}</summary>${d.limits}</details>`}</div>`;
  }
  function tasks(){
    openDialog(heading('每日清单')+choices('period',['今天','本周','本月'])+
      `<div id="taskRows"></div><p class="introText">去官网确认额度后手动标记。每天标记一项每日福利即可打卡。清单按北京时间每日、周一、每月 1 日零点更新。平台到账时间以官网为准。</p>
      <button class="assistLink" data-tool="journal">查看领取记录 →</button>`);
    update();
  }
  function update(){
    const live=allDeals().filter(isActive);
    const rows=i=>live.filter(d=>d.cycle===Toolkit.cycles[i]);
    const day=rows(0);
    $('#taskCount').textContent=day.length?day.filter(Planet.marked).length+'/'+day.length:'';
    if(!popup.open)return;
    if($('#taskRows')){
      select('period',cycle);
      const list=rows(cycle),done=list.filter(Planet.marked).length,streak=Planet.dailyStreak();
      const complete=done>0&&done===list.length;
      $('#taskRows').innerHTML=`<div class="progressBox ${complete?'complete':''}" role="status">
        <img src="assets/sheep.png" alt="" width="46" height="38">
        <div><b>${complete?'全部完成！':'已完成 '}${done} / ${list.length}</b>
        <span>${cycle===0?'连续打卡 '+streak+' 天':Toolkit.cycles[cycle]}</span></div>
        <progress aria-label="清单进度" max="${list.length||1}" value="${done}"></progress></div>`+
        (list.map(d=>product(d,true)).join('')||'<p>本期暂无可领取的福利。</p>');
    }
    if($('#altResults'))suggest();
    if($('#kitProducts')){
      $('#kitProducts').innerHTML=active(kit.ids).map(d=>product(d)).join('');
      refreshSkills();
    }
  }
  function alternatives(value=''){
    openDialog(heading('免费平替搜索')+`<p class="introText">输入产品名或用途，看看哪些步骤能免费完成。</p>
      <form id="altForm"><input id="altQuery" type="search" aria-label="搜索免费平替" maxlength="120"
      placeholder="试试 Cursor 或做 PPT"><button class="primary">查找</button></form>`+
      choices('alternative',Toolkit.topics.map(t=>t.name))+
      `<label class="checkField"><input id="verifiedAlt" type="checkbox">只看已核对</label>
      <div id="altResults" aria-live="polite"></div>`);
    $('#altQuery').value=value;
    $('#altQuery').oninput=$('#verifiedAlt').onchange=suggest;
    $('#altForm').onsubmit=e=>{e.preventDefault();suggest();$('#altQuery').blur()};
    suggest();
  }
  function suggest(){
    const q=$('#altQuery').value.trim();
    const topic=q?Toolkit.lookup(q):Toolkit.topics[0];
    select('alternative',Toolkit.topics.indexOf(topic));
    if(!topic){
      $('#altResults').innerHTML='<p class="note">暂未收录这个需求。点上面的产品名，或换成「写代码」「论文」「生图」等用途。</p>';
      return;
    }
    const list=active(topic.ids).filter(d=>!$('#verifiedAlt').checked||d.check==='matched');
    $('#altResults').innerHTML=`<h3>${topic.name} · ${topic.task}</h3><p>${topic.note}</p>`+
      (list.map(d=>product(d)).join('')||'<p class="note">暂无符合条件的在架工具。</p>');
  }
  function kits(){
    openDialog(heading('AI 工具组合')+choices('kit',Toolkit.kits.map(k=>k.name))+
      `<div id="kitBody"></div>`);
    showKit();
  }
  function showKit(){
    select('kit',Toolkit.kits.indexOf(kit));
    $('#kitBody').innerHTML=`<h3>${kit.aim}</h3>
      <ol>${kit.steps.map(s=>`<li>${s}</li>`).join('')}</ol>
      <div class="starter">${kit.prompt}<button class="assistLink" id="copyStarter">复制提示词</button></div>
      <button class="primary" id="saveKit">一键收藏整套</button>
      <div id="kitMessage" role="status"></div>
      <h3>工具与免费额度</h3><div id="kitProducts">${active(kit.ids).map(d=>product(d)).join('')}</div>
      <h3>搭配技能</h3><p>技能需兼容的助手，部分服务另计费。请先查看教程和许可。</p>
      <div id="kitSkills"></div>`;
    refreshSkills();
    $('#copyStarter').onclick=e=>copyText(kit.prompt,e.currentTarget);
    $('#saveKit').onclick=saveKit;
  }
  function refreshSkills(){
    if(!popup.open||!$('#kitSkills'))return;
    const items=skills();
    $('#kitSkills').innerHTML=items.map(d=>
      `<button class="skillChoice" data-tutorial="${d.slug}">${icon(skillTopics[d.category])}${esc(d.name)}<span>查看教程 →</span></button>`
    ).join('')+(items.length===kit.skills.length?'':'<button id="retryKit" class="assistLink">技能目录未就绪，点此重试</button>');
    if($('#retryKit'))$('#retryKit').onclick=loadSkills;
    const incomplete=active(kit.ids).length!==kit.ids.length;
    $('#saveKit').disabled=items.length!==kit.skills.length||incomplete;
    $('#saveKit').textContent=incomplete?'部分工具已下架':items.length!==kit.skills.length?'等待技能目录加载':'一键收藏整套';
  }
  function saveKit(){
    const tools=active(kit.ids),items=skills();
    if(tools.length!==kit.ids.length||items.length!==kit.skills.length)return;
    for(const d of tools)if(!saved.has(d.id)){saved.add(d.id);Planet.noteSaved(d.id)}
    for(const d of items)skillSaved.add(d.id);
    const stored=persist('saved',[...saved])&&persist('skillSaved',[...skillSaved]);
    render();renderSkills();
    $('#kitMessage').textContent=stored?`已收藏 ${tools.length} 个工具和 ${items.length} 个技能，在「我的收藏」中分栏查看。`:'保存不完整，部分收藏仅本次有效。';
  }
  function inspect(b){
    const back=$('#kitBody')?kits:$('#taskRows')?tasks:alternatives;
    const q=$('#altQuery')?.value, checked=$('#verifiedAlt')?.checked, y=popup.scrollTop;
    const d=b.dataset.tutorial?skills().find(x=>x.slug===b.dataset.tutorial):active([b.dataset.inspect])[0];
    if(!d)return;
    if(d.skill)skillDetails(d);else details(d);
    $('.close').insertAdjacentHTML('afterend','<button class="assistLink" id="backHelper">← 返回'+
      (back===kits?'工具组合':back===tasks?'清单':'平替搜索')+'</button>');
    $('#backHelper').onclick=()=>{
      back(q);
      if(checked){$('#verifiedAlt').checked=true;suggest()}
      popup.scrollTop=y;
    };
  }
  function init(){
    document.addEventListener('click',event=>{
      const b=event.target.closest('[data-helper],[data-period],[data-alternative],[data-kit],[data-inspect],[data-tutorial]');
      if(!b)return;
      const data=b.dataset;
      if(data.helper==='tasks'){cycle=0;tasks()}
      else if(data.helper==='kits')kits();
      else if(data.helper==='alternatives')alternatives(query.value);
      else if(data.period!==undefined){cycle=+data.period;update()}
      else if(data.alternative!==undefined&&b.closest('#panel .choices')){
        $('#altQuery').value=Toolkit.topics[+data.alternative].name;suggest();
      }else if(data.kit!==undefined){kit=Toolkit.kits[+data.kit];showKit()}
      else if(data.inspect||data.tutorial)inspect(b);
    });
  }
  return {init,update,refreshSkills,alternatives};
})();
