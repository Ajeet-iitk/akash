/* ═══════════════════════════════════════════════════════════════
   AKASH — the living score
   Music: the drifting theme (looped, user-supplied).
   Everything else — every chime, rift, wish and portal — is
   synthesised at runtime with WebAudio. No samples for the SFX.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const A = {};
  let ctx = null;
  let master, musicBus, sfxBus, comp, reverb, delay;
  let ready = false;
  let muted = false;
  let musicOn = true;
  let sfxOn = true;
  let musicVol = 0.55;
  let sfxVol = 0.72;
  let wellOsc = null, wellGain = null, wellFilter = null;

  let musicEl = null;
  let musicSrc = null;
  let musicFallback = false;
  let playPending = false;

  const MUSIC_SRC = "assets/audio/interstellar.mp3";
  const NIGHT_SCALE = [57, 60, 62, 64, 67, 69, 72, 74, 76];

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function makeReverb(seconds, decay) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const data = buf.getChannelData(c);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    const conv = ctx.createConvolver();
    conv.buffer = buf;
    const wet = ctx.createGain();
    wet.gain.value = 0.42;
    conv.connect(wet);
    return { node: conv, wet };
  }

  function makeNoise(seconds) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(1, len, rate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      d[i] = last * 3.5;
    }
    return buf;
  }

  function musicGainValue() {
    if (muted || !musicOn) return 0;
    return 0.9 * musicVol;
  }

  function sfxGainValue() {
    if (muted || !sfxOn) return 0;
    return sfxVol;
  }

  function applyMusicLevel(immediate) {
    if (!ready) return;
    const t = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(t);
    if (immediate) musicBus.gain.setValueAtTime(musicGainValue(), t);
    else musicBus.gain.linearRampToValueAtTime(musicGainValue(), t + 0.35);
    if (musicEl && !musicFallback) musicEl.volume = 1;
  }

  function applySfxLevel(immediate) {
    if (!ready) return;
    const t = ctx.currentTime;
    sfxBus.gain.cancelScheduledValues(t);
    if (immediate) sfxBus.gain.setValueAtTime(sfxGainValue(), t);
    else sfxBus.gain.linearRampToValueAtTime(sfxGainValue(), t + 0.2);
  }

  function tryPlayMusic() {
    if (!musicEl || !musicOn || muted) return;
    if (musicEl.readyState === 0) return;
    const p = musicEl.play();
    if (p && p.catch) {
      playPending = true;
      p.then(function () { playPending = false; }).catch(function () { playPending = false; });
    }
  }

  function initMusicElement() {
    if (musicEl) return;
    try {
      musicEl = new Audio();
      musicEl.src = MUSIC_SRC;
      musicEl.loop = true;
      musicEl.preload = "auto";
      musicEl.crossOrigin = "anonymous";
      musicEl.setAttribute("aria-hidden", "true");
      musicEl.style.display = "none";
      document.body.appendChild(musicEl);
      musicEl.addEventListener("canplay", function () {
        if (musicOn && !muted) tryPlayMusic();
      });
      // Route through WebAudio when possible so one gain controls it.
      try {
        musicSrc = ctx.createMediaElementSource(musicEl);
        musicSrc.connect(musicBus);
      } catch (e) {
        musicFallback = true;
        musicEl.volume = musicVol;
      }
    } catch (e) {
      musicEl = null;
    }
  }

  A.init = function () {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();

    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 24;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.3;

    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.92;

    musicBus = ctx.createGain();
    musicBus.gain.value = musicGainValue();
    sfxBus = ctx.createGain();
    sfxBus.gain.value = sfxGainValue();

    const rv = makeReverb(3.2, 2.6);
    reverb = rv.node;
    const rvOut = rv.wet;

    delay = ctx.createDelay(1.5);
    delay.delayTime.value = 0.43;
    const fb = ctx.createGain();
    fb.gain.value = 0.3;
    const dWet = ctx.createGain();
    dWet.gain.value = 0.22;
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(dWet);

    // Music stays dry: the track already carries its own room.
    musicBus.connect(comp);

    sfxBus.connect(comp);
    sfxBus.connect(reverb);
    rvOut.connect(comp);
    sfxBus.connect(delay);
    dWet.connect(comp);

    comp.connect(master);
    master.connect(ctx.destination);

    ready = true;
    initMusicElement();
  };

  A.unlock = function () {
    if (!ctx) A.init();
    if (!ctx) return false;
    if (ctx.state === "suspended") ctx.resume();
    if (!ready) return false;
    if (musicOn && !muted) tryPlayMusic();
    return true;
  };

  A.isReady = function () { return ready; };
  A.context = function () { return ctx; };

  // ── music controls ───────────────────────────────────────────
  A.setMuted = function (m) {
    muted = !!m;
    if (!ready) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.linearRampToValueAtTime(muted ? 0 : 0.92, t + 0.35);
    applyMusicLevel();
    if (muted) {
      if (musicEl) musicEl.pause();
    } else if (musicOn) {
      tryPlayMusic();
    }
  };

  A.setMusic = function (on) {
    musicOn = !!on;
    if (!ready) return;
    applyMusicLevel();
    if (musicEl) {
      if (musicOn && !muted) tryPlayMusic();
      else musicEl.pause();
    }
  };

  A.setMusicVolume = function (v) {
    musicVol = Math.max(0, Math.min(1, Number(v) || 0));
    if (musicFallback && musicEl) musicEl.volume = musicVol;
    applyMusicLevel();
  };

  A.setSfxVolume = function (v) {
    sfxVol = Math.max(0, Math.min(1, Number(v) || 0));
    applySfxLevel();
  };

  A.setSfx = function (on) {
    sfxOn = !!on;
    applySfxLevel();
    if (!sfxOn) A.stopWell();
  };

  A.isMusicOn = function () { return musicOn; };
  A.isSfxOn = function () { return sfxOn; };
  A.getMusicVolume = function () { return musicVol; };
  A.getSfxVolume = function () { return sfxVol; };
  A.isMusicPlaying = function () { return !!(musicEl && !musicEl.paused && !musicEl.ended); };

  // ── sfx ──────────────────────────────────────────────────────
  function tone(freq, t, dur, gain, type, slideTo) {
    if (!ready || !sfxOn || muted) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sfxBus);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function noiseBurst(t, dur, gain, freq, q, type) {
    if (!ready || !sfxOn || muted) return;
    const src = ctx.createBufferSource();
    src.buffer = makeNoise(0.6);
    const f = ctx.createBiquadFilter();
    f.type = type || "bandpass";
    f.frequency.value = freq || 800;
    f.Q.value = q || 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(sfxBus);
    src.start(t); src.stop(t + dur + 0.05);
  }

  A.ui = function () {
    if (!ready) return;
    const t = ctx.currentTime;
    tone(1180, t, 0.12, 0.035, "sine");
    tone(1760, t + 0.015, 0.09, 0.018, "sine");
  };

  A.mote = function (index, total) {
    if (!ready) return;
    const t = ctx.currentTime;
    const scale = NIGHT_SCALE;
    const n = scale[(index + 2) % scale.length] + (index >= scale.length ? 12 : 0);
    tone(mtof(n), t, 0.9, 0.10, "sine");
    tone(mtof(n + 12), t + 0.01, 0.5, 0.03, "sine");
    tone(mtof(n) * 1.5, t + 0.06, 0.4, 0.018, "triangle");
    if (index === total - 1) {
      [0, 4, 7, 12].forEach((iv, i) => tone(mtof(69 + iv), t + 0.1 + i * 0.09, 1.4, 0.05, "sine"));
    }
  };

  A.startWell = function () {
    if (!ready || !sfxOn || muted || wellOsc) return;
    const t = ctx.currentTime;
    wellOsc = ctx.createOscillator();
    wellGain = ctx.createGain();
    wellFilter = ctx.createBiquadFilter();
    wellOsc.type = "sine";
    wellOsc.frequency.value = 62;
    wellFilter.type = "lowpass";
    wellFilter.frequency.value = 320;
    wellGain.gain.setValueAtTime(0.0001, t);
    wellGain.gain.exponentialRampToValueAtTime(0.03, t + 0.5);
    wellOsc.connect(wellFilter); wellFilter.connect(wellGain); wellGain.connect(sfxBus);
    wellOsc.start();
  };

  A.setWell = function (strength) {
    if (!ready || !wellOsc) return;
    const t = ctx.currentTime;
    wellOsc.frequency.setTargetAtTime(58 + strength * 34, t, 0.08);
    wellGain.gain.setTargetAtTime(0.02 + strength * 0.035, t, 0.1);
    wellFilter.frequency.setTargetAtTime(260 + strength * 500, t, 0.1);
  };

  A.stopWell = function () {
    if (!ready || !wellOsc) return;
    const t = ctx.currentTime;
    const o = wellOsc, g = wellGain;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    try { o.stop(t + 0.4); } catch (e) { /* already stopped */ }
    wellOsc = null; wellGain = null; wellFilter = null;
  };

  A.hurt = function () {
    if (!ready) return;
    const t = ctx.currentTime;
    tone(110, t, 0.7, 0.16, "sawtooth", 38);
    tone(58, t, 0.8, 0.12, "sine", 30);
    noiseBurst(t, 0.5, 0.09, 300, 0.8);
  };

  A.portal = function () {
    if (!ready) return;
    const t = ctx.currentTime;
    [0, 3, 7, 10, 12, 19].forEach((iv, i) => {
      tone(mtof(62 + iv), t + i * 0.07, 1.6 - i * 0.08, 0.055, "sine");
    });
    noiseBurst(t, 1.1, 0.03, 1800, 0.5);
  };

  A.complete = function () {
    if (!ready) return;
    const t = ctx.currentTime;
    const chord = [62, 66, 69, 73, 76, 81];
    chord.forEach((n, i) => {
      tone(mtof(n), t + i * 0.085, 2.8, 0.055, "sine");
      tone(mtof(n + 12), t + i * 0.085 + 0.02, 1.4, 0.018, "triangle");
    });
    noiseBurst(t + 0.1, 2.2, 0.025, 2600, 0.4);
  };

  A.fail = function () {
    if (!ready) return;
    const t = ctx.currentTime;
    tone(174, t, 1.6, 0.07, "sine", 110);
    tone(87, t, 2.2, 0.06, "sine", 55);
  };

  A.secret = function () {
    if (!ready) return;
    const t = ctx.currentTime;
    [74, 78, 81, 86, 90].forEach((n, i) => {
      tone(mtof(n), t + i * 0.1, 1.6, 0.05, "sine");
    });
    noiseBurst(t, 1.8, 0.035, 4200, 0.5, "highpass");
  };

  A.wish = function () {
    if (!ready) return;
    const t = ctx.currentTime;
    [86, 90, 93, 98, 102].forEach((n, i) => {
      tone(mtof(n), t + i * 0.14, 2.4, 0.035, "sine");
    });
    noiseBurst(t, 2.6, 0.03, 5000, 0.4, "highpass");
  };

  A.whoosh = function () {
    if (!ready) return;
    const t = ctx.currentTime;
    noiseBurst(t, 0.8, 0.05, 500, 1.2);
    tone(220, t, 0.8, 0.02, "sine", 110);
  };

  A.chime = function () {
    if (!ready) return;
    const t = ctx.currentTime;
    [69, 74, 81].forEach((n, i) => tone(mtof(n), t + i * 0.12, 1.8, 0.03, "sine"));
  };

  // A low, wide warp swell for the ships.
  A.warp = function () {
    if (!ready) return;
    const t = ctx.currentTime;
    tone(48, t, 2.6, 0.05, "sine", 96);
    tone(72, t + 0.2, 2.0, 0.022, "triangle", 144);
    noiseBurst(t, 2.4, 0.018, 900, 0.4);
  };

  window.AKASH_AUDIO = A;
})();
