(function(){
  'use strict';
  const byId=id=>document.getElementById(id);
  const D=Draft, blank='Touch the cloth to see which yarn sits on top.';
  let d=D.preset(), count=40, cursor=null, version=0, editorStart=null;
  const undo=[],redo=[], groups={}, yarns=[];
  const surface=byId('sample'), inspect=byId('inspect'), matrix=byId('matrix');
  const prepared=new Map(), drawingSize=1080;
  let queued=false, worker=null;
  const plus=(x,n)=>(x%n+n)%n;
  const dname=()=>D.pattern(d).toLowerCase().replace(/ /g,'-');
  function ready() {
    if(!prepared.has(count)) prepared.set(count,Cloth.prepare(drawingSize,count));
    return prepared.get(count);
  }
  function paint() {
    queued=false;
    Cloth.draw(surface,ready(),d);
    byId('first').hidden=true;
    inspect.removeAttribute('aria-busy');
    byId('dimensions').textContent=count+' ends × '+count+' picks';
  }
  function queue() {
    inspect.setAttribute('aria-busy','true');
    if(worker&&!prepared.has(count)){
      byId('dimensions').textContent='Preparing yarn…';return;
    }
    if(!queued){queued=true;requestAnimationFrame(()=>{
      if(queued&&(!worker||prepared.has(count)))paint();
      else queued=false;
    })}
  }
  function precompute() {
    // Local file URLs generally cannot launch a worker. In that case the
    // synchronous path creates and caches the same geometry when needed.
    if(!window.Worker || window.location.protocol==='file:')return false;
    try {
      worker=new Worker('fibres.js');
      worker.onmessage=({data})=>{
        prepared.set(data.g.count,data);
        if(data.g.count===count&&inspect.hasAttribute('aria-busy'))queue();
        if(prepared.size===2&&worker){worker.terminate();worker=null}
      };
      worker.onerror=()=>{
        if(worker)worker.terminate();
        worker=null;if(inspect.hasAttribute('aria-busy'))queue();
      };
      for(const n of [40,8])worker.postMessage({size:drawingSize,count:n});
      return true;
    } catch {if(worker)worker.terminate();worker=null;return false}
  }
  function remember(state) {
    undo.push(state);
    if(undo.length>80)undo.shift();
    redo.length=0;
  }
  function record(next) {
    if(D.encode(next)===D.encode(d))return;
    remember(d);
    d=next;version++;editorStart=null;
    refresh();
  }
  function go(from,to) {
    if(!from.length)return;
    to.push(d);d=from.pop();version++;editorStart=null;
    refresh();
  }
  byId('undo').addEventListener('click',()=>go(undo,redo));
  byId('redo').addEventListener('click',()=>go(redo,undo));
  document.addEventListener('keydown',e=>{
    if(byId('files').open||byId('help').open||e.target.matches('input,select'))return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z') {
      e.preventDefault();e.shiftKey?go(redo,undo):go(undo,redo);
    } else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){
      e.preventDefault();go(redo,undo);
    } else if(e.key==='Escape')setCursor(null);
  });
  function addChoices(id,list) {
    const sel=byId(id);
    for(let i=0;i<list.length;i++)sel.add(new Option(list[i].name,String(i)));
    const extra=new Option('Custom','-1');extra.disabled=true;sel.add(extra);
  }
  addChoices('pattern',D.presets);addChoices('colour',D.dyes);
  byId('pattern').addEventListener('change',e=>{
    const i=Number(e.target.value);
    if(i>=0){cursor=null;record(D.preset(i,d.colors))}
  });
  byId('colour').addEventListener('change',e=>{
    const i=Number(e.target.value);
    if(i>=0)record({...d,colors:D.dyes[i].colors.slice()});
  });
  // Each panel has one tab stop. Navigate to other cells with arrows.
  const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  function build(kind,width,height,left,top) {
    const cells=[];
    groups[kind]=cells;
    const focus=(a,b)=>{
      for(const item of cells)item.tabIndex=-1;
      const item=cells[plus(a,width)+width*plus(b,height)];
      item.tabIndex=0;
      return item;
    };
    for(let y=0;y<height;y++)for(let x=0;x<width;x++) {
      const el=document.createElement('button');
      el.className='cell';el.type='button';el.dataset.kind=kind;
      el.tabIndex=x||y?-1:0;
      el.style.gridColumn=String(left+x);el.style.gridRow=String(top+y);
      el.addEventListener('keydown',e=>{
        if(!Object.hasOwn(arrows,e.key))return;
        e.preventDefault();
        let [a,b]=arrows[e.key];
        if(height===1){a=a||b;b=0}
        if(width===1){b=b||a;a=0}
        focus(x+a,y+b).focus();
      });
      el.addEventListener('focus',()=>focus(x,y));
      el.addEventListener('click',()=>{
        const next=D.clone(d);
        if(kind==='cloth'){setCursor([x,y],true);return}
        if(kind==='warp') next.warp[x]=4-y;
        if(kind==='weft') next.weft[y]=x+1;
        if(kind==='ties') next.ties[x]^=1<<(3-y);
        if(kind==='ends') next.ends[x]=(next.ends[x]+1)%4;
        if(kind==='picks')next.picks[y]=(next.picks[y]+1)%4;
        record(next);
      });
      el.sync=()=>{
        let label,active,mark='';
        if(kind==='ends'||kind==='picks'){
          const i=kind==='ends'?x:y;
          const slot=d[kind][i];
          label=(kind==='ends'?'Warp end ':'Weft pick ')+(i+1)+', yarn '+(slot+1)+', '+d.colors[slot]+'. Change to yarn '+((slot+1)%4+1);
          el.style.setProperty('--yarn',d.colors[slot]);
        } else if(kind==='cloth'){
          const c=D.cross(d,x,y);
          label=D.effect(d,x,y);
          el.style.setProperty('--upper',c.color);
          el.style.setProperty('--lower',d.colors[c.over?d.picks[y]:d.ends[x]]);
          el.dataset.orientation=c.over?'v':'h';
        } else if(kind==='warp'){
          active=d.warp[x]===4-y;
          label='Thread end '+(x+1)+' on shaft '+(4-y);
          if(active)mark=4-y;
        } else if(kind==='weft'){
          active=d.weft[y]===x+1;
          label='For pick '+(y+1)+', press treadle '+(x+1);
          if(active)mark=x+1;
        } else {
          active=D.raised(d,4-y,x+1);
          label='Tie shaft '+(4-y)+' to treadle '+(x+1);
        }
        if(active!==undefined){
          el.dataset.on=active?'1':'0';
          el.setAttribute('aria-pressed',String(active));el.textContent=String(mark);
        }
        el.title=label;el.setAttribute('aria-label',label);
      };
      cells.push(el);matrix.append(el);
    }
  }
  build('ends',8,1,1,1);
  build('warp',8,4,1,2);
  build('ties',4,4,10,2);
  build('cloth',8,8,1,7);
  build('weft',4,8,10,7);
  build('picks',1,8,14,7);
  function showTrace() {
    matrix.querySelectorAll('.chosen').forEach(el=>el.classList.remove('chosen'));
    const pin=byId('pin'), reason=byId('reason'), release=byId('release');
    pin.hidden=release.hidden=!cursor;
    byId('traceNote').hidden=!cursor;
    if(!cursor){reason.textContent=blank;return}
    const [x,y]=cursor;
    const {i,j,shaft,treadle}=D.cross(d,x,y);
    const g=Cloth.geometry(drawingSize,count);
    pin.style.left=(100*(g.inset+(x+.5)*g.pitch)/g.size)+'%';
    pin.style.top=(100*(g.inset+(y+.5)*g.pitch)/g.size)+'%';
    pin.style.setProperty('--spot',100*g.pitch/g.size+'%');
    const chosen={warp:(4-shaft)*8+i,ties:(4-shaft)*4+treadle-1,
      weft:j*4+treadle-1,cloth:j*8+i};
    for(const [k,v]of Object.entries(chosen))groups[k][v].classList.add('chosen');
    reason.textContent=D.effect(d,x,y);
    byId('traceNote').textContent=reason.textContent;
  }
  function setCursor(point,center=false) {
    const origin=center&&count===40?16:0;
    cursor=point?[plus(point[0]+origin,count),plus(point[1]+origin,count)]:null;
    showTrace();
  }
  byId('release').addEventListener('click',()=>{setCursor(null);inspect.focus({preventScroll:true})});
  inspect.addEventListener('click',e=>{
    if(!e.detail){setCursor([0,0],true);return}
    // Offsets are relative to the transformed button's own coordinate system.
    const point=Cloth.locate(Cloth.geometry(drawingSize,count),
      e.offsetX*drawingSize/inspect.clientWidth,e.offsetY*drawingSize/inspect.clientHeight);
    setCursor(point);
  });
  inspect.addEventListener('keydown',e=>{
    if(!Object.hasOwn(arrows,e.key))return;
    e.preventDefault();const [a,b]=arrows[e.key];
    if(!cursor){setCursor([0,0],true);return}
    setCursor([cursor[0]+a,cursor[1]+b]);
  });
  function scale(n) {
    if(n===count)return;
    count=n;
    if(cursor)setCursor(cursor.map(x=>x%8),true);
    byId('whole').setAttribute('aria-pressed',String(count===40));
    byId('repeat').setAttribute('aria-pressed',String(count===8));
    byId('dimensions').textContent=n+' ends × '+n+' picks';
    queue();
  }
  byId('whole').addEventListener('click',()=>scale(40));
  byId('repeat').addEventListener('click',()=>scale(8));
  function spool(id,hex) {
    let seed=id*350+43;
    const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296};
    let silk='';
    for(let n=0;n<207;n++){
      const x=rand()*88-1,y=5+rand()*2,v=(rand()-.5)*8;
      silk+='<path d="M'+x.toFixed(1)+' '+y.toFixed(1)+'q'+v.toFixed(1)+' 17 '+(v*2).toFixed(1)+' 35" stroke="'+(rand()<.48?'#120019':'#fff8dd')+'" stroke-opacity="'+(.07+.18*rand()).toFixed(2)+'" stroke-width="'+(.25+rand()*.65).toFixed(2)+'" fill="none"/>';
    }
    const key='skein'+id;
    return '<svg viewBox="0 0 90 48" aria-hidden="true"><defs><linearGradient id="'+key+'light" x2="0" y2="1"><stop stop-color="#310d27" stop-opacity=".2"/><stop offset=".26" stop-color="#fff5ec" stop-opacity=".28"/><stop offset=".53" stop-color="#ffffff" stop-opacity=".04"/><stop offset=".86" stop-color="#170114" stop-opacity=".23"/><stop offset="1" stop-color="#200116" stop-opacity=".5"/></linearGradient><clipPath id="'+key+'shape"><rect x="7" y="5" width="76" height="38" rx="8"/></clipPath></defs><rect x="1" y="11" width="88" height="26" fill="#c69a62" rx="3"/><rect x="1" y="11" width="88" height="26" fill="url(#'+key+'light)" rx="3"/><g clip-path="url(#'+key+'shape)"><rect width="90" height="48" fill="'+hex+'"/>'+silk+'<rect x="6" y="4" width="78" height="40" fill="url(#'+key+'light)"/></g></svg>';
  }
  for(let i=0;i<4;i++) {
    const wrapper=document.createElement('label');
    wrapper.className='skein';
    const art=document.createElement('div'), label=document.createElement('span'), input=document.createElement('input');
    input.type='color';input.setAttribute('aria-label','Mix colour for yarn '+(i+1));
    wrapper.append(art,label,input);
    byId('spools').append(wrapper);
    input.addEventListener('input',()=>{
      if(!editorStart)editorStart=D.clone(d);
      d.colors[i]=input.value;refresh();
    });
    input.addEventListener('change',()=>{
      const previous=editorStart||D.clone(d);
      d.colors[i]=input.value;editorStart=null;
      if(D.encode(previous)!==D.encode(d)){remember(previous);version++}
      refresh();
    });
    yarns.push({input,art,label});
  }
  function refresh(draw=true) {
    const name=D.pattern(d), dy=D.dyes.findIndex(p=>p.colors.every((h,i)=>h===d.colors[i]));
    byId('pattern').value=String(D.presets.findIndex(p=>p.name===name));
    byId('patternName').textContent=name;
    byId('colour').value=String(dy);
    byId('colourName').textContent=dy===-1?'Custom':D.dyes[dy].name;
    byId('undo').disabled=!undo.length;byId('redo').disabled=!redo.length;
    for(const list of Object.values(groups))for(const item of list)item.sync();
    for(let i=0;i<4;i++){
      const {art,label,input}=yarns[i],color=d.colors[i];
      if(label.textContent===color.toUpperCase())continue;
      label.textContent=color.toUpperCase();
      if(input.value!==color)input.value=color;
      art.innerHTML=spool(i,color);
    }
    byId('report').textContent=D.diagnose(d);
    byId('report').classList.toggle('warning',!D.inspect(d).bound);
    showTrace();if(draw)queue();
  }
  const status=byId('fileStatus');
  function save(blob,name) {
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url;a.download='selvedge-'+dname()+'-'+name;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),20000);
    status.textContent='Download prepared for '+a.download+'.';
  }
  byId('viewCloth').addEventListener('click',()=>{
    byId('worktop').scrollIntoView({block:'start'});inspect.focus({preventScroll:true});
  });
  byId('guide').addEventListener('click',()=>byId('help').showModal());
  byId('storage').addEventListener('click',()=>{
    status.textContent=D.inspect(d).bound?'':D.diagnose(d);
    byId('files').showModal();
  });
  byId('png').addEventListener('click',()=>{
    if(queued||inspect.hasAttribute('aria-busy')||!byId('first').hidden)paint();
    const filename=count+'x'+count+'.png';
    surface.toBlob(blob=>{
      if(blob)save(blob,filename);
      else status.textContent='The browser could not save this image. Try the editable draft.';
    },'image/png');
  });
  byId('svg').addEventListener('click',()=>save(new Blob([LoomSheet(d)],{type:'image/svg+xml;charset=utf-8'}),'loom.svg'));
  byId('json').addEventListener('click',()=>save(new Blob([D.encode(d)],{type:'application/json'}),'draft.json'));
  byId('load').addEventListener('click',()=>byId('local').click());
  byId('local').addEventListener('change',async e=>{
    const file=e.target.files[0];e.target.value='';
    if(!file)return;
    try{
      const previous=version;
      if(file.size>8192)throw Error('Choose a Selvedge JSON file smaller than 8 KB.');
      const next=D.decode(await file.text());
      if(previous!==version)throw Error('The draft changed. Choose the file again.');
      setCursor(null);record(next);byId('files').close();
    }catch(error){status.textContent=error.message}
  });
  refresh(false);
  // A local preview of the same cloth keeps the first frame immediate.
  // Cache the lighting only after paint, keeping controls responsive on load.
  if(!precompute()) {
    if('requestIdleCallback' in window)window.requestIdleCallback(()=>ready(),{timeout:1700});
    else setTimeout(()=>ready(),550);
  }
})();
