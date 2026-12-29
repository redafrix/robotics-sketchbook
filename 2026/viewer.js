(function(host){
  'use strict';
  const base='https://redafrix.github.io/robotics-sketchbook/2026/';
  const moments=[
    {id:'grasp',month:'March',title:'Before a grasp goes wrong',
      sentence:'At Institut Pascal, I began a research internship using demonstrations on a Franka arm to study when a robot’s motion might fail.',
      action:['Lift the block','Put it back'],icon:'M4 13V5H20V13 M7 12V17H17V12 M12 9V21 M9 18L12 21L15 18',
      alt:['An illustrated arm holds its open gripper above a coral block.','The fingers close and the arm lifts the block above the work surface.']},
    {id:'simulation',month:'April',title:'A lab in a browser',
      sentence:'I published a robotics portfolio with simulations people could try without a robot or a lab of their own.',
      action:['Run the path','Reset the path'],icon:'M5 18C3 11 4 5 9 5C14 5 10 18 15 18Q20 18 20 7M17 9L20 6L23 9',
      alt:['A retro monitor shows a tiny rover and a winding route between obstacles.','The rover followed the winding line to a target at the top right of the monitor.'],
      link:'https://redafrix.github.io/reda-portfolio/',label:'Try the portfolio'},
    {id:'degree',month:'September',title:'A master’s in robotics',
      sentence:'I earned my master’s in Automation and Robotics at Université Clermont Auvergne, completing the Artificial Perception and Robotics track with the distinction Très Bien.',
      action:['Toss the cap','Bring it back'],icon:'M2 9L12 4L22 9L12 14Z M6 12V17Q12 21 18 17V12 M22 9V16',
      alt:['A graduation cap above the ridges of the Auvergne.','The cap lifts to reveal a ribbon reading Très Bien.']},
    {id:'geometry',month:'October',title:'The unseen robot',
      sentence:'I released Frix URDF Doctor so people working with ROS 2 could inspect the shapes a planner uses to check for collisions.',
      action:['Show collision shapes','Show the shell'],icon:'M12 2L21 7V17L12 22L3 17V7Z M3 7L12 12L21 7M12 12V22M7 5L16 10',
      alt:['An articulated robot arm appears on a teal drafting grid.','Wire cylinders around the links show an illustrative set of collision shapes.'],
      link:'https://github.com/redafrix/frix-urdf-doctor',label:'See the tool'},
    {id:'sunhaul',month:'October',title:'Daybreak for two',
      sentence:'I released SUNHAUL, a cooperative browser game that lets friends play together from separate devices.',
      action:['Raise the sun','Return to dusk'],icon:'M2 18H22M6 17A6 6 0 0 1 18 17M12 2V6M3 7L6 10M21 7L18 10',
      alt:['Two roped climbers approach a flag on a mountain ridge under the stars.','The sun rises behind the two climbers and the sky turns orange.'],
      link:'https://redafrix.github.io/sunhaul-play/',label:'Play SUNHAUL'},
    {id:'signals',month:'November',title:'Seven signals',
      sentence:'I made Seven Signals, a set of countdown lock screens that turns the approach of a deadline into a row of lights.',
      action:['Light all seven','Reset the lights'],icon:'M12 2V4M5 5L7 7M19 5L17 7M4 12H2M22 12H20M8 16A6 6 0 1 1 16 16L15 19H9ZM10 22H14',
      alt:['Three of seven beacons are lit in a new illustration of the countdown idea.','All seven beacons are shining on the illustrated phone.'],
      link:'https://redafrix.github.io/seven-signals-countdown/',label:'See the originals'},
    {id:'trials',month:'December',title:'A misleading average',
      sentence:'I built Robot Run Triage to check whether a robot improved or simply faced easier tasks, as the example on the dials shows.',
      action:['Split by scene','Show totals'],icon:'M4 20V4M4 20H21M9 16V10M14 16V5M19 16V8',
      alt:['Illustrative data. Overall success rose from 21 of 40 trials to 27 of 40.','Success fell from 90 to 80 percent on easy trials and from 40 to 30 percent on hard ones. The second run had 30 easy trials, up from 10.'],
      link:'https://github.com/redafrix/robot-run-triage',label:'Explore the code'}
  ];
  const clamp=v=>Math.min(1,Math.max(0,v)),ease=t=>t*t*(3-2*t);
  function parse(hash){
    const [id,mode]=hash.replace(/^#/,'').split('/');
    const i=moments.findIndex(m=>m.id===id);
    return {i:i<0?0:i,on:i>=0&&mode==='try'};
  }
  const route=(index,active)=>'#'+moments[index].id+(active?'/try':'');
  if(typeof module==='object'){module.exports={moments,clamp,ease,parse,route};return;}
  const {frameArt,poseArm,at,n}=host.frameArt;
  const $=s=>document.querySelector(s), art=$('#art'),action=$('#lever'),strip=$('#frames'),source=$('#source');
  const media=host.matchMedia('(prefers-reduced-motion: reduce)');
  let curr=-1,active=false,timer=0,current=0,slideAnim,copyTimeout,drag;
  const geometry=()=>{
    $('#slide').style.setProperty('--image-height',$('figure').getBoundingClientRect().height+'px');
    $('#slide').style.setProperty('--half',$('.archive').getBoundingClientRect().height/2+'px');
  };
  function positionStrip(force=false){
    const selected=strip.children[curr];
    if(!selected)return;
    const dest=selected.offsetLeft+selected.offsetWidth/2-strip.clientWidth/2;
    strip.scrollTo({left:dest,behavior:force||media.matches?'instant':'smooth'});
  }
  moments.forEach((m,index)=>{
    const b=document.createElement('button');
    b.type='button';
    b.className='frame';
    b.setAttribute('aria-label',m.month+'. '+m.title);
    b.innerHTML=frameArt(index,'frame'+index,true).replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" ')+'<span>'+m.month.slice(0,3)+'</span>';
    b.addEventListener('click',()=>go(index));strip.appendChild(b);
  });
  const part=k=>art.querySelector('[data-part="'+k+'"]');
  const set=(name,attr,val)=>part(name).setAttribute(attr,String(val));
  const move=(name,val)=>set(name,'transform',val),fade=(name,a)=>set(name,'opacity',n(a));
  function paint(value){
    const t=clamp(value);current=t;
    switch(curr){
      case 0:{
        const grasp=ease(clamp(t/.37)),lift=ease(clamp((t-.37)/.63)),q=poseArm(lift);
        move('upper',at(q.sx,q.sy,q.shoulder));move('fore',at(q.ex,q.ey,q.elbow));move('elbow',at(q.ex,q.ey));
        move('wrist',at(q.wx,q.wy));move('left',at(-89+26*grasp,126));move('right',at(89-26*grasp,126));
        set('wire','d',q.cable);set('cable','d',q.cable);set('shadow','cx',q.wx);set('shadow','rx',118-50*lift);fade('shadow',1-lift*.52);break;
      }
      case 1:{
        const r=part('route'),length=r.getTotalLength(),d=length*t;
        const pos=r.getPointAtLength(d),last=r.getPointAtLength(Math.max(0,d-1)),next=r.getPointAtLength(Math.min(length,d+1));
        move('rover',at(pos.x,pos.y,90+Math.atan2(next.y-last.y,next.x-last.x)*180/Math.PI));
        set('route','stroke-dasharray',length+' '+length);set('route','stroke-dashoffset',length-d);break;
      }
      case 2:{
        const p=1-(1-t)*(1-t);
        move('cap',at(385+12*p,326-188*p-35*Math.sin(t*Math.PI),-13+19*t,.99-.28*t));
        move('ribbon',at(520,387,0,Math.max(.001,ease(clamp((t-.15)/.85))*1.12)));
        fade('ribbon',clamp(t*2));fade('celebrate',.95*Math.sin(Math.PI*t)+.18*t);move('celebrate',at(0,(t-.55)*174));break;
      }
      case 3:fade('solid',1-t*.58);fade('cages',t);break;
      case 4:move('sun',at(515,395-197*t));fade('day',t*.9);fade('stars',1-t);break;
      case 5:{
        for(let i=3;i<7;i++){const a=clamp(4*t-(i-3));fade('beacon'+i,a);fade('dot'+i,a);}
        part('count').textContent=String(3+Math.round(4*t));break;
      }
      case 6:fade('combined',clamp(1-2*t));fade('split',clamp(2*t-1));break;
    }
  }
  function actionLabels(){
    const m=moments[curr];$('#act').textContent=m.action[Number(active)];
    $('#action-icon').innerHTML='<path d="'+(active?'M4 11A8 8 0 1 1 6 18M4 4V11H11':m.icon)+'"/>';
    art.setAttribute('aria-label',m.alt[Number(active)]);
    art.title=m.action[Number(active)];
  }
  function actuate(val,animate=true){
    active=val;actionLabels();
    cancelAnimationFrame(timer);
    const start=current,finish=Number(val),origin=performance.now();
    const duration=[1370,2300,1110,530,1550,1310,390][curr]*Math.abs(finish-start);
    if(media.matches||duration===0||!animate){paint(finish);return;}
    function tick(now){
      const frac=clamp((now-origin)/duration);
      paint(start+(finish-start)*ease(frac));
      if(frac<1)timer=requestAnimationFrame(tick);
    }
    timer=requestAnimationFrame(tick);
  }
  function show(index,on=false,direction=0){
    const first=curr===-1;
    if(curr===index){actuate(on,false);return;}
    cancelAnimationFrame(timer);curr=index;
    const m=moments[curr];$('.viewer').style.setProperty('--index',curr);
    $('#month').textContent=m.month;$('#place').textContent=(curr+1)+' of '+moments.length;
    $('#moment').textContent=m.title;$('#description').textContent=m.sentence;
    source.hidden=!m.link;
    if(m.link){source.href=m.link;$('#source span').textContent=m.label;}else{source.removeAttribute('href');}
    art.innerHTML=frameArt(curr);
    if(part('route'))part('route').removeAttribute('pathLength');
    for(let i=0;i<moments.length;i++)strip.children[i].setAttribute('aria-current',String(i===curr));
    actuate(on,false);geometry();positionStrip(first);
    document.title=m.title+' · A year in motion, 2026';
    if(slideAnim)slideAnim.cancel();
    if(!media.matches&&!first&&art.animate)slideAnim=art.animate([{transform:'translateX('+(direction>=0?11:-11)+'%)',opacity:.25},{transform:'translateX(0)',opacity:1}],{duration:270,easing:'cubic-bezier(.15,.83,.25,1)'});
  }
  function setLocation(push){
    const path=route(curr,active);
    if(location.hash===path)return;
    try{if(push)history.pushState(null,'',path);else history.replaceState(null,'',path);}
    catch{location.hash=path;}
  }
  function go(index){
    const dest=((index%moments.length)+moments.length)%moments.length;
    if(dest===curr)return;
    show(dest,false,index-curr);setLocation(true);$('#share-fallback').hidden=true;
  }
  const load=()=>{const {i,on}=parse(location.hash);if(i!==curr||active!==on)show(i,on,i-curr);};
  function toggle(){
    actuate(!active);setLocation(false);
    $('#notice').textContent=moments[curr].alt[Number(active)];
  }
  action.addEventListener('click',toggle);
  $('.next').addEventListener('click',()=>go(curr+1));
  $('.previous').addEventListener('click',()=>go(curr-1));
  document.addEventListener('keydown',ev=>{
    if(ev.metaKey||ev.altKey||ev.ctrlKey||ev.shiftKey)return;
    if(ev.key==='Escape'){$('#share-fallback').hidden=true;return;}
    if(ev.target.tagName==='INPUT'||ev.target.isContentEditable)return;
    const i={ArrowLeft:curr-1,ArrowRight:curr+1,Home:0,End:moments.length-1}[ev.key];
    if(i===undefined)return;ev.preventDefault();go(i);
    if(strip.contains(ev.target))strip.children[curr].focus({preventScroll:true});
  });
  art.addEventListener('pointerdown',ev=>{
    if(!ev.isPrimary||ev.button!==0){drag=null;return;}
    drag={x:ev.clientX,y:ev.clientY,id:ev.pointerId};
    if(art.setPointerCapture)art.setPointerCapture(ev.pointerId);
  });
  art.addEventListener('pointercancel',()=>{drag=null;});
  art.addEventListener('pointerup',ev=>{
    if(!drag||ev.pointerId!==drag.id)return;
    const x=ev.clientX-drag.x,y=ev.clientY-drag.y;drag=null;
    if(Math.abs(x)>39&&Math.abs(x)>1.3*Math.abs(y)){go(curr+(x<0?1:-1));return;}
    if(Math.abs(x)<10&&Math.abs(y)<10)toggle();
  });
  $('#share').addEventListener('click',async()=>{
    const url=(location.protocol==='file:'?base:location.href.split('#')[0].split('?')[0])+route(curr,active);
    try{
      await navigator.clipboard.writeText(url);
      $('#notice').textContent='Link copied for '+moments[curr].title+'.';
      $('#share span').textContent='Copied';$('#share').classList.add('good');
      clearTimeout(copyTimeout);copyTimeout=setTimeout(()=>{$('#share span').textContent='Copy link';$('#share').classList.remove('good');},1900);
    }catch{
      $('#share-fallback').hidden=false;$('#url-text').value=url;$('#url-text').focus();$('#url-text').select();
    }
  });
  $('#dismiss').addEventListener('click',()=>{$('#share-fallback').hidden=true;$('#share').focus();});
  host.addEventListener('hashchange',load);host.addEventListener('popstate',load);
  host.addEventListener('resize',()=>{geometry();positionStrip(true);});
  if('ResizeObserver' in host){const observer=new ResizeObserver(geometry);observer.observe($('figure'));observer.observe($('.archive'));}
  if(document.fonts)document.fonts.ready.then(geometry);
  if(media.addEventListener)media.addEventListener('change',()=>actuate(active,false));
  load();
})(typeof module==='object'?module.exports:window);
