// 原始 42 项继续从独立接口获取额度和核对状态，扩展目录由 catalog.js 校验。
const endpoint='./status-v2.json';
const fallback={"version":1,"at":1797294564325,"rows":[{"id":"manus","amount":300,"state":"matched","confirmed":1797294564325},{"id":"trae","amount":500,"state":"matched","confirmed":1797294564325},{"id":"githubcopilot","amount":2000,"state":"matched","confirmed":1797294564325},{"id":"claude","amount":null,"state":"matched","confirmed":1797294564325},{"id":"qoder","amount":300,"state":"matched","confirmed":1797294564325},{"id":"lovable","amount":null,"state":"matched","confirmed":1797294564325},{"id":"codex","amount":null,"state":"matched","confirmed":1797294564325},{"id":"workbuddy","amount":500,"state":"matched","confirmed":1797294564325},{"id":"runway","amount":125,"state":"matched","confirmed":1797294564325},{"id":"tencentcloud","amount":15000,"state":"matched","confirmed":1797294564325},{"id":"kiro","amount":50,"state":"matched","confirmed":1797294564325},{"id":"notion","amount":null,"state":"matched","confirmed":1797294564325},{"id":"n8n","amount":1000,"state":"matched","confirmed":1797294564325},{"id":"perplexity","amount":null,"state":"network","confirmed":null},{"id":"suno","amount":null,"state":"network","confirmed":null},{"id":"bailian","amount":null,"state":"matched","confirmed":1797294564325},{"id":"openai","amount":null,"state":"matched","confirmed":1797294564325},{"id":"make","amount":1000,"state":"matched","confirmed":1797294564325},{"id":"elevenlabs","amount":10000,"state":"matched","confirmed":1797294564325},{"id":"qwen","amount":null,"state":"format","confirmed":null},{"id":"grok","amount":null,"state":"network","confirmed":null},{"id":"kimi","amount":null,"state":"matched","confirmed":1797294564325},{"id":"genspark","amount":null,"state":"network","confirmed":null},{"id":"antigravity","amount":null,"state":"matched","confirmed":1797294564325},{"id":"opencode","amount":null,"state":"matched","confirmed":1797294564325},{"id":"gemini","amount":null,"state":"network","confirmed":null},{"id":"notebooklm","amount":null,"state":"network","confirmed":null},{"id":"junie","amount":null,"state":"network","confirmed":null},{"id":"gamma","amount":null,"state":"network","confirmed":null},{"id":"doubao","amount":null,"state":"matched","confirmed":1797294564325},{"id":"deepseek","amount":null,"state":"matched","confirmed":1797294564325},{"id":"qianwen","amount":null,"state":"matched","confirmed":1797294564325},{"id":"yuanbao","amount":null,"state":"matched","confirmed":1797294564325},{"id":"minimax","amount":null,"state":"matched","confirmed":1797294564325},{"id":"chatglm","amount":null,"state":"matched","confirmed":1797294564325},{"id":"openclaw","amount":null,"state":"matched","confirmed":1797294564325},{"id":"hermesagent","amount":null,"state":"matched","confirmed":1797294564325},{"id":"dify","amount":null,"state":"matched","confirmed":1797294564325},{"id":"cline","amount":null,"state":"matched","confirmed":1797294564325},{"id":"claudecode","amount":null,"state":"matched","confirmed":1797294564325},{"id":"traecampus","amount":2000,"state":"matched","confirmed":1797294564325},{"id":"traeteam","amount":null,"state":"matched","confirmed":1797294564325}]};
const original=deals.map(d=>({...d}));
const amounts={manus:'300',trae:'500',githubcopilot:'2,000',qoder:'300',workbuddy:'500',runway:'125',tencentcloud:'15,000',kiro:'50',n8n:'1,000',suno:'50',make:'1,000',elevenlabs:'10,000'};
for(const d of deals)if(d.amountText)amounts[d.id]=d.amountText;
const states={network:'官网未能访问',format:'官网规则未能确认',conflict:'官网出现不同额度',matched:'已匹配官网规则',stale:'超过 36 小时未获取检查结果'};
function valid(report){
  return report?.version===1&&Number.isSafeInteger(report.at)&&report.at>0&&report.at<=Date.now()+600000&&
  Array.isArray(report.rows)&&report.rows.length===deals.length&&
  deals.every(d=>report.rows.some(x=>x?.id===d.id&&['matched','network','format','conflict'].includes(x.state)&&
    (x.confirmed===null?x.state!=='matched':Number.isSafeInteger(x.confirmed)&&x.confirmed>0&&x.confirmed<=report.at)&&
    (x.amount===null?!(x.state==='matched'&&amounts[d.id]):amounts[d.id]&&Number.isInteger(x.amount)&&x.amount>0&&x.amount<=1000000)));
}
function ctime(t){
  return t?new Date(t+28800000).toISOString().slice(0,16).replace('T',' '):checkedOn;
}
let current=fallback;
function displayReport(report,notice){
  current=report;
  const stale=Date.now()-report.at>36*3600000;
  let review=0;
  for(let i=0;i<deals.length;i++){
    const src=original[i],d=deals[i],row=report.rows.find(x=>x.id===src.id);
    Object.assign(d,src);
    d.check=stale?'stale':row.state;
    d.checked=row.confirmed;
    // 原目录分两批首次提交，使用首次入库时间，复查不改变日期。
    d.added=i<21?1797293910000:1797294800000;
    d.confirmed=row.confirmed?ctime(row.confirmed):'尚无成功匹配记录';
    if(d.check!=='matched'&&days(d)>=0)review++;
    if(row.amount&&amounts[d.id]){
      const before=amounts[d.id],after=row.amount.toLocaleString('en-US');
      d.benefit=src.benefit.replace(before,after);
      d.limits=src.limits.replace(before,after);
    }
  }
  refreshExtras();
  review+=[...extras,...Mainland.products].filter(d=>isActive(d)&&d.check!=='matched').length;
  const message=notice+' · '+dateStamp(report.at)+' 检查';
  $('#freshness').textContent=message;
  $('#reviewStat').textContent=review?'待核对 '+review+' 项':'全部匹配';
  $('#reviewStat').classList.toggle('attention',!!review);
  $('#reviewStat').hidden=!review;
  $('#reviewStat').setAttribute('aria-label',review?'查看待核对福利':'所有福利均已匹配');
  $('#stamp').textContent='上次检查 '+ctime(report.at)+'（北京时间）';
  render();
  if(popup.open&&popup.dataset.deal){
    const id=popup.dataset.deal;
    const y=popup.scrollTop;
    const item=allDeals().find(d=>d.id===id);
    const expanded=$('#quotaTrail')?.open;
    const back=$('#backHelper'),example=$('#panel .starter');
    if(item)details(item);else popup.close();
    if(item&&back)$('.close').after(back);
    if(item&&example)$('#panel .benefit').after(example);
    if(expanded&&$('#quotaTrail'))$('#quotaTrail').open=true;
    popup.scrollTop=y;
  }
}
function checkNotice(d){
  if(d.check==='matched') return '<p class="matched">已匹配来源页面的主要条款。实际权益请以使用时的提示为准。</p>';
  return '<p class="warn">待核对 · '+states[d.check]+'。显示上次记录，领取前请先查看官方规则。</p>';
}
let fetching=false,lastAttempt=0;
async function sync(manual=false){
  if(!endpoint||fetching)return;
  lastAttempt=Date.now();fetching=true;
  const button=$('#sync');button.disabled=true;
  const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),10000);
  const incoming=loadCatalog(controller.signal);
  const historyTask=Planet.loadHistory(controller.signal);
  try{
    const r=await fetch(endpoint,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
    if(!r.ok)throw Error();
    const report=await r.json();
    if(!valid(report)||report.at<current.at)throw Error();
    await incoming;
    persist('status2',report);
    displayReport(report,'已同步');
    if(manual)toast(catalogWarning||'已获取最新检查结果');
  }catch{
    await incoming;
    displayReport(current,'未能同步，显示存档');
    if(manual)toast('连接失败，已保留上次记录');
  }finally{await historyTask;clearTimeout(deadline);fetching=false;button.disabled=false}
}
function startUpdates(){
  useCatalog(read('catalog',null));
  const cache=read('status2',null);
  displayReport(valid(cache)&&cache.at>=fallback.at?cache:fallback,endpoint?'本地记录':'离线版');
  $('#sync').hidden=!endpoint;
  $('#reviewStat').onclick=()=>statView('待核对');
  $('#reviewStat').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();statView('待核对')}};
  if(!endpoint)return;
  $('#sync').onclick=()=>sync(true);
  sync();
  setInterval(()=>{if(!document.hidden)sync()},300000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastAttempt>60000)sync()});
  window.addEventListener('online',()=>sync());
}
