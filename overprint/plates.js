/* A standard, store-only ZIP. Each stencil is already compressed as a PNG. */
'use strict';
function plateZip(files){
  const words=new Uint32Array(256);
  for(let n=0;n<256;n++){
    let c=n;
    for(let i=0;i<8;i++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;
    words[n]=c>>>0;
  }
  function crc(data){
    let c=0xffffffff;
    for(const v of data)c=(c>>>8)^words[(c^v)&255];
    return (c^0xffffffff)>>>0;
  }
  const encoder=new TextEncoder(),parts=[],entries=[];
  const now=new Date(),date=(Math.max(0,now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
  const time=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1);
  let at=0, size=0;
  for(const [name,data] of files){
    const filename=encoder.encode(name);
    function header(directory){
      const offset=directory?46:30;
      const a=new Uint8Array(offset+filename.length), d=new DataView(a.buffer);
      const put=(n,v)=>d.setUint16(n,v,true),long=(n,v)=>d.setUint32(n,v,true);
      long(0,directory?0x02014b50:0x04034b50);
      if(directory){put(4,20);long(42,at)}
      const base=directory?6:4;
      put(base,20);put(base+2,0x0800);put(base+6,time);put(base+8,date);
      long(base+10,crc(data));long(base+14,data.length);long(base+18,data.length);
      put(base+22,filename.length);a.set(filename,offset);
      return a;
    }
    const local=header(false),central=header(true);
    parts.push(local,data);entries.push(central);
    at+=local.length+data.length;size+=central.length;
  }
  const end=new Uint8Array(22),d=new DataView(end.buffer);
  d.setUint32(0,0x06054b50,true);
  d.setUint16(8,files.length,true);d.setUint16(10,files.length,true);
  d.setUint32(12,size,true);d.setUint32(16,at,true);
  return new Blob([...parts,...entries,end],{type:'application/zip'});
}
if(typeof module!=='undefined'&&module.exports)module.exports=plateZip;
