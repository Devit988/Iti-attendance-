/*! ITI CONNECT — Arena Games v5.11.22 (True Stereo Spatial Audio Engine + 6 New Stereo Music Tracks, 6 Stereo Sound Packs, 3 Stereo Ladder & 3 Stereo Snake SFX + Spatial Panning for Ludo & Snakes & Ladders)
 *  Load AFTER ./quiz_arena.js. Wraps #quiz-arena-root with a top switcher:
 *    Quiz & Clash (quiz_arena.js, untouched) | Ludo | Snakes & Ladders
 */
/* one-time: move users still on the old default "Lofi" to the new per-game music, and reset heavy monster/wild snakes to clean default */
try { if (!localStorage.getItem("iti_music_mig1")) { ["iti_ag_prefs_v2", "iti_as_studio_v1"].forEach(function (k) { var j = JSON.parse(localStorage.getItem(k) || "null"); if (j && j.track === "chill") { j.track = "auto"; localStorage.setItem(k, JSON.stringify(j)); } }); localStorage.setItem("iti_music_mig1", "1"); } } catch (e) { }
try { if (!localStorage.getItem("iti_snakes_danger_v1")) { ["iti_ag_prefs_v2", "iti_as_studio_v1"].forEach(function (k) { var j = JSON.parse(localStorage.getItem(k) || "null"); if (j && typeof j === "object") { j.wildSnakes = true; j.monsterSnakes = true; localStorage.setItem(k, JSON.stringify(j)); } }); localStorage.setItem("iti_snakes_danger_v1", "1"); } } catch (e) { }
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
    ["arcade", "Arcade"], ["velvet", "✨ Velvet"], ["glass", "🥂 Glass"], ["cyber", "⚡ Cyber Stereo"], ["zenbell", "🔔 Singing Bowl"],
    ["soft", "Soft Zen"], ["retro", "8-Bit"], ["crystal", "Crystal"], ["wood", "Wood Tap"], ["scifi", "Sci-Fi"],
    ["harp", "Harp"], ["toy", "Toy Piano"],
    ["sitar", "🪕 Sitar Pluck"], ["royal", "Royal Bell"], ["marimba", "Marimba"], ["tabla", "Tabla"],
    ["raindrop", "💧 Raindrop"], ["jungle", "Bamboo"], ["bubble", "Bubble"], ["cartoon", "Boing"], ["spooky", "Spooky"]
  ];
  /* which packs each game offers (shared stereo packs first, followed by game-exclusive packs) */
  var SFX_LUDO_IDS = ["velvet", "glass", "cyber", "zenbell", "sitar", "arcade", "soft", "retro", "crystal", "wood", "scifi", "harp", "toy", "royal", "marimba", "tabla"];
  var SFX_SNAKE_IDS = ["velvet", "glass", "cyber", "zenbell", "raindrop", "arcade", "soft", "retro", "crystal", "wood", "scifi", "harp", "toy", "jungle", "bubble", "cartoon", "spooky"];
  var LADDER_SFX = [["classic", "🎵 Classic"], ["crystal", "💎 Crystal Run"], ["flute", "🪈 Flute Ascent"], ["cyber", "🚀 Warp Boost"], ["harp", "🪕 Harp Run"], ["xylo", "🎹 Xylophone"], ["bamboo", "🎋 Bamboo"], ["magic", "✨ Magic"], ["boing", "🌀 Spring"], ["whoosh", "💨 Whoosh"], ["fanfare", "🎺 Fanfare"]];
  var SNAKE_SFX = [["classic", "🐍 Classic"], ["thunder", "⛈️ Thunder"], ["venom", "☣️ Acid Venom"], ["shadow", "🌑 Phantom"], ["hiss", "💨 Hiss"], ["cartoon", "🤪 Cartoon"], ["horror", "👻 Horror"], ["growl", "🐯 Growl"], ["gulp", "🫧 Gulp"], ["sting", "🎻 Sting"], ["zap", "⚡ Zap"]];

  var MUS_TRACKS = [
    ["auto", "Auto ★"],
    ["oceanwaves", "🌊 Ocean Breeze"], ["bansuri", "🪈 Bamboo Flute"], ["neonpulse", "🌃 Neon Pulse"], ["campfire", "🔥 Campfire"], ["stargaze", "🌠 Stargaze 8D"], ["bhangra", "🥁 Royal Dhol"],
    ["velvet", "✨ Velvet Keys"], ["kalimba", "🪵 Kalimba"], ["sakura", "🌸 Sakura Harp"], ["sunset", "🌅 Sunset"], ["aurora", "🌌 Aurora"], ["rainy", "🌧️ Rainy Café"], ["sitarglow", "🪕 Sitar Glow"], ["marimba", "🌴 Coral Marimba"],
    ["palace", "🏰 Palace"], ["festival", "🎉 Festival"], ["mehfil", "🪘 Mehfil"], ["carnival", "🎪 Carnival"], ["baroque", "🎼 Baroque"], ["bazaar", "🛍️ Bazaar"], ["holi", "🎨 Holi"],
    ["jungle", "🌴 Jungle"], ["serpent", "🐍 Serpent"], ["cobra", "🪈 Charmer"], ["swamp", "🐸 Swamp"], ["temple", "🛕 Temple"], ["stealth", "🌙 Night Hunt"], ["monsoon", "🌧️ Monsoon"],
    ["chill", "☕ Lofi"], ["epic", "⚔️ Epic"], ["arcade", "🕹️ Arcade"], ["zen", "🧘 Zen"], ["space", "🚀 Space"], ["synthwave", "🌆 Synthwave"], ["jazz", "🎷 Jazz"], ["musicbox", "🎁 Music Box"], ["tropical", "🥥 Tropical"], ["folk", "🎸 Folk"]
  ];
  var MUS_NEW_IDS = ["oceanwaves", "bansuri", "neonpulse", "campfire", "stargaze", "bhangra", "velvet", "kalimba", "sakura", "sunset", "aurora", "rainy", "sitarglow", "marimba"];
  var MUS_SHARED_IDS = ["chill", "epic", "arcade", "zen", "space", "synthwave", "jazz", "musicbox", "tropical", "folk"];
  var MUS_LUDO_IDS = ["oceanwaves", "bansuri", "bhangra", "neonpulse", "campfire", "stargaze", "velvet", "kalimba", "sitarglow", "sakura", "sunset", "rainy", "aurora", "marimba", "palace", "festival", "mehfil", "carnival", "baroque", "bazaar", "holi"].concat(MUS_SHARED_IDS);
  var MUS_SNAKE_IDS = ["oceanwaves", "bansuri", "stargaze", "neonpulse", "campfire", "bhangra", "kalimba", "marimba", "sakura", "aurora", "rainy", "velvet", "sunset", "sitarglow", "jungle", "serpent", "cobra", "swamp", "temple", "stealth", "monsoon"].concat(MUS_SHARED_IDS);
  function pairsOf(list, ids, withAuto) { var o = withAuto ? [list[0]] : []; ids.forEach(function (id) { for (var i = 0; i < list.length; i++) if (list[i][0] === id) o.push(list[i]); }); return o; }
  var SND = {
    tracks: MUS_TRACKS, tracksLudo: pairsOf(MUS_TRACKS, MUS_LUDO_IDS, true), tracksSnakes: pairsOf(MUS_TRACKS, MUS_SNAKE_IDS, true),
    sfx: SFX_PACKS, sfxLudo: pairsOf(SFX_PACKS, SFX_LUDO_IDS), sfxSnakes: pairsOf(SFX_PACKS, SFX_SNAKE_IDS),
    ladder: LADDER_SFX, snake: SNAKE_SFX
  };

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
    speed: 1, mute: false, volume: 90, music: 0, dpos: "split", cam: "big", camPow: "normal", biteStyle: "classic", eco: false,
    powerCards: true, cinematicFx: true, boardShake: true, crowdAudio: true, showFps: false, wildSnakes: true, monsterSnakes: true, audioDyn: true, stereo: "wide", autoRotate: true, wakeLock: true, backGuard: true,
    diceThrow: "classic", density: "cozy", watermark: "", callouts: "minimal",
    sfx: "arcade", track: "auto", trackL: "auto", trackS: "auto", sfxL: "auto", sfxS: "auto", ladderSfx: "classic", snakeSfx: "classic", hpow: "normal", haptic: true, autoMove: true, autoMode: "smart", hints: true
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
  function normWatermark(s) { return String(s || "").toUpperCase().replace(/[^A-Z0-9 _-]/g, "").trim().slice(0, 6); }
  var SEED_ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function normSeed(s) { return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6); }
  function makeSeedCode() { var out = ""; for (var i = 0; i < 6; i++) out += SEED_ALPHA[Math.floor(Math.random() * SEED_ALPHA.length)]; return out; }
  function makeMatchRng(seedStr) {
    var str = String(seedStr || "SOBORO"), h = 2166136261 >>> 0, i;
    for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    var a = h || 1337;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function diceThrowDur(baseMs) {
    var dt = P.diceThrow || "classic";
    var m = dt === "flick" ? 0.62 : (dt === "high" ? 1.12 : (dt === "slam" ? 1.06 : 1));
    return Math.round(api.dur((baseMs || 1050) * m));
  }
  function drawWatermark(c, cx, cy, sz, dark) {
    var wm = normWatermark(api.getWatermark ? api.getWatermark() : P.watermark);
    if (!wm || !c || !sz) return;
    c.save();
    c.translate(cx, cy);
    c.rotate(-0.24);
    var fs = Math.max(18, Math.round(sz * 0.145));
    c.font = "900 " + fs + "px sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.globalAlpha = dark ? 0.11 : 0.095;
    c.fillStyle = dark ? "#ffffff" : "#0f172a";
    c.fillText(wm, 0, 0, sz * 0.72);
    c.lineWidth = Math.max(1.5, fs * 0.045);
    c.strokeStyle = dark ? "#fde047" : "#475569";
    var tw = Math.min(sz * 0.76, c.measureText(wm).width + fs * 0.55), th = fs * 1.18;
    rr(c, -tw / 2, -th / 2, tw, th, th * 0.28); c.stroke();
    c.restore();
  }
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
    if (p === "subtle") return Math.min(1.28, 1 + d * 0.55);
    if (p === "cine") return Math.min(1.5, 1 + d * 1.25);
    return Math.min(1.42, 1 + d);
  }
  function ecoNow() { return !!P.eco; }
  function powerCardsOn() { return P.powerCards !== false; }
  function cinematicFxOn() { return P.cinematicFx !== false; }
  function audioDynOn() { return P.audioDyn !== false; }
  function autoRotateOn() { return P.autoRotate !== false; }
  function calloutsModeNow() { return (P.callouts === "full" || P.callouts === "off") ? P.callouts : "minimal"; }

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

  /* ---- Shared Falling Confetti + Animated 3D Crowned Victory Podium (Ludo & Snakes & Ladders) ---- */
  function resConfettiHTML(n, baseCols) {
    if (ecoNow()) n = Math.min(n || 14, 14);
    var h = "", i, cols = (baseCols && baseCols.length ? baseCols : getPalette()).concat(["#ffffff", "#fde047", "#f472b6"]);
    for (i = 0; i < (n || 36); i++) {
      h += '<i class="lx-cf" style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';--x:' + Math.round(Math.random() * 100 - 50) + 'px;--t:' + (2.5 + Math.random() * 2.1).toFixed(2) + 's;--d:' + (Math.random() * 2.4).toFixed(2) + 's"></i>';
    }
    return h;
  }
  function resChampAvatarHTML(pl, idx, isMe) {
    if (!pl) return "";
    return '<div class="lx-res-av" style="--ac:' + esc(pl.color || "#fbbf24") + '">' +
      api.avatarHTML(pl.name, idx || 0, !!isMe, !!pl.bot, pl.avatar || "") +
      '<span class="lx-res-av-crn" aria-hidden="true">👑</span></div>';
  }
  function podiumHTML(ranked, subFn) {
    if (!ranked || !ranked.length) return "";
    var top3 = ranked.slice(0, 3);
    var slots = top3.length === 2
      ? [{ r: 1, rk: "1ST", p: top3[0], m: "🥇", cls: "p1" }, { r: 2, rk: "2ND", p: top3[1], m: "🥈", cls: "p2" }]
      : (top3.length >= 3
        ? [{ r: 2, rk: "2ND", p: top3[1], m: "🥈", cls: "p2" }, { r: 1, rk: "1ST", p: top3[0], m: "🥇", cls: "p1" }, { r: 3, rk: "3RD", p: top3[2], m: "🥉", cls: "p3" }]
        : [{ r: 1, rk: "1ST", p: top3[0], m: "🥇", cls: "p1" }]);
    var cols = getPalette().concat(["#ffffff", "#fde047"]);
    var cannons = '<div class="lx-cannons" aria-hidden="true">';
    var cCount = ecoNow() ? 8 : 20;
    for (var ci = 0; ci < cCount; ci++) {
      var side = ci % 2 ? "r" : "l";
      var dx = (side === "l" ? 1 : -1) * (40 + Math.round(Math.random() * 115));
      var dy = -(75 + Math.round(Math.random() * 115));
      var rot = Math.round(Math.random() * 540 - 270);
      cannons += '<i class="lx-cn lx-cn-' + side + '" style="background:' + cols[ci % cols.length] + ';--cx:' + dx + 'px;--cy:' + dy + 'px;--cr:' + rot + 'deg;--cd:' + (ci * 0.045).toFixed(2) + 's"></i>';
    }
    cannons += '</div>';
    var steps = slots.map(function (sl) {
      return '<div class="lx-pod-col ' + sl.cls + '" style="--pc:' + sl.p.color + ';--pcd:' + shade(sl.p.color, -0.42) + '">' +
        '<div class="lx-pod-tok">' + (sl.r === 1 ? '<span class="lx-pod-crn" aria-hidden="true">👑</span>' : '') +
        '<canvas class="lx-pod-cv" data-col="' + esc(sl.p.color) + '" data-pc="' + esc(sl.p.piece || "") + '" width="96" height="96"></canvas></div>' +
        '<div class="lx-pod-nm">' + esc(sl.p.name) + '</div>' +
        '<div class="lx-pod-step"><span class="lx-pod-rk">' + sl.rk + '</span><span class="lx-pod-m">' + sl.m + '</span><span class="lx-pod-sub">' + esc(subFn(sl.p)) + '</span></div></div>';
    }).join("");
    var fourth = ranked[3]
      ? '<div class="lx-pod-4" style="--pc:' + ranked[3].color + '"><span class="lx-pod-4rk">4TH</span><i style="background:' + ranked[3].color + '"></i><b style="flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(ranked[3].name) + '</b><span class="lx-pod-4sub">' + esc(subFn(ranked[3])) + '</span></div>'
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
  function syncAutoBtn(el, localOnly, forcePilot) {
    if (!el) return;
    var m = (!localOnly && forcePilot) ? "pilot" : autoModeNow(localOnly), o = autoPillMeta(m, localOnly);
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
    [["gold", "pc_gold"], ["shield", "pc_shield"], ["nudge", "pc_nudge"], ["flute", "pc_flute"], ["trap", "pc_trap"]].forEach(function (pair) {
      try { var im = new Image(); im.src = "assets/" + pair[1] + ".png"; PC_IMG[pair[0]] = im; } catch (e) { }
    });
  })();
  /* new power card earned -> that card flies into the tray (CSS .lx-cget), surviving immediate turn-end HUD redraws */
  function cardGainFx(ft, c) {
    if (!ft) return;
    c = c || {};
    var prev = ft._cn, now = { gold: c.gold | 0, shield: c.shield | 0, nudge: c.nudge | 0, flute: c.flute | 0, trap: c.trap | 0 }, tNow = Date.now();
    ft._cn = now;
    if (!prev) return;
    ft._cg = ft._cg || {};
    ["gold", "shield", "nudge", "flute", "trap"].forEach(function (k) {
      var gained = now[k] > prev[k];
      if (gained) ft._cg[k] = tNow + 880;
      var rem = (ft._cg[k] || 0) - tNow;
      var b = ft.querySelector('.lx-pcd[data-k="' + k + '"]');
      if (!b) return;
      if (gained) {
        b.style.animationDelay = "";
        b.classList.remove("lx-cget"); void b.offsetWidth; b.classList.add("lx-cget");
        clearTimeout(b._cgt);
        b._cgt = setTimeout(function () { if (b) { b.classList.remove("lx-cget"); b.style.animationDelay = ""; } }, 880);
      } else if (rem > 80 && !b.classList.contains("lx-cget")) {
        /* HUD redraw replaced the button mid-flight: resume the pop-in where it left off instead of replaying it from frame 0 */
        b.style.animationDelay = "-" + Math.max(0, 880 - rem) + "ms";
        b.classList.add("lx-cget");
        clearTimeout(b._cgt);
        b._cgt = setTimeout(function () { if (b) { b.classList.remove("lx-cget"); b.style.animationDelay = ""; } }, rem);
      }
      if (ft._cc && ft._cc[k]) {
        var crem = ft._cc[k] - tNow;
        if (crem > 40 && !b.classList.contains("lx-ccast")) {
          b.style.animationDelay = "-" + Math.max(0, 450 - crem) + "ms";
          b.classList.add("lx-ccast");
          clearTimeout(b._cct);
          b._cct = setTimeout(function () { if (b) { b.classList.add("lx-casted"); b.classList.remove("lx-ccast"); b.style.animationDelay = ""; } }, crem);
        } else if (crem <= 40 && b.classList.contains("on")) {
          b.classList.add("lx-casted");
        } else if (!b.classList.contains("on")) {
          delete ft._cc[k];
        }
      }
    });
  }
  /* Seamless card-tray handoff, micro-shake & dice-well pulse helpers */
  function cardCastDomFx(hostEl, footId, k) {
    if (!hostEl || !cinematicFxOn() || ecoNow()) return;
    try {
      var ft = hostEl.querySelector("#" + footId);
      if (ft) { ft._cc = ft._cc || {}; ft._cc[k] = Date.now() + 450; }
      var b = (ft || hostEl).querySelector('.lx-pcd[data-k="' + k + '"]');
      if (!b) return;
      b.style.animationDelay = ""; b.classList.remove("lx-ccast", "lx-casted", "lx-cget"); void b.offsetWidth; b.classList.add("lx-ccast");
      clearTimeout(b._cct);
      b._cct = setTimeout(function () {
        if (!b) return;
        b.classList.add("lx-casted");
        b.classList.remove("lx-ccast");
      }, 450);
    } catch (e) { }
  }
  function microShakeEl(el) {
    if (!el || !cinematicFxOn() || ecoNow() || P.boardShake === false) return;
    clearTimeout(el._msInit);
    el._msInit = setTimeout(function () {
      if (!el || !el.isConnected) return;
      try {
        el.classList.remove("lx-enter", "shake", "sl-shake", "lx-mshake");
        if (el.style && el.style.animationDelay) el.style.animationDelay = "";
        void el.offsetWidth; el.classList.add("lx-mshake");
        clearTimeout(el._mst);
        el._mst = setTimeout(function () { if (el) el.classList.remove("lx-mshake"); }, 190);
      } catch (e) { }
    }, 0);
  }
  function pulseDiceWellEl(el) {
    if (!el || !cinematicFxOn() || el.classList.contains("rolling")) return;
    clearTimeout(el._dwInit);
    el._dwInit = setTimeout(function () {
      if (!el || !el.isConnected || el.classList.contains("rolling")) return;
      try {
        el.classList.remove("lx-dw-hit"); void el.offsetWidth; el.classList.add("lx-dw-hit");
        clearTimeout(el._dwt);
        el._dwt = setTimeout(function () { if (el) el.classList.remove("lx-dw-hit"); }, 440);
      } catch (e) { }
    }, 0);
  }
  /* Draw full-frame painted power card (no corner cutout) with crisp title inside the bottom nameplate */
  function drawPaintedPowerCard(c, kind, x, y, w, h) {
    var k = kind || "gold", rC = w * 0.14;
    var spC = api.getPowerCardSprite ? api.getPowerCardSprite(k) : null;
    var col = k === "gold" ? "#fbbf24" : (k === "nudge" ? "#c084fc" : (k === "flute" ? "#10b981" : (k === "trap" ? "#d97706" : "#38bdf8")));
    var txtCol = k === "gold" ? "#fef08a" : (k === "nudge" ? "#f5d0fe" : (k === "flute" ? "#a7f3d0" : (k === "trap" ? "#fde68a" : "#e0f2fe")));
    var title = k === "gold" ? "LUCKY 6" : (k === "nudge" ? "±1 NUDGE" : (k === "flute" ? "FLUTE" : (k === "trap" ? "MUD TRAP" : "SHIELD")));
    if (spC) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
      c.drawImage(spC, x, y, w, h);
    } else {
      rr(c, x, y, w, h, rC);
      c.fillStyle = col; c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = Math.max(1.5, w * 0.04); c.stroke();
      var im0 = PC_IMG[k];
      if (im0 && im0.complete && im0.naturalWidth > 0) c.drawImage(im0, x + w * 0.2, y + h * 0.22, w * 0.6, w * 0.6);
      else {
        c.save(); c.font = Math.round(w * 0.48) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(k === "flute" ? "🪈" : (k === "trap" ? "🟤" : "🎴"), x + w * 0.5, y + h * 0.44);
        c.restore();
      }
      c.save();
      c.fillStyle = "rgba(10, 14, 28, 0.86)";
      rr(c, x + w * 0.1, y + h * 0.76, w * 0.8, h * 0.14, h * 0.05);
      c.fill();
      c.restore();
    }
    /* Paint crisp title centered inside the dark bottom nameplate (center: 50% X, 83.2% Y) */
    c.save();
    c.shadowBlur = 0; c.shadowColor = "transparent";
    var fsz = Math.max(6, Math.round(w * (title.length > 7 ? 0.125 : 0.14)));
    c.font = "900 " + fsz + "px sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = "rgba(0,0,0,0.72)";
    c.fillText(title, x + w * 0.5, y + h * 0.838 + 0.8, w * 0.72);
    c.fillStyle = txtCol;
    c.fillText(title, x + w * 0.5, y + h * 0.832, w * 0.72);
    c.restore();
  }
  /* Dramatic power-card activation spell FX (v5.10.4: full-bounds spotlight, pause-safe timeline, multi-cast list, lite bot mode, 3D flip + sheen & synced target bursts) */
  function drawCardCastFx(c, cast, now, W, H, sp, paused, allowDim) {
    if (!cast || !c || !W || !H) return false;
    if (paused) {
      if (cast._pLast) cast.t0 += (now - cast._pLast);
      cast._pLast = now;
    } else if (cast._pLast) {
      cast.t0 += (now - cast._pLast);
      cast._pLast = 0;
    }
    var csp = Math.min(sp || 1, 1.35);
    var u = Math.max(0, (now - cast.t0) * csp / cast.dur);
    if (u >= 1) return false;
    var k = cast.kind || "gold", lite = !!cast.lite;
    var bx = (cast.bounds && cast.bounds.x != null) ? cast.bounds.x : 0;
    var by = (cast.bounds && cast.bounds.y != null) ? cast.bounds.y : 0;
    var bw = (cast.bounds && cast.bounds.w != null) ? cast.bounds.w : W;
    var bh = (cast.bounds && cast.bounds.h != null) ? cast.bounds.h : H;
    var cx = cast.cx != null ? cast.cx : W * 0.5, cy = cast.cy != null ? cast.cy : H * 0.5;
    var col = k === "gold" ? "#fbbf24" : (k === "nudge" ? "#c084fc" : (k === "flute" ? "#10b981" : (k === "trap" ? "#d97706" : "#38bdf8")));
    var hi  = k === "gold" ? "#fef08a" : (k === "nudge" ? "#f5d0fe" : (k === "flute" ? "#a7f3d0" : (k === "trap" ? "#fde68a" : "#e0f2fe")));
    var dk  = k === "gold" ? "#451a03" : (k === "nudge" ? "#2e1065" : (k === "flute" ? "#064e3b" : (k === "trap" ? "#451a03" : "#082f49")));
    var rgb = k === "gold" ? "251,191,36" : (k === "nudge" ? "192,132,252" : (k === "flute" ? "16,185,129" : (k === "trap" ? "217,119,6" : "56,189,248")));
    var base = Math.min(W, H), eco = ecoNow(), i;

    /* Trigger impact micro-shake + camera punch + burst once when card locks at center (never while paused) */
    if (!paused && u >= 0.25 && !cast.impacted) {
      cast.impacted = true;
      if (typeof cast.onImpact === "function") { try { cast.onImpact(); } catch (e) { } }
    }
    if (eco && !paused && u >= 0.32 && !cast.arrived && cast.targets && cast.targets.length) {
      cast.arrived = true;
      if (typeof cast.onArrive === "function") { try { cast.onArrive(cast.targets); } catch (e) { } }
    }

    c.save();
    /* 1. Brief spotlight vignette dim across full canvas bounds (human casts only, deduplicated when multi-casting) */
    if (!lite && allowDim !== false && u < 0.84) {
      var dimU = u < 0.14 ? (u / 0.14) : (u < 0.58 ? 1 : (0.84 - u) / 0.26);
      var dimA = Math.max(0, Math.min(1, dimU)) * (eco ? 0.22 : 0.44);
      if (eco) {
        c.fillStyle = "rgba(5,10,24," + dimA.toFixed(3) + ")";
        c.fillRect(bx, by, bw, bh);
      } else {
        var sg = c.createRadialGradient(cx, cy, base * 0.08, cx, cy, Math.max(bw, bh) * 0.72);
        sg.addColorStop(0, "rgba(5,10,24," + (dimA * 0.45).toFixed(3) + ")");
        sg.addColorStop(0.5, "rgba(5,10,24," + (dimA * 0.85).toFixed(3) + ")");
        sg.addColorStop(1, "rgba(5,10,24," + (dimA * 1.15).toFixed(3) + ")");
        c.fillStyle = sg;
        c.fillRect(bx, by, bw, bh);
      }
    }

    /* 2. Radial screen-tinted spell wash */
    var washA = Math.sin(u * Math.PI) * (lite ? 0.12 : (eco ? 0.16 : 0.3));
    var wg = c.createRadialGradient(cx, cy, base * 0.04, cx, cy, base * 0.62);
    wg.addColorStop(0, "rgba(" + rgb + "," + (washA * 1.2).toFixed(3) + ")");
    wg.addColorStop(0.55, "rgba(" + rgb + "," + (washA * 0.45).toFixed(3) + ")");
    wg.addColorStop(1, "rgba(" + rgb + ",0)");
    c.fillStyle = wg;
    c.fillRect(bx, by, bw, bh);

    /* 3. Per-card signature energy FX (begins as card locks at center around u=0.22) */
    if (u > 0.18) {
      var bu = Math.min(1, (u - 0.18) / 0.82), ba = bu > 0.68 ? (1 - bu) / 0.32 : Math.min(1, bu / 0.18);
      var easeB = 1 - Math.pow(1 - bu, 3);
      var scL = lite ? 0.74 : 1;
      /* Double shockwave rings */
      c.save();
      c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = base * 0.04;
      c.globalAlpha = ba * (lite ? 0.68 : 0.88); c.lineWidth = Math.max(2, base * 0.016 * (1 - bu * 0.6));
      c.beginPath(); c.arc(cx, cy, base * (0.06 + 0.45 * easeB) * scL, 0, TAU); c.stroke();
      c.strokeStyle = hi; c.globalAlpha = ba * (lite ? 0.48 : 0.65); c.lineWidth = Math.max(1.4, base * 0.008 * (1 - bu * 0.5));
      c.beginPath(); c.arc(cx, cy, base * (0.04 + 0.32 * easeB) * scL, 0, TAU); c.stroke();
      c.restore();

      if (k === "shield") {
        /* Expanding cyan hexagonal barrier dome */
        var hr = base * (0.14 + 0.25 * easeB) * scL;
        c.save(); c.translate(cx, cy); c.rotate(bu * 0.35); c.globalAlpha = ba * (lite ? 0.62 : 0.82);
        c.strokeStyle = "#7dd3fc"; c.fillStyle = "rgba(56,189,248," + (ba * 0.18).toFixed(3) + ")";
        c.lineWidth = Math.max(2, base * 0.011); c.shadowColor = "#38bdf8"; c.shadowBlur = base * 0.045;
        c.beginPath();
        for (i = 0; i < 6; i++) {
          var ha = i * TAU / 6 - Math.PI / 6;
          if (i) c.lineTo(Math.cos(ha) * hr, Math.sin(ha) * hr); else c.moveTo(Math.cos(ha) * hr, Math.sin(ha) * hr);
        }
        c.closePath(); c.fill(); c.stroke();
        c.globalAlpha = ba * 0.58; c.lineWidth = Math.max(1.2, base * 0.005);
        c.beginPath();
        for (i = 0; i < 6; i++) {
          var ha2 = i * TAU / 6 - Math.PI / 6;
          if (i) c.lineTo(Math.cos(ha2) * hr * 0.64, Math.sin(ha2) * hr * 0.64); else c.moveTo(Math.cos(ha2) * hr * 0.64, Math.sin(ha2) * hr * 0.64);
        }
        c.closePath(); c.stroke();
        c.restore();
      } else if (k === "gold") {
        /* Rotating golden sunburst rays */
        c.save(); c.translate(cx, cy); c.rotate(bu * 1.15); c.globalAlpha = ba * (lite ? 0.48 : 0.68);
        c.fillStyle = "#fde047"; c.shadowColor = "#f59e0b"; c.shadowBlur = base * 0.04;
        var rays = (eco || lite) ? 8 : 12, rLen = base * (0.18 + 0.25 * easeB) * scL;
        for (i = 0; i < rays; i++) {
          c.rotate(TAU / rays);
          c.beginPath(); c.moveTo(0, 0); c.lineTo(base * 0.017, -rLen); c.lineTo(-base * 0.017, -rLen); c.closePath(); c.fill();
        }
        c.restore();
      } else if (k === "flute") {
        /* Emerald swirling harmonic melody rings & orbiting note motes */
        c.save(); c.translate(cx, cy); c.rotate(bu * 2.4); c.globalAlpha = ba * (lite ? 0.66 : 0.88);
        c.strokeStyle = "#34d399"; c.shadowColor = "#10b981"; c.shadowBlur = base * 0.045;
        c.lineCap = "round"; c.lineWidth = Math.max(2.2, base * 0.013);
        var fr = base * (0.11 + 0.24 * easeB) * scL;
        for (i = 0; i < 3; i++) {
          var fa = i * TAU / 3;
          c.beginPath(); c.arc(0, 0, fr, fa, fa + 1.45); c.stroke();
        }
        c.strokeStyle = "#a7f3d0"; c.lineWidth = Math.max(1.4, base * 0.008);
        for (i = 0; i < 3; i++) {
          var fa2 = i * TAU / 3 + 0.6;
          c.beginPath(); c.arc(0, 0, fr * 0.64, fa2, fa2 + 1.15); c.stroke();
        }
        c.fillStyle = "#fde047";
        for (i = 0; i < 4; i++) {
          var na = i * TAU / 4 + bu * 1.6;
          c.beginPath(); c.arc(Math.cos(na) * fr * 0.85, Math.sin(na) * fr * 0.85, Math.max(2.2, base * 0.011), 0, TAU); c.fill();
        }
        c.restore();
      } else if (k === "trap") {
        /* Amber-gold snare burst ring with spiky mud-splash rays */
        c.save(); c.translate(cx, cy); c.rotate(bu * 0.9); c.globalAlpha = ba * (lite ? 0.66 : 0.88);
        c.strokeStyle = "#f59e0b"; c.fillStyle = "rgba(217,119,6," + (ba * 0.22).toFixed(3) + ")";
        c.lineWidth = Math.max(2.2, base * 0.013); c.shadowColor = "#d97706"; c.shadowBlur = base * 0.04;
        var trR = base * (0.12 + 0.24 * easeB) * scL;
        c.beginPath();
        for (i = 0; i < 16; i++) {
          var ta = i * TAU / 16, rS = i % 2 ? trR * 0.72 : trR;
          if (i) c.lineTo(Math.cos(ta) * rS, Math.sin(ta) * rS); else c.moveTo(Math.cos(ta) * rS, Math.sin(ta) * rS);
        }
        c.closePath(); c.fill(); c.stroke();
        c.restore();
      } else {
        /* Violet-magenta spinning warp vortex arcs */
        c.save(); c.translate(cx, cy); c.rotate(-bu * 3.2); c.globalAlpha = ba * (lite ? 0.66 : 0.88);
        c.strokeStyle = "#e879f9"; c.shadowColor = "#a855f7"; c.shadowBlur = base * 0.045;
        c.lineCap = "round"; c.lineWidth = Math.max(2.2, base * 0.013);
        var vr = base * (0.1 + 0.23 * easeB) * scL;
        for (i = 0; i < 3; i++) {
          var va = i * TAU / 3;
          c.beginPath(); c.arc(0, 0, vr, va, va + 1.35); c.stroke();
        }
        c.strokeStyle = "#f5d0fe"; c.lineWidth = Math.max(1.4, base * 0.008);
        for (i = 0; i < 3; i++) {
          var va2 = i * TAU / 3 + 0.5;
          c.beginPath(); c.arc(0, 0, vr * 0.62, va2, va2 + 1.1); c.stroke();
        }
        c.restore();
      }

      /* Energy tether beams streaming from center burst -> targets + synchronized arrival burst (skipped in Eco FX so no phantom delayed burst pops without a beam) */
      if (!eco && cast.targets && cast.targets.length) {
        var tbU = Math.min(1, bu * 1.45);
        if (!paused && tbU >= 0.98 && !cast.arrived) {
          cast.arrived = true;
          if (typeof cast.onArrive === "function") { try { cast.onArrive(cast.targets); } catch (e) { } }
        }
        var tbA = bu > 0.68 ? (1 - bu) / 0.32 : 1;
        c.save(); c.strokeStyle = hi; c.shadowColor = col; c.shadowBlur = base * 0.032;
        c.lineCap = "round"; c.lineWidth = Math.max(2, base * 0.01 * tbA); c.globalAlpha = tbA * (lite ? 0.62 : 0.84);
        for (i = 0; i < cast.targets.length; i++) {
          var tg = cast.targets[i];
          var px = cx + (tg.x - cx) * tbU, py = cy + (tg.y - cy) * tbU;
          var mx = (cx + tg.x) * 0.5 + (i % 2 ? 1 : -1) * base * 0.06, my = (cy + tg.y) * 0.5 - base * 0.05;
          c.beginPath(); c.moveTo(cx, cy); c.quadraticCurveTo(mx, my, px, py); c.stroke();
          c.fillStyle = "#ffffff"; c.beginPath(); c.arc(px, py, Math.max(2.6, base * 0.015 * tbA), 0, TAU); c.fill();
          if (bu > 0.66) {
            var au = Math.min(1, (bu - 0.66) / 0.34), aEase = 1 - Math.pow(1 - au, 2);
            c.save(); c.globalAlpha = (1 - au) * 0.9; c.strokeStyle = hi; c.lineWidth = Math.max(1.8, base * 0.011 * (1 - au * 0.5));
            c.beginPath(); c.arc(tg.x, tg.y, base * (0.025 + 0.085 * aEase), 0, TAU); c.stroke();
            c.restore();
          }
        }
        c.restore();
      }
    }

    /* 4. Launching painted collectible card: exact-button arc + 3D horizontal spin + longer hold & sheen swipe */
    if (u < 0.84) {
      var cu = u / 0.84, fly = Math.min(1, cu / 0.3), eFly = 1 - Math.pow(1 - fly, 3);
      var sx0 = cast.sx != null ? cast.sx : cx, sy0 = cast.sy != null ? cast.sy : cy;
      var px0 = sx0 + (cx - sx0) * eFly;
      var py0 = sy0 + (cy - sy0) * eFly - Math.sin(fly * Math.PI) * base * 0.1;
      var popSc = (cu < 0.3 ? (0.42 + 0.8 * eFly) : (cu < 0.72 ? 1.22 + Math.sin(((cu - 0.3) / 0.42) * Math.PI) * 0.11 : 1.22 + ((cu - 0.72) / 0.28) * 0.42)) * (lite ? 0.76 : 1);
      var cardA = cu > 0.72 ? Math.max(0, 1 - (cu - 0.72) / 0.28) : 1;
      var rot = (1 - eFly) * (sx0 < cx ? -0.34 : 0.34);
      var flipCos = eco ? 1 : Math.cos(eFly * TAU);
      var flipSx = Math.abs(flipCos) < 0.06 ? (flipCos < 0 ? -0.06 : 0.06) : flipCos;
      var showBack = !eco && flipCos < 0;
      var cwC = base * 0.168 * popSc, chC = cwC * 1.34, rC = cwC * 0.16;

      c.save(); c.translate(px0, py0); c.rotate(rot); c.scale(flipSx, 1); c.globalAlpha = cardA;
      c.shadowColor = col; c.shadowBlur = base * 0.055;
      if (showBack) {
        /* Ornate metallic card back during mid-air 3D flip */
        var bgr = c.createLinearGradient(-cwC / 2, -chC / 2, cwC / 2, chC / 2);
        bgr.addColorStop(0, col); bgr.addColorStop(0.5, dk); bgr.addColorStop(1, col);
        rr(c, -cwC / 2, -chC / 2, cwC, chC, rC);
        c.fillStyle = bgr; c.fill();
        c.lineWidth = Math.max(1.8, cwC * 0.055); c.strokeStyle = hi; c.stroke();
        c.shadowBlur = 0;
        rr(c, -cwC * 0.38, -chC * 0.4, cwC * 0.76, chC * 0.8, rC * 0.65);
        c.lineWidth = Math.max(1, cwC * 0.025); c.strokeStyle = "rgba(255,255,255,0.55)"; c.stroke();
        c.fillStyle = hi;
        c.beginPath(); c.moveTo(0, -chC * 0.18); c.lineTo(cwC * 0.16, 0); c.lineTo(0, chC * 0.18); c.lineTo(-cwC * 0.16, 0); c.closePath(); c.fill();
      } else {
        drawPaintedPowerCard(c, k, -cwC / 2, -chC / 2, cwC, chC);
        /* Fast diagonal specular sheen swipe right after locking face-up */
        if (!eco && cu >= 0.3 && cu <= 0.68) {
          var su = (cu - 0.3) / 0.38;
          c.save(); c.shadowBlur = 0; rr(c, -cwC / 2, -chC / 2, cwC, chC, rC); c.clip();
          var shX = -cwC * 1.1 + su * cwC * 2.2;
          var shg = c.createLinearGradient(shX - cwC * 0.35, -chC / 2, shX + cwC * 0.35, chC / 2);
          shg.addColorStop(0, "rgba(255,255,255,0)");
          shg.addColorStop(0.5, "rgba(255,255,255,0.78)");
          shg.addColorStop(1, "rgba(255,255,255,0)");
          c.fillStyle = shg; c.fillRect(-cwC / 2, -chC / 2, cwC, chC);
          c.restore();
        }
      }
      c.restore();
    }

    c.restore();
    return true;
  }
  function drawCardCastList(c, list, now, W, H, sp, paused) {
    if (!list || !list.length) return;
    var lastHuman = -1, i;
    for (i = list.length - 1; i >= 0; i--) if (!list[i].lite) { lastHuman = i; break; }
    for (i = 0; i < list.length; i++) {
      if (!drawCardCastFx(c, list[i], now, W, H, sp, paused, i === lastHuman)) {
        list.splice(i, 1);
        if (i < lastHuman) lastHuman--;
        i--;
      }
    }
  }
  function seatPilotBtnHTML(ns, idx, on) {
    return '<button type="button" class="lx-pbtn' + (on ? " on" : "") + '" data-' + ns + '="seatpilot" data-k="' + idx + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + (on ? "Tap to take back manual control" : "Toggle Pilot AI for this player") + '">' +
      (on ? '<i class="lx-pdot"></i>Pilot' : uiIco("pc_pilot", "🤖") + 'Pilot') + '</button>';
  }
  var agShowcaseFast = false;
  function effSpeed() { return agShowcaseFast ? 2 : (api && api.speed ? api.speed() : P.speed); }
  function quickToolsHTML(ns) {
    var spNow = effSpeed(), fsOnNow = !!(root && root.classList.contains("as-fs"));
    var qIco = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    var fsSvg = fsOnNow
      ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>'
      : '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
    return '<div class="lx-qtools">' +
      '<button type="button" class="lx-qbtn' + (P.mute ? " muted" : "") + '" data-' + ns + '="qmute" title="' + (P.mute ? "Unmute sound" : "Mute sound") + '" aria-label="Toggle sound">' + (P.mute ? uiIco("pc_sound_off", "🔇") : uiIco("pc_sound_on", "🔊")) + '</button>' +
      '<button type="button" class="lx-qbtn" data-' + ns + '="qspeed" title="Cycle game speed">' + spNow + '×</button>' +
      '<button type="button" class="lx-qbtn" data-' + ns + '="rules" title="How to Play" aria-label="Rules">' + qIco + '</button>' +
      '<button type="button" class="lx-qbtn as-fsbtn' + (fsOnNow ? " on" : "") + '" data-as="fs" title="' + (fsOnNow ? "Exit full screen" : "Full screen") + '" aria-label="Toggle full screen">' + fsSvg + '</button>' +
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
    var warnT = 0, expT = 0, activeKey = "", activeIdx = -1, lastRun = false, lastCard = null;
    var remMs = TURN_MS, segStart = 0, suspended = false;
    function clearTimers() { clearTimeout(warnT); clearTimeout(expT); warnT = 0; expT = 0; }
    function clearCard(cd) {
      if (!cd) return;
      cd.classList.remove("lx-twarn", "lx-has-tbar");
      var b = cd.querySelector(".lx-tbar i");
      if (b) { b.classList.remove("lx-trun"); b.style.animationPlayState = ""; }
    }
    function stop() {
      clearTimers(); activeKey = ""; activeIdx = -1; lastRun = false; suspended = false; remMs = TURN_MS; segStart = 0;
      clearCard(lastCard); lastCard = null;
    }
    function scheduleSeg(idx, k, msLeft) {
      clearTimers();
      if (!lastRun || activeKey !== k) return;
      segStart = Date.now();
      remMs = Math.max(250, msLeft);
      if (remMs > 3500) {
        warnT = setTimeout(function () {
          if (!lastRun || activeKey !== k || suspended) return;
          if (opts.isPaused && opts.isPaused()) { suspend(); return; }
          if (lastCard) lastCard.classList.add("lx-twarn");
          if (opts.onWarn) opts.onWarn(idx);
        }, remMs - 3500);
      } else if (lastCard && !lastCard.classList.contains("lx-twarn")) {
        lastCard.classList.add("lx-twarn");
      }
      expT = setTimeout(function () {
        if (!lastRun || activeKey !== k || suspended) return;
        if (opts.isPaused && opts.isPaused()) { suspend(); return; }
        var fn = opts.onExpire;
        stop();
        if (fn) fn(idx);
      }, remMs);
    }
    function suspend() {
      if (!lastRun || suspended) return;
      suspended = true;
      if (segStart) remMs = Math.max(300, remMs - (Date.now() - segStart));
      clearTimers();
      var bar = lastCard && lastCard.querySelector(".lx-tbar i");
      if (bar) bar.style.animationPlayState = "paused";
    }
    function resumeIfReady() {
      if (!lastRun || !activeKey) return;
      if (opts.isPaused && opts.isPaused()) { suspend(); return; }
      if (!suspended) return;
      suspended = false;
      var bar = lastCard && lastCard.querySelector(".lx-tbar i");
      if (bar) bar.style.animationPlayState = "running";
      scheduleSeg(activeIdx, activeKey, remMs);
    }
    return {
      stop: stop,
      sync: function (idx, key, runReal) {
        if (idx < 0 || !key) { stop(); return; }
        var cd = opts.getCard(idx);
        if (!cd) { stop(); return; }
        if (activeKey === key && lastRun === !!runReal && lastCard === cd) {
          resumeIfReady();
          return;
        }
        stop();
        activeKey = key; activeIdx = idx; lastRun = !!runReal; lastCard = cd; remMs = TURN_MS;
        if (!runReal) return;
        cd.classList.add("lx-has-tbar");
        var bar = cd.querySelector(".lx-tbar i");
        if (bar) {
          bar.classList.remove("lx-trun");
          bar.style.animationPlayState = "";
          void bar.offsetWidth;
          bar.style.setProperty("--td", TURN_MS + "ms");
          bar.classList.add("lx-trun");
        }
        if (opts.isPaused && opts.isPaused()) {
          suspend();
          return;
        }
        scheduleSeg(idx, key, TURN_MS);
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
  var HAP = { tap: [8], select: [10], hop: [5], miss: [12, 24, 12], safe: [14, 30, 14], deploy: [16, 24, 36], turn: [18], roll: [10, 25, 10, 25, 16], six: [30, 30, 60], capture: [90, 40, 140, 40, 220], home: [40, 40, 70, 40, 120], win: [40, 40, 80, 40, 160, 60, 260], card: [12, 20, 24], gold: [20, 30, 20, 30, 50], shield: [24, 40, 24], nudge: [14, 24, 18], nudge_hit: [16, 20, 28], block: [35, 25, 60], refund: [8], levelup: [30, 40, 30, 40, 30, 40, 160], error: [40, 30, 40] };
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
      [["L", MUS_LUDO_IDS], ["S", MUS_SNAKE_IDS]].forEach(function (g) {   /* per-game music / sound pack (old single choice is carried over once) */
        var v = s["track" + g[0]];
        if (v === undefined) v = (s.track && s.track !== "auto" && g[1].indexOf(s.track) >= 0) ? s.track : "auto";
        if (has(MUS_TRACKS, v)) p["track" + g[0]] = v;
        var sv = s["sfx" + g[0]]; if (sv === "auto" || has(SFX_PACKS, sv)) p["sfx" + g[0]] = sv;
      });
      if (has(LADDER_SFX, s.ladderSfx)) p.ladderSfx = s.ladderSfx;
      if (has(SNAKE_SFX, s.snakeSfx)) p.snakeSfx = s.snakeSfx;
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
      if (typeof s.boardShake === "boolean") p.boardShake = s.boardShake;
      if (typeof s.crowdAudio === "boolean") p.crowdAudio = s.crowdAudio;
      if (typeof s.showFps === "boolean") p.showFps = s.showFps;
      if (["classic", "high", "slam", "flick"].indexOf(s.diceThrow) >= 0) p.diceThrow = s.diceThrow;
      if (s.density === "cozy" || s.density === "compact") p.density = s.density;
      if (s.callouts === "full" || s.callouts === "minimal" || s.callouts === "off") p.callouts = s.callouts;
      if (typeof s.watermark === "string") p.watermark = normWatermark(s.watermark);
      if (typeof s.wildSnakes === "boolean") p.wildSnakes = s.wildSnakes;
      if (typeof s.monsterSnakes === "boolean") p.monsterSnakes = s.monsterSnakes;
      if (typeof s.audioDyn === "boolean") p.audioDyn = s.audioDyn;
      if (s.stereo === "mono" || s.stereo === "normal" || s.stereo === "wide") p.stereo = s.stereo;
      if (typeof s.autoRotate === "boolean") p.autoRotate = s.autoRotate;
      if (typeof s.wakeLock === "boolean") p.wakeLock = s.wakeLock;
      if (typeof s.backGuard === "boolean") p.backGuard = s.backGuard;
      if (typeof s.music === "number" && s.music >= 0 && s.music <= 100) p.music = Math.round(s.music);
      if (s.autoMode === "off" || s.autoMode === "smart") { p.autoMode = s.autoMode; p.autoMove = s.autoMode !== "off"; }
      else if (s.autoMode === "pilot") { p.autoMode = "smart"; p.autoMove = true; }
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
      R + ".cp-trow{display:flex;flex-wrap:wrap;gap:4px}",
      R + ".cp-tbtn{padding:4px 8px;border-radius:999px;border:1.2px solid var(--ag-bd);background:var(--ag-bg);color:var(--ag-t2);font-size:10px;font-weight:800;transition:transform .12s,border-color .16s,background .16s}",
      R + ".cp-tbtn:active{transform:scale(.93)}",
      R + ".cp-tbtn.on{border-color:var(--ag-onb);background:var(--ag-on);color:var(--ag-actx)}",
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
    if (arguments.length >= 10 && arguments[9] !== false) {
      h += trailPickerInnerHTML(ns, arguments[9] || "");
    }
    h += '</div>';
    return h;
  }
  var SEAT_TRAILS = [["", "✨ Studio"], ["spark", "⚡ Sparks"], ["fire", "🔥 Blaze"], ["star", "⭐ Star"], ["rainbow", "🌈 Prism"], ["bubbles", "🫧 Bubbles"], ["hearts", "💖 Love"], ["magic", "🪄 Magic"], ["leaves", "🍃 Leaves"], ["snow", "❄️ Snow"], ["embers", "☄️ Embers"], ["none", "Clean"]];
  function trailPickerInnerHTML(ns, curTrail) {
    cpCss();
    var lbl = "Studio Default", i;
    for (i = 0; i < SEAT_TRAILS.length; i++) if (SEAT_TRAILS[i][0] === curTrail) { lbl = SEAT_TRAILS[i][1]; break; }
    return '<div class="cp-psec"><div class="cp-head" style="margin-bottom:6px"><span>☄️ Hop Trail · <b>' + esc(lbl) + '</b></span></div>' +
      '<div class="cp-trow">' + SEAT_TRAILS.map(function (tr) {
        return '<button type="button" class="cp-tbtn' + ((curTrail || "") === tr[0] ? " on" : "") + '" data-' + ns + '="trail" data-k="' + tr[0] + '">' + tr[1] + '</button>';
      }).join("") + '</div></div>';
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
  function drawToken(ctx, x, y, r, color, shape, style, lift, xform) {
    if (!ctx) return;
    r = r > 0 ? r : 12; color = color || "#38bdf8"; lift = lift || 0;
    if (!has(PIECES, shape)) shape = P.piece;
    var modern = (style === "classic" || style === "modern" ? style : P.style) === "modern";
    var dk = shade(color, -0.5), md = shade(color, -0.08), lt = shade(color, 0.5), g, i, a;
    var xa = (xform && xform.a != null) ? Math.max(0, Math.min(1, xform.a)) : 1;

    ctx.save();
    // grounded shadow (stays flat on the board even when piece spins, tilts, or stretches)
    var shAlpha = Math.max(0.1, (modern ? 0.32 : 0.38) - lift / (r * 5)) * xa;
    var shScale = Math.max(0.42, 0.74 - lift / (r * 2.6 + 1) * 0.25);
    ctx.fillStyle = "rgba(0,0,0," + shAlpha.toFixed(3) + ")";
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.66, r * shScale, r * 0.23, 0, 0, TAU); ctx.fill();

    y -= lift;
    ctx.translate(x, y);
    if (xform) {
      if (xa < 1) ctx.globalAlpha *= xa;
      if (xform.rot) ctx.rotate(xform.rot);
      if (xform.sq) ctx.scale(1 + xform.sq, 1 - xform.sq);
    }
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

  /* ---------- stereo studio sound & music engine (v5.11.22) ---------- */
  var AC = null, MASTER = null, MUSIC = null, SFX_REV = null, SFX_REV_GAIN = null, SFX_IR = null;
  function stereoWidth() { return P.stereo === "mono" ? 0 : (P.stereo === "normal" ? 0.68 : 1); }
  function clampPan(p) {
    var v = (+p || 0) * stereoWidth();
    return v > 0.92 ? 0.92 : (v < -0.92 ? -0.92 : v);
  }
  function panFromX(x, w) {
    if (!(w > 0)) return 0;
    var u = ((+x || 0) / w) * 2 - 1;
    if (u > 1) u = 1; else if (u < -1) u = -1;
    return u * 0.82;
  }
  function createPannerNode(a, pan) {
    var ep = clampPan(pan);
    if (Math.abs(ep) < 0.015) return null;
    try {
      if (a.createStereoPanner) {
        var sp = a.createStereoPanner();
        sp.pan.value = ep;
        return sp;
      }
      if (a.createPanner) {
        var pn = a.createPanner();
        pn.panningModel = "equalpower";
        pn.setPosition(ep, 0, Math.sqrt(Math.max(0.01, 1 - ep * ep)));
        return pn;
      }
    } catch (e) { }
    return null;
  }
  function getSfxIR(a) {
    if (SFX_IR && SFX_IR.sampleRate === a.sampleRate) return SFX_IR;
    var sr = a.sampleRate, len = Math.floor(sr * 0.48), buf = a.createBuffer(2, len, sr);
    var erL = Math.floor(sr * 0.011), erR = Math.floor(sr * 0.017);
    for (var ch0 = 0; ch0 < 2; ch0++) {
      var dat = buf.getChannelData(ch0), lp = 0, er = ch0 ? erR : erL;
      for (var i = 0; i < len; i++) {
        var u = i / len, env = Math.pow(1 - u, 3.4) * (i < 64 ? i / 64 : 1);
        var w = Math.random() * 2 - 1;
        lp = lp * 0.48 + w * 0.52;
        var val = lp * env * 0.42;
        if (i === er) val += 0.32;
        else if (i === er + Math.floor(sr * 0.019)) val -= 0.18;
        dat[i] = val;
      }
    }
    return (SFX_IR = buf);
  }
  function volGain() { var v = +P.volume; if (!(v >= 0)) v = 90; return 2.85 * Math.min(100, v) / 100; }
  function setVolume(v) {
    v = Math.max(0, Math.min(100, Math.round(+v) || 0));
    P.volume = v; savePrefs();
    if (MASTER && AC) { try { MASTER.gain.setTargetAtTime(volGain(), AC.currentTime, 0.02); } catch (e) { MASTER.gain.value = volGain(); } }
    return v;
  }
  function audio() {
    if (AC) return AC;
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try {
      AC = new C();
      /* Master studio bus: sub-rumble highpass -> warmth & air -> high-headroom limiter -> makeup boost */
      var LIM = AC.createDynamicsCompressor();
      LIM.threshold.value = -3.5; LIM.knee.value = 6; LIM.ratio.value = 12; LIM.attack.value = 0.002; LIM.release.value = 0.12;
      var MAKEUP = AC.createGain(); MAKEUP.gain.value = 1.18;
      var HP = AC.createBiquadFilter(); HP.type = "highpass"; HP.frequency.value = 32;
      var WARM = AC.createBiquadFilter(); WARM.type = "lowshelf"; WARM.frequency.value = 160; WARM.gain.value = 1.8;
      var AIR = AC.createBiquadFilter(); AIR.type = "highshelf"; AIR.frequency.value = 5800; AIR.gain.value = 1.6;
      HP.connect(WARM); WARM.connect(AIR); AIR.connect(LIM); LIM.connect(MAKEUP); MAKEUP.connect(AC.destination);

      MASTER = AC.createGain(); MASTER.gain.value = volGain();
      MASTER.connect(HP);

      /* Dedicated short stereo room ambience bus for SFX */
      try {
        SFX_REV = AC.createGain(); SFX_REV.gain.value = 1;
        var sConv = AC.createConvolver(); sConv.buffer = getSfxIR(AC);
        var sLP = AC.createBiquadFilter(); sLP.type = "lowpass"; sLP.frequency.value = 4400;
        SFX_REV_GAIN = AC.createGain(); SFX_REV_GAIN.gain.value = 0.22 * (0.35 + 0.65 * stereoWidth());
        SFX_REV.connect(sConv); sConv.connect(sLP); sLP.connect(SFX_REV_GAIN); SFX_REV_GAIN.connect(MASTER);
      } catch (e) { SFX_REV = null; SFX_REV_GAIN = null; }

      MUSIC = AC.createGain(); MUSIC.gain.value = 0;
      MUSIC.connect(HP);
    } catch (e) { AC = null; }
    return AC;
  }
  function syncStereoNodes() {
    if (!AC) return;
    var sw = stereoWidth(), now = AC.currentTime;
    try {
      if (SFX_REV_GAIN) SFX_REV_GAIN.gain.setTargetAtTime(0.22 * (0.35 + 0.65 * sw), now, 0.05);
      if (musDelOutL && musDelOutR) {
        var delWet = sw > 0 ? (0.28 + 0.08 * sw) : 0;
        musDelOutL.gain.setTargetAtTime(delWet, now, 0.05);
        musDelOutR.gain.setTargetAtTime(delWet, now, 0.05);
      }
      if (musDelMono) musDelMono.gain.setTargetAtTime(sw > 0 ? 0 : 0.18, now, 0.05);
      if (musDelCross) musDelCross.gain.setTargetAtTime(sw > 0 ? 0.30 : 0.22, now, 0.05);
    } catch (e) { }
  }
  function unlockAudio() {
    var a = audio();
    if (a && a.state !== "running" && a.resume) {
      try {
        var pr = a.resume();
        if (pr && pr.then) pr.then(function () { musicSync(); }).catch(function () { });
      } catch (e) { }
    }
  }
  /* background music: lush stereo WebAudio studio engine (warm EQ + stereo hall reverb + ping-pong dotted-8th delay + stereo unison pads + lookahead clock) */
  var musT = 0, musStep = 0, musNextAt = 0, musBus = null, musRevSend = null, musDelSend = null, musBusNodes = null, musIR = null, musNoise = null, stereoNoise = null, lastBarAt = 0;
  var musDelL = null, musDelR = null, musDelOutL = null, musDelOutR = null, musDelMono = null, musDelCross = null;
  var MUS_CH = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66], [164.81, 196, 246.94]];
  var musPrevUntil = 0;
  function musPrev() { return Date.now() < musPrevUntil; }
  function musicGain() { var m = +P.music || 0; if (!m && musPrev()) m = 65; return 2.35 * Math.min(100, m) / 100; }
  function gameKey() { return P.tab === "snakes" ? "S" : (P.tab === "ludo" ? "L" : ""); }
  var TRACK_BAR_MS = {
    stargaze: 4050, aurora: 4000, zen: 4050, space: 4000, oceanwaves: 3900, monsoon: 3850, temple: 3900, swamp: 3850,
    rainy: 3650, chill: 3600, velvet: 3550, sunset: 3500, sakura: 3550, bansuri: 3550, sitarglow: 3550, musicbox: 3600,
    campfire: 3450, kalimba: 3400, jazz: 3450, folk: 3400, palace: 3450, mehfil: 3450, cobra: 3450, baroque: 3350,
    marimba: 3250, tropical: 3200, jungle: 3200, bazaar: 3250, serpent: 3250, stealth: 3200,
    bhangra: 2950, neonpulse: 2950, synthwave: 3000, festival: 2950, holi: 2900, carnival: 2950, arcade: 2850, epic: 3050
  };
  var AUTO_BOARD_MOODS = {
    reef:      { L: ["oceanwaves", "marimba", "tropical"], S: ["oceanwaves", "kalimba", "tropical"], climax: "marimba" },
    pirate:    { L: ["oceanwaves", "tropical", "marimba"], S: ["oceanwaves", "jungle", "tropical"], climax: "festival" },
    raft:      { L: ["marimba", "oceanwaves", "tropical"], S: ["kalimba", "oceanwaves", "tropical"], climax: "holi" },
    ocean:     { L: ["oceanwaves", "stargaze", "aurora"],  S: ["oceanwaves", "monsoon", "stargaze"], climax: "neonpulse" },
    kingdom:   { L: ["sitarglow", "bansuri", "palace"],    S: ["bansuri", "sitarglow", "temple"],    climax: "bhangra" },
    diwali:    { L: ["bhangra", "sitarglow", "holi"],      S: ["sitarglow", "bansuri", "bhangra"],   climax: "holi" },
    gold:      { L: ["palace", "sitarglow", "mehfil"],     S: ["sitarglow", "temple", "bansuri"],    climax: "bhangra" },
    wood:      { L: ["campfire", "bansuri", "folk"],       S: ["kalimba", "campfire", "bansuri"],    climax: "festival" },
    egypt:     { L: ["bazaar", "sitarglow", "epic"],       S: ["cobra", "temple", "bazaar"],         climax: "epic" },
    desert:    { L: ["bazaar", "sunset", "sitarglow"],     S: ["cobra", "bazaar", "temple"],         climax: "epic" },
    cyber:     { L: ["neonpulse", "synthwave", "arcade"],  S: ["neonpulse", "stealth", "synthwave"], climax: "arcade" },
    disco:     { L: ["neonpulse", "festival", "synthwave"],S: ["neonpulse", "marimba", "synthwave"], climax: "festival" },
    retro:     { L: ["arcade", "neonpulse", "synthwave"],  S: ["arcade", "stealth", "neonpulse"],    climax: "neonpulse" },
    matrix:    { L: ["neonpulse", "stealth", "synthwave"], S: ["stealth", "neonpulse", "serpent"],   climax: "neonpulse" },
    sakura:    { L: ["sakura", "bansuri", "zen"],          S: ["sakura", "kalimba", "zen"],          climax: "holi" },
    jade:      { L: ["bansuri", "sakura", "sitarglow"],    S: ["bansuri", "temple", "sakura"],       climax: "bhangra" },
    galaxy:    { L: ["stargaze", "aurora", "space"],       S: ["stargaze", "aurora", "space"],       climax: "neonpulse" },
    aurora:    { L: ["aurora", "stargaze", "rainy"],       S: ["aurora", "stargaze", "monsoon"],     climax: "neonpulse" },
    cloud:     { L: ["stargaze", "sakura", "velvet"],      S: ["bansuri", "stargaze", "sakura"],     climax: "marimba" },
    glacier:   { L: ["aurora", "rainy", "stargaze"],       S: ["aurora", "monsoon", "stargaze"],     climax: "epic" },
    jungle:    { L: ["kalimba", "jungle", "marimba"],      S: ["jungle", "kalimba", "monsoon"],      climax: "bhangra" },
    autumn:    { L: ["campfire", "sunset", "folk"],        S: ["campfire", "kalimba", "sunset"],     climax: "festival" },
    grass:     { L: ["kalimba", "campfire", "marimba"],    S: ["kalimba", "bansuri", "jungle"],      climax: "holi" },
    felt:      { L: ["velvet", "jazz", "rainy"],           S: ["velvet", "kalimba", "jazz"],         climax: "festival" },
    lava:      { L: ["epic", "bhangra", "campfire"],       S: ["serpent", "epic", "stealth"],        climax: "epic" },
    steampunk: { L: ["baroque", "epic", "campfire"],       S: ["stealth", "baroque", "epic"],        climax: "epic" },
    toxic:     { L: ["stealth", "serpent", "neonpulse"],   S: ["swamp", "serpent", "stealth"],       climax: "stealth" },
    sweet:     { L: ["velvet", "marimba", "musicbox"],     S: ["kalimba", "marimba", "musicbox"],    climax: "carnival" },
    candy:     { L: ["marimba", "musicbox", "velvet"],     S: ["marimba", "kalimba", "musicbox"],    climax: "carnival" },
    marble:    { L: ["velvet", "baroque", "sakura"],       S: ["bansuri", "velvet", "sakura"],       climax: "palace" },
    classic:   { L: ["velvet", "bhangra", "marimba"],      S: ["kalimba", "bansuri", "marimba"],     climax: "festival" }
  };
  var musAutoIdx = 0, musAutoBoard = "", musAutoBars = 0, musActiveTrack = "", musSkipClimax = false;
  function autoTimeMood() {
    var hr = new Date().getHours();
    if (hr >= 5 && hr < 12) return { label: "Morning vibe", L: ["bansuri", "kalimba", "marimba"], S: ["kalimba", "bansuri", "marimba"], climax: "holi" };
    if (hr >= 12 && hr < 17) return { label: "Sunny vibe", L: ["velvet", "marimba", "bhangra"], S: ["marimba", "kalimba", "jungle"], climax: "festival" };
    if (hr >= 17 && hr < 21) return { label: "Golden hour", L: ["sunset", "sitarglow", "campfire"], S: ["sitarglow", "campfire", "bansuri"], climax: "bhangra" };
    return { label: "Night chill", L: ["stargaze", "rainy", "velvet"], S: ["stargaze", "monsoon", "aurora"], climax: "neonpulse" };
  }
  function isAutoTrack(gOverride) {
    var g = gOverride || gameKey(), v = g ? P["track" + g] : P.track;
    return !v || v === "auto" || !has(MUS_TRACKS, v);
  }
  function autoPlaylist(gOverride) {
    var g = gOverride || gameKey();
    var b = (api && api.getBoard) ? api.getBoard() : getBoard();
    var bid = String((b && b.id) || "auto").split("_")[0] || "auto";
    if (bid !== musAutoBoard) { musAutoBoard = bid; musAutoIdx = 0; musAutoBars = 0; musSkipClimax = false; }
    var m = AUTO_BOARD_MOODS[bid];
    if (m) {
      var list = (g === "S" ? m.S : m.L) || m.L;
      return { list: list, climax: m.climax || "bhangra", reason: (b && b.name && bid !== "auto") ? b.name : "Theme match" };
    }
    var tm = autoTimeMood();
    return { list: (g === "S" ? tm.S : tm.L), climax: tm.climax, reason: tm.label };
  }
  function getActiveTrackInfo(gOverride) {
    var g = gOverride || gameKey(), v = g ? P["track" + g] : P.track;
    if (!v || !has(MUS_TRACKS, v)) v = "auto";
    if (v !== "auto") {
      return { isAuto: false, id: v, label: nameOf(MUS_TRACKS, v) || v, reason: "Manual", index: 0, total: 1 };
    }
    var pl = autoPlaylist(g);
    var gameOn = !!(document.documentElement && document.documentElement.classList.contains("ag-game-on"));
    var inClimax = !!(agEndgame && !musSkipClimax && audioDynOn() && gameOn && !musPrev() && pl.climax);
    var idx = ((musAutoIdx % pl.list.length) + pl.list.length) % pl.list.length;
    var id = inClimax ? pl.climax : pl.list[idx];
    return {
      isAuto: true, id: id, label: nameOf(MUS_TRACKS, id) || id,
      reason: inClimax ? "Endgame climax" : pl.reason,
      index: idx, total: pl.list.length, climax: inClimax
    };
  }
  function trackNow() { return getActiveTrackInfo().id; }
  function barMsFor(tr, endgame) {
    var base = TRACK_BAR_MS[tr] || 3600;
    return endgame ? Math.max(2350, Math.round(base * 0.86)) : base;
  }
  function nextAutoTrack() {
    var prevInfo = getActiveTrackInfo();
    var pl = autoPlaylist();
    if (prevInfo.climax) {
      musSkipClimax = true;
      if (pl.list[((musAutoIdx % pl.list.length) + pl.list.length) % pl.list.length] === prevInfo.id) {
        musAutoIdx = (musAutoIdx + 1) % pl.list.length;
      }
    } else {
      musAutoIdx = (musAutoIdx + 1) % pl.list.length;
    }
    musAutoBars = 0;
    musActiveTrack = trackNow();
    emit("music");
    var gameOn = !!(document.documentElement && document.documentElement.classList.contains("ag-game-on"));
    if (gameOn && (+P.music || 0) > 0 && !P.mute && !agPaused) restartMusic();
    else previewTrack(true);
    return getActiveTrackInfo();
  }
  function syncAutoMusic() {
    if (!isAutoTrack()) { emit("music"); return; }
    var nextId = trackNow();
    emit("music");
    if (nextId !== musActiveTrack && (musT || musPrev())) {
      musActiveTrack = nextId;
      restartMusic();
    }
  }
  function sfxNow() {
    var g = gameKey(), v = g ? P["sfx" + g] : "auto";
    if (!v || v === "auto" || !has(SFX_PACKS, v)) v = P.sfx;
    return has(SFX_PACKS, v) ? v : "arcade";
  }
  function getMusIR(a) {
    if (musIR && musIR.sampleRate === a.sampleRate) return musIR;
    var sr = a.sampleRate, len = Math.floor(sr * 2.1), buf = a.createBuffer(2, len, sr);
    var erL = Math.floor(sr * 0.015), erR = Math.floor(sr * 0.023);
    for (var ch0 = 0; ch0 < 2; ch0++) {
      var dat = buf.getChannelData(ch0), lp = 0, er = ch0 ? erR : erL;
      for (var i = 0; i < len; i++) {
        var u = i / len, env = Math.pow(1 - u, 2.55) * (i < 180 ? i / 180 : 1);
        var w = (Math.random() * 2 - 1);
        lp = lp * (ch0 ? 0.56 : 0.60) + w * (ch0 ? 0.44 : 0.40);
        var val = lp * env * 0.62;
        if (i === er) val += 0.24;
        else if (i === er + Math.floor(sr * 0.031)) val -= 0.15;
        dat[i] = val;
      }
    }
    return (musIR = buf);
  }
  function getMusNoise(a) {
    if (musNoise && musNoise.sampleRate === a.sampleRate) return musNoise;
    var len = Math.floor(a.sampleRate * 1.5), buf = a.createBuffer(1, len, a.sampleRate), dat = buf.getChannelData(0);
    for (var i = 0; i < len; i++) dat[i] = Math.random() * 2 - 1;
    return (musNoise = buf);
  }
  function getStereoNoise(a) {
    if (stereoNoise && stereoNoise.sampleRate === a.sampleRate) return stereoNoise;
    var len = Math.floor(a.sampleRate * 2.0), buf = a.createBuffer(2, len, a.sampleRate);
    for (var ch0 = 0; ch0 < 2; ch0++) {
      var dat = buf.getChannelData(ch0);
      for (var i = 0; i < len; i++) dat[i] = Math.random() * 2 - 1;
    }
    return (stereoNoise = buf);
  }
  function clearMusBus(fadeS) {
    if (!musBus) return;
    var oldBus = musBus, oldNodes = musBusNodes || [];
    musBus = null; musRevSend = null; musDelSend = null; musBusNodes = null;
    musDelL = null; musDelR = null; musDelOutL = null; musDelOutR = null; musDelMono = null; musDelCross = null;
    try {
      if (AC) (oldBus._master || oldBus).gain.setTargetAtTime(0.0001, AC.currentTime, fadeS || 0.05);
      setTimeout(function () {
        oldNodes.forEach(function (nd) { try { nd.disconnect(); } catch (e) { } });
      }, Math.round(((fadeS || 0.05) * 6 + 0.14) * 1000));
    } catch (e) { }
  }
  function ensureMusBus() {
    if (!AC || !MUSIC) return null;
    if (!musBus) {
      var a = AC, out = a.createGain();
      out.gain.value = 1;
      var warm = a.createBiquadFilter(); warm.type = "lowshelf"; warm.frequency.value = 175; warm.gain.value = 2.8;
      var air = a.createBiquadFilter(); air.type = "highshelf"; air.frequency.value = 6200; air.gain.value = 1.6;
      var lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6800; lp.Q.value = 0.55;
      var dryIn = a.createGain(); dryIn.gain.value = 1;
      dryIn.connect(warm); warm.connect(air); air.connect(lp); lp.connect(out);
      var nodes = [out, warm, air, lp, dryIn];

      /* lush true-stereo convolver hall reverb send */
      var revIn = a.createGain(); revIn.gain.value = 0.40;
      try {
        var conv = a.createConvolver(); conv.buffer = getMusIR(a);
        var revLP = a.createBiquadFilter(); revLP.type = "lowpass"; revLP.frequency.value = 3200;
        revIn.connect(conv); conv.connect(revLP); revLP.connect(out);
        nodes.push(revIn, conv, revLP);
      } catch (e) { revIn.connect(lp); nodes.push(revIn); }

      /* true stereo ping-pong dotted-8th echo send (L -> R -> L cross-feedback) */
      var delIn = a.createGain(); delIn.gain.value = 0.28;
      var dTime = Math.max(0.18, Math.min(0.55, (musInterval / 1000) * 0.09375));
      try {
        var delL = a.createDelay(1.2); delL.delayTime.value = dTime;
        var delR = a.createDelay(1.2); delR.delayTime.value = dTime;
        var lpL = a.createBiquadFilter(); lpL.type = "lowpass"; lpL.frequency.value = 2400;
        var lpR = a.createBiquadFilter(); lpR.type = "lowpass"; lpR.frequency.value = 2150;
        var sw0 = stereoWidth();
        var fb = a.createGain(); fb.gain.value = sw0 > 0 ? 0.30 : 0.22;
        var outL = a.createGain(); outL.gain.value = sw0 > 0 ? (0.28 + 0.08 * sw0) : 0;
        var outR = a.createGain(); outR.gain.value = sw0 > 0 ? (0.28 + 0.08 * sw0) : 0;
        var outMono = a.createGain(); outMono.gain.value = sw0 > 0 ? 0 : 0.18;
        var merger = a.createChannelMerger(2);
        delIn.connect(delL);
        delL.connect(lpL);
        lpL.connect(outL); outL.connect(merger, 0, 0);
        lpL.connect(outMono);
        lpL.connect(delR);
        delR.connect(lpR);
        lpR.connect(outR); outR.connect(merger, 0, 1);
        lpR.connect(outMono);
        lpR.connect(fb); fb.connect(delL);
        merger.connect(out);
        outMono.connect(out);
        musDelL = delL; musDelR = delR; musDelOutL = outL; musDelOutR = outR; musDelMono = outMono; musDelCross = fb;
        nodes.push(delIn, delL, delR, lpL, lpR, fb, outL, outR, outMono, merger);
      } catch (e) {
        try {
          var del = a.createDelay(1.2); del.delayTime.value = dTime;
          var delLP = a.createBiquadFilter(); delLP.type = "lowpass"; delLP.frequency.value = 2200;
          var delFb = a.createGain(); delFb.gain.value = 0.28;
          delIn.connect(del); del.connect(delLP); delLP.connect(delFb); delFb.connect(del);
          delLP.connect(out);
          musDelL = del;
          nodes.push(delIn, del, delLP, delFb);
        } catch (e2) { delIn.connect(lp); nodes.push(delIn); }
      }

      out.connect(MUSIC);
      musBus = dryIn; musRevSend = revIn; musDelSend = delIn; musBusNodes = nodes;
      musBus._master = out;
    }
    return musBus;
  }
  function musRoute(src, pan, revAmt, delAmt) {
    var a = AC, bus = ensureMusBus(); if (!a || !bus) return;
    var tap = src;
    var pn = createPannerNode(a, pan);
    if (pn) { src.connect(pn); tap = pn; }
    tap.connect(bus);
    if (revAmt && musRevSend) { var rg = a.createGain(); rg.gain.value = revAmt; tap.connect(rg); rg.connect(musRevSend); }
    if (delAmt && musDelSend) { var dg = a.createGain(); dg.gain.value = delAmt; tap.connect(dg); dg.connect(musDelSend); }
  }
  function restartMusic() {
    var a = audio(); if (!a || !MUSIC) return;
    clearMusBus(0.04);
    if (musT) { clearInterval(musT); musT = 0; }
    musStep = 0; musNextAt = 0;
    musicSync();
  }
  function previewTrack(forceRestart) {   /* a generous taste of the chosen track, even when no game is running */
    if (P.mute || document.hidden || (document.body && document.body.classList.contains("music-playing"))) return;
    var a = audio(); if (!a) return;
    unlockAudio();
    musPrevUntil = Date.now() + 10500;
    if (forceRestart || Date.now() - lastBarAt > 120 || !musT) restartMusic();
    else musicSync();
  }
  function mNoteRaw(f, t, d, type, v, att, pan, revAmt, delAmt) {
    var a = AC, bus = ensureMusBus(); if (!a || !bus || !f || f < 20) return;
    var o = a.createOscillator(), g = a.createGain(), sd = Math.max(0.025, d), sa = Math.min(att || 0.08, sd * 0.45);
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, v), t + sa); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    var out = g;
    if (type === "sawtooth" || type === "square") {
      var fl = a.createBiquadFilter(); fl.type = "lowpass";
      fl.frequency.setValueAtTime(Math.min(3000, f * (type === "sawtooth" ? 4.4 : 3.6)), t);
      fl.Q.value = 0.7; o.connect(fl); fl.connect(g);
    } else {
      o.connect(g);
    }
    musRoute(out, pan || 0, revAmt != null ? revAmt : 0.24, delAmt || 0);
    o.start(t); o.stop(t + sd + 0.06);
  }
  /* Warm stereo studio voices for satisfying melodic & organic tracks */
  function mPadVoice(freqs, t, d, v, bright, rev) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(0.3, d), sa = Math.min(0.65, sd * 0.34), br = bright || 1450, sw = stereoWidth();
    freqs.forEach(function (f, idx) {
      var basePan = freqs.length > 1 ? ((idx / (freqs.length - 1)) * 0.76 - 0.38) : 0;
      var sides = sw > 0 ? [[-5.5, basePan - 0.30], [5.5, basePan + 0.30]] : [[0, 0]];
      var sideGain = sw > 0 ? v * 0.62 : v;
      sides.forEach(function (sdCfg) {
        var o = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain();
        o.type = "triangle"; o.frequency.setValueAtTime(f, t); o.detune.value = sdCfg[0];
        fl.type = "lowpass"; fl.Q.value = 0.75;
        fl.frequency.setValueAtTime(Math.max(260, br * 0.42), t);
        fl.frequency.linearRampToValueAtTime(br, t + sa * 1.15);
        fl.frequency.exponentialRampToValueAtTime(Math.max(240, br * 0.45), t + sd);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(Math.max(0.0002, sideGain), t + sa);
        g.gain.setValueAtTime(Math.max(0.0002, sideGain * 0.82), t + sd * 0.72);
        g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
        o.connect(fl); fl.connect(g);
        musRoute(g, sdCfg[1], rev != null ? rev : 0.72, 0.16);
        o.start(t); o.stop(t + sd + 0.08);
      });
    });
  }
  function mRhodesVoice(f, t, d, v, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(0.14, d), p0 = pan || 0;
    var o1 = a.createOscillator(), o2 = a.createOscillator(), oT = a.createOscillator();
    var g = a.createGain(), gT = a.createGain(), fl = a.createBiquadFilter();
    o1.type = "sine"; o1.frequency.setValueAtTime(f, t);
    o2.type = "triangle"; o2.frequency.setValueAtTime(f * 1.0024, t);
    oT.type = "sine"; oT.frequency.setValueAtTime(f * 3, t);
    fl.type = "lowpass"; fl.frequency.setValueAtTime(Math.min(3600, f * 5.4), t); fl.frequency.exponentialRampToValueAtTime(Math.max(520, f * 1.8), t + sd * 0.85);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.011); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * 0.36), t + Math.min(0.42, sd * 0.45)); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    gT.gain.setValueAtTime(0.0001, t); gT.gain.linearRampToValueAtTime(v * 0.15, t + 0.005); gT.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.18, sd * 0.38));
    o1.connect(fl); o2.connect(fl); fl.connect(g);
    musRoute(g, p0, 0.48, 0.28);
    /* opposing stereo tine shimmer gives classic Rhodes stereo chorus feel */
    oT.connect(gT);
    musRoute(gT, p0 * 0.5 + (p0 >= 0 ? -0.26 : 0.26), 0.55, 0.32);
    o1.start(t); o2.start(t); oT.start(t); o1.stop(t + sd + 0.06); o2.stop(t + sd + 0.06); oT.stop(t + Math.min(0.24, sd + 0.05));
  }
  function mKalimbaVoice(f, t, d, v, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(0.16, d), p0 = (pan || 0) * 1.35;
    var o1 = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), g2 = a.createGain(), fl = a.createBiquadFilter();
    o1.type = "sine"; o1.frequency.setValueAtTime(f, t);
    o2.type = "triangle"; o2.frequency.setValueAtTime(f * 2.98, t);
    fl.type = "lowpass"; fl.Q.value = 1.4; fl.frequency.setValueAtTime(Math.min(4400, f * 6.2), t); fl.frequency.exponentialRampToValueAtTime(Math.max(420, f * 1.6), t + Math.min(0.22, sd));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(v * 0.25, t + 0.003); g2.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.085, sd * 0.35));
    o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g);
    musRoute(g, p0, 0.44, 0.40);
    o1.start(t); o2.start(t); o1.stop(t + sd + 0.05); o2.stop(t + Math.min(0.14, sd + 0.04));
  }
  function mHarpVoice(f, t, d, v, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(0.24, d), p0 = (pan || 0) * 1.3;
    var o1 = a.createOscillator(), o2 = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain(), g2 = a.createGain();
    o1.type = "triangle"; o1.frequency.setValueAtTime(f, t);
    o2.type = "sine"; o2.frequency.setValueAtTime(f * 2, t);
    fl.type = "lowpass"; fl.Q.value = 1.1; fl.frequency.setValueAtTime(Math.min(4800, f * 6), t); fl.frequency.exponentialRampToValueAtTime(Math.max(380, f * 1.4), t + sd * 0.78);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.007); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    g2.gain.setValueAtTime(v * 0.28, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + sd * 0.48);
    o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g);
    musRoute(g, p0, 0.64, 0.42);
    o1.start(t); o2.start(t); o1.stop(t + sd + 0.06); o2.stop(t + sd * 0.55 + 0.05);
  }
  function mBellVoice(f, t, d, v, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(0.3, d), p0 = (pan || 0) * 1.35;
    var o1 = a.createOscillator(), o2 = a.createOscillator(), g1 = a.createGain(), g2 = a.createGain();
    o1.type = "sine"; o1.frequency.setValueAtTime(f, t);
    o2.type = "sine"; o2.frequency.setValueAtTime(f * 2.003, t);
    g1.gain.setValueAtTime(0.0001, t); g1.gain.linearRampToValueAtTime(v, t + 0.006); g1.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(v * 0.24, t + 0.004); g2.gain.exponentialRampToValueAtTime(0.0001, t + sd * 0.45);
    o1.connect(g1); o2.connect(g2); g2.connect(g1);
    musRoute(g1, p0, 0.78, 0.50);
    o1.start(t); o2.start(t); o1.stop(t + sd + 0.06); o2.stop(t + sd * 0.52 + 0.05);
  }
  function mSitarVoice(f, t, d, v, pan, slideFrom) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(0.22, d), p0 = (pan || 0) * 1.3;
    var o1 = a.createOscillator(), o2 = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain();
    o1.type = "sawtooth"; o2.type = "triangle";
    if (slideFrom) { o1.frequency.setValueAtTime(slideFrom, t); o1.frequency.exponentialRampToValueAtTime(f, t + 0.075); o2.frequency.setValueAtTime(slideFrom * 2, t); o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.075); }
    else { o1.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * 2, t); }
    fl.type = "bandpass"; fl.Q.value = 1.6; fl.frequency.setValueAtTime(Math.min(3400, f * 3.1), t); fl.frequency.exponentialRampToValueAtTime(Math.max(420, f * 1.45), t + sd * 0.85);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.009); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    o1.connect(fl); o2.connect(fl); fl.connect(g);
    musRoute(g, p0, 0.58, 0.38);
    o1.start(t); o2.start(t); o1.stop(t + sd + 0.06); o2.stop(t + sd + 0.06);
  }
  function mBassVoice(f, t, d, v) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(0.14, d);
    var o1 = a.createOscillator(), o2 = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain();
    o1.type = "sine"; o1.frequency.setValueAtTime(f, t);
    o2.type = "triangle"; o2.frequency.setValueAtTime(f, t);
    fl.type = "lowpass"; fl.frequency.setValueAtTime(340, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.014); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    o1.connect(g); o2.connect(fl); fl.connect(g);
    musRoute(g, 0, 0.06, 0);
    o1.start(t); o2.start(t); o1.stop(t + sd + 0.05); o2.stop(t + sd + 0.05);
  }
  function mKickVoice(t, v) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(124, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.09);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); musRoute(g, 0, 0.04, 0);
    o.start(t); o.stop(t + 0.25);
  }
  function mRimVoice(t, v, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(690, t); o.frequency.exponentialRampToValueAtTime(340, t + 0.032);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    o.connect(g); musRoute(g, (pan || 0.22) * 1.4, 0.24, 0.14);
    o.start(t); o.stop(t + 0.07);
  }
  function mHatVoice(t, v, open, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var s = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain(), sd = open ? 0.15 : 0.048;
    s.buffer = getMusNoise(a); s.loop = true;
    bp.type = "bandpass"; bp.frequency.setValueAtTime(open ? 6800 : 7800, t); bp.Q.value = open ? 0.9 : 1.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    s.connect(bp); bp.connect(g); musRoute(g, (pan || -0.24) * 1.45, 0.16, 0);
    s.start(t, Math.random() * 0.5); s.stop(t + sd + 0.03);
  }
  function mTablaVoice(t, f0, f1, v, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var o = a.createOscillator(), g = a.createGain(), sd = f0 < 160 ? 0.26 : 0.11;
    o.type = "sine"; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + sd * 0.72);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    o.connect(g); musRoute(g, (pan || 0) * 1.5, 0.24, 0);
    o.start(t); o.stop(t + sd + 0.04);
  }
  function mRainBed(t, d, v) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var s = a.createBufferSource(), lp = a.createBiquadFilter(), hp = a.createBiquadFilter(), g = a.createGain();
    /* true 2-channel decorrelated stereo rainfall */
    s.buffer = stereoWidth() > 0 ? getStereoNoise(a) : getMusNoise(a); s.loop = true;
    hp.type = "highpass"; hp.frequency.value = 620;
    lp.type = "lowpass"; lp.frequency.value = 2800;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.35); g.gain.setValueAtTime(v, t + Math.max(0.4, d - 0.35)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(hp); hp.connect(lp); lp.connect(g); musRoute(g, 0, 0.28, 0);
    s.start(t, Math.random() * 0.6); s.stop(t + d + 0.05);
  }
  function mOceanBed(t, d, v) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(1.2, d);
    var s = a.createBufferSource(), lp = a.createBiquadFilter(), hp = a.createBiquadFilter(), g = a.createGain();
    s.buffer = stereoWidth() > 0 ? getStereoNoise(a) : getMusNoise(a); s.loop = true;
    hp.type = "highpass"; hp.frequency.value = 180;
    lp.type = "lowpass"; lp.Q.value = 0.85;
    lp.frequency.setValueAtTime(420, t);
    lp.frequency.linearRampToValueAtTime(1450, t + sd * 0.48);
    lp.frequency.linearRampToValueAtTime(380, t + sd);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + sd * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    s.connect(hp); hp.connect(lp); lp.connect(g); musRoute(g, 0, 0.42, 0);
    s.start(t, Math.random() * 0.7); s.stop(t + sd + 0.08);
  }
  function mFluteVoice(f, t, d, v, pan, slideFrom) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(0.22, d), p0 = (pan || 0) * 1.32;
    var o1 = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), g2 = a.createGain(), fl = a.createBiquadFilter();
    o1.type = "sine"; o2.type = "triangle";
    if (slideFrom) {
      o1.frequency.setValueAtTime(slideFrom, t); o1.frequency.exponentialRampToValueAtTime(f, t + 0.085);
      o2.frequency.setValueAtTime(slideFrom * 2, t); o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.085);
    } else {
      o1.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * 2, t);
    }
    fl.type = "lowpass"; fl.Q.value = 0.9; fl.frequency.setValueAtTime(Math.min(3400, f * 4.2), t);
    var att = Math.min(0.095, sd * 0.32);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + att);
    g.gain.setValueAtTime(Math.max(0.0002, v * 0.86), t + sd * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(v * 0.16, t + att * 1.1);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + sd * 0.88);
    o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g);
    musRoute(g, p0, 0.68, 0.42);
    /* subtle stereo breath air on the opposite side */
    try {
      var nb = a.createBufferSource(), bp = a.createBiquadFilter(), ng = a.createGain();
      nb.buffer = getMusNoise(a); nb.loop = true;
      bp.type = "bandpass"; bp.frequency.setValueAtTime(Math.min(4200, f * 2.8), t); bp.Q.value = 3.2;
      ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(v * 0.18, t + att); ng.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(sd * 0.85, 0.45));
      nb.connect(bp); bp.connect(ng);
      musRoute(ng, p0 * 0.6 + (p0 >= 0 ? -0.18 : 0.18), 0.52, 0.2);
      nb.start(t, Math.random() * 0.5); nb.stop(t + Math.min(sd, 0.5) + 0.04);
    } catch (e) { }
    o1.start(t); o2.start(t); o1.stop(t + sd + 0.06); o2.stop(t + sd + 0.06);
  }
  function mPluckVoice(f, t, d, v, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(0.18, d), p0 = (pan || 0) * 1.3;
    var o1 = a.createOscillator(), o2 = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain(), g2 = a.createGain();
    o1.type = "sawtooth"; o1.frequency.setValueAtTime(f, t);
    o2.type = "triangle"; o2.frequency.setValueAtTime(f * 2.002, t);
    fl.type = "lowpass"; fl.Q.value = 1.6;
    fl.frequency.setValueAtTime(Math.min(4600, f * 6.5), t);
    fl.frequency.exponentialRampToValueAtTime(Math.max(360, f * 1.35), t + Math.min(0.32, sd * 0.72));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(v * 0.24, t + 0.004); g2.gain.exponentialRampToValueAtTime(0.0001, t + sd * 0.45);
    o1.connect(fl); fl.connect(g);
    musRoute(g, p0, 0.46, 0.34);
    o2.connect(g2);
    musRoute(g2, p0 * 0.5 + (p0 >= 0 ? -0.24 : 0.24), 0.52, 0.38);
    o1.start(t); o2.start(t); o1.stop(t + sd + 0.06); o2.stop(t + sd * 0.52 + 0.05);
  }
  function mSynthLeadVoice(f, t, d, v, pan, bright) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(0.14, d), p0 = (pan || 0) * 1.25, br = bright || 2600, sw = stereoWidth();
    var sides = sw > 0 ? [[-7, p0 - 0.22], [7, p0 + 0.22]] : [[0, p0]];
    var gv = sw > 0 ? v * 0.62 : v;
    sides.forEach(function (cfg) {
      var o = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(f, t); o.detune.value = cfg[0];
      fl.type = "lowpass"; fl.Q.value = 2.0;
      fl.frequency.setValueAtTime(Math.min(4800, br), t);
      fl.frequency.exponentialRampToValueAtTime(Math.max(420, br * 0.34), t + sd * 0.85);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gv, t + 0.014);
      g.gain.setValueAtTime(Math.max(0.0002, gv * 0.72), t + sd * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
      o.connect(fl); fl.connect(g);
      musRoute(g, cfg[1], 0.52, 0.46);
      o.start(t); o.stop(t + sd + 0.06);
    });
  }
  function musicBar(startAt) {
    var a = audio(); if (!a || !MUSIC || a.state !== "running") return;
    lastBarAt = Date.now();
    var t = (typeof startAt === "number" && startAt > a.currentTime + 0.01) ? startAt : (a.currentTime + 0.06);
    var gameOnBar = !!(document.documentElement && document.documentElement.classList.contains("ag-game-on"));
    if (isAutoTrack() && gameOnBar && !musPrev() && !(agEndgame && !musSkipClimax && audioDynOn())) {
      musAutoBars++;
      if (musAutoBars > 12) {
        var plM = autoPlaylist();
        musAutoIdx = (musAutoIdx + 1) % plM.list.length;
        musAutoBars = 1;
      }
    }
    var tr = trackNow();
    var wantBarMs = barMsFor(tr, !!(agEndgame && audioDynOn() && gameOnBar && !musPrev()));
    if (musInterval !== wantBarMs) {
      musInterval = wantBarMs;
      var dtB = Math.max(0.18, Math.min(0.55, (wantBarMs / 1000) * 0.09375));
      try {
        if (musDelL) musDelL.delayTime.setTargetAtTime(dtB, a.currentTime, 0.16);
        if (musDelR) musDelR.delayTime.setTargetAtTime(dtB, a.currentTime, 0.16);
      } catch (e) { }
    }
    if (tr !== musActiveTrack) {
      musActiveTrack = tr;
      musStep = 0;
      try { emit("music"); } catch (e) { }
    }
    var r = musInterval / 3600, n = musStep++, i, ch;
    var at = function (b) { return t + b * r; };
    function mNote(f, tAbs, d, type, v, att, pan, revAmt, delAmt) {
      var off = Math.max(0, tAbs - t), sd = Math.max(0.03, d * r), sa = Math.min((att || 0.08) * r, sd * 0.45);
      mNoteRaw(f, t + off * r, sd, type, v, sa, (pan || 0) * 1.35, revAmt, delAmt);
    }
    if (tr === "oceanwaves") {        /* NEW · Ocean Breeze: rolling stereo surf + silky Rhodes + airy bamboo flute (8-bar) */
      var OW = [
        [87.31,  [174.61, 220, 261.63, 329.63, 392],   [523.25, 659.25, 587.33, 440]],
        [65.41,  [130.81, 196, 246.94, 293.66, 329.63],[587.33, 523.25, 392, 440]],
        [73.42,  [146.83, 174.61, 220, 261.63, 329.63],[440, 523.25, 659.25, 587.33]],
        [98.00,  [196, 246.94, 293.66, 329.63, 392],   [587.33, 493.88, 440, 392]],
        [87.31,  [174.61, 220, 261.63, 329.63, 440],   [659.25, 783.99, 659.25, 523.25]],
        [82.41,  [164.81, 196, 246.94, 293.66, 392],   [587.33, 659.25, 587.33, 493.88]],
        [73.42,  [146.83, 174.61, 220, 293.66, 329.63],[523.25, 587.33, 440, 392]],
        [65.41,  [130.81, 164.81, 196, 246.94, 293.66],[493.88, 523.25, 659.25, 523.25]]
      ][n % 8];
      mOceanBed(at(0), 3.95 * r, 0.032);
      mPadVoice(OW[1].slice(0, 4), at(0), 3.9 * r, 0.020, 1120, 0.80);
      OW[1].forEach(function (f, k) {
        mRhodesVoice(f, at(0.06 + k * 0.045), 2.35 * r, 0.030, -0.44 + k * 0.22);
      });
      [0.25, 1.15, 2.1, 2.95].forEach(function (b, k) {
        var prevF = k > 0 ? OW[2][k - 1] : OW[2][0] * 0.94;
        mFluteVoice(OW[2][k], at(b), 1.05 * r, 0.048, -0.48 + k * 0.32, k % 2 === 0 ? prevF : 0);
      });
      if (n % 2 === 1) { mBellVoice(OW[2][1] * 2, at(1.65), 1.4 * r, 0.018, -0.58); mBellVoice(OW[2][3] * 2, at(3.35), 1.4 * r, 0.018, 0.58); }
      mBassVoice(OW[0], at(0), 2.2 * r, 0.10); mBassVoice(OW[0] * 1.5, at(2.4), 1.1 * r, 0.075);
      mKickVoice(at(0), 0.09); mRimVoice(at(1.8), 0.034, 0.34);
    } else if (tr === "bansuri") {    /* NEW · Bamboo Flute: serene stereo Raag Bhupali bansuri + santoor plucks + tabla */
      var BN = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
      var BNP = [
        [0, 1, 2, 3, 4, 3, 2, 1], [2, 3, 4, 5, 4, 3, 2, 0],
        [3, 4, 5, 6, 7, 5, 4, 3], [5, 4, 3, 2, 1, 2, 0, 0],
        [2, 4, 5, 7, 6, 5, 3, 2], [4, 5, 6, 5, 4, 3, 2, 1],
        [3, 5, 6, 7, 5, 4, 3, 2], [4, 3, 2, 1, 0, 1, 2, 0]
      ][n % 8];
      mPadVoice([65.41, 98.00, 130.81], at(0), 3.95 * r, 0.024, 880, 0.78);
      for (i = 0; i < 4; i++) {
        var bf = BN[BNP[i * 2]], bprev = i > 0 ? BN[BNP[i * 2 - 1]] : bf * 0.94;
        mFluteVoice(bf, at(i * 0.9), 1.15 * r, 0.056, i % 2 ? 0.38 : -0.38, bprev);
      }
      for (i = 0; i < 8; i++) {
        mPluckVoice(BN[BNP[i]] * (i % 4 === 3 ? 2 : 1), at(i * 0.45 + 0.02), 0.62 * r, 0.034, -0.46 + (i / 7) * 0.92);
      }
      mTablaVoice(at(0), 104, 80, 0.125, -0.26); mTablaVoice(at(0.9), 261.63, 254, 0.055, 0.30);
      mTablaVoice(at(1.8), 98, 76, 0.115, -0.26); mTablaVoice(at(2.475), 329.63, 318, 0.052, 0.32);
      mTablaVoice(at(2.925), 261.63, 256, 0.052, 0.24);
      if (n % 2 === 0) mBellVoice(1046.5, at(0), 1.9 * r, 0.020, 0.52);
    } else if (tr === "neonpulse") {  /* NEW · Neon Pulse: wide stereo cyber synthwave + dual-detune lead + ping-pong arps */
      var NP = [
        [65.41,  [261.63, 311.13, 392, 466.16], [523.25, 622.25, 587.33, 523.25]],
        [51.91,  [207.65, 261.63, 311.13, 392], [466.16, 523.25, 622.25, 466.16]],
        [58.27,  [233.08, 293.66, 349.23, 466.16],[587.33, 523.25, 466.16, 392]],
        [49.00,  [196, 246.94, 293.66, 392],    [466.16, 493.88, 587.33, 523.25]],
        [65.41,  [261.63, 311.13, 392, 523.25], [622.25, 783.99, 698.46, 622.25]],
        [51.91,  [207.65, 261.63, 311.13, 466.16],[587.33, 622.25, 523.25, 466.16]],
        [69.30,  [277.18, 349.23, 415.30, 523.25],[622.25, 587.33, 523.25, 466.16]],
        [58.27,  [233.08, 293.66, 349.23, 466.16],[523.25, 587.33, 622.25, 587.33]]
      ][n % 8];
      mPadVoice(NP[1], at(0), 3.7 * r, 0.017, 1550, 0.68);
      for (i = 0; i < 8; i++) {
        mPluckVoice(NP[1][i % 4] * (i >= 4 ? 2 : 1), at(i * 0.45), 0.36 * r, 0.040, i % 2 ? 0.52 : -0.52);
        mBassVoice(NP[0] * (i % 2 === 1 ? 2 : 1), at(i * 0.45), 0.34 * r, i % 2 === 0 ? 0.115 : 0.082);
      }
      [0, 0.9, 1.8, 2.7].forEach(function (b, k) {
        mSynthLeadVoice(NP[2][k], at(b), 0.82 * r, 0.036, k % 2 ? 0.34 : -0.34, 2400);
      });
      [0, 0.9, 1.8, 2.7].forEach(function (b) { mKickVoice(at(b), 0.145); });
      mRimVoice(at(0.9), 0.055, 0.30); mRimVoice(at(2.7), 0.055, -0.30);
      for (i = 0; i < 8; i++) mHatVoice(at(i * 0.45 + 0.225), 0.022, i === 7, i % 2 ? 0.38 : -0.38);
    } else if (tr === "campfire") {   /* NEW · Campfire Acoustic: warm stereo fingerpicked guitar + kalimba + soft shaker */
      var CF = [
        [98.00,  [196, 246.94, 293.66, 392, 493.88, 587.33]],
        [82.41,  [164.81, 246.94, 329.63, 392, 493.88, 659.25]],
        [130.81, [261.63, 329.63, 392, 523.25, 587.33, 659.25]],
        [73.42,  [146.83, 220, 293.66, 369.99, 440, 587.33]],
        [98.00,  [196, 293.66, 392, 493.88, 587.33, 783.99]],
        [110.00, [220, 261.63, 329.63, 440, 523.25, 659.25]],
        [130.81, [261.63, 329.63, 392, 493.88, 587.33, 659.25]],
        [73.42,  [146.83, 220, 293.66, 392, 440, 587.33]]
      ][n % 8];
      var CFP = [0, 2, 3, 4, 5, 4, 3, 2];
      mPadVoice([CF[1][0], CF[1][2], CF[1][3]], at(0), 3.7 * r, 0.015, 960, 0.64);
      for (i = 0; i < 8; i++) {
        mPluckVoice(CF[1][CFP[i]], at(i * 0.45), 0.72 * r, i === 0 ? 0.056 : 0.044, -0.45 + (i / 7) * 0.9);
      }
      [0.45, 1.575, 2.475, 3.15].forEach(function (b, k) {
        mKalimbaVoice(CF[1][3 + (k % 3)], at(b), 0.85 * r, 0.046, k % 2 ? 0.44 : -0.44);
      });
      mBassVoice(CF[0], at(0), 1.65 * r, 0.105); mBassVoice(CF[0] * 1.5, at(1.8), 1.5 * r, 0.088);
      mKickVoice(at(0), 0.10); mKickVoice(at(2.025), 0.08);
      mRimVoice(at(0.9), 0.042, 0.28); mRimVoice(at(2.7), 0.044, -0.28);
      for (i = 0; i < 8; i++) mHatVoice(at(i * 0.45), i % 2 ? 0.020 : 0.012, false, i % 2 ? 0.34 : -0.34);
    } else if (tr === "stargaze") {   /* NEW · Stargaze 8D: wide orbiting spatial celesta + harp harmonics + deep cosmic pad */
      var ST = [
        [73.42,  [146.83, 220, 261.63, 329.63, 440], [587.33, 659.25, 880, 1046.5, 880, 659.25]],
        [65.41,  [130.81, 196, 246.94, 329.63, 392], [523.25, 659.25, 783.99, 987.77, 783.99, 659.25]],
        [87.31,  [174.61, 220, 261.63, 329.63, 392], [523.25, 587.33, 659.25, 880, 659.25, 523.25]],
        [98.00,  [196, 246.94, 293.66, 392, 440],    [587.33, 783.99, 880, 987.77, 783.99, 587.33]]
      ][n % 4];
      var dir = (n % 2 === 0) ? 1 : -1;
      mPadVoice(ST[1], at(0), 4.15 * r, 0.023, n % 8 >= 4 ? 1720 : 1260, 0.90);
      mBassVoice(ST[0], at(0), 3.9 * r, 0.095);
      for (i = 0; i < 6; i++) {
        var orbitPan = Math.sin((i / 5) * Math.PI - Math.PI / 2) * 0.72 * dir;
        mHarpVoice(ST[2][i] / 2, at(i * 0.6), 1.4 * r, 0.048, orbitPan);
        mBellVoice(ST[2][i] * (n % 8 >= 4 && i === 3 ? 2 : 1), at(i * 0.6 + 0.18), 1.9 * r, 0.032, -orbitPan);
      }
      if (n % 2 === 1) mFluteVoice(ST[2][2], at(1.35), 1.5 * r, 0.036, 0.45 * dir, ST[2][1]);
    } else if (tr === "bhangra") {    /* NEW · Royal Dhol: energetic stereo dhol/tabla groove + celebratory sitar & plucks */
      var BH = [293.66, 329.63, 369.99, 392, 440, 493.88, 554.37, 587.33];
      var BHP = [
        [0, 2, 4, 4, 5, 4, 2, 0], [4, 5, 7, 5, 4, 2, 4, 2],
        [2, 4, 5, 7, 7, 5, 4, 2], [5, 4, 2, 0, 2, 4, 2, 0],
        [0, 4, 5, 7, 5, 4, 5, 7], [7, 5, 4, 2, 4, 5, 4, 2],
        [4, 5, 7, 6, 5, 4, 2, 4], [5, 4, 2, 1, 0, 2, 4, 0]
      ][n % 8];
      mPadVoice([73.42, 110, 146.83], at(0), 3.7 * r, 0.018, 1080, 0.56);
      for (i = 0; i < 8; i++) {
        var bhf = BH[BHP[i]];
        mPluckVoice(bhf, at(i * 0.45), 0.46 * r, 0.056, i % 2 ? 0.44 : -0.44);
        if (i === 0 || i === 3 || i === 6) mSitarVoice(bhf, at(i * 0.45 + 0.02), 0.72 * r, 0.048, i === 3 ? -0.36 : 0.36, bhf * 0.92);
      }
      /* stereo dhol chaal: deep dagga on left, crisp tilli slap on right */
      [0, 0.675, 1.35, 1.8, 2.475, 3.15].forEach(function (b, k) {
        if (k % 2 === 0) { mTablaVoice(at(b), 108, 74, 0.155, -0.32); mKickVoice(at(b), 0.135); }
        else { mTablaVoice(at(b), 310, 285, 0.088, 0.38); mRimVoice(at(b), 0.055, 0.42); }
      });
      [0.45, 1.125, 2.25, 2.925].forEach(function (b, k) { mHatVoice(at(b), 0.026, k === 3, k % 2 ? 0.36 : -0.36); });
      mBassVoice(73.42, at(0), 0.8 * r, 0.115); mBassVoice(110, at(1.8), 0.8 * r, 0.10);
    } else if (tr === "velvet") {     /* NEW · Velvet Keys: silky stereo Rhodes Maj9/min9 lofi + warm groove (8-bar A/B) */
      var VC = [
        [87.31,  [174.61, 220, 261.63, 329.63, 392],   [659.25, 587.33, 523.25, 440, 523.25, 659.25]],
        [82.41,  [164.81, 196, 246.94, 293.66, 392],   [587.33, 493.88, 440, 392, 493.88, 587.33]],
        [73.42,  [146.83, 174.61, 220, 261.63, 329.63],[523.25, 440, 392, 329.63, 440, 523.25]],
        [65.41,  [130.81, 196, 246.94, 293.66, 329.63],[493.88, 523.25, 659.25, 587.33, 523.25, 392]],
        [116.54, [233.08, 293.66, 349.23, 440, 523.25],[698.46, 659.25, 587.33, 523.25, 587.33, 698.46]],
        [110.00, [220, 261.63, 329.63, 392, 493.88],   [659.25, 587.33, 523.25, 493.88, 523.25, 659.25]],
        [98.00,  [196, 233.08, 293.66, 349.23, 440],   [587.33, 523.25, 466.16, 440, 466.16, 587.33]],
        [65.41,  [130.81, 174.61, 196, 233.08, 293.66],[523.25, 587.33, 659.25, 523.25, 440, 392]]
      ][n % 8];
      mPadVoice(VC[1].slice(0, 4), at(0), 3.7 * r, 0.018, 1180, 0.72);
      VC[1].forEach(function (f, k) {
        mRhodesVoice(f, at(0.02 + k * 0.032), 2.1 * r, 0.036, -0.34 + k * 0.17);
        mRhodesVoice(f, at(2.025 + k * 0.028), 1.45 * r, 0.028, 0.34 - k * 0.16);
      });
      [0, 0.9, 1.575, 2.25, 2.925, 3.375].forEach(function (b, k) {
        mRhodesVoice(VC[2][k], at(b), 0.95 * r, k % 2 ? 0.038 : 0.048, k % 2 ? 0.42 : -0.38);
      });
      if (n % 4 === 3) { mBellVoice(VC[2][0] * 2, at(3.15), 1.1 * r, 0.016, -0.55); mBellVoice(VC[2][2] * 2, at(3.375), 1.1 * r, 0.018, 0.55); }
      mBassVoice(VC[0], at(0), 1.65 * r, 0.11); mBassVoice(VC[0], at(1.8), 0.9 * r, 0.095); mBassVoice(VC[0] * 1.5, at(2.925), 0.6 * r, 0.075);
      mKickVoice(at(0), 0.14); mKickVoice(at(1.575), 0.105); mKickVoice(at(2.25), 0.12);
      mRimVoice(at(0.9), 0.048, 0.28); mRimVoice(at(2.7), 0.052, -0.26);
      for (i = 0; i < 8; i++) mHatVoice(at(i * 0.45 + (i % 2 ? 0.03 : 0)), i % 2 ? 0.022 : 0.014, i === 7, i % 2 ? 0.32 : -0.32);
    } else if (tr === "kalimba") {    /* NEW · Kalimba Breeze: organic wooden thumb-piano + sunlit 8-bar melody */
      var KC = [
        [98.00,  [392, 493.88, 587.33, 659.25, 783.99, 880], [0, 2, 4, 5, 4, 2, 3, 1]],
        [82.41,  [329.63, 392, 493.88, 587.33, 659.25, 783.99],[1, 3, 4, 5, 4, 3, 2, 0]],
        [130.81, [329.63, 392, 523.25, 587.33, 659.25, 783.99],[2, 4, 5, 4, 3, 2, 1, 2]],
        [73.42,  [293.66, 369.99, 440, 587.33, 659.25, 739.99],[0, 2, 3, 5, 4, 3, 2, 1]],
        [98.00,  [392, 493.88, 587.33, 783.99, 880, 987.77], [3, 4, 5, 3, 2, 4, 3, 1]],
        [82.41,  [329.63, 392, 493.88, 659.25, 783.99, 880], [2, 3, 4, 5, 4, 3, 1, 2]],
        [130.81, [329.63, 440, 523.25, 659.25, 783.99, 880], [0, 2, 3, 4, 5, 3, 2, 0]],
        [73.42,  [293.66, 440, 493.88, 587.33, 659.25, 783.99],[1, 3, 4, 3, 2, 1, 0, 1]]
      ][n % 8];
      mPadVoice([KC[1][0] / 2, KC[1][1] / 2, KC[1][2] / 2], at(0), 3.7 * r, 0.015, 980, 0.65);
      for (i = 0; i < 8; i++) {
        var kf = KC[1][KC[2][i]];
        mKalimbaVoice(kf, at(i * 0.45), 0.72 * r, i % 2 === 0 ? 0.088 : 0.068, (i % 2 ? 0.42 : -0.42));
        if (i === 0 || i === 3 || i === 6) mKalimbaVoice(KC[1][0] / 2, at(i * 0.45 + 0.01), 0.9 * r, 0.052, 0);
        if (i === 2 || i === 6) mBellVoice(kf * 2, at(i * 0.45 + 0.225), 0.85 * r, 0.018, i === 2 ? -0.52 : 0.52);
      }
      if (n % 4 === 3) mHarpVoice(KC[1][5], at(3.375), 0.95 * r, 0.03, 0.48);
      mBassVoice(KC[0], at(0), 1.6 * r, 0.095); mBassVoice(KC[0], at(1.8), 1.6 * r, 0.085);
      [0, 1.35, 2.25, 3.15].forEach(function (b, k) { mHatVoice(at(b), k % 2 ? 0.022 : 0.016, false, k % 2 ? 0.34 : -0.34); });
      mRimVoice(at(0.9), 0.036, 0.26); mRimVoice(at(2.7), 0.036, -0.26);
    } else if (tr === "sakura") {     /* NEW · Sakura Harp: dreamy pentatonic harp arpeggios + wind chimes */
      var SK = [
        [146.83, [293.66, 369.99, 440, 587.33, 659.25, 739.99, 880]],
        [123.47, [246.94, 293.66, 369.99, 493.88, 587.33, 659.25, 739.99]],
        [98.00,  [246.94, 293.66, 392, 493.88, 587.33, 659.25, 783.99]],
        [110.00, [220, 277.18, 329.63, 440, 554.37, 659.25, 739.99]],
        [146.83, [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66]],
        [123.47, [246.94, 329.63, 369.99, 493.88, 659.25, 739.99, 987.77]],
        [98.00,  [196, 293.66, 369.99, 440, 587.33, 739.99, 880]],
        [110.00, [220, 293.66, 329.63, 440, 587.33, 659.25, 880]]
      ][n % 8];
      var SKP = (n % 2 === 0) ? [0, 1, 2, 3, 4, 5, 4, 2] : [2, 3, 4, 6, 5, 4, 3, 1];
      mPadVoice([SK[0], SK[1][1], SK[1][2]], at(0), 3.9 * r, 0.022, 1250, 0.8);
      for (i = 0; i < 8; i++) {
        mHarpVoice(SK[1][SKP[i]], at(i * 0.45), 1.35 * r, 0.062, -0.46 + (i / 7) * 0.92);
      }
      [0.675, 2.025, 3.15].forEach(function (b, k) { mBellVoice(SK[1][4 + (k % 3)], at(b), 1.6 * r, 0.028, k === 1 ? -0.5 : 0.5); });
      mBassVoice(SK[0] / 2, at(0), 3.4 * r, 0.085);
    } else if (tr === "sunset") {     /* NEW · Sunset Acoustic: golden-hour bossa-nova nylon guitar + warm bass */
      var SN = [
        [65.41,  [196, 246.94, 261.63, 329.63], [523.25, 659.25, 587.33, 523.25, 493.88]],
        [110.00, [196, 220, 261.63, 329.63],    [493.88, 523.25, 659.25, 587.33, 440]],
        [73.42,  [174.61, 220, 261.63, 329.63], [440, 523.25, 587.33, 523.25, 440]],
        [98.00,  [174.61, 196, 246.94, 329.63], [392, 493.88, 587.33, 523.25, 493.88]],
        [87.31,  [174.61, 220, 261.63, 329.63], [523.25, 659.25, 783.99, 659.25, 523.25]],
        [82.41,  [164.81, 196, 246.94, 293.66], [493.88, 587.33, 659.25, 587.33, 493.88]],
        [73.42,  [146.83, 174.61, 220, 261.63], [440, 523.25, 659.25, 587.33, 523.25]],
        [98.00,  [196, 246.94, 293.66, 349.23], [587.33, 523.25, 493.88, 440, 392]]
      ][n % 8];
      [0, 0.675, 1.35, 2.25, 2.925].forEach(function (b, k) {
        SN[1].forEach(function (f, j) { mHarpVoice(f, at(b + j * 0.02), 0.72 * r, 0.032, -0.34 + j * 0.22); });
        mKalimbaVoice(SN[2][k], at(b + 0.225), 0.8 * r, 0.046, k % 2 ? 0.38 : -0.36);
      });
      mBassVoice(SN[0], at(0), 1.3 * r, 0.11); mBassVoice(SN[0] * 1.5, at(1.35), 0.42 * r, 0.09); mBassVoice(SN[0], at(1.8), 1.3 * r, 0.105); mBassVoice(SN[0] * 1.5, at(3.15), 0.42 * r, 0.085);
      [0, 0.675, 1.35, 2.25, 2.7].forEach(function (b, k) { mRimVoice(at(b), 0.036, k % 2 ? 0.32 : -0.28); });
      for (i = 0; i < 8; i++) mHatVoice(at(i * 0.45), i % 2 ? 0.02 : 0.012, false, -0.32);
    } else if (tr === "aurora") {     /* NEW · Aurora Dream: wide cosmic pads + sparkling celesta droplets */
      var AU = [
        [77.78, [155.56, 196, 233.08, 293.66, 349.23], [622.25, 783.99, 932.33, 698.46, 587.33]],
        [65.41, [130.81, 155.56, 196, 233.08, 293.66], [587.33, 622.25, 783.99, 587.33, 466.16]],
        [103.83,[207.65, 261.63, 311.13, 392, 466.16], [622.25, 698.46, 830.61, 783.99, 622.25]],
        [116.54,[233.08, 293.66, 349.23, 392, 466.16], [587.33, 698.46, 783.99, 698.46, 587.33]]
      ][n % 4];
      mPadVoice(AU[1], at(0), 4.1 * r, 0.022, n % 8 >= 4 ? 1650 : 1200, 0.88);
      mBassVoice(AU[0], at(0), 3.9 * r, 0.085);
      [0.3, 1.05, 1.85, 2.55, 3.2].forEach(function (b, k) {
        var mult = (n % 8 >= 4 && k === 2) ? 2 : 1;
        mBellVoice(AU[2][k] * mult, at(b), 1.85 * r, 0.036, -0.56 + k * 0.28);
      });
    } else if (tr === "rainy") {      /* NEW · Rainy Café: gentle stereo rain + cozy jazz Rhodes + soft brush pulse */
      var RN = [
        [73.42,  [146.83, 174.61, 220, 261.63, 329.63],[523.25, 587.33, 659.25, 523.25]],
        [98.00,  [174.61, 246.94, 293.66, 329.63, 392],[587.33, 659.25, 493.88, 523.25]],
        [65.41,  [164.81, 196, 246.94, 293.66, 329.63],[659.25, 587.33, 523.25, 493.88]],
        [110.00, [196, 220, 261.63, 311.13, 392],      [523.25, 493.88, 440, 392]]
      ][n % 4];
      mRainBed(at(0), 3.75 * r, 0.022);
      RN[1].forEach(function (f, k) {
        mRhodesVoice(f, at(0.04 + k * 0.03), 2.3 * r, 0.032, -0.36 + k * 0.18);
        mRhodesVoice(f, at(2.1 + k * 0.025), 1.45 * r, 0.024, 0.34 - k * 0.17);
      });
      [0.45, 1.35, 2.25, 3.05].forEach(function (b, k) {
        var f0 = RN[2][(k + (n >= 4 ? 1 : 0)) % 4];
        mBellVoice(f0, at(b), 1.35 * r, 0.028, k % 2 ? 0.46 : -0.46);
      });
      mBassVoice(RN[0], at(0), 1.7 * r, 0.095); mBassVoice(RN[0] * 1.25, at(1.8), 1.5 * r, 0.08);
      mKickVoice(at(0), 0.095); mKickVoice(at(2.025), 0.075);
      [0.45, 0.9, 1.35, 2.25, 2.7, 3.15].forEach(function (b, k) { mHatVoice(at(b), 0.016, k === 2 || k === 5, k % 2 ? 0.28 : -0.28); });
    } else if (tr === "sitarglow") {  /* NEW · Sitar Twilight: serene Raag Yaman + warm tanpura + mellow tabla */
      var SG = [293.66, 329.63, 369.99, 415.30, 440, 493.88, 554.37, 587.33];
      var SGP = [
        [2, 3, 4, 5, 4, 3, 2, 1], [0, 2, 4, 6, 5, 4, 3, 2],
        [4, 5, 6, 7, 6, 5, 4, 3], [5, 4, 3, 2, 1, 2, 0, 0],
        [2, 4, 5, 7, 6, 5, 4, 2], [3, 4, 6, 5, 4, 3, 2, 1],
        [4, 6, 7, 6, 5, 4, 2, 3], [4, 3, 2, 1, 0, 1, 2, 0]
      ][n % 8];
      mPadVoice([73.42, 110, 146.83], at(0), 3.9 * r, 0.024, 920, 0.72);
      for (i = 0; i < 8; i++) {
        var sf = SG[SGP[i]], prevF = i > 0 ? SG[SGP[i - 1]] : sf * 0.94;
        mSitarVoice(sf, at(i * 0.45), 0.85 * r, 0.056, i % 2 ? 0.34 : -0.34, i % 2 === 0 ? prevF : 0);
        if (i === 0 || i === 4) mHarpVoice(sf * 2, at(i * 0.45 + 0.05), 0.95 * r, 0.024, i === 0 ? -0.48 : 0.48);
      }
      mTablaVoice(at(0), 110, 84, 0.125, -0.22); mTablaVoice(at(0.9), 293.66, 286, 0.055, 0.28);
      mTablaVoice(at(1.8), 104, 82, 0.115, -0.22); mTablaVoice(at(2.475), 329.63, 318, 0.048, 0.3);
      mTablaVoice(at(2.925), 293.66, 288, 0.052, 0.24);
      if (n % 2 === 0) mBellVoice(1174.66, at(0), 2.1 * r, 0.022, 0.46);
    } else if (tr === "marimba") {    /* NEW · Coral Marimba: joyful wooden marimba + sunny island bounce */
      var MR = [
        [87.31,  [349.23, 440, 523.25, 659.25, 698.46, 783.99], [0, 2, 3, 2, 4, 3, 2, 1]],
        [98.00,  [392, 493.88, 587.33, 659.25, 783.99, 880],    [0, 2, 4, 3, 2, 1, 2, 3]],
        [82.41,  [329.63, 392, 493.88, 587.33, 659.25, 783.99], [1, 3, 4, 5, 4, 3, 2, 0]],
        [110.00, [329.63, 440, 523.25, 587.33, 659.25, 783.99], [0, 1, 2, 4, 3, 2, 1, 0]],
        [87.31,  [349.23, 440, 523.25, 659.25, 783.99, 880],    [2, 3, 5, 4, 3, 2, 4, 3]],
        [98.00,  [392, 493.88, 587.33, 739.99, 783.99, 880],    [1, 2, 4, 5, 4, 2, 3, 1]],
        [130.81, [329.63, 392, 523.25, 659.25, 783.99, 987.77], [2, 4, 5, 4, 3, 2, 1, 2]],
        [98.00,  [293.66, 392, 493.88, 587.33, 659.25, 783.99], [4, 3, 2, 1, 2, 3, 1, 0]]
      ][n % 8];
      for (i = 0; i < 8; i++) {
        var mf0 = MR[1][MR[2][i]];
        mKalimbaVoice(mf0, at(i * 0.45), 0.48 * r, 0.085, i % 2 ? 0.38 : -0.38);
        if (i % 2 === 1) { mKalimbaVoice(MR[1][0], at(i * 0.45), 0.34 * r, 0.04, -0.28); mKalimbaVoice(MR[1][1], at(i * 0.45), 0.34 * r, 0.04, 0.28); }
      }
      [0, 1.125, 1.8, 2.925].forEach(function (b, k) { mBassVoice(MR[0] * (k === 3 ? 1.5 : 1), at(b), 0.55 * r, 0.115); });
      mKickVoice(at(0), 0.13); mKickVoice(at(1.8), 0.115);
      [0.45, 0.9, 1.35, 2.25, 2.7, 3.15].forEach(function (b, k) { mHatVoice(at(b), k % 2 ? 0.024 : 0.014, false, k % 2 ? 0.34 : -0.34); });
      mRimVoice(at(0.9), 0.045, 0.30); mRimVoice(at(2.7), 0.045, -0.30);
    } else if (tr === "palace") {     /* LUDO · royal raga: warm stereo tanpura, sitar & tabla */
      var PS = [293.66, 311.13, 369.99, 392, 440, 466.16, 523.25, 587.33];
      var PH = [[0, 2, 3, 4, 3, 2, 1, 0], [4, 5, 4, 3, 2, 3, 1, 0], [2, 3, 4, 6, 5, 4, 3, 2], [7, 6, 5, 4, 3, 2, 1, 0]][n % 4];
      mPadVoice([73.42, 110, 146.83], at(0), 3.8 * r, 0.022, 980, 0.65);
      for (i = 0; i < 8; i++) {
        mSitarVoice(PS[PH[i]], at(i * 0.45), 0.68 * r, 0.058, i % 2 ? 0.34 : -0.34);
        if (i % 2 === 0) mHarpVoice(PS[PH[i]] * 2, at(i * 0.45 + 0.02), 0.45 * r, 0.024, i % 4 ? 0.42 : -0.42);
      }
      mTablaVoice(at(0), 108, 84, 0.13, -0.2); mTablaVoice(at(1.8), 106, 82, 0.13, -0.2);
      mTablaVoice(at(0.9), 293.66, 286, 0.06, 0.28); mTablaVoice(at(2.7), 293.66, 286, 0.06, 0.28);
    } else if (tr === "festival") {   /* LUDO · bouncy party groove */
      var FR = [[130.81, 261.63, 329.63, 392], [98, 196, 246.94, 293.66], [110, 220, 261.63, 329.63], [87.31, 174.61, 220, 261.63]][n % 4];
      var FM = [0, 2, 1, 3, 2, 1, 3, 2];
      for (i = 0; i < 8; i++) {
        if (i % 2 === 0) { mBassVoice(FR[0], at(i * 0.45), 0.42 * r, 0.105); mKickVoice(at(i * 0.45), 0.11); }
        else { mRhodesVoice(FR[1], at(i * 0.45), 0.24 * r, 0.028, -0.34); mRhodesVoice(FR[2], at(i * 0.45), 0.24 * r, 0.026, 0); mRhodesVoice(FR[3], at(i * 0.45), 0.24 * r, 0.026, 0.34); mHatVoice(at(i * 0.45), 0.022, false, 0.3); }
        mKalimbaVoice(FR[FM[i] === 0 ? 1 : FM[i]] * (i % 4 === 3 ? 4 : 2), at(i * 0.45 + 0.225), 0.34 * r, 0.055, i % 2 ? 0.38 : -0.38);
      }
    } else if (tr === "jungle") {     /* SNAKES · marimba pentatonic + tribal stereo percussion */
      var JN = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
      var JP = [[0, 2, 4, 2, 3, 1, 2, 4], [1, 3, 4, 5, 4, 3, 2, 0], [2, 4, 5, 6, 5, 4, 3, 2], [4, 3, 2, 1, 2, 0, 1, 3]][n % 4];
      mPadVoice([110, 164.81], at(0), 3.8 * r, 0.018, 920, 0.55);
      for (i = 0; i < 8; i++) {
        mKalimbaVoice(JN[JP[i]], at(i * 0.45), 0.5 * r, 0.082, i % 2 ? 0.38 : -0.38);
        if (i % 2) mHatVoice(at(i * 0.45 + 0.22), 0.02, false, i % 4 === 1 ? 0.38 : -0.38);
      }
      [0, 0.9, 1.35, 2.25, 2.7, 3.15].forEach(function (d, k) { mTablaVoice(at(d), k % 2 ? 96 : 114, k % 2 ? 72 : 84, 0.135, k % 2 ? 0.26 : -0.26); });
    } else if (tr === "serpent") {    /* SNAKES · creeping minor bass, eerie hiss-tone */
      var SB = [[110, 130.81, 123.47, 98], [103.83, 123.47, 116.54, 92.5], [98, 116.54, 110, 87.31], [110, 138.59, 130.81, 98]][n % 4];
      var SQ = [0, 1, 2, 1, 0, 2, 3, 1];
      for (i = 0; i < 8; i++) { mBassVoice(SB[SQ[i]], at(i * 0.45), 0.36 * r, 0.105); if (i % 3 === 1) mBellVoice(SB[0] * 4, at(i * 0.45 + 0.2), 0.35 * r, 0.02, i % 2 ? 0.48 : -0.48); }
      mPadVoice([220, 261.63, 311.13], at(0.2), 3.4 * r, 0.016, 860, 0.72);
    } else if (tr === "mehfil") {     /* LUDO · harmonium drone + tabla */
      var MF = [261.63, 277.18, 311.13, 349.23, 392, 415.3, 466.16, 523.25];
      var MFP = [[4, 3, 2, 3, 0, 2, 3, 4], [5, 4, 3, 2, 3, 2, 0, 0], [4, 5, 6, 5, 4, 3, 2, 3], [3, 2, 3, 0, 2, 1, 0, 0]][n % 4];
      mPadVoice([65.41, 98, 130.81], at(0), 3.8 * r, 0.02, 900, 0.62);
      for (i = 0; i < 8; i++) {
        mNote(MF[MFP[i]], t + i * 0.45, 0.52, "sawtooth", 0.032, 0.03, i % 2 ? 0.26 : -0.26, 0.42);
        mNote(MF[MFP[i]] * 2, t + i * 0.45, 0.32, "sine", 0.018, 0.01, 0, 0.35);
        if (i % 4 === 0) mTablaVoice(at(i * 0.45), 104, 80, 0.13, -0.22); else if (i % 2 === 0) mTablaVoice(at(i * 0.45), 330, 315, 0.055, 0.26);
      }
    } else if (tr === "carnival") {   /* LUDO · oom-pah polka */
      var CRr = [130.81, 98, 87.31, 98][n % 4], CRc = [[261.63, 329.63, 392], [246.94, 293.66, 392], [220, 261.63, 349.23], [246.94, 293.66, 392]][n % 4];
      var CRm = [523.25, 587.33, 659.25, 698.46, 783.99, 880], CRp = [0, 2, 4, 2, 1, 3, 2, 0];
      for (i = 0; i < 8; i++) {
        if (i % 2 === 0) mBassVoice(CRr, at(i * 0.45), 0.3 * r, 0.11);
        else CRc.forEach(function (f, k) { mRhodesVoice(f, at(i * 0.45), 0.22 * r, 0.026, -0.32 + k * 0.32); });
        mKalimbaVoice(CRm[CRp[i]], at(i * 0.45 + 0.22), 0.3 * r, 0.055, i % 2 ? 0.34 : -0.34);
      }
    } else if (tr === "baroque") {    /* LUDO · harpsichord arpeggios */
      ch = [[220, 261.63, 329.63], [196, 246.94, 293.66], [174.61, 220, 261.63], [164.81, 207.65, 246.94]][n % 4];
      for (i = 0; i < 16; i++) { var bf = ch[[0, 1, 2, 1][i % 4]] * (i % 8 > 3 ? 4 : 2); mHarpVoice(bf, at(i * 0.225), 0.32 * r, 0.048, (i % 4 - 1.5) * 0.28); }
      mBassVoice(ch[0] / 2, at(0), 1.65 * r, 0.085); mBassVoice(ch[2] / 2, at(1.8), 1.65 * r, 0.075);
    } else if (tr === "bazaar") {     /* LUDO · phrygian plucks + 3-3-2 hand drum */
      var BZ = [293.66, 311.13, 369.99, 392, 440, 466.16, 523.25, 587.33], BZP = [[0, 1, 2, 1, 0, 2, 3, 2], [4, 3, 2, 1, 2, 1, 0, 0], [2, 3, 4, 5, 4, 3, 2, 1], [5, 4, 3, 2, 1, 2, 0, 0]][n % 4];
      mPadVoice([73.42, 146.83], at(0), 3.8 * r, 0.02, 850, 0.55);
      for (i = 0; i < 8; i++) mHarpVoice(BZ[BZP[i]], at(i * 0.45), 0.52 * r, 0.064, i % 2 ? 0.36 : -0.36);
      [0, 3, 6].forEach(function (b) { mTablaVoice(at(b * 0.45), 112, 84, 0.135, -0.22); });
      [1.5, 2.5, 4.5, 5.5, 7].forEach(function (b) { mRimVoice(at(b * 0.45), 0.048, 0.32); });
    } else if (tr === "holi") {       /* LUDO · bright pentatonic dance */
      var HL = [392, 440, 493.88, 587.33, 659.25, 783.99, 880, 987.77], HP = [[0, 2, 4, 2, 3, 5, 4, 2], [1, 3, 5, 3, 4, 6, 5, 3], [2, 4, 6, 4, 5, 7, 6, 4], [0, 3, 5, 3, 2, 4, 1, 0]][n % 4];
      for (i = 0; i < 8; i++) {
        mKalimbaVoice(HL[HP[i]], at(i * 0.45), 0.42 * r, 0.072, i % 2 ? 0.36 : -0.36);
        mHarpVoice(HL[HP[i]] / 2, at(i * 0.45 + 0.225), 0.26 * r, 0.036, 0);
        if (i % 2 === 0) mKickVoice(at(i * 0.45), 0.14); else mHatVoice(at(i * 0.45), 0.026, false, 0.30);
      }
    } else if (tr === "cobra") {      /* SNAKES · snake-charmer pungi */
      var CB = [329.63, 349.23, 415.3, 440, 493.88, 523.25, 587.33, 659.25], CBP = [[0, 2, 3, 2], [4, 3, 2, 1], [2, 3, 4, 3], [5, 4, 2, 0]][n % 4];
      mPadVoice([82.41, 123.47], at(0), 3.8 * r, 0.024, 920, 0.6);
      for (i = 0; i < 4; i++) { var cf = CB[CBP[i]]; mSitarVoice(cf, at(i * 0.9), 0.95 * r, 0.048, i % 2 ? 0.32 : -0.32); mNote(cf * 2, t + i * 0.9 + 0.25, 0.55, "sine", 0.018, 0.1, i % 2 ? -0.25 : 0.25, 0.45); }
      mTablaVoice(at(0), 108, 82, 0.115, -0.22); mTablaVoice(at(1.8), 108, 82, 0.115, -0.22); mTablaVoice(at(2.7), 165, 148, 0.07, 0.26);
    } else if (tr === "swamp") {      /* SNAKES · murky drone, bubbles & croaks */
      mPadVoice([55, 82.41, 110], at(0), 3.9 * r, 0.024, 620, 0.72);
      for (i = 0; i < 6; i++) mBellVoice(320 + Math.random() * 580, at(0.15 + Math.random() * 3.2), 0.18 * r, 0.032, (Math.random() - 0.5) * 0.95);
      if (n % 2) mNote(110, t + 1 + Math.random() * 1.5, 0.2, "triangle", 0.055, 0.01, -0.38, 0.35);
      mBassVoice(98, at(0.5), 0.6 * r, 0.06); mBassVoice(87.31, at(2.3), 0.8 * r, 0.06);
    } else if (tr === "temple") {     /* SNAKES · gong & bells */
      var TM = [523.25, 587.33, 698.46, 783.99, 880, 1046.5];
      mPadVoice([49, 98, 146.83], at(0), 3.9 * r, 0.024, 820, 0.82);
      mBellVoice(196, at(0), 3.2 * r, 0.075, 0);
      [0.9, 1.8, 2.7].forEach(function (d, k) { var bf2 = TM[(n * 2 + k * 2) % TM.length]; mBellVoice(bf2, at(d), 1.8 * r, 0.048, k === 1 ? -0.48 : 0.48); });
    } else if (tr === "stealth") {    /* SNAKES · tense staccato pulse */
      var ST0 = [55, 55, 58.27, 49][n % 4];
      for (i = 0; i < 8; i++) { mBassVoice(ST0 * (i % 4 === 3 ? 1.5 : 1), at(i * 0.45), 0.2 * r, 0.11); if (i % 2) mHatVoice(at(i * 0.45 + 0.22), 0.018, false, i % 4 === 1 ? 0.36 : -0.36); }
      mPadVoice([ST0 * 4, ST0 * 6], at(1.8), 1.8 * r, 0.018, 950, 0.65);
    } else if (tr === "monsoon") {    /* SNAKES · soothing stereo rain, warm pad & harp droplets */
      var MN = [293.66, 349.23, 392, 440, 523.25, 587.33];
      mRainBed(at(0), 3.75 * r, 0.026);
      mPadVoice([110, 164.81, 220], at(0), 3.9 * r, 0.022, 960, 0.78);
      for (i = 0; i < 4; i++) mHarpVoice(MN[(n * 2 + i * 2) % MN.length], at(0.35 + i * 0.85), 1.55 * r, 0.048, -0.48 + i * 0.32);
    } else if (tr === "synthwave") {  /* neon 80s drive */
      var SW = [[55, [220, 261.63, 329.63]], [43.65, [174.61, 220, 261.63]], [65.41, [261.63, 329.63, 392]], [49, [196, 246.94, 293.66]]][n % 4];
      for (i = 0; i < 16; i++) {
        mNote(SW[0] * (i % 4 === 2 ? 2 : 1), t + i * 0.225, 0.21, "sawtooth", 0.052, 0.004, 0, 0.15);
        if (i % 2) mRhodesVoice(SW[1][[0, 1, 2, 1][(i >> 1) % 4] % 3] * 2, at(i * 0.225), 0.28 * r, 0.032, i % 4 === 1 ? -0.45 : 0.45);
      }
      mPadVoice(SW[1], at(0), 3.8 * r, 0.022, 1500, 0.72);
      mKickVoice(at(0), 0.125); mKickVoice(at(1.8), 0.125);
    } else if (tr === "jazz") {       /* lounge ii-V-I walk */
      var JZ = [[73.42, [293.66, 349.23, 440, 523.25]], [98, [246.94, 293.66, 349.23, 392]], [65.41, [261.63, 329.63, 392, 493.88]], [55, [277.18, 329.63, 392, 440]]][n % 4];
      for (i = 0; i < 4; i++) {
        mBassVoice(JZ[0] * [1, 1.25, 1.5, 1.33][i], at(i * 0.9), 0.82 * r, 0.105);
        mRhodesVoice(JZ[1][(n + i) % 4] * 2, at(0.45 + i * 0.9), 0.7 * r, 0.036, i % 2 ? 0.38 : -0.38);
        mHatVoice(at(i * 0.9), 0.02, false, 0.34); mHatVoice(at(i * 0.9 + 0.6), 0.015, i % 2 === 1, 0.34);
      }
      [0.675, 2.475].forEach(function (d) { JZ[1].forEach(function (f, k) { mRhodesVoice(f, at(d + k * 0.015), 0.75 * r, 0.026, -0.32 + k * 0.21); }); });
    } else if (tr === "musicbox") {   /* celesta lullaby */
      var MB = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66], MBP = [[0, 2, 4, 2, 3, 1, 2, 0], [1, 3, 5, 3, 4, 2, 3, 1], [2, 4, 6, 4, 5, 3, 4, 2], [0, 3, 4, 3, 2, 1, 0, 0]][n % 4];
      mPadVoice([130.81, 196, 261.63], at(0), 3.9 * r, 0.018, 1050, 0.78);
      for (i = 0; i < 8; i++) mBellVoice(MB[MBP[i]], at(i * 0.45), 1.35 * r, 0.048, -0.42 + (i % 4) * 0.28);
    } else if (tr === "tropical") {   /* steel-drum calypso */
      var TR = [523.25, 587.33, 659.25, 783.99, 880, 1046.5], TRP = [[0, 2, 4, 2, 3, 1, 2, 4], [1, 3, 5, 4, 3, 2, 1, 2], [4, 3, 2, 3, 4, 5, 4, 2], [0, 1, 2, 4, 3, 2, 1, 0]][n % 4];
      for (i = 0; i < 8; i++) mKalimbaVoice(TR[TRP[i]], at(i * 0.45), 0.46 * r, 0.068, i % 2 ? 0.36 : -0.36);
      [0, 1.5, 3, 4, 5.5, 7].forEach(function (b) { mBassVoice(b % 3 ? 98 : 130.81, at(b * 0.45), 0.34 * r, 0.105); });
      [1, 3, 5, 7].forEach(function (b) { mHatVoice(at(b * 0.45), 0.022, false, 0.30); });
    } else if (tr === "folk") {       /* acoustic strum */
      var FK = [[196, 246.94, 293.66, 392], [196, 261.63, 329.63, 392], [146.83, 220, 293.66, 369.99], [164.81, 246.94, 329.63, 392]][n % 4];
      [0, 2, 3, 5, 6].forEach(function (b) { FK.forEach(function (f, k) { mHarpVoice(f, at(b * 0.45 + k * 0.022), 0.85 * r, 0.036, -0.34 + k * 0.22); }); });
      mBassVoice(FK[0] / 2, at(0), 0.65 * r, 0.1); mBassVoice(FK[0] / 2, at(1.8), 0.65 * r, 0.09);
      mRimVoice(at(0.9), 0.032, 0.26); mRimVoice(at(2.7), 0.032, -0.26);
    } else if (tr === "epic") {
      ch = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]][n % 4];
      mPadVoice(ch.map(function (f) { return f / 2; }), at(0), 3.8 * r, 0.026, 1450, 0.72);
      for (i = 0; i < 8; i++) { mBassVoice(ch[0] / 4, at(i * 0.45), 0.42 * r, 0.105); mHarpVoice(ch[i % 3] * 2, at(i * 0.45 + 0.225), 0.45 * r, 0.04, i % 2 ? 0.38 : -0.38); }
      mKickVoice(at(0), 0.15); mKickVoice(at(1.8), 0.14);
    } else if (tr === "arcade") {
      ch = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]][n % 4];
      for (i = 0; i < 16; i++) mNote(ch[[0, 1, 2, 1][i % 4]] * (i % 8 > 3 ? 4 : 2), t + i * 0.225, 0.2, "square", 0.026, 0.005, (i % 4 - 1.5) * 0.24, 0.18, 0.14);
      for (i = 0; i < 4; i++) { mBassVoice(ch[0] / 2, at(i * 0.9), 0.52 * r, 0.095); mKickVoice(at(i * 0.9), 0.1); }
    } else if (tr === "zen") {
      var PN = [196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25];
      mPadVoice([98, 146.83, 196], at(0), 4.0 * r, 0.024, 900, 0.85);
      for (i = 0; i < 4; i++) {
        var zf = PN[(n * 3 + i * 2) % PN.length];
        mHarpVoice(zf, at(0.25 + i * 0.85), 2.1 * r, 0.048, -0.48 + i * 0.32);
        if (i === 1 || i === 3) mBellVoice(zf * 2, at(0.65 + i * 0.85), 1.9 * r, 0.022, i === 1 ? 0.5 : -0.5);
      }
    } else if (tr === "space") {
      ch = [[130.81, 196, 261.63], [116.54, 174.61, 233.08], [103.83, 155.56, 207.65], [123.47, 185, 246.94]][n % 4];
      mPadVoice(ch, at(0), 4.1 * r, 0.026, 1300, 0.88);
      for (i = 0; i < 3; i++) mBellVoice(ch[i] * 4, at(0.55 + i * 1.1), 1.95 * r, 0.028, (i - 1) * 0.52);
    } else {                          /* chill (☕ Lofi) · cozy stereo Rhodes + soft lofi beat */
      ch = MUS_CH[n % 4];
      mPadVoice(ch.map(function (f) { return f / 2; }), at(0), 3.9 * r, 0.02, 1020, 0.68);
      ch.forEach(function (f, k) { mRhodesVoice(f, at(0.02 + k * 0.028), 2.2 * r, 0.036, -0.34 + k * 0.34); });
      for (i = 0; i < 8; i++) mRhodesVoice(ch[i % 3] * (i % 4 === 3 ? 3 : 2), at(i * 0.45), 0.9 * r, 0.032, i % 2 ? 0.36 : -0.36);
      mBassVoice(ch[0] / 4, at(0), 1.7 * r, 0.095); mBassVoice(ch[0] / 4, at(1.8), 1.6 * r, 0.085);
      mKickVoice(at(0), 0.115); mKickVoice(at(2.025), 0.095);
      mRimVoice(at(0.9), 0.04, 0.24); mRimVoice(at(2.7), 0.04, -0.24);
      for (i = 0; i < 8; i++) mHatVoice(at(i * 0.45), i % 2 ? 0.018 : 0.011, false, -0.3);
    }
  }
  function musTick() {
    var a = audio(); if (!a || !MUSIC || a.state !== "running") return;
    var now = a.currentTime;
    if (!musNextAt || musNextAt < now - 0.12) musNextAt = now + 0.05;
    while (musNextAt < now + 0.32) {
      musicBar(musNextAt);
      musNextAt += musInterval / 1000;
    }
  }
  var agEndgame = false, musInterval = 3600, hbT = 0, musDuckUntil = 0, musDuckT = 0;
  function duckMusic(ms) {
    if (!AC || !MUSIC || P.mute || !audioDynOn()) return;
    var until = Date.now() + (ms || 900);
    if (until > musDuckUntil) musDuckUntil = until;
    try {
      var curG = musicGain();
      if (curG > 0.01) MUSIC.gain.setTargetAtTime(curG * 0.40, AC.currentTime, 0.035);
    } catch (e) { }
    clearTimeout(musDuckT);
    musDuckT = setTimeout(function () {
      if (Date.now() >= musDuckUntil - 20) { musDuckUntil = 0; musicSync(); }
    }, (ms || 900) + 40);
  }
  var PENTA_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  function playHopSfx(stepIdx, pan) {
    if (P.mute || document.hidden) return false;
    var p = +pan || 0;
    if (!audioDynOn()) return playSfx("move", p);
    var a = audio(); if (!a) return false;
    unlockAudio();
    try {
      var f = PENTA_HZ[Math.max(0, stepIdx | 0) % PENTA_HZ.length];
      tone(f, 78, "triangle", 0.145, 0, 0, p, 0.16);
      tone(f * 1.5, 58, "sine", 0.06, 26, 0, p + (p >= 0 ? -0.1 : 0.1), 0.22);
    } catch (e) { return false; }
    return true;
  }
  function hbPulse() {
    if (!agEndgame || !audioDynOn() || P.mute || agPaused || document.hidden || !document.documentElement.classList.contains("ag-game-on")) return;
    try { tone(92, 95, "sine", 0.09, 0, 62, -0.06, 0.12); tone(78, 120, "sine", 0.075, 195, 52, 0.06, 0.12); } catch (e) { }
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
    if (!next) musSkipClimax = false;
    musicSync();
    if (isAutoTrack()) emit("music");
    syncEndgameHeartbeat();
  }
  function musicSync() {
    var a = audio(); if (!a || !MUSIC) return;
    var gameOn = document.documentElement.classList.contains("ag-game-on"), prev = musPrev();
    var extMusic = !!(document.body && document.body.classList.contains("music-playing"));
    var want = (((+P.music || 0) > 0 && gameOn) || prev) && !extMusic && !P.mute && !agPaused && !document.hidden;
    var curTrSync = trackNow();
    var wantMs = barMsFor(curTrSync, !!(agEndgame && audioDynOn() && gameOn && !prev));
    var duckF = (Date.now() < musDuckUntil && audioDynOn()) ? 0.40 : 1;
    try { MUSIC.gain.setTargetAtTime(want ? musicGain() * duckF : 0, a.currentTime, want ? 0.16 : 0.08); } catch (e) { }
    if (want) {
      if (a.state !== "running") { unlockAudio(); if (musT) { clearInterval(musT); musT = 0; } musNextAt = 0; syncEndgameHeartbeat(); return; }
      if (musInterval !== wantMs) {
        musInterval = wantMs;
        var dt = Math.max(0.18, Math.min(0.55, (wantMs / 1000) * 0.09375));
        try {
          if (musDelL) musDelL.delayTime.setTargetAtTime(dt, a.currentTime, 0.15);
          if (musDelR) musDelR.delayTime.setTargetAtTime(dt, a.currentTime, 0.15);
        } catch (e) { }
      }
      if (!musT) {
        musNextAt = 0;
        musTick();
        musT = setInterval(musTick, 120);
      }
    } else if (musT || musBus) {
      if (musT) { clearInterval(musT); musT = 0; }
      musNextAt = 0;
      clearMusBus(0.06);
    }
    syncEndgameHeartbeat();
  }
  function setMusic(v) {
    v = Math.max(0, Math.min(100, Math.round(+v) || 0));
    if (v <= 0) musPrevUntil = 0;
    P.music = v; savePrefs(); if ((v > 0) && !AC) audio(); musicSync();
    return v;
  }
  setInterval(function () { if (AC) musicSync(); }, 1000);
  var forcePack = null, NOISE = null;
  var PARTIAL_PK = { velvet: 1, glass: 1, cyber: 1, zenbell: 1, sitar: 1, raindrop: 1, harp: 1, toy: 1, royal: 1, marimba: 1, tabla: 1, jungle: 1, bubble: 1, cartoon: 1, spooky: 1 };
  function sfxRoute(src, pan, revAmt) {
    var a = AC; if (!a || !MASTER) return;
    var tap = src;
    var pn = createPannerNode(a, pan);
    if (pn) { src.connect(pn); tap = pn; }
    tap.connect(MASTER);
    var ra = revAmt == null ? 0.16 : revAmt;
    if (ra > 0 && SFX_REV) {
      var rg = a.createGain(); rg.gain.value = ra;
      tap.connect(rg); rg.connect(SFX_REV);
    }
  }
  /* layered-partial voices for the extra sound packs: [freq ratio, wave, gain, decay multiplier] */
  function toneP(pk, f, ms, type, vol, delay, to, pan, revAmt) {
    var a = AC, k = 1 / effSpeed(), t = a.currentTime + ((delay || 0) * k) / 1000, d = (ms * k) / 1000, v = vol || 0.2, parts, gm = 1, i, o, g, p, dd, pv;
    switch (pk) {
      case "velvet": parts = [[1, "sine", 1, 1.15], [1.003, "triangle", 0.45, 0.95], [3, "sine", 0.16, 0.38]]; d = Math.max(d, 0.24); gm = 0.88; break;
      case "glass": parts = [[1, "sine", 1, 1.35], [2.756, "sine", 0.34, 0.72], [5.404, "sine", 0.14, 0.42]]; f *= 1.32; if (to) to *= 1.32; d = Math.max(d, 0.28); gm = 0.82; break;
      case "cyber": parts = [[1, "sawtooth", 0.72, 0.85], [1.5, "triangle", 0.42, 0.65], [2.01, "sine", 0.26, 0.5]]; if (!to) to = f * 1.24; d = Math.max(d * 0.9, 0.11); gm = 0.75; break;
      case "zenbell": parts = [[1, "sine", 1, 1.65], [1.007, "sine", 0.85, 1.65], [2.78, "sine", 0.24, 0.95]]; f *= 0.88; if (to) to *= 0.88; d = Math.max(d * 1.2, 0.38); gm = 0.78; break;
      case "sitar": parts = [[1, "sawtooth", 0.68, 1.05], [2, "triangle", 0.42, 0.7], [3.01, "sine", 0.24, 0.45]]; if (!to) to = f * 1.03; d = Math.max(d, 0.26); gm = 0.82; break;
      case "raindrop": parts = [[1, "sine", 1, 0.95], [2.02, "sine", 0.35, 0.48], [4.05, "sine", 0.14, 0.25]]; if (!to) to = f * 1.68; d = Math.min(Math.max(d, 0.11), 0.24); gm = 0.92; break;
      case "harp": parts = [[1, "triangle", 1, 1], [2, "sine", 0.3, 0.55]]; d = Math.max(d, 0.32); gm = 0.9; break;
      case "toy": parts = [[1, "sine", 1, 0.8], [4.2, "sine", 0.3, 0.25]]; f *= 1.25; if (to) to *= 1.25; d = Math.max(d * 0.85, 0.12); break;
      case "royal": parts = [[1, "sine", 1, 1.5], [2.76, "sine", 0.4, 0.8], [5.4, "sine", 0.16, 0.4]]; d = Math.max(d, 0.3); gm = 0.8; break;
      case "marimba": parts = [[1, "sine", 1, 0.9], [4, "sine", 0.3, 0.22]]; f *= 0.8; if (to) to *= 0.8; d = Math.min(Math.max(d, 0.1), 0.34); break;
      case "tabla": parts = [[1, "sine", 1, 1], [2.3, "triangle", 0.25, 0.25]]; f *= 0.45; to = f * 0.55; d = Math.min(Math.max(d * 0.8, 0.09), 0.3); gm = 1.3; break;
      case "jungle": parts = [[1, "triangle", 1, 0.55], [3, "sine", 0.25, 0.2]]; f *= 0.85; if (to) to *= 0.85; d = Math.max(d * 0.6, 0.08); break;
      case "bubble": parts = [[1, "sine", 1, 1]]; to = f * 1.9; d = Math.min(Math.max(d, 0.08), 0.2); break;
      case "cartoon": parts = [[1, "triangle", 1, 1], [1.5, "sine", 0.22, 0.6]]; if (!to) to = f * 1.5; break;
      default: parts = [[1, "sine", 1, 1.3], [1.012, "sine", 0.8, 1.3]]; f *= 0.75; if (to) to *= 0.75; d *= 1.3; gm = 0.9;   /* spooky */
    }
    var basePan = +pan || 0, maxF = Math.min(18000, (a.sampleRate || 44100) * 0.45);
    for (i = 0; i < parts.length; i++) {
      p = parts[i]; dd = d * p[3];
      var f0p = Math.max(20, Math.min(maxF, f * p[0]));
      o = a.createOscillator(); g = a.createGain(); o.type = p[1]; o.frequency.setValueAtTime(f0p, t);
      if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, Math.min(maxF, to * p[0])), t + dd);
      pv = Math.max(v * p[2] * gm, 0.0002);
      var attP = Math.min(0.008, dd * 0.35);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pv, t + attP); g.gain.exponentialRampToValueAtTime(0.0001, t + dd);
      o.connect(g);
      var widePk = (pk === "velvet" || pk === "glass" || pk === "cyber" || pk === "zenbell" || pk === "sitar" || pk === "raindrop");
      var spreadAmt = widePk ? 0.28 : 0.14;
      var pSpread = parts.length > 1 ? (i === 0 ? basePan : basePan + (i % 2 ? spreadAmt : -spreadAmt)) : basePan;
      sfxRoute(g, pSpread, revAmt != null ? revAmt : (pk === "zenbell" || pk === "glass" || pk === "velvet" || pk === "royal" || pk === "harp" || pk === "spooky" ? 0.36 : 0.20));
      o.start(t); o.stop(t + dd + 0.04);
    }
  }
  /* filtered noise burst (hiss, whoosh, rustle, stereo crowd) */
  function noise(ms, vol, delay, f0, f1, q, ftype, pan, wideStereo, revAmt) {
    var a = audio(); if (!a || !MASTER) return;
    var k = 1 / effSpeed(), t = a.currentTime + ((delay || 0) * k) / 1000, d = (ms * k) / 1000;
    if (!NOISE) { var n = Math.floor(a.sampleRate * 1.2), dat; NOISE = a.createBuffer(1, n, a.sampleRate); dat = NOISE.getChannelData(0); for (var j = 0; j < n; j++) dat[j] = Math.random() * 2 - 1; }
    var s0 = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
    s0.buffer = (wideStereo && stereoWidth() > 0) ? getStereoNoise(a) : NOISE; s0.loop = true;
    bp.type = ftype || "bandpass"; bp.Q.value = q || 1; bp.frequency.setValueAtTime(f0, t); if (f1) bp.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + Math.min(0.03, d / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s0.connect(bp); bp.connect(g);
    sfxRoute(g, pan || 0, revAmt != null ? revAmt : 0.20);
    s0.start(t, Math.random() * 0.4); s0.stop(t + d + 0.05);
  }
  function RP(pk, f, ms, type, vol, delay, to, pan, revAmt) { forcePack = pk; try { tone(f, ms, type, vol, delay, to, pan, revAmt); } finally { forcePack = null; } }
  function R(f, ms, type, vol, delay, to, pan, revAmt) { RP("arcade", f, ms, type, vol, delay, to, pan, revAmt); }   /* raw voice: ignores the chosen sound pack */
  function panInterp(pArg, u) {
    if (Array.isArray(pArg)) return (+pArg[0] || 0) + ((+pArg[1] || 0) - (+pArg[0] || 0)) * u;
    return (+pArg || 0) + (u - 0.5) * 0.36;
  }
  var PENT5 = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1568, 1760];
  var LADDER_SND = {
    crystal: function (p) {
      var C0 = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98, 1975.53, 2093];
      for (var i = 0; i < C0.length; i++) RP("glass", C0[i], 280, "sine", 0.11, i * 105, 0, panInterp(p, i / 8), 0.40);
      RP("glass", 1046.5, 480, "sine", 0.10, 980, 0, panInterp(p, 1) - 0.32, 0.44);
      RP("glass", 1567.98, 480, "sine", 0.10, 980, 0, panInterp(p, 1) + 0.32, 0.44);
    },
    flute: function (p) {
      var F0 = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      for (var i = 0; i < F0.length; i++) {
        var pi = panInterp(p, i / 7);
        R(F0[i], 190, "sine", 0.14, i * 130, F0[i] * 1.03, pi, 0.36);
        R(F0[i] * 2, 130, "triangle", 0.035, i * 130 + 12, 0, pi + (i % 2 ? -0.18 : 0.18), 0.38);
      }
      noise(420, 0.04, 100, 2200, 4200, 2.2, "bandpass", panInterp(p, 0.5), true, 0.32);
      R(1046.5, 420, "sine", 0.14, 1060, 0, panInterp(p, 1), 0.44);
    },
    cyber: function (p) {
      for (var i = 0; i < 8; i++) RP("cyber", 260 * Math.pow(1.18, i), 130, "sawtooth", 0.095, i * 110, 260 * Math.pow(1.18, i + 1), panInterp(p, i / 7), 0.30);
      noise(850, 0.11, 80, 650, 5800, 1.3, "bandpass", panInterp(p, 0.55), true, 0.34);
      RP("cyber", 1046.5, 360, "triangle", 0.11, 900, 1568, panInterp(p, 1) - 0.25, 0.38);
      RP("cyber", 1054, 360, "sine", 0.11, 900, 1576, panInterp(p, 1) + 0.25, 0.38);
    },
    harp: function (p) { for (var i = 0; i < 10; i++) RP("harp", PENT5[i], 320, "triangle", 0.13, i * 115, 0, panInterp(p, i / 9), 0.34); RP("harp", 3136, 520, "sine", 0.08, 1230, 0, panInterp(p, 1), 0.42); },
    xylo: function (p) { var X = [392, 440, 493.88, 523.25, 587.33, 659.25, 739.99, 783.99]; for (var i = 0; i < 8; i++) RP("marimba", X[i], 200, "sine", 0.16, i * 150, 0, panInterp(p, i / 7), 0.24); RP("marimba", 1046.5, 400, "sine", 0.16, 1250, 0, panInterp(p, 1) - 0.16, 0.3); RP("marimba", 1318.5, 400, "sine", 0.12, 1250, 0, panInterp(p, 1) + 0.16, 0.3); },
    bamboo: function (p) { for (var i = 0; i < 7; i++) { var pi = panInterp(p, i / 6); RP("wood", 260 + i * 55, 70, "triangle", 0.17, i * 170, 0, pi, 0.2); noise(40, 0.1, i * 170, 1800, 900, 3, "bandpass", pi, false, 0.16); } RP("wood", 700, 160, "triangle", 0.18, 1250, 0, panInterp(p, 1), 0.28); },
    magic: function (p) { var S0 = [0, 4, 7, 12, 16, 19, 24, 28, 31, 36]; for (var i = 0; i < S0.length; i++) RP("royal", 523.25 * Math.pow(2, S0[i] / 12), 260, "sine", 0.07, i * 105, 0, panInterp(p, i / 9), 0.42); noise(700, 0.05, 900, 6000, 10000, 1, "highpass", panInterp(p, 1), true, 0.36); },
    boing: function (p) { R(220, 420, "triangle", 0.2, 0, 880, panInterp(p, 0), 0.2); R(440, 320, "sine", 0.12, 380, 1320, panInterp(p, 0.5), 0.25); R(1760, 160, "sine", 0.1, 760, 2200, panInterp(p, 1), 0.32); },
    whoosh: function (p) { noise(1100, 0.22, 0, 400, 5000, 0.8, "bandpass", panInterp(p, 0.5), true, 0.3); R(300, 1000, "sine", 0.07, 0, 1600, panInterp(p, 0.7), 0.28); },
    fanfare: function (p) { [392, 523.25, 659.25].forEach(function (f, k) { var pk0 = panInterp(p, k / 2); R(f, 140, "sawtooth", 0.07, k * 150, 0, pk0, 0.24); R(f * 2, 140, "square", 0.025, k * 150, 0, pk0, 0.2); }); R(784, 520, "sawtooth", 0.09, 450, 0, panInterp(p, 1) - 0.22, 0.35); R(1568, 520, "square", 0.03, 450, 0, panInterp(p, 1) + 0.22, 0.35); R(523.25, 520, "sawtooth", 0.05, 450, 0, panInterp(p, 1), 0.35); }
  };
  /* snake attack = strike (bite) -> crunch (chomp) -> gulp as the piece slides down (swallow) */
  var SNAKE_SND = {
    thunder: {
      bite: function (p) {
        noise(260, 0.28, 0, 4800, 900, 0.7, "bandpass", (+p || 0) - 0.30, true, 0.38);
        R(1850, 110, "sawtooth", 0.09, 0, 180, (+p || 0) + 0.30, 0.32);
      },
      chomp: function (p) {
        R(96, 360, "triangle", 0.24, 0, 38, p, 0.34);
        noise(420, 0.22, 20, 420, 110, 0.9, "lowpass", p, true, 0.40);
      },
      swallow: function (p) {
        noise(680, 0.14, 0, 380, 95, 0.8, "lowpass", panInterp(p, 0.4), true, 0.42);
        R(140, 480, "sine", 0.18, 0, 46, panInterp(p, 0.25), 0.34);
        R(110, 420, "triangle", 0.12, 260, 42, panInterp(p, 0.85), 0.36);
      }
    },
    venom: {
      bite: function (p) {
        noise(360, 0.22, 0, 3200, 7400, 1.4, "bandpass", (+p || 0) - 0.24, true, 0.30);
        R(1320, 180, "sawtooth", 0.08, 20, 380, (+p || 0) + 0.24, 0.26);
      },
      chomp: function (p) {
        noise(280, 0.20, 0, 2600, 6200, 1.8, "bandpass", p, true, 0.28);
        for (var i = 0; i < 3; i++) RP("raindrop", 320 + i * 90, 90, "sine", 0.13, i * 65, 580 + i * 110, (+p || 0) + (i - 1) * 0.22, 0.24);
      },
      swallow: function (p) {
        for (var i = 0; i < 5; i++) RP("raindrop", 540 - i * 75, 115, "sine", 0.13, i * 125, 220 - i * 25, panInterp(p, i / 4), 0.28);
        noise(540, 0.10, 40, 2400, 700, 1.5, "bandpass", panInterp(p, 0.6), true, 0.28);
      }
    },
    shadow: {
      bite: function (p) {
        noise(380, 0.16, 0, 1600, 4200, 1.6, "bandpass", (+p || 0) - 0.34, true, 0.40);
        RP("zenbell", 466.16, 360, "sine", 0.10, 0, 311.13, (+p || 0) + 0.34, 0.42);
      },
      chomp: function (p) {
        RP("zenbell", 155.56, 320, "triangle", 0.18, 0, 82.41, (+p || 0) - 0.22, 0.36);
        RP("zenbell", 164.81, 320, "sine", 0.15, 30, 77.78, (+p || 0) + 0.22, 0.36);
      },
      swallow: function (p) {
        [311.13, 277.18, 233.08, 155.56].forEach(function (f, i) {
          RP("zenbell", f, 260, "sine", 0.12, i * 145, f * 0.86, panInterp(p, i / 3), 0.40);
        });
      }
    },
    hiss: {
      bite: function (p) { noise(520, 0.24, 0, 3500, 7500, 0.6, "bandpass", p, true, 0.24); R(1800, 60, "square", 0.05, 0, 900, p, 0.16); },
      chomp: function (p) { R(260, 90, "square", 0.18, 0, 80, p, 0.18); noise(130, 0.2, 0, 1800, 400, 1.2, "bandpass", p, false, 0.2); },
      swallow: function (p) { R(300, 420, "sine", 0.14, 0, 110, panInterp(p, 0.2), 0.22); R(210, 300, "sine", 0.12, 320, 90, panInterp(p, 0.8), 0.22); noise(500, 0.08, 0, 1500, 600, 0.8, "bandpass", panInterp(p, 0.5), true, 0.2); }
    },
    cartoon: {
      bite: function (p) { R(900, 260, "sine", 0.14, 0, 200, p, 0.2); R(1200, 120, "triangle", 0.08, 0, 300, p, 0.2); },
      chomp: function (p) { R(130, 110, "square", 0.2, 0, 70, p, 0.16); R(520, 80, "triangle", 0.14, 40, 260, p, 0.2); },
      swallow: function (p) { R(500, 500, "triangle", 0.14, 0, 1100, panInterp(p, 0.4), 0.22); R(300, 90, "square", 0.1, 520, 200, panInterp(p, 0.9), 0.2); }
    },
    horror: {
      bite: function (p) { R(1500, 500, "sawtooth", 0.07, 0, 380, (+p || 0) - 0.22, 0.36); R(1507, 500, "sawtooth", 0.06, 0, 380, (+p || 0) + 0.22, 0.36); },
      chomp: function (p) { R(80, 260, "sawtooth", 0.2, 0, 40, p, 0.24); noise(300, 0.2, 0, 500, 150, 1.5, "bandpass", p, true, 0.3); },
      swallow: function (p) { R(70, 120, "sine", 0.2, 0, 50, panInterp(p, 0.2), 0.28); R(70, 120, "sine", 0.16, 220, 50, panInterp(p, 0.6), 0.28); R(60, 600, "sawtooth", 0.06, 500, 40, panInterp(p, 0.9), 0.36); }
    },
    growl: {
      bite: function (p) { R(95, 600, "sawtooth", 0.14, 0, 70, (+p || 0) - 0.18, 0.26); R(98.5, 600, "sawtooth", 0.12, 0, 72, (+p || 0) + 0.18, 0.26); },
      chomp: function (p) { R(150, 120, "square", 0.2, 0, 60, p, 0.2); noise(140, 0.16, 0, 900, 300, 1, "bandpass", p, false, 0.22); },
      swallow: function (p) { R(110, 700, "sawtooth", 0.1, 0, 55, panInterp(p, 0.3), 0.24); R(113, 700, "sawtooth", 0.08, 0, 56, panInterp(p, 0.7), 0.24); }
    },
    gulp: {
      bite: function (p) { R(600, 70, "sine", 0.15, 0, 900, p, 0.2); R(900, 70, "sine", 0.1, 90, 1300, p, 0.2); },
      chomp: function (p) { for (var i = 0; i < 3; i++) R(300, 60, "sine", 0.18, i * 80, 600, (+p || 0) + (i - 1) * 0.14, 0.18); },
      swallow: function (p) { for (var i = 0; i < 4; i++) R(420 - i * 60, 110, "sine", 0.16, i * 150, 160 - i * 20, panInterp(p, i / 3), 0.22); }
    },
    sting: {
      bite: function (p) { R(311, 380, "sawtooth", 0.09, 0, 300, (+p || 0) - 0.28, 0.32); R(330, 380, "sawtooth", 0.09, 0, 320, (+p || 0) + 0.28, 0.32); R(466, 380, "sawtooth", 0.07, 0, 440, p, 0.32); },
      chomp: function (p) { R(110, 300, "sawtooth", 0.18, 0, 90, p, 0.24); R(220, 300, "square", 0.1, 0, 170, p, 0.24); },
      swallow: function (p) { R(330, 700, "sawtooth", 0.1, 0, 80, panInterp(p, 0.4), 0.28); R(165, 700, "square", 0.05, 0, 60, panInterp(p, 0.8), 0.28); }
    },
    zap: {
      bite: function (p) { R(2400, 160, "sawtooth", 0.08, 0, 300, p, 0.22); noise(160, 0.2, 0, 5000, 1200, 2, "bandpass", p, true, 0.22); },
      chomp: function (p) { R(1200, 120, "square", 0.12, 0, 150, p, 0.2); R(90, 200, "sawtooth", 0.18, 0, 50, p, 0.2); },
      swallow: function (p) { R(900, 600, "sawtooth", 0.09, 0, 100, panInterp(p, 0.3), 0.24); R(450, 600, "square", 0.05, 0, 60, panInterp(p, 0.8), 0.24); }
    }
  };
  var prevSfxT = [], lastCrowdAt = 0;
  function playCrowd(kind, pan) {
    if (P.mute || document.hidden || P.crowdAudio === false) return false;
    var now = Date.now();
    if (now - lastCrowdAt < 650) return false;
    lastCrowdAt = now;
    var a = audio(); if (!a) return false;
    unlockAudio();
    var p = (+pan || 0) * 0.4;
    try {
      if (kind === "gasp") {
        noise(310, 0.14, 0, 950, 2600, 2.0, "bandpass", p - 0.32, true, 0.30);
        noise(240, 0.11, 55, 1800, 720, 1.8, "bandpass", p + 0.32, true, 0.30);
        R(290, 240, "sine", 0.055, 20, 195, p, 0.24);
      } else {
        noise(720, 0.12, 0, 750, 1950, 0.85, "bandpass", p - 0.38, true, 0.36);
        noise(600, 0.10, 140, 1200, 2900, 1.0, "bandpass", p + 0.38, true, 0.36);
        R(523.25, 160, "triangle", 0.052, 40, 659.25, p - 0.34, 0.3);
        R(659.25, 220, "sine", 0.052, 150, 1046.5, p + 0.34, 0.32);
      }
    } catch (e) { return false; }
    return true;
  }
  function previewSfx(kind) {
    while (prevSfxT.length) clearTimeout(prevSfxT.pop());
    if (kind === "ladderSfx") { playSfx("climb", [-0.55, 0.55]); return; }
    playSfx("bite", 0.45);
    prevSfxT.push(setTimeout(function () { playSfx("chomp", 0.35); }, 380));
    prevSfxT.push(setTimeout(function () { playSfx("swallow", [0.35, -0.45]); }, 800));
  }
  function previewStereoTest() {
    if (P.mute || document.hidden) return false;
    var a = audio(); if (!a) return false;
    unlockAudio();
    while (prevSfxT.length) clearTimeout(prevSfxT.pop());
    /* Left ear chime -> Right ear chime -> Wide Stereo Triad */
    R(523.25, 220, "triangle", 0.18, 0, 0, -0.92, 0.28);
    R(659.25, 180, "sine", 0.10, 60, 0, -0.92, 0.32);
    prevSfxT.push(setTimeout(function () {
      R(659.25, 220, "triangle", 0.18, 0, 0, 0.92, 0.28);
      R(783.99, 180, "sine", 0.10, 60, 0, 0.92, 0.32);
    }, 420));
    prevSfxT.push(setTimeout(function () {
      R(523.25, 340, "triangle", 0.14, 0, 0, -0.62, 0.36);
      R(659.25, 340, "triangle", 0.14, 0, 0, 0, 0.36);
      R(783.99, 340, "triangle", 0.14, 0, 0, 0.62, 0.36);
      R(1046.5, 420, "sine", 0.11, 50, 0, 0, 0.42);
    }, 860));
    return true;
  }
  function previewSoundboard(game) {
    while (prevSfxT.length) clearTimeout(prevSfxT.pop());
    var isSL = (game || P.tab) === "snakes";
    playSfx("dice", -0.55);
    prevSfxT.push(setTimeout(function () { playHopSfx(0, -0.5); }, 480));
    prevSfxT.push(setTimeout(function () { playHopSfx(2, 0); }, 700));
    prevSfxT.push(setTimeout(function () { playHopSfx(4, 0.5); }, 920));
    prevSfxT.push(setTimeout(function () { playSfx(isSL ? "climb" : "capture", isSL ? [-0.45, 0.55] : 0.45); }, 1150));
    prevSfxT.push(setTimeout(function () {
      playSfx(isSL ? "bite" : "home", isSL ? 0.4 : 0);
      playCrowd("cheer", 0);
    }, 1720));
  }
  function tone(f, ms, type, vol, delay, to, pan, revAmt) {
    var a = audio(); if (!a) return;
    var pk = forcePack || sfxNow();
    if (PARTIAL_PK[pk]) { toneP(pk, f, ms, type, vol, delay, to, pan, revAmt); return; }
    var k = 1 / effSpeed(), t = a.currentTime + ((delay || 0) * k) / 1000, d = (ms * k) / 1000;
    var o = a.createOscillator(), g = a.createGain();
    var wv = type || "sine";
    if (pk === "soft") wv = "sine";
    else if (pk === "crystal") { wv = "sine"; f *= 1.5; if (to) to *= 1.5; }
    else if (pk === "wood") { wv = "triangle"; f *= 0.7; if (to) to *= 0.7; d *= 0.55; }
    else if (pk === "scifi") { wv = "sawtooth"; if (!to) to = f * 1.35; }
    else if (pk === "retro") wv = "square";
    o.type = wv; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    var v = (vol || 0.2) * (pk === "soft" ? 0.85 : pk === "retro" ? 0.65 : pk === "scifi" ? 0.55 : 1);
    var attT = Math.min(0.012, d * 0.35);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + attT); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    sfxRoute(g, pan || 0, revAmt != null ? revAmt : (pk === "crystal" || pk === "soft" ? 0.26 : 0.16));
    o.start(t); o.stop(t + d + 0.04);
  }
  function playSfx(type, pan) {
    if (P.mute || document.hidden) return false;
    var a = audio(); if (!a) return false;
    unlockAudio();
    var p = Array.isArray(pan) ? (+pan[0] || 0) : (+pan || 0);
    try {
      var i;
      if (type === "climb" && P.ladderSfx !== "classic" && LADDER_SND[P.ladderSfx]) { LADDER_SND[P.ladderSfx](pan != null ? pan : [-0.35, 0.35]); return true; }
      if ((type === "bite" || type === "chomp" || type === "swallow") && P.snakeSfx !== "classic" && SNAKE_SND[P.snakeSfx]) { if (type === "chomp") duckMusic(950); SNAKE_SND[P.snakeSfx][type](pan != null ? pan : 0); return true; }
      switch (type) {
        case "tab": tone(520, 60, "sine", 0.1, 0, 0, p, 0.12); break;
        case "tap": tone(740, 32, "sine", 0.085, 0, 0, p, 0.10); break;
        case "preset":
          tone(523, 85, "triangle", 0.14, 0, 0, -0.36, 0.24);
          tone(659, 85, "triangle", 0.14, 65, 0, 0, 0.26);
          tone(880, 150, "triangle", 0.16, 130, 0, 0.36, 0.32);
          break;
        case "dice":
          if (sfxNow() === "retro") {
            for (i = 0; i < 6; i++) tone(320 + Math.random() * 380, 42, "square", 0.055, i * 68, 0, p + (i % 2 ? 0.22 : -0.22), 0.12);
            tone(185, 115, "triangle", 0.16, 440, 120, p, 0.16);
          } else {
            /* tactile bouncing die tumbles bouncing gently left/right around the player's well */
            for (i = 0; i < 6; i++) {
              var dp = p + (i % 2 ? 0.24 : -0.24) * (1 - i * 0.11);
              var dt = i * (62 + i * 4);
              noise(26, 0.075 * (1 - i * 0.06), dt, 1900 + Math.random() * 1400, 950, 2.4, "bandpass", dp, false, 0.16);
              tone(310 + Math.random() * 320, 34, "triangle", 0.075, dt, 210, dp, 0.14);
            }
            noise(42, 0.10, 445, 1100, 420, 1.4, "bandpass", p, false, 0.18);
            tone(175, 125, "triangle", 0.18, 445, 92, p, 0.16);
          }
          break;
        case "move":
          tone(440, 70, "triangle", 0.14, 0, 0, p, 0.15);
          tone(560, 70, "triangle", 0.1, 60, 0, p + 0.08, 0.18);
          break;
        case "capture":
          duckMusic(850);
          noise(140, 0.14, 0, 1600, 420, 1.3, "bandpass", p, true, 0.26);
          tone(330, 220, "sawtooth", 0.12, 0, 88, p - 0.18, 0.24);
          tone(145, 175, "square", 0.10, 36, 68, p + 0.18, 0.24);
          break;
        case "home":
          tone(523.25, 125, "triangle", 0.15, 0, 0, p - 0.34, 0.28);
          tone(659.25, 125, "triangle", 0.15, 95, 0, p, 0.30);
          tone(783.99, 210, "triangle", 0.17, 190, 0, p + 0.34, 0.36);
          tone(1046.5, 220, "sine", 0.09, 200, 0, p, 0.38);
          break;
        case "six":
          tone(523.25, 80, "triangle", 0.11, 0, 0, p - 0.36, 0.22);
          tone(659.25, 80, "triangle", 0.11, 65, 0, p - 0.12, 0.24);
          tone(783.99, 85, "triangle", 0.12, 130, 0, p + 0.12, 0.26);
          tone(1046.5, 180, "sine", 0.13, 195, 0, p + 0.36, 0.34);
          break;
        case "win":
          duckMusic(1450);
          tone(523.25, 150, "triangle", 0.16, 0, 0, -0.45, 0.34);
          tone(659.25, 150, "triangle", 0.16, 125, 0, -0.15, 0.36);
          tone(783.99, 155, "triangle", 0.17, 250, 0, 0.15, 0.38);
          tone(1046.5, 440, "triangle", 0.19, 380, 0, 0.45, 0.44);
          tone(783.99, 440, "sine", 0.11, 380, 0, -0.45, 0.44);
          tone(523.25, 420, "sine", 0.10, 380, 0, 0, 0.40);
          break;
        case "lose":
          tone(392, 180, "sawtooth", 0.1, 0, 0, 0.24, 0.24);
          tone(330, 180, "sawtooth", 0.1, 170, 0, 0, 0.24);
          tone(262, 320, "sawtooth", 0.1, 340, 0, -0.24, 0.30);
          break;
        case "ladder":
          tone(300, 320, "sine", 0.16, 0, 900, p, 0.28);
          break;
        case "snake":
          noise(340, 0.08, 0, 2400, 900, 1.2, "bandpass", p, true, 0.24);
          tone(700, 420, "sawtooth", 0.10, 0, 120, p, 0.26);
          break;
        case "bite":
          noise(180, 0.10, 0, 3400, 1400, 1.1, "bandpass", p, true, 0.22);
          tone(2400, 260, "sawtooth", 0.05, 0, 700, p - 0.15, 0.22);
          tone(1800, 200, "sawtooth", 0.04, 120, 500, p + 0.15, 0.22);
          break;
        case "chomp":
          duckMusic(950);
          tone(220, 110, "square", 0.22, 0, 60, p, 0.22);
          tone(1000, 70, "sawtooth", 0.12, 0, 260, p + 0.18, 0.20);
          tone(140, 160, "square", 0.14, 70, 70, p - 0.18, 0.22);
          break;
        case "swallow":
          tone(300, 520, "sine", 0.16, 0, 90, panInterp(pan, 0.2), 0.24);
          tone(220, 520, "triangle", 0.1, 380, 70, panInterp(pan, 0.65), 0.24);
          tone(180, 120, "square", 0.1, 940, 90, panInterp(pan, 0.95), 0.22);
          break;
        case "climb":
          for (i = 0; i < 8; i++) tone(330 + i * 70, 85, "triangle", 0.13, i * 140, 0, panInterp(pan, i / 7), 0.22);
          tone(1318, 280, "triangle", 0.16, 1150, 0, panInterp(pan, 1), 0.36);
          break;
        case "tick": tone(900, 25, "triangle", 0.07, 0, 0, p, 0.08); break;
        case "turn":
          tone(660, 70, "sine", 0.1, 0, 0, p - 0.18, 0.20);
          tone(880, 115, "sine", 0.1, 80, 0, p + 0.18, 0.26);
          break;
        case "card":
          noise(65, 0.075, 0, 1800, 4200, 1.4, "bandpass", p, true, 0.24);
          tone(784, 70, "triangle", 0.12, 18, 0, p - 0.24, 0.24);
          tone(1175, 130, "sine", 0.12, 85, 0, p, 0.28);
          tone(1568, 165, "sine", 0.09, 155, 0, p + 0.24, 0.34);
          break;
        case "gold":
          noise(42, 0.06, 0, 2200, 5000, 1.5, "bandpass", p, true, 0.26);
          for (i = 0; i < 6; i++) tone(880 * Math.pow(1.122, i * 2), 95, "triangle", 0.1, 12 + i * 55, 0, p + (i / 5 - 0.5) * 0.72, 0.30);
          tone(2093, 320, "sine", 0.09, 352, 0, p, 0.40);
          break;
        case "shield":
          tone(200, 400, "sine", 0.14, 0, 800, p - 0.28, 0.32);
          tone(400, 400, "triangle", 0.08, 0, 1200, p + 0.28, 0.32);
          tone(1500, 140, "sine", 0.08, 380, 0, p, 0.36);
          break;
        case "nudge":
          tone(330, 180, "triangle", 0.12, 0, 660, p - 0.25, 0.26);
          tone(336, 180, "sine", 0.08, 0, 672, p + 0.25, 0.26);
          tone(990, 140, "sine", 0.09, 130, 0, p, 0.30);
          break;
        case "nudge_up":
          tone(520, 120, "triangle", 0.14, 0, 880, p - 0.18, 0.24);
          tone(1046, 110, "sine", 0.09, 90, 0, p + 0.18, 0.28);
          break;
        case "nudge_dn":
          tone(660, 120, "triangle", 0.14, 0, 440, p + 0.18, 0.24);
          tone(523, 110, "sine", 0.09, 90, 0, p - 0.18, 0.28);
          break;
        case "block":
          noise(110, 0.11, 0, 3200, 7200, 1.2, "bandpass", p, true, 0.28);
          tone(1400, 140, "triangle", 0.14, 0, 2100, p - 0.22, 0.30);
          tone(980, 180, "sine", 0.1, 45, 1560, p + 0.22, 0.30);
          break;
        case "refund":
          tone(880, 75, "sine", 0.1, 0, 660, p + 0.14, 0.2);
          tone(660, 110, "triangle", 0.08, 65, 523, p - 0.14, 0.22);
          break;
        case "pop":
          tone(120 + Math.random() * 80, 90, "square", 0.1, 0, 40, p, 0.28);
          for (i = 0; i < 4; i++) tone(1500 + Math.random() * 2500, 40, "sawtooth", 0.035, 30 + i * 25, 400, p + (Math.random() - 0.5) * 0.45, 0.34);
          break;
        case "levelup":
          duckMusic(1300);
          [523, 659, 784, 1047, 1319].forEach(function (f, k) { tone(f, 155, "triangle", 0.15, k * 110, 0, (k / 4 - 0.5) * 0.84, 0.34); });
          tone(1568, 520, "sine", 0.14, 600, 0, 0.36, 0.44);
          tone(784, 520, "triangle", 0.1, 600, 0, -0.36, 0.44);
          break;
        case "coin":
          R(987.77, 65, "sine", 0.16, 0, 0, p - 0.12, 0.22);
          R(1318.51, 145, "triangle", 0.18, 58, 0, p + 0.12, 0.28);
          R(1975.5, 90, "sine", 0.07, 65, 0, p, 0.32);
          break;
        case "flute":
          R(587.33, 140, "sine", 0.14, 0, 622.25, p - 0.26, 0.32);
          R(739.99, 150, "triangle", 0.13, 115, 783.99, p - 0.08, 0.34);
          R(880, 210, "sine", 0.14, 240, 932.33, p + 0.12, 0.36);
          R(783.99, 260, "sine", 0.12, 420, 1046.5, p + 0.28, 0.40);
          break;
        case "mud":
          noise(130, 0.16, 0, 680, 190, 2.2, "bandpass", p, false, 0.18);
          R(190, 155, "sine", 0.2, 0, 72, p, 0.16);
          R(120, 110, "triangle", 0.12, 65, 58, p, 0.16);
          break;
        case "warp":
          noise(200, 0.1, 0, 900, 4800, 1.4, "bandpass", p, true, 0.32);
          R(360, 220, "sine", 0.14, 0, 1180, p - 0.3, 0.34);
          R(540, 240, "triangle", 0.1, 45, 1620, p + 0.3, 0.34);
          break;
        case "venom":
          noise(220, 0.13, 0, 2800, 6200, 1.6, "bandpass", p, true, 0.26);
          R(420, 140, "sawtooth", 0.09, 20, 180, p - 0.16, 0.22);
          R(620, 95, "sine", 0.08, 120, 980, p + 0.16, 0.24);
          break;
        case "danger":
          tone(220, 110, "sawtooth", 0.09, 0, 0, -0.34, 0.24);
          tone(220, 110, "sawtooth", 0.09, 160, 0, 0.34, 0.24);
          break;
        case "error": tone(160, 130, "sawtooth", 0.12, 0, 0, p, 0.14); break;
        default: tone(660, 50, "triangle", 0.12, 0, 0, p, 0.12);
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
    root.setAttribute("data-ag-eco", P.eco ? "1" : "0");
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
    var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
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
    if ((key === "trackL" || key === "trackS") && !has(MUS_TRACKS, val)) return false;
    if ((key === "sfxL" || key === "sfxS") && val !== "auto" && !has(SFX_PACKS, val)) return false;
    if (key === "ladderSfx" && !has(LADDER_SFX, val)) return false;
    if (key === "snakeSfx" && !has(SNAKE_SFX, val)) return false;
    if (key === "hpow" && ["soft", "normal", "strong"].indexOf(val) < 0) return false;
    if (key === "speed") { val = +val; if (val !== 1 && val !== 1.5 && val !== 2) return false; }
    if (key === "autoMode") { if (val !== "off" && val !== "smart" && val !== "pilot") return false; P.autoMove = val !== "off"; }
    if (key === "cam") val = normCam(val);
    if (key === "camPow") val = normCamPow(val);
    if (key === "biteStyle" && ["classic", "dramatic", "cartoon", "horror", "quick", "venom", "inferno", "electric", "frost"].indexOf(val) < 0) return false;
    if (key === "diceThrow" && ["classic", "high", "slam", "flick"].indexOf(val) < 0) return false;
    if (key === "density" && val !== "cozy" && val !== "compact") return false;
    if (key === "callouts" && val !== "full" && val !== "minimal" && val !== "off") return false;
    if (key === "stereo" && val !== "mono" && val !== "normal" && val !== "wide") return false;
    if (key === "watermark") val = normWatermark(val);
    if (key === "mute" || key === "open" || key === "autoMove" || key === "haptic" || key === "hints" || key === "eco" || key === "powerCards" || key === "cinematicFx" || key === "boardShake" || key === "crowdAudio" || key === "showFps" || key === "wildSnakes" || key === "monsterSnakes" || key === "audioDyn" || key === "autoRotate" || key === "wakeLock" || key === "backGuard") val = !!val;
    if (key === "autoMove") P.autoMode = val ? "smart" : "off";
    if (key === "volume" || key === "music") { val = Math.max(0, Math.min(100, Math.round(+val) || 0)); }
    if (!(key in DEFAULTS) || key === "tab") return false;
    if (P[key] === val) return true;
    P[key] = val; if (key === "volume" && MASTER) { try { MASTER.gain.setTargetAtTime(volGain(), AC.currentTime, 0.02); } catch (e) { MASTER.gain.value = volGain(); } } if (key === "stereo") syncStereoNodes(); commit(key); if (key === "wakeLock") syncWakeLock(); if (key === "backGuard") syncBackGuard(); if (key === "mute" || key === "audioDyn") musicSync(); if ((key === "track" || key === "trackL" || key === "trackS") && musT) restartMusic(); if (key === "hpow") vibrate("capture"); if (key === "sfx") playSfx("home"); return true;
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
    musicSync();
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
    st.textContent = "html.ag-game-on #top-sticky,html.ag-game-on #main-header,html.ag-game-on #search-bar-wrap,html.ag-game-on #bottom-tab-bar,html.ag-game-on #iti-music-bar,html.ag-game-on nav[aria-label='Primary Sections']{display:none!important}html.ag-game-on body{padding:0!important;margin:0!important}html.ag-game-on main,html.ag-game-on #view-quiz{padding:0!important;margin:0!important;max-width:none!important;width:100%!important}html.ag-game-on #quiz-arena-root{box-sizing:border-box!important;height:100vh!important;height:100dvh!important;max-height:100dvh!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;padding-left:0!important;padding-right:0!important;padding-top:calc(env(safe-area-inset-top,0px) + 2px)!important;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 12px)!important;margin:0!important}html.ag-game-on #quiz-arena-root .ag-wrap.ag-playing{margin:0!important;flex:none!important}html.ag-game-on #quiz-arena-root > .ag-pane:not(.ag-off){flex:1 1 0!important;min-height:0!important;display:flex!important;flex-direction:column!important;width:100%!important;overflow:hidden!important}html.ag-game-on,html.ag-game-on body{overflow:hidden!important;overscroll-behavior:none!important}html.ag-game-on body{touch-action:none}html.ag-game-on button,html.ag-game-on canvas,html.ag-game-on [data-ld],html.ag-game-on [data-sl]{touch-action:manipulation}"+
      /* in-game Studio = bottom sheet on top of the game (scrollable, board stays visible above it) */
      "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz{display:block!important;position:fixed!important;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);margin:0!important;max-height:62vh;max-height:min(62dvh,560px);overflow-y:auto!important;overflow-x:hidden;z-index:2147483100;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y!important;box-shadow:0 -10px 40px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.18)!important;border-radius:20px!important;background:var(--ag-bg2,#fff)!important}"+
      "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz *{touch-action:pan-y}"+
      "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz .as-pf,html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz .as-pf *,html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz .as-avcats,html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz .as-avcats *,html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz .as-strip,html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz .as-strip *{touch-action:pan-x pan-y!important}"+
      "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz button,html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz canvas{touch-action:manipulation}"+
      "html.ag-game-on #quiz-arena-root:has(.ag-playing.ag-peek-cz) .lx-tbar i.lx-trun,html.ag-game-on body:has(#ag-rules-modal) #quiz-arena-root .lx-tbar i.lx-trun{animation-play-state:paused!important}"+
      "html.ag-game-on.ag-fps-on #quiz-arena-root{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 24px)!important}"+
      "#ag-fps-pill{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 2px);transform:translateX(-50%);z-index:2147483050;pointer-events:none;padding:2.5px 9px;border-radius:999px;background:rgba(2,6,23,.82);border:1px solid rgba(148,163,184,.34);color:#e2e8f0;font:900 10px/1.2 monospace;letter-spacing:.04em;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.48);display:none}"+
      "html.ag-game-on #ag-fps-pill.on{display:inline-flex;align-items:center;gap:5px}"+
      "#ag-fps-pill .fps-v{color:#86efac}#ag-fps-pill .fps-v.warn{color:#fde047}#ag-fps-pill .fps-v.low{color:#fca5a5}"+
      "#ag-fps-pill .fps-sep{opacity:.42}"+
      "#ag-fps-pill .fps-b{color:#e2e8f0}#ag-fps-pill .fps-b.chg{color:#38bdf8}#ag-fps-pill .fps-b.warn{color:#fde047}#ag-fps-pill .fps-b.low{color:#fca5a5}"+
      "#ag-fps-pill .fps-eco{color:#fde68a}";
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
    (ev === "visibilitychange" ? document : window).addEventListener(ev, function () {
      agSyncChrome(); syncWakeLock();
      if (ev === "visibilitychange") {
        if (document.hidden) {
          musicSync();
          if (AC && AC.state === "running" && AC.suspend) { try { AC.suspend().catch(function () { }); } catch (e) { } }
        } else {
          if (AC && AC.state === "suspended" && AC.resume && !P.mute && !agPaused) { try { AC.resume().then(musicSync).catch(function () { }); } catch (e) { } }
          else musicSync();
        }
      }
      setTimeout(function () { agSyncChrome(); syncWakeLock(); }, 300);
    });
  });
  setInterval(function () { if (!document.hidden) agSyncChrome(); }, 1000);
  function setPlaying(on, exitCb) {
    var w = root && root.querySelector(".ag-wrap"); if (!w) return;
    var was = w.classList.contains("ag-playing"), wasEndgame = agEndgame;
    w.classList.toggle("ag-playing", !!on);
    /* game mode: hide app header, date/clock row & bottom nav while playing */
    document.documentElement.classList.toggle("ag-game-on", !!on);
    if (!on) {
      w.classList.remove("ag-peek-cz");
      agPaused = false;
      agEndgame = false;
      musAutoBars = 0;
      musSkipClimax = false;
      bgExitFn = null;
    } else {
      if (!was) { musAutoBars = 0; musSkipClimax = false; }
      if (typeof exitCb === "function") bgExitFn = exitCb;
    }
    syncWakeLock();
    syncBackGuard();
    musicSync();
    if (!on && wasEndgame) emit("music");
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
    musPrevUntil = 0;
    musAutoBars = 0;
    musSkipClimax = false;
    root.classList.add("ag-tab-swap");
    clearTimeout(root._tabSwapT);
    root._tabSwapT = setTimeout(function () { if (root) root.classList.remove("ag-tab-swap"); }, 60);
    P.tab = id; savePrefs(); setPlaying(false); musicSync();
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
      R + ".ag-cz-b{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:0fr;transition:grid-template-rows calc(.28s*var(--ag-k)) ease}",
      R + ".ag-cz.open .ag-cz-b{grid-template-rows:1fr}",
      R + ".ag-cz-in{min-height:0;min-width:0;overflow:hidden;visibility:hidden;transition:visibility 0s linear calc(.28s*var(--ag-k))}",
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
      R + ".lx-row.sl-three .lx-pfoot .lx-pcards{gap:3px}",
      R + ".lx-row.sl-three .lx-pfoot .lx-pcards .lx-pcd{height:clamp(38px,6dvh,48px);border-radius:7px}",
      R + ".lx-row.sl-three .lx-pfoot .lx-pcards .lx-pcd .lx-pcb{top:1.5px;left:1.5px;min-width:14px;height:12px;padding:0 2.5px;font-size:7.5px}",
      R + ".lx-row.sl-three .lx-pfoot .lx-pcards .lx-pcd b{left:2px;right:2px;bottom:2px;font-size:7px;padding:1px 0}",
      /* EASY TAPPING: full well hit-area; 1-2 players get big dice + a full-width, tap-anywhere card */
      R + ".lx-well .lx-die::after{content:'';position:absolute;inset:-10px;border-radius:14px}",
      R + ".lx-few .lx-row > div:empty{display:none}",
      R + ".lx-few .lx-row:not(.sl-one){grid-template-columns:1fr}",
      R + ".lx-few .lx-row > .lx-cell{grid-column:1/-1}",
      R + ".lx-few .lx-row.sl-one .lx-cell{flex:1 1 100%;width:100%;max-width:100%}",
      R + ".lx-few .lx-row.sl-one .lx-cell > .lx-pc{width:100%;flex:none}",
      R + ".lx-few .lx-pc.lx-emb{padding:8px 12px;gap:10px;margin-right:0;border-radius:20px;min-height:78px}",
      R + ".lx-few .lx-pc.lx-emb.turn{cursor:pointer}",
      R + ".lx-few .lx-avw{width:auto;min-width:54px;max-width:112px}",
      R + ".lx-few .lx-emb .lx-av{width:44px;height:44px;font-size:18px}",
      R + ".lx-few .lx-emb .lx-nm{font-size:11px}",
      R + ".lx-few .lx-mid{align-items:flex-start;padding-left:6px}",
      R + ".lx-few .lx-tk{width:13px;height:13px}",
      R + ".lx-few .sl-sq{font-size:15px}",
      R + ".lx-few .lx-well{width:72px;height:72px;border-radius:16px}",
      R + ".lx-few .lx-well .lx-die{--s:49px}",
      R + ".lx-few .lx-tbar{right:7px}",
      /* ---- Upgraded 3D Crowned Victory Podium + Spotlight Pillars & Twin Confetti Cannons ---- */
      R + ".lx-pod-wrap{position:relative;overflow:hidden;border-radius:20px;padding:20px 10px 0;margin:10px 0 10px;background:radial-gradient(95% 85% at 50% 0%,rgba(251,191,36,.3),rgba(15,23,42,.52) 68%);border:1.5px solid rgba(253,224,71,.38);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 14px 28px -14px rgba(0,0,0,.7)}",
      R + ".lx-pod-stage{position:relative;z-index:2;display:flex;align-items:flex-end;justify-content:center;gap:9px;min-height:204px}",
      R + ".lx-pod-col{position:relative;flex:1;max-width:126px;display:flex;flex-direction:column;align-items:center;animation:lxPodRise .6s cubic-bezier(.22,1.25,.38,1) both}",
      R + ".lx-pod-col::before{content:'';position:absolute;left:14%;right:14%;top:-14px;bottom:0;pointer-events:none;background:linear-gradient(180deg,transparent,var(--pc) 85%);opacity:.16;filter:blur(6px);z-index:0}",
      R + ".lx-pod-col.p1::before{opacity:.28}",
      R + ".lx-pod-col.p1{animation-delay:.18s}",
      R + ".lx-pod-col.p2{animation-delay:.06s}",
      R + ".lx-pod-col.p3{animation-delay:.28s}",
      R + ".lx-pod-tok{position:relative;z-index:2;width:52px;height:52px;display:grid;place-items:center;margin-bottom:3px;animation:lxPodHop 1.5s ease-in-out infinite}",
      R + ".lx-pod-col.p1 .lx-pod-tok{filter:drop-shadow(0 0 12px rgba(253,224,71,.8))}",
      R + ".lx-pod-crn{position:absolute;top:-15px;left:50%;transform:translateX(-50%);font-size:18px;line-height:1;filter:drop-shadow(0 2px 6px rgba(251,191,36,.9));animation:lxCrnBob 1.5s ease-in-out infinite}",
      "@keyframes lxCrnBob{0%,100%{transform:translateX(-50%) translateY(0) rotate(-6deg)}50%{transform:translateX(-50%) translateY(-4px) rotate(6deg)}}",
      R + ".lx-pod-col.p2 .lx-pod-tok{animation-delay:.25s}",
      R + ".lx-pod-col.p3 .lx-pod-tok{animation-delay:.5s}",
      R + ".lx-pod-nm{position:relative;z-index:2;font-size:11.5px;font-weight:900;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:6px;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.75)}",
      R + ".lx-pod-step{position:relative;z-index:2;width:100%;border-radius:15px 15px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:6px 4px 9px;background:linear-gradient(180deg,var(--pc),var(--pcd));border:2px solid rgba(255,255,255,.7);border-bottom:0;color:#fff;box-shadow:inset 0 3px 0 rgba(255,255,255,.52),0 -6px 20px -6px var(--pc)}",
      R + ".lx-pod-col.p1 .lx-pod-step{min-height:112px;border-color:#fde047;box-shadow:inset 0 3px 0 rgba(255,255,255,.72),0 0 26px -3px rgba(251,191,36,.9)}",
      R + ".lx-pod-col.p2 .lx-pod-step{min-height:94px}",
      R + ".lx-pod-col.p3 .lx-pod-step{min-height:78px}",
      R + ".lx-pod-rk{font-size:8.5px;font-weight:900;letter-spacing:.12em;padding:1.5px 7px;border-radius:999px;background:rgba(15,23,42,.38);border:1px solid rgba(255,255,255,.38);margin-bottom:2px}",
      R + ".lx-pod-col.p1 .lx-pod-rk{background:linear-gradient(180deg,#fef08a,#f59e0b);color:#2b1200;border-color:#fffbeb}",
      R + ".lx-pod-m{font-size:19px;line-height:1.05}",
      R + ".lx-pod-sub{font-size:9.5px;line-height:1.2;font-weight:800;margin-top:2px;opacity:.96;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.45)}",
      R + ".lx-pod-4{display:flex;align-items:center;gap:8px;padding:7px 11px;border-radius:13px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.18);color:#f8fafc;font-size:11.5px;font-weight:800;margin-bottom:8px}",
      R + ".lx-pod-4rk{font-size:9px;font-weight:900;letter-spacing:.08em;padding:2px 6px;border-radius:999px;background:rgba(148,163,184,.25);color:#cbd5e1}",
      R + ".lx-pod-4sub{font-size:10.5px;opacity:.88;white-space:nowrap}",
      R + ".lx-pod-4 i{width:9px;height:9px;border-radius:50%;flex:none;box-shadow:0 0 0 1.5px rgba(255,255,255,.6)}",
      R + ".lx-cannons{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}",
      R + ".lx-cn{position:absolute;bottom:4px;width:7px;height:11px;border-radius:2px;opacity:0}",
      R + ".lx-cn-l{left:8px;animation:lxCannon 1.75s cubic-bezier(.15,.85,.35,1) var(--cd,0s) infinite}",
      R + ".lx-cn-r{right:8px;animation:lxCannon 1.75s cubic-bezier(.15,.85,.35,1) var(--cd,0s) infinite}",
      "@keyframes lxPodRise{0%{opacity:0;transform:translateY(34px) scale(.86)}100%{opacity:1;transform:none}}",
      "@keyframes lxPodHop{0%,100%{transform:translateY(0)}45%{transform:translateY(-7px) scale(1.06)}}",
      "@keyframes lxCannon{0%{opacity:0;transform:translate(0,0) rotate(0) scale(.6)}14%{opacity:1}78%{opacity:1}100%{opacity:0;transform:translate(var(--cx,60px),var(--cy,-120px)) rotate(var(--cr,240deg)) scale(1)}}",
      /* ---- Landscape / PC Tabletop View (min-width: 720px + landscape) ---- */
      "@media (min-width:720px) and (orientation:landscape){" +
        "html.ag-game-on " + R + ".lx.lx-pdl{display:grid!important;grid-template-columns:minmax(188px,240px) auto minmax(188px,240px);grid-template-rows:auto 1fr 1fr auto auto;column-gap:12px;row-gap:6px;align-items:center;justify-content:center;max-width:1120px!important;width:100%;margin:0 auto;height:100%;min-height:0;padding-bottom:4px}" +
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
        "html.ag-game-on " + R + ".lx.lx-pdl:has(.lx-rt.sl-three){grid-template-rows:auto auto 1fr auto auto}" +
        "html.ag-game-on " + R + ".lx.lx-pdl > .lx-rt.sl-three{grid-column:1 / -1;grid-row:2;width:100%;max-width:620px;margin:0 auto}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl:has(.lx-rt.sl-three) .bg-cv-wrap{grid-column:2;grid-row:3;width:min(calc(100dvh - 208px),calc(100vw - 390px),540px)!important}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint{width:min(calc((100dvh - 114px) / 0.58),calc(100vw - 390px),620px)!important;max-width:620px!important}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl:has(.lx-rt.sl-three) .bg-cv-wrap.sl-sprint{width:min(calc((100dvh - 208px) / 0.58),calc(100vw - 390px),580px)!important}" +
        "html.ag-game-on " + R + ".lx.lx-pdl:has(.lx-rt.sl-three) > .lx-rb.sl-one > .lx-cell{grid-column:3;grid-row:3;align-self:center}" +
        "html.ag-game-on " + R + "#ag-pane-ludo .lx-pdl > #ld-race{grid-column:2;grid-row:4;width:100%;max-width:540px;margin:0 auto!important}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl{grid-template-rows:auto auto 1fr 1fr auto}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .sl-bar-row{grid-column:1 / -1;grid-row:2;max-width:540px}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-cv-wrap{grid-row:3 / 5}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl > .lx-rt:not(.sl-three) > *:nth-child(1),html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl > .lx-rt:not(.sl-three) > *:nth-child(2){grid-row:3}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl > .lx-rb:not(.sl-three) > *:nth-child(1),html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl > .lx-rb:not(.sl-three) > *:nth-child(2){grid-row:4}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl.lx-few > .lx-rt.sl-one > .lx-cell{grid-row:3}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl.lx-few > .lx-rb.sl-one > .lx-cell{grid-row:4}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl:has(.lx-rt.sl-three){grid-template-rows:auto auto auto 1fr auto}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl > .lx-rt.sl-three{grid-row:3}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl:has(.lx-rt.sl-three) .bg-cv-wrap,html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl:has(.lx-rt.sl-three) > .lx-rb.sl-one > .lx-cell{grid-row:4}" +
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
      R + ".sl-shake," + R + "#ag-pane-snakes .bg-cv-wrap.sl-shake{animation:slShake .52s cubic-bezier(.36,.07,.19,.97) both}",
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
      ".ag-rules-card{width:100%;max-width:420px;max-height:84vh;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;border-radius:22px;padding:16px 16px 18px;color:#f8fafc;background:linear-gradient(165deg,#1e1b4b,#0f172a);border:1.5px solid rgba(251,191,36,.48);box-shadow:0 24px 60px -14px rgba(0,0,0,.85)}",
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
      ".ag-hist-list{display:flex;flex-direction:column;gap:7px;max-height:54vh;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}",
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
    root.addEventListener("animationend", function (ev) {
      if (ev.animationName === "lxEnter" && ev.target && ev.target.classList) {
        ev.target.classList.remove("lx-enter");
        if (ev.target.style && ev.target.style.animationDelay) ev.target.style.animationDelay = "";
      }
    });
    window.addEventListener("keydown", keyGuard, true);
    window.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      var md = document.getElementById("ag-rules-modal") || document.getElementById("ag-hist-modal") || document.getElementById("ag-lb-modal");
      if (md) { var wasRules = md.id === "ag-rules-modal"; md.remove(); if (wasRules) emit("modal"); e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    window.addEventListener("resize", function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () {
        drawThumbs();
        if (P.tab !== "quiz" && GAMES[P.tab]) { var fnR = GAMES[P.tab].onResize || GAMES[P.tab].onShow; if (fnR) { try { fnR(); } catch (e) { } } }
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
    version: "5.11.22",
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
    getPowerCardSprite: function () { return null; },
    getCrateSprite: function () { return null; },
    getMudTrapSprite: function () { return null; },
    ensureAvatarArt: function () { },
    ensureAllAvatarPacks: function () { },
    paintPiecePickers: paintPiecePickers,
    paintAvatarPickers: paintAvatarPickers,
    paintBoardBg: paintBoardBg,
    drawToken: drawToken,
    shade: shade,
    alpha: alpha,
    playSfx: playSfx,
    SND: SND,
    previewTrack: previewTrack,
    getActiveTrackInfo: getActiveTrackInfo,
    nextAutoTrack: nextAutoTrack,
    syncAutoMusic: syncAutoMusic,
    previewSfx: previewSfx,
    previewSoundboard: previewSoundboard,
    previewStereoTest: previewStereoTest,
    panFromX: panFromX,
    getStereo: function () { return P.stereo || "wide"; },
    playCrowd: playCrowd,
    drawWatermark: drawWatermark,
    diceThrowDur: diceThrowDur,
    makeSeedCode: makeSeedCode,
    normSeed: normSeed,
    makeMatchRng: makeMatchRng,
    getWatermark: function () { return P.watermark || ""; },
    getDiceThrow: function () { return P.diceThrow || "classic"; },
    getCallouts: calloutsModeNow,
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
    showActiveTwists: function (title, items) {
      var old = document.getElementById("ag-rules-modal"); if (old) old.remove();
      var list = (items && items.length) ? items : [["🏁", "<b>Classic Rules</b> — No extra board twists active in this match."]];
      var m = document.createElement("div");
      m.id = "ag-rules-modal"; m.className = "ag-rules-bg";
      m.innerHTML = '<div class="ag-rules-card" role="dialog" aria-modal="true">' +
        '<div class="ag-rules-hd"><h3>' + esc(title || "⚡ Active Match Rules") + '</h3>' +
        '<button type="button" class="ag-rules-x" aria-label="Close">✕</button></div>' +
        '<ul class="ag-rules-list">' + list.map(function (it) { return '<li><span>' + it[0] + '</span><div>' + it[1] + '</div></li>'; }).join("") + '</ul></div>';
      m.addEventListener("click", function (ev) { if (ev.target === m || ev.target.closest(".ag-rules-x")) { m.remove(); emit("modal"); } });
      document.body.appendChild(m);
      emit("modal");
      playSfx("click");
    },
    shareMatchResult: function (text, btn) {
      playSfx("click");
      if (navigator.share) {
        navigator.share({ title: "Soboro Arena Match Result", text: text }).catch(function () { copyText(text); });
        return;
      }
      copyText(text);
      if (btn) {
        var oldH = btn.innerHTML;
        btn.textContent = "✓ Result Copied!";
        setTimeout(function () { if (btn) btn.innerHTML = oldH; }, 1600);
      }
    },
    showRules: function (game) {
      var old = document.getElementById("ag-rules-modal"); if (old) old.remove();
      var isLudo = game === "ludo";
      var items = isLudo ? [
        ["🎲", "<b>Roll a 6</b> to bring a piece out of your yard and earn a bonus roll. Rolling <b>three 6s</b> in a row skips your turn."],
        ["⭐", "<b>Safe Stars &amp; Teleport:</b> Safe Stars protect pieces from capture. Enable <b>✨ Star Teleport</b> to spend a 6 on a Star and warp straight to the next clockwise Safe Star."],
        ["⚔️", "<b>Captures &amp; Home:</b> Landing on a rival sends them back to their yard and awards a bonus roll plus a <b>Power Card</b>. Multi-captures trigger <b>Double / Triple KO!</b> combos."],
        ["🎴", "<b>Power Cards (Offline):</b> Use <b>✨ 6</b> (guaranteed 6), <b>🛡️ Shield</b> (blocks captures until next turn), or <b>🧲 ±1 Nudge</b> (shift your dice by +1 or -1 after rolling; tapping Keep refunds it)."],
        ["🤝", "<b>2v2 Teams &amp; Safe Swap:</b> Opposite corners pair up and win once both teammates finish. With <b>🔄 2v2 Safe Swap</b>, a yard-stuck teammate can swap once per match onto their partner's Safe Star."],
        ["🕹️", "<b>House Rules &amp; Brawl Modes:</b> Mix <b>⚔️ Bounty Hunt</b> (first to 5 KOs wins), <b>⚡ 15T Points Rush</b>, <b>🔓 Kill to Enter</b>, <b>🧱 Blockades</b>, <b>💀 Sudden Death</b> (no Safe Stars after T35), <b>🔥 Revenge Buff</b> &amp; <b>⚡ Last-Stand</b> (exit yard on 5/6), <b>🎯 No-Mercy</b> (snipe at Home gate), <b>🌫️ Fog-of-War</b>, and <b>🎁 Mystery Crates</b>."],
        ["🎥", "<b>Studio &amp; Shortcuts:</b> Tune <b>Camera Zoom</b>, <b>Board Pop-Up Callouts (Full/Minimal/Off)</b>, <b>Dice Throw Physics</b> &amp; <b>Compact Spacing</b> in Arena Studio. Keys: <b>Space</b> roll, <b>P/Esc</b> pause, <b>G</b> Lucky 6, <b>S</b> Shield, <b>N</b> Nudge."]
      ] : [
        ["🎯", "<b>Classic (100), Sprint (50) &amp; Twin-Token:</b> Race 1 or <b>2 Twin Tokens</b> to the summit. Pick <b>Exact</b>, <b>Bounce-Back</b>, or <b>Relaxed</b> finish rules on Setup."],
        ["🗺️", "<b>Maps &amp; Custom Builder:</b> Play <b>Standard</b>, <b>Daily IST</b>, <b>Shuffled</b>, or design your own layout in the <b>✏️ Board Builder</b> (playable offline and in Online Rooms)."],
        ["🎴", "<b>5 Power Cards (Offline):</b> Earn <b>✨ Lucky 6</b>, <b>🛡️ Snake Shield</b>, <b>🧲 ±1 Nudge</b>, <b>🪈 Charmer Flute</b> (land on a snake tail to ride UP to its head), and <b>🟤 Trap-Setter</b> (drop a 2-turn Mud Trap behind you to halt rivals)."],
        ["⚡", "<b>Board Twists &amp; Weather:</b> Toggle <b>🌬️ High Wind</b> (+1 odd / -1 even rounds), <b>🌧️ Monsoon</b> (10s slide back 1), <b>✨ Golden Ladder</b> (2× XP + bonus roll), <b>☠️ Venom Poison</b> (-1 next roll on Viper/Mega bites), <b>⇄ Rival Swap Tiles</b>, <b>🪙 Coin Forge</b> (3 coins mint a card), <b>🌋 Escalation</b> (-1 ladder / +1 snake every 10 turns), <b>🔥 Sudden-Death Shrink</b>, <b>🌫️ Fog of War</b>, and <b>🎁 Mystery Crates</b>."],
        ["🐍", "<b>Shifting &amp; Endgame Snakes:</b> <b>Endgame Slither</b> smoothly glides snakes at 75/85/95 (36/42/46 on Sprint). Medium &amp; Hard also support <b>Frequent / Normal / Rare</b> periodic shifts. Tap any snake or ladder to inspect its exact jump."],
        ["🎥", "<b>Studio &amp; Shortcuts:</b> Adjust <b>Board Pop-Up Callouts (Full/Minimal/Off)</b>, <b>Camera Zoom</b> &amp; <b>Eco FX</b> in Arena Studio. Keys: <b>Space</b> roll, <b>P/Esc</b> pause, <b>G</b> Lucky 6, <b>S</b> Shield, <b>N</b> Nudge, <b>F</b> Flute, <b>T</b> Mud Trap."]
      ];
      var m = document.createElement("div");
      m.id = "ag-rules-modal"; m.className = "ag-rules-bg";
      m.innerHTML = '<div class="ag-rules-card" role="dialog" aria-modal="true">' +
        '<div class="ag-rules-hd"><h3>' + (isLudo ? '🎲 Ludo Arena Rules' : '🐍 Snakes &amp; Ladders Rules') + '</h3>' +
        '<button type="button" class="ag-rules-x" aria-label="Close">✕</button></div>' +
        '<ul class="ag-rules-list">' + items.map(function (it) { return '<li><span>' + it[0] + '</span><div>' + it[1] + '</div></li>'; }).join("") + '</ul></div>';
      m.addEventListener("click", function (ev) { if (ev.target === m || ev.target.closest(".ag-rules-x")) { m.remove(); emit("modal"); } });
      document.body.appendChild(m);
      emit("modal");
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
   * SHARED CORE EXPORT  (used by arena_snakes.js and arena_ludo.js)
   * Games are now separate files; they read these helpers from window.ArenaGamesCore.
   * P / root / pendingInvite are re-assigned inside the core, so they are exposed as live getters.
   * ===================================================================== */
  var core = window.ArenaGamesCore = {
    api: api,
    get P() { return P; },
    get root() { return root; },
    get pendingInvite() { return pendingInvite; },
    EXPIRE_MS: EXPIRE_MS,
    INVITE_BASE: INVITE_BASE,
    SHOWCASE_NAMES: SHOWCASE_NAMES,
    TAU: TAU,
    alpha: alpha,
    autoModeNow: autoModeNow,
    autoNext: autoNext,
    autoPillHTML: autoPillHTML,
    autoRotateOn: autoRotateOn,
    avatarLabelOf: avatarLabelOf,
    avatarPickerInnerHTML: avatarPickerInnerHTML,
    bracketHTML: bracketHTML,
    bracketMatchLabel: bracketMatchLabel,
    bright: bright,
    calloutsModeNow: calloutsModeNow,
    camModeNow: camModeNow,
    cardCastDomFx: cardCastDomFx,
    cardGainFx: cardGainFx,
    cinematicFxOn: cinematicFxOn,
    clearOnlineRoom: clearOnlineRoom,
    colorPickerHTML: colorPickerHTML,
    copyText: copyText,
    cycleSpeed: cycleSpeed,
    drawCardCastList: drawCardCastList,
    drawPaintedPowerCard: drawPaintedPowerCard,
    ecoNow: ecoNow,
    esc: esc,
    fbErr: fbErr,
    finMark: finMark,
    finNext: finNext,
    finPanel: finPanel,
    finRank: finRank,
    finRecord: finRecord,
    flash: flash,
    fsBtnHTML: fsBtnHTML,
    getPalette: getPalette,
    hex6: hex6,
    ico: ico,
    icons: icons,
    loadFb: loadFb,
    loadJsonLS: loadJsonLS,
    loadSeatPieces: loadSeatPieces,
    lookEnd: lookEnd,
    ls: ls,
    lsSet: lsSet,
    makeBracket: makeBracket,
    makeNudger: makeNudger,
    makeTurnTimer: makeTurnTimer,
    microShakeEl: microShakeEl,
    mixUniqueAvatars: mixUniqueAvatars,
    mixUniquePieces: mixUniquePieces,
    nextBracketMatch: nextBracketMatch,
    onlineReactHTML: onlineReactHTML,
    paintAvatarPickers: paintAvatarPickers,
    paintPiecePickers: paintPiecePickers,
    paintPodiumTokens: paintPodiumTokens,
    pauseOverlayHTML: pauseOverlayHTML,
    pieceLabelOf: pieceLabelOf,
    piecePickerInnerHTML: piecePickerInnerHTML,
    panFromX: panFromX,
    playHopSfx: playHopSfx,
    playSfx: playSfx,
    playCrowd: playCrowd,
    drawWatermark: drawWatermark,
    diceThrowDur: diceThrowDur,
    makeSeedCode: makeSeedCode,
    normSeed: normSeed,
    makeMatchRng: makeMatchRng,
    normWatermark: normWatermark,
    podiumHTML: podiumHTML,
    powerCardsOn: powerCardsOn,
    preloadPlayerAvatars: preloadPlayerAvatars,
    preloadPlayerPieces: preloadPlayerPieces,
    pulseDiceWellEl: pulseDiceWellEl,
    q: q,
    qa: qa,
    quickToolsHTML: quickToolsHTML,
    recordHistory: recordHistory,
    recordWeeklyLb: recordWeeklyLb,
    registerGame: registerGame,
    rejoinBannerHTML: rejoinBannerHTML,
    resChampAvatarHTML: resChampAvatarHTML,
    resConfettiHTML: resConfettiHTML,
    rr: rr,
    saveJsonLS: saveJsonLS,
    saveName: saveName,
    saveOnlineRoom: saveOnlineRoom,
    saveSeatPieces: saveSeatPieces,
    savedName: savedName,
    scaleCam: scaleCam,
    seatPilotBtnHTML: seatPilotBtnHTML,
    setAgPaused: setAgPaused,
    setEndgameTension: setEndgameTension,
    setPlaying: setPlaying,
    setPref: setPref,
    shade: shade,
    showHandoffBanner: showHandoffBanner,
    showcaseSpeedOff: showcaseSpeedOff,
    showcaseSpeedOn: showcaseSpeedOn,
    syncAutoBtn: syncAutoBtn,
    syncQuickTools: syncQuickTools,
    toggleInGameStudio: toggleInGameStudio,
    uiIco: uiIco,
    vibrate: vibrate
  };

  /* ---- shared 3D dice kit (was inside the Ludo block; Snakes & Ladders reuses it, so it now lives here) ---- */
  (function () {
    var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
    var FACE_ROT = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
    var REDUCE = false;
    try { REDUCE = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { }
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
        R + ".lx-bw.lx-enter," + R + ".bg-cv-wrap.lx-enter{animation:none}",
      R + ".ag-no-enter .lx-enter," + R + ".ag-no-enter .sl-hero," + R + ".ag-no-enter .lx-hero{animation:none!important}",
      R + ".ag-tab-swap .ag-pane:not(.ag-off) .lx-enter," + R + ".ag-tab-swap .ag-pane:not(.ag-off) .sl-hero," + R + ".ag-tab-swap .ag-pane:not(.ag-off) .lx-hero{animation:none!important}",
      R + "button{-webkit-tap-highlight-color:transparent}",

        /* hero */
        R + ".lx-hero{position:relative;overflow:hidden;width:100%;max-width:30rem;margin:0 auto;border-radius:22px;padding:18px 16px;color:#fff;border:1px solid rgba(255,255,255,.14);background:radial-gradient(120% 100% at 90% -10%,rgba(251,191,36,.38),transparent 55%),radial-gradient(90% 90% at -10% 110%,rgba(56,189,248,.32),transparent 55%),radial-gradient(70% 70% at 50% 125%,rgba(239,68,68,.25),transparent 60%),linear-gradient(160deg,#1e1b4b,#0b1020);box-shadow:0 18px 40px -18px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.18)}",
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
        /* ==============================================================
         * v5.11.0 ARCADE LOBBY UI REDESIGN (Bright + Dark Mode WOW)
         * ============================================================== */
        R + ".arc-lobby{display:flex;flex-direction:column;gap:11px;width:100%;max-width:30rem;margin:0 auto;padding-bottom:24px}",
        R + ".lx-g4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}",
        /* Vibrant Neon Arcade Player Profile & XP Card (rich in both Bright & Dark modes) */
        R + ".arc-prof{position:relative;overflow:hidden;border-radius:20px;padding:12px 13px;color:#fff;background:radial-gradient(120% 95% at 100% 0%,rgba(251,191,36,.32),transparent 52%),radial-gradient(90% 90% at 0% 100%,rgba(56,189,248,.28),transparent 55%),linear-gradient(145deg,#1e1b4b 0%,#2e1065 52%,#0f172a 100%);border:1.5px solid rgba(251,191,36,.42);box-shadow:0 12px 26px -12px rgba(30,27,75,.72),inset 0 1px 0 rgba(255,255,255,.22)}",
        R + ".arc-prof-sl{background:radial-gradient(120% 95% at 100% 0%,rgba(250,204,21,.28),transparent 52%),radial-gradient(90% 90% at 0% 100%,rgba(34,197,94,.32),transparent 55%),linear-gradient(145deg,#064e3b 0%,#14301f 55%,#0f172a 100%);border-color:rgba(74,222,128,.45)}",
        R + ".arc-prof-top{display:flex;align-items:center;flex-wrap:wrap;gap:8px}",
        "@media(max-width:380px){" + R + ".arc-prof-meta{min-width:calc(100% - 50px)}" + R + ".arc-prof-acts{width:100%;justify-content:flex-end}" + R + ".arc-pbtn{padding:4px 8px;font-size:10px}" + "}",
        R + ".arc-lv-badge{width:40px;height:40px;border-radius:13px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(180deg,#fef08a,#f59e0b 65%,#d97706);border:1.5px solid #fffbeb;color:#2b1200;box-shadow:0 4px 12px -2px rgba(245,158,11,.85),inset 0 1px 0 rgba(255,255,255,.75)}",
        R + ".arc-lv-badge span{font-size:8px;font-weight:900;letter-spacing:.08em;line-height:1;opacity:.85}",
        R + ".arc-lv-badge b{font-size:17px;font-weight:900;line-height:1}",
        R + ".arc-prof-meta{flex:1;min-width:0}",
        R + ".arc-prof-nm{font-size:14px;font-weight:900;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px rgba(0,0,0,.5)}",
        R + ".arc-prof-sub{font-size:10.5px;font-weight:700;color:#cbd5e1;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".arc-prof-acts{display:flex;align-items:center;gap:5px;flex:none}",
        R + ".arc-pbtn{display:inline-flex;align-items:center;gap:4px;padding:5px 9px;border-radius:999px;border:1.2px solid rgba(255,255,255,.28);background:rgba(255,255,255,.14);color:#fff!important;font-size:10.5px;font-weight:800;white-space:nowrap;transition:transform .12s,background .18s}",
        R + ".arc-pbtn:active{transform:scale(.92)}",
        R + ".arc-pbtn.gold{background:linear-gradient(180deg,#fde047,#f59e0b);border-color:#fef9c3;color:#2b1200!important;box-shadow:0 3px 10px -2px rgba(251,191,36,.75)}",
        R + ".arc-pbtn .lx-pci{width:13px;height:13px}",
        R + ".arc-xp-bar{height:8px;border-radius:999px;background:rgba(2,6,23,.52);border:1px solid rgba(255,255,255,.14);margin-top:9px;overflow:hidden}",
        R + ".arc-xp-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#38bdf8,#4ade80 50%,#facc15);box-shadow:0 0 10px rgba(74,222,128,.75);transition:width .4s ease}",
        R + ".arc-badges{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}",
        R + ".arc-badges span{font-size:10px;font-weight:800;padding:2.5px 8px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);color:#fef08a}",
        R + ".arc-m-hd{font-size:10px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#fde68a;margin:9px 0 4px}",
        R + ".arc-ms{display:flex;flex-direction:column;gap:5px}",
        R + ".arc-m{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:11px;background:rgba(2,6,23,.32);border:1px solid rgba(255,255,255,.1);font-size:11.5px;font-weight:700}",
        R + ".arc-m.done{background:rgba(34,197,94,.2);border-color:rgba(74,222,128,.45)}",
        R + ".arc-m-tx{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".arc-m-bar{width:64px;height:6px;border-radius:999px;background:rgba(255,255,255,.16);overflow:hidden;flex:none}",
        R + ".arc-m-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#fbbf24,#f97316)}",
        R + ".arc-m.done .arc-m-bar i{background:linear-gradient(90deg,#4ade80,#22c55e)}",
        R + ".arc-m-ct{flex:none;font-size:10.5px;font-weight:900;color:#e2e8f0;min-width:30px;text-align:right}",
        /* Arcade Section Decks (Elevated, Tinted Glass in Dark & Bright Modes) */
        R + ".arc-deck{position:relative;border-radius:20px;padding:13px;background:linear-gradient(165deg,rgba(30,41,59,.84),rgba(15,23,42,.92));border:1.5px solid rgba(129,140,248,.3);box-shadow:0 12px 28px -12px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.1)}",
        "html.bright-mode " + R + ".arc-deck{background:linear-gradient(165deg,#ffffff 0%,#f5f3ff 100%);border:1.5px solid rgba(99,102,241,.24);box-shadow:0 12px 28px -14px rgba(59,130,246,.24),0 2px 6px -2px rgba(15,23,42,.08),inset 0 1px 0 #ffffff}",
        "html.bright-mode " + R + ".arc-deck.arc-twists{background:linear-gradient(165deg,#ffffff 0%,#fdf2f8 100%);border-color:rgba(236,72,153,.24)}",
        "html.bright-mode " + R + ".arc-deck.arc-seats{background:linear-gradient(165deg,#ffffff 0%,#ecfdf5 100%);border-color:rgba(16,185,129,.26)}",
        R + ".arc-deck.arc-twists{padding:0;overflow:hidden}",
        R + ".arc-sec-hd{display:flex;align-items:center;gap:7px;font-size:11.5px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--ag-tx);margin-bottom:8px}",
        R + ".arc-sec-ic{width:24px;height:24px;border-radius:8px;flex:none;display:grid;place-items:center;font-size:13px;line-height:1;background:linear-gradient(135deg,var(--c1,#3b82f6),var(--c2,#6366f1));color:#fff;box-shadow:0 3px 8px -2px var(--c1,#3b82f6)}",
        /* Tactile 3D Color-Coded Arcade Tiles */
        R + ".lx-tile.arc-t{position:relative;overflow:hidden;border-radius:15px;padding:9px 6px 8px;background:rgba(30,41,59,.78);border:1.5px solid rgba(148,163,184,.28);box-shadow:0 3px 0 rgba(2,6,23,.5),inset 0 1px 0 rgba(255,255,255,.08);transition:transform .12s,box-shadow .18s,border-color .18s,background .18s}",
        "html.bright-mode " + R + ".lx-tile.arc-t{background:#ffffff;border:1.5px solid rgba(148,163,184,.36);box-shadow:0 3px 0 rgba(148,163,184,.28),0 4px 10px -4px rgba(15,23,42,.1)}",
        R + ".lx-tile.arc-t:active{transform:translateY(2px) scale(.97);box-shadow:0 1px 0 rgba(0,0,0,.3)}",
        R + ".lx-tile.arc-t .ic{width:34px;height:34px;border-radius:11px;flex:none;background:linear-gradient(135deg,var(--tc,#3b82f6),var(--tc2,#6366f1));color:#fff;box-shadow:0 4px 10px -3px var(--tc,#3b82f6),inset 0 1px 0 rgba(255,255,255,.4);font-size:17px}",
        R + ".lx-tile.arc-t .ic .ag-i{width:17px;height:17px;stroke-width:2.3}",
        /* Compact Horizontal Arcade Mode Tiles */
        R + ".lx-tile.arc-mode{flex-direction:row;align-items:center;justify-content:flex-start;gap:9px;padding:9px 10px;text-align:left}",
        R + ".arc-mt{display:flex;flex-direction:column;min-width:0;flex:1;gap:1px}",
        R + ".lx-tile.arc-mode .t{font-size:12.5px;font-weight:900;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".lx-tile.arc-mode .s{font-size:10px;font-weight:700;line-height:1.15;color:var(--ag-t2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        /* Compact Vertical 3-Col Tiles & 4-Col Bot Difficulty Pills */
        R + ".lx-tile.arc-compact{padding:8px 4px 7px;gap:3px}",
        R + ".lx-tile.arc-compact .ic{width:30px;height:30px;border-radius:10px;font-size:15px}",
        R + ".lx-tile.arc-compact .ic .ag-i{width:15px;height:15px}",
        R + ".lx-tile.arc-compact .t{font-size:11.5px;font-weight:900;line-height:1.1}",
        R + ".lx-tile.arc-compact .s{font-size:9.3px;font-weight:700;line-height:1.1}",
        R + ".lx-tile.arc-diff{padding:7px 3px 6px;gap:2px;border-radius:13px}",
        R + ".arc-de{font-size:16px;line-height:1}",
        R + ".lx-tile.arc-diff .t{font-size:11px;font-weight:900;line-height:1.1}",
        R + ".lx-tile.arc-pcount{padding:8px 4px;gap:4px}",
        R + ".lx-tile.arc-pcount .t{font-size:16px;font-weight:900;line-height:1}",
        /* SELECTED 3D ARCADE TILE STATE — Vivid Saturated Fill, Crisp White Text & 3D Lip */
        R + ".lx-tile.arc-t.on{background:linear-gradient(135deg,var(--tc,#3b82f6),var(--tc2,#6366f1))!important;border-color:rgba(255,255,255,.78)!important;color:#ffffff!important;box-shadow:0 4px 0 var(--tsh,#1d4ed8),0 10px 22px -6px var(--tc,#3b82f6),inset 0 1px 0 rgba(255,255,255,.55)!important}",
        R + ".lx-tile.arc-t.on .t{color:#ffffff!important;text-shadow:0 1px 2px rgba(0,0,0,.28)}",
        R + ".lx-tile.arc-t.on .s{color:rgba(255,255,255,.88)!important}",
        R + ".lx-tile.arc-t.on .ic{background:rgba(255,255,255,.24)!important;color:#fff!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.45)!important}",
        R + ".lx-tile.arc-t.on::after{content:'✓';position:absolute;top:4px;right:5px;width:15px;height:15px;border-radius:999px;display:grid;place-items:center;background:rgba(255,255,255,.92);color:var(--tsh,#1d4ed8);font-size:9.5px;font-weight:900;box-shadow:0 1px 4px rgba(0,0,0,.28)}",
        R + ".lx-tile.arc-diff.on::after{top:3px;right:3px;width:13px;height:13px;font-size:8.5px}",
        R + ".lx-tile.arc-pcount.on .dots i{box-shadow:0 0 0 1.5px rgba(255,255,255,.9),0 2px 4px rgba(0,0,0,.35)}",
        R + ".arc-note{margin-top:8px;padding:5px 10px;border-radius:10px;text-align:center;font-size:11px;font-weight:800;color:var(--ag-t2);background:rgba(148,163,184,.12);border:1px dashed rgba(148,163,184,.3)}",
        "html.bright-mode " + R + ".arc-note{background:rgba(99,102,241,.08);border-color:rgba(99,102,241,.24);color:#334155}",
        /* Collapsible Arcade Twists & Rules Header + Summary Chips */
        R + ".arc-acc-hd{width:100%;display:flex;align-items:center;gap:9px;padding:11px 13px;border:0;background:transparent;text-align:left}",
        R + ".arc-acc-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}",
        R + ".arc-acc-t b{font-size:12px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;color:var(--ag-tx)}",
        R + ".arc-chips{display:flex;flex-wrap:wrap;gap:4px}",
        R + ".arc-chips i{font-style:normal;font-size:9.5px;font-weight:800;padding:2px 7px;border-radius:999px;color:#fff;background:var(--ch,#6366f1);box-shadow:0 2px 6px -2px var(--ch,#6366f1)}",
        R + ".arc-acc-pill{flex:none;padding:4px 9px;border-radius:999px;font-size:10.5px;font-weight:900;background:rgba(168,85,247,.16);border:1px solid rgba(168,85,247,.42);color:var(--ag-tx)}",
        "html.bright-mode " + R + ".arc-acc-pill{background:#f3e8ff;border-color:#c084fc;color:#6b21a8}",
        R + ".arc-acc-body{padding:2px 13px 13px;border-top:1px solid var(--ag-bd)}",
        R + ".arc-shuf-btn{margin-top:7px;width:100%;padding:7px 10px;border-radius:12px;font-size:11.5px;font-weight:900;color:#fff!important;background:linear-gradient(135deg,#8b5cf6,#ec4899);border:1px solid rgba(255,255,255,.35);box-shadow:0 3px 0 #7e22ce,0 6px 14px -6px rgba(236,72,153,.7);transition:transform .12s}",
        R + ".arc-shuf-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #7e22ce}",
        /* Arcade Switch-Pill Rule Toggles */
        R + ".lx-rtog.arc-sw{gap:4px;padding:8px 9px;border-radius:14px;background:rgba(30,41,59,.74);border:1.5px solid rgba(148,163,184,.26);box-shadow:0 2px 0 rgba(2,6,23,.4);transition:transform .12s,border-color .18s,background .18s,box-shadow .18s}",
        "html.bright-mode " + R + ".lx-rtog.arc-sw{background:#ffffff;border-color:rgba(148,163,184,.34);box-shadow:0 2px 0 rgba(148,163,184,.24)}",
        R + ".arc-sw-top{display:flex;align-items:center;justify-content:space-between;gap:5px;width:100%}",
        R + ".arc-sw-top b{font-size:11.2px;font-weight:900;line-height:1.15;min-width:0}",
        R + ".arc-tog{position:relative;flex:none;width:28px;height:16px;border-radius:999px;background:rgba(148,163,184,.42);border:1px solid rgba(148,163,184,.35);transition:background .2s,border-color .2s}",
        R + ".arc-tog::after{content:'';position:absolute;top:1.5px;left:1.5px;width:11px;height:11px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:transform .2s cubic-bezier(.3,1.4,.5,1)}",
        R + ".lx-rtog.arc-sw.on{background:linear-gradient(135deg,var(--ac,#10b981),var(--ac2,#059669))!important;border-color:rgba(255,255,255,.72)!important;color:#fff!important;box-shadow:0 3px 0 rgba(0,0,0,.28),0 8px 18px -6px var(--ac,#10b981)!important}",
        R + ".lx-rtog.arc-sw.on small{color:rgba(255,255,255,.9)!important}",
        R + ".lx-rtog.arc-sw.on .arc-tog{background:rgba(255,255,255,.35);border-color:rgba(255,255,255,.75)}",
        R + ".lx-rtog.arc-sw.on .arc-tog::after{transform:translateX(12px)}",
        /* Color-Accented Arcade Seat Cards & Mix Chips */
        R + ".arc-seat-tip{font-size:10.5px;font-weight:700;color:var(--ag-t2);margin:-3px 0 8px}",
        R + ".arc-mix{background:linear-gradient(135deg,#6366f1,#8b5cf6)!important;border-color:rgba(255,255,255,.4)!important;color:#fff!important;box-shadow:0 2px 8px -2px rgba(99,102,241,.65)}",
        R + ".lx-nr.arc-seat{position:relative;overflow:hidden;padding:6px 7px 6px 10px;border-radius:15px;border:1.5px solid var(--sc,var(--ag-bd));background:linear-gradient(90deg,var(--scb,rgba(99,102,241,.14)),var(--ag-bg2) 48%);box-shadow:0 3px 0 rgba(15,23,42,.2)}",
        "html.bright-mode " + R + ".lx-nr.arc-seat{background:linear-gradient(90deg,var(--scb,rgba(99,102,241,.12)),#ffffff 52%);box-shadow:0 3px 0 rgba(15,23,42,.1),0 4px 10px -5px var(--sc,#6366f1)}",
        R + ".lx-nr.arc-seat::before{content:'';position:absolute;left:0;top:0;bottom:0;width:4.5px;background:var(--sc,#3b82f6)}",
        R + ".lx-nr.arc-seat.open{box-shadow:0 0 0 2px var(--sc,#f59e0b),0 8px 18px -6px var(--sc,#f59e0b)}",
        /* Online Controls & Showcase Banner */
        R + ".arc-in{border-width:1.5px!important;border-color:rgba(139,92,246,.38)!important;font-weight:800!important}",
        R + ".arc-join-row{display:flex;gap:7px;margin-top:10px}",
        R + ".arc-pin{width:5.6rem!important;text-align:center;letter-spacing:.22em;font-weight:900!important;font-size:15px!important;border-color:rgba(56,189,248,.55)!important}",
        R + ".arc-join-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;padding:.6rem .8rem;border-radius:14px;font-weight:900;font-size:13px;color:#fff!important;background:linear-gradient(135deg,#0ea5e9,#2563eb);border:1px solid rgba(255,255,255,.4);box-shadow:0 3px 0 #1d4ed8,0 6px 14px -6px rgba(37,99,235,.75)}",
        R + ".arc-join-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #1d4ed8}",
        R + ".arc-watch-btn{background:linear-gradient(135deg,#8b5cf6,#6d28d9)!important;color:#fff!important;border-color:rgba(255,255,255,.35)!important;box-shadow:0 3px 0 #4c1d95}",
        R + ".arc-show-box{padding:11px 12px;border-radius:15px;background:linear-gradient(135deg,rgba(168,85,247,.2),rgba(236,72,153,.14));border:1.5px solid rgba(192,132,252,.55);font-size:12px;font-weight:700;text-align:center;line-height:1.4}",
        /* Chunky 3D Arcade PLAY NOW CTA */
        R + ".lx-cta.arc-go{border-radius:18px;padding:.95rem 1rem;font-size:16px;font-weight:900;letter-spacing:.05em;color:#ffffff!important;text-shadow:0 1px 3px rgba(0,0,0,.35);background:linear-gradient(180deg,#4ade80 0%,#22c55e 45%,#16a34a 100%)!important;border:1.5px solid #bbf7d0!important;box-shadow:0 5px 0 #15803d,0 14px 28px -8px rgba(22,163,74,.78),inset 0 2px 0 rgba(255,255,255,.55)!important;transition:transform .1s,box-shadow .1s}",
        R + ".lx-cta.arc-go:active:not(:disabled){transform:translateY(3px) scale(.99)!important;box-shadow:0 2px 0 #15803d,0 6px 14px -4px rgba(22,163,74,.6)!important}",
        R + ".lx-cta.arc-go-cup{color:#2b1200!important;text-shadow:none;background:linear-gradient(180deg,#fef08a 0%,#fbbf24 45%,#f59e0b 100%)!important;border-color:#fef9c3!important;box-shadow:0 5px 0 #b45309,0 14px 28px -8px rgba(245,158,11,.8),inset 0 2px 0 rgba(255,255,255,.7)!important}",
        R + ".lx-cta.arc-go-cup:active:not(:disabled){box-shadow:0 2px 0 #b45309!important}",
        R + ".lx-cta.arc-go-net{background:linear-gradient(180deg,#f472b6 0%,#ec4899 45%,#9333ea 100%)!important;border-color:#fbcfe8!important;box-shadow:0 5px 0 #6b21a8,0 14px 28px -8px rgba(147,51,234,.78),inset 0 2px 0 rgba(255,255,255,.5)!important}",
        R + ".lx-cta.arc-go-net:active:not(:disabled){box-shadow:0 2px 0 #6b21a8!important}",
        R + ".lx-cta.arc-go-show{background:linear-gradient(180deg,#c084fc 0%,#8b5cf6 48%,#6d28d9 100%)!important;border-color:#e9d5ff!important;box-shadow:0 5px 0 #4c1d95,0 14px 28px -8px rgba(109,40,217,.78),inset 0 2px 0 rgba(255,255,255,.5)!important}",
        R + ".lx-cta.arc-go-show:active:not(:disabled){box-shadow:0 2px 0 #4c1d95!important}",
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
        R + ".lx-kill-tag{display:inline-flex;align-items:center;gap:2px;margin-top:3px;padding:1.5px 6px;border-radius:999px;background:rgba(127,29,29,.88);border:1px solid #fca5a5;color:#fecaca!important;font-size:8.5px;line-height:1.1;font-weight:900;white-space:nowrap;width:fit-content}",
        R + ".lx-pfoot{display:flex;flex-direction:column;gap:3px;width:100%;min-width:0;padding:3px 4px;border-radius:11px;background:rgba(10,15,30,.76);-webkit-backdrop-filter:blur(8px) saturate(135%);backdrop-filter:blur(8px) saturate(135%);border:1px solid rgba(255,255,255,.22);box-shadow:0 4px 12px -4px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.12)}",
        "html.no-glass " + R + ".lx-pfoot{background:transparent;border-color:transparent;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}",
        R + ".lx-pfoot.empty{display:none}",
        R + ".lx-pstat{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0}",
        R + ".lx-pcards{display:flex;align-items:center;gap:3px;width:100%;min-width:0}",
        R + ".lx-pcards .lx-pcd{flex:1 1 0;min-width:0;padding:2.5px 2px;border-radius:8px;font-size:9.2px;gap:2px}",
        R + ".lx-pcards .lx-pci{width:12px;height:12px}",
        R + ".lx-need{display:inline-flex;align-items:center;gap:2px;padding:2px 6px;border-radius:999px;background:rgba(15,23,42,.86);border:1.5px solid #fde047;color:#fde047!important;font-size:9.5px;line-height:1.15;font-weight:900;white-space:nowrap;box-shadow:0 2px 8px -2px rgba(251,191,36,.55)}",
        R + ".lx-buff{display:inline-flex;align-items:center;gap:2px;padding:2px 6px;border-radius:999px;font-size:9.5px;line-height:1.15;font-weight:900;white-space:nowrap;color:#fff!important;border:1px solid rgba(255,255,255,.5)}",
        R + ".lx-buff.sh{background:linear-gradient(135deg,#0284c7,#2563eb);border-color:#bae6fd}",
        R + ".lx-buff.gd{background:linear-gradient(135deg,#f59e0b,#ea580c);border-color:#fde047}",
        R + ".lx-buff.bnt{background:linear-gradient(135deg,#ef4444,#b91c1c);border-color:#fca5a5}",
        R + ".lx-buff.fog{background:rgba(30,41,59,.92);border-color:rgba(148,163,184,.55);color:#cbd5e1!important}",
        R + ".lx-buff.left{background:rgba(71,85,105,.92);border-color:rgba(203,213,225,.55);color:#f1f5f9!important}",
        R + ".lx-swap-btn{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:3px 9px;border-radius:999px;border:1.5px solid #a7f3d0;background:linear-gradient(135deg,#06b6d4,#10b981);color:#fff!important;font-size:9.8px;line-height:1.15;font-weight:900;white-space:nowrap;box-shadow:0 0 12px -2px rgba(16,185,129,.9);animation:lxPcd 1.5s ease-in-out infinite}",
        R + ".lx-swap-btn:active{transform:scale(.92)}",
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
      R + ".lx-qbtn .ag-i{width:14px;height:14px}",
      R + ".lx-qbtn.as-fsbtn.on{border-color:var(--ag-onb);color:var(--ag-ac)}",
      R + ".lx-mbadge," + R + ".sl-dbadge{cursor:pointer;transition:transform .12s}",
      R + ".lx-mbadge:active," + R + ".sl-dbadge:active{transform:scale(.93)}",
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
        "@media(max-width:410px){" + R + "#ag-pane-snakes .lx-top{gap:2px}" + R + "#ag-pane-snakes .lx-ib{width:25px;height:25px;border-radius:8px}" + R + "#ag-pane-snakes .lx-ib .ag-i{width:12.5px;height:12.5px}" + R + "#ag-pane-snakes .lx-pill{height:25px;padding:0 .38rem;font-size:9.5px}" + R + "#ag-pane-snakes .sl-dbadge{font-size:8.5px;padding:2.5px 5px}" + R + "#ag-pane-snakes .lx-msg{padding:.26rem .4rem;font-size:10.5px}}",
        R + ".lx-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:start}",
        R + ".lx-row.lx-rt{align-items:end}",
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
          "html.ag-game-on " + R + ".lx.lx-pdl{flex:1 1 0;height:100%;min-height:0!important;max-height:100%;width:100%;gap:4px!important;padding-bottom:2px!important;overflow:hidden}" +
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
        "html.ag-game-on " + R + "#ag-pane-ludo .lx-bw{width:min(100%,calc(100vh - 228px),calc(100vw - 2px));width:min(100%,calc(100dvh - 228px),calc(100vw - 2px));min-width:220px;max-width:640px}",
        "html.ag-game-on " + R + "#ag-pane-ludo .lx.lx-few .lx-bw{width:min(100%,calc(100vh - 292px),calc(100vw - 2px));width:min(100%,calc(100dvh - 292px),calc(100vw - 2px));min-width:220px;max-width:640px}",
        "html.ag-game-on " + R + "#ag-pane-ludo .lx-bw.has-scroll{width:min(100vw,calc(100vh - 212px));width:min(100vw,calc(100dvh - 212px));min-width:220px;max-width:660px}",
        "html.ag-game-on " + R + "#ag-pane-ludo .lx.lx-few .lx-bw.has-scroll{width:min(100vw,calc(100vh - 276px));width:min(100vw,calc(100dvh - 276px));min-width:220px;max-width:660px}",
        R + "#ag-pane-ludo .lx-pc.lx-emb{margin-right:0;padding-right:16px;min-width:0}",
        R + "#ag-pane-ludo .lx-pc.lx-emb.lx-has-tbar{padding-right:16px}",
        R + "#ag-pane-ludo .lx-pc.lx-emb .lx-tbar{right:4px;width:6px;top:6px;bottom:6px}",
        R + "#ag-pane-ludo .lx-few .lx-pc.lx-emb{margin-right:0;padding-right:20px}",
        R + "#ag-pane-ludo .lx-few .lx-pc.lx-emb.lx-has-tbar{padding-right:20px}",
        R + "#ag-pane-ludo .lx-few .lx-tbar{right:6px;width:7px}",
        R + "#ag-pane-ludo .lx-top," + R + "#ag-pane-ludo .lx-row{padding:0 4px;max-width:100%;box-sizing:border-box}",
        R + "#ag-pane-ludo .lx-pdl{padding-bottom:2px}",
        R + "#ag-pane-ludo #ld-race{width:100%;max-width:520px;min-width:0;margin:0 auto;padding:0 6px;box-sizing:border-box;flex:none}",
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
        R + ".lx-well.dice-nudge{border-color:#d8b4fe!important;box-shadow:inset 0 0 14px rgba(192,132,252,.55),0 0 16px #a855f7!important}",
        R + ".lx-well.dice-hot{border-color:#fb923c!important;box-shadow:inset 0 0 14px rgba(249,115,22,.55),0 0 16px #ef4444!important}",
        R + ".lx-well.dice-drama{border-color:#fde047!important;box-shadow:inset 0 0 16px rgba(251,191,36,.65),0 0 22px 2px rgba(239,68,68,.85)!important;animation:lxWellGlow .85s ease-in-out infinite!important}",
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
        R + ".lx-util{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;width:100%;max-width:100%;min-width:0;box-sizing:border-box;flex:none;padding:5px 8px;border-radius:14px;background:rgba(15,23,42,.66);border:1.5px solid rgba(255,255,255,.22);color:#f8fafc;box-shadow:0 8px 20px -8px rgba(0,0,0,.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}",
        "html.bright-mode " + R + ".lx-util{background:rgba(15,23,42,.68);border-color:rgba(255,255,255,.28);color:#f8fafc}",
        R + ".lx-util .lx-qbtn," + R + ".lx-util .lx-uemo," + R + ".lx-util .lx-qchat{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.26);color:#f8fafc}",
        "html.bright-mode " + R + ".lx-util .lx-qbtn,html.bright-mode " + R + ".lx-util .lx-uemo,html.bright-mode " + R + ".lx-util .lx-qchat{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.3);color:#f8fafc}",
        R + ".lx-uemos{display:flex;align-items:center;gap:4px;flex:1 1 auto;min-width:0;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x!important}",
        R + ".lx-uemos::-webkit-scrollbar{display:none}",
        R + ".lx-uemos button{flex:none}",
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

        /* Upgraded Arcade Champions Winners Screen (Shared by Ludo & Snakes & Ladders) */
        R + ".lx-res-wrap{width:100%;max-width:30rem;margin:0 auto;padding-bottom:calc(88px + env(safe-area-inset-bottom,0px))}",
        R + ".lx-res{position:relative;overflow:hidden;border-radius:24px;padding:22px 14px 18px;text-align:center;color:#fff;border:1.5px solid rgba(253,224,71,.42);background:radial-gradient(110% 65% at 50% -8%,rgba(251,191,36,.44),transparent 58%),radial-gradient(85% 60% at 0% 100%,rgba(168,85,247,.28),transparent 60%),radial-gradient(85% 60% at 100% 100%,rgba(56,189,248,.26),transparent 60%),linear-gradient(170deg,#1e1b4b 0%,#151238 52%,#090e1d 100%);box-shadow:0 24px 50px -16px rgba(0,0,0,.82),inset 0 1px 0 rgba(255,255,255,.24)}",
        R + ".lx-res.lx-res-sl{background:radial-gradient(110% 65% at 50% -8%,rgba(250,204,21,.44),transparent 58%),radial-gradient(85% 60% at 0% 100%,rgba(34,197,94,.3),transparent 60%),radial-gradient(85% 60% at 100% 100%,rgba(14,165,233,.26),transparent 60%),linear-gradient(170deg,#064e3b 0%,#132a24 52%,#09111c 100%);border-color:rgba(134,239,172,.45)}",
        R + ".lx-res>*{position:relative;z-index:2}",
        R + ".lx-res-rays{position:absolute!important;left:50%;top:-70px;width:460px;height:460px;margin-left:-230px;z-index:0!important;pointer-events:none;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(253,224,71,.16) 0deg 12deg,transparent 12deg 30deg);-webkit-mask-image:radial-gradient(circle,rgba(0,0,0,.95) 8%,rgba(0,0,0,0) 68%);mask-image:radial-gradient(circle,rgba(0,0,0,.95) 8%,rgba(0,0,0,0) 68%);animation:lxSpinZ 22s linear infinite}",
        R + ".lx-cf{position:absolute!important;top:-16px;z-index:1!important;width:8px;height:14px;border-radius:2px;opacity:0;animation:lxCf var(--t,3s) linear var(--d,0s) infinite}",
        R + ".lx-res-hero{display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:6px}",
        R + ".lx-trophy{font-size:60px;line-height:1;animation:lxTrophy 1.8s ease-in-out infinite;filter:drop-shadow(0 10px 18px rgba(251,191,36,.72))}",
        R + ".lx-res-av{position:relative;width:58px;height:58px;border-radius:18px;padding:2px;display:grid;place-items:center;font-size:24px;font-weight:900;color:#fff;background:linear-gradient(135deg,#fef08a,#f59e0b 55%,var(--ac,#fbbf24));box-shadow:0 0 0 2px rgba(255,255,255,.45),0 10px 24px -6px var(--ac,#fbbf24)}",
        R + ".lx-res-av .ag-av-img{width:100%;height:100%;object-fit:cover;border-radius:15px;display:block;background:#0f172a}",
        R + ".lx-res-av-crn{position:absolute;top:-13px;right:-9px;font-size:20px;line-height:1;transform:rotate(14deg);filter:drop-shadow(0 2px 5px rgba(0,0,0,.6))}",
        R + ".lx-wt{display:inline-flex;align-items:center;gap:5px;padding:3px 12px;border-radius:999px;font-size:10.5px;font-weight:900;letter-spacing:.26em;text-transform:uppercase;color:#2b1200;background:linear-gradient(180deg,#fef08a,#f59e0b);border:1px solid #fffbeb;box-shadow:0 4px 14px -4px rgba(251,191,36,.85);margin-top:4px}",
        R + ".lx-wn{font-size:30px;line-height:1.1;font-weight:900;margin:6px 0 8px;background:linear-gradient(180deg,#ffffff 20%,#fef08a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 4px 16px var(--wc,#fbbf24))}",
        R + ".lx-wsub{font-size:12.5px;font-weight:800;color:#fde68a;margin:-2px 0 10px}",
        R + ".arc-res-card{border-radius:16px;background:rgba(15,23,42,.56);border:1px solid rgba(255,255,255,.16);padding:11px 12px;margin-top:10px;text-align:left;color:#f8fafc;font-size:12px;font-weight:700;box-shadow:inset 0 1px 0 rgba(255,255,255,.1)}",
        R + ".arc-res-hd{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:900;font-size:12px;letter-spacing:.02em;margin-bottom:7px;color:#fff}",
        R + ".arc-res-row{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:5px 8px;border-radius:10px;background:rgba(255,255,255,.06);margin-top:4px}",
        R + ".arc-res-row.mvp{background:linear-gradient(90deg,rgba(251,191,36,.22),rgba(255,255,255,.06));border:1px solid rgba(253,224,71,.42)}",
        R + ".arc-mvp-tag{font-size:9px;font-weight:900;padding:1.5px 6px;border-radius:999px;background:linear-gradient(180deg,#fef08a,#f59e0b);color:#2b1200;margin-left:5px;vertical-align:1px}",
        R + ".arc-res-xp{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:900;background:rgba(251,191,36,.22);border:1px solid rgba(253,224,71,.55);color:#fef08a}",
        R + ".arc-res-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}",
        R + ".arc-res-kpi{padding:7px 4px;border-radius:11px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);text-align:center}",
        R + ".arc-res-kpi b{display:block;font-size:16px;font-weight:900;line-height:1.1;color:#fff}",
        R + ".arc-res-kpi span{display:block;font-size:9.5px;font-weight:700;color:#cbd5e1;margin-top:2px}",
        R + ".arc-res-bds{margin-top:8px;display:flex;flex-wrap:wrap;gap:5px}",
        R + ".arc-res-bd{font-size:10.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);color:#f8fafc}",
        R + ".arc-res-bd.new{background:linear-gradient(180deg,#fef08a,#f59e0b);color:#2b1200;border-color:#fffbeb;box-shadow:0 3px 10px -2px rgba(251,191,36,.75)}",
        R + ".arc-res-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}",
        R + ".arc-res-sec{display:flex;align-items:center;justify-content:center;gap:6px;padding:.85rem .9rem;border-radius:18px;font-weight:900;font-size:14px;color:#fff!important;background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.32);box-shadow:0 4px 0 rgba(2,6,23,.48);transition:transform .1s,box-shadow .1s}",
        R + ".arc-res-sec:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(2,6,23,.48)}",
        "#quiz-arena-root[data-ag-eco='1'] .lx-res-rays,#quiz-arena-root[data-ag-eco='1'] .lx-cf{animation:none!important}",
        "@media(prefers-reduced-motion:reduce){" + R + ".lx-res-rays," + R + ".lx-cf," + R + ".lx-trophy," + R + ".lx-pod-crn," + R + ".lx-pod-tok{animation:none!important}}",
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
        "#quiz-arena-root[data-as-dthrow='high'] .lx-well .lx-die.jump{animation:lxWellRollHigh var(--jd,1.1s) cubic-bezier(.22,.82,.35,1)}",
        "@keyframes lxWellRollHigh{0%{transform:translateY(0) scale(1)}28%{transform:translateY(-22px) scale(1.24)}58%{transform:translateY(-10px) scale(1.12)}82%{transform:translateY(2px) scale(.94)}92%{transform:translateY(-4px) scale(1.05)}100%{transform:translateY(0) scale(1)}}",
        "#quiz-arena-root[data-as-dthrow='slam'] .lx-well .lx-die.jump{animation:lxWellRollSlam var(--jd,1.05s) cubic-bezier(.18,.88,.28,1)}",
        "@keyframes lxWellRollSlam{0%{transform:translateY(0) scale(1)}26%{transform:translateY(-16px) scale(1.22)}68%{transform:translateY(-14px) scale(1.16)}82%{transform:translateY(4px) scale(1.18,.82)}91%{transform:translateY(-2px) scale(.94,1.06)}100%{transform:translateY(0) scale(1)}}",
        "#quiz-arena-root[data-as-dthrow='flick'] .lx-well .lx-die.jump{animation:lxWellRollFlick var(--jd,.65s) cubic-bezier(.2,1.1,.4,1)}",
        "@keyframes lxWellRollFlick{0%{transform:scale(1)}35%{transform:scale(.86) rotate(-6deg)}75%{transform:scale(1.06) rotate(3deg)}100%{transform:scale(1) rotate(0)}}",
        "#quiz-arena-root[data-ag-density='compact'] .lx-pc.lx-emb{padding:2px 5px;gap:4px;border-radius:12px;border-width:2px;min-height:0}",
        "#quiz-arena-root[data-ag-density='compact'] .lx-avw{width:34px}",
        "#quiz-arena-root[data-ag-density='compact'] .lx-emb .lx-av{width:28px;height:28px;font-size:12.5px}",
        "#quiz-arena-root[data-ag-density='compact'] .lx-emb .lx-nm{font-size:8.2px}",
        "#quiz-arena-root[data-ag-density='compact'] .lx-well{width:36px;height:36px;border-radius:9px}",
        "#quiz-arena-root[data-ag-density='compact'] .lx-well .lx-die{--s:24px}",
        "#quiz-arena-root[data-ag-density='compact'] .lx-few .lx-pc.lx-emb{padding:4px 8px;min-height:58px}",
        "#quiz-arena-root[data-ag-density='compact'] .lx-few .lx-well{width:54px;height:54px;border-radius:13px}",
        "#quiz-arena-root[data-ag-density='compact'] .lx-few .lx-well .lx-die{--s:37px}",
        "#quiz-arena-root[data-ag-density='compact'] .lx-pfoot .lx-pcards .lx-pcd{height:clamp(38px,6dvh,50px);border-radius:7px}",
        "#quiz-arena-root[data-ag-density='compact'] .lx-util{padding:2.5px 7px}",
        "html.ag-game-on #quiz-arena-root[data-ag-density='compact'] #ag-pane-ludo .lx-bw{width:min(100%,calc(100dvh - 196px),calc(100vw - 2px))}",
        "html.ag-game-on #quiz-arena-root[data-ag-density='compact'] #ag-pane-ludo .lx.lx-few .lx-bw{width:min(100%,calc(100dvh - 246px),calc(100vw - 2px))}",
        "html.ag-game-on #quiz-arena-root[data-ag-density='compact'] #ag-pane-snakes .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100dvh - 214px),calc(100vw - 2px))}",
        "html.ag-game-on #quiz-arena-root[data-ag-density='compact'] #ag-pane-snakes .bg-box.lx-few .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100dvh - 266px),calc(100vw - 2px))}",
        R + ".arc-seed-row{display:flex;align-items:center;gap:6px;margin-top:9px}",
        R + ".arc-seed-in{flex:1;min-width:0;padding:6px 10px;border-radius:11px;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);font-size:12px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;outline:none}",
        R + ".arc-seed-in:focus{border-color:var(--ag-onb)}",
        R + ".arc-seed-btn{flex:none;padding:6px 10px;border-radius:11px;border:1.2px solid var(--ag-bd);background:var(--ag-bg2);color:var(--ag-tx);font-size:11px;font-weight:800}",
        R + ".arc-seed-card{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;border-radius:14px;background:rgba(15,23,42,.56);border:1.2px solid rgba(56,189,248,.42);margin-top:10px;color:#f8fafc}",
        R + ".arc-seed-code{font-family:monospace;font-size:15px;font-weight:900;letter-spacing:.16em;color:#7dd3fc}",
        R + ".arc-seed-acts{display:flex;gap:5px;flex:none}",
        R + ".arc-seed-pill{padding:5px 9px;border-radius:9px;border:1px solid rgba(255,255,255,.32);background:rgba(255,255,255,.14);color:#fff!important;font-size:11px;font-weight:800}",
        R + ".arc-seed-pill.go{background:linear-gradient(135deg,#0ea5e9,#2563eb);border-color:#bae6fd}",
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
        R + ".lx-pcd.flute.has{border-color:rgba(110,231,183,.9);box-shadow:0 0 8px -2px rgba(16,185,129,.7)}",
        R + ".lx-pcd.trap.has{border-color:rgba(251,191,36,.88);box-shadow:0 0 8px -2px rgba(217,119,6,.7)}",
        R + ".lx-pcd.flute.live{opacity:1;background:linear-gradient(135deg,#10b981,#047857);border-color:#a7f3d0;box-shadow:0 0 12px -2px #10b981}",
        R + ".lx-pcd.trap.live{opacity:1;background:linear-gradient(135deg,#b45309,#78350f);border-color:#fde68a;box-shadow:0 0 12px -2px #d97706}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.flute{background-image:linear-gradient(160deg,#065f46,#022c22)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.trap{background-image:linear-gradient(160deg,#78350f,#451a03)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.flute .lx-pemo," + R + ".lx-pfoot .lx-pcards .lx-pcd.trap .lx-pemo{font-size:clamp(16px,2.5dvh,22px);line-height:1;margin-bottom:8px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))}",
        R + ".lx-buff.vnm{background:linear-gradient(135deg,#65a30d,#3f6212);border-color:#bef264}",
        R + ".lx-buff.cn{background:linear-gradient(135deg,#eab308,#b45309);border-color:#fef08a}",
        R + ".lx-buff.flt{background:linear-gradient(135deg,#059669,#0d9488);border-color:#a7f3d0}",
        R + ".lx-pcd.live{opacity:1;background:linear-gradient(135deg,#f59e0b,#ea580c);border-color:#fde047;box-shadow:0 0 12px -2px #fbbf24;animation:lxPcd 1.6s ease-in-out infinite}",
        R + ".lx-pcd.shield.live{opacity:1;background:linear-gradient(135deg,#38bdf8,#2563eb);border-color:#bae6fd;box-shadow:0 0 12px -2px #38bdf8}",
        R + ".lx-pcd.on{opacity:1;background:linear-gradient(135deg,#22c55e,#15803d);border-color:#fff;box-shadow:0 0 10px -1px #4ade80}",
        R + ".lx-pcd:active:not(:disabled){transform:scale(.92)}",
        /* ---- Mirrored Portrait Collectible Power Cards (v5.9.7 single power_cards.png sprite sheet) ---- */
        R + ".lx-mid-p{display:flex;align-items:center;justify-content:center;margin-top:2px}",
        R + ".lx-mid-p.empty{display:none}",
        R + ".lx-mid-p .lx-pbtn{padding:1px 6px;font-size:8.5px;border-width:1px;background:rgba(15,23,42,.62)}",
        R + ".lx-few .lx-mid-p .lx-pbtn{padding:2.5px 9px;font-size:10px;margin-top:2px}",
        R + ".lx-pfoot{position:relative;z-index:5;background:transparent;border-color:transparent;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;padding:1px 0;gap:2px;overflow:visible}",
        R + ".lx-pfoot .lx-pstat{justify-content:center}",
        R + ".lx-pfoot:has(.lx-pcards) .lx-pstat{position:static;transform:none;flex-wrap:nowrap;white-space:nowrap;gap:3px;margin:0 0 1.5px;max-width:100%;overflow:hidden;pointer-events:none}",
        R + ".lx-pfoot:has(.lx-pcards) .lx-pstat .lx-swap-btn{pointer-events:auto}",
        R + ".lx-pfoot:has(.lx-pcards) .lx-lock," + R + ".lx-pfoot:has(.lx-pcards) .lx-need," + R + ".lx-pfoot:has(.lx-pcards) .lx-hot6," + R + ".lx-pfoot:has(.lx-pcards) .lx-buff{font-size:8.3px;padding:1.5px 5px;box-shadow:0 2px 6px rgba(0,0,0,.65)}",
        R + ".lx-pfoot .lx-pcards{justify-content:center;gap:4px;width:100%;max-width:100%;min-width:0;overflow:visible}",
        R + ".lx-pfoot .lx-pcards .lx-pcd{position:relative;flex:0 1 auto;width:auto;max-width:calc((100% - 8px) / 3);height:clamp(48px,7.2dvh,68px);aspect-ratio:3/4;flex-direction:column;justify-content:center;align-items:center;padding:0;border-radius:9px;border:1.5px solid rgba(255,255,255,.35);background-color:rgba(15,23,42,.86);background-repeat:no-repeat;background-position:center;background-size:100% 100%;overflow:hidden;box-shadow:0 4px 10px -3px rgba(0,0,0,.72);--fy:-74px;transition:transform .22s cubic-bezier(.2,1.4,.4,1),filter .25s,opacity .25s,box-shadow .22s}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)){gap:3px}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd{flex:1 1 0;width:0;min-width:0;max-width:44px;height:auto;max-height:clamp(46px,6.8dvh,60px);border-radius:8px}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)){gap:2px}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{flex:1 1 0;width:0;min-width:0;max-width:38px;height:auto;max-height:clamp(44px,6.3dvh,54px);border-radius:7px}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd .lx-pemo{font-size:clamp(13px,2dvh,17px);margin-bottom:6px}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd .lx-pemo{font-size:clamp(11px,1.7dvh,15px);margin-bottom:5px}",
        R + ".lx-few .lx-pfoot .lx-pcards{gap:5px}",
        R + ".lx-few .lx-pfoot .lx-pcards .lx-pcd," + R + ".lx-few .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," + R + ".lx-few .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{flex:0 1 auto;width:auto;max-width:calc((100% - 20px) / 5);height:clamp(54px,8.2dvh,74px);max-height:74px;border-radius:9px}",
        R + ".lx-tcell .lx-pfoot .lx-pcards .lx-pcd{--fy:74px}",
        R + ".lx-pfoot .lx-pcards .lx-pcd .lx-pci{width:56%;height:auto;aspect-ratio:1;margin-bottom:10px}",
        R + ".lx-pfoot .lx-pcards .lx-pcd .lx-pcb{position:absolute;top:2.5px;left:2.5px;min-width:18px;height:14px;padding:0 3.5px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;background:rgba(10,14,28,.9);border:1px solid rgba(255,255,255,.55);color:#fff;font-size:8.5px;font-weight:900;line-height:1;letter-spacing:-.01em;text-shadow:0 1px 1px #000;box-shadow:0 2px 4px rgba(0,0,0,.55);z-index:2}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.gold.has .lx-pcb," + R + ".lx-pfoot .lx-pcards .lx-pcd.gold.live .lx-pcb{background:linear-gradient(180deg,#f59e0b,#b45309);border-color:#fef08a}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.shield.has .lx-pcb," + R + ".lx-pfoot .lx-pcards .lx-pcd.shield.live .lx-pcb{background:linear-gradient(180deg,#0284c7,#1d4ed8);border-color:#bae6fd}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.nudge.has .lx-pcb," + R + ".lx-pfoot .lx-pcards .lx-pcd.nudge.live .lx-pcb{background:linear-gradient(180deg,#9333ea,#6d28d9);border-color:#e9d5ff}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.on .lx-pcb{background:linear-gradient(180deg,#22c55e,#15803d);border-color:#dcfce7}",
        R + ".lx-pfoot .lx-pcards .lx-pcd b{position:absolute;left:3px;right:3px;bottom:3px;margin:0;width:auto;border-radius:5px;padding:1.5px 0;background:rgba(8,12,24,.84);font-size:8.2px;font-weight:900;line-height:1.1;text-align:center;letter-spacing:.03em;color:#f8fafc;text-shadow:0 1px 2px #000;z-index:2}",
        R + ".lx-pfoot .lx-pcards .lx-pcd::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.55) 50%,transparent 65%);background-size:250% 100%;background-position:150% 0;z-index:3}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.has::after," + R + ".lx-pfoot .lx-pcards .lx-pcd.live::after{opacity:1;animation:lxCardShine 3.4s ease-in-out infinite}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.has b{color:#fde68a!important}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.live{animation:lxCardFloat 1.5s ease-in-out infinite;border-color:#fde047;box-shadow:0 0 14px 2px rgba(253,224,71,.85),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd:active:not(:disabled){animation:none;transform:scale(.92)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.shield.live{border-color:#bae6fd;box-shadow:0 0 14px 2px rgba(56,189,248,.9),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.nudge.live{border-color:#e9d5ff;box-shadow:0 0 14px 2px rgba(168,85,247,.9),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.flute.live{border-color:#a7f3d0;box-shadow:0 0 14px 2px rgba(16,185,129,.9),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.trap.live{border-color:#fde68a;box-shadow:0 0 14px 2px rgba(217,119,6,.9),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.on{animation:lxCardArm .45s cubic-bezier(.2,1.5,.4,1);border-color:#86efac;box-shadow:0 0 16px 3px rgba(74,222,128,.95),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.on b{background:linear-gradient(180deg,#22c55e,#15803d);color:#fff!important}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.zero{opacity:.64;filter:grayscale(.48) brightness(.86);border-color:rgba(255,255,255,.28)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.zero b{background:rgba(15,20,34,.88);color:#94a3b8!important}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.zero .lx-pcb{background:rgba(15,20,34,.88);color:#94a3b8;border-color:rgba(255,255,255,.22)}",
        R + ".lx-pfoot.lx-idle-tray{opacity:.78;filter:saturate(.88);transition:opacity .22s,filter .22s}",
        R + ".lx-pfoot.lx-idle-tray:hover," + R + ".lx-pfoot.lx-idle-tray:active{opacity:1;filter:none}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.lx-cget{animation:lxCardGet .85s cubic-bezier(.2,1.1,.3,1) both,lxCardFlash .85s ease-out}",
        "@keyframes lxCardGet{0%{opacity:0;transform:translateY(var(--fy)) scale(.35) rotate(-14deg)}55%{opacity:1;transform:translateY(-5px) scale(1.26) rotate(4deg)}78%{transform:translateY(0) scale(.95) rotate(-1.5deg)}100%{opacity:1;transform:translateY(0) scale(1) rotate(0)}}",
        "@keyframes lxCardFlash{0%,100%{filter:brightness(1)}45%{filter:brightness(1.85) saturate(1.3)}}",
        "@keyframes lxCardShine{0%,58%{background-position:150% 0}100%{background-position:-50% 0}}",
        "@keyframes lxCardFloat{0%,100%{transform:translateY(-2.5px)}50%{transform:translateY(-5.5px)}}",
        "@keyframes lxCardArm{0%{transform:translateY(0) scale(.9) rotate(-4deg)}60%{transform:translateY(-7px) scale(1.1) rotate(3deg)}100%{transform:translateY(-2px) scale(1) rotate(0)}}",
        R + ".lx-pfoot .lx-pcards .lx-pcd{--cy:-20px}",
        R + ".lx-tcell .lx-pfoot .lx-pcards .lx-pcd{--cy:20px}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.lx-ccast{animation:lxCardCast .44s cubic-bezier(.22,1.2,.36,1) both!important}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.on.lx-casted{animation:none!important;transform:translateY(-2px)}",
        "@keyframes lxCardCast{0%{opacity:1;transform:translateY(0) scale(1.06)}24%{opacity:.14;transform:translateY(var(--cy,-20px)) scale(1.16);filter:brightness(1.75)}58%{opacity:.32;transform:translateY(calc(var(--cy,-20px) * .28)) scale(.88)}82%{opacity:1;transform:translateY(-2px) scale(1.07)}100%{opacity:1;transform:translateY(-1.5px) scale(1);filter:brightness(1)}}",
        R + ".lx-mshake," + R + "#ag-pane-snakes .bg-cv-wrap.lx-mshake," + R + "#ag-pane-ludo .lx-bw.lx-mshake{animation:lxMicroShake .17s cubic-bezier(.36,.07,.19,.97) both}",
        "@keyframes lxMicroShake{0%,100%{transform:translate(0,0)}22%{transform:translate(-3px,1.5px)}48%{transform:translate(3px,-1.5px)}74%{transform:translate(-2px,1px)}}",
        R + ".lx-dwrap.lx-dw-hit," + R + ".lx-well.lx-dw-hit{animation:lxDwHit .42s cubic-bezier(.2,1.5,.4,1)!important}",
        "@keyframes lxDwHit{0%{transform:scale(1);filter:brightness(1)}36%{transform:scale(1.18);filter:brightness(1.55) saturate(1.3)}100%{transform:scale(1);filter:brightness(1)}}",
        "@media (max-height:720px){" +
          R + ".lx-pfoot .lx-pcards .lx-pcd{height:clamp(42px,6.8dvh,56px)}" +
          R + ".lx-few .lx-pfoot .lx-pcards .lx-pcd{height:clamp(46px,7.4dvh,62px)}" +
        "}",
        "@media (max-width:719px),(orientation:portrait){" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box:has(.lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 342px),calc(100vw - 2px));width:min(100%,calc(100dvh - 342px),calc(100vw - 2px));min-width:200px}" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box.lx-few:has(.lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 376px),calc(100vw - 2px));width:min(100%,calc(100dvh - 376px),calc(100vw - 2px));min-width:200px}" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box.lx-few:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 434px),calc(100vw - 2px));width:min(100%,calc(100dvh - 434px),calc(100vw - 2px));min-width:190px}" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box:has(.lx-pcards) .bg-cv-wrap.has-scroll:not(.sl-sprint){width:min(100vw,calc(100vh - 322px));width:min(100vw,calc(100dvh - 322px));min-width:200px}" +
          "html.ag-game-on " + R + "#ag-pane-ludo .lx:has(.lx-pcards) .lx-bw{width:min(100%,calc(100vh - 328px),calc(100vw - 2px));width:min(100%,calc(100dvh - 328px),calc(100vw - 2px));min-width:200px}" +
          "html.ag-game-on " + R + "#ag-pane-ludo .lx.lx-few:has(.lx-pcards) .lx-bw{width:min(100%,calc(100vh - 362px),calc(100vw - 2px));width:min(100%,calc(100dvh - 362px),calc(100vw - 2px));min-width:200px}" +
          "html.ag-game-on " + R + "#ag-pane-ludo .lx.lx-few:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .lx-bw{width:min(100%,calc(100vh - 418px),calc(100vw - 2px));width:min(100%,calc(100dvh - 418px),calc(100vw - 2px));min-width:190px}" +
          "html.ag-game-on " + R + "#ag-pane-ludo .lx:has(.lx-pcards) .lx-bw.has-scroll{width:min(100vw,calc(100vh - 308px));width:min(100vw,calc(100dvh - 308px));min-width:200px}" +
        "}",
        "#quiz-arena-root[data-ag-eco='1'] .lx-pfoot .lx-pcards .lx-pcd.live,#quiz-arena-root[data-ag-eco='1'] .lx-pfoot .lx-pcards .lx-pcd::after{animation:none!important}",
        "@media (prefers-reduced-motion:reduce){" + R + ".lx-pfoot .lx-pcards .lx-pcd," + R + ".lx-pfoot .lx-pcards .lx-pcd::after," + R + ".lx-mshake," + R + ".lx-dw-hit{animation:none!important}}",
        "@keyframes lxPcd{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}",
        R + ".lx-util{flex-wrap:nowrap;padding:4px 8px;gap:6px}",
        "@media(max-width:430px){" + R + ".lx-util{padding:3px 5px;gap:4px}" + R + ".lx-uemos{gap:2.5px}" + R + ".lx-uemo{width:24px;height:24px;font-size:13px;border-radius:7px}" + R + ".lx-qchat{height:24px;padding:0 5px;font-size:9.5px;border-radius:7px}" + R + ".lx-qtools{gap:2.5px}" + R + ".lx-qbtn{height:24px;min-width:24px;padding:0 4px;font-size:10px;border-radius:7px}}",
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
    function pipFace(n) {
      var on = PIPS[n] || [], h = '<div class="lx-f lx-f' + n + '" data-v="' + n + '">', i;
      for (i = 0; i < 9; i++) h += '<i' + (on.indexOf(i) >= 0 ? ' class="o"' : '') + '></i>';
      return h + '<b class="lx-fn">' + n + '</b></div>';
    }
    function cubeHTML(spin, idx) {
      return '<div class="lx-tilt"><div class="lx-cube' + (spin ? " spin" : "") + '"' + (spin ? "" : ' id="ld-cube' + (idx == null ? "" : "-" + idx) + '"') + '>' + [1, 2, 3, 4, 5, 6].map(pipFace).join("") + '<div class="lx-f lx-core lx-c1"></div><div class="lx-f lx-core lx-c2"></div><div class="lx-f lx-core lx-c3"></div></div></div>';
    }
    function dieVars(color) { return "--dc:" + color + ";--dp:" + shade(color, -0.42) + ";--dpl:" + shade(color, 0.12) + ";"; }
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
        die.classList.remove("jump", "land"); dw.classList.remove("rolling", "lx-dw-hit"); void die.offsetWidth;
        die.classList.add("jump"); dw.classList.add("rolling");
        clearTimeout(die._rollT);
        die._rollT = setTimeout(function () { die.classList.remove("jump"); dw.classList.remove("rolling"); }, ms + 60);
      }
    };
    core.dice = { lxCss: lxCss, pipFace: pipFace, cubeHTML: cubeHTML, dieVars: dieVars };
  })();

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

/* ================= Arena Studio PRO (merged plugin) ================= */
/*! Soboro — Arena Studio PRO v3.0 (Drop-in plugin for arena_games.js)
 *  Load right AFTER ./arena_games.js.
 *  Adds: Live Preview Canvas, 13 Presets (incl. Classic Ludo), 11 Textured Boards,
 *  8 Bespoke 3D Pieces, 5 Team Palettes, 6 3D Dice Skins, 5 Trail FX, 3 Center Emblems,
 *  1.5x Speed, Haptics & Mid-Game Quick Studio Drawer.
 */
(function () {
  "use strict";

  var api = window.ArenaGames;
  if (!api || window.ArenaStudio) return;
  var esc = (window.ArenaGamesCore && window.ArenaGamesCore.esc) || function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  var LS_KEY = "iti_as_studio_v1";
  var TAU = Math.PI * 2;
  var shade = api.shade, alpha = api.alpha;

  var CZ_TABS = [
    ["presets", "Presets", "sparkles"],
    ["board",   "Themes",  "layout-grid"],
    ["pieces",  "Pieces",  "crown"],
    ["fx",      "Dice",    "dices"],
    ["anim",    "Motion",  "zap"],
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
    reef: ["frost", "crystal"], egypt: ["gold", "gold"], sweetland: ["candy", "candy"], raft: ["jungle", "rope"],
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

  var SND = api.SND || { tracks: [["auto", "Auto"]], tracksLudo: [], tracksSnakes: [], sfx: [["arcade", "Arcade"]], sfxLudo: [], sfxSnakes: [], ladder: [["classic", "Classic"]], snake: [["classic", "Classic"]] };
  var SFX_PACKS = SND.sfx, MUS_TRACKS = SND.tracks;
  function okSfx(v) { return v === "auto" || has(SFX_PACKS, v); }

  var DEFAULTS = {
    open: false, czTab: "presets",
    style: "classic", board: "kingdom", piece: "doll", palette: "storybook", avatar: "prince",
    dice: "ivory", trail: "star", center: "crown", pieceArt: true, frameArt: true, centerArt: true, diceArt: true, snake: "gold", ladder: "wood", slHeadArt: false, slLadderArt: true,
    speed: 1, mute: false, volume: 90, music: 0, sfx: "arcade", track: "auto", trackL: "auto", trackS: "auto", sfxL: "auto", sfxS: "auto", ladderSfx: "classic", snakeSfx: "classic", hints: true, haptic: true, hpow: "normal", dpos: "split", cam: "big", camPow: "normal", biteStyle: "classic", eco: false,
    powerCards: true, cinematicFx: true, boardShake: true, crowdAudio: true, showFps: false, wildSnakes: true, monsterSnakes: true, audioDyn: true, stereo: "wide", autoRotate: true, wakeLock: true, backGuard: true, uiAnim: true, diceThrow: "classic", density: "cozy", watermark: "", callouts: "minimal", perGameMode: false, perGame: null, favPresets: [], boardColors: null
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
      if (typeof base.boardShake === "boolean") s.boardShake = base.boardShake;
      if (typeof base.crowdAudio === "boolean") s.crowdAudio = base.crowdAudio;
      if (typeof base.showFps === "boolean") s.showFps = base.showFps;
      if (["classic", "high", "slam", "flick"].indexOf(base.diceThrow) >= 0) s.diceThrow = base.diceThrow;
      if (base.density === "cozy" || base.density === "compact") s.density = base.density;
      if (base.callouts === "full" || base.callouts === "minimal" || base.callouts === "off") s.callouts = base.callouts;
      if (typeof base.watermark === "string") s.watermark = base.watermark.toUpperCase().replace(/[^A-Z0-9 _-]/g, "").trim().slice(0, 6);
      if (typeof base.wildSnakes === "boolean") s.wildSnakes = base.wildSnakes;
      if (typeof base.monsterSnakes === "boolean") s.monsterSnakes = base.monsterSnakes;
      if (typeof base.audioDyn === "boolean") s.audioDyn = base.audioDyn;
      if (base.stereo === "mono" || base.stereo === "normal" || base.stereo === "wide") s.stereo = base.stereo;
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
      if (has(MUS_TRACKS, base.trackL)) s.trackL = base.trackL;
      if (has(MUS_TRACKS, base.trackS)) s.trackS = base.trackS;
      if (okSfx(base.sfxL)) s.sfxL = base.sfxL;
      if (okSfx(base.sfxS)) s.sfxS = base.sfxS;
      if (has(SND.ladder, base.ladderSfx)) s.ladderSfx = base.ladderSfx;
      if (has(SND.snake, base.snakeSfx)) s.snakeSfx = base.snakeSfx;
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
      if (typeof saved.boardShake === "boolean") s.boardShake = saved.boardShake;
      if (typeof saved.crowdAudio === "boolean") s.crowdAudio = saved.crowdAudio;
      if (typeof saved.showFps === "boolean") s.showFps = saved.showFps;
      if (["classic", "high", "slam", "flick"].indexOf(saved.diceThrow) >= 0) s.diceThrow = saved.diceThrow;
      if (saved.density === "cozy" || saved.density === "compact") s.density = saved.density;
      if (saved.callouts === "full" || saved.callouts === "minimal" || saved.callouts === "off") s.callouts = saved.callouts;
      if (typeof saved.watermark === "string") s.watermark = saved.watermark.toUpperCase().replace(/[^A-Z0-9 _-]/g, "").trim().slice(0, 6);
      if (typeof saved.perGameMode === "boolean") s.perGameMode = saved.perGameMode;
      if (saved.perGame && typeof saved.perGame === "object") s.perGame = saved.perGame;
      if (Array.isArray(saved.favPresets)) s.favPresets = saved.favPresets.filter(function (id) { return PRESETS.some(function (pr) { return pr.id === id; }); }).slice(0, 4);
      if (typeof saved.uiAnim === "boolean") s.uiAnim = saved.uiAnim;
      if (typeof saved.wildSnakes === "boolean") s.wildSnakes = saved.wildSnakes;
      if (typeof saved.monsterSnakes === "boolean") s.monsterSnakes = saved.monsterSnakes;
      if (typeof saved.audioDyn === "boolean") s.audioDyn = saved.audioDyn;
      if (saved.stereo === "mono" || saved.stereo === "normal" || saved.stereo === "wide") s.stereo = saved.stereo;
      if (typeof saved.autoRotate === "boolean") s.autoRotate = saved.autoRotate;
      if (typeof saved.wakeLock === "boolean") s.wakeLock = saved.wakeLock;
      if (typeof saved.backGuard === "boolean") s.backGuard = saved.backGuard;
      if (saved.boardColors && typeof saved.boardColors === "object") s.boardColors = cleanBoardColors(saved.boardColors);
      if (typeof saved.music === "number" && saved.music >= 0 && saved.music <= 100) s.music = Math.round(saved.music);
      if (has(SFX_PACKS, saved.sfx)) s.sfx = saved.sfx;
      if (has(MUS_TRACKS, saved.track)) s.track = saved.track;
      if (has(MUS_TRACKS, saved.trackL)) s.trackL = saved.trackL;
      if (has(MUS_TRACKS, saved.trackS)) s.trackS = saved.trackS;
      if (okSfx(saved.sfxL)) s.sfxL = saved.sfxL;
      if (okSfx(saved.sfxS)) s.sfxS = saved.sfxS;
      if (has(SND.ladder, saved.ladderSfx)) s.ladderSfx = saved.ladderSfx;
      if (has(SND.snake, saved.snakeSfx)) s.snakeSfx = saved.snakeSfx;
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
  try { var bp = api.getPrefs(); ["speed", "mute", "haptic", "hpow", "dpos", "hints", "sfx", "track", "trackL", "trackS", "sfxL", "sfxS", "ladderSfx", "snakeSfx", "cam", "camPow", "biteStyle", "eco", "powerCards", "cinematicFx", "boardShake", "crowdAudio", "showFps", "diceThrow", "density", "callouts", "watermark", "wildSnakes", "monsterSnakes", "audioDyn", "stereo", "autoRotate", "wakeLock", "backGuard"].forEach(function (pk) { if (bp[pk] !== S[pk]) origSetPref(pk, S[pk]); }); if (bp.volume !== S.volume) api.setVolume(S.volume); if (bp.music !== S.music) api.setMusic(S.music); } catch (e) { }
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
    avatars: {}, avatarUrls: {}, cpRoles: {}, cpRoleUrls: {}, powerCards: {}, powerCardUrls: {}, cratesLudo: [], cratesSnakes: [], mudTrap: null,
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
  var artJobs = [], artRunning = false, artNotifyRaf = 0, artNeedThumbs = false, artLastPcCss = "", artLastDiceCss = "";
  function pumpArtJobs() {
    if (!artJobs.length) { artRunning = false; return; }
    var fn = artJobs.shift();
    try { fn(); } catch (e) { }
    if (artJobs.length) window.requestAnimationFrame(pumpArtJobs);
    else artRunning = false;
  }
  function enqueueArtJob(fn) {
    artJobs.push(fn);
    if (!artRunning) { artRunning = true; window.requestAnimationFrame(pumpArtJobs); }
  }
  function queueArtNotify(withThumbs) {
    if (withThumbs) artNeedThumbs = true;
    if (artNotifyRaf) return;
    artNotifyRaf = window.requestAnimationFrame(function () {
      artNotifyRaf = 0;
      var th = artNeedThumbs; artNeedThumbs = false;
      if (th) drawThumbs();
      notifyGames("art");
    });
  }
  function preDecodeUrls(urls, onReady) {
    var list = (urls || []).filter(Boolean);
    if (!list.length) { onReady(); return; }
    var left = list.length, done = false;
    function step() {
      if (done) return;
      if (--left <= 0) { done = true; onReady(); }
    }
    for (var i = 0; i < list.length; i++) {
      (function (src) {
        var settled = false;
        function one() { if (settled) return; settled = true; step(); }
        try {
          var im = new Image();
          im.onload = one; im.onerror = one;
          im.src = src;
          if (im.decode) im.decode().then(one, one);
        } catch (e) { one(); }
      })(list[i]);
    }
    setTimeout(function () { if (!done) { done = true; onReady(); } }, 220);
  }
  function loadArtFile(stem, onOk, prefExt, onFail) {
    var base = [".jpg", ".png", ".webp", ".jpeg"], exts = prefExt ? [prefExt] : [];
    base.forEach(function (x) { if (exts.indexOf(x) < 0) exts.push(x); });
    var idx = 0;
    function next() {
      if (idx >= exts.length) { if (onFail) onFail(); return; }
      var im = new Image();
      im.decoding = "async";
      im.onload = function () {
        if (im.naturalWidth > 32) enqueueArtJob(function () { onOk(im); });
        else { idx++; next(); }
      };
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
      queueArtNotify(false);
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
  function cutWhiteRect(srcCv, sx, sy, sw, sh, outW, outH) {
    var pad = 4, cv0 = document.createElement("canvas"); cv0.width = outW; cv0.height = outH;
    var c = cv0.getContext("2d");
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, outW, outH);
    var sc = Math.min((outW - pad * 2) / Math.max(1, sw), (outH - pad * 2) / Math.max(1, sh));
    var dw = Math.round(sw * sc), dh = Math.round(sh * sc);
    c.drawImage(srcCv, sx, sy, sw, sh, Math.round((outW - dw) / 2), Math.round((outH - dh) / 2), dw, dh);
    floodClearCorners(cv0, function (r, g, b, soft) {
      var th = soft ? 205 : 228;
      return r >= th && g >= th && b >= th;
    });
    return cropAlpha(cv0);
  }
  function applyPowerCardCss() {
    try {
      var rules = [], keys = ["gold", "shield", "nudge", "flute", "trap"], k, u;
      var P = "#quiz-arena-root .lx-pfoot .lx-pcards .lx-pcd";
      var S3 = "#quiz-arena-root .lx-row.sl-three .lx-pfoot .lx-pcards .lx-pcd";
      for (var i = 0; i < keys.length; i++) {
        k = keys[i]; u = ART.powerCardUrls && ART.powerCardUrls[k];
        if (!u) continue;
        rules.push(P + "." + k + "{background-image:url(" + u + ")!important;background-color:transparent!important;background-size:100% 100%!important;background-position:center!important;background-repeat:no-repeat!important}");
        rules.push(P + "." + k + ":not(.live):not(.on){border-color:transparent}");
        rules.push(P + "." + k + " .lx-pci," + P + "." + k + " .lx-pemo{display:none!important}");
      }
      if (!rules.length) return;
      /* Full-frame symmetrical card overlay rules (floating glossy corner pill + centered bottom nameplate text) */
      rules.push(P + " .lx-pcb," + S3 + " .lx-pcb{position:absolute;top:5%;left:5%;width:auto;min-width:17px;height:14px;padding:0 4px;border:1px solid rgba(255,255,255,.65);border-radius:999px;display:inline-flex;align-items:center;justify-content:center;font-size:clamp(7.5px,1.25dvh,9.5px);font-weight:900;letter-spacing:-.02em;color:#ffffff!important;text-shadow:0 1px 1px rgba(0,0,0,.6)!important;box-shadow:0 2px 5px rgba(0,0,0,.55)!important;line-height:1;z-index:2}");
      rules.push(P + ".gold .lx-pcb{background:linear-gradient(180deg,#f59e0b,#b45309)!important;border-color:#fef08a!important}");
      rules.push(P + ".shield .lx-pcb{background:linear-gradient(180deg,#0284c7,#1d4ed8)!important;border-color:#bae6fd!important}");
      rules.push(P + ".nudge .lx-pcb{background:linear-gradient(180deg,#9333ea,#6d28d9)!important;border-color:#e9d5ff!important}");
      rules.push(P + ".flute .lx-pcb{background:linear-gradient(180deg,#10b981,#047857)!important;border-color:#a7f3d0!important}");
      rules.push(P + ".trap .lx-pcb{background:linear-gradient(180deg,#d97706,#92400e)!important;border-color:#fde68a!important}");
      rules.push(P + ".zero .lx-pcb{background:rgba(15,23,42,.82)!important;border-color:rgba(255,255,255,.32)!important;color:#e2e8f0!important}");
      rules.push(P + ".on .lx-pcb," + S3 + ".on .lx-pcb{background:linear-gradient(180deg,#22c55e,#15803d)!important;border-color:#dcfce7!important;color:#ffffff!important;box-shadow:0 0 8px rgba(74,222,128,.7)!important}");
      rules.push(P + " b," + S3 + " b{position:absolute;left:11%;right:11%;bottom:9%;height:14.5%;margin:0;width:auto;padding:0!important;display:flex;align-items:center;justify-content:center;background:transparent!important;border-radius:999px;font-size:clamp(6.8px,1.1dvh,8.4px);line-height:1;letter-spacing:.03em;color:#f8fafc!important;text-shadow:0 1px 2px rgba(0,0,0,.95)!important;box-shadow:none!important;z-index:2}");
      rules.push(P + ".gold.has b," + P + ".gold.live b{color:#fef08a!important}");
      rules.push(P + ".shield.has b," + P + ".shield.live b{color:#e0f2fe!important}");
      rules.push(P + ".nudge.has b," + P + ".nudge.live b{color:#f5d0fe!important}");
      rules.push(P + ".flute.has b," + P + ".flute.live b{color:#a7f3d0!important}");
      rules.push(P + ".trap.has b," + P + ".trap.live b{color:#fde68a!important}");
      rules.push(P + ".zero b{background:transparent!important;color:#cbd5e1!important}");
      rules.push(P + ".on b," + S3 + ".on b{background:linear-gradient(180deg,#22c55e,#15803d)!important;color:#ffffff!important;box-shadow:0 0 6px rgba(74,222,128,.65)!important}");
      rules.push(S3 + " .lx-pcb{min-width:14px;height:12px;padding:0 3px;font-size:6.8px}");
      rules.push(S3 + " b{font-size:6.2px}");
      rules.push("#quiz-arena-root .lx:not(.lx-few) .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd .lx-pcb{min-width:14px;height:12px;padding:0 3px;font-size:7px}");
      rules.push("#quiz-arena-root .lx:not(.lx-few) .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd b{left:6%;right:6%;font-size:6.4px;letter-spacing:0}");
      rules.push("#quiz-arena-root .lx:not(.lx-few) .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd .lx-pcb{top:3%;left:3%;min-width:12px;height:11px;padding:0 2px;font-size:6.2px}");
      rules.push("#quiz-arena-root .lx:not(.lx-few) .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd b{left:4%;right:4%;bottom:7%;font-size:5.6px;letter-spacing:-.02em}");
      var txt = rules.join("\n");
      if (txt === artLastPcCss && document.getElementById("as-pc-art-css")) return;
      artLastPcCss = txt;
      var urls = keys.map(function (kk) { return ART.powerCardUrls && ART.powerCardUrls[kk]; });
      preDecodeUrls(urls, function () {
        var st = document.getElementById("as-pc-art-css");
        if (!st) { st = document.createElement("style"); st.id = "as-pc-art-css"; document.head.appendChild(st); }
        if (st.textContent !== txt) st.textContent = txt;
      });
    } catch (e) { }
  }
  function processPowerCards(im) {
    try {
      var W = 900, H = Math.max(240, Math.round(W * (im.naturalHeight / Math.max(1, im.naturalWidth))));
      var sheet = document.createElement("canvas"); sheet.width = W; sheet.height = H;
      var c0 = sheet.getContext("2d");
      c0.fillStyle = "#ffffff"; c0.fillRect(0, 0, W, H);
      c0.drawImage(im, 0, 0, W, H);
      c0.fillStyle = "#ffffff"; c0.fillRect(Math.floor(W * 0.965), Math.floor(H * 0.955), Math.ceil(W * 0.035), Math.ceil(H * 0.045));
      var d = c0.getImageData(0, 0, W, H).data;
      var colInk = new Int32Array(W), x, y, idx;
      for (y = 0; y < H; y++) {
        for (x = 0; x < W; x++) {
          idx = (y * W + x) * 4;
          if (d[idx] < 228 || d[idx + 1] < 228 || d[idx + 2] < 228) colInk[x]++;
        }
      }
      var xs = findValleys(colInk, W, 3), ids = ["gold", "shield", "nudge"];
      for (var col = 0; col < 3; col++) {
        var cvC = cutWhiteRect(sheet, xs[col], 0, xs[col + 1] - xs[col], H, 220, 294);
        ART.powerCards[ids[col]] = cvC;
        try { ART.powerCardUrls[ids[col]] = cvC.toDataURL("image/png"); } catch (e2) { }
      }
      applyPowerCardCss();
    } catch (e) { }
  }
  function processSinglePowerCard(im, key) {
    try {
      var W = 220, H = 294;
      var cv0 = document.createElement("canvas"); cv0.width = W; cv0.height = H;
      var c0 = cv0.getContext("2d");
      c0.imageSmoothingEnabled = true; c0.imageSmoothingQuality = "high";
      var iw = im.naturalWidth || W, ih = im.naturalHeight || H;
      var tmp = document.createElement("canvas"); tmp.width = 240; tmp.height = Math.max(120, Math.round(240 * ih / Math.max(1, iw)));
      var tc = tmp.getContext("2d"); tc.drawImage(im, 0, 0, tmp.width, tmp.height);
      var td = tc.getImageData(0, 0, tmp.width, tmp.height).data;
      var c1 = td[0] > 240 && td[1] > 240 && td[2] > 240 && td[3] > 240;
      var c2 = td[(tmp.width - 1) * 4] > 240 && td[(tmp.width - 1) * 4 + 1] > 240 && td[(tmp.width - 1) * 4 + 2] > 240 && td[(tmp.width - 1) * 4 + 3] > 240;
      var outCv;
      if (c1 && c2) {
        outCv = cutWhiteRect(tmp, 0, 0, tmp.width, tmp.height, W, H);
      } else {
        var sc = Math.max(W / iw, H / ih), dw = iw * sc, dh = ih * sc;
        c0.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
        outCv = cv0;
      }
      ART.powerCards[key] = outCv;
      try { ART.powerCardUrls[key] = outCv.toDataURL("image/png"); } catch (e2) { }
      applyPowerCardCss();
      queueArtNotify(false);
    } catch (e) { }
  }
  function processMudTrap(im) {
    try {
      var sz = 260;
      var cv0 = prepareCleanSheet(im, sz);
      ART.mudTrap = cutWhiteCell(cv0, 0, 0, sz, sz, 180);
      queueArtNotify(false);
    } catch (e) { }
  }
  function processCrateSheet(im, targetKey) {
    try {
      var W = 900, H = Math.max(220, Math.round(W * (im.naturalHeight / Math.max(1, im.naturalWidth))));
      var sheet = document.createElement("canvas"); sheet.width = W; sheet.height = H;
      var c0 = sheet.getContext("2d");
      c0.fillStyle = "#ffffff"; c0.fillRect(0, 0, W, H);
      c0.drawImage(im, 0, 0, W, H);
      c0.fillStyle = "#ffffff"; c0.fillRect(Math.floor(W * 0.945), Math.floor(H * 0.915), Math.ceil(W * 0.055), Math.ceil(H * 0.085));
      var d = c0.getImageData(0, 0, W, H).data;
      var colInk = new Int32Array(W), x, y, idx;
      for (y = 0; y < H; y++) {
        for (x = 0; x < W; x++) {
          idx = (y * W + x) * 4;
          if (d[idx] < 228 || d[idx + 1] < 228 || d[idx + 2] < 228) colInk[x]++;
        }
      }
      var xs = findValleys(colInk, W, 3), out = [];
      for (var col = 0; col < 3; col++) {
        out.push(cutWhiteCell(sheet, xs[col], 0, xs[col + 1] - xs[col], H, 200));
      }
      ART[targetKey] = out;
      queueArtNotify(false);
    } catch (e) { }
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
      queueArtNotify(true);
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
      queueArtNotify(true);
    } catch (e) { }
  }
  function applyDiceArtCss() {
    if (!S.diceArt) { artLastDiceCss = ""; var oldD = document.getElementById("as-dice-art-css"); if (oldD) oldD.remove(); return; }
    try {
      var rules = [], id, url;
      for (id in ART.diceUrl) {
        url = ART.diceUrl[id];
        rules.push("#quiz-arena-root[data-as-dice='" + id + "'] .lx-f:not(.lx-core),#quiz-arena-root[data-ag-dice='" + id + "'] .lx-f:not(.lx-core){background-image:url(" + url + ")!important;background-size:100% 100%!important;background-position:center!important;background-repeat:no-repeat!important;border-color:transparent!important}");
        rules.push("#quiz-arena-root .as-dskin[data-k='" + id + "'] .as-dchip{background-image:url(" + url + ")!important;background-size:100% 100%!important;background-position:center!important;background-repeat:no-repeat!important;border-color:transparent!important;box-shadow:0 5px 12px -4px rgba(0,0,0,.45)!important}");
      }
      if (!rules.length) return;
      var txt = rules.join("\n");
      if (txt === artLastDiceCss && document.getElementById("as-dice-art-css")) return;
      artLastDiceCss = txt;
      var dUrls = []; for (id in ART.diceUrl) dUrls.push(ART.diceUrl[id]);
      preDecodeUrls(dUrls, function () {
        if (!S.diceArt) return;
        var st = document.getElementById("as-dice-art-css");
        if (!st) { st = document.createElement("style"); st.id = "as-dice-art-css"; document.head.appendChild(st); }
        if (st.textContent !== txt) st.textContent = txt;
      });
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
      queueArtNotify(true);
    } catch (e) { }
  }
  function processSingleCenter(im, cid) {
    try {
      var sz = 420, sheet = prepareCleanSheet(im, sz);
      ART.centers[cid] = cutWhiteCell(sheet, 0, 0, sz, sz, 220);
      queueArtNotify(true);
    } catch (e) { }
  }
  function refreshAllAvatars() {
    if (!root) return;
    root.querySelectorAll(".lx-av[data-av-i]").forEach(function (el) {
      var nh = api.avatarHTML(el.getAttribute("data-av-n") || "?", +el.getAttribute("data-av-i"), el.getAttribute("data-av-me") === "1", el.getAttribute("data-av-bot") === "1", el.getAttribute("data-av-id") || "");
      if (el.getAttribute("data-av-h") !== nh) { el.setAttribute("data-av-h", nh); el.innerHTML = nh; }
    });
    root.querySelectorAll("[data-role-bot]").forEach(function (el) {
      var nh = api.seatRoleHTML(el.getAttribute("data-role-bot") === "1", el.getAttribute("data-av-n") || "?", +el.getAttribute("data-av-i"), el.getAttribute("data-av-me") === "1", el.getAttribute("data-av-id") || "");
      if (el.getAttribute("data-av-h") !== nh) { el.setAttribute("data-av-h", nh); el.innerHTML = nh; }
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
      refreshAllAvatars(); queueArtNotify(true);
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
      queueArtNotify(false);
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
      queueArtNotify(false);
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
    loadArtFile(stem, cb, ext, function () { delete artLoaded[tag]; });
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
    if (bgK && ART_BG_FILE[bgK]) loadArtOnce("bg_" + bgK, ART_BG_FILE[bgK], function (im) { ART[bgK] = im; bdKey = ""; paintBackdrop(true); }, ".jpg");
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
    loadArtOnce("power_cards", "power_cards", processPowerCards, ".png");
    loadArtOnce("pc_flute", "pc_flute", function (im) { processSinglePowerCard(im, "flute"); }, ".png");
    loadArtOnce("pc_trap", "pc_trap", function (im) { processSinglePowerCard(im, "trap"); }, ".png");
    loadArtOnce("mud_trap", "mud_trap", processMudTrap, ".png");
    loadArtOnce("crates_ludo", "crates_ludo", function (im) { processCrateSheet(im, "cratesLudo"); }, ".png");
    loadArtOnce("crates_snakes", "crates_snakes", function (im) { processCrateSheet(im, "cratesSnakes"); }, ".png");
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
  function frameArtKey(b) {
    var id = String((b && b.id) || "").split("_")[0];
    return ART_BOARD_FR[id] || "";
  }
  function frameArtInfo(b) {
    var k = frameArtKey(b);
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
  function drawToken(ctx, x, y, r, color, shape, style, lift, xform) {
    if (!ctx) return;
    r = r > 0 ? r : 12; color = color || "#38bdf8"; lift = lift || 0;
    if (!has(PIECES, shape)) shape = S.piece;
    var modern = (style === "classic" || style === "modern" ? style : S.style) === "modern";
    var dk = shade(color, -0.5), md = shade(color, -0.08), lt = shade(color, 0.5), g, i, a;
    var xa = (xform && xform.a != null) ? Math.max(0, Math.min(1, xform.a)) : 1;

    ctx.save();
    var shA = Math.max(0.08, (modern ? 0.28 : 0.34) - lift / (r * 4.5)) * xa;
    var shS = Math.max(0.42, 0.82 - lift / (r * 2.8 + 1) * 0.22);
    ctx.fillStyle = "rgba(18,8,24," + (shA * 0.65).toFixed(3) + ")";
    ctx.beginPath(); ctx.ellipse(x + r * 0.06, y + r * 0.68, r * shS * 1.08, r * 0.27, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0," + Math.max(0.06, (shA - lift / (r * 3) * xa)).toFixed(3) + ")";
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.63, r * shS * 0.72, r * 0.17, 0, 0, TAU); ctx.fill();

    y -= lift;
    ctx.translate(x, y);
    if (xform) {
      if (xa < 1) ctx.globalAlpha *= xa;
      if (xform.rot) ctx.rotate(xform.rot);
      if (xform.sq) ctx.scale(1 + xform.sq, 1 - xform.sq);
    }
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

  function spawnTrail(particles, x, y, col, sz, trOverride) {
    var tr = trOverride || S.trail;
    if (tr === "none") return;
    sz = sz || 440;
    if (tr === "fire") {
      particles.push({ k: "s", x: x, y: y, vx: (Math.random() - 0.5) * 0.9, vy: -1.0 - Math.random() * 1.1, life: 0.95, col: Math.random() < 0.5 ? "#f97316" : "#fde047", r: sz * 0.014 });
    } else if (tr === "embers") {
      particles.push({ k: "s", x: x, y: y, vx: (Math.random() - 0.5) * 0.6, vy: -1.3 - Math.random() * 1.3, life: 1, col: ["#ef4444", "#fb923c", "#fde047"][Math.floor(Math.random() * 3)], r: sz * 0.011 });
    } else if (tr === "magic") {
      particles.push({ k: "s", x: x, y: y, vx: (Math.random() - 0.5) * 1.1, vy: (Math.random() - 0.5) * 1.1 - 0.3, life: 1, col: ["#e879f9", "#22d3ee", "#a78bfa", "#ffffff"][Math.floor(Math.random() * 4)], r: sz * 0.012 });
    } else if (tr === "star") {
      particles.push({ k: "s", x: x, y: y, vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, life: 0.95, col: Math.random() < 0.4 ? "#ffffff" : "#fde047", r: sz * 0.013 });
    } else if (tr === "rainbow") {
      particles.push({ k: "s", x: x, y: y, vx: (Math.random() - 0.5) * 0.7, vy: (Math.random() - 0.5) * 0.7, life: 0.95, col: "hsl(" + Math.round((performance.now() * 0.55) % 360) + ",95%,62%)", r: sz * 0.014 });
    } else if (tr === "hearts") {
      particles.push({ k: "h", x: x, y: y, vx: (Math.random() - 0.5) * 0.5, vy: -0.7 - Math.random() * 0.7, life: 1, col: Math.random() < 0.5 ? "#fb7185" : "#f472b6", r: sz * 0.02 });
    } else if (tr === "bubbles") {
      particles.push({ k: "bb", x: x, y: y, vx: (Math.random() - 0.5) * 0.5, vy: -0.5 - Math.random() * 0.6, life: 1, col: "#bae6fd", r: sz * (0.009 + Math.random() * 0.012) });
    } else if (tr === "leaves") {
      particles.push({ k: "lf", x: x, y: y, vx: (Math.random() - 0.5) * 0.6, vy: 0.25 + Math.random() * 0.45, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.22, life: 1, col: Math.random() < 0.5 ? "#4ade80" : (Math.random() < 0.5 ? "#22c55e" : "#bef264"), r: sz * 0.019 });
    } else if (tr === "snow") {
      particles.push({ k: "sn", x: x, y: y, vx: (Math.random() - 0.5) * 0.6, vy: 0.3 + Math.random() * 0.4, life: 1, col: "#ffffff", r: sz * (0.007 + Math.random() * 0.008) });
    } else if (tr === "confetti") {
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
  api.hasScrollArt = function () { if (!S.frameArt || (S.boardColors && (S.boardColors.base || S.boardColors.frame))) return ""; return frameArtKey(getBoard()); };
  api.hasScrollArtReady = function () { if (!S.frameArt || (S.boardColors && (S.boardColors.base || S.boardColors.frame))) return false; return !!frameArtInfo(getBoard()); };
  api.drawScrollArt = function (c, x, y, w, h) {
    var fi = frameArtInfo(getBoard());
    if (!fi) { paintBoardBg(c, x, y, w, h, Math.min(w, h) * 0.04); return; }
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
  function brightenHeadCol(col) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(col || "").trim()); if (!m) return col;
    var r = parseInt(m[1].substr(0, 2), 16), g = parseInt(m[1].substr(2, 2), 16), b = parseInt(m[1].substr(4, 2), 16), mx = Math.max(r, g, b, 1);
    if (mx >= 170) return col;
    var k = 200 / mx; return "rgb(" + Math.min(255, Math.round(r * k)) + "," + Math.min(255, Math.round(g * k)) + "," + Math.min(255, Math.round(b * k)) + ")";
  }
  api.drawSnakeHeadArt = function (c, col, isBoss, hr, hh, open, thr, fl, ang, now, animState) {
    if (!S.slHeadArt || !ART.slHeads) return false;
    /* never pick the near-black "lava" head just because the snake colour is dark: lift dark colours first and skip lava */
    var hpool = ART.slHeads.filter(function (x) { return x.key !== "lava"; });
    var sp = (isBoss && ART.slBossHead) ? ART.slBossHead : pickQuadSprite(hpool.length ? hpool : ART.slHeads, brightenHeadCol(col));
    if (!sp) return false;
    if ((fl > 0.05 && open < 0.45) || (open > 0.05 && open < 0.55)) {
      var tl = hr * (0.95 + 0.9 * Math.min(1, fl + open));
      c.strokeStyle = "#ef4444"; c.lineWidth = Math.max(1.4, hr * 0.12); c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); c.moveTo(hr * 0.72, 0); c.lineTo(hr + tl * 0.6, 0); c.lineTo(hr + tl, -tl * 0.28); c.moveTo(hr + tl * 0.6, 0); c.lineTo(hr + tl, tl * 0.28); c.stroke();
    }
    c.save();
    var ca0 = Math.cos(ang), flipY = ca0 < 0;
    if (animState) {
      if (animState.flipY == null) animState.flipY = flipY;
      else if (animState.flipY && ca0 > 0.22) animState.flipY = false;
      else if (!animState.flipY && ca0 < -0.22) animState.flipY = true;
      flipY = animState.flipY;
    }
    if (flipY) c.scale(1, -1);
    var dh = hr * (isBoss ? 2.85 : 2.38), dw = dh * (sp.width / sp.height);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    c.shadowColor = thr ? "rgba(254,240,138,.7)" : "rgba(15,23,42,.22)"; c.shadowBlur = hr * (thr ? 0.5 : 0.16);
    c.drawImage(sp, -dw * 0.42, -dh * 0.52, dw, dh);
    c.restore();
    if (open > 0.24) {
      var mg = c.createRadialGradient(hr * 0.78, 0, 0, hr * 0.78, 0, hr * 0.58);
      mg.addColorStop(0, "#fca5a5"); mg.addColorStop(0.55, "#dc2626"); mg.addColorStop(1, "rgba(127,29,29,0)");
      c.fillStyle = mg; c.beginPath(); c.ellipse(hr * 0.78, 0, hr * 0.48, hh * 0.78 * open, 0, 0, TAU); c.fill();
      c.fillStyle = "#ffffff"; c.strokeStyle = "#cbd5e1"; c.lineWidth = 0.7;
      var fh = hh * 0.58 * open, fy = hh * 0.8 * open;
      c.beginPath(); c.moveTo(hr * 0.72, -fy); c.lineTo(hr * 0.96, -fy); c.lineTo(hr * 0.85, -fy + fh); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(hr * 0.72, fy); c.lineTo(hr * 0.96, fy); c.lineTo(hr * 0.85, fy - fh); c.closePath(); c.fill(); c.stroke();
    }
    return true;
  };
  /* ---------- Signature Moving Animations for all 31 Pieces (shared by Ludo, S&L & Studio Preview) ---------- */
  var PIECE_FX = {
    hammer:  { cols: ["#38bdf8", "#fde047", "#ffffff"], on: "land" },
    shninja: { cols: ["#38bdf8", "#0f172a", "#94a3b8"], on: "mid" },
    ninja:   { cols: ["#ffffff", "#cbd5e1", "#94a3b8"], on: "land" },
    hero:    { cols: ["#f472b6", "#fde047", "#ffffff"], on: "both" },
    shield:  { cols: ["#e2e8f0", "#94a3b8", "#ffffff"], on: "land" },
    mummy:   { cols: ["#fde68a", "#d97706", "#fef3c7"], on: "land" },
    doll:    { cols: ["#fde047", "#fbcfe8", "#ffffff"], on: "mid" },
    pawn:    { cols: ["#ffffff", "#e2e8f0"], on: "land" },
    crown:   { cols: ["#fde047", "#fbbf24", "#ffffff"], on: "mid" },
    orb:     { cols: ["#67e8f9", "#e879f9", "#ffffff"], on: "mid" },
    lotus:   { cols: ["#fbcfe8", "#f472b6", "#fef08a"], on: "mid" },
    candy:   { cols: ["#f472b6", "#38bdf8", "#fde047", "#4ade80"], on: "both" },
    rocket:  { cols: ["#f97316", "#fde047", "#ef4444"], on: "mid" },
    bolt:    { cols: ["#38bdf8", "#fde047", "#ffffff"], on: "both" },
    hex:     { cols: ["#22d3ee", "#a855f7", "#ffffff"], on: "land" },
    robot:   { cols: ["#67e8f9", "#94a3b8", "#ffffff"], on: "mid" },
    alien:   { cols: ["#a3e635", "#4ade80", "#d9f99d"], on: "mid" },
    ghost:   { cols: ["#e0f2fe", "#c4b5fd", "#ffffff"], on: "mid" },
    wizard:  { cols: ["#c084fc", "#fde047", "#a855f7"], on: "both" },
    dragon:  { cols: ["#f97316", "#ef4444", "#fde047"], on: "mid" },
    ship:    { cols: ["#67e8f9", "#e0f2fe", "#ffffff"], on: "mid" },
    seabulb: { cols: ["#38bdf8", "#bae6fd", "#67e8f9"], on: "mid" },
    bunny:   { cols: ["#ffffff", "#fbcfe8", "#fef9c3"], on: "land" },
    slime:   { cols: ["#86efac", "#67e8f9", "#ffffff"], on: "both" },
    cat:     { cols: ["#fde68a", "#ffffff"], on: "land" },
    fox:     { cols: ["#fb923c", "#fde047", "#f97316"], on: "mid" },
    bear:    { cols: ["#fde68a", "#fed7aa", "#ffffff"], on: "land" },
    panda:   { cols: ["#86efac", "#ffffff", "#bbf7d0"], on: "land" },
    penguin: { cols: ["#e0f2fe", "#bae6fd", "#ffffff"], on: "mid" },
    duck:    { cols: ["#7dd3fc", "#fde047", "#ffffff"], on: "mid" },
    dino:    { cols: ["#d6d3d1", "#fde68a", "#a8a29e"], on: "land", stomp: 1 }
  };
  api.pieceMotion = function (shape, t, dir, stepIdx, calm) {
    shape = shape || S.piece || "pawn";
    t = Math.max(0, Math.min(1, t));
    dir = dir < 0 ? -1 : 1;
    var alt = ((stepIdx | 0) % 2 === 0 ? 1 : -1), s1 = Math.sin(t * Math.PI), s2 = Math.sin(t * TAU);
    var u = t, arcV = s1, rot = 0, sq = 0, sc = 1 + 0.06 * s1, a = 1, jx = 0;
    function sqC(aTake, tTake, aAir, aLand, tLand) {
      if (tTake > 0 && t < tTake) return aTake * Math.sin((t / tTake) * Math.PI) + aAir * s1;
      if (tLand < 1 && t > tLand) { var ul = (t - tLand) / (1 - tLand); return aLand * Math.sin(ul * Math.PI) + aAir * s1 * (1 - ul); }
      return aAir * s1;
    }
    if (calm) {
      return { u: t, arcV: s1 * 0.55, rot: 0, sq: 0, sc: 1 + 0.03 * s1, a: 1, jx: 0, fx: null };
    }
    switch (shape) {
      /* Action & Warriors */
      case "hammer":  arcV = s1 * 1.42; rot = dir * s1 * 0.72; sq = sqC(-0.14, 0.18, 0, 0.26, 0.76); sc = 1 + 0.1 * s1; break;
      case "shninja": arcV = s1 * 1.12; rot = dir * t * TAU; sq = sqC(0, 0, -0.08, 0.14, 0.8); a = 1 - 0.36 * s1; sc = 1 + 0.05 * s1; break;
      case "ninja":   arcV = s1 * 1.18; rot = dir * t * TAU; sq = sqC(0, 0, -0.1, 0.16, 0.78); sc = 1 + 0.06 * s1; break;
      case "hero":    u = 1 - Math.pow(1 - t, 1.35); arcV = s1 * 1.24; rot = dir * s1 * 0.26; sq = sqC(0, 0, -0.18, 0.22, 0.76); sc = 1 + 0.14 * s1; break;
      case "shield":  u = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; arcV = s1 * 0.58; rot = dir * s1 * 0.22; sq = sqC(0, 0, 0, 0.2, 0.76); sc = 1 + 0.05 * s1; break;
      case "mummy":   arcV = s1 * 0.55; rot = alt * s1 * 0.25 + s2 * 0.12; sq = sqC(0, 0, 0, 0.14, 0.8); sc = 1 + 0.03 * s1; break;
      /* Classic & Royal */
      case "doll":    arcV = s1 * 1.05; rot = s2 * 0.18 * alt; sq = sqC(0, 0, -0.1, 0.18, 0.76); sc = 1 + 0.08 * s1; break;
      case "pawn":    arcV = s1; rot = dir * s1 * 0.12; sq = sqC(-0.13, 0.22, 0, 0.16, 0.78); break;
      case "crown":   u = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; arcV = Math.pow(s1, 0.72) * 1.14; rot = dir * s1 * 0.08; sq = sqC(0, 0, 0, 0.12, 0.82); sc = 1 + 0.1 * s1; break;
      case "orb":     arcV = Math.pow(s1, 0.65) * 0.92; rot = dir * s1 * 0.21; sq = -0.06 * s1; sc = 1 + 0.11 * s1; break;
      case "lotus":   arcV = Math.pow(s1, 0.7) * 0.88; rot = alt * s2 * 0.1; sq = 0.08 * s1; sc = 1 + 0.14 * s1; break;
      case "candy":   arcV = s1 * 1.08; rot = dir * s1 * 0.38; sq = t > 0.72 ? (function () { var uc = (t - 0.72) / 0.28; return 0.18 * Math.sin(uc * TAU) * (1 - uc) - 0.1 * s1 * (1 - uc); })() : -0.1 * s1; sc = 1 + 0.08 * s1; break;
      /* Sci-Fi & Energy */
      case "rocket":  u = 1 - Math.pow(1 - t, 1.5); arcV = s1 * 1.25; rot = dir * s1 * 0.36; sq = -0.16 * s1; sc = 1 + 0.1 * s1; break;
      case "bolt":    u = 1 - Math.pow(1 - t, 2.2); arcV = s1 * 0.65; rot = dir * s1 * 0.22; jx = Math.sin(t * Math.PI * 10) * (1 - t) * 0.14; sq = -0.12 * s1; sc = 1 + 0.08 * s1; break;
      case "hex":     u = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; arcV = s1 * 0.38; rot = dir * (Math.PI / 3) * s1; sq = 0; sc = 1 + 0.07 * s1; break;
      case "robot":   u = t < 0.35 ? (t / 0.35) * 0.48 : (t < 0.62 ? 0.48 + ((t - 0.35) / 0.27) * 0.06 : 0.54 + ((t - 0.62) / 0.38) * 0.46); arcV = t < 0.3 ? (t / 0.3) * 0.92 : (t < 0.65 ? 0.92 : ((1 - t) / 0.35) * 0.92); rot = 0; sq = sqC(0, 0, 0, 0.14, 0.84); sc = 1 + 0.04 * s1; break;
      case "alien":   arcV = Math.pow(s1, 0.62) * 1.08; rot = s2 * 0.26; sq = 0.08 * s2; sc = 1 + 0.09 * s1; break;
      /* Magic & Ocean */
      case "ghost":   arcV = Math.pow(s1, 0.6) * 0.98; rot = dir * s1 * 0.16; a = 1 - 0.56 * s1; sq = -0.1 * s1; sc = 1 + 0.08 * s1; break;
      case "wizard":  arcV = s1 * 1.1; rot = dir * s1 * 0.2; a = 1 - 0.72 * Math.pow(s1, 2.2); sq = -0.12 * s1; sc = 1 + 0.12 * s1; break;
      case "dragon":  arcV = s1 * (0.88 + 0.38 * Math.abs(Math.sin(t * Math.PI * 2))); rot = dir * s1 * 0.24; sq = -0.1 * Math.abs(Math.sin(t * Math.PI * 2)); sc = 1 + 0.1 * s1; break;
      case "ship":    arcV = s1 * 0.26; rot = s2 * 0.27; sq = 0.05 * s1; sc = 1 + 0.05 * s1; break;
      case "seabulb": arcV = Math.pow(s1, 0.72) * 0.86; rot = alt * s2 * 0.14; sq = -0.18 * s2; sc = 1 + 0.08 * s1; break;
      /* Cute & Animals */
      case "bunny":   arcV = s1 * 1.38; rot = dir * s1 * 0.18; sq = sqC(-0.18, 0.24, -0.09, 0.24, 0.74); sc = 1 + 0.09 * s1; break;
      case "slime":   arcV = s1 * 1.15; rot = dir * s1 * 0.12; sq = sqC(-0.18, 0.26, -0.12, 0.28, 0.72); sc = 1 + 0.08 * s1; break;
      case "cat":     u = 1 - Math.pow(1 - t, 1.4); arcV = s1 * 0.88; rot = dir * s1 * 0.24; sq = sqC(-0.11, 0.2, -0.08, 0.12, 0.8); sc = 1 + 0.07 * s1; break;
      case "fox":     u = 1 - Math.pow(1 - t, 1.35); arcV = s1 * 1.12; rot = dir * s1 * 0.26; sq = sqC(-0.12, 0.22, -0.08, 0.16, 0.78); sc = 1 + 0.08 * s1; break;
      case "bear":    arcV = s1 * 0.86; rot = alt * s1 * 0.21; sq = sqC(0, 0, 0, 0.22, 0.74); sc = 1 + 0.06 * s1; break;
      case "panda":   arcV = s1 * 1.05; rot = dir * t * TAU; sq = sqC(0, 0, 0, 0.2, 0.78); sc = 1 + 0.06 * s1; break;
      case "penguin": arcV = s1 * 0.28; rot = s2 * 0.24; sq = 0.08 * s1; sc = 1 + 0.05 * s1; break;
      case "duck":    arcV = s1 * 0.92; rot = alt * s2 * 0.22; sq = sqC(0, 0, -0.09, 0.18, 0.76); sc = 1 + 0.07 * s1; break;
      case "dino":    arcV = s1 * 1.22; rot = dir * s1 * 0.16; sq = sqC(0, 0, -0.1, 0.26, 0.72); sc = 1 + 0.1 * s1; break;
      default:        arcV = s1; sq = sqC(-0.13, 0.22, 0, 0.16, 0.78); break;
    }
    return { u: u, arcV: arcV, rot: rot, sq: sq, sc: sc, a: a, jx: jx, fx: PIECE_FX[shape] || null };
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
  api.getPowerCardSprite = function (id) { return (ART.powerCards && id) ? ART.powerCards[id] : null; };
  api.getMudTrapSprite = function () { return ART.mudTrap || null; };
  api.getCrateSprite = function (game, variant) {
    var arr = game === "ludo" ? ART.cratesLudo : ART.cratesSnakes;
    if (!arr || !arr.length) return null;
    var idx = Math.abs(variant | 0) % arr.length;
    return arr[idx] || arr[0];
  };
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
    var pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    var c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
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
  function paintBackdrop(immediate) {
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
      clearTimeout(bdDrawT);
      if (immediate) { try { drawBackdropScene(el, b); } catch (e2) { } }
      else bdDrawT = setTimeout(function () { try { drawBackdropScene(el, b); } catch (e2) { } }, 60);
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
    root.setAttribute("data-ag-eco", S.eco ? "1" : "0");
    root.setAttribute("data-ag-density", S.density || "cozy");
    root.setAttribute("data-as-anim", S.uiAnim === false ? "off" : "on");
    root.setAttribute("data-ag-style", S.style);
    root.setAttribute("data-ag-board", S.board);
    root.setAttribute("data-ag-piece", S.piece);
    root.setAttribute("data-as-dice", S.dice);
    root.setAttribute("data-as-dthrow", S.diceThrow || "classic");
    root.setAttribute("data-as-dmode", DICE_NUM_IDS.indexOf(S.dice) >= 0 ? "num" : (S.dice === "heart" ? "heart" : (S.dice === "superking" ? "king" : "pip")));
    root.removeAttribute("data-ag-dice");
    syncFpsMonitor();
  }
  var fpsRaf = 0, fpsFrames = 0, fpsLast = 0, fpsVal = 60, batLevel = -1, batChg = false, batInit = false, fpsObsDone = false;
  function renderFpsPill() {
    var pill = document.getElementById("ag-fps-pill");
    if (!pill) return;
    var fCls = fpsVal < 30 ? " low" : (fpsVal < 48 ? " warn" : "");
    var h = '<span class="fps-v' + fCls + '">' + fpsVal + ' FPS</span>';
    if (batLevel >= 0) {
      var bCls = batChg ? " chg" : (batLevel <= 20 ? " low" : (batLevel <= 40 ? " warn" : ""));
      var bIc = batChg ? "⚡" : (batLevel <= 20 ? "🪫" : "🔋");
      h += '<span class="fps-sep">·</span><span class="fps-b' + bCls + '">' + bIc + ' ' + batLevel + '%</span>';
    }
    if (S.eco) {
      h += '<span class="fps-sep">·</span><span class="fps-eco">' + (batLevel >= 0 ? 'ECO' : '🔋 ECO') + '</span>';
    }
    if (pill._h !== h) { pill._h = h; pill.innerHTML = h; }
  }
  function initBatteryMonitor() {
    if (batInit) return;
    batInit = true;
    try {
      if (!navigator.getBattery) return;
      navigator.getBattery().then(function (bat) {
        if (!bat) return;
        function pull() {
          batLevel = Math.max(0, Math.min(100, Math.round((+bat.level || 0) * 100)));
          batChg = !!bat.charging;
          renderFpsPill();
        }
        pull();
        try { bat.addEventListener("levelchange", pull); } catch (e) { }
        try { bat.addEventListener("chargingchange", pull); } catch (e) { }
      }, function () { });
    } catch (e) { }
  }
  function ensureFpsWatchers() {
    if (fpsObsDone) return;
    fpsObsDone = true;
    try {
      new MutationObserver(function () { syncFpsMonitor(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    } catch (e) { }
    document.addEventListener("visibilitychange", syncFpsMonitor);
  }
  function syncFpsMonitor() {
    ensureFpsWatchers();
    var pill = document.getElementById("ag-fps-pill");
    document.documentElement.classList.toggle("ag-fps-on", !!S.showFps);
    if (!S.showFps) {
      if (fpsRaf) { window.cancelAnimationFrame(fpsRaf); fpsRaf = 0; }
      if (pill) pill.classList.remove("on");
      return;
    }
    initBatteryMonitor();
    if (!pill) {
      pill = document.createElement("div");
      pill.id = "ag-fps-pill";
      document.body.appendChild(pill);
    }
    pill.classList.add("on");
    renderFpsPill();
    var active = !document.hidden && document.documentElement.classList.contains("ag-game-on");
    if (!active) {
      if (fpsRaf) { window.cancelAnimationFrame(fpsRaf); fpsRaf = 0; }
      return;
    }
    if (fpsRaf) return;
    fpsFrames = 0; fpsLast = performance.now();
    function tickFps(now) {
      fpsRaf = 0;
      if (!S.showFps || document.hidden || !document.documentElement.classList.contains("ag-game-on")) return;
      fpsFrames++;
      var dt = now - fpsLast;
      if (dt >= 500) {
        fpsVal = Math.round((fpsFrames * 1000) / dt);
        fpsFrames = 0; fpsLast = now;
        renderFpsPill();
      }
      fpsRaf = window.requestAnimationFrame(tickFps);
    }
    fpsRaf = window.requestAnimationFrame(tickFps);
  }

  function syncOuterPrefs(key) {
    if (key === "perGameTab") key = "all";
    var curP = api.getPrefs ? api.getPrefs() : null;
    function push(k, v) { if (!curP || curP[k] !== v) origSetPref(k, v); }
    if (key === "style" || key === "all") push("style", S.style);
    if (key === "speed" || key === "all") push("speed", S.speed);
    if (key === "mute" || key === "all") push("mute", S.mute);
    if (key === "volume" || key === "all") api.setVolume(S.volume);
    if (key === "music" || key === "all") api.setMusic(S.music);
    if (key === "sfx" || key === "all") push("sfx", S.sfx);
    if (key === "track" || key === "all") push("track", S.track);
    if (key === "trackL" || key === "all") push("trackL", S.trackL);
    if (key === "trackS" || key === "all") push("trackS", S.trackS);
    if (key === "sfxL" || key === "all") push("sfxL", S.sfxL);
    if (key === "sfxS" || key === "all") push("sfxS", S.sfxS);
    if (key === "ladderSfx" || key === "all") push("ladderSfx", S.ladderSfx);
    if (key === "snakeSfx" || key === "all") push("snakeSfx", S.snakeSfx);
    if (key === "hints" || key === "all") push("hints", S.hints);
    if (key === "dpos" || key === "all") push("dpos", S.dpos);
    if (key === "cam" || key === "all") push("cam", S.cam);
    if (key === "camPow" || key === "all") push("camPow", S.camPow);
    if (key === "biteStyle" || key === "all") push("biteStyle", S.biteStyle);
    if (key === "eco" || key === "all") push("eco", S.eco);
    if (key === "powerCards" || key === "all") push("powerCards", S.powerCards);
    if (key === "cinematicFx" || key === "all") push("cinematicFx", S.cinematicFx);
    if (key === "boardShake" || key === "all") push("boardShake", S.boardShake);
    if (key === "crowdAudio" || key === "all") push("crowdAudio", S.crowdAudio);
    if (key === "showFps" || key === "all") push("showFps", S.showFps);
    if (key === "diceThrow" || key === "all") push("diceThrow", S.diceThrow);
    if (key === "density" || key === "all") push("density", S.density);
    if (key === "callouts" || key === "all") push("callouts", S.callouts);
    if (key === "watermark" || key === "all") push("watermark", S.watermark);
    if (key === "wildSnakes" || key === "all") push("wildSnakes", S.wildSnakes);
    if (key === "monsterSnakes" || key === "all") push("monsterSnakes", S.monsterSnakes);
    if (key === "audioDyn" || key === "all") push("audioDyn", S.audioDyn);
    if (key === "stereo" || key === "all") push("stereo", S.stereo);
    if (key === "autoRotate" || key === "all") push("autoRotate", S.autoRotate);
    if (key === "wakeLock" || key === "all") push("wakeLock", S.wakeLock);
    if (key === "backGuard" || key === "all") push("backGuard", S.backGuard);
    if (key === "open") push("open", S.open);
    if (key === "haptic" || key === "all") push("haptic", S.haptic);
    if (key === "hpow" || key === "all") push("hpow", S.hpow);
  }

  var PER_GAME_KEYS = ["style", "board", "piece", "palette", "dice", "diceThrow", "trail", "center", "snake", "ladder", "boardColors", "uiAnim", "cinematicFx", "boardShake", "eco", "cam", "camPow", "density", "callouts", "watermark"];
  function snapPerGame(tabId) {
    if (!S.perGameMode || (tabId !== "ludo" && tabId !== "snakes") || savedLook) return;
    if (!S.perGame || typeof S.perGame !== "object") S.perGame = {};
    var o = {};
    PER_GAME_KEYS.forEach(function (k) { o[k] = k === "boardColors" && S[k] ? Object.assign({}, S[k]) : S[k]; });
    S.perGame[tabId] = o;
  }
  function loadPerGame(tabId) {
    if (!S.perGameMode || (tabId !== "ludo" && tabId !== "snakes") || savedLook) return false;
    var o = S.perGame && S.perGame[tabId];
    if (!o || typeof o !== "object") return false;
    PER_GAME_KEYS.forEach(function (k) {
      if (k in o) S[k] = k === "boardColors" && o[k] ? cleanBoardColors(o[k]) : o[k];
    });
    return true;
  }
  function commit(key) {
    if (key !== "open" && key !== "czTab" && key !== "perGameTab") snapPerGame(api.getTab());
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
    if ((key === "board" || key === "all" || key === "perGameTab") && api.syncAutoMusic) api.syncAutoMusic();
    notifyGames(key || "studio");
    if (lookCb && !savedLook && key !== "open" && key !== "mute") { try { lookCb(api.getLook()); } catch (e) { } }
  }

  /* ---------- Shared look for online rooms: host's theme is shown on every phone ---------- */
  api.getWatermark = function () { return S.watermark || ""; };
  api.getDiceThrow = function () { return S.diceThrow || "classic"; };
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
  /* ---------- Arcade makeover for Arena Studio (neon cabinet look, chunky buttons, smooth motion; all motion honours the "Menu motion" switch) ---------- */
  function injectArcadeCss() {
    if (document.getElementById("as-arcade-style")) return;
    var X = "html #quiz-arena-root ", G = "html[class].ag-game-on #quiz-arena-root ", c = [];
    var CARDS = [".as-boards button", ".as-pieces button", ".as-pal", ".as-dskin", ".as-avb", ".as-centers button", ".as-bcm"];
    var cardSel = CARDS.map(function (s) { return X + s; }).join(",");
    var cardOn = CARDS.map(function (s) { return X + s + ".on"; }).join(",");
    var cardHov = CARDS.map(function (s) { return X + s + ":hover"; }).join(",");
    var cardAct = CARDS.map(function (s) { return X + s + ":active"; }).join(",");
    var RAIN = "linear-gradient(120deg,#ff3df2,#22e7ff,#b6ff3b,#ffd400,#ff3df2) border-box";
    var SHELL_BG = "linear-gradient(#150a33,#0c0f2e) padding-box," + RAIN;
    c.push(
      "@keyframes asBorder{0%{background-position:0 0,0% 50%}100%{background-position:0 0,300% 50%}}",
      "@keyframes asFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-3px) rotate(-6deg)}}",
      "@keyframes asWob{0%,100%{transform:rotate(0) scale(1)}25%{transform:rotate(-5deg) scale(1.08)}75%{transform:rotate(5deg) scale(1.08)}}",
      "@keyframes asPop{0%{transform:scale(.92)}60%{transform:scale(1.07)}100%{transform:scale(1)}}",
      "@keyframes asPaneIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}",
      "@keyframes asGlow{0%,100%{box-shadow:0 0 0 2px #ffe14d,0 0 14px rgba(255,225,77,.5)}50%{box-shadow:0 0 0 2px #ffe14d,0 0 26px rgba(255,225,77,.9)}}",
      /* cabinet shell */
      X + ".ag-cz{--ag-tx:#f5f3ff;--ag-t2:#c9b8ff;--ag-bg:rgba(21,10,51,.92);--ag-bg2:#1d0f47;--ag-bd:#3b1f86;--ag-ac:#ffd400;--ag-actx:#ffe680;--ag-on:rgba(255,212,0,.18);--ag-onb:#ffd400;color:#f5f3ff;border:2px solid transparent!important;background:" + SHELL_BG + "!important;background-size:100% 100%,300% 300%!important;animation:asBorder 9s linear infinite;box-shadow:0 14px 34px -12px rgba(255,61,242,.5),0 0 0 1px rgba(0,0,0,.45)!important}",
      G + ".ag-playing.ag-peek-cz .ag-cz{background:" + SHELL_BG + "!important;background-size:100% 100%,300% 300%!important;color:#f5f3ff}",
      X + ".ag-cz-h{background:linear-gradient(90deg,rgba(255,61,242,.3),rgba(34,231,255,.16) 62%,transparent)!important;padding:.8rem .9rem!important}",
      G + ".ag-playing.ag-peek-cz .ag-cz #ag-cz-h{background:linear-gradient(90deg,#4a1163,#10223f)!important;border-bottom:2px solid rgba(34,231,255,.35)}",
      X + ".ag-cz-ic{width:40px;height:40px;flex:none;border-radius:13px;display:grid;place-items:center;background:linear-gradient(145deg,#ffe14d,#ff7a1a)!important;color:#2b1200!important;box-shadow:0 3px 0 #a14a00,0 0 18px rgba(255,180,0,.65);animation:asFloat 2.6s ease-in-out infinite}",
      X + ".ag-cz-t{font-weight:900!important;letter-spacing:.07em;text-transform:uppercase;color:#fff!important;text-shadow:0 0 12px rgba(255,61,242,.95),0 2px 0 rgba(0,0,0,.45)}",
      X + ".as-badge{display:inline-block;margin-left:7px;padding:2px 7px;border-radius:999px;font-size:9px;font-weight:900;letter-spacing:.08em;background:linear-gradient(135deg,#b6ff3b,#22e7ff)!important;color:#0b1030!important;box-shadow:0 2px 0 #0a7d8f;animation:asWob 2.6s ease-in-out infinite}",
      X + ".ag-cz-s{color:#b9a7ff!important;font-weight:700}",
      X + ".ag-chev{color:#22e7ff!important}",
      /* live preview as a CRT screen */
      X + ".as-pv{border:2px solid #22e7ff!important;border-radius:16px!important;box-shadow:0 0 0 2px rgba(34,231,255,.18),0 0 22px rgba(34,231,255,.35),inset 0 0 18px rgba(0,0,0,.5)!important}",
      X + ".as-pv::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.045) 0 1px,transparent 1px 3px)}",
      X + ".as-pv-tag{color:#ffe14d!important;font-weight:900}",
      X + ".as-rand{background:linear-gradient(180deg,#ff6bf5,#c21cb5)!important;color:#fff!important;border:0!important;border-bottom:3px solid #7a0b70!important;border-radius:10px!important;font-weight:900;transition:transform .15s cubic-bezier(.3,1.5,.5,1)}",
      X + ".as-rand:active{transform:translateY(2px)}",
      /* tabs: chunky arcade keys */
      X + ".ag-wrap .as-tabs," + X + ".as-tabs{grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:5px!important;padding:5px!important;border-radius:16px!important;background:#0e0726!important;border:2px solid #2a1668!important}",
      X + ".ag-cz-pad .as-tabs," + "html.bright-mode " + "#quiz-arena-root .ag-cz-pad .as-tabs{background:#0e0726!important}",
      X + ".ag-wrap .as-tabs .as-tb{border:2px solid #3b1f86!important;border-bottom-width:4px!important;background:#231057!important;color:#c9b8ff!important;border-radius:12px!important;padding:6px 1px 4px!important;font-size:9.5px!important;transition:transform .16s cubic-bezier(.3,1.5,.5,1),background .2s,box-shadow .2s}",
      X + ".ag-wrap .as-tabs .as-tb:active{transform:translateY(2px);border-bottom-width:2px!important}",
      X + ".ag-wrap .as-tabs .as-tb.on{background:linear-gradient(180deg,#ffe14d,#ff9f1a)!important;border-color:#ffd400 #ffd400 #b45a00 #ffd400!important;color:#2b1200!important;box-shadow:0 0 16px rgba(255,200,0,.55);transform:translateY(-1px)}",
      /* labels + segmented controls */
      X + ".ag-lbl{color:#22e7ff!important;font-weight:900!important;letter-spacing:.1em!important;text-shadow:0 0 8px rgba(34,231,255,.45)}",
      X + ".ag-lbl:not(.ag-vol-l)::before{content:'◆ ';color:#ff3df2}",
      X + ".ag-seg{background:#0e0726!important;border:2px solid #2a1668!important;border-radius:14px!important;padding:4px!important;gap:4px!important}",
      X + ".ag-seg button{color:#c9b8ff!important;border:2px solid transparent!important;border-bottom-width:3px!important;border-radius:10px!important;font-weight:800;transition:transform .16s cubic-bezier(.3,1.5,.5,1),background .2s,box-shadow .2s}",
      X + ".ag-seg button:active{transform:translateY(2px) scale(.97)}",
      X + ".ag-seg button.on," + X + "#ag-snd:not(.ag-muted) .ag-snd-on," + X + "#ag-snd.ag-muted .ag-snd-off{background:linear-gradient(180deg,#ffe14d,#ff9f1a)!important;color:#2b1200!important;border-color:#ffd400 #ffd400 #b45a00 #ffd400!important;box-shadow:0 0 12px rgba(255,190,0,.5)}",
      /* picker cards */
      cardSel + "{background:#1d0f47!important;border:2px solid #3b1f86!important;border-bottom-width:4px!important;border-radius:14px!important;color:#e9e2ff;transition:transform .18s cubic-bezier(.3,1.5,.5,1),box-shadow .2s,border-color .2s}",
      "@media(hover:hover){" + cardHov + "{transform:translateY(-2px);border-color:#22e7ff!important;box-shadow:0 6px 16px -6px rgba(34,231,255,.65)}}",
      cardAct + "{transform:translateY(2px) scale(.97)}",
      cardOn + "{background:linear-gradient(180deg,#3a1a7a,#26125c)!important;border-color:#ffd400!important;box-shadow:0 0 0 2px rgba(255,212,0,.35),0 0 18px rgba(255,212,0,.5)!important;animation:asPop .38s cubic-bezier(.3,1.6,.5,1)}",
      X + ".ag-bn{color:#e9e2ff!important;font-weight:800}",
      X + ".as-bcbox{background:#1d0f47!important;border:2px solid #3b1f86!important;border-radius:16px!important}",
      /* presets */
      X + ".as-pr{border:2px solid rgba(255,255,255,.4)!important;border-bottom-width:5px!important;border-radius:16px!important;transition:transform .18s cubic-bezier(.3,1.5,.5,1),box-shadow .2s}",
      "@media(hover:hover){" + X + ".as-pr:hover{transform:translateY(-3px) scale(1.015)}}",
      X + ".as-pr:active{transform:translateY(2px) scale(.98)}",
      X + ".as-pr.on{border-color:#ffe14d!important;animation:asGlow 2.2s ease-in-out infinite}",
      X + ".as-new{background:linear-gradient(135deg,#ff3df2,#ff7a1a)!important;color:#fff!important;animation:asWob 2.2s ease-in-out infinite}",
      X + ".as-pf button{background:#231057!important;border:2px solid #3b1f86!important;color:#c9b8ff!important;font-weight:900;transition:transform .15s cubic-bezier(.3,1.5,.5,1),background .2s}",
      X + ".as-pf button:active{transform:scale(.94)}",
      X + ".as-pf button.on{background:linear-gradient(180deg,#5cf0ff,#0fb5d6)!important;border-color:#22e7ff!important;color:#05243a!important}",
      X + ".ag-reset{background:linear-gradient(180deg,#ff6a6a,#d62a4a)!important;color:#fff!important;border:0!important;border-bottom:4px solid #7d0f27!important;border-radius:12px!important;font-weight:900;transition:transform .15s cubic-bezier(.3,1.5,.5,1)}",
      X + ".ag-reset:active{transform:translateY(2px);border-bottom-width:2px!important}",
      X + ".ag-cz input[type=range]{accent-color:#ff3df2}",
      X + ".as-pane:not(.ag-off){animation:asPaneIn .3s ease-out both}",
      /* Motion Lab pane */
      X + ".as-hero{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:linear-gradient(120deg,rgba(255,61,242,.28),rgba(34,231,255,.18));border:2px solid rgba(255,255,255,.2)}",
      X + ".as-hero-e{font-size:28px;line-height:1;animation:asFloat 2.4s ease-in-out infinite}",
      X + ".as-hero b{display:block;font-weight:900;font-size:13px;letter-spacing:.07em;text-transform:uppercase;color:#fff}",
      X + ".as-hero small{display:block;color:#c9b8ff;font-size:10.5px;font-weight:700}",
      X + ".as-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}",
      X + ".as-mode{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px 8px;border-radius:16px;background:#1d0f47;border:2px solid #3b1f86;border-bottom-width:5px;color:#e9e2ff;text-align:center;transition:transform .18s cubic-bezier(.3,1.5,.5,1),box-shadow .2s,background .2s}",
      X + ".as-mode:active{transform:translateY(2px) scale(.97)}",
      X + ".as-mode-e{font-size:24px;line-height:1.1}",
      X + ".as-mode b{font-size:11.5px;font-weight:900}",
      X + ".as-mode small{font-size:9.5px;color:#c9b8ff;font-weight:700}",
      X + ".as-mode.on{background:linear-gradient(180deg,#ffe14d,#ff9f1a);border-color:#ffd400 #ffd400 #b45a00 #ffd400;color:#2b1200;box-shadow:0 0 18px rgba(255,200,0,.6);animation:asPop .38s cubic-bezier(.3,1.6,.5,1)}",
      X + ".as-mode.on small{color:#5a2c00}",
      X + ".as-togs{display:grid;gap:7px}",
      X + ".as-tog{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border-radius:16px;background:#1d0f47;border:2px solid #3b1f86;border-bottom-width:4px;text-align:left;color:#e9e2ff;transition:transform .16s cubic-bezier(.3,1.5,.5,1),border-color .2s}",
      X + ".as-tog:active{transform:translateY(2px);border-bottom-width:2px}",
      X + ".as-tog.on{border-color:#5a3bc4}",
      X + ".as-tog-ic{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-size:20px;background:linear-gradient(145deg,#3b1f86,#26125c);box-shadow:inset 0 0 0 2px rgba(255,255,255,.1);transition:background .25s,box-shadow .25s}",
      X + ".as-tog.on .as-tog-ic{background:linear-gradient(145deg,#ff6bf5,#7c3aed);box-shadow:0 0 14px rgba(255,61,242,.6)}",
      X + ".as-tog-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}",
      X + ".as-tog-tx b{font-size:12.5px;font-weight:900;color:#fff}",
      X + ".as-tog-tx small{font-size:10.5px;color:#c9b8ff;font-weight:700;line-height:1.2}",
      X + ".as-knob{flex:none;position:relative;width:54px;height:30px;border-radius:999px;background:#0e0726;border:2px solid #3b1f86;transition:background .25s,border-color .25s,box-shadow .25s}",
      X + ".as-knob i{position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:linear-gradient(180deg,#8b7bc7,#5b4a9a);box-shadow:0 2px 0 rgba(0,0,0,.4);transition:transform .28s cubic-bezier(.3,1.6,.5,1),background .25s}",
      X + ".as-knob::after{content:'OFF';position:absolute;right:7px;top:50%;transform:translateY(-50%);font-size:8px;font-weight:900;color:#8b7bc7;letter-spacing:.04em}",
      X + ".as-tog.on .as-knob{background:linear-gradient(180deg,#b6ff3b,#3fd13b);border-color:#b6ff3b;box-shadow:0 0 14px rgba(182,255,59,.6)}",
      X + ".as-tog.on .as-knob i{transform:translateX(24px);background:linear-gradient(180deg,#fff,#e6ffd0)}",
      X + ".as-tog.on .as-knob::after{content:'ON';left:8px;right:auto;color:#0b3a05}",
      /* master motion switch + reduced motion: calm everything */
      "html #quiz-arena-root[data-as-anim='off'] *:not(.lx-die):not(.lx-cube):not(.lx-trun):not(.lx-toast),html #quiz-arena-root[data-as-anim='off'] *::before,html #quiz-arena-root[data-as-anim='off'] *::after{animation:none!important}",
      "html #quiz-arena-root[data-as-anim='off'] .ag-cz *{transition-duration:.01s!important}",
      "@media (prefers-reduced-motion:reduce){html #quiz-arena-root .ag-cz,html #quiz-arena-root .ag-cz *{animation:none!important}}"
    );
    var st = document.createElement("style"); st.id = "as-arcade-style"; st.textContent = c.join("\n");
    document.head.appendChild(st);
  }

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
      R + ".as-presets{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:2px}",
      R + ".as-pane,"+R+".as-pf,"+R+".as-pv{min-width:0;max-width:100%}",
      R + ".as-pr{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 10px 9px;border-radius:14px;border:1.5px solid rgba(255,255,255,.22);color:#fff!important;text-align:left;box-shadow:0 8px 18px -10px rgba(0,0,0,.65);transition:transform .15s,box-shadow .2s,border-color .2s}",
      R + ".as-pr:active{transform:scale(.97)}",
      R + ".as-pr.on{border-color:#fde047;box-shadow:0 0 0 2px #fde047,0 10px 22px -8px rgba(251,191,36,.65)}",
      R + ".as-pr[data-k='kingdom']{grid-column:1/-1}",
      R + ".as-pin{position:absolute;top:6px;right:6px;z-index:3;width:24px;height:24px;border-radius:999px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.38);background:rgba(15,23,42,.55);color:rgba(255,255,255,.78);font-size:12px;line-height:1;transition:transform .12s,background .18s,color .18s}",
      R + ".as-pin:active{transform:scale(.86)}",
      R + ".as-pin.on{background:linear-gradient(135deg,#fde047,#f59e0b);color:#2b1200!important;border-color:#fffbeb;box-shadow:0 2px 8px rgba(251,191,36,.75)}",
      R + ".as-pr:has(.as-new) .as-pin{right:42px}",
      R + ".as-fav-box{margin-bottom:8px;padding:7px 8px;border-radius:14px;background:rgba(251,191,36,.12);border:1.2px solid rgba(251,191,36,.38)}",
      R + ".as-fav-hd{font-size:9.5px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:var(--ag-actx);margin-bottom:6px;display:flex;justify-content:space-between;align-items:center}",
      R + ".as-fav-row{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}",
      R + ".as-calm-btn{width:100%;display:flex;align-items:center;justify-content:center;gap:6px;padding:9px 12px;margin-bottom:8px;border-radius:13px;border:1.5px solid rgba(56,189,248,.55);background:linear-gradient(135deg,rgba(14,165,233,.22),rgba(15,23,42,.45));color:var(--ag-tx);font-size:12px;font-weight:900;transition:transform .12s}",
      R + ".as-calm-btn:active{transform:scale(.97)}",
      R + ".as-wm-row{display:flex;align-items:center;gap:6px;margin-top:4px}",
      R + ".as-wm-in{flex:1;min-width:0;padding:7px 10px;border-radius:11px;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);color:var(--ag-tx);font-size:12.5px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;outline:none}",
      R + ".as-wm-in:focus{border-color:var(--ag-onb)}",
      R + ".as-sb-btn{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;border:1.2px solid var(--ag-onb);background:var(--ag-on);color:var(--ag-actx);font-size:10.5px;font-weight:900;transition:transform .12s}",
      R + ".as-sb-btn:active{transform:scale(.93)}",
      R + ".as-auto-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;padding:6px 9px;border-radius:11px;background:linear-gradient(135deg,rgba(251,191,36,.15),rgba(56,189,248,.10));border:1px solid var(--ag-onb);font-size:10.5px;font-weight:800;color:var(--ag-tx)}",
      R + ".as-auto-bar.ag-off{display:none}",
      R + ".as-auto-tx{min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      R + ".as-auto-tx small{opacity:.72;font-weight:700;margin-left:4px}",
      R + ".as-pr-qwrap{display:flex;align-items:center;gap:6px;margin-bottom:7px}",
      R + ".as-pr-q{flex:1;min-width:0;padding:6px 10px;border-radius:11px;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);color:var(--ag-tx);font-size:12px;font-weight:700;outline:none}",
      R + ".as-pr-q:focus{border-color:var(--ag-onb)}",
      R + ".as-strip{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;gap:4px;padding:4px!important;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y!important}",
      R + ".as-strip::-webkit-scrollbar{display:none}",
      R + ".as-strip button{flex:0 0 auto!important;padding:.44rem .62rem!important;white-space:nowrap}",
      R + ".as-pf{display:flex;gap:4px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}",
      R + ".as-pf::-webkit-scrollbar{display:none}",
      R + ".as-pf button{flex:none;padding:4px 10px;border-radius:999px;font-size:10.5px;font-weight:800;background:var(--ag-bg2);border:1px solid var(--ag-bd);color:var(--ag-t2);transition:.15s}",
      R + ".as-pf button.on{background:var(--ag-on);border-color:var(--ag-onb);color:var(--ag-actx)}",
      R + ".as-new{position:absolute;top:7px;right:7px;font-size:8.5px;font-weight:900;letter-spacing:.08em;padding:2px 6px;border-radius:999px;background:linear-gradient(135deg,#fde047,#f97316);color:#1f1300;box-shadow:0 2px 8px rgba(0,0,0,.35)}",
      R + ".as-pr-e{font-size:18px;line-height:1}",
      R + ".as-pr-n{font-size:12.5px;font-weight:900;text-shadow:0 1px 3px rgba(0,0,0,.45)}",
      R + ".as-pr-s{font-size:10px;font-weight:600;opacity:.88}",
      R + ".as-wrap{flex-wrap:wrap!important}",
      R + ".as-wrap button{flex:1 1 calc(25% - 4px)!important;min-width:68px}",
      R + ".as-boards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}",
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
      R + ".as-pals{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}",
      R + ".as-dices{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}",
      R + ".as-boards button," + R + ".as-pieces button," + R + ".as-pal," + R + ".as-dskin{display:flex;flex-direction:column;align-items:center;gap:5px;padding:7px 3px 6px;border-radius:.82rem;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);transition:.18s}",
      R + ".as-boards button.on," + R + ".as-pieces button.on," + R + ".as-pal.on," + R + ".as-dskin.on{border-color:var(--ag-onb);background:var(--ag-on);box-shadow:0 0 0 1px var(--ag-onb)}",
      R + ".as-pal-d{display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:4px}",
      R + ".as-pal-d i{width:11px;height:11px;border-radius:50%;box-shadow:0 0 0 1px rgba(255,255,255,.45)}",
      R + ".as-dchip{display:grid;place-items:center;width:40px;height:40px;border-radius:10px;border:2px solid;font-size:20px;line-height:1;box-shadow:0 4px 10px -4px rgba(0,0,0,.55)}",
      R + ".as-dpips{width:28px;height:28px;display:block;fill:currentColor;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}",
      R + ".as-centers{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}",
      R + ".as-centers button{display:flex;flex-direction:column;align-items:center;gap:5px;padding:7px 3px 6px;border-radius:.82rem;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);transition:.18s}",
      R + ".as-centers button.on{border-color:var(--ag-onb);background:var(--ag-on);box-shadow:0 0 0 1px var(--ag-onb)}",
      R + ".as-cpc{display:grid;place-items:center;width:40px;height:40px;border-radius:.7rem;border:1px solid var(--ag-bd);background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.16),rgba(15,23,42,.22))}",
      R + ".as-avs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;padding:2px 2px 2px 0}",
      "@media(max-width:380px){" +
        R + ".as-pals," + R + ".as-centers," + R + ".as-avs{grid-template-columns:repeat(4,minmax(0,1fr))}" +
      "}",
      R + ".as-avb{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 2px 5px;border-radius:.82rem;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);transition:.18s}",
      R + ".as-avb.on{border-color:var(--ag-onb);background:var(--ag-on);box-shadow:0 0 0 1px var(--ag-onb)}",
      R + ".as-avc{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;overflow:hidden;background:rgba(2,6,23,.35);border:1.5px solid rgba(255,255,255,.35);font-weight:900;font-size:16px}",
      R + ".ag-playing.ag-peek-cz .ag-cz{display:block!important;margin-bottom:.55rem}",
      R + ".as-midbtn{width:34px;height:34px;border-radius:12px;display:grid;place-items:center;color:var(--ag-ac)!important;border:1px solid var(--ag-onb)!important;background:var(--ag-on)!important;flex:none}",
      "#quiz-arena-root.as-fs{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;min-height:100dvh!important;max-width:none!important;margin:0!important;z-index:2147483000!important;display:block!important;visibility:visible!important;opacity:1!important;overflow-y:auto!important;overflow-x:hidden!important;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 2px) 0 calc(env(safe-area-inset-bottom,0px) + 4px)!important;background:var(--as-fsbg,#0b1220);touch-action:pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}",
      "html.ag-game-on #quiz-arena-root.as-fs{background:transparent!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;padding:calc(env(safe-area-inset-top,0px) + 4px) 0 calc(env(safe-area-inset-bottom,0px) + 12px)!important}",
      "html.as-fs-lock,html.as-fs-lock body{margin:0!important;padding:0!important;width:100%!important;height:100%!important;overflow:hidden!important;transform:none!important;filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;contain:none!important;will-change:auto!important;animation:none!important}",
      "html.as-fs-lock [data-as-fs-anc='1'],html.as-fs-lock main,html.as-fs-lock #view-quiz{position:static!important;transform:none!important;filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;perspective:none!important;contain:none!important;will-change:auto!important;animation:none!important;clip-path:none!important;overflow:visible!important;margin:0!important;padding:0!important;width:100%!important;max-width:none!important;min-height:100vh!important;min-height:100dvh!important;opacity:1!important;visibility:visible!important}",
      "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 248px),calc(100vw - 2px));width:min(100%,calc(100dvh - 248px),calc(100vw - 2px));min-width:220px;max-width:610px}",
      "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box.lx-few .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 314px),calc(100vw - 2px));width:min(100%,calc(100dvh - 314px),calc(100vw - 2px));min-width:220px;max-width:610px}",
      "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-cv-wrap.has-scroll:not(.sl-sprint){width:min(100vw,calc(100vh - 230px));width:min(100vw,calc(100dvh - 230px));min-width:220px;max-width:630px}",
      "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box.lx-few .bg-cv-wrap.has-scroll:not(.sl-sprint){width:min(100vw,calc(100vh - 296px));width:min(100vw,calc(100dvh - 296px));min-width:220px;max-width:630px}",
      "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx-bw{width:min(100%,calc(100vh - 228px),calc(100vw - 2px));width:min(100%,calc(100dvh - 228px),calc(100vw - 2px));min-width:220px;max-width:640px}",
      "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx.lx-few .lx-bw{width:min(100%,calc(100vh - 292px),calc(100vw - 2px));width:min(100%,calc(100dvh - 292px),calc(100vw - 2px));min-width:220px;max-width:640px}",
      "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx-bw.has-scroll{width:min(100vw,calc(100vh - 212px));width:min(100vw,calc(100dvh - 212px));min-width:220px;max-width:660px}",
      "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx.lx-few .lx-bw.has-scroll{width:min(100vw,calc(100vh - 276px));width:min(100vw,calc(100dvh - 276px));min-width:220px;max-width:660px}",
      R + ".lx-ib.as-fsbtn.on{border-color:var(--ag-onb);color:var(--ag-ac)}",
      "@media (max-width:719px),(orientation:portrait){" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box:has(.lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 342px),calc(100vw - 2px));width:min(100%,calc(100dvh - 342px),calc(100vw - 2px));min-width:200px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box.lx-few:has(.lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 376px),calc(100vw - 2px));width:min(100%,calc(100dvh - 376px),calc(100vw - 2px));min-width:200px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box.lx-few:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 434px),calc(100vw - 2px));width:min(100%,calc(100dvh - 434px),calc(100vw - 2px));min-width:190px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box:has(.lx-pcards) .bg-cv-wrap.has-scroll:not(.sl-sprint){width:min(100vw,calc(100vh - 322px));width:min(100vw,calc(100dvh - 322px));min-width:200px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx:has(.lx-pcards) .lx-bw{width:min(100%,calc(100vh - 328px),calc(100vw - 2px));width:min(100%,calc(100dvh - 328px),calc(100vw - 2px));min-width:200px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx.lx-few:has(.lx-pcards) .lx-bw{width:min(100%,calc(100vh - 362px),calc(100vw - 2px));width:min(100%,calc(100dvh - 362px),calc(100vw - 2px));min-width:200px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx.lx-few:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .lx-bw{width:min(100%,calc(100vh - 418px),calc(100vw - 2px));width:min(100%,calc(100dvh - 418px),calc(100vw - 2px));min-width:190px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx:has(.lx-pcards) .lx-bw.has-scroll{width:min(100vw,calc(100vh - 308px));width:min(100vw,calc(100dvh - 308px));min-width:200px}" +
      "}",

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
    injectArcadeCss();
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
    h += '<div class="as-pane" data-asp="presets">' +
      '<div class="ag-lbl" style="margin-top:.1rem;display:flex;justify-content:space-between;align-items:center"><span>Theme profile mode</span><span id="as-pg-badge" style="color:var(--ag-actx)"></span></div>' +
      '<div class="ag-seg" style="margin-bottom:8px">' + seg("perGameMode", "false", "🔗 Shared") + seg("perGameMode", "true", "🎮 Per-Game") + '</div>' +
      '<div id="as-fav-wrap" class="as-fav-box ag-off"></div>' +
      '<div class="ag-lbl">' + PRESETS.length + ' one-tap themes <span style="opacity:.7;text-transform:none;letter-spacing:0">(tap ★ to pin)</span></div>' +
      '<div class="as-pr-qwrap"><input id="as-pr-q" class="as-pr-q" type="search" placeholder="🔍 Search themes (Egypt, Pirate, Cyber…)" aria-label="Search themes"></div>' +
      '<div class="as-pf">' + PR_FILTERS.map(function (f) { return '<button type="button" data-as="pcat" data-k="' + f[0] + '"' + (f[0] === "all" ? ' class="on"' : '') + '>' + f[1] + '</button>'; }).join("") + '</div>' +
      '<div class="as-presets">' +
      PRESETS.map(function (pr) {
        return '<button type="button" class="as-pr" data-as="preset" data-k="' + pr.id + '" data-cat="' + (pr.cat || "storybook") + '"' + (pr.isNew ? ' data-new="1"' : '') + ' style="background:' + pr.grad + '">' +
          (pr.isNew ? '<span class="as-new">NEW</span>' : '') +
          '<span class="as-pin" role="button" tabindex="0" data-as="favpreset" data-k="' + pr.id + '" title="Pin favorite theme" aria-label="Pin ' + pr.name + '">★</span>' +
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
      '</div>' +
      '<div class="ag-lbl">Custom board watermark / batch crest</div>' +
      '<div class="as-wm-row"><input id="as-wm-in" class="as-wm-in" type="text" maxlength="6" placeholder="e.g. ITI25" value="' + (S.watermark || "") + '" aria-label="Custom board watermark">' +
      '<button type="button" class="ag-reset" style="margin:0;padding:.38rem .75rem;font-size:11px" data-as="wmclear">Clear</button></div></div>';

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
      }).join("") + '</div><div class="ag-lbl">3D dice throw style</div><div class="ag-seg as-wrap">' +
      seg("diceThrow", "classic", "🎲 Classic") + seg("diceThrow", "high", "🚀 High Toss") + seg("diceThrow", "slam", "💥 Slam") + seg("diceThrow", "flick", "⚡ Flick") +
      '</div><div class="ag-lbl">Hop trail FX</div><div class="ag-seg as-wrap">' +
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

    var togB = function (p, ic, t, sub) { return '<button type="button" class="as-tog" data-as="tog" data-p="' + p + '" role="switch" aria-checked="false"><span class="as-tog-ic">' + ic + '</span><span class="as-tog-tx"><b>' + t + '</b><small>' + sub + '</small></span><span class="as-knob"><i></i></span></button>'; };
    var modeB = function (k, e, t, sub) { return '<button type="button" class="as-mode" data-as="animmode" data-k="' + k + '"><span class="as-mode-e">' + e + '</span><b>' + t + '</b><small>' + sub + '</small></button>'; };
    h += '<div class="as-pane ag-off" data-asp="anim"><div class="as-hero"><span class="as-hero-e">🕹️</span><span><b>Motion Lab</b><small>Pick a vibe, or switch each effect on or off</small></span></div>' +
      '<button type="button" class="as-calm-btn" data-as="calm_all">🌙 One-Tap Calm Everything (Low Battery &amp; Zero Distractions)</button>' +
      '<div class="ag-lbl">Quick vibe</div><div class="as-modes">' + modeB("full", "🎆", "Full Arcade", "All effects") + modeB("balanced", "⚡", "Balanced", "Smooth + light") + modeB("calm", "🌙", "Calm", "Minimal motion") + '</div>' +
      '<div class="ag-lbl">Effects &amp; telemetry</div><div class="as-togs">' +
      togB("uiAnim", "🎛️", "Menu &amp; screen motion", "Glows, floats, shines and card pulses") +
      togB("cinematicFx", "🎬", "Cinematic effects", "Bursts, flashes and big-roll comets") +
      togB("boardShake", "📳", "Board shake &amp; wiggle", "Impact shake on bites, slams and wins") +
      togB("eco", "🔋", "Battery saver", "Lighter effects for a cooler phone") +
      togB("showFps", "📊", "Battery &amp; FPS indicator", "Live FPS, device battery % &amp; Eco badge in matches") +
      togB("powerCards", "🃏", "Power cards", "Lucky 6, Shield, ±1 Nudge, Flute &amp; Trap") + '</div>' +
      '<div class="ag-lbl">Board pop-up callouts</div><div class="ag-seg">' + seg("callouts", "full", "💬 Full") + seg("callouts", "minimal", "✨ Minimal") + seg("callouts", "off", "🔇 Off") + '</div>' +
      '<div class="ag-lbl">Card &amp; tray spacing</div><div class="ag-seg">' + seg("density", "cozy", "🛋️ Cozy") + seg("density", "compact", "📱 Compact (More Board)") + '</div>' +
      '<div class="ag-lbl">Action camera zoom</div><div class="ag-seg">' + seg("cam", "off", "Off") + seg("cam", "special", "Special") + seg("cam", "big", "4-6 + ✨") + seg("cam", "all", "All") + '</div><div id="as-cam-note" style="font-size:10.5px;color:var(--ag-t2);font-weight:700;margin-top:4px;text-align:center"></div>' +
      '<div class="ag-lbl">Zoom intensity</div><div class="ag-seg">' + seg("camPow", "subtle", "Subtle") + seg("camPow", "normal", "Normal") + seg("camPow", "cine", "Cinema") + '</div></div>';

    h += '<div class="as-pane ag-off" data-asp="ctrl"><div class="ag-two"><div><div class="ag-lbl" style="margin-top:.1rem">Speed</div><div class="ag-seg">' +
      seg("speed", "1", "1×") + seg("speed", "1.5", "1.5×") + seg("speed", "2", "2×") + '</div></div>' +
      '<div><div class="ag-lbl" style="margin-top:.1rem">Sound</div><div id="ag-snd" class="ag-seg">' +
      '<button type="button" data-as="snd" data-m="0" class="ag-snd-on">' + ico("volume-2") + 'On</button>' +
      '<button type="button" data-as="snd" data-m="1" class="ag-snd-off">' + ico("volume-x") + 'Mute</button></div></div></div>' +
      '<div class="ag-lbl ag-vol-l"><span>Effects volume</span><b id="ag-vol-n">' + S.volume + '%</b></div>' +
      '<div class="ag-vol">' + ico("volume-1") + '<input type="range" id="ag-vol" data-as-vol="1" min="0" max="100" step="5" value="' + S.volume + '" aria-label="Sound volume">' + ico("volume-2") + '</div>' +
      '<div class="ag-lbl ag-vol-l"><span>Music volume</span><span style="display:inline-flex;align-items:center;gap:6px"><button type="button" class="as-sb-btn" data-as="muspreview">▶ Test</button><b id="ag-mus-n">' + (S.music ? S.music + '%' : 'Off') + '</b></span></div>' +
      '<div class="ag-vol">' + ico("music") + '<input type="range" id="ag-mus" min="0" max="100" step="5" value="' + S.music + '" aria-label="Music volume">' + ico("music-2") + '</div>' +
      '<div data-g="ludo"><div class="ag-lbl">🎲 Ludo music <span style="opacity:.65;text-transform:none;letter-spacing:0">(swipe →)</span></div><div class="ag-seg as-strip">' + SND.tracksLudo.map(function (m0) { return seg("trackL", m0[0], m0[1]); }).join("") + '</div><div id="as-auto-L" class="as-auto-bar ag-off"><span class="as-auto-tx"></span><button type="button" class="as-sb-btn" data-as="autonext">↻ Next</button></div>' +
      '<div class="ag-lbl" style="display:flex;justify-content:space-between;align-items:center"><span>🎲 Ludo sound pack</span><button type="button" class="as-sb-btn" data-as="sfxpreview" data-k="ludo">▶ Preview 2s</button></div><div class="ag-seg as-strip">' + seg("sfxL", "auto", "Preset ★") + SND.sfxLudo.map(function (sf) { return seg("sfxL", sf[0], sf[1]); }).join("") + '</div></div>' +
      '<div data-g="snakes" class="ag-off"><div class="ag-lbl">🐍 Snakes &amp; Ladders music <span style="opacity:.65;text-transform:none;letter-spacing:0">(swipe →)</span></div><div class="ag-seg as-strip">' + SND.tracksSnakes.map(function (m0) { return seg("trackS", m0[0], m0[1]); }).join("") + '</div><div id="as-auto-S" class="as-auto-bar ag-off"><span class="as-auto-tx"></span><button type="button" class="as-sb-btn" data-as="autonext">↻ Next</button></div>' +
      '<div class="ag-lbl" style="display:flex;justify-content:space-between;align-items:center"><span>🐍 Snakes &amp; Ladders sound pack</span><button type="button" class="as-sb-btn" data-as="sfxpreview" data-k="snakes">▶ Preview 2s</button></div><div class="ag-seg as-strip">' + seg("sfxS", "auto", "Preset ★") + SND.sfxSnakes.map(function (sf) { return seg("sfxS", sf[0], sf[1]); }).join("") + '</div>' +
      '<div class="ag-lbl">🪜 Ladder climb sound</div><div class="ag-seg as-strip">' + SND.ladder.map(function (x) { return seg("ladderSfx", x[0], x[1]); }).join("") + '</div>' +
      '<div class="ag-lbl">🐍 Snake bite sound</div><div class="ag-seg as-strip">' + SND.snake.map(function (x) { return seg("snakeSfx", x[0], x[1]); }).join("") + '</div></div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Haptic buzz</div><div class="ag-seg">' + seg("haptic", "true", "On") + seg("haptic", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Move hints</div><div class="ag-seg">' + seg("hints", "true", "On") + seg("hints", "false", "Off") + '</div></div></div>' +
      '<div class="ag-lbl">Haptic strength</div><div class="ag-seg">' + seg("hpow", "soft", "Soft") + seg("hpow", "normal", "Normal") + seg("hpow", "strong", "Strong") + '</div>' +
      '<div data-g="snakes" class="ag-off"><div class="ag-lbl">Dice position</div><div class="ag-seg">' + seg("dpos", "left", "Left") + seg("dpos", "center", "Centre") + seg("dpos", "right", "Right") + seg("dpos", "split", "Corners") + '</div>' +
      '<div class="ag-lbl">🐍 Snake bite style</div><div class="ag-seg as-wrap">' + seg("biteStyle", "classic", "Classic") + seg("biteStyle", "dramatic", "Dramatic") + seg("biteStyle", "cartoon", "Cartoon") + seg("biteStyle", "horror", "Horror") + seg("biteStyle", "quick", "Quick") + seg("biteStyle", "venom", "☣️ Venom") + seg("biteStyle", "inferno", "🔥 Inferno") + seg("biteStyle", "electric", "⚡ Electric") + seg("biteStyle", "frost", "❄️ Frost") + '</div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Monster snakes</div><div class="ag-seg">' + seg("monsterSnakes", "true", "On") + seg("monsterSnakes", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Snake species</div><div class="ag-seg">' + seg("wildSnakes", "true", "On") + seg("wildSnakes", "false", "Off") + '</div></div></div></div>' +
      '<div class="ag-lbl" style="display:flex;justify-content:space-between;align-items:center"><span>🎧 Stereo Stage</span><button type="button" class="as-sb-btn" data-as="stereotest">L ↔ R Test</button></div><div class="ag-seg">' + seg("stereo", "mono", "Mono") + seg("stereo", "normal", "Balanced") + seg("stereo", "wide", "Wide 🎧") + '</div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Audio Dynamics</div><div class="ag-seg">' + seg("audioDyn", "true", "On") + seg("audioDyn", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Crowd Audio</div><div class="ag-seg">' + seg("crowdAudio", "true", "On") + seg("crowdAudio", "false", "Off") + '</div></div></div>' +
      '<div data-g="ludo"><div class="ag-lbl">Auto-Rotate Yard</div><div class="ag-seg">' + seg("autoRotate", "true", "On") + seg("autoRotate", "false", "Off") + '</div></div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Screen Wake Lock</div><div class="ag-seg">' + seg("wakeLock", "true", "On") + seg("wakeLock", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Back-Swipe Guard</div><div class="ag-seg">' + seg("backGuard", "true", "On") + seg("backGuard", "false", "Off") + '</div></div></div>' +
      '<div style="display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin-top:.8rem"><button type="button" class="ag-reset" style="margin:0" data-as="lb">' + ico("trophy") + 'Leaderboard</button>' +
      '<button type="button" class="ag-reset" style="margin:0" data-as="history">' + ico("history") + 'History</button>' +
      '<button type="button" class="ag-reset" style="margin:0" data-as="reset">' + ico("rotate-ccw") + 'Reset Studio</button></div>' +
      '<div style="text-align:center;font-size:10px;font-weight:800;opacity:.55;margin-top:8px;letter-spacing:.06em">Arena Build v5.11.22 · SW v316</div></div>';

    h += '</div></div></div>';
    return h;
  }

  var ANIM_MODES = {
    full:     { uiAnim: true,  cinematicFx: true,  boardShake: true,  eco: false, cam: "big",     callouts: "full" },
    balanced: { uiAnim: true,  cinematicFx: true,  boardShake: true,  eco: true,  cam: "special", callouts: "minimal" },
    calm:     { uiAnim: false, cinematicFx: false, boardShake: false, eco: true,  cam: "off",     callouts: "off" }
  };
  function animModeOf() {
    for (var m in ANIM_MODES) { var o = ANIM_MODES[m], ok = true, k; for (k in o) if (S[k] !== o[k]) { ok = false; break; } if (ok) return m; }
    return "";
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
    if (api.getActiveTrackInfo) {
      [["L", "#as-auto-L"], ["S", "#as-auto-S"]].forEach(function (pair) {
        var box = cz.querySelector(pair[1]); if (!box) return;
        var info = api.getActiveTrackInfo(pair[0]);
        box.classList.toggle("ag-off", !info.isAuto);
        if (info.isAuto) {
          var tx = box.querySelector(".as-auto-tx");
          if (tx) tx.innerHTML = 'Auto ★ → <b>' + esc(info.label) + '</b><small>· ' + esc(info.reason) + (info.climax ? '' : (' (' + (info.index + 1) + '/' + info.total + ')')) + '</small>';
        }
      });
    }
    var isSLtab = api.getTab() === "snakes";
    if (isSLtab && sum) sum.textContent += " · " + nameOf(SNAKE_SKINS, S.snake);
    cz.querySelectorAll("[data-g]").forEach(function (el) { el.classList.toggle("ag-off", (el.getAttribute("data-g") === "snakes") !== isSLtab); });
    var tm = cz.querySelector("[data-p='snake'][data-k='team'] .as-pal-d");
    if (tm) tm.innerHTML = pal.slice(0, 4).map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("");

    cz.querySelectorAll("[data-as='cztab']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === S.czTab); });
    cz.querySelectorAll(".as-pane").forEach(function (el) { el.classList.toggle("ag-off", el.getAttribute("data-asp") !== S.czTab); });
    var pgB = cz.querySelector("#as-pg-badge");
    if (pgB) pgB.textContent = S.perGameMode ? (isSLtab ? "Saving for Snakes & Ladders" : "Saving for Ludo") : "Applies to both games";
    var favs = Array.isArray(S.favPresets) ? S.favPresets : [];
    var favBox = cz.querySelector("#as-fav-wrap");
    if (favBox) {
      if (favs.length) {
        favBox.classList.remove("ag-off");
        favBox.innerHTML = '<div class="as-fav-hd"><span>★ Pinned Favorites (' + favs.length + '/4)</span><span>Quick tap</span></div><div class="as-fav-row">' + favs.map(function (fid) {
          var fpr = PRESETS.find(function (x) { return x.id === fid; });
          if (!fpr) return "";
          return '<button type="button" class="as-pr' + (fpr.id === ap ? " on" : "") + '" data-as="preset" data-k="' + fpr.id + '" style="background:' + fpr.grad + ';padding:8px 9px">' +
            '<span class="as-pin on" role="button" tabindex="0" data-as="favpreset" data-k="' + fpr.id + '" title="Unpin favorite">★</span>' +
            '<span class="as-pr-e" style="font-size:15px">' + fpr.emoji + '</span><span class="as-pr-n" style="font-size:11.5px">' + fpr.name + '</span></button>';
        }).join("") + '</div>';
      } else {
        favBox.classList.add("ag-off");
        favBox.innerHTML = "";
      }
    }
    cz.querySelectorAll("[data-as='preset']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === ap); });
    cz.querySelectorAll("[data-as='favpreset']").forEach(function (el) { el.classList.toggle("on", favs.indexOf(el.getAttribute("data-k")) >= 0); });
    var wmIn = cz.querySelector("#as-wm-in"); if (wmIn && document.activeElement !== wmIn) wmIn.value = S.watermark || "";
    cz.querySelectorAll("[data-as='set']").forEach(function (el) {
      el.classList.toggle("on", String(S[el.getAttribute("data-p")]) === el.getAttribute("data-k"));
    });
    cz.querySelectorAll("[data-as='tog']").forEach(function (el) {
      var on = !!S[el.getAttribute("data-p")]; el.classList.toggle("on", on); el.setAttribute("aria-checked", on ? "true" : "false");
    });
    var amNow = animModeOf();
    cz.querySelectorAll("[data-as='animmode']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === amNow); });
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
    var wNow = root.querySelector(".ag-wrap");
    var hiddenInGame = !!(wNow && wNow.classList.contains("ag-playing") && !wNow.classList.contains("ag-peek-cz"));
    if (S.open && !hiddenInGame && api.getTab() !== "quiz") startPreview(); else stopPreview();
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
    var T = 5.8, tm = t % T, pos, lift = 0, sq = 0, rot = 0, pa = 1, psc = 1, phase, e, pm;
    var B0 = cc(0, 1), B1 = cc(1, 1), T3 = cc(3, 0), T4 = cc(4, 0), T5 = cc(5, 0), T6 = cc(6, 0);
    if (tm < 0.6) { u = tm / 0.6; pm = api.pieceMotion(S.piece, u, 1, 0, false); pos = mix(B0, B1, pm.u); pos[0] += pm.jx * cw; lift = pm.arcV * cw * 0.42; rot = pm.rot; sq = pm.sq; pa = pm.a; psc = pm.sc; phase = 0; }
    else if (tm < 1.0) { pos = B1; phase = 1; }
    else if (tm < 2.0) { u = tm - 1; e = u * u * (3 - 2 * u); pos = mix(B1, T3, e); lift = cw * 0.14 + Math.abs(Math.sin(u * Math.PI * 5)) * cw * 0.08; phase = 2; }
    else if (tm < 2.6) { u = (tm - 2) / 0.6; pm = api.pieceMotion(S.piece, u, 1, 1, false); pos = mix(T3, T4, pm.u); pos[0] += pm.jx * cw; lift = pm.arcV * cw * 0.42; rot = pm.rot; sq = pm.sq; pa = pm.a; psc = pm.sc; phase = 3; }
    else if (tm < 3.2) { u = (tm - 2.6) / 0.6; pm = api.pieceMotion(S.piece, u, 1, 2, false); pos = mix(T4, T5, pm.u); pos[0] += pm.jx * cw; lift = pm.arcV * cw * 0.42; rot = pm.rot; sq = pm.sq; pa = pm.a; psc = pm.sc; phase = 4; }
    else if (tm < 3.8) { u = (tm - 3.2) / 0.6; pm = api.pieceMotion(S.piece, u, 1, 3, false); pos = mix(T5, T6, pm.u); pos[0] += pm.jx * cw; lift = pm.arcV * cw * 0.42; rot = pm.rot; sq = pm.sq; pa = pm.a; psc = pm.sc; phase = 5; }
    else if (tm < 4.2) { pos = T6; sq = Math.sin((tm - 3.8) / 0.4 * Math.PI) * 0.12; phase = 6; }
    else if (tm < 5.2) { u = tm - 4.2; e = u * u * (3 - 2 * u); pos = snPt(e); sq = 0.1 * Math.sin(u * Math.PI); rot = Math.sin(u * Math.PI * 4) * 0.28; phase = 7; }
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
    drawToken(c, pos[0], pos[1] - cw * 0.08, cw * 0.42 * psc, pal[0], S.piece, S.style, lift, (rot || sq || pa < 1) ? { rot: rot, sq: sq, a: pa } : null);
  }

  /* ---------- Live Animated Studio Preview ---------- */
  function stopPreview() { if (pvRaf) { window.cancelAnimationFrame(pvRaf); pvRaf = 0; } }
  function startPreview() { if (!pvRaf && root) { pvT0 = performance.now(); pvRaf = window.requestAnimationFrame(drawPreview); } }
  function drawPreview(now) {
    pvRaf = 0;
    if (!root || !S.open || document.hidden || api.getTab() === "quiz") return;
    var vq0 = document.getElementById("view-quiz");
    if (vq0 && vq0.classList.contains("hidden")) return;
    var w0 = root.querySelector(".ag-wrap");
    if (w0 && w0.classList.contains("ag-playing") && !w0.classList.contains("ag-peek-cz")) return;
    var cv = root.querySelector("#as-live-cv"); if (!cv) return;
    var pvr = cv.getBoundingClientRect();
    if (pvr.bottom < 0 || pvr.top > (window.innerHeight || 800)) { pvRaf = window.requestAnimationFrame(drawPreview); return; }   /* scrolled out of view: skip the paint so scrolling stays smooth */
    var w = Math.floor(cv.clientWidth), h = Math.floor(cv.clientHeight);
    if (w < 40 || h < 40) { pvRaf = window.requestAnimationFrame(drawPreview); return; }
    var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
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
    var pmL = api.pieceMotion(S.piece, frac, 1, segI, false);
    var hopX = ox + (0.5 + segI + pmL.u) * cw + pmL.jx * cw, hopY = oy + 0.5 * cw, lift = pmL.arcV * (cw * 0.42);
    if (segI !== pvLastHop && S.trail !== "none") {
      pvLastHop = segI;
      for (i = 0; i < 6; i++) {
        var ang = Math.random() * TAU, sp = 0.6 + Math.random() * 1.4;
        var fxC = pmL.fx && pmL.fx.cols;
        var sc = fxC ? fxC[i % fxC.length] : (PV_TC[S.trail] ? PV_TC[S.trail][i % PV_TC[S.trail].length] : S.trail === "fire" ? (i % 2 ? "#f97316" : "#fde047") : S.trail === "rainbow" ? pal[i % 4] : S.trail === "star" ? "#fde047" : pal[0]);
        pvSparks.push({ x: ox + (0.5 + segI) * cw, y: hopY, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1, col: sc });
      }
    }
    if (S.trail !== "none" && Math.random() < 0.55) {
      var fxC2 = pmL.fx && pmL.fx.cols;
      var tc = fxC2 && Math.random() < 0.5 ? fxC2[Math.floor(Math.random() * fxC2.length)] : (PV_TC[S.trail] ? PV_TC[S.trail][Math.floor(Math.random() * PV_TC[S.trail].length)] : S.trail === "fire" ? "#fb923c" : S.trail === "rainbow" ? "hsl(" + Math.round((t * 220) % 360) + ",95%,62%)" : S.trail === "star" ? "#fde047" : pal[0]);
      pvSparks.push({ x: hopX, y: hopY - lift * 0.5, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, life: 0.75, col: tc });
    }
    for (i = pvSparks.length - 1; i >= 0; i--) {
      var spk = pvSparks[i]; spk.x += spk.vx; spk.y += spk.vy; spk.life -= 0.045;
      if (spk.life <= 0) { pvSparks.splice(i, 1); continue; }
      c.save(); c.globalAlpha = Math.max(0, spk.life); c.fillStyle = spk.col;
      c.beginPath(); c.arc(spk.x, spk.y, 2.5 * spk.life + 0.8, 0, TAU); c.fill(); c.restore();
    }
    drawToken(c, hopX, hopY - cw * 0.08, cw * 0.42 * pmL.sc, pal[0], S.piece, S.style, lift, (pmL.rot || pmL.sq || pmL.a < 1) ? { rot: pmL.rot, sq: pmL.sq, a: pmL.a } : null);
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
        /* Fullscreen button already lives in the bottom .lx-util quick-tools bar */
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
        /* Fullscreen button already lives in the bottom .lx-util quick-tools bar */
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
    var svg = on
      ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>'
      : '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
    Array.prototype.forEach.call(root.querySelectorAll("[data-as='fs']"), function (b) {
      b.classList.toggle("on", on);
      b.innerHTML = svg;
      b.title = on ? "Exit full screen" : "Full screen";
      b.setAttribute("aria-label", b.title);
    });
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
      if (t.id === "as-pr-q") {
        var qStr = String(t.value || "").trim().toLowerCase();
        var actCatEl = root.querySelector("[data-as='pcat'].on"), actCat = (actCatEl && actCatEl.getAttribute("data-k")) || "all";
        root.querySelectorAll(".as-presets .as-pr").forEach(function (el) {
          var txt = (el.textContent || "").toLowerCase() + " " + (el.getAttribute("data-cat") || "");
          var catOk = qStr ? true : (actCat === "all" || (actCat === "new" ? el.getAttribute("data-new") === "1" : el.getAttribute("data-cat") === actCat));
          el.classList.toggle("ag-off", !(catOk && (!qStr || txt.indexOf(qStr) >= 0)));
        });
        return;
      }
      if (t.id === "as-wm-in") {
        S.watermark = String(t.value || "").toUpperCase().replace(/[^A-Z0-9 _-]/g, "").slice(0, 6);
        commit("watermark");
        return;
      }
      if (t.id !== "ag-mus") return;
      S.music = Math.max(0, Math.min(100, Math.round(+t.value) || 0));
      api.setMusic(S.music);
      var n = root.querySelector("#ag-mus-n"); if (n) n.textContent = S.music ? S.music + "%" : "Off";
    });
    root.addEventListener("change", function (e) { if (e.target && e.target.id === "ag-mus") { saveStudio(); if (S.music > 0) api.previewTrack(); } });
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
        var pq = root.querySelector("#as-pr-q"); if (pq) pq.value = "";
        root.querySelectorAll("[data-as='pcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === k); });
        root.querySelectorAll(".as-presets .as-pr").forEach(function (el) {
          var show = k === "all" || (k === "new" ? el.getAttribute("data-new") === "1" : el.getAttribute("data-cat") === k);
          el.classList.toggle("ag-off", !show);
        });
        api.playSfx("tab");
      } else if (a === "muspreview") {
        api.previewTrack(); buzz(10);
      } else if (a === "autonext") {
        if (api.nextAutoTrack) api.nextAutoTrack();
        syncStudio(); buzz(10);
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
      } else if (a === "favpreset") {
        e.stopPropagation();
        if (!Array.isArray(S.favPresets)) S.favPresets = [];
        var fi = S.favPresets.indexOf(k);
        if (fi >= 0) S.favPresets.splice(fi, 1);
        else {
          S.favPresets.unshift(k);
          if (S.favPresets.length > 4) S.favPresets.length = 4;
        }
        saveStudio(); syncStudio(); api.playSfx("click"); buzz(10);
      } else if (a === "wmclear") {
        S.watermark = "";
        var wmi = root.querySelector("#as-wm-in"); if (wmi) wmi.value = "";
        commit("watermark"); api.playSfx("click"); buzz(10);
      } else if (a === "calm_all") {
        var cm = ANIM_MODES.calm;
        for (var ck in cm) S[ck] = cm[ck];
        commit("all"); api.playSfx("click"); buzz(10);
      } else if (a === "sfxpreview") {
        api.previewSoundboard(k || api.getTab()); buzz(12);
      } else if (a === "stereotest") {
        api.previewStereoTest(); buzz(12);
      } else if (a === "preset") {
        for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === k) {
          var st = PRESETS[i].set, pk; for (pk in st) S[pk] = st[pk];
          if ("sfx" in st) { S.sfxL = "auto"; S.sfxS = "auto"; }   /* a preset sound pack applies to both games again */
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
        if (p === "perGameMode" && v) { snapPerGame(api.getTab()); }
        commit(p); api.playSfx("click"); buzz(10);
        if (p === "trackL" || p === "trackS") api.previewTrack(true);
        else if (p === "ladderSfx" || p === "snakeSfx") setTimeout(function () { api.previewSfx(p); }, 140);
        else if (p === "sfxL" || p === "sfxS") setTimeout(function () { api.playSfx("home"); }, 140);
        else if (p === "stereo") setTimeout(function () { api.previewStereoTest(); }, 110);
      } else if (a === "tog") {
        var tp = b.getAttribute("data-p");
        if (tp === "uiAnim" || tp === "cinematicFx" || tp === "boardShake" || tp === "crowdAudio" || tp === "showFps" || tp === "eco" || tp === "powerCards") { S[tp] = !S[tp]; commit(tp); api.playSfx("click"); buzz(10); }
      } else if (a === "animmode") {
        var am = ANIM_MODES[k];
        if (am) { for (var ak in am) S[ak] = am[ak]; commit("all"); api.playSfx("home"); buzz(14); }
      } else if (a === "snd") {
        S.mute = b.getAttribute("data-m") === "1"; commit("mute"); api.playSfx("click");
      } else if (a === "lb") {
        api.showLeaderboard(api.getTab());
      } else if (a === "history") {
        api.showHistory(api.getTab());
      } else if (a === "reset") {
        var o = S.open, ct = S.czTab; for (var dk in DEFAULTS) S[dk] = Array.isArray(DEFAULTS[dk]) ? DEFAULTS[dk].slice() : (DEFAULTS[dk] && typeof DEFAULTS[dk] === "object" ? Object.assign({}, DEFAULTS[dk]) : DEFAULTS[dk]); S.open = o; S.czTab = ct;
        commit("all"); api.playSfx("click");
      }
    });

    origSubscribe(function (prefs, key) {
      if (key === "speed" && prefs && !(api.isShowcaseFast && api.isShowcaseFast()) && (prefs.speed === 1 || prefs.speed === 1.5 || prefs.speed === 2) && S.speed !== prefs.speed) {
        S.speed = prefs.speed; saveStudio(); applyRootAttrs(); syncStudio();
      } else if (key === "mute" && prefs && typeof prefs.mute === "boolean" && S.mute !== prefs.mute) {
        S.mute = prefs.mute; saveStudio(); syncStudio();
      } else if (key === "tab") {
        if (loadPerGame(api.getTab())) {
          commit("perGameTab");
        } else {
          ensureBoardArt(S.board);
          applyRootAttrs(); syncStudio(); drawThumbs();
        }
      } else if (key === "theme") {
        ensureBoardArt(S.board);
        applyRootAttrs(); syncStudio(); drawThumbs();
      } else if (key === "music") {
        syncStudio();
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

  window.ArenaStudio = { version: "5.11.22", fullscreen: toggleFs, exitFs: exitFs, toggle: toggleInGameStudio, getBoard: getBoard, getPalette: getPalette, applyAttrs: applyRootAttrs };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountStudio); else mountStudio();
})();

/* ================= ARENA STUDIO SCROLL & LAYOUT FIX v1 =================
 * - panel height follows the real space between the app header and bottom nav
 * - on short / landscape phones only the tab rail is pinned (preview scrolls away)
 * - in-game sheet: real scroll area, side sheet in landscape, tap outside to close
 * - opening the panel scrolls it into view; switching tabs resets scroll + centres the tab */
(function () {
  "use strict";
  if (window.__arenaStudioFix) return; window.__arenaStudioFix = 1;
  var root = null;
  var css = [
    "html #quiz-arena-root .ag-wrap:not(.ag-playing) .ag-cz.open .ag-cz-in{max-height:clamp(260px,calc(100vh - var(--as-top,0px) - var(--as-bot,0px) - 96px),680px);max-height:clamp(260px,calc(100dvh - var(--as-top,0px) - var(--as-bot,0px) - 96px),680px);overflow-y:auto!important;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;visibility:visible!important}",
    "html #quiz-arena-root .ag-wrap:not(.ag-playing) .ag-cz:not(.open) .ag-cz-in{overflow:hidden!important}",
    "@media (max-height:720px){",
    "  html #quiz-arena-root .ag-cz-pad .as-tabs{position:sticky;top:0;z-index:5;margin:0 0 8px;background:#1c1a3d;box-shadow:0 8px 10px -8px rgba(0,0,0,.55)}",
    "  html.bright-mode #quiz-arena-root .ag-cz-pad .as-tabs{background:#e2e8f0}",
    "}",
    "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz{background:linear-gradient(180deg,#1e1b4b,#0f172a)!important;color:#f8fafc;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}",
    "html.bright-mode.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz{background:linear-gradient(180deg,#ffffff,#f1f5f9)!important;color:#0f172a}",
    "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz #ag-cz-h{position:sticky;top:0;z-index:8;background:#171433!important;border-bottom:1px solid rgba(148,163,184,.25)}",
    "html.bright-mode.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz #ag-cz-h{background:#f8fafc!important;border-bottom:1px solid rgba(148,163,184,.35)}",
    "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz .ag-cz-pad .as-tabs{top:var(--as-hdr-h,60px);z-index:7}",
    "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz .ag-cz-in{overflow:visible;visibility:visible!important}",
    "@media (orientation:landscape) and (max-height:520px){html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz{left:auto;right:8px;width:min(430px,62vw);max-height:88vh;max-height:88dvh}}"
  ].join("\n");
  var st = document.createElement("style"); st.id = "as-fix-style"; st.textContent = css; document.head.appendChild(st);

  function getRoot() { if (!root || !root.isConnected) root = document.getElementById("quiz-arena-root"); return root; }
  function $(s) { var r = getRoot(); return r ? r.querySelector(s) : null; }
  function setVars(t, b) { var r = getRoot(); if (r) { r.style.setProperty("--as-top", t + "px"); r.style.setProperty("--as-bot", b + "px"); } }
  var raf = 0;
  function bars() {
    raf = 0;
    try {
      var czH = $("#ag-cz-h");
      if (czH && czH.offsetHeight > 20) { var rH = getRoot(); if (rH) rH.style.setProperty("--as-hdr-h", czH.offsetHeight + "px"); }
      if (document.documentElement.classList.contains("ag-game-on")) { setVars(0, 0); return; }
      var vh = window.innerHeight || 800, top = 0, bot = 0;
      var t = document.getElementById("top-sticky"), b = document.getElementById("bottom-tab-bar");
      if (t) { var r = t.getBoundingClientRect(); if (r.height > 0) top = Math.max(0, Math.min(r.bottom, vh * 0.4)); }
      if (b) { var r2 = b.getBoundingClientRect(); if (r2.height > 0) bot = Math.max(0, Math.min(vh - r2.top, vh * 0.25)); }
      setVars(Math.round(top), Math.round(bot));
    } catch (e) { }
  }
  function queueBars() { if (!raf) raf = window.requestAnimationFrame(bars); }
  ["resize", "orientationchange", "scroll"].forEach(function (ev) { window.addEventListener(ev, queueBars, { passive: true }); });
  bars();

  /* open: bring the panel under the app header so it fits */
  document.addEventListener("click", function (e) {
    var r0 = getRoot(); if (!r0 || !e.target || !r0.contains(e.target)) return;
    if (!(e.target.closest && e.target.closest("#ag-cz-h"))) return;
    setTimeout(function () {
      var cz = $("#ag-cz"), w = $(".ag-wrap");
      if (!cz || !cz.classList.contains("open") || (w && w.classList.contains("ag-playing"))) return;
      bars();
      var r1 = getRoot(), top = r1 ? (parseFloat(r1.style.getPropertyValue("--as-top")) || 0) : 0, r = cz.getBoundingClientRect();
      if (r.top < top + 4 || r.top > (window.innerHeight || 800) * 0.45) window.scrollBy({ top: r.top - top - 8, behavior: "smooth" });
    }, 80);
  });

  /* tab switch: content back to top, selected tab centred in the rail */
  document.addEventListener("click", function (e) {
    var r0 = getRoot(); if (!r0 || !e.target || !r0.contains(e.target)) return;
    var b = e.target.closest && e.target.closest("[data-as='cztab']"); if (!b) return;
    setTimeout(function () {
      var cz = $("#ag-cz"); if (!cz) return;
      var inner = cz.querySelector(".ag-cz-in");
      [inner, cz].forEach(function (el) { if (el && el.scrollHeight > el.clientHeight) el.scrollTop = 0; });
      var rail = b.parentNode;
      if (rail && rail.scrollWidth > rail.clientWidth) {
        var br = b.getBoundingClientRect(), rr = rail.getBoundingClientRect();
        rail.scrollLeft += (br.left + br.width / 2) - (rr.left + rr.width / 2);
      }
    }, 0);
  });

  /* in-game sheet: first tap outside closes it (and does not hit the game underneath) */
  document.addEventListener("click", function (e) {
    var w = $(".ag-wrap");
    if (!w || !w.classList.contains("ag-playing") || !w.classList.contains("ag-peek-cz")) return;
    var r0 = getRoot(); var t = e.target; if (!r0 || !t || !t.closest || !r0.contains(t)) return;
    if (t.closest("#ag-cz,.lx-top,.as-fsbtn,.as-midbtn,[data-as='mid'],[data-sl='studio'],[data-ld='studio']")) return;
    e.preventDefault(); e.stopPropagation();
    try { window.ArenaStudio && window.ArenaStudio.toggle(); } catch (err) { }
  }, true);
})();
