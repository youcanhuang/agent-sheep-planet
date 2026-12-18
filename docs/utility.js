'use strict';
const Utility=(()=>{
  const items=[
    ['compress','图片压缩','批量压缩，指定大小','图片','Palette','压缩图片 减小图片 缩小照片 kb mb'],
    ['convert','图片格式转换','PNG、JPG、WebP 互转','图片','RefreshCw','图片转格式 转换图片 jpg png webp'],
    ['resize','图片尺寸调整','封面尺寸预设，自定义宽高','图片','LayoutGrid','调整尺寸 裁剪 改尺寸 像素'],
    ['join','图片拼接','横向拼图或纵向长图','图片','LayoutList','拼图 合成长图 拼接图片'],
    ['palette','图片取色','提取主色，点击图片取色','图片','Palette','配色 色板 颜色 色卡 HEX'],
    ['pdf','PDF 合并与拆分','合并文件，提取指定页','文档','BookOpen','合并pdf 拆分pdf 分割pdf 提取页面'],
    ['count','字数统计','字符、段落与预计阅读时间','文字','List','统计字数 字数统计 阅读时长'],
    ['unique','文本去重','去掉重复行，清理多余空格','文字','Check','去除重复行 清空行 整理名单'],
    ['markdown','Markdown 编辑器','实时预览排版，下载原文','文字','CodeXml','md编辑器 markdown预览'],
    ['timing','口播时长','按语速和停顿估算时长','文字','Timer','口播时间 语速计算 演讲时长'],
    ['qr','二维码生成','将文本或网址保存为二维码','实用','LayoutGrid','生成二维码 链接转二维码 qr'],
    ['password','随机密码','选择长度和字符类型','实用','SlidersHorizontal','生成密码 密码生成器 随机口令']
  ].map(([id,title,desc,type,icon,keywords])=>({id,title,desc,type,icon,keywords}));
  function match(q){
    const key=q.toLowerCase().replace(/\s/g,'');
    if(!key)return items;
    if(/压缩.*图|图.*压缩|照片.*压缩/.test(key)&&!key.includes('pdf'))return items.slice(0,1);
    if(/pdf/.test(key)&&/合并|拆分|提取|分割/.test(key))return [items[5]];
    return items.filter(t=>[t.title,t.desc,t.type,...t.keywords.split(' ')].some(s=>s.toLowerCase().replace(/\s/g,'').includes(key)));
  }
  const lines=s=>s.split(/\r\n?|\n/);
  function unique(s,trim,empty){
    const a=lines(s).map(l=>trim?l.trim().replace(/[ \t]+/g,' '):l);
    return [...new Set(a.filter(l=>!empty||l.trim()))].join('\n');
  }
  function stats(s){
    const chars=Array.from(s);
    const units=(s.match(/[a-zA-Z0-9]+(?:['’.-][a-zA-Z0-9]+)*|[\p{L}\p{N}]/gu)||[]).length;
    return {chars:chars.length,compact:chars.filter(c=>c.trim()).length,han:(s.match(/\p{Script=Han}/gu)||[]).length,
      words:(s.match(/[a-zA-Z]+(?:['’-][a-zA-Z]+)*/g)||[]).length,paragraphs:lines(s).filter(l=>l.trim()).length,units};
  }
  const duration=seconds=>Math.floor(seconds/60)+' 分 '+seconds%60+' 秒';
  const sets=['ABCDEFGHJKLMNPQRSTUVWXYZ','abcdefghijkmnopqrstuvwxyz','23456789','!@#$%&*+-=?_'];
  function password(n,groups,rng=crypto){
    if(!Number.isInteger(n)||n<8||n>128||!groups.length)throw Error('请选择字符类型，长度为 8 至 128。');
    const pool=groups.join('');
    let value;
    do{
      value='';
      while(value.length<n){
        const bytes=rng.getRandomValues(new Uint8Array(n*2));
        for(const b of bytes){
          if(b>=256-256%pool.length)continue;
          value+=pool[b%pool.length];
          if(value.length===n)break;
        }
      }
    }while(groups.some(set=>![...value].some(c=>set.includes(c))));
    return value;
  }
  function pages(input,n){
    const indices=[];
    for(const term of input.replaceAll('，',',').split(',')){
      const parts=term.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
      if(!parts)throw Error('请输入页码或范围，例如 1,3-5。');
      const a=Number(parts[1]),b=Number(parts[2]||a);
      if(a<1||a>b||b>n||indices.length+b-a+1>1000)throw Error('页码超出范围或超过 1000 页，请检查。');
      for(let i=a;i<=b;i++)indices.push(i-1);
    }
    return indices;
  }
  function geometry(w,h,W,H,fit){
    const scale=fit==='cover'?Math.max(W/w,H/h):Math.min(W/w,H/h);
    return [(W-w*scale)/2,(H-h*scale)/2,w*scale,h*scale];
  }
  const hex=rgb=>'#'+Array.from(rgb).slice(0,3).map(c=>Math.round(c).toString(16).padStart(2,'0')).join('').toUpperCase();
  function palette(pixels){
    const bins=new Map();
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+3]<128)continue;
      const key=(pixels[i]>>5)*64+(pixels[i+1]>>5)*8+(pixels[i+2]>>5);
      const bin=bins.get(key)||[0,0,0,0];
      for(let k=0;k<3;k++)bin[k]+=pixels[i+k];
      bin[3]++;bins.set(key,bin);
    }
    return [...bins.values()].sort((a,b)=>b[3]-a[3]).slice(0,6).map(x=>hex(x.map(n=>n/x[3])));
  }
  return {items,match,unique,stats,duration,sets,password,pages,geometry,hex,palette};
})();
