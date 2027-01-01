'use strict';
(function(){
  const el=id=>document.getElementById(id);
  const all=selector=>Array.from(document.querySelectorAll(selector));
  const art=el('art'), ctx=art.getContext('2d',{alpha:false}), status=el('status');
  const views=all('[data-view]'), sets=all('[data-inks]'), screens=all('[data-screen]');
  const names={proof:'proof',A:'plate A',B:'plate B'};
  let view='proof', opt={...Slip.defaults}, source, image, pixels, stamp=0, frame;
  let dragging=null, busy=false, loading=false, fish=true;
  const rows=['pitch','gain','dx','dy'];
  const moveLimit=Number(el('dx').max);
  const clamp=n=>Math.min(moveLimit,Math.max(-moveLimit,Math.round(n)));
  const signed=n=>n>0?'+'+n:String(n).replace('-','−');
  const showError=msg=>{el('error').textContent=msg;el('error').hidden=!msg};
  const paint=()=>{
    if(!source)return;
    Slip.render(source,opt,view,pixels);
    ctx.putImageData(image,0,0);
  };
  function update(){
    for(const key of ['a','b']){
      document.documentElement.style.setProperty('--'+key,opt[key]);
      el(key).value=opt[key];el(key+'h').value=opt[key];
    }
    for(const btn of views)btn.setAttribute('aria-pressed',String(btn.dataset.view===view));
    for(const btn of sets)btn.setAttribute('aria-pressed',String(btn.dataset.inks===opt.a+','+opt.b));
    for(const btn of screens)btn.setAttribute('aria-pressed',String(btn.dataset.screen===opt.style));
    for(const key of rows){
      const slider=el(key),n=opt[key];
      slider.value=n;
      const t=100*(n-Number(slider.min))/(Number(slider.max)-Number(slider.min));
      slider.style.setProperty('--place',t+'%');
      const value=(key==='pitch'?n:signed(n))+(key==='gain'?'%':' px');
      el(key+'-o').value=value;
      slider.setAttribute('aria-valuetext',value);
    }
    el('marks').checked=opt.marks;
    el('save-text').textContent='Save '+names[view];
    el('save').title='Save the current '+names[view]+' as a PNG';
    el('save').disabled=el('zip').disabled=!source||busy||loading;
    if(source){
      el('size').textContent=source.w.toLocaleString('en-US')+' × '+source.h.toLocaleString('en-US')+' px';
      el('hint').textContent=view==='A'?'Black shows where ink A prints.':view==='B'?'Drag to move the black stencil.':'Drag the print to move ink B.';
      art.setAttribute('aria-label',(fish?'Leaping mackerel and waves':'Your image')+', '+names[view]+'. '+(view==='A'?'This plate is fixed.':'Drag or use arrow keys to shift plate B. Offset '+opt.dx+' across and '+opt.dy+' down in pixels.'));
      art.classList.toggle('fixed',view==='A');
      if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()});
    }
  }
  async function load(file=null){
    if(file&&(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024)){
      showError('Choose a JPEG, PNG or WebP up to 20 MB.');return;
    }
    const id=++stamp, url=file?URL.createObjectURL(file):mackerel;
    loading=true;showError('');
    if(file)el('wait').textContent='Separating the inks…';
    el('wait').hidden=false;update();
    try{
      const img=new Image();
      img.src=url;
      await img.decode();
      if(id!==stamp)return;
      const iw=img.naturalWidth,ih=img.naturalHeight;
      if(!(iw>0&&ih>0)||iw*ih>66000000)throw new Error('size');
      const [w,h]=iw>ih*1.1?[1800,1350]:ih>iw*1.1?[1350,1800]:[1550,1550];
      const scratch=document.createElement('canvas');
      scratch.width=w;scratch.height=h;
      const g=scratch.getContext('2d',{willReadFrequently:true});
      const scale=file?Math.min((w-192)/iw,(h-192)/ih):1;
      const dw=Math.max(1,Math.round(iw*scale)),dh=Math.max(1,Math.round(ih*scale));
      g.imageSmoothingQuality='high';
      g.drawImage(img,Math.floor((w-dw)/2),Math.floor((h-dh)/2),dw,dh);
      const next=Slip.separate(g.getImageData(0,0,w,h).data,w,h,!file);
      const data=ctx.createImageData(w,h);
      source=next;fish=!file;view='proof';
      art.width=w;art.height=h;art.style.setProperty('--ratio',String(w/h));
      image=data;pixels=new Uint32Array(image.data.buffer);
      el('filename').textContent=file?file.name:'Mackerel';
      el('filename').title=file?file.name:'Mackerel';
      el('reference').hidden=!!file;el('fish').hidden=!file;
      if(file)status.textContent='The whole image fits on the sheet. No upload needed.';
      else status.textContent='Images stay on your device.';
    }catch(error){
      if(id===stamp){
        showError(error.message==='size'?'Try a smaller copy with fewer than 66 million pixels.':'Could not open this image. Try another JPEG, PNG or WebP.');
        if(!source)el('wait').textContent='Open an image to start printing.';
      }
    }finally{
      if(file)URL.revokeObjectURL(url);
      if(id===stamp){loading=false;el('wait').hidden=!!source;update()}
    }
  }
  el('open').onclick=()=>el('upload').click();
  el('upload').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)load(file)};
  el('fish').onclick=()=>load();
  const drop=document.querySelector('.drop');
  let entered=0;
  window.addEventListener('dragenter',e=>{
    if(e.dataTransfer?.types.includes('Files')){e.preventDefault();entered++;drop.hidden=false}
  });
  window.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault()});
  window.addEventListener('dragleave',()=>{entered=Math.max(0,entered-1);if(!entered)drop.hidden=true});
  window.addEventListener('drop',e=>{
    e.preventDefault();entered=0;drop.hidden=true;
    const file=e.dataTransfer?.files[0];
    if(file)load(file);
  });
  for(const button of views)button.onclick=()=>{view=button.dataset.view;update()};
  for(const button of sets)button.onclick=()=>{
    [opt.a,opt.b]=button.dataset.inks.split(',');view='proof';update();
  };
  for(const button of screens)button.onclick=()=>{opt.style=button.dataset.screen;update()};
  for(const key of ['a','b'])el(key).oninput=e=>{opt[key]=e.target.value;view='proof';update()};
  el('swap').onclick=()=>{[opt.a,opt.b]=[opt.b,opt.a];view='proof';update()};
  el('marks').onchange=e=>{opt.marks=e.target.checked;update()};
  for(const key of rows)el(key).oninput=e=>{
    opt[key]=Number(e.target.value);
    if((key==='dx'||key==='dy')&&view==='A')view='proof';
    update();
  };
  el('align').onclick=()=>{
    opt.dx=opt.dy=0;
    if(view==='A')view='proof';
    status.textContent='Aligned both plates at zero.';update();
  };
  el('reset').onclick=()=>{
    opt={...Slip.defaults};view='proof';showError('');
    status.textContent='Restored the original inks, screen and offset.';update();
  };
  el('guide').onclick=()=>el('instructions').showModal();
  art.addEventListener('pointerdown',e=>{
    if(!source||view==='A'||dragging||e.button!==0)return;
    const bounds=art.getBoundingClientRect();
    dragging={id:e.pointerId,x:e.clientX,y:e.clientY,a:opt.dx,b:opt.dy,sx:source.w/bounds.width,sy:source.h/bounds.height};
    art.setPointerCapture(e.pointerId);art.classList.add('dragging');
  });
  art.addEventListener('pointermove',e=>{
    const d=dragging;
    if(!d||e.pointerId!==d.id)return;
    opt.dx=clamp(d.a+(e.clientX-d.x)*d.sx);
    opt.dy=clamp(d.b+(e.clientY-d.y)*d.sy);
    update();
  });
  art.addEventListener('lostpointercapture',()=>{dragging=null;art.classList.remove('dragging')});
  art.addEventListener('keydown',e=>{
    if(!source||view==='A')return;
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
    if(!delta)return;
    e.preventDefault();const step=e.shiftKey?5:1;
    opt.dx=clamp(opt.dx+delta[0]*step);opt.dy=clamp(opt.dy+delta[1]*step);update();
  });
  function png(canvas){
    return new Promise((ok,fail)=>canvas.toBlob(blob=>blob?ok(blob):fail(new Error('PNG encoding failed')),'image/png'));
  }
  function download(blob,name){
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=name;
    document.body.append(link);link.click();link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  async function save(pair){
    if(!source||busy||loading)return;
    busy=true;update();showError('');
    const current=view, settings={...opt}, frozen=source;
    status.textContent=pair?'Preparing two stencils…':'Preparing your PNG…';
    try{
      if(pair){
        const files=[];
        const tmp=document.createElement('canvas');
        tmp.width=frozen.w;tmp.height=frozen.h;
        const g=tmp.getContext('2d',{alpha:false}),data=g.createImageData(frozen.w,frozen.h);
        for(const letter of ['A','B']){
          Slip.render(frozen,settings,letter,new Uint32Array(data.data.buffer));
          g.putImageData(data,0,0);
          const blob=await png(tmp);
          files.push(['plate-'+letter+'.png',new Uint8Array(await blob.arrayBuffer())]);
        }
        download(plateZip(files),'slip-plates.zip');
      }else{
        paint();
        download(await png(art),'slip-'+(current==='proof'?'proof':'plate-'+current)+'.png');
      }
      status.textContent=pair?'ZIP ready. Both stencils use the same print scale.':'Your '+names[current]+' PNG is ready.';
    }catch{
      status.textContent='';showError('Could not save this file. Try one plate at a time.');
    }finally{busy=false;update()}
  }
  el('zip').onclick=()=>save(true);
  el('save').onclick=()=>save(false);
  load();
})();
