(function(){
  'use strict';
  const M=window.Scriber,B=window.Bench;
  const $=id=>document.getElementById(id);
  const fields={d:'Base',r:'Crank',l:'Coupler',s:'Output',u:'Along',v:'Across'};
  const description={d:'Distance between fixed mounts',r:'Red input arm',l:'Silver connecting arm',s:'Dark output arm',u:'Along the silver coupler from its crank end',v:'Perpendicular to the silver coupler'};
  let p={...M.presets[0]},data,box,V,pinned=null,hide=false,undo=null,playing=false,dir=1,frame=0,last=0;
  let speedIndex=1,drag=null,valid=null;
  const speeds=[.5,1,2],grain=B.grain(document.createElement('canvas'));
  const paper=$('paper'),parts=$('parts'),glass=$('glass'),fixed=paper.getContext('2d'),moving=parts.getContext('2d');
  const controls={};
  const fixed1=n=>Number(n.toFixed(1)),deg=n=>fixed1(n)+'°';
  function styleRange(el) {
    el.style.setProperty('--value',100*(Number(el.value)-Number(el.min))/(Number(el.max)-Number(el.min))+'%');
  }
  for(const [key,name] of Object.entries(fields)){
    const row=document.createElement('div'),label=document.createElement('label');
    row.className='row';row.title=description[key];
    label.textContent=name;label.htmlFor='slider-'+key;row.append(label);
    const slider=document.createElement('input'),input=document.createElement('input');
    slider.type='range';input.type='number';input.inputMode=key==='u'||key==='v'?'text':'numeric';
    slider.id='slider-'+key;input.id='length-'+key;
    for(const el of [slider,input]){
      [el.min,el.max]=M.limits[key];el.step=1;
      el.setAttribute('aria-label',name+' in millimetres'+(el===input?' value':''));
      el.title=description[key]+' ('+el.min+' to '+el.max+' mm)';
      row.append(el);
    }
    const change=(v)=>{
      const [min,max]=M.limits[key];
      const n=v===''||!Number.isFinite(Number(v))?p[key]:M.clamp(Math.round(Number(v)),min,max);
      if(n!==p[key]){
        stop();p[key]=n;custom();rebuild()
      }else input.value=n;
    };
    slider.addEventListener('input',()=>change(slider.value));
    input.addEventListener('change',()=>change(input.value));
    input.addEventListener('keydown',e=>{
      if(e.key==='Enter'){e.preventDefault();input.blur()}
      if(e.key==='Escape'){input.value=p[key];input.blur()}
    });
    controls[key]={slider,input};
    $(key==='u'||key==='v'?'pen':'bars').append(row);
  }
  function custom(){
    $('preset').value='-1';undo=null;dir=1;
  }
  function setup(n,clear=false){
    if(!M.presets[n])return;
    stop();p={...M.presets[n]};$('preset').value=n;undo=null;dir=1;hide=false;
    if(clear)pinned=null;
    rebuild();
  }
  function fitCanvas(){
    const rect=glass.getBoundingClientRect(),ratio=Math.min(2.5,window.devicePixelRatio||1);
    const w=Math.max(1,Math.round(rect.width*ratio)),h=Math.max(1,Math.round(rect.height*ratio));
    for(const c of [paper,parts]){
      if(c.width!==w)c.width=w;
      if(c.height!==h)c.height=h;
    }
    drawBase();
  }
  function drawBase(){
    if(!data)return;
    V=drag?drag.view:B.layout(p,data,paper.width,paper.height,pinned);
    B.fixed(fixed,V,p,data,pinned,hide,grain);
    drawPose();
  }
  function setGrip(node,point,r,enabled){
    node.hidden=!enabled;
    if(!enabled)return;
    const pos=V.toPixel(point);
    node.style.left=pos.x/paper.width*100+'%';
    node.style.top=pos.y/paper.height*100+'%';
    node.style.width='max(46px,'+2*r*V.k/paper.width*100+'%)';
    node.style.height='max(46px,'+2*r*V.k/paper.height*100+'%)';
  }
  function drawPose(){
    moving.clearRect(0,0,parts.width,parts.height);
    B.moving(moving,V,p,hide);
    const pose=M.pose(p);
    setGrip($('drive'),{x:0,y:0},p.r+11,!hide);
    setGrip($('nib'),pose?.P,9,!!pose&&!hide);
    $('angle').value=fixed1(p.a);
    $('angleText').textContent=deg(p.a);
    $('angle').setAttribute('aria-valuetext',deg(p.a));
    styleRange($('angle'));
  }
  function refreshStatus(){
    const {arcs}=data,q=M.pose(p),rotates=M.full(arcs),sweeps=M.movable(arcs),meets=!!q;
    valid=meets;
    const penMoves=sweeps&&Math.max(box.width,box.height)>.00001;
    $('download').disabled=!penMoves;
    $('pin').disabled=!penMoves&&!pinned;
    $('pin').setAttribute('aria-pressed',String(!!pinned));
    $('pin').querySelector('span').textContent=pinned?'Release trace':'Hold trace';
    $('lift').disabled=!meets&&!hide;
    $('lift').setAttribute('aria-pressed',String(hide));
    $('lift').querySelector('span').textContent=hide?'Show arms':'Hide arms';
    $('play').disabled=!meets||!sweeps;
    $('jump').hidden=meets||!sweeps;
    $('repair').hidden=rotates;$('undo').hidden=!undo;
    $('diagnostic').classList.toggle('issue',!rotates||!penMoves);
    let status;
    const g=M.gap(p);
    if(!arcs.length){
      const minGap=Math.max(Math.abs(p.d-p.r)-p.l-p.s,Math.abs(p.l-p.s)-p.d-p.r);
      status='No angle closes the linkage. Even at best, the pins miss by '+fixed1(minGap)+' mm.';
    }else if(!sweeps){
      status='The links can touch but cannot move. Fit the lengths to turn the crank.';
    }else if(!meets){
      status=g.q<1e-7?'The circles coincide. Choose a different angle to locate the joint.':'The pins miss by '+(g.delta<.05?'under 0.1':fixed1(g.delta))+' mm at this angle.';
    }else if(!penMoves){
      status='The pen stays in one place. Move it away from this pivot.';
    }else if(undo){
      const changes=['d','l','s'].filter(key=>p[key]!==undo[key]).map(key=>fields[key]+' '+undo[key]+' → '+p[key]+' mm');
      status='Full turn restored. '+changes.join(', ')+'.';
    }else if(!rotates){
      const ranges=arcs.map(([a,b])=>deg(a)+' to '+deg(b)).join(' and ');
      status=p.d===p.r&&p.l===p.s?'The output joint is undefined at zero. Play reverses just before that angle.':'Travel from '+ranges+'. Play reverses at the ends.';
    }else if(pinned){
      status='Change a length or drag the pen. The dashed line keeps the old curve.';
    }else if(hide){
      status='The blue dot follows the pen. Show arms to drag it directly.';
    }else status='Drag the red crank to turn it, or move the blue pen to change the curve.';
    if($('status').textContent!==status)$('status').textContent=status;
    $('size').textContent=penMoves?'Curve '+fixed1(box.width)+' × '+fixed1(box.height)+' mm':'No curve to export';
    parts.setAttribute('aria-label',status+' '+$('size').textContent+'. Assembly '+(p.side===1?'A':'B')+'.');
  }
  function rebuild(){
    data=M.sample(p);box=M.bounds(data.paths.flat());
    if(!M.pose(p))hide=false;
    for(const [key,{slider,input}] of Object.entries(controls)){
      slider.value=p[key];input.value=p[key];styleRange(slider);
    }
    $('sideLabel').textContent=p.side===1?'A':'B';
    refreshStatus();drawBase();
  }
  function turn(a){
    p.a=a;
    const q=!!M.pose(p);
    if(!q||!valid||q!==valid){
      if(!q)hide=false;
      refreshStatus();drawBase();
    }else drawPose();
  }
  function showPlay(){
    const word=playing?'Pause':'Play';
    $('playIconUse').setAttribute('href',playing?'#pauseIcon':'#playIcon');
    $('playText').textContent=word;$('play').setAttribute('aria-label',word);$('play').title=word;
  }
  function stop(){
    playing=false;cancelAnimationFrame(frame);showPlay()
  }
  function animate(now){
    if(!playing)return;
    const dt=Math.max(0,Math.min(70,now-last));last=now;
    const next=M.advance(data.arcs,p.a,dt*.06*dir*speeds[speedIndex]);
    dir=next.dir;turn(next.a);
    frame=requestAnimationFrame(animate)
  }
  $('play').onclick=()=>{
    if(playing)return stop();
    playing=true;showPlay();last=performance.now();frame=requestAnimationFrame(animate);
  };
  $('speed').onclick=()=>{
    speedIndex=(speedIndex+1)%speeds.length;
    $('speed').textContent=(speeds[speedIndex]===.5?'½':speeds[speedIndex])+'×';
    $('speed').setAttribute('aria-label','Playback speed '+speeds[speedIndex]+' times');
  };
  $('angle').oninput=e=>{stop();dir=1;turn(+e.target.value)};
  $('preset').onchange=e=>setup(+e.target.value);
  $('reset').onclick=()=>{
    speedIndex=1;$('speed').textContent='1×';$('speed').setAttribute('aria-label','Playback speed 1 times');setup(0,true);
  };
  $('pin').onclick=()=>{pinned=pinned?null:data.paths;refreshStatus();drawBase()};
  $('lift').onclick=()=>{hide=!hide;refreshStatus();drawBase()};
  $('flip').onclick=()=>{stop();p.side*=-1;custom();rebuild()};
  $('repair').onclick=()=>{stop();const old={...p};p=M.fit(p);custom();undo=old;rebuild()};
  $('undo').onclick=()=>{stop();p=undo;custom();rebuild()};
  $('jump').onclick=()=>{
    stop();const n=M.nearest(data.arcs,p.a);
    if(n===null)return;
    const here=M.locate(data.arcs,n);
    turn(M.mod(n+(here.lo+here.hi-2*n)*.04));
  };
  $('guide').onclick=()=>{stop();$('manual').showModal()};
  $('close').onclick=()=>$('manual').close();
  $('download').onclick=()=>{
    const svg=M.exportSVG(p);
    if(!svg)return;
    const link=document.createElement('a'),file=new Blob([svg],{type:'image/svg+xml;charset=utf-8'});
    link.href=URL.createObjectURL(file);
    link.download='Scriber-'+[p.d,p.r,p.l,p.s,p.u,p.v,p.side===1?'A':'B'].join('_')+'.svg';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),8000);
  };
  function pointer(e){
    const bounds=glass.getBoundingClientRect();
    return drag.view.toWorld((e.clientX-bounds.left)*paper.width/bounds.width,(e.clientY-bounds.top)*paper.height/bounds.height);
  }
  function angleAt(x,y){return Math.atan2(y,x)/M.RAD}
  for(const node of [$('drive'),$('nib')]){
    node.addEventListener('pointerdown',e=>{
      if(drag||e.button!==0)return;
      stop();e.preventDefault();node.setPointerCapture(e.pointerId);
      drag={view:V,id:e.pointerId,q:M.pose(p),u:p.u,v:p.v,angle:p.a};
      drag.start=pointer(e);
      drag.initial=angleAt(drag.start.x,drag.start.y);
    });
    node.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const pos=pointer(e);
      if(node===$('drive')){
        if(Math.hypot(pos.x,pos.y)<1)return;
        turn(M.mod(drag.angle+angleAt(pos.x,pos.y)-drag.initial));
      }else if(drag.q){
        const {x,y}=drag.q.e,dx=pos.x-drag.start.x,dy=pos.y-drag.start.y;
        const u=M.clamp(Math.round(drag.u+x*dx+y*dy),...M.limits.u);
        const v=M.clamp(Math.round(drag.v-y*dx+x*dy),...M.limits.v);
        if(u!==p.u||v!==p.v){p.u=u;p.v=v;custom();rebuild()}
      }
    });
    const done=e=>{
      if(!drag||e.pointerId!==drag.id)return;
      drag=null;drawBase();
    };
    for(const type of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(type,done);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  setup(0);fitCanvas();
  new ResizeObserver(fitCanvas).observe(glass);
  document.fonts?.ready.then(drawBase);
})();
