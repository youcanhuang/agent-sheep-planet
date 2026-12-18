'use strict';
const Companion=(()=>{
  let mode,season,promptEvent;
  const modes={auto:'自动昼夜',light:'白天',dark:'夜晚',system:'跟随系统'};
  const scenes={auto:'跟随节日',meadow:'晴空草地',spring:'新春灯笼',winter:'圣诞雪原',newyear:'新年烟花'};
  function setMode(next){
    mode=next;
    if(!persist('mode',mode))toast('外观设置仅本次有效');
    apply();
  }
  function apply(){
    const hour=new Date().getHours();
    const dark=mode==='system'?matchMedia('(prefers-color-scheme: dark)').matches:mode==='auto'?(hour<7||hour>=19):mode==='dark';
    if(document.documentElement.dataset.theme!==(dark?'dark':'light')||!$('#theme svg'))setTheme(dark);
    const active=season==='auto'?Insights.scene(today()):season;
    document.documentElement.dataset.scene=active;
    document.querySelector('meta[name="theme-color"]').content=dark?'#182642':'#235eea';
  }
  const buttons=(options,key,current)=>Object.entries(options).map(([value,name])=>
    '<button data-'+key+'="'+value+'" aria-pressed="'+(value===current)+'">'+name+'</button>').join('');
  function settings(){
    openDialog('<h2 id="detailTitle">星球设置</h2><h3>昼夜模式</h3><div class="options">'+buttons(modes,'mode',mode)+
      '</div><p class="footnote">自动模式按设备时间，早上 7 点切换白天，晚上 7 点切换夜晚。</p>'+
      '<h3>节日场景</h3><div class="options">'+buttons(scenes,'scene',season)+'</div>'+
      '<p class="footnote">按北京时间，在元旦、春节初一至初七、12 月 24 至 25 日换装。选择其他场景可以随时预览。</p>'+
      '<button class="primary wide installLink">添加到桌面</button>');
  }
  function installation(){
    const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
    openDialog('<h2 id="detailTitle">添加到桌面</h2><div class="appSample"><img src="assets/planet-192.png" alt="">小羊星球</div>'+
      (installed?'<p>你已在独立窗口中使用小羊星球。</p>':
        (promptEvent?'<button class="primary wide" id="installNow">安装小羊星球</button>':'')+
        '<h3>iPhone 或 iPad</h3><p>用 Safari 打开本站，点「分享」，选择「添加到主屏幕」。如果出现「作为网页 App 打开」，将它打开，再点「添加」。</p>'+
        '<h3>安卓手机</h3><p>用 Chrome 打开本站，在右上角菜单选择「添加到主屏幕」或「安装应用」。</p>'+
        '<h3>电脑</h3><p>在浏览器中点击地址栏的安装图标，或从浏览器菜单添加快捷方式。</p>'+
        '<p class="note">请使用正式 HTTPS 网址。文件预览和仅限本机的地址不适合手机安装。同步福利仍需网络。</p>'));
    const install=$('#installNow');
    if(install)install.onclick=async()=>{
      const event=promptEvent;promptEvent=null;install.disabled=true;
      try{await event.prompt();const choice=await event.userChoice;install.textContent=choice.outcome==='accepted'?'已接受安装请求':'已取消安装'}
      catch{install.textContent='请使用浏览器菜单添加'}
    };
  }
  const tutorial=`<section class="firstSteps">
    <div><span class="illustration"><i>⌕</i><b>AI</b></span><p><strong>先找能完成任务的工具</strong>在「工具组合」按任务选工具，到「AI 学院」跟着示例做出成果。想给 AI 助手添加能力，可以逛逛「技能库」。</p></div>
    <div><span class="illustration"><i>✓</i><b>Free</b></span><p><strong>打开详情，看清限制</strong>确认免费范围、学生资格、绑卡和续费要求。待确认的条款请到官网核实。</p></div>
    <div><span class="illustration"><i>↗</i><b>官网</b></span><p><strong>去官网注册并领取</strong>登录或创建账号，按详情步骤选择免费方案。在账户用量页核实到账，再回本站点「标记已领」。</p></div>
    <div class="demoSteps"><button class="primary" data-tool="finder">按用途选工具</button><button data-open="githubcopilot">看领取示例</button></div>
    </section>`;
  function init(){
    const defaultMode=read('dark',null);
    mode=read('mode',defaultMode===null?'auto':defaultMode?'dark':'light');
    season=read('season','auto');
    if(!Object.hasOwn(modes,mode))mode='auto';
    if(!Object.hasOwn(scenes,season))season='auto';
    for(const sky of document.querySelectorAll('.landscape')){
      sky.insertAdjacentHTML('beforeend','<g class="festive spring"><use href="#lantern" x="92"/><use href="#lantern" x="212"/></g><use class="festive winter" href="#snow"/><g class="festive newyear"><use href="#burst" x="88" y="8" color="#ff7752"/><use href="#burst" x="211" y="24" color="#ffda48"/></g>');
    }
    apply();setInterval(apply,60000);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(mode==='system')apply()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)apply()});
    $('#setup').onclick=settings;
    document.querySelectorAll('.installLink').forEach(b=>b.title='添加到桌面');
    document.addEventListener('click',e=>{
      const b=e.target.closest('button[data-mode],button[data-scene],.installLink');
      if(!b)return;
      if(b.matches('.installLink'))return installation();
      if(b.dataset.mode)setMode(b.dataset.mode);
      if(b.dataset.scene){
        season=b.dataset.scene;
        if(!persist('season',season))toast('场景仅本次有效');
        apply();
      }
      popup.close();
    });
    window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event});
    window.addEventListener('appinstalled',()=>{promptEvent=null});
  }
  return {init,setMode,tutorial};
})();
