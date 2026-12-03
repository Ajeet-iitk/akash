/* ═══════════════════════════════════════════════════════════════
   AKASH — the drift engine
   You cannot move the light. You can only bend the space around it.

   A hand-written gravitational game. Canvas 2D, no libraries.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const TAU = Math.PI * 2;
  const STEP = 1 / 120;

  const C = {
    gold: "#f4c879", goldRgb: "244,200,121",
    warm: "#fff6e2", warmRgb: "255,246,226",
    teal: "#63e6d5", tealRgb: "99,230,213",
    violet: "#9b8cff", violetRgb: "155,140,255",
    rose: "#ff7ea8", roseRgb: "255,126,168",
    blue: "#7fb2ff", blueRgb: "127,178,255",
    ink: "#f6efe4", inkRgb: "246,239,228"
  };

  const ACCENT = {
    gold: C.goldRgb, teal: C.tealRgb, violet: C.violetRgb,
    rose: C.roseRgb, blue: C.blueRgb
  };

  // ── levels ───────────────────────────────────────────────────
  // Positions are normalised (0..1) across the stage.
  const LEVELS = [
    {
      id: "first-light", accent: "gold", par: 42, speed: 0.94,
      features: ["well", "motes"],
      start: { x: 0.16, y: 0.5 }, dir: { x: 1, y: 0 },
      motes: [[0.33, 0.31], [0.5, 0.2], [0.68, 0.27], [0.77, 0.46], [0.63, 0.66], [0.44, 0.72]],
      anchors: [], rifts: [], winds: [], portal: { x: 0.27, y: 0.75 }
    },
    {
      id: "twin-moons", accent: "teal", par: 48, speed: 1.0,
      features: ["well", "motes", "anchors"],
      start: { x: 0.5, y: 0.1 }, dir: { x: 0.2, y: 1 },
      anchors: [
        { x: 0.27, y: 0.5, r: 0.072, g: 1.0, color: "teal" },
        { x: 0.73, y: 0.5, r: 0.072, g: 1.0, color: "violet" }
      ],
      motes: [[0.5, 0.28], [0.17, 0.7], [0.5, 0.53], [0.83, 0.7]],
      rifts: [], winds: [], portal: { x: 0.5, y: 0.88 }
    },
    {
      id: "weaver", accent: "violet", par: 56, speed: 0.97,
      features: ["well", "motes", "rifts"],
      start: { x: 0.13, y: 0.2 }, dir: { x: 0.8, y: 0.55 },
      anchors: [],
      motes: [[0.3, 0.16], [0.44, 0.3], [0.32, 0.47], [0.47, 0.64], [0.66, 0.76], [0.8, 0.58], [0.72, 0.37], [0.87, 0.22]],
      rifts: [{ x: 0.5, y: 0.5, r: 0.066 }],
      winds: [], portal: { x: 0.9, y: 0.13 }
    },
    {
      id: "eclipse", accent: "rose", par: 58, speed: 0.95,
      features: ["well", "motes", "eclipse"],
      start: { x: 0.5, y: 0.86 }, dir: { x: -0.6, y: -0.7 },
      anchors: [],
      motes: [[0.5, 0.16], [0.75, 0.3], [0.79, 0.62], [0.5, 0.84], [0.21, 0.62], [0.25, 0.3]],
      rifts: [],
      eclipses: [{ x: 0.5, y: 0.5, r: 0.072, path: { cx: 0.5, cy: 0.5, rx: 0.3, ry: 0.28, speed: 0.42, phase: 0 } }],
      winds: [], portal: { x: 0.5, y: 0.5 }
    },
    {
      id: "riptide", accent: "blue", par: 52, speed: 1.0,
      features: ["well", "motes", "wind"],
      start: { x: 0.12, y: 0.5 }, dir: { x: 1, y: 0 },
      anchors: [{ x: 0.5, y: 0.5, r: 0.026, g: 0.35, color: "blue" }],
      motes: [[0.28, 0.38], [0.4, 0.6], [0.55, 0.36], [0.67, 0.64], [0.8, 0.42]],
      rifts: [],
      winds: [
        { x: 0.5, y: 0.28, r: 0.3, ax: 0.16, ay: 0.02 },
        { x: 0.5, y: 0.72, r: 0.3, ax: -0.16, ay: -0.02 }
      ],
      portal: { x: 0.88, y: 0.7 }
    },
    {
      id: "loom", accent: "gold", par: 62, speed: 1.0,
      features: ["well", "motes", "anchors", "rifts"],
      start: { x: 0.5, y: 0.08 }, dir: { x: 0.6, y: 0.8 },
      anchors: [
        { x: 0.3, y: 0.3, r: 0.046, g: 0.82, color: "gold" },
        { x: 0.7, y: 0.3, r: 0.046, g: 0.82, color: "teal" },
        { x: 0.3, y: 0.7, r: 0.046, g: 0.82, color: "violet" },
        { x: 0.7, y: 0.7, r: 0.046, g: 0.82, color: "rose" }
      ],
      motes: [[0.16, 0.14], [0.84, 0.14], [0.86, 0.86], [0.14, 0.86], [0.5, 0.06], [0.5, 0.94]],
      rifts: [], winds: [], portal: { x: 0.5, y: 0.5 }
    },
    {
      id: "black-sun", accent: "violet", par: 66, speed: 0.96,
      features: ["well", "motes", "rifts", "eclipse"],
      start: { x: 0.14, y: 0.5 }, dir: { x: 1, y: 0.08 },
      anchors: [],
      motes: [[0.5, 0.2], [0.75, 0.34], [0.78, 0.66], [0.5, 0.8], [0.22, 0.66], [0.25, 0.34]],
      rifts: [{ x: 0.5, y: 0.5, r: 0.078, g: 1.5, lens: true }],
      winds: [], portal: { x: 0.5, y: 0.92 }
    },
    {
      id: "falling-sky", accent: "rose", par: 70, speed: 1.0,
      features: ["well", "motes", "wind", "rifts"],
      start: { x: 0.5, y: 0.1 }, dir: { x: 0.6, y: 0.6 },
      anchors: [{ x: 0.5, y: 0.5, r: 0.036, g: 0.5, color: "rose" }],
      motes: [[0.26, 0.18], [0.78, 0.3], [0.24, 0.46], [0.72, 0.52], [0.3, 0.7], [0.8, 0.74], [0.5, 0.9]],
      rifts: [
        { x: 0.5, y: 0.24, r: 0.048, path: { cx: 0.5, cy: 0.24, rx: 0.36, ry: 0.02, speed: 0.7, phase: 0 } },
        { x: 0.5, y: 0.42, r: 0.048, path: { cx: 0.5, cy: 0.42, rx: 0.38, ry: 0.02, speed: 0.55, phase: 2.1 } },
        { x: 0.5, y: 0.6, r: 0.048, path: { cx: 0.5, cy: 0.6, rx: 0.34, ry: 0.02, speed: 0.8, phase: 4.0 } },
        { x: 0.18, y: 0.78, r: 0.05 }
      ],
      winds: [], portal: { x: 0.12, y: 0.9 }
    },
    {
      id: "ascent", accent: "teal", par: 82, speed: 1.02,
      features: ["well", "motes", "anchors", "rifts", "wind"],
      start: { x: 0.5, y: 0.9 }, dir: { x: 0, y: -1 },
      anchors: [
        { x: 0.28, y: 0.42, r: 0.048, g: 0.9, color: "teal" },
        { x: 0.74, y: 0.62, r: 0.052, g: 0.9, color: "gold" }
      ],
      motes: [[0.5, 0.72], [0.72, 0.8], [0.88, 0.58], [0.72, 0.34], [0.5, 0.3], [0.28, 0.34], [0.15, 0.56], [0.3, 0.74]],
      rifts: [
        { x: 0.56, y: 0.5, r: 0.048, g: 1.35, lens: true },
        { x: 0.5, y: 0.25, r: 0.042, path: { cx: 0.5, cy: 0.22, rx: 0.28, ry: 0.03, speed: 0.6, phase: 1 } }
      ],
      winds: [{ x: 0.16, y: 0.6, r: 0.16, ax: 0.1, ay: -0.05 }],
      portal: { x: 0.5, y: 0.08 }
    },
    {
      id: "spiral", accent: "violet", par: 88, speed: 1.05,
      features: ["well", "motes", "hole", "nebula", "hunter"],
      start: { x: 0.5, y: 0.14 }, dir: { x: 0.75, y: 0.55 },
      anchors: [
        { x: 0.19, y: 0.3, r: 0.042, g: 0.72, color: "teal" },
        { x: 0.81, y: 0.7, r: 0.042, g: 0.72, color: "gold" }
      ],
      holes: [{ x: 0.5, y: 0.5, r: 0.026, g: 1.15 }],
      nebulae: [{ x: 0.16, y: 0.8, r: 0.18, color: "violet" }],
      enemies: 1,
      motes: [
        [0.5, 0.27], [0.65, 0.32], [0.72, 0.45], [0.66, 0.6], [0.5, 0.66],
        [0.34, 0.6], [0.28, 0.45], [0.35, 0.32], [0.18, 0.72], [0.82, 0.26]
      ],
      rifts: [
        { x: 0.5, y: 0.5, r: 0.038, path: { cx: 0.5, cy: 0.5, rx: 0.34, ry: 0.3, speed: 0.5, phase: 0 } },
        { x: 0.5, y: 0.5, r: 0.034, path: { cx: 0.5, cy: 0.5, rx: 0.34, ry: 0.3, speed: 0.5, phase: Math.PI } }
      ],
      winds: [{ x: 0.5, y: 0.5, r: 0.3, ax: 0.06, ay: -0.08 }],
      portal: { x: 0.5, y: 0.86 }
    },
    {
      id: "horizon", accent: "rose", par: 96, speed: 1.08,
      features: ["well", "motes", "wormhole", "pulsar", "satellite"],
      start: { x: 0.5, y: 0.9 }, dir: { x: -0.4, y: -0.8 },
      anchors: [],
      wormholes: [
        { x: 0.11, y: 0.14, r: 0.026, to: 1 },
        { x: 0.89, y: 0.86, r: 0.026, to: 0 }
      ],
      pulsars: [{ x: 0.5, y: 0.47, r: 0.02, period: 7.5, phase: 0.6, reach: 0.46 }],
      satellites: [{ r: 0.011, orbit: { cx: 0.5, cy: 0.47, rx: 0.16, ry: 0.12, speed: 0.85, phase: 0 } }],
      nebulae: [{ x: 0.5, y: 0.47, r: 0.24, color: "rose" }],
      motes: [
        [0.5, 0.16], [0.68, 0.22], [0.79, 0.37], [0.8, 0.56], [0.68, 0.72],
        [0.5, 0.78], [0.32, 0.72], [0.2, 0.56], [0.21, 0.37], [0.32, 0.22], [0.5, 0.47]
      ],
      rifts: [
        { x: 0.5, y: 0.47, r: 0.07, g: 1.8, lens: true },
        { x: 0.5, y: 0.47, r: 0.03, path: { cx: 0.5, cy: 0.47, rx: 0.36, ry: 0.3, speed: 0.9, phase: 0 } },
        { x: 0.5, y: 0.47, r: 0.03, path: { cx: 0.5, cy: 0.47, rx: 0.36, ry: 0.3, speed: 0.9, phase: 2.1 } },
        { x: 0.5, y: 0.47, r: 0.03, path: { cx: 0.5, cy: 0.47, rx: 0.36, ry: 0.3, speed: 0.9, phase: 4.2 } }
      ],
      winds: [
        { x: 0.5, y: 0.16, r: 0.2, ax: 0.12, ay: 0.03 },
        { x: 0.5, y: 0.82, r: 0.2, ax: -0.12, ay: -0.03 }
      ],
      portal: { x: 0.5, y: 0.07 }
    },
    {
      id: "last-light", accent: "gold", par: 104, speed: 1.1,
      features: ["well", "motes", "hole", "planet", "pulsar", "wormhole", "nebula", "satellite", "hunter"],
      start: { x: 0.14, y: 0.86 }, dir: { x: 0.9, y: -0.5 },
      anchors: [
        { x: 0.3, y: 0.28, r: 0.046, g: 0.85, color: "gold" },
        { x: 0.72, y: 0.34, r: 0.042, g: 0.7, color: "teal" },
        { x: 0.56, y: 0.72, r: 0.05, g: 0.9, color: "rose" }
      ],
      holes: [{ x: 0.84, y: 0.18, r: 0.03, g: 1.35 }],
      wormholes: [
        { x: 0.1, y: 0.5, r: 0.025, to: 1 },
        { x: 0.9, y: 0.5, r: 0.025, to: 0 }
      ],
      pulsars: [{ x: 0.18, y: 0.84, r: 0.019, period: 6.2, phase: 1.4, reach: 0.42 }],
      planets: [{ x: 0.5, y: 0.5, r: 0.056, g: 0.62, color: "rose", ring: true, cracks: true }],
      satellites: [
        { r: 0.011, orbit: { cx: 0.5, cy: 0.5, rx: 0.19, ry: 0.14, speed: 0.7, phase: 0 } },
        { r: 0.009, orbit: { cx: 0.5, cy: 0.5, rx: 0.23, ry: 0.17, speed: -0.52, phase: 2.4 } }
      ],
      nebulae: [
        { x: 0.5, y: 0.18, r: 0.2, color: "teal" },
        { x: 0.5, y: 0.82, r: 0.2, color: "violet" }
      ],
      enemies: 2,
      motes: [
        [0.14, 0.16], [0.34, 0.1], [0.54, 0.16], [0.78, 0.12], [0.88, 0.3],
        [0.9, 0.52], [0.8, 0.74], [0.6, 0.88], [0.38, 0.86], [0.16, 0.68],
        [0.1, 0.44], [0.5, 0.5]
      ],
      rifts: [
        { x: 0.5, y: 0.2, r: 0.036, path: { cx: 0.5, cy: 0.2, rx: 0.4, ry: 0.04, speed: 0.8, phase: 0 } },
        { x: 0.5, y: 0.5, r: 0.036, path: { cx: 0.5, cy: 0.5, rx: 0.4, ry: 0.04, speed: 0.62, phase: 2.4 } },
        { x: 0.5, y: 0.8, r: 0.036, path: { cx: 0.5, cy: 0.8, rx: 0.36, ry: 0.04, speed: 0.92, phase: 4.4 } }
      ],
      eclipses: [
        { x: 0.5, y: 0.5, r: 0.055, path: { cx: 0.5, cy: 0.5, rx: 0.2, ry: 0.22, speed: 0.55, phase: 1.2 } }
      ],
      winds: [
        { x: 0.2, y: 0.5, r: 0.22, ax: 0.11, ay: 0.02 },
        { x: 0.8, y: 0.5, r: 0.22, ax: -0.11, ay: -0.02 }
      ],
      portal: { x: 0.5, y: 0.94 }
    },
    {
      id: "ninth", accent: "gold", par: 92, speed: 0.9, calm: true, secret: true,
      features: ["well", "motes", "hole", "wormhole", "nebula"],
      start: { x: 0.5, y: 0.84 }, dir: { x: 0.2, y: -0.8 },
      anchors: [],
      holes: [{ x: 0.5, y: 0.5, r: 0.024, g: 0.7 }],
      wormholes: [
        { x: 0.22, y: 0.22, r: 0.024, to: 1 },
        { x: 0.78, y: 0.78, r: 0.024, to: 0 }
      ],
      nebulae: [{ x: 0.5, y: 0.5, r: 0.34, color: "gold" }],
      motes: [[0.5, 0.16], [0.65, 0.26], [0.72, 0.42], [0.66, 0.6], [0.5, 0.68], [0.34, 0.6], [0.28, 0.42], [0.35, 0.26], [0.5, 0.42]],
      rifts: [], winds: [], portal: { x: 0.5, y: 0.065 }
    }
  ];

  // ── module state ─────────────────────────────────────────────
  let cv, ctx;
  let W = 1, H = 1, S = 1, DPR = 1;
  let listeners = [];
  let raf = 0, lastNow = 0, accum = 0;
  let glow = {}, bgCache = null;
  let twinkles = [];
  let G = null;
  let mode = "story";
  let bonusHeart = false;
  let status = "closed";
  let reduce = false;
  let actx = null;
  let rainbowTrail = false;
  let lastEnergyEmit = 0, lastTimeEmit = 0;

  function emit(type, data) {
    const ev = Object.assign({ type: type, mode: mode }, data || {});
    for (let i = 0; i < listeners.length; i++) {
      try { listeners[i](ev); } catch (e) { console.error(e); }
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // ── glow sprites ─────────────────────────────────────────────
  function makeGlow(rgb) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(" + rgb + ",1)");
    g.addColorStop(0.18, "rgba(" + rgb + ",0.72)");
    g.addColorStop(0.42, "rgba(" + rgb + ",0.26)");
    g.addColorStop(0.7, "rgba(" + rgb + ",0.07)");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return c;
  }

  function initGlow() {
    glow.gold = makeGlow(C.goldRgb);
    glow.warm = makeGlow(C.warmRgb);
    glow.teal = makeGlow(C.tealRgb);
    glow.violet = makeGlow(C.violetRgb);
    glow.rose = makeGlow(C.roseRgb);
    glow.blue = makeGlow(C.blueRgb);
    glow.ink = makeGlow(C.inkRgb);
  }

  function blit(spr, x, y, radius, alpha) {
    if (alpha <= 0.002 || radius <= 0) return;
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * alpha;
    ctx.drawImage(spr, x - radius, y - radius, radius * 2, radius * 2);
    ctx.globalAlpha = a;
  }

  // ── sizing ───────────────────────────────────────────────────
  function resize() {
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    const oldW = W, oldH = H, oldS = S;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(2, r.width);
    H = Math.max(2, r.height);
    S = Math.min(W, H);
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    bgCache = null;

    if (G && oldW > 2 && oldH > 2) {
      const rx = W / oldW, ry = H / oldH, rs = S / oldS;
      G.drifter.x *= rx; G.drifter.y *= ry;
      G.drifter.vx *= rs; G.drifter.vy *= rs;
      G.motes.forEach(function (m) { m.x *= rx; m.y *= ry; });
      G.anchors.forEach(function (a) { a.x *= rx; a.y *= ry; a.r *= rs; });
      G.rifts.forEach(function (q) { q.x *= rx; q.y *= ry; q.r *= rs; });
      G.eclipses.forEach(function (e) { e.x *= rx; e.y *= ry; e.r *= rs; });
      G.winds.forEach(function (w) { w.x *= rx; w.y *= ry; w.r *= rs; });
      G.portal.x *= rx; G.portal.y *= ry;
      G.pointer.x *= rx; G.pointer.y *= ry;
      G.trail.forEach(function (p) { p.x *= rx; p.y *= ry; });
      G.particles.forEach(function (p) { p.x *= rx; p.y *= ry; });
      G.rings.forEach(function (p) { p.x *= rx; p.y *= ry; p.r *= rs; p.max *= rs; });
    }
    buildTwinkles();
  }

  function buildTwinkles() {
    twinkles = [];
    const n = Math.round(Math.min(46, (W * H) / 16000));
    for (let i = 0; i < n; i++) {
      twinkles.push({
        x: Math.random(), y: Math.random(),
        r: Math.random() * 1.3 + 0.3,
        a: Math.random() * 0.5 + 0.2,
        ph: Math.random() * TAU,
        sp: 0.3 + Math.random() * 1.4
      });
    }
  }

  function buildBgCache() {
    const c = document.createElement("canvas");
    c.width = Math.round(W * DPR);
    c.height = Math.round(H * DPR);
    const g = c.getContext("2d");
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    const base = g.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, "#070a18");
    base.addColorStop(0.5, "#060713");
    base.addColorStop(1, "#03040b");
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);

    g.globalCompositeOperation = "lighter";
    const blobs = [
      { x: 0.18, y: 0.2, r: 0.55, c: C.violetRgb, a: 0.16 },
      { x: 0.84, y: 0.72, r: 0.6, c: C.tealRgb, a: 0.10 },
      { x: 0.7, y: 0.18, r: 0.42, c: C.roseRgb, a: 0.07 },
      { x: 0.5, y: 0.55, r: 0.7, c: C.blueRgb, a: 0.05 }
    ];
    blobs.forEach(function (b) {
      const gr = g.createRadialGradient(b.x * W, b.y * H, 0, b.x * W, b.y * H, b.r * S);
      gr.addColorStop(0, "rgba(" + b.c + "," + b.a + ")");
      gr.addColorStop(1, "rgba(" + b.c + ",0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    });
    g.globalCompositeOperation = "source-over";

    const n = Math.round((W * H) / 7000);
    for (let i = 0; i < Math.min(260, n); i++) {
      const x = Math.random() * W, y = Math.random() * H;
      const r = Math.random() * 1.1 + 0.15;
      const a = Math.random() * 0.5 + 0.12;
      g.fillStyle = "rgba(246,239,228," + a.toFixed(3) + ")";
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    bgCache = c;
  }

  // ── level construction ───────────────────────────────────────
  function levelDef(index) {
    return LEVELS[index] || LEVELS[0];
  }

  function maxHeartsFor() {
    if (mode === "zen") return 99;
    let h = 3 + (bonusHeart ? 1 : 0);
    if (mode === "void") h = 2 + (bonusHeart ? 1 : 0);
    return h;
  }

  function buildLevel(index, opts) {
    opts = opts || {};
    const def = levelDef(index);
    const depth = 1 + index * 0.011;
    const mods = mode === "void"
      ? { speed: 1.14 * depth, drain: 1.24 * (1 + index * 0.016), rift: 1.12 }
      : { speed: depth, drain: 1 + index * 0.016, rift: 1 };

    G = {
      index: index,
      def: def,
      secret: !!def.secret,
      zen: false,
      levelName: "",
      startX: def.start.x, startY: def.start.y,
      motes: def.motes.map(function (m, i) {
        return { x: m[0] * W, y: m[1] * H, nx: m[0], ny: m[1], got: false, ph: i * 1.3, pull: 0 };
      }),
      anchors: (def.anchors || []).map(function (a) {
        return { x: a.x * W, y: a.y * H, nx: a.x, ny: a.y, r: a.r * S, g: a.g, color: ACCENT[a.color] || C.goldRgb, ph: Math.random() * TAU };
      }),
      rifts: (def.rifts || []).map(function (r) {
        return {
          x: r.x * W, y: r.y * H, nx: r.x, ny: r.y,
          r: r.r * S * mods.rift, g: r.g || 0, lens: !!r.lens,
          path: r.path || null, ph: r.path ? r.path.phase : Math.random() * TAU
        };
      }),
      eclipses: (def.eclipses || []).map(function (e) {
        return { x: e.x * W, y: e.y * H, nx: e.x, ny: e.y, r: e.r * S, path: e.path, ph: e.path.phase };
      }),
      holes: (def.holes || []).map(function (h) {
        return { x: h.x * W, y: h.y * H, nx: h.x, ny: h.y, r: h.r * S, g: h.g || 1, ph: Math.random() * TAU };
      }),
      wormholes: (def.wormholes || []).map(function (w) {
        return { x: w.x * W, y: w.y * H, nx: w.x, ny: w.y, r: w.r * S, to: w.to || 0, ph: Math.random() * TAU };
      }),
      nebulae: (def.nebulae || []).map(function (n) {
        return { x: n.x * W, y: n.y * H, nx: n.x, ny: n.y, r: n.r * S, color: ACCENT[n.color] || C.violetRgb, ph: Math.random() * TAU };
      }),
      pulsars: (def.pulsars || []).map(function (p) {
        return { x: p.x * W, y: p.y * H, nx: p.x, ny: p.y, r: p.r * S, period: p.period || 7, phase: p.phase || 0, reach: (p.reach || 0.4) * S, angle: p.phase || 0, ph: Math.random() * TAU };
      }),
      planets: (def.planets || []).map(function (p) {
        return { x: p.x * W, y: p.y * H, nx: p.x, ny: p.y, r: p.r * S, g: p.g || 0.6, color: ACCENT[p.color] || C.roseRgb, ring: !!p.ring, cracks: !!p.cracks, ph: Math.random() * TAU };
      }),
      satellites: (def.satellites || []).map(function (s) {
        return {
          x: s.orbit.cx * W, y: s.orbit.cy * H, r: s.r * S,
          orbit: { cx: s.orbit.cx * W, cy: s.orbit.cy * H, rx: s.orbit.rx * W, ry: s.orbit.ry * H, speed: s.orbit.speed, phase: s.orbit.phase || 0 },
          ph: Math.random() * TAU
        };
      }),
      hunters: [],
      hunterCount: def.enemies || 0,
      hunterAt: 0,
      warpCd: 0,
      warpFlash: 0,
      winds: (def.winds || []).map(function (w) {
        return { x: w.x * W, y: w.y * H, nx: w.x, ny: w.y, r: w.r * S, ax: w.ax, ay: w.ay };
      }),
      portal: { x: def.portal.x * W, y: def.portal.y * H, nx: def.portal.x, ny: def.portal.y, open: false, ph: Math.random() * TAU },
      drifter: {
        x: def.start.x * W, y: def.start.y * H,
        vx: def.dir.x * 0.155 * S * def.speed * mods.speed,
        vy: def.dir.y * 0.155 * S * def.speed * mods.speed
      },
      trail: [],
      collected: 0,
      total: def.motes.length,
      hearts: maxHeartsFor(),
      maxHearts: maxHeartsFor(),
      damage: 0,
      energy: 100,
      held: false,
      strength: 0,
      pointer: { x: W / 2, y: H / 2 },
      touch: false,
      wellReady: true,
      time: 0,
      started: false,
      doneAt: 0,
      failAt: 0,
      invuln: 0,
      shake: 0,
      flash: 0,
      flashColor: C.gold,
      particles: [],
      rings: [],
      accel: { x: 0, y: 0 },
      lastInput: performance.now(),
      quietSent: false,
      lockedMsgAt: 0,
      done: false,
      failed: false,
      wave: 0,
      gathered: 0,
      lastMoteAt: 0,
      pulse: 0,
      mods: mods
    };

    buildTwinkles();
    spawnHunters();
    prerenderLevel();
  }

  function spawnHunters() {
    if (!G || !G.hunterCount) return;
    for (let i = 0; i < G.hunterCount; i++) spawnHunter(i * 0.17);
    G.hunterAt = performance.now();
  }

  function spawnHunter(delay) {
    if (!G) return;
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    if (edge === 0) { x = -S * 0.04; y = Math.random() * H; }
    else if (edge === 1) { x = W + S * 0.04; y = Math.random() * H; }
    else if (edge === 2) { x = Math.random() * W; y = -S * 0.04; }
    else { x = Math.random() * W; y = H + S * 0.04; }
    G.hunters.push({
      x: x, y: y, vx: 0, vy: 0, r: S * 0.018,
      hp: 1, ph: Math.random() * TAU, born: performance.now() + (delay || 0) * 1000
    });
  }

  function prerenderLevel() {
    // nothing cached yet; background cache is size-based
  }

  function buildZen() {
    const def = {
      id: "zen", accent: "teal", par: 0, speed: 0.9, calm: true, zen: true,
      start: { x: 0.5, y: 0.5 }, dir: { x: 0.7, y: -0.6 },
      motes: [], anchors: [{ x: 0.5, y: 0.5, r: 0.018, g: 0.18, color: "teal" }],
      rifts: [], winds: [], portal: { x: 0.5, y: 0.5 }
    };
    buildLevel(0, {});
    G.def = def;
    G.zen = true;
    G.total = 0;
    G.collected = 0;
    G.gathered = 0;
    G.wave = 1;
    G.portal.open = false;
    G.portal.hidden = true;
    G.motes = [];
    G.anchors = def.anchors.map(function (a) {
      return { x: a.x * W, y: a.y * H, nx: a.x, ny: a.y, r: a.r * S, g: a.g, color: C.tealRgb, ph: 0 };
    });
    G.hearts = 99;
    G.maxHearts = 99;
    G.drifter = { x: W * 0.5, y: H * 0.5, vx: 0.14 * S, vy: -0.09 * S };
    spawnZenWave();
  }

  function spawnZenWave() {
    const count = 6 + Math.min(4, G.wave);
    G.motes = [];
    const cx = 0.5, cy = 0.5;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + Math.random() * 0.5;
      const rr = 0.2 + Math.random() * 0.2;
      G.motes.push({
        x: clamp(cx + Math.cos(a) * rr * (W / S), 0.08, 0.92) * W,
        y: clamp(cy + Math.sin(a) * rr, 0.1, 0.9) * H,
        got: false, ph: Math.random() * TAU, pull: 0, nx: cx, ny: cy
      });
    }
    G.total = G.motes.length;
    G.collected = 0;
    emit("motes", { c: G.gathered, t: "∞" });
  }

  function offsetForTouch(x, y) {
    if (!G || !G.touch) return { x: x, y: y };
    return { x: x, y: clamp(y - S * 0.085, S * 0.02, H - S * 0.02) };
  }

  // ── physics ──────────────────────────────────────────────────
  function accelAt(x, y, includeWell, wellStrength, px, py) {
    let ax = 0, ay = 0;

    if (G) {
      for (let i = 0; i < G.anchors.length; i++) {
        const a = G.anchors[i];
        const dx = a.x - x, dy = a.y - y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const reach = a.r * 3.6;
        const fall = 1 / (1 + Math.pow(d / reach, 1.85));
        const maxA = 1.15 * S * a.g;
        ax += (dx / d) * maxA * fall;
        ay += (dy / d) * maxA * fall;
        // never let the light enter a star
        if (d < a.r * 1.02) {
          const k = (1 - d / (a.r * 1.02)) * 4.2 * S * a.g;
          ax -= (dx / d) * k;
          ay -= (dy / d) * k;
        }
      }

      for (let i = 0; i < G.rifts.length; i++) {
        const r = G.rifts[i];
        if (!r.g) continue;
        const dx = r.x - x, dy = r.y - y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const reach = r.r * 4.2;
        const fall = 1 / (1 + Math.pow(d / reach, 1.7));
        const maxA = 1.5 * S * r.g;
        ax += (dx / d) * maxA * fall;
        ay += (dy / d) * maxA * fall;
      }

      for (let i = 0; i < G.holes.length; i++) {
        const h = G.holes[i];
        const dx = h.x - x, dy = h.y - y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const reach = h.r * 5.6;
        const fall = 1 / (1 + Math.pow(d / reach, 1.6));
        const maxA = 2.35 * S * h.g;
        ax += (dx / d) * maxA * fall;
        ay += (dy / d) * maxA * fall;
        // frame dragging: a slow tangential swirl
        ax += (-dy / d) * maxA * 0.16 * fall;
        ay += (dx / d) * maxA * 0.16 * fall;
      }

      for (let i = 0; i < G.planets.length; i++) {
        const p = G.planets[i];
        const dx = p.x - x, dy = p.y - y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const reach = p.r * 3.4;
        const fall = 1 / (1 + Math.pow(d / reach, 2.0));
        const maxA = 1.15 * S * p.g;
        ax += (dx / d) * maxA * fall;
        ay += (dy / d) * maxA * fall;
      }

      for (let i = 0; i < G.pulsars.length; i++) {
        const p = G.pulsars[i];
        const dx = p.x - x, dy = p.y - y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const reach = p.r * 4.2;
        const fall = 1 / (1 + Math.pow(d / reach, 1.9));
        const maxA = 1.05 * S;
        ax += (dx / d) * maxA * fall;
        ay += (dy / d) * maxA * fall;
      }

      for (let i = 0; i < G.winds.length; i++) {
        const w = G.winds[i];
        const dx = x - w.x, dy = y - w.y;
        const d = Math.hypot(dx, dy);
        if (d < w.r) {
          const f = 1 - d / w.r;
          ax += w.ax * S * f;
          ay += w.ay * S * f;
        }
      }

      if (includeWell && wellStrength > 0.001) {
        const dx = px - x, dy = py - y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const reach = 0.125 * S;
        const fall = 1 / (1 + Math.pow(d / reach, 1.72));
        const maxA = 1.35 * S * wellStrength;
        ax += (dx / d) * maxA * fall;
        ay += (dy / d) * maxA * fall;
      }
    }
    return { x: ax, y: ay };
  }

  function eclipseBlocks(x, y) {
    if (!G || !G.eclipses.length) return false;
    for (let i = 0; i < G.eclipses.length; i++) {
      const e = G.eclipses[i];
      if (Math.hypot(x - e.x, y - e.y) < e.r * 0.95) return true;
    }
    return false;
  }

  function simulate(h) {
    if (!G || status !== "playing") return;
    const d = G.drifter;

    const blocked = G.held && eclipseBlocks(G.pointer.x, G.pointer.y);
    const wellOn = G.held && G.strength > 0.002 && !blocked;

    const a = accelAt(d.x, d.y, wellOn, G.strength, G.pointer.x, G.pointer.y);
    G.accel = a;

    d.vx += a.x * h;
    d.vy += a.y * h;

    // a breath of drag so orbits settle
    const drag = 0.055;
    d.vx *= 1 - drag * h;
    d.vy *= 1 - drag * h;

    const sp = Math.hypot(d.vx, d.vy);
    const maxSp = 0.64 * S;
    if (sp > maxSp) {
      d.vx = (d.vx / sp) * maxSp;
      d.vy = (d.vy / sp) * maxSp;
    }

    d.x += d.vx * h;
    d.y += d.vy * h;

    // nebula fog: thick, slow, and full of hidden drag
    for (let i = 0; i < G.nebulae.length; i++) {
      const nb = G.nebulae[i];
      const dx = d.x - nb.x, dy = d.y - nb.y;
      const dist = Math.hypot(dx, dy);
      if (dist < nb.r) {
        const f = 1 - dist / nb.r;
        const drag = 0.85 * f;
        d.vx *= 1 - drag * h;
        d.vy *= 1 - drag * h;
        d.vx += (-dy / (dist || 1)) * 0.035 * S * f * h;
        d.vy += (dx / (dist || 1)) * 0.035 * S * f * h;
      }
    }

    // soft walls
    const m = S * 0.028;
    if (d.x < m) { d.x = m; d.vx = Math.abs(d.vx) * 0.82; wallHit(d.x, d.y); }
    else if (d.x > W - m) { d.x = W - m; d.vx = -Math.abs(d.vx) * 0.82; wallHit(d.x, d.y); }
    if (d.y < m) { d.y = m; d.vy = Math.abs(d.vy) * 0.82; wallHit(d.x, d.y); }
    else if (d.y > H - m) { d.y = H - m; d.vy = -Math.abs(d.vy) * 0.82; wallHit(d.x, d.y); }

    if (G.invuln > 0) G.invuln -= h;
    G.pulse += h;

    // motes
    for (let i = 0; i < G.motes.length; i++) {
      const mo = G.motes[i];
      if (mo.got) continue;
      const dx = d.x - mo.x, dy = d.y - mo.y;
      const dist = Math.hypot(dx, dy);
      const magnet = 0.105 * S;
      if (dist < magnet && dist > 0.001) {
        const f = (1 - dist / magnet);
        mo.x += (dx / dist) * f * 0.34 * S * h;
        mo.y += (dy / dist) * f * 0.34 * S * h;
        mo.pull = Math.max(mo.pull, f);
      } else {
        mo.pull *= 0.94;
      }
      if (dist < 0.032 * S + 5) collectMote(i);
    }

    // rifts
    if (G.invuln <= 0) {
      for (let i = 0; i < G.rifts.length; i++) {
        const r = G.rifts[i];
        if (Math.hypot(d.x - r.x, d.y - r.y) < r.r + 0.016 * S) {
          hurt(r.x, r.y, r);
          break;
        }
      }
    }

    // black holes, planets, pulsars and satellites
    if (G.invuln <= 0) {
      for (let i = 0; i < G.holes.length; i++) {
        const h = G.holes[i];
        if (Math.hypot(d.x - h.x, d.y - h.y) < h.r * 0.98) { hurt(h.x, h.y, h); break; }
      }
    }
    if (G.invuln <= 0) {
      for (let i = 0; i < G.planets.length; i++) {
        const p = G.planets[i];
        if (Math.hypot(d.x - p.x, d.y - p.y) < p.r * 1.02) { hurt(p.x, p.y, p); break; }
      }
    }
    if (G.invuln <= 0) {
      for (let i = 0; i < G.pulsars.length; i++) {
        const p = G.pulsars[i];
        const dx = d.x - p.x, dy = d.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < p.reach) {
          const ang = Math.atan2(dy, dx);
          let diff = Math.abs(((ang - p.angle + Math.PI) % TAU + TAU) % TAU - Math.PI);
          diff = Math.min(diff, Math.PI - diff);
          if (diff < 0.11) { hurt(p.x, p.y, p); break; }
        }
      }
    }
    if (G.invuln <= 0) {
      for (let i = 0; i < G.satellites.length; i++) {
        const s = G.satellites[i];
        if (Math.hypot(d.x - s.x, d.y - s.y) < s.r + 0.012 * S) { hurt(s.x, s.y, s); break; }
      }
    }

    // wormholes: one door, two rings
    if (G.warpCd > 0) G.warpCd -= h;
    if (G.warpCd <= 0) {
      for (let i = 0; i < G.wormholes.length; i++) {
        const w = G.wormholes[i];
        if (Math.hypot(d.x - w.x, d.y - w.y) < w.r * 1.15) {
          const to = G.wormholes[w.to];
          if (to && to !== w) {
            d.x = to.x;
            d.y = to.y;
            const sp = Math.max(Math.hypot(d.vx, d.vy), 0.1 * S);
            d.vx = (Math.random() - 0.5) * sp * 0.6;
            d.vy = (Math.random() - 0.5) * sp * 0.6;
            G.warpCd = 1.1;
            G.warpFlash = 1;
            G.flash = Math.max(G.flash, 0.5);
            G.flashColor = C.blue;
            burst(w.x, w.y, "blue", 26, 0.24);
            burst(to.x, to.y, "blue", 26, 0.24);
            G.rings.push({ x: to.x, y: to.y, r: 3, max: S * 0.15, life: 0, color: C.blueRgb });
            if (actx) actx.warp();
          }
          break;
        }
      }
    }

    // hunters: shards that chase the light
    const nowMs = performance.now();
    for (let i = G.hunters.length - 1; i >= 0; i--) {
      const hu = G.hunters[i];
      if (nowMs < hu.born) continue;
      const dx = d.x - hu.x, dy = d.y - hu.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const speed = (0.052 + G.index * 0.0028) * S * G.mods.speed;
      hu.vx += (dx / dist) * speed * 1.6 * h;
      hu.vy += (dy / dist) * speed * 1.6 * h;
      const hs = Math.hypot(hu.vx, hu.vy);
      const hmax = speed * 1.15;
      if (hs > hmax) { hu.vx = (hu.vx / hs) * hmax; hu.vy = (hu.vy / hs) * hmax; }
      hu.x += hu.vx * h;
      hu.y += hu.vy * h;

      // a well breaks a hunter
      if (G.held && G.strength > 0.3) {
        const pdx = hu.x - G.pointer.x, pdy = hu.y - G.pointer.y;
        const pd = Math.hypot(pdx, pdy);
        if (pd < 0.105 * S) {
          const pull = 1 - pd / (0.105 * S);
          hu.vx += (pdx / (pd || 1)) * 0.4 * S * pull * h;
          hu.vy += (pdy / (pd || 1)) * 0.4 * S * pull * h;
          hu.hp -= 2.4 * pull * h * G.strength;
          if (hu.hp <= 0) {
            burst(hu.x, hu.y, "violet", 22, 0.24);
            G.hunters.splice(i, 1);
            G.hunterAt = nowMs;
            if (actx) actx.chime();
            continue;
          }
        }
      }

      if (G.invuln <= 0 && dist < hu.r + 0.014 * S) {
        hurt(hu.x, hu.y, hu);
        hu.vx = -hu.vx * 1.4;
        hu.vy = -hu.vy * 1.4;
      }
    }
    if (G.hunters.length < G.hunterCount && nowMs - G.hunterAt > 7200) {
      spawnHunter(0);
      G.hunterAt = nowMs;
    }

    // portal
    if (G.portal.open && !G.portal.hidden) {
      const dist = Math.hypot(d.x - G.portal.x, d.y - G.portal.y);
      if (dist < 0.034 * S + 6) completeLevel();
      if (dist < 0.11 * S && performance.now() - G.lockedMsgAt > 6000) {
        G.lockedMsgAt = performance.now();
        emit("nearGate");
      }
    } else if (!G.portal.hidden && G.motes.length && G.collected < G.total) {
      const dist = Math.hypot(d.x - G.portal.x, d.y - G.portal.y);
      if (dist < 0.045 * S && performance.now() - G.lockedMsgAt > 7000) {
        G.lockedMsgAt = performance.now();
        emit("lockedPortal", { c: G.collected, t: G.total });
      }
    }

    // trail (sampled)
    if (G.trail.length === 0 || Math.hypot(d.x - G.trail[G.trail.length - 1].x, d.y - G.trail[G.trail.length - 1].y) > S * 0.006) {
      G.trail.push({ x: d.x, y: d.y, t: G.time });
      if (G.trail.length > 52) G.trail.shift();
    }
  }

  function wallHit(x, y) {
    if (!G) return;
    for (let i = 0; i < 4; i++) {
      G.particles.push({
        x: x, y: y,
        vx: (Math.random() - 0.5) * 0.1 * S, vy: (Math.random() - 0.5) * 0.1 * S,
        life: 0, max: 0.5 + Math.random() * 0.4,
        size: 1 + Math.random() * 2, color: C.tealRgb
      });
    }
    G.shake = Math.max(G.shake, 3);
  }

  // ── game events ──────────────────────────────────────────────
  function collectMote(i) {
    const mo = G.motes[i];
    if (mo.got) return;
    mo.got = true;
    G.collected++;
    G.gathered++;
    G.lastMoteAt = performance.now();
    G.flash = Math.max(G.flash, 0.22);
    G.flashColor = G.def.accent === "gold" ? C.gold : C.teal;
    burst(mo.x, mo.y, G.def.accent, 18, 0.22);
    if (actx) actx.mote(Math.min(G.collected - 1, 7), G.total);

    if (G.zen) emit("motes", { c: G.gathered, t: "∞" });
    else emit("motes", { c: G.collected, t: G.total });
    if (actx) actx.whoosh();

    if (G.zen) {
      if (G.collected >= G.motes.length) {
        G.wave++;
        G.flash = 0.6;
        burst(W / 2, H / 2, "gold", 60, 0.5);
        if (actx) actx.portal();
        emit("zenwave", { wave: G.wave, gathered: G.gathered });
        setTimeout(function () { if (G && G.zen) spawnZenWave(); }, 420);
      }
      return;
    }

    if (G.collected >= G.total) {
      G.portal.open = true;
      G.flash = 0.75;
      G.flashColor = C.gold;
      burst(G.portal.x, G.portal.y, "gold", 54, 0.5);
      G.rings.push({ x: G.portal.x, y: G.portal.y, r: 4, max: S * 0.22, life: 0, color: C.goldRgb });
      if (actx) actx.portal();
      emit("gate");
    }
  }

  function hurt(hx, hy, obj) {
    if (!G || G.invuln > 0) return;
    G.hearts--;
    G.damage++;
    G.invuln = 2.3;
    G.shake = 22;
    G.flash = 0.7;
    G.flashColor = C.rose;
    if (actx) actx.hurt();

    const d = G.drifter;
    const dx = d.x - hx, dy = d.y - hy;
    const dist = Math.hypot(dx, dy) || 1;
    const push = 0.34 * S;
    d.vx = (dx / dist) * push + (Math.random() - 0.5) * 0.1 * S;
    d.vy = (dy / dist) * push + (Math.random() - 0.5) * 0.1 * S;
    burst(d.x, d.y, "rose", 26, 0.32);
    G.rings.push({ x: d.x, y: d.y, r: 6, max: S * 0.2, life: 0, color: C.roseRgb });

    emit("hearts", { hearts: G.hearts, max: G.maxHearts });
    if (G.hearts <= 0) {
      G.failed = true;
      G.doneAt = performance.now();
      status = "dead";
      setHeld(false);
      if (actx) actx.fail();
      G.flash = 1;
      burst(d.x, d.y, "violet", 55, 0.6);
      setTimeout(function () { if (G && G.failed) emit("fail", { index: G.index }); }, 900);
    }
  }

  function completeLevel() {
    if (!G || G.done) return;
    G.done = true;
    G.doneAt = performance.now();
    status = "complete";
    setHeld(false);
    if (actx) actx.complete();
    G.flash = 0.85;
    G.flashColor = C.gold;
    G.rings.push({ x: G.portal.x, y: G.portal.y, r: 8, max: S * 0.6, life: 0, color: C.goldRgb });
    burst(G.portal.x, G.portal.y, "gold", 80, 0.7);

    const t = G.time;
    const rating = G.damage === 0 && t <= G.def.par ? 3 : G.damage <= 1 ? 2 : 1;
    const stats = {
      index: G.index, time: t, motes: G.collected, total: G.total,
      damage: G.damage, perfect: G.damage === 0, rating: rating,
      secret: G.secret, id: G.def.id
    };
    setTimeout(function () {
      if (G && G.done) {
        emit("complete", stats);
        if (stats.perfect) emit("perfect", { index: stats.index });
      }
    }, 1150);
  }

  // ── particles & effects ──────────────────────────────────────
  function burst(x, y, colorName, count, power) {
    if (!G) return;
    const rgb = ACCENT[colorName] || C.goldRgb;
    const sp = power * S;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU;
      const r = Math.random() * sp;
      G.particles.push({
        x: x, y: y,
        vx: Math.cos(a) * r, vy: Math.sin(a) * r,
        life: 0, max: 0.6 + Math.random() * 0.9,
        size: 1.2 + Math.random() * 2.6, color: rgb, drag: 0.9
      });
    }
  }

  function updateEffects(dt) {
    if (!G) return;
    G.shake *= Math.pow(0.0025, dt);
    G.flash *= Math.pow(0.0012, dt);
    if (G.warpFlash > 0) G.warpFlash = Math.max(0, G.warpFlash - dt * 1.8);
    if (G.shake < 0.1) G.shake = 0;

    for (let i = G.particles.length - 1; i >= 0; i--) {
      const p = G.particles[i];
      p.life += dt;
      if (p.life >= p.max) { G.particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const dr = p.drag == null ? 0.94 : p.drag;
      p.vx *= Math.pow(dr, dt * 60);
      p.vy *= Math.pow(dr, dt * 60);
    }
    for (let i = G.rings.length - 1; i >= 0; i--) {
      const r = G.rings[i];
      r.life += dt;
      if (r.life > 1.2) { G.rings.splice(i, 1); continue; }
    }

    // energy & well
    if (status === "playing") {
      G.time += dt;
      const calm = G.def.calm || G.zen;
      if (G.held && G.energy > 0.5 && !eclipseBlocks(G.pointer.x, G.pointer.y)) {
        if (!calm) G.energy -= 29 * G.mods.drain * dt;
        G.strength = Math.min(1, G.strength + dt / 0.38);
        G.wellReady = true;
        if (G.energy <= 0) {
          G.energy = 0;
          G.strength = 0;
          G.held = false;
          if (actx) actx.stopWell();
        }
      } else {
        G.strength = Math.max(0, G.strength - dt / 0.18);
        if (G.energy < 100) G.energy = Math.min(100, G.energy + (calm ? 40 : 18) * dt);
      }
      if (actx && G.held) actx.setWell(G.strength);

      emitThrottled("energy", { v: Math.round(G.energy) });
      emitThrottled("time", { t: G.time });

      if (!G.quietSent && performance.now() - G.lastInput > 45000) {
        G.quietSent = true;
        emit("quiet");
      }
    }
  }

  function emitThrottled(type, data) {
    const now = performance.now();
    if (type === "energy" && now - lastEnergyEmit > 80) {
      lastEnergyEmit = now;
      emit(type, data);
    } else if (type === "time" && now - lastTimeEmit > 250) {
      lastTimeEmit = now;
      emit(type, data);
    }
  }

  // ── input ────────────────────────────────────────────────────
  function setHeld(v) {
    if (!G) return;
    if (v === G.held) return;
    G.held = v;
    G.lastInput = performance.now();
    if (v) {
      if (G.energy > 1) {
        if (actx) actx.startWell();
      }
    } else {
      G.strength = 0;
      if (actx) actx.stopWell();
    }
  }

  function pointerPos(e) {
    const r = cv.getBoundingClientRect();
    const x = clamp(e.clientX - r.left, 2, W - 2);
    const y = clamp(e.clientY - r.top, 2, H - 2);
    const p = offsetForTouch(x, y);
    return { x: clamp(p.x, 8, W - 8), y: clamp(p.y, 8, H - 8), touch: e.pointerType === "touch" || e.pointerType === "pen" };
  }

  function onDown(e) {
    if (!G) return;
    if (status !== "playing") return;
    e.preventDefault();
    const p = pointerPos(e);
    G.touch = p.touch;
    G.pointer.x = p.x;
    G.pointer.y = p.y;
    setHeld(true);
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
  }

  function onMove(e) {
    if (!G || !G.held) return;
    e.preventDefault();
    const p = pointerPos(e);
    G.pointer.x = p.x;
    G.pointer.y = p.y;
    G.lastInput = performance.now();
  }

  function onUp(e) {
    if (e) e.preventDefault();
    setHeld(false);
  }

  // ── rendering ────────────────────────────────────────────────
  function render(now) {
    if (!ctx) return;
    if (!bgCache) buildBgCache();
    if (!G) {
      ctx.clearRect(0, 0, W, H);
      return;
    }

    ctx.save();
    if (G.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(-30, -30, W + 60, H + 60);
    ctx.drawImage(bgCache, 0, 0, W, H);

    // twinkles
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < twinkles.length; i++) {
      const s = twinkles[i];
      const a = s.a * (0.5 + 0.5 * Math.sin(now * 0.001 * s.sp + s.ph));
      ctx.fillStyle = "rgba(246,239,228," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, TAU);
      ctx.fill();
    }

    drawConstellationGuide(now);
    drawWinds(now);
    drawNebulae(now);
    drawPlanets(now);
    drawPulsars(now);
    drawHoles(now);
    drawWormholes(now);
    drawSatellites(now);

    // eclipse orbs sit over the sky
    drawEclipses(now);
    drawRifts(now);
    drawAnchors(now);
    drawPortal(now);
    drawMotes(now);
    drawTrail(now);
    drawHunters(now);
    drawDrifter(now);
    if (status === "playing") drawWell(now);
    if (status === "playing" && G.held && G.strength > 0.15) drawTrajectory();
    drawParticles();

    ctx.globalCompositeOperation = "source-over";

    // flash
    if (G.flash > 0.01) {
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "rgba(" + G.flashColor + "," + (G.flash * 0.5).toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    }

    // gentle vignette
    const vg = ctx.createRadialGradient(W / 2, H / 2, S * 0.25, W / 2, H / 2, S * 0.78);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();
  }

  function drawConstellationGuide(now) {
    if (G.def.zen) return;
    const motes = G.motes;
    if (!motes.length) return;
    const rgb = ACCENT[G.def.accent] || C.goldRgb;

    ctx.save();
    ctx.lineCap = "round";
    ctx.globalCompositeOperation = "lighter";

    for (let i = 1; i < motes.length; i++) {
      const a = motes[i - 1], b = motes[i];
      const done = a.got && b.got;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      if (done) {
        ctx.strokeStyle = "rgba(" + rgb + ",0.34)";
        ctx.lineWidth = 1.1;
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = "rgba(" + rgb + ",0.085)";
        ctx.lineWidth = 0.7;
        ctx.setLineDash([2, 7]);
        ctx.lineDashOffset = -now * 0.006;
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawMotes(now) {
    const rgb = ACCENT[G.def.accent] || C.goldRgb;
    const spr = glow[G.def.accent] || glow.gold;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < G.motes.length; i++) {
      const m = G.motes[i];
      if (m.got) continue;
      const pulse = 0.72 + 0.28 * Math.sin(now * 0.0022 + m.ph);
      const bob = Math.sin(now * 0.0016 + m.ph) * S * 0.004;
      const r = S * (0.021 + 0.004 * pulse) * (1 + m.pull * 0.35);
      blit(spr, m.x, m.y + bob, r * 4.6, 0.55 * pulse);
      blit(glow.warm, m.x, m.y + bob, r * 1.6, 0.9);

      ctx.save();
      ctx.translate(m.x, m.y + bob);
      ctx.rotate(now * 0.0009 + m.ph);
      ctx.fillStyle = "rgba(255,248,230," + (0.86 * pulse).toFixed(3) + ")";
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const ang = (k / 4) * TAU;
        const rr = k % 2 === 0 ? r * 0.78 : r * 0.28;
        if (k === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawTrail(now) {
    if (!G.trail.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const t = G.trail;
    for (let i = 1; i < t.length; i++) {
      const f = i / t.length;
      ctx.beginPath();
      ctx.moveTo(t[i - 1].x, t[i - 1].y);
      ctx.lineTo(t[i].x, t[i].y);
      if (rainbowTrail) {
        const hue = (i * 9 + now * 0.06) % 360;
        ctx.strokeStyle = "hsla(" + hue.toFixed(0) + ",92%,72%," + (f * 0.44).toFixed(3) + ")";
      } else {
        ctx.strokeStyle = "rgba(" + C.tealRgb + "," + (f * 0.34).toFixed(3) + ")";
      }
      ctx.lineWidth = 0.6 + f * 2.6;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDrifter(now) {
    const d = G.drifter;
    const blink = G.invuln > 0 && Math.floor(now / 110) % 2 === 0 ? 0.35 : 1;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const rr = S * 0.016;
    blit(glow.teal, d.x, d.y, rr * 9, 0.34 * blink);
    blit(glow.warm, d.x, d.y, rr * 2.6, 0.95 * blink);
    ctx.fillStyle = "rgba(255,255,255," + blink + ")";
    ctx.beginPath();
    ctx.arc(d.x, d.y, rr * 0.62, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = "rgba(" + C.tealRgb + "," + (0.5 * blink) + ")";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(d.x, d.y, rr * (2.2 + Math.sin(now * 0.004) * 0.25), 0, TAU);
    ctx.stroke();

    // little orbit spark
    const a = now * 0.0018;
    ctx.fillStyle = "rgba(255,246,226,0.8)";
    ctx.beginPath();
    ctx.arc(d.x + Math.cos(a) * rr * 3.1, d.y + Math.sin(a) * rr * 3.1, rr * 0.22, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawAnchors(now) {
    for (let i = 0; i < G.anchors.length; i++) {
      const a = G.anchors[i];
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      blit(glow[a.color === C.tealRgb ? "teal" : a.color === C.violetRgb ? "violet" : a.color === C.roseRgb ? "rose" : a.color === C.blueRgb ? "blue" : "gold"], a.x, a.y, a.r * 4.6, 0.33);

      const g = ctx.createRadialGradient(
        a.x - a.r * 0.3, a.y - a.r * 0.35, a.r * 0.1,
        a.x, a.y, a.r
      );
      g.addColorStop(0, "rgba(255,250,240,0.92)");
      g.addColorStop(0.25, "rgba(" + a.color + ",0.55)");
      g.addColorStop(0.8, "rgba(" + a.color + ",0.13)");
      g.addColorStop(1, "rgba(" + a.color + ",0.02)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, TAU);
      ctx.fill();

      ctx.strokeStyle = "rgba(" + a.color + ",0.45)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r * 1.02, 0, TAU);
      ctx.stroke();

      ctx.strokeStyle = "rgba(" + a.color + ",0.22)";
      ctx.beginPath();
      ctx.ellipse(a.x, a.y, a.r * 1.65, a.r * 0.44, -0.35, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(a.x, a.y, a.r * 1.38, a.r * 0.3, 0.55, 0, TAU);
      ctx.stroke();

      const oa = now * 0.0006 + a.ph;
      ctx.fillStyle = "rgba(255,248,232,0.7)";
      ctx.beginPath();
      ctx.arc(a.x + Math.cos(oa) * a.r * 1.65, a.y + Math.sin(oa) * a.r * 0.44 - 0.35 * 0, a.r * 0.055 + 0.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawRifts(now) {
    for (let i = 0; i < G.rifts.length; i++) {
      const r = G.rifts[i];
      ctx.save();
      ctx.translate(r.x, r.y);

      blit(glow.violet, 0, 0, r.r * 3.4, 0.28 + (r.g ? 0.12 : 0));
      const g = ctx.createRadialGradient(0, 0, r.r * 0.1, 0, 0, r.r);
      g.addColorStop(0, "rgba(0,0,0,0.98)");
      g.addColorStop(0.7, "rgba(4,2,12,0.96)");
      g.addColorStop(1, "rgba(40,10,70,0.5)");
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r.r, 0, TAU);
      ctx.fill();

      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(" + C.violetRgb + ",0.75)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, r.r * 1.02, 0, TAU);
      ctx.stroke();

      ctx.strokeStyle = "rgba(" + C.violetRgb + ",0.32)";
      ctx.lineWidth = 0.8;
      for (let k = 0; k < 3; k++) {
        const base = now * 0.0004 * (k % 2 ? -1 : 1) + (k * TAU) / 3 + r.ph;
        ctx.beginPath();
        ctx.arc(0, 0, r.r * (1.16 + k * 0.16), base, base + 1.4);
        ctx.stroke();
      }

      // tendrils
      ctx.strokeStyle = "rgba(" + C.violetRgb + ",0.35)";
      ctx.lineWidth = 1;
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * TAU + now * 0.0003;
        const len = r.r * (1.25 + 0.35 * Math.sin(now * 0.002 + k));
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r.r * 0.6, Math.sin(a) * r.r * 0.6);
        ctx.quadraticCurveTo(
          Math.cos(a + 0.4) * len * 0.8, Math.sin(a + 0.4) * len * 0.8,
          Math.cos(a) * len, Math.sin(a) * len
        );
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawEclipses(now) {
    for (let i = 0; i < G.eclipses.length; i++) {
      const e = G.eclipses[i];
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.globalCompositeOperation = "source-over";
      const g = ctx.createRadialGradient(0, 0, e.r * 0.2, 0, 0, e.r * 1.25);
      g.addColorStop(0, "rgba(2,2,8,0.97)");
      g.addColorStop(0.74, "rgba(4,4,12,0.94)");
      g.addColorStop(0.9, "rgba(12,6,24,0.55)");
      g.addColorStop(1, "rgba(12,6,24,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, e.r * 1.3, 0, TAU);
      ctx.fill();

      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(" + C.goldRgb + ",0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, e.r * 1.04, now * 0.0006, now * 0.0006 + 2.2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(" + C.goldRgb + ",0.18)";
      ctx.beginPath();
      ctx.arc(0, 0, e.r * 1.22, -now * 0.0004, -now * 0.0004 + 4.6);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawWinds(now) {
    for (let i = 0; i < G.winds.length; i++) {
      const w = G.winds[i];
      const dir = Math.atan2(w.ay, w.ax);
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(dir);
      ctx.globalCompositeOperation = "lighter";
      const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, w.r);
      fade.addColorStop(0, "rgba(" + C.blueRgb + ",0.05)");
      fade.addColorStop(1, "rgba(" + C.blueRgb + ",0)");
      ctx.fillStyle = fade;
      ctx.beginPath();
      ctx.arc(0, 0, w.r, 0, TAU);
      ctx.fill();

      const n = 12;
      const mag = Math.hypot(w.ax, w.ay) * S;
      for (let k = 0; k < n; k++) {
        const yy = ((k / n) * 2 - 1) * w.r * 0.85;
        const off = ((now * 0.00012 * (0.4 + mag * 0.01) + k * 0.37) % 1);
        const xx = (off * 2 - 1) * w.r * 0.9;
        const alpha = 0.14 * (1 - Math.abs(yy) / w.r);
        ctx.strokeStyle = "rgba(" + C.blueRgb + "," + alpha.toFixed(3) + ")";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(xx - w.r * 0.1, yy);
        ctx.quadraticCurveTo(xx, yy - w.r * 0.02, xx + w.r * 0.08, yy);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawNebulae(now) {
    for (let i = 0; i < G.nebulae.length; i++) {
      const n = G.nebulae[i];
      ctx.save();
      ctx.translate(n.x, n.y);
      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k < 3; k++) {
        const rr = n.r * (0.85 + k * 0.2);
        const ox = Math.cos(now * 0.00012 + k * 2.1 + n.ph) * n.r * 0.16;
        const oy = Math.sin(now * 0.00009 + k * 1.4 + n.ph) * n.r * 0.12;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, rr);
        g.addColorStop(0, "rgba(" + n.color + "," + (0.075 - k * 0.014).toFixed(3) + ")");
        g.addColorStop(0.55, "rgba(" + n.color + "," + (0.032 - k * 0.007).toFixed(3) + ")");
        g.addColorStop(1, "rgba(" + n.color + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ox, oy, rr, 0, TAU);
        ctx.fill();
      }
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * TAU + now * 0.00008;
        const rr = n.r * (0.15 + ((k * 0.37) % 1) * 0.85);
        ctx.fillStyle = "rgba(255,246,226," + (0.05 + (k % 3) * 0.025).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr * 0.72, 0.7 + (k % 2) * 0.5, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawPlanets(now) {
    for (let i = 0; i < G.planets.length; i++) {
      const p = G.planets[i];
      ctx.save();
      ctx.translate(p.x, p.y);

      if (p.ring) {
        ctx.save();
        ctx.rotate(-0.32 + Math.sin(now * 0.0002 + p.ph) * 0.05);
        ctx.globalCompositeOperation = "lighter";
        const rg = ctx.createLinearGradient(-p.r * 2.4, 0, p.r * 2.4, 0);
        rg.addColorStop(0, "rgba(" + p.color + ",0)");
        rg.addColorStop(0.35, "rgba(" + p.color + ",0.22)");
        rg.addColorStop(0.5, "rgba(255,246,226,0.34)");
        rg.addColorStop(0.65, "rgba(" + p.color + ",0.2)");
        rg.addColorStop(1, "rgba(" + p.color + ",0)");
        ctx.strokeStyle = rg;
        ctx.lineWidth = p.r * 0.16;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 2.25, p.r * 0.58, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }

      ctx.globalCompositeOperation = "source-over";
      const body = ctx.createRadialGradient(-p.r * 0.35, -p.r * 0.4, p.r * 0.1, 0, 0, p.r);
      body.addColorStop(0, "rgba(78,48,58,1)");
      body.addColorStop(0.55, "rgba(38,20,34,1)");
      body.addColorStop(0.92, "rgba(12,7,18,1)");
      body.addColorStop(1, "rgba(6,4,12,1)");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, TAU);
      ctx.fill();

      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(" + p.color + ",0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, p.r * 1.01, -2.4, 0.6);
      ctx.stroke();

      if (p.cracks) {
        ctx.strokeStyle = "rgba(255,126,168,0.34)";
        ctx.lineWidth = 0.8;
        for (let k = 0; k < 5; k++) {
          const a = p.ph + k * 1.31 + now * 0.00004;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * p.r * 0.2, Math.sin(a) * p.r * 0.2);
          ctx.lineTo(Math.cos(a + 0.16) * p.r * 0.62, Math.sin(a + 0.16) * p.r * 0.62);
          ctx.lineTo(Math.cos(a + 0.06) * p.r * 0.96, Math.sin(a + 0.06) * p.r * 0.96);
          ctx.stroke();
        }
      }

      // debris belt
      for (let k = 0; k < 9; k++) {
        const a = now * 0.00035 + (k / 9) * TAU + p.ph;
        const rr = p.r * (1.35 + (k % 3) * 0.2);
        ctx.fillStyle = "rgba(" + p.color + "," + (0.25 + (k % 2) * 0.15).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr * 0.7, 0.7 + (k % 3) * 0.5, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawPulsars(now) {
    for (let i = 0; i < G.pulsars.length; i++) {
      const p = G.pulsars[i];
      const pulse = 0.65 + 0.35 * Math.sin(now * 0.006 + p.ph);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalCompositeOperation = "lighter";

      const len = p.reach * 1.25;
      for (let side = 0; side < 2; side++) {
        const dir = side ? -1 : 1;
        const bg = ctx.createLinearGradient(0, 0, len * dir, 0);
        bg.addColorStop(0, "rgba(190,230,255," + (0.3 * pulse).toFixed(3) + ")");
        bg.addColorStop(0.35, "rgba(127,178,255," + (0.12 * pulse).toFixed(3) + ")");
        bg.addColorStop(1, "rgba(127,178,255,0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(0, -p.r * 0.6);
        ctx.lineTo(len * dir, -p.r * 4.6);
        ctx.lineTo(len * dir, p.r * 4.6);
        ctx.lineTo(0, p.r * 0.6);
        ctx.closePath();
        ctx.fill();
      }

      ctx.rotate(-p.angle);
      blit(glow.blue, 0, 0, p.r * 7, 0.35 * pulse);
      ctx.fillStyle = "rgba(235,248,255,0.95)";
      ctx.beginPath();
      ctx.arc(0, 0, p.r * 0.42, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "rgba(180,220,255," + (0.55 * pulse).toFixed(3) + ")";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, p.r * (1.5 + pulse * 0.4), 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawHoles(now) {
    for (let i = 0; i < G.holes.length; i++) {
      const h = G.holes[i];
      ctx.save();
      ctx.translate(h.x, h.y);

      // the shadow
      ctx.globalCompositeOperation = "source-over";
      const shadow = ctx.createRadialGradient(0, 0, h.r * 0.2, 0, 0, h.r * 1.9);
      shadow.addColorStop(0, "rgba(0,0,0,1)");
      shadow.addColorStop(0.62, "rgba(0,0,0,0.98)");
      shadow.addColorStop(0.82, "rgba(6,3,10,0.7)");
      shadow.addColorStop(1, "rgba(6,3,10,0)");
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.arc(0, 0, h.r * 1.9, 0, TAU);
      ctx.fill();

      ctx.globalCompositeOperation = "lighter";
      // photon ring
      ctx.strokeStyle = "rgba(255,214,150,0.75)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, h.r * 1.02, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,170,90,0.26)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, h.r * 1.15, 0, TAU);
      ctx.stroke();

      // accretion disk
      ctx.save();
      ctx.rotate(-0.28 + Math.sin(now * 0.00016 + h.ph) * 0.06);
      const disk = ctx.createLinearGradient(-h.r * 3, 0, h.r * 3, 0);
      disk.addColorStop(0, "rgba(255,150,70,0)");
      disk.addColorStop(0.25, "rgba(255,150,70,0.22)");
      disk.addColorStop(0.5, "rgba(255,236,190,0.55)");
      disk.addColorStop(0.75, "rgba(255,120,90,0.22)");
      disk.addColorStop(1, "rgba(255,120,90,0)");
      ctx.strokeStyle = disk;
      ctx.lineWidth = h.r * 0.24;
      ctx.beginPath();
      ctx.ellipse(0, 0, h.r * 2.55, h.r * 0.62, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();

      for (let k = 0; k < 3; k++) {
        const a = now * (0.0007 + k * 0.0002) + (k * TAU) / 3 + h.ph;
        ctx.strokeStyle = "rgba(255,196,120," + (0.26 - k * 0.06).toFixed(3) + ")";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, h.r * (1.5 + k * 0.28), a, a + 1.7);
        ctx.stroke();
      }
      for (let k = 0; k < 8; k++) {
        const a = now * 0.0009 + (k / 8) * TAU;
        ctx.fillStyle = "rgba(255,232,190,0.6)";
        ctx.beginPath();
        ctx.arc(Math.cos(a) * h.r * 2.2, Math.sin(a) * h.r * 0.55, 0.8, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawWormholes(now) {
    for (let i = 0; i < G.wormholes.length; i++) {
      const w = G.wormholes[i];
      const to = G.wormholes[w.to];
      if (to && i < w.to) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(127,178,255,0.1)";
        ctx.lineWidth = 0.8;
        ctx.setLineDash([2, 12]);
        ctx.lineDashOffset = -now * 0.01;
        ctx.beginPath();
        ctx.moveTo(w.x, w.y);
        ctx.quadraticCurveTo((w.x + to.x) / 2 + S * 0.1, (w.y + to.y) / 2 - S * 0.1, to.x, to.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.globalCompositeOperation = "source-over";
      const core = ctx.createRadialGradient(0, 0, w.r * 0.2, 0, 0, w.r * 1.1);
      core.addColorStop(0, "rgba(2,4,14,0.98)");
      core.addColorStop(0.75, "rgba(8,14,36,0.9)");
      core.addColorStop(1, "rgba(20,40,90,0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, w.r * 1.1, 0, TAU);
      ctx.fill();

      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k < 3; k++) {
        const a = now * (0.0011 + k * 0.0004) * (k % 2 ? -1 : 1) + k * 2.1 + w.ph;
        ctx.strokeStyle = "rgba(127,178,255," + (0.6 - k * 0.15).toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, w.r * (1 + k * 0.18), a, a + 2.2);
        ctx.stroke();
      }
      blit(glow.blue, 0, 0, w.r * 3.2, 0.22);
      ctx.restore();
    }
  }

  function drawSatellites(now) {
    for (let i = 0; i < G.satellites.length; i++) {
      const s = G.satellites[i];
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(127,178,255,0.07)";
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.ellipse(s.orbit.cx, s.orbit.cy, s.orbit.rx, s.orbit.ry, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(now * 0.0012 + s.ph);
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "rgba(246,239,228,0.8)";
      ctx.fillRect(-s.r * 0.35, -s.r * 0.35, s.r * 0.7, s.r * 0.7);
      ctx.fillStyle = "rgba(127,178,255,0.55)";
      ctx.fillRect(-s.r * 1.6, -s.r * 0.18, s.r * 1.1, s.r * 0.36);
      ctx.fillRect(s.r * 0.5, -s.r * 0.18, s.r * 1.1, s.r * 0.36);
      ctx.strokeStyle = "rgba(246,239,228,0.55)";
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, -s.r * 0.4);
      ctx.lineTo(0, -s.r * 1.2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,126,168,0.9)";
      ctx.beginPath();
      ctx.arc(0, -s.r * 1.25, s.r * 0.16, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawHunters(now) {
    for (let i = 0; i < G.hunters.length; i++) {
      const h = G.hunters[i];
      if (performance.now() < h.born) continue;
      const ang = Math.atan2(h.vy, h.vx);
      const pulse = 0.6 + 0.4 * Math.sin(now * 0.005 + h.ph);
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(ang);

      ctx.globalCompositeOperation = "lighter";
      const tg = ctx.createLinearGradient(-h.r * 5, 0, 0, 0);
      tg.addColorStop(0, "rgba(255,126,168,0)");
      tg.addColorStop(1, "rgba(255,126,168,0.28)");
      ctx.strokeStyle = tg;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-h.r * 5, 0);
      ctx.lineTo(0, 0);
      ctx.stroke();

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(18,8,24,0.92)";
      ctx.strokeStyle = "rgba(255,126,168,0.72)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(h.r * 1.7, 0);
      ctx.lineTo(-h.r * 0.9, -h.r * 0.95);
      ctx.lineTo(-h.r * 0.35, 0);
      ctx.lineTo(-h.r * 0.9, h.r * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "rgba(255,190,210," + (0.75 * pulse).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(h.r * 0.25, 0, h.r * 0.28, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPortal(now) {
    if (G.portal.hidden) return;
    const p = G.portal;
    const open = p.open;
    const rgb = open ? C.goldRgb : C.violetRgb;
    const pulse = 0.6 + 0.4 * Math.sin(now * 0.002);

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.globalCompositeOperation = "lighter";
    blit(open ? glow.gold : glow.violet, 0, 0, S * (open ? 0.16 : 0.09), open ? 0.55 : 0.22);
    if (open) blit(glow.warm, 0, 0, S * 0.06, 0.8 * pulse);

    const base = S * 0.042;
    for (let i = 0; i < 3; i++) {
      const rr = base * (1 + i * 0.28) * (1 + 0.05 * Math.sin(now * 0.002 + i));
      ctx.strokeStyle = "rgba(" + rgb + "," + ((open ? 0.75 : 0.26) / (i * 0.6 + 1)).toFixed(3) + ")";
      ctx.lineWidth = open ? 1.4 : 1;
      const sp = now * (open ? 0.0011 : 0.0004) * (i % 2 ? -1 : 1);
      ctx.beginPath();
      ctx.arc(0, 0, rr, sp, sp + (open ? 2.4 : 1.2));
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, rr, sp + Math.PI, sp + Math.PI + (open ? 1.9 : 0.9));
      ctx.stroke();
    }

    if (open) {
      for (let i = 0; i < 8; i++) {
        const a = now * 0.0005 + (i / 8) * TAU;
        const rr = base * (1.5 + 0.4 * Math.sin(now * 0.002 + i * 1.7));
        ctx.fillStyle = "rgba(255,240,200,0.6)";
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.2, 0, TAU);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = "rgba(" + C.violetRgb + ",0.5)";
      ctx.beginPath();
      ctx.arc(0, 0, 1.6, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWell(now) {
    const p = G.pointer;
    const st = G.strength;
    if (st < 0.01) return;
    const R = S * (0.075 + 0.07 * st);
    const blocked = eclipseBlocks(p.x, p.y);
    const rgb = blocked ? C.roseRgb : C.tealRgb;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.globalCompositeOperation = "lighter";

    blit(blocked ? glow.rose : glow.teal, 0, 0, R * 1.6, 0.2 * st);

    for (let i = 0; i < 3; i++) {
      const k = ((now * 0.0006 + i / 3) % 1);
      const rr = R * (0.25 + k * 0.95);
      ctx.strokeStyle = "rgba(" + rgb + "," + ((1 - k) * 0.5 * st).toFixed(3) + ")";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, TAU);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(" + rgb + "," + (0.42 * st).toFixed(3) + ")";
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 6]);
    ctx.lineDashOffset = -now * 0.01;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    // inward gravity ticks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + now * 0.0002;
      const r1 = R * 1.15, r2 = R * (1.15 - 0.16 * st);
      ctx.strokeStyle = "rgba(" + rgb + "," + (0.22 * st).toFixed(3) + ")";
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(255,255,255," + (0.35 * st).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(0, 0, 1.8, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawTrajectory() {
    const d = G.drifter;
    let x = d.x, y = d.y, vx = d.vx, vy = d.vy;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const h = 1 / 60;
    for (let i = 0; i < 82; i++) {
      const a = accelAt(x, y, true, G.strength, G.pointer.x, G.pointer.y);
      vx += a.x * h;
      vy += a.y * h;
      vx *= 1 - 0.055 * h;
      vy *= 1 - 0.055 * h;
      x += vx * h;
      y += vy * h;
      if (x < 0 || x > W || y < 0 || y > H) break;
      if (i % 5 === 0) {
        const f = 1 - i / 82;
        ctx.fillStyle = "rgba(" + C.goldRgb + "," + (f * 0.34).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(x, y, 0.6 + f * 1.3, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawParticles() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < G.particles.length; i++) {
      const p = G.particles[i];
      const f = 1 - p.life / p.max;
      const spr = glow[colorKey(p.color)] || glow.gold;
      blit(spr, p.x, p.y, p.size * 7 * (0.4 + f * 0.8), 0.55 * f);
      ctx.fillStyle = "rgba(255,250,240," + (0.55 * f).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.5, 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < G.rings.length; i++) {
      const r = G.rings[i];
      const f = 1 - r.life / 1.2;
      const rr = lerp(r.r, r.max, 1 - Math.pow(1 - r.life / 1.2, 2));
      ctx.strokeStyle = "rgba(" + r.color + "," + (f * 0.6).toFixed(3) + ")";
      ctx.lineWidth = 1.5 * f + 0.3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rr, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  function colorKey(rgb) {
    switch (rgb) {
      case C.tealRgb: return "teal";
      case C.violetRgb: return "violet";
      case C.roseRgb: return "rose";
      case C.blueRgb: return "blue";
      case C.warmRgb: return "warm";
      case C.inkRgb: return "ink";
      default: return "gold";
    }
  }

  // ── loop ─────────────────────────────────────────────────────
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!ctx) return;
    if (document.hidden) { lastNow = now; return; }
    let dt = (now - lastNow) / 1000;
    lastNow = now;
    if (!isFinite(dt) || dt < 0) dt = 0;
    dt = Math.min(dt, 0.05);

    if (G) {
      // move animated objects even when paused / intro
      const t = now * 0.001;
      for (let i = 0; i < G.rifts.length; i++) {
        const r = G.rifts[i];
        if (r.path) {
          const a = t * r.path.speed + r.path.phase;
          r.x = (r.path.cx + Math.cos(a) * r.path.rx) * W;
          r.y = (r.path.cy + Math.sin(a) * r.path.ry) * H;
        }
      }
      for (let i = 0; i < G.eclipses.length; i++) {
        const e = G.eclipses[i];
        if (e.path) {
          const a = t * e.path.speed + e.path.phase;
          e.x = (e.path.cx + Math.cos(a) * e.path.rx) * W;
          e.y = (e.path.cy + Math.sin(a) * e.path.ry) * H;
        }
      }
      for (let i = 0; i < G.satellites.length; i++) {
        const s = G.satellites[i];
        const a = t * s.orbit.speed + s.orbit.phase;
        s.x = s.orbit.cx + Math.cos(a) * s.orbit.rx;
        s.y = s.orbit.cy + Math.sin(a) * s.orbit.ry;
      }
      for (let i = 0; i < G.pulsars.length; i++) {
        const p = G.pulsars[i];
        p.angle = t * (TAU / p.period) + p.phase;
      }

      if (status === "playing") {
        accum += dt;
        let steps = 0;
        while (accum >= STEP && steps < 8) {
          simulate(STEP);
          accum -= STEP;
          steps++;
        }
      } else {
        accum = 0;
      }
      updateEffects(dt);
    }
    render(now);

    if (status === "playing" && G && G.hearts <= 0 && !G.failed) {
      G.failed = true;
    }
  }

  // ── api ──────────────────────────────────────────────────────
  const API = {};

  API.init = function (canvas) {
    cv = canvas;
    ctx = cv.getContext("2d");
    reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    initGlow();
    resize();
    window.addEventListener("resize", function () { resize(); });
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(function () { resize(); });
      ro.observe(cv.parentNode || cv);
    }
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);
    cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("blur", function () { setHeld(false); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) API.pause();
    });
    lastNow = performance.now();
    raf = requestAnimationFrame(frame);
  };

  API.on = function (fn) { listeners.push(fn); };
  API.levels = LEVELS;

  API.setAudio = function (a) { actx = a; };
  API.setMode = function (m) { mode = m || "story"; };
  API.getMode = function () { return mode; };
  API.setRainbow = function (v) { rainbowTrail = !!v; };
  API.setBonusHeart = function (b) {
    bonusHeart = !!b;
    if (G && status !== "playing") { /* next build applies */ }
  };

  API.grantSpark = function () {
    if (!G || G.zen) return;
    G.maxHearts += 1;
    G.hearts = Math.min(G.maxHearts, G.hearts + 1);
    emit("hearts", { hearts: G.hearts, max: G.maxHearts });
    if (G.hearts > 8) renderSparkBurst();
  };

  function renderSparkBurst() {
    if (!G) return;
    burst(G.drifter.x, G.drifter.y, "rose", 24, 0.24);
    G.flash = Math.max(G.flash, 0.4);
    G.flashColor = C.rose;
  }

  API.startLevel = function (index, opts) {
    opts = opts || {};
    if (opts.zen) { API.startZen(); return; }
    mode = opts.mode || mode;
    status = "intro";
    accum = 0;
    buildLevel(index, opts);
    const meta = AKASH_I18N ? AKASH_I18N.level(index) : { name: "", poem: "" };
    G.levelName = meta.name;
    // heads-up for a moment: build a live scene, then hand over to the overlay
    emit("intro", {
      index: index,
      totalLevels: 12,
      name: meta.name,
      poem: meta.poem,
      secret: !!G.secret,
      mode: mode
    });
    emit("hearts", { hearts: G.hearts, max: G.maxHearts });
    emit("motes", { c: 0, t: G.total });
    emit("energy", { v: 100 });
  };

  API.startZen = function () {
    mode = "zen";
    status = "intro";
    accum = 0;
    buildZen();
    G.levelName = (AKASH_I18N ? AKASH_I18N.t("ov.zenT") : "Zen drift");
    emit("intro", {
      index: 0, totalLevels: 12, name: G.levelName,
      poem: AKASH_I18N ? AKASH_I18N.t("ov.zenP") : "",
      secret: false, mode: "zen", zen: true
    });
    emit("hearts", { hearts: 99, max: 99 });
    emit("motes", { c: 0, t: "∞" });
    emit("energy", { v: 100 });
  };

  API.begin = function () {
    if (!G) return;
    status = "playing";
    G.started = true;
    G.time = 0;
    G.lastInput = performance.now();
    G.quietSent = false;
    emit("playing", { index: G.index });
  };

  API.pause = function () {
    if (!G || status !== "playing") return;
    status = "paused";
    setHeld(false);
    emit("paused");
  };

  API.resume = function () {
    if (!G || status !== "paused") return;
    status = "playing";
    accum = 0;
    G.lastInput = performance.now();
    emit("resumed");
  };

  API.restart = function () {
    if (!G) return;
    if (mode === "zen") { API.startZen(); return; }
    const i = G.index;
    API.startLevel(i, { mode: mode, secret: G.secret });
  };

  API.next = function () {
    if (!G) return;
    if (mode === "zen") { API.quit(); return; }
    if (G.index < 12) API.startLevel(G.index + 1, { mode: mode });
    else API.quit();
  };

  API.quit = function () {
    status = "closed";
    setHeld(false);
    G = null;
    emit("closed");
  };

  API.isPlaying = function () { return status === "playing"; };
  API.getStatus = function () { return status; };
  API.getState = function () { return G; };
  API.getLevelData = function (index) {
    const d = LEVELS[index];
    if (!d) return null;
    return {
      id: d.id, accent: d.accent, par: d.par, secret: !!d.secret,
      features: d.features || [],
      motes: d.motes, portal: d.portal, start: d.start,
      anchors: d.anchors, rifts: d.rifts,
      holes: d.holes || [], wormholes: d.wormholes || [],
      nebulae: d.nebulae || [], pulsars: d.pulsars || [],
      planets: d.planets || [], satellites: d.satellites || [],
      enemies: d.enemies || 0
    };
  };
  API.getProgressSnapshot = function () {
    if (!G) return null;
    return {
      index: G.index, time: G.time, motes: G.collected, total: G.total,
      hearts: G.hearts, maxHearts: G.maxHearts, damage: G.damage,
      status: status, mode: mode, done: G.done, failed: G.failed
    };
  };
  API.destroy = function () {
    cancelAnimationFrame(raf);
    if (actx) actx.stopWell();
  };

  window.AKASH_GAME = API;
})();
