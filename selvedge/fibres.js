/* Precompute thread lighting off the main thread. The worker receives only
   the sample dimensions. Draft edits stay in the editor. */
importScripts('draft.js','cloth.js');
self.onmessage = ({data:{size,count}}) => {
  const shape=Cloth.prepare(size,count);
  self.postMessage(shape,[shape.ids.buffer,shape.topW.buffer,shape.topH.buffer,shape.xs.buffer,shape.ys.buffer]);
};
