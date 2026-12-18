'use strict';
function caution(d){
  return (d.check==='matched'?'核对时间 '+d.confirmed:'待核对，以下为上次记录')+
    (d.ends?' · 截止 '+d.ends:'')+'。以官方页面为准。';
}
function brief(d){
  return [d.name+'｜'+d.benefit,terms(d).join(' · '),caution(d),d.url,'更多福利见小羊星球 '+site].join('\n');
}
function post(d){
  if(d.skill)return [d.name+'｜这个 AI 技能怎么用','',d.intro,'适用助手 · '+d.agent,'',
    '可以试试这句话',d.prompt,'','仓库 '+d.repo+' · '+d.stars.toLocaleString('en-US')+' Star',
    '许可 · '+d.license,'安装前请查看源文件、依赖和权限。',d.url,site+'#skills','',
    '#小羊星球 #AI技能 #'+d.category+' #GitHub'].join('\n');
  const title=(d.check==='matched'?'':'待核对｜')+d.name+'｜'+(d.student?'学生福利领取指南':d.kind+'怎么用');
  const tags=['小羊星球',d.category,d.kind,d.student?'学生党':d.external?'免费模型':'AI工具'];
  return [title,'',d.intro+'，这次整理的是'+d.name+'。',d.benefit,'',
    '适合谁？'+terms(d)[0]+'。'+terms(d).slice(1).join('，')+'。',d.limits,'',
    '操作步骤',...d.steps.map((s,i)=>(i+1)+'. '+s),'',caution(d),'官方入口 '+d.url,'',
    [...new Set(tags)].map(t=>'#'+t).join(' ')].join('\n');
}
async function copyText(text,button){
  try{
    await navigator.clipboard.writeText(text);
    if(popup.open){
      const before=button.textContent;button.textContent='已复制';
      setTimeout(()=>button.textContent=before,1400);
    }else toast('已复制到剪贴板');
  }catch{
    openDialog('<h2 id="detailTitle">请手动复制</h2><p>浏览器未允许写入剪贴板。请长按或按快捷键复制。</p><textarea id="manual" rows="10" readonly></textarea>');
    $('#manual').value=text;$('#manual').focus();$('#manual').select();
  }
}
function sharing(d){
  openDialog(`<h2 id="detailTitle">分享${d.skill?'技能':'福利'}</h2><p>${d.skill?esc(d.name):d.name}</p>
  <div class="tabs"><button id="xhs" aria-pressed="true">小红书文案</button><button id="posterTab" aria-pressed="false">分享海报</button></div>
  <section id="writing"><textarea aria-label="小红书文案" rows="12" maxlength="2500"></textarea>
    <p>在本机生成。可直接编辑，复制后自行发布。</p>
    <button class="primary" id="copyPost">复制文案</button></section>
  <section id="posterPane" hidden><p role="status">正在生成海报…</p><img alt="小羊星球分享海报" hidden><a id="download" class="primary" hidden>下载海报</a></section>`);
  const area=$('#writing textarea');area.value=post(d);
  $('#copyPost').onclick=e=>copyText(area.value,e.currentTarget);
  const pane=$('#posterPane');
  function tab(show){
    pane.hidden=!show;$('#writing').hidden=show;
    $('#posterTab').setAttribute('aria-pressed',show);$('#xhs').setAttribute('aria-pressed',!show);
  }
  $('#xhs').onclick=()=>tab(false);
  $('#posterTab').onclick=async()=>{
    tab(true);
    const img=pane.querySelector('img'),link=pane.querySelector('a'),status=pane.querySelector('p');
    if(!img.hidden)return;
    try{
      img.src=link.href=await poster(d);link.download='小羊星球-'+d.id+'.png';
      img.hidden=link.hidden=status.hidden=false;status.textContent='扫码打开小羊星球。手机可长按图片保存。';
    }catch{status.textContent='图片未加载，请重新打开或使用在线版。'}
  };
}
async function poster(d){
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440;
  const c=canvas.getContext('2d');
  const [scene,qr]=await Promise.all(['assets/meadow.png','assets/site-qr.png'].map(async src=>{
    const image=new Image();image.src=src;await image.decode();return image;
  }));
  function line(text,x,y,size,color='#102249',weight=550,max=900){
    c.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';c.fillStyle=color;
    c.fillText(text,x,y,max);
  }
  function wrap(text,y,size){
    let row='';
    c.font='750 '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
    for(const char of text){
      if(c.measureText(row+char).width>900){line(row,86,y,size,'#102249',750);y+=size+20;row=''}
      row+=char;
    }
    line(row,86,y,size,'#102249',750);return y+size+22;
  }
  c.fillStyle='#e5f4ff';c.fillRect(0,0,1080,1440);
  c.imageSmoothingEnabled=false;
  c.drawImage(scene,1080-scene.width*394/scene.height,0,scene.width*394/scene.height,394);
    line('小羊星球',75,110,56,'#102249',850);line('找到合适的 AI 工具，把任务真正做完。',75,174,30);
  c.fillStyle='white';c.beginPath();c.roundRect(36,364,1008,1040,40);c.fill();
  line((d.skill?d.tier:grade(d))+' 级   /   '+d.kind+'   /   '+d.category,86,465,34,'#2461ee',650);
  const last=wrap(d.name,570,58);
  const after=wrap(d.benefit,last+16,46);
  if(after<=820){
    const y=Math.max(after,776);
    line(d.skill?'试试这句话':'第一步',86,y,30,'#2461ee',700);
    const hint=d.steps[0];
    let first='';
    c.font='500 30px "PingFang SC","Microsoft YaHei",sans-serif';
    for(const ch of hint){
      if(c.measureText(first+ch).width>875)break;
      first+=ch;
    }
    if(first.length<hint.length){
      const cut=Math.max(first.lastIndexOf('，'),first.lastIndexOf('。'),first.lastIndexOf(' '));
      if(cut>first.length/2)first=first.slice(0,cut+1);
    }
    line(first,86,y+43,30,'#40587a',500);
    if(first.length<hint.length)line(hint.slice(first.length),86,y+82,30,'#40587a',500);
  }
  line(d.skill?d.agent+' · '+d.license:terms(d).join(' · '),86,935,33,'#40587a');
  line(d.ends?'截止日 '+d.ends+'（北京时间）':d.cycle,86,1000,34,'#2461ee');
  line(d.skill?d.repo+' · '+d.stars.toLocaleString('en-US')+' 仓库 Star · '+d.date:caution(d),86,1065,28,'#546781');
  c.fillStyle='#e5ecf6';c.fillRect(86,1120,908,3);
  c.drawImage(qr,748,1138,246,246);
  line('扫码打开小羊星球',86,1240,42,'#102249',750);
  line(d.skill?'进入技能库，搜索「'+d.name+'」':'搜索「'+d.name+'」查看领取步骤',86,1310,30,'#40587a',500,642);
  return canvas.toDataURL('image/png');
}
function feedback(d){
  if(!$('#giveFeedback').hidden)return showFeedback(d);
  publicReport(d);
}
function publicReport(d){
  openDialog(`<h2 id="detailTitle">失效反馈</h2><p>${d.name}</p><label>遇到了什么问题？
    <select id="reason"><option>入口打不开</option><option>活动已结束</option><option>额度或资格有变化</option><option>信息重复或错误</option></select></label>
    <p>将打开 GitHub 公开反馈草稿。需登录并手动提交，提交后所有人可见。请勿填写账号、密钥或个人信息。</p>
    <div class="tabs"><button id="copyIssue">复制反馈</button><a class="primary" target="_blank" rel="noopener noreferrer" id="issue">前往确认反馈</a></div>`);
  const draft=()=>[d.name+'（'+d.id+'）',$('#reason').value,'查看日期 '+today(),'来源 '+(d.source||d.url)].join('\n');
  const update=()=>$('#issue').href='https://github.com/youcanhuang/agent-sheep-planet/issues/new?'+new URLSearchParams({title:'[福利反馈] '+d.name+' · '+$('#reason').value,body:draft()});
  $('#reason').onchange=update;update();
  $('#copyIssue').onclick=e=>copyText(draft(),e.currentTarget);
}
