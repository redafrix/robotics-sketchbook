/* Small pure functions shared by the instrument, CSV export and audit suite. */
const Instrument = (() => {
  'use strict';
  const tasks = ['Approach to grasp', 'Part transfer', 'Part position after transfer',
                 'Approach to release', 'Motion with part'];
  const labels = {
    normal:'Normal', obstruction:'Obstruction', collision:'Collision', fr_collision:'Front collision',
    back_col:'Back collision', front_col:'Front collision', right_col:'Right collision',
    left_col:'Left collision', ok:'OK', moved:'Moved', slightly_moved:'Slightly moved',
    lost:'Lost', collision_in_part:'Collision in part', collision_in_tool:'Collision in tool',
    bottom_collision:'Bottom collision', bottom_obstruction:'Bottom obstruction'
  };
  const names = ['Force magnitude','Torque magnitude','Force X','Force Y','Force Z','Torque X','Torque Y','Torque Z'];
  function read(values) {
    const channels = Array.from({length:6}, (_,axis) =>
      Array.from({length:15}, (_,sample) => values[sample*6 + axis]));
    const mag = start => channels[start].map((x,i) =>
      Math.sqrt(x*x + channels[start+1][i]**2 + channels[start+2][i]**2));
    return [mag(0), mag(3), ...channels];
  }
  function prepare(data) {
    const sequences = data.signals.map((v,id) => {
      const axes = read(v);
      return {id, axes, peak:Math.max(...axes[0]), last:axes[0][14], refs:[]};
    });
    const records = data.files.flatMap((rows,i) => rows.map(([index,label],j) => {
      const row = {file:i+1, num:j+1, id:'LP'+(i+1)+'-'+(j+1), label,
                   title:labels[label], seq:sequences[index]};
      row.seq.refs.push(row);
      return row;
    }));
    return {sequences, records, byId:new Map(records.map(row=>[row.id,row]))};
  }
  // "Copies" means the number of source rows matching all 90 integers globally.
  function subset(records, file=0, copies=0) {
    return records.filter(r => (!file || r.file===file) && (!copies || r.seq.refs.length===copies));
  }
  function unique(rows) {
    const seen=new Set();
    return rows.filter(r => !seen.has(r.seq.id) && seen.add(r.seq.id));
  }
  function axisBounds(values) {
    let high=Math.max(0,...values), low=Math.min(0,...values);
    if(low===high) return {lo:-1,hi:1,ticks:[-1,0,1]};
    const rough=(high-low)/5;
    const power=10**Math.floor(Math.log10(rough));
    const step=[1,1.5,2,2.5,3,4,5,6,8,10].find(c=>c*power>=rough)*power;
    let hi=Math.ceil(high/step)*step, lo=Math.floor(low/step)*step;
    const count=Math.round((hi-lo)/step)+1;
    return {lo,hi,ticks:Array.from({length:count}, (_,i)=>Number((lo+i*step).toFixed(3)))};
  }
  function csv(rows) {
    const output=[['trace','file','row','label','sample','Fx','Fy','Fz','Tx','Ty','Tz','force_magnitude','torque_magnitude']];
    rows.forEach((r,idx) => {
      for(let i=0;i<15;i++) {
        const a=r.seq.axes;
        output.push([idx?'B':'A','LP'+r.file,r.num,r.label,i+1,...a.slice(2).map(ch=>ch[i]),a[0][i].toFixed(6),a[1][i].toFixed(6)]);
      }
    });
    return output.map(x=>x.join(',')).join('\r\n')+'\r\n';
  }
  return {tasks,names,labels,read,prepare,subset,unique,axisBounds,csv};
})();
if (typeof module!=='undefined' && module.exports) module.exports=Instrument;
