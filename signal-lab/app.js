(function launchSignalLab() {
  'use strict';
  const $ = id => document.getElementById(id);
  const I = Instrument;
  const {records, sequences, byId} = I.prepare(SIGNAL_DATA);
  const cases = {peak:['LP1-68','LP1-82'],repeat:['LP2-31','LP3-31'],six:['LP5-45','LP5-46']};
  const pair = cases.peak.map(id => byId.get(id));
  const color=['#174bd3','#bd3a1d'];
  const ink='#102e39', muted='#465f6b', grid='#dce7eb';
  const fmt = n => n.toLocaleString('en-US',{minimumFractionDigits:1, maximumFractionDigits:1});
  const round = n => Math.round(n*100)/100;
  const description = row => `LP${row.file} / ${row.num} · ${row.title}`;
  const pickText = row => `LP${row.file} / ${row.num} · ${row.title}`;
  const fileLabel = i => `LP${i}  ${I.tasks[i-1]}`;
  const ref = row => `LP${row.file} / ${row.num}`;
  const ns = 'http://www.w3.org/2000/svg';
  function svgNode(el,tag,attrs={},text=null) {
    const node=document.createElementNS(ns,tag);
    Object.entries(attrs).forEach(([name,value])=>node.setAttribute(name,String(value)));
    if (text!==null) node.textContent=text;
    el.appendChild(node);
    return node;
  }
  function svgRoot(box,label) {
    const w=box.clientWidth, h=box.clientHeight;
    box.replaceChildren();
    const plot=svgNode(box,'svg',{viewBox:`0 0 ${w} ${h}`,role:'img','aria-label':label,preserveAspectRatio:'none'});
    return {plot,w,h};
  }
  function line(parent,x1,y1,x2,y2,stroke,width=1,extra={}) {
    return svgNode(parent,'line',{x1,y1,x2,y2,stroke,'stroke-width':width,...extra});
  }
  function text(parent,x,y,value,anchor='start',size=13,fill=muted,extra={}) {
    return svgNode(parent,'text',{x,y,fill,'font-size':size,'font-weight':510,'text-anchor':anchor,...extra},value);
  }
  function dot(parent,idx,x,y,r,fill,stroke,width) {
    const attrs={fill,stroke,'stroke-width':width};
    if (!idx) return svgNode(parent,'circle',{cx:x,cy:y,r,...attrs});
    const side=r*1.72;
    return svgNode(parent,'rect',{x:x-side/2,y:y-side/2,width:side,height:side,transform:`rotate(45 ${x} ${y})`,...attrs});
  }
  function addOption(el,value,label) {
    el.add(new Option(label,value));
  }
  function setOptions(select,rows,grouped=false) {
    select.replaceChildren();
    let file=0, target=select;
    for(const row of rows) {
      if(grouped && file!==row.file) {
        file=row.file;
        target=document.createElement('optgroup');
        target.label=fileLabel(file);
        select.appendChild(target);
      }
      target.appendChild(new Option(pickText(row),row.id));
    }
  }
  let sample=14, axis=0, copies=0, file=0, show=byId.get(cases.peak[1]);
  let candidates=records, distinct=I.unique(records), cloudMarks=[];
  let charts=[], blobUrl=null;
  const casesButtons=[...document.querySelectorAll('.preset')];
  const selectedCase = () => Object.keys(cases).find(c=>cases[c].every((id,i)=>pair[i].id===id));
  for (const id of ['recordA','recordB']) setOptions($(id),records,true);
  for (let i=2;i<I.names.length;i++) addOption($('measure'),i,I.names[i]);
  addOption($('task'),0,'All five tasks');
  I.tasks.forEach((name,i)=>addOption($('task'),i+1,fileLabel(i+1)));
  function legendAndStory() {
    const which=selectedCase();
    casesButtons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.case===which)));
    const same=pair[0].seq===pair[1].seq;
    let lead;
    if(which==='peak') {
      lead='Two robot records reach the same force peak. At the final sample, the normal trace retains <b class="blue">86%</b> of that peak. The front collision retains <b class="red">22%</b>.';
    } else if(which==='repeat') {
      lead='One signal, two questions. The first file calls this a <b class="blue">left collision</b>. The second says the part <b class="red">moved slightly</b>. All 90 readings also match LP5 / 31.';
    } else if(which==='six') {
      lead='All 90 readings match, yet one label places the collision in the <b class="blue">tool</b> and the other in the <b class="red">part</b>. This signal appears in six records across three files.';
    } else if(pair[0]===pair[1]) {
      lead='Both selectors point to the same record. Choose a different record for A or B to see how its signal compares.';
    } else if(same) {
      lead=`These records match across all six channels and 15 samples. This exact signal appears in ${pair[0].seq.refs.length} labeled records.`;
    } else {
      const [a,b]=pair.map(r=>r.seq);
      lead=`The force peaks are <b class="blue">${fmt(a.peak)}</b> for A and <b class="red">${fmt(b.peak)}</b> for B. At sample 15, they retain <b class="blue">${Math.round(a.last/a.peak*100)}%</b> and <b class="red">${Math.round(b.last/b.peak*100)}%</b> of their own peaks.`;
    }
    $('lead').innerHTML=lead;
    ['A','B'].forEach((letter,i)=>{
      const r=pair[i], sig=r.seq.axes[axis];
      $('record'+letter).value=r.id;
      const peak=Math.max(...sig), last=sig[14];
      const format=axis<2 ? fmt : n=>String(n);
      const note=axis<2 ? `Peak ${format(peak)} at sample ${sig.indexOf(peak)+1} · Last ${format(last)}` : `Range ${Math.min(...sig)} to ${Math.max(...sig)} · Last ${format(last)}`;
      $('note'+letter).textContent=note;
    });
    $('hint').textContent=same ? 'The traces overlap. Drag the slider to read both at the same sample.' : 'Drag the slider or choose a point on the plot. Values use the source scale.';
  }
  function drawTrace(box,channel,small=false) {
    if(!box.clientWidth || !box.clientHeight) return;
    const series=pair.map(r=>r.seq.axes[channel]);
    const maxes=series.map(v=>Math.max(...v));
    const {lo,hi,ticks}=I.axisBounds(series.flat());
    const {plot,w,h}=svgRoot(box,`${I.names[channel]} across 15 samples. ${series.map((v,i)=>`${i?'B':'A'} ${description(pair[i])} ranges from ${fmt(Math.min(...v))} to ${fmt(maxes[i])} and ends at ${fmt(v[14])}`).join('. ')}. The table in Inspect all six channels contains all observations.`);
    const narrow=w<460;
    const fs=small?11:narrow?11.8:13.6;
    const left=12+Math.max(2,...ticks.map(v=>String(v).length))*fs*.61;
    const right=w-(small?10:narrow?16:26);
    const top=small?13:narrow?23:31, bottom=h-(small?24:narrow?29:37);
    const x=i=>round(left+(right-left)*i/14);
    const y=v=>round(bottom-(v-lo)/(hi-lo)*(bottom-top));
    const labelIndex=small || narrow ? [0,3,7,11,14] : [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14];
    for(let i=0;i<15;i++) {
      if(!small || labelIndex.includes(i)) line(plot,x(i),top,x(i),bottom,grid,.85,{'stroke-dasharray':'2 4'});
      if(labelIndex.includes(i)) text(plot,x(i),bottom+(small?16:narrow?20:24),i+1,'middle',fs);
    }
    ticks.forEach((t,i)=>{
      line(plot,left,y(t),right,y(t),t===0?'#99afb9':grid,t===0?1.3:1);
      if(!small || i===0 || i===ticks.length-1 || t===0) text(plot,left-7,y(t)+fs*.34,t,'end',fs);
    });
    // Exact x/y positions. Straight segments connect sampled values only.
    const paths=series.map(values=>values.map((v,i)=>`${x(i)},${y(v)}`).join(' '));
    const same=paths[0]===paths[1];
    if(!small && !same) {
      svgNode(plot,'polygon',{points:paths[0]+' '+paths[1].split(' ').reverse().join(' '),fill:'#d9e8ef','fill-rule':'evenodd',opacity:.68});
    }
    if(!small && axis===0 && selectedCase()==='peak') {
      const peakY=y(maxes[0]);
      const fontSize=narrow?11.4:13;
      line(plot,x(1),peakY,x(14),peakY,ink,1.15,{'stroke-dasharray':'4 4',opacity:.68});
      const tx=right, ty=peakY-8;
      const str='Same peak   58.03';
      svgNode(plot,'rect',{x:tx-(narrow?110:132),y:ty-fontSize,width:(narrow?114:136),height:fontSize+3,fill:'white',opacity:.95});
      text(plot,tx,ty,str,'end',fontSize,ink,{'font-weight':700});
    }
    for(let idx=0;idx<2;idx++) {
      const sw=small?1.85:narrow?2.45:3.3;
      svgNode(plot,'polyline',{points:paths[idx],fill:'none',stroke:color[idx],'stroke-width':same && idx===0?sw+1.3:sw,'stroke-linecap':'round','stroke-linejoin':'round',...(same && idx===1?{'stroke-dasharray':'8 10'}:{})});
      if(!small) series[idx].forEach((v,i)=>{
        const peak=channel<2 && v===maxes[idx];
        if(same && idx===1 && i%2===0) return;
        if(same && idx===0 && i%2!==0) return;
        const radius=peak?(narrow?4.7:6.5):(narrow?2.6:3.75);
        dot(plot,idx,x(i),y(v),radius,peak?'#fff':color[idx],peak?color[idx]:'#fff',peak?2.8:1);
      });
    }
    const cursor=svgNode(plot,'g',{'pointer-events':'none'});
    const move=index=>{
      const sx=x(index);
      cursor.replaceChildren();
      line(cursor,sx,top,sx,bottom,ink,small?1:1.55,{'stroke-dasharray':'3 3',opacity:.75});
      const near=Math.abs(y(series[0][index])-y(series[1][index]))<(small?9:15);
      series.forEach((v,i)=>{
        const r=(small?3.9:narrow?5.4:7.25)+(near && !i ? 2 : 0)-(near && i ? 1.6 : 0);
        dot(cursor,i,sx,y(v[index]),r,color[i],'#fff',small?1.1:1.8);
      });
      if(small) {
        $('miniA'+channel).textContent='A '+series[0][index];
        $('miniB'+channel).textContent='B '+series[1][index];
      }
    };
    charts.push({box,move,x0:left,x1:right});
  }
  function updateSample(value) {
    sample=Math.max(0,Math.min(14,Math.round(value)));
    $('sample').value=String(sample+1);
    $('current').textContent=sample+1;
    const labels=pair.map(row=>axis<2?fmt(row.seq.axes[axis][sample]):String(row.seq.axes[axis][sample]));
    $('valueA').textContent=labels[0];
    $('valueB').textContent=labels[1];
    $('sample').setAttribute('aria-valuetext',`Sample ${sample+1} of 15, ${I.names[axis]}, A ${labels[0]}, B ${labels[1]}`);
    charts.forEach(c=>c.move(sample));
    $('tables').querySelectorAll('[data-sample]').forEach(row=>row.classList.toggle('picked',Number(row.dataset.sample)===sample));
  }
  function renderChart() {
    charts=[];
    drawTrace($('trace'),axis);
    if($('channels').open) for(let c=2;c<8;c++) drawTrace($('mini'+c),c,true);
    updateSample(sample);
  }
  function handlePoint(event) {
    const chart=charts.find(c=>c.box===event.currentTarget);
    if(!chart) return;
    const offset=event.clientX - chart.box.getBoundingClientRect().left;
    updateSample(14*(offset-chart.x0)/(chart.x1-chart.x0));
  }
  function wirePlot(el) {
    el.addEventListener('pointerdown',ev=>{ if(ev.button===0) handlePoint(ev); });
    el.addEventListener('pointermove',ev=>{ if(ev.buttons===1) handlePoint(ev); });
  }
  wirePlot($('trace'));
  for(let c=2;c<8;c++) {
    const f=document.createElement('figure');
    f.className='mini';
    f.innerHTML=`<figcaption>${I.names[c]}<span class="blue" id="miniA${c}"></span><span class="red" id="miniB${c}"></span></figcaption><div class="chart" id="mini${c}"></div>`;
    $('channelPlot').appendChild(f);
    wirePlot($('mini'+c));
  }
  function renderTables() {
    $('tables').replaceChildren();
    pair.forEach((row,idx)=>{
      const el=document.createElement('div');
      el.className='tableWrap';
      el.tabIndex=0;
      const headers=['No.','Fx','Fy','Fz','Tx','Ty','Tz','|F|','|T|'];
      const cells=Array.from({length:15},(_,i)=>{
        const values=[...row.seq.axes.slice(2).map(ch=>ch[i]),...row.seq.axes.slice(0,2).map(ch=>fmt(ch[i]))];
        return `<tr data-sample="${i}"><th scope="row">${i+1}</th>${values.map(v=>`<td>${v}</td>`).join('')}</tr>`;
      }).join('');
      el.innerHTML=`<table><caption>${idx?'B':'A'} · ${description(row)}</caption><thead><tr>${headers.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${cells}</tbody></table>`;
      $('tables').appendChild(el);
    });
  }
  function renderPair() {
    legendAndStory();
    renderTables();
    renderChart();
    if(blobUrl) URL.revokeObjectURL(blobUrl);
    blobUrl=URL.createObjectURL(new Blob([I.csv(pair)],{type:'text/csv;charset=utf-8'}));
    $('download').href=blobUrl;
    $('download').download=`signal-lab-${pair[0].id}-${pair[1].id}.csv`;
  }
  function seePair() {
    $('compare').scrollIntoView({block:'start'});
    $('measure').focus({preventScroll:true});
  }
  function loadCase(c) {
    [pair[0],pair[1]]=cases[c].map(id=>byId.get(id));
    sample=14;
    axis=0;
    $('measure').value=0;
    renderPair();
  }
  casesButtons.forEach(b=>b.addEventListener('click',()=>loadCase(b.dataset.case)));
  ['A','B'].forEach((letter,i)=>{
    $('record'+letter).addEventListener('change',ev=>{
      pair[i]=byId.get(ev.target.value);
      renderPair();
    });
    $('as'+letter).addEventListener('click',()=>{
      if(!show) return;
      pair[i]=show;
      axis=0;
      sample=14;
      $('measure').value=0;
      renderPair();
      seePair();
    });
  });
  $('measure').addEventListener('change',ev=>{axis=Number(ev.target.value); legendAndStory(); renderChart();});
  $('sample').addEventListener('input',ev=>updateSample(Number(ev.target.value)-1));
  $('reset').addEventListener('click',()=>loadCase('peak'));
  $('channels').addEventListener('toggle',renderChart);
  $('showSix').addEventListener('click',()=>{loadCase('six'); seePair();});
  // Distribution, point cloud and record chooser use the same source records.
  const groups=new Map();
  for(const s of sequences) groups.set(s.refs.length,(groups.get(s.refs.length)||0)+1);
  const maxBar=Math.max(...groups.values());
  for(const [count,n] of [...groups.entries()].sort((a,b)=>a[0]-b[0])) {
    const btn=document.createElement('button');
    btn.type='button';
    btn.dataset.count=count;
    btn.className='bar';
    btn.setAttribute('aria-label',`${n} distinct ${n===1?'signal':'signals'} with ${count} ${count===1?'record':'records'} each`);
    btn.innerHTML=`<span class="barLabel">${count} ${count===1?'record':'records'}</span><span class="track"><span class="fill" style="width:${n/maxBar*100}%"></span></span><span class="barNumber">${n}</span>`;
    btn.addEventListener('click',()=>{
      copies=copies===count?0:count;
      if(!I.subset(records,file,copies).length) { file=0; $('task').value=0; }
      filterRecords();
    });
    $('bars').appendChild(btn);
  }
  $('clearBar').addEventListener('click',()=>{copies=0; file=0; $('task').value=0; filterRecords();});
  $('task').addEventListener('change',ev=>{
    file=Number(ev.target.value);
    if(!I.subset(records,file,copies).length) copies=0;
    filterRecords();
  });
  function cloud() {
    const box=$('cloud');
    if(!box.clientWidth) return;
    const {plot,w,h}=svgRoot(box,`Final versus peak force magnitude for ${distinct.length} distinct signals. Both axes use a logarithmic scale. Inspect individual values using the record selector below.`);
    const narrow=w<390;
    const x0=42,x1=w-14,y0=27,y1=h-43;
    const scale=v=>Math.log(v)/Math.log(5000);
    const xp=v=>round(x0+(x1-x0)*scale(v));
    const yp=v=>round(y1-(y1-y0)*scale(v));
    const ticks=narrow?[1,10,100,1000]:[1,10,100,1000,5000];
    const fs=narrow?11.6:12.5;
    for(const v of ticks) {
      line(plot,xp(v),y0,xp(v),y1,grid,1);
      line(plot,x0,yp(v),x1,yp(v),grid,1);
      text(plot,xp(v),y1+16,v,v===5000?'end':'middle',fs);
      text(plot,x0-7,yp(v)+4,v,'end',fs);
    }
    line(plot,x0,y1,x1,y0,'#658595',1.45,{'stroke-dasharray':'4 4'});
    text(plot,x0,14,'Last reading','start',fs,ink,{'font-weight':670});
    text(plot,x1,h-3,'Peak force','end',fs,ink,{'font-weight':670});
    cloudMarks=distinct.map(row=>({row,x:xp(row.seq.peak),y:yp(row.seq.last)}));
    for(const mark of cloudMarks) {
      svgNode(plot,'circle',{cx:mark.x,cy:mark.y,r:narrow?3.15:3.85,fill:'#147465','fill-opacity':.62,stroke:'#fff','stroke-width':.55});
    }
    if(show) {
      const x=xp(show.seq.peak),y=yp(show.seq.last);
      svgNode(plot,'circle',{cx:x,cy:y,r:8,fill:'white',stroke:ink,'stroke-width':2.2});
      svgNode(plot,'circle',{cx:x,cy:y,r:4.2,fill:ink});
      const label=ref(show);
      const dx=x+94>x1?-11:11;
      const dy=y<y0+27?22:-10;
      const loc=x+dx;
      svgNode(plot,'rect',{x:dx<0?loc-75:loc-3,y:y+dy-14,width:78,height:18,rx:3,fill:'white',opacity:.94});
      text(plot,loc,y+dy,label,dx<0?'end':'start',fs,ink,{'font-weight':730});
    }
  }
  function setInspection() {
    if(!show) return;
    $('inspect').value=show.id;
    const s=show.seq;
    const same=s.refs.filter(r=>r!==show);
    const detail=same.length?`Also matches ${same.map(ref).join(', ')}.`:'No other record matches all 90 values.';
    $('inspectText').textContent=`${I.tasks[show.file-1]}. Peak ${fmt(s.peak)}, last ${fmt(s.last)}. ${detail}`;
    cloud();
  }
  $('inspect').addEventListener('change',ev=>{show=byId.get(ev.target.value);setInspection();});
  $('cloud').addEventListener('click',ev=>{
    const rect=$('cloud').getBoundingClientRect();
    const x=ev.clientX-rect.left,y=ev.clientY-rect.top;
    let best=Infinity, row=null;
    for(const m of cloudMarks) {
      const distance=(x-m.x)**2+(y-m.y)**2;
      if(distance<best) {row=m.row;best=distance;}
    }
    if(row) {show=row;setInspection();}
  });
  function filterRecords() {
    candidates=I.subset(records,file,copies);
    distinct=I.unique(candidates);
    if(!candidates.includes(show)) show=candidates[0];
    $('bars').classList.toggle('active',!!copies);
    $('bars').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.count)===copies)));
    const n=candidates.length, m=distinct.length;
    $('scatterCount').textContent=`${n} labeled ${n===1?'record':'records'} · ${m} distinct ${m===1?'signal':'signals'}${copies?` · ${copies} ${copies===1?'appearance':'appearances'} globally`:''}`;
    setOptions($('inspect'),candidates,!file);
    setInspection();
  }
  renderPair();
  filterRecords();
  let tick=0;
  function fit() {
    cancelAnimationFrame(tick);
    tick=requestAnimationFrame(()=>{renderChart();cloud();});
  }
  if('ResizeObserver' in window) {
    const observer=new ResizeObserver(fit);
    observer.observe($('trace'));
    observer.observe($('cloud'));
  }
  window.addEventListener('resize',fit);
  if(document.fonts) document.fonts.ready.then(fit);
  window.addEventListener('beforeprint',()=>{renderChart();cloud();});
})();
