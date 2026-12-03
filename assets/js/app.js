/* ═══════════════════════════════════════════════════════════════
   AKASH — the app around the sky
   UI, language, day/night, the dome, twelve secrets, small magic.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  const KEY = "akash.v1";
  const TAU = Math.PI * 2;
  const STORY_COUNT = 12;
  const NINTH_INDEX = 12;

  const DEFAULTS = {
    lang: "en",
    muted: false,
    music: true,
    musicVol: 0.55,
    sfx: true,
    sfxVol: 0.72,
    completed: {},
    secrets: {},
    unlocked: { zen: false, void: false, ninth: false },
    ninthDone: false,
    wish: "",
    hiddenFound: [],
    seenSound: false,
    visits: 0
  };

  let save = load();
  let audioReady = false;
  let heroCtl = null;
  let domeCtl = null;
  let currentIndex = 0;
  let activeMode = "story";
  let overlayOpen = false;
  let overlayBuilder = null;
  let selectedConstellation = null;
  let rainbow = false;
  let lastActivity = Date.now();
  let hiddenTaps = [];
  let secretInProgress = false;

  const SECTION_IDS = ["home", "play", "explore", "sky", "secrets", "about"];
  const T = function (k, v) { return window.AKASH_I18N.t(k, v); };
  const LVL = function (i) { return window.AKASH_I18N.level(i); };

  // ── storage ──────────────────────────────────────────────────
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULTS));
      const p = JSON.parse(raw) || {};
      return {
        lang: p.lang || DEFAULTS.lang,
        muted: !!p.muted,
        music: p.music !== false,
        musicVol: typeof p.musicVol === "number" ? Math.max(0, Math.min(1, p.musicVol)) : DEFAULTS.musicVol,
        sfx: p.sfx !== false,
        sfxVol: typeof p.sfxVol === "number" ? Math.max(0, Math.min(1, p.sfxVol)) : DEFAULTS.sfxVol,
        completed: p.completed || {},
        secrets: p.secrets || {},
        unlocked: Object.assign({}, DEFAULTS.unlocked, p.unlocked || {}),
        ninthDone: !!p.ninthDone,
        wish: typeof p.wish === "string" ? p.wish : "",
        hiddenFound: Array.isArray(p.hiddenFound)
          ? p.hiddenFound.filter(function (n) { return n >= 0 && n < 5; })
          : (function () {
              const legacy = p.hiddenProgress | 0, out = [];
              for (let i = 0; i < legacy && i < 5; i++) out.push(i);
              return out;
            })(),
        seenSound: !!p.seenSound,
        visits: (p.visits | 0) + 1
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULTS));
    }
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ }
  }

  function completedCount() {
    let n = 0;
    for (let i = 0; i < STORY_COUNT; i++) {
      if (save.completed[window.AKASH_GAME.levels[i].id]) n++;
    }
    return n;
  }

  // ── sound ────────────────────────────────────────────────────
  function pushAudioSettings() {
    const A = window.AKASH_AUDIO;
    A.setMusicVolume(save.musicVol);
    A.setSfxVolume(save.sfxVol);
    A.setSfx(save.sfx);
    A.setMusic(save.music);
    A.setMuted(save.muted);
  }

  function unlockAudio() {
    if (!window.AKASH_AUDIO.isReady()) {
      const ok = window.AKASH_AUDIO.unlock();
      if (!ok) return;
    } else {
      window.AKASH_AUDIO.unlock();
    }
    if (audioReady) return;
    audioReady = true;
    pushAudioSettings();
    if (!save.muted && !save.seenSound) {
      save.seenSound = true;
      persist();
      setTimeout(function () { toast(T("toast.secret"), T("toast.welcome")); }, 900);
    }
  }

  function applyMuteUI() {
    document.body.classList.toggle("muted", !!save.muted);
    const btn = $("#sound-btn");
    if (btn) btn.setAttribute("aria-pressed", save.muted ? "false" : "true");
    const mixBtn = $("#mix-btn");
    if (mixBtn) mixBtn.classList.toggle("off", !!save.muted);
  }

  function toggleSound() {
    if (!audioReady) {
      save.muted = false;
      unlockAudio();
    } else {
      save.muted = !save.muted;
      window.AKASH_AUDIO.setMuted(save.muted);
    }
    applyMuteUI();
    applyMixUI();
    persist();
    if (!save.muted) window.AKASH_AUDIO.ui();
  }

  function applyMusicUI() {
    const btn = $("#music-btn");
    const state = $("#music-state");
    if (btn) btn.setAttribute("aria-pressed", save.music ? "true" : "false");
    if (state) state.textContent = T(save.music ? "footer.musicOn" : "footer.musicOff");
  }

  function toggleMusic() {
    save.music = !save.music;
    if (save.music) unlockAudio();
    if (audioReady) window.AKASH_AUDIO.setMusic(save.music);
    applyMusicUI();
    applyMixUI();
    persist();
    if (save.music) window.AKASH_AUDIO.chime();
    else window.AKASH_AUDIO.ui();
  }

  function applyMixUI() {
    applyMuteUI();
    $$("#mix-panel [data-mix]").forEach(function (b) {
      const k = b.getAttribute("data-mix");
      const on = k === "master" ? !save.muted : k === "music" ? save.music : save.sfx;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.classList.toggle("off", !on);
    });
    const mv = $('#mix-panel [data-vol="music"]');
    const sv = $('#mix-panel [data-vol="sfx"]');
    if (mv) mv.value = Math.round(save.musicVol * 100);
    if (sv) sv.value = Math.round(save.sfxVol * 100);
  }

  function toggleSfx() {
    save.sfx = !save.sfx;
    if (save.sfx) unlockAudio();
    if (audioReady) window.AKASH_AUDIO.setSfx(save.sfx);
    applyMixUI();
    persist();
    if (save.sfx) window.AKASH_AUDIO.ui();
  }

  function setMusicVolume(v) {
    save.musicVol = Math.max(0, Math.min(1, v / 100));
    if (audioReady) window.AKASH_AUDIO.setMusicVolume(save.musicVol);
    if (save.musicVol > 0 && !save.music) { save.music = true; if (audioReady) window.AKASH_AUDIO.setMusic(true); }
    applyMusicUI();
    applyMixUI();
    persist();
  }

  function setSfxVolume(v) {
    save.sfxVol = Math.max(0, Math.min(1, v / 100));
    if (audioReady) window.AKASH_AUDIO.setSfxVolume(save.sfxVol);
    if (save.sfxVol > 0 && !save.sfx) { save.sfx = true; if (audioReady) window.AKASH_AUDIO.setSfx(true); }
    applyMixUI();
    persist();
  }

  // ── language ─────────────────────────────────────────────────
  function applyI18n() {
    // the dictionary reads data-lang, so set the tongue first
    document.documentElement.setAttribute("data-lang", save.lang);
    document.documentElement.lang = save.lang === "hi" ? "hi" : save.lang === "hg" ? "hi-Latn" : "en";
    $$("[data-i18n]").forEach(function (el) {
      el.textContent = T(el.getAttribute("data-i18n"));
    });
    $$("#lang button, #menu-lang button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-lang") === save.lang);
    });
    applyMusicUI();
    applyMixUI();
  }

  function setLang(lang, silent) {
    if (!lang) return;
    save.lang = lang;
    applyI18n();
    renderSecrets();
    buildDome();
    updateModePills();
    updateHudLang();
    if (selectedConstellation !== null) selectConstellation(selectedConstellation, true);
    if (overlayOpen && overlayBuilder) paintOverlay(overlayBuilder());
    persist();
    if (!silent) window.AKASH_AUDIO.ui();
  }

  function cycleLang() {
    const order = ["en", "hi", "hg"];
    const i = order.indexOf(save.lang);
    setLang(order[(i + 1) % order.length]);
    showWhisper(T("hero.kicker"), 2200);
  }

  // ── toasts & whispers ────────────────────────────────────────
  function toast(title, text, kind) {
    const wrap = $("#toasts");
    if (!wrap) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML =
      '<span class="t-star"><svg viewBox="0 0 24 24"><path d="M12 2.6 14.7 9.3 21.4 12 14.7 14.7 12 21.4 9.3 14.7 2.6 12 9.3 9.3Z"/></svg></span>' +
      '<div><div class="t-k"></div><div class="t-t"></div></div>';
    $(".t-k", el).textContent = title || "";
    $(".t-t", el).textContent = text || "";
    wrap.appendChild(el);
    setTimeout(function () {
      el.classList.add("out");
      setTimeout(function () { el.remove(); }, 420);
    }, kind === "long" ? 7000 : 4400);
  }

  let whisperTimer = 0;
  function showWhisper(text, ms) {
    const el = $("#whisper");
    if (!el) return;
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(whisperTimer);
    whisperTimer = setTimeout(function () { el.classList.remove("show"); }, ms || 3800);
  }

  function starRain(n) {
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "rain-star";
      s.textContent = "✦";
      s.style.left = (Math.random() * 100).toFixed(2) + "vw";
      s.style.fontSize = (8 + Math.random() * 18).toFixed(1) + "px";
      s.style.animationDuration = (2.4 + Math.random() * 2.4).toFixed(2) + "s";
      s.style.animationDelay = (Math.random() * 0.9).toFixed(2) + "s";
      s.style.color = Math.random() < 0.4 ? "#63e6d5" : Math.random() < 0.6 ? "#f4c879" : "#ff7ea8";
      document.body.appendChild(s);
      setTimeout(function () { s.remove(); }, 6000);
    }
  }

  // ── modal ────────────────────────────────────────────────────
  let modalKind = "";
  function openModal(kind, html) {
    modalKind = kind;
    $("#modal-body").innerHTML = html;
    const m = $("#modal");
    m.classList.add("show");
    m.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
    setTimeout(function () {
      const inp = $(".wish-input", m);
      if (inp) inp.focus();
      else {
        const x = $(".modal-x", m);
        if (x) x.focus();
      }
    }, 120);
    window.AKASH_AUDIO.ui();
  }

  function closeModal() {
    modalKind = "";
    const m = $("#modal");
    m.classList.remove("show");
    m.setAttribute("aria-hidden", "true");
    document.body.classList.remove("locked");
  }

  function isModalOpen() { return $("#modal").classList.contains("show"); }

  function howToHTML() {
    return '<p class="m-kicker">' + T("how.kicker") + "</p><h3>" + T("how.title") + "</h3>" +
      '<div class="modal-rows">' +
      row("01", T("how.r1t"), T("how.r1p")) +
      row("02", T("how.r2t"), T("how.r2p")) +
      row("03", T("how.r3t"), T("how.r3p")) +
      row("04", T("how.r4t"), T("how.r4p")) +
      "</div>" +
      '<p style="font-family:var(--font-mono);font-size:10px;letter-spacing:.06em">' + T("how.note") + "</p>" +
      '<div class="modal-controls"><kbd>HOLD</kbd><span style="font-size:11px;color:#a59fba">bend</span><kbd>RELEASE</kbd><span style="font-size:11px;color:#a59fba">recharge</span><kbd>ESC</kbd><span style="font-size:11px;color:#a59fba">pause</span><kbd>R</kbd><span style="font-size:11px;color:#a59fba">restart</span></div>' +
      '<button class="btn btn-gold" data-close>' + T("how.cta") + "</button>";
  }

  function row(n, h, p) {
    return '<div class="modal-row"><span class="n">' + n + '</span><div><h4>' + h + "</h4><p>" + p + "</p></div></div>";
  }

  function creditsHTML() {
    return '<p class="m-kicker">' + T("credits.kicker") + '</p><h3>' + T("credits.title") + "</h3>" +
      "<p>" + T("credits.p1") + "</p>" +
      '<div class="modal-credit-list">' +
      "<div><span>" + T("credits.r1") + "</span><b>" + T("credits.v1") + "</b></div>" +
      "<div><span>" + T("credits.r2") + "</span><b>" + T("credits.v2") + "</b></div>" +
      "<div><span>" + T("credits.r3") + "</span><b>" + T("credits.v3") + "</b></div>" +
      "<div><span>" + T("credits.r4") + "</span><b>" + T("credits.v4") + "</b></div>" +
      "<div><span>" + T("credits.r5") + "</span><b>" + T("credits.v5") + "</b></div>" +
      "<div><span>" + T("credits.r6") + "</span><b>" + T("credits.v6") + "</b></div>" +
      "</div>" +
      '<p style="text-align:center;font-family:var(--font-display);font-style:italic;font-size:20px;color:#f6efe4;margin-top:26px">' + T("credits.p2") + "</p>" +
      '<p style="text-align:center;font-family:var(--font-mono);font-size:10px;letter-spacing:.14em;color:#8a849e">' +
      T("credits.om").replace("ॐ", '<button class="om-trigger" type="button" aria-label="ॐ">ॐ</button>') +
      "</p>";
  }

  function openHow() { openModal("how", howToHTML()); }
  function openCredits() { openModal("credits", creditsHTML()); }

  // ── secrets ──────────────────────────────────────────────────
  const SECRET_SIGIL = '<svg viewBox="0 0 24 24"><path d="M12 2.6 14.7 9.3 21.4 12 14.7 14.7 12 21.4 9.3 14.7 2.6 12 9.3 9.3Z"/></svg>';

  function secretName(id) {
    const s = window.AKASH_I18N.secrets().filter(function (x) { return x.id === id; })[0];
    return s ? s.name : id;
  }

  function secretHint(id) {
    const s = window.AKASH_I18N.secrets().filter(function (x) { return x.id === id; })[0];
    return s ? s.hint : "";
  }

  function renderSecrets() {
    const grid = $("#secrets-grid");
    if (!grid) return;
    const list = window.AKASH_I18N.secrets();
    grid.innerHTML = "";
    list.forEach(function (s, i) {
      const found = !!save.secrets[s.id];
      const card = document.createElement("article");
      card.className = "secret-card " + (found ? "found" : "locked");
      card.dataset.secret = s.id;
      card.innerHTML =
        '<span class="sc-num">' + String(i + 1).padStart(2, "0") + "</span>" +
        '<span class="sc-sigil">' + SECRET_SIGIL + "</span>" +
        '<h3 class="sc-name"></h3>' +
        '<p class="sc-hint"></p>';
      $(".sc-name", card).textContent = found ? s.name : "?????";
      $(".sc-hint", card).textContent = found ? s.hint : s.hint;
      if (found) {
        card.style.cursor = "pointer";
        card.addEventListener("click", function () { openSecret(s.id); });
      }
      grid.appendChild(card);
    });
    updateSecretCount();
  }

  function updateSecretCount() {
    const n = Object.keys(save.secrets).filter(function (k) { return save.secrets[k]; }).length;
    const found = $("#secret-found");
    const bar = $("#secret-bar");
    if (found) found.textContent = n;
    if (bar) bar.style.width = Math.round((n / 13) * 100) + "%";
  }

  function openSecret(id) {
    openModal("secret",
      '<p class="m-kicker">' + T("secrets.eyebrow") + "</p><h3>" + secretName(id) + "</h3>" +
      '<p style="font-family:var(--font-display);font-style:italic;font-size:19px;color:#f6efe4">' + secretHint(id) + "</p>" +
      '<p style="font-family:var(--font-mono);font-size:10px;letter-spacing:.12em;color:#8a849e">' + T("secret.foundNote") + "</p>");
  }

  function unlockSecret(id, quiet) {
    if (save.secrets[id]) return false;
    save.secrets[id] = true;

    if (id === "konami" && !save.unlocked.void) {
      save.unlocked.void = true;
      setTimeout(function () {
        toast(T("toast.unlock"), T("toast.void"));
        window.AKASH_BG.setVoid(true);
        setTimeout(function () { window.AKASH_BG.setVoid(activeMode === "void"); }, 7000);
      }, 700);
    }
    if (id === "spoken" && !save.unlocked.zen) {
      save.unlocked.zen = true;
      setTimeout(function () { toast(T("toast.unlock"), T("toast.zen")); }, 700);
    }
    if (id === "ninth" && !save.unlocked.ninth) {
      save.unlocked.ninth = true;
      setTimeout(function () { toast(T("toast.unlock"), T("toast.ninth")); }, 700);
    }

    persist();
    renderSecrets();
    updateModePills();
    buildDome();
    if (!quiet) {
      window.AKASH_AUDIO.secret();
      toast(T("toast.secret"), secretName(id), "long");
      starRain(12);
    }
    return true;
  }

  function unlockNinth() {
    unlockSecret("ninth");
  }

  // ── game HUD & overlays ──────────────────────────────────────
  const STAR_PATH = "M12 3 13.9 9.1 20 11 13.9 12.9 12 19 10.1 12.9 4 11 10.1 9.1Z";

  function renderHearts(hearts, max) {
    const el = $("#hearts");
    if (!el) return;
    el.innerHTML = "";
    if (max > 8) { el.style.display = "none"; return; }
    el.style.display = "flex";
    for (let i = 0; i < max; i++) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.classList.add("heart");
      if (i >= hearts) svg.classList.add("spent");
      if (i === 3) svg.classList.add("extra");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", STAR_PATH);
      svg.appendChild(path);
      el.appendChild(svg);
    }
  }

  function updateHudLevel(index, secret) {
    const lv = $("#hud-level");
    if (lv) lv.textContent = secret ? "✦" : String(index + 1).padStart(2, "0");
    updateHudLang();
  }

  function updateHudLang() {
    const n = $("#hud-name");
    if (!n) return;
    if (activeMode === "zen") { n.textContent = T("ov.zenT"); return; }
    n.textContent = LVL(currentIndex).name;
  }

  function updateMotes(c, t) {
    const m = $("#motes");
    const mt = $("#motes-total");
    if (m) m.textContent = c;
    if (mt) mt.textContent = " / " + t;
  }

  function updateEnergy(v) {
    const bar = $("#energy");
    const wrap = $("#energy-wrap");
    if (bar) bar.style.width = Math.max(0, Math.min(100, v)) + "%";
    if (wrap) wrap.classList.toggle("low", v < 26);
  }

  function updateTime(t) {
    const el = $("#timer");
    if (!el) return;
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    el.textContent = m + ":" + String(s).padStart(2, "0");
  }

  function starsHTML(rating) {
    let s = "";
    for (let i = 1; i <= 3; i++) s += '<span class="' + (i <= rating ? "" : "off") + '">✦</span>';
    return s;
  }

  function timeStr(t) {
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ":" + String(s).padStart(2, "0");
  }

  function paintOverlay(spec) {
    if (!spec) return;
    overlayBuilder = spec.builder || null;
    $("#ov-kicker").textContent = spec.kicker || "";
    $("#ov-title").textContent = spec.title || "";
    $("#ov-poem").textContent = spec.poem || "";
    $("#ov-hint").innerHTML = spec.hint || "";
    $("#ov-note").textContent = spec.note || "";
    const guideEl = $("#ov-guide");
    if (guideEl) {
      guideEl.innerHTML = "";
      (spec.guide || []).forEach(function (g) {
        const item = document.createElement("div");
        item.className = "guide-item";
        item.innerHTML = '<span class="guide-ico"></span><span><span class="guide-k"></span><span class="guide-d"></span></span>';
        $(".guide-ico", item).textContent = g.icon || "·";
        $(".guide-k", item).textContent = g.k;
        $(".guide-d", item).textContent = g.d;
        guideEl.appendChild(item);
      });
    }
    const sig = $("#ov-sigil");
    sig.classList.toggle("spin", !!spec.spin);

    const stats = $("#ov-stats");
    stats.innerHTML = "";
    if (spec.stats && spec.stats.length) {
      spec.stats.forEach(function (s) {
        const d = document.createElement("div");
        d.innerHTML = '<span class="k"></span><span class="v' + (s.gold ? " gold" : "") + '"></span>';
        $(".k", d).textContent = s.k;
        $(".v", d).textContent = s.v;
        stats.appendChild(d);
      });
    }
    if (spec.rating) {
      const r = document.createElement("div");
      r.className = "ov-rating";
      r.innerHTML = starsHTML(spec.rating);
      stats.appendChild(r);
    }

    const act = $("#ov-actions");
    act.innerHTML = "";
    (spec.actions || []).forEach(function (a) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn " + (a.kind === "gold" ? "btn-gold" : "btn-ghost");
      b.textContent = a.label;
      b.addEventListener("click", a.fn);
      act.appendChild(b);
    });
  }

  function showOverlay(spec) {
    paintOverlay(spec);
    const ov = $("#overlay");
    ov.classList.add("show");
    ov.dataset.state = "open";
    ov.setAttribute("aria-hidden", "false");
    overlayOpen = true;
  }

  function hideOverlay() {
    const ov = $("#overlay");
    ov.classList.remove("show");
    ov.dataset.state = "closed";
    ov.setAttribute("aria-hidden", "true");
    overlayOpen = false;
    overlayBuilder = null;
  }

  function guideItems(index) {
    if (!window.AKASH_GAME) return [];
    const data = window.AKASH_GAME.getLevelData(index);
    if (!data) return [];
    return window.AKASH_I18N.guide(data.features);
  }

  let guideFrom = null;

  function guideSpec() {
    const isZen = activeMode === "zen";
    return {
      builder: guideSpec,
      kicker: T("guide.title"),
      title: isZen ? T("ov.zenT") : LVL(currentIndex).name,
      poem: "",
      guide: guideItems(isZen ? 0 : currentIndex),
      hint: T("guide.hint"),
      actions: [{
        label: guideFrom === "paused" ? T("ov.back") : T("ov.resume"),
        kind: "gold",
        fn: closeGuide
      }]
    };
  }

  function openGuide() {
    if (!window.AKASH_GAME) return;
    const st = window.AKASH_GAME.getStatus();
    if (st !== "playing" && st !== "paused") return;
    guideFrom = st;
    if (st === "playing") window.AKASH_GAME.pause();
    window.AKASH_AUDIO.ui();
    showOverlay(guideSpec());
  }

  function closeGuide() {
    hideOverlay();
    if (guideFrom === "playing") window.AKASH_GAME.resume();
    else if (guideFrom === "paused") showOverlay(pauseSpec());
    guideFrom = null;
  }

  function introSpec(ev) {
    const isZen = ev.mode === "zen";
    const isVoid = ev.mode === "void";
    const meta = LVL(ev.index);
    const levelWord = ev.secret ? T("ov.nine") : T("ov.levelOf", { n: ev.index + 1 });
    return {
      builder: function () { return introSpec(ev); },
      kicker: isZen ? T("ov.zenK") : isVoid ? T("ov.voidK") : levelWord,
      title: isZen ? T("ov.zenT") : isVoid ? T("ov.voidT") : meta.name,
      poem: isZen ? T("ov.zenP") : isVoid ? T("ov.voidP") : meta.poem,
      hint: isZen ? "" : T("ov.startHint"),
      guide: isZen ? guideItems(0) : guideItems(ev.index),
      note: isZen ? "" : T("ov.meta", {
        s: window.AKASH_GAME.getLevelData(ev.index).par,
        n: window.AKASH_GAME.getLevelData(ev.index).motes.length
      }) + (isVoid ? " · " + T("ov.twoSparks") : ""),
      spin: true,
      actions: [{ label: T("ov.drift"), kind: "gold", fn: beginGame }]
    };
  }

  function completeSpec(ev) {
    const meta = LVL(ev.index);
    const st = window.AKASH_GAME.getState();
    return {
      builder: function () { return completeSpec(ev); },
      kicker: T("ov.doneK"),
      title: meta.name,
      poem: T("ov.doneP"),
      stats: [
        { k: T("stat.time"), v: timeStr(ev.time), gold: true },
        { k: T("stat.motes"), v: ev.motes + "/" + ev.total },
        { k: T("stat.sparks"), v: ev.perfect ? "✦✦✦" : String(st ? st.hearts : 0) }
      ],
      rating: ev.rating,
      hint: ev.perfect ? "<b>" + T("ov.perfect") + "</b>" : "",
      actions: [
        { label: T("ov.next"), kind: "gold", fn: function () { window.AKASH_GAME.next(); } },
        { label: T("ov.sky"), kind: "ghost", fn: seeSky }
      ]
    };
  }

  function finalSpec(ev) {
    const count = completedCount();
    let total = 0;
    Object.keys(save.completed).forEach(function (k) { total += save.completed[k].time || 0; });
    const secretCount = Object.keys(save.secrets).filter(function (k) { return save.secrets[k]; }).length;
    return {
      builder: function () { return finalSpec(ev); },
      kicker: T("ov.finalK"),
      title: T("ov.finalT"),
      poem: T("ov.finalP"),
      stats: [
        { k: T("stat.constellations"), v: count + "/12", gold: true },
        { k: T("stat.time"), v: timeStr(total) },
        { k: T("stat.secrets"), v: secretCount + "/13" }
      ],
      hint: save.unlocked.ninth ? "" : "<b>" + T("ninth.locked") + "</b>",
      actions: (save.unlocked.ninth && !save.ninthDone ? [
        { label: T("ov.nine"), kind: "gold", fn: function () { gotoLevel(NINTH_INDEX); } }
      ] : []).concat([
        { label: T("ov.sky"), kind: "gold", fn: seeSky },
        { label: T("ov.restart"), kind: "ghost", fn: function () { gotoLevel(0); } }
      ])
    };
  }

  function ninthSpec(ev) {
    const meta = LVL(NINTH_INDEX);
    return {
      builder: function () { return ninthSpec(ev); },
      kicker: T("ninth.kicker"),
      title: meta.name,
      poem: T("ov.finalP"),
      stats: [
        { k: T("stat.time"), v: timeStr(ev.time), gold: true },
        { k: T("stat.motes"), v: ev.motes + "/" + ev.total }
      ],
      rating: 3,
      hint: "<b>" + T("ov.perfect") + "</b>",
      actions: [
        { label: T("ov.sky"), kind: "gold", fn: seeSky },
        { label: T("ov.again"), kind: "ghost", fn: function () { gotoLevel(NINTH_INDEX); } }
      ]
    };
  }

  function pauseSpec() {
    return {
      builder: pauseSpec,
      kicker: T("ov.pauseK"),
      title: T("ov.pauseT"),
      poem: T("ov.pauseP"),
      stats: activeMode === "zen" ? [{ k: T("ov.zenScore"), v: String(zenGathered()), gold: true }] : [],
      actions: [
        { label: T("ov.resume"), kind: "gold", fn: resumeGame },
        { label: T("ov.restart"), kind: "ghost", fn: restartGame },
        { label: T(activeMode === "zen" ? "ov.zenQuit" : "ov.quit"), kind: "ghost", fn: quitGame }
      ]
    };
  }

  function failSpec(ev) {
    return {
      builder: function () { return failSpec(ev); },
      kicker: T("ov.failK"),
      title: T("ov.failT"),
      poem: T("ov.failP"),
      actions: [
        { label: T("ov.retry"), kind: "gold", fn: restartGame },
        { label: T("ov.quit"), kind: "ghost", fn: quitGame }
      ]
    };
  }

  function zenGathered() {
    const st = window.AKASH_GAME.getState();
    return st ? st.gathered : 0;
  }

  // ── game actions ─────────────────────────────────────────────
  function beginGame() {
    unlockAudio();
    hideOverlay();
    $("#hud").classList.add("on");
    $("#mode-pills").classList.add("on");
    window.AKASH_GAME.begin();
    window.AKASH_AUDIO.whoosh();
    if (activeMode !== "zen") {
      setTimeout(function () {
        if (window.AKASH_GAME.isPlaying()) showWhisper(T("whisper.hold"), 3400);
      }, 1200);
    }
  }

  function resumeGame() {
    hideOverlay();
    window.AKASH_GAME.resume();
  }

  function restartGame() {
    hideOverlay();
    window.AKASH_GAME.restart();
  }

  function quitGame() {
    hideOverlay();
    window.AKASH_GAME.quit();
    $("#hud").classList.remove("on");
    $("#mode-pills").classList.remove("on");
    $("#hud").classList.remove("zen");
    activeMode = "story";
    updateModePills();
    // leave the stage breathing with a waiting sky
    window.AKASH_GAME.startLevel(firstIncomplete(), { mode: "story" });
  }

  function seeSky() {
    hideOverlay();
    if (selectedConstellation === null) selectedConstellation = currentIndex;
    buildDome();
    selectConstellation(currentIndex, true);
    scrollToSection("#sky");
  }

  function gotoLevel(i, mode) {
    hideOverlay();
    activeMode = mode || "story";
    window.AKASH_GAME.setMode(activeMode);
    window.AKASH_BG.setVoid(activeMode === "void");
    updateModePills();
    window.AKASH_GAME.startLevel(i, { mode: activeMode });
    scrollToSection("#play");
  }

  function scrollToSection(sel) {
    const el = $(sel);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ── game events ──────────────────────────────────────────────
  function onGameEvent(ev) {
    switch (ev.type) {
      case "intro":
        currentIndex = ev.index;
        activeMode = ev.mode;
        window.AKASH_BG.setVoid(ev.mode === "void");
        updateModePills();
        $("#hud").classList.add("on");
        $("#mode-pills").classList.add("on");
        $("#hud").classList.toggle("zen", ev.mode === "zen");
        updateHudLevel(ev.index, ev.secret);
        updateMotes(0, ev.mode === "zen" ? "∞" : window.AKASH_GAME.getLevelData(ev.index).motes.length);
        updateEnergy(100);
        updateTime(0);
        showOverlay(introSpec(ev));
        break;

      case "playing":
        hideOverlay();
        $("#hud").classList.add("on");
        $("#mode-pills").classList.add("on");
        break;

      case "motes":
        updateMotes(ev.c, ev.t);
        break;

      case "hearts":
        renderHearts(ev.hearts, ev.max);
        break;

      case "energy":
        updateEnergy(ev.v);
        break;

      case "time":
        updateTime(ev.t);
        break;

      case "gate":
        showWhisper(T("whisper.gate"), 4000);
        break;

      case "lockedPortal":
        showWhisper(T("whisper.locked"), 3200);
        break;

      case "quiet":
        unlockSecret("quiet");
        showWhisper(T("whisper.quiet"), 5200);
        break;

      case "perfect":
        unlockSecret("untouched");
        break;

      case "complete":
        saveLevel(ev);
        if (ev.index === NINTH_INDEX) {
          save.ninthDone = true;
          persist();
          showOverlay(ninthSpec(ev));
        } else if (ev.index === STORY_COUNT - 1 && ev.mode === "story") {
          unlockSecret("whole");
          showOverlay(finalSpec(ev));
        } else {
          showOverlay(completeSpec(ev));
        }
        buildDome();
        break;

      case "fail":
        showOverlay(failSpec(ev));
        break;

      case "paused":
        showOverlay(pauseSpec());
        break;

      case "zenwave":
        showWhisper(T("whisper.zen"), 2600);
        break;

      case "closed":
        hideOverlay();
        $("#hud").classList.remove("on");
        $("#mode-pills").classList.remove("on");
        break;
    }
  }

  function saveLevel(ev) {
    const data = window.AKASH_GAME.getLevelData(ev.index);
    if (!data) return;
    const id = data.id;
    const prev = save.completed[id];
    const rec = {
      time: ev.time, motes: ev.motes, total: ev.total,
      rating: ev.rating, perfect: ev.perfect, secret: !!ev.secret
    };
    if (!prev || rec.rating > prev.rating || (rec.rating === prev.rating && rec.time < prev.time)) {
      save.completed[id] = rec;
    } else {
      save.completed[id] = Object.assign({}, prev, { motes: rec.motes, total: rec.total, perfect: prev.perfect || rec.perfect });
    }
    persist();
    if (completedCount() === STORY_COUNT) unlockSecret("whole");
  }

  // ── dome ─────────────────────────────────────────────────────
  const SLOTS = [
    { x: 0.17, y: 0.23, s: 0.20, rot: 0.35 },
    { x: 0.39, y: 0.14, s: 0.17, rot: -0.4 },
    { x: 0.62, y: 0.20, s: 0.18, rot: 0.7 },
    { x: 0.83, y: 0.33, s: 0.17, rot: -0.2 },
    { x: 0.79, y: 0.55, s: 0.19, rot: 0.5 },
    { x: 0.56, y: 0.45, s: 0.18, rot: 0 },
    { x: 0.33, y: 0.43, s: 0.18, rot: -0.6 },
    { x: 0.15, y: 0.62, s: 0.18, rot: 0.3 },
    { x: 0.35, y: 0.78, s: 0.19, rot: -0.3 },
    { x: 0.67, y: 0.76, s: 0.19, rot: 0.4 },
    { x: 0.50, y: 0.29, s: 0.17, rot: 0.2 },
    { x: 0.18, y: 0.44, s: 0.18, rot: -0.45 },
    { x: 0.82, y: 0.44, s: 0.18, rot: 0.8 }
  ];

  const HIDDEN_POS = [
    [0.71, 0.10], [0.21, 0.33], [0.91, 0.56], [0.07, 0.83], [0.49, 0.63]
  ];

  function buildDome() {
    const dome = $("#dome");
    if (!dome) return;
    const w = dome.clientWidth || 600;
    const h = dome.clientHeight || 400;
    const ar = h / w;

    const oldSvg = $("#sky-svg");
    if (oldSvg) oldSvg.remove();
    $$(".sky-star", dome).forEach(function (el) { el.remove(); });

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("id", "sky-svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    dome.appendChild(svg);

    let anyDone = false;
    const levels = window.AKASH_GAME.levels;

    for (let i = 0; i < levels.length; i++) {
      const lv = levels[i];
      const unlocked = i !== NINTH_INDEX || save.unlocked.ninth;
      if (!unlocked) continue;
      const rec = save.completed[lv.id];
      if (rec) anyDone = true;
      const slot = SLOTS[i];
      const pts = lv.motes;
      let minx = 1, maxx = 0, miny = 1, maxy = 0;
      pts.forEach(function (p) {
        minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]);
        miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]);
      });
      const cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
      const span = Math.max(maxx - minx, maxy - miny) || 0.4;
      const cos = Math.cos(slot.rot), sin = Math.sin(slot.rot);

      const mapped = pts.map(function (p) {
        const nx = (p[0] - cx) / span;
        const ny = (p[1] - cy) / span;
        return {
          x: (slot.x + (nx * cos - ny * sin) * slot.s * ar) * 100,
          y: (slot.y + (nx * sin + ny * cos) * slot.s) * 100
        };
      });

      let d = "";
      mapped.forEach(function (p, k) {
        d += (k === 0 ? "M" : "L") + p.x.toFixed(2) + " " + p.y.toFixed(2) + " ";
      });
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      path.setAttribute("class", "sky-line " + (rec ? "done" : "faint"));
      if (i === NINTH_INDEX) path.classList.add("ninth");
      svg.appendChild(path);

      mapped.forEach(function (p, k) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sky-star " + (rec ? "done" : "faint") + (i === NINTH_INDEX ? " ninth" : "");
        b.style.left = p.x.toFixed(2) + "%";
        b.style.top = p.y.toFixed(2) + "%";
        b.setAttribute("aria-label", (rec ? lv.id : "Unwritten") + " star");
        b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + STAR_PATH + '"/></svg><span class="star-name"></span>';
        $(".star-name", b).textContent = LVL(i).name;
        b.addEventListener("click", function () { selectConstellation(i); });
        dome.appendChild(b);
      });
    }

    // the five stars that do not belong
    if (!save.unlocked.ninth) {
      HIDDEN_POS.forEach(function (pos, idx) {
        const isFound = save.hiddenFound.indexOf(idx) >= 0;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sky-star hidden-star" + (isFound ? " found" : "");
        b.style.left = pos[0] * 100 + "%";
        b.style.top = pos[1] * 100 + "%";
        b.setAttribute("aria-label", "A star that does not belong");
        b.dataset.hidden = idx;
        b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + STAR_PATH + '"/></svg>';
        b.addEventListener("click", function () { tapHiddenStar(idx); });
        dome.appendChild(b);
      });
    }

    const written = completedCount() + (save.ninthDone ? 1 : 0);
    const empty = $("#dome-empty");
    if (empty) empty.classList.toggle("hide", anyDone);
    const label = $("#dome-label");
    if (label) label.textContent = T("hud.sky") + " · " + written + " / 13";

    const skyCount = $("#sky-count");
    if (skyCount) skyCount.textContent = written;
    const skyBar = $("#sky-bar");
    if (skyBar) skyBar.style.width = Math.round((written / 13) * 100) + "%";

    if (selectedConstellation === null && anyDone) {
      const first = levels.findIndex(function (lv2) { return !!save.completed[lv2.id]; });
      if (first >= 0) selectConstellation(first, true);
    }
  }

  function tapHiddenStar(idx) {
    if (save.unlocked.ninth) return;
    if (save.hiddenFound.indexOf(idx) >= 0) {
      window.AKASH_AUDIO.ui();
      return;
    }
    save.hiddenFound.push(idx);
    persist();
    window.AKASH_AUDIO.chime();
    starRain(8);
    if (save.hiddenFound.length >= 5) {
      unlockNinth();
      starRain(30);
      showWhisper(T("ninth.title") + " — " + T("ninth.kicker"), 4200);
    } else {
      showWhisper(save.hiddenFound.length + " / 5", 1600);
    }
    buildDome();
  }

  function selectConstellation(i, silent) {
    selectedConstellation = i;
    const lv = window.AKASH_GAME.levels[i];
    const rec = save.completed[lv.id];
    const name = LVL(i).name;
    const poem = LVL(i).poem;
    $("#sky-name").textContent = name;
    $("#sky-poem").textContent = poem;

    const meta = $("#sky-meta");
    meta.innerHTML = "";

    if (rec) {
      meta.innerHTML =
        "<span>" + T("sky.rating") + " <b>" + starsHTML(rec.rating) + "</b></span>" +
        "<span>" + T("sky.time") + " <b>" + timeStr(rec.time) + "</b></span>" +
        "<span>" + T("sky.motes") + " <b>" + rec.motes + "/" + rec.total + "</b></span>";
    } else if (i === NINTH_INDEX) {
      meta.innerHTML = "<span>" + T("sky.locked") + "</span>";
    } else {
      meta.innerHTML = "<span>" + T("sky.locked") + "</span>";
    }

    let replay = $("#sky-replay");
    if (!replay) {
      replay = document.createElement("button");
      replay.type = "button";
      replay.id = "sky-replay";
      replay.className = "link-btn";
      const panel = $("#sky-panel");
      const prog = $(".sky-progress", panel);
      panel.insertBefore(replay, prog);
    }
    replay.textContent = rec ? T("ov.drift") + " ✦" : (i === NINTH_INDEX && save.unlocked.ninth ? T("ov.nine") + " ✦" : T("ov.drift") + " ✦");
    replay.onclick = function () { gotoLevel(i, "story"); };
    replay.style.display = (rec || (i === NINTH_INDEX && save.unlocked.ninth)) ? "inline-block" : "none";

    if (!silent) window.AKASH_AUDIO.ui();
  }

  // ── mode pills ───────────────────────────────────────────────
  function updateModePills() {
    $$("#mode-pills .pill").forEach(function (b) {
      const m = b.getAttribute("data-mode");
      const locked = (m === "zen" && !save.unlocked.zen) || (m === "void" && !save.unlocked.void);
      b.classList.toggle("locked", locked);
      b.classList.toggle("unlocked", !locked);
      b.classList.toggle("on", activeMode === m);
    });
  }

  function setMode(m) {
    if (m === "zen" && !save.unlocked.zen) {
      toast(T("toast.unlock"), T("mode.locked"));
      return;
    }
    if (m === "void" && !save.unlocked.void) {
      toast(T("toast.unlock"), T("mode.locked"));
      return;
    }
    activeMode = m;
    updateModePills();
    window.AKASH_GAME.setMode(m);
    window.AKASH_BG.setVoid(m === "void");
    if (m === "zen") {
      window.AKASH_GAME.startZen();
    } else if (m === "void") {
      window.AKASH_GAME.startLevel(0, { mode: "void" });
    } else {
      window.AKASH_GAME.startLevel(firstIncomplete(), { mode: "story" });
    }
    scrollToSection("#play");
  }

  function firstIncomplete() {
    const levels = window.AKASH_GAME.levels;
    for (let i = 0; i < STORY_COUNT; i++) {
      if (!save.completed[levels[i].id]) return i;
    }
    return 0;
  }

  // ── wish ─────────────────────────────────────────────────────
  function onWishCaught() {
    if (save.wish) {
      openModal("wish",
        '<p class="m-kicker">' + T("wish.kicker") + '</p><h3>' + T("wish.title") + "</h3>" +
        '<p style="font-family:var(--font-display);font-style:italic;font-size:20px;color:#f6efe4">“' + escapeHTML(save.wish) + '”</p>' +
        "<p>" + T("wish.already") + "</p>");
      window.AKASH_AUDIO.chime();
      return;
    }
    openWishModal();
  }

  function openWishModal() {
    openModal("wish",
      '<p class="m-kicker">' + T("wish.kicker") + '</p><h3>' + T("wish.title") + "</h3>" +
      "<p>" + T("wish.p1") + "</p>" +
      '<input class="wish-input" id="wish-input" maxlength="90" placeholder="' + T("wish.ph") + '" autocomplete="off">' +
      '<button class="btn btn-gold" id="wish-send">' + T("wish.cta") + "</button>");

    const send = $("#wish-send");
    if (send) send.addEventListener("click", sendWish);
    const inp = $("#wish-input");
    if (inp) inp.addEventListener("keydown", function (e) { if (e.key === "Enter") sendWish(); });
  }

  function sendWish() {
    const inp = $("#wish-input");
    const val = (inp && inp.value.trim()) || T("wish.ph");
    save.wish = val.slice(0, 90);
    persist();
    unlockSecret("wish");
    unlockNinth();
    window.AKASH_GAME.setBonusHeart(true);
    // a run that is already in flight gets the spark right now
    if (window.AKASH_GAME.getStatus() === "playing") window.AKASH_GAME.grantSpark();
    window.AKASH_AUDIO.wish();
    starRain(34);
    const st = window.AKASH_GAME.getState();
    if (st && window.AKASH_GAME.getStatus() === "intro") {
      window.AKASH_GAME.startLevel(currentIndex, { mode: activeMode });
    }
    $("#modal-body").innerHTML =
      '<p class="m-kicker">' + T("wish.kicker") + '</p><h3>' + T("wish.thanks") + "</h3>" +
      '<p style="font-family:var(--font-display);font-style:italic;font-size:22px;color:#f4c879;text-align:center">“' + escapeHTML(save.wish) + '”</p>' +
      "<p>" + T("wish.thanks2") + "</p>" +
      '<button class="btn btn-gold" data-close>' + T("wish.continue") + "</button>";
    updateModePills();
    buildDome();
  }

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ── hints ────────────────────────────────────────────────────
  function openHints() {
    const locked = window.AKASH_I18N.secrets().filter(function (s) { return !save.secrets[s.id]; });
    if (!locked.length) {
      openModal("hints", '<p class="m-kicker">' + T("hint.kicker") + '</p><h3>' + T("hint.title") + "</h3><p>" + T("hint.none") + "</p>");
      return;
    }
    const pick = locked.sort(function () { return Math.random() - 0.5; }).slice(0, 3);
    let html = '<p class="m-kicker">' + T("hint.kicker") + '</p><h3>' + T("hint.title") + "</h3><p>" + T("hint.p") + "</p><div class='modal-rows'>";
    pick.forEach(function (s) {
      html += '<div class="modal-row"><span class="n">✦</span><div><h4>' + s.name + "</h4><p>" + s.hint + "</p></div></div>";
    });
    html += "</div>";
    openModal("hints", html);
    window.AKASH_AUDIO.chime();
  }

  // ── reset ────────────────────────────────────────────────────
  function openReset() {
    openModal("reset",
      '<p class="m-kicker">' + T("sky.eyebrow") + '</p><h3>' + T("sky.reset") + "</h3>" +
      "<p>" + T("reset.body") + "</p>" +
      '<div class="ov-actions" style="margin-top:24px">' +
      '<button class="btn btn-gold" id="reset-yes">' + T("sky.reset") + "</button>" +
      '<button class="btn btn-ghost" data-close>' + T("ov.back") + "</button></div>");
    const yes = $("#reset-yes");
    if (yes) yes.addEventListener("click", function () {
      save.completed = {};
      save.ninthDone = false;
      persist();
      selectedConstellation = null;
      closeModal();
      buildDome();
      selectConstellation(0, true);
      toast(T("toast.secret"), T("toast.reset"));
      window.AKASH_AUDIO.whoosh();
      $("#hud-level").textContent = "01";
      $("#hud-name").textContent = LVL(0).name;
    });
  }

  // ── easter egg keys ──────────────────────────────────────────
  const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];
  let keyBuf = [];
  let wordBuf = "";
  let brandTaps = 0;
  let footerTaps = 0;
  let brandTimer = 0;

  function onKeyDown(e) {
    lastActivity = Date.now();
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

    const k = e.key.toLowerCase();
    keyBuf.push(k);
    if (keyBuf.length > 12) keyBuf.shift();
    // detect the spell even when other keys came before it
    if (keyBuf.length >= KONAMI.length &&
        keyBuf.slice(-KONAMI.length).join(",") === KONAMI.join(",")) {
      keyBuf = [];
      if (unlockSecret("konami")) {
        document.body.classList.add("void-flash");
        setTimeout(function () { document.body.classList.remove("void-flash"); }, 900);
      }
    }

    if (/^[a-z]$/.test(k)) {
      wordBuf = (wordBuf + k).slice(-24);
      if (wordBuf.endsWith("akash")) unlockSecret("spoken");
      if (wordBuf.endsWith("rainbow")) {
        if (unlockSecret("rainbow")) applyRainbow();
      }
      if (wordBuf.endsWith("om") && modalKind === "credits") unlockSecret("om");
    }

    if (e.key === "Escape") {
      if (guideFrom !== null) { closeGuide(); return; }
      if (!document.fullscreenElement && document.body.classList.contains("stage-fs")) {
        document.body.classList.remove("stage-fs");
        const fb = $("#fs-btn");
        if (fb) fb.classList.remove("is-on");
        window.dispatchEvent(new Event("resize"));
        return;
      }
      const mp = $("#mix-panel");
      if (mp && mp.classList.contains("show")) {
        mp.classList.remove("show");
        mp.setAttribute("aria-hidden", "true");
        const mb = $("#mix-btn");
        if (mb) mb.setAttribute("aria-expanded", "false");
        return;
      }
      if (isModalOpen()) closeModal();
      else if (window.AKASH_GAME.isPlaying()) window.AKASH_GAME.pause();
      else if (window.AKASH_GAME.getStatus() === "paused") resumeGame();
    }
    if ((e.key === "r" || e.key === "R") && !isModalOpen()) {
      if (window.AKASH_GAME.getStatus() === "playing" || window.AKASH_GAME.getStatus() === "paused") {
        window.AKASH_AUDIO.whoosh();
        restartGame();
      }
    }
    if ((e.key === "f" || e.key === "F") && !isModalOpen()) {
      const fb = $("#fs-btn");
      if (fb && (window.AKASH_GAME.isPlaying() || window.AKASH_GAME.getStatus() === "paused")) {
        fb.click();
      }
    }
    if (e.key === "m" || e.key === "M") {
      if (!isModalOpen()) toggleSound();
    }
  }

  function applyRainbow() {
    rainbow = true;
    document.body.classList.add("rainbow");
    window.AKASH_GAME.setRainbow(true);
    starRain(26);
    showWhisper(T("toast.rainbow"), 3200);
  }

  // ── modal content bindings ───────────────────────────────────
  function bindModal() {
    const m = $("#modal");
    // one delegated handler so buttons created later still work
    m.addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) {
        closeModal();
        return;
      }
      if (e.target.closest(".om-trigger")) {
        unlockSecret("om");
        starRain(40);
        window.AKASH_AUDIO.chime();
      }
    });
  }

  // ── explore ──────────────────────────────────────────────────
  function bindExplore() {
    const nodes = $$(".orbit-node");
    nodes.forEach(function (node) {
      const key = node.getAttribute("data-explore");
      const idx = ["play", "sky", "secrets", "sound", "lang", "modes"].indexOf(key);
      function read() {
        const readout = $("#explore-readout");
        if (readout && idx >= 0) {
          readout.textContent = T("explore.d" + (idx + 1));
          readout.style.opacity = "1";
        }
        nodes.forEach(function (n) { n.classList.toggle("active", n === node); });
      }
      node.addEventListener("mouseenter", read);
      node.addEventListener("focus", read);
      function act() {
        read();
        window.AKASH_AUDIO.ui();
        if (key === "play") scrollToSection("#play");
        else if (key === "sky") scrollToSection("#sky");
        else if (key === "secrets") scrollToSection("#secrets");
        else if (key === "sound") toggleSound();
        else if (key === "lang") cycleLang();
        else if (key === "modes") {
          scrollToSection("#play");
          const pills = $("#mode-pills");
          if (pills) {
            pills.style.transition = "filter .3s";
            pills.style.filter = "brightness(1.8)";
            setTimeout(function () { pills.style.filter = ""; }, 600);
          }
        }
      }
      node.addEventListener("click", act);
      node.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); }
      });
    });
  }

  // ── nav / reveal / cursor ────────────────────────────────────
  function initNav() {
    const nav = $("#nav");
    const links = $$("#nav-links a");
    const spy = function () {
      if (window.scrollY > 20) nav.classList.add("scrolled");
      else nav.classList.remove("scrolled");

      let active = "home";
      const mid = window.innerHeight * 0.38;
      SECTION_IDS.forEach(function (id) {
        const el = document.getElementById(id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) active = id;
        else if (r.top <= mid && r.height + r.top > mid) active = id;
      });
      links.forEach(function (a) {
        a.classList.toggle("active", a.getAttribute("data-nav") === active);
      });
    };
    window.addEventListener("scroll", spy, { passive: true });
    spy();

    const menu = $("#menu-btn");
    const navLinks = $("#nav-links");
    if (menu) {
      menu.addEventListener("click", function () {
        const open = navLinks.classList.toggle("open");
        menu.setAttribute("aria-expanded", open ? "true" : "false");
      });
      links.forEach(function (a) {
        a.addEventListener("click", function () {
          navLinks.classList.remove("open");
          menu.setAttribute("aria-expanded", "false");
        });
      });
    }

    const cue = $("#scroll-cue");
    if (cue) cue.addEventListener("click", function () { scrollToSection("#play"); });

    const full = $("#full-btn");
    if (full) full.addEventListener("click", function () {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(function () {});
      } else {
        document.exitFullscreen && document.exitFullscreen();
      }
    });
  }

  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  function initCursor() {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const cursor = $("#cursor");
    const fx = $("#cursor-fx");
    if (!cursor || !fx) return;
    const ctx2d = fx.getContext("2d");
    if (!ctx2d) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let vw = 0, vh = 0, dpr = 1;
    let x = -100, y = -100;
    let live = false, hot = false;
    let lastT = 0;

    function sizeFx() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth; vh = window.innerHeight;
      fx.width = Math.round(vw * dpr);
      fx.height = Math.round(vh * dpr);
      fx.style.width = vw + "px";
      fx.style.height = vh + "px";
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    sizeFx();

    // soft glows, pre-rendered once per colour
    function makeSprite(rgb) {
      const s = document.createElement("canvas");
      s.width = s.height = 32;
      const c = s.getContext("2d");
      const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, "rgba(" + rgb + ",1)");
      g.addColorStop(0.34, "rgba(" + rgb + ",0.55)");
      g.addColorStop(1, "rgba(" + rgb + ",0)");
      c.fillStyle = g;
      c.beginPath(); c.arc(16, 16, 16, 0, TAU); c.fill();
      return s;
    }
    const sprites = [
      makeSprite("255,214,150"),
      makeSprite("120,235,220"),
      makeSprite("170,150,255"),
      makeSprite("255,255,255")
    ];

    const COUNT = reduceMotion ? 0 : 44;
    const parts = [];
    function resetPart(p, initial) {
      p.a = Math.random() * TAU;
      p.r = initial ? 22 + Math.random() * 132 : 96 + Math.random() * 84;
      p.spin = 1.0 + Math.random() * 1.7;
      p.fall = 24 + Math.random() * 34;
      p.size = 1.2 + Math.random() * 2.1;
      p.s = sprites[Math.random() < 0.13 ? 3 : Math.random() < 0.5 ? 0 : Math.random() < 0.5 ? 1 : 2];
      p.alpha = 0.35 + Math.random() * 0.5;
    }
    for (let i = 0; i < COUNT; i++) { const p = {}; resetPart(p, true); parts.push(p); }

    const bursts = [];

    function draw(now) {
      requestAnimationFrame(draw);
      if (now - lastT < 22) return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (!live) return;
      ctx2d.clearRect(0, 0, vw, vh);

      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.a += p.spin * dt;
        p.r -= p.fall * dt * (0.45 + 78 / Math.max(24, p.r));
        if (p.r < 9) { resetPart(p, false); continue; }
        const crush = Math.max(0, 1 - p.r / 120);
        const sx = x + Math.cos(p.a) * p.r;
        const sy = y + Math.sin(p.a) * p.r * (0.60 + 0.26 * crush);
        const s = p.size * (0.55 + crush * 1.25) * 4;
        ctx2d.globalAlpha = p.alpha * (0.18 + crush * 1.0);
        ctx2d.drawImage(p.s, sx - s, sy - s, s * 2, s * 2);
      }
      ctx2d.globalAlpha = 1;

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.t += dt;
        const k = b.t / 0.55;
        if (k >= 1) { bursts.splice(i, 1); continue; }
        ctx2d.globalAlpha = (1 - k) * 0.5;
        ctx2d.strokeStyle = "rgba(255,190,110,1)";
        ctx2d.lineWidth = 1;
        ctx2d.beginPath();
        ctx2d.arc(b.x, b.y, 9 + k * 58, 0, TAU);
        ctx2d.stroke();
      }
      ctx2d.globalAlpha = 1;
    }
    requestAnimationFrame(draw);

    let started = false;
    window.addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY;
      cursor.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      cursor.classList.add("on");
      if (!started) {
        started = true;
        live = true;
        document.body.classList.add("custom-cursor", "cursor-live");
      }
      const field = e.target.closest && e.target.closest("input, select, textarea");
      document.body.classList.toggle("cursor-native", !!field);
      const h = e.target.closest && e.target.closest("a,button,.orbit-node,.sky-star,kbd,.pill");
      if (!!h !== hot) { hot = !!h; cursor.classList.toggle("hot", hot); }
    }, { passive: true });

    window.addEventListener("pointerdown", function (e) {
      cursor.classList.add("press");
      bursts.push({ x: e.clientX, y: e.clientY, t: 0 });
      if (!reduceMotion) {
        for (let i = 0; i < 7; i++) {
          const p = {};
          resetPart(p, true);
          p.r = 12 + Math.random() * 18;
          parts.push(p);
        }
        while (parts.length > COUNT + 30) parts.shift();
      }
    });
    window.addEventListener("pointerup", function () { cursor.classList.remove("press"); });
    document.addEventListener("mouseleave", function () {
      cursor.classList.remove("on");
      live = false;
      ctx2d.clearRect(0, 0, vw, vh);
    });
    document.addEventListener("pointerenter", function () { live = started; });
    window.addEventListener("blur", function () { cursor.classList.remove("press"); });
    window.addEventListener("resize", sizeFx);
  }

  // ── sky / dome resize ────────────────────────────────────────
  function initResizeHooks() {
    let t = 0;
    window.addEventListener("resize", function () {
      clearTimeout(t);
      t = setTimeout(function () {
        buildDome();
      }, 240);
    });
  }

  // ── misc bindings ────────────────────────────────────────────
  function bindUI() {
    $("#sound-btn").addEventListener("click", toggleSound);

    const mixBtn = $("#mix-btn");
    const mixPanel = $("#mix-panel");
    function setMixOpen(open) {
      if (!mixPanel || !mixBtn) return;
      mixPanel.classList.toggle("show", open);
      mixPanel.setAttribute("aria-hidden", open ? "false" : "true");
      mixBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    if (mixBtn && mixPanel) {
      mixBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        unlockAudio();
        setMixOpen(!mixPanel.classList.contains("show"));
      });
      mixPanel.addEventListener("click", function (e) { e.stopPropagation(); });
      document.addEventListener("click", function (e) {
        if (!mixPanel.classList.contains("show")) return;
        if (e.target.closest("#mix-panel") || e.target.closest("#mix-btn")) return;
        setMixOpen(false);
      });
      $$("#mix-panel [data-mix]").forEach(function (b) {
        b.addEventListener("click", function () {
          const k = b.getAttribute("data-mix");
          if (k === "master") toggleSound();
          else if (k === "music") toggleMusic();
          else if (k === "sfx") toggleSfx();
        });
      });
      $$("#mix-panel input[type=range]").forEach(function (r) {
        r.addEventListener("input", function () {
          unlockAudio();
          if (r.getAttribute("data-vol") === "music") setMusicVolume(Number(r.value));
          else setSfxVolume(Number(r.value));
        });
      });
    }

    const musicBtn = $("#music-btn");
    if (musicBtn) musicBtn.addEventListener("click", toggleMusic);

    $("#lang").addEventListener("click", function (e) {
      const b = e.target.closest("button[data-lang]");
      if (b) setLang(b.getAttribute("data-lang"));
    });

    const menuLang = $("#menu-lang");
    if (menuLang) menuLang.addEventListener("click", function (e) {
      const b = e.target.closest("button[data-lang]");
      if (!b) return;
      setLang(b.getAttribute("data-lang"));
      const navLinks = $("#nav-links"), menu = $("#menu-btn");
      if (navLinks) navLinks.classList.remove("open");
      if (menu) menu.setAttribute("aria-expanded", "false");
    });

    $$("[data-open]").forEach(function (b) {
      b.addEventListener("click", function () {
        const what = b.getAttribute("data-open");
        if (what === "how") openHow();
        else if (what === "credits") openCredits();
      });
    });

    $("#pause-btn").addEventListener("click", function () {
      if (window.AKASH_GAME.isPlaying()) window.AKASH_GAME.pause();
    });

    const guideBtn = $("#guide-btn");
    if (guideBtn) guideBtn.addEventListener("click", openGuide);

    const fsBtn = $("#fs-btn");
    const stageEl = $("#stage");
    function syncFs() {
      const on = !!document.fullscreenElement;
      document.body.classList.toggle("stage-fs", on);
      if (fsBtn) {
        fsBtn.classList.toggle("is-on", on);
        fsBtn.setAttribute("aria-label", on ? "Exit fullscreen" : "Fullscreen");
      }
      if (stageEl) stageEl.classList.toggle("is-fs", on);
      setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 60);
    }
    if (fsBtn && stageEl) {
      fsBtn.addEventListener("click", function () {
        window.AKASH_AUDIO.ui();
        if (!document.fullscreenElement) {
          const req = stageEl.requestFullscreen || stageEl.webkitRequestFullscreen;
          if (req) {
            try { req.call(stageEl).catch(function () {}); } catch (err) {}
          } else {
            document.body.classList.add("stage-fs");
            fsBtn.classList.add("is-on");
            setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 60);
          }
        } else if (document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        } else {
          document.body.classList.remove("stage-fs");
          fsBtn.classList.remove("is-on");
        }
      });
      document.addEventListener("fullscreenchange", syncFs);
    }

    $$("#mode-pills .pill").forEach(function (b) {
      b.addEventListener("click", function () {
        setMode(b.getAttribute("data-mode"));
        window.AKASH_AUDIO.ui();
      });
    });

    $("#hints-btn").addEventListener("click", openHints);
    $("#sky-reset").addEventListener("click", openReset);

    // brand star: seven quiet taps
    const brand = $("#brand-star");
    if (brand) {
      brand.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        brandTaps++;
        brand.style.transform = "scale(1.4) rotate(45deg)";
        setTimeout(function () { brand.style.transform = ""; }, 180);
        window.AKASH_AUDIO.ui();
        clearTimeout(brandTimer);
        brandTimer = setTimeout(function () { brandTaps = 0; }, 2600);
        if (brandTaps >= 7) {
          brandTaps = 0;
          unlockSecret("weaver");
          openModal("weaver",
            '<p class="m-kicker">' + T("weaver.kicker") + '</p><h3>' + T("weaver.title") + "</h3>" +
            '<div class="big-secret" style="font-size:52px">✦</div>' +
            "<p>" + T("weaver.p1") + "</p><p>" + T("weaver.p2") + "</p>" +
            '<p style="font-family:var(--font-mono);font-size:10px;letter-spacing:.12em;color:#63e6d5;text-align:center">' + T("weaver.secret") + "</p>" +
            '<button class="btn btn-gold" data-close>' + T("ov.back") + "</button>");
          window.AKASH_AUDIO.secret();
          starRain(24);
        }
      });
    }

    // footer star: three taps
    const fs = $("#footer-star");
    if (fs) {
      fs.addEventListener("click", function () {
        footerTaps++;
        window.AKASH_AUDIO.ui();
        setTimeout(function () { footerTaps = 0; }, 2800);
        if (footerTaps >= 3) {
          footerTaps = 0;
          unlockSecret("foundation");
          toast(T("toast.secret"), T("footer.note"), "long");
        }
      });
    }

    // mobile rainbow
    document.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches.length === 3) {
        if (unlockSecret("rainbow")) applyRainbow();
      }
    }, { passive: true });

    // page idle
    ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"].forEach(function (evt) {
      window.addEventListener(evt, function () { lastActivity = Date.now(); }, { passive: true });
    });
    setInterval(function () {
      if (Date.now() - lastActivity > 82000 && !save.secrets.quiet) {
        lastActivity = Date.now();
        unlockSecret("quiet");
        showWhisper(T("whisper.idle"), 5000);
      }
    }, 6000);
  }

  // ── boot ─────────────────────────────────────────────────────
  function boot() {
    document.documentElement.setAttribute("data-lang", save.lang);
    applyI18n();
    applyMuteUI();
    applyMixUI();

    window.AKASH_BG.init();

    heroCtl = window.AKASH_BG.hero($("#hero-canvas"));
    heroCtl.onWish(onWishCaught);

    domeCtl = window.AKASH_BG.dome($("#dome-canvas"));

    // the fleet passes, rarely. touching one wakes it.
    if (window.AKASH_BG.onShip) {
      window.AKASH_BG.onShip(function () {
        window.AKASH_AUDIO.warp();
        if (unlockSecret("fleet")) {
          starRain(18);
          showWhisper(T("whisper.fleet"), 5600);
        } else {
          showWhisper(T("whisper.fleet"), 4200);
        }
      });
    }

    // game
    window.AKASH_GAME.init($("#game-canvas"));
    window.AKASH_GAME.setAudio(window.AKASH_AUDIO);
    window.AKASH_GAME.setBonusHeart(!!save.wish);
    rainbow = !!save.secrets.rainbow;
    document.body.classList.toggle("rainbow", rainbow);
    window.AKASH_GAME.setRainbow(rainbow);
    window.AKASH_GAME.on(onGameEvent);

    renderSecrets();
    updateSecretCount();
    updateModePills();
    buildDome();
    selectConstellation(firstIncomplete(), true);

    bindUI();
    bindModal();
    bindExplore();
    initNav();
    initReveal();
    initCursor();
    initResizeHooks();
    window.addEventListener("keydown", onKeyDown);

    // the first touch wakes the score
    ["pointerdown", "touchstart", "keydown"].forEach(function (evt) {
      window.addEventListener(evt, unlockAudio, { once: true, passive: true });
    });

    // first level, quietly prepared
    currentIndex = firstIncomplete();
    activeMode = "story";
    window.AKASH_GAME.startLevel(currentIndex, { mode: "story" });

    // open the gates that were already earned
    if (save.unlocked.void) window.AKASH_BG.setVoid(false);

    // console whisper
    try {
      console.log("%c AKASH ", "background:#f4c879;color:#0a0b1a;font-weight:700;padding:4px 12px;border-radius:4px;font-family:Georgia,serif;letter-spacing:2px", "— you were never the star. you were the space between.");
      console.log("%cThere is one secret that only exists for people who open this console.", "color:#63e6d5;font-style:italic");
      var trap = {};
      Object.defineProperty(trap, "hint", {
        get: function () {
          setTimeout(function () { unlockSecret("machine"); }, 0);
          return "The sky noticed you.";
        },
        configurable: true
      });
      console.log("%cLook closer →", "color:#9b8cff", trap);
    } catch (e) { /* noop */ }

    // fade the sky in
    setTimeout(function () { document.body.classList.add("ready"); }, 60);

    // a wish wakes up a little sooner on the first visit
    setTimeout(function () {
      if (!save.wish && heroCtl && !heroCtl.hasWish()) heroCtl.spawnWish();
    }, 24000);

    if (save.visits === 1) {
      setTimeout(function () {
        showWhisper(T("hero.lead"), 4600);
      }, 2600);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
