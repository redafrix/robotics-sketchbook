(function(root){
  'use strict';
  function bind(svg) {
    const $ = id => svg.querySelector('#' + id);
    const leads = Array.from(svg.querySelectorAll('.lead'));
    const upper=$('upper'), fore=$('fore'), elbow=$('elbow'), wrist=$('wrist');
    const left=$('leftJaw'), right=$('rightJaw'), payload=$('object'), old=$('displaced');
    const route=$('route'), cross=$('cross'), plan=$('plan'), shadow=$('shadow');
    const transform = (element, value) => element.setAttribute('transform', value);
    const n = num => num.toFixed(3);
    const move = (x,y) => 'translate(' + n(x) + ' ' + n(y) + ')';
    const turn = r => ' rotate(' + n(r) + ')';
    return function draw(p) {
      transform(upper, move(565,330) + turn(p.shoulderAngle));
      transform(fore, move(p.elbowX,p.elbowY) + turn(p.elbowAngle));
      transform(elbow, move(p.elbowX,p.elbowY));
      transform(wrist, move(p.x,p.y));
      transform(left, move(-p.spread,0));
      transform(right, move(p.spread,0) + ' scale(-1 1)');
      transform(payload, move(p.blockX,p.blockY));
      transform(shadow, move(p.blockX-116,0));
      shadow.setAttribute('opacity', n(1 - (408-p.blockY) / 158));
      old.setAttribute('opacity', n(Math.max(0, 2 * p.disturbance - 1)));
      plan.setAttribute('opacity', p.t >= 3.65 ? '0' : '1');
      const target = p.t>=2 && p.replan ? 116 : 228;
      // The dashed line points to the destination of the open gripper.
      const approach = p.t < 1.55 ? 'L228 308' : '';
      route.setAttribute('d','M' + n(p.x) + ' ' + n(p.y+108) + approach + 'H' + target + 'V408');
      transform(cross,move(target-228,0));
      const bx=n(p.elbowX), by=n(p.elbowY);
      const cable = 'M624 383C686 266 ' + n(p.elbowX+121) + ' ' + n(p.elbowY-70) +
        ' ' + bx + ' ' + by + 'C' + n(p.elbowX-75) + ' ' + n(p.elbowY-65) +
        ' ' + n(p.x-43) + ' ' + n(p.y-80) + ' ' + n(p.x+7) + ' ' + n(p.y+4);
      leads.forEach(el=>el.setAttribute('d',cable));
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = bind;
  else root.drawArm = bind;
})(typeof window === 'undefined' ? {} : window);
