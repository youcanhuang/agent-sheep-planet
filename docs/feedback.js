'use strict';
// 线上仅启用明确配置的私密接口。没有接口时保留原有的公开报错流程。
const feedbackEndpoint = document.currentScript.dataset.endpoint ||
  (location.host==='127.0.0.1:48723' ? '/api/feedback' : '');
if(feedbackEndpoint){
  $('#giveFeedback').hidden=false;
  $('#giveFeedback').onclick=()=>showWall();
}

function showFeedback(deal,recommend=false){
  const area=deal?'福利详情':skillMode()?'技能库':'福利广场';
  const categories=deal?['入口打不开','活动已结束','额度或资格有变化','信息重复或错误']:
    ['功能建议','使用问题','推荐福利','技能反馈','其他'];
  openDialog(`<h2 id="detailTitle">${deal?'失效反馈':'意见反馈'}</h2>
    <p id="feedbackContext"></p>
    <form id="feedbackForm">
      <label>反馈类型<select name="category">${categories.map(x=>'<option>'+x+'</option>').join('')}</select></label>
      <label>${deal?'补充说明（选填）':'你的想法'}
        <textarea name="message" rows="4" maxlength="500" ${deal?'':'required'} placeholder="${deal?'例如，领取页面显示活动已结束。':'遇到了什么问题？希望我们怎么改？'}"></textarea>
        <small>0 / 500</small>
      </label>
      <div class="note">原文仅管理员可见。审核后可能在意见墙展示匿名摘要。请勿填写个人信息、密码或密钥。</div>
      <div role="status"></div>
      <button class="primary">提交反馈</button>
    </form>`);
  $('#feedbackContext').textContent=deal?deal.name:(skillMode()?'技能库':'探索广场')+' · 无需登录，原文不公开';
  const form=$('#feedbackForm'),{category,message}=form.elements;
  const send=form.querySelector('button'),status=form.querySelector('[role=status]');
  if(recommend)category.value='推荐福利';
  const hint=message.placeholder;
  category.onchange=()=>{
    message.placeholder=category.value==='推荐福利'?'请填写产品名、官方活动链接、免费权益和截止日期。请勿提交个人邀请码。':hint;
  };
  category.onchange();
  message.oninput=()=>form.querySelector('small').textContent=message.value.length+' / 500';
  form.onsubmit=async event=>{
    event.preventDefault();
    if(send.disabled)return;
    if(!deal&&!message.value.trim()){
      status.textContent='请先写下你的想法。';
      message.focus();
      return;
    }
    const body=JSON.stringify({area,category:category.value,message:message.value.trim(),item:deal?.id||''});
    send.disabled=message.disabled=category.disabled=true;
    send.textContent='提交中…';
    status.textContent='';
    try{
      const result=await fetch(feedbackEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},
        credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',body,signal:AbortSignal.timeout(12000)});
      if(result.status===429){status.textContent='提交太频繁，请稍后再试。';return}
      if(!result.ok||(await result.json()).ok!==true)throw Error();
      if(!form.isConnected||!popup.open)return;
      openDialog('<h2 id="detailTitle">反馈已收到</h2><p>谢谢你的反馈。管理员审核后，可能会在意见墙上发布摘要。</p><button class="primary" id="feedbackDone">完成</button>');
      $('#feedbackDone').onclick=()=>popup.close();
      $('#feedbackDone').focus();
    }catch{
      status.textContent='暂时无法确认是否收到，请保留内容，稍后重试。';
    }finally{
      send.disabled=message.disabled=category.disabled=false;
      send.textContent='提交反馈';
    }
  };
}

function showWall(){
  openDialog(`<h2 id="detailTitle">意见墙</h2>
    <p>这里展示管理员审核过的建议摘要。你希望小羊星球增加什么？</p>
    <button class="primary" id="writeFeedback">写反馈</button>
    <button id="recommendOffer">推荐福利</button>
    <div id="wallPosts"></div>
    <p role="status" id="wallStatus"></p>
    <button id="wallMore" hidden>查看更多</button>`);
  $('#writeFeedback').onclick=()=>showFeedback();
  $('#recommendOffer').onclick=()=>showFeedback(null,true);
  const posts=$('#wallPosts'),status=$('#wallStatus'),more=$('#wallMore');
  let before;
  async function loadPosts(){
    more.hidden=true;
    status.textContent='正在读取建议…';
    try{
      const url=new URL(feedbackEndpoint,location.href);
      if(before)url.searchParams.set('before',before);
      const res=await fetch(url,{cache:'no-store',referrerPolicy:'no-referrer',credentials:'omit',
        redirect:'error',signal:AbortSignal.timeout(10000)});
      if(!res.ok)throw Error();
      const data=await res.json();
      for(const row of data.rows){
        const block=document.createElement('div'),tag=document.createElement('small'),body=document.createElement('p');
        tag.textContent=row.category+' · '+new Date(row.published).toLocaleDateString('zh-CN');
        body.textContent=row.summary;
        block.append(tag,body);posts.append(block);
        before=row.published;
      }
      status.textContent=posts.childElementCount?'':'还没有公开建议，来写下第一条吧。';
      more.textContent='查看更多';more.hidden=!data.more;
    }catch{
      status.textContent='暂时无法读取意见墙。';
      more.textContent='重新加载';more.hidden=false;
    }
  }
  more.onclick=loadPosts;
  loadPosts();
}
