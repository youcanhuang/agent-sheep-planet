'use strict';
const Treasure=(()=>{
  const {items}=Utility;
  const loaded=new Map();
  function vendor(file){
    if(!loaded.has(file))loaded.set(file,new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='vendor/'+file+'.js';
      script.onload=resolve;
      script.onerror=()=>{loaded.delete(file);reject(Error('组件未加载成功，请重试。'))};
      document.head.append(script);
    }));
    return loaded.get(file);
  }
  const sizes=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':(n/1024).toFixed(1)+' KB';
  const nameOf=file=>file.name.replace(/\.[^.]+$/,'');
  const num=(title,id,value,min,max)=>`<label>${title}<input id="${id}" type="number" min="${min}" max="${max}" value="${value}" required></label>`;
  const flag=(text,id,on=true)=>`<label class="flag"><input type="checkbox" id="${id}" ${on?'checked':''}>${text}</label>`;
  const choices=(text,id,options)=>`<label>${text}<select id="${id}">${options.map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>`;
  const filePick=(accept,multi)=>`<label class="pickFile">${icon('ArrowUp')}选择${accept.includes('pdf')?' PDF 文件':'图片'}${multi?' · 支持多选':''}<input type="file" accept="${accept}" ${multi?'multiple':''}></label><div class="fileQueue"></div>`;
  const formats=[['jpeg','JPG'],['png','PNG'],['webp','WebP']];
  const presets=[['custom','自定义'],['1080x1440','小红书 3:4'],['1080x1920','竖屏 9:16'],['900x383','公众号横封面'],['1080x1080','方图 1:1'],['1920x1080','横屏 16:9']];
  const inputBox='<textarea id="rawText" rows="7" placeholder="在这里输入或粘贴文字…" aria-label="输入文字" spellcheck="false"></textarea>';
  const button=label=>`<button class="primary wide runKit" type="button">${label}</button>`;
  function form(id){
    const images=filePick('image/png,image/jpeg,image/webp',!['palette','resize'].includes(id));
    switch(id){
      case 'compress':return images+'<div class="twin">'+num('目标大小上限（KB）','kb',500,1,51200)+choices('导出格式','fmt',[formats[0],formats[2]])+'</div><p>按目标调整画质，必要时缩小尺寸。JPG 会填充白底。</p>'+button('开始压缩');
      case 'convert':return images+choices('导出格式','fmt',formats)+'<p>JPG 会填充白底。动态图片仅导出静态画面。</p>'+button('转换格式');
      case 'resize':return images+choices('尺寸预设','preset',presets)+'<div class="twin">'+num('宽度（像素）','widthPx',1080,1,8192)+num('高度（像素）','heightPx',1440,1,8192)+'</div>'+choices('画面适配','fit',[['contain','保留全图，空白处填白'],['cover','填满画面，居中裁剪']])+button('生成图片');
      case 'join':return images+'<div class="twin">'+choices('拼接方向','axis',[['y','纵向长图'],['x','横向长图']])+num('间距（像素）','gap',0,0,300)+'</div>'+button('拼接图片');
      case 'palette':return images+'<p>提取主要颜色后，点击图片可选取指定位置的颜色。</p>'+button('提取配色');
      case 'pdf':return choices('处理方式','pdfMode',[['merge','合并多个 PDF'],['range','提取指定页为一个 PDF'],['split','每页拆成独立 PDF']])+filePick('.pdf,application/pdf',true)+'<label id="pageRange" hidden>需要的页码<input id="rangeText" placeholder="例如 1,3-5"></label><p>仅支持未加密 PDF。请保留原件，处理后核对表单、书签及签名。</p>'+button('处理 PDF');
      case 'qr':return '<label>文字或网址<textarea id="rawText" rows="3" placeholder="https://…"></textarea></label>'+choices('图片边长','qrSize',[[512,'512 像素'],[1024,'1024 像素']])+button('生成二维码');
      case 'password':return num('密码长度','passSize',20,8,128)+'<div class="kitFlags">'+['大写字母','小写字母','数字','符号'].map((s,i)=>flag(s,'pass'+i)).join('')+'</div><p>使用设备随机数生成，不记录历史。复制后请注意剪贴板安全。</p>'+button('生成新密码');
      case 'unique':return inputBox+'<div class="kitFlags">'+flag('清理多余空格','trimLines')+flag('删除空行','removeEmpty')+'</div>';
      case 'timing':return inputBox+'<div class="twin">'+num('语速（字/分钟）','speed',220,40,800)+num('额外停顿（秒）','pause',0,0,3600)+'</div><p>汉字按字计，英文按词计。实际时长请以试读为准。</p>';
      case 'markdown':return inputBox+'<p>支持标题、列表、表格和代码。预览不会请求外部图片或运行网页代码。</p>';
      default:return inputBox+'<p>按每分钟 400 字估算阅读时间，英文按词计。</p>';
    }
  }
  function open(id){
    const t=items.find(x=>x.id===id);if(!t)return;
    openDialog(`<div class="kitView"><p class="lessonKicker">星球百宝箱 · ${t.type}</p><h2 id="detailTitle">${t.title}</h2>
      <p class="localNotice">${icon('Check')}本机处理，不上传素材，关闭后清空。</p>
      <div class="kitInputs">${form(id)}</div><p class="kitStatus" role="status"></p><div class="kitOutput"></div>
      <button type="button" class="assistLink kitBack">查看全部 12 个工具 →</button></div>`);
    const root=$('.kitView'),get=s=>root.querySelector(s),out=get('.kitOutput'),status=get('.kitStatus'),run=get('.runKit');
    const value=id=>get('#'+id).value,checked=id=>get('#'+id).checked;
    let files=[],urls=[],version=0;
    function clear(){
      version++;urls.forEach(u=>URL.revokeObjectURL(u));urls=[];out.replaceChildren();status.textContent='';
    }
    function release(){
      clear();files=[];root.replaceChildren();
      if(root.isConnected)root.remove();
    }
    popup.addEventListener('close',release,{once:true});
    get('.kitBack').onclick=()=>{popup.close();location.hash='box'};
    function download(blob,name,preview=false){
      if(!root.isConnected)return;
      const link=document.createElement('a'),wrap=document.createElement('div');
      link.href=URL.createObjectURL(blob);urls.push(link.href);
      link.download=name;link.textContent='下载 '+name+' · '+sizes(blob.size);
      if(preview){const img=document.createElement('img');img.src=link.href;img.alt='结果预览';wrap.append(img)}
      wrap.append(link);out.append(wrap);
    }
    function copy(value,label='复制结果'){
      const b=document.createElement('button');b.textContent=label;b.className='copyKit';
      b.onclick=async()=>{
        try{await navigator.clipboard.writeText(value);b.textContent='已复制'}
        catch{const field=document.createElement('textarea');field.value=value;field.readOnly=true;out.append(field);field.select();status.textContent='请手动复制选中的内容。'}
      };
      out.append(b);
    }
    const picker=get('input[type=file]');
    function queue(){
      clear();
      get('.fileQueue').innerHTML=files.map((f,i)=>`<div><span>${esc(f.name)} · ${sizes(f.size)}</span>
        <button data-move="-1" data-at="${i}" aria-label="上移 ${i+1}" ${i===0?'disabled':''}>↑</button>
        <button data-move="1" data-at="${i}" aria-label="下移 ${i+1}" ${i===files.length-1?'disabled':''}>↓</button>
        <button data-move="0" data-at="${i}" aria-label="移除 ${i+1}">×</button></div>`).join('');
    }
    if(picker){
      picker.onchange=()=>{
        const next=Array.from(picker.files);picker.value='';
        if(!next.length)return;
        if(picker.multiple)next.unshift(...files);
        if(next.length>12||next.reduce((n,f)=>n+f.size,0)>80*1024*1024){status.textContent='一次最多处理 12 个文件，合计不超过 80 MB。请分批选择。';return}
        files=next;queue();
      };
      get('.fileQueue').onclick=e=>{
        const b=e.target.closest('[data-move]');if(!b)return;
        const i=+b.dataset.at,delta=+b.dataset.move;
        if(!delta)files.splice(i,1);
        else [files[i],files[i+delta]]=[files[i+delta],files[i]];
        queue();
      };
    }
    if(id==='pdf')get('#pdfMode').onchange=()=>{
      get('#pageRange').hidden=value('pdfMode')!=='range';
      picker.multiple=value('pdfMode')==='merge';clear();
    };
    if(id==='resize'){
      get('#preset').onchange=()=>{
        if(value('preset')!=='custom')[get('#widthPx').value,get('#heightPx').value]=value('preset').split('x');
      };
      for(const el of [get('#widthPx'),get('#heightPx')])el.oninput=()=>get('#preset').value='custom';
    }
    function swatch(color,box){
      const b=document.createElement('button');
      b.innerHTML='<i style="background:'+color+'"></i>'+color;
      b.onclick=async()=>{try{await navigator.clipboard.writeText(color);status.textContent='已复制 '+color}catch{status.textContent='色值为 '+color}};
      box.append(b);
    }
    async function generate(seq){
      const current=()=>root.isConnected&&seq===version;
      if(![...root.querySelectorAll('input[type=number]')].every(el=>el.reportValidity()))throw Error('请检查数字范围。');
      const raw=get('#rawText')?.value||'';
      if(!run){
        const s=Utility.stats(raw);
        if(id==='unique'){
          const result=Utility.unique(raw,checked('trimLines'),checked('removeEmpty'));
          const area=document.createElement('textarea');area.value=result;area.readOnly=true;area.rows=5;area.setAttribute('aria-label','去重结果');out.append(area);
          if(raw){status.textContent='处理后剩余 '+(result?result.split('\n').length:0)+' 行';copy(result)}
        }else if(id==='markdown'){
          await vendor('markdown-it');if(!current())return;
          const md=window.markdownit({html:false,breaks:true});
          md.renderer.rules.image=(tokens,i)=>esc('[图片 '+tokens[i].content+']');
          md.renderer.rules.link_open=()=>'<span>';md.renderer.rules.link_close=()=>'</span>';
          const preview=document.createElement('div');preview.className='mdView';preview.innerHTML=md.render(raw||'**在上方开始输入，查看排版效果。**');out.append(preview);
          if(raw)download(new Blob([raw],{type:'text/markdown;charset=utf-8'}),'小羊笔记.md');
        }else if(id==='timing'){
          out.innerHTML='<strong>'+Utility.duration(Math.ceil(s.units*60/+value('speed'))+Number(value('pause')))+'</strong><p>约 '+s.units+' 个朗读单位，已计入停顿。</p>';
        }else{
          out.innerHTML='<strong>'+s.compact+' 个非空白字符</strong><p>含空白 '+s.chars+' 个字符 · 汉字 '+s.han+' · 英文 '+s.words+' 词 · 非空行 '+s.paragraphs+'</p><p>预计阅读 '+Utility.duration(Math.ceil(s.units*60/400))+'</p>';
        }
        return;
      }
      if(id==='password'){
        const result=Utility.password(+value('passSize'),Utility.sets.filter((_,i)=>checked('pass'+i)));
        const code=document.createElement('code');code.textContent=result;out.append(code);copy(result,'复制密码');return;
      }
      if(id==='qr'){
        if(!raw.trim()||new TextEncoder().encode(raw).length>2000)throw Error('请填写文字或网址，最多 2000 字节。');
        await vendor('qrcode');
        const c=await QRCode.toCanvas(raw,{width:+value('qrSize'),margin:4,errorCorrectionLevel:'M'});
        const blob=await encode(c,'png');if(current())download(blob,'二维码.png',true);return;
      }
      if(!files.length)throw Error('请先选择文件。');
      if(id==='pdf'){
        const mode=value('pdfMode'),merge=mode==='merge';
        if(merge?files.length<2:files.length!==1)throw Error(merge?'请至少选择两个 PDF。':'请只保留一个 PDF 再拆分。');
        await vendor('pdf-lib');
        const {PDFDocument}=PDFLib;
        const docs=[];
        for(const f of files){
          try{docs.push(await PDFDocument.load(await f.arrayBuffer(),{updateMetadata:false}))}
          catch{throw Error('无法打开该 PDF，请检查文件是否加密或损坏。')}
        }
        const total=docs.reduce((sum,d)=>sum+d.getPageCount(),0);
        if(total>1000||mode==='split'&&total>60)throw Error('一次最多处理 1000 页。逐页拆分限 60 页，较大文件可用指定页提取。');
        async function emit(parts,file){
          const doc=await PDFDocument.create();
          for(const [source,indices] of parts)for(const page of await doc.copyPages(source,indices))doc.addPage(page);
          const bytes=await doc.save();
          if(current())download(new Blob([bytes],{type:'application/pdf'}),file);
        }
        if(merge)await emit(docs.map(d=>[d,d.getPageIndices()]),'合并文档.pdf');
        else if(mode==='range')await emit([[docs[0],Utility.pages(value('rangeText'),total)]],'选取页面.pdf');
        else for(let i=0;i<total&&current();i++)await emit([[docs[0],[i]]],'第'+(i+1)+'页.pdf');
        return;
      }
      await pictures(id,files,value,download,current,out,swatch);
    }
    async function process(){
      clear();const seq=version;
      const controls=get('.kitInputs');
      if(run&&![...controls.querySelectorAll('input[type=number]')].every(el=>el.reportValidity())){status.textContent='请检查数字范围。';return}
      if(run){status.textContent='正在本机处理…';controls.inert=true}
      try{
        await generate(seq);
        if(run&&version===seq)status.textContent='处理完成，结果仅保留在当前窗口。';
      }catch(err){if(version===seq)status.textContent=/[\u4e00-\u9fff]/.test(err.message)?err.message:'处理失败，请检查格式、大小或更换浏览器后重试。'}
      finally{if(run)controls.inert=false}
    }
    if(run){
      run.onclick=process;
      get('.kitInputs').addEventListener('input',e=>{if(e.target!==picker)clear()});
    }else{
      get('.kitInputs').oninput=process;process();
    }
  }

  function canvas(w,h,white=false){
    if(w<1||h<1||w>16384||h>16384||w*h>16000000)throw Error('画布过大，请减小尺寸或分批处理。');
    const c=document.createElement('canvas');c.width=w;c.height=h;
    if(white){const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
    return c;
  }
  const encode=(c,fmt,quality=.92)=>new Promise((resolve,reject)=>c.toBlob(blob=>{
    if(fmt==='webp'&&blob?.type!=='image/webp'){
      import('./vendor/webp.js').then(mod=>mod.encode(c.getContext('2d').getImageData(0,0,c.width,c.height),quality)).then(resolve,reject);
      return;
    }
    if(blob?.type!=='image/'+fmt)reject(Error('当前浏览器不支持这个导出格式，请换用 PNG 或 JPG。'));
    else resolve(blob);
  },'image/'+fmt,quality));
  async function imageFile(f){
    if(!['image/jpeg','image/webp','image/png'].includes(f.type))throw Error('请选择 JPG、PNG 或 WebP 图片。');
    const u=URL.createObjectURL(f),img=new Image();
    try{img.src=u;await img.decode();return img}
    catch{throw Error('图片无法读取，请使用有效的 JPG、PNG 或 WebP 图片。')}
    finally{URL.revokeObjectURL(u)}
  }
  async function compress(img,fmt,limit){
    let factor=Math.min(1,Math.sqrt(15000000/(img.width*img.height)),8192/Math.max(img.width,img.height));
    for(let i=0;i<10;i++){
      const c=canvas(Math.max(1,Math.round(img.width*factor)),Math.max(1,Math.round(img.height*factor)),fmt==='jpeg');
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      let min=.2,max=.95,result;
      for(let n=0;n<7;n++){
        const q=n===0?max:(min+max)/2,blob=await encode(c,fmt,q);
        if(blob.size<=limit){result=blob;min=q;if(!n)break}
        else max=q;
      }
      c.width=0;
      if(result)return result;
      factor*=.65;
    }
    throw Error('未达到目标大小，请提高上限。');
  }
  async function pictures(id,files,value,download,current,out,swatch){
    const imgs=[];let pixels=0;
    for(const [index,f] of files.entries()){
      if(!current())return;
      const img=await imageFile(f),w=img.width,h=img.height;
      if(!current())return;
      if(id==='join'){
        pixels+=w*h;
        if(pixels>40000000)throw Error('选中的图片像素过多，请先缩小尺寸。');
        imgs.push(img);continue;
      }
      if(id==='palette'){
        const scale=Math.min(1,900/Math.max(w,h)),c=canvas(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)),true),ctx=c.getContext('2d',{willReadFrequently:true});
        ctx.drawImage(img,0,0,c.width,c.height);
        const chips=document.createElement('div'),sample=document.createElement('div');
        chips.className=sample.className='paletteRow';out.append(c,sample,chips);
        for(const color of Utility.palette(ctx.getImageData(0,0,c.width,c.height).data))swatch(color,chips);
        c.onclick=e=>{
          const box=c.getBoundingClientRect();
          const x=Math.floor((e.clientX-box.x)*c.width/box.width),y=Math.floor((e.clientY-box.y)*c.height/box.height);
          sample.replaceChildren('当前取色');swatch(Utility.hex(ctx.getImageData(x,y,1,1).data),sample);
        };
        return;
      }
      const fmt=id==='resize'?'png':value('fmt');
      let result;
      if(id==='compress'){
        result=await compress(img,fmt,+value('kb')*1024);
        if(f.type===result.type&&f.size<result.size)result=f;
      }else{
        const c=id==='resize'?canvas(+value('widthPx'),+value('heightPx'),true):canvas(w,h,fmt==='jpeg');
        c.getContext('2d').drawImage(img,...Utility.geometry(w,h,c.width,c.height,id==='resize'?value('fit'):'contain'));
        result=await encode(c,fmt);c.width=0;
      }
      if(!current())return;
      const caption=document.createElement('p');
      caption.textContent='原图 '+sizes(f.size)+' · '+w+' × '+h;out.append(caption);
      download(result,(index+1)+'-'+nameOf(f)+'-处理后.'+(fmt==='jpeg'?'jpg':fmt),true);
    }
    if(id==='join'){
      if(imgs.length<2)throw Error('请至少选择两张图片。');
      const y=value('axis')==='y',gap=Number(value('gap'));
      const cross=Math.min(4096,Math.max(...imgs.map(m=>y?m.width:m.height)));
      const lengths=imgs.map(m=>Math.max(1,Math.round(cross*(y?m.height/m.width:m.width/m.height))));
      const total=lengths.reduce((n,x)=>n+x,0)+gap*(imgs.length-1);
      const c=canvas(y?cross:total,y?total:cross,true),ctx=c.getContext('2d');
      let pos=0;
      imgs.forEach((m,i)=>{ctx.drawImage(m,y?0:pos,y?pos:0,y?cross:lengths[i],y?lengths[i]:cross);pos+=lengths[i]+gap});
      const result=await encode(c,'png');if(current())download(result,'拼接图片.png',true);
      c.width=0;
    }
  }
  function glyph(t){
    const paths={
      qr:'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h-2zM21 14v3m-7 4h3m4-1v1',
      password:'M4 10h16v11H4zM7 10V7a5 5 0 1 1 10 0v3m-5 4v3',
      compress:'M3 9h6V3M3 3l6 6m6 12v-6h6m0 6-6-6M3 15h6v6M3 21l6-6M15 3v6h6m0-6-6 6',
      resize:'M3 10V3h7M3 3l7 7m11 4v7h-7m7 0-7-7m-5 7H3v-6M15 3h6v6',
      join:'M4 3h16v7H4zM4 14h16v7H4z',
      pdf:'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h5',
      unique:'M10 4h10M10 10h10M4 4h1M4 10h1M5 17l4 4 7-7'
    };
    return paths[t.id]?'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[t.id]+'"/></svg>':icon(t.icon);
  }
  function init(){
    const hub=$('#boxHub'),search=$('#boxSearch');
    let category='全部';
    function draw(){
      const list=Utility.match(search.value).filter(t=>category==='全部'||category===t.type);
      $('#boxGrid').innerHTML=list.map((t,i)=>`<button class="boxItem tone-${t.type}" data-local="${t.id}">
        <i>${glyph(t)}</i><span><b>${t.title}</b><small>${t.desc}</small></span>${icon('ArrowUpRight')}</button>`).join('')||'<div class="emptyTools">没找到这个工具。<button id="clearBox">查看全部</button></div>';
      for(const b of hub.querySelectorAll('[data-box-cat]'))b.setAttribute('aria-pressed',category===b.dataset.boxCat);
      $('#boxTotal').textContent=list.length+' 个工具';
    }
    search.oninput=draw;
    document.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.local)return open(b.dataset.local);
      if(b.dataset.boxCat||b.id==='clearBox'){category=b.dataset.boxCat||'全部';search.value='';draw()}
    });
    $('#boxTab').addEventListener('click',()=>{category='全部';search.value='';draw()});
    draw();
  }
  return {init};
})();
