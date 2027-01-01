/*
 * An orthographic paper model. Every face is the transform of its own
 * printed coordinates. Depth is tested per pixel, including the dust tabs.
 */
'use strict';
const Studio=(function(C){
  const rad=Math.PI/180;
  const triangle=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  function hull(points){
    function chain(list){
      const out=[];
      for(const p of list){while(out.length>1&&triangle(out.at(-2),out.at(-1),p)<=0)out.pop();out.push(p)}
      out.pop();return out;
    }
    const sorted=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    return [...chain(sorted),...chain(sorted.reverse())];
  }
  function geometry(net,width,height,settings={}){
    const t=C.clamp(settings.fold??1,0,1), turn=C.ease(t,0,.49);
    const yaw=(settings.yaw??32)*rad*turn,pitch=(settings.pitch??21)*rad*turn;
    const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch);
    function project(f,x,y){
      const [X,Y,Z]=C.place(net,f,x,y,t);
      const u=X*c+Z*s,v=Z*c-X*s;
      return [u,Y*a-v*b,v*a+Y*b,Y,v];
    }
    const vertices=net.faces.flatMap(f=>f.points.map(([x,y])=>project(f,x,y)));
    const lo=i=>Math.min(...vertices.map(v=>v[i])),hi=i=>Math.max(...vertices.map(v=>v[i]));
    const k=(settings.fill??.86)*Math.min(width/(hi(0)-lo(0)),height/(hi(1)-lo(1)));
    const ox=width*.5-k*(hi(0)+lo(0))/2,oy=height*.49-k*(hi(1)+lo(1))/2;
    const pos=(f,x,y)=>{
      const p=project(f,x,y);
      return [p[0]*k+ox,p[1]*k+oy,p[2]*k];
    };
    const ground=hi(3);
    const drops=[];
    const corners=vertices.filter(v=>v[3]>ground-.2);
    function cast(set,slant,back,radius,opacity){
      if(set.length<3)return;
      const pts=set.map(v=>[ox+k*(v[0]+(ground-v[3])*slant),oy+k*(ground*a-(v[4]+(ground-v[3])*back)*b)+1.5]);
      if(pts.length>2)drops.push({points:hull(pts),radius,opacity});
    }
    const blur=Math.min(width,height)/1000;
    cast(vertices,.31,.15,26*blur,.26*turn);
    cast(corners,.15,.15,10*blur,.48*turn);
    if(turn<1)for(const face of net.faces){
      const shape=face.points.map(([x,y])=>pos(face,x,y));
      drops.push({points:hull(shape.map(v=>[v[0]+2,v[1]+4])),radius:5*blur,opacity:.16*(1-turn)});
    }
    return {pos,drops,k,turn,vertices};
  }
  function blur(src,dst,w,h,r,horizontal){
    const length=horizontal?w:h,count=horizontal?h:w,skip=horizontal?1:w,hop=horizontal?w:1;
    const divisor=1/(2*r+1);
    for(let i=0;i<count;i++){
      const origin=i*hop;
      let sum=0;
      for(let j=0;j<=r&&j<length;j++)sum+=src[origin+j*skip];
      for(let j=0;j<length;j++){
        dst[origin+j*skip]=sum*divisor;
        if(j>=r)sum-=src[origin+(j-r)*skip];
        if(j+r+1<length)sum+=src[origin+(j+r+1)*skip];
      }
    }
  }
  function shadows(rgba,w,h,drops){
    const f=3,wi=Math.ceil(w/f),he=Math.ceil(h/f);
    const tmp=new Float32Array(wi*he),data=new Float32Array(wi*he);
    for(const {points,radius,opacity} of drops){
      if(opacity<.003||points.length<3)continue;
      data.fill(0);
      for(let y=0;y<he;y++){
        const py=(y+.5)*f;
        let lo=Infinity,hi=-Infinity;
        for(let i=0;i<points.length;i++){
          const [x0,y0]=points[i],[x1,y1]=points[(i+1)%points.length];
          if((y0<=py&&y1>py)||(y1<=py&&y0>py)){
            const x=x0+(x1-x0)*(py-y0)/(y1-y0);
            lo=Math.min(lo,x);hi=Math.max(hi,x);
          }
        }
        if(lo<hi){
          const l=C.clamp(Math.floor(lo/f),0,wi),r=C.clamp(Math.ceil(hi/f),0,wi);
          data.fill(opacity,y*wi+l,y*wi+r);
        }
      }
      const r=Math.max(1,Math.round(radius/f));
      for(let j=0;j<3;j++){blur(data,tmp,wi,he,r,true);blur(tmp,data,wi,he,r,false)}
      for(let y=0;y<h;y++){
        const row=Math.floor(y/f)*wi;
        for(let x=0;x<w;x++){
          const v=data[row+Math.floor(x/f)];
          if(v<.002)continue;
          const i=(y*w+x)*4;
          rgba[i]=60;rgba[i+1]=23;rgba[i+2]=36;rgba[i+3]+=v*(255-rgba[i+3]);
        }
      }
    }
  }
  function render(net,texture,w,h,settings={},target=null){
    const geo=geometry(net,w,h,settings),buf=target||new Uint8ClampedArray(w*h*4);
    if(buf.length!==4*w*h)throw new RangeError('Check the model canvas size.');
    buf.fill(0);
    if(settings.shadow!==false)shadows(buf,w,h,geo.drops);
    const zbuf=new Float32Array(w*h);zbuf.fill(Infinity);
    const tw=texture.width,th=texture.height,tx=texture.data;
    const fx=tw/net.bw,fy=th/net.bh;
    for(const face of net.faces){
      const [x0,y0,x1,y1]=face.bounds;
      const o=geo.pos(face,x0,y0),u=geo.pos(face,x1,y0).map((v,i)=>v-o[i]),v=geo.pos(face,x0,y1).map((v,i)=>v-o[i]);
      const det=u[0]*v[1]-u[1]*v[0];
      if(Math.abs(det)<.01)continue;
      const loX=Math.max(0,Math.floor(o[0]+Math.min(0,u[0])+Math.min(0,v[0]))),
        hiX=Math.min(w,Math.ceil(o[0]+Math.max(0,u[0])+Math.max(0,v[0]))),
        loY=Math.max(0,Math.floor(o[1]+Math.min(0,u[1])+Math.min(0,v[1]))),
        hiY=Math.min(h,Math.ceil(o[1]+Math.max(0,u[1])+Math.max(0,v[1])));
      const heading=det>0?1:-1;
      const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2];
      const direct=heading*(nx*.57+ny*.63+det*.63)/Math.hypot(nx,ny,det);
      const shade=C.mix(1,.66+(.46*Math.max(0,direct)),geo.turn);
      const open=heading>0;
      const ux=v[1]/det,uy=-v[0]/det,vx=-u[1]/det,vy=u[0]/det;
      const dx=x1-x0,dy=y1-y0, crease=Math.min(.3,1.3/geo.k);
      for(let y=loY;y<hiY;y++){
        let a=(loX+.5-o[0])*ux+(y+.5-o[1])*uy;
        let b=(loX+.5-o[0])*vx+(y+.5-o[1])*vy;
        for(let x=loX;x<hiX;x++,a+=ux,b+=vx){
          if(a<0||b<0||a>=1||b>=1)continue;
          const i=y*w+x,z=o[2]+a*u[2]+b*v[2];
          if(z>=zbuf[i])continue;
          const row=(y0+b*dy)*fy|0,col=(x0+a*dx)*fx|0;
          const index=(row*tw+col)*4;
          if(tx[index+3]<86)continue;
          zbuf[i]=z;
          let r=open?tx[index]:253,g=open?tx[index+1]:240,blue=open?tx[index+2]:221;
          // A slight stock texture, a light edge and a narrow highlight along the printed gold.
          const seed=Math.imul(col,0x378dd17b)^Math.imul(row,0x26c4d595);
          const fibre=((Math.imul(seed^(seed>>>16),0x45d9f3b)>>>24)-127)/29;
          const edge=Math.min(a*dx,(1-a)*dx,b*dy,(1-b)*dy);
          const catchLight=edge<crease?(1-edge/crease)*(.8-a)*65:0;
          const varnish=r>212&&g>153&&blue<152?Math.max(0,1-Math.abs(a+.48*b-.53)*3.1)*34:0;
          const retreat=face.kind==='tuck'&&geo.turn>.9?.82:1;
          const surface=shade*(1.047-.062*b-.041*a)*retreat;
          const glint=fibre+catchLight+varnish;
          const j=i*4;
          buf[j]=r*surface+glint;buf[j+1]=g*surface+glint;buf[j+2]=blue*surface+glint;buf[j+3]=255;
        }
      }
    }
    return buf;
  }
  return {geometry,render};
})(typeof module!=='undefined'&&module.exports?require('./carton.js'):Carton);
if(typeof module!=='undefined'&&module.exports)module.exports=Studio;
