(function(){
'use strict';
const O=window.Optics,P=window.Plate,$=id=>document.getElementById(id);
const photo=$('photo'),marks=$('markers'),wheel=$('wheel'),file=$('file');
const state={a:null,b:null,which:'a',n:17,index:8,illustration:true,samples:[]};
let raw=null,source=null,view=null,drag=null,spin=null,token=0,feedbackTimer=null,loading=false;
const photoC=photo.getContext('2d'),markC=marks.getContext('2d'),wheelC=wheel.getContext('2d');
const format=p=>'('+p.x+', '+p.y+')';
function feedback(message){
  clearTimeout(feedbackTimer);$('feedback').textContent=message;
  feedbackTimer=setTimeout(()=>{$('feedback').textContent=''},3700)
}
function measured(c){
  const r=c.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,3);
  const W=Math.max(1,Math.round(r.width*k)),H=Math.max(1,Math.round(r.height*k));
  if(c.width!==W)c.width=W;
  if(c.height!==H)c.height=H;
  return {W,H,k};
}
function drawImage(){
  if(!raw)return;
  const {W,H}=measured(photo);
  measured(marks);
  view=O.placement(raw.width,raw.height,0,0,W,H);
  photoC.clearRect(0,0,W,H);
  photoC.imageSmoothingEnabled=true;photoC.imageSmoothingQuality='high';
  photoC.drawImage(raw,view.x,view.y,view.w,view.h);
  drawMarkers()
}
function drawMarkers(){
  if(!view||!state.samples.length)return;
  const k=marks.width/Math.max(1,marks.getBoundingClientRect().width);
  markC.clearRect(0,0,marks.width,marks.height);
  P.line(markC,state.samples,view,raw.width,raw.height,state.index,k);
  if(drag!==null)loupe(k)
}
function loupe(k){
  // The lens uses the same unscaled, annotation-free source as the sampler.
  const a=state[state.which],pt=O.project(a,view,raw.width,raw.height);
  const r=Math.min(56*k,marks.width/5,marks.height/4);
  const cx=O.clamp(pt.x+(pt.x<marks.width/2?1:-1)*r*1.83,r+4,marks.width-r-4);
  const cy=O.clamp(pt.y-r*.95,r+4,marks.height-r-4);
  const unit=r*2/11;
  markC.save();
  markC.beginPath();markC.arc(cx,cy,r,0,Math.PI*2);markC.clip();
  markC.fillStyle='#332039';markC.fillRect(cx-r,cy-r,r*2,r*2);
  markC.imageSmoothingEnabled=false;
  markC.drawImage(raw,a.x-5,a.y-5,11,11,cx-r,cy-r,2*r,2*r);
  for(const [color,width] of [['#281b32',3.3],['#fffdf2',1.45]]){
    markC.strokeStyle=color;markC.lineWidth=width*k;
    markC.strokeRect(cx-unit*.5,cy-unit*.5,unit,unit);
  }
  markC.restore();
  P.circle(markC,cx,cy,r,null,'#281b32',4*k);
  P.circle(markC,cx,cy,r,null,'#fffdf2',2*k);
}
function drawWheel(){
  if(!state.samples.length)return;
  const {W,H}=measured(wheel);
  wheelC.clearRect(0,0,W,H);
  P.ring(wheelC,W/2,H/2,Math.min(W,H)*.49,state.samples,state.index,false)
}
function labels(){
  const o=state[state.which];
  for(const id of ['a','b'])$(id).setAttribute('aria-pressed',String(state.which===id));
  for(const axis of ['x','y']){
    $(axis).value=o[axis];
    $(axis).setAttribute('aria-label','Point '+state.which.toUpperCase()+' '+(axis==='x'?'horizontal':'vertical')+' pixel');
  }
  marks.setAttribute('aria-label','From A '+format(state.a)+' to B '+format(state.b)+'. Select a point below to adjust it.');
}
function select(index){
  state.index=O.clamp(index,0,state.n-1);
  const s=state.samples[state.index];
  $('pixel').textContent='Pixel '+format(s);
  $('copy').textContent='Copy '+s.hex;
  wheel.setAttribute('aria-valuemax',state.n);
  wheel.setAttribute('aria-valuenow',s.id);
  wheel.setAttribute('aria-valuetext','Sample '+s.id+' of '+state.n+', '+s.hex+', red '+s.rgb[0]+', green '+s.rgb[1]+', blue '+s.rgb[2]+', pixel '+format(s));
  $('back').disabled=state.index===0;$('next').disabled=state.index===state.n-1;
  Array.from($('strip').children).forEach((el,i)=>el.classList.toggle('chosen',i===state.index));
  drawWheel();drawMarkers();
}
function update(){
  state.samples=O.sample(state.a,state.b,state.n,(x,y)=>source.getImageData(x,y,1,1).data);
  const strip=$('strip');
  if(strip.children.length!==state.n){
    strip.replaceChildren(...state.samples.map(()=>document.createElement('span')));
  }
  state.samples.forEach((s,i)=>{
    const tile=strip.children[i];
    tile.style.backgroundColor=s.hex;
    tile.title='Sample '+s.id+' • '+s.hex+' • '+format(s);
  });
  labels();select(state.index);
}
function reset(){
  Object.assign(state,O.initial(raw.width,raw.height),{which:'a',index:8,n:17});
  $('count').value='17';
  update();
}
async function load(url,illustration=false){
  const id=++token;
  loading=true;$('notice').textContent='Reading the image…';
  try{
    const img=new Image();img.decoding='async';img.src=url;
    await img.decode();if(id!==token)return;
    const w=img.naturalWidth,h=img.naturalHeight;
    if(!O.validDimensions(w,h))throw Error('Choose an image under 32 million pixels, with each edge at most 16,384 pixels.');
    const next=document.createElement('canvas');
    next.width=w;next.height=h;
    const ctx=next.getContext('2d',{alpha:false,willReadFrequently:true,colorSpace:'srgb'});
    if(!ctx)throw Error('The image is too large for this device. Try a smaller copy.');
    ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
    ctx.getImageData(0,0,1,1);
    if(raw){raw.width=1;raw.height=1}
    raw=next;source=ctx;
    state.illustration=illustration;drag=spin=null;
    $('workspace').hidden=false;$('notice').textContent='';
    $('example').hidden=illustration;
    $('origin').textContent=(illustration?'Morning water, an original illustration':'Local image')+' · '+w+' × '+h+' px';
    $('x').max=w-1;$('y').max=h-1;
    view=null;reset();drawImage();drawWheel();
  }catch(e){
    if(id===token)$('notice').textContent=e.name==='Error'?e.message:'This image could not be decoded. Try a JPEG, PNG or WebP.';
  }finally{
    if(!illustration)URL.revokeObjectURL(url);
    if(id===token)loading=false;
  }
}
function setPoint(id){state.which=id;labels()}
function moveTo(p){
  state[state.which]=O.pixel(p,raw.width,raw.height);
  state.index=state.which==='a'?0:state.n-1;
  update();
}
function relative(e,el){
  const r=el.getBoundingClientRect();
  return {x:(e.clientX-r.left)*el.width/r.width,y:(e.clientY-r.top)*el.height/r.height}
}
function movePointer(e){
  const p=relative(e,marks);
  moveTo(O.pick(p.x+drag.dx,p.y+drag.dy,view,raw.width,raw.height));
}
marks.addEventListener('pointerdown',e=>{
  if(loading||drag!==null||!view||e.button!==0)return;
  const p=relative(e,marks),k=marks.width/marks.getBoundingClientRect().width;
  if(p.x<view.x||p.x>view.x+view.w||p.y<view.y||p.y>view.y+view.h)return;
  const d=id=>{
    const pt=O.project(state[id],view,raw.width,raw.height);
    const tx=O.clamp(pt.x+(pt.x-view.x>=36*k?-26:26)*k,view.x+10*k,view.x+view.w-10*k);
    const ty=O.clamp(pt.y,view.y+11*k,view.y+view.h-11*k);
    return Math.min(Math.hypot(p.x-pt.x,p.y-pt.y)/k,Math.hypot(p.x-tx,p.y-ty)/k+4);
  };
  const da=d('a'),db=d('b'),near=Math.min(da,db)<18;
  if(near&&Math.abs(da-db)>.4)state.which=da<db?'a':'b';
  const pivot=O.project(state[state.which],view,raw.width,raw.height);
  drag={id:e.pointerId,dx:near?pivot.x-p.x:0,dy:near?pivot.y-p.y:0};
  marks.setPointerCapture(e.pointerId);e.preventDefault();
  marks.classList.add('dragging');
  movePointer(e)
});
marks.addEventListener('pointermove',e=>{if(e.pointerId===drag?.id)movePointer(e)});
function endDrag(e){
  if(e.pointerId!==drag?.id)return;
  drag=null;marks.classList.remove('dragging');drawMarkers();
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])marks.addEventListener(type,endDrag);
for(const id of ['a','b']){
  $(id).onclick=()=>{setPoint(id);select(id==='a'?0:state.n-1)};
  $(id).onkeydown=e=>{
    const key={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
    if(!key)return;
    e.preventDefault();state.which=id;
    const o=state[id],scale=e.shiftKey?10:1;
    moveTo({x:o.x+key[0]*scale,y:o.y+key[1]*scale});
  };
}
for(const axis of ['x','y']){
  const input=$(axis);
  input.onchange=()=>{
    if(input.value===''||!Number.isFinite(input.valueAsNumber))return labels();
    moveTo({...state[state.which],[axis]:input.valueAsNumber});
  };
  input.onkeydown=e=>{
    if(e.key==='Enter'){e.preventDefault();input.blur()}
    if(e.key==='Escape'){labels();input.blur()}
  }
}
$('count').onchange=e=>{
  const n=Number(e.target.value);
  state.index=Math.round(state.index*(n-1)/(state.n-1));state.n=n;update()
};
$('swap').onclick=()=>{
  [state.a,state.b]=[state.b,state.a];state.index=state.n-1-state.index;
  state.which=state.which==='a'?'b':'a';update()
};
$('reset').onclick=reset;
$('back').onclick=()=>select(state.index-1);
$('next').onclick=()=>select(state.index+1);
$('strip').onclick=e=>{
  const r=$('strip').getBoundingClientRect();
  select(Math.floor((e.clientX-r.left)*state.n/r.width));
};
function inspect(e){
  const p=relative(e,wheel),r=Math.min(wheel.width,wheel.height)*.49;
  const key=P.hit((p.x-wheel.width*.5)/r,(p.y-wheel.height*.5)/r,state.n);
  if(key!==null&&key!==state.index)select(key);
}
wheel.onpointerdown=e=>{
  if(spin!==null||e.button!==0)return;
  spin=e.pointerId;wheel.setPointerCapture(spin);inspect(e)
};
wheel.onpointermove=e=>{if(e.pointerId===spin)inspect(e)};
for(const type of ['pointerup','pointercancel','lostpointercapture'])wheel.addEventListener(type,e=>{if(e.pointerId===spin)spin=null});
wheel.onkeydown=e=>{
  const v={ArrowRight:state.index+1,ArrowUp:state.index+1,ArrowDown:state.index-1,ArrowLeft:state.index-1,Home:0,End:state.n-1}[e.key];
  if(v===undefined)return;
  e.preventDefault();select(v)
};
$('copy').onclick=async()=>{
  const text=state.samples[state.index].hex;
  try{await navigator.clipboard.writeText(text);feedback('Copied '+text)}
  catch{window.prompt('Copy this sRGB hex value',text)}
};
$('open').onclick=()=>file.click();
file.onchange=async()=>{
  const f=file.files[0];file.value='';if(!f)return;
  try{
    const bytes=new Uint8Array(await f.slice(0,12).arrayBuffer());
    const starts=(s,offset=0)=>[...s].every((v,i)=>bytes[i+offset]===v.charCodeAt(0));
    if(!((bytes[0]===255&&bytes[1]===216&&bytes[2]===255)||
      (bytes[0]===137&&starts('PNG',1))||(starts('RIFF')&&starts('WEBP',8)))){
      $('notice').textContent='Choose a JPEG, PNG or WebP image.';return
    }
    await load(URL.createObjectURL(f));
  }catch{$('notice').textContent='This file could not be opened. Try another image.'}
};
$('example').onclick=()=>load(window.morningWater,true);
$('about').onclick=()=>$('guide').showModal();
$('close').onclick=()=>$('guide').close();
function save(blob,ext){
  if(!blob){feedback('Could not prepare this file.');return}
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);link.download='Cyanometer.'+ext;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
  feedback(ext.toUpperCase()+' prepared')
}
$('png').onclick=async()=>{
  $('png').disabled=true;
  try{
    await document.fonts.ready;
    const page=document.createElement('canvas');page.width=1800;page.height=1430;
    P.study(page.getContext('2d'),raw,state.samples,state.illustration,state.index);
    page.toBlob(blob=>save(blob,'png'),'image/png');
  }catch{feedback('Could not prepare the PNG.')}
  finally{$('png').disabled=false}
};
$('csv').onclick=()=>save(new Blob([O.csv(state.samples,raw.width,raw.height,state.illustration?'illustration':'photo')],{type:'text/csv;charset=utf-8'}),'csv');
$('css').onclick=()=>save(new Blob([O.css(state.samples,raw.width,raw.height)],{type:'text/css;charset=utf-8'}),'css');
new ResizeObserver(drawImage).observe($('frame'));
new ResizeObserver(drawWheel).observe(wheel);
document.fonts.ready.then(()=>{drawImage();drawWheel()});
load(window.morningWater,true);
})();
