(function(host,make){
  if(typeof module!=='undefined')module.exports=make();
  else host.Optics=make();
})(typeof window==='undefined'?null:window,function(){
  'use strict';
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function initial(w,h){
    const p=(u,v)=>({x:Math.round((w-1)*u),y:Math.round((h-1)*v)});
    return {a:p(.213,.074),b:p(.316,.65)};
  }
  function pixel(point,w,h){
    return {x:clamp(Math.round(point.x),0,w-1),y:clamp(Math.round(point.y),0,h-1)};
  }
  function pick(px,py,rect,w,h){
    return pixel({x:(px-rect.x)*w/rect.w-.5,y:(py-rect.y)*h/rect.h-.5},w,h);
  }
  function project(p,rect,w,h){
    return {x:rect.x+(p.x+.5)*rect.w/w,y:rect.y+(p.y+.5)*rect.h/h};
  }
  function placement(w,h,x,y,sw,sh){
    const scale=Math.min(sw/w,sh/h);
    return {x:x+(sw-scale*w)*.5,y:y+(sh-scale*h)*.5,w:scale*w,h:scale*h};
  }
  function hex([r,g,b]){
    return '#'+[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
  }
  function ink(rgb){
    const [r,g,b]=rgb.map(n=>n<=10?n/3294.6:((n/255+.055)/1.055)**2.4);
    return r*.2126+g*.7152+b*.0722>.179?'#000000':'#ffffff';
  }
  // Weighted integer interpolation gives the same rounded pixels in either direction.
  function sample(a,b,n,read){
    if(!Number.isInteger(n)||n<2||n>64)throw new RangeError('Sample count must be between 2 and 64');
    const m=n-1;
    return Array.from({length:n},(_,i)=>{
      const x=Math.round((a.x*(m-i)+b.x*i)/m),y=Math.round((a.y*(m-i)+b.y*i)/m);
      const rgba=read(x,y),rgb=[rgba[0],rgba[1],rgba[2]];
      return {id:i+1,x,y,rgb,hex:hex(rgb)};
    });
  }
  function csv(samples,w,h,source='photo'){
    const rows=['source_kind,image_width_px,image_height_px,order,x_from_left_zero_based,y_from_top_zero_based,r_srgb,g_srgb,b_srgb,hex_srgb'];
    const label=source==='illustration'?'illustration':'local_raster';
    for(const s of samples)rows.push([label,w,h,s.id,s.x,s.y,...s.rgb,s.hex].join(','));
    return rows.join('\r\n')+'\r\n';
  }
  function css(samples,w,h){
    return '/* Cyanometer, '+w+' x '+h+' px, browser-decoded sRGB. Pixel (0,0) is top left. */\n:root {\n'+
      samples.map(s=>'  --sample-'+String(s.id).padStart(2,'0')+': '+s.hex+'; /* ('+s.x+', '+s.y+') */').join('\n')+'\n}\n';
  }
  function validDimensions(w,h){
    return Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w<=16384&&h<=16384&&w*h<=32000000;
  }
  return {clamp,initial,pixel,pick,project,placement,hex,ink,sample,csv,css,validDimensions};
});
