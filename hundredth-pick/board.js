"use strict";
const $=id=>document.getElementById(id);
const wishes=[
 {object:"Train",tag:"The first day",x:14,y:58,bg:"0% 71%",title:"A ticket to day one",caption:"Join a robotics team",story:"I picture a train ride with a notebook on my lap. It’s my first morning on a robotics team. I’ve written down just one question for the person who runs the test bench. Which failure keeps coming back?",step:"Choose a team and make a short demo that speaks to a problem they work on."},
 {object:"Sketchbook",tag:"Open notebook",x:35,y:84,bg:"0% 100%",title:"A failure worth sharing",caption:"Publish a failed attempt",story:"One page for the frame before the gripper slips. One page for the change that helped. I want another engineer to open my notes, reproduce a mistake without guessing, and send back a better fix.",step:"Pick one public example and record the setup, expected motion and first sign of trouble."},
 {object:"Mountain",tag:"A day outside",x:40.4,y:43,bg:"34% 50%",title:"An afternoon above it all",caption:"Walk up the Puy de Dôme",story:"From the top of the Puy de Dôme I want to find the shape of Clermont-Ferrand in the distance. For once, the only thing I want to bring back from a day out is a pencil sketch of the skyline.",step:"Put one screen-free afternoon on the calendar and invite a friend."},
 {object:"Orange",tag:"The 100th pick",x:69.5,y:59,bg:"68% 53%",title:"The hundredth gentle pick",caption:"Lift an orange 100 times",story:"It’s late and the stripe of sunlight has moved right across the table. The crate is in a new place. The gripper hesitates, adjusts and lifts the last orange. The peel is still smooth. I want to know what made that possible on try one hundred.",step:"Define a repeatable, gentle pick in simulation and decide what to log before the first run."}
];
const key="pick.wishes.v1";
let done=[false,false,false,false], current=0, portrait=false, custom=null, url;
try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved)&&saved.length===4)done=saved.map(v=>v===true)}catch{}
const labels=[],pins=[],fields=[];
const nextIcon='<svg aria-hidden="true"><use href="#next"/></svg>';
function refresh(){
 wishes.forEach((w,i)=>{
 for(const b of [labels[i],pins[i]]){
 b.classList.toggle("done",done[i]);
 b.firstElementChild.textContent=done[i]?"✓":i+1;
 b.setAttribute("aria-label",w.object+" — "+w.tag+(done[i]?", first step done":""));
 }
 });
}
function openWish(i){
 const w=wishes[current=i],dialog=$("story");
 dialog.querySelector(".crop").style.backgroundPosition=w.bg;
 $("where").textContent=w.object+" · 2027";
 $("wishTitle").textContent=w.title;
 $("narrative").textContent=w.story;
 $("action").textContent=w.step;
 $("tick").checked=done[i];
 $("position").textContent="Wish "+(i+1)+" of 4";
 $("advance").innerHTML=(i===3?"Back to board":"Next wish")+nextIcon;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
wishes.forEach((w,i)=>{
 const b=document.createElement("button");b.className="pin";b.style.left=w.x+"%";b.style.top=w.y+"%";
 b.innerHTML="<b></b><span>"+w.tag+"</span>";
 const l=b.cloneNode(true);l.className="";l.style="";
 b.onclick=l.onclick=()=>openWish(i);$("pins").append(b);$("trail").append(l);
 pins.push(b);labels.push(l);
 const field=document.createElement("label"),input=document.createElement("input");
 field.textContent=w.object;input.type="text";input.maxLength=32;input.placeholder=w.caption;input.value=w.caption;input.autocomplete="off";field.append(input);fields.push(input);$("lines").append(field);
});
refresh();
$("advance").onclick=()=>current===3?$("story").close():openWish(current+1);
$("tick").onchange=()=>{
 done[current]=$("tick").checked;
 try{localStorage.setItem(key,JSON.stringify(done))}catch{$("position").textContent="This visit only"}
 refresh();
};
$("explore").onclick=()=>openWish(0);
$("remix").onclick=()=>$("editor").showModal();
$("about").onclick=()=>$("notes").showModal();
$("return").onclick=()=>$("notes").close();
$("clear").onclick=()=>{fields.forEach(x=>x.value="");fields[0].focus()};
$("adjust").onclick=()=>{$("export").close();$("editor").showModal()};
$("download").onclick=()=>{custom=null;preview(false)};
$("write").onsubmit=e=>{e.preventDefault();custom=fields.map((x,i)=>x.value.trim()||wishes[i].caption);$("editor").close();preview(false)};
$("portrait").onclick=()=>preview(true);
$("landscape").onclick=()=>preview(false);
for(const d of document.querySelectorAll("dialog"))d.addEventListener("click",e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
let renderId=0;
async function preview(phone){
 portrait=phone;
 const id=++renderId;
 const canvas=document.querySelector("canvas"),ctx=canvas.getContext("2d"),im=$("scene"),save=$("save");
 const captions=custom||wishes.map(w=>w.caption);
 save.removeAttribute("href");save.textContent="Preparing…";
 $("portrait").setAttribute("aria-pressed",String(phone));$("landscape").setAttribute("aria-pressed",String(!phone));
 if(!$("export").open)$("export").showModal();
 try{
 await Promise.all([im.decode(),document.fonts.load('800 160px Bricolage'),document.fonts.load('700 36px DM')]);
 if(id!==renderId)return;
 canvas.width=phone?1080:1536;canvas.height=phone?2160:1024;
 const ink="#082d54",paper="#fff7d8";
 function type(str,x,y,size,weight,family,col,max,align="left",spacing=0){
  ctx.fillStyle=col;ctx.textAlign=align;ctx.letterSpacing=spacing+"px";
  do{ctx.font=weight+" "+size+"px "+family+", sans-serif";size--}while(ctx.measureText(str).width>max&&size>16);
  ctx.fillText(str,x,y,max);ctx.letterSpacing="0px";
 }
 function dot(x,y,r,num){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=paper;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.stroke();
  type(String(num),x,y+r*.38,r*1.17,800,"Bricolage",ink,r*1.8,"center");
 }
 if(!phone){
  ctx.drawImage(im,0,0,1536,1024);
  type(custom?"My 2027 vision board":"Reda’s 2027 vision board",76,105,34,720,"DM",ink,715);
  type("The 100th",64,265,165,800,"Bricolage",ink,715,"left",-2);
  type("Pick",65,403,175,800,"Bricolage",ink,700,"left",-2);
  wishes.forEach((w,i)=>{
   const x=[192,330,620,1130][i],y=[578,942,425,665][i],label=captions[i];
   ctx.font="750 27px DM";const width=Math.min(i===2?371:452,Math.ceil(ctx.measureText(label).width+86));
   const left=Math.max(20,Math.min(x-width*.5,1516-width));
   ctx.fillStyle=ink;ctx.beginPath();ctx.roundRect(left,y-32,width,64,32);ctx.fill();dot(left+32,y,23,i+1);
   type(label,left+68,y+9,27,750,"DM",paper,width-86);
  });
 }else{
  ctx.fillStyle=ink;ctx.fillRect(0,0,1080,2160);
  ctx.drawImage(im,448,0,1088,1024,0,428,1080,1016);
  type(custom?"My 2027 vision board":"The 100th Pick",52,1574,112,800,"Bricolage",paper,980,"left",-2);
  captions.forEach((s,i)=>{const y=1662+86*i;dot(92,y,30,i+1);type(s,150,y+15,46,690,"DM",paper,875)});
  type("2027",1014,2072,46,800,"Bricolage","#ffac55",300,"right");
 }
 canvas.toBlob(b=>{
  if(id!==renderId||!b)return;
  if(url)URL.revokeObjectURL(url);
  url=URL.createObjectURL(b);save.href=url;save.download=(custom?"my-2027-wishes":"the-100th-pick")+(phone?"-phone":"")+".jpg";save.innerHTML='<svg><use href="#dl"/></svg>Download JPG';
 },"image/jpeg",.96)
 }catch{save.textContent="Image unavailable";$("status").textContent="The poster could not load. Check the connection and reload."}
}
