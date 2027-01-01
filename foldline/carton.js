/* Foldline. All design coordinates, including the 3D hinge positions, are in mm. */
'use strict';
const Carton = (function(){
  const papers={A5:[148,210],A4:[210,297],Letter:[215.9,279.4],A3:[297,420]};
  const stockMargin=6;
  const defaults={width:42,depth:22,height:62,gap:1.5,paper:'A4',finish:'fig'};
  const rad=Math.PI/180;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  function ease(t,from,to){
    const u=clamp((t-from)/(to-from),0,1);
    return u*u*(3-2*u);
  }
  const clean=n=>Math.round(n*1e5)/1e5;
  function layout(bw,bh,paper){
    const sizes=papers[paper];
    if(!sizes)throw new RangeError('Choose an available sheet.');
    const candidates=[sizes,[sizes[1],sizes[0]]].map(([width,height])=>{
      const dx=clean(width-bw-2*stockMargin),dy=clean(height-bh-2*stockMargin);
      return {width,height,dx,dy,x:(width-bw)/2,y:(height-bh)/2,fit:dx>=0&&dy>=0,
        orientation:width>height?'landscape':'portrait',
        score:Math.min((width-2*stockMargin)/bw,(height-2*stockMargin)/bh)};
    });
    return candidates.sort((a,b)=>b.score-a.score)[0];
  }
  function design(options={}){
    const o={...defaults,...options};
    for(const [key,min,max] of [['width',15,160],['depth',10,110],['height',18,200],['gap',0,10]]){
      const v=o[key];
      if(!Number.isFinite(v)||v<min||v>max||Math.abs(v*10-Math.round(v*10))>1e-6)throw new RangeError('Invalid '+key+' in mm.');
    }
    const w=clean(o.width+2*o.gap),d=clean(o.depth+2*o.gap),h=clean(o.height+2*o.gap);
    const glue=clean(Math.min(12,d*.45,h*.32));
    const tuck=clean(Math.min(14,h*.29,w*.37,d*.63));
    const dust=clean(Math.min(w*.44,d*.88));
    const radius=clean(Math.min(5,w*.15,h*.13));
    const xs=[0,d,d+w,d+w+d,2*(d+w)],upper=d+tuck,lower=upper+h;
    const bw=clean(xs[4]+glue),bh=clean(h+2*(d+tuck));
    const page=layout(bw,bh,o.paper);
    const panels=['left','front','right','back'];
    const faces=[],scores=[],edges=[[],[]],weld=(a,b)=>scores.push([a,b]);
    function face(id,kind,points,panel,side=0){
      const xx=points.map(p=>p[0]),yy=points.map(p=>p[1]);
      faces.push({id,kind,points,panel,side,bounds:[Math.min(...xx),Math.min(...yy),Math.max(...xx),Math.max(...yy)]});
    }
    for(let i=0;i<4;i++){
      const left=xs[i],right=xs[i+1],id=panels[i],middle=(left+right)/2;
      const body=[];
      for(let j=0;j<2;j++){
        const side=j?1:-1,y=j?lower:upper,tag=(j?'bottom-':'top-')+id;
        const pt=(x,f)=>[x,y+side*f];
        let edge=[pt(left,0)],base=[pt(left,0)];
        if(i===0||i===2){
          const inset=Math.min(1,d*.065),bevel=Math.min(2,d*.15,dust*.32);
          const outer=Math.min(d*.21,dust*.4);
          const path=[pt(left+inset,0),pt(left+inset+bevel,dust*.69),pt(left+outer+inset,dust),
            pt(right-outer-inset,dust),pt(right-inset-bevel,dust*.69),pt(right-inset,0)];
          face(tag,'dust',path,i,side);
          edge.push(...path);
          weld(path[0],path[path.length-1]);
        }else if((i===3&&side===-1)||(i===1&&side===1)){
          const shrink=Math.min(.35,w*.015),a=left+shrink,b=right-shrink;
          const inset=Math.min(1.3,w*.055),round=Math.min(3,w*.105,tuck*.4);
          const u=a+inset,v=b-inset;
          const lid=[pt(a,0),pt(a,d-.55),pt(u,d),pt(v,d),pt(b,d-.55),pt(b,0)];
          const tongue=[pt(u,d),pt(u+.23,d+tuck-round)];
          for(let k=1;k<=8;k++){
            const t=k*Math.PI/16;
            tongue.push(pt(u+.23+round*(1-Math.cos(t)),d+tuck-round+round*Math.sin(t)));
          }
          for(let k=0;k<=8;k++){
            const t=k*Math.PI/16;
            tongue.push(pt(v-.23-round*(1-Math.sin(t)),d+tuck-round+round*Math.cos(t)));
          }
          tongue.push(pt(v,d));
          face(tag,'lid',lid,i,side);face(tag+'-tab','tuck',tongue,i,side);
          edge.push(lid[0],lid[1],...tongue,lid[4],lid[5]);
          weld(lid[0],lid[5]);weld(lid[2],lid[3]);
        }else{
          for(let k=0;k<=24;k++){
            const t=k*Math.PI/24;
            const p=pt(middle-radius*Math.cos(t),-radius*Math.sin(t));
            edge.push(p);base.push(p);
          }
        }
        edge.push(pt(right,0));base.push(pt(right,0));
        edges[j].push(...(i===0?edge:edge.slice(1)));
        body.push(...(j?base.reverse():base));
      }
      face(id,'wall',body,i);
      weld([right,upper],[right,lower]);
    }
    const bevel=Math.min(h*.14,glue*.44),end=xs[4];
    const tab=[[end,upper],[bw,upper+bevel],[bw,lower-bevel],[end,lower]];
    face('seam','glue',tab,4);
    const cut=[...edges[0],...tab.slice(1,3),...edges[1].reverse()];
    return {w,d,h,glue,tuck,dust,radius,bw,bh,xs,upper,lower,faces,scores,cut,page,options:o};
  }
  function place(net,f,x,y,t){
    const {w,d,h,upper,lower,xs}=net;
    // Unfold one reverse-tuck strip. Positive Z always goes into the carton.
    const theta=ease(t,0,.49)*Math.PI/2;
    const roll=[-theta,0,theta,theta*2,theta*3][f.panel];
    const c=Math.cos(roll),s=Math.sin(roll);
    let startX,startZ,u;
    if(f.panel===0){startX=0;startZ=0;u=x-d}
    else if(f.panel===1){startX=0;startZ=0;u=x-d}
    else if(f.panel===2){startX=w;startZ=0;u=x-xs[2]}
    else{
      startX=w+Math.cos(theta)*d;startZ=Math.sin(theta)*d;
      if(f.panel===4){startX+=Math.cos(theta*2)*w;startZ+=Math.sin(theta*2)*w}
      u=x-xs[f.panel];
    }
    let X=startX+c*u,Y=y-upper,Z=startZ+s*u;
    if(f.kind==='glue')X+=.18*ease(t,.40,.49)*u/net.glue;
    if(f.side){
      const hinge=f.side===-1?upper:lower;
      const dist=(y-hinge)*f.side;
      // Dust folds first. The tab bends back before the lid comes down.
      const phi=f.kind==='dust'?92*ease(t,.49,.65):90*ease(t,.72,1);
      const psi=f.kind==='tuck'?Math.min(150*ease(t,.59,.79),181-phi):0;
      const far=f.kind==='tuck'?dist-d:0,near=dist-far;
      const inward=near*Math.sin(phi*rad)+far*Math.sin((phi+psi)*rad);
      X-=s*inward;Z+=c*inward;
      Y=(f.side===1?h:0)+f.side*(near*Math.cos(phi*rad)+far*Math.cos((phi+psi)*rad));
    }
    return [X,Y,Z];
  }
  function alternative(net){
    if(net.page.fit)return null;
    const o=net.options, [w,d,h]=[o.width,o.depth,o.height];
    // Try the same object on a different face before asking for a bigger sheet.
    for(const [width,depth,height] of [[d,w,h],[w,h,d],[h,d,w],[d,h,w],[h,w,d]]){
      const params={...o,width,depth,height};
      if(width<15||width>160||height<18||height>200||depth<10||depth>110)continue;
      if(design(params).page.fit)return {kind:'rotate',options:params};
    }
    for(const paper of ['A5','A4','Letter','A3']){
      if(layout(net.bw,net.bh,paper).fit)return {kind:'paper',options:{...o,paper}};
    }
    return null;
  }
  return {design,layout,place,ease,papers,defaults,stockMargin,clean,clamp,mix,alternative};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Carton;
