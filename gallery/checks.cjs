/* node --test gallery/checks.cjs, from the repository root */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const pen = require('./pen.js');
const projects = require('./projects.js');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const traces = Array.from(html.matchAll(/<polyline[^>]*?points="([^"]+)"/g), match => pen.points(match[1]));
const close = (x,y,tol=1e-8) => assert.ok(Math.abs(x-y) <= tol, x + ' differs from ' + y);
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);

test('Two traces match the source, including labels, peaks and endpoints', () => {
  const data = JSON.parse(read('signal-lab/signals.js').split('const SIGNAL_DATA = ')[1].split(';')[0]);
  assert.equal(traces.length,2);
  assert.equal(data.files.flat().length,463);
  for (const [k, num] of [68,82].entries()) {
    const [seq,label] = data.files[0][num-1];
    const raw = data.signals[seq];
    assert.equal(label,['normal','fr_collision'][k]);
    const sq = Array.from({length:15}, (_,i) => {
      const [x,y,z] = raw.slice(i*6, i*6+3);
      return x*x + y*y + z*z;
    });
    const high = Math.max(...sq);
    assert.equal(high,3368);
    assert.equal(sq.indexOf(high)+1,[7,2][k]);
    assert.equal(Math.round(Math.sqrt(sq[14]/high)*100),[86,22][k]);
    assert.equal(traces[k].length,15);
    traces[k].forEach((p,i) => {
      close(p.x,127+i*29);
      close(p.y,488-228*Math.sqrt(sq[i]/high),0.005);
    });
  }
});
test('Every joint stays within reach with fixed links and a vertical pen', () => {
  const unit = degrees => [Math.cos(degrees*Math.PI/180), Math.sin(degrees*Math.PI/180)];
  for(let t=0;t<=pen.duration;t++) {
    const {tip,blue,rust} = pen.frame(t, ...traces);
    const {elbow,wrist,upper,lower} = pen.solve(tip);
    const [ax,ay] = unit(upper), [bx,by] = unit(lower);
    close(distance(pen.base,elbow),pen.length1);
    close(distance(elbow,wrist),pen.length2);
    close(elbow.x,pen.base.x+ax*pen.length1);
    close(elbow.y,pen.base.y+ay*pen.length1);
    close(wrist.x,elbow.x+bx*pen.length2);
    close(wrist.y,elbow.y+by*pen.length2);
    close(wrist.x,tip.x);
    close(wrist.y+pen.tipOffset,tip.y);
    assert.ok(elbow.x>=44 && elbow.x<=850-44 && elbow.y>=44 && elbow.y<=590-44);
    if(blue>0 && blue<490) close(tip.x,109+blue);
    if(rust>0 && rust<490) close(tip.x,109+rust);
  }
  assert.throws(() => pen.solve({x:0,y:0}),RangeError);
});
test('Every stop lands on its reading and returns to the parked pose', () => {
  for(const [k,start] of [480,3630].entries()) {
    traces[k].forEach((p,i) => close(distance(pen.frame(start+i*2410/14,...traces).tip,p),0));
  }
  const last = pen.frame(pen.duration,...traces);
  assert.deepEqual(last.tip,pen.park);
  assert.equal(last.blue,490);
  assert.equal(last.rust,490);
});
test('Every illustration and project has a working local or public destination', () => {
  const fallback = html.split('<ul class="fallback">')[1].split('</ul>')[0];
  const links = Array.from(fallback.matchAll(/href="([^"]+)"/g),match=>match[1]);
  assert.equal(new Set(links).size,projects.length);
  for(const {url,image,title,text} of projects) {
    assert.ok(title && text && links.includes(url));
    assert.ok(fs.statSync(path.join(root,image)).isFile());
    if(!url.startsWith('https://')) assert.ok(fs.statSync(path.join(root,url,'index.html')).isFile());
    else assert.ok(['redafrix.github.io','github.com'].includes(new URL(url).hostname));
  }
});
test('Every gallery entry has a distinct link, subject and readable description', () => {
  assert.equal(new Set(projects.map(p=>p.url)).size,projects.length);
  assert.equal(new Set(projects.map(p=>p.title)).size,projects.length);
  for(const p of projects) {
    assert.ok(p.category && p.text.length>35);
    assert.ok(!p.url.includes('..') && !p.image.includes('..'));
  }
});
