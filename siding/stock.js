(function(root,factory){
  if(typeof module!=='undefined'&&module.exports)module.exports=factory(require('./rails.js'));
  else root.Stock=factory(root.Rails);
})(this,function(R){
  'use strict';
  const PI=Math.PI,TAU=PI*2;
  const {sin,cos,min,max}=Math;
  const inks={a:'#a8392b',p:'#562348',m:'#34738a',h:'#c57623',l:'#915030',b:'#176657'};
  function tools(c){
    function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
    function finish(fill,col,w){if(fill){c.fillStyle=fill;c.fill()}if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}}
    function box(x,y,w,h,r,fill,col=null,width=1){c.beginPath();c.roundRect(x,y,w,h,r);finish(fill,col,width)}
    function oval(x,y,rx,ry,fill,col=null,w=1,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);finish(fill,col,w)}
    function line(x,y,a,b,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);finish(null,col,w)}
    function poly(points,fill,col=null,w=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill)c.closePath();finish(fill,col,w)}
    function grad(x,y,a,b,...colors){const f=c.createLinearGradient(x,y,a,b);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f}
    function local(x,y,a,s,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
    function ring(x,y,r,fill,col,w){oval(x,y,r,r,fill,col,w)}
    return {rect,box,oval,line,poly,grad,local,ring};
  }
  function cargo(c,id) {
    const {rect,box,oval,line,poly,grad,local,ring}=tools(c);
    if(id==='a'||id==='p'){
      const apple=id==='a';
      for(const [x,y,a,s]of [[-19,-7,-.13,.91],[1,-7,.46,1],[19,-7,-.4,.89],[-17,9,-.6,.95],[4,8,-.25,1.08],[21,10,.5,.75]]){
        local(x,y,a,s,()=>{
          oval(1,2.4,11.3,10.4,'#29111bc4');
          const tint=grad(-8,-8,5,9,...(apple?['#ffb04a','#fa5330','#c9131d','#810d22']:['#d8a4ed','#9d5bc8','#672b95','#3f1e63']));
          if(apple){
            c.beginPath();c.moveTo(0,-8);c.bezierCurveTo(-9,-14,-15,-5,-9,5);c.bezierCurveTo(-7,12,-2,10,0,9);c.bezierCurveTo(6,13,11,5,11,-1);c.bezierCurveTo(11,-9,6,-12,0,-8);c.fillStyle=tint;c.fill();
          }else{
            oval(0,0,10.2,11.5,tint,'#421e55',.75);c.beginPath();c.moveTo(-2,-9);c.quadraticCurveTo(4,-4,2,8);c.strokeStyle='#4b1f6870';c.lineWidth=1.2;c.stroke();
          }
          line(0,-7,-1.7,-12,'#59301d',2.2);oval(3.2,-9.6,4.7,2.35,'#9cc439','#31512d',.65,-.48);
          oval(-5,-4.3,2.6,1.7,apple?'#ffde98':'#e7c2ef',null,0,-.8);
        });
      }
    }else if(id==='m'){
      for(const x of [-16,16]) {
        ring(x+1.6,2.3,15.2,'#152c41');
        ring(x,0,15,grad(x-12,-12,x+11,13,'#fffdf3','#9ed1d6','#639ba9','#376283'),'#1e404e',1.3);
        ring(x-1,-1.7,10.4,'#e6f4e9','#5a8791',1.3);
        ring(x-1,-1.7,7.5,'#fbfff6','#b0c9bd',1.3);
        box(x-7,-3.3,12,3,1.5,'#f8f0ce','#476d76',1);
        for(const y of [-15,15])line(x-4,y,x+4,y,'#b8e4ed',1.8);
      }
    }else if(id==='h'){
      for(const x of [-16,16]) {
        box(x-15,-16,31,34,3,grad(x,-15,x,16,'#fff49b','#f2bf40','#c97c20'),'#704116',1.4);
        for(let i=0;i<37;i++){
          const y=-15+((i*17.41)%31),a=((i*3.93)%20)-11;
          line(x+a-3,y,x+a+6,y+(i%3-1)*1.9,i%2?'#fff5b480':'#8f5f19a0',.85);
        }
        for(const j of [-7,7]){
          line(x+j,-15,x+j,17,'#905425',3.3);line(x+j-1,-15,x+j-1,15,'#fbe273',1.3);
        }
      }
    }else if(id==='l'){
      for(const y of [-13,-3,8,15]){
        const left=y%3?-31:-27,right=y%3?29:32;
        box(left,y-5.8,right-left,12,4,grad(0,y-6,0,y+6,'#a85e26','#eea967','#85441b','#482815'),'#51230e',1);
        oval(left+2,y,3.8,5.1,'#ffd891','#844319',1);
        oval(left+2,y,1.5,2.65,'#bf7434');
        for(let k=0;k<4;k++)line(-23+k*12,y+sin(k*24)*2,-15+k*12,y-1,'#57240f88',.8);
      }
      for(const x of [-14,12]){line(x,-19,x+1,19,'#412424',4);line(x-1,-19,x,19,'#d7ad75',1.3)}
    }else if(id==='b'){
      for(const x of [-17,16]){
        box(x-15,-17,30,36,7,'#3b2115');
        box(x-14,-19,28,34,7,grad(x-14,0,x+14,0,'#87421a','#ecab5f','#b36932','#613414'),'#5a2c15',1.2);
        for(const y of [-11,8]){
          box(x-15,y,30,5,2,grad(x-14,0,x+14,0,'#233c3c','#b9cebe','#385751'),'#233e3d',1);
        }
        ring(x-1,-1.5,2.8,'#563524','#e5b370',1);
        line(x-7,-6,x-7,7,'#71391f',1);
      }
    }
  }
  function engine(c){
    const {rect,box,oval,line,poly,grad,local,ring}=tools(c);
    const brass='#edb657',rivet='#e4c57c',dark='#182724';
    box(-48,-24,96,50,5,'#140f12');
    for(const x of [-32,-5,25])for(const side of [-1,1]){
      const y=side*25;
      box(x-12,y-5,24,10,3,'#201e1c','#151818',1.1);line(x-8,y,x+9,y,'#70423b',2);
    }
    for(const y of [-25,24]){
       box(-44,y-2.5,89,6,2,'#b53526','#591e18',1);line(-39,y-1.6,39,y-1.6,'#ffa85e',1.3);
       for(let i=-35;i<45;i+=11)ring(i,y,1.2,brass);
    }
    for(const x of [-48,45]){
      box(x,-24,6,48,2,'#d33e29','#54201b',1.4);
      for(const z of [-17,17])box(x<0?-54:49,z-5,6,10,1,'#1c2727');
    }
    // A compact steam tank engine, boiler facing the wagons.
    box(-8,-21,52,42,6,grad(0,-21,0,21,'#0e352c','#429975','#126051','#0d3a35','#0d2525'),dark,1.3);
    for(const x of [-1,20,36]){
      box(x,-21,3.6,42,.8,grad(0,-20,0,20,'#64452a','#fff2a5','#c18836','#57291f'),'#583421',.6);
    }
    for(const y of [-13,13])line(-3,y,35,y,brass,1.15);
    ring(10,0,9.3,'#613c1f','#2b1f16',1.1);
    ring(9,-1.8,8.3,grad(3,-9,15,4,'#fff1ac','#daa046','#705020'));
    ring(7.4,-5.5,2.1,'#fff6bb');
    box(-46,-25,38,51,3,'#0b342c','#14302c',1.3);
    for(const y of [-16,11])box(-44,y,34,6,1,'#ffd783','#674820',1.2);
    box(-51,-26.5,42,54,4,grad(-51,-27,-51,27,'#111f25','#445156','#273337','#10191c'),'#0c161b',1.4);
    for(let i=-45;i<-10;i+=8)line(i,-24,i,24,'#758783',.85);
    for(const y of [-23,23])line(-47,y,-12,y,'#73867d',1);
    box(-42,-12,24,24,4,'#192829','#bb8a4b',1.6);
    for(let k=0;k<3;k++)line(-37,-6+k*6,-23,-6+k*6,'#667575',2);
    ring(31,1,11.7,dark,'#493522',2.3);
    ring(30,-1.3,10.7,'#262d29',rivet,2.5);ring(30,-1.6,6.6,'#0d1414');
    oval(43,0,4.8,6.4,'#ffd870','#6d4927',1.2);oval(44,-2,2.8,2.8,'#fffddd');
  }
  function wagon(c,id){
    const {rect,box,oval,line,poly,grad,local,ring}=tools(c);
    box(-41,-22,82,48,2,'#362117','#221814',1);
    for(const x of [-24,24])for(const y of [-24,24]){
      box(x-10,y-4,20,9,3,'#1b2020','#131515',1);line(x-8,y-2,x+7,y-2,'#69584e',1.5);
    }
    for(const x of [-42,42])for(const y of [-14,14])box(x-3,y-4,6,9,1,'#212b27','#111514',1);
    box(-40,-24,80,48,2.8,inks[id],'#36261e',2.2);
    box(-34,-20,68,40,1.5,'#52321c','#e4b56d',2);
    for(let x=-30;x<34;x+=9)rect(x,-18,7,36,'#9d5f30');
    for(const y of [-24,21])line(-38,y,38,y,'#ffdea3',1.4);
    cargo(c,id);
    for(const x of [-36,36])for(const y of [-20,20]){
      box(x-3,y-3,6,6,1,'#34413b');ring(x-.7,y-.8,1.5,'#f8c278');
    }
  }
  function sprite(c,item,cast=true){
    const {local,box}=tools(c);
    const {x,y,a,id}=item;
    if(cast){
      for(const [dx,dy,color]of [[7,9,'#261d1842'],[4,6,'#140f1577'],[2,3,'#170c1488']]){
        local(x+dx,y+dy,a,.91,()=>{const half=id==='!'?50:41;box(-half,-26,half*2,54,5,color)});
      }
    }
    local(x,y,a,.91,()=>{if(id==='!')engine(c);else wagon(c,id)});
  }
  function rods(c,vehicles) {
    const {line,ring}=tools(c);
    for(let i=1;i<vehicles.length;i++) {
      const a=vehicles[i-1],b=vehicles[i];
      if(Math.hypot(a.x-b.x,a.y-b.y)>R.pitch+2)continue;
      line(a.x,a.y,b.x,b.y,'#192625',8);line(a.x,a.y-1,b.x,b.y-1,'#baa781',2);
      ring((a.x+b.x)*.5,(a.y+b.y)*.5,4.7,'#70513b','#1d1b14',1.2);
      ring((a.x+b.x)*.5-.7,(a.y+b.y)*.5-.7,2.3,'#e7bb72');
    }
  }
  function switches(c,road,secondary=1) {
    const {line,ring,box,poly,local,grad}=tools(c);
    const route=R.routes[road];
    c.save();
    c.beginPath();
    for(let s=40;s<=route.length+28;s+=3){
      const p=route.at(s);
      if(s===40)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);
    }
    c.setLineDash([11,13]);c.lineWidth=4.2;c.strokeStyle='#ffc947';c.stroke();c.restore();
    for(const i of [0,1]){
      const [x,y]=R.switches[i];
      const active=i===0?road===0:secondary===2;
      const side=i===0?-1:1, art=R.routes[i===0?0:2];
      const pivot=x-R.start;
      for(const z of [-1,1]){
        const points=[];
        for(let j=0;j<=96;j+=3){
          const p=art.at(pivot+j);
          const base=active?p:{x:x+j,y,a:0};
          points.push([base.x-Math.sin(base.a)*z*13,base.y+Math.cos(base.a)*z*13]);
        }
        poly(points,null,'#42311f',5);poly(points,null,'#eed68e',2.5);
      }
      const [tx,ty]=R.levers[i];
      line(tx+9,y-side*9,tx+9,ty,'#352f27',5);line(tx+8,y-side*9,tx+8,ty,'#b4b2a1',1.6);
      ring(tx+2,ty+4,20,'#38241e55');ring(tx,ty,19.5,'#152f30','#261f1b',2);
      ring(tx,ty,15.6,'#f0e2b4','#937141',1.4);
      const dx=active?.66:1,dy=active?.75*side:0;
      line(tx-dx*10,ty-dy*10,tx+dx*10,ty+dy*10,'#162c2e',5);
      poly([[tx+dx*13,ty+dy*13],[tx+dx*2-dy*7,ty+dy*2+dx*7],[tx+dx*2+dy*7,ty+dy*2-dx*7]],'#a53526');
      ring(tx-dx*9,ty-dy*9,3.8,'#d49635','#694f2e',1.1);
    }
  }
  function smoke(c,engine,elapsed,moving) {
    const {ring}=tools(c);
    if(!moving)return;
    const x=engine.x+cos(engine.a)*30,y=engine.y+sin(engine.a)*30;
    for(let j=0;j<4;j++) {
      const t=((elapsed+j*113)%480)/480;
      const dx=-18*t-12*t*t,dy=-30*t-14*t*t;
      c.save();c.globalAlpha=.6*(1-t);
      ring(x+dx,y+dy,5+7*t,'#fff5e0');
      ring(x+dx+5*t,y+dy+3*t,5+5*t,'#f6ead1');c.restore();
    }
  }
  function draw(c,frame,road,secondary=1) {
    c.save();c.lineCap='round';c.lineJoin='round';
    switches(c,road,secondary);
    rods(c,frame.parked);rods(c,frame.train);
    for(const item of frame.parked)sprite(c,item);
    for(const item of frame.train)sprite(c,item);
    smoke(c,frame.train[0],frame.elapsed,frame.direction);
    c.restore();
  }
  return {draw,engine,wagon,sprite,cargo,tools};
});
