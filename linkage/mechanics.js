/* Scriber. All dimensions in mm, all angles in degrees. Cartesian y points up. */
(function(host,make){
  const api=make();
  if (typeof module!=='undefined') module.exports=api;
  else host.Scriber=api;
})(typeof window==='undefined'?null:window,function(){
  'use strict';
  const RAD=Math.PI/180, ZERO=1e-7;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const mod=(a)=>((a%360)+360)%360;
  const presets=[
    {name:'Ribbon',d:75,r:35,l:84,s:53,u:65,v:-105,side:1,a:132},
    {name:'Wing',d:80,r:40,l:65,s:57,u:130,v:55,side:1,a:62},
    {name:'Bean',d:55,r:42,l:90,s:81,u:46,v:85,side:1,a:215},
    {name:'Split arc',d:96,r:48,l:90,s:33,u:35,v:-68,side:1,a:78},
    {name:'Dead end',d:116,r:28,l:36,s:38,u:15,v:-54,side:1,a:168}
  ];
  const limits={d:[30,125],r:[12,72],l:[20,150],s:[20,150],u:[-60,155],v:[-125,125]};

  // The moving crank pin must be within the annulus centered on the output pivot.
  function windows({d,r,l,s}) {
    const near=Math.max(Math.abs(d-r),Math.abs(l-s)),far=Math.min(d+r,l+s);
    if(near>far+ZERO) return [];
    function toDeg(h){return Math.acos(clamp((d*d+r*r-h*h)/(2*d*r),-1,1))/RAD}
    // Equal ground and input, equal output and coupler. At exactly 0° the two
    // circle centers coincide, so no unique output angle exists on either side.
    const lo=near===0 ? 0.0001:toDeg(near), hi=toDeg(far);
    if (hi>=180-ZERO) return [[lo,360-lo]];
    if (lo<ZERO) return [[-hi,hi]];
    return [[lo,hi],[360-hi,360-lo]];
  }
  function locate(arcs,angle){
    for(const [lo,hi] of arcs) for(const n of [mod(angle),mod(angle)-360,mod(angle)+360]){
      if(n>=lo-ZERO && n<=hi+ZERO) return {lo,hi,n:clamp(n,lo,hi)}
    }
    return null;
  }
  function nearest(arcs,angle){
    if (!arcs.length) return null;
    const here=locate(arcs,angle);
    if(here) return here.n;
    const distance=t=>Math.abs(mod(t-angle+180)-180);
    return arcs.flat().reduce((a,b)=>distance(a)<=distance(b)?a:b);
  }
  const full=(arcs)=>arcs.length===1&&arcs[0][1]-arcs[0][0]>360-ZERO;
  const movable=(arcs)=>arcs.some(([a,b])=>b-a>ZERO);
  function pose(p,angle=p.a){
    const {d,r,l,s,u,v,side}=p,t=angle*RAD;
    const A={x:0,y:0},D={x:d,y:0},B={x:r*Math.cos(t),y:r*Math.sin(t)};
    const dx=d-B.x,dy=-B.y,q=Math.hypot(dx,dy);
    if(q>l+s+ZERO||q<Math.abs(l-s)-ZERO||q<ZERO) return null;
    // Projection of the coupler on BD. Factoring l²-s² keeps near-equal
    // circles numerically stable when B and D are very close.
    const j=((l-s)*(l+s)/q+q)/2;
    const h=side*Math.sqrt(Math.max(0,(l-j)*(l+j)));
    const e={x:(j*dx-h*dy)/(q*l),y:(j*dy+h*dx)/(q*l)};
    const C={x:B.x+l*e.x,y:B.y+l*e.y};
    const H={x:B.x+u*e.x,y:B.y+u*e.y};
    const P={x:H.x-v*e.y,y:H.y+v*e.x};
    return {A,B,C,D,H,P,e};
  }
  function gap(p,angle=p.a){
    const {d,r,l,s}=p;
    const B={x:r*Math.cos(angle*RAD),y:r*Math.sin(angle*RAD)},D={x:d,y:0},A={x:0,y:0};
    const q=Math.hypot(d-B.x,B.y);
    const ex=q<ZERO?0:(d-B.x)/q,ey=q<ZERO?1:-B.y/q;
    const j=l+q<s?-l:l,k=s+q<l?s:-s;
    return {A,B,D,C:{x:B.x+j*ex,y:B.y+j*ey},E:{x:d+k*ex,y:k*ey},q,delta:Math.max(0,q-l-s,Math.abs(l-s)-q)};
  }
  // Prefer existing base and crank. Search integer lengths closest to the
  // requested pair, keeping at least 1 mm clearance at both circle tangencies.
  function fit(p){
    let d=p.d;
    if(d===p.r)d++;
    const separation=Math.abs(d-p.r)-1,total=d+p.r+1;
    let cost=Infinity,winner;
    for(let l=limits.l[0];l<=limits.l[1];l++){
      const min=Math.max(limits.s[0],total-l,l-separation),max=Math.min(limits.s[1],l+separation);
      if(min>max)continue;
      const s=clamp(p.s,min,max),c=(l-p.l)**2+(s-p.s)**2;
      if(c<cost){cost=c;winner={...p,d,l,s}}
    }
    return winner;
  }
  function advance(arcs,angle,delta){
    const current=locate(arcs,angle);
    if(!current||!movable(arcs))return {a:angle,dir:Math.sign(delta)||1};
    if(full(arcs))return {a:mod(angle+delta),dir:Math.sign(delta)||1};
    const {lo,hi,n}=current,len=hi-lo;
    if(len<ZERO)return {a:angle,dir:1};
    const m=((n-lo+delta)%(2*len)+2*len)%(2*len);
    return {a:mod(lo+(m>len?2*len-m:m)),dir:(m>len?-1:1)*(Math.sign(delta)||1)};
  }
  function sample(p,tol=0.005){
    const arcs=windows(p),paths=[],extents=[];
    for(const [lo,hi] of arcs){
      if(hi-lo<ZERO)continue;
      const points=[];
      const pluck=(t)=>{const a=pose(p,t);if(!a)throw Error('Missing joint at '+t);return a};
      const first=pluck(lo);
      points.push(first.P);
      extents.push(first.C,first.B,first.H,first.P);
      const n=Math.max(1,Math.ceil((hi-lo)/2));
      function section(t,a,w,b,level){
        const mid=(t+w)*.5,m=pluck(mid);
        const err=Math.hypot(m.P.x-(a.P.x+b.P.x)*.5,m.P.y-(a.P.y+b.P.y)*.5);
        if(err>tol&&level<25){
          section(t,a,mid,m,level+1);
          section(mid,m,w,b,level+1);
        }else{
          points.push(b.P);
          extents.push(b.C,b.B,b.H,b.P);
        }
      }
      let a=first,t=lo;
      for(let i=1;i<=n;i++){
        const w=i===n?hi:lo+(hi-lo)*i/n,b=pluck(w);
        section(t,a,w,b,0);
        a=b;t=w;
      }
      paths.push(points);
    }
    return {arcs,paths,extents};
  }
  function bounds(points){
    let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
    for(const {x,y} of points){
      left=Math.min(left,x);right=Math.max(right,x);bottom=Math.min(bottom,y);top=Math.max(top,y);
    }
    return {left,right,top,bottom,width:right-left,height:top-bottom};
  }
  function exportSVG(p){
    const {arcs,paths}=sample(p,.00065);
    if(!paths.length)return null;
    const b=bounds(paths.flat());
    if(Math.max(b.width,b.height)<.00001)return null;
    const round=n=>+n.toFixed(5);
    const pad=4,w=round(b.width+2*pad),h=round(b.height+2*pad);
    const path=paths.map(points=>points.map((a,i)=>(i?'L':'M')+round(a.x)+' '+round(-a.y)).join('')+(full(arcs)?'Z':'')).join('');
    return '<?xml version="1.0" encoding="UTF-8"?>\n'+
      '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="'+round(b.left-pad)+' '+round(-b.top-pad)+' '+w+' '+h+'">\n'+
      '<title>Scriber four-bar curve</title>\n'+
      '<desc>Dimensions in mm. Base '+p.d+', crank '+p.r+', coupler '+p.l+', output '+p.s+', pen along '+p.u+', across '+p.v+', assembly '+(p.side===1?'A':'B')+'. Cartesian y is up. Each reachable arc is drawn separately.</desc>\n'+
      '<path d="'+path+'" stroke="#144acc" stroke-width="0.35" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n</svg>\n';
  }
  return {RAD,clamp,mod,presets,limits,windows,locate,nearest,full,movable,pose,gap,fit,advance,sample,bounds,exportSVG};
});
