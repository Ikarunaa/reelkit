/* Morph-world reel helpers. Everything is seeded and lives on the one paused timeline. */
window.MR = (() => {
  const $ = (q) => document.querySelector(q);
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  /** Split into word spans; keeps <em> words styled. */
  const split = (q) => {
    const el = $(q), out = [];
    el.setAttribute("aria-label", el.textContent.trim());
    [...el.childNodes].forEach((n) => n.textContent.trim().split(/\s+/).filter(Boolean).forEach((w) => {
      const s = document.createElement(n.nodeName === "EM" ? "em" : "span");
      s.className = "w"; s.textContent = w; out.push(s);
    }));
    el.textContent = "";
    out.forEach((s, i) => { if (i) el.append(" "); el.append(s); });
    return out;
  };

  /** The signature text move: each word resolves from blur. `at` = one time per word. */
  const resolve = (tl, q, at, { dur = 0.42, blur = 26, scale = 1.18 } = {}) =>
    split(q).forEach((s, i) => tl.fromTo(s, { opacity: 0, scale, filter: `blur(${blur}px)` },
      { opacity: 1, scale: 1, filter: "blur(0px)", duration: dur, ease: "power3.out" }, at[i]));

  /** Slow drift so no scene is ever still. */
  const drift = (tl, q, at, end, [s0, s1], [r0, r1] = [0, 0]) =>
    tl.fromTo(q, { scale: s0, rotation: r0 }, { scale: s1, rotation: r1, duration: end - at, ease: "none", immediateRender: false }, at);

  /** Pop: tiny and blurred, overshoot, settle. */
  const pop = (tl, q, at, to = 1, rot = 0) => {
    tl.fromTo(q, { scale: 0.1 * to, opacity: 0, rotation: rot * 3, filter: "blur(14px)" },
      { scale: 1.22 * to, opacity: 1, rotation: rot, filter: "blur(0px)", duration: 0.2, ease: "power3.out" }, at)
      .to(q, { scale: to, duration: 0.26, ease: "power2.inOut" }, at + 0.2);
  };

  /** A stroke runs along an SVG path: `keys` = [time, tail 0..1, head 0..1]. */
  const run = (tl, q, keys) => {
    const p = $(q), L = p.getTotalLength();
    const v = ([, a, b]) => ({ strokeDasharray: `${Math.max(0.01, (b - a) * L)} ${L * 2}`, strokeDashoffset: -a * L });
    tl.set(p, { opacity: 1 }, keys[0][0]);
    for (let i = 1; i < keys.length; i++)
      tl.fromTo(p, v(keys[i - 1]), { ...v(keys[i]), duration: keys[i][0] - keys[i - 1][0], ease: "none", immediateRender: i === 1 }, keys[i - 1][0]);
  };

  /** Chunky pixels clear away as a headline resolves. */
  const pixels = (tl, q, at, { n = 34, w = 900, h = 330, px = 30 } = {}) => {
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i");
      s.className = "px";
      s.style.cssText = `left:${Math.floor(hash(i, 1) * w / px) * px}px;top:${Math.floor(hash(i, 2) * h / px) * px}px;width:${px * (1 + Math.floor(hash(i, 3) * 3))}px;height:${px * (1 + Math.floor(hash(i, 4) * 2))}px;opacity:0`;
      $(q).append(s);
      tl.fromTo(s, { scale: 0, opacity: 0 }, { scale: 1, opacity: 0.35 + hash(i, 5) * 0.65, duration: 0.16, ease: "steps(3)" }, at + hash(i, 6) * 0.3)
        .to(s, { scale: 0, duration: 0.18, ease: "steps(3)" }, at + 0.55 + hash(i, 7) * 0.8);
    }
  };

  /** Mossy ball: seeded blades on a canvas, drawn once. */
  const moss = (q) => {
    const c = $(q), x = c.getContext("2d"), R = c.width * 0.44, m = c.width / 2;
    const g = x.createRadialGradient(m - R * .35, m - R * .45, R * .05, m, m, R);
    g.addColorStop(0, "#b9d64a"); g.addColorStop(.5, "#5d7f1c"); g.addColorStop(1, "#1a2a08");
    x.fillStyle = g; x.beginPath(); x.arc(m, m, R, 0, 7); x.fill();
    for (let i = 0; i < 9000; i++) {
      const r = Math.sqrt(hash(i, 1)) * R, a = hash(i, 2) * 6.2832, px = Math.cos(a) * r, py = Math.sin(a) * r;
      const lit = Math.max(0, Math.min(1, .62 - (px * .45 + py * .75) / R * .6 - (r / R) ** 4 * .25 + (hash(i, 3) - .5) * .34));
      const len = 7 + hash(i, 4) * 15, d = a + (hash(i, 5) - .5) * 1.8;
      x.strokeStyle = `hsl(${74 + hash(i, 6) * 20} ${48 + lit * 22}% ${7 + lit * 56}%)`;
      x.lineWidth = 1.5 + hash(i, 7) * 2.4; x.lineCap = "round";
      x.beginPath(); x.moveTo(m + px, m + py); x.lineTo(m + px + Math.cos(d) * len, m + py + Math.sin(d) * len); x.stroke();
    }
  };
  return { $, hash, split, resolve, drift, pop, run, pixels, moss };
})();
