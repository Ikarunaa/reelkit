// Blob-mascot reel helpers. Everything drawn is a function of timeline time, so any frame can be seeked.
const NS = "http://www.w3.org/2000/svg", RED = "#f5143a";
const $ = (q) => (typeof q === "string" ? document.querySelector(q) : q);
const hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const add = (parent, tag, attrs = {}) => {
  const el = document.createElementNS(NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return $(parent).appendChild(el);
};
const svg = (cls, z) => { const s = add("#world", "svg", { class: "fx " + cls, viewBox: "-100 -100 200 200", "data-layout-ignore": "" }); s.style.zIndex = z; return s; };

// Letters become spans; , . : are always the accent colour.
const split = (q) => {
  const el = $(q), t = el.textContent.trim();
  el.setAttribute("aria-label", t); el.textContent = "";
  return [...t].map((c) => {
    const s = document.createElement("span");
    s.className = /[.,:]/.test(c) ? "ch dot" : "ch"; s.textContent = c === " " ? "\u00a0" : c;
    return el.appendChild(s);
  });
};

const draws = [];                       // functions of time: morphing outlines, zap flicker
const clock = (tl, dur) => {
  const o = { _t: 0, get t() { return this._t; }, set t(v) { this._t = v; draws.forEach((f) => f(v)); } };
  draws.forEach((f) => f(0));
  tl.fromTo(o, { t: 0 }, { t: dur, duration: dur, ease: "none" }, 0);
};

const camera = (tl, q, [cx, cy, z = 1]) => {
  const w = $(q), at3 = (x, y, s) => ({ x: 540 - x * s, y: 960 - y * s, scale: s });
  let last = at3(cx, cy, z);
  gsap.set(w, { transformOrigin: "0 0", ...last });
  const go = ([x, y, s = 1], at, dur, ease) => { const to = at3(x, y, s); tl.fromTo(w, last, { ...to, duration: dur, ease, immediateRender: false }, at); last = to; return cam; };
  const cam = { move: (p, at, dur = 0.42) => go(p, at, dur, "power3.inOut"), drift: (p, at, dur) => go(p, at, dur, "none") };
  return cam;
};

// Closed smooth outline through 12 points that never sits still. tri > 0 pulls it towards a triangle.
const outline = (t, seed, r = 74, wob = 1, tri = 0) => {
  const n = 12, p = [...Array(n)].map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = r + wob * (7 * Math.sin(3 * a + t * 2.3 + seed) + 5 * Math.sin(2 * a - t * 1.8 + seed * 2)) - tri * Math.cos(3 * (a - Math.PI / 6 + Math.PI / 3));
    return [Math.cos(a) * k, Math.sin(a) * k];
  });
  const f = (v) => v.toFixed(2);
  return "M" + p[0].map(f) + p.map((_, i) => {
    const [a, b, c, d] = [-1, 0, 1, 2].map((o) => p[(i + o + n) % n]);
    return `C${f(b[0] + (c[0] - a[0]) / 6)},${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (d[0] - b[0]) / 6)},${f(c[1] - (d[1] - b[1]) / 6)} ${f(c[0])},${f(c[1])}`;
  }).join("") + "Z";
};

// The mascot: body, red blob slipping out behind it, two pill eyes. Position it with GSAP x/y/scale.
const blob = (tl, { color = "#0d0c10", seed = 1, size = 190, tri = 0, x = 0, y = 0 } = {}) => {
  const el = svg("blob", 6); el.style.width = el.style.height = size + "px"; el.style.margin = `${-size / 2}px`;
  const back = add(el, "path", { fill: RED }), body = add(el, "path", { fill: color });
  const eyes = add(el, "g"), pills = add(eyes, "g", { fill: "#fff" }), marks = add(eyes, "g", { stroke: "#fff", "stroke-width": 8, "stroke-linecap": "round" });
  for (const ex of [-20, 20]) {
    add(pills, "rect", { x: ex - 8, y: -27, width: 16, height: 38, rx: 8 });
    add(marks, "path", { d: `M${ex - 11},-19l22,22m0,-22l-22,22` });
  }
  gsap.set(marks, { opacity: 0 }); gsap.set(el, { x, y, scale: 0 });
  draws.push((t) => {
    body.setAttribute("d", outline(t, seed, 72, 1, tri));
    back.setAttribute("d", outline(t * 1.3, seed + 4, 74, 1.7, tri));
    back.setAttribute("transform", `translate(${(9 * Math.cos(t * 1.9 + seed)).toFixed(2)},${(9 * Math.sin(t * 1.5 + seed)).toFixed(2)})`);
  });
  const me = {
    el,
    pop: (at, to = {}) => (tl.fromTo(el, { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, ...to, duration: 0.45, ease: "back.out(2.2)", immediateRender: false }, at), me),
    to: (at, dur, vars, ease = "power3.inOut") => (tl.to(el, { ...vars, duration: dur, ease, overwrite: false }, at), me),
    hop: (at, h = 46, dur = 0.4) => (tl.to(el, { y: "-=" + h, duration: dur / 2, ease: "power2.out", yoyo: true, repeat: 1 }, at), me),
    blink: (at) => (tl.fromTo(eyes, { scaleY: 1 }, { scaleY: 0.08, transformOrigin: "50% 50%", duration: 0.07, yoyo: true, repeat: 1, immediateRender: false }, at), me),
    look: (at, dx, dy = 0) => (tl.to(eyes, { x: dx, y: dy, duration: 0.22, ease: "power3.out" }, at), me),
    cross: (at, on) => (tl.set(pills, { opacity: on ? 0 : 1 }, at).set(marks, { opacity: on ? 1 : 0 }, at), me),
  };
  return me;
};

