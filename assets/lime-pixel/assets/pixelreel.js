/* Lime Pixel Reel helpers. Every function adds to a paused GSAP timeline and is safe to seek. */
window.PR = (() => {
  const ICONS = {
    heart: [".XX.XX.", "XXXXXXX", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
    heartLine: [".XX.XX.", "X..X..X", "X.....X", "X.....X", ".X...X.", "..X.X..", "...X..."],
    star: ["....X....", "....X....", "...XXX...", "XXXXXXXXX", ".XXXXXXX.", "..XXXXX..", "..XXXXX..", ".XXX.XXX.", ".X.....X."],
    play: ["XX.....", "XXXX...", "XXXXXX.", "XXXXXXX", "XXXXXX.", "XXXX...", "XX....."],
    smile: ["..XXXXX..", ".X.....X.", "X..X.X..X", "X..X.X..X", "X.......X", "X.X...X.X", "X..XXX..X", ".X.....X.", "..XXXXX.."],
    bolt: ["....XX.", "...XX..", "..XX...", ".XXXXX.", "...XX..", "..XX...", ".XX....", ".X....."],
    cat: ["X.....X", "XX...XX", "XXXXXXX", "X.XXX.X", "XXXXXXX", "XXX.XXX", ".XXXXX."],
    eye: ["..XXXXX..", ".X.....X.", "X..XXX..X", "X..XXX..X", "X..XXX..X", ".X.....X.", "..XXXXX.."],
    triangle: ["X...", "XX..", "XXX.", "XXXX", "XXX.", "XX..", "X..."],
    comment: ["XXXXXXXX", "XXXXXXXX", "X.XX.XXX", "XXXXXXXX", "XXXXXXXX", "..XX....", ".XX....."],
    share: ["....X...", "....XX..", "XXXXXXX.", "XXXXXXXX", "XXXXXXX.", "....XX..", "....X..."],
  };
  const icon = (name, color = "currentColor") => {
    const r = ICONS[name];
    let s = "";
    r.forEach((row, y) => [...row].forEach((c, x) => c === "X" && (s += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`)));
    return `<svg viewBox="0 0 ${r[0].length} ${r.length}" fill="${color}" shape-rendering="crispEdges">${s}</svg>`;
  };
  const $ = (q) => (typeof q === "string" ? document.querySelector(q) : q);
  // Fixed hash instead of Math.random, so every render is identical.
  const hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  /** Split into inline-block spans. A trailing "." becomes the lime square full stop. */
  const split = (q, by = "letter") => {
    const el = $(q), t = el.textContent.trim();
    el.setAttribute("aria-label", t);
    el.textContent = "";
    return (by === "word" ? t.split(" ") : [...t]).map((c, i, all) => {
      const s = document.createElement("span");
      s.className = "ch";
      if (by === "letter" && c === "." && i === all.length - 1) s.className = "ch dot";
      else s.textContent = c === " " ? "\u00a0" : c;
      el.append(s);
      if (by === "word" && i < all.length - 1) el.append(" ");
      return s;
    });
  };

  /** Hero word flickers through random letters, resolving left to right. */
  const scramble = (tl, q, at, dur = 0.75) => {
    const spans = split(q).filter((s) => !s.classList.contains("dot")), real = spans.map((s) => s.textContent);
    const pool = "abcdefghkmnopqrstuvwxyz0123456789", p = { v: 0 };
    const draw = () => spans.forEach((s, i) => {
      const done = i === 0 || p.v >= (i + 1) / spans.length; // first glyph is locked so frame 0 already reads
      const g = pool[Math.floor(hash(i + 1, Math.floor(p.v * 14)) * pool.length)];
      s.textContent = done || real[i] === "\u00a0" ? real[i] : g;
    });
    draw();
    tl.fromTo(p, { v: 0 }, { v: 1, duration: dur, ease: "none", onUpdate: draw }, at);
  };

  /** Words arrive one at a time on the beat. */
  const words = (tl, q, at, step = 0.16) =>
    tl.fromTo(split(q, "word"), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.22, ease: "power4.out", stagger: step }, at);

  /** Each letter grows from tiny to full size. */
  const grow = (tl, q, at, step = 0.055) =>
    tl.fromTo(split(q), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, transformOrigin: "50% 80%", duration: 0.3, ease: "power4.out", stagger: step }, at);

  /** Tilted lime tag flies in large and lands with small burst ticks. `at` is the LANDING time. */
  const tag = (tl, q, at, { rot = -10, from = [-700, -300], ticks = true } = {}) => {
    const el = $(q), d = 0.3;
    tl.fromTo(el, { x: from[0], y: from[1], scale: 2.4, rotation: rot * 2.4, opacity: 0 },
      { x: 0, y: 0, scale: 1, rotation: rot, duration: d, ease: "power3.in" }, at - d);
    tl.to(el, { opacity: 1, duration: 0.06, ease: "none" }, at - d);
    tl.to(el, { scale: 0.93, duration: 0.05, ease: "power2.out" }, at).to(el, { scale: 1, duration: 0.18, ease: "power2.out" }, at + 0.05);
    if (!ticks) return;
    for (let i = 0; i < 5; i++) {
      const t = document.createElement("i");
      t.className = "tick";
      el.append(t);
      const a = (-100 + i * 26) * Math.PI / 180;
      tl.fromTo(t, { x: Math.cos(a) * 24, y: Math.sin(a) * 24, scale: 1, opacity: 0 },
        { x: Math.cos(a) * 88, y: Math.sin(a) * 88, duration: 0.3, ease: "power4.out" }, at);
      tl.set(t, { opacity: 1 }, at).to(t, { scale: 0, duration: 0.14, ease: "power2.in" }, at + 0.18);
    }
  };

  /** A lime pixel opens into a labelled bar. */
  const bar = (tl, q, at) => {
    const el = $(q), fill = el.querySelector(".fill"), kids = el.querySelectorAll(".lab > *");
    tl.fromTo(fill, { scaleX: 0, scaleY: 0.25 }, { scaleX: 0.09, scaleY: 0.25, duration: 0.12, ease: "power4.out" }, at)
      .to(fill, { scaleX: 1, scaleY: 1, duration: 0.38, ease: "expo.out" }, at + 0.14)
      .fromTo(kids, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.22, ease: "power4.out", stagger: 0.07 }, at + 0.24);
  };

  /** Chunky lime pixels scatter outward around a point of `q`. */
  const scatter = (tl, q, at, { n = 20, r = [300, 520], px = 26 } = {}) => {
    const el = $(q);
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i"), a = Math.PI * (1 + (i + hash(i, 3) * 0.7) / n), R = r[0] + hash(i, 5) * (r[1] - r[0]);
      s.className = "px";
      s.style.width = px * (1 + Math.floor(hash(i, 7) * 3)) + "px";
      s.style.height = px * (1 + Math.floor(hash(i, 9) * 2)) + "px";
      el.append(s);
      const X = Math.round(Math.cos(a) * R / px) * px, Y = Math.round(Math.sin(a) * R / px) * px;
      tl.fromTo(s, { x: X * 0.45, y: Y * 0.45, scale: 0 }, { x: X, y: Y, scale: 1, duration: 0.34, ease: "expo.out" }, at + hash(i, 11) * 0.12)
        .to(s, { scale: 0, duration: 0.2, ease: "steps(3)" }, at + 0.6 + hash(i, 13) * 0.7);
    }
  };

  /** Lime triangle steps down a list; the active row is large and dark. `times` = one time per row. */
  const stepList = (tl, q, times, gap = 118) => {
    const rows = [...$(q).querySelectorAll(".row")], mark = $(q).querySelector(".mark");
    rows.forEach((r, i) => {
      tl.set(r, { scale: i ? 0.82 : 1, color: i ? "#767676" : "#222222" }, 0);
      if (i) {
        tl.to(rows[i - 1], { scale: 0.82, color: "#767676", duration: 0.14, ease: "power3.out" }, times[i]);
        tl.to(r, { scale: 1, color: "#222222", duration: 0.14, ease: "power3.out" }, times[i]);
        tl.to(mark, { y: i * gap, duration: 0.1, ease: "power4.out" }, times[i]);
      }
    });
  };

  /** Virtual camera over #world. Points are world coordinates shown at frame centre. */
  const camera = (tl, q, [cx, cy, z = 1]) => {
    const w = $(q), W = 1080, H = 1920, at3 = (x, y, s) => ({ x: W / 2 - x * s, y: H / 2 - y * s, scale: s });
    gsap.set(w, { transformOrigin: "0 0", ...at3(cx, cy, z) });
    let last = at3(cx, cy, z);
    const go = (at, dur, ease) => ([x, y, s = 1]) => { const to = at3(x, y, s); tl.fromTo(w, last, { ...to, duration: dur, ease, immediateRender: false }, at); last = to; };
    return { move: (p, at, dur = 0.42) => go(at, dur, "power3.inOut")(p), drift: (p, at, dur) => go(at, dur, "none")(p) };
  };
  /** Static chunky blocks in the empty world space between two areas, so a whip streaks past them instead of blank white. */
  const trail = (q, x, y, w, h, n = 24, px = 60) => {
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i"), c = hash(i + x, 23), W = px * (1 + Math.floor(hash(i + y, 17) * 4)), H = px * (1 + Math.floor(hash(i, 19) * 2));
      s.className = "px trail";
      s.dataset.layoutIgnore = s.dataset.layoutAllowOverlap = s.dataset.layoutAllowOverflow = "";
      // rows are spread evenly so no stretch of the path is empty
      Object.assign(s.style, { width: W + "px", height: H + "px", left: x + Math.floor(hash(i + w, 29) * (w - W) / px) * px + "px", top: y + Math.floor((i / n) * (h - H) / px) * px + "px", background: c < 0.62 ? "var(--lime)" : c < 0.85 ? "var(--ghost)" : "var(--ink)" });
      $(q).prepend(s);
    }
  };
  return { trail, icon, split, scramble, words, grow, tag, bar, scatter, stepList, camera, hash };
})();
