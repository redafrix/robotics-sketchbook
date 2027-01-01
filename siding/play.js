(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const Y=Yard,R=Rails;
  const canvas=$('railway'),ctx=canvas.getContext('2d');
  ctx.scale(canvas.width/R.W,canvas.height/R.H);
  const roads=[...document.querySelectorAll('.road')], signs=[...document.querySelectorAll('.sign')];
  const transfers=[...document.querySelectorAll('#transfers button')];
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let job=0, state, road, secondary, history=[], hint=null, moving=false, demo=false, token=0;
  let cue='',animationHandle=null,delayHandle=null;
  const data=()=>Y.jobs[job], finished=()=>Y.done(state,data().goal);
  const names=(codes,fallback='Empty')=>[...codes].map(k=>Y.freight[k]).join(', ')||fallback;
  function paint(frame,branch=road,other=secondary) {
    ctx.clearRect(0,0,R.W,R.H);
    Stock.draw(ctx,frame,branch,other);
  }
  function selectRoad(n){
    road=n;if(n!==0)secondary=n;
    signs.forEach((s,i)=>s.classList.toggle('on',i===road));
  }
  function switchTo(n){
    if(moving||demo||finished()||n<0||n>2)return;
    selectRoad(n);cue='';hint=null;
    refresh();
  }
  const transferFor=el=>({dir:el.dataset.dir,road,k:Number(el.dataset.k)});
  function instruction(){
    if(moving)return cue;
    if(finished())return 'All three wagons are berthed in order. The engine is clear.';
    if(hint)return Y.instruction(state,hint)+' Choose the highlighted move.';
    if(cue)return cue;
    const here=state[road+1],held=state[0];
    if(held.length===2&&here.length===3)return 'The engine and this track are full. Choose a siding with room.';
    if(held.length===2)return 'The engine holds '+names(held)+'. Push one or both onto a siding.';
    if(!here.length&&!held.length)return 'This track is empty. Choose another siding to pull a wagon.';
    if(!held.length&&state[3]===data().goal)return 'The ferry is ready.';
    if(!history.length&&road===data().road)return data().tip;
    if(held.length&&state[3]===data().goal)return 'The ferry order is right. Push the remaining load to Orchard or Mill.';
    if(held.length===1&&here.length===3)return 'The engine holds '+names(held)+'. Pull one more or switch to a track with room.';
    if(held.length)return 'The engine holds '+names(held)+'. Choose a siding and push, or collect another wagon.';
    return Y.sidings[road]+' is lined up. Pull '+Y.freight[here[0]].toLowerCase()+(here.length>1?' alone or with '+Y.freight[here[1]].toLowerCase():'')+'.';
  }
  function renderGoal(target=state,goal=data().goal){
    const ol=$('goal');ol.replaceChildren();
    [...goal].forEach((cargo,i)=>{
      const li=document.createElement('li'),im=document.createElement('img'),label=document.createElement('span');
      const matched=target[3].padStart(3,'-')[i]===cargo;
      im.src=cargo+'.png';im.alt='';im.width=54;im.height=36;
      label.textContent=Y.freight[cargo];li.append(im,label);
      li.classList.toggle('matched',matched);
      li.setAttribute('aria-label',(i+1)+'. '+Y.freight[cargo]+(matched?', in place':', waiting'));
      ol.append(li);
    });
  }
  function refresh(draw=true){
    const won=finished(),locked=moving||demo||won;
    $('job').disabled=moving||demo;
    $('job').value=String(job);
    $('jobName').textContent=(job+1)+'. '+data().name;
    $('how').disabled=moving||demo;
    $('count').textContent=history.length+(history.length===1?' move':' moves');
    $('par').textContent='Best possible '+data().par;
    $('reset').disabled=demo||moving||!history.length;
    $('undo').disabled=demo||moving||(!history.length&&!restore);
    $('undo').title=!history.length&&restore?'Undo restart':'Take back the last move (Z)';
    $('hint').disabled=locked;
    $('playHint').hidden=!hint||locked;
    $('complete').hidden=!won||demo;
    if(won){
      $('result').textContent=history.length===data().par?'A perfect run in '+history.length+' moves.':history.length+' moves. The shortest route takes '+data().par+'.';
      $('next').textContent=job===Y.jobs.length-1?'Back to the first boat':'Next delivery';
    }
    $('status').textContent=instruction();
    $('railway').setAttribute('aria-label','Engine holds '+names(state[0],'no wagons')+'. '+Y.sidings.map((s,i)=>s+' from the left, '+names(state[i+1])).join('. ')+'. Route to '+Y.sidings[road]+'.');
    for(let i=0;i<3;i++){
      const label=names(state[i+1]);
      roads[i].querySelector('small').textContent=label;
      const title=Y.sidings[i]+', '+label+'. '+state[i+1].length+' of 3 spaces occupied.';
      roads[i].title=title;signs[i].title=title;
      roads[i].setAttribute('aria-pressed',String(road===i));
      roads[i].disabled=signs[i].disabled=locked;
      signs[i].classList.toggle('on',road===i);
    }
    for(const el of transfers){
      const m=transferFor(el),legal=Y.legal(state,m);
      el.disabled=locked||!legal;
      const title=legal?Y.instruction(state,m):m.dir==='pull'?(state[0].length+m.k>2?'The engine can take only two wagons.':'There are too few wagons on this track.'):(m.k>state[0].length?'Collect wagons first.':'The track can hold only three wagons.');
      el.title=title;
      el.setAttribute('aria-label',el.textContent.trim()+'. '+title);
      el.classList.toggle('suggest',!!hint&&hint.road===road&&m.dir===hint.dir&&m.k===hint.k);
    }
    if(!demo)renderGoal();
    if(draw&&!moving&&!demo)paint(R.rest(state,road));
  }
  function load(n){
    token++;job=n;
    state=data().start.slice();secondary=1;selectRoad(data().road);
    history=[];cue='';hint=null;moving=false;demo=false;
    refresh();
  }
  function animate(start,m,onEnd,other=secondary) {
    const run=R.transfer(start,m),id=++token;
    if(motion.matches){
      paint(run.frame(run.duration),m.road,other);
      onEnd(run.next);return;
    }
    let base;
    function frame(t){
      if(id!==token)return;
      if(base===undefined)base=t;
      const elapsed=Math.min(run.duration,t-base);
      paint(run.frame(elapsed),m.road,other);
      if(elapsed<run.duration)animationHandle=requestAnimationFrame(frame);
      else{animationHandle=null;onEnd(run.next)}
    }
    animationHandle=requestAnimationFrame(frame);
  }
  function run(m){
    if(demo||moving||finished()||!Y.legal(state,m))return;
    const before={state,road:m.road,secondary};restore=null;
    selectRoad(m.road);moving=true;hint=null;cue=Y.instruction(state,m);
    refresh(false);
    animate(state,m,next=>{
      history.push(before);state=next;moving=false;cue='';
      if(job===0&&history.length===1&&state[0]==='a')cue='Now choose C, Ferry, and push the apples onto the pier.';
      refresh();
      if(finished())$('next').focus({preventScroll:true});
    });
  }
  function undo(){
    if(moving||demo||!history.length)return;
    const previous=history.pop();
    state=previous.state;secondary=previous.secondary;selectRoad(previous.road);hint=null;cue='';refresh();
  }
  function showHint(){
    if(moving||demo||finished())return;
    const solution=Y.solve(state,data().goal);
    if(!solution||!solution.length){cue='Undo the previous move to try a different route.';refresh();return}
    hint=solution[0];selectRoad(hint.road);refresh();
  }
  function nextJob(){if(finished()&&!demo&&!moving)load((job+1)%Y.jobs.length)}
  function reset(){
    if(moving||demo)return;
    if(!history.length)return;
    // One undo after a restart restores the complete previous position.
    const save={state,road,secondary,old:history.slice()};
    load(job);restore=save;
    $('undo').disabled=false;$('undo').title='Undo restart';
    $('status').textContent='Back at the start. Undo will restore your last position.';
  }
  let restore=null;
  function takeBack(){
    if(moving||demo)return;
    if(history.length){undo();return}
    if(!restore)return;
    const previous=restore;restore=null;state=previous.state;history=previous.old;
    secondary=previous.secondary;selectRoad(previous.road);hint=null;cue='';refresh();
  }
  function demoStop(){
    if(!demo)return;
    token++;cancelAnimationFrame(animationHandle);clearTimeout(delayHandle);
    animationHandle=null;delayHandle=null;
    demo=false;$('lesson').hidden=true;refresh();
    $('how').focus({preventScroll:true});
  }
  function demoStart(){
    if(moving||demo)return;
    $('guide').close();demo=true;hint=null;cue='';
    $('lesson').hidden=false;refresh(false);
    $('jobName').textContent='First delivery demo';
    $('status').textContent='Watch the switches. Your position will be restored.';
    $('par').textContent='Two moves';$('count').textContent='Demo';
    $('stop').focus({preventScroll:true});
    const j=Y.jobs[0],steps=Y.solve(j.start,j.goal);
    let s=j.start.slice(),idx=0;
    function step(){
      if(!demo)return;
      if(idx>=steps.length){
        $('narration').textContent='Apples, plums, milk. The engine is empty and the ferry can sail.';
        delayHandle=setTimeout(demoStop,2700);return;
      }
      const m=steps[idx];
      renderGoal(s,j.goal);
      signs.forEach((el,i)=>el.classList.toggle('on',i===m.road));
      roads.forEach((el,i)=>{el.setAttribute('aria-pressed',String(i===m.road));el.querySelector('small').textContent=names(s[i+1])});
      $('narration').textContent=idx===0?'Pull one from Orchard. The engine collects the first wagon.':'Choose Ferry. Push the apples in front of the plums.';
      paint(R.rest(s,m.road),m.road,m.road===2?2:1);
      delayHandle=setTimeout(()=>{
        if(!demo)return;
        animate(s,m,next=>{
          s=next;idx++;renderGoal(s,j.goal);
          roads.forEach((el,i)=>el.querySelector('small').textContent=names(s[i+1]));
          if(demo)delayHandle=setTimeout(step,motion.matches?1400:740);
        },m.road===2?2:1);
      },1400);
    }
    step();
  }
  for(const [i,j]of Y.jobs.entries()){
    const option=document.createElement('option');
    option.value=String(i);option.textContent=(i+1)+'. '+j.name+' ('+j.par+' moves)';
    $('job').append(option);
  }
  $('job').addEventListener('change',()=>{if(!moving&&!demo){restore=null;load(Number($('job').value))}});
  $('how').addEventListener('click',()=>$('guide').showModal());
  $('watch').addEventListener('click',demoStart);$('stop').addEventListener('click',demoStop);
  for(const el of [...roads,...signs])el.addEventListener('click',()=>switchTo(Number(el.dataset.road)));
  function point(e){
    const {left,top,width,height}=canvas.getBoundingClientRect();
    const x=(e.clientX-left)/width*R.W,y=(e.clientY-top)/height*R.H;
    if(Math.hypot(x-R.levers[0][0],y-R.levers[0][1])<41)return road===0?secondary:0;
    if(Math.hypot(x-R.levers[1][0],y-R.levers[1][1])<41)return secondary===1?2:1;
    return R.hit(x,y);
  }
  canvas.addEventListener('click',e=>{const target=point(e);if(target!==null)switchTo(target)});
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse')canvas.style.cursor=!moving&&!demo&&!finished()&&point(e)!==null?'pointer':'default';
  });
  for(const el of transfers)el.addEventListener('click',()=>run(transferFor(el)));
  $('undo').addEventListener('click',takeBack);$('reset').addEventListener('click',reset);
  $('hint').addEventListener('click',showHint);
  $('playHint').addEventListener('click',()=>{if(hint)run(hint)});
  $('next').addEventListener('click',()=>{restore=null;nextJob()});
  document.addEventListener('keydown',e=>{
    if(demo&&e.key==='Escape'){demoStop();return}
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||moving||demo||$('guide').open||e.target.tagName==='SELECT')return;
    const k=e.key.toLowerCase();
    if(['a','b','c'].includes(k))switchTo('abc'.indexOf(k));
    else if(['1','2','3','4'].includes(k))run(transferFor(transfers[Number(k)-1]));
    else if(k==='h')showHint();
    else if(k==='z')takeBack();
    else if(k==='r')reset();
    else return;
    e.preventDefault();
  });
  load(0);
})();
