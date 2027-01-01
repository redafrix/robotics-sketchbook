(function(host,make){
  if(typeof module!=='undefined')module.exports=make(require('./optics.js'));
  else host.Plate=make(host.Optics);
})(typeof window==='undefined'?null:window,function(O){
'use strict';
const tau=Math.PI*2;
const colour={paper:'#faf4df',dark:'#291d34',gold:'#ae9469',edge:'#5a4739'};
const sans='Cabin, Arial, sans-serif',serif='"GFS Didot", Georgia, serif';
function arc(c,r1,r2,a,b){
  c.beginPath();c.arc(0,0,r2,a,b);c.arc(0,0,r1,b,a,true);c.closePath();
}
function circle(c,x,y,r,fill,line,width=1){
  c.beginPath();c.arc(x,y,r,0,tau);
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}
function text(c,s,x,y,color,size,family=sans,style='',align='center'){
  c.font=(style?style+' ':'')+size+'px '+family;
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
}
function hit(x,y,n){
  const u=Math.hypot(x,y);
  if(u<.5||u>1.035)return null;
  const a=((Math.atan2(y,x)-Math.PI/2)%tau+tau)%tau;
  return Math.min(n-1,Math.floor(a*n/tau));
}
function ring(c,x,y,r,samples,active=null,open=true){
  c.save();
  c.translate(x,y);c.scale(r/300,r/300);
  const N=samples.length,step=tau/N;
  const dark=colour.dark,paper=colour.paper,edge=colour.edge;
  c.save();
  c.shadowBlur=r*.045;c.shadowOffsetX=r*.012;c.shadowOffsetY=r*.023;c.shadowColor='rgba(28,16,19,.4)';
  arc(c,147,299,0,tau);c.fillStyle='#594430';c.fill();c.restore();
  arc(c,148,298,0,tau);c.fillStyle=paper;c.fill();
  circle(c,0,0,297,null,'#fffbea',2);
  circle(c,0,0,293,null,colour.gold,1);
  circle(c,0,0,288,null,edge,1);
  circle(c,0,0,152,null,edge,1.1);
  for(let i=0;i<N;i++){
    const a=tau*.25+i*step,b=a+step,mid=(a+b)/2;
    const S=samples[i],focused=i===active;
    arc(c,163,253,a+.004,b-.004);c.fillStyle=S.hex;c.fill();
    if(focused){
      c.strokeStyle=dark;c.lineWidth=2.5;c.stroke();
      arc(c,166,250,a+.018,b-.018);c.strokeStyle=O.ink(S.rgb);c.lineWidth=2.25;c.stroke();
    }
    const tx=271*Math.cos(mid),ty=271*Math.sin(mid);
    if(focused)circle(c,tx,ty,14,dark);
    text(c,String(i+1),tx,ty+.45,focused?paper:dark,20,sans,'600');
    c.save();c.rotate(a);
    c.beginPath();c.moveTo(259,0);c.lineTo(287,0);c.lineWidth=.9;c.strokeStyle=colour.gold;c.stroke();
    c.restore();
  }
  circle(c,0,0,257,null,edge,1.04);
  circle(c,0,0,159,null,edge,1.04);
  const count=N*5;
  for(let i=0;i<count;i++){
    const a=tau*.25+tau*i/count;
    c.beginPath();c.moveTo(285*Math.cos(a),285*Math.sin(a));const to=i%5?282:279;
    c.lineTo(to*Math.cos(a),to*Math.sin(a));c.strokeStyle=colour.gold;c.lineWidth=.9;c.stroke();
  }
  // The cut-out remains transparent. In the interactive viewer, keep the current
  // colour on the same display surface as the neighbouring samples.
  if(!open&&active!==null){
    const s=samples[active],tone=O.ink(s.rgb);
    circle(c,0,0,134,s.hex);
    text(c,'Sample '+s.id,0,-46,tone,23,sans);
    text(c,s.hex,0,1.5,tone,42,sans,'600');
    text(c,s.rgb.join('   '),0,49,tone,22,sans);
  }
  c.restore();
}
function line(c,samples,rect,w,h,active=null,stroke=1){
  const pts=samples.map(p=>O.project(p,rect,w,h));
  const A=pts[0],B=pts.at(-1),angle=Math.atan2(B.y-A.y,B.x-A.x);
  c.save();c.lineCap='round';
  c.beginPath();c.moveTo(A.x,A.y);c.lineTo(B.x,B.y);
  c.strokeStyle='rgba(12,9,23,.55)';c.lineWidth=3.1*stroke;c.stroke();
  c.strokeStyle='#fffae9';c.lineWidth=1.35*stroke;c.stroke();
  for(let i=0;i<pts.length;i++){
    const p=pts[i],sel=i===active;
    const end=i===0||i===pts.length-1;
    const radius=(end?9:sel?7:3.1)*stroke;
    circle(c,p.x,p.y,radius,samples[i].hex,'#2c1e39',2.9*stroke);
    circle(c,p.x,p.y,radius,samples[i].hex,'#fffbee',1.45*stroke);
    if(sel)circle(c,p.x,p.y,radius+4.4*stroke,null,'#fffbee',1.6*stroke);
    if(end){
      const offset=26*stroke;
      const sign=p.x-rect.x>=offset+10*stroke?-1:1;
      const y=O.clamp(p.y,rect.y+11*stroke,rect.y+rect.h-11*stroke);
      const tx=O.clamp(p.x+sign*offset,rect.x+10*stroke,rect.x+rect.w-10*stroke);
      circle(c,tx,y,10.5*stroke,'#2c1e39','#fffbee',stroke);
      text(c,i?'B':'A',tx,y+.44*stroke,colour.paper,13.2*stroke,sans,'600');
    }
  }
  c.restore();
}
// A reversible choice for the study print. Overlay the colour fan only when
// the complete line and both labels clear it. A tall image or a crossing
// line gets a separate instrument on the right so every sample stays visible.
function arrangement(w,h,samples){
  const area=O.placement(w,h,0,0,1800,1200);
  const pts=samples.map(p=>O.project(p,area,w,h));
  const A=pts[0],B=pts.at(-1),dx=B.x-A.x,dy=B.y-A.y;
  if(Math.abs(w/h-1.5)<.065&&[A,B].every(t=>t.x>19&&t.y>19&&t.x<1781&&t.y<1181)){
    for(const x of [1257,543]){
      const t=O.clamp(((x-A.x)*dx+(487-A.y)*dy)/(dx*dx+dy*dy||1),0,1);
      const distance=Math.hypot(x-A.x-t*dx,487-A.y-t*dy);
      if(distance>443)return {area,x,y:487,r:378,overlay:true};
    }
  }
  return {area:O.placement(w,h,52,48,1036,1104),x:1443,y:596,r:304,overlay:false};
}
function study(c,image,samples,illustration,current=Math.floor(samples.length/2)){
  const w=image.width,h=image.height,{area,x,y,r,overlay}=arrangement(w,h,samples);
  const A=samples[0],B=samples.at(-1);
  c.save();
  c.fillStyle=colour.dark;c.fillRect(0,0,1800,1430);
  c.drawImage(image,area.x,area.y,area.w,area.h);
  line(c,samples,area,w,h,null,overlay?1.58:1.28);
  ring(c,x,y,r,samples,overlay?null:current,overlay);
  if(!overlay){
    const focus=samples[current];
    text(c,'Pixel ('+focus.x+', '+focus.y+')',x,y+r+58,colour.paper,31,sans);
  }
  c.fillStyle=colour.paper;c.fillRect(0,1200,1800,230);
  text(c,'Cyanometer',50,1269,colour.dark,59,serif,'','left');
  text(c,illustration?'Morning water, an original illustration':'Local photograph or image',50,1346,colour.dark,27,sans,'','left');
  const label=samples.length+' sRGB samples     /     '+w+' × '+h+' px';
  text(c,label,1748,1241,colour.dark,27,sans,'600','right');
  text(c,'A ('+A.x+', '+A.y+')      B ('+B.x+', '+B.y+')      (0, 0) at top left',1748,1388,colour.dark,25,sans,'','right');
  const step=1108/samples.length;
  for(let i=0;i<samples.length;i++){
    c.fillStyle=samples[i].hex;c.fillRect(640+i*step,1277,step+1,73);
  }
  c.restore();
}
return {ring,hit,line,circle,text,colour,serif,sans,arrangement,study};
});
