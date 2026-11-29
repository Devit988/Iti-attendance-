/*! ITI CONNECT — Arena Games v5.9.6 (Per-Player Avatar Selection: Setup Seat Avatar Picker with Category Filters & Mix Avatars + Real-Time Online Room Firestore Sync)
 *  Load AFTER ./quiz_arena.js. Wraps #quiz-arena-root with a top switcher:
 *    Quiz & Clash (quiz_arena.js, untouched) | Ludo | Snakes & Ladders
 */
(function () {
  "use strict";

  var LS_KEY = "iti_ag_prefs_v2";
  var LS_OLD = "iti_ag_prefs_v1";
  var NAME_KEY = "iti_qa_name_v1";
  var TAU = Math.PI * 2;
  var FB_V = "https://www.gstatic.com/firebasejs/10.12.2/";
  var EXPIRE_MS = 24 * 3600 * 1000;
  var INVITE_BASE = "https://devit988.github.io/Iti-attendance-/?battle=";

  var TABS = [["quiz", "Quiz & Clash", "swords"], ["ludo", "Ludo", "dices"], ["snakes", "Snakes & Ladders", "route"]];
  var CZ_TABS = [["presets", "Presets", "sparkles"], ["board", "Themes", "layout-grid"], ["pieces", "Pieces", "crown"], ["fx", "Dice & FX", "dices"], ["ctrl", "Controls", "sliders-horizontal"]];
  var STYLES = [["classic", "Classic Tactile"], ["modern", "Modern Glow"]];

  var PIECES = [
    ["pawn", "Royal Pawn"],
    ["crown", "King Crown"],
    ["orb", "Crystal Gem"],
    ["rocket", "Rocket"],
    ["shield", "Knight Crest"],
    ["bolt", "Volt Star"],
    ["hex", "Cyber Core"],
    ["lotus", "Royal Lotus"]
  ];

  var PALETTE_IDS = ["classic", "neon", "pastel", "royal", "sunset"];
  var PALETTES = {
    classic: { name: "Classic", colors: ["#ef4444", "#22c55e", "#facc15", "#38bdf8"] },
    neon:    { name: "Cyber Neon", colors: ["#ff2e93", "#00f59b", "#ffd60a", "#00e5ff"] },
    pastel:  { name: "Candy Pop", colors: ["#fb7185", "#4ade80", "#fde047", "#60a5fa"] },
    royal:   { name: "Royal Gem", colors: ["#dc2626", "#059669", "#f59e0b", "#2563eb"] },
    sunset:  { name: "Sunset", colors: ["#e11d48", "#a855f7", "#f97316", "#06b6d4"] }
  };

  var DICE_SKINS = [
    ["ivory", "Pearl Ivory", "#ffffff", "#dbe4ee", "#0f172a"],
    ["obsidian", "Obsidian Gold", "#0f172a", "#1e293b", "#fbbf24"],
    ["neon", "Cyber Glass", "#130d2e", "#2e1065", "#22d3ee"],
    ["gold", "24K Gold", "#fde68a", "#d97706", "#451a03"],
    ["crystal", "Frost Ice", "#e0f2fe", "#7dd3fc", "#0369a1"],
    ["wood", "Walnut Wood", "#92400e", "#451a03", "#fef3c7"]
  ];

  var TRAILS = [
    ["spark", "Sparks"],
    ["fire", "Blaze"],
    ["star", "Stardust"],
    ["rainbow", "Prism"],
    ["none", "Clean"]
  ];

  var CENTERS = [
    ["jewel", "Prism Jewel"],
    ["crown", "Royal Crown"],
    ["star", "North Star"]
  ];

  var SFX_PACKS = [
    ["arcade", "Arcade"],
    ["soft", "Soft Zen"],
    ["retro", "8-Bit"],
    ["crystal", "Crystal"],
    ["wood", "Wood Tap"],
    ["scifi", "Sci-Fi"]
  ];

  var MUS_TRACKS = [["chill", "Lofi"], ["epic", "Epic"], ["arcade", "Arcade"], ["zen", "Zen"], ["space", "Space"]];

  var BOARD_IDS = ["auto", "wood", "felt", "cyber", "ocean", "gold", "sakura", "lava", "aurora", "retro", "glacier", "galaxy", "candy", "matrix"];
  var BOARDS = {
    auto_dark:  { name: "Auto",           base: "#0f172a", base2: "#1e293b", cellA: "#1e293b", cellB: "#172033", track: "#334155", line: "#475569", frame: "#0b1220", text: "#e2e8f0", accent: "#fbbf24", glow: "#fbbf24", dark: true,  tex: "grid" },
    auto_light: { name: "Auto",           base: "#f1f5f9", base2: "#e2e8f0", cellA: "#ffffff", cellB: "#e2e8f0", track: "#ffffff", line: "#94a3b8", frame: "#cbd5e1", text: "#1e293b", accent: "#d97706", glow: "#f59e0b", dark: false, tex: "none" },
    wood:       { name: "Royal Wood",     base: "#6b4423", base2: "#8a5a30", cellA: "#e8c99b", cellB: "#c49a6c", track: "#f3dfb8", line: "#4a2c14", frame: "#3b2210", text: "#3b2210", accent: "#f59e0b", glow: "#fbbf24", dark: false, tex: "wood" },
    felt:       { name: "Emerald Felt",   base: "#065f46", base2: "#047857", cellA: "#10795a", cellB: "#0b5d45", track: "#d1fae5", line: "#022c22", frame: "#064e3b", text: "#ecfdf5", accent: "#fbbf24", glow: "#34d399", dark: true,  tex: "felt" },
    cyber:      { name: "Midnight Cyber", base: "#0b0220", base2: "#1e1b4b", cellA: "#1e1b4b", cellB: "#151236", track: "#241b4d", line: "#7c3aed", frame: "#312e81", text: "#e0e7ff", accent: "#22d3ee", glow: "#a78bfa", dark: true,  tex: "grid" },
    ocean:      { name: "Oceanic Abyss",  base: "#0c2a4d", base2: "#0e4a7a", cellA: "#14507d", cellB: "#0f3d63", track: "#e0f2fe", line: "#38bdf8", frame: "#082f49", text: "#e0f2fe", accent: "#38bdf8", glow: "#38bdf8", dark: true,  tex: "waves" },
    gold:       { name: "Maharaja Gold",  base: "#2b123f", base2: "#4c1d57", cellA: "#3b1752", cellB: "#2d1042", track: "#fef3c7", line: "#f59e0b", frame: "#78350f", text: "#fef3c7", accent: "#fbbf24", glow: "#f59e0b", dark: true,  tex: "filigree" },
    sakura:     { name: "Sakura Zen",     base: "#fdf2f8", base2: "#fce7f3", cellA: "#ffffff", cellB: "#fbcfe8", track: "#fff1f2", line: "#f472b6", frame: "#be185d", text: "#831843", accent: "#ec4899", glow: "#f472b6", dark: false, tex: "sakura" },
    lava:       { name: "Lava Forge",     base: "#1c0a0a", base2: "#3b0d0c", cellA: "#2a1215", cellB: "#1f0b0e", track: "#38181b", line: "#f97316", frame: "#7c2d12", text: "#ffedd5", accent: "#fb923c", glow: "#ef4444", dark: true,  tex: "lava" },
    aurora:     { name: "Aurora Sky",     base: "#051923", base2: "#161a42", cellA: "#0f2c3f", cellB: "#172042", track: "#1e293b", line: "#2dd4bf", frame: "#0d9488", text: "#ccfbf1", accent: "#2dd4bf", glow: "#a855f7", dark: true,  tex: "aurora" },
    retro:      { name: "Arcade 8-Bit",   base: "#111827", base2: "#1f2937", cellA: "#18181b", cellB: "#27272a", track: "#f4f4f5", line: "#22c55e", frame: "#16a34a", text: "#bbf7d0", accent: "#4ade80", glow: "#22c55e", dark: true,  tex: "pixel" },
    glacier:    { name: "Frozen Glacier", base: "#0b2a3d", base2: "#16506b", cellA: "#1d6585", cellB: "#154a66", track: "#e0f7ff", line: "#7dd3fc", frame: "#0c4a6e", text: "#e0f7ff", accent: "#67e8f9", glow: "#7dd3fc", dark: true, tex: "ice" },
    galaxy:     { name: "Galaxy Nebula",  base: "#07030f", base2: "#2a0f4a", cellA: "#1a0b33", cellB: "#12072a", track: "#2b1650", line: "#c084fc", frame: "#581c87", text: "#f3e8ff", accent: "#f0abfc", glow: "#c084fc", dark: true, tex: "stars" },
    candy:      { name: "Candy Land",     base: "#ffe4f1", base2: "#c7f0ff", cellA: "#fff7fb", cellB: "#ffd1e8", track: "#ffffff", line: "#fb7185", frame: "#f472b6", text: "#9d174d", accent: "#ec4899", glow: "#fb7185", dark: false, tex: "candy" },
    matrix:     { name: "Hacker Matrix",  base: "#020a04", base2: "#052e16", cellA: "#04200f", cellB: "#031709", track: "#0a3d1f", line: "#22c55e", frame: "#14532d", text: "#86efac", accent: "#4ade80", glow: "#22c55e", dark: true, tex: "matrixrain" }
  };

  var PRESETS = [
    { id: "cyber",    name: "Cyber Neon", emoji: "⚡", sub: "Synthwave glow",   grad: "linear-gradient(135deg,#0b0220,#6d28d9,#06b6d4)", set: { style: "modern",  board: "cyber",  piece: "hex",    palette: "neon",    dice: "neon",     trail: "rainbow", center: "jewel", sfx: "retro"  } },
    { id: "maharaja", name: "Maharaja",   emoji: "👑", sub: "Royal purple & gold", grad: "linear-gradient(135deg,#2b123f,#b45309,#fbbf24)", set: { style: "classic", board: "gold",   piece: "crown",  palette: "royal",   dice: "gold",     trail: "star",    center: "crown", sfx: "soft"   } },
    { id: "sakura",   name: "Sakura Zen", emoji: "🌸", sub: "Blossom & pearl",  grad: "linear-gradient(135deg,#831843,#ec4899,#fbcfe8)", set: { style: "modern",  board: "sakura", piece: "lotus",  palette: "pastel",  dice: "crystal",  trail: "star",    center: "star",  sfx: "soft"   } },
    { id: "volcano",  name: "Lava Forge", emoji: "🔥", sub: "Obsidian & flame", grad: "linear-gradient(135deg,#1c0a0a,#dc2626,#f97316)", set: { style: "modern",  board: "lava",   piece: "rocket", palette: "sunset",  dice: "obsidian", trail: "fire",    center: "jewel", sfx: "arcade" } },
    { id: "aurora",   name: "Aurora Sky", emoji: "🌌", sub: "Northern lights",  grad: "linear-gradient(135deg,#051923,#0d9488,#7c3aed)", set: { style: "modern",  board: "aurora", piece: "orb",    palette: "neon",    dice: "crystal",  trail: "rainbow", center: "jewel", sfx: "soft"   } },
    { id: "heritage", name: "Royal Wood", emoji: "🪵", sub: "Carved classic",   grad: "linear-gradient(135deg,#3b2210,#78350f,#d97706)", set: { style: "classic", board: "wood",   piece: "pawn",   palette: "classic", dice: "wood",     trail: "spark",   center: "crown", sfx: "arcade" } }
  ];

  var CAM_MODES = ["off", "special", "big", "all"];
  var CAM_POWS = ["subtle", "normal", "cine"];
  var DEFAULTS = {
    tab: "quiz", open: false, czTab: "presets",
    style: "modern", board: "auto", piece: "pawn", palette: "classic",
    dice: "ivory", trail: "spark", center: "jewel",
    speed: 1, mute: false, volume: 80, music: 0, dpos: "split", cam: "big", camPow: "normal", biteStyle: "classic", eco: false,
    powerCards: true, cinematicFx: true, wildSnakes: true, audioDyn: true, autoRotate: true, wakeLock: true, backGuard: true,
    sfx: "arcade", track: "chill", hpow: "normal", haptic: true, autoMove: true, autoMode: "smart", hints: true
  };

  var P = loadPrefs();
  var root = null, subs = [], GAMES = {}, mounted = {}, lastBright = null, resizeT = 0;
  var FBP = null, pendingInvite = null;
  try {
    var _sp0 = new URLSearchParams(location.search), _bc0 = _sp0.get("battle"), _gt0 = _sp0.get("game");
    if (_bc0 && /^\d{4}$/.test(_bc0) && (_gt0 === "ludo" || _gt0 === "snakes")) {
      pendingInvite = { code: _bc0, game: _gt0 };
    }
  } catch (e) { }
  var pvRaf = 0, pvSparks = [], pvT0 = 0, pvLastHop = -1;

  /* ---------- small helpers ---------- */
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function bright() { return document.documentElement.classList.contains("bright-mode"); }
  function has(list, id) { for (var i = 0; i < list.length; i++) if ((list[i][0] || list[i]) === id) return true; return false; }
  function nameOf(list, id) { for (var i = 0; i < list.length; i++) if (list[i][0] === id) return list[i][1]; return ""; }
  function icons() { try { if (window.lucide && window.lucide.createIcons) window.lucide.createIcons(); } catch (e) { } }
  function ico(n, c) { return '<i data-lucide="' + n + '" class="ag-i ' + (c || "") + '"></i>'; }
  function q(sel, el) { return (el || root).querySelector(sel); }
  function qa(sel, el) { return Array.prototype.slice.call((el || root).querySelectorAll(sel)); }

  /* ---- finish-and-continue + "your turn" nudge (shared by Ludo and Snakes & Ladders) ---- */
  var FIN_MEDALS = ["🥇", "🥈", "🥉", "4️⃣"], FIN_ORD = ["1st", "2nd", "3rd", "4th"];
  function finRank(st, cmp) { var o = (st.order || []).slice(), rest = st.players.filter(function (p) { return o.indexOf(p) < 0; }).sort(cmp); return o.concat(rest); }
  function finNext(st, from) { var n = st.players.length, i = from, k; for (k = 0; k < n; k++) { i = (i + 1) % n; if (!st.players[i].done) return i; } return from; }
  /* record a finisher. Returns true when the match should offer "continue" (2+ players still racing). */
  function finRecord(st, pl) {
    st.order = st.order || []; if (st.order.indexOf(pl) < 0) st.order.push(pl); pl.done = true;
    var rem = st.players.filter(function (p) { return !p.done; });
    if (rem.length >= 2) return true;
    if (rem.length === 1) { st.order.push(rem[0]); rem[0].done = true; }
    return false;
  }
  function finPanel(ns, st) {
    var pl = st.order[st.order.length - 1], place = st.order.length, rem = st.players.filter(function (p) { return !p.done; }).length;
    var el = document.createElement("div"); el.className = "lx-fin";
    el.innerHTML = '<div class="lx-fin-t">' + FIN_MEDALS[place - 1] + ' ' + String(pl.name).replace(/[<>&]/g, "") + ' finished ' + FIN_ORD[place - 1] + '!</div>' +
      '<div class="lx-fin-s">' + rem + ' players still racing</div>' +
      '<button type="button" class="lx-fin-b go" data-' + ns + '="fincont">▶ Play for ' + FIN_ORD[place] + ' place</button>' +
      '<button type="button" class="lx-fin-b" data-' + ns + '="finend">🏁 End match</button>';
    return el;
  }
  function finMark(st, el, p) {
    var mi = (st.order || []).indexOf(p);
    el.classList.toggle("done", !!p.done);
    if (mi >= 0) el.setAttribute("data-medal", FIN_MEDALS[mi]); else el.removeAttribute("data-medal");
  }
  function makeNudger(getEl) {
    var t = 0, key = -1;
    function arm(ms, idx) {
      clearTimeout(t);
      t = setTimeout(function () {
        if (document.hidden) { key = -1; return; }
        var el = getEl(idx); if (!el || !el.offsetParent) { key = -1; return; }
        el.classList.remove("lx-nudge"); void el.offsetWidth; el.classList.add("lx-nudge");
        try { vibrate([14, 40, 14]); } catch (e) { }
        arm(9000, idx);
      }, ms);
    }
    return function (idx) { if (idx < 0) { clearTimeout(t); key = -1; return; } if (idx !== key) { key = idx; arm(7000, idx); } };
  }
  function normCam(v) {
    if (v === false || v === "off") return "off";
    if (v === true || v === "all") return "all";
    if (v === "special" || v === "big") return v;
    return "big";
  }
  function normCamPow(v) { return CAM_POWS.indexOf(v) >= 0 ? v : "normal"; }
  function camModeNow() { return normCam(P.cam); }
  function scaleCam(base) {
    var d = Math.max(0, (base || 1.36) - 1);
    var p = normCamPow(P.camPow);
    if (p === "subtle") return 1 + d * 0.55;
    if (p === "cine") return 1 + d * 1.38;
    return 1 + d;
  }
  function ecoNow() { return !!P.eco; }
  function powerCardsOn() { return P.powerCards !== false; }
  function cinematicFxOn() { return P.cinematicFx !== false; }
  function audioDynOn() { return P.audioDyn !== false; }
  function autoRotateOn() { return P.autoRotate !== false; }

  /* ---- 1-Tap Online Room Rejoin (persists active room code for 6 hours) ---- */
  var ROOM_SAVE_KEY = "iti_ag_room_v1";
  function saveOnlineRoom(game, code) {
    if (!game || !/^\d{4}$/.test(String(code || ""))) return;
    saveJsonLS(ROOM_SAVE_KEY, { game: game, code: String(code), ts: Date.now() });
  }
  function loadOnlineRoom(game) {
    var r = loadJsonLS(ROOM_SAVE_KEY);
    if (!r || !r.code || !/^\d{4}$/.test(String(r.code))) return null;
    if (Date.now() - (r.ts || 0) > 6 * 3600 * 1000) { saveJsonLS(ROOM_SAVE_KEY, null); return null; }
    if (game && r.game !== game) return null;
    return r;
  }
  function clearOnlineRoom(game) {
    if (!game) { saveJsonLS(ROOM_SAVE_KEY, null); return; }
    var r = loadJsonLS(ROOM_SAVE_KEY);
    if (r && r.game === game) saveJsonLS(ROOM_SAVE_KEY, null);
  }
  function rejoinBannerHTML(ns, game) {
    var r = loadOnlineRoom(game);
    if (!r) return "";
    return '<div class="lx-resume lx-rejoin ag-glass lx-enter" style="margin-bottom:10px">' +
      '<div class="lx-res-info"><div class="lx-res-t">🔄 Active Online Room #' + esc(r.code) + '</div>' +
      '<div class="lx-res-s">Left ' + agoShort(r.ts) + ' · Tap to jump right back in</div></div>' +
      '<button type="button" class="lx-res-go" data-' + ns + '="rejoin" data-k="' + esc(r.code) + '">Rejoin</button>' +
      '<button type="button" class="lx-res-x" data-' + ns + '="dismiss_rejoin" aria-label="Dismiss saved room">✕</button></div>';
  }

  /* ---- Offline Pause + Screen Wake Lock + Android Back-Button Guard ---- */
  var agPaused = false, wlSentinel = null, wlBusy = false;
  var bgActive = false, bgSelfPop = false, bgArmedAt = 0, bgToastT = 0, bgExitFn = null;
  function setAgPaused(on) {
    agPaused = !!on;
    musicSync();
    syncWakeLock();
  }
  function syncWakeLock() {
    var want = !!(P.wakeLock && !document.hidden && !agPaused && document.documentElement.classList.contains("ag-game-on"));
    if (!want) {
      if (wlSentinel) { var s = wlSentinel; wlSentinel = null; try { s.release(); } catch (e) { } }
      return;
    }
    if (wlSentinel || wlBusy || !navigator.wakeLock || !navigator.wakeLock.request) return;
    wlBusy = true;
    try {
      navigator.wakeLock.request("screen").then(function (sent) {
        wlBusy = false;
        if (!P.wakeLock || document.hidden || agPaused || !document.documentElement.classList.contains("ag-game-on")) {
          try { sent.release(); } catch (e) { }
          return;
        }
        wlSentinel = sent;
        try { sent.addEventListener("release", function () { if (wlSentinel === sent) wlSentinel = null; }); } catch (e) { }
      }, function () { wlBusy = false; });
    } catch (e) { wlBusy = false; }
  }
  function showBackToast(msg) {
    try {
      var el = document.getElementById("ag-back-toast");
      if (!el) {
        el = document.createElement("div");
        el.id = "ag-back-toast";
        el.className = "ag-btoast";
        document.body.appendChild(el);
      }
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(bgToastT);
      bgToastT = setTimeout(function () { el.classList.remove("show"); }, 2300);
    } catch (e) { }
  }
  function hideBackToast() {
    clearTimeout(bgToastT);
    var el = document.getElementById("ag-back-toast");
    if (el) el.classList.remove("show");
  }
  function syncBackGuard() {
    var want = !!(P.backGuard && document.documentElement.classList.contains("ag-game-on"));
    if (want && !bgActive) {
      bgActive = true; bgArmedAt = 0;
      try { if (!(history.state && history.state.agGuard)) history.pushState({ agGuard: 1 }, ""); } catch (e) { }
    } else if (!want && bgActive) {
      bgActive = false; bgArmedAt = 0; hideBackToast();
      try {
        if (history.state && history.state.agGuard) {
          bgSelfPop = true;
          history.back();
          setTimeout(function () { bgSelfPop = false; }, 250);
        }
      } catch (e) { bgSelfPop = false; }
    }
  }
  window.addEventListener("popstate", function () {
    if (bgSelfPop) { bgSelfPop = false; return; }
    if (!bgActive || !document.documentElement.classList.contains("ag-game-on")) return;
    if (root && root.classList.contains("as-fs") && window.ArenaStudio && window.ArenaStudio.exitFs) {
      window.ArenaStudio.exitFs();
      try { history.pushState({ agGuard: 1 }, ""); } catch (e) { }
      return;
    }
    if (!P.backGuard) { bgActive = false; if (bgExitFn) { try { bgExitFn(); } catch (e) { } } return; }
    var now = Date.now();
    if (now - bgArmedAt < 2500) {
      bgActive = false; bgArmedAt = 0; hideBackToast();
      if (bgExitFn) { try { bgExitFn(); } catch (e) { } }
    } else {
      bgArmedAt = now;
      try { history.pushState({ agGuard: 1 }, ""); } catch (e) { }
      showBackToast("Swipe back again to exit match");
      playSfx("click"); vibrate("tap");
    }
  });
  function pauseOverlayHTML(ns) {
    return '<div class="lx-paused" role="dialog" aria-label="Match Paused">' +
      '<div class="lx-ps-ic">⏸</div>' +
      '<div class="lx-ps-t">Match Paused</div>' +
      '<div class="lx-ps-s">Bots, timers &amp; music frozen</div>' +
      '<button type="button" class="lx-fin-b go" data-' + ns + '="resume_pause">▶ Resume Match</button>' +
      '<button type="button" class="lx-fin-b" data-' + ns + '="studio">✨ Arena Studio</button>' +
      '<button type="button" class="lx-fin-b" data-' + ns + '="quit_now">🚪 Quit to Setup</button>' +
      '</div>';
  }

  /* ---- Animated 3D Victory Podium (shared by Ludo & Snakes & Ladders) ---- */
  function podiumHTML(ranked, subFn) {
    if (!ranked || !ranked.length) return "";
    var top3 = ranked.slice(0, 3);
    var slots = top3.length === 2
      ? [{ r: 1, p: top3[0], m: "🥇", cls: "p1" }, { r: 2, p: top3[1], m: "🥈", cls: "p2" }]
      : (top3.length >= 3
        ? [{ r: 2, p: top3[1], m: "🥈", cls: "p2" }, { r: 1, p: top3[0], m: "🥇", cls: "p1" }, { r: 3, p: top3[2], m: "🥉", cls: "p3" }]
        : [{ r: 1, p: top3[0], m: "🥇", cls: "p1" }]);
    var cols = getPalette().concat(["#ffffff", "#fde047"]);
    var cannons = '<div class="lx-cannons" aria-hidden="true">';
    for (var ci = 0; ci < 18; ci++) {
      var side = ci % 2 ? "r" : "l";
      var dx = (side === "l" ? 1 : -1) * (40 + Math.round(Math.random() * 110));
      var dy = -(70 + Math.round(Math.random() * 110));
      var rot = Math.round(Math.random() * 540 - 270);
      cannons += '<i class="lx-cn lx-cn-' + side + '" style="background:' + cols[ci % cols.length] + ';--cx:' + dx + 'px;--cy:' + dy + 'px;--cr:' + rot + 'deg;--cd:' + (ci * 0.045).toFixed(2) + 's"></i>';
    }
    cannons += '</div>';
    var steps = slots.map(function (sl) {
      return '<div class="lx-pod-col ' + sl.cls + '" style="--pc:' + sl.p.color + ';--pcd:' + shade(sl.p.color, -0.38) + '">' +
        '<div class="lx-pod-tok"><canvas class="lx-pod-cv" data-col="' + esc(sl.p.color) + '" data-pc="' + esc(sl.p.piece || "") + '" width="96" height="96"></canvas></div>' +
        '<div class="lx-pod-nm">' + esc(sl.p.name) + '</div>' +
        '<div class="lx-pod-step"><span class="lx-pod-m">' + sl.m + '</span><span class="lx-pod-sub">' + esc(subFn(sl.p)) + '</span></div></div>';
    }).join("");
    var fourth = ranked[3]
      ? '<div class="lx-pod-4" style="--pc:' + ranked[3].color + '"><span>4️⃣</span><i style="background:' + ranked[3].color + '"></i><b style="flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(ranked[3].name) + '</b><span>' + esc(subFn(ranked[3])) + '</span></div>'
      : '';
    return '<div class="lx-pod-wrap">' + cannons + '<div class="lx-pod-stage">' + steps + '</div></div>' + fourth;
  }
  function paintPodiumTokens(container) {
    if (!container) return;
    var dpr0 = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    qa(".lx-pod-cv", container).forEach(function (cv0) {
      var s = 48, c = cv0.getContext && cv0.getContext("2d"); if (!c) return;
      cv0.width = s * dpr0; cv0.height = s * dpr0;
      cv0.style.width = s + "px"; cv0.style.height = s + "px";
      c.setTransform(dpr0, 0, 0, dpr0, 0, 0);
      c.clearRect(0, 0, s, s);
      var pc0 = cv0.getAttribute("data-pc") || null;
      if (pc0 && api.ensurePieceArt) api.ensurePieceArt(pc0);
      api.drawToken(c, s / 2, s / 2 + 2, 18, cv0.getAttribute("data-col") || "#fbbf24", pc0, null, 0);
    });
  }
  /* ---- Weekly Batch Leaderboard (Firestore battles/lb_{week} + local fallback) ---- */
  var LB_LS_KEY = "iti_ag_lb_v1";
  function weekKey(d) {
    d = d ? new Date(d) : new Date();
    var tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dayNum = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
    var wk = Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
    return tmp.getUTCFullYear() + "-W" + (wk < 10 ? "0" + wk : wk);
  }
  function loadLocalLb() {
    var wk = weekKey(), o = loadJsonLS(LB_LS_KEY);
    if (!o || o.week !== wk || !o.entries) return { week: wk, entries: {} };
    return o;
  }
  function saveLocalLb(o) { if (o) saveJsonLS(LB_LS_KEY, o); }
  function recordWeeklyLb(game, won, xpGain, customName) {
    var wk = weekKey(), rawNm = String(customName || "").trim();
    if (!rawNm || rawNm === "You" || /^Player\s*\d+$/i.test(rawNm)) rawNm = savedName();
    var nm = (rawNm || "Player").slice(0, 14);
    var xpAdd = Math.max(0, Math.round(+xpGain || 0));
    var loc = loadLocalLb();
    var localId = ls("iti_ag_lbid_v1") || ("loc_" + Math.random().toString(36).slice(2, 10));
    lsSet("iti_ag_lbid_v1", localId);
    var curL = loc.entries[localId] || { name: nm, ludoW: 0, ludoG: 0, slW: 0, slG: 0, xp: 0, updatedAt: 0 };
    curL.name = nm; curL.xp = (curL.xp | 0) + xpAdd; curL.updatedAt = Date.now();
    if (game === "ludo") { curL.ludoG = (curL.ludoG | 0) + 1; if (won) curL.ludoW = (curL.ludoW | 0) + 1; }
    else { curL.slG = (curL.slG | 0) + 1; if (won) curL.slW = (curL.slW | 0) + 1; }
    loc.entries[localId] = curL;
    saveLocalLb(loc);
    try {
      loadFb().then(function (f) {
        var F = f.F, ref = F.doc(f.db, "battles", "lb_" + wk);
        return F.getDoc(ref).then(function (snap) {
          var prev = (snap.exists() && snap.data().entries && snap.data().entries[f.uid]) || {};
          var lcNow = loadLocalLb();
          var pending = (localId !== f.uid && lcNow.entries && lcNow.entries[localId]) ? lcNow.entries[localId] : null;
          var addLW = pending ? (pending.ludoW | 0) : (game === "ludo" && won ? 1 : 0);
          var addLG = pending ? (pending.ludoG | 0) : (game === "ludo" ? 1 : 0);
          var addSW = pending ? (pending.slW | 0) : (game === "snakes" && won ? 1 : 0);
          var addSG = pending ? (pending.slG | 0) : (game === "snakes" ? 1 : 0);
          var addXP = pending ? (pending.xp | 0) : xpAdd;
          var ent = {
            name: nm,
            ludoW: (prev.ludoW | 0) + addLW,
            ludoG: (prev.ludoG | 0) + addLG,
            slW: (prev.slW | 0) + addSW,
            slG: (prev.slG | 0) + addSG,
            xp: (prev.xp | 0) + addXP,
            updatedAt: Date.now()
          };
          var payload = {
            gameType: "leaderboard",
            week: wk,
            expireAt: F.Timestamp.fromMillis(Date.now() + 14 * 24 * 3600 * 1000),
            entries: {}
          };
          payload.entries[f.uid] = ent;
          return F.setDoc(ref, payload, { merge: true }).then(function () {
            var lc2 = loadLocalLb();
            lc2.myUid = f.uid;
            lc2.entries[f.uid] = ent;
            if (localId !== f.uid) delete lc2.entries[localId];
            saveLocalLb(lc2);
          });
        });
      }).catch(function () { });
    } catch (e) { }
  }
  function fetchWeeklyLb() {
    var wk = weekKey(), loc = loadLocalLb();
    return loadFb().then(function (f) {
      var F = f.F, ref = F.doc(f.db, "battles", "lb_" + wk);
      return F.getDoc(ref).then(function (snap) {
        var d = snap.exists() ? snap.data() : null;
        var entries = (d && d.entries && typeof d.entries === "object") ? Object.assign({}, d.entries) : {};
        var localId = ls("iti_ag_lbid_v1") || "";
        var unsynced = (localId && localId !== f.uid && loc.entries && loc.entries[localId]) ? loc.entries[localId] : null;
        if (unsynced && ((unsynced.ludoG | 0) > 0 || (unsynced.slG | 0) > 0 || (unsynced.xp | 0) > 0)) {
          var prev = entries[f.uid] || {};
          var merged = {
            name: unsynced.name || prev.name || savedName(),
            ludoW: (prev.ludoW | 0) + (unsynced.ludoW | 0),
            ludoG: (prev.ludoG | 0) + (unsynced.ludoG | 0),
            slW: (prev.slW | 0) + (unsynced.slW | 0),
            slG: (prev.slG | 0) + (unsynced.slG | 0),
            xp: (prev.xp | 0) + (unsynced.xp | 0),
            updatedAt: Math.max(prev.updatedAt || 0, unsynced.updatedAt || Date.now())
          };
          entries[f.uid] = merged;
          var pay = { gameType: "leaderboard", week: wk, expireAt: F.Timestamp.fromMillis(Date.now() + 14 * 24 * 3600 * 1000), entries: {} };
          pay.entries[f.uid] = merged;
          return F.setDoc(ref, pay, { merge: true }).catch(function () { }).then(function () {
            saveLocalLb({ week: wk, entries: entries, myUid: f.uid });
            return { week: wk, entries: entries, myUid: f.uid, online: true };
          });
        }
        if (!Object.keys(entries).length && loc.entries) entries = loc.entries;
        saveLocalLb({ week: wk, entries: entries, myUid: f.uid });
        return { week: wk, entries: entries, myUid: f.uid, online: true };
      });
    }).catch(function () {
      return { week: wk, entries: loc.entries || {}, myUid: loc.myUid || ls("iti_ag_lbid_v1") || "", online: false };
    });
  }

  /* ---- 4-Player Offline Tournament Bracket Engine (shared by Ludo & S&L) ---- */
  function makeBracket(game, players4, opts) {
    var cols = getPalette();
    var ps = players4.slice(0, 4).map(function (p, i) {
      return { id: i, name: (String(p.name || "").trim() || ("Player " + (i + 1))).slice(0, 14), bot: !!p.bot, color: p.color || cols[i % 4], piece: p.piece || "", avatar: p.avatar || "" };
    });
    return {
      game: game, opts: opts || {}, players: ps,
      sf1: { a: 0, b: 3, win: -1 },
      sf2: { a: 1, b: 2, win: -1 },
      fin: { a: -1, b: -1, win: -1 },
      champ: -1, active: "", updatedAt: Date.now()
    };
  }
  function nextBracketMatch(br) {
    if (!br) return "";
    if (br.sf1.win < 0) return "sf1";
    if (br.sf2.win < 0) return "sf2";
    if (br.fin.win < 0) return "fin";
    return "";
  }
  function bracketMatchLabel(key) {
    return key === "sf1" ? "🏆 Semi-Final 1" : (key === "sf2" ? "🏆 Semi-Final 2" : "👑 Grand Final");
  }
  function bracketHTML(ns, title, br) {
    if (!br || !br.players || br.players.length < 4) return "";
    var nxt = nextBracketMatch(br), mePid = -1;
    for (var bi0 = 0; bi0 < br.players.length; bi0++) if (!br.players[bi0].bot) { mePid = bi0; break; }
    var pRow = function (pid, won, lost) {
      if (pid < 0 || !br.players[pid]) return '<div class="lx-br-p tbd"><span class="lx-br-dot"></span><span>TBD</span></div>';
      var p = br.players[pid], isMeBr = pid === mePid;
      return '<div class="lx-br-p' + (won ? " win" : "") + (lost ? " lost" : "") + '">' +
        '<span class="lx-br-dot" style="background:' + p.color + '"></span>' +
        '<span class="lx-br-role" data-role-bot="' + (p.bot ? 1 : 0) + '" data-av-i="' + pid + '" data-av-me="' + (isMeBr ? 1 : 0) + '" data-av-n="' + esc(p.name) + '" data-av-id="' + esc(p.avatar || "") + '">' + api.seatRoleHTML(!!p.bot, p.name, pid, isMeBr, p.avatar || "") + '</span>' +
        '<span class="lx-br-nm">' + esc(p.name) + '</span>' +
        (won ? '<span class="lx-br-chk">✓</span>' : '') + '</div>';
    };
    var card = function (lbl, m, key) {
      var isNext = nxt === key, done = m.win >= 0;
      return '<div class="lx-br-m' + (isNext ? " next" : "") + (done ? " done" : "") + '">' +
        '<div class="lx-br-lbl">' + lbl + (isNext ? ' · NEXT' : (done ? ' · DONE' : '')) + '</div>' +
        pRow(m.a, done && m.win === m.a, done && m.win !== m.a) +
        pRow(m.b, done && m.win === m.b, done && m.win !== m.b) + '</div>';
    };
    var champH = "";
    if (br.champ >= 0 && br.players[br.champ]) {
      var cp = br.players[br.champ];
      champH = '<div class="lx-br-champ" style="--cc:' + cp.color + '"><div style="font-size:30px;line-height:1">🏆</div>' +
        '<div style="font-size:10px;font-weight:900;letter-spacing:.22em;color:#fde68a;margin-top:4px">TOURNAMENT CHAMPION</div>' +
        '<div style="font-size:20px;font-weight:900;margin-top:2px">' + esc(cp.name) + '</div></div>';
    }
    var h = '<div class="lx lx-gap"><div class="ag-glass lx-card lx-enter">';
    h += '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">' +
      '<span style="font-size:14px;font-weight:900">🏆 ' + esc(title) + ' · 4P Cup</span>' +
      '<button type="button" class="lx-ib" data-' + ns + '="tr_exit" aria-label="Exit bracket">' + ico("x") + '</button></div>';
    h += champH;
    h += '<div class="lx-br-tree">' +
      '<div class="lx-br-col">' + card("Semi-Final 1", br.sf1, "sf1") + card("Semi-Final 2", br.sf2, "sf2") + '</div>' +
      '<div class="lx-br-col fin">' + card("👑 Grand Final", br.fin, "fin") + '</div></div>';
    h += '<div style="margin-top:12px;display:flex;flex-direction:column;gap:8px">';
    if (nxt) {
      var nm0 = br[nxt], bvb = !!(nm0 && br.players[nm0.a] && br.players[nm0.b] && br.players[nm0.a].bot && br.players[nm0.b].bot);
      h += '<button type="button" class="lx-cta" data-' + ns + '="tr_play">' + ico("play") + (bvb ? 'WATCH ' : 'PLAY ') + bracketMatchLabel(nxt).replace(/^[^\s]+\s/, "").toUpperCase() + '</button>';
      if (bvb) h += '<button type="button" class="bg-sec" style="border-radius:14px;border-color:var(--ag-onb);color:var(--ag-actx)" data-' + ns + '="tr_sim">⚡ Quick Sim (Bot vs Bot)</button>';
    } else {
      h += '<button type="button" class="lx-cta" data-' + ns + '="tr_new">' + ico("rotate-ccw") + 'New 4P Cup</button>';
    }
    h += '<button type="button" class="bg-sec" style="border-radius:14px" data-' + ns + '="tr_exit">' + ico("sliders-horizontal") + 'Back to Setup</button>';
    h += '</div></div></div>';
    return h;
  }

  var HIST_KEY = "iti_ag_history_v1";
  function loadHistory() {
    var arr = loadJsonLS(HIST_KEY);
    return Array.isArray(arr) ? arr : [];
  }
  function recordHistory(entry) {
    if (!entry) return;
    var arr = loadHistory();
    arr.unshift(entry);
    if (arr.length > 15) arr.length = 15;
    saveJsonLS(HIST_KEY, arr);
  }
  function clearHistory() { saveJsonLS(HIST_KEY, []); }
  function agoShort(ts) {
    var s = Math.max(0, Math.round((Date.now() - (ts || Date.now())) / 1000));
    if (s < 60) return "just now";
    if (s < 3600) return Math.floor(s / 60) + "m ago";
    if (s < 86400) return Math.floor(s / 3600) + "h ago";
    return Math.floor(s / 86400) + "d ago";
  }
  var AUTO_MODES = ["off", "smart", "pilot"];
  function autoModeNow(localOnly) {
    var m = (P.autoMode === "off" || P.autoMode === "pilot") ? P.autoMode : "smart";
    return (localOnly && m === "pilot") ? "smart" : m;
  }
  function autoNext(cur, localOnly) {
    if (localOnly) return cur === "off" ? "smart" : "off";
    var i = AUTO_MODES.indexOf(cur);
    return AUTO_MODES[(i + 1) % AUTO_MODES.length];
  }
  function autoPillMeta(m, localOnly) {
    if (!localOnly && m === "pilot") return { cls: "mode-pilot", html: '<i class="lx-pdot"></i>Pilot', tip: "Pilot Copilot: auto-rolls & plays smart moves (tap dice/piece to take over)" };
    if (m === "smart") return { cls: "mode-smart", html: '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" style="display:block;flex:none"><path fill="currentColor" d="M9.4 1.2L3.1 9.1h4.2L6.4 14.8l6.5-8H8.6l.8-5.6z"/></svg>Auto', tip: localOnly ? "Smart Auto: auto-moves forced choices (tap each player's 🤖 button for Pilot)" : "Smart Auto: auto-moves forced choices & 18s turn timer fallback" };
    return { cls: "mode-off", html: "Auto", tip: localOnly ? "Auto Off: full manual control (tap each player's 🤖 button for Pilot)" : "Auto Off: full manual control (tap to switch to Smart Auto)" };
  }
  function autoPillHTML(ns, id, localOnly) {
    var m = autoModeNow(localOnly), o = autoPillMeta(m, localOnly);
    return '<button type="button" id="' + id + '" class="lx-pill ' + o.cls + '" data-' + ns + '="automode" title="' + o.tip + '">' + o.html + '</button>';
  }
  function fsBtnHTML() {
    var on = !!(root && root.classList.contains("as-fs"));
    var ttl = on ? "Exit full screen" : "Full screen";
    return '<button type="button" class="lx-ib as-fsbtn' + (on ? " on" : "") + '" data-as="fs" aria-label="' + ttl + '" title="' + ttl + '">' + ico(on ? "minimize" : "maximize") + '</button>';
  }
  function syncAutoBtn(el, localOnly) {
    if (!el) return;
    var m = autoModeNow(localOnly), o = autoPillMeta(m, localOnly);
    el.classList.remove("mode-off", "mode-smart", "mode-pilot", "on");
    el.classList.add(o.cls);
    el.innerHTML = o.html;
    el.title = o.tip;
  }
  function uiIco(f, emo, cls) {
    return '<img class="' + (cls || "lx-pci") + '" src="assets/' + f + '.png" alt="' + emo + '" draggable="false" onerror="this.outerHTML=\'' + emo + '\'">';
  }
  var PC_IMG = {};
  (function preloadCardArt() {
    [["gold", "pc_gold"], ["shield", "pc_shield"], ["nudge", "pc_nudge"]].forEach(function (pair) {
      try { var im = new Image(); im.src = "assets/" + pair[1] + ".png"; PC_IMG[pair[0]] = im; } catch (e) { }
    });
  })();
  /* new power card earned -> that card flies into the tray (CSS .lx-cget) */
  function cardGainFx(ft, c) {
    if (!ft) return;
    c = c || {};
    var prev = ft._cn, now = { gold: c.gold | 0, shield: c.shield | 0, nudge: c.nudge | 0 };
    ft._cn = now;
    if (!prev) return;
    ["gold", "shield", "nudge"].forEach(function (k) {
      if (now[k] > prev[k]) {
        var b = ft.querySelector('.lx-pcd[data-k="' + k + '"]');
        if (b) { b.classList.remove("lx-cget"); void b.offsetWidth; b.classList.add("lx-cget"); }
      }
    });
  }
  function seatPilotBtnHTML(ns, idx, on) {
    return '<button type="button" class="lx-pbtn' + (on ? " on" : "") + '" data-' + ns + '="seatpilot" data-k="' + idx + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + (on ? "Tap to take back manual control" : "Toggle Pilot AI for this player") + '">' +
      (on ? '<i class="lx-pdot"></i>Pilot · Stop' : uiIco("pc_pilot", "🤖") + 'Pilot') + '</button>';
  }
  var agShowcaseFast = false;
  function effSpeed() { return agShowcaseFast ? 2 : (api && api.speed ? api.speed() : P.speed); }
  function quickToolsHTML(ns) {
    var spNow = effSpeed();
    return '<div class="lx-qtools">' +
      '<button type="button" class="lx-qbtn' + (P.mute ? " muted" : "") + '" data-' + ns + '="qmute" title="' + (P.mute ? "Unmute sound" : "Mute sound") + '" aria-label="Toggle sound">' + (P.mute ? uiIco("pc_sound_off", "🔇") : uiIco("pc_sound_on", "🔊")) + '</button>' +
      '<button type="button" class="lx-qbtn" data-' + ns + '="qspeed" title="Cycle game speed">' + spNow + '×</button>' +
      '</div>';
  }
  function syncQuickTools(container) {
    if (!container) return;
    var spNow = effSpeed();
    qa("[data-sl='qmute'],[data-ld='qmute']", container).forEach(function (b) {
      b.classList.toggle("muted", !!P.mute);
      b.innerHTML = P.mute ? uiIco("pc_sound_off", "🔇") : uiIco("pc_sound_on", "🔊");
      b.title = P.mute ? "Unmute sound" : "Mute sound";
    });
    qa("[data-sl='qspeed'],[data-ld='qspeed']", container).forEach(function (b) {
      b.textContent = spNow + "×";
    });
  }
  function cycleSpeed() {
    var cur = effSpeed();
    agShowcaseFast = false;
    var nxt = cur === 1 ? 1.5 : (cur === 1.5 ? 2 : 1);
    setPref("speed", nxt); playSfx("click");
    return nxt;
  }
  function showcaseSpeedOn() {
    agShowcaseFast = true;
    emit("speed");
  }
  function showcaseSpeedOff() {
    if (!agShowcaseFast) return;
    agShowcaseFast = false;
    emit("speed");
  }
  var SHOWCASE_NAMES = ["Nova", "Blaze", "Viper", "Apex"];
  function onlineReactHTML(ns) {
    var ems = ["👏", "😂", "🔥", "😱"].map(function (em) {
      return '<button type="button" class="lx-uemo" data-' + ns + '="emo" data-k="' + em + '">' + em + '</button>';
    }).join("");
    var qcs = ["Nice!", "Oops!", "GG"].map(function (tx) {
      return '<button type="button" class="lx-qchat" data-' + ns + '="emo" data-k="' + tx + '">' + tx + '</button>';
    }).join("");
    return '<div class="lx-uemos">' + ems + qcs + '</div>';
  }
  function showHandoffBanner(wrapEl, name, col) {
    if (!wrapEl) return;
    var old = wrapEl.querySelector(".lx-handoff"); if (old) old.remove();
    var el = document.createElement("div");
    el.className = "lx-handoff";
    el.style.setProperty("--hc", col || "#fbbf24");
    el.innerHTML = '<span>🎲 ' + esc(name) + '\'s Turn</span>';
    wrapEl.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 820);
  }
  function saveJsonLS(key, obj) {
    try { if (obj == null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(obj)); } catch (e) { }
  }
  function loadJsonLS(key) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  var TURN_MS = 18000;
  function makeTurnTimer(opts) {
    var warnT = 0, expT = 0, activeKey = "", lastRun = false, lastCard = null;
    function clearCard(cd) {
      if (!cd) return;
      cd.classList.remove("lx-twarn", "lx-has-tbar");
      var b = cd.querySelector(".lx-tbar i");
      if (b) b.classList.remove("lx-trun");
    }
    function stop() {
      clearTimeout(warnT); clearTimeout(expT); warnT = 0; expT = 0; activeKey = ""; lastRun = false;
      clearCard(lastCard); lastCard = null;
    }
    function armWarn(idx, k, delay) {
      clearTimeout(warnT);
      warnT = setTimeout(function () {
        if (activeKey !== k) return;
        if (opts.isPaused && opts.isPaused()) { armWarn(idx, k, 2000); return; }
        if (lastCard) lastCard.classList.add("lx-twarn");
        if (opts.onWarn) opts.onWarn(idx);
      }, delay);
    }
    function armExpire(idx, k, delay) {
      clearTimeout(expT);
      expT = setTimeout(function () {
        if (activeKey !== k) return;
        if (opts.isPaused && opts.isPaused()) { armExpire(idx, k, 2000); return; }
        var fn = opts.onExpire;
        stop();
        if (fn) fn(idx);
      }, delay);
    }
    return {
      stop: stop,
      sync: function (idx, key, runReal) {
        if (idx < 0 || !key) { stop(); return; }
        var cd = opts.getCard(idx);
        if (!cd) { stop(); return; }
        if (activeKey === key && lastRun === !!runReal && lastCard === cd) return;
        stop();
        activeKey = key; lastRun = !!runReal; lastCard = cd;
        if (!runReal) return;
        cd.classList.add("lx-has-tbar");
        var bar = cd.querySelector(".lx-tbar i");
        if (bar) {
          bar.classList.remove("lx-trun");
          void bar.offsetWidth;
          bar.style.setProperty("--td", TURN_MS + "ms");
          bar.classList.add("lx-trun");
        }
        armWarn(idx, key, TURN_MS - 3500);
        armExpire(idx, key, TURN_MS);
      }
    };
  }
  function savedName() { return (ls(NAME_KEY) || "").trim().slice(0, 14) || "Player"; }
  function saveName(n) { var v = String(n || "").trim().slice(0, 14); if (v) lsSet(NAME_KEY, v); }
  function lookEnd() { try { var a = window.ArenaGames; if (a && a.watchLook) a.watchLook(null); if (a && a.restoreLook) a.restoreLook(); } catch (e) { } }
  function flash(col) {
    if (!cinematicFxOn()) return;
    try { var d = document.createElement("div"); d.className = "ag-flash"; d.style.setProperty("--fc", col || "#fff"); document.body.appendChild(d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 700); } catch (e) { }
  }
  var HAP = { tap: [8], select: [10], hop: [5], miss: [12, 24, 12], safe: [14, 30, 14], deploy: [16, 24, 36], turn: [18], roll: [10, 25, 10, 25, 16], six: [30, 30, 60], capture: [90, 40, 140, 40, 220], home: [40, 40, 70, 40, 120], win: [40, 40, 80, 40, 160, 60, 260], card: [12, 20, 24], gold: [20, 30, 20, 30, 50], shield: [24, 40, 24], levelup: [30, 40, 30, 40, 30, 40, 160], error: [40, 30, 40] };
  var iosSw = null;
  function iosTick() {   /* iOS Safari has no navigator.vibrate: a hidden "switch" checkbox gives a native tick when toggled inside a tap */
    try {
      if (!iosSw || !iosSw.isConnected) {
        var l = document.createElement("label"); l.setAttribute("aria-hidden", "true"); l.style.cssText = "position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none";
        var i = document.createElement("input"); i.type = "checkbox"; i.setAttribute("switch", ""); i.tabIndex = -1; l.appendChild(i); document.body.appendChild(l); iosSw = l;
      }
      iosSw.click();
    } catch (e) { }
  }
  function vibrate(pat) {
    if (!P.haptic || document.hidden) return;
    try {
      if (typeof pat === "string") pat = HAP[pat] || [10];
      var a = typeof pat === "number" ? [pat] : (pat && pat.length ? pat.slice() : [10]);
      var f = P.hpow === "soft" ? 0.55 : P.hpow === "strong" ? 1.7 : 1;
      a = a.map(function (x, i) { x = +x || 0; return i % 2 ? Math.min(300, x) : Math.min(500, Math.max(4, Math.round(x * f))); });
      if (navigator.vibrate) { navigator.vibrate(a); return; }
      var t = 0, i;
      for (i = 0; i < a.length && i < 10; i += 2) { if (t === 0) iosTick(); else setTimeout(iosTick, t); t += a[i] + (a[i + 1] || 0); }
    } catch (e) { }
  }

  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return new Promise(function (ok, no) {
      try {
        var a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select();
        var r = document.execCommand("copy"); a.remove(); r ? ok() : no();
      } catch (e) { no(e); }
    });
  }

  function loadDefaults() { var p = {}, k; for (k in DEFAULTS) p[k] = DEFAULTS[k]; return p; }
  function loadPrefs() {
    var p = loadDefaults(), s = null;
    try { s = JSON.parse(ls(LS_KEY) || ls(LS_OLD) || "null"); } catch (e) { s = null; }
    if (s && typeof s === "object") {
      if (has(TABS, s.tab)) p.tab = s.tab;
      if (typeof s.open === "boolean") p.open = s.open;
      if (has(CZ_TABS, s.czTab)) p.czTab = s.czTab;
      if (has(STYLES, s.style)) p.style = s.style;
      if (BOARD_IDS.indexOf(s.board) >= 0) p.board = s.board;
      if (has(PIECES, s.piece)) p.piece = s.piece;
      if (PALETTE_IDS.indexOf(s.palette) >= 0) p.palette = s.palette;
      if (has(DICE_SKINS, s.dice)) p.dice = s.dice;
      if (has(TRAILS, s.trail)) p.trail = s.trail;
      if (has(CENTERS, s.center)) p.center = s.center;
      if (has(SFX_PACKS, s.sfx)) p.sfx = s.sfx;
      if (has(MUS_TRACKS, s.track)) p.track = s.track;
      if (s.hpow === "soft" || s.hpow === "normal" || s.hpow === "strong") p.hpow = s.hpow;
      if (s.speed === 1 || s.speed === 1.5 || s.speed === 2) p.speed = s.speed;
      if (typeof s.mute === "boolean") p.mute = s.mute;
      if (typeof s.volume === "number" && s.volume >= 0 && s.volume <= 100) p.volume = Math.round(s.volume);
      if (typeof s.haptic === "boolean") p.haptic = s.haptic;
      if (s.dpos === "left" || s.dpos === "center" || s.dpos === "right" || s.dpos === "split") p.dpos = s.dpos;
      if (typeof s.cam === "boolean" || CAM_MODES.indexOf(s.cam) >= 0) p.cam = normCam(s.cam);
      if (CAM_POWS.indexOf(s.camPow) >= 0) p.camPow = s.camPow;
      if (["classic", "dramatic", "cartoon", "horror", "quick", "venom", "inferno", "electric", "frost"].indexOf(s.biteStyle) >= 0) p.biteStyle = s.biteStyle;
      if (typeof s.eco === "boolean") p.eco = s.eco;
      if (typeof s.powerCards === "boolean") p.powerCards = s.powerCards;
      if (typeof s.cinematicFx === "boolean") p.cinematicFx = s.cinematicFx;
      if (typeof s.wildSnakes === "boolean") p.wildSnakes = s.wildSnakes;
      if (typeof s.audioDyn === "boolean") p.audioDyn = s.audioDyn;
      if (typeof s.autoRotate === "boolean") p.autoRotate = s.autoRotate;
      if (typeof s.wakeLock === "boolean") p.wakeLock = s.wakeLock;
      if (typeof s.backGuard === "boolean") p.backGuard = s.backGuard;
      if (typeof s.music === "number" && s.music >= 0 && s.music <= 100) p.music = Math.round(s.music);
      if (s.autoMode === "off" || s.autoMode === "smart" || s.autoMode === "pilot") { p.autoMode = s.autoMode; p.autoMove = s.autoMode !== "off"; }
      else if (typeof s.autoMove === "boolean") { p.autoMove = s.autoMove; p.autoMode = s.autoMove ? "smart" : "off"; }
      if (typeof s.hints === "boolean") p.hints = s.hints;
    }
    return p;
  }
  function savePrefs() { lsSet(LS_KEY, JSON.stringify(P)); }
  function copyPrefs() { var o = {}, k; for (k in P) o[k] = P[k]; return o; }

  /* ---------- Firebase helper (shared with quiz_arena.js) ---------- */
  function loadFb() {
    if (FBP) return FBP;
    FBP = Promise.all([
      import(FB_V + "firebase-app.js"),
      import(FB_V + "firebase-firestore.js"),
      import(FB_V + "firebase-auth.js")
    ]).then(function (m) {
      var A = m[0], F = m[1], U = m[2], app;
      if (A.getApps().length) app = A.getApps()[0];
      else {
        var c = typeof window.getActiveFirebaseConfig === "function" ? window.getActiveFirebaseConfig() : null;
        if (!c || !c.projectId) throw { code: "no-config" };
        app = A.initializeApp(c);
      }
      var auth = U.getAuth(app), db = F.getFirestore(app);
      return (auth.authStateReady ? auth.authStateReady() : Promise.resolve()).then(function () {
        return auth.currentUser || U.signInAnonymously(auth).then(function (cr) { return cr.user; });
      }).then(function (user) { return { F: F, db: db, uid: user.uid }; });
    }).catch(function (e) { FBP = null; throw e; });
    return FBP;
  }
  function fbErr(e) {
    var c = (e && e.code) || "";
    if (c === "nf") return "Room not found. Check the 4-digit code.";
    if (c === "wrong-game") return "That room is for a different game.";
    if (c === "started") return "That match has already started.";
    if (c === "full") return "That room is already full.";
    if (c === "no-code") return "Couldn't generate a free room code. Try again.";
    if (c === "permission-denied") return "Room unavailable or expired.";
    return "Connection error. Check your internet.";
  }

  /* ---------- colour helpers ---------- */
  function parseColor(c) {
    var m;
    if (typeof c !== "string") return null;
    if ((m = /^#([0-9a-f]{3})$/i.exec(c))) return [parseInt(m[1].charAt(0) + m[1].charAt(0), 16), parseInt(m[1].charAt(1) + m[1].charAt(1), 16), parseInt(m[1].charAt(2) + m[1].charAt(2), 16)];
    if ((m = /^#([0-9a-f]{6})$/i.exec(c))) return [parseInt(m[1].substr(0, 2), 16), parseInt(m[1].substr(2, 2), 16), parseInt(m[1].substr(4, 2), 16)];
    if ((m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(c))) return [+m[1], +m[2], +m[3]];
    return null;
  }
  function shade(c, p) {
    var rgb = parseColor(c); if (!rgb) return c;
    var t = p < 0 ? 0 : 255, a = Math.abs(p);
    return "rgb(" + Math.round(rgb[0] + (t - rgb[0]) * a) + "," + Math.round(rgb[1] + (t - rgb[1]) * a) + "," + Math.round(rgb[2] + (t - rgb[2]) * a) + ")";
  }
  function alpha(c, a) {
    var rgb = parseColor(c); if (!rgb) return c;
    return "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + a + ")";
  }

  /* ---------- board themes & palettes ---------- */
  function getBoard(id) {
    id = id || P.board;
    var t = id === "auto" ? (bright() ? BOARDS.auto_light : BOARDS.auto_dark) : (BOARDS[id] || BOARDS.auto_dark), o = { id: id }, k;
    for (k in t) o[k] = t[k];
    if (id === "auto") o.name = "Auto";
    o.modern = P.style === "modern";
    return o;
  }
  /* ---------- custom colour picker (shared by Ludo & Snakes & Ladders setup) ---------- */
  var COLOR_CHOICES = ["#ef4444", "#f97316", "#f59e0b", "#facc15", "#a3e635", "#22c55e", "#10b981",
    "#14b8a6", "#06b6d4", "#38bdf8", "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7", "#d946ef",
    "#ec4899", "#f43f5e", "#92400e", "#64748b", "#1f2937"];
  var cpCssDone = false;
  function cpCss() {
    if (cpCssDone) return; cpCssDone = true;
    var st = document.createElement("style"), R = "#quiz-arena-root ";
    st.textContent = [
      R + ".cp-wrap{margin-top:10px;padding:10px;border-radius:16px;background:var(--ag-bg2);border:1.5px solid var(--ag-bd)}",
      R + ".cp-head{display:flex;align-items:center;gap:7px;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--ag-t2);margin-bottom:10px}",
      R + ".cp-head i{width:14px;height:14px;border-radius:50%;background:var(--c);box-shadow:0 0 0 2px rgba(255,255,255,.8)}",
      R + ".cp-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:9px}",
      R + ".cp-sw{position:relative;display:block;aspect-ratio:1;width:100%;padding:0;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:var(--c);box-shadow:inset 0 -4px 6px rgba(0,0,0,.22),inset 0 3px 4px rgba(255,255,255,.35),0 3px 6px -3px rgba(0,0,0,.55);transition:transform .15s}",
      R + ".cp-sw:active:not(:disabled){transform:scale(.88)}",
      R + ".cp-sw.on{outline:3px solid var(--ag-ac,#f59e0b);outline-offset:2px;transform:scale(1.08)}",
      R + ".cp-sw.used{opacity:.78;box-shadow:inset 0 0 0 2px rgba(255,255,255,.95),0 2px 6px rgba(0,0,0,.45)}",
      R + ".cp-sw.used::after{content:'⇄';position:absolute;inset:0;display:grid;place-items:center;font-size:12px;font-weight:900;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.85)}",
      R + ".cp-qrow{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}",
      R + ".cp-qbtn{display:flex;align-items:center;justify-content:center;gap:5px;padding:6px 4px;border-radius:12px;border:1.5px solid var(--ag-bd);background:var(--ag-bg);font-size:11px;font-weight:800;transition:transform .14s,border-color .18s,background .18s}",
      R + ".cp-qbtn:active{transform:scale(.94)}",
      R + ".cp-qbtn.on{border-color:var(--ag-onb);background:var(--ag-on);box-shadow:0 0 0 1px var(--ag-onb)}",
      R + ".cp-qdot{width:15px;height:15px;border-radius:50%;flex:none;background:var(--c);border:1.5px solid rgba(255,255,255,.9);box-shadow:0 2px 5px -1px rgba(0,0,0,.45)}",
      R + ".cp-qswp{font-size:10px;opacity:.75}",
      R + ".cp-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}",
      R + ".cp-more{font-size:11px;font-weight:800;padding:.38rem .75rem;border-radius:999px;background:var(--ag-bg);border:1px solid var(--ag-bd);color:var(--ag-t2)}",
      R + ".cp-custom{display:grid;place-items:center;overflow:hidden;background:conic-gradient(#f43f5e,#f59e0b,#facc15,#22c55e,#06b6d4,#6366f1,#d946ef,#f43f5e)}",
      R + ".cp-custom span{font-weight:900;font-size:18px;line-height:1;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7);pointer-events:none}",
      R + ".cp-custom input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0}",
      R + ".cp-reset{font-size:11px;font-weight:800;padding:.38rem .75rem;border-radius:999px;background:var(--ag-bg);border:1px solid var(--ag-bd)}",
      R + ".cp-pawn{border:0;padding:0;cursor:pointer;transition:transform .15s}",
      R + ".cp-pawn:active{transform:scale(.85)}",
      R + ".cp-pawn.sel{outline:3px solid var(--ag-ac,#f59e0b);outline-offset:2px}",
      R + ".cp-hint{text-transform:none;letter-spacing:0;font-weight:600;opacity:.7}",
      R + ".cp-pawn{position:relative;display:grid;place-items:center;overflow:visible}",
      R + ".cp-row-cv{display:block;width:26px;height:26px;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}",
      R + ".cp-psec{margin-top:10px;padding-top:9px;border-top:1px solid var(--ag-bd)}",
      R + ".cp-psec.solo{margin-top:0;padding-top:0;border-top:0}",
      R + ".cp-pgrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;max-height:178px;overflow-y:auto;padding:2px 1px;touch-action:pan-y;-webkit-overflow-scrolling:touch}",
      R + ".cp-pbtn{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 2px 3px;border-radius:11px;border:1.5px solid var(--ag-bd);background:var(--ag-bg);min-width:0;transition:transform .12s,border-color .16s,background .16s}",
      R + ".cp-pbtn:active{transform:scale(.92)}",
      R + ".cp-pbtn.on{border-color:var(--ag-onb);background:var(--ag-on);box-shadow:0 0 0 1px var(--ag-onb)}",
      R + ".cp-pbtn span{font-size:8.5px;line-height:1.1;font-weight:800;color:var(--ag-t2);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      R + ".cp-pbtn.on span{color:var(--ag-actx)}",
      R + ".cp-pcv{display:block;width:32px;height:32px;pointer-events:none}",
      R + ".cp-mix{display:inline-flex;align-items:center;gap:3px;padding:3px 9px;border-radius:999px;border:1px solid var(--ag-onb);background:var(--ag-on);color:var(--ag-actx);font-size:10px;line-height:1.15;font-weight:800;text-transform:none;letter-spacing:0;white-space:nowrap;flex:none}",
      R + ".cp-mix:active{transform:scale(.93)}",
      R + ".cp-lob-btn{flex:none;display:inline-flex;align-items:center;gap:3px;padding:4px 7px;border-radius:999px;border:1px solid var(--ag-onb);background:var(--ag-on);color:var(--ag-actx);font-size:10px;font-weight:800;white-space:nowrap}",
      R + ".cp-lob-btn.on{background:linear-gradient(135deg,#fde047,#f59e0b);color:#1f1300!important;border-color:#fef08a}",
      R + ".cp-lob-btn:active{transform:scale(.93)}",
      R + ".cp-mix-row{display:inline-flex;align-items:center;gap:4px;flex:none}",
      R + ".cp-avcats{display:flex;gap:4px;overflow-x:auto;padding-bottom:5px;margin-bottom:4px;scrollbar-width:none}",
      R + ".cp-avcats::-webkit-scrollbar{display:none}",
      R + ".cp-avcat{flex:none;padding:3px 8px;border-radius:999px;border:1px solid var(--ag-bd);background:var(--ag-bg);color:var(--ag-t2);font-size:9.5px;font-weight:800;transition:.14s}",
      R + ".cp-avcat.on{background:var(--ag-on);border-color:var(--ag-onb);color:var(--ag-actx)}",
      R + ".cp-avcv{display:block;width:32px;height:32px;border-radius:50%;pointer-events:none;background:rgba(2,6,23,.28)}",
      R + ".cp-lob-av{width:26px;height:26px;border-radius:50%;overflow:hidden;flex:none;display:grid;place-items:center;background:rgba(15,23,42,.38);border:1.5px solid rgba(255,255,255,.55);font-size:11px;font-weight:900}"
    ].join("\n");
    document.head.appendChild(st);
  }
  function hex6(c) { var r = parseColor(c); if (!r) return "#888888"; return "#" + r.map(function (v) { var x = v.toString(16); return x.length < 2 ? "0" + x : x; }).join(""); }
  function colorPickerHTML(ns, cur, taken, title, quickCols, moreOpen) {
    cpCss();
    cur = hex6(cur);
    taken = (taken || []).map(hex6);
    var qCols = (quickCols && quickCols.length >= 4 ? quickCols.slice(0, 4) : getPalette().slice(0, 4)).map(hex6);
    var qNames = ["Red", "Green", "Yellow", "Blue"];
    var h = '<div class="cp-wrap" style="--c:' + cur + '"><div class="cp-head"><i></i>' + title + ' · colour <span class="cp-hint" style="margin-left:auto">tap used to swap ⇄</span></div>';
    h += '<div class="cp-qrow">';
    qCols.forEach(function (c, qi) {
      var isCur = c === cur, isUsed = taken.indexOf(c) >= 0 && !isCur;
      h += '<button type="button" class="cp-qbtn' + (isCur ? " on" : "") + '" data-' + ns + '="qcolor" data-k="' + c + '" data-qi="' + qi + '" style="--c:' + c + '">' +
        '<span class="cp-qdot"></span><span>' + qNames[qi] + '</span>' + (isUsed ? '<span class="cp-qswp">⇄</span>' : '') + '</button>';
    });
    h += '</div>';
    if (moreOpen) {
      h += '<div class="cp-grid">';
      COLOR_CHOICES.forEach(function (c) {
        var used = taken.indexOf(c) >= 0 && c !== cur;
        h += '<button type="button" class="cp-sw' + (c === cur ? " on" : "") + (used ? " used" : "") + '" data-' + ns + '="color" data-k="' + c + '" style="--c:' + c + '" aria-label="Colour ' + c + '" title="' + (used ? "Tap to swap colour" : "Pick colour") + '"></button>';
      });
      h += '<label class="cp-sw cp-custom" title="Pick any colour"><input type="color" data-' + ns + '-cc="1" value="' + cur + '"><span>+</span></label></div>';
    }
    h += '<div class="cp-foot"><button type="button" class="cp-more" data-' + ns + '="cpmore">' + (moreOpen ? "Hide shades ▴" : "More shades &amp; wheel ▾") + '</button>' +
      '<button type="button" class="cp-reset" data-' + ns + '="colorreset">Reset</button></div>';
    if (arguments.length >= 7 && arguments[6] !== false) {
      h += piecePickerInnerHTML(ns, arguments[6] || "", cur, false);
    }
    if (arguments.length >= 8 && arguments[7] !== false) {
      h += avatarPickerInnerHTML(ns, arguments[7] || "", false, arguments[8] || "all");
    }
    h += '</div>';
    return h;
  }
  function pieceLabelOf(id) {
    if (!id) return "Studio Default";
    var list = (api.pieceList && api.pieceList()) || PIECES;
    for (var i = 0; i < list.length; i++) if (list[i][0] === id) return list[i][1];
    return id;
  }
  function piecePickerInnerHTML(ns, curPiece, curColor, isLobby) {
    cpCss();
    if (api.ensureAllPiecePacks) api.ensureAllPiecePacks();
    var list = (api.pieceList && api.pieceList()) || PIECES;
    var act = isLobby ? "lobpiece" : "piece";
    var h = '<div class="cp-psec' + (isLobby ? " solo" : "") + '"><div class="cp-head" style="margin-bottom:7px"><span>♟️ Piece · <b>' + esc(pieceLabelOf(curPiece)) + '</b></span>' +
      (isLobby ? '' : '<button type="button" class="cp-mix" style="margin-left:auto" data-' + ns + '="mixpieces">🎲 Mix All</button>') + '</div>';
    h += '<div class="cp-pgrid">';
    h += '<button type="button" class="cp-pbtn' + (!curPiece ? " on" : "") + '" data-' + ns + '="' + act + '" data-k="" title="Follow Arena Studio default">' +
      '<canvas class="cp-pcv" data-pc="" data-col="' + esc(curColor) + '"></canvas><span>✨ Studio</span></button>';
    for (var i = 0; i < list.length; i++) {
      var pid = list[i][0], pnm = list[i][1];
      h += '<button type="button" class="cp-pbtn' + (curPiece === pid ? " on" : "") + '" data-' + ns + '="' + act + '" data-k="' + esc(pid) + '" title="' + esc(pnm) + '">' +
        '<canvas class="cp-pcv" data-pc="' + esc(pid) + '" data-col="' + esc(curColor) + '"></canvas><span>' + esc(pnm) + '</span></button>';
    }
    h += '</div></div>';
    return h;
  }
  function paintPiecePickers(container) {
    cpCss();
    var scope = container || root;
    if (!scope) return;
    var dpr0 = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    qa(".cp-pcv,.cp-row-cv", scope).forEach(function (cv0) {
      var isRow = cv0.classList.contains("cp-row-cv");
      var s = isRow ? 26 : 32, c = cv0.getContext && cv0.getContext("2d"); if (!c) return;
      if (cv0.width !== Math.round(s * dpr0) || cv0.height !== Math.round(s * dpr0)) {
        cv0.width = Math.round(s * dpr0); cv0.height = Math.round(s * dpr0);
      }
      cv0.style.width = s + "px"; cv0.style.height = s + "px";
      c.setTransform(dpr0, 0, 0, dpr0, 0, 0);
      c.clearRect(0, 0, s, s);
      var pc = cv0.getAttribute("data-pc") || null;
      var col = cv0.getAttribute("data-col") || "#38bdf8";
      api.drawToken(c, s / 2, s / 2 + 1, isRow ? 9.5 : 12, col, pc, null, 0);
    });
  }
  function mixUniquePieces(count) {
    var list = ((api.pieceList && api.pieceList()) || PIECES).map(function (x) { return x[0]; });
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    }
    var out = {};
    for (var k = 0; k < count; k++) {
      out[k] = list[k % list.length];
      if (api.ensurePieceArt) api.ensurePieceArt(out[k]);
    }
    return out;
  }
  function avatarLabelOf(id) {
    if (!id) return "Studio Default";
    if (id === "auto") return "Letter";
    var list = (api.avatarList && api.avatarList()) || [];
    for (var i = 0; i < list.length; i++) if (list[i][0] === id) return list[i][1];
    return id;
  }
  function avatarPickerInnerHTML(ns, curAv, isLobby, avCat) {
    cpCss();
    if (api.ensureAllAvatarPacks) api.ensureAllAvatarPacks();
    var list = (api.avatarList && api.avatarList()) || [];
    var act = isLobby ? "lobavatar" : "avatar";
    var catAct = isLobby ? "lobavcat" : "avcat";
    var catNow = avCat || "all";
    var cats = [["all", "All"], ["classic", "Classic"], ["adv", "Adventure"], ["fantasy", "Fantasy"], ["girls", "Girls"]];
    var h = '<div class="cp-psec' + (isLobby ? " solo" : "") + '"><div class="cp-head" style="margin-bottom:6px"><span>🎭 Avatar · <b>' + esc(avatarLabelOf(curAv)) + '</b></span>' +
      (isLobby ? '' : '<button type="button" class="cp-mix" style="margin-left:auto" data-' + ns + '="mixavatars">🎲 Mix All</button>') + '</div>';
    h += '<div class="cp-avcats">' + cats.map(function (ct) {
      return '<button type="button" class="cp-avcat' + (catNow === ct[0] ? " on" : "") + '" data-' + ns + '="' + catAct + '" data-k="' + ct[0] + '">' + ct[1] + '</button>';
    }).join("") + '</div>';
    h += '<div class="cp-pgrid">';
    if (catNow === "all") {
      h += '<button type="button" class="cp-pbtn' + (!curAv ? " on" : "") + '" data-' + ns + '="' + act + '" data-k="" title="Follow Arena Studio / Auto">' +
        '<canvas class="cp-avcv" data-av=""></canvas><span>✨ Studio</span></button>';
    }
    for (var i = 0; i < list.length; i++) {
      var aid = list[i][0], anm = list[i][1], acat = list[i][2] || "classic";
      if (catNow !== "all" && acat !== catNow) continue;
      h += '<button type="button" class="cp-pbtn' + (curAv === aid ? " on" : "") + '" data-' + ns + '="' + act + '" data-k="' + esc(aid) + '" title="' + esc(anm) + '">' +
        '<canvas class="cp-avcv" data-av="' + esc(aid) + '"></canvas><span>' + esc(anm) + '</span></button>';
    }
    h += '</div></div>';
    return h;
  }
  function paintAvatarPickers(container) {
    cpCss();
    var scope = container || root;
    if (!scope) return;
    var dpr0 = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    qa(".cp-avcv", scope).forEach(function (cv0) {
      var s = 32, c = cv0.getContext && cv0.getContext("2d"); if (!c) return;
      if (cv0.width !== Math.round(s * dpr0) || cv0.height !== Math.round(s * dpr0)) {
        cv0.width = Math.round(s * dpr0); cv0.height = Math.round(s * dpr0);
      }
      cv0.style.width = s + "px"; cv0.style.height = s + "px";
      c.setTransform(dpr0, 0, 0, dpr0, 0, 0);
      c.clearRect(0, 0, s, s);
      var av = cv0.getAttribute("data-av") || "";
      var eff = av || (api.getAvatar ? api.getAvatar() : "");
      var sp = (eff && eff !== "auto" && api.getAvatarSprite) ? api.getAvatarSprite(eff) : null;
      if (sp) {
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
        c.drawImage(sp, 1, 1, s - 2, s - 2);
      } else {
        c.fillStyle = "rgba(255,255,255,.85)";
        c.font = "900 13px sans-serif";
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(av === "auto" ? "A" : (av ? av.charAt(0).toUpperCase() : "✨"), s / 2, s / 2 + 0.5);
      }
    });
  }
  function mixUniqueAvatars(count) {
    var list = ((api.avatarList && api.avatarList()) || []).map(function (x) { return x[0]; }).filter(function (id) { return id && id !== "auto" && id !== "robot"; });
    if (!list.length) return {};
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    }
    var out = {};
    for (var k = 0; k < count; k++) {
      out[k] = list[k % list.length];
      if (api.ensureAvatarArt) api.ensureAvatarArt(out[k]);
    }
    return out;
  }
  function preloadPlayerPieces(pls) {
    if (!pls || !api.ensurePieceArt) return;
    for (var i = 0; i < pls.length; i++) if (pls[i] && pls[i].piece) api.ensurePieceArt(pls[i].piece);
  }
  function preloadPlayerAvatars(pls) {
    if (!pls || !api.ensureAvatarArt) return;
    for (var i = 0; i < pls.length; i++) if (pls[i] && pls[i].avatar) api.ensureAvatarArt(pls[i].avatar);
  }
  function loadSeatPieces(key) {
    var o = loadJsonLS(key), out = {}, k;
    if (o && typeof o === "object") {
      for (k in o) if (/^[0-3]$/.test(k) && typeof o[k] === "string" && o[k]) out[+k] = o[k];
    }
    return out;
  }
  function saveSeatPieces(key, obj) {
    var clean = {}, k;
    if (obj && typeof obj === "object") {
      for (k in obj) if (/^[0-3]$/.test(k) && typeof obj[k] === "string" && obj[k]) clean[k] = obj[k];
    }
    saveJsonLS(key, Object.keys(clean).length ? clean : null);
  }

  function getPalette(id) {
    if (!id) { try { var sp = window.ArenaStudio && window.ArenaStudio.getPalette && window.ArenaStudio.getPalette(); if (sp && sp.length >= 4) return sp.slice(); } catch (e) { } }   /* the Studio owns the live palette choice */
    var p = PALETTES[id || P.palette] || PALETTES.classic;
    return p.colors.slice();
  }
  function rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function paintBoardBg(ctx, x, y, w, h, radius, boardId) {
    if (!ctx) return;
    var b = getBoard(boardId), r = radius == null ? Math.min(w, h) * 0.04 : radius, g, i, j, n, st;
    ctx.save();
    rr(ctx, x, y, w, h, r);
    g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, b.base); g.addColorStop(1, b.base2);
    ctx.fillStyle = g; ctx.fill(); ctx.clip();

    // Procedural theme textures
    if (b.tex === "wood") {
      ctx.strokeStyle = "rgba(40,20,5,0.16)"; ctx.lineWidth = Math.max(1, w * 0.004);
      for (i = 0; i < 18; i++) {
        var yy = y + (i / 18) * h;
        ctx.beginPath(); ctx.moveTo(x, yy);
        ctx.bezierCurveTo(x + w * 0.33, yy + Math.sin(i * 1.4) * h * 0.025, x + w * 0.66, yy - Math.cos(i) * h * 0.025, x + w, yy + Math.sin(i) * h * 0.015);
        ctx.stroke();
      }
    } else if (b.tex === "felt") {
      ctx.strokeStyle = "rgba(255,255,255,0.06)"; ctx.lineWidth = 1;
      for (i = 0; i < w + h; i += Math.max(8, w * 0.03)) {
        ctx.beginPath(); ctx.moveTo(x + i, y); ctx.lineTo(x, y + i); ctx.stroke();
      }
      ctx.strokeStyle = alpha(b.accent, 0.45); ctx.lineWidth = Math.max(1.5, w * 0.004); ctx.setLineDash([6, 5]);
      rr(ctx, x + w * 0.02, y + h * 0.02, w * 0.96, h * 0.96, r * 0.8); ctx.stroke(); ctx.setLineDash([]);
    } else if (b.tex === "ice") {
      ctx.strokeStyle = alpha("#ffffff", 0.2); ctx.lineWidth = Math.max(1, w * 0.003);
      for (i = 0; i < 10; i++) {
        var ix = x + w * ((i * 0.37 + 0.11) % 1), iy = y + h * ((i * 0.61 + 0.07) % 1);
        ctx.beginPath(); ctx.moveTo(ix, iy);
        for (j = 1; j < 4; j++) ctx.lineTo(ix + Math.cos(i * 2 + j * 1.3) * w * 0.07 * j, iy + Math.sin(i * 3 + j * 1.1) * h * 0.06 * j);
        ctx.stroke();
      }
      g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, "rgba(255,255,255,0.12)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(125,211,252,0.14)"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else if (b.tex === "stars") {
      g = ctx.createRadialGradient(x + w * 0.3, y + h * 0.25, 0, x + w * 0.3, y + h * 0.25, w * 0.6); g.addColorStop(0, "rgba(192,132,252,0.32)"); g.addColorStop(1, "rgba(192,132,252,0)"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      g = ctx.createRadialGradient(x + w * 0.8, y + h * 0.8, 0, x + w * 0.8, y + h * 0.8, w * 0.55); g.addColorStop(0, "rgba(56,189,248,0.24)"); g.addColorStop(1, "rgba(56,189,248,0)"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      for (i = 0; i < 90; i++) { ctx.fillStyle = "rgba(255,255,255," + (0.25 + (i % 5) * 0.14) + ")"; ctx.beginPath(); ctx.arc(x + w * ((i * 0.618034) % 1), y + h * ((i * 0.2718 + i * i * 0.0013) % 1), w * (0.0012 + (i % 4) * 0.0008), 0, 6.2832); ctx.fill(); }
    } else if (b.tex === "candy") {
      for (i = 0; i < 11; i++) for (j = 0; j < 11; j++) { ctx.fillStyle = (i + j) % 2 ? "rgba(251,113,133,0.13)" : "rgba(56,189,248,0.13)"; ctx.beginPath(); ctx.arc(x + (i + 0.5) * w / 11, y + (j + 0.5) * h / 11, w * 0.018, 0, 6.2832); ctx.fill(); }
    } else if (b.tex === "matrixrain") {
      for (i = 0; i < 26; i++) for (j = 0; j < 9; j++) { ctx.fillStyle = "rgba(34,197,94," + (0.05 + ((i * 7 + j * 3) % 10) * 0.018) + ")"; ctx.fillRect(x + w * (i + 0.4) / 26, y + h * ((j * 0.12 + i * 0.317) % 1), w * 0.007, h * 0.026); }
    } else if (b.tex === "waves") {
      ctx.strokeStyle = alpha(b.glow, 0.14); ctx.lineWidth = Math.max(1.2, w * 0.004);
      for (i = 1; i < 9; i++) {
        var wy = y + (i / 9) * h;
        ctx.beginPath();
        for (j = 0; j <= 16; j++) {
          var wx = x + (j / 16) * w, offY = Math.sin(j * 0.9 + i) * h * 0.018;
          if (j) ctx.lineTo(wx, wy + offY); else ctx.moveTo(wx, wy + offY);
        }
        ctx.stroke();
      }
    } else if (b.tex === "filigree") {
      ctx.strokeStyle = alpha(b.accent, 0.24); ctx.lineWidth = Math.max(1.2, w * 0.004);
      rr(ctx, x + w * 0.025, y + h * 0.025, w * 0.95, h * 0.95, r * 0.75); ctx.stroke();
      var corners = [[x + w * 0.05, y + h * 0.05], [x + w * 0.95, y + h * 0.05], [x + w * 0.05, y + h * 0.95], [x + w * 0.95, y + h * 0.95]];
      for (i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(corners[i][0], corners[i][1], w * 0.06, 0, TAU); ctx.stroke();
      }
    } else if (b.tex === "sakura") {
      var pts = [[0.14, 0.18], [0.84, 0.14], [0.22, 0.82], [0.86, 0.78], [0.5, 0.12], [0.5, 0.88]];
      ctx.fillStyle = "rgba(244,114,182,0.22)";
      for (i = 0; i < pts.length; i++) {
        ctx.save(); ctx.translate(x + pts[i][0] * w, y + pts[i][1] * h); ctx.rotate(i * 1.1);
        for (j = 0; j < 5; j++) { ctx.rotate(TAU / 5); ctx.beginPath(); ctx.ellipse(0, -w * 0.024, w * 0.011, w * 0.02, 0, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
    } else if (b.tex === "lava") {
      g = ctx.createRadialGradient(x + w * 0.5, y + h * 0.5, w * 0.05, x + w * 0.5, y + h * 0.5, w * 0.75);
      g.addColorStop(0, "rgba(249,115,22,0.28)"); g.addColorStop(0.55, "rgba(220,38,38,0.12)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "rgba(251,146,60,0.25)"; ctx.lineWidth = Math.max(1.5, w * 0.005);
      ctx.beginPath(); ctx.moveTo(x, y + h * 0.25); ctx.lineTo(x + w * 0.3, y + h * 0.42); ctx.lineTo(x + w * 0.65, y + h * 0.34); ctx.lineTo(x + w, y + h * 0.62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + w * 0.18, y + h); ctx.lineTo(x + w * 0.48, y + h * 0.68); ctx.lineTo(x + w * 0.82, y + h * 0.8); ctx.stroke();
    } else if (b.tex === "aurora") {
      var a1 = ctx.createRadialGradient(x + w * 0.2, y + h * 0.2, 0, x + w * 0.2, y + h * 0.2, w * 0.7);
      a1.addColorStop(0, "rgba(45,212,191,0.28)"); a1.addColorStop(1, "rgba(45,212,191,0)");
      ctx.fillStyle = a1; ctx.fillRect(x, y, w, h);
      var a2 = ctx.createRadialGradient(x + w * 0.82, y + h * 0.78, 0, x + w * 0.82, y + h * 0.78, w * 0.7);
      a2.addColorStop(0, "rgba(168,85,247,0.32)"); a2.addColorStop(1, "rgba(168,85,247,0)");
      ctx.fillStyle = a2; ctx.fillRect(x, y, w, h);
    } else if (b.tex === "pixel") {
      n = 15; st = w / n; ctx.strokeStyle = "rgba(74,222,128,0.14)"; ctx.lineWidth = 1; ctx.beginPath();
      for (i = 1; i < n; i++) { ctx.moveTo(x + i * st, y); ctx.lineTo(x + i * st, y + h); }
      for (i = 1; i * st < h; i++) { ctx.moveTo(x, y + i * st); ctx.lineTo(x + w, y + i * st); }
      ctx.stroke();
    }

    if (b.modern) {
      if (b.tex === "grid") {
        n = 12; st = w / n; ctx.strokeStyle = alpha(b.glow, b.dark ? 0.11 : 0.12); ctx.lineWidth = 1; ctx.beginPath();
        for (i = 1; i < n; i++) { ctx.moveTo(x + i * st, y); ctx.lineTo(x + i * st, y + h); }
        for (i = 1; i * st < h; i++) { ctx.moveTo(x, y + i * st); ctx.lineTo(x + w, y + i * st); }
        ctx.stroke();
      }
      g = ctx.createRadialGradient(x + w * 0.85, y + h * 0.1, 0, x + w * 0.85, y + h * 0.1, Math.max(w, h) * 0.72);
      g.addColorStop(0, alpha(b.glow, 0.24)); g.addColorStop(1, alpha(b.glow, 0));
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else {
      g = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.3, x + w / 2, y + h / 2, Math.max(w, h) * 0.8);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.26)");
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    }
    ctx.restore();

    ctx.save(); rr(ctx, x, y, w, h, r);
    if (b.modern) {
      ctx.strokeStyle = alpha(b.accent, 0.85); ctx.lineWidth = Math.max(1.5, w * 0.007);
      ctx.shadowColor = alpha(b.glow, 0.9); ctx.shadowBlur = Math.max(6, w * 0.022);
    } else {
      ctx.strokeStyle = b.frame; ctx.lineWidth = Math.max(3, w * 0.014);
    }
    ctx.stroke(); ctx.restore();
  }

  /* ---------- unified 8-piece 3D/glossy token painter (used by Ludo, Snakes & Studio) ---------- */
  function drawToken(ctx, x, y, r, color, shape, style, lift) {
    if (!ctx) return;
    r = r > 0 ? r : 12; color = color || "#38bdf8"; lift = lift || 0;
    if (!has(PIECES, shape)) shape = P.piece;
    var modern = (style === "classic" || style === "modern" ? style : P.style) === "modern";
    var dk = shade(color, -0.5), md = shade(color, -0.08), lt = shade(color, 0.5), g, i, a;

    ctx.save();
    // dynamic ground shadow
    var shAlpha = Math.max(0.12, (modern ? 0.32 : 0.38) - lift / (r * 5));
    var shScale = Math.max(0.45, 0.74 - lift / (r * 2.6 + 1) * 0.25);
    ctx.fillStyle = "rgba(0,0,0," + shAlpha.toFixed(3) + ")";
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.66, r * shScale, r * 0.23, 0, 0, TAU); ctx.fill();

    y -= lift;
    ctx.translate(x, y);
    ctx.lineJoin = "round"; ctx.lineCap = "round";

    if (shape === "pawn") {
      // Signature glossy bell-shaped Ludo pawn
      var u = r;
      function pawnBody() {
        ctx.beginPath();
        ctx.moveTo(-u * 0.58, u * 0.5);
        ctx.bezierCurveTo(-u * 0.5, u * 0.12, -u * 0.28, -u * 0.02, -u * 0.19, -u * 0.22);
        ctx.lineTo(u * 0.19, -u * 0.22);
        ctx.bezierCurveTo(u * 0.28, -u * 0.02, u * 0.5, u * 0.12, u * 0.58, u * 0.5);
        ctx.closePath();
      }
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = Math.max(1.8, u * 0.18);
      if (modern) { ctx.shadowColor = alpha(color, 0.85); ctx.shadowBlur = u * 0.55; }
      ctx.beginPath(); ctx.ellipse(0, u * 0.5, u * 0.7, u * 0.21, 0, 0, TAU); ctx.stroke();
      pawnBody(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -u * 0.48, u * 0.38, 0, TAU); ctx.stroke();
      ctx.shadowBlur = 0;

      g = ctx.createLinearGradient(-u * 0.7, 0, u * 0.7, 0);
      g.addColorStop(0, dk); g.addColorStop(0.35, lt); g.addColorStop(0.7, md); g.addColorStop(1, dk);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, u * 0.5, u * 0.7, u * 0.21, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = Math.max(0.8, u * 0.05); ctx.stroke();

      g = ctx.createLinearGradient(-u * 0.58, 0, u * 0.58, 0);
      g.addColorStop(0, dk); g.addColorStop(0.3, lt); g.addColorStop(0.65, md); g.addColorStop(1, dk);
      ctx.fillStyle = g; pawnBody(); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,.32)";
      ctx.beginPath(); ctx.ellipse(-u * 0.22, u * 0.18, u * 0.07, u * 0.24, 0.12, 0, TAU); ctx.fill();

      g = ctx.createLinearGradient(-u * 0.35, 0, u * 0.35, 0);
      g.addColorStop(0, md); g.addColorStop(0.4, lt); g.addColorStop(1, dk);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -u * 0.2, u * 0.34, u * 0.1, 0, 0, TAU); ctx.fill();

      g = ctx.createRadialGradient(-u * 0.14, -u * 0.63, u * 0.04, 0, -u * 0.48, u * 0.44);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.25, lt); g.addColorStop(0.7, md); g.addColorStop(1, dk);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -u * 0.48, u * 0.38, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.beginPath(); ctx.ellipse(-u * 0.14, -u * 0.62, u * 0.1, u * 0.065, -0.6, 0, TAU); ctx.fill();
      ctx.restore();
      return;
    }

    ctx.scale(r, r);
    // Helper for crisp white outer halo + glow
    function haloAndFill(pathFn, fillStyle) {
      pathFn();
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 0.18;
      if (modern) { ctx.shadowColor = alpha(color, 0.9); ctx.shadowBlur = r * 0.7; }
      ctx.stroke();
      ctx.restore();
      pathFn();
      ctx.fillStyle = fillStyle; ctx.fill();
      ctx.strokeStyle = modern ? "rgba(255,255,255,.65)" : dk; ctx.lineWidth = 0.06; ctx.stroke();
    }

    if (shape === "crown") {
      g = ctx.createLinearGradient(-0.75, -0.7, 0.75, 0.65);
      g.addColorStop(0, lt); g.addColorStop(0.45, color); g.addColorStop(1, dk);
      haloAndFill(function () {
        ctx.beginPath();
        ctx.moveTo(-0.68, 0.48); ctx.lineTo(-0.78, -0.32); ctx.lineTo(-0.34, 0.04);
        ctx.lineTo(0, -0.64); ctx.lineTo(0.34, 0.04); ctx.lineTo(0.78, -0.32);
        ctx.lineTo(0.68, 0.48); ctx.closePath();
      }, g);
      // gold crown band + jewels
      ctx.fillStyle = "#fde047"; ctx.fillRect(-0.64, 0.3, 1.28, 0.22);
      ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 0.05; ctx.strokeRect(-0.64, 0.3, 1.28, 0.22);
      var tips = [[-0.78, -0.36], [0, -0.68], [0.78, -0.36]];
      for (i = 0; i < 3; i++) {
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(tips[i][0], tips[i][1], 0.11, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,.9)";
      ctx.beginPath(); ctx.arc(0, 0.41, 0.08, 0, TAU); ctx.arc(-0.36, 0.41, 0.06, 0, TAU); ctx.arc(0.36, 0.41, 0.06, 0, TAU); ctx.fill();

    } else if (shape === "orb") {
      // Faceted crystal diamond gem
      g = ctx.createRadialGradient(-0.25, -0.3, 0.06, 0, 0, 0.9);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.28, lt); g.addColorStop(0.62, color); g.addColorStop(1, dk);
      haloAndFill(function () {
        ctx.beginPath();
        for (i = 0; i < 8; i++) {
          a = -Math.PI / 2 + i * TAU / 8;
          if (i) ctx.lineTo(Math.cos(a) * 0.78, Math.sin(a) * 0.78); else ctx.moveTo(Math.cos(a) * 0.78, Math.sin(a) * 0.78);
        }
        ctx.closePath();
      }, g);
      ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 0.05;
      ctx.beginPath();
      for (i = 0; i < 8; i++) {
        a = -Math.PI / 2 + i * TAU / 8;
        if (i) ctx.lineTo(Math.cos(a) * 0.44, Math.sin(a) * 0.44); else ctx.moveTo(Math.cos(a) * 0.44, Math.sin(a) * 0.44);
      }
      ctx.closePath(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.ellipse(-0.24, -0.26, 0.16, 0.09, -0.7, 0, TAU); ctx.fill();

    } else if (shape === "rocket") {
      // Sleek finned space rocket
      g = ctx.createLinearGradient(-0.5, -0.8, 0.5, 0.5);
      g.addColorStop(0, lt); g.addColorStop(0.5, color); g.addColorStop(1, dk);
      haloAndFill(function () {
        ctx.beginPath();
        ctx.moveTo(0, -0.86);
        ctx.bezierCurveTo(0.45, -0.45, 0.42, 0.1, 0.34, 0.42);
        ctx.lineTo(0.68, 0.62); ctx.lineTo(0.28, 0.58);
        ctx.lineTo(0, 0.48); ctx.lineTo(-0.28, 0.58);
        ctx.lineTo(-0.68, 0.62); ctx.lineTo(-0.34, 0.42);
        ctx.bezierCurveTo(-0.42, 0.1, -0.45, -0.45, 0, -0.86);
        ctx.closePath();
      }, g);
      // glowing exhaust
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.moveTo(-0.18, 0.5); ctx.lineTo(0, 0.82); ctx.lineTo(0.18, 0.5); ctx.closePath(); ctx.fill();
      // cockpit porthole
      ctx.fillStyle = "#e0f2fe"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 0.07;
      ctx.beginPath(); ctx.arc(0, -0.14, 0.2, 0, TAU); ctx.fill(); ctx.stroke();

    } else if (shape === "shield") {
      // Knight's heraldic shield
      g = ctx.createLinearGradient(-0.6, -0.75, 0.6, 0.85);
      g.addColorStop(0, lt); g.addColorStop(0.45, color); g.addColorStop(1, dk);
      haloAndFill(function () {
        ctx.beginPath();
        ctx.moveTo(0, -0.8); ctx.lineTo(0.68, -0.56); ctx.lineTo(0.62, 0.08);
        ctx.bezierCurveTo(0.56, 0.52, 0.22, 0.74, 0, 0.86);
        ctx.bezierCurveTo(-0.22, 0.74, -0.56, 0.52, -0.62, 0.08);
        ctx.lineTo(-0.68, -0.56); ctx.closePath();
      }, g);
      // inner chevron crest
      ctx.fillStyle = "rgba(255,255,255,.9)";
      ctx.beginPath(); ctx.moveTo(0, -0.42); ctx.lineTo(0.32, 0.02); ctx.lineTo(0, 0.44); ctx.lineTo(-0.32, 0.02); ctx.closePath(); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0.02, 0.12, 0, TAU); ctx.fill();

    } else if (shape === "bolt") {
      // Electric star + lightning emblem
      g = ctx.createLinearGradient(-0.6, -0.8, 0.6, 0.8);
      g.addColorStop(0, lt); g.addColorStop(0.5, color); g.addColorStop(1, dk);
      haloAndFill(function () {
        ctx.beginPath();
        for (i = 0; i < 10; i++) {
          a = -Math.PI / 2 + i * Math.PI / 5; var rad = i % 2 ? 0.44 : 0.88;
          if (i) ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
      }, g);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.moveTo(0.1, -0.38); ctx.lineTo(-0.22, 0.05); ctx.lineTo(-0.02, 0.05);
      ctx.lineTo(-0.1, 0.42); ctx.lineTo(0.22, -0.04); ctx.lineTo(0.02, -0.04); ctx.closePath(); ctx.fill();

    } else if (shape === "hex") {
      // Futuristic Cyber Core
      g = ctx.createLinearGradient(-0.7, -0.7, 0.7, 0.7);
      g.addColorStop(0, lt); g.addColorStop(0.5, color); g.addColorStop(1, dk);
      haloAndFill(function () {
        ctx.beginPath();
        for (i = 0; i < 6; i++) {
          a = -Math.PI / 6 + i * TAU / 6;
          if (i) ctx.lineTo(Math.cos(a) * 0.82, Math.sin(a) * 0.82); else ctx.moveTo(Math.cos(a) * 0.82, Math.sin(a) * 0.82);
        }
        ctx.closePath();
      }, g);
      ctx.fillStyle = "#0b1020"; ctx.beginPath(); ctx.arc(0, 0, 0.42, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 0.07; ctx.stroke();
      ctx.fillStyle = lt; ctx.beginPath(); ctx.arc(0, 0, 0.22, 0, TAU); ctx.fill();

    } else {
      // Royal Lotus
      g = ctx.createLinearGradient(0, -0.8, 0, 0.65);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, lt); g.addColorStop(0.75, color); g.addColorStop(1, dk);
      haloAndFill(function () {
        ctx.beginPath();
        ctx.moveTo(0, -0.82);
        ctx.bezierCurveTo(0.35, -0.4, 0.35, 0.1, 0.25, 0.36);
        ctx.bezierCurveTo(0.55, 0.05, 0.85, -0.1, 0.78, 0.32);
        ctx.bezierCurveTo(0.68, 0.62, 0.3, 0.68, 0, 0.62);
        ctx.bezierCurveTo(-0.3, 0.68, -0.68, 0.62, -0.78, 0.32);
        ctx.bezierCurveTo(-0.85, -0.1, -0.55, 0.05, -0.25, 0.36);
        ctx.bezierCurveTo(-0.35, 0.1, -0.35, -0.4, 0, -0.82);
        ctx.closePath();
      }, g);
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, 0.22, 0.15, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function diceSVG(val) {
    var pips = {
      1: [[50, 50]],
      2: [[28, 28], [72, 72]],
      3: [[26, 26], [50, 50], [74, 74]],
      4: [[28, 28], [72, 28], [28, 72], [72, 72]],
      5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
      6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]]
    }[val || 1] || [[50, 50]];
    return '<svg viewBox="0 0 100 100" width="38" height="38" aria-hidden="true">' +
      pips.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="currentColor"/>'; }).join("") +
      "</svg>";
  }

  /* ---------- sound (AudioContext synth with 3 sound packs) ---------- */
  var AC = null, MASTER = null, MUSIC = null;
  function volGain() { var v = +P.volume; if (!(v >= 0)) v = 80; return 2 * Math.min(100, v) / 100; }
  function setVolume(v) {
    v = Math.max(0, Math.min(100, Math.round(+v) || 0));
    P.volume = v; savePrefs();
    if (MASTER) { try { MASTER.gain.value = volGain(); } catch (e) { } }
    return v;
  }
  function audio() {
    if (AC) return AC;
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { AC = new C(); MASTER = AC.createGain(); MASTER.gain.value = volGain(); /* 80% = 1.6 (was 0.5); limiter below prevents clipping */ var LIM = AC.createDynamicsCompressor(); LIM.threshold.value = -10; LIM.knee.value = 12; LIM.ratio.value = 8; LIM.attack.value = 0.003; LIM.release.value = 0.15; MASTER.connect(LIM); MUSIC = AC.createGain(); MUSIC.gain.value = 0; MUSIC.connect(LIM); LIM.connect(AC.destination); } catch (e) { AC = null; }
    return AC;
  }
  function unlockAudio() { var a = audio(); if (a && a.state === "suspended" && a.resume) { try { a.resume(); } catch (e) { } } }
  /* background music: soft generated loop with its own volume (0 = off) */
  var musT = 0, musStep = 0, MUS_CH = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66], [164.81, 196, 246.94]];
  function musicGain() { return 1.5 * Math.min(100, +P.music || 0) / 100; }
  function mNote(f, t, d, type, v, att) {
    var a = AC, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (att || 0.08)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(MUSIC); o.start(t); o.stop(t + d + 0.05);
  }
  function musicBar() {
    var a = audio(); if (!a || !MUSIC) return;
    var t = a.currentTime + 0.06, n = musStep++, tr = P.track || "chill", i, ch;
    if (tr === "epic") {
      ch = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]][n % 4];
      ch.forEach(function (f) { mNote(f / 2, t, 3.7, "sawtooth", 0.022); });
      for (i = 0; i < 8; i++) { mNote(ch[0] / 4, t + i * 0.45, 0.4, "triangle", 0.09); mNote(ch[i % 3] * 2, t + i * 0.45 + 0.225, 0.35, "square", 0.02, 0.01); }
    } else if (tr === "arcade") {
      ch = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]][n % 4];
      for (i = 0; i < 16; i++) mNote(ch[[0, 1, 2, 1][i % 4]] * (i % 8 > 3 ? 4 : 2), t + i * 0.225, 0.2, "square", 0.028, 0.005);
      for (i = 0; i < 4; i++) mNote(ch[0] / 2, t + i * 0.9, 0.5, "triangle", 0.08, 0.01);
    } else if (tr === "zen") {
      var PN = [196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25];
      mNote(98, t, 3.8, "sine", 0.05); mNote(146.83, t, 3.8, "sine", 0.03);
      for (i = 0; i < 4; i++) mNote(PN[Math.floor(Math.random() * PN.length)], t + 0.2 + i * 0.85 + Math.random() * 0.3, 2.2, "sine", 0.05, 0.01);
    } else if (tr === "space") {
      ch = [[130.81, 196, 261.63], [116.54, 174.61, 233.08], [103.83, 155.56, 207.65], [123.47, 185, 246.94]][n % 4];
      ch.forEach(function (f) { mNote(f, t, 4, "sine", 0.05, 1.2); mNote(f * 1.005, t, 4, "sine", 0.04, 1.2); });
      for (i = 0; i < 3; i++) mNote(ch[i] * 4, t + 0.6 + i * 1.1, 1.8, "sine", 0.03, 0.2);
    } else {
      ch = MUS_CH[n % 4];
      ch.forEach(function (f) { mNote(f / 2, t, 3.8, "sine", 0.05); });
      for (i = 0; i < 8; i++) mNote(ch[i % 3] * (i % 4 === 3 ? 3 : 2), t + i * 0.45, 0.95, "triangle", 0.055);
    }
  }
  var agEndgame = false, musInterval = 3600, hbT = 0;
  var PENTA_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  function playHopSfx(stepIdx) {
    if (P.mute) return false;
    if (!audioDynOn()) return playSfx("move");
    var a = audio(); if (!a) return false;
    unlockAudio();
    try {
      var f = PENTA_HZ[Math.max(0, stepIdx | 0) % PENTA_HZ.length];
      tone(f, 78, "triangle", 0.145);
      tone(f * 1.5, 58, "sine", 0.06, 26);
    } catch (e) { return false; }
    return true;
  }
  function hbPulse() {
    if (!agEndgame || !audioDynOn() || P.mute || agPaused || document.hidden || !document.documentElement.classList.contains("ag-game-on")) return;
    try { tone(92, 95, "sine", 0.09, 0, 62); tone(78, 120, "sine", 0.075, 195, 52); } catch (e) { }
  }
  function syncEndgameHeartbeat() {
    var want = !!(agEndgame && audioDynOn() && !P.mute && !agPaused && !document.hidden && document.documentElement.classList.contains("ag-game-on"));
    if (want && !hbT) { hbT = setInterval(hbPulse, 1850); }
    else if (!want && hbT) { clearInterval(hbT); hbT = 0; }
  }
  function setEndgameTension(on) {
    var next = !!on;
    if (agEndgame === next) { syncEndgameHeartbeat(); return; }
    agEndgame = next;
    musicSync();
    syncEndgameHeartbeat();
  }
  function musicSync() {
    var a = audio(); if (!a || !MUSIC) return;
    var want = (+P.music || 0) > 0 && !P.mute && !agPaused && !document.hidden && document.documentElement.classList.contains("ag-game-on");
    var wantMs = (agEndgame && audioDynOn()) ? 2950 : 3600;
    try { MUSIC.gain.setTargetAtTime(want ? musicGain() : 0, a.currentTime, 0.2); } catch (e) { }
    if (want && (!musT || musInterval !== wantMs)) {
      if (musT) clearInterval(musT);
      musInterval = wantMs;
      unlockAudio(); musicBar(); musT = setInterval(musicBar, musInterval);
    } else if (!want && musT) { clearInterval(musT); musT = 0; }
    syncEndgameHeartbeat();
  }
  function setMusic(v) {
    v = Math.max(0, Math.min(100, Math.round(+v) || 0));
    P.music = v; savePrefs(); if ((v > 0) && !AC) audio(); musicSync();
    return v;
  }
  setInterval(function () { if (AC) musicSync(); }, 1000);
  function tone(f, ms, type, vol, delay, to) {
    var a = audio(); if (!a) return;
    var k = 1 / effSpeed(), t = a.currentTime + ((delay || 0) * k) / 1000, d = (ms * k) / 1000;
    var o = a.createOscillator(), g = a.createGain();
    var wv = type || "sine";
    if (P.sfx === "soft") wv = "sine";
    else if (P.sfx === "crystal") { wv = "sine"; f *= 1.5; if (to) to *= 1.5; }
    else if (P.sfx === "wood") { wv = "triangle"; f *= 0.7; if (to) to *= 0.7; d *= 0.55; }
    else if (P.sfx === "scifi") { wv = "sawtooth"; if (!to) to = f * 1.35; }
    else if (P.sfx === "retro") wv = "square";
    o.type = wv; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    var v = (vol || 0.2) * (P.sfx === "soft" ? 0.85 : P.sfx === "retro" ? 0.65 : P.sfx === "scifi" ? 0.55 : 1);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + d + 0.04);
  }
  function playSfx(type) {
    if (P.mute) return false;
    var a = audio(); if (!a) return false;
    unlockAudio();
    try {
      var i;
      switch (type) {
        case "tab": tone(520, 60, "sine", 0.1); break;
        case "preset": tone(523, 80, "triangle", 0.14); tone(659, 80, "triangle", 0.14, 65); tone(880, 140, "triangle", 0.16, 130); break;
        case "dice": for (i = 0; i < 6; i++) tone(300 + Math.random() * 400, 45, "square", 0.05, i * 70); tone(180, 120, "triangle", 0.16, 450); break;
        case "move": tone(440, 70, "triangle", 0.14); tone(560, 70, "triangle", 0.1, 60); break;
        case "capture": tone(320, 220, "sawtooth", 0.12, 0, 90); tone(140, 160, "square", 0.1, 40); break;
        case "home": tone(523, 110, "triangle", 0.16); tone(659, 110, "triangle", 0.16, 100); tone(784, 180, "triangle", 0.18, 200); break;
        case "six": tone(523, 80, "square", 0.08); tone(659, 80, "square", 0.08, 70); tone(784, 80, "square", 0.08, 140); tone(1047, 160, "square", 0.09, 210); break;
        case "win": tone(523, 140, "triangle", 0.18); tone(659, 140, "triangle", 0.18, 130); tone(784, 140, "triangle", 0.18, 260); tone(1047, 380, "triangle", 0.2, 390); tone(784, 380, "sine", 0.1, 390); break;
        case "lose": tone(392, 180, "sawtooth", 0.1); tone(330, 180, "sawtooth", 0.1, 170); tone(262, 320, "sawtooth", 0.1, 340); break;
        case "ladder": tone(300, 320, "sine", 0.16, 0, 900); break;
        case "snake": tone(700, 420, "sawtooth", 0.11, 0, 120); break;
        case "bite": tone(2400, 260, "sawtooth", 0.05, 0, 700); tone(1800, 200, "sawtooth", 0.04, 120, 500); break;
        case "chomp": tone(220, 110, "square", 0.22, 0, 60); tone(1000, 70, "sawtooth", 0.12, 0, 260); tone(140, 160, "square", 0.14, 70, 70); break;
        case "swallow": tone(300, 520, "sine", 0.16, 0, 90); tone(220, 520, "triangle", 0.1, 380, 70); tone(180, 120, "square", 0.1, 940, 90); break;
        case "climb": for (i = 0; i < 8; i++) tone(330 + i * 70, 85, "triangle", 0.13, i * 140); tone(1318, 260, "triangle", 0.16, 1150); break;
        case "tick": tone(900, 25, "triangle", 0.07); break;
        case "turn": tone(660, 70, "sine", 0.1); tone(880, 110, "sine", 0.1, 80); break;
        case "card": tone(784, 70, "triangle", 0.12); tone(1175, 130, "sine", 0.12, 70); tone(1568, 160, "sine", 0.09, 140); break;
        case "gold": for (i = 0; i < 6; i++) tone(880 * Math.pow(1.122, i * 2), 90, "triangle", 0.1, i * 55); tone(2093, 300, "sine", 0.09, 340); break;
        case "shield": tone(200, 400, "sine", 0.14, 0, 800); tone(400, 400, "triangle", 0.08, 0, 1200); tone(1500, 120, "sine", 0.08, 380); break;
        case "pop": tone(120 + Math.random() * 80, 90, "square", 0.1, 0, 40); for (i = 0; i < 4; i++) tone(1500 + Math.random() * 2500, 40, "sawtooth", 0.035, 30 + i * 25, 400); break;
        case "levelup": [523, 659, 784, 1047, 1319].forEach(function (f, k) { tone(f, 150, "triangle", 0.16, k * 110); }); tone(1568, 500, "sine", 0.14, 600); tone(784, 500, "triangle", 0.1, 600); break;
        case "danger": tone(220, 110, "sawtooth", 0.09); tone(220, 110, "sawtooth", 0.09, 160); break;
        case "error": tone(160, 130, "sawtooth", 0.12); break;
        default: tone(660, 50, "triangle", 0.12);
      }
    } catch (e) { return false; }
    return true;
  }

  /* ---------- state -> DOM sync & Live Studio Preview ---------- */
  function applyVars() {
    if (!root) return;
    if (window.ArenaStudio && window.ArenaStudio.applyAttrs) {
      window.ArenaStudio.applyAttrs();
      return;
    }
    var b = getBoard(), s = root.style;
    s.setProperty("--agb-base", b.base); s.setProperty("--agb-base2", b.base2);
    s.setProperty("--agb-cell-a", b.cellA); s.setProperty("--agb-cell-b", b.cellB);
    s.setProperty("--agb-track", b.track); s.setProperty("--agb-line", b.line);
    s.setProperty("--agb-frame", b.frame); s.setProperty("--agb-text", b.text);
    s.setProperty("--agb-accent", b.accent); s.setProperty("--agb-glow", b.glow);
    s.setProperty("--ag-k", String(1 / effSpeed()));
    root.setAttribute("data-ag-style", P.style);
    root.setAttribute("data-ag-board", P.board);
    root.setAttribute("data-ag-piece", P.piece);
    root.setAttribute("data-ag-dice", P.dice);
    root.setAttribute("data-ag-dpos", P.dpos || "split");
  }

  function matchPreset() {
    for (var i = 0; i < PRESETS.length; i++) {
      var s = PRESETS[i].set, ok = true, k;
      for (k in s) if (P[k] !== s[k]) { ok = false; break; }
      if (ok) return PRESETS[i].id;
    }
    return "";
  }

  function syncUI() {
    if (!root) return;
    var b = getBoard(), pal = getPalette(), activePreset = matchPreset();
    qa("[data-ag='tab']").forEach(function (el) {
      var on = el.getAttribute("data-k") === P.tab;
      el.classList.toggle("on", on); el.setAttribute("aria-selected", on ? "true" : "false");
    });
    qa(".ag-pane").forEach(function (el) { el.classList.toggle("ag-off", el.id !== "ag-pane-" + P.tab); });
    var cz = q("#ag-cz"); if (!cz) return;
    cz.classList.toggle("ag-off", P.tab === "quiz");
    if (window.ArenaStudio) return;
    cz.classList.toggle("open", !!P.open);
    q("#ag-cz-h").setAttribute("aria-expanded", P.open ? "true" : "false");
    q("#ag-cz-sum").textContent = (P.board === "auto" ? "Auto" : b.name) + " · " + nameOf(PIECES, P.piece) + " · " + nameOf(DICE_SKINS, P.dice);

    // studio sub-tabs
    qa("[data-ag='cztab']").forEach(function (el) {
      var on = el.getAttribute("data-k") === P.czTab;
      el.classList.toggle("on", on);
    });
    qa(".ag-czp").forEach(function (el) {
      el.classList.toggle("ag-off", el.getAttribute("data-czp") !== P.czTab);
    });

    // presets
    qa("[data-ag='preset']").forEach(function (el) {
      el.classList.toggle("on", el.getAttribute("data-k") === activePreset);
    });

    // all single-pref buttons
    qa("[data-ag='set']").forEach(function (el) {
      var key = el.getAttribute("data-p"), on = String(P[key]) === el.getAttribute("data-k");
      el.classList.toggle("on", on); el.setAttribute("aria-pressed", on ? "true" : "false");
    });

    // swatches & piece card backgrounds
    qa(".ag-sw").forEach(function (el) {
      var t = getBoard(el.getAttribute("data-k"));
      el.style.background = "linear-gradient(135deg," + t.base + "," + t.base2 + ")";
      el.style.borderColor = t.accent;
    });
    qa(".ag-pc").forEach(function (el) {
      el.style.background = "linear-gradient(135deg," + b.base + "," + b.base2 + ")";
    });

    // sound & toggles
    var snd = q("#ag-snd"); if (snd) snd.classList.toggle("ag-muted", !!P.mute);
    var pvBadge = q("#ag-pv-tag");
    if (pvBadge) pvBadge.textContent = (P.board === "auto" ? "Auto" : b.name) + " · " + nameOf(PIECES, P.piece);
    var pvDots = q("#ag-pv-dots");
    if (pvDots) pvDots.innerHTML = pal.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("");

    if (P.open && P.tab !== "quiz") startPreview(); else stopPreview();
  }

  function drawThumbs() {
    if (!root) return;
    var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3), pal = getPalette();
    qa(".ag-thumb").forEach(function (cv, idx) {
      var s = 46, c = cv.getContext && cv.getContext("2d"); if (!c) return;
      if (cv.width !== s * dpr) { cv.width = s * dpr; cv.height = s * dpr; cv.style.width = s + "px"; cv.style.height = s + "px"; }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, s, s);
      drawToken(c, s / 2, s / 2 + 1, 16, pal[idx % 4], cv.getAttribute("data-k"), P.style, 0);
    });
  }

  /* ---------- Live Animated Studio Preview Canvas ---------- */
  function stopPreview() {
    if (pvRaf) { window.cancelAnimationFrame(pvRaf); pvRaf = 0; }
  }
  function startPreview() {
    if (pvRaf || !root) return;
    pvT0 = performance.now();
    pvRaf = window.requestAnimationFrame(drawPreview);
  }
  function drawPreview(now) {
    pvRaf = 0;
    if (!root || !P.open || P.tab === "quiz") return;
    var cv = q("#ag-live-cv"); if (!cv) return;
    var w = Math.floor(cv.clientWidth), h = Math.floor(cv.clientHeight);
    if (w < 40 || h < 40) { pvRaf = window.requestAnimationFrame(drawPreview); return; }
    var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    var c = cv.getContext("2d"); if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);

    var b = getBoard(), pal = getPalette(), t = (now - pvT0) * 0.001 * P.speed;
    paintBoardBg(c, 0, 0, w, h, 14);

    // Draw mini Ludo track strip across the preview
    var cols = 7, cw = Math.min((w - 92) / cols, h * 0.36), ox = 12, oy = (h - cw * 2) / 2;
    var i, j, tx, ty;
    for (i = 0; i < cols; i++) {
      for (j = 0; j < 2; j++) {
        tx = ox + i * cw; ty = oy + j * cw;
        rr(c, tx + 2, ty + 2, cw - 4, cw - 4, 6);
        var isHome = j === 1 && i > 0 && i < 6;
        c.fillStyle = isHome ? alpha(pal[0], b.modern ? 0.55 : 0.75) : (b.modern ? alpha(b.cellA, 0.92) : b.track);
        c.fill();
        c.strokeStyle = alpha(b.line, 0.5); c.lineWidth = 1; c.stroke();
      }
    }
    // Draw 3 static team pieces on bottom/top tiles
    for (i = 1; i < 4; i++) {
      drawToken(c, ox + (i * 2 - 0.5) * cw, oy + 1.48 * cw, cw * 0.38, pal[i], P.piece, P.style, 0);
    }

    // Animated hopping hero piece along top row
    var prog = (t * 0.95) % 5, seg = Math.floor(prog), frac = prog - seg;
    var hopX = ox + (0.5 + seg + frac) * cw;
    var hopY = oy + 0.5 * cw;
    var lift = Math.sin(frac * Math.PI) * (cw * 0.42);
    if (seg !== pvLastHop && P.trail !== "none") {
      pvLastHop = seg;
      for (i = 0; i < 6; i++) {
        var ang = Math.random() * TAU, sp = 0.6 + Math.random() * 1.4;
        var col = P.trail === "fire" ? (i % 2 ? "#f97316" : "#fde047") : (P.trail === "rainbow" ? pal[i % 4] : (P.trail === "star" ? "#fde047" : pal[0]));
        pvSparks.push({ x: ox + (0.5 + seg) * cw, y: hopY, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1, col: col });
      }
    }
    if (P.trail !== "none" && Math.random() < 0.55) {
      var tc = P.trail === "fire" ? "#fb923c" : P.trail === "rainbow" ? "hsl(" + Math.round((t * 220) % 360) + ",95%,62%)" : P.trail === "star" ? "#fde047" : pal[0];
      pvSparks.push({ x: hopX, y: hopY - lift * 0.5, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, life: 0.75, col: tc });
    }
    for (i = pvSparks.length - 1; i >= 0; i--) {
      var spk = pvSparks[i];
      spk.x += spk.vx; spk.y += spk.vy; spk.life -= 0.045;
      if (spk.life <= 0) { pvSparks.splice(i, 1); continue; }
      c.save(); c.globalAlpha = Math.max(0, spk.life); c.fillStyle = spk.col;
      c.beginPath(); c.arc(spk.x, spk.y, 2.5 * spk.life + 0.8, 0, TAU); c.fill(); c.restore();
    }
    // Destination ring hint preview
    if (P.hints) {
      var nextX = ox + (0.5 + ((seg + 1) % 6)) * cw;
      c.save(); c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.setLineDash([4, 3]);
      c.beginPath(); c.arc(nextX, hopY, cw * 0.32, 0, TAU); c.stroke(); c.restore();
    }
    drawToken(c, hopX, hopY - cw * 0.08, cw * 0.42, pal[0], P.piece, P.style, lift);

    // Live Dice Skin badge on right side of preview
    var ds = DICE_SKINS[0];
    for (i = 0; i < DICE_SKINS.length; i++) if (DICE_SKINS[i][0] === P.dice) ds = DICE_SKINS[i];
    var dx = w - 66, dy = h / 2 - 26, dsz = 52;
    c.save();
    c.translate(dx + dsz / 2, dy + dsz / 2);
    c.rotate(Math.sin(t * 2.2) * 0.14);
    rr(c, -dsz / 2, -dsz / 2, dsz, dsz, 12);
    var dg = c.createLinearGradient(-dsz / 2, -dsz / 2, dsz / 2, dsz / 2);
    dg.addColorStop(0, ds[2]); dg.addColorStop(1, ds[3]);
    c.fillStyle = dg;
    if (P.dice === "neon") { c.shadowColor = ds[4]; c.shadowBlur = 12; }
    c.fill(); c.shadowBlur = 0;
    c.strokeStyle = P.dice === "ivory" ? pal[0] : ds[4]; c.lineWidth = 2.2; c.stroke();
    // 5 pips
    c.fillStyle = P.dice === "ivory" ? pal[0] : ds[4];
    var dp = [[-12, -12], [12, -12], [0, 0], [-12, 12], [12, 12]];
    for (i = 0; i < dp.length; i++) { c.beginPath(); c.arc(dp[i][0], dp[i][1], 4.2, 0, TAU); c.fill(); }
    c.restore();

    pvRaf = window.requestAnimationFrame(drawPreview);
  }

  function emit(key) {
    var i, snap = copyPrefs();
    for (i = 0; i < subs.length; i++) { try { subs[i](snap, key); } catch (e) { } }
    try { window.dispatchEvent(new CustomEvent("ag:change", { detail: { key: key, prefs: snap } })); } catch (e) { }
  }
  function commit(key, noSave) {
    if (!noSave) savePrefs();
    applyVars(); syncUI(); drawThumbs(); emit(key);
  }
  function setPref(key, val) {
    if (key === "dpos" && val !== "left" && val !== "center" && val !== "right" && val !== "split") return false;
    if (key === "style" && !has(STYLES, val)) return false;
    if (key === "czTab" && !has(CZ_TABS, val)) return false;
    if (key === "board" && BOARD_IDS.indexOf(val) < 0) return false;
    if (key === "piece" && !has(PIECES, val)) return false;
    if (key === "palette" && PALETTE_IDS.indexOf(val) < 0) return false;
    if (key === "dice" && !has(DICE_SKINS, val)) return false;
    if (key === "trail" && !has(TRAILS, val)) return false;
    if (key === "center" && !has(CENTERS, val)) return false;
    if (key === "sfx" && !has(SFX_PACKS, val)) return false;
    if (key === "track" && !has(MUS_TRACKS, val)) return false;
    if (key === "hpow" && ["soft", "normal", "strong"].indexOf(val) < 0) return false;
    if (key === "speed") { val = +val; if (val !== 1 && val !== 1.5 && val !== 2) return false; }
    if (key === "autoMode") { if (val !== "off" && val !== "smart" && val !== "pilot") return false; P.autoMove = val !== "off"; }
    if (key === "cam") val = normCam(val);
    if (key === "camPow") val = normCamPow(val);
    if (key === "biteStyle" && ["classic", "dramatic", "cartoon", "horror", "quick", "venom", "inferno", "electric", "frost"].indexOf(val) < 0) return false;
    if (key === "mute" || key === "open" || key === "autoMove" || key === "haptic" || key === "hints" || key === "eco" || key === "powerCards" || key === "cinematicFx" || key === "wildSnakes" || key === "audioDyn" || key === "autoRotate" || key === "wakeLock" || key === "backGuard") val = !!val;
    if (key === "autoMove") P.autoMode = val ? "smart" : "off";
    if (key === "volume" || key === "music") { val = Math.max(0, Math.min(100, Math.round(+val) || 0)); }
    if (!(key in DEFAULTS) || key === "tab") return false;
    if (P[key] === val) return true;
    P[key] = val; if (key === "volume" && MASTER) { try { MASTER.gain.value = volGain(); } catch (e) { } } commit(key); if (key === "wakeLock") syncWakeLock(); if (key === "backGuard") syncBackGuard(); if (key === "track" && musT) { musStep = 0; musicBar(); } if (key === "hpow") vibrate("capture"); if (key === "sfx") playSfx("home"); return true;
  }
  function applyPreset(id) {
    for (var i = 0; i < PRESETS.length; i++) {
      if (PRESETS[i].id === id) {
        var s = PRESETS[i].set, k;
        for (k in s) P[k] = s[k];
        commit("all");
        return true;
      }
    }
    return false;
  }
  function randomizeStudio() {
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    P.style = pick(STYLES)[0];
    P.board = pick(BOARD_IDS.slice(1));
    P.piece = pick(PIECES)[0];
    P.palette = pick(PALETTE_IDS);
    P.dice = pick(DICE_SKINS)[0];
    P.trail = pick(TRAILS.slice(0, 4))[0];
    P.center = pick(CENTERS)[0];
    commit("all");
  }
  function resetPrefs() {
    var t = P.tab, o = P.open, ct = P.czTab;
    P = loadDefaults(); P.tab = t; P.open = o; P.czTab = ct;
    if (MASTER) { try { MASTER.gain.value = volGain(); } catch (e) { } }
    commit("all");
  }

  /* ---------- tabs & game panes ---------- */
  function mountGame(id) {
    var pane = q("#ag-pane-" + id); if (!pane || mounted[id]) return;
    if (GAMES[id] && typeof GAMES[id].mount === "function") {
      pane.innerHTML = ""; mounted[id] = "game";
      try { GAMES[id].mount(pane, api); } catch (e) { pane.innerHTML = '<div class="ag-card ag-glass ag-ph"><p class="ag-ph-d">This game failed to start. Please refresh the page.</p></div>'; }
    }
  }
  (function agInjectGameCss() {
    if (document.getElementById("ag-game-mode-css-js")) return;
    var st = document.createElement("style"); st.id = "ag-game-mode-css-js";
    st.textContent = "html.ag-game-on #top-sticky,html.ag-game-on #main-header,html.ag-game-on #search-bar-wrap,html.ag-game-on #bottom-tab-bar,html.ag-game-on nav[aria-label='Primary Sections']{display:none!important}html.ag-game-on body{padding:0!important;margin:0!important}html.ag-game-on main,html.ag-game-on #view-quiz{padding:0!important;margin:0!important;max-width:none!important;width:100%!important}html.ag-game-on #quiz-arena-root{padding-left:0!important;padding-right:0!important;padding-top:calc(env(safe-area-inset-top,0px) + 2px)!important;padding-bottom:env(safe-area-inset-bottom,0px)!important;margin:0!important}html.ag-game-on,html.ag-game-on body{overflow:hidden!important;overscroll-behavior:none!important}html.ag-game-on body{touch-action:none}html.ag-game-on button,html.ag-game-on canvas,html.ag-game-on [data-ld],html.ag-game-on [data-sl]{touch-action:manipulation}"+
      /* in-game Studio = bottom sheet on top of the game (scrollable, board stays visible above it) */
      "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz{display:block!important;position:fixed!important;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);margin:0!important;max-height:58vh;max-height:58dvh;overflow-y:auto!important;overflow-x:hidden;z-index:2147483100;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y!important;box-shadow:0 -10px 40px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.18)!important;border-radius:20px!important;background:var(--ag-bg2,#fff)!important}"+
      "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz *{touch-action:pan-y}"+
      "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz button,html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz canvas{touch-action:manipulation}"+
      "html.ag-game-on #quiz-arena-root:has(.ag-playing.ag-peek-cz) .lx-tbar i.lx-trun{animation-play-state:paused!important}";
    (document.head || document.documentElement).appendChild(st);
  })();
  function agSyncChrome() {
    try {
      var w = root && root.querySelector(".ag-wrap");
      var v = document.getElementById("view-quiz");
      var on = !!(w && w.classList.contains("ag-playing") && v && !v.classList.contains("hidden"));
      var was = document.documentElement.classList.contains("ag-game-on");
      if (on !== was) {
        document.documentElement.classList.toggle("ag-game-on", on);
        syncWakeLock();
        syncBackGuard();
        musicSync();
      }
    } catch (e) { }
  }
  ["visibilitychange", "pageshow", "focus", "resize", "orientationchange"].forEach(function (ev) {
    (ev === "visibilitychange" ? document : window).addEventListener(ev, function () { agSyncChrome(); syncWakeLock(); setTimeout(function () { agSyncChrome(); syncWakeLock(); }, 300); });
  });
  setInterval(agSyncChrome, 1000);
  function setPlaying(on, exitCb) {
    var w = root && root.querySelector(".ag-wrap"); if (!w) return;
    var was = w.classList.contains("ag-playing");
    w.classList.toggle("ag-playing", !!on);
    /* game mode: hide app header, date/clock row & bottom nav while playing */
    document.documentElement.classList.toggle("ag-game-on", !!on);
    if (!on) {
      w.classList.remove("ag-peek-cz");
      agPaused = false;
      agEndgame = false;
      bgExitFn = null;
    } else if (typeof exitCb === "function") {
      bgExitFn = exitCb;
    }
    syncWakeLock();
    syncBackGuard();
    musicSync();
    if (on && !was) { try { root.scrollIntoView({ block: "start" }); } catch (e) { } }
  }
  function toggleInGameStudio() {
    /* the Studio plugin owns the real open/close state: delegate to it so the panel actually expands */
    var ag = window.ArenaGames;
    if (ag && typeof ag.toggleStudio === "function" && ag.toggleStudio !== toggleInGameStudio) { ag.toggleStudio(); return; }
    var w = root && root.querySelector(".ag-wrap"); if (!w) return;
    var showing = w.classList.toggle("ag-peek-cz");
    P.open = showing;
    applyVars(); syncUI(); drawThumbs();
    playSfx("click");
  }
  function setTab(id) {
    if (!has(TABS, id) || !root) return;
    var prev = P.tab;
    if (prev !== id && GAMES[prev] && GAMES[prev].onHide) { try { GAMES[prev].onHide(); } catch (e) { } }
    P.tab = id; savePrefs(); setPlaying(false);
    if (id !== "quiz") mountGame(id);
    applyVars(); syncUI();
    if (GAMES[id] && mounted[id] === "game" && GAMES[id].onShow) { try { GAMES[id].onShow(); } catch (e) { } }
    window.requestAnimationFrame(drawThumbs);
    emit("tab");
  }
  function registerGame(id, g) {
    if (id !== "ludo" && id !== "snakes") return false;
    GAMES[id] = g;
    if (root && P.tab === id) mountGame(id);
    return true;
  }

  /* ---------- Redesigned Arena Studio Shell HTML ---------- */
  function segBtn(p, k, label, extra) {
    return '<button type="button" data-ag="set" data-p="' + p + '" data-k="' + k + '" aria-pressed="false">' + (extra || "") + label + '</button>';
  }
  function shellHTML() {
    var h = '<div class="ag-wrap">';
    h += '<nav class="ag-bar ag-glass" role="tablist" aria-label="Arena games">' + TABS.map(function (t) {
      return '<button type="button" role="tab" class="ag-tab" data-ag="tab" data-k="' + t[0] + '" aria-selected="false">' + ico(t[2]) + '<span>' + t[1] + '</span></button>';
    }).join("") + '</nav>';

    h += '<section id="ag-cz" class="ag-cz ag-glass ag-off">';
    h += '<button type="button" id="ag-cz-h" class="ag-cz-h" data-ag="open" aria-expanded="false" aria-controls="ag-cz-b">' +
      '<span class="ag-cz-ic">' + ico("sparkles") + '</span>' +
      '<span class="min-w-0 flex-1"><span class="ag-cz-t">Arena Studio <span class="ag-badge">PRO</span></span><span id="ag-cz-sum" class="ag-cz-s truncate"></span></span>' +
      ico("chevron-down", "ag-chev") + '</button>';

    h += '<div class="ag-cz-b" id="ag-cz-b"><div class="ag-cz-in"><div class="ag-cz-pad">';

    // Live interactive preview card
    h += '<div class="ag-pv-box"><canvas id="ag-live-cv" class="ag-pv-cv"></canvas>' +
      '<div class="ag-pv-bar"><span id="ag-pv-tag" class="ag-pv-tag"></span><span id="ag-pv-dots" class="ag-pv-dots"></span>' +
      '<button type="button" class="ag-rand" data-ag="rand" title="Surprise Me!">' + ico("shuffle") + 'Mix</button></div></div>';

    // Studio Sub-Tabs
    h += '<div class="ag-cz-tabs">' + CZ_TABS.map(function (t) {
      return '<button type="button" class="ag-cz-tb" data-ag="cztab" data-k="' + t[0] + '">' + ico(t[2]) + '<span>' + t[1] + '</span></button>';
    }).join("") + '</div>';

    // Pane 1: One-Tap Presets
    h += '<div class="ag-czp" data-czp="presets">' +
      '<div class="ag-lbl">One-tap pro themes</div>' +
      '<div class="ag-presets">' + PRESETS.map(function (pr) {
        return '<button type="button" class="ag-pr" data-ag="preset" data-k="' + pr.id + '" style="background:' + pr.grad + '">' +
          '<span class="ag-pr-e">' + pr.emoji + '</span><span class="ag-pr-n">' + pr.name + '</span><span class="ag-pr-s">' + pr.sub + '</span></button>';
      }).join("") + '</div></div>';

    // Pane 2: Board Themes & Finish
    h += '<div class="ag-czp ag-off" data-czp="board">' +
      '<div class="ag-lbl">Board finish</div><div class="ag-seg">' + STYLES.map(function (s) { return segBtn("style", s[0], s[1]); }).join("") + '</div>' +
      '<div class="ag-lbl">14 animated arenas</div><div class="ag-boards">' + BOARD_IDS.map(function (id) {
        var nm = id === "auto" ? "Auto" : BOARDS[id].name;
        return '<button type="button" data-ag="set" data-p="board" data-k="' + id + '" aria-pressed="false"><span class="ag-sw" data-k="' + id + '"></span><span class="ag-bn">' + nm + '</span></button>';
      }).join("") + '</div></div>';

    // Pane 3: Pieces & Team Palettes
    h += '<div class="ag-czp ag-off" data-czp="pieces">' +
      '<div class="ag-lbl">8 bespoke 3D pieces</div><div class="ag-pieces">' + PIECES.map(function (p) {
        return '<button type="button" data-ag="set" data-p="piece" data-k="' + p[0] + '" aria-pressed="false"><span class="ag-pc"><canvas class="ag-thumb" data-k="' + p[0] + '"></canvas></span><span class="ag-bn">' + p[1] + '</span></button>';
      }).join("") + '</div>' +
      '<div class="ag-lbl">Team color palette</div><div class="ag-pals">' + PALETTE_IDS.map(function (id) {
        var pl = PALETTES[id];
        return '<button type="button" class="ag-pal" data-ag="set" data-p="palette" data-k="' + id + '" aria-pressed="false">' +
          '<span class="ag-pal-d">' + pl.colors.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + '</span>' +
          '<span class="ag-bn">' + pl.name + '</span></button>';
      }).join("") + '</div></div>';

    // Pane 4: 3D Dice Skins, Hop Trails & Center Emblem
    h += '<div class="ag-czp ag-off" data-czp="fx">' +
      '<div class="ag-lbl">3D dice skin</div><div class="ag-dices">' + DICE_SKINS.map(function (d) {
        return '<button type="button" class="ag-dskin" data-ag="set" data-p="dice" data-k="' + d[0] + '" aria-pressed="false">' +
          '<span class="ag-dchip" style="background:linear-gradient(135deg,' + d[2] + ',' + d[3] + ');color:' + d[4] + ';border-color:' + d[4] + '">⚄</span>' +
          '<span class="ag-bn">' + d[1] + '</span></button>';
      }).join("") + '</div>' +
      '<div class="ag-lbl">Move &amp; capture trail</div><div class="ag-seg">' + TRAILS.map(function (t) { return segBtn("trail", t[0], t[1]); }).join("") + '</div>' +
      '<div class="ag-lbl">Ludo center emblem</div><div class="ag-seg">' + CENTERS.map(function (c) { return segBtn("center", c[0], c[1]); }).join("") + '</div></div>';

    // Pane 5: Controls, Speed, Sound Packs & Haptics
    h += '<div class="ag-czp ag-off" data-czp="ctrl">' +
      '<div class="ag-two"><div><div class="ag-lbl">Speed</div><div class="ag-seg">' + segBtn("speed", "1", "1×") + segBtn("speed", "1.5", "1.5×") + segBtn("speed", "2", "2×") + '</div></div>' +
      '<div><div class="ag-lbl">Sound</div><div id="ag-snd" class="ag-seg">' +
      '<button type="button" data-ag="snd" data-m="0" class="ag-snd-on">' + ico("volume-2") + 'On</button>' +
      '<button type="button" data-ag="snd" data-m="1" class="ag-snd-off">' + ico("volume-x") + 'Mute</button></div></div></div>' +
      '<div class="ag-lbl">Music style</div><div class="ag-seg">' + MUS_TRACKS.map(function (s) { return segBtn("track", s[0], s[1]); }).join("") + '</div>' +
      '<div class="ag-lbl">Sound pack</div><div class="ag-seg">' + SFX_PACKS.map(function (s) { return segBtn("sfx", s[0], s[1]); }).join("") + '</div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Haptic buzz</div><div class="ag-seg">' + segBtn("haptic", "true", "On") + segBtn("haptic", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Move hints</div><div class="ag-seg">' + segBtn("hints", "true", "On") + segBtn("hints", "false", "Off") + '</div></div></div>' +
      '<div class="ag-lbl">Haptic strength</div><div class="ag-seg">' + segBtn("hpow", "soft", "Soft") + segBtn("hpow", "normal", "Normal") + segBtn("hpow", "strong", "Strong") + '</div>' +
      '<button type="button" class="ag-reset" data-ag="reset">' + ico("rotate-ccw") + 'Reset Studio to Defaults</button></div>';

    h += '</div></div></div></section></div>';
    h += '<div id="ag-pane-quiz" class="ag-pane"></div><div id="ag-pane-ludo" class="ag-pane ag-off"></div><div id="ag-pane-snakes" class="ag-pane ag-off"></div>';
    return h;
  }

  function onClick(e) {
    var b = e.target.closest && e.target.closest("[data-ag]");
    if (!b || !root.contains(b)) return;
    var a = b.getAttribute("data-ag"), k = b.getAttribute("data-k");
    if (a === "tab") { setTab(k); playSfx("tab"); }
    else if (a === "open") {
      var w = root && root.querySelector(".ag-wrap");
      if (w && w.classList.contains("ag-playing")) { toggleInGameStudio(); return; }
      setPref("open", !P.open);
    }
    else if (a === "cztab") { setPref("czTab", k); playSfx("tab"); }
    else if (a === "preset") { if (applyPreset(k)) { playSfx("preset"); vibrate(18); } }
    else if (a === "rand") { randomizeStudio(); playSfx("preset"); vibrate(18); }
    else if (a === "set") {
      var p = b.getAttribute("data-p");
      var v = (k === "true") ? true : (k === "false") ? false : k;
      if (setPref(p, v)) { playSfx("click"); vibrate(10); }
    }
    else if (a === "snd") { setPref("mute", b.getAttribute("data-m") === "1"); playSfx("click"); }
    else if (a === "reset") { resetPrefs(); playSfx("click"); }
  }

  function keyGuard(e) {
    if (!root || P.tab === "quiz" || e.ctrlKey || e.metaKey || e.altKey || !/^[1-4a-dA-D]$/.test(e.key)) return;
    var t = e.target, tn = t && t.tagName;
    if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT" || (t && t.isContentEditable)) return;
    if (q("#ag-pane-quiz [data-a='opt']")) e.stopImmediatePropagation();
  }

  /* ---------- styles (Arena Studio + Shared Game UI) ---------- */
  function injectCss() {
    if (document.getElementById("ag-style")) return;
    var R = "#quiz-arena-root ", css = [
      R.trim() + "{--ag-tx:#e2e8f0;--ag-t2:#94a3b8;--ag-bg:rgba(15,23,42,.66);--ag-bg2:rgba(30,41,59,.58);--ag-bd:rgba(148,163,184,.22);--ag-ac:#fbbf24;--ag-actx:#fde68a;--ag-on:rgba(251,191,36,.16);--ag-onb:rgba(251,191,36,.65);--ag-sh:0 12px 30px -10px rgba(0,0,0,.55),0 1px 0 0 rgba(255,255,255,.07) inset;--ag-k:1}",
      "html.bright-mode " + R.trim() + "{--ag-tx:#1e293b;--ag-t2:#475569;--ag-bg:rgba(255,255,255,.68);--ag-bg2:rgba(255,255,255,.78);--ag-bd:rgba(148,163,184,.42);--ag-ac:#b45309;--ag-actx:#92400e;--ag-on:rgba(217,119,6,.14);--ag-onb:rgba(217,119,6,.55);--ag-sh:0 10px 28px -10px rgba(15,23,42,.18),0 1px 0 0 rgba(255,255,255,.8) inset}",
      R + ".ag-off{display:none!important}",
      R + ".ag-wrap{color:var(--ag-tx);margin-bottom:.75rem}",
      /* Ludo setup screen: LUDO ARENA banner goes right under the game tabs, above Arena Studio.
         .ag-wrap closes before the game panes, so the root itself is the flex container. */
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero){display:flex;flex-direction:column;gap:10px}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > *{order:3}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > .ag-wrap{display:contents}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > .ag-wrap > *{order:3;margin-bottom:0}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > .ag-wrap > .ag-bar{order:0}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > .ag-wrap > .ag-cz{order:2}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > #ag-pane-ludo{display:contents}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > #ag-pane-ludo > .lx{display:contents}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > #ag-pane-ludo > .lx > *{order:3}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > #ag-pane-ludo > .lx > .lx-hero{order:1}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero){display:flex;flex-direction:column;gap:10px}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > *{order:3}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > .ag-wrap{display:contents}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > .ag-wrap > *{order:3;margin-bottom:0}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > .ag-wrap > .ag-bar{order:0}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > .ag-wrap > .ag-cz{order:2}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > #ag-pane-snakes{display:contents}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > #ag-pane-snakes > *{order:3}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > #ag-pane-snakes > .sl-hero{order:1}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > #ag-pane-snakes > .bg-box{width:100%}",
      R + ".sl-hero{position:relative;overflow:hidden;width:100%;max-width:30rem;margin:0 auto;border-radius:22px;padding:18px 16px;color:#fff;border:1px solid rgba(255,255,255,.14);background:radial-gradient(120% 100% at 90% -10%,rgba(251,191,36,.36),transparent 55%),radial-gradient(90% 90% at -10% 110%,rgba(34,197,94,.34),transparent 55%),radial-gradient(70% 70% at 50% 125%,rgba(239,68,68,.22),transparent 60%),linear-gradient(160deg,#14301f,#0b1020);box-shadow:0 18px 40px -18px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.18);animation:slEnter .55s cubic-bezier(.2,.9,.3,1.1) both}",
      R + ".sl-hero-in{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px}",
      R + ".sl-title{font-size:38px;line-height:.95;font-weight:900;letter-spacing:.03em;margin-top:4px;background:linear-gradient(180deg,#fff,#fde68a 55%,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}",
      R + ".sl-title span{display:block;font-size:14px;letter-spacing:.34em;margin-top:7px;background:linear-gradient(90deg,#22c55e,#facc15,#ef4444,#38bdf8);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}",
      R + ".sl-sub{font-size:12px;font-weight:600;color:#cbd5e1;margin-top:9px}",
      R + ".sl-orb{position:absolute;z-index:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,currentColor 58%);box-shadow:0 0 16px currentColor;animation:slDrift 6s ease-in-out infinite}",
      R + ".sl-art{flex:none;width:84px;height:84px;margin-right:6px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45));animation:slBob 3.2s ease-in-out infinite}",
      R + ".sl-art svg{display:block;width:100%;height:100%}",
      "@keyframes slEnter{0%{opacity:0;transform:translateY(14px) scale(.94)}100%{opacity:1;transform:none}}",
      "@keyframes slDrift{0%,100%{transform:translate(0,0)}50%{transform:translate(8px,-12px)}}",
      "@keyframes slBob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-6px) rotate(3deg)}}",
      "@media(prefers-reduced-motion:reduce){#quiz-arena-root .sl-hero,#quiz-arena-root .sl-orb,#quiz-arena-root .sl-art{animation:none!important}}",
      R + ".ag-wrap *{box-sizing:border-box}",
      R + ".ag-wrap button{font-family:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}",
      R + ".ag-i{width:16px;height:16px;flex:none}",
      R + ".ag-glass{background:var(--ag-bg);-webkit-backdrop-filter:blur(16px) saturate(145%);backdrop-filter:blur(16px) saturate(145%);border:1px solid var(--ag-bd);box-shadow:var(--ag-sh);border-radius:1.05rem}",
      "html.no-glass " + R + ".ag-glass{background:#0f172a;-webkit-backdrop-filter:none;backdrop-filter:none}",
      "html.no-glass.bright-mode " + R + ".ag-glass{background:#fff}",
      /* ===== Arena game switcher v4 — sliding colour pill + icon chips ===== */
      "@property --tc{syntax:'<color>';inherits:true;initial-value:#f59e0b}",
      "@property --tc2{syntax:'<color>';inherits:true;initial-value:#fb923c}",
      R + ".ag-bar{position:relative;isolation:isolate;display:flex;gap:0;padding:5px;margin-bottom:.75rem;border-radius:1.25rem;--n:3;--i:0;--tc:#f59e0b;--tc2:#fb923c;transition:--tc .4s ease,--tc2 .4s ease}",
      R + ".ag-bar:has(.ag-tab:nth-child(4)){--n:4}",
      R + ".ag-bar:has(.ag-tab:nth-child(2).on){--i:1;--tc:#ef4444;--tc2:#f472b6}",
      R + ".ag-bar:has(.ag-tab:nth-child(3).on){--i:2;--tc:#22c55e;--tc2:#14b8a6}",
      R + ".ag-bar:has(.ag-tab:nth-child(4).on){--i:3;--tc:#38bdf8;--tc2:#6366f1}",
      R + ".ag-bar::before{content:'';position:absolute;z-index:-1;top:5px;bottom:5px;left:5px;width:calc((100% - 10px)/var(--n));border-radius:.95rem;background:linear-gradient(135deg,var(--tc),var(--tc2));box-shadow:0 10px 22px -8px var(--tc),inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 6px rgba(0,0,0,.12);transform:translateX(calc(var(--i)*100%));transition:transform .5s cubic-bezier(.34,1.35,.5,1)}",
      R + ".ag-tab{position:relative;z-index:1;flex:1 1 0;min-width:0;min-height:64px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:5px;padding:.5rem .15rem .45rem;border:0;border-radius:.95rem;background:transparent;color:var(--ag-t2);font-weight:800;font-size:10.5px;line-height:1.12;letter-spacing:.01em;text-align:center;text-wrap:balance;transition:color .25s,transform .18s;--c:#f59e0b;--cb:rgba(245,158,11,.16)}",
      R + ".ag-tab:nth-child(2){--c:#ef4444;--cb:rgba(239,68,68,.15)}",
      R + ".ag-tab:nth-child(3){--c:#22c55e;--cb:rgba(34,197,94,.15)}",
      R + ".ag-tab:nth-child(4){--c:#38bdf8;--cb:rgba(56,189,248,.17)}",
      R + ".ag-tab .ag-i{display:block;box-sizing:border-box;width:30px;height:30px;padding:6px;border-radius:.7rem;background:var(--cb);color:var(--c);stroke-width:2.2;transition:transform .4s cubic-bezier(.34,1.56,.64,1),background .25s,color .25s}",
      R + ".ag-tab:hover{color:var(--ag-tx)}",
      R + ".ag-tab:active{transform:scale(.94)}",
      R + ".ag-tab.on{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.35)}",
      R + ".ag-tab.on .ag-i{background:rgba(255,255,255,.24);color:#fff;transform:translateY(-1px) scale(1.1) rotate(-6deg);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}",
      R + ".ag-tab:focus-visible{outline:2px solid var(--ag-ac);outline-offset:-2px}",
      "@media(max-width:360px){" + R + ".ag-tab{font-size:9.5px}" + R + ".ag-tab .ag-i{width:27px;height:27px;padding:5px}}",
      "@media(min-width:560px){" + R + ".ag-tab{flex-direction:row;justify-content:center;align-items:center;min-height:0;gap:8px;padding:.6rem .5rem;font-size:12.5px}" + R + ".ag-tab .ag-i{width:28px;height:28px}}",
      "@media(prefers-reduced-motion:reduce){" + R + ".ag-bar,.ag-bar::before,#quiz-arena-root .ag-tab,#quiz-arena-root .ag-tab .ag-i{transition:none!important}}",

      /* Arena Studio Drawer */
      R + ".ag-cz{margin-bottom:.75rem;overflow:hidden;border-color:rgba(251,191,36,.32)}",
      R + ".ag-cz-h{width:100%;display:flex;align-items:center;gap:.65rem;padding:.72rem .85rem;background:linear-gradient(90deg,rgba(251,191,36,.08),transparent 65%);border:0;text-align:left}",
      R + ".ag-cz-ic{display:grid;place-items:center;width:36px;height:36px;border-radius:.75rem;background:linear-gradient(135deg,rgba(251,191,36,.3),rgba(245,158,11,.12));border:1px solid var(--ag-onb);color:var(--ag-ac);flex:none;box-shadow:0 0 16px -4px rgba(251,191,36,.5)}",
      R + ".ag-cz-t{display:flex;align-items:center;gap:6px;font-weight:900;font-size:13.5px}",
      R + ".ag-badge{font-size:9px;font-weight:900;letter-spacing:.08em;padding:2px 6px;border-radius:999px;background:linear-gradient(135deg,#fde047,#f59e0b);color:#1f1300}",
      R + ".ag-cz-s{display:block;font-size:11px;color:var(--ag-t2);margin-top:1px}",
      R + ".ag-chev{color:var(--ag-t2);transition:transform calc(.25s*var(--ag-k))}",
      R + ".ag-cz.open .ag-chev{transform:rotate(180deg)}",
      R + ".ag-cz-b{display:grid;grid-template-rows:0fr;transition:grid-template-rows calc(.28s*var(--ag-k)) ease}",
      R + ".ag-cz.open .ag-cz-b{grid-template-rows:1fr}",
      R + ".ag-cz-in{min-height:0;overflow:hidden;visibility:hidden;transition:visibility 0s linear calc(.28s*var(--ag-k))}",
      R + ".ag-cz.open .ag-cz-in{visibility:visible;transition-delay:0s}",
      R + ".ag-cz-pad{padding:.75rem .85rem .9rem;border-top:1px solid var(--ag-bd)}",

      /* Live preview box */
      R + ".ag-pv-box{position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--ag-bd);margin-bottom:.7rem;box-shadow:0 10px 24px -14px rgba(0,0,0,.7)}",
      R + ".ag-pv-cv{display:block;width:100%;height:110px}",
      R + ".ag-pv-bar{display:flex;align-items:center;gap:6px;padding:6px 8px;background:rgba(2,6,23,.55);border-top:1px solid rgba(255,255,255,.1);color:#f8fafc}",
      R + ".ag-pv-tag{font-size:11px;font-weight:800;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      R + ".ag-pv-dots{display:flex;gap:3px}",
      R + ".ag-pv-dots i{width:9px;height:9px;border-radius:50%;border:1px solid rgba(255,255,255,.65)}",
      R + ".ag-rand{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:10.5px;font-weight:800;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1f1300!important;border:0}",
      R + ".ag-rand .ag-i{width:12px;height:12px}",

      /* Studio sub-tabs */
      R + ".ag-cz-tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:3px;border-radius:.85rem;background:var(--ag-bg2);border:1px solid var(--ag-bd);margin-bottom:.65rem}",
      R + ".ag-cz-tb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 2px;border-radius:.65rem;border:1px solid transparent;background:transparent;color:var(--ag-t2);font-size:10px;font-weight:800;transition:.18s}",
      R + ".ag-cz-tb .ag-i{width:14px;height:14px}",
      R + ".ag-cz-tb.on{color:var(--ag-actx);background:var(--ag-on);border-color:var(--ag-onb)}",
      R + ".ag-wrap .ag-cz-tabs{grid-template-columns:repeat(5,minmax(0,1fr))}",
      R + ".ag-wrap .ag-cz-tabs .ag-cz-tb{font-size:10px;line-height:1.15;font-weight:800;min-width:0;padding:6px 1px;white-space:nowrap;letter-spacing:-.01em}",
      R + ".ag-wrap .ag-cz-tabs .ag-cz-tb span{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      R + ".ag-wrap .ag-cz-tabs .ag-cz-tb .ag-i{width:14px;height:14px}",

      /* Presets */
      R + ".ag-presets{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}",
      R + ".ag-pr{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 10px 9px;border-radius:14px;border:1.5px solid rgba(255,255,255,.22);color:#fff!important;text-align:left;box-shadow:0 8px 18px -10px rgba(0,0,0,.65);transition:transform .15s,box-shadow .2s,border-color .2s}",
      R + ".ag-pr:active{transform:scale(.97)}",
      R + ".ag-pr.on{border-color:#fde047;box-shadow:0 0 0 2px #fde047,0 10px 22px -8px rgba(251,191,36,.65)}",
      R + ".ag-pr-e{font-size:18px;line-height:1}",
      R + ".ag-pr-n{font-size:12.5px;font-weight:900;text-shadow:0 1px 3px rgba(0,0,0,.45)}",
      R + ".ag-pr-s{font-size:10px;font-weight:600;opacity:.88}",

      /* Controls inside studio panes */
      R + ".ag-lbl{font-size:10px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--ag-t2);margin:.6rem 0 .38rem}",
      R + ".ag-czp>.ag-lbl:first-child{margin-top:.1rem}",
      R + ".ag-seg{display:flex;gap:3px;padding:3px;border-radius:.8rem;background:var(--ag-bg2);border:1px solid var(--ag-bd)}",
      R + ".ag-seg button{flex:1;display:flex;align-items:center;justify-content:center;gap:4px;padding:.48rem .25rem;border-radius:.6rem;border:1px solid transparent;background:transparent;color:var(--ag-t2);font-weight:700;font-size:11.5px;transition:.18s;min-width:0}",
      R + ".ag-seg button.on,#ag-snd:not(.ag-muted) .ag-snd-on,#ag-snd.ag-muted .ag-snd-off{color:var(--ag-actx);background:var(--ag-on);border-color:var(--ag-onb)}",
      R + ".ag-boards{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}",
      R + ".ag-pieces{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}",
      R + ".ag-pals{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}",
      R + ".ag-dices{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}",
      R + ".ag-boards button," + R + ".ag-pieces button," + R + ".ag-pal," + R + ".ag-dskin{display:flex;flex-direction:column;align-items:center;gap:5px;padding:7px 3px 6px;border-radius:.82rem;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);transition:.18s}",
      R + ".ag-boards button.on," + R + ".ag-pieces button.on," + R + ".ag-pal.on," + R + ".ag-dskin.on{border-color:var(--ag-onb);background:var(--ag-on);box-shadow:0 0 0 1px var(--ag-onb)}",
      R + ".ag-sw{display:block;width:32px;height:32px;border-radius:50%;border:2px solid transparent;box-shadow:inset 0 0 0 2px rgba(255,255,255,.2),0 3px 8px -3px rgba(0,0,0,.55)}",
      R + ".ag-pc{display:grid;place-items:center;width:100%;max-width:60px;height:50px;border-radius:.65rem;border:1px solid var(--ag-bd)}",
      R + ".ag-pal-d{display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:4px}",
      R + ".ag-pal-d i{width:11px;height:11px;border-radius:50%;box-shadow:0 0 0 1px rgba(255,255,255,.45)}",
      R + ".ag-dchip{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;border:2px solid;font-size:20px;line-height:1;box-shadow:0 4px 10px -4px rgba(0,0,0,.55)}",
      R + ".ag-bn{font-size:9.8px;line-height:1.15;font-weight:700;color:var(--ag-t2);text-align:center}",
      R + ".on>.ag-bn{color:var(--ag-actx)}",
      R + ".ag-two{display:grid;grid-template-columns:1fr 1fr;gap:9px}",
      R + ".ag-snd-off .ag-i," + R + ".ag-snd-on .ag-i{width:13px;height:13px}",
      R + ".ag-reset{display:flex;align-items:center;justify-content:center;gap:6px;margin:.8rem auto 0;padding:.44rem .9rem;border-radius:999px;border:1px solid var(--ag-bd);background:transparent;color:var(--ag-t2);font-size:11.5px;font-weight:700}",
      R + ".ag-reset:hover{color:var(--ag-tx)}",
      "#quiz-arena-root[data-ag-dpos=\"left\"] .lx-dock .lx-ctr{order:-1}",
      "#quiz-arena-root[data-ag-dpos=\"right\"] .lx-dock .lx-ctr,#quiz-arena-root[data-ag-dpos=\"split\"] .lx-dock .lx-ctr{order:3}",
      R + ".lx-row.sl-one{display:flex;justify-content:center}",
      R + ".lx-row.sl-one .lx-cell{flex:0 1 260px;flex-direction:column;align-items:stretch;gap:4px;max-width:100%;width:min(100%,260px)}",
      R + ".lx-row.sl-one .lx-cell > .lx-pc{width:100%;min-width:0;flex:none}",
      R + ".lx-row.sl-one .lx-dwrap{flex:none}",
      ".ag-btoast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);transform:translate(-50%,16px);opacity:0;pointer-events:none;z-index:2147483600;padding:9px 16px;border-radius:999px;background:rgba(15,23,42,.92);border:1.5px solid rgba(251,191,36,.75);color:#fef3c7;font:800 12px/1.2 sans-serif;white-space:nowrap;box-shadow:0 10px 28px -6px rgba(0,0,0,.75);transition:opacity .2s,transform .2s}",
      ".ag-btoast.show{opacity:1;transform:translate(-50%,0)}",
      R + ".lx-row.lx-rt," + R + ".lx-row.lx-rb{position:relative;z-index:4}",
      R + ".lx-bw{z-index:1}",
      R + ".lx-bw .lx-toast{z-index:6}",
      R + ".lx-row.sl-three{gap:6px}",
      R + ".lx-row.sl-three .lx-cell{gap:0}",
      R + ".lx-row.sl-three .lx-pc.lx-emb{gap:3px;padding:4px 5px;margin-right:11px;border-radius:14px;border-width:2px}",
      R + ".lx-row.sl-three .lx-avw{width:32px}",
      R + ".lx-row.sl-three .lx-emb .lx-av{width:28px;height:28px;font-size:13px}",
      R + ".lx-row.sl-three .lx-emb .lx-nm{font-size:8.5px}",
      R + ".lx-row.sl-three .lx-mid{flex:1 1 0;min-width:0}",
      R + ".lx-row.sl-three .sl-sq{font-size:0;line-height:1;white-space:nowrap}",   /* hides the word \"Sq\", keeps the number */
      R + ".lx-row.sl-three .sl-sq b{font-size:12px}",
      R + ".lx-row.sl-three .sl-pbar{display:none}",
      R + ".lx-row.sl-three .lx-well{width:38px;height:38px;border-radius:10px}",
      R + ".lx-row.sl-three .lx-well .lx-die{--s:25px}",
      R + ".lx-row.sl-three .lx-tbar{right:3px;width:6px}",
      /* EASY TAPPING: full well hit-area; 1-2 players get big dice + a full-width, tap-anywhere card */
      R + ".lx-well .lx-die::after{content:'';position:absolute;inset:-10px;border-radius:14px}",
      R + ".lx-few .lx-row > div:empty{display:none}",
      R + ".lx-few .lx-row:not(.sl-one){grid-template-columns:1fr}",
      R + ".lx-few .lx-row > .lx-cell{grid-column:1/-1}",
      R + ".lx-few .lx-row.sl-one .lx-cell{flex:1 1 100%;width:100%;max-width:100%}",
      R + ".lx-few .lx-row.sl-one .lx-cell > .lx-pc{width:100%;flex:none}",
      R + ".lx-few .lx-pc.lx-emb{padding:8px 12px;gap:10px;margin-right:0;border-radius:20px;min-height:78px}",
      R + ".lx-few .lx-pc.lx-emb.turn{cursor:pointer}",
      R + ".lx-few .lx-avw{width:54px}",
      R + ".lx-few .lx-emb .lx-av{width:44px;height:44px;font-size:18px}",
      R + ".lx-few .lx-emb .lx-nm{font-size:11px}",
      R + ".lx-few .lx-mid{align-items:flex-start;padding-left:6px}",
      R + ".lx-few .lx-tk{width:13px;height:13px}",
      R + ".lx-few .sl-sq{font-size:15px}",
      R + ".lx-few .lx-well{width:72px;height:72px;border-radius:16px}",
      R + ".lx-few .lx-well .lx-die{--s:49px}",
      R + ".lx-few .lx-tbar{right:7px}",
      /* ---- Animated 3D Victory Podium + Twin Confetti Cannons ---- */
      R + ".lx-pod-wrap{position:relative;overflow:hidden;border-radius:18px;padding:14px 8px 0;margin:8px 0 10px;background:radial-gradient(90% 80% at 50% 0%,rgba(251,191,36,.24),rgba(15,23,42,.38) 70%);border:1px solid rgba(251,191,36,.32)}",
      R + ".lx-pod-stage{position:relative;z-index:2;display:flex;align-items:flex-end;justify-content:center;gap:8px;min-height:158px}",
      R + ".lx-pod-col{flex:1;max-width:124px;display:flex;flex-direction:column;align-items:center;animation:lxPodRise .6s cubic-bezier(.22,1.25,.38,1) both}",
      R + ".lx-pod-col.p1{animation-delay:.18s}",
      R + ".lx-pod-col.p2{animation-delay:.06s}",
      R + ".lx-pod-col.p3{animation-delay:.28s}",
      R + ".lx-pod-tok{width:48px;height:48px;display:grid;place-items:center;margin-bottom:2px;animation:lxPodHop 1.5s ease-in-out infinite}",
      R + ".lx-pod-col.p2 .lx-pod-tok{animation-delay:.25s}",
      R + ".lx-pod-col.p3 .lx-pod-tok{animation-delay:.5s}",
      R + ".lx-pod-nm{font-size:11px;font-weight:900;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:5px;text-shadow:0 1px 3px rgba(0,0,0,.55)}",
      R + ".lx-pod-step{width:100%;border-radius:14px 14px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:7px 4px 8px;background:linear-gradient(180deg,var(--pc),var(--pcd));border:2px solid rgba(255,255,255,.65);border-bottom:0;color:#fff;box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 -4px 18px -6px var(--pc)}",
      R + ".lx-pod-col.p1 .lx-pod-step{height:84px;border-color:#fde047;box-shadow:inset 0 2px 0 rgba(255,255,255,.65),0 0 22px -4px rgba(251,191,36,.85)}",
      R + ".lx-pod-col.p2 .lx-pod-step{height:64px}",
      R + ".lx-pod-col.p3 .lx-pod-step{height:50px}",
      R + ".lx-pod-m{font-size:20px;line-height:1}",
      R + ".lx-pod-sub{font-size:9.5px;font-weight:800;margin-top:3px;opacity:.95;white-space:nowrap}",
      R + ".lx-pod-4{display:flex;align-items:center;gap:7px;padding:6px 10px;border-radius:12px;background:rgba(148,163,184,.14);border:1px solid rgba(148,163,184,.25);font-size:11.5px;font-weight:800;margin-bottom:6px}",
      R + ".lx-pod-4 i{width:9px;height:9px;border-radius:50%;flex:none}",
      R + ".lx-cannons{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}",
      R + ".lx-cn{position:absolute;bottom:4px;width:7px;height:11px;border-radius:2px;opacity:0}",
      R + ".lx-cn-l{left:8px;animation:lxCannon 1.75s cubic-bezier(.15,.85,.35,1) var(--cd,0s) infinite}",
      R + ".lx-cn-r{right:8px;animation:lxCannon 1.75s cubic-bezier(.15,.85,.35,1) var(--cd,0s) infinite}",
      "@keyframes lxPodRise{0%{opacity:0;transform:translateY(34px) scale(.86)}100%{opacity:1;transform:none}}",
      "@keyframes lxPodHop{0%,100%{transform:translateY(0)}45%{transform:translateY(-7px) scale(1.06)}}",
      "@keyframes lxCannon{0%{opacity:0;transform:translate(0,0) rotate(0) scale(.6)}14%{opacity:1}78%{opacity:1}100%{opacity:0;transform:translate(var(--cx,60px),var(--cy,-120px)) rotate(var(--cr,240deg)) scale(1)}}",
      /* ---- Landscape / PC Tabletop View (min-width: 720px + landscape) ---- */
      "@media (min-width:720px) and (orientation:landscape){" +
        "html.ag-game-on " + R + ".lx.lx-pdl{display:grid!important;grid-template-columns:minmax(188px,240px) auto minmax(188px,240px);grid-template-rows:auto 1fr 1fr auto auto;column-gap:12px;row-gap:6px;align-items:center;justify-content:center;max-width:1120px!important;margin:0 auto;height:calc(100dvh - 14px);padding-bottom:4px}" +
        "html.ag-game-on " + R + ".lx.lx-pdl > .lx-top{grid-column:1 / -1;grid-row:1}" +
        "html.ag-game-on " + R + "#ag-pane-ludo .lx-bw,html.ag-game-on " + R + "#ag-pane-ludo .lx-bw.has-scroll{grid-column:2;grid-row:2 / 4;width:min(calc(100dvh - 88px),calc(100vw - 390px),650px)!important;max-width:650px!important;margin:0 auto}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-cv-wrap{grid-column:2;grid-row:2 / 4;width:min(calc(100dvh - 114px),calc(100vw - 390px),620px)!important;max-width:620px!important;margin:0 auto}" +
        "html.ag-game-on " + R + ".lx.lx-pdl > .lx-rt:not(.sl-three),html.ag-game-on " + R + ".lx.lx-pdl > .lx-rb:not(.sl-three){display:contents!important}" +
        "html.ag-game-on " + R + ".lx.lx-pdl > .lx-rt:not(.sl-three) > *:nth-child(1){grid-column:1;grid-row:2;align-self:start}" +
        "html.ag-game-on " + R + ".lx.lx-pdl > .lx-rt:not(.sl-three) > *:nth-child(2){grid-column:3;grid-row:2;align-self:start}" +
        "html.ag-game-on " + R + ".lx.lx-pdl > .lx-rb:not(.sl-three) > *:nth-child(1){grid-column:1;grid-row:3;align-self:end}" +
        "html.ag-game-on " + R + ".lx.lx-pdl > .lx-rb:not(.sl-three) > *:nth-child(2){grid-column:3;grid-row:3;align-self:end}" +
        "html.ag-game-on " + R + ".lx.lx-pdl.lx-few > .lx-rt.sl-one > .lx-cell{grid-column:1;grid-row:2;align-self:start}" +
        "html.ag-game-on " + R + ".lx.lx-pdl.lx-few > .lx-rb.sl-one > .lx-cell{grid-column:3;grid-row:3;align-self:end}" +
        "html.ag-game-on " + R + "[data-ag-dpos='left'] .lx.lx-pdl.lx-few > .lx-rb.sl-one > .lx-cell{grid-column:1}" +
        "html.ag-game-on " + R + "[data-ag-dpos='right'] .lx.lx-pdl.lx-few > .lx-rt.sl-one > .lx-cell{grid-column:3}" +
        "html.ag-game-on " + R + ".lx.lx-pdl > .lx-rt.sl-three{grid-column:1 / -1;grid-row:2}" +
        "html.ag-game-on " + R + "#ag-pane-ludo .lx-pdl > #ld-race{grid-column:2;grid-row:4;margin-top:0!important}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .sl-bar-row{grid-column:2;grid-row:4;max-width:540px}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .sl-util{grid-column:2;grid-row:5;max-width:540px}" +
      "}",
      ".ag-flash{position:fixed;inset:0;z-index:2147483550;pointer-events:none;background:var(--fc,#fff);opacity:0;will-change:opacity;animation:agFlash .5s ease-out forwards}",
      "@keyframes agFlash{0%{opacity:0}14%{opacity:.35}100%{opacity:0}}",
      "@keyframes agDiePulse{0%,100%{filter:drop-shadow(0 0 5px var(--dc,#fbbf24))}50%{filter:drop-shadow(0 0 14px var(--dc,#fbbf24)) drop-shadow(0 0 26px var(--dc,#fbbf24))}}",
      R + ".lx-dock .lx-die.ready{animation:agDiePulse 1.1s ease-in-out infinite}",
      R + ".lx-dock .lx-die.ready + .lx-sh{opacity:.9}",
      R + ".ag-vol-l{display:flex;justify-content:space-between;align-items:center}",
      R + ".ag-vol-l b{color:var(--ag-tx);font-size:11px;letter-spacing:0}",
      R + ".ag-vol{display:flex;align-items:center;gap:10px;padding:.5rem .7rem;border-radius:.8rem;background:var(--ag-bg2);border:1px solid var(--ag-bd);color:var(--ag-t2)}",
      R + ".ag-vol .ag-i{width:16px;height:16px;flex:none}",
      R + ".ag-vol input[type=range]{flex:1;min-width:0;height:28px;margin:0;accent-color:#f59e0b;background:transparent;touch-action:pan-y}",
      R + ".ag-fail{padding:1rem;text-align:center;font-size:13px;color:var(--ag-t2)}",

      /* Shared Board Game UI */
      R + ".bg-box{max-width:30rem;margin:0 auto;color:var(--ag-tx)}",
      R + ".bg-box *{box-sizing:border-box}",
      R + ".bg-box button,.bg-box input{font-family:inherit;color:inherit}",
      R + ".bg-in{width:100%;padding:.45rem .75rem;border-radius:.75rem;font-size:13px;font-weight:600;background:var(--ag-bg2);border:1px solid var(--ag-bd);outline:none}",
      R + ".bg-in:focus{border-color:var(--ag-onb)}",
      R + ".bg-cta{width:100%;display:flex;align-items:center;justify-content:center;gap:.45rem;padding:.78rem 1rem;border-radius:1rem;font-weight:800;font-size:14px;color:#1f1300!important;background:linear-gradient(135deg,#fbbf24,#f59e0b 55%,#d97706);box-shadow:0 10px 22px -10px rgba(245,158,11,.75),0 1px 0 rgba(255,255,255,.4) inset;border:1px solid rgba(255,255,255,.25)}",
      R + ".bg-cta:active:not(:disabled){transform:scale(.985)}",
      R + ".bg-cta:disabled{opacity:.45;box-shadow:none}",
      R + ".bg-sec{display:flex;align-items:center;justify-content:center;gap:.4rem;padding:.6rem .8rem;border-radius:.9rem;font-weight:700;font-size:12px;background:var(--ag-bg2);border:1px solid var(--ag-bd)}",
      R + ".bg-pill{padding:.32rem .65rem;border-radius:999px;font-size:11px;font-weight:700;background:var(--ag-bg2);border:1px solid var(--ag-bd)}",
      R + ".bg-pill.on{color:var(--ag-actx);background:var(--ag-on);border-color:var(--ag-onb)}",
      R + ".bg-cv-wrap{position:relative;width:100%;max-width:580px;margin:0 auto;aspect-ratio:1/1;border-radius:16px;overflow:hidden}",
      R + ".ag-playing .ag-bar," + R + ".ag-playing:not(.ag-peek-cz) .ag-cz," + R + ".ag-playing .ag-speed-tag{display:none!important}",
      R + ".ag-playing.ag-peek-cz .ag-cz{display:block!important;margin-bottom:.55rem}",
      "html.ag-game-on " + R + ".bg-box{max-width:none}",
      R + "#ag-pane-snakes .bg-cv-wrap," + R + "#ag-pane-ludo .bg-cv-wrap{width:100%}",
      "html.ag-game-on " + R + "#ag-pane-snakes .bg-cv-wrap{width:min(100%,calc(100vh - 232px),calc(100vw - 2px));width:min(100%,calc(100dvh - 232px),calc(100vw - 2px));min-width:260px;background:transparent!important;border:0!important;box-shadow:none!important}",
      R + ".ag-playing .bg-emo{padding:.15rem 0;font-size:15px}",
      R + ".bg-cv{display:block;width:100%;height:100%;touch-action:manipulation}",
      R + ".bg-dice{width:56px;height:56px;border-radius:14px;display:grid;place-items:center;border:2px solid var(--ag-onb);background:var(--ag-bg2);box-shadow:0 8px 20px -6px rgba(0,0,0,.45);transition:transform .15s,border-color .2s;flex:none}",
      R + ".bg-dice:active:not(:disabled){transform:scale(.93)}",
      R + ".bg-dice:not(:disabled){border-color:var(--ag-ac);box-shadow:0 0 0 3px rgba(251,191,36,.28),0 10px 24px -6px rgba(245,158,11,.65)}",
      R + "#ag-pane-snakes .bg-cv-wrap{box-shadow:0 0 0 2px rgba(251,191,36,.38),0 0 26px -4px rgba(251,191,36,.35),0 20px 44px -14px rgba(0,0,0,.7)}",
      R + ".sl-shake{animation:slShake .52s cubic-bezier(.36,.07,.19,.97) both}",
      "@keyframes slShake{10%,90%{transform:translate(-2px,1px)}20%,80%{transform:translate(4px,-2px)}30%,50%,70%{transform:translate(-7px,3px) rotate(-.5deg)}40%,60%{transform:translate(7px,-3px) rotate(.5deg)}}",
      R + ".bg-dice:disabled{opacity:.55}",
      R + ".sl-sq{font-size:10.5px;font-weight:800;opacity:.92;margin-top:2px}",
      R + ".sl-sq b{font-weight:900}",
      R + "#ag-pane-snakes .bg-cv-wrap{margin:2px auto}",
      R + ".sl-pc{padding:.2rem .5rem .2rem .2rem;gap:4px;overflow:visible;min-height:62px}",
      R + ".sl-pc.turn{box-shadow:0 0 0 2px var(--ag-ac),0 8px 18px -8px rgba(245,158,11,.7)}",
      R + ".sl-pc .lx-dwrap{flex:none;padding:10px 11px 9px}",
      R + ".sl-pc .lx-die{--s:36px}",
      R + ".sl-pc .lx-dwrap::before{width:50px;height:50px;margin:-31px 0 0 -25px}",
      R + ".sl-pc .lx-sh{width:30px;margin-left:-15px;bottom:1px;height:7px}",
      R + ".sl-pi{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}",
      R + ".sl-pn{display:flex;align-items:center;gap:5px;min-width:0}",
      R + ".bg-dice.roll{animation:bgSpin 1s ease-in-out}",
      "@keyframes bgSpin{0%{transform:rotate(0) scale(1)}30%{transform:rotate(-16deg) scale(1.1)}70%{transform:rotate(16deg) scale(1.1)}100%{transform:rotate(0) scale(1)}}",
      R + ".bg-pchip{position:relative;display:flex;align-items:center;gap:6px;padding:.38rem .58rem;border-radius:.8rem;background:var(--ag-bg2);border:1.5px solid var(--ag-bd);font-size:11.5px;font-weight:700;min-width:0;transition:border-color .2s,background .2s}",
      R + ".bg-pchip.turn{border-color:var(--ag-onb);background:var(--ag-on)}",
      R + ".bg-dot{width:10px;height:10px;border-radius:50%;flex:none}",
      R + ".bg-code{font-size:2.4rem;line-height:1.1;font-weight:900;letter-spacing:.2em;padding-left:.2em;color:var(--ag-ac)}",
      R + ".bg-emo-bar{display:flex;align-items:center;justify-content:space-between;gap:4px}",
      R + ".bg-emo{flex:1;padding:.3rem 0;border-radius:.7rem;background:var(--ag-bg2);border:1px solid var(--ag-bd);font-size:16px;line-height:1.2}",
      R + ".bg-emo:active{transform:scale(.9)}",
      R + ".bg-bubble{position:absolute;right:6px;top:-14px;font-size:20px;pointer-events:none;animation:bgPop 1.3s ease-out forwards;z-index:5}",
      "@keyframes bgPop{0%{opacity:0;transform:translateY(6px) scale(.7)}20%{opacity:1;transform:translateY(-4px) scale(1.15)}80%{opacity:1;transform:translateY(-12px) scale(1)}100%{opacity:0;transform:translateY(-20px) scale(.9)}}",
      "@media(prefers-reduced-motion:reduce){" + R + ".bg-dice.roll," + R + ".bg-bubble{animation:none}}",
      /* Painted avatar portrait inside .lx-av */
      R + ".lx-av{overflow:visible}",
      R + ".lx-av .ag-av-img{position:relative;z-index:2;width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block}",
      R + ".lx-emb .lx-av .ag-av-img{border-radius:9px;padding:1px}",
      R + ".lx-av .ag-av-img.ag-bot-av{object-fit:contain;padding:3px;background:radial-gradient(circle at 50% 35%,#312e81,#0f172a)}",
      /* Quick Rules Modal */
      ".ag-rules-bg{position:fixed;inset:0;z-index:2147483500;display:grid;place-items:center;padding:16px;background:rgba(2,6,23,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:agFadeIn .18s ease-out}",
      ".ag-rules-card{width:100%;max-width:420px;max-height:84vh;overflow-y:auto;border-radius:22px;padding:16px 16px 18px;color:#f8fafc;background:linear-gradient(165deg,#1e1b4b,#0f172a);border:1.5px solid rgba(251,191,36,.48);box-shadow:0 24px 60px -14px rgba(0,0,0,.85)}",
      "html.bright-mode .ag-rules-card{color:#0f172a;background:linear-gradient(165deg,#ffffff,#f1f5f9);border-color:rgba(217,119,6,.55)}",
      ".ag-rules-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}",
      ".ag-rules-hd h3{margin:0;font-size:16px;font-weight:900;letter-spacing:.01em}",
      ".ag-rules-x{width:32px;height:32px;border-radius:10px;border:1px solid rgba(148,163,184,.35);background:rgba(148,163,184,.14);color:inherit;font-size:16px;font-weight:900;cursor:pointer}",
      ".ag-rules-list{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;list-style:none}",
      ".ag-rules-list li{display:flex;gap:9px;align-items:flex-start;padding:8px 10px;border-radius:13px;background:rgba(148,163,184,.12);border:1px solid rgba(148,163,184,.18);font-size:12.5px;line-height:1.4;font-weight:600}",
      ".ag-rules-list li span{font-size:16px;line-height:1.2;flex:none}",
      "@keyframes agFadeIn{from{opacity:0}to{opacity:1}}",
      ".ag-hist-tabs{display:flex;gap:5px;margin-bottom:10px}",
      ".ag-hist-tab{flex:1;padding:6px 8px;border-radius:10px;border:1px solid rgba(148,163,184,.3);background:rgba(148,163,184,.12);color:inherit;font-size:11.5px;font-weight:800;cursor:pointer}",
      ".ag-hist-tab.on{background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1f1300;border-color:#fde047}",
      ".ag-hist-list{display:flex;flex-direction:column;gap:7px;max-height:54vh;overflow-y:auto}",
      ".ag-hist-it{display:flex;align-items:center;gap:9px;padding:8px 10px;border-radius:13px;background:rgba(148,163,184,.12);border:1px solid rgba(148,163,184,.2);font-size:12px}",
      ".ag-hist-dot{width:11px;height:11px;border-radius:50%;flex:none;box-shadow:0 0 0 2px rgba(255,255,255,.55)}",
      ".ag-hist-ft{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px}",
      ".ag-hist-clr{padding:5px 10px;border-radius:9px;border:1px solid rgba(239,68,68,.45);background:rgba(239,68,68,.14);color:#fca5a5;font-size:11px;font-weight:800;cursor:pointer}",
      "html.bright-mode .ag-hist-clr{color:#b91c1c}",
      R + ".lx-hist-btn{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;border:1px solid var(--ag-onb);background:var(--ag-on);color:var(--ag-actx);font-size:10.5px;font-weight:800;flex:none;cursor:pointer}",
      R + ".lx-hist-btn:active{transform:scale(.94)}",
      R + ".lx-rm-box{margin-top:10px;padding:8px 10px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);text-align:left}",
      "html.bright-mode " + R + "#ag-pane-snakes .lx-rm-box{background:var(--ag-bg2);border-color:var(--ag-bd)}",
      R + ".lx-rm-lbl{font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.78;margin-bottom:5px}",
      R + ".lx-rm-row{display:flex;gap:5px;flex-wrap:wrap}",
      R + ".lx-rm-pill{flex:1;min-width:64px;padding:6px 8px;border-radius:10px;border:1.5px solid rgba(148,163,184,.35);background:rgba(15,23,42,.35);color:inherit;font-size:11.5px;font-weight:800;text-align:center;cursor:pointer}",
      "html.bright-mode " + R + "#ag-pane-snakes .lx-rm-pill{background:var(--ag-bg)}",
      R + ".lx-rm-pill.on{background:linear-gradient(135deg,#fde047,#f59e0b);color:#1f1300!important;border-color:#fef08a}",
      /* ---- Phase 4: Leaderboard, Spectator Badge, 4P Tournament Bracket ---- */
      R + ".lx-lb-btn{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;border:1px solid rgba(251,191,36,.7);background:linear-gradient(135deg,rgba(251,191,36,.28),rgba(245,158,11,.14));color:var(--ag-actx);font-size:10.5px;font-weight:900;flex:none;cursor:pointer}",
      R + ".lx-lb-btn:active{transform:scale(.94)}",
      ".ag-lb-row{display:flex;align-items:center;gap:9px;padding:8px 10px;border-radius:13px;background:rgba(148,163,184,.12);border:1px solid rgba(148,163,184,.2);font-size:12px}",
      ".ag-lb-row.me{background:rgba(251,191,36,.2);border-color:rgba(251,191,36,.75)}",
      ".ag-lb-rk{width:24px;text-align:center;font-weight:900;font-size:13px;flex:none}",
      R + ".lx-spec-pill{flex:none;display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;background:linear-gradient(135deg,#0ea5e9,#6366f1);border:1px solid #bae6fd;color:#fff;font-size:10px;font-weight:900;white-space:nowrap;box-shadow:0 0 12px -2px rgba(56,189,248,.75)}",
      R + ".lx-spec-dot{width:6px;height:6px;border-radius:50%;background:#fca5a5;box-shadow:0 0 6px #ef4444;animation:lxPdot 1s ease-in-out infinite}",
      R + ".lx-show-pill{flex:none;display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;background:linear-gradient(135deg,#a855f7,#ec4899);border:1px solid #f5d0fe;color:#fff;font-size:10px;font-weight:900;white-space:nowrap;box-shadow:0 0 12px -2px rgba(168,85,247,.75)}",
      R + ".lx-watch-btn{flex:none;padding:0 11px;border-radius:14px;font-weight:800;font-size:12px;background:rgba(56,189,248,.16);border:1.5px solid rgba(56,189,248,.55);color:var(--ag-tx);display:inline-flex;align-items:center;gap:5px}",
      R + ".lx-watch-btn:active{transform:scale(.95)}",
      R + ".lx-bot-tog{flex:none;width:28px;height:28px;padding:2px;border-radius:9px;display:grid;place-items:center;overflow:hidden;border:1.5px solid rgba(251,191,36,.48);background:var(--ag-bg);font-size:12px;font-weight:900;color:var(--ag-tx);transition:transform .13s,border-color .18s,background .18s}",
      R + ".lx-bot-tog:active{transform:scale(.88)}",
      R + ".lx-bot-tog.bot{background:rgba(99,102,241,.22);border-color:rgba(129,140,248,.75);color:#c7d2fe}",
      "html.bright-mode " + R + ".lx-bot-tog.bot{color:#4338ca}",
      R + ".lx-bt-img{width:100%;height:100%;object-fit:cover;border-radius:6px;display:block}",
      R + ".lx-bt-img.bot{object-fit:contain;padding:1px}",
      R + ".lx-br-role{flex:none;width:18px;height:18px;border-radius:6px;overflow:hidden;display:grid;place-items:center;background:rgba(15,23,42,.35);font-size:10px}",
      R + ".lx-br-role .lx-bt-img{border-radius:5px}",
      R + ".lx-br-tree{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center}",
      R + ".lx-br-col{display:flex;flex-direction:column;gap:10px}",
      R + ".lx-br-m{padding:8px;border-radius:14px;background:var(--ag-bg2);border:1.5px solid var(--ag-bd);display:flex;flex-direction:column;gap:5px}",
      R + ".lx-br-m.next{border-color:#fbbf24;box-shadow:0 0 18px -6px rgba(251,191,36,.75);background:var(--ag-on)}",
      R + ".lx-br-m.done{opacity:.86}",
      R + ".lx-br-lbl{font-size:9.5px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--ag-t2)}",
      R + ".lx-br-m.next .lx-br-lbl{color:var(--ag-actx)}",
      R + ".lx-br-p{display:flex;align-items:center;gap:6px;padding:5px 7px;border-radius:10px;background:var(--ag-bg);border:1px solid var(--ag-bd);font-size:11.5px;font-weight:800;min-width:0}",
      R + ".lx-br-p.tbd{opacity:.48;font-style:italic}",
      R + ".lx-br-p.win{border-color:#4ade80;background:rgba(34,197,94,.16)}",
      R + ".lx-br-p.lost{opacity:.48;text-decoration:line-through}",
      R + ".lx-br-dot{width:9px;height:9px;border-radius:50%;flex:none;background:var(--ag-t2)}",
      R + ".lx-br-nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      R + ".lx-br-chk{color:#4ade80;font-weight:900;flex:none}",
      R + ".lx-br-champ{margin-bottom:12px;padding:12px;border-radius:16px;text-align:center;color:#fff;background:radial-gradient(100% 90% at 50% 0%,rgba(251,191,36,.42),rgba(15,23,42,.86));border:2px solid #fde047;box-shadow:0 10px 26px -8px var(--cc,#fbbf24)}"
    ];
    var st = document.createElement("style"); st.id = "ag-style"; st.textContent = css.join("\n");
    document.head.appendChild(st);
  }

  /* ---------- mount ---------- */
  function boot() {
    root = document.getElementById("quiz-arena-root");
    if (!root || root.getAttribute("data-ag") === "1") return;
    if (root.getAttribute("data-qa") !== "1" && window.QuizArena && window.QuizArena.mount) { try { window.QuizArena.mount(); } catch (e) { } }
    root.setAttribute("data-ag", "1");
    injectCss();
    var kids = []; while (root.firstChild) kids.push(root.removeChild(root.firstChild));
    root.innerHTML = shellHTML();
    var qp = q("#ag-pane-quiz");
    if (kids.length) kids.forEach(function (k) { qp.appendChild(k); });
    else qp.innerHTML = '<div class="ag-fail">Quiz Arena could not load. Please refresh the page.</div>';

    try {
      if (pendingInvite) {
        P.tab = pendingInvite.game;
      } else if (window.QuizArena && window.QuizArena.invite && window.QuizArena.invite()) {
        P.tab = "quiz";
      }
    } catch (e) { }

    window.addEventListener("qa:invite", function () { if (!pendingInvite) setTab("quiz"); });
    root.addEventListener("click", onClick);
    root.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("keydown", keyGuard, true);
    window.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      var md = document.getElementById("ag-rules-modal") || document.getElementById("ag-hist-modal") || document.getElementById("ag-lb-modal");
      if (md) { md.remove(); e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    window.addEventListener("resize", function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () {
        drawThumbs();
        if (P.tab !== "quiz" && GAMES[P.tab] && GAMES[P.tab].onShow) { try { GAMES[P.tab].onShow(); } catch (e) { } }
      }, 150);
    });
    lastBright = bright();
    try {
      new MutationObserver(function () {
        var b = bright(); if (b === lastBright) return; lastBright = b;
        commit("theme", true);
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    } catch (e) { }

    var vq = document.getElementById("view-quiz");
    if (vq) {
      try {
        new MutationObserver(function () {
          if (!vq.classList.contains("hidden")) {
            window.requestAnimationFrame(function () {
              drawThumbs();
              if (P.tab !== "quiz" && GAMES[P.tab] && mounted[P.tab] === "game" && GAMES[P.tab].onShow) {
                try { GAMES[P.tab].onShow(); } catch (e) { }
              }
            });
          }
        }).observe(vq, { attributes: true, attributeFilter: ["class"] });
      } catch (e) { }
    }

    if (P.tab !== "quiz") mountGame(P.tab);
    applyVars(); syncUI(); icons();
    window.requestAnimationFrame(drawThumbs);
    for (var id in GAMES) if (P.tab === id) mountGame(id);
  }

  var api = window.ArenaGames = {
    version: "3.0.0-studio",
    getPrefs: copyPrefs,
    setPref: setPref,
    setVolume: setVolume,
    setMusic: setMusic,
    getVolume: function () { return P.volume; },
    applyPreset: applyPreset,
    randomizeStudio: randomizeStudio,
    resetPrefs: resetPrefs,
    subscribe: function (fn) { subs.push(fn); return function () { var i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); }; },
    getBoard: getBoard,
    getPalette: getPalette,
    boards: function () { return BOARD_IDS.slice(); },
    pieces: function () { return PIECES.map(function (p) { return p[0]; }); },
    pieceList: function () { return PIECES.slice(); },
    ensurePieceArt: function () { },
    ensureAllPiecePacks: function () { },
    avatarList: function () { return []; },
    getAvatar: function () { return "prince"; },
    getAvatarSprite: function () { return null; },
    ensureAvatarArt: function () { },
    ensureAllAvatarPacks: function () { },
    paintPiecePickers: paintPiecePickers,
    paintAvatarPickers: paintAvatarPickers,
    paintBoardBg: paintBoardBg,
    drawToken: drawToken,
    shade: shade,
    alpha: alpha,
    playSfx: playSfx,
    vibrate: vibrate,
    toggleStudio: toggleInGameStudio,
    speed: function () { return agShowcaseFast ? 2 : P.speed; },
    dur: function (ms) { return ms / (agShowcaseFast ? 2 : P.speed); },
    isShowcaseFast: function () { return agShowcaseFast; },
    getTrail: function () { return P.trail; },
    getPiece: function () { return P.piece; },
    getPaletteId: function () { return P.palette; },
    isMuted: function () { return !!P.mute; },
    registerGame: registerGame,
    setTab: setTab,
    getTab: function () { return P.tab; },
    avatarHTML: function (name, idx, isHuman, isBot) {
      if (isBot) return uiIco("pc_pilot", "🤖", "ag-av-img ag-bot-av");
      return '<b>' + esc((name || "?").charAt(0).toUpperCase()) + '</b>';
    },
    seatRoleHTML: function (isBot, name, idx, isHuman) {
      if (isBot) return uiIco("pc_pilot", "🤖", "lx-bt-img bot");
      return '👤';
    },
    showRules: function (game) {
      var old = document.getElementById("ag-rules-modal"); if (old) old.remove();
      var isLudo = game === "ludo";
      var items = isLudo ? [
        ["🎲", "<b>Roll a 6</b> to bring a piece out of your yard and earn a bonus roll. Rolling <b>three 6s</b> in a row skips your turn."],
        ["⭐", "<b>Safe Stars</b> protect all pieces sitting on them from being captured."],
        ["⚔️", "<b>Captures &amp; Home:</b> Landing on a rival sends them back to their yard and awards a bonus roll plus a <b>Power Card</b>."],
        ["🎴", "<b>Power Cards (Offline):</b> Use <b>✨ 6</b> (guaranteed 6), <b>🛡️ Shield</b> (blocks captures until next turn), or <b>🧲 ±1 Nudge</b> (shift your dice by +1 or -1 after rolling; tapping Keep refunds it)."],
        ["🤝", "<b>2v2 Team Mode (4P):</b> Opposite corners pair up (Red+Yellow vs Green+Blue). Teammates can't capture each other and win together once all team pieces reach Home."],
        ["🕹️", "<b>Arcade &amp; House Rules:</b> Toggle <b>⚡ 15T Points Rush</b> (most points in 15 rounds wins), <b>⚔️ Kill to Enter</b> (score 1 capture to unlock Home), <b>🧱 Blockades</b> (2+ allied pieces block rivals), <b>💀 Sudden Death</b> (Safe Stars vanish after Turn 35), or offline <b>🎁 Mystery Crates</b>."],
        ["🎥", "<b>Controls &amp; Shortcuts:</b> Customize <b>Action Camera Zoom</b> &amp; Studio toggles anytime. Desktop keys: <b>Space</b> roll, <b>P/Esc</b> pause, <b>G</b> Lucky 6, <b>S</b> Shield, <b>N</b> Nudge."]
      ] : [
        ["🎯", "<b>Classic (100) or Sprint (50):</b> Race from Square 1 to the top tile. Pick <b>Exact</b>, <b>Bounce-Back</b> (rebound on overshoot), or <b>Relaxed</b> (any roll reaching the top wins) finish rules on Setup."],
        ["🌫️", "<b>Fog of War &amp; Daily Maps:</b> Toggle <b>Fog of War</b> to shroud upper rows in twilight mist until players climb, or play today's fair <b>Daily IST Seeded Board</b> / tap <b>Shuffle</b> for a brand-new random map."],
        ["🔥", "<b>Bonus Roll:</b> Rolling a <b>6</b> gives you an extra turn."],
        ["🪜", "<b>Ladders &amp; Power Cards:</b> Climbing a ladder awards an offline <b>Power Card</b>: <b>✨ Lucky 6</b>, <b>🛡️ Snake Shield</b> (blocks a snake bite), or <b>🧲 ±1 Nudge</b> (+1/-1 dice shift; Keep refunds it)."],
        ["👆", "<b>Tap-to-Inspect:</b> Tap any snake or ladder on the board to highlight its full path and see its exact jump (e.g. <code>28 → 84</code>)."],
        ["🐍", "<b>Endgame &amp; Shifting Snakes:</b> <b>Endgame Slither</b> (default ON on Easy, optional on Medium/Hard) smoothly glides 1 snake at 75, 2 at 85, and 2–3 at 95 (36/42/46 on Sprint) one-by-one. Medium/Hard also shift periodically."],
        ["🎁", "<b>Mystery Crates (Offline):</b> Enable on Setup to spawn glowing gift boxes on empty tiles—land on one for a random Power Card, +3 Turbo Hop, Free Shield, Bonus Roll, or an icy -2 Slip!"],
        ["🎥", "<b>Controls &amp; Shortcuts:</b> Customize <b>Action Camera Zoom</b> &amp; <b>Eco FX</b> in Arena Studio. Desktop keys: <b>Space</b> roll, <b>P/Esc</b> pause, <b>G</b> Lucky 6, <b>S</b> Shield, <b>N</b> Nudge."]
      ];
      var m = document.createElement("div");
      m.id = "ag-rules-modal"; m.className = "ag-rules-bg";
      m.innerHTML = '<div class="ag-rules-card" role="dialog" aria-modal="true">' +
        '<div class="ag-rules-hd"><h3>' + (isLudo ? '🎲 Ludo Arena Rules' : '🐍 Snakes &amp; Ladders Rules') + '</h3>' +
        '<button type="button" class="ag-rules-x" aria-label="Close">✕</button></div>' +
        '<ul class="ag-rules-list">' + items.map(function (it) { return '<li><span>' + it[0] + '</span><div>' + it[1] + '</div></li>'; }).join("") + '</ul></div>';
      m.addEventListener("click", function (ev) { if (ev.target === m || ev.target.closest(".ag-rules-x")) m.remove(); });
      document.body.appendChild(m);
      playSfx("click");
    },
    showHistory: function (filterGame) {
      var old = document.getElementById("ag-hist-modal"); if (old) old.remove();
      var curF = (filterGame === "ludo" || filterGame === "snakes") ? filterGame : "all";
      var m = document.createElement("div");
      m.id = "ag-hist-modal"; m.className = "ag-rules-bg";
      function paint() {
        var all = loadHistory();
        var rows = curF === "all" ? all : all.filter(function (x) { return x.game === curF; });
        var listH = rows.length ? rows.map(function (it) {
          var gIcon = it.game === "ludo" ? "🎲" : "🐍";
          var modeLbl = it.mode === "online" ? "Online" : (it.mode === "local" ? "Pass & Play" : "vs Bots");
          var sub = modeLbl + " · " + (it.players || 2) + "P" + (it.teams ? " 2v2" : "") + (it.diff ? " · " + it.diff : "") + (it.dur ? " · ⏱ " + Math.floor(it.dur / 60) + ":" + ("0" + (it.dur % 60)).slice(-2) : "");
          return '<div class="ag-hist-it">' +
            '<span style="font-size:18px;flex:none">' + gIcon + '</span>' +
            '<span class="ag-hist-dot" style="background:' + esc(it.winnerCol || "#fbbf24") + '"></span>' +
            '<div style="flex:1;min-width:0"><div style="font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">🏆 ' + esc(it.winner || "Winner") + '</div>' +
            '<div style="font-size:10.5px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(sub) + '</div>' +
            (it.meta ? '<div style="font-size:10.5px;opacity:.88;margin-top:2px">' + esc(it.meta) + '</div>' : '') + '</div>' +
            '<span style="font-size:10px;opacity:.65;flex:none">' + agoShort(it.at) + '</span></div>';
        }).join("") : '<div style="text-align:center;padding:22px 10px;opacity:.72;font-size:12.5px;font-weight:700">No completed matches recorded yet. Finish a game to log it here!</div>';
        m.innerHTML = '<div class="ag-rules-card" role="dialog" aria-modal="true">' +
          '<div class="ag-rules-hd"><h3>📜 Match History (Last 15)</h3>' +
          '<button type="button" class="ag-rules-x" aria-label="Close">✕</button></div>' +
          '<div class="ag-hist-tabs">' +
          [["all", "All (" + all.length + ")"], ["ludo", "🎲 Ludo"], ["snakes", "🐍 S&L"]].map(function (t) {
            return '<button type="button" class="ag-hist-tab' + (curF === t[0] ? " on" : "") + '" data-hf="' + t[0] + '">' + t[1] + '</button>';
          }).join("") + '</div>' +
          '<div class="ag-hist-list">' + listH + '</div>' +
          '<div class="ag-hist-ft"><span style="font-size:10.5px;opacity:.7">Saved locally on this device</span>' +
          (all.length ? '<button type="button" class="ag-hist-clr" data-hclr="1">Clear History</button>' : '') + '</div></div>';
      }
      paint();
      m.addEventListener("click", function (ev) {
        if (ev.target === m || ev.target.closest(".ag-rules-x")) { m.remove(); return; }
        var tb = ev.target.closest("[data-hf]");
        if (tb) { curF = tb.getAttribute("data-hf"); playSfx("tab"); paint(); return; }
        if (ev.target.closest("[data-hclr]")) { clearHistory(); playSfx("click"); paint(); }
      });
      document.body.appendChild(m);
      playSfx("click");
    },
    showLeaderboard: function (filterGame) {
      var old = document.getElementById("ag-lb-modal"); if (old) old.remove();
      var curF = (filterGame === "ludo" || filterGame === "snakes") ? filterGame : "all";
      var m = document.createElement("div");
      m.id = "ag-lb-modal"; m.className = "ag-rules-bg";
      var state = { loading: true, week: weekKey(), entries: {}, myUid: "", online: false };
      function paint() {
        var list = Object.keys(state.entries || {}).map(function (uid) {
          var e = state.entries[uid] || {};
          var lW = e.ludoW | 0, lG = e.ludoG | 0, sW = e.slW | 0, sG = e.slG | 0;
          var wins = curF === "ludo" ? lW : (curF === "snakes" ? sW : lW + sW);
          var games = curF === "ludo" ? lG : (curF === "snakes" ? sG : lG + sG);
          return { uid: uid, name: e.name || "Player", wins: wins, games: games, xp: e.xp | 0, updatedAt: e.updatedAt || 0 };
        }).filter(function (r) { return r.games > 0 || r.xp > 0; }).sort(function (a, b) {
          if (b.wins !== a.wins) return b.wins - a.wins;
          if (b.xp !== a.xp) return b.xp - a.xp;
          return b.games - a.games;
        }).slice(0, 20);
        var medals = ["🥇", "🥈", "🥉"];
        var bodyH = state.loading
          ? '<div style="text-align:center;padding:24px 10px;opacity:.78;font-size:12.5px;font-weight:700">Loading weekly batch standings…</div>'
          : (list.length ? list.map(function (r, idx) {
              var isMe = state.myUid && r.uid === state.myUid;
              var wr = r.games ? Math.round(r.wins / r.games * 100) : 0;
              return '<div class="ag-lb-row' + (isMe ? " me" : "") + '">' +
                '<span class="ag-lb-rk">' + (medals[idx] || ("#" + (idx + 1))) + '</span>' +
                '<div style="flex:1;min-width:0"><div style="font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.name) + (isMe ? ' <span style="color:#fde047">(You)</span>' : '') + '</div>' +
                '<div style="font-size:10.5px;opacity:.75">' + r.wins + 'W / ' + r.games + 'G · ' + wr + '% win rate</div></div>' +
                '<div style="text-align:right;flex:none"><div style="font-weight:900;color:var(--ag-ac)">' + r.xp + ' XP</div>' +
                '<div style="font-size:9.5px;opacity:.68">' + agoShort(r.updatedAt) + '</div></div></div>';
            }).join("") : '<div style="text-align:center;padding:22px 10px;opacity:.74;font-size:12.5px;font-weight:700">No matches logged yet for ' + esc(state.week) + '. Finish a match to claim #1!</div>');
        m.innerHTML = '<div class="ag-rules-card" role="dialog" aria-modal="true">' +
          '<div class="ag-rules-hd"><h3>🏆 Weekly Batch Leaderboard</h3>' +
          '<button type="button" class="ag-rules-x" aria-label="Close">✕</button></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:800;opacity:.8;margin:-4px 0 8px"><span>📅 ' + esc(state.week) + ' · Resets Monday</span><span>' + (state.loading ? 'Syncing…' : (state.online ? '🟢 Live Firestore' : '🟠 Offline Cache')) + '</span></div>' +
          '<div class="ag-hist-tabs">' +
          [["all", "🏆 All"], ["ludo", "🎲 Ludo"], ["snakes", "🐍 S&L"]].map(function (t) {
            return '<button type="button" class="ag-hist-tab' + (curF === t[0] ? " on" : "") + '" data-lbf="' + t[0] + '">' + t[1] + '</button>';
          }).join("") + '</div>' +
          '<div class="ag-hist-list">' + bodyH + '</div>' +
          '<div class="ag-hist-ft"><span style="font-size:10.5px;opacity:.7">Ranked by Weekly Wins → XP</span>' +
          '<button type="button" class="ag-hist-tab" style="flex:none;padding:5px 10px" data-lbr="1">↻ Refresh</button></div></div>';
      }
      function loadNow() {
        state.loading = true; paint();
        fetchWeeklyLb().then(function (res) {
          state.loading = false; state.week = res.week; state.entries = res.entries; state.myUid = res.myUid; state.online = res.online;
          paint();
        });
      }
      m.addEventListener("click", function (ev) {
        if (ev.target === m || ev.target.closest(".ag-rules-x")) { m.remove(); return; }
        var tb = ev.target.closest("[data-lbf]");
        if (tb) { curF = tb.getAttribute("data-lbf"); playSfx("tab"); paint(); return; }
        if (ev.target.closest("[data-lbr]")) { playSfx("click"); loadNow(); }
      });
      document.body.appendChild(m);
      playSfx("click");
      loadNow();
    }
  };
  /* =====================================================================
   * GAME 1: SNAKES & LADDERS (Offline + Online Friends + Studio Integration)
   * ===================================================================== */
  (function () {
    /* ===== DIFFICULTY: Easy = the classic board, Medium = more snakes, Hard = even more (incl. a MEGA snake 99 -> 41) ===== */
    var DIFFS = {
      easy:   { name: "Easy",   icon: "sprout", col: "#4ade80", sub: "8 snakes",     maxShifts: 0, note: "Classic board · 8 snakes · 8 ladders",
                L: { 4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91 },
                S: { 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78 } },
      medium: { name: "Medium", icon: "flame",  col: "#fbbf24", sub: "10 · 3× shift", maxShifts: 3, note: "10 snakes · 8 ladders · snakes slither 3× per match",
                L: { 3: 22, 8: 30, 20: 41, 27: 83, 36: 57, 50: 69, 66: 87, 72: 91 },
                S: { 16: 6, 34: 12, 47: 26, 56: 19, 62: 38, 75: 44, 89: 53, 93: 68, 96: 77, 99: 61 } },
      hard:   { name: "Hard",   icon: "skull",  col: "#f87171", sub: "12 · 4× shift", maxShifts: 4, note: "12 snakes · MEGA dragon · snakes slither 4× per match",
                L: { 2: 22, 10: 31, 15: 36, 26: 46, 39: 59, 52: 72, 66: 85, 78: 94 },
                S: { 17: 7, 33: 12, 45: 24, 56: 35, 61: 21, 68: 47, 74: 53, 86: 62, 89: 65, 93: 70, 97: 76, 99: 41 } }
    };
    var SPRINT_DIFFS = {
      easy:   { name: "Easy",   maxShifts: 0, note: "50-Sq Sprint · 5 snakes · 5 ladders · ~2 min",
                L: { 3: 15, 8: 25, 19: 38, 28: 44, 34: 47 },
                S: { 14: 5, 27: 11, 36: 18, 43: 24, 49: 31 } },
      medium: { name: "Medium", maxShifts: 2, note: "50-Sq Sprint · 6 snakes · 5 ladders · 2× shift",
                L: { 2: 14, 9: 26, 17: 35, 29: 43, 33: 46 },
                S: { 13: 4, 24: 9, 32: 15, 39: 21, 45: 27, 49: 22 } },
      hard:   { name: "Hard",   maxShifts: 3, note: "50-Sq Sprint · 7 snakes · MEGA 49→14 · 3× shift",
                L: { 3: 16, 10: 27, 18: 34, 26: 41, 35: 47 },
                S: { 12: 3, 21: 7, 29: 13, 36: 19, 42: 23, 46: 28, 49: 14 } }
    };
    var LADDERS = {}, SNAKES = {}, curDiff = "easy", curMax = 100, curRows = 10, curMapTag = "";
    function loadDiff() { try { var v = localStorage.getItem("iti_sl_diff"); if (DIFFS[v]) return v; } catch (e) { } return "easy"; }
    function loadSlFin() { try { var v = localStorage.getItem("iti_sl_fin"); if (v === "exact" || v === "bounce" || v === "relaxed") return v; } catch (e) { } return "exact"; }
    function loadSlMapMode() { try { var v = localStorage.getItem("iti_sl_map"); if (v === "classic" || v === "daily" || v === "random") return v; } catch (e) { } return "classic"; }
    function loadSlFlag(k) { try { return localStorage.getItem(k) === "1"; } catch (e) { return false; } }
    function istDateKey() {
      var d = new Date(Date.now() + 330 * 60000);
      return d.getUTCFullYear() + "-" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + "-" + ("0" + d.getUTCDate()).slice(-2);
    }
    function hashSeed(str) {
      var h = 2166136261 >>> 0, i;
      for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      return h || 1337;
    }
    function makePrng(seedStr) {
      var a = hashSeed(String(seedStr || "sl"));
      return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function generateSeededBoard(diff, maxN, seedStr) {
      var rng = makePrng(seedStr), used = { 1: 1 }, L = {}, S = {}, i;
      used[maxN] = 1;
      var isSp = maxN === 50;
      var lCount = isSp ? 5 : 8;
      var sCount = isSp ? (diff === "hard" ? 7 : (diff === "medium" ? 6 : 5)) : (diff === "hard" ? 12 : (diff === "medium" ? 10 : 8));
      function pickFree(lo, hi) {
        var arr = [], x;
        for (x = Math.max(2, lo); x <= Math.min(maxN - 1, hi); x++) if (!used[x]) arr.push(x);
        if (!arr.length) return 0;
        return arr[Math.floor(rng() * arr.length)];
      }
      function pickFreeRow(lo, hi, minRow, maxRow) {
        var arr = [], x, rw;
        for (x = Math.max(2, lo); x <= Math.min(maxN - 1, hi); x++) {
          if (used[x]) continue;
          rw = Math.floor((x - 1) / 10);
          if ((minRow != null && rw < minRow) || (maxRow != null && rw > maxRow)) continue;
          arr.push(x);
        }
        if (!arr.length) return 0;
        return arr[Math.floor(rng() * arr.length)];
      }
      var segs = [];
      function sqXY(n0) { var r0 = Math.floor((n0 - 1) / 10), c0 = (n0 - 1) % 10; return [r0 % 2 ? 9 - c0 : c0, r0]; }
      function segCross(a, b) {
        var ccw = function (p, q0, r0) { return (r0[1] - p[1]) * (q0[0] - p[0]) > (q0[1] - p[1]) * (r0[0] - p[0]); };
        return (ccw(a[0], b[0], b[1]) !== ccw(a[1], b[0], b[1])) && (ccw(a[0], a[1], b[0]) !== ccw(a[0], a[1], b[1]));
      }
      function countCross(nA, nB) {
        var seg = [sqXY(nA), sqXY(nB)], cnt = 0, si0;
        for (si0 = 0; si0 < segs.length; si0++) if (segCross(seg, segs[si0])) cnt++;
        return cnt;
      }
      var lStep = Math.floor((maxN - 14) / lCount), tr;
      for (i = 0; i < lCount; i++) {
        var bLo = 2 + i * lStep, bHi = Math.min(maxN - 12, bLo + lStep + 3);
        var minJump = isSp ? 8 : 11, maxJump = isSp ? 22 : (i === Math.floor(lCount / 2) ? 46 : 30);
        var bestL = null;
        for (tr = 0; tr < 16; tr++) {
          var from = (tr < 10 ? pickFree(bLo, bHi) : 0) || pickFree(2, maxN - 12);
          if (!from) break;
          var frRow = Math.floor((from - 1) / 10);
          var to = pickFreeRow(from + minJump, Math.min(maxN - 2, from + maxJump), frRow + 1, null) ||
                   pickFreeRow(from + 6, maxN - 2, frRow + 1, null);
          if (!to) continue;
          var crL = countCross(from, to);
          if (!bestL || crL < bestL.cr) bestL = { a: from, b: to, cr: crL };
          if (crL === 0) break;
        }
        if (bestL) { L[bestL.a] = bestL.b; used[bestL.a] = 1; used[bestL.b] = 1; segs.push([sqXY(bestL.a), sqXY(bestL.b)]); }
      }
      var sPlaced = 0;
      if (diff === "hard") {
        var mh = pickFree(maxN - (isSp ? 4 : 9), maxN - 1);
        var mt = mh ? pickFreeRow(isSp ? 10 : 28, mh - (isSp ? 24 : 42), null, Math.floor((mh - 1) / 10) - 1) : 0;
        if (mh && mt) { S[mh] = mt; used[mh] = 1; used[mt] = 1; segs.push([sqXY(mh), sqXY(mt)]); sPlaced++; }
      }
      var remS = sCount - sPlaced, sStep = Math.floor((maxN - (isSp ? 14 : 18)) / Math.max(1, remS));
      for (i = 0; i < remS; i++) {
        var hLo = (isSp ? 12 : 15) + i * sStep, hHi = Math.min(maxN - 1, hLo + sStep + 4);
        var minDrop = isSp ? 8 : 11, maxDrop = isSp ? 22 : 36;
        var bestS = null;
        for (tr = 0; tr < 16; tr++) {
          var head = (tr < 10 ? pickFree(hLo, hHi) : 0) || pickFree(isSp ? 11 : 12, maxN - 1);
          if (!head) break;
          var hdRow = Math.floor((head - 1) / 10);
          var tail = pickFreeRow(Math.max(2, head - maxDrop), head - minDrop, null, hdRow - 1) ||
                     pickFreeRow(2, head - 6, null, hdRow - 1);
          if (!tail) continue;
          var crS = countCross(head, tail);
          if (!bestS || crS < bestS.cr) bestS = { a: head, b: tail, cr: crS };
          if (crS === 0) break;
        }
        if (bestS) { S[bestS.a] = bestS.b; used[bestS.a] = 1; used[bestS.b] = 1; segs.push([sqXY(bestS.a), sqXY(bestS.b)]); }
      }
      return { L: L, S: S };
    }

    var host = null, view = "setup";
    function loadSlEg() {
      var o = loadJsonLS("iti_sl_eg_v1") || {};
      return { easy: o.easy !== false, medium: !!o.medium, hard: !!o.hard };
    }
    function saveSlEg() { saveJsonLS("iti_sl_eg_v1", cfg.egSlither); }
    function egSlitherOnFor(diff) { return !!(cfg.egSlither && cfg.egSlither[diff || cfg.diff]); }
    function egThresholds() { return curMax === 50 ? [36, 42, 46] : [75, 85, 95]; }
    var SL_BR_KEY = "iti_sl_bracket_v1", slBr = loadJsonLS(SL_BR_KEY);
    var SL_PC_KEY = "iti_sl_pieces_v1", SL_AV_KEY = "iti_sl_avatars_v1";
    var cfg = { mode: "ai", diff: loadDiff(), sprint: loadSlFlag("iti_sl_sprint"), fog: loadSlFlag("iti_sl_fog"), finishRule: loadSlFin(), mapMode: loadSlMapMode(), randSeed: Math.floor(10000 + Math.random() * 90000), crates: loadSlFlag("iti_sl_crates"), egSlither: loadSlEg(), showcase: false, count: 2, myName: savedName(), myPiece: ls("iti_ag_mypiece_v1") || "", myAvatar: ls("iti_ag_myavatar_v1") || "", names: ["You", "Bot 1", "Bot 2", "Bot 3"], bots: [false, true, true, true], localBots: [false, false, false, false], code: "", custom: {}, pieces: loadSeatPieces(SL_PC_KEY), avatars: loadSeatPieces(SL_AV_KEY), pick: null, avCat: "all", lobPick: false, lobAvPick: false };
    var st = null, rm = null, busy = false;
    var cv = null, ctx = null, off = null, offCtx = null, offKey = "", size = 0, sizeH = 0, dpr = 1;
    var raf = 0, botT = 0, diceT = 0, quitT = 0, particles = [];
    var gen = 0;
    function later(fn, ms) { var g = gen; function run() { if (g !== gen) return; if (st && st.paused) { setTimeout(run, 120); return; } fn(); } return setTimeout(run, ms); }

    if (pendingInvite && pendingInvite.game === "snakes") {
      cfg.mode = "online"; cfg.code = pendingInvite.code;
    }

    function slColors() { var c = getPalette(), k; if (!rm && cfg.mode !== "online") for (k in cfg.custom) c[+k] = cfg.custom[k]; return c; }
    function boardH(s) { return curRows === 5 ? Math.round(s * 0.58) : s; }
    function bossDropMin() { return curMax === 50 ? 22 : 40; }

    function cellCenter(n, s) {
      n = Math.max(1, Math.min(curMax, n));
      var idx = n - 1, row = Math.floor(idx / 10), col = idx % 10;
      if (row % 2 === 1) col = 9 - col;
      var scr = (api.hasScrollArt && api.hasScrollArt()) || "", sh = boardH(s);
      var padL = s * (scr === "scroll" ? 0.076 : (scr ? 0.088 : 0.028));
      var inner = s * (scr === "scroll" ? 0.818 : (scr ? 0.824 : 0.944));
      var cw = inner / 10;
      var padB = curRows === 5 ? ((sh - 5 * cw) / 2 + (scr === "scroll" ? sh * 0.02 : 0)) : (s * (scr === "scroll" ? 0.106 : (scr ? 0.088 : 0.028)));
      return { x: padL + (col + 0.5) * cw, y: sh - padB - (row + 0.5) * cw, cw: cw };
    }
    function squareAtPoint(x, y, s) {
      var scr = (api.hasScrollArt && api.hasScrollArt()) || "", sh = boardH(s);
      var padL = s * (scr === "scroll" ? 0.076 : (scr ? 0.088 : 0.028));
      var inner = s * (scr === "scroll" ? 0.818 : (scr ? 0.824 : 0.944));
      var cw = inner / 10;
      var padB = curRows === 5 ? ((sh - 5 * cw) / 2 + (scr === "scroll" ? sh * 0.02 : 0)) : (s * (scr === "scroll" ? 0.106 : (scr ? 0.088 : 0.028)));
      var col = Math.floor((x - padL) / cw);
      var row = Math.floor((sh - padB - y) / cw);
      if (col < 0 || col > 9 || row < 0 || row >= curRows) return 0;
      if (row % 2 === 1) col = 9 - col;
      return row * 10 + col + 1;
    }

    /* ================= WOW ENGINE: living snakes, ladders, FX ================= */
    var REDUCE_SL = false;
    try { REDUCE_SL = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { }
    var lraf = 0, lastDraw = 0, lastF = 0, dprCap = 2.5, lowFx = false, slowFrames = 0;
    var fx = { texts: [], rings: [], flash: null, celebrate: null };
    var biteFx = null, climbFx = null, swallowFx = null, slitherFx = null, inspectFx = null, slComet = [], slStars = [], fogRow = 1;
    var SN_COLS = ["#22c55e", "#ef4444", "#a855f7", "#f97316", "#06b6d4", "#eab308", "#ec4899", "#84cc16"];
    function snCol(i) { var a = api.getSnakeCols ? api.getSnakeCols() : SN_COLS; return a[i % a.length]; }
    var snakeKeys = [];
    var geoT = -1, geoV = {};
    function cloneSnakes(map) { var o = {}, k; for (k in map) o[+k] = +map[k]; return o; }
    function setSnakeMap(map) {
      SNAKES = cloneSnakes(map);
      snakeKeys = Object.keys(SNAKES).map(Number).sort(function (a, b) { return a - b; });
      geoT = -1; geoV = {}; offKey = "";
    }
    function diffMaxShifts(diff, isSprint) {
      var tbl = isSprint ? SPRINT_DIFFS : DIFFS;
      return (tbl[diff] && tbl[diff].maxShifts) || 0;
    }
    function applyLayout(id, opts) {
      opts = opts || {};
      var isSp = opts.sprint != null ? !!opts.sprint : !!cfg.sprint;
      curDiff = DIFFS[id] ? id : "easy";
      curMax = isSp ? 50 : 100;
      curRows = isSp ? 5 : 10;
      if (opts.ladders && opts.snakes && Object.keys(opts.ladders).length && Object.keys(opts.snakes).length) {
        LADDERS = cloneSnakes(opts.ladders);
        setSnakeMap(opts.snakes);
        curMapTag = opts.mapTag || "";
        return;
      }
      var mMode = opts.mapMode || cfg.mapMode || "classic";
      if (mMode === "daily") {
        var dk = istDateKey();
        var genD = generateSeededBoard(curDiff, curMax, "DAILY-" + dk + "-" + curDiff + "-" + curMax);
        LADDERS = genD.L; setSnakeMap(genD.S);
        curMapTag = "📅 Daily " + dk.slice(5);
      } else if (mMode === "random") {
        var sd = opts.randSeed || cfg.randSeed || 10001;
        var genR = generateSeededBoard(curDiff, curMax, "RAND-" + sd + "-" + curDiff + "-" + curMax);
        LADDERS = genR.L; setSnakeMap(genR.S);
        curMapTag = "🔀 #" + sd;
      } else {
        var d = (isSp ? SPRINT_DIFFS : DIFFS)[curDiff] || DIFFS.easy;
        LADDERS = cloneSnakes(d.L); setSnakeMap(d.S);
        curMapTag = "";
      }
    }
    function slSpawnCrates(existing, players, want) {
      var arr = (existing || []).slice(), used = { 1: 1 }, k, i, pool = [];
      used[curMax] = 1;
      for (k in LADDERS) { used[+k] = 1; used[+LADDERS[k]] = 1; }
      for (k in SNAKES) { used[+k] = 1; used[+SNAKES[k]] = 1; }
      for (i = 0; i < arr.length; i++) used[arr[i]] = 1;
      if (players) for (i = 0; i < players.length; i++) used[players[i].pos] = 1;
      var lo = curMax === 50 ? 4 : 6, hi = curMax - (curMax === 50 ? 4 : 6);
      for (i = lo; i <= hi; i++) if (!used[i]) pool.push(i);
      var capW = want || (curMax === 50 ? 2 : 3);
      while (arr.length < capW && pool.length) {
        var r = Math.floor(Math.random() * pool.length);
        arr.push(pool.splice(r, 1)[0]);
      }
      return arr;
    }
    function drawCrateIcon(c, x, y, cw, now, idx) {
      var bob = REDUCE_SL ? 0 : Math.sin(now / 260 + idx * 1.4) * cw * 0.08;
      var s = cw * 0.34, by = y + bob;
      c.save();
      c.fillStyle = "rgba(168,85,247,.22)";
      c.beginPath(); c.arc(x, by, s * 1.25, 0, TAU); c.fill();
      c.shadowColor = "rgba(168,85,247,.75)"; c.shadowBlur = cw * 0.25;
      var g = c.createLinearGradient(x - s, by - s, x + s, by + s);
      g.addColorStop(0, "#c084fc"); g.addColorStop(1, "#6d28d9");
      rrp(c, x - s, by - s * 0.85, s * 2, s * 1.7, s * 0.35);
      c.fillStyle = g; c.fill();
      c.shadowBlur = 0;
      c.strokeStyle = "#fde047"; c.lineWidth = Math.max(1.3, cw * 0.045); c.stroke();
      /* golden ribbon cross */
      c.fillStyle = "#fde047";
      c.fillRect(x - s * 0.16, by - s * 0.85, s * 0.32, s * 1.7);
      c.fillRect(x - s, by - s * 0.14, s * 2, s * 0.28);
      c.fillStyle = "#ffffff";
      c.font = "900 " + Math.max(8, Math.round(cw * 0.28)) + "px sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("?", x, by + 0.5);
      c.restore();
    }
    applyLayout(cfg.diff);

    function calcShiftEvery(diff, n) {
      n = Math.max(2, n || 2);
      if (diff === "hard") return Math.max(4, n * 2);
      if (diff === "medium") return Math.max(6, n * 2 + 2);
      return 999;
    }
    function isStirring() {
      return !!(st && !st.winner && st.maxShifts > 0 && st.shiftsDone < st.maxShifts && ((st.turnCount + 1) % st.shiftEvery === 0));
    }
    function buildShiftedSnakes(diff, oldMap, players) {
      var used = { 1: 1 }, k, i, out = {}, isSp = curMax === 50;
      used[curMax] = 1;
      for (k in LADDERS) { used[+k] = 1; used[+LADDERS[k]] = 1; }
      if (st && st.crates) for (i = 0; i < st.crates.length; i++) used[st.crates[i]] = 1;
      if (players) for (i = 0; i < players.length; i++) used[players[i].pos] = 1;
      function shuf(arr) { for (var j = arr.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), tmp = arr[j]; arr[j] = arr[r]; arr[r] = tmp; } return arr; }
      function rangeFree(lo, hi, avoidOld) {
        var a = [], x;
        for (x = Math.max(2, lo); x <= Math.min(curMax - 1, hi); x++) if (!used[x] && (!avoidOld || !oldMap[x])) a.push(x);
        return shuf(a);
      }
      if (diff === "hard") {
        var mh = rangeFree(isSp ? 44 : 88, curMax - 1, true); if (!mh.length) mh = rangeFree(isSp ? 44 : 88, curMax - 1, false);
        for (i = 0; i < mh.length; i++) {
          var mt = rangeFree(isSp ? 10 : 36, Math.min(isSp ? 22 : 52, mh[i] - bossDropMin()), false);
          if (mt.length) { out[mh[i]] = mt[0]; used[mh[i]] = 1; used[mt[0]] = 1; break; }
        }
      }
      var bands = isSp
        ? (diff === "medium"
          ? [[12,18,3,9],[19,25,6,14],[26,33,10,19],[32,39,14,24],[38,45,20,30],[43,49,22,34]]
          : [[11,17,2,8],[18,24,5,12],[25,31,9,17],[31,37,13,22],[37,43,18,28],[42,48,22,33]])
        : (diff === "medium"
          ? [[16,28,4,13],[29,42,10,22],[43,54,18,32],[50,62,22,38],[58,70,26,46],[66,78,34,54],[74,86,40,62],[82,92,48,70],[88,96,58,78],[92,99,55,75]]
          : [[15,26,4,12],[27,39,8,20],[40,51,16,28],[48,59,20,34],[55,66,24,42],[62,73,30,48],[69,80,36,54],[75,85,42,60],[81,90,48,66],[86,94,54,72],[90,98,60,78]]);
      var segsS = [];
      var sqXYs = function (n0) { var r0 = Math.floor((n0 - 1) / 10), c0 = (n0 - 1) % 10; return [r0 % 2 ? 9 - c0 : c0, r0]; };
      var segCrossS = function (a, b2) {
        var ccw = function (p, q0, r0) { return (r0[1] - p[1]) * (q0[0] - p[0]) > (q0[1] - p[1]) * (r0[0] - p[0]); };
        return (ccw(a[0], b2[0], b2[1]) !== ccw(a[1], b2[0], b2[1])) && (ccw(a[0], a[1], b2[0]) !== ccw(a[0], a[1], b2[1]));
      };
      var countCrossS = function (nA, nB) {
        var seg = [sqXYs(nA), sqXYs(nB)], cnt = 0, si0;
        for (si0 = 0; si0 < segsS.length; si0++) if (segCrossS(seg, segsS[si0])) cnt++;
        return cnt;
      };
      for (k in LADDERS) segsS.push([sqXYs(+k), sqXYs(+LADDERS[k])]);
      for (k in out) segsS.push([sqXYs(+k), sqXYs(+out[k])]);
      var minDrop = isSp ? 7 : 10;
      for (var b = 0; b < bands.length; b++) {
        var bd = bands[b];
        var hs = rangeFree(bd[0], bd[1], true);
        if (!hs.length) hs = rangeFree(bd[0], bd[1], false);
        if (!hs.length) hs = rangeFree(isSp ? 11 : 15, curMax - 1, false);
        var bestP = null;
        for (i = 0; i < hs.length && i < 8; i++) {
          var h = hs[i], hRow = Math.floor((h - 1) / 10);
          var ts = rangeFree(Math.max(2, bd[2]), Math.min(bd[3], h - minDrop), false).filter(function (tx) { return Math.floor((tx - 1) / 10) < hRow; });
          if (!ts.length) ts = rangeFree(2, h - minDrop, false).filter(function (tx) { return Math.floor((tx - 1) / 10) < hRow; });
          for (var ti0 = 0; ti0 < ts.length && ti0 < 6; ti0++) {
            var cr0 = countCrossS(h, ts[ti0]);
            if (!bestP || cr0 < bestP.cr) bestP = { h: h, t: ts[ti0], cr: cr0 };
            if (cr0 === 0) break;
          }
          if (bestP && bestP.cr === 0) break;
        }
        if (bestP) { out[bestP.h] = bestP.t; used[bestP.h] = 1; used[bestP.t] = 1; segsS.push([sqXYs(bestP.h), sqXYs(bestP.t)]); }
      }
      return Object.keys(out).length >= (isSp ? 4 : 6) ? out : cloneSnakes(oldMap);
    }
    function pairShiftSnakes(oldMap, newMap) {
      var oKeys = Object.keys(oldMap).map(Number).sort(function (a, b) { return a - b; });
      var nKeys = Object.keys(newMap).map(Number).sort(function (a, b) { return a - b; });
      var pairs = [], oBoss = -1, nBoss = -1, i, bMin = bossDropMin();
      for (i = 0; i < oKeys.length; i++) if (oKeys[i] - oldMap[oKeys[i]] >= bMin) oBoss = i;
      for (i = 0; i < nKeys.length; i++) if (nKeys[i] - newMap[nKeys[i]] >= bMin) nBoss = i;
      if (oBoss >= 0 && nBoss >= 0) {
        var okB = oKeys.splice(oBoss, 1)[0], nkB = nKeys.splice(nBoss, 1)[0];
        pairs.push({ ok: okB, ot: oldMap[okB], nk: nkB, nt: newMap[nkB], si: snakeKeys.indexOf(okB), isBoss: true });
      }
      var len = Math.min(oKeys.length, nKeys.length);
      for (i = 0; i < len; i++) {
        pairs.push({ ok: oKeys[i], ot: oldMap[oKeys[i]], nk: nKeys[i], nt: newMap[nKeys[i]], si: i, isBoss: (nKeys[i] - newMap[nKeys[i]] >= bMin) });
      }
      return pairs;
    }
    function buildEndgameSlither(oldMap, count, players) {
      var keys = Object.keys(oldMap).map(Number).sort(function (a, b) { return b - a; });
      if (!keys.length) return null;
      var used = { 1: 1 }, k, i, isSp = curMax === 50, nextMap = cloneSnakes(oldMap), moved = [];
      used[curMax] = 1;
      for (k in LADDERS) { used[+k] = 1; used[+LADDERS[k]] = 1; }
      if (st && st.crates) for (i = 0; i < st.crates.length; i++) used[st.crates[i]] = 1;
      if (players) for (i = 0; i < players.length; i++) used[players[i].pos] = 1;
      var pool = keys.slice(), chosen = [];
      while (chosen.length < count && pool.length) {
        var idx = Math.floor(Math.random() * Math.min(pool.length, Math.max(3, Math.ceil(pool.length * 0.65))));
        chosen.push(pool.splice(idx, 1)[0]);
      }
      for (i = 0; i < pool.length; i++) { used[pool[i]] = 1; used[oldMap[pool[i]]] = 1; }
      for (i = 0; i < chosen.length; i++) { used[chosen[i]] = 1; delete nextMap[chosen[i]]; }
      var minDrop = isSp ? 7 : 10, maxDrop = isSp ? 22 : 34;
      for (i = 0; i < chosen.length; i++) {
        var ok = chosen[i], ot = oldMap[ok], origDrop = ok - ot, isBoss = origDrop >= bossDropMin();
        var si = snakeKeys.indexOf(ok); if (si < 0) si = i;
        var hLo = Math.max(isSp ? 14 : 22, ok - (isSp ? 10 : 16)), hHi = Math.min(curMax - 1, ok + (isSp ? 8 : 14));
        var cands = [], x;
        for (x = hLo; x <= hHi; x++) if (!used[x] && x !== ok) cands.push(x);
        if (!cands.length) for (x = isSp ? 14 : 20; x <= curMax - 1; x++) if (!used[x] && x !== ok) cands.push(x);
        if (!cands.length) { nextMap[ok] = ot; used[ok] = 1; used[ot] = 1; continue; }
        var nk = cands[Math.floor(Math.random() * cands.length)];
        var tLo = Math.max(2, nk - (isBoss ? (isSp ? 34 : 56) : maxDrop));
        var tHi = Math.max(2, nk - (isBoss ? bossDropMin() : minDrop));
        var tc = [];
        for (x = tLo; x <= tHi; x++) if (!used[x] && Math.floor((nk - 1) / 10) > Math.floor((x - 1) / 10)) tc.push(x);
        if (!tc.length) for (x = 2; x <= nk - 6; x++) if (!used[x] && Math.floor((nk - 1) / 10) > Math.floor((x - 1) / 10)) tc.push(x);
        if (!tc.length) { nextMap[ok] = ot; used[ok] = 1; used[ot] = 1; continue; }
        var nt = tc[Math.floor(Math.random() * tc.length)];
        nextMap[nk] = nt;
        used[nk] = 1; used[nt] = 1;
        moved.push({ ok: ok, ot: ot, nk: nk, nt: nt, si: si, isBoss: (nk - nt) >= bossDropMin() });
      }
      return moved.length ? { next: nextMap, moved: moved } : null;
    }

    function resetFx() {
      fx = { texts: [], rings: [], flash: null, celebrate: null };
      biteFx = null; climbFx = null; swallowFx = null; slitherFx = null; inspectFx = null; slComet = []; slStars = []; particles = []; geoT = -1; geoV = {}; fogRow = 1;
      cam.k = 1; cam.x = 0; cam.y = 0; cam.tx = 0; cam.ty = 0; cam.hold = null; cam.until = 0; if (cv) cv.style.transform = "";   /* a quit mid-move must not leave the next board zoomed in */
    }
    function rrp(c, x, y, w, h, r) {
      c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    }
    function easeIO(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

    /* ---------- snake geometry (live, wavy, anchored head & tail) ---------- */
    var BITE_STYLES = {
      classic:  { ts: 1,    slide: 1150, pop: 300, rear: 1,   lunge: 1,   shake: 1,   sq: 1,   flash: "239,68,68",  fa: 0.5,  vig: 0,   twice: 0, pre: "SSSS…",   txt: "SNAKE BITE!", mega: "MEGA BITE!!",   end: "💫", cols: ["#ef4444", "#fca5a5", "#4ade80", "#ffffff"], hv: [100, 40, 150, 40, 220] },
      dramatic: { ts: 1.7,  slide: 1500, pop: 380, rear: 1.3, lunge: 1.3, shake: 1.8, sq: 1.3, flash: "239,68,68",  fa: 0.7,  vig: 0,   twice: 1, pre: "SSSSSS…", txt: "SNAKE BITE!", mega: "MEGA BITE!!",   end: "💫", cols: ["#ef4444", "#fca5a5", "#fb923c", "#ffffff"], hv: [140, 50, 200, 50, 320] },
      cartoon:  { ts: 1.1,  slide: 1000, pop: 440, rear: 1.5, lunge: 1.6, shake: 0.8, sq: 1.9, flash: "250,204,21", fa: 0.35, vig: 0,   twice: 0, pre: "BOING!",  txt: "CHOMP!",      mega: "MEGA CHOMP!!",  end: "💥", cols: ["#facc15", "#f472b6", "#38bdf8", "#ffffff"], hv: [40, 30, 90] },
      horror:   { ts: 1.3,  slide: 1300, pop: 300, rear: 0.9, lunge: 1.2, shake: 1.4, sq: 1,   flash: "127,29,29",  fa: 0.85, vig: 0.55, twice: 1, pre: "…",       txt: "DEVOURED!",   mega: "DEVOURED!!",    end: "☠️", cols: ["#7f1d1d", "#dc2626", "#111827", "#fecaca"], hv: [160, 60, 260, 60, 360] },
      venom:    { ts: 1.15, slide: 1250, pop: 340, rear: 1.1, lunge: 1.2, shake: 1,   sq: 1,   flash: "132,204,22", fa: 0.6,  vig: 0,   twice: 0, pre: "HISSSS…", txt: "VENOM!",    mega: "DEADLY VENOM!", end: "🧪", cols: ["#84cc16", "#a3e635", "#7e22ce", "#d9f99d"], hv: [90, 40, 90, 40, 200], extra: "venom" },
      inferno:  { ts: 1.0,  slide: 1100, pop: 320, rear: 1.2, lunge: 1.3, shake: 1.5, sq: 1.1, flash: "249,115,22", fa: 0.7,  vig: 0,   twice: 1, pre: "GRRR…",   txt: "SCORCHED!", mega: "INFERNO!!",    end: "🔥", cols: ["#f97316", "#facc15", "#ef4444", "#fff7ed"], hv: [120, 40, 180, 40, 260], extra: "inferno" },
      electric: { ts: 0.8,  slide: 900,  pop: 260, rear: 1.0, lunge: 1.4, shake: 1.6, sq: 1.2, flash: "56,189,248", fa: 0.65, vig: 0,   twice: 1, pre: "ZZZT…",   txt: "ZAPPED!",   mega: "MEGA ZAP!!",   end: "⚡", cols: ["#38bdf8", "#e0f2fe", "#facc15", "#ffffff"], hv: [30, 20, 30, 20, 30, 20, 160], extra: "electric" },
      frost:    { ts: 1.2,  slide: 1300, pop: 360, rear: 1.0, lunge: 1.1, shake: 0.9, sq: 0.9, flash: "125,211,252", fa: 0.55, vig: 0,  twice: 0, pre: "…",       txt: "FROZEN!",   mega: "DEEP FREEZE!", end: "❄️", cols: ["#7dd3fc", "#e0f2fe", "#a5f3fc", "#ffffff"], hv: [80, 50, 120], extra: "frost" },
      quick:    { ts: 0.55, slide: 620,  pop: 170, rear: 0.8, lunge: 0.9, shake: 0.7, sq: 0.8, flash: "239,68,68",  fa: 0.3,  vig: 0,   twice: 0, pre: "",        txt: "BITE!",       mega: "MEGA BITE!",    end: "",   cols: ["#ef4444", "#fca5a5", "#ffffff"],            hv: [60, 30, 80] }
    };
    function biteStyleNow() { return BITE_STYLES[P.biteStyle] || BITE_STYLES.classic; }
    function biteState(now) {
      var b = biteFx; if (!b) return null;
      var B = b.bs || BITE_STYLES.classic, T = B.ts, e = (now - b.t0) * api.speed(), s = 0, open = 0, sh = 0, u;
      e = e / T;   /* normalise to the classic timeline; style time-scale stretches/squeezes it */
      if (e < 260) { u = e / 260; u = 1 - (1 - u) * (1 - u); s = -0.62 * B.rear * u; open = 0.7 * u; }
      else if (e < 380) { u = (e - 260) / 120; u = u * u * (3 - 2 * u); s = -0.62 * B.rear + (0.62 * B.rear + 0.43 * B.lunge) * u; open = 0.7 + 0.3 * u; }
      else if (e < 760) { u = (e - 380) / 380; s = 0.43 * B.lunge - 0.37 * B.lunge * Math.min(1, u * 3); open = Math.max(0.1, 1 - u * 3.2); sh = Math.sin(e * 0.13) * 1.8 * B.shake * (1 - u); }
      else { s = 0.06 * (1 - Math.min(1, (e - 760) / 300)); open = 0.08; }
      return { s: s, open: open, sh: sh, e: e };
    }
    function snakeGeo(k, now) {
      var f = cellCenter(k, size), t = cellCenter(SNAKES[k], size), cw = f.cw;
      var dx = t.x - f.x, dy = t.y - f.y, len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len, ny = dx / len;
      var si = snakeKeys.indexOf(k), dir = si % 2 ? -1 : 1;
      var half = Math.max(2, Math.min(9, Math.round(len / (cw * 1.5))));
      var amp = cw * 0.44 * dir, N = (lowFx || ecoNow()) ? 24 : 40, pts = [], i, tt, env, w, cum = [0];
      var fast = swallowFx && swallowFx.k === k ? 2.6 : (isStirring() ? 2.2 : 1);
      var ph = REDUCE_SL ? 0 : Math.sin(now * 0.0032 * fast + si * 1.7) * 0.9;
      for (i = 0; i <= N; i++) {
        tt = i / N; env = Math.pow(Math.sin(tt * Math.PI), 0.55);
        w = Math.sin(tt * Math.PI * half + ph) * amp * env;
        pts.push([f.x + dx * tt + nx * w, f.y + dy * tt + ny * w]);
      }
      var open = 0, bs = biteState(now), spc0 = speciesOf(si);
      if (!(bs && biteFx && biteFx.k === k)) bs = null;
      if (!bs && spc0 && !REDUCE_SL) {
        if (spc0 === "viper") { var iu = Math.max(0, Math.sin(now * 0.0011 + si * 2.3) - 0.9) / 0.1; if (iu > 0) bs = { s: 0.36 * iu, open: 0.9 * iu, sh: 0 }; }
        else if (spc0 === "cobra") { var cth = snThreat(k); bs = { s: cth ? 0.14 : 0.05, open: cth ? 0.3 : 0.1, sh: Math.sin(now * 0.004 + si) * (cth ? 2.6 : 1.1) }; }
        else if (spc0 === "wraith") { var wu = Math.max(0, Math.sin(now * 0.0006 + si * 1.3) - 0.93) / 0.07; if (wu > 0) bs = { s: -0.3 * wu, open: 0.3, sh: Math.sin(now * 0.05) * 2 * wu }; }
        else if (spc0 === "volt") { var vu = Math.max(0, Math.sin(now * 0.0009 + si * 1.9) - 0.95) / 0.05; if (vu > 0) bs = { s: 0.1 * vu, open: 0.4 * vu, sh: Math.sin(now * 0.09) * 3 * vu }; }
        else bs = null;
      }
      if (bs && (biteFx && biteFx.k === k ? true : spc0)) {
        var fvx = pts[0][0] - pts[3][0], fvy = pts[0][1] - pts[3][1], fl = Math.sqrt(fvx * fvx + fvy * fvy) || 1;
        fvx /= fl; fvy /= fl;
        var sh2 = bs.sh * cw * 0.05;
        for (i = 0; i < 10; i++) {
          var wg = Math.pow(1 - i / 10, 2);
          pts[i][0] += (fvx * bs.s * cw + nx * sh2) * wg; pts[i][1] += (fvy * bs.s * cw + ny * sh2) * wg;
        }
        open = bs.open;
      }
      for (i = 1; i <= N; i++) { var ddx = pts[i][0] - pts[i - 1][0], ddy = pts[i][1] - pts[i - 1][1]; cum.push(cum[i - 1] + Math.sqrt(ddx * ddx + ddy * ddy)); }
      return { pts: pts, cum: cum, cw: cw, open: open, si: si };
    }
    function geo(k, now) {
      if (geoT !== now) { geoT = now; geoV = {}; }
      return geoV[k] || (geoV[k] = snakeGeo(k, now));
    }
    function pointAt(g, u) {
      var cum = g.cum, tot = cum[cum.length - 1], target = Math.max(0, Math.min(1, u)) * tot, i = 1;
      while (i < cum.length - 1 && cum[i] < target) i++;
      var seg = (cum[i] - cum[i - 1]) || 1, f = (target - cum[i - 1]) / seg, a = g.pts[i - 1], b = g.pts[i];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }

    /* ---------- static board (cached): 2.5D sculpted tiles + landmarks + lashed ladders ---------- */
    function buildCache() {
      if (!size || !offCtx) return;
      var sh = boardH(size), lSig = Object.keys(LADDERS).map(function (lk) { return lk + "-" + LADDERS[lk]; }).join(",");
      var b = api.getBoard(), key = size + "x" + sh + "|" + curMax + "|" + dpr + "|" + b.id + "|" + (b.modern ? "m" : "c") + "|" + b.dark + "|" + b.base + "|" + b.cellA + "|" + b.cellB + "|" + b.line + "|" + b.frame + "|sl14|" + curDiff + "|" + lSig + "|" + snakeKeys.join(",") + "|" + (api.getLadderStyle ? api.getLadderStyle().id : "wood") + "|" + ((api.hasScrollArt && api.hasScrollArt()) || "") + "|" + ((api.hasSlArt && api.hasSlArt()) || "");
      if (key === offKey) return;
      offKey = key;
      var scrNow = (api.hasScrollArt && api.hasScrollArt()) || "";
      var wrap0 = host && q(".bg-cv-wrap", host);
      if (wrap0) { wrap0.classList.toggle("has-scroll", !!scrNow); wrap0.classList.toggle("sl-sprint", curRows === 5); }
      off.width = Math.round(size * dpr); off.height = Math.round(sh * dpr);
      var c = offCtx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (scrNow) { var ins = Math.round(size * 0.002); api.paintBoardBg(c, ins, ins, size - ins * 2, sh - ins * 2, 16); }
      else api.paintBoardBg(c, 0, 0, size, sh, 16);

      var cw = cellCenter(1, size).cw, n, p, x, y, alt, base, g, gp = cw * 0.052, tw = cw - 2 * gp, rad = cw * 0.19, hs = {}, ts = {}, ls = {}, k;
      var K = !b.customColors && b.tex === "kingdom";
      var kPal = [["#fbefd2", "#eed7a8"], ["#f8cb86", "#e8a556"], ["#fff5de", "#f2ddb4"], ["#f6d296", "#e5ad62"]];
      for (k in SNAKES) { hs[k] = 1; ts[SNAKES[k]] = 1; }
      for (k in LADDERS) ls[k] = 1;
      for (n = 1; n <= curMax; n++) {
        p = cellCenter(n, size); x = p.x - cw / 2 + gp; y = p.y - cw / 2 + gp;
        alt = (Math.floor((n - 1) / 10) + (n - 1)) % 2 === 0; base = alt ? b.cellA : b.cellB;
        c.save();
        c.shadowColor = K ? "rgba(40,18,4,.36)" : "rgba(0,0,0,.22)";
        c.shadowBlur = cw * 0.12; c.shadowOffsetY = cw * 0.055;
        c.globalAlpha = b.modern ? 0.94 : 1;
        g = c.createLinearGradient(x, y, x, y + tw);
        if (K) { var kp = kPal[(n * 5 + Math.floor((n - 1) / 10)) % 4]; g.addColorStop(0, kp[0]); g.addColorStop(1, kp[1]); }
        else { g.addColorStop(0, shade(base, 0.15)); g.addColorStop(1, shade(base, -0.09)); }
        rrp(c, x, y, tw, tw, rad); c.fillStyle = g; c.fill();
        c.restore();

        /* 2.5D bevel highlight & bottom lip */
        c.save(); rrp(c, x, y, tw, tw, rad); c.clip();
        g = c.createLinearGradient(x, y, x, y + tw * 0.45);
        g.addColorStop(0, "rgba(255,255,255,.42)"); g.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = g; c.fillRect(x, y, tw, tw * 0.45);
        g = c.createLinearGradient(x, y + tw * 0.72, x, y + tw);
        g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, K ? "rgba(90,40,10,.24)" : "rgba(0,0,0,.18)");
        c.fillStyle = g; c.fillRect(x, y + tw * 0.72, tw, tw * 0.28);
        c.restore();

        c.strokeStyle = alpha(b.line, 0.38); c.lineWidth = 1; rrp(c, x, y, tw, tw, rad); c.stroke();
        if (hs[n]) { c.fillStyle = "rgba(239,68,68,.24)"; rrp(c, x, y, tw, tw, rad); c.fill(); }
        else if (ts[n]) { c.fillStyle = "rgba(239,68,68,.09)"; rrp(c, x, y, tw, tw, rad); c.fill(); }
        else if (ls[n]) { c.fillStyle = "rgba(34,197,94,.26)"; rrp(c, x, y, tw, tw, rad); c.fill(); }
        if (n === curMax) {
          g = c.createLinearGradient(x, y, x, y + tw); g.addColorStop(0, "rgba(254,240,138,.85)"); g.addColorStop(1, "rgba(245,158,11,.65)");
          c.fillStyle = g; rrp(c, x, y, tw, tw, rad); c.fill();
          c.strokeStyle = "#fde047"; c.lineWidth = 1.6; rrp(c, x + 1, y + 1, tw - 2, tw - 2, rad * 0.85); c.stroke();
        }
        if (n === 1) { c.fillStyle = alpha(b.accent, 0.28); rrp(c, x, y, tw, tw, rad); c.fill(); }

        /* subtle row-turn upward chevrons on multiples of 10 (except top tile) */
        if (n % 10 === 0 && n < curMax) {
          c.save(); c.strokeStyle = alpha(b.accent, 0.7); c.lineWidth = Math.max(1.2, cw * 0.045); c.lineCap = "round"; c.lineJoin = "round";
          c.beginPath(); c.moveTo(p.x - cw * 0.14, p.y - cw * 0.34); c.lineTo(p.x, p.y - cw * 0.44); c.lineTo(p.x + cw * 0.14, p.y - cw * 0.34); c.stroke();
          c.restore();
        }
      }

      /* Tile 1 clean start badge & Tile 100 golden crown pedestal */
      var p1 = cellCenter(1, size), p100 = cellCenter(curMax, size);
      c.save();
      c.fillStyle = "rgba(34,197,94,.24)"; c.strokeStyle = "rgba(22,163,74,.75)"; c.lineWidth = Math.max(1.2, cw * 0.04);
      rrp(c, p1.x - cw * 0.42, p1.y - cw * 0.42, cw * 0.84, cw * 0.84, cw * 0.17); c.fill(); c.stroke();
      /* tiny start flag in center-right of Tile 1 (keeps "1" and "START" clear) */
      c.strokeStyle = "#166534"; c.lineWidth = Math.max(1.3, cw * 0.042); c.lineCap = "round";
      c.beginPath(); c.moveTo(p1.x + cw * 0.02, p1.y + cw * 0.11); c.lineTo(p1.x + cw * 0.02, p1.y - cw * 0.2); c.stroke();
      c.fillStyle = "#22c55e";
      c.beginPath(); c.moveTo(p1.x + cw * 0.04, p1.y - cw * 0.2); c.lineTo(p1.x + cw * 0.28, p1.y - cw * 0.1); c.lineTo(p1.x + cw * 0.04, p1.y); c.closePath(); c.fill();
      c.fillStyle = "#f59e0b"; c.strokeStyle = "#78350f"; c.lineWidth = Math.max(1, cw * 0.035);
      c.beginPath(); c.moveTo(p100.x - cw * 0.24, p100.y + cw * 0.05); c.lineTo(p100.x - cw * 0.28, p100.y - cw * 0.18);
      c.lineTo(p100.x - cw * 0.1, p100.y - cw * 0.04); c.lineTo(p100.x, p100.y - cw * 0.24);
      c.lineTo(p100.x + cw * 0.1, p100.y - cw * 0.04); c.lineTo(p100.x + cw * 0.28, p100.y - cw * 0.18);
      c.lineTo(p100.x + cw * 0.24, p100.y + cw * 0.05); c.closePath(); c.fill(); c.stroke();
      c.restore();

      c.textAlign = "center"; c.textBaseline = "middle";
      c.font = "900 " + Math.max(7.5, Math.round(cw * 0.19)) + "px sans-serif";
      c.fillStyle = b.dark ? "#86efac" : "#166534";
      c.fillText("START", p1.x, p1.y + cw * 0.31);
      c.fillStyle = "#78350f"; c.fillText("WIN", p100.x, p100.y + cw * 0.31);

      /* Tile numbers painted onto the board BEFORE ladders & snakes so stairs and snakes sit naturally above them */
      c.save();
      c.textAlign = "left"; c.textBaseline = "top";
      c.font = "800 " + Math.max(9, Math.round(cw * 0.255)) + "px sans-serif";
      c.lineJoin = "round"; c.lineWidth = Math.max(1.8, cw * 0.068);
      c.strokeStyle = b.dark ? "rgba(15,23,42,.72)" : "rgba(255,248,232,.82)";
      c.fillStyle = alpha(b.text, 0.9);
      for (n = 1; n <= curMax; n++) {
        p = cellCenter(n, size);
        var nx2 = p.x - cw / 2 + cw * 0.11, ny2 = p.y - cw / 2 + cw * 0.085;
        c.strokeText(String(n), nx2, ny2);
        c.fillText(String(n), nx2, ny2);
      }
      c.restore();

      /* Ladders with offset cast shadows + lashing knots / rivets / plasma joints */
      var f, t, dx, dy, len, nx, ny, rungs, r, u, LS = api.getLadderStyle ? api.getLadderStyle() : { rail: "#92400e", railHi: "#f59e0b", rung: "#78350f", rungHi: "#fbbf24", bolt: "#451a03" };
      var isRope = LS.id === "wood" || LS.id === "bamboo" || LS.id === "vine" || LS.rope;
      for (k in LADDERS) {
        f = cellCenter(+k, size); t = cellCenter(LADDERS[k], size);
        if (api.drawLadderArt && api.drawLadderArt(c, f.x, f.y, t.x, t.y, cw, LS.id)) continue;
        dx = t.x - f.x; dy = t.y - f.y; len = Math.sqrt(dx * dx + dy * dy) || 1;
        nx = -dy / len * cw * 0.18; ny = dx / len * cw * 0.18;
        rungs = Math.max(3, Math.round(len / (cw * 0.42)));
        c.save(); c.lineCap = "round";
        /* cast shadow on board below */
        c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = Math.max(3, cw * 0.1);
        c.beginPath(); c.moveTo(f.x + nx + cw * 0.08, f.y + ny + cw * 0.11); c.lineTo(t.x + nx + cw * 0.08, t.y + ny + cw * 0.11); c.stroke();
        c.beginPath(); c.moveTo(f.x - nx + cw * 0.08, f.y - ny + cw * 0.11); c.lineTo(t.x - nx + cw * 0.08, t.y - ny + cw * 0.11); c.stroke();
        c.lineWidth = Math.max(2, cw * 0.065);
        for (r = 1; r < rungs; r++) { u = r / rungs; c.beginPath(); c.moveTo(f.x + dx * u + nx + cw * 0.07, f.y + dy * u + ny + cw * 0.1); c.lineTo(f.x + dx * u - nx + cw * 0.07, f.y + dy * u - ny + cw * 0.1); c.stroke(); }

        if (LS.glow) { c.shadowColor = LS.glow; c.shadowBlur = cw * 0.35; }
        c.strokeStyle = LS.rung; c.lineWidth = Math.max(2.2, cw * 0.075);
        for (r = 1; r < rungs; r++) { u = r / rungs; c.beginPath(); c.moveTo(f.x + dx * u + nx, f.y + dy * u + ny + 1); c.lineTo(f.x + dx * u - nx, f.y + dy * u - ny + 1); c.stroke(); }
        c.strokeStyle = LS.rungHi; c.lineWidth = Math.max(1.5, cw * 0.048);
        for (r = 1; r < rungs; r++) { u = r / rungs; c.beginPath(); c.moveTo(f.x + dx * u + nx, f.y + dy * u + ny); c.lineTo(f.x + dx * u - nx, f.y + dy * u - ny); c.stroke(); }

        c.strokeStyle = LS.rail; c.lineWidth = Math.max(3.2, cw * 0.1);
        c.beginPath(); c.moveTo(f.x + nx, f.y + ny); c.lineTo(t.x + nx, t.y + ny); c.stroke();
        c.beginPath(); c.moveTo(f.x - nx, f.y - ny); c.lineTo(t.x - nx, t.y - ny); c.stroke();
        c.strokeStyle = LS.railHi; c.lineWidth = Math.max(1.2, cw * 0.038);
        c.beginPath(); c.moveTo(f.x + nx, f.y + ny); c.lineTo(t.x + nx, t.y + ny); c.stroke();
        c.beginPath(); c.moveTo(f.x - nx, f.y - ny); c.lineTo(t.x - nx, t.y - ny); c.stroke();

        /* rung lashing knots / metallic rivets / plasma dots */
        for (r = 1; r < rungs; r++) {
          u = r / rungs;
          [[f.x + dx * u + nx, f.y + dy * u + ny], [f.x + dx * u - nx, f.y + dy * u - ny]].forEach(function (jp) {
            if (isRope) {
              c.strokeStyle = "#fde68a"; c.lineWidth = Math.max(1.1, cw * 0.032);
              c.beginPath(); c.moveTo(jp[0] - cw * 0.045, jp[1] - cw * 0.045); c.lineTo(jp[0] + cw * 0.045, jp[1] + cw * 0.045);
              c.moveTo(jp[0] + cw * 0.045, jp[1] - cw * 0.045); c.lineTo(jp[0] - cw * 0.045, jp[1] + cw * 0.045); c.stroke();
            } else {
              c.fillStyle = LS.glow ? "#ffffff" : LS.bolt;
              c.beginPath(); c.arc(jp[0], jp[1], cw * 0.044, 0, TAU); c.fill();
            }
          });
        }
        c.fillStyle = LS.bolt;
        [[f.x + nx, f.y + ny], [f.x - nx, f.y - ny], [t.x + nx, t.y + ny], [t.x - nx, t.y - ny]].forEach(function (q2) { c.beginPath(); c.arc(q2[0], q2[1], cw * 0.062, 0, TAU); c.fill(); });
        c.restore();
      }
    }

    /* ---------- FX helpers ---------- */
    function spawnBurst(x, y, cols, n, o) {
      if ((api.getTrail ? api.getTrail() : P.trail) === "none") return;
      o = o || {};
      if (ecoNow()) n = Math.max(1, Math.ceil(n * 0.45));
      var cap = ecoNow() ? 90 : 260;
      for (var i = 0; i < n; i++) {
        if (particles.length > cap) break;
        var a = Math.random() * TAU, sp = (o.sp || 1.4) + Math.random() * (o.spr || 3.2);
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0), life: 1, col: cols[i % cols.length],
          sz: (o.sz || 2.2) + Math.random() * (o.szr || 2), g: o.g == null ? 0.06 : o.g, d: o.d || 0.03, rect: o.rect ? 1 : 0, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.4 });
      }
    }
    function spawnSparks(x, y, col, n) { spawnBurst(x, y, [col], n || 14, {}); }
    function popText(txt, x, y, col, fsz, dur) {
      var m = fsz * 2.8, sh0 = sizeH || boardH(size0());
      fx.texts.push({ txt: txt, x: Math.max(m, Math.min(size0() - m, x)), y: Math.max(fsz * 1.4, Math.min(sh0 - fsz * 1.1, y)), col: col, size: fsz, t0: performance.now(), dur: dur || 1100 });
    }
    function size0() { return size; }
    function addRing(x, y, col, max, dur) { fx.rings.push({ x: x, y: y, col: col, max: max, t0: performance.now(), dur: dur || 520 }); }
    function flashBoard(rgb, a, dur) { if (!cinematicFxOn()) return; fx.flash = { rgb: rgb, a: a, t0: performance.now(), dur: dur || 520 }; }
    function shakeBoard() {
      if (REDUCE_SL || !cinematicFxOn()) return;
      var w = q(".bg-cv-wrap", host); if (!w) return;
      w.classList.remove("sl-shake"); void w.offsetWidth; w.classList.add("sl-shake");
      setTimeout(function () { w.classList.remove("sl-shake"); }, 560);
    }
    function celebrate(pl) {
      var now = performance.now(), sh0 = sizeH || boardH(size), cw = size * 0.092, c = cellCenter(curMax, size);
      fx.celebrate = { until: now + api.dur(3800) };
      flashBoard("251,191,36", 0.55, 900); flash("#fde047"); shakeBoard();
      for (var fi = 0; fi < 10; fi++) (function (fi) { later(function () {
        var fx0 = size * (0.12 + Math.random() * 0.76), fy0 = sh0 * (0.12 + Math.random() * 0.76), pal = [["#ef4444", "#fca5a5"], ["#22c55e", "#bbf7d0"], ["#38bdf8", "#e0f2fe"], ["#fbbf24", "#fff"], ["#ec4899", "#fbcfe8"]][fi % 5];
        spawnBurst(fx0, fy0, pal.concat(["#ffffff"]), 36, { sp: 1.8, spr: 4.2, g: 0.05 }); addRing(fx0, fy0, pal[0], cw * 2.2, 700); playSfx("home");
        if (fi % 3 === 0) vibrate(30);
      }, api.dur(250 + fi * 300)); })(fi);
      popText("🏆 WINNER!", size / 2, sh0 * 0.42, "#fde047", cw * 0.9, 3800);
      popText(pl.name, size / 2, sh0 * 0.62, "#ffffff", cw * 0.58, 3800);
      spawnBurst(c.x, c.y, ["#fbbf24", "#fde047", "#fff"], 40, { sp: 2, spr: 4.5, g: 0.05 });
      addRing(c.x, c.y, "#fde047", cw * 3, 900);
      [0.25, 0.75].forEach(function (fxp, i) { later(function () { spawnBurst(size * fxp, sh0 * (0.3 + i * 0.2), ["#ef4444", "#22c55e", "#38bdf8", "#fbbf24", "#ec4899"], 34, { sp: 1.6, spr: 4, g: 0.05 }); }, api.dur(300 + i * 350)); });
      vibrate([70, 40, 110, 40, 170, 40, 240]);
    }

    /* ---------- the main painter ---------- */
    /* ---- Dangerous snake species (visual traits + weird behaviours) ---- */
    var SPECIES = ["viper", "cobra", "wraith", "inferno", "volt"], spcT = {};
    function speciesOf(si) { return (P.wildSnakes === false) ? null : SPECIES[((si % SPECIES.length) + SPECIES.length) % SPECIES.length]; }
    function spcFxOk() { return !REDUCE_SL && !ecoNow() && !lowFx; }
    function spcTick(key, now, ms) { if (now - (spcT[key] || 0) > ms) { spcT[key] = now; return true; } return false; }
    function drawSpecies(c, g, now, k) {
      var spc = speciesOf(g.si); if (!spc) return;
      var pts = g.pts, N = pts.length - 1, cw = g.cw, col = snCol(g.si), i, thr = snThreat(k), calm = REDUCE_SL, fxok = spcFxOk();
      var lite = shade(col, 0.34), dark = shade(col, -0.5), gl;
      if (spc === "viper") {
        c.save(); c.fillStyle = "#7f1d1d"; c.strokeStyle = "#fecaca"; c.lineWidth = cw * 0.012; c.lineJoin = "round";
        for (i = 6; i < N - 2; i += 3) {
          var ta = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]), tt2 = i / N, hgt = cw * (0.13 + 0.12 * (1 - tt2)), wd2 = cw * 0.042;
          var nxv = Math.cos(ta - Math.PI / 2), nyv = Math.sin(ta - Math.PI / 2), tx2 = Math.cos(ta) * wd2, ty2 = Math.sin(ta) * wd2;
          c.beginPath(); c.moveTo(pts[i][0] - tx2, pts[i][1] - ty2); c.lineTo(pts[i][0] + nxv * hgt, pts[i][1] + nyv * hgt); c.lineTo(pts[i][0] + tx2, pts[i][1] + ty2); c.closePath(); c.fill(); c.stroke();
        }
        c.restore();
        if (!calm) {
          var pu = 0.5 + 0.5 * Math.sin(now * 0.008); c.save();
          gl = c.createRadialGradient(pts[0][0], pts[0][1], cw * 0.05, pts[0][0], pts[0][1], cw * (0.6 + 0.14 * pu));
          gl.addColorStop(0, "rgba(239,68,68," + (0.34 + 0.2 * pu).toFixed(2) + ")"); gl.addColorStop(1, "rgba(239,68,68,0)");
          c.fillStyle = gl; c.beginPath(); c.arc(pts[0][0], pts[0][1], cw * 0.8, 0, TAU); c.fill(); c.restore();
          if (fxok && spcTick("v" + k, now, 650)) spawnBurst(pts[0][0], pts[0][1] + cw * 0.12, ["#84cc16", "#bef264"], 2, { sp: 0.15, spr: 0.4, g: 0.09, sz: 1.8, szr: 0.8, d: 0.05 });
        }
      } else if (spc === "cobra") {
        var hp = pts[2], ang = Math.atan2(pts[0][1] - pts[5][1], pts[0][0] - pts[5][0]), fl = thr ? 1 : (calm ? 0.55 : 0.5 + 0.18 * Math.sin(now * 0.004 + g.si));
        c.save(); c.translate(hp[0], hp[1]); c.rotate(ang);
        gl = c.createRadialGradient(0, 0, cw * 0.02, 0, 0, cw * (0.26 + 0.2 * fl));
        gl.addColorStop(0, lite); gl.addColorStop(0.65, col); gl.addColorStop(1, dark);
        c.fillStyle = gl; c.strokeStyle = dark; c.lineWidth = cw * 0.04;
        c.beginPath(); c.ellipse(0, 0, cw * 0.17, cw * (0.26 + 0.2 * fl), 0, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = "#fef3c7";
        for (i = -1; i <= 1; i += 2) { c.beginPath(); c.arc(-cw * 0.02, i * cw * (0.1 + 0.09 * fl), cw * 0.05, 0, TAU); c.fill(); c.fillStyle = "#111827"; c.beginPath(); c.arc(-cw * 0.02, i * cw * (0.1 + 0.09 * fl), cw * 0.022, 0, TAU); c.fill(); c.fillStyle = "#fef3c7"; }
        c.restore();
      } else if (spc === "wraith") {
        if (!calm) {
          c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; c.lineJoin = "round";
          c.strokeStyle = "rgba(147,197,253," + (0.14 + 0.1 * Math.sin(now * 0.005 + g.si)).toFixed(2) + ")"; c.lineWidth = cw * 0.34;
          c.beginPath(); for (i = 0; i <= N; i++) c[i ? "lineTo" : "moveTo"](pts[i][0], pts[i][1]); c.stroke(); c.restore();
          if (fxok && spcTick("w" + k, now, 260)) { var wi = 2 + Math.floor(Math.random() * (N - 3)); spawnBurst(pts[wi][0], pts[wi][1], ["#bfdbfe", "#e0e7ff", "#94a3b8"], 2, { sp: 0.25, spr: 0.6, g: -0.03, sz: 2.4, szr: 1.4, d: 0.025 }); }
        }
      } else if (spc === "inferno") {
        if (!calm) {
          c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; c.lineJoin = "round";
          c.strokeStyle = "rgba(249,115,22," + (0.18 + 0.1 * Math.sin(now * 0.011 + g.si)).toFixed(2) + ")"; c.lineWidth = cw * 0.3;
          c.beginPath(); for (i = 0; i <= N; i++) c[i ? "lineTo" : "moveTo"](pts[i][0], pts[i][1]); c.stroke(); c.restore();
          if (fxok && spcTick("f" + k, now, 110)) { var fi = 1 + Math.floor(Math.random() * (N - 1)); spawnBurst(pts[fi][0], pts[fi][1], ["#f97316", "#facc15", "#ef4444"], 2, { sp: 0.3, spr: 0.7, g: -0.07, sz: 1.8, szr: 1.4, d: 0.05 }); }
        }
      } else if (spc === "volt") {
        if (!calm) {
          c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; c.lineJoin = "round";
          c.strokeStyle = "rgba(56,189,248,0.16)"; c.lineWidth = cw * 0.3;
          c.beginPath(); for (i = 0; i <= N; i++) c[i ? "lineTo" : "moveTo"](pts[i][0], pts[i][1]); c.stroke();
          if (Math.sin(now * 0.021 + g.si * 3) > 0.15) {
            var i0 = 2 + Math.floor(((now * 0.012 + g.si * 7) % 1) * (N - 10)), i1 = Math.min(N, i0 + 6), jx, jy, seg;
            c.shadowColor = "#38bdf8"; c.shadowBlur = cw * 0.25; c.lineWidth = cw * 0.035; c.strokeStyle = "#e0f2fe";
            c.beginPath(); c.moveTo(pts[i0][0], pts[i0][1]);
            for (seg = i0 + 1; seg <= i1; seg++) { jx = (Math.random() - 0.5) * cw * 0.28; jy = (Math.random() - 0.5) * cw * 0.28; c.lineTo(pts[seg][0] + jx, pts[seg][1] + jy); }
            c.stroke();
          }
          c.restore();
        }
      }
    }
    function snThreat(k) {
      var pl = st && st.players[st.turn];
      return !!(pl && !st.winner && !st.busy && k - pl.pos >= 1 && k - pl.pos <= 6);
    }
    function drawHead(c, k, now, customGeo, customBoss) {
      var g = customGeo || geo(k, now), P0 = g.pts[0], P1 = g.pts[4], cw = g.cw, col = snCol(g.si);
      var dark = shade(col, -0.5), ang = Math.atan2(P0[1] - P1[1], P0[0] - P1[0]), isBoss = customBoss != null ? customBoss : (k - SNAKES[k] >= bossDropMin()), thr = customGeo ? false : snThreat(k);
      var hr = cw * (isBoss ? 0.33 : 0.28), hh = cw * (isBoss ? 0.24 : 0.2), open = Math.max(g.open || 0, thr && !REDUCE_SL ? 0.08 + 0.06 * Math.sin(now * 0.012) : 0);
      var ca = Math.cos(ang), sa = Math.sin(ang), tg = headTarget(k), i;
      var lx = (tg.x - P0[0]) * ca + (tg.y - P0[1]) * sa, ly = -(tg.x - P0[0]) * sa + (tg.y - P0[1]) * ca, ll = Math.sqrt(lx * lx + ly * ly) || 1;
      lx /= ll; ly /= ll;
      c.save(); c.translate(P0[0], P0[1]); c.rotate(ang);
      if (thr && !REDUCE_SL) c.translate(Math.sin(now * 0.014 + g.si) * cw * 0.035, 0);
      var fl0 = REDUCE_SL ? 0 : Math.pow(Math.max(0, Math.sin(now * (thr ? 0.013 : 0.0065) + g.si * 2.1)), thr ? 4 : 8);
      if (api.drawSnakeHeadArt && api.drawSnakeHeadArt(c, col, isBoss, hr, hh, open, thr, fl0, ang, now)) {
        c.restore();
        return;
      }
      /* Boss Cobra Hood & Horns for MEGA snakes (e.g. Hard mode 99 -> 41) */
      if (isBoss) {
        var hdg = c.createRadialGradient(-hr * 0.55, 0, hr * 0.1, -hr * 0.55, 0, hr * 1.15);
        hdg.addColorStop(0, shade(col, 0.25)); hdg.addColorStop(0.7, col); hdg.addColorStop(1, dark);
        c.fillStyle = hdg; c.strokeStyle = "#fde047"; c.lineWidth = Math.max(1.4, cw * 0.042);
        c.beginPath(); c.ellipse(-hr * 0.52, 0, hr * 0.72, hh * 1.65, 0, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = "#fde047";
        c.beginPath(); c.arc(-hr * 0.58, -hh * 0.9, hh * 0.24, 0, TAU); c.arc(-hr * 0.58, hh * 0.9, hh * 0.24, 0, TAU); c.fill();
        c.fillStyle = "#7f1d1d";
        c.beginPath(); c.arc(-hr * 0.58, -hh * 0.9, hh * 0.11, 0, TAU); c.arc(-hr * 0.58, hh * 0.9, hh * 0.11, 0, TAU); c.fill();
      }
      var fl = REDUCE_SL ? 0 : Math.pow(Math.max(0, Math.sin(now * (thr ? 0.013 : 0.0065) + g.si * 2.1)), thr ? 4 : 8);
      if ((fl > 0.05 && open < 0.4) || (open > 0.05 && open < 0.5)) {
        var tl = hr * ((k > curMax - 10 ? 0.55 : 0.9) + (k > curMax - 10 ? 0.45 : 0.9) * Math.min(1, fl + open));
        c.strokeStyle = "#ef4444"; c.lineWidth = Math.max(1.4, cw * 0.035); c.lineCap = "round"; c.lineJoin = "round";
        c.beginPath(); c.moveTo(hr * 0.8, 0); c.lineTo(hr + tl * 0.6, 0); c.lineTo(hr + tl, -tl * 0.28); c.moveTo(hr + tl * 0.6, 0); c.lineTo(hr + tl, tl * 0.28); c.stroke();
      }
      var hg = c.createLinearGradient(0, -hh, 0, hh); hg.addColorStop(0, shade(col, 0.35)); hg.addColorStop(1, shade(col, -0.25));
      c.fillStyle = hg; c.strokeStyle = dark; c.lineWidth = Math.max(1.5, cw * 0.048);
      c.beginPath(); c.ellipse(0, 0, hr, hh, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "rgba(255,255,255,.32)"; c.beginPath(); c.ellipse(hr * 0.05, -hh * 0.4, hr * 0.52, hh * 0.18, 0, 0, TAU); c.fill();
      if (isBoss) {
        c.fillStyle = "#fde68a"; c.strokeStyle = "#78350f"; c.lineWidth = 1;
        [-1, 1].forEach(function (sd) {
          c.beginPath(); c.moveTo(-hr * 0.3, sd * hh * 0.55); c.lineTo(-hr * 0.85, sd * hh * 1.15); c.lineTo(-hr * 0.08, sd * hh * 0.82); c.closePath(); c.fill(); c.stroke();
        });
      }
      if (open > 0.06) {
        c.fillStyle = "#3b0a0a"; c.beginPath(); c.ellipse(hr * 0.42, 0, hr * 0.58, hh * 0.95 * open, 0, 0, TAU); c.fill();
        c.fillStyle = "#fff"; var fh = hh * 0.55 * Math.min(1, open * 1.2), fy = hh * 0.85 * open;
        c.beginPath(); c.moveTo(hr * 0.5, -fy); c.lineTo(hr * 0.7, -fy); c.lineTo(hr * 0.6, -fy + fh); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(hr * 0.5, fy); c.lineTo(hr * 0.7, fy); c.lineTo(hr * 0.6, fy - fh); c.closePath(); c.fill();
      }
      for (i = -1; i <= 1; i += 2) {
        var ex = hr * 0.05, ey = i * hh * 0.56;
        c.fillStyle = thr ? "#fef08a" : "#fff"; c.beginPath(); c.arc(ex, ey, hh * 0.39, 0, TAU); c.fill();
        c.strokeStyle = dark; c.lineWidth = 1; c.stroke();
        c.fillStyle = (open > 0.3 || thr || isBoss) ? "#dc2626" : "#0f172a";
        c.beginPath(); c.arc(ex + lx * hh * 0.12, ey + ly * hh * 0.12, hh * 0.2, 0, TAU); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + lx * hh * 0.12 - hh * 0.05, ey + ly * hh * 0.12 - hh * 0.06, hh * 0.055, 0, TAU); c.fill();
        /* sculpted brow ridge */
        c.strokeStyle = dark; c.lineWidth = Math.max(1.2, cw * 0.032);
        c.beginPath(); c.moveTo(ex - hh * 0.25, ey + i * hh * 0.24); c.lineTo(ex + hh * 0.28, ey + i * hh * 0.05); c.stroke();
        c.fillStyle = dark; c.beginPath(); c.arc(hr * 0.82, i * hh * 0.26, Math.max(1, cw * 0.02), 0, TAU); c.fill();
      }
      c.restore();
    }
    function headTarget(k) {
      if (biteFx && biteFx.k === k && biteFx.pos) return biteFx.pos;
      var pl = st && st.players[st.turn];
      if (pl) { if (pl.anim) return pl.anim; return cellCenter(pl.pos, size); }
      return { x: size / 2, y: size / 2 };
    }
    function drawSnake(c, k, now, skipHead) {
      var g = geo(k, now), pts = g.pts, cw = g.cw, N = pts.length - 1, col = snCol(g.si), i, tt, wd;
      var dark = shade(col, -0.5), mid = shade(col, -0.14), lite = shade(col, 0.34), a, b2, thr = snThreat(k);
      c.save(); c.lineCap = "round"; c.lineJoin = "round";
      if (speciesOf(g.si) === "wraith" && !REDUCE_SL) c.globalAlpha = (Math.sin(now * 0.0007 + g.si * 2) > 0.965) ? 0.28 : 0.74 + 0.2 * Math.sin(now * 0.004 + g.si);
      c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = cw * 0.18;
      c.beginPath(); for (i = 0; i <= N; i++) c[i ? "lineTo" : "moveTo"](pts[i][0] + cw * 0.06, pts[i][1] + cw * 0.1); c.stroke();
      for (i = N; i >= 1; i--) {
        tt = (i - 0.5) / N; wd = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)); a = pts[i - 1]; b2 = pts[i];
        var rx = (thr && !REDUCE_SL && i > N - 5) ? Math.sin(now * 0.055 + i) * cw * 0.06 : 0;
        c.strokeStyle = dark; c.lineWidth = wd + cw * 0.055; c.beginPath(); c.moveTo(a[0] + rx, a[1]); c.lineTo(b2[0] + rx, b2[1]); c.stroke();
      }
      for (i = N; i >= 1; i--) {
        tt = (i - 0.5) / N; wd = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)); a = pts[i - 1]; b2 = pts[i];
        var rx2 = (thr && !REDUCE_SL && i > N - 5) ? Math.sin(now * 0.055 + i) * cw * 0.06 : 0;
        c.strokeStyle = (Math.floor(i / 3) % 2) ? mid : col; c.lineWidth = wd; c.beginPath(); c.moveTo(a[0] + rx2, a[1]); c.lineTo(b2[0] + rx2, b2[1]); c.stroke();
      }
      for (i = N; i >= 1; i--) {
        tt = (i - 0.5) / N; wd = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)); a = pts[i - 1]; b2 = pts[i];
        c.strokeStyle = lite; c.lineWidth = wd * 0.28; c.beginPath(); c.moveTo(a[0], a[1] - wd * 0.2); c.lineTo(b2[0], b2[1] - wd * 0.2); c.stroke();
      }
      /* diamond dorsal scale lozenges */
      c.fillStyle = alpha(dark, 0.62);
      for (i = 4; i < N - 2; i += 3) {
        tt = i / N; var sr = cw * (0.024 + 0.042 * (1 - tt));
        var sang = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]);
        c.save(); c.translate(pts[i][0], pts[i][1]); c.rotate(sang);
        c.beginPath(); c.moveTo(sr * 1.25, 0); c.lineTo(0, -sr * 0.68); c.lineTo(-sr * 1.25, 0); c.lineTo(0, sr * 0.68); c.closePath(); c.fill();
        c.restore();
      }
      drawSpecies(c, g, now, k);
      if (swallowFx && swallowFx.k === k) {
        var bp = pointAt(g, swallowFx.u), br = cw * (0.27 + 0.03 * Math.sin(now * 0.02));
        var bgd = c.createRadialGradient(bp[0] - br * 0.3, bp[1] - br * 0.3, br * 0.1, bp[0], bp[1], br);
        bgd.addColorStop(0, lite); bgd.addColorStop(1, mid);
        c.fillStyle = bgd; c.strokeStyle = dark; c.lineWidth = cw * 0.045;
        c.beginPath(); c.arc(bp[0], bp[1], br, 0, TAU); c.fill(); c.stroke();
      }
      c.restore();
      if (!skipHead) drawHead(c, k, now);
    }
    function drawSlitherSnake(c, pair, u, now) {
      var of0 = cellCenter(pair.ok, size), ot0 = cellCenter(pair.ot, size);
      var nf0 = cellCenter(pair.nk, size), nt0 = cellCenter(pair.nt, size), cw = of0.cw;
      var eu = easeIO(u), arc = Math.sin(u * Math.PI) * cw * 0.65 * (pair.si % 2 ? -1 : 1);
      var fx = of0.x + (nf0.x - of0.x) * eu + arc * 0.45, fy = of0.y + (nf0.y - of0.y) * eu - Math.abs(arc) * 0.35;
      var tx = ot0.x + (nt0.x - ot0.x) * eu - arc * 0.35, ty = ot0.y + (nt0.y - ot0.y) * eu + Math.abs(arc) * 0.25;
      var dx = tx - fx, dy = ty - fy, len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len, ny = dx / len;
      var dir = pair.si % 2 ? -1 : 1, half = Math.max(2, Math.min(8, Math.round(len / (cw * 1.45))));
      var amp = cw * 0.48 * dir, N = lowFx ? 22 : 34, pts = [], i, tt, env, w;
      var ph = now * 0.016 + pair.si * 1.7;
      for (i = 0; i <= N; i++) {
        tt = i / N; env = Math.pow(Math.sin(tt * Math.PI), 0.52);
        w = Math.sin(tt * Math.PI * half - ph) * amp * env;
        pts.push([fx + dx * tt + nx * w, fy + dy * tt + ny * w]);
      }
      var col = snCol(pair.si), dark = shade(col, -0.5), mid = shade(col, -0.14), lite = shade(col, 0.34), wd, a, b2;
      c.save(); c.lineCap = "round"; c.lineJoin = "round";
      c.shadowColor = alpha(col, 0.55); c.shadowBlur = cw * 0.22;
      for (i = N; i >= 1; i--) {
        tt = (i - 0.5) / N; wd = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)); a = pts[i - 1]; b2 = pts[i];
        c.strokeStyle = dark; c.lineWidth = wd + cw * 0.055; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.stroke();
      }
      c.shadowBlur = 0;
      for (i = N; i >= 1; i--) {
        tt = (i - 0.5) / N; wd = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)); a = pts[i - 1]; b2 = pts[i];
        c.strokeStyle = (Math.floor(i / 3) % 2) ? mid : col; c.lineWidth = wd; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.stroke();
      }
      for (i = N; i >= 1; i--) {
        tt = (i - 0.5) / N; wd = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)); a = pts[i - 1]; b2 = pts[i];
        c.strokeStyle = lite; c.lineWidth = wd * 0.28; c.beginPath(); c.moveTo(a[0], a[1] - wd * 0.2); c.lineTo(b2[0], b2[1] - wd * 0.2); c.stroke();
      }
      c.restore();
      drawHead(c, pair.nk, now, { pts: pts, cw: cw, open: 0.12, si: pair.si }, pair.isBoss);
    }
    function putToken(c, x, y, r, col, lift, an, pc) {
      if (an && (an.sq || an.rot || an.a != null)) {
        c.save(); if (an.a != null) c.globalAlpha = an.a;
        c.translate(x, y);
        if (an.rot) c.rotate(an.rot);
        if (an.sq) c.scale(1 + an.sq, 1 - an.sq);
        api.drawToken(c, 0, 0, r, col, pc || null, null, lift);
        c.restore();
      } else api.drawToken(c, x, y, r, col, pc || null, null, lift);
    }

    function drawFrame(now) {
      if (!ctx || !size) return;
      now = (typeof now === "number") ? now : performance.now();
      var tStart = performance.now();
      buildCache();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, cam.tx * dpr, cam.ty * dpr);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      var sh0 = sizeH || boardH(size);
      if (off && off.width) ctx.drawImage(off, 0, 0, size, sh0);
      if (!st) return;
      var fdt = lastF ? Math.min(3, Math.max(0.3, (now - lastF) / 16.67)) : 1; lastF = now;
      var sp = api.speed(), cw = cellCenter(1, size).cw, baseR = Math.max(12.5, cw * 0.50), i, pl, c0, key, groups = {}, pt;

      /* living board ambient weather FX */
      if (!REDUCE_SL && !ecoNow() && api.paintAmbient) api.paintAmbient(ctx, size, now, lowFx, sh0);

      /* WIN tile: pulsing golden star + final-row tension heartbeat aura */
      var nearSq = curMax - (curMax === 50 ? 8 : 10);
      var wp = cellCenter(curMax, size), pulse = REDUCE_SL ? 0.6 : 0.5 + 0.5 * Math.sin(now / 340);
      var anyNear = st.players.some(function (pp) { return pp.pos >= nearSq && pp.pos < curMax; });
      if (anyNear && !st.winner) {
        var hb = REDUCE_SL ? 0.5 : Math.pow(0.5 + 0.5 * Math.sin(now / 180), 2);
        ctx.save();
        var hbg = ctx.createRadialGradient(wp.x, wp.y, cw * 0.1, wp.x, wp.y, cw * (1.1 + hb * 0.45));
        hbg.addColorStop(0, "rgba(253,224,71," + (0.28 + hb * 0.25).toFixed(3) + ")"); hbg.addColorStop(1, "rgba(253,224,71,0)");
        ctx.fillStyle = hbg; ctx.beginPath(); ctx.arc(wp.x, wp.y, cw * 1.55, 0, TAU); ctx.fill(); ctx.restore();
        /* Magnetic Home-Stretch Runway Pulse across final tiles */
        if (cinematicFxOn() && !REDUCE_SL) {
          var actP = st.players[st.turn];
          if (actP && actP.pos >= nearSq && actP.pos < curMax) {
            var span = curMax - actP.pos, rwWave = (now / 210) % (span + 1);
            for (var rsq = actP.pos + 1; rsq <= curMax; rsq++) {
              var rIdx = rsq - actP.pos - 1, rGa = Math.max(0, 1 - Math.abs(rwWave - rIdx)) * 0.46;
              if (rGa > 0.04) {
                var rPt = cellCenter(rsq, size);
                ctx.save(); ctx.fillStyle = "rgba(253,224,71," + rGa.toFixed(2) + ")";
                rrp(ctx, rPt.x - cw * 0.42, rPt.y - cw * 0.42, cw * 0.84, cw * 0.84, cw * 0.16); ctx.fill(); ctx.restore();
              }
            }
          }
        }
      }
      ctx.save(); ctx.translate(wp.x, wp.y - cw * 0.06); ctx.rotate(now / 2600);
      ctx.fillStyle = "rgba(253,224,71," + (0.16 + 0.16 * pulse).toFixed(3) + ")";
      for (i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cw * 0.1, -cw * (0.55 + 0.12 * pulse)); ctx.lineTo(-cw * 0.1, -cw * (0.55 + 0.12 * pulse)); ctx.closePath(); ctx.fill(); }
      ctx.restore();

      /* Exact-Roll Finish Indicator now lives cleanly inside each player's footer tray below their dice card */

      /* Tap-to-Inspect highlight beam */
      if (inspectFx) {
        var iu = (now - inspectFx.t0) / inspectFx.dur;
        if (iu >= 1) inspectFx = null;
        else {
          var ia = iu > 0.72 ? (1 - iu) / 0.28 : 1;
          var ifp = cellCenter(inspectFx.from, size), itp = cellCenter(inspectFx.to, size);
          var icol = inspectFx.kind === "ladder" ? "#4ade80" : "#f87171";
          ctx.save(); ctx.globalAlpha = ia;
          ctx.strokeStyle = icol; ctx.lineWidth = Math.max(3, cw * 0.13); ctx.lineCap = "round";
          ctx.shadowColor = icol; ctx.shadowBlur = cw * 0.55;
          ctx.setLineDash([cw * 0.22, cw * 0.14]); ctx.lineDashOffset = -(now / 35);
          ctx.beginPath(); ctx.moveTo(ifp.x, ifp.y); ctx.lineTo(itp.x, itp.y); ctx.stroke();
          ctx.setLineDash([]);
          ctx.lineWidth = Math.max(2, cw * 0.08);
          ctx.beginPath(); ctx.arc(ifp.x, ifp.y, cw * 0.46, 0, TAU); ctx.stroke();
          ctx.beginPath(); ctx.arc(itp.x, itp.y, cw * 0.46, 0, TAU); ctx.stroke();
          ctx.restore();
        }
      }

      /* ladder glow + subtle spring sway while climbing */
      if (climbFx) {
        var cf = climbFx, ddx = cf.to.x - cf.from.x, ddy = cf.to.y - cf.from.y, ll = Math.sqrt(ddx * ddx + ddy * ddy) || 1, nnx = -ddy / ll * cw * 0.18, nny = ddx / ll * cw * 0.18;
        var sw = (cf.sway || 0) * cw * 0.08, sx = (-ddy / ll) * sw, sy = (ddx / ll) * sw;
        var ex2 = cf.from.x + ddx * cf.u + sx, ey2 = cf.from.y + ddy * cf.u + sy;
        ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = "rgba(254,240,138,.95)"; ctx.shadowColor = "#fde047"; ctx.shadowBlur = cw * 0.55; ctx.lineWidth = Math.max(2.5, cw * 0.075);
        ctx.beginPath(); ctx.moveTo(cf.from.x + nnx, cf.from.y + nny); ctx.lineTo(ex2 + nnx, ey2 + nny); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cf.from.x - nnx, cf.from.y - nny); ctx.lineTo(ex2 - nnx, ey2 - nny); ctx.stroke();
        var rg = Math.max(3, Math.round(ll / (cw * 0.42))), r2;
        for (r2 = 1; r2 < rg; r2++) { var uu = r2 / rg; if (uu > cf.u) break; var msx = sx * Math.sin(uu * Math.PI), msy = sy * Math.sin(uu * Math.PI); ctx.beginPath(); ctx.moveTo(cf.from.x + ddx * uu + nnx + msx, cf.from.y + ddy * uu + nny + msy); ctx.lineTo(cf.from.x + ddx * uu - nnx + msx, cf.from.y + ddy * uu - nny + msy); ctx.stroke(); }
        ctx.restore();
      }

      /* danger aura: on Medium/Hard every snake head pulses red; on Hard the heads also breathe embers */
      if (curDiff !== "easy" && !lowFx && !ecoNow()) {
        var hardM = curDiff === "hard", ai, hk, hc, haz, hgr;
        for (ai = 0; ai < snakeKeys.length; ai++) {
          hk = snakeKeys[ai]; hc = cellCenter(hk, size);
          haz = (hardM ? 0.2 : 0.11) + (REDUCE_SL ? 0 : (hardM ? 0.1 : 0.05) * Math.sin(now / 380 + ai * 1.3));
          hgr = ctx.createRadialGradient(hc.x, hc.y, cw * 0.1, hc.x, hc.y, cw * 0.85);
          hgr.addColorStop(0, "rgba(239,68,68," + haz.toFixed(3) + ")"); hgr.addColorStop(1, "rgba(239,68,68,0)");
          ctx.fillStyle = hgr; ctx.fillRect(hc.x - cw, hc.y - cw, cw * 2, cw * 2);
          if (hardM && !REDUCE_SL && particles.length < 90 && Math.random() < 0.02) spawnBurst(hc.x, hc.y, ["#fb923c", "#fde047", "#ef4444"], 1, { sp: 0.1, spr: 0.4, g: -0.012, up: 0.5, sz: 1.1, szr: 1.2, d: 0.018 });
        }
      }

      /* Mystery Crates (🎁) */
      if (st.crates && st.crates.length) {
        for (i = 0; i < st.crates.length; i++) {
          var crPt = cellCenter(st.crates[i], size);
          drawCrateIcon(ctx, crPt.x, crPt.y, cw, now, i);
        }
      }
      /* snakes (living or slithering to new tiles) */
      var sk, biting = biteFx ? biteFx.k : -1;
      if (slitherFx) {
        var elSl = (now - slitherFx.t0) * sp;
        if (slitherFx.movingKeys) {
          for (i = 0; i < snakeKeys.length; i++) {
            sk = snakeKeys[i];
            if (!slitherFx.movingKeys[sk]) drawSnake(ctx, sk, now, sk === biting);
          }
          var stg = slitherFx.stagger || 280, gDur = slitherFx.glideDur || 760;
          for (i = 0; i < slitherFx.pairs.length; i++) {
            var pu = Math.max(0, Math.min(1, (elSl - i * stg) / gDur));
            drawSlitherSnake(ctx, slitherFx.pairs[i], pu, now);
          }
        } else {
          var su = Math.max(0, Math.min(1, elSl / slitherFx.dur));
          for (i = 0; i < slitherFx.pairs.length; i++) {
            drawSlitherSnake(ctx, slitherFx.pairs[i], su, now);
          }
        }
      } else {
        for (i = 0; i < snakeKeys.length; i++) { sk = snakeKeys[i]; drawSnake(ctx, sk, now, sk === biting); }
      }

      /* tokens: resting first, moving on top */
      for (i = 0; i < st.players.length; i++) {
        pl = st.players[i]; if (pl.anim) continue;
        key = String(pl.pos); (groups[key] = groups[key] || []).push(i);
      }
      for (i = 0; i < st.players.length; i++) {
        pl = st.players[i]; if (pl.anim) continue;
        c0 = cellCenter(pl.pos, size); var grp = groups[String(pl.pos)], idx = grp.indexOf(i), len = grp.length, tox = 0, toy = 0, sc = 1;
        if (len > 1) { var ang = (idx / len) * TAU - Math.PI / 4, dist = cw * 0.24; tox = Math.cos(ang) * dist; toy = Math.sin(ang) * dist; sc = 0.86; }
        if (pl._ox == null) { pl._ox = tox; pl._oy = toy; }
        pl._ox += (tox - pl._ox) * 0.22; pl._oy += (toy - pl._oy) * 0.22;
        var ox = pl._ox, oy = pl._oy;
        if (i === st.turn && !st.busy && !st.winner) {
          var rp = 1 + 0.12 * Math.sin(now / 260);
          ctx.save(); ctx.strokeStyle = pl.color; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.75 + 0.25 * Math.sin(now / 260);
          ctx.beginPath(); ctx.arc(c0.x + ox, c0.y + oy + baseR * 0.3, baseR * sc * 0.95 * rp, 0, TAU); ctx.stroke(); ctx.restore();
        }
        api.drawToken(ctx, c0.x + ox, c0.y + oy, baseR * sc, pl.color, pl.piece || null, null, REDUCE_SL ? 0 : Math.max(0, Math.sin(now / 420 + i) * cw * 0.035));
        if (pl.shield > 0) {
          var shP = REDUCE_SL ? 0.5 : 0.5 + 0.5 * Math.sin(now / 250 + i);
          ctx.save(); ctx.strokeStyle = "rgba(125,211,252," + (0.6 + 0.35 * shP).toFixed(2) + ")"; ctx.fillStyle = "rgba(56,189,248," + (0.12 + 0.08 * shP).toFixed(2) + ")"; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(c0.x + ox, c0.y + oy, baseR * sc * (1.28 + 0.07 * shP), 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
        }
        if (((i === st.turn && st.force) || (cinematicFxOn() && !REDUCE_SL && pl.pos >= nearSq && pl.pos < curMax)) && !st.winner) {
          ctx.save(); ctx.fillStyle = "#fde047"; ctx.shadowColor = "#f59e0b"; ctx.shadowBlur = 8;
          var eSpd = (i === st.turn && st.force) ? 280 : 420, eRad = baseR * (pl.pos >= nearSq ? 1.16 : 1.2);
          for (var ok = 0; ok < 3; ok++) { var oa = now / eSpd + ok * TAU / 3 + i; ctx.beginPath(); ctx.arc(c0.x + ox + Math.cos(oa) * eRad, c0.y + oy + Math.sin(oa) * eRad * 0.72, cw * 0.06, 0, TAU); ctx.fill(); }
          ctx.restore();
        }
      }
      for (i = 0; i < st.players.length; i++) {
        pl = st.players[i]; if (!pl.anim) continue;
        var an = pl.anim, sc2 = an.s || 1;
        putToken(ctx, an.x, an.y, baseR * 1.12 * sc2, pl.color, cw * 0.14 * (an.lift == null ? 1 : an.lift), an, pl.piece || null);
        if (an.tint) { ctx.save(); ctx.strokeStyle = "rgba(239,68,68," + (0.5 + 0.4 * Math.sin(now / 50)).toFixed(2) + ")"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(an.x, an.y, baseR * 1.2, 0, TAU); ctx.stroke(); ctx.restore(); }
      }
      if (biting >= 0) drawHead(ctx, biting, now);

      /* Fog of War: soft twilight mist dims unexplored upper rows & lifts dynamically as players climb */
      if (st.fog && !st.winner) {
        var topP = 1, fpi, fPl, topRowVis = 0;
        for (fpi = 0; fpi < st.players.length; fpi++) {
          fPl = st.players[fpi];
          if (fPl.pos > topP) topP = fPl.pos;
          if (fPl.anim && fPl.anim.y != null) {
            var aSq = squareAtPoint(fPl.anim.x, fPl.anim.y, size);
            if (aSq > topP) topP = aSq;
          }
        }
        topRowVis = Math.min(curRows - 1, Math.floor((topP - 1) / 10) + 1);
        if (topP >= curMax - 10) topRowVis = curRows;
        fogRow += (topRowVis - fogRow) * (REDUCE_SL ? 1 : 0.08);
        if (fogRow < curRows - 0.12) {
          var rowCeilY = cellCenter(Math.min(curMax, Math.max(1, Math.floor(fogRow) * 10 + 1)), size).y - cw * (0.5 + (fogRow - Math.floor(fogRow)));
          var fogBot = Math.min(sh0, Math.max(0, rowCeilY + cw * 0.95));
          if (fogBot > 4) {
            ctx.save();
            var fgr = ctx.createLinearGradient(0, 0, 0, fogBot);
            fgr.addColorStop(0, "rgba(10,14,34,0.92)");
            fgr.addColorStop(0.68, "rgba(19,26,56,0.84)");
            fgr.addColorStop(0.88, "rgba(30,41,82,0.44)");
            fgr.addColorStop(1, "rgba(30,41,82,0)");
            ctx.fillStyle = fgr;
            ctx.fillRect(0, 0, size, fogBot);
            if (!REDUCE_SL && !ecoNow()) {
              for (var mi = 0; mi < 4; mi++) {
                var mx = size * ((0.18 + mi * 0.24) + Math.sin(now / 2600 + mi * 1.9) * 0.06);
                var my = Math.max(cw * 0.4, fogBot - cw * (0.55 + (mi % 2) * 0.55));
                var mg = ctx.createRadialGradient(mx, my, cw * 0.1, mx, my, cw * 1.5);
                mg.addColorStop(0, "rgba(129,140,248,0.2)");
                mg.addColorStop(1, "rgba(129,140,248,0)");
                ctx.fillStyle = mg;
                ctx.beginPath(); ctx.ellipse(mx, my, cw * 1.6, cw * 0.72, 0, 0, TAU); ctx.fill();
              }
            }
            ctx.fillStyle = "rgba(199,210,254,0.34)";
            ctx.font = "900 " + Math.max(9, Math.round(cw * 0.34)) + "px sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            var startHid = Math.ceil(fogRow + 0.35);
            for (var hr = startHid; hr < curRows; hr++) {
              for (var hc2 = 1; hc2 < 10; hc2 += 3) {
                var hp = cellCenter(hr * 10 + hc2 + 1, size);
                if (hp.y < fogBot - cw * 0.45) ctx.fillText("✦", hp.x, hp.y);
              }
            }
            ctx.restore();
          }
        }
      }

      /* 6-roll golden comet ribbon */
      if (slComet.length) {
        for (i = slComet.length - 1; i >= 0; i--) {
          if (now - slComet[i].t0 > 340) slComet.splice(i, 1);
        }
        if (slComet.length >= 2) {
          ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.globalCompositeOperation = "lighter";
          for (i = 1; i < slComet.length; i++) {
            var ca0 = slComet[i - 1], ca1 = slComet[i], cf2 = i / slComet.length;
            ctx.strokeStyle = "rgba(253,224,71," + (cf2 * 0.72).toFixed(2) + ")";
            ctx.lineWidth = Math.max(1.5, cw * 0.24 * cf2);
            ctx.beginPath(); ctx.moveTo(ca0.x, ca0.y); ctx.lineTo(ca1.x, ca1.y); ctx.stroke();
          }
          ctx.restore();
        }
      }
      /* ladder top star-burst rings */
      for (i = slStars.length - 1; i >= 0; i--) {
        var sb0 = slStars[i], sbu = (now - sb0.t0) * sp / sb0.dur;
        if (sbu >= 1) { slStars.splice(i, 1); continue; }
        var sbr = cw * (0.35 + 1.55 * easeIO(sbu)), sba = 1 - sbu;
        ctx.save(); ctx.globalAlpha = sba; ctx.translate(sb0.x, sb0.y); ctx.rotate(sbu * 1.1);
        ctx.strokeStyle = "#fde047"; ctx.fillStyle = "rgba(254,240,138,.45)"; ctx.lineWidth = Math.max(1.5, cw * 0.07 * sba);
        ctx.beginPath();
        for (var sj = 0; sj < 16; sj++) {
          var sa0 = sj * TAU / 16, sr0 = sj % 2 ? sbr * 0.56 : sbr;
          if (sj) ctx.lineTo(Math.cos(sa0) * sr0, Math.sin(sa0) * sr0); else ctx.moveTo(Math.cos(sa0) * sr0, Math.sin(sa0) * sr0);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      /* rings */
      for (i = fx.rings.length - 1; i >= 0; i--) {
        var rg2 = fx.rings[i], rp2 = (now - rg2.t0) * sp / rg2.dur;
        if (rp2 >= 1) { fx.rings.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = 1 - rp2; ctx.strokeStyle = rg2.col; ctx.lineWidth = Math.max(1.5, cw * 0.12 * (1 - rp2));
        ctx.beginPath(); ctx.arc(rg2.x, rg2.y, rg2.max * easeIO(rp2 * 0.9 + 0.1) * rp2 + 2, 0, TAU); ctx.stroke(); ctx.restore();
      }
      /* celebration confetti */
      if (fx.celebrate) {
        if (now > fx.celebrate.until) fx.celebrate = null;
        else for (i = 0; i < 3; i++) spawnBurst(Math.random() * size, -4, ["#ef4444", "#22c55e", "#38bdf8", "#fbbf24", "#ec4899", "#fff"], 1, { sp: 0.2, spr: 1.2, g: 0.035, d: 0.007, rect: 1, sz: 3, szr: 3 });
      }
      /* particles */
      for (i = particles.length - 1; i >= 0; i--) {
        pt = particles[i];
        pt.vy += (pt.g || 0) * fdt; pt.x += pt.vx * fdt; pt.y += pt.vy * fdt; pt.life -= (pt.d || 0.035) * sp * fdt; pt.rot += (pt.vr || 0) * fdt;
        if (pt.life <= 0 || pt.y > sh0 + 20) { particles.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * 1.4)); ctx.fillStyle = pt.col;
        if (pt.rect) { ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot); ctx.fillRect(-pt.sz, -pt.sz * 0.5, pt.sz * 2, pt.sz); }
        else { ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.sz || 3, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
      /* flash */
      if (fx.flash) {
        var fp = (now - fx.flash.t0) * sp / fx.flash.dur;
        if (fp >= 1) fx.flash = null;
        else {
          var fg = ctx.createRadialGradient(size / 2, sh0 / 2, Math.min(size, sh0) * 0.2, size / 2, sh0 / 2, Math.max(size, sh0) * 0.75);
          fg.addColorStop(0, "rgba(" + fx.flash.rgb + ",0)"); fg.addColorStop(1, "rgba(" + fx.flash.rgb + "," + (fx.flash.a * (1 - fp)).toFixed(3) + ")");
          ctx.fillStyle = fg; ctx.fillRect(0, 0, size, sh0);
        }
      }
      /* pop-up texts */
      for (i = fx.texts.length - 1; i >= 0; i--) {
        var tx = fx.texts[i], tp = (now - tx.t0) * sp / tx.dur;
        if (tp >= 1) { fx.texts.splice(i, 1); continue; }
        var ts2 = tp < 0.2 ? 0.5 + (tp / 0.2) * 0.85 : 1.35 - (tp - 0.2) * 0.35, ta = tp > 0.65 ? 1 - (tp - 0.65) / 0.35 : 1;
        ctx.save(); ctx.globalAlpha = Math.max(0, ta); ctx.translate(tx.x, tx.y - tp * tx.size * 1.6); ctx.scale(ts2, ts2);
        ctx.font = "900 " + Math.round(tx.size) + "px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(15,23,42,.85)"; ctx.lineWidth = tx.size * 0.22; ctx.strokeText(tx.txt, 0, 0);
        ctx.fillStyle = tx.col; ctx.fillText(tx.txt, 0, 0); ctx.restore();
      }
      /* adaptive quality: step down by itself if frames are slow */
      var dur = performance.now() - tStart;
      slowFrames = dur > 22 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (!lowFx && slowFrames >= 30) { lowFx = true; dprCap = 1.75; offKey = ""; geoT = -1; setTimeout(resizeBoard, 0); }
    }
    /* camera: canvas-space zoom (never overflows scroll frame) supporting Off / Special / 4-6+Special / All */
    var cam = { k: 1, x: 0, y: 0, tx: 0, ty: 0, hold: null, until: 0 };
    function slCamFocus(x, y, scale, holdMs) {
      if (REDUCE_SL || camModeNow() === "off") return;
      cam.hold = { x: x, y: y, k: scaleCam(scale || 1.42) };
      cam.until = performance.now() + api.dur(holdMs || 950);
      kickLoop();
    }
    function camTick(now) {
      if (!cv || !st || !size || REDUCE_SL) return;
      now = now || performance.now();
      var cm = camModeNow();
      if (cm === "off" && cam.k === 1) return;
      var a = null, tk = 1, i;
      if (cm !== "off") {
        if (st._camZoom) {
          for (i = 0; i < st.players.length; i++) if (st.players[i].anim) a = st.players[i].anim;
        }
        if (a) {
          tk = scaleCam(st._camScale || 1.38);
        } else if (cam.hold && now < cam.until) {
          a = cam.hold; tk = cam.hold.k || 1.42;
        } else {
          cam.hold = null;
        }
      } else {
        cam.hold = null;
      }
      cam.k += (tk - cam.k) * (a ? 0.11 : 0.14);
      if (a) {
        if (cam.x === 0 && cam.y === 0) { cam.x = a.x; cam.y = a.y; }
        cam.x += (a.x - cam.x) * 0.16; cam.y += (a.y - cam.y) * 0.16;
      }
      if (!a && cam.k < 1.004) { cam.k = 1; cam.x = 0; cam.y = 0; cam.tx = 0; cam.ty = 0; return; }
      var shCam = sizeH || boardH(size);
      cam.tx = Math.max(size * (1 - cam.k), Math.min(0, size / 2 - cam.x * cam.k));
      cam.ty = Math.max(shCam * (1 - cam.k), Math.min(0, shCam / 2 - cam.y * cam.k));
    }
    function fxBusy() {
      return !!(st && (cam.k > 1.003 || st.busy || st.fog || slitherFx || inspectFx || slComet.length || slStars.length || particles.length || fx.texts.length || fx.rings.length || fx.flash || fx.celebrate));
    }
    function loop(now) {
      lraf = 0;
      if (!cv || !st || view !== "game" || document.hidden) return;
      camTick(now);
      if (fxBusy() || now - lastDraw >= (lowFx ? 55 : 32)) { lastDraw = now; drawFrame(now); }
      lraf = window.requestAnimationFrame(loop);
    }
    function kickLoop() { if (!lraf && cv && st && view === "game") lraf = window.requestAnimationFrame(loop); }
    function sgResume() { if (document.hidden || !cv || !st || view !== "game" || P.tab !== "snakes") return; offKey = ""; resizeBoard(); kickLoop(); setTimeout(function () { if (document.hidden || !cv || !st || view !== "game" || P.tab !== "snakes") return; offKey = ""; resizeBoard(); kickLoop(); }, 250); }
    document.addEventListener("visibilitychange", sgResume); window.addEventListener("pageshow", sgResume);

    function resizeBoard() {
      if (!cv || !host) return;
      var wrap = q(".bg-cv-wrap", host); if (!wrap) return;
      var scrNow = (api.hasScrollArt && api.hasScrollArt()) || "";
      wrap.classList.toggle("has-scroll", !!scrNow);
      wrap.classList.toggle("sl-sprint", curRows === 5);
      var w = Math.floor(wrap.clientWidth);
      if (w < 40) return;
      var effCap = ecoNow() ? 1.5 : dprCap;
      dpr = Math.min(Math.max(window.devicePixelRatio || 1, ecoNow() ? 1.25 : 2), effCap);
      var h = boardH(w);
      if (w !== size || h !== sizeH || cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { size = w; sizeH = h; cv.width = Math.round(size * dpr); cv.height = Math.round(sizeH * dpr); offKey = ""; geoT = -1; }
      drawFrame();
    }

    function turnTxt(n) { return n === "You" ? "Your turn" : n + "'s turn"; }
    function setMsg(txt) {
      if (st) st.msg = txt;
      var el = q("#sl-msg", host); if (el) el.textContent = txt;
    }

    function showReaction(pIdx, emo) {
      var chip = q("#sl-chip-" + pIdx, host);
      if (!chip) return;
      var old = chip.querySelector(".bg-bubble"); if (old) old.remove();
      var sp = document.createElement("span");
      var isTxt = String(emo || "").length > 2 && /[A-Za-z]/.test(emo);
      sp.className = "bg-bubble" + (isTxt ? " txt" : ""); sp.textContent = emo;
      chip.appendChild(sp);
      setTimeout(function () { if (sp.parentNode) sp.remove(); }, isTxt ? 1850 : 1350);
    }

    function animatePath(pl, steps, onDone, isSix) {
      var i = 0, g = gen;
      function stepNext() {
        if (g !== gen) return;
        if (!st || i >= steps.length) { pl.anim = null; if (onDone) onDone(); return; }
        var from = cellCenter(pl.pos, size), to = cellCenter(steps[i], size);
        var start = performance.now(), ms = api.dur(i === steps.length - 1 ? 300 : 250), pLast = 0;
        playHopSfx(i);
        function tick(now) {
          if (!st || g !== gen) return;
          if (st.paused) { if (pLast) start += now - pLast; pLast = now; window.requestAnimationFrame(tick); return; }
          if (pLast) { start += now - pLast; pLast = 0; }
          var effPc = pl.piece || (api.getPiece ? api.getPiece() : P.piece);
          var isHam = effPc === "hammer", isNin = effPc === "shninja" || effPc === "ninja", isHer = effPc === "hero";
          var t = Math.max(0, Math.min(1, (now - start) / ms)), arc = Math.sin(t * Math.PI) * (size * (isHam ? 0.056 : 0.04));
          var ax = from.x + (to.x - from.x) * t, ay = from.y + (to.y - from.y) * t - arc;
          var aRot = isHam ? Math.sin(t * Math.PI) * 0.72 : (isNin ? (i + t) * TAU * 1.35 : 0);
          var aSq = isHer ? Math.sin(t * Math.PI) * 0.22 : (t > 0.8 ? (isHam ? 0.22 : 0.14) * Math.sin(((t - 0.8) / 0.2 * Math.PI)) : 0);
          pl.anim = { x: ax, y: ay, s: 1 + (isHer ? 0.16 : 0.1) * Math.sin(t * Math.PI), sq: aSq, rot: aRot };
          if ((isSix || (st && st._sixRoll)) && cinematicFxOn() && !REDUCE_SL) {
            slComet.push({ x: ax, y: ay, t0: now });
            if (slComet.length > 22) slComet.shift();
            if (Math.random() < 0.45) spawnBurst(ax, ay, ["#fde047", "#f59e0b", "#ffffff"], 1, { sp: 0.2, spr: 0.7, g: 0.01, sz: 1.5, szr: 1.4, d: 0.06 });
          }
          if (t < 1) window.requestAnimationFrame(tick);
          else { spawnBurst(to.x, to.y + size * 0.02, [(isSix || (st && st._sixRoll)) && cinematicFxOn() ? "#fde047" : pl.color, "#ffffff"], 5, { sp: 0.5, spr: 1.2, g: 0.03, sz: 1.5, szr: 1.2, d: 0.06 }); pl.pos = steps[i]; i++; stepNext(); }
        }
        window.requestAnimationFrame(tick);
      }
      stepNext();
    }

    /* ladder: the piece hops up rung by rung while the ladder lights up */
    function animateLadder(pl, dest, onDone) {
      var g0 = gen, pos0 = pl.pos, from = cellCenter(pos0, size), to = cellCenter(dest, size), cw = from.cw;
      var dx = to.x - from.x, dy = to.y - from.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var rungs = Math.max(3, Math.round(len / (cw * 0.42))), t0 = performance.now(), MS = 1300, lastSp = 0, pLast = 0;
      playSfx("climb"); vibrate([20, 25, 30]);
      popText("LADDER!", from.x, from.y - cw * 0.5, "#bbf7d0", cw * 0.52, 950);
      addRing(from.x, from.y, "#4ade80", cw * 1.4, 520);
      spawnBurst(from.x, from.y, ["#34d399", "#bbf7d0"], 14, {});
      climbFx = { from: from, to: to, u: 0 };
      function tick(now) {
        if (!st || g0 !== gen) { climbFx = null; return; }
        if (st.paused) { if (pLast) t0 += now - pLast; pLast = now; window.requestAnimationFrame(tick); return; }
        if (pLast) { t0 += now - pLast; pLast = 0; }
        var e = (now - t0) * api.speed(), u = Math.max(0, Math.min(1, e / MS)), ue = easeIO(u);
        var sway = Math.sin(ue * rungs * Math.PI * 2) * (1 - ue * 0.5);
        var launch = ue > 0.84 ? Math.sin(((ue - 0.84) / 0.16) * Math.PI) * cw * 0.38 : 0;
        var hop = Math.abs(Math.sin(ue * rungs * Math.PI)) * cw * 0.12 + launch;
        var x = from.x + dx * ue + (-dy / len) * sway * cw * 0.05, y = from.y + dy * ue - hop;
        pl.anim = { x: x, y: y, s: ue > 0.84 ? 1.2 : 1.1, lift: 0.8 + (launch > 0 ? 1.1 : 0), sq: ue > 0.95 ? 0.16 : 0 };
        climbFx.u = ue; climbFx.sway = sway;
        if (now - lastSp > 45) { lastSp = now; spawnBurst(x, y, ["#fde047", "#ffffff"], 2, { sp: 0.3, spr: 0.8, g: 0.04, sz: 1.6, szr: 1.6, d: 0.05 }); }
        if (u < 1) { window.requestAnimationFrame(tick); return; }
        climbFx = null; pl.pos = dest; pl.anim = null;
        flashBoard("250,204,21", 0.38, 560);
        addRing(to.x, to.y, "#fde047", cw * 1.8, 640);
        if (cinematicFxOn() && !REDUCE_SL) {
          slStars.push({ x: to.x, y: to.y, t0: performance.now(), dur: 700 });
          popText("+6 XP ✨", to.x + cw * 0.28, to.y - cw * 1.05, "#86efac", cw * 0.36, 1250);
        }
        spawnBurst(to.x, to.y, ["#fbbf24", "#fde047", "#ffffff", "#34d399"], 28, { sp: 1.8, spr: 3.6, g: 0.05 });
        popText("+" + (dest - pos0) + " UP!", to.x, to.y - cw * 0.55, "#fde047", cw * 0.58, 1100);
        vibrate([30, 40, 80, 40, 40]);
        if (onDone) onDone();
      }
      window.requestAnimationFrame(tick);
    }

    /* snake: head rears back, STRIKES, bites, then swallows the piece and slides it down the body */
    function animateSnake(pl, dest, onDone) {
      var g0 = gen, k = pl.pos, c0 = cellCenter(k, size), cw = c0.cw, sp = api.speed(), t0 = performance.now(), pLast = 0;
      var BS = biteStyleNow(), STRIKE = 380 * BS.ts, trailT = 0, BITE_END = 760 * BS.ts, SLIDE = BS.slide, POP = BS.pop, struck = false, slid = false, popped = false, tailPos = cellCenter(dest, size);
      biteFx = { k: k, t0: t0, pos: { x: c0.x, y: c0.y }, bs: BS };
      playSfx("bite"); vibrate([45, 30, 70]);
      if (BS.pre) popText(BS.pre, c0.x, c0.y - cw * 0.95, BS === BITE_STYLES.horror ? "#fca5a5" : "#bbf7d0", cw * 0.4, 800 * BS.ts);
      function tick(now) {
        if (!st || g0 !== gen) { biteFx = null; swallowFx = null; return; }
        if (st.paused) { if (pLast) { t0 += now - pLast; if (biteFx) biteFx.t0 += now - pLast; } pLast = now; window.requestAnimationFrame(tick); return; }
        if (pLast) { t0 += now - pLast; if (biteFx) biteFx.t0 += now - pLast; pLast = 0; }
        var e = (now - t0) * sp, u, p;
        if (e < BITE_END) {
          if (!struck && e >= STRIKE) {
            struck = true;
            flashBoard(BS.flash, BS.fa, 560 * BS.ts); shakeBoard();
            if (BS.twice) later(function () { if (st && g0 === gen) shakeBoard(); }, 140);
            if (BS.vig) later(function () { if (st && g0 === gen) flashBoard("0,0,0", BS.vig, 1000); }, 200);
            addRing(c0.x, c0.y, "#fecaca", cw * 1.7, 540); addRing(c0.x, c0.y, BS.cols[0], cw * 1.0, 420);
            spawnBurst(c0.x, c0.y, BS.cols, BS === BITE_STYLES.quick ? 16 : 26, { sp: 1.8 * BS.shake + 0.4, spr: 3.6, g: 0.05 });
            if (BS === BITE_STYLES.cartoon) { popText("💥", c0.x + cw * 0.5, c0.y - cw * 0.3, "#fde047", cw * 0.7, 900); spawnBurst(c0.x, c0.y, ["#facc15", "#f472b6", "#38bdf8", "#a3e635"], 16, { sp: 2.4, spr: 4, g: 0.02 }); }
            if (BS.extra === "venom") { spawnBurst(c0.x, c0.y, ["#84cc16", "#a3e635", "#a855f7"], 22, { sp: 1.1, spr: 2.6, g: -0.025, sz: 2.4, szr: 2 }); addRing(c0.x, c0.y, "#84cc16", cw * 2.1, 700); }
            else if (BS.extra === "inferno") { spawnBurst(c0.x, c0.y, ["#f97316", "#facc15", "#ef4444"], 30, { sp: 1.6, spr: 3, g: -0.06, sz: 2.2, szr: 2 }); addRing(c0.x, c0.y, "#fb923c", cw * 2.4, 640); }
            else if (BS.extra === "electric") { spawnBurst(c0.x, c0.y, ["#38bdf8", "#ffffff", "#facc15"], 28, { sp: 3.2, spr: 4.5, g: 0 }); later(function () { if (st && g0 === gen) flashBoard("255,255,255", 0.6, 160); }, 90); }
            else if (BS.extra === "frost") { spawnBurst(c0.x, c0.y, ["#e0f2fe", "#7dd3fc", "#ffffff"], 30, { sp: 2.2, spr: 5, g: 0.06, sz: 2.6, szr: 2 }); addRing(c0.x, c0.y, "#bae6fd", cw * 2.2, 800); }
            popText(k - dest >= bossDropMin() ? BS.mega : BS.txt, c0.x, c0.y - cw * 0.75, BS === BITE_STYLES.horror ? "#fca5a5" : (BS === BITE_STYLES.cartoon ? "#fde047" : (BS.extra === "venom" ? "#d9f99d" : (BS.extra === "inferno" ? "#fdba74" : (BS.extra === "electric" ? "#bae6fd" : (BS.extra === "frost" ? "#e0f2fe" : "#fecaca"))))), cw * (BS === BITE_STYLES.cartoon ? 0.72 : 0.62), 1250);
            if (k - dest >= bossDropMin()) { flashBoard("239,68,68", 0.75, 900); addRing(c0.x, c0.y, "#fb923c", cw * 2.6, 760); spawnBurst(c0.x, c0.y, ["#fb923c", "#ef4444", "#fde047"], 30, { sp: 2.2, spr: 4, g: 0.05 }); }
            playSfx("chomp"); vibrate(BS.hv);
          }
          var shv = e < STRIKE ? Math.sin(e * 0.11 / BS.ts) * cw * 0.05 * (e / STRIKE) : Math.sin(e * 0.2 / BS.ts) * cw * 0.03 * BS.shake * Math.max(0, 1 - (e - STRIKE) / (380 * BS.ts));
          pl.anim = { x: c0.x + shv, y: c0.y, s: e < 260 * BS.ts ? 1 + 0.06 * (e / (260 * BS.ts)) : 1, lift: 0.4 + (e < STRIKE ? 0.25 * (e / STRIKE) : 0), sq: e >= STRIKE ? 0.3 * BS.sq * Math.sin((e - STRIKE) * 0.07 / BS.ts) : 0, tint: e >= STRIKE ? 1 : 0 };
          window.requestAnimationFrame(tick);
        } else if (e < BITE_END + SLIDE) {
          if (!slid) { slid = true; playSfx("swallow"); flashBoard("34,197,94", 0.2, 520); vibrate([20, 30, 20]); }
          u = easeIO((e - BITE_END) / SLIDE); p = pointAt(geo(k, now), u);
          swallowFx = { k: k, u: u };
          pl.anim = { x: p[0], y: p[1], s: 0.5 - 0.06 * Math.sin(e * 0.03), lift: 0, sq: 0.14 * Math.sin(e * 0.045), tint: 1 };
          if (now - (trailT || 0) > 55) { trailT = now; spawnBurst(p[0], p[1], ["#4ade80", "#bbf7d0", "#facc15"], 3, { sp: 0.9, spr: 2.2, g: 0.02 }); }
          window.requestAnimationFrame(tick);
        } else if (e < BITE_END + SLIDE + POP) {
          if (!popped) {
            popped = true; swallowFx = null; biteFx = null; pl.pos = dest;
            addRing(tailPos.x, tailPos.y, "#86efac", cw * 1.5, 560);
            spawnBurst(tailPos.x, tailPos.y, ["#4ade80", "#bbf7d0", "#ffffff"], 22, { sp: 1.6, spr: 3.2, g: 0.05 });
            popText("-" + (k - dest) + " DOWN", tailPos.x, tailPos.y - cw * 0.6, "#fca5a5", cw * 0.55, 1100);
            if (BS.end) popText(BS.end, tailPos.x, tailPos.y - cw * 1.25, "#fde047", cw * (BS === BITE_STYLES.cartoon ? 0.7 : 0.5), 900); vibrate([30, 40, 60]);
          }
          u = (e - BITE_END - SLIDE) / POP;
          pl.anim = { x: tailPos.x, y: tailPos.y, s: 0.5 + 0.5 * u + 0.35 * Math.sin(u * Math.PI), lift: 2 * Math.sin(u * Math.PI) };
          window.requestAnimationFrame(tick);
        } else {
          biteFx = null; swallowFx = null; pl.pos = dest; pl.anim = null;
          if (onDone) onDone();
        }
      }
      window.requestAnimationFrame(tick);
    }

    function animateJump(pl, dest, isLadder, onDone) {
      if (isLadder) animateLadder(pl, dest, onDone); else animateSnake(pl, dest, onDone);
    }

    function animateSlitherShift(newSnakes, onDone) {
      var g0 = gen, cw = cellCenter(1, size).cw, pairs = pairShiftSnakes(SNAKES, newSnakes), lastDust = 0;
      slitherFx = { t0: performance.now(), dur: REDUCE_SL ? 220 : 1120, pairs: pairs, next: newSnakes };
      playSfx("snake"); vibrate([24, 30, 38, 26, 22]);
      flashBoard("245,158,11", 0.34, 780);
      popText("🐍 SNAKES SHIFTED!", size / 2, (sizeH || boardH(size)) * 0.45, "#fde047", cw * 0.66, 1350);
      for (var i = 0; i < pairs.length; i++) {
        var oc = cellCenter(pairs[i].ok, size);
        addRing(oc.x, oc.y, snCol(pairs[i].si), cw * 1.1, 460);
      }
      kickLoop();
      var pLast = 0;
      function tick(now) {
        if (!st || g0 !== gen || !slitherFx) { slitherFx = null; return; }
        if (st.paused) { if (pLast) slitherFx.t0 += now - pLast; pLast = now; window.requestAnimationFrame(tick); return; }
        if (pLast) { slitherFx.t0 += now - pLast; pLast = 0; }
        var u = Math.max(0, Math.min(1, (now - slitherFx.t0) * api.speed() / slitherFx.dur));
        if (!REDUCE_SL && !lowFx && now - lastDust > 95) {
          lastDust = now;
          for (var j = 0; j < pairs.length; j += 2) {
            var of0 = cellCenter(pairs[j].ok, size), nf0 = cellCenter(pairs[j].nk, size), eu = easeIO(u);
            spawnBurst(of0.x + (nf0.x - of0.x) * eu, of0.y + (nf0.y - of0.y) * eu, [snCol(pairs[j].si), "#fde047"], 2, { sp: 0.3, spr: 1.0, g: 0.02, sz: 1.6, szr: 1.4, d: 0.05 });
          }
        }
        if (u < 1) { window.requestAnimationFrame(tick); return; }
        slitherFx = null;
        setSnakeMap(newSnakes);
        for (var k = 0; k < snakeKeys.length; k++) {
          var nc = cellCenter(snakeKeys[k], size);
          addRing(nc.x, nc.y, "#fca5a5", cw * 1.15, 520);
        }
        drawFrame();
        if (onDone) onDone();
      }
      window.requestAnimationFrame(tick);
    }

    function animateStaggeredSlither(newSnakes, movedPairs, label, onDone) {
      if (!movedPairs || !movedPairs.length) { animateSlitherShift(newSnakes, onDone); return; }
      var g0 = gen, cw = cellCenter(1, size).cw, sh0 = sizeH || boardH(size);
      var stg = REDUCE_SL ? 40 : 300, gDur = REDUCE_SL ? 180 : 760;
      var totalDur = (movedPairs.length - 1) * stg + gDur;
      var mKeys = {}, started = [], landed = [], lastDust = 0, i;
      for (i = 0; i < movedPairs.length; i++) mKeys[movedPairs[i].ok] = 1;
      slitherFx = { t0: performance.now(), dur: totalDur, stagger: stg, glideDur: gDur, pairs: movedPairs, movingKeys: mKeys, next: newSnakes };
      flashBoard("245,158,11", 0.3, 720);
      popText(label || ("🐍 " + movedPairs.length + " SNAKE" + (movedPairs.length > 1 ? "S" : "") + " GLIDE!"), size / 2, sh0 * 0.44, "#fde047", cw * 0.58, 1450);
      kickLoop();
      var pLast = 0;
      function tick(now) {
        if (!st || g0 !== gen || !slitherFx) { slitherFx = null; return; }
        if (st.paused) { if (pLast) slitherFx.t0 += now - pLast; pLast = now; window.requestAnimationFrame(tick); return; }
        if (pLast) { slitherFx.t0 += now - pLast; pLast = 0; }
        var el = (now - slitherFx.t0) * api.speed();
        for (i = 0; i < movedPairs.length; i++) {
          var pr = movedPairs[i], pu = (el - i * stg) / gDur;
          if (pu >= 0 && !started[i]) {
            started[i] = 1;
            var oc = cellCenter(pr.ok, size);
            addRing(oc.x, oc.y, snCol(pr.si), cw * 1.3, 480);
            playSfx("snake"); vibrate([18, 22, 24]);
          }
          if (pu >= 1 && !landed[i]) {
            landed[i] = 1;
            var nc = cellCenter(pr.nk, size);
            addRing(nc.x, nc.y, "#fca5a5", cw * 1.25, 520);
            spawnBurst(nc.x, nc.y, [snCol(pr.si), "#fde047", "#ffffff"], 12, { sp: 0.7, spr: 2.0, g: 0.03, sz: 1.6, szr: 1.4, d: 0.05 });
          }
          if (!REDUCE_SL && !lowFx && pu > 0 && pu < 1 && now - lastDust > 75) {
            var of0 = cellCenter(pr.ok, size), nf0 = cellCenter(pr.nk, size), eu = easeIO(pu);
            spawnBurst(of0.x + (nf0.x - of0.x) * eu, of0.y + (nf0.y - of0.y) * eu, [snCol(pr.si), "#fde047"], 2, { sp: 0.25, spr: 0.9, g: 0.02, sz: 1.5, szr: 1.3, d: 0.055 });
          }
        }
        if (now - lastDust > 75) lastDust = now;
        if (el < totalDur) { window.requestAnimationFrame(tick); return; }
        slitherFx = null;
        setSnakeMap(newSnakes);
        drawFrame();
        if (onDone) onDone();
      }
      window.requestAnimationFrame(tick);
    }

    function pushOnlineState(nextTurn, winnerIdx, msg, shiftedSnakes, egMeta) {
      if (!rm || !st) return;
      var positions = st.players.map(function (p) { return p.pos; });
      var up = {
        "sl.positions": positions,
        "sl.turn": nextTurn,
        "sl.dice": st.dice,
        "sl.rollId": st.rollId,
        "sl.turnCount": st.turnCount || 0,
        "sl.shiftsDone": st.shiftsDone || 0,
        "sl.egStage": st.egStage || 0,
        "sl.msg": msg
      };
      if (shiftedSnakes) {
        up["sl.snakes"] = shiftedSnakes;
        up["sl.shiftId"] = st.shiftId || Date.now();
        up["sl.egMoved"] = (egMeta && egMeta.moved) ? egMeta.moved : null;
        up["sl.egLabel"] = (egMeta && egMeta.label) ? egMeta.label : "";
      }
      if (winnerIdx >= 0) { up.status = "finished"; up["sl.winner"] = winnerIdx; }
      rm.F.updateDoc(rm.ref, up).catch(function () { });
    }

    /* a remote player's move: dice roll, then walk. Moves that arrive while one is still playing are queued (rm.pending) */
    function playRemoteMove(mv) {
      var a = mv.by, pl = st && st.players[a];
      if (!pl || !rm || pl.uid === rm.uid) return;
      st.turn = a; st.busy = true; st.dice = mv.val; pl.lastDice = mv.val;
      var rms = Math.round(api.dur(1000));
      dieVisual(a, mv.val, rms); updateHUD(); playSfx("dice");
      later(function () { executeMove(a, mv.val, false); }, rms + 80);
    }

    function slFinShow() { if (!st || !host || view !== "game") return; st.finPanel = true; var w = q(".bg-cv-wrap", host); if (w && !q(".lx-fin", w)) w.appendChild(finPanel("sl", st)); }
    function slFinContinue() {
      if (!st || !st.order || !st.order.length) return;
      var w = q(".lx-fin", host); if (w) w.remove();
      var nb = q(".lx-nudge-bar", host); if (nb) nb.remove();
      var pl = st.order[st.order.length - 1]; st.finPanel = false; st.winner = null; st.busy = false; st.bonusAuto = false; st.force = 0; st.nudgeArmed = false; st.pendingNudge = null;
      st.turn = finNext(st, st.players.indexOf(pl)); setMsg(turnTxt(st.players[st.turn].name));
      slSaveGame(); updateHUD(); drawFrame(); kickLoop(); maybeBot();
    }
    function slFinEnd() { if (!st) return; st.finPanel = false; slNudge(-1); view = "result"; render(); }

    var slPilotT = 0;
    function slIsLocal() {
      if (rm || (st && st.showcase)) return false;
      if (st) return st.players.filter(function (p) { return !p.bot; }).length >= 2;
      return cfg.mode === "local";
    }
    function slIsPilot() {
      if (!st) return false;
      if (slIsLocal()) return !!(st.players[st.turn] && st.players[st.turn].pilot);
      return !!(autoModeNow() === "pilot" || st.afkPilot);
    }
    function slLandingTile(pos, d) {
      var raw = pos + d, fr = (st && st.finishRule) || "exact";
      if (raw <= curMax) return raw;
      if (fr === "bounce") return Math.max(1, curMax - (raw - curMax));
      if (fr === "relaxed") return curMax;
      return pos;
    }
    function slSnakeWithShield(pl) {
      if (rm || !pl || !pl.cards || !(pl.cards.shield > 0) || pl.shield > 0) return false;
      for (var d = 1; d <= 6; d++) {
        var dest = slLandingTile(pl.pos, d);
        if (dest !== pl.pos && SNAKES[dest]) return true;
      }
      return false;
    }
    var slTimer = makeTurnTimer({
      getCard: function (i) { return host ? q("#sl-chip-" + i, host) : null; },
      isPaused: function () {
        if (!rm && (document.hidden || (st && st.paused) || (root && root.querySelector(".ag-wrap.ag-peek-cz")))) return true;
        return !st || st.busy || !!st.winner || !!st.finPanel || !!st.pendingNudge;
      },
      onWarn: function () { playSfx("tick"); vibrate("tap"); },
      onExpire: function () {
        if (!st || st.busy || st.winner || !canRollNow() || slIsLocal()) return;
        st.afkCount = (st.afkCount || 0) + 1;
        var shT = sizeH || boardH(size);
        if (st.afkCount >= 2 && !st.afkPilot) {
          st.afkPilot = true;
          if (size) popText("🤖 AFK PILOT ON", size / 2, shT * 0.42, "#34d399", size * 0.06, 1300);
        } else if (size) {
          popText("⏱ AUTO ROLL!", size / 2, shT * 0.46, "#fde047", size * 0.056, 950);
        }
        rollDice("timeout");
      }
    });
    function slScheduleAuto() {
      clearTimeout(slPilotT); slPilotT = 0;
      if (!st || st.paused || st.busy || st.winner || st.finPanel || !canRollNow()) return;
      var pl = st.players[st.turn], local = slIsLocal(), pilot = slIsPilot();
      if (pilot) {
        if (!local && !st.afkPilot && slSnakeWithShield(pl)) {
          if (size && !st._shWarned) { st._shWarned = true; popText("🛡️ SNAKE AHEAD!", size / 2, (sizeH || boardH(size)) * 0.46, "#7dd3fc", size * 0.055, 1100); }
          setMsg("🛡️ Snake ahead! Arm Shield or tap dice");
          return;
        }
        slPilotT = later(function () { if (st && !st.busy && !st.winner && canRollNow() && slIsPilot()) rollDice("pilot"); }, api.dur(700));
      } else if (autoModeNow(local) === "smart" && st.bonusAuto) {
        st.bonusAuto = false;
        if (slSnakeWithShield(pl)) return;
        slPilotT = later(function () {
          if (st && !st.busy && !st.winner && canRollNow() && autoModeNow(slIsLocal()) === "smart") {
            if (size) popText("⚡ BONUS ROLL", size / 2, (sizeH || boardH(size)) * 0.46, "#fde047", size * 0.052, 800);
            rollDice("bonus");
          }
        }, api.dur(650));
      }
    }

    var SL_SAVE_KEY = "iti_sl_save_v1";
    function slSaveGame() {
      if (rm || !st || st.showcase || st.winner || view !== "game" || (st.busy && !st.pendingNudge)) return;
      var pnActor = st.pendingNudge ? st.pendingNudge.actor : -1;
      saveJsonLS(SL_SAVE_KEY, {
        mode: cfg.mode, tournKey: st.tournKey || "", diff: curDiff, sprint: curMax === 50, fog: !!st.fog, finishRule: st.finishRule || "exact", egSlither: !!st.egSlither, egStage: st.egStage || 0, mapTag: curMapTag || "", count: st.players.length,
        players: st.players.map(function (p, idx) {
          var c0 = p.cards ? { gold: p.cards.gold | 0, shield: p.cards.shield | 0, nudge: (p.cards.nudge | 0) + (idx === pnActor ? 1 : 0) } : { gold: 0, shield: 0, nudge: idx === pnActor ? 1 : 0 };
          return { bid: p.bid != null ? p.bid : null, name: p.name, color: p.color, piece: p.piece || "", avatar: p.avatar || "", pos: p.pos, bot: !!p.bot, shield: p.shield | 0, done: !!p.done, pilot: !!p.pilot, near: !!p.near, lastDice: p.lastDice || 1, cards: c0 };
        }),
        turn: st.turn, dice: st.dice, force: st.force || 0, nudgeArmed: pnActor >= 0 ? false : !!st.nudgeArmed,
        turnCount: st.turnCount || 0, shiftsDone: st.shiftsDone || 0, maxShifts: st.maxShifts || 0, shiftEvery: st.shiftEvery || 999,
        ladders: cloneSnakes(LADDERS), snakes: cloneSnakes(SNAKES), cratesOn: !!st.cratesOn, crates: (st.crates || []).slice(), stats: st.stats || [], t0: st.t0 || Date.now(),
        order: (st.order || []).map(function (p) { return st.players.indexOf(p); }).filter(function (i) { return i >= 0; }),
        msg: st.msg || "", savedAt: Date.now()
      });
    }
    function slClearSave() { saveJsonLS(SL_SAVE_KEY, null); }
    function slResumeHTML() {
      var sv = loadJsonLS(SL_SAVE_KEY);
      if (!sv || !sv.players || !sv.players.length) return "";
      var lead = Math.max.apply(null, sv.players.map(function (p) { return p.pos || 1; }));
      var dNm = (DIFFS[sv.diff] && DIFFS[sv.diff].name) || "Easy";
      return '<div class="lx-resume ag-glass lx-enter" style="margin-bottom:10px">' +
        '<div class="lx-res-info"><div class="lx-res-t">▶ Unfinished Match</div>' +
        '<div class="lx-res-s">' + (sv.tournKey || sv.mode === "tourn" ? "4P Cup" : (sv.mode === "local" ? "Pass & Play" : "vs Bots")) + ' · ' + sv.players.length + 'P · ' + dNm + ' · Best Sq ' + lead + '</div></div>' +
        '<button type="button" class="lx-res-go" data-sl="resume">Resume</button>' +
        '<button type="button" class="lx-res-x" data-sl="discard" aria-label="Discard saved match">✕</button></div>';
    }
    function slResumeMatch() {
      var sv = loadJsonLS(SL_SAVE_KEY);
      if (!sv || !sv.players || !sv.players.length) return;
      gen++; clearTimeout(diceT); clearTimeout(botT); slTimer.stop(); clearTimeout(slPilotT); rm = null; lookEnd();
      cfg.mode = sv.mode || "ai"; cfg.diff = DIFFS[sv.diff] ? sv.diff : "easy"; cfg.sprint = !!sv.sprint; cfg.fog = !!sv.fog; cfg.finishRule = sv.finishRule || "exact"; cfg.crates = !!sv.cratesOn; if (sv.egSlither != null && cfg.egSlither) cfg.egSlither[cfg.diff] = !!sv.egSlither; cfg.count = sv.players.length; sv.players.forEach(function (sp0, si0) { if (si0 < 4) { cfg.names[si0] = sp0.name || cfg.names[si0]; if (cfg.mode === "local") cfg.localBots[si0] = !!sp0.bot; } });
      applyLayout(cfg.diff, { sprint: !!sv.sprint, ladders: sv.ladders, snakes: sv.snakes, mapTag: sv.mapTag || "" });
      var pls = sv.players.map(function (p) {
        var c = p.cards || {};
        return { bid: p.bid != null ? p.bid : undefined, name: p.name, color: p.color, piece: p.piece || "", avatar: p.avatar || "", pos: p.pos || 1, bot: !!p.bot, anim: null, shield: p.shield | 0, done: !!p.done, pilot: !!p.pilot, near: !!p.near, lastDice: p.lastDice || 1, cards: { gold: c.gold | 0, shield: c.shield | 0, nudge: c.nudge | 0 } };
      });
      var ord = (sv.order || []).map(function (i) { return pls[i]; }).filter(Boolean);
      st = {
        players: pls, tournKey: sv.tournKey || "", fog: !!sv.fog, finishRule: sv.finishRule || "exact", egSlither: !!sv.egSlither, egStage: sv.egStage || 0, stats: sv.stats || [], t0: sv.t0 || Date.now(), force: sv.force || 0, nudgeArmed: !!sv.nudgeArmed,
        turn: Math.min(sv.turn || 0, pls.length - 1), dice: sv.dice || 6, rollId: 0,
        turnCount: sv.turnCount || 0, shiftsDone: sv.shiftsDone || 0, maxShifts: sv.maxShifts || 0, shiftEvery: sv.shiftEvery || calcShiftEvery(curDiff, pls.length),
        shiftId: 0, cratesOn: !!sv.cratesOn, crates: Array.isArray(sv.crates) ? sv.crates.slice() : [], busy: false, winner: null, intro: true, order: ord, msg: sv.msg || turnTxt(pls[sv.turn || 0].name)
      };
      if (st.players[st.turn] && st.players[st.turn].done) { st.turn = finNext(st, st.turn); st.msg = turnTxt(st.players[st.turn].name); }
      preloadPlayerPieces(pls); preloadPlayerAvatars(pls); particles = []; view = "game"; render();
    }

    function applyOnlineFinish(d) {
      if (!d || !d.sl) return;
      if (!st) {
        var fcols = slColors();
        st = { players: d.sl.order.map(function (u, idx) {
          return { uid: u, name: (d.players[u] && d.players[u].name) || "Player " + (idx + 1), color: fcols[idx], piece: (d.players[u] && d.players[u].piece) || "", avatar: (d.players[u] && d.players[u].avatar) || "", pos: 1, bot: false, anim: null };
        }), turn: 0, dice: d.sl.dice || 6, rollId: d.sl.rollId || 0, busy: false, winner: null, msg: "" };
      }
      var wIdx = d.sl.winner != null ? d.sl.winner : 0;
      st.players.forEach(function (p, i) { if (d.sl.positions[i]) p.pos = d.sl.positions[i]; });
      st.winner = st.players[wIdx] || st.players[0];
      st.busy = false;
      view = "result"; render();
    }
    function continueAfterTurn() {
      if (!st || st.winner) return;
      st.busy = false;
      if (rm && rm.pendingFinish) {
        var pf0 = rm.pendingFinish; rm.pendingFinish = null;
        applyOnlineFinish(pf0);
        return;
      }
      slSaveGame();
      updateHUD();
      if (!rm) maybeBot();
      else if (rm.pendingShift) {
        var ps0 = rm.pendingShift; rm.pendingShift = null;
        st.busy = true; updateHUD();
        if (ps0.moved && ps0.moved.length) animateStaggeredSlither(ps0.snakes, ps0.moved, ps0.label, continueAfterTurn);
        else animateSlitherShift(ps0.snakes || ps0, continueAfterTurn);
      } else if (rm.pending && rm.pending.length) {
        var nmv = rm.pending.shift(); playRemoteMove(nmv);
      }
    }

    function finishTurn(rolledSix, isActor, bonusSrc) {
      if (!st || st.winner) return;
      st._shWarned = false;
      st.bonusAuto = !!(rolledSix && (!rm || isActor));
      var nextTurn = rolledSix ? st.turn : finNext(st, st.turn);
      if (!rolledSix) {
        st.turnCount = (st.turnCount || 0) + 1;
        if (!rm && st.cratesOn && st.crates && st.crates.length < 3 && st.turnCount % 5 === 0) {
          var beforeL = st.crates.length;
          st.crates = slSpawnCrates(st.crates, st.players, Math.min(3, beforeL + 1));
          if (st.crates.length > beforeL && size) {
            var ncPt = cellCenter(st.crates[st.crates.length - 1], size);
            addRing(ncPt.x, ncPt.y, "#c084fc", ncPt.cw * 1.4, 560);
          }
        }
      }
      /* Staggered Endgame Slither milestones: 75 (1), 85 (2), 95 (2-3) or Sprint 36 / 42 / 46 */
      if (st.egSlither && (!rm || isActor)) {
        var ths = egThresholds(), curStg = st.egStage || 0, maxP = 1, ei;
        for (ei = 0; ei < st.players.length; ei++) if (!st.players[ei].done && st.players[ei].pos > maxP) maxP = st.players[ei].pos;
        var hitStg = curStg;
        for (ei = curStg; ei < ths.length; ei++) if (maxP >= ths[ei]) hitStg = ei + 1;
        if (hitStg > curStg) {
          var mvCnt = hitStg === 1 ? 1 : (hitStg === 2 ? 2 : Math.min(snakeKeys.length, Math.random() < 0.5 ? 2 : 3));
          var egRes = buildEndgameSlither(SNAKES, mvCnt, st.players);
          st.egStage = hitStg;
          if (egRes && egRes.moved.length) {
            st.busy = true;
            st.shiftId = Date.now();
            var thHit = ths[hitStg - 1];
            var egLbl = "🐍 " + thHit + "+ ENDGAME SLITHER! (" + egRes.moved.length + ")";
            var egMsg = "🐍 " + egRes.moved.length + " snake" + (egRes.moved.length > 1 ? "s" : "") + " slithered at " + thHit + "+! " + turnTxt(st.players[nextTurn].name);
            st.turn = nextTurn;
            setMsg(egMsg);
            if (rm && isActor) pushOnlineState(nextTurn, -1, egMsg, egRes.next, { moved: egRes.moved, label: egLbl });
            updateHUD();
            animateStaggeredSlither(egRes.next, egRes.moved, egLbl, continueAfterTurn);
            return;
          }
        }
      }
      var shouldShift = !rolledSix && (!rm || isActor) && st.maxShifts > 0 && st.shiftsDone < st.maxShifts && st.turnCount > 0 && (st.turnCount % st.shiftEvery === 0);
      if (shouldShift) {
        st.busy = true;
        st.shiftsDone++;
        st.shiftId = Date.now();
        var nextSnakes = buildShiftedSnakes(curDiff, SNAKES, st.players);
        var sMsg = "🐍 Snakes slithered! " + turnTxt(st.players[nextTurn].name);
        st.turn = nextTurn;
        setMsg(sMsg);
        if (rm && isActor) pushOnlineState(nextTurn, -1, sMsg, nextSnakes);
        updateHUD();
        animateSlitherShift(nextSnakes, continueAfterTurn);
        return;
      }
      var msg = rolledSix ? (bonusSrc === "crate" ? (st.players[st.turn].name + " gets a bonus roll!") : (st.players[st.turn].name + " rolled 6! Roll again")) : turnTxt(st.players[nextTurn].name);
      if (!rolledSix && isStirring()) msg += " · ⚠️ Snakes stirring!";
      var prevTurn = st.turn;
      st.turn = nextTurn;
      setMsg(msg);
      if (!rolledSix && slIsLocal() && prevTurn !== nextTurn && st.players[nextTurn] && !st.players[nextTurn].bot && !st.players[nextTurn].pilot) {
        showHandoffBanner(q(".bg-cv-wrap", host), st.players[nextTurn].name, st.players[nextTurn].color);
      }
      if (rm && isActor) pushOnlineState(nextTurn, -1, msg);
      continueAfterTurn();
    }

    /* ---------- S&L Power Cards & Career Stats ---------- */
    var SL_LIFE_KEY = "iti_sl_life_v1";
    var SL_TITLES = ["Explorer", "Climber", "Pathfinder", "Snake Charmer", "Summit Master", "Apex Legend"];
    function slStat(i) {
      if (!st.stats) st.stats = [];
      if (!st.t0) st.t0 = Date.now();
      return st.stats[i] || (st.stats[i] = { ladders: 0, snakes: 0, blocked: 0, six: 0, moves: 0 });
    }
    function slLifeLoad() {
      var o = {}; try { o = JSON.parse(localStorage.getItem(SL_LIFE_KEY) || "{}") || {}; } catch (e) { }
      return { games: o.games | 0, wins: o.wins | 0, ladders: o.ladders | 0, snakes: o.snakes | 0, blocked: o.blocked | 0, six: o.six | 0, streak: o.streak | 0, best: o.best | 0, xp: o.xp | 0 };
    }
    function slLvlOf(xp) { return Math.floor(Math.sqrt(xp / 55)) + 1; }
    function slBadges(L) {
      var b = [];
      if (L.games >= 5) b.push("🎮 Regular");
      if (L.wins >= 1) b.push("🏆 First Summit");
      if (L.wins >= 5) b.push("👑 Summit King");
      if (L.best >= 3) b.push("🔥 Win Streak");
      if (L.ladders >= 15) b.push("🪜 Ladder Master");
      if (L.blocked >= 5) b.push("🛡️ Snake Tamer");
      if (L.six >= 20) b.push("🎲 Lucky Six");
      return b;
    }
    function slProfileHTML() {
      var L = slLifeLoad(), lv = slLvlOf(L.xp), a = 55 * (lv - 1) * (lv - 1), b = 55 * lv * lv;
      var pc = Math.max(0, Math.min(100, Math.round((L.xp - a) / (b - a) * 100)));
      var bd = slBadges(L);
      return '<div class="ag-glass lx-card lx-enter" style="animation-delay:.04s;margin-bottom:10px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:13px;font-weight:800"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">⭐ Level ' + lv + ' · ' + SL_TITLES[Math.min(SL_TITLES.length - 1, lv - 1)] + '</span><span style="display:flex;align-items:center;gap:6px;flex:none"><span style="opacity:.72;font-size:11px">' + L.xp + ' XP · ' + L.wins + 'W/' + L.games + 'G</span><button type="button" class="lx-lb-btn" data-sl="lb">🏆 Ranks</button><button type="button" class="lx-hist-btn" data-sl="history">' + uiIco("pc_history", "📜") + 'History</button></span></div>' +
        '<div style="height:7px;border-radius:9px;background:rgba(148,163,184,.25);margin-top:5px;overflow:hidden"><i style="display:block;height:100%;width:' + pc + '%;background:linear-gradient(90deg,#22c55e,#fbbf24)"></i></div>' +
        (bd.length ? '<div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:4px">' + bd.slice(0, 4).map(function (x) { return '<span style="font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:99px;background:var(--ag-on);border:1px solid var(--ag-onb)">' + x + '</span>'; }).join("") + '</div>' : '') +
        '</div>';
    }
    function slResultExtras(ranked) {
      var me = st.showcase ? -1 : (rm ? (rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; })) : (cfg.mode === "ai" ? 0 : (st.players.filter(function (p) { return !p.bot; }).length === 1 ? st.players.findIndex(function (p) { return !p.bot; }) : -1)));
      var life = slLifeLoad(), fresh = [];
      if (me >= 0 && !st.rec) {
        st.rec = 1;
        var before = slBadges(life), s = slStat(me), won = ranked[0] === st.players[me];
        life.games++; life.ladders += s.ladders; life.snakes += s.snakes; life.blocked += s.blocked; life.six += s.six;
        if (won) { life.wins++; life.streak++; life.best = Math.max(life.best, life.streak); } else life.streak = 0;
        var mult = curDiff === "hard" ? 1.5 : (curDiff === "medium" ? 1.2 : 1);
        var gain = Math.round((20 + (won ? 50 : 0) + s.ladders * 6 + s.blocked * 10 + s.six * 2) * mult);
        var lv0 = slLvlOf(life.xp);
        life.xp += gain; st.xpGain = gain; st.lvUp = slLvlOf(life.xp) > lv0;
        if (st.lvUp) { playSfx("levelup"); vibrate("levelup"); }
        try { localStorage.setItem(SL_LIFE_KEY, JSON.stringify(life)); } catch (e) { }
        recordWeeklyLb("snakes", won, gain, st.players[me].name);
        st.fresh = slBadges(life).filter(function (x) { return before.indexOf(x) < 0; });
      }
      fresh = st.fresh || [];
      var secs = Math.round((Date.now() - (st.t0 || Date.now())) / 1000);
      if (!st._histRec && !st.showcase && ranked[0]) {
        st._histRec = 1;
        var wIdxH = st.players.indexOf(ranked[0]), ws = wIdxH >= 0 ? slStat(wIdxH) : { ladders: 0, snakes: 0, blocked: 0 };
        recordHistory({ game: "snakes", at: Date.now(), mode: rm ? "online" : cfg.mode, winner: ranked[0].name, winnerCol: ranked[0].color, players: st.players.length, diff: DIFFS[curDiff] ? DIFFS[curDiff].name : curDiff, dur: secs, meta: "🪜 " + ws.ladders + " · 🐍 " + ws.snakes + (ws.blocked ? " · 🛡️ " + ws.blocked : "") });
      }
      var box = 'border-radius:14px;background:var(--ag-bg2);border:1px solid var(--ag-bd);padding:10px 12px;margin-top:8px;text-align:left;font-size:12px;font-weight:700';
      var h = '<div style="' + box + '"><div style="display:flex;justify-content:space-between;font-weight:800;margin-bottom:5px"><span>📊 Match Stats</span><span style="opacity:.75">⏱ ' + Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2) + '</span></div>';
      st.players.forEach(function (p, i) {
        var s = slStat(i);
        h += '<div style="display:flex;justify-content:space-between;gap:6px;padding:2px 0"><span style="color:' + p.color + ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap">● ' + esc(p.name) + '</span><span style="flex:none">🪜 ' + s.ladders + ' &nbsp;🐍 ' + s.snakes + (s.blocked ? ' &nbsp;🛡️ ' + s.blocked : '') + ' &nbsp;🎲 ' + s.six + '</span></div>';
      });
      h += '</div>';
      if (me >= 0) {
        var lv = slLvlOf(life.xp), a = 55 * (lv - 1) * (lv - 1), b = 55 * lv * lv, pc = Math.max(0, Math.min(100, Math.round((life.xp - a) / (b - a) * 100)));
        h += '<div style="' + box + '"><div style="display:flex;justify-content:space-between;font-weight:800;margin-bottom:5px"><span>⭐ Lv ' + lv + ' · ' + SL_TITLES[Math.min(SL_TITLES.length - 1, lv - 1)] + '</span><span style="color:var(--ag-ac)">' + (st.xpGain ? '+' + st.xpGain + ' XP' : '') + (st.lvUp ? ' · LEVEL UP! 🎉' : '') + '</span></div>' +
          '<div style="height:6px;border-radius:9px;background:rgba(148,163,184,.25);margin-bottom:8px;overflow:hidden"><i style="display:block;height:100%;width:' + pc + '%;background:linear-gradient(90deg,#22c55e,#fbbf24)"></i></div>' +
          '<div style="display:grid;grid-template-columns:repeat(4,1fr);text-align:center;gap:4px">' +
          [["Games", life.games], ["Wins", life.wins], ["Ladders", life.ladders], ["Blocked", life.blocked]].map(function (x) { return '<div><div style="font-size:16px;font-weight:900">' + x[1] + '</div><div style="opacity:.7;font-size:10px">' + x[0] + '</div></div>'; }).join("") + '</div>';
        var bd = slBadges(life);
        if (bd.length) h += '<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:5px">' + bd.map(function (x) { return '<span style="padding:3px 8px;border-radius:99px;font-size:11px;background:' + (fresh.indexOf(x) >= 0 ? '#f59e0b;color:#111' : 'var(--ag-on)') + '">' + x + (fresh.indexOf(x) >= 0 ? ' NEW!' : '') + '</span>'; }).join("") + '</div>';
        h += '</div>';
      }
      return h;
    }
    function slGiveCard(pl, posCell) {
      if (rm || !powerCardsOn()) return false;
      var c = pl.cards || (pl.cards = { gold: 0, shield: 0, nudge: 0 });
      if ((c.gold | 0) + (c.shield | 0) + (c.nudge | 0) >= 5) return false;
      var r = Math.random(), k = r < 0.35 ? "gold" : (r < 0.7 ? "shield" : "nudge");
      c[k] = (c[k] | 0) + 1; playSfx("card"); vibrate("card");
      if (posCell && size) {
        var pt = cellCenter(posCell, size);
        var txt = k === "gold" ? "🎴 +1 LUCKY 6!" : (k === "shield" ? "🎴 +1 SHIELD!" : "🎴 +1 ±1 NUDGE!");
        var col = k === "gold" ? "#fde047" : (k === "shield" ? "#7dd3fc" : "#c4b5fd");
        popText(txt, pt.x, pt.y - pt.cw * 0.85, col, pt.cw * 0.46, 1150);
      }
      return true;
    }
    function slUseCard(k, pl) {
      if (!st || rm || !powerCardsOn() || st.paused || st.winner || st.busy) return false;
      pl = pl || st.players[st.turn];
      var c = pl.cards; if (!c || !(c[k] > 0)) return false;
      var pt = cellCenter(pl.pos, size);
      if (k === "gold") {
        if (st.force) return false;
        st.force = 6; c.gold--;
        playSfx("gold"); vibrate("gold");
        addRing(pt.x, pt.y, "#fde047", pt.cw * 1.7, 560);
        spawnBurst(pt.x, pt.y, ["#fbbf24", "#fde047", "#ffffff"], 18, {});
        var shC0 = sizeH || boardH(size);
        popText("✨ LUCKY 6 ARMED!", size / 2, shC0 * 0.46, "#fde047", pt.cw * 0.54, 1050);
        setMsg("✨ " + pl.name + " armed Lucky 6!");
      } else if (k === "nudge") {
        if (st.nudgeArmed) return false;
        st.nudgeArmed = true; c.nudge--;
        playSfx("card"); vibrate("card");
        addRing(pt.x, pt.y, "#a855f7", pt.cw * 1.7, 560);
        spawnBurst(pt.x, pt.y, ["#c084fc", "#e879f9", "#ffffff"], 18, {});
        popText("🧲 ±1 NUDGE ARMED!", size / 2, (sizeH || boardH(size)) * 0.46, "#d8b4fe", pt.cw * 0.54, 1050);
        setMsg("🧲 " + pl.name + " armed ±1 Nudge — roll now!");
      } else {
        if (pl.shield > 0) return false;
        pl.shield = 1; c.shield--;
        playSfx("shield"); vibrate("shield");
        addRing(pt.x, pt.y, "#38bdf8", pt.cw * 1.7, 560);
        spawnBurst(pt.x, pt.y, ["#38bdf8", "#7dd3fc", "#ffffff"], 18, {});
        popText("🛡️ SNAKE SHIELD UP!", size / 2, (sizeH || boardH(size)) * 0.46, "#7dd3fc", pt.cw * 0.54, 1050);
        setMsg("🛡️ " + pl.name + " raised a Snake Shield!");
      }
      slSaveGame(); updateHUD(); kickLoop();
      return true;
    }
    function slBotCards(pl) {
      if (!powerCardsOn()) return;
      var c = pl.cards; if (!c) return;
      var snakeAhead = false, d;
      for (d = 1; d <= 6; d++) {
        var ld0 = slLandingTile(pl.pos, d);
        if (ld0 !== pl.pos && SNAKES[ld0]) snakeAhead = true;
      }
      if (c.shield > 0 && !(pl.shield > 0) && snakeAhead) slUseCard("shield", pl);
      if (c.gold > 0 && !st.force && (pl.pos + 6 <= curMax || st.finishRule === "relaxed") && !SNAKES[Math.min(curMax, pl.pos + 6)]) slUseCard("gold", pl);
    }
    function slShowNudge(actor, rawVal) {
      var pl = st && st.players[actor], wrap = host && q(".bg-cv-wrap", host);
      if (!pl || !wrap) { executeMove(actor, rawVal, true); return; }
      st.pendingNudge = { actor: actor, val: rawVal };
      var old = wrap.querySelector(".lx-nudge-bar"); if (old) old.remove();
      var fRuleN = (st && st.finishRule) || "exact";
      var isFogSq = function (sq0) { return !!(st && st.fog && !st.winner && Math.floor((sq0 - 1) / 10) > Math.floor(fogRow + 0.45)); };
      var tileTag = function (sq0) {
        if (isFogSq(sq0)) return " 🌫️";
        if (LADDERS[sq0]) return " 🪜";
        if (SNAKES[sq0]) return " 🐍";
        if (st && st.crates && st.crates.indexOf(sq0) >= 0) return " 🎁";
        return "";
      };
      var tagFor = function (v) {
        var dest = pl.pos + v;
        if (dest === curMax || (dest > curMax && fRuleN === "relaxed")) return " 🏆";
        if (dest > curMax) {
          if (fRuleN === "bounce") {
            var bd = Math.max(1, curMax - (dest - curMax));
            return " ↩️" + tileTag(bd).trim();
          }
          return " ⛔";
        }
        return tileTag(dest);
      };
      var el = document.createElement("div"); el.className = "lx-nudge-bar";
      el.innerHTML = '<div class="lx-nb-t">' + uiIco("pc_nudge", "🧲") + 'Nudge roll <b>' + rawVal + '</b></div><div class="lx-nb-r">' +
        (rawVal > 1 ? '<button type="button" class="lx-nb-b" data-sl="nudgepick" data-k="' + (rawVal - 1) + '">' + (rawVal - 1) + ' <small>(-1)' + tagFor(rawVal - 1) + '</small></button>' : '') +
        '<button type="button" class="lx-nb-b keep" data-sl="nudgepick" data-k="keep">Keep ' + rawVal + '<small>' + tagFor(rawVal) + '</small></button>' +
        (rawVal < 6 ? '<button type="button" class="lx-nb-b" data-sl="nudgepick" data-k="' + (rawVal + 1) + '">' + (rawVal + 1) + ' <small>(+1)' + tagFor(rawVal + 1) + '</small></button>' : '') +
        '</div>';
      wrap.appendChild(el);
      setMsg("🧲 Choose -1, Keep, or +1!");
      updateHUD();
    }
    function slResolveNudge(choice) {
      if (!st || st.paused || !st.pendingNudge) return;
      var pn = st.pendingNudge; st.pendingNudge = null;
      var old = host && q(".lx-nudge-bar", host); if (old) old.remove();
      var pl = st.players[pn.actor], val = pn.val;
      if (choice === "keep") {
        if (pl && pl.cards) pl.cards.nudge = (pl.cards.nudge | 0) + 1;
        playSfx("click");
      } else {
        val = Math.max(1, Math.min(6, +choice || pn.val));
        st.dice = val; if (pl) pl.lastDice = val;
        var K = dkit(); if (K) K.set(q("#sl-cube-" + pn.actor, host), slRot(pn.actor), val, false);
        playSfx("gold"); vibrate("card");
        if (size) popText("🧲 NUDGED → " + val + "!", size / 2, (sizeH || boardH(size)) * 0.45, "#d8b4fe", size * 0.056, 950);
      }
      updateHUD();
      executeMove(pn.actor, val, true);
    }
    function slPcIco(f, emo) { return '<img class="lx-pci" src="assets/' + f + '.png" alt="' + emo + '" draggable="false" onerror="this.outerHTML=\'' + emo + '\'">'; }
    function slHumanIdx() {
      if (!st || st.showcase) return -1;
      if (rm) return rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
      for (var i = 0; i < st.players.length; i++) if (!st.players[i].bot) return i;
      return -1;
    }
    function slSingleHumanIdx() {
      if (!st || st.showcase) return -1;
      if (rm) return rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
      var found = -1;
      for (var i = 0; i < st.players.length; i++) {
        if (!st.players[i].bot) { if (found >= 0) return -1; found = i; }
      }
      return found;
    }
    function slPlayerFootHTML(idx) {
      if (!st || !st.players[idx]) return "";
      var p = st.players[idx], local = slIsLocal(), isMe = idx === slSingleHumanIdx();
      var statH = "";
      if (local && !p.bot && !st.winner && !p.done) {
        statH += seatPilotBtnHTML("sl", idx, !!p.pilot);
      } else if (!local && isMe && !st.winner && slIsPilot()) {
        statH += '<button type="button" class="lx-pbtn on" data-sl="imback" title="Tap to take back manual control"><i class="lx-pdot"></i>' + (st.afkPilot ? "AFK Pilot" : "Pilot") + ' · I\'m Back</button>';
      }
      if (!st.winner && !p.done && st.finishRule !== "relaxed" && p.pos >= curMax - 6 && p.pos < curMax) {
        statH += '<span class="lx-need">' + (st.finishRule === "bounce" ? '↩️ ' : '🎯 ') + 'Need ' + (curMax - p.pos) + '</span>';
      }
      if (!rm && powerCardsOn() && p.bot && !st.winner) {
        if (p.shield > 0) statH += '<span class="lx-buff sh">' + slPcIco("pc_shield", "🛡️") + 'ON</span>';
        if (idx === st.turn && st.force) statH += '<span class="lx-buff gd">' + slPcIco("pc_gold", "✨") + '6</span>';
      }
      var cardsH = "";
      if (!rm && powerCardsOn() && !p.bot && !p.done) {
        var c = p.cards || { gold: 0, shield: 0, nudge: 0 };
        var live = idx === st.turn && !st.busy && !st.winner;
        var gOn = idx === st.turn && !!st.force, sOn = p.shield > 0, nOn = idx === st.turn && !!st.nudgeArmed;
        var chip = function (k, ic, lab, n, on, tip) {
          var act = n > 0 && live && !on;
          return '<button type="button" data-sl="card" data-k="' + k + '" data-p="' + idx + '" title="' + tip + '" class="lx-pcd ' + k + (on ? " on" : "") + (act ? " live" : (n > 0 && !on ? " has" : "")) + (n < 1 && !on ? " zero" : "") + '"' + (act ? "" : " disabled") + '>' + ic + '<b>' + lab + '</b></button>';
        };
        cardsH = '<div class="lx-pcards">' +
          chip("gold", slPcIco("pc_gold", "✨"), gOn ? "6 ON" : "6×" + (c.gold | 0), c.gold | 0, gOn, "Lucky 6: next roll is a 6") +
          chip("shield", slPcIco("pc_shield", "🛡️"), sOn ? "ON" : "×" + (c.shield | 0), c.shield | 0, sOn, "Snake Shield: blocks your next snake bite") +
          chip("nudge", slPcIco("pc_nudge", "🧲"), nOn ? "±1 ON" : "±1×" + (c.nudge | 0), c.nudge | 0, nOn, "±1 Nudge: shift your next dice roll by +1 or -1") +
          '</div>';
      }
      return (statH ? '<div class="lx-pstat">' + statH + '</div>' : '') + cardsH;
    }

    function executeMove(pIdx, val, isActor) {
      var pl = st.players[pIdx], fRule = st.finishRule || "exact", rawTarget = pl.pos + val, rolledSix = val === 6, cm = camModeNow(); st._sixRoll = rolledSix;
      var target = (rawTarget > curMax && fRule === "relaxed") ? curMax : rawTarget;
      var isBig = val >= 4, isBounce = rawTarget > curMax && fRule !== "relaxed", isWin = target === curMax;
      st._camZoom = cm === "all" || (cm === "big" && (isBig || isBounce || isWin)) || (cm === "special" && (isBounce || isWin));
      st._camScale = (isBounce || isWin) ? 1.42 : (val === 6 ? 1.38 : 1.32);
      slStat(pIdx).moves++; if (rolledSix) slStat(pIdx).six++;
      if (rolledSix) { playSfx("six"); var sc6 = cellCenter(pl.pos, size); popText("SIX! 🔥", sc6.x, sc6.y - sc6.cw * 0.7, "#fde047", sc6.cw * 0.5, 900); addRing(sc6.x, sc6.y, "#fde047", sc6.cw * 1.5, 520); }
      if (rawTarget > curMax && fRule === "exact") {
        var need = curMax - pl.pos, g0 = gen, p0 = cellCenter(pl.pos, size), p100 = cellCenter(curMax, size), cw0 = p100.cw, t0 = performance.now(), hit = false, pLast = 0;
        setMsg("Need exact " + need + " to finish!");
        function bTick(now) {
          if (!st || g0 !== gen) return;
          if (st.paused) { if (pLast) t0 += now - pLast; pLast = now; window.requestAnimationFrame(bTick); return; }
          if (pLast) { t0 += now - pLast; pLast = 0; }
          var u = Math.min(1, (now - t0) * api.speed() / 780);
          var f = u < 0.45 ? easeIO(u / 0.45) : 1 - easeIO((u - 0.45) / 0.55);
          if (!hit && u >= 0.45) {
            hit = true; playSfx("shield"); vibrate("miss");
            addRing(p100.x, p100.y, "#fde047", cw0 * 1.95, 540);
            addRing(p100.x, p100.y, "#ffffff", cw0 * 1.25, 380);
            spawnBurst(p100.x, p100.y, ["#fde047", "#ffffff", "#fb923c"], 20, { sp: 1.5, spr: 3.4, g: 0.05 });
            popText("NEED " + need + "!", p100.x, p100.y - cw0 * 0.58, "#fde047", cw0 * 0.52, 950);
          }
          pl.anim = { x: p0.x + (p100.x - p0.x) * f, y: p0.y + (p100.y - p0.y) * f - Math.sin(u * Math.PI) * cw0 * 0.42, s: 1 + 0.08 * Math.sin(u * Math.PI), sq: hit && u < 0.62 ? 0.22 : 0 };
          if (u < 1) window.requestAnimationFrame(bTick);
          else { pl.anim = null; finishTurn(rolledSix, isActor); }
        }
        window.requestAnimationFrame(bTick);
        return;
      }
      var path = [], s;
      if (rawTarget > curMax && fRule === "bounce") {
        var excess = rawTarget - curMax, rebDest = Math.max(1, curMax - excess);
        for (s = pl.pos + 1; s <= curMax; s++) path.push(s);
        for (s = curMax - 1; s >= rebDest; s--) path.push(s);
        var pTop = cellCenter(curMax, size);
        popText("↩️ BOUNCE BACK!", pTop.x, pTop.y - pTop.cw * 0.55, "#fbbf24", pTop.cw * 0.5, 1100);
        setMsg(pl.name + " bounced back to Sq " + rebDest + "!");
      } else {
        for (s = pl.pos + 1; s <= target; s++) path.push(s);
      }
      var nearMark = curMax - (curMax === 50 ? 8 : 10);
      animatePath(pl, path, function () {
        updateHUD();
        if (pl.pos >= nearMark && pl.pos < curMax && !pl.near) { pl.near = true; var nc = cellCenter(pl.pos, size); popText("ALMOST THERE!", nc.x, nc.y - nc.cw * 0.7, "#bbf7d0", nc.cw * 0.42, 1100); addRing(nc.x, nc.y, "#4ade80", nc.cw * 1.6, 600); }
        if (pl.pos === curMax) {
          var p100c = cellCenter(curMax, size);
          slCamFocus(p100c.x, p100c.y, 1.36, 1450);
          st.winner = pl; st.busy = false; if (!rm) slClearSave();
          playSfx("win");
          celebrate(pl);
          vibrate([40, 40, 80]);
          if (rm && isActor) pushOnlineState(st.turn, pIdx, pl.name + " wins!");
          if (!rm && !st.showcase && st.players.length >= 3 && finRecord(st, pl)) { updateHUD(); later(slFinShow, api.dur(2600)); return; }   /* offer: keep playing for the next places */
          later(function () { view = "result"; render(); }, 5500);
          return;
        }
        if (LADDERS[pl.pos]) {
          var up = LADDERS[pl.pos];
          st._camZoom = camModeNow() !== "off"; st._camScale = 1.44;
          slStat(pIdx).ladders++;
          setMsg(pl.name + " climbed ladder to " + up + "!");
          animateJump(pl, up, true, function () { slGiveCard(pl, up); updateHUD(); finishTurn(rolledSix, isActor); });
        } else if (SNAKES[pl.pos]) {
          if (pl.shield > 0) {
            pl.shield = 0; slStat(pIdx).blocked++;
            var sc = cellCenter(pl.pos, size);
            slCamFocus(sc.x, sc.y, 1.46, 950);
            playSfx("shield"); vibrate("shield");
            flashBoard("56,189,248", 0.36, 560);
            addRing(sc.x, sc.y, "#38bdf8", sc.cw * 1.9, 600);
            addRing(sc.x, sc.y, "#ffffff", sc.cw * 1.2, 420);
            spawnBurst(sc.x, sc.y, ["#38bdf8", "#7dd3fc", "#ffffff"], 26, { sp: 1.6, spr: 3.4, g: 0.04 });
            popText("🛡️ SNAKE BLOCKED!", sc.x, sc.y - sc.cw * 0.65, "#7dd3fc", sc.cw * 0.56, 1200);
            setMsg("🛡️ " + pl.name + "'s Shield blocked the snake!");
            updateHUD();
            later(function () { finishTurn(rolledSix, isActor); }, api.dur(700));
          } else {
            var dn = SNAKES[pl.pos];
            st._camZoom = camModeNow() !== "off"; st._camScale = 1.46;
            slStat(pIdx).snakes++;
            setMsg("Snake slid " + pl.name + " to " + dn + "!");
            animateJump(pl, dn, false, function () { updateHUD(); finishTurn(rolledSix, isActor); });
          }
        } else if (!rm && st.crates && st.crates.indexOf(pl.pos) >= 0) {
          var crI = st.crates.indexOf(pl.pos);
          st.crates.splice(crI, 1);
          var crC = cellCenter(pl.pos, size);
          playSfx("card"); vibrate("card");
          addRing(crC.x, crC.y, "#c084fc", crC.cw * 1.9, 600);
          spawnBurst(crC.x, crC.y, ["#c084fc", "#fde047", "#ffffff"], 22, { sp: 1.6, spr: 3.4, g: 0.04 });
          var cTotS = pl.cards ? ((pl.cards.gold | 0) + (pl.cards.shield | 0) + (pl.cards.nudge | 0)) : 0;
          var outcomes = (powerCardsOn() && cTotS < 5) ? ["card", "boost", "shield", "bonus", "slip"] : ["boost", "shield", "bonus", "slip"];
          var pickC = outcomes[Math.floor(Math.random() * outcomes.length)];
          if (pickC === "shield" && pl.shield > 0) pickC = "boost";
          if (pickC === "card" && slGiveCard(pl, pl.pos)) {
            setMsg("🎁 " + pl.name + " opened a Mystery Crate: +1 Power Card!");
            updateHUD(); finishTurn(rolledSix, isActor);
          } else if (pickC === "shield") {
            pl.shield = 1;
            popText("🎁 FREE SHIELD! 🛡️", crC.x, crC.y - crC.cw * 0.7, "#7dd3fc", crC.cw * 0.5, 1150);
            setMsg("🎁 " + pl.name + " found a free Snake Shield!");
            updateHUD(); finishTurn(rolledSix, isActor);
          } else if (pickC === "bonus") {
            popText("🎁 BONUS ROLL! ⚡", crC.x, crC.y - crC.cw * 0.7, "#fde047", crC.cw * 0.5, 1150);
            setMsg("🎁 " + pl.name + " found a Bonus Roll!");
            updateHUD(); finishTurn(true, isActor, "crate");
          } else if (pickC === "boost") {
            var bDest = Math.min(curMax, pl.pos + 3), bPath = [];
            for (var bs = pl.pos + 1; bs <= bDest; bs++) bPath.push(bs);
            popText("🎁 TURBO +3! 🚀", crC.x, crC.y - crC.cw * 0.7, "#4ade80", crC.cw * 0.52, 1150);
            setMsg("🎁 " + pl.name + " got a +3 Turbo Boost!");
            animatePath(pl, bPath, function () {
              updateHUD();
              if (pl.pos === curMax) {
                st.winner = pl; st.busy = false; slClearSave(); playSfx("win"); celebrate(pl); vibrate([40, 40, 80]);
                if (!st.showcase && st.players.length >= 3 && finRecord(st, pl)) { updateHUD(); later(slFinShow, api.dur(2600)); return; }
                later(function () { view = "result"; render(); }, 5500);
                return;
              }
              if (LADDERS[pl.pos]) { var bUp = LADDERS[pl.pos]; slStat(pIdx).ladders++; animateJump(pl, bUp, true, function () { slGiveCard(pl, bUp); updateHUD(); finishTurn(rolledSix, isActor); }); }
              else if (SNAKES[pl.pos]) {
                if (pl.shield > 0) {
                  pl.shield = 0; slStat(pIdx).blocked++;
                  var bsc = cellCenter(pl.pos, size);
                  playSfx("shield"); vibrate("shield");
                  addRing(bsc.x, bsc.y, "#38bdf8", bsc.cw * 1.9, 600);
                  spawnBurst(bsc.x, bsc.y, ["#38bdf8", "#7dd3fc", "#ffffff"], 22, { sp: 1.5, spr: 3.2, g: 0.04 });
                  popText("🛡️ SNAKE BLOCKED!", bsc.x, bsc.y - bsc.cw * 0.65, "#7dd3fc", bsc.cw * 0.56, 1200);
                  setMsg("🛡️ " + pl.name + "'s Shield blocked the snake!");
                  updateHUD(); later(function () { finishTurn(rolledSix, isActor); }, api.dur(700));
                } else {
                  slStat(pIdx).snakes++; animateJump(pl, SNAKES[pl.pos], false, function () { updateHUD(); finishTurn(rolledSix, isActor); });
                }
              }
              else finishTurn(rolledSix, isActor);
            }, true);
          } else {
            if (pl.shield > 0) {
              pl.shield = 0; slStat(pIdx).blocked++;
              popText("🛡️ SLIP BLOCKED!", crC.x, crC.y - crC.cw * 0.7, "#7dd3fc", crC.cw * 0.48, 1150);
              setMsg("🛡️ " + pl.name + "'s Shield blocked an icy crate trap!");
              updateHUD(); finishTurn(rolledSix, isActor);
            } else {
              var sDest = Math.max(1, pl.pos - 2), sPath = [];
              for (var ss = pl.pos - 1; ss >= sDest; ss--) sPath.push(ss);
              popText("❄️ ICY SLIP -2!", crC.x, crC.y - crC.cw * 0.7, "#93c5fd", crC.cw * 0.5, 1150);
              setMsg("❄️ " + pl.name + " hit an icy crate trap (-2)!");
              animatePath(pl, sPath, function () {
                updateHUD();
                if (LADDERS[pl.pos]) { var sUp = LADDERS[pl.pos]; slStat(pIdx).ladders++; animateJump(pl, sUp, true, function () { slGiveCard(pl, sUp); updateHUD(); finishTurn(rolledSix, isActor); }); }
                else if (SNAKES[pl.pos]) { slStat(pIdx).snakes++; animateJump(pl, SNAKES[pl.pos], false, function () { updateHUD(); finishTurn(rolledSix, isActor); }); }
                else finishTurn(rolledSix, isActor);
              }, false);
            }
          }
        } else {
          finishTurn(rolledSix, isActor);
        }
      });
    }

    function canRollNow() {
      if (!st || st.paused || st.busy || st.winner) return false;
      if (rm) return !rm.spectator && st.players[st.turn].uid === rm.uid;
      return !st.players[st.turn].bot;
    }

    function rollDice(byBot) {
      if (st && st.paused) return;
      if (byBot === true) { if (rm || !st || st.busy || st.winner || P.tab !== "snakes" || !st.players[st.turn].bot) return; slBotCards(st.players[st.turn]); }
      else {
        if (!canRollNow()) return;
        var isAuto = byBot === "pilot" || byBot === "bonus" || byBot === "timeout";
        var curPl = st.players[st.turn];
        if (!isAuto) {
          if (slIsLocal()) {
            if (curPl && curPl.pilot) {
              curPl.pilot = false;
              if (size) popText("✋ " + curPl.name.toUpperCase() + " MANUAL", size / 2, (sizeH || boardH(size)) * 0.46, "#fde047", size * 0.048, 850);
            }
          } else {
            st.afkCount = 0;
            if (st.afkPilot || autoModeNow() === "pilot") {
              st.afkPilot = false;
              if (autoModeNow() === "pilot") setPref("autoMode", "smart");
              if (size) popText("✋ MANUAL", size / 2, (sizeH || boardH(size)) * 0.46, "#fde047", size * 0.052, 850);
            }
          }
        } else if (!rm && (st.afkPilot || (slIsLocal() && curPl && curPl.pilot))) {
          slBotCards(curPl);
        }
      }
      clearTimeout(slPilotT); slPilotT = 0; slTimer.stop(); st.bonusAuto = false;
      st.busy = true; updateHUD();
      playSfx("dice");
      var finalVal = st.force ? (function () { var fv = st.force; st.force = 0; return fv; })() : (1 + Math.floor(Math.random() * 6)), actor = st.turn, ms = Math.round(api.dur(1000));
      clearTimeout(diceT);
      st.dice = finalVal; st.players[actor].lastDice = finalVal;
      dieVisual(actor, finalVal, ms);
      diceT = later(function () {
        st.rollId = Math.max((st.rollId || 0) + 1, Date.now());
        if (!rm && st.nudgeArmed && !st.players[actor].bot && !slIsPilot()) {
          st.nudgeArmed = false;
          slShowNudge(actor, finalVal);
          return;
        }
        if (st.nudgeArmed) {
          st.nudgeArmed = false;
          if (!rm && st.players[actor] && !st.players[actor].bot && st.players[actor].cards) {
            st.players[actor].cards.nudge = (st.players[actor].cards.nudge | 0) + 1;
          }
        }
        if (rm) {
          rm.F.updateDoc(rm.ref, {
            "sl.lastMove": { by: actor, val: finalVal, id: st.rollId },
            "sl.dice": finalVal
          }).catch(function () { });
        }
        executeMove(actor, finalVal, true);
      }, ms + 80);
    }

    /* ---------- 3D dice (shared with Ludo) ---------- */
    var slRots = {};
    function dkit() { return api.diceKit; }
    function slRot(i) { return slRots[i] || (slRots[i] = { x: 0, y: 0 }); }
    function dieVisual(idx, val, ms) {
      var k = dkit(); if (!k) return;
      k.roll(q("#sl-die-" + idx, host), q("#sl-dw-" + idx, host), q("#sl-cube-" + idx, host), slRot(idx), val, ms);
    }

    function maybeBot() {
      clearTimeout(botT);
      if (!st || st.paused || st.busy || st.winner || rm) return;
      if (st.players[st.turn].bot) botT = later(function () { rollDice(true); }, api.dur(1200));
    }
    function slSetPaused(on) {
      if (!st || rm || st.winner) return;
      st.paused = !!on;
      setAgPaused(st.paused);
      var wrap = host && q(".bg-cv-wrap", host);
      var old = wrap && wrap.querySelector(".lx-paused");
      if (st.paused) {
        clearTimeout(botT); clearTimeout(slPilotT); slTimer.stop(); slNudge(-1);
        if (wrap && !old) wrap.insertAdjacentHTML("beforeend", pauseOverlayHTML("sl"));
      } else {
        if (old) old.remove();
        updateHUD(); maybeBot(); kickLoop();
      }
      var pb = host && q("[data-sl='pause']", host);
      if (pb) { pb.classList.toggle("on", st.paused); pb.innerHTML = ico(st.paused ? "play" : "pause"); icons(); }
    }
    function slExitToSetup() {
      gen++; slNudge(-1); slTimer.stop(); clearTimeout(slPilotT); clearTimeout(diceT); clearTimeout(botT);
      setAgPaused(false);
      if (st && st.showcase) showcaseSpeedOff();
      if (rm) { leaveOnline(); return; }
      var backBr = !!(st && st.tournKey && slBr);
      if (st && !st.winner) slSaveGame();
      st = null; view = backBr ? "bracket" : "setup"; render();
    }

    function sendEmoji(emo) {
      if (!st || !rm) return;
      var myIdx = rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
      if (myIdx < 0) {
        if (size) popText("👁️ " + emo, size / 2, (sizeH || boardH(size)) * 0.22, "#7dd3fc", size * 0.056, 1100);
      } else {
        showReaction(myIdx, emo);
      }
      playSfx("click");
      rm.F.updateDoc(rm.ref, { "sl.react": { by: myIdx, emo: emo, name: savedName(), id: Date.now() } }).catch(function () { });
    }

    /* ---------- Online Rooms for Snakes & Ladders ---------- */
    function leaveOnline() {
      if (!rm) return;
      clearOnlineRoom("snakes");
      var r = rm; rm = null; lookEnd(); st = null; gen++; slTimer.stop(); clearTimeout(slPilotT);
      clearTimeout(r.wd);
      if (r.unsub) r.unsub();
      if (r.spectator && r.F && r.F.deleteField) {
        var du = {}; du["spectators." + r.uid] = r.F.deleteField();
        r.F.updateDoc(r.ref, du).catch(function () { });
      } else if (r.isHost && r.data && r.data.status === "waiting") {
        r.F.deleteDoc(r.ref).catch(function () { });
      } else if (!r.isHost && r.data && r.data.status === "waiting" && r.F && r.F.deleteField) {
        var gp = {}; gp["players." + r.uid] = r.F.deleteField();
        r.F.updateDoc(r.ref, gp).catch(function () { });
      }
      view = "setup"; render();
    }

    function createOnlineRoom() {
      if (busy) return;
      var name = (cfg.myName || "").trim() || savedName();
      saveName(name); busy = true;
      var msg = q("#sl-net-msg", host); if (msg) msg.textContent = "Creating room…";
      loadFb().then(function (f) {
        var tries = 0, F = f.F;
        function attempt() {
          var code = String(1000 + Math.floor(Math.random() * 9000)), ref = F.doc(f.db, "battles", code);
          return F.getDoc(ref).then(function (s) { return s.exists(); }, function () { return true; }).then(function (taken) {
            if (taken) { if (++tries >= 8) throw { code: "no-code" }; return attempt(); }
            var initAv = cfg.myAvatar || (api.getAvatar ? api.getAvatar() : "");
            var pl = {}; pl[f.uid] = { name: name, piece: cfg.myPiece || "", avatar: initAv, joinedAt: Date.now() };
            return F.setDoc(ref, {
              gameType: "snakes", status: "waiting", hostId: f.uid, maxPlayers: cfg.count,
              diff: cfg.diff, sprint: !!cfg.sprint, fog: !!cfg.fog, finishRule: cfg.finishRule || "exact", egSlither: egSlitherOnFor(cfg.diff), mapMode: cfg.mapMode || "classic",
              expireAt: F.Timestamp.fromMillis(Date.now() + EXPIRE_MS), players: pl
            }).then(function () { return { code: code, ref: ref, f: f }; });
          });
        }
        return attempt();
      }).then(function (res) {
        attachRoom(res.code, res.ref, res.f, true);
      }).catch(function (e) {
        if (msg) msg.textContent = fbErr(e);
      }).then(function () { busy = false; });
    }

    function joinOnlineRoom(codeInput, forceSpec) {
      var code = String(codeInput || cfg.code || "").replace(/\D/g, "");
      if (code.length !== 4 || busy) {
        var m = q("#sl-net-msg", host); if (m) m.textContent = "Enter a valid 4-digit room code.";
        return;
      }
      var name = (cfg.myName || "").trim() || savedName();
      saveName(name); busy = true;
      var msg = q("#sl-net-msg", host); if (msg) msg.textContent = (forceSpec ? "Connecting to watch #" : "Joining room ") + code + "…";
      loadFb().then(function (f) {
        var F = f.F, ref = F.doc(f.db, "battles", code);
        return F.getDoc(ref).then(function (s) {
          if (!s.exists()) throw { code: "nf" };
          var d = s.data();
          if (d.gameType !== "snakes") throw { code: "wrong-game" };
          var alreadyIn = !!(d.players && d.players[f.uid]);
          var isHostJoin = d.hostId === f.uid;
          var asSpec = !alreadyIn && (!!forceSpec || d.status !== "waiting" || Object.keys(d.players || {}).length >= d.maxPlayers);
          if (asSpec) {
            var su = {}; su["spectators." + f.uid] = { name: name, at: Date.now() };
            return F.updateDoc(ref, su).catch(function () { }).then(function () { return { code: code, ref: ref, f: f, spec: true, isHost: false }; });
          }
          if (alreadyIn) {
            return { code: code, ref: ref, f: f, spec: false, isHost: isHostJoin };
          }
          var joinAv = cfg.myAvatar || (api.getAvatar ? api.getAvatar() : "");
          var up = {}; up["players." + f.uid] = { name: name, piece: cfg.myPiece || "", avatar: joinAv, joinedAt: Date.now() };
          return F.updateDoc(ref, up).then(function () { return { code: code, ref: ref, f: f, spec: false, isHost: isHostJoin }; });
        });
      }).then(function (res) {
        attachRoom(res.code, res.ref, res.f, !!res.isHost, res.spec);
      }).catch(function (e) {
        if (msg) msg.textContent = fbErr(e);
      }).then(function () { busy = false; });
    }

    function startOnlineMatch(isRematch) {
      if (!rm || !rm.isHost || !rm.data) return;
      var d = rm.data, uids = Object.keys(d.players).sort(function (a, b) {
        return a === d.hostId ? -1 : b === d.hostId ? 1 : (d.players[a].joinedAt || 0) - (d.players[b].joinedAt || 0);
      });
      if (uids.length < 2) return;
      var pos = uids.map(function () { return 1; });
      var df = (isRematch && rm.rematchDiff && DIFFS[rm.rematchDiff]) ? rm.rematchDiff : ((d.sl && d.sl.diff && DIFFS[d.sl.diff]) ? d.sl.diff : (d.diff && DIFFS[d.diff] ? d.diff : cfg.diff));
      var useSp = (d.sl && d.sl.sprint != null) ? !!d.sl.sprint : (d.sprint != null ? !!d.sprint : !!cfg.sprint);
      var useFog = (d.sl && d.sl.fog != null) ? !!d.sl.fog : (d.fog != null ? !!d.fog : !!cfg.fog);
      var useFin = (d.sl && d.sl.finishRule) ? d.sl.finishRule : (d.finishRule || cfg.finishRule || "exact");
      var useEg = (d.sl && d.sl.egSlither != null) ? !!d.sl.egSlither : (d.egSlither != null ? !!d.egSlither : egSlitherOnFor(df));
      var mMode = d.mapMode || cfg.mapMode || "classic";
      var seedVal = mMode === "random" ? Math.floor(10000 + Math.random() * 90000) : cfg.randSeed;
      applyLayout(df, { sprint: useSp, mapMode: mMode, randSeed: seedVal });
      var nextRound = isRematch ? (((d.sl && d.sl.round) || 1) + 1) : 1;
      rm.F.updateDoc(rm.ref, {
        status: "playing",
        sl: { round: nextRound, order: uids, positions: pos, turn: 0, dice: 6, rollId: 0, diff: df, sprint: useSp, fog: useFog, finishRule: useFin, egSlither: useEg, egStage: 0, mapTag: curMapTag || "", ladders: cloneSnakes(LADDERS), snakes: cloneSnakes(SNAKES), turnCount: 0, shiftsDone: 0, shiftId: 0, lastMove: null, winner: null, msg: d.players[uids[0]].name + "'s turn" }
      }).catch(function () { });
    }

    function armWatch(turnIdx, sig) {
      if (!rm || rm.spectator || !st || rm.sig === sig) return;
      rm.sig = sig; clearTimeout(rm.wd);
      var me = st.players.findIndex(function (p) { return p.uid === rm.uid; });
      if (me < 0 || me === turnIdx) return;
      var rank = 0, k;
      for (k = 0; k < me; k++) if (k !== turnIdx) rank++;
      rm.wd = setTimeout(function () {
        if (!rm || !st || st.winner || rm.sig !== sig) return;
        var nx = (turnIdx + 1) % st.players.length;
        rm.F.updateDoc(rm.ref, { "sl.turn": nx, "sl.turnCount": (st.turnCount || 0) + 1, "sl.msg": st.players[turnIdx].name + " timed out — " + turnTxt(st.players[nx].name) }).catch(function () { });
      }, 60000 + rank * 8000);
    }

    function themeSync(g, field) {
      var a = window.ArenaGames; if (!rm || !g || !a || !a.getLook || !a.applyLook) return;
      if (rm.isHost) {
        if (!rm.lookHooked) {
          rm.lookHooked = true;
          a.watchLook(function (l) { if (rm && rm.isHost) { rm.lookSent = JSON.stringify(l); var u = {}; u[field + ".theme"] = l; rm.F.updateDoc(rm.ref, u).catch(function () { }); } });
        }
        var cur = a.getLook(), sig = JSON.stringify(cur);
        if (rm.lookSent !== sig && JSON.stringify(g.theme || null) !== sig) {
          rm.lookSent = sig; var u2 = {}; u2[field + ".theme"] = cur; rm.F.updateDoc(rm.ref, u2).catch(function () { });
        }
      } else if (g.theme) {
        var gs = JSON.stringify(g.theme);
        if (gs !== rm.lookSig) { rm.lookSig = gs; a.applyLook(g.theme); }
      }
    }
    function attachRoom(code, ref, f, isHost, isSpec) {
      if (!isSpec) saveOnlineRoom("snakes", code);
      rm = { code: code, ref: ref, F: f.F, uid: f.uid, isHost: isHost, spectator: !!isSpec, data: null, lastRollId: 0, seenRolls: {}, lastReactId: 0, lastShiftId: 0, pending: [], pendingShift: null, unsub: null };
      rm.unsub = f.F.onSnapshot(ref, function (snap) {
        if (!rm) return;
        if (!snap.exists()) { clearOnlineRoom("snakes"); clearTimeout(rm.wd); rm = null; lookEnd(); st = null; gen++; view = "setup"; render(); return; }
        var d = snap.data(); rm.data = d;
        if (d.status === "waiting") {
          view = "lobby"; renderLobby();
          if (rm.isHost && Object.keys(d.players).length >= d.maxPlayers) startOnlineMatch();
        } else if (d.status === "playing" && d.sl) {
          themeSync(d.sl, "sl");
          var sl = d.sl, cols = slColors();
          var slRound = sl.round || 1;
          if (!st || view !== "game" || (st.round || 1) !== slRound) {
            applyLayout(sl.diff, { sprint: !!sl.sprint, ladders: sl.ladders, snakes: sl.snakes, mapTag: sl.mapTag || "" });
            var pls = sl.order.map(function (u, idx) {
              return { uid: u, name: (d.players[u] && d.players[u].name) || "Player " + (idx + 1), color: cols[idx], piece: (d.players[u] && d.players[u].piece) || "", avatar: (d.players[u] && d.players[u].avatar) || "", pos: sl.positions[idx] || 1, bot: false, anim: null };
            });
            preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
            var mSh = diffMaxShifts(curDiff, !!sl.sprint);
            st = { round: slRound, fog: !!sl.fog, finishRule: sl.finishRule || "exact", egSlither: !!sl.egSlither, egStage: sl.egStage || 0, players: pls, stats: [], t0: Date.now(), turn: sl.turn || 0, dice: sl.dice || 6, rollId: Math.max(sl.rollId || 0, (sl.lastMove && sl.lastMove.id) || 0), turnCount: sl.turnCount || 0, shiftsDone: sl.shiftsDone || 0, maxShifts: mSh, shiftEvery: calcShiftEvery(curDiff, pls.length), shiftId: sl.shiftId || 0, busy: false, winner: null, msg: sl.msg || "" };
            gen++; rm.lastRollId = (sl.lastMove && sl.lastMove.id) || 0; rm.seenRolls = {}; if (rm.lastRollId) rm.seenRolls[rm.lastRollId] = 1; rm.lastShiftId = sl.shiftId || 0; rm.pending = []; rm.pendingShift = null;
            particles = []; view = "game"; render();
          }
          armWatch(sl.turn || 0, JSON.stringify([sl.turn, sl.positions, sl.lastMove && sl.lastMove.id]));
          if (sl.react && sl.react.id && sl.react.id !== rm.lastReactId) {
            rm.lastReactId = sl.react.id;
            var myIdx = rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
            if (sl.react.by < 0) {
              if (size) popText("👁️ " + (sl.react.name ? sl.react.name + ": " : "") + sl.react.emo, size / 2, (sizeH || boardH(size)) * 0.22, "#7dd3fc", size * 0.048, 1250);
            } else if (sl.react.by !== myIdx) showReaction(sl.react.by, sl.react.emo);
          }
          var handledMove = false;
          if (sl.lastMove && sl.lastMove.id && sl.lastMove.id !== rm.lastRollId && !(rm.seenRolls && rm.seenRolls[sl.lastMove.id])) {
            rm.lastRollId = sl.lastMove.id;
            if (rm.seenRolls) rm.seenRolls[sl.lastMove.id] = 1;
            st.rollId = Math.max(st.rollId || 0, sl.lastMove.id, sl.rollId || 0);
            var mv = sl.lastMove, mine = st.players[mv.by] && st.players[mv.by].uid === rm.uid;
            if (!mine) { handledMove = true; if (st.busy) { rm.pending = rm.pending || []; rm.pending.push(mv); } else playRemoteMove(mv); }
          }
          if (sl.shiftId && sl.shiftId > rm.lastShiftId && sl.snakes) {
            rm.lastShiftId = sl.shiftId;
            st.shiftsDone = sl.shiftsDone || st.shiftsDone;
            st.turnCount = sl.turnCount || st.turnCount;
            if (sl.egStage != null) st.egStage = sl.egStage;
            if (sl.shiftId !== st.shiftId) {
              var sNext = cloneSnakes(sl.snakes), sMov = Array.isArray(sl.egMoved) && sl.egMoved.length ? sl.egMoved : null, sLbl = sl.egLabel || "";
              if (st.busy) rm.pendingShift = { snakes: sNext, moved: sMov, label: sLbl };
              else {
                st.turn = sl.turn;
                st.players.forEach(function (p, i) { if (sl.positions[i]) p.pos = sl.positions[i]; });
                if (sl.msg) setMsg(sl.msg);
                st.busy = true; updateHUD();
                if (sMov) animateStaggeredSlither(sNext, sMov, sLbl, continueAfterTurn);
                else animateSlitherShift(sNext, continueAfterTurn);
              }
            }
          } else if (!handledMove && !st.busy) {
            st.turn = sl.turn;
            if (sl.turnCount != null) st.turnCount = sl.turnCount;
            st.players.forEach(function (p, i) { if (sl.positions[i]) p.pos = sl.positions[i]; });
            if (sl.msg) setMsg(sl.msg);
            updateHUD(); drawFrame();
          }
        } else if (d.status === "finished" && d.sl) {
          clearOnlineRoom("snakes");
          clearTimeout(rm.wd);
          if (st && view === "game" && st.winner) return;   /* celebration already running and will open result */
          if (st && view === "game" && st.busy) {
            rm.pendingFinish = d;
            later(function () { if (rm && rm.pendingFinish && view === "game" && (!st || !st.winner)) { var pf = rm.pendingFinish; rm.pendingFinish = null; applyOnlineFinish(pf); } }, 6000);
            return;
          }
          applyOnlineFinish(d);
        }
      });
    }

    function startSlBracketMatch() {
      if (!slBr) return;
      var mk = nextBracketMatch(slBr); if (!mk) return;
      var m = slBr[mk], pa = slBr.players[m.a], pb = slBr.players[m.b];
      if (!pa || !pb) return;
      var o = slBr.opts || {};
      var bDiff = DIFFS[o.diff] ? o.diff : cfg.diff;
      var bSprint = o.sprint != null ? !!o.sprint : !!cfg.sprint;
      var bFog = o.fog != null ? !!o.fog : !!cfg.fog;
      var bFin = o.finishRule || cfg.finishRule || "exact";
      var bEg = o.egSlither != null ? !!o.egSlither : egSlitherOnFor(bDiff);
      var bCrates = o.crates != null ? !!o.crates : !!cfg.crates;
      var bMap = o.mapMode || cfg.mapMode || "classic";
      var bSeed = o.randSeed || cfg.randSeed;
      slBr.active = mk; saveJsonLS(SL_BR_KEY, slBr);
      gen++; clearTimeout(diceT); clearTimeout(botT); slTimer.stop(); clearTimeout(slPilotT); slClearSave(); rm = null; lookEnd(); applyLayout(bDiff, { sprint: bSprint, mapMode: bMap, randSeed: bSeed });
      var pls = [pa, pb].map(function (p) {
        return { bid: p.id, name: p.name, color: p.color, piece: p.piece || "", avatar: p.avatar || "", pos: 1, bot: !!p.bot, anim: null, shield: 0, cards: { gold: 0, shield: curDiff === "hard" ? 1 : 0, nudge: 0 } };
      });
      preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
      var mSh0 = diffMaxShifts(curDiff, bSprint);
      st = { players: pls, tournKey: mk, fog: bFog, finishRule: bFin, egSlither: bEg, egStage: 0, stats: [], t0: Date.now(), force: 0, nudgeArmed: false, turn: 0, dice: 6, rollId: 0, turnCount: 0, shiftsDone: 0, maxShifts: mSh0, shiftEvery: calcShiftEvery(curDiff, 2), shiftId: 0, cratesOn: bCrates, crates: bCrates ? slSpawnCrates([], pls, curMax === 50 ? 2 : 3) : [], busy: false, winner: null, msg: bracketMatchLabel(mk) + " · " + turnTxt(pls[0].name) };
      particles = []; view = "game"; render();
    }
    function startOfflineMatch() {
      if (cfg.mode === "tourn") {
        var colsT = slColors(), ps4 = [];
        for (var ti = 0; ti < 4; ti++) {
          var nmT = (cfg.names[ti] || "").trim() || (cfg.bots[ti] ? "Bot " + ti : "Player " + (ti + 1));
          ps4.push({ name: nmT, bot: !!cfg.bots[ti], color: colsT[ti], piece: cfg.pieces[ti] || "", avatar: cfg.avatars[ti] || "" });
        }
        slBr = makeBracket("snakes", ps4, { diff: cfg.diff, sprint: !!cfg.sprint, fog: !!cfg.fog, finishRule: cfg.finishRule || "exact", egSlither: egSlitherOnFor(cfg.diff), crates: !!cfg.crates, mapMode: cfg.mapMode || "classic", randSeed: cfg.randSeed });
        saveJsonLS(SL_BR_KEY, slBr);
        view = "bracket"; render();
        return;
      }
      gen++; clearTimeout(diceT); clearTimeout(botT); slTimer.stop(); clearTimeout(slPilotT); slClearSave(); rm = null; lookEnd(); applyLayout(cfg.diff, { sprint: !!cfg.sprint, mapMode: cfg.mapMode, randSeed: cfg.randSeed });
      var isShow = !!cfg.showcase, cols = slColors(), pls = [], i, nm;
      if (isShow) {
        showcaseSpeedOn();
        var shPcs = mixUniquePieces(4);
        for (i = 0; i < 4; i++) {
          pls.push({ name: SHOWCASE_NAMES[i], color: cols[i], piece: shPcs[i] || "", pos: 1, bot: true, anim: null, shield: 0, cards: { gold: 0, shield: curDiff === "hard" ? 1 : 0, nudge: 0 } });
        }
      } else {
        showcaseSpeedOff();
        for (i = 0; i < cfg.count; i++) {
          var isBotS = cfg.mode === "local" ? !!cfg.localBots[i] : (cfg.mode === "ai" && i > 0);
          nm = (cfg.names[i] || "").trim() || (isBotS ? "Bot " + (i + 1) : "Player " + (i + 1));
          pls.push({ name: nm, color: cols[i], piece: cfg.pieces[i] || "", avatar: cfg.avatars[i] || "", pos: 1, bot: isBotS, anim: null, shield: 0, cards: { gold: 0, shield: curDiff === "hard" ? 1 : 0, nudge: 0 } });
        }
      }
      preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
      var mSh0 = diffMaxShifts(curDiff, !!cfg.sprint);
      st = { players: pls, showcase: isShow, fog: !!cfg.fog, finishRule: cfg.finishRule || "exact", egSlither: egSlitherOnFor(cfg.diff), egStage: 0, stats: [], t0: Date.now(), force: 0, nudgeArmed: false, turn: 0, dice: 6, rollId: 0, turnCount: 0, shiftsDone: 0, maxShifts: mSh0, shiftEvery: calcShiftEvery(curDiff, pls.length), shiftId: 0, cratesOn: !!cfg.crates, crates: cfg.crates ? slSpawnCrates([], pls, curMax === 50 ? 2 : 3) : [], busy: false, winner: null, msg: isShow ? "📺 Live Showcase (4 Bots · 2×)" : turnTxt(pls[0].name) };
      particles = []; view = "game"; render();
    }

    var slNudge = makeNudger(function (i) { return q("#sl-dw-" + i, host); });
    function updateHUD() {
      if (!st || !host) return;
      var pl = st.players[st.turn], can = canRollNow();
      if (st.finPanel && !q(".lx-fin", host)) slFinShow();
      slNudge(can && !st.paused && !pl.bot && !rm ? st.turn : -1);
      st.players.forEach(function (p, i) {
        var d = q("#sl-die-" + i, host), w = q("#sl-dw-" + i, host); if (!d || !w) return;
        var mine = i === st.turn, ready = mine && can, K = dkit();
        if (K && w.getAttribute("data-c") !== p.color) { w.setAttribute("style", K.vars(p.color)); w.setAttribute("data-c", p.color); }   /* keep the dice tint in step with the player's colour */
        d.disabled = !ready;
        d.classList.toggle("ready", ready); w.classList.toggle("ready", ready); w.classList.toggle("idle", !mine);
        w.classList.toggle("dice-gold", !!(st.force && ready));
      });
      var hint = q("#sl-roll-hint", host);
      if (hint) {
        if (st.busy) hint.textContent = "Moving…";
        else if (rm) hint.textContent = can ? "Your turn — Tap dice!" : "Waiting for " + pl.name + "…";
        else hint.textContent = pl.bot ? pl.name + " is rolling…" : "Tap dice to roll";
      }
      /* cards are looked up by player index (#sl-chip-N), NOT by DOM order: the seat layout rotates them, so DOM order != player order */
      st.players.forEach(function (p, idx) {
        var el = q("#sl-chip-" + idx, host); if (!el) return;
        el.classList.toggle("turn", idx === st.turn && !st.winner);
        el.classList.toggle("is-pilot", !!(slIsLocal() && p.pilot));
        finMark(st, el, p);
        el.style.setProperty("--c", p.color); el.style.setProperty("--cd", shade(p.color, -0.4));
        var posEl = el.querySelector(".sl-pos");
        if (posEl) posEl.textContent = p.pos;
        var barEl = el.querySelector(".sl-pbar i");
        if (barEl) barEl.style.width = Math.min(100, Math.round(p.pos / curMax * 100)) + "%";
        var ft = q("#sl-pfoot-" + idx, host);
        if (ft) {
          var fh = slPlayerFootHTML(idx);
          if (ft.getAttribute("data-h") !== fh) { ft.setAttribute("data-h", fh); ft.innerHTML = fh; }
          cardGainFx(ft, p.cards);
          ft.classList.toggle("empty", !fh);
          ft.classList.toggle("lx-idle-tray", !!(slIsLocal() && st.players.length >= 3 && !st.winner && idx !== st.turn));
        }
      });
      var dbEl = q("#sl-dbadge", host);
      if (dbEl) {
        var rem = Math.max(0, (st.maxShifts || 0) - (st.shiftsDone || 0));
        dbEl.textContent = (curMax === 50 ? "⚡50 · " : "") + DIFFS[curDiff].name.toUpperCase() + (rem > 0 ? " · 🐍" + rem : "");
        dbEl.classList.toggle("sl-stir", isStirring());
      }
      var rEl = q("#sl-race", host);
      if (rEl && st.players.length) {
        var tot = st.players.reduce(function (a, pp) { return a + pp.pos; }, 0) || 1;
        rEl.innerHTML = st.players.map(function (pp) {
          var pc = Math.max(8, Math.round(pp.pos / tot * 100));
          return '<div style="flex:' + pp.pos + ';background:' + pp.color + '" title="' + esc(pp.name) + ' · Sq ' + pp.pos + '">' + pp.pos + '</div>';
        }).join("");
      }
      var spB = q("#sl-spec-badge", host);
      if (spB && rm) {
        var spN = rm.data && rm.data.spectators ? Object.keys(rm.data.spectators).length : (rm.spectator ? 1 : 0);
        if (rm.spectator || spN > 0) {
          spB.style.display = "";
          spB.innerHTML = '<i class="lx-spec-dot"></i>' + (rm.spectator ? 'WATCH' : '👁️') + (spN > 0 ? ' ' + spN : '');
        } else {
          spB.style.display = "none";
        }
      }
      var local = slIsLocal();
      syncAutoBtn(q("#sl-auto-btn", host), local);
      var canTimer = can && !st.busy && !st.winner && !st.finPanel && !slIsPilot();
      var tKey = st.turn + "|" + (st.rollId || 0) + "|" + (st.turnCount || 0) + "|" + (pl ? pl.pos : 0);
      slTimer.sync(canTimer ? st.turn : -1, tKey, !local && !!(rm || autoModeNow() !== "off"));
      setEndgameTension(!st.winner && !st.paused && st.players.some(function (pp) { return !pp.done && pp.pos >= curMax - 8 && pp.pos < curMax; }));
      slScheduleAuto();
    }

    function renderSetup() {
      var K0 = dkit(); if (K0) K0.css();
      var m = cfg.mode, cols = slColors(), i;
      var brBan = (slBr && nextBracketMatch(slBr)) ? '<div class="lx-resume ag-glass lx-enter" style="margin-bottom:10px"><div class="lx-res-info"><div class="lx-res-t">🏆 Active 4P Cup Bracket</div><div class="lx-res-s">Next: ' + esc(bracketMatchLabel(nextBracketMatch(slBr))) + '</div></div><button type="button" class="lx-res-go" data-sl="tr_open">Open</button><button type="button" class="lx-res-x" data-sl="tr_clear" aria-label="Clear bracket">✕</button></div>' : '';
      var h = '<div class="bg-box lx">' + rejoinBannerHTML("sl", "snakes") + brBan + slResumeHTML() + slProfileHTML() + '<div class="ag-glass lx-card lx-enter" style="animation-delay:.08s">';
      h += '<div class="lx-lbl">Game mode</div><div class="lx-g2">' + [
        ["ai", "bot", "vs Bots", "Play solo"], ["local", "users", "Pass & Play", "Same phone"], ["online", "wifi", "Online", "Play or watch"], ["tourn", "trophy", "4P Cup", "Knockout bracket"]
      ].map(function (t) {
        return '<button type="button" data-sl="mode" data-k="' + t[0] + '" class="lx-tile' + (m === t[0] ? " on" : "") + '"><span class="ic">' + ico(t[1]) + '</span><span class="t">' + t[2] + '</span><span class="s">' + t[3] + '</span></button>';
      }).join("") + '</div>';

      h += '<div class="lx-lbl" style="margin-top:12px">Board format' + (m === "online" ? ' · host picks' : '') + '</div><div class="lx-g2">' +
        '<button type="button" data-sl="sprint" data-k="0" class="lx-tile' + (!cfg.sprint ? " on" : "") + '"><span class="ic">🏁</span><span class="t">Classic 100</span><span class="s">10×10 full race</span></button>' +
        '<button type="button" data-sl="sprint" data-k="1" class="lx-tile' + (cfg.sprint ? " on" : "") + '"><span class="ic">⚡</span><span class="t">50-Sq Sprint</span><span class="s">5×10 · fast 2-min</span></button></div>';

      h += '<div class="lx-lbl" style="margin-top:12px">' + (m === "online" ? "Difficulty · host picks for the room" : "Difficulty") + '</div><div class="lx-g3">' + ["easy", "medium", "hard"].map(function (k) {
        var D = DIFFS[k], spSub = cfg.sprint ? (k === "easy" ? "5 snakes" : (k === "medium" ? "6 · 2× shift" : "7 · 3× shift")) : D.sub;
        return '<button type="button" data-sl="diff" data-k="' + k + '" class="lx-tile sl-dt sl-d-' + k + (cfg.diff === k ? " on" : "") + '"><span class="ic">' + ico(D.icon) + '</span><span class="t">' + D.name + '</span><span class="s">' + spSub + '</span></button>';
      }).join("") + '</div><div class="sl-dnote">' + (cfg.sprint ? SPRINT_DIFFS[cfg.diff].note : DIFFS[cfg.diff].note) + '</div>';

      h += '<div class="lx-lbl" style="margin-top:12px">Board map' + (cfg.mapMode === "daily" ? ' · IST ' + istDateKey() : (cfg.mapMode === "random" ? ' · Seed #' + cfg.randSeed : '')) + '</div><div class="lx-g3">' + [
        ["classic", "🗺️", "Standard", "Curated"], ["daily", "📅", "Daily IST", "Fair for all"], ["random", "🎲", "Shuffled", "#" + cfg.randSeed]
      ].map(function (mp) {
        return '<button type="button" data-sl="mapmode" data-k="' + mp[0] + '" class="lx-tile' + (cfg.mapMode === mp[0] ? " on" : "") + '"><span class="ic">' + mp[1] + '</span><span class="t">' + mp[2] + '</span><span class="s">' + mp[3] + '</span></button>';
      }).join("") + '</div><div style="margin-top:6px"><button type="button" class="bg-sec" style="width:100%;border-radius:12px;padding:.46rem .7rem;font-size:11.5px;border-color:var(--ag-onb);color:var(--ag-actx)" data-sl="shuffle">🔀 New Random Board Shuffle</button></div>';

      h += '<div class="lx-lbl" style="margin-top:12px">Finish rule (Tile ' + (cfg.sprint ? "50" : "100") + ')</div><div class="lx-g3">' + [
        ["exact", "🎯", "Exact", "Must land on " + (cfg.sprint ? "50" : "100")], ["bounce", "↩️", "Bounce-Back", "Rebound excess"], ["relaxed", "🏁", "Relaxed", "Overshoot wins"]
      ].map(function (fr) {
        return '<button type="button" data-sl="finrule" data-k="' + fr[0] + '" class="lx-tile' + ((cfg.finishRule || "exact") === fr[0] ? " on" : "") + '"><span class="ic">' + fr[1] + '</span><span class="t">' + fr[2] + '</span><span class="s">' + fr[3] + '</span></button>';
      }).join("") + '</div>';

      if (m !== "tourn") {
        h += '<div class="lx-lbl" style="margin-top:12px">' + (m === "online" ? "Room size" : "Players") + '</div><div class="lx-g3">' +
          [2, 3, 4].map(function (n) {
            return '<button type="button" data-sl="count" data-k="' + n + '" class="lx-tile' + (cfg.count === n ? " on" : "") + '"><span class="t" style="font-size:15px">' + n + 'P</span><span class="dots">' +
              cols.slice(0, n).map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + '</span></button>';
          }).join("") + '</div>';
      }

      var egOn = egSlitherOnFor(cfg.diff), egLbl = cfg.sprint ? "36 / 42 / 46 glide" : "75 / 85 / 95 glide";
      h += '<div class="lx-lbl" style="margin-top:12px">Board twists &amp; showcase</div><div class="lx-rules-row">' +
        '<button type="button" data-sl="egslither" class="lx-rtog' + (egOn ? " on" : "") + '"><span>🐍 Endgame Slither</span><small>' + (egOn ? "ON · " + egLbl : "OFF · Static endgame") + '</small></button>' +
        '<button type="button" data-sl="fog" class="lx-rtog' + (cfg.fog ? " on" : "") + '"><span>🌫️ Fog of War</span><small>' + (cfg.fog ? "ON · Mist lifts as you climb" : "OFF · Full board visible") + '</small></button>' +
        (m !== "online" ? '<button type="button" data-sl="crates" class="lx-rtog' + (cfg.crates ? " on" : "") + '"><span>🎁 Mystery Crates</span><small>' + (cfg.crates ? "ON · Surprise gift tiles" : "OFF · Classic board") + '</small></button>' : '') +
        (m !== "online" && m !== "tourn" ? '<button type="button" data-sl="showcase" class="lx-rtog' + (cfg.showcase ? " on" : "") + '"><span>📺 4-Bot Showcase</span><small>' + (cfg.showcase ? "ON · Watch 4 bots @ 2×" : "OFF · Hands-free preview") + '</small></button>' : '') +
        '</div>';
      if (m === "online") {
        h += '<div class="lx-lbl" style="margin-top:12px">Your name</div><input class="lx-in" type="text" maxlength="14" data-sl-myname="1" value="' + esc(cfg.myName) + '" placeholder="Player">';
        h += '<div style="margin-top:12px"><button type="button" class="lx-cta" data-sl="create">' + ico("plus") + 'Create Online Room</button></div>';
        h += '<div style="display:flex;gap:6px;margin-top:10px"><input id="sl-code-in" class="lx-in" style="width:5.4rem;text-align:center;letter-spacing:.18em;font-weight:900" type="text" inputmode="numeric" maxlength="4" placeholder="0000" value="' + esc(cfg.code) + '">' +
          '<button type="button" class="bg-sec" style="flex:1;font-weight:800;border-radius:14px" data-sl="join">' + ico("log-in") + 'Join</button>' +
          '<button type="button" class="lx-watch-btn" data-sl="watch" title="Watch live match as spectator">👁️ Watch</button></div>';
        h += '<div id="sl-net-msg" style="font-size:12px;text-align:center;color:var(--ag-t2);margin-top:8px;min-height:1rem"></div>';
      } else if (cfg.showcase && m !== "tourn") {
        h += '<div style="margin-top:12px;padding:10px 12px;border-radius:14px;background:rgba(168,85,247,.14);border:1.5px solid rgba(192,132,252,.45);font-size:12px;font-weight:700;text-align:center">📺 <b>4-Bot Live Showcase</b> · 4 AI bots battle hands-free at <b>2× speed</b>. Open <b>✨ Arena Studio</b> anytime to preview themes live!</div>';
        h += '<div style="margin-top:12px"><button type="button" class="lx-cta" data-sl="start">' + ico("tv") + 'WATCH 4-BOT SHOWCASE (2×)</button></div>';
      } else {
        var nCnt = m === "tourn" ? 4 : cfg.count, canMix = m === "tourn" || m === "local";
        h += '<div class="lx-lbl" style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap"><span>' + (m === "tourn" ? '4 Cup Contestants <span class="cp-hint">· tap seat</span>' : 'Seats <span class="cp-hint">· tap piece for colour, shape &amp; avatar</span>') + '</span><span class="cp-mix-row"><button type="button" class="cp-mix" data-sl="mixpieces" title="Give every player a unique piece">🎲 Pieces</button><button type="button" class="cp-mix" data-sl="mixavatars" title="Give every player a unique avatar">🎭 Avatars</button></span></div><div class="lx-g2">';
        for (i = 0; i < nCnt; i++) {
          var isBotI = m === "tourn" ? !!cfg.bots[i] : (m === "local" ? !!cfg.localBots[i] : (m === "ai" && i > 0));
          var def = isBotI ? ("Bot " + (m === "ai" ? i : (i + 1))) : (m === "ai" && i === 0 ? "You" : (m === "tourn" && i === 0 ? "You" : "Player " + (i + 1)));
          var val = cfg.names[i] && cfg.names[i].indexOf("Player ") !== 0 && cfg.names[i].indexOf("Bot ") !== 0 && cfg.names[i] !== "You" ? cfg.names[i] : def;
          cfg.names[i] = val;
          var pPcI = cfg.pieces[i] || "", pAvI = cfg.avatars[i] || "";
          if (pPcI && api.ensurePieceArt) api.ensurePieceArt(pPcI);
          if (pAvI && api.ensureAvatarArt) api.ensureAvatarArt(pAvI);
          h += '<div class="lx-nr"><button type="button" class="lx-pawn cp-pawn' + (cfg.pick === i ? " sel" : "") + '" data-sl="pick" data-k="' + i + '" aria-label="Change colour, piece &amp; avatar" title="Tap to pick colour, piece &amp; avatar" style="--c:' + cols[i] + ';--cd:' + shade(cols[i], -0.35) + '"><canvas class="cp-row-cv" data-col="' + esc(cols[i]) + '" data-pc="' + esc(pPcI) + '"></canvas></button>' +
            '<input type="text" maxlength="14" data-sl-name="' + i + '" value="' + esc(val) + '"' + (m === "ai" && i > 0 ? " readonly" : "") + '>' +
            (canMix
              ? '<button type="button" class="lx-bot-tog' + (isBotI ? " bot" : "") + '" data-sl="' + (m === "tourn" ? "tr_bot" : "loc_bot") + '" data-k="' + i + '" data-role-bot="' + (isBotI ? 1 : 0) + '" data-av-i="' + i + '" data-av-me="' + (i === 0 ? 1 : 0) + '" data-av-n="' + esc(val) + '" data-av-id="' + esc(pAvI) + '" title="' + (isBotI ? "Bot seat — tap for Human" : "Human seat — tap for Bot") + '" aria-label="' + (isBotI ? "Bot seat" : "Human seat") + '">' + api.seatRoleHTML(isBotI, val, i, i === 0, pAvI) + '</button>'
              : '<button type="button" class="lx-bot-tog' + (isBotI && !pAvI ? " bot" : "") + '" data-sl="pick" data-k="' + i + '" data-role-bot="' + (isBotI ? 1 : 0) + '" data-av-i="' + i + '" data-av-me="' + (i === 0 ? 1 : 0) + '" data-av-n="' + esc(val) + '" data-av-id="' + esc(pAvI) + '" title="Tap to pick avatar (' + esc(avatarLabelOf(pAvI)) + ')" aria-label="Pick avatar">' + api.seatRoleHTML(isBotI, val, i, i === 0, pAvI) + '</button>') + '</div>';
        }
        h += '</div>';
        if (cfg.pick != null && cfg.pick < nCnt) {
          var tk = [], j; for (j = 0; j < nCnt; j++) if (j !== cfg.pick) tk.push(cols[j]);
          h += colorPickerHTML("sl", cols[cfg.pick], tk, esc(cfg.names[cfg.pick] || "Player"), getPalette(), !!cfg.moreShades, cfg.pieces[cfg.pick] || "", cfg.avatars[cfg.pick] || "", cfg.avCat || "all");
        }
        h += '<div style="margin-top:14px"><button type="button" class="lx-cta" data-sl="start">' + ico(m === "tourn" ? "trophy" : "play") + (m === "tourn" ? 'BUILD 4P BRACKET' : 'START GAME') + '</button></div>';
      }
      h += '</div></div>';
      var hero = '<div class="sl-hero">' +
        '<i class="sl-orb" style="color:' + cols[0] + ';width:14px;height:14px;left:54%;top:16%"></i>' +
        '<i class="sl-orb" style="color:' + cols[1] + ';width:10px;height:10px;right:8%;top:10%;animation-delay:-2s"></i>' +
        '<i class="sl-orb" style="color:' + (cols[3] || cols[0]) + ';width:12px;height:12px;right:30%;bottom:12%;animation-delay:-4s"></i>' +
        '<i class="sl-orb" style="color:' + (cols[2] || cols[1]) + ';width:16px;height:16px;left:50%;bottom:14%;animation-delay:-1s"></i>' +
        '<div class="sl-hero-in"><div><div class="sl-title">SNAKES<span>&amp; LADDERS</span></div>' +
        '<div class="sl-sub">Climb. Slide. Race to 100.</div></div>' +
        '<div class="sl-art"><svg viewBox="0 0 90 90" aria-hidden="true"><g stroke="#fbbf24" stroke-linecap="round" fill="none"><path d="M14 84L38 10M30 86L54 12" stroke-width="4"/><path d="M17.6 72.9L33.6 74.9M22.4 58.1L38.4 60.1M27.2 43.3L43.2 45.3M32 28.5L48 30.5" stroke-width="3"/></g><path d="M70 12C90 24 50 36 66 52S84 72 62 84" fill="none" stroke="#15803d" stroke-width="10" stroke-linecap="round"/><path d="M70 12C90 24 50 36 66 52S84 72 62 84" fill="none" stroke="#4ade80" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/><circle cx="70" cy="10" r="7" fill="#16a34a"/><circle cx="67.5" cy="8" r="1.8" fill="#fff"/><circle cx="72.5" cy="8" r="1.8" fill="#fff"/><path d="M70 17v6M70 23l-2 3M70 23l2 3" stroke="#ef4444" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg></div></div></div>';
      host.innerHTML = hero + h; icons(); paintPiecePickers(host); paintAvatarPickers(host);
    }

    function renderLobby() {
      var d = rm.data, cols = slColors(), uids = Object.keys(d.players).sort(function (a, b) { return a === d.hostId ? -1 : b === d.hostId ? 1 : (d.players[a].joinedAt || 0) - (d.players[b].joinedAt || 0); });
      var wa = "https://wa.me/?text=" + encodeURIComponent("Join my ITI CONNECT Snakes & Ladders room! 🎲\nCode: " + rm.code + "\n" + INVITE_BASE + rm.code + "&game=snakes");
      var h = '<div class="bg-box"><div class="ag-glass p-4 text-center space-y-3">';
      h += '<div class="flex items-center justify-between"><span class="text-sm font-extrabold">Snakes &amp; Ladders Room</span><button type="button" class="bg-sec" style="padding:.4rem .6rem" data-sl="leave">' + ico("x") + '</button></div>';
      h += '<div><div class="text-xs qa-t2 font-bold">ROOM CODE</div><div class="bg-code">' + rm.code + '</div></div>';
      var lobDf = (d.diff && DIFFS[d.diff]) ? d.diff : cfg.diff;
      var lobTags = (d.sprint ? "⚡ 50-Sq Sprint" : "🏁 Classic 100") + " · <b>" + DIFFS[lobDf].name + "</b>" + (d.fog ? " · 🌫️ Fog" : "") + (d.finishRule && d.finishRule !== "exact" ? (" · " + (d.finishRule === "bounce" ? "↩️ Bounce" : "🏁 Relaxed")) : "") + (d.egSlither ? " · 🐍 Endgame" : "");
      h += '<div class="text-xs qa-t2">' + lobTags + '</div>';
      h += '<div class="grid grid-cols-2 gap-2"><button type="button" class="bg-sec" data-sl="copy">' + ico("copy") + 'Copy Code</button>' +
        '<a class="bg-sec" style="text-decoration:none" target="_blank" rel="noopener" href="' + wa + '">' + ico("send") + 'WhatsApp</a></div>';
      h += '<div class="space-y-1.5 text-left">';
      var myIdxL = -1;
      for (var i = 0; i < d.maxPlayers; i++) {
        var u = uids[i], pPcL = (u && d.players[u] && d.players[u].piece) || "", pAvL = (u && d.players[u] && d.players[u].avatar) || "";
        if (pPcL && api.ensurePieceArt) api.ensurePieceArt(pPcL);
        if (pAvL && api.ensureAvatarArt) api.ensureAvatarArt(pAvL);
        if (u && u === rm.uid) myIdxL = i;
        var nmL = (u && d.players[u] && d.players[u].name) || "Player";
        h += '<div class="bg-pchip"><span class="lx-pawn" style="width:26px;height:26px;--c:' + cols[i] + ';--cd:' + shade(cols[i], -0.35) + ';display:grid;place-items:center">' +
          (u ? '<canvas class="cp-row-cv" data-col="' + esc(cols[i]) + '" data-pc="' + esc(pPcL) + '"></canvas>' : '') + '</span>' +
          (u ? '<span class="cp-lob-av" data-role-bot="0" data-av-i="' + i + '" data-av-me="' + (u === rm.uid ? 1 : 0) + '" data-av-n="' + esc(nmL) + '" data-av-id="' + esc(pAvL) + '">' + api.seatRoleHTML(false, nmL, i, u === rm.uid, pAvL) + '</span>' : '') +
          '<span class="flex-1 truncate">' +
          (u ? esc(nmL) + (u === rm.uid ? " (You)" : "") : '<span class="qa-t2">Waiting for friend…</span>') + '</span>' +
          (u && u === rm.uid && !rm.spectator ? '<button type="button" class="cp-lob-btn' + (cfg.lobPick ? " on" : "") + '" data-sl="lobpick">♟️ ' + esc(pPcL ? pieceLabelOf(pPcL) : "Piece") + '</button><button type="button" class="cp-lob-btn' + (cfg.lobAvPick ? " on" : "") + '" data-sl="lobavpick">🎭 ' + esc(pAvL ? avatarLabelOf(pAvL) : "Avatar") + '</button>' : '') + '</div>';
      }
      h += '</div>';
      if (cfg.lobPick && myIdxL >= 0 && !rm.spectator) {
        var myPcL = (d.players[rm.uid] && d.players[rm.uid].piece) || "";
        h += '<div class="cp-wrap" style="text-align:left;margin-top:6px">' + piecePickerInnerHTML("sl", myPcL, cols[myIdxL], true) + '</div>';
      }
      if (cfg.lobAvPick && myIdxL >= 0 && !rm.spectator) {
        var myAvL = (d.players[rm.uid] && d.players[rm.uid].avatar) || "";
        h += '<div class="cp-wrap" style="text-align:left;margin-top:6px">' + avatarPickerInnerHTML("sl", myAvL, true, cfg.avCat || "all") + '</div>';
      }
      if (rm.isHost) {
        h += '<button type="button" class="bg-cta" data-sl="onstart"' + (uids.length < 2 ? " disabled" : "") + '>' + ico("play") + 'Start Match (' + uids.length + '/' + d.maxPlayers + ')</button>';
      } else {
        h += '<div class="text-xs qa-t2">' + (rm.spectator ? "👁️ Watching lobby · match starts when host begins…" : "Waiting for host to start…") + '</div>';
      }
      h += '</div></div>';
      host.innerHTML = h; icons(); paintPiecePickers(host); paintAvatarPickers(host);
    }

    function slDie(idx) {
      var pl = st.players[idx], K = dkit();
      return '<div class="lx-dwrap lx-well' + (idx === st.turn ? "" : " idle") + '" id="sl-dw-' + idx + '" style="' + (K ? K.vars(pl.color) : "") + '">' +
        '<button type="button" id="sl-die-' + idx + '" class="lx-die" data-sl="roll" aria-label="Roll dice for ' + esc(pl.name) + '" disabled>' + (K ? K.cube("sl-cube-" + idx) : "") + '</button></div>';
    }
    function slCard(idx) {
      var pl = st.players[idx], isMe = idx === slHumanIdx(), local = slIsLocal();
      return '<div id="sl-chip-' + idx + '" class="lx-pc lx-emb sl-card' + (idx === st.turn ? " turn" : "") + (local && pl.pilot ? " is-pilot" : "") + '" style="--c:' + pl.color + ';--cd:' + shade(pl.color, -0.4) + '">' +
        '<div class="lx-avw"><div class="lx-av" data-av-i="' + idx + '" data-av-me="' + (isMe ? 1 : 0) + '" data-av-bot="' + (pl.bot ? 1 : 0) + '" data-av-n="' + esc(pl.name) + '" data-av-id="' + esc(pl.avatar || "") + '">' + api.avatarHTML(pl.name, idx, isMe, !!pl.bot, pl.avatar || "") + '</div><div class="lx-nm">' + esc(pl.name) + '</div></div>' +
        '<div class="lx-mid"><div class="sl-sq">Sq <b class="sl-pos">' + pl.pos + '</b></div><div class="sl-pbar"><i style="width:' + Math.min(100, Math.round(pl.pos / curMax * 100)) + '%"></i></div></div>' +
        slDie(idx) + '<span class="lx-tbar" aria-hidden="true"><i></i></span></div>';
    }
    function slCell(idx, top) {
      if (idx < 0 || idx >= st.players.length) return '<div></div>';
      var ft = '<div id="sl-pfoot-' + idx + '" class="lx-pfoot empty"></div>';
      return '<div class="lx-cell lx-ecell' + (top ? ' lx-tcell' : '') + '">' + (top ? ft + slCard(idx) : slCard(idx) + ft) + '</div>';
    }
    function renderGame() {
      resetFx();
      var n = st.players.length, K = dkit(); if (K) K.css();
      slRots = {};
      /* Ludo-style layout: 2 dice on top, board in the centre, 2 dice at the bottom (clockwise seats) */
      var topRow = n === 2 ? [0, -1] : [0, 1], botRow = n === 2 ? [-1, 1] : (n === 3 ? [-1, 2] : [3, 2]);
      /* Thumb-friendly: with one human (vs bots, or online) rotate the seats clockwise so YOUR dice sits bottom-right. Pass-and-play keeps the default. */
      var meIdx = slSingleHumanIdx();
      if (meIdx >= 0) {
        var cyc = function (i) { return n === 2 ? (i ? 2 : 0) : i; }, rot = (P.dpos === "left" ? 3 : 2) - cyc(meIdx), slots = [-1, -1, -1, -1], pi;   /* cycle: 0 TL, 1 TR, 2 BR, 3 BL */
        for (pi = 0; pi < n; pi++) slots[(cyc(pi) + rot + 4) % 4] = pi;
        topRow = [slots[0], slots[1]]; botRow = [slots[3], slots[2]];
        if (P.dpos === "center") { var opp = [], oi; for (oi = 1; oi < n; oi++) opp.push((meIdx + oi) % n); topRow = opp; botRow = [meIdx]; }   /* me alone, bottom centre */
      } else if (n === 2 && P.dpos !== "split") { topRow = [0]; botRow = [1]; }   /* same phone, 2 players: both dice in the chosen column */
      var rowH = function (arr, top) {
        return '<div class="lx-row ' + (top ? "lx-rt" : "lx-rb") + ' lx-enter' + (arr.length === 1 ? " sl-one" : arr.length === 3 ? " sl-three" : "") + '" style="animation-delay:' + (top ? ".05" : ".15") + 's' + (arr.length === 1 ? ";justify-content:" + (P.dpos === "left" ? "start" : P.dpos === "right" ? "end" : "center") : "") + (arr.length === 3 ? ";grid-template-columns:repeat(3,1fr)" : "") + '">' + arr.map(function (i) { return slCell(i, top); }).join("") + "</div>";
      };
      var h = '<div class="bg-box lx lx-gap lx-pdl' + (n <= 2 ? " lx-few" : "") + '" style="gap:3px">';
      h += '<div class="lx-top lx-enter"><button type="button" class="lx-ib" data-sl="quit" aria-label="Quit game">' + ico("x") + '</button>' +
        (rm ? '' : '<button type="button" class="lx-ib lx-pause-btn" data-sl="pause" aria-label="Pause match" title="Pause">' + ico("pause") + '</button>') +
        '<div id="sl-msg" class="lx-msg">' + esc(st.msg) + '</div>' +
        (rm ? '<span id="sl-spec-badge" class="lx-spec-pill" style="display:none"></span>' : '') + (st.showcase ? '<span class="lx-show-pill">📺 LIVE 2×</span>' : '') + (st.tournKey ? '<span class="lx-mbadge">' + bracketMatchLabel(st.tournKey) + '</span>' : '') + '<span id="sl-dbadge" class="sl-dbadge sl-d-' + curDiff + '">' + DIFFS[curDiff].name.toUpperCase() + (st.maxShifts > 0 ? ' · 🐍' + Math.max(0, st.maxShifts - (st.shiftsDone || 0)) : '') + '</span>' +
        '<button type="button" class="lx-ib" data-sl="rules" aria-label="Rules" title="How to Play">' + ico("help-circle") + '</button>' +
        '<button type="button" class="lx-ib studio" data-sl="studio" aria-label="Arena Studio" title="Arena Studio">' + ico("sparkles") + '</button>' +
        fsBtnHTML() +
        ((rm && rm.spectator) || st.showcase || (!rm && !st.players.some(function (pp) { return !pp.bot; })) ? "" : autoPillHTML("sl", "sl-auto-btn", slIsLocal())) + '</div>';
      h += rowH(topRow, true);
      h += '<div class="bg-cv-wrap ag-glass lx-enter' + (curRows === 5 ? " sl-sprint" : "") + '" style="animation-delay:.1s"><canvas id="sl-canvas" class="bg-cv"></canvas></div>';
      h += '<div class="sl-bar-row lx-enter" style="animation-delay:.12s"><div id="sl-race" class="sl-race" title="Live race to ' + curMax + '"></div></div>';
      h += rowH(botRow, false);
      h += '<div class="lx-util sl-util' + (rm ? '' : ' lx-util-c') + ' lx-enter" style="animation-delay:.18s">' +
        (rm ? onlineReactHTML("sl") : '') +
        quickToolsHTML("sl") + '</div>';
      h += '</div>';
      host.innerHTML = h; icons();
      cv = q("#sl-canvas", host); ctx = cv.getContext("2d");
      cv.addEventListener("click", function (ev) {
        if (!st || !size || st.paused || st.pendingNudge) return;
        var rc = cv.getBoundingClientRect(), shC = sizeH || boardH(size);
        var vx = (ev.clientX - rc.left) * (size / rc.width), vy = (ev.clientY - rc.top) * (shC / rc.height);
        var tx = (vx - cam.tx) / (cam.k || 1), ty = (vy - cam.ty) / (cam.k || 1);
        var sq = squareAtPoint(tx, ty, size);
        if (!sq) return;
        if (st.fog && !st.winner && Math.floor((sq - 1) / 10) > Math.floor(fogRow + 0.45)) {
          popText("🌫️ HIDDEN IN FOG", size / 2, shC * 0.34, "#c7d2fe", size * 0.048, 1100);
          playSfx("tap"); kickLoop(); return;
        }
        var kind = "", from = 0, to = 0, kk;
        if (st.crates && st.crates.indexOf(sq) >= 0) {
          var mcp = cellCenter(sq, size);
          addRing(mcp.x, mcp.y, "#c084fc", mcp.cw * 1.4, 560);
          popText("🎁 MYSTERY CRATE (Sq " + sq + ")", size / 2, Math.max(mcp.y - mcp.cw * 0.7, size * 0.14), "#e9d5ff", mcp.cw * 0.46, 1500);
          playSfx("tap"); vibrate("tap"); kickLoop(); return;
        }
        if (LADDERS[sq]) { kind = "ladder"; from = sq; to = LADDERS[sq]; }
        else if (SNAKES[sq]) { kind = "snake"; from = sq; to = SNAKES[sq]; }
        else {
          for (kk in LADDERS) if (LADDERS[kk] === sq) { kind = "ladder"; from = +kk; to = sq; break; }
          if (!kind) for (kk in SNAKES) if (SNAKES[kk] === sq) { kind = "snake"; from = +kk; to = sq; break; }
        }
        if (!kind) return;
        inspectFx = { kind: kind, from: from, to: to, t0: performance.now(), dur: 2200 };
        var mp = cellCenter(sq, size), diffN = Math.abs(to - from);
        popText((kind === "ladder" ? "🪜 " : "🐍 ") + from + " → " + to + (kind === "ladder" ? " (+" + diffN + ")" : " (-" + diffN + ")"), size / 2, Math.max(mp.y - mp.cw * 0.7, size * 0.14), kind === "ladder" ? "#86efac" : "#fca5a5", mp.cw * 0.52, 1650);
        playSfx("tap"); vibrate("tap"); kickLoop();
      });
      if (!off) { off = document.createElement("canvas"); offCtx = off.getContext("2d"); }
      offKey = "";
      st.players.forEach(function (p, i) { var k = dkit(); if (k) k.set(q("#sl-cube-" + i, host), slRot(i), p.lastDice || 1, false); });
      if (st.paused) { var pw0 = q(".bg-cv-wrap", host); if (pw0 && !pw0.querySelector(".lx-paused")) pw0.insertAdjacentHTML("beforeend", pauseOverlayHTML("sl")); var pb0 = q("[data-sl='pause']", host); if (pb0) { pb0.classList.add("on"); pb0.innerHTML = ico("play"); icons(); } }
      window.requestAnimationFrame(function () {
        resizeBoard(); updateHUD(); maybeBot(); kickLoop();
        if (st && !st.intro && size) {   /* one-time difficulty/format splash */
          st.intro = true; var DD = DIFFS[curDiff], shI = sizeH || boardH(size);
          var tag = (curMax === 50 ? "⚡ SPRINT 50 · " : "") + DD.name.toUpperCase() + (st.fog ? " 🌫️" : "");
          popText(tag, size / 2, shI * 0.46, DD.col, size * (curMax === 50 ? 0.068 : 0.078), 1700);
          if (curMapTag) popText(curMapTag, size / 2, shI * 0.64, "#fde68a", size * 0.048, 1700);
          if (curDiff !== "easy") flashBoard(curDiff === "hard" ? "239,68,68" : "251,191,36", 0.35, 700);
        }
      });
    }

    function renderResult() {
      slNudge(-1); slTimer.stop(); clearTimeout(slPilotT);
      var ranked = finRank(st, function (a, b) { return b.pos - a.pos; });
      var isCupChamp = false;
      if (st.tournKey && slBr && !st._brDone && ranked[0] && ranked[0].bid != null) {
        st._brDone = 1;
        var winBid = ranked[0].bid, mk = st.tournKey;
        if (mk === "sf1") { slBr.sf1.win = winBid; slBr.fin.a = winBid; }
        else if (mk === "sf2") { slBr.sf2.win = winBid; slBr.fin.b = winBid; }
        else if (mk === "fin") {
          slBr.fin.win = winBid; slBr.champ = winBid; isCupChamp = true;
          if (!slBr.players[winBid].bot) recordWeeklyLb("snakes", true, 100, slBr.players[winBid].name);
        }
        slBr.updatedAt = Date.now();
        saveJsonLS(SL_BR_KEY, slBr);
      } else if (st.tournKey === "fin" && slBr && slBr.champ >= 0) {
        isCupChamp = true;
      }
      var medals = ["🥇", "🥈", "🥉", "4️⃣"];
      var h = '<div class="bg-box"><div class="ag-glass p-4 text-center space-y-3">';
      h += '<div class="text-xs font-extrabold qa-t2 uppercase tracking-wider">' + (st.tournKey ? bracketMatchLabel(st.tournKey) : 'Snakes &amp; Ladders') + '</div>';
      h += '<div class="text-xl font-extrabold">' + esc(ranked[0].name) + (isCupChamp ? ' is Cup Champion! 👑🏆' : ' Wins! 🏆') + '</div>';
      h += podiumHTML(ranked, function (pl) { return pl.pos === curMax ? (curMax + " ★") : "Tile " + pl.pos; });
      h += slResultExtras(ranked);
      if (rm && rm.isHost) {
        var rmd = (rm.rematchDiff && DIFFS[rm.rematchDiff]) ? rm.rematchDiff : curDiff;
        rm.rematchDiff = rmd;
        h += '<div class="lx-rm-box"><div class="lx-rm-lbl">Rematch difficulty</div><div class="lx-rm-row">' +
          ["easy", "medium", "hard"].map(function (dk) {
            return '<button type="button" class="lx-rm-pill' + (rmd === dk ? " on" : "") + '" data-sl="rmdiff" data-k="' + dk + '">' + DIFFS[dk].name + '</button>';
          }).join("") + '</div></div>';
      } else if (rm && !rm.isHost) h += '<div class="text-xs qa-t2">Waiting if host starts a rematch…</div>';
      h += '<div class="grid grid-cols-2 gap-2 pt-1">' +
        (rm ? (rm.isHost ? '<button type="button" class="bg-cta" data-sl="onrematch">' + ico("rotate-ccw") + 'Rematch</button><button type="button" class="bg-sec" data-sl="leave">' + ico("log-out") + 'Leave</button>'
                         : '<button type="button" class="bg-cta col-span-2" data-sl="leave">' + ico("log-out") + 'Leave Room</button>') :
          (st.tournKey ? '<button type="button" class="bg-cta" data-sl="tr_open">' + ico("trophy") + (isCupChamp ? 'View Bracket' : 'Next Round') + '</button><button type="button" class="bg-sec" data-sl="tr_exit">' + ico("sliders-horizontal") + 'Setup</button>'
                       : '<button type="button" class="bg-cta" data-sl="start">' + ico("rotate-ccw") + 'Play Again</button><button type="button" class="bg-sec" data-sl="setup">' + ico("sliders-horizontal") + 'Setup</button>')) +
        '</div></div></div>';
      host.innerHTML = h; icons();
      paintPodiumTokens(host);
    }

    function renderBracket() {
      host.innerHTML = bracketHTML("sl", "Snakes & Ladders", slBr); icons();
    }
    function render() {
      if (!host) return;
      setPlaying(view === "game" && !!st, slExitToSetup);
      if (view === "lobby" && rm) renderLobby();
      else if (view === "bracket" && slBr) renderBracket();
      else if (view === "game" && st) renderGame();
      else if (view === "result" && st) renderResult();
      else { view = "setup"; renderSetup(); }
    }

    function slWowCss() {
      if (document.getElementById("sl-wow-style")) return;
      var R = "#quiz-arena-root ", t = document.createElement("style"); t.id = "sl-wow-style";
      t.textContent = [
        R + ".sl-dbadge{flex:none;font-size:10px;font-weight:900;letter-spacing:.07em;padding:4px 8px;border-radius:999px;color:#0b1020;white-space:nowrap;align-self:center}",
        R + ".sl-dbadge.sl-d-easy{background:#4ade80}",
        R + ".sl-dbadge.sl-d-medium{background:#fbbf24}",
        R + ".sl-dbadge.sl-d-hard, " + R + ".sl-dbadge.sl-stir{animation:slDPulse 1.1s ease-in-out infinite}",
        R + ".sl-dbadge.sl-d-hard{background:#f87171}",
        "@keyframes slDPulse{0%,100%{box-shadow:0 0 0 0 rgba(248,113,113,.65)}50%{box-shadow:0 0 0 7px rgba(248,113,113,0)}}",
        R + ".sl-dt.sl-d-easy.on{box-shadow:0 0 0 2px #4ade80,0 0 18px -4px #4ade80}",
        R + ".sl-dt.sl-d-medium.on{box-shadow:0 0 0 2px #fbbf24,0 0 18px -4px #fbbf24}",
        R + ".sl-dt.sl-d-hard.on{box-shadow:0 0 0 2px #f87171,0 0 20px -3px #ef4444}",
        R + ".sl-dnote{font-size:11px;text-align:center;opacity:.8;margin-top:6px;font-weight:700}",
        R + ".sl-pbar{height:4px;border-radius:99px;background:rgba(0,0,0,.3);overflow:hidden;margin-top:3px}",
        R + ".sl-pbar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#fde047,#fff);transition:width .45s ease}",
        R + ".sl-bar-row{display:flex;align-items:center;gap:6px;width:100%;max-width:520px;margin:0 auto}",
        R + ".sl-race{flex:1;min-width:0;display:flex;height:18px;border-radius:99px;overflow:hidden;border:1px solid var(--ag-bd);background:var(--ag-bg2)}",
        R + ".sl-race>div{display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:900;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6);transition:flex .5s ease}",
        R + ".sl-emos{display:flex;gap:4px;flex:none}",
        R + ".sl-emo{width:28px;height:26px;border-radius:9px;background:var(--ag-bg2);border:1px solid var(--ag-bd);font-size:14px;line-height:1;display:grid;place-items:center;transition:transform .12s}",
        R + ".sl-emo:active{transform:scale(.82)}",
        R + ".lx-fin{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:8;width:min(86%,260px);padding:12px 12px 10px;border-radius:18px;background:rgba(15,10,30,.92);border:2px solid #fde047;box-shadow:0 14px 40px rgba(0,0,0,.6),0 0 24px -4px #fbbf24;text-align:center;color:#fff;animation:lxFinIn .35s cubic-bezier(.2,1.3,.4,1)}",
        R + ".lx-fin-t{font-size:15px;font-weight:900;line-height:1.2}",
        R + ".lx-fin-s{font-size:11px;opacity:.75;margin:3px 0 9px;font-weight:700}",
        R + ".lx-fin-b{display:block;width:100%;padding:9px 8px;margin-top:6px;border-radius:12px;font-size:12.5px;font-weight:900;color:#fff;background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.4)}",
        R + ".lx-fin-b.go{background:linear-gradient(135deg,#f59e0b,#ea580c);border-color:#fde047}",
        "@keyframes lxFinIn{from{opacity:0;transform:translate(-50%,-50%) scale(.7)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}",
        R + ".lx-pc.done{opacity:.55!important;filter:grayscale(.55);transform:scale(.95)!important}",
        R + ".lx-pc[data-medal]::after{content:attr(data-medal);position:absolute;left:-4px;top:-9px;font-size:18px;line-height:1;z-index:6;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}",
        R + ".lx-dwrap:not(.lx-well).lx-nudge{animation:lxNudge .8s ease-in-out 3}",
        "@keyframes lxNudge{0%,100%{transform:rotate(0) scale(1)}20%{transform:rotate(-9deg) scale(1.12);box-shadow:0 0 18px 4px #fde047}40%{transform:rotate(8deg) scale(1.12)}60%{transform:rotate(-5deg) scale(1.06)}80%{transform:rotate(3deg)}}",
        /* ---- layout fixes: board stays inside the screen, turn-timer bar stays inside its card, race bar always readable ---- */
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-box.lx{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 4px);overflow:visible}",
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-cv-wrap{width:min(100%,calc(100vh - 232px),calc(100vw - 2px));width:min(100%,calc(100dvh - 232px),calc(100vw - 2px));min-width:260px;max-width:610px;margin:0 auto;flex:none;position:relative;z-index:1;contain:layout paint}",
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-cv-wrap.has-scroll{width:min(100vw,calc(100vh - 212px));width:min(100vw,calc(100dvh - 212px));max-width:630px}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint{aspect-ratio:10/5.8!important;max-width:620px}",
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint{width:min(100vw,calc((100dvh - 224px) / 0.58),620px)!important}",
        R + "#ag-pane-snakes .bg-cv-wrap.has-scroll{box-shadow:none!important;border-radius:0!important;overflow:visible!important;background:transparent!important;border:0!important}",
        "#quiz-arena-root.as-fs #ag-pane-snakes .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 224px),calc(100vw - 2px));width:min(100%,calc(100dvh - 224px),calc(100vw - 2px));max-width:610px}",
        "#quiz-arena-root.as-fs #ag-pane-snakes .bg-cv-wrap.has-scroll:not(.sl-sprint){width:min(100vw,calc(100vh - 204px));width:min(100vw,calc(100dvh - 204px));max-width:630px}",
        R + "#ag-pane-snakes .lx-pc.lx-emb{margin-right:0;padding-right:8px;min-width:0;transition:padding-right .2s ease}",
        R + "#ag-pane-snakes .lx-pc.lx-emb.lx-has-tbar{padding-right:19px}",
        R + "#ag-pane-snakes .lx-pc.lx-emb .lx-tbar{right:5px;width:7px;top:6px;bottom:6px}",
        R + "#ag-pane-snakes .lx-row.sl-three .lx-pc.lx-emb{margin-right:0;padding-right:5px}",
        R + "#ag-pane-snakes .lx-row.sl-three .lx-pc.lx-emb.lx-has-tbar{padding-right:14px}",
        R + "#ag-pane-snakes .lx-row.sl-three .lx-tbar{right:3px;width:6px}",
        R + "#ag-pane-snakes .lx-few .lx-pc.lx-emb{margin-right:0;padding-right:12px}",
        R + "#ag-pane-snakes .lx-few .lx-pc.lx-emb.lx-has-tbar{padding-right:22px}",
        R + "#ag-pane-snakes .lx-few .lx-tbar{right:7px}",
        R + "#ag-pane-snakes .lx-emb .lx-nm{font-size:9px}",
        R + "#ag-pane-snakes .lx-top," + R + "#ag-pane-snakes .lx-row{padding:0 4px;max-width:100%;box-sizing:border-box}",
        R + "#ag-pane-snakes .sl-bar-row{position:relative;z-index:5;flex:none;box-sizing:border-box;max-width:min(100%,calc(100vw - 8px))}",
        R + "#ag-pane-snakes .sl-race{height:18px;min-width:96px}",
        R + "#ag-pane-snakes .sl-race>div{min-width:22px;overflow:hidden;font-size:9.5px;white-space:nowrap}",
        R + "#ag-pane-snakes .sl-util{width:100%;max-width:520px;margin:0 auto}"
      ].join("");
      document.head.appendChild(t);
    }

    registerGame("snakes", {
      mount: function (el) {
        host = el; slWowCss();
        if (!window._slKeysBound) {
          window._slKeysBound = true;
          document.addEventListener("keydown", function (e) {
            if (!st || view !== "game" || !host || !host.offsetParent || e.ctrlKey || e.metaKey || e.altKey) return;
            if (document.getElementById("ag-rules-modal") || document.getElementById("ag-hist-modal") || document.getElementById("ag-lb-modal")) return;
            var tg = (e.target && e.target.tagName) || ""; if (tg === "INPUT" || tg === "TEXTAREA" || tg === "BUTTON") return;
            if (e.code === "Escape" && (root && root.classList.contains("as-fs"))) return;
            if ((e.code === "KeyP" || e.code === "Escape") && !rm && !st.winner) { e.preventDefault(); slSetPaused(!st.paused); return; }
            if (st.paused) return;
            if (e.code === "Space" && canRollNow() && !st.pendingNudge) { e.preventDefault(); rollDice(); }
            else if (e.code === "KeyG" && canRollNow()) slUseCard("gold");
            else if (e.code === "KeyS" && canRollNow()) slUseCard("shield");
            else if (e.code === "KeyN" && canRollNow()) slUseCard("nudge");
          });
        }
        host.addEventListener("click", function (e) {   /* tap anywhere on the active player's card to roll */
          var cd = e.target.closest && e.target.closest(".lx-pc.turn");
          if (cd && host.contains(cd) && !e.target.closest("[data-sl]")) { var dd = cd.querySelector(".lx-die"); if (dd && !dd.disabled) dd.click(); }
        });
        host.addEventListener("click", function (e) {
          var b = e.target.closest && e.target.closest("[data-sl]");
          if (!b || !host.contains(b)) return;
          var a = b.getAttribute("data-sl"), k = b.getAttribute("data-k");
          if (a === "mode") {
            cfg.mode = k;
            if (k === "ai") cfg.names = ["You", "Bot 1", "Bot 2", "Bot 3"];
            else if (k === "local") cfg.names = ["Player 1", "Player 2", "Player 3", "Player 4"];
            playSfx("click"); renderSetup();
          } else if (a === "diff") { cfg.diff = DIFFS[k] ? k : "easy"; try { localStorage.setItem("iti_sl_diff", cfg.diff); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "crates") { cfg.crates = !cfg.crates; try { localStorage.setItem("iti_sl_crates", cfg.crates ? "1" : "0"); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "sprint") { cfg.sprint = k === "1"; try { localStorage.setItem("iti_sl_sprint", cfg.sprint ? "1" : "0"); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "fog") { cfg.fog = !cfg.fog; try { localStorage.setItem("iti_sl_fog", cfg.fog ? "1" : "0"); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "finrule" && (k === "exact" || k === "bounce" || k === "relaxed")) { cfg.finishRule = k; try { localStorage.setItem("iti_sl_fin", k); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "mapmode" && (k === "classic" || k === "daily" || k === "random")) { cfg.mapMode = k; try { localStorage.setItem("iti_sl_map", k); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "shuffle") { cfg.mapMode = "random"; cfg.randSeed = Math.floor(10000 + Math.random() * 90000); try { localStorage.setItem("iti_sl_map", "random"); } catch (e) { } playSfx("preset"); vibrate("tap"); renderSetup(); }
          else if (a === "count") { cfg.count = +k; playSfx("click"); renderSetup(); }
          else if (a === "pick") { cfg.pick = cfg.pick === +k ? null : +k; playSfx("click"); renderSetup(); }
          else if ((a === "color" || a === "qcolor") && cfg.pick != null) {
            var slCl = slColors(), oldC = hex6(slCl[cfg.pick]), newC = hex6(k), effN = cfg.mode === "tourn" ? 4 : cfg.count, j2;
            for (j2 = 0; j2 < effN; j2++) {
              if (j2 !== cfg.pick && hex6(slCl[j2]) === newC) { cfg.custom[j2] = oldC; break; }
            }
            cfg.custom[cfg.pick] = newC; playSfx("click"); renderSetup();
          }
          else if (a === "cpmore") { cfg.moreShades = !cfg.moreShades; playSfx("click"); renderSetup(); }
          else if (a === "colorreset" && cfg.pick != null) { delete cfg.custom[cfg.pick]; delete cfg.pieces[cfg.pick]; delete cfg.avatars[cfg.pick]; saveSeatPieces(SL_PC_KEY, cfg.pieces); saveSeatPieces(SL_AV_KEY, cfg.avatars); playSfx("click"); renderSetup(); }
          else if (a === "piece" && cfg.pick != null) {
            if (k) { cfg.pieces[cfg.pick] = k; if (api.ensurePieceArt) api.ensurePieceArt(k); } else delete cfg.pieces[cfg.pick];
            saveSeatPieces(SL_PC_KEY, cfg.pieces);
            playSfx("click"); renderSetup();
          }
          else if (a === "avatar" && cfg.pick != null) {
            if (k) { cfg.avatars[cfg.pick] = k; if (api.ensureAvatarArt) api.ensureAvatarArt(k); } else delete cfg.avatars[cfg.pick];
            saveSeatPieces(SL_AV_KEY, cfg.avatars);
            playSfx("click"); renderSetup();
          }
          else if (a === "avcat") { cfg.avCat = k || "all"; playSfx("tab"); renderSetup(); }
          else if (a === "mixpieces") {
            cfg.pieces = mixUniquePieces(cfg.mode === "tourn" ? 4 : cfg.count);
            saveSeatPieces(SL_PC_KEY, cfg.pieces);
            playSfx("preset"); vibrate("tap"); renderSetup();
          }
          else if (a === "mixavatars") {
            cfg.avatars = mixUniqueAvatars(cfg.mode === "tourn" ? 4 : cfg.count);
            saveSeatPieces(SL_AV_KEY, cfg.avatars);
            playSfx("preset"); vibrate("tap"); renderSetup();
          }
          else if (a === "lobpick" && rm && !rm.spectator) { cfg.lobPick = !cfg.lobPick; if (cfg.lobPick) cfg.lobAvPick = false; playSfx("click"); renderLobby(); }
          else if (a === "lobavpick" && rm && !rm.spectator) { cfg.lobAvPick = !cfg.lobAvPick; if (cfg.lobAvPick) cfg.lobPick = false; playSfx("click"); renderLobby(); }
          else if (a === "lobavcat" && rm && !rm.spectator) { cfg.avCat = k || "all"; playSfx("tab"); renderLobby(); }
          else if (a === "lobpiece" && rm && !rm.spectator) {
            cfg.myPiece = k || ""; lsSet("iti_ag_mypiece_v1", cfg.myPiece);
            if (cfg.myPiece && api.ensurePieceArt) api.ensurePieceArt(cfg.myPiece);
            cfg.lobPick = false; playSfx("click");
            var puS = {}; puS["players." + rm.uid + ".piece"] = cfg.myPiece;
            rm.F.updateDoc(rm.ref, puS).catch(function () { });
            renderLobby();
          }
          else if (a === "lobavatar" && rm && !rm.spectator) {
            cfg.myAvatar = k || ""; lsSet("iti_ag_myavatar_v1", cfg.myAvatar);
            if (cfg.myAvatar && api.ensureAvatarArt) api.ensureAvatarArt(cfg.myAvatar);
            cfg.lobAvPick = false; playSfx("click");
            var auS = {}; auS["players." + rm.uid + ".avatar"] = cfg.myAvatar || (api.getAvatar ? api.getAvatar() : "");
            rm.F.updateDoc(rm.ref, auS).catch(function () { });
            renderLobby();
          }
          else if (a === "start") { playSfx("click"); startOfflineMatch(); }
          else if (a === "create") { playSfx("click"); createOnlineRoom(); }
          else if (a === "join") { playSfx("click"); joinOnlineRoom((q("#sl-code-in", host) || {}).value, false); }
          else if (a === "watch") { playSfx("click"); joinOnlineRoom((q("#sl-code-in", host) || {}).value, true); }
          else if (a === "lb") { api.showLeaderboard("snakes"); }
          else if (a === "egslither") { cfg.egSlither[cfg.diff] = !egSlitherOnFor(cfg.diff); saveSlEg(); playSfx("click"); renderSetup(); }
          else if (a === "showcase") { cfg.showcase = !cfg.showcase; playSfx("click"); renderSetup(); }
          else if (a === "loc_bot") { var lbi = +k; cfg.localBots[lbi] = !cfg.localBots[lbi]; playSfx("click"); renderSetup(); }
          else if (a === "tr_bot") { var bi = +k; cfg.bots[bi] = !cfg.bots[bi]; playSfx("click"); renderSetup(); }
          else if (a === "tr_open" && slBr) { playSfx("click"); view = "bracket"; render(); }
          else if (a === "tr_play") { playSfx("click"); startSlBracketMatch(); }
          else if (a === "tr_sim" && slBr) {
            var smk = nextBracketMatch(slBr), sm0 = smk && slBr[smk];
            if (sm0 && slBr.players[sm0.a] && slBr.players[sm0.b]) {
              var wB = Math.random() < 0.5 ? sm0.a : sm0.b;
              sm0.win = wB;
              if (smk === "sf1") slBr.fin.a = wB;
              else if (smk === "sf2") slBr.fin.b = wB;
              else if (smk === "fin") slBr.champ = wB;
              slBr.updatedAt = Date.now(); saveJsonLS(SL_BR_KEY, slBr);
              playSfx("home"); renderBracket();
            }
          }
          else if (a === "tr_new") { slBr = null; saveJsonLS(SL_BR_KEY, null); showcaseSpeedOff(); st = null; cfg.mode = "tourn"; playSfx("click"); view = "setup"; render(); }
          else if (a === "tr_clear") { slBr = null; saveJsonLS(SL_BR_KEY, null); playSfx("click"); renderSetup(); }
          else if (a === "tr_exit") { showcaseSpeedOff(); st = null; playSfx("click"); view = "setup"; render(); }
          else if (a === "onstart") { playSfx("click"); startOnlineMatch(false); }
          else if (a === "onrematch") { playSfx("click"); startOnlineMatch(true); }
          else if (a === "rmdiff" && rm && rm.isHost && DIFFS[k]) { rm.rematchDiff = k; playSfx("click"); renderResult(); }
          else if (a === "history") { api.showHistory("snakes"); }
          else if (a === "resume") { playSfx("click"); slResumeMatch(); }
          else if (a === "discard") { slClearSave(); playSfx("click"); renderSetup(); }
          else if (a === "rejoin") { cfg.mode = "online"; cfg.code = k || ""; playSfx("click"); renderSetup(); joinOnlineRoom(k); }
          else if (a === "dismiss_rejoin") { clearOnlineRoom("snakes"); playSfx("click"); renderSetup(); }
          else if (a === "pause") { playSfx("click"); slSetPaused(!(st && st.paused)); }
          else if (a === "resume_pause") { playSfx("click"); slSetPaused(false); }
          else if (a === "quit_now") { playSfx("click"); slExitToSetup(); }
          else if (a === "nudgepick") { slResolveNudge(k); }
          else if (a === "qmute") { setPref("mute", !P.mute); if (!P.mute) playSfx("click"); syncQuickTools(host); }
          else if (a === "qspeed") { cycleSpeed(); syncQuickTools(host); }
          else if (a === "copy" && rm) { copyText(rm.code); playSfx("click"); }
          else if (a === "leave") { playSfx("click"); leaveOnline(); }
          else if (a === "setup") { playSfx("click"); showcaseSpeedOff(); st = null; view = "setup"; render(); }
          else if (a === "studio") { toggleInGameStudio(); }
          else if (a === "rules") { api.showRules("snakes"); }
          else if (a === "card") { var cpi = b.getAttribute("data-p"); if (canRollNow() && (cpi == null || +cpi === st.turn)) slUseCard(k); }
          else if (a === "fincont") { playSfx("click"); slFinContinue(); }
          else if (a === "finend") { playSfx("click"); slFinEnd(); }
          else if (a === "roll") { rollDice(); }
          else if (a === "automode") {
            var loc = slIsLocal(), nxt = autoNext(autoModeNow(loc), loc);
            if (st) { st.afkPilot = false; st.afkCount = 0; }
            setPref("autoMode", nxt); playSfx("click");
            if (st && size) popText(nxt === "pilot" ? "🤖 PILOT ON" : (nxt === "smart" ? "⚡ SMART AUTO" : "✋ AUTO OFF"), size / 2, (sizeH || boardH(size)) * 0.45, nxt === "pilot" ? "#34d399" : "#fde047", size * 0.056, 950);
            if (st) updateHUD();
          } else if (a === "seatpilot") {
            if (!st || !slIsLocal()) return;
            var spIdx = +k, spPl = st.players[spIdx];
            if (!spPl || spPl.done) return;
            spPl.pilot = !spPl.pilot; playSfx("click"); vibrate("tap");
            if (size) popText((spPl.pilot ? "🤖 " : "✋ ") + spPl.name.toUpperCase() + (spPl.pilot ? " PILOT" : " MANUAL"), size / 2, (sizeH || boardH(size)) * 0.45, spPl.pilot ? "#34d399" : "#fde047", size * 0.05, 950);
            updateHUD();
          } else if (a === "imback") {
            if (st && slIsLocal()) {
              var curP = st.players[st.turn];
              if (curP) curP.pilot = false;
              playSfx("click"); if (size && curP) popText("✋ " + curP.name.toUpperCase() + " MANUAL", size / 2, (sizeH || boardH(size)) * 0.45, "#fde047", size * 0.05, 950);
              updateHUD();
            } else {
              if (st) { st.afkPilot = false; st.afkCount = 0; }
              if (autoModeNow() === "pilot") setPref("autoMode", "smart");
              playSfx("click"); if (st && size) popText("✋ BACK IN CONTROL", size / 2, (sizeH || boardH(size)) * 0.45, "#fde047", size * 0.052, 950);
              if (st) updateHUD();
            }
          }
          else if (a === "emo") { sendEmoji(k); }
          else if (a === "quit") {
            var now = Date.now();
            if (now - quitT < 2500) {
              var backBrS = !!(st && st.tournKey && slBr);
              gen++; slNudge(-1); slTimer.stop(); clearTimeout(slPilotT); clearTimeout(diceT); clearTimeout(botT);
              setAgPaused(false);
              if (st && st.showcase) showcaseSpeedOff();
              if (rm) leaveOnline(); else { slClearSave(); st = null; view = backBrS ? "bracket" : "setup"; render(); }
            } else {
              quitT = now; var keepMsg = st && st.msg, qg = gen; setMsg("Tap ✕ again to quit");
              setTimeout(function () { if (qg === gen && st && st.msg === "Tap ✕ again to quit") setMsg(keepMsg || ""); }, 2500);
            }
          }
        });
        host.addEventListener("change", function (e) {
          if (!(e.target.getAttribute && e.target.getAttribute("data-sl-cc")) || cfg.pick == null) return;
          var v = hex6(e.target.value), cl = slColors(), oldC = hex6(cl[cfg.pick]), effN2 = cfg.mode === "tourn" ? 4 : cfg.count, j;
          for (j = 0; j < effN2; j++) if (j !== cfg.pick && hex6(cl[j]) === v) { cfg.custom[j] = oldC; break; }
          cfg.custom[cfg.pick] = v;
          renderSetup();
        });
        host.addEventListener("input", function (e) {
          var idx = e.target.getAttribute && e.target.getAttribute("data-sl-name");
          if (idx != null) cfg.names[+idx] = e.target.value.slice(0, 14);
          if (e.target.getAttribute("data-sl-myname")) cfg.myName = e.target.value.slice(0, 14);
          if (e.target.id === "sl-code-in") { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4); cfg.code = e.target.value; }
        });
        api.subscribe(function (_, key) {
          if (key === "palette" || key === "all") {
            if (key === "palette") cfg.custom = {};
            var cols = slColors();
            if (st && view === "game") { st.players.forEach(function (p, i) { p.color = cols[i]; }); updateHUD(); }
            else if (view === "setup") renderSetup();
            else if (view === "lobby" && rm) renderLobby();
          }
          if (key === "mute" || key === "speed" || key === "all") syncQuickTools(host);
          if ((key === "cam" || key === "camPow") && st && view === "game") { if (camModeNow() === "off") { cam.hold = null; st._camZoom = false; } kickLoop(); }
          if ((key === "eco" || key === "all") && cv && view === "game") { offKey = ""; geoT = -1; resizeBoard(); }
          if ((key === "autoMode" || key === "autoMove" || key === "powerCards" || key === "all") && st && view === "game") { updateHUD(); }
          if (key === "dpos" && st && view === "game" && !st.busy && !st.winner) { renderGame(); }
          if (view === "game" && (key === "board" || key === "frameArt" || key === "all")) {
            offKey = ""; resizeBoard();
          } else if (view === "game" && (key === "style" || key === "piece" || key === "palette" || key === "theme" || key === "snake" || key === "ladder" || key === "slHeadArt" || key === "slLadderArt" || key === "pieceArt" || key === "centerArt" || key === "diceArt")) {
            offKey = ""; drawFrame();
          } else if ((view === "setup" || view === "lobby") && (key === "style" || key === "piece" || key === "pieceArt" || key === "palette" || key === "avatar" || key === "all")) {
            paintPiecePickers(host); paintAvatarPickers(host);
          }
        });
        render();
      },
      onShow: function () { setPlaying(view === "game" && !!st, slExitToSetup); if (view === "game" && st) { if (st.showcase && !st.winner) showcaseSpeedOn(); if (st.paused) setAgPaused(true); else { updateHUD(); maybeBot(); } } resizeBoard(); kickLoop(); },
      onHide: function () { slNudge(-1); slTimer.stop(); clearTimeout(slPilotT); clearTimeout(botT); if (st && st.showcase) showcaseSpeedOff(); if (lraf) { window.cancelAnimationFrame(lraf); lraf = 0; } }
    });
  })();

  /* =====================================================================
   * GAME 2: LUDO ARENA v3 (Arena Studio: 10 Themes, 8 Pieces, 6 Dice Skins,
   * 5 Palettes, 5 Trail FX, 3 Center Emblems + Mid-Game Live Customization)
   * ===================================================================== */
  (function () {
    var SEAT_NAMES = ["Red", "Green", "Yellow", "Blue"];
    var COLOR_NAMES = ["Red", "Orange", "Yellow", "Green", "Cyan", "Blue", "Purple", "Pink", "White", "Grey", "Black"];
    function isColorName(n) { return COLOR_NAMES.indexOf(n) >= 0; }
    function seatName(seat) {   /* default player name follows the colour actually on screen (palettes / custom colours move seats around) */
      var m = /^#?([0-9a-f]{6})$/i.exec(String(seatColors()[seat] || "")); if (!m) return SEAT_NAMES[seat];
      var n = parseInt(m[1], 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h;
      if (d < 0.12) return mx > 0.8 ? "White" : (mx < 0.25 ? "Black" : "Grey");
      h = (mx === r ? ((g - b) / d + 6) % 6 : (mx === g ? (b - r) / d + 2 : (r - g) / d + 4)) * 60;
      return h < 15 || h >= 345 ? "Red" : h < 40 ? "Orange" : h < 70 ? "Yellow" : h < 180 ? "Green" : h < 195 ? "Cyan" : h < 260 ? "Blue" : h < 290 ? "Purple" : "Pink";
    }
    var START_IDX = [0, 13, 26, 39];
    var SAFE_TRACK = [0, 8, 13, 21, 26, 34, 39, 47];

    var TRACK = [
      [1,6],[2,6],[3,6],[4,6],[5,6],
      [6,5],[6,4],[6,3],[6,2],[6,1],[6,0],
      [7,0],
      [8,0],[8,1],[8,2],[8,3],[8,4],[8,5],
      [9,6],[10,6],[11,6],[12,6],[13,6],[14,6],
      [14,7],
      [14,8],[13,8],[12,8],[11,8],[10,8],[9,8],
      [8,9],[8,10],[8,11],[8,12],[8,13],[8,14],
      [7,14],
      [6,14],[6,13],[6,12],[6,11],[6,10],[6,9],
      [5,8],[4,8],[3,8],[2,8],[1,8],[0,8],
      [0,7],[0,6]
    ];
    var HOME_LANES = [
      [[1,7],[2,7],[3,7],[4,7],[5,7]],
      [[7,1],[7,2],[7,3],[7,4],[7,5]],
      [[13,7],[12,7],[11,7],[10,7],[9,7]],
      [[7,13],[7,12],[7,11],[7,10],[7,9]]
    ];
    var YARD_SPOTS = [
      [[1.8,1.8],[4.2,1.8],[1.8,4.2],[4.2,4.2]],
      [[10.8,1.8],[13.2,1.8],[10.8,4.2],[13.2,4.2]],
      [[10.8,10.8],[13.2,10.8],[10.8,13.2],[13.2,13.2]],
      [[1.8,10.8],[4.2,10.8],[1.8,13.2],[4.2,13.2]]
    ];
    var FINISH_SPOTS = [
      [[6.35,7.1],[6.35,7.9],[6.6,7.5],[6.15,7.5]],
      [[7.1,6.35],[7.9,6.35],[7.5,6.6],[7.5,6.15]],
      [[8.65,7.1],[8.65,7.9],[8.4,7.5],[8.85,7.5]],
      [[7.1,8.65],[7.9,8.65],[7.5,8.4],[7.5,8.85]]
    ];
    var YARDS = [[0, 0], [9, 0], [9, 9], [0, 9]];
    var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
    var FACE_ROT = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
    var REDUCE = false;
    try { REDUCE = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { }

    var host = null, view = "setup";
    var LD_RULES_KEY = "iti_ld_rules_v1";
    function loadLdRules() {
      var o = loadJsonLS(LD_RULES_KEY) || {};
      return { rush: !!o.rush, capUnlock: !!o.capUnlock, blockade: !!o.blockade, suddenDeath: !!o.suddenDeath, crates: !!o.crates };
    }
    function saveLdRules() {
      saveJsonLS(LD_RULES_KEY, { rush: !!cfg.rush, capUnlock: !!cfg.capUnlock, blockade: !!cfg.blockade, suddenDeath: !!cfg.suddenDeath, crates: !!cfg.crates });
    }
    var initR = loadLdRules();
    var RUSH_ROUNDS = 15, SUDDEN_TURN = 35;
    var LD_BR_KEY = "iti_ld_bracket_v1", ldBr = loadJsonLS(LD_BR_KEY);
    var LD_PC_KEY = "iti_ld_pieces_v1", LD_AV_KEY = "iti_ld_avatars_v1";
    var cfg = { mode: "ai", turbo: true, teams: false, rush: initR.rush, capUnlock: initR.capUnlock, blockade: initR.blockade, suddenDeath: initR.suddenDeath, crates: initR.crates, showcase: false, count: 2, seatOff: 0, myName: savedName(), myPiece: ls("iti_ag_mypiece_v1") || "", myAvatar: ls("iti_ag_myavatar_v1") || "", names: ["You", "Bot 1", "Bot 2", "Bot 3"], bots: [false, true, true, true], localBots: [false, false, false, false], code: "", custom: {}, pieces: loadSeatPieces(LD_PC_KEY), avatars: loadSeatPieces(LD_AV_KEY), pick: null, avCat: "all", moreShades: false, lobPick: false, lobAvPick: false };
    var st = null, rm = null, busy = false;
    var cv = null, ctx = null, off = null, offCtx = null, offKey = "", size = 0, fullSz = 0, dpr = 1, padX = 0, padY = 0;
    var dprCap = 2.5, prevNow = 0, slowN = 0, lastDprT = 0; /* adaptive HD: starts sharp, steps down by itself if frames get slow */
    var raf = 0, lastT = 0, botT = 0, diceT = 0, quitT = 0, particles = [];
    var ldCam = { k: 1, x: 0, y: 0, tx: 0, ty: 0, hold: null, until: 0 }, ldTexts = [], stepGlows = [], fxCards = [], ldSlashes = [], ldComet = [], ldHitstopUntil = 0;
    function ldCamReset() { ldCam.k = 1; ldCam.x = 0; ldCam.y = 0; ldCam.tx = 0; ldCam.ty = 0; ldCam.hold = null; ldCam.until = 0; }
    function ldCamFocus(x, y, scale, holdMs) {
      if (REDUCE || camModeNow() === "off") return;
      ldCam.hold = { x: x, y: y, k: scaleCam(scale || 1.42) };
      ldCam.until = performance.now() + api.dur(holdMs || 950);
      kickLoop();
    }
    function ldCamTick(now, activeAnim) {
      if (!size || REDUCE) { ldCamReset(); return; }
      var cm = camModeNow(), a = null, tk = 1;
      if (cm !== "off" && st) {
        if (activeAnim && st._camZoom) {
          a = activeAnim; tk = scaleCam(st._camScale || 1.34);
        } else if (ldCam.hold && now < ldCam.until) {
          a = ldCam.hold; tk = ldCam.hold.k || 1.42;
        } else {
          ldCam.hold = null;
        }
      } else {
        ldCam.hold = null;
      }
      ldCam.k += (tk - ldCam.k) * (a ? 0.12 : 0.15);
      if (a) {
        if (ldCam.x === 0 && ldCam.y === 0) { ldCam.x = a.x; ldCam.y = a.y; }
        ldCam.x += (a.x - ldCam.x) * 0.18; ldCam.y += (a.y - ldCam.y) * 0.18;
      }
      if (!a && ldCam.k < 1.004) { ldCam.k = 1; ldCam.x = 0; ldCam.y = 0; ldCam.tx = 0; ldCam.ty = 0; return; }
      var full = fullSz || (size + padX * 2);
      ldCam.tx = Math.max(full * (1 - ldCam.k), Math.min(0, full / 2 - (ldCam.x + padX) * ldCam.k));
      ldCam.ty = Math.max(full * (1 - ldCam.k), Math.min(0, full / 2 - (ldCam.y + padY) * ldCam.k));
    }
    function ldPop(txt, x, y, col, dur) {
      if (!size) return;
      ldTexts.push({ txt: txt, x: Math.max(size * 0.16, Math.min(size * 0.84, x)), y: Math.max(size * 0.1, y), col: col || "#fde047", t0: performance.now(), dur: dur || 1080 });
    }
    function ldFlyCard(x, y, kind, seat) {
      if (!size || REDUCE) return;
      var corners = [[0.22, -0.04], [0.78, -0.04], [0.78, 1.04], [0.22, 1.04]];
      var vs = seat != null ? ((seat + ldRotQ()) % 4) : -1;
      var cc = (vs >= 0 && corners[vs]) ? corners[vs] : [0.5, 1.03];
      fxCards.push({ x: x, y: y, tx: size * cc[0], ty: size * cc[1], kind: kind, t0: performance.now(), dur: 760 });
    }
    var gen = 0;
    function later(fn, ms) { var g = gen; function run() { if (g !== gen) return; if (st && st.paused) { setTimeout(run, 120); return; } fn(); } return setTimeout(run, ms); }
    var dieRots = {}, lastTurnShown = -1, resizeBound = false, perDie = false;
    function rotOf(i) { i = i || 0; return dieRots[i] || (dieRots[i] = { x: 0, y: 0 }); }
    function dieEl(i) { return q(perDie ? "#ld-die-" + i : "#ld-die", host); }
    function dwEl(i) { return q(perDie ? "#ld-dw-" + i : ".lx-dwrap", host); }

    if (pendingInvite && pendingInvite.game === "ludo") {
      cfg.mode = "online"; cfg.code = pendingInvite.code;
    }

    function seatColors() { var c = getPalette(), k; if (!rm && cfg.mode !== "online") for (k in cfg.custom) c[+k] = cfg.custom[k]; return c; }

    /* ---------------------------------------------------------------
     * Styles (scoped under #quiz-arena-root, prefix lx- + 6 Dice Skins)
     * --------------------------------------------------------------- */
    function lxCss() {
      if (document.getElementById("lx-style")) return;
      var R = "#quiz-arena-root ", c = [
        R + ".lx{max-width:30rem;margin:0 auto;color:var(--ag-tx)}",
        R + ".ag-playing .lx{max-width:none}",
        R + ".lx *{box-sizing:border-box}",
        R + ".lx button," + R + ".lx input{font-family:inherit;color:inherit}",
        R + ".lx button{cursor:pointer;-webkit-tap-highlight-color:transparent}",
        R + ".lx button:disabled{cursor:default}",
        R + ".lx-gap{display:flex;flex-direction:column;gap:10px}",
        R + ".lx-enter{animation:lxEnter .55s cubic-bezier(.2,.9,.3,1.1) both}",

        /* hero */
        R + ".lx-hero{position:relative;overflow:hidden;border-radius:22px;padding:18px 16px;color:#fff;border:1px solid rgba(255,255,255,.14);background:radial-gradient(120% 100% at 90% -10%,rgba(251,191,36,.38),transparent 55%),radial-gradient(90% 90% at -10% 110%,rgba(56,189,248,.32),transparent 55%),radial-gradient(70% 70% at 50% 125%,rgba(239,68,68,.25),transparent 60%),linear-gradient(160deg,#1e1b4b,#0b1020);box-shadow:0 18px 40px -18px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.18)}",
        R + ".lx-hero-in{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px}",
        R + ".lx-kick{font-size:10.5px;font-weight:800;letter-spacing:.3em;color:#fde68a;opacity:.9}",
        R + ".lx-title{font-size:40px;line-height:.95;font-weight:900;letter-spacing:.03em;margin-top:4px;background:linear-gradient(180deg,#fff,#fde68a 55%,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}",
        R + ".lx-title span{display:block;font-size:15px;letter-spacing:.55em;margin-top:7px;background:linear-gradient(90deg,#ef4444,#facc15,#22c55e,#38bdf8);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}",
        R + ".lx-sub{font-size:12px;font-weight:600;color:#cbd5e1;margin-top:9px}",
        R + ".lx-orb{position:absolute;z-index:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,currentColor 58%);box-shadow:0 0 16px currentColor;animation:lxDrift 6s ease-in-out infinite}",
        R + ".lx-hero .lx-die{--s:62px;margin:6px 10px 6px 0}",

        /* setup controls */
        R + ".lx-card{padding:14px}",
        R + ".lx-lbl{font-size:10.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--ag-t2);margin:0 0 6px}",
        R + ".lx-g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
        R + ".lx-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}",
        R + ".lx-tile{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:10px 4px 9px;border-radius:16px;background:var(--ag-bg2);border:1.5px solid var(--ag-bd);text-align:center;transition:transform .15s,border-color .2s,background .2s,box-shadow .2s}",
        R + ".lx-tile:active{transform:scale(.96)}",
        R + ".lx-tile .ic{width:34px;height:34px;border-radius:12px;display:grid;place-items:center;background:var(--ag-on);color:var(--ag-ac);font-size:18px;line-height:1}",
        R + ".lx-tile .ic .ag-i{width:18px;height:18px}",
        R + ".lx-tile .t{font-size:12px;font-weight:800}",
        R + ".lx-tile .s{font-size:10px;font-weight:600;color:var(--ag-t2)}",
        R + ".lx-tile .dots{display:flex;gap:3px;height:10px;align-items:center}",
        R + ".lx-tile .dots i{width:9px;height:9px;border-radius:50%;box-shadow:inset -1px -1px 2px rgba(0,0,0,.3),0 0 0 1px rgba(255,255,255,.5)}",
        R + ".lx-tile.on{border-color:var(--ag-onb);background:var(--ag-on);box-shadow:0 0 0 1px var(--ag-onb),0 10px 22px -10px rgba(245,158,11,.65)}",
        R + ".lx-nr{display:flex;align-items:center;gap:8px;padding:5px 8px 5px 5px;border-radius:14px;background:var(--ag-bg2);border:1.5px solid var(--ag-bd);min-width:0}",
        R + ".lx-nr input{flex:1;min-width:0;background:transparent;border:0;outline:none;font-size:13px;font-weight:700}",
        R + ".lx-pawn{width:26px;height:26px;border-radius:50%;flex:none;background:radial-gradient(circle at 35% 30%,#fff,var(--c) 52%,var(--cd));box-shadow:0 3px 8px -3px var(--c)}",
        R + ".lx-in{width:100%;padding:.6rem .8rem;border-radius:14px;font-size:13px;font-weight:700;background:var(--ag-bg2);border:1.5px solid var(--ag-bd);outline:none}",
        R + ".lx-in:focus{border-color:var(--ag-onb)}",
        R + ".lx-cta{position:relative;overflow:hidden;width:100%;display:flex;align-items:center;justify-content:center;gap:.5rem;padding:.9rem 1rem;border-radius:16px;font-weight:900;font-size:15px;letter-spacing:.03em;color:#1f1300!important;background:linear-gradient(135deg,#fde68a,#fbbf24 40%,#f59e0b 75%,#d97706);border:1px solid rgba(255,255,255,.45);box-shadow:0 12px 26px -10px rgba(245,158,11,.85),0 1px 0 rgba(255,255,255,.6) inset,0 -3px 0 rgba(180,83,9,.45) inset;transition:transform .12s}",
        R + ".lx-cta::after{content:'';position:absolute;top:0;bottom:0;width:38%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.7),transparent);transform:skewX(-20deg);animation:lxShine 2.8s ease-in-out infinite}",
        R + ".lx-cta:active:not(:disabled){transform:translateY(2px) scale(.99)}",
        R + ".lx-cta:disabled{opacity:.45;box-shadow:none}",
        R + ".lx-cta:disabled::after{display:none}",
        R + ".lx-code{display:flex;justify-content:center;gap:8px}",
        R + ".lx-dg{width:50px;height:64px;border-radius:14px;display:grid;place-items:center;font-size:34px;font-weight:900;color:var(--ag-ac);background:var(--ag-bg2);border:1.5px solid var(--ag-onb);box-shadow:0 0 22px -6px var(--ag-onb),inset 0 1px 0 rgba(255,255,255,.2);animation:lxEnter .5s both}",
        R + ".lx-slot{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;background:var(--ag-bg2);border:1.5px solid var(--ag-bd);font-size:13px;font-weight:800;min-width:0}",
        R + ".lx-slot.me{border-color:var(--ag-onb);background:var(--ag-on)}",
        R + ".lx-wait{display:inline-flex;gap:4px}",
        R + ".lx-wait i{width:6px;height:6px;border-radius:50%;background:var(--ag-t2);animation:lxDot 1.2s ease-in-out infinite}",
        R + ".lx-wait i:nth-child(2){animation-delay:.2s}",
        R + ".lx-wait i:nth-child(3){animation-delay:.4s}",

        /* in-game HUD */
        R + ".lx-top{display:flex;align-items:center;gap:2px}",
        R + ".lx-ib{width:27px;height:27px;border-radius:9px;display:grid;place-items:center;background:var(--ag-bg2);border:1px solid var(--ag-bd);flex:none}",
        R + ".lx-ib .ag-i{width:13.5px;height:13.5px}",
        R + ".lx-ib.studio{color:#3b1903!important;border:1.5px solid #fef08a;background:linear-gradient(135deg,#fde68a,#f59e0b);box-shadow:0 3px 10px -3px rgba(245,158,11,.7)}",
        R + ".lx-msg{flex:1;min-width:0;text-align:center;font-size:11px;font-weight:800;padding:.34rem .45rem;border-radius:999px;background:var(--ag-bg2);border:1px solid var(--ag-bd);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".lx-pill{display:inline-flex;align-items:center;justify-content:center;gap:2.5px;height:28px;padding:0 .42rem;border-radius:999px;font-size:10px;line-height:1;font-weight:900;white-space:nowrap;background:var(--ag-bg2);color:var(--ag-t2);border:1.5px solid var(--ag-bd);flex:none;transition:transform .12s,box-shadow .2s,background .2s}",
        R + ".lx-pill:active{transform:scale(.93)}",
        R + ".lx-pill.mode-off{opacity:.88}",
        R + ".lx-pill.mode-smart," + R + ".lx-pill.on{color:#3b1903!important;background:linear-gradient(180deg,#fef08a,#f59e0b);border:1.5px solid #b45309;box-shadow:0 3px 10px -3px rgba(245,158,11,.75),inset 0 1px 0 rgba(255,255,255,.7)}",
        R + ".lx-pill.mode-pilot{color:#ffffff!important;background:linear-gradient(180deg,#34d399,#059669);border:1.5px solid #a7f3d0;box-shadow:0 3px 12px -2px rgba(16,185,129,.8),inset 0 1px 0 rgba(255,255,255,.45);text-shadow:0 1px 2px rgba(0,0,0,.35)}",
        R + ".lx-pdot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#ffffff;box-shadow:0 0 8px #fff;animation:lxPdot 1s ease-in-out infinite}",
        "@keyframes lxPdot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.7)}}",
        R + ".lx-pfoot.lx-idle-tray{opacity:.9;filter:saturate(.94);transition:opacity .22s,filter .22s}",
        R + ".lx-pfoot.lx-idle-tray:hover," + R + ".lx-pfoot.lx-idle-tray:active{opacity:1;filter:none}",
        R + ".lx-hot6{display:inline-flex;align-items:center;gap:2px;padding:2px 6px;border-radius:999px;background:linear-gradient(135deg,#f97316,#dc2626);border:1.5px solid #fde047;color:#fff!important;font-size:9.5px;line-height:1.15;font-weight:900;white-space:nowrap;box-shadow:0 0 10px -1px rgba(239,68,68,.85);animation:lxHot6 .85s ease-in-out infinite}",
        "@keyframes lxHot6{0%,100%{transform:scale(1)}50%{transform:scale(1.07);box-shadow:0 0 15px 1px rgba(249,115,22,.95)}}",
        R + ".lx-pause-btn.on{background:linear-gradient(135deg,#fde047,#f59e0b)!important;color:#2b1604!important;border-color:#fef08a!important}",
        R + ".lx-paused{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;border-radius:16px;background:rgba(10,14,28,.86);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);text-align:center;color:#fff;animation:agFadeIn .18s ease-out}",
        R + ".lx-ps-ic{font-size:32px;line-height:1;margin-bottom:6px}",
        R + ".lx-ps-t{font-size:18px;font-weight:900;letter-spacing:.02em}",
        R + ".lx-ps-s{font-size:11.5px;font-weight:700;opacity:.76;margin:3px 0 12px}",
        R + ".lx-paused .lx-fin-b{max-width:220px}",
        R + ".lx-rejoin{border-color:rgba(56,189,248,.65)!important;background:linear-gradient(135deg,rgba(56,189,248,.2),var(--ag-bg2))}",
        R + ".lx-rejoin .lx-res-go{background:linear-gradient(135deg,#38bdf8,#2563eb);color:#fff!important}",
        R + ".lx-rules-row{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}",
        R + ".lx-rtog{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:7px 9px;border-radius:13px;background:var(--ag-bg2);border:1.5px solid var(--ag-bd);text-align:left;transition:transform .13s,border-color .18s,background .18s}",
        R + ".lx-rtog:active{transform:scale(.96)}",
        R + ".lx-rtog span{font-size:11.5px;font-weight:800;line-height:1.15}",
        R + ".lx-rtog small{font-size:9.5px;font-weight:700;color:var(--ag-t2);line-height:1.15}",
        R + ".lx-rtog.on{border-color:var(--ag-onb);background:var(--ag-on);box-shadow:0 0 0 1px var(--ag-onb)}",
        R + ".lx-rtog.on small{color:var(--ag-actx)}",
        R + ".lx-mbadge{flex:none;display:inline-flex;align-items:center;gap:3px;font-size:10px;font-weight:900;letter-spacing:.04em;padding:4px 7px;border-radius:999px;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;white-space:nowrap;border:1px solid #fde047}",
        R + ".lx-mbadge.sudden{background:linear-gradient(135deg,#dc2626,#991b1b);border-color:#fca5a5;animation:slDPulse 1s ease-in-out infinite}",
        R + ".lx-pts{display:inline-flex;align-items:center;gap:2px;padding:1px 6px;border-radius:999px;background:rgba(15,23,42,.55);border:1px solid rgba(253,224,71,.7);color:#fde047;font-size:9.5px;font-weight:900;margin-top:2px}",
        R + ".lx-lock{display:inline-flex;align-items:center;gap:2px;padding:2px 6px;border-radius:999px;background:rgba(127,29,29,.88);border:1.2px solid #fca5a5;color:#fecaca!important;font-size:9.5px;line-height:1.15;font-weight:900;white-space:nowrap}",
        R + ".lx-pfoot{display:flex;flex-direction:column;gap:3px;width:100%;min-width:0;padding:3px 4px;border-radius:11px;background:rgba(10,15,30,.76);-webkit-backdrop-filter:blur(8px) saturate(135%);backdrop-filter:blur(8px) saturate(135%);border:1px solid rgba(255,255,255,.22);box-shadow:0 4px 12px -4px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.12)}",
        "html.no-glass " + R + ".lx-pfoot{background:rgba(10,15,30,.92);-webkit-backdrop-filter:none;backdrop-filter:none}",
        R + ".lx-pfoot.empty{display:none}",
        R + ".lx-pstat{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0}",
        R + ".lx-pcards{display:flex;align-items:center;gap:3px;width:100%;min-width:0}",
        R + ".lx-pcards .lx-pcd{flex:1 1 0;min-width:0;padding:2.5px 2px;border-radius:8px;font-size:9.2px;gap:2px}",
        R + ".lx-pcards .lx-pci{width:12px;height:12px}",
        R + ".lx-need{display:inline-flex;align-items:center;gap:2px;padding:2px 6px;border-radius:999px;background:rgba(15,23,42,.86);border:1.5px solid #fde047;color:#fde047!important;font-size:9.5px;line-height:1.15;font-weight:900;white-space:nowrap;box-shadow:0 2px 8px -2px rgba(251,191,36,.55)}",
        R + ".lx-buff{display:inline-flex;align-items:center;gap:2px;padding:2px 6px;border-radius:999px;font-size:9.5px;line-height:1.15;font-weight:900;white-space:nowrap;color:#fff!important;border:1px solid rgba(255,255,255,.5)}",
        R + ".lx-buff.sh{background:linear-gradient(135deg,#0284c7,#2563eb);border-color:#bae6fd}",
        R + ".lx-buff.gd{background:linear-gradient(135deg,#f59e0b,#ea580c);border-color:#fde047}",
        R + ".lx-buff .lx-pci{width:11px;height:11px}",
        R + ".lx-pbtn{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:1.5px 6px;margin-top:0;border-radius:999px;border:1.2px solid rgba(255,255,255,.45);background:rgba(15,23,42,.78);color:#fff!important;font-size:9px;line-height:1.15;font-weight:900;white-space:nowrap;letter-spacing:.01em;text-shadow:0 1px 1px rgba(0,0,0,.45);transition:transform .12s,background .2s,box-shadow .2s}",
        R + ".lx-pbtn:active{transform:scale(.9)}",
        R + ".lx-pbtn.on{background:linear-gradient(180deg,#34d399,#059669);border-color:#a7f3d0;box-shadow:0 0 10px -1px rgba(16,185,129,.9),inset 0 1px 0 rgba(255,255,255,.45)}",
        R + ".lx-pbtn .lx-pdot{width:5px;height:5px}",
        R + ".lx-few .lx-pbtn{padding:3px 9px;font-size:10.5px;margin-top:4px}",
        R + ".lx-pc.lx-emb.is-pilot{border-color:#6ee7b7}",
        R + ".lx-qtools{display:flex;align-items:center;gap:4px;flex:none}",
        R + ".lx-qbtn{height:26px;min-width:28px;padding:0 6px;border-radius:9px;background:var(--ag-bg2);border:1px solid var(--ag-bd);color:var(--ag-tx);font-size:11px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;transition:transform .12s}",
        R + ".lx-qbtn:active{transform:scale(.88)}",
        R + ".lx-qbtn.muted{opacity:.65}",
        R + ".lx-qchat{height:26px;padding:0 7px;border-radius:9px;background:var(--ag-bg2);border:1px solid var(--ag-bd);color:var(--ag-tx);font-size:10.5px;font-weight:800;white-space:nowrap;transition:transform .12s}",
        R + ".lx-qchat:active{transform:scale(.88)}",
        R + ".bg-bubble.txt{font-size:11.5px;font-weight:900;padding:3px 9px;border-radius:999px;background:#0f172a;color:#fde047;border:1.5px solid #fde047;white-space:nowrap;box-shadow:0 6px 16px -4px rgba(0,0,0,.7);top:-18px}",
        R + ".lx-handoff{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:10;pointer-events:none;padding:9px 20px;border-radius:999px;background:linear-gradient(135deg,var(--hc,#f59e0b),rgba(15,23,42,.92));border:2px solid #fff;color:#fff;font-size:15px;font-weight:900;letter-spacing:.02em;white-space:nowrap;box-shadow:0 12px 32px -6px var(--hc,#f59e0b);text-shadow:0 1px 3px rgba(0,0,0,.55);animation:lxHandoff .8s cubic-bezier(.2,1.2,.4,1) forwards}",
        "@keyframes lxHandoff{0%{opacity:0;transform:translate(-50%,-42%) scale(.72)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}76%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-58%) scale(.92)}}",
        R + ".lx-resume{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:16px;border-color:var(--ag-onb)!important;background:linear-gradient(135deg,rgba(251,191,36,.18),var(--ag-bg2))}",
        R + ".lx-res-info{flex:1;min-width:0;text-align:left}",
        R + ".lx-res-t{font-size:12.5px;font-weight:900;color:var(--ag-actx)}",
        R + ".lx-res-s{font-size:10.5px;font-weight:700;color:var(--ag-t2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".lx-res-go{padding:6px 12px;border-radius:11px;border:0;background:linear-gradient(135deg,#fde047,#f59e0b);color:#2b1604!important;font-size:11.5px;font-weight:900;flex:none}",
        R + ".lx-res-x{width:28px;height:28px;border-radius:9px;border:1px solid var(--ag-bd);background:var(--ag-bg2);color:var(--ag-t2);font-size:12px;font-weight:900;flex:none}",
        R + ".lx-nudge-bar{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:11;width:min(92%,280px);padding:10px 10px 11px;border-radius:18px;background:rgba(15,10,35,.94);border:2px solid #c084fc;box-shadow:0 16px 40px rgba(0,0,0,.78),0 0 24px -4px #a855f7;text-align:center;color:#fff;animation:lxFinIn .24s cubic-bezier(.2,1.2,.4,1)}",
        R + ".lx-nb-t{font-size:12.5px;font-weight:900;color:#e9d5ff;margin-bottom:8px}",
        R + ".lx-nb-r{display:flex;gap:6px}",
        R + ".lx-nb-b{flex:1;padding:8px 4px;border-radius:12px;border:1.5px solid #c084fc;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff!important;font-size:13px;font-weight:900;line-height:1.15;display:flex;flex-direction:column;align-items:center;gap:2px}",
        R + ".lx-nb-b small{font-size:9.5px;font-weight:700;opacity:.92}",
        R + ".lx-nb-b.keep{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.45)}",
        R + ".lx-pcd.nudge.live{opacity:1;background:linear-gradient(135deg,#a855f7,#7c3aed);border-color:#e9d5ff;box-shadow:0 0 12px -2px #a855f7}",
        R + ".lx-tbadge{display:inline-block;padding:1px 5px;margin-top:2px;border-radius:999px;font-size:8.5px;font-weight:900;letter-spacing:.04em;background:rgba(15,23,42,.55);color:#fde68a;border:1px solid rgba(255,255,255,.45)}",
        "@media(max-width:410px){" + R + "#ag-pane-snakes .lx-top{gap:3px}" + R + "#ag-pane-snakes .lx-ib{width:29px;height:29px;border-radius:10px}" + R + "#ag-pane-snakes .lx-pill{height:29px;padding:0 .44rem;font-size:10px}" + R + "#ag-pane-snakes .sl-dbadge{font-size:9px;padding:3px 6px}}",
        R + ".lx-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:start}",
        R + ".lx-pc{position:relative;display:flex;align-items:center;gap:8px;padding:6px 8px 6px 6px;border-radius:18px;min-width:0;background:linear-gradient(135deg,var(--c),var(--cd));border:2px solid rgba(255,255,255,.3);box-shadow:0 6px 14px -8px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.35);opacity:.7;transform:scale(.96);transition:transform .3s cubic-bezier(.2,1.4,.4,1),opacity .25s,box-shadow .25s}",
        R + ".lx-pc.turn{opacity:1;transform:scale(1.035);border-color:#fff;box-shadow:0 0 0 2px var(--c),0 0 24px 3px var(--c),0 10px 20px -8px rgba(0,0,0,.7);animation:lxGlow 1.3s ease-in-out infinite}",
        R + ".lx-av{position:relative;isolation:isolate;width:36px;height:36px;flex:none;display:grid;place-items:center;font-weight:900;font-size:16px;color:var(--cd)}",
        R + ".lx-av::after{content:'';position:absolute;inset:0;border-radius:50%;background:#fff;z-index:1;box-shadow:0 2px 4px rgba(0,0,0,.3)}",
        R + ".lx-av b{position:relative;z-index:2}",
        R + ".lx-pc.turn .lx-av::before{content:'';position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(#fff,rgba(255,255,255,0) 38%,#fde047 55%,rgba(255,255,255,0) 80%,#fff);animation:lxSpinZ 1.2s linear infinite;z-index:0}",
        R + ".lx-nfo{flex:1;min-width:0;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.5)}",
        R + ".lx-nm{font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".lx-tks{display:flex;gap:4px;margin-top:4px}",
        R + ".lx-tk{width:11px;height:11px;border-radius:50%;background:rgba(0,0,0,.3);border:1.5px solid rgba(255,255,255,.75);transition:all .3s}",
        R + ".lx-tk.done{background:#fde047;border-color:#fff;box-shadow:0 0 8px #fde047}",
        R + ".lx-last{width:26px;height:26px;border-radius:9px;flex:none;display:grid;place-items:center;font-weight:900;font-size:14px;background:rgba(255,255,255,.92);color:var(--cd);box-shadow:0 2px 0 rgba(0,0,0,.25)}",
        R + ".lx-last.pop{animation:lxLand .45s ease-out}",
        R + ".lx-mini{position:relative;flex:none;width:46px;height:46px;padding:0;display:block}",
        R + ".lx-mini .lx-die{--s:36px;margin:5px}",
        R + ".lx-mini .lx-sh{display:none}",
        R + ".lx-mini::before{width:50px;height:50px;margin:-25px 0 0 -25px}",
        R + ".lx-mini .lx-die:disabled{opacity:.8}",
        R + ".lx-cell{display:flex;flex-direction:column;align-items:stretch;gap:2px;min-width:0}",
        R + ".lx-cell > .lx-pc{width:100%;box-sizing:border-box;position:relative;z-index:3}",
        R + ".lx-big{position:relative;z-index:1}",
        R + ".lx-big .lx-die.ready{filter:drop-shadow(0 5px 6px rgba(0,0,0,.4)) drop-shadow(0 0 12px var(--dc))}",
        R + ".lx-big:not(.idle) .lx-die{filter:drop-shadow(0 4px 5px rgba(0,0,0,.35))}",
        R + ".lx-big{transition:opacity .25s,filter .25s}",
        R + ".lx-big.idle{opacity:.45;filter:grayscale(.5)}",
        R + ".lx-pdl > .lx-top{justify-content:space-between}",
        R + ".lx-pdl{min-height:0;justify-content:flex-start}",
        R + ".lx-pdl > .lx-rt{margin-top:0}",
        R + ".lx-pdl > .lx-rb{margin-bottom:0}",
        "@media (max-width:719px),(orientation:portrait){" +
          "html.ag-game-on " + R + ".lx.lx-pdl{min-height:calc(100vh - 10px);min-height:calc(100dvh - 10px);gap:5px!important;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 8px)!important}" +
          "html.ag-game-on " + R + ".lx.lx-pdl > .lx-rt{margin-top:auto}" +
          "html.ag-game-on " + R + ".lx.lx-pdl > .lx-rb{margin-bottom:auto}" +
        "}",
        R + ".lx-pc.lx-pd{gap:6px;padding:5px 6px 5px 5px}",
        R + ".lx-pd .lx-av{width:30px;height:30px;font-size:14px}",
        R + ".lx-pd .lx-nm{font-size:11.5px}",
        R + ".lx-pd .lx-tks{gap:3px}",
        R + ".lx-pd .lx-tk{width:9px;height:9px}",
        R + ".lx-pd .lx-mini{width:38px;height:38px}",
        R + ".lx-pd .lx-mini .lx-die{--s:28px;margin:5px}",
        R + ".lx-pd .lx-mini::before{width:40px;height:40px;margin:-20px 0 0 -20px}",
        R + ".lx-bw{position:relative;width:100%;max-width:650px;margin:0 auto;aspect-ratio:1/1;overflow:hidden;border-radius:16px}",
        R + ".lx-bw::before{content:\"\";position:absolute;inset:0;border-radius:16px;box-shadow:0 18px 38px -14px rgba(0,0,0,.68),0 0 0 1px rgba(255,255,255,.08)}",
        R + ".lx-bw.has-scroll{overflow:hidden;border-radius:0}",
        R + ".lx-bw.has-scroll::before{display:none}",
        /* ---- Ludo board maximized cleanly inside viewport ---- */
        "html.ag-game-on " + R + "#ag-pane-ludo .lx-bw{width:min(100%,calc(100vh - 216px),calc(100vw - 2px));width:min(100%,calc(100dvh - 216px),calc(100vw - 2px));min-width:260px;max-width:640px}",
        "html.ag-game-on " + R + "#ag-pane-ludo .lx-bw.has-scroll{width:min(100vw,calc(100vh - 196px));width:min(100vw,calc(100dvh - 196px));min-width:260px;max-width:660px}",
        R + "#ag-pane-ludo .lx-pc.lx-emb{margin-right:0;padding-right:7px;min-width:0;transition:padding-right .2s ease}",
        R + "#ag-pane-ludo .lx-pc.lx-emb.lx-has-tbar{padding-right:18px}",
        R + "#ag-pane-ludo .lx-pc.lx-emb .lx-tbar{right:5px;width:7px;top:6px;bottom:6px}",
        R + "#ag-pane-ludo .lx-few .lx-pc.lx-emb{margin-right:0;padding-right:12px}",
        R + "#ag-pane-ludo .lx-few .lx-pc.lx-emb.lx-has-tbar{padding-right:22px}",
        R + "#ag-pane-ludo .lx-few .lx-tbar{right:7px}",
        R + "#ag-pane-ludo .lx-top," + R + "#ag-pane-ludo .lx-row{padding:0 4px;max-width:100%;box-sizing:border-box}",
        R + "#ag-pane-ludo .lx-pdl{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 4px)}",
        /* Screenshot-accurate glossy pill cards with embedded 3D dice well & vertical green turn-timer bar */
        R + ".lx-ecell{width:100%}",
        R + ".lx-pc.lx-emb{display:flex;align-items:center;justify-content:space-between;gap:5px;padding:3px 6px;border-radius:15px;border:2.5px solid rgba(255,255,255,.82);background:linear-gradient(180deg,var(--c),var(--cd));box-shadow:0 8px 18px -8px rgba(0,0,0,.72),inset 0 2px 0 rgba(255,255,255,.45);opacity:.82;transform:scale(.97);margin-right:14px;overflow:visible}",
        R + ".lx-pc.lx-emb.turn{opacity:1;transform:scale(1.02);border-color:#fff;box-shadow:0 0 0 2px var(--c),0 0 22px 2px var(--c),0 10px 20px -8px rgba(0,0,0,.75)}",
        R + ".lx-avw{display:flex;flex-direction:column;align-items:center;gap:1.5px;width:42px;flex:none;min-width:0}",
        R + ".lx-emb .lx-av{width:34px;height:34px;font-size:15px}",
        R + ".lx-emb .lx-av::after{border-radius:10px;border:2px solid #fff;background:linear-gradient(160deg,#fff,#f8fafc)}",
        R + ".lx-emb .lx-nm{width:100%;font-size:9px;line-height:1.1;font-weight:800;text-align:center;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".lx-mid{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;flex:1}",
        R + ".lx-dwrap.lx-well," + R + ".lx-well{position:relative;flex:none;width:44px;height:44px;padding:0!important;display:flex;align-items:center;justify-content:center;border-radius:11px;overflow:visible;background:rgba(255,255,255,.22);border:1.5px solid rgba(255,255,255,.55);box-shadow:inset 0 2px 6px rgba(0,0,0,.22);transition:box-shadow .22s,border-color .22s}",
        R + ".lx-dwrap.lx-well::before," + R + ".lx-well::before{display:none!important}",
        R + ".lx-well.ready{border-color:#fff;box-shadow:inset 0 0 12px rgba(255,255,255,.45),0 0 12px -1px var(--dc,#fde047);animation:lxWellGlow 1.35s ease-in-out infinite}",
        R + ".lx-well.dice-gold{border-color:#fde047!important;box-shadow:inset 0 0 14px rgba(253,224,71,.55),0 0 16px #fbbf24!important}",
        R + ".lx-well.dice-hot{border-color:#fb923c!important;box-shadow:inset 0 0 14px rgba(249,115,22,.55),0 0 16px #ef4444!important}",
        R + ".lx-well .lx-die{--s:29px;margin:0!important;perspective:420px}",
        R + ".lx-well .lx-tilt{transform:rotateX(-11deg) rotateY(12deg);transform-origin:50% 50%}",
        R + ".lx-few .lx-dwrap.lx-well," + R + ".lx-few .lx-well{width:72px;height:72px;border-radius:16px}",
        R + ".lx-few .lx-well .lx-die{--s:49px}",
        R + ".lx-row.sl-three .lx-dwrap.lx-well," + R + ".lx-row.sl-three .lx-well{width:38px;height:38px;border-radius:10px}",
        R + ".lx-row.sl-three .lx-well .lx-die{--s:25px}",
        R + ".lx-well .lx-die.ready{animation:lxWellReady 1.4s ease-in-out infinite;filter:drop-shadow(0 0 5px var(--dc))}",
        R + ".lx-well .lx-die.jump{animation:lxWellRoll var(--jd,1s) cubic-bezier(.25,.65,.35,1)}",
        R + ".lx-well .lx-die.land{animation:lxWellLand .38s ease-out}",
        R + ".lx-well.idle{opacity:.68;filter:saturate(.75)}",
        R + ".lx-well.lx-nudge{animation:lxWellNudge .75s ease-in-out 3}",
        R + ".lx-tbar{position:absolute;right:5px;top:6px;bottom:6px;width:7px;border-radius:6px;background:rgba(15,8,30,.65);border:1.5px solid rgba(255,255,255,.35);overflow:hidden;display:none;align-items:flex-end}",
        R + ".lx-pc.lx-emb.lx-has-tbar .lx-tbar{display:flex}",
        R + ".lx-tbar i{display:block;width:100%;height:18%;border-radius:4px;background:linear-gradient(180deg,#86efac,#22c55e 45%,#15803d);transition:height .25s}",
        R + ".lx-tbar i.lx-trun{height:100%;animation:lxTimer var(--td,18s) linear forwards}",
        R + ".lx-pc.lx-emb.lx-twarn{border-color:#fde047!important;animation:lxTwarn .55s ease-in-out infinite!important}",
        "@keyframes lxTwarn{0%,100%{box-shadow:0 0 0 2px #f59e0b,0 0 18px 2px rgba(239,68,68,.55)}50%{box-shadow:0 0 0 3px #ef4444,0 0 28px 6px rgba(239,68,68,.95)}}",
        "@keyframes lxTimer{0%{height:100%;background:linear-gradient(180deg,#86efac,#22c55e)}65%{background:linear-gradient(180deg,#fde047,#f59e0b)}82%{background:linear-gradient(180deg,#fca5a5,#ef4444)}100%{height:6%;background:linear-gradient(180deg,#fca5a5,#dc2626)}}",
        R + ".lx-util{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding:5px 8px;border-radius:14px;background:rgba(15,23,42,.66);border:1.5px solid rgba(255,255,255,.22);color:#f8fafc;box-shadow:0 8px 20px -8px rgba(0,0,0,.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}",
        "html.bright-mode " + R + ".lx-util{background:rgba(15,23,42,.68);border-color:rgba(255,255,255,.28);color:#f8fafc}",
        R + ".lx-util .lx-qbtn{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.26);color:#f8fafc}",
        "html.bright-mode " + R + ".lx-util .lx-qbtn{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.3);color:#f8fafc}",
        R + ".lx-uemos{display:flex;gap:4px;flex:none}",
        R + ".lx-uemo{width:28px;height:26px;border-radius:9px;background:var(--ag-bg2);border:1px solid var(--ag-bd);font-size:14px;line-height:1;display:grid;place-items:center;transition:transform .12s}",
        R + ".lx-uemo:active{transform:scale(.82)}",
        R + ".lx-bw.shake{animation:lxShake .45s ease-in-out}",
        R + ".lx-cv{display:block;position:absolute;left:0;top:0;width:100%;height:100%;touch-action:manipulation;pointer-events:none;z-index:1}",
        R + ".lx-toast{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%) scale(.5);opacity:0;pointer-events:none;z-index:6;font-weight:900;font-size:clamp(18px,6.2vw,30px);letter-spacing:.03em;color:#fff;white-space:nowrap;padding:.28rem 1rem;border-radius:999px;text-shadow:0 2px 0 rgba(0,0,0,.35);background:linear-gradient(135deg,var(--tc,#f59e0b),rgba(15,23,42,.8));border:2px solid rgba(255,255,255,.8);box-shadow:0 10px 30px -6px var(--tc,#f59e0b)}",
        R + ".lx-toast.go{animation:lxToast 1.25s cubic-bezier(.2,1.2,.4,1) forwards}",

        /* dock + 3D dice + 6 bespoke dice skins */
        R + ".lx-dock{--dc:#fbbf24;--dp:#a16207;--dpl:#facc15;display:flex;align-items:center;justify-content:center;gap:8px;padding:6px 8px 8px;border-radius:22px;background:var(--ag-bg);border:1px solid var(--ag-bd);box-shadow:var(--ag-sh);position:relative}",
        R + ".lx-side{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:6px;min-width:0}",
        R + ".lx-emo{padding:.4rem 0;border-radius:.9rem;font-size:18px;line-height:1.1;background:var(--ag-bg2);border:1px solid var(--ag-bd);transition:transform .15s}",
        R + ".lx-emo:active{transform:scale(.8) rotate(-8deg)}",
        R + ".lx-ctr{display:flex;flex-direction:column;align-items:center;flex:none;width:112px}",
        R + ".lx-dwrap{position:relative;padding:12px 18px 10px}",
        R + ".lx-dwrap::before{content:'';position:absolute;left:50%;top:50%;width:74px;height:74px;margin:-43px 0 0 -37px;border-radius:50%;border:2px solid var(--dc);opacity:0;pointer-events:none}",
        R + ".lx-dwrap.ready::before{animation:lxPulse 1.4s ease-out infinite}",
        R + ".lx-sh{position:absolute;left:50%;bottom:2px;width:54px;height:9px;margin-left:-27px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.5),transparent 70%)}",
        R + ".lx-dwrap.rolling .lx-sh{animation:lxSh var(--jd,1s) ease-in-out}",
        R + ".lx-die{--s:62px;position:relative;display:block;width:var(--s);height:var(--s);padding:0;border:0;background:transparent;perspective:380px;flex:none}",
        R + ".lx-die.ready{animation:lxFloat 1.4s ease-in-out infinite;filter:drop-shadow(0 0 10px var(--dc))}",
        R + ".lx-die.jump{animation:lxJump var(--jd,1s) cubic-bezier(.3,.6,.4,1)}",
        R + ".lx-die.land{animation:lxLand .45s ease-out}",
        R + ".lx-die:active:not(:disabled){transform:scale(.94)}",
        R + ".lx-tilt{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(-20deg) rotateY(26deg)}",
        R + ".lx-cube{position:absolute;inset:0;transform-style:preserve-3d;transition:transform 1s cubic-bezier(.12,.75,.2,1)}",
        R + ".lx-cube.spin{transition:none;animation:lxSpin 9s linear infinite}",
        R + ".lx-f{position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:calc(var(--s)*.15);border-radius:calc(var(--s)*.2);backface-visibility:hidden;-webkit-backface-visibility:hidden;background:linear-gradient(145deg,#ffffff,#eef2f7 55%,#c9d3e0);border:1px solid rgba(255,255,255,.7);box-shadow:inset 0 0 calc(var(--s)*.2) rgba(255,255,255,.9),inset 0 -3px 8px rgba(100,116,139,.35),inset 0 0 0 calc(var(--s)*.035) var(--dc)}",
        R + ".lx-f i{display:block;margin:auto;width:calc(var(--s)*.19);height:calc(var(--s)*.19);border-radius:50%}",
        R + ".lx-f i.o{background:radial-gradient(circle at 35% 30%,var(--dpl),var(--dp) 70%);box-shadow:inset 0 -2px 3px rgba(0,0,0,.35),0 1px 1px rgba(255,255,255,.9)}",
        R + ".lx-f .lx-fn{display:none;position:absolute;inset:0;place-items:center;font-weight:900;font-size:calc(var(--s)*.6);line-height:1;letter-spacing:-.02em;pointer-events:none;user-select:none}",
        "#quiz-arena-root[data-as-dmode='num'] .lx-f:not(.lx-core) i{display:none!important}",
        "#quiz-arena-root[data-as-dmode='num'] .lx-f:not(.lx-core) .lx-fn{display:grid}",
        /* Dice Skin 2: Obsidian Gold */
        "#quiz-arena-root[data-ag-dice='obsidian'] .lx-f{background:linear-gradient(145deg,#1e293b,#0f172a 60%,#020617);border-color:rgba(251,191,36,.65);box-shadow:inset 0 0 calc(var(--s)*.18) rgba(251,191,36,.2),inset 0 0 0 calc(var(--s)*.035) #fbbf24}",
        "#quiz-arena-root[data-ag-dice='obsidian'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#fef08a,#f59e0b 65%,#92400e);box-shadow:0 0 6px rgba(251,191,36,.65)}",
        /* Dice Skin 3: Cyber Glass */
        "#quiz-arena-root[data-ag-dice='neon'] .lx-f{background:linear-gradient(145deg,rgba(46,16,101,.92),rgba(15,10,40,.96));border-color:var(--dc);box-shadow:inset 0 0 calc(var(--s)*.24) var(--dc),inset 0 0 0 calc(var(--s)*.04) var(--dc)}",
        "#quiz-arena-root[data-ag-dice='neon'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#ffffff,#22d3ee 60%,#0891b2);box-shadow:0 0 8px #22d3ee}",
        /* Dice Skin 4: 24K Gold */
        "#quiz-arena-root[data-ag-dice='gold'] .lx-f{background:linear-gradient(145deg,#fef9c3,#fbbf24 52%,#b45309);border-color:#fef08a;box-shadow:inset 0 0 calc(var(--s)*.2) rgba(255,255,255,.65),inset 0 0 0 calc(var(--s)*.035) #78350f}",
        "#quiz-arena-root[data-ag-dice='gold'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#92400e,#451a03 75%);box-shadow:0 1px 1px rgba(255,255,255,.6)}",
        /* Dice Skin 5: Frost Crystal */
        "#quiz-arena-root[data-ag-dice='crystal'] .lx-f{background:linear-gradient(145deg,#ffffff,#e0f2fe 45%,#7dd3fc);border-color:#ffffff;box-shadow:inset 0 0 calc(var(--s)*.25) #ffffff,inset 0 0 0 calc(var(--s)*.035) #0284c7}",
        "#quiz-arena-root[data-ag-dice='crystal'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#38bdf8,#0369a1 72%);box-shadow:0 0 5px rgba(56,189,248,.65)}",
        /* Dice Skin 6: Walnut Wood */
        "#quiz-arena-root[data-ag-dice='wood'] .lx-f{background:linear-gradient(145deg,#b45309,#78350f 55%,#451a03);border-color:#f59e0b;box-shadow:inset 0 0 calc(var(--s)*.2) rgba(254,243,199,.22),inset 0 0 0 calc(var(--s)*.035) #f59e0b}",
        "#quiz-arena-root[data-ag-dice='wood'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#ffffff,#fef3c7 65%,#d97706);box-shadow:inset 0 -1px 2px rgba(0,0,0,.4)}",

        R + ".lx-f1{transform:translateZ(calc(var(--s)/2))}",
        R + ".lx-f6{transform:rotateY(180deg) translateZ(calc(var(--s)/2))}",
        R + ".lx-f2{transform:rotateY(90deg) translateZ(calc(var(--s)/2))}",
        R + ".lx-f5{transform:rotateY(-90deg) translateZ(calc(var(--s)/2))}",
        R + ".lx-f3{transform:rotateX(90deg) translateZ(calc(var(--s)/2))}",
        R + ".lx-f4{transform:rotateX(-90deg) translateZ(calc(var(--s)/2))}",
        R + ".lx-core{backface-visibility:visible;-webkit-backface-visibility:visible;border-radius:calc(var(--s)*.06);pointer-events:none}",
        R + ".lx-c1{transform:none}",
        R + ".lx-c2{transform:rotateY(90deg)}",
        R + ".lx-c3{transform:rotateX(90deg)}",
        R + ".lx-cube{--core:#e3e9f1;background:var(--core);border-radius:calc(var(--s)*.2)}",
        R + ".lx-cube::before,.lx-cube::after{content:\"\";position:absolute;inset:0;border-radius:calc(var(--s)*.2);background:var(--core)}",
        R + ".lx-cube::before{transform:rotateY(90deg)}",
        R + ".lx-cube::after{transform:rotateX(90deg)}",
        "#quiz-arena-root[data-ag-dice='obsidian'] .lx-cube{--core:#0f172a}",
        "#quiz-arena-root[data-as-dice='obsidian'] .lx-cube{--core:#0f172a}",
        "#quiz-arena-root[data-ag-dice='neon'] .lx-cube{--core:#1b0f3a}",
        "#quiz-arena-root[data-as-dice='neon'] .lx-cube{--core:#1b0f3a}",
        "#quiz-arena-root[data-ag-dice='gold'] .lx-cube{--core:#e8a317}",
        "#quiz-arena-root[data-as-dice='gold'] .lx-cube{--core:#e8a317}",
        "#quiz-arena-root[data-ag-dice='crystal'] .lx-cube{--core:#bde6fb}",
        "#quiz-arena-root[data-as-dice='crystal'] .lx-cube{--core:#bde6fb}",
        "#quiz-arena-root[data-ag-dice='wood'] .lx-cube{--core:#78350f}",
        "#quiz-arena-root[data-as-dice='wood'] .lx-cube{--core:#78350f}",
        "#quiz-arena-root[data-ag-dice='jade'] .lx-cube{--core:#2fbf8b}",
        "#quiz-arena-root[data-as-dice='jade'] .lx-cube{--core:#2fbf8b}",
        "#quiz-arena-root[data-ag-dice='ruby'] .lx-cube{--core:#d9475f}",
        "#quiz-arena-root[data-as-dice='ruby'] .lx-cube{--core:#d9475f}",
        "#quiz-arena-root[data-ag-dice='candy'] .lx-cube{--core:#e08fd0}",
        "#quiz-arena-root[data-as-dice='candy'] .lx-cube{--core:#e08fd0}",
        "#quiz-arena-root[data-ag-dice='galaxy'] .lx-cube{--core:#1e1b4b}",
        "#quiz-arena-root[data-as-dice='galaxy'] .lx-cube{--core:#1e1b4b}",
        "#quiz-arena-root[data-ag-dice='magma'] .lx-cube{--core:#1c1917}",
        "#quiz-arena-root[data-as-dice='magma'] .lx-cube{--core:#1c1917}",
        "#quiz-arena-root[data-ag-dice='meadow'] .lx-cube{--core:#5cc97f}",
        "#quiz-arena-root[data-as-dice='meadow'] .lx-cube{--core:#5cc97f}",
        "#quiz-arena-root[data-as-dice='heart'] .lx-cube{--core:#f1f5f9}",
        "#quiz-arena-root[data-as-dice='tricolour'] .lx-cube{--core:#e2e8f0}",
        "#quiz-arena-root[data-as-dice='sixer'] .lx-cube{--core:#7f1d1d}",
        "#quiz-arena-root[data-as-dice='cricket'] .lx-cube{--core:#0f3a6e}",
        "#quiz-arena-root[data-as-dice='diya'] .lx-cube{--core:#701a75}",
        "#quiz-arena-root[data-as-dice='holi'] .lx-cube{--core:#a21caf}",
        "#quiz-arena-root[data-as-dice='dragon'] .lx-cube{--core:#291512}",
        "#quiz-arena-root[data-as-dice='firework'] .lx-cube{--core:#2e1065}",
        "#quiz-arena-root[data-as-dice='halloween'] .lx-cube{--core:#09090b}",
        "#quiz-arena-root[data-as-dice='football'] .lx-cube{--core:#cbd5e1}",
        "#quiz-arena-root[data-as-dice='superking'] .lx-cube{--core:#1e3a8a}",
        "#quiz-arena-root[data-as-dice='chocolate'] .lx-cube{--core:#451a03}",
        R + ".lx-hint{min-height:26px;font-size:10.5px;line-height:1.25;font-weight:800;text-align:center;color:var(--ag-tx);display:flex;align-items:flex-start;justify-content:center}",

        /* result */
        R + ".lx-res{position:relative;overflow:hidden;border-radius:22px;padding:22px 14px 16px;text-align:center;color:#fff;border:1px solid rgba(255,255,255,.16);background:radial-gradient(100% 70% at 50% -5%,rgba(251,191,36,.45),transparent 60%),radial-gradient(80% 60% at 100% 100%,rgba(56,189,248,.25),transparent 60%),linear-gradient(170deg,#1e1b4b,#0b1020);box-shadow:0 20px 44px -18px rgba(0,0,0,.75)}",
        R + ".lx-res>*{position:relative;z-index:2}",
        R + ".lx-cf{position:absolute!important;top:-16px;z-index:1!important;width:8px;height:14px;border-radius:2px;opacity:0;animation:lxCf var(--t,3s) linear var(--d,0s) infinite}",
        R + ".lx-trophy{font-size:68px;line-height:1;animation:lxTrophy 1.8s ease-in-out infinite;filter:drop-shadow(0 10px 16px rgba(251,191,36,.65))}",
        R + ".lx-wt{font-size:11px;font-weight:800;letter-spacing:.4em;color:#fde68a;margin-top:6px}",
        R + ".lx-wn{font-size:28px;font-weight:900;margin:2px 0 14px;text-shadow:0 0 22px var(--wc,#fbbf24)}",
        R + ".lx-rk{display:flex;align-items:center;gap:9px;padding:9px 10px;border-radius:14px;text-align:left;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);animation:lxEnter .5s both}",
        R + ".lx-rk.first{background:linear-gradient(135deg,rgba(251,191,36,.3),rgba(255,255,255,.08));border-color:rgba(251,191,36,.7);box-shadow:0 0 22px -6px #fbbf24}",
        R + ".lx-bar{height:6px;border-radius:99px;background:rgba(255,255,255,.15);overflow:hidden;margin-top:5px}",
        R + ".lx-bar i{display:block;height:100%;border-radius:99px;background:var(--c);box-shadow:0 0 10px var(--c)}",

        /* keyframes */
        "@keyframes lxEnter{0%{opacity:0;transform:translateY(14px) scale(.94)}100%{opacity:1;transform:none}}",
        "@keyframes lxShine{0%,55%{left:-60%}100%{left:130%}}",
        "@keyframes lxDrift{0%,100%{transform:translate(0,0)}50%{transform:translate(8px,-12px)}}",
        "@keyframes lxDot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}",
        "@keyframes lxGlow{50%{box-shadow:0 0 0 2px var(--c),0 0 34px 7px var(--c),0 10px 20px -8px rgba(0,0,0,.7)}}",
        "@keyframes lxSpinZ{to{transform:rotate(360deg)}}",
        "@keyframes lxSpin{from{transform:rotateX(0) rotateY(0)}to{transform:rotateX(360deg) rotateY(720deg)}}",
        "@keyframes lxFloat{50%{transform:translateY(-7px)}}",
        "@keyframes lxJump{0%{transform:translateY(0) scale(1)}20%{transform:translateY(-38px) scale(1.28)}42%{transform:translateY(0) scale(1)}56%{transform:translateY(-16px) scale(1.12)}72%{transform:translateY(0) scale(1)}84%{transform:translateY(-5px)}100%{transform:translateY(0) scale(1)}}",
        "@keyframes lxLand{0%{transform:scale(1.28)}55%{transform:scale(.93)}100%{transform:scale(1)}}",
        "@keyframes lxWellGlow{0%,100%{box-shadow:inset 0 0 8px rgba(255,255,255,.35),0 0 8px -1px var(--dc,#fde047)}50%{box-shadow:inset 0 0 16px rgba(255,255,255,.65),0 0 16px 2px var(--dc,#fde047)}}",
        "@keyframes lxWellReady{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}",
        "@keyframes lxWellRoll{0%{transform:scale(1)}18%{transform:scale(.8)}58%{transform:scale(.84)}84%{transform:scale(.96)}93%{transform:scale(1.04)}100%{transform:scale(1)}}",
        "@keyframes lxWellLand{0%{transform:scale(1.07)}55%{transform:scale(.94)}100%{transform:scale(1)}}",
        "@keyframes lxWellNudge{0%,100%{transform:scale(1)}25%{transform:scale(1.06);box-shadow:0 0 14px 2px #fde047}50%{transform:scale(.97)}75%{transform:scale(1.05);box-shadow:0 0 12px 1px #fde047}}",
        "@keyframes lxSh{0%{transform:scale(1);opacity:1}20%{transform:scale(.45);opacity:.35}42%{transform:scale(1);opacity:1}56%{transform:scale(.7);opacity:.6}72%{transform:scale(1)}100%{transform:scale(1)}}",
        "@keyframes lxPulse{0%{transform:scale(.7);opacity:.85}100%{transform:scale(1.55);opacity:0}}",
        "@keyframes lxToast{0%{opacity:0;transform:translate(-50%,-30%) scale(.4)}22%{opacity:1;transform:translate(-50%,-50%) scale(1.14)}70%{opacity:1;transform:translate(-50%,-58%) scale(1)}100%{opacity:0;transform:translate(-50%,-95%) scale(.9)}}",
        "@keyframes lxShake{0%,100%{transform:translate(0,0)}15%{transform:translate(-6px,2px) rotate(-.6deg)}30%{transform:translate(6px,-2px) rotate(.6deg)}45%{transform:translate(-5px,-2px)}60%{transform:translate(4px,2px)}80%{transform:translate(-2px,0)}}",
        "@keyframes lxCf{0%{opacity:1;transform:translate3d(0,0,0) rotate(0)}100%{opacity:1;transform:translate3d(var(--x,20px),560px,0) rotate(720deg)}}",
        "@keyframes lxTrophy{0%,100%{transform:translateY(0) rotate(-4deg) scale(1)}50%{transform:translateY(-8px) rotate(4deg) scale(1.08)}}",
        /* v4.0 Dice context FX, bright-mode-safe HUD, foil cards & leader crown */
        R + ".lx-f6{box-shadow:inset 0 0 0 calc(var(--s)*.048) #fbbf24,inset 0 0 calc(var(--s)*.22) rgba(251,191,36,.35)!important}",
        R + ".lx-dwrap.dice-gold::before{border-color:#fde047!important;box-shadow:0 0 22px #fbbf24;opacity:1;animation:lxPulse .95s ease-out infinite!important}",
        R + ".lx-dwrap.dice-hot::before{border-color:#f97316!important;box-shadow:0 0 24px #ef4444;opacity:1;animation:lxPulse .7s ease-out infinite!important}",
        R + ".lx-dwrap.dice-burn .lx-die{filter:grayscale(.9) brightness(.8);transition:filter .3s}",
        R + ".lx-race-box{margin-top:6px;padding:7px 9px;border-radius:16px;background:var(--ag-bg2);border:1px solid var(--ag-bd);box-shadow:0 6px 18px -10px rgba(0,0,0,.45)}",
        R + ".lx-race-bar{display:flex;height:20px;border-radius:99px;overflow:hidden;border:1px solid var(--ag-bd);background:rgba(0,0,0,.22)}",
        R + ".lx-race-row{display:flex;align-items:center;gap:8px;margin-top:5px}",
        R + ".lx-feed-txt{flex:1;min-width:0;font-size:11.5px;font-weight:700;color:var(--ag-tx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
        R + ".lx-undo{flex:none;display:inline-flex;align-items:center;gap:4px;border:1px solid var(--ag-bd);background:var(--ag-bg);color:var(--ag-tx);border-radius:99px;padding:3px 9px;font-size:11px;font-weight:800;transition:transform .12s}",
        R + ".lx-pbtn .lx-pci{width:12px;height:12px}",
        R + ".lx-few .lx-pbtn .lx-pci{width:14px;height:14px}",
        R + ".lx-qbtn .lx-pci{width:16px;height:16px}",
        R + ".lx-hist-btn .lx-pci{width:14px;height:14px}",
        R + ".lx-nb-t .lx-pci{width:17px;height:17px;display:inline-block;vertical-align:-3px;margin-right:4px}",
        R + ".lx-undo:active{transform:scale(.93)}",
        R + ".lx-cards-row{display:flex;gap:6px;align-items:center;margin-top:6px;flex-wrap:wrap}",
        R + ".lx-cards-lbl{font-size:11px;font-weight:800;color:var(--ag-t2)}",
        R + ".lx-cbtn{position:relative;overflow:hidden;border:1.5px solid var(--ag-onb);background:linear-gradient(135deg,rgba(251,191,36,.22),rgba(56,189,248,.16));color:var(--ag-tx);border-radius:12px;padding:4px 10px;font-size:11.5px;font-weight:800;transition:transform .14s,box-shadow .2s}",
        R + ".lx-cbtn:active:not(:disabled){transform:scale(.94)}",
        R + ".lx-cbtn.armed{background:linear-gradient(135deg,#f59e0b,#ef4444);color:#fff!important;border-color:#fde047;box-shadow:0 0 16px -3px #f59e0b}",
        R + ".lx-fin{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:8;width:min(86%,260px);padding:12px 12px 10px;border-radius:18px;background:rgba(15,10,30,.92);border:2px solid #fde047;box-shadow:0 14px 40px rgba(0,0,0,.6),0 0 24px -4px #fbbf24;text-align:center;color:#fff;animation:lxFinIn .35s cubic-bezier(.2,1.3,.4,1)}",
        R + ".lx-fin-t{font-size:15px;font-weight:900;line-height:1.2}",
        R + ".lx-fin-s{font-size:11px;opacity:.75;margin:3px 0 9px;font-weight:700}",
        R + ".lx-fin-b{display:block;width:100%;padding:9px 8px;margin-top:6px;border-radius:12px;font-size:12.5px;font-weight:900;color:#fff;background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.4)}",
        R + ".lx-fin-b.go{background:linear-gradient(135deg,#f59e0b,#ea580c);border-color:#fde047}",
        "@keyframes lxFinIn{from{opacity:0;transform:translate(-50%,-50%) scale(.7)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}",
        R + ".lx-pc.done{opacity:.55!important;filter:grayscale(.55);transform:scale(.95)!important}",
        R + ".lx-pc[data-medal]::after{content:attr(data-medal);position:absolute;left:-4px;top:-9px;font-size:18px;line-height:1;z-index:6;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}",
        R + ".lx-dwrap:not(.lx-well).lx-nudge{animation:lxNudge .8s ease-in-out 3}",
        "@keyframes lxNudge{0%,100%{transform:rotate(0) scale(1)}20%{transform:rotate(-9deg) scale(1.12);box-shadow:0 0 18px 4px #fde047}40%{transform:rotate(8deg) scale(1.12)}60%{transform:rotate(-5deg) scale(1.06)}80%{transform:rotate(3deg)}}",
        R + ".lx-pcd{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:4px 8px;border-radius:10px;border:1.5px solid rgba(255,255,255,.34);background:rgba(15,23,42,.88);color:#fff!important;font-size:11px;line-height:1;font-weight:900;white-space:nowrap;text-shadow:0 1px 1px rgba(0,0,0,.6);transition:transform .12s,box-shadow .2s,opacity .2s}",
        "html.bright-mode " + R + ".lx-pcd{background:rgba(15,23,42,.9);border-color:rgba(255,255,255,.36)}",
        R + ".lx-pci{width:15px;height:15px;object-fit:contain;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.45));pointer-events:none}",
        R + ".lx-pcd b{font-weight:900;letter-spacing:.01em}",
        R + ".lx-pcd.zero{opacity:.82;color:#cbd5e1!important;border-color:rgba(255,255,255,.2)}",
        R + ".lx-pcd.has{opacity:1;border-color:rgba(253,224,71,.8);background:rgba(30,41,59,.9);box-shadow:0 0 8px -2px rgba(251,191,36,.65)}",
        R + ".lx-pcd.shield.has{border-color:rgba(125,211,252,.85);box-shadow:0 0 8px -2px rgba(56,189,248,.6)}",
        R + ".lx-pcd.nudge.has{border-color:rgba(216,180,254,.88);box-shadow:0 0 8px -2px rgba(168,85,247,.65)}",
        R + ".lx-pcd.live{opacity:1;background:linear-gradient(135deg,#f59e0b,#ea580c);border-color:#fde047;box-shadow:0 0 12px -2px #fbbf24;animation:lxPcd 1.6s ease-in-out infinite}",
        R + ".lx-pcd.shield.live{opacity:1;background:linear-gradient(135deg,#38bdf8,#2563eb);border-color:#bae6fd;box-shadow:0 0 12px -2px #38bdf8}",
        R + ".lx-pcd.on{opacity:1;background:linear-gradient(135deg,#22c55e,#15803d);border-color:#fff;box-shadow:0 0 10px -1px #4ade80}",
        R + ".lx-pcd:active:not(:disabled){transform:scale(.92)}",
        /* ---- Portrait collectible power cards (tray sits above top dice / below bottom dice) ---- */
        R + ".lx-pfoot{background:transparent;border-color:transparent;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;padding:2px 0}",
        R + ".lx-pfoot .lx-pcards{justify-content:center;gap:5px}",
        R + ".lx-pfoot .lx-pcards .lx-pcd{flex:0 0 auto;width:auto;height:clamp(54px,8.4dvh,76px);aspect-ratio:3/4;flex-direction:column;justify-content:space-between;gap:1px;padding:4px 2px 2px;border-radius:9px;border-width:2px;font-size:9.5px;overflow:hidden}",
        R + ".lx-few .lx-pfoot .lx-pcards .lx-pcd{height:clamp(62px,9.4dvh,84px)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd .lx-pci{width:58%;height:auto;aspect-ratio:1;flex:1 1 auto;min-height:0}",
        R + ".lx-pfoot .lx-pcards .lx-pcd b{width:calc(100% + 4px);margin:0 -2px -2px;padding:2px 0;background:rgba(0,0,0,.55);font-size:9px;text-align:center;line-height:1.1}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.zero{opacity:.55;filter:saturate(.35) brightness(.8)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.live{transform:translateY(-4px)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.on{transform:translateY(-2px)}",
        /* ---- New PNG card art + animation ---- */
        R + ".lx-pfoot .lx-pcards .lx-pcd{position:relative;background-color:transparent;background-repeat:no-repeat;background-position:center;background-size:100% 100%;border:0;box-shadow:0 3px 8px -2px rgba(0,0,0,.65);transition:transform .22s cubic-bezier(.2,1.4,.4,1),filter .25s,opacity .25s}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.gold{background-image:url(assets/pc_card2_gold.png)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.shield{background-image:url(assets/pc_card2_shield.png)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.nudge{background-image:url(assets/pc_card2_nudge.png)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd .lx-pci{display:none}",
        R + ".lx-pfoot .lx-pcards .lx-pcd b{position:absolute;left:3px;right:3px;bottom:3px;margin:0;width:auto;border-radius:6px;padding:2px 0;background:rgba(0,0,0,.8);font-size:11px;letter-spacing:.02em;text-shadow:0 1px 2px #000}",
        R + ".lx-pfoot .lx-pcards .lx-pcd::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.55) 50%,transparent 65%);background-size:250% 100%;background-position:150% 0}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.has::after," + R + ".lx-pfoot .lx-pcards .lx-pcd.live::after{opacity:1;animation:lxCardShine 3.2s ease-in-out infinite}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.live{animation:lxCardFloat 1.5s ease-in-out infinite;box-shadow:0 0 14px 2px rgba(253,224,71,.85),0 4px 10px -2px rgba(0,0,0,.6)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.shield.live{box-shadow:0 0 14px 2px rgba(56,189,248,.9),0 4px 10px -2px rgba(0,0,0,.6)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.nudge.live{box-shadow:0 0 14px 2px rgba(168,85,247,.9),0 4px 10px -2px rgba(0,0,0,.6)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.on{animation:lxCardArm .45s cubic-bezier(.2,1.5,.4,1);box-shadow:0 0 16px 3px rgba(74,222,128,.95),0 4px 10px -2px rgba(0,0,0,.6)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.on b{background:linear-gradient(180deg,#22c55e,#15803d)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.zero{opacity:1;filter:grayscale(.45) brightness(.92) contrast(1.05)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.zero b{background:rgba(30,20,40,.88);color:#cbd5e1!important}",
        R + ".lx-pfoot.lx-idle-tray{opacity:1;filter:none}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.has b{background:rgba(0,0,0,.8);color:#fde68a!important}",
        R + ".lx-tcell .lx-pcards .lx-pcd{--fy:78px}",
        R + ".lx-pfoot .lx-pcards .lx-pcd{--fy:-78px}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.lx-cget{animation:lxCardGet .9s cubic-bezier(.2,1.1,.3,1) both,lxCardFlash .9s ease-out}",
        "@keyframes lxCardGet{0%{opacity:0;transform:translateY(var(--fy)) scale(.35) rotate(-16deg)}55%{opacity:1;transform:translateY(-6px) scale(1.3) rotate(5deg)}75%{transform:translateY(0) scale(.94) rotate(-2deg)}100%{opacity:1;transform:translateY(0) scale(1) rotate(0)}}",
        "@keyframes lxCardFlash{0%,100%{filter:brightness(1)}45%{filter:brightness(1.9) saturate(1.3)}}",
        "@keyframes lxCardShine{0%,55%{background-position:150% 0}100%{background-position:-50% 0}}",
        "@keyframes lxCardFloat{0%,100%{transform:translateY(-3px)}50%{transform:translateY(-6px)}}",
        "@keyframes lxCardArm{0%{transform:translateY(0) scale(.9) rotate(-4deg)}60%{transform:translateY(-8px) scale(1.12) rotate(3deg)}100%{transform:translateY(-2px) scale(1) rotate(0)}}",
        "@media (prefers-reduced-motion:reduce){" + R + ".lx-pfoot .lx-pcards .lx-pcd," + R + ".lx-pfoot .lx-pcards .lx-pcd::after{animation:none!important}}",
        "@keyframes lxPcd{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}",
        R + ".lx-util{flex-wrap:nowrap;padding:4px 8px;gap:6px}",
        R + ".lx-util-c{justify-content:center;width:fit-content!important;margin:0 auto!important;padding:3px 10px!important;border-radius:999px!important}",
        R + ".lx-utools{display:flex;align-items:center;gap:5px;min-width:0;flex:1;overflow-x:auto;scrollbar-width:none}",
        R + ".lx-util-c .lx-utools{flex:0 1 auto;justify-content:center}",
        R + ".lx-utools::-webkit-scrollbar{display:none}",
        R + ".lx-cbtn.live::after{content:'';position:absolute;inset:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);animation:lxShine 3.2s ease-in-out infinite}",
        R + ".lx-lead{display:inline-block;margin-left:3px;font-size:11px;vertical-align:1px}",
        "@media(prefers-reduced-motion:reduce){" + R + ".lx *{animation:none!important}" + R + ".lx-cube{transition:none!important}" + R + ".lx-toast{opacity:1}}"
      ];
      var s = document.createElement("style"); s.id = "lx-style"; s.textContent = c.join("\n");
      document.head.appendChild(s);
    }

    function drawStarFill(c, cx, cy, r, fill, stroke) {
      c.save(); c.translate(cx, cy); c.beginPath();
      for (var i = 0; i < 10; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.46 : r;
        if (i) c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); else c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      c.closePath();
      if (fill && fill !== "none") { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = Math.max(1.2, r * 0.14); c.stroke(); }
      c.restore();
    }
    function drawAnchorIcon(c, cx, cy, r) {
      c.save(); c.translate(cx, cy);
      c.lineCap = "round"; c.lineJoin = "round";
      c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = Math.max(2.6, r * 0.34);
      c.beginPath();
      c.moveTo(0, -r * 0.56); c.lineTo(0, r * 0.68);
      c.moveTo(-r * 0.46, -r * 0.25); c.lineTo(r * 0.46, -r * 0.25);
      c.moveTo(-r * 0.68, r * 0.2); c.quadraticCurveTo(-r * 0.45, r * 0.78, 0, r * 0.68);
      c.quadraticCurveTo(r * 0.45, r * 0.78, r * 0.68, r * 0.2);
      c.stroke();
      c.strokeStyle = "#334155"; c.lineWidth = Math.max(1.8, r * 0.22); c.stroke();
      c.fillStyle = "#94a3b8"; c.strokeStyle = "#1e293b"; c.lineWidth = Math.max(1.2, r * 0.14);
      c.beginPath(); c.arc(0, -r * 0.72, r * 0.2, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "#475569";
      [[-r * 0.68, r * 0.2, -0.5], [r * 0.68, r * 0.2, 0.5]].forEach(function (f) {
        c.save(); c.translate(f[0], f[1]); c.rotate(f[2]);
        c.beginPath(); c.moveTo(0, -r * 0.22); c.lineTo(-r * 0.16, r * 0.12); c.lineTo(r * 0.16, r * 0.12); c.closePath(); c.fill();
        c.restore();
      });
      c.restore();
    }
    function drawPalmTop(c, x, y, r, rot) {
      c.save(); c.translate(x, y); c.rotate(rot || 0);
      c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.arc(r * 0.1, r * 0.14, r * 0.72, 0, TAU); c.fill();
      for (var k = 0; k < 7; k++) {
        c.save(); c.rotate(k * TAU / 7);
        var g = c.createLinearGradient(0, 0, r, 0);
        g.addColorStop(0, "#15803d"); g.addColorStop(0.65, "#22c55e"); g.addColorStop(1, "#86efac");
        c.fillStyle = g; c.strokeStyle = "#14532d"; c.lineWidth = Math.max(0.8, r * 0.06);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.45, -r * 0.34, r, -r * 0.04);
        c.quadraticCurveTo(r * 0.45, r * 0.3, 0, 0); c.fill(); c.stroke();
        c.restore();
      }
      c.fillStyle = "#78350f"; c.beginPath(); c.arc(0, 0, r * 0.16, 0, TAU); c.fill();
      c.restore();
    }
    function drawHibiscus(c, x, y, r, col) {
      c.save(); c.translate(x, y);
      for (var k = 0; k < 5; k++) {
        c.save(); c.rotate(k * TAU / 5);
        c.fillStyle = col || "#fb7185"; c.strokeStyle = "rgba(120,20,40,.35)"; c.lineWidth = 0.8;
        c.beginPath(); c.ellipse(r * 0.45, 0, r * 0.46, r * 0.3, 0, 0, TAU); c.fill(); c.stroke();
        c.restore();
      }
      c.fillStyle = "#fde047"; c.beginPath(); c.arc(0, 0, r * 0.22, 0, TAU); c.fill();
      c.restore();
    }
    function drawMapleLeaf(c, x, y, r, rot, col) {
      c.save(); c.translate(x, y); c.rotate(rot || 0);
      c.fillStyle = col; c.strokeStyle = "rgba(90,25,5,.45)"; c.lineWidth = Math.max(0.7, r * 0.09);
      c.beginPath();
      c.moveTo(0, -r); c.lineTo(r * 0.24, -r * 0.35); c.lineTo(r * 0.85, -r * 0.42);
      c.lineTo(r * 0.42, r * 0.05); c.lineTo(r * 0.65, r * 0.55); c.lineTo(0, r * 0.35);
      c.lineTo(-r * 0.65, r * 0.55); c.lineTo(-r * 0.42, r * 0.05); c.lineTo(-r * 0.85, -r * 0.42);
      c.lineTo(-r * 0.24, -r * 0.35); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
    function arrow(c, px, py, dx, dy, s, col) {
      c.save(); c.translate(px, py); c.rotate(Math.atan2(dy, dx)); c.fillStyle = col;
      c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * 0.7, -s * 0.85); c.lineTo(-s * 0.25, 0); c.lineTo(-s * 0.7, s * 0.85); c.closePath(); c.fill(); c.restore();
    }
    var kMode = false;
    function kTile(c, col, row, cw, top, bot) {   /* raised, bevelled block with a soft drop shadow (Royal Kingdom) */
      var p = cw * 0.06, x = col * cw + p, y = row * cw + p, w = cw - 2 * p, g;
      c.save(); c.shadowColor = "rgba(40,18,4,.5)"; c.shadowBlur = cw * 0.16; c.shadowOffsetY = cw * 0.07;
      rr(c, x, y, w, w, cw * 0.2); g = c.createLinearGradient(x, y, x, y + w); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fill(); c.restore();
      c.save(); rr(c, x, y, w, w, cw * 0.2); c.clip();
      g = c.createLinearGradient(x, y, x, y + w * 0.5); g.addColorStop(0, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(x, y, w, w * 0.5);
      g = c.createLinearGradient(x, y + w * 0.7, x, y + w); g.addColorStop(0, "rgba(90,40,10,0)"); g.addColorStop(1, "rgba(90,40,10,.3)"); c.fillStyle = g; c.fillRect(x, y + w * 0.7, w, w * 0.3);
      c.restore();
      c.strokeStyle = "rgba(120,70,30,.4)"; c.lineWidth = 1; rr(c, x, y, w, w, cw * 0.2); c.stroke();
    }
    function tile(c, col, row, cw, top, bot, stroke, innerBorder) {
      if (kMode) {
        kTile(c, col, row, cw, top, bot);
        if (innerBorder) {
          var p0 = cw * 0.14; c.save(); rr(c, col * cw + p0, row * cw + p0, cw - 2 * p0, cw - 2 * p0, cw * 0.12);
          c.strokeStyle = innerBorder; c.lineWidth = Math.max(1.2, cw * 0.045); c.stroke(); c.restore();
        }
        return;
      }
      var p = cw * 0.055, x = col * cw + p, y = row * cw + p, w = cw - 2 * p, g;
      c.save(); c.shadowColor = "rgba(0,0,0,.22)"; c.shadowBlur = cw * 0.1; c.shadowOffsetY = cw * 0.04;
      rr(c, x, y, w, w, cw * 0.18);
      g = c.createLinearGradient(x, y, x, y + w); g.addColorStop(0, top); g.addColorStop(1, bot);
      c.fillStyle = g; c.fill(); c.restore();
      c.save(); rr(c, x, y, w, w, cw * 0.18); c.clip();
      g = c.createLinearGradient(x, y, x, y + w * 0.42); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g; c.fillRect(x, y, w, w * 0.42); c.restore();
      rr(c, x, y, w, w, cw * 0.18); c.strokeStyle = stroke; c.lineWidth = 1; c.stroke();
      if (innerBorder) {
        var ip = cw * 0.14; rr(c, col * cw + ip, row * cw + ip, cw - 2 * ip, cw - 2 * ip, cw * 0.12);
        c.strokeStyle = innerBorder; c.lineWidth = Math.max(1.1, cw * 0.04); c.stroke();
      }
    }

    /* ---------------------------------------------------------------
     * Static board layer (cached offscreen with textures & custom palette)
     * --------------------------------------------------------------- */
    function buildCache() {
      if (!size || !offCtx) return;
      var b = api.getBoard(), cols = seatColors();
      var scrKey = (api.hasScrollArt && api.hasScrollArt()) || "", hasScr = !!scrKey;
      var rq = ldRotQ();
      var full = fullSz || (size + padX * 2);
      var key = size + "|" + full + "|" + dpr + "|" + padX + "|" + padY + "|" + rq + "|" + b.id + "|" + (b.modern ? "m" : "c") + "|" + b.dark + "|" + b.base + "|" + b.cellA + "|" + b.cellB + "|" + b.line + "|" + b.frame + "|" + (api.getPaletteId ? api.getPaletteId() : P.palette) + "|" + cols.join(",") + "|" + scrKey + "|v58";
      if (key === offKey) return;
      offKey = key;
      var bw0 = q(".lx-bw", host); if (bw0) bw0.classList.toggle("has-scroll", hasScr);
      off.width = Math.round(full * dpr); off.height = Math.round(full * dpr);
      var c = offCtx, cw = size / 15, M = b.modern, K = !b.customColors && b.tex === "kingdom";
      var P_LAG = !b.customColors && b.tex === "pirate", A_MDW = !b.customColors && b.tex === "autumn", T_RFT = !b.customColors && b.tex === "raft", E_TOMB = !b.customColors && b.tex === "egypt", C_KNG = !b.customColors && b.tex === "sweet", D_REEF = !b.customColors && b.tex === "reef";
      var i, j, x, y, g, sc, ypad = cw * 0.14;
      c.setTransform(dpr, 0, 0, dpr, padX * dpr, padY * dpr); kMode = K;
      if (P_LAG || D_REEF) {
        /* Translucent ocean board so the underwater/lagoon backdrop blends seamlessly */
        c.clearRect(-padX, -padY, full, full);
        var og = c.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.74);
        if (D_REEF) {
          og.addColorStop(0, "rgba(56,189,248,.22)"); og.addColorStop(0.55, "rgba(8,47,73,.34)"); og.addColorStop(1, "rgba(3,20,44,.42)");
        } else {
          og.addColorStop(0, "rgba(34,211,238,.28)"); og.addColorStop(0.6, "rgba(6,155,195,.2)"); og.addColorStop(1, "rgba(3,105,161,.1)");
        }
        rr(c, 0, 0, size, size, size * 0.04); c.fillStyle = og; c.fill();
      } else if (hasScr && api.drawScrollArt) {
        var ins = Math.round(full * 0.002);
        api.drawScrollArt(c, -padX + ins, -padY + ins, full - ins * 2, full - ins * 2);
      } else {
        api.paintBoardBg(c, 0, 0, size, size, size * 0.045);
      }
      c.save();
      if (rq) { c.translate(size / 2, size / 2); c.rotate(rq * Math.PI / 2); c.translate(-size / 2, -size / 2); }

      // 1. corner yards
      for (i = 0; i < 4; i++) {
        sc = cols[i]; x = YARDS[i][0] * cw; y = YARDS[i][1] * cw;
        if (P_LAG) {
          /* Pirate Lagoon: U-shaped sandy tropical island cove with open harbor mouth, palms & wooden dock */
          var cxY = x + cw * 3, cyY = y + cw * 3, covR = cw * 2.58;
          var mouthAng = [Math.PI * 0.76, Math.PI * 1.24, -Math.PI * 0.24, Math.PI * 0.24][i];
          /* aqua foam shallow-water halo */
          c.save();
          var sg0 = c.createRadialGradient(cxY, cyY, covR * 0.55, cxY, cyY, covR * 1.18);
          sg0.addColorStop(0, "rgba(103,232,249,.42)"); sg0.addColorStop(0.75, "rgba(165,243,252,.28)"); sg0.addColorStop(1, "rgba(34,211,238,0)");
          c.fillStyle = sg0; c.beginPath(); c.arc(cxY, cyY, covR * 1.16, 0, TAU); c.fill();
          /* inner lagoon water */
          c.fillStyle = "rgba(34,211,238,.26)"; c.beginPath(); c.arc(cxY, cyY, covR * 0.84, 0, TAU); c.fill();
          /* thick sandy crescent berm with open harbor mouth */
          c.lineCap = "round";
          c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = cw * 0.82;
          c.beginPath(); c.arc(cxY, cyY, covR * 0.86, mouthAng + 0.42, mouthAng + TAU - 0.42); c.stroke();
          var sandG = c.createLinearGradient(x, y, x + cw * 6, y + cw * 6);
          sandG.addColorStop(0, "#fde68a"); sandG.addColorStop(0.5, "#f59e0b"); sandG.addColorStop(1, "#b45309");
          c.strokeStyle = sandG; c.lineWidth = cw * 0.66;
          c.beginPath(); c.arc(cxY, cyY, covR * 0.86, mouthAng + 0.42, mouthAng + TAU - 0.42); c.stroke();
          c.strokeStyle = "#fef3c7"; c.lineWidth = cw * 0.22;
          c.beginPath(); c.arc(cxY, cyY, covR * 0.88, mouthAng + 0.46, mouthAng + TAU - 0.46); c.stroke();
          /* miniature wooden pier dock jutting into the cove */
          var dkAng = mouthAng + Math.PI;
          c.save(); c.translate(cxY + Math.cos(dkAng) * covR * 0.84, cyY + Math.sin(dkAng) * covR * 0.84); c.rotate(dkAng);
          c.fillStyle = "#78350f"; c.strokeStyle = "#451a03"; c.lineWidth = 1.2;
          rr(c, -cw * 0.42, -cw * 0.24, cw * 0.72, cw * 0.48, cw * 0.06); c.fill(); c.stroke();
          for (var dp = -1; dp <= 1; dp++) { c.beginPath(); c.moveTo(-cw * 0.42, dp * cw * 0.14); c.lineTo(cw * 0.3, dp * cw * 0.14); c.stroke(); }
          c.restore();
          /* lush green palm trees perched on the sandy island arc */
          [0.85, 2.05, 3.35, 4.75].forEach(function (offA, pi2) {
            var pa = mouthAng + offA;
            drawPalmTop(c, cxY + Math.cos(pa) * covR * 0.88, cyY + Math.sin(pa) * covR * 0.88, cw * (pi2 % 2 ? 0.56 : 0.46), pa);
          });
          /* team-colored mooring rings at the 4 ship spots */
          for (j = 0; j < 4; j++) {
            var spP = YARD_SPOTS[i][j], sxP = spP[0] * cw, syP = spP[1] * cw;
            c.fillStyle = alpha(sc, 0.24); c.strokeStyle = alpha(sc, 0.78); c.lineWidth = 1.8;
            c.beginPath(); c.arc(sxP, syP, cw * 0.42, 0, TAU); c.fill(); c.stroke();
            c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 1;
            c.beginPath(); c.arc(sxP, syP, cw * 0.54, 0, TAU); c.stroke();
          }
          c.restore();
          continue;
        }
        if (A_MDW) {
          /* Autumn Meadow: rich team corner + cream circular clearing ringed by painted autumn maple leaves */
          c.save();
          rr(c, x + cw * 0.06, y + cw * 0.06, cw * 5.88, cw * 5.88, cw * 0.28);
          g = c.createLinearGradient(x, y, x + cw * 6, y + cw * 6);
          g.addColorStop(0, shade(sc, 0.18)); g.addColorStop(0.55, sc); g.addColorStop(1, shade(sc, -0.28));
          c.fillStyle = g; c.fill(); c.strokeStyle = shade(sc, -0.45); c.lineWidth = 1.8; c.stroke();
          var cxA = x + cw * 3, cyA = y + cw * 3, clrR = cw * 2.42;
          /* autumn leaf wreath around the clearing */
          var leafCols = ["#f97316", "#ea580c", "#facc15", "#dc2626", "#fb923c"];
          for (var li = 0; li < 26; li++) {
            var la = (li / 26) * TAU + i * 0.35;
            var lr = clrR + ((li % 3) - 1) * cw * 0.12;
            drawMapleLeaf(c, cxA + Math.cos(la) * lr, cyA + Math.sin(la) * lr, cw * (0.34 + (li % 2) * 0.08), la + Math.PI / 2, leafCols[(li + i) % leafCols.length]);
          }
          /* soft painterly cream circular clearing */
          var cgA = c.createRadialGradient(cxA - cw * 0.4, cyA - cw * 0.4, cw * 0.2, cxA, cyA, clrR);
          cgA.addColorStop(0, "#fffdf5"); cgA.addColorStop(0.76, "#fbf0d4"); cgA.addColorStop(1, "#e8d5a8");
          c.beginPath(); c.arc(cxA, cyA, clrR * 0.94, 0, TAU); c.fillStyle = cgA; c.fill();
          c.strokeStyle = "rgba(180,100,30,.28)"; c.lineWidth = 2; c.stroke();
          for (j = 0; j < 4; j++) {
            var spA = YARD_SPOTS[i][j], sxA = spA[0] * cw, syA = spA[1] * cw;
            c.fillStyle = alpha(sc, 0.16); c.strokeStyle = alpha(sc, 0.5); c.lineWidth = 1.6;
            c.beginPath(); c.arc(sxA, syA, cw * 0.44, 0, TAU); c.fill(); c.stroke();
          }
          c.restore();
          continue;
        }
        if (D_REEF) {
          /* Deep Ocean Reef: scalloped iridescent pearl-shell reef basin with octopus tentacles & glowing pearl sockets */
          var cxR = x + cw * 3, cyR = y + cw * 3, rR = cw * 2.66;
          c.save();
          /* bioluminescent aqua halo */
          var rh0 = c.createRadialGradient(cxR, cyR, rR * 0.45, cxR, cyR, rR * 1.15);
          rh0.addColorStop(0, alpha(sc, 0.34)); rh0.addColorStop(0.7, "rgba(56,189,248,.2)"); rh0.addColorStop(1, "rgba(8,47,73,0)");
          c.fillStyle = rh0; c.beginPath(); c.arc(cxR, cyR, rR * 1.12, 0, TAU); c.fill();
          /* scalloped sea-shell outer basin */
          var shG = c.createRadialGradient(cxR - cw * 0.5, cyR - cw * 0.5, cw * 0.25, cxR, cyR, rR);
          shG.addColorStop(0, "rgba(224,242,254,.44)"); shG.addColorStop(0.52, alpha(sc, 0.42)); shG.addColorStop(1, "rgba(8,47,73,.78)");
          c.beginPath();
          for (var sck = 0; sck <= 36; sck++) {
            var sa = (sck / 36) * TAU, sr = rR * (0.93 + 0.055 * Math.sin(sck * Math.PI * 2 / 3));
            if (sck) c.lineTo(cxR + Math.cos(sa) * sr, cyR + Math.sin(sa) * sr);
            else c.moveTo(cxR + Math.cos(sa) * sr, cyR + Math.sin(sa) * sr);
          }
          c.closePath(); c.fillStyle = shG; c.fill();
          c.strokeStyle = "rgba(186,230,253,.8)"; c.lineWidth = 2; c.stroke();
          /* delicate radial shell flutes */
          c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = 1.1;
          for (var fl = 0; fl < 12; fl++) {
            var fa = fl * TAU / 12;
            c.beginPath(); c.moveTo(cxR + Math.cos(fa) * cw * 0.4, cyR + Math.sin(fa) * cw * 0.4);
            c.lineTo(cxR + Math.cos(fa) * rR * 0.9, cyR + Math.sin(fa) * rR * 0.9); c.stroke();
          }
          /* playful stylized mini octopus crest tucked at the outer corner of each reef yard */
          var ocX = x + cw * (i === 0 || i === 3 ? 0.95 : 5.05), ocY = y + cw * (i < 2 ? 0.95 : 5.05);
          c.save(); c.translate(ocX, ocY);
          c.fillStyle = shade(sc, 0.15); c.strokeStyle = "#ffffff"; c.lineWidth = 1.2;
          /* curled mini tentacles */
          for (var ot = -2; ot <= 2; ot++) {
            c.beginPath(); c.moveTo(ot * cw * 0.12, cw * 0.16);
            c.quadraticCurveTo(ot * cw * 0.24, cw * 0.44, ot * cw * 0.34, cw * 0.32);
            c.strokeStyle = shade(sc, 0.25); c.lineWidth = Math.max(2, cw * 0.09); c.lineCap = "round"; c.stroke();
          }
          c.fillStyle = shade(sc, 0.12); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.2;
          c.beginPath(); c.arc(0, 0, cw * 0.34, 0, TAU); c.fill(); c.stroke();
          c.fillStyle = "#ffffff";
          c.beginPath(); c.arc(-cw * 0.11, -cw * 0.02, cw * 0.085, 0, TAU); c.arc(cw * 0.11, -cw * 0.02, cw * 0.085, 0, TAU); c.fill();
          c.fillStyle = "#0f172a";
          c.beginPath(); c.arc(-cw * 0.1, -cw * 0.01, cw * 0.04, 0, TAU); c.arc(cw * 0.12, -cw * 0.01, cw * 0.04, 0, TAU); c.fill();
          c.restore();
          /* glowing pearl sockets for the 4 sea-bulb tokens */
          for (j = 0; j < 4; j++) {
            var spR = YARD_SPOTS[i][j], sxR = spR[0] * cw, syR = spR[1] * cw;
            var pgR = c.createRadialGradient(sxR - cw * 0.14, syR - cw * 0.14, cw * 0.05, sxR, syR, cw * 0.5);
            pgR.addColorStop(0, "rgba(255,255,255,.92)"); pgR.addColorStop(0.55, alpha(sc, 0.45)); pgR.addColorStop(1, "rgba(12,74,110,.78)");
            c.beginPath(); c.arc(sxR, syR, cw * 0.46, 0, TAU); c.fillStyle = pgR; c.fill();
            c.strokeStyle = "rgba(186,230,253,.9)"; c.lineWidth = 1.8; c.stroke();
          }
          c.restore();
          continue;
        }
        if (E_TOMB) {
          /* Pharaoh's Tomb: burnished gold temple frame, carved hieroglyph border & glowing inner sanctum */
          c.save();
          rr(c, x + cw * 0.06, y + cw * 0.06, cw * 5.88, cw * 5.88, cw * 0.24);
          var egY = c.createLinearGradient(x, y, x + cw * 6, y + cw * 6);
          egY.addColorStop(0, "#fde68a"); egY.addColorStop(0.5, "#d97706"); egY.addColorStop(1, "#78350f");
          c.fillStyle = egY; c.fill();
          c.strokeStyle = "#fef08a"; c.lineWidth = 2; c.stroke();
          /* inner team-tinted sandstone sanctum */
          var exI = x + cw * 0.56, eyI = y + cw * 0.56, ewI = cw * 4.88;
          rr(c, exI, eyI, ewI, ewI, cw * 0.16);
          var egIn = c.createRadialGradient(x + cw * 3, y + cw * 3, cw * 0.4, x + cw * 3, y + cw * 3, cw * 3.1);
          egIn.addColorStop(0, "#fef3c7"); egIn.addColorStop(0.68, alpha(sc, 0.34)); egIn.addColorStop(1, alpha(sc, 0.65));
          c.fillStyle = "#f5d796"; c.fill(); c.fillStyle = egIn; c.fill();
          c.strokeStyle = "#92400e"; c.lineWidth = 1.6; c.stroke();
          /* subtle carved hieroglyphic gold bars along the yard rim */
          c.strokeStyle = "rgba(120,53,15,.55)"; c.lineWidth = Math.max(1.2, cw * 0.045);
          for (var hg = 0; hg < 5; hg++) {
            var hOff = x + cw * (1.0 + hg * 1.0);
            c.beginPath(); c.moveTo(hOff - cw * 0.18, y + cw * 0.31); c.lineTo(hOff + cw * 0.18, y + cw * 0.31);
            c.moveTo(hOff, y + cw * 0.22); c.lineTo(hOff, y + cw * 0.4); c.stroke();
            c.beginPath(); c.moveTo(hOff - cw * 0.16, y + cw * 5.69); c.lineTo(hOff + cw * 0.16, y + cw * 5.69); c.stroke();
          }
          /* golden temple circuit lines linking the 4 recessed pedestals */
          c.strokeStyle = "rgba(146,64,14,.42)"; c.lineWidth = Math.max(1.2, cw * 0.045);
          c.strokeRect(x + cw * 1.8, y + cw * 1.8, cw * 2.4, cw * 2.4);
          for (j = 0; j < 4; j++) {
            var spE = YARD_SPOTS[i][j], sxE = spE[0] * cw, syE = spE[1] * cw;
            var pgE = c.createRadialGradient(sxE - cw * 0.1, syE - cw * 0.1, cw * 0.05, sxE, syE, cw * 0.48);
            pgE.addColorStop(0, "#fffbeb"); pgE.addColorStop(0.65, alpha(sc, 0.38)); pgE.addColorStop(1, "#92400e");
            c.beginPath(); c.arc(sxE, syE, cw * 0.46, 0, TAU); c.fillStyle = pgE; c.fill();
            c.strokeStyle = "#fde68a"; c.lineWidth = 1.8; c.stroke();
          }
          c.restore();
          continue;
        }
        if (C_KNG) {
          /* Candy Kingdom: frosted cake yard with candy-cane border, dripping icing & rainbow sprinkles */
          c.save();
          rr(c, x + cw * 0.08, y + cw * 0.08, cw * 5.84, cw * 5.84, cw * 0.56);
          var ckB = c.createLinearGradient(x, y, x + cw * 6, y + cw * 6);
          ckB.addColorStop(0, shade(sc, 0.55)); ckB.addColorStop(0.5, sc); ckB.addColorStop(1, shade(sc, -0.18));
          c.fillStyle = ckB; c.fill();
          /* candy-cane striped dashed rim */
          c.strokeStyle = "rgba(255,255,255,.88)"; c.lineWidth = cw * 0.18; c.setLineDash([cw * 0.32, cw * 0.28]);
          rr(c, x + cw * 0.22, y + cw * 0.22, cw * 5.56, cw * 5.56, cw * 0.46); c.stroke(); c.setLineDash([]);
          /* inner frosted cake pad with glossy glaze */
          var cxI = x + cw * 0.62, cyI = y + cw * 0.62, cwI = cw * 4.76;
          rr(c, cxI, cyI, cwI, cwI, cw * 0.46);
          var ckIn = c.createLinearGradient(cxI, cyI, cxI, cyI + cwI);
          ckIn.addColorStop(0, shade(sc, 0.28)); ckIn.addColorStop(0.6, sc); ckIn.addColorStop(1, shade(sc, -0.22));
          c.fillStyle = ckIn; c.fill();
          c.strokeStyle = "rgba(255,255,255,.82)"; c.lineWidth = 2; c.stroke();
          /* scalloped dripping icing wave across top edge */
          c.fillStyle = "rgba(255,255,255,.32)";
          c.beginPath(); c.moveTo(cxI, cyI + cw * 0.42);
          for (var dr = 0; dr < 6; dr++) {
            var drX = cxI + (dr + 0.5) * (cwI / 6);
            c.quadraticCurveTo(drX, cyI + cw * (dr % 2 ? 0.92 : 0.68), cxI + (dr + 1) * (cwI / 6), cyI + cw * 0.42);
          }
          c.lineTo(cxI + cwI, cyI); c.lineTo(cxI, cyI); c.closePath(); c.fill();
          /* rainbow candy sprinkles */
          var sprCols = ["#fef08a", "#ffffff", "#38bdf8", "#f472b6", "#4ade80"];
          var sprPts = [[0.95, 1.05], [3.0, 0.92], [5.05, 1.08], [1.0, 3.0], [5.0, 3.0], [1.02, 4.98], [3.0, 5.06], [4.95, 4.95], [3.0, 3.0]];
          sprPts.forEach(function (sp0, si0) {
            c.save(); c.translate(x + sp0[0] * cw, y + sp0[1] * cw); c.rotate((si0 * 1.1 + i * 0.7) % TAU);
            c.fillStyle = sprCols[(si0 + i) % sprCols.length];
            rr(c, -cw * 0.14, -cw * 0.055, cw * 0.28, cw * 0.11, cw * 0.05); c.fill();
            c.restore();
          });
          /* whipped cream dimples for the 4 candy tokens */
          for (j = 0; j < 4; j++) {
            var spC = YARD_SPOTS[i][j], sxC = spC[0] * cw, syC = spC[1] * cw;
            var pgC = c.createRadialGradient(sxC - cw * 0.12, syC - cw * 0.12, cw * 0.06, sxC, syC, cw * 0.5);
            pgC.addColorStop(0, "#ffffff"); pgC.addColorStop(0.72, "#fff5f7"); pgC.addColorStop(1, alpha(sc, 0.45));
            c.beginPath(); c.arc(sxC, syC, cw * 0.48, 0, TAU); c.fillStyle = pgC; c.fill();
            c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 2; c.stroke();
          }
          c.restore();
          continue;
        }
        if (T_RFT) {
          /* Tropical Raft: sparkling water corner with palm fronds + tilted wooden plank raft + hibiscus flowers + bullseye spots */
          c.save();
          rr(c, x + cw * 0.05, y + cw * 0.05, cw * 5.9, cw * 5.9, cw * 0.24);
          var wgR = c.createLinearGradient(x, y, x + cw * 6, y + cw * 6);
          wgR.addColorStop(0, "#22d3ee"); wgR.addColorStop(0.55, "#06b6d4"); wgR.addColorStop(1, "#0284c7");
          c.fillStyle = wgR; c.fill(); c.clip();
          /* water caustic highlights inside yard corner */
          c.strokeStyle = "rgba(255,255,255,.32)"; c.lineWidth = 1.4;
          for (var wr = 0; wr < 4; wr++) {
            c.beginPath(); c.arc(x + cw * (1 + wr * 1.4), y + cw * (1 + (wr % 2) * 3.5), cw * 1.15, 0, TAU); c.stroke();
          }
          /* corner palm foliage */
          drawPalmTop(c, x + cw * 0.5, y + cw * 0.5, cw * 1.15, 0.4);
          drawPalmTop(c, x + cw * 5.5, y + cw * 5.5, cw * 1.15, 3.6);
          drawPalmTop(c, x + cw * 5.4, y + cw * 0.6, cw * 0.9, 2.2);
          drawPalmTop(c, x + cw * 0.6, y + cw * 5.4, cw * 0.9, -0.9);
          /* floating tilted wooden plank raft */
          var cxR = x + cw * 3, cyR = y + cw * 3, rAng = (i % 2 ? 1 : -1) * 0.09, rw = cw * 4.55;
          c.save(); c.translate(cxR, cyR); c.rotate(rAng);
          c.shadowColor = "rgba(8,47,73,.48)"; c.shadowBlur = cw * 0.32; c.shadowOffsetY = cw * 0.16;
          var pg = c.createLinearGradient(-rw / 2, -rw / 2, rw / 2, rw / 2);
          pg.addColorStop(0, "#fdba74"); pg.addColorStop(0.45, "#ea8c38"); pg.addColorStop(1, "#c2621a");
          rr(c, -rw / 2, -rw / 2, rw, rw, cw * 0.24); c.fillStyle = pg; c.fill(); c.shadowBlur = 0;
          c.strokeStyle = "#7c2d12"; c.lineWidth = 2; c.stroke();
          /* wooden plank seams & nails */
          c.strokeStyle = "rgba(124,45,18,.52)"; c.lineWidth = 1.5;
          for (var plk = 1; plk < 4; plk++) {
            var pxR = -rw / 2 + (rw * plk) / 4;
            c.beginPath(); c.moveTo(pxR, -rw / 2); c.lineTo(pxR, rw / 2); c.stroke();
          }
          c.fillStyle = "#b45309"; c.fillRect(-rw / 2 + cw * 0.08, -rw / 2 + cw * 0.2, rw - cw * 0.16, cw * 0.22);
          c.fillRect(-rw / 2 + cw * 0.08, rw / 2 - cw * 0.42, rw - cw * 0.16, cw * 0.22);
          /* hibiscus blooms tucked on raft corners */
          drawHibiscus(c, -rw * 0.42, -rw * 0.42, cw * 0.38, "#fb7185");
          drawHibiscus(c, rw * 0.42, rw * 0.42, cw * 0.38, "#facc15");
          drawHibiscus(c, rw * 0.42, -rw * 0.4, cw * 0.32, "#f43f5e");
          c.restore();
          /* bold concentric team-colored bullseye target rings at the exact 4 yard spots */
          for (j = 0; j < 4; j++) {
            var spR = YARD_SPOTS[i][j], sxR = spR[0] * cw, syR = spR[1] * cw;
            c.fillStyle = sc; c.strokeStyle = shade(sc, -0.45); c.lineWidth = 2;
            c.beginPath(); c.arc(sxR, syR, cw * 0.54, 0, TAU); c.fill(); c.stroke();
            c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.8;
            c.beginPath(); c.arc(sxR, syR, cw * 0.34, 0, TAU); c.stroke();
            c.fillStyle = shade(sc, 0.26); c.beginPath(); c.arc(sxR, syR, cw * 0.18, 0, TAU); c.fill();
          }
          c.restore();
          continue;
        }
        c.save(); rr(c, x + ypad, y + ypad, cw * 6 - ypad * 2, cw * 6 - ypad * 2, cw * 0.45);
        if (M) {
          c.fillStyle = alpha(sc, 0.22); c.fill(); c.shadowColor = sc; c.shadowBlur = cw * 0.45;
          c.strokeStyle = alpha(sc, 0.92); c.lineWidth = 2; c.stroke();
        } else {
          g = c.createLinearGradient(x, y, x + cw * 6, y + cw * 6);
          if (K) { g.addColorStop(0, "#f3dab0"); g.addColorStop(0.5, "#e4bf8c"); g.addColorStop(1, "#c99a66"); } else { g.addColorStop(0, shade(sc, 0.3)); g.addColorStop(0.5, sc); g.addColorStop(1, shade(sc, -0.3)); }
          c.fillStyle = g; c.fill(); c.strokeStyle = K ? "#8c5c34" : b.frame; c.lineWidth = 2; c.stroke();
        }
        c.restore();

        if (K) {   /* bevel on the tan yard plate */
          c.save(); rr(c, x + ypad, y + ypad, cw * 6 - ypad * 2, cw * 6 - ypad * 2, cw * 0.45); c.clip();
          g = c.createLinearGradient(x, y, x, y + cw * 6); g.addColorStop(0, "rgba(255,255,255,.4)"); g.addColorStop(0.18, "rgba(255,255,255,0)"); g.addColorStop(0.85, "rgba(80,40,10,0)"); g.addColorStop(1, "rgba(80,40,10,.3)");
          c.fillStyle = g; c.fillRect(x, y, cw * 6, cw * 6); c.restore();
        }
        var ix = x + cw * 0.85, iy = y + cw * 0.85, iw = cw * 4.3;
        c.save(); rr(c, ix, iy, iw, iw, cw * 0.75);
        if (M) { c.fillStyle = alpha(b.base, 0.9); c.fill(); c.strokeStyle = alpha(sc, 0.55); c.lineWidth = 1.5; c.stroke(); }
        else {
          g = c.createRadialGradient(ix + iw / 2, iy + iw / 2, iw * 0.1, ix + iw / 2, iy + iw / 2, iw * 0.7);
          g.addColorStop(0, K ? shade(sc, 0.12) : "#ffffff"); g.addColorStop(1, K ? shade(sc, -0.1) : "#ece3cf");
          c.fillStyle = g; c.fill(); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 2; c.stroke();
        }
        c.restore();

        if (K) {   /* inset look: shadow along the top edge, light lip along the bottom */
          c.save(); rr(c, ix, iy, iw, iw, cw * 0.75); c.clip();
          g = c.createLinearGradient(ix, iy, ix, iy + iw); g.addColorStop(0, "rgba(0,0,0,.34)"); g.addColorStop(0.14, "rgba(0,0,0,0)"); g.addColorStop(0.88, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,.32)");
          c.fillStyle = g; c.fillRect(ix, iy, iw, iw); c.restore();
        }
        for (j = 0; j < 4; j++) {
          var sp = YARD_SPOTS[i][j], sx = sp[0] * cw, sy = sp[1] * cw;
          g = c.createRadialGradient(sx - cw * 0.12, sy - cw * 0.12, cw * 0.05, sx, sy, cw * 0.48);
          g.addColorStop(0, K ? shade(sc, -0.2) : alpha(sc, 0.12)); g.addColorStop(1, K ? shade(sc, -0.42) : alpha(sc, 0.5));
          c.beginPath(); c.arc(sx, sy, cw * 0.46, 0, TAU); c.fillStyle = g; c.fill();
          c.strokeStyle = K ? shade(sc, -0.5) : sc; c.lineWidth = 2; c.stroke();
          c.beginPath(); if (K) { c.beginPath(); c.arc(sx, sy, cw * 0.46, Math.PI * 0.12, Math.PI * 0.88); c.strokeStyle = "rgba(255,255,255,.42)"; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(sx, sy, cw * 0.4, Math.PI * 1.15, Math.PI * 1.85); c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 2; c.stroke(); } else { c.beginPath(); c.arc(sx, sy, cw * 0.46, Math.PI * 1.1, Math.PI * 1.7); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.5; c.stroke(); }
        }
      }

      // 2. outer track tiles
      var tTop = D_REEF ? "rgba(125,211,252,.2)" : (P_LAG ? "rgba(186,230,253,.2)" : (E_TOMB ? "#fae6bc" : (C_KNG ? "#fff7fb" : (A_MDW ? "#faf0d2" : (T_RFT ? "#fffdf2" : (M ? alpha(b.cellA, 0.94) : shade(b.track, 0.12)))))));
      var tBot = D_REEF ? "rgba(12,74,110,.34)" : (P_LAG ? "rgba(14,165,233,.16)" : (E_TOMB ? "#e4c282" : (C_KNG ? "#fde2ef" : (A_MDW ? "#ebdca8" : (T_RFT ? "#f8edc8" : (M ? alpha(b.cellB, 0.94) : shade(b.track, -0.1)))))));
      var tLn = D_REEF ? "rgba(125,211,252,.52)" : (P_LAG ? "rgba(3,105,161,.72)" : (E_TOMB ? "rgba(146,64,14,.58)" : (C_KNG ? "rgba(244,114,182,.5)" : (A_MDW ? "rgba(110,75,30,.45)" : (T_RFT ? "rgba(30,41,59,.55)" : alpha(b.line, 0.52))))));
      for (i = 0; i < 52; i++) {
        if (P_LAG || D_REEF) {
          c.fillStyle = i % 2 ? tTop : tBot;
          c.fillRect(TRACK[i][0] * cw, TRACK[i][1] * cw, cw, cw);
          c.strokeStyle = tLn; c.lineWidth = 1.3;
          c.strokeRect(TRACK[i][0] * cw, TRACK[i][1] * cw, cw, cw);
        } else if (K) {
          var kp = [["#fbefd2", "#f0dbb0"], ["#f8c982", "#ecaa5c"], ["#fff4dc", "#f4e0ba"], ["#f6d194", "#eab46a"]][(i * 7 + (i > 25 ? 1 : 0)) % 4];
          tile(c, TRACK[i][0], TRACK[i][1], cw, kp[0], kp[1], "rgba(110,64,26,.35)");
        } else tile(c, TRACK[i][0], TRACK[i][1], cw, tTop, tBot, tLn);
      }

      // 3. home lanes + start tiles (with crisp white inner-bevel borders & theme texture)
      for (i = 0; i < 4; i++) {
        sc = cols[i];
        var cTop = (P_LAG || D_REEF) ? alpha(sc, 0.62) : (M ? alpha(sc, 0.76) : shade(sc, 0.25));
        var cBot = (P_LAG || D_REEF) ? alpha(sc, 0.34) : (M ? alpha(sc, 0.45) : shade(sc, -0.16));
        for (j = 0; j < 5; j++) {
          var hc = HOME_LANES[i][j], nx = j < 4 ? HOME_LANES[i][j + 1] : [7, 7], dx = nx[0] - hc[0], dy = nx[1] - hc[1];
          if (P_LAG || D_REEF) {
            var hgP = c.createLinearGradient(hc[0] * cw, hc[1] * cw, (hc[0] + 1) * cw, (hc[1] + 1) * cw);
            hgP.addColorStop(0, cTop); hgP.addColorStop(1, cBot);
            c.fillStyle = hgP; c.fillRect(hc[0] * cw, hc[1] * cw, cw, cw);
            c.strokeStyle = tLn; c.lineWidth = 1.3; c.strokeRect(hc[0] * cw, hc[1] * cw, cw, cw);
          } else {
            tile(c, hc[0], hc[1], cw, cTop, cBot, tLn, "rgba(255,255,255,.55)");
            if (A_MDW) {
              /* subtle sparkling glitter specks on Autumn Meadow home lanes */
              c.save(); c.fillStyle = "rgba(255,255,255,.55)";
              for (var gl = 0; gl < 6; gl++) {
                var gx = (hc[0] + 0.18 + ((gl * 37 + j * 19 + i * 11) % 64) / 100) * cw;
                var gy = (hc[1] + 0.18 + ((gl * 53 + j * 29 + i * 17) % 64) / 100) * cw;
                c.beginPath(); c.arc(gx, gy, Math.max(0.9, cw * 0.045), 0, TAU); c.fill();
              }
              c.restore();
            }
          }
          arrow(c, (hc[0] + 0.5) * cw, (hc[1] + 0.5) * cw, dx === 0 ? 0 : (dx > 0 ? 1 : -1), dy === 0 ? 0 : (dy > 0 ? 1 : -1), cw * 0.2, "rgba(255,255,255,.8)");
        }
        var s0 = TRACK[START_IDX[i]];
        if (P_LAG || D_REEF) {
          c.fillStyle = alpha(sc, 0.55); c.fillRect(s0[0] * cw, s0[1] * cw, cw, cw);
          c.strokeStyle = tLn; c.lineWidth = 1.3; c.strokeRect(s0[0] * cw, s0[1] * cw, cw, cw);
        } else {
          tile(c, s0[0], s0[1], cw, M ? alpha(sc, 0.88) : shade(sc, 0.22), M ? alpha(sc, 0.62) : shade(sc, -0.2), tLn, "rgba(255,255,255,.68)");
        }
      }

      // 4. safe stars / anchors + embossed medallions
      for (i = 0; i < SAFE_TRACK.length; i++) {
        var sq = TRACK[SAFE_TRACK[i]], isStart = START_IDX.indexOf(SAFE_TRACK[i]) >= 0;
        if (D_REEF) {
          /* Coral pink starfish safe squares */
          c.save(); c.translate((sq[0] + 0.5) * cw, (sq[1] + 0.5) * cw);
          if (!isStart) {
            c.fillStyle = "rgba(244,114,182,.26)"; c.beginPath(); c.arc(0, 0, cw * 0.42, 0, TAU); c.fill();
          }
          drawStarFill(c, 0, 0, cw * 0.36, isStart ? "#fef08a" : "#fb7185", isStart ? "#0369a1" : "#be123c");
          c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(0, 0, cw * 0.065, 0, TAU); c.fill();
          c.restore();
        } else if (P_LAG) {
          if (!isStart) drawAnchorIcon(c, (sq[0] + 0.5) * cw, (sq[1] + 0.5) * cw, cw * 0.34);
          else drawStarFill(c, (sq[0] + 0.5) * cw, (sq[1] + 0.5) * cw, cw * 0.3, "rgba(255,255,255,.88)", "rgba(3,105,161,.45)");
        } else if (A_MDW) {
          drawStarFill(c, (sq[0] + 0.5) * cw, (sq[1] + 0.5) * cw, cw * 0.35,
            isStart ? "rgba(255,255,255,.92)" : "#b09a76", isStart ? "rgba(0,0,0,.25)" : "#8c7450");
        } else if (E_TOMB) {
          if (!isStart) tile(c, sq[0], sq[1], cw, "#f5d08a", "#d4a04b", "rgba(120,53,15,.62)", "rgba(254,243,199,.5)");
          /* 8-petal Egyptian sun-lotus safe mark */
          c.save(); c.translate((sq[0] + 0.5) * cw, (sq[1] + 0.5) * cw);
          for (var ep = 0; ep < 8; ep++) {
            c.rotate(TAU / 8);
            c.fillStyle = isStart ? "rgba(255,255,255,.92)" : "#78350f";
            c.beginPath(); c.ellipse(cw * 0.18, 0, cw * 0.14, cw * 0.055, 0, 0, TAU); c.fill();
          }
          c.fillStyle = isStart ? "#fde047" : "#fef08a";
          c.beginPath(); c.arc(0, 0, cw * 0.09, 0, TAU); c.fill();
          c.restore();
        } else if (C_KNG) {
          if (!isStart) tile(c, sq[0], sq[1], cw, "#fbcfe8", "#f472b6", "rgba(219,39,119,.42)", "rgba(255,255,255,.72)");
          drawStarFill(c, (sq[0] + 0.5) * cw, (sq[1] + 0.5) * cw, cw * 0.34, "#ffffff", isStart ? "rgba(219,39,119,.4)" : "#ec4899");
        } else if (T_RFT) {
          if (!isStart) tile(c, sq[0], sq[1], cw, "#cbd5e1", "#94a3b8", "rgba(30,41,59,.55)", "rgba(255,255,255,.45)");
          drawStarFill(c, (sq[0] + 0.5) * cw, (sq[1] + 0.5) * cw, cw * 0.34,
            isStart ? "none" : "#ffffff", isStart ? "#ffffff" : "rgba(71,85,105,.35)");
        } else {
          if (K && !isStart) tile(c, sq[0], sq[1], cw, "#e98a3b", "#b8571c", "rgba(70,30,8,.65)", "rgba(255,232,190,.35)");
          drawStarFill(c, (sq[0] + 0.5) * cw, (sq[1] + 0.5) * cw, cw * 0.34,
            isStart ? "rgba(255,255,255,.96)" : (K ? "#5c240a" : (M ? "#fde047" : "#f59e0b")), isStart ? "rgba(0,0,0,.3)" : (K ? "rgba(255,220,160,.45)" : (M ? "rgba(0,0,0,.25)" : "#92400e")));
        }
      }

      // 4b. 2.5D wooden plank gates/bridges beside each corner yard exit (storybook/wood)
      if (K || b.tex === "wood") {
        var drawGate = function (gx, gy, horiz) {
          var gw = horiz ? cw * 1.48 : cw * 0.54, gh = horiz ? cw * 0.54 : cw * 1.48;
          c.save(); c.translate(gx - gw / 2, gy - gh / 2);
          c.shadowColor = "rgba(20,8,2,.55)"; c.shadowBlur = cw * 0.2; c.shadowOffsetY = cw * 0.09;
          var gg = c.createLinearGradient(0, 0, horiz ? 0 : gw, horiz ? gh : 0);
          gg.addColorStop(0, "#f5cc86"); gg.addColorStop(0.5, "#cc8f4e"); gg.addColorStop(1, "#7d4820");
          rr(c, 0, 0, gw, gh, cw * 0.09); c.fillStyle = gg; c.fill(); c.restore();
          c.save(); c.translate(gx - gw / 2, gy - gh / 2);
          c.strokeStyle = "#5c3114"; c.lineWidth = 1.2; rr(c, 0, 0, gw, gh, cw * 0.09); c.stroke();
          for (var p2 = 1; p2 <= 3; p2++) {
            c.beginPath();
            if (horiz) { c.moveTo(0, gh * p2 / 4); c.lineTo(gw, gh * p2 / 4); }
            else { c.moveTo(gw * p2 / 4, 0); c.lineTo(gw * p2 / 4, gh); }
            c.stroke();
          }
          c.fillStyle = "#451a03";
          [[gw * 0.16, gh * 0.18], [gw * 0.84, gh * 0.18], [gw * 0.16, gh * 0.82], [gw * 0.84, gh * 0.82]].forEach(function (rv) {
            c.beginPath(); c.arc(rv[0], rv[1], Math.max(1.2, cw * 0.035), 0, TAU); c.fill();
          });
          c.restore();
        };
        drawGate(2.15 * cw, 5.95 * cw, true);
        drawGate(9.05 * cw, 2.15 * cw, false);
        drawGate(12.85 * cw, 9.05 * cw, true);
        drawGate(5.95 * cw, 12.85 * cw, false);
      }

      // 5. centre finish triangles (Pirate Lagoon uses seamless shallow aqua halo under Treasure Island)
      var ctr = 7.5 * cw, tris = [
        [[6 * cw, 6 * cw], [6 * cw, 9 * cw], [6 * cw, 7.5 * cw]],
        [[6 * cw, 6 * cw], [9 * cw, 6 * cw], [7.5 * cw, 6 * cw]],
        [[9 * cw, 6 * cw], [9 * cw, 9 * cw], [9 * cw, 7.5 * cw]],
        [[6 * cw, 9 * cw], [9 * cw, 9 * cw], [7.5 * cw, 9 * cw]]
      ];
      if (P_LAG || D_REEF) {
        var lgCtr = c.createRadialGradient(ctr, ctr, cw * 0.4, ctr, ctr, cw * 1.78);
        if (D_REEF) {
          lgCtr.addColorStop(0, "rgba(244,114,182,.42)"); lgCtr.addColorStop(0.55, "rgba(56,189,248,.3)"); lgCtr.addColorStop(1, "rgba(8,47,73,0)");
        } else {
          lgCtr.addColorStop(0, "rgba(186,230,253,.55)"); lgCtr.addColorStop(0.62, "rgba(103,232,249,.28)"); lgCtr.addColorStop(1, "rgba(34,211,238,0)");
        }
        c.fillStyle = lgCtr; c.beginPath(); c.arc(ctr, ctr, cw * 1.78, 0, TAU); c.fill();
        c.strokeStyle = D_REEF ? "rgba(186,230,253,.45)" : "rgba(12,74,110,.35)"; c.lineWidth = Math.max(1.4, cw * 0.05);
        if (D_REEF) {
          c.beginPath(); c.arc(ctr, ctr, cw * 1.48, 0, TAU); c.stroke();
        } else {
          [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach(function (ca) {
            c.beginPath(); c.moveTo(ctr + Math.cos(ca) * cw * 1.12, ctr + Math.sin(ca) * cw * 1.12);
            c.lineTo(ctr + Math.cos(ca) * cw * 1.65, ctr + Math.sin(ca) * cw * 1.65); c.stroke();
          });
        }
      } else {
        for (i = 0; i < 4; i++) {
          sc = cols[i];
          g = c.createLinearGradient(tris[i][2][0], tris[i][2][1], ctr, ctr);
          g.addColorStop(0, M ? alpha(shade(sc, 0.2), 0.95) : shade(sc, 0.16)); g.addColorStop(1, M ? alpha(sc, 0.55) : shade(sc, -0.18));
          c.beginPath(); c.moveTo(ctr, ctr); c.lineTo(tris[i][0][0], tris[i][0][1]); c.lineTo(tris[i][1][0], tris[i][1][1]); c.closePath();
          c.fillStyle = g; c.fill(); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = Math.max(1.8, cw * 0.06); c.stroke();
        }
      }

      c.restore();
      kMode = false;
      if (!hasScr && !P_LAG && !D_REEF) {
        if (K && api.noisePattern) { var kp = api.noisePattern(c); if (kp) { c.save(); rr(c, 0, 0, size, size, size * 0.045); c.clip(); c.globalAlpha = 0.24; c.fillStyle = kp; c.fillRect(0, 0, size, size); c.restore(); } }
        c.save(); rr(c, 0, 0, size, size, size * 0.045); c.clip();
        g = c.createLinearGradient(0, 0, size, size);
        g.addColorStop(0, "rgba(255,255,255,.12)"); g.addColorStop(0.35, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.1)");
        c.fillStyle = g; c.fillRect(0, 0, size, size); c.restore();
      }
    }

    /* ---------------------------------------------------------------
     * Particles (sparks / rings / confetti / 5 custom hop trails)
     * --------------------------------------------------------------- */
    function spawnSparks(x, y, col, n) {
      var trNow = api.getTrail ? api.getTrail() : P.trail;
      if (trNow === "none") return;
      var k = (size || 440) / 440, cnt = n || 14;
      if (ecoNow()) cnt = Math.max(2, Math.ceil(cnt * 0.45));
      for (var i = 0; i < cnt; i++) {
        var a = Math.random() * TAU, sp = (1.4 + Math.random() * 3.6) * k;
        var pc = trNow === "fire" ? (i % 2 ? "#f97316" : "#fde047") : (trNow === "rainbow" ? "hsl(" + Math.round(Math.random() * 360) + ",95%,62%)" : col);
        particles.push({ k: "s", x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, col: pc, r: (1.4 + Math.random() * 2.4) * Math.max(.8, k) });
      }
    }
    function spawnTrail(x, y, col) {
      if (REDUCE) return;
      if (api.spawnTrail) { api.spawnTrail(particles, x, y, col, size || 440); return; }
      if (P.trail === "none") return;
      var sz = size || 440;
      if (P.trail === "fire") {
        particles.push({ k: "f", x: x + (Math.random() - 0.5) * 4, y: y, vx: (Math.random() - 0.5) * 0.8, vy: -0.9 - Math.random() * 1.1, life: 0.9, col: Math.random() < 0.5 ? "#f97316" : "#fde047", r: sz * 0.02 });
      } else if (P.trail === "star") {
        particles.push({ k: "st", x: x, y: y, vx: (Math.random() - 0.5) * 0.9, vy: (Math.random() - 0.5) * 0.9, rot: Math.random() * TAU, life: 0.9, col: "#fde047", r: sz * 0.022 });
      } else if (P.trail === "rainbow") {
        particles.push({ k: "d", x: x, y: y, life: 0.85, col: "hsl(" + Math.round((performance.now() * 0.5) % 360) + ",95%,62%)", r: sz * 0.02 });
      } else {
        particles.push({ k: "d", x: x, y: y, life: 0.8, col: col, r: sz * 0.017 });
      }
    }
    function spawnRing(x, y, col, max) { particles.push({ k: "r", x: x, y: y, life: 1, col: col, max: max || size * 0.09 }); }
    function spawnConfetti(x, y, n) {
      if (ecoNow()) n = Math.max(4, Math.ceil(n * 0.45));
      var k = (size || 440) / 440, cols = seatColors().concat(["#ffffff", "#fde047"]);
      for (var i = 0; i < n; i++) {
        var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, sp = (3 + Math.random() * 6) * k;
        particles.push({ k: "c", x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, col: cols[i % cols.length], rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.4, w: (4 + Math.random() * 4) * Math.max(.8, k), h: (7 + Math.random() * 5) * Math.max(.8, k) });
      }
    }
    function stepParticles() {
      var sp = api.speed(), i, p;
      var pCap = ecoNow() ? 75 : 200;
      if (particles.length > pCap) particles.splice(0, particles.length - pCap);   /* hard budget: keeps the win celebration smooth on mid-range phones */
      for (i = particles.length - 1; i >= 0; i--) {
        p = particles[i];
        if (p.k === "r") p.life -= 0.05 * sp;
        else if (p.k === "d") p.life -= 0.07 * sp;
        else if (p.k === "f") { p.x += p.vx; p.y += p.vy; p.life -= 0.065 * sp; }
        else if (p.k === "st") { p.x += p.vx; p.y += p.vy; p.rot += 0.14; p.life -= 0.055 * sp; }
        else if (p.k === "h") { p.x += p.vx + Math.sin(p.life * 9) * 0.25; p.y += p.vy; p.life -= 0.032 * sp; }
        else if (p.k === "bb") { p.x += p.vx + Math.sin(p.life * 12) * 0.3; p.y += p.vy; p.life -= 0.03 * sp; }
        else if (p.k === "lf") { p.x += p.vx + Math.sin(p.rot) * 0.35; p.y += p.vy; p.rot += p.vr; p.life -= 0.032 * sp; }
        else if (p.k === "sn") { p.x += p.vx + Math.sin(p.life * 10) * 0.2; p.y += p.vy; p.life -= 0.034 * sp; }
        else if (p.k === "c") { p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.vx *= 0.99; p.rot += p.vr; p.life -= 0.011 * sp; }
        else { p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.05; p.life -= 0.03 * sp; }
        if (p.life <= 0) particles.splice(i, 1);
      }
    }

    /* ---------------------------------------------------------------
     * Geometry helpers & 3 Living Center Emblems
     * --------------------------------------------------------------- */
    function seatMap(n, noOff) {
      var base = n === 2 ? [0, 2] : (n === 3 ? [0, 1, 2] : [0, 1, 2, 3]);
      var off0 = (!noOff && !rm && cfg.mode !== "online") ? ((cfg.seatOff || 0) % 4 + 4) % 4 : 0;
      if (!off0) return base;
      return base.map(function (s) { return (s + off0) % 4; });
    }
    function ldHumanIdx() {
      if (!st || st.showcase) return -1;
      if (rm) return rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
      for (var i = 0; i < st.players.length; i++) if (!st.players[i].bot) return i;
      return -1;
    }
    function ldSingleHumanIdx() {
      if (!st || st.showcase) return -1;
      if (rm) return rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
      var found = -1;
      for (var i = 0; i < st.players.length; i++) {
        if (!st.players[i].bot) { if (found >= 0) return -1; found = i; }
      }
      return found;
    }
    function ldRotQ() {
      if (!st || !st.players || !st.players.length || !autoRotateOn()) return 0;
      var meIdx = ldSingleHumanIdx();
      if (meIdx < 0 || !st.players[meIdx]) return 0;
      return (3 - st.players[meIdx].seat + 4) % 4;
    }
    function rotPt(x, y, s, q) {
      if (q === 1) return { x: s - y, y: x };
      if (q === 2) return { x: s - x, y: s - y };
      if (q === 3) return { x: y, y: s - x };
      return { x: x, y: y };
    }
    function isTrackStep(s) { return (s >= 0 && s <= 50) || s === 57; }
    function stepProg(v) { return v === 57 ? 52 : Math.max(0, v + 1); }
    function trackIdx(seat, step) { return (START_IDX[seat] + (step === 57 ? 51 : step)) % 52; }
    function tokenCoords(seat, tIdx, step, s) {
      var cw = s / 15, col, row;
      if (step < 0) { col = YARD_SPOTS[seat][tIdx][0]; row = YARD_SPOTS[seat][tIdx][1]; }
      else if (isTrackStep(step)) { var tc = TRACK[trackIdx(seat, step)]; col = tc[0] + 0.5; row = tc[1] + 0.5; }
      else if (step <= 55) { var hc = HOME_LANES[seat][step - 51]; col = hc[0] + 0.5; row = hc[1] + 0.5; }
      else { col = FINISH_SPOTS[seat][tIdx][0]; row = FINISH_SPOTS[seat][tIdx][1]; }
      var rp = rotPt(col * cw, row * cw, s, ldRotQ());
      return { x: rp.x, y: rp.y, cw: cw };
    }

    function drawCenterEmblem(c, cx, cy, r, t) {
      var cols = seatColors(), g, i;
      c.save();
      if (P.center === "crown") {
        g = c.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
        g.addColorStop(0, "#fef9c3"); g.addColorStop(0.55, "#f59e0b"); g.addColorStop(1, "#78350f");
        c.shadowColor = "rgba(251,191,36,.8)"; c.shadowBlur = r * 0.85;
        c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = g; c.fill();
        c.shadowBlur = 0; c.strokeStyle = "#fff"; c.lineWidth = Math.max(1.5, r * 0.1); c.stroke();
        var s = r * (0.58 + 0.06 * Math.sin(t / 350));
        c.translate(cx, cy); c.fillStyle = "#451a03";
        c.beginPath(); c.moveTo(-s * 0.72, s * 0.45); c.lineTo(-s * 0.82, -s * 0.35); c.lineTo(-s * 0.3, s * 0.05);
        c.lineTo(0, -s * 0.65); c.lineTo(s * 0.3, s * 0.05); c.lineTo(s * 0.82, -s * 0.35); c.lineTo(s * 0.72, s * 0.45); c.closePath(); c.fill();
        c.fillStyle = "#fef08a"; c.fillRect(-s * 0.68, s * 0.3, s * 1.36, s * 0.2);
      } else if (P.center === "star") {
        c.translate(cx, cy); c.rotate((t / 2800) % TAU);
        c.shadowColor = "#fde047"; c.shadowBlur = r * 0.9;
        c.beginPath();
        for (i = 0; i < 16; i++) {
          var a = i * TAU / 16, rad = i % 2 ? r * 0.45 : r * 1.05;
          if (i) c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); else c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        c.closePath();
        g = c.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, "#ffffff"); g.addColorStop(0.5, "#fde047"); g.addColorStop(1, "#f59e0b");
        c.fillStyle = g; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.2; c.stroke();
      } else {
        if (c.createConicGradient) {
          g = c.createConicGradient((t / 2200) % TAU, cx, cy);
          for (i = 0; i < 4; i++) g.addColorStop(i / 4, cols[i]);
          g.addColorStop(1, cols[0]);
        } else g = "#fde047";
        c.shadowColor = "rgba(255,255,255,.8)"; c.shadowBlur = r * 0.9;
        c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = g; c.fill();
        c.shadowBlur = 0; c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = Math.max(1.5, r * 0.1); c.stroke();
        g = c.createRadialGradient(cx - r * 0.2, cy - r * 0.25, r * 0.05, cx, cy, r * 0.7);
        g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#cbd5e1");
        c.beginPath(); c.arc(cx, cy, r * 0.66, 0, TAU); c.fillStyle = g; c.fill();
        c.translate(cx, cy); c.rotate(-(t / 1500) % TAU);
        drawStarFill(c, 0, 0, r * 0.5, "#f59e0b", "#92400e");
      }
      c.restore();
    }

    /* ---------------------------------------------------------------
     * Dynamic frame (all 8 custom pieces + trails + hints)
     * --------------------------------------------------------------- */
    function drawFrame() {
      if (!ctx || !size) return;
      buildCache();
      var c = ctx, cw = size / 15, t = performance.now(), i, j, camA = null;
      if (st && st.players) {
        for (i = 0; i < st.players.length && !camA; i++) {
          var pan = st.players[i].anims;
          if (pan) for (j = 0; j < pan.length; j++) if (pan[j]) { camA = pan[j]; break; }
        }
      }
      ldCamTick(t, camA);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      var full = fullSz || (size + padX * 2);
      c.setTransform(dpr * ldCam.k, 0, 0, dpr * ldCam.k, (ldCam.tx + padX * ldCam.k) * dpr, (ldCam.ty + padY * ldCam.k) * dpr);
      if (off && off.width) c.drawImage(off, -padX, -padY, full, full);
      if (!st) return;

      var curB = api.getBoard();
      if (curB.tex !== "classic") ambient(c, t);
      var pulse = REDUCE ? 0.6 : 0.5 + 0.5 * Math.sin(t / 220), slow = REDUCE ? 0.5 : 0.5 + 0.5 * Math.sin(t / 520);

      var rq = ldRotQ(), suddenOn = !!(st.suddenDeath && st.suddenActive);
      for (i = 0; i < SAFE_TRACK.length; i++) {
        var sq = TRACK[SAFE_TRACK[i]], srp = rotPt((sq[0] + 0.5) * cw, (sq[1] + 0.5) * cw, size, rq), tw = REDUCE ? 0.3 : 0.5 + 0.5 * Math.sin(t / 420 + i * 1.7);
        if (suddenOn) {
          c.save();
          c.fillStyle = "rgba(220,38,38," + (0.24 + 0.16 * tw).toFixed(3) + ")";
          c.beginPath(); c.arc(srp.x, srp.y, cw * 0.44, 0, TAU); c.fill();
          c.strokeStyle = "rgba(254,202,202,.85)"; c.lineWidth = Math.max(1.5, cw * 0.075); c.lineCap = "round";
          c.beginPath(); c.moveTo(srp.x - cw * 0.22, srp.y - cw * 0.22); c.lineTo(srp.x + cw * 0.22, srp.y + cw * 0.22);
          c.moveTo(srp.x + cw * 0.22, srp.y - cw * 0.22); c.lineTo(srp.x - cw * 0.22, srp.y + cw * 0.22); c.stroke();
          c.restore();
        } else {
          c.fillStyle = "rgba(253,224,71," + (0.06 + 0.2 * tw).toFixed(3) + ")";
          c.beginPath(); c.arc(srp.x, srp.y, cw * 0.44, 0, TAU); c.fill();
        }
      }
      /* Capture-to-Unlock padlock on locked home-lane entrances */
      if (st.capUnlock && !st.winner) {
        for (i = 0; i < st.players.length; i++) {
          var lpl = st.players[i];
          if (!lpl.unlocked && !lpl.done) {
            var h0 = HOME_LANES[lpl.seat][0], hr0 = rotPt((h0[0] + 0.5) * cw, (h0[1] + 0.5) * cw, size, rq);
            c.save(); c.fillStyle = "rgba(15,23,42,.72)"; c.strokeStyle = "#fca5a5"; c.lineWidth = 1.5;
            c.beginPath(); c.arc(hr0.x, hr0.y, cw * 0.34, 0, TAU); c.fill(); c.stroke();
            c.font = Math.max(9, Math.round(cw * 0.36)) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
            c.fillText("🔒", hr0.x, hr0.y + 0.5); c.restore();
          }
        }
      }
      /* Ludo Mystery Crates (🎁) */
      if (st.crates && st.crates.length) {
        for (i = 0; i < st.crates.length; i++) {
          var tc0 = TRACK[st.crates[i]], crp = rotPt((tc0[0] + 0.5) * cw, (tc0[1] + 0.5) * cw, size, rq);
          var cbob = REDUCE ? 0 : Math.sin(t / 260 + i * 1.6) * cw * 0.08, cs = cw * 0.34, cby = crp.y + cbob;
          c.save();
          c.fillStyle = "rgba(168,85,247,.26)"; c.beginPath(); c.arc(crp.x, cby, cs * 1.28, 0, TAU); c.fill();
          var cg = c.createLinearGradient(crp.x - cs, cby - cs, crp.x + cs, cby + cs);
          cg.addColorStop(0, "#c084fc"); cg.addColorStop(1, "#6d28d9");
          rr(c, crp.x - cs, cby - cs * 0.85, cs * 2, cs * 1.7, cs * 0.35); c.fillStyle = cg; c.fill();
          c.strokeStyle = "#fde047"; c.lineWidth = Math.max(1.3, cw * 0.045); c.stroke();
          c.fillStyle = "#fde047";
          c.fillRect(crp.x - cs * 0.16, cby - cs * 0.85, cs * 0.32, cs * 1.7);
          c.fillRect(crp.x - cs, cby - cs * 0.14, cs * 2, cs * 0.28);
          c.fillStyle = "#fff"; c.font = "900 " + Math.max(8, Math.round(cw * 0.3)) + "px sans-serif";
          c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", crp.x, cby + 0.5);
          c.restore();
        }
      }

      if (!st.winner && st.players[st.turn]) {
        var ap = st.players[st.turn], yy = YARDS[(ap.seat + rq) % 4];
        c.save();
        if (!curB.customColors && curB.tex === "pirate") {
          c.beginPath(); c.arc((yy[0] + 3) * cw, (yy[1] + 3) * cw, cw * 2.58, 0, TAU);
        } else {
          rr(c, yy[0] * cw + cw * 0.14, yy[1] * cw + cw * 0.14, cw * 6 - cw * 0.28, cw * 6 - cw * 0.28, cw * 0.6);
        }
        c.strokeStyle = alpha(ap.color, 0.5 + 0.45 * slow); c.lineWidth = cw * 0.12;
        c.shadowColor = ap.color; c.shadowBlur = cw * (0.4 + 0.7 * slow); c.stroke(); c.restore();
      }

      var curCtr = api.getCenter ? api.getCenter() : P.center;
      (api.drawCenter || drawCenterEmblem)(c, size / 2, size / 2, cw * (curCtr === "island" ? 1.05 : (curB.tex === "pirate" ? 0.86 : 0.68)), t);

      // destination markers for movable pieces (respecting hints toggle)
      if (P.hints && st.awaitMove && st.validTokens.length && st.players[st.turn]) {
        var vp = st.players[st.turn];
        for (j = 0; j < st.validTokens.length; j++) {
          var vt = st.validTokens[j], cur = vp.tokens[vt], ds = ldDestStep(vp, cur, st.dice);
          if (ds < 0 || (ds > 56 && ds !== 57)) continue;
          var dp = tokenCoords(vp.seat, vt, ds, size);
          c.save(); c.translate(dp.x, dp.y);
          c.fillStyle = alpha(vp.color, 0.3 + 0.22 * pulse); c.strokeStyle = "#ffffff"; c.lineWidth = 2;
          c.setLineDash([cw * 0.14, cw * 0.1]); c.lineDashOffset = -t / 70;
          c.beginPath(); c.arc(0, 0, cw * (0.34 + 0.07 * pulse), 0, TAU); c.fill(); c.stroke(); c.restore();
        }
      }

      /* fading tile-step highlights */
      for (i = stepGlows.length - 1; i >= 0; i--) {
        var sg = stepGlows[i], sa = 1 - (t - sg.t0) * api.speed() / 420;
        if (sa <= 0) { stepGlows.splice(i, 1); continue; }
        c.save(); c.globalAlpha = sa * 0.55; c.fillStyle = sg.col;
        rr(c, sg.x - cw * 0.44, sg.y - cw * 0.44, cw * 0.88, cw * 0.88, cw * 0.18); c.fill(); c.restore();
      }

      /* Home-lane runway glow + Exact-Roll Finish Indicator */
      if (!st.winner && st.players[st.turn]) {
        var hp0 = st.players[st.turn], homeSteps = hp0.tokens.filter(function (v) { return v >= 51 && v <= 55; });
        if (homeSteps.length && !REDUCE && cinematicFxOn()) {
          var wave = (t / 200) % 5;
          for (j = 0; j < 5; j++) {
            var hc2 = HOME_LANES[hp0.seat][j], hrp = rotPt((hc2[0] + 0.5) * cw, (hc2[1] + 0.5) * cw, size, rq), ga = Math.max(0, 1 - Math.abs(wave - j)) * 0.55;
            if (ga > 0.04) {
              c.save(); c.fillStyle = "rgba(254,240,138," + ga.toFixed(2) + ")";
              rr(c, hrp.x - cw * 0.38, hrp.y - cw * 0.38, cw * 0.76, cw * 0.76, cw * 0.16); c.fill(); c.restore();
            }
          }
        }
        /* Exact-Roll Finish Indicator now lives cleanly inside each player's footer tray below their dice card */
      }

      var curPc = api.getPiece ? api.getPiece() : P.piece;
      var baseR = Math.max(14, cw * (curPc === "pawn" || curPc === "doll" || curPc === "ship" ? 0.82 : 0.75)), groups = {}, list = [], draws = [], pl, t2, key, step, anim, activeAnim = null;
      var introDt = st.introT0 ? (t - st.introT0) * api.speed() : 9999;
      for (i = 0; i < st.players.length; i++) {
        pl = st.players[i];
        for (t2 = 0; t2 < pl.tokens.length; t2++) {
          step = pl.tokens[t2]; anim = pl.anims && pl.anims[t2];
          if (anim) activeAnim = anim;
          key = step < 0 ? "y" + pl.seat + "_" + t2 : (step === 56 ? "f" + pl.seat + "_" + t2 : (isTrackStep(step) ? "t" + trackIdx(pl.seat, step) : "h" + pl.seat + "_" + step));
          var item = { pIdx: i, tIdx: t2, pl: pl, step: step, anim: anim, key: key };
          list.push(item);
          if (!anim) { if (!groups[key]) groups[key] = []; groups[key].push(item); }
        }
      }
      var stackBadges = {};
      for (i = 0; i < list.length; i++) {
        var it = list[i], itPc = it.pl.piece || null, itEffPc = itPc || curPc;
        var itBaseR = Math.max(14, cw * (itEffPc === "pawn" || itEffPc === "doll" || itEffPc === "ship" ? 0.82 : 0.75));
        if (it.anim) {
          it.screenX = it.anim.x; it.screenY = it.anim.y;
          draws.push({ x: it.anim.x, y: it.anim.y - cw * 0.04, r: itBaseR * (it.anim.sc || 1.12), c: it.pl.color, pc: itPc, lift: cw * 0.14, sq: it.anim.sq || 0, rot: it.anim.rot || 0, z: 1e6 });
          continue;
        }
        var pos = tokenCoords(it.pl.seat, it.tIdx, it.step, size);
        var grp = groups[it.key] || [it], idx = grp.indexOf(it), len = grp.length, ox = 0, oy = 0, sc2 = 1;
        if (len > 1) {
          sc2 = 0.86; ox = (idx - (len - 1) / 2) * cw * 0.26; oy = -idx * cw * 0.05;
          var sameCnt = grp.filter(function (g2) { return g2.pIdx === it.pIdx || (st.teams && g2.pl.team === it.pl.team); }).length;
          var sbKey = it.key + "_" + (st.teams ? ("t" + it.pl.team) : it.pIdx);
          if (sameCnt > 1 && !stackBadges[sbKey]) {
            var isBlk = !!(st.blockade && isTrackStep(it.step) && START_IDX.indexOf(trackIdx(it.pl.seat, it.step)) < 0);
            stackBadges[sbKey] = { x: pos.x + cw * 0.34, y: pos.y - cw * 0.36, cx: pos.x, cy: pos.y, n: sameCnt, col: it.pl.color, blk: isBlk };
          }
        }
        it.screenX = pos.x + ox; it.screenY = pos.y + oy;
        var valid = st.awaitMove && it.pIdx === st.turn && st.validTokens.indexOf(it.tIdx) >= 0;
        var lift = REDUCE ? 0 : Math.max(0, Math.sin(t / 520 + i * 1.1) * cw * 0.03);
        var introSq = 0;
        if (!REDUCE && introDt < 900) {
          var del = (it.pIdx * 4 + it.tIdx) * 45, iu = Math.max(0, Math.min(1, (introDt - del) / 320));
          if (iu < 1) { lift += (1 - iu) * (1 - iu) * cw * 1.45; }
          else if (introDt - del < 450) { introSq = 0.16 * Math.sin(((introDt - del - 320) / 130) * Math.PI); }
        }
        if (valid) {
          lift = (REDUCE ? 0.5 : Math.abs(Math.sin(t / 220))) * cw * 0.2;
          /* crisp double translucent halo around movable tokens (storybook style) */
          c.save();
          c.strokeStyle = "rgba(255,255,255,.92)"; c.lineWidth = 2.4; c.shadowColor = "#fde047"; c.shadowBlur = 12;
          c.beginPath(); c.arc(it.screenX, it.screenY - cw * 0.04 - lift * 0.5, itBaseR * (1.02 + pulse * 0.14), 0, TAU); c.stroke();
          c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.5; c.shadowBlur = 0;
          c.beginPath(); c.ellipse(it.screenX, it.screenY + itBaseR * 0.62, itBaseR * (0.9 + pulse * 0.25), itBaseR * 0.34, 0, 0, TAU); c.stroke();
          c.restore();
        }
        it.drawY = it.screenY - cw * 0.04 - lift * 0.5;
        draws.push({ x: it.screenX, y: it.screenY - cw * 0.04, r: itBaseR * sc2, c: it.pl.color, pc: itPc, lift: lift, sq: introSq, rot: 0, z: it.screenY });
      }
      draws.sort(function (p, q3) { return p.z - q3.z; });
      for (i = 0; i < draws.length; i++) {
        var d0 = draws[i];
        if (d0.sq || d0.rot) {
          c.save(); c.translate(d0.x, d0.y);
          if (d0.rot) c.rotate(d0.rot);
          if (d0.sq) c.scale(1 + d0.sq, 1 - d0.sq);
          api.drawToken(c, 0, 0, d0.r, d0.c, d0.pc || null, null, d0.lift);
          c.restore();
        } else api.drawToken(c, d0.x, d0.y, d0.r, d0.c, d0.pc || null, null, d0.lift);
      }
      /* stack x2 / x3 pill badges + armored blockade wall frame */
      for (var sbk in stackBadges) {
        var sb = stackBadges[sbk];
        if (sb.blk) {
          c.save(); c.strokeStyle = "#fde047"; c.lineWidth = Math.max(2, cw * 0.085);
          c.shadowColor = sb.col; c.shadowBlur = 8;
          rr(c, sb.cx - cw * 0.46, sb.cy - cw * 0.46, cw * 0.92, cw * 0.92, cw * 0.2); c.stroke(); c.restore();
        }
        c.save(); c.fillStyle = sb.blk ? "#0f172a" : sb.col; c.strokeStyle = sb.blk ? "#fde047" : "#fff"; c.lineWidth = 1.6;
        var bw2 = sb.blk ? cw * 0.72 : cw * 0.56;
        rr(c, sb.x - bw2 / 2, sb.y - cw * 0.2, bw2, cw * 0.4, cw * 0.2); c.fill(); c.stroke();
        c.fillStyle = sb.blk ? "#fde047" : "#fff"; c.font = "900 " + Math.max(8.5, Math.round(cw * 0.24)) + "px sans-serif";
        c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(sb.blk ? ("🧱" + sb.n) : ("×" + sb.n), sb.x, sb.y + 0.5); c.restore();
      }
      /* Magnetic Home-Stretch orbiting golden embers on pieces in colored home lane (51..55) */
      if (cinematicFxOn() && !REDUCE && !st.winner) {
        for (i = 0; i < list.length; i++) {
          var hm = list[i];
          if (!hm.anim && hm.step >= 51 && hm.step <= 55) {
            c.save(); c.fillStyle = "#fde047"; c.shadowColor = "#f59e0b"; c.shadowBlur = 7;
            for (var eo = 0; eo < 3; eo++) {
              var ea = t / 360 + eo * TAU / 3 + i;
              c.beginPath(); c.arc(hm.screenX + Math.cos(ea) * baseR * 1.08, hm.screenY - cw * 0.12 + Math.sin(ea) * baseR * 0.72, cw * 0.085, 0, TAU); c.fill();
            }
            c.restore();
          }
        }
      }
      /* 6-roll golden comet ribbon */
      if (ldComet.length) {
        for (i = ldComet.length - 1; i >= 0; i--) {
          if (t - ldComet[i].t0 > 340) ldComet.splice(i, 1);
        }
        if (ldComet.length >= 2) {
          c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.globalCompositeOperation = "lighter";
          for (i = 1; i < ldComet.length; i++) {
            var lc0 = ldComet[i - 1], lc1 = ldComet[i], lcf = i / ldComet.length;
            c.strokeStyle = "rgba(253,224,71," + (lcf * 0.78).toFixed(2) + ")";
            c.lineWidth = Math.max(1.8, cw * 0.34 * lcf);
            c.beginPath(); c.moveTo(lc0.x, lc0.y); c.lineTo(lc1.x, lc1.y); c.stroke();
          }
          c.restore();
        }
      }
      st._rendered = list; overlays(c, list, cw, t);
      /* Capture comic slash & piece-signature impact overlay */
      for (i = ldSlashes.length - 1; i >= 0; i--) {
        var sls = ldSlashes[i], slu = (t - sls.t0) * api.speed() / sls.dur;
        if (slu >= 1) { ldSlashes.splice(i, 1); continue; }
        var sla = 1 - slu, slLen = cw * (1.2 + slu * 1.15), skind = sls.kind || "";
        c.save(); c.translate(sls.x, sls.y); c.globalAlpha = sla;
        if (skind === "hammer") {
          /* Thunder Hammer: vertical sky-bolt + electric shockwave */
          c.strokeStyle = "#38bdf8"; c.lineWidth = Math.max(2.6, cw * 0.16 * sla); c.lineCap = "round"; c.lineJoin = "round";
          c.shadowColor = "#38bdf8"; c.shadowBlur = 18;
          c.beginPath();
          c.moveTo(0, -slLen * 1.35); c.lineTo(-cw * 0.28, -slLen * 0.65); c.lineTo(cw * 0.24, -slLen * 0.35); c.lineTo(-cw * 0.1, 0);
          c.stroke();
          c.strokeStyle = "#fef08a"; c.lineWidth = Math.max(1.6, cw * 0.085 * sla);
          c.stroke();
          c.strokeStyle = "rgba(125,211,252," + (sla * 0.95).toFixed(2) + ")"; c.lineWidth = Math.max(2, cw * 0.15 * sla);
          c.beginPath(); c.ellipse(0, cw * 0.18, cw * (0.5 + slu * 1.75), cw * (0.24 + slu * 0.72), 0, 0, TAU); c.stroke();
          c.strokeStyle = "rgba(254,240,138," + (sla * 0.85).toFixed(2) + ")"; c.lineWidth = Math.max(1.4, cw * 0.1 * sla);
          c.beginPath(); c.ellipse(0, cw * 0.18, cw * (0.3 + slu * 1.2), cw * (0.14 + slu * 0.48), 0, 0, TAU); c.stroke();
        } else if (skind === "ninja") {
          /* Shadow Ninja: double crossed katana X-slash */
          [-0.74, 0.74].forEach(function (angS, idxS) {
            c.save(); c.rotate(angS);
            c.fillStyle = "#ffffff"; c.shadowColor = idxS ? "#38bdf8" : "#ef4444"; c.shadowBlur = 16;
            c.beginPath(); c.moveTo(-slLen * 1.15, 0); c.quadraticCurveTo(0, -cw * 0.24 * sla, slLen * 1.15, 0);
            c.quadraticCurveTo(0, cw * 0.24 * sla, -slLen * 1.15, 0); c.closePath(); c.fill();
            c.restore();
          });
          c.strokeStyle = "rgba(255,255,255," + (sla * 0.85).toFixed(2) + ")"; c.lineWidth = Math.max(1.5, cw * 0.12 * sla);
          c.beginPath(); c.arc(0, 0, cw * (0.38 + slu * 1.25), 0, TAU); c.stroke();
        } else if (skind === "hero") {
          /* Super Hero: magenta-gold horizontal sonic boom rings */
          c.shadowColor = "#f472b6"; c.shadowBlur = 18;
          c.strokeStyle = "rgba(244,114,182," + (sla * 0.95).toFixed(2) + ")"; c.lineWidth = Math.max(2.4, cw * 0.18 * sla);
          c.beginPath(); c.ellipse(0, cw * 0.12, cw * (0.55 + slu * 1.95), cw * (0.22 + slu * 0.68), 0, 0, TAU); c.stroke();
          c.shadowColor = "#fde047"; c.shadowBlur = 14;
          c.strokeStyle = "rgba(253,224,71," + (sla * 0.92).toFixed(2) + ")"; c.lineWidth = Math.max(1.6, cw * 0.11 * sla);
          c.beginPath(); c.ellipse(0, cw * 0.12, cw * (0.32 + slu * 1.38), cw * (0.12 + slu * 0.46), 0, 0, TAU); c.stroke();
        } else {
          /* default diagonal comic slash */
          c.save(); c.rotate(-0.68);
          c.fillStyle = "#ffffff"; c.shadowColor = "#ef4444"; c.shadowBlur = 16;
          c.beginPath(); c.moveTo(-slLen, 0); c.quadraticCurveTo(0, -cw * 0.28 * sla, slLen, 0);
          c.quadraticCurveTo(0, cw * 0.28 * sla, -slLen, 0); c.closePath(); c.fill();
          c.restore();
          c.strokeStyle = "#fde047"; c.lineWidth = Math.max(2, cw * 0.11 * sla); c.lineCap = "round"; c.lineJoin = "round";
          c.shadowColor = "#f97316"; c.shadowBlur = 12;
          c.beginPath();
          c.moveTo(-slLen * 0.72, -slLen * 0.55);
          c.lineTo(-cw * 0.18, -cw * 0.08);
          c.lineTo(cw * 0.22, -cw * 0.22);
          c.lineTo(slLen * 0.74, slLen * 0.55);
          c.stroke();
          c.strokeStyle = "rgba(254,202,202," + (sla * 0.9).toFixed(2) + ")"; c.lineWidth = Math.max(1.5, cw * 0.14 * sla);
          c.beginPath(); c.arc(0, 0, cw * (0.45 + 1.45 * slu), 0, TAU); c.stroke();
        }
        c.restore();
      }

      /* keep Ludo board rock-steady for crisp mobile readability */

      for (i = 0; i < particles.length; i++) {
        var pt = particles[i], a = Math.max(0, Math.min(1, pt.life));
        c.save(); c.globalAlpha = a;
        if (pt.k === "r") {
          c.strokeStyle = pt.col; c.lineWidth = Math.max(1, 4 * a); c.beginPath(); c.arc(pt.x, pt.y, pt.max * (1 - a) + 2, 0, TAU); c.stroke();
        } else if (pt.k === "c") {
          c.translate(pt.x, pt.y); c.rotate(pt.rot); c.fillStyle = pt.col; c.fillRect(-pt.w / 2, -pt.h / 2, pt.w, pt.h);
        } else if (pt.k === "st") {
          c.translate(pt.x, pt.y); c.rotate(pt.rot);
          drawStarFill(c, 0, 0, pt.r * a, pt.col, "#fff");
        } else if (pt.k === "h") {
          c.translate(pt.x, pt.y); var hz = pt.r * (0.6 + 0.4 * a) * 1.9; c.fillStyle = pt.col;
          c.beginPath(); c.moveTo(0, hz * 0.35); c.bezierCurveTo(-hz, -hz * 0.2, -hz * 0.5, -hz * 0.9, 0, -hz * 0.4); c.bezierCurveTo(hz * 0.5, -hz * 0.9, hz, -hz * 0.2, 0, hz * 0.35); c.fill();
        } else if (pt.k === "bb") {
          c.fillStyle = "rgba(186,230,253,.28)"; c.strokeStyle = "rgba(224,242,254,.95)"; c.lineWidth = 1.2;
          c.beginPath(); c.arc(pt.x, pt.y, pt.r, 0, TAU); c.fill(); c.stroke();
          c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(pt.x - pt.r * 0.35, pt.y - pt.r * 0.35, pt.r * 0.22, 0, TAU); c.fill();
        } else if (pt.k === "lf") {
          c.translate(pt.x, pt.y); c.rotate(pt.rot); c.fillStyle = pt.col;
          c.beginPath(); c.moveTo(0, -pt.r); c.quadraticCurveTo(pt.r * 0.95, 0, 0, pt.r); c.quadraticCurveTo(-pt.r * 0.95, 0, 0, -pt.r); c.fill();
          c.strokeStyle = "rgba(20,83,45,.55)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -pt.r * 0.9); c.lineTo(0, pt.r * 0.9); c.stroke();
        } else if (pt.k === "sn") {
          c.fillStyle = pt.col; c.shadowColor = "rgba(186,230,253,.9)"; c.shadowBlur = 5;
          c.beginPath(); c.arc(pt.x, pt.y, pt.r, 0, TAU); c.fill();
        } else if (pt.k === "d" || pt.k === "f") {
          c.fillStyle = pt.col; c.globalCompositeOperation = "lighter"; c.beginPath(); c.arc(pt.x, pt.y, pt.r * a, 0, TAU); c.fill();
        } else {
          c.globalCompositeOperation = "lighter"; c.fillStyle = pt.col;
          var sr = pt.r * (0.4 + 0.6 * a);
          if (particles.length < 70) { c.globalAlpha = a * 0.28; c.beginPath(); c.arc(pt.x, pt.y, sr * 2.3, 0, TAU); c.fill(); c.globalAlpha = a; }   /* soft glow without costly shadowBlur */
          c.beginPath(); c.arc(pt.x, pt.y, sr, 0, TAU); c.fill();
        }
        c.restore();
      }
      /* flying power cards */
      for (i = fxCards.length - 1; i >= 0; i--) {
        var fc = fxCards[i], fu = (t - fc.t0) * api.speed() / fc.dur;
        if (fu >= 1) { fxCards.splice(i, 1); continue; }
        var fx0 = fc.x + (fc.tx - fc.x) * fu, fy0 = fc.y + (fc.ty - fc.y) * fu - Math.sin(fu * Math.PI) * size * 0.18;
        c.save(); c.translate(fx0, fy0); c.rotate(fu * TAU * 0.75); c.globalAlpha = fu > 0.85 ? (1 - fu) / 0.15 : 1;
        c.fillStyle = fc.kind === "gold" ? "#f59e0b" : (fc.kind === "nudge" ? "#7c3aed" : "#0284c7"); c.strokeStyle = "#fde047"; c.lineWidth = 2;
        rr(c, -cw * 0.36, -cw * 0.46, cw * 0.72, cw * 0.92, cw * 0.14); c.fill(); c.stroke();
        var fcIm = PC_IMG[fc.kind];
        if (fcIm && fcIm.complete && fcIm.naturalWidth > 0) {
          c.drawImage(fcIm, -cw * 0.27, -cw * 0.27, cw * 0.54, cw * 0.54);
        } else {
          c.font = Math.round(cw * 0.44) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(fc.kind === "gold" ? "✨" : (fc.kind === "nudge" ? "🧲" : "🛡️"), 0, 1);
        }
        c.restore();
      }
      /* tile-anchored floating callouts */
      for (i = ldTexts.length - 1; i >= 0; i--) {
        var lt2 = ldTexts[i], tu = (t - lt2.t0) * api.speed() / lt2.dur;
        if (tu >= 1) { ldTexts.splice(i, 1); continue; }
        var lsc = tu < 0.18 ? 0.5 + (tu / 0.18) * 0.75 : 1.25 - (tu - 0.18) * 0.25, la = tu > 0.68 ? 1 - (tu - 0.68) / 0.32 : 1;
        var fsz = Math.max(12, Math.round(cw * 0.52));
        c.save(); c.globalAlpha = Math.max(0, la); c.translate(lt2.x, lt2.y - tu * cw * 1.15); c.scale(lsc, lsc);
        c.font = "900 " + fsz + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
        c.strokeStyle = "rgba(15,23,42,.88)"; c.lineWidth = fsz * 0.24; c.strokeText(lt2.txt, 0, 0);
        c.fillStyle = lt2.col; c.fillText(lt2.txt, 0, 0); c.restore();
      }
    }

    function adaptHd(now) {
      var dt = now - prevNow; prevNow = now;
      if (dt <= 0 || dt > 200) { slowN = 0; return; }
      slowN = dt > 36 ? slowN + 1 : Math.max(0, slowN - 1);
      if (slowN >= 18 && dprCap > 1.5 && now - lastDprT > 1200) { dprCap = dprCap > 2.4 ? 2 : 1.5; slowN = 0; lastDprT = now; resizeBoard(); }
    }
    function loop(now) {
      raf = 0;
      if (!st || view !== "game" || !cv || document.hidden) { prevNow = 0; return; }
      adaptHd(now);
      var fast = particles.length > 0 || ldTexts.length > 0 || fxCards.length > 0 || stepGlows.length > 0 || ldSlashes.length > 0 || ldComet.length > 0 || ldCam.k > 1.003 || !!(ldCam.hold && now < ldCam.until) || st.awaitMove || st.busy || (st.introT0 && now - st.introT0 < 1000);
      if ((fast && !(particles.length > 90 && now - lastT < 30)) || now - lastT >= 33) { lastT = now; if (particles.length && now >= ldHitstopUntil) stepParticles(); drawFrame(); }   /* heavy FX: cap to ~33fps so frames stay even */
      raf = window.requestAnimationFrame(loop);
    }
    function kickLoop() { if (!raf && cv && st && view === "game") raf = window.requestAnimationFrame(loop); }

    function resizeBoard() {
      if (!cv || !host) return;
      var wrap = q(".lx-bw", host); if (!wrap) return;
      var scrKey = (api.hasScrollArt && api.hasScrollArt()) || "", hasScr = !!scrKey;
      wrap.classList.toggle("has-scroll", hasScr);
      var full = Math.floor(wrap.clientWidth);
      if (full < 40) return;
      var effCap = ecoNow() ? 1.5 : dprCap;
      dpr = Math.min(Math.max(window.devicePixelRatio || 1, ecoNow() ? 1.25 : 2), effCap);
      var npx, npy, inner;
      if (scrKey === "scroll") {
        npx = Math.round(full * 0.076);
        npy = Math.round(full * 0.076);
        inner = Math.max(40, Math.round(full * 0.816));
      } else if (hasScr) {
        npx = Math.round(full * 0.088);
        npy = Math.round(full * 0.088);
        inner = Math.max(40, full - npx * 2);
      } else {
        npx = Math.round(full * 0.024);
        npy = npx;
        inner = Math.max(40, full - npx * 2);
      }
      if (inner !== size || full !== fullSz || npx !== padX || npy !== padY || cv.width !== Math.round(full * dpr)) {
        size = inner; fullSz = full; padX = npx; padY = npy;
        wrap.style.marginTop = wrap.style.marginBottom = "0px";
        cv.style.left = cv.style.top = "0px"; cv.style.width = cv.style.height = full + "px";
        cv.width = Math.round(full * dpr); cv.height = Math.round(full * dpr); offKey = "";
      }
      drawFrame();
    }
    /* ---------------------------------------------------------------
     * 3D dice
     * --------------------------------------------------------------- */
    function pipFace(n) {
      var on = PIPS[n] || [], h = '<div class="lx-f lx-f' + n + '" data-v="' + n + '">', i;
      for (i = 0; i < 9; i++) h += '<i' + (on.indexOf(i) >= 0 ? ' class="o"' : '') + '></i>';
      return h + '<b class="lx-fn">' + n + '</b></div>';
    }
    function cubeHTML(spin, idx) {
      return '<div class="lx-tilt"><div class="lx-cube' + (spin ? " spin" : "") + '"' + (spin ? "" : ' id="ld-cube' + (idx == null ? "" : "-" + idx) + '"') + '>' + [1, 2, 3, 4, 5, 6].map(pipFace).join("") + '<div class="lx-f lx-core lx-c1"></div><div class="lx-f lx-core lx-c2"></div><div class="lx-f lx-core lx-c3"></div></div></div>';
    }
    function dieVars(color) { return "--dc:" + color + ";--dp:" + shade(color, -0.42) + ";--dpl:" + shade(color, 0.12) + ";"; }

    function setCube(v, anim, ms, idx) {
      var cube = q(perDie ? "#ld-cube-" + idx : "#ld-cube", host); if (!cube) return;
      var dieRot = rotOf(idx);
      var t = FACE_ROT[v] || FACE_ROT[1], nx, ny;
      if (anim && !REDUCE) {
        nx = Math.ceil(dieRot.x / 360) * 360 + 360 * (1 + Math.floor(Math.random() * 2)) + t[0];
        ny = Math.ceil(dieRot.y / 360) * 360 + 360 * (2 + Math.floor(Math.random() * 2)) + t[1];
        cube.style.transition = "transform " + ms + "ms cubic-bezier(.12,.75,.2,1)";
      } else {
        nx = Math.round(dieRot.x / 360) * 360 + t[0]; ny = Math.round(dieRot.y / 360) * 360 + t[1];
        cube.style.transition = "none";
      }
      dieRot.x = nx; dieRot.y = ny;
      cube.style.transform = "rotateX(" + nx + "deg) rotateY(" + ny + "deg)";
    }
    function paintDie(idx) {
      var pl = st && st.players[idx]; if (!pl) return;
      var tgt = perDie ? dwEl(idx) : q(".lx-dock", host); if (!tgt) return;
      tgt.style.setProperty("--dc", pl.color);
      tgt.style.setProperty("--dp", shade(pl.color, -0.42));
      tgt.style.setProperty("--dpl", shade(pl.color, 0.12));
      tgt.setAttribute("data-c", pl.color);
    }
    function dieVisual(idx, val, ms) {
      paintDie(idx);
      var d = dieEl(idx), dw = dwEl(idx); if (!d || !dw) return;
      setCube(val, true, ms, idx);
      d.style.setProperty("--jd", ms + "ms"); dw.style.setProperty("--jd", ms + "ms");
      d.classList.remove("jump", "land"); dw.classList.remove("rolling"); void d.offsetWidth;
      d.classList.add("jump"); dw.classList.add("rolling");
      clearTimeout(d._rollT);
      d._rollT = setTimeout(function () { d.classList.remove("jump"); dw.classList.remove("rolling"); }, ms + 60);
    }
    function refreshLast(idx) {
      if (!st || !st.players[idx]) return;
      var el = q("#ld-last-" + idx, host); if (!el) return;
      el.textContent = st.players[idx].lastDice || "–";
      el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
    }

    /* ---------------------------------------------------------------
     * FX helpers
     * --------------------------------------------------------------- */
    function toast(txt, col) {
      var el = q("#ld-toast", host); if (!el) return;
      el.textContent = txt; el.style.setProperty("--tc", col || "#f59e0b");
      el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
    }
    function shake() {
      if (!cinematicFxOn()) return;
      var w = q(".lx-bw", host); if (!w) return;
      w.classList.remove("shake"); void w.offsetWidth; w.classList.add("shake");
    }
    function turnTxt(n) { return n === "You" ? "Your turn" : n + "'s turn"; }
    function setMsg(txt) {
      if (st) st.msg = txt;
      var el = q("#ld-msg", host); if (el) el.textContent = txt;
    }
    function showReaction(pIdx, emo) {
      var chip = q("#ld-chip-" + pIdx, host); if (!chip) return;
      var old = chip.querySelector(".bg-bubble"); if (old) old.remove();
      var sp = document.createElement("span");
      var isTxt = String(emo || "").length > 2 && /[A-Za-z]/.test(emo);
      sp.className = "bg-bubble" + (isTxt ? " txt" : ""); sp.textContent = emo;
      chip.appendChild(sp); setTimeout(function () { if (sp.parentNode) sp.remove(); }, isTxt ? 1850 : 1350);
    }

    /* ---------------------------------------------------------------
     * Game rules & hop trail animations
     * --------------------------------------------------------------- */
    function isSafeSq(sq) {
      if (st && st.suddenDeath && st.suddenActive) return false;
      return SAFE_TRACK.indexOf(sq) >= 0;
    }
    function canEnterHome(pl) {
      return !st || !st.capUnlock || !!(pl && pl.unlocked);
    }
    function isBlockadeSq(sq, moverPl) {
      if (!st || !st.blockade || START_IDX.indexOf(sq) >= 0) return false;
      var counts = {}, i, o, k;
      for (i = 0; i < st.players.length; i++) {
        o = st.players[i];
        if (o === moverPl || (st.teams && moverPl && o.team === moverPl.team)) continue;
        var grpKey = st.teams ? ("t" + o.team) : ("p" + i);
        for (k = 0; k < o.tokens.length; k++) {
          if (isTrackStep(o.tokens[k]) && trackIdx(o.seat, o.tokens[k]) === sq) {
            counts[grpKey] = (counts[grpKey] || 0) + 1;
            if (counts[grpKey] >= 2) return true;
          }
        }
      }
      return false;
    }
    function ldMovePath(pl, cur, dice) {
      if (cur < 0) {
        if (dice !== 6) return null;
        return [0];
      }
      var path = [], s, k;
      if (canEnterHome(pl)) {
        if (cur === 57) {
          for (k = 1; k <= dice; k++) path.push(k - 1);
        } else {
          if (cur + dice > 56) return null;
          for (s = cur + 1; s <= cur + dice; s++) path.push(s);
        }
      } else {
        /* Capture to Unlock Home: loop smoothly around all 52 outer track tiles (step 57 = TRACK[51]) */
        var base52 = cur === 57 ? 51 : cur;
        for (k = 1; k <= dice; k++) {
          var n52 = (base52 + k) % 52;
          path.push(n52 === 51 ? 57 : n52);
        }
      }
      return path;
    }
    function ldDestStep(pl, cur, dice) {
      var path = ldMovePath(pl, cur, dice);
      return path && path.length ? path[path.length - 1] : -99;
    }
    function ldSpawnCrates(existing, players, want) {
      var arr = (existing || []).slice(), used = {}, i, k, pool = [];
      for (i = 0; i < SAFE_TRACK.length; i++) used[SAFE_TRACK[i]] = 1;
      for (i = 0; i < arr.length; i++) used[arr[i]] = 1;
      if (players) for (i = 0; i < players.length; i++) {
        for (k = 0; k < players[i].tokens.length; k++) {
          var v = players[i].tokens[k];
          if (isTrackStep(v)) used[trackIdx(players[i].seat, v)] = 1;
        }
      }
      for (i = 0; i < 52; i++) if (!used[i]) pool.push(i);
      while (arr.length < (want || 2) && pool.length) {
        arr.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      }
      return arr;
    }
    function addPts(pl, delta, x, y, tag) {
      if (!st || !st.rush || !pl || !delta) return;
      pl.pts = (pl.pts || 0) + delta;
      if (x != null && delta >= 5) ldPop("+" + delta + " PTS" + (tag ? " " + tag : ""), x, y - size * 0.085, "#fde047", 950);
    }
    function legalMoves(pl, dice) {
      var valid = [];
      for (var t = 0; t < pl.tokens.length; t++) {
        var s = pl.tokens[t];
        var path = ldMovePath(pl, s, dice);
        if (!path) continue;
        if (st && st.blockade) {
          var blocked = false;
          for (var j = 0; j < path.length; j++) {
            if (isTrackStep(path[j]) && isBlockadeSq(trackIdx(pl.seat, path[j]), pl)) { blocked = true; break; }
          }
          if (blocked) continue;
        }
        valid.push(t);
      }
      return valid;
    }

    function animateHop(pl, tIdx, steps, onDone, o) {
      o = o || {};
      var i = 0, g = gen;
      if (!pl.anims) pl.anims = [];
      kickLoop();
      function next() {
        if (g !== gen) return;
        if (!st || i >= steps.length) { pl.anims[tIdx] = null; if (st) drawFrame(); if (onDone) onDone(); return; }
        var from = tokenCoords(pl.seat, tIdx, pl.tokens[tIdx], size);
        var to = tokenCoords(pl.seat, tIdx, steps[i], size);
        var effPc = pl.piece || (api.getPiece ? api.getPiece() : P.piece);
        var isHam = effPc === "hammer", isNin = effPc === "shninja" || effPc === "ninja", isHer = effPc === "hero";
        var lastHop = i === steps.length - 1, start = performance.now(), ms = api.dur(lastHop && o.lastMs ? o.lastMs : (o.ms || 190)), baseArc = lastHop && o.lastArc ? o.lastArc : (o.arc || 0.03), arcK = isHam ? baseArc * 1.45 : baseArc, pLast = 0;
        if (!o.quiet) { playHopSfx(i); if (!pl.bot) vibrate("hop"); }
        function tick(now) {
          if (!st || g !== gen) return;
          if (st.paused) { if (pLast) start += now - pLast; pLast = now; window.requestAnimationFrame(tick); return; }
          if (pLast) { start += now - pLast; pLast = 0; }
          var t = Math.min(1, (now - start) / ms), arc = Math.sin(t * Math.PI) * (size * arcK);
          var px = from.x + (to.x - from.x) * t, py = from.y + (to.y - from.y) * t - arc;
          var sq = isHer ? Math.sin(t * Math.PI) * 0.24 : (t < 0.2 ? -0.14 * Math.sin((t / 0.2) * Math.PI) : (t > 0.78 ? (isHam ? 0.26 : 0.18) * Math.sin(((t - 0.78) / 0.22) * Math.PI) : 0));
          var rot = o.spin ? (i + t) * TAU * 0.85 : (isNin ? (i + t) * TAU * 1.45 : (isHam ? Math.sin(t * Math.PI) * 0.78 : 0));
          var scA = o.spin ? 0.96 : ((isHer ? 1.12 : 1.08) + (isHer ? 0.1 : 0.08) * Math.sin(t * Math.PI));
          pl.anims[tIdx] = { x: px, y: py, sq: sq, rot: rot, sc: scA };
          if (o.sixComet && cinematicFxOn() && !REDUCE) {
            ldComet.push({ x: px, y: py, t0: now });
            if (ldComet.length > 22) ldComet.shift();
            if (Math.random() < 0.5) spawnSparks(px, py, "#fde047", 1);
          }
          if (Math.random() < (o.trail || 0.72)) spawnTrail(px, py, pl.color);
          if (o.trail && Math.random() < 0.18) spawnSparks(px, py, "#ffffff", 2);
          if (t < 1) window.requestAnimationFrame(tick);
          else {
            if (!o.spin) {
              stepGlows.push({ x: to.x, y: to.y, col: pl.color, t0: performance.now() });
              if (steps.length > 1) spawnSparks(to.x, to.y + size * 0.015, "#ffffff", 3);
            }
            pl.tokens[tIdx] = steps[i]; i++; next();
          }
        }
        window.requestAnimationFrame(tick);
      }
      next();
    }

    function pushOnlineState(nextTurn, winnerIdx, msg) {
      if (!rm || !st) return;
      var allTokens = st.players.map(function (p) { return { t: p.tokens.slice() }; });
      var up = {
        "ld.tokens": allTokens,
        "ld.turn": nextTurn,
        "ld.turns": st.turns || 0,
        "ld.suddenActive": !!st.suddenActive,
        "ld.scores": st.players.map(function (p) { return p.pts || 0; }),
        "ld.unlocked": st.players.map(function (p) { return !!p.unlocked; }),
        "ld.dice": st.dice,
        "ld.sixes": st.sixes,
        "ld.msg": msg
      };
      if (winnerIdx >= 0) { up.status = "finished"; up["ld.winner"] = winnerIdx; }
      rm.F.updateDoc(rm.ref, up).catch(function () { });
    }

    var LD_SAVE_KEY = "iti_ld_save_v1";
    function ldSaveGame() {
      if (rm || !st || st.showcase || st.winner || view !== "game" || (st.busy && !st.pendingNudge)) return;
      var pnTurn = st.pendingNudge ? st.pendingNudge.turn : -1;
      var savedSixes = st.awaitMove ? Math.max(0, (st.sixes || 0) - (st.dice === 6 ? 1 : 0)) : (st.sixes || 0);
      saveJsonLS(LD_SAVE_KEY, {
        mode: cfg.mode, tournKey: st.tournKey || "", turbo: !!cfg.turbo, teams: !!st.teams, rush: !!st.rush, capUnlock: !!st.capUnlock, blockade: !!st.blockade, suddenDeath: !!st.suddenDeath, suddenActive: !!st.suddenActive, cratesOn: !!st.cratesOn, crates: (st.crates || []).slice(), diff: cfg.diff || "normal", count: st.players.length,
        players: st.players.map(function (p, idx) {
          var c0 = p.cards ? { gold: p.cards.gold | 0, shield: p.cards.shield | 0, nudge: (p.cards.nudge | 0) + (idx === pnTurn ? 1 : 0) } : { gold: 0, shield: 0, nudge: idx === pnTurn ? 1 : 0 };
          return { bid: p.bid != null ? p.bid : null, seat: p.seat, team: p.team, name: p.name, color: p.color, piece: p.piece || "", avatar: p.avatar || "", tokens: p.tokens.slice(), bot: !!p.bot, shield: p.shield | 0, done: !!p.done, pilot: !!p.pilot, pts: p.pts || 0, unlocked: !!p.unlocked, lastDice: p.lastDice || 1, cards: c0 };
        }),
        turn: st.turn, dice: st.dice, sixes: savedSixes, turns: st.turns || 0,
        force: st.force || 0, nudgeArmed: pnTurn >= 0 ? false : !!st.nudgeArmed, undos: st.undos == null ? 3 : st.undos,
        stats: st.stats || [], t0: st.t0 || Date.now(),
        order: (st.order || []).map(function (p) { return st.players.indexOf(p); }).filter(function (i) { return i >= 0; }),
        msg: st.msg || "", savedAt: Date.now()
      });
    }
    function ldClearSave() { saveJsonLS(LD_SAVE_KEY, null); }
    function ldResumeHTML() {
      var sv = loadJsonLS(LD_SAVE_KEY);
      if (!sv || !sv.players || !sv.players.length) return "";
      var homeTot = sv.players.reduce(function (acc, p) { return acc + (p.tokens || []).filter(function (v) { return v === 56; }).length; }, 0);
      return '<div class="lx-resume ag-glass lx-enter">' +
        '<div class="lx-res-info"><div class="lx-res-t">▶ Unfinished Ludo Match</div>' +
        '<div class="lx-res-s">' + (sv.tournKey || sv.mode === "tourn" ? "4P Cup" : (sv.mode === "local" ? "Pass & Play" : "vs Bots")) + ' · ' + sv.players.length + 'P' + (sv.teams ? ' 2v2' : '') + ' · ' + (sv.turbo ? 'Turbo' : 'Classic') + ' · ' + homeTot + ' Home</div></div>' +
        '<button type="button" class="lx-res-go" data-ld="resume">Resume</button>' +
        '<button type="button" class="lx-res-x" data-ld="discard" aria-label="Discard saved match">✕</button></div>';
    }
    function ldResumeMatch() {
      var sv = loadJsonLS(LD_SAVE_KEY);
      if (!sv || !sv.players || !sv.players.length) return;
      gen++; clearTimeout(diceT); clearTimeout(botT); ldTimer.stop(); clearTimeout(ldPilotT); rm = null; lookEnd();
      cfg.mode = sv.mode || "ai"; cfg.turbo = !!sv.turbo; cfg.teams = !!sv.teams; cfg.rush = !!sv.rush; cfg.capUnlock = !!sv.capUnlock; cfg.blockade = !!sv.blockade; cfg.suddenDeath = !!sv.suddenDeath; cfg.crates = !!sv.cratesOn; cfg.diff = sv.diff || "normal"; cfg.count = sv.players.length; sv.players.forEach(function (sp0, si0) { if (si0 < 4) { cfg.names[si0] = sp0.name || cfg.names[si0]; if (cfg.mode === "local") cfg.localBots[si0] = !!sp0.bot; } });
      var pls = sv.players.map(function (p) {
        var c = p.cards || {};
        return { bid: p.bid != null ? p.bid : undefined, seat: p.seat, team: p.team != null ? p.team : (p.seat % 2), name: p.name, color: p.color, piece: p.piece || "", avatar: p.avatar || "", tokens: (p.tokens || [-1, -1]).slice(), bot: !!p.bot, anims: [], shield: p.shield | 0, done: !!p.done, pilot: !!p.pilot, pts: p.pts || 0, unlocked: !!p.unlocked, lastDice: p.lastDice || 1, cards: { gold: c.gold | 0, shield: c.shield | 0, nudge: c.nudge | 0 } };
      });
      var ord = (sv.order || []).map(function (i) { return pls[i]; }).filter(Boolean);
      st = {
        players: pls, tournKey: sv.tournKey || "", teams: !!sv.teams, rush: !!sv.rush, capUnlock: !!sv.capUnlock, blockade: !!sv.blockade, suddenDeath: !!sv.suddenDeath, suddenActive: !!sv.suddenActive, cratesOn: !!sv.cratesOn, crates: Array.isArray(sv.crates) ? sv.crates.slice() : [], stats: sv.stats || [], t0: sv.t0 || Date.now(), introT0: 0,
        feedTxt: "▶ Match resumed!", turn: Math.min(sv.turn || 0, pls.length - 1), dice: sv.dice || 6, sixes: sv.sixes || 0, turns: sv.turns || 0,
        force: sv.force || 0, nudgeArmed: !!sv.nudgeArmed, undos: sv.undos == null ? 3 : sv.undos,
        moveId: 0, busy: false, awaitMove: false, validTokens: [], winner: null, order: ord,
        msg: sv.msg || turnTxt(pls[sv.turn || 0].name)
      };
      if (st.players[st.turn] && st.players[st.turn].done) { st.turn = finNext(st, st.turn); st.msg = turnTxt(st.players[st.turn].name); }
      preloadPlayerPieces(pls); preloadPlayerAvatars(pls); particles = []; ldTexts = []; stepGlows = []; fxCards = []; ldSlashes = []; ldComet = []; ldHitstopUntil = 0; ldCamReset(); view = "game"; render();
    }

    function endTurn(bonus, isActor) {
      if (!st || st.winner) return;
      st.busy = false; st.awaitMove = false; st.validTokens = [];
      var prevTurn = st.turn;
      var nextTurn = (bonus && !st.players[st.turn].done) ? st.turn : finNext(st, st.turn);
      if (!bonus) {
        st.sixes = 0; st.turns = (st.turns || 0) + 1;
        if (st.turns % 12 === 0) comeback();
        if (!rm && st.cratesOn && st.crates && st.crates.length < 2 && st.turns % 6 === 0) {
          st.crates = ldSpawnCrates(st.crates, st.players, Math.min(2, st.crates.length + 1));
        }
        if (st.suddenDeath && !st.suddenActive && st.turns >= SUDDEN_TURN) {
          st.suddenActive = true;
          toast("💀 SUDDEN DEATH!", "#ef4444");
          ldPop("💀 SAFE STARS GONE!", size / 2, size * 0.44, "#fca5a5", 1600);
          feed("💀 Sudden Death! All Safe Stars are deactivated!");
          playSfx("danger"); flash("#ef4444"); shake(); vibrate("capture");
        }
        if (st.rush && st.turns >= RUSH_ROUNDS * st.players.length) {
          var grpOf = function (p) { return st.teams ? st.players.filter(function (q0) { return q0.team === p.team; }) : [p]; };
          var scoreOf = function (p) { return grpOf(p).reduce(function (a, q0) { return a + (q0.pts || 0); }, 0); };
          var homeOf = function (p) { return grpOf(p).reduce(function (a, q0) { return a + q0.tokens.filter(function (v) { return v === 56; }).length; }, 0); };
          var progOf = function (p) { return grpOf(p).reduce(function (a, q0) { return a + q0.tokens.reduce(function (ac, v) { return ac + stepProg(v); }, 0); }, 0); };
          var bestP = st.players.slice().sort(function (a, b) {
            return (scoreOf(b) - scoreOf(a)) || (homeOf(b) - homeOf(a)) || (progOf(b) - progOf(a));
          })[0];
          var wIdxR = st.players.indexOf(bestP);
          if (st.teams) st.winTeam = bestP.team;
          st.winner = bestP; st.busy = false; if (!rm) ldClearSave();
          playSfx("win");
          spawnConfetti(size / 2, size * 0.6, 26);
          toast("⚡ TIME UP! " + (st.teams ? ("TEAM " + (bestP.team === 0 ? "A" : "B")) : bestP.name) + " WINS!", bestP.color);
          later(function () { celebrateWin(bestP); }, 180);
          vibrate([40, 40, 80, 40, 160]);
          if (rm && isActor) pushOnlineState(st.turn, wIdxR, "⚡ 15T Rush complete! " + bestP.name + " wins!");
          updateHUD(); drawFrame(); kickLoop();
          later(function () { view = "result"; render(); }, 4200);
          return;
        }
      }
      if (rm && rm.pendingFinish) {
        var pfL = rm.pendingFinish; rm.pendingFinish = null;
        applyOnlineLdFinish(pfL);
        return;
      }
      var msg = (bonus && !st.players[st.turn].done) ? (st.players[st.turn].name + " gets a bonus roll!") : turnTxt(st.players[nextTurn].name);
      st.turn = nextTurn; if (!bonus && st.players[nextTurn].shield > 0) st.players[nextTurn].shield--;
      setMsg(msg);
      var isMyTurn = rm ? (!rm.spectator && st.players[nextTurn].uid === rm.uid) : !st.players[nextTurn].bot;
      if (!bonus && isMyTurn) { playSfx("turn"); vibrate("turn"); }
      if (!bonus && ldIsLocal() && prevTurn !== nextTurn && !st.players[nextTurn].bot && !st.players[nextTurn].pilot) {
        showHandoffBanner(q(".lx-bw", host), st.players[nextTurn].name, st.players[nextTurn].color);
      } else if (!bonus && isMyTurn && !ldIsLocal()) {
        toast("🎲 YOUR TURN", st.players[nextTurn].color);
      }
      if (rm && isActor) pushOnlineState(nextTurn, -1, msg);
      ldSaveGame();
      updateHUD(); drawFrame(); kickLoop();
      st._turnSpentCard = null;
      if (!rm) maybeBot();
      else if (rm.pending && rm.pending.length) {
        var qmv = rm.pending.shift();
        if (qmv._skip) playRemoteLdSkip(qmv);
        else playRemoteLdMove(qmv);
      }
    }

    /* extra capture impact: shockwave rings, flying stars/shards in both colours, a delayed second pulse */
    function captureFx(x, y, opCol, plCol, kind) {
      var i, a, sp, k = (size || 440) / 440;
      if (REDUCE || !cinematicFxOn()) return;
      var ringC = kind === "hammer" ? "#38bdf8" : (kind === "hero" ? "#f472b6" : opCol);
      for (i = 0; i < 3; i++) (function (i) { later(function () { spawnRing(x, y, i % 2 ? ringC : (kind === "hammer" ? "#fde047" : "#ffffff"), size * (0.14 + i * 0.07)); }, i * 110); })(i);
      for (i = 0; i < 12; i++) {
        a = Math.random() * TAU; sp = (1.2 + Math.random() * 2.8) * k;
        particles.push({ k: "st", x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.6 * k, rot: Math.random() * TAU, life: 1, col: i % 3 === 0 ? "#fde047" : (i % 3 === 1 ? opCol : plCol), r: size * (0.016 + Math.random() * 0.014) });
      }
      for (i = 0; i < 14; i++) {
        a = Math.random() * TAU; sp = (2 + Math.random() * 3.4) * k;
        particles.push({ k: "s", x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, col: i % 2 ? opCol : "#ffffff", r: (1.6 + Math.random() * 2.2) * Math.max(.8, k) });
      }
      later(function () { spawnSparks(x, y, plCol, 12); spawnRing(x, y, "#fecaca", size * 0.2); }, 260);
    }
    /* captured piece: one smooth, slower glide back along the track it travelled (eased, spinning, glowing trail),
       then a little arc that drops it into its yard with a bounce */
    function animateReturn(pl, tIdx, from, onDone) {
      var g = gen, pts = [], k, i, total = 0, segs = [];
      kickLoop();
      for (k = (from === 57 ? 51 : from); k >= 0; k--) pts.push(tokenCoords(pl.seat, tIdx, k === 51 ? 57 : k, size));
      var yp = tokenCoords(pl.seat, tIdx, -1, size);
      for (i = 1; i < pts.length; i++) { var dl = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); segs.push(dl); total += dl; }
      var n = pts.length, d1 = total > 1 ? api.dur(Math.max(1300, Math.min(2600, 800 + n * 40))) : 0, d2 = api.dur(650), t0 = performance.now(), pLast = 0;
      if (!pl.anims) pl.anims = [];
      function ease(u) { return -(Math.cos(Math.PI * u) - 1) / 2; }
      function finish() { pl.tokens[tIdx] = -1; pl.anims[tIdx] = null; if (st) drawFrame(); if (onDone) onDone(); }
      function tick(now) {
        if (!st || g !== gen) return;
        if (st.paused) { if (pLast) t0 += now - pLast; pLast = now; window.requestAnimationFrame(tick); return; }
        if (pLast) { t0 += now - pLast; pLast = 0; }
        var el = now - t0, px, py, rot, sc, lift = 0, sq = 0;
        if (el < d1) {
          var u = el / d1, dist = ease(u) * total, j = 0, acc = 0;
          while (j < segs.length - 1 && acc + segs[j] < dist) { acc += segs[j]; j++; }
          var f = segs[j] ? Math.min(1, Math.max(0, (dist - acc) / segs[j])) : 0;
          px = pts[j].x + (pts[j + 1].x - pts[j].x) * f; py = pts[j].y + (pts[j + 1].y - pts[j].y) * f;
          lift = Math.sin(u * Math.PI) * size * 0.014; py -= lift;
          rot = ease(u) * TAU * 1.6; sc = 1 + 0.1 * Math.sin(u * Math.PI);
          if (Math.random() < 0.55) spawnTrail(px, py, pl.color);
          if (Math.random() < 0.12) spawnSparks(px, py, "#ffffff", 2);
        } else {
          var t = Math.min(1, (el - d1) / d2), a = pts[n - 1], e2 = 1 - Math.pow(1 - t, 3);
          px = a.x + (yp.x - a.x) * e2; py = a.y + (yp.y - a.y) * e2 - Math.sin(t * Math.PI) * size * 0.09;
          rot = TAU * 1.6 + e2 * TAU * 0.4; sc = 1 + 0.12 * Math.sin(t * Math.PI);
          sq = t > 0.8 ? 0.16 * Math.sin(((t - 0.8) / 0.2) * Math.PI) : 0;
          if (Math.random() < 0.7) spawnTrail(px, py, pl.color);
          if (t >= 1) { finish(); return; }
        }
        pl.anims[tIdx] = { x: px, y: py, sq: sq, rot: rot, sc: sc };
        window.requestAnimationFrame(tick);
      }
      window.requestAnimationFrame(tick);
    }

    function executeTokenMove(pIdx, tIdx, dice, isActor) {
      var pl = st.players[pIdx], cur = pl.tokens[tIdx];
      if (!rm && !pl.bot && cfg.mode === "ai") {
        var spC = st._turnSpentCard;
        var snapCards = st.players.map(function (p, ci) {
          if (!p.cards) return null;
          var copy = { gold: p.cards.gold | 0, shield: p.cards.shield | 0, nudge: p.cards.nudge | 0 };
          if (spC && ci === pIdx) {
            if (spC.gold) copy.gold++;
            if (spC.nudge) copy.nudge++;
          }
          return copy;
        });
        st.snap = { tk: st.players.map(function (p) { return p.tokens.slice(); }), stats: JSON.stringify(st.stats || []), pi: pIdx, cards: JSON.stringify(snapCards), sh: st.players.map(function (p) { return p.shield || 0; }), pts: st.players.map(function (p) { return p.pts || 0; }), unl: st.players.map(function (p) { return !!p.unlocked; }), dn: st.players.map(function (p) { return !!p.done; }), ord: (st.order || []).map(function (p) { return st.players.indexOf(p); }), sx: Math.max(0, (st.sixes || 0) - (dice === 6 ? 1 : 0)), turns: st.turns || 0, sdAct: !!st.suddenActive, cr: (st.crates || []).slice() };
      }
      st._turnSpentCard = null;
      stat(pIdx).moves++; if (dice === 6) stat(pIdx).six++;
      st.awaitMove = false; st.validTokens = []; st.busy = true; updateHUD();

      var path = ldMovePath(pl, cur, dice) || [cur < 0 ? 0 : Math.min(56, cur + dice)];
      var entering = cur < 0, wrappedLock = !entering && !canEnterHome(pl) && ((cur === 57 ? 51 : cur) + dice > 50);
      var destPlan = path[path.length - 1], willCap = false, cm0 = camModeNow();
      if (isTrackStep(destPlan)) {
        var sqPlan = trackIdx(pl.seat, destPlan);
        if (!isSafeSq(sqPlan)) {
          for (var co = 0; co < st.players.length && !willCap; co++) {
            if (co === pIdx) continue;
            var cop = st.players[co];
            if (st.teams && cop.team === pl.team) continue;
            for (var cot = 0; cot < cop.tokens.length; cot++) {
              if (isTrackStep(cop.tokens[cot]) && trackIdx(cop.seat, cop.tokens[cot]) === sqPlan) { willCap = true; break; }
            }
          }
        }
      }
      var isSpecialMove = entering || destPlan === 56 || willCap, isBigRoll = dice >= 4;
      st._camZoom = cm0 === "all" || (cm0 === "big" && (isBigRoll || isSpecialMove)) || (cm0 === "special" && isSpecialMove);
      st._camScale = isSpecialMove ? 1.42 : (dice === 6 ? 1.38 : 1.32);
      animateHop(pl, tIdx, path, function () {
        var dest = pl.tokens[tIdx], bonus = dice === 6, lp = tokenCoords(pl.seat, tIdx, dest, size), caps = [];
        spawnRing(lp.x, lp.y, pl.color, size * 0.07);
        if (entering) { addPts(pl, 5, lp.x, lp.y, "🚀"); ldCamFocus(lp.x, lp.y, 1.38, 520); feed("🚀 " + pl.name + " deploys a piece"); spawnSparks(lp.x, lp.y, pl.color, 16); spawnRing(lp.x, lp.y, "#ffffff", size * 0.11); playSfx("six"); if (!pl.bot) vibrate("deploy"); }
        else { addPts(pl, dice); }
        if (wrappedLock) { ldPop("🔒 CAPTURE TO UNLOCK!", lp.x, lp.y - size * 0.06, "#fca5a5", 1150); feed("🔒 " + pl.name + " needs a capture to enter Home!"); }
        if (dest === 56) {
          addPts(pl, 50, lp.x, lp.y, "🏠");
          ldCamFocus(lp.x, lp.y, 1.46, 950);
          bonus = true; stat(pIdx).home++; giveCard(pl, 0, lp); playSfx("home"); feed("🏠 " + pl.name + " gets a piece home (" + pl.tokens.filter(function (v) { return v === 56; }).length + "/" + pl.tokens.length + ")");
          spawnSparks(lp.x, lp.y, pl.color, 24); spawnRing(lp.x, lp.y, "#fde047", size * 0.16); spawnConfetti(lp.x, lp.y, 28);
          ldPop("🏠 HOME!", lp.x, lp.y - size * 0.05, "#fde047", 1200);
          toast("🏠 HOME!", pl.color);
          vibrate([40, 40, 70, 40, 120]);
        } else if (isTrackStep(dest)) {
          var tSq = trackIdx(pl.seat, dest);
          if (isSafeSq(tSq) && !entering) { addPts(pl, 5, lp.x, lp.y, "⭐"); spawnSparks(lp.x, lp.y, "#fde047", 12); spawnRing(lp.x, lp.y, "#fde047", size * 0.09); if (!pl.bot) vibrate("safe"); }
          if (!rm && st.crates && st.crates.indexOf(tSq) >= 0) {
            st.crates.splice(st.crates.indexOf(tSq), 1);
            playSfx("card"); vibrate("card");
            spawnRing(lp.x, lp.y, "#c084fc", size * 0.14); spawnSparks(lp.x, lp.y, "#fde047", 20);
            var cTotL = pl.cards ? ((pl.cards.gold | 0) + (pl.cards.shield | 0) + (pl.cards.nudge | 0)) : 0;
            var ldOuts = [];
            if (powerCardsOn() && cTotL < 5) ldOuts.push("card");
            ldOuts.push("shield", "bonus");
            if (st.rush) ldOuts.push("rush");
            var lPick = ldOuts[Math.floor(Math.random() * ldOuts.length)];
            if (lPick === "shield" && pl.shield > 0) lPick = "bonus";
            if (lPick === "card" && giveCard(pl, 0, lp)) { ldPop("🎁 +1 CARD!", lp.x, lp.y - size * 0.06, "#e9d5ff", 1100); }
            else if (lPick === "shield") { pl.shield = 1; ldPop("🎁 FREE SHIELD!", lp.x, lp.y - size * 0.06, "#7dd3fc", 1100); feed("🎁 " + pl.name + " found a Shield in a crate!"); }
            else if (lPick === "rush" && st.rush) { addPts(pl, 15, lp.x, lp.y, "🎁"); feed("🎁 " + pl.name + " scored +15 bonus pts from a crate!"); }
            else { bonus = true; ldPop("🎁 BONUS ROLL!", lp.x, lp.y - size * 0.06, "#fde047", 1100); feed("🎁 " + pl.name + " found a Bonus Roll in a crate!"); }
          }
          if (!isSafeSq(tSq)) {
            for (var o = 0; o < st.players.length; o++) {
              if (o === pIdx) continue;
              var op = st.players[o], shDeflected = false;
              if (st.teams && op.team === pl.team) continue;
              for (var ot = 0; ot < op.tokens.length; ot++) {
                if (isTrackStep(op.tokens[ot]) && trackIdx(op.seat, op.tokens[ot]) === tSq) {
                  var hitPos = tokenCoords(op.seat, ot, op.tokens[ot], size);
                  if (op.shield > 0) {
                    if (!shDeflected) {
                      shDeflected = true;
                      /* Shield Deflect FX (once per shielded rival even if stacked) */
                      ldCamFocus(hitPos.x, hitPos.y, 1.46, 900);
                      spawnRing(hitPos.x, hitPos.y, "#38bdf8", size * 0.16); spawnRing(hitPos.x, hitPos.y, "#ffffff", size * 0.1);
                      spawnSparks(hitPos.x, hitPos.y, "#7dd3fc", 22);
                      ldPop("🛡️ BLOCKED!", hitPos.x, hitPos.y - size * 0.05, "#7dd3fc", 1150);
                      toast("🛡️ SHIELD BLOCKED!", "#38bdf8"); playSfx("shield"); vibrate("shield");
                      feed("🛡️ " + op.name + "'s Shield deflected " + pl.name + "!");
                    }
                  } else {
                    ldCamFocus(hitPos.x, hitPos.y, 1.48, 950);
                    caps.push({ op: op, ot: ot, from: op.tokens[ot] }); bonus = true; stat(pIdx).cap++; stat(o).lost++; addPts(pl, 25, hitPos.x, hitPos.y, "⚔️");
                    if (st.capUnlock && !pl.unlocked) {
                      pl.unlocked = true;
                      if (st.teams) st.players.forEach(function (tm) { if (tm.team === pl.team) tm.unlocked = true; });
                      ldPop("🔓 HOME UNLOCKED!", size / 2, size * 0.36, "#4ade80", 1450);
                      feed("🔓 " + pl.name + " unlocked their Home Lane!");
                    }
                    giveCard(pl, 0, hitPos);
                    playSfx("capture");
                    spawnSparks(hitPos.x, hitPos.y, op.color, 30); spawnRing(hitPos.x, hitPos.y, "#ffffff", size * 0.16); spawnRing(hitPos.x, hitPos.y, op.color, size * 0.11);
                    var capPc = pl.piece || (api.getPiece ? api.getPiece() : P.piece);
                    var capKind = capPc === "hammer" ? "hammer" : ((capPc === "shninja" || capPc === "ninja") ? "ninja" : (capPc === "hero" ? "hero" : ""));
                    if (cinematicFxOn() && !REDUCE) { ldSlashes.push({ x: hitPos.x, y: hitPos.y, col: op.color, kind: capKind, t0: performance.now(), dur: capKind ? 460 : 380 }); ldHitstopUntil = performance.now() + 120; }
                    captureFx(hitPos.x, hitPos.y, op.color, pl.color, capKind);
                    var capTxt = capKind === "hammer" ? "⚡ SMASH!" : (capKind === "ninja" ? "⚔️ SLASH!" : (capKind === "hero" ? "🦸 SONIC KO!" : "💥 CAPTURE!"));
                    ldPop(stat(pIdx).cap > 1 ? ("💥 ×" + stat(pIdx).cap + " KO!") : capTxt, hitPos.x, hitPos.y - size * 0.05, capKind === "hammer" ? "#7dd3fc" : (capKind === "hero" ? "#f9a8d4" : "#fecaca"), 1200);
                    toast(stat(pIdx).cap > 1 ? "💥 CAPTURE x" + stat(pIdx).cap + "!" : "💥 CAPTURED!", "#ef4444"); shake(); flash(op.color);
                    if (!pl.bot || !op.bot) vibrate("capture");
                    setMsg(pl.name + " captured " + op.name + "!"); feed(["💥 ", "⚔️ ", "😈 ", "🎯 "][stat(pIdx).cap % 4] + pl.name + " sends " + op.name + " back to the yard!");
                  }
                }
              }
            }
          }
        }
        updateHUD();
        if (caps.length) {
          /* brief capture hitstop, then captured pieces spin & retrace home */
          var left = caps.length;
          later(function () {
            st._camZoom = camModeNow() !== "off"; st._camScale = 1.38;
            caps.forEach(function (c) {
              playSfx("move");
              animateReturn(c.op, c.ot, c.from, function () {
                var yp = tokenCoords(c.op.seat, c.ot, -1, size);
                spawnRing(yp.x, yp.y, c.op.color, size * 0.1); spawnRing(yp.x, yp.y, "#ffffff", size * 0.06); spawnSparks(yp.x, yp.y, c.op.color, 16);
                if (--left === 0) { updateHUD(); endTurn(bonus, isActor); }
              });
            });
          }, api.dur(560));
          return;
        }
        if (pl.tokens.every(function (v) { return v === 56; })) {
          if (st.teams) {
            pl.done = true;
            var mates = st.players.filter(function (pp) { return pp.team === pl.team; });
            var teamDone = mates.every(function (pp) { return pp.tokens.every(function (v) { return v === 56; }); });
            if (!teamDone) {
              playSfx("home");
              toast("🤝 " + pl.name + " DONE! Partner finishing!", pl.color);
              endTurn(false, isActor);
              return;
            }
            st.winTeam = pl.team;
          }
          ldCamFocus(size / 2, size / 2, 1.26, 1500);
          st.winner = pl; st.busy = false; if (!rm) ldClearSave(); playSfx("win");
          spawnConfetti(size / 2, size * 0.6, 24); spawnConfetti(size * 0.2, size * 0.7, 6); spawnConfetti(size * 0.8, size * 0.7, 6);
          var winBanner = st.teams ? ("🏆 TEAM " + (pl.team === 0 ? "A" : "B") + " WINS!") : ("🏆 " + pl.name + " WINS!");
          toast(winBanner, pl.color); later(function () { celebrateWin(pl); }, 180); later(function () { fireworks(pl); }, 420);
          vibrate([40, 40, 80, 40, 160]);
          if (rm && isActor) pushOnlineState(st.turn, pIdx, st.teams ? ("Team " + (pl.team === 0 ? "A" : "B") + " wins!") : (pl.name + " wins!"));
          kickLoop();
          if (!rm && !st.showcase && !st.teams && !st.rush && st.players.length >= 3 && finRecord(st, pl)) { updateHUD(); later(ldFinShow, api.dur(2600)); return; }   /* offer: keep playing for the next places */
          later(function () { view = "result"; render(); }, 5500);   /* fixed wait so the celebration is always seen */
          return;
        }
        endTurn(bonus, isActor);
      }, entering ? { ms: 330, arc: 0.1, sixComet: dice === 6 } : (dice === 6 ? { sixComet: true } : null));
    }

    function ldFinShow() { if (!st || !host || view !== "game") return; st.finPanel = true; var w = q(".lx-bw", host); if (w && !q(".lx-fin", w)) w.appendChild(finPanel("ld", st)); }
    function ldFinContinue() {
      if (!st || !st.order || !st.order.length) return;
      var w = q(".lx-fin", host); if (w) w.remove();
      var nb = q(".lx-nudge-bar", host); if (nb) nb.remove();
      var pl = st.order[st.order.length - 1]; st.finPanel = false; st.winner = null; st.busy = false; st.awaitMove = false; st.validTokens = []; st.sixes = 0; st.force = 0; st.nudgeArmed = false; st.pendingNudge = null; st.snap = null;
      st.turn = finNext(st, st.players.indexOf(pl)); setMsg(turnTxt(st.players[st.turn].name));
      ldSaveGame(); updateHUD(); drawFrame(); kickLoop(); if (!rm) maybeBot();
    }
    function ldFinEnd() { if (!st) return; st.finPanel = false; ldNudge(-1); view = "result"; render(); }

    function celebrateWin(pl) {
      /* lighter than before: fewer particles/sounds so low-end phones stay smooth */
      var cols = [pl.color, "#fde047", "#ffffff"], i;
      flash("#fde047");
      pl.tokens.forEach(function (v, t) {
        var hp = tokenCoords(pl.seat, t, 56, size);
        for (var r = 0; r < 2; r++) (function (r) { later(function () { spawnRing(hp.x, hp.y, pl.color, size * (0.1 + r * 0.06)); if (r === 0) if (t % 2 === 0) spawnSparks(hp.x, hp.y, cols[1], 6); }, r * 320 + t * 160); })(r);
      });
      for (i = 0; i < 6; i++) (function (i) { later(function () {
        var x = size * (0.2 + Math.random() * 0.6), y = size * (0.2 + Math.random() * 0.6);
        spawnSparks(x, y, cols[i % 3], 9); spawnRing(x, y, cols[(i + 1) % 3], size * 0.11);
        if (i % 2 === 0) playSfx("move");
        if (i === 0 || i === 3) vibrate(25);
      }, 300 + i * 450); })(i);
    }

    
/* ---- v3.1 WOW UPDATE: match stats, smart bot, move tips, lifetime stats, badges ---- */
function stat(i) {
  if (!st.stats) st.stats = [];
  if (!st.t0) st.t0 = Date.now();
  return st.stats[i] || (st.stats[i] = { cap: 0, lost: 0, six: 0, home: 0, moves: 0 });
}
function threat(pl, sq) {
  var n = 0;
  st.players.forEach(function (o) {
    if (o === pl || o.done || (st.teams && o.team === pl.team)) return;
    o.tokens.forEach(function (s) {
      if (!isTrackStep(s)) return;
      var d = (sq - trackIdx(o.seat, s) + 52) % 52;
      if (d < 1 || d > 6) return;
      var pth = ldMovePath(o, s, d);
      if (!pth || !pth.length) return;
      var land = pth[pth.length - 1];
      if (!isTrackStep(land) || trackIdx(o.seat, land) !== sq) return;
      if (st.blockade) {
        for (var j = 0; j < pth.length; j++) {
          if (isTrackStep(pth[j]) && isBlockadeSq(trackIdx(o.seat, pth[j]), o)) return;
        }
      }
      n++;
    });
  });
  return n;
}
function scoreMove(pl, t, dice) {
  var cur = pl.tokens[t], dest = ldDestStep(pl, cur, dice), sc = 0, why = "", safe = false;
  if (dest === 56) { sc += 100; why = "finish a piece"; }
  else if (isTrackStep(dest)) {
    var sq = trackIdx(pl.seat, dest); safe = isSafeSq(sq);
    if (!safe) st.players.forEach(function (o) {
      if (o === pl || (st.teams && o.team === pl.team)) return;
      o.tokens.forEach(function (s) {
        if (!(o.shield > 0) && isTrackStep(s) && trackIdx(o.seat, s) === sq) {
          sc += (st.capUnlock && !pl.unlocked ? 120 : 80) + (s === 57 ? 51 : s) * 0.5;
          why = "capture an opponent";
        }
      });
    });
    if (st.blockade && START_IDX.indexOf(sq) < 0) {
      var hasAlly = pl.tokens.some(function (s, idx2) { return idx2 !== t && isTrackStep(s) && trackIdx(pl.seat, s) === sq; }) ||
        (st.teams && st.players.some(function (tm) { return tm !== pl && tm.team === pl.team && tm.tokens.some(function (s) { return isTrackStep(s) && trackIdx(tm.seat, s) === sq; }); }));
      if (hasAlly) { sc += 24; why = why || "form a blockade"; }
    }
    if (st.crates && st.crates.indexOf(sq) >= 0) { sc += 22; why = why || "grab a mystery crate"; }
    if (safe) { sc += 28; why = why || "land on a safe square"; } else sc -= 18 * threat(pl, sq);
  } else sc += 35;
  if (cur < 0) { sc += 30; why = why || "bring a piece out"; }
  else if (isTrackStep(cur) && !isSafeSq(trackIdx(pl.seat, cur)) && threat(pl, trackIdx(pl.seat, cur)) > 0) { sc += 22; why = why || "escape danger"; }
  return { sc: sc + stepProg(dest) * 0.25, why: why };
}
function bestMove(pl, valid, dice) {
  var b = null;
  valid.forEach(function (t) { var m = scoreMove(pl, t, dice); if (!b || m.sc > b.sc) { b = m; b.t = t; } });
  return b;
}
function pickBestBotToken(pl, valid, dice) {
  if (Math.random() < ({ easy: 0.45, normal: 0.08, hard: 0.02, insane: 0 })[cfg.diff || "normal"]) return valid[Math.floor(Math.random() * valid.length)];   /* bots stay beatable */
  return bestMove(pl, valid, dice).t;
}
var LIFE_KEY = "iti_ld_life_v1";
function lifeLoad() { var o = {}; try { o = JSON.parse(localStorage.getItem(LIFE_KEY) || "{}") || {}; } catch (e) { } return { games: o.games | 0, wins: o.wins | 0, cap: o.cap | 0, home: o.home | 0, six: o.six | 0, streak: o.streak | 0, best: o.best | 0, xp: o.xp | 0 }; }
function badges(L) {
  var b = [];
  if (L.games >= 5) b.push("🎮 Regular"); if (L.wins >= 1) b.push("🏆 First Win"); if (L.wins >= 5) b.push("👑 Champion");
  if (L.best >= 3) b.push("🔥 Hot Streak"); if (L.cap >= 10) b.push("🎯 Sharp Shooter"); if (L.six >= 25) b.push("🎲 Six Machine"); if (L.home >= 20) b.push("🏠 Home Builder");
  return b;
}
function resultExtras(ranked) {
  var me = st.showcase ? -1 : (rm ? (rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; })) : (cfg.mode === "ai" ? 0 : (st.players.filter(function (p) { return !p.bot; }).length === 1 ? st.players.findIndex(function (p) { return !p.bot; }) : -1)));
  var sc = function (i) { var s = stat(i); return s.cap * 3 + s.home * 2 + s.six; };
  var mvp = 0; st.players.forEach(function (p, i) { if (sc(i) > sc(mvp)) mvp = i; });
  var life = lifeLoad(), fresh = [];
  if (me >= 0 && !st.rec) {
    st.rec = 1; var before = badges(life), s = stat(me), won = st.teams ? (st.players[me].team === ranked[0].team) : (ranked[0] === st.players[me]);
    life.games++; life.cap += s.cap; life.home += s.home; life.six += s.six;
    if (won) { life.wins++; life.streak++; life.best = Math.max(life.best, life.streak); } else life.streak = 0;
    var mult = (rm || cfg.mode !== "ai") ? 1 : ({ easy: 0.6, normal: 1, hard: 1.4, insane: 1.8 })[cfg.diff || "normal"], gain = Math.round((20 + (won ? 50 : 0) + s.cap * 8 + s.home * 6 + s.six * 2) * mult), dq = dailyAdd({ cap: s.cap, six: s.six, home: s.home, win: won ? 1 : 0, games: 1 }), lv0 = lvlOf(life.xp);
    life.xp += gain + dq.bonus; st.xpGain = gain + dq.bonus; st.dq = dq.names; st.lvUp = lvlOf(life.xp) > lv0; if (st.lvUp) { playSfx("levelup"); vibrate("levelup"); }
    try { localStorage.setItem(LIFE_KEY, JSON.stringify(life)); } catch (e) { }
    recordWeeklyLb("ludo", won, st.xpGain || 0, st.players[me].name);
    st.fresh = badges(life).filter(function (x) { return before.indexOf(x) < 0; });
  }
  fresh = st.fresh || [];
  var secs = Math.round((Date.now() - (st.t0 || Date.now())) / 1000), mv = 0; st.players.forEach(function (p, i) { mv += stat(i).moves; });
  if (!st._histRec && !st.showcase && ranked[0]) {
    st._histRec = 1;
    var wtH = st.teams ? (st.winTeam != null ? st.winTeam : (st.winner ? st.winner.team : ranked[0].team)) : -1;
    var wLabelH = st.teams ? ("Team " + (wtH === 0 ? "A" : "B") + " (" + st.players.filter(function (pp) { return pp.team === wtH; }).map(function (pp) { return pp.name; }).join(" & ") + ")") : ranked[0].name;
    var wIdxH = st.players.indexOf(ranked[0]), wsH = wIdxH >= 0 ? stat(wIdxH) : { cap: 0, home: 0, six: 0 };
    recordHistory({ game: "ludo", at: Date.now(), mode: rm ? "online" : cfg.mode, winner: wLabelH, winnerCol: ranked[0].color, players: st.players.length, teams: !!st.teams, turbo: !!(st.players[0] && st.players[0].tokens.length <= 2), diff: (!rm && cfg.mode === "ai") ? (cfg.diff || "normal") : "", dur: secs, meta: "⚔️ " + wsH.cap + " · 🏠 " + wsH.home + " · 🎲 " + wsH.six });
  }
  var box = 'border-radius:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);padding:10px 12px;margin-top:10px;text-align:left;color:#fff;font-size:12px;font-weight:700';
  var h = '<div style="' + box + '"><div style="display:flex;justify-content:space-between;font-weight:800;margin-bottom:6px"><span>📊 Match Stats</span><span style="opacity:.75">⏱ ' + Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2) + ' · ' + mv + ' moves</span></div>';
  st.players.forEach(function (p, i) { var s = stat(i); h += '<div style="display:flex;justify-content:space-between;gap:6px;padding:2px 0"><span style="color:' + p.color + ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap">● ' + esc(p.name) + (sc(mvp) > 0 && i === mvp ? ' ⭐ MVP' : '') + '</span><span style="flex:none">⚔️ ' + s.cap + ' &nbsp;🎲 ' + s.six + ' &nbsp;🏠 ' + s.home + '</span></div>'; });
  h += '</div>';
  if (!st.srd) { st.srd = 1; var wtS = st.teams ? (st.winTeam != null ? st.winTeam : ranked[0].team) : -1; var wn = st.teams ? ("Team " + (wtS === 0 ? "A" : "B")) : ranked[0].name; cfg.series = cfg.series || {}; cfg.series[wn] = (cfg.series[wn] || 0) + 1; cfg.series._n = (cfg.series._n || 0) + 1; }
  if (cfg.series && cfg.series._n > 1) h += seriesHTML(box);
  if (me >= 0) {
    h += '<div style="' + box + '"><div style="font-weight:800;margin-bottom:6px">🧬 Your Career</div>' + xpHTML() + '<div style="display:grid;grid-template-columns:repeat(4,1fr);text-align:center;gap:4px">' +
      [["Games", life.games], ["Wins", life.wins], ["Win %", life.games ? Math.round(life.wins / life.games * 100) : 0], ["Captures", life.cap]].map(function (x) { return '<div><div style="font-size:17px;font-weight:900">' + x[1] + '</div><div style="opacity:.7;font-size:10px">' + x[0] + '</div></div>'; }).join("") + '</div>';
    var bd = badges(life);
    if (bd.length) h += '<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:5px">' + bd.map(function (x) { return '<span style="padding:3px 8px;border-radius:99px;background:' + (fresh.indexOf(x) >= 0 ? '#f59e0b;color:#111' : 'rgba(255,255,255,.14)') + '">' + x + (fresh.indexOf(x) >= 0 ? ' NEW!' : '') + '</span>'; }).join("") + '</div>';
    h += '</div>';
  }
  return h;
}

/* ---- v3.2 BIG UPDATE: live Race Tracker + win odds, commentary ticker, Rewind (undo) ---- */
function feed(txt) { if (!st) return; st.feedTxt = txt; var e = host && q("#ld-feed", host); if (e) e.textContent = txt; }
function raceHTML() { return '<div id="ld-race" style="margin-top:2px"></div>'; }
function paintRace() {
  var el = host && q("#ld-race", host); if (!el || !st) return;
  var hasActive = st.players.some(function (p) { return !p.done; });
  var bestI = -1, bestS = -1;
  st.players.forEach(function (p, i) {
    if (hasActive && p.done) return;
    var pr = 0; p.tokens.forEach(function (v) { pr += stepProg(v); });
    pr /= p.tokens.length * 57;
    var sc = st.rush ? ((p.pts || 0) * 1000 + pr * 100) : pr;
    if (sc > bestS) { bestS = sc; bestI = i; }
  });
  st.leader = bestI;
  var leftTools = "";
  if (!rm && cfg.mode === "ai" && !st.showcase) {
    leftTools += '<button type="button" data-ld="undo" class="lx-undo" title="Rewind last move" style="opacity:' + (st.snap && (st.undos == null || st.undos > 0) ? 1 : 0.45) + '">' + uiIco("pc_undo", "↩") + '<span>Rewind ' + (st.undos == null ? 3 : st.undos) + '</span></button>';
  }
  var emos = rm ? onlineReactHTML("ld") : "";
  var centered = !leftTools && !emos;
  el.innerHTML = '<div class="lx-util' + (centered ? ' lx-util-c' : '') + '">' + (leftTools ? '<div class="lx-utools">' + leftTools + '</div>' : '') + emos + quickToolsHTML("ld") + '</div>';
}
/* power-card icons (uses painted PNGs with emoji fallback) */
function pcIco(f, emo) { return '<img class="lx-pci" src="assets/' + f + '.png" alt="' + emo + '" draggable="false" onerror="this.outerHTML=\'' + emo + '\'">'; }
function doUndo() {
  if (!st || rm || st.showcase || cfg.mode !== "ai" || st.winner || st.paused || st.pendingNudge || st.finPanel) return;
  var left = st.undos == null ? 3 : st.undos;
  if (!st.snap) { toast("Nothing to rewind yet", "#64748b"); return; }
  if (left < 1) { toast("No rewinds left", "#64748b"); return; }
  if (st.busy || st.awaitMove || st.turn !== st.snap.pi) { toast("Wait for your turn ⏳", "#64748b"); return; }
  gen++; ldTimer.stop(); clearTimeout(ldPilotT); clearTimeout(diceT); clearTimeout(botT);
  var glides = [];
  st.players.forEach(function (p, i) {
    var target = st.snap.tk[i];
    p.tokens.forEach(function (curStep, tIdx) {
      if (curStep !== target[tIdx]) {
        glides.push({ p: p, tIdx: tIdx, from: tokenCoords(p.seat, tIdx, curStep, size), to: tokenCoords(p.seat, tIdx, target[tIdx], size) });
      }
    });
  });
  var cd = JSON.parse(st.snap.cards || "[]");
  st.players.forEach(function (p, i) { p.tokens = st.snap.tk[i].slice(); p.anims = []; p.cards = cd[i] || undefined; p.shield = st.snap.sh ? st.snap.sh[i] : 0; if (st.snap.pts) p.pts = st.snap.pts[i] || 0; if (st.snap.unl) p.unlocked = !!st.snap.unl[i]; if (st.snap.dn) p.done = !!st.snap.dn[i]; });
  if (st.snap.ord) st.order = st.snap.ord.map(function (i) { return st.players[i]; }).filter(Boolean);
  if (st.snap.turns != null) st.turns = st.snap.turns;
  if (st.snap.sdAct != null) st.suddenActive = !!st.snap.sdAct;
  if (st.snap.cr) st.crates = st.snap.cr.slice();
  st.force = 0; st.nudgeArmed = false; st.pendingNudge = null; var nb0 = host && q(".lx-nudge-bar", host); if (nb0) nb0.remove();
  st.stats = JSON.parse(st.snap.stats); st.turn = st.snap.pi; st.sixes = st.snap.sx || 0; st.busy = false; st.awaitMove = false; st.validTokens = []; st.undos = left - 1; st.snap = null; ldSaveGame();
  spawnRing(size / 2, size / 2, "#38bdf8", size * 0.56); spawnRing(size / 2, size / 2, "#a855f7", size * 0.36);
  spawnSparks(size / 2, size / 2, "#7dd3fc", 24);
  ldPop("⏪ REWIND!", size / 2, size * 0.44, "#7dd3fc", 1050);
  feed("↩ " + st.players[st.turn].name + " rewinds time!"); toast("⏪ TIME REWIND", "#38bdf8"); playSfx("shield"); vibrate("card");
  setMsg(turnTxt(st.players[st.turn].name));
  if (glides.length && !REDUCE) {
    st.busy = true; updateHUD();
    var t0 = performance.now(), g0 = gen, ms = api.dur(420), pLast = 0;
    function rTick(now) {
      if (!st || g0 !== gen) return;
      if (st.paused) { if (pLast) t0 += now - pLast; pLast = now; window.requestAnimationFrame(rTick); return; }
      if (pLast) { t0 += now - pLast; pLast = 0; }
      var u = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - u, 3);
      glides.forEach(function (gl) {
        gl.p.anims[gl.tIdx] = { x: gl.from.x + (gl.to.x - gl.from.x) * e, y: gl.from.y + (gl.to.y - gl.from.y) * e - Math.sin(u * Math.PI) * size * 0.05, rot: -(1 - e) * TAU };
      });
      if (u < 1) window.requestAnimationFrame(rTick);
      else { glides.forEach(function (gl) { gl.p.anims[gl.tIdx] = null; }); st.busy = false; updateHUD(); drawFrame(); }
    }
    window.requestAnimationFrame(rTick);
  } else {
    updateHUD();
  }
  drawFrame(); kickLoop();
}

/* ---- v3.3 POWER CARDS: earn by capturing / getting home. Golden Dice = next roll is a 6, Shield = can't be captured until your next turn ---- */
function giveCard(pl, again, pos) { if (!powerCardsOn() || rm) return false; if (!again && pl.bot && cfg.diff === "insane") giveCard(pl, 1, pos); var c = pl.cards || (pl.cards = { gold: 0, shield: 0, nudge: 0 }); if ((c.gold | 0) + (c.shield | 0) + (c.nudge | 0) >= 5) return false;
  var r = Math.random(), k = r < 0.35 ? "gold" : (r < 0.7 ? "shield" : "nudge"); c[k] = (c[k] | 0) + 1; playSfx("card"); vibrate("card");
  if (!pl.bot && pos) ldFlyCard(pos.x, pos.y, k, pl.seat);
  feed("🎴 " + pl.name + " earns a " + (k === "gold" ? "Golden Dice ✨" : (k === "shield" ? "Shield 🛡️" : "±1 Nudge 🧲")) + " card!");
  return true;
}
function useCard(k, pl) {
  if (!st || rm || !powerCardsOn() || st.paused || st.winner || st.busy || st.awaitMove) return false;
  pl = pl || st.players[st.turn]; var c = pl.cards; if (!c || !(c[k] > 0)) return false;
  if (k === "gold") {
    if (st.force) return false;
    if ((st.sixes || 0) >= 2) { if (!pl.bot) { toast("⚠️ Double Six — 3rd 6 burns turn!", "#f59e0b"); playSfx("error"); } return false; }
    st.force = 6; toast("✨ GOLDEN DICE", "#fbbf24"); spawnSparks(size / 2, size / 2, "#fbbf24", 28); spawnRing(size / 2, size / 2, "#fbbf24", size * 0.4); feed("✨ " + pl.name + " plays Golden Dice — next roll is a 6!");
  }
  else if (k === "nudge") { if (st.nudgeArmed) return false; st.nudgeArmed = true; toast("🧲 ±1 NUDGE ARMED", "#a855f7"); spawnRing(size / 2, size / 2, "#a855f7", size * 0.42); spawnSparks(size / 2, size / 2, "#d8b4fe", 20); feed("🧲 " + pl.name + " armed ±1 Nudge — roll now!"); }
  else { if (pl.shield > 0) return false; pl.shield = 1; toast("🛡️ SHIELD UP", "#38bdf8"); spawnRing(size / 2, size / 2, "#38bdf8", size * 0.42); spawnSparks(size / 2, size / 2, "#38bdf8", 20); feed("🛡️ " + pl.name + " is shielded until their next turn!"); }
  c[k]--; if (!pl.bot && k !== "nudge") { var dr = dailyAdd({ card: 1 }); if (dr.bonus) { addXp(dr.bonus); feed("✅ Mission complete: " + dr.names[0] + " +" + dr.bonus + " XP"); } } playSfx(k === "gold" ? "gold" : (k === "nudge" ? "card" : "shield")); vibrate(k === "gold" ? "gold" : "shield"); ldSaveGame(); updateHUD(); return true;
}
function botCards(pl) {
  if (!powerCardsOn()) return;
  var c = pl.cards; if (!c) return;
  if (c.gold > 0 && (st.sixes || 0) < 2 && pl.tokens.some(function (v) { return v < 0; }) && pl.tokens.every(function (v) { return v < 0 || v === 56; })) useCard("gold", pl);
  if (c.shield > 0 && !(pl.shield > 0) && pl.tokens.some(function (v) { return isTrackStep(v) && !isSafeSq(trackIdx(pl.seat, v)) && threat(pl, trackIdx(pl.seat, v)) > 0; })) useCard("shield", pl);
}
function ldShowNudge(turn, rawVal) {
  var pl = st && st.players[turn], wrap = host && q(".lx-bw", host);
  if (!pl || !wrap) { afterDice(rawVal); return; }
  st.pendingNudge = { turn: turn, val: rawVal };
  var old = wrap.querySelector(".lx-nudge-bar"); if (old) old.remove();
  var tagFor = function (v) {
    if (v === 6 && (st.sixes || 0) >= 2) return " 💨";
    var lm = legalMoves(pl, v);
    if (!lm.length) return " ⛔";
    var bm = bestMove(pl, lm, v);
    if (bm.why === "finish a piece") return " 🏠";
    if (bm.why === "capture an opponent") return " ⚔️";
    if (bm.why === "grab a mystery crate") return " 🎁";
    if (bm.why === "bring a piece out") return " 🚀";
    if (bm.why === "land on a safe square") return " ⭐";
    return "";
  };
  var el = document.createElement("div"); el.className = "lx-nudge-bar";
  el.innerHTML = '<div class="lx-nb-t">' + uiIco("pc_nudge", "🧲") + 'Nudge roll <b>' + rawVal + '</b></div><div class="lx-nb-r">' +
    (rawVal > 1 ? '<button type="button" class="lx-nb-b" data-ld="nudgepick" data-k="' + (rawVal - 1) + '">' + (rawVal - 1) + ' <small>(-1)' + tagFor(rawVal - 1) + '</small></button>' : '') +
    '<button type="button" class="lx-nb-b keep" data-ld="nudgepick" data-k="keep">Keep ' + rawVal + '<small>' + tagFor(rawVal) + '</small></button>' +
    (rawVal < 6 ? '<button type="button" class="lx-nb-b" data-ld="nudgepick" data-k="' + (rawVal + 1) + '">' + (rawVal + 1) + ' <small>(+1)' + tagFor(rawVal + 1) + '</small></button>' : '') +
    '</div>';
  wrap.appendChild(el);
  setMsg("🧲 Choose -1, Keep, or +1!");
  updateHUD();
}
function ldResolveNudge(choice) {
  if (!st || st.paused || !st.pendingNudge) return;
  var pn = st.pendingNudge; st.pendingNudge = null;
  var old = host && q(".lx-nudge-bar", host); if (old) old.remove();
  var pl = st.players[pn.turn], val = pn.val;
  if (choice === "keep") {
    if (pl && pl.cards) pl.cards.nudge = (pl.cards.nudge | 0) + 1;
    playSfx("click");
  } else {
    val = Math.max(1, Math.min(6, +choice || pn.val));
    st._turnSpentCard = st._turnSpentCard || {}; st._turnSpentCard.nudge = 1;
    st.dice = val; if (pl) pl.lastDice = val;
    if (pl && !pl.bot) { var drN = dailyAdd({ card: 1 }); if (drN.bonus) { addXp(drN.bonus); feed("✅ Mission complete: " + drN.names[0] + " +" + drN.bonus + " XP"); } }
    setCube(val, false, 0, pn.turn); refreshLast(pn.turn);
    playSfx("gold"); vibrate("card");
    ldPop("🧲 NUDGED → " + val + "!", size / 2, size * 0.45, "#d8b4fe", 950);
  }
  updateHUD();
  afterDice(val);
}
function ldNeedNums(p) {
  var ns = [];
  if (!p || !p.tokens) return ns;
  p.tokens.forEach(function (v) {
    if (v >= 51 && v <= 55) {
      var n = 56 - v;
      if (ns.indexOf(n) < 0) ns.push(n);
    }
  });
  ns.sort(function (a, b) { return a - b; });
  return ns;
}
function ldPlayerFootHTML(idx) {
  if (!st || !st.players[idx]) return "";
  var p = st.players[idx], local = ldIsLocal(), isMe = idx === ldSingleHumanIdx();
  var statH = "";
  if (local && !p.bot && !st.winner && !p.done) {
    statH += seatPilotBtnHTML("ld", idx, !!p.pilot);
  } else if (!local && isMe && !st.winner && ldIsPilot()) {
    statH += '<button type="button" class="lx-pbtn on" data-ld="imback" title="Tap to take back manual control"><i class="lx-pdot"></i>' + (st.afkPilot ? "AFK Pilot" : "Pilot") + ' · I\'m Back</button>';
  }
  if (!st.winner && !p.done && idx === st.turn && st.sixes === 2) {
    statH += '<span class="lx-hot6" title="One more 6 burns your turn!">🔥 6×2</span>';
  }
  if (!st.winner && !p.done && st.capUnlock && !p.unlocked) {
    statH += '<span class="lx-lock" title="Capture a rival to unlock your Home Lane">🔒 Kill</span>';
  }
  if (!st.winner && !p.done) {
    var needs = ldNeedNums(p);
    if (needs.length) statH += '<span class="lx-need">🎯 Need ' + needs.slice(0, 2).join(",") + '</span>';
  }
  if (!rm && powerCardsOn() && p.bot && !st.winner) {
    if (p.shield > 0) statH += '<span class="lx-buff sh">' + pcIco("pc_shield", "🛡️") + 'ON</span>';
    if (idx === st.turn && st.force) statH += '<span class="lx-buff gd">' + pcIco("pc_gold", "✨") + '6</span>';
  }
  var cardsH = "";
  if (!rm && powerCardsOn() && !p.bot && !p.done) {
    var c = p.cards || { gold: 0, shield: 0, nudge: 0 };
    var live = idx === st.turn && !st.busy && !st.awaitMove && !st.winner;
    var gOn = idx === st.turn && !!st.force, sOn = p.shield > 0, nOn = idx === st.turn && !!st.nudgeArmed;
    var chip = function (k, ic, lab, n, on, tip) {
      var act = n > 0 && live && !on;
      return '<button type="button" data-ld="card" data-k="' + k + '" data-p="' + idx + '" title="' + tip + '" class="lx-pcd ' + k + (on ? " on" : "") + (act ? " live" : (n > 0 && !on ? " has" : "")) + (n < 1 && !on ? " zero" : "") + '"' + (act ? "" : " disabled") + '>' + ic + '<b>' + lab + '</b></button>';
    };
    cardsH = '<div class="lx-pcards">' +
      chip("gold", pcIco("pc_gold", "✨"), gOn ? "6 ON" : "6×" + (c.gold | 0), (idx === st.turn && (st.sixes || 0) >= 2 && !gOn) ? 0 : (c.gold | 0), gOn, (idx === st.turn && (st.sixes || 0) >= 2) ? "Disabled on Double Six (3rd 6 burns turn)" : "Golden Dice: next roll is a 6") +
      chip("shield", pcIco("pc_shield", "🛡️"), sOn ? "ON" : "×" + (c.shield | 0), c.shield | 0, sOn, "Shield: can't be captured until your next turn") +
      chip("nudge", pcIco("pc_nudge", "🧲"), nOn ? "±1 ON" : "±1×" + (c.nudge | 0), c.nudge | 0, nOn, "±1 Nudge: shift your next dice roll by +1 or -1") +
      '</div>';
  }
  return (statH ? '<div class="lx-pstat">' + statH + '</div>' : '') + cardsH;
}

/* ---- v3.4 animations: themed ambient motion, shield bubbles, golden aura, danger rings, shortcuts ---- */
var ambT = "", ambK = "";
function ambient(c, t) {
  if (REDUCE || ecoNow() || !size) return;
  if (api.paintAmbient) api.paintAmbient(c, size, t, false);
  var ab = api.getBoard(), key = ab.id + "|" + (bright() ? 1 : 0); if (ambK !== key) { ambK = key; ambT = ab.tex || ""; }
  var s = size, k, u, x, y, a;
  if (ambT !== "ice" && ambT !== "stars" && ambT !== "candy" && ambT !== "matrixrain") return;
  c.save();
  for (k = 0; k < 26; k++) {
    if (ambT === "ice") { u = (t / 9000 + k * 0.137) % 1; x = ((k * 0.618) % 1) * s + Math.sin(t / 1400 + k) * s * 0.02; y = u * s; c.fillStyle = "rgba(255,255,255," + (0.3 + 0.1 * (k % 4)) + ")"; c.beginPath(); c.arc(x, y, s * 0.0035 * (1 + k % 3), 0, TAU); c.fill(); }
    else if (ambT === "stars") { x = ((k * 0.754) % 1) * s; y = ((k * 0.389 + 0.1) % 1) * s; a = 0.15 + 0.85 * Math.abs(Math.sin(t / 700 + k * 1.7)); c.fillStyle = "rgba(255,255,255," + a.toFixed(2) + ")"; c.beginPath(); c.arc(x, y, s * 0.003, 0, TAU); c.fill(); if (k % 6 === 0) { c.fillRect(x - s * 0.012, y - 0.5, s * 0.024, 1); c.fillRect(x - 0.5, y - s * 0.012, 1, s * 0.024); } }
    else if (ambT === "candy" && k < 12) { u = (t / 11000 + k * 0.173) % 1; x = ((k * 0.43) % 1) * s + Math.sin(t / 1100 + k) * s * 0.015; y = (1 - u) * s; c.strokeStyle = k % 2 ? "rgba(251,113,133,.5)" : "rgba(56,189,248,.5)"; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, s * (0.008 + (k % 3) * 0.004), 0, TAU); c.stroke(); }
    else if (ambT === "matrixrain" && k < 18) { x = ((k + 0.5) / 18) * s; u = (t / (2600 + k * 140) + k * 0.31) % 1; y = u * s * 1.2; var gr = c.createLinearGradient(0, y - s * 0.16, 0, y); gr.addColorStop(0, "rgba(34,197,94,0)"); gr.addColorStop(1, "rgba(134,239,172,.55)"); c.fillStyle = gr; c.fillRect(x - 1, y - s * 0.16, 2, s * 0.16); }
    else if (ambT === "lava" && k < 16) { u = (t / 7000 + k * 0.19) % 1; x = ((k * 0.57) % 1) * s + Math.sin(t / 600 + k) * s * 0.012; y = (1 - u) * s; c.fillStyle = "rgba(251,146,60," + (0.75 * (1 - u)).toFixed(2) + ")"; c.beginPath(); c.arc(x, y, s * 0.004 * (1 + k % 2), 0, TAU); c.fill(); }
  }
  if (ambT === "stars") { u = (t % 7000) / 7000; if (u < 0.2) { var q2 = u / 0.2; c.strokeStyle = "rgba(255,255,255," + (1 - q2).toFixed(2) + ")"; c.lineWidth = 2; c.beginPath(); c.moveTo(s * (0.1 + q2 * 0.6), s * (0.05 + q2 * 0.35)); c.lineTo(s * (0.1 + q2 * 0.6) - s * 0.09, s * (0.05 + q2 * 0.35) - s * 0.05); c.stroke(); } }
  c.restore();
}
function overlays(c, list, cw, t) {
  var cur = st.players[st.turn], i, it, sp, k, ang, sq; if (P.hints && st.awaitMove && canActNow() && st.validTokens) preview(c, cw, t);
  for (i = 0; i < list.length; i++) {
    it = list[i]; if (it.screenX == null) continue;
    if (it.pl.shield > 0) {
      sp = REDUCE ? 0.5 : 0.5 + 0.5 * Math.sin(t / 260 + i); c.save();
      c.strokeStyle = "rgba(125,211,252," + (0.55 + 0.35 * sp).toFixed(2) + ")"; c.fillStyle = "rgba(56,189,248," + (0.1 + 0.08 * sp).toFixed(2) + ")"; c.lineWidth = 2.2;
      c.beginPath(); c.arc(it.screenX, it.screenY, cw * (0.62 + 0.05 * sp), 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.6; c.beginPath(); c.arc(it.screenX, it.screenY, cw * 0.5, Math.PI * 1.1, Math.PI * 1.45); c.stroke(); c.restore();
    }
    if (st.force && it.pl === cur && !st.winner) {
      c.save(); c.fillStyle = "#fde047"; c.shadowColor = "#f59e0b"; c.shadowBlur = 8;
      for (k = 0; k < 3; k++) { ang = t / 320 + k * TAU / 3; c.beginPath(); c.arc(it.screenX + Math.cos(ang) * cw * 0.62, it.screenY + Math.sin(ang) * cw * 0.62, cw * 0.07, 0, TAU); c.fill(); }
      c.restore();
    }
    if (it.pl === cur && !it.pl.bot && !st.winner && !st.busy && isTrackStep(it.step) && !(it.pl.shield > 0)) {
      sq = trackIdx(it.pl.seat, it.step);
      if (!isSafeSq(sq) && threat(it.pl, sq) > 0) {
        sp = REDUCE ? 0.5 : 0.5 + 0.5 * Math.sin(t / 150); c.save(); c.strokeStyle = "rgba(239,68,68," + (0.5 + 0.45 * sp).toFixed(2) + ")"; c.lineWidth = 2.4; c.setLineDash([cw * 0.1, cw * 0.08]);
        c.beginPath(); c.arc(it.screenX, it.screenY, cw * (0.6 + 0.06 * sp), 0, TAU); c.stroke(); c.restore();
      }
    }
  }
}
var keysBound = false;
function bindKeys() {
  if (keysBound) return; keysBound = true;
  document.addEventListener("keydown", function (e) {
    if (!st || view !== "game" || !host || !host.offsetParent || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.getElementById("ag-rules-modal") || document.getElementById("ag-hist-modal") || document.getElementById("ag-lb-modal")) return;
    var tg = (e.target && e.target.tagName) || ""; if (tg === "INPUT" || tg === "TEXTAREA" || tg === "BUTTON") return;
    if (e.code === "Escape" && (root && root.classList.contains("as-fs"))) return;
    if ((e.code === "KeyP" || e.code === "Escape") && !rm && !st.winner) { e.preventDefault(); ldSetPaused(!st.paused); return; }
    if (st.paused) return;
    if (e.code === "Space" && canActNow() && !st.busy && !st.awaitMove && !st.pendingNudge) { e.preventDefault(); rollDice(); }
    else if (e.code === "KeyG" && canActNow()) useCard("gold");
    else if (e.code === "KeyS" && canActNow()) useCard("shield");
    else if (e.code === "KeyN" && canActNow()) useCard("nudge");
  });
}

/* ---- v3.5: bot levels, XP + levels, daily missions ---- */
var TITLES = ["Rookie", "Roller", "Tactician", "Strategist", "Master", "Grandmaster", "Legend"];
function lvlOf(xp) { return Math.floor(Math.sqrt(xp / 60)) + 1; }
var DQ = [["cap", "⚔️ Capture 3 pieces", 3, 60], ["six", "🎲 Roll 5 sixes", 5, 50], ["home", "🏠 Bring 4 pieces home", 4, 60], ["win", "🏆 Win a match", 1, 80], ["games", "🎮 Play 2 matches", 2, 40], ["card", "🎴 Use 2 power cards", 2, 50]];
function dayKey() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function dailyLoad() {
  var o = null, dk = dayKey(); try { o = JSON.parse(localStorage.getItem("iti_ld_daily_v1") || "null"); } catch (e) { }
  if (!o || o.d !== dk || !o.m) { var a = dk.split("-"), seed = +a[0] * 372 + a[1] * 31 + +a[2]; o = { d: dk, m: [0, 1, 2, 3, 4, 5].map(function (i) { return [((i * 7 + seed) % 11) + i * 0.01, i]; }).sort(function (x, y) { return x[0] - y[0]; }).slice(0, 3).map(function (x) { return { k: x[1], p: 0, done: 0 }; }) }; }
  return o;
}
function dailyAdd(add) {
  var o = dailyLoad(), bonus = 0, names = [];
  o.m.forEach(function (m) { var d = DQ[m.k]; if (m.done || !add[d[0]]) return; m.p = Math.min(d[2], m.p + add[d[0]]); if (m.p >= d[2]) { m.done = 1; bonus += d[3]; names.push(d[1]); } });
  try { localStorage.setItem("iti_ld_daily_v1", JSON.stringify(o)); } catch (e) { }
  return { bonus: bonus, names: names };
}
function addXp(n) { var L = lifeLoad(); L.xp += n; try { localStorage.setItem(LIFE_KEY, JSON.stringify(L)); } catch (e) { } }
function xpBar(L) {
  var lv = lvlOf(L.xp), a = 60 * (lv - 1) * (lv - 1), b = 60 * lv * lv, pc = Math.max(0, Math.min(100, Math.round((L.xp - a) / (b - a) * 100)));
  return { lv: lv, html: '<div style="height:7px;border-radius:9px;background:rgba(255,255,255,.15);margin-top:4px;overflow:hidden"><i style="display:block;height:100%;width:' + pc + '%;background:linear-gradient(90deg,#38bdf8,#a855f7)"></i></div>' };
}
function xpHTML() {
  var L = lifeLoad(), x = xpBar(L);
  return '<div style="margin:2px 0 8px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>⭐ Lv ' + x.lv + ' · ' + TITLES[Math.min(TITLES.length - 1, x.lv - 1)] + '</span><span style="opacity:.85">' + (st.xpGain ? "+" + st.xpGain + " XP" : "") + (st.lvUp ? " · LEVEL UP! 🎉" : "") + '</span></div>' + x.html + (st.dq && st.dq.length ? '<div style="margin-top:6px;color:#fde68a">✅ Mission complete: ' + st.dq.map(esc).join(", ") + '</div>' : "") + '</div>';
}
function profileHTML() {
  var L = lifeLoad(), x = xpBar(L), D = dailyLoad();
  var h = '<div class="ag-glass lx-card lx-enter" style="animation-delay:.04s"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:13px;font-weight:800"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">⭐ Level ' + x.lv + ' · ' + TITLES[Math.min(TITLES.length - 1, x.lv - 1)] + '</span><span style="display:flex;align-items:center;gap:6px;flex:none"><span style="opacity:.7;font-size:11px">' + L.xp + ' XP</span><button type="button" class="lx-lb-btn" data-ld="lb">🏆 Ranks</button><button type="button" class="lx-hist-btn" data-ld="history">' + uiIco("pc_history", "📜") + 'History</button></span></div>' + x.html + '<div class="lx-lbl" style="margin-top:10px">Daily missions</div>';
  D.m.forEach(function (m) { var d = DQ[m.k], pc = Math.round(m.p / d[2] * 100); h += '<div style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;margin-top:5px"><span style="flex:1;min-width:0">' + (m.done ? "✅ " : "") + d[1] + '</span><span style="width:70px;height:6px;border-radius:9px;background:rgba(128,128,128,.3);overflow:hidden;flex:none"><i style="display:block;height:100%;width:' + pc + '%;background:' + (m.done ? "#22c55e" : "#f59e0b") + '"></i></span><span style="flex:none;opacity:.75;width:38px;text-align:right">' + m.p + "/" + d[2] + '</span></div>'; });
  return h + '</div>';
}
function diffHTML() {
  var cur = cfg.diff || "normal";
  return '<div class="lx-lbl" style="margin-top:12px">Bot level</div><div class="lx-g3" style="grid-template-columns:repeat(4,1fr)">' + [["easy", "😊", "Easy"], ["normal", "🙂", "Normal"], ["hard", "😎", "Hard"], ["insane", "😈", "Insane"]].map(function (d) { return '<button type="button" data-ld="diff" data-k="' + d[0] + '" class="lx-tile' + (cur === d[0] ? " on" : "") + '"><span class="t" style="font-size:12px">' + d[1] + " " + d[2] + '</span></button>'; }).join("") + '</div>';
}

/* ---- v3.6: move preview, win fireworks, series score, comeback boost ---- */
function fireworks(pl) {
  var cols = [pl.color, "#fde047", "#ffffff", "#38bdf8", "#f472b6"];
  for (var k = 0; k < 9; k++) (function (k) { later(function () {
    var x = size * (0.12 + Math.random() * 0.76), y = size * (0.1 + Math.random() * 0.55), col = cols[k % cols.length];
    spawnSparks(x, y, col, 16); if (k % 2 === 0) spawnRing(x, y, col, size * 0.16); if (k % 2 === 0) playSfx("pop"); if (k % 4 === 0) vibrate([12]);
  }, 340 * k + 120); })(k);
}
function comeback() {
  if (rm || !powerCardsOn() || st.players.length < 2) return;
  var act = st.players.filter(function (p) { return !p.done; });
  if (act.length < 2) return;
  var pr = act.map(function (p) { var s = 0; p.tokens.forEach(function (v) { s += stepProg(v); }); return s; }), lo = 0;
  pr.forEach(function (v, i) { if (v < pr[lo]) lo = i; });
  if (Math.max.apply(null, pr) - pr[lo] < 20) return;
  if (giveCard(act[lo])) { toast("🆘 COMEBACK BOOST", "#f97316"); feed("🆘 Comeback boost for " + act[lo].name + "!"); }
}
function seriesHTML(box) {
  var S = cfg.series, ks = Object.keys(S).filter(function (k) { return k !== "_n"; });
  return '<div style="' + box + ';text-align:center">🏅 Series · game ' + S._n + '<div style="font-size:15px;font-weight:900;margin-top:3px">' + ks.map(function (k) { return esc(k) + " " + S[k]; }).join(" &nbsp;–&nbsp; ") + '</div></div>';
}
function preview(c, cw, t) {
  var pl = st.players[st.turn], dv = st.dice;
  st.validTokens.forEach(function (tk) {
    var step = pl.tokens[tk], dest = ldDestStep(pl, step, dv), a = tokenCoords(pl.seat, tk, step, size), b = tokenCoords(pl.seat, tk, dest < 0 ? 0 : dest, size), m = scoreMove(pl, tk, dv);
    var sp = REDUCE ? 0.5 : 0.5 + 0.5 * Math.sin(t / 240), em = m.why === "capture an opponent" ? "⚔️" : m.why === "finish a piece" ? "🏠" : m.why === "grab a mystery crate" ? "🎁" : m.why === "form a blockade" ? "🧱" : m.why === "land on a safe square" ? "⭐" : m.why === "escape danger" ? "💨" : "";
    c.save(); c.globalAlpha = 0.75; c.strokeStyle = pl.color; c.lineWidth = 2.4; c.setLineDash([cw * 0.12, cw * 0.1]); c.lineDashOffset = -t / 60;
    c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]);
    c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, cw * (0.34 + 0.06 * sp), 0, TAU); c.stroke();
    c.fillStyle = alpha(pl.color, 0.3); c.fill();
    if (em) { c.globalAlpha = 1; c.font = Math.round(cw * 0.5) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(em, b.x, b.y - cw * 0.62); }
    c.restore();
  });
}
    function canActNow() {
      if (!st || st.paused || st.winner) return false;
      if (rm) return !rm.spectator && st.players[st.turn].uid === rm.uid;
      return !st.players[st.turn].bot;
    }

    function afterDice(val) { try { spawnRing(size / 2, size / 2, st.players[st.turn].color, size * 0.28); } catch (e) { }
      var pl = st.players[st.turn];
      if (val === 6) {
        st.sixes = (st.sixes || 0) + 1; playSfx("six"); vibrate([30, 30, 60]);
        if (st.sixes >= 3) {
          setMsg(pl.name + " rolled three 6s! Turn skipped");
          toast("3 SIXES 💨", "#64748b");
          ldPop("3 SIXES! 💨", size / 2, size * 0.48, "#cbd5e1", 1000);
          spawnSparks(size / 2, size / 2, "#94a3b8", 22);
          var dwb = dwEl(st.turn); if (dwb) { dwb.classList.add("dice-burn"); later(function () { dwb.classList.remove("dice-burn"); }, api.dur(850)); }
          if (rm) { st.moveId = Math.max((st.moveId || 0) + 1, Date.now()); rm.F.updateDoc(rm.ref, { "ld.lastSkip": { by: st.turn, dice: val, reason: "burn", id: st.moveId }, "ld.dice": val }).catch(function () { }); }
          later(function () { endTurn(false, true); }, api.dur(900));
          return;
        }
        toast(st.sixes === 2 ? "DOUBLE SIX! 🔥🔥" : "SIX! 🔥", pl.color);
        ldPop(st.sixes === 2 ? "🔥 ×2 SIX!" : "SIX! 🔥", size / 2, size * 0.48, "#fde047", 950);
        feed("🎲 " + pl.name + " rolled a SIX" + (st.sixes === 2 ? " — one more and the turn is lost!" : "!"));
        spawnSparks(size / 2, size / 2, pl.color, 18);
      } else { st.sixes = 0; }

      var valid = legalMoves(pl, val);
      if (!valid.length) {
        setMsg("No valid moves for " + pl.name);
        if (rm) { st.moveId = Math.max((st.moveId || 0) + 1, Date.now()); rm.F.updateDoc(rm.ref, { "ld.lastSkip": { by: st.turn, dice: val, reason: "nomove", id: st.moveId }, "ld.dice": val }).catch(function () { }); }
        /* clean no-move transition */
        later(function () { endTurn(val === 6, true); }, api.dur(800));
        return;
      }
      if (pl.bot) {
        var pick = pickBestBotToken(pl, valid, val);
        later(function () { executeTokenMove(st.turn, pick, val, true); }, api.dur(600));
        return;
      }
      var uniq = valid.filter(function (v, i) { return valid.findIndex(function (w) { return pl.tokens[w] === pl.tokens[v]; }) === i; });   /* pieces on the same spot (e.g. two in the yard) count as one choice */
      var mode = autoModeNow(ldIsLocal()), pilot = ldIsPilot();
      if (pilot) {
        var pb = bestMove(pl, valid, val);
        ldFlashAndMove(pl, pb.t, val, st.afkPilot ? "🤖 AFK" : "🤖 PILOT");
        return;
      }
      if (mode === "smart") {
        if (uniq.length === 1) {
          ldFlashAndMove(pl, uniq[0], val, "⚡ AUTO");
          return;
        }
        /* Smart quick-finish: if exactly one piece can reach Home (56) and no rival capture is competing, finish automatically */
        var fins = uniq.filter(function (t) { return pl.tokens[t] >= 0 && ldDestStep(pl, pl.tokens[t], val) === 56; });
        var hasCap = uniq.some(function (t) { return scoreMove(pl, t, val).why === "capture an opponent"; });
        if (fins.length === 1 && !hasCap) {
          ldFlashAndMove(pl, fins[0], val, "⚡ HOME");
          return;
        }
      }
      st.busy = false; st.awaitMove = true; st.validTokens = valid;
      var hb = bestMove(pl, valid, val); setMsg("Tap a glowing piece" + (hb && hb.why ? " · 💡 You can " + hb.why : ""));
      updateHUD(); kickLoop();
    }

    var ldPilotT = 0;
    function ldIsLocal() {
      if (rm || (st && st.showcase)) return false;
      if (st) return st.players.filter(function (p) { return !p.bot; }).length >= 2;
      return cfg.mode === "local";
    }
    function ldIsPilot() {
      if (!st) return false;
      if (ldIsLocal()) return !!(st.players[st.turn] && st.players[st.turn].pilot);
      return !!(autoModeNow() === "pilot" || st.afkPilot);
    }
    function ldFlashAndMove(pl, tIdx, val, label) {
      st.busy = true; st.awaitMove = false; st.validTokens = [];
      ldTimer.stop();
      if (size) {
        var fp = tokenCoords(pl.seat, tIdx, pl.tokens[tIdx], size);
        spawnRing(fp.x, fp.y, "#fde047", size * 0.12);
        spawnSparks(fp.x, fp.y, "#fde047", 8);
        ldPop(label || "⚡ AUTO", fp.x, fp.y - size * 0.055, "#fde047", 680);
      }
      updateHUD(); kickLoop();
      later(function () { if (st && !st.winner) sendAndMove(tIdx, val); }, api.dur(260));
    }
    var ldTimer = makeTurnTimer({
      getCard: function (i) { return host ? q("#ld-chip-" + i, host) : null; },
      isPaused: function () {
        if (!rm && (document.hidden || (st && st.paused) || (root && root.querySelector(".ag-wrap.ag-peek-cz")))) return true;
        return !st || st.busy || !!st.winner || !!st.finPanel || !!st.pendingNudge;
      },
      onWarn: function () { playSfx("tick"); vibrate("tap"); },
      onExpire: function () {
        if (!st || st.busy || st.winner || !canActNow() || ldIsLocal()) return;
        st.afkCount = (st.afkCount || 0) + 1;
        if (st.afkCount >= 2 && !st.afkPilot) {
          st.afkPilot = true;
          toast("🤖 AFK Copilot ON", "#10b981");
        }
        if (st.awaitMove && st.validTokens && st.validTokens.length) {
          var pl = st.players[st.turn], bm = bestMove(pl, st.validTokens, st.dice);
          toast("⏱ Auto Move!", "#f59e0b");
          ldFlashAndMove(pl, bm.t, st.dice, "⏱ AUTO");
        } else {
          toast("⏱ Auto Roll!", "#f59e0b");
          rollDice("timeout");
        }
      }
    });
    function ldSchedulePilot() {
      clearTimeout(ldPilotT); ldPilotT = 0;
      if (!st || st.paused || st.busy || st.awaitMove || st.winner || st.finPanel || !canActNow() || !ldIsPilot()) return;
      ldPilotT = later(function () {
        if (st && !st.busy && !st.awaitMove && !st.winner && canActNow() && ldIsPilot()) rollDice("pilot");
      }, api.dur(680));
    }

    function sendAndMove(tIdx, val) {
      ldTimer.stop(); clearTimeout(ldPilotT); ldPilotT = 0;
      st.moveId = Math.max((st.moveId || 0) + 1, Date.now());
      if (rm) {
        rm.F.updateDoc(rm.ref, {
          "ld.lastMove": { by: st.turn, tIdx: tIdx, dice: val, id: st.moveId },
          "ld.dice": val
        }).catch(function () { });
      }
      executeTokenMove(st.turn, tIdx, val, true);
    }

    function rollDice(byBot) {
      if (!st || st.paused || st.winner || st.busy || st.awaitMove) return;
      if (byBot === true) { if (rm || P.tab !== "ludo" || !st.players[st.turn].bot) return; botCards(st.players[st.turn]); }
      else {
        if (!canActNow()) return;
        var isAuto = byBot === "pilot" || byBot === "timeout";
        var curPl = st.players[st.turn];
        if (!isAuto) {
          if (ldIsLocal()) {
            if (curPl && curPl.pilot) {
              curPl.pilot = false;
              toast("✋ " + curPl.name + " manual", curPl.color);
            }
          } else {
            st.afkCount = 0;
            if (st.afkPilot || autoModeNow() === "pilot") {
              st.afkPilot = false;
              if (autoModeNow() === "pilot") setPref("autoMode", "smart");
              toast("✋ Manual control", "#f59e0b");
            }
          }
        } else if (!rm && (st.afkPilot || (ldIsLocal() && curPl && curPl.pilot))) {
          botCards(curPl);
        }
      }
      clearTimeout(ldPilotT); ldPilotT = 0; ldTimer.stop();
      st.busy = true; updateHUD(); playSfx("dice"); vibrate("roll"); kickLoop();
      var turn = st.turn, usedGold = !!st.force; st._turnSpentCard = usedGold ? { gold: 1 } : null; var finalVal = st.force ? (function () { var f = st.force; st.force = 0; return f; })() : 1 + Math.floor(Math.random() * 6), ms = api.dur(1150);
      dieVisual(turn, finalVal, ms);
      clearTimeout(diceT);
      diceT = later(function () {
        if (!st || !st.players[turn]) return;
        st.dice = finalVal; st.players[turn].lastDice = finalVal; refreshLast(turn);
        var d = dieEl(turn); if (d) { d.classList.remove("land"); void d.offsetWidth; d.classList.add("land"); }
        if (!rm && st.nudgeArmed && !st.players[turn].bot && !ldIsPilot()) {
          st.nudgeArmed = false;
          ldShowNudge(turn, finalVal);
          return;
        }
        if (st.nudgeArmed) {
          st.nudgeArmed = false;
          if (!rm && st.players[turn] && !st.players[turn].bot && st.players[turn].cards) {
            st.players[turn].cards.nudge = (st.players[turn].cards.nudge | 0) + 1;
          }
        }
        afterDice(finalVal);
      }, ms + 60);
    }

    function handleBoardTap(e) {
      if (!st || st.paused || !st.awaitMove || !canActNow() || !cv || !st._rendered) return;
      var rect = cv.getBoundingClientRect(), full = fullSz || (size + padX * 2);
      var vx = (e.clientX - rect.left) * (full / rect.width);
      var vy = (e.clientY - rect.top) * (full / rect.height);
      var x = (vx - ldCam.tx) / (ldCam.k || 1) - padX;
      var y = (vy - ldCam.ty) / (ldCam.k || 1) - padY;
      var hitR = Math.max(22, (size / 15) * 0.82), best = -1, bestD = hitR;
      for (var i = 0; i < st._rendered.length; i++) {
        var it = st._rendered[i];
        if (it.pIdx !== st.turn || st.validTokens.indexOf(it.tIdx) < 0) continue;
        var d = Math.min(Math.hypot(x - it.screenX, y - it.screenY), Math.hypot(x - it.screenX, y - (it.drawY != null ? it.drawY : it.screenY)));
        if (d < bestD) { bestD = d; best = it.tIdx; }
      }
      /* fallback: tapping a movable piece's unique glowing destination square also moves it */
      if (best < 0 && st.validTokens.length && st.players[st.turn]) {
        var dpPl = st.players[st.turn], dHits = [];
        for (var j = 0; j < st.validTokens.length; j++) {
          var vt = st.validTokens[j], ds = ldDestStep(dpPl, dpPl.tokens[vt], st.dice);
          if (ds < 0 || (ds > 56 && ds !== 57)) continue;
          var dc = tokenCoords(dpPl.seat, vt, ds, size), dd = Math.hypot(x - dc.x, y - dc.y);
          if (dd < hitR * 0.92) dHits.push({ tIdx: vt, d: dd });
        }
        if (dHits.length === 1 || (dHits.length > 1 && dHits.every(function (dh) { return dpPl.tokens[dh.tIdx] === dpPl.tokens[dHits[0].tIdx]; }))) {
          best = dHits[0].tIdx;
        }
      }
      if (best >= 0) {
        var tapPl = st.players[st.turn];
        if (ldIsLocal()) {
          if (tapPl && tapPl.pilot) { tapPl.pilot = false; toast("✋ " + tapPl.name + " manual", tapPl.color); }
        } else {
          st.afkCount = 0;
          if (st.afkPilot || autoModeNow() === "pilot") { st.afkPilot = false; if (autoModeNow() === "pilot") setPref("autoMode", "smart"); toast("✋ Manual control", "#f59e0b"); }
        }
        vibrate("select"); sendAndMove(best, st.dice);
      } else vibrate("miss");
    }

    function maybeBot() {
      clearTimeout(botT);
      if (!st || st.paused || st.busy || st.awaitMove || st.winner || rm) return;
      if (st.players[st.turn].bot) botT = later(function () { rollDice(true); }, api.dur(1000));
    }
    function ldSetPaused(on) {
      if (!st || rm || st.winner) return;
      st.paused = !!on;
      setAgPaused(st.paused);
      var wrap = host && q(".lx-bw", host);
      var old = wrap && wrap.querySelector(".lx-paused");
      if (st.paused) {
        clearTimeout(botT); clearTimeout(ldPilotT); ldTimer.stop(); ldNudge(-1);
        if (wrap && !old) wrap.insertAdjacentHTML("beforeend", pauseOverlayHTML("ld"));
      } else {
        if (old) old.remove();
        updateHUD(); maybeBot(); kickLoop();
      }
      var pb = host && q("[data-ld='pause']", host);
      if (pb) { pb.classList.toggle("on", st.paused); pb.innerHTML = ico(st.paused ? "play" : "pause"); icons(); }
    }
    function ldExitToSetup() {
      gen++; ldNudge(-1); ldTimer.stop(); clearTimeout(ldPilotT); clearTimeout(diceT); clearTimeout(botT);
      setAgPaused(false);
      if (st && st.showcase) showcaseSpeedOff();
      if (rm) { leaveOnline(); return; }
      var backBr = !!(st && st.tournKey && ldBr);
      if (st && !st.winner) ldSaveGame();
      st = null; view = backBr ? "bracket" : "setup"; render();
    }

    function sendEmoji(emo) {
      if (!st || !rm) return;
      var myIdx = rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
      if (myIdx < 0) {
        ldPop("👁️ " + emo, size / 2, size * 0.22, "#7dd3fc", 1100);
      } else {
        showReaction(myIdx, emo);
      }
      playSfx("click");
      rm.F.updateDoc(rm.ref, { "ld.react": { by: myIdx, emo: emo, name: savedName(), id: Date.now() } }).catch(function () { });
    }

    /* ---------- Online Rooms for Ludo ---------- */
    function leaveOnline() {
      if (!rm) return;
      clearOnlineRoom("ludo");
      var r = rm; rm = null; lookEnd(); st = null; gen++; ldTimer.stop(); clearTimeout(ldPilotT);
      clearTimeout(r.wd);
      if (r.unsub) r.unsub();
      if (r.spectator && r.F && r.F.deleteField) {
        var du = {}; du["spectators." + r.uid] = r.F.deleteField();
        r.F.updateDoc(r.ref, du).catch(function () { });
      } else if (r.isHost && r.data && r.data.status === "waiting") {
        r.F.deleteDoc(r.ref).catch(function () { });
      } else if (!r.isHost && r.data && r.data.status === "waiting" && r.F && r.F.deleteField) {
        var gp = {}; gp["players." + r.uid] = r.F.deleteField();
        r.F.updateDoc(r.ref, gp).catch(function () { });
      }
      view = "setup"; render();
    }

    function createOnlineRoom() {
      if (busy) return;
      var name = (cfg.myName || "").trim() || savedName();
      saveName(name); busy = true;
      var msg = q("#ld-net-msg", host); if (msg) msg.textContent = "Creating room…";
      loadFb().then(function (f) {
        var tries = 0, F = f.F;
        function attempt() {
          var code = String(1000 + Math.floor(Math.random() * 9000)), ref = F.doc(f.db, "battles", code);
          return F.getDoc(ref).then(function (s) { return s.exists(); }, function () { return true; }).then(function (taken) {
            if (taken) { if (++tries >= 8) throw { code: "no-code" }; return attempt(); }
            var initAv = cfg.myAvatar || (api.getAvatar ? api.getAvatar() : "");
            var pl = {}; pl[f.uid] = { name: name, piece: cfg.myPiece || "", avatar: initAv, joinedAt: Date.now() };
            return F.setDoc(ref, {
              gameType: "ludo", status: "waiting", hostId: f.uid, maxPlayers: cfg.count, turbo: !!cfg.turbo, teams: !!(cfg.count === 4 && cfg.teams), rush: !!cfg.rush, capUnlock: !!cfg.capUnlock, blockade: !!cfg.blockade, suddenDeath: !!cfg.suddenDeath,
              expireAt: F.Timestamp.fromMillis(Date.now() + EXPIRE_MS), players: pl
            }).then(function () { return { code: code, ref: ref, f: f }; });
          });
        }
        return attempt();
      }).then(function (res) {
        attachRoom(res.code, res.ref, res.f, true);
      }).catch(function (e) {
        if (msg) msg.textContent = fbErr(e);
      }).then(function () { busy = false; });
    }

    function joinOnlineRoom(codeInput, forceSpec) {
      var code = String(codeInput || cfg.code || "").replace(/\D/g, "");
      if (code.length !== 4 || busy) {
        var m = q("#ld-net-msg", host); if (m) m.textContent = "Enter a valid 4-digit room code.";
        return;
      }
      var name = (cfg.myName || "").trim() || savedName();
      saveName(name); busy = true;
      var msg = q("#ld-net-msg", host); if (msg) msg.textContent = (forceSpec ? "Connecting to watch #" : "Joining room ") + code + "…";
      loadFb().then(function (f) {
        var F = f.F, ref = F.doc(f.db, "battles", code);
        return F.getDoc(ref).then(function (s) {
          if (!s.exists()) throw { code: "nf" };
          var d = s.data();
          if (d.gameType !== "ludo") throw { code: "wrong-game" };
          var alreadyIn = !!(d.players && d.players[f.uid]);
          var isHostJoin = d.hostId === f.uid;
          var asSpec = !alreadyIn && (!!forceSpec || d.status !== "waiting" || Object.keys(d.players || {}).length >= d.maxPlayers);
          if (asSpec) {
            var su = {}; su["spectators." + f.uid] = { name: name, at: Date.now() };
            return F.updateDoc(ref, su).catch(function () { }).then(function () { return { code: code, ref: ref, f: f, spec: true, isHost: false }; });
          }
          if (alreadyIn) {
            return { code: code, ref: ref, f: f, spec: false, isHost: isHostJoin };
          }
          var joinAv = cfg.myAvatar || (api.getAvatar ? api.getAvatar() : "");
          var up = {}; up["players." + f.uid] = { name: name, piece: cfg.myPiece || "", avatar: joinAv, joinedAt: Date.now() };
          return F.updateDoc(ref, up).then(function () { return { code: code, ref: ref, f: f, spec: false, isHost: isHostJoin }; });
        });
      }).then(function (res) {
        attachRoom(res.code, res.ref, res.f, !!res.isHost, res.spec);
      }).catch(function (e) {
        if (msg) msg.textContent = fbErr(e);
      }).then(function () { busy = false; });
    }

    function startOnlineMatch(isRematch) {
      if (!rm || !rm.isHost || !rm.data) return;
      var d = rm.data, uids = Object.keys(d.players).sort(function (a, b) {
        return a === d.hostId ? -1 : b === d.hostId ? 1 : (d.players[a].joinedAt || 0) - (d.players[b].joinedAt || 0);
      });
      if (uids.length < 2) return;
      var useTurbo = (isRematch && rm.rematchTurbo != null) ? !!rm.rematchTurbo : !!d.turbo;
      var useTeams = uids.length === 4 && ((isRematch && rm.rematchTeams != null) ? !!rm.rematchTeams : !!d.teams);
      var useRush = !!d.rush, useCapU = !!d.capUnlock, useBlk = !!d.blockade, useSD = !!d.suddenDeath;
      var initToks = uids.map(function () { return { t: useTurbo ? [0, -1] : [-1, -1, -1, -1] }; });
      var nextRound = isRematch ? (((d.ld && d.ld.round) || 1) + 1) : 1;
      rm.F.updateDoc(rm.ref, {
        status: "playing",
        turbo: useTurbo,
        teams: useTeams,
        ld: { round: nextRound, teams: useTeams, rush: useRush, capUnlock: useCapU, blockade: useBlk, suddenDeath: useSD, suddenActive: false, turns: 0, scores: uids.map(function () { return 0; }), unlocked: uids.map(function () { return false; }), order: uids, tokens: initToks, turn: 0, dice: 6, sixes: 0, moveId: 0, lastMove: null, winner: null, msg: d.players[uids[0]].name + "'s turn" }
      }).catch(function () { });
    }

    function armWatch(turnIdx, sig) {
      if (!rm || rm.spectator || !st || rm.sig === sig) return;
      rm.sig = sig; clearTimeout(rm.wd);
      var me = st.players.findIndex(function (p) { return p.uid === rm.uid; });
      if (me < 0 || me === turnIdx) return;
      var rank = 0, k;
      for (k = 0; k < me; k++) if (k !== turnIdx) rank++;
      rm.wd = setTimeout(function () {
        if (!rm || !st || st.winner || rm.sig !== sig) return;
        var nx = finNext(st, turnIdx);
        rm.F.updateDoc(rm.ref, { "ld.turn": nx, "ld.turns": (st.turns || 0) + 1, "ld.sixes": 0, "ld.msg": st.players[turnIdx].name + " timed out — " + turnTxt(st.players[nx].name) }).catch(function () { });
      }, 60000 + rank * 8000);
    }

    function themeSync(g, field) {
      var a = window.ArenaGames; if (!rm || !g || !a || !a.getLook || !a.applyLook) return;
      if (rm.isHost) {
        if (!rm.lookHooked) {
          rm.lookHooked = true;
          a.watchLook(function (l) { if (rm && rm.isHost) { rm.lookSent = JSON.stringify(l); var u = {}; u[field + ".theme"] = l; rm.F.updateDoc(rm.ref, u).catch(function () { }); } });
        }
        var cur = a.getLook(), sig = JSON.stringify(cur);
        if (rm.lookSent !== sig && JSON.stringify(g.theme || null) !== sig) {
          rm.lookSent = sig; var u2 = {}; u2[field + ".theme"] = cur; rm.F.updateDoc(rm.ref, u2).catch(function () { });
        }
      } else if (g.theme) {
        var gs = JSON.stringify(g.theme);
        if (gs !== rm.lookSig) { rm.lookSig = gs; a.applyLook(g.theme); }
      }
    }
    function playRemoteLdSkip(skL) {
      if (!st || !rm || !skL) return;
      if (!st.players[skL.by] || st.players[skL.by].uid === rm.uid) return;
      st.dice = skL.dice; st.players[skL.by].lastDice = skL.dice;
      dieVisual(skL.by, skL.dice, api.dur(650)); playSfx("dice");
      if (skL.reason === "burn") { toast("3 SIXES 💨", "#64748b"); ldPop("3 SIXES! 💨", size / 2, size * 0.48, "#cbd5e1", 950); }
    }
    function playRemoteLdMove(mv) {
      if (!st || !rm || !mv) return;
      var actorIdx = mv.by, mvT = mv.tIdx, mvD = mv.dice;
      if (!st.players[actorIdx] || st.players[actorIdx].uid === rm.uid) return;
      st.dice = mvD; st.players[actorIdx].lastDice = mvD; st.turn = actorIdx;
      st.sixes = mvD === 6 ? ((st.sixes || 0) + 1) : 0;
      st.busy = true; updateHUD(); playSfx("dice");
      var rms = api.dur(800);
      dieVisual(actorIdx, mvD, rms);
      later(function () {
        if (!st || !st.players[actorIdx]) return;
        refreshLast(actorIdx);
        executeTokenMove(actorIdx, mvT, mvD, false);
      }, rms + 40);
    }
    function applyOnlineLdFinish(d) {
      if (!d || !d.ld) return;
      if (!st) {
        var fseats = seatMap(d.ld.order.length, true), fcols = seatColors();
        st = { teams: !!d.ld.teams, rush: !!d.ld.rush, players: d.ld.order.map(function (u, idx) {
          var seat = fseats[idx];
          return { uid: u, seat: seat, team: seat % 2, pts: (d.ld.scores && d.ld.scores[idx]) || 0, name: (d.players && d.players[u] && d.players[u].name) || seatName(seat), color: fcols[seat], piece: (d.players && d.players[u] && d.players[u].piece) || "", avatar: (d.players && d.players[u] && d.players[u].avatar) || "", tokens: [-1, -1], bot: false, anims: [] };
        }), turn: 0, dice: d.ld.dice || 6, sixes: 0, moveId: 0, busy: false, awaitMove: false, validTokens: [], winner: null, msg: "" };
      }
      var wIdx = d.ld.winner != null ? d.ld.winner : 0;
      st.rush = !!d.ld.rush;
      st.players.forEach(function (p, i) {
        if (d.ld.tokens[i] && d.ld.tokens[i].t) p.tokens = d.ld.tokens[i].t.slice();
        if (d.ld.scores && d.ld.scores[i] != null) p.pts = d.ld.scores[i];
        if (st.teams) p.done = p.tokens.every(function (v) { return v === 56; });
      });
      st.winner = st.players[wIdx] || st.players[0];
      if (st.teams && st.winner) st.winTeam = st.winner.team;
      st.busy = false; st.awaitMove = false;
      view = "result"; render();
    }
    function attachRoom(code, ref, f, isHost, isSpec) {
      if (!isSpec) saveOnlineRoom("ludo", code);
      rm = { code: code, ref: ref, F: f.F, uid: f.uid, isHost: isHost, spectator: !!isSpec, data: null, lastMoveId: 0, lastSkipId: 0, lastReactId: 0, pending: [], unsub: null };
      rm.unsub = f.F.onSnapshot(ref, function (snap) {
        if (!rm) return;
        if (!snap.exists()) { clearOnlineRoom("ludo"); clearTimeout(rm.wd); rm = null; lookEnd(); st = null; gen++; view = "setup"; render(); return; }
        var d = snap.data(); rm.data = d;
        if (d.status === "waiting") {
          view = "lobby"; renderLobby();
          if (rm.isHost && Object.keys(d.players).length >= d.maxPlayers) startOnlineMatch();
        } else if (d.status === "playing" && d.ld) {
          themeSync(d.ld, "ld");
          var ld = d.ld, seats = seatMap(ld.order.length, true), cols = seatColors(), ldRound = ld.round || 1, useTeams = !!(ld.teams && ld.order.length === 4);
          if (!st || view !== "game" || (st.round || 1) !== ldRound) {
            var pls = ld.order.map(function (u, idx) {
              var seat = seats[idx], toks = ((ld.tokens[idx] && ld.tokens[idx].t) || [-1, -1]).slice();
              return { uid: u, seat: seat, team: seat % 2, done: useTeams && toks.every(function (v) { return v === 56; }), pts: (ld.scores && ld.scores[idx]) || 0, unlocked: !!(ld.unlocked && ld.unlocked[idx]), name: (d.players[u] && d.players[u].name) || seatName(seat), color: cols[seat], piece: (d.players[u] && d.players[u].piece) || "", avatar: (d.players[u] && d.players[u].avatar) || "", tokens: toks, bot: false, anims: [] };
            });
            preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
            st = { round: ldRound, teams: useTeams, rush: !!ld.rush, capUnlock: !!ld.capUnlock, blockade: !!ld.blockade, suddenDeath: !!ld.suddenDeath, suddenActive: !!ld.suddenActive, turns: ld.turns || 0, players: pls, stats: [], t0: Date.now(), turn: ld.turn || 0, dice: ld.dice || 6, sixes: ld.sixes || 0, moveId: ld.moveId || 0, busy: false, awaitMove: false, validTokens: [], winner: null, msg: ld.msg || "" };
            gen++; rm.lastMoveId = (ld.lastMove && ld.lastMove.id) || 0; rm.lastSkipId = (ld.lastSkip && ld.lastSkip.id) || 0; rm.pending = []; rm.pendingFinish = null;
            particles = []; view = "game"; render();
          }
          armWatch(ld.turn || 0, JSON.stringify([ld.turn, ld.tokens, ld.lastMove && ld.lastMove.id]));
          if (ld.react && ld.react.id && ld.react.id !== rm.lastReactId) {
            rm.lastReactId = ld.react.id;
            var myIdx = rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
            if (ld.react.by < 0) {
              ldPop("👁️ " + (ld.react.name ? ld.react.name + ": " : "") + ld.react.emo, size / 2, size * 0.22, "#7dd3fc", 1250);
            } else if (ld.react.by !== myIdx) showReaction(ld.react.by, ld.react.emo);
          }
          if (ld.lastSkip && ld.lastSkip.id && ld.lastSkip.id !== rm.lastSkipId) {
            rm.lastSkipId = ld.lastSkip.id;
            var skL = ld.lastSkip;
            if (st.players[skL.by] && st.players[skL.by].uid !== rm.uid) {
              if (st.busy) { rm.pending = rm.pending || []; rm.pending.push({ _skip: true, by: skL.by, dice: skL.dice, reason: skL.reason }); }
              else playRemoteLdSkip(skL);
            }
          }
          if (ld.lastMove && ld.lastMove.id && ld.lastMove.id !== rm.lastMoveId) {
            rm.lastMoveId = ld.lastMove.id;
            var mvL = ld.lastMove;
            if (st.players[mvL.by] && st.players[mvL.by].uid !== rm.uid) {
              if (st.busy) { rm.pending = rm.pending || []; rm.pending.push(mvL); }
              else playRemoteLdMove(mvL);
            }
          } else if (!st.busy && (!st.awaitMove || ld.turn !== st.turn)) {
            var prevT = st.turn;
            st.awaitMove = false; st.validTokens = [];
            st.turn = ld.turn; st.sixes = ld.sixes || 0;
            if (ld.dice) {
              st.dice = ld.dice;
              if (prevT !== ld.turn && st.players[prevT] && !(ld.lastSkip && ld.lastSkip.by === prevT)) {
                st.players[prevT].lastDice = ld.dice; setCube(ld.dice, false, 0, prevT);
              }
            }
            if (ld.turns != null) st.turns = ld.turns;
            if (ld.suddenActive != null) st.suddenActive = !!ld.suddenActive;
            st.players.forEach(function (p, i) {
              if (ld.tokens[i] && ld.tokens[i].t) p.tokens = ld.tokens[i].t.slice();
              if (ld.scores && ld.scores[i] != null) p.pts = ld.scores[i];
              if (ld.unlocked && ld.unlocked[i] != null) p.unlocked = !!ld.unlocked[i];
              if (st.teams) p.done = p.tokens.every(function (v) { return v === 56; });
            });
            if (ld.msg) setMsg(ld.msg);
            updateHUD(); drawFrame();
          }
        } else if (d.status === "finished" && d.ld) {
          clearOnlineRoom("ludo");
          clearTimeout(rm.wd);
          if (st && view === "game" && st.winner) return;   /* celebration already running and will open result */
          if (st && view === "game" && st.busy) {
            rm.pendingFinish = d;
            later(function () { if (rm && rm.pendingFinish && view === "game" && (!st || !st.winner)) { var pf = rm.pendingFinish; rm.pendingFinish = null; applyOnlineLdFinish(pf); } }, 6000);
            return;
          }
          applyOnlineLdFinish(d);
        }
      });
    }

    function startLdBracketMatch() {
      if (!ldBr) return;
      var mk = nextBracketMatch(ldBr); if (!mk) return;
      var m = ldBr[mk], pa = ldBr.players[m.a], pb = ldBr.players[m.b];
      if (!pa || !pb) return;
      var o = ldBr.opts || {};
      var bTurbo = o.turbo != null ? !!o.turbo : !!cfg.turbo;
      var bRush = o.rush != null ? !!o.rush : !!cfg.rush;
      var bCapU = o.capUnlock != null ? !!o.capUnlock : !!cfg.capUnlock;
      var bBlk = o.blockade != null ? !!o.blockade : !!cfg.blockade;
      var bSD = o.suddenDeath != null ? !!o.suddenDeath : !!cfg.suddenDeath;
      var bCrates = o.crates != null ? !!o.crates : !!cfg.crates;
      if (o.diff) cfg.diff = o.diff;
      ldBr.active = mk; saveJsonLS(LD_BR_KEY, ldBr);
      gen++; clearTimeout(diceT); clearTimeout(botT); ldTimer.stop(); clearTimeout(ldPilotT); ldClearSave(); rm = null; lookEnd();
      var seats = seatMap(2), pls = [pa, pb].map(function (p, i) {
        var seat = seats[i];
        return { bid: p.id, seat: seat, team: seat % 2, name: p.name, color: p.color, piece: p.piece || "", avatar: p.avatar || "", tokens: bTurbo ? [0, -1] : [-1, -1, -1, -1], bot: !!p.bot, anims: [], pts: 0, unlocked: false, cards: { gold: 0, shield: 0, nudge: 0 } };
      });
      preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
      st = { players: pls, tournKey: mk, teams: false, rush: bRush, capUnlock: bCapU, blockade: bBlk, suddenDeath: bSD, suddenActive: false, cratesOn: bCrates, crates: bCrates ? ldSpawnCrates([], pls, 2) : [], stats: [], t0: Date.now(), introT0: performance.now(), feedTxt: bracketMatchLabel(mk) + " · Winner advances!", turn: 0, dice: 6, sixes: 0, turns: 0, force: 0, nudgeArmed: false, moveId: 0, busy: false, awaitMove: false, validTokens: [], winner: null, msg: bracketMatchLabel(mk) + " · " + turnTxt(pls[0].name) };
      particles = []; ldTexts = []; stepGlows = []; fxCards = []; ldSlashes = []; ldComet = []; ldHitstopUntil = 0; ldCamReset(); view = "game"; render();
    }
    function startOfflineMatch() {
      if (cfg.mode === "tourn") {
        var colsT = seatColors(), ps4 = [];
        for (var ti = 0; ti < 4; ti++) {
          var nmT = (cfg.names[ti] || "").trim() || (cfg.bots[ti] ? "Bot " + ti : seatName(ti));
          ps4.push({ name: nmT, bot: !!cfg.bots[ti], color: colsT[ti], piece: cfg.pieces[ti] || "", avatar: cfg.avatars[ti] || "" });
        }
        ldBr = makeBracket("ludo", ps4, { turbo: !!cfg.turbo, diff: cfg.diff || "normal", rush: !!cfg.rush, capUnlock: !!cfg.capUnlock, blockade: !!cfg.blockade, suddenDeath: !!cfg.suddenDeath, crates: !!cfg.crates });
        saveJsonLS(LD_BR_KEY, ldBr);
        view = "bracket"; render();
        return;
      }
      gen++; clearTimeout(diceT); clearTimeout(botT); ldTimer.stop(); clearTimeout(ldPilotT); ldClearSave(); rm = null; lookEnd();
      var isShow = !!cfg.showcase, cols = seatColors(), pls = [], i, seat, nm;
      var effCnt = isShow ? 4 : cfg.count, seats = seatMap(effCnt), useTeams = !!(effCnt === 4 && cfg.teams);
      if (isShow) {
        showcaseSpeedOn();
        var shPcsL = mixUniquePieces(4);
        for (i = 0; i < 4; i++) {
          seat = seats[i];
          pls.push({ seat: seat, team: seat % 2, name: SHOWCASE_NAMES[i], color: cols[seat], piece: shPcsL[i] || "", tokens: cfg.turbo ? [0, -1] : [-1, -1, -1, -1], bot: true, anims: [], pts: 0, unlocked: false, cards: { gold: 0, shield: 0, nudge: 0 } });
        }
      } else {
        showcaseSpeedOff();
        for (i = 0; i < cfg.count; i++) {
          seat = seats[i];
          var isBotL = cfg.mode === "local" ? !!cfg.localBots[i] : (cfg.mode === "ai" && i > 0);
          nm = (cfg.names[i] || "").trim() || (isBotL ? "Bot " + (cfg.mode === "ai" ? i : (i + 1)) : seatName(seat));
          pls.push({ seat: seat, team: seat % 2, name: nm, color: cols[seat], piece: cfg.pieces[i] || "", avatar: cfg.avatars[i] || "", tokens: cfg.turbo ? [0, -1] : [-1, -1, -1, -1], bot: isBotL, anims: [], pts: 0, unlocked: false, cards: { gold: 0, shield: 0, nudge: 0 } });
        }
      }
      preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
      st = { players: pls, showcase: isShow, teams: useTeams, rush: !!cfg.rush, capUnlock: !!cfg.capUnlock, blockade: !!cfg.blockade, suddenDeath: !!cfg.suddenDeath, suddenActive: false, cratesOn: !!cfg.crates, crates: cfg.crates ? ldSpawnCrates([], pls, 2) : [], stats: [], t0: Date.now(), introT0: performance.now(), feedTxt: isShow ? "📺 4-Bot Live Showcase at 2× speed!" : (cfg.rush ? "⚡ 15-Turn Points Rush! Score big to win!" : "🎴 Capture or get home to earn power cards!"), turn: 0, dice: 6, sixes: 0, turns: 0, force: 0, nudgeArmed: false, moveId: 0, busy: false, awaitMove: false, validTokens: [], winner: null, msg: isShow ? "📺 Live Showcase (4 Bots · 2×)" : turnTxt(pls[0].name) };
      particles = []; ldTexts = []; stepGlows = []; fxCards = []; ldSlashes = []; ldComet = []; ldHitstopUntil = 0; ldCamReset(); view = "game"; render();
    }

    /* ---------------------------------------------------------------
     * HUD
     * --------------------------------------------------------------- */
    var ldNudge = makeNudger(function (i) { return q("#ld-dw-" + i, host); });
    function updateHUD() { try { paintRace(); } catch (e) { }
      if (!st || !host) return;
      var pl = st.players[st.turn], can = canActNow(), rdy = can && !st.busy && !st.awaitMove && !st.winner;
      if (st.finPanel && !q(".lx-fin", host)) ldFinShow();
      ldNudge(rdy && !st.paused && !rm ? st.turn : -1);
      qa(".lx-pc", host).forEach(function (el) {
        var idx = +el.getAttribute("data-i"), p = st.players[idx];
        el.classList.toggle("turn", idx === st.turn && !st.winner);
        el.classList.toggle("is-pilot", !!(p && ldIsLocal() && p.pilot));
        if (p) finMark(st, el, p);
        if (p) {
          el.style.setProperty("--c", p.color);
          el.style.setProperty("--cd", shade(p.color, -0.4));
          qa(".lx-tk", el).forEach(function (tk, k) { tk.classList.toggle("done", p.tokens[k] === 56); });
          var cr = el.querySelector(".lx-lead");
          if (cr) cr.style.display = (st.leader === idx && (st.turns || 0) > 0) ? "" : "none";
          var ptEl = el.querySelector(".lx-pts");
          if (ptEl) ptEl.textContent = "⭐ " + (p.pts || 0);
        }
        var ft = q("#ld-pfoot-" + idx, host);
        if (ft) {
          var fh = ldPlayerFootHTML(idx);
          if (ft.getAttribute("data-h") !== fh) { ft.setAttribute("data-h", fh); ft.innerHTML = fh; }
          cardGainFx(ft, p.cards);
          ft.classList.toggle("empty", !fh);
          ft.classList.toggle("lx-idle-tray", !!(ldIsLocal() && st.players.length >= 3 && !st.winner && idx !== st.turn));
        }
      });
      var die = dieEl(st.turn), dw = dwEl(st.turn), isGold = !!(st.force && rdy), isHot = !!(st.sixes === 2 && rdy);
      if (perDie) {
        st.players.forEach(function (p, i) {
          var di = dieEl(i), wi = dwEl(i), on = rdy && i === st.turn;
          if (di) { di.disabled = !on; di.classList.toggle("ready", on); }
          if (wi) {
            if (wi.getAttribute("data-c") !== p.color) { wi.setAttribute("style", dieVars(p.color)); wi.setAttribute("data-c", p.color); }
            wi.classList.toggle("ready", on); wi.classList.toggle("idle", i !== st.turn); wi.classList.toggle("dice-gold", isGold && i === st.turn); wi.classList.toggle("dice-hot", isHot && i === st.turn);
          }
        });
      } else {
        if (die) { die.disabled = !rdy; die.classList.toggle("ready", rdy); }
        if (dw) { dw.classList.toggle("ready", rdy); dw.classList.toggle("dice-gold", isGold); dw.classList.toggle("dice-hot", isHot); }
      }
      if (lastTurnShown !== st.turn) {
        lastTurnShown = st.turn; paintDie(st.turn);
        if (die && !st.busy) { die.classList.remove("land"); void die.offsetWidth; die.classList.add("land"); }
      }
      var hint = q("#ld-roll-hint", host);
      if (hint) {
        if (st.winner) hint.textContent = "";
        else if (st.awaitMove) hint.textContent = can ? "Tap a glowing piece" : pl.name + " is choosing…";
        else if (st.busy) hint.textContent = "";
        else if (rm) hint.textContent = can ? "Your turn — tap the dice!" : "Waiting for " + pl.name + "…";
        else hint.textContent = pl.bot ? pl.name + " is rolling…" : (pl.name === "You" ? "Tap to roll!" : "Tap to roll, " + pl.name);
      }
      var spB = q("#ld-spec-badge", host);
      if (spB && rm) {
        var spN = rm.data && rm.data.spectators ? Object.keys(rm.data.spectators).length : (rm.spectator ? 1 : 0);
        if (rm.spectator || spN > 0) {
          spB.style.display = "";
          spB.innerHTML = '<i class="lx-spec-dot"></i>' + (rm.spectator ? 'WATCH' : '👁️') + (spN > 0 ? ' ' + spN : '');
        } else {
          spB.style.display = "none";
        }
      }
      var mb = q("#ld-mode-badge", host);
      if (mb) {
        if (st.suddenDeath && st.suddenActive) {
          mb.style.display = ""; mb.className = "lx-mbadge sudden"; mb.textContent = "💀 SUDDEN";
        } else if (st.rush) {
          var curR = Math.min(RUSH_ROUNDS, Math.floor((st.turns || 0) / st.players.length) + 1);
          mb.style.display = ""; mb.className = "lx-mbadge"; mb.textContent = "⚡ R " + curR + "/" + RUSH_ROUNDS;
        } else if (st.suddenDeath) {
          var leftS = Math.max(0, SUDDEN_TURN - (st.turns || 0));
          mb.style.display = ""; mb.className = "lx-mbadge"; mb.textContent = "💀 -" + leftS + "T";
        } else {
          mb.style.display = "none";
        }
      }
      var local = ldIsLocal();
      syncAutoBtn(q("#ld-auto-btn", host), local);
      var canTimer = can && !st.busy && !st.winner && !st.finPanel && !ldIsPilot();
      var tKey = st.turn + "|" + (st.awaitMove ? "m" : "r") + "|" + (st.moveId || 0) + "|" + (st.turns || 0) + "|" + (st.sixes || 0) + "|" + (st.dice || 0);
      ldTimer.sync(canTimer ? st.turn : -1, tKey, !local && !!(rm || autoModeNow() !== "off"));
      setEndgameTension(!st.winner && !st.paused && st.players.some(function (pp) {
        if (pp.done) return false;
        var rem = pp.tokens.filter(function (v) { return v < 56; });
        return rem.length === 1 && rem[0] >= 51 && rem[0] <= 55;
      }));
      ldSchedulePilot();
    }

    /* ---------------------------------------------------------------
     * Views
     * --------------------------------------------------------------- */
    function seatDots(n) {
      var cols = seatColors();
      return seatMap(n).map(function (s) { return '<i style="background:' + cols[s] + '"></i>'; }).join("");
    }

    function renderSetup() { cfg.series = {};
      var m = cfg.mode, seats = seatMap(cfg.count), cols = seatColors(), i, h = '<div class="lx lx-gap">';
      h += '<div class="lx-hero lx-enter">' +
        '<i class="lx-orb" style="color:' + cols[0] + ';width:14px;height:14px;left:54%;top:16%"></i>' +
        '<i class="lx-orb" style="color:' + cols[1] + ';width:10px;height:10px;right:8%;top:10%;animation-delay:-2s"></i>' +
        '<i class="lx-orb" style="color:' + cols[3] + ';width:12px;height:12px;right:12%;bottom:12%;animation-delay:-4s"></i>' +
        '<i class="lx-orb" style="color:' + cols[2] + ';width:16px;height:16px;left:50%;bottom:14%;animation-delay:-1s"></i>' +
        '<div class="lx-hero-in"><div><div class="lx-title">LUDO<span>ARENA</span></div>' +
        '<div class="lx-sub">Roll. Race. Capture. Rule the board.</div></div>' +
        '<div class="lx-die" style="' + dieVars("#f59e0b") + '">' + cubeHTML(true) + '</div></div></div>';

      var brBan = (ldBr && nextBracketMatch(ldBr)) ? '<div class="lx-resume ag-glass lx-enter"><div class="lx-res-info"><div class="lx-res-t">🏆 Active 4P Ludo Cup</div><div class="lx-res-s">Next: ' + esc(bracketMatchLabel(nextBracketMatch(ldBr))) + '</div></div><button type="button" class="lx-res-go" data-ld="tr_open">Open</button><button type="button" class="lx-res-x" data-ld="tr_clear" aria-label="Clear bracket">✕</button></div>' : '';
      h += rejoinBannerHTML("ld", "ludo") + brBan + ldResumeHTML();
      h += profileHTML();
      h += '<div class="ag-glass lx-card lx-enter" style="animation-delay:.08s">';
      h += '<div class="lx-lbl">Game mode</div><div class="lx-g2">' + [
        ["ai", "bot", "vs Bots", "Play solo"], ["local", "users", "Pass & Play", "Same phone"], ["online", "wifi", "Online", "Play or watch"], ["tourn", "trophy", "4P Cup", "Knockout bracket"]
      ].map(function (t) {
        return '<button type="button" data-ld="mode" data-k="' + t[0] + '" class="lx-tile' + (m === t[0] ? " on" : "") + '"><span class="ic">' + ico(t[1]) + '</span><span class="t">' + t[2] + '</span><span class="s">' + t[3] + '</span></button>';
      }).join("") + '</div>';

      h += '<div class="lx-lbl" style="margin-top:12px">Tokens</div><div class="lx-g2">' +
        '<button type="button" data-ld="turbo" data-k="1" class="lx-tile' + (cfg.turbo ? " on" : "") + '"><span class="ic">⚡</span><span class="t">Turbo</span><span class="s">2 tokens · fast</span></button>' +
        '<button type="button" data-ld="turbo" data-k="0" class="lx-tile' + (!cfg.turbo ? " on" : "") + '"><span class="ic">🏁</span><span class="t">Classic</span><span class="s">4 tokens · full</span></button></div>';

      var hasLocBot = m === "local" && cfg.localBots.slice(0, cfg.count).some(Boolean);
      if (m === "ai" || m === "tourn" || hasLocBot || (cfg.showcase && m !== "online")) h += diffHTML();
      if (m !== "tourn" && !(cfg.showcase && m !== "online")) {
        h += '<div class="lx-lbl" style="margin-top:12px">' + (m === "online" ? "Room size" : "Players") + '</div><div class="lx-g3">' +
          [2, 3, 4].map(function (n) {
            return '<button type="button" data-ld="count" data-k="' + n + '" class="lx-tile' + (cfg.count === n ? " on" : "") + '"><span class="t" style="font-size:15px">' + n + 'P</span><span class="dots">' + seatDots(n) + '</span></button>';
          }).join("") + '</div>';
      }
      if (m !== "tourn" && (cfg.count === 4 || (cfg.showcase && m !== "online"))) {
        h += '<div class="lx-lbl" style="margin-top:12px">Match style</div><div class="lx-g2">' +
          '<button type="button" data-ld="teams" data-k="0" class="lx-tile' + (!cfg.teams ? " on" : "") + '"><span class="ic">👤</span><span class="t">Free-for-All</span><span class="s">Every player solo</span></button>' +
          '<button type="button" data-ld="teams" data-k="1" class="lx-tile' + (cfg.teams ? " on" : "") + '"><span class="ic">🤝</span><span class="t">2v2 Teams</span><span class="s">Opposite corners pair</span></button></div>';
      }

      h += '<div class="lx-lbl" style="margin-top:12px">Arcade &amp; house rules' + (m === "online" ? ' · host picks' : '') + '</div><div class="lx-rules-row">' +
        '<button type="button" data-ld="rule" data-k="rush" class="lx-rtog' + (cfg.rush ? " on" : "") + '"><span>⚡ 15T Points Rush</span><small>High score in 15 rounds</small></button>' +
        '<button type="button" data-ld="rule" data-k="capUnlock" class="lx-rtog' + (cfg.capUnlock ? " on" : "") + '"><span>⚔️ Kill to Enter</span><small>1 capture unlocks Home</small></button>' +
        '<button type="button" data-ld="rule" data-k="blockade" class="lx-rtog' + (cfg.blockade ? " on" : "") + '"><span>🧱 Blockades</span><small>2+ pieces form a wall</small></button>' +
        '<button type="button" data-ld="rule" data-k="suddenDeath" class="lx-rtog' + (cfg.suddenDeath ? " on" : "") + '"><span>💀 Sudden Death</span><small>Stars off after Turn 35</small></button>' +
        (m !== "online" ? '<button type="button" data-ld="rule" data-k="crates" class="lx-rtog' + (cfg.crates ? " on" : "") + '"' + (m === "tourn" ? ' style="grid-column:1/-1"' : '') + '><span>🎁 Mystery Crates</span><small>Surprise gift tiles</small></button>' : '') +
        (m !== "online" && m !== "tourn" ? '<button type="button" data-ld="showcase" class="lx-rtog' + (cfg.showcase ? " on" : "") + '"><span>📺 4-Bot Showcase</span><small>' + (cfg.showcase ? "ON · Watch 4 bots @ 2×" : "OFF · Hands-free preview") + '</small></button>' : '') +
        '</div>';

      if (m === "online") {
        h += '<div class="lx-lbl" style="margin-top:12px">Your name</div><input class="lx-in" type="text" maxlength="14" data-ld-myname="1" value="' + esc(cfg.myName) + '" placeholder="Player">';
        h += '<div style="margin-top:12px"><button type="button" class="lx-cta" data-ld="create">' + ico("plus") + 'Create Online Room</button></div>';
        h += '<div style="display:flex;gap:6px;margin-top:10px"><input id="ld-code-in" class="lx-in" style="width:5.4rem;text-align:center;letter-spacing:.18em;font-weight:900" type="text" inputmode="numeric" maxlength="4" placeholder="0000" value="' + esc(cfg.code) + '">' +
          '<button type="button" class="bg-sec" style="flex:1;font-weight:800;border-radius:14px" data-ld="join">' + ico("log-in") + 'Join</button>' +
          '<button type="button" class="lx-watch-btn" data-ld="watch" title="Watch live match as spectator">👁️ Watch</button></div>';
        h += '<div id="ld-net-msg" style="font-size:12px;text-align:center;color:var(--ag-t2);margin-top:8px;min-height:1rem"></div>';
      } else if (cfg.showcase && m !== "tourn") {
        h += '<div style="margin-top:12px;padding:10px 12px;border-radius:14px;background:rgba(168,85,247,.14);border:1.5px solid rgba(192,132,252,.45);font-size:12px;font-weight:700;text-align:center">📺 <b>4-Bot Live Showcase</b> · 4 AI bots battle hands-free at <b>2× speed</b>. Open <b>✨ Arena Studio</b> anytime to preview themes live!</div>';
        h += '<div style="margin-top:12px"><button type="button" class="lx-cta" data-ld="start">' + ico("tv") + 'WATCH 4-BOT SHOWCASE (2×)</button></div>';
      } else {
        var nCntL = m === "tourn" ? 4 : cfg.count, seatsL = m === "tourn" ? [0, 1, 2, 3] : seats, canMixL = m === "tourn" || m === "local";
        h += '<div class="lx-lbl" style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap"><span>' + (m === "tourn" ? '4 Cup Contestants <span class="cp-hint">· tap seat</span>' : 'Seats <span class="cp-hint">· tap piece for colour, shape &amp; avatar</span>') + '</span><span class="cp-mix-row"><button type="button" class="cp-mix" data-ld="mixpieces" title="Give every player a unique piece">🎲 Pieces</button><button type="button" class="cp-mix" data-ld="mixavatars" title="Give every player a unique avatar">🎭 Avatars</button></span></div><div class="lx-g2">';
        for (i = 0; i < nCntL; i++) {
          var seat = seatsL[i], isBotL = m === "tourn" ? !!cfg.bots[i] : (m === "local" ? !!cfg.localBots[i] : (m === "ai" && i > 0));
          var def = isBotL ? ("Bot " + (m === "ai" ? i : (i + 1))) : (m === "ai" && i === 0 ? "You" : (m === "tourn" && i === 0 ? "You" : seatName(seat)));
          var val = cfg.names[i] && cfg.names[i].indexOf("Bot ") !== 0 && !isColorName(cfg.names[i]) && cfg.names[i] !== "You" ? cfg.names[i] : def;
          cfg.names[i] = val;
          var pPcL0 = cfg.pieces[i] || "", pAvL0 = cfg.avatars[i] || "";
          if (pPcL0 && api.ensurePieceArt) api.ensurePieceArt(pPcL0);
          if (pAvL0 && api.ensureAvatarArt) api.ensureAvatarArt(pAvL0);
          h += '<div class="lx-nr"><button type="button" class="lx-pawn cp-pawn' + (cfg.pick === i ? " sel" : "") + '" data-ld="pick" data-k="' + i + '" aria-label="Change colour, piece &amp; avatar" title="Tap to pick colour, piece &amp; avatar" style="--c:' + cols[seat] + ';--cd:' + shade(cols[seat], -0.35) + '"><canvas class="cp-row-cv" data-col="' + esc(cols[seat]) + '" data-pc="' + esc(pPcL0) + '"></canvas></button>' +
            '<input type="text" maxlength="14" data-ld-name="' + i + '" value="' + esc(val) + '"' + (m === "ai" && i > 0 ? " readonly" : "") + '>' +
            (canMixL
              ? '<button type="button" class="lx-bot-tog' + (isBotL ? " bot" : "") + '" data-ld="' + (m === "tourn" ? "tr_bot" : "loc_bot") + '" data-k="' + i + '" data-role-bot="' + (isBotL ? 1 : 0) + '" data-av-i="' + i + '" data-av-me="' + (i === 0 ? 1 : 0) + '" data-av-n="' + esc(val) + '" data-av-id="' + esc(pAvL0) + '" title="' + (isBotL ? "Bot seat — tap for Human" : "Human seat — tap for Bot") + '" aria-label="' + (isBotL ? "Bot seat" : "Human seat") + '">' + api.seatRoleHTML(isBotL, val, i, i === 0, pAvL0) + '</button>'
              : '<button type="button" class="lx-bot-tog' + (isBotL && !pAvL0 ? " bot" : "") + '" data-ld="pick" data-k="' + i + '" data-role-bot="' + (isBotL ? 1 : 0) + '" data-av-i="' + i + '" data-av-me="' + (i === 0 ? 1 : 0) + '" data-av-n="' + esc(val) + '" data-av-id="' + esc(pAvL0) + '" title="Tap to pick avatar (' + esc(avatarLabelOf(pAvL0)) + ')" aria-label="Pick avatar">' + api.seatRoleHTML(isBotL, val, i, i === 0, pAvL0) + '</button>') + '</div>';
        }
        h += '</div>';
        if (cfg.pick != null && cfg.pick < nCntL) {
          var tk = [], j; for (j = 0; j < nCntL; j++) if (j !== cfg.pick) tk.push(cols[seatsL[j]]);
          h += colorPickerHTML("ld", cols[seatsL[cfg.pick]], tk, esc(cfg.names[cfg.pick] || "Player"), getPalette(), !!cfg.moreShades, cfg.pieces[cfg.pick] || "", cfg.avatars[cfg.pick] || "", cfg.avCat || "all");
        }
        h += '<div style="margin-top:14px"><button type="button" class="lx-cta" data-ld="start">' + ico(m === "tourn" ? "trophy" : "play") + (m === "tourn" ? 'BUILD 4P BRACKET' : 'START GAME') + '</button></div>';
      }
      h += '</div></div>';
      host.innerHTML = h; icons(); paintPiecePickers(host); paintAvatarPickers(host);
    }

    function renderLobby() {
      var d = rm.data, seats = seatMap(d.maxPlayers, true), cols = seatColors(), uids = Object.keys(d.players).sort(function (a, b) { return a === d.hostId ? -1 : b === d.hostId ? 1 : (d.players[a].joinedAt || 0) - (d.players[b].joinedAt || 0); });
      var wa = "https://wa.me/?text=" + encodeURIComponent("Join my ITI CONNECT Ludo match! 🎲\nCode: " + rm.code + "\n" + INVITE_BASE + rm.code + "&game=ludo");
      var h = '<div class="lx lx-gap"><div class="ag-glass lx-card lx-enter" style="text-align:center">';
      var rTags = (d.rush ? " · ⚡15T" : "") + (d.capUnlock ? " · ⚔️Kill" : "") + (d.blockade ? " · 🧱Wall" : "") + (d.suddenDeath ? " · 💀SD" : "");
      h += '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px"><span style="font-size:13px;font-weight:900">🎲 Ludo Room · ' + (d.turbo ? "Turbo" : "Classic") + (d.teams ? " · 🤝 2v2" : "") + rTags + '</span><button type="button" class="lx-ib" data-ld="leave" aria-label="Leave room">' + ico("x") + '</button></div>';
      h += '<div class="lx-lbl" style="text-align:center">Room code</div><div class="lx-code">' + String(rm.code).split("").map(function (ch, i) { return '<span class="lx-dg" style="animation-delay:' + (i * 0.08) + 's">' + esc(ch) + '</span>'; }).join("") + '</div>';
      h += '<div class="lx-g2" style="margin:12px 0"><button type="button" class="bg-sec" style="border-radius:14px" data-ld="copy">' + ico("copy") + '<span class="lx-t">Copy Code</span></button>' +
        '<a class="bg-sec" style="text-decoration:none;border-radius:14px" target="_blank" rel="noopener" href="' + wa + '">' + ico("send") + 'WhatsApp</a></div>';
      h += '<div style="display:flex;flex-direction:column;gap:8px;text-align:left">';
      var mySeatL = -1;
      for (var i = 0; i < d.maxPlayers; i++) {
        var u = uids[i], seat = seats[i], pPcLd = (u && d.players[u] && d.players[u].piece) || "", pAvLd = (u && d.players[u] && d.players[u].avatar) || "";
        if (pPcLd && api.ensurePieceArt) api.ensurePieceArt(pPcLd);
        if (pAvLd && api.ensureAvatarArt) api.ensureAvatarArt(pAvLd);
        if (u && u === rm.uid) mySeatL = seat;
        var nmLd = (u && d.players[u] && d.players[u].name) || "Player";
        h += '<div class="lx-slot' + (u === rm.uid ? " me" : "") + '"><span class="lx-pawn" style="--c:' + cols[seat] + ';--cd:' + shade(cols[seat], -0.35) + ';display:grid;place-items:center">' +
          (u ? '<canvas class="cp-row-cv" data-col="' + esc(cols[seat]) + '" data-pc="' + esc(pPcLd) + '"></canvas>' : '') + '</span>' +
          (u ? '<span class="cp-lob-av" data-role-bot="0" data-av-i="' + i + '" data-av-me="' + (u === rm.uid ? 1 : 0) + '" data-av-n="' + esc(nmLd) + '" data-av-id="' + esc(pAvLd) + '">' + api.seatRoleHTML(false, nmLd, i, u === rm.uid, pAvLd) + '</span>' : '') +
          '<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
          (u ? esc(nmLd) + (u === rm.uid ? " (You)" : "") : '<span style="color:var(--ag-t2);font-weight:700">Waiting for friend <span class="lx-wait"><i></i><i></i><i></i></span></span>') + '</span>' +
          (u && u === rm.uid && !rm.spectator ? '<button type="button" class="cp-lob-btn' + (cfg.lobPick ? " on" : "") + '" data-ld="lobpick">♟️ ' + esc(pPcLd ? pieceLabelOf(pPcLd) : "Piece") + '</button><button type="button" class="cp-lob-btn' + (cfg.lobAvPick ? " on" : "") + '" data-ld="lobavpick">🎭 ' + esc(pAvLd ? avatarLabelOf(pAvLd) : "Avatar") + '</button>' : '') + '</div>';
      }
      h += '</div>';
      if (cfg.lobPick && mySeatL >= 0 && !rm.spectator) {
        var myPcLd = (d.players[rm.uid] && d.players[rm.uid].piece) || "";
        h += '<div class="cp-wrap" style="text-align:left;margin-top:8px">' + piecePickerInnerHTML("ld", myPcLd, cols[mySeatL], true) + '</div>';
      }
      if (cfg.lobAvPick && mySeatL >= 0 && !rm.spectator) {
        var myAvLd = (d.players[rm.uid] && d.players[rm.uid].avatar) || "";
        h += '<div class="cp-wrap" style="text-align:left;margin-top:8px">' + avatarPickerInnerHTML("ld", myAvLd, true, cfg.avCat || "all") + '</div>';
      }
      h += '<div style="margin-top:14px">';
      if (rm.isHost) h += '<button type="button" class="lx-cta" data-ld="onstart"' + (uids.length < 2 ? " disabled" : "") + '>' + ico("play") + 'START MATCH (' + uids.length + '/' + d.maxPlayers + ')</button>';
      else h += '<div style="font-size:12px;font-weight:700;color:var(--ag-t2)">' + (rm.spectator ? "👁️ Watching lobby · match starts soon" : "Waiting for host to start") + ' <span class="lx-wait"><i></i><i></i><i></i></span></div>';
      h += '</div></div></div>';
      host.innerHTML = h; icons(); paintPiecePickers(host); paintAvatarPickers(host);
    }

    function dieBlock(idx) {
      var pl = st.players[idx];
      return '<div class="lx-dwrap lx-well' + (idx === st.turn ? "" : " idle") + '" id="ld-dw-' + idx + '" style="' + dieVars(pl.color) + '">' +
        '<button type="button" id="ld-die-' + idx + '" class="lx-die" data-ld="roll" aria-label="Roll dice for ' + esc(pl.name) + '" disabled>' + cubeHTML(false, idx) + '</button></div>';
    }
    function ldCard(seat) {
      var idx = -1, i;
      for (i = 0; i < st.players.length; i++) if (st.players[i].seat === seat) idx = i;
      if (idx < 0) return '<div></div>';
      var pl = st.players[idx], dots = "", k;
      for (k = 0; k < pl.tokens.length; k++) dots += '<i class="lx-tk' + (pl.tokens[k] === 56 ? " done" : "") + '"></i>';
      var isMe = idx === ldHumanIdx(), local = ldIsLocal();
      return '<div id="ld-chip-' + idx + '" data-i="' + idx + '" class="lx-pc lx-emb' + (idx === st.turn ? " turn" : "") + (local && pl.pilot ? " is-pilot" : "") + '" style="--c:' + pl.color + ';--cd:' + shade(pl.color, -0.4) + '">' +
        '<div class="lx-avw"><div class="lx-av" data-av-i="' + idx + '" data-av-me="' + (isMe ? 1 : 0) + '" data-av-bot="' + (pl.bot ? 1 : 0) + '" data-av-n="' + esc(pl.name) + '" data-av-id="' + esc(pl.avatar || "") + '">' + api.avatarHTML(pl.name, idx, isMe, !!pl.bot, pl.avatar || "") + '</div>' +
        '<div class="lx-nm">' + esc(pl.name) + '<span class="lx-lead" style="display:none">👑</span></div></div>' +
        '<div class="lx-mid"><div class="lx-tks">' + dots + '</div>' + (st.rush ? '<span class="lx-pts">⭐ ' + (pl.pts || 0) + '</span>' : '') + (st.teams ? '<span class="lx-tbadge">🤝 Team ' + (pl.team === 0 ? "A" : "B") + '</span>' : '') + '</div>' +
        dieBlock(idx) + '<span class="lx-tbar" aria-hidden="true"><i></i></span></div>';
    }
    function ldCell(seat, top) {
      var idx = -1, i;
      for (i = 0; i < st.players.length; i++) if (st.players[i].seat === seat) idx = i;
      if (idx < 0) return '<div></div>';
      var ft = '<div id="ld-pfoot-' + idx + '" class="lx-pfoot empty"></div>';
      return '<div class="lx-cell lx-ecell' + (top ? ' lx-tcell' : '') + '">' + (top ? ft + ldCard(seat) : ldCard(seat) + ft) + '</div>';
    }
    function renderGame() {
      perDie = true;   /* screenshot-accurate compact layout: every player's 3D dice lives inside their glossy corner card */
      var cur = st.players[st.turn], h = '<div class="lx lx-gap lx-pdl' + (st.players.length <= 2 ? " lx-few" : "") + '" style="gap:3px">';
      h += '<div class="lx-top lx-enter"><button type="button" class="lx-ib" data-ld="quit" aria-label="Quit game">' + ico("x") + '</button>' +
        (rm ? '' : '<button type="button" class="lx-ib lx-pause-btn" data-ld="pause" aria-label="Pause match" title="Pause">' + ico("pause") + '</button>') +
        '<div id="ld-msg" class="lx-msg">' + esc(st.msg) + '</div>' +
        (rm ? '<span id="ld-spec-badge" class="lx-spec-pill" style="display:none"></span>' : '') + (st.showcase ? '<span class="lx-show-pill">📺 LIVE 2×</span>' : '') + (st.tournKey ? '<span class="lx-mbadge">' + bracketMatchLabel(st.tournKey) + '</span>' : '') + '<span id="ld-mode-badge" class="lx-mbadge" style="display:none"></span>' +
        '<button type="button" class="lx-ib" data-ld="rules" aria-label="Rules" title="How to Play">' + ico("help-circle") + '</button>' +
        '<button type="button" class="lx-ib studio" data-ld="studio" aria-label="Arena Studio" title="Live Theme &amp; Piece Studio">' + ico("sparkles") + '</button>' +
        fsBtnHTML() +
        ((rm && rm.spectator) || st.showcase || (!rm && !st.players.some(function (pp) { return !pp.bot; })) ? "" : autoPillHTML("ld", "ld-auto-btn", ldIsLocal())) + '</div>';
      var rq0 = ldRotQ();
      h += '<div class="lx-row lx-rt lx-enter" style="animation-delay:.04s">' + ldCell((0 - rq0 + 4) % 4, true) + ldCell((1 - rq0 + 4) % 4, true) + '</div>';
      h += '<div class="lx-bw lx-enter" style="animation-delay:.08s"><canvas id="ld-canvas" class="lx-cv"></canvas><div id="ld-toast" class="lx-toast"></div></div>';
      h += '<div class="lx-row lx-rb lx-enter" style="animation-delay:.12s">' + ldCell((3 - rq0 + 4) % 4) + ldCell((2 - rq0 + 4) % 4) + '</div>';
      h += raceHTML();
      h += '</div>';
      host.innerHTML = h; icons();
      cv = q("#ld-canvas", host); ctx = cv.getContext("2d");
      q(".lx-bw", host).addEventListener("click", handleBoardTap);
      if (!off) { off = document.createElement("canvas"); offCtx = off.getContext("2d"); }
      offKey = ""; dieRots = {}; lastTurnShown = -1;
      st.players.forEach(function (p, i) { setCube(p.lastDice || 1, false, 0, i); });
      if (st.paused) { var pw0 = q(".lx-bw", host); if (pw0 && !pw0.querySelector(".lx-paused")) pw0.insertAdjacentHTML("beforeend", pauseOverlayHTML("ld")); var pb0 = q("[data-ld='pause']", host); if (pb0) { pb0.classList.add("on"); pb0.innerHTML = ico("play"); icons(); } }
      window.requestAnimationFrame(function () { resizeBoard(); updateHUD(); maybeBot(); kickLoop(); });
    }

    function confettiHTML(n) {
      var h = "", i, cols = seatColors().concat(["#ffffff", "#fde047"]);
      for (i = 0; i < n; i++) {
        h += '<i class="lx-cf" style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';--x:' + Math.round(Math.random() * 90 - 45) + 'px;--t:' + (2.6 + Math.random() * 2).toFixed(2) + 's;--d:' + (Math.random() * 2.2).toFixed(2) + 's"></i>';
      }
      return h;
    }

    function renderResult() {
      ldNudge(-1); ldTimer.stop(); clearTimeout(ldPilotT); ldCamReset();
      var winTeam = st.teams ? (st.winTeam != null ? st.winTeam : (st.winner ? st.winner.team : null)) : null;
      var ranked = finRank(st, function (a, b) {
        if (st.teams && winTeam != null) {
          var wa = a.team === winTeam ? 1 : 0, wb = b.team === winTeam ? 1 : 0;
          if (wb !== wa) return wb - wa;
        }
        if (st.rush) {
          var pa = a.pts || 0, pb = b.pts || 0;
          if (pb !== pa) return pb - pa;
        }
        var da = a.tokens.filter(function (v) { return v === 56; }).length;
        var db = b.tokens.filter(function (v) { return v === 56; }).length;
        if (db !== da) return db - da;
        var sa = a.tokens.reduce(function (acc, v) { return acc + stepProg(v); }, 0);
        var sb = b.tokens.reduce(function (acc, v) { return acc + stepProg(v); }, 0);
        return sb - sa;
      });
      if (st.teams && winTeam == null && ranked[0]) winTeam = ranked[0].team;
      var isCupChamp = false;
      if (st.tournKey && ldBr && !st._brDone && ranked[0] && ranked[0].bid != null) {
        st._brDone = 1;
        var winBid = ranked[0].bid, mk = st.tournKey;
        if (mk === "sf1") { ldBr.sf1.win = winBid; ldBr.fin.a = winBid; }
        else if (mk === "sf2") { ldBr.sf2.win = winBid; ldBr.fin.b = winBid; }
        else if (mk === "fin") {
          ldBr.fin.win = winBid; ldBr.champ = winBid; isCupChamp = true;
          if (!ldBr.players[winBid].bot) recordWeeklyLb("ludo", true, 100, ldBr.players[winBid].name);
        }
        ldBr.updatedAt = Date.now();
        saveJsonLS(LD_BR_KEY, ldBr);
      } else if (st.tournKey === "fin" && ldBr && ldBr.champ >= 0) {
        isCupChamp = true;
      }
      var medals = ["🥇", "🥈", "🥉", "4️⃣"];
      var h = '<div class="lx"><div class="lx-res lx-enter" style="--wc:' + ranked[0].color + '">' + confettiHTML(40);
      var winLabel = st.teams ? ("TEAM " + (winTeam === 0 ? "A" : "B") + " WINS!") : esc(ranked[0].name);
      var winSub = st.teams ? st.players.filter(function (p) { return p.team === winTeam; }).map(function (p) { return esc(p.name); }).join(" & ") : "";
      h += '<div class="lx-trophy">🏆</div><div class="lx-wt">' + (isCupChamp ? "CUP CHAMPION" : (st.tournKey ? bracketMatchLabel(st.tournKey) : (st.teams ? "2v2 CHAMPIONS" : "WINNER"))) + '</div><div class="lx-wn">' + winLabel + '</div>' + (winSub ? '<div style="font-size:12.5px;font-weight:800;color:#fde68a;margin:-8px 0 12px">🤝 ' + winSub + '</div>' : '');
      h += podiumHTML(ranked, function (pl) {
        if (st.rush) return "⭐ " + (pl.pts || 0) + " pts";
        var done = pl.tokens.filter(function (v) { return v === 56; }).length;
        return done + "/" + pl.tokens.length + " Home";
      });
      h += resultExtras(ranked);
      if (rm && rm.isHost) {
        if (rm.rematchTurbo == null) rm.rematchTurbo = !!(rm.data && rm.data.turbo);
        if (rm.rematchTeams == null) rm.rematchTeams = !!(st.teams);
        var can2v2 = st.players.length === 4;
        h += '<div class="lx-rm-box"><div class="lx-rm-lbl">Rematch options</div><div class="lx-rm-row">' +
          '<button type="button" class="lx-rm-pill' + (rm.rematchTurbo ? " on" : "") + '" data-ld="rmturbo" data-k="1">⚡ Turbo (2)</button>' +
          '<button type="button" class="lx-rm-pill' + (!rm.rematchTurbo ? " on" : "") + '" data-ld="rmturbo" data-k="0">👑 Classic (4)</button>' +
          (can2v2 ? '<button type="button" class="lx-rm-pill' + (rm.rematchTeams ? " on" : "") + '" data-ld="rmteams" data-k="' + (rm.rematchTeams ? "0" : "1") + '">🤝 2v2: ' + (rm.rematchTeams ? "ON" : "OFF") + '</button>' : '') +
          '</div></div>';
      } else if (rm && !rm.isHost) h += '<div style="font-size:11.5px;opacity:.75;margin-top:10px">Waiting if host starts a rematch…</div>';
      h += '<div class="lx-g2" style="margin-top:14px">' +
        (rm ? (rm.isHost ? '<button type="button" class="lx-cta" data-ld="onrematch">' + ico("rotate-ccw") + 'Rematch</button><button type="button" class="bg-sec" style="border-radius:16px;color:#fff;background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.25)" data-ld="leave">' + ico("log-out") + 'Leave</button>'
                         : '<button type="button" class="lx-cta" style="grid-column:span 2" data-ld="leave">' + ico("log-out") + 'Leave Room</button>') :
          (st.tournKey ? '<button type="button" class="lx-cta" data-ld="tr_open">' + ico("trophy") + (isCupChamp ? 'View Bracket' : 'Next Round') + '</button><button type="button" class="bg-sec" style="border-radius:16px;color:#fff;background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.25)" data-ld="tr_exit">' + ico("sliders-horizontal") + 'Setup</button>'
                       : '<button type="button" class="lx-cta" data-ld="start">' + ico("rotate-ccw") + 'Rematch</button><button type="button" class="bg-sec" style="border-radius:16px;color:#fff;background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.25)" data-ld="setup">' + ico("sliders-horizontal") + 'Setup</button>')) +
        '</div></div></div>';
      host.innerHTML = h; icons();
      paintPodiumTokens(host);
    }

    function renderBracket() {
      host.innerHTML = bracketHTML("ld", "Ludo Arena", ldBr); icons();
    }
    function render() {
      if (!host) return;
      setPlaying(view === "game" && !!st, ldExitToSetup);
      if (view !== "game") { if (raf) { window.cancelAnimationFrame(raf); raf = 0; } }
      if (view === "lobby" && rm) renderLobby();
      else if (view === "bracket" && ldBr) renderBracket();
      else if (view === "game" && st) renderGame();
      else if (view === "result" && st) renderResult();
      else { view = "setup"; renderSetup(); }
    }

    /* shared 3D dice kit (Snakes & Ladders reuses Ludo's cube + skins) */
    api.diceKit = {
      css: lxCss,
      vars: dieVars,
      cube: function (id) { return cubeHTML(false, 0).replace('id="ld-cube-0"', 'id="' + id + '"'); },
      set: function (cube, rot, v, anim, ms) {
        if (!cube || !rot) return;
        var t = FACE_ROT[v] || FACE_ROT[1], nx, ny;
        if (anim && !REDUCE) {
          nx = Math.ceil(rot.x / 360) * 360 + 360 * (1 + Math.floor(Math.random() * 2)) + t[0];
          ny = Math.ceil(rot.y / 360) * 360 + 360 * (2 + Math.floor(Math.random() * 2)) + t[1];
          cube.style.transition = "transform " + ms + "ms cubic-bezier(.12,.75,.2,1)";
        } else {
          nx = Math.round(rot.x / 360) * 360 + t[0]; ny = Math.round(rot.y / 360) * 360 + t[1];
          cube.style.transition = "none";
        }
        rot.x = nx; rot.y = ny;
        cube.style.transform = "rotateX(" + nx + "deg) rotateY(" + ny + "deg)";
      },
      roll: function (die, dw, cube, rot, v, ms) {
        if (!die || !dw) return;
        api.diceKit.set(cube, rot, v, true, ms);
        die.style.setProperty("--jd", ms + "ms"); dw.style.setProperty("--jd", ms + "ms");
        die.classList.remove("jump", "land"); dw.classList.remove("rolling"); void die.offsetWidth;
        die.classList.add("jump"); dw.classList.add("rolling");
        clearTimeout(die._rollT);
        die._rollT = setTimeout(function () { die.classList.remove("jump"); dw.classList.remove("rolling"); }, ms + 60);
      }
    };

    registerGame("ludo", {
      mount: function (el) {
        host = el; lxCss(); bindKeys(); try { var dsv = localStorage.getItem("iti_ld_diff"); if (dsv === "easy" || dsv === "normal" || dsv === "hard" || dsv === "insane") cfg.diff = dsv; } catch (e) { }
        host.addEventListener("click", function (e) {   /* tap anywhere on the active player's card to roll */
          var cd = e.target.closest && e.target.closest(".lx-pc.turn");
          if (cd && host.contains(cd) && !e.target.closest("[data-ld]")) { var dd = cd.querySelector(".lx-die"); if (dd && !dd.disabled) dd.click(); }
        });
        host.addEventListener("click", function (e) {
          var b = e.target.closest && e.target.closest("[data-ld]");
          if (!b || !host.contains(b)) return;
          var a = b.getAttribute("data-ld"), k = b.getAttribute("data-k");
          if (a === "mode") {
            cfg.mode = k;
            if (k === "ai") cfg.names = ["You", "Bot 1", "Bot 2", "Bot 3"];
            else if (k === "local") cfg.names = [0, 1, 2, 3].map(seatName);
            playSfx("click"); renderSetup();
          } else if (a === "turbo") { cfg.turbo = k === "1"; playSfx("click"); renderSetup(); }
          else if (a === "diff") { cfg.diff = k; try { localStorage.setItem("iti_ld_diff", k); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "count") { cfg.count = +k; playSfx("click"); renderSetup(); }
          else if (a === "pick") { cfg.pick = cfg.pick === +k ? null : +k; playSfx("click"); renderSetup(); }
          else if (a === "qcolor" && cfg.pick != null) {
            var qi = +b.getAttribute("data-qi"), effC0 = cfg.mode === "tourn" ? 4 : cfg.count, sm0 = cfg.mode === "tourn" ? [0, 1, 2, 3] : seatMap(cfg.count);
            if (cfg.mode !== "tourn" && cfg.pick === 0 && qi >= 0 && qi < 4) {
              var oldCustom = cfg.custom || {}, oldSm0 = seatMap(cfg.count), preserved = {}, pIdx0;
              for (pIdx0 = 1; pIdx0 < cfg.count; pIdx0++) {
                if (oldCustom[oldSm0[pIdx0]]) preserved[pIdx0] = oldCustom[oldSm0[pIdx0]];
              }
              cfg.seatOff = qi;
              cfg.custom = {};
              var newSm0 = seatMap(cfg.count), palNew = getPalette();
              for (pIdx0 = 1; pIdx0 < cfg.count; pIdx0++) {
                if (preserved[pIdx0] && hex6(preserved[pIdx0]) !== hex6(palNew[newSm0[0]])) {
                  cfg.custom[newSm0[pIdx0]] = preserved[pIdx0];
                }
              }
            } else {
              var ldCl0 = seatColors(), myS0 = sm0[cfg.pick], oldC0 = hex6(ldCl0[myS0]), newC0 = hex6(k), j0;
              for (j0 = 0; j0 < effC0; j0++) {
                if (j0 !== cfg.pick && hex6(ldCl0[sm0[j0]]) === newC0) { cfg.custom[sm0[j0]] = oldC0; break; }
              }
              cfg.custom[myS0] = newC0;
            }
            playSfx("click"); renderSetup();
          }
          else if (a === "color" && cfg.pick != null) {
            var effC1 = cfg.mode === "tourn" ? 4 : cfg.count, sm1 = cfg.mode === "tourn" ? [0, 1, 2, 3] : seatMap(cfg.count), ldCl1 = seatColors(), myS1 = sm1[cfg.pick], oldC1 = hex6(ldCl1[myS1]), newC1 = hex6(k), j1;
            for (j1 = 0; j1 < effC1; j1++) {
              if (j1 !== cfg.pick && hex6(ldCl1[sm1[j1]]) === newC1) { cfg.custom[sm1[j1]] = oldC1; break; }
            }
            cfg.custom[myS1] = newC1; playSfx("click"); renderSetup();
          }
          else if (a === "cpmore") { cfg.moreShades = !cfg.moreShades; playSfx("click"); renderSetup(); }
          else if (a === "colorreset" && cfg.pick != null) {
            if (cfg.mode !== "tourn" && cfg.pick === 0) cfg.seatOff = 0;
            var smR = cfg.mode === "tourn" ? [0, 1, 2, 3] : seatMap(cfg.count);
            delete cfg.custom[smR[cfg.pick]]; delete cfg.pieces[cfg.pick]; delete cfg.avatars[cfg.pick];
            saveSeatPieces(LD_PC_KEY, cfg.pieces); saveSeatPieces(LD_AV_KEY, cfg.avatars);
            playSfx("click"); renderSetup();
          }
          else if (a === "piece" && cfg.pick != null) {
            if (k) { cfg.pieces[cfg.pick] = k; if (api.ensurePieceArt) api.ensurePieceArt(k); } else delete cfg.pieces[cfg.pick];
            saveSeatPieces(LD_PC_KEY, cfg.pieces);
            playSfx("click"); renderSetup();
          }
          else if (a === "avatar" && cfg.pick != null) {
            if (k) { cfg.avatars[cfg.pick] = k; if (api.ensureAvatarArt) api.ensureAvatarArt(k); } else delete cfg.avatars[cfg.pick];
            saveSeatPieces(LD_AV_KEY, cfg.avatars);
            playSfx("click"); renderSetup();
          }
          else if (a === "avcat") { cfg.avCat = k || "all"; playSfx("tab"); renderSetup(); }
          else if (a === "mixpieces") {
            cfg.pieces = mixUniquePieces(cfg.mode === "tourn" ? 4 : cfg.count);
            saveSeatPieces(LD_PC_KEY, cfg.pieces);
            playSfx("preset"); vibrate("tap"); renderSetup();
          }
          else if (a === "mixavatars") {
            cfg.avatars = mixUniqueAvatars(cfg.mode === "tourn" ? 4 : cfg.count);
            saveSeatPieces(LD_AV_KEY, cfg.avatars);
            playSfx("preset"); vibrate("tap"); renderSetup();
          }
          else if (a === "lobpick" && rm && !rm.spectator) { cfg.lobPick = !cfg.lobPick; if (cfg.lobPick) cfg.lobAvPick = false; playSfx("click"); renderLobby(); }
          else if (a === "lobavpick" && rm && !rm.spectator) { cfg.lobAvPick = !cfg.lobAvPick; if (cfg.lobAvPick) cfg.lobPick = false; playSfx("click"); renderLobby(); }
          else if (a === "lobavcat" && rm && !rm.spectator) { cfg.avCat = k || "all"; playSfx("tab"); renderLobby(); }
          else if (a === "lobpiece" && rm && !rm.spectator) {
            cfg.myPiece = k || ""; lsSet("iti_ag_mypiece_v1", cfg.myPiece);
            if (cfg.myPiece && api.ensurePieceArt) api.ensurePieceArt(cfg.myPiece);
            cfg.lobPick = false; playSfx("click");
            var puL = {}; puL["players." + rm.uid + ".piece"] = cfg.myPiece;
            rm.F.updateDoc(rm.ref, puL).catch(function () { });
            renderLobby();
          }
          else if (a === "lobavatar" && rm && !rm.spectator) {
            cfg.myAvatar = k || ""; lsSet("iti_ag_myavatar_v1", cfg.myAvatar);
            if (cfg.myAvatar && api.ensureAvatarArt) api.ensureAvatarArt(cfg.myAvatar);
            cfg.lobAvPick = false; playSfx("click");
            var auL = {}; auL["players." + rm.uid + ".avatar"] = cfg.myAvatar || (api.getAvatar ? api.getAvatar() : "");
            rm.F.updateDoc(rm.ref, auL).catch(function () { });
            renderLobby();
          }
          else if (a === "start") { playSfx("click"); startOfflineMatch(); }
          else if (a === "create") { playSfx("click"); createOnlineRoom(); }
          else if (a === "join") { playSfx("click"); joinOnlineRoom((q("#ld-code-in", host) || {}).value, false); }
          else if (a === "watch") { playSfx("click"); joinOnlineRoom((q("#ld-code-in", host) || {}).value, true); }
          else if (a === "lb") { api.showLeaderboard("ludo"); }
          else if (a === "showcase") { cfg.showcase = !cfg.showcase; playSfx("click"); renderSetup(); }
          else if (a === "loc_bot") { var lbi = +k; cfg.localBots[lbi] = !cfg.localBots[lbi]; playSfx("click"); renderSetup(); }
          else if (a === "tr_bot") { var bi = +k; cfg.bots[bi] = !cfg.bots[bi]; playSfx("click"); renderSetup(); }
          else if (a === "tr_open" && ldBr) { playSfx("click"); view = "bracket"; render(); }
          else if (a === "tr_play") { playSfx("click"); startLdBracketMatch(); }
          else if (a === "tr_sim" && ldBr) {
            var smkL = nextBracketMatch(ldBr), smL = smkL && ldBr[smkL];
            if (smL && ldBr.players[smL.a] && ldBr.players[smL.b]) {
              var wBL = Math.random() < 0.5 ? smL.a : smL.b;
              smL.win = wBL;
              if (smkL === "sf1") ldBr.fin.a = wBL;
              else if (smkL === "sf2") ldBr.fin.b = wBL;
              else if (smkL === "fin") ldBr.champ = wBL;
              ldBr.updatedAt = Date.now(); saveJsonLS(LD_BR_KEY, ldBr);
              playSfx("home"); renderBracket();
            }
          }
          else if (a === "tr_new") { ldBr = null; saveJsonLS(LD_BR_KEY, null); showcaseSpeedOff(); st = null; cfg.mode = "tourn"; playSfx("click"); view = "setup"; render(); }
          else if (a === "tr_clear") { ldBr = null; saveJsonLS(LD_BR_KEY, null); playSfx("click"); renderSetup(); }
          else if (a === "tr_exit") { showcaseSpeedOff(); st = null; playSfx("click"); view = "setup"; render(); }
          else if (a === "teams") { cfg.teams = k === "1"; playSfx("click"); renderSetup(); }
          else if (a === "rule" && (k === "rush" || k === "capUnlock" || k === "blockade" || k === "suddenDeath" || k === "crates")) { cfg[k] = !cfg[k]; saveLdRules(); playSfx("click"); renderSetup(); }
          else if (a === "onstart") { playSfx("click"); startOnlineMatch(false); }
          else if (a === "onrematch") { playSfx("click"); startOnlineMatch(true); }
          else if (a === "rmturbo" && rm && rm.isHost) { rm.rematchTurbo = k === "1"; playSfx("click"); renderResult(); }
          else if (a === "rmteams" && rm && rm.isHost) { rm.rematchTeams = k === "1"; playSfx("click"); renderResult(); }
          else if (a === "history") { api.showHistory("ludo"); }
          else if (a === "resume") { playSfx("click"); ldResumeMatch(); }
          else if (a === "discard") { ldClearSave(); playSfx("click"); renderSetup(); }
          else if (a === "rejoin") { cfg.mode = "online"; cfg.code = k || ""; playSfx("click"); renderSetup(); joinOnlineRoom(k); }
          else if (a === "dismiss_rejoin") { clearOnlineRoom("ludo"); playSfx("click"); renderSetup(); }
          else if (a === "pause") { playSfx("click"); ldSetPaused(!(st && st.paused)); }
          else if (a === "resume_pause") { playSfx("click"); ldSetPaused(false); }
          else if (a === "quit_now") { playSfx("click"); ldExitToSetup(); }
          else if (a === "nudgepick") { ldResolveNudge(k); }
          else if (a === "qmute") { setPref("mute", !P.mute); if (!P.mute) playSfx("click"); syncQuickTools(host); }
          else if (a === "qspeed") { cycleSpeed(); syncQuickTools(host); }
          else if (a === "copy" && rm) {
            copyText(rm.code); playSfx("click");
            var lab = b.querySelector(".lx-t"); if (lab) { lab.textContent = "Copied!"; setTimeout(function () { lab.textContent = "Copy Code"; }, 1500); }
          }
          else if (a === "leave") { playSfx("click"); leaveOnline(); }
          else if (a === "setup") { playSfx("click"); showcaseSpeedOff(); st = null; view = "setup"; render(); }
          else if (a === "studio") { toggleInGameStudio(); }
          else if (a === "rules") { api.showRules("ludo"); }
          else if (a === "fincont") { playSfx("click"); ldFinContinue(); }
          else if (a === "finend") { playSfx("click"); ldFinEnd(); }
          else if (a === "card") { var cpi = b.getAttribute("data-p"); if (canActNow() && (cpi == null || +cpi === st.turn)) useCard(k); }
          else if (a === "undo") { doUndo(); }
          else if (a === "roll") { rollDice(); }
          else if (a === "emo") { sendEmoji(k); }
          else if (a === "automode") {
            var loc = ldIsLocal(), nxt = autoNext(autoModeNow(loc), loc);
            if (st) { st.afkPilot = false; st.afkCount = 0; }
            setPref("autoMode", nxt); playSfx("click");
            if (st) {
              toast(nxt === "pilot" ? "🤖 PILOT COPILOT ON" : (nxt === "smart" ? "⚡ SMART AUTO" : "✋ AUTO OFF"), nxt === "pilot" ? "#10b981" : (nxt === "smart" ? "#f59e0b" : "#64748b"));
              updateHUD();
              if (!loc && nxt === "pilot" && st.awaitMove && canActNow() && st.validTokens && st.validTokens.length) {
                var bm = bestMove(st.players[st.turn], st.validTokens, st.dice);
                ldFlashAndMove(st.players[st.turn], bm.t, st.dice, "🤖 PILOT");
              }
            }
          } else if (a === "seatpilot") {
            if (!st || !ldIsLocal()) return;
            var spIdx = +k, spPl = st.players[spIdx];
            if (!spPl || spPl.done) return;
            spPl.pilot = !spPl.pilot; playSfx("click"); vibrate("tap");
            toast((spPl.pilot ? "🤖 " : "✋ ") + spPl.name + (spPl.pilot ? " Pilot ON" : " Manual"), spPl.pilot ? "#10b981" : spPl.color);
            updateHUD();
            if (spPl.pilot && spIdx === st.turn && st.awaitMove && canActNow() && st.validTokens && st.validTokens.length) {
              var sbm = bestMove(spPl, st.validTokens, st.dice);
              ldFlashAndMove(spPl, sbm.t, st.dice, "🤖 PILOT");
            }
          } else if (a === "imback") {
            if (st && ldIsLocal()) {
              var curP = st.players[st.turn];
              if (curP) curP.pilot = false;
              playSfx("click"); if (curP) toast("✋ " + curP.name + " manual", curP.color);
              updateHUD();
            } else {
              if (st) { st.afkPilot = false; st.afkCount = 0; }
              if (autoModeNow() === "pilot") setPref("autoMode", "smart");
              playSfx("click"); if (st) { toast("✋ Back in control", "#f59e0b"); updateHUD(); }
            }
          } else if (a === "quit") {
            var now = Date.now();
            if (now - quitT < 2500) {
              var backBrL = !!(st && st.tournKey && ldBr);
              gen++; ldNudge(-1); ldTimer.stop(); clearTimeout(ldPilotT); clearTimeout(diceT); clearTimeout(botT);
              setAgPaused(false);
              if (st && st.showcase) showcaseSpeedOff();
              if (rm) leaveOnline(); else { ldClearSave(); st = null; view = backBrL ? "bracket" : "setup"; render(); }
            } else {
              quitT = now; var keepMsg = st && st.msg, qgL = gen; setMsg("Tap ✕ again to quit");
              setTimeout(function () { if (qgL === gen && st && st.msg === "Tap ✕ again to quit") setMsg(keepMsg || ""); }, 2500);
            }
          }
        });
        host.addEventListener("change", function (e) {
          if (!(e.target.getAttribute && e.target.getAttribute("data-ld-cc")) || cfg.pick == null) return;
          var v = hex6(e.target.value), effC2 = cfg.mode === "tourn" ? 4 : cfg.count, sm = cfg.mode === "tourn" ? [0, 1, 2, 3] : seatMap(cfg.count), cl = seatColors(), myS = sm[cfg.pick], oldC = hex6(cl[myS]), j;
          for (j = 0; j < effC2; j++) if (j !== cfg.pick && hex6(cl[sm[j]]) === v) { cfg.custom[sm[j]] = oldC; break; }
          cfg.custom[myS] = v;
          renderSetup();
        });
        host.addEventListener("input", function (e) {
          var idx = e.target.getAttribute && e.target.getAttribute("data-ld-name");
          if (idx != null) cfg.names[+idx] = e.target.value.slice(0, 14);
          if (e.target.getAttribute && e.target.getAttribute("data-ld-myname")) cfg.myName = e.target.value.slice(0, 14);
          if (e.target.id === "ld-code-in") { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4); cfg.code = e.target.value; }
        });
        api.subscribe(function (_, key) {
          if (key === "autoRotate" && st && view === "game" && perDie && !st.busy && !st.awaitMove && !st.winner) { renderGame(); }
          if (key === "palette" || key === "all") {
            if (key === "palette") cfg.custom = {};
            var cols = seatColors();
            if (st && view === "game") {
              st.players.forEach(function (p) { p.color = cols[p.seat]; });
              paintDie(st.turn);
              updateHUD();
            } else if (view === "setup") {
              renderSetup();
            } else if (view === "lobby" && rm) {
              renderLobby();
            }
          }
          if (key === "mute" || key === "speed" || key === "all") syncQuickTools(host);
          if ((key === "cam" || key === "camPow") && st && view === "game") { if (camModeNow() === "off") { ldCam.hold = null; st._camZoom = false; } kickLoop(); }
          if ((key === "eco" || key === "all") && cv && view === "game") { offKey = ""; resizeBoard(); }
          if (key === "autoMode" || key === "autoMove" || key === "powerCards" || key === "all") {
            syncAutoBtn(q("#ld-auto-btn", host), ldIsLocal());
            if (st && view === "game") updateHUD();
          }
          if (view === "game" && (key === "board" || key === "frameArt" || key === "all")) {
            offKey = ""; resizeBoard();
          } else if (view === "game" && (key === "style" || key === "piece" || key === "palette" || key === "center" || key === "pieceArt" || key === "centerArt" || key === "diceArt" || key === "hints" || key === "theme")) {
            offKey = ""; drawFrame();
          } else if ((view === "setup" || view === "lobby") && (key === "style" || key === "piece" || key === "pieceArt" || key === "palette" || key === "avatar" || key === "all")) {
            paintPiecePickers(host); paintAvatarPickers(host);
          }
        });
        if (!resizeBound) {
          resizeBound = true;
          var rt = 0;
          window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (view === "game" && P.tab === "ludo") resizeBoard(); }, 120); });
          function onResume() { if (document.hidden || !cv || !st || view !== "game" || P.tab !== "ludo") return; offKey = ""; resizeBoard(); kickLoop(); setTimeout(function () { if (document.hidden || !cv || !st || view !== "game" || P.tab !== "ludo") return; offKey = ""; resizeBoard(); kickLoop(); }, 250); }
          document.addEventListener("visibilitychange", onResume);
          window.addEventListener("pageshow", onResume);
          window.addEventListener("focus", onResume);
        }
        render();
      },
      onShow: function () { setPlaying(view === "game" && !!st, ldExitToSetup); if (view === "game" && st) { if (st.showcase && !st.winner) showcaseSpeedOn(); if (st.paused) setAgPaused(true); else { updateHUD(); maybeBot(); } } resizeBoard(); kickLoop(); },
      onHide: function () { ldNudge(-1); ldTimer.stop(); clearTimeout(ldPilotT); clearTimeout(botT); if (st && st.showcase) showcaseSpeedOff(); if (raf) { window.cancelAnimationFrame(raf); raf = 0; } }
    });
  })();

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

/* ================= Arena Studio PRO (merged plugin) ================= */
/*! ITI CONNECT — Arena Studio PRO v3.0 (Drop-in plugin for arena_games.js)
 *  Load right AFTER ./arena_games.js.
 *  Adds: Live Preview Canvas, 13 Presets (incl. Classic Ludo), 11 Textured Boards,
 *  8 Bespoke 3D Pieces, 5 Team Palettes, 6 3D Dice Skins, 5 Trail FX, 3 Center Emblems,
 *  1.5x Speed, Haptics & Mid-Game Quick Studio Drawer.
 */
(function () {
  "use strict";

  var api = window.ArenaGames;
  if (!api || window.ArenaStudio) return;

  var LS_KEY = "iti_as_studio_v1";
  var TAU = Math.PI * 2;
  var shade = api.shade, alpha = api.alpha;

  var CZ_TABS = [
    ["presets", "Presets", "sparkles"],
    ["board",   "Themes",  "layout-grid"],
    ["pieces",  "Pieces",  "crown"],
    ["fx",      "Dice & FX", "dices"],
    ["ctrl",    "Controls", "sliders-horizontal"]
  ];

  var STYLES = [["classic", "Classic Tactile"], ["modern", "Modern Glow"]];

  var PIECES = [
    ["doll",   "Crown Doll"],
    ["pawn",   "Royal Pawn"],
    ["crown",  "King Crown"],
    ["orb",    "Crystal Gem"],
    ["rocket", "Rocket"],
    ["shield", "Knight Crest"],
    ["bolt",   "Volt Star"],
    ["hex",    "Cyber Core"],
    ["lotus",  "Royal Lotus"],
    ["cat",    "Kitty Cat"],
    ["bear",   "Teddy Bear"],
    ["bunny",  "Bunny Hop"],
    ["panda",  "Panda Pal"],
    ["penguin","Penguin"],
    ["duck",   "Ducky"],
    ["ghost",  "Boo Ghost"],
    ["robot",  "Robo Buddy"],
    ["wizard", "Mini Wizard"],
    ["ninja",  "Chibi Ninja"],
    ["dino",   "Dino Roar"],
    ["fox",    "Fox Trot"],
    ["alien",  "Alien Pal"],
    ["dragon", "Baby Dragon"],
    ["ship",   "Pirate Ship"],
    ["slime",  "Jelly Slime"],
    ["hammer", "Thunder Hammer"],
    ["shninja","Shadow Ninja"],
    ["hero",   "Super Hero"],
    ["mummy",  "Pharaoh Mummy"],
    ["candy",  "Sweet Candy"],
    ["seabulb","Sea Bulb"]
  ];

  var PALETTE_IDS = ["storybook", "classic", "neon", "pastel", "royal", "sunset"];
  var PALETTES = {
    storybook: { name: "Storybook",  colors: ["#ef4444", "#3ecf8e", "#fbbf24", "#3b9cf5"] },
    classic: { name: "Classic",    colors: ["#ef4444", "#22c55e", "#facc15", "#38bdf8"] },
    neon:    { name: "Cyber Neon", colors: ["#ff2e93", "#00f59b", "#ffd60a", "#00e5ff"] },
    pastel:  { name: "Candy Pop",  colors: ["#fb7185", "#4ade80", "#fde047", "#60a5fa"] },
    royal:   { name: "Royal Gem",  colors: ["#dc2626", "#059669", "#f59e0b", "#2563eb"] },
    sunset:  { name: "Sunset",     colors: ["#e11d48", "#a855f7", "#f97316", "#06b6d4"] }
  };

  var DICE_SKINS = [
    ["ivory",    "Pearl Ivory",   "#ffffff", "#dbe4ee", "#0f172a"],
    ["obsidian", "Obsidian Gold", "#0f172a", "#1e293b", "#fbbf24"],
    ["neon",     "Cyber Glass",   "#130d2e", "#2e1065", "#22d3ee"],
    ["gold",     "24K Gold",      "#fde68a", "#d97706", "#451a03"],
    ["crystal",  "Frost Ice",     "#e0f2fe", "#7dd3fc", "#0369a1"],
    ["wood",     "Walnut Wood",   "#92400e", "#451a03", "#fef3c7"],
    ["jade",     "Jade Stone",    "#d1fae5", "#34d399", "#064e3b"],
    ["ruby",     "Ruby Glass",    "#fecdd3", "#e11d48", "#ffffff"],
    ["candy",    "Candy Swirl",   "#fdf2f8", "#c084fc", "#6b21a8"],
    ["galaxy",   "Galaxy Night",  "#312e81", "#020617", "#c4b5fd"],
    ["magma",    "Magma Rock",    "#292524", "#0c0a09", "#fb923c"],
    ["meadow",   "Meadow Moss",   "#bef264", "#15803d", "#fffbeb"],
    ["heart",    "Ruby Hearts",   "#ffffff", "#f1f5f9", "#e11d48", "heart"],
    ["tricolour","Tri-Colour",    "#fb923c", "#22c55e", "#1e3a8a", "num"],
    ["sixer",    "Cricket Sixer", "#b91c1c", "#7f1d1d", "#fef3c7", "num"],
    ["cricket",  "Cricket King",  "#1d4ed8", "#047857", "#fde047", "num"],
    ["diya",     "Festive Diya",  "#be185d", "#701a75", "#fde047", "num"],
    ["holi",     "Holi Splash",   "#ec4899", "#06b6d4", "#ffffff", "num"],
    ["dragon",   "Fire Dragon",   "#450a0a", "#1c1917", "#fb923c", "num"],
    ["firework", "Firework",      "#4c1d95", "#0f172a", "#fde047", "num"],
    ["halloween","Spooky Night",  "#18181b", "#09090b", "#facc15", "num"],
    ["football", "Football",      "#f8fafc", "#334155", "#facc15", "num"],
    ["superking","Super King",    "#1d4ed8", "#172554", "#facc15", "king"],
    ["chocolate","Choco Bar",     "#78350f", "#3b1706", "#fde68a", "num"]
  ];
  var DICE_PACK2 = ["heart", "tricolour", "sixer", "cricket", "diya", "holi", "dragon", "firework", "halloween", "football", "superking", "chocolate"];
  var DICE_NUM_IDS = ["tricolour", "sixer", "cricket", "diya", "holi", "dragon", "firework", "halloween", "football", "chocolate"];

  var TRAILS = [
    ["spark",   "Sparks"],
    ["fire",    "Blaze"],
    ["star",    "Stardust"],
    ["rainbow", "Prism"],
    ["hearts",  "Love Pop"],
    ["bubbles", "Bubbles"],
    ["leaves",  "Leaf Drift"],
    ["snow",    "Snowfall"],
    ["confetti","Party Pop"],
    ["embers",  "Embers"],
    ["magic",   "Magic Dust"],
    ["none",    "Clean"]
  ];

  var CENTERS = [
    ["jewel",  "Prism Jewel"],
    ["crown",  "Royal Crown"],
    ["star",   "North Star"],
    ["heart",  "Love Heart"],
    ["flower", "Happy Bloom"],
    ["planet", "Ringed Planet"],
    ["trophy", "Gold Trophy"],
    ["sun",    "Royal Sun"],
    ["island", "Treasure Island"],
    ["pyramid","Pharaoh Pyramid"],
    ["cake",   "Birthday Cake"],
    ["pearl",  "Ocean Pearl"],
    ["none",   "Clean"]
  ];

  var AVATARS = [
    ["auto",      "Letter",    "all"],
    /* Pack 1 — Classic (avatars.png) */
    ["prince",    "Prince",    "classic"],
    ["princess",  "Princess",  "classic"],
    ["cyber",     "Cyber",     "classic"],
    ["wizard",    "Wizard",    "classic"],
    ["knight",    "Knight",    "classic"],
    ["ninja",     "Ninja",     "classic"],
    ["robot",     "Robot",     "classic"],
    ["astro",     "Astro",     "classic"],
    ["lion",      "Lion",      "classic"],
    ["panda",     "Panda",     "classic"],
    ["fox",       "Fox",       "classic"],
    ["dragon",    "Dragon",    "classic"],
    /* Pack 2 — Adventure (avatars_pack2.png) */
    ["elf",       "Elf",       "adv"],
    ["pirate",    "Pirate",    "adv"],
    ["viking",    "Viking",    "adv"],
    ["fairy",     "Fairy",     "adv"],
    ["cowboy",    "Cowboy",    "adv"],
    ["vampire",   "Vampire",   "adv"],
    ["explorer",  "Explorer",  "adv"],
    ["hero",      "Hero",      "adv"],
    ["tiger",     "Tiger",     "adv"],
    ["koala",     "Koala",     "adv"],
    ["unicorn",   "Unicorn",   "adv"],
    ["monkey",    "Monkey",    "adv"],
    /* Pack 3 — Fantasy (avatars_pack3.png) */
    ["samurai",   "Samurai",   "fantasy"],
    ["mermaid",   "Mermaid",   "fantasy"],
    ["scientist", "Scientist", "fantasy"],
    ["witch",     "Witch",     "fantasy"],
    ["chef",      "Chef",      "fantasy"],
    ["detective", "Detective", "fantasy"],
    ["pharaoh",   "Pharaoh",   "fantasy"],
    ["alien",     "Alien",     "fantasy"],
    ["dog",       "Puppy",     "fantasy"],
    ["cat",       "Kitty",     "fantasy"],
    ["owl",       "Owl",       "fantasy"],
    ["frog",      "Frog",      "fantasy"],
    /* Pack 4 — Girls (avatars_pack4.png) */
    ["queen",     "Queen",     "girls"],
    ["festive",   "Desi",      "girls"],
    ["gamer",     "Gamer",     "girls"],
    ["angel",     "Angel",     "girls"],
    ["popstar",   "Pop Star",  "girls"],
    ["archer",    "Archer",    "girls"],
    ["spacegirl", "Space Girl","girls"],
    ["ballerina", "Ballerina", "girls"],
    ["artist",    "Artist",    "girls"],
    ["baker",     "Baker",     "girls"],
    ["heroine",   "Heroine",   "girls"],
    ["bunny",     "Bunny",     "girls"]
  ];
  var AV_PACKS = [
    ["avatars",       ["prince", "princess", "cyber", "wizard", "knight", "ninja", "robot", "astro", "lion", "panda", "fox", "dragon"]],
    ["avatars_pack2", ["elf", "pirate", "viking", "fairy", "cowboy", "vampire", "explorer", "hero", "tiger", "koala", "unicorn", "monkey"]],
    ["avatars_pack3", ["samurai", "mermaid", "scientist", "witch", "chef", "detective", "pharaoh", "alien", "dog", "cat", "owl", "frog"]],
    ["avatars_pack4", ["queen", "festive", "gamer", "angel", "popstar", "archer", "spacegirl", "ballerina", "artist", "baker", "heroine", "bunny"]]
  ];

  var BOARD_IDS = ["auto", "kingdom", "reef", "egypt", "sweet", "pirate", "autumn", "raft", "marble", "diwali", "disco", "jade", "cloud", "steampunk", "classic", "grass", "wood", "felt", "cyber", "ocean", "gold", "sakura", "lava", "aurora", "retro", "jungle", "glacier", "desert", "toxic", "galaxy"];
  var BOARDS = {
    reef:       { name: "Deep Ocean Reef", base: "#082f49", base2: "#0369a1", cellA: "#0c4a6e", cellB: "#075985", track: "#e0f2fe", line: "#38bdf8", frame: "#0284c7", text: "#e0f2fe", accent: "#67e8f9", glow: "#38bdf8", dark: true,  tex: "reef" },
    egypt:      { name: "Pharaoh's Tomb", base: "#a16207", base2: "#713f12", cellA: "#fae6bc", cellB: "#e4c282", track: "#fef3c7", line: "#92400e", frame: "#78350f", text: "#451a03", accent: "#f59e0b", glow: "#fde047", dark: false, tex: "egypt" },
    sweet:      { name: "Candy Kingdom",  base: "#f9a8d4", base2: "#7dd3fc", cellA: "#fff7fb", cellB: "#fce7f3", track: "#ffffff", line: "#f472b6", frame: "#78350f", text: "#831843", accent: "#ec4899", glow: "#f472b6", dark: false, tex: "sweet" },
    marble:     { name: "Marble Luxe",    base: "#f8fafc", base2: "#e2e8f0", cellA: "#ffffff", cellB: "#f1f5f9", track: "#fffbeb", line: "#d97706", frame: "#b45309", text: "#1e293b", accent: "#f59e0b", glow: "#fde68a", dark: false, tex: "marble" },
    pirate:     { name: "Pirate Lagoon",  base: "#0891b2", base2: "#0369a1", cellA: "#cffafe", cellB: "#a5f3fc", track: "#e0f2fe", line: "#0369a1", frame: "#0c4a6e", text: "#0c4a6e", accent: "#f59e0b", glow: "#38bdf8", dark: false, tex: "pirate" },
    raft:       { name: "Tropical Raft",  base: "#06b6d4", base2: "#0284c7", cellA: "#fffdf2", cellB: "#fef3c7", track: "#fffbeb", line: "#475569", frame: "#c2621a", text: "#1e293b", accent: "#fbbf24", glow: "#67e8f9", dark: false, tex: "raft" },
    diwali:     { name: "Diwali Glow",    base: "#170b3b", base2: "#2e1065", cellA: "#31156e", cellB: "#220d52", track: "#fef3c7", line: "#f59e0b", frame: "#b45309", text: "#fef3c7", accent: "#fbbf24", glow: "#fb923c", dark: true,  tex: "diwali" },
    disco:      { name: "Disco Y2K",      base: "#0f0728", base2: "#1e1b4b", cellA: "#27274a", cellB: "#1a1a36", track: "#312e81", line: "#e879f9", frame: "#6366f1", text: "#f5d0fe", accent: "#22d3ee", glow: "#f472b6", dark: true,  tex: "disco" },
    jade:       { name: "Jade Dynasty",   base: "#052e23", base2: "#065f46", cellA: "#0d7a5f", cellB: "#095c47", track: "#d1fae5", line: "#fbbf24", frame: "#78350f", text: "#ecfdf5", accent: "#fbbf24", glow: "#34d399", dark: true,  tex: "jade" },
    cloud:      { name: "Cloud Temple",   base: "#dbeafe", base2: "#eff6ff", cellA: "#ffffff", cellB: "#e0f2fe", track: "#ffffff", line: "#60a5fa", frame: "#3b82f6", text: "#1e3a8a", accent: "#38bdf8", glow: "#bae6fd", dark: false, tex: "cloud" },
    steampunk:  { name: "Steampunk Brass",base: "#1f120b", base2: "#3b2112", cellA: "#4a2c18", cellB: "#381f10", track: "#f5e3c6", line: "#d97706", frame: "#78350f", text: "#fef3c7", accent: "#f59e0b", glow: "#fb923c", dark: true,  tex: "steampunk" },
    autumn:     { name: "Autumn Meadow",  base: "#6b3e1b", base2: "#4a270e", cellA: "#faf0d2", cellB: "#ebdca8", track: "#fdf6e0", line: "#8a5a30", frame: "#5c3114", text: "#3b2210", accent: "#f59e0b", glow: "#4ade80", dark: false, tex: "autumn" },
    kingdom:    { name: "Royal Kingdom",  base: "#7a4a2b", base2: "#5b3520", cellA: "#f8e8c8", cellB: "#f3c77f", track: "#f8e8c8", line: "#8a5a30", frame: "#d9a98a", text: "#3b2210", accent: "#fbbf24", glow: "#c084fc", dark: false, tex: "kingdom" },
    auto_dark:  { name: "Auto",           base: "#0f172a", base2: "#1e293b", cellA: "#1e293b", cellB: "#172033", track: "#334155", line: "#475569", frame: "#0b1220", text: "#e2e8f0", accent: "#fbbf24", glow: "#fbbf24", dark: true,  tex: "grid" },
    auto_light: { name: "Auto",           base: "#f1f5f9", base2: "#e2e8f0", cellA: "#ffffff", cellB: "#e2e8f0", track: "#ffffff", line: "#94a3b8", frame: "#cbd5e1", text: "#1e293b", accent: "#d97706", glow: "#f59e0b", dark: false, tex: "none" },
    classic:    { name: "Classic Ludo",   base: "#fffdf7", base2: "#f3ead8", cellA: "#ffffff", cellB: "#f1f5f9", track: "#ffffff", line: "#334155", frame: "#1e293b", text: "#0f172a", accent: "#dc2626", glow: "#f59e0b", dark: false, tex: "classic" },
    grass:      { name: "Meadow Grass",   base: "#4ade80", base2: "#15803d", cellA: "#bbf7d0", cellB: "#86efac", track: "#f7fee7", line: "#166534", frame: "#14532d", text: "#14532d", accent: "#facc15", glow: "#86efac", dark: false, tex: "grass" },
    wood:       { name: "Royal Wood",     base: "#6b4423", base2: "#8a5a30", cellA: "#e8c99b", cellB: "#c49a6c", track: "#f3dfb8", line: "#4a2c14", frame: "#3b2210", text: "#3b2210", accent: "#f59e0b", glow: "#fbbf24", dark: false, tex: "wood" },
    felt:       { name: "Emerald Felt",   base: "#065f46", base2: "#047857", cellA: "#10795a", cellB: "#0b5d45", track: "#d1fae5", line: "#022c22", frame: "#064e3b", text: "#ecfdf5", accent: "#fbbf24", glow: "#34d399", dark: true,  tex: "felt" },
    cyber:      { name: "Midnight Cyber", base: "#0b0220", base2: "#1e1b4b", cellA: "#1e1b4b", cellB: "#151236", track: "#241b4d", line: "#7c3aed", frame: "#312e81", text: "#e0e7ff", accent: "#22d3ee", glow: "#a78bfa", dark: true,  tex: "grid" },
    ocean:      { name: "Oceanic Abyss",  base: "#0c2a4d", base2: "#0e4a7a", cellA: "#14507d", cellB: "#0f3d63", track: "#e0f2fe", line: "#38bdf8", frame: "#082f49", text: "#e0f2fe", accent: "#38bdf8", glow: "#38bdf8", dark: true,  tex: "waves" },
    gold:       { name: "Maharaja Gold",  base: "#2b123f", base2: "#4c1d57", cellA: "#3b1752", cellB: "#2d1042", track: "#fef3c7", line: "#f59e0b", frame: "#78350f", text: "#fef3c7", accent: "#fbbf24", glow: "#f59e0b", dark: true,  tex: "filigree" },
    sakura:     { name: "Sakura Zen",     base: "#fdf2f8", base2: "#fce7f3", cellA: "#ffffff", cellB: "#fbcfe8", track: "#fff1f2", line: "#f472b6", frame: "#be185d", text: "#831843", accent: "#ec4899", glow: "#f472b6", dark: false, tex: "sakura" },
    lava:       { name: "Lava Forge",     base: "#1c0a0a", base2: "#3b0d0c", cellA: "#2a1215", cellB: "#1f0b0e", track: "#38181b", line: "#f97316", frame: "#7c2d12", text: "#ffedd5", accent: "#fb923c", glow: "#ef4444", dark: true,  tex: "lava" },
    aurora:     { name: "Aurora Sky",     base: "#051923", base2: "#161a42", cellA: "#0f2c3f", cellB: "#172042", track: "#1e293b", line: "#2dd4bf", frame: "#0d9488", text: "#ccfbf1", accent: "#2dd4bf", glow: "#a855f7", dark: true,  tex: "aurora" },
    retro:      { name: "Arcade 8-Bit",   base: "#111827", base2: "#1f2937", cellA: "#18181b", cellB: "#27272a", track: "#f4f4f5", line: "#22c55e", frame: "#16a34a", text: "#bbf7d0", accent: "#4ade80", glow: "#22c55e", dark: true,  tex: "pixel" },
    jungle:     { name: "Jungle Ruins",   base: "#052e16", base2: "#14532d", cellA: "#166534", cellB: "#14532d", track: "#dcfce7", line: "#4ade80", frame: "#064e3b", text: "#dcfce7", accent: "#facc15", glow: "#4ade80", dark: true,  tex: "grass" },
    glacier:    { name: "Glacier Peak",   base: "#e0f2fe", base2: "#bae6fd", cellA: "#f0f9ff", cellB: "#bae6fd", track: "#ffffff", line: "#38bdf8", frame: "#0369a1", text: "#0c4a6e", accent: "#0ea5e9", glow: "#7dd3fc", dark: false, tex: "waves" },
    desert:     { name: "Pharaoh Sands",  base: "#78350f", base2: "#b45309", cellA: "#fde68a", cellB: "#fcd34d", track: "#fffbeb", line: "#92400e", frame: "#451a03", text: "#451a03", accent: "#dc2626", glow: "#fbbf24", dark: false, tex: "filigree" },
    toxic:      { name: "Toxic Swamp",    base: "#1a2e05", base2: "#365314", cellA: "#3f6212", cellB: "#2d4a0e", track: "#ecfccb", line: "#a3e635", frame: "#1a2e05", text: "#ecfccb", accent: "#a3e635", glow: "#bef264", dark: true,  tex: "pixel" },
    galaxy:     { name: "Galaxy Rift",    base: "#020617", base2: "#1e1b4b", cellA: "#1e1b4b", cellB: "#0f172a", track: "#312e81", line: "#818cf8", frame: "#4c1d95", text: "#e0e7ff", accent: "#e879f9", glow: "#a78bfa", dark: true,  tex: "aurora" }
  };

  var PRESETS = [
    { id: "reef",      cat: "storybook", isNew: 1, name: "Deep Ocean Reef", emoji: "🐋", sub: "Living reef fauna · sea bulbs · giant pearl", grad: "linear-gradient(135deg,#082f49,#0284c7,#22d3ee)", set: { style: "modern",  board: "reef",      piece: "seabulb",palette: "classic",   dice: "crystal",  trail: "bubbles", center: "pearl"   } },
    { id: "egypt",     cat: "storybook", isNew: 1, name: "Pharaoh's Tomb",  emoji: "🏺", sub: "Sandstone temple · mummies · gold pyramid", grad: "linear-gradient(135deg,#78350f,#d97706,#fde047)", set: { style: "classic", board: "egypt",     piece: "mummy",  palette: "classic",   dice: "gold",     trail: "embers",  center: "pyramid" } },
    { id: "sweetland", cat: "cute",      isNew: 1, name: "Candy Kingdom",   emoji: "🧁", sub: "Frosted cake yards · candies · lit candle", grad: "linear-gradient(135deg,#ec4899,#a855f7,#38bdf8)", set: { style: "classic", board: "sweet",     piece: "candy",  palette: "pastel",    dice: "candy",    trail: "hearts",  center: "cake"    } },
    { id: "kingdom",   cat: "storybook", name: "Royal Kingdom",  emoji: "👸", sub: "2.5D storybook scroll · crown dolls · wooden gates", grad: "linear-gradient(135deg,#4c1d95,#9333ea,#f59e0b)", set: { style: "classic", board: "kingdom",   piece: "doll",   palette: "storybook", dice: "ivory",    trail: "star",    center: "crown"  } },
    { id: "marble",    cat: "luxury",    isNew: 1, name: "Marble Luxe",     emoji: "🏛️", sub: "White & gold marble · royal pawns",    grad: "linear-gradient(135deg,#cbd5e1,#f59e0b,#78350f)", set: { style: "classic", board: "marble",    piece: "pawn",   palette: "royal",     dice: "gold",     trail: "star",    center: "trophy" } },
    { id: "pirate",    cat: "storybook", isNew: 1, name: "Pirate Lagoon",   emoji: "🏴‍☠️", sub: "Island coves · pirate ships · treasure", grad: "linear-gradient(135deg,#0284c7,#06b6d4,#f59e0b)", set: { style: "classic", board: "pirate",    piece: "ship",   palette: "classic",   dice: "wood",     trail: "bubbles", center: "island" } },
    { id: "raft",      cat: "storybook", isNew: 1, name: "Tropical Raft",   emoji: "🏝️", sub: "Lagoon caustics · wood rafts · pawns",  grad: "linear-gradient(135deg,#0ea5e9,#22d3ee,#f59e0b)", set: { style: "classic", board: "raft",      piece: "pawn",   palette: "classic",   dice: "ivory",    trail: "bubbles", center: "none"   } },
    { id: "diwali",    cat: "luxury",    isNew: 1, name: "Diwali Glow",     emoji: "🪔", sub: "Indigo brass · lotus · warm embers",   grad: "linear-gradient(135deg,#1e1b4b,#b45309,#fbbf24)", set: { style: "modern",  board: "diwali",    piece: "lotus",  palette: "sunset",    dice: "gold",     trail: "embers",  center: "crown"  } },
    { id: "disco",     cat: "neon",      isNew: 1, name: "Disco Y2K",       emoji: "🪩", sub: "Chrome grid · prism lights · gems",    grad: "linear-gradient(135deg,#312e81,#e879f9,#22d3ee)", set: { style: "modern",  board: "disco",     piece: "orb",    palette: "neon",      dice: "neon",     trail: "rainbow", center: "jewel"  } },
    { id: "jadedyn",   cat: "luxury",    isNew: 1, name: "Jade Dynasty",    emoji: "🐉", sub: "Emerald jade · baby dragon · magic",   grad: "linear-gradient(135deg,#022c22,#059669,#f59e0b)", set: { style: "classic", board: "jade",      piece: "dragon", palette: "storybook", dice: "jade",     trail: "magic",   center: "crown"  } },
    { id: "cloud",     cat: "cute",      isNew: 1, name: "Cloud Temple",    emoji: "☁️", sub: "Sky marble · crown dolls · snow",      grad: "linear-gradient(135deg,#38bdf8,#bae6fd,#f0f9ff)", set: { style: "modern",  board: "cloud",     piece: "doll",   palette: "pastel",    dice: "crystal",  trail: "snow",    center: "flower" } },
    { id: "steampunk", cat: "storybook", isNew: 1, name: "Steampunk Brass", emoji: "⚙️", sub: "Mahogany & copper gears · robo",       grad: "linear-gradient(135deg,#1f120b,#92400e,#d97706)", set: { style: "classic", board: "steampunk", piece: "robot",  palette: "royal",     dice: "obsidian", trail: "spark",   center: "star"   } },
    { id: "autumn",    cat: "cute",      isNew: 1, name: "Autumn Meadow",   emoji: "🍁", sub: "Sunlit grass · leaf wreaths · slimes", grad: "linear-gradient(135deg,#15803d,#f97316,#facc15)", set: { style: "classic", board: "autumn",    piece: "slime",  palette: "classic",   dice: "meadow",   trail: "leaves",  center: "none"   } },
    { id: "classic",  name: "Classic Ludo", emoji: "🎲", sub: "Iconic bright board · traditional pawns · ivory dice", grad: "linear-gradient(135deg,#dc2626,#d97706 52%,#15803d)", set: { style: "classic", board: "classic", piece: "pawn",   palette: "classic", dice: "ivory",    trail: "none",    center: "crown" } },
    { id: "cyber",    name: "Cyber Neon",   emoji: "⚡", sub: "Synthwave glow",       grad: "linear-gradient(135deg,#0b0220,#6d28d9,#06b6d4)",   set: { style: "modern",  board: "cyber",   piece: "hex",    palette: "neon",    dice: "neon",     trail: "rainbow", center: "jewel" } },
    { id: "maharaja", name: "Maharaja",     emoji: "👑", sub: "Royal purple & gold",  grad: "linear-gradient(135deg,#2b123f,#b45309,#fbbf24)",   set: { style: "classic", board: "gold",    piece: "crown",  palette: "royal",   dice: "gold",     trail: "star",    center: "crown" } },
    { id: "casino",   name: "VIP Casino",   emoji: "🎰", sub: "Emerald felt & gold",  grad: "linear-gradient(135deg,#022c22,#047857,#d97706)",   set: { style: "classic", board: "felt",    piece: "shield", palette: "royal",   dice: "obsidian", trail: "spark",   center: "crown" } },
    { id: "abyss",    name: "Deep Ocean",   emoji: "🌊", sub: "Tidal waves & ice",    grad: "linear-gradient(135deg,#082f49,#0284c7,#38bdf8)",   set: { style: "modern",  board: "ocean",   piece: "orb",    palette: "classic", dice: "crystal",  trail: "star",    center: "star"  } },
    { id: "arcade",   name: "Retro 8-Bit",  emoji: "👾", sub: "Pixel grid & neon",    grad: "linear-gradient(135deg,#09090b,#15803d,#4ade80)",   set: { style: "modern",  board: "retro",   piece: "bolt",   palette: "neon",    dice: "neon",     trail: "rainbow", center: "star"  } },
    { id: "sakura",   name: "Sakura Zen",   emoji: "🌸", sub: "Blossom & pearl",      grad: "linear-gradient(135deg,#831843,#ec4899,#fbcfe8)",   set: { style: "modern",  board: "sakura",  piece: "lotus",  palette: "pastel",  dice: "crystal",  trail: "star",    center: "star"  } },
    { id: "volcano",  name: "Lava Forge",   emoji: "🔥", sub: "Obsidian & flame",     grad: "linear-gradient(135deg,#1c0a0a,#dc2626,#f97316)",   set: { style: "modern",  board: "lava",    piece: "rocket", palette: "sunset",  dice: "obsidian", trail: "fire",    center: "jewel" } },
    { id: "aurora",   name: "Aurora Sky",   emoji: "🌌", sub: "Northern lights",      grad: "linear-gradient(135deg,#051923,#0d9488,#7c3aed)",   set: { style: "modern",  board: "aurora",  piece: "orb",    palette: "neon",    dice: "crystal",  trail: "rainbow", center: "jewel" } },
    { id: "heritage", name: "Royal Wood",   emoji: "🪵", sub: "Carved classic",       grad: "linear-gradient(135deg,#3b2210,#78350f,#d97706)",   set: { style: "classic", board: "wood",    piece: "pawn",   palette: "classic", dice: "wood",     trail: "spark",   center: "crown" } },
    { id: "knight",   name: "Dark Knight",  emoji: "🛡️", sub: "Forged crest & fire",  grad: "linear-gradient(135deg,#0f172a,#334155,#dc2626)",   set: { style: "classic", board: "lava",    piece: "shield", palette: "royal",   dice: "obsidian", trail: "fire",    center: "crown" } },
    { id: "thunder",  name: "Volt Surge",   emoji: "🌩️", sub: "Gold bolt & storm",    grad: "linear-gradient(135deg,#1e1b4b,#7c3aed,#f59e0b)",   set: { style: "modern",  board: "cyber",   piece: "bolt",   palette: "sunset",  dice: "gold",     trail: "spark",   center: "star"  } },
    { id: "candy",    name: "Candy Rush",   emoji: "🍭", sub: "Pastel pop & prism",   grad: "linear-gradient(135deg,#be185d,#a855f7,#38bdf8)",   set: { style: "modern",  board: "sakura",  piece: "rocket", palette: "pastel",  dice: "ivory",    trail: "rainbow", center: "jewel" } },
    { id: "meadow",   name: "Meadow Picnic", emoji: "🌿", sub: "Grass board · bunny · leaf trail",  grad: "linear-gradient(135deg,#14532d,#22c55e,#bef264)", set: { style: "classic", board: "grass",  piece: "bunny",   palette: "pastel",  dice: "meadow", trail: "leaves",   center: "flower" } },
    { id: "toybox",   name: "Toy Box",       emoji: "🧸", sub: "Teddy pieces · candy dice · hearts", grad: "linear-gradient(135deg,#be185d,#f472b6,#fde68a)", set: { style: "modern",  board: "sakura", piece: "bear",    palette: "pastel",  dice: "candy",  trail: "hearts",   center: "heart" } },
    { id: "ghostpty", name: "Ghost Party",   emoji: "👻", sub: "Boo pieces · galaxy dice · confetti", grad: "linear-gradient(135deg,#1e1b4b,#7c3aed,#22d3ee)", set: { style: "modern",  board: "aurora", piece: "ghost",   palette: "neon",    dice: "galaxy", trail: "confetti", center: "planet" } },
    { id: "pole",     name: "Penguin Pole",  emoji: "🐧", sub: "Penguins · frost dice · snowfall",   grad: "linear-gradient(135deg,#082f49,#38bdf8,#e0f2fe)", set: { style: "modern",  board: "ocean",  piece: "penguin", palette: "classic", dice: "crystal",trail: "snow",     center: "star" } },
    { id: "robolab",  name: "Robo Lab",      emoji: "🤖", sub: "Robo buddies · magma dice · bubbles", grad: "linear-gradient(135deg,#0f172a,#0891b2,#f97316)", set: { style: "modern",  board: "cyber",  piece: "robot",   palette: "sunset",  dice: "magma",  trail: "bubbles",  center: "trophy" } },
    { id: "zen", name: "Zen Garden", emoji: "🎍", sub: "Meadow · lotus · jade dice", grad: "linear-gradient(135deg,#14532d,#34d399,#d1fae5)", set: { style: "modern", board: "grass", piece: "lotus", palette: "pastel", dice: "jade", trail: "leaves", center: "flower" } },
    { id: "moonsakura", name: "Midnight Sakura", emoji: "🌙", sub: "Blossoms · ninja · galaxy dice", grad: "linear-gradient(135deg,#312e81,#ec4899,#fbcfe8)", set: { style: "modern", board: "sakura", piece: "ninja", palette: "pastel", dice: "galaxy", trail: "star", center: "star" } },
    { id: "wizard", name: "Wizard Tower", emoji: "🧙", sub: "Mystic gold · wizard · stardust", grad: "linear-gradient(135deg,#2b123f,#7c3aed,#fbbf24)", set: { style: "modern", board: "gold", piece: "wizard", palette: "royal", dice: "galaxy", trail: "spark", center: "planet" } },
    { id: "dojo", name: "Ninja Dojo", emoji: "🥷", sub: "Timber floor · ninja · obsidian", grad: "linear-gradient(135deg,#3b2210,#7f1d1d,#0f172a)", set: { style: "classic", board: "wood", piece: "ninja", palette: "royal", dice: "obsidian", trail: "spark", center: "star" } },
    { id: "bamboo", name: "Panda Bamboo", emoji: "🐼", sub: "Grass · panda · jade · leaves", grad: "linear-gradient(135deg,#14532d,#4ade80,#f0fdf4)", set: { style: "classic", board: "grass", piece: "panda", palette: "pastel", dice: "jade", trail: "leaves", center: "heart" } },
    { id: "pond", name: "Duck Pond", emoji: "🦆", sub: "Blue lagoon · ducky · bubbles", grad: "linear-gradient(135deg,#0c4a6e,#38bdf8,#fde047)", set: { style: "modern", board: "ocean", piece: "duck", palette: "classic", dice: "crystal", trail: "bubbles", center: "flower" } },
    { id: "catcafe", name: "Cat Cafe", emoji: "🐱", sub: "Warm wood · kitty · hearts", grad: "linear-gradient(135deg,#78350f,#f472b6,#fde68a)", set: { style: "modern", board: "wood", piece: "cat", palette: "pastel", dice: "candy", trail: "hearts", center: "heart" } },
    { id: "space", name: "Space Race", emoji: "🚀", sub: "Aurora sky · rockets · prism", grad: "linear-gradient(135deg,#020617,#7c3aed,#22d3ee)", set: { style: "modern", board: "aurora", piece: "rocket", palette: "neon", dice: "galaxy", trail: "rainbow", center: "planet" } },
    { id: "ruby", name: "Ruby Palace", emoji: "💎", sub: "Royal gold · gems · ruby dice", grad: "linear-gradient(135deg,#450a0a,#be123c,#fbbf24)", set: { style: "classic", board: "gold", piece: "orb", palette: "royal", dice: "ruby", trail: "star", center: "jewel" } },
    { id: "frozen", name: "Frozen Crown", emoji: "❄️", sub: "Ice board · crown · snowfall", grad: "linear-gradient(135deg,#082f49,#7dd3fc,#f0f9ff)", set: { style: "classic", board: "ocean", piece: "crown", palette: "classic", dice: "crystal", trail: "snow", center: "crown" } },
    { id: "pixelq", name: "Pixel Quest", emoji: "🕹️", sub: "8-bit grid · cyber core · confetti", grad: "linear-gradient(135deg,#09090b,#16a34a,#facc15)", set: { style: "modern", board: "retro", piece: "hex", palette: "neon", dice: "neon", trail: "confetti", center: "trophy" } },
    { id: "dragon", name: "Dragon Forge", emoji: "🐉", sub: "Molten forge · crest · magma", grad: "linear-gradient(135deg,#1c0a0a,#b91c1c,#f59e0b)", set: { style: "classic", board: "lava", piece: "shield", palette: "sunset", dice: "magma", trail: "fire", center: "trophy" } },
    { id: "pearl", name: "Pearl & Gold", emoji: "🏆", sub: "Ivory board · crown · 24K dice", grad: "linear-gradient(135deg,#fffdf7,#f59e0b,#b45309)", set: { style: "classic", board: "classic", piece: "crown", palette: "royal", dice: "gold", trail: "star", center: "trophy" } },
    { id: "lagoon", name: "Neon Lagoon", emoji: "🐧", sub: "Deep sea glow · penguin · prism", grad: "linear-gradient(135deg,#0c2a4d,#06b6d4,#a855f7)", set: { style: "modern", board: "ocean", piece: "penguin", palette: "neon", dice: "neon", trail: "rainbow", center: "jewel" } },
    { id: "jungle",   name: "Jungle King",    emoji: "🦖", sub: "Ancient ruins · dino · vine ladders",    grad: "linear-gradient(135deg,#052e16,#16a34a,#facc15)", set: { style: "classic", board: "jungle",  piece: "dino",   palette: "royal",   dice: "meadow",  trail: "leaves",  center: "crown" } },
    { id: "inferno",  name: "Inferno Pit",    emoji: "🔥", sub: "Magma board · baby dragon · lava snakes", grad: "linear-gradient(135deg,#1c0a0a,#dc2626,#fb923c)", set: { style: "modern",  board: "lava",    piece: "dragon", palette: "sunset",  dice: "magma",   trail: "embers",  center: "star" } },
    { id: "glacier",  name: "Glacier Run",    emoji: "🧊", sub: "Frozen peak · arctic fox · ice ladders",  grad: "linear-gradient(135deg,#0c4a6e,#7dd3fc,#f0f9ff)", set: { style: "classic", board: "glacier", piece: "fox",    palette: "pastel",  dice: "crystal", trail: "snow",    center: "jewel" } },
    { id: "pharaoh",  name: "Pharaoh's Curse", emoji: "🏺", sub: "Desert sands · golden cobras",           grad: "linear-gradient(135deg,#451a03,#d97706,#fde68a)", set: { style: "classic", board: "desert",  piece: "shield", palette: "royal",   dice: "gold",    trail: "star",    center: "trophy" } },
    { id: "toxic",    name: "Toxic Swamp",    emoji: "☣️", sub: "Glowing sludge · alien · mamba snakes",   grad: "linear-gradient(135deg,#1a2e05,#84cc16,#c026d3)", set: { style: "modern",  board: "toxic",   piece: "alien",  palette: "neon",    dice: "jade",    trail: "bubbles", center: "planet" } },
    { id: "galaxy",   name: "Galaxy Rift",    emoji: "🌌", sub: "Deep space · rocket · cosmic pythons",    grad: "linear-gradient(135deg,#020617,#6366f1,#e879f9)", set: { style: "modern",  board: "galaxy",  piece: "rocket", palette: "neon",    dice: "galaxy",  trail: "magic",   center: "planet" } }
  ];

  /* Snakes & Ladders studio options */
  var SNAKE_SKINS = [
    ["jungle",  "Jungle Mix",    ["#22c55e", "#ef4444", "#a855f7", "#f97316", "#06b6d4", "#eab308", "#ec4899", "#84cc16"]],
    ["team",    "Team Colors",   null],
    ["emerald", "Emerald Viper", ["#16a34a", "#22c55e", "#15803d", "#4ade80", "#059669", "#10b981", "#65a30d", "#84cc16"]],
    ["neon",    "Neon Glow",     ["#ff2e93", "#00f59b", "#ffd60a", "#00e5ff", "#a855f7", "#ff6b00", "#22d3ee", "#84ff00"]],
    ["candy",   "Candy Swirl",   ["#fb7185", "#f9a8d4", "#c084fc", "#fcd34d", "#7dd3fc", "#86efac", "#fda4af", "#d8b4fe"]],
    ["shadow",  "Shadow Cobra",  ["#475569", "#b91c1c", "#334155", "#7e22ce", "#52525b", "#166534", "#92400e", "#0f766e"]],
    ["gold",    "Golden Python", ["#f59e0b", "#d97706", "#eab308", "#b45309", "#fbbf24", "#ca8a04", "#f97316", "#a16207"]],
    ["lava",    "Lava Serpent",  ["#ef4444", "#f97316", "#dc2626", "#fb923c", "#b91c1c", "#f59e0b", "#ea580c", "#fca5a5"]],
    ["frost",   "Frost Wyrm",    ["#7dd3fc", "#38bdf8", "#bae6fd", "#0ea5e9", "#a5f3fc", "#60a5fa", "#67e8f9", "#e0f2fe"]],
    ["galaxy",  "Galaxy Python", ["#6366f1", "#a855f7", "#ec4899", "#22d3ee", "#8b5cf6", "#3b82f6", "#d946ef", "#14b8a6"]],
    ["toxic",   "Toxic Mamba",   ["#a3e635", "#84cc16", "#bef264", "#65a30d", "#d9f99d", "#facc15", "#4ade80", "#c026d3"]],
    ["rainbow", "Rainbow Boa",   ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"]],
    ["bone",    "Bone Viper",    ["#e7e5e4", "#d6d3d1", "#a8a29e", "#f5f5f4", "#78716c", "#fafaf9", "#a1a1aa", "#d4d4d8"]],
    ["brass",   "Brass Serpent", ["#d97706", "#b45309", "#92400e", "#f59e0b", "#78350f", "#ea580c", "#fbbf24", "#a16207"]]
  ];
  var LADDER_STYLES = [
    ["wood",   "Carved Wood", { rail: "#92400e", railHi: "#f59e0b", rung: "#78350f", rungHi: "#fbbf24", bolt: "#451a03" }],
    ["gold",   "Royal Gold",  { rail: "#b45309", railHi: "#fde047", rung: "#92400e", rungHi: "#fef08a", bolt: "#78350f" }],
    ["bamboo", "Bamboo",      { rail: "#4d7c0f", railHi: "#bef264", rung: "#365314", rungHi: "#a3e635", bolt: "#1a2e05" }],
    ["steel",  "Steel",       { rail: "#475569", railHi: "#e2e8f0", rung: "#334155", rungHi: "#cbd5e1", bolt: "#0f172a" }],
    ["neon",   "Neon Rail",   { rail: "#6d28d9", railHi: "#22d3ee", rung: "#4c1d95", rungHi: "#e879f9", bolt: "#0b0220", glow: "#22d3ee" }],
    ["candy",  "Candy Cane",  { rail: "#be185d", railHi: "#f9a8d4", rung: "#9d174d", rungHi: "#fbcfe8", bolt: "#500724" }],
    ["crystal","Ice Crystal", { rail: "#0891b2", railHi: "#cffafe", rung: "#0e7490", rungHi: "#a5f3fc", bolt: "#083344", glow: "#67e8f9" }],
    ["lava",   "Magma Rope",  { rail: "#b91c1c", railHi: "#fdba74", rung: "#7f1d1d", rungHi: "#fb923c", bolt: "#450a0a", glow: "#f97316" }],
    ["vine",   "Jungle Vine", { rail: "#166534", railHi: "#86efac", rung: "#14532d", rungHi: "#4ade80", bolt: "#052e16" }],
    ["rope",   "Pirate Rope", { rail: "#a16207", railHi: "#fde68a", rung: "#78350f", rungHi: "#d97706", bolt: "#451a03", rope: 1 }]
  ];
  var PRESET_SL = {
    kingdom: ["gold", "wood"], marble: ["gold", "gold"], pirate: ["bone", "rope"],
    diwali: ["gold", "gold"], disco: ["neon", "neon"], jadedyn: ["emerald", "bamboo"],
    cloud: ["frost", "crystal"], steampunk: ["brass", "steel"], autumn: ["lava", "wood"],
    classic: ["jungle", "wood"], cyber: ["neon", "neon"], maharaja: ["gold", "gold"], casino: ["emerald", "gold"], abyss: ["emerald", "steel"],
    arcade: ["neon", "steel"], sakura: ["candy", "candy"], volcano: ["shadow", "steel"], aurora: ["neon", "neon"], heritage: ["jungle", "wood"],
    knight: ["shadow", "steel"], thunder: ["gold", "steel"], candy: ["candy", "candy"], meadow: ["emerald", "bamboo"], toybox: ["jungle", "candy"],
    ghostpty: ["shadow", "neon"], pole: ["emerald", "steel"], robolab: ["neon", "steel"], zen: ["emerald", "bamboo"], moonsakura: ["candy", "neon"],
    wizard: ["shadow", "neon"], dojo: ["shadow", "bamboo"], bamboo: ["emerald", "bamboo"], pond: ["emerald", "bamboo"], catcafe: ["candy", "wood"],
    space: ["neon", "neon"], ruby: ["team", "gold"], frozen: ["team", "steel"], pixelq: ["neon", "neon"], dragon: ["shadow", "gold"],
    pearl: ["gold", "gold"], lagoon: ["neon", "steel"],
    jungle: ["emerald", "vine"], inferno: ["lava", "lava"], glacier: ["frost", "crystal"], pharaoh: ["gold", "gold"], toxic: ["toxic", "vine"], galaxy: ["galaxy", "crystal"]
  };
  var PR_CATS = {
    classic: "storybook", heritage: "storybook", jungle: "storybook", dojo: "storybook", pharaoh: "storybook", knight: "storybook",
    maharaja: "luxury", casino: "luxury", ruby: "luxury", pearl: "luxury", wizard: "luxury", dragon: "luxury",
    cyber: "neon", arcade: "neon", aurora: "neon", thunder: "neon", space: "neon", pixelq: "neon", lagoon: "neon", toxic: "neon", galaxy: "neon", volcano: "neon", inferno: "neon", abyss: "neon",
    sakura: "cute", candy: "cute", meadow: "cute", toybox: "cute", ghostpty: "cute", pole: "cute", robolab: "cute", zen: "cute", moonsakura: "cute", bamboo: "cute", pond: "cute", catcafe: "cute", frozen: "cute", glacier: "cute"
  };
  PRESETS.forEach(function (pr) {
    var m = PRESET_SL[pr.id]; if (m) { pr.set.snake = m[0]; pr.set.ladder = m[1]; }
    if (!pr.cat) pr.cat = PR_CATS[pr.id] || "storybook";
  });

  var SFX_PACKS = [
    ["arcade", "Arcade"], ["soft", "Soft Zen"], ["retro", "8-Bit"],
    ["crystal", "Crystal"], ["wood", "Wood Tap"], ["scifi", "Sci-Fi"]
  ];
  var MUS_TRACKS = [["chill", "Lofi"], ["epic", "Epic"], ["arcade", "Arcade"], ["zen", "Zen"], ["space", "Space"]];

  var DEFAULTS = {
    open: false, czTab: "presets",
    style: "classic", board: "kingdom", piece: "doll", palette: "storybook", avatar: "prince",
    dice: "ivory", trail: "star", center: "crown", pieceArt: true, frameArt: true, centerArt: true, diceArt: true, snake: "gold", ladder: "wood", slHeadArt: false, slLadderArt: true,
    speed: 1, mute: false, volume: 80, music: 0, sfx: "arcade", track: "chill", hints: true, haptic: true, hpow: "normal", dpos: "split", cam: "big", camPow: "normal", biteStyle: "classic", eco: false,
    powerCards: true, cinematicFx: true, wildSnakes: true, audioDyn: true, autoRotate: true, wakeLock: true, backGuard: true, boardColors: null
  };

  function has(list, id) { for (var i = 0; i < list.length; i++) if ((list[i][0] || list[i]) === id) return true; return false; }
  function nameOf(list, id) { for (var i = 0; i < list.length; i++) if (list[i][0] === id) return list[i][1]; return ""; }
  function bright() { return document.documentElement.classList.contains("bright-mode"); }
  function icons() { try { if (window.lucide && window.lucide.createIcons) window.lucide.createIcons(); } catch (e) { } }
  function ico(n, c) { return '<i data-lucide="' + n + '" class="ag-i ' + (c || "") + '"></i>'; }
  function buzz(p) { if (!S.haptic) return; try { api.vibrate(p); } catch (e) { } }

  function loadStudio() {
    var s = {}, k, base = api.getPrefs(), saved = null;
    for (k in DEFAULTS) s[k] = DEFAULTS[k];
    if (base) {
      if (has(STYLES, base.style)) s.style = base.style;
      if (BOARD_IDS.indexOf(base.board) >= 0) s.board = base.board;
      if (has(PIECES, base.piece)) s.piece = base.piece;
      if (base.speed === 1 || base.speed === 1.5 || base.speed === 2) s.speed = base.speed;
      if (typeof base.mute === "boolean") s.mute = base.mute;
      if (base.dpos === "left" || base.dpos === "center" || base.dpos === "right" || base.dpos === "split") s.dpos = base.dpos;
      if (typeof base.cam === "boolean" || ["off", "special", "big", "all"].indexOf(base.cam) >= 0) s.cam = base.cam === true ? "all" : (base.cam === false ? "off" : base.cam);
      if (["subtle", "normal", "cine"].indexOf(base.camPow) >= 0) s.camPow = base.camPow;
      if (["classic", "dramatic", "cartoon", "horror", "quick", "venom", "inferno", "electric", "frost"].indexOf(base.biteStyle) >= 0) s.biteStyle = base.biteStyle;
      if (typeof base.eco === "boolean") s.eco = base.eco;
      if (typeof base.powerCards === "boolean") s.powerCards = base.powerCards;
      if (typeof base.cinematicFx === "boolean") s.cinematicFx = base.cinematicFx;
      if (typeof base.wildSnakes === "boolean") s.wildSnakes = base.wildSnakes;
      if (typeof base.audioDyn === "boolean") s.audioDyn = base.audioDyn;
      if (typeof base.autoRotate === "boolean") s.autoRotate = base.autoRotate;
      if (typeof base.wakeLock === "boolean") s.wakeLock = base.wakeLock;
      if (typeof base.backGuard === "boolean") s.backGuard = base.backGuard;
      if (typeof base.music === "number" && base.music >= 0 && base.music <= 100) s.music = base.music;
      if (typeof base.volume === "number" && base.volume >= 0 && base.volume <= 100) s.volume = base.volume;
      if (typeof base.open === "boolean") s.open = base.open;
      if (typeof base.haptic === "boolean") s.haptic = base.haptic;
      if (base.hpow === "soft" || base.hpow === "normal" || base.hpow === "strong") s.hpow = base.hpow;
      if (has(SFX_PACKS, base.sfx)) s.sfx = base.sfx;
      if (has(MUS_TRACKS, base.track)) s.track = base.track;
      if (typeof base.hints === "boolean") s.hints = base.hints;
    }
    try { saved = JSON.parse(localStorage.getItem(LS_KEY) || "null"); } catch (e) { saved = null; }
    if (saved && typeof saved === "object") {
      if (typeof saved.open === "boolean") s.open = saved.open;
      if (has(CZ_TABS, saved.czTab)) s.czTab = saved.czTab;
      if (has(STYLES, saved.style)) s.style = saved.style;
      if (BOARD_IDS.indexOf(saved.board) >= 0) s.board = saved.board;
      if (has(PIECES, saved.piece)) s.piece = saved.piece;
      if (PALETTE_IDS.indexOf(saved.palette) >= 0) s.palette = saved.palette;
      if (has(DICE_SKINS, saved.dice)) s.dice = saved.dice;
      if (has(TRAILS, saved.trail)) s.trail = saved.trail;
      if (has(CENTERS, saved.center)) s.center = saved.center;
      if (has(SNAKE_SKINS, saved.snake)) s.snake = saved.snake;
      if (has(LADDER_STYLES, saved.ladder)) s.ladder = saved.ladder;
      if (has(AVATARS, saved.avatar)) s.avatar = saved.avatar;
      if (typeof saved.slHeadArt === "boolean") s.slHeadArt = saved.slHeadArt;
      if (typeof saved.slLadderArt === "boolean") s.slLadderArt = saved.slLadderArt;
      if (typeof saved.pieceArt === "boolean") s.pieceArt = saved.pieceArt;
      if (typeof saved.frameArt === "boolean") s.frameArt = saved.frameArt;
      if (typeof saved.centerArt === "boolean") s.centerArt = saved.centerArt;
      if (typeof saved.diceArt === "boolean") s.diceArt = saved.diceArt;
      if (saved.speed === 1 || saved.speed === 1.5 || saved.speed === 2) s.speed = saved.speed;
      if (typeof saved.mute === "boolean") s.mute = saved.mute;
      if (typeof saved.volume === "number" && saved.volume >= 0 && saved.volume <= 100) s.volume = Math.round(saved.volume);
      if (typeof saved.haptic === "boolean") s.haptic = saved.haptic;
      if (saved.hpow === "soft" || saved.hpow === "normal" || saved.hpow === "strong") s.hpow = saved.hpow;
      if (saved.dpos === "left" || saved.dpos === "center" || saved.dpos === "right" || saved.dpos === "split") s.dpos = saved.dpos;
      if (typeof saved.cam === "boolean" || ["off", "special", "big", "all"].indexOf(saved.cam) >= 0) s.cam = saved.cam === true ? "all" : (saved.cam === false ? "off" : saved.cam);
      if (["subtle", "normal", "cine"].indexOf(saved.camPow) >= 0) s.camPow = saved.camPow;
      if (["classic", "dramatic", "cartoon", "horror", "quick", "venom", "inferno", "electric", "frost"].indexOf(saved.biteStyle) >= 0) s.biteStyle = saved.biteStyle;
      if (typeof saved.eco === "boolean") s.eco = saved.eco;
      if (typeof saved.powerCards === "boolean") s.powerCards = saved.powerCards;
      if (typeof saved.cinematicFx === "boolean") s.cinematicFx = saved.cinematicFx;
      if (typeof saved.wildSnakes === "boolean") s.wildSnakes = saved.wildSnakes;
      if (typeof saved.audioDyn === "boolean") s.audioDyn = saved.audioDyn;
      if (typeof saved.autoRotate === "boolean") s.autoRotate = saved.autoRotate;
      if (typeof saved.wakeLock === "boolean") s.wakeLock = saved.wakeLock;
      if (typeof saved.backGuard === "boolean") s.backGuard = saved.backGuard;
      if (saved.boardColors && typeof saved.boardColors === "object") s.boardColors = cleanBoardColors(saved.boardColors);
      if (typeof saved.music === "number" && saved.music >= 0 && saved.music <= 100) s.music = Math.round(saved.music);
      if (has(SFX_PACKS, saved.sfx)) s.sfx = saved.sfx;
      if (has(MUS_TRACKS, saved.track)) s.track = saved.track;
      if (typeof saved.hints === "boolean") s.hints = saved.hints;
    }
    return s;
  }
  var BOARD_MOODS = [
    ["parchment", "Warm Parchment", { base: "#6e4726", frame: "#422510", cellA: "#f7e7c4", cellB: "#e6c893", line: "#8c5c34" }],
    ["midnight",  "Midnight Slate", { base: "#0f172a", frame: "#334155", cellA: "#1e293b", cellB: "#172033", line: "#64748b" }],
    ["mint",      "Mint Table",     { base: "#064e3b", frame: "#047857", cellA: "#ecfdf5", cellB: "#d1fae5", line: "#10b981" }],
    ["neongrid",  "Neon Grid",      { base: "#0b0220", frame: "#7c3aed", cellA: "#1c1342", cellB: "#130b30", line: "#22d3ee" }]
  ];
  function bcHex6(c) {
    if (typeof c !== "string") return "#1e293b";
    var m = /^#([0-9a-f]{3})$/i.exec(c.trim());
    if (m) return "#" + m[1][0] + m[1][0] + m[1][1] + m[1][1] + m[1][2] + m[1][2];
    if (/^#[0-9a-f]{6}$/i.test(c.trim())) return c.trim().toLowerCase();
    var m2 = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(c.trim());
    if (m2) return "#" + [m2[1], m2[2], m2[3]].map(function (v) { var x = Math.max(0, Math.min(255, +v)).toString(16); return x.length < 2 ? "0" + x : x; }).join("");
    return "#1e293b";
  }
  function cleanBoardColors(bc) {
    if (!bc || typeof bc !== "object") return null;
    var out = {}, ok = 0;
    ["base", "frame", "cellA", "cellB", "line"].forEach(function (k) {
      if (typeof bc[k] === "string" && /^#[0-9a-f]{6}$/i.test(bc[k])) { out[k] = bc[k].toLowerCase(); ok = 1; }
    });
    return ok ? out : null;
  }
  function isDarkHex(c) {
    var m = /^#([0-9a-f]{6})$/i.exec(bcHex6(c));
    if (!m) return true;
    var n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) < 145;
  }
  var LOOK_KEYS = ["style", "board", "piece", "palette", "dice", "trail", "center", "snake", "ladder", "boardColors"], savedLook = null, lookCb = null;
  function saveStudio() {
    try {
      var o = {}, k; for (k in S) o[k] = S[k];
      if (savedLook) LOOK_KEYS.forEach(function (kk) { o[kk] = savedLook[kk]; }); /* never persist a room's borrowed look */
      localStorage.setItem(LS_KEY, JSON.stringify(o));
    } catch (e) { }
  }

  var S = loadStudio();
  var origSetPref = api.setPref, origSubscribe = api.subscribe;
  try { var bp = api.getPrefs(); ["speed", "mute", "haptic", "hpow", "cam", "camPow", "biteStyle", "eco", "powerCards", "cinematicFx", "wildSnakes", "audioDyn", "autoRotate", "wakeLock", "backGuard"].forEach(function (pk) { if (bp[pk] !== S[pk]) origSetPref(pk, S[pk]); }); if (bp.volume !== S.volume) api.setVolume(S.volume); if (bp.music !== S.music) api.setMusic(S.music); } catch (e) { }
  var subList = [], pvRaf = 0, pvSparks = [], pvT0 = 0, pvLastHop = -1, root = null, mounted = false;

  /* ---------- Canvas Renderers (11 Textured Boards, 8 3D Pieces, 3 Center Emblems, 5 Trails) ---------- */
  function rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function getBoard(id) {
    var useCustom = !id && !!S.boardColors;
    id = id || S.board;
    var t = id === "auto" ? (bright() ? BOARDS.auto_light : BOARDS.auto_dark) : (BOARDS[id] || BOARDS.auto_dark), o = { id: id + "_" + S.palette }, k;
    for (k in t) o[k] = t[k];
    if (id === "auto") o.name = "Auto";
    o.modern = S.style === "modern";
    if (useCustom && S.boardColors) {
      var bc = S.boardColors;
      o.customColors = bc;
      if (bc.base) { o.base = bc.base; o.base2 = api.shade(bc.base, isDarkHex(bc.base) ? 0.14 : -0.14); }
      if (bc.frame) o.frame = bc.frame;
      if (bc.cellA) { o.cellA = bc.cellA; o.track = bc.cellA; }
      if (bc.cellB) o.cellB = bc.cellB;
      if (bc.line) o.line = bc.line;
      var dkTile = isDarkHex(o.cellA || o.base);
      o.dark = dkTile;
      o.text = dkTile ? "#f8fafc" : "#0f172a";
      o.id += "_bc";
    }
    return o;
  }

  function getPalette(id) {
    return (PALETTES[id || S.palette] || PALETTES.classic).colors.slice();
  }

  /* ---------- Real Painted Art Engine v5.6 (All Art + 12 Avatars + 8th Emblem + Chor-Police Role Cards) ---------- */
  var ART = {
    bgRoyal: null, bgJungle: null, bgPalace: null, bgCyber: null, bgSakura: null, bgForge: null, bgOcean: null, bgLagoon: null, bgMeadow: null, bgRaft: null,
    scroll: null, palace: null, cyber: null, sakura: null, forge: null, ocean: null,
    pieces: {}, diceCv: {}, diceUrl: {}, centers: {},
    slHeads: null, slBossHead: null, slLadders: null,
    avatars: {}, avatarUrls: {}, cpRoles: {}, cpRoleUrls: {},
    booted: false
  };
  var TEAM_COLS = [
    ["green",  [62, 207, 142]],
    ["yellow", [251, 191, 36]],
    ["red",    [239, 68, 68]],
    ["blue",   [59, 156, 245]]
  ];
  var QUAD_RGYB = [
    ["red",    [239, 68, 68]],
    ["green",  [62, 207, 142]],
    ["yellow", [251, 191, 36]],
    ["blue",   [59, 156, 245]]
  ];
  function loadArtFile(stem, onOk, prefExt) {
    var base = [".jpg", ".png", ".webp", ".jpeg"], exts = prefExt ? [prefExt] : [];
    base.forEach(function (x) { if (exts.indexOf(x) < 0) exts.push(x); });
    var idx = 0;
    function next() {
      if (idx >= exts.length) return;
      var im = new Image();
      im.onload = function () { if (im.naturalWidth > 32) onOk(im); else { idx++; next(); } };
      im.onerror = function () { idx++; next(); };
      im.src = "./assets/" + stem + exts[idx];
    }
    next();
  }
  function floodClearCorners(cv0, isBgFn) {
    var w = cv0.width, h = cv0.height, c = cv0.getContext("2d");
    var imgD = c.getImageData(0, 0, w, h), d = imgD.data, vis = new Uint8Array(w * h);
    var qx = new Int32Array(w * h), head = 0, tail = 0;
    function push(x, y) {
      var p = y * w + x; if (vis[p]) return;
      var i = p * 4; if (!isBgFn(d[i], d[i + 1], d[i + 2])) return;
      vis[p] = 1; qx[tail++] = p;
    }
    var x, y;
    for (x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    while (head < tail) {
      var p = qx[head++], px = p % w, py = (p - px) / w;
      d[p * 4 + 3] = 0;
      if (px > 0) push(px - 1, py);
      if (px + 1 < w) push(px + 1, py);
      if (py > 0) push(px, py - 1);
      if (py + 1 < h) push(px, py + 1);
    }
    for (y = 1; y < h - 1; y++) {
      for (x = 1; x < w - 1; x++) {
        var p2 = y * w + x; if (d[p2 * 4 + 3] === 0) continue;
        if (d[(p2 - 1) * 4 + 3] === 0 || d[(p2 + 1) * 4 + 3] === 0 || d[(p2 - w) * 4 + 3] === 0 || d[(p2 + w) * 4 + 3] === 0) {
          if (isBgFn(d[p2 * 4], d[p2 * 4 + 1], d[p2 * 4 + 2], true)) d[p2 * 4 + 3] = 90;
        }
      }
    }
    c.putImageData(imgD, 0, 0);
    return cv0;
  }
  function cropAlpha(cv0) {
    var w = cv0.width, h = cv0.height, d = cv0.getContext("2d").getImageData(0, 0, w, h).data;
    var x0 = w, y0 = h, x1 = 0, y1 = 0, x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 <= x0 || y1 <= y0) return cv0;
    var cw = x1 - x0 + 1, ch = y1 - y0 + 1, out = document.createElement("canvas");
    out.width = cw; out.height = ch;
    out.getContext("2d").drawImage(cv0, x0, y0, cw, ch, 0, 0, cw, ch);
    return out;
  }
  function keepCenterComponent(cv0) {
    var w = cv0.width, h = cv0.height, c = cv0.getContext("2d");
    var imgD = c.getImageData(0, 0, w, h), d = imgD.data, keep = new Uint8Array(w * h);
    var qx = new Int32Array(w * h), head = 0, tail = 0;
    var sp = (h >> 1) * w + (w >> 1);
    if (d[sp * 4 + 3] === 0) return cv0;
    keep[sp] = 1; qx[tail++] = sp;
    while (head < tail) {
      var p = qx[head++], px = p % w, py = (p - px) / w, np;
      if (px > 0)     { np = p - 1; if (!keep[np] && d[np * 4 + 3] > 0) { keep[np] = 1; qx[tail++] = np; } }
      if (px + 1 < w) { np = p + 1; if (!keep[np] && d[np * 4 + 3] > 0) { keep[np] = 1; qx[tail++] = np; } }
      if (py > 0)     { np = p - w; if (!keep[np] && d[np * 4 + 3] > 0) { keep[np] = 1; qx[tail++] = np; } }
      if (py + 1 < h) { np = p + w; if (!keep[np] && d[np * 4 + 3] > 0) { keep[np] = 1; qx[tail++] = np; } }
    }
    for (var i = 0; i < w * h; i++) if (!keep[i]) d[i * 4 + 3] = 0;
    c.putImageData(imgD, 0, 0);
    return cv0;
  }
  function processFrameArt(im, targetKey) {
    try {
      var sz = Math.min(960, Math.max(im.naturalWidth, im.naturalHeight));
      var cv0 = document.createElement("canvas"); cv0.width = sz; cv0.height = sz;
      var c = cv0.getContext("2d"); c.drawImage(im, 0, 0, sz, sz);
      var tl = c.getImageData(2, 2, 1, 1).data, br = tl[0], bg = tl[1], bb = tl[2];
      /* mask tiny bottom-right corner mark outside the frame before flood-clearing */
      c.fillStyle = "rgb(" + br + "," + bg + "," + bb + ")";
      c.fillRect(Math.floor(sz * 0.92), Math.floor(sz * 0.92), Math.ceil(sz * 0.08), Math.ceil(sz * 0.08));
      floodClearCorners(cv0, function (r, g, b, soft) {
        var tol = soft ? 68 : 48;
        return Math.abs(r - br) + Math.abs(g - bg) + Math.abs(b - bb) < tol * 2.2;
      });
      keepCenterComponent(cv0);
      ART[targetKey] = cropAlpha(cv0);
      notifyGames("all");
    } catch (e) { }
  }
  function cutWhiteCell(srcCv, sx, sy, sw, sh, outSz) {
    var pad = 4, cv0 = document.createElement("canvas"); cv0.width = outSz; cv0.height = outSz;
    var c = cv0.getContext("2d");
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, outSz, outSz);
    c.drawImage(srcCv, sx, sy, sw, sh, pad, pad, outSz - pad * 2, outSz - pad * 2);
    floodClearCorners(cv0, function (r, g, b, soft) {
      var th = soft ? 205 : 228;
      return r >= th && g >= th && b >= th;
    });
    return cropAlpha(cv0);
  }
  function prepareCleanSheet(im, sz) {
    var cv0 = document.createElement("canvas"); cv0.width = sz; cv0.height = sz;
    var c = cv0.getContext("2d");
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, sz, sz);
    c.drawImage(im, 0, 0, sz, sz);
    /* clean tiny bottom-right margin mark so blue corner token stays spotless */
    c.fillStyle = "#ffffff"; c.fillRect(Math.floor(sz * 0.915), Math.floor(sz * 0.915), Math.ceil(sz * 0.085), Math.ceil(sz * 0.085));
    return cv0;
  }
  function processQuadSprites(im, shapeKey, colOrder) {
    try {
      var sz = 520, sheet = prepareCleanSheet(im, sz), hw = sz / 2;
      var pos = [[0, 0], [hw, 0], [0, hw], [hw, hw]], cols0 = colOrder || TEAM_COLS, out = [];
      for (var i = 0; i < 4; i++) {
        out.push({ key: cols0[i][0], rgb: cols0[i][1], cv: cutWhiteCell(sheet, pos[i][0], pos[i][1], hw, hw, 220) });
      }
      ART.pieces[shapeKey] = out;
      drawThumbs(); notifyGames("all");
    } catch (e) { }
  }
  function findValleys(ink, sz, count) {
    count = count || 4;
    var cuts = [0], k, lo, hi, best, bestV, i, z0, z1;
    for (k = 1; k < count; k++) {
      var mid = Math.round(sz * k / count), rad = Math.round(sz * 0.065);
      lo = Math.max(4, mid - rad); hi = Math.min(sz - 4, mid + rad);
      best = mid; bestV = 1e9; z0 = -1; z1 = -1;
      for (i = lo; i <= hi; i++) {
        if (ink[i] === 0) { if (z0 < 0) z0 = i; z1 = i; }
        if (ink[i] < bestV) { bestV = ink[i]; best = i; }
      }
      cuts.push(z0 >= 0 ? Math.round((z0 + z1) / 2) : best);
    }
    cuts.push(sz);
    return cuts;
  }
  function processRectGrid(im, cols, rows, outSz, onCell) {
    var W = 880, H = Math.max(240, Math.round(W * (im.naturalHeight / Math.max(1, im.naturalWidth))));
    var sheet = document.createElement("canvas"); sheet.width = W; sheet.height = H;
    var c0 = sheet.getContext("2d");
    c0.fillStyle = "#ffffff"; c0.fillRect(0, 0, W, H);
    c0.drawImage(im, 0, 0, W, H);
    c0.fillStyle = "#ffffff"; c0.fillRect(Math.floor(W * 0.965), Math.floor(H * 0.955), Math.ceil(W * 0.035), Math.ceil(H * 0.045));
    var d = c0.getImageData(0, 0, W, H).data;
    var rowInk = new Int32Array(H), colInk = new Int32Array(W), x, y, idx;
    for (y = 0; y < H; y++) {
      for (x = 0; x < W; x++) {
        idx = (y * W + x) * 4;
        if (d[idx] < 228 || d[idx + 1] < 228 || d[idx + 2] < 228) { rowInk[y]++; colInk[x]++; }
      }
    }
    var ys = findValleys(rowInk, H, rows), xs = findValleys(colInk, W, cols);
    for (var r = 0; r < rows; r++) {
      for (var col = 0; col < cols; col++) {
        onCell(r, col, cutWhiteCell(sheet, xs[col], ys[r], xs[col + 1] - xs[col], ys[r + 1] - ys[r], outSz));
      }
    }
  }
  function processGridSprites(im, rowShapes) {
    try {
      var sz = 720, sheet = prepareCleanSheet(im, sz);
      var d = sheet.getContext("2d").getImageData(0, 0, sz, sz).data;
      var rowInk = new Int32Array(sz), colInk = new Int32Array(sz), x, y, idx;
      for (y = 0; y < sz; y++) {
        for (x = 0; x < sz; x++) {
          idx = (y * sz + x) * 4;
          if (d[idx] < 228 || d[idx + 1] < 228 || d[idx + 2] < 228) { rowInk[y]++; colInk[x]++; }
        }
      }
      var ys = findValleys(rowInk, sz, 4), xs = findValleys(colInk, sz, 4);
      for (var r = 0; r < rowShapes.length; r++) {
        var out = [];
        for (var c = 0; c < 4; c++) {
          out.push({ key: TEAM_COLS[c][0], rgb: TEAM_COLS[c][1], cv: cutWhiteCell(sheet, xs[c], ys[r], xs[c + 1] - xs[c], ys[r + 1] - ys[r], 184) });
        }
        ART.pieces[rowShapes[r]] = out;
      }
      drawThumbs(); notifyGames("all");
    } catch (e) { }
  }
  function applyDiceArtCss() {
    if (!S.diceArt) { var oldD = document.getElementById("as-dice-art-css"); if (oldD) oldD.remove(); return; }
    try {
      var rules = [], id, url;
      for (id in ART.diceUrl) {
        url = ART.diceUrl[id];
        rules.push("#quiz-arena-root[data-as-dice='" + id + "'] .lx-f:not(.lx-core),#quiz-arena-root[data-ag-dice='" + id + "'] .lx-f:not(.lx-core){background-image:url(" + url + ")!important;background-size:100% 100%!important;background-position:center!important;background-repeat:no-repeat!important;border-color:transparent!important}");
        rules.push("#quiz-arena-root .as-dskin[data-k='" + id + "'] .as-dchip{background-image:url(" + url + ")!important;background-size:100% 100%!important;background-position:center!important;background-repeat:no-repeat!important;border-color:transparent!important;box-shadow:0 5px 12px -4px rgba(0,0,0,.45)!important}");
      }
      if (!rules.length) return;
      var st = document.getElementById("as-dice-art-css");
      if (!st) { st = document.createElement("style"); st.id = "as-dice-art-css"; document.head.appendChild(st); }
      st.textContent = rules.join("\n");
    } catch (e) { }
  }
  function processDiceSkins(im) {
    try {
      var ids = ["ivory", "obsidian", "neon", "gold", "crystal", "wood", "jade", "ruby", "candy", "galaxy", "magma", "meadow"];
      processRectGrid(im, 4, 3, 160, function (r, c, cv) {
        var id = ids[r * 4 + c]; if (!id) return;
        ART.diceCv[id] = cv;
        try { ART.diceUrl[id] = cv.toDataURL("image/png"); } catch (e2) { }
      });
      applyDiceArtCss();
    } catch (e) { }
  }
  function processDiceSkinsPack2(im) {
    try {
      processRectGrid(im, 4, 3, 160, function (r, c, cv) {
        var id = DICE_PACK2[r * 4 + c]; if (!id) return;
        ART.diceCv[id] = cv;
        try { ART.diceUrl[id] = cv.toDataURL("image/png"); } catch (e2) { }
      });
      applyDiceArtCss();
    } catch (e) { }
  }
  function ensureDiceArt(id) {
    if (!id || DICE_PACK2.indexOf(id) >= 0) loadArtOnce("dice_skins_pack2", "dice_skins_pack2", processDiceSkinsPack2, ".png");
  }
  function processCenterEmblems(im) {
    try {
      var ids = ["jewel", "crown", "star", "heart", "flower", "planet", "trophy", "sun"];
      processRectGrid(im, 4, 2, 192, function (r, c, cv) {
        var id = ids[r * 4 + c]; if (!id) return;
        ART.centers[id] = cv;
      });
      drawThumbs(); notifyGames("all");
    } catch (e) { }
  }
  function processSingleCenter(im, cid) {
    try {
      var sz = 420, sheet = prepareCleanSheet(im, sz);
      ART.centers[cid] = cutWhiteCell(sheet, 0, 0, sz, sz, 220);
      drawThumbs(); notifyGames("all");
    } catch (e) { }
  }
  function refreshAllAvatars() {
    if (!root) return;
    root.querySelectorAll(".lx-av[data-av-i]").forEach(function (el) {
      el.innerHTML = api.avatarHTML(el.getAttribute("data-av-n") || "?", +el.getAttribute("data-av-i"), el.getAttribute("data-av-me") === "1", el.getAttribute("data-av-bot") === "1", el.getAttribute("data-av-id") || "");
    });
    root.querySelectorAll("[data-role-bot]").forEach(function (el) {
      el.innerHTML = api.seatRoleHTML(el.getAttribute("data-role-bot") === "1", el.getAttribute("data-av-n") || "?", +el.getAttribute("data-av-i"), el.getAttribute("data-av-me") === "1", el.getAttribute("data-av-id") || "");
    });
    if (api.paintAvatarPickers) api.paintAvatarPickers(root);
  }
  function processAvatarPack(im, ids) {
    try {
      processRectGrid(im, 4, 3, 144, function (r, c, cv) {
        var id = ids[r * 4 + c]; if (!id) return;
        ART.avatars[id] = cv;
        try { ART.avatarUrls[id] = cv.toDataURL("image/png"); } catch (e2) { }
      });
      drawThumbs(); refreshAllAvatars();
    } catch (e) { }
  }
  function processAvatars(im) { processAvatarPack(im, AV_PACKS[0][1]); }
  function ensureAvatarArt(id) {
    if (!id || id === "auto") return;
    for (var i = 0; i < AV_PACKS.length; i++) {
      if (AV_PACKS[i][1].indexOf(id) >= 0) {
        (function (pk) { loadArtOnce(pk[0], pk[0], function (im) { processAvatarPack(im, pk[1]); }, ".png"); })(AV_PACKS[i]);
        return;
      }
    }
  }
  function ensureAllAvatarPacks() {
    AV_PACKS.forEach(function (pk) { loadArtOnce(pk[0], pk[0], function (im) { processAvatarPack(im, pk[1]); }, ".png"); });
  }
  function enhanceChorPoliceDom() {
    if (!ART.cpRoleUrls || !ART.cpRoleUrls.raja) return;
    try {
      document.querySelectorAll("[data-cp-role]").forEach(function (el) {
        var k = String(el.getAttribute("data-cp-role") || "").toLowerCase();
        var u = ART.cpRoleUrls[k]; if (!u || el.getAttribute("data-cp-painted") === "1") return;
        el.setAttribute("data-cp-painted", "1");
        el.style.backgroundImage = "url(" + u + ")";
        el.style.backgroundSize = "cover"; el.style.backgroundPosition = "center";
      });
    } catch (e) { }
  }
  function processCpRoles(im) {
    try {
      var ids = ["raja", "mantri", "sipahi", "chor"];
      processRectGrid(im, 2, 2, 260, function (r, c, cv) {
        var id = ids[r * 2 + c]; if (!id) return;
        ART.cpRoles[id] = cv;
        try { ART.cpRoleUrls[id] = cv.toDataURL("image/png"); } catch (e2) { }
      });
      enhanceChorPoliceDom();
      try { window.dispatchEvent(new CustomEvent("ag:cp-art", { detail: ART.cpRoleUrls })); } catch (e3) { }
    } catch (e) { }
  }
  function processSlHeads(im) {
    try {
      var defs = [
        ["emerald", [34, 197, 94]],
        ["ruby",    [239, 68, 68]],
        ["purple",  [168, 85, 247]],
        ["gold",    [245, 158, 11]],
        ["frost",   [56, 189, 248]],
        ["lava",    [72, 52, 48]],
        ["candy",   [244, 114, 182]],
        ["boss",    null]
      ];
      var list = [];
      processRectGrid(im, 4, 2, 192, function (r, c, cv) {
        var d = defs[r * 4 + c]; if (!d) return;
        if (d[0] === "boss") ART.slBossHead = cv;
        else list.push({ key: d[0], rgb: d[1], cv: cv });
      });
      if (list.length) ART.slHeads = list;
      notifyGames("all");
    } catch (e) { }
  }
  function clearLadderHoles(cv0, styleId) {
    try {
      var w = cv0.width, h = cv0.height, c = cv0.getContext("2d");
      var imgD = c.getImageData(0, 0, w, h), d = imgD.data;
      var vis = new Uint8Array(w * h), qx = new Int32Array(w * h);
      var th = (styleId === "steel" || styleId === "crystal" || styleId === "candy") ? 236 : 218;
      var maxSat = (styleId === "steel" || styleId === "crystal" || styleId === "candy") ? 18 : 28;
      function isWhite(p) {
        var i = p * 4;
        if (d[i + 3] === 0) return false;
        var r = d[i], g = d[i + 1], b = d[i + 2];
        var mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
        var mn = r < g ? (r < b ? r : b) : (g < b ? g : b);
        return mn >= th && (mx - mn) <= maxSat;
      }
      var x, y, p, head, tail, comp, ci, cp, cx, cy, np;
      for (y = 1; y < h - 1; y++) {
        for (x = 1; x < w - 1; x++) {
          p = y * w + x;
          if (vis[p] || !isWhite(p)) continue;
          head = 0; tail = 0; vis[p] = 1; qx[tail++] = p;
          while (head < tail) {
            cp = qx[head++]; cx = cp % w; cy = (cp - cx) / w;
            if (cx > 0)     { np = cp - 1; if (!vis[np] && isWhite(np)) { vis[np] = 1; qx[tail++] = np; } }
            if (cx + 1 < w) { np = cp + 1; if (!vis[np] && isWhite(np)) { vis[np] = 1; qx[tail++] = np; } }
            if (cy > 0)     { np = cp - w; if (!vis[np] && isWhite(np)) { vis[np] = 1; qx[tail++] = np; } }
            if (cy + 1 < h) { np = cp + w; if (!vis[np] && isWhite(np)) { vis[np] = 1; qx[tail++] = np; } }
          }
          if (tail >= 10) {
            for (ci = 0; ci < tail; ci++) d[qx[ci] * 4 + 3] = 0;
          }
        }
      }
      /* soft 1px anti-alias feather on newly cleared inner edges */
      for (y = 1; y < h - 1; y++) {
        for (x = 1; x < w - 1; x++) {
          p = y * w + x;
          if (d[p * 4 + 3] === 0) continue;
          if (d[(p - 1) * 4 + 3] === 0 || d[(p + 1) * 4 + 3] === 0 || d[(p - w) * 4 + 3] === 0 || d[(p + w) * 4 + 3] === 0) {
            var r2 = d[p * 4], g2 = d[p * 4 + 1], b2 = d[p * 4 + 2];
            var mn2 = r2 < g2 ? (r2 < b2 ? r2 : b2) : (g2 < b2 ? g2 : b2);
            var mx2 = r2 > g2 ? (r2 > b2 ? r2 : b2) : (g2 > b2 ? g2 : b2);
            if (mn2 >= th - 26 && (mx2 - mn2) <= maxSat + 12) d[p * 4 + 3] = 85;
          }
        }
      }
      c.putImageData(imgD, 0, 0);
    } catch (e) { }
    return cv0;
  }
  function processSlLadders(im) {
    try {
      var ids = ["wood", "gold", "bamboo", "steel", "neon", "candy", "crystal", "lava"];
      var map = {};
      processRectGrid(im, 4, 2, 224, function (r, c, cv) {
        var id = ids[r * 4 + c]; if (!id) return;
        map[id] = clearLadderHoles(cv, id);
      });
      ART.slLadders = map;
      notifyGames("all");
    } catch (e) { }
  }
  var ART_BG_FILE = { bgRoyal: "bg_royal", bgJungle: "bg_jungle", bgPalace: "bg_palace", bgCyber: "bg_cyber", bgSakura: "bg_sakura", bgForge: "bg_forge", bgOcean: "bg_ocean", bgLagoon: "bg_lagoon", bgMeadow: "bg_meadow", bgRaft: "bg_raft", bgEgypt: "bg_egypt", bgCandy: "bg_candy", bgReef: "bg_reef" };
  var ART_FR_FILE = { scroll: "board_scroll", palace: "board_palace", cyber: "board_cyber", sakura: "board_sakura", forge: "board_forge", ocean: "board_ocean" };
  var ART_BOARD_BG = {
    kingdom: "bgRoyal", wood: "bgRoyal", classic: "bgRoyal",
    jungle: "bgJungle", grass: "bgJungle",
    gold: "bgPalace", diwali: "bgPalace", marble: "bgPalace", desert: "bgPalace", jade: "bgPalace", felt: "bgPalace",
    cyber: "bgCyber", disco: "bgCyber", retro: "bgCyber", aurora: "bgCyber", galaxy: "bgCyber", toxic: "bgCyber",
    sakura: "bgSakura", cloud: "bgSakura",
    lava: "bgForge", steampunk: "bgForge",
    ocean: "bgOcean", glacier: "bgOcean",
    pirate: "bgLagoon", autumn: "bgMeadow", raft: "bgRaft",
    egypt: "bgEgypt", sweet: "bgCandy", reef: "bgReef"
  };
  var ART_BOARD_FR = {
    kingdom: "scroll", wood: "scroll", jungle: "scroll",
    gold: "palace", diwali: "palace", marble: "palace", desert: "palace", jade: "palace", felt: "palace",
    cyber: "cyber", disco: "cyber", retro: "cyber", aurora: "cyber", galaxy: "cyber", toxic: "cyber",
    sakura: "sakura", cloud: "sakura",
    lava: "forge", steampunk: "forge",
    ocean: "ocean", glacier: "ocean"
  };
  var ART_PACKS = [
    ["tokens_pack1", ["orb", "rocket", "shield", "bolt"]],
    ["tokens_pack2", ["hex", "lotus", "cat", "bear"]],
    ["tokens_pack3", ["bunny", "panda", "penguin", "duck"]],
    ["tokens_pack4", ["ghost", "robot", "wizard", "ninja"]],
    ["tokens_pack5", ["dino", "fox", "alien", "dragon"]],
    ["tokens_pack6", ["hammer", "shninja", "hero", "mummy"]]
  ];
  var artLoaded = {};
  function loadArtOnce(tag, stem, cb, ext) {
    if (artLoaded[tag]) return;
    artLoaded[tag] = 1;
    loadArtFile(stem, cb, ext);
  }
  function ensurePieceArt(shape) {
    if (!shape) return;
    if (shape === "doll" || shape === "pawn" || shape === "crown") {
      loadArtOnce("pc_" + shape, "tokens_" + shape, function (im) { processQuadSprites(im, shape); }, ".jpg");
      return;
    }
    if (shape === "ship" || shape === "slime" || shape === "candy" || shape === "seabulb") {
      loadArtOnce("pc_" + shape, "tokens_" + shape, function (im) { processQuadSprites(im, shape, QUAD_RGYB); }, ".jpg");
      return;
    }
    for (var i = 0; i < ART_PACKS.length; i++) {
      if (ART_PACKS[i][1].indexOf(shape) >= 0) {
        (function (pk) { loadArtOnce("pk_" + pk[0], pk[0], function (im) { processGridSprites(im, pk[1]); }, ".jpg"); })(ART_PACKS[i]);
        return;
      }
    }
  }
  function ensureAllPiecePacks() {
    ["doll", "pawn", "crown", "ship", "slime", "candy", "seabulb"].forEach(ensurePieceArt);
    ART_PACKS.forEach(function (pk) { loadArtOnce("pk_" + pk[0], pk[0], function (im) { processGridSprites(im, pk[1]); }, ".jpg"); });
  }
  function ensureBoardArt(boardId) {
    var id = String(boardId || S.board || "kingdom").split("_")[0];
    var tabNow = api.getTab ? api.getTab() : "ludo";
    var bgK = (tabNow === "snakes" && (id === "kingdom" || id === "jungle" || id === "grass")) ? "bgJungle" : (ART_BOARD_BG[id] || "");
    if (bgK && ART_BG_FILE[bgK]) loadArtOnce("bg_" + bgK, ART_BG_FILE[bgK], function (im) { ART[bgK] = im; bdKey = ""; paintBackdrop(); }, ".jpg");
    var frK = ART_BOARD_FR[id] || "";
    if (frK && ART_FR_FILE[frK]) loadArtOnce("fr_" + frK, ART_FR_FILE[frK], function (im) { processFrameArt(im, frK); }, ".jpg");
  }
  function bootArtAssets() {
    if (ART.booted) return; ART.booted = true;
    loadArtOnce("dice_skins", "dice_skins", processDiceSkins, ".png");
    loadArtOnce("center_emblems", "center_emblems", processCenterEmblems, ".png");
    loadArtOnce("center_island", "center_island", function (im) { processSingleCenter(im, "island"); }, ".png");
    loadArtOnce("sl_heads", "sl_heads", processSlHeads, ".png");
    loadArtOnce("sl_ladders", "sl_ladders", processSlLadders, ".png");
    loadArtOnce("avatars", "avatars", processAvatars, ".png");
    ensureAvatarArt(S.avatar);
    loadArtOnce("cp_roles", "cp_roles", processCpRoles, ".png");
    ensureBoardArt(S.board);
    ensurePieceArt(S.piece);
    if (DICE_PACK2.indexOf(S.dice) >= 0) ensureDiceArt(S.dice);
  }
  function pickQuadSprite(list, color, maxDistSq) {
    if (!list || !list.length) return null;
    var s = String(color || "").trim(), rgb = null, m;
    if ((m = /^#?([0-9a-f]{6})$/i.exec(s))) rgb = [parseInt(m[1].substr(0, 2), 16), parseInt(m[1].substr(2, 2), 16), parseInt(m[1].substr(4, 2), 16)];
    else if ((m = /^#([0-9a-f]{3})$/i.exec(s))) rgb = [parseInt(m[1][0] + m[1][0], 16), parseInt(m[1][1] + m[1][1], 16), parseInt(m[1][2] + m[1][2], 16)];
    else if ((m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(s))) rgb = [+m[1], +m[2], +m[3]];
    if (!rgb) rgb = [62, 207, 142];
    var best = list[0], bestD = 1e9, i;
    for (i = 0; i < list.length; i++) {
      var t = list[i].rgb, d = (rgb[0] - t[0]) * (rgb[0] - t[0]) + (rgb[1] - t[1]) * (rgb[1] - t[1]) + (rgb[2] - t[2]) * (rgb[2] - t[2]);
      if (d < bestD) { bestD = d; best = list[i]; }
    }
    if (maxDistSq != null && bestD > maxDistSq) return null;
    return best.cv;
  }
  function frameArtInfo(b) {
    var id = String((b && b.id) || "").split("_")[0];
    var MAP = {
      kingdom: "scroll", wood: "scroll", jungle: "scroll",
      gold: "palace", diwali: "palace", marble: "palace", desert: "palace", jade: "palace", felt: "palace",
      cyber: "cyber", disco: "cyber", retro: "cyber", aurora: "cyber", galaxy: "cyber", toxic: "cyber",
      sakura: "sakura", cloud: "sakura",
      lava: "forge", steampunk: "forge",
      ocean: "ocean", glacier: "ocean"
    };
    var k = MAP[id];
    return (k && ART[k]) ? { key: k, cv: ART[k] } : null;
  }

  var kNoiseCv = null;

  function kNoisePat(ctx) {   /* tiny cached grain tile, gives the kingdom board a real material feel */

    try {

      if (!kNoiseCv) {

        var nc = document.createElement("canvas"); nc.width = nc.height = 128; var cc = nc.getContext("2d"), id = cc.createImageData(128, 128), sd = 99, k, v;

        for (k = 0; k < id.data.length; k += 4) { sd = (sd * 1664525 + 1013904223) % 4294967296; v = sd >>> 24; id.data[k] = id.data[k + 1] = id.data[k + 2] = v < 128 ? 20 : 255; id.data[k + 3] = Math.abs(v - 128) > 104 ? 30 : 0; }

        cc.putImageData(id, 0, 0); kNoiseCv = nc;

      }

      return ctx.createPattern(kNoiseCv, "repeat");

    } catch (e) { return null; }

  }

  function paintBoardBg(ctx, x, y, w, h, radius, boardId) {
    if (!ctx) return;
    var b = getBoard(boardId), r = radius == null ? Math.min(w, h) * 0.04 : radius, g, i, j, n, st;
    var fInfo = (!S.frameArt || (b.customColors && (b.customColors.base || b.customColors.frame))) ? null : frameArtInfo(b);
    if (fInfo) {
      ctx.save();
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      ctx.shadowColor = "rgba(18,4,30,.55)"; ctx.shadowBlur = w * 0.04; ctx.shadowOffsetY = h * 0.015;
      ctx.drawImage(fInfo.cv, x, y, w, h);
      ctx.restore();
      return;
    }
    ctx.save();
    rr(ctx, x, y, w, h, r);
    g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, b.base); g.addColorStop(1, b.base2);
    ctx.fillStyle = g; ctx.fill(); ctx.clip();
    if (b.tex === "kingdom") {
      var ksd = 7771, krnd = function () { ksd = (ksd * 1664525 + 1013904223) % 4294967296; return ksd / 4294967296; };
      var np = 9, pw = w / np, px, gx, kx, ky;
      for (i = 0; i < np; i++) {
        px = x + i * pw;
        g = ctx.createLinearGradient(px, 0, px + pw, 0);
        g.addColorStop(0, i % 2 ? "rgba(255,214,160,0.11)" : "rgba(0,0,0,0.13)"); g.addColorStop(0.5, "rgba(255,230,190,0.06)"); g.addColorStop(1, "rgba(0,0,0,0.17)");
        ctx.fillStyle = g; ctx.fillRect(px, y, pw, h);
        ctx.lineWidth = Math.max(0.6, w * 0.0016);
        for (j = 0; j < 8; j++) {
          gx = px + pw * (0.08 + krnd() * 0.84); ctx.strokeStyle = krnd() < 0.55 ? "rgba(40,18,6,0.24)" : "rgba(255,210,150,0.11)";
          ctx.beginPath(); ctx.moveTo(gx, y); ctx.bezierCurveTo(gx + (krnd() - 0.5) * pw * 0.5, y + h * 0.33, gx + (krnd() - 0.5) * pw * 0.5, y + h * 0.66, gx + (krnd() - 0.5) * pw * 0.3, y + h); ctx.stroke();
        }
        if (krnd() < 0.4) {
          kx = px + pw * (0.28 + krnd() * 0.44); ky = y + h * (0.1 + krnd() * 0.8);
          for (j = 3; j > 0; j--) { ctx.strokeStyle = "rgba(40,18,6," + (0.1 + 0.07 * j).toFixed(2) + ")"; ctx.lineWidth = Math.max(0.8, w * 0.002); ctx.beginPath(); ctx.ellipse(kx, ky, pw * 0.05 * j, pw * 0.1 * j, 0, 0, TAU); ctx.stroke(); }
        }
        ctx.fillStyle = "rgba(20,8,2,0.4)"; ctx.fillRect(px - w * 0.0012, y, w * 0.0024, h);
        ctx.fillStyle = "rgba(255,225,180,0.14)"; ctx.fillRect(px + w * 0.0012, y, w * 0.001, h);
      }
      /* carved parchment frame */
      ctx.lineWidth = w * 0.034; ctx.strokeStyle = "#e6c3a0"; rr(ctx, x + w * 0.017, y + h * 0.017, w * 0.966, h * 0.966, r * 0.8); ctx.stroke();
      ctx.lineWidth = Math.max(1.5, w * 0.006); ctx.strokeStyle = "rgba(110,60,35,0.6)"; rr(ctx, x + w * 0.034, y + h * 0.034, w * 0.932, h * 0.932, r * 0.7); ctx.stroke();
      ctx.lineWidth = Math.max(1, w * 0.004); ctx.strokeStyle = "rgba(255,244,228,0.85)"; rr(ctx, x + w * 0.004, y + h * 0.004, w * 0.992, h * 0.992, r); ctx.stroke();
      ctx.strokeStyle = "rgba(160,90,60,0.5)"; ctx.lineWidth = Math.max(1.5, w * 0.005);
      var kc = [[0.045, 0.045, 0], [0.955, 0.045, 1], [0.045, 0.955, 2], [0.955, 0.955, 3]];
      for (i = 0; i < 4; i++) { ctx.beginPath(); for (j = 0; j < 44; j++) { var ka = j * 0.27 + kc[i][2] * 1.57, kr = w * 0.0012 * j; if (j) ctx.lineTo(x + kc[i][0] * w + Math.cos(ka) * kr, y + kc[i][1] * h + Math.sin(ka) * kr); else ctx.moveTo(x + kc[i][0] * w, y + kc[i][1] * h); } ctx.stroke(); }
      /* 2.5D notched parchment scroll edges + 3D curled bottom-left corner */
      ctx.fillStyle = "rgba(45,18,12,0.52)";
      [[0.46, 0.008], [0.64, 0.006], [0.992, 0.33], [0.008, 0.6], [0.54, 0.992]].forEach(function (nt) {
        ctx.beginPath(); ctx.moveTo(x + nt[0] * w - w * 0.013, y + nt[1] * h);
        ctx.lineTo(x + nt[0] * w, y + nt[1] * h + (nt[1] < 0.5 ? h * 0.018 : -h * 0.018));
        ctx.lineTo(x + nt[0] * w + w * 0.013, y + nt[1] * h); ctx.closePath(); ctx.fill();
      });
      var cs = w * 0.135, bx = x + w * 0.01, by = y + h * 0.99;
      ctx.save();
      ctx.fillStyle = "rgba(30,8,20,0.42)";
      ctx.beginPath(); ctx.moveTo(bx, by - cs * 1.06); ctx.quadraticCurveTo(bx + cs * 0.65, by - cs * 0.45, bx + cs * 1.12, by);
      ctx.lineTo(bx + cs * 0.18, by); ctx.closePath(); ctx.fill();
      var cg = ctx.createLinearGradient(bx, by - cs, bx + cs, by);
      cg.addColorStop(0, "#fff2dc"); cg.addColorStop(0.55, "#d8a87c"); cg.addColorStop(1, "#8c5736");
      ctx.fillStyle = cg; ctx.strokeStyle = "#6e3d22"; ctx.lineWidth = Math.max(1.2, w * 0.004);
      ctx.beginPath(); ctx.moveTo(bx, by - cs); ctx.quadraticCurveTo(bx + cs * 0.46, by - cs * 0.65, bx + cs, by);
      ctx.quadraticCurveTo(bx + cs * 0.36, by - cs * 0.12, bx, by - cs); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      var kn = kNoisePat(ctx); if (kn) { ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = kn; ctx.fillRect(x, y, w, h); ctx.restore(); }
    } else if (b.tex === "marble") {
      ctx.strokeStyle = "rgba(180,140,80,0.2)"; ctx.lineWidth = Math.max(1, w * 0.003);
      for (i = 0; i < 12; i++) {
        ctx.beginPath(); ctx.moveTo(x + (i / 12) * w, y);
        ctx.bezierCurveTo(x + ((i + 3) % 12) / 12 * w, y + h * 0.35, x + ((i + 9) % 12) / 12 * w, y + h * 0.7, x + ((i + 5) % 12) / 12 * w, y + h);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(217,119,6,0.45)"; ctx.lineWidth = Math.max(1.5, w * 0.005);
      rr(ctx, x + w * 0.022, y + h * 0.022, w * 0.956, h * 0.956, r * 0.78); ctx.stroke();
    } else if (b.tex === "pirate") {
      /* Pirate Lagoon sunlit ocean waves & subtle foam sparkles */
      ctx.strokeStyle = "rgba(186,230,253,0.28)"; ctx.lineWidth = Math.max(1.3, w * 0.004);
      for (i = 1; i < 8; i++) {
        var pwy = y + (i / 8) * h; ctx.beginPath();
        for (j = 0; j <= 14; j++) { var pwx = x + (j / 14) * w, poy = Math.sin(j * 0.95 + i * 1.1) * h * 0.016; if (j) ctx.lineTo(pwx, pwy + poy); else ctx.moveTo(pwx, pwy + poy); }
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(253,224,71,0.34)"; ctx.lineWidth = Math.max(1.4, w * 0.004);
      rr(ctx, x + w * 0.022, y + h * 0.022, w * 0.956, h * 0.956, r * 0.76); ctx.stroke();
    } else if (b.tex === "diwali") {
      g = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.04, x + w / 2, y + h / 2, w * 0.65);
      g.addColorStop(0, "rgba(251,191,36,0.3)"); g.addColorStop(1, "rgba(251,191,36,0)");
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "rgba(251,191,36,0.28)"; ctx.lineWidth = Math.max(1.2, w * 0.004);
      for (i = 0; i < 12; i++) { var da = i * TAU / 12; ctx.beginPath(); ctx.moveTo(x + w / 2, y + h / 2); ctx.lineTo(x + w / 2 + Math.cos(da) * w * 0.48, y + h / 2 + Math.sin(da) * h * 0.48); ctx.stroke(); }
      rr(ctx, x + w * 0.022, y + h * 0.022, w * 0.956, h * 0.956, r * 0.78); ctx.stroke();
    } else if (b.tex === "disco") {
      n = 15; st = w / n;
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? "rgba(232,121,249,0.12)" : "rgba(34,211,238,0.1)";
        ctx.fillRect(x + i * st, y + j * st, st, st);
      }
    } else if (b.tex === "jade") {
      ctx.strokeStyle = "rgba(251,191,36,0.36)"; ctx.lineWidth = Math.max(1.4, w * 0.004);
      rr(ctx, x + w * 0.024, y + h * 0.024, w * 0.952, h * 0.952, r * 0.75); ctx.stroke();
      ctx.strokeStyle = "rgba(52,211,153,0.16)";
      for (i = 1; i < 6; i++) { ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w * i * 0.1, 0, TAU); ctx.stroke(); }
    } else if (b.tex === "cloud") {
      ctx.fillStyle = "rgba(255,255,255,0.48)";
      [[0.18, 0.2, 0.11], [0.82, 0.18, 0.1], [0.22, 0.82, 0.12], [0.8, 0.84, 0.09]].forEach(function (cl) {
        ctx.beginPath(); ctx.arc(x + cl[0] * w, y + cl[1] * h, w * cl[2], 0, TAU);
        ctx.arc(x + (cl[0] + 0.06) * w, y + cl[1] * h, w * cl[2] * 0.78, 0, TAU); ctx.fill();
      });
    } else if (b.tex === "steampunk") {
      ctx.strokeStyle = "rgba(217,119,6,0.32)"; ctx.lineWidth = Math.max(1.5, w * 0.005);
      [[0.08, 0.08], [0.92, 0.08], [0.08, 0.92], [0.92, 0.92]].forEach(function (gr) {
        ctx.beginPath(); ctx.arc(x + gr[0] * w, y + gr[1] * h, w * 0.055, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + gr[0] * w, y + gr[1] * h, w * 0.02, 0, TAU); ctx.stroke();
      });
      rr(ctx, x + w * 0.024, y + h * 0.024, w * 0.952, h * 0.952, r * 0.74); ctx.stroke();
    } else if (b.tex === "autumn") {
      /* Autumn Meadow chunky 3D wooden board base */
      ctx.strokeStyle = "rgba(40,18,4,0.22)"; ctx.lineWidth = Math.max(1.2, w * 0.005);
      for (i = 0; i < 12; i++) {
        var ayy = y + (i / 12) * h;
        ctx.beginPath(); ctx.moveTo(x, ayy); ctx.lineTo(x + w, ayy + Math.sin(i) * h * 0.01); ctx.stroke();
      }
      ctx.strokeStyle = "#9a5b2c"; ctx.lineWidth = Math.max(4, w * 0.018);
      rr(ctx, x + w * 0.012, y + h * 0.012, w * 0.976, h * 0.976, r * 0.85); ctx.stroke();
    } else if (b.tex === "egypt") {
      /* Pharaoh's Tomb carved sandstone temple base + golden hieroglyph rim */
      ctx.strokeStyle = "rgba(69,26,3,0.22)"; ctx.lineWidth = Math.max(1.2, w * 0.004);
      for (i = 1; i < 12; i++) {
        var eyy = y + (i / 12) * h;
        ctx.beginPath(); ctx.moveTo(x, eyy); ctx.lineTo(x + w, eyy); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(253,224,71,0.58)"; ctx.lineWidth = Math.max(2.5, w * 0.01);
      rr(ctx, x + w * 0.015, y + h * 0.015, w * 0.97, h * 0.97, r * 0.85); ctx.stroke();
    } else if (b.tex === "sweet") {
      /* Candy Kingdom pastel sprinkle frosting base + wafer chocolate edge */
      for (i = 0; i < 12; i++) for (j = 0; j < 12; j++) {
        ctx.fillStyle = (i + j) % 2 ? "rgba(244,114,182,0.16)" : "rgba(56,189,248,0.14)";
        ctx.beginPath(); ctx.arc(x + (i + 0.5) * w / 12, y + (j + 0.5) * h / 12, w * 0.016, 0, TAU); ctx.fill();
      }
      ctx.strokeStyle = "#78350f"; ctx.lineWidth = Math.max(3.5, w * 0.014);
      rr(ctx, x + w * 0.012, y + h * 0.012, w * 0.976, h * 0.976, r * 0.86); ctx.stroke();
    } else if (b.tex === "reef") {
      /* Deep Ocean Reef: streaming top sunbeams & caustic depth shimmer */
      for (i = 0; i < 4; i++) {
        var rx0 = x + w * (0.14 + i * 0.24);
        var rg0 = ctx.createLinearGradient(rx0, y, rx0 + w * 0.08, y + h * 0.72);
        rg0.addColorStop(0, "rgba(186,230,253,0.22)"); rg0.addColorStop(1, "rgba(186,230,253,0)");
        ctx.fillStyle = rg0;
        ctx.beginPath(); ctx.moveTo(rx0 - w * 0.05, y); ctx.lineTo(rx0 + w * 0.06, y); ctx.lineTo(rx0 + w * 0.16, y + h * 0.78); ctx.lineTo(rx0 - w * 0.02, y + h * 0.78); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = "rgba(103,232,249,0.26)"; ctx.lineWidth = Math.max(1.2, w * 0.004);
      rr(ctx, x + w * 0.018, y + h * 0.018, w * 0.964, h * 0.964, r * 0.8); ctx.stroke();
    } else if (b.tex === "raft") {
      /* Tropical Raft sparkling turquoise caustic water */
      ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = Math.max(1.4, w * 0.004);
      for (i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(x + ((i * 0.37 + 0.08) % 1) * w, y + ((i * 0.61 + 0.12) % 1) * h, w * (0.08 + (i % 3) * 0.03), 0, TAU);
        ctx.stroke();
      }
    } else if (b.tex === "classic") {
      ctx.strokeStyle = "rgba(30,41,59,0.22)"; ctx.lineWidth = Math.max(1.5, w * 0.005);
      rr(ctx, x + w * 0.018, y + h * 0.018, w * 0.964, h * 0.964, r * 0.82); ctx.stroke();
    } else if (b.tex === "wood") {
      ctx.strokeStyle = "rgba(40,20,5,0.16)"; ctx.lineWidth = Math.max(1, w * 0.004);
      for (i = 0; i < 18; i++) {
        var yy = y + (i / 18) * h;
        ctx.beginPath(); ctx.moveTo(x, yy);
        ctx.bezierCurveTo(x + w * 0.33, yy + Math.sin(i * 1.4) * h * 0.025, x + w * 0.66, yy - Math.cos(i) * h * 0.025, x + w, yy + Math.sin(i) * h * 0.015);
        ctx.stroke();
      }
    } else if (b.tex === "felt") {
      ctx.strokeStyle = "rgba(255,255,255,0.06)"; ctx.lineWidth = 1;
      for (i = 0; i < w + h; i += Math.max(8, w * 0.03)) { ctx.beginPath(); ctx.moveTo(x + i, y); ctx.lineTo(x, y + i); ctx.stroke(); }
      ctx.strokeStyle = alpha(b.accent, 0.45); ctx.lineWidth = Math.max(1.5, w * 0.004); ctx.setLineDash([6, 5]);
      rr(ctx, x + w * 0.02, y + h * 0.02, w * 0.96, h * 0.96, r * 0.8); ctx.stroke(); ctx.setLineDash([]);
    } else if (b.tex === "waves") {
      ctx.strokeStyle = alpha(b.glow, 0.14); ctx.lineWidth = Math.max(1.2, w * 0.004);
      for (i = 1; i < 9; i++) {
        var wy = y + (i / 9) * h; ctx.beginPath();
        for (j = 0; j <= 16; j++) { var wx = x + (j / 16) * w, oy = Math.sin(j * 0.9 + i) * h * 0.018; if (j) ctx.lineTo(wx, wy + oy); else ctx.moveTo(wx, wy + oy); }
        ctx.stroke();
      }
    } else if (b.tex === "filigree") {
      ctx.strokeStyle = alpha(b.accent, 0.26); ctx.lineWidth = Math.max(1.2, w * 0.004);
      rr(ctx, x + w * 0.025, y + h * 0.025, w * 0.95, h * 0.95, r * 0.75); ctx.stroke();
      var cs = [[x + w * 0.05, y + h * 0.05], [x + w * 0.95, y + h * 0.05], [x + w * 0.05, y + h * 0.95], [x + w * 0.95, y + h * 0.95]];
      for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cs[i][0], cs[i][1], w * 0.06, 0, TAU); ctx.stroke(); }
    } else if (b.tex === "sakura") {
      var pts = [[0.14, 0.18], [0.84, 0.14], [0.22, 0.82], [0.86, 0.78], [0.5, 0.12], [0.5, 0.88]];
      ctx.fillStyle = "rgba(244,114,182,0.24)";
      for (i = 0; i < pts.length; i++) {
        ctx.save(); ctx.translate(x + pts[i][0] * w, y + pts[i][1] * h); ctx.rotate(i * 1.1);
        for (j = 0; j < 5; j++) { ctx.rotate(TAU / 5); ctx.beginPath(); ctx.ellipse(0, -w * 0.024, w * 0.011, w * 0.02, 0, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
    } else if (b.tex === "lava") {
      g = ctx.createRadialGradient(x + w * 0.5, y + h * 0.5, w * 0.05, x + w * 0.5, y + h * 0.5, w * 0.75);
      g.addColorStop(0, "rgba(249,115,22,0.28)"); g.addColorStop(0.55, "rgba(220,38,38,0.12)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "rgba(251,146,60,0.28)"; ctx.lineWidth = Math.max(1.5, w * 0.005);
      ctx.beginPath(); ctx.moveTo(x, y + h * 0.25); ctx.lineTo(x + w * 0.3, y + h * 0.42); ctx.lineTo(x + w * 0.65, y + h * 0.34); ctx.lineTo(x + w, y + h * 0.62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + w * 0.18, y + h); ctx.lineTo(x + w * 0.48, y + h * 0.68); ctx.lineTo(x + w * 0.82, y + h * 0.8); ctx.stroke();
    } else if (b.tex === "aurora") {
      var a1 = ctx.createRadialGradient(x + w * 0.2, y + h * 0.2, 0, x + w * 0.2, y + h * 0.2, w * 0.7);
      a1.addColorStop(0, "rgba(45,212,191,0.3)"); a1.addColorStop(1, "rgba(45,212,191,0)");
      ctx.fillStyle = a1; ctx.fillRect(x, y, w, h);
      var a2 = ctx.createRadialGradient(x + w * 0.82, y + h * 0.78, 0, x + w * 0.82, y + h * 0.78, w * 0.7);
      a2.addColorStop(0, "rgba(168,85,247,0.32)"); a2.addColorStop(1, "rgba(168,85,247,0)");
      ctx.fillStyle = a2; ctx.fillRect(x, y, w, h);
    } else if (b.tex === "grass") {
      n = 10; st = w / n;
      for (i = 0; i < n; i += 2) { ctx.fillStyle = "rgba(255,255,255,0.07)"; ctx.fillRect(x + i * st, y, st, h); }
      var sd = 12345, rnd = function () { sd = (sd * 1664525 + 1013904223) % 4294967296; return sd / 4294967296; };
      var nb = Math.round(Math.min(170, w / 3));
      ctx.lineCap = "round"; ctx.lineWidth = Math.max(1, w * 0.004);
      for (i = 0; i < nb; i++) {
        var bx = x + rnd() * w, by = y + rnd() * h, bl = w * (0.012 + rnd() * 0.02), lean = (rnd() - 0.5) * bl;
        ctx.strokeStyle = rnd() < 0.55 ? "rgba(21,128,61,0.42)" : "rgba(217,249,157,0.45)";
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + lean * 0.3, by - bl * 0.6, bx + lean, by - bl); ctx.stroke();
      }
      var fcol = ["#ffffff", "#fde047", "#f9a8d4", "#fdba74"], nf = Math.round(Math.min(24, w / 16));
      for (i = 0; i < nf; i++) {
        var fx = x + rnd() * w, fy = y + rnd() * h, fr = w * (0.006 + rnd() * 0.006);
        ctx.save(); ctx.translate(fx, fy); ctx.globalAlpha = 0.8; ctx.fillStyle = fcol[i % 4];
        for (j = 0; j < 5; j++) { ctx.rotate(TAU / 5); ctx.beginPath(); ctx.arc(0, -fr, fr * 0.8, 0, TAU); ctx.fill(); }
        ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.arc(0, 0, fr * 0.6, 0, TAU); ctx.fill(); ctx.restore();
      }
    } else if (b.tex === "pixel") {
      n = 15; st = w / n; ctx.strokeStyle = "rgba(74,222,128,0.14)"; ctx.lineWidth = 1; ctx.beginPath();
      for (i = 1; i < n; i++) { ctx.moveTo(x + i * st, y); ctx.lineTo(x + i * st, y + h); }
      for (i = 1; i * st < h; i++) { ctx.moveTo(x, y + i * st); ctx.lineTo(x + w, y + i * st); }
      ctx.stroke();
    }

    if (b.modern) {
      if (b.tex === "grid") {
        n = 12; st = w / n; ctx.strokeStyle = alpha(b.glow, b.dark ? 0.11 : 0.12); ctx.lineWidth = 1; ctx.beginPath();
        for (i = 1; i < n; i++) { ctx.moveTo(x + i * st, y); ctx.lineTo(x + i * st, y + h); }
        for (i = 1; i * st < h; i++) { ctx.moveTo(x, y + i * st); ctx.lineTo(x + w, y + i * st); }
        ctx.stroke();
      }
      g = ctx.createRadialGradient(x + w * 0.85, y + h * 0.1, 0, x + w * 0.85, y + h * 0.1, Math.max(w, h) * 0.72);
      g.addColorStop(0, alpha(b.glow, 0.24)); g.addColorStop(1, alpha(b.glow, 0));
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else {
      g = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.3, x + w / 2, y + h / 2, Math.max(w, h) * 0.8);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.24)");
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    }
    ctx.restore();

    ctx.save(); rr(ctx, x, y, w, h, r);
    if (b.modern) {
      ctx.strokeStyle = alpha(b.accent, 0.85); ctx.lineWidth = Math.max(1.5, w * 0.007);
      ctx.shadowColor = alpha(b.glow, 0.9); ctx.shadowBlur = Math.max(6, w * 0.022);
    } else {
      ctx.strokeStyle = b.frame; ctx.lineWidth = Math.max(3, w * 0.014);
    }
    ctx.stroke(); ctx.restore();
  }


  var PV_TC = {
    hearts: ["#fb7185", "#f472b6"], bubbles: ["#bae6fd", "#7dd3fc"], leaves: ["#4ade80", "#86efac", "#22c55e"],
    snow: ["#ffffff", "#e0f2fe"], confetti: ["#f43f5e", "#facc15", "#38bdf8", "#4ade80"]
  };
  var CUTE_IDS = ["cat", "bear", "bunny", "panda", "penguin", "duck", "ghost", "robot", "wizard", "ninja", "dino", "fox", "alien", "dragon"];

  function drawCute(ctx, shape, color, lt, md, dk, haloFill) {
    var g, i;
    function C(x, y, r, f) { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    function E(x, y, rx, ry, f, rot) { ctx.fillStyle = f; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); ctx.fill(); }
    function eyes(y, dx, r) {
      C(-dx, y, r, "#111827"); C(dx, y, r, "#111827");
      C(-dx + r * 0.32, y - r * 0.34, r * 0.38, "#fff"); C(dx + r * 0.32, y - r * 0.34, r * 0.38, "#fff");
    }
    function cheeks(y, dx, r) { E(-dx, y, r, r * 0.62, "rgba(251,113,133,.6)"); E(dx, y, r, r * 0.62, "rgba(251,113,133,.6)"); }
    function smile(y, w) {
      ctx.strokeStyle = "#111827"; ctx.lineWidth = 0.04; ctx.beginPath();
      ctx.moveTo(-w, y); ctx.quadraticCurveTo(-w * 0.5, y + w * 0.9, 0, y); ctx.quadraticCurveTo(w * 0.5, y + w * 0.9, w, y); ctx.stroke();
    }
    function pedestal() {
      var bg = ctx.createLinearGradient(-0.7, 0, 0.7, 0);
      bg.addColorStop(0, dk); bg.addColorStop(0.4, lt); bg.addColorStop(1, dk);
      ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 0.56, 0.62, 0.17, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 0.04; ctx.stroke();
    }
    function bodyGrad(cx, cy, r) {
      var q = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r * 1.15);
      q.addColorStop(0, lt); q.addColorStop(0.55, color); q.addColorStop(1, dk); return q;
    }
    function shine(x, y, rx, ry) { E(x, y, rx, ry, "rgba(255,255,255,.55)", -0.6); }
    function star5(x, y, R, f) {
      ctx.fillStyle = f; ctx.beginPath();
      for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rd = i % 2 ? R * 0.45 : R; if (i) ctx.lineTo(x + Math.cos(a) * rd, y + Math.sin(a) * rd); else ctx.moveTo(x + Math.cos(a) * rd, y + Math.sin(a) * rd); }
      ctx.closePath(); ctx.fill();
    }

    if (shape === "cat") {
      pedestal();
      haloFill(function () {
        ctx.beginPath(); ctx.arc(0, -0.04, 0.58, 0, TAU);
        ctx.moveTo(-0.56, -0.16); ctx.lineTo(-0.5, -0.8); ctx.lineTo(-0.1, -0.5); ctx.closePath();
        ctx.moveTo(0.56, -0.16); ctx.lineTo(0.1, -0.5); ctx.lineTo(0.5, -0.8); ctx.closePath();
      }, bodyGrad(0, -0.04, 0.58));
      ctx.fillStyle = "#fda4af";
      ctx.beginPath(); ctx.moveTo(-0.47, -0.3); ctx.lineTo(-0.45, -0.64); ctx.lineTo(-0.2, -0.46); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0.47, -0.3); ctx.lineTo(0.2, -0.46); ctx.lineTo(0.45, -0.64); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = alpha(dk, 0.55); ctx.lineWidth = 0.045;
      for (i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 0.13, -0.58 + Math.abs(i) * 0.05); ctx.lineTo(i * 0.13, -0.42 + Math.abs(i) * 0.03); ctx.stroke(); }
      eyes(-0.05, 0.24, 0.1); cheeks(0.13, 0.38, 0.1);
      ctx.fillStyle = "#fb7185"; ctx.beginPath(); ctx.moveTo(-0.06, 0.05); ctx.lineTo(0.06, 0.05); ctx.lineTo(0, 0.12); ctx.closePath(); ctx.fill();
      smile(0.14, 0.12);
      ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 0.03;
      ctx.beginPath(); ctx.moveTo(-0.42, 0.05); ctx.lineTo(-0.72, 0.0); ctx.moveTo(-0.42, 0.14); ctx.lineTo(-0.72, 0.18);
      ctx.moveTo(0.42, 0.05); ctx.lineTo(0.72, 0.0); ctx.moveTo(0.42, 0.14); ctx.lineTo(0.72, 0.18); ctx.stroke();
      shine(-0.28, -0.33, 0.11, 0.06);
    } else if (shape === "bear") {
      pedestal();
      haloFill(function () {
        ctx.beginPath(); ctx.arc(0, -0.02, 0.56, 0, TAU);
        ctx.moveTo(-0.2, -0.5); ctx.arc(-0.4, -0.5, 0.2, 0, TAU);
        ctx.moveTo(0.6, -0.5); ctx.arc(0.4, -0.5, 0.2, 0, TAU);
      }, bodyGrad(0, -0.02, 0.56));
      C(-0.4, -0.5, 0.1, "rgba(255,205,185,.85)"); C(0.4, -0.5, 0.1, "rgba(255,205,185,.85)");
      E(0, 0.12, 0.24, 0.18, "#fef3e2");
      E(0, 0.04, 0.07, 0.05, "#3b1d0e");
      ctx.strokeStyle = "#3b1d0e"; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0, 0.08); ctx.lineTo(0, 0.14); ctx.stroke();
      smile(0.14, 0.09);
      eyes(-0.12, 0.22, 0.085); cheeks(0.08, 0.4, 0.09);
      shine(-0.26, -0.34, 0.11, 0.06);
    } else if (shape === "bunny") {
      pedestal();
      haloFill(function () {
        ctx.beginPath(); ctx.arc(0, 0.08, 0.48, 0, TAU);
        ctx.moveTo(-0.13, -0.46); ctx.ellipse(-0.26, -0.46, 0.13, 0.38, 0, 0, TAU);
        ctx.moveTo(0.39, -0.46); ctx.ellipse(0.26, -0.46, 0.13, 0.38, 0, 0, TAU);
      }, bodyGrad(0, -0.1, 0.65));
      E(-0.26, -0.44, 0.065, 0.26, "#fda4af"); E(0.26, -0.44, 0.065, 0.26, "#fda4af");
      eyes(0.03, 0.2, 0.085); cheeks(0.17, 0.34, 0.09);
      E(0, 0.12, 0.05, 0.035, "#fb7185"); smile(0.17, 0.09);
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 0.02;
      ctx.fillRect(-0.05, 0.2, 0.045, 0.08); ctx.strokeRect(-0.05, 0.2, 0.045, 0.08);
      ctx.fillRect(0.005, 0.2, 0.045, 0.08); ctx.strokeRect(0.005, 0.2, 0.045, 0.08);
    } else if (shape === "panda") {
      pedestal();
      var pg = ctx.createRadialGradient(-0.2, -0.3, 0.05, 0, -0.02, 0.65);
      pg.addColorStop(0, "#ffffff"); pg.addColorStop(0.6, "#f1f5f9"); pg.addColorStop(1, "#94a3b8");
      haloFill(function () {
        ctx.beginPath(); ctx.arc(0, -0.02, 0.56, 0, TAU);
        ctx.moveTo(-0.2, -0.5); ctx.arc(-0.4, -0.5, 0.2, 0, TAU);
        ctx.moveTo(0.6, -0.5); ctx.arc(0.4, -0.5, 0.2, 0, TAU);
      }, pg);
      C(-0.4, -0.5, 0.16, "#1f2937"); C(0.4, -0.5, 0.16, "#1f2937");
      E(-0.2, -0.06, 0.13, 0.17, "#1f2937", 0.45); E(0.2, -0.06, 0.13, 0.17, "#1f2937", -0.45);
      C(-0.2, -0.08, 0.055, "#fff"); C(0.2, -0.08, 0.055, "#fff");
      C(-0.19, -0.07, 0.03, "#111827"); C(0.19, -0.07, 0.03, "#111827");
      E(0, 0.1, 0.07, 0.045, "#111827"); smile(0.16, 0.1); cheeks(0.14, 0.38, 0.085);
      ctx.fillStyle = color; ctx.strokeStyle = dk; ctx.lineWidth = 0.035;
      ctx.beginPath(); ctx.moveTo(0, 0.47); ctx.lineTo(-0.22, 0.35); ctx.lineTo(-0.22, 0.59); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0.47); ctx.lineTo(0.22, 0.35); ctx.lineTo(0.22, 0.59); ctx.closePath(); ctx.fill(); ctx.stroke();
      C(0, 0.47, 0.06, lt);
    } else if (shape === "penguin") {
      E(-0.22, 0.6, 0.17, 0.07, "#fb923c"); E(0.22, 0.6, 0.17, 0.07, "#fb923c");
      haloFill(function () { ctx.beginPath(); ctx.ellipse(0, -0.02, 0.52, 0.64, 0, 0, TAU); }, bodyGrad(0, -0.02, 0.6));
      E(-0.54, 0.14, 0.12, 0.34, md, 0.25); E(0.54, 0.14, 0.12, 0.34, md, -0.25);
      E(0, 0.14, 0.33, 0.44, "#fffbeb");
      C(-0.17, -0.3, 0.12, "#fff"); C(0.17, -0.3, 0.12, "#fff");
      C(-0.15, -0.29, 0.065, "#111827"); C(0.15, -0.29, 0.065, "#111827");
      C(-0.13, -0.31, 0.025, "#fff"); C(0.17, -0.31, 0.025, "#fff");
      E(0, -0.12, 0.12, 0.07, "#fb923c"); E(0, -0.09, 0.09, 0.035, "#f97316");
      E(-0.3, -0.08, 0.07, 0.045, "rgba(251,113,133,.6)"); E(0.3, -0.08, 0.07, 0.045, "rgba(251,113,133,.6)");
      shine(-0.28, -0.46, 0.1, 0.055);
    } else if (shape === "duck") {
      pedestal();
      haloFill(function () {
        ctx.beginPath(); ctx.arc(0, 0.18, 0.46, 0, TAU);
        ctx.moveTo(0.34, -0.34); ctx.arc(0, -0.34, 0.34, 0, TAU);
      }, bodyGrad(0, -0.06, 0.7));
      E(-0.3, 0.24, 0.14, 0.2, "rgba(255,255,255,.28)", 0.3); E(0.3, 0.24, 0.14, 0.2, "rgba(255,255,255,.28)", -0.3);
      E(0, -0.24, 0.17, 0.09, "#fb923c"); E(0, -0.21, 0.15, 0.04, "#f97316");
      C(-0.14, -0.42, 0.06, "#111827"); C(0.14, -0.42, 0.06, "#111827");
      C(-0.12, -0.44, 0.022, "#fff"); C(0.16, -0.44, 0.022, "#fff");
      E(-0.27, -0.28, 0.07, 0.045, "rgba(251,113,133,.6)"); E(0.27, -0.28, 0.07, 0.045, "rgba(251,113,133,.6)");
      ctx.strokeStyle = lt; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.03, -0.66); ctx.quadraticCurveTo(-0.12, -0.84, 0.03, -0.8); ctx.stroke();
      shine(-0.2, -0.54, 0.09, 0.05);
    } else if (shape === "ghost") {
      var gg = ctx.createRadialGradient(-0.22, -0.4, 0.05, 0, 0, 0.8);
      gg.addColorStop(0, "#ffffff"); gg.addColorStop(0.45, lt); gg.addColorStop(1, color);
      haloFill(function () {
        ctx.beginPath(); ctx.moveTo(-0.55, 0.52); ctx.lineTo(-0.55, -0.1); ctx.arc(0, -0.1, 0.55, Math.PI, TAU); ctx.lineTo(0.55, 0.52);
        for (var k = 0; k < 3; k++) { var xa = 0.55 - k * 0.3667, xb = xa - 0.3667; ctx.quadraticCurveTo((xa + xb) / 2, 0.8, xb, 0.52); }
        ctx.closePath();
      }, gg);
      E(-0.2, -0.12, 0.09, 0.13, "#111827"); E(0.2, -0.12, 0.09, 0.13, "#111827");
      C(-0.17, -0.17, 0.03, "#fff"); C(0.23, -0.17, 0.03, "#fff");
      E(0, 0.1, 0.07, 0.09, "#111827"); E(0, 0.14, 0.04, 0.035, "#fb7185");
      cheeks(0.05, 0.36, 0.1);
      shine(-0.3, -0.42, 0.1, 0.055);
    } else if (shape === "robot") {
      pedestal();
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(0, -0.5); ctx.lineTo(0, -0.72); ctx.stroke();
      C(0, -0.76, 0.09, "#f43f5e"); C(-0.03, -0.79, 0.03, "#fff");
      haloFill(function () { rr(ctx, -0.52, -0.5, 1.04, 0.9, 0.22); }, bodyGrad(0, -0.05, 0.62));
      C(-0.52, -0.05, 0.07, "#cbd5e1"); C(0.52, -0.05, 0.07, "#cbd5e1");
      rr(ctx, -0.4, -0.3, 0.8, 0.4, 0.14); ctx.fillStyle = "#0b1020"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 0.03; ctx.stroke();
      C(-0.2, -0.1, 0.1, "#22d3ee"); C(0.2, -0.1, 0.1, "#22d3ee"); C(-0.17, -0.13, 0.035, "#fff"); C(0.23, -0.13, 0.035, "#fff");
      rr(ctx, -0.2, 0.2, 0.4, 0.1, 0.04); ctx.fillStyle = "#0b1020"; ctx.fill();
      ctx.strokeStyle = lt; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(-0.1, 0.2); ctx.lineTo(-0.1, 0.3); ctx.moveTo(0, 0.2); ctx.lineTo(0, 0.3); ctx.moveTo(0.1, 0.2); ctx.lineTo(0.1, 0.3); ctx.stroke();
      E(-0.38, 0.2, 0.07, 0.04, "rgba(251,113,133,.6)"); E(0.38, 0.2, 0.07, 0.04, "rgba(251,113,133,.6)");
    } else if (shape === "wizard") {
      haloFill(function () {
        ctx.beginPath(); ctx.arc(0, 0.16, 0.4, 0, TAU);
        ctx.moveTo(-0.5, -0.1); ctx.lineTo(0.14, -0.88); ctx.lineTo(0.5, -0.1); ctx.closePath();
        ctx.moveTo(0.64, -0.08); ctx.ellipse(0, -0.08, 0.64, 0.14, 0, 0, TAU);
      }, bodyGrad(0, -0.4, 0.8));
      C(0, 0.16, 0.34, "#fde7c8");
      ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 0.03;
      ctx.beginPath(); ctx.moveTo(-0.34, 0.16); ctx.quadraticCurveTo(-0.42, 0.58, 0, 0.66); ctx.quadraticCurveTo(0.42, 0.58, 0.34, 0.16); ctx.quadraticCurveTo(0, 0.32, -0.34, 0.16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.moveTo(-0.4, -0.22); ctx.lineTo(0.445, -0.22); ctx.lineTo(0.5, -0.1); ctx.lineTo(-0.5, -0.1); ctx.closePath(); ctx.fill();
      star5(0.02, -0.52, 0.1, "#fde047");
      C(-0.14, 0.09, 0.055, "#111827"); C(0.14, 0.09, 0.055, "#111827"); C(-0.12, 0.07, 0.02, "#fff"); C(0.16, 0.07, 0.02, "#fff");
      E(0, 0.19, 0.06, 0.045, "#fb923c"); cheeks(0.16, 0.24, 0.06);
    } else if (shape === "ninja") {
      haloFill(function () { ctx.beginPath(); ctx.arc(0, -0.02, 0.58, 0, TAU); }, bodyGrad(0, -0.02, 0.58));
      E(0, 0.1, 0.4, 0.2, "#fde7c8");
      ctx.save(); ctx.beginPath(); ctx.arc(0, -0.02, 0.58, 0, TAU); ctx.clip();
      ctx.fillStyle = "#111827"; ctx.fillRect(-0.7, -0.4, 1.4, 0.2); ctx.restore();
      ctx.fillStyle = "#111827";
      ctx.beginPath(); ctx.moveTo(0.52, -0.32); ctx.lineTo(0.86, -0.5); ctx.lineTo(0.76, -0.32); ctx.lineTo(0.88, -0.18); ctx.lineTo(0.52, -0.24); ctx.closePath(); ctx.fill();
      rr(ctx, -0.15, -0.4, 0.3, 0.2, 0.05); ctx.fillStyle = "#cbd5e1"; ctx.fill(); star5(0, -0.3, 0.07, "#475569");
      eyes(0.08, 0.17, 0.065); cheeks(0.19, 0.3, 0.06);
      shine(-0.3, -0.12, 0.09, 0.05);
    } else if (shape === "dino") {
      pedestal();
      [[-0.34, -0.36], [-0.12, -0.5], [0.12, -0.5], [0.34, -0.36]].forEach(function (sp) {
        ctx.beginPath(); ctx.moveTo(sp[0] - 0.1, sp[1] + 0.1); ctx.lineTo(sp[0], sp[1] - 0.16); ctx.lineTo(sp[0] + 0.1, sp[1] + 0.1); ctx.closePath();
        ctx.fillStyle = "#fde047"; ctx.fill(); ctx.strokeStyle = dk; ctx.lineWidth = 0.035; ctx.stroke();
      });
      haloFill(function () { rr(ctx, -0.5, -0.42, 1.0, 0.92, 0.4); }, bodyGrad(0, 0, 0.62));
      E(0, 0.3, 0.3, 0.16, "rgba(255,255,255,.38)");
      eyes(-0.08, 0.2, 0.07); C(-0.09, 0.08, 0.025, "#111827"); C(0.09, 0.08, 0.025, "#111827");
      smile(0.22, 0.2); cheeks(0.12, 0.37, 0.07); shine(-0.3, -0.28, 0.1, 0.055);
    } else if (shape === "fox") {
      pedestal();
      [-1, 1].forEach(function (sd) {
        ctx.beginPath(); ctx.moveTo(sd * 0.5, -0.12); ctx.lineTo(sd * 0.44, -0.74); ctx.lineTo(sd * 0.08, -0.4); ctx.closePath();
        ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = dk; ctx.lineWidth = 0.04; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sd * 0.4, -0.2); ctx.lineTo(sd * 0.38, -0.56); ctx.lineTo(sd * 0.16, -0.38); ctx.closePath(); ctx.fillStyle = "#fde68a"; ctx.fill();
      });
      haloFill(function () { ctx.beginPath(); ctx.arc(0, 0.02, 0.52, 0, TAU); }, bodyGrad(0, 0.02, 0.52));
      ctx.fillStyle = "#fff7ed"; ctx.beginPath(); ctx.moveTo(-0.5, 0.12); ctx.quadraticCurveTo(0, 0.7, 0.5, 0.12); ctx.quadraticCurveTo(0, -0.02, -0.5, 0.12); ctx.fill();
      eyes(-0.06, 0.2, 0.065); C(0, 0.22, 0.05, "#111827"); smile(0.3, 0.1); cheeks(0.14, 0.38, 0.06); shine(-0.28, -0.26, 0.09, 0.05);
    } else if (shape === "alien") {
      pedestal();
      ctx.strokeStyle = lt; ctx.lineWidth = 0.05;
      [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.moveTo(sd * 0.18, -0.46); ctx.lineTo(sd * 0.32, -0.74); ctx.stroke(); C(sd * 0.32, -0.76, 0.075, "#fde047"); });
      haloFill(function () { ctx.beginPath(); ctx.ellipse(0, 0, 0.5, 0.52, 0, 0, TAU); }, bodyGrad(0, 0, 0.58));
      E(-0.2, 0.02, 0.15, 0.21, "#0b1020", 0.5); E(0.2, 0.02, 0.15, 0.21, "#0b1020", -0.5);
      C(-0.15, -0.07, 0.04, "#fff"); C(0.25, -0.07, 0.04, "#fff");
      smile(0.32, 0.1); shine(-0.3, -0.3, 0.09, 0.05);
    } else if (shape === "dragon") {
      pedestal();
      [-1, 1].forEach(function (sd) {
        ctx.beginPath(); ctx.moveTo(sd * 0.38, -0.08); ctx.lineTo(sd * 0.88, -0.58); ctx.lineTo(sd * 0.76, 0.0); ctx.lineTo(sd * 0.84, 0.24); ctx.lineTo(sd * 0.5, 0.2); ctx.closePath();
        ctx.fillStyle = dk; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 0.03; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sd * 0.24, -0.5); ctx.lineTo(sd * 0.3, -0.82); ctx.lineTo(sd * 0.08, -0.52); ctx.closePath(); ctx.fillStyle = "#fde68a"; ctx.fill(); ctx.strokeStyle = dk; ctx.lineWidth = 0.03; ctx.stroke();
      });
      haloFill(function () { ctx.beginPath(); ctx.arc(0, 0.02, 0.52, 0, TAU); }, bodyGrad(0, 0.02, 0.52));
      E(0, 0.24, 0.3, 0.2, lt); C(-0.1, 0.22, 0.032, dk); C(0.1, 0.22, 0.032, dk);
      eyes(-0.1, 0.21, 0.07); smile(0.36, 0.12); shine(-0.3, -0.26, 0.1, 0.055);
    }
  }
  function drawToken(ctx, x, y, r, color, shape, style, lift) {
    if (!ctx) return;
    r = r > 0 ? r : 12; color = color || "#38bdf8"; lift = lift || 0;
    if (!has(PIECES, shape)) shape = S.piece;
    var modern = (style === "classic" || style === "modern" ? style : S.style) === "modern";
    var dk = shade(color, -0.5), md = shade(color, -0.08), lt = shade(color, 0.5), g, i, a;

    ctx.save();
    var shA = Math.max(0.1, (modern ? 0.28 : 0.34) - lift / (r * 4.5));
    var shS = Math.max(0.45, 0.82 - lift / (r * 2.8 + 1) * 0.22);
    ctx.fillStyle = "rgba(18,8,24," + (shA * 0.65).toFixed(3) + ")";
    ctx.beginPath(); ctx.ellipse(x + r * 0.06, y + r * 0.68, r * shS * 1.08, r * 0.27, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0," + Math.max(0.08, shA - lift / (r * 3)).toFixed(3) + ")";
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.63, r * shS * 0.72, r * 0.17, 0, 0, TAU); ctx.fill();

    y -= lift;
    ctx.translate(x, y);
    ctx.lineJoin = "round"; ctx.lineCap = "round";

    var spArt = S.pieceArt && S.palette !== "sunset" && ART.pieces && pickQuadSprite(ART.pieces[shape], color, 9500);
    if (spArt) {
      var isTall = shape === "doll" || shape === "pawn" || shape === "rocket" || shape === "bunny" || shape === "wizard" || shape === "ship" || shape === "hammer" || shape === "shninja" || shape === "hero" || shape === "mummy";
      var maxW = r * 2.02, maxH = r * (isTall ? 2.16 : 1.98);
      var scl = Math.min(maxW / spArt.width, maxH / spArt.height);
      var dw = spArt.width * scl, dh = spArt.height * scl;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      ctx.drawImage(spArt, -dw / 2, -dh * (isTall ? 0.64 : 0.6), dw, dh);
      ctx.restore();
      return;
    }

    if (shape === "doll") {
      var u = r, hg;
      ctx.translate(0, u * 0.14);
      function ring(cy, rx, col) {
        var h = u * 0.17, X = rx * u, Y = cy * u;
        hg = ctx.createLinearGradient(-X, 0, X, 0);
        hg.addColorStop(0, shade(col, -0.38)); hg.addColorStop(0.35, shade(col, 0.3)); hg.addColorStop(1, shade(col, -0.32));
        ctx.fillStyle = hg; ctx.strokeStyle = shade(col, -0.55); ctx.lineWidth = Math.max(0.8, u * 0.04);
        ctx.beginPath(); ctx.moveTo(-X, Y); ctx.lineTo(-X, Y + h); ctx.ellipse(0, Y + h, X, u * 0.15, 0, Math.PI, 0, true); ctx.lineTo(X, Y); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = shade(col, 0.22); ctx.beginPath(); ctx.ellipse(0, Y, X, u * 0.15, 0, 0, TAU); ctx.fill(); ctx.stroke();
      }
      ring(0.42, 0.64, dk); ring(0.27, 0.56, color); ring(0.12, 0.48, lt);
      ctx.fillStyle = shade(color, -0.12); ctx.beginPath(); ctx.ellipse(0, 0.02 * u, u * 0.3, u * 0.1, 0, 0, TAU); ctx.fill();
      var hy = -0.36 * u;
      ctx.fillStyle = "#5a2a2a"; ctx.strokeStyle = "#2d1115"; ctx.lineWidth = Math.max(1, u * 0.055);
      ctx.beginPath(); ctx.arc(-u * 0.41, hy - u * 0.2, u * 0.16, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(u * 0.41, hy - u * 0.2, u * 0.16, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, hy - u * 0.02, u * 0.47, 0, TAU); ctx.fill(); ctx.stroke();
      hg = ctx.createRadialGradient(-u * 0.12, hy - u * 0.1, u * 0.04, 0, hy, u * 0.42);
      hg.addColorStop(0, "#ffe6cf"); hg.addColorStop(1, "#f4b98f");
      ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(0, hy + u * 0.06, u * 0.38, u * 0.36, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = "#5a2a2a"; ctx.beginPath(); ctx.arc(0, hy - u * 0.02, u * 0.44, Math.PI * 1.04, Math.PI * 1.96); ctx.quadraticCurveTo(0, hy - u * 0.06, -u * 0.43, hy - u * 0.1); ctx.fill();
      [-1, 1].forEach(function (sx) {
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(sx * u * 0.16, hy + u * 0.06, u * 0.1, u * 0.12, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = "#3b2a22"; ctx.beginPath(); ctx.arc(sx * u * 0.16, hy + u * 0.08, u * 0.065, 0, TAU); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sx * u * 0.14, hy + u * 0.05, u * 0.025, 0, TAU); ctx.fill();
        ctx.fillStyle = "rgba(244,114,128,.45)"; ctx.beginPath(); ctx.ellipse(sx * u * 0.27, hy + u * 0.2, u * 0.07, u * 0.045, 0, 0, TAU); ctx.fill();
      });
      ctx.strokeStyle = "#b4533f"; ctx.lineWidth = Math.max(1, u * 0.05); ctx.beginPath(); ctx.arc(0, hy + u * 0.22, u * 0.07, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      var cy0 = hy - u * 0.36;
      hg = ctx.createLinearGradient(0, cy0 - u * 0.3, 0, cy0 + u * 0.1); hg.addColorStop(0, "#fff1a8"); hg.addColorStop(1, "#f59e0b");
      ctx.fillStyle = hg; ctx.strokeStyle = "#92400e"; ctx.lineWidth = Math.max(0.8, u * 0.045);
      ctx.beginPath(); ctx.moveTo(-u * 0.25, cy0 + u * 0.1); ctx.lineTo(-u * 0.3, cy0 - u * 0.2); ctx.lineTo(-u * 0.13, cy0 - u * 0.06); ctx.lineTo(0, cy0 - u * 0.28); ctx.lineTo(u * 0.13, cy0 - u * 0.06); ctx.lineTo(u * 0.3, cy0 - u * 0.2); ctx.lineTo(u * 0.25, cy0 + u * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2dd4bf"; ctx.beginPath(); ctx.arc(0, cy0 + u * 0.02, u * 0.06, 0, TAU); ctx.fill();
      ctx.restore();
      return;
    }

    if (shape === "pawn") {
      var u = r;
      function pBody() {
        ctx.beginPath();
        ctx.moveTo(-u * 0.58, u * 0.5);
        ctx.bezierCurveTo(-u * 0.5, u * 0.12, -u * 0.28, -u * 0.02, -u * 0.19, -u * 0.22);
        ctx.lineTo(u * 0.19, -u * 0.22);
        ctx.bezierCurveTo(u * 0.28, -u * 0.02, u * 0.5, u * 0.12, u * 0.58, u * 0.5);
        ctx.closePath();
      }
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = Math.max(1.8, u * 0.18);
      if (modern) { ctx.shadowColor = alpha(color, 0.85); ctx.shadowBlur = u * 0.55; }
      ctx.beginPath(); ctx.ellipse(0, u * 0.5, u * 0.7, u * 0.21, 0, 0, TAU); ctx.stroke();
      pBody(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -u * 0.48, u * 0.38, 0, TAU); ctx.stroke();
      ctx.shadowBlur = 0;

      g = ctx.createLinearGradient(-u * 0.7, 0, u * 0.7, 0);
      g.addColorStop(0, dk); g.addColorStop(0.35, lt); g.addColorStop(0.7, md); g.addColorStop(1, dk);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, u * 0.5, u * 0.7, u * 0.21, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = Math.max(0.8, u * 0.05); ctx.stroke();

      g = ctx.createLinearGradient(-u * 0.58, 0, u * 0.58, 0);
      g.addColorStop(0, dk); g.addColorStop(0.3, lt); g.addColorStop(0.65, md); g.addColorStop(1, dk);
      ctx.fillStyle = g; pBody(); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,.32)";
      ctx.beginPath(); ctx.ellipse(-u * 0.22, u * 0.18, u * 0.07, u * 0.24, 0.12, 0, TAU); ctx.fill();

      g = ctx.createLinearGradient(-u * 0.35, 0, u * 0.35, 0);
      g.addColorStop(0, md); g.addColorStop(0.4, lt); g.addColorStop(1, dk);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -u * 0.2, u * 0.34, u * 0.1, 0, 0, TAU); ctx.fill();

      g = ctx.createRadialGradient(-u * 0.14, -u * 0.63, u * 0.04, 0, -u * 0.48, u * 0.44);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.25, lt); g.addColorStop(0.7, md); g.addColorStop(1, dk);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -u * 0.48, u * 0.38, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.beginPath(); ctx.ellipse(-u * 0.14, -u * 0.62, u * 0.1, u * 0.065, -0.6, 0, TAU); ctx.fill();
      ctx.restore();
      return;
    }

    var sc = r * 0.88;
    ctx.scale(sc, sc);
    function haloFill(pathFn, fillStyle) {
      pathFn();
      ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.92)"; ctx.lineWidth = 0.18;
      if (modern) { ctx.shadowColor = alpha(color, 0.9); ctx.shadowBlur = sc * 0.7; }
      ctx.stroke(); ctx.restore();
      pathFn(); ctx.fillStyle = fillStyle; ctx.fill();
      ctx.strokeStyle = modern ? "rgba(255,255,255,.65)" : dk; ctx.lineWidth = 0.06; ctx.stroke();
    }

    if (shape === "crown") {
      g = ctx.createLinearGradient(-0.75, -0.7, 0.75, 0.65);
      g.addColorStop(0, lt); g.addColorStop(0.45, color); g.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath();
        ctx.moveTo(-0.68, 0.48); ctx.lineTo(-0.78, -0.32); ctx.lineTo(-0.34, 0.04);
        ctx.lineTo(0, -0.64); ctx.lineTo(0.34, 0.04); ctx.lineTo(0.78, -0.32);
        ctx.lineTo(0.68, 0.48); ctx.closePath();
      }, g);
      ctx.fillStyle = "#fde047"; ctx.fillRect(-0.64, 0.3, 1.28, 0.22);
      ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 0.05; ctx.strokeRect(-0.64, 0.3, 1.28, 0.22);
      var tips = [[-0.78, -0.36], [0, -0.68], [0.78, -0.36]];
      for (i = 0; i < 3; i++) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(tips[i][0], tips[i][1], 0.11, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "rgba(255,255,255,.9)";
      ctx.beginPath(); ctx.arc(0, 0.41, 0.08, 0, TAU); ctx.arc(-0.36, 0.41, 0.06, 0, TAU); ctx.arc(0.36, 0.41, 0.06, 0, TAU); ctx.fill();
    } else if (shape === "orb") {
      g = ctx.createRadialGradient(-0.25, -0.3, 0.06, 0, 0, 0.9);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.28, lt); g.addColorStop(0.62, color); g.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath();
        for (i = 0; i < 8; i++) { a = -Math.PI / 2 + i * TAU / 8; if (i) ctx.lineTo(Math.cos(a) * 0.78, Math.sin(a) * 0.78); else ctx.moveTo(Math.cos(a) * 0.78, Math.sin(a) * 0.78); }
        ctx.closePath();
      }, g);
      ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 0.05; ctx.beginPath();
      for (i = 0; i < 8; i++) { a = -Math.PI / 2 + i * TAU / 8; if (i) ctx.lineTo(Math.cos(a) * 0.44, Math.sin(a) * 0.44); else ctx.moveTo(Math.cos(a) * 0.44, Math.sin(a) * 0.44); }
      ctx.closePath(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.ellipse(-0.24, -0.26, 0.16, 0.09, -0.7, 0, TAU); ctx.fill();
    } else if (shape === "rocket") {
      g = ctx.createLinearGradient(-0.5, -0.8, 0.5, 0.5);
      g.addColorStop(0, lt); g.addColorStop(0.5, color); g.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath(); ctx.moveTo(0, -0.86);
        ctx.bezierCurveTo(0.45, -0.45, 0.42, 0.1, 0.34, 0.42);
        ctx.lineTo(0.68, 0.62); ctx.lineTo(0.28, 0.58); ctx.lineTo(0, 0.48); ctx.lineTo(-0.28, 0.58); ctx.lineTo(-0.68, 0.62); ctx.lineTo(-0.34, 0.42);
        ctx.bezierCurveTo(-0.42, 0.1, -0.45, -0.45, 0, -0.86); ctx.closePath();
      }, g);
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.moveTo(-0.18, 0.5); ctx.lineTo(0, 0.82); ctx.lineTo(0.18, 0.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e0f2fe"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(0, -0.14, 0.2, 0, TAU); ctx.fill(); ctx.stroke();
    } else if (shape === "shield") {
      g = ctx.createLinearGradient(-0.6, -0.75, 0.6, 0.85);
      g.addColorStop(0, lt); g.addColorStop(0.45, color); g.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath(); ctx.moveTo(0, -0.8); ctx.lineTo(0.68, -0.56); ctx.lineTo(0.62, 0.08);
        ctx.bezierCurveTo(0.56, 0.52, 0.22, 0.74, 0, 0.86); ctx.bezierCurveTo(-0.22, 0.74, -0.56, 0.52, -0.62, 0.08);
        ctx.lineTo(-0.68, -0.56); ctx.closePath();
      }, g);
      ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.moveTo(0, -0.42); ctx.lineTo(0.32, 0.02); ctx.lineTo(0, 0.44); ctx.lineTo(-0.32, 0.02); ctx.closePath(); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0.02, 0.12, 0, TAU); ctx.fill();
    } else if (shape === "bolt") {
      g = ctx.createLinearGradient(-0.6, -0.8, 0.6, 0.8);
      g.addColorStop(0, lt); g.addColorStop(0.5, color); g.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath();
        for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; var rad = i % 2 ? 0.44 : 0.88; if (i) ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); }
        ctx.closePath();
      }, g);
      ctx.fillStyle = "#fff"; ctx.beginPath();
      ctx.moveTo(0.1, -0.38); ctx.lineTo(-0.22, 0.05); ctx.lineTo(-0.02, 0.05); ctx.lineTo(-0.1, 0.42); ctx.lineTo(0.22, -0.04); ctx.lineTo(0.02, -0.04); ctx.closePath(); ctx.fill();
    } else if (shape === "hex") {
      g = ctx.createLinearGradient(-0.7, -0.7, 0.7, 0.7);
      g.addColorStop(0, lt); g.addColorStop(0.5, color); g.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath();
        for (i = 0; i < 6; i++) { a = -Math.PI / 6 + i * TAU / 6; if (i) ctx.lineTo(Math.cos(a) * 0.82, Math.sin(a) * 0.82); else ctx.moveTo(Math.cos(a) * 0.82, Math.sin(a) * 0.82); }
        ctx.closePath();
      }, g);
      ctx.fillStyle = "#0b1020"; ctx.beginPath(); ctx.arc(0, 0, 0.42, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 0.07; ctx.stroke();
      ctx.fillStyle = lt; ctx.beginPath(); ctx.arc(0, 0, 0.22, 0, TAU); ctx.fill();
    } else if (shape === "ship") {
      /* Top-down Wooden Pirate Ship with Oars & Team-Colored Skull Sail */
      ctx.strokeStyle = "#78350f"; ctx.lineWidth = 0.09;
      [-0.25, 0.05, 0.35].forEach(function (oy) {
        ctx.beginPath(); ctx.moveTo(-0.46, oy); ctx.lineTo(-0.84, oy + 0.14); ctx.moveTo(0.46, oy); ctx.lineTo(0.84, oy + 0.14); ctx.stroke();
      });
      var hgS = ctx.createLinearGradient(-0.5, 0, 0.5, 0);
      hgS.addColorStop(0, "#78350f"); hgS.addColorStop(0.45, "#d97706"); hgS.addColorStop(1, "#451a03");
      haloFill(function () {
        ctx.beginPath();
        ctx.moveTo(0, -0.88);
        ctx.bezierCurveTo(0.54, -0.45, 0.56, 0.35, 0.3, 0.78);
        ctx.lineTo(-0.3, 0.78);
        ctx.bezierCurveTo(-0.56, 0.35, -0.54, -0.45, 0, -0.88);
        ctx.closePath();
      }, hgS);
      /* deck plank lines */
      ctx.strokeStyle = "rgba(69,26,3,.45)"; ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.moveTo(-0.2, -0.58); ctx.lineTo(-0.2, 0.65); ctx.moveTo(0.2, -0.58); ctx.lineTo(0.2, 0.65); ctx.stroke();
      /* billowing team-colored square sail */
      var sgS = ctx.createLinearGradient(-0.55, -0.35, 0.55, 0.35);
      sgS.addColorStop(0, lt); sgS.addColorStop(0.5, color); sgS.addColorStop(1, dk);
      ctx.fillStyle = sgS; ctx.strokeStyle = "#fff"; ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.moveTo(-0.56, -0.26); ctx.quadraticCurveTo(0, -0.46, 0.56, -0.26);
      ctx.quadraticCurveTo(0.48, 0.05, 0.52, 0.32);
      ctx.quadraticCurveTo(0, 0.14, -0.52, 0.32);
      ctx.quadraticCurveTo(-0.48, 0.05, -0.56, -0.26); ctx.closePath();
      ctx.fill(); ctx.stroke();
      /* crisp white skull emblem on sail */
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(0, -0.04, 0.17, 0, TAU); ctx.fill();
      ctx.fillRect(-0.09, 0.06, 0.18, 0.1);
      ctx.fillStyle = "#1e293b";
      ctx.beginPath(); ctx.arc(-0.06, -0.05, 0.04, 0, TAU); ctx.arc(0.06, -0.05, 0.04, 0, TAU); ctx.fill();
      /* top pennant flag */
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, -0.84); ctx.lineTo(0.32, -0.72); ctx.lineTo(0, -0.6); ctx.closePath(); ctx.fill();
    } else if (shape === "slime") {
      /* Cute Glossy Jelly Slime with Kawaii Face */
      var slG = ctx.createRadialGradient(-0.25, -0.32, 0.08, 0, 0.06, 0.92);
      slG.addColorStop(0, "#ffffff"); slG.addColorStop(0.24, lt); slG.addColorStop(0.68, color); slG.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath();
        ctx.moveTo(-0.76, 0.32);
        ctx.bezierCurveTo(-0.82, -0.46, -0.4, -0.78, 0, -0.78);
        ctx.bezierCurveTo(0.4, -0.78, 0.82, -0.46, 0.76, 0.32);
        ctx.bezierCurveTo(0.72, 0.66, 0.38, 0.72, 0, 0.72);
        ctx.bezierCurveTo(-0.38, 0.72, -0.72, 0.66, -0.76, 0.32);
        ctx.closePath();
      }, slG);
      /* glossy jelly highlight */
      ctx.fillStyle = "rgba(255,255,255,.72)";
      ctx.beginPath(); ctx.ellipse(-0.32, -0.38, 0.19, 0.1, -0.58, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(-0.5, -0.18, 0.06, 0, TAU); ctx.fill();
      /* kawaii eyes + sparkles + rosy cheeks + happy smile */
      [-0.28, 0.28].forEach(function (ex) {
        ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(ex, 0.08, 0.12, 0, TAU); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(ex - 0.04, 0.04, 0.045, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + 0.04, 0.11, 0.022, 0, TAU); ctx.fill();
      });
      ctx.fillStyle = "rgba(251,113,133,.52)";
      ctx.beginPath(); ctx.ellipse(-0.46, 0.24, 0.11, 0.06, 0, 0, TAU); ctx.ellipse(0.46, 0.24, 0.11, 0.06, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = "#450a0a";
      ctx.beginPath(); ctx.arc(0, 0.24, 0.13, 0, Math.PI); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fb7185";
      ctx.beginPath(); ctx.ellipse(0, 0.31, 0.075, 0.042, 0, 0, TAU); ctx.fill();
    } else if (shape === "hammer") {
      /* Thunder Hammer: chunky metallic warhammer with ribbed handle & glowing lightning bolt */
      var hmG = ctx.createLinearGradient(-0.68, -0.76, 0.68, 0.08);
      hmG.addColorStop(0, lt); hmG.addColorStop(0.45, color); hmG.addColorStop(1, dk);
      haloFill(function () {
        rr(ctx, -0.66, -0.74, 1.32, 0.72, 0.2);
      }, hmG);
      var hdG = ctx.createLinearGradient(-0.22, 0, 0.22, 0);
      hdG.addColorStop(0, "#64748b"); hdG.addColorStop(0.45, "#e2e8f0"); hdG.addColorStop(1, "#334155");
      ctx.fillStyle = hdG; ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 0.055;
      rr(ctx, -0.18, -0.02, 0.36, 0.72, 0.12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(15,23,42,.55)"; ctx.lineWidth = 0.045;
      [0.16, 0.34, 0.52].forEach(function (ry) { ctx.beginPath(); ctx.moveTo(-0.17, ry); ctx.lineTo(0.17, ry); ctx.stroke(); });
      ctx.fillStyle = "rgba(255,255,255,.35)"; rr(ctx, -0.54, -0.65, 1.08, 0.16, 0.08); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = r * 0.35;
      ctx.beginPath();
      ctx.moveTo(0.08, -0.62); ctx.lineTo(-0.22, -0.34); ctx.lineTo(-0.02, -0.34);
      ctx.lineTo(-0.1, -0.1); ctx.lineTo(0.24, -0.4); ctx.lineTo(0.04, -0.4); ctx.closePath();
      ctx.fill(); ctx.shadowBlur = 0;
    } else if (shape === "shninja") {
      /* Shadow Ninja: conical kasa straw hat + wrapped ninja bands + glowing eyes */
      var nbG = ctx.createLinearGradient(-0.46, -0.2, 0.46, 0.74);
      nbG.addColorStop(0, lt); nbG.addColorStop(0.45, color); nbG.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath();
        ctx.moveTo(-0.48, -0.16); ctx.quadraticCurveTo(-0.44, 0.44, 0, 0.76);
        ctx.quadraticCurveTo(0.44, 0.44, 0.48, -0.16); ctx.closePath();
      }, nbG);
      ctx.strokeStyle = "rgba(15,23,42,.45)"; ctx.lineWidth = 0.05;
      [0.08, 0.26, 0.44].forEach(function (by) { ctx.beginPath(); ctx.moveTo(-0.36 + by * 0.35, by); ctx.quadraticCurveTo(0, by + 0.08, 0.36 - by * 0.35, by); ctx.stroke(); });
      ctx.fillStyle = "#0f172a";
      rr(ctx, -0.34, -0.22, 0.68, 0.24, 0.1); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.shadowColor = "#ffffff"; ctx.shadowBlur = r * 0.22;
      ctx.beginPath(); ctx.ellipse(-0.14, -0.1, 0.095, 0.055, 0.18, 0, TAU); ctx.ellipse(0.14, -0.1, 0.095, 0.055, -0.18, 0, TAU); ctx.fill();
      ctx.shadowBlur = 0;
      var khG = ctx.createLinearGradient(-0.82, -0.24, 0.82, -0.24);
      khG.addColorStop(0, dk); khG.addColorStop(0.35, lt); khG.addColorStop(0.7, color); khG.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath();
        ctx.moveTo(0, -0.86); ctx.lineTo(0.84, -0.24);
        ctx.quadraticCurveTo(0, -0.08, -0.84, -0.24); ctx.closePath();
      }, khG);
      ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 0.035;
      [-0.42, 0, 0.42].forEach(function (rx) { ctx.beginPath(); ctx.moveTo(0, -0.82); ctx.lineTo(rx, -0.18); ctx.stroke(); });
    } else if (shape === "hero") {
      /* Super Hero: swept hair, sleek black visor sunglasses & flared V-neck cape collar */
      var hcG = ctx.createLinearGradient(-0.62, -0.5, 0.62, 0.78);
      hcG.addColorStop(0, lt); hcG.addColorStop(0.45, color); hcG.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath();
        ctx.moveTo(0, -0.78);
        ctx.bezierCurveTo(0.56, -0.78, 0.68, -0.22, 0.52, 0.22);
        ctx.quadraticCurveTo(0.32, 0.62, 0, 0.78);
        ctx.quadraticCurveTo(-0.32, 0.62, -0.52, 0.22);
        ctx.bezierCurveTo(-0.68, -0.22, -0.56, -0.78, 0, -0.78);
        ctx.closePath();
      }, hcG);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.moveTo(-0.4, 0.06); ctx.lineTo(0, 0.66); ctx.lineTo(0.4, 0.06); ctx.lineTo(0.24, -0.02); ctx.lineTo(0, 0.36); ctx.lineTo(-0.24, -0.02); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fde7c8";
      ctx.beginPath(); ctx.arc(0, -0.18, 0.36, 0, TAU); ctx.fill();
      ctx.fillStyle = dk;
      ctx.beginPath(); ctx.moveTo(-0.42, -0.34); ctx.quadraticCurveTo(-0.18, -0.84, 0.44, -0.54); ctx.quadraticCurveTo(0.26, -0.32, -0.38, -0.26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#0f172a"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.04;
      ctx.beginPath();
      ctx.moveTo(-0.44, -0.3); ctx.lineTo(0.44, -0.3); ctx.lineTo(0.36, -0.08);
      ctx.lineTo(0.06, -0.14); ctx.lineTo(0, -0.08); ctx.lineTo(-0.06, -0.14); ctx.lineTo(-0.36, -0.08); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.beginPath(); ctx.moveTo(-0.34, -0.27); ctx.lineTo(-0.16, -0.27); ctx.lineTo(-0.24, -0.14); ctx.lineTo(-0.34, -0.14); ctx.closePath(); ctx.fill();
    } else if (shape === "seabulb") {
      /* Sea Bulb: glowing translucent crystal ocean orb on a brass shell pedestal with coral fins */
      /* delicate side coral fins */
      ctx.fillStyle = shade(color, 0.2); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.05;
      [-1, 1].forEach(function (sd) {
        ctx.beginPath();
        ctx.moveTo(sd * 0.48, 0.04); ctx.quadraticCurveTo(sd * 0.86, -0.26, sd * 0.74, 0.22);
        ctx.quadraticCurveTo(sd * 0.56, 0.28, sd * 0.44, 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      });
      /* brass shell pedestal base */
      var bpG = ctx.createLinearGradient(-0.46, 0.4, 0.46, 0.76);
      bpG.addColorStop(0, "#fde68a"); bpG.addColorStop(0.5, "#d97706"); bpG.addColorStop(1, "#78350f");
      ctx.fillStyle = bpG; ctx.strokeStyle = "#451a03"; ctx.lineWidth = 0.06;
      ctx.beginPath(); ctx.ellipse(0, 0.58, 0.46, 0.18, 0, 0, TAU); ctx.fill(); ctx.stroke();
      /* glowing glass crystal bulb */
      var sbG = ctx.createRadialGradient(-0.2, -0.34, 0.05, 0, -0.06, 0.72);
      sbG.addColorStop(0, "#ffffff"); sbG.addColorStop(0.28, lt); sbG.addColorStop(0.68, color); sbG.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath(); ctx.arc(0, -0.08, 0.6, 0, TAU);
      }, sbG);
      /* radiant inner pearl core */
      ctx.fillStyle = "rgba(255,255,255,.88)"; ctx.shadowColor = "#ffffff"; ctx.shadowBlur = r * 0.35;
      ctx.beginPath(); ctx.arc(0, -0.06, 0.22, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
      /* glass specular reflection */
      ctx.fillStyle = "rgba(255,255,255,.78)";
      ctx.beginPath(); ctx.ellipse(-0.22, -0.34, 0.15, 0.08, -0.65, 0, TAU); ctx.fill();
    } else if (shape === "candy") {
      /* Sweet Candy: glossy swirl bonbon / jelly drop with sugar shine & pastel spiral */
      var cdG = ctx.createRadialGradient(-0.24, -0.32, 0.06, 0, 0.02, 0.86);
      cdG.addColorStop(0, "#ffffff"); cdG.addColorStop(0.24, lt); cdG.addColorStop(0.68, color); cdG.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath(); ctx.arc(0, 0, 0.72, 0, TAU);
      }, cdG);
      /* glossy peppermint candy spiral */
      ctx.strokeStyle = "rgba(255,255,255,.86)"; ctx.lineWidth = 0.095; ctx.lineCap = "round";
      ctx.beginPath();
      for (var cs = 0; cs <= 28; cs++) {
        var ca = cs * 0.42, cr = (cs / 28) * 0.52;
        if (cs) ctx.lineTo(Math.cos(ca) * cr, Math.sin(ca) * cr); else ctx.moveTo(0, 0);
      }
      ctx.stroke();
      /* specular sugar droplet */
      ctx.fillStyle = "rgba(255,255,255,.82)";
      ctx.beginPath(); ctx.ellipse(-0.28, -0.32, 0.16, 0.085, -0.65, 0, TAU); ctx.fill();
    } else if (shape === "mummy") {
      /* Pharaoh Mummy: cartoon wrapped bandage body with wide expressive eyes */
      var mmG = ctx.createLinearGradient(-0.5, -0.7, 0.5, 0.78);
      mmG.addColorStop(0, lt); mmG.addColorStop(0.5, color); mmG.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath();
        ctx.moveTo(0, -0.78);
        ctx.bezierCurveTo(0.54, -0.78, 0.58, -0.1, 0.42, 0.34);
        ctx.quadraticCurveTo(0.24, 0.68, 0, 0.78);
        ctx.quadraticCurveTo(-0.24, 0.68, -0.42, 0.34);
        ctx.bezierCurveTo(-0.58, -0.1, -0.54, -0.78, 0, -0.78);
        ctx.closePath();
      }, mmG);
      ctx.strokeStyle = "rgba(15,23,42,.5)"; ctx.lineWidth = 0.055;
      [[-0.44, -0.46, 0.46, -0.34], [-0.46, 0.08, 0.44, 0.18], [-0.38, 0.3, 0.36, 0.22], [-0.28, 0.5, 0.28, 0.44]].forEach(function (ln) {
        ctx.beginPath(); ctx.moveTo(ln[0], ln[1]); ctx.lineTo(ln[2], ln[3]); ctx.stroke();
      });
      ctx.fillStyle = "#0f172a";
      rr(ctx, -0.36, -0.36, 0.72, 0.3, 0.14); ctx.fill();
      [-0.15, 0.15].forEach(function (ex) {
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(ex, -0.21, 0.125, 0, TAU); ctx.fill();
        ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(ex + 0.02, -0.2, 0.055, 0, TAU); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(ex + 0.04, -0.23, 0.02, 0, TAU); ctx.fill();
      });
    } else if (CUTE_IDS.indexOf(shape) >= 0) {
      drawCute(ctx, shape, color, lt, md, dk, haloFill);
    } else {
      g = ctx.createLinearGradient(0, -0.8, 0, 0.65);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, lt); g.addColorStop(0.75, color); g.addColorStop(1, dk);
      haloFill(function () {
        ctx.beginPath(); ctx.moveTo(0, -0.82);
        ctx.bezierCurveTo(0.35, -0.4, 0.35, 0.1, 0.25, 0.36); ctx.bezierCurveTo(0.55, 0.05, 0.85, -0.1, 0.78, 0.32);
        ctx.bezierCurveTo(0.68, 0.62, 0.3, 0.68, 0, 0.62); ctx.bezierCurveTo(-0.3, 0.68, -0.68, 0.62, -0.78, 0.32);
        ctx.bezierCurveTo(-0.85, -0.1, -0.55, 0.05, -0.25, 0.36); ctx.bezierCurveTo(-0.35, 0.1, -0.35, -0.4, 0, -0.82); ctx.closePath();
      }, g);
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, 0.22, 0.15, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function drawCenter(c, cx, cy, r, t, forceId) {
    var cid = forceId || S.center, cols = getPalette(), g, i;
    if (cid === "none") {
      if (!forceId) return;
      c.save(); c.translate(cx, cy);
      var s0 = r * 0.92;
      [[[-s0, -s0], [-s0, s0], cols[0]], [[-s0, -s0], [s0, -s0], cols[1]], [[s0, -s0], [s0, s0], cols[2]], [[-s0, s0], [s0, s0], cols[3]]].forEach(function (tr) {
        c.beginPath(); c.moveTo(0, 0); c.lineTo(tr[0][0], tr[0][1]); c.lineTo(tr[1][0], tr[1][1]); c.closePath();
        c.fillStyle = tr[2]; c.fill(); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.2; c.stroke();
      });
      c.restore();
      return;
    }
    c.save();
    var spCtr = S.centerArt && ART.centers && ART.centers[cid];
    if (spCtr) {
      var br = t ? 1 + 0.04 * Math.sin(t / 360) : 1;
      var box = r * 2.15 * br, scl = Math.min(box / spCtr.width, box / spCtr.height);
      var dw = spCtr.width * scl, dh = spCtr.height * scl;
      c.translate(cx, cy);
      if (t && (cid === "star" || cid === "flower" || cid === "sun")) c.rotate(Math.sin(t / 1200) * 0.12);
      c.shadowColor = "rgba(15,23,42,.45)"; c.shadowBlur = r * 0.35; c.shadowOffsetY = r * 0.1;
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
      c.drawImage(spCtr, -dw / 2, -dh / 2, dw, dh);
      c.restore();
      return;
    }
    if (cid === "island") {
      /* Circular Tropical Treasure Island with Palms & Open Glowing Gold Chest */
      var ir = r * 1.15;
      var fmg = c.createRadialGradient(cx, cy, ir * 0.72, cx, cy, ir * 1.18);
      fmg.addColorStop(0, "rgba(186,230,253,.8)"); fmg.addColorStop(0.65, "rgba(103,232,249,.35)"); fmg.addColorStop(1, "rgba(34,211,238,0)");
      c.fillStyle = fmg; c.beginPath(); c.arc(cx, cy, ir * 1.18, 0, TAU); c.fill();
      g = c.createRadialGradient(cx - ir * 0.2, cy - ir * 0.2, ir * 0.1, cx, cy, ir);
      g.addColorStop(0, "#fef3c7"); g.addColorStop(0.7, "#f5c16c"); g.addColorStop(1, "#d97706");
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, ir * 0.96, 0, TAU); c.fill();
      c.strokeStyle = "#fde68a"; c.lineWidth = Math.max(1.5, ir * 0.08); c.stroke();
      /* green palm fronds hugging the island rim */
      [[-0.62, -0.42], [0.64, -0.36], [0.54, 0.52], [-0.54, 0.5]].forEach(function (pp, pi) {
        c.save(); c.translate(cx + pp[0] * ir, cy + pp[1] * ir); c.rotate(pi * 1.4);
        for (var fk = 0; fk < 5; fk++) {
          c.rotate(TAU / 5);
          c.fillStyle = fk % 2 ? "#22c55e" : "#16a34a";
          c.beginPath(); c.ellipse(ir * 0.2, 0, ir * 0.24, ir * 0.09, 0, 0, TAU); c.fill();
        }
        c.restore();
      });
      /* glowing wooden treasure chest overflowing with gold */
      var cw0 = ir * 0.84, ch0 = ir * 0.62;
      c.shadowColor = "#fde047"; c.shadowBlur = ir * 0.55;
      c.fillStyle = "#92400e"; c.strokeStyle = "#451a03"; c.lineWidth = Math.max(1.2, ir * 0.07);
      rr(c, cx - cw0 / 2, cy - ch0 * 0.25, cw0, ch0 * 0.72, ir * 0.12); c.fill(); c.stroke();
      c.shadowBlur = 0;
      c.fillStyle = "#fde047";
      c.beginPath(); c.ellipse(cx, cy - ch0 * 0.2, cw0 * 0.42, ch0 * 0.26, 0, Math.PI, TAU); c.fill();
      c.fillStyle = "#f59e0b";
      c.fillRect(cx - cw0 / 2, cy + ch0 * 0.02, cw0, ch0 * 0.12);
      c.fillStyle = "#fef08a";
      c.beginPath(); c.arc(cx, cy + ch0 * 0.08, ir * 0.09, 0, TAU); c.fill();
    } else if (cid === "pearl") {
      /* Deep Ocean Reef: open scalloped giant clam cradling a luminous ocean pearl */
      var pr0 = r * 1.12, brP = t ? (0.94 + 0.06 * Math.sin(t / 380)) : 1;
      /* soft aqua aura */
      var auG = c.createRadialGradient(cx, cy, pr0 * 0.2, cx, cy, pr0 * 1.18);
      auG.addColorStop(0, "rgba(103,232,249,.65)"); auG.addColorStop(1, "rgba(56,189,248,0)");
      c.fillStyle = auG; c.beginPath(); c.arc(cx, cy, pr0 * 1.18, 0, TAU); c.fill();
      /* scalloped violet-rose shell fan behind */
      var clG = c.createLinearGradient(cx, cy - pr0, cx, cy + pr0 * 0.7);
      clG.addColorStop(0, "#f472b6"); clG.addColorStop(0.55, "#9333ea"); clG.addColorStop(1, "#4c1d95");
      c.fillStyle = clG; c.strokeStyle = "#fbcfe8"; c.lineWidth = Math.max(1.4, pr0 * 0.07);
      c.beginPath();
      for (var cs0 = 0; cs0 <= 7; cs0++) {
        var ca0 = Math.PI * 1.08 + (cs0 / 7) * Math.PI * 0.84;
        var cr0 = pr0 * (cs0 % 2 ? 0.84 : 0.98);
        if (cs0) c.lineTo(cx + Math.cos(ca0) * cr0, cy + pr0 * 0.18 + Math.sin(ca0) * cr0);
        else c.moveTo(cx + Math.cos(ca0) * cr0, cy + pr0 * 0.18 + Math.sin(ca0) * cr0);
      }
      c.quadraticCurveTo(cx, cy + pr0 * 0.78, cx - pr0 * 0.92, cy + pr0 * 0.18);
      c.closePath(); c.fill(); c.stroke();
      /* luminous pearl orb in center */
      var plG = c.createRadialGradient(cx - pr0 * 0.16, cy - pr0 * 0.12, pr0 * 0.04, cx, cy + pr0 * 0.08, pr0 * 0.44 * brP);
      plG.addColorStop(0, "#ffffff"); plG.addColorStop(0.55, "#e0f2fe"); plG.addColorStop(1, "#7dd3fc");
      c.shadowColor = "#ffffff"; c.shadowBlur = pr0 * 0.6;
      c.fillStyle = plG; c.beginPath(); c.arc(cx, cy + pr0 * 0.08, pr0 * 0.42 * brP, 0, TAU); c.fill();
      c.shadowBlur = 0;
      /* lower shell lip */
      c.fillStyle = "#c084fc"; c.strokeStyle = "#fdf4ff"; c.lineWidth = Math.max(1.1, pr0 * 0.055);
      c.beginPath(); c.ellipse(cx, cy + pr0 * 0.48, pr0 * 0.64, pr0 * 0.2, 0, 0, TAU); c.fill(); c.stroke();
    } else if (cid === "pyramid") {
      /* Pharaoh's Tomb: stepped golden pyramid with glowing sun-eye capstone */
      var pr = r * 1.08;
      c.shadowColor = "rgba(251,191,36,.72)"; c.shadowBlur = pr * 0.65;
      var pyG = c.createLinearGradient(cx - pr, cy - pr, cx + pr, cy + pr);
      pyG.addColorStop(0, "#fef08a"); pyG.addColorStop(0.5, "#f59e0b"); pyG.addColorStop(1, "#78350f");
      rr(c, cx - pr * 0.96, cy - pr * 0.96, pr * 1.92, pr * 1.92, pr * 0.18);
      c.fillStyle = pyG; c.fill(); c.shadowBlur = 0;
      c.strokeStyle = "#fef9c3"; c.lineWidth = Math.max(1.4, pr * 0.08); c.stroke();
      /* stepped recessed tiers */
      [0.74, 0.52, 0.3].forEach(function (tf, ti) {
        rr(c, cx - pr * tf, cy - pr * tf, pr * tf * 2, pr * tf * 2, pr * 0.08);
        c.fillStyle = ti % 2 ? "#b45309" : "#fbbf24"; c.fill();
        c.strokeStyle = "#451a03"; c.lineWidth = Math.max(1, pr * 0.045); c.stroke();
      });
      /* glowing golden eye jewel in apex */
      var pulseE = t ? (0.85 + 0.15 * Math.sin(t / 280)) : 1;
      c.fillStyle = "#fef08a"; c.shadowColor = "#fde047"; c.shadowBlur = pr * 0.5;
      c.beginPath(); c.ellipse(cx, cy, pr * 0.22 * pulseE, pr * 0.12 * pulseE, 0, 0, TAU); c.fill();
      c.shadowBlur = 0; c.fillStyle = "#1e3a8a";
      c.beginPath(); c.arc(cx, cy, pr * 0.075, 0, TAU); c.fill();
    } else if (cid === "cake") {
      /* Candy Kingdom: frosted rainbow birthday cake with live flickering candle flame */
      var kr = r * 1.06, flk = t ? Math.sin(t / 95) : 0, flk2 = t ? Math.cos(t / 140) : 0;
      /* cake plate */
      c.fillStyle = "#ffffff"; c.strokeStyle = "#f472b6"; c.lineWidth = Math.max(1.5, kr * 0.09);
      c.beginPath(); c.arc(cx, cy, kr * 0.96, 0, TAU); c.fill(); c.stroke();
      /* pastel cake sponge + pink frosting top */
      var ckG = c.createRadialGradient(cx - kr * 0.2, cy - kr * 0.2, kr * 0.08, cx, cy, kr * 0.8);
      ckG.addColorStop(0, "#fff1f2"); ckG.addColorStop(0.55, "#fbcfe8"); ckG.addColorStop(1, "#ec4899");
      c.fillStyle = ckG; c.beginPath(); c.arc(cx, cy, kr * 0.78, 0, TAU); c.fill();
      /* frosting piped cream dots around rim */
      for (var cp = 0; cp < 10; cp++) {
        var ca = cp * TAU / 10;
        c.fillStyle = cp % 2 ? "#ffffff" : "#fef08a";
        c.beginPath(); c.arc(cx + Math.cos(ca) * kr * 0.66, cy + Math.sin(ca) * kr * 0.66, kr * 0.12, 0, TAU); c.fill();
      }
      /* striped birthday candle in center */
      c.fillStyle = "#38bdf8"; c.strokeStyle = "#0369a1"; c.lineWidth = Math.max(1, kr * 0.045);
      rr(c, cx - kr * 0.13, cy - kr * 0.36, kr * 0.26, kr * 0.48, kr * 0.05); c.fill(); c.stroke();
      c.strokeStyle = "#ffffff"; c.lineWidth = Math.max(1.2, kr * 0.06);
      c.beginPath(); c.moveTo(cx - kr * 0.11, cy - kr * 0.2); c.lineTo(cx + kr * 0.11, cy - kr * 0.1);
      c.moveTo(cx - kr * 0.11, cy - kr * 0.02); c.lineTo(cx + kr * 0.11, cy + kr * 0.08); c.stroke();
      /* live flickering golden flame */
      var fxC = cx + flk * kr * 0.045, fyC = cy - kr * 0.58 - flk2 * kr * 0.04;
      c.shadowColor = "#f97316"; c.shadowBlur = kr * 0.65;
      c.fillStyle = "#f97316";
      c.beginPath(); c.moveTo(cx, cy - kr * 0.36);
      c.quadraticCurveTo(cx - kr * 0.22, cy - kr * 0.56, fxC, fyC - kr * 0.22);
      c.quadraticCurveTo(cx + kr * 0.22, cy - kr * 0.56, cx, cy - kr * 0.36); c.fill();
      c.fillStyle = "#fef08a";
      c.beginPath(); c.arc(cx + flk * kr * 0.02, cy - kr * 0.5, kr * 0.095, 0, TAU); c.fill();
      c.shadowBlur = 0;
    } else if (cid === "crown") {
      g = c.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
      g.addColorStop(0, "#fef9c3"); g.addColorStop(0.55, "#f59e0b"); g.addColorStop(1, "#78350f");
      c.shadowColor = "rgba(251,191,36,.8)"; c.shadowBlur = r * 0.85;
      c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = g; c.fill();
      c.shadowBlur = 0; c.strokeStyle = "#fff"; c.lineWidth = Math.max(1.5, r * 0.1); c.stroke();
      var s = r * (0.58 + 0.06 * Math.sin(t / 350));
      c.translate(cx, cy); c.fillStyle = "#451a03";
      c.beginPath(); c.moveTo(-s * 0.72, s * 0.45); c.lineTo(-s * 0.82, -s * 0.35); c.lineTo(-s * 0.3, s * 0.05);
      c.lineTo(0, -s * 0.65); c.lineTo(s * 0.3, s * 0.05); c.lineTo(s * 0.82, -s * 0.35); c.lineTo(s * 0.72, s * 0.45); c.closePath(); c.fill();
      c.fillStyle = "#fef08a"; c.fillRect(-s * 0.68, s * 0.3, s * 1.36, s * 0.2);
    } else if (cid === "sun") {
      c.translate(cx, cy); c.rotate((t / 3200) % TAU);
      c.shadowColor = "#f59e0b"; c.shadowBlur = r * 0.85;
      c.beginPath();
      for (i = 0; i < 24; i++) { var sa = i * TAU / 24, sr = i % 2 ? r * 0.62 : r * 1.06; if (i) c.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr); else c.moveTo(Math.cos(sa) * sr, Math.sin(sa) * sr); }
      c.closePath();
      g = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
      g.addColorStop(0, "#fffbeb"); g.addColorStop(0.55, "#fbbf24"); g.addColorStop(1, "#d97706");
      c.fillStyle = g; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.2; c.stroke();
      c.shadowBlur = 0; c.beginPath(); c.arc(0, 0, r * 0.48, 0, TAU); c.fillStyle = "#fef08a"; c.fill(); c.stroke();
    } else if (cid === "star") {
      c.translate(cx, cy); c.rotate((t / 2800) % TAU);
      c.shadowColor = "#fde047"; c.shadowBlur = r * 0.9;
      c.beginPath();
      for (i = 0; i < 16; i++) { var a = i * TAU / 16, rad = i % 2 ? r * 0.45 : r * 1.05; if (i) c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); else c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); }
      c.closePath();
      g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.5, "#fde047"); g.addColorStop(1, "#f59e0b");
      c.fillStyle = g; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.2; c.stroke();
    } else if (cid === "heart") {
      var hs = r * (1 + 0.07 * Math.sin(t / 260));
      c.translate(cx, cy);
      for (i = 0; i < 4; i++) {
        var oa = t / 1400 + i * TAU / 4;
        c.save(); c.translate(Math.cos(oa) * r * 1.02, Math.sin(oa) * r * 1.02);
        c.fillStyle = cols[i]; c.shadowColor = cols[i]; c.shadowBlur = r * 0.3;
        c.beginPath(); c.moveTo(0, r * 0.14); c.bezierCurveTo(-r * 0.24, -r * 0.02, -r * 0.12, -r * 0.24, 0, -r * 0.12); c.bezierCurveTo(r * 0.12, -r * 0.24, r * 0.24, -r * 0.02, 0, r * 0.14); c.fill(); c.restore();
      }
      c.shadowColor = "rgba(244,63,94,.85)"; c.shadowBlur = r * 0.8;
      g = c.createRadialGradient(-hs * 0.25, -hs * 0.3, hs * 0.05, 0, 0, hs);
      g.addColorStop(0, "#ffe4e6"); g.addColorStop(0.5, "#fb7185"); g.addColorStop(1, "#be123c");
      c.beginPath(); c.moveTo(0, hs * 0.72); c.bezierCurveTo(-hs * 1.15, -hs * 0.05, -hs * 0.62, -hs * 0.92, 0, -hs * 0.4); c.bezierCurveTo(hs * 0.62, -hs * 0.92, hs * 1.15, -hs * 0.05, 0, hs * 0.72);
      c.fillStyle = g; c.fill(); c.shadowBlur = 0; c.strokeStyle = "#fff"; c.lineWidth = Math.max(1.5, r * 0.08); c.stroke();
      c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.ellipse(-hs * 0.38, -hs * 0.3, hs * 0.14, hs * 0.08, -0.6, 0, TAU); c.fill();
    } else if (cid === "flower") {
      var fa = (t / 4000) % TAU;
      c.translate(cx, cy); c.rotate(fa);
      c.shadowColor = "rgba(255,255,255,.6)"; c.shadowBlur = r * 0.35;
      for (i = 0; i < 8; i++) {
        c.save(); c.rotate(i * TAU / 8);
        g = c.createRadialGradient(0, -r * 0.62, 0, 0, -r * 0.62, r * 0.42); g.addColorStop(0, "#ffffff"); g.addColorStop(1, cols[i % 4]);
        c.fillStyle = g; c.beginPath(); c.ellipse(0, -r * 0.66, r * 0.27, r * 0.4, 0, 0, TAU); c.fill();
        c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = Math.max(1, r * 0.04); c.stroke(); c.restore();
      }
      c.shadowBlur = 0; c.rotate(-fa);
      g = c.createRadialGradient(-r * 0.1, -r * 0.12, r * 0.05, 0, 0, r * 0.4); g.addColorStop(0, "#fef9c3"); g.addColorStop(1, "#f59e0b");
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 0.4, 0, TAU); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = Math.max(1.2, r * 0.06); c.stroke();
      c.fillStyle = "#451a03"; c.beginPath(); c.arc(-r * 0.14, -r * 0.06, r * 0.05, 0, TAU); c.fill(); c.beginPath(); c.arc(r * 0.14, -r * 0.06, r * 0.05, 0, TAU); c.fill();
      c.strokeStyle = "#451a03"; c.lineWidth = Math.max(1, r * 0.04); c.beginPath(); c.arc(0, r * 0.04, r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    } else if (cid === "planet") {
      var pr = r * 0.62, tilt = -0.42, ma = t / 900;
      c.translate(cx, cy);
      c.shadowColor = "rgba(125,211,252,.8)"; c.shadowBlur = r * 0.7;
      c.save(); c.rotate(tilt); c.strokeStyle = "rgba(253,224,71,.85)"; c.lineWidth = Math.max(2, r * 0.13);
      c.beginPath(); c.ellipse(0, 0, r * 1.02, r * 0.3, 0, Math.PI, TAU); c.stroke(); c.restore();
      c.shadowBlur = 0;
      g = c.createRadialGradient(-pr * 0.35, -pr * 0.4, pr * 0.1, 0, 0, pr * 1.05);
      g.addColorStop(0, "#bae6fd"); g.addColorStop(0.5, "#38bdf8"); g.addColorStop(1, "#1e3a8a");
      c.beginPath(); c.arc(0, 0, pr, 0, TAU); c.fillStyle = g; c.fill();
      c.save(); c.beginPath(); c.arc(0, 0, pr, 0, TAU); c.clip(); c.fillStyle = "rgba(74,222,128,.75)";
      c.beginPath(); c.ellipse(-pr * 0.3, -pr * 0.1, pr * 0.34, pr * 0.22, 0.5, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(pr * 0.38, pr * 0.34, pr * 0.3, pr * 0.16, -0.4, 0, TAU); c.fill(); c.restore();
      c.save(); c.rotate(tilt); c.strokeStyle = "rgba(253,224,71,.95)"; c.lineWidth = Math.max(2, r * 0.13);
      c.beginPath(); c.ellipse(0, 0, r * 1.02, r * 0.3, 0, 0, Math.PI); c.stroke();
      c.fillStyle = "#ffffff"; c.beginPath(); c.arc(Math.cos(ma) * r * 1.02, Math.sin(ma) * r * 0.3, r * 0.1, 0, TAU); c.fill(); c.restore();
    } else if (cid === "trophy") {
      var ts = r * 0.95, bob = Math.sin(t / 380) * r * 0.04;
      c.translate(cx, cy + bob);
      c.shadowColor = "rgba(251,191,36,.9)"; c.shadowBlur = r * 0.8;
      g = c.createLinearGradient(-ts * 0.6, 0, ts * 0.6, 0);
      g.addColorStop(0, "#b45309"); g.addColorStop(0.35, "#fde047"); g.addColorStop(0.7, "#f59e0b"); g.addColorStop(1, "#92400e");
      c.fillStyle = g; c.strokeStyle = "#78350f"; c.lineWidth = Math.max(1, r * 0.05);
      c.beginPath(); c.moveTo(-ts * 0.55, -ts * 0.62); c.lineTo(ts * 0.55, -ts * 0.62);
      c.bezierCurveTo(ts * 0.55, ts * 0.1, ts * 0.25, ts * 0.3, 0, ts * 0.34); c.bezierCurveTo(-ts * 0.25, ts * 0.3, -ts * 0.55, ts * 0.1, -ts * 0.55, -ts * 0.62); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-ts * 0.55, -ts * 0.5); c.bezierCurveTo(-ts * 0.98, -ts * 0.5, -ts * 0.9, -ts * 0.05, -ts * 0.4, ts * 0.05); c.stroke();
      c.beginPath(); c.moveTo(ts * 0.55, -ts * 0.5); c.bezierCurveTo(ts * 0.98, -ts * 0.5, ts * 0.9, -ts * 0.05, ts * 0.4, ts * 0.05); c.stroke();
      c.fillRect(-ts * 0.09, ts * 0.32, ts * 0.18, ts * 0.25); c.fillRect(-ts * 0.4, ts * 0.55, ts * 0.8, ts * 0.2); c.strokeRect(-ts * 0.4, ts * 0.55, ts * 0.8, ts * 0.2);
      c.shadowBlur = 0; c.fillStyle = "#fffbeb"; c.beginPath();
      for (i = 0; i < 10; i++) { var sa = -Math.PI / 2 + i * Math.PI / 5, sr = i % 2 ? ts * 0.1 : ts * 0.22; if (i) c.lineTo(Math.cos(sa) * sr, -ts * 0.22 + Math.sin(sa) * sr); else c.moveTo(Math.cos(sa) * sr, -ts * 0.22 + Math.sin(sa) * sr); }
      c.closePath(); c.fill(); c.strokeStyle = "#b45309"; c.lineWidth = 1; c.stroke();
    } else {
      if (c.createConicGradient) {
        g = c.createConicGradient((t / 2200) % TAU, cx, cy);
        for (i = 0; i < 4; i++) g.addColorStop(i / 4, cols[i]);
        g.addColorStop(1, cols[0]);
      } else g = "#fde047";
      c.shadowColor = "rgba(255,255,255,.8)"; c.shadowBlur = r * 0.9;
      c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = g; c.fill();
      c.shadowBlur = 0; c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = Math.max(1.5, r * 0.1); c.stroke();
      g = c.createRadialGradient(cx - r * 0.2, cy - r * 0.25, r * 0.05, cx, cy, r * 0.7);
      g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#cbd5e1");
      c.beginPath(); c.arc(cx, cy, r * 0.66, 0, TAU); c.fillStyle = g; c.fill();
      c.translate(cx, cy); c.rotate(-(t / 1500) % TAU);
      c.beginPath();
      for (i = 0; i < 10; i++) { var a2 = -Math.PI / 2 + i * Math.PI / 5, r2 = i % 2 ? r * 0.23 : r * 0.5; if (i) c.lineTo(Math.cos(a2) * r2, Math.sin(a2) * r2); else c.moveTo(Math.cos(a2) * r2, Math.sin(a2) * r2); }
      c.closePath(); c.fillStyle = "#f59e0b"; c.fill(); c.strokeStyle = "#92400e"; c.lineWidth = 1; c.stroke();
    }
    c.restore();
  }

  function spawnTrail(particles, x, y, col, sz) {
    if (S.trail === "none") return;
    sz = sz || 440;
    if (S.trail === "fire") {
      particles.push({ k: "s", x: x, y: y, vx: (Math.random() - 0.5) * 0.9, vy: -1.0 - Math.random() * 1.1, life: 0.95, col: Math.random() < 0.5 ? "#f97316" : "#fde047", r: sz * 0.014 });
    } else if (S.trail === "embers") {
      particles.push({ k: "s", x: x, y: y, vx: (Math.random() - 0.5) * 0.6, vy: -1.3 - Math.random() * 1.3, life: 1, col: ["#ef4444", "#fb923c", "#fde047"][Math.floor(Math.random() * 3)], r: sz * 0.011 });
    } else if (S.trail === "magic") {
      particles.push({ k: "s", x: x, y: y, vx: (Math.random() - 0.5) * 1.1, vy: (Math.random() - 0.5) * 1.1 - 0.3, life: 1, col: ["#e879f9", "#22d3ee", "#a78bfa", "#ffffff"][Math.floor(Math.random() * 4)], r: sz * 0.012 });
    } else if (S.trail === "star") {
      particles.push({ k: "s", x: x, y: y, vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, life: 0.95, col: Math.random() < 0.4 ? "#ffffff" : "#fde047", r: sz * 0.013 });
    } else if (S.trail === "rainbow") {
      particles.push({ k: "s", x: x, y: y, vx: (Math.random() - 0.5) * 0.7, vy: (Math.random() - 0.5) * 0.7, life: 0.95, col: "hsl(" + Math.round((performance.now() * 0.55) % 360) + ",95%,62%)", r: sz * 0.014 });
    } else if (S.trail === "hearts") {
      particles.push({ k: "h", x: x, y: y, vx: (Math.random() - 0.5) * 0.5, vy: -0.7 - Math.random() * 0.7, life: 1, col: Math.random() < 0.5 ? "#fb7185" : "#f472b6", r: sz * 0.02 });
    } else if (S.trail === "bubbles") {
      particles.push({ k: "bb", x: x, y: y, vx: (Math.random() - 0.5) * 0.5, vy: -0.5 - Math.random() * 0.6, life: 1, col: "#bae6fd", r: sz * (0.009 + Math.random() * 0.012) });
    } else if (S.trail === "leaves") {
      particles.push({ k: "lf", x: x, y: y, vx: (Math.random() - 0.5) * 0.6, vy: 0.25 + Math.random() * 0.45, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.22, life: 1, col: Math.random() < 0.5 ? "#4ade80" : (Math.random() < 0.5 ? "#22c55e" : "#bef264"), r: sz * 0.019 });
    } else if (S.trail === "snow") {
      particles.push({ k: "sn", x: x, y: y, vx: (Math.random() - 0.5) * 0.6, vy: 0.3 + Math.random() * 0.4, life: 1, col: "#ffffff", r: sz * (0.007 + Math.random() * 0.008) });
    } else if (S.trail === "confetti") {
      particles.push({ k: "c", x: x, y: y, vx: (Math.random() - 0.5) * 1.8, vy: -0.9 - Math.random() * 1.2, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.4, w: sz * 0.012, h: sz * 0.022, life: 0.6, col: "hsl(" + Math.floor(Math.random() * 360) + ",90%,60%)" });
    } else {
      particles.push({ k: "d", x: x, y: y, life: 0.82, col: col, r: sz * 0.017 });
    }
  }

  /* ---------- Bridge onto window.ArenaGames ---------- */
  api.getBoard = getBoard;
  api.getPalette = getPalette;
  function snakeColsNow() {
    var i, sk = null;
    for (i = 0; i < SNAKE_SKINS.length; i++) if (SNAKE_SKINS[i][0] === S.snake) sk = SNAKE_SKINS[i];
    if (sk && sk[2]) return sk[2];
    var p = getPalette();
    return [p[0], p[1], p[2], p[3], shade(p[0], -0.14), shade(p[1], -0.14), shade(p[2], -0.14), shade(p[3], -0.14)];
  }
  function ladderNow() {
    var i, o = LADDER_STYLES[0];
    for (i = 0; i < LADDER_STYLES.length; i++) if (LADDER_STYLES[i][0] === S.ladder) o = LADDER_STYLES[i];
    var r = {}, k; for (k in o[2]) r[k] = o[2][k]; r.id = o[0]; return r;
  }
  api.getSnakeCols = snakeColsNow;
  api.getLadderStyle = ladderNow;
  api.paintBoardBg = paintBoardBg;
  api.noisePattern = kNoisePat;
  api.hasScrollArt = function () { if (!S.frameArt || (S.boardColors && (S.boardColors.base || S.boardColors.frame))) return ""; var fi = frameArtInfo(getBoard()); return fi ? fi.key : ""; };
  api.drawScrollArt = function (c, x, y, w, h) {
    var fi = frameArtInfo(getBoard()); if (!fi) return;
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    c.shadowColor = "rgba(18,4,30,.55)"; c.shadowBlur = w * 0.035; c.shadowOffsetY = h * 0.014;
    c.drawImage(fi.cv, x, y, w, h); c.restore();
  };
  api.hasSlArt = function () { return (S.slLadderArt && ART.slLadders ? "L" : "") + (S.slHeadArt && ART.slHeads ? "H" : ""); };
  api.drawLadderArt = function (c, fx, fy, tx, ty, cw, styleId) {
    if (!S.slLadderArt || !ART.slLadders) return false;
    var k = styleId === "vine" ? "bamboo" : (styleId === "rope" ? "wood" : styleId);
    var sp = ART.slLadders[k] || ART.slLadders.wood;
    if (!sp) return false;
    var dx = tx - fx, dy = ty - fy, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ang = Math.atan2(dx, -dy), lw = cw * 0.66;
    var sw = sp.width, sh = sp.height, sc = lw / sw;
    var capS = Math.round(sh * 0.24), botS = Math.round(sh * 0.24), midS = Math.max(8, sh - capS - botS);
    var capH = Math.min(len * 0.34, capS * sc), botH = Math.min(len * 0.34, botS * sc);
    var midLen = Math.max(0, len - capH - botH);
    c.save();
    c.translate(fx, fy); c.rotate(ang);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    c.shadowColor = "rgba(0,0,0,.38)"; c.shadowBlur = cw * 0.14; c.shadowOffsetX = cw * 0.07; c.shadowOffsetY = cw * 0.1;
    c.drawImage(sp, 0, 0, sw, capS, -lw / 2, -len, lw, capH + 0.8);
    if (midLen > 1) {
      var reps = Math.max(1, Math.round(midLen / Math.max(10, midS * sc))), segH = midLen / reps, r;
      for (r = 0; r < reps; r++) {
        c.drawImage(sp, 0, capS, sw, midS, -lw / 2, -len + capH + r * segH - 0.6, lw, segH + 1.2);
      }
    }
    c.drawImage(sp, 0, sh - botS, sw, botS, -lw / 2, -botH - 0.6, lw, botH + 0.6);
    c.restore();
    return true;
  };
  api.drawSnakeHeadArt = function (c, col, isBoss, hr, hh, open, thr, fl, ang) {
    if (!S.slHeadArt || !ART.slHeads) return false;
    var sp = (isBoss && ART.slBossHead) ? ART.slBossHead : pickQuadSprite(ART.slHeads, col);
    if (!sp) return false;
    if ((fl > 0.05 && open < 0.45) || (open > 0.05 && open < 0.55)) {
      var tl = hr * (0.95 + 0.9 * Math.min(1, fl + open));
      c.strokeStyle = "#ef4444"; c.lineWidth = Math.max(1.4, hr * 0.12); c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); c.moveTo(hr * 0.72, 0); c.lineTo(hr + tl * 0.6, 0); c.lineTo(hr + tl, -tl * 0.28); c.moveTo(hr + tl * 0.6, 0); c.lineTo(hr + tl, tl * 0.28); c.stroke();
    }
    if (open > 0.24) {
      c.fillStyle = "#450a0a"; c.beginPath(); c.ellipse(hr * 0.62, 0, hr * 0.55, hh * 0.9 * open, 0, 0, TAU); c.fill();
      c.fillStyle = "#ffffff"; var fh = hh * 0.55 * open, fy = hh * 0.82 * open;
      c.beginPath(); c.moveTo(hr * 0.66, -fy); c.lineTo(hr * 0.88, -fy); c.lineTo(hr * 0.77, -fy + fh); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(hr * 0.66, fy); c.lineTo(hr * 0.88, fy); c.lineTo(hr * 0.77, fy - fh); c.closePath(); c.fill();
    }
    c.save();
    if (Math.cos(ang) < 0) c.scale(1, -1);
    var dh = hr * (isBoss ? 2.85 : 2.38), dw = dh * (sp.width / sp.height);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    c.shadowColor = thr ? "rgba(254,240,138,.7)" : "rgba(15,23,42,.42)"; c.shadowBlur = hr * (thr ? 0.5 : 0.28);
    c.drawImage(sp, -dw * 0.42, -dh * 0.52, dw, dh);
    c.restore();
    return true;
  };
  api.drawToken = drawToken;
  api.drawCenter = drawCenter;
  api.getChorPoliceArt = function () { return ART.cpRoleUrls; };
  function pickHumanAvatarUrl(name, idx, isMe) {
    if (!ART.avatarUrls) return "";
    var baseId = (S.avatar && S.avatar !== "auto" && ART.avatarUrls[S.avatar]) ? S.avatar : (ART.avatarUrls.prince ? "prince" : "");
    if (!baseId) return "";
    if (isMe) return ART.avatarUrls[baseId] || ART.avatarUrls.prince || "";
    var pool = [];
    for (var i = 0; i < AVATARS.length; i++) {
      var aid = AVATARS[i][0];
      if (aid !== "auto" && aid !== "robot" && ART.avatarUrls[aid]) pool.push(aid);
    }
    if (!pool.length) return ART.avatarUrls[baseId] || "";
    var others = pool.filter(function (x) { return x !== baseId; });
    if (!others.length) others = pool;
    return ART.avatarUrls[others[(Math.abs(idx | 0) * 3) % others.length]] || ART.avatarUrls[baseId] || "";
  }
  api.avatarHTML = function (name, idx, isHuman, isBot, customAv) {
    var letter = '<b>' + String(name || "?").charAt(0).toUpperCase().replace(/[&<>"']/g, "") + '</b>';
    var safeAlt = String(name || "").replace(/"/g, "");
    if (customAv) {
      if (customAv === "auto") return letter;
      var cUrl = ART.avatarUrls && ART.avatarUrls[customAv];
      if (cUrl) return '<img class="ag-av-img" src="' + cUrl + '" alt="' + safeAlt + '">';
      ensureAvatarArt(customAv);
    }
    if (isBot) {
      var fb = (ART.avatarUrls && ART.avatarUrls.robot) ? ART.avatarUrls.robot : "";
      return '<img class="ag-av-img ag-bot-av" src="assets/pc_pilot.png" alt="Bot" draggable="false" onerror="' + (fb ? 'this.onerror=null;this.src=\'' + fb + '\'' : 'this.outerHTML=\'🤖\'') + '">';
    }
    if (S.avatar === "auto" || !ART.avatarUrls) return letter;
    var url = pickHumanAvatarUrl(name, idx, isHuman);
    return url ? '<img class="ag-av-img" src="' + url + '" alt="' + safeAlt + '">' : letter;
  };
  api.seatRoleHTML = function (isBot, name, idx, isMe, customAv) {
    if (customAv) {
      if (customAv === "auto") return isBot ? '🤖' : '👤';
      var cUrl = ART.avatarUrls && ART.avatarUrls[customAv];
      if (cUrl) return '<img class="lx-bt-img" src="' + cUrl + '" alt="' + String(name || "Player").replace(/"/g, "") + '" draggable="false">';
      ensureAvatarArt(customAv);
    }
    if (isBot) {
      var fb = (ART.avatarUrls && ART.avatarUrls.robot) ? ART.avatarUrls.robot : "";
      return '<img class="lx-bt-img bot" src="assets/pc_pilot.png" alt="Bot" draggable="false" onerror="' + (fb ? 'this.onerror=null;this.src=\'' + fb + '\'' : 'this.outerHTML=\'🤖\'') + '">';
    }
    if (S.avatar === "auto") return '👤';
    var url = pickHumanAvatarUrl(name, idx, isMe);
    return url ? '<img class="lx-bt-img" src="' + url + '" alt="Human" draggable="false">' : '👤';
  };
  api.spawnTrail = spawnTrail;
  api.paintAmbient = function (c, s, t, low, h) {
    if (!c || !s) return;
    var tex = (getBoard().tex || ""), sh = h || s, k, n = low ? 10 : 20, u, x, y, a;
    c.save();
    for (k = 0; k < n; k++) {
      if (tex === "reef") {
        if (k === 0) {
          /* Gliding Orca Whale silhouette drifting gracefully across the deep reef */
          var ou = (t / 22000) % 1, ox = (ou * 1.4 - 0.2) * s, oy = sh * (0.24 + Math.sin(ou * TAU) * 0.06);
          var wag = Math.sin(t / 340) * 0.16;
          c.save(); c.translate(ox, oy); c.rotate(Math.cos(ou * TAU) * 0.12);
          c.fillStyle = "rgba(8,25,52,0.34)";
          c.beginPath(); c.ellipse(0, 0, s * 0.095, s * 0.036, 0, 0, TAU); c.fill();
          /* dorsal fin */
          c.beginPath(); c.moveTo(-s * 0.01, -s * 0.03); c.quadraticCurveTo(-s * 0.03, -s * 0.095, -s * 0.05, -s * 0.025); c.closePath(); c.fill();
          /* animated tail fluke */
          c.save(); c.translate(-s * 0.09, 0); c.rotate(wag);
          c.beginPath(); c.moveTo(0, 0); c.lineTo(-s * 0.042, -s * 0.032); c.lineTo(-s * 0.028, 0); c.lineTo(-s * 0.042, s * 0.032); c.closePath(); c.fill();
          c.restore();
          /* signature white orca eye patch & saddle */
          c.fillStyle = "rgba(224,242,254,0.36)";
          c.beginPath(); c.ellipse(s * 0.052, -s * 0.008, s * 0.018, s * 0.007, -0.2, 0, TAU); c.fill();
          c.beginPath(); c.ellipse(s * 0.015, s * 0.02, s * 0.042, s * 0.01, 0, 0, TAU); c.fill();
          c.restore();
        } else if (k <= 3) {
          /* Pulsing bioluminescent jellyfish floating slowly upward */
          var ju = (t / (15000 + k * 2400) + k * 0.31) % 1;
          var jx = s * (0.16 + k * 0.24) + Math.sin(t / 1300 + k * 2) * s * 0.035;
          var jy = (1.12 - ju * 1.24) * sh;
          var jp = 1 + 0.14 * Math.sin(t / 420 + k * 1.7);
          var jr = s * 0.022;
          c.save(); c.translate(jx, jy);
          c.strokeStyle = k % 2 ? "rgba(244,114,182,0.38)" : "rgba(103,232,249,0.4)";
          c.lineWidth = Math.max(1, s * 0.003);
          for (var jt = -1; jt <= 1; jt++) {
            c.beginPath(); c.moveTo(jt * jr * 0.45, 0);
            c.quadraticCurveTo(jt * jr * 0.55 + Math.sin(t / 280 + jt + k) * jr * 0.35, jr * 0.85, jt * jr * 0.4, jr * 1.65);
            c.stroke();
          }
          c.fillStyle = k % 2 ? "rgba(244,114,182,0.36)" : "rgba(103,232,249,0.38)";
          c.beginPath(); c.ellipse(0, 0, jr * jp, jr * 0.72 / jp, 0, Math.PI, TAU); c.closePath(); c.fill();
          c.restore();
        } else if (k <= 9) {
          /* Schools of small tropical reef fish darting horizontally */
          var fDir = k % 2 ? 1 : -1;
          var fu = (t / (8200 + (k % 3) * 1800) + k * 0.19) % 1;
          var fx = (fDir > 0 ? (fu * 1.2 - 0.1) : (1.1 - fu * 1.2)) * s;
          var fy = sh * (0.12 + ((k * 0.29) % 0.78)) + Math.sin(t / 600 + k * 2.1) * sh * 0.025;
          var fl2 = s * 0.017;
          c.save(); c.translate(fx, fy); if (fDir < 0) c.scale(-1, 1);
          c.fillStyle = k % 3 === 0 ? "rgba(251,146,60,0.62)" : (k % 3 === 1 ? "rgba(250,204,21,0.58)" : "rgba(56,189,248,0.58)");
          c.beginPath(); c.ellipse(0, 0, fl2, fl2 * 0.52, 0, 0, TAU); c.fill();
          c.beginPath(); c.moveTo(-fl2 * 0.85, 0); c.lineTo(-fl2 * 1.45, -fl2 * 0.48); c.lineTo(-fl2 * 1.45, fl2 * 0.48); c.closePath(); c.fill();
          c.restore();
        } else {
          /* Rising pearlescent ocean air bubbles */
          var bu = (t / 6800 + k * 0.137) % 1;
          var bx = ((k * 0.618) % 1) * s + Math.sin(t / 850 + k) * s * 0.022;
          var by = (1 - bu) * sh, br0 = s * (0.004 + (k % 3) * 0.0022);
          var ba = Math.sin(bu * Math.PI) * 0.58;
          c.strokeStyle = "rgba(186,230,253," + ba.toFixed(2) + ")"; c.lineWidth = 1.2;
          c.beginPath(); c.arc(bx, by, br0, 0, TAU); c.stroke();
          c.fillStyle = "rgba(255,255,255," + (ba * 0.7).toFixed(2) + ")";
          c.beginPath(); c.arc(bx - br0 * 0.3, by - br0 * 0.3, br0 * 0.28, 0, TAU); c.fill();
        }
      } else if (tex === "sweet") {
        u = (t / 7800 + k * 0.16) % 1; x = ((k * 0.618) % 1) * s + Math.sin(t / 1000 + k) * s * 0.025; y = (1 - u) * sh;
        a = Math.sin(u * Math.PI) * 0.65;
        c.fillStyle = ["rgba(244,114,182,", "rgba(253,224,71,", "rgba(56,189,248,", "rgba(255,255,255,"][k % 4] + a.toFixed(2) + ")";
        c.beginPath(); c.arc(x, y, s * (0.004 + (k % 3) * 0.0018), 0, TAU); c.fill();
      } else if (tex === "sakura" || tex === "autumn") {
        u = (t / 9500 + k * 0.147) % 1; x = ((k * 0.618) % 1) * s + Math.sin(t / 1200 + k) * s * 0.035; y = u * sh;
        c.save(); c.translate(x, y); c.rotate(t / 1100 + k * 2);
        c.fillStyle = tex === "sakura" ? "rgba(244,114,182,0.55)" : (k % 2 ? "rgba(239,68,68,0.55)" : "rgba(245,158,11,0.55)");
        c.beginPath(); c.ellipse(0, 0, s * 0.009, s * 0.005, 0, 0, TAU); c.fill(); c.restore();
      } else if (tex === "kingdom" || tex === "egypt" || tex === "filigree" || tex === "diwali" || tex === "marble" || tex === "jade") {
        u = (t / 8500 + k * 0.17) % 1; x = ((k * 0.73) % 1) * s + Math.sin(t / 1500 + k) * s * 0.02; y = (1 - u) * sh;
        a = Math.sin(u * Math.PI) * 0.55;
        c.fillStyle = tex === "diwali" ? "rgba(251,146,60," + a.toFixed(2) + ")" : "rgba(253,224,71," + a.toFixed(2) + ")";
        c.beginPath(); c.arc(x, y, s * (0.0028 + (k % 3) * 0.0012), 0, TAU); c.fill();
      } else if (tex === "grass") {
        x = ((k * 0.53) % 1) * s + Math.sin(t / 900 + k * 2) * s * 0.03; y = ((k * 0.37) % 1) * sh + Math.cos(t / 1100 + k) * sh * 0.03;
        a = 0.2 + 0.6 * Math.abs(Math.sin(t / 550 + k));
        c.fillStyle = "rgba(217,249,157," + a.toFixed(2) + ")"; c.beginPath(); c.arc(x, y, s * 0.004, 0, TAU); c.fill();
      } else if (tex === "waves" || tex === "cloud" || tex === "pirate" || tex === "raft") {
        u = (t / 11000 + k * 0.19) % 1; x = (u * 1.15 - 0.08) * s; y = ((k * 0.618) % 1) * sh;
        c.fillStyle = tex === "cloud" ? "rgba(255,255,255,0.22)" : "rgba(186,230,253,0.18)";
        c.beginPath(); c.ellipse(x, y, s * 0.045, s * 0.012, 0, 0, TAU); c.fill();
      } else if (tex === "disco" || tex === "aurora") {
        a = 0.08 + 0.08 * Math.sin(t / 700 + k);
        x = ((k * 0.618) % 1) * s; y = ((k * 0.382) % 1) * sh;
        c.fillStyle = "hsla(" + Math.round((t * 0.06 + k * 35) % 360) + ",90%,65%," + a.toFixed(2) + ")";
        c.beginPath(); c.arc(x, y, s * 0.025, 0, TAU); c.fill();
      } else if (tex === "lava" || tex === "steampunk") {
        u = (t / 7000 + k * 0.19) % 1; x = ((k * 0.57) % 1) * s + Math.sin(t / 650 + k) * s * 0.015; y = (1 - u) * sh;
        c.fillStyle = tex === "lava" ? "rgba(251,146,60," + (0.7 * (1 - u)).toFixed(2) + ")" : "rgba(226,232,240," + (0.25 * (1 - u)).toFixed(2) + ")";
        c.beginPath(); c.arc(x, y, s * (tex === "steampunk" ? 0.011 : 0.0045), 0, TAU); c.fill();
      }
    }
    c.restore();
  };
  api.speed = function () { return (api.isShowcaseFast && api.isShowcaseFast()) ? 2 : S.speed; };
  api.dur = function (ms) { return ms / api.speed(); };
  api.getTrail = function () { return S.trail; };
  api.getPiece = function () { return S.piece; };
  api.getCenter = function () { return S.center; };
  api.getPaletteId = function () { return S.palette; };
  api.boards = function () { return BOARD_IDS.slice(); };
  api.pieces = function () { return PIECES.map(function (p) { return p[0]; }); };
  api.pieceList = function () { return PIECES.slice(); };
  api.ensurePieceArt = ensurePieceArt;
  api.ensureAllPiecePacks = ensureAllPiecePacks;
  api.avatarList = function () { return AVATARS.slice(); };
  api.getAvatar = function () { return S.avatar || "prince"; };
  api.getAvatarSprite = function (id) { return (ART.avatars && id) ? ART.avatars[id] : null; };
  api.ensureAvatarArt = ensureAvatarArt;
  api.ensureAllAvatarPacks = ensureAllAvatarPacks;
  api.subscribe = function (fn) {
    subList.push(fn);
    var unsub = origSubscribe(fn);
    return function () { var i = subList.indexOf(fn); if (i >= 0) subList.splice(i, 1); unsub(); };
  };

  function notifyGames(key) {
    var snap = api.getPrefs();
    snap.style = S.style; snap.board = S.board; snap.piece = S.piece; snap.palette = S.palette; snap.dice = S.dice; snap.speed = S.speed; snap.snake = S.snake; snap.ladder = S.ladder;
    if (subList.length) {
      for (var i = 0; i < subList.length; i++) { try { subList[i](snap, key); } catch (e) { } }
    } else {
      // Fallback redraw if games mounted before this plugin loaded
      var alt = S.style === "modern" ? "classic" : "modern";
      origSetPref("style", alt); origSetPref("style", S.style);
    }
  }

  /* ---------- HD themed scenes for the full-screen backdrop (one hand-painted scene per board) ---------- */
  function bdRng(seed) { var t = seed >>> 0; return function () { t += 0x6D2B79F5; var r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
  function bdA(hex, al) { var h = String(hex || "#000").replace("#", ""); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16) || 0; return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + al + ")"; }
  function bdLin(c, x0, y0, x1, y1, st) { var g = c.createLinearGradient(x0, y0, x1, y1); for (var i = 0; i < st.length; i++) g.addColorStop(st[i][0], st[i][1]); return g; }
  function bdRad(c, x, y, r, st) { var g = c.createRadialGradient(x, y, 0, x, y, r); for (var i = 0; i < st.length; i++) g.addColorStop(st[i][0], st[i][1]); return g; }
  function bdGlow(c, x, y, r, col, al) { c.fillStyle = bdRad(c, x, y, r, [[0, bdA(col, al)], [1, bdA(col, 0)]]); c.fillRect(x - r, y - r, r * 2, r * 2); }
  function bdDot(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
  function bdStar4(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); }
  function bdVignette(c, w, h, al) { c.fillStyle = bdRad(c, w / 2, h * 0.46, Math.max(w, h) * 0.78, [[0, "rgba(0,0,0,0)"], [0.62, "rgba(0,0,0,0)"], [1, "rgba(0,0,0," + al + ")"]]); c.fillRect(0, 0, w, h); }
  function bdPetal(c, x, y, s, rot, fill) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = fill; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-s * 0.9, -s * 0.5, -s * 0.7, -s * 1.5, 0, -s * 1.25); c.bezierCurveTo(s * 0.7, -s * 1.5, s * 0.9, -s * 0.5, 0, 0); c.fill(); c.restore(); }

  var BD_SCENES = {
    mesh: function (c, b, w, h, R) {
      var i, x, y, P = [[0.1, 0.06, b.glow], [0.96, 0.3, b.accent], [0.04, 0.8, b.accent], [0.92, 0.96, b.glow]];
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, b.base2], [1, b.base]]); c.fillRect(0, 0, w, h);
      for (i = 0; i < P.length; i++) bdGlow(c, P[i][0] * w, P[i][1] * h, w * 0.95, P[i][2], b.dark ? 0.3 : 0.26);
      for (y = 13; y < h; y += 26) for (x = 13; x < w; x += 26) bdDot(c, x, y, 1.1, b.dark ? "rgba(255,255,255,.07)" : bdA(b.line, 0.18));
      bdVignette(c, w, h, b.dark ? 0.4 : 0.1);
    },
    classic: function (c, b, w, h, R) {
      var i, cs = [["#ef4444", 0, 0], ["#22c55e", w, 0], ["#38bdf8", 0, h], ["#facc15", w, h]];
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#fffdf7"], [1, "#f1e6cf"]]); c.fillRect(0, 0, w, h);
      c.lineWidth = 1; c.strokeStyle = "rgba(146,64,14,.07)";
      c.beginPath(); for (i = -h; i < w; i += 34) { c.moveTo(i, 0); c.lineTo(i + h, h); c.moveTo(i + h, 0); c.lineTo(i, h); } c.stroke();
      for (i = 0; i < 4; i++) bdGlow(c, cs[i][1], cs[i][2], w * 0.95, cs[i][0], 0.3);
      bdGlow(c, w / 2, h * 0.5, w * 0.8, "#ffffff", 0.7);
      bdVignette(c, w, h, 0.16);
    },
    grass: function (c, b, w, h, R) {
      var i, k, x, y, L, ph, cl = ["#a7f3d0", "#86efac", "#4ade80", "#16a34a", "#166534"];
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#7dd3fc"], [0.4, "#d9f99d"], [1, "#4ade80"]]); c.fillRect(0, 0, w, h);
      bdGlow(c, w * 0.82, h * 0.08, w * 0.6, "#fef9c3", 0.95);
      for (i = 0; i < 5; i++) { x = R() * w; y = h * (0.06 + R() * 0.2); for (k = 0; k < 5; k++) { c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(x + k * 22 - 40, y + (k % 2) * 6, 30 + R() * 14, 14 + R() * 6, 0, 0, 6.2832); c.fill(); } }
      for (L = 0; L < 5; L++) {
        y = h * (0.5 + L * 0.095); ph = R() * 6; c.fillStyle = cl[L]; c.beginPath(); c.moveTo(0, h);
        for (x = 0; x <= w; x += 6) c.lineTo(x, y + Math.sin(x * (0.012 + L * 0.004) + ph) * (16 + L * 3));
        c.lineTo(w, h); c.closePath(); c.fill();
      }
      c.lineCap = "round";
      for (i = 0; i < 420; i++) { x = R() * w; y = h - R() * h * 0.34; k = 8 + R() * 22; c.strokeStyle = R() < 0.5 ? "rgba(21,128,61,.55)" : "rgba(134,239,172,.55)"; c.lineWidth = 1.2 + R(); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (R() - 0.5) * 10, y - k * 0.6, x + (R() - 0.5) * 14, y - k); c.stroke(); }
      for (i = 0; i < 46; i++) { x = R() * w; y = h * (0.62 + R() * 0.36); bdDot(c, x, y, 3.2, ["#ffffff", "#fbcfe8", "#fde047"][i % 3]); bdDot(c, x, y, 1.2, "#f59e0b"); }
      for (i = 0; i < 16; i++) bdDot(c, R() * w, R() * h * 0.7, 8 + R() * 26, "rgba(255,255,255,.11)");
      bdVignette(c, w, h, 0.14);
    },
    wood: function (c, b, w, h, R) {
      var pw = 76, x, i, j, y, px, n;
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#8a5a30"], [1, "#4a2c14"]]); c.fillRect(0, 0, w, h);
      for (x = -10, n = 0; x < w; x += pw, n++) {
        c.fillStyle = (n % 2 ? "rgba(255,200,120,.07)" : "rgba(0,0,0,.09)"); c.fillRect(x, 0, pw, h);
        for (j = 0; j < 16; j++) {
          px = x + 4 + R() * (pw - 8); c.strokeStyle = R() < 0.6 ? "rgba(30,14,4,.16)" : "rgba(255,210,150,.08)"; c.lineWidth = 0.6 + R() * 1.4; c.beginPath();
          var ph = R() * 6, am = 1.5 + R() * 3.5; for (y = 0; y <= h; y += 16) { var xx = px + Math.sin(y * 0.014 + ph) * am; if (y === 0) c.moveTo(xx, y); else c.lineTo(xx, y); } c.stroke();
        }
        c.fillStyle = "rgba(0,0,0,.42)"; c.fillRect(x, 0, 2, h); c.fillStyle = "rgba(255,220,170,.14)"; c.fillRect(x + 2, 0, 1, h);
      }
      for (i = 0; i < 5; i++) { px = R() * w; y = R() * h; for (j = 4; j > 0; j--) { c.strokeStyle = "rgba(30,14,4," + (0.1 + j * 0.05) + ")"; c.lineWidth = 1.4; c.beginPath(); c.ellipse(px, y, 5 + j * 5, 9 + j * 8, 0, 0, 6.2832); c.stroke(); } }
      bdGlow(c, w * 0.5, h * 0.12, w * 1.0, "#ffd699", 0.38); bdVignette(c, w, h, 0.62);
    },
    felt: function (c, b, w, h, R) {
      var i, x, y;
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#0b7a5a"], [1, "#033f2f"]]); c.fillRect(0, 0, w, h);
      bdGlow(c, w / 2, h * 0.3, w * 1.1, "#34d399", 0.4);
      for (i = 0; i < 9000; i++) { c.fillStyle = R() < 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)"; c.fillRect(R() * w, R() * h, 1.2, 1.2); }
      c.strokeStyle = "rgba(251,191,36,.07)"; c.lineWidth = 1; c.beginPath();
      for (i = -h; i < w; i += 46) { c.moveTo(i, 0); c.lineTo(i + h, h); c.moveTo(i + h, 0); c.lineTo(i, h); } c.stroke();
      c.strokeStyle = "rgba(251,191,36,.4)"; c.lineWidth = 2; c.strokeRect(14, 14, w - 28, h - 28);
      c.strokeStyle = "rgba(251,191,36,.18)"; c.lineWidth = 1; c.strokeRect(22, 22, w - 44, h - 44);
      for (i = 0; i < 4; i++) { x = i % 2 ? w - 14 : 14; y = i < 2 ? 14 : h - 14; bdStar4(c, x, y, 9, "rgba(251,191,36,.7)"); }
      bdVignette(c, w, h, 0.55);
    },
    cyber: function (c, b, w, h, R) {
      var i, k, hor = h * 0.58, cx = w / 2, sr = w * 0.36, bg;
      bg = bdLin(c, 0, 0, 0, hor, [[0, "#0b0220"], [0.7, "#1e1b4b"], [1, "#4c1d95"]]); c.fillStyle = bg; c.fillRect(0, 0, w, hor);
      for (i = 0; i < 110; i++) bdDot(c, R() * w, R() * hor * 0.9, R() * 1.1 + 0.3, "rgba(255,255,255," + (0.25 + R() * 0.6) + ")");
      c.save(); c.beginPath(); c.arc(cx, hor - sr * 0.6, sr, 0, 6.2832); c.clip();
      c.fillStyle = bdLin(c, 0, hor - sr * 1.6, 0, hor, [[0, "#f0abfc"], [0.55, "#f472b6"], [1, "#22d3ee"]]); c.fillRect(cx - sr, hor - sr * 1.6, sr * 2, sr * 2);
      c.fillStyle = bg; for (k = 0; k < 7; k++) c.fillRect(cx - sr, hor - sr * 0.9 + k * sr * 0.16 + k * 1.6, sr * 2, 3 + k * 1.7);
      c.restore();
      bdGlow(c, cx, hor, w * 0.9, "#a78bfa", 0.35);
      c.fillStyle = bdLin(c, 0, hor, 0, h, [[0, "#1a0b3d"], [1, "#07021a"]]); c.fillRect(0, hor, w, h - hor);
      c.save(); c.shadowColor = "#a78bfa"; c.shadowBlur = 7; c.strokeStyle = "rgba(167,139,250,.65)"; c.lineWidth = 1.2; c.beginPath();
      for (i = -16; i <= 16; i++) { c.moveTo(cx, hor); c.lineTo(cx + i * w * 0.26, h); }
      for (k = 1; k <= 15; k++) { var yy = hor + (h - hor) * Math.pow(k / 15, 2.3); c.moveTo(0, yy); c.lineTo(w, yy); }
      c.stroke(); c.restore();
      c.fillStyle = "rgba(34,211,238,.9)"; c.fillRect(0, hor - 1, w, 2);
      bdVignette(c, w, h, 0.4);
    },
    ocean: function (c, b, w, h, R) {
      var i, k, x, y, ph;
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#0e6ba8"], [0.5, "#0c3d66"], [1, "#041a30"]]); c.fillRect(0, 0, w, h);
      for (i = 0; i < 8; i++) { x = R() * w * 1.1 - w * 0.05; k = 20 + R() * 40; c.fillStyle = bdLin(c, x, 0, x, h * 0.85, [[0, "rgba(186,230,253,.16)"], [1, "rgba(186,230,253,0)"]]); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + k, 0); c.lineTo(x + k * 3 + 50, h * 0.85); c.lineTo(x - k, h * 0.85); c.closePath(); c.fill(); }
      for (i = 0; i < 9; i++) {
        y = h * (0.12 + i * 0.1); ph = R() * 6; c.beginPath(); c.moveTo(0, h);
        for (x = 0; x <= w; x += 5) c.lineTo(x, y + Math.sin(x * 0.02 + ph + i) * (9 + i * 1.2) + Math.sin(x * 0.047 + ph) * 3);
        c.lineTo(w, h); c.closePath(); c.fillStyle = "rgba(14,116,184," + (0.05 + i * 0.012) + ")"; c.fill();
        c.strokeStyle = "rgba(186,230,253," + (0.14 + i * 0.03) + ")"; c.lineWidth = 1.3; c.stroke();
      }
      for (i = 0; i < 46; i++) { x = R() * w; y = R() * h; k = 2 + R() * 9; c.strokeStyle = "rgba(224,242,254,.42)"; c.lineWidth = 1; c.beginPath(); c.arc(x, y, k, 0, 6.2832); c.stroke(); bdDot(c, x - k * 0.35, y - k * 0.35, k * 0.22, "rgba(255,255,255,.7)"); }
      bdGlow(c, w * 0.5, 0, w * 0.9, "#7dd3fc", 0.3); bdVignette(c, w, h, 0.5);
    },
    gold: function (c, b, w, h, R) {
      var i, k, cx = w / 2, cy = h * 0.42, r, n;
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#3b1457"], [0.5, "#2b123f"], [1, "#16051f"]]); c.fillRect(0, 0, w, h);
      bdGlow(c, cx, cy, w * 1.1, "#f59e0b", 0.3);
      c.save(); c.translate(cx, cy); c.strokeStyle = "rgba(251,191,36,.2)"; c.lineWidth = 1.2;
      for (r = 36; r < w * 1.05; r += 34) { c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.stroke(); n = Math.round(r / 7); for (k = 0; k < n; k++) { var a = k / n * 6.2832; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 9, a + 1.57, a + 4.71); c.stroke(); } }
      c.strokeStyle = "rgba(251,191,36,.12)"; for (k = 0; k < 48; k++) { c.rotate(6.2832 / 48); c.beginPath(); c.moveTo(20, 0); c.lineTo(w * 1.1, 0); c.stroke(); }
      c.restore();
      for (i = 0; i < 70; i++) bdStar4(c, R() * w, R() * h, 2 + R() * 4, "rgba(253,230,138," + (0.35 + R() * 0.5) + ")");
      c.strokeStyle = "rgba(251,191,36,.45)"; c.lineWidth = 1.4;
      for (i = 0; i < 2; i++) for (k = 0; k * 22 < w + 22; k++) { c.beginPath(); c.arc(k * 22, i ? h : 0, 11, i ? Math.PI : 0, i ? 6.2832 : Math.PI); c.stroke(); }
      bdVignette(c, w, h, 0.5);
    },
    sakura: function (c, b, w, h, R) {
      var i, x, y, k;
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#fff1f6"], [0.5, "#fbcfe8"], [1, "#f9a8d4"]]); c.fillRect(0, 0, w, h);
      bdGlow(c, w * 0.15, 0, w * 1.2, "#ffffff", 0.85);
      for (i = 0; i < 14; i++) bdDot(c, R() * w, R() * h, 10 + R() * 34, "rgba(255,255,255,.2)");
      c.strokeStyle = "rgba(131,24,67,.5)"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(-10, h * 0.1); c.bezierCurveTo(w * 0.3, h * 0.04, w * 0.55, h * 0.16, w * 1.05, h * 0.08); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.moveTo(w * 0.3, h * 0.05); c.quadraticCurveTo(w * 0.34, h * 0.11, w * 0.28, h * 0.17); c.moveTo(w * 0.6, h * 0.13); c.quadraticCurveTo(w * 0.7, h * 0.2, w * 0.78, h * 0.19); c.stroke();
      for (i = 0; i < 22; i++) {
        x = i < 11 ? R() * w : R() * w * 0.9; y = i < 11 ? h * (0.03 + R() * 0.17) : R() * h; k = 9 + R() * 9;
        for (var p = 0; p < 5; p++) bdPetal(c, x, y, k, p * 1.2566 + R() * 0.2, "rgba(251,113,160," + (0.6 + R() * 0.3) + ")");
        bdDot(c, x, y, k * 0.2, "#fbbf24");
      }
      for (i = 0; i < 80; i++) { c.save(); c.shadowColor = "rgba(244,114,182,.6)"; c.shadowBlur = R() < 0.3 ? 10 : 0; bdPetal(c, R() * w, R() * h, 5 + R() * 11, R() * 6.28, "rgba(255," + (205 + (R() * 40 | 0)) + ",225," + (0.5 + R() * 0.45) + ")"); c.restore(); }
      c.fillStyle = bdLin(c, 0, h * 0.7, 0, h, [[0, "rgba(255,255,255,0)"], [1, "rgba(255,241,246,.7)"]]); c.fillRect(0, h * 0.7, w, h * 0.3);
      bdVignette(c, w, h, 0.1);
    },
    lava: function (c, b, w, h, R) {
      var i, k, x, y, n;
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#070202"], [0.55, "#2a0b0a"], [1, "#7c2d12"]]); c.fillRect(0, 0, w, h);
      bdGlow(c, w / 2, h, w * 1.1, "#f97316", 0.6); bdGlow(c, w * 0.2, h * 0.9, w * 0.7, "#ef4444", 0.35);
      for (i = 0; i < 6; i++) bdDot(c, R() * w, R() * h * 0.4, 40 + R() * 80, "rgba(0,0,0,.22)");
      c.lineCap = "round"; c.lineJoin = "round";
      for (i = 0; i < 9; i++) {
        x = R() * w; y = h; n = 6 + (R() * 6 | 0); c.beginPath(); c.moveTo(x, y);
        for (k = 0; k < n; k++) { x += (R() - 0.5) * 70; y -= 24 + R() * 60; c.lineTo(x, y); }
        c.save(); c.shadowColor = "#f97316"; c.shadowBlur = 16; c.strokeStyle = "rgba(251,146,60,.8)"; c.lineWidth = 3.2; c.stroke(); c.restore();
        c.strokeStyle = "rgba(254,240,138,.9)"; c.lineWidth = 1; c.stroke();
      }
      for (i = 0; i < 100; i++) { c.save(); c.shadowColor = "#fb923c"; c.shadowBlur = 8; bdDot(c, R() * w, h - Math.pow(R(), 1.6) * h, 0.8 + R() * 2.2, "rgba(253,186,116,.95)"); c.restore(); }
      bdVignette(c, w, h, 0.55);
    },
    aurora: function (c, b, w, h, R) {
      var i, k, x, y0, len, col = [b.accent, "#a855f7", "#38bdf8"], pts;
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#020617"], [0.5, "#051923"], [1, "#161a42"]]); c.fillRect(0, 0, w, h);
      for (i = 0; i < 180; i++) bdDot(c, R() * w, R() * h * 0.8, R() * 1.2 + 0.25, "rgba(255,255,255," + (0.2 + R() * 0.7) + ")");
      for (k = 0; k < 3; k++) {
        var p1 = R() * 6, p2 = R() * 6, p3 = R() * 6;
        for (x = 0; x < w; x += 3) {
          y0 = h * (0.2 + k * 0.1) + Math.sin(x * 0.012 + p1) * h * 0.05 + Math.sin(x * 0.031 + p2) * h * 0.015; len = h * (0.2 + 0.1 * Math.sin(x * 0.02 + p3));
          c.fillStyle = bdLin(c, 0, y0, 0, y0 + len, [[0, bdA(col[k], 0)], [0.12, bdA(col[k], 0.5)], [1, bdA(col[k], 0)]]); c.fillRect(x, y0, 3.4, len);
        }
      }
      c.fillStyle = "#020617"; c.beginPath(); c.moveTo(0, h); pts = 0;
      for (x = 0; x <= w + 30; x += 30) { c.lineTo(x, h * 0.9 - (R() * 0.07 + (Math.sin(x * 0.012) + 1) * 0.04) * h); } c.lineTo(w, h); c.closePath(); c.fill();
      bdVignette(c, w, h, 0.4);
    },
    kingdom: function (c, b, w, h, R) {
      var i;
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#6d2a86"], [0.5, "#4a1a63"], [1, "#2b0f40"]]); c.fillRect(0, 0, w, h);
      for (i = 0; i < 16; i++) bdDot(c, R() * w, R() * h, 30 + R() * 90, "rgba(" + (R() < 0.5 ? "255,170,90" : "200,120,255") + "," + (0.05 + R() * 0.1).toFixed(2) + ")");
      bdGlow(c, w * 0.5, h * 0.45, w * 0.9, "#a855f7", 0.28);
      for (i = 0; i < 26; i++) bdStar4(c, R() * w, R() * h, 2 + R() * 3, "rgba(253,230,138," + (0.25 + R() * 0.4).toFixed(2) + ")");
      bdVignette(c, w, h, 0.45);
    },
    retro: function (c, b, w, h, R) {
      var i, x, y, bm = ["00100000100", "00010001000", "00111111100", "01101110110", "11111111111", "10111111101", "10100000101", "00011011000"], ps = 5, ox, oy;
      c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#05080f"], [1, "#0f1d2b"]]); c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(34,197,94,.08)"; c.lineWidth = 1; c.beginPath(); for (x = 0; x < w; x += 18) { c.moveTo(x, 0); c.lineTo(x, h); } for (y = 0; y < h; y += 18) { c.moveTo(0, y); c.lineTo(w, y); } c.stroke();
      for (i = 0; i < 70; i++) { c.fillStyle = ["#4ade80", "#fde047", "#f472b6", "#22d3ee", "#ffffff"][i % 5]; c.globalAlpha = 0.3 + R() * 0.6; c.fillRect((R() * w / 3 | 0) * 3, (R() * h / 3 | 0) * 3, 3, 3); } c.globalAlpha = 1;
      for (i = 0; i < 3; i++) { ox = w * (0.12 + i * 0.3); oy = h * (0.05 + (i % 2) * 0.05); c.fillStyle = "rgba(74,222,128,.2)"; for (y = 0; y < 8; y++) for (x = 0; x < 11; x++) if (bm[y][x] === "1") c.fillRect(ox + x * ps, oy + y * ps, ps, ps); }
      bdGlow(c, w / 2, h, w, "#22c55e", 0.3); c.fillStyle = "rgba(74,222,128,.8)"; c.fillRect(0, h - 4, w, 4);
      c.fillStyle = "rgba(0,0,0,.2)"; for (y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.5);
      bdVignette(c, w, h, 0.5);
    },
    marble: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, w, h, [[0, "#f8fafc"], [0.5, "#e2e8f0"], [1, "#cbd5e1"]]); c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(217,119,6,.16)"; c.lineWidth = 2;
      for (i = 0; i < 14; i++) { c.beginPath(); c.moveTo(R() * w, 0); c.bezierCurveTo(R() * w, h * 0.35, R() * w, h * 0.7, R() * w, h); c.stroke(); }
      bdGlow(c, w * 0.5, h * 0.35, w * 0.75, "#f59e0b", 0.18); bdVignette(c, w, h, 0.25);
    },
    pirate: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#0891b2"], [0.5, "#06b6d4"], [1, "#0369a1"]]); c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(255,255,255,0.16)"; c.lineWidth = 2;
      for (i = 0; i < 22; i++) { c.beginPath(); c.arc(R() * w, R() * h, 28 + R() * 58, 0, 6.2832); c.stroke(); }
      /* subtle underwater shark & manta silhouettes */
      c.save(); c.fillStyle = "rgba(8,47,73,0.22)";
      c.translate(w * 0.24, h * 0.84); c.rotate(-0.4);
      c.beginPath(); c.ellipse(0, 0, 44, 14, 0, 0, 6.2832); c.fill();
      c.beginPath(); c.moveTo(-40, 0); c.lineTo(-68, -22); c.lineTo(-56, 0); c.lineTo(-68, 22); c.closePath(); c.fill();
      c.restore();
      bdGlow(c, w * 0.5, h * 0.45, w * 0.85, "#67e8f9", 0.22); bdVignette(c, w, h, 0.28);
    },
    raft: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#0ea5e9"], [0.5, "#22d3ee"], [1, "#0284c7"]]); c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(255,255,255,0.26)"; c.lineWidth = 2.2;
      for (i = 0; i < 28; i++) { c.beginPath(); c.arc(R() * w, R() * h, 24 + R() * 54, 0, 6.2832); c.stroke(); }
      bdGlow(c, w * 0.5, h * 0.45, w * 0.9, "#a5f3fc", 0.24); bdVignette(c, w, h, 0.2);
    },
    diwali: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#170b3b"], [0.55, "#2e1065"], [1, "#451a03"]]); c.fillRect(0, 0, w, h);
      for (i = 0; i < 24; i++) bdGlow(c, R() * w, R() * h, 28 + R() * 55, i % 2 ? "#fbbf24" : "#fb923c", 0.24);
      for (i = 0; i < 36; i++) bdStar4(c, R() * w, R() * h, 2 + R() * 4, "rgba(254,240,138,.65)");
      bdVignette(c, w, h, 0.42);
    },
    disco: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, w, h, [[0, "#0f0728"], [0.5, "#312e81"], [1, "#4a044e"]]); c.fillRect(0, 0, w, h);
      for (i = 0; i < 22; i++) bdGlow(c, R() * w, R() * h, 35 + R() * 75, ["#e879f9", "#22d3ee", "#fbbf24", "#f472b6"][i % 4], 0.22);
      bdVignette(c, w, h, 0.45);
    },
    jade: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#022c22"], [0.55, "#065f46"], [1, "#022c22"]]); c.fillRect(0, 0, w, h);
      bdGlow(c, w * 0.5, h * 0.42, w * 0.8, "#34d399", 0.24);
      for (i = 0; i < 22; i++) bdStar4(c, R() * w, R() * h, 2 + R() * 3.5, "rgba(251,191,36,.45)");
      bdVignette(c, w, h, 0.45);
    },
    cloud: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#7dd3fc"], [0.55, "#bae6fd"], [1, "#f0f9ff"]]); c.fillRect(0, 0, w, h);
      for (i = 0; i < 16; i++) bdDot(c, R() * w, R() * h, 38 + R() * 78, "rgba(255,255,255,0.34)");
      bdVignette(c, w, h, 0.16);
    },
    steampunk: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#1f120b"], [0.5, "#3b2112"], [1, "#140a05"]]); c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(217,119,6,.2)"; c.lineWidth = 3;
      for (i = 0; i < 9; i++) { var gx = R() * w, gy = R() * h, gr = 24 + R() * 58; c.beginPath(); c.arc(gx, gy, gr, 0, 6.2832); c.stroke(); }
      bdGlow(c, w * 0.5, h * 0.45, w * 0.85, "#f59e0b", 0.2); bdVignette(c, w, h, 0.52);
    },
    reef: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#0284c7"], [0.45, "#0c4a6e"], [1, "#041c32"]]); c.fillRect(0, 0, w, h);
      /* streaming underwater sunbeams */
      for (i = 0; i < 4; i++) {
        var bx0 = w * (0.12 + i * 0.25);
        c.fillStyle = bdLin(c, bx0, 0, bx0 + w * 0.06, h * 0.65, [[0, "rgba(186,230,253,0.22)"], [1, "rgba(186,230,253,0)"]]);
        c.beginPath(); c.moveTo(bx0 - w * 0.06, 0); c.lineTo(bx0 + w * 0.06, 0); c.lineTo(bx0 + w * 0.16, h * 0.65); c.lineTo(bx0 - w * 0.02, h * 0.65); c.closePath(); c.fill();
      }
      /* coral reef silhouettes along bottom */
      for (i = 0; i < 9; i++) {
        var cx0 = w * (0.06 + i * 0.115), ch0 = h * (0.09 + (i % 3) * 0.035);
        c.fillStyle = ["#be185d", "#0f766e", "#7e22ce", "#ea580c"][i % 4];
        c.globalAlpha = 0.45;
        c.beginPath(); c.arc(cx0, h, ch0, Math.PI, TAU); c.fill();
      }
      c.globalAlpha = 1;
      for (i = 0; i < 24; i++) bdDot(c, R() * w, R() * h, 3 + R() * 8, "rgba(186,230,253,0.22)");
      bdGlow(c, w * 0.5, h * 0.45, w * 0.85, "#38bdf8", 0.25); bdVignette(c, w, h, 0.4);
    },
    egypt: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#78350f"], [0.45, "#b45309"], [1, "#7c2d12"]]); c.fillRect(0, 0, w, h);
      /* carved top & bottom sandstone frieze bands */
      c.fillStyle = "rgba(69,26,3,0.28)"; c.fillRect(0, h * 0.05, w, h * 0.12); c.fillRect(0, h * 0.82, w, h * 0.14);
      c.strokeStyle = "rgba(253,224,71,0.34)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, h * 0.05); c.lineTo(w, h * 0.05); c.moveTo(0, h * 0.17); c.lineTo(w, h * 0.17);
      c.moveTo(0, h * 0.82); c.lineTo(w, h * 0.82); c.moveTo(0, h * 0.96); c.lineTo(w, h * 0.96); c.stroke();
      for (i = 0; i < 18; i++) bdStar4(c, R() * w, R() * h, 2.5 + R() * 4, "rgba(254,240,138,.4)");
      bdGlow(c, w * 0.5, h * 0.45, w * 0.85, "#fbbf24", 0.28); bdVignette(c, w, h, 0.42);
    },
    sweet: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#7dd3fc"], [0.5, "#e0f2fe"], [1, "#fbcfe8"]]); c.fillRect(0, 0, w, h);
      /* pastel lavender frosting mountains along the bottom */
      for (i = 0; i < 5; i++) {
        var mx = w * (0.08 + i * 0.22), mh = h * (0.18 + (i % 2) * 0.06);
        c.fillStyle = i % 2 ? "#c084fc" : "#a855f7";
        c.beginPath(); c.moveTo(mx - w * 0.2, h); c.quadraticCurveTo(mx, h - mh, mx + w * 0.2, h); c.closePath(); c.fill();
      }
      for (i = 0; i < 16; i++) bdDot(c, R() * w, R() * h * 0.45, 24 + R() * 44, "rgba(255,255,255,0.45)");
      bdGlow(c, w * 0.5, h * 0.48, w * 0.8, "#f472b6", 0.2); bdVignette(c, w, h, 0.16);
    },
    autumn: function (c, b, w, h, R) {
      var i; c.fillStyle = bdLin(c, 0, 0, 0, h, [[0, "#15803d"], [0.5, "#22c55e"], [1, "#14532d"]]); c.fillRect(0, 0, w, h);
      for (i = 0; i < 42; i++) bdDot(c, R() * w, R() * h, 16 + R() * 34, i % 2 ? "rgba(134,239,172,0.16)" : "rgba(20,83,45,0.22)");
      for (i = 0; i < 16; i++) bdPetal(c, R() * w, R() * h, 10 + R() * 12, R() * 6, i % 2 ? "rgba(249,115,22,.48)" : "rgba(250,204,21,.44)");
      bdGlow(c, w * 0.5, h * 0.45, w * 0.85, "#bef264", 0.2); bdVignette(c, w, h, 0.32);
    }
  };
  var bdKey = "", bdResizeT = 0, bdDrawT = 0;
  function drawBackdropScene(el, b) {
    var W = Math.max(window.innerWidth || 360, 200), H = Math.max(window.innerHeight || 640, document.documentElement.clientHeight || 0, 300),
      dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.5), id = String(b.id || "").split("_")[0], tabNow = api.getTab ? api.getTab() : "ludo";
    var BG_PACK = {
      kingdom: "bgRoyal", wood: "bgRoyal", classic: "bgRoyal",
      jungle: "bgJungle", grass: "bgJungle",
      gold: "bgPalace", diwali: "bgPalace", marble: "bgPalace", desert: "bgPalace", jade: "bgPalace", felt: "bgPalace",
      cyber: "bgCyber", disco: "bgCyber", retro: "bgCyber", aurora: "bgCyber", galaxy: "bgCyber", toxic: "bgCyber",
      sakura: "bgSakura", cloud: "bgSakura",
      lava: "bgForge", steampunk: "bgForge",
      ocean: "bgOcean", glacier: "bgOcean",
      pirate: "bgLagoon", autumn: "bgMeadow", raft: "bgRaft",
      egypt: "bgEgypt", sweet: "bgCandy", reef: "bgReef"
    };
    var bgKey = (tabNow === "snakes" && (id === "kingdom" || id === "jungle" || id === "grass")) ? "bgJungle" : (BG_PACK[id] || "");
    var bgImg = (bgKey && ART[bgKey]) ? ART[bgKey] : null;
    var fullKey = [id + (b.dark ? "d" : "l"), W, H, dpr, bgImg ? ("art:" + bgKey) : "proc"].join("|"), cv = el.querySelector("canvas");
    if (fullKey === bdKey && cv) return;
    if (!cv) { cv = document.createElement("canvas"); el.appendChild(cv); }
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    if (bgImg) {
      /* subtle 9% overscan anchored slightly top-left keeps bottom-right corner clean on all aspect ratios */
      var sc = Math.max(W / bgImg.naturalWidth, H / bgImg.naturalHeight) * 1.09, dw = bgImg.naturalWidth * sc, dh = bgImg.naturalHeight * sc;
      c.drawImage(bgImg, (W - dw) * 0.4, (H - dh) * 0.4, dw, dh);
      bdVignette(c, W, H, 0.25); bdKey = fullKey; return;
    }
    var fn = BD_SCENES[id] || BD_SCENES.mesh, seed = 0, i; for (i = 0; i < id.length; i++) seed = (seed * 31 + id.charCodeAt(i)) | 0;
    fn(c, b, W, H, bdRng(seed + 1234567)); bdKey = fullKey;
  }

  /* ---------- Themed full-screen backdrop while playing (follows the selected board theme) ---------- */
  function paintBackdrop() {
    try {
      var el = document.getElementById("ag-backdrop");
      if (!el) {
        if (!document.body) return;
        el = document.createElement("div"); el.id = "ag-backdrop"; el.setAttribute("aria-hidden", "true");
        document.body.appendChild(el);
        if (!document.getElementById("ag-backdrop-css")) {
          var st = document.createElement("style"); st.id = "ag-backdrop-css";
          st.textContent = "#ag-backdrop{position:fixed;left:0;top:0;right:0;bottom:0;z-index:-1;pointer-events:none;display:none}" +
            "html.ag-game-on #ag-backdrop{display:block;animation:agBdIn .45s ease-out}" +
            "html.ag-game-on body{background:transparent!important}" +
            "html.ag-game-on body::before,html.ag-game-on body::after,html.ag-game-on[data-lkbg]:not(#lk0)::before{display:none!important}" +
            "#ag-backdrop canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}" +
            "@keyframes agBdIn{from{opacity:0}to{opacity:1}}";
          document.head.appendChild(st);
        }
      }
      var b = getBoard(), a = api.alpha;
      el.style.background = [
        "radial-gradient(90% 50% at 50% 0%," + a(b.glow, 0.42) + "," + a(b.glow, 0) + " 72%)",
        "radial-gradient(90% 50% at 50% 100%," + a(b.accent, 0.38) + "," + a(b.accent, 0) + " 72%)",
        "radial-gradient(circle at 2px 2px," + a(b.glow, 0.26) + " 1.6px," + a(b.glow, 0) + " 2.4px) 0 0/24px 24px",
        "linear-gradient(180deg," + b.base2 + "," + b.base + ")"
      ].join(",");
      clearTimeout(bdDrawT); bdDrawT = setTimeout(function () { try { drawBackdropScene(el, b); } catch (e2) { } }, 90); /* after the game appears, so Start never waits on it */
      if (!window.__agBdResize) { window.__agBdResize = 1; window.addEventListener("resize", function () { clearTimeout(bdResizeT); bdResizeT = setTimeout(function () { if (document.documentElement.classList.contains("ag-game-on")) paintBackdrop(); }, 200); }); }
    } catch (e) { }
  }

  function applyRootAttrs() {
    paintBackdrop();
    if (!root) return;
    var b = getBoard(), rs = root.style;
    rs.setProperty("--agb-base", b.base); rs.setProperty("--agb-base2", b.base2);
    rs.setProperty("--agb-accent", b.accent); rs.setProperty("--agb-glow", b.glow);
    rs.setProperty("--ag-k", String(1 / S.speed));
    root.setAttribute("data-ag-dpos", S.dpos || "split");
    root.setAttribute("data-ag-style", S.style);
    root.setAttribute("data-ag-board", S.board);
    root.setAttribute("data-ag-piece", S.piece);
    root.setAttribute("data-as-dice", S.dice);
    root.setAttribute("data-as-dmode", DICE_NUM_IDS.indexOf(S.dice) >= 0 ? "num" : (S.dice === "heart" ? "heart" : (S.dice === "superking" ? "king" : "pip")));
    root.removeAttribute("data-ag-dice");
  }

  function syncOuterPrefs(key) {
    var curP = api.getPrefs ? api.getPrefs() : null;
    function push(k, v) { if (!curP || curP[k] !== v) origSetPref(k, v); }
    if (key === "style" || key === "all") push("style", S.style);
    if (key === "speed" || key === "all") push("speed", S.speed);
    if (key === "mute" || key === "all") push("mute", S.mute);
    if (key === "volume" || key === "all") api.setVolume(S.volume);
    if (key === "music" || key === "all") api.setMusic(S.music);
    if (key === "sfx" || key === "all") push("sfx", S.sfx);
    if (key === "track" || key === "all") push("track", S.track);
    if (key === "hints" || key === "all") push("hints", S.hints);
    if (key === "dpos" || key === "all") push("dpos", S.dpos);
    if (key === "cam" || key === "all") push("cam", S.cam);
    if (key === "camPow" || key === "all") push("camPow", S.camPow);
    if (key === "biteStyle" || key === "all") push("biteStyle", S.biteStyle);
    if (key === "eco" || key === "all") push("eco", S.eco);
    if (key === "powerCards" || key === "all") push("powerCards", S.powerCards);
    if (key === "cinematicFx" || key === "all") push("cinematicFx", S.cinematicFx);
    if (key === "wildSnakes" || key === "all") push("wildSnakes", S.wildSnakes);
    if (key === "audioDyn" || key === "all") push("audioDyn", S.audioDyn);
    if (key === "autoRotate" || key === "all") push("autoRotate", S.autoRotate);
    if (key === "wakeLock" || key === "all") push("wakeLock", S.wakeLock);
    if (key === "backGuard" || key === "all") push("backGuard", S.backGuard);
    if (key === "open") push("open", S.open);
    if (key === "haptic" || key === "all") push("haptic", S.haptic);
    if (key === "hpow" || key === "all") push("hpow", S.hpow);
  }

  function commit(key) {
    saveStudio();
    syncOuterPrefs(key);
    ensureBoardArt(S.board); ensurePieceArt(S.piece);
    if (DICE_PACK2.indexOf(S.dice) >= 0 || (S.open && S.czTab === "fx")) ensureDiceArt();
    ensureAvatarArt(S.avatar);
    if (S.open && S.czTab === "pieces") { ensureAllPiecePacks(); ensureAllAvatarPacks(); }
    applyRootAttrs();
    syncStudio();
    drawThumbs();
    if (key === "avatar" || key === "all") refreshAllAvatars();
    if (key === "diceArt" || key === "all") { try { applyDiceArtCss(); } catch (e) { } }
    notifyGames(key || "studio");
    if (lookCb && !savedLook && key !== "open" && key !== "mute") { try { lookCb(api.getLook()); } catch (e) { } }
  }

  /* ---------- Shared look for online rooms: host's theme is shown on every phone ---------- */
  api.getLook = function () { var o = {}; LOOK_KEYS.forEach(function (k) { o[k] = S[k]; }); return o; };
  api.applyLook = function (l) {
    if (!l || typeof l !== "object") return;
    var ok = (has(STYLES, l.style) && BOARD_IDS.indexOf(l.board) >= 0 && has(PIECES, l.piece) && PALETTE_IDS.indexOf(l.palette) >= 0 &&
      has(DICE_SKINS, l.dice) && has(TRAILS, l.trail) && has(CENTERS, l.center) &&
      (l.snake == null || has(SNAKE_SKINS, l.snake)) && (l.ladder == null || has(LADDER_STYLES, l.ladder)));
    if (!ok) return;
    if (!savedLook) savedLook = api.getLook();
    LOOK_KEYS.forEach(function (k) { if (k === "boardColors") S.boardColors = cleanBoardColors(l.boardColors); else if (l[k] !== undefined) S[k] = l[k]; });
    commit("all");
  };
  api.restoreLook = function () {
    if (!savedLook) return;
    var l = savedLook; savedLook = null;
    LOOK_KEYS.forEach(function (k) { S[k] = l[k]; });
    commit("all");
  };
  api.watchLook = function (fn) { lookCb = typeof fn === "function" ? fn : null; };

  function toggleInGameStudio() {
    if (!root) return;
    var w = root.querySelector(".ag-wrap"); if (!w) return;
    var showing = w.classList.toggle("ag-peek-cz");
    S.open = showing;
    commit("open");
    api.playSfx("click");
  }
  api.toggleStudio = toggleInGameStudio;

  /* ---------- Studio CSS (Drawer + Live Preview + 6 3D Dice Skins) ---------- */
  function injectCss() {
    if (document.getElementById("as-style")) return;
    var R = "#quiz-arena-root ", c = [
      R + ".ag-cz{border-color:rgba(251,191,36,.35)!important}",
      R + ".ag-cz-h{background:linear-gradient(90deg,rgba(251,191,36,.09),transparent 65%)!important}",
      R + ".ag-cz-ic{width:36px!important;height:36px!important;border-radius:.75rem!important;background:linear-gradient(135deg,rgba(251,191,36,.3),rgba(245,158,11,.12))!important;box-shadow:0 0 16px -4px rgba(251,191,36,.5)}",
      R + ".as-badge{font-size:9px;font-weight:900;letter-spacing:.08em;padding:2px 6px;border-radius:999px;background:linear-gradient(135deg,#fde047,#f59e0b);color:#1f1300;margin-left:5px;vertical-align:1px}",
      R + ".as-pv{position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--ag-bd);margin:.65rem 0;box-shadow:0 10px 24px -14px rgba(0,0,0,.7)}",
      R + ".as-pv-cv{display:block;width:100%;height:108px}",
      R + ".as-pv-bar{display:flex;align-items:center;gap:6px;padding:6px 8px;background:rgba(2,6,23,.58);border-top:1px solid rgba(255,255,255,.1);color:#f8fafc}",
      R + ".as-pv-tag{font-size:11px;font-weight:800;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      R + ".as-pv-dots{display:flex;gap:3px}",
      R + ".as-pv-dots i{width:9px;height:9px;border-radius:50%;border:1px solid rgba(255,255,255,.65)}",
      R + ".as-rand{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:10.5px;font-weight:800;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1f1300!important;border:0}",
      R + ".as-rand .ag-i{width:12px;height:12px}",
      R + ".as-tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:3px;border-radius:.85rem;background:var(--ag-bg2);border:1px solid var(--ag-bd);margin-bottom:.65rem}",
      R + ".as-tb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 2px;border-radius:.65rem;border:1px solid transparent;background:transparent;color:var(--ag-t2);font-size:10px;font-weight:800;transition:.18s}",
      R + ".as-tb .ag-i{width:14px;height:14px}",
      R + ".as-tb.on{color:var(--ag-actx);background:var(--ag-on);border-color:var(--ag-onb)}",
      R + ".ag-wrap .as-tabs{grid-template-columns:repeat(5,minmax(0,1fr))}",
      R + ".ag-wrap .as-tabs .as-tb{font-size:10px;line-height:1.15;font-weight:800;min-width:0;padding:6px 1px;white-space:nowrap;letter-spacing:-.01em}",
      R + ".ag-wrap .as-tabs .as-tb span{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      R + ".ag-wrap .as-tabs .as-tb .ag-i{width:14px;height:14px}",
      R + ".as-presets{display:grid;grid-template-columns:repeat(2,1fr);gap:7px;max-height:260px;overflow-y:auto;padding:2px}",
      R + ".as-pr{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 10px 9px;border-radius:14px;border:1.5px solid rgba(255,255,255,.22);color:#fff!important;text-align:left;box-shadow:0 8px 18px -10px rgba(0,0,0,.65);transition:transform .15s,box-shadow .2s,border-color .2s}",
      R + ".as-pr:active{transform:scale(.97)}",
      R + ".as-pr.on{border-color:#fde047;box-shadow:0 0 0 2px #fde047,0 10px 22px -8px rgba(251,191,36,.65)}",
      R + ".as-pr[data-k='kingdom']{grid-column:1/-1}",
      R + ".as-pf{display:flex;gap:4px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}",
      R + ".as-pf::-webkit-scrollbar{display:none}",
      R + ".as-pf button{flex:none;padding:4px 10px;border-radius:999px;font-size:10.5px;font-weight:800;background:var(--ag-bg2);border:1px solid var(--ag-bd);color:var(--ag-t2);transition:.15s}",
      R + ".as-pf button.on{background:var(--ag-on);border-color:var(--ag-onb);color:var(--ag-actx)}",
      R + ".as-new{position:absolute;top:7px;right:7px;font-size:8.5px;font-weight:900;letter-spacing:.08em;padding:2px 6px;border-radius:999px;background:linear-gradient(135deg,#fde047,#f97316);color:#1f1300;box-shadow:0 2px 8px rgba(0,0,0,.35)}",
      R + ".as-pr-e{font-size:18px;line-height:1}",
      R + ".as-pr-n{font-size:12.5px;font-weight:900;text-shadow:0 1px 3px rgba(0,0,0,.45)}",
      R + ".as-pr-s{font-size:10px;font-weight:600;opacity:.88}",
      R + ".as-boards{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}",
      R + ".as-bcbox{margin-top:8px;padding:9px;border-radius:14px;background:var(--ag-bg2);border:1px solid var(--ag-bd)}",
      R + ".as-bcmoods{display:grid;grid-template-columns:repeat(2,1fr);gap:5px;margin-bottom:8px}",
      R + ".as-bcm{display:flex;align-items:center;gap:6px;padding:5px 7px;border-radius:10px;border:1px solid var(--ag-bd);background:var(--ag-bg);font-size:10.5px;font-weight:800;text-align:left}",
      R + ".as-bcm:active{transform:scale(.96)}",
      R + ".as-bcmd{display:inline-flex;gap:2px;flex:none}",
      R + ".as-bcmd i{width:9px;height:9px;border-radius:50%;border:1px solid rgba(255,255,255,.55)}",
      R + ".as-bcgrid{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}",
      R + ".as-bci{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}",
      R + ".as-bci span{font-size:9px;font-weight:800;color:var(--ag-t2);text-align:center}",
      R + ".as-bci input[type=color]{width:34px;height:28px;padding:0;border:2px solid rgba(255,255,255,.7);border-radius:9px;background:transparent;cursor:pointer;overflow:hidden}",
      R + ".as-bcfoot{display:flex;align-items:center;justify-content:space-between;margin-top:8px;gap:6px}",
      R + ".as-bcstat{font-size:10px;font-weight:700;color:var(--ag-t2)}",
      R + ".as-pieces{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}",
      R + ".as-pals{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}",
      R + ".as-dices{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}",
      R + ".as-boards button," + R + ".as-pieces button," + R + ".as-pal," + R + ".as-dskin{display:flex;flex-direction:column;align-items:center;gap:5px;padding:7px 3px 6px;border-radius:.82rem;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);transition:.18s}",
      R + ".as-boards button.on," + R + ".as-pieces button.on," + R + ".as-pal.on," + R + ".as-dskin.on{border-color:var(--ag-onb);background:var(--ag-on);box-shadow:0 0 0 1px var(--ag-onb)}",
      R + ".as-pal-d{display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:4px}",
      R + ".as-pal-d i{width:11px;height:11px;border-radius:50%;box-shadow:0 0 0 1px rgba(255,255,255,.45)}",
      R + ".as-dchip{display:grid;place-items:center;width:40px;height:40px;border-radius:10px;border:2px solid;font-size:20px;line-height:1;box-shadow:0 4px 10px -4px rgba(0,0,0,.55)}",
      R + ".as-dpips{width:28px;height:28px;display:block;fill:currentColor;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}",
      R + ".as-centers{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}",
      R + ".as-centers button{display:flex;flex-direction:column;align-items:center;gap:5px;padding:7px 3px 6px;border-radius:.82rem;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);transition:.18s}",
      R + ".as-centers button.on{border-color:var(--ag-onb);background:var(--ag-on);box-shadow:0 0 0 1px var(--ag-onb)}",
      R + ".as-cpc{display:grid;place-items:center;width:40px;height:40px;border-radius:.7rem;border:1px solid var(--ag-bd);background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.16),rgba(15,23,42,.22))}",
      R + ".as-avs{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-height:248px;overflow-y:auto;padding:2px 2px 2px 0;touch-action:pan-y;-webkit-overflow-scrolling:touch}",
      R + ".as-avb{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 2px 5px;border-radius:.82rem;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);transition:.18s}",
      R + ".as-avb.on{border-color:var(--ag-onb);background:var(--ag-on);box-shadow:0 0 0 1px var(--ag-onb)}",
      R + ".as-avc{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;overflow:hidden;background:rgba(2,6,23,.35);border:1.5px solid rgba(255,255,255,.35);font-weight:900;font-size:16px}",
      R + ".ag-playing.ag-peek-cz .ag-cz{display:block!important;margin-bottom:.55rem}",
      R + ".as-midbtn{width:34px;height:34px;border-radius:12px;display:grid;place-items:center;color:var(--ag-ac)!important;border:1px solid var(--ag-onb)!important;background:var(--ag-on)!important;flex:none}",
      "#quiz-arena-root.as-fs{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;min-height:100dvh!important;max-width:none!important;margin:0!important;z-index:2147483000!important;display:block!important;visibility:visible!important;opacity:1!important;overflow-y:auto!important;overflow-x:hidden!important;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 2px) 0 calc(env(safe-area-inset-bottom,0px) + 4px)!important;background:var(--as-fsbg,#0b1220);touch-action:pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}",
      "html.ag-game-on #quiz-arena-root.as-fs{background:transparent!important}",
      "html.as-fs-lock,html.as-fs-lock body{margin:0!important;padding:0!important;width:100%!important;height:100%!important;overflow:hidden!important;transform:none!important;filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;contain:none!important;will-change:auto!important;animation:none!important}",
      "html.as-fs-lock [data-as-fs-anc='1'],html.as-fs-lock main,html.as-fs-lock #view-quiz{position:static!important;transform:none!important;filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;perspective:none!important;contain:none!important;will-change:auto!important;animation:none!important;clip-path:none!important;overflow:visible!important;margin:0!important;padding:0!important;width:100%!important;max-width:none!important;min-height:100vh!important;min-height:100dvh!important;opacity:1!important;visibility:visible!important}",
      "#quiz-arena-root.as-fs #ag-pane-snakes .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 224px),calc(100vw - 2px));width:min(100%,calc(100dvh - 224px),calc(100vw - 2px));min-width:260px;max-width:610px}",
      "#quiz-arena-root.as-fs #ag-pane-snakes .bg-cv-wrap.has-scroll:not(.sl-sprint){width:min(100vw,calc(100vh - 204px));width:min(100vw,calc(100dvh - 204px));min-width:260px;max-width:630px}",
      "#quiz-arena-root.as-fs #ag-pane-ludo .lx-bw{width:min(100%,calc(100vh - 210px),calc(100vw - 2px));width:min(100%,calc(100dvh - 210px),calc(100vw - 2px));min-width:260px;max-width:640px}",
      "#quiz-arena-root.as-fs #ag-pane-ludo .lx-bw.has-scroll{width:min(100vw,calc(100vh - 190px));width:min(100vw,calc(100dvh - 190px));min-width:260px;max-width:660px}",
      R + ".lx-ib.as-fsbtn.on{border-color:var(--ag-onb);color:var(--ag-ac)}",
      /* Full screen: hide the top HUD bar (quit/pause/msg/help/studio/Auto); keep only a small floating exit button */
      "#quiz-arena-root.as-fs .lx.lx-pdl{position:relative}",
      "#quiz-arena-root.as-fs .lx.lx-pdl > .lx-top > *:not(.as-fsbtn){display:none!important}",
      "#quiz-arena-root.as-fs .lx.lx-pdl > .lx-top{position:absolute;top:calc(env(safe-area-inset-top,0px) + 2px);right:4px;left:auto;width:auto;min-height:0;padding:0;margin:0;background:none;border:0;box-shadow:none;z-index:30}",
      "#quiz-arena-root.as-fs .lx.lx-pdl > .lx-top > .as-fsbtn{width:26px;height:26px;border-radius:9px;opacity:.5}",
      "#quiz-arena-root.as-fs .lx.lx-pdl > .lx-top > .as-fsbtn:active{opacity:1}",
      R + ".as-wrap{flex-wrap:wrap}",
      R + ".as-wrap button{flex:1 1 30%}",
      "#quiz-arena-root[data-as-dice='jade'] .lx-f{background:linear-gradient(145deg,#d1fae5,#34d399 55%,#047857);border-color:#a7f3d0;box-shadow:inset 0 0 calc(var(--s)*.2) rgba(255,255,255,.55),inset 0 0 0 calc(var(--s)*.035) #065f46}",
      "#quiz-arena-root[data-as-dice='jade'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#065f46,#022c22 75%);box-shadow:0 1px 1px rgba(255,255,255,.5)}",
      "#quiz-arena-root[data-as-dice='ruby'] .lx-f{background:linear-gradient(145deg,#fecdd3,#fb7185 38%,#9f1239);border-color:#fda4af;box-shadow:inset 0 0 calc(var(--s)*.25) rgba(255,255,255,.6),inset 0 0 0 calc(var(--s)*.035) #881337}",
      "#quiz-arena-root[data-as-dice='ruby'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#ffffff,#ffe4e6 70%,#fda4af);box-shadow:0 0 5px rgba(255,255,255,.7)}",
      "#quiz-arena-root[data-as-dice='candy'] .lx-f{background:linear-gradient(145deg,#fdf2f8,#f9a8d4 48%,#c084fc);border-color:#fbcfe8;box-shadow:inset 0 0 calc(var(--s)*.2) rgba(255,255,255,.7),inset 0 0 0 calc(var(--s)*.035) #a855f7}",
      "#quiz-arena-root[data-as-dice='candy'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#e9d5ff,#7e22ce 70%,#4c1d95);box-shadow:0 1px 1px rgba(255,255,255,.6)}",
      "#quiz-arena-root[data-as-dice='galaxy'] .lx-f{background:radial-gradient(circle at 20% 25%,rgba(255,255,255,.95) 0 1px,transparent 2px),radial-gradient(circle at 78% 68%,rgba(255,255,255,.85) 0 1px,transparent 2px),radial-gradient(circle at 60% 18%,rgba(196,181,253,.9) 0 1px,transparent 2px),linear-gradient(145deg,#4338ca,#1e1b4b 52%,#020617);border-color:#818cf8;box-shadow:inset 0 0 calc(var(--s)*.24) rgba(129,140,248,.6),inset 0 0 0 calc(var(--s)*.035) #6366f1}",
      "#quiz-arena-root[data-as-dice='galaxy'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#ffffff,#c4b5fd 62%,#7c3aed);box-shadow:0 0 8px #a78bfa}",
      "#quiz-arena-root[data-as-dice='magma'] .lx-f{background:linear-gradient(145deg,#44403c,#1c1917 55%,#0c0a09);border-color:#f97316;box-shadow:inset 0 0 calc(var(--s)*.26) rgba(249,115,22,.55),inset 0 0 0 calc(var(--s)*.035) #ea580c}",
      "#quiz-arena-root[data-as-dice='magma'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#fef08a,#f97316 62%,#b91c1c);box-shadow:0 0 8px rgba(249,115,22,.85)}",
      "#quiz-arena-root[data-as-dice='meadow'] .lx-f{background:linear-gradient(145deg,#ecfccb,#86efac 40%,#15803d);border-color:#d9f99d;box-shadow:inset 0 0 calc(var(--s)*.2) rgba(255,255,255,.5),inset 0 0 0 calc(var(--s)*.035) #166534}",
      "#quiz-arena-root[data-as-dice='meadow'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#ffffff,#fffbeb 60%,#fde68a);box-shadow:0 1px 1px rgba(0,0,0,.3)}",
      /* 6 3D Dice Skins for Ludo */
      "#quiz-arena-root[data-as-dice='obsidian'] .lx-f{background:linear-gradient(145deg,#1e293b,#0f172a 60%,#020617);border-color:rgba(251,191,36,.65);box-shadow:inset 0 0 calc(var(--s)*.18) rgba(251,191,36,.2),inset 0 0 0 calc(var(--s)*.035) #fbbf24}",
      "#quiz-arena-root[data-as-dice='obsidian'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#fef08a,#f59e0b 65%,#92400e);box-shadow:0 0 6px rgba(251,191,36,.65)}",
      "#quiz-arena-root[data-as-dice='neon'] .lx-f{background:linear-gradient(145deg,rgba(46,16,101,.92),rgba(15,10,40,.96));border-color:var(--dc);box-shadow:inset 0 0 calc(var(--s)*.24) var(--dc),inset 0 0 0 calc(var(--s)*.04) var(--dc)}",
      "#quiz-arena-root[data-as-dice='neon'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#ffffff,#22d3ee 60%,#0891b2);box-shadow:0 0 8px #22d3ee}",
      "#quiz-arena-root[data-as-dice='gold'] .lx-f{background:linear-gradient(145deg,#fef9c3,#fbbf24 52%,#b45309);border-color:#fef08a;box-shadow:inset 0 0 calc(var(--s)*.2) rgba(255,255,255,.65),inset 0 0 0 calc(var(--s)*.035) #78350f}",
      "#quiz-arena-root[data-as-dice='gold'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#92400e,#451a03 75%);box-shadow:0 1px 1px rgba(255,255,255,.6)}",
      "#quiz-arena-root[data-as-dice='crystal'] .lx-f{background:linear-gradient(145deg,#ffffff,#e0f2fe 45%,#7dd3fc);border-color:#ffffff;box-shadow:inset 0 0 calc(var(--s)*.25) #ffffff,inset 0 0 0 calc(var(--s)*.035) #0284c7}",
      "#quiz-arena-root[data-as-dice='crystal'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#38bdf8,#0369a1 72%);box-shadow:0 0 5px rgba(56,189,248,.65)}",
      "#quiz-arena-root[data-as-dice='wood'] .lx-f{background:linear-gradient(145deg,#b45309,#78350f 55%,#451a03);border-color:#f59e0b;box-shadow:inset 0 0 calc(var(--s)*.2) rgba(254,243,199,.22),inset 0 0 0 calc(var(--s)*.035) #f59e0b}",
      "#quiz-arena-root[data-as-dice='wood'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#ffffff,#fef3c7 65%,#d97706);box-shadow:inset 0 -1px 2px rgba(0,0,0,.4)}",
      /* Phase 2: 12 New 3D Dice Skins (Custom Pips, Bold Numerals & Hero Face-6 Emblems) */,
      /* 1. Ruby Hearts (Heart-Shaped Crimson Pips on Pearl Marble) */
      "#quiz-arena-root[data-as-dice='heart'] .lx-f{background:linear-gradient(145deg,#ffffff,#f8fafc 55%,#e2e8f0);border-color:#fda4af;box-shadow:inset 0 0 calc(var(--s)*.2) rgba(255,255,255,.95),inset 0 0 0 calc(var(--s)*.04) #fb7185}",
      "#quiz-arena-root[data-as-dice='heart'] .lx-f i.o{border-radius:0;width:calc(var(--s)*.23);height:calc(var(--s)*.23);background:url(\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23e11d48' stroke='%239f1239' stroke-width='1.2' d='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'/%3E%3C/svg%3E\") center/contain no-repeat!important;box-shadow:none!important;filter:drop-shadow(0 1px 1px rgba(159,18,57,.45))}",
      /* 2. Tri-Colour (Saffron / White / Green Bands + Navy Numerals) */
      "#quiz-arena-root[data-as-dice='tricolour'] .lx-f{background:linear-gradient(180deg,#f97316 0 31%,#ffffff 33% 67%,#16a34a 69% 100%);border-color:#fff;box-shadow:inset 0 0 calc(var(--s)*.18) rgba(255,255,255,.45),inset 0 0 0 calc(var(--s)*.035) #1e3a8a}",
      "#quiz-arena-root[data-as-dice='tricolour'] .lx-f .lx-fn{color:#1e3a8a;text-shadow:0 0 3px #fff,0 1px 0 #fff,0 -1px 0 #fff,1px 0 0 #fff,-1px 0 0 #fff}",
      "#quiz-arena-root[data-as-dice='tricolour'] .lx-f6::before{content:'';position:absolute;inset:10%;background:url(\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='11' fill='none' stroke='%231e3a8a' stroke-width='2.2' opacity='.28'/%3E%3Ccircle cx='16' cy='16' r='3' fill='%231e3a8a' opacity='.28'/%3E%3C/svg%3E\") center/contain no-repeat;pointer-events:none}",
      /* 3. Cricket Sixer (Stitched Crimson Leather Ball) */
      "#quiz-arena-root[data-as-dice='sixer'] .lx-f{background:repeating-linear-gradient(90deg,transparent 0 44%,rgba(254,243,199,.5) 44% 47%,transparent 47% 53%,rgba(254,243,199,.5) 53% 56%,transparent 56% 100%),radial-gradient(circle at 30% 25%,#ef4444,#991b1b 65%,#450a0a);border-color:#fca5a5;box-shadow:inset 0 0 calc(var(--s)*.22) rgba(0,0,0,.38),inset 0 0 0 calc(var(--s)*.035) #fef3c7}",
      "#quiz-arena-root[data-as-dice='sixer'] .lx-f .lx-fn{color:#fef3c7;text-shadow:0 2px 3px rgba(0,0,0,.85)}",
      "#quiz-arena-root[data-as-dice='sixer'] .lx-f6 .lx-fn{color:#fde047;text-shadow:0 0 8px rgba(253,224,71,.9),0 2px 3px #000}",
      /* 4. Cricket King (Stadium Blue-Emerald + Gold Trophy on 6) */
      "#quiz-arena-root[data-as-dice='cricket'] .lx-f{background:linear-gradient(155deg,#2563eb 0 46%,#059669 54% 100%);border-color:#fde047;box-shadow:inset 0 0 calc(var(--s)*.2) rgba(255,255,255,.3),inset 0 0 0 calc(var(--s)*.035) #f59e0b}",
      "#quiz-arena-root[data-as-dice='cricket'] .lx-f .lx-fn{color:#fef9c3;text-shadow:0 2px 3px rgba(0,0,0,.78)}",
      "#quiz-arena-root[data-as-dice='cricket'] .lx-f6::before{content:'';position:absolute;inset:8%;background:url(\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%23fde047' stroke='%2378350f' stroke-width='1.4' d='M9 5h14v8a7 7 0 0 1-14 0V5z'/%3E%3Cpath fill='none' stroke='%23fde047' stroke-width='2.2' d='M9 7H5a3 3 0 0 0 3 6h1M23 7h4a3 3 0 0 1-3 6h-1'/%3E%3Crect x='14' y='19' width='4' height='5' fill='%23f59e0b'/%3E%3Crect x='10' y='24' width='12' height='3.5' rx='1.2' fill='%23fde047' stroke='%2378350f' stroke-width='1.2'/%3E%3C/svg%3E\") center/contain no-repeat;opacity:.92;pointer-events:none}",
      "#quiz-arena-root[data-as-dice='cricket'] .lx-f6 .lx-fn{align-items:end;justify-items:end;padding:0 calc(var(--s)*.1) calc(var(--s)*.04) 0;font-size:calc(var(--s)*.34);color:#fff;text-shadow:0 1px 3px #000}",
      /* 5. Festive Diya (Magenta-Gold Mandala + Glowing Diya on 6) */
      "#quiz-arena-root[data-as-dice='diya'] .lx-f{background:radial-gradient(circle at 50% 50%,#ec4899,#9d174d 58%,#4a044e);border-color:#fde047;box-shadow:inset 0 0 calc(var(--s)*.22) rgba(253,224,71,.45),inset 0 0 0 calc(var(--s)*.04) #f59e0b}",
      "#quiz-arena-root[data-as-dice='diya'] .lx-f .lx-fn{color:#fef08a;text-shadow:0 0 6px rgba(251,191,36,.8),0 2px 2px rgba(74,4,78,.95)}",
      "#quiz-arena-root[data-as-dice='diya'] .lx-f6::before{content:'';position:absolute;inset:8%;background:url(\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%23fde047' d='M16 3c3.8 5.2 5.2 8.2 3.2 11.4A3.8 3.8 0 0 1 16 16a3.8 3.8 0 0 1-3.2-1.6C10.8 11.2 12.2 8.2 16 3z'/%3E%3Cpath fill='%23f97316' stroke='%23fde047' stroke-width='1.4' d='M5 17c2.5 7 19.5 7 22 0-5 2.4-17 2.4-22 0z'/%3E%3C/svg%3E\") center/contain no-repeat;pointer-events:none}",
      "#quiz-arena-root[data-as-dice='diya'] .lx-f6 .lx-fn{align-items:end;justify-items:end;padding:0 calc(var(--s)*.1) calc(var(--s)*.04) 0;font-size:calc(var(--s)*.34);color:#fff;text-shadow:0 1px 3px #000}",
      /* 6. Holi Splash (Vibrant Tie-Dye Rainbow + Outlined White Digits) */
      "#quiz-arena-root[data-as-dice='holi'] .lx-f{background:conic-gradient(from 40deg,#f43f5e,#facc15,#22c55e,#06b6d4,#a855f7,#f43f5e);border-color:#fff;box-shadow:inset 0 0 calc(var(--s)*.22) rgba(255,255,255,.55),inset 0 0 0 calc(var(--s)*.035) #ec4899}",
      "#quiz-arena-root[data-as-dice='holi'] .lx-f .lx-fn{color:#ffffff;text-shadow:0 2px 3px rgba(0,0,0,.85),0 0 4px rgba(0,0,0,.65)}",
      /* 7. Fire Dragon (Ember Obsidian + Molten Gold Digits & Crest on 6) */
      "#quiz-arena-root[data-as-dice='dragon'] .lx-f{background:radial-gradient(circle at 50% 45%,#7f1d1d,#1c1917 64%,#0c0a09);border-color:#f97316;box-shadow:inset 0 0 calc(var(--s)*.26) rgba(249,115,22,.6),inset 0 0 0 calc(var(--s)*.04) #ea580c}",
      "#quiz-arena-root[data-as-dice='dragon'] .lx-f .lx-fn{color:#fed7aa;text-shadow:0 0 7px #f97316,0 2px 2px #000}",
      "#quiz-arena-root[data-as-dice='dragon'] .lx-f6::before{content:'';position:absolute;inset:7%;background:url(\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%23fb923c' stroke='%23fde047' stroke-width='1.2' d='M16 3l4 6 6-3-2 7 5 4-7 2-1 8-5-4-5 4-1-8-7-2 5-4-2-7 6 3z'/%3E%3C/svg%3E\") center/contain no-repeat;opacity:.55;pointer-events:none}",
      "#quiz-arena-root[data-as-dice='dragon'] .lx-f6 .lx-fn{color:#fef08a;text-shadow:0 0 10px #ef4444,0 2px 3px #000}",
      /* 8. Firework (Midnight Purple Sparkle + Starburst 6) */
      "#quiz-arena-root[data-as-dice='firework'] .lx-f{background:radial-gradient(circle at 22% 24%,#fde047 0 2px,transparent 3px),radial-gradient(circle at 78% 28%,#f472b6 0 2px,transparent 3px),radial-gradient(circle at 72% 76%,#38bdf8 0 2px,transparent 3px),radial-gradient(circle at 26% 74%,#a78bfa 0 2px,transparent 3px),linear-gradient(145deg,#581c87,#1e1b4b 58%,#090518);border-color:#fde047;box-shadow:inset 0 0 calc(var(--s)*.24) rgba(251,191,36,.42),inset 0 0 0 calc(var(--s)*.035) #f59e0b}",
      "#quiz-arena-root[data-as-dice='firework'] .lx-f .lx-fn{color:#fde047;text-shadow:0 0 8px rgba(253,224,71,.85),0 2px 2px #000}",
      /* 9. Spooky Night / Halloween (Pitch Black + Amber Digits & Jack-o-Lantern 6) */
      "#quiz-arena-root[data-as-dice='halloween'] .lx-f{background:linear-gradient(145deg,#27272a,#09090b 65%,#000);border-color:#facc15;box-shadow:inset 0 0 calc(var(--s)*.24) rgba(250,204,21,.32),inset 0 0 0 calc(var(--s)*.04) #eab308}",
      "#quiz-arena-root[data-as-dice='halloween'] .lx-f .lx-fn{color:#facc15;text-shadow:0 0 7px rgba(250,204,21,.75),0 1px 2px #000}",
      "#quiz-arena-root[data-as-dice='halloween'] .lx-f6::before{content:'';position:absolute;inset:8%;background:url(\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpolygon points='7,13 13,10 12,16' fill='%23facc15'/%3E%3Cpolygon points='25,13 19,10 20,16' fill='%23facc15'/%3E%3Cpath fill='%23facc15' d='M6 19c4 5 16 5 20 0l-3 5-3-2-4 3-4-3-3 2z'/%3E%3C/svg%3E\") center/contain no-repeat;pointer-events:none}",
      "#quiz-arena-root[data-as-dice='halloween'] .lx-f6 .lx-fn{align-items:end;justify-items:end;padding:0 calc(var(--s)*.1) calc(var(--s)*.03) 0;font-size:calc(var(--s)*.34);color:#fde047;text-shadow:0 1px 3px #000}",
      /* 10. Football (Black & White Soccer Hex + Gold Digits) */
      "#quiz-arena-root[data-as-dice='football'] .lx-f{background:radial-gradient(circle at 0 0,#111827 0 22%,transparent 23%),radial-gradient(circle at 100% 0,#111827 0 22%,transparent 23%),radial-gradient(circle at 0 100%,#111827 0 22%,transparent 23%),radial-gradient(circle at 100% 100%,#111827 0 22%,transparent 23%),linear-gradient(145deg,#ffffff,#e2e8f0 60%,#cbd5e1);border-color:#1e293b;box-shadow:inset 0 0 calc(var(--s)*.18) rgba(0,0,0,.22),inset 0 0 0 calc(var(--s)*.035) #1e293b}",
      "#quiz-arena-root[data-as-dice='football'] .lx-f .lx-fn{color:#facc15;text-shadow:0 1px 0 #111827,0 -1px 0 #111827,1px 0 0 #111827,-1px 0 0 #111827,0 2px 4px rgba(0,0,0,.7)}",
      /* 11. Super King (Royal Blue & 24K Gold Pips + Hero Golden Crown on Face 6) */
      "#quiz-arena-root[data-as-dice='superking'] .lx-f{background:linear-gradient(145deg,#2563eb,#1e3a8a 58%,#172554);border-color:#fde047;box-shadow:inset 0 0 calc(var(--s)*.2) rgba(253,224,71,.35),inset 0 0 0 calc(var(--s)*.06) #facc15}",
      "#quiz-arena-root[data-as-dice='superking'] .lx-f i.o{background:radial-gradient(circle at 35% 30%,#fef9c3,#facc15 65%,#b45309);box-shadow:0 0 5px rgba(250,204,21,.75)}",
      "#quiz-arena-root[data-as-dice='superking'] .lx-f6 i{display:none!important}",
      "#quiz-arena-root[data-as-dice='superking'] .lx-f6::before{content:'';position:absolute;inset:12%;background:url(\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%23fde047' stroke='%2378350f' stroke-width='1.6' stroke-linejoin='round' d='M4 23L2 9l7 5 7-9 7 9 7-5-2 14z'/%3E%3Crect x='4' y='23' width='24' height='4' rx='1.5' fill='%23f59e0b' stroke='%2378350f' stroke-width='1.3'/%3E%3Ccircle cx='16' cy='5' r='2' fill='%23fff'/%3E%3C/svg%3E\") center/contain no-repeat;filter:drop-shadow(0 2px 4px rgba(0,0,0,.55));pointer-events:none}",
      "#quiz-arena-root[data-as-dice='superking'] .lx-f6 .lx-fn{display:grid;align-items:end;justify-items:end;padding:0 calc(var(--s)*.11) calc(var(--s)*.04) 0;font-size:calc(var(--s)*.32);color:#fef9c3;text-shadow:0 1px 2px #000}",
      /* 12. Choco Bar (Rich Carved Cocoa + Caramel Digits) */
      "#quiz-arena-root[data-as-dice='chocolate'] .lx-f{background:linear-gradient(145deg,#92400e,#5c280a 52%,#2e1103);border-color:#d97706;box-shadow:inset 0 0 calc(var(--s)*.22) rgba(254,215,170,.24),inset 0 0 0 calc(var(--s)*.045) #b45309}",
      "#quiz-arena-root[data-as-dice='chocolate'] .lx-f .lx-fn{color:#fef3c7;text-shadow:0 2px 3px rgba(30,10,0,.9)}",
      R + ".as-dchip-num{font-size:18px;font-weight:900;line-height:1;text-shadow:0 1px 3px rgba(0,0,0,.65)}",
      R + ".as-dchip-hrt{width:22px;height:22px;display:block;fill:currentColor;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))}"
    ];
    c.push(

      "@keyframes kgT{from{background-size:100% 100%,100% 100%}to{background-size:100% 0%,100% 100%}}",

      "#quiz-arena-root[data-ag-board='kingdom'] .lx-pc.lx-emb{border-radius:16px;border:2.5px solid rgba(255,255,255,.85);background:linear-gradient(180deg,var(--c),var(--cd));box-shadow:0 0 0 2px var(--c),0 8px 16px -8px rgba(30,5,50,.85),inset 0 2px 0 rgba(255,255,255,.48)}",

      "#quiz-arena-root[data-ag-board='kingdom'] .lx-bw{filter:drop-shadow(0 14px 18px rgba(20,4,40,.6))}"

    );

    c.push(

      "#quiz-arena-root[data-ag-board='kingdom'] .lx-pc::before{content:'';position:absolute;inset:0;border-radius:13px;background:linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,0) 52%,rgba(0,0,0,.12));pointer-events:none}",

      "#quiz-arena-root[data-ag-board='kingdom'] .lx-av::after{box-shadow:inset 0 -3px 0 rgba(0,0,0,.1),0 3px 5px rgba(0,0,0,.35)}",

      "#quiz-arena-root[data-ag-board='kingdom'] .lx-dock{background:linear-gradient(180deg,#6a3a74,#3f1c4c);border:3px solid #e4bf9b;border-radius:22px;box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -6px 12px rgba(0,0,0,.3),0 12px 20px -10px rgba(0,0,0,.8)}",

      "#quiz-arena-root[data-ag-board='kingdom'] .lx-emo{background:radial-gradient(circle at 35% 25%,rgba(255,255,255,.5),rgba(255,255,255,.08) 60%),rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.35);box-shadow:0 3px 0 rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.4)}",

      "#quiz-arena-root[data-ag-board='kingdom'] .lx-msg{background:linear-gradient(180deg,#f6e3c8,#e4bf9b);color:#4a2a14;border:2px solid #b98a6a;box-shadow:inset 0 1px 0 #fff8,0 3px 8px -3px rgba(0,0,0,.6);font-weight:800}",

      "#quiz-arena-root[data-ag-board='kingdom'] .lx-ib,#quiz-arena-root[data-ag-board='kingdom'] .lx-pill.mode-off{background:linear-gradient(180deg,#f3d9b4,#d9a877);color:#4a2a14;border:2px solid #b98a6a;box-shadow:0 3px 0 rgba(90,50,25,.55),inset 0 1px 0 #fff9}",
      "#quiz-arena-root[data-ag-board='kingdom'] .lx-ib.studio{background:linear-gradient(180deg,#fef08a,#f59e0b);color:#451a03!important;border:2px solid #b45309;box-shadow:0 3px 0 rgba(90,50,25,.6),inset 0 1px 0 #fff9}",
      "#quiz-arena-root[data-ag-board='kingdom'] .lx-pill.mode-smart{background:linear-gradient(180deg,#fef08a,#f59e0b);color:#3b1903!important;border:2px solid #b45309;box-shadow:0 3px 0 rgba(90,50,25,.6),inset 0 1px 0 #fff9}",
      "#quiz-arena-root[data-ag-board='kingdom'] .lx-pill.mode-pilot{background:linear-gradient(180deg,#34d399,#059669);color:#ffffff!important;border:2px solid #a7f3d0;box-shadow:0 3px 0 rgba(6,78,59,.65),inset 0 1px 0 rgba(255,255,255,.5)}",
      "#quiz-arena-root[data-ag-board='kingdom'] .lx-util,html.bright-mode #quiz-arena-root[data-ag-board='kingdom'] .lx-util{background:linear-gradient(180deg,rgba(90,48,108,.86),rgba(48,22,64,.92));border:2px solid rgba(228,191,155,.78);color:#fef3c7;box-shadow:0 8px 18px -8px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.25)}",
      /* Pirate Lagoon: seamless ocean board + Wooden Ship's Helm frame around the dice well */
      "#quiz-arena-root[data-ag-board='pirate'] .lx-bw::before{box-shadow:none}",
      "#quiz-arena-root[data-ag-board='pirate'] .lx-well{border-radius:50%!important;border:3px solid #b45309!important;background:repeating-conic-gradient(from -7deg,#92400e 0deg 14deg,transparent 14deg 45deg),radial-gradient(circle,#fef3c7 0 54%,#b45309 55% 74%,#78350f 75% 100%)!important;box-shadow:0 0 0 2px #fde68a,inset 0 2px 5px rgba(0,0,0,.45),0 6px 12px -4px rgba(0,0,0,.6)!important}",
      "#quiz-arena-root[data-ag-board='pirate'] .lx-well.ready{box-shadow:0 0 0 2.5px #fde047,0 0 16px 2px #fbbf24,inset 0 2px 5px rgba(0,0,0,.4)!important}",
      /* Autumn Meadow: warm wooden rim drop shadow */
      "#quiz-arena-root[data-ag-board='autumn'] .lx-bw::before{box-shadow:0 16px 32px -10px rgba(20,50,15,.65),0 0 0 3px #78350f}",
      /* Tropical Raft: crisp golden hairline rim */
      "#quiz-arena-root[data-ag-board='raft'] .lx-bw::before{box-shadow:0 14px 28px -10px rgba(8,47,73,.6),0 0 0 2px #fde047}",
      /* Pharaoh's Tomb: burnished gold sarcophagus rim & dice well */
      "#quiz-arena-root[data-ag-board='egypt'] .lx-bw::before{box-shadow:0 18px 36px -12px rgba(45,18,4,.75),0 0 0 3px #f59e0b}",
      "#quiz-arena-root[data-ag-board='egypt'] .lx-well{border:2.5px solid #fde047!important;background:linear-gradient(145deg,rgba(180,83,9,.68),rgba(69,26,3,.82))!important;box-shadow:inset 0 2px 6px rgba(0,0,0,.45),0 0 0 1.5px #92400e!important}",
      "#quiz-arena-root[data-ag-board='egypt'] .lx-well.ready{box-shadow:0 0 0 2px #fde047,0 0 18px 2px #f59e0b,inset 0 0 10px rgba(254,240,138,.4)!important}",
      /* Candy Kingdom: frosted wafer rim & pastel biscuit dice well */
      "#quiz-arena-root[data-ag-board='sweet'] .lx-bw::before{box-shadow:0 16px 32px -12px rgba(157,23,77,.42),0 0 0 3px #f472b6}",
      "#quiz-arena-root[data-ag-board='sweet'] .lx-well{border:2.5px solid #ffffff!important;background:linear-gradient(145deg,rgba(255,241,242,.75),rgba(251,207,232,.72))!important;box-shadow:inset 0 2px 5px rgba(157,23,77,.25),0 0 0 1.5px #f472b6!important}",
      "#quiz-arena-root[data-ag-board='sweet'] .lx-well.ready{box-shadow:0 0 0 2.5px #ffffff,0 0 16px 2px #ec4899,inset 0 0 10px rgba(255,255,255,.65)!important}",
      /* Deep Ocean Reef: seamless abyssal board + glowing bioluminescent pearl-shell dice well */
      "#quiz-arena-root[data-ag-board='reef'] .lx-bw::before{box-shadow:0 16px 34px -10px rgba(3,20,44,.65),0 0 0 2px rgba(103,232,249,.55)}",
      "#quiz-arena-root[data-ag-board='reef'] .lx-well{border-radius:50%!important;border:2.5px solid #67e8f9!important;background:radial-gradient(circle at 35% 30%,rgba(224,242,254,.55),rgba(14,165,233,.48) 55%,rgba(8,47,73,.88))!important;box-shadow:0 0 0 2px rgba(186,230,253,.45),inset 0 2px 6px rgba(0,0,0,.45)!important}",
      "#quiz-arena-root[data-ag-board='reef'] .lx-well.ready{box-shadow:0 0 0 2.5px #e0f2fe,0 0 20px 3px #22d3ee,inset 0 0 12px rgba(186,230,253,.55)!important}"
    );

    var st = document.createElement("style"); st.id = "as-style"; st.textContent = c.join("\n");
    document.head.appendChild(st);
  }

  /* ---------- Studio HTML & Interactive Sync ---------- */
  function seg(p, k, label) { return '<button type="button" data-as="set" data-p="' + p + '" data-k="' + k + '">' + label + '</button>'; }

  function studioHTML() {
    var h = '<button type="button" id="ag-cz-h" class="ag-cz-h" data-as="open" aria-expanded="false" aria-controls="ag-cz-b">' +
      '<span class="ag-cz-ic">' + ico("sparkles") + '</span>' +
      '<span class="min-w-0 flex-1"><span class="ag-cz-t">Arena Studio<span class="as-badge">PRO</span></span><span id="ag-cz-sum" class="ag-cz-s truncate"></span></span>' +
      ico("chevron-down", "ag-chev") + '</button>' +
      '<div class="ag-cz-b" id="ag-cz-b"><div class="ag-cz-in"><div class="ag-cz-pad">';

    h += '<div class="as-pv"><canvas id="as-live-cv" class="as-pv-cv"></canvas>' +
      '<div class="as-pv-bar"><span id="as-pv-tag" class="as-pv-tag"></span><span id="as-pv-dots" class="as-pv-dots"></span>' +
      '<button type="button" class="as-rand" data-as="rand">' + ico("shuffle") + 'Mix</button></div></div>';

    h += '<div class="as-tabs">' + CZ_TABS.map(function (t) {
      return '<button type="button" class="as-tb" data-as="cztab" data-k="' + t[0] + '">' + ico(t[2]) + '<span>' + t[1] + '</span></button>';
    }).join("") + '</div>';

    var PR_FILTERS = [["all", "All"], ["new", "✨ New"], ["storybook", "Storybook"], ["luxury", "Luxury"], ["neon", "Neon"], ["cute", "Cute"]];
    h += '<div class="as-pane" data-asp="presets"><div class="ag-lbl" style="margin-top:.1rem">' + PRESETS.length + ' one-tap themes</div>' +
      '<div class="as-pf">' + PR_FILTERS.map(function (f) { return '<button type="button" data-as="pcat" data-k="' + f[0] + '"' + (f[0] === "all" ? ' class="on"' : '') + '>' + f[1] + '</button>'; }).join("") + '</div>' +
      '<div class="as-presets">' +
      PRESETS.map(function (pr) {
        return '<button type="button" class="as-pr" data-as="preset" data-k="' + pr.id + '" data-cat="' + (pr.cat || "storybook") + '"' + (pr.isNew ? ' data-new="1"' : '') + ' style="background:' + pr.grad + '">' +
          (pr.isNew ? '<span class="as-new">NEW</span>' : '') +
          '<span class="as-pr-e">' + pr.emoji + '</span><span class="as-pr-n">' + pr.name + '</span><span class="as-pr-s">' + pr.sub + '</span></button>';
      }).join("") + '</div></div>';

    h += '<div class="as-pane ag-off" data-asp="board"><div class="ag-lbl" style="margin-top:.1rem">Board frame art</div><div class="ag-seg">' + seg("frameArt", "false", "Classic") + seg("frameArt", "true", "Painted") + '</div><div class="ag-lbl">Board finish</div><div class="ag-seg">' +
      STYLES.map(function (s) { return seg("style", s[0], s[1]); }).join("") + '</div>' +
      '<div class="ag-lbl">' + (BOARD_IDS.length - 1) + ' textured boards</div><div class="as-boards">' + BOARD_IDS.map(function (id) {
        var nm = id === "auto" ? "Auto" : BOARDS[id].name;
        return '<button type="button" data-as="set" data-p="board" data-k="' + id + '"><span class="ag-sw as-sw" data-k="' + id + '"></span><span class="ag-bn">' + nm + '</span></button>';
      }).join("") + '</div>' +
      '<div class="ag-lbl">Custom board colors</div><div class="as-bcbox">' +
      '<div class="as-bcmoods">' + BOARD_MOODS.map(function (m) {
        return '<button type="button" class="as-bcm" data-as="bcmood" data-k="' + m[0] + '"><span class="as-bcmd">' +
          '<i style="background:' + m[2].base + '"></i><i style="background:' + m[2].cellA + '"></i><i style="background:' + m[2].line + '"></i></span><span>' + m[1] + '</span></button>';
      }).join("") + '</div>' +
      '<div class="as-bcgrid">' +
      [["base", "Surface"], ["frame", "Frame"], ["cellA", "Tile A"], ["cellB", "Tile B"], ["line", "Lines"]].map(function (f) {
        return '<label class="as-bci"><input type="color" data-as-bc="' + f[0] + '" value="#1e293b"><span>' + f[1] + '</span></label>';
      }).join("") + '</div>' +
      '<div class="as-bcfoot"><span id="as-bc-stat" class="as-bcstat">Using theme default</span>' +
      '<button type="button" class="ag-reset" style="margin:0;padding:.3rem .65rem;font-size:10.5px" data-as="bcreset">' + ico("rotate-ccw") + 'Reset Colors</button></div>' +
      '</div></div>';

    h += '<div class="as-pane ag-off" data-asp="pieces"><div class="ag-lbl" style="margin-top:.1rem">Piece art style</div><div class="ag-seg">' + seg("pieceArt", "false", "Classic 3D") + seg("pieceArt", "true", "Painted") + '</div><div class="ag-lbl">' + PIECES.length + ' bespoke 3D pieces</div><div class="as-pieces">' +
      PIECES.map(function (p) {
        return '<button type="button" data-as="set" data-p="piece" data-k="' + p[0] + '"><span class="ag-pc"><canvas class="as-thumb" data-k="' + p[0] + '"></canvas></span><span class="ag-bn">' + p[1] + '</span></button>';
      }).join("") + '</div><div class="ag-lbl">Team color palette</div><div class="as-pals">' + PALETTE_IDS.map(function (id) {
        var pl = PALETTES[id];
        return '<button type="button" class="as-pal" data-as="set" data-p="palette" data-k="' + id + '">' +
          '<span class="as-pal-d">' + pl.colors.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + '</span>' +
          '<span class="ag-bn">' + pl.name + '</span></button>';
      }).join("") + '</div><div class="ag-lbl">Your avatar portrait (' + (AVATARS.length - 1) + ')</div>' +
      '<div class="as-pf">' + [["all", "All"], ["classic", "Classic"], ["adv", "Adventure"], ["fantasy", "Fantasy"], ["girls", "Girls"]].map(function (f) {
        return '<button type="button" data-as="avcat" data-k="' + f[0] + '"' + (f[0] === "all" ? ' class="on"' : '') + '>' + f[1] + '</button>';
      }).join("") + '</div><div class="as-avs">' + AVATARS.map(function (av) {
        return '<button type="button" class="as-avb" data-as="set" data-p="avatar" data-k="' + av[0] + '" data-avcat="' + (av[2] || "classic") + '">' +
          '<span class="as-avc">' + (av[0] === "auto" ? 'A' : '<canvas class="as-avthumb" data-k="' + av[0] + '"></canvas>') + '</span>' +
          '<span class="ag-bn">' + av[1] + '</span></button>';
      }).join("") + '</div></div>';

    var pip5 = '<svg viewBox="0 0 40 40" class="as-dpips" aria-hidden="true"><circle cx="11" cy="11" r="3.4"/><circle cx="29" cy="11" r="3.4"/><circle cx="20" cy="20" r="3.4"/><circle cx="11" cy="29" r="3.4"/><circle cx="29" cy="29" r="3.4"/></svg>';
    var hrt5 = '<svg viewBox="0 0 24 24" class="as-dchip-hrt" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
    var crnI = '<svg viewBox="0 0 32 32" class="as-dchip-hrt" aria-hidden="true"><path d="M4 23L2 9l7 5 7-9 7 9 7-5-2 14z"/><rect x="4" y="24" width="24" height="3.5" rx="1.2"/></svg>';
    h += '<div class="as-pane ag-off" data-asp="fx"><div class="ag-lbl" style="margin-top:.1rem">3D dice skin art</div><div class="ag-seg">' + seg("diceArt", "false", "Classic") + seg("diceArt", "true", "Painted") + '</div><div class="ag-lbl">' + DICE_SKINS.length + ' 3D dice skins</div><div class="as-dices">' +
      DICE_SKINS.map(function (d) {
        var dm = d[5] || "pip", glyph = dm === "heart" ? hrt5 : (dm === "king" ? crnI : (dm === "num" ? '<span class="as-dchip-num">6</span>' : pip5));
        var bgCss = d[0] === "tricolour" ? "linear-gradient(180deg,#f97316 0 32%,#ffffff 34% 66%,#16a34a 68% 100%)" : (d[0] === "holi" ? "conic-gradient(#f43f5e,#facc15,#22c55e,#06b6d4,#a855f7,#f43f5e)" : ("linear-gradient(135deg," + d[2] + "," + d[3] + ")"));
        return '<button type="button" class="as-dskin" data-as="set" data-p="dice" data-k="' + d[0] + '">' +
          '<span class="as-dchip" style="background:' + bgCss + ';color:' + d[4] + ';border-color:' + d[4] + '">' + glyph + '</span>' +
          '<span class="ag-bn">' + d[1] + '</span></button>';
      }).join("") + '</div><div class="ag-lbl">Hop trail FX</div><div class="ag-seg as-wrap">' +
      TRAILS.map(function (t) { return seg("trail", t[0], t[1]); }).join("") + '</div>' +
      '<div data-g="ludo"><div class="ag-lbl">Center emblem style</div><div class="ag-seg">' + seg("centerArt", "false", "Classic") + seg("centerArt", "true", "Painted") + '</div><div class="ag-lbl">Ludo center emblem</div><div class="as-centers">' +
      CENTERS.map(function (c) {
        return '<button type="button" data-as="set" data-p="center" data-k="' + c[0] + '"><span class="as-cpc"><canvas class="as-cthumb" data-k="' + c[0] + '"></canvas></span><span class="ag-bn">' + c[1] + '</span></button>';
      }).join("") + '</div></div>' +
      '<div data-g="snakes" class="ag-off"><div class="ag-lbl">Snake head style</div><div class="ag-seg">' + seg("slHeadArt", "false", "Classic") + seg("slHeadArt", "true", "Painted") + '</div><div class="ag-lbl">Ladder art style</div><div class="ag-seg">' + seg("slLadderArt", "false", "Classic") + seg("slLadderArt", "true", "Painted") + '</div><div class="ag-lbl">Snake skin</div><div class="as-pals">' + SNAKE_SKINS.map(function (sk) {
        var cs = sk[2] || ["#ef4444", "#22c55e", "#facc15", "#38bdf8"];
        return '<button type="button" class="as-pal" data-as="set" data-p="snake" data-k="' + sk[0] + '"><span class="as-pal-d">' +
          cs.slice(0, 4).map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + '</span><span class="ag-bn">' + sk[1] + '</span></button>';
      }).join("") + '</div><div class="ag-lbl">Ladder style</div><div class="as-dices">' + LADDER_STYLES.map(function (ld) {
        var o = ld[2];
        return '<button type="button" class="as-dskin" data-as="set" data-p="ladder" data-k="' + ld[0] + '">' +
          '<span class="as-dchip" style="background:linear-gradient(135deg,' + o.rail + ',' + o.railHi + ');color:' + o.rungHi + ';border-color:' + o.rungHi + '">☰</span>' +
          '<span class="ag-bn">' + ld[1] + '</span></button>';
      }).join("") + '</div></div></div>';

    h += '<div class="as-pane ag-off" data-asp="ctrl"><div class="ag-two"><div><div class="ag-lbl" style="margin-top:.1rem">Speed</div><div class="ag-seg">' +
      seg("speed", "1", "1×") + seg("speed", "1.5", "1.5×") + seg("speed", "2", "2×") + '</div></div>' +
      '<div><div class="ag-lbl" style="margin-top:.1rem">Sound</div><div id="ag-snd" class="ag-seg">' +
      '<button type="button" data-as="snd" data-m="0" class="ag-snd-on">' + ico("volume-2") + 'On</button>' +
      '<button type="button" data-as="snd" data-m="1" class="ag-snd-off">' + ico("volume-x") + 'Mute</button></div></div></div>' +
      '<div class="ag-lbl ag-vol-l"><span>Effects volume</span><b id="ag-vol-n">' + S.volume + '%</b></div>' +
      '<div class="ag-vol">' + ico("volume-1") + '<input type="range" id="ag-vol" data-as-vol="1" min="0" max="100" step="5" value="' + S.volume + '" aria-label="Sound volume">' + ico("volume-2") + '</div>' +
      '<div class="ag-lbl ag-vol-l"><span>Music volume</span><b id="ag-mus-n">' + (S.music ? S.music + '%' : 'Off') + '</b></div>' +
      '<div class="ag-vol">' + ico("music") + '<input type="range" id="ag-mus" min="0" max="100" step="5" value="' + S.music + '" aria-label="Music volume">' + ico("music-2") + '</div>' +
      '<div class="ag-lbl">Music style</div><div class="ag-seg">' + MUS_TRACKS.map(function (m0) { return seg("track", m0[0], m0[1]); }).join("") + '</div>' +
      '<div class="ag-lbl">Sound pack</div><div class="ag-seg as-wrap">' + SFX_PACKS.map(function (sf) { return seg("sfx", sf[0], sf[1]); }).join("") + '</div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Haptic buzz</div><div class="ag-seg">' + seg("haptic", "true", "On") + seg("haptic", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Move hints</div><div class="ag-seg">' + seg("hints", "true", "On") + seg("hints", "false", "Off") + '</div></div></div>' +
      '<div class="ag-lbl">Haptic strength</div><div class="ag-seg">' + seg("hpow", "soft", "Soft") + seg("hpow", "normal", "Normal") + seg("hpow", "strong", "Strong") + '</div>' +
      '<div class="ag-lbl">Dice position</div><div class="ag-seg">' + seg("dpos", "left", "Left") + seg("dpos", "center", "Centre") + seg("dpos", "right", "Right") + seg("dpos", "split", "Corners") + '</div>' +
      '<div class="ag-lbl">Action camera zoom</div><div class="ag-seg">' + seg("cam", "off", "Off") + seg("cam", "special", "Special") + seg("cam", "big", "4-6 + ✨") + seg("cam", "all", "All") + '</div><div id="as-cam-note" style="font-size:10.5px;color:var(--ag-t2);font-weight:700;margin-top:4px;text-align:center"></div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Zoom intensity</div><div class="ag-seg">' + seg("camPow", "subtle", "Subtle") + seg("camPow", "normal", "Normal") + seg("camPow", "cine", "Cinema") + '</div></div>' +
      '<div><div class="ag-lbl">Eco FX (Battery)</div><div class="ag-seg">' + seg("eco", "false", "Off") + seg("eco", "true", "Eco") + '</div></div></div>' +
      '<div class="ag-lbl">🐍 Snake bite style</div><div class="ag-seg">' + seg("biteStyle", "classic", "Classic") + seg("biteStyle", "dramatic", "Dramatic") + seg("biteStyle", "cartoon", "Cartoon") + seg("biteStyle", "horror", "Horror") + seg("biteStyle", "quick", "Quick") + '</div><div class="ag-seg" style="margin-top:4px">' + seg("biteStyle", "venom", "☣️ Venom") + seg("biteStyle", "inferno", "🔥 Inferno") + seg("biteStyle", "electric", "⚡ Electric") + seg("biteStyle", "frost", "❄️ Frost") + '</div>' +
      '<div class="ag-lbl">Dangerous snake species</div><div class="ag-seg">' + seg("wildSnakes", "true", "On") + seg("wildSnakes", "false", "Off") + '</div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Power Cards</div><div class="ag-seg">' + seg("powerCards", "true", "On") + seg("powerCards", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Cinematic FX</div><div class="ag-seg">' + seg("cinematicFx", "true", "On") + seg("cinematicFx", "false", "Off") + '</div></div></div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Audio Dynamics</div><div class="ag-seg">' + seg("audioDyn", "true", "On") + seg("audioDyn", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Auto-Rotate Yard</div><div class="ag-seg">' + seg("autoRotate", "true", "On") + seg("autoRotate", "false", "Off") + '</div></div></div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Screen Wake Lock</div><div class="ag-seg">' + seg("wakeLock", "true", "On") + seg("wakeLock", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Back-Swipe Guard</div><div class="ag-seg">' + seg("backGuard", "true", "On") + seg("backGuard", "false", "Off") + '</div></div></div>' +
      '<div style="display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin-top:.8rem"><button type="button" class="ag-reset" style="margin:0" data-as="lb">' + ico("trophy") + 'Leaderboard</button>' +
      '<button type="button" class="ag-reset" style="margin:0" data-as="history">' + ico("history") + 'History</button>' +
      '<button type="button" class="ag-reset" style="margin:0" data-as="reset">' + ico("rotate-ccw") + 'Reset Studio</button></div></div>';

    h += '</div></div></div>';
    return h;
  }

  function matchPreset() {
    for (var i = 0; i < PRESETS.length; i++) {
      var st = PRESETS[i].set, ok = true, k;
      for (k in st) if (S[k] !== st[k]) { ok = false; break; }
      if (ok) return PRESETS[i].id;
    }
    return "";
  }

  function syncStudio() {
    if (!root) return;
    var cz = root.querySelector("#ag-cz"); if (!cz) return;
    var b = getBoard(), pal = getPalette(), ap = matchPreset();
    cz.classList.toggle("open", !!S.open);
    var hdr = cz.querySelector("#ag-cz-h"); if (hdr) hdr.setAttribute("aria-expanded", S.open ? "true" : "false");
    var sum = cz.querySelector("#ag-cz-sum"); if (sum) sum.textContent = (S.board === "auto" ? "Auto" : b.name) + " · " + nameOf(PIECES, S.piece) + " · " + nameOf(DICE_SKINS, S.dice);
    var snd = cz.querySelector("#ag-snd"); if (snd) snd.classList.toggle("ag-muted", !!S.mute);
    var vr = cz.querySelector("#ag-vol"); if (vr && +vr.value !== S.volume) vr.value = S.volume;
    var mr = cz.querySelector("#ag-mus"); if (mr && +mr.value !== S.music) mr.value = S.music;
    var mn = cz.querySelector("#ag-mus-n"); if (mn) mn.textContent = S.music ? S.music + "%" : "Off";
    var vn = cz.querySelector("#ag-vol-n"); if (vn) vn.textContent = S.volume + "%";
    var isSLtab = api.getTab() === "snakes";
    if (isSLtab && sum) sum.textContent += " · " + nameOf(SNAKE_SKINS, S.snake);
    cz.querySelectorAll("[data-g]").forEach(function (el) { el.classList.toggle("ag-off", (el.getAttribute("data-g") === "snakes") !== isSLtab); });
    var tm = cz.querySelector("[data-p='snake'][data-k='team'] .as-pal-d");
    if (tm) tm.innerHTML = pal.slice(0, 4).map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("");

    cz.querySelectorAll("[data-as='cztab']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === S.czTab); });
    cz.querySelectorAll(".as-pane").forEach(function (el) { el.classList.toggle("ag-off", el.getAttribute("data-asp") !== S.czTab); });
    cz.querySelectorAll("[data-as='preset']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === ap); });
    cz.querySelectorAll("[data-as='set']").forEach(function (el) {
      el.classList.toggle("on", String(S[el.getAttribute("data-p")]) === el.getAttribute("data-k"));
    });
    var cn = cz.querySelector("#as-cam-note");
    if (cn) {
      var cmDesc = {
        off: "Board stays steady on every move",
        special: "Zooms only on captures, home, yard deploys, ladders, snakes & wins",
        big: "Zooms on rolls 4, 5, 6 + all special moments (captures, ladders, snakes)",
        all: "Smooth follow-zoom on every move & special moment"
      };
      cn.textContent = cmDesc[S.cam] || cmDesc.big;
    }
    cz.querySelectorAll(".as-sw").forEach(function (el) {
      var t = getBoard(el.getAttribute("data-k"));
      el.style.background = "linear-gradient(135deg," + t.base + "," + t.base2 + ")";
      el.style.borderColor = t.accent;
    });
    cz.querySelectorAll(".ag-pc").forEach(function (el) { el.style.background = "linear-gradient(135deg," + b.base + "," + b.base2 + ")"; });
    cz.querySelectorAll("[data-as-bc]").forEach(function (inp) {
      var bk = inp.getAttribute("data-as-bc"), val = bcHex6((S.boardColors && S.boardColors[bk]) || b[bk] || "#1e293b");
      if (inp.value !== val) inp.value = val;
    });
    var bcs = cz.querySelector("#as-bc-stat");
    if (bcs) bcs.textContent = S.boardColors ? "Custom colors active (auto-contrast on)" : "Using theme default";
    var tag = cz.querySelector("#as-pv-tag"); if (tag) tag.textContent = (S.board === "auto" ? "Auto" : b.name) + (S.boardColors ? " (Custom)" : "") + " · " + nameOf(PIECES, S.piece);
    var dots = cz.querySelector("#as-pv-dots"); if (dots) dots.innerHTML = pal.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("");

    ensureAvatarArt(S.avatar);
    if (S.open && S.czTab === "pieces") { ensureAllPiecePacks(); ensureAllAvatarPacks(); }
    if (S.open && api.getTab() !== "quiz") startPreview(); else stopPreview();
  }

  function drawThumbs() {
    if (!root) return;
    var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3), pal = getPalette();
    if (api.paintPiecePickers) api.paintPiecePickers(root);
    if (api.paintAvatarPickers) api.paintAvatarPickers(root);
    root.querySelectorAll(".as-thumb").forEach(function (cv, idx) {
      var s = 46, c = cv.getContext && cv.getContext("2d"); if (!c) return;
      if (cv.width !== s * dpr) { cv.width = s * dpr; cv.height = s * dpr; cv.style.width = s + "px"; cv.style.height = s + "px"; }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, s, s);
      drawToken(c, s / 2, s / 2 + 1, 16, pal[idx % 4], cv.getAttribute("data-k"), S.style, 0);
    });
    root.querySelectorAll(".as-cthumb").forEach(function (cv) {
      var s = 38, c = cv.getContext && cv.getContext("2d"); if (!c) return;
      if (cv.width !== s * dpr) { cv.width = s * dpr; cv.height = s * dpr; cv.style.width = s + "px"; cv.style.height = s + "px"; }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, s, s);
      drawCenter(c, s / 2, s / 2, s * 0.4, 0, cv.getAttribute("data-k"));
    });
    root.querySelectorAll(".as-avthumb").forEach(function (cv) {
      var s = 38, c = cv.getContext && cv.getContext("2d"); if (!c) return;
      if (cv.width !== s * dpr) { cv.width = s * dpr; cv.height = s * dpr; cv.style.width = s + "px"; cv.style.height = s + "px"; }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, s, s);
      var k = cv.getAttribute("data-k"), sp = ART.avatars && ART.avatars[k];
      if (sp) { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(sp, 1, 1, s - 2, s - 2); }
      else { c.fillStyle = "rgba(255,255,255,.75)"; c.font = "900 15px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(k.charAt(0).toUpperCase(), s / 2, s / 2); }
    });
  }

  /* ---------- Snakes & Ladders live preview scene ---------- */
  var slPvPhase = -1;
  function slTrailCol(i, t, pal) {
    return PV_TC[S.trail] ? PV_TC[S.trail][i % PV_TC[S.trail].length] : S.trail === "fire" ? (i % 2 ? "#f97316" : "#fde047") :
      S.trail === "rainbow" ? "hsl(" + Math.round((t * 220 + i * 40) % 360) + ",95%,62%)" : S.trail === "star" ? "#fde047" : pal[0];
  }
  function slPreview(c, w, h, t, b, pal) {
    var cols = 7, cw = Math.min((w - 92) / cols, h * 0.36), ox = 12, oy = (h - cw * 2) / 2, i, j, k, u, r, LS = ladderNow(), SC = snakeColsNow();
    function cc(col, row) { return [ox + (col + 0.5) * cw, oy + (row + 0.5) * cw]; }
    c.textAlign = "left"; c.textBaseline = "top"; c.font = "800 " + Math.max(7, Math.round(cw * 0.26)) + "px sans-serif";
    for (j = 0; j < 2; j++) for (i = 0; i < cols; i++) {
      var x = ox + i * cw + 2, y = oy + j * cw + 2;
      rr(c, x, y, cw - 4, cw - 4, 6);
      c.fillStyle = ((i + j) % 2) ? (b.modern ? alpha(b.cellA, 0.92) : b.track) : (b.modern ? alpha(b.cellB, 0.92) : shade(b.track, -0.07));
      c.fill(); c.strokeStyle = alpha(b.line, 0.5); c.lineWidth = 1; c.stroke();
      c.fillStyle = alpha(b.text, 0.78); c.fillText(String(j === 1 ? i + 1 : 14 - i), x + 3, y + 2);
    }
    /* ladder: bottom col 2 -> top col 4 */
    var lf = cc(1, 1), lt = cc(3, 0), dx = lt[0] - lf[0], dy = lt[1] - lf[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len * cw * 0.17, ny = dx / len * cw * 0.17, rungs = Math.max(3, Math.round(len / (cw * 0.42)));
    c.save(); c.lineCap = "round";
    if (LS.glow) { c.shadowColor = LS.glow; c.shadowBlur = cw * 0.3; }
    function rungsPass(col, lw) {
      c.strokeStyle = col; c.lineWidth = lw;
      for (r = 1; r < rungs; r++) { u = r / rungs; c.beginPath(); c.moveTo(lf[0] + dx * u + nx, lf[1] + dy * u + ny); c.lineTo(lf[0] + dx * u - nx, lf[1] + dy * u - ny); c.stroke(); }
    }
    function railsPass(col, lw) {
      c.strokeStyle = col; c.lineWidth = lw;
      c.beginPath(); c.moveTo(lf[0] + nx, lf[1] + ny); c.lineTo(lt[0] + nx, lt[1] + ny); c.stroke();
      c.beginPath(); c.moveTo(lf[0] - nx, lf[1] - ny); c.lineTo(lt[0] - nx, lt[1] - ny); c.stroke();
    }
    rungsPass(LS.rung, Math.max(2, cw * 0.07)); rungsPass(LS.rungHi, Math.max(1.3, cw * 0.04));
    railsPass(LS.rail, Math.max(2.6, cw * 0.095)); railsPass(LS.railHi, Math.max(1, cw * 0.035));
    c.restore();
    /* snake: top col 7 (head) -> bottom col 5 (tail), gently wiggling */
    var sh = cc(6, 0), stl = cc(4, 1), sdx = stl[0] - sh[0], sdy = stl[1] - sh[1], slen = Math.sqrt(sdx * sdx + sdy * sdy) || 1, snx = -sdy / slen, sny = sdx / slen, N = 18;
    function snPt(uu) {
      var wav = Math.sin(uu * Math.PI * 2.4 + t * 3) * cw * 0.2 * (0.35 + 0.65 * Math.sin(uu * Math.PI));
      return [sh[0] + sdx * uu + snx * wav, sh[1] + sdy * uu + sny * wav];
    }
    var pts = [], col = SC[0], dark = shade(col, -0.5), mid = shade(col, -0.14), lite = shade(col, 0.3), tt, wd, a, b2;
    for (k = 0; k <= N; k++) pts.push(snPt(k / N));
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    for (k = N; k >= 1; k--) { tt = (k - 0.5) / N; wd = cw * (0.05 + 0.17 * Math.pow(1 - tt, 0.7)); a = pts[k - 1]; b2 = pts[k]; c.strokeStyle = dark; c.lineWidth = wd + cw * 0.05; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.stroke(); }
    for (k = N; k >= 1; k--) { tt = (k - 0.5) / N; wd = cw * (0.05 + 0.17 * Math.pow(1 - tt, 0.7)); a = pts[k - 1]; b2 = pts[k]; c.strokeStyle = (Math.floor(k / 3) % 2) ? mid : col; c.lineWidth = wd; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.stroke(); }
    for (k = N; k >= 1; k--) { tt = (k - 0.5) / N; wd = cw * (0.05 + 0.17 * Math.pow(1 - tt, 0.7)); a = pts[k - 1]; b2 = pts[k]; c.strokeStyle = lite; c.lineWidth = wd * 0.26; c.beginPath(); c.moveTo(a[0], a[1] - wd * 0.2); c.lineTo(b2[0], b2[1] - wd * 0.2); c.stroke(); }
    var hp = pts[0], hq = pts[2], hang = Math.atan2(hp[1] - hq[1], hp[0] - hq[0]), hca = Math.cos(hang), hsa = Math.sin(hang);
    c.fillStyle = mid; c.strokeStyle = dark; c.lineWidth = cw * 0.04;
    c.beginPath(); c.ellipse(hp[0] + hca * cw * 0.06, hp[1] + hsa * cw * 0.06, cw * 0.22, cw * 0.17, hang, 0, TAU); c.fill(); c.stroke();
    for (k = -1; k <= 1; k += 2) {
      var ex = hp[0] + hca * cw * 0.1 - hsa * k * cw * 0.09, ey = hp[1] + hsa * cw * 0.1 + hca * k * cw * 0.09;
      c.fillStyle = "#fff"; c.beginPath(); c.arc(ex, ey, cw * 0.06, 0, TAU); c.fill();
      c.fillStyle = "#0f172a"; c.beginPath(); c.arc(ex + hca * cw * 0.015, ey + hsa * cw * 0.015, cw * 0.03, 0, TAU); c.fill();
    }
    c.restore();
    /* waiting players */
    drawToken(c, cc(0, 0)[0], cc(0, 0)[1] - cw * 0.08, cw * 0.34, pal[1], S.piece, S.style, 0);
    drawToken(c, cc(5, 1)[0], cc(5, 1)[1] - cw * 0.08, cw * 0.34, pal[2], S.piece, S.style, 0);
    drawToken(c, cc(6, 1)[0], cc(6, 1)[1] - cw * 0.08, cw * 0.34, pal[3], S.piece, S.style, 0);
    /* hero pawn: hop, climb the ladder, hop to the snake, slide down, repeat */
    function mix(p1, p2, q) { return [p1[0] + (p2[0] - p1[0]) * q, p1[1] + (p2[1] - p1[1]) * q]; }
    var T = 5.8, tm = t % T, pos, lift = 0, sq = 0, phase, e;
    var B0 = cc(0, 1), B1 = cc(1, 1), T3 = cc(3, 0), T4 = cc(4, 0), T5 = cc(5, 0), T6 = cc(6, 0);
    if (tm < 0.6) { u = tm / 0.6; pos = mix(B0, B1, u); lift = Math.sin(u * Math.PI) * cw * 0.42; phase = 0; }
    else if (tm < 1.0) { pos = B1; phase = 1; }
    else if (tm < 2.0) { u = tm - 1; e = u * u * (3 - 2 * u); pos = mix(B1, T3, e); lift = cw * 0.14 + Math.abs(Math.sin(u * Math.PI * 5)) * cw * 0.08; phase = 2; }
    else if (tm < 2.6) { u = (tm - 2) / 0.6; pos = mix(T3, T4, u); lift = Math.sin(u * Math.PI) * cw * 0.42; phase = 3; }
    else if (tm < 3.2) { u = (tm - 2.6) / 0.6; pos = mix(T4, T5, u); lift = Math.sin(u * Math.PI) * cw * 0.42; phase = 4; }
    else if (tm < 3.8) { u = (tm - 3.2) / 0.6; pos = mix(T5, T6, u); lift = Math.sin(u * Math.PI) * cw * 0.42; phase = 5; }
    else if (tm < 4.2) { pos = T6; sq = Math.sin((tm - 3.8) / 0.4 * Math.PI) * 0.12; phase = 6; }
    else if (tm < 5.2) { u = tm - 4.2; e = u * u * (3 - 2 * u); pos = snPt(e); sq = 0.1 * Math.sin(u * Math.PI); phase = 7; }
    else { pos = snPt(1); phase = 8; }
    if (phase !== slPvPhase) {
      slPvPhase = phase;
      if (S.trail !== "none" && (phase === 1 || phase === 3 || phase === 4 || phase === 5 || phase === 6 || phase === 8)) {
        for (i = 0; i < 7; i++) { var ang = Math.random() * TAU, spd = 0.6 + Math.random() * 1.4; pvSparks.push({ x: pos[0], y: pos[1], vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, col: slTrailCol(i, t, pal) }); }
      }
    }
    if (S.trail !== "none" && lift > 0 && Math.random() < 0.55) pvSparks.push({ x: pos[0], y: pos[1] - lift * 0.5, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, life: 0.75, col: slTrailCol(Math.floor(Math.random() * 5), t, pal) });
    for (i = pvSparks.length - 1; i >= 0; i--) {
      var spk = pvSparks[i]; spk.x += spk.vx; spk.y += spk.vy; spk.life -= 0.045;
      if (spk.life <= 0) { pvSparks.splice(i, 1); continue; }
      c.save(); c.globalAlpha = Math.max(0, spk.life); c.fillStyle = spk.col;
      c.beginPath(); c.arc(spk.x, spk.y, 2.5 * spk.life + 0.8, 0, TAU); c.fill(); c.restore();
    }
    c.save();
    if (sq) { c.translate(pos[0], pos[1]); c.scale(1 + sq, 1 - sq); c.translate(-pos[0], -pos[1]); }
    drawToken(c, pos[0], pos[1] - cw * 0.08, cw * 0.42, pal[0], S.piece, S.style, lift);
    c.restore();
  }

  /* ---------- Live Animated Studio Preview ---------- */
  function stopPreview() { if (pvRaf) { window.cancelAnimationFrame(pvRaf); pvRaf = 0; } }
  function startPreview() { if (!pvRaf && root) { pvT0 = performance.now(); pvRaf = window.requestAnimationFrame(drawPreview); } }
  function drawPreview(now) {
    pvRaf = 0;
    if (!root || !S.open || document.hidden || api.getTab() === "quiz") return;
    var vq0 = document.getElementById("view-quiz");
    if (vq0 && vq0.classList.contains("hidden")) return;
    var cv = root.querySelector("#as-live-cv"); if (!cv) return;
    var w = Math.floor(cv.clientWidth), h = Math.floor(cv.clientHeight);
    if (w < 40 || h < 40) { pvRaf = window.requestAnimationFrame(drawPreview); return; }
    var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    var c = cv.getContext("2d"); if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);

    var b = getBoard(), pal = getPalette(), t = (now - pvT0) * 0.001 * S.speed;
    paintBoardBg(c, 0, 0, w, h, 14);

    var cols, cw, ox, oy, i, j;
    if (api.getTab() === "snakes") { slPreview(c, w, h, t, b, pal); } else {
    cols = 7; cw = Math.min((w - 92) / cols, h * 0.36); ox = 12; oy = (h - cw * 2) / 2;
    for (i = 0; i < cols; i++) {
      for (j = 0; j < 2; j++) {
        rr(c, ox + i * cw + 2, oy + j * cw + 2, cw - 4, cw - 4, 6);
        c.fillStyle = (j === 1 && i > 0 && i < 6) ? alpha(pal[0], b.modern ? 0.55 : 0.78) : (b.modern ? alpha(b.cellA, 0.92) : b.track);
        c.fill(); c.strokeStyle = alpha(b.line, 0.5); c.lineWidth = 1; c.stroke();
      }
    }
    for (i = 1; i < 4; i++) drawToken(c, ox + (i * 2 - 0.5) * cw, oy + 1.48 * cw, cw * 0.38, pal[i], S.piece, S.style, 0);

    var prog = (t * 0.95) % 5, segI = Math.floor(prog), frac = prog - segI;
    var hopX = ox + (0.5 + segI + frac) * cw, hopY = oy + 0.5 * cw, lift = Math.sin(frac * Math.PI) * (cw * 0.42);
    if (segI !== pvLastHop && S.trail !== "none") {
      pvLastHop = segI;
      for (i = 0; i < 6; i++) {
        var ang = Math.random() * TAU, sp = 0.6 + Math.random() * 1.4;
        var sc = PV_TC[S.trail] ? PV_TC[S.trail][i % PV_TC[S.trail].length] : S.trail === "fire" ? (i % 2 ? "#f97316" : "#fde047") : S.trail === "rainbow" ? pal[i % 4] : S.trail === "star" ? "#fde047" : pal[0];
        pvSparks.push({ x: ox + (0.5 + segI) * cw, y: hopY, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1, col: sc });
      }
    }
    if (S.trail !== "none" && Math.random() < 0.55) {
      var tc = PV_TC[S.trail] ? PV_TC[S.trail][Math.floor(Math.random() * PV_TC[S.trail].length)] : S.trail === "fire" ? "#fb923c" : S.trail === "rainbow" ? "hsl(" + Math.round((t * 220) % 360) + ",95%,62%)" : S.trail === "star" ? "#fde047" : pal[0];
      pvSparks.push({ x: hopX, y: hopY - lift * 0.5, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, life: 0.75, col: tc });
    }
    for (i = pvSparks.length - 1; i >= 0; i--) {
      var spk = pvSparks[i]; spk.x += spk.vx; spk.y += spk.vy; spk.life -= 0.045;
      if (spk.life <= 0) { pvSparks.splice(i, 1); continue; }
      c.save(); c.globalAlpha = Math.max(0, spk.life); c.fillStyle = spk.col;
      c.beginPath(); c.arc(spk.x, spk.y, 2.5 * spk.life + 0.8, 0, TAU); c.fill(); c.restore();
    }
    drawToken(c, hopX, hopY - cw * 0.08, cw * 0.42, pal[0], S.piece, S.style, lift);
    }

    var ds = DICE_SKINS[0];
    for (i = 0; i < DICE_SKINS.length; i++) if (DICE_SKINS[i][0] === S.dice) ds = DICE_SKINS[i];
    var dx = w - 64, dy = h / 2 - 25, dsz = 50;
    c.save(); c.translate(dx + dsz / 2, dy + dsz / 2); c.rotate(Math.sin(t * 2.2) * 0.14);
    var spDie = S.diceArt && ART.diceCv && ART.diceCv[S.dice];
    if (spDie) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
      c.drawImage(spDie, -dsz / 2, -dsz / 2, dsz, dsz);
    } else {
      rr(c, -dsz / 2, -dsz / 2, dsz, dsz, 12);
      var dg;
      if (S.dice === "tricolour") {
        dg = c.createLinearGradient(0, -dsz / 2, 0, dsz / 2);
        dg.addColorStop(0, "#f97316"); dg.addColorStop(0.32, "#f97316"); dg.addColorStop(0.34, "#ffffff"); dg.addColorStop(0.66, "#ffffff"); dg.addColorStop(0.68, "#16a34a"); dg.addColorStop(1, "#16a34a");
      } else {
        dg = c.createLinearGradient(-dsz / 2, -dsz / 2, dsz / 2, dsz / 2);
        dg.addColorStop(0, ds[2]); dg.addColorStop(1, ds[3]);
      }
      c.fillStyle = dg; if (S.dice === "neon" || S.dice === "dragon" || S.dice === "firework") { c.shadowColor = ds[4]; c.shadowBlur = 10; }
      c.fill(); c.shadowBlur = 0;
      c.strokeStyle = S.dice === "ivory" ? pal[0] : ds[4]; c.lineWidth = 2.2; c.stroke();
    }
    var pvDm = ds[5] || "pip";
    if (pvDm === "num") {
      c.font = "900 28px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = 3.5; c.lineJoin = "round";
      c.strokeStyle = S.dice === "tricolour" ? "#ffffff" : "rgba(0,0,0,.78)";
      c.strokeText("6", 0, 1);
      c.fillStyle = ds[4]; c.fillText("6", 0, 1);
    } else if (pvDm === "king") {
      c.fillStyle = "#fde047"; c.strokeStyle = "#78350f"; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-14, 10); c.lineTo(-16, -6); c.lineTo(-7, 1); c.lineTo(0, -12); c.lineTo(7, 1); c.lineTo(16, -6); c.lineTo(14, 10); c.closePath();
      c.fill(); c.stroke();
    } else if (pvDm === "heart") {
      c.fillStyle = "#e11d48";
      var hdp = [[-11, -11], [11, -11], [0, 0], [-11, 11], [11, 11]];
      for (i = 0; i < hdp.length; i++) {
        var hx0 = hdp[i][0], hy0 = hdp[i][1];
        c.beginPath(); c.moveTo(hx0, hy0 + 4.2);
        c.bezierCurveTo(hx0 - 5.2, hy0 + 0.6, hx0 - 5, hy0 - 4.5, hx0, hy0 - 1.6);
        c.bezierCurveTo(hx0 + 5, hy0 - 4.5, hx0 + 5.2, hy0 + 0.6, hx0, hy0 + 4.2);
        c.fill();
      }
    } else {
      c.fillStyle = S.dice === "ivory" ? pal[0] : ds[4];
      var dp = [[-11, -11], [11, -11], [0, 0], [-11, 11], [11, 11]];
      for (i = 0; i < dp.length; i++) { c.beginPath(); c.arc(dp[i][0], dp[i][1], 4, 0, TAU); c.fill(); }
    }
    c.restore();

    pvRaf = window.requestAnimationFrame(drawPreview);
  }

  /* ---------- Mid-Game Quick Studio Button Auto-Injector ---------- */
  var midBusy = false;
  function injectMidGameBtn() {
    if (!root || midBusy) return;
    midBusy = true;
    try { injectMidGameBtnInner(); } finally { setTimeout(function () { midBusy = false; }, 0); }
  }
  function injectMidGameBtnInner() {
    if (!root) return;
    /* Ludo & Snakes already render their own Studio (sparkles) button, so only add the full-screen button
       (and fall back to a Studio button only if the game has none) -> no duplicate sparkles icons. */
    var ldTop = root.querySelector("#ag-pane-ludo .lx-top");
    if (ldTop && !ldTop.querySelector("[data-as='fs']")) {
      var ldNative = ldTop.querySelector("[data-ld='studio']");
      if (ldNative) {
        ldTop.insertBefore(mkFsBtn(), ldNative.nextSibling);
        icons();
      } else if (!ldTop.querySelector("[data-as='mid']")) {
        var b1 = document.createElement("button");
        b1.type = "button"; b1.className = "as-midbtn"; b1.setAttribute("data-as", "mid"); b1.title = "Arena Studio";
        b1.innerHTML = ico("sparkles");
        ldTop.insertBefore(b1, ldTop.lastElementChild);
        ldTop.insertBefore(mkFsBtn(), b1.nextSibling);
        icons();
      }
    }
    var slTop = root.querySelector("#ag-pane-snakes .lx-top") || root.querySelector("#ag-pane-snakes .bg-box > .ag-glass");
    if (slTop && slTop.querySelector("#sl-msg") && !slTop.querySelector("[data-as='fs']")) {
      var slNative = slTop.querySelector("[data-sl='studio']");
      if (slNative) {
        slTop.insertBefore(mkFsBtn(), slNative.nextSibling);
        icons();
      } else if (!slTop.querySelector("[data-as='mid']")) {
        var b2 = document.createElement("button");
        b2.type = "button"; b2.className = "as-midbtn"; b2.setAttribute("data-as", "mid"); b2.title = "Arena Studio";
        b2.innerHTML = ico("sparkles");
        slTop.appendChild(b2);
        slTop.appendChild(mkFsBtn());
        icons();
      }
    }
  }

  /* ---------- Full screen while playing ---------- */
  function fsApiEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function fsOn() { return !!(root && root.classList.contains("as-fs")); }
  function fsBg() {
    var els = [document.body, document.documentElement], i, c;
    for (i = 0; i < els.length; i++) {
      c = window.getComputedStyle(els[i]).backgroundColor;
      if (c && c !== "transparent" && !/rgba\(.*,\s*0\)$/.test(c)) return c;
    }
    return bright() ? "#f8fafc" : "#0b1220";
  }
  function fsTagAncestors(on) {
    if (!root) return;
    var p = root.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      if (on) p.setAttribute("data-as-fs-anc", "1");
      else p.removeAttribute("data-as-fs-anc");
      p = p.parentElement;
    }
  }
  function fsPoke() {
    [80, 260, 560].forEach(function (ms) {
      setTimeout(function () { try { window.dispatchEvent(new Event("resize")); } catch (e) { } }, ms);
    });
  }
  function fsSyncBtns() {
    if (!root) return;
    var on = fsOn();
    Array.prototype.forEach.call(root.querySelectorAll("[data-as='fs']"), function (b) {
      b.classList.toggle("on", on);
      b.innerHTML = ico(on ? "minimize" : "maximize");
      b.title = on ? "Exit full screen" : "Full screen";
      b.setAttribute("aria-label", b.title);
    });
    icons();
  }
  function enterFs() {
    if (!root || fsOn()) return;
    fsUsedApi = false;
    fsTagAncestors(true);
    root.style.setProperty("--as-fsbg", fsBg());
    root.classList.add("as-fs");
    document.documentElement.classList.add("as-fs-lock");
    var tgt = document.documentElement || root;
    var f = tgt.requestFullscreen || tgt.webkitRequestFullscreen || root.requestFullscreen || root.webkitRequestFullscreen;
    if (f) { try { var pr = f.call(tgt.requestFullscreen || tgt.webkitRequestFullscreen ? tgt : root); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { } }
    try { window.scrollTo(0, 0); root.scrollTop = 0; } catch (e) { }
    bdKey = ""; paintBackdrop();
    fsSyncBtns(); fsPoke();
  }
  function exitFs() {
    if (!root || !fsOn()) return;
    fsUsedApi = false;
    fsTagAncestors(false);
    root.classList.remove("as-fs");
    document.documentElement.classList.remove("as-fs-lock");
    if (fsApiEl()) { try { var ex = document.exitFullscreen || document.webkitExitFullscreen; if (ex) { var pr = ex.call(document); if (pr && pr.catch) pr.catch(function () { }); } } catch (e) { } }
    bdKey = ""; paintBackdrop();
    fsSyncBtns(); fsPoke();
    try { root.scrollIntoView({ block: "start" }); } catch (e) { }
  }
  function toggleFs() { if (fsOn()) exitFs(); else enterFs(); }
  function onFsChange() {
    bdKey = ""; paintBackdrop(); fsPoke();
    if (fsOn() && !fsApiEl() && fsUsedApi) exitFs();
  }
  var fsUsedApi = false;
  ["fullscreenchange", "webkitfullscreenchange"].forEach(function (ev) {
    document.addEventListener(ev, function () { if (fsApiEl()) fsUsedApi = true; onFsChange(); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !document.getElementById("ag-rules-modal") && !document.getElementById("ag-hist-modal") && !document.getElementById("ag-lb-modal") && fsOn() && !fsApiEl()) exitFs(); });
  function fsWatchPlaying() {
    var w = root && root.querySelector(".ag-wrap");
    if (!w || w._asFs) return;
    w._asFs = true;
    try {
      new MutationObserver(function () { if (fsOn() && !w.classList.contains("ag-playing")) exitFs(); })
        .observe(w, { attributes: true, attributeFilter: ["class"] });
    } catch (e) { }
  }
  function mkFsBtn() {
    var b = document.createElement("button");
    b.type = "button"; b.className = "lx-ib as-fsbtn" + (fsOn() ? " on" : ""); b.setAttribute("data-as", "fs");
    b.innerHTML = ico(fsOn() ? "minimize" : "maximize");
    b.title = fsOn() ? "Exit full screen" : "Full screen"; b.setAttribute("aria-label", b.title);
    return b;
  }

  /* ---------- Mount Studio ---------- */
  function mountStudio() {
    if (mounted) return;
    root = document.getElementById("quiz-arena-root");
    var cz = root && root.querySelector("#ag-cz");
    if (!cz) { setTimeout(mountStudio, 60); return; }
    mounted = true;
    injectCss();
    cz.innerHTML = studioHTML();
    icons();

    root.addEventListener("input", function (e) {
      var t = e.target;
      if (!t) return;
      var bck = t.getAttribute && t.getAttribute("data-as-bc");
      if (bck) {
        if (!S.boardColors) S.boardColors = {};
        S.boardColors[bck] = String(t.value || "").toLowerCase();
        commit("board");
        return;
      }
      if (t.id !== "ag-mus") return;
      S.music = Math.max(0, Math.min(100, Math.round(+t.value) || 0));
      api.setMusic(S.music);
      var n = root.querySelector("#ag-mus-n"); if (n) n.textContent = S.music ? S.music + "%" : "Off";
    });
    root.addEventListener("change", function (e) { if (e.target && e.target.id === "ag-mus") saveStudio(); });
    root.addEventListener("input", function (e) {
      var t = e.target;
      if (!t || t.id !== "ag-vol") return;
      S.volume = Math.max(0, Math.min(100, Math.round(+t.value) || 0));
      api.setVolume(S.volume);
      var n = root.querySelector("#ag-vol-n"); if (n) n.textContent = S.volume + "%";
    });
    root.addEventListener("change", function (e) {
      var t = e.target;
      if (!t || t.id !== "ag-vol") return;
      saveStudio(); api.playSfx("move");   /* preview at the new level */
    });

    root.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-as]");
      if (!b || !root.contains(b)) return;
      var a = b.getAttribute("data-as"), k = b.getAttribute("data-k");
      if (a === "open") {
        var w = root.querySelector(".ag-wrap");
        if (w && w.classList.contains("ag-playing")) { toggleInGameStudio(); return; }
        S.open = !S.open; commit("open");
      } else if (a === "fs") {
        toggleFs();
      } else if (a === "mid") {
        toggleInGameStudio();
      } else if (a === "pcat") {
        root.querySelectorAll("[data-as='pcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === k); });
        root.querySelectorAll(".as-pr").forEach(function (el) {
          var show = k === "all" || (k === "new" ? el.getAttribute("data-new") === "1" : el.getAttribute("data-cat") === k);
          el.classList.toggle("ag-off", !show);
        });
        api.playSfx("tab");
      } else if (a === "avcat") {
        ensureAllAvatarPacks();
        root.querySelectorAll("[data-as='avcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === k); });
        root.querySelectorAll(".as-avb").forEach(function (el) {
          var cat = el.getAttribute("data-avcat") || "classic";
          el.classList.toggle("ag-off", k !== "all" && cat !== k);
        });
        api.playSfx("tab");
      } else if (a === "cztab") {
        S.czTab = k; saveStudio();
        if (k === "fx") ensureDiceArt();
        if (k === "pieces") { ensureAllPiecePacks(); ensureAllAvatarPacks(); }
        syncStudio(); api.playSfx("tab");
      } else if (a === "preset") {
        for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === k) {
          var st = PRESETS[i].set, pk; for (pk in st) S[pk] = st[pk];
          S.boardColors = null;
          commit("all"); api.playSfx("home"); buzz(18); break;
        }
      } else if (a === "bcmood") {
        for (var mi = 0; mi < BOARD_MOODS.length; mi++) if (BOARD_MOODS[mi][0] === k) {
          S.boardColors = cleanBoardColors(BOARD_MOODS[mi][2]);
          commit("board"); api.playSfx("click"); buzz(12); break;
        }
      } else if (a === "bcreset") {
        S.boardColors = null; commit("board"); api.playSfx("click"); buzz(10);
      } else if (a === "rand") {
        var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
        S.style = pick(STYLES)[0]; S.board = pick(BOARD_IDS.slice(1)); S.piece = pick(PIECES)[0];
        S.palette = pick(PALETTE_IDS); S.dice = pick(DICE_SKINS)[0]; S.trail = pick(TRAILS.slice(0, TRAILS.length - 1))[0]; S.center = pick(CENTERS.filter(function (x) { return x[0] !== "none"; }))[0];
        S.snake = pick(SNAKE_SKINS)[0]; S.ladder = pick(LADDER_STYLES)[0]; S.boardColors = null;
        commit("all"); api.playSfx("home"); buzz(18);
      } else if (a === "set") {
        var p = b.getAttribute("data-p"), v = k === "true" ? true : k === "false" ? false : (p === "speed" ? +k : k);
        S[p] = v; if (p === "board") S.boardColors = null;
        commit(p); api.playSfx("click"); buzz(10);
      } else if (a === "snd") {
        S.mute = b.getAttribute("data-m") === "1"; commit("mute"); api.playSfx("click");
      } else if (a === "lb") {
        api.showLeaderboard(api.getTab());
      } else if (a === "history") {
        api.showHistory(api.getTab());
      } else if (a === "reset") {
        var o = S.open, ct = S.czTab; for (var dk in DEFAULTS) S[dk] = DEFAULTS[dk]; S.open = o; S.czTab = ct;
        commit("all"); api.playSfx("click");
      }
    });

    origSubscribe(function (prefs, key) {
      if (key === "speed" && prefs && !(api.isShowcaseFast && api.isShowcaseFast()) && (prefs.speed === 1 || prefs.speed === 1.5 || prefs.speed === 2) && S.speed !== prefs.speed) {
        S.speed = prefs.speed; saveStudio(); applyRootAttrs(); syncStudio();
      } else if (key === "mute" && prefs && typeof prefs.mute === "boolean" && S.mute !== prefs.mute) {
        S.mute = prefs.mute; saveStudio(); syncStudio();
      } else if (key === "tab" || key === "theme") {
        ensureBoardArt(S.board);
        applyRootAttrs(); syncStudio(); drawThumbs();
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && S.open && api.getTab() !== "quiz") startPreview();
    });

    var moT = 0;
    try {
      new MutationObserver(function () {
        if (moT) return;
        moT = setTimeout(function () { moT = 0; injectMidGameBtn(); enhanceChorPoliceDom(); }, 90);
      }).observe(root, { childList: true, subtree: true });
    } catch (e) { }

    syncOuterPrefs("all"); bootArtAssets(); applyRootAttrs(); syncStudio(); drawThumbs(); injectMidGameBtn(); fsWatchPlaying();
  }

  window.ArenaStudio = { version: "5.9.6", fullscreen: toggleFs, exitFs: exitFs, toggle: toggleInGameStudio, getBoard: getBoard, getPalette: getPalette, applyAttrs: applyRootAttrs };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountStudio); else mountStudio();
})();
