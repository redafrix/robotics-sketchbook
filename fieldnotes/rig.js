/* A side view in the plane of motion. All positions are in SVG units.
   Two units = 1 mm. Angles are solved for the elbow-up configuration.
   This is a geometric illustration, not recorded hardware or policy data. */
(function (root) {
  'use strict';
  const pivot = Object.freeze({ x: 565, y: 330 });
  const upper = 254, fore = 237, origin = 228, shift = 112;
  const duration = 5.4, compareAt = 1.8;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const between = (t, a, b) => {
    const p = clamp((t - a) / (b - a), 0, 1);
    return p * p * p * (10 + p * (6 * p - 15));
  };

  function pose(seconds, replan = false) {
    const t = clamp(seconds, 0, duration);
    const approach = between(t, 0, 1.55);
    const disturbance = between(t, 1.1, 1.7);
    const correction = replan ? between(t, 2, 2.85) : 0;
    const descent = between(t, 2.85, 3.65);
    const grip = between(t, 3.65, 4.08);
    const lift = between(t, 4.08, duration);
    const x = 355 + (origin - 355) * approach - shift * correction;
    const y = 158 + 42 * approach + 100 * descent - 126 * lift;
    const blockX = origin - shift * disturbance;
    const err = Math.abs(blockX - x);
    const aligned = err < 1e-3;
    const blockY = 408 - (aligned ? 126 * lift : 0);
    const spread = 46 - (aligned ? 18 : 46) * grip;
    const dx = x - pivot.x, dy = y - pivot.y;
    const d = Math.hypot(dx, dy);
    const a = (upper * upper - fore * fore + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, upper * upper - a * a));
    const elbowX = pivot.x + (a * dx - h * dy) / d;
    const elbowY = pivot.y + (a * dy + h * dx) / d;
    const degrees = 180 / Math.PI;
    const shoulderAngle = Math.atan2(elbowY - pivot.y, elbowX - pivot.x) * degrees;
    const elbowAngle = Math.atan2(y - elbowY, x - elbowX) * degrees;
    const state = t < 1.1 ? 'approach' : t < 1.7 ? 'move' : t < 2 ? 'shift'
      : t < 2.85 ? 'decide' : t < 3.65 ? 'lower' : t < 4.08 ? 'grip' : 'lift';
    return {t, x, y, blockX, blockY, spread, elbowX, elbowY, shoulderAngle, elbowAngle,
      state, correction, disturbance, aligned, offset: err / 2, replan, lift};
  }

  const model = Object.freeze({pose, duration, compareAt, pivot, upper, fore, origin, shift});
  if (typeof module !== 'undefined' && module.exports) module.exports = model;
  else root.Grasp = model;
})(typeof window === 'undefined' ? {} : window);
