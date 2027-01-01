/* A small CPU yarn shader. The draft determines which of the two continuous
   strands is visible. Lighting, strand twist and the loose ends are synthetic. */
(function(root,factory){
  if(typeof module!=='undefined' && module.exports) module.exports=factory(require('./draft.js'));
  else root.Cloth=factory(root.Draft);
})(this,function(Draft) {
  'use strict';
  const PI = Math.PI, TAU=2*PI;
  const {min,max,abs,sin,cos,sqrt,floor,round}=Math;
  const bound=(x,l,h)=>min(h,max(l,x));
  const mod=(a,n)=>((a%n)+n)%n;
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  function random(seed) {
    return function() {
      seed ^= seed<<13;seed ^= seed>>>17;seed ^= seed<<5;
      return (seed>>>0)/4294967296;
    };
  }
  // Sample an irregularly spun, two-ply yarn. Fine twisting filaments ride
  // on the broader ply shadows. Tint and lighting remain independent.
  const TW=128, TH=2048;
  let yarn;
  function makeYarn() {
    if(yarn) return yarn;
    const r=random(319);
    const out=new Float32Array(TW*TH);
    const hairs=Array.from({length:96},()=>r());
    for(let j=0;j<TH;j++) {
      const t=j/TH, a=t*TAU;
      const wobble=.07*sin(5*a)+.12*sin(2*a+.5)+.01*sin(32*a);
      for(let i=0;i<TW;i++) {
        const u=(i+.5)/TW*2-1;
        const theta=Math.asin(u);
        const phase=2*theta+15*a+wobble;
        const ply=cos(phase), groove=(1-ply)*.5;
        const lane=(phase/TAU)*21+.15*sin(theta*2+5*a)+.08*cos(53*a+u*4);
        const coord=mod(lane,96), bin=floor(coord);
        const filaments=hairs[bin]*(1-(coord-bin))+hairs[(bin+1)%96]*(coord-bin);
        const sheen=.94+.15*sqrt(1-u*u)-.122*u-.24*(u*u)**3;
        const micro=.061*sin(lane*TAU)+.037*sin(17.6*phase+.3*cos(u*3+47*a))
          +.04*cos(9.7*phase+2*theta+.2*sin(17*a))+.19*(filaments-.5)+.085*(r()-.5);
        out[j*TW+i]=sheen*(1+.070*ply-.105*groove**5+micro);
      }
    }
    yarn=out;
    return yarn;
  }
  function geometry(size,count) {
    // Fringe length belongs to the physical thread, so the weave's area
    // remains large for both a whole swatch and the magnified repeat.
    const inset=round(size*(count===8?.106:.077));
    const pitch=(size-2*inset)/count;
    return {size,count,inset,pitch};
  }
  function field(pos,other,n) {
    return .062*sin(1.7*pos/n*TAU+.36*other)+.056*sin(.88*pos+.21*other)
      +.033*sin(.36*pos+.49*other+2.42)+.014*cos(1.7*pos-2.1*other);
  }
  function locate(g,x,y) {
    const u=(x-g.inset)/g.pitch, v=(y-g.inset)/g.pitch;
    const i=floor(u+field(v,u,g.count)), j=floor(v+field(u,v+5,g.count));
    return i<0||j<0||i>=g.count||j>=g.count?null:[i,j];
  }
  // Precalculate the harder parts of surface geometry. Re-dyeing the same
  // cloth reuses the geometry, even if a different treadle is pressed.
  function prepare(size,count) {
    const g=geometry(size,count);
    const {inset,pitch}=g, n=count;
    const rand=random(456327+n);
    const stations=Array.from({length:2*n},()=>({offset:rand()*TH, tone:.935+rand()*.125,
      width:.94+.083*rand(), drift:.015*(rand()-.5), angle:rand()*TAU}));
    const tex=makeYarn();
    const start=floor(inset-.23*pitch), end=size-start, span=end-start;
    const step=span*span;
    const ids=new Uint16Array(step), topW=new Uint8Array(step),topH=new Uint8Array(step);
    const xs=new Int8Array(step),ys=new Int8Array(step);
    
    const cx=new Float32Array(span),cy=new Float32Array(span);
    for(let i=0;i<span;i++){
      cx[i]=(i+start-inset)/pitch;
      cy[i]=(i+start-inset)/pitch;
    }
    function strand(id,t,u,shift) {
      const s=stations[id];
      const width=s.width+.018*sin(3.2*t+s.angle)+.026*sin(1.25*t+s.angle)+.016*sin(.7*t)-.012*cos(7*t+shift);
      const dist=(u+.009*cos(t*3+s.angle)+.006*sin(t*9+shift))/width;
      const cross=bound(floor((dist+.5)*TW),0,TW-1);
      const along=floor((t*(1+s.drift)+.012*sin(t*2.7+s.angle))*TH/16+s.offset+2*shift)&(TH-1);
      const edge=bound((abs(dist)-.465)*18,0,1);
      return tex[along*TW+cross]*s.tone*(1-.64*edge);
    }
    for(let j=0,k=0;j<span;j++) {
      const v=cy[j];
      for(let i=0;i<span;i++,k++) {
        const u=cx[i];
        const x=u+field(v,u,n),y=v+field(u,v+5,n);
        const ix=floor(x),iy=floor(y);
        if(ix<0||iy<0||ix>=n||iy>=n) continue;
        const a=x-ix-.5,b=y-iy-.5;
        const radiance=1.02-.085*(u+.77*v)/n
          +.055*cos((u*.77+v*.54)/n*TAU*1.72-.65)
          +.033*sin((u*.92-v*.06)/n*TAU*3.1)
          +.021*sin((u*.21+v*.91)/n*TAU*2.7+1)
          +.022*sin((u*.71-v*.69)/n*TAU*1.78+1.54)
          +.048*(rand()-.5);
        ids[k]=iy*n+ix+1;
        xs[k]=round(a*250);ys[k]=round(b*250);
        topW[k]=bound(round(149*strand(ix,y,a,ix)*radiance),1,255);
        topH[k]=bound(round(149*strand(iy+n,x,b,iy)*radiance),1,255);
      }
    }
    return {g,start,end,span,ids,topW,topH,xs,ys,stations};
  }
  function paint(ctx,data,d) {
    const {g,start,end,ids,topW,topH,xs,ys}=data;
    const {size,count:n}=g;
    const matrix=Draft.map(d), img=ctx.createImageData(size,size);
    const rgba=img.data;
    const card=d.colors.map(rgb);
    const order=[];
    for (let j=0;j<n;j++) for(let i=0;i<n;i++) {
      const y=j%8,x=i%8;
      const isW=matrix[y][x];
      const sides=isW?[matrix[(y+7)%8][x],matrix[(y+1)%8][x]]:[!matrix[y][(x+7)%8],!matrix[y][(x+1)%8]];
      const across=isW?[!matrix[y][(x+7)%8],!matrix[y][(x+1)%8]]:[matrix[(y+7)%8][x],matrix[(y+1)%8][x]];
      order.push({isW,sides,across,warp:card[d.ends[x]],weft:card[d.picks[y]]});
    }
    for(let j=start,k=0;j<end;j++) for(let i=start,p=(j*size+start)*4;i<end;i++,k++,p+=4) {
      if(!ids[k]) continue;
      const {isW,sides,across,warp,weft}=order[ids[k]-1];
      const a=isW?xs[k]:ys[k],b=isW?ys[k]:xs[k];
      const upper=isW?topW[k]:topH[k], lower=isW?topH[k]:topW[k];
      const cross=abs(a)/125;
      const t=abs(b)/125;
      const transition=sides[b<0?0:1]?0:t*t;
      const bend=1+transition*(b<0?-.225:-.445)-.06*(1-cross)*(b>0?t:0);
      const below=across[a<0?0:1];
      // The next pick peeks through near the edge of a curved strand.
      const edge=bound((cross-.80)*4.2 + (.9-upper/149)*.25 - .15,0,1);
      const occlusion=below?.71:.37;
      const fg=(1-edge)*upper/149*bend, bg=edge*lower/149*occlusion;
      const w=isW?fg:bg, h=isW?bg:fg;
      const light=fg+bg;
      const shine=max(0,light-.79)*29;
      // Ease bright dye toward white for a soft specular response.
      for(let l=0;l<3;l++) {
        const v=warp[l]*w+weft[l]*h+shine+1.8;
        rgba[p+l]=v<218?v:218+37*(1-37/(37+v-218));
      }
      rgba[p+3]=255;
    }
    ctx.putImageData(img,0,0);
  }
  function fringe(ctx,g,d) {
    const {size,count:n,inset:m,pitch:p}=g;
    const rand=random(599+n), colors=d.colors.map(rgb);
    function tone(c,a,b) {
      return 'rgba('+c.map(x=>bound(round(x*a+b),0,255)).join(',')+',1)';
    }
    function stroke(x0,y0,x1,y1,x2,y2,x3,y3,w,color,opacity) {
      ctx.beginPath();ctx.moveTo(x0,y0);ctx.bezierCurveTo(x1,y1,x2,y2,x3,y3);
      ctx.strokeStyle=color;ctx.lineWidth=w;ctx.globalAlpha=opacity;ctx.stroke();
    }
    ctx.save();ctx.lineCap='round';ctx.globalCompositeOperation='destination-over';
    for(let flip=0;flip<2;flip++) {
      ctx.save();
      if(flip){ctx.translate(0,size);ctx.scale(1,-1)}
      for(let i=0;i<n;i++) {
        const c=colors[d.ends[i%8]];
        const x=m+(i+.5-field(flip?n:0,i+.5,n))*p, y=m+.3*p;
        const lean=(rand()-.5)*.64*p, curl=(rand()-.5)*.48*p;
        const length=m*(.64+.26*rand())+.12*p;
        const fibers=max(50,round(p*2.4));
        for(let l=0;l<fibers;l++) {
          const u=rand()-.5;
          const waviness=(rand()-.5)*.14*p;
          const len=length*(.70+.37*rand()),tx=x+lean+u*p*(.60+rand()*.57);
          const shade=(.62+.67*rand()-.15*u-.63*u*u);
          stroke(x+u*p*.88,y,x+u*p*.88+waviness,y-len*.45,
            tx+curl+waviness,y-len*.73,tx,y-len,
            .44+rand()*max(1,p*.032),tone(c,shade,(rand()-.45)*22),.78+rand()*.22);
        }
        for(let l=0;l<7;l++) {
          const u=rand()-.5;
          stroke(x+u*p,y,x+u*p,y-length*.33,x+lean+curl+u*1.65*p,y-length*.87,
            x+lean+u*p*1.45,y-length*(.68+rand()*.4),
            .4+rand()*.57,tone(c,.85+rand()*.35,4),.6);
        }
      }
      ctx.restore();
    }
    // A continuous weft turns back where matching yarns meet. Where the
    // dye changes, render two tucked tails rather than a two-colour loop.
    for(let flip=0;flip<2;flip++) {
      ctx.save();
      if(flip){ctx.translate(size,0);ctx.scale(-1,1)}
      for(let i=0;i<n;i++) {
        const c=colors[d.picks[i%8]];
        const y=m+(i+.5-field(flip?n:0,i+5.5,n))*p;
        const turn=i%2!==flip && i+1<n && d.picks[i%8]===d.picks[(i+1)%8];
        const dy=turn?p*.95:0;
        const reach=turn?.32:.21;
        for(let l=0;l<max(39,p*2.35);l++) {
          const u=rand()-.5, fuzz=(rand()-.5)*.084;
          const y0=y-u*p*.88;
          const tx=m-(reach+u*(turn?.55:.20)+fuzz)*p;
          const shade=.69+.25*rand()-.28*u*u-.20*u;
          const tint=tone(c,shade,(rand()-.54)*22);
          if(turn) {
            const y1=y+dy+u*p*.88;
            stroke(m+.47*p,y0,tx-.25*p,y0,tx-.26*p,y1,m+.46*p,y1,.55+rand()*p*.038,tint,.95);
          } else {
            stroke(m+.47*p,y0,m+.16*p,y0,tx,y0,tx+.09*p,y0+.17*p*(.53-u),.48+rand()*p*.036,tint,.91);
          }
        }
        if(turn) i++;
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function filaments(ctx,g,d) {
    const {size,count:n,inset:m,pitch:p}=g;
    const rand=random(7812+n);
    const matrix=Draft.map(d);
    ctx.save();ctx.lineCap='round';
    for(let i=0;i<n;i++) for(let j=0;j<n;j++) {
      const w=matrix[j%8][i%8];
      const x=m+p*(i+.5-field(j+.5,i+.5,n)), y=m+p*(j+.5-field(i+.5,j+5.5,n));
      const dye=d.colors[w?d.ends[i%8]:d.picks[j%8]];
      ctx.save();ctx.translate(x,y);
      if(w)ctx.rotate(PI/2);
      for(let k=0;k<max(5,p*.27);k++) {
        const t=(rand()-.5)*p, a=(rand()-.5)*p;
        const len=(.43+rand())*p, curl=(rand()-.45)*p*.42;
        const loose=k===0&&rand()>.42;
        ctx.beginPath();ctx.moveTo(t-len*.5,a);
        ctx.bezierCurveTo(t-.26*len,a-curl,t+.26*len,a+curl,t+len*.5,a+curl*(loose?2:1));
        ctx.lineWidth=.25+rand()*.73;
        ctx.strokeStyle=loose?dye:rand()>.51?'#fff5dc':'#210f0e';
        ctx.globalAlpha=loose?.42:.038+rand()*.2;ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function draw(canvas,data,d) {
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,data.g.size,data.g.size);
    paint(ctx,data,d);
    fringe(ctx,data.g,d);
    filaments(ctx,data.g,d);
  }
  return {geometry,locate,prepare,draw};
});
