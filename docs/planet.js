'use strict';
const Planet = (()=>{
  let log=null,lines=new Map(),logState='正在读取额度记录';
  const compareIds=new Set(), claimed=new Map(), savedSince=new Map();
  const preferences={goal:'做短视频',role:'不限身份',market:'不限',checked:false};
  const amount=(d,n)=>n.toLocaleString('zh-CN')+' '+Insights.units[d.id];
  const find=id=>allDeals().find(d=>d.id===id);
  const recent=d=>lines.get(d.id)||[];
  const midnight=()=>Date.parse(today()+'T00:00:00+08:00');
  const formatChange=(d,p)=>amount(d,p.prior)+' → '+amount(d,p.n);
  const title=(name,subtitle='')=>'<h2 id="detailTitle">'+name+'</h2>'+(subtitle?'<p class="introText">'+subtitle+'</p>':'');
  const options=(list,sel)=>list.map(s=>'<option'+(s===sel?' selected':'')+'>'+s+'</option>').join('');
  function acceptLog(data){
    if(!Insights.validate(data,Date.now())||(log&&data.at<log.at))return false;
    log=data; lines=Insights.timelines(data.samples);
    return true;
  }
  async function loadHistory(signal){
    try{
      const response=await fetch(new URL('quota-history.json',location.protocol==='file:'?site:document.baseURI),
        {cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal});
      if(!response.ok)throw Error();
      const data=await response.json();
      if(!acceptLog(data))throw Error();
      logState='';persist('quotaLog',data);
    }catch{
      logState=log?'历史同步失败，显示上次记录':'额度历史暂不可用';
    }
    update();
    if(popup.open&&popup.dataset.deal)refreshHistory(popup.dataset.deal);
  }
  function digest(){
    const active=allDeals().filter(isActive);
    const news=active.filter(isNew),due=active.filter(d=>inCollection(d,'7 天内截止')).sort((a,b)=>days(a)-days(b));
    const up=[],down=[];
    for(const d of active){
      const changes=Insights.changes(recent(d),midnight());
      if(!changes.length)continue;
      const p=changes.at(-1);
      (p.n>p.prior?up:down).push({d,p});
    }
    return {news,due,up,down};
  }
  function mini(d,detail,extra=''){
    return '<div class="mini">'+logo(d)+'<button data-open="'+d.id+'"><strong>'+d.name+
      '</strong><span>'+detail+'</span></button>'+extra+'</div>';
  }
  function daily(){
    const {news,due,up,down}=digest();
    const latest=log?.samples.at(-1);
    const confirmed=latest&&latest[0]===log.at?Object.keys(latest[1]).length:0;
    const group=(label,items,draw)=>items.length?'<section><h3>'+label+'</h3>'+items.map(draw).join('')+'</section>':'';
    const metric=(label,n)=>'<div><b>'+n+'</b><span>'+label+'</span></div>';
    const changed=({d,p})=>mini(d,formatChange(d,p)+' · '+ctime(p.at).slice(11));
    openDialog(title('今日福利快报',today()+' · 北京时间')+
      '<div id="digest"><div class="metrics">'+metric('今日新增',news.length)+metric('7 天内截止',due.length)+
      metric('额度提升',log?up.length:'—')+metric('额度减少',log?down.length:'—')+'</div>'+
      group('今日新增',news,d=>mini(d,d.benefit))+
      group('7 天内截止',due,d=>mini(d,timeLabel(d)+' · '+d.benefit))+
      group('额度提升',up,changed)+group('额度减少',down,changed)+
      (!news.length&&!up.length&&!down.length&&log?'<p class="footnote">今天暂未记录到新福利或额度变动。</p>':'')+'</div>'+
      '<p class="footnote">'+(log?('本次已跟踪 '+confirmed+' 项数字额度，历史累计 '+lines.size+' 项。核对至 '+ctime(log.at)+'，按每项今天最后一次变动统计。'+logState):logState)+
      (catalogWarning?' '+catalogWarning:'')+'</p>'+
      '<button class="primary wide" data-tool="finder">让小羊按用途推荐</button>');
  }
  function historyBody(d){
    const list=recent(d);
    if(!Insights.units[d.id])return '<p>这项福利没有可连续核对的固定数字额度，请查看上方的适用条款。</p>';
    if(!list.length)return '<p>'+(logState||'还没有成功核对的记录。')+'</p>';
    const last=list.at(-1),diff=Insights.changes(list,0).at(-1);
    const summary=diff?'最近变动 '+dateStamp(diff.at)+' · '+formatChange(d,diff):
      list.length>1?'记录期内额度未变':'首次核对，等待下次对比';
    const rows=list.slice(-90).reverse();
    return '<p class="historySummary">'+summary+'</p><p class="footnote">'+
      list.length+' 次有效核对 · '+ctime(last.at)+' 更新'+(logState?' · '+logState:'')+'</p>'+
      '<ol class="historyList">'+rows.map(p=>'<li><time>'+dateStamp(p.at)+'</time><b>'+amount(d,p.n)+
      '</b><span>'+(p.prior===null?'首次':p.prior===p.n?'持平':(p.n>p.prior?'↑ ':'↓ ')+
        Math.abs((p.n/p.prior-1)*100).toLocaleString('zh-CN',{maximumFractionDigits:2})+'%')+'</span></li>').join('')+
      '</ol><p class="footnote">按成功核对的时间记录，最多展示最近 90 次。数据空缺时不推算。</p>';
  }
  function refreshHistory(id){
    const d=find(id);
    if(d&&$('#quotaRows'))$('#quotaRows').innerHTML=historyBody(d);
  }
  function detailsExtra(d){
    const c=Insights.conditions(d);
    return '<div class="conditionTags"><span>'+c.eligibility+'</span><span>'+c.card+'</span><span>'+c.renewal+'</span></div>'+
      '<details id="quotaTrail"><summary>福利变化历史</summary><div id="quotaRows">'+historyBody(d)+'</div></details>'+
      '<div class="dealOptions">'+markButton(d)+(isActive(d)?compareButton(d):'')+'</div>';
  }
  function finder(){
    openDialog('<div class="sheepTitle"><img src="assets/sheep.png" alt="">'+title('小羊帮你选工具')+'</div>'+
      '<p class="introText">选一个目标，再按身份和地区缩小范围。只在本机匹配。</p>'+
      '<div class="goalList">'+Object.keys(Insights.goals).map(g=>'<button data-goal="'+g+'">'+g+'</button>').join('')+'</div>'+
      '<div class="matchFields"><label>你的身份<select id="persona">'+options(Object.keys(Insights.roles),preferences.role)+
      '</select></label><label>产品地区<select id="region">'+options(['不限','国内','海外'],preferences.market)+'</select></label></div>'+
      '<label class="checkField"><input type="checkbox" id="matchedOnly" '+(preferences.checked?'checked':'')+'>只看已核对</label>'+
      '<div id="suggestions" aria-live="polite"></div>');
    $('#persona').onchange=e=>{preferences.role=e.target.value;matches()};
    $('#region').onchange=e=>{preferences.market=e.target.value;matches()};
    $('#matchedOnly').onchange=e=>{preferences.checked=e.target.checked;matches()};
    matches();
  }
  function matches(){
    document.querySelectorAll('[data-goal]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.goal===preferences.goal));
    const items=Insights.recommend(allDeals().filter(isActive),preferences);
    $('#suggestions').innerHTML='<h3>推荐工具与资源 · '+items.length+'</h3>'+
      (items.map(({d,why})=>mini(d,why+' · '+d.intro+'<br>'+d.benefit+(d.check==='matched'?'':' · 待核对'),compareButton(d))).join('')||
      '<p>暂时没有符合条件的福利。可以换个目标或放宽筛选条件。</p>')+
      (compareIds.size?'<button class="primary wide" data-tool="compare">查看对比（'+compareIds.size+'）</button>':'');
  }
  function compareButton(d){
    const on=compareIds.has(d.id);
    return '<button data-compare="'+d.id+'" aria-pressed="'+on+'" aria-label="'+(on?'从对比移除':'加入对比')+d.name+'">'+
      (on?'已选对比':'＋ 对比')+'</button>';
  }
  function compare(){
    const items=[...compareIds].map(find).filter(Boolean);
    const remaining=allDeals().filter(d=>isActive(d)&&!compareIds.has(d.id));
    const rows=[
      ['可用权益',d=>d.benefit],['刷新或期限',d=>timeLabel(d)],['适用对象',d=>terms(d)[0]],
      ['费用',d=>terms(d)[1]],['绑卡',d=>Insights.conditions(d).card],['续费',d=>Insights.conditions(d).renewal],
      ['核对状态',checkLine],['使用限制',d=>d.limits],['查看',d=>'<button data-open="'+d.id+'">详情与步骤</button>']
    ];
    openDialog(title('福利对比','最多选 3 项。不同产品的积分不能直接换算。')+
      '<div id="comparison">'+(items.length<3?'<label>添加福利<select id="compareAdd"><option value="">选择产品…</option>'+
        remaining.map(d=>'<option value="'+d.id+'">'+d.name+' · '+d.benefit+'</option>').join('')+'</select></label>':'')+
      (items.length?'<table><thead><tr><th scope="col">产品</th>'+items.map(d=>'<th scope="col">'+logo(d)+d.name+
        '<button data-compare="'+d.id+'" aria-label="移除'+d.name+'">移除</button></th>').join('')+'</tr></thead><tbody>'+
        rows.map(([s,fn])=>'<tr><th scope="row">'+s+'</th>'+items.map(d=>'<td>'+fn(d)+'</td>').join('')+'</tr>').join('')+
        '</tbody></table>':'<p>在这里选择产品，或在福利卡片上点「＋ 对比」。</p>')+'</div>');
    if($('#compareAdd'))$('#compareAdd').onchange=e=>{if(e.target.value)toggleCompare(e.target.value)};
  }
  function toggleCompare(id){
    if(compareIds.has(id))compareIds.delete(id);
    else{
      if(compareIds.size>=3){compare();$('#comparison').insertAdjacentHTML('afterbegin','<p role="status">已选满 3 项，移除一项后再添加。</p>');return}
      compareIds.add(id);
    }
    for(const b of document.querySelectorAll('[data-compare]')){
      if(b.dataset.compare===id&&!b.closest('#comparison'))b.outerHTML=compareButton(find(id));
    }
    update();
    if(popup.open&&$('#comparison'))compare();
    else if(popup.open&&$('#suggestions'))matches();
    else if(!popup.open)toast(compareIds.has(id)?'已加入对比，点「查看对比」打开':'已移出对比');
  }
  function restore(map,key){
    const entries=read(key,[]);
    if(Array.isArray(entries))for(const pair of entries){
      if(Array.isArray(pair)&&typeof pair[0]==='string'&&/^[a-z0-9-]+$/.test(pair[0])&&
        Number.isSafeInteger(pair[1])&&pair[1]>0&&pair[1]<=Date.now())map.set(...pair.slice(0,2));
    }
  }
  function noteSaved(id){
    if(saved.has(id))savedSince.set(id,Date.now());else savedSince.delete(id);
    persist('savedSince',[...savedSince]);update();
  }
  function notices(){
    const entries=[];
    for(const d of allDeals().filter(d=>saved.has(d.id))){
      const since=Math.max(savedSince.get(d.id)||0,midnight()-6*86400000);
      const diff=Insights.changes(recent(d),since).at(-1);
      const events=[];
      if(!isActive(d))events.push(d.withdrawn?'已下架':'已结束');
      else if(days(d)<=7)events.push(timeLabel(d));
      if(diff)events.push(dateStamp(diff.at)+' · '+formatChange(d,diff));
      if(events.length)entries.push(mini(d,events.join('<br>')));
    }
    return entries;
  }
  function alerts(){
    const entries=notices();
    openDialog(title('收藏动态','显示最近 7 天的额度变动、7 天内截止和已下架的收藏。')+
      (entries.join('')||'<p class="note">目前没有新动态。收藏福利后，可以在这里查看提醒。</p>')+
      '<p class="footnote">打开本站时更新，不发送系统通知。'+logState+'</p>');
  }
  const earlier=[];
  const marked=d=>Toolkit.marked(d,claimed.get(d.id),today());
  function dailyStreak(){
    const days=new Set();
    const ids=new Set(allDeals().filter(d=>d.cycle===Toolkit.cycles[0]).map(d=>d.id));
    for(const [id,at] of [...earlier,...claimed]){
      if(ids.has(id))days.add(ctime(at).slice(0,10));
    }
    return Toolkit.streak(days,today());
  }
  function markButton(d){
    const time=marked(d);
    if(!isActive(d)&&!time)return '';
    return '<button data-claimed="'+d.id+'" aria-pressed="'+!!time+'">'+(time?'取消已领':'标记已领')+'</button>';
  }
  function journal(){
    const list=[...claimed].sort((a,b)=>b[1]-a[1]);
    openDialog(title('领取记录','每项显示上次标记时间。仅保存在当前浏览器，请到官网完成实际领取。')+
      '<div id="journal">'+(list.map(([id,at])=>{
        const d=find(id);
        return d?mini(d,ctime(at)+' 标记'+(isActive(d)?'':' · 已结束或下架'),markButton(d)):
          '<p>目录暂未加载 · '+ctime(at)+'</p>';
      }).join('')||'<p class="note">还没有记录。打开福利详情，点击「标记已领」即可记录。</p>')+'</div>');
  }
  function toggleClaim(id){
    const d=find(id);
    if(!d)return;
    if(marked(d)){
      claimed.delete(id);
      const prior=earlier.findLastIndex(row=>row[0]===id);
      if(prior>=0)claimed.set(id,earlier.splice(prior,1)[0][1]);
    }else if(isActive(d)){
      if(claimed.has(id))earlier.push([id,claimed.get(id)]);
      claimed.set(id,Date.now());
    }
    const stored=persist('claims',[...claimed])&&persist('earlierClaims',earlier);
    render();
    if($('#journal'))journal();
    else if($('#taskRows')){
      $('#taskRows [data-claimed="'+id+'"]')?.focus({preventScroll:true});
    }else if(popup.open){
      const b=$('#panel [data-claimed]');
      if(b)b.outerHTML=markButton(find(id));
      $('#panel [data-claimed]')?.focus({preventScroll:true});
    }
    if(!stored){
      const msg='当前浏览器无法保存，记录仅本次有效。';
      if(popup.open)$('#panel').insertAdjacentHTML('afterbegin','<p role="status">'+msg+'</p>');
      else toast(msg);
    }
  }
  function update(){
    const {news,due,up,down}=digest(),n=notices().length;
    $('#dayBrief').textContent='新增 '+news.length+' · '+(up.length||down.length?'涨 '+up.length+' 降 '+down.length:due.length+' 项临期');
    $('#alertCount').textContent=n?' '+n:'';
    $('#alertFlag').hidden=!n;
    $('#claimCount').textContent=claimed.size;
    $('#compareCount').textContent=compareIds.size?' '+compareIds.size:'';
    $('#compareDock').hidden=!compareIds.size||$('#dealsHub').hidden;
    $('#compareDock span').textContent=compareIds.size+' / 3';
    $('#alertFlag').title=n+' 项收藏有动态';
    if(popup.open&&$('#digest'))daily();
    if(popup.open&&$('#suggestions'))matches();
    Assistant.update();
  }
  function init(){
    restore(claimed,'claims');restore(savedSince,'savedSince');
    const previous=read('earlierClaims',[]);
    if(Array.isArray(previous))for(const row of previous){
      if(Array.isArray(row)&&row.length===2&&typeof row[0]==='string'&&Number.isSafeInteger(row[1])&&
        row[1]>0&&row[1]<claimed.get(row[0]))earlier.push(row);
    }
    acceptLog(read('quotaLog',null));
    document.addEventListener('click',event=>{
      const b=event.target.closest('[data-open],[data-tool],[data-goal],[data-compare],[data-claimed]');
      if(!b)return;
      const data=b.dataset;
      if(data.open){const d=find(data.open);if(d)details(d)}
      else if(data.goal){preferences.goal=data.goal;matches()}
      else if(data.compare)toggleCompare(data.compare);
      else if(data.claimed)toggleClaim(data.claimed);
      else ({daily,finder,compare,alerts,journal})[data.tool]?.();
    });
  }
  return {init,update,loadHistory,noteSaved,detailsExtra,compareButton,claimed,marked,markButton,dailyStreak};
})();
