'use strict';
const Chooser=(()=>{
  const states={reachable:'官网有响应',restricted:'可能需要访问验证',region:'检测到地区限制',missing:'入口可能已变更',unknown:'入口待复查'};
  let report=null;
  function status(d,data=report,now=Date.now()){
    if(!Number.isSafeInteger(data?.at)||data.at>now+600000||now-data.at>36*3600000||!Array.isArray(data.rows))return '';
    const row=data.rows.find(r=>r?.id===d.id&&r.url===d.url);
    return row&&Object.hasOwn(states,row.state)?row.state:'';
  }
  function linkInfo(d,statusOnly=false){
    const s=status(d);
    const other=(url,name)=>!statusOnly&&url&&url!==d.url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`:'';
    return `<div class="linkInfo"><span class="${s==='reachable'?'okLink':''}">${states[s]||'暂无近期入口检查'}${s?' · '+dateStamp(report.at):''}</span>
      ${other(d.source,d.sourceLabel||'官方规则')}${other(d.termsURL,'软件许可')}${other(d.appStore,'应用商店')}</div>`;
  }
  async function loadStatus(){
    try{
      const r=await fetch('entrances.json',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(9000)});
      if(!r.ok)return;
      const next=await r.json();
      if(!Array.isArray(next?.rows)||next.rows.length>200)return;
      report=next;
      syncLinks();
    }catch{/* 入口报告暂不可用时仍可正常使用工具和福利。 */}
  }
  function syncLinks(){
    for(const el of document.querySelectorAll('[data-link-info]')){
      const t=Explore.live().find(t=>t.id===el.dataset.linkInfo);
      if(t)el.innerHTML=linkInfo(t.d,el.hasAttribute('data-status-only'));
    }
  }
  function alternatives(t,all){
    const score=x=>Number(x.ability===t.ability)*5+Number(x.lesson===t.lesson)*4+
      Number(x.feature===t.feature)*3+x.scenes.filter(i=>t.scenes.includes(i)).length;
    return all.filter(x=>x.id!==t.id&&score(x)>0).sort((a,b)=>score(b)-score(a)).slice(0,3);
  }
  function profile(t){
    const {d}=t,[audience,strength,limit,verify]=t.notes||ToolNotes[t.id];
    return `<div class="outcome"><small>能帮你做什么</small><strong>${t.outcome}</strong><span>适合${audience}</span></div>
      <div class="tradeoffs"><div><h3>擅长的事</h3>${strength}。</div><div><h3>需要留意</h3>${limit}。</div></div>
      <dl class="toolFacts"><dt>主要功能</dt><dd>${t.use}</dd><dt>使用特点</dt><dd>${t.feature}</dd>
      ${t.access.length?'<dt>使用方式</dt><dd>'+t.access.join('、')+'</dd>':''}
      <dt>适用场景</dt><dd>${t.scenes.map(i=>Explore.scenes[i][0]).join("、")}</dd></dl>
      <h3>跟着做一次</h3><ol class="firstTry"><li>${d.steps[0]}</li><li>${t.example}
      <button id="trySample">复制示例</button></li><li>${verify}</li></ol>`;
  }
  const picked=new Set();
  function toggleButton(t){
    const on=picked.has(t.id);
    return `<button data-pick="${t.id}" aria-label="${on?'移出对比':'加入对比'} · ${esc(t.d.name)}" aria-pressed="${on}">${icon(on?'Check':'LayoutList')}对比</button>`;
  }
  function refresh(){
    const items=Explore.live();
    for(const id of picked)if(!items.some(t=>t.id===id))picked.delete(id);
    for(const el of document.querySelectorAll('[data-pick]')){
      const on=picked.has(el.dataset.pick);
      if(el.getAttribute('aria-pressed')===String(on))continue;
      const t=items.find(t=>t.id===el.dataset.pick);
      if(!t)continue;
      el.setAttribute('aria-pressed',on);
      el.setAttribute('aria-label',(on?'移出对比':'加入对比')+' · '+t.d.name);
      el.innerHTML=icon(on?'Check':'LayoutList')+'对比';
    }
    $('#toolDock').hidden=!picked.size||$('#exploreHub').hidden;
    $('#toolDock span').textContent=picked.size+' / 3';
    const note=$('#compareCurrent');
    if(note){
      note.hidden=!picked.size;
      note.textContent='查看对比（'+picked.size+'）';
      const btn=note.previousElementSibling;
      btn.lastChild.textContent=picked.has(btn.dataset.pick)?'移出对比':'加入对比';
    }
  }
  function compare(message=''){
    const all=Explore.live();
    const items=[...picked].map(id=>all.find(t=>t.id===id)).filter(Boolean);
    const options=all.filter(t=>!picked.has(t.id));
    const fields=[
      ['适合谁',t=>(t.notes||ToolNotes[t.id])[0]],['使用结果',t=>t.outcome],['主要功能',t=>t.use],
      ['擅长的事',t=>(t.notes||ToolNotes[t.id])[1]],['使用限制',t=>(t.notes||ToolNotes[t.id])[2]],
      ['上手难度',t=>Explore.difficulty[t.level]],['使用方式',t=>t.d.market+'版 · '+(t.access.join('、')||'请查看官网')],
      ['费用额度',t=>Explore.fee(t.d)+'<br>'+(t.d.check==='matched'?t.d.benefit:'请先查看官方规则')],
      ['费用条件',t=>t.d.limits],['核对状态',t=>checkLine(t.d)],
      ['官方入口',t=>linkInfo(t.d)+claim(t.d,'去官网')]
    ];
    openDialog(`<div id="toolMatch"><h2 id="detailTitle">工具对比</h2>
      <p role="status">${message||'最多同时比较 3 款。优缺点根据站内示例整理，费用以官网为准。'}</p>
      <div class="matchControls">${items.length<3?`<select id="addTool" aria-label="添加工具"><option value="">＋ 选择要对比的工具</option>
      ${options.map(t=>`<option value="${t.id}">${t.d.name} · ${t.ability}</option>`).join('')}</select>`:''}
      ${items.length?'<button id="emptyMatch">清空对比</button>':''}</div>
      ${items.length?`<div class="matchScroll" role="region" tabindex="0" aria-label="工具对比表，可横向滚动"><table>
      <thead><tr><th scope="col">对比项</th>${items.map(t=>`<th scope="col"><button data-product="${t.id}">${logo(t.d)}${t.d.name}</button><button data-remove-tool="${t.id}" aria-label="移除 ${t.d.name}">移除</button></th>`).join('')}</tr></thead>
      <tbody>${fields.map(([name,content])=>`<tr><th scope="row">${name}</th>${items.map(t=>`<td>${content(t)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`:''}</div>`);
    const select=$('#addTool');
    if(select)select.onchange=()=>{if(select.value)toggle(select.value)};
    if($('#emptyMatch'))$('#emptyMatch').onclick=()=>{picked.clear();refresh();compare()};
  }
  function toggle(id){
    if(!Explore.live().some(t=>t.id===id))return;
    if(picked.has(id))picked.delete(id);
    else if(picked.size>=3)return compare('已选满 3 款，请先移除一款。');
    else picked.add(id);
    refresh();
    if(popup.open&&$('#toolMatch'))compare();
  }

  const historyKey='toolSearches';
  function nextHistory(old,value){
    const term=value.trim();
    const safe=Array.isArray(old)?old.filter(q=>typeof q==='string'&&q.trim()&&q.length<=120):[];
    if(!term||term.length>120)return safe.slice(0,6);
    return [term,...safe.filter(q=>Explore.compact(q)!==Explore.compact(term))].slice(0,6);
  }
  function suggest(value,history,items){
    const key=Explore.compact(value);
    if(!key)return history.map(s=>[s,'最近搜索']);
    const matches=s=>Explore.compact(s).includes(key);
    const result=new Map();
    for(const t of items)if(matches(t.d.name))result.set(t.d.name,'工具');
    for(const t of items)for(const tag of [t.ability,t.feature])if(matches(tag))result.set(tag,'标签');
    const {lesson}=Explore.intent(value);
    for(const l of Learning.lessons)if(l.id===lesson||matches(l.title)||matches(l.type))result.set(l.type,'练习');
    if(typeof Utility!=='undefined')for(const t of Utility.match(key))result.set(t.title,'百宝箱');
    if(typeof Prompts!=='undefined')for(const t of Prompts.matches(key))result.set(t.title,'模板');
    for(const q of history)if(matches(q)&&!result.has(q))result.set(q,'最近搜索');
    return [...result].slice(0,6);
  }
  function search(){
    const input=$('#toolQuery'),form=$('#toolSearch'),box=$('#searchHints'),list=$('#hintList');
    let recent=nextHistory(read(historyKey,[]),''),index=-1,rows=[];
    let remember=read('rememberQueries',true)!==false;
    const enabled=()=>remember;
    function hide(){
      box.hidden=true;index=-1;input.setAttribute('aria-expanded','false');
      input.removeAttribute('aria-activedescendant');
    }
    function draw(){
      index=-1;input.removeAttribute('aria-activedescendant');
      rows=suggest(input.value,enabled()?recent:[],Explore.live());
      if(!rows.length&&input.value.trim())return hide();
      list.innerHTML=rows.map(([q,type],i)=>`<button type="button" tabindex="-1" role="option" aria-selected="false" id="hint-${i}" data-hint="${i}">${icon(type==='最近搜索'?'Clock3':'Search')}<span>${esc(q)}</span><small>${type}</small></button>`).join('');
      $('#hintTitle').textContent=input.value.trim()?'搜索建议':rows.length?'最近搜索':'试试这些任务';
      $('#quickHints').hidden=!!rows.length;
      $('#forgetSearch').hidden=!recent.length||!enabled();
      $('#rememberSearch').checked=enabled();
      box.hidden=false;input.setAttribute('aria-expanded','true');
    }
    function choose(i){
      if(!rows[i])return;
      input.value=rows[i][0];input.dispatchEvent(new Event('input',{bubbles:true}));form.requestSubmit();
    }
    input.addEventListener('focus',draw);
    input.addEventListener('click',draw);
    input.addEventListener('input',draw);
    input.addEventListener('keydown',e=>{
      if(e.isComposing)return;
      if(e.key==='Escape'){if(!box.hidden)e.preventDefault();hide();return}
      if(e.key==='Enter'&&index>=0&&!box.hidden){e.preventDefault();choose(index);return}
      if(!['ArrowUp','ArrowDown'].includes(e.key))return;
      if(box.hidden)draw();
      if(!rows.length)return;
      e.preventDefault();
      index=index===-1?(e.key==='ArrowDown'?0:rows.length-1):(index+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;
      [...list.children].forEach((b,i)=>b.setAttribute('aria-selected',i===index));
      input.setAttribute('aria-activedescendant','hint-'+index);
      list.children[index].scrollIntoView({block:'nearest'});
    });
    form.addEventListener('submit',()=>{
      if(enabled()){
        recent=nextHistory(recent,input.value);
        if(!persist(historyKey,recent))toast('搜索记录仅本次有效');
      }
      hide();
    });
    list.onclick=e=>{const b=e.target.closest('[data-hint]');if(b)choose(+b.dataset.hint)};
    $('#quickHints').onclick=e=>{
      if(!e.target.matches('button'))return;
      input.value=e.target.textContent;input.dispatchEvent(new Event('input',{bubbles:true}));form.requestSubmit();
    };
    $('#forgetSearch').onclick=()=>{
      recent=[];
      if(!persist(historyKey,[]))toast('无法清空本机存储，请检查浏览器权限');
      draw();input.focus();
    };
    $('#rememberSearch').onchange=e=>{
      remember=e.target.checked;
      if(!persist('rememberQueries',remember))toast('浏览器未允许保存设置');
      draw();
    };
    const outside=e=>{if(!form.contains(e.target)&&!box.contains(e.target))hide()};
    document.addEventListener('click',outside);
    document.addEventListener('keyup',e=>{if(e.key==='Tab')outside(e)});
    window.addEventListener('hashchange',hide);
  }
  function init(){
    search();
    $('#openCompare').onclick=$('#toolDock').onclick=()=>compare();
    document.addEventListener('click',e=>{
      const b=e.target.closest('[data-pick],[data-remove-tool],#compareCurrent');
      if(!b)return;
      if(b.id==='compareCurrent')compare();
      else toggle(b.dataset.pick||b.dataset.removeTool);
    });
    loadStatus();
    setInterval(()=>{if(!document.hidden)loadStatus()},3600000);
  }
  return {init,status,linkInfo,toggleButton,refresh,profile,alternatives,suggest,nextHistory,syncLinks};
})();
