(function(root,factory){
  if(typeof module!=='undefined' && module.exports) module.exports=factory(require('./draft.js'));
  else root.LoomSheet=factory(root.Draft);
})(this,function(D) {
  function sheet(draft) {
    // Limit the printable content to a validated, fixed-size colour draft.
    const d=D.decode(D.encode(draft)), title=D.pattern(d), grid=36;
    const elements=[];
    function text(x,y,value,size=17,weight=400,fill='#381c30',anchor='start') {
      elements.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" font-weight="'+weight+'" fill="'+fill+'">'+value+'</text>');
    }
    function box(x,y,w,h,fill,stroke='#e1dad4') {
      elements.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'"/>');
    }
    const digit=(x,y,n)=>text(x+grid/2,y+24,n,18,700,'#fff','middle');
    const ink='#3b2036', pale='#f5f2ef', plum='#952743';
    const x0=56, x1=x0+8*grid+14,y0=215,y1=y0+4*grid+14;
    text(55,66,'Selvedge',37,700);text(749,64,title,26,700,ink,'end');
    text(56,102,'Rising shed on four shafts. Repeat the eight ends and eight picks as needed.',17);
    text(56,134,'Read ends left to right, picks top to bottom. Shafts are numbered from the bottom.',16);
    text(x0,175,'Threading',18,700);text(x1,175,'Tie-up',18,700);
    for(let i=0;i<8;i++){
      const x=x0+i*grid, y=y1+i*grid;
      box(x,y0-25,grid,18,d.colors[d.ends[i]]);
      box(x1+4*grid+6,y,18,grid,d.colors[d.picks[i]]);
      text(x0-17,y+24,i+1,15,400,ink,'middle');
      text(x+grid/2,y1+8*grid+22,i+1,15,400,ink,'middle');
      for(let j=0;j<4;j++) {
        const wy=y0+j*grid,wx=x1+j*grid;
        const end=(4-j)===d.warp[i], pick=(j+1)===d.weft[i];
        box(x,wy,grid,grid,end?ink:pale);
        if(end)digit(x,wy,4-j);
        box(wx,y,grid,grid,pick?ink:pale);
        if(pick)digit(wx,y,j+1);
      }
      for(let j=0;j<8;j++) {
        const c=D.cross(d,i,j),cy=y1+j*grid;
        box(x,cy,grid,grid,c.color,'#ffffff');
        const rgb=[1,3,5].map(k=>parseInt(c.color.slice(k,k+2),16));
        const strong=rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>152?ink:'#fff';
        text(x+grid/2,cy+23,c.over?'V':'H',14,700,strong,'middle');
      }
    }
    for(let i=0;i<4;i++) {
      const x=x1+i*grid;
      text(x+grid/2,y0-9,i+1,16,700,ink,'middle');
      text(x0-17,y0+i*grid+24,4-i,16,700,ink,'middle');
      for(let j=0;j<4;j++) {
        const active=D.raised(d,4-j,i+1);
        box(x,y0+j*grid,grid,grid,active?plum:pale);
        if(active)digit(x,y0+j*grid,4-j);
      }
    }
    text(x1+4*grid+50,169,'Yarns',18,700);
    for(let i=0;i<4;i++){
      const y=191+42*i;
      box(553,y,27,27,d.colors[i]);
      text(589,y+20,i+1+'    '+d.colors[i].toUpperCase(),17,700);
    }
    text(x1,695,'Treadling',17,700);
    text(554,385,'Lift plan',18,700);
    text(554,409,'Treadle',14);text(635,409,'Lift shafts',14);
    for(let t=1;t<=4;t++){
      text(578,415+t*31,t,17,700);
      text(635,415+t*31,D.lift(d,t).join(', ')||'None',17,400);
    }
    text(554,588,'On top',17,700);
    text(554,616,'V   Vertical warp',16);
    text(554,641,'H   Horizontal weft',16);
    text(56,741,'One repeat',21,700);
    const top=774, step=36;
    const columns=[56,200,344,488,618];
    ['Number','Shaft','Warp yarn','Treadle','Weft yarn'].forEach((label,i)=>text(columns[i],top,label,16,700));
    for(let i=0;i<8;i++) {
      const y=top+step*(i+1)-22;
      box(53,y-1,692,step,i%2===0?'#f7f5f3':'#fff','#fff');
      [i+1,d.warp[i],d.ends[i]+1,d.weft[i],d.picks[i]+1].forEach((n,j)=>text(columns[j]+2,y+23,n,17,400));
    }
    const diagnosis=D.diagnose(d);
    const lines=diagnosis.match(/.{1,78}(?:\s|$)/g)||[diagnosis];
    lines.forEach((s,i)=>text(56,1097+i*19,s,15,700,plum));
    return '<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 800 1131.43" role="img" aria-labelledby="title"><title id="title">'+title+' weaving draft</title><rect width="800" height="1131.43" fill="#fff"/><g font-family="Arial, Helvetica, sans-serif">'+elements.join('')+'</g></svg>';
  }
  return sheet;
});
