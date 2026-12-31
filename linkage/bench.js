/* A top-down assembly drawing. Canvas units are millimetres after fitting. */
(function(host,make){
  if(typeof module!=='undefined')module.exports=make(require('./mechanics.js'));
  else host.Bench=make(host.Scriber);
})(typeof window==='undefined'?null:window,function(M){
'use strict';
const tau=2*Math.PI;
const nickel=['#62757b','#c4c7bd','#fffdf0','#e3e3da','#a7b3b0','#a0adaa','#d9ddd9','#f9f8ed','#576564'];
const brass=['#7b5125','#ca8f3b','#ffe896','#f8ce68','#e6ac48','#efc66c','#fce697','#bb812c','#76512a'];
const black=['#15232b','#4d636a','#49626b','#374f57','#28414c','#203638','#1b3038','#314752','#111d25'];
const red=['#881e10','#fe8653','#ff6334','#f55022','#eb481b','#e94118','#d83610','#b22b09','#7c1905'];
const lit=['#b5b7a9','#fffef4','#838e8b','#e2dfd7','#fcfaee','#838e8b','#d5d8d1','#f5f2e7','#b5b7a9'];
const hex=['#1b262f','#a8aba7','#f7f1df','#3c4246','#fff3e2','#f7f3e8','#525556','#7e7b6f','#1b262f'];
const ink='#184acf';
function stops(gr,arr){
  arr.forEach((v,i)=>gr.addColorStop(i/(arr.length-1),v));return gr
}
function layout(p,data,W,H,pinned){
  const g=M.gap(p),extra=[g.A,g.D,{x:-p.r-12,y:-p.r-12},{x:p.r+12,y:p.r+12}];
  // Independently of the input angle, keep both mounted pivots and the
  // complete sweep in view so the scale never changes during playback.
  if(!M.pose(p)) extra.push(g.B,g.C,g.E);
  const pts=extra.concat(data.extents,pinned?pinned.flat():[]);
  const b=M.bounds(pts),k=Math.min(W/(b.width+26),H/(b.height+27));
  const ox=(W-(b.left+b.right)*k)/2,oy=(H+(b.top+b.bottom)*k)/2;
  return {k,ox,oy,W,H,toPixel:({x,y})=>({x:ox+x*k,y:oy-y*k}),toWorld:(x,y)=>({x:(x-ox)/k,y:(oy-y)/k})};
}
function kit(c,V){
  const {k}=V;
  function paint(fill,stroke,width=.22){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function disk(x,y,r,fill,stroke,width){
    c.beginPath();c.arc(x,y,r,0,tau);paint(fill,stroke,width)
  }
  function rect(x,y,w,h,r,fill,stroke,width){
    c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,stroke,width);
  }
  function line(a,b,x,y,color,width=.2){
    c.beginPath();c.moveTo(a,b);c.lineTo(x,y);paint(null,color,width)
  }
  function linear(x1,y1,x2,y2,colors){return stops(c.createLinearGradient(x1,y1,x2,y2),colors)}
  function vertical(r,arr=nickel){return linear(0,-r,0,r,arr)}
  function angular(x,y,r,colors=lit,angle=-1.87){
    return c.createConicGradient?stops(c.createConicGradient(angle,x,y),colors):linear(x-r,y-r,x+r,y+r,colors);
  }
  function shadow(height,f,opacity=.35){
    c.save();c.shadowColor='rgba(36,26,12,'+opacity+')';c.shadowBlur=height*.78*k;c.shadowOffsetX=height*.5*k;c.shadowOffsetY=height*.86*k;f();c.restore();
  }
  function head(x,y,r,angle=.5){
    c.save();c.translate(x,y);
    shadow(r*.4,()=>disk(0,.35,r,'#3f433d'),.68);
    disk(0,0,r,angular(0,0,r,hex), '#303c3b',.15);
    disk(0,-r*.045,r*.85,angular(0,0,r,lit,angle));
    disk(0,0,r*.74,null,'#ffffffaa',.07);
    c.rotate(angle);c.beginPath();
    for(let i=0;i<6;i++)c.lineTo(r*.46*Math.cos(i*tau/6),r*.46*Math.sin(i*tau/6));
    c.closePath();paint(linear(0,-r*.4,0,r*.4,['#060d10','#253237','#08151c']), '#827d6b',.1);
    line(-r*.21,r*.39,r*.2,r*.39,'#faf6e9',.1);
    c.restore()
  }
  function joint(P,r,angle=0){
    c.save();c.translate(P.x,-P.y);
    shadow(1.3,()=>disk(0,.32,r,'#4f4b39'));
    disk(0,0,r,angular(0,0,r,hex),'#272d30',.2);
    disk(0,0,r*.91,angular(0,0,r));
    disk(0,0,r*.74,'#2a3b3d');
    disk(0,0,r*.64,angular(0,0,r,brass));
    disk(0,0,r*.53,null,'#493f2d',.18);
    head(0,0,r*.49,angle);c.restore();
  }
  function between(a,b,fn){
    c.save();c.translate(a.x,-a.y);
    const t=-Math.atan2(b.y-a.y,b.x-a.x);
    c.rotate(t);fn(Math.hypot(b.x-a.x,b.y-a.y),t);c.restore()
  }
  function link(a,b,r,colors,z,slot=true){
    between(a,b,(l,t)=>{
      shadow(z,()=>rect(-r,-r+.82,l+2*r,r*2,r,colors[0]),.41);
      rect(-r,-r+.52,l+2*r,r*2,r,colors[0]);
      rect(-r,-r,l+2*r,r*2,r,vertical(r,colors),'#12252370',.18);
      rect(-r+.36,-r+.32,l+2*r-.68,2*r-.72,r-.4,null,'#ffffe370',.16);
      if(colors===nickel||colors===brass){
        for(let i=2;i<34;i++){
          let y=r*((i*1.061%1)*1.8-.9);
          line(l*.025,y,l-l*(i%7)*.03,y,i%2?'#ffffff2b':'#1f272312',.06);
        }
      }
      if(slot&&l>r*3+4){
        const w=l-2.8*r,h=.54*r;
        rect(1.4*r,-h*.5+.24,w,h,h*.5,'#ffffe794');
        rect(1.4*r,-h*.5,w,h,h*.5,linear(0,-h*.5,0,h*.5,['#101f27','#24353a','#526063']),'#1d241e80',.18);
        for(let x=1.5*r+4;x<l-1.6*r;x+=5)line(x,-r*.63,x,-r*.48,'#1825298f',.16);
      }
    });
  }
  function trace(paths,color,weight,dash=false){
    c.save();c.strokeStyle=color;c.lineWidth=weight;
    c.lineJoin='round';c.lineCap='round';
    if(dash)c.setLineDash([2.4,1.3]);
    for(const points of paths){
      c.beginPath();points.forEach(pt=>c.lineTo(pt.x,-pt.y));c.stroke();
    }
    c.restore()
  }
  function diskScale(r,arcs){
    const R=r+10.5;
    c.save();
    shadow(1.2,()=>disk(0,.32,R,'#314248'),.33);
    disk(0,0,R,angular(0,0,R,hex),'#676957',.17);
    disk(0,0,R-.68,angular(0,0,R,lit));
    disk(0,0,R-1.2,'#eaeadd','#838679',.17);
    disk(0,0,r+2.55,null,'#969888',.17);
    disk(0,0,r+1.93,null,'#fffff8',.22);
    disk(0,0,r,null, '#7b817887',.22);
    if(!M.full(arcs)){
      disk(0,0,R-1.66,null,'#a85b47',.8);
      for(const [lo,hi] of arcs){
        c.beginPath();c.arc(0,0,R-1.66,-hi*M.RAD,-lo*M.RAD);paint(null,'#16806c',.95)
      }
    }
    for(let a=0;a<360;a+=2){
      const t=-a*M.RAD,cos=Math.cos(t),sin=Math.sin(t),n=a%10===0?2.45:a%5===0?1.8:1.04;
      line(cos*(R-2.45),sin*(R-2.45),cos*(R-2.45-n),sin*(R-2.45-n),'#3b4c49',a%10===0?.34:.145);
      if(a%(r<22?60:30)===0){
        c.fillStyle='#253d3d';c.font='bold 2.85px Lato, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
        c.fillText(String(a),cos*(R-7.35),sin*(R-7.35)+.12)
      }
    }
    const ir=r*.74;
    disk(0,0,ir,angular(0,0,ir,lit),'#a2a292',.18);
    disk(0,0,ir-.68,'#b7c8c0','#f8f6e8',.24);
    disk(0,0,ir-1.58,null,'#839c94',.32);
    disk(0,0,ir-1.86,null,'#fbfff080',.23);
    if(r>=30){
      c.textBaseline='middle';c.textAlign='center';
      c.font='italic 900 '+Math.min(7.6,r*.165)+'px Lato, Arial, sans-serif';
      c.fillStyle='#f9fff08a';
      c.fillText('Scriber',0,r*.327+.25);
      c.fillStyle='#39544f';
      c.fillText('Scriber',0,r*.327);
    }
    if(r>=23){
      for(const a of [46,166,286]){
        const x=(ir-5)*Math.cos(a*M.RAD),y=(ir-5)*Math.sin(a*M.RAD);
        disk(x,y,2.4,'#74837e','#ffffffab',.2);head(x,y,1.75,a*.142)
      }
    }
    c.restore();
  }
  function base(p,data){
    diskScale(p.r,data.arcs);
    c.save();c.translate(p.d,0);
    const b=13.8;
    shadow(1.5,()=>rect(-10,-b+1,20,b*2,6,'#46514b'));
    rect(-10,-b,20,b*2,6,vertical(b,black),'#172225',.17);
    rect(-9.4,-b+.52,18.8,b*2-1.12,5.55,null,'#ffffff70',.19);
    head(0,-10,2.42,.3);head(0,10,2.42,.76);
    disk(0,0,7.23,angular(0,0,7.23),'#0a1c24',.24);
    c.restore();
  }
  function crank(q,p){
    between(q.A,q.B,(l,t)=>{
      const r=Math.min(7.5,l*.47);
      shadow(2.1,()=>rect(-r,-r+1,l+r*2,2*r,r,'#762414'),.46);
      rect(-r,-r+.6,l+2*r,2*r,r,'#9b2514');
      rect(-r,-r,l+2*r,2*r,r,vertical(r,red),'#852514',.22);
      rect(-r+.45,-r+.38,l+2*r-.9,2*r-.82,r-.42,null,'#ffe9b680',.2);
      if(l>22){
        for(let a=l/2-2.5;a<=l/2+2.6;a+=2.5){
          line(a,-r*.5,a,r*.5,'#9f2f17',.9);
          line(a-.33,-r*.5,a-.33,r*.5,'#ffb18e',.36)
        }
      }
      c.beginPath();c.moveTo(l+4.4,-2.14);c.lineTo(l+9,0);c.lineTo(l+4.4,2.14);c.closePath();paint('#e73c1c','#b72d14',.18);
    });
    joint(q.A,5.75,-.81);
  }
  function stylus(q,p){
    if(p.u<0)link(q.B,q.H,3.8,nickel,2.2,false);
    if(p.u>p.l)link(q.C,q.H,3.8,nickel,2.2,false);
    link(q.B,q.C,5.65,nickel,2.7,true);
    joint(q.B,5.11,-.5-p.a*M.RAD);
    joint(q.C,4.87,.35+Math.atan2(q.C.x,q.C.y));
    if(Math.abs(p.v)>.0001){
      link(q.H,q.P,3.98,brass,4.28,true);
      between(q.H,q.P,(length,t)=>{
        shadow(1.5,()=>rect(-6.3,-5.62,13,11.86,1.3,'#5d482b'));
        rect(-6.3,-6.02,13,12.04,1.3,vertical(6.02,black),'#253236',.18);
        rect(-5.9,-5.64,12.2,11.26,1,null,'#efeee67a',.14);
        line(4.5,-4,4.5,4,'#ffeece80',.26);
        head(-.6,.1,3.25,.285);
      })
    }
    const tx=q.P.x,ty=-q.P.y;
    c.save();c.translate(tx,ty);
    shadow(2.35,()=>disk(0,.65,6.45,'#19262d'),.44);
    disk(0,0,6.42,angular(0,0,6.42,hex),'#222b25',.2);
    disk(0,0,5.76,angular(0,0,5.76,brass),'#7a490d',.2);
    disk(0,0,4.7,'#162a46','#ffe999',.3);
    const dye=stops(c.createRadialGradient(-1.5,-1.7,.1,0,0,4.4),['#729cf5','#1957df','#1239a1','#031a5b']);
    disk(0,0,4.32,dye);
    disk(0,0,2.95,null,'#809be9',.17);
    disk(0,0,.65,'#fefffa');c.restore()
  }
  return {disk,rect,line,head,joint,between,link,trace,base,crank,stylus,shadow,paint};
}
function paper(c,V,grain){
  const {k,W,H,ox,oy}=V;
  c.save();
  const g=stops(c.createLinearGradient(0,0,W*.35,H),['#fafaf2','#f9f8ef','#f2f0e5']);
  c.fillStyle=g;c.fillRect(0,0,W,H);
  if(grain){c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,W,H)}
  c.translate(ox,oy);c.scale(k,k);
  const {line}=kit(c,V);
  const spacing=k<2.1?10:5, L=-ox/k,R=(W-ox)/k,T=-oy/k,B=(H-oy)/k;
  for(let i=Math.ceil(L/spacing);i<=R/spacing;i++)line(i*spacing,T,i*spacing,B,i%2?'#204e6912':'#204e6921',.9/k);
  for(let j=Math.ceil(T/spacing);j<=B/spacing;j++)line(L,j*spacing,R,j*spacing,j%2?'#204e6912':'#204e6921',.9/k);
  c.restore();
}
function grain(canvas){
  const c=canvas.getContext('2d'),n=192;canvas.width=n;canvas.height=n;
  const data=c.createImageData(n,n);
  let seed=939271;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<n*n;i++){
    const s=random()<.45?255:37;
    data.data.set([s,s,s*0.94,Math.floor(random()*12)],4*i)
  }
  c.putImageData(data,0,0);
  return canvas;
}
function fixed(c,V,p,data,pinned,hide,surface){
  paper(c,V,surface);c.save();c.translate(V.ox,V.oy);c.scale(V.k,V.k);
  const b=kit(c,V);
  if(pinned)b.trace(pinned,'#a94b26',Math.max(.65,1.6/V.k),true);
  b.trace(data.paths,ink,Math.max(1,2.4/V.k));
  if(!hide)b.base(p,data);
  c.restore();
}
function moving(c,V,p,hide=false){
  const q=M.pose(p),g=q||M.gap(p);
  c.save();c.translate(V.ox,V.oy);c.scale(V.k,V.k);
  const b=kit(c,V);
  if(!hide){
    b.link(g.D,q?g.C:g.E,5.95,black,1.82);
    b.joint(g.D,5.2,.56);
    b.crank(g,p);
    if(q)b.stylus(g,p);
    else{
      b.link(g.B,g.C,5.65,nickel,2.76);
      b.joint(g.B,5.12,.28);
      b.disk(g.E.x,-g.E.y,3.3,'#fef5e0','#b03c20',.6);
      b.disk(g.C.x,-g.C.y,3.3,'#fef5e0','#b03c20',.6);
      c.save();c.setLineDash([1.5,1.26]);
      b.line(g.E.x,-g.E.y,g.C.x,-g.C.y,'#b3320d',.88);
      c.restore()
    }
  }else if(q){
    b.disk(q.P.x,-q.P.y,Math.max(2.4,4/V.k),ink,'#fffdf3',.64)
  }
  c.restore();
}
return {layout,grain,fixed,moving,ink};
});
