/*
 * Slip. Pure spot-screen renderer, shared by the canvas and PNG proof.
 * Densities belong to the unshifted artwork. Shift only the screened second
 * pass, so moving a stencil never changes its halftone pattern.
 */
'use strict';
const Slip = (function () {
  const byte = n => n<0?0:n>255?255:Math.round(n);
  const defaults = Object.freeze({a:'#ef4826',b:'#164497',pitch:14,style:'dot',gain:0,dx:7,dy:-4,marks:true});
  // The portion of a unit square covered by a disc of radius r.
  // After r=.5, subtract all four circular caps beyond the boundary.
  function area(r) {
    if(r<=0) return 0;
    if(r>=Math.SQRT1_2) return 1;
    return Math.PI*r*r - (r<=.5 ? 0 : 4*(r*r*Math.acos(.5/r) - .5*Math.sqrt(r*r-.25)));
  }
  const dotLut = new Float32Array(4097);
  for(let i=0;i<dotLut.length;i++)dotLut[i]=area(Math.sqrt(i/8192));

  function field(seed,x,y){
    let h=Math.imul(x,0x378dd17b)^Math.imul(y,0x26c4d595)^seed;
    h=Math.imul(h^(h>>>16),0x7feb352d);
    h=Math.imul(h^(h>>>15),0x846ca68b);
    return ((h^(h>>>16))>>>0)/4294967296;
  }
  function noise(x,y,s,k){
    const u=x/s,v=y/s,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
    return (field(k,i,j)*(1-a)+field(k,i+1,j)*a)*(1-b)
       +(field(k,i,j+1)*(1-a)+field(k,i+1,j+1)*a)*b;
  }
  function separate(rgba,w,h,woodcut=false) {
    if(w*h*4!==rgba.length||w<=0||h<=0)throw new RangeError('Check the image dimensions.');
    const n=w*h;
    let a=new Uint8Array(n), b=new Uint8Array(n), tooth=new Uint8Array(n);
    for(let i=0;i<n;i++){
      const x=i%w,y=(i/w)|0;
      let j=i*4;
      if(woodcut){
        // Only the original block receives a slight wavering cut edge.
        const du=Math.round((noise(x,y,11,308)-.5)*3+(noise(x,y,3,804)-.5)*1.6);
        const dv=Math.round((noise(x,y,13,16)-.5)*3+(noise(x,y,3,911)-.5)*1.7);
        if(x+du>=0&&x+du<w&&y+dv>=0&&y+dv<h)j=4*(i+du+w*dv);
        a[i]=255-rgba[j+2];
        b[i]=255-rgba[j];
        // Little cuts in the solid ink include occasional larger nicks.
        const cut=field(73,x,y);
        if(cut>.989 || noise(x,y,3.8,743)>.943) a[i]=0;
        if(cut<.011 || noise(x,y,3,91)>.955) b[i]=0;
      }else{
        const r=rgba[j],g=rgba[j+1],blue=rgba[j+2],alpha=rgba[j+3]/255;
        const warmth=(r-blue)/2,chromatic=Math.abs(r-blue)/255;
        // A neutral goes equally to both inks. Saturated reds and blues
        // increasingly follow the two source channels instead of luma.
        const dark=255-(.26*r+.56*g+.18*blue)*(1-chromatic)-(r+blue)*.5*chromatic;
        a[i]=byte((dark+warmth)*alpha);
        b[i]=byte((dark-warmth)*alpha);
      }
      tooth[i]=byte(255*(.55*field(144,x,y)+.3*noise(x,y,3,3415)+.15*noise(x,y,13,925)));
    }
    return {a,b,w,h,tooth,pa:new Uint8Array(n),pb:new Uint8Array(n)};
  }
  function screenLayer(source,target,w,h,pitch,lines,angle,gain) {
    const ca=Math.cos(angle*Math.PI/180)/pitch,sa=Math.sin(angle*Math.PI/180)/pitch;
    const curve=new Float32Array(256);
    for(let k=0;k<256;k++){
      const d=k/255;
      curve[k]=d+gain/100*d*(1-d)*4;
    }
    let i=0;
    for(let y=0;y<h;y++){
      let u=sa*y+.5, v=ca*y+.5;
      for(let x=0;x<w;x++,i++,u+=ca,v-=sa){
        const d=source[i];
        if(d===0||d===255) {target[i]=d===255?1:0;continue;}
        const p=u-Math.floor(u)-.5, q=v-Math.floor(v)-.5;
        const threshold=lines?Math.abs(p)*2:dotLut[Math.round((p*p+q*q)*8192)];
        target[i]=curve[d]>threshold?1:0;
      }
    }
  }
  function screen(s,o){
    if(!(o.pitch>0&&o.pitch<=100&&Math.abs(o.gain)<=25))throw new RangeError('Invalid screen values');
    const key=[o.pitch,o.style,o.gain].join('.');
    if(s.key===key)return;
    screenLayer(s.a,s.pa,s.w,s.h,o.pitch,o.style==='line',15,o.gain);
    screenLayer(s.b,s.pb,s.w,s.h,o.pitch,o.style==='line',45,o.gain);
    s.key=key;
  }
  const little = new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
  function color(r,g,b){
    return little?((255<<24)|(byte(b)<<16)|(byte(g)<<8)|byte(r)):((byte(r)<<24)|(byte(g)<<16)|(byte(b)<<8)|255);
  }
  function palette(a,b){
    const c=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    const paper=[255,249,230], first=c(a),second=c(b);
    const table=new Uint32Array(1024);
    for(let k=0;k<4;k++){
      const rgb=paper.map((v,j)=>v*(k&1?first[j]/255:1)*(k&2?second[j]/255:1));
      for(let i=0;i<256;i++){
        const f=i/255;
        const dry=k===0?0:Math.pow(f,3)*.22;
        const grain=(f-.53)*(k===0?17:30);
        table[k*256+i]=color(...rgb.map((v,j)=>v*(1-dry)+paper[j]*dry+grain));
      }
    }
    return table;
  }
  function targets(pixels,w,h,ink){
    const radius=Math.min(14,Math.floor(Math.min(w,h)/40)),margin=radius*2;
    if(radius<2)return;
    for(let cx of [margin,w-1-margin])for(let cy of [margin,h-1-margin]){
      for(let y=-radius;y<=radius;y++)for(let x=-radius;x<=radius;x++){
        const r=Math.sqrt(x*x+y*y);
        if(Math.abs(r-radius*.56)<1.02||Math.abs(x)<1.1||Math.abs(y)<1.1)pixels[(y+cy)*w+cx+x]=ink;
      }
    }
  }
  function render(s,o,view='proof',out=null) {
    const {w,h,tooth,pa,pb}=s;
    screen(s,o);
    const pixels=out||new Uint32Array(w*h), dx=Math.round(o.dx), dy=Math.round(o.dy);
    if(pixels.length!==w*h)throw new RangeError('Output dimensions must match the artwork');
    const black=color(0,0,0),white=color(255,255,255);
    const table=view==='proof'?palette(o.a,o.b):null;
    const start=Math.max(0,dx),end=Math.min(w,w+dx);
    let i=0;
    for(let y=0;y<h;y++) {
      const row=(y-dy)*w-dx, inRow=y>=dy&&y<h+dy;
      for(let x=0;x<w;x++,i++){
        const a=pa[i],b=(inRow&&x>=start&&x<end)?pb[row+x]:0;
        pixels[i]=table?table[(a+2*b)*256+tooth[i]]:((view==='A'?a:b)?black:white);
      }
    }
    if(o.marks)targets(pixels,w,h,table?table[3*256+96]:black);
    return pixels;
  }
  return {defaults,area,separate,screen,render};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Slip;
