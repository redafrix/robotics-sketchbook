/*
 * The paper uses the two Signal lab records LP1-68 and LP1-82.
 * Force chart positions are already in the HTML for a script-free first paint.
 * These are linkage positions for a drawing tool, not recorded robot poses.
 */
(() => {
  "use strict";
  const base = {x: 704, y: 398};
  const park = {x: 289, y: 206};
  const length1 = 339;
  const length2 = 290;
  const tipOffset = 80;
  const duration = 6780;
  const deg = angle => angle * 180 / Math.PI;
  const mix = (a, b, t) => a + (b - a) * t;
  const blend = t => t * t * (3 - 2 * t);

  // The upper of the two intersections of the links' reach circles.
  function solve(tip) {
    const wrist = {x: tip.x, y: tip.y - tipOffset};
    const dx = wrist.x - base.x;
    const dy = wrist.y - base.y;
    const d = Math.hypot(dx, dy);
    if (d > length1 + length2 || d < Math.abs(length1 - length2)) {
      throw new RangeError("Pen is outside the working area");
    }
    const a = (length1 ** 2 + d ** 2 - length2 ** 2) / (2 * d);
    const h = Math.sqrt(Math.max(0, length1 ** 2 - a ** 2));
    const elbow = {
      x: base.x + (dx * a - dy * h) / d,
      y: base.y + (dy * a + dx * h) / d
    };
    return {
      elbow, wrist,
      upper: deg(Math.atan2(elbow.y - base.y, elbow.x - base.x)),
      lower: deg(Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x))
    };
  }

  function points(s) {
    return s.trim().split(/\s+/).map(pair => {
      const [x,y] = pair.split(",").map(Number);
      return {x,y};
    });
  }
  function between(a, b, t, rise = 0) {
    const u = blend(t);
    return {x: mix(a.x,b.x,u), y: mix(a.y,b.y,u) - 4 * rise * u * (1 - u)};
  }
  function onLine(series, t) {
    const fraction = (series.length - 1) * t;
    const i = Math.min(series.length - 2, Math.floor(fraction));
    return between(series[i],series[i+1],fraction-i);
  }

  // Full 490-unit clips include the A and B labels on the right of the page.
  function frame(ms, a, b) {
    const end = 490;
    if (ms < 480) return {tip: between(park,a[0],ms/480,13), blue: 0, rust: 0, nib: 0};
    if (ms < 2890) {
      const tip = onLine(a,(ms-480)/2410);
      return {tip, blue: tip.x - 109, rust: 0, nib: 0};
    }
    if (ms < 3630) {
      const tip = between(a[a.length-1],b[0],(ms-2890)/740,52);
      return {tip, blue: end, rust: 0, nib: ms < 3260 ? 0 : 1};
    }
    if (ms < 6040) {
      const tip = onLine(b,(ms-3630)/2410);
      return {tip, blue: end, rust: tip.x - 109, nib: 1};
    }
    if (ms < duration) {
      const tip = between(b[b.length-1],park,(ms-6040)/(duration-6040),21);
      return {tip, blue: end, rust: end, nib: ms < 6500 ? 1 : 0};
    }
    return {tip: park, blue: end, rust: end, nib: 0};
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {base,park,length1,length2,tipOffset,duration,solve,points,frame};
  }
  if (typeof document === "undefined") return;
  const get = id => document.getElementById(id);
  const a = points(get("blue").getAttribute("points"));
  const b = points(get("rust").getAttribute("points"));
  const upper = get("upper");
  const lower = get("lower");
  const wrist = get("wrist");
  const blue = get("crop-a");
  const rust = get("crop-b");
  const replay = get("replay");
  const replayText = replay.querySelector("span");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const transform = (element, p, twist = 0) => {
    element.setAttribute("transform", "translate(" + p.x + " " + p.y + ") rotate(" + twist + ")");
  };
  function render(ms) {
    const action = frame(ms,a,b);
    const pose = solve(action.tip);
    transform(upper, base, pose.upper);
    transform(lower, pose.elbow, pose.lower);
    transform(wrist, pose.wrist);
    blue.setAttribute("width", action.blue);
    rust.setAttribute("width", action.rust);
    const ink = action.nib ? "#c03c19" : "#134dcc";
    get("cartridge").setAttribute("fill", ink);
    get("ink").setAttribute("stroke", ink);
  }
  let pending = null;
  let still = 0;
  let startTime;
  const stillNames = ["Only A","Only B","Show both"];
  function finish() {
    if (pending !== null) cancelAnimationFrame(pending);
    pending = null;
    still = 0;
    render(duration);
    replayText.textContent = reduced.matches ? stillNames[0] : "Replay plot";
  }
  function step(now) {
    const elapsed = Math.max(0, now - startTime);
    if (elapsed < duration) {
      render(elapsed);
      pending = requestAnimationFrame(step);
    } else finish();
  }
  replay.addEventListener("click", () => {
    if (reduced.matches) {
      still = (still + 1) % 3;
      blue.setAttribute("width", still === 2 ? 0 : 490);
      rust.setAttribute("width", still === 1 ? 0 : 490);
      replayText.textContent = stillNames[still];
    } else if (pending !== null) {
      finish();
    } else {
      startTime = performance.now();
      replayText.textContent = "Show both";
      pending = requestAnimationFrame(step);
    }
  });
  if (reduced.addEventListener) reduced.addEventListener("change",finish);
  window.addEventListener("pagehide",finish);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && pending !== null) finish();
  });
  const choices = [get("guess-a"),get("guess-b")];
  const explain = get("explanation").querySelector("p");
  const label = [
    "A is the normal run. ",
    "Yes, B is the front collision. "
  ];
  const detail = [
    "Its force stays close to the peak and ends at 86%. Trace B, the front collision, drops to 22%.",
    "It peaks at the second reading and ends at 22% of that force. The normal run, A, ends at 86%."
  ];
  const original = explain.textContent;
  // Reserve exactly enough room for every answer at the current text zoom.
  // The live paragraph stays in place, keeping the controls under the pointer.
  const pad = (intro, copy) => {
    const spacer = document.createElement("p");
    const start = document.createElement("strong");
    start.textContent = intro;
    spacer.append(start,copy);
    spacer.setAttribute("aria-hidden", "true");
    get("explanation").append(spacer);
  };
  pad("",original);
  label.forEach((intro,index) => pad(intro,detail[index]));
  choices.forEach((button, i) => button.addEventListener("click", () => {
    finish();
    const reset = button.getAttribute("aria-pressed") === "true";
    choices.forEach((item, k) => item.setAttribute("aria-pressed", String(!reset && i === k)));
    if (reset) {
      explain.textContent = original;
    } else {
      const lead = document.createElement("strong");
      lead.textContent = label[i];
      explain.replaceChildren(lead,detail[i]);
    }
  }));
  finish();
  get("answers").hidden = false;
  replay.hidden = false;
})();
