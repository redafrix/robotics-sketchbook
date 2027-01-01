(function(root,factory){
  if(typeof module!=='undefined'&&module.exports)module.exports=factory(require('./yard.js'));
  else root.Rails=factory(root.Yard);
})(this,function(Y){
  'use strict';
  const W=1280,H=720, start=112, pitch=108, stop=1096, ends=[157,350,550];
  const switches=[[378,350],[554,350]],levers=[[376,407],[600,287]];
  const routes=[];
  // Measure each curve by arc length. The same centerline supports both
  // rails, sleepers, each bogie and the space between neighbouring buffers.
  function path(road){
    const pts=[];
    function point(x,y) {
      const prev=pts.at(-1),s=prev?prev.s+Math.hypot(x-prev.x,y-prev.y):0;
      pts.push({x,y,s});
    }
    function line(x){
      const p=pts.at(-1);for(let i=p.x+3;i<x;i+=3)point(i,p.y);
      point(x,p.y);
    }
    function curve(b,c,d){
      const a=pts.at(-1);
      for(let i=1;i<=200;i++){
        const t=i/200,u=1-t;
        const axis=(v,n)=>u*u*u*v+3*u*u*t*b[n]+3*u*t*t*c[n]+t*t*t*d[n];
        point(axis(a.x,0),axis(a.y,1));
      }
    }
    point(start,350);
    if(road===0){line(switches[0][0]);curve([528,350],[556,157],[730,157])}
    if(road===2){line(switches[1][0]);curve([686,350],[699,550],[871,550])}
    line(stop);
    const length=pts.at(-1).s;
    function at(s) {
      if(s<=0)return {x:start+s,y:350,a:0};
      if(s>=length)return {x:stop+s-length,y:ends[road],a:0};
      let lo=0,hi=pts.length-1;
      while(hi-lo>1){let mid=(lo+hi)>>1;if(pts[mid].s<=s)lo=mid;else hi=mid}
      const a=pts[lo],b=pts[hi],t=(s-a.s)/(b.s-a.s);
      return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),a:Math.atan2(b.y-a.y,b.x-a.x)};
    }
    return {length,at};
  }
  for(const i of [0,1,2])routes.push(path(i));
  function vehicle(road,s,id) {
    const track=routes[road],a=track.at(s-25),b=track.at(s+25);
    return {id,x:(a.x+b.x)/2,y:(a.y+b.y)/2,a:Math.atan2(b.y-a.y,b.x-a.x),s};
  }
  function parked(state) {
    const result=[];
    for(let i=0;i<3;i++){
      const road=state[i+1];
      for(let j=0;j<road.length;j++)result.push(vehicle(i,routes[i].length-(road.length-1-j)*pitch,road[j]));
    }
    return result;
  }
  function train(road,s,cars) {
    return [...('!'+cars)].map((id,i)=>vehicle(road,s+i*pitch,id));
  }
  function transfer(state,m) {
    const next=Y.apply(state,m);
    const distance=routes[m.road].length-(state[0].length+state[m.road+1].length)*pitch;
    const run=470+distance*.58,pause=152,duration=run*2+pause;
    // Accelerate, cruise, then brake into contact before reversing.
    function ease(t) {
      const b=.23;
      if(t<=0)return 0;if(t>=1)return 1;
      return t<b?t*t/(2*b*(1-b)):t>1-b?1-(1-t)**2/(2*b*(1-b)):(t-.5*b)/(1-b);
    }
    function frame(ms) {
      const joined=ms>=run+pause*.5, target=joined?next:state;
      const t=joined?(duration-ms)/run:ms/run, s=distance*ease(t);
      return {distance:s,joined,parked:parked(target),train:train(m.road,s,target[0]),
        direction:t<=0||t>=1?0:joined?-1:1,elapsed:ms};
    }
    return {next,distance,run,pause,duration,frame};
  }
  function rest(state,road){return {distance:0,parked:parked(state),train:train(road,0,state[0]),direction:0,elapsed:0}}
  // Return the nearest siding only if the pointer is over a usable branch.
  function hit(x,y) {
    let best=null, dist=Infinity;
    for(let r=0;r<3;r++) {
      const route=routes[r];
      for(let s=380;s<=route.length+64;s+=12){
        const p=route.at(s);
        if(p.x<610&&r!==0)continue;
        const dd=Math.hypot(p.x-x,p.y-y);
        if(dd<dist){best=r;dist=dd}
      }
    }
    return dist<82?best:null;
  }
  return {W,H,start,pitch,stop,ends,switches,levers,routes,vehicle,train,parked,transfer,rest,hit};
});
