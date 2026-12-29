(function(){
  'use strict';
  const model = window.Grasp;
  const $ = id => document.getElementById(id);
  const draw = window.drawArm($('bench'));
  const player = document.querySelector('.player'), choices = document.querySelector('.choices');
  const keep = $('keep'), replan = $('replan'), play = $('play'), symbol = $('playSymbol');
  const slider = $('time'), elapsed = $('elapsed'), verdict = $('verdict'), desc = $('rig-desc');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let t = model.compareAt, corrected = false, running = false, previous = null, frame = 0;
  let spoken = '';

  function note(p) {
    switch (p.state) {
      case 'approach': return 'The arm approaches the block’s original position.';
      case 'move': return 'The block slides to the left while the arm is moving.';
      case 'shift': return 'The block moved. The dashed outline marks the old target.';
      case 'decide': return p.replan
        ? 'A second look catches the shift. The arm moves 56 mm left.'
        : 'No second look. The arm keeps the original target.';
      case 'lower': return p.replan
        ? 'The fingers descend over the new position.'
        : 'The fingers descend 56 mm to the right of the block.';
      case 'grip': return p.replan
        ? 'The fingers close around the block.'
        : 'The fingers close on empty space.';
      default: return p.replan
        ? 'Lifted. Updating the target before descent changed the outcome.'
        : 'Missed. The gripper comes up empty. Try Replan.';
    }
  }

  function paint() {
    const p = model.pose(t,corrected);
    draw(p);
    const caption = note(p);
    if (spoken !== caption) {
      spoken = caption;
      verdict.textContent = caption;
      desc.textContent = caption;
    }
    const position = Math.round(t * 20) / 20;
    slider.value = String(position);
    slider.style.setProperty('--at', (t * 100 / model.duration) + '%');
    const readout = position.toFixed(2).replace(/(\.\d)0$/, '$1');
    slider.setAttribute('aria-valuetext', readout + ' seconds of 5.4');
    elapsed.textContent = t.toFixed(1);
  }

  function button() {
    const end = t >= model.duration;
    const label = running ? 'Pause' : end ? 'Replay' : 'Play';
    play.setAttribute('aria-label',label);
    play.title = label;
    symbol.setAttribute('d', running
      ? 'M5 3h5v18H5zM14 3h5v18h-5z'
      : end ? 'M4.6 6.7L1 3v9h9L6.9 8.9A6.2 6.2 0 1 1 6 16l-2.7 1.3A9.2 9.2 0 1 0 4.6 6.7z'
      : 'M5 3l16 9-16 9z');
  }
  function stop(){
    running = false;
    previous = null;
    window.cancelAnimationFrame(frame);
    button();
  }
  function tick(now) {
    if (!running) return;
    if (previous !== null) t = Math.min(model.duration, t + (now - previous) / 1000);
    previous = now;
    paint();
    if (t >= model.duration) stop();
    else frame = window.requestAnimationFrame(tick);
  }
  function start() {
    if (running) return;
    if (t >= model.duration) t = 0;
    previous = null;
    running = true;
    paint();
    button();
    frame = window.requestAnimationFrame(tick);
  }

  function select(kind) {
    stop();
    corrected = kind;
    keep.setAttribute('aria-pressed',String(!kind));
    replan.setAttribute('aria-pressed',String(kind));
    // Explicit Play still works with reduced motion. Strategy selection
    // alone jumps directly to the result in that mode.
    t = motion.matches ? model.duration : 0;
    paint();
    if (!motion.matches) start();
    else button();
  }

  play.addEventListener('click',()=> running ? stop() : start());
  keep.addEventListener('click',()=>select(false));
  replan.addEventListener('click',()=>select(true));
  slider.addEventListener('pointerdown',stop);
  slider.addEventListener('input',()=>{
    stop();
    t = Number(slider.value);
    paint();
    button();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && running) stop();
  });
  motion.addEventListener?.('change',()=> { if (motion.matches) stop(); });
  paint();
  button();
  player.hidden = false;
  choices.hidden = false;
})();
