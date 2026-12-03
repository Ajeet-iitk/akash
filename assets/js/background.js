/* ═══════════════════════════════════════════════════════════════
   AKASH — the sky itself
   A WebGL nebula, a field of real stars, a hero sky and a dome.
   All procedural. No textures.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const BG = {};
  let glCanvas, gl, prog, uni = {}, raf = 0;
  let starCanvas, sctx, stars = [], starRaf = 0;
  let voidTarget = 0, voidNow = 0;
  let reduce = false;
  let last = 0, lastStars = 0;
  let ships = [], shooters = [], nextShip = 0, nextShooter = 0;
  let shipCb = null;
  let pull = { x: 0, y: 0, life: 0 };
  let pullDust = [];

  const VERT = `
    attribute vec2 a_pos;
    void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
  `;

  const FRAG = `
    precision highp float;
    uniform vec2 u_res;
    uniform float u_time;
    uniform float u_void;
    uniform vec2 u_pull;
    uniform float u_pullAmt;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 r = mat2(0.80, 0.60, -0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = r * p * 2.03 + 11.7;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      vec2 p = uv;
      p.x *= u_res.x / u_res.y;
      float t = u_time * 0.012;

      // a hand closes; the sky bends around it
      vec2 pc = u_pull;
      pc.x *= u_res.x / u_res.y;
      vec2 pv = p - pc;
      float pd = length(pv);
      float swirl = u_pullAmt * 1.7 / (1.0 + pd * pd * 30.0);
      float ca = cos(swirl), sa = sin(swirl);
      p = pc + mat2(ca, sa, -sa, ca) * pv * (1.0 - u_pullAmt * 0.10 / (1.0 + pd * pd * 40.0));

      vec2 q = vec2(fbm(p * 1.5 + t), fbm(p * 1.5 + vec2(4.7, 2.3) - t));
      vec2 r = vec2(
        fbm(p * 2.1 + q * 1.9 + vec2(1.7, 9.2) + t * 1.4),
        fbm(p * 2.1 + q * 1.9 + vec2(8.3, 2.8) - t * 1.1)
      );
      float n = fbm(p * 2.3 + r * 2.4);
      float n2 = fbm(p * 4.4 - r * 1.3);

      vec3 deep   = vec3(0.013, 0.015, 0.036);
      vec3 hueA   = vec3(0.20, 0.12, 0.52);
      vec3 hueB   = vec3(0.02, 0.36, 0.40);
      vec3 hueC   = vec3(0.46, 0.12, 0.34);
      vec3 gold   = vec3(0.95, 0.62, 0.26);

      vec3 col = mix(deep, hueA, smoothstep(0.34, 0.94, n) * 0.85);
      col = mix(col, hueB, smoothstep(0.42, 1.0, q.y) * 0.55);
      col = mix(col, hueC, smoothstep(0.40, 0.98, r.x) * 0.42);
      col += gold * pow(max(0.0, n2 - 0.62), 2.0) * 0.9;

      // a quiet ribbon of aurora
      float band = sin(p.x * 2.1 + u_time * 0.03 + r.y * 2.2) * 0.5 + 0.5;
      float rib = smoothstep(0.72, 1.0, band) * smoothstep(0.30, 0.75, n);
      col += vec3(0.10, 0.55, 0.48) * rib * 0.22;

      // warm heart of the sky
      vec2 c = vec2(0.5 * u_res.x / u_res.y, 0.52);
      float d = length(p - c);
      col += gold * 0.055 / (1.0 + d * d * 9.0);

      // ── void palette ──
      vec3 vCol = mix(vec3(0.035, 0.005, 0.012), vec3(0.40, 0.02, 0.12), smoothstep(0.35, 0.95, n));
      vCol = mix(vCol, vec3(0.16, 0.0, 0.30), smoothstep(0.4, 1.0, q.y));
      vCol += vec3(0.9, 0.18, 0.25) * pow(max(0.0, n2 - 0.60), 2.0) * 0.8;
      vec3 mode = mix(col, vCol, u_void);

      // vignette
      vec2 vuv = uv - 0.5;
      float vig = smoothstep(0.82, 0.18, length(vuv) * 1.18);
      mode *= mix(0.62, 1.0, vig);

      // dither to kill banding
      float grain = hash(gl_FragCoord.xy + fract(u_time) * 111.0) - 0.5;
      mode += grain * 0.016;

      // the event horizon swallows the sky, and a photon ring remains
      float hole = u_pullAmt * (1.0 - smoothstep(0.02, 0.115, pd));
      mode *= 1.0 - hole * 0.94;
      float ringD = (pd - 0.105) * 52.0;
      float ring = exp(-ringD * ringD);
      mode += vec3(1.0, 0.66, 0.30) * ring * u_pullAmt * 0.42;

      gl_FragColor = vec4(mode, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("AKASH shader:", gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  function initGL() {
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return false;
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("AKASH program:", gl.getProgramInfoLog(prog));
      return false;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uni.res = gl.getUniformLocation(prog, "u_res");
    uni.time = gl.getUniformLocation(prog, "u_time");
    uni.void = gl.getUniformLocation(prog, "u_void");
    uni.pull = gl.getUniformLocation(prog, "u_pull");
    uni.pullAmt = gl.getUniformLocation(prog, "u_pullAmt");
    gl.clearColor(0.02, 0.02, 0.05, 1);
    return true;
  }

  function resizeGL() {
    if (!glCanvas) return;
    const w = Math.max(320, Math.min(window.innerWidth, 1400));
    const h = Math.max(320, Math.min(window.innerHeight, 900));
    const scale = reduce ? 0.32 : 0.52;
    glCanvas.width = Math.round(w * scale);
    glCanvas.height = Math.round(h * scale);
    if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);
  }

  function drawGL(now) {
    raf = requestAnimationFrame(drawGL);
    if (document.hidden || !gl || gl.isContextLost()) return;
    if (now - last < 33) return;
    last = now;
    const dt = 0.016;
    voidNow += (voidTarget - voidNow) * 0.05;
    gl.uniform2f(uni.res, glCanvas.width, glCanvas.height);
    gl.uniform1f(uni.time, now * 0.001);
    gl.uniform1f(uni.void, voidNow);
    if (uni.pull) gl.uniform2f(uni.pull, pull.x / Math.max(1, window.innerWidth), 1 - pull.y / Math.max(1, window.innerHeight));
    if (uni.pullAmt) gl.uniform1f(uni.pullAmt, Math.min(1, pull.life * 2.4));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // ── the pinned star field ─────────────────────────────────
  function buildStars() {
    const w = window.innerWidth, h = window.innerHeight;
    const n = Math.min(300, Math.round((w * h) / 7800));
    stars = [];
    for (let i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * (h * 1.4),
        r: Math.random() * 1.4 + 0.35,
        a: Math.random() * 0.55 + 0.18,
        tw: Math.random() * Math.PI * 2,
        sp: 0.4 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 5.2,
        vy: (Math.random() - 0.5) * 2.4,
        ox: 0, oy: 0, ovx: 0, ovy: 0,
        hue: Math.random() < 0.18 ? "gold" : Math.random() < 0.5 ? "teal" : "white"
      });
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    starCanvas.width = Math.round(w * dpr);
    starCanvas.height = Math.round(h * dpr);
    starCanvas.style.width = w + "px";
    starCanvas.style.height = h + "px";
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawShip(s) {
    sctx.save();
    sctx.translate(s.x, s.y);
    sctx.rotate(s.tilt);
    sctx.scale(s.scale * s.dir, s.scale);
    sctx.globalAlpha = s.alpha * s.fade;

    const hull = "rgba(176, 206, 255, 0.62)";
    const faint = "rgba(150, 182, 240, 0.22)";
    sctx.lineWidth = 1.1;
    sctx.lineJoin = "round";
    sctx.lineCap = "round";

    if (s.kind === 1) {
      // a raptor: two swept wings and a bright heart
      sctx.strokeStyle = hull;
      sctx.beginPath();
      sctx.moveTo(-30, 10); sctx.quadraticCurveTo(-14, -2, 0, -12);
      sctx.quadraticCurveTo(14, -2, 30, 10);
      sctx.quadraticCurveTo(16, 8, 0, 14);
      sctx.quadraticCurveTo(-16, 8, -30, 10);
      sctx.stroke();
      sctx.strokeStyle = faint;
      sctx.beginPath(); sctx.moveTo(-18, 4); sctx.lineTo(0, 22); sctx.lineTo(18, 4); sctx.stroke();
      sctx.fillStyle = "rgba(120, 240, 220, 0.9)";
      sctx.beginPath(); sctx.arc(0, -3, 1.8, 0, Math.PI * 2); sctx.fill();
    } else {
      // saucer, neck, engineering hull, twin nacelles
      sctx.strokeStyle = hull;
      sctx.beginPath();
      sctx.ellipse(0, -14, 26, 7.5, 0, 0, Math.PI * 2);
      sctx.stroke();
      sctx.strokeStyle = faint;
      sctx.beginPath(); sctx.ellipse(0, -14, 16, 4.2, 0, 0, Math.PI * 2); sctx.stroke();
      sctx.strokeStyle = hull;
      sctx.beginPath();
      sctx.moveTo(0, -8); sctx.lineTo(0, 6);
      sctx.stroke();
      sctx.beginPath();
      sctx.ellipse(0, 14, 7, 13, 0, 0, Math.PI * 2);
      sctx.stroke();
      // nacelles
      const len = s.kind === 2 ? 34 : 24;
      [-1, 1].forEach(function (side) {
        const nx = side * (s.kind === 2 ? 19 : 15);
        sctx.strokeStyle = hull;
        sctx.beginPath();
        sctx.moveTo(nx, -2); sctx.lineTo(nx, 20);
        sctx.stroke();
        sctx.strokeStyle = faint;
        sctx.beginPath(); sctx.moveTo(nx - 3, 2); sctx.lineTo(nx - 3, 18); sctx.stroke();
        sctx.beginPath(); sctx.moveTo(nx + 3, 2); sctx.lineTo(nx + 3, 18); sctx.stroke();
        // bussard collector
        const g = sctx.createRadialGradient(nx, -2, 0, nx, -2, 7);
        g.addColorStop(0, "rgba(255, 190, 140, 0.95)");
        g.addColorStop(0.4, "rgba(255, 120, 90, 0.5)");
        g.addColorStop(1, "rgba(255, 120, 90, 0)");
        sctx.fillStyle = g;
        sctx.beginPath(); sctx.arc(nx, -2, 7, 0, Math.PI * 2); sctx.fill();
        // warp exhaust
        const wg = sctx.createLinearGradient(nx, 20, nx, 20 + len);
        wg.addColorStop(0, "rgba(120, 220, 255, 0.55)");
        wg.addColorStop(1, "rgba(120, 220, 255, 0)");
        sctx.strokeStyle = wg;
        sctx.lineWidth = 1.4;
        sctx.beginPath(); sctx.moveTo(nx, 20); sctx.lineTo(nx, 20 + len); sctx.stroke();
        sctx.lineWidth = 1.1;
      });
      // deflector
      sctx.fillStyle = "rgba(150, 230, 255, 0.8)";
      sctx.beginPath(); sctx.arc(0, 26, 2.2, 0, Math.PI * 2); sctx.fill();
    }

    sctx.restore();
  }

  function spawnShip(now) {
    const fromLeft = Math.random() < 0.5;
    const kind = Math.random() < 0.5 ? 0 : Math.random() < 0.65 ? 1 : 2;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ships.push({
      x: fromLeft ? -80 : w + 80,
      y: h * (0.1 + Math.random() * 0.72),
      vx: (fromLeft ? 1 : -1) * (16 + Math.random() * 16),
      vy: (Math.random() - 0.5) * 2.2,
      kind: kind,
      dir: fromLeft ? 1 : -1,
      scale: 0.55 + Math.random() * 0.55,
      tilt: (Math.random() - 0.5) * 0.12,
      alpha: 0.16 + Math.random() * 0.16,
      fade: 0,
      life: 0
    });
    nextShip = now + 34000 + Math.random() * 42000;
  }

  function spawnShooter(now) {
    const w = window.innerWidth, h = window.innerHeight;
    const fromLeft = Math.random() < 0.6;
    shooters.push({
      x: fromLeft ? -30 : w + 30,
      y: h * (0.05 + Math.random() * 0.5),
      vx: (fromLeft ? 1 : -1) * (520 + Math.random() * 420),
      vy: 120 + Math.random() * 160,
      life: 0,
      max: 1.2 + Math.random() * 0.8,
      len: 60 + Math.random() * 90
    });
    nextShooter = now + 7000 + Math.random() * 11000;
  }

  // ── a black hole under the hand ──────────────────────────────
  function ignitePull(x, y) {
    pull.x = x;
    pull.y = y;
    pull.life = 1;
    pullDust = [];
    const n = 34;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283;
      const rad = 80 + Math.random() * 300;
      pullDust.push({
        a: a,
        rad: rad,
        sp: 1.4 + Math.random() * 2.4,
        hue: Math.random() < 0.42 ? "244,200,121" : Math.random() < 0.5 ? "155,140,255" : "99,230,213",
        r: 0.6 + Math.random() * 1.9,
        ph: Math.random() * 6.283
      });
    }
  }

  function drawPull(now, dt) {
    if (pull.life <= 0) return;
    pull.life = Math.max(0, pull.life - dt * 0.62);
    const amt = Math.min(1, pull.life * 2.4);
    const cx = pull.x, cy = pull.y;

    // the shadow and its photon ring
    const halo = sctx.createRadialGradient(cx, cy, 0, cx, cy, 118);
    halo.addColorStop(0, "rgba(0,0,0,0.96)");
    halo.addColorStop(0.16, "rgba(0,0,0,0.88)");
    halo.addColorStop(0.24, "rgba(255,186,110," + (0.16 * amt).toFixed(3) + ")");
    halo.addColorStop(0.42, "rgba(120,90,200," + (0.10 * amt).toFixed(3) + ")");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    sctx.fillStyle = halo;
    sctx.beginPath();
    sctx.arc(cx, cy, 118, 0, 6.283);
    sctx.fill();

    sctx.strokeStyle = "rgba(255,222,164," + (0.55 * amt).toFixed(3) + ")";
    sctx.lineWidth = 1.2;
    sctx.beginPath();
    sctx.arc(cx, cy, 20 + Math.sin(now * 0.008) * 2, 0, 6.283);
    sctx.stroke();

    for (let k = 0; k < 3; k++) {
      const a = now * 0.0011 + (k * 6.283) / 3;
      sctx.strokeStyle = "rgba(255,196,120," + ((0.34 - k * 0.08) * amt).toFixed(3) + ")";
      sctx.lineWidth = 1;
      sctx.beginPath();
      sctx.arc(cx, cy, 28 + k * 7, a, a + 1.5);
      sctx.stroke();
    }

    // gas falling in
    for (let i = pullDust.length - 1; i >= 0; i--) {
      const p = pullDust[i];
      p.rad -= p.sp * (90 + 220 * (1 - Math.min(1, p.rad / 380))) * dt;
      p.a += (0.7 + 2.4 / (1 + p.rad / 90)) * dt;
      if (p.rad < 9) { pullDust.splice(i, 1); continue; }
      const x = cx + Math.cos(p.a) * p.rad;
      const y = cy + Math.sin(p.a) * p.rad * 0.74;
      const fade = Math.min(1, (p.rad - 9) / 50);
      sctx.fillStyle = "rgba(" + p.hue + "," + (0.6 * fade * amt).toFixed(3) + ")";
      sctx.beginPath();
      sctx.arc(x, y, p.r * (0.4 + fade * 0.9), 0, 6.283);
      sctx.fill();
    }
  }

  function drawStars(now) {
    starRaf = requestAnimationFrame(drawStars);
    if (document.hidden) return;
    if (now - lastStars < 33) return;
    const dt = Math.min(0.06, (now - lastStars) / 1000) || 0.016;
    lastStars = now;
    const w = window.innerWidth, h = window.innerHeight;
    const scroll = window.scrollY || 0;
    sctx.clearRect(0, 0, w, h);
    const gold = "244,200,121";
    const teal = "99,230,213";
    const white = "246,239,228";
    const pullAmt = pull.life > 0 ? Math.min(1, pull.life * 2.4) : 0;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < -10) s.x = w + 10;
      if (s.x > w + 10) s.x = -10;
      if (s.y < -10) s.y = h * 1.4;
      if (s.y > h * 1.4) s.y = -10;
      const ty = s.y - scroll * 0.045;
      if (ty < -20 || ty > h + 20) continue;

      let px = s.x + s.ox, py = ty + s.oy;
      if (pullAmt > 0) {
        const dx = pull.x - px, dy = pull.y - py;
        const dist = Math.hypot(dx, dy) + 0.001;
        if (dist < 540) {
          const f = (1 - dist / 540) * pullAmt;
          s.ovx += (dx / dist) * f * 920 * dt;
          s.ovy += (dy / dist) * f * 920 * dt;
          s.ovx += (-dy / dist) * f * 640 * dt;
          s.ovy += (dx / dist) * f * 640 * dt;
        }
        if (dist < 17) {
          s.x = Math.random() * w;
          s.y = Math.random() * (h * 1.4);
          s.ox = 0; s.oy = 0; s.ovx = 0; s.ovy = 0;
          px = s.x; py = s.y;
        }
      }
      s.ovx += -s.ox * 4.5 * dt;
      s.ovy += -s.oy * 4.5 * dt;
      s.ovx *= Math.pow(0.06, dt);
      s.ovy *= Math.pow(0.06, dt);
      s.ox += s.ovx * dt;
      s.oy += s.ovy * dt;

      const tw = 0.45 + 0.55 * Math.sin(now * 0.001 * s.sp + s.tw);
      const col = s.hue === "gold" ? gold : s.hue === "teal" ? teal : white;
      sctx.beginPath();
      sctx.fillStyle = "rgba(" + col + "," + (s.a * tw).toFixed(3) + ")";
      sctx.arc(px, py, s.r, 0, Math.PI * 2);
      sctx.fill();
      if (s.r > 1.25) {
        sctx.fillStyle = "rgba(" + col + "," + (s.a * tw * 0.09).toFixed(3) + ")";
        sctx.beginPath();
        sctx.arc(px, py, s.r * 5, 0, Math.PI * 2);
        sctx.fill();
      }
    }

    drawPull(now, dt);

    // shooting stars
    if (!nextShooter) nextShooter = now + 5000;
    if (now > nextShooter) spawnShooter(now);
    for (let i = shooters.length - 1; i >= 0; i--) {
      const sh = shooters[i];
      sh.life += dt;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      if (sh.life > sh.max || sh.x < -200 || sh.x > w + 200) { shooters.splice(i, 1); continue; }
      const f = Math.sin((sh.life / sh.max) * Math.PI);
      const tx = sh.x - sh.vx * 0.09;
      const ty = sh.y - sh.vy * 0.09;
      const g = sctx.createLinearGradient(sh.x, sh.y, tx, ty);
      g.addColorStop(0, "rgba(255,248,226," + (0.9 * f).toFixed(3) + ")");
      g.addColorStop(0.3, "rgba(244,200,121," + (0.45 * f).toFixed(3) + ")");
      g.addColorStop(1, "rgba(244,200,121,0)");
      sctx.strokeStyle = g;
      sctx.lineWidth = 1.4;
      sctx.beginPath(); sctx.moveTo(sh.x, sh.y); sctx.lineTo(tx, ty); sctx.stroke();
    }

    // the silent fleet
    if (!nextShip) nextShip = now + 11000;
    if (now > nextShip) spawnShip(now);
    for (let i = ships.length - 1; i >= 0; i--) {
      const s = ships[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.fade = Math.min(1, s.life / 2.2) * Math.min(1, (w + 200 - s.x) / 220, (s.x + 200) / 220);
      if (s.fade <= 0) s.fade = Math.max(0, s.fade);
      drawShip(s);
      if (s.x < -180 || s.x > w + 180) ships.splice(i, 1);
    }
  }

  BG.init = function () {
    glCanvas = document.getElementById("bg");
    reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (glCanvas) {
      try {
        gl = glCanvas.getContext("webgl", {
          antialias: false, alpha: false, depth: false, stencil: false,
          preserveDrawingBuffer: false, powerPreference: "default"
        }) || glCanvas.getContext("experimental-webgl");
      } catch (err) {
        gl = null;
      }
      if (gl && initGL()) {
        resizeGL();
        raf = requestAnimationFrame(drawGL);
      } else {
        glCanvas.style.display = "none";
        document.body.classList.add("no-webgl");
      }
      glCanvas.addEventListener("webglcontextlost", function (e) {
        e.preventDefault();
        cancelAnimationFrame(raf);
        // the CSS nebula behind the canvas takes over, so the sky never goes dark
        glCanvas.style.opacity = "0";
        document.body.classList.add("no-webgl");
        window.setTimeout(function () {
          if (gl && !gl.isContextLost() && !raf) raf = requestAnimationFrame(drawGL);
        }, 1200);
      });
      glCanvas.addEventListener("webglcontextrestored", function () {
        if (gl && initGL()) {
          resizeGL();
          last = 0;
          glCanvas.style.opacity = "";
          document.body.classList.remove("no-webgl");
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(drawGL);
        }
      });
    }

    starCanvas = document.createElement("canvas");
    starCanvas.id = "star-field";
    starCanvas.setAttribute("aria-hidden", "true");
    starCanvas.style.cssText = "position:fixed;inset:0;z-index:-2;pointer-events:none;opacity:0;transition:opacity 1.6s ease";
    if (glCanvas && glCanvas.parentNode) glCanvas.parentNode.insertBefore(starCanvas, glCanvas.nextSibling);
    else document.body.insertBefore(starCanvas, document.body.firstChild);
    sctx = starCanvas.getContext("2d");
    buildStars();
    starRaf = requestAnimationFrame(drawStars);
    window.setTimeout(function () { starCanvas.style.opacity = "1"; }, 60);

    let rt = 0;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { resizeGL(); buildStars(); }, 180);
    });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) { last = 0; lastStars = 0; }
    });

    // a hand near the fleet — and a black hole under every other touch
    window.addEventListener("pointerdown", function (e) {
      const inside = e.target && e.target.closest &&
        e.target.closest("#stage, .modal, #mix-panel");
      if (!inside) ignitePull(e.clientX, e.clientY);
      if (!ships.length) return;
      if (inside) return;
      for (let i = ships.length - 1; i >= 0; i--) {
        const s = ships[i];
        if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 72 * s.scale) {
          ships.splice(i, 1);
          if (shipCb) shipCb();
          break;
        }
      }
    }, { passive: true });
  };

  BG.setVoid = function (on) { voidTarget = on ? 1 : 0; };
  BG.onShip = function (fn) { shipCb = fn; };

  // ═══════════════════════════════════════════════════════════
  // HERO SKY — drifting dust, quiet constellations, and a
  // falling star you can catch.
  // ═══════════════════════════════════════════════════════════
  BG.hero = function (canvas) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1;
    let dust = [], consts = [], wish = null, nextWish = performance.now() + 42000;
    let caughtBursts = [];
    let cb = null;
    let rafId = 0;
    let started = performance.now();

    function resize() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dust = [];
      const n = Math.round(Math.min(100, (w * h) / 16000));
      for (let i = 0; i < n; i++) {
        dust.push({
          x: Math.random() * w, y: Math.random() * h,
          r: Math.random() * 1.5 + 0.3, a: Math.random() * 0.5 + 0.12,
          vx: (Math.random() - 0.5) * 0.08, vy: (Math.random() - 0.5) * 0.06,
          ph: Math.random() * 6.28
        });
      }
      consts = [
        { x: w * 0.13, y: h * 0.28, s: 1.05, rot: 0.4, pts: [[0, 0], [28, -18], [62, -8], [78, 22], [52, 40], [18, 32]] },
        { x: w * 0.84, y: h * 0.66, s: 0.9, rot: -0.7, pts: [[0, 20], [22, 0], [50, 6], [64, 34], [38, 52]] },
        { x: w * 0.76, y: h * 0.2, s: 0.6, rot: 2.2, pts: [[0, 0], [24, 12], [46, 2], [58, 26]] }
      ];
    }

    function drawConstellation(c, now) {
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.0007 + c.x);
      ctx.save();
      ctx.translate(c.x, c.y);
      if (pull.life > 0) {
        const r = canvas.getBoundingClientRect();
        const dx = (pull.x - r.left) - c.x, dy = (pull.y - r.top) - c.y;
        const dist = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - dist / 620) * Math.min(1, pull.life * 2.4);
        ctx.translate((dx / dist) * f * 24, (dy / dist) * f * 24);
        ctx.rotate(f * 0.16);
      }
      ctx.rotate(c.rot);
      ctx.scale(c.s, c.s);

      ctx.strokeStyle = "rgba(244,200,121," + (0.10 + pulse * 0.06) + ")";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      c.pts.forEach(function (p, i) {
        if (i === 0) ctx.moveTo(p[0], p[1]);
        else {
          const prev = c.pts[i - 1];
          ctx.quadraticCurveTo((prev[0] + p[0]) / 2 + 3, (prev[1] + p[1]) / 2 - 3, p[0], p[1]);
        }
      });
      ctx.stroke();

      c.pts.forEach(function (p, i) {
        const tw = 0.55 + 0.45 * Math.sin(now * 0.0012 + i * 1.7);
        const rr = 1.4 + tw * 0.8;
        const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr * 9);
        g.addColorStop(0, "rgba(255,241,210," + (0.85 * tw) + ")");
        g.addColorStop(0.25, "rgba(244,200,121," + (0.35 * tw) + ")");
        g.addColorStop(1, "rgba(244,200,121,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], rr * 9, 0, 6.283);
        ctx.fill();
        ctx.fillStyle = "rgba(255,248,232," + tw + ")";
        ctx.beginPath();
        ctx.arc(p[0], p[1], rr * 0.55, 0, 6.283);
        ctx.fill();
      });
      ctx.restore();
    }

    function spawnWish(force) {
      if (wish || (force !== true && performance.now() < nextWish)) return;
      const fromLeft = Math.random() < 0.6;
      wish = {
        x: fromLeft ? -60 : w + 60,
        y: h * (0.12 + Math.random() * 0.35),
        vx: (fromLeft ? 1 : -1) * (0.22 + Math.random() * 0.08),
        vy: 0.10 + Math.random() * 0.05,
        life: 0,
        maxLife: 5.2,
        caught: false,
        seed: Math.random() * 6.28
      };
      nextWish = performance.now() + 38000 + Math.random() * 50000;
    }

    function updateWish(dt) {
      if (!wish) return;
      wish.life += dt;
      wish.x += wish.vx * dt;
      wish.y += wish.vy * dt;
      wish.vy += 0.006 * dt;
      if (wish.life > wish.maxLife || wish.x < -160 || wish.x > w + 160 || wish.y > h + 60) wish = null;
    }

    function drawWish(now) {
      if (!wish) return;
      const fade = Math.min(1, wish.life * 2.4) * Math.min(1, (wish.maxLife - wish.life) * 1.2);
      const tx = wish.x - wish.vx * 210;
      const ty = wish.y - wish.vy * 210;
      const grad = ctx.createLinearGradient(wish.x, wish.y, tx, ty);
      grad.addColorStop(0, "rgba(255,246,220," + (0.9 * fade) + ")");
      grad.addColorStop(0.25, "rgba(244,200,121," + (0.45 * fade) + ")");
      grad.addColorStop(1, "rgba(244,200,121,0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(wish.x, wish.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      const halo = ctx.createRadialGradient(wish.x, wish.y, 0, wish.x, wish.y, 34);
      halo.addColorStop(0, "rgba(255,255,255," + (0.95 * fade) + ")");
      halo.addColorStop(0.2, "rgba(255,230,170," + (0.55 * fade) + ")");
      halo.addColorStop(1, "rgba(244,200,121,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(wish.x, wish.y, 34, 0, 6.283);
      ctx.fill();

      const ring = 16 + Math.sin(now * 0.006) * 3;
      ctx.strokeStyle = "rgba(255,236,190," + (0.25 * fade) + ")";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(wish.x, wish.y, ring, 0, 6.283);
      ctx.stroke();
    }

    function draw(now) {
      rafId = requestAnimationFrame(draw);
      if (document.hidden) return;
      const dt = Math.min(0.05, (now - started) / 1000);
      started = now;
      updateWish(dt);
      ctx.clearRect(0, 0, w, h);

      const pullAmt = pull.life > 0 ? Math.min(1, pull.life * 2.4) : 0;
      let hx = 0, hy = 0;
      if (pullAmt > 0) {
        const r = canvas.getBoundingClientRect();
        hx = pull.x - r.left;
        hy = pull.y - r.top;
      }

      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.x += d.vx; d.y += d.vy;
        if (pullAmt > 0) {
          const dx = hx - d.x, dy = hy - d.y;
          const dist = Math.hypot(dx, dy) + 0.001;
          if (dist < 470) {
            const f = (1 - dist / 470) * pullAmt;
            d.vx += (dx / dist) * f * 0.62 * dt;
            d.vy += (dy / dist) * f * 0.62 * dt;
            d.vx += (-dy / dist) * f * 0.46 * dt;
            d.vy += (dx / dist) * f * 0.46 * dt;
          }
          if (dist < 13) {
            d.x = Math.random() * w;
            d.y = Math.random() * h;
            d.vx = (Math.random() - 0.5) * 0.08;
            d.vy = (Math.random() - 0.5) * 0.06;
          }
        }
        d.vx *= 0.996;
        d.vy *= 0.996;
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
        if (d.y < -10) d.y = h + 10;
        if (d.y > h + 10) d.y = -10;
        const tw = 0.5 + 0.5 * Math.sin(now * 0.0011 + d.ph);
        ctx.fillStyle = "rgba(246,239,228," + (d.a * tw * 0.8) + ")";
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, 6.283);
        ctx.fill();
      }

      consts.forEach(function (c) { drawConstellation(c, now); });

      if (!wish && performance.now() > nextWish) spawnWish();

      drawWish(now);

      for (let i = caughtBursts.length - 1; i >= 0; i--) {
        const b = caughtBursts[i];
        b.life += dt;
        if (b.life > 1.8) { caughtBursts.splice(i, 1); continue; }
        const p = b.life / 1.8;
        for (let k = 0; k < b.parts.length; k++) {
          const pt = b.parts[k];
          const px = b.x + pt.vx * b.life * 60;
          const py = b.y + pt.vy * b.life * 60 + 30 * b.life * b.life;
          ctx.fillStyle = "rgba(255,240,200," + (1 - p) * 0.8 + ")";
          ctx.beginPath();
          ctx.arc(px, py, pt.r * (1 - p * 0.7), 0, 6.283);
          ctx.fill();
        }
      }
    }

    function onPointer(e) {
      if (!wish) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const d = Math.hypot(x - wish.x, y - wish.y);
      if (d < 58) {
        caughtBursts.push({
          x: wish.x, y: wish.y, life: 0,
          parts: Array.from({ length: 22 }, function () {
            const a = Math.random() * 6.283, s = Math.random() * 1.6 + 0.4;
            return { vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: Math.random() * 2.2 + 0.6 };
          })
        });
        wish.caught = true;
        wish = null;
        if (cb) cb();
      }
    }

    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointerdown", onPointer);
    rafId = requestAnimationFrame(draw);

    return {
      onWish: function (fn) { cb = fn; },
      spawnWish: function () { spawnWish(true); },
      hasWish: function () { return !!wish; },
      destroy: function () {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        canvas.removeEventListener("pointerdown", onPointer);
      }
    };
  };

  // ═══════════════════════════════════════════════════════════
  // DOME — the quiet background of the sky map
  // ═══════════════════════════════════════════════════════════
  BG.dome = function (canvas) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, rafId = 0;
    let pts = [];

    function resize() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      const n = Math.round(Math.min(190, (w * h) / 4200));
      for (let i = 0; i < n; i++) {
        pts.push({
          x: Math.random() * w, y: Math.random() * h,
          r: Math.random() * 1.2 + 0.25, a: Math.random() * 0.6 + 0.15,
          ph: Math.random() * 6.28, sp: 0.3 + Math.random() * 1.2
        });
      }
    }

    function draw(now) {
      rafId = requestAnimationFrame(draw);
      if (document.hidden) return;
      ctx.clearRect(0, 0, w, h);

      // milky way
      const g = ctx.createLinearGradient(0, h * 0.1, w, h * 0.9);
      g.addColorStop(0, "rgba(80,90,180,0)");
      g.addColorStop(0.35, "rgba(110,110,200,0.05)");
      g.addColorStop(0.5, "rgba(220,190,150,0.07)");
      g.addColorStop(0.65, "rgba(90,160,180,0.05)");
      g.addColorStop(1, "rgba(80,90,180,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.52, w * 0.62, h * 0.16, -0.22, 0, 6.283);
      ctx.fill();

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const tw = 0.5 + 0.5 * Math.sin(now * 0.001 * p.sp + p.ph);
        ctx.fillStyle = "rgba(246,239,228," + (p.a * tw).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fill();
      }
    }

    resize();
    window.addEventListener("resize", resize);
    rafId = requestAnimationFrame(draw);
    return { resize: resize, destroy: function () { cancelAnimationFrame(rafId); window.removeEventListener("resize", resize); } };
  };

  window.AKASH_BG = BG;
})();
