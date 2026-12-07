/*! ITI CONNECT — Arena Games v5.12.14 (Camera Polish + Monster Snakes + Sound & UI)
 *  Load AFTER ./quiz_arena.js. Wraps #quiz-arena-root with a top switcher:
 *    Quiz & Clash (quiz_arena.js, untouched) | Ludo | Snakes & Ladders
 */
/* one-time: move users still on the old default "Lofi" to the new per-game music, and reset heavy monster/wild snakes to clean default */
try { if (!localStorage.getItem("iti_music_mig1")) { ["iti_ag_prefs_v2", "iti_as_studio_v1"].forEach(function (k) { var j = JSON.parse(localStorage.getItem(k) || "null"); if (j && j.track === "chill") { j.track = "auto"; localStorage.setItem(k, JSON.stringify(j)); } }); localStorage.setItem("iti_music_mig1", "1"); } } catch (e) { }
try { if (!localStorage.getItem("iti_voice_mig4")) { ["iti_ag_prefs_v2", "iti_as_studio_v1"].forEach(function (k) { var j = JSON.parse(localStorage.getItem(k) || "null"); if (j && typeof j === "object") { j.voice = "off"; j.voiceTts = false; j.hpow = "soft"; j.cam = "off"; localStorage.setItem(k, JSON.stringify(j)); } }); localStorage.setItem("iti_voice_mig1", "1"); localStorage.setItem("iti_voice_mig2", "1"); localStorage.setItem("iti_voice_mig3", "1"); localStorage.setItem("iti_voice_mig4", "1"); } } catch (e) { }
try { if (!localStorage.getItem("iti_snakes_danger_v1")) { ["iti_ag_prefs_v2", "iti_as_studio_v1"].forEach(function (k) { var j = JSON.parse(localStorage.getItem(k) || "null"); if (j && typeof j === "object") { j.wildSnakes = true; j.monsterSnakes = true; localStorage.setItem(k, JSON.stringify(j)); } }); localStorage.setItem("iti_snakes_danger_v1", "1"); } } catch (e) { }
try { if (!localStorage.getItem("iti_atmos_mig1")) { ["iti_ag_prefs_v2", "iti_as_studio_v1"].forEach(function (k) { var j = JSON.parse(localStorage.getItem(k) || "null"); if (j && typeof j === "object" && (!j.stereo || j.stereo === "wide")) { j.stereo = "atmos"; localStorage.setItem(k, JSON.stringify(j)); } }); localStorage.setItem("iti_atmos_mig1", "1"); } } catch (e) { }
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
    ["royalsymphony", "👑 Royal Symphony"], ["midnightlofi", "🎧 Midnight Lo-Fi 3D"], ["bollywoodglow", "✨ Desi Royal 3D"], ["cyberdream", "🚀 Cyber Dream 8D"], ["celestialharp", "🌙 Celestial 8D"], ["tropicalhouse", "🏖️ Sunset House 3D"],
    ["oceanwaves", "🌊 Ocean Breeze"], ["bansuri", "🪈 Bamboo Flute"], ["neonpulse", "🌃 Neon Pulse"], ["campfire", "🔥 Campfire"], ["stargaze", "🌠 Stargaze 8D"], ["bhangra", "🥁 Royal Dhol"],
    ["velvet", "✨ Velvet Keys"], ["kalimba", "🪵 Kalimba"], ["sakura", "🌸 Sakura Harp"], ["sunset", "🌅 Sunset"], ["aurora", "🌌 Aurora"], ["rainy", "🌧️ Rainy Café"], ["sitarglow", "🪕 Sitar Glow"], ["marimba", "🌴 Coral Marimba"],
    ["palace", "🏰 Palace"], ["festival", "🎉 Festival"], ["mehfil", "🪘 Mehfil"], ["carnival", "🎪 Carnival"], ["baroque", "🎼 Baroque"], ["bazaar", "🛍️ Bazaar"], ["holi", "🎨 Holi"],
    ["jungle", "🌴 Jungle"], ["serpent", "🐍 Serpent"], ["cobra", "🪈 Charmer"], ["swamp", "🐸 Swamp"], ["temple", "🛕 Temple"], ["stealth", "🌙 Night Hunt"], ["monsoon", "🌧️ Monsoon"],
    ["chill", "☕ Lofi"], ["epic", "⚔️ Epic"], ["arcade", "🕹️ Arcade"], ["zen", "🧘 Zen"], ["space", "🚀 Space"], ["synthwave", "🌆 Synthwave"], ["jazz", "🎷 Jazz"], ["musicbox", "🎁 Music Box"], ["tropical", "🥥 Tropical"], ["folk", "🎸 Folk"]
  ];
  var MUS_NEW_IDS = ["royalsymphony", "midnightlofi", "bollywoodglow", "cyberdream", "celestialharp", "tropicalhouse", "oceanwaves", "bansuri", "neonpulse", "campfire", "stargaze", "bhangra", "velvet", "kalimba", "sakura", "sunset", "aurora", "rainy", "sitarglow", "marimba"];
  var MUS_SHARED_IDS = ["chill", "epic", "arcade", "zen", "space", "synthwave", "jazz", "musicbox", "tropical", "folk"];
  var MUS_LUDO_IDS = ["royalsymphony", "midnightlofi", "bollywoodglow", "cyberdream", "celestialharp", "tropicalhouse", "oceanwaves", "bansuri", "bhangra", "neonpulse", "campfire", "stargaze", "velvet", "kalimba", "sitarglow", "sakura", "sunset", "rainy", "aurora", "marimba", "palace", "festival", "mehfil", "carnival", "baroque", "bazaar", "holi"].concat(MUS_SHARED_IDS);
  var MUS_SNAKE_IDS = ["royalsymphony", "midnightlofi", "bollywoodglow", "cyberdream", "celestialharp", "tropicalhouse", "oceanwaves", "bansuri", "stargaze", "neonpulse", "campfire", "bhangra", "kalimba", "marimba", "sakura", "aurora", "rainy", "velvet", "sunset", "sitarglow", "jungle", "serpent", "cobra", "swamp", "temple", "stealth", "monsoon"].concat(MUS_SHARED_IDS);
  function pairsOf(list, ids, withAuto) { var o = withAuto ? [list[0]] : []; ids.forEach(function (id) { for (var i = 0; i < list.length; i++) if (list[i][0] === id) o.push(list[i]); }); return o; }
  var VOICE_PACKS = [
    ["auto", "✨ Auto ★ (Board)"],
    ["off", "🔇 Off"],
    ["royal", "👑 Royal Palace"],
    ["desi", "🏏 Desi Festive"],
    ["bengali", "🐯 Bengali Adda"],
    ["pirate", "🏴‍☠️ Pirate Ocean"],
    ["egypt", "🏺 Pharaoh Mystic"],
    ["cyber", "🤖 Cyber Sci-Fi"],
    ["arcade", "✨ Pop Arcade"]
  ];
  var SND = {
    tracks: MUS_TRACKS, tracksLudo: pairsOf(MUS_TRACKS, MUS_LUDO_IDS, true), tracksSnakes: pairsOf(MUS_TRACKS, MUS_SNAKE_IDS, true),
    sfx: SFX_PACKS, sfxLudo: pairsOf(SFX_PACKS, SFX_LUDO_IDS), sfxSnakes: pairsOf(SFX_PACKS, SFX_SNAKE_IDS),
    ladder: LADDER_SFX, snake: SNAKE_SFX, voices: VOICE_PACKS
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
    speed: 1, mute: false, volume: 90, music: 0, dpos: "split", cam: "off", camPow: "normal", biteStyle: "classic", eco: false,
    powerCards: true, cinematicFx: true, boardShake: true, crowdAudio: true, showFps: false, wildSnakes: true, monsterSnakes: true, audioDyn: true, stereo: "atmos", autoRotate: true, wakeLock: true, backGuard: true,
    diceThrow: "classic", density: "cozy", watermark: "", callouts: "minimal", turnSec: 18,
    sfx: "arcade", voice: "off", voiceTts: false, track: "auto", trackL: "auto", trackS: "auto", sfxL: "auto", sfxS: "auto", ladderSfx: "classic", snakeSfx: "classic", hpow: "soft", haptic: true, autoMove: true, autoMode: "smart", hints: true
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
  var hintPillT = 0;
  function showHintPill(msg, ms) {
    if (!msg) return;
    try {
      var el = document.getElementById("ag-hint-pill");
      if (!el) {
        el = document.createElement("div");
        el.id = "ag-hint-pill";
        el.className = "ag-hpill";
        el.setAttribute("role", "status");
        el.setAttribute("aria-live", "polite");
        document.body.appendChild(el);
      }
      el.textContent = msg;
      el.classList.remove("show"); void el.offsetWidth;
      el.classList.add("show");
      clearTimeout(hintPillT);
      hintPillT = setTimeout(function () { if (el) el.classList.remove("show"); }, ms || 2100);
    } catch (e) { }
  }
  function extractRoomCode(raw) {
    var s = String(raw || "").trim();
    if (!s) return "";
    var mUrl = /[?&]battle=(\d{4})\b/i.exec(s);
    if (mUrl) return mUrl[1];
    var mCode = /(?:code|room|#)\s*[:#-]?\s*(\d{4})\b/i.exec(s);
    if (mCode) return mCode[1];
    var mWord = /\b(\d{4})\b/.exec(s);
    if (mWord) return mWord[1];
    return s.replace(/\D/g, "").slice(0, 4);
  }
  function armQuitBtn(btn, isOnline) {
    if (!btn) return true;
    var now = Date.now();
    if (btn._qArm && now - btn._qArm < 2800) {
      clearTimeout(btn._qT); btn._qArm = 0;
      return true;
    }
    btn._qArm = now;
    btn.classList.add("lx-quit-arm");
    btn.innerHTML = '<span>✕ ' + (isOnline ? 'Forfeit?' : 'Quit?') + '</span>';
    playSfx("tap"); vibrate("tap");
    clearTimeout(btn._qT);
    btn._qT = setTimeout(function () {
      if (!btn || !btn.isConnected) return;
      btn._qArm = 0;
      btn.classList.remove("lx-quit-arm");
      btn.innerHTML = ico("x");
      icons();
    }, 2800);
    return false;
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
    var zmP = document.getElementById("as-pv-zoom");
    if (zmP) {
      if (window.ArenaStudio && window.ArenaStudio.closeZoom) window.ArenaStudio.closeZoom();
      else zmP.remove();
      try { history.pushState({ agGuard: 1 }, ""); } catch (e) { }
      playSfx("click");
      return;
    }
    var mdP = document.getElementById("ag-card-drawer") || document.getElementById("ag-qchat-drawer") || document.getElementById("ag-badge-modal") || document.getElementById("ag-rules-modal") || document.getElementById("ag-hist-modal") || document.getElementById("ag-lb-modal");
    if (mdP) {
      var isCardDrwP = mdP.id === "ag-card-drawer";
      var wasModP = (isCardDrwP || mdP.id === "ag-rules-modal" || mdP.id === "ag-badge-modal");
      if (isCardDrwP) closeCardDrawer(true);
      else { mdP.remove(); if (wasModP) emit("modal"); playSfx("click"); }
      try { history.pushState({ agGuard: 1 }, ""); } catch (e) { }
      return;
    }
    if (root && root.querySelector(".ag-wrap.ag-playing.ag-peek-cz") && window.ArenaStudio && window.ArenaStudio.toggle) {
      window.ArenaStudio.toggle();
      try { history.pushState({ agGuard: 1 }, ""); } catch (e) { }
      return;
    }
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
    if (!localOnly && m === "pilot") return { cls: "mode-pilot", html: '<i class="lx-pdot"></i>Pilot', tip: "Pilot Copilot: auto-rolls & plays smart moves (tap Pilot pill or I'm Back to stop)" };
    if (m === "smart") return { cls: "mode-smart", html: '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" style="display:block;flex:none"><path fill="currentColor" d="M9.4 1.2L3.1 9.1h4.2L6.4 14.8l6.5-8H8.6l.8-5.6z"/></svg>Auto', tip: localOnly ? "Smart Auto: auto-moves forced choices (tap each player's 🤖 button for Pilot)" : ("Smart Auto: auto-moves forced choices" + (normTurnSec(P.turnSec) > 0 ? (" & " + normTurnSec(P.turnSec) + "s turn timer") : "")) };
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
    [["gold", "pc_gold"], ["shield", "pc_shield"], ["nudge", "pc_nudge"], ["flute", "pc_flute"], ["trap", "pc_trap"], ["freeze", "pc_freeze"], ["sprint", "pc_sprint"]].forEach(function (pair) {
      try { var im = new Image(); im.src = "assets/" + pair[1] + ".png"; PC_IMG[pair[0]] = im; } catch (e) { }
    });
  })();
  /* new power card earned -> that card flies into the tray (CSS .lx-cget), surviving immediate turn-end HUD redraws */
  function cardGainFx(ft, c) {
    if (!ft) return;
    c = c || {};
    var prev = ft._cn, now = { gold: c.gold | 0, shield: c.shield | 0, nudge: c.nudge | 0, flute: c.flute | 0, trap: c.trap | 0, freeze: c.freeze | 0, sprint: c.sprint | 0 }, tNow = Date.now();
    ft._cn = now;
    if (!prev) return;
    var pSum = (prev.gold | 0) + (prev.shield | 0) + (prev.nudge | 0) + (prev.flute | 0) + (prev.trap | 0) + (prev.freeze | 0) + (prev.sprint | 0);
    var nSum = now.gold + now.shield + now.nudge + now.flute + now.trap + now.freeze + now.sprint;
    if (nSum > pSum) {
      var db = ft.querySelector(".lx-drw-btn");
      if (db) {
        db.classList.remove("lx-drw-pop"); void db.offsetWidth; db.classList.add("lx-drw-pop");
        clearTimeout(db._dpt);
        db._dpt = setTimeout(function () { if (db) db.classList.remove("lx-drw-pop"); }, 700);
      }
    }
    ft._cg = ft._cg || {};
    ["gold", "shield", "nudge", "flute", "trap", "freeze", "sprint"].forEach(function (k) {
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
    var col = k === "gold" ? "#fbbf24" : (k === "nudge" ? "#c084fc" : (k === "flute" ? "#10b981" : (k === "trap" ? "#d97706" : (k === "freeze" ? "#06b6d4" : (k === "sprint" ? "#f97316" : "#38bdf8")))));
    var txtCol = k === "gold" ? "#fef08a" : (k === "nudge" ? "#f5d0fe" : (k === "flute" ? "#a7f3d0" : (k === "trap" ? "#fde68a" : (k === "freeze" ? "#cffafe" : (k === "sprint" ? "#fef08a" : "#e0f2fe")))));
    var title = k === "gold" ? "LUCKY 6" : (k === "nudge" ? "±1 NUDGE" : (k === "flute" ? "FLUTE" : (k === "trap" ? "MUD TRAP" : (k === "freeze" ? "FREEZE" : (k === "sprint" ? "2× SPRINT" : "SHIELD")))));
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
        c.fillText(k === "flute" ? "🪈" : (k === "trap" ? "🟤" : (k === "freeze" ? "❄️" : (k === "sprint" ? "⚡" : "🎴"))), x + w * 0.5, y + h * 0.44);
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
    var tyC = (k === "freeze" || k === "sprint") ? 0.802 : 0.832;
    c.fillStyle = "rgba(0,0,0,0.72)";
    c.fillText(title, x + w * 0.5, y + h * (tyC + 0.006) + 0.8, w * 0.72);
    c.fillStyle = txtCol;
    c.fillText(title, x + w * 0.5, y + h * tyC, w * 0.72);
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
    var col = k === "gold" ? "#fbbf24" : (k === "nudge" ? "#c084fc" : (k === "flute" ? "#10b981" : (k === "trap" ? "#d97706" : (k === "freeze" ? "#22d3ee" : (k === "sprint" ? "#f97316" : "#38bdf8")))));
    var hi  = k === "gold" ? "#fef08a" : (k === "nudge" ? "#f5d0fe" : (k === "flute" ? "#a7f3d0" : (k === "trap" ? "#fde68a" : (k === "freeze" ? "#cffafe" : (k === "sprint" ? "#fef08a" : "#e0f2fe")))));
    var dk  = k === "gold" ? "#451a03" : (k === "nudge" ? "#2e1065" : (k === "flute" ? "#064e3b" : (k === "trap" ? "#451a03" : (k === "freeze" ? "#083344" : (k === "sprint" ? "#431407" : "#082f49")))));
    var rgb = k === "gold" ? "251,191,36" : (k === "nudge" ? "192,132,252" : (k === "flute" ? "16,185,129" : (k === "trap" ? "217,119,6" : (k === "freeze" ? "34,211,238" : (k === "sprint" ? "249,115,22" : "56,189,248")))));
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
      } else if (k === "freeze") {
        /* Crystalline 6-spoke frost star + ice ring */
        c.save(); c.translate(cx, cy); c.rotate(bu * 0.55); c.globalAlpha = ba * (lite ? 0.68 : 0.9);
        c.strokeStyle = "#a5f3fc"; c.shadowColor = "#06b6d4"; c.shadowBlur = base * 0.05;
        c.lineCap = "round"; c.lineWidth = Math.max(2.2, base * 0.012);
        var iceR = base * (0.12 + 0.26 * easeB) * scL;
        for (i = 0; i < 6; i++) {
          var ia = i * TAU / 6;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ia) * iceR, Math.sin(ia) * iceR); c.stroke();
          var bxI = Math.cos(ia) * iceR * 0.65, byI = Math.sin(ia) * iceR * 0.65;
          c.beginPath(); c.moveTo(bxI, byI); c.lineTo(bxI + Math.cos(ia + 0.55) * iceR * 0.24, byI + Math.sin(ia + 0.55) * iceR * 0.24);
          c.moveTo(bxI, byI); c.lineTo(bxI + Math.cos(ia - 0.55) * iceR * 0.24, byI + Math.sin(ia - 0.55) * iceR * 0.24); c.stroke();
        }
        c.restore();
      } else if (k === "sprint") {
        /* Electric high-speed turbo chevron rays */
        c.save(); c.translate(cx, cy); c.rotate(bu * 1.9); c.globalAlpha = ba * (lite ? 0.68 : 0.9);
        c.strokeStyle = "#fde047"; c.shadowColor = "#f97316"; c.shadowBlur = base * 0.05;
        c.lineCap = "round"; c.lineWidth = Math.max(2.4, base * 0.013);
        var spR = base * (0.12 + 0.28 * easeB) * scL;
        for (i = 0; i < 8; i++) {
          var sa0 = i * TAU / 8;
          c.beginPath(); c.moveTo(Math.cos(sa0) * spR * 0.45, Math.sin(sa0) * spR * 0.45);
          c.lineTo(Math.cos(sa0 + 0.14) * spR, Math.sin(sa0 + 0.14) * spR); c.stroke();
        }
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
  var QCHAT_PACK_KEY = "iti_ag_qcpack_v1";
  var QCHAT_PACKS = [
    { id: "classic", label: "🌐 Classic", items: ["Nice! 👏", "Oops! 😅", "GG 🤝", "Lucky! 🍀", "Wait for it…", "Rematch? 🔄"] },
    { id: "desi",    label: "🏏 Desi",    items: ["Wah! 🔥", "Arre Yaar! 🤦", "Chhakka! 🎲", "Out Ho Gaya! 💥", "Khatam! 😂", "Jaldi Karo! ⏰"] },
    { id: "bengali", label: "🐯 বাংলা",   items: ["Darun! 🔥", "Orey Baba! 😱", "Chhokka Boss! 🎲", "Khela Hobe! ⚡", "Ki Korle! 😂", "Tarataari! ⏰"] }
  ];
  function onlineReactHTML(ns) {
    var ems = ["👏", "😂", "🔥", "😱"].map(function (em) {
      return '<button type="button" class="lx-uemo" data-' + ns + '="emo" data-k="' + em + '">' + em + '</button>';
    }).join("");
    return '<div class="lx-uemos">' + ems +
      '<button type="button" class="lx-qchat lx-qchat-open" data-' + ns + '="qchat_open" title="Quick Chat Packs">💬 Chat</button>' +
      '<button type="button" class="lx-uemo lx-bell-btn" data-' + ns + '="hurry" title="Ring Hurry Up! bell" aria-label="Hurry up bell">🔔</button></div>';
  }
  function closeQuickChatDrawer() {
    var old = document.getElementById("ag-qchat-drawer");
    if (old) old.remove();
  }
  function closeCardDrawer(withFx) {
    var old = document.getElementById("ag-card-drawer");
    if (old) {
      old.remove();
      emit("modal");
      if (withFx) { playSfx("card_close"); vibrate("card_close"); }
    }
  }
  function openCardDrawer(opts) {
    closeCardDrawer();
    if (!opts) return;
    var parent = root || document.body;
    var wrap = document.createElement("div");
    wrap.id = "ag-card-drawer";
    wrap.className = "ag-cd-bg" + (opts.flip180 ? " lx-cd-top" : "");
    wrap.style.setProperty("--fc", opts.color || "#fbbf24");
    var tot = opts.total | 0;
    wrap.innerHTML = '<div class="ag-cd-sheet" role="dialog" aria-modal="true" aria-label="Power Cards">' +
      '<div class="ag-cd-grab" aria-hidden="true"><i></i></div>' +
      '<div class="ag-cd-hd"><span class="lx-fd-dot"></span><b>' + esc(opts.name || "Player") + '&#39;s Power Cards</b>' +
      (tot > 0 ? '<span class="lx-fd-cnt">🎴 ' + tot + ' held</span>' : '') +
      '<button type="button" class="ag-rules-x" data-cd-x="1" aria-label="Close">✕</button></div>' +
      '<div class="lx-pfoot lx-drw-foot">' + (opts.cardsHTML || "") + '</div>' +
      '<div class="ag-cd-tip">' + (opts.canCast ? 'Tap a glowing card to cast · Tap any dimmed card for details' : 'Viewing hand · Cards unlock on your roll') + '</div>' +
      '</div>';
    var sheetEl = wrap.querySelector(".ag-cd-sheet"), cdSwOn = false, cdSwY0 = 0, cdSwDy = 0, cdSwT0 = 0, cdSwBlock = 0, cdSwCrossed = false;
    if (sheetEl) {
      var cdFlip = !!opts.flip180;
      sheetEl.addEventListener("touchstart", function (ev) {
        if (!ev.touches || ev.touches.length !== 1) return;
        cdSwOn = true; cdSwY0 = ev.touches[0].clientY; cdSwDy = 0; cdSwT0 = Date.now(); cdSwCrossed = false;
        sheetEl.style.transition = "none";
      }, { passive: true });
      sheetEl.addEventListener("touchmove", function (ev) {
        if (!cdSwOn || !ev.touches || ev.touches.length !== 1) return;
        var raw = ev.touches[0].clientY - cdSwY0;
        cdSwDy = Math.max(0, cdFlip ? -raw : raw);
        if (cdSwDy > 4) {
          var shift = Math.min(220, cdSwDy);
          sheetEl.style.transform = cdFlip ? ("rotate(180deg) translateY(" + shift + "px)") : ("translateY(" + shift + "px)");
          if (cdSwDy >= 52 && !cdSwCrossed) {
            cdSwCrossed = true;
            vibrate("card_detent");
            playSfx("card_detent");
          } else if (cdSwDy < 42 && cdSwCrossed) {
            cdSwCrossed = false;
          }
        }
      }, { passive: true });
      var endCdSwipe = function () {
        if (!cdSwOn) return;
        cdSwOn = false; cdSwCrossed = false;
        var dt = Math.max(1, Date.now() - cdSwT0), flick = cdSwDy > 24 && (cdSwDy / dt) > 0.35;
        if (cdSwDy > 10) cdSwBlock = Date.now() + 340;
        if (cdSwDy >= 52 || flick) {
          closeCardDrawer(true);
        } else {
          if (cdSwDy > 14) vibrate("card_snap");
          sheetEl.style.transition = "transform .18s ease";
          sheetEl.style.transform = "";
          setTimeout(function () { if (sheetEl) sheetEl.style.transition = ""; }, 200);
        }
        cdSwDy = 0;
      };
      var cancelCdSwipe = function () {
        if (!cdSwOn) return;
        cdSwOn = false; cdSwCrossed = false; cdSwDy = 0;
        sheetEl.style.transition = "transform .18s ease";
        sheetEl.style.transform = "";
        setTimeout(function () { if (sheetEl) sheetEl.style.transition = ""; }, 200);
      };
      sheetEl.addEventListener("touchend", endCdSwipe, { passive: true });
      sheetEl.addEventListener("touchcancel", cancelCdSwipe, { passive: true });
    }
    wrap.addEventListener("click", function (ev) {
      if (Date.now() < cdSwBlock) { ev.preventDefault(); ev.stopPropagation(); return; }
      if (ev.target === wrap || (ev.target.closest && ev.target.closest("[data-cd-x]"))) {
        closeCardDrawer(true); return;
      }
      var btn = ev.target.closest && ev.target.closest(".lx-pcd");
      if (!btn || !wrap.contains(btn)) return;
      var k = btn.getAttribute("data-k");
      if (btn.getAttribute("aria-disabled") === "true" || btn.classList.contains("dis")) {
        var tip = btn.getAttribute("data-tip");
        if (tip) showHintPill(tip, 2200);
        playSfx("tap"); vibrate("tap");
        return;
      }
      if (typeof opts.onUse === "function") {
        var used = opts.onUse(k, btn);
        if (used) { closeCardDrawer(); }
        else {
          var tip2 = btn.getAttribute("data-tip");
          if (tip2) showHintPill(tip2, 2200);
        }
      }
    });
    parent.appendChild(wrap);
    emit("modal");
    playSfx("card_open", 0, { count: tot });
    vibrate("card_open");
  }
  function openQuickChatDrawer(onSend, onBell) {
    closeQuickChatDrawer();
    var curPack = ls(QCHAT_PACK_KEY) || "classic";
    if (!QCHAT_PACKS.some(function (pk) { return pk.id === curPack; })) curPack = "classic";
    var wrap = document.createElement("div");
    wrap.id = "ag-qchat-drawer"; wrap.className = "ag-qc-bg";
    function paint() {
      var pk = QCHAT_PACKS.filter(function (x) { return x.id === curPack; })[0] || QCHAT_PACKS[0];
      wrap.innerHTML = '<div class="ag-qc-sheet" role="dialog" aria-modal="true" aria-label="Quick Chat">' +
        '<div class="ag-qc-hd"><b>💬 Quick Chat</b>' +
        '<button type="button" class="ag-qc-bell" data-qc-bell="1">🔔 Hurry Up!</button>' +
        '<button type="button" class="ag-rules-x" data-qc-x="1" aria-label="Close">✕</button></div>' +
        '<div class="ag-qc-tabs">' + QCHAT_PACKS.map(function (p) {
          return '<button type="button" class="ag-qc-tab' + (p.id === curPack ? " on" : "") + '" data-qc-pk="' + p.id + '">' + p.label + '</button>';
        }).join("") + '</div>' +
        '<div class="ag-qc-grid">' + pk.items.map(function (tx) {
          return '<button type="button" class="ag-qc-msg" data-qc-tx="' + esc(tx) + '">' + esc(tx) + '</button>';
        }).join("") + '</div></div>';
    }
    paint();
    wrap.addEventListener("click", function (ev) {
      if (ev.target === wrap || ev.target.closest("[data-qc-x]")) { closeQuickChatDrawer(); playSfx("click"); return; }
      var tb = ev.target.closest("[data-qc-pk]");
      if (tb) { curPack = tb.getAttribute("data-qc-pk"); lsSet(QCHAT_PACK_KEY, curPack); playSfx("tab"); paint(); return; }
      if (ev.target.closest("[data-qc-bell]")) { closeQuickChatDrawer(); if (onBell) onBell(); return; }
      var mb = ev.target.closest("[data-qc-tx]");
      if (mb) { var tx = mb.getAttribute("data-qc-tx"); closeQuickChatDrawer(); if (onSend) onSend(tx); }
    });
    document.body.appendChild(wrap);
    playSfx("tab");
  }
  function triggerHurryFx(cardEl, wellEl) {
    playSfx("bell"); vibrate("bell");
    [cardEl, wellEl].forEach(function (el) {
      if (!el) return;
      el.classList.remove("lx-hurry-ping"); void el.offsetWidth; el.classList.add("lx-hurry-ping");
      clearTimeout(el._hpT);
      el._hpT = setTimeout(function () { if (el) el.classList.remove("lx-hurry-ping"); }, 920);
    });
  }
  var RTITLE_KEY = "iti_ag_rtitle_v1";
  function normRoomTitle(s) {
    return String(s || "").replace(/[\r\n\t<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 22);
  }
  function savedRoomTitle() { return normRoomTitle(ls(RTITLE_KEY) || ""); }
  function saveRoomTitle(v) { lsSet(RTITLE_KEY, normRoomTitle(v)); }

  var BADGE_KEY = "iti_ag_badge_v1";
  function getCareerBadgesState() {
    var ld = loadJsonLS("iti_ld_life_v1") || {}, sl = loadJsonLS("iti_sl_life_v1") || {};
    var lG = ld.games | 0, lW = ld.wins | 0, lB = ld.best | 0, lC = ld.cap | 0, l6 = ld.six | 0, lH = ld.home | 0, lX = ld.xp | 0;
    var sG = sl.games | 0, sW = sl.wins | 0, sB = sl.best | 0, sL = sl.ladders | 0, sK = sl.blocked | 0, s6 = sl.six | 0, sX = sl.xp | 0;
    var rows = [
      { id: "rookie",     label: "🎲 Arena Rookie",   game: "all",    prog: 1,  target: 1,    hint: "Starter title" },
      { id: "challenger", label: "⚡ Challenger",     game: "all",    prog: 1,  target: 1,    hint: "Starter title" },
      { id: "ld_regular", label: "🎮 Ludo Regular",   game: "ludo",   prog: lG, target: 5,    hint: "Play 5 Ludo matches" },
      { id: "ld_first",   label: "🏆 First Victory",  game: "ludo",   prog: lW, target: 1,    hint: "Win 1 Ludo match" },
      { id: "ld_champ",   label: "👑 Ludo Champion",  game: "ludo",   prog: lW, target: 5,    hint: "Win 5 Ludo matches" },
      { id: "ld_streak",  label: "🔥 Hot Streak",     game: "ludo",   prog: lB, target: 3,    hint: "3-win Ludo streak" },
      { id: "ld_shooter", label: "🎯 Sharp Shooter",  game: "ludo",   prog: lC, target: 10,   hint: "10 Ludo captures" },
      { id: "ld_six",     label: "🎲 Six Machine",    game: "ludo",   prog: l6, target: 25,   hint: "Roll 25 Ludo sixes" },
      { id: "ld_home",    label: "🏠 Home Builder",   game: "ludo",   prog: lH, target: 20,   hint: "Bring 20 pieces home" },
      { id: "ld_gm",      label: "💎 Grandmaster",    game: "ludo",   prog: lX, target: 1500, hint: "Reach 1500 Ludo XP" },
      { id: "sl_regular", label: "🎮 Summit Regular", game: "snakes", prog: sG, target: 5,    hint: "Play 5 S&L matches" },
      { id: "sl_first",   label: "🏆 First Summit",   game: "snakes", prog: sW, target: 1,    hint: "Win 1 S&L match" },
      { id: "sl_king",    label: "👑 Summit King",    game: "snakes", prog: sW, target: 5,    hint: "Win 5 S&L matches" },
      { id: "sl_streak",  label: "🔥 Climb Streak",   game: "snakes", prog: sB, target: 3,    hint: "3-win S&L streak" },
      { id: "sl_ladder",  label: "🪜 Ladder Master",  game: "snakes", prog: sL, target: 15,   hint: "Climb 15 ladders" },
      { id: "sl_tamer",   label: "🛡️ Snake Tamer",    game: "snakes", prog: sK, target: 5,    hint: "Block 5 snakes" },
      { id: "sl_six",     label: "🎲 Lucky Six",      game: "snakes", prog: s6, target: 20,   hint: "Roll 20 S&L sixes" },
      { id: "sl_apex",    label: "⚡ Apex Legend",    game: "snakes", prog: sX, target: 1375, hint: "Reach 1375 S&L XP" }
    ];
    return rows.map(function (r) {
      r.unlocked = r.prog >= r.target;
      return r;
    });
  }
  function getEquippedBadge() { return (ls(BADGE_KEY) || "").trim(); }
  function setEquippedBadge(id) { lsSet(BADGE_KEY, String(id || "").trim().slice(0, 20)); emit("badge"); }
  function badgeLabelOf(idOrLbl) {
    var v = String(idOrLbl || "").trim();
    if (!v) return "";
    var list = getCareerBadgesState();
    for (var i = 0; i < list.length; i++) if (list[i].id === v) return list[i].label;
    return v.slice(0, 20);
  }
  function badgePillHTML(val) {
    var lbl = badgeLabelOf(val);
    return lbl ? '<span class="lx-cbadge" title="Equipped Career Badge">' + esc(lbl) + '</span>' : '';
  }
  function showBadgeModal(filterGame, onPick) {
    var old = document.getElementById("ag-badge-modal"); if (old) old.remove();
    var curF = (filterGame === "ludo" || filterGame === "snakes") ? filterGame : "all";
    var m = document.createElement("div");
    m.id = "ag-badge-modal"; m.className = "ag-rules-bg";
    function paint() {
      var list = getCareerBadgesState(), curEq = getEquippedBadge();
      var rows = curF === "all" ? list : list.filter(function (x) { return x.game === curF || x.game === "all"; });
      var unlockedCnt = list.filter(function (x) { return x.unlocked; }).length;
      m.innerHTML = '<div class="ag-rules-card" role="dialog" aria-modal="true" aria-label="Equip Career Badge">' +
        '<div class="ag-rules-hd"><h3>🏅 Career Badges (' + unlockedCnt + '/' + list.length + ')</h3>' +
        '<button type="button" class="ag-rules-x" aria-label="Close">✕</button></div>' +
        '<div style="font-size:11px;font-weight:700;opacity:.78;margin:-4px 0 9px">Display an unlocked title on your corner card &amp; online lobby slot.</div>' +
        '<div class="ag-hist-tabs">' +
        [["all", "🏅 All"], ["ludo", "🎲 Ludo"], ["snakes", "🐍 S&L"]].map(function (t) {
          return '<button type="button" class="ag-hist-tab' + (curF === t[0] ? " on" : "") + '" data-bf="' + t[0] + '">' + t[1] + '</button>';
        }).join("") + '</div>' +
        '<div class="ag-bd-grid">' +
        '<button type="button" class="ag-bd-it' + (!curEq ? " eq" : "") + '" data-beq="">' +
        '<span class="ag-bd-nm">🚫 No Badge</span><span class="ag-bd-sub">' + (!curEq ? "✓ Equipped" : "Hide title on card") + '</span></button>' +
        rows.map(function (r) {
          var isEq = curEq === r.id, pct = Math.min(100, Math.round((r.prog / r.target) * 100));
          return '<button type="button" class="ag-bd-it' + (isEq ? " eq" : "") + (r.unlocked ? "" : " lock") + '" data-beq="' + r.id + '"' + (r.unlocked ? "" : " disabled") + '>' +
            '<span class="ag-bd-nm">' + esc(r.label) + '</span>' +
            '<span class="ag-bd-sub">' + (isEq ? "✓ Equipped" : (r.unlocked ? r.hint : ("🔒 " + Math.min(r.prog, r.target) + "/" + r.target + " · " + r.hint))) + '</span>' +
            (r.unlocked ? '' : '<span class="ag-bd-bar"><i style="width:' + pct + '%"></i></span>') + '</button>';
        }).join("") + '</div></div>';
    }
    paint();
    m.addEventListener("click", function (ev) {
      if (ev.target === m || ev.target.closest(".ag-rules-x")) { m.remove(); emit("modal"); return; }
      var tb = ev.target.closest("[data-bf]");
      if (tb) { curF = tb.getAttribute("data-bf"); playSfx("tab"); paint(); return; }
      var eq = ev.target.closest("[data-beq]");
      if (eq && !eq.disabled) {
        var bid = eq.getAttribute("data-beq");
        setEquippedBadge(bid);
        playSfx("preset"); vibrate("tap");
        if (onPick) { try { onPick(bid, badgeLabelOf(bid)); } catch (e) { } }
        paint();
      }
    });
    document.body.appendChild(m);
    emit("modal");
    playSfx("click");
  }

  function showHandoffBanner(wrapEl, name, col, flip180) {
    if (!wrapEl) return;
    var old = wrapEl.querySelector(".lx-handoff"); if (old) old.remove();
    var el = document.createElement("div");
    el.className = "lx-handoff" + (flip180 ? " lx-f2f-flip" : "");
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
  function normTurnSec(v) {
    var n = +v;
    return (n === 0 || n === 10 || n === 18 || n === 30) ? n : 18;
  }
  function turnClockMs(overrideSec) {
    var sec = overrideSec != null ? normTurnSec(overrideSec) : normTurnSec(P.turnSec);
    return sec > 0 ? sec * 1000 : 0;
  }
  function turnClockTag(sec) {
    var s = normTurnSec(sec);
    return s === 0 ? "⏱️ Off" : ("⏱️ " + s + "s");
  }
  function makeTurnTimer(opts) {
    var warnT = 0, expT = 0, activeKey = "", activeIdx = -1, lastRun = false, lastCard = null, lastDurMs = TURN_MS;
    var remMs = TURN_MS, segStart = 0, suspended = false;
    function clearTimers() { clearTimeout(warnT); clearTimeout(expT); warnT = 0; expT = 0; }
    function clearCard(cd) {
      if (!cd) return;
      cd.classList.remove("lx-twarn", "lx-has-tbar");
      var b = cd.querySelector(".lx-tbar i");
      if (b) { b.classList.remove("lx-trun"); b.style.animationPlayState = ""; }
    }
    function stop() {
      clearTimers(); activeKey = ""; activeIdx = -1; lastRun = false; suspended = false; remMs = lastDurMs || TURN_MS; segStart = 0;
      clearCard(lastCard); lastCard = null;
    }
    function scheduleSeg(idx, k, msLeft) {
      clearTimers();
      if (!lastRun || activeKey !== k) return;
      segStart = Date.now();
      remMs = Math.max(250, msLeft);
      var warnWin = Math.min(3500, Math.round((lastDurMs || TURN_MS) * 0.32));
      if (remMs > warnWin) {
        warnT = setTimeout(function () {
          if (!lastRun || activeKey !== k || suspended) return;
          if (opts.isPaused && opts.isPaused()) { suspend(); return; }
          if (lastCard) lastCard.classList.add("lx-twarn");
          if (opts.onWarn) opts.onWarn(idx);
        }, remMs - warnWin);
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
      sync: function (idx, key, runReal, durMs) {
        var ms = durMs != null ? (+durMs || 0) : turnClockMs();
        if (idx < 0 || !key || ms <= 0) { stop(); return; }
        var cd = opts.getCard(idx);
        if (!cd) { stop(); return; }
        if (activeKey === key && lastRun === !!runReal && lastCard === cd && lastDurMs === ms) {
          resumeIfReady();
          return;
        }
        stop();
        activeKey = key; activeIdx = idx; lastRun = !!runReal; lastCard = cd; lastDurMs = ms; remMs = ms;
        if (!runReal) return;
        cd.classList.add("lx-has-tbar");
        var bar = cd.querySelector(".lx-tbar i");
        if (bar) {
          bar.classList.remove("lx-trun");
          bar.style.animationPlayState = "";
          void bar.offsetWidth;
          bar.style.setProperty("--td", ms + "ms");
          bar.classList.add("lx-trun");
        }
        if (opts.isPaused && opts.isPaused()) {
          suspend();
          return;
        }
        scheduleSeg(idx, key, ms);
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
  var HAP = { tap: [8], select: [10], hop: [5], miss: [12, 24, 12], safe: [14, 30, 14], deploy: [16, 24, 36], turn: [18], roll: [10, 25, 10, 25, 16], six: [30, 30, 60], capture: [90, 40, 140, 40, 220], home: [40, 40, 70, 40, 120], win: [40, 40, 80, 40, 160, 60, 260], card: [12, 20, 24], card_open: [6, 16, 10], card_close: [7], card_detent: [5], card_snap: [4], gold: [20, 30, 20, 30, 50], shield: [24, 40, 24], nudge: [14, 24, 18], nudge_hit: [16, 20, 28], block: [35, 25, 60], refund: [8], levelup: [30, 40, 30, 40, 30, 40, 160], bell: [18, 45, 22], freeze: [18, 22, 30], sprint: [12, 18, 12, 18, 40], error: [40, 30, 40] };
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
      if (has(VOICE_PACKS, s.voice)) p.voice = s.voice;
      if (typeof s.voiceTts === "boolean") p.voiceTts = s.voiceTts;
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
      if (s.turnSec != null) p.turnSec = normTurnSec(s.turnSec);
      if (typeof s.wildSnakes === "boolean") p.wildSnakes = s.wildSnakes;
      if (typeof s.monsterSnakes === "boolean") p.monsterSnakes = s.monsterSnakes;
      if (typeof s.audioDyn === "boolean") p.audioDyn = s.audioDyn;
      if (s.stereo === "mono" || s.stereo === "normal" || s.stereo === "wide" || s.stereo === "atmos") p.stereo = s.stereo;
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
      R + ".cp-lob-acts{display:inline-flex;align-items:center;gap:4px;flex:none;flex-wrap:wrap;justify-content:flex-end}",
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
      R + ".cp-lob-av{width:26px;height:26px;border-radius:50%;overflow:hidden;flex:none;display:grid;place-items:center;background:rgba(15,23,42,.38);border:1.5px solid rgba(255,255,255,.55);font-size:11px;font-weight:900}",
      R + ".cp-done{margin-left:auto;padding:4px 10px;border-radius:999px;border:1.2px solid var(--ag-onb,#f59e0b);background:var(--ag-on,rgba(245,158,11,.18));color:var(--ag-actx,#fde047);font-size:10.5px;font-weight:900;letter-spacing:.03em;text-transform:none;transition:transform .12s}",
      R + ".cp-done:active{transform:scale(.93)}",
      R + ".cp-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:4px;padding:4px;margin-bottom:9px;border-radius:12px;background:var(--ag-bg);border:1px solid var(--ag-bd)}",
      R + ".cp-tab{display:flex;align-items:center;justify-content:center;gap:3px;padding:6px 3px;border-radius:9px;border:1.2px solid transparent;background:transparent;color:var(--ag-t2);font-size:10.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .16s,border-color .16s,color .16s,transform .12s}",
      R + ".cp-tab:active{transform:scale(.95)}",
      R + ".cp-tab.on{background:var(--ag-on);border-color:var(--ag-onb);color:var(--ag-actx);box-shadow:0 2px 8px -3px rgba(245,158,11,.45)}",
      R + ".cp-pane .cp-psec{margin-top:0;padding-top:0;border-top:0}"
    ].join("\n");
    document.head.appendChild(st);
  }
  function hex6(c) { var r = parseColor(c); if (!r) return "#888888"; return "#" + r.map(function (v) { var x = v.toString(16); return x.length < 2 ? "0" + x : x; }).join(""); }
    var cpActiveTab = "color";
  function colorPickerHTML(ns, cur, taken, title, quickCols, moreOpen) {
    cpCss();
    cur = hex6(cur);
    taken = (taken || []).map(hex6);
    var qCols = (quickCols && quickCols.length >= 4 ? quickCols.slice(0, 4) : getPalette().slice(0, 4)).map(hex6);
    var qNames = ["Red", "Green", "Yellow", "Blue"];
    var hasPiece = arguments.length >= 7 && arguments[6] !== false;
    var hasAv = arguments.length >= 8 && arguments[7] !== false;
    var hasTrail = arguments.length >= 10 && arguments[9] !== false;
    var tabs = [["color", "🎨 Colour"]];
    if (hasPiece) tabs.push(["piece", "♟️ Piece"]);
    if (hasAv) tabs.push(["avatar", "🎭 Avatar"]);
    if (hasTrail) tabs.push(["trail", "✨ Trail"]);
    var active = cpActiveTab;
    if (!tabs.some(function (tb) { return tb[0] === active; })) active = "color";
    cpActiveTab = active;

    var h = '<div class="cp-wrap" style="--c:' + cur + '"><div class="cp-head"><i></i><span>' + title + ' · Customize</span>' +
      '<button type="button" class="cp-done" data-' + ns + '="cpclose" aria-label="Close customizer">✓ Done</button></div>';
    if (tabs.length > 1) {
      h += '<div class="cp-tabs" role="tablist">' + tabs.map(function (tb) {
        return '<button type="button" role="tab" class="cp-tab' + (active === tb[0] ? " on" : "") + '" data-ag="cptab" data-k="' + tb[0] + '" aria-selected="' + (active === tb[0] ? "true" : "false") + '">' + tb[1] + '</button>';
      }).join("") + '</div>';
    }

    h += '<div class="cp-pane' + (active === "color" ? "" : " ag-off") + '" data-cpp="color">' +
      '<div class="cp-hint" style="margin-bottom:6px;font-size:10px;opacity:.8">Tap a colour (tap a used one to swap ⇄)</div><div class="cp-qrow">';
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
      '<button type="button" class="cp-reset" data-' + ns + '="colorreset">Reset</button></div></div>';

    if (hasPiece) {
      h += '<div class="cp-pane' + (active === "piece" ? "" : " ag-off") + '" data-cpp="piece">' + piecePickerInnerHTML(ns, arguments[6] || "", cur, false) + '</div>';
    }
    if (hasAv) {
      h += '<div class="cp-pane' + (active === "avatar" ? "" : " ag-off") + '" data-cpp="avatar">' + avatarPickerInnerHTML(ns, arguments[7] || "", false, arguments[8] || "all") + '</div>';
    }
    if (hasTrail) {
      h += '<div class="cp-pane' + (active === "trail" ? "" : " ag-off") + '" data-cpp="trail">' + trailPickerInnerHTML(ns, arguments[9] || "") + '</div>';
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

  /* ---------- 3D Atmos HRTF & stereo studio sound engine (v5.11.31) ---------- */
  var AC = null, MASTER = null, MUSIC = null, SFX_REV = null, SFX_REV_GAIN = null, SFX_IR = null;
  var SFX_DOME = null, SFX_DOME_GAIN = null, DOME_IR = null;
  var MASTER_WARM = null, MASTER_AIR = null, MASTER_SIDE_GAIN = null;
  var SFX_HRTF_POOL = [], MUS_HRTF_POOL = [], LEAD_HRTF_POOL = [], stingerElev = 0;
  function isAtmos() { return P.stereo === "atmos"; }
  function atmosHrtfOn() { return P.stereo === "atmos" && !ecoNow(); }
  function stereoWidth() { return P.stereo === "mono" ? 0 : (P.stereo === "normal" ? 0.68 : 1); }
  function sideWidthTarget() { return P.stereo === "mono" ? 0 : (P.stereo === "normal" ? 0.86 : (P.stereo === "atmos" ? 1.24 : 1.12)); }
  function panX(p) {
    if (p == null) return 0;
    if (Array.isArray(p)) return panX(p[0]);
    if (typeof p === "object") return +p.x || 0;
    return +p || 0;
  }
  function panY(p) {
    if (p == null) return 0;
    if (Array.isArray(p)) return panY(p[0]);
    return (typeof p === "object" && p.y != null) ? (+p.y || 0) : 0;
  }
  function panZ(p) {
    if (p == null) return -1.1;
    if (Array.isArray(p)) return panZ(p[0]);
    return (typeof p === "object" && p.z != null) ? (+p.z || 0) : -1.1;
  }
  function pos3(p, dx, dy, dz) {
    return { x: panX(p) + (dx || 0), y: panY(p) + (dy || 0), z: panZ(p) + (dz || 0) };
  }
  function clampPan(p) {
    var v = panX(p) * stereoWidth();
    return v > 0.92 ? 0.92 : (v < -0.92 ? -0.92 : v);
  }
  function panFromX(x, w) {
    if (!(w > 0)) return 0;
    var u = ((+x || 0) / w) * 2 - 1;
    if (u > 1) u = 1; else if (u < -1) u = -1;
    return u * 0.82;
  }
  function panFromXY(x, y, w, h, elev) {
    var px = panFromX(x, w);
    var uy = (h > 0 && y != null) ? Math.max(0, Math.min(1, (+y || 0) / h)) : 0.5;
    var pz = -1.62 + uy * 1.0; /* top of board = deeper forward (-1.62), bottom = closer (-0.62) */
    return { x: px, y: elev || 0, z: pz };
  }
  function bindCleanup(endSrc, nodes) {
    if (!endSrc || !nodes || !nodes.length) return;
    var prev = endSrc.onended;
    endSrc.onended = function () {
      if (prev) { try { prev.call(this); } catch (e) { } }
      for (var i = 0; i < nodes.length; i++) { try { nodes[i].disconnect(); } catch (e) { } }
      endSrc.onended = null;
    };
  }
  function setPan3D(pn, x, y, z, t) {
    var rx = Math.max(-2.6, Math.min(2.6, (+x || 0) * 1.85));
    var ry = Math.max(-2.2, Math.min(2.8, (+y || 0) * 1.45));
    var rz = Math.max(-2.4, Math.min(2.2, z == null ? -1.1 : (+z || 0)));
    var dist = Math.hypot(rx, ry, rz);
    if (dist < 0.78) { rz = rz >= 0 ? 0.78 : -0.78; }
    try {
      if (pn.positionX && pn.positionX.setValueAtTime) {
        var atT = t != null ? t : (AC ? AC.currentTime : 0);
        if (pn.positionX.cancelScheduledValues) {
          pn.positionX.cancelScheduledValues(atT);
          pn.positionY.cancelScheduledValues(atT);
          pn.positionZ.cancelScheduledValues(atT);
        }
        pn.positionX.setValueAtTime(rx, atT);
        pn.positionY.setValueAtTime(ry, atT);
        pn.positionZ.setValueAtTime(rz, atT);
      } else if (pn.setPosition) {
        pn.setPosition(rx, ry, rz);
      }
    } catch (e) { }
  }
  function rampPan3D(pn, x, y, z, t) {
    var rx = Math.max(-2.6, Math.min(2.6, (+x || 0) * 1.85));
    var ry = Math.max(-2.2, Math.min(2.8, (+y || 0) * 1.45));
    var rz = Math.max(-2.4, Math.min(2.2, z == null ? -1.1 : (+z || 0)));
    var dist = Math.hypot(rx, ry, rz);
    if (dist < 0.78) { rz = rz >= 0 ? 0.78 : -0.78; }
    try {
      if (pn.positionX && pn.positionX.linearRampToValueAtTime) {
        pn.positionX.linearRampToValueAtTime(rx, t);
        pn.positionY.linearRampToValueAtTime(ry, t);
        pn.positionZ.linearRampToValueAtTime(rz, t);
      } else if (pn.setPosition) {
        pn.setPosition(rx, ry, rz);
      }
    } catch (e) { }
  }
  function acquireHrtf(a, pool, maxSlots, dest, revDest, revVal, tStart, tEnd) {
    if (!a || !a.createPanner || !dest) return null;
    var cur = a.currentTime;
    var now = tStart != null ? Math.max(cur, tStart) : cur;
    var endT = Math.max(now + 0.08, tEnd != null ? tEnd : (now + 0.45)) + 0.05;
    var slot = null, i;
    for (i = 0; i < pool.length; i++) {
      var sl = pool[i];
      var hasParam = !!(sl.pn && sl.pn.positionX && sl.pn.positionX.setValueAtTime);
      if (hasParam) {
        if (sl.freeAt <= now) { slot = sl; break; }
      } else {
        /* Legacy WebKit setPosition() mutates immediately: only reuse if already idle right now */
        if (sl.freeAt <= cur && now <= cur + 0.06) { slot = sl; break; }
      }
    }
    if (!slot && pool.length < maxSlots) {
      try {
        var pn = a.createPanner();
        pn.panningModel = "HRTF";
        pn.distanceModel = "inverse";
        pn.refDistance = 1;
        pn.maxDistance = 12;
        pn.rolloffFactor = 0.42;
        pn.coneInnerAngle = 360;
        pn.coneOuterAngle = 360;
        if (!(pn.positionX && pn.positionX.setValueAtTime) && now > cur + 0.06) return null;
        pn.connect(dest);
        var revG = null;
        if (revDest && revVal > 0) {
          revG = a.createGain(); revG.gain.value = revVal;
          pn.connect(revG); revG.connect(revDest);
        }
        slot = { pn: pn, revG: revG, freeAt: 0 };
        pool.push(slot);
      } catch (e) { return null; }
    }
    if (!slot) return null;
    slot.freeAt = endT;
    return slot.pn;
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
  function getDomeIR(a) {
    if (DOME_IR && DOME_IR.sampleRate === a.sampleRate) return DOME_IR;
    var sr = a.sampleRate, len = Math.floor(sr * 0.90), buf = a.createBuffer(2, len, sr);
    var tapsL = [Math.floor(sr * 0.023), Math.floor(sr * 0.047), Math.floor(sr * 0.079)];
    var tapsR = [Math.floor(sr * 0.031), Math.floor(sr * 0.059), Math.floor(sr * 0.093)];
    for (var ch0 = 0; ch0 < 2; ch0++) {
      var dat = buf.getChannelData(ch0), lp = 0, tps = ch0 ? tapsR : tapsL;
      for (var i = 0; i < len; i++) {
        var u = i / len, env = Math.pow(1 - u, 2.75) * (i < 160 ? i / 160 : 1);
        var w = Math.random() * 2 - 1;
        lp = lp * (ch0 ? 0.38 : 0.42) + w * (ch0 ? 0.62 : 0.58);
        var val = lp * env * 0.36;
        if (i === tps[0]) val += 0.28;
        else if (i === tps[1]) val -= 0.20;
        else if (i === tps[2]) val += 0.14;
        dat[i] = val;
      }
    }
    return (DOME_IR = buf);
  }
  function volGain() { if (P.mute) return 0; var v = +P.volume; if (!(v >= 0)) v = 90; v = Math.max(0, Math.min(100, v)); return v ? 2.25 * Math.pow(v / 100, 0.85) : 0; }
  function setVolume(v) {
    v = Math.max(0, Math.min(100, Math.round(+v) || 0));
    P.volume = v; savePrefs();
    if (v <= 0) { while (prevSfxT.length) clearTimeout(prevSfxT.pop()); stopVoice(); }
    if (MASTER && AC) { try { MASTER.gain.setTargetAtTime(volGain(), AC.currentTime, 0.02); } catch (e) { MASTER.gain.value = volGain(); } }
    return v;
  }
  function audio() {
    if (AC) return AC;
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try {
      try { if (navigator.audioSession && navigator.audioSession.type !== "playback") navigator.audioSession.type = "playback"; } catch (e) { }
      AC = new C();
      /* Orient 3D HRTF AudioListener: centered at origin, facing board (-Z), up (+Y) */
      try {
        var lst = AC.listener;
        if (lst) {
          if (lst.positionX) { lst.positionX.value = 0; lst.positionY.value = 0; lst.positionZ.value = 0; }
          else if (lst.setPosition) lst.setPosition(0, 0, 0);
          if (lst.forwardX) {
            lst.forwardX.value = 0; lst.forwardY.value = 0; lst.forwardZ.value = -1;
            lst.upX.value = 0; lst.upY.value = 1; lst.upZ.value = 0;
          } else if (lst.setOrientation) lst.setOrientation(0, 0, -1, 0, 1, 0);
        }
      } catch (e) { }

      /* Master loudness bus: sub-rumble HP -> warmth/presence/air EQ -> M/S Spatial Matrix (mono bass bed + Atmos widener / true Mono fold-down) -> glue compressor -> makeup gain -> brickwall limiter */
      var HP = AC.createBiquadFilter(); HP.type = "highpass"; HP.frequency.value = 38;
      try { HP.channelCount = 2; HP.channelCountMode = "explicit"; HP.channelInterpretation = "speakers"; } catch (e) { }
      var WARM = AC.createBiquadFilter(); WARM.type = "lowshelf"; WARM.frequency.value = 165; WARM.gain.value = isAtmos() ? 2.8 : 2.0;
      var PRES = AC.createBiquadFilter(); PRES.type = "peaking"; PRES.frequency.value = 2400; PRES.Q.value = 0.85; PRES.gain.value = 1.6;
      var AIR = AC.createBiquadFilter(); AIR.type = "highshelf"; AIR.frequency.value = 6200; AIR.gain.value = isAtmos() ? 3.0 : 1.8;
      try { AIR.channelCount = 2; AIR.channelCountMode = "explicit"; AIR.channelInterpretation = "speakers"; } catch (e) { }
      MASTER_WARM = WARM; MASTER_AIR = AIR;
      var COMP = AC.createDynamicsCompressor();
      COMP.threshold.value = -11; COMP.knee.value = 14; COMP.ratio.value = 2.6; COMP.attack.value = 0.01; COMP.release.value = 0.18;
      var MAKEUP = AC.createGain(); MAKEUP.gain.value = 1.22;
      var LIM = AC.createDynamicsCompressor();
      LIM.threshold.value = -1.0; LIM.knee.value = 2; LIM.ratio.value = 20; LIM.attack.value = 0.001; LIM.release.value = 0.08;
      HP.connect(WARM); WARM.connect(PRES); PRES.connect(AIR);
      try {
        var spM = AC.createChannelSplitter(2), mgM = AC.createChannelMerger(2);
        var mL = AC.createGain(); mL.gain.value = 0.5;
        var mR = AC.createGain(); mR.gain.value = 0.5;
        var midBus = AC.createGain(); midBus.gain.value = 1;
        var sL = AC.createGain(); sL.gain.value = 0.5;
        var sR = AC.createGain(); sR.gain.value = -0.5;
        var sideHP = AC.createBiquadFilter(); sideHP.type = "highpass"; sideHP.frequency.value = 180;
        var sideGain = AC.createGain(); sideGain.gain.value = sideWidthTarget();
        var sideInv = AC.createGain(); sideInv.gain.value = -1;
        var outLM = AC.createGain(); outLM.gain.value = 1;
        var outRM = AC.createGain(); outRM.gain.value = 1;
        AIR.connect(spM);
        spM.connect(mL, 0); spM.connect(mR, 1); mL.connect(midBus); mR.connect(midBus);
        spM.connect(sL, 0); spM.connect(sR, 1); sL.connect(sideHP); sR.connect(sideHP);
        sideHP.connect(sideGain);
        midBus.connect(outLM); sideGain.connect(outLM); outLM.connect(mgM, 0, 0);
        midBus.connect(outRM); sideGain.connect(sideInv); sideInv.connect(outRM); outRM.connect(mgM, 0, 1);
        mgM.connect(COMP);
        MASTER_SIDE_GAIN = sideGain;
      } catch (e) {
        AIR.connect(COMP);
        MASTER_SIDE_GAIN = null;
      }
      COMP.connect(MAKEUP); MAKEUP.connect(LIM); LIM.connect(AC.destination);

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

      /* Dedicated 3D Atmos Overhead Height Dome bus (airy ceiling reflections for elevated SFX) */
      try {
        SFX_DOME = AC.createGain(); SFX_DOME.gain.value = 1;
        var dHP = AC.createBiquadFilter(); dHP.type = "highpass"; dHP.frequency.value = 380;
        var dConv = AC.createConvolver(); dConv.buffer = getDomeIR(AC);
        var dLP = AC.createBiquadFilter(); dLP.type = "lowpass"; dLP.frequency.value = 6800;
        SFX_DOME_GAIN = AC.createGain(); SFX_DOME_GAIN.gain.value = isAtmos() ? 0.30 : (P.stereo === "wide" ? 0.09 : 0);
        SFX_DOME.connect(dHP); dHP.connect(dConv); dConv.connect(dLP); dLP.connect(SFX_DOME_GAIN); SFX_DOME_GAIN.connect(MASTER);
      } catch (e) { SFX_DOME = null; SFX_DOME_GAIN = null; }

      MUSIC = AC.createGain(); MUSIC.gain.value = 0;
      MUSIC.connect(HP);
    } catch (e) { AC = null; }
    return AC;
  }
  function syncStereoNodes() {
    if (!AC) return;
    var sw = stereoWidth(), now = AC.currentTime, atm = isAtmos();
    try {
      if (MASTER_SIDE_GAIN) MASTER_SIDE_GAIN.gain.setTargetAtTime(sideWidthTarget(), now, 0.05);
      if (MASTER_WARM) MASTER_WARM.gain.setTargetAtTime(atm ? 2.8 : (P.stereo === "wide" ? 2.2 : 2.0), now, 0.06);
      if (MASTER_AIR) MASTER_AIR.gain.setTargetAtTime(atm ? 3.0 : (P.stereo === "wide" ? 2.0 : 1.8), now, 0.06);
      if (SFX_REV_GAIN) SFX_REV_GAIN.gain.setTargetAtTime(0.22 * (0.35 + 0.65 * sw), now, 0.05);
      if (SFX_DOME_GAIN) SFX_DOME_GAIN.gain.setTargetAtTime(atm ? 0.30 : (P.stereo === "wide" ? 0.09 : 0), now, 0.06);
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
  function whenAudioReady(a, fn) {
    if (!a) return false;
    if (a.state === "running") { fn(a); return true; }
    if (a.resume) {
      var t0 = Date.now();
      try {
        var pr = a.resume();
        if (pr && pr.then) pr.then(function () { musicSync(); if (!document.hidden && !P.mute && (+P.volume !== 0) && (Date.now() - t0) < 1200) fn(a); }).catch(function () { });
      } catch (e) { }
    }
    return true;
  }
  /* background music: lush stereo WebAudio studio engine (warm EQ + stereo hall reverb + ping-pong dotted-8th delay + stereo unison pads + lookahead clock) */
  var musT = 0, musStep = 0, musNextAt = 0, musBus = null, musRevSend = null, musDelSend = null, musBusNodes = null, musIR = null, musNoise = null, stereoNoise = null, lastBarAt = 0;
  var musDelL = null, musDelR = null, musDelOutL = null, musDelOutR = null, musDelMono = null, musDelCross = null;
  var MUS_CH = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66], [164.81, 196, 246.94]];
  var musPrevUntil = 0;
  function musPrev() { return Date.now() < musPrevUntil; }
  function musicGain() { var m = +P.music || 0; if (!m && musPrev()) m = 80; m = Math.max(0, Math.min(100, m)); return m ? 2.05 * Math.pow(m / 100, 0.85) : 0; }
  function gameKey() { return P.tab === "snakes" ? "S" : (P.tab === "ludo" ? "L" : ""); }
  var TRACK_BAR_MS = {
    celestialharp: 3950, midnightlofi: 3650, royalsymphony: 3450, bollywoodglow: 3300, cyberdream: 2950, tropicalhouse: 2900,
    stargaze: 4050, aurora: 4000, zen: 4050, space: 4000, oceanwaves: 3900, monsoon: 3850, temple: 3900, swamp: 3850,
    rainy: 3650, chill: 3600, velvet: 3550, sunset: 3500, sakura: 3550, bansuri: 3550, sitarglow: 3550, musicbox: 3600,
    campfire: 3450, kalimba: 3400, jazz: 3450, folk: 3400, palace: 3450, mehfil: 3450, cobra: 3450, baroque: 3350,
    marimba: 3250, tropical: 3200, jungle: 3200, bazaar: 3250, serpent: 3250, stealth: 3200,
    bhangra: 2950, neonpulse: 2950, synthwave: 3000, festival: 2950, holi: 2900, carnival: 2950, arcade: 2850, epic: 3050
  };
  var AUTO_BOARD_MOODS = {
    reef:      { L: ["tropicalhouse", "oceanwaves", "celestialharp"], S: ["oceanwaves", "tropicalhouse", "kalimba"], climax: "tropicalhouse" },
    pirate:    { L: ["tropicalhouse", "oceanwaves", "royalsymphony"], S: ["oceanwaves", "tropicalhouse", "jungle"], climax: "tropicalhouse" },
    raft:      { L: ["tropicalhouse", "marimba", "oceanwaves"],       S: ["tropicalhouse", "kalimba", "oceanwaves"], climax: "tropicalhouse" },
    ocean:     { L: ["celestialharp", "oceanwaves", "stargaze"],      S: ["oceanwaves", "celestialharp", "stargaze"], climax: "cyberdream" },
    kingdom:   { L: ["royalsymphony", "bollywoodglow", "bansuri"],    S: ["royalsymphony", "bollywoodglow", "sitarglow"], climax: "bollywoodglow" },
    diwali:    { L: ["bollywoodglow", "bhangra", "royalsymphony"],    S: ["bollywoodglow", "sitarglow", "bhangra"], climax: "bhangra" },
    gold:      { L: ["royalsymphony", "bollywoodglow", "palace"],     S: ["bollywoodglow", "royalsymphony", "temple"], climax: "royalsymphony" },
    wood:      { L: ["midnightlofi", "campfire", "bansuri"],          S: ["midnightlofi", "kalimba", "campfire"], climax: "tropicalhouse" },
    egypt:     { L: ["bollywoodglow", "bazaar", "royalsymphony"],     S: ["bollywoodglow", "cobra", "temple"], climax: "royalsymphony" },
    desert:    { L: ["bollywoodglow", "bazaar", "sunset"],            S: ["bollywoodglow", "cobra", "bazaar"], climax: "royalsymphony" },
    cyber:     { L: ["cyberdream", "neonpulse", "synthwave"],         S: ["cyberdream", "neonpulse", "stealth"], climax: "cyberdream" },
    disco:     { L: ["cyberdream", "tropicalhouse", "neonpulse"],     S: ["cyberdream", "neonpulse", "tropicalhouse"], climax: "cyberdream" },
    retro:     { L: ["cyberdream", "arcade", "neonpulse"],            S: ["cyberdream", "arcade", "neonpulse"], climax: "cyberdream" },
    matrix:    { L: ["cyberdream", "neonpulse", "stealth"],           S: ["cyberdream", "stealth", "neonpulse"], climax: "cyberdream" },
    sakura:    { L: ["celestialharp", "sakura", "midnightlofi"],      S: ["celestialharp", "sakura", "bansuri"], climax: "bollywoodglow" },
    jade:      { L: ["bollywoodglow", "celestialharp", "bansuri"],    S: ["celestialharp", "bansuri", "temple"], climax: "bollywoodglow" },
    galaxy:    { L: ["celestialharp", "cyberdream", "stargaze"],      S: ["celestialharp", "stargaze", "cyberdream"], climax: "cyberdream" },
    aurora:    { L: ["celestialharp", "aurora", "midnightlofi"],      S: ["celestialharp", "aurora", "stargaze"], climax: "cyberdream" },
    cloud:     { L: ["celestialharp", "royalsymphony", "midnightlofi"], S: ["celestialharp", "bansuri", "sakura"], climax: "royalsymphony" },
    glacier:   { L: ["celestialharp", "aurora", "midnightlofi"],      S: ["celestialharp", "aurora", "monsoon"], climax: "royalsymphony" },
    jungle:    { L: ["tropicalhouse", "kalimba", "jungle"],           S: ["tropicalhouse", "jungle", "kalimba"], climax: "tropicalhouse" },
    autumn:    { L: ["midnightlofi", "campfire", "sunset"],           S: ["midnightlofi", "campfire", "kalimba"], climax: "tropicalhouse" },
    grass:     { L: ["tropicalhouse", "kalimba", "campfire"],         S: ["tropicalhouse", "kalimba", "bansuri"], climax: "tropicalhouse" },
    felt:      { L: ["midnightlofi", "velvet", "royalsymphony"],      S: ["midnightlofi", "velvet", "kalimba"], climax: "royalsymphony" },
    lava:      { L: ["royalsymphony", "cyberdream", "epic"],          S: ["cyberdream", "serpent", "epic"], climax: "cyberdream" },
    steampunk: { L: ["royalsymphony", "baroque", "midnightlofi"],     S: ["royalsymphony", "stealth", "baroque"], climax: "royalsymphony" },
    toxic:     { L: ["cyberdream", "stealth", "neonpulse"],           S: ["cyberdream", "swamp", "serpent"], climax: "cyberdream" },
    sweet:     { L: ["tropicalhouse", "midnightlofi", "celestialharp"], S: ["tropicalhouse", "kalimba", "marimba"], climax: "tropicalhouse" },
    candy:     { L: ["tropicalhouse", "marimba", "celestialharp"],    S: ["tropicalhouse", "marimba", "kalimba"], climax: "tropicalhouse" },
    marble:    { L: ["royalsymphony", "celestialharp", "midnightlofi"], S: ["royalsymphony", "celestialharp", "bansuri"], climax: "royalsymphony" },
    classic:   { L: ["royalsymphony", "midnightlofi", "bollywoodglow"], S: ["royalsymphony", "tropicalhouse", "midnightlofi"], climax: "royalsymphony" }
  };
  var musAutoIdx = 0, musAutoBoard = "", musAutoBars = 0, musActiveTrack = "", musSkipClimax = false;
  function autoTimeMood() {
    var hr = new Date().getHours();
    if (hr >= 5 && hr < 12) return { label: "Morning vibe", L: ["celestialharp", "bansuri", "tropicalhouse"], S: ["celestialharp", "kalimba", "bansuri"], climax: "tropicalhouse" };
    if (hr >= 12 && hr < 17) return { label: "Sunny vibe", L: ["royalsymphony", "tropicalhouse", "bollywoodglow"], S: ["tropicalhouse", "royalsymphony", "marimba"], climax: "royalsymphony" };
    if (hr >= 17 && hr < 21) return { label: "Golden hour", L: ["bollywoodglow", "midnightlofi", "sunset"], S: ["bollywoodglow", "midnightlofi", "sitarglow"], climax: "bollywoodglow" };
    return { label: "Night chill", L: ["midnightlofi", "celestialharp", "cyberdream"], S: ["midnightlofi", "celestialharp", "stargaze"], climax: "cyberdream" };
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
  var BOARD_SFX_MAP = {
    kingdom: "royal", gold: "royal", marble: "royal", steampunk: "wood",
    diwali: "sitar", egypt: "sitar", desert: "sitar", jade: "sitar",
    cyber: "cyber", disco: "cyber", retro: "retro", matrix: "cyber", galaxy: "scifi", toxic: "scifi",
    pirate: "marimba", raft: "marimba", ocean: "raindrop", reef: "raindrop", glacier: "glass",
    sakura: "velvet", cloud: "velvet", aurora: "zenbell", candy: "toy", sweet: "toy",
    jungle: "jungle", grass: "marimba", autumn: "wood", wood: "wood", felt: "velvet", lava: "cyber"
  };
  function sfxNow() {
    var g = gameKey(), v = g ? P["sfx" + g] : "auto";
    if (!v || v === "auto" || !has(SFX_PACKS, v)) {
      var b = (api && api.getBoard) ? api.getBoard() : getBoard();
      var bid = String((b && b.id) || "auto").split("_")[0] || "auto";
      var mapped = BOARD_SFX_MAP[bid];
      v = (mapped && has(SFX_PACKS, mapped)) ? mapped : P.sfx;
    }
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
    var oldBus = musBus, oldNodes = musBusNodes || [], oldHrtf = MUS_HRTF_POOL.splice(0).concat(LEAD_HRTF_POOL.splice(0));
    musBus = null; musRevSend = null; musDelSend = null; musBusNodes = null;
    musDelL = null; musDelR = null; musDelOutL = null; musDelOutR = null; musDelMono = null; musDelCross = null;
    try {
      if (AC) (oldBus._master || oldBus).gain.setTargetAtTime(0.0001, AC.currentTime, fadeS || 0.05);
      setTimeout(function () {
        oldNodes.forEach(function (nd) { try { nd.disconnect(); } catch (e) { } });
        oldHrtf.forEach(function (sl) { try { sl.pn.disconnect(); if (sl.revG) sl.revG.disconnect(); } catch (e) { } });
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
  function musRoute(src, pan, revAmt, delAmt, endSrc, tStart, tEnd, elev) {
    var a = AC, bus = ensureMusBus(); if (!a || !bus) return;
    var clean = [src], el = elev || 0, px = panX(pan);
    var usedHrtf = false;
    if (atmosHrtfOn() && el > 0.25 && Math.abs(px) > 0.02) {
      var hpn = acquireHrtf(a, MUS_HRTF_POOL, 6, bus, musRevSend, 0.55, tStart, tEnd);
      if (hpn) {
        setPan3D(hpn, px, el, -1.05, tStart);
        src.connect(hpn);
        if (delAmt && musDelSend) { var dgh = a.createGain(); dgh.gain.value = delAmt; src.connect(dgh); dgh.connect(musDelSend); clean.push(dgh); }
        usedHrtf = true;
      }
    }
    if (!usedHrtf) {
      var tap = src;
      var pn = createPannerNode(a, px);
      if (pn) { src.connect(pn); tap = pn; clean.push(pn); }
      tap.connect(bus);
      if (revAmt && musRevSend) { var rg = a.createGain(); rg.gain.value = revAmt; tap.connect(rg); rg.connect(musRevSend); clean.push(rg); }
      if (delAmt && musDelSend) { var dg = a.createGain(); dg.gain.value = delAmt; tap.connect(dg); dg.connect(musDelSend); clean.push(dg); }
    }
    if (endSrc) bindCleanup(endSrc, clean);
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
    musRoute(out, pan || 0, revAmt != null ? revAmt : 0.24, delAmt || 0, o, t, t + sd + 0.06, 0);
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
        g.gain.linearRampToValueAtTime(Math.max(0.0002, sideGain * 0.82), t + sd * 0.72);
        g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
        o.connect(fl); fl.connect(g);
        musRoute(g, sdCfg[1], rev != null ? rev : 0.72, 0.16, o, t, t + sd + 0.08, 0);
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
    musRoute(g, p0, 0.48, 0.28, o1, t, t + sd + 0.06, 0);
    /* opposing stereo tine shimmer gives classic Rhodes stereo chorus feel */
    oT.connect(gT);
    musRoute(gT, p0 * 0.5 + (p0 >= 0 ? -0.26 : 0.26), 0.55, 0.32, oT, t, t + Math.min(0.24, sd + 0.05), 0.7);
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
    musRoute(g, p0, 0.44, 0.40, o1, t, t + sd + 0.05, 0.4);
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
    musRoute(g, p0, 0.64, 0.42, o1, t, t + sd + 0.06, 0.85);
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
    musRoute(g1, p0, 0.78, 0.50, o1, t, t + sd + 0.06, 1.35);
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
    musRoute(g, p0, 0.58, 0.38, o1, t, t + sd + 0.06, 0.3);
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
    musRoute(g, 0, 0.06, 0, o1, t, t + sd + 0.05, 0);
    o1.start(t); o2.start(t); o1.stop(t + sd + 0.05); o2.stop(t + sd + 0.05);
  }
  function mKickVoice(t, v) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(124, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.09);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); musRoute(g, 0, 0.04, 0, o, t, t + 0.25, 0);
    o.start(t); o.stop(t + 0.25);
  }
  function mRimVoice(t, v, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(690, t); o.frequency.exponentialRampToValueAtTime(340, t + 0.032);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    o.connect(g); musRoute(g, (pan || 0.22) * 1.4, 0.24, 0.14, o, t, t + 0.07, 0);
    o.start(t); o.stop(t + 0.07);
  }
  function mHatVoice(t, v, open, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var s = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain(), sd = open ? 0.15 : 0.048;
    s.buffer = getMusNoise(a); s.loop = true;
    bp.type = "bandpass"; bp.frequency.setValueAtTime(open ? 6800 : 7800, t); bp.Q.value = open ? 0.9 : 1.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    s.connect(bp); bp.connect(g); musRoute(g, (pan || -0.24) * 1.45, 0.16, 0, s, t, t + sd + 0.03, 0);
    s.start(t, Math.random() * 0.5); s.stop(t + sd + 0.03);
  }
  function mTablaVoice(t, f0, f1, v, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var o = a.createOscillator(), g = a.createGain(), sd = f0 < 160 ? 0.26 : 0.11;
    o.type = "sine"; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + sd * 0.72);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    o.connect(g); musRoute(g, (pan || 0) * 1.5, 0.24, 0, o, t, t + sd + 0.04, 0);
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
    s.connect(hp); hp.connect(lp); lp.connect(g); musRoute(g, 0, 0.28, 0, s, t, t + d + 0.05, 0);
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
    s.connect(hp); hp.connect(lp); lp.connect(g); musRoute(g, 0, 0.42, 0, s, t, t + sd + 0.08, 0);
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
    g.gain.linearRampToValueAtTime(Math.max(0.0002, v * 0.86), t + sd * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(v * 0.16, t + att * 1.1);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + sd * 0.88);
    o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g);
    musRoute(g, p0, 0.68, 0.42, o1, t, t + sd + 0.06, 0.65);
    /* subtle stereo breath air on the opposite side */
    try {
      var nb = a.createBufferSource(), bp = a.createBiquadFilter(), ng = a.createGain();
      nb.buffer = getMusNoise(a); nb.loop = true;
      bp.type = "bandpass"; bp.frequency.setValueAtTime(Math.min(4200, f * 2.8), t); bp.Q.value = 3.2;
      ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(v * 0.18, t + att); ng.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(sd * 0.85, 0.45));
      nb.connect(bp); bp.connect(ng);
      musRoute(ng, p0 * 0.6 + (p0 >= 0 ? -0.18 : 0.18), 0.52, 0.2, nb, t, t + Math.min(sd, 0.5) + 0.04, 0.85);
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
    musRoute(g, p0, 0.46, 0.34, o1, t, t + sd + 0.06, 0.35);
    o2.connect(g2);
    musRoute(g2, p0 * 0.5 + (p0 >= 0 ? -0.24 : 0.24), 0.52, 0.38, o2, t, t + sd * 0.52 + 0.05, 0.75);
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
      g.gain.linearRampToValueAtTime(Math.max(0.0002, gv * 0.72), t + sd * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
      o.connect(fl); fl.connect(g);
      musRoute(g, cfg[1], 0.52, 0.46, o, t, t + sd + 0.06, 0.4);
      o.start(t); o.stop(t + sd + 0.06);
    });
  }
  /* ---- Studio Mastering Stereo Voices v5.12 (Concert Piano, Cinema Strings, 8D Pan-Gliding Lead, Studio Snare, 808 Sub) ---- */
  function mGrandPianoVoice(f, t, d, v, pan) {
    var a = AC; if (!a || !ensureMusBus() || !f || f < 24) return;
    var sd = Math.max(0.24, d), p0 = pan != null ? pan : Math.max(-0.55, Math.min(0.55, ((f - 330) / 520)));
    var o1 = a.createOscillator(), o2 = a.createOscillator(), o3 = a.createOscillator();
    var g = a.createGain(), g2 = a.createGain(), g3 = a.createGain(), fl = a.createBiquadFilter();
    o1.type = "triangle"; o1.frequency.setValueAtTime(f, t);
    o2.type = "sine"; o2.frequency.setValueAtTime(f * 2, t);
    o3.type = "sine"; o3.frequency.setValueAtTime(f * 3, t);
    fl.type = "lowpass"; fl.Q.value = 0.9;
    fl.frequency.setValueAtTime(Math.min(5400, f * 7.2), t);
    fl.frequency.exponentialRampToValueAtTime(Math.max(520, f * 2.1), t + Math.min(0.75, sd * 0.72));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * 0.42), t + Math.min(0.32, sd * 0.4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(v * 0.28, t + 0.005); g2.gain.exponentialRampToValueAtTime(0.0001, t + sd * 0.65);
    g3.gain.setValueAtTime(0.0001, t); g3.gain.linearRampToValueAtTime(v * 0.11, t + 0.004); g3.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.24, sd * 0.35));
    o1.connect(fl); o3.connect(g3); g3.connect(fl); fl.connect(g);
    musRoute(g, p0, 0.54, 0.24, o1, t, t + sd + 0.06, 0.2);
    /* sympathetic stereo overtone shimmer on opposing ear */
    o2.connect(g2);
    musRoute(g2, p0 * 0.45 + (p0 >= 0 ? -0.28 : 0.28), 0.62, 0.30, o2, t, t + sd * 0.7 + 0.05, 0.75);
    o1.start(t); o2.start(t); o3.start(t);
    o1.stop(t + sd + 0.06); o2.stop(t + sd * 0.7 + 0.05); o3.stop(t + Math.min(0.28, sd) + 0.05);
  }
  function mStringsVoice(freqs, t, d, v, bright, rev) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var sd = Math.max(0.5, d), sa = Math.min(0.62, sd * 0.34), br = bright || 1950, sw = stereoWidth();
    freqs.forEach(function (f, idx) {
      var bp = freqs.length > 1 ? ((idx / (freqs.length - 1)) * 0.72 - 0.36) : 0;
      var layers = sw > 0 ? [[-8, bp - 0.36, "sawtooth", 0.44], [0, bp * 0.35, "triangle", 0.56], [8, bp + 0.36, "sawtooth", 0.44]] : [[0, 0, "triangle", 0.9]];
      layers.forEach(function (ly) {
        var o = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain();
        o.type = ly[2]; o.frequency.setValueAtTime(f, t); o.detune.value = ly[0];
        fl.type = "lowpass"; fl.Q.value = 0.85;
        fl.frequency.setValueAtTime(Math.max(300, br * 0.36), t);
        fl.frequency.linearRampToValueAtTime(br, t + sa * 1.15);
        fl.frequency.exponentialRampToValueAtTime(Math.max(320, br * 0.46), t + sd);
        var gv = Math.max(0.0002, v * ly[3]);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gv, t + sa);
        g.gain.linearRampToValueAtTime(Math.max(0.0002, gv * 0.88), t + sd * 0.74); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
        o.connect(fl); fl.connect(g);
        musRoute(g, ly[1], rev != null ? rev : 0.84, 0.18, o, t, t + sd + 0.09, 0);
        o.start(t); o.stop(t + sd + 0.09);
      });
    });
  }
  function mGlideLeadVoice(f, t, d, v, pan0, pan1, slideFrom, wave) {
    var a = AC, bus = ensureMusBus(); if (!a || !bus || !f || f < 30) return;
    var sd = Math.max(0.22, d), att = Math.min(0.055, sd * 0.25);
    var o1 = a.createOscillator(), o2 = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain();
    o1.type = wave || "triangle"; o2.type = "sine";
    if (slideFrom && slideFrom > 20) {
      o1.frequency.setValueAtTime(slideFrom, t); o1.frequency.exponentialRampToValueAtTime(f, t + 0.085);
      o2.frequency.setValueAtTime(slideFrom * 2, t); o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.085);
    } else {
      o1.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * 2, t);
    }
    /* subtle expressive vibrato */
    var vib = a.createOscillator(), vibG = a.createGain();
    vib.type = "sine"; vib.frequency.setValueAtTime(5.2, t);
    vibG.gain.setValueAtTime(0.01, t); vibG.gain.linearRampToValueAtTime(4.5, t + Math.min(0.22, sd * 0.5));
    vib.connect(vibG); vibG.connect(o1.detune);
    fl.type = "lowpass"; fl.Q.value = 1.25;
    fl.frequency.setValueAtTime(Math.min(4600, f * 5.2), t);
    fl.frequency.exponentialRampToValueAtTime(Math.max(580, f * 2.1), t + sd * 0.88);
    var g2 = a.createGain(); g2.gain.value = 0.24;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + att);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, v * 0.82), t + sd * 0.72); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g);
    /* 3D Atmos overhead/surround orbit in Atmos mode, smooth 8D L->R pan sweep in Stereo */
    var pStart = clampPan(pan0 || 0), pEnd = clampPan(pan1 != null ? pan1 : -(pan0 || 0));
    var gClean = [g];
    var hpnG = atmosHrtfOn() ? acquireHrtf(a, LEAD_HRTF_POOL, 2, bus, musRevSend, 0.68, t, t + sd + 0.08) : null;
    if (hpnG) {
      setPan3D(hpnG, pStart, 0.45, -1.05, t);
      rampPan3D(hpnG, (pStart + pEnd) * 0.5, 1.35, 0.65, t + sd * 0.5);
      rampPan3D(hpnG, pEnd, 0.45, -1.05, t + sd);
      g.connect(hpnG);
      if (musDelSend) { var dgH = a.createGain(); dgH.gain.value = 0.46; g.connect(dgH); dgH.connect(musDelSend); gClean.push(dgH); }
    } else {
      var tap = g;
      if (a.createStereoPanner && (Math.abs(pStart) > 0.01 || Math.abs(pEnd) > 0.01)) {
        var sp = a.createStereoPanner();
        sp.pan.setValueAtTime(pStart, t);
        sp.pan.linearRampToValueAtTime(pEnd, t + sd);
        g.connect(sp); tap = sp; gClean.push(sp);
      }
      tap.connect(bus);
      if (musRevSend) { var rg = a.createGain(); rg.gain.value = 0.68; tap.connect(rg); rg.connect(musRevSend); gClean.push(rg); }
      if (musDelSend) { var dg = a.createGain(); dg.gain.value = 0.46; tap.connect(dg); dg.connect(musDelSend); gClean.push(dg); }
    }
    bindCleanup(o1, gClean);
    o1.start(t); o2.start(t); vib.start(t);
    o1.stop(t + sd + 0.08); o2.stop(t + sd + 0.08); vib.stop(t + sd + 0.08);
  }
  function mSnareVoice(t, v, pan) {
    var a = AC; if (!a || !ensureMusBus()) return;
    var p0 = (pan || 0) * 1.25;
    var o = a.createOscillator(), og = a.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(215, t); o.frequency.exponentialRampToValueAtTime(118, t + 0.065);
    og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(v * 0.72, t + 0.002); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
    o.connect(og); musRoute(og, p0, 0.22, 0, o, t, t + 0.11, 0);
    var s = a.createBufferSource(), hp = a.createBiquadFilter(), lp = a.createBiquadFilter(), ng = a.createGain();
    s.buffer = stereoWidth() > 0 ? getStereoNoise(a) : getMusNoise(a); s.loop = true;
    hp.type = "highpass"; hp.frequency.value = 1400; lp.type = "lowpass"; lp.frequency.value = 5600;
    ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(v, t + 0.003); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.135);
    s.connect(hp); hp.connect(lp); lp.connect(ng); musRoute(ng, p0, 0.34, 0.12, s, t, t + 0.16, 0);
    o.start(t); o.stop(t + 0.11); s.start(t, Math.random() * 0.4); s.stop(t + 0.16);
  }
  function mSub808Voice(f, t, d, v, slideTo) {
    var a = AC; if (!a || !ensureMusBus() || !f) return;
    var sd = Math.max(0.18, d);
    var o1 = a.createOscillator(), o2 = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain();
    o1.type = "sine"; o2.type = "triangle";
    o1.frequency.setValueAtTime(f * 1.32, t); o1.frequency.exponentialRampToValueAtTime(f, t + 0.028);
    o2.frequency.setValueAtTime(f, t);
    if (slideTo && slideTo > 24) {
      o1.frequency.setValueAtTime(f, t + sd * 0.62); o1.frequency.exponentialRampToValueAtTime(slideTo, t + sd * 0.96);
      o2.frequency.setValueAtTime(f, t + sd * 0.62); o2.frequency.exponentialRampToValueAtTime(slideTo, t + sd * 0.96);
    }
    fl.type = "lowpass"; fl.frequency.setValueAtTime(240, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.009);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, v * 0.85), t + sd * 0.65); g.gain.exponentialRampToValueAtTime(0.0001, t + sd);
    o1.connect(g); o2.connect(fl); fl.connect(g);
    musRoute(g, 0, 0.05, 0, o1, t, t + sd + 0.05, 0);
    o1.start(t); o2.start(t); o1.stop(t + sd + 0.05); o2.stop(t + sd + 0.05);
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
    if (tr === "royalsymphony") {     /* FLAGSHIP · Royal Symphony: stereo cinema orchestra + concert grand piano + 8D gliding lead (8-bar) */
      var RS = [
        [73.42,  [146.83, 220, 293.66, 369.99, 440],    [587.33, 739.99, 659.25, 587.33], [587.33, 659.25, 739.99, 880]],
        [69.30,  [138.59, 220, 277.18, 329.63, 440],    [554.37, 659.25, 587.33, 440],    [554.37, 659.25, 880, 739.99]],
        [61.74,  [123.47, 185, 246.94, 293.66, 369.99], [493.88, 587.33, 659.25, 587.33], [493.88, 587.33, 739.99, 659.25]],
        [98.00,  [196, 246.94, 293.66, 369.99, 440],    [587.33, 739.99, 880, 739.99],    [587.33, 739.99, 880, 987.77]],
        [82.41,  [164.81, 246.94, 293.66, 392, 493.88], [659.25, 783.99, 739.99, 659.25], [659.25, 739.99, 783.99, 987.77]],
        [73.42,  [146.83, 220, 293.66, 369.99, 493.88], [739.99, 880, 739.99, 659.25],    [587.33, 739.99, 880, 1174.66]],
        [98.00,  [196, 246.94, 329.63, 392, 493.88],    [783.99, 739.99, 659.25, 587.33], [587.33, 659.25, 783.99, 880]],
        [55.00,  [110, 220, 277.18, 329.63, 440],       [659.25, 587.33, 554.37, 440],    [554.37, 659.25, 739.99, 880]]
      ][n % 8];
      var rsDir = n % 2 === 0 ? 1 : -1;
      mStringsVoice(RS[1].slice(0, 4), at(0), 3.85 * r, 0.024, n % 8 >= 4 ? 2150 : 1650, 0.86);
      RS[1].forEach(function (f, k) {
        mGrandPianoVoice(f, at(0.03 + k * 0.04), 2.2 * r, 0.038, (-0.44 + k * 0.22) * rsDir);
        mGrandPianoVoice(f, at(1.83 + k * 0.035), 1.65 * r, 0.030, (0.44 - k * 0.22) * rsDir);
      });
      for (i = 0; i < 8; i++) {
        mHarpVoice(RS[3][i % 4] * (i >= 4 ? 1 : 0.5), at(i * 0.45), 1.05 * r, 0.036, (-0.62 + (i / 7) * 1.24) * rsDir);
      }
      [0, 0.9, 1.8, 2.7].forEach(function (b, k) {
        var fLead = RS[2][k], pFrom = (k % 2 === 0 ? -0.58 : 0.58) * rsDir, pTo = -pFrom * 0.7;
        mGlideLeadVoice(fLead, at(b), 0.92 * r, 0.044, pFrom, pTo, k > 0 ? RS[2][k - 1] : 0, "triangle");
      });
      if (n % 2 === 1) mBellVoice(RS[2][1] * 2, at(3.15), 1.6 * r, 0.022, 0.54 * rsDir);
      mSub808Voice(RS[0], at(0), 1.75 * r, 0.11); mSub808Voice(RS[0] * 1.5, at(1.8), 1.65 * r, 0.088);
      mKickVoice(at(0), 0.135); mKickVoice(at(1.8), 0.115);
      mRimVoice(at(0.9), 0.040, 0.36); mSnareVoice(at(2.7), 0.048, -0.24);
      for (i = 0; i < 8; i++) mHatVoice(at(i * 0.45), i % 2 ? 0.018 : 0.011, i === 7, i % 2 ? 0.42 : -0.42);
    } else if (tr === "midnightlofi") { /* FLAGSHIP · Midnight Lo-Fi 3D: vinyl rain + neo-soul Rhodes + concert piano + 808 + 8D flute (8-bar) */
      var ML = [
        [87.31,  [174.61, 220, 261.63, 329.63, 392],    [523.25, 659.25, 587.33, 523.25]],
        [82.41,  [164.81, 196, 246.94, 293.66, 392],    [493.88, 587.33, 523.25, 440]],
        [73.42,  [146.83, 174.61, 220, 261.63, 329.63], [440, 523.25, 659.25, 587.33]],
        [65.41,  [130.81, 196, 246.94, 293.66, 329.63], [523.25, 493.88, 440, 392]],
        [58.27,  [174.61, 233.08, 293.66, 349.23, 440], [587.33, 698.46, 659.25, 523.25]],
        [55.00,  [164.81, 220, 261.63, 329.63, 392],    [523.25, 659.25, 587.33, 493.88]],
        [98.00,  [196, 233.08, 293.66, 349.23, 440],    [587.33, 523.25, 466.16, 440]],
        [65.41,  [130.81, 174.61, 220, 233.08, 293.66], [523.25, 587.33, 659.25, 523.25]]
      ][n % 8];
      mRainBed(at(0), 3.78 * r, 0.019);
      mPadVoice(ML[1].slice(0, 4), at(0), 3.75 * r, 0.017, 1080, 0.76);
      ML[1].forEach(function (f, k) {
        mRhodesVoice(f, at(0.03 + k * 0.036), 2.15 * r, 0.036, -0.52 + k * 0.26);
        mGrandPianoVoice(f, at(2.025 + k * 0.03), 1.5 * r, 0.028, 0.50 - k * 0.25);
      });
      [0.45, 1.35, 2.25, 3.15].forEach(function (b, k) {
        var fM = ML[2][k];
        if (k % 2 === 0) mGrandPianoVoice(fM * (n % 8 >= 4 ? 2 : 1), at(b), 1.15 * r, 0.038, k === 0 ? -0.46 : 0.46);
        else mGlideLeadVoice(fM, at(b), 0.95 * r, 0.034, k === 1 ? -0.55 : 0.55, k === 1 ? 0.55 : -0.55, ML[2][k - 1], "sine");
      });
      mSub808Voice(ML[0], at(0), 1.55 * r, 0.12); mSub808Voice(ML[0], at(1.575), 0.65 * r, 0.10, ML[0] * 1.12);
      mSub808Voice(ML[0] * 1.5, at(2.475), 1.05 * r, 0.095);
      mKickVoice(at(0), 0.155); mKickVoice(at(1.575), 0.115); mKickVoice(at(2.25), 0.13);
      mSnareVoice(at(0.9), 0.068, 0.22); mSnareVoice(at(2.7), 0.072, -0.22);
      mRimVoice(at(3.375), 0.034, 0.42);
      for (i = 0; i < 8; i++) mHatVoice(at(i * 0.45 + (i % 2 ? 0.035 : 0)), i % 2 ? 0.024 : 0.015, i === 7, i % 2 ? 0.48 : -0.48);
    } else if (tr === "bollywoodglow") { /* FLAGSHIP · Desi Royal 3D: orchestral strings + stereo santoor + 8D flute & sitar + tabla/dhol (8-bar) */
      var BG = [293.66, 329.63, 369.99, 415.30, 440, 493.88, 554.37, 587.33];
      var BGP = [
        [0, 2, 4, 5, 4, 2, 3, 2], [4, 5, 7, 6, 5, 4, 2, 0],
        [2, 4, 5, 7, 5, 4, 3, 2], [4, 3, 2, 1, 0, 2, 4, 2],
        [0, 4, 6, 7, 6, 5, 4, 2], [5, 6, 7, 5, 4, 3, 2, 1],
        [2, 3, 4, 6, 7, 6, 4, 2], [5, 4, 2, 1, 0, 1, 2, 0]
      ][n % 8];
      var bgRoot = [73.42, 73.42, 98.00, 110.00, 73.42, 61.74, 98.00, 110.00][n % 8];
      mStringsVoice([bgRoot * 2, bgRoot * 3, 293.66, 440], at(0), 3.85 * r, 0.022, 1620, 0.84);
      for (i = 0; i < 8; i++) {
        var sf0 = BG[BGP[i]];
        mHarpVoice(sf0 * (i % 4 === 3 ? 2 : 1), at(i * 0.45), 0.72 * r, 0.044, -0.60 + (i / 7) * 1.20);
        if (i % 2 === 1) mPluckVoice(sf0, at(i * 0.45 + 0.02), 0.45 * r, 0.032, i % 4 === 1 ? 0.54 : -0.54);
      }
      /* 8D call & response: Bansuri sweeps L->R on beats 1 & 2, Sitar answers R->L on beats 3 & 4 */
      mFluteVoice(BG[BGP[0]], at(0.02), 0.95 * r, 0.056, -0.54, BG[BGP[0]] * 0.94);
      mGlideLeadVoice(BG[BGP[2]], at(0.92), 0.92 * r, 0.044, -0.52, 0.56, BG[BGP[0]], "sine");
      mSitarVoice(BG[BGP[4]], at(1.8), 0.95 * r, 0.058, 0.54, BG[BGP[3]]);
      mSitarVoice(BG[BGP[6]], at(2.7), 0.88 * r, 0.054, -0.46, BG[BGP[4]]);
      mSub808Voice(bgRoot, at(0), 1.65 * r, 0.105); mSub808Voice(bgRoot * 1.5, at(1.8), 1.5 * r, 0.088);
      /* stereo tabla + dholak groove */
      mTablaVoice(at(0), 108, 76, 0.145, -0.34); mKickVoice(at(0), 0.11);
      mTablaVoice(at(0.675), 293.66, 282, 0.068, 0.42);
      mTablaVoice(at(1.35), 104, 74, 0.125, -0.30);
      mTablaVoice(at(1.8), 108, 76, 0.14, -0.34); mKickVoice(at(1.8), 0.10);
      mTablaVoice(at(2.475), 329.63, 314, 0.072, 0.44);
      mRimVoice(at(2.925), 0.046, 0.38); mTablaVoice(at(3.15), 293.66, 284, 0.065, -0.26);
      if (n % 2 === 0) mBellVoice(1174.66, at(0), 1.8 * r, 0.022, 0.62);
    } else if (tr === "cyberdream") {   /* FLAGSHIP · Cyber Dream 8D: wide ping-pong synth arps + 8D gliding lead + punchy drums (8-bar) */
      var CD = [
        [65.41,  [261.63, 311.13, 392, 466.16], [523.25, 622.25, 783.99, 698.46]],
        [51.91,  [207.65, 261.63, 311.13, 392], [622.25, 587.33, 523.25, 466.16]],
        [77.78,  [233.08, 311.13, 349.23, 392], [587.33, 622.25, 783.99, 622.25]],
        [58.27,  [233.08, 293.66, 349.23, 440], [523.25, 587.33, 622.25, 587.33]],
        [87.31,  [261.63, 311.13, 349.23, 466.16],[698.46, 622.25, 587.33, 523.25]],
        [65.41,  [261.63, 311.13, 392, 523.25], [622.25, 783.99, 880, 783.99]],
        [51.91,  [207.65, 261.63, 349.23, 392], [698.46, 622.25, 523.25, 466.16]],
        [49.00,  [196, 261.63, 293.66, 392],    [587.33, 622.25, 698.46, 783.99]]
      ][n % 8];
      var cdDir = n % 2 === 0 ? 1 : -1;
      mStringsVoice(CD[1], at(0), 3.7 * r, 0.020, 2100, 0.78);
      for (i = 0; i < 16; i++) {
        var arpF = CD[1][i % 4] * (i % 8 >= 4 ? 2 : 1);
        var arpP = (i % 2 === 0 ? -0.66 : 0.66) * cdDir;
        mPluckVoice(arpF, at(i * 0.225), 0.28 * r, i % 4 === 0 ? 0.044 : 0.032, arpP);
      }
      [0, 0.9, 1.8, 2.7].forEach(function (b, k) {
        var p0 = (k % 2 === 0 ? -0.68 : 0.68) * cdDir;
        mGlideLeadVoice(CD[2][k], at(b), 0.85 * r, 0.046, p0, -p0, k > 0 ? CD[2][k - 1] : 0, "sawtooth");
        mKickVoice(at(b), 0.155);
      });
      for (i = 0; i < 8; i++) {
        mSub808Voice(CD[0] * (i % 2 === 1 ? 2 : 1), at(i * 0.45), 0.36 * r, i % 2 === 0 ? 0.125 : 0.088);
        mHatVoice(at(i * 0.45 + 0.225), 0.025, i === 7, i % 2 ? 0.48 : -0.48);
      }
      mSnareVoice(at(0.9), 0.075, 0.20); mSnareVoice(at(2.7), 0.078, -0.20);
    } else if (tr === "celestialharp") { /* FLAGSHIP · Celestial 8D: orbiting binaural-feel concert piano + harp + 8D bells + strings (8-bar) */
      var CH8 = [
        [98.00,  [196, 246.94, 293.66, 369.99, 440],    [587.33, 739.99, 880, 987.77, 880, 739.99, 587.33, 493.88]],
        [92.50,  [185, 220, 293.66, 369.99, 440],       [587.33, 659.25, 739.99, 880, 739.99, 659.25, 587.33, 440]],
        [82.41,  [164.81, 246.94, 293.66, 369.99, 392], [493.88, 587.33, 739.99, 783.99, 739.99, 587.33, 493.88, 392]],
        [65.41,  [130.81, 196, 246.94, 293.66, 329.63], [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392]],
        [110.00, [220, 261.63, 329.63, 392, 493.88],    [659.25, 783.99, 880, 987.77, 880, 783.99, 659.25, 523.25]],
        [82.41,  [164.81, 196, 246.94, 329.63, 392],    [587.33, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 493.88]],
        [65.41,  [130.81, 196, 246.94, 329.63, 392],    [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 523.25, 392]],
        [73.42,  [146.83, 220, 293.66, 392, 440],       [587.33, 739.99, 783.99, 880, 783.99, 739.99, 587.33, 440]]
      ][n % 8];
      var orbD = n % 2 === 0 ? 1 : -1;
      mStringsVoice(CH8[1], at(0), 4.1 * r, 0.022, n % 8 >= 4 ? 1780 : 1320, 0.90);
      mSub808Voice(CH8[0] / 2 < 45 ? CH8[0] : CH8[0] / 2, at(0), 3.85 * r, 0.088);
      for (i = 0; i < 8; i++) {
        var oPan = Math.sin((i / 7) * Math.PI - Math.PI / 2) * 0.78 * orbD;
        mGrandPianoVoice(CH8[2][i] * 0.5, at(i * 0.45), 1.45 * r, 0.042, oPan);
        mHarpVoice(CH8[2][i], at(i * 0.45 + 0.08), 1.55 * r, 0.044, -oPan);
        if (i === 2 || i === 6) mBellVoice(CH8[2][i] * 2, at(i * 0.45 + 0.22), 1.9 * r, 0.024, oPan);
      }
      mGlideLeadVoice(CH8[2][3], at(0.45), 1.45 * r, 0.036, -0.74 * orbD, 0.74 * orbD, CH8[2][1], "sine");
      mGlideLeadVoice(CH8[2][5], at(2.25), 1.45 * r, 0.036, 0.74 * orbD, -0.74 * orbD, CH8[2][3], "sine");
    } else if (tr === "tropicalhouse") { /* FLAGSHIP · Sunset House 3D: upbeat 4-on-floor tropical house + stereo marimba/plucks + 8D flute hook (8-bar) */
      var TH = [
        [87.31,  [174.61, 220, 261.63, 329.63], [523.25, 659.25, 587.33, 523.25]],
        [98.00,  [196, 246.94, 293.66, 392],    [587.33, 783.99, 659.25, 587.33]],
        [110.00, [220, 261.63, 329.63, 392],    [659.25, 783.99, 880, 659.25]],
        [82.41,  [164.81, 196, 246.94, 329.63], [587.33, 659.25, 523.25, 493.88]],
        [87.31,  [174.61, 220, 261.63, 349.23], [698.46, 659.25, 587.33, 523.25]],
        [98.00,  [196, 246.94, 293.66, 440],    [783.99, 659.25, 587.33, 493.88]],
        [65.41,  [130.81, 196, 261.63, 329.63], [523.25, 659.25, 783.99, 659.25]],
        [98.00,  [196, 246.94, 293.66, 392],    [659.25, 587.33, 493.88, 440]]
      ][n % 8];
      mPadVoice(TH[1], at(0), 3.65 * r, 0.017, 1380, 0.70);
      /* syncopated tropical house pluck + marimba bounce (L/R alternating) */
      [0, 0.675, 1.35, 1.8, 2.475, 3.15].forEach(function (b, k) {
        var panT = k % 2 === 0 ? -0.52 : 0.52;
        TH[1].forEach(function (f, j) { mPluckVoice(f * 2, at(b + j * 0.012), 0.36 * r, 0.025, panT * (j % 2 ? 0.7 : 1)); });
        mKalimbaVoice(TH[2][k % 4], at(b + 0.225), 0.52 * r, 0.058, -panT);
      });
      /* soaring 8D tropical flute melody */
      mGlideLeadVoice(TH[2][0], at(0.225), 0.78 * r, 0.044, -0.60, 0.52, TH[2][3], "sine");
      mGlideLeadVoice(TH[2][1], at(1.125), 0.78 * r, 0.046, 0.56, -0.56, TH[2][0], "sine");
      mFluteVoice(TH[2][2], at(2.025), 0.85 * r, 0.050, 0.42, TH[2][1]);
      mGlideLeadVoice(TH[2][3], at(2.925), 0.72 * r, 0.044, 0.52, -0.58, TH[2][2], "sine");
      /* deep warm house 4-on-floor + snappy stereo claps */
      [0, 0.9, 1.8, 2.7].forEach(function (b, k) {
        mKickVoice(at(b), 0.16);
        mSub808Voice(TH[0], at(b + 0.45), 0.38 * r, 0.115);
        mHatVoice(at(b + 0.45), 0.028, k === 3, k % 2 ? 0.48 : -0.48);
      });
      mSnareVoice(at(0.9), 0.068, 0.26); mRimVoice(at(0.9), 0.044, -0.34);
      mSnareVoice(at(2.7), 0.072, -0.26); mRimVoice(at(2.7), 0.044, 0.34);
    } else if (tr === "oceanwaves") {        /* NEW · Ocean Breeze: rolling stereo surf + silky Rhodes + airy bamboo flute (8-bar) */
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
    if (P.mute || document.hidden || (+P.volume === 0)) return false;
    var p = pan != null ? pan : 0, px = panX(p);
    if (!audioDynOn()) return playSfx("move", p);
    var a = audio(); if (!a) return false;
    return whenAudioReady(a, function () {
      try {
        var f = PENTA_HZ[Math.max(0, stepIdx | 0) % PENTA_HZ.length];
        var hopElev = Math.min(0.65, (stepIdx | 0) * 0.08);
        tone(f, 78, "triangle", 0.145, 0, 0, pos3(p, 0, hopElev, 0), 0.16);
        tone(f * 1.5, 58, "sine", 0.06, 26, 0, pos3(p, px >= 0 ? -0.1 : 0.1, hopElev + 0.35, 0), 0.22);
      } catch (e) { }
    });
  }
  function hbPulse() {
    if (!agEndgame || !audioDynOn() || P.mute || agPaused || document.hidden || !document.documentElement.classList.contains("ag-game-on")) return;
    var a = AC; if (!a || a.state !== "running") return;
    try { tone(92, 95, "sine", 0.09, 0, 62, 0, 0.10); tone(78, 120, "sine", 0.075, 195, 52, 0, 0.10); } catch (e) { }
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
  setInterval(function () { if (!AC || document.hidden) return; if (musT || musBus || musPrev() || (+P.music > 0 && document.documentElement.classList.contains("ag-game-on"))) musicSync(); }, 1000);
  var forcePack = null, NOISE = null;
  var PARTIAL_PK = { velvet: 1, glass: 1, cyber: 1, zenbell: 1, sitar: 1, raindrop: 1, harp: 1, toy: 1, royal: 1, marimba: 1, tabla: 1, jungle: 1, bubble: 1, cartoon: 1, spooky: 1 };
  function sfxRoute(src, pan, revAmt, endSrc, tStart, tEnd, opts) {
    var a = AC; if (!a || !MASTER) return;
    var clean = [src], o = opts || {};
    var px = panX(pan), py = panY(pan) || stingerElev || 0, pz = panZ(pan);
    var ra = revAmt == null ? 0.16 : revAmt;
    var useHrtf = atmosHrtfOn() && !o.noHrtf && !o.wideStereo && (Math.abs(px) > 0.02 || Math.abs(py) > 0.08 || Math.abs(pz + 1.1) > 0.14);
    var routedHrtf = false;
    if (useHrtf) {
      var hpn = acquireHrtf(a, SFX_HRTF_POOL, 12, MASTER, null, 0, tStart, tEnd);
      if (hpn) {
        setPan3D(hpn, px, py, pz, tStart);
        src.connect(hpn);
        if (ra > 0 && SFX_REV) {
          var rgh = a.createGain(); rgh.gain.value = ra;
          src.connect(rgh); rgh.connect(SFX_REV); clean.push(rgh);
        }
        routedHrtf = true;
      }
    }
    if (!routedHrtf) {
      var tap = src;
      var pn = createPannerNode(a, px);
      if (pn) { src.connect(pn); tap = pn; clean.push(pn); }
      tap.connect(MASTER);
      if (ra > 0 && SFX_REV) {
        var rg = a.createGain(); rg.gain.value = ra;
        tap.connect(rg); rg.connect(SFX_REV); clean.push(rg);
      }
    }
    /* Atmos Height Dome send for elevated objects */
    if (isAtmos() && SFX_DOME && py > 0.18) {
      var dg = a.createGain();
      dg.gain.value = Math.min(0.65, 0.14 + py * 0.24);
      src.connect(dg); dg.connect(SFX_DOME); clean.push(dg);
    }
    if (endSrc) bindCleanup(endSrc, clean);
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
    var isPerc = (ms || 0) <= 45;
    if (isPerc) d = Math.min(d, 0.085);
    var maxF = Math.min(18000, (a.sampleRate || 44100) * 0.45);
    for (i = 0; i < parts.length; i++) {
      p = parts[i]; dd = isPerc ? Math.min(d * p[3], 0.105) : (d * p[3]);
      var f0p = Math.max(20, Math.min(maxF, f * p[0]));
      o = a.createOscillator(); g = a.createGain(); o.type = p[1]; o.frequency.setValueAtTime(f0p, t);
      if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, Math.min(maxF, to * p[0])), t + dd);
      pv = Math.max(v * p[2] * gm, 0.0002);
      var attP = Math.min(0.008, dd * 0.35);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pv, t + attP); g.gain.exponentialRampToValueAtTime(0.0001, t + dd);
      o.connect(g);
      var widePk = (pk === "velvet" || pk === "glass" || pk === "cyber" || pk === "zenbell" || pk === "sitar" || pk === "raindrop");
      var spreadAmt = widePk ? 0.28 : 0.14;
      var dxP = parts.length > 1 && i > 0 ? (i % 2 ? spreadAmt : -spreadAmt) : 0;
      var dyP = (i > 0 && widePk) ? 0.28 : 0;
      var pSpread = pos3(pan, dxP, dyP, 0);
      sfxRoute(g, pSpread, revAmt != null ? revAmt : (pk === "zenbell" || pk === "glass" || pk === "velvet" || pk === "royal" || pk === "harp" || pk === "spooky" ? 0.36 : 0.20), o, t, t + dd + 0.04, { noHrtf: f0p < 145 });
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
    sfxRoute(g, pan || 0, revAmt != null ? revAmt : 0.20, s0, t, t + d + 0.05, { wideStereo: !!(wideStereo && stereoWidth() > 0) });
    s0.start(t, Math.random() * 0.4); s0.stop(t + d + 0.05);
  }
  function RP(pk, f, ms, type, vol, delay, to, pan, revAmt) { forcePack = pk; try { tone(f, ms, type, vol, delay, to, pan, revAmt); } finally { forcePack = null; } }
  function R(f, ms, type, vol, delay, to, pan, revAmt) { RP("arcade", f, ms, type, vol, delay, to, pan, revAmt); }   /* raw voice: ignores the chosen sound pack */
  function panInterp(pArg, u, y0, y1) {
    var a0 = Array.isArray(pArg) ? pArg[0] : pArg, a1 = Array.isArray(pArg) ? pArg[1] : pArg;
    var x0 = panX(a0), x1 = Array.isArray(pArg) ? panX(a1) : (x0 + 0.36), xStart = Array.isArray(pArg) ? x0 : (x0 - 0.18);
    var z0 = panZ(a0), z1 = Array.isArray(pArg) ? panZ(a1) : z0;
    var py0 = y0 != null ? y0 : panY(a0), py1 = y1 != null ? y1 : panY(a1);
    return { x: xStart + (x1 - xStart) * u, y: py0 + (py1 - py0) * u, z: z0 + (z1 - z0) * u };
  }
  var PENT5 = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1568, 1760];
  var LADDER_SND = {
    crystal: function (p) {
      var C0 = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98, 1975.53, 2093];
      for (var i = 0; i < C0.length; i++) RP("glass", C0[i], 280, "sine", 0.11, i * 105, 0, panInterp(p, i / 8, -0.25, 1.85), 0.40);
      RP("glass", 1046.5, 480, "sine", 0.10, 980, 0, pos3(panInterp(p, 1, -0.25, 1.95), -0.32, 0.15, 0), 0.44);
      RP("glass", 1567.98, 480, "sine", 0.10, 980, 0, pos3(panInterp(p, 1, -0.25, 1.95), 0.32, 0.15, 0), 0.44);
    },
    flute: function (p) {
      var F0 = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      for (var i = 0; i < F0.length; i++) {
        var pi = panInterp(p, i / 7, -0.2, 1.75);
        R(F0[i], 190, "sine", 0.14, i * 130, F0[i] * 1.03, pi, 0.36);
        R(F0[i] * 2, 130, "triangle", 0.035, i * 130 + 12, 0, pos3(pi, i % 2 ? -0.18 : 0.18, 0.25, 0), 0.38);
      }
      noise(420, 0.04, 100, 2200, 4200, 2.2, "bandpass", panInterp(p, 0.5, 0.4, 1.5), true, 0.32);
      R(1046.5, 420, "sine", 0.14, 1060, 0, panInterp(p, 1, -0.2, 1.95), 0.44);
    },
    cyber: function (p) {
      for (var i = 0; i < 8; i++) RP("cyber", 260 * Math.pow(1.18, i), 130, "sawtooth", 0.095, i * 110, 260 * Math.pow(1.18, i + 1), panInterp(p, i / 7, -0.25, 1.85), 0.30);
      noise(850, 0.11, 80, 650, 5800, 1.3, "bandpass", panInterp(p, 0.55, 0.3, 1.6), true, 0.34);
      RP("cyber", 1046.5, 360, "triangle", 0.11, 900, 1568, pos3(panInterp(p, 1, -0.25, 1.95), -0.25, 0.1, 0), 0.38);
      RP("cyber", 1054, 360, "sine", 0.11, 900, 1576, pos3(panInterp(p, 1, -0.25, 1.95), 0.25, 0.1, 0), 0.38);
    },
    harp: function (p) { for (var i = 0; i < 10; i++) RP("harp", PENT5[i], 320, "triangle", 0.13, i * 115, 0, panInterp(p, i / 9, -0.25, 1.85), 0.34); RP("harp", 3136, 520, "sine", 0.08, 1230, 0, panInterp(p, 1, -0.25, 2.05), 0.42); },
    xylo: function (p) { var X = [392, 440, 493.88, 523.25, 587.33, 659.25, 739.99, 783.99]; for (var i = 0; i < 8; i++) RP("marimba", X[i], 200, "sine", 0.16, i * 150, 0, panInterp(p, i / 7, -0.2, 1.75), 0.24); RP("marimba", 1046.5, 400, "sine", 0.16, 1250, 0, pos3(panInterp(p, 1, -0.2, 1.9), -0.16, 0.1, 0), 0.3); RP("marimba", 1318.5, 400, "sine", 0.12, 1250, 0, pos3(panInterp(p, 1, -0.2, 1.9), 0.16, 0.1, 0), 0.3); },
    bamboo: function (p) { for (var i = 0; i < 7; i++) { var pi = panInterp(p, i / 6, -0.2, 1.65); RP("wood", 260 + i * 55, 70, "triangle", 0.17, i * 170, 0, pi, 0.2); noise(40, 0.1, i * 170, 1800, 900, 3, "bandpass", pi, false, 0.16); } RP("wood", 700, 160, "triangle", 0.18, 1250, 0, panInterp(p, 1, -0.2, 1.85), 0.28); },
    magic: function (p) { var S0 = [0, 4, 7, 12, 16, 19, 24, 28, 31, 36]; for (var i = 0; i < S0.length; i++) RP("royal", 523.25 * Math.pow(2, S0[i] / 12), 260, "sine", 0.07, i * 105, 0, panInterp(p, i / 9, -0.2, 1.95), 0.42); noise(700, 0.05, 900, 6000, 10000, 1, "highpass", panInterp(p, 1, 0.5, 2.0), true, 0.36); },
    boing: function (p) { R(220, 420, "triangle", 0.2, 0, 880, panInterp(p, 0, -0.25, 1.7), 0.2); R(440, 320, "sine", 0.12, 380, 1320, panInterp(p, 0.5, -0.25, 1.7), 0.25); R(1760, 160, "sine", 0.1, 760, 2200, panInterp(p, 1, -0.25, 1.9), 0.32); },
    whoosh: function (p) { noise(1100, 0.22, 0, 400, 5000, 0.8, "bandpass", panInterp(p, 0.5, 0, 1.8), true, 0.3); R(300, 1000, "sine", 0.07, 0, 1600, panInterp(p, 0.7, 0, 1.9), 0.28); },
    fanfare: function (p) { [392, 523.25, 659.25].forEach(function (f, k) { var pk0 = panInterp(p, k / 2, 0, 1.65); R(f, 140, "sawtooth", 0.07, k * 150, 0, pk0, 0.24); R(f * 2, 140, "square", 0.025, k * 150, 0, pk0, 0.2); }); R(784, 520, "sawtooth", 0.09, 450, 0, pos3(panInterp(p, 1, 0, 1.85), -0.22, 0.15, 0), 0.35); R(1568, 520, "square", 0.03, 450, 0, pos3(panInterp(p, 1, 0, 1.85), 0.22, 0.15, 0), 0.35); R(523.25, 520, "sawtooth", 0.05, 450, 0, panInterp(p, 1, 0, 1.9), 0.35); }
  };
  /* snake attack = strike (bite) -> crunch (chomp) -> gulp descending below tabletop (swallow) */
  var SNAKE_SND = {
    thunder: {
      bite: function (p) {
        noise(260, 0.28, 0, 4800, 900, 0.7, "bandpass", pos3(p, -0.30, 0.65, 0.2), true, 0.38);
        R(1850, 110, "sawtooth", 0.09, 0, 180, pos3(p, 0.30, 0.75, 0.25), 0.32);
      },
      chomp: function (p) {
        R(96, 360, "triangle", 0.24, 0, 38, pos3(p, 0, 0.1, 0.35), 0.34);
        noise(420, 0.22, 20, 420, 110, 0.9, "lowpass", pos3(p, 0, 0.1, 0.3), true, 0.40);
      },
      swallow: function (p) {
        noise(680, 0.14, 0, 380, 95, 0.8, "lowpass", panInterp(p, 0.4, 0.55, -1.3), true, 0.42);
        R(140, 480, "sine", 0.18, 0, 46, panInterp(p, 0.25, 0.55, -1.3), 0.34);
        R(110, 420, "triangle", 0.12, 260, 42, panInterp(p, 0.85, 0.55, -1.3), 0.36);
      }
    },
    venom: {
      bite: function (p) {
        noise(360, 0.22, 0, 3200, 7400, 1.4, "bandpass", pos3(p, -0.24, 0.45, 0.3), true, 0.30);
        R(1320, 180, "sawtooth", 0.08, 20, 380, pos3(p, 0.24, 0.45, 0.3), 0.26);
      },
      chomp: function (p) {
        noise(280, 0.20, 0, 2600, 6200, 1.8, "bandpass", pos3(p, 0, 0.2, 0.35), true, 0.28);
        for (var i = 0; i < 3; i++) RP("raindrop", 320 + i * 90, 90, "sine", 0.13, i * 65, 580 + i * 110, pos3(p, (i - 1) * 0.22, 0.25, 0.3), 0.24);
      },
      swallow: function (p) {
        for (var i = 0; i < 5; i++) RP("raindrop", 540 - i * 75, 115, "sine", 0.13, i * 125, 220 - i * 25, panInterp(p, i / 4, 0.55, -1.35), 0.28);
        noise(540, 0.10, 40, 2400, 700, 1.5, "bandpass", panInterp(p, 0.6, 0.55, -1.35), true, 0.28);
      }
    },
    shadow: {
      bite: function (p) {
        noise(380, 0.16, 0, 1600, 4200, 1.6, "bandpass", pos3(p, -0.34, 0.6, 0.4), true, 0.40);
        RP("zenbell", 466.16, 360, "sine", 0.10, 0, 311.13, pos3(p, 0.34, 0.6, 0.4), 0.42);
      },
      chomp: function (p) {
        RP("zenbell", 155.56, 320, "triangle", 0.18, 0, 82.41, pos3(p, -0.22, 0.1, 0.35), 0.36);
        RP("zenbell", 164.81, 320, "sine", 0.15, 30, 77.78, pos3(p, 0.22, 0.1, 0.35), 0.36);
      },
      swallow: function (p) {
        [311.13, 277.18, 233.08, 155.56].forEach(function (f, i) {
          RP("zenbell", f, 260, "sine", 0.12, i * 145, f * 0.86, panInterp(p, i / 3, 0.6, -1.4), 0.40);
        });
      }
    },
    hiss: {
      bite: function (p) { noise(520, 0.24, 0, 3500, 7500, 0.6, "bandpass", pos3(p, 0, 0.35, 0.35), true, 0.24); R(1800, 60, "square", 0.05, 0, 900, pos3(p, 0, 0.35, 0.35), 0.16); },
      chomp: function (p) { R(260, 90, "square", 0.18, 0, 80, pos3(p, 0, 0.1, 0.35), 0.18); noise(130, 0.2, 0, 1800, 400, 1.2, "bandpass", pos3(p, 0, 0.1, 0.35), false, 0.2); },
      swallow: function (p) { R(300, 420, "sine", 0.14, 0, 110, panInterp(p, 0.2, 0.55, -1.3), 0.22); R(210, 300, "sine", 0.12, 320, 90, panInterp(p, 0.8, 0.55, -1.3), 0.22); noise(500, 0.08, 0, 1500, 600, 0.8, "bandpass", panInterp(p, 0.5, 0.55, -1.3), true, 0.2); }
    },
    cartoon: {
      bite: function (p) { R(900, 260, "sine", 0.14, 0, 200, pos3(p, 0, 0.4, 0.25), 0.2); R(1200, 120, "triangle", 0.08, 0, 300, pos3(p, 0, 0.5, 0.25), 0.2); },
      chomp: function (p) { R(130, 110, "square", 0.2, 0, 70, pos3(p, 0, 0.1, 0.3), 0.16); R(520, 80, "triangle", 0.14, 40, 260, pos3(p, 0, 0.2, 0.3), 0.2); },
      swallow: function (p) { R(500, 500, "triangle", 0.14, 0, 1100, panInterp(p, 0.4, 0.5, -1.3), 0.22); R(300, 90, "square", 0.1, 520, 200, panInterp(p, 0.9, 0.5, -1.3), 0.2); }
    },
    horror: {
      bite: function (p) { R(1500, 500, "sawtooth", 0.07, 0, 380, pos3(p, -0.22, 0.5, 0.3), 0.36); R(1507, 500, "sawtooth", 0.06, 0, 380, pos3(p, 0.22, 0.5, 0.3), 0.36); },
      chomp: function (p) { R(80, 260, "sawtooth", 0.2, 0, 40, pos3(p, 0, 0.1, 0.35), 0.24); noise(300, 0.2, 0, 500, 150, 1.5, "bandpass", pos3(p, 0, 0.1, 0.35), true, 0.3); },
      swallow: function (p) { R(70, 120, "sine", 0.2, 0, 50, panInterp(p, 0.2, 0.5, -1.35), 0.28); R(70, 120, "sine", 0.16, 220, 50, panInterp(p, 0.6, 0.5, -1.35), 0.28); R(60, 600, "sawtooth", 0.06, 500, 40, panInterp(p, 0.9, 0.5, -1.35), 0.36); }
    },
    growl: {
      bite: function (p) { R(95, 600, "sawtooth", 0.14, 0, 70, pos3(p, -0.18, 0.2, 0.3), 0.26); R(98.5, 600, "sawtooth", 0.12, 0, 72, pos3(p, 0.18, 0.2, 0.3), 0.26); },
      chomp: function (p) { R(150, 120, "square", 0.2, 0, 60, pos3(p, 0, 0.1, 0.35), 0.2); noise(140, 0.16, 0, 900, 300, 1, "bandpass", pos3(p, 0, 0.1, 0.35), false, 0.22); },
      swallow: function (p) { R(110, 700, "sawtooth", 0.1, 0, 55, panInterp(p, 0.3, 0.45, -1.3), 0.24); R(113, 700, "sawtooth", 0.08, 0, 56, panInterp(p, 0.7, 0.45, -1.3), 0.24); }
    },
    gulp: {
      bite: function (p) { R(600, 70, "sine", 0.15, 0, 900, pos3(p, 0, 0.35, 0.3), 0.2); R(900, 70, "sine", 0.1, 90, 1300, pos3(p, 0, 0.45, 0.3), 0.2); },
      chomp: function (p) { for (var i = 0; i < 3; i++) R(300, 60, "sine", 0.18, i * 80, 600, pos3(p, (i - 1) * 0.14, 0.1, 0.3), 0.18); },
      swallow: function (p) { for (var i = 0; i < 4; i++) R(420 - i * 60, 110, "sine", 0.16, i * 150, 160 - i * 20, panInterp(p, i / 3, 0.5, -1.35), 0.22); }
    },
    sting: {
      bite: function (p) { R(311, 380, "sawtooth", 0.09, 0, 300, pos3(p, -0.28, 0.45, 0.3), 0.32); R(330, 380, "sawtooth", 0.09, 0, 320, pos3(p, 0.28, 0.45, 0.3), 0.32); R(466, 380, "sawtooth", 0.07, 0, 440, pos3(p, 0, 0.55, 0.3), 0.32); },
      chomp: function (p) { R(110, 300, "sawtooth", 0.18, 0, 90, pos3(p, 0, 0.1, 0.35), 0.24); R(220, 300, "square", 0.1, 0, 170, pos3(p, 0, 0.15, 0.35), 0.24); },
      swallow: function (p) { R(330, 700, "sawtooth", 0.1, 0, 80, panInterp(p, 0.4, 0.5, -1.3), 0.28); R(165, 700, "square", 0.05, 0, 60, panInterp(p, 0.8, 0.5, -1.3), 0.28); }
    },
    zap: {
      bite: function (p) { R(2400, 160, "sawtooth", 0.08, 0, 300, pos3(p, 0, 0.55, 0.25), 0.22); noise(160, 0.2, 0, 5000, 1200, 2, "bandpass", pos3(p, 0, 0.55, 0.25), true, 0.22); },
      chomp: function (p) { R(1200, 120, "square", 0.12, 0, 150, pos3(p, 0, 0.2, 0.35), 0.2); R(90, 200, "sawtooth", 0.18, 0, 50, pos3(p, 0, 0.1, 0.35), 0.2); },
      swallow: function (p) { R(900, 600, "sawtooth", 0.09, 0, 100, panInterp(p, 0.3, 0.5, -1.3), 0.24); R(450, 600, "square", 0.05, 0, 60, panInterp(p, 0.8, 0.5, -1.3), 0.24); }
    }
  };
  var prevSfxT = [], lastCrowdAt = 0;
  function playCrowd(kind, pan) {
    if (P.mute || document.hidden || (+P.volume === 0) || P.crowdAudio === false) return false;
    var now = Date.now();
    if (now - lastCrowdAt < 650) return false;
    lastCrowdAt = now;
    var a = audio(); if (!a) return false;
    var p = panX(pan) * 0.4;
    return whenAudioReady(a, function () {
      try {
        if (kind === "gasp") {
          noise(310, 0.14, 0, 950, 2600, 2.0, "bandpass", { x: p - 0.55, y: 0.45, z: 0.75 }, true, 0.32);
          noise(240, 0.11, 55, 1800, 720, 1.8, "bandpass", { x: p + 0.55, y: 0.45, z: 0.75 }, true, 0.32);
          R(290, 240, "sine", 0.055, 20, 195, { x: p, y: 0.3, z: 0.9 }, 0.26);
        } else {
          /* Arena crowd surrounds the listener from rear-left, rear-right & overhead */
          noise(720, 0.12, 0, 750, 1950, 0.85, "bandpass", { x: p - 0.72, y: 0.65, z: 0.85 }, true, 0.38);
          noise(600, 0.10, 140, 1200, 2900, 1.0, "bandpass", { x: p + 0.72, y: 0.65, z: 0.85 }, true, 0.38);
          R(523.25, 160, "triangle", 0.052, 40, 659.25, { x: p - 0.65, y: 0.95, z: 0.65 }, 0.32);
          R(659.25, 220, "sine", 0.052, 150, 1046.5, { x: p + 0.65, y: 1.15, z: 0.65 }, 0.36);
        }
      } catch (e) { }
    });
  }
  /* ---------- Per-Board Stereo Stinger & Auto Voice Pack Engine v327 (MP3 Override + Musical Stingers + Opt-in TTS) ---------- */
  var BOARD_VOICE_MAP = {
    kingdom: "royal", gold: "royal", marble: "royal", steampunk: "royal",
    diwali: "desi", classic: "desi", wood: "desi", jade: "desi",
    cyber: "cyber", disco: "cyber", retro: "cyber", matrix: "cyber", galaxy: "cyber", toxic: "cyber",
    pirate: "pirate", reef: "pirate", raft: "pirate", ocean: "pirate", jungle: "pirate",
    egypt: "egypt", desert: "egypt", lava: "egypt",
    candy: "arcade", sweet: "arcade", sakura: "arcade", cloud: "arcade", autumn: "arcade",
    grass: "arcade", aurora: "arcade", glacier: "arcade", felt: "arcade", auto: "arcade"
  };
  function getActiveVoiceInfo(packOverride) {
    var sel = packOverride || P.voice || "auto";
    if (!has(VOICE_PACKS, sel)) sel = "auto";
    var b = (api && api.getBoard) ? api.getBoard() : getBoard();
    var bid = String((b && b.id) || "auto").split("_")[0] || "auto";
    var bName = (b && b.name && bid !== "auto") ? b.name : "Theme Match";
    if (sel === "off") return { isAuto: false, id: "off", boardId: bid, label: "Off", reason: "Muted" };
    if (sel === "auto") {
      var mapped = BOARD_VOICE_MAP[bid] || "arcade";
      return { isAuto: true, id: mapped, boardId: bid, label: nameOf(VOICE_PACKS, mapped) || mapped, reason: bName };
    }
    return { isAuto: false, id: sel, boardId: bid, label: nameOf(VOICE_PACKS, sel) || sel, reason: "Manual" };
  }

  /* Rich Per-Board 3D Atmos Musical Stingers (runs through WebAudio MASTER loudness, HRTF & Height Dome) */
  function stBurst(notes, wave, vol, stepMs, durMs, pan0, pan1, rev) {
    var n = notes.length, baseY = stingerElev || 0.7;
    for (var i = 0; i < n; i++) {
      var u = n > 1 ? i / (n - 1) : 0.5;
      var px = pan0 + (pan1 - pan0) * u;
      var py = baseY >= 0 ? (baseY * (0.45 + 0.7 * u)) : (baseY * (0.3 + 0.9 * u));
      R(notes[i], durMs, wave, vol, i * stepMs, 0, { x: px, y: py, z: -0.95 }, rev);
    }
  }
  function stChord(notes, wave, vol, delayMs, durMs, centerPan, spread, rev) {
    var n = notes.length, baseY = Math.max(1.35, stingerElev || 1.45);
    for (var i = 0; i < n; i++) {
      var u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
      R(notes[i], durMs, wave, vol, delayMs, 0, { x: centerPan + u * spread, y: baseY + (1 - Math.abs(u)) * 0.45, z: -0.55 }, rev);
    }
  }
  function playBoardStinger(pack, ev, pan) {
    var a = audio(); if (!a || !MASTER) return false;
    var runStinger = function () {
    var p = panX(pan);
    var fam = pack === "bengali" ? "desi" : pack;
    var isHi = (ev === "win" || ev === "double_ko" || ev === "home" || ev === "double_six" || ev === "test");
    if (isHi) duckMusic(ev === "win" ? 1500 : 850);
    stingerElev = (ev === "win" || ev === "home" || ev === "double_ko" || ev === "double_six") ? 1.55 :
      ((ev === "six" || ev === "ladder" || ev === "flute" || ev === "test") ? 1.05 :
      (ev === "shield_block" ? 0.8 : ((ev === "snake" || ev === "burn") ? -0.6 : 0.4)));
    try {
      if (fam === "royal") {
        /* 👑 Royal Palace: brass horn fanfare + regal chimes + kettle drum */
        if (ev === "six" || ev === "test") {
          stBurst([293.66, 369.99, 440, 587.33], "sawtooth", 0.055, 58, 175, p - 0.35, p + 0.35, 0.34);
          RP("royal", 1174.66, 340, "sine", 0.075, 185, 0, p + 0.25, 0.42);
        } else if (ev === "double_six") {
          stBurst([293.66, 369.99, 440, 587.33, 739.99], "sawtooth", 0.06, 50, 190, -0.45, 0.45, 0.36);
          RP("royal", 1479.98, 420, "sine", 0.085, 220, 0, 0.35, 0.44);
        } else if (ev === "capture" || ev === "double_ko") {
          R(98, 210, "sine", 0.22, 0, 52, p - 0.2, 0.24);
          stBurst(ev === "double_ko" ? [220, 293.66, 369.99, 440, 587.33] : [220, 329.63, 440], "sawtooth", 0.068, 52, 180, p - 0.35, p + 0.35, 0.34);
          if (ev === "double_ko") RP("royal", 1174.66, 460, "sine", 0.09, 240, 0, 0, 0.44);
        } else if (ev === "home" || ev === "win") {
          var wN = ev === "win" ? [293.66, 369.99, 440, 587.33, 739.99, 880] : [293.66, 440, 587.33, 739.99];
          stBurst(wN, "sawtooth", 0.058, 68, 210, -0.5, 0.5, 0.38);
          stChord([587.33, 739.99, 880, 1174.66], "triangle", 0.068, wN.length * 68, ev === "win" ? 560 : 340, 0, 0.55, 0.44);
        } else if (ev === "ladder" || ev === "flute") {
          stBurst([587.33, 659.25, 739.99, 880, 1174.66], "triangle", 0.082, 55, 210, -0.45, 0.45, 0.38);
        } else if (ev === "snake" || ev === "burn") {
          stBurst([369.99, 329.63, 293.66, 220], "sawtooth", 0.058, 72, 175, p + 0.3, p - 0.3, 0.34);
        } else if (ev === "shield_block") {
          RP("royal", 659.25, 290, "sine", 0.09, 0, 0, p - 0.25, 0.40);
          RP("royal", 987.77, 340, "sine", 0.085, 40, 0, p + 0.25, 0.42);
        }
      } else if (fam === "desi") {
        /* 🏏 Desi Festive & 🐯 Bengali Adda: sitar/santoor glissando + dhol bounce + temple bell */
        var bnBoost = pack === "bengali" ? 1.122 : 1;
        if (ev === "six" || ev === "test") {
          R(106, 150, "sine", 0.19, 0, 68, p - 0.26, 0.22);
          [523.25, 587.33, 659.25, 783.99].forEach(function (f, i) { RP("sitar", f * bnBoost, 190, "sawtooth", 0.075, i * 48, 0, p - 0.32 + i * 0.22, 0.32); });
          RP("royal", 1046.5 * bnBoost, 280, "sine", 0.065, 195, 0, p + 0.3, 0.40);
        } else if (ev === "double_six") {
          R(110, 140, "sine", 0.20, 0, 72, -0.35, 0.22); R(310, 95, "triangle", 0.11, 75, 275, 0.35, 0.24);
          [523.25, 659.25, 783.99, 880, 1046.5].forEach(function (f, i) { RP("sitar", f * bnBoost, 200, "sawtooth", 0.078, i * 46, 0, -0.44 + i * 0.22, 0.34); });
        } else if (ev === "capture" || ev === "double_ko") {
          R(112, 160, "sine", 0.23, 0, 66, -0.34, 0.22);
          R(315, 95, "triangle", 0.12, 65, 275, 0.36, 0.24);
          if (ev === "double_ko") { R(112, 160, "sine", 0.22, 140, 64, -0.34, 0.22); R(335, 105, "triangle", 0.12, 200, 290, 0.38, 0.26); }
          [659.25, 783.99, 1046.5].forEach(function (f, i) { RP("sitar", f * bnBoost, 220, "sawtooth", 0.075, 70 + i * 52, 0, -0.3 + i * 0.3, 0.34); });
        } else if (ev === "home" || ev === "win") {
          var dN = ev === "win" ? [523.25, 587.33, 659.25, 783.99, 880, 1046.5] : [523.25, 659.25, 783.99, 1046.5];
          dN.forEach(function (f, i) { RP("harp", f * bnBoost, 260, "triangle", 0.088, i * 55, 0, -0.48 + (i / (dN.length - 1)) * 0.96, 0.38); });
          R(108, 170, "sine", 0.20, 0, 70, -0.25, 0.22);
          RP("royal", 1046.5 * bnBoost, ev === "win" ? 560 : 360, "sine", 0.095, dN.length * 55, 0, 0, 0.44);
        } else if (ev === "ladder" || ev === "flute") {
          [523.25, 587.33, 659.25, 783.99, 1046.5].forEach(function (f, i) { R(f * bnBoost, 155, "sine", 0.095, i * 52, f * bnBoost * 1.03, -0.4 + i * 0.2, 0.36); });
        } else if (ev === "snake" || ev === "burn") {
          [440, 392, 349.23, 293.66].forEach(function (f, i) { RP("sitar", f, 165, "sawtooth", 0.068, i * 62, f * 0.92, p + 0.28 - i * 0.18, 0.30); });
        } else if (ev === "shield_block") {
          RP("zenbell", 880 * bnBoost, 320, "sine", 0.09, 0, 0, p - 0.22, 0.42);
          RP("royal", 1318.5 * bnBoost, 300, "sine", 0.075, 45, 0, p + 0.22, 0.42);
        }
      } else if (fam === "cyber") {
        /* 🤖 Cyber Sci-Fi: wide stereo synth arps + laser sweep + retro-futuristic chords */
        if (ev === "six" || ev === "test") {
          [523.25, 622.25, 783.99, 1046.5].forEach(function (f, i) { RP("cyber", f, 115, "sawtooth", 0.078, i * 44, f * 1.08, i % 2 ? 0.48 : -0.48, 0.32); });
        } else if (ev === "double_six") {
          [523.25, 622.25, 783.99, 932.33, 1046.5, 1244.5].forEach(function (f, i) { RP("cyber", f, 105, "sawtooth", 0.076, i * 38, f * 1.1, i % 2 ? 0.56 : -0.56, 0.34); });
        } else if (ev === "capture" || ev === "double_ko") {
          R(1680, 145, "sawtooth", 0.075, 0, 210, p - 0.32, 0.28);
          R(92, 190, "sine", 0.22, 35, 38, 0, 0.20);
          RP("cyber", 622.25, 175, "triangle", 0.088, 95, 932.33, p + 0.34, 0.34);
          if (ev === "double_ko") RP("cyber", 1046.5, 240, "sawtooth", 0.085, 175, 1567.98, 0, 0.38);
        } else if (ev === "home" || ev === "win") {
          var cN = ev === "win" ? [261.63, 311.13, 392, 523.25, 622.25, 783.99] : [392, 523.25, 622.25, 783.99];
          cN.forEach(function (f, i) { RP("cyber", f, 130, "sawtooth", 0.072, i * 48, f * 1.04, i % 2 ? 0.52 : -0.52, 0.34); });
          stChord([523.25, 783.99, 1046.5], "triangle", 0.072, cN.length * 48, ev === "win" ? 540 : 320, 0, 0.58, 0.42);
        } else if (ev === "ladder" || ev === "flute") {
          noise(240, 0.075, 0, 800, 5200, 1.4, "bandpass", 0, true, 0.32);
          [440, 587.33, 783.99, 1174.66].forEach(function (f, i) { RP("cyber", f, 110, "triangle", 0.082, i * 44, f * 1.15, -0.42 + i * 0.28, 0.34); });
        } else if (ev === "snake" || ev === "burn") {
          R(680, 260, "sawtooth", 0.075, 0, 135, p - 0.25, 0.30);
          R(520, 240, "square", 0.045, 75, 110, p + 0.25, 0.30);
        } else if (ev === "shield_block") {
          RP("glass", 783.99, 220, "sine", 0.095, 0, 1174.66, p - 0.28, 0.38);
          RP("glass", 1174.66, 260, "sine", 0.085, 55, 1567.98, p + 0.28, 0.40);
        }
      } else if (fam === "pirate") {
        /* 🏴‍☠️ Pirate Ocean: resonant brass ship bell + island steel-drum/marimba + cannon splash */
        if (ev === "six" || ev === "test") {
          [392, 493.88, 587.33, 783.99].forEach(function (f, i) { RP("marimba", f, 155, "sine", 0.12, i * 52, 0, p - 0.34 + i * 0.22, 0.28); });
          RP("royal", 1174.66, 300, "sine", 0.078, 185, 0, p + 0.26, 0.40);
        } else if (ev === "double_six") {
          [392, 493.88, 587.33, 783.99, 987.77].forEach(function (f, i) { RP("marimba", f, 155, "sine", 0.125, i * 46, 0, -0.46 + i * 0.23, 0.30); });
          RP("royal", 1567.98, 360, "sine", 0.085, 220, 0, 0.34, 0.42);
        } else if (ev === "capture" || ev === "double_ko") {
          R(94, 190, "sine", 0.24, 0, 42, p, 0.26);
          noise(180, 0.14, 10, 1400, 420, 1.0, "bandpass", p, true, 0.30);
          RP("royal", 880, 320, "sine", 0.09, 95, 0, p - 0.28, 0.40);
          if (ev === "double_ko") RP("royal", 1174.66, 380, "sine", 0.095, 195, 0, p + 0.28, 0.42);
        } else if (ev === "home" || ev === "win") {
          var pN = ev === "win" ? [392, 493.88, 587.33, 783.99, 987.77, 1174.66] : [392, 587.33, 783.99, 987.77];
          pN.forEach(function (f, i) { RP("marimba", f, 185, "sine", 0.12, i * 54, 0, -0.48 + (i / (pN.length - 1)) * 0.96, 0.32); });
          RP("royal", 1174.66, ev === "win" ? 540 : 340, "sine", 0.095, pN.length * 54, 0, -0.22, 0.42);
          RP("royal", 1567.98, ev === "win" ? 540 : 340, "sine", 0.085, pN.length * 54 + 45, 0, 0.22, 0.44);
        } else if (ev === "ladder" || ev === "flute") {
          [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { RP("raindrop", f, 150, "sine", 0.105, i * 52, f * 1.25, -0.4 + i * 0.26, 0.34); });
        } else if (ev === "snake" || ev === "burn") {
          noise(240, 0.11, 0, 1800, 480, 1.1, "bandpass", p, true, 0.28);
          [392, 349.23, 293.66, 220].forEach(function (f, i) { RP("marimba", f, 145, "sine", 0.11, i * 58, 0, p + 0.25 - i * 0.16, 0.26); });
        } else if (ev === "shield_block") {
          RP("royal", 739.99, 320, "sine", 0.10, 0, 0, p - 0.25, 0.40);
          RP("royal", 1108.73, 340, "sine", 0.08, 40, 0, p + 0.25, 0.42);
        }
      } else if (fam === "egypt") {
        /* 🏺 Pharaoh Mystic: Phrygian oud/sitar run + resonant temple gong + desert brass */
        if (ev === "six" || ev === "test") {
          [293.66, 311.13, 369.99, 440, 587.33].forEach(function (f, i) { RP("sitar", f, 195, "sawtooth", 0.074, i * 50, 0, p - 0.36 + i * 0.18, 0.36); });
        } else if (ev === "double_six") {
          RP("zenbell", 293.66, 440, "sine", 0.095, 0, 0, 0, 0.44);
          [369.99, 440, 466.16, 554.37, 587.33].forEach(function (f, i) { RP("sitar", f, 200, "sawtooth", 0.078, 40 + i * 48, 0, -0.44 + i * 0.22, 0.38); });
        } else if (ev === "capture" || ev === "double_ko") {
          RP("zenbell", 146.83, 520, "sine", 0.16, 0, 138, p, 0.44);
          [440, 466.16, 369.99].forEach(function (f, i) { RP("sitar", f, 180, "sawtooth", 0.075, 55 + i * 58, 0, p - 0.28 + i * 0.28, 0.36); });
          if (ev === "double_ko") RP("zenbell", 293.66, 560, "sine", 0.12, 200, 0, 0, 0.46);
        } else if (ev === "home" || ev === "win") {
          var eN = ev === "win" ? [293.66, 311.13, 369.99, 440, 587.33, 739.99] : [293.66, 369.99, 440, 587.33];
          eN.forEach(function (f, i) { RP("harp", f, 280, "triangle", 0.088, i * 58, 0, -0.48 + (i / (eN.length - 1)) * 0.96, 0.40); });
          RP("zenbell", 293.66, ev === "win" ? 680 : 440, "sine", 0.12, eN.length * 58, 0, 0, 0.46);
        } else if (ev === "ladder" || ev === "flute") {
          [293.66, 311.13, 369.99, 440, 587.33].forEach(function (f, i) { R(f * 2, 165, "sine", 0.088, i * 54, f * 2.04, -0.42 + i * 0.21, 0.38); });
        } else if (ev === "snake" || ev === "burn") {
          RP("zenbell", 196, 440, "sine", 0.12, 0, 146.83, p, 0.42);
          stBurst([369.99, 311.13, 293.66], "sawtooth", 0.056, 80, 185, p + 0.25, p - 0.25, 0.36);
        } else if (ev === "shield_block") {
          RP("zenbell", 587.33, 380, "sine", 0.095, 0, 0, p - 0.2, 0.44);
          RP("royal", 880, 320, "sine", 0.075, 50, 0, p + 0.2, 0.42);
        }
      } else {
        /* ✨ Pop Arcade (Candy, Sakura, Cloud, Grass, Aurora, Glacier, Felt, Auto): celesta & harp chimes */
        if (ev === "six" || ev === "test") {
          [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { RP("glass", f, 200, "sine", 0.082, i * 44, 0, p - 0.34 + i * 0.22, 0.38); });
        } else if (ev === "double_six") {
          [523.25, 659.25, 783.99, 987.77, 1318.5].forEach(function (f, i) { RP("glass", f, 220, "sine", 0.084, i * 40, 0, -0.46 + i * 0.23, 0.40); });
        } else if (ev === "capture" || ev === "double_ko") {
          [587.33, 783.99, 1174.66].forEach(function (f, i) { RP("velvet", f, 190, "triangle", 0.092, i * 46, 0, p - 0.3 + i * 0.3, 0.34); });
          if (ev === "double_ko") RP("glass", 1567.98, 360, "sine", 0.088, 155, 0, 0, 0.42);
        } else if (ev === "home" || ev === "win") {
          var aN = ev === "win" ? [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5];
          aN.forEach(function (f, i) { RP("harp", f, 270, "triangle", 0.086, i * 50, 0, -0.46 + (i / (aN.length - 1)) * 0.92, 0.40); });
          RP("glass", 1046.5, ev === "win" ? 500 : 320, "sine", 0.088, aN.length * 50, 0, -0.25, 0.44);
          RP("glass", 1567.98, ev === "win" ? 500 : 320, "sine", 0.080, aN.length * 50 + 35, 0, 0.25, 0.44);
        } else if (ev === "ladder" || ev === "flute") {
          [523.25, 587.33, 659.25, 783.99, 1046.5].forEach(function (f, i) { RP("harp", f, 230, "triangle", 0.088, i * 46, 0, -0.44 + i * 0.22, 0.38); });
        } else if (ev === "snake" || ev === "burn") {
          [783.99, 659.25, 523.25, 392].forEach(function (f, i) { RP("marimba", f, 150, "sine", 0.11, i * 54, 0, p + 0.28 - i * 0.18, 0.30); });
        } else if (ev === "shield_block") {
          RP("glass", 1046.5, 240, "sine", 0.09, 0, 0, p - 0.22, 0.40);
          RP("glass", 1567.98, 280, "sine", 0.08, 45, 0, p + 0.22, 0.42);
        }
      }
      return true;
    } catch (e) { return false; }
    finally { stingerElev = 0; }
    };
    var stagger = (ev === "capture" || ev === "double_ko" || ev === "snake" || ev === "shield_block") ? 95 : 0;
    return whenAudioReady(a, function () {
      if (stagger) setTimeout(function () { if (!P.mute && !document.hidden && (+P.volume !== 0)) runStinger(); }, stagger);
      else runStinger();
    });
  }

  /* Opt-in Spoken TTS Lines (OFF by default — enabled only when user toggles Spoken TTS On) */
  var VOICE_LINES = {
    desi: {
      six: ["छक्का!", "सिक्सर!"],
      double_six: ["डबल छक्का!", "दो बार सिक्स!"],
      burn: ["तीन छक्के, आउट!", "टर्न गया!"],
      capture: ["आउट!", "पकड़ा गया!"],
      double_ko: ["डबल आउट!", "धमाल कॉम्बो!"],
      home: ["घर पहुँचा!", "शानदार, होम!"],
      ladder: ["सीढ़ी मिली!", "ऊपर चलो!"],
      snake: ["साँप ने काटा!", "नीचे गए!"],
      shield_block: ["शिल्ड से बचे!", "बच गए!"],
      flute: ["बीन का जादू!", "साँप पर सवारी!"],
      win: ["जीत गए!", "चैंपियन!"],
      test: ["देसी कमेंट्री तैयार है!"]
    },
    desi_en: {
      six: ["Sixer!", "Six!"],
      double_six: ["Double six!"],
      burn: ["Three sixes! Out!"],
      capture: ["Out!", "Captured!"],
      double_ko: ["Double out!"],
      home: ["Home!", "Safe home!"],
      ladder: ["Ladder up!"],
      snake: ["Snake bite!"],
      shield_block: ["Shield saved!"],
      flute: ["Flute magic!"],
      win: ["Champion!"],
      test: ["Desi Commentary ready!"]
    },
    bengali: {
      six: ["ছক্কা!", "ফাটাফাটি ছয়!"],
      double_six: ["ডাবল ছক্কা!", "আগুন লাগলো!"],
      burn: ["তিনটে ছয়, গেল!", "টার্ন কাটা!"],
      capture: ["খেলা শেষ!", "আউট বস!"],
      double_ko: ["ডাবল আউট!", "জব্বর শট!"],
      home: ["বাড়ি ঢুকলো!", "পাকা গুঁটি!"],
      ladder: ["মই পেয়েছি!", "সোজা ওপরে!"],
      snake: ["সাপে কাটলো!", "ওরে বাপরে!"],
      shield_block: ["শিল্ড বাঁচালো!", "দারুণ সেভ!"],
      flute: ["বাঁশির জাদু!"],
      win: ["জিতে গেছি!", "মিষ্টি মুখ হোক!"],
      test: ["কলকাতা আড্ডা রেডি বস!"]
    },
    bengali_en: {
      six: ["Chhokka!", "Darun boss!"],
      double_six: ["Double chhokka!"],
      burn: ["Three sixes! Out!"],
      capture: ["Khela shesh!", "Out boss!"],
      double_ko: ["Double out!"],
      home: ["Bari dhuklo!", "Home safe!"],
      ladder: ["Moi up!"],
      snake: ["Snake bite!"],
      shield_block: ["Shield saved!"],
      flute: ["Flute magic!"],
      win: ["Jite gechhi!", "Champion boss!"],
      test: ["Kolkata Adda ready!"]
    },
    pirate: {
      six: ["Ahoy, six!", "Full sail!"],
      double_six: ["Double six, matey!"],
      burn: ["Overboard! Turn lost!"],
      capture: ["Walk the plank!", "Sunk!"],
      double_ko: ["Double plunder!"],
      home: ["Treasure secured!", "Safe harbor!"],
      ladder: ["Climb the mast!"],
      snake: ["Sea serpent!", "Splash down!"],
      shield_block: ["Hull holds!", "Blocked!"],
      flute: ["Sea charm!"],
      win: ["Captain wins!", "King of the seas!"],
      test: ["Pirate crew ready!"]
    },
    egypt: {
      six: ["Golden six!", "Pharaoh's luck!"],
      double_six: ["Double six!"],
      burn: ["Curse of three sixes!"],
      capture: ["Banished!", "Sandstorm strike!"],
      double_ko: ["Double strike!"],
      home: ["Pyramid reached!"],
      ladder: ["Ascend the temple!"],
      snake: ["Cobra strike!"],
      shield_block: ["Amulet protects!"],
      flute: ["Serpent charmed!"],
      win: ["Pharaoh triumphs!"],
      test: ["Pharaoh voice ready."]
    },
    arcade: {
      six: ["Six!", "Lucky six!"],
      double_six: ["Double six!"],
      burn: ["Triple six! Burned!"],
      capture: ["Captured!", "Knocked out!"],
      double_ko: ["Double K.O.!"],
      home: ["Home safe!", "Scored!"],
      ladder: ["Ladder up!"],
      snake: ["Snake bite!"],
      shield_block: ["Blocked!"],
      flute: ["Charmed up!"],
      win: ["Champion!", "Victory!"],
      test: ["Pop Arcade ready!"]
    },
    royal: {
      six: ["Royal six!"],
      double_six: ["Double six!"],
      burn: ["Three sixes!"],
      capture: ["Rival falls!"],
      double_ko: ["Double strike!"],
      home: ["Palace safe!"],
      ladder: ["Ascend!"],
      snake: ["Serpent strike!"],
      shield_block: ["Shield holds!"],
      flute: ["Enchanted climb!"],
      win: ["Hail the champion!"],
      test: ["Royal Palace ready."]
    },
    cyber: {
      six: ["Six.", "Max roll."],
      double_six: ["Double six."],
      burn: ["Overload."],
      capture: ["Target out."],
      double_ko: ["Double K.O."],
      home: ["Unit docked."],
      ladder: ["Warp up."],
      snake: ["Hazard hit."],
      shield_block: ["Shield active."],
      flute: ["Override."],
      win: ["Mission complete."],
      test: ["Cyber audio online."]
    }
  };
  var VOICE_CFG = {
    desi:    { rate: 1.02, pitch: 1.0,  langs: ["hi-IN", "hi", "en-IN", "en-GB", "en"] },
    bengali: { rate: 1.02, pitch: 1.0,  langs: ["bn-IN", "bn-BD", "bn", "en-IN", "en-GB", "en"] },
    pirate:  { rate: 1.0,  pitch: 0.96, langs: ["en-GB", "en-AU", "en-US", "en"] },
    egypt:   { rate: 0.95, pitch: 0.94, langs: ["en-GB", "en-IN", "en-US", "en"] },
    arcade:  { rate: 1.05, pitch: 1.02, langs: ["en-US", "en-GB", "en-IN", "en"] },
    royal:   { rate: 0.94, pitch: 0.94, langs: ["en-GB", "en-AU", "en-US", "en"] },
    cyber:   { rate: 1.10, pitch: 1.04, langs: ["en-US", "en-GB", "en"] }
  };
  var VOICE_CLIPS = {}, VOICE_LAST = {}, lastVoiceAt = 0, ttsStaggerT = 0, cachedTtsVoices = [];
  function refreshTtsVoices() {
    try {
      if (window.speechSynthesis && window.speechSynthesis.getVoices) {
        var v = window.speechSynthesis.getVoices();
        if (v && v.length) cachedTtsVoices = v;
      }
    } catch (e) { }
  }
  try {
    refreshTtsVoices();
    if (window.speechSynthesis && window.speechSynthesis.addEventListener) {
      window.speechSynthesis.addEventListener("voiceschanged", refreshTtsVoices);
    }
  } catch (e) { }
  function stopVoice() {
    clearTimeout(ttsStaggerT); ttsStaggerT = 0;
    try { if (window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); } catch (e) { }
  }
  function voiceQualityScore(v) {
    var nm = String((v && v.name) || "");
    var sc = 0;
    if (/natural|neural|wavenet|studio|enhanced|premium/i.test(nm)) sc += 30;
    if (/google|microsoft|samantha|daniel|moira|rishi|lekha/i.test(nm)) sc += 18;
    if (v && v.localService) sc += 4;
    if (/espeak|compact|eloquence|robot/i.test(nm)) sc -= 25;
    return sc;
  }
  function pickTtsVoice(pack) {
    refreshTtsVoices();
    if (!cachedTtsVoices.length) return null;
    var cfgV = VOICE_CFG[pack] || VOICE_CFG.arcade, i, j, lv;
    for (i = 0; i < cfgV.langs.length; i++) {
      lv = cfgV.langs[i].toLowerCase();
      var best = null, bestSc = -999;
      for (j = 0; j < cachedTtsVoices.length; j++) {
        var vo = cachedTtsVoices[j];
        var lang = String(vo.lang || "").toLowerCase().replace("_", "-");
        var exact = lang === lv;
        var pref = !exact && (lang.indexOf(lv + "-") === 0 || (lv.indexOf("-") < 0 && lang === lv));
        if (!exact && !pref) continue;
        var sc = voiceQualityScore(vo) + (exact ? 10 : 0);
        if (sc > bestSc) { bestSc = sc; best = vo; }
      }
      if (best) return best;
    }
    return cachedTtsVoices[0] || null;
  }
  var ENABLE_VOICE_CLIPS = false;
  function probeVoiceClip(folder, ev) {
    if (!ENABLE_VOICE_CLIPS) { VOICE_CLIPS[folder + ":" + ev] = "miss"; return; }
    var key = folder + ":" + ev;
    if (VOICE_CLIPS[key]) return;
    VOICE_CLIPS[key] = "loading";
    var exts = [".mp3", ".ogg"], idx = 0;
    function tryNext() {
      if (idx >= exts.length) { VOICE_CLIPS[key] = "miss"; return; }
      var url = "./assets/voices/" + folder + "/" + ev + exts[idx++];
      fetch(url, { cache: "default" }).then(function (res) {
        var ct = (res.headers && res.headers.get("content-type")) || "";
        if (!res.ok || /text\/html/i.test(ct)) throw new Error("no-clip");
        return res.arrayBuffer();
      }).then(function (buf) {
        var a = audio();
        if (!a || !buf || buf.byteLength < 256) throw new Error("bad-buf");
        return a.decodeAudioData(buf.slice(0));
      }).then(function (decoded) {
        VOICE_CLIPS[key] = decoded;
      }).catch(function () {
        tryNext();
      });
    }
    try { tryNext(); } catch (e) { VOICE_CLIPS[key] = "miss"; }
  }
  function playVoiceBuffer(buf, pan) {
    if (P.mute || document.hidden || (+P.volume === 0)) return false;
    var a = audio(); if (!a || !MASTER) return false;
    return whenAudioReady(a, function (ra) {
      try {
        var src = ra.createBufferSource(), g = ra.createGain();
        src.buffer = buf;
        g.gain.value = 1.25;
        src.connect(g);
        sfxRoute(g, pos3(pan, 0, 0.4, 0), 0.14, src, ra.currentTime, ra.currentTime + (buf.duration || 1.2));
        duckMusic(Math.max(700, Math.min(2200, Math.round((buf.duration || 1.2) * 1000) + 100)));
        src.start(ra.currentTime);
      } catch (e) { }
    });
  }
  function speakVoiceLine(pack, ev) {
    if (P.mute || document.hidden || (+P.volume === 0) || !P.voiceTts || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance === "undefined") return false;
    var cfgV = VOICE_CFG[pack] || VOICE_CFG.arcade;
    var vObj = pickTtsVoice(pack);
    var vLang = String((vObj && vObj.lang) || "").toLowerCase().replace("_", "-");
    var hasNativeHi = pack === "desi" && /^hi(?:-|$)/i.test(vLang);
    var hasNativeBn = pack === "bengali" && /^bn(?:-|$)/i.test(vLang);
    var bankKey = pack === "desi" ? (hasNativeHi ? "desi" : "desi_en") : (pack === "bengali" ? (hasNativeBn ? "bengali" : "bengali_en") : pack);
    var bank = VOICE_LINES[bankKey] || VOICE_LINES.arcade;
    var arr = bank[ev] || bank.six;
    if (!arr || !arr.length) return false;
    var lk = bankKey + ":" + ev, prev = VOICE_LAST[lk];
    var pick = arr[Math.floor(Math.random() * arr.length)];
    if (arr.length > 1 && pick === prev) pick = arr[(arr.indexOf(pick) + 1) % arr.length];
    VOICE_LAST[lk] = pick;
    try {
      var ss = window.speechSynthesis;
      ss.cancel();
      var u = new window.SpeechSynthesisUtterance(pick);
      if (vObj) { u.voice = vObj; u.lang = vObj.lang; }
      else { u.lang = (bankKey === "desi_en" || bankKey === "bengali_en") ? "en-IN" : (cfgV.langs[0] || "en-US"); }
      var spdBoost = effSpeed() >= 2 ? 1.07 : (effSpeed() >= 1.5 ? 1.03 : 1);
      u.rate = Math.min(1.22, Math.max(0.85, cfgV.rate * spdBoost));
      u.pitch = cfgV.pitch;
      var volPct = (+P.volume >= 0) ? Math.min(100, +P.volume) : 90;
      u.volume = Math.max(0.15, Math.min(1, volPct / 100));
      duckMusic(ev === "win" || ev === "test" ? 1350 : 880);
      ss.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function playVoice(ev, pan, opts) {
    if (P.mute || document.hidden || (+P.volume === 0)) return false;
    var info = getActiveVoiceInfo(opts && opts.pack);
    if (!info || info.id === "off") return false;
    var pk = info.id;
    var now = Date.now(), prio = !!(opts && opts.priority);
    if (!prio && now - lastVoiceAt < 650) return false;
    lastVoiceAt = now;
    /* 1. Check board-specific custom MP3 (when Auto), then pack-level custom MP3 */
    if (info.isAuto && info.boardId && info.boardId !== "auto" && info.boardId !== pk) {
      var bKey = info.boardId + ":" + ev, bClip = VOICE_CLIPS[bKey];
      if (bClip && bClip !== "loading" && bClip !== "miss") return playVoiceBuffer(bClip, pan);
      if (!bClip) probeVoiceClip(info.boardId, ev);
    }
    var key = pk + ":" + ev, cached = VOICE_CLIPS[key];
    if (cached && cached !== "loading" && cached !== "miss") {
      return playVoiceBuffer(cached, pan);
    }
    if (!cached) probeVoiceClip(pk, ev);
    /* 2. Play rich per-board 3D stereo musical stinger (always clean, instant & pro!) */
    var ok = playBoardStinger(pk, ev, pan);
    /* 3. Optional spoken TTS fallback staggered cleanly behind the musical stinger */
    if (P.voiceTts) {
      clearTimeout(ttsStaggerT); ttsStaggerT = 0;
      if (ok) {
        ttsStaggerT = setTimeout(function () {
          ttsStaggerT = 0;
          if (!P.mute && !document.hidden && (+P.volume !== 0) && P.voiceTts) speakVoiceLine(pk, ev);
        }, 260);
      } else {
        speakVoiceLine(pk, ev);
      }
    }
    return ok;
  }
  function previewVoice(packOverride) {
    var info = getActiveVoiceInfo(packOverride);
    if (!info || info.id === "off") { stopVoice(); playSfx("click"); return false; }
    return playVoice("test", 0, { pack: packOverride || P.voice, priority: true });
  }
  function previewSfx(kind) {
    while (prevSfxT.length) clearTimeout(prevSfxT.pop());
    if (P.mute || document.hidden || (+P.volume === 0)) return false;
    if (kind === "ladderSfx") { playSfx("climb", [-0.55, 0.55]); return true; }
    playSfx("bite", 0.45);
    prevSfxT.push(setTimeout(function () { playSfx("chomp", 0.35); }, 380));
    prevSfxT.push(setTimeout(function () { playSfx("swallow", [0.35, -0.45]); }, 800));
    return true;
  }
  function previewStereoTest() {
    if (P.mute || document.hidden || (+P.volume === 0)) return false;
    var a = audio(); if (!a) return false;
    while (prevSfxT.length) clearTimeout(prevSfxT.pop());
    return whenAudioReady(a, function () {
      if (isAtmos()) {
        /* 360° Cinema Atmos Demo: Left -> Front -> Right -> Behind -> High Overhead Dome Chord */
        R(523.25, 200, "triangle", 0.18, 0, 0, { x: -1.1, y: 0.0, z: -0.25 }, 0.26);
        R(659.25, 170, "sine", 0.10, 45, 0, { x: -1.1, y: 0.1, z: -0.25 }, 0.30);
        prevSfxT.push(setTimeout(function () {
          if (P.mute || document.hidden || (+P.volume === 0)) return;
          R(587.33, 200, "triangle", 0.18, 0, 0, { x: 0, y: 0.2, z: -1.65 }, 0.28);
          R(783.99, 170, "sine", 0.10, 45, 0, { x: 0, y: 0.3, z: -1.65 }, 0.30);
        }, 320));
        prevSfxT.push(setTimeout(function () {
          if (P.mute || document.hidden || (+P.volume === 0)) return;
          R(659.25, 200, "triangle", 0.18, 0, 0, { x: 1.1, y: 0.0, z: -0.25 }, 0.26);
          R(880.0, 170, "sine", 0.10, 45, 0, { x: 1.1, y: 0.1, z: -0.25 }, 0.30);
        }, 640));
        prevSfxT.push(setTimeout(function () {
          if (P.mute || document.hidden || (+P.volume === 0)) return;
          R(587.33, 210, "triangle", 0.17, 0, 0, { x: 0, y: 0.15, z: 1.45 }, 0.34);
          R(783.99, 180, "sine", 0.10, 45, 0, { x: 0, y: 0.25, z: 1.45 }, 0.36);
        }, 960));
        prevSfxT.push(setTimeout(function () {
          if (P.mute || document.hidden || (+P.volume === 0)) return;
          /* High Overhead Atmos Dome Triad + Shimmering Ceiling Bell */
          R(523.25, 420, "triangle", 0.14, 0, 0, { x: -0.75, y: 1.85, z: -0.35 }, 0.42);
          R(659.25, 420, "triangle", 0.14, 25, 0, { x: 0, y: 2.15, z: 0.1 }, 0.44);
          R(783.99, 420, "triangle", 0.14, 50, 0, { x: 0.75, y: 1.85, z: -0.35 }, 0.42);
          RP("glass", 1046.5, 520, "sine", 0.12, 85, 0, { x: 0, y: 2.25, z: 0 }, 0.48);
        }, 1300));
        return;
      }
      /* Left ear chime -> Right ear chime -> Wide Stereo Triad */
      R(523.25, 220, "triangle", 0.18, 0, 0, -0.92, 0.28);
      R(659.25, 180, "sine", 0.10, 60, 0, -0.92, 0.32);
      prevSfxT.push(setTimeout(function () {
        if (P.mute || document.hidden || (+P.volume === 0)) return;
        R(659.25, 220, "triangle", 0.18, 0, 0, 0.92, 0.28);
        R(783.99, 180, "sine", 0.10, 60, 0, 0.92, 0.32);
      }, 420));
      prevSfxT.push(setTimeout(function () {
        if (P.mute || document.hidden || (+P.volume === 0)) return;
        R(523.25, 340, "triangle", 0.14, 0, 0, -0.62, 0.36);
        R(659.25, 340, "triangle", 0.14, 0, 0, 0, 0.36);
        R(783.99, 340, "triangle", 0.14, 0, 0, 0.62, 0.36);
        R(1046.5, 420, "sine", 0.11, 50, 0, 0, 0.42);
      }, 860));
    });
  }
  function previewSoundboard(game) {
    while (prevSfxT.length) clearTimeout(prevSfxT.pop());
    if (P.mute || document.hidden || (+P.volume === 0)) return false;
    var isSL = (game || P.tab) === "snakes";
    playSfx("dice", -0.55);
    prevSfxT.push(setTimeout(function () { playHopSfx(0, -0.5); }, 480));
    prevSfxT.push(setTimeout(function () { playHopSfx(2, 0); }, 700));
    prevSfxT.push(setTimeout(function () { playHopSfx(4, 0.5); }, 920));
    prevSfxT.push(setTimeout(function () { playSfx(isSL ? "climb" : "capture", isSL ? [-0.45, 0.55] : 0.45); }, 1150));
    prevSfxT.push(setTimeout(function () {
      playSfx(isSL ? "bite" : "home", isSL ? 0.4 : 0);
      playCrowd(isSL ? "gasp" : "cheer", isSL ? 0.4 : 0);
    }, 1720));
    return true;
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
    sfxRoute(g, pan || 0, revAmt != null ? revAmt : (pk === "crystal" || pk === "soft" ? 0.26 : 0.16), o, t, t + d + 0.04, { noHrtf: f < 145 });
    o.start(t); o.stop(t + d + 0.04);
  }
  function playSfx(type, pan, opts) {
    if (P.mute || document.hidden || (+P.volume === 0)) return false;
    var a = audio(); if (!a) return false;
    var p3 = pos3(pan, 0, 0, 0);
    var stingerOn = !!(opts && opts.stinger);
    return whenAudioReady(a, function () {
    try {
      var i;
      if (type === "climb" && P.ladderSfx !== "classic" && LADDER_SND[P.ladderSfx]) { LADDER_SND[P.ladderSfx](pan != null ? pan : [-0.35, 0.35]); return true; }
      if ((type === "bite" || type === "chomp" || type === "swallow") && P.snakeSfx !== "classic" && SNAKE_SND[P.snakeSfx]) { if (type === "chomp") duckMusic(950); SNAKE_SND[P.snakeSfx][type](pan != null ? pan : 0); return true; }
      switch (type) {
        case "tab": tone(520, 60, "sine", 0.1, 0, 0, p3, 0.12); break;
        case "tap": tone(740, 32, "sine", 0.085, 0, 0, p3, 0.10); break;
        case "preset":
          tone(523, 85, "triangle", 0.14, 0, 0, { x: -0.36, y: 0.4, z: -1.1 }, 0.24);
          tone(659, 85, "triangle", 0.14, 65, 0, { x: 0, y: 0.85, z: -1.1 }, 0.26);
          tone(880, 150, "triangle", 0.16, 130, 0, { x: 0.36, y: 1.35, z: -1.1 }, 0.32);
          break;
        case "dice":
          var dPeak = (P.diceThrow === "high") ? 1.35 : (P.diceThrow === "slam" ? 1.05 : 0.65);
          if (sfxNow() === "retro") {
            for (i = 0; i < 6; i++) tone(320 + Math.random() * 380, 42, "square", 0.055, i * 68, 0, pos3(p3, i % 2 ? 0.22 : -0.22, Math.sin((i / 5) * Math.PI) * dPeak, 0), 0.12);
            tone(185, 115, "triangle", 0.16, 440, 120, pos3(p3, 0, -0.15, 0), 0.16);
          } else {
            /* tactile bouncing die arcs upward in 3D space and lands down on the tabletop */
            for (i = 0; i < 6; i++) {
              var dArc = Math.sin((i / 5) * Math.PI) * dPeak;
              var dp = pos3(p3, (i % 2 ? 0.24 : -0.24) * (1 - i * 0.11), dArc, 0);
              var dt = i * (62 + i * 4);
              noise(26, 0.075 * (1 - i * 0.06), dt, 1900 + Math.random() * 1400, 950, 2.4, "bandpass", dp, false, 0.16);
              tone(310 + Math.random() * 320, 34, "triangle", 0.075, dt, 210, dp, 0.14);
            }
            noise(42, 0.10, 445, 1100, 420, 1.4, "bandpass", pos3(p3, 0, -0.18, 0), false, 0.18);
            tone(175, 125, "triangle", 0.18, 445, 92, pos3(p3, 0, -0.18, 0), 0.16);
          }
          break;
        case "move":
          tone(440, 70, "triangle", 0.14, 0, 0, p3, 0.15);
          tone(560, 70, "triangle", 0.1, 60, 0, pos3(p3, 0.08, 0.22, 0), 0.18);
          break;
        case "capture":
          duckMusic(850);
          noise(140, 0.14, 0, 1600, 420, 1.3, "bandpass", pos3(p3, 0, 0.75, 0.15), true, 0.28);
          tone(330, 220, "sawtooth", 0.12, 0, 88, pos3(p3, -0.22, 0.55, 0.1), 0.26);
          tone(145, 175, "square", 0.10, 36, 68, pos3(p3, 0.22, 0.15, 0.15), 0.24);
          break;
        case "home":
          if (stingerOn) {
            noise(90, 0.08, 0, 2400, 5600, 1.4, "bandpass", pos3(p3, 0, 1.45, 0), true, 0.30);
            tone(880, 90, "triangle", 0.11, 0, 0, pos3(p3, 0, 1.65, 0), 0.28);
          } else {
            tone(523.25, 125, "triangle", 0.15, 0, 0, pos3(p3, -0.36, 0.75, 0), 0.28);
            tone(659.25, 125, "triangle", 0.15, 95, 0, pos3(p3, 0, 1.25, 0), 0.32);
            tone(783.99, 210, "triangle", 0.17, 190, 0, pos3(p3, 0.36, 1.65, 0), 0.38);
            tone(1046.5, 220, "sine", 0.09, 200, 0, pos3(p3, 0, 2.05, 0.2), 0.42);
          }
          break;
        case "six":
          if (stingerOn) {
            noise(65, 0.075, 0, 2600, 6200, 1.5, "bandpass", pos3(p3, 0, 0.9, 0), true, 0.24);
            tone(784, 65, "triangle", 0.10, 0, 0, pos3(p3, 0, 1.0, 0), 0.22);
          } else {
            tone(523.25, 80, "triangle", 0.11, 0, 0, pos3(p3, -0.36, 0.35, 0), 0.22);
            tone(659.25, 80, "triangle", 0.11, 65, 0, pos3(p3, -0.12, 0.75, 0), 0.24);
            tone(783.99, 85, "triangle", 0.12, 130, 0, pos3(p3, 0.12, 1.15, 0), 0.28);
            tone(1046.5, 180, "sine", 0.13, 195, 0, pos3(p3, 0.36, 1.55, 0), 0.36);
          }
          break;
        case "win":
          duckMusic(1450);
          if (stingerOn) {
            noise(180, 0.09, 0, 2200, 6400, 1.2, "bandpass", { x: 0, y: 1.8, z: 0 }, true, 0.38);
            tone(196, 160, "sine", 0.14, 0, 98, 0, 0.24);
          } else {
            tone(523.25, 150, "triangle", 0.16, 0, 0, { x: -0.65, y: 0.75, z: -0.9 }, 0.34);
            tone(659.25, 150, "triangle", 0.16, 125, 0, { x: -0.2, y: 1.2, z: -0.5 }, 0.36);
            tone(783.99, 155, "triangle", 0.17, 250, 0, { x: 0.2, y: 1.6, z: -0.5 }, 0.38);
            tone(1046.5, 440, "triangle", 0.19, 380, 0, { x: 0.65, y: 2.05, z: 0.1 }, 0.46);
            tone(783.99, 440, "sine", 0.11, 380, 0, { x: -0.65, y: 2.05, z: 0.1 }, 0.46);
            tone(523.25, 420, "sine", 0.10, 380, 0, { x: 0, y: 1.6, z: 0.65 }, 0.42);
          }
          break;
        case "lose":
          tone(392, 180, "sawtooth", 0.1, 0, 0, { x: 0.28, y: 0.3, z: -1.0 }, 0.24);
          tone(330, 180, "sawtooth", 0.1, 170, 0, { x: 0, y: -0.25, z: -1.0 }, 0.24);
          tone(262, 320, "sawtooth", 0.1, 340, 0, { x: -0.28, y: -0.95, z: -1.0 }, 0.30);
          break;
        case "ladder":
          tone(300, 320, "sine", 0.16, 0, 900, pos3(p3, 0, 1.15, 0), 0.28);
          break;
        case "snake":
          noise(340, 0.08, 0, 2400, 900, 1.2, "bandpass", pos3(p3, 0, -0.35, 0.2), true, 0.24);
          tone(700, 420, "sawtooth", 0.10, 0, 120, pos3(p3, 0, -0.45, 0.2), 0.26);
          break;
        case "bite":
          noise(180, 0.10, 0, 3400, 1400, 1.1, "bandpass", pos3(p3, 0, 0.45, 0.35), true, 0.24);
          tone(2400, 260, "sawtooth", 0.05, 0, 700, pos3(p3, -0.18, 0.5, 0.35), 0.22);
          tone(1800, 200, "sawtooth", 0.04, 120, 500, pos3(p3, 0.18, 0.45, 0.35), 0.22);
          break;
        case "chomp":
          duckMusic(950);
          tone(220, 110, "square", 0.22, 0, 60, pos3(p3, 0, 0.1, 0.4), 0.22);
          tone(1000, 70, "sawtooth", 0.12, 0, 260, pos3(p3, 0.2, 0.25, 0.4), 0.20);
          tone(140, 160, "square", 0.14, 70, 70, pos3(p3, -0.2, 0.05, 0.4), 0.22);
          break;
        case "swallow":
          tone(300, 520, "sine", 0.16, 0, 90, panInterp(pan, 0.2, 0.55, -1.35), 0.24);
          tone(220, 520, "triangle", 0.1, 380, 70, panInterp(pan, 0.65, 0.55, -1.35), 0.24);
          tone(180, 120, "square", 0.1, 940, 90, panInterp(pan, 0.95, 0.55, -1.35), 0.22);
          break;
        case "climb":
          for (i = 0; i < 8; i++) tone(330 + i * 70, 85, "triangle", 0.13, i * 140, 0, panInterp(pan, i / 7, -0.25, 1.75), 0.24);
          tone(1318, 280, "triangle", 0.16, 1150, 0, panInterp(pan, 1, -0.25, 1.95), 0.40);
          break;
        case "tick": tone(900, 25, "triangle", 0.07, 0, 0, p3, 0.08); break;
        case "turn":
          tone(660, 70, "sine", 0.1, 0, 0, pos3(p3, -0.18, 0.3, 0), 0.20);
          tone(880, 115, "sine", 0.1, 80, 0, pos3(p3, 0.18, 0.65, 0), 0.26);
          break;
        case "card":
          noise(65, 0.075, 0, 1800, 4200, 1.4, "bandpass", pos3(p3, 0, 1.15, 0), true, 0.26);
          tone(784, 70, "triangle", 0.12, 18, 0, pos3(p3, -0.24, 0.9, 0), 0.26);
          tone(1175, 130, "sine", 0.12, 85, 0, pos3(p3, 0, 1.35, 0), 0.30);
          tone(1568, 165, "sine", 0.09, 155, 0, pos3(p3, 0.24, 1.75, 0), 0.38);
          break;
        case "card_open":
          var cCnt = Math.min(3, Math.max(0, (opts && opts.count) | 0));
          var cJit = 0.94 + Math.random() * 0.12, spC = effSpeed();
          if (cCnt === 0) {
            noise(44 * spC, 0.045, 0, 1100 * cJit, 2200 * cJit, 2.0, "bandpass", pos3(p3, 0, 0.15, 0.3), false, 0.12);
          } else {
            var nFlips = cCnt === 1 ? 1 : (cCnt === 2 ? 2 : 3);
            for (i = 0; i < nFlips; i++) {
              var dxC = nFlips === 1 ? 0 : ((i / (nFlips - 1)) * 0.56 - 0.28);
              var dyC = -0.1 + i * 0.22;
              var delC = i * 24 * spC;
              var jF = cJit * (1 + i * 0.07);
              noise(52 * spC, 0.068 * (1 - i * 0.12), delC, 1450 * jF, 4200 * jF, 1.8, "bandpass", pos3(p3, dxC, dyC, 0.3), false, 0.16);
              R(920 * jF, 20 * spC, "triangle", 0.055 * (1 - i * 0.15), delC + 10 * spC, 440 * jF, pos3(p3, dxC, dyC + 0.15, 0.3), 0.12);
            }
          }
          break;
        case "card_close":
          var cJit2 = 0.94 + Math.random() * 0.12, spC2 = effSpeed();
          noise(46 * spC2, 0.052, 0, 3200 * cJit2, 1050 * cJit2, 1.9, "bandpass", pos3(p3, 0, -0.25, 0.3), false, 0.12);
          R(560 * cJit2, 18 * spC2, "triangle", 0.04, 8 * spC2, 290 * cJit2, pos3(p3, 0, -0.3, 0.3), 0.10);
          break;
        case "card_detent":
          noise(18 * effSpeed(), 0.032, 0, 2600, 3800, 2.6, "bandpass", pos3(p3, 0, 0, 0.3), false, 0.08);
          break;
        case "gold":
          noise(42, 0.06, 0, 2200, 5000, 1.5, "bandpass", pos3(p3, 0, 1.25, 0), true, 0.28);
          for (i = 0; i < 6; i++) tone(880 * Math.pow(1.122, i * 2), 95, "triangle", 0.1, 12 + i * 55, 0, pos3(p3, (i / 5 - 0.5) * 0.85, 0.6 + i * 0.26, 0), 0.34);
          tone(2093, 320, "sine", 0.09, 352, 0, pos3(p3, 0, 2.05, 0.2), 0.44);
          break;
        case "shield":
          tone(200, 400, "sine", 0.14, 0, 800, pos3(p3, -0.45, 0.8, 0.2), 0.34);
          tone(400, 400, "triangle", 0.08, 0, 1200, pos3(p3, 0.45, 0.8, 0.2), 0.34);
          tone(1500, 140, "sine", 0.08, 380, 0, pos3(p3, 0, 1.75, 0.1), 0.40);
          break;
        case "nudge":
          tone(330, 180, "triangle", 0.12, 0, 660, pos3(p3, -0.35, 0.65, 0), 0.26);
          tone(336, 180, "sine", 0.08, 0, 672, pos3(p3, 0.35, 0.65, 0), 0.26);
          tone(990, 140, "sine", 0.09, 130, 0, pos3(p3, 0, 1.35, 0), 0.32);
          break;
        case "nudge_up":
          tone(520, 120, "triangle", 0.14, 0, 880, pos3(p3, -0.18, 0.55, 0), 0.24);
          tone(1046, 110, "sine", 0.09, 90, 0, pos3(p3, 0.18, 1.35, 0), 0.30);
          break;
        case "nudge_dn":
          tone(660, 120, "triangle", 0.14, 0, 440, pos3(p3, 0.18, 0.45, 0), 0.24);
          tone(523, 110, "sine", 0.09, 90, 0, pos3(p3, -0.18, -0.45, 0), 0.28);
          break;
        case "block":
          noise(110, 0.11, 0, 3200, 7200, 1.2, "bandpass", pos3(p3, 0, 0.85, 0.25), true, 0.30);
          tone(1400, 140, "triangle", 0.14, 0, 2100, pos3(p3, -0.25, 0.95, 0.2), 0.32);
          tone(980, 180, "sine", 0.1, 45, 1560, pos3(p3, 0.25, 1.15, 0.2), 0.32);
          break;
        case "refund":
          tone(880, 75, "sine", 0.1, 0, 660, pos3(p3, 0.14, 0.4, 0), 0.2);
          tone(660, 110, "triangle", 0.08, 65, 523, pos3(p3, -0.14, 0.1, 0), 0.22);
          break;
        case "pop":
          tone(120 + Math.random() * 80, 90, "square", 0.1, 0, 40, pos3(p3, 0, 1.65, 0.2), 0.30);
          for (i = 0; i < 4; i++) tone(1500 + Math.random() * 2500, 40, "sawtooth", 0.035, 30 + i * 25, 400, pos3(p3, (Math.random() - 0.5) * 0.75, 1.85 + Math.random() * 0.4, (Math.random() - 0.5) * 0.8), 0.40);
          break;
        case "levelup":
          duckMusic(1300);
          [523, 659, 784, 1047, 1319].forEach(function (f, k) { tone(f, 155, "triangle", 0.15, k * 110, 0, { x: (k / 4 - 0.5) * 0.95, y: 0.4 + k * 0.38, z: -0.6 + k * 0.15 }, 0.36); });
          tone(1568, 520, "sine", 0.14, 600, 0, { x: 0.45, y: 2.05, z: 0.15 }, 0.46);
          tone(784, 520, "triangle", 0.1, 600, 0, { x: -0.45, y: 2.05, z: 0.15 }, 0.46);
          break;
        case "coin":
          R(987.77, 65, "sine", 0.16, 0, 0, pos3(p3, -0.12, 0.6, 0), 0.24);
          R(1318.51, 145, "triangle", 0.18, 58, 0, pos3(p3, 0.12, 1.1, 0), 0.30);
          R(1975.5, 90, "sine", 0.07, 65, 0, pos3(p3, 0, 1.5, 0), 0.34);
          break;
        case "flute":
          R(587.33, 140, "sine", 0.14, 0, 622.25, pos3(p3, -0.26, 0.5, 0), 0.34);
          R(739.99, 150, "triangle", 0.13, 115, 783.99, pos3(p3, -0.08, 0.95, 0), 0.36);
          R(880, 210, "sine", 0.14, 240, 932.33, pos3(p3, 0.12, 1.4, 0), 0.38);
          R(783.99, 260, "sine", 0.12, 420, 1046.5, pos3(p3, 0.28, 1.8, 0), 0.42);
          break;
        case "mud":
          noise(130, 0.16, 0, 680, 190, 2.2, "bandpass", pos3(p3, 0, -0.65, 0), false, 0.18);
          R(190, 155, "sine", 0.2, 0, 72, pos3(p3, 0, -0.75, 0), 0.16);
          R(120, 110, "triangle", 0.12, 65, 58, pos3(p3, 0, -0.85, 0), 0.16);
          break;
        case "warp":
          noise(200, 0.1, 0, 900, 4800, 1.4, "bandpass", pos3(p3, 0, 1.25, 0), true, 0.36);
          R(360, 220, "sine", 0.14, 0, 1180, pos3(p3, -0.45, 0.85, 0.35), 0.36);
          R(540, 240, "triangle", 0.1, 45, 1620, pos3(p3, 0.45, 1.65, -0.35), 0.38);
          break;
        case "venom":
          noise(220, 0.13, 0, 2800, 6200, 1.6, "bandpass", pos3(p3, 0, -0.25, 0.2), true, 0.26);
          R(420, 140, "sawtooth", 0.09, 20, 180, pos3(p3, -0.16, -0.35, 0.2), 0.22);
          R(620, 95, "sine", 0.08, 120, 980, pos3(p3, 0.16, -0.2, 0.2), 0.24);
          break;
        case "bell":
          R(1046.5, 210, "sine", 0.16, 0, 0, pos3(p3, -0.18, 1.0, 0), 0.36);
          R(2093.0, 140, "sine", 0.06, 0, 0, pos3(p3, -0.18, 1.35, 0), 0.38);
          R(1567.98, 280, "sine", 0.15, 120, 0, pos3(p3, 0.18, 1.2, 0), 0.42);
          R(3135.96, 160, "sine", 0.05, 120, 0, pos3(p3, 0.18, 1.5, 0), 0.42);
          break;
        case "freeze":
          noise(190, 0.10, 0, 4200, 8200, 1.8, "bandpass", pos3(p3, 0, 1.15, 0), true, 0.38);
          RP("glass", 1318.5, 220, "sine", 0.12, 0, 987.77, pos3(p3, -0.25, 1.1, 0), 0.40);
          RP("glass", 1760.0, 260, "sine", 0.11, 70, 1174.66, pos3(p3, 0.25, 1.4, 0), 0.42);
          break;
        case "sprint":
          noise(170, 0.11, 0, 700, 4600, 1.3, "bandpass", pos3(p3, 0, 0.9, 0), true, 0.32);
          R(440, 110, "triangle", 0.14, 0, 659.25, pos3(p3, -0.26, 0.7, 0), 0.28);
          R(659.25, 120, "triangle", 0.15, 65, 987.77, pos3(p3, 0, 1.1, 0), 0.32);
          R(987.77, 175, "sine", 0.14, 130, 1318.5, pos3(p3, 0.26, 1.55, 0), 0.38);
          break;
        case "danger":
          tone(220, 110, "sawtooth", 0.09, 0, 0, -0.34, 0.24);
          tone(220, 110, "sawtooth", 0.09, 160, 0, 0.34, 0.24);
          break;
        case "error": tone(160, 130, "sawtooth", 0.12, 0, 0, p3, 0.14); break;
        default: tone(660, 50, "triangle", 0.12, 0, 0, p3, 0.12);
      }
    } catch (e) { }
    });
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
    if (key === "voice" && !has(VOICE_PACKS, val)) return false;
    if (key === "hpow" && ["soft", "normal", "strong"].indexOf(val) < 0) return false;
    if (key === "speed") { val = +val; if (val !== 1 && val !== 1.5 && val !== 2) return false; }
    if (key === "autoMode") { if (val !== "off" && val !== "smart" && val !== "pilot") return false; P.autoMove = val !== "off"; }
    if (key === "cam") val = normCam(val);
    if (key === "camPow") val = normCamPow(val);
    if (key === "biteStyle" && ["classic", "dramatic", "cartoon", "horror", "quick", "venom", "inferno", "electric", "frost"].indexOf(val) < 0) return false;
    if (key === "diceThrow" && ["classic", "high", "slam", "flick"].indexOf(val) < 0) return false;
    if (key === "density" && val !== "cozy" && val !== "compact") return false;
    if (key === "callouts" && val !== "full" && val !== "minimal" && val !== "off") return false;
    if (key === "stereo" && val !== "mono" && val !== "normal" && val !== "wide" && val !== "atmos") return false;
    if (key === "watermark") val = normWatermark(val);
    if (key === "turnSec") val = normTurnSec(val);
    if (key === "mute" || key === "open" || key === "autoMove" || key === "haptic" || key === "hints" || key === "eco" || key === "powerCards" || key === "cinematicFx" || key === "boardShake" || key === "crowdAudio" || key === "showFps" || key === "wildSnakes" || key === "monsterSnakes" || key === "audioDyn" || key === "autoRotate" || key === "wakeLock" || key === "backGuard" || key === "voiceTts") val = !!val;
    if (key === "autoMove") P.autoMode = val ? "smart" : "off";
    if (key === "volume" || key === "music") { val = Math.max(0, Math.min(100, Math.round(+val) || 0)); }
    if (!(key in DEFAULTS) || key === "tab") return false;
    if (P[key] === val) return true;
    P[key] = val; if ((key === "volume" || key === "mute") && MASTER) { try { MASTER.gain.setTargetAtTime(volGain(), AC.currentTime, 0.02); } catch (e) { MASTER.gain.value = volGain(); } } if ((key === "mute" && P.mute) || (key === "volume" && +P.volume === 0)) { while (prevSfxT.length) clearTimeout(prevSfxT.pop()); stopVoice(); } if (key === "stereo" || key === "eco") syncStereoNodes(); commit(key); if (key === "wakeLock") syncWakeLock(); if (key === "backGuard") syncBackGuard(); if (key === "mute" || key === "audioDyn") { musicSync(); if (P.mute) stopVoice(); } if ((key === "voice" && val === "off") || (key === "voiceTts" && !val)) stopVoice(); if ((key === "track" || key === "trackL" || key === "trackS") && musT) restartMusic(); if (key === "hpow") vibrate("capture"); if (key === "sfx") playSfx("home"); return true;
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
    if (MASTER && AC) { try { MASTER.gain.setTargetAtTime(volGain(), AC.currentTime, 0.02); } catch (e) { MASTER.gain.value = volGain(); } } syncStereoNodes();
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
      "html.ag-game-on #quiz-arena-root:has(.ag-playing.ag-peek-cz,#ag-card-drawer) .lx-tbar i.lx-trun,html.ag-game-on body:has(#ag-rules-modal,#ag-badge-modal,#ag-qchat-drawer) #quiz-arena-root .lx-tbar i.lx-trun{animation-play-state:paused!important}"+
      "html.ag-game-on #quiz-arena-root{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 34px)!important}"+
      "html.ag-game-on.ag-fps-on:not(.ag-fps-top) #quiz-arena-root:has(.lx-util-online){padding-bottom:calc(env(safe-area-inset-bottom,0px) + 68px)!important}"+
      "html.ag-game-on #quiz-arena-root #ld-race{height:0!important;min-height:0!important;padding:0!important;margin:0!important;overflow:visible!important}"+
      "html.ag-game-on #quiz-arena-root .lx-util:not(.lx-util-online){position:fixed!important;right:calc(env(safe-area-inset-right,0px) + 8px)!important;left:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 6px)!important;width:fit-content!important;max-width:calc(100vw - 16px)!important;margin:0!important;padding:3px 6px!important;gap:4px!important;border-radius:999px!important;z-index:2147483045!important;opacity:.88;overflow-x:auto;scrollbar-width:none;box-sizing:border-box!important}"+
      "html.ag-game-on #quiz-arena-root .lx-util:not(.lx-util-online)::-webkit-scrollbar{display:none}"+
      "html.ag-game-on.ag-fps-on:not(.ag-fps-top) #quiz-arena-root .lx-util:not(.lx-util-online){max-width:calc(54vw - 10px)!important}"+
      "html.ag-game-on #quiz-arena-root .lx-util.lx-util-online{position:fixed!important;left:calc(env(safe-area-inset-left,0px) + 8px)!important;right:calc(env(safe-area-inset-right,0px) + 8px)!important;bottom:calc(env(safe-area-inset-bottom,0px) + 6px)!important;width:auto!important;max-width:min(520px,calc(100vw - 16px))!important;margin:0 auto!important;z-index:2147483045!important;box-sizing:border-box!important}"+
      "html.ag-game-on.ag-fps-on:not(.ag-fps-top) #quiz-arena-root .lx-util.lx-util-online{bottom:calc(env(safe-area-inset-bottom,0px) + 34px)!important}"+
      "@media(max-width:420px){html.ag-game-on #quiz-arena-root .lx-util:not(.lx-util-online){padding:2.5px 5px!important;gap:3px!important}html.ag-game-on #quiz-arena-root .lx-util:not(.lx-util-online) .lx-qbtn{height:22px;min-width:22px;padding:0 4px;font-size:9.5px;border-radius:7px}html.ag-game-on #quiz-arena-root .lx-util:not(.lx-util-online) .lx-undo{height:22px;padding:0 6px;font-size:9.5px;border-radius:7px}}"+
      "#ag-fps-pill{position:fixed;left:calc(env(safe-area-inset-left,0px) + 8px);bottom:calc(env(safe-area-inset-bottom,0px) + 6px);transform:none;max-width:calc(46vw - 10px);overflow:hidden;box-sizing:border-box;z-index:2147483050;pointer-events:auto;cursor:pointer;user-select:none;-webkit-user-select:none;padding:3.5px 8px;border-radius:999px;background:linear-gradient(180deg,rgba(15,23,42,.78),rgba(2,6,23,.84));-webkit-backdrop-filter:blur(12px) saturate(150%);backdrop-filter:blur(12px) saturate(150%);border:1px solid rgba(148,163,184,.34);color:#f1f5f9;font:800 9.5px/1 system-ui,-apple-system,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.02em;white-space:nowrap;box-shadow:0 6px 16px -6px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.15);display:none;opacity:.86;transition:transform .14s ease,border-color .2s,background .2s,opacity .2s}"+
      "html.bright-mode #ag-fps-pill{background:linear-gradient(180deg,rgba(255,255,255,.84),rgba(241,245,249,.88));border-color:rgba(100,116,139,.34);color:#0f172a;box-shadow:0 6px 14px -6px rgba(15,23,42,.24),inset 0 1px 0 rgba(255,255,255,.95)}"+
      "#ag-fps-pill:active{transform:scale(.95)}"+
      "#ag-fps-pill.expanded{max-width:calc(100vw - 16px);z-index:2147483065;opacity:1}"+
      "@media(max-width:420px){#ag-fps-pill:not(.expanded) .fps-spk{display:none}#ag-fps-pill:not(.expanded){padding:3.5px 7px;gap:4px}}"+
      "#ag-fps-pill.pos-top{left:auto;right:calc(env(safe-area-inset-right,0px) + 8px);bottom:auto;top:calc(env(safe-area-inset-top,0px) + 38px);max-width:calc(100vw - 16px);transform:none;padding:3.5px 8px;font-size:9.5px}"+
      "#ag-fps-pill.pos-top:active{transform:scale(.95)}"+
      "html.ag-game-on #ag-fps-pill.on{display:inline-flex;align-items:center;gap:6px}"+
      "#ag-fps-pill .fps-g{display:inline-flex;align-items:center;gap:4px}"+
      "#ag-fps-pill .fps-dot{width:6px;height:6px;border-radius:50%;flex:none;background:#4ade80;box-shadow:0 0 7px rgba(74,222,128,.9)}"+
      "#ag-fps-pill .fps-dot.warn{background:#facc15;box-shadow:0 0 7px rgba(250,204,21,.9)}"+
      "#ag-fps-pill .fps-dot.low{background:#f87171;box-shadow:0 0 8px rgba(248,113,113,.95)}"+
      "#ag-fps-pill .fps-v{font-weight:900;color:#86efac}#ag-fps-pill .fps-v.warn{color:#fde047}#ag-fps-pill .fps-v.low{color:#fca5a5}"+
      "html.bright-mode #ag-fps-pill .fps-v{color:#15803d}html.bright-mode #ag-fps-pill .fps-v.warn{color:#b45309}html.bright-mode #ag-fps-pill .fps-v.low{color:#dc2626}"+
      "#ag-fps-pill .fps-u{font-size:8.5px;font-weight:800;opacity:.7;margin-left:1.5px}"+
      "#ag-fps-pill .fps-spk{display:inline-flex;align-items:flex-end;gap:1.5px;height:11px;padding:0 1px}"+
      "#ag-fps-pill .fps-spk i{display:block;width:2.5px;border-radius:2px;background:#4ade80;transition:height .18s ease}"+
      "#ag-fps-pill .fps-spk i.warn{background:#facc15}#ag-fps-pill .fps-spk i.low{background:#f87171}"+
      "html.bright-mode #ag-fps-pill .fps-spk i{background:#16a34a}html.bright-mode #ag-fps-pill .fps-spk i.warn{background:#d97706}html.bright-mode #ag-fps-pill .fps-spk i.low{background:#dc2626}"+
      "#ag-fps-pill .fps-ms{font-size:9.5px;font-weight:800;color:#94a3b8}"+
      "html.bright-mode #ag-fps-pill .fps-ms{color:#475569}"+
      "#ag-fps-pill .fps-div{width:1px;height:11px;background:rgba(148,163,184,.34);flex:none}"+
      "#ag-fps-pill .fps-bat{display:inline-flex;align-items:center;gap:4px;font-weight:900;color:#e2e8f0}"+
      "html.bright-mode #ag-fps-pill .fps-bat{color:#0f172a}"+
      "#ag-fps-pill .fps-bat.chg{color:#38bdf8}#ag-fps-pill .fps-bat.warn{color:#fde047}#ag-fps-pill .fps-bat.low{color:#fca5a5}"+
      "html.bright-mode #ag-fps-pill .fps-bat.chg{color:#0284c7}html.bright-mode #ag-fps-pill .fps-bat.warn{color:#b45309}html.bright-mode #ag-fps-pill .fps-bat.low{color:#dc2626}"+
      "#ag-fps-pill .fps-bico{position:relative;display:inline-flex;align-items:center;width:19px;height:10px;padding:1.5px;border-radius:3px;border:1.3px solid currentColor;box-sizing:border-box}"+
      "#ag-fps-pill .fps-bico::after{content:'';position:absolute;right:-3px;top:50%;transform:translateY(-50%);width:2px;height:4.5px;border-radius:0 1.5px 1.5px 0;background:currentColor}"+
      "#ag-fps-pill .fps-bfill{display:block;height:100%;border-radius:1.2px;background:#4ade80;transition:width .35s ease}"+
      "#ag-fps-pill .fps-bat.chg .fps-bfill{background:#38bdf8}#ag-fps-pill .fps-bat.warn .fps-bfill{background:#facc15}#ag-fps-pill .fps-bat.low .fps-bfill{background:#f87171}"+
      "#ag-fps-pill .fps-bbolt{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:8px;line-height:1;color:#fff;text-shadow:0 0 3px #020617}"+
      "#ag-fps-pill .fps-bpriv{font-size:9px;font-weight:800;opacity:.62}"+
      "#ag-fps-pill .fps-eco{padding:1.5px 5px;border-radius:999px;background:rgba(250,204,21,.18);border:1px solid rgba(250,204,21,.45);color:#fde68a;font-size:8.5px;font-weight:900;letter-spacing:.05em}"+
      "html.bright-mode #ag-fps-pill .fps-eco{background:rgba(217,119,6,.14);border-color:rgba(217,119,6,.42);color:#92400e}"+
      "#ag-fps-pill .fps-pos{display:inline-grid;place-items:center;width:16px;height:16px;margin-left:1px;border-radius:999px;border:1px solid rgba(148,163,184,.38);background:rgba(148,163,184,.16);color:inherit;font-size:9px;line-height:1;padding:0;cursor:pointer}";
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
          musicSync(); stopVoice();
          if (AC && AC.state === "running" && AC.suspend) { try { AC.suspend().catch(function () { }); } catch (e) { } }
        } else {
          if (AC && AC.state !== "running" && AC.resume && !P.mute && !agPaused) { try { AC.resume().then(musicSync).catch(function () { }); } catch (e) { } }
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
    else if (a === "cptab") {
      cpActiveTab = k || "color";
      var cw0 = b.closest && b.closest(".cp-wrap");
      if (cw0) {
        cw0.querySelectorAll(".cp-tab").forEach(function (el) {
          var on = el.getAttribute("data-k") === cpActiveTab;
          el.classList.toggle("on", on); el.setAttribute("aria-selected", on ? "true" : "false");
        });
        cw0.querySelectorAll(".cp-pane").forEach(function (el) {
          el.classList.toggle("ag-off", el.getAttribute("data-cpp") !== cpActiveTab);
        });
        paintPiecePickers(cw0); paintAvatarPickers(cw0);
      }
      playSfx("tab");
    }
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
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero){display:flex;flex-direction:column;gap:8px}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > *{order:3}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > .ag-wrap{display:contents}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > .ag-wrap > *{order:3;margin-bottom:0}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > .ag-wrap > .ag-bar{order:0}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > .ag-wrap > .ag-cz{order:2}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > #ag-pane-ludo{display:contents}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > #ag-pane-ludo > .lx{display:contents}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > #ag-pane-ludo > .lx > *{order:3}",
      "#quiz-arena-root:has(#ag-pane-ludo:not(.ag-off) > .lx > .lx-hero) > #ag-pane-ludo > .lx > .lx-hero{order:1}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero){display:flex;flex-direction:column;gap:8px}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > *{order:3}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > .ag-wrap{display:contents}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > .ag-wrap > *{order:3;margin-bottom:0}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > .ag-wrap > .ag-bar{order:0}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > .ag-wrap > .ag-cz{order:2}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > #ag-pane-snakes{display:contents}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > #ag-pane-snakes > *{order:3}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > #ag-pane-snakes > .sl-hero{order:1}",
      "#quiz-arena-root:has(#ag-pane-snakes:not(.ag-off) > .sl-hero) > #ag-pane-snakes > .bg-box{width:100%}",
      R + ".sl-hero{position:relative;overflow:hidden;width:100%;max-width:30rem;margin:0 auto;border-radius:19px;padding:12px 14px;color:#fff;border:1px solid rgba(255,255,255,.14);background:radial-gradient(120% 100% at 90% -10%,rgba(251,191,36,.36),transparent 55%),radial-gradient(90% 90% at -10% 110%,rgba(34,197,94,.34),transparent 55%),radial-gradient(70% 70% at 50% 125%,rgba(239,68,68,.22),transparent 60%),linear-gradient(160deg,#14301f,#0b1020);box-shadow:0 14px 32px -16px rgba(0,0,0,.68),inset 0 1px 0 rgba(255,255,255,.18);animation:slEnter .55s cubic-bezier(.2,.9,.3,1.1) both}",
      R + ".sl-hero-in{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px}",
      R + ".sl-title{font-size:28px;line-height:.95;font-weight:900;letter-spacing:.03em;margin-top:1px;background:linear-gradient(180deg,#fff,#fde68a 55%,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}",
      R + ".sl-title span{display:block;font-size:11px;letter-spacing:.32em;margin-top:4px;background:linear-gradient(90deg,#22c55e,#facc15,#ef4444,#38bdf8);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}",
      R + ".sl-sub{font-size:11px;font-weight:600;color:#cbd5e1;margin-top:5px}",
      R + ".sl-orb{position:absolute;z-index:1;border-radius:50%;opacity:.75;background:radial-gradient(circle at 35% 30%,#fff,currentColor 58%);box-shadow:0 0 14px currentColor;animation:slDrift 6s ease-in-out infinite}",
      R + ".sl-art{flex:none;width:64px;height:64px;margin-right:2px;filter:drop-shadow(0 6px 9px rgba(0,0,0,.45));animation:slBob 3.2s ease-in-out infinite}",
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
      ".ag-hpill{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 52px);transform:translate(-50%,12px);opacity:0;pointer-events:none;z-index:2147483565;padding:7px 14px;border-radius:999px;background:rgba(15,23,42,.94);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1.5px solid rgba(56,189,248,.65);color:#f8fafc;font:800 11.5px/1.25 system-ui,-apple-system,sans-serif;text-align:center;max-width:calc(100vw - 28px);box-shadow:0 10px 26px -6px rgba(0,0,0,.75);transition:opacity .18s ease,transform .18s ease}",
      "html.bright-mode .ag-hpill{background:rgba(255,255,255,.96);border-color:rgba(2,132,199,.5);color:#0f172a;box-shadow:0 10px 24px -6px rgba(15,23,42,.24)}",
      ".ag-hpill.show{opacity:1;transform:translate(-50%,0)}",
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
      R + ".lx-few .lx-tk{width:10px;height:10px}",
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
        "html.ag-game-on " + R + "#ag-pane-ludo .lx-pdl > #ld-focus-dock{grid-column:2;grid-row:4;max-width:520px;margin:0 auto!important}" +
        "html.ag-game-on " + R + "#ag-pane-ludo .lx-pdl > #ld-race{grid-column:2;grid-row:5;width:100%;max-width:540px;margin:0 auto!important}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx-pdl > #sl-focus-dock{grid-column:2;grid-row:5;max-width:520px;margin:0 auto!important}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl{grid-template-rows:auto auto 1fr 1fr auto auto}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .sl-bar-row{grid-column:1 / -1;grid-row:2;max-width:540px}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-cv-wrap{grid-row:3 / 5}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl > .lx-rt:not(.sl-three) > *:nth-child(1),html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl > .lx-rt:not(.sl-three) > *:nth-child(2){grid-row:3}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl > .lx-rb:not(.sl-three) > *:nth-child(1),html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl > .lx-rb:not(.sl-three) > *:nth-child(2){grid-row:4}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl.lx-few > .lx-rt.sl-one > .lx-cell{grid-row:3}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl.lx-few > .lx-rb.sl-one > .lx-cell{grid-row:4}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl:has(.lx-rt.sl-three){grid-template-rows:auto auto auto 1fr auto auto}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl > .lx-rt.sl-three{grid-row:3}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl:has(.lx-rt.sl-three) .bg-cv-wrap,html.ag-game-on " + R + "#ag-pane-snakes .lx.lx-pdl:has(.lx-rt.sl-three) > .lx-rb.sl-one > .lx-cell{grid-row:4}" +
        "html.ag-game-on " + R + "#ag-pane-snakes .sl-util{grid-column:2;grid-row:6;max-width:540px}" +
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
      R + ".lx-br-champ{margin-bottom:12px;padding:12px;border-radius:16px;text-align:center;color:#fff;background:radial-gradient(100% 90% at 50% 0%,rgba(251,191,36,.42),rgba(15,23,42,.86));border:2px solid #fde047;box-shadow:0 10px 26px -8px var(--cc,#fbbf24)}",
      /* ---- v5.12 Phase 1: Quick-Chat Drawer, Bell Ping, Room Titles, Turn Clock & Career Badges ---- */
      ".ag-qc-bg{position:fixed;inset:0;z-index:2147483510;display:flex;align-items:flex-end;justify-content:center;padding:10px;background:rgba(2,6,23,.6);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:agFadeIn .16s ease-out}",
      ".ag-qc-sheet{width:100%;max-width:440px;border-radius:20px;padding:12px 12px calc(env(safe-area-inset-bottom,0px) + 12px);color:#f8fafc;background:linear-gradient(165deg,#1e1b4b,#0f172a);border:1.5px solid rgba(251,191,36,.52);box-shadow:0 -12px 40px -8px rgba(0,0,0,.85);animation:agQcUp .2s cubic-bezier(.2,1.2,.4,1)}",
      "html.bright-mode .ag-qc-sheet{color:#0f172a;background:linear-gradient(165deg,#ffffff,#f1f5f9);border-color:rgba(217,119,6,.55)}",
      "@keyframes agQcUp{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}",
      ".ag-qc-hd{display:flex;align-items:center;gap:8px;margin-bottom:9px}",
      ".ag-qc-hd b{flex:1;font-size:14.5px;font-weight:900}",
      ".ag-qc-bell{padding:5px 10px;border-radius:999px;border:1.5px solid #fde047;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff!important;font-size:11.5px;font-weight:900;cursor:pointer;box-shadow:0 4px 12px -4px rgba(245,158,11,.7)}",
      ".ag-qc-bell:active{transform:scale(.94)}",
      ".ag-qc-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:9px}",
      ".ag-qc-tab{padding:6px 4px;border-radius:10px;border:1.2px solid rgba(148,163,184,.32);background:rgba(148,163,184,.12);color:inherit;font-size:11.5px;font-weight:800;cursor:pointer}",
      ".ag-qc-tab.on{background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1f1300!important;border-color:#fef08a}",
      ".ag-qc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}",
      ".ag-qc-msg{padding:9px 8px;border-radius:12px;border:1.2px solid rgba(148,163,184,.28);background:rgba(148,163,184,.14);color:inherit;font-size:12.5px;font-weight:800;text-align:center;cursor:pointer;transition:transform .12s}",
      ".ag-qc-msg:active{transform:scale(.95)}",
      R + ".lx-qchat-open{background:linear-gradient(135deg,rgba(251,191,36,.32),rgba(245,158,11,.18))!important;border-color:rgba(253,224,71,.62)!important;color:#fef3c7!important}",
      R + ".lx-bell-btn{background:rgba(245,158,11,.24)!important;border-color:rgba(253,224,71,.65)!important}",
      R + ".lx-hurry-ping{animation:lxHurryPing .88s cubic-bezier(.36,.07,.19,.97) both!important}",
      "@keyframes lxHurryPing{0%,100%{transform:scale(1)}15%,45%,75%{transform:scale(1.06) rotate(-2deg);box-shadow:0 0 0 3px #fde047,0 0 24px 4px rgba(245,158,11,.9)}30%,60%{transform:scale(1.06) rotate(2deg)}}",
      R + ".lx-cbadge{display:inline-block;max-width:100%;padding:1px 5px;border-radius:999px;background:rgba(15,23,42,.56);border:1px solid rgba(253,224,71,.62);color:#fef08a;font-size:7.6px;line-height:1.2;font-weight:900;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 1px rgba(0,0,0,.6)}",
      R + ".lx-row.sl-three .lx-cbadge{display:none}",
      R + ".lx-lob-badge{display:inline-block;margin-left:5px;padding:1.5px 6px;border-radius:999px;background:rgba(251,191,36,.2);border:1px solid rgba(251,191,36,.6);color:var(--ag-actx);font-size:9.5px;font-weight:900;vertical-align:1px}",
      R + ".lx-rtitle-pill{flex:none;max-width:118px;padding:3px 7px;border-radius:999px;background:rgba(251,191,36,.2);border:1px solid rgba(251,191,36,.58);color:var(--ag-actx);font-size:10px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      R + ".lx-lob-title{font-size:15px;font-weight:900;color:var(--ag-actx);margin:-2px 0 6px;letter-spacing:.01em}",
      R + ".lx-clk-row{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:6px}",
      R + ".lx-clk-b{padding:6px 4px;border-radius:11px;border:1.4px solid var(--ag-bd);background:var(--ag-bg);color:var(--ag-t2);font-size:11px;font-weight:900;transition:.14s}",
      R + ".lx-clk-b:active{transform:scale(.94)}",
      R + ".lx-clk-b.on{background:linear-gradient(135deg,#fde047,#f59e0b);color:#1f1300!important;border-color:#fef08a;box-shadow:0 3px 10px -4px rgba(245,158,11,.7)}",
      ".ag-bd-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:7px;max-height:54vh;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y}",
      ".ag-bd-it{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 9px;border-radius:13px;border:1.5px solid rgba(148,163,184,.28);background:rgba(148,163,184,.12);color:inherit;text-align:left;cursor:pointer;transition:transform .12s,border-color .16s}",
      ".ag-bd-it:active:not(:disabled){transform:scale(.96)}",
      ".ag-bd-it.eq{border-color:#fde047;background:rgba(251,191,36,.22);box-shadow:0 0 0 1px #fde047}",
      ".ag-bd-it.lock{opacity:.62;cursor:not-allowed}",
      ".ag-bd-nm{font-size:12px;font-weight:900;line-height:1.2}",
      ".ag-bd-sub{font-size:10px;font-weight:700;opacity:.78;line-height:1.2}",
      ".ag-bd-bar{display:block;width:100%;height:4px;border-radius:99px;background:rgba(148,163,184,.25);margin-top:4px;overflow:hidden}",
      ".ag-bd-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#fbbf24,#f97316)}"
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
    root.addEventListener("touchend", unlockAudio, { passive: true });
    root.addEventListener("click", unlockAudio, { passive: true });
    root.addEventListener("animationend", function (ev) {
      if (ev.animationName === "lxEnter" && ev.target && ev.target.classList) {
        ev.target.classList.remove("lx-enter");
        if (ev.target.style && ev.target.style.animationDelay) ev.target.style.animationDelay = "";
      }
    });
    window.addEventListener("keydown", keyGuard, true);
    window.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      var md = document.getElementById("ag-card-drawer") || document.getElementById("ag-qchat-drawer") || document.getElementById("ag-badge-modal") || document.getElementById("ag-rules-modal") || document.getElementById("ag-hist-modal") || document.getElementById("ag-lb-modal");
      if (md) { if (md.id === "ag-card-drawer") { closeCardDrawer(true); } else { var wasMod = (md.id === "ag-rules-modal" || md.id === "ag-badge-modal"); md.remove(); if (wasMod) emit("modal"); } e.preventDefault(); e.stopImmediatePropagation(); }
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
    version: "5.12.5",
    showBadgeModal: showBadgeModal,
    getEquippedBadge: getEquippedBadge,
    badgeLabelOf: badgeLabelOf,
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
    armQuitBtn: armQuitBtn,
    extractRoomCode: extractRoomCode,
    showHintPill: showHintPill,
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
    panFromXY: panFromXY,
    getStereo: function () { return P.stereo || "atmos"; },
    playCrowd: playCrowd,
    playVoice: playVoice,
    previewVoice: previewVoice,
    getActiveVoiceInfo: getActiveVoiceInfo,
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
        ["🎴", "<b>5 Power Cards:</b> Use <b>✨ 6</b> (guaranteed 6), <b>🛡️ Shield</b> (blocks captures), <b>🧲 ±1 Nudge</b> (shift roll ±1), <b>❄️ Freeze</b> (skip a rival's next turn), and <b>⚡ 2× Sprint</b> (double your next non-6 roll up to 10 steps)."],
        ["🤝", "<b>2v2 Teams &amp; Safe Swap:</b> Opposite corners pair up and win once both teammates finish. With <b>🔄 2v2 Safe Swap</b>, a yard-stuck teammate can swap once per match onto their partner's Safe Star."],
        ["🕹️", "<b>House Rules &amp; Modes:</b> Mix <b>↩️ Home Bounce</b> (rebound on Home-lane over-roll), <b>🪑 Face-to-Face 180°</b> (tabletop 2P split HUD), <b>Bot Personalities &amp; Adaptive AI</b>, <b>⚔️ Bounty Hunt</b>, <b>⚡ 15T Rush</b>, <b>🔓 Kill to Enter</b>, <b>🧱 Blockades</b>, <b>💀 Sudden Death</b>, <b>🔥 Revenge</b>, <b>🎯 No-Mercy</b>, <b>✨ Star Teleport</b>, <b>🌫️ Fog</b>, and <b>🎁 Crates</b>."],
        ["🎥", "<b>Studio &amp; Shortcuts:</b> Tune <b>Turn Clock (10s/18s/30s/Off)</b>, <b>Camera Zoom</b>, <b>Callouts</b> &amp; <b>Dice Throw</b> in Arena Studio. Keys: <b>Space</b> roll, <b>P/Esc</b> pause, <b>G</b> Lucky 6, <b>S</b> Shield, <b>N</b> Nudge, <b>F</b> Freeze, <b>X</b> 2× Sprint."]
      ] : [
        ["🎯", "<b>Classic (100), Sprint (50) &amp; Twin-Token:</b> Race 1 or <b>2 Twin Tokens</b> to the summit. Pick <b>Exact</b>, <b>Bounce-Back</b>, or <b>Relaxed</b> finish rules on Setup."],
        ["🗺️", "<b>Maps &amp; Custom Builder:</b> Play <b>Standard</b>, <b>Daily IST</b>, <b>Shuffled</b>, or design your own layout in the <b>✏️ Board Builder</b> (playable offline and in Online Rooms)."],
        ["🎴", "<b>5 Power Cards (Offline):</b> Earn <b>✨ Lucky 6</b>, <b>🛡️ Snake Shield</b>, <b>🧲 ±1 Nudge</b>, <b>🪈 Charmer Flute</b> (land on a snake tail to ride UP to its head), and <b>🟤 Trap-Setter</b> (drop a 2-turn Mud Trap behind you to halt rivals)."],
        ["⚡", "<b>Board Twists &amp; Modes:</b> Toggle <b>❤️ Survival Hearts (3 Lives)</b> (snake bites cost 1 Heart instead of sliding; 0 Hearts eliminates you!), <b>🥚 Snake Eggs</b> (3-turn countdown — crush for a free Power Card or let it hatch a new snake!), <b>🌬️ High Wind</b>, <b>🌧️ Monsoon</b>, <b>✨ Golden Ladder</b>, <b>☠️ Venom</b>, <b>⇄ Rival Swaps</b>, <b>🪙 Coin Forge</b>, <b>🌋 Escalation</b>, <b>🔥 Sudden Shrink</b>, <b>🌫️ Fog of War</b>, and <b>🎁 Crates</b>."],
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
    armQuitBtn: armQuitBtn,
    extractRoomCode: extractRoomCode,
    showHintPill: showHintPill,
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
    openQuickChatDrawer: openQuickChatDrawer,
    openCardDrawer: openCardDrawer,
    closeCardDrawer: closeCardDrawer,
    closeQuickChatDrawer: closeQuickChatDrawer,
    triggerHurryFx: triggerHurryFx,
    normTurnSec: normTurnSec,
    turnClockMs: turnClockMs,
    turnClockTag: turnClockTag,
    normRoomTitle: normRoomTitle,
    savedRoomTitle: savedRoomTitle,
    saveRoomTitle: saveRoomTitle,
    getEquippedBadge: getEquippedBadge,
    setEquippedBadge: setEquippedBadge,
    badgeLabelOf: badgeLabelOf,
    badgePillHTML: badgePillHTML,
    showBadgeModal: showBadgeModal,
    paintAvatarPickers: paintAvatarPickers,
    paintPiecePickers: paintPiecePickers,
    paintPodiumTokens: paintPodiumTokens,
    pauseOverlayHTML: pauseOverlayHTML,
    pieceLabelOf: pieceLabelOf,
    piecePickerInnerHTML: piecePickerInnerHTML,
    panFromX: panFromX,
    panFromXY: panFromXY,
    playHopSfx: playHopSfx,
    playSfx: playSfx,
    playCrowd: playCrowd,
    playVoice: playVoice,
    previewVoice: previewVoice,
    getActiveVoiceInfo: getActiveVoiceInfo,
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
        R + ".lx-hero{position:relative;overflow:hidden;width:100%;max-width:30rem;margin:0 auto;border-radius:19px;padding:12px 14px;color:#fff;border:1px solid rgba(255,255,255,.14);background:radial-gradient(120% 100% at 90% -10%,rgba(251,191,36,.38),transparent 55%),radial-gradient(90% 90% at -10% 110%,rgba(56,189,248,.32),transparent 55%),radial-gradient(70% 70% at 50% 125%,rgba(239,68,68,.25),transparent 60%),linear-gradient(160deg,#1e1b4b,#0b1020);box-shadow:0 14px 32px -16px rgba(0,0,0,.68),inset 0 1px 0 rgba(255,255,255,.18)}",
        R + ".lx-hero-in{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px}",
        R + ".lx-kick{font-size:10px;font-weight:800;letter-spacing:.28em;color:#fde68a;opacity:.9}",
        R + ".lx-title{font-size:29px;line-height:.95;font-weight:900;letter-spacing:.03em;margin-top:1px;background:linear-gradient(180deg,#fff,#fde68a 55%,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}",
        R + ".lx-title span{display:block;font-size:11.5px;letter-spacing:.46em;margin-top:4px;background:linear-gradient(90deg,#ef4444,#facc15,#22c55e,#38bdf8);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}",
        R + ".lx-sub{font-size:11px;font-weight:600;color:#cbd5e1;margin-top:5px}",
        R + ".lx-orb{position:absolute;z-index:1;border-radius:50%;opacity:.75;background:radial-gradient(circle at 35% 30%,#fff,currentColor 58%);box-shadow:0 0 14px currentColor;animation:lxDrift 6s ease-in-out infinite}",
        R + ".lx-hero .lx-die{--s:50px;margin:2px 6px 2px 0}",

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
        R + ".lx-slot{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 10px;border-radius:14px;background:var(--ag-bg2);border:1.5px solid var(--ag-bd);font-size:13px;font-weight:800;min-width:0}",
        "@media(max-width:410px){" + R + ".lx-slot .cp-lob-acts{width:100%;justify-content:flex-end;margin-top:-2px}}",
        R + ".lx-lob-acts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:12px 0}",
        R + ".lx-lob-acts .bg-sec{padding:.58rem .35rem;font-size:11px;border-radius:13px;white-space:nowrap}",
        R + ".lx-slot.me{border-color:var(--ag-onb);background:var(--ag-on)}",
        /* ==============================================================
         * v5.11.0 ARCADE LOBBY UI REDESIGN (Bright + Dark Mode WOW)
         * ============================================================== */
        R + ".arc-lobby{display:flex;flex-direction:column;gap:8px;width:100%;max-width:30rem;margin:0 auto;padding-bottom:14px}",
        /* Friendly One-Tap Quick-Start Strip */
        R + ".arc-qs{border-radius:17px;padding:8px 9px;background:linear-gradient(155deg,rgba(30,41,59,.88),rgba(15,23,42,.92));border:1.5px solid rgba(56,189,248,.34);box-shadow:0 8px 20px -12px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.1)}",
        "html.bright-mode " + R + ".arc-qs{background:linear-gradient(155deg,#ffffff,#eff6ff);border-color:rgba(14,165,233,.32);box-shadow:0 8px 18px -12px rgba(14,165,233,.28),inset 0 1px 0 #ffffff}",
        R + ".arc-qs-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;font-size:10px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--ag-tx)}",
        R + ".arc-qs-hd small{font-size:9px;font-weight:700;letter-spacing:0;text-transform:none;color:var(--ag-t2)}",
        R + ".arc-qs-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}",
        R + ".arc-qs-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.5px;padding:6px 3px 5px;border-radius:12px;border:1.4px solid rgba(148,163,184,.28);border-bottom-width:3px;background:rgba(30,41,59,.72);color:var(--ag-tx);text-align:center;transition:transform .12s,border-color .16s,background .16s,box-shadow .16s}",
        "html.bright-mode " + R + ".arc-qs-btn{background:#ffffff;border-color:rgba(148,163,184,.36);color:#0f172a}",
        R + ".arc-qs-btn:active{transform:translateY(2px);border-bottom-width:1.4px}",
        R + ".arc-qs-btn i{font-style:normal;font-size:15px;line-height:1.05}",
        R + ".arc-qs-btn b{font-size:10px;font-weight:900;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
        R + ".arc-qs-btn span{font-size:8.4px;font-weight:700;line-height:1.05;color:var(--ag-t2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
        R + ".arc-qs-btn.on{background:linear-gradient(145deg,var(--qc,#3b82f6),var(--qc2,#2563eb))!important;border-color:rgba(255,255,255,.78)!important;border-bottom-color:var(--qsh,#1d4ed8)!important;color:#ffffff!important;box-shadow:0 6px 14px -6px var(--qc,#3b82f6)}",
        R + ".arc-qs-btn.on b," + R + ".arc-qs-btn.on span{color:#ffffff!important}",
        /* Clear Step Number Badges */
        R + ".arc-step{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:999px;flex:none;background:linear-gradient(135deg,#38bdf8,#6366f1);color:#fff;font-size:9.5px;font-weight:900;box-shadow:0 2px 6px -1px rgba(99,102,241,.65)}",
        /* Sticky Bottom Launch Dock with Soft Frosted Skirt (Prevents Card Bleed Between Bars) */
        "@keyframes arcDockPulse{0%{transform:scale(1);box-shadow:0 14px 30px -10px rgba(0,0,0,.78),0 0 0 0 rgba(74,222,128,.75)}45%{transform:scale(1.022);box-shadow:0 16px 32px -8px rgba(0,0,0,.8),0 0 0 6px rgba(74,222,128,0)}100%{transform:scale(1);box-shadow:0 14px 30px -10px rgba(0,0,0,.78),0 0 0 0 rgba(74,222,128,0)}}",
        R + ".arc-dock{position:sticky;bottom:calc(var(--as-bot,72px) + 6px);z-index:14;isolation:isolate;display:flex;align-items:center;gap:10px;padding:7px 8px 7px 12px;border-radius:16px;background:rgba(11,16,38,.94);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1.5px solid rgba(74,222,128,.48);box-shadow:0 12px 28px -8px rgba(0,0,0,.78),0 0 0 1px rgba(255,255,255,.08)}",
        R + ".arc-dock::before{content:'';position:absolute;left:0;right:0;top:100%;height:14px;border-radius:0 0 14px 14px;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(11,16,38,.58) 0%,rgba(11,16,38,0) 100%)}",
        "html.bright-mode " + R + ".arc-dock{background:rgba(255,255,255,.96);border-color:rgba(22,163,74,.42);box-shadow:0 12px 26px -10px rgba(15,23,42,.22),0 0 0 1px rgba(15,23,42,.06)}",
        "html.bright-mode " + R + ".arc-dock::before{background:linear-gradient(180deg,rgba(248,250,252,.65) 0%,rgba(248,250,252,0) 100%)}",
        R + ".arc-dock.arc-dock-pulse{animation:arcDockPulse .52s cubic-bezier(.22,1.25,.38,1)}",
        R + ".arc-dock-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}",
        R + ".arc-dock-t{font-size:11.5px;font-weight:900;color:var(--ag-tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".arc-dock-s{font-size:9.8px;font-weight:700;color:var(--ag-t2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".arc-dock-go{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:8px 14px;border-radius:13px;border:1.5px solid #bbf7d0;background:linear-gradient(180deg,#4ade80,#22c55e 48%,#16a34a);color:#ffffff!important;font-size:12px;font-weight:900;letter-spacing:.04em;text-shadow:0 1px 2px rgba(0,0,0,.32);box-shadow:0 3px 0 #15803d,0 8px 16px -6px rgba(22,163,74,.75);transition:transform .1s,box-shadow .1s;white-space:nowrap}",
        R + ".arc-dock-go:active{transform:translateY(2px);box-shadow:0 1px 0 #15803d}",
        R + ".arc-dock-go.cup{background:linear-gradient(180deg,#fef08a,#fbbf24 48%,#f59e0b);border-color:#fef9c3;color:#2b1200!important;text-shadow:none;box-shadow:0 3px 0 #b45309,0 8px 16px -6px rgba(245,158,11,.7)}",
        R + ".arc-dock-go.show{background:linear-gradient(180deg,#c084fc,#9333ea 48%,#6d28d9);border-color:#e9d5ff;box-shadow:0 3px 0 #4c1d95,0 8px 16px -6px rgba(147,51,234,.75)}",
        R + ".arc-dock-go .ag-i{width:13px;height:13px}",
        R + ".lx-g4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}",
        /* Compact Single-Row Player Profile & XP Strip */
        R + ".arc-prof{position:relative;overflow:hidden;border-radius:17px;padding:9px 11px;color:#fff;background:radial-gradient(120% 95% at 100% 0%,rgba(251,191,36,.32),transparent 52%),radial-gradient(90% 90% at 0% 100%,rgba(56,189,248,.28),transparent 55%),linear-gradient(145deg,#1e1b4b 0%,#2e1065 52%,#0f172a 100%);border:1.5px solid rgba(251,191,36,.42);box-shadow:0 10px 22px -12px rgba(30,27,75,.7),inset 0 1px 0 rgba(255,255,255,.22)}",
        R + ".arc-prof-sl{background:radial-gradient(120% 95% at 100% 0%,rgba(250,204,21,.28),transparent 52%),radial-gradient(90% 90% at 0% 100%,rgba(34,197,94,.32),transparent 55%),linear-gradient(145deg,#064e3b 0%,#14301f 55%,#0f172a 100%);border-color:rgba(74,222,128,.45)}",
        R + ".arc-prof-top{display:flex;align-items:center;flex-wrap:nowrap;gap:7px}",
        R + ".arc-lv-badge{width:34px;height:34px;border-radius:11px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(180deg,#fef08a,#f59e0b 65%,#d97706);border:1.5px solid #fffbeb;color:#2b1200;box-shadow:0 3px 10px -2px rgba(245,158,11,.85),inset 0 1px 0 rgba(255,255,255,.75)}",
        R + ".arc-lv-badge span{font-size:7.5px;font-weight:900;letter-spacing:.08em;line-height:1;opacity:.85}",
        R + ".arc-lv-badge b{font-size:15px;font-weight:900;line-height:1}",
        R + ".arc-prof-meta{flex:1;min-width:0}",
        R + ".arc-prof-nm{font-size:13px;font-weight:900;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px rgba(0,0,0,.5)}",
        R + ".arc-prof-sub{display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;font-size:10px;font-weight:700;color:#cbd5e1;margin-top:2px;line-height:1.2}",
        R + ".arc-prof-sub .lx-lob-badge{margin-left:0;padding:1px 6px;font-size:9px;line-height:1.25}",
        R + ".arc-prof-acts{display:flex;align-items:center;gap:4px;flex:none}",
        R + ".arc-pbtn{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:5px 8px;border-radius:999px;border:1.2px solid rgba(255,255,255,.28);background:rgba(255,255,255,.14);color:#fff!important;font-size:10px;font-weight:800;white-space:nowrap;transition:transform .12s,background .18s}",
        R + ".arc-pbtn:active{transform:scale(.92)}",
        R + ".arc-pbtn.gold{background:linear-gradient(180deg,#fde047,#f59e0b);border-color:#fef9c3;color:#2b1200!important;box-shadow:0 3px 10px -2px rgba(251,191,36,.75)}",
        R + ".arc-pbtn .lx-pci{width:13px;height:13px}",
        "@media(max-width:430px){" + R + ".arc-pbtn-lbl{display:none}" + R + ".arc-pbtn:not(.gold){padding:5px 7px;min-width:29px}" + "}",
        R + ".arc-xp-bar{height:6px;border-radius:999px;background:rgba(2,6,23,.52);border:1px solid rgba(255,255,255,.14);margin-top:7px;overflow:hidden}",
        R + ".arc-xp-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#38bdf8,#4ade80 50%,#facc15);box-shadow:0 0 10px rgba(74,222,128,.75);transition:width .4s ease}",
        R + ".arc-badges{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}",
        R + ".arc-badges span{font-size:9.5px;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);color:#fef08a}",
        R + ".arc-m-hd{font-size:10px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#fde68a;margin:7px 0 4px}",
        R + ".arc-ms{display:flex;flex-direction:column;gap:4px;margin-top:6px}",
        R + ".arc-m{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:10px;background:rgba(2,6,23,.32);border:1px solid rgba(255,255,255,.1);font-size:11px;font-weight:700}",
        R + ".arc-m.done{background:rgba(34,197,94,.2);border-color:rgba(74,222,128,.45)}",
        R + ".arc-m-tx{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".arc-m-bar{width:60px;height:5px;border-radius:999px;background:rgba(255,255,255,.16);overflow:hidden;flex:none}",
        R + ".arc-m-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#fbbf24,#f97316)}",
        R + ".arc-m.done .arc-m-bar i{background:linear-gradient(90deg,#4ade80,#22c55e)}",
        R + ".arc-m-ct{flex:none;font-size:10px;font-weight:900;color:#e2e8f0;min-width:28px;text-align:right}",
        /* Arcade Section Decks (Elevated, Tinted Glass in Dark & Bright Modes) */
        R + ".arc-deck{position:relative;border-radius:18px;padding:11px;background:linear-gradient(165deg,rgba(30,41,59,.84),rgba(15,23,42,.92));border:1.5px solid rgba(129,140,248,.3);box-shadow:0 10px 24px -12px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.1)}",
        "html.bright-mode " + R + ".arc-deck{background:linear-gradient(165deg,#ffffff 0%,#f5f3ff 100%);border:1.5px solid rgba(99,102,241,.24);box-shadow:0 10px 24px -14px rgba(59,130,246,.22),0 2px 6px -2px rgba(15,23,42,.08),inset 0 1px 0 #ffffff}",
        "html.bright-mode " + R + ".arc-deck.arc-twists{background:linear-gradient(165deg,#ffffff 0%,#fdf2f8 100%);border-color:rgba(236,72,153,.24)}",
        "html.bright-mode " + R + ".arc-deck.arc-seats{background:linear-gradient(165deg,#ffffff 0%,#ecfdf5 100%);border-color:rgba(16,185,129,.26)}",
        R + ".arc-deck.arc-twists{padding:0;overflow:hidden}",
        R + ".arc-sec-hd{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--ag-tx);margin-bottom:6px;white-space:nowrap}",
        R + ".arc-sec-ic{width:21px;height:21px;border-radius:7px;flex:none;display:grid;place-items:center;font-size:12px;line-height:1;background:linear-gradient(135deg,var(--c1,#3b82f6),var(--c2,#6366f1));color:#fff;box-shadow:0 2px 6px -2px var(--c1,#3b82f6)}",
        R + ".arc-sec-ic .ag-i{width:12px;height:12px;stroke-width:2.5;color:#fff}",
        /* Compact Segmented Pill Controls (Cuts Deck 1 Scroll Height in Half) */
        R + ".arc-seg{display:flex;gap:4px;padding:3px;border-radius:13px;background:rgba(15,23,42,.56);border:1.2px solid rgba(148,163,184,.24)}",
        "html.bright-mode " + R + ".arc-seg{background:#eef2f7;border-color:rgba(148,163,184,.36)}",
        R + ".arc-seg-b{flex:1 1 0;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:7px 6px;border-radius:10px;border:1.2px solid transparent;background:transparent;color:var(--ag-t2);font-size:11.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:transform .12s,background .18s,color .18s,box-shadow .18s}",
        R + ".arc-seg-b:active{transform:scale(.96)}",
        R + ".arc-seg-b.on{background:linear-gradient(135deg,var(--tc,#3b82f6),var(--tc2,#2563eb));border-color:rgba(255,255,255,.55);color:#ffffff!important;box-shadow:0 3px 10px -3px var(--tc,#3b82f6),inset 0 1px 0 rgba(255,255,255,.45);text-shadow:0 1px 2px rgba(0,0,0,.22)}",
        R + ".arc-seg-b small{font-size:9.5px;font-weight:700;opacity:.82}",
        R + ".arc-seg-b.on small{opacity:.95}",
        "@media(max-width:360px){" + R + ".arc-seg-b{font-size:10.5px;padding:6px 4px;gap:3px}}",
        /* Tactile 3D Color-Coded Arcade Tiles */
        R + ".lx-tile.arc-t{position:relative;overflow:hidden;border-radius:14px;padding:8px 6px 7px;background:rgba(30,41,59,.78);border:1.5px solid rgba(148,163,184,.28);box-shadow:0 3px 0 rgba(2,6,23,.5),inset 0 1px 0 rgba(255,255,255,.08);transition:transform .12s,box-shadow .18s,border-color .18s,background .18s}",
        "html.bright-mode " + R + ".lx-tile.arc-t{background:#ffffff;border:1.5px solid rgba(148,163,184,.36);box-shadow:0 3px 0 rgba(148,163,184,.28),0 4px 10px -4px rgba(15,23,42,.1)}",
        R + ".lx-tile.arc-t:active{transform:translateY(2px) scale(.97);box-shadow:0 1px 0 rgba(0,0,0,.3)}",
        R + ".lx-tile.arc-t .ic{width:30px;height:30px;border-radius:10px;flex:none;background:linear-gradient(135deg,var(--tc,#3b82f6),var(--tc2,#6366f1));color:#fff;box-shadow:0 3px 9px -3px var(--tc,#3b82f6),inset 0 1px 0 rgba(255,255,255,.4);font-size:15px}",
        R + ".lx-tile.arc-t .ic .ag-i{width:15px;height:15px;stroke-width:2.3}",
        /* Compact Horizontal Arcade Mode Tiles */
        R + ".lx-tile.arc-mode{flex-direction:row;align-items:center;justify-content:flex-start;gap:8px;padding:7px 9px;text-align:left}",
        R + ".arc-mt{display:flex;flex-direction:column;min-width:0;flex:1;gap:1px}",
        R + ".lx-tile.arc-mode .t{font-size:12px;font-weight:900;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".lx-tile.arc-mode .s{font-size:9.8px;font-weight:700;line-height:1.15;color:var(--ag-t2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        /* Compact Vertical 3-Col Tiles & 5-Col Bot Difficulty Pills */
        R + ".lx-tile.arc-compact{padding:7px 4px 6px;gap:2.5px}",
        R + ".lx-tile.arc-compact .ic{width:28px;height:28px;border-radius:9px;font-size:14px}",
        R + ".lx-tile.arc-compact .ic .ag-i{width:14px;height:14px}",
        R + ".lx-tile.arc-compact .t{font-size:11.2px;font-weight:900;line-height:1.1}",
        R + ".lx-tile.arc-compact .s{font-size:9.2px;font-weight:700;line-height:1.1}",
        R + ".lx-tile.arc-diff{padding:6px 2px 5px;gap:2px;border-radius:12px}",
        R + ".arc-de{font-size:15px;line-height:1}",
        R + ".lx-tile.arc-diff .t{font-size:10.5px;font-weight:900;line-height:1.1}",
        R + ".lx-tile.arc-pcount{flex-direction:row;justify-content:center;align-items:center;padding:7px 4px;gap:4px;border-radius:13px}",
        R + ".lx-tile.arc-pcount .t{font-size:13px;font-weight:900;line-height:1}",
        R + ".lx-tile.arc-pcount .dots{gap:2.5px}",
        R + ".lx-tile.arc-pcount .dots i{width:7.5px;height:7.5px}",
        /* SELECTED 3D ARCADE TILE STATE — Vivid Saturated Fill, Crisp White Text & 3D Lip */
        R + ".lx-tile.arc-t.on{background:linear-gradient(135deg,var(--tc,#3b82f6),var(--tc2,#6366f1))!important;border-color:rgba(255,255,255,.78)!important;color:#ffffff!important;box-shadow:0 3px 0 var(--tsh,#1d4ed8),0 8px 18px -6px var(--tc,#3b82f6),inset 0 1px 0 rgba(255,255,255,.55)!important}",
        R + ".lx-tile.arc-t.on .t{color:#ffffff!important;text-shadow:0 1px 2px rgba(0,0,0,.28)}",
        R + ".lx-tile.arc-t.on .s{color:rgba(255,255,255,.88)!important}",
        R + ".lx-tile.arc-t.on .ic{background:rgba(255,255,255,.24)!important;color:#fff!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.45)!important}",
        R + ".lx-tile.arc-t.on::after{content:'✓';position:absolute;top:4px;right:4px;width:14px;height:14px;border-radius:999px;display:grid;place-items:center;background:rgba(255,255,255,.92);color:var(--tsh,#1d4ed8);font-size:9px;font-weight:900;box-shadow:0 1px 4px rgba(0,0,0,.28)}",
        R + ".lx-tile.arc-diff.on::after," + R + ".lx-tile.arc-pcount.on::after{display:none}",
        R + ".lx-tile.arc-pcount.on .dots i{box-shadow:0 0 0 1.5px rgba(255,255,255,.9),0 2px 4px rgba(0,0,0,.35)}",
        R + ".arc-note{margin-top:6px;padding:4px 9px;border-radius:9px;text-align:center;font-size:10.5px;font-weight:800;color:var(--ag-t2);background:rgba(148,163,184,.12);border:1px dashed rgba(148,163,184,.3)}",
        "html.bright-mode " + R + ".arc-note{background:rgba(99,102,241,.08);border-color:rgba(99,102,241,.24);color:#334155}",
        /* Collapsible Arcade Twists & Rules Header + Calm Frosted Summary Chips */
        R + ".arc-acc-hd{width:100%;display:flex;align-items:center;gap:8px;padding:9px 11px;border:0;background:transparent;text-align:left}",
        R + ".arc-acc-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}",
        R + ".arc-acc-t b{font-size:11.5px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;color:var(--ag-tx)}",
        R + ".arc-chips{display:flex;flex-wrap:wrap;gap:4px}",
        R + ".arc-chips i{display:inline-flex;align-items:center;gap:4px;font-style:normal;font-size:9.8px;font-weight:800;padding:2.5px 7px;border-radius:999px;color:#e2e8f0;background:rgba(148,163,184,.18);border:1px solid rgba(148,163,184,.28)}",
        R + ".arc-chips i::before{content:'';width:6px;height:6px;border-radius:50%;flex:none;background:var(--ch,#6366f1)}",
        R + ".arc-chips i.more::before{display:none}",
        R + ".arc-chips i.more{color:var(--ag-actx);background:var(--ag-on);border-color:var(--ag-onb)}",
        "html.bright-mode " + R + ".arc-chips i{color:#1e293b;background:#f8fafc;border-color:rgba(148,163,184,.42)}",
        "html.bright-mode " + R + ".arc-chips i.more{color:#92400e;background:#fef3c7;border-color:#f59e0b}",
        R + ".arc-acc-pill{flex:none;padding:4px 9px;border-radius:999px;font-size:10px;font-weight:900;background:rgba(168,85,247,.16);border:1px solid rgba(168,85,247,.42);color:var(--ag-tx)}",
        "html.bright-mode " + R + ".arc-acc-pill{background:#f3e8ff;border-color:#c084fc;color:#6b21a8}",
        R + ".arc-acc-body{padding:2px 11px 11px;border-top:1px solid var(--ag-bd)}",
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
        "@media(max-width:410px){" + R + ".lx-top{gap:2px}" + R + ".lx-top .lx-ib{width:25px;height:25px;border-radius:8px}" + R + ".lx-top .lx-ib .ag-i{width:12.5px;height:12.5px}" + R + ".lx-top .lx-pill{height:25px;padding:0 .38rem;font-size:9.5px}" + R + ".lx-top .sl-dbadge," + R + ".lx-top .lx-mbadge," + R + ".lx-top .lx-spec-pill," + R + ".lx-top .lx-show-pill{font-size:8.5px;padding:2.5px 5px}" + R + ".lx-top .lx-msg{padding:.26rem .38rem;font-size:10.5px}}",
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
        R + ".lx-tks{display:flex;gap:2.5px;margin-top:2px;max-width:100%;position:relative;z-index:3}",
        R + ".lx-tk{flex:none;width:8px;height:8px;border-radius:50%;background:rgba(0,0,0,.3);border:1.2px solid rgba(255,255,255,.75);transition:all .3s}",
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
        R + ".lx-pd .lx-tks{gap:2px}",
        R + ".lx-pd .lx-tk{width:7px;height:7px}",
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
        R + "#ag-pane-ludo .lx-pc.lx-emb{margin-right:0;padding-right:11px;min-width:0}",
        R + "#ag-pane-ludo .lx-pc.lx-emb.lx-has-tbar{padding-right:11px}",
        R + "#ag-pane-ludo .lx-pc.lx-emb .lx-tbar{right:2px;width:6px;top:6px;bottom:6px}",
        R + "#ag-pane-ludo .lx-few .lx-pc.lx-emb{margin-right:0;padding-right:14px}",
        R + "#ag-pane-ludo .lx-few .lx-pc.lx-emb.lx-has-tbar{padding-right:14px}",
        R + "#ag-pane-ludo .lx-few .lx-tbar{right:3px;width:7px}",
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
        R + ".lx-emb .lx-av:has(.ag-av-img)::after{background:none;border:0;box-shadow:none}",
        /* Active-turn avatar ring: thin comet ring + soft pulsing glow */
        "@keyframes lxAvPulse{0%,100%{box-shadow:0 0 6px 1px rgba(253,224,71,.55),0 0 14px 2px var(--c)}50%{box-shadow:0 0 10px 3px rgba(253,224,71,.85),0 0 22px 5px var(--c)}}",
        R + ".lx-pc.lx-emb.turn .lx-av::before{inset:-4px;border-radius:50%;background:conic-gradient(from 0deg,rgba(253,224,71,.22) 0%,rgba(253,224,71,.5) 35%,#fde047 70%,#fff 88%,rgba(253,224,71,.22) 100%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3.5px),#000 calc(100% - 3px));mask:radial-gradient(farthest-side,transparent calc(100% - 3.5px),#000 calc(100% - 3px));animation:lxSpinZ 1.6s linear infinite}",
        R + ".lx-pc.lx-emb.turn .lx-av:has(.ag-av-img)::after{border-radius:50%;inset:-1px;animation:lxAvPulse 1.4s ease-in-out infinite}",
        "@media (prefers-reduced-motion:reduce){" + R + ".lx-pc.lx-emb.turn .lx-av::before,"+ R + ".lx-pc.lx-emb.turn .lx-av:has(.ag-av-img)::after{animation:none}}",
        R + ".lx-emb .lx-nm{width:100%;font-size:9px;line-height:1.1;font-weight:800;text-align:center;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".lx-mid{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;flex:1}",
        R + ".lx-dwrap.lx-well," + R + ".lx-well{position:relative;flex:none;width:44px;height:44px;padding:0!important;display:flex;align-items:center;justify-content:center;border-radius:11px;overflow:visible;background:rgba(255,255,255,.22);border:1.5px solid rgba(255,255,255,.55);box-shadow:inset 0 2px 6px rgba(0,0,0,.22);transition:box-shadow .22s,border-color .22s}",
        R + ".lx-dwrap.lx-well::before," + R + ".lx-well::before{display:none!important}",
        "@keyframes lxTapCue{0%,100%{opacity:.95;transform:translateX(-50%) translateY(0)}50%{opacity:.6;transform:translateX(-50%) translateY(-1.5px)}}",
        R + ".lx-well.ready{border-color:#fff;box-shadow:inset 0 0 12px rgba(255,255,255,.45),0 0 12px -1px var(--dc,#fde047);animation:lxWellGlow 1.35s ease-in-out infinite}",
        R + ".lx-well.ready:not(.rolling):not(.idle)::after{content:'TAP';position:absolute;left:50%;bottom:-7px;transform:translateX(-50%);padding:1px 5px;border-radius:999px;background:linear-gradient(180deg,#fef08a,#f59e0b);color:#2b1200;font:900 7.5px/1.15 system-ui,-apple-system,sans-serif;letter-spacing:.08em;border:1px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.55);pointer-events:none;z-index:5;animation:lxTapCue 1.35s ease-in-out infinite}",
        R + ".lx-pc.is-pilot .lx-well.ready::after{display:none}",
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
        R + ".lx-pcd.freeze.has{border-color:rgba(103,232,249,.9);box-shadow:0 0 8px -2px rgba(6,182,212,.7)}",
        R + ".lx-pcd.sprint.has{border-color:rgba(253,186,116,.9);box-shadow:0 0 8px -2px rgba(249,115,22,.7)}",
        R + ".lx-pcd.freeze.live{opacity:1;background:linear-gradient(135deg,#06b6d4,#0284c7);border-color:#cffafe;box-shadow:0 0 12px -2px #22d3ee}",
        R + ".lx-pcd.sprint.live{opacity:1;background:linear-gradient(135deg,#f97316,#ea580c);border-color:#fef08a;box-shadow:0 0 12px -2px #fb923c}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.freeze{background-image:linear-gradient(160deg,#155e75,#083344)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.sprint{background-image:linear-gradient(160deg,#9a3412,#431407)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.freeze .lx-pemo," + R + ".lx-pfoot .lx-pcards .lx-pcd.sprint .lx-pemo{font-size:clamp(16px,2.5dvh,22px);line-height:1;margin-bottom:9px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}",
        R + ".lx-buff.vnm{background:linear-gradient(135deg,#65a30d,#3f6212);border-color:#bef264}",
        R + ".lx-buff.cn{background:linear-gradient(135deg,#eab308,#b45309);border-color:#fef08a}",
        R + ".lx-buff.flt{background:linear-gradient(135deg,#059669,#0d9488);border-color:#a7f3d0}",
        R + ".lx-buff.frz{background:linear-gradient(135deg,#06b6d4,#0369a1);border-color:#cffafe}",
        R + ".lx-buff.spr{background:linear-gradient(135deg,#f97316,#eab308);border-color:#fef08a}",
        R + ".lx-buff.elim{background:linear-gradient(135deg,#475569,#1e293b);border-color:#94a3b8;color:#fca5a5}",
        R + ".sl-hearts{font-size:10px;line-height:1.1;letter-spacing:1px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.55))}",
        R + ".lx-pc.lx-elim{opacity:.52!important;filter:grayscale(.72)}",
        R + ".lx-well.dice-sprint{border-color:#fde047!important;box-shadow:inset 0 0 16px rgba(249,115,22,.6),0 0 18px #f97316!important}",
        R + ".lx-pbadge{display:inline-block;padding:1px 5px;border-radius:999px;background:rgba(15,23,42,.5);border:1px solid rgba(255,255,255,.38);color:#e0f2fe;font-size:7.6px;line-height:1.2;font-weight:900;white-space:nowrap}",
        /* Phase 2: Face-to-Face 180° Split Tabletop HUD */
        R + ".lx-f2f .lx-rt .lx-tcell{transform:rotate(180deg);transform-origin:center center}",
        R + ".lx-f2f .lx-rt .lx-tcell .lx-pfoot .lx-pcards .lx-pcd{--fy:-74px;--cy:-20px}",
        R + ".lx-f2f-btn.on{background:linear-gradient(135deg,#06b6d4,#2563eb)!important;border-color:#bae6fd!important;color:#fff!important}",
        R + ".lx-handoff.lx-f2f-flip{transform:translate(-50%,-50%) rotate(180deg)!important}",
        /* Phase 2: 5-column Bot Level grid & Bot Personality selector */
        R + ".lx-g5{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}",
        R + ".lx-g5 .lx-tile{padding:.42rem .12rem;min-width:0}",
        R + ".lx-g5 .arc-de{font-size:16px}",
        R + ".lx-g5 .t{font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        R + ".lx-bstyle-row{display:flex;gap:5px;flex-wrap:nowrap;overflow-x:auto;margin-top:6px;padding:0 18px 1px 0;scrollbar-width:none;-webkit-overflow-scrolling:touch;-webkit-mask-image:linear-gradient(90deg,#000 0%,#000 88%,transparent 100%);mask-image:linear-gradient(90deg,#000 0%,#000 88%,transparent 100%)}",
        R + ".lx-bstyle-row::-webkit-scrollbar{display:none}",
        R + ".lx-bstyle-b{flex:0 0 auto;padding:5px 9px;border-radius:999px;border:1.3px solid var(--ag-bd);background:var(--ag-bg);color:var(--ag-t2);font-size:10.5px;font-weight:800;white-space:nowrap;text-align:center;transition:.14s}",
        R + ".lx-bstyle-b:active{transform:scale(.94)}",
        R + ".lx-bstyle-b.on{background:var(--ag-on);border-color:var(--ag-onb);color:var(--ag-actx)}",
        R + ".lx-adapt-note{font-size:10.5px;font-weight:700;color:var(--ag-actx);margin-top:5px;text-align:center;opacity:.92}",
        R + ".lx-pcd.live{opacity:1;background:linear-gradient(135deg,#f59e0b,#ea580c);border-color:#fde047;box-shadow:0 0 12px -2px #fbbf24;animation:lxPcd 1.6s ease-in-out infinite}",
        R + ".lx-pcd.shield.live{opacity:1;background:linear-gradient(135deg,#38bdf8,#2563eb);border-color:#bae6fd;box-shadow:0 0 12px -2px #38bdf8}",
        R + ".lx-pcd.on{opacity:1;background:linear-gradient(135deg,#22c55e,#15803d);border-color:#fff;box-shadow:0 0 10px -1px #4ade80}",
        R + ".lx-pcd:active:not(:disabled):not(.dis){transform:scale(.92)}",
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
        R + ".lx-pfoot .lx-pcards .lx-pcd{position:relative;flex:0 1 auto;width:auto;max-width:calc((100% - 8px) / 3);height:clamp(54px,8dvh,76px);aspect-ratio:3/4;flex-direction:column;justify-content:center;align-items:center;padding:0;border-radius:10px;border:1.5px solid rgba(255,255,255,.35);background-color:rgba(15,23,42,.86);background-repeat:no-repeat;background-position:center;background-size:100% 100%;overflow:hidden;box-shadow:0 4px 10px -3px rgba(0,0,0,.72);--fy:-74px;transition:transform .22s cubic-bezier(.2,1.4,.4,1),filter .25s,opacity .25s,box-shadow .22s}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)){gap:3px}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd{flex:1 1 0;width:0;min-width:0;max-width:52px;height:auto;max-height:clamp(52px,7.6dvh,68px);border-radius:9px}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)){gap:2px}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{flex:1 1 0;width:0;min-width:0;max-width:46px;height:auto;max-height:clamp(50px,7.2dvh,64px);border-radius:8px}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd .lx-pemo{font-size:clamp(14px,2.2dvh,18px);margin-bottom:6px}",
        R + ".lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd .lx-pemo{font-size:clamp(12px,1.9dvh,16px);margin-bottom:5px}",
        R + ".lx-few .lx-pfoot .lx-pcards{gap:6px}",
        R + ".lx-few .lx-pfoot .lx-pcards .lx-pcd," + R + ".lx-few .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," + R + ".lx-few .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{flex:0 1 auto;width:auto;max-width:calc((100% - 24px) / 5);height:clamp(62px,9.4dvh,84px);max-height:84px;border-radius:10px}",
        R + ".lx-tcell .lx-pfoot .lx-pcards .lx-pcd{--fy:74px}",
        R + ".lx-pfoot .lx-pcards .lx-pcd .lx-pci{width:56%;height:auto;aspect-ratio:1;margin-bottom:10px}",
        R + ".lx-pfoot .lx-pcards .lx-pcd .lx-pcb{position:absolute;top:2.5px;left:2.5px;min-width:18px;height:14px;padding:0 3.5px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;background:rgba(10,14,28,.9);border:1px solid rgba(255,255,255,.55);color:#fff;font-size:8.5px;font-weight:900;line-height:1;letter-spacing:-.01em;text-shadow:0 1px 1px #000;box-shadow:0 2px 4px rgba(0,0,0,.55);z-index:2}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.gold.has .lx-pcb," + R + ".lx-pfoot .lx-pcards .lx-pcd.gold.live .lx-pcb{background:linear-gradient(180deg,#f59e0b,#b45309);border-color:#fef08a}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.shield.has .lx-pcb," + R + ".lx-pfoot .lx-pcards .lx-pcd.shield.live .lx-pcb{background:linear-gradient(180deg,#0284c7,#1d4ed8);border-color:#bae6fd}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.nudge.has .lx-pcb," + R + ".lx-pfoot .lx-pcards .lx-pcd.nudge.live .lx-pcb{background:linear-gradient(180deg,#9333ea,#6d28d9);border-color:#e9d5ff}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.freeze.has .lx-pcb," + R + ".lx-pfoot .lx-pcards .lx-pcd.freeze.live .lx-pcb{background:linear-gradient(180deg,#06b6d4,#0369a1);border-color:#cffafe}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.sprint.has .lx-pcb," + R + ".lx-pfoot .lx-pcards .lx-pcd.sprint.live .lx-pcb{background:linear-gradient(180deg,#f97316,#c2410c);border-color:#fef08a}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.flute.has .lx-pcb," + R + ".lx-pfoot .lx-pcards .lx-pcd.flute.live .lx-pcb{background:linear-gradient(180deg,#10b981,#047857);border-color:#a7f3d0}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.trap.has .lx-pcb," + R + ".lx-pfoot .lx-pcards .lx-pcd.trap.live .lx-pcb{background:linear-gradient(180deg,#d97706,#78350f);border-color:#fde68a}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.on .lx-pcb{background:linear-gradient(180deg,#22c55e,#15803d);border-color:#dcfce7}",
        R + ".lx-pfoot .lx-pcards .lx-pcd b{position:absolute;left:3px;right:3px;bottom:3px;margin:0;width:auto;border-radius:5px;padding:1.5px 0;background:rgba(8,12,24,.84);font-size:8.2px;font-weight:900;line-height:1.1;text-align:center;letter-spacing:.03em;color:#f8fafc;text-shadow:0 1px 2px #000;z-index:2}",
        R + ".lx-pfoot .lx-pcards .lx-pcd::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.55) 50%,transparent 65%);background-size:250% 100%;background-position:150% 0;z-index:3}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.has::after," + R + ".lx-pfoot .lx-pcards .lx-pcd.live::after{opacity:1;animation:lxCardShine 3.4s ease-in-out infinite}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.has b{color:#fde68a!important}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.live{animation:lxCardFloat 1.5s ease-in-out infinite;border-color:#fde047;box-shadow:0 0 14px 2px rgba(253,224,71,.85),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd:active:not(:disabled):not(.dis){animation:none;transform:scale(.92)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.shield.live{border-color:#bae6fd;box-shadow:0 0 14px 2px rgba(56,189,248,.9),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.nudge.live{border-color:#e9d5ff;box-shadow:0 0 14px 2px rgba(168,85,247,.9),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.flute.live{border-color:#a7f3d0;box-shadow:0 0 14px 2px rgba(16,185,129,.9),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.trap.live{border-color:#fde68a;box-shadow:0 0 14px 2px rgba(217,119,6,.9),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.freeze.live{border-color:#cffafe;box-shadow:0 0 14px 2px rgba(34,211,238,.92),0 5px 12px -3px rgba(0,0,0,.7)}",
        R + ".lx-pfoot .lx-pcards .lx-pcd.sprint.live{border-color:#fef08a;box-shadow:0 0 14px 2px rgba(249,115,22,.92),0 5px 12px -3px rgba(0,0,0,.7)}",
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
          /* Smart single-row vs dual-row board sizing so boards stay edge-to-edge */
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box:has(.lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 296px),calc(100vw - 2px));width:min(100%,calc(100dvh - 296px),calc(100vw - 2px));min-width:220px}" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 330px),calc(100vw - 2px));width:min(100%,calc(100dvh - 330px),calc(100vw - 2px));min-width:210px}" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box.lx-few:has(.lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 352px),calc(100vw - 2px));width:min(100%,calc(100dvh - 352px),calc(100vw - 2px));min-width:210px}" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box.lx-few:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 410px),calc(100vw - 2px));width:min(100%,calc(100dvh - 410px),calc(100vw - 2px));min-width:200px}" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box:has(.lx-pcards) .bg-cv-wrap.has-scroll:not(.sl-sprint){width:min(100vw,calc(100vh - 282px));width:min(100vw,calc(100dvh - 282px));min-width:220px}" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .bg-cv-wrap.has-scroll:not(.sl-sprint){width:min(100vw,calc(100vh - 314px));width:min(100vw,calc(100dvh - 314px));min-width:210px}" +
          "html.ag-game-on " + R + "#ag-pane-ludo .lx:has(.lx-pcards) .lx-bw{width:min(100%,calc(100vh - 278px),calc(100vw - 2px));width:min(100%,calc(100dvh - 278px),calc(100vw - 2px));min-width:220px}" +
          "html.ag-game-on " + R + "#ag-pane-ludo .lx:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .lx-bw{width:min(100%,calc(100vh - 312px),calc(100vw - 2px));width:min(100%,calc(100dvh - 312px),calc(100vw - 2px));min-width:210px}" +
          "html.ag-game-on " + R + "#ag-pane-ludo .lx.lx-few:has(.lx-pcards) .lx-bw{width:min(100%,calc(100vh - 336px),calc(100vw - 2px));width:min(100%,calc(100dvh - 336px),calc(100vw - 2px));min-width:210px}" +
          "html.ag-game-on " + R + "#ag-pane-ludo .lx.lx-few:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .lx-bw{width:min(100%,calc(100vh - 392px),calc(100vw - 2px));width:min(100%,calc(100dvh - 392px),calc(100vw - 2px));min-width:200px}" +
          "html.ag-game-on " + R + "#ag-pane-ludo .lx:has(.lx-pcards) .lx-bw.has-scroll{width:min(100vw,calc(100vh - 264px));width:min(100vw,calc(100dvh - 264px));min-width:220px}" +
          "html.ag-game-on " + R + "#ag-pane-ludo .lx:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .lx-bw.has-scroll{width:min(100vw,calc(100vh - 296px));width:min(100vw,calc(100dvh - 296px));min-width:210px}" +
          /* Focus mode: single bottom dock keeps full-width board on tall phones */
          "html.ag-game-on #quiz-arena-root[data-as-ctray='focus'] #ag-pane-ludo .lx:has(.lx-focus-dock:not(.empty)) .lx-bw{width:min(100%,calc(100dvh - 294px),calc(100vw - 2px))}" +
          "html.ag-game-on #quiz-arena-root[data-as-ctray='focus'] #ag-pane-ludo .lx:has(.lx-focus-dock:not(.empty)) .lx-bw.has-scroll{width:min(100vw,calc(100dvh - 278px))}" +
          "html.ag-game-on #quiz-arena-root[data-as-ctray='focus'] #ag-pane-snakes .bg-box:has(.lx-focus-dock:not(.empty)) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100dvh - 312px),calc(100vw - 2px))}" +
          "html.ag-game-on #quiz-arena-root[data-as-ctray='focus'][data-as-csize='large'] #ag-pane-ludo .lx:has(.lx-focus-dock:not(.empty)) .lx-bw{width:min(100%,calc(100dvh - 308px),calc(100vw - 2px))}" +
          "html.ag-game-on #quiz-arena-root[data-as-ctray='focus'][data-as-csize='large'] #ag-pane-snakes .bg-box:has(.lx-focus-dock:not(.empty)) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100dvh - 326px),calc(100vw - 2px))}" +
          /* 2-Row Grid: tighter height budget only when BOTH rows show cards */
          "html.ag-game-on #quiz-arena-root[data-as-ctray='grid'] #ag-pane-ludo .lx:not(.lx-few):has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .lx-bw{width:min(100%,calc(100dvh - 348px),calc(100vw - 2px))}" +
          "html.ag-game-on #quiz-arena-root[data-as-ctray='grid'] #ag-pane-snakes .bg-box:not(.lx-few):has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100dvh - 366px),calc(100vw - 2px))}" +
        "}",
        /* ===== v363 Full-Width Active Focus Dock + True Fan / 2-Row / Owned / Row + Normal/Large Sizing ===== */
        R + ".lx-focus-dock{width:calc(100% - 8px);max-width:500px;margin:2px auto 0;padding:4px 7px 5px;border-radius:15px;background:rgba(10,15,32,.48);border:1.2px solid rgba(255,255,255,.18);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 8px 20px -10px rgba(0,0,0,.65);transition:border-color .22s,box-shadow .22s}",
        "html.bright-mode " + R + ".lx-focus-dock{background:rgba(255,255,255,.64);border-color:rgba(15,23,42,.15);box-shadow:0 8px 18px -10px rgba(15,23,42,.22)}",
        R + ".lx-focus-dock.is-turn{border-color:color-mix(in srgb,var(--fc,#fbbf24) 72%,rgba(255,255,255,.45));box-shadow:0 0 18px -6px var(--fc,#fbbf24),0 8px 20px -10px rgba(0,0,0,.65)}",
        R + ".lx-focus-dock.idle-hand{opacity:.82}",
        R + ".lx-fd-hd{display:flex;align-items:center;justify-content:center;gap:6px;margin-bottom:3px;font-size:9.5px;font-weight:900;letter-spacing:.03em;color:#f8fafc;text-shadow:0 1px 2px rgba(0,0,0,.7)}",
        "html.bright-mode " + R + ".lx-fd-hd{color:#0f172a;text-shadow:none}",
        R + ".lx-fd-dot{width:8px;height:8px;border-radius:50%;flex:none;background:var(--fc,#fbbf24);box-shadow:0 0 8px var(--fc,#fbbf24),inset 0 0 0 1.5px rgba(255,255,255,.7)}",
        R + ".lx-fd-cnt{padding:1px 6px;border-radius:999px;background:rgba(251,191,36,.2);border:1px solid rgba(251,191,36,.5);color:#fef08a;font-size:8.5px;font-weight:900}",
        "html.bright-mode " + R + ".lx-fd-cnt{background:rgba(245,158,11,.16);border-color:rgba(217,119,6,.45);color:#92400e}",
        R + ".lx-cmini{display:inline-flex;align-items:center;gap:3px;padding:1.5px 6px;border-radius:999px;background:rgba(15,23,42,.74);border:1px solid rgba(253,224,71,.45);color:#fef08a;font-size:8.5px;font-weight:900;line-height:1.15;box-shadow:0 2px 6px rgba(0,0,0,.45)}",
        "html.bright-mode " + R + ".lx-cmini{background:rgba(255,255,255,.86);border-color:rgba(217,119,6,.42);color:#92400e}",
        /* Focus Dock full-width cards (overrides 4/5-card narrow shrink AND max-height:720px rule!) */
        R + ".lx-focus-dock .lx-pcards{gap:6px!important;justify-content:center;flex-wrap:nowrap}",
        R + ".lx-focus-dock .lx-pcards .lx-pcd," +
        R + ".lx-focus-dock .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        R + ".lx-focus-dock .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{flex:0 1 auto!important;width:auto!important;max-width:calc((100% - 24px) / 5)!important;height:clamp(64px,9.6dvh,88px)!important;max-height:88px!important;border-radius:10px!important}",
        "#quiz-arena-root[data-as-csize='large'] .lx-focus-dock .lx-pcards .lx-pcd," +
        "#quiz-arena-root[data-as-csize='large'] .lx-focus-dock .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        "#quiz-arena-root[data-as-csize='large'] .lx-focus-dock .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{height:clamp(74px,11.2dvh,102px)!important;max-height:102px!important;border-radius:11px!important}",
        /* 2-player .lx-few Large boost */
        "#quiz-arena-root[data-as-csize='large'] .lx-few .lx-pfoot .lx-pcards .lx-pcd," +
        "#quiz-arena-root[data-as-csize='large'] .lx-few .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        "#quiz-arena-root[data-as-csize='large'] .lx-few .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{height:clamp(72px,10.8dvh,98px)!important;max-height:98px!important;border-radius:11px!important}",
        /* Mode 2: True Playing-Card Fan (proper specificity over :has(nth-child(4/5)) + angled overlap) */
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards{gap:0!important;padding:2px 4px}",
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{flex:0 0 auto!important;width:auto!important;max-width:none!important;height:clamp(54px,8.2dvh,74px)!important;max-height:74px!important;margin-left:-11px;border-radius:9px!important;transform-origin:bottom center}",
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards .lx-pcd:first-child{margin-left:0!important}",
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards .lx-pcd:nth-child(1){transform:rotate(-5deg) translateY(2px)}",
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards .lx-pcd:nth-child(2){transform:rotate(-2.5deg) translateY(.5px)}",
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards .lx-pcd:nth-child(4){transform:rotate(2.5deg) translateY(.5px)}",
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards .lx-pcd:nth-child(5){transform:rotate(5deg) translateY(2px)}",
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards .lx-pcd.has{z-index:2}",
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards .lx-pcd.on{z-index:4;transform:translateY(-4px) scale(1.06)}",
        "#quiz-arena-root[data-as-ctray='fan'] .lx-pfoot .lx-pcards .lx-pcd.live{z-index:5;transform:translateY(-4px) scale(1.07)}",
        "#quiz-arena-root[data-as-ctray='fan'] .lx-few .lx-pfoot .lx-pcards .lx-pcd{height:clamp(66px,10dvh,90px)!important;max-height:90px!important;margin-left:-8px}",
        "#quiz-arena-root[data-as-ctray='fan'][data-as-csize='large'] .lx-pfoot .lx-pcards .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='fan'][data-as-csize='large'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='fan'][data-as-csize='large'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{height:clamp(64px,9.6dvh,86px)!important;max-height:86px!important;margin-left:-14px}",
        /* Mode 3: Compact 2-Row Grid (3 on top + 2 below per player — balanced to preserve board width) */
        "#quiz-arena-root[data-as-ctray='grid'] .lx-pfoot .lx-pcards{flex-wrap:wrap!important;gap:2.5px 3.5px!important}",
        "#quiz-arena-root[data-as-ctray='grid'] .lx-pfoot .lx-pcards .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='grid'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='grid'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{flex:0 0 auto!important;width:auto!important;max-width:calc((100% - 7px) / 3)!important;height:clamp(44px,6.2dvh,58px)!important;max-height:58px!important;border-radius:8px!important}",
        "#quiz-arena-root[data-as-ctray='grid'][data-as-csize='large'] .lx-pfoot .lx-pcards .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='grid'][data-as-csize='large'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='grid'][data-as-csize='large'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{height:clamp(50px,7.2dvh,66px)!important;max-height:66px!important}",
        /* Mode 0 (NEW): Pop-Up Card Drawer — 100% full-width board + giant overlay cards */
        R + ".lx-pfoot:has(.lx-drw-btn){align-items:center}",
        R + ".lx-pfoot .lx-pstat:has(.lx-drw-btn){flex-wrap:wrap;gap:3px 4px;justify-content:center}",
        R + ".lx-drw-btn{flex:none;align-self:center;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:3px 10px;border-radius:999px;border:1.5px solid rgba(255,255,255,.32);background:rgba(15,23,42,.76);color:#e2e8f0!important;font-size:10px;font-weight:900;line-height:1.15;white-space:nowrap;cursor:pointer;box-shadow:0 3px 10px -3px rgba(0,0,0,.65);transition:transform .12s,box-shadow .2s,border-color .2s}",
        R + ".lx-drw-btn:active{transform:scale(.92)}",
        R + ".lx-drw-btn.idle{padding:2px 8px;font-size:9px;opacity:.82}",
        R + ".lx-drw-btn.has{border-color:#fde047;background:linear-gradient(135deg,rgba(30,41,59,.92),rgba(15,23,42,.95));color:#fef08a!important;box-shadow:0 0 10px -2px rgba(251,191,36,.65)}",
        R + ".lx-drw-btn.live{border-color:#fef08a;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff!important;box-shadow:0 0 14px -1px rgba(251,191,36,.92);animation:lxHot6 1.35s ease-in-out infinite}",
        R + ".lx-drw-btn.armed{border-color:#86efac;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff!important;box-shadow:0 0 12px -1px rgba(74,222,128,.85)}",
        R + ".lx-drw-btn.armed.live{border-color:#fef08a;box-shadow:0 0 14px -1px rgba(74,222,128,.95),0 0 10px -2px rgba(251,191,36,.85);animation:lxHot6 1.35s ease-in-out infinite}",
        R + ".lx-drw-btn.lx-drw-pop{animation:lxDwHit .55s cubic-bezier(.2,1.5,.4,1)!important}",
        "html.bright-mode " + R + ".lx-drw-btn:not(.live):not(.armed){background:rgba(255,255,255,.9);border-color:rgba(15,23,42,.22);color:#0f172a!important}",
        "html.bright-mode " + R + ".lx-drw-btn.has:not(.live):not(.armed){background:#fef3c7;border-color:#d97706;color:#92400e!important}",
        "#ag-card-drawer{position:fixed;inset:0;z-index:2147483515;display:flex;align-items:flex-end;justify-content:center;padding:12px 10px calc(env(safe-area-inset-bottom,0px) + 12px);background:rgba(2,6,23,.58);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);animation:agFadeIn .16s ease-out}",
        "#ag-card-drawer .ag-cd-sheet{width:100%;max-width:460px;border-radius:22px;padding:12px 12px 13px;color:#f8fafc;background:linear-gradient(165deg,rgba(30,27,75,.96),rgba(15,23,42,.97));border:1.8px solid color-mix(in srgb,var(--fc,#fbbf24) 70%,rgba(255,255,255,.4));box-shadow:0 22px 54px -12px rgba(0,0,0,.85),0 0 28px -8px var(--fc,#fbbf24);animation:lxPodRise .22s cubic-bezier(.2,1.25,.35,1)}",
        "@keyframes lxCdTopIn{0%{opacity:0;transform:rotate(180deg) translateY(34px) scale(.86)}100%{opacity:1;transform:rotate(180deg)}}",
        "#ag-card-drawer.lx-cd-top{align-items:flex-start;padding:calc(env(safe-area-inset-top,0px) + 12px) 10px 12px}",
        "#ag-card-drawer.lx-cd-top .ag-cd-sheet{transform:rotate(180deg);animation:lxCdTopIn .22s cubic-bezier(.2,1.25,.35,1)}",
        "html.bright-mode #ag-card-drawer .ag-cd-sheet{color:#0f172a;background:linear-gradient(165deg,rgba(255,255,255,.97),rgba(241,245,249,.97));border-color:rgba(217,119,6,.55);box-shadow:0 22px 50px -14px rgba(15,23,42,.34)}",
        "#ag-card-drawer .ag-cd-grab{display:flex;justify-content:center;padding:0 0 7px;cursor:grab}",
        "#ag-card-drawer .ag-cd-grab i{display:block;width:38px;height:4px;border-radius:999px;background:rgba(255,255,255,.32)}",
        "html.bright-mode #ag-card-drawer .ag-cd-grab i{background:rgba(15,23,42,.22)}",
        "#ag-card-drawer .ag-cd-hd{display:flex;align-items:center;gap:8px;margin-bottom:10px}",
        "#ag-card-drawer .ag-cd-hd b{flex:1;min-width:0;font-size:14px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
        "#ag-card-drawer .ag-cd-tip{margin-top:9px;text-align:center;font-size:10.5px;font-weight:700;opacity:.76}",
        /* Giant crisp cards inside the Pop-Up Drawer */
        "#quiz-arena-root .lx-drw-foot{padding:4px 0!important}",
        "#quiz-arena-root .lx-drw-foot .lx-pcards{gap:8px!important;flex-wrap:wrap!important;justify-content:center!important}",
        "#quiz-arena-root .lx-drw-foot .lx-pcards .lx-pcd," +
        "#quiz-arena-root .lx-drw-foot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        "#quiz-arena-root .lx-drw-foot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{flex:0 0 auto!important;width:min(88px,calc((100% - 16px) / 3),11dvh)!important;max-width:calc((100% - 16px) / 3)!important;height:auto!important;max-height:118px!important;margin-left:0!important;transform:none!important;border-radius:12px!important}",
        "#quiz-arena-root[data-as-csize='large'] .lx-drw-foot .lx-pcards .lx-pcd," +
        "#quiz-arena-root[data-as-csize='large'] .lx-drw-foot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        "#quiz-arena-root[data-as-csize='large'] .lx-drw-foot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{width:min(100px,calc((100% - 16px) / 3),12.5dvh)!important;max-width:calc((100% - 16px) / 3)!important;height:auto!important;max-height:134px!important;border-radius:13px!important}",
        "#quiz-arena-root .lx-drw-foot .lx-pcards .lx-pcd.live{transform:translateY(-3px) scale(1.04)!important}",
        "#quiz-arena-root .lx-drw-foot .lx-pcards .lx-pcd:active:not(:disabled):not(.dis){transform:scale(.94)!important}",
        /* Mode 4: Owned Only (hides x0 cards so held cards grow big in each corner) */
        "#quiz-arena-root[data-as-ctray='owned'] .lx-pfoot .lx-pcards .lx-pcd.zero:not(.on){display:none!important}",
        "#quiz-arena-root[data-as-ctray='owned'] .lx-pfoot .lx-pcards .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='owned'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='owned'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{flex:0 1 auto!important;width:auto!important;max-width:62px!important;height:clamp(60px,9dvh,82px)!important;max-height:82px!important;border-radius:10px!important}",
        "#quiz-arena-root[data-as-ctray='owned'][data-as-csize='large'] .lx-pfoot .lx-pcards .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='owned'][data-as-csize='large'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='owned'][data-as-csize='large'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{max-width:72px!important;height:clamp(68px,10.4dvh,94px)!important;max-height:94px!important}",
        /* Mode 5: Row Large boost */
        "#quiz-arena-root[data-as-ctray='row'][data-as-csize='large'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd," +
        "#quiz-arena-root[data-as-ctray='row'][data-as-csize='large'] .lx-pfoot .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd{max-width:52px;max-height:clamp(56px,8.4dvh,72px)}",
        /* Active-turn gentle lift for non-fan per-corner modes */
        "#quiz-arena-root:not([data-as-ctray='fan']) .lx-cell:has(.lx-pc.turn) .lx-pfoot .lx-pcards .lx-pcd{transform:scale(1.05);transform-origin:center center}",
        "#quiz-arena-root:not([data-as-ctray='fan']) .lx-cell:has(.lx-pc.turn) .lx-pfoot .lx-pcards .lx-pcd.live{transform:translateY(-2.5px) scale(1.09);z-index:5}",
        "#quiz-arena-root[data-ag-eco='1'] .lx-pfoot .lx-pcards .lx-pcd.live,#quiz-arena-root[data-ag-eco='1'] .lx-pfoot .lx-pcards .lx-pcd::after,#quiz-arena-root[data-ag-eco='1'] .lx-drw-btn.live,#quiz-arena-root[data-ag-eco='1'] .lx-drw-btn.lx-drw-pop{animation:none!important}",
        "@media (prefers-reduced-motion:reduce){" + R + ".lx-pfoot .lx-pcards .lx-pcd," + R + ".lx-pfoot .lx-pcards .lx-pcd::after," + R + ".lx-drw-btn.live," + R + ".lx-drw-btn.lx-drw-pop," + R + ".lx-mshake," + R + ".lx-dw-hit{animation:none!important}}",
        "@keyframes lxPcd{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}",
        R + ".lx-util{flex-wrap:nowrap;padding:4px 8px;gap:6px}",
        "@media(max-width:430px){" + R + ".lx-util{padding:3px 5px;gap:4px}" + R + ".lx-uemos{gap:2.5px}" + R + ".lx-uemo{width:24px;height:24px;font-size:13px;border-radius:7px}" + R + ".lx-qchat{height:24px;padding:0 5px;font-size:9.5px;border-radius:7px}" + R + ".lx-qtools{gap:2.5px}" + R + ".lx-qbtn{height:24px;min-width:24px;padding:0 4px;font-size:10px;border-radius:7px}}",
        R + ".lx-util-c{justify-content:center;width:fit-content!important;margin:0 auto!important;padding:3px 10px!important;border-radius:999px!important}",
        R + ".lx-utools{display:flex;align-items:center;gap:5px;min-width:0;flex:1;overflow-x:auto;scrollbar-width:none}",
        R + ".lx-util-c .lx-utools{flex:0 1 auto;justify-content:center}",
        R + ".lx-utools::-webkit-scrollbar{display:none}",
        R + ".lx-cbtn.live::after{content:'';position:absolute;inset:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);animation:lxShine 3.2s ease-in-out infinite}",
        R + ".lx-lead{display:inline-block;margin-left:3px;font-size:11px;vertical-align:1px}",
        /* v357 UX: Collapsible Daily Missions, Online Paste Button, Quit-Arm Pill & Bright-Mode Frosted Overlays */
        R + ".arc-m-tog{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;padding:5px 9px;border-radius:11px;border:1px solid rgba(255,255,255,.16);background:rgba(2,6,23,.28);color:#fde68a;font-size:10.5px;font-weight:900;letter-spacing:.04em;cursor:pointer;transition:background .16s,transform .12s}",
        R + ".arc-m-tog:active{transform:scale(.98)}",
        R + ".arc-m-tog.all-done{border-color:rgba(74,222,128,.48);background:rgba(34,197,94,.2);color:#bbf7d0}",
        R + ".arc-m-tog .arc-m-pill{padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.14);font-size:9.5px;font-weight:900}",
        R + ".arc-ms{margin-top:6px}",
        R + ".arc-paste-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;padding:0;border-radius:13px;border:1.5px solid rgba(56,189,248,.48);background:var(--ag-bg2);color:var(--ag-tx);font-size:15px;font-weight:900;cursor:pointer;transition:transform .12s,border-color .16s}",
        R + ".arc-paste-btn:active{transform:scale(.92)}",
        R + ".lx-top .lx-ib.lx-quit-arm{width:auto!important;padding:0 9px!important;gap:3px;border-radius:999px!important;background:linear-gradient(135deg,#ef4444,#b91c1c)!important;border:1.5px solid #fecaca!important;color:#fff!important;font-size:10.5px;font-weight:900;white-space:nowrap;box-shadow:0 0 14px -2px rgba(239,68,68,.9);animation:lxHot6 .85s ease-in-out infinite}",
        R + ".lx-pcd.dis{cursor:pointer}",
        /* Bright-Mode Frosted Glass for Profile Card, Pause Screen, Nudge/Freeze Picker & Finish Modal */
        "html.bright-mode " + R + ".arc-prof{color:#0f172a;background:radial-gradient(120% 95% at 100% 0%,rgba(251,191,36,.22),transparent 54%),radial-gradient(90% 90% at 0% 100%,rgba(56,189,248,.18),transparent 55%),linear-gradient(155deg,rgba(255,255,255,.94),rgba(238,242,255,.94));border-color:rgba(99,102,241,.3);box-shadow:0 12px 26px -14px rgba(15,23,42,.2),inset 0 1px 0 #ffffff}",
        "html.bright-mode " + R + ".arc-prof-sl{background:radial-gradient(120% 95% at 100% 0%,rgba(250,204,21,.22),transparent 54%),radial-gradient(90% 90% at 0% 100%,rgba(34,197,94,.2),transparent 55%),linear-gradient(155deg,rgba(255,255,255,.94),rgba(236,253,245,.94));border-color:rgba(16,185,129,.34)}",
        "html.bright-mode " + R + ".arc-prof-nm{color:#0f172a;text-shadow:none}",
        "html.bright-mode " + R + ".arc-prof-sub{color:#475569}",
        "html.bright-mode " + R + ".arc-pbtn{background:rgba(255,255,255,.88);border-color:rgba(148,163,184,.5);color:#1e293b!important}",
        "html.bright-mode " + R + ".arc-pbtn.gold{background:linear-gradient(180deg,#fde047,#f59e0b);border-color:#d97706;color:#2b1200!important}",
        "html.bright-mode " + R + ".arc-xp-bar{background:rgba(148,163,184,.28);border-color:rgba(148,163,184,.4)}",
        "html.bright-mode " + R + ".arc-badges span{background:rgba(254,243,199,.85);border-color:rgba(217,119,6,.36);color:#92400e}",
        "html.bright-mode " + R + ".arc-m-tog{background:rgba(255,255,255,.8);border-color:rgba(148,163,184,.42);color:#92400e}",
        "html.bright-mode " + R + ".arc-m-tog.all-done{background:rgba(220,252,231,.9);border-color:rgba(22,163,74,.4);color:#166534}",
        "html.bright-mode " + R + ".arc-m-tog .arc-m-pill{background:rgba(15,23,42,.08)}",
        "html.bright-mode " + R + ".arc-m{background:rgba(255,255,255,.82);border-color:rgba(148,163,184,.34);color:#0f172a}",
        "html.bright-mode " + R + ".arc-m.done{background:rgba(220,252,231,.88);border-color:rgba(22,163,74,.4)}",
        "html.bright-mode " + R + ".arc-m-bar{background:rgba(148,163,184,.32)}",
        "html.bright-mode " + R + ".arc-m-ct{color:#334155}",
        "html.bright-mode " + R + ".lx-paused{background:rgba(248,250,252,.9);color:#0f172a}",
        "html.bright-mode " + R + ".lx-ps-s{color:#475569;opacity:1}",
        "html.bright-mode " + R + ".lx-fin{background:rgba(255,255,255,.95);border-color:#f59e0b;color:#0f172a;box-shadow:0 16px 38px -10px rgba(15,23,42,.32),0 0 22px -6px rgba(245,158,11,.45)}",
        "html.bright-mode " + R + ".lx-fin-s{color:#475569;opacity:1}",
        "html.bright-mode " + R + ".lx-fin-b{color:#0f172a;background:#f1f5f9;border-color:#cbd5e1}",
        "html.bright-mode " + R + ".lx-fin-b.go{color:#fff!important;background:linear-gradient(135deg,#f59e0b,#ea580c);border-color:#d97706}",
        "html.bright-mode " + R + ".lx-nudge-bar{background:rgba(255,255,255,.96);border-color:#a855f7;color:#0f172a;box-shadow:0 16px 38px -10px rgba(15,23,42,.3),0 0 22px -6px rgba(168,85,247,.38)}",
        "html.bright-mode " + R + ".lx-nb-t{color:#6b21a8}",
        "html.bright-mode " + R + ".lx-nb-b.keep{background:#f1f5f9;border-color:#cbd5e1;color:#1e293b!important}",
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