const typeOn = (tl, chars, at, step = 0.035, big = 1) => chars.forEach((c, i) => tl.fromTo(c,
  { opacity: 0, scale: 1 + 1.3 * big, y: -60 * big * Math.sin(i * 0.8 + 0.6), x: 50 * big, rotation: (hash(i, 3) - 0.35) * 60 },
  { opacity: 1, scale: 1, x: 0, y: 0, rotation: 0, duration: 0.44, ease: "back.out(1.7)" }, at + i * step));
const peel = (tl, chars, at, step = 0.022) => chars.forEach((c, i) => tl.to(c,
  { opacity: 0, scale: 0.35, x: 30, y: 130 + 60 * hash(i, 5), rotation: 35 + 50 * hash(i, 6), filter: "blur(9px)", duration: 0.4, ease: "power2.in" }, at + (chars.length - 1 - i) * step));
const giant = (tl, q, at, out) => {
  tl.fromTo(q, { opacity: 0, scale: 0.55, y: 190 }, { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "back.out(1.8)" }, at);
  if (out) tl.to(q, { opacity: 0, scale: 0.72, y: 170, duration: 0.17, ease: "power3.in" }, out - 0.17);
};

const squares = (tl, x, y, at, n = 5, seed = 1) => {
  for (let i = 0; i < n; i++) {
    const d = document.createElement("i"), s = 16 + 34 * hash(i, seed);
    d.className = "sq"; d.setAttribute("data-layout-ignore", ""); $("#world").append(d);
    gsap.set(d, { width: s, height: s, x: x + (hash(i, seed + 1) - 0.5) * 190, y: y + (hash(i, seed + 2) - 0.5) * 150, scale: 0 });
    tl.to(d, { scale: 1, rotation: 90 * (hash(i, seed + 3) - 0.5), duration: 0.18, ease: "back.out(3)" }, at + i * 0.045)
      .to(d, { scale: 0, duration: 0.16, ease: "power2.in" }, at + 0.32 + i * 0.045);
  }
};
const ring = (tl, x, y, at, size = 520) => {
  const el = svg("ring", 5), p = add(el, "path", { fill: "none", stroke: RED });
  el.style.width = el.style.height = size + "px"; el.style.margin = `${-size / 2}px`;
  gsap.set(el, { x, y, scale: 0.2, opacity: 0 });
  draws.push((t) => p.setAttribute("d", outline(t * 6, x, 80, 0.9)));
  tl.set(el, { opacity: 1 }, at).to(el, { scale: 1, duration: 0.55, ease: "power3.out" }, at)
    .fromTo(p, { attr: { "stroke-width": 16 } }, { attr: { "stroke-width": 0 }, duration: 0.55, ease: "power1.in" }, at).set(el, { opacity: 0 }, at + 0.55);
};
// Ink line that chases a blob moving from a to b with the same ease.
const streak = (tl, [ax, ay], [bx, by], at, dur = 0.45, w = 46) => {
  const el = add("#world", "svg", { class: "fx full", viewBox: "0 0 1080 1920", "data-layout-ignore": "" }); el.style.zIndex = 5;
  const p = add(el, "path", { d: `M${ax},${ay}L${bx},${by}`, stroke: RED, "stroke-width": w, "stroke-linecap": "round", fill: "none", opacity: 0 });
  const L = Math.hypot(bx - ax, by - ay);
  tl.set(p, { opacity: 1 }, at + 0.02)
    .fromTo(p, { strokeDasharray: `${L} ${L * 4}`, strokeDashoffset: L }, { strokeDashoffset: 0, duration: dur, ease: "power3.inOut" }, at)
    .to(p, { strokeDashoffset: -L, strokeWidth: 8, duration: 0.3, ease: "power2.out" }, at + dur * 0.72).set(p, { opacity: 0 }, at + dur * 0.72 + 0.29);
};
// Jagged current over a box, new shape every 1/15 s.
const zap = (tl, x, y, w, h, at, dur = 0.42) => {
  const el = add("#world", "svg", { class: "fx full", viewBox: "0 0 1080 1920", "data-layout-ignore": "" }); el.style.zIndex = 7;
  const ps = [0, 1, 2, 3].map((i) => add(el, "path", { fill: "none", stroke: RED, "stroke-width": 5 + 4 * (i % 2), "stroke-linejoin": "miter" }));
  gsap.set(el, { opacity: 0 });
  draws.push((t) => { const k = Math.floor(t * 15); ps.forEach((p, i) => p.setAttribute("d", "M" + [...Array(12)].map((_, j) =>
    `${(x + (j / 11) * w).toFixed(1)},${(y + h * (0.15 + 0.23 * i) + (hash(j + i * 20, k) - 0.5) * h * 0.75).toFixed(1)}`).join("L"))); });
  tl.set(el, { opacity: 1 }, at).set(el, { opacity: 0 }, at + dur);
};
// "09:00:00" counter: spans are rewritten from the tween itself.
const roll = (tl, chars, from, to, at, dur) => {
  const o = { _v: from, get v() { return this._v; }, set v(s) {
    this._v = s; s = Math.round(s);
    const str = [s / 3600, (s / 60) % 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");
    chars.forEach((c, i) => { c.textContent = str[i]; }); } };
  tl.fromTo(o, { v: from }, { v: to, duration: dur, ease: "power3.inOut", immediateRender: false }, at);
};
