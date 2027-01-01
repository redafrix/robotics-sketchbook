/* One vector drawing model for the SVG, metric PDF and carton texture. */
'use strict';
const Drawing = (function(L){
  const round=v=>Math.round(v*10000)/10000;
  const polygon=pts=>[...pts.map(([x,y],i)=>[i?'L':'M',x,y]),['Z']];
  const stroke=pts=>pts.map(([x,y],i)=>[i?'L':'M',x,y]);
  const circle=(x,y,r,s=r)=>{
    const a=.55228475*r,b=.55228475*s;
    return [['M',x+r,y],['C',x+r,y+b,x+a,y+s,x,y+s],['C',x-a,y+s,x-r,y+b,x-r,y],['C',x-r,y-b,x-a,y-s,x,y-s],['C',x+a,y-s,x+r,y-b,x+r,y],['Z']];
  };
  function commands(text){
    const tokens=text.match(/[MLCZ]|-?(?:\d*\.)?\d+/g),result=[];
    for(let i=0;i<tokens.length;){
      const op=tokens[i++],len={M:2,L:2,C:6,Z:0}[op];
      if(len===undefined)throw new Error('Expected an absolute path command');
      result.push([op,...tokens.slice(i,i+len).map(Number)]);i+=len;
    }
    return result;
  }
  function transform(path,m){
    const [a,b,c,d,e,f]=m;
    return path.map(row=>{
      const cmd=[row[0]];
      for(let i=1;i<row.length;i+=2){
        cmd.push(row[i]*a+row[i+1]*c+e,row[i]*b+row[i+1]*d+f);
      }
      return cmd;
    });
  }
  function multiply(m,n){
    const [a,b,c,d,e,f]=m,[g,h,i,j,k,l]=n;
    return [a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];
  }
  function supported(s){return [...s].every(c=>Object.hasOwn(L[0][1],c))}
  class Pen {
    constructor(drawings=[],mat=[1,0,0,1,0,0]){this.drawings=drawings;this.mat=mat}
    move(x,y,sx=1,sy=sx,angle=0){
      const t=angle*Math.PI/180,u=Math.cos(t),v=Math.sin(t);
      return new Pen(this.drawings,multiply(this.mat,[sx*u,sx*v,-sy*v,sy*u,x,y]));
    }
    shape(d,fill=null,ink=null,weight=.15,dash=null){
      const [a,b,c,e]=this.mat;
      this.drawings.push({d:transform(typeof d==='string'?commands(d):d,this.mat),fill,ink,weight:Math.sqrt(Math.abs(a*e-b*c))*weight,dash});
    }
    line(d,c,w,dash=null){this.shape(d,null,c,w,dash)}
    dot(x,y,r,c,s=r){this.shape(circle(x,y,r,s),c)}
    rect(x,y,w,h,c){this.shape(polygon([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]),c)}
    label(text,x,y,size,limit,ink,face=0){
      const [upm,chars]=L[face];
      const glyphs=Array.from(text,c=>chars[c]||chars['?']).filter(Boolean);
      const width=glyphs.reduce((sum,g)=>sum+g[0],0);
      if(!width)return;
      const scale=Math.min(size/upm,limit/width);
      const q=this.move(x-width*scale/2,y,scale,-scale);
      let offset=0;
      for(const [adv,path] of glyphs){if(path.length)q.move(offset,0).shape(path,ink);offset+=adv}
    }
  }
  const themes={
    fig:{base:'#54223f',side:'#66294a',inside:'#ffeace',leaf:'#809773',light:'#bad09c',gold:'#f0c985',fruit:'#a23457',skin:'#4b173c',flesh:'#fb836f',bright:'#ffe3a2',seed:'#8e183f'},
    dawn:{base:'#f8d4cd',side:'#f1b6ab',inside:'#fff7db',leaf:'#397469',light:'#78a980',gold:'#903c53',fruit:'#a93151',skin:'#572240',flesh:'#fd8a54',bright:'#ffedaf',seed:'#91222f'},
    pine:{base:'#113f3d',side:'#1d5651',inside:'#fae6c6',leaf:'#75a68c',light:'#b4cf84',gold:'#ffc276',fruit:'#b64237',skin:'#732831',flesh:'#f78955',bright:'#ffe3a2',seed:'#8c2833'},
    plain:{base:'#fffdfa',side:'#fffdfa',inside:'#fffdfa',gold:'#524538'}
  };
  function sprig(p,x,y,s,a,tone,vein){
    const q=p.move(x,y,s,s,a);
    q.shape('M 0 0 C -46 -31 -66 -113 -14 -171 C 5 -192 9 -209 13 -221 C 23 -183 53 -156 57 -105 C 61 -58 32 -17 0 0 Z',tone);
    q.line('M 0 7 C 10 -54 -14 -148 11 -208',vein,3);
    for(let i=0;i<9;i++){
      const yn=-18-i*19,xn=2.2-5*Math.sin(i/9*Math.PI)+i*.31;
      const length=23+20*Math.sin(i/8*Math.PI)-i*.7;
      for(const dir of [-1,1]){
        const endX=xn+dir*length*.92,endY=yn-length*.85;
        q.line([['M',xn,yn],['C',xn+dir*6,yn-9,endX*.8,endY+5,endX,endY]],vein,i%3===0?2.3:1.55);
        if(i>1&&i<6)q.line([['M',xn+dir*12,yn-14],['L',endX*.8,endY-5]],vein,1.1);
      }
    }
  }
  function fruit(p,x,y,s,a,c,sliced){
    const q=p.move(x,y,s,s,a);
    const pear='M -11 -133 C -11 -90 -64 -69 -91 -34 C -143 34 -93 114 -6 113 C 70 117 137 47 94 -29 C 73 -64 17 -98 13 -133 Z';
    q.shape('M -8 -127 L -19 -158 L 6 -162 L 12 -128 Z',c.light,c.skin,2);
    q.shape(pear,sliced?c.skin:c.fruit,c.gold,3.5);
    if(!sliced){
      for(let i=-5;i<=5;i++){
        q.line([['M',i*1.9,-117],['C',i*4.6,-71,i*26,-31,i*18,44],['C',i*14,81,i*6,101,i*3,107]],i%2?c.skin:c.flesh,i%2?3:1.8);
      }
      for(let i=0;i<39;i++){
        const a=i*2.399,r=Math.sqrt(i/39)*81;
        q.dot(Math.cos(a)*r,Math.sin(a)*r+17,i%3?1.4:2.5,c.bright);
      }
      return;
    }
    q.move(0,0,.92,.92).shape(pear,c.bright);
    q.move(-1,4,.82,.83).shape(pear,c.flesh);
    q.shape('M -6 -83 C -4 -44 -55 -13 -50 31 C -47 68 -1 84 26 56 C 58 26 26 -20 -6 -83 Z',c.fruit);
    q.shape('M -4 -58 C -7 -12 23 14 12 38 C 7 53 -14 52 -20 36 C -29 13 -6 -24 -4 -58 Z',c.bright);
    for(let i=0;i<112;i++){
      const t=i*2.39996323,r=.28+.64*Math.sqrt(i/112);
      const px=84*Math.sin(t)*r*(Math.cos(t)<0?.92:1),py=82*Math.cos(t)*r+12;
      if(Math.abs(px)<14&&py<45)continue;
      q.move(px,py,1,1,-t*180/Math.PI).dot(0,0,i%3?2.3:3,i%4===0?c.bright:c.seed,4.2);
    }
    for(let i=0;i<20;i++){
      const a=i*2*Math.PI/20;
      q.line([['M',77*Math.cos(a),16+73*Math.sin(a)],['L',61*Math.cos(a),13+55*Math.sin(a)]],c.bright,1.55);
    }
  }
  function petal(p,x,y,s,c){
    const q=p.move(x,y,s,s);
    for(let j=0;j<6;j++){
      q.move(0,0,1,1,j*60).shape('M 0 0 C -35 -32 -11 -74 0 -79 C 11 -74 35 -32 0 0 Z',c);
    }
  }
  function side(p,c,columns=1,rows=1){
    for(let j=0;j<4*rows;j++)for(let i=-1;i<2*columns+1;i++){
      const x=45+i*110+(j%2)*55,y=70+j*145;
      const q=p.move(x,y,.5);
      q.line('M 0 -143 C 4 -78 68 -38 108 0 C 64 48 10 69 0 144 C -6 61 -79 49 -111 1 C -69 -37 -11 -69 0 -143 Z',c.gold,2);
      petal(q,0,0,.64,c.gold);
      q.dot(0,0,7,c.base);
      for(const sx of [-1,1])for(const sy of [-1,1])q.dot(sx*46,sy*45,3,c.gold);
      q.dot(0,90,4.5,c.gold);q.dot(0,-90,4.5,c.gold);
    }
  }
  function botanical(q,c,text,ratio){
    q.line('M 21 29 L 148 29 M 252 29 L 379 29 M 20 29 L 20 360 M 380 29 L 380 349',c.gold,1.9);
    q.line('M 29 38 L 123 38 M 277 38 L 371 38 M 29 38 L 29 302 M 371 38 L 371 279',c.gold,1);
    q.move(200,165,1/ratio,1).label(text,0,0,112,337*ratio,c.base==='#f8d4cd'?c.gold:c.inside);
    q.line('M 130 210 L 183 210 M 217 210 L 270 210',c.gold,1.9);
    petal(q,200,210,.15,c.gold);
    q.line('M -28 557 C 88 555 159 453 195 383 C 241 289 325 343 391 241',c.gold,7);
    sprig(q,159,459,.96,-51,c.leaf,c.base);
    sprig(q,198,376,.7,-26,c.light,c.base);
    sprig(q,245,325,.74,71,c.leaf,c.base);
    sprig(q,157,472,.78,125,c.light,c.base);
    sprig(q,100,514,.78,-62,c.leaf,c.base);
    fruit(q,138,420,.82,13,c,false);
    fruit(q,267,464,1.04,-18,c,true);
    sprig(q,195,559,.68,-98,c.leaf,c.base);
    sprig(q,103,515,.83,-141,c.light,c.base);
    sprig(q,344,571,.66,33,c.leaf,c.base);
    for(const [x,y,s] of [[308,248,.11],[67,274,.14],[216,280,.07],[38,486,.09],[182,538,.12]])petal(q,x,y,s,c.gold);
  }
  function detail(g,face,style,text){
    const p=new Pen(g.paths), [x,y,r,b]=face.bounds,w=r-x,h=b-y;
    const c=themes[style],blank=style==='plain';
    if(face.kind==='glue'){
      p.rect(x,y,w,h,'#ffffff');
      for(let i=-w;i<h;i+=2)p.line([['M',x,y+i],['L',x+w,y+i+w]],'#ab9698',.16);
      const q=p.move(x+w/2,y+h/2,1,1,-90);
      q.rect(-5,-1.9,10,3.8,'#ffffff');q.label('Glue',0,.82,2.7,8.5,'#453538',1);
      return;
    }
    const flank=face.id==='left'||face.id==='right';
    p.rect(x-.08,y-.08,w+.16,h+.16,flank?c.side:c.base);
    if(blank)return;
    const q=p.move(x,y,w/400,h/580);
    if(face.id==='front'){
      const ratio=(w/400)/(h/580);
      if(ratio>1.45){
        const scale=h/580;
        const margin=(w-400*scale)/2;
        const tiles=Math.max(1,Math.round(margin/(h*.35)));
        const cell=margin/tiles;
        for(const offset of [0,w-margin])side(p.move(x+offset,y,cell/220,h/580),c,tiles);
        p.rect(x+margin,y,400*scale,h,c.base);
        botanical(p.move(x+margin,y,scale),c,text,1);
      }else if(ratio<.75){
        const scale=w/400,extra=(h-580*scale)/2;
        botanical(p.move(x,y+extra,scale),c,text,1);
        for(const yPos of [y+extra*.60,y+h-extra*.66]){
          const k=p.move(x+w/2,yPos,Math.min(extra/260,w/630));
          petal(k,0,0,.83,c.gold);k.dot(0,0,8,c.base);
          for(const d of [-1,1])k.line(stroke([[d*100,0],[d*208,0]]),c.gold,3.8);
        }
      }else botanical(q,c,text,ratio);
    }else if(flank){
      const columns=Math.max(1,Math.round(w/(h*.38))),rows=Math.max(1,Math.round(h/(w*2.63)));
      const cellW=w/columns,cellH=h/rows;
      side(p.move(x,y,cellW/220,cellH/580),c,columns,rows);
    }else if(face.id==='back'){
      const k=p.move(x+w/2,y+h*.482,Math.min(w/400,h/580));
      k.shape('M 0 -201 C 104 -198 141 -132 139 0 C 141 130 87 199 0 195 C -80 199 -141 130 -139 0 C -141 -130 -103 -199 0 -201 Z',c.inside,c.gold,4);
      k.label('For you',0,-55,62,203,c.skin);
      for(let j=0;j<3;j++)k.line([['M',-97,j*40-3],['L',97,j*40-3]],c.skin,1.5);
      petal(k,0,146,.24,c.fruit);petal(k,0,-141,.24,c.fruit);
      for(const dir of [-1,1]){
        sprig(k,dir*154,-98,.52,dir*16,c.leaf,c.base);
        sprig(k,dir*154,102,.52,180-dir*16,c.leaf,c.base);
        k.dot(dir*169,0,7,c.gold);
      }
    }else if(face.kind==='lid'){
      const k=p.move(x+w/2,y+h/2,Math.min(w,h)/240);
      petal(k,0,0,.86,c.gold);k.dot(0,0,9,c.base);
      k.line(circle(0,0,87),c.gold,2.3);
      k.line(circle(0,0,94),c.gold,1.1);
    }else if(face.kind==='dust'){
      const blend=p.move(x,y,w/220,h/220);
      for(let i=-160;i<250;i+=19)blend.line([['M',i,0],['L',i+144,220]],c.side,7);
    }else if(face.kind==='tuck'){
      for(let i=0;i<8;i++)q.dot(38+46*i,288,7,c.gold,17);
    }
  }
  function groups(net,template=false){
    const style=net.options.finish||'fig',title=net.options.title??'Figue';
    if(!themes[style]||!supported(title))throw new RangeError('Check the print design and lettering.');
    const out=[];
    for(const face of net.faces){
      const g={id:face.id,clip:polygon(face.points),paths:[]};
      detail(g,face,style,title);out.push(g);
    }
    if(template){
      const g={id:'guides',paths:[]},p=new Pen(g.paths);
      const calX=net.d+net.w/2,calY=net.upper*.45;
      p.line(stroke([[calX-5,calY],[calX+5,calY]]),'#27242a',.18);
      for(const x of [calX-5,calX+5])p.line(stroke([[x,calY-1.1],[x,calY+1.1]]),'#27242a',.18);
      p.label('10 mm',calX,calY+3.1,2.7,11,'#27242a',1);
      p.line(polygon(net.cut),'#ffffff',.42);
      for(const line of net.scores)p.line(stroke(line),'#ffffff',.42);
      out.push(g);
      const cut={id:'cut',paths:[]},crease={id:'score',paths:[]};
      new Pen(cut.paths).line(polygon(net.cut),'#41202d',.19);
      const score=new Pen(crease.paths);
      for(const points of net.scores)score.line(stroke(points),'#16546e',.19,[1.45,.89]);
      out.push(cut,crease);
    }
    return out;
  }
  function fmt(d){return d.map(([code,...v])=>code+v.map(round).join(' ')).join('')}
  function svg(net,{template=true,texture=false,zoom=8,content=null}={}){
    if(template&&!net.page.fit)throw new RangeError('Template does not fit on this sheet.');
    const width=template?net.page.width:net.bw,height=template?net.page.height:net.bh;
    const dims=texture?'width="'+Math.ceil(width*zoom)+'" height="'+Math.ceil(height*zoom)+'" preserveAspectRatio="none"':'width="'+width+'mm" height="'+height+'mm"';
    let markup='<svg xmlns="http://www.w3.org/2000/svg" '+dims+' viewBox="0 0 '+width+' '+height+'"><title>Foldline carton</title><g stroke-linejoin="round" stroke-linecap="round"';
    if(template)markup+=' transform="translate('+round(net.page.x)+' '+round(net.page.y)+')"';
    markup+='>';
    for(const group of content||groups(net,template)){
      if(group.clip)markup+='<clipPath id="clip-'+group.id+'"><path d="'+fmt(group.clip)+'"/></clipPath>';
      markup+='<g id="'+group.id+'"'+(group.clip?' clip-path="url(#clip-'+group.id+')"':'')+'>';
      for(const op of group.paths){
        markup+='<path d="'+fmt(op.d)+'" fill="'+(op.fill||'none')+'"';
        if(op.ink)markup+=' stroke="'+op.ink+'" stroke-width="'+round(op.weight)+'"';
        if(op.dash)markup+=' stroke-dasharray="'+op.dash.join(' ')+'"';
        markup+='/>';
      }
      markup+='</g>';
    }
    return markup+'</g></svg>';
  }
  function pdf(net){
    if(!net.page.fit)throw new RangeError('Choose a sheet that fits the net.');
    const unit=72/25.4,page=net.page;
    const points=n=>Math.round(n*unit*1e7)/1e7;
    const path=d=>d.map(([code,...v])=>v.map(round).join(' ')+' '+({M:'m',L:'l',C:'c',Z:'h'}[code])).join('\n')+'\n';
    const color=h=>[1,3,5].map(i=>round(parseInt(h.slice(i,i+2),16)/255)).join(' ');
    let stream='q\n'+unit+' 0 0 '+(-unit)+' '+points(page.x)+' '+points(page.height-page.y)+' cm\n1 j 1 J\n';
    for(const group of groups(net,true)){
      stream+='q\n';
      if(group.clip)stream+=path(group.clip)+'W n\n';
      for(const op of group.paths){
        if(op.fill)stream+=color(op.fill)+' rg\n';
        if(op.ink)stream+=color(op.ink)+' RG\n'+round(op.weight)+' w\n['+(op.dash?op.dash.join(' '):'')+'] 0 d\n';
        stream+=path(op.d)+(op.ink?(op.fill?'B':'S'):'f')+'\n';
      }
      stream+='Q\n';
    }
    stream+='Q\n';
    const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+points(page.width)+' '+points(page.height)+'] /Contents 4 0 R /Resources << >> >>',
      '<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'];
    let doc='%PDF-1.4\n',offsets=[0];
    for(let i=0;i<objects.length;i++){offsets.push(doc.length);doc+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n'}
    const at=doc.length;
    doc+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+
      'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+at+'\n%%EOF\n';
    return doc;
  }
  return {groups,svg,pdf,supported,themes};
})(typeof module!=='undefined'&&module.exports?require('./letters.js'):Lettering);
if(typeof module!=='undefined'&&module.exports)module.exports=Drawing;
