/* A rising-shed draft. Ends run left to right, picks top to bottom.
   Internally, shaft 1 is bit 0 of each treadle's lift mask. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Draft = api;
})(this, function () {
  'use strict';
  const SIZE = 8, SHAFTS = 4;
  const straight = [1,2,3,4,1,2,3,4], point = [1,2,3,4,4,3,2,1];
  const twill = [3,6,12,9], plain = [5,10,5,10];
  const presets = [
    {name:'Diamonds', warp:point, weft:point, ties:twill, ends:'00020002', picks:'11131113'},
    {name:'Twill', warp:straight, weft:straight, ties:twill, ends:'00002002', picks:'11113113'},
    {name:'Houndstooth', warp:straight, weft:straight, ties:twill, ends:'00001111', picks:'00001111'},
    {name:'Plain weave', warp:straight, weft:straight, ties:plain, ends:'00220022', picks:'11131113'},
    {name:'Basket', warp:straight, weft:straight, ties:[3,3,12,12], ends:'00002222', picks:'11113333'},
  ];
  const dyes = [
    {name:'Pomegranate', colors:['#973040','#f9deaa','#481e43','#d97b4b']},
    {name:'Lichen', colors:['#233d3c','#e7e2bb','#91a575','#d7a729']},
    {name:'Cornflower', colors:['#283f8b','#f4e3c9','#8392c3','#f97464']},
    {name:'Graphite', colors:['#2f3035','#f2ebdd','#7d746a','#c2b9ae']},
    {name:'Damson', colors:['#3b214e','#ffc6cc','#b73a71','#ffe263']},
  ];
  const clone = v => JSON.parse(JSON.stringify(v));
  function preset(index=0, colors=dyes[0].colors) {
    const p = presets[index];
    return {warp:[...p.warp], weft:[...p.weft], ties:[...p.ties],
      ends:[...p.ends].map(Number), picks:[...p.picks].map(Number), colors:[...colors]};
  }
  function pattern(d) {
    const i=presets.findIndex(p=>p.ends===d.ends.join('') && p.picks===d.picks.join('') && p.warp.every((v,i)=>d.warp[i]===v) &&
      p.weft.every((v,i)=>d.weft[i]===v) && p.ties.every((v,i)=>v===d.ties[i]));
    return i===-1?'Custom':presets[i].name;
  }
  function decode(str) {
    if (str.length>8192) throw Error('This file is too large for a Selvedge draft.');
    let parsed;
    try {parsed=JSON.parse(str)} catch {throw Error('Choose a JSON draft saved from Selvedge.')}
    if (!parsed || parsed.format!=='selvedge-1' || !parsed.draft) throw Error('Choose a Selvedge draft, version 1.');
    const d = parsed.draft, out={};
    const int=(lo,hi)=>v=>Number.isInteger(v)&&v>=lo&&v<=hi;
    for (const [k,length,valid] of [
      ['warp',8,int(1,4)],['weft',8,int(1,4)],['ties',4,int(0,15)],
      ['ends',8,int(0,3)],['picks',8,int(0,3)],['colors',4,v=>typeof v==='string'&&/^#[a-fA-F0-9]{6}$/.test(v)]
    ]) {
      if (!Array.isArray(d[k])||d[k].length!==length||!d[k].every(valid)) throw Error('Check the '+k+' in your draft.');
      out[k]=d[k].slice();
    }
    out.colors=out.colors.map(c=>c.toLowerCase());
    return out;
  }
  const encode = d => JSON.stringify({format:'selvedge-1', draft:d}, null, 2);
  const raised = (d,shaft,treadle) => !!(d.ties[treadle-1] & (1<<(shaft-1)));
  function cross(d,x,y) {
    const i=(x%8+8)%8, j=(y%8+8)%8, shaft=d.warp[i], treadle=d.weft[j];
    const over=raised(d,shaft,treadle);
    return {i,j,shaft,treadle,over,color:d.colors[over?d.ends[i]:d.picks[j]]};
  }
  function map(d) {
    return d.weft.map((t,y)=>d.warp.map((s,x)=>raised(d,s,t)));
  }
  function inspect(d) {
    const cloth=map(d);
    const looseEnds=[],loosePicks=[];
    let longest=0;
    for (const row of [false,true]) {
      for (let k=0;k<8;k++) {
        const at=i=>row?cloth[k][i%8]:cloth[i%8][k];
        let run=1, max=1;
        for (let i=1;i<16;i++) {
          run=at(i)===at(i-1)?run+1:1;
          max=Math.max(max,run);
        }
        if (max>=8) (row?loosePicks:looseEnds).push(k+1);
        else longest=Math.max(longest,max);
      }
    }
    return {looseEnds,loosePicks,longest,bound:!(looseEnds.length+loosePicks.length)};
  }
  const lift = (d,t) => [1,2,3,4].filter(s=>raised(d,s,t));
  function diagnose(d) {
    const q=inspect(d);
    if (!q.bound) {
      const bad=[];
      if(q.looseEnds.length) bad.push((q.looseEnds.length===1?'end ':'ends ')+q.looseEnds.join(', '));
      if(q.loosePicks.length) bad.push((q.loosePicks.length===1?'pick ':'picks ')+q.loosePicks.join(', '));
      return 'Loose '+bad.join(' and ')+'. Try changing the tie-up.';
    }
    return 'Longest float covers '+q.longest+' '+(q.longest===1?'thread':'threads')+' across repeats.';
  }
  function effect(d,x,y) {
    const c=cross(d,x,y);
    return 'End '+(c.i+1)+', pick '+(c.j+1)+'. Treadle '+c.treadle+(c.over?' lifts':' leaves')+
       ' shaft '+c.shaft+(c.over?'':' down')+', so the '+(c.over?'warp':'weft')+' is on top.';
  }
  return {SIZE,SHAFTS,clone,presets,dyes,preset,pattern,decode,encode,raised,cross,map,inspect,lift,diagnose,effect};
});
