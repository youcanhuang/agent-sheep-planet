'use strict';
const byId=id=>document.getElementById(id);
const list=byId('rows'),filter=byId('filter'),notice=byId('reviewStatus'),more=byId('more');
let token='',before,busy=false;
async function request(data){
  const response=await fetch('/api/moderate',{method:'POST',redirect:'error',credentials:'omit',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+encodeURIComponent(token)},
    body:JSON.stringify(data),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error(({400:'请检查摘要，去掉链接和个人信息。',401:'管理员口令不正确。',409:'状态已变更，请刷新。',429:'尝试次数过多，请稍后重试。'})[response.status]||'操作未完成，请刷新确认。');
  return response.json();
}
async function run(task){
  if(busy)return;
  busy=true;
  notice.textContent='';
  filter.disabled=true;
  try{await task()}catch(error){notice.textContent=error.message}
  finally{busy=false;filter.disabled=false}
}
function render(row,status){
  const card=document.createElement('div');
  card.className='review';
  function add(tag,text){
    const el=document.createElement(tag);
    el.textContent=text;
    card.append(el);
    return el;
  }
  add('h2',[row.category,row.area,row.item].filter(Boolean).join(' · '));
  add('p',new Date(row.created).toLocaleString('zh-CN'));
  add('p',row.message||'未附补充说明');
  function decide(action,summary){
    run(async()=>{
      await request({action,id:row.id,status,summary});
      card.remove();
      notice.textContent=action==='publish'?'摘要已公开。':'这条反馈已设为不公开。';
      if(!list.children.length&&!more.hidden)await load();
    });
  }
  if(status!=='published'){
    const input=document.createElement('textarea');
    input.maxLength=240;input.rows=3;
    add('label','公开摘要（最多 240 字）').append(input);
    add('button','发布到意见墙').onclick=()=>{
      if(!input.value.trim()){input.focus();notice.textContent='请先写一段可以公开的摘要。';return}
      if(confirm('所有人都能看到以下摘要，确定发布吗？\n\n'+input.value.trim()))decide('publish',input.value.trim());
    };
    card.lastChild.className='primary';
  }else add('p','已公开摘要 · '+row.summary);
  if(status!=='hidden')add('button',status==='published'?'从意见墙撤下':'不公开').onclick=()=>decide('hide');
  list.append(card);
}
async function load(append=false){
  const status=filter.value;
  if(!append){list.replaceChildren();more.hidden=true}
  const data=await request({action:'list',status,before:append?before:undefined});
  byId('login').hidden=true;byId('inbox').hidden=false;
  data.rows.forEach(row=>render(row,status));
  before=data.rows.at(-1)?.id;
  more.hidden=!data.more;
  if(!list.children.length)notice.textContent='暂时没有这类反馈。';
}
byId('login').onsubmit=e=>{
  e.preventDefault();
  if(busy)return;
  token=byId('key').value;byId('key').value='';
  run(()=>load());
};
filter.onchange=byId('refresh').onclick=()=>run(()=>load());
more.onclick=()=>run(()=>load(true));
byId('logout').onclick=()=>location.reload();
window.addEventListener('pagehide',()=>{token='';list.replaceChildren();byId('inbox').hidden=true;byId('login').hidden=false});
