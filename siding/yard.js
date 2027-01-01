(function(root,factory){
  if(typeof module!=='undefined'&&module.exports)module.exports=factory();
  else root.Yard=factory();
})(this,function(){
  'use strict';
  const sidings=['Orchard','Mill','Ferry'];
  const freight={a:'Apples',p:'Plums',m:'Milk',h:'Hay',l:'Logs',b:'Barrels'};
  // The headshunt is indexed from engine to points. Each siding is indexed
  // from its points to its buffer. Nothing ever passes through another car.
  const jobs=[
    {name:'Early boat',start:['','ah','lb','pm'],goal:'apm',par:2,road:0,tip:'Pull the apples from Orchard, then push them to Ferry.'},
    {name:'Two at a time',start:['','mpa','lbh',''],goal:'amp',par:4,road:0,tip:'Two wagons can travel together. They keep their order.'},
    {name:'Barrel run',start:['','lh','ap','mb'],goal:'bma',par:6,road:2,tip:'The wagon at the far end of the engine comes off first.'},
    {name:'Turn the tide',start:['','hb','l','map'],goal:'pam',par:7,road:2,tip:'Try leaving one wagon on the engine while you fetch another.'},
    {name:'The long way',start:['','mb','p','hla'],goal:'bhl',par:9,road:2,tip:'Use the two spare sidings to make room at Ferry.'},
    {name:'Market day',start:['','pha','l','bm'],goal:'mpa',par:10,road:0,tip:'The wagon on the right of the order needs to reach the pier first.'},
    {name:'Behind the hay',start:['','ml','p','hba'],goal:'bhl',par:11,road:0,tip:'An extra journey now can save you two later.'},
    {name:'Last sailing',start:['','hal','pmb',''],goal:'bhl',par:13,road:0,tip:'Both stores are full. Borrow the empty pier for a moment.'}
  ];
  function legal(state,move) {
    const {road,dir,k}=move;
    if(![0,1,2].includes(road)||![1,2].includes(k))return false;
    const siding=state[road+1],head=state[0];
    if(dir==='pull')return siding.length>=k && head.length+k<=2;
    if(dir==='push')return head.length>=k && siding.length+k<=3;
    return false;
  }
  function apply(state,move) {
    if(!legal(state,move))throw Error('Illegal transfer');
    const next=state.slice(),{road,dir,k}=move;
    if(dir==='pull'){
      next[0]+=state[road+1].slice(0,k);
      next[road+1]=state[road+1].slice(k);
    }else{
      next[road+1]=state[0].slice(-k)+state[road+1];
      next[0]=state[0].slice(0,-k);
    }
    return next;
  }
  const done=(s,goal)=>s[3]===goal&&!s[0].length;
  const key=s=>s.join('.');
  const options=[];
  for(const dir of ['pull','push'])for(const road of [0,1,2])for(const k of [1,2])options.push({dir,road,k});
  function solve(start,goal) {
    if(done(start,goal))return [];
    const nodes=[{s:start,prev:-1}],seen=new Set([key(start)]);
    for(let i=0;i<nodes.length;i++) {
      const current=nodes[i];
      for(const move of options) {
        if(!legal(current.s,move))continue;
        const s=apply(current.s,move), id=key(s);
        if(seen.has(id))continue;
        seen.add(id);
        const child={s,move,prev:i};
        if(done(s,goal)) {
          const path=[];
          for(let node=child;node.prev>=0;node=nodes[node.prev])path.push(node.move);
          return path.reverse();
        }
        nodes.push(child);
      }
    }
    return null;
  }
  const moved=(s,m)=>m.dir==='pull'?s[m.road+1].slice(0,m.k):s[0].slice(-m.k);
  function instruction(s,m){
    const cargos=[...moved(s,m)].map(v=>freight[v].toLowerCase()).join(' and ');
    return (m.dir==='pull'?'Pull ':'Push ')+cargos+(m.dir==='pull'?' from ':' to ')+sidings[m.road]+'.';
  }
  return {sidings,freight,jobs,legal,apply,done,solve,options,moved,instruction};
});
