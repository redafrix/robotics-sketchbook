'use strict';
(function(){
  const el=id=>document.getElementById(id);
  const model=el('model'),ctx=model.getContext('2d');
  const controls=['width','depth','height','gap'];
  const labels={width:'width',height:'height',depth:'depth',gap:'side gap'};
  const colors=Array.from(document.querySelectorAll('[data-finish]'));
  const langs={fig:'Plum',dawn:'Blush',pine:'Pine',plain:'Plain paper'};
  const paperName=s=>s==='Letter'?'US Letter':s;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let net,texture,ready=false,finish='fig',frame=0,slow=0,viewId=0,timer=0,animation=0,drag=null;
  let pose={fold:1,yaw:32,pitch:21};
  let detailUrl='',proofUrl='',next=null;
  function paint(low=false){
    if(!texture||!net)return;
    const rect=model.getBoundingClientRect();
    const scale=Math.min(low?1:2.4,Math.max(1,window.devicePixelRatio||1)*(low?1:1.55),(low?510:1320)/Math.max(rect.width,rect.height));
    const w=Math.max(2,Math.round(rect.width*scale)),h=Math.max(2,Math.round(rect.height*scale));
    if(model.width!==w||model.height!==h){model.width=w;model.height=h}
    const frameBuffer=ctx.createImageData(w,h);
    Studio.render(net,texture,w,h,pose,frameBuffer.data);
    ctx.putImageData(frameBuffer,0,0);
  }
  function queue(low=false){
    if(frame)cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{frame=0;paint(low)});
    window.clearTimeout(slow);
    if(low)slow=window.setTimeout(()=>queue(false),125);
  }
  function describe(){
    const t=pose.fold;
    el('fold').value=Math.round(t*100);
    el('fold').style.setProperty('--value',Math.round(t*100)+'%');
    const words=t===0?'One flat piece':t<.49?'Four walls curling into a tube':t<.65?'The small side flaps fold first':t<.74?'Bend the two round tabs back':t<1?'The lids tuck into opposite walls':'Both tabs tucked inside';
    el('stage-note').textContent=words;
    el('fold').setAttribute('aria-valuetext',Math.round(t*100)+'%. '+words);
    el('gesture').hidden=t===0;
    el('flip').hidden=t===0;
    el('flip').textContent=Math.cos(pose.yaw*Math.PI/180)<0?'See front':'See back';
    if(net){
      const n=net.options;
      const label=n.finish==='plain'?'Plain':langs[n.finish]+' with '+(n.title||'a fig illustration');
      model.setAttribute('aria-label',label+'. '+words+'. Use left and right arrows to turn, up and down to tilt, and Home to reset the view.');
    }
  }
  function move(changes){
    if(animation)cancelAnimationFrame(animation);
    animation=0;
    const before={...pose},started=performance.now();
    const duration=motion.matches?0:('fold' in changes?740:465);
    function tick(now){
      const p=duration?Carton.clamp((now-started)/duration,0,1):1;
      for(const key of Object.keys(changes))pose[key]=p===1?changes[key]:Carton.mix(before[key],changes[key],p*p*(3-2*p));
      describe();queue(p<1);
      animation=p<1?requestAnimationFrame(tick):0;
    }
    tick(started);
  }
  function revoke(url){if(url)URL.revokeObjectURL(url)}
  function blobSVG(str){return URL.createObjectURL(new Blob([str],{type:'image/svg+xml;charset=utf-8'}))}
  async function makeTexture(n){
    const zoom=Math.min(24,2450/Math.max(n.bw,n.bh));
    const svg=Drawing.svg(n,{template:false,texture:true,zoom});
    const url=blobSVG(svg);
    try{
      const img=new Image();
      img.src=url;await img.decode();
      const canvas=document.createElement('canvas');
      const w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight;
      const g=canvas.getContext('2d',{willReadFrequently:true});
      g.drawImage(img,0,0);
      return g.getImageData(0,0,w,h);
    }finally{revoke(url)}
  }
  function sheetPreview(n,flat){
    if(n.page.fit){
      // A soft sheet behind the exact export, without an extra border in the file.
      return Drawing.svg(n).replace('</title>','</title><rect width="100%" height="100%" fill="#fffdf9"/>');
    }
    const p=n.page,x=Math.min(p.x,0),y=Math.min(p.y,0);
    const inner=flat.slice(flat.indexOf('<g '),flat.lastIndexOf('</svg>'));
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x-2,y-2,Math.max(n.bw,p.width)+4,Math.max(n.bh,p.height)+4].join(' ')+'"><rect width="'+p.width+'" height="'+p.height+'" fill="#fffdf9"/><g transform="translate('+p.x+' '+p.y+')">'+inner+'</g><rect width="'+p.width+'" height="'+p.height+'" fill="none" stroke="#af183b" stroke-dasharray="4 2" stroke-width=".7"/></svg>';
  }
  function newImages(n){
    const flat=Drawing.svg(n,{template:false,content:Drawing.groups(n,true)});
    const previousA=proofUrl,previousB=detailUrl;
    proofUrl=blobSVG(sheetPreview(n,flat));
    detailUrl=blobSVG(flat);
    el('sheet').src=proofUrl;el('detail-img').src=detailUrl;
    revoke(previousA);revoke(previousB);
  }
  function fitMessage(n){
    const p=n.page, dims=n.bw+' × '+n.bh+' mm';
    el('size').textContent='Carton '+n.w+' × '+n.d+' × '+n.h+' mm';
    el('bounds').textContent='Net '+dims;
    el('net-size').textContent=dims;
    el('fit').classList.toggle('error',!p.fit);
    next=Carton.alternative(n);
    el('suggest').hidden=!next;
    if(p.fit){
      el('fit').textContent='Fits '+paperName(n.options.paper)+' '+p.orientation+' with at least 6 mm clear on every edge.';
    }else{
      const amounts=[];
      if(p.dx<0)amounts.push((-p.dx)+' mm too wide');
      if(p.dy<0)amounts.push((-p.dy)+' mm too tall');
      el('fit').textContent='The net is '+amounts.join(' and ')+' for '+paperName(n.options.paper)+' with 6 mm margins.'+(!next?' Try a smaller item or gap.':'');
      if(next){
        const o=next.options;
        el('suggest').textContent=next.kind==='rotate'?'Turn the item to '+o.width+' × '+o.depth+' × '+o.height+' mm':'Switch to '+paperName(o.paper);
      }
    }
  }
  function lock(disabled){
    el('pdf').disabled=el('svg').disabled=disabled||!net?.page.fit;
    el('enlarge').disabled=disabled;
  }
  function problem(message){
    ready=false;lock(true);
    el('fit').classList.add('error');
    el('fit').textContent=message;
    el('suggest').hidden=true;
    el('drawing').textContent=net?'Last valid preview':'Check the details below';
    el('drawing').hidden=false;
  }
  async function refresh(id){
    const options={finish,paper:el('paper').value,title:el('title').value.trim().normalize('NFC')};
    for(const key of controls){
      const input=el(key),v=input.valueAsNumber,ok=input.validity.valid&&Number.isFinite(v);
      input.setAttribute('aria-invalid',String(!ok));
      if(!ok){problem('Enter a '+labels[key]+' from '+input.min+' to '+input.max+' mm, using up to one decimal place.');return}
      options[key]=v;
    }
    if(finish==='plain')options.title='';
    const valid=Drawing.supported(options.title);
    el('title').setAttribute('aria-invalid',String(!valid));
    if(!valid){problem('Use Latin letters, numbers or simple punctuation for the printed label.');return}
    try{
      const n=Carton.design(options);
      fitMessage(n);
      const nextTexture=await makeTexture(n);
      if(id!==viewId)return;
      net=n;texture=nextTexture;newImages(n);describe();queue();
      el('drawing').hidden=true;ready=true;lock(false);
    }catch{
      if(id!==viewId)return;
      problem('The carton could not be drawn. Try Reset or a shorter label.');
    }
  }
  function sync(delay=85){
    const id=++viewId;ready=false;lock(true);
    clearTimeout(timer);
    timer=window.setTimeout(()=>refresh(id),delay);
  }
  function style(value){
    finish=value;
    for(const b of colors)b.setAttribute('aria-pressed',String(b.dataset.finish===finish));
    el('finish-name').textContent=langs[finish];
    el('title').disabled=finish==='plain';
  }
  for(const btn of colors)btn.onclick=()=>{style(btn.dataset.finish);sync(0)};
  for(const key of [...controls,'title'])el(key).addEventListener('input',()=>sync());
  el('paper').onchange=()=>sync(0);
  el('suggest').onclick=()=>{
    if(!next)return;
    const o=next.options;
    for(const key of [...controls,'paper'])el(key).value=o[key];
    sync(0);
  };
  el('reset').onclick=()=>{
    if(animation)cancelAnimationFrame(animation);
    for(const key of [...controls,'paper'])el(key).value=Carton.defaults[key];
    el('title').value='Figue';style('fig');pose={fold:1,yaw:32,pitch:21};describe();sync(0);
  };
  el('fold').oninput=e=>{
    if(animation)cancelAnimationFrame(animation);animation=0;
    pose.fold=Number(e.target.value)/100;describe();queue(true);
  };
  el('flatten').onclick=()=>move({fold:0});
  el('wrap').onclick=()=>move({fold:1});
  el('flip').onclick=()=>move({yaw:pose.yaw+180});
  el('enlarge').onclick=()=>el('detail').showModal();
  el('help').onclick=()=>el('guide').showModal();
  model.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag||pose.fold===0)return;
    if(animation)cancelAnimationFrame(animation);animation=0;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:pose.yaw,pitch:pose.pitch};
    model.setPointerCapture(e.pointerId);model.classList.add('held');
  });
  model.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    pose.yaw=drag.yaw+(e.clientX-drag.x)*.56;
    pose.pitch=Carton.clamp(drag.pitch-(e.clientY-drag.y)*.36,-65,65);
    describe();queue(true);
  });
  model.addEventListener('lostpointercapture',()=>{drag=null;model.classList.remove('held');queue()});
  model.addEventListener('keydown',e=>{
    if(e.key==='Home'){e.preventDefault();move({yaw:32,pitch:21});return}
    const change={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key];
    if(!change||pose.fold===0)return;
    e.preventDefault();
    if(animation)cancelAnimationFrame(animation);animation=0;
    pose.yaw+=change[0];pose.pitch=Carton.clamp(pose.pitch+change[1],-65,65);describe();queue(true);
  });
  function save(extension){
    if(!ready||!net.page.fit)return;
    const data=extension==='svg'?Drawing.svg(net):Drawing.pdf(net);
    const url=extension==='svg'?blobSVG(data):URL.createObjectURL(new Blob([data],{type:'application/pdf'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='foldline-'+net.w+'x'+net.d+'x'+net.h+'mm-'+net.options.paper+'.'+extension;
    document.body.append(a);a.click();a.remove();
    window.setTimeout(()=>revoke(url),60000);
  }
  el('svg').onclick=()=>save('svg');el('pdf').onclick=()=>save('pdf');
  new ResizeObserver(()=>queue()).observe(model);
  sync(0);
})();
