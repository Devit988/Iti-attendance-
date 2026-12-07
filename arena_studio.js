/*! ITI CONNECT — Arena Games: Studio (split out of arena_games.js v5.12.14)
 *  Arena Studio PRO + the Studio scroll & layout fix.
 *  Load AFTER ./arena_games.js (the core) and BEFORE ./arena_ludo.js and ./arena_snakes.js.
 */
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
    ["board",   "Boards",  "layout-grid"],
    ["pieces",  "Pieces",  "crown"],
    ["fx",      "Dice",    "dices"],
    ["anim",    "Motion",  "zap"],
    ["ctrl",    "Sound",   "volume-2"]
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

  var SND = api.SND || { tracks: [["auto", "Auto"]], tracksLudo: [], tracksSnakes: [], sfx: [["arcade", "Arcade"]], sfxLudo: [], sfxSnakes: [], ladder: [["classic", "Classic"]], snake: [["classic", "Classic"]], voices: [["auto", "Auto ★"], ["off", "Off"], ["royal", "Royal"], ["desi", "Desi"], ["bengali", "Bengali"], ["pirate", "Pirate"], ["egypt", "Pharaoh"], ["cyber", "Cyber"], ["arcade", "Pop"]] };
  var SFX_PACKS = SND.sfx, MUS_TRACKS = SND.tracks;
  function okSfx(v) { return v === "auto" || has(SFX_PACKS, v); }

  var DEFAULTS = {
    open: false, czTab: "presets",
    style: "classic", board: "kingdom", piece: "doll", palette: "storybook", avatar: "prince",
    dice: "ivory", trail: "star", center: "crown", pieceArt: true, frameArt: true, centerArt: true, diceArt: true, snake: "gold", ladder: "wood", slHeadArt: false, slLadderArt: true,
    speed: 1, mute: false, volume: 90, music: 0, sfx: "arcade", voice: "off", voiceTts: false, track: "auto", trackL: "auto", trackS: "auto", sfxL: "auto", sfxS: "auto", ladderSfx: "classic", snakeSfx: "classic", hints: true, haptic: true, hpow: "soft", dpos: "split", cam: "off", camPow: "normal", biteStyle: "classic", eco: false,
    powerCards: true, cinematicFx: true, boardShake: true, crowdAudio: true, showFps: false, wildSnakes: true, monsterSnakes: true, audioDyn: true, stereo: "atmos", autoRotate: true, wakeLock: true, backGuard: true, uiAnim: true, diceThrow: "classic", cardTray: "drawer", cardSize: "normal", density: "cozy", watermark: "", callouts: "minimal", turnSec: 18, perGameMode: false, perGame: null, favPresets: [], myLooks: [], boardColors: null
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
      if ([0, 10, 18, 30].indexOf(+base.turnSec) >= 0) s.turnSec = +base.turnSec;
      if (typeof base.wildSnakes === "boolean") s.wildSnakes = base.wildSnakes;
      if (typeof base.monsterSnakes === "boolean") s.monsterSnakes = base.monsterSnakes;
      if (typeof base.audioDyn === "boolean") s.audioDyn = base.audioDyn;
      if (base.stereo === "mono" || base.stereo === "normal" || base.stereo === "wide" || base.stereo === "atmos") s.stereo = base.stereo;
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
      if (SND.voices && has(SND.voices, base.voice)) s.voice = base.voice;
      if (typeof base.voiceTts === "boolean") s.voiceTts = base.voiceTts;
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
      if (["drawer", "focus", "fan", "grid", "owned", "row"].indexOf(saved.cardTray) >= 0) s.cardTray = saved.cardTray;
      if (saved.cardSize === "normal" || saved.cardSize === "large") s.cardSize = saved.cardSize;
      if (saved.density === "cozy" || saved.density === "compact") s.density = saved.density;
      if (saved.callouts === "full" || saved.callouts === "minimal" || saved.callouts === "off") s.callouts = saved.callouts;
      if (typeof saved.watermark === "string") s.watermark = saved.watermark.toUpperCase().replace(/[^A-Z0-9 _-]/g, "").trim().slice(0, 6);
      if ([0, 10, 18, 30].indexOf(+saved.turnSec) >= 0) s.turnSec = +saved.turnSec;
      if (typeof saved.perGameMode === "boolean") s.perGameMode = saved.perGameMode;
      if (saved.perGame && typeof saved.perGame === "object") s.perGame = saved.perGame;
      try {
        if (!localStorage.getItem("iti_ctray_mig2")) {
          s.cardTray = "drawer";
          if (s.perGame && typeof s.perGame === "object") {
            ["ludo", "snakes"].forEach(function (gk) { if (s.perGame[gk] && typeof s.perGame[gk] === "object") s.perGame[gk].cardTray = "drawer"; });
          }
          localStorage.setItem("iti_ctray_mig1", "1");
          localStorage.setItem("iti_ctray_mig2", "1");
          localStorage.setItem("iti_ctray_mig3", "1");
        } else if (!localStorage.getItem("iti_ctray_mig3")) {
          if (s.perGame && typeof s.perGame === "object") {
            ["ludo", "snakes"].forEach(function (gk) { if (s.perGame[gk] && s.perGame[gk].cardTray === "row") s.perGame[gk].cardTray = "drawer"; });
          }
          localStorage.setItem("iti_ctray_mig3", "1");
        }
      } catch (eM) { }
      if (Array.isArray(saved.favPresets)) s.favPresets = saved.favPresets.filter(function (id) { return PRESETS.some(function (pr) { return pr.id === id; }); }).slice(0, 4);
      if (Array.isArray(saved.myLooks)) s.myLooks = saved.myLooks.filter(function (lk) { return lk && typeof lk === "object" && lk.id && lk.set && typeof lk.set === "object"; }).slice(0, 4);
      if (typeof saved.uiAnim === "boolean") s.uiAnim = saved.uiAnim;
      if (typeof saved.wildSnakes === "boolean") s.wildSnakes = saved.wildSnakes;
      if (typeof saved.monsterSnakes === "boolean") s.monsterSnakes = saved.monsterSnakes;
      if (typeof saved.audioDyn === "boolean") s.audioDyn = saved.audioDyn;
      if (saved.stereo === "mono" || saved.stereo === "normal" || saved.stereo === "wide" || saved.stereo === "atmos") s.stereo = saved.stereo;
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
      if (SND.voices && has(SND.voices, saved.voice)) s.voice = saved.voice;
      if (typeof saved.voiceTts === "boolean") s.voiceTts = saved.voiceTts;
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
  function bcSig(bc) {
    if (!bc || typeof bc !== "object") return "";
    return [bc.base || "", bc.frame || "", bc.cellA || "", bc.cellB || "", bc.line || ""].join(",");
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
  try { var bp = api.getPrefs(); ["speed", "mute", "haptic", "hpow", "dpos", "hints", "sfx", "voice", "voiceTts", "track", "trackL", "trackS", "sfxL", "sfxS", "ladderSfx", "snakeSfx", "cam", "camPow", "biteStyle", "eco", "powerCards", "cinematicFx", "boardShake", "crowdAudio", "showFps", "diceThrow", "density", "callouts", "watermark", "turnSec", "wildSnakes", "monsterSnakes", "audioDyn", "stereo", "autoRotate", "wakeLock", "backGuard"].forEach(function (pk) { if (bp[pk] !== S[pk]) origSetPref(pk, S[pk]); }); if (bp.volume !== S.volume) api.setVolume(S.volume); if (bp.music !== S.music) api.setMusic(S.music); } catch (e) { }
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
      o.id += "_bc_" + bcSig(bc);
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
  function freeCv(cv) {
    if (cv) { try { cv.width = 1; cv.height = 1; } catch (e) { } }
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
    freeCv(cv0);
    return out;
  }
  function hasVisibleArt(cv0) {
    if (!cv0 || cv0.width < 16 || cv0.height < 16) return false;
    try {
      var w = cv0.width, h = cv0.height, d = cv0.getContext("2d").getImageData(0, 0, w, h).data;
      var step = Math.max(1, Math.floor((w * h) / 400)), hit = 0, tot = 0;
      for (var p = 0; p < w * h; p += step) { tot++; if (d[p * 4 + 3] > 80) hit++; }
      return tot > 0 && (hit / tot) > 0.12;
    } catch (e) { return false; }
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
      var rules = [], keys = ["gold", "shield", "nudge", "flute", "trap", "freeze", "sprint"], k, u;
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
      rules.push(P + ".freeze .lx-pcb{background:linear-gradient(180deg,#06b6d4,#0369a1)!important;border-color:#cffafe!important}");
      rules.push(P + ".sprint .lx-pcb{background:linear-gradient(180deg,#f97316,#c2410c)!important;border-color:#fef08a!important}");
      rules.push(P + ".zero .lx-pcb{background:rgba(15,23,42,.82)!important;border-color:rgba(255,255,255,.32)!important;color:#e2e8f0!important}");
      rules.push(P + ".on .lx-pcb," + S3 + ".on .lx-pcb{background:linear-gradient(180deg,#22c55e,#15803d)!important;border-color:#dcfce7!important;color:#ffffff!important;box-shadow:0 0 8px rgba(74,222,128,.7)!important}");
      rules.push(P + " b," + S3 + " b{position:absolute;left:11%;right:11%;bottom:9%;height:14.5%;margin:0;width:auto;padding:0!important;display:flex;align-items:center;justify-content:center;background:transparent!important;border-radius:999px;font-size:clamp(6.8px,1.1dvh,8.4px);line-height:1;letter-spacing:.03em;color:#f8fafc!important;text-shadow:0 1px 2px rgba(0,0,0,.95)!important;box-shadow:none!important;z-index:2}");
      rules.push(P + ".gold.has b," + P + ".gold.live b{color:#fef08a!important}");
      rules.push(P + ".shield.has b," + P + ".shield.live b{color:#e0f2fe!important}");
      rules.push(P + ".nudge.has b," + P + ".nudge.live b{color:#f5d0fe!important}");
      rules.push(P + ".flute.has b," + P + ".flute.live b{color:#a7f3d0!important}");
      rules.push(P + ".trap.has b," + P + ".trap.live b{color:#fde68a!important}");
      rules.push(P + ".freeze.has b," + P + ".freeze.live b{color:#cffafe!important}");
      rules.push(P + ".sprint.has b," + P + ".sprint.live b{color:#fef08a!important}");
      rules.push(P + ".zero b{background:transparent!important;color:#cbd5e1!important}");
      rules.push(P + ".on b," + S3 + ".on b{background:linear-gradient(180deg,#22c55e,#15803d)!important;color:#ffffff!important;box-shadow:0 0 6px rgba(74,222,128,.65)!important}");
      rules.push(S3 + " .lx-pcb{min-width:14px;height:12px;padding:0 3px;font-size:6.8px}");
      rules.push(S3 + " b{font-size:6.2px}");
      rules.push("#quiz-arena-root[data-as-ctray='row'] .lx:not(.lx-few) .lx-pfoot:not(.lx-focus-dock) .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd .lx-pcb{min-width:14px;height:12px;padding:0 3px;font-size:7px}");
      rules.push("#quiz-arena-root[data-as-ctray='row'] .lx:not(.lx-few) .lx-pfoot:not(.lx-focus-dock) .lx-pcards:has(.lx-pcd:nth-child(4)) .lx-pcd b{left:6%;right:6%;font-size:6.6px;letter-spacing:0}");
      rules.push("#quiz-arena-root[data-as-ctray='row'] .lx:not(.lx-few) .lx-pfoot:not(.lx-focus-dock) .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd .lx-pcb{top:3%;left:3%;min-width:13px;height:11.5px;padding:0 2.5px;font-size:6.4px}");
      rules.push("#quiz-arena-root[data-as-ctray='row'] .lx:not(.lx-few) .lx-pfoot:not(.lx-focus-dock) .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd b{left:4%;right:4%;bottom:7.5%;font-size:6px;letter-spacing:-.02em}");
      rules.push("#quiz-arena-root .lx-focus-dock .lx-pcards .lx-pcd .lx-pcb,#quiz-arena-root .lx-few .lx-pfoot .lx-pcards .lx-pcd .lx-pcb{min-width:19px;height:15px;padding:0 4.5px;font-size:clamp(8.5px,1.35dvh,10px)}");
      rules.push("#quiz-arena-root .lx-focus-dock .lx-pcards .lx-pcd b,#quiz-arena-root .lx-few .lx-pfoot .lx-pcards .lx-pcd b{left:8%;right:8%;bottom:8.5%;font-size:clamp(8px,1.25dvh,9.4px);letter-spacing:.03em}");
      rules.push("#quiz-arena-root[data-as-csize='large'] .lx-pfoot .lx-pcards .lx-pcd .lx-pcb{min-width:20px;height:16px;font-size:clamp(9px,1.45dvh,10.8px)}");
      rules.push("#quiz-arena-root[data-as-csize='large'] .lx-pfoot .lx-pcards .lx-pcd b{font-size:clamp(8.4px,1.35dvh,10px)}");
      rules.push("#quiz-arena-root #ag-card-drawer .lx-drw-foot .lx-pcards .lx-pcd .lx-pcb{top:4.5%;left:4.5%;min-width:24px;height:18px;padding:0 5px;font-size:11px}");
      rules.push("#quiz-arena-root #ag-card-drawer .lx-drw-foot .lx-pcards .lx-pcd b{left:8%;right:8%;bottom:8.5%;font-size:10.5px;letter-spacing:.03em}");
      rules.push("#quiz-arena-root[data-as-csize='large'] #ag-card-drawer .lx-drw-foot .lx-pcards .lx-pcd .lx-pcb{min-width:26px;height:20px;padding:0 5.5px;font-size:11.5px}");
      rules.push("#quiz-arena-root[data-as-csize='large'] #ag-card-drawer .lx-drw-foot .lx-pcards .lx-pcd b{font-size:11px}");
      rules.push("#quiz-arena-root #ag-card-drawer .lx-drw-foot .lx-pcards .lx-pcd.freeze b,#quiz-arena-root #ag-card-drawer .lx-drw-foot .lx-pcards .lx-pcd.sprint b{bottom:13.5%;height:12.5%}");
      rules.push(P + ".freeze b," + P + ".sprint b," + S3 + ".freeze b," + S3 + ".sprint b{bottom:13.5%;height:12.5%}");
      rules.push("#quiz-arena-root[data-as-ctray='row'] .lx:not(.lx-few) .lx-pfoot:not(.lx-focus-dock) .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd.freeze b,#quiz-arena-root[data-as-ctray='row'] .lx:not(.lx-few) .lx-pfoot:not(.lx-focus-dock) .lx-pcards:has(.lx-pcd:nth-child(5)) .lx-pcd.sprint b{bottom:13%;height:13%}");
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
      freeCv(sheet);
      applyPowerCardCss();
    } catch (e) { }
  }
  function processSinglePowerCard(im, key) {
    try {
      var W = 220, H = 294;
      var iw = im.naturalWidth || W, ih = im.naturalHeight || H;
      var tmp = document.createElement("canvas"); tmp.width = 240; tmp.height = Math.max(120, Math.round(240 * ih / Math.max(1, iw)));
      var tc = tmp.getContext("2d");
      tc.imageSmoothingEnabled = true; tc.imageSmoothingQuality = "high";
      tc.drawImage(im, 0, 0, tmp.width, tmp.height);
      var td = tc.getImageData(0, 0, tmp.width, tmp.height).data;
      var c1 = 0, c2 = (tmp.width - 1) * 4;
      var isW = td[c1] > 240 && td[c1 + 1] > 240 && td[c1 + 2] > 240 && td[c1 + 3] > 240 &&
                td[c2] > 240 && td[c2 + 1] > 240 && td[c2 + 2] > 240 && td[c2 + 3] > 240;
      var isB = td[c1] < 28 && td[c1 + 1] < 28 && td[c1 + 2] < 28 && td[c1 + 3] > 240 &&
                td[c2] < 28 && td[c2 + 1] < 28 && td[c2 + 2] < 28 && td[c2 + 3] > 240;
      var isT = td[c1 + 3] < 20 && td[c2 + 3] < 20;
      var src = tmp;
      if (isW) {
        src = cutWhiteRect(tmp, 0, 0, tmp.width, tmp.height, W, H);
      } else if (isB) {
        floodClearCorners(tmp, function (r, g, b, soft) {
          var th = soft ? 44 : 26;
          return r <= th && g <= th && b <= th;
        });
        src = cropAlpha(tmp);
      } else if (isT) {
        src = cropAlpha(tmp);
      }
      var outCv = document.createElement("canvas"); outCv.width = W; outCv.height = H;
      var c0 = outCv.getContext("2d");
      c0.imageSmoothingEnabled = true; c0.imageSmoothingQuality = "high";
      c0.drawImage(src, 0, 0, W, H);
      freeCv(src);
      if (src !== tmp) freeCv(tmp);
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
      freeCv(cv0);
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
      freeCv(sheet);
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
      freeCv(sheet);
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
    freeCv(sheet);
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
      freeCv(sheet);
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
        var id = ids[r * 4 + c]; if (!id || !hasVisibleArt(cv)) return;
        cv._ok = true;
        ART.diceCv[id] = cv;
        try { ART.diceUrl[id] = cv.toDataURL("image/png"); } catch (e2) { }
      });
      applyDiceArtCss();
    } catch (e) { }
  }
  function processDiceSkinsPack2(im) {
    try {
      processRectGrid(im, 4, 3, 160, function (r, c, cv) {
        var id = DICE_PACK2[r * 4 + c]; if (!id || !hasVisibleArt(cv)) return;
        cv._ok = true;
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
      freeCv(sheet);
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
        var u = ART.cpRoleUrls[k]; if (!u || el.getAttribute("data-cp-painted") === k) return;
        el.setAttribute("data-cp-painted", k);
        el.style.backgroundImage = "url(" + u + ")";
        el.style.backgroundSize = "cover"; el.style.backgroundPosition = "center";
      });
    } catch (e) { }
  }
  function processCpRoles(im) {
    try {
      var ids = ["raja", "mantri", "sipahi", "chor"];
      processRectGrid(im, 2, 2, 260, function (r, c, cv) {
        var id = ids[r * 2 + c]; if (!id || !hasVisibleArt(cv)) return;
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
    loadArtOnce("pc_freeze", "pc_freeze", function (im) { processSinglePowerCard(im, "freeze"); }, ".png");
    loadArtOnce("pc_sprint", "pc_sprint", function (im) { processSinglePowerCard(im, "sprint"); }, ".png");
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
    var b = (boardId && typeof boardId === "object") ? boardId : getBoard(boardId), r = radius == null ? Math.min(w, h) * 0.04 : radius, g, i, j, n, st;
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
    var fullKey = [id + (b.dark ? "d" : "l"), bcSig(b.customColors), W, H, dpr, bgImg ? ("art:" + bgKey) : "proc"].join("|"), cv = el.querySelector("canvas");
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
    root.setAttribute("data-as-ctray", S.cardTray || "drawer");
    root.setAttribute("data-as-csize", S.cardSize || "normal");
    root.setAttribute("data-as-dmode", DICE_NUM_IDS.indexOf(S.dice) >= 0 ? "num" : (S.dice === "heart" ? "heart" : (S.dice === "superking" ? "king" : "pip")));
    root.removeAttribute("data-ag-dice");
    syncFpsMonitor();
  }
  var fpsRaf = 0, fpsFrames = 0, fpsLast = 0, fpsPrevFrame = 0, fpsVal = 60, fpsMs = 16.7, fpsPeak = 60, fpsHist = [60, 60, 60, 60, 60, 60];
  var batLevel = -1, batChg = false, batSpoofed = false, batInit = false, fpsObsDone = false;
  var FPS_HUD_KEY = "iti_ag_fps_hud_v1", fpsHudCfg = { pos: "bottom", detail: false };
  try {
    var _fh = JSON.parse(localStorage.getItem(FPS_HUD_KEY) || "null");
    if (_fh && typeof _fh === "object") {
      if (_fh.pos === "top" || _fh.pos === "bottom") fpsHudCfg.pos = _fh.pos;
      if (typeof _fh.detail === "boolean") fpsHudCfg.detail = _fh.detail;
    }
  } catch (e) { }
  function saveFpsHudCfg() { try { localStorage.setItem(FPS_HUD_KEY, JSON.stringify(fpsHudCfg)); } catch (e) { } }
  function fpsTone(v) {
    var hi = fpsPeak >= 85 ? 72 : 48, lo = fpsPeak >= 85 ? 45 : 30;
    return v < lo ? " low" : (v < hi ? " warn" : "");
  }
  function renderFpsPill() {
    var pill = document.getElementById("ag-fps-pill");
    if (!pill) return;
    var isTop = fpsHudCfg.pos === "top";
    pill.classList.toggle("pos-top", isTop);
    pill.classList.toggle("expanded", !!fpsHudCfg.detail);
    document.documentElement.classList.toggle("ag-fps-top", isTop);
    var fCls = fpsTone(fpsVal);
    var cap = Math.max(60, fpsPeak);
    var spk = '<span class="fps-spk" aria-hidden="true">' + fpsHist.map(function (v) {
      var pct = Math.max(20, Math.min(100, Math.round((v / cap) * 100)));
      return '<i class="' + fpsTone(v).trim() + '" style="height:' + pct + '%"></i>';
    }).join("") + '</span>';
    var h = '<span class="fps-g"><i class="fps-dot' + fCls + '"></i><span class="fps-v' + fCls + '">' + fpsVal + '<span class="fps-u">FPS</span></span>' + spk + '</span>';
    if (fpsHudCfg.detail || batLevel < 0) {
      h += '<span class="fps-ms">' + fpsMs.toFixed(1) + 'ms</span>';
    }
    if (batLevel >= 0) {
      var bCls = batChg ? " chg" : (batLevel <= 20 ? " low" : (batLevel <= 40 ? " warn" : ""));
      var fillW = Math.max(8, Math.min(100, batLevel));
      h += '<span class="fps-div" aria-hidden="true"></span><span class="fps-bat' + bCls + '">' +
        '<span class="fps-bico" aria-hidden="true"><i class="fps-bfill" style="width:' + fillW + '%"></i>' + (batChg ? '<b class="fps-bbolt">⚡</b>' : '') + '</span>' +
        '<span>' + batLevel + '%</span></span>';
    } else if (fpsHudCfg.detail && batSpoofed) {
      h += '<span class="fps-div" aria-hidden="true"></span><span class="fps-bpriv" title="Browser privacy hides real battery %">🔒 Bat</span>';
    }
    if (S.eco) {
      h += '<span class="fps-eco">ECO</span>';
    }
    if (fpsHudCfg.detail) {
      h += '<button type="button" class="fps-pos" data-fps-pos="1" title="' + (isTop ? 'Move HUD to bottom' : 'Move HUD to top-right') + '" aria-label="Move HUD position">' + (isTop ? '↓' : '↑') + '</button>';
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
        function pull(fromEvent) {
          var lvl = +bat.level;
          var isChg = !!bat.charging;
          /* Detect browser anti-fingerprinting spoof (returns constant charging:true, level:1, chargingTime:0, dischargingTime:Infinity) */
          var looksSpoofed = !fromEvent && isChg && lvl === 1 && bat.chargingTime === 0 && bat.dischargingTime === Infinity;
          if (looksSpoofed) {
            batSpoofed = true;
            batLevel = -1;
            batChg = false;
          } else if (lvl >= 0 && lvl <= 1 && !isNaN(lvl)) {
            batSpoofed = false;
            batLevel = Math.max(0, Math.min(100, Math.round(lvl * 100)));
            batChg = isChg;
          }
          renderFpsPill();
        }
        pull(false);
        ["levelchange", "chargingchange", "chargingtimechange", "dischargingtimechange"].forEach(function (ev) {
          try { bat.addEventListener(ev, function () { pull(true); }); } catch (e) { }
        });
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
      var hc = document.documentElement.classList;
      if (hc.contains("ag-fps-top")) hc.remove("ag-fps-top"); /* remove() always fires the class observer, even if absent */
      if (pill) pill.classList.remove("on");
      return;
    }
    initBatteryMonitor();
    if (!pill) {
      pill = document.createElement("div");
      pill.id = "ag-fps-pill";
      pill.title = "Tap to toggle detailed HUD & move position";
      pill.addEventListener("click", function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest("[data-fps-pos]")) {
          fpsHudCfg.pos = fpsHudCfg.pos === "top" ? "bottom" : "top";
          saveFpsHudCfg();
          renderFpsPill();
          api.playSfx("click"); buzz(8);
          return;
        }
        fpsHudCfg.detail = !fpsHudCfg.detail;
        saveFpsHudCfg();
        renderFpsPill();
        api.playSfx("tap"); buzz(6);
      });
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
    fpsFrames = 0; fpsLast = performance.now(); fpsPrevFrame = fpsLast;
    function tickFps(now) {
      fpsRaf = 0;
      if (!S.showFps || document.hidden || !document.documentElement.classList.contains("ag-game-on")) return;
      var fdt = now - fpsPrevFrame;
      fpsPrevFrame = now;
      if (fdt > 2 && fdt < 250) {
        fpsMs = fpsMs * 0.82 + fdt * 0.18;
      }
      fpsFrames++;
      var dt = now - fpsLast;
      if (dt >= 350) {
        var raw = Math.round((fpsFrames * 1000) / dt);
        fpsVal = Math.max(1, Math.min(240, raw));
        if (fpsVal > fpsPeak && fpsVal <= 165) fpsPeak = fpsVal;
        fpsHist.push(fpsVal);
        if (fpsHist.length > 6) fpsHist.shift();
        fpsFrames = 0; fpsLast = now;
        renderFpsPill();
      }
      fpsRaf = window.requestAnimationFrame(tickFps);
    }
    fpsRaf = window.requestAnimationFrame(tickFps);
  }

  function syncOuterPrefs(key) {
    var origKey = key;
    if (key === "perGameTab") key = "all";
    var curP = api.getPrefs ? api.getPrefs() : null, emitted = false;
    function push(k, v) { if (!curP || curP[k] !== v) { origSetPref(k, v); if (origKey === k) emitted = true; } }
    if (key === "style" || key === "all") push("style", S.style);
    if (key === "speed" || key === "all") push("speed", S.speed);
    if (key === "mute" || key === "all") push("mute", S.mute);
    if (key === "volume" || key === "all") api.setVolume(S.volume);
    if (key === "music" || key === "all") api.setMusic(S.music);
    if (key === "sfx" || key === "all") push("sfx", S.sfx);
    if (key === "voice" || key === "all") push("voice", S.voice);
    if (key === "voiceTts" || key === "all") push("voiceTts", S.voiceTts);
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
    if (key === "turnSec" || key === "all") push("turnSec", S.turnSec);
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
    return emitted;
  }

  var PER_GAME_KEYS = ["style", "board", "piece", "palette", "dice", "diceThrow", "cardTray", "cardSize", "trail", "center", "snake", "ladder", "boardColors", "uiAnim", "cinematicFx", "boardShake", "eco", "cam", "camPow", "density", "callouts", "watermark"];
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
    if (key === "open" && S.open) pvInView = true;
    if (key !== "open" && key !== "czTab" && key !== "perGameTab") snapPerGame(api.getTab());
    saveStudio();
    var alreadyEmitted = syncOuterPrefs(key);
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
    if (!alreadyEmitted) notifyGames(key || "studio");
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

  var asUndoStack = [], pvMidShow = false, pvSetupHide = false, prExpanded = false, mlImpOpen = false;
  var UNDO_KEYS = ["style", "board", "piece", "palette", "dice", "trail", "center", "snake", "ladder", "sfx", "sfxL", "sfxS", "watermark", "boardColors"];
  function snapUndoState() {
    var o = {};
    UNDO_KEYS.forEach(function (k) { o[k] = (k === "boardColors" && S[k]) ? Object.assign({}, S[k]) : S[k]; });
    return o;
  }
  function pushStudioUndo() {
    var snap = snapUndoState(), sig = JSON.stringify(snap);
    if (asUndoStack.length && JSON.stringify(asUndoStack[asUndoStack.length - 1]) === sig) return;
    asUndoStack.push(snap);
    if (asUndoStack.length > 10) asUndoStack.shift();
  }
  var asFeedT = 0;
  function showStudioFeedback(msg) {
    if (!msg) return;
    var el = document.getElementById("as-pv-fb");
    if (!el) {
      el = document.createElement("div");
      el.id = "as-pv-fb";
      el.className = "as-pv-fb";
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.remove("show"); void el.offsetWidth;
    el.classList.add("show");
    clearTimeout(asFeedT);
    asFeedT = setTimeout(function () { if (el) el.classList.remove("show"); }, 1650);
  }
  function popStudioUndo() {
    if (!asUndoStack.length) return false;
    var prev = asUndoStack.pop();
    UNDO_KEYS.forEach(function (k) { S[k] = (k === "boardColors" && prev[k]) ? cleanBoardColors(prev[k]) : prev[k]; });
    commit("all");
    showStudioFeedback("↺ Undone");
    api.playSfx("refund"); buzz(10);
    return true;
  }
  var MY_LOOK_KEYS = ["style", "board", "piece", "palette", "dice", "trail", "center", "snake", "ladder", "sfx", "watermark", "boardColors"];
  function snapMyLookSet() {
    var o = {};
    MY_LOOK_KEYS.forEach(function (k) { o[k] = (k === "boardColors" && S[k]) ? Object.assign({}, S[k]) : S[k]; });
    return o;
  }
  function encodeStudioCode() {
    var p = snapMyLookSet();
    if (!p.watermark) delete p.watermark;
    if (!p.boardColors) delete p.boardColors;
    try { return "AS1-" + btoa(unescape(encodeURIComponent(JSON.stringify(p)))); } catch (e) { return ""; }
  }
  function applyStudioCode(raw) {
    var s = String(raw || "").trim();
    if (!s) return false;
    try {
      if (s.indexOf("AS1-") === 0) s = decodeURIComponent(escape(atob(s.slice(4))));
      var obj = JSON.parse(s);
      if (!obj || typeof obj !== "object") return false;
      var ok = false;
      pushStudioUndo();
      if (has(STYLES, obj.style)) { S.style = obj.style; ok = true; }
      if (BOARD_IDS.indexOf(obj.board) >= 0) { S.board = obj.board; ok = true; }
      if (has(PIECES, obj.piece)) { S.piece = obj.piece; ok = true; }
      if (PALETTE_IDS.indexOf(obj.palette) >= 0) { S.palette = obj.palette; ok = true; }
      if (has(DICE_SKINS, obj.dice)) { S.dice = obj.dice; ok = true; }
      if (has(TRAILS, obj.trail)) { S.trail = obj.trail; ok = true; }
      if (has(CENTERS, obj.center)) { S.center = obj.center; ok = true; }
      if (has(SNAKE_SKINS, obj.snake)) { S.snake = obj.snake; ok = true; }
      if (has(LADDER_STYLES, obj.ladder)) { S.ladder = obj.ladder; ok = true; }
      if (has(SFX_PACKS, obj.sfx)) { S.sfx = obj.sfx; S.sfxL = "auto"; S.sfxS = "auto"; ok = true; }
      S.watermark = typeof obj.watermark === "string" ? obj.watermark.toUpperCase().replace(/[^A-Z0-9 _-]/g, "").trim().slice(0, 6) : "";
      S.boardColors = obj.boardColors ? cleanBoardColors(obj.boardColors) : null;
      if (!ok) { asUndoStack.pop(); return false; }
      commit("all");
      api.playSfx("home"); buzz(16);
      showStudioFeedback("✅ Theme imported!");
      return true;
    } catch (e) { return false; }
  }
  function copyStudioText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).then(function () { return true; }, function () { return false; });
    }
    try {
      var ta = document.createElement("textarea"); ta.value = txt; ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select(); var ok = document.execCommand("copy"); ta.remove();
      return Promise.resolve(!!ok);
    } catch (e) { return Promise.resolve(false); }
  }
  function locateActiveControl(targetKey) {
    if (!root || !targetKey) return;
    var map = {
      preset: ".as-presets .as-pr.on",
      board: ".as-boards button.on",
      piece: ".as-pieces button.on",
      palette: ".as-pals .as-pal.on",
      avatar: ".as-avs .as-avb.on",
      dice: ".as-dices [data-p='dice'].on",
      trail: "[data-p='trail'].on",
      center: ".as-centers button.on",
      snake: "[data-p='snake'].on",
      ladder: "[data-p='ladder'].on",
      trackL: "[data-p='trackL'].on",
      trackS: "[data-p='trackS'].on",
      sfxL: "[data-p='sfxL'].on",
      sfxS: "[data-p='sfxS'].on",
      voice: "[data-p='voice'].on"
    };
    if (targetKey === "preset") {
      var pqL = root.querySelector("#as-pr-q"); if (pqL && pqL.value) pqL.value = "";
      root.querySelectorAll("[data-as='pcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === "all"); });
      prExpanded = true; filterPresets();
    } else if (targetKey === "board") {
      var bqL = root.querySelector("#as-bd-q"); if (bqL && bqL.value) bqL.value = "";
      root.querySelectorAll("[data-as='bcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === "all"); });
      filterBoards();
    } else if (targetKey === "piece") {
      var pcqL = root.querySelector("#as-pc-q"); if (pcqL && pcqL.value) pcqL.value = "";
      root.querySelectorAll("[data-as='pccat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === "all"); });
      filterPieces();
    } else if (targetKey === "avatar") {
      var avqL = root.querySelector("#as-av-q"); if (avqL && avqL.value) avqL.value = "";
      root.querySelectorAll("[data-as='avcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === "all"); });
      filterAvatars();
    } else if (targetKey === "dice") {
      var diqL = root.querySelector("#as-di-q"); if (diqL && diqL.value) diqL.value = "";
      filterDice();
    }
    var el = root.querySelector(map[targetKey] || "");
    if (!el) { if (targetKey === "preset") { showStudioFeedback("🎨 Custom mix active"); api.playSfx("tap"); } return; }
    try {
      var strip = el.closest && el.closest(".as-strip");
      if (strip && strip.scrollWidth > strip.clientWidth) {
        strip.scrollTo ? strip.scrollTo({ left: Math.max(0, el.offsetLeft - strip.clientWidth / 2 + el.offsetWidth / 2), behavior: "smooth" }) : (strip.scrollLeft = Math.max(0, el.offsetLeft - strip.clientWidth / 2 + el.offsetWidth / 2));
      }
      if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
    } catch (e) { }
    el.classList.remove("as-loc-ping"); void el.offsetWidth; el.classList.add("as-loc-ping");
    setTimeout(function () { if (el) el.classList.remove("as-loc-ping"); }, 820);
    api.playSfx("tap"); buzz(8);
  }
  function isPvHiddenNow() {
    var w = root && root.querySelector(".ag-wrap");
    var inGamePeek = !!(w && w.classList.contains("ag-playing") && w.classList.contains("ag-peek-cz"));
    return inGamePeek ? !pvMidShow : !!pvSetupHide;
  }
  function syncStudioHdrH() {
    if (!root) return;
    var czH = root.querySelector("#ag-cz-h");
    if (czH && czH.offsetHeight > 20) root.style.setProperty("--as-hdr-h", czH.offsetHeight + "px");
  }
  function toggleInGameStudio() {
    if (!root) return;
    var w = root.querySelector(".ag-wrap"); if (!w) return;
    var showing = w.classList.toggle("ag-peek-cz");
    if (showing) pvMidShow = false;
    if (!showing && pvZoomEl) closePvZoom();
    S.open = showing;
    commit("open");
    if (showing) {
      window.requestAnimationFrame(syncStudioHdrH);
      setTimeout(syncStudioHdrH, 70);
    }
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
      "html.ag-game-on:not(.bright-mode) #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz{background:" + SHELL_BG + "!important;background-size:100% 100%,300% 300%!important;color:#f5f3ff}",
      X + ".ag-cz-h{background:linear-gradient(90deg,rgba(255,61,242,.3),rgba(34,231,255,.16) 62%,transparent)!important;padding:.58rem .78rem!important}",
      "html.ag-game-on:not(.bright-mode) #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz #ag-cz-h{background:linear-gradient(90deg,#4a1163,#10223f)!important;border-bottom:2px solid rgba(34,231,255,.35)}",
      X + ".ag-cz-ic{width:34px;height:34px;flex:none;border-radius:11px;display:grid;place-items:center;background:linear-gradient(145deg,#ffe14d,#ff7a1a)!important;color:#2b1200!important;box-shadow:0 3px 0 #a14a00,0 0 18px rgba(255,180,0,.65);animation:asFloat 2.6s ease-in-out infinite}",
      X + ".ag-cz-t{font-weight:900!important;letter-spacing:.07em;text-transform:uppercase;color:#fff!important;text-shadow:0 0 12px rgba(255,61,242,.95),0 2px 0 rgba(0,0,0,.45)}",
      X + ".as-badge{display:inline-block;margin-left:7px;padding:2px 7px;border-radius:999px;font-size:9px;font-weight:900;letter-spacing:.08em;background:linear-gradient(135deg,#b6ff3b,#22e7ff)!important;color:#0b1030!important;box-shadow:0 2px 0 #0a7d8f;animation:asWob 2.6s ease-in-out infinite}",
      X + ".ag-cz-s{color:#b9a7ff!important;font-weight:700}",
      X + ".ag-chev{color:#22e7ff!important}",
      /* live preview stage + 2-row controls + full-board zoom modal */
      X + ".as-pv{border:2px solid rgba(56,189,248,.78)!important;border-radius:18px!important;box-shadow:0 10px 28px -10px rgba(0,0,0,.72),0 0 22px -6px rgba(34,231,255,.45),inset 0 1px 0 rgba(255,255,255,.28)!important}",
      X + ".as-pv::after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:linear-gradient(180deg,rgba(255,255,255,.10) 0%,rgba(255,255,255,0) 22%,rgba(0,0,0,0) 78%,rgba(2,6,23,.22) 100%)}",
      X + ".as-pv-cv{display:block;width:100%;height:clamp(138px,20dvh,164px)!important;cursor:pointer;touch-action:manipulation}",
      X + ".as-pv-bar{position:relative;z-index:2;display:flex;flex-direction:column;gap:6px;padding:7px 9px 8px;background:rgba(8,12,30,.82)!important;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-top:1px solid rgba(255,255,255,.14)}",
      X + ".as-pv-top{display:flex;align-items:center;gap:6px;width:100%;min-width:0}",
      X + ".as-pv-live{width:7px;height:7px;border-radius:50%;flex:none;background:#4ade80;box-shadow:0 0 8px #4ade80}",
      X + ".as-pv-tag{color:#ffe14d!important;font-weight:900;font-size:11px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      X + ".as-pv-acts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;width:100%}",
      X + ".as-pv-btn{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:5px 4px;border-radius:10px;border:1px solid rgba(255,255,255,.22);border-bottom:3px solid rgba(2,6,23,.55);background:rgba(30,41,59,.88);color:#f8fafc!important;font-size:10.5px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:transform .12s,background .18s,border-color .18s}",
      X + ".as-pv-btn:active{transform:translateY(2px);border-bottom-width:1px}",
      X + ".as-pv-btn.day{background:linear-gradient(180deg,#fef08a,#f59e0b)!important;color:#2b1200!important;border-color:#fef9c3!important;border-bottom-color:#b45309!important}",
      X + ".as-pv-btn.night{background:linear-gradient(180deg,#312e81,#1e1b4b)!important;color:#e0e7ff!important;border-color:#818cf8!important;border-bottom-color:#1e1b4b!important}",
      X + ".as-pv-btn.zoom{background:linear-gradient(180deg,#14b8a6,#0f766e)!important;color:#fff!important;border-color:#5eead4!important;border-bottom-color:#115e59!important}",
      X + ".as-pv-btn.roll{background:linear-gradient(180deg,#38bdf8,#0284c7)!important;color:#fff!important;border-color:#bae6fd!important;border-bottom-color:#0369a1!important}",
      X + ".as-rand{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:5px 4px;background:linear-gradient(180deg,#ff6bf5,#c21cb5)!important;color:#fff!important;border:1px solid rgba(255,255,255,.35)!important;border-bottom:3px solid #7a0b70!important;border-radius:10px!important;font-size:10.5px;font-weight:900;white-space:nowrap;transition:transform .12s}",
      X + ".as-rand:active{transform:translateY(2px);border-bottom-width:1px}",
      /* Full-Board Zoom Modal */
      "#as-pv-zoom{position:fixed;inset:0;z-index:2147483520;display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px calc(env(safe-area-inset-bottom,0px) + 12px);background:rgba(4,7,20,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);animation:asPaneIn .22s ease-out both}",
      "#as-pv-zoom .as-zm-card{width:100%;max-width:460px;max-height:100%;display:flex;flex-direction:column;gap:9px;padding:11px;border-radius:22px;color:#f8fafc;background:linear-gradient(165deg,#1e1446,#0c1028);border:2px solid rgba(56,189,248,.65);box-shadow:0 24px 60px -12px rgba(0,0,0,.88),0 0 32px -10px rgba(34,231,255,.45)}",
      "#as-pv-zoom .as-zm-hd{display:flex;align-items:center;gap:8px}",
      "#as-pv-zoom .as-zm-t{flex:1;min-width:0;font-size:13px;font-weight:900;color:#ffe14d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      "#as-pv-zoom .as-zm-sub{display:block;font-size:10px;font-weight:700;color:#cbd5e1;margin-top:1px}",
      "#as-pv-zoom .as-zm-x{width:32px;height:32px;flex:none;border-radius:10px;border:1.5px solid rgba(255,255,255,.28);background:rgba(255,255,255,.1);color:#fff;font-size:15px;font-weight:900;cursor:pointer}",
      "#as-pv-zoom .as-zm-stage{position:relative;width:100%;max-width:min(88vw,430px,calc(100dvh - 172px));aspect-ratio:1/1;margin:0 auto;border-radius:16px;overflow:hidden;border:1.5px solid rgba(255,255,255,.22);box-shadow:0 16px 36px -12px rgba(0,0,0,.78);cursor:pointer;touch-action:manipulation}",
      "#as-pv-zoom .as-zm-cv{display:block;width:100%;height:100%}",
      "#as-pv-zoom .as-zm-ft{display:flex;align-items:center;gap:8px}",
      "#as-pv-zoom .as-zm-diebox{width:50px;height:50px;flex:none;border-radius:13px;background:rgba(15,23,42,.72);border:1.5px solid rgba(253,224,71,.5);display:grid;place-items:center;cursor:pointer;box-shadow:inset 0 2px 6px rgba(0,0,0,.45)}",
      "#as-pv-zoom .as-zm-diecv{display:block;width:46px;height:46px}",
      "#as-pv-zoom .as-zm-btns{flex:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}",
      "#as-pv-zoom .as-zm-btn{padding:8px 5px;border-radius:12px;border:1.5px solid rgba(255,255,255,.28);border-bottom-width:3px;background:rgba(30,41,59,.88);color:#fff;font-size:11.5px;font-weight:900;cursor:pointer;white-space:nowrap;text-align:center;transition:transform .12s}",
      "#as-pv-zoom .as-zm-btn:active{transform:translateY(2px);border-bottom-width:1.5px}",
      "#as-pv-zoom .as-zm-btn.day{background:linear-gradient(180deg,#fef08a,#f59e0b);color:#2b1200;border-color:#fef9c3;border-bottom-color:#b45309}",
      "#as-pv-zoom .as-zm-btn.night{background:linear-gradient(180deg,#312e81,#1e1b4b);color:#e0e7ff;border-color:#818cf8;border-bottom-color:#1e1b4b}",
      "#as-pv-zoom .as-zm-btn.roll{background:linear-gradient(180deg,#38bdf8,#0284c7);border-color:#bae6fd;border-bottom-color:#0369a1}",
      "#as-pv-zoom .as-zm-btn.mix{background:linear-gradient(180deg,#ff6bf5,#c21cb5);border-color:#f5d0fe;border-bottom-color:#7a0b70}",
      /* tabs: non-clipping 6-key arcade bar */
      X + ".ag-wrap .as-tabs," + X + ".as-tabs{grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:4px!important;padding:4px!important;border-radius:16px!important;background:#0e0726!important;border:2px solid #2a1668!important;width:100%!important;box-sizing:border-box!important}",
      X + ".ag-cz-pad .as-tabs," + "html.bright-mode " + "#quiz-arena-root .ag-cz-pad .as-tabs{background:#0e0726!important}",
      X + ".ag-wrap .as-tabs .as-tb{min-width:0!important;overflow:hidden!important;border:1.8px solid #3b1f86!important;border-bottom-width:3.5px!important;background:#231057!important;color:#c9b8ff!important;border-radius:11px!important;padding:6px 2px 5px!important;font-size:clamp(8.5px,2.35vw,10px)!important;transition:transform .16s cubic-bezier(.3,1.5,.5,1),background .2s,box-shadow .2s}",
      /* Crisp active selection checkmark badge on Studio cards */
      X + ".as-boards button," + X + ".as-pieces button," + X + ".as-pal," + X + ".as-dskin," + X + ".as-avb," + X + ".as-centers button{position:relative}",
      X + ".as-boards button.on::after," + X + ".as-pieces button.on::after," + X + ".as-pal.on::after," + X + ".as-dskin.on::after," + X + ".as-avb.on::after," + X + ".as-centers button.on::after{content:'✓';position:absolute;top:3px;right:3px;width:15px;height:15px;border-radius:999px;display:grid;place-items:center;background:linear-gradient(180deg,#fef08a,#f59e0b);color:#2b1200;font-size:9px;font-weight:900;box-shadow:0 2px 6px rgba(0,0,0,.55);z-index:2;pointer-events:none}",
      /* Collapsible Advanced Accordions inside Studio */
      X + ".as-fold{margin-top:10px;border-radius:15px;background:rgba(14,7,38,.72);border:1.5px solid #3b1f86;overflow:hidden}",
      X + ".as-fold-h{width:100%;display:flex;align-items:center;gap:7px;padding:9px 11px;border:0;background:transparent;color:#e9e2ff;font-size:11.5px;font-weight:900;text-align:left}",
      X + ".as-fold-h span:first-child{flex:1;min-width:0}",
      X + ".as-fold-pill{flex:none;padding:3px 9px;border-radius:999px;background:rgba(34,231,255,.16);border:1px solid rgba(34,231,255,.45);color:#67e8f9;font-size:10px;font-weight:900}",
      X + ".as-fold-b{display:none;padding:0 10px 10px;border-top:1px solid rgba(255,255,255,.08)}",
      X + ".as-fold.open .as-fold-b{display:block;animation:asPaneIn .2s ease-out both}",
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
      X + ".ag-reset.confirm{background:linear-gradient(180deg,#f59e0b,#dc2626)!important;box-shadow:0 0 0 2px #fde047,0 6px 16px -4px rgba(239,68,68,.75)}",
      X + ".ag-reset:active," + X + ".as-ft-btn:active{transform:translateY(2px);border-bottom-width:2px!important}",
      X + ".as-ft-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:.46rem .9rem;border-radius:12px;border:0;border-bottom:4px solid #312e81;background:linear-gradient(180deg,#6366f1,#4338ca);color:#fff!important;font-size:11.5px;font-weight:900;transition:transform .15s cubic-bezier(.3,1.5,.5,1)}",
      X + ".as-ft-btn.gold{background:linear-gradient(180deg,#ffe14d,#f59e0b);color:#2b1200!important;border-bottom-color:#b45309}",
      X + ".as-ft-btn .ag-i{width:14px;height:14px}",
      X + ".as-done-pill{display:none;flex:none;align-items:center;gap:4px;padding:5px 11px;border-radius:999px;background:linear-gradient(180deg,#ffe14d,#ff9f1a);color:#2b1200!important;border:1.5px solid #fef08a;font-size:11px;font-weight:900;box-shadow:0 3px 10px -2px rgba(251,191,36,.65)}",
      G + ".ag-playing.ag-peek-cz .ag-cz #ag-cz-h .as-done-pill{display:inline-flex}",
      G + ".ag-playing.ag-peek-cz .ag-cz #ag-cz-h .ag-chev{display:none}",
      G + ".ag-playing.ag-peek-cz::before{content:'';position:fixed;inset:0;background:rgba(2,6,23,.52);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);z-index:2147483090;pointer-events:none}",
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
      /* Mid-game grab handle + collapsed preview + Undo chip + live section badges + Sound cards + Show-all button */
      X + ".ag-cz-h{position:relative}",
      X + ".as-grab{display:none;position:absolute;top:5px;left:50%;transform:translateX(-50%);pointer-events:none}",
      X + ".as-grab i{display:block;width:36px;height:4px;border-radius:999px;background:rgba(255,255,255,.38)}",
      G + ".ag-playing.ag-peek-cz .ag-cz #ag-cz-h{padding-top:1rem!important}",
      G + ".ag-playing.ag-peek-cz .ag-cz #ag-cz-h .as-grab{display:block}",
      X + ".as-pv.as-pv-min .as-pv-cv{display:none!important}",
      X + ".as-pv.as-pv-min .as-pv-bar{border-top:0;padding:6px 8px}",
      X + ".as-pv.as-pv-min .as-pv-acts{grid-template-columns:repeat(3,minmax(0,1fr))}",
      X + ".as-pv.as-pv-min .as-pv-btn.roll{display:none}",
      X + ".as-pv-tog{flex:none;padding:3px 8px;border-radius:999px;border:1px solid rgba(56,189,248,.5);background:rgba(14,165,233,.2);color:#bae6fd!important;font-size:10px;font-weight:900;white-space:nowrap;transition:transform .12s,background .18s}",
      X + ".as-pv-tog:active{transform:scale(.93)}",
      X + ".as-undo-chip{flex:none;padding:3px 8px;border-radius:999px;border:1px solid rgba(251,191,36,.65);background:rgba(245,158,11,.24);color:#fef08a!important;font-size:10px;font-weight:900;white-space:nowrap;transition:transform .12s}",
      X + ".as-undo-chip:active{transform:scale(.93)}",
      X + ".as-pg-pill{flex:none;padding:6px 9px;border-radius:11px;border:1.5px solid #3b1f86;background:#231057;color:#e9e2ff!important;font-size:10.5px;font-weight:900;white-space:nowrap;transition:transform .12s,background .18s,border-color .18s}",
      X + ".as-pg-pill.on{background:linear-gradient(180deg,#5cf0ff,#0fb5d6);border-color:#22e7ff;color:#05243a!important}",
      X + ".as-pg-pill:active{transform:scale(.94)}",
      X + ".as-lbl-row{display:flex;align-items:center;gap:5px}",
      X + ".as-lbl-row > span:first-child{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      X + ".as-cur-val{flex:none;max-width:52%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:1.5px 7px;border-radius:999px;background:rgba(255,212,0,.15);border:1px solid rgba(255,212,0,.38);color:#ffe680;font-size:9.5px;font-weight:900;letter-spacing:.02em;text-transform:none;text-shadow:none}",
      X + ".as-more-btn{width:100%;margin-top:8px;padding:8px 12px;border-radius:12px;border:1.5px solid #3b1f86;border-bottom-width:3px;background:#231057;color:#e9e2ff!important;font-size:11.5px;font-weight:900;text-align:center;transition:transform .14s,background .18s}",
      X + ".as-more-btn:active{transform:translateY(2px);border-bottom-width:1.5px}",
      X + ".as-card{margin-top:9px;padding:9px 10px 10px;border-radius:16px;background:rgba(14,7,38,.58);border:1.5px solid #3b1f86}",
      X + ".as-card:first-child{margin-top:2px}",
      X + ".as-card-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;font-size:10.5px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#fde68a}",
      X + ".as-card > .ag-lbl:first-of-type," + X + ".as-card .ag-two .ag-lbl{margin-top:.15rem}",
      X + ".as-strip{padding-right:18px!important;-webkit-mask-image:linear-gradient(90deg,#000 0%,#000 89%,transparent 100%);mask-image:linear-gradient(90deg,#000 0%,#000 89%,transparent 100%)}",
      "#as-pv-zoom .as-zm-undo{padding:5px 9px;border-radius:10px;border:1.5px solid rgba(251,191,36,.65);background:rgba(245,158,11,.22);color:#fef08a;font-size:11px;font-weight:900;cursor:pointer;white-space:nowrap}",
      /* Bright-mode frosted translucent glassmorphism theme for Arena Studio */
      "html.bright-mode #quiz-arena-root .ag-cz{--ag-tx:#0f172a;--ag-t2:#475569;--ag-bg:rgba(255,255,255,.88);--ag-bg2:rgba(241,245,249,.92);--ag-bd:#cbd5e1;--ag-ac:#d97706;--ag-actx:#92400e;--ag-on:rgba(245,158,11,.16);--ag-onb:#f59e0b;color:#0f172a;background:linear-gradient(165deg,rgba(255,255,255,.94),rgba(241,245,249,.92)) padding-box,linear-gradient(120deg,#f59e0b,#ec4899,#6366f1,#06b6d4,#f59e0b) border-box!important;background-size:100% 100%,300% 300%!important;backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%);box-shadow:0 14px 30px -14px rgba(15,23,42,.22),0 1px 0 rgba(255,255,255,.9) inset!important}",
      "html.bright-mode #quiz-arena-root .ag-cz-h{background:linear-gradient(90deg,rgba(251,191,36,.18),rgba(56,189,248,.12) 62%,transparent)!important}",
      "html.bright-mode.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz{background:linear-gradient(180deg,rgba(255,255,255,.96),rgba(241,245,249,.95)) padding-box,linear-gradient(120deg,#f59e0b,#ec4899,#6366f1,#06b6d4,#f59e0b) border-box!important;color:#0f172a!important}",
      "html.bright-mode.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz #ag-cz-h{background:linear-gradient(90deg,rgba(254,243,199,.96),rgba(224,242,254,.96))!important;border-bottom:1.5px solid #cbd5e1!important}",
      "html.bright-mode #quiz-arena-root .ag-cz-t{color:#0f172a!important;text-shadow:none!important}",
      "html.bright-mode #quiz-arena-root .ag-cz-s{color:#475569!important}",
      "html.bright-mode #quiz-arena-root .ag-chev{color:#0284c7!important}",
      "html.bright-mode #quiz-arena-root .as-grab i{background:rgba(15,23,42,.25)}",
      "html.bright-mode #quiz-arena-root .as-pv{border-color:rgba(14,165,233,.48)!important;box-shadow:0 8px 22px -12px rgba(15,23,42,.25)!important}",
      "html.bright-mode #quiz-arena-root .as-pv-bar{background:rgba(255,255,255,.9)!important;border-top-color:rgba(148,163,184,.35);color:#0f172a}",
      "html.bright-mode #quiz-arena-root .as-pv-tag{color:#0f172a!important}",
      "html.bright-mode #quiz-arena-root .as-pv-tog{background:rgba(14,165,233,.12);border-color:rgba(2,132,199,.38);color:#0369a1!important}",
      "html.bright-mode #quiz-arena-root .as-undo-chip{background:rgba(245,158,11,.16);border-color:rgba(217,119,6,.5);color:#92400e!important}",
      "html.bright-mode #quiz-arena-root .ag-wrap .as-tabs,html.bright-mode #quiz-arena-root .as-tabs,html.bright-mode #quiz-arena-root .ag-cz-pad .as-tabs{background:rgba(226,232,240,.95)!important;border-color:#cbd5e1!important}",
      "html.bright-mode #quiz-arena-root .ag-wrap .as-tabs .as-tb{background:#ffffff!important;border-color:#cbd5e1!important;color:#334155!important}",
      "html.bright-mode #quiz-arena-root .ag-wrap .as-tabs .as-tb.on{background:linear-gradient(180deg,#ffe14d,#ff9f1a)!important;border-color:#f59e0b #f59e0b #b45309 #f59e0b!important;color:#2b1200!important}",
      "html.bright-mode #quiz-arena-root .ag-lbl{color:#0369a1!important;text-shadow:none!important}",
      "html.bright-mode #quiz-arena-root .ag-lbl:not(.ag-vol-l)::before{color:#d97706}",
      "html.bright-mode #quiz-arena-root .as-cur-val{background:rgba(245,158,11,.14);border-color:rgba(217,119,6,.36);color:#92400e}",
      "html.bright-mode #quiz-arena-root .ag-seg{background:#e2e8f0!important;border-color:#cbd5e1!important}",
      "html.bright-mode #quiz-arena-root .ag-seg button{color:#334155!important}",
      "html.bright-mode #quiz-arena-root .as-boards button,html.bright-mode #quiz-arena-root .as-pieces button,html.bright-mode #quiz-arena-root .as-pal,html.bright-mode #quiz-arena-root .as-dskin,html.bright-mode #quiz-arena-root .as-avb,html.bright-mode #quiz-arena-root .as-centers button,html.bright-mode #quiz-arena-root .as-bcm{background:#ffffff!important;border-color:#cbd5e1!important;color:#0f172a}",
      "html.bright-mode #quiz-arena-root .as-boards button.on,html.bright-mode #quiz-arena-root .as-pieces button.on,html.bright-mode #quiz-arena-root .as-pal.on,html.bright-mode #quiz-arena-root .as-dskin.on,html.bright-mode #quiz-arena-root .as-avb.on,html.bright-mode #quiz-arena-root .as-centers button.on,html.bright-mode #quiz-arena-root .as-bcm.on{background:linear-gradient(180deg,#fffbeb,#fef3c7)!important;border-color:#f59e0b!important;box-shadow:0 0 0 2px rgba(245,158,11,.28),0 6px 14px -6px rgba(217,119,6,.35)!important}",
      "html.bright-mode #quiz-arena-root .ag-bn{color:#1e293b!important}",
      "html.bright-mode #quiz-arena-root .as-pf button{background:#ffffff!important;border-color:#cbd5e1!important;color:#334155!important}",
      "html.bright-mode #quiz-arena-root .as-pf button.on{background:linear-gradient(180deg,#38bdf8,#0284c7)!important;border-color:#0284c7!important;color:#ffffff!important}",
      "html.bright-mode #quiz-arena-root .as-pr-q,html.bright-mode #quiz-arena-root .as-pr-qclr,html.bright-mode #quiz-arena-root .as-wm-in{background:#ffffff;border-color:#cbd5e1;color:#0f172a}",
      "html.bright-mode #quiz-arena-root .as-pg-pill,html.bright-mode #quiz-arena-root .as-more-btn{background:#ffffff;border-color:#cbd5e1;color:#1e293b!important}",
      "html.bright-mode #quiz-arena-root .as-pg-pill.on{background:linear-gradient(180deg,#38bdf8,#0284c7);border-color:#0284c7;color:#ffffff!important}",
      "html.bright-mode #quiz-arena-root .as-pr-empty{background:rgba(241,245,249,.9);border-color:#94a3b8;color:#334155}",
      "html.bright-mode #quiz-arena-root .as-fold,html.bright-mode #quiz-arena-root .as-card,html.bright-mode #quiz-arena-root .as-bcbox{background:rgba(255,255,255,.78)!important;border-color:#cbd5e1!important}",
      "html.bright-mode #quiz-arena-root .as-fold-h,html.bright-mode #quiz-arena-root .as-card-hd{color:#0f172a}",
      "html.bright-mode #quiz-arena-root .as-card-hd{color:#92400e}",
      "html.bright-mode #quiz-arena-root .as-fold-pill{background:rgba(2,132,199,.12);border-color:rgba(2,132,199,.35);color:#0369a1}",
      "html.bright-mode #quiz-arena-root .as-fold-b{border-top-color:#e2e8f0}",
      "html.bright-mode #quiz-arena-root .as-hero{background:linear-gradient(120deg,rgba(251,191,36,.22),rgba(56,189,248,.16));border-color:#cbd5e1}",
      "html.bright-mode #quiz-arena-root .as-hero b{color:#0f172a}",
      "html.bright-mode #quiz-arena-root .as-hero small{color:#475569}",
      "html.bright-mode #quiz-arena-root .as-mode,html.bright-mode #quiz-arena-root .as-tog{background:#ffffff;border-color:#cbd5e1;color:#0f172a}",
      "html.bright-mode #quiz-arena-root .as-mode small,html.bright-mode #quiz-arena-root .as-tog-tx small{color:#475569}",
      "html.bright-mode #quiz-arena-root .as-tog-tx b{color:#0f172a}",
      "html.bright-mode #quiz-arena-root .as-tog.on{border-color:#0284c7}",
      "html.bright-mode #quiz-arena-root .as-tog-ic{background:linear-gradient(145deg,#e2e8f0,#cbd5e1);box-shadow:none}",
      "html.bright-mode #quiz-arena-root .as-tog.on .as-tog-ic{background:linear-gradient(145deg,#fde047,#f59e0b);box-shadow:0 2px 10px rgba(245,158,11,.4)}",
      "html.bright-mode #quiz-arena-root .as-knob{background:#e2e8f0;border-color:#94a3b8}",
      "html.bright-mode #quiz-arena-root .as-knob i{background:#ffffff;box-shadow:0 1px 3px rgba(0,0,0,.25)}",
      "html.bright-mode #quiz-arena-root .as-knob::after{color:#475569}",
      "html.bright-mode #quiz-arena-root .ag-vol{background:#ffffff;border-color:#cbd5e1;color:#475569}",
      "html.bright-mode #quiz-arena-root .ag-cz input[type=range]{accent-color:#d97706}",
      /* Feedback pill + My Looks / Share Code + Tap-to-Locate + Bright-Mode Zoom Modal */
      "#as-pv-fb{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 20px);transform:translate(-50%,14px);z-index:2147483560;padding:6px 14px;border-radius:999px;background:rgba(15,23,42,.94);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1.5px solid rgba(251,191,36,.82);color:#fef08a;font:900 11.5px/1.2 system-ui,-apple-system,sans-serif;white-space:nowrap;max-width:calc(100vw - 32px);overflow:hidden;text-overflow:ellipsis;pointer-events:none;opacity:0;box-shadow:0 12px 28px -6px rgba(0,0,0,.75);transition:opacity .18s ease,transform .18s ease}",
      "#as-pv-fb.show{opacity:1;transform:translate(-50%,0)}",
      X + ".as-cur-val{cursor:pointer;transition:transform .12s,filter .16s}",
      X + ".as-cur-val:active{transform:scale(.92)}",
      "@keyframes asLocPing{0%{box-shadow:0 0 0 0 rgba(56,189,248,.95)}65%{box-shadow:0 0 0 9px rgba(56,189,248,0)}100%{box-shadow:0 0 0 0 rgba(56,189,248,0)}}",
      X + ".as-loc-ping{animation:asLocPing .75s ease-out!important;outline:2px solid #38bdf8;outline-offset:2px}",
      X + ".as-mylooks{margin-bottom:8px;padding:7px 8px;border-radius:14px;background:rgba(56,189,248,.10);border:1.2px solid rgba(56,189,248,.34)}",
      X + ".as-ml-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:5px;font-size:10px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:#7dd3fc}",
      X + ".as-ml-acts{display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap}",
      X + ".as-ml-btn{padding:3px 8px;border-radius:999px;border:1px solid rgba(56,189,248,.48);background:rgba(14,165,233,.18);color:#e0f2fe!important;font-size:9.5px;font-weight:900;text-transform:none;letter-spacing:0;transition:transform .12s}",
      X + ".as-ml-btn.save{border-color:rgba(251,191,36,.6);background:rgba(245,158,11,.22);color:#fef08a!important}",
      X + ".as-ml-btn:active{transform:scale(.93)}",
      X + ".as-ml-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}",
      X + ".as-ml-empty{font-size:10.5px;font-weight:700;color:var(--ag-t2);opacity:.85;padding:2px 1px}",
      X + ".as-ml-del{position:absolute;top:5px;right:5px;width:20px;height:20px;border-radius:999px;display:grid;place-items:center;background:rgba(15,23,42,.68);border:1px solid rgba(255,255,255,.35);color:#fff;font-size:10px;font-weight:900;line-height:1}",
      X + ".as-imp-row{display:flex;align-items:center;gap:5px;margin-top:6px}",
      X + ".as-imp-in{flex:1;min-width:0;padding:5px 8px;border-radius:10px;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);color:var(--ag-tx);font-size:11px;font-weight:700;outline:none}",
      X + ".as-imp-in:focus{border-color:var(--ag-onb)}",
      "html.bright-mode #quiz-arena-root .as-mylooks{background:rgba(224,242,254,.68);border-color:rgba(2,132,199,.32)}",
      "html.bright-mode #quiz-arena-root .as-ml-hd{color:#0369a1}",
      "html.bright-mode #quiz-arena-root .as-ml-btn{background:#ffffff;border-color:#94a3b8;color:#0f172a!important}",
      "html.bright-mode #quiz-arena-root .as-ml-btn.save{background:#fef3c7;border-color:#d97706;color:#92400e!important}",
      "html.bright-mode #quiz-arena-root .as-imp-in{background:#ffffff;border-color:#cbd5e1;color:#0f172a}",
      "html.bright-mode #quiz-arena-root .as-fav-box{background:rgba(254,243,199,.72);border-color:rgba(217,119,6,.36)}",
      "html.bright-mode #quiz-arena-root .as-auto-bar{background:rgba(224,242,254,.72);border-color:rgba(2,132,199,.3);color:#0f172a}",
      "html.bright-mode #quiz-arena-root .as-sb-btn{background:#fffbeb;border-color:#f59e0b;color:#92400e!important}",
      "html.bright-mode #quiz-arena-root .as-bci input[type=color]{border-color:#94a3b8}",
      "html.bright-mode #as-pv-fb{background:rgba(255,255,255,.96);border-color:#f59e0b;color:#92400e;box-shadow:0 10px 24px -6px rgba(15,23,42,.25)}",
      "html.bright-mode #as-pv-zoom{background:rgba(15,23,42,.48)}",
      "html.bright-mode #as-pv-zoom .as-zm-card{color:#0f172a;background:linear-gradient(165deg,rgba(255,255,255,.97),rgba(241,245,249,.97));border-color:rgba(2,132,199,.45);box-shadow:0 24px 60px -14px rgba(15,23,42,.35)}",
      "html.bright-mode #as-pv-zoom .as-zm-t{color:#0f172a}",
      "html.bright-mode #as-pv-zoom .as-zm-sub{color:#475569}",
      "html.bright-mode #as-pv-zoom .as-zm-x{background:#f1f5f9;border-color:#cbd5e1;color:#0f172a}",
      "html.bright-mode #as-pv-zoom .as-zm-stage{border-color:#cbd5e1;box-shadow:0 12px 26px -10px rgba(15,23,42,.24)}",
      "html.bright-mode #as-pv-zoom .as-zm-diebox{background:#f8fafc;border-color:#f59e0b}",
      "html.bright-mode #as-pv-zoom .as-zm-undo{background:#fef3c7;border-color:#d97706;color:#92400e}",
      /* master motion switch + reduced motion: calm everything */
      "html #quiz-arena-root[data-as-anim='off'] *:not(.lx-die):not(.lx-cube):not(.lx-trun):not(.lx-toast),html #quiz-arena-root[data-as-anim='off'] *::before,html #quiz-arena-root[data-as-anim='off'] *::after{animation:none!important}",
      "html #quiz-arena-root[data-as-anim='off'] .ag-cz *{transition-duration:.01s!important}",
      "html #quiz-arena-root .ag-cz:not(.open),html #quiz-arena-root .ag-cz:not(.open) .ag-cz-ic,html #quiz-arena-root .ag-cz:not(.open) .as-badge,html #quiz-arena-root[data-ag-eco='1'] .ag-cz,html #quiz-arena-root[data-ag-eco='1'] .ag-cz *{animation:none!important}",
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
      R + ".ag-cz-ic{width:34px!important;height:34px!important;border-radius:11px!important;background:linear-gradient(135deg,rgba(251,191,36,.3),rgba(245,158,11,.12))!important;box-shadow:0 0 16px -4px rgba(251,191,36,.5)}",
      R + ".as-badge{font-size:9px;font-weight:900;letter-spacing:.08em;padding:2px 6px;border-radius:999px;background:linear-gradient(135deg,#fde047,#f59e0b);color:#1f1300;margin-left:5px;vertical-align:1px}",
      R + ".as-pv{position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--ag-bd);margin:.65rem 0;box-shadow:0 10px 24px -14px rgba(0,0,0,.7)}",
      R + ".as-pv-cv{display:block;width:100%;height:108px}",
      R + ".as-pv-bar{display:flex;align-items:center;gap:6px;padding:6px 8px;background:rgba(2,6,23,.58);border-top:1px solid rgba(255,255,255,.1);color:#f8fafc}",
      R + ".as-pv-tag{font-size:11px;font-weight:800;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      R + ".as-pv-dots{display:flex;gap:3px}",
      R + ".as-pv-dots i{width:9px;height:9px;border-radius:50%;border:1px solid rgba(255,255,255,.65)}",
      R + ".as-rand{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:10.5px;font-weight:800;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1f1300!important;border:0}",
      R + ".as-rand .ag-i{width:12px;height:12px}",
      R + ".as-tabs{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding:3px;border-radius:.85rem;background:var(--ag-bg2);border:1px solid var(--ag-bd);margin-bottom:.65rem}",
      R + ".as-tb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 2px;border-radius:.65rem;border:1px solid transparent;background:transparent;color:var(--ag-t2);font-size:10px;font-weight:800;transition:.18s}",
      R + ".as-tb .ag-i{width:14px;height:14px}",
      R + ".as-tb.on{color:var(--ag-actx);background:var(--ag-on);border-color:var(--ag-onb)}",
      R + ".ag-wrap .as-tabs{grid-template-columns:repeat(6,minmax(0,1fr))}",
      R + ".ag-wrap .as-tabs .as-tb{font-size:10px;line-height:1.15;font-weight:800;min-width:0;padding:6px 1px;white-space:nowrap;letter-spacing:-.01em}",
      R + ".ag-wrap .as-tabs .as-tb span{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      R + ".ag-wrap .as-tabs .as-tb .ag-i{width:14px;height:14px}",
      R + ".as-presets{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:2px}",
      R + ".as-pane,"+R+".as-pf,"+R+".as-pv{min-width:0;max-width:100%}",
      R + ".as-pr{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 10px 9px;border-radius:14px;border:1.5px solid rgba(255,255,255,.22);color:#fff!important;text-align:left;box-shadow:0 8px 18px -10px rgba(0,0,0,.65);transition:transform .15s,box-shadow .2s,border-color .2s}",
      R + ".as-pr:active{transform:scale(.97)}",
      R + ".as-pr.on{border-color:#fde047;box-shadow:0 0 0 2px #fde047,0 10px 22px -8px rgba(251,191,36,.65)}",
      R + ".as-pr[data-k='kingdom']{grid-column:1/-1}",
      R + ".as-pin{position:absolute;top:5px;right:5px;z-index:3;width:28px;height:28px;border-radius:999px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.42);background:rgba(15,23,42,.62);color:rgba(255,255,255,.85);font-size:13px;line-height:1;transition:transform .12s,background .18s,color .18s}",
      R + ".as-pin::after{content:'';position:absolute;inset:-6px}",
      R + ".as-pin:active{transform:scale(.86)}",
      R + ".as-pin:focus-visible{outline:2px solid #fde047;outline-offset:2px}",
      R + ".as-pin.on{background:linear-gradient(135deg,#fde047,#f59e0b);color:#2b1200!important;border-color:#fffbeb;box-shadow:0 2px 8px rgba(251,191,36,.75)}",
      R + ".as-pr:has(.as-new) .as-pin{right:44px}",
      R + ".as-fav-box{margin-bottom:8px;padding:7px 8px;border-radius:14px;background:rgba(251,191,36,.12);border:1.2px solid rgba(251,191,36,.38)}",
      R + ".as-fav-hd{font-size:9.5px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:var(--ag-actx);margin-bottom:6px;display:flex;justify-content:space-between;align-items:center}",
      R + ".as-fav-row{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}",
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
      R + ".as-pr-qclr{flex:none;width:28px;height:28px;border-radius:9px;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);color:var(--ag-tx);font-size:12px;font-weight:900;display:grid;place-items:center}",
      R + ".as-pr-empty{grid-column:1/-1;text-align:center;padding:16px 10px;border-radius:14px;background:rgba(14,7,38,.65);border:1.5px dashed rgba(148,163,184,.35);color:#cbd5e1;font-size:12px;font-weight:800;display:flex;flex-direction:column;align-items:center;gap:8px}",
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
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box:has(.lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 296px),calc(100vw - 2px));width:min(100%,calc(100dvh - 296px),calc(100vw - 2px));min-width:220px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 330px),calc(100vw - 2px));width:min(100%,calc(100dvh - 330px),calc(100vw - 2px));min-width:210px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box.lx-few:has(.lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 352px),calc(100vw - 2px));width:min(100%,calc(100dvh - 352px),calc(100vw - 2px));min-width:210px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box.lx-few:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 410px),calc(100vw - 2px));width:min(100%,calc(100dvh - 410px),calc(100vw - 2px));min-width:200px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box:has(.lx-pcards) .bg-cv-wrap.has-scroll:not(.sl-sprint){width:min(100vw,calc(100vh - 282px));width:min(100vw,calc(100dvh - 282px));min-width:220px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx:has(.lx-pcards) .lx-bw{width:min(100%,calc(100vh - 278px),calc(100vw - 2px));width:min(100%,calc(100dvh - 278px),calc(100vw - 2px));min-width:220px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .lx-bw{width:min(100%,calc(100vh - 312px),calc(100vw - 2px));width:min(100%,calc(100dvh - 312px),calc(100vw - 2px));min-width:210px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx.lx-few:has(.lx-pcards) .lx-bw{width:min(100%,calc(100vh - 336px),calc(100vw - 2px));width:min(100%,calc(100dvh - 336px),calc(100vw - 2px));min-width:210px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx.lx-few:has(.lx-rt .lx-pcards):has(.lx-rb .lx-pcards) .lx-bw{width:min(100%,calc(100vh - 392px),calc(100vw - 2px));width:min(100%,calc(100dvh - 392px),calc(100vw - 2px));min-width:200px}" +
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-ludo .lx:has(.lx-pcards) .lx-bw.has-scroll{width:min(100vw,calc(100vh - 264px));width:min(100vw,calc(100dvh - 264px));min-width:220px}" +
        "html.ag-game-on #quiz-arena-root.as-fs[data-as-ctray='focus'] #ag-pane-ludo .lx:has(.lx-focus-dock:not(.empty)) .lx-bw{width:min(100%,calc(100dvh - 294px),calc(100vw - 2px))}" +
        "html.ag-game-on #quiz-arena-root.as-fs[data-as-ctray='focus'] #ag-pane-snakes .bg-box:has(.lx-focus-dock:not(.empty)) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100dvh - 312px),calc(100vw - 2px))}" +
        "html.ag-game-on #quiz-arena-root.as-fs[data-as-ctray='focus'][data-as-csize='large'] #ag-pane-ludo .lx:has(.lx-focus-dock:not(.empty)) .lx-bw{width:min(100%,calc(100dvh - 308px),calc(100vw - 2px))}" +
        "html.ag-game-on #quiz-arena-root.as-fs[data-as-ctray='focus'][data-as-csize='large'] #ag-pane-snakes .bg-box:has(.lx-focus-dock:not(.empty)) .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100dvh - 326px),calc(100vw - 2px))}" +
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
    var lbl = function (txt, id, extraStyle) {
      var locK = id ? id.replace(/^as-val-/, "") : "";
      return '<div class="ag-lbl as-lbl-row"' + (extraStyle ? ' style="' + extraStyle + '"' : '') + '><span>' + txt + '</span>' + (id ? '<button type="button" class="as-cur-val" id="' + id + '" data-as="locate" data-k="' + locK + '" title="Tap to jump to active selection"></button>' : '') + '</div>';
    };
    var h = '<button type="button" id="ag-cz-h" class="ag-cz-h" data-as="open" aria-expanded="false" aria-controls="ag-cz-b">' +
      '<span class="as-grab" aria-hidden="true"><i></i></span>' +
      '<span class="ag-cz-ic">' + ico("sparkles") + '</span>' +
      '<span class="min-w-0 flex-1"><span class="ag-cz-t">Arena Studio<span class="as-badge">PRO</span></span><span id="ag-cz-sum" class="ag-cz-s truncate"></span></span>' +
      '<span class="as-done-pill" aria-hidden="true">✕ Done</span>' +
      ico("chevron-down", "ag-chev") + '</button>' +
      '<div class="ag-cz-b" id="ag-cz-b"><div class="ag-cz-in"><div class="ag-cz-pad">';

    h += '<div id="as-pv" class="as-pv"><canvas id="as-live-cv" class="as-pv-cv" title="Tap preview to test dice roll &amp; FX"></canvas>' +
      '<div class="as-pv-bar"><div class="as-pv-top"><i class="as-pv-live" aria-hidden="true"></i><span id="as-pv-tag" class="as-pv-tag"></span><span id="as-pv-dots" class="as-pv-dots"></span>' +
      '<button type="button" id="as-pv-undo" class="as-undo-chip ag-off" data-as="undo" title="Undo last Mix or Theme change">↺ Undo</button>' +
      '<button type="button" id="as-pv-tog" class="as-pv-tog" data-as="pvtog" title="Show or hide live preview">Hide</button></div>' +
      '<div class="as-pv-acts">' +
      '<button type="button" id="as-pv-lit" class="as-pv-btn" data-as="pvlight" title="Toggle Day / Night board lighting">☀️ Day</button>' +
      '<button type="button" class="as-pv-btn zoom" data-as="pvzoom" title="Open Full-Board Preview">🔍 Board</button>' +
      '<button type="button" class="as-pv-btn roll" data-as="pvroll" title="Test dice throw &amp; SFX">🎲 Roll</button>' +
      '<button type="button" class="as-rand" data-as="rand">' + ico("shuffle") + 'Mix</button></div></div></div>';

    h += '<div class="as-tabs">' + CZ_TABS.map(function (t) {
      return '<button type="button" class="as-tb" data-as="cztab" data-k="' + t[0] + '">' + ico(t[2]) + '<span>' + t[1] + '</span></button>';
    }).join("") + '</div>';

    var PR_FILTERS = [["all", "All"], ["new", "✨ New"], ["storybook", "Storybook"], ["luxury", "Luxury"], ["neon", "Neon"], ["cute", "Cute"]];
    h += '<div class="as-pane" data-asp="presets">' +
      '<div id="as-mylooks-wrap" class="as-mylooks"></div>' +
      '<div id="as-fav-wrap" class="as-fav-box ag-off"></div>' +
      '<div class="as-pr-qwrap">' +
      '<input id="as-pr-q" class="as-pr-q" type="search" placeholder="🔍 Search ' + PRESETS.length + ' themes (Egypt, Pirate, Cyber…)" aria-label="Search themes">' +
      '<button type="button" id="as-pr-qclr" class="as-pr-qclr ag-off" data-as="qclr" aria-label="Clear search">✕</button>' +
      '<button type="button" id="as-pg-pill" class="as-pg-pill" data-as="togglegame" title="Toggle Shared vs Per-Game theme profile">🔗 Shared</button></div>' +
      '<div class="as-pf">' + PR_FILTERS.map(function (f) { return '<button type="button" data-as="pcat" data-k="' + f[0] + '"' + (f[0] === "all" ? ' class="on"' : '') + '>' + f[1] + '</button>'; }).join("") + '</div>' +
      lbl(PRESETS.length + ' one-tap themes', "as-val-preset", "margin-top:.15rem") +
      '<div class="as-presets">' +
      PRESETS.map(function (pr, idx) {
        return '<button type="button" class="as-pr" data-as="preset" data-k="' + pr.id + '" data-i="' + idx + '" data-cat="' + (pr.cat || "storybook") + '"' + (pr.isNew ? ' data-new="1"' : '') + ' style="background:' + pr.grad + '">' +
          (pr.isNew ? '<span class="as-new">NEW</span>' : '') +
          '<span class="as-pin" role="button" tabindex="0" data-as="favpreset" data-k="' + pr.id + '" title="Pin favorite theme" aria-label="Pin ' + pr.name + '">★</span>' +
          '<span class="as-pr-e">' + pr.emoji + '</span><span class="as-pr-n">' + pr.name + '</span><span class="as-pr-s">' + pr.sub + '</span></button>';
      }).join("") + '<div id="as-pr-empty" class="as-pr-empty ag-off"><span>No matching themes found</span><button type="button" class="as-sb-btn" data-as="qclr">Show All Themes</button></div></div>' +
      '<button type="button" id="as-pr-more" class="as-more-btn" data-as="prmore">Show all ' + PRESETS.length + ' themes ▾</button></div>';

    var NEW_BOARDS = ["reef", "egypt", "sweet", "marble", "pirate", "raft", "diwali", "disco", "jade", "cloud", "steampunk", "autumn"];
    h += '<div class="as-pane ag-off" data-asp="board">' +
      '<div class="ag-two"><div><div class="ag-lbl" style="margin-top:.1rem">Frame art</div><div class="ag-seg">' + seg("frameArt", "false", "Classic") + seg("frameArt", "true", "Painted") + '</div></div>' +
      '<div><div class="ag-lbl" style="margin-top:.1rem">Finish</div><div class="ag-seg">' + STYLES.map(function (s) { return seg("style", s[0], s[0] === "classic" ? "Tactile" : "Glow"); }).join("") + '</div></div></div>' +
      lbl((BOARD_IDS.length - 1) + ' textured boards', "as-val-board") +
      '<div class="as-pr-qwrap"><input id="as-bd-q" class="as-pr-q" type="search" placeholder="🔍 Filter boards (Reef, Egypt, Wood…)" aria-label="Filter boards"><button type="button" id="as-bd-qclr" class="as-pr-qclr ag-off" data-as="bdqclr" aria-label="Clear board search">✕</button></div>' +
      '<div class="as-pf">' + [["all", "All"], ["new", "✨ New"], ["dark", "🌙 Dark"], ["light", "☀️ Light"]].map(function (f) {
        return '<button type="button" data-as="bcat" data-k="' + f[0] + '"' + (f[0] === "all" ? ' class="on"' : '') + '>' + f[1] + '</button>';
      }).join("") + '</div>' +
      '<div class="as-boards">' + BOARD_IDS.map(function (id) {
        var nm = id === "auto" ? "Auto" : BOARDS[id].name;
        var isNewB = NEW_BOARDS.indexOf(id) >= 0 ? "1" : "0";
        var isDkB = id === "auto" ? "both" : (BOARDS[id].dark ? "1" : "0");
        return '<button type="button" data-as="set" data-p="board" data-k="' + id + '" data-bnew="' + isNewB + '" data-bdark="' + isDkB + '"><span class="ag-sw as-sw" data-k="' + id + '"></span><span class="ag-bn">' + nm + '</span></button>';
      }).join("") + '<div id="as-bd-empty" class="as-pr-empty ag-off" style="grid-column:1/-1"><span>No matching boards</span><button type="button" class="as-sb-btn" data-as="bdqclr">Show All Boards</button></div></div>' +
      '<div class="as-fold" data-fold="bcustom"><button type="button" class="as-fold-h" data-as="fold" data-k="bcustom"><span>🎨 Custom Board Colors &amp; Watermark</span><span class="as-fold-pill">Edit ▾</span></button>' +
      '<div class="as-fold-b"><div class="ag-lbl" style="margin-top:8px">Custom board colors</div><div class="as-bcbox" style="margin-top:4px">' +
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
      '<button type="button" class="ag-reset" style="margin:0;padding:.38rem .75rem;font-size:11px" data-as="wmclear">Clear</button></div></div></div></div>';

    var PC_CAT_MAP = {
      doll: "royal", pawn: "royal", crown: "royal", orb: "royal", lotus: "royal", candy: "royal",
      cat: "cute", bear: "cute", bunny: "cute", panda: "cute", penguin: "cute", duck: "cute", slime: "cute", fox: "cute", dino: "cute", seabulb: "cute",
      shield: "heroes", ninja: "heroes", shninja: "heroes", hero: "heroes", hammer: "heroes", ship: "heroes", mummy: "heroes", wizard: "heroes", dragon: "heroes",
      rocket: "scifi", bolt: "scifi", hex: "scifi", robot: "scifi", alien: "scifi", ghost: "scifi"
    };
    h += '<div class="as-pane ag-off" data-asp="pieces"><div class="ag-lbl" style="margin-top:.1rem">Piece art style</div><div class="ag-seg">' + seg("pieceArt", "false", "Classic 3D") + seg("pieceArt", "true", "Painted") + '</div>' +
      lbl(PIECES.length + ' bespoke 3D pieces', "as-val-piece") +
      '<div class="as-pr-qwrap"><input id="as-pc-q" class="as-pr-q" type="search" placeholder="🔍 Filter pieces (Dragon, Ninja, Crown…)" aria-label="Filter pieces"><button type="button" id="as-pc-qclr" class="as-pr-qclr ag-off" data-as="pcqclr" aria-label="Clear piece search">✕</button></div>' +
      '<div class="as-pf">' + [["all", "All"], ["royal", "👑 Royal"], ["cute", "🐾 Cute"], ["heroes", "⚔️ Heroes"], ["scifi", "🚀 Sci-Fi"]].map(function (f) {
        return '<button type="button" data-as="pccat" data-k="' + f[0] + '"' + (f[0] === "all" ? ' class="on"' : '') + '>' + f[1] + '</button>';
      }).join("") + '</div><div class="as-pieces">' +
      PIECES.map(function (p) {
        return '<button type="button" data-as="set" data-p="piece" data-k="' + p[0] + '" data-pccat="' + (PC_CAT_MAP[p[0]] || "royal") + '"><span class="ag-pc"><canvas class="as-thumb" data-k="' + p[0] + '"></canvas></span><span class="ag-bn">' + p[1] + '</span></button>';
      }).join("") + '<div id="as-pc-empty" class="as-pr-empty ag-off" style="grid-column:1/-1"><span>No matching pieces</span><button type="button" class="as-sb-btn" data-as="pcqclr">Show All Pieces</button></div></div>' +
      lbl('Team color palette', "as-val-palette") + '<div class="as-pals">' + PALETTE_IDS.map(function (id) {
        var pl = PALETTES[id];
        return '<button type="button" class="as-pal" data-as="set" data-p="palette" data-k="' + id + '">' +
          '<span class="as-pal-d">' + pl.colors.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + '</span>' +
          '<span class="ag-bn">' + pl.name + '</span></button>';
      }).join("") + '</div>' +
      lbl('Your avatar portrait (' + (AVATARS.length - 1) + ')', "as-val-avatar") +
      '<div class="as-pr-qwrap"><input id="as-av-q" class="as-pr-q" type="search" placeholder="🔍 Filter ' + (AVATARS.length - 1) + ' avatars (Prince, Ninja, Pirate…)" aria-label="Filter avatars"><button type="button" id="as-av-qclr" class="as-pr-qclr ag-off" data-as="avqclr" aria-label="Clear avatar search">✕</button></div>' +
      '<div class="as-pf">' + [["all", "All"], ["classic", "Classic"], ["adv", "Adventure"], ["fantasy", "Fantasy"], ["girls", "Girls"]].map(function (f) {
        return '<button type="button" data-as="avcat" data-k="' + f[0] + '"' + (f[0] === "all" ? ' class="on"' : '') + '>' + f[1] + '</button>';
      }).join("") + '</div><div class="as-avs">' + AVATARS.map(function (av) {
        return '<button type="button" class="as-avb" data-as="set" data-p="avatar" data-k="' + av[0] + '" data-avcat="' + (av[2] || "classic") + '">' +
          '<span class="as-avc">' + (av[0] === "auto" ? 'A' : '<canvas class="as-avthumb" data-k="' + av[0] + '"></canvas>') + '</span>' +
          '<span class="ag-bn">' + av[1] + '</span></button>';
      }).join("") + '<div id="as-av-empty" class="as-pr-empty ag-off" style="grid-column:1/-1"><span>No matching avatars</span><button type="button" class="as-sb-btn" data-as="avqclr">Show All Avatars</button></div></div></div>';

    var pip5 = '<svg viewBox="0 0 40 40" class="as-dpips" aria-hidden="true"><circle cx="11" cy="11" r="3.4"/><circle cx="29" cy="11" r="3.4"/><circle cx="20" cy="20" r="3.4"/><circle cx="11" cy="29" r="3.4"/><circle cx="29" cy="29" r="3.4"/></svg>';
    var hrt5 = '<svg viewBox="0 0 24 24" class="as-dchip-hrt" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
    var crnI = '<svg viewBox="0 0 32 32" class="as-dchip-hrt" aria-hidden="true"><path d="M4 23L2 9l7 5 7-9 7 9 7-5-2 14z"/><rect x="4" y="24" width="24" height="3.5" rx="1.2"/></svg>';
    h += '<div class="as-pane ag-off" data-asp="fx"><div class="ag-lbl" style="margin-top:.1rem">3D dice skin art</div><div class="ag-seg">' + seg("diceArt", "false", "Classic") + seg("diceArt", "true", "Painted") + '</div>' +
      lbl(DICE_SKINS.length + ' 3D dice skins', "as-val-dice") +
      '<div class="as-pr-qwrap"><input id="as-di-q" class="as-pr-q" type="search" placeholder="🔍 Filter ' + DICE_SKINS.length + ' dice skins (Gold, Neon, Jade…)" aria-label="Filter dice skins"><button type="button" id="as-di-qclr" class="as-pr-qclr ag-off" data-as="diqclr" aria-label="Clear dice search">✕</button></div>' +
      '<div class="as-dices">' +
      DICE_SKINS.map(function (d) {
        var dm = d[5] || "pip", glyph = dm === "heart" ? hrt5 : (dm === "king" ? crnI : (dm === "num" ? '<span class="as-dchip-num">6</span>' : pip5));
        var bgCss = d[0] === "tricolour" ? "linear-gradient(180deg,#f97316 0 32%,#ffffff 34% 66%,#16a34a 68% 100%)" : (d[0] === "holi" ? "conic-gradient(#f43f5e,#facc15,#22c55e,#06b6d4,#a855f7,#f43f5e)" : ("linear-gradient(135deg," + d[2] + "," + d[3] + ")"));
        return '<button type="button" class="as-dskin" data-as="set" data-p="dice" data-k="' + d[0] + '">' +
          '<span class="as-dchip" style="background:' + bgCss + ';color:' + d[4] + ';border-color:' + d[4] + '">' + glyph + '</span>' +
          '<span class="ag-bn">' + d[1] + '</span></button>';
      }).join("") + '<div id="as-di-empty" class="as-pr-empty ag-off" style="grid-column:1/-1"><span>No matching dice skins</span><button type="button" class="as-sb-btn" data-as="diqclr">Show All Dice</button></div></div><div class="ag-lbl">3D dice throw style</div><div class="ag-seg as-wrap">' +
      seg("diceThrow", "classic", "🎲 Classic") + seg("diceThrow", "high", "🚀 High Toss") + seg("diceThrow", "slam", "💥 Slam") + seg("diceThrow", "flick", "⚡ Flick") +
      '</div>' + lbl('Hop trail FX', "as-val-trail") + '<div class="ag-seg as-wrap">' +
      TRAILS.map(function (t) { return seg("trail", t[0], t[1]); }).join("") + '</div>' +
      '<div data-g="ludo"><div class="ag-lbl">Center emblem style</div><div class="ag-seg">' + seg("centerArt", "false", "Classic") + seg("centerArt", "true", "Painted") + '</div>' +
      lbl('Ludo center emblem', "as-val-center") + '<div class="as-centers">' +
      CENTERS.map(function (c) {
        return '<button type="button" data-as="set" data-p="center" data-k="' + c[0] + '"><span class="as-cpc"><canvas class="as-cthumb" data-k="' + c[0] + '"></canvas></span><span class="ag-bn">' + c[1] + '</span></button>';
      }).join("") + '</div></div>' +
      '<div data-g="snakes" class="ag-off"><div class="ag-two"><div><div class="ag-lbl">Snake heads</div><div class="ag-seg">' + seg("slHeadArt", "false", "Classic") + seg("slHeadArt", "true", "Painted") + '</div></div>' +
      '<div><div class="ag-lbl">Ladders</div><div class="ag-seg">' + seg("slLadderArt", "false", "Classic") + seg("slLadderArt", "true", "Painted") + '</div></div></div>' +
      lbl('Snake skin', "as-val-snake") + '<div class="as-pals">' + SNAKE_SKINS.map(function (sk) {
        var cs = sk[2] || ["#ef4444", "#22c55e", "#facc15", "#38bdf8"];
        return '<button type="button" class="as-pal" data-as="set" data-p="snake" data-k="' + sk[0] + '"><span class="as-pal-d">' +
          cs.slice(0, 4).map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + '</span><span class="ag-bn">' + sk[1] + '</span></button>';
      }).join("") + '</div>' + lbl('Ladder style', "as-val-ladder") + '<div class="as-dices">' + LADDER_STYLES.map(function (ld) {
        var o = ld[2];
        return '<button type="button" class="as-dskin" data-as="set" data-p="ladder" data-k="' + ld[0] + '">' +
          '<span class="as-dchip" style="background:linear-gradient(135deg,' + o.rail + ',' + o.railHi + ');color:' + o.rungHi + ';border-color:' + o.rungHi + '">☰</span>' +
          '<span class="ag-bn">' + ld[1] + '</span></button>';
      }).join("") + '</div></div></div>';

    var togB = function (p, ic, t, sub) { return '<button type="button" class="as-tog" data-as="tog" data-p="' + p + '" role="switch" aria-checked="false"><span class="as-tog-ic">' + ic + '</span><span class="as-tog-tx"><b>' + t + '</b><small>' + sub + '</small></span><span class="as-knob"><i></i></span></button>'; };
    var modeB = function (k, e, t, sub) { return '<button type="button" class="as-mode" data-as="animmode" data-k="' + k + '"><span class="as-mode-e">' + e + '</span><b>' + t + '</b><small>' + sub + '</small></button>'; };
    h += '<div class="as-pane ag-off" data-asp="anim"><div class="as-hero"><span class="as-hero-e">🕹️</span><span><b>Motion Lab</b><small>Pick a quick vibe, or switch any effect on or off</small></span></div>' +
      '<div class="ag-lbl">Quick vibe</div><div class="as-modes">' + modeB("full", "🎆", "Full Arcade", "All effects") + modeB("balanced", "⚡", "Balanced", "Smooth + light") + modeB("calm", "🌙", "Calm", "Battery · zero fx") + '</div>' +
      '<div class="ag-lbl">Effects &amp; telemetry</div><div class="as-togs">' +
      togB("uiAnim", "🎛️", "Menu &amp; screen motion", "Glows, floats, shines and card pulses") +
      togB("cinematicFx", "🎬", "Cinematic effects", "Bursts, flashes and big-roll comets") +
      togB("boardShake", "📳", "Board shake &amp; wiggle", "Impact shake on bites, slams and wins") +
      togB("eco", "🔋", "Battery saver", "Lighter effects for a cooler phone") +
      togB("showFps", "📊", "Performance &amp; Battery HUD", "Live FPS sparkline, frame ms, real battery gauge (tap HUD to dock)") +
      togB("powerCards", "🃏", "Power cards", "Lucky 6, Shield, ±1 Nudge, Freeze, 2× Sprint, Flute &amp; Trap") + '</div>' +
      '<div class="ag-lbl">Board pop-up callouts</div><div class="ag-seg">' + seg("callouts", "full", "💬 Full") + seg("callouts", "minimal", "✨ Minimal") + seg("callouts", "off", "🔇 Off") + '</div>' +
      '<div class="ag-lbl">Card &amp; tray spacing</div><div class="ag-seg">' + seg("density", "cozy", "🛋️ Cozy") + seg("density", "compact", "📱 Compact (More Board)") + '</div>' +
      '<div class="ag-lbl">Action camera zoom</div><div class="ag-seg">' + seg("cam", "off", "Off") + seg("cam", "special", "Special") + seg("cam", "big", "4-6 + ✨") + seg("cam", "all", "All") + '</div><div id="as-cam-note" style="font-size:10.5px;color:var(--ag-t2);font-weight:700;margin-top:4px;text-align:center"></div>' +
      '<div class="ag-lbl">Zoom intensity</div><div class="ag-seg">' + seg("camPow", "subtle", "Subtle") + seg("camPow", "normal", "Normal") + seg("camPow", "cine", "Cinema") + '</div></div>';

    h += '<div class="as-pane ag-off" data-asp="ctrl">' +
      '<div class="as-card"><div class="as-card-hd"><span>🔊 Volume &amp; Speed</span></div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Speed</div><div class="ag-seg">' +
      seg("speed", "1", "1×") + seg("speed", "1.5", "1.5×") + seg("speed", "2", "2×") + '</div></div>' +
      '<div><div class="ag-lbl">Sound</div><div id="ag-snd" class="ag-seg">' +
      '<button type="button" data-as="snd" data-m="0" class="ag-snd-on">' + ico("volume-2") + 'On</button>' +
      '<button type="button" data-as="snd" data-m="1" class="ag-snd-off">' + ico("volume-x") + 'Mute</button></div></div></div>' +
      '<div class="ag-lbl ag-vol-l"><span>Effects volume</span><b id="ag-vol-n">' + S.volume + '%</b></div>' +
      '<div class="ag-vol">' + ico("volume-1") + '<input type="range" id="ag-vol" data-as-vol="1" min="0" max="100" step="5" value="' + S.volume + '" aria-label="Sound volume">' + ico("volume-2") + '</div>' +
      '<div class="ag-lbl ag-vol-l"><span>Music volume</span><span style="display:inline-flex;align-items:center;gap:6px"><button type="button" class="as-sb-btn" data-as="muspreview">▶ Test</button><b id="ag-mus-n">' + (S.music ? S.music + '%' : 'Off') + '</b></span></div>' +
      '<div class="ag-vol">' + ico("music") + '<input type="range" id="ag-mus" min="0" max="100" step="5" value="' + S.music + '" aria-label="Music volume">' + ico("music-2") + '</div></div>' +

      '<div class="as-card"><div class="as-card-hd"><span>🎵 Music &amp; Spatial Audio</span><button type="button" class="as-sb-btn" data-as="stereotest">🌌 3D Test</button></div>' +
      '<div class="ag-seg">' + seg("stereo", "mono", "Mono") + seg("stereo", "normal", "Balanced") + seg("stereo", "wide", "Wide") + seg("stereo", "atmos", "🌌 Atmos") + '</div>' +
      '<div data-g="ludo">' + lbl('🎲 Ludo music (swipe →)', "as-val-trackL") + '<div class="ag-seg as-strip">' + SND.tracksLudo.map(function (m0) { return seg("trackL", m0[0], m0[1]); }).join("") + '</div><div id="as-auto-L" class="as-auto-bar ag-off"><span class="as-auto-tx"></span><button type="button" class="as-sb-btn" data-as="autonext">↻ Next</button></div></div>' +
      '<div data-g="snakes" class="ag-off">' + lbl('🐍 S&amp;L music (swipe →)', "as-val-trackS") + '<div class="ag-seg as-strip">' + SND.tracksSnakes.map(function (m0) { return seg("trackS", m0[0], m0[1]); }).join("") + '</div><div id="as-auto-S" class="as-auto-bar ag-off"><span class="as-auto-tx"></span><button type="button" class="as-sb-btn" data-as="autonext">↻ Next</button></div></div></div>' +

      '<div class="as-card"><div class="as-card-hd"><span>🎚️ SFX, Voice &amp; Gameplay</span></div>' +
      '<div data-g="ludo"><div class="ag-lbl as-lbl-row"><span>🎲 Ludo sound pack</span><span style="display:inline-flex;align-items:center;gap:5px"><button type="button" class="as-cur-val" id="as-val-sfxL" data-as="locate" data-k="sfxL" title="Jump to active sound pack"></button><button type="button" class="as-sb-btn" data-as="sfxpreview" data-k="ludo">▶ 2s</button></span></div><div class="ag-seg as-strip">' + seg("sfxL", "auto", "Preset ★") + SND.sfxLudo.map(function (sf) { return seg("sfxL", sf[0], sf[1]); }).join("") + '</div></div>' +
      '<div data-g="snakes" class="ag-off"><div class="ag-lbl as-lbl-row"><span>🐍 S&amp;L sound pack</span><span style="display:inline-flex;align-items:center;gap:5px"><button type="button" class="as-cur-val" id="as-val-sfxS" data-as="locate" data-k="sfxS" title="Jump to active sound pack"></button><button type="button" class="as-sb-btn" data-as="sfxpreview" data-k="snakes">▶ 2s</button></span></div><div class="ag-seg as-strip">' + seg("sfxS", "auto", "Preset ★") + SND.sfxSnakes.map(function (sf) { return seg("sfxS", sf[0], sf[1]); }).join("") + '</div>' +
      '<div class="ag-lbl">🪜 Ladder climb sound</div><div class="ag-seg as-strip">' + SND.ladder.map(function (x) { return seg("ladderSfx", x[0], x[1]); }).join("") + '</div>' +
      '<div class="ag-lbl">🐍 Snake bite sound</div><div class="ag-seg as-strip">' + SND.snake.map(function (x) { return seg("snakeSfx", x[0], x[1]); }).join("") + '</div></div>' +
      '<div class="ag-lbl as-lbl-row"><span>🎺 Board stingers &amp; voice</span><span style="display:inline-flex;align-items:center;gap:5px"><button type="button" class="as-cur-val" id="as-val-voice" data-as="locate" data-k="voice" title="Jump to active voice pack"></button><button type="button" class="as-sb-btn" data-as="voicepreview">▶ Test</button></span></div><div class="ag-seg as-strip">' + (SND.voices || []).map(function (v) { return seg("voice", v[0], v[1]); }).join("") + '</div>' +
      '<div id="as-auto-V" class="as-auto-bar ag-off"><span class="as-auto-tx"></span><button type="button" class="as-sb-btn" data-as="voicepreview">▶ Hear</button></div>' +
      '<div class="ag-lbl">🗣️ Spoken TTS voice <span style="opacity:.65;text-transform:none;letter-spacing:0">(optional)</span></div><div class="ag-seg">' + seg("voiceTts", "false", "Off · Stingers Only") + seg("voiceTts", "true", "On · TTS + Stingers") + '</div>' +
      '<div class="ag-lbl">⏱️ Turn clock (auto-roll timer)</div><div class="ag-seg">' + seg("turnSec", "10", "⚡ 10s") + seg("turnSec", "18", "18s") + seg("turnSec", "30", "30s") + seg("turnSec", "0", "Off") + '</div>' +
      '<div class="ag-lbl">🎴 Power card tray</div><div class="ag-seg as-wrap">' + seg("cardTray", "drawer", "🎴 Drawer") + seg("cardTray", "focus", "🎯 Active") + seg("cardTray", "fan", "🃏 Fan") + seg("cardTray", "grid", "⊞ 2-Row") + seg("cardTray", "owned", "✨ Owned") + seg("cardTray", "row", "📏 Row") + '</div>' +
      '<div class="ag-lbl">🔍 Power card size</div><div class="ag-seg">' + seg("cardSize", "normal", "Normal") + seg("cardSize", "large", "🔍 Large") + '</div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Haptic buzz</div><div class="ag-seg">' + seg("haptic", "true", "On") + seg("haptic", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Move hints</div><div class="ag-seg">' + seg("hints", "true", "On") + seg("hints", "false", "Off") + '</div></div></div></div>' +

      '<div class="as-fold" data-fold="ctrladv"><button type="button" class="as-fold-h" data-as="fold" data-k="ctrladv"><span>⚙️ Advanced Audio &amp; Device Tweaks</span><span class="as-fold-pill">Edit ▾</span></button>' +
      '<div class="as-fold-b"><div class="ag-lbl" style="margin-top:8px">Haptic strength</div><div class="ag-seg">' + seg("hpow", "soft", "Soft") + seg("hpow", "normal", "Normal") + seg("hpow", "strong", "Strong") + '</div>' +
      '<div data-g="snakes" class="ag-off"><div class="ag-lbl">Dice position</div><div class="ag-seg">' + seg("dpos", "left", "Left") + seg("dpos", "center", "Centre") + seg("dpos", "right", "Right") + seg("dpos", "split", "Corners") + '</div>' +
      '<div class="ag-lbl">🐍 Snake bite style</div><div class="ag-seg as-wrap">' + seg("biteStyle", "classic", "Classic") + seg("biteStyle", "dramatic", "Dramatic") + seg("biteStyle", "cartoon", "Cartoon") + seg("biteStyle", "horror", "Horror") + seg("biteStyle", "quick", "Quick") + seg("biteStyle", "venom", "☣️ Venom") + seg("biteStyle", "inferno", "🔥 Inferno") + seg("biteStyle", "electric", "⚡ Electric") + seg("biteStyle", "frost", "❄️ Frost") + '</div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Monster snakes</div><div class="ag-seg">' + seg("monsterSnakes", "true", "On") + seg("monsterSnakes", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Snake species</div><div class="ag-seg">' + seg("wildSnakes", "true", "On") + seg("wildSnakes", "false", "Off") + '</div></div></div></div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Audio Dynamics</div><div class="ag-seg">' + seg("audioDyn", "true", "On") + seg("audioDyn", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Crowd Audio</div><div class="ag-seg">' + seg("crowdAudio", "true", "On") + seg("crowdAudio", "false", "Off") + '</div></div></div>' +
      '<div data-g="ludo"><div class="ag-lbl">Auto-Rotate Yard</div><div class="ag-seg">' + seg("autoRotate", "true", "On") + seg("autoRotate", "false", "Off") + '</div></div>' +
      '<div class="ag-two"><div><div class="ag-lbl">Screen Wake Lock</div><div class="ag-seg">' + seg("wakeLock", "true", "On") + seg("wakeLock", "false", "Off") + '</div></div>' +
      '<div><div class="ag-lbl">Back-Swipe Guard</div><div class="ag-seg">' + seg("backGuard", "true", "On") + seg("backGuard", "false", "Off") + '</div></div></div></div></div>' +
      '<div style="display:flex;justify-content:center;flex-wrap:wrap;gap:7px;margin-top:.85rem"><button type="button" class="as-ft-btn gold" data-as="lb">' + ico("trophy") + 'Leaderboard</button>' +
      '<button type="button" class="as-ft-btn" data-as="history">' + ico("history") + 'History</button>' +
      '<button type="button" class="ag-reset" style="margin:0" data-as="reset">' + ico("rotate-ccw") + '<span class="as-rst-tx">Reset Studio</span></button></div>' +
      '<div style="text-align:center;font-size:10px;font-weight:800;opacity:.55;margin-top:8px;letter-spacing:.06em">Arena Build v5.12.14 · SW v378</div></div>';

    h += '</div></div></div>';
    return h;
  }

  var ANIM_MODES = {
    full:     { uiAnim: true,  cinematicFx: true,  boardShake: true,  eco: false, cam: "off",     callouts: "full" },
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
    if (api.getActiveVoiceInfo) {
      var vBox = cz.querySelector("#as-auto-V");
      if (vBox) {
        var vInfo = api.getActiveVoiceInfo();
        vBox.classList.toggle("ag-off", !vInfo.isAuto);
        if (vInfo.isAuto) {
          var vTx = vBox.querySelector(".as-auto-tx");
          if (vTx) vTx.innerHTML = 'Auto ★ → <b>' + esc(vInfo.label) + '</b><small>· ' + esc(vInfo.reason) + ' stingers</small>';
        }
      }
    }
    var isSLtab = api.getTab() === "snakes";
    if (isSLtab && sum) sum.textContent += " · " + nameOf(SNAKE_SKINS, S.snake);
    cz.querySelectorAll("[data-g]").forEach(function (el) { el.classList.toggle("ag-off", (el.getAttribute("data-g") === "snakes") !== isSLtab); });
    var tm = cz.querySelector("[data-p='snake'][data-k='team'] .as-pal-d");
    if (tm) tm.innerHTML = pal.slice(0, 4).map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("");

    cz.querySelectorAll("[data-as='cztab']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === S.czTab); });
    cz.querySelectorAll(".as-pane").forEach(function (el) { el.classList.toggle("ag-off", el.getAttribute("data-asp") !== S.czTab); });
    var pgPill = cz.querySelector("#as-pg-pill");
    if (pgPill) {
      pgPill.classList.toggle("on", !!S.perGameMode);
      pgPill.textContent = S.perGameMode ? (isSLtab ? "🎮 Snakes" : "🎮 Ludo") : "🔗 Shared";
      pgPill.title = S.perGameMode ? ("Saving separately for " + (isSLtab ? "Snakes & Ladders" : "Ludo") + " — tap for Shared") : "Applies to both games — tap for Per-Game profiles";
    }
    var setVal = function (id, txt) { var el0 = cz.querySelector("#" + id); if (el0) el0.textContent = txt || ""; };
    var apObj = ap ? PRESETS.find(function (x) { return x.id === ap; }) : null;
    setVal("as-val-preset", apObj ? apObj.name : "Custom");
    setVal("as-val-board", S.board === "auto" ? "Auto" : b.name);
    setVal("as-val-piece", nameOf(PIECES, S.piece));
    setVal("as-val-palette", (PALETTES[S.palette] && PALETTES[S.palette].name) || S.palette);
    setVal("as-val-avatar", nameOf(AVATARS, S.avatar) || "Letter");
    setVal("as-val-dice", nameOf(DICE_SKINS, S.dice));
    setVal("as-val-trail", nameOf(TRAILS, S.trail));
    setVal("as-val-center", nameOf(CENTERS, S.center));
    setVal("as-val-snake", nameOf(SNAKE_SKINS, S.snake));
    setVal("as-val-ladder", nameOf(LADDER_STYLES, S.ladder));
    setVal("as-val-trackL", nameOf(SND.tracks, S.trackL) || "Auto ★");
    setVal("as-val-trackS", nameOf(SND.tracks, S.trackS) || "Auto ★");
    setVal("as-val-sfxL", S.sfxL === "auto" ? "Preset ★" : (nameOf(SND.sfx, S.sfxL) || S.sfxL));
    setVal("as-val-sfxS", S.sfxS === "auto" ? "Preset ★" : (nameOf(SND.sfx, S.sfxS) || S.sfxS));
    setVal("as-val-voice", nameOf(SND.voices || [], S.voice) || S.voice);
    var mlWrap = cz.querySelector("#as-mylooks-wrap");
    if (mlWrap) {
      var mls = Array.isArray(S.myLooks) ? S.myLooks : [];
      var curSig = JSON.stringify(snapMyLookSet());
      var mlCards = mls.length ? ('<div class="as-ml-row">' + mls.map(function (lk) {
        var onM = JSON.stringify(lk.set) === curSig;
        return '<button type="button" class="as-pr' + (onM ? " on" : "") + '" data-as="applylook" data-k="' + esc(lk.id) + '" style="background:' + (lk.grad || "linear-gradient(135deg,#1e293b,#4f46e5)") + ';padding:8px 9px">' +
          '<span class="as-ml-del" role="button" tabindex="0" data-as="dellook" data-k="' + esc(lk.id) + '" title="Delete saved look" aria-label="Delete ' + esc(lk.name) + '">✕</span>' +
          '<span class="as-pr-e" style="font-size:14px">' + esc(lk.emoji || "🎨") + '</span><span class="as-pr-n" style="font-size:11.5px">' + esc(lk.name) + '</span><span class="as-pr-s">' + esc(lk.sub || "Custom mix") + '</span></button>';
      }).join("") + '</div>') : '<div class="as-ml-empty">Mix any board, piece, dice &amp; custom colors, then tap <b>+ Save Look</b> or share via code.</div>';
      var impBox = mlImpOpen ? ('<div class="as-imp-row"><input id="as-imp-in" class="as-imp-in" type="text" placeholder="Paste AS1-… theme code" aria-label="Theme code"><button type="button" class="as-ml-btn save" data-as="importgo">Apply</button></div>') : '';
      mlWrap.innerHTML = '<div class="as-ml-hd"><span>💾 My Looks (' + mls.length + '/4)</span><span class="as-ml-acts">' +
        '<button type="button" class="as-ml-btn save" data-as="savelook">+ Save Look</button>' +
        '<button type="button" class="as-ml-btn" data-as="sharecode" title="Copy shareable theme code">📤 Share</button>' +
        '<button type="button" class="as-ml-btn" data-as="importtog" title="Paste a shared theme code">📥 Import</button></span></div>' + mlCards + impBox;
    }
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
    var tag = cz.querySelector("#as-pv-tag"); if (tag) tag.textContent = (S.board === "auto" ? "Auto" : b.name) + (S.boardColors ? " (Custom)" : "") + " · " + nameOf(PIECES, S.piece) + " · " + nameOf(DICE_SKINS, S.dice);
    var dots = cz.querySelector("#as-pv-dots"); if (dots) dots.innerHTML = pal.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("");
    syncPvControls();

    ensureAvatarArt(S.avatar);
    if (S.open && S.czTab === "pieces") { ensureAllPiecePacks(); ensureAllAvatarPacks(); }
    var pvBox = cz.querySelector("#as-pv"), pvMin = isPvHiddenNow();
    if (pvBox) pvBox.classList.toggle("as-pv-min", pvMin);
    var pvTog = cz.querySelector("#as-pv-tog");
    if (pvTog) pvTog.textContent = pvMin ? "👁️ Preview" : "Hide";
    var undoB = cz.querySelector("#as-pv-undo");
    if (undoB) undoB.classList.toggle("ag-off", !asUndoStack.length);
    if (pvZoomEl) {
      var zu = pvZoomEl.querySelector("[data-zm='undo']");
      if (zu) zu.classList.toggle("ag-off", !asUndoStack.length);
    }
    filterPresets();
    var wNow = root.querySelector(".ag-wrap");
    var hiddenInGame = !!(wNow && wNow.classList.contains("ag-playing") && !wNow.classList.contains("ag-peek-cz"));
    if (S.open && !hiddenInGame && !pvMin && api.getTab() !== "quiz") startPreview(); else stopPreview();
    if (S.open && !hiddenInGame && S.czTab === "ctrl") centerActiveStrips();
  }
  function centerActiveStrips() {
    if (!root) return;
    setTimeout(function () {
      if (!root) return;
      root.querySelectorAll(".as-strip").forEach(function (strip) {
        if (!strip.offsetParent || strip.scrollWidth <= strip.clientWidth) return;
        var onBtn = strip.querySelector(".on");
        if (!onBtn) return;
        var tgt = onBtn.offsetLeft - (strip.clientWidth / 2) + (onBtn.offsetWidth / 2);
        strip.scrollLeft = Math.max(0, tgt);
      });
    }, 10);
  }
  function filterPresets() {
    if (!root) return;
    var qEl = root.querySelector("#as-pr-q"), qStr = qEl ? String(qEl.value || "").trim().toLowerCase() : "";
    var qClr = root.querySelector("#as-pr-qclr"); if (qClr) qClr.classList.toggle("ag-off", !qStr);
    var actCatEl = root.querySelector("[data-as='pcat'].on"), actCat = (actCatEl && actCatEl.getAttribute("data-k")) || "all";
    var cap = (!qStr && actCat === "all" && !prExpanded) ? 12 : 9999;
    var totalMatch = 0, shownN = 0;
    root.querySelectorAll(".as-presets .as-pr").forEach(function (el) {
      var txt = (el.textContent || "").toLowerCase() + " " + (el.getAttribute("data-cat") || "");
      var catOk = qStr ? true : (actCat === "all" || (actCat === "new" ? el.getAttribute("data-new") === "1" : el.getAttribute("data-cat") === actCat));
      var matches = !!(catOk && (!qStr || txt.indexOf(qStr) >= 0));
      if (matches) totalMatch++;
      var vis = matches && (totalMatch <= cap || el.classList.contains("on"));
      el.classList.toggle("ag-off", !vis);
      if (vis) shownN++;
    });
    var em = root.querySelector("#as-pr-empty"); if (em) em.classList.toggle("ag-off", totalMatch > 0);
    var moreB = root.querySelector("#as-pr-more");
    if (moreB) {
      var hiddenN = Math.max(0, totalMatch - shownN);
      var needMore = !qStr && actCat === "all" && (prExpanded ? PRESETS.length > 12 : hiddenN > 0);
      moreB.classList.toggle("ag-off", !needMore);
      if (needMore) moreB.textContent = prExpanded ? "Show fewer themes ▴" : ("Show all " + PRESETS.length + " themes (+" + hiddenN + " more) ▾");
    }
  }
  function filterBoards() {
    if (!root) return;
    var qEl = root.querySelector("#as-bd-q"), qStr = qEl ? String(qEl.value || "").trim().toLowerCase() : "";
    var qClr = root.querySelector("#as-bd-qclr"); if (qClr) qClr.classList.toggle("ag-off", !qStr);
    var actCatEl = root.querySelector("[data-as='bcat'].on"), k = (actCatEl && actCatEl.getAttribute("data-k")) || "all";
    var shown = 0;
    root.querySelectorAll(".as-boards button").forEach(function (el) {
      var isN = el.getAttribute("data-bnew") === "1", dk = el.getAttribute("data-bdark");
      var catOk = qStr ? true : (k === "all" || (k === "new" ? isN : (k === "dark" ? (dk === "1" || dk === "both") : (dk === "0" || dk === "both"))));
      var txt = (el.textContent || "").toLowerCase() + " " + (el.getAttribute("data-k") || "");
      var vis = !!(catOk && (!qStr || txt.indexOf(qStr) >= 0));
      el.classList.toggle("ag-off", !vis);
      if (vis) shown++;
    });
    var em = root.querySelector("#as-bd-empty"); if (em) em.classList.toggle("ag-off", shown > 0);
  }
  function filterPieces() {
    if (!root) return;
    var qEl = root.querySelector("#as-pc-q"), qStr = qEl ? String(qEl.value || "").trim().toLowerCase() : "";
    var qClr = root.querySelector("#as-pc-qclr"); if (qClr) qClr.classList.toggle("ag-off", !qStr);
    var actCatEl = root.querySelector("[data-as='pccat'].on"), k = (actCatEl && actCatEl.getAttribute("data-k")) || "all";
    var shown = 0;
    root.querySelectorAll(".as-pieces button").forEach(function (el) {
      var catOk = qStr ? true : (k === "all" || el.getAttribute("data-pccat") === k);
      var txt = (el.textContent || "").toLowerCase() + " " + (el.getAttribute("data-k") || "");
      var vis = !!(catOk && (!qStr || txt.indexOf(qStr) >= 0));
      el.classList.toggle("ag-off", !vis);
      if (vis) shown++;
    });
    var em = root.querySelector("#as-pc-empty"); if (em) em.classList.toggle("ag-off", shown > 0);
  }
  function filterAvatars() {
    if (!root) return;
    var qEl = root.querySelector("#as-av-q"), qStr = qEl ? String(qEl.value || "").trim().toLowerCase() : "";
    var qClr = root.querySelector("#as-av-qclr"); if (qClr) qClr.classList.toggle("ag-off", !qStr);
    var actCatEl = root.querySelector("[data-as='avcat'].on"), k = (actCatEl && actCatEl.getAttribute("data-k")) || "all";
    var shown = 0;
    root.querySelectorAll(".as-avb").forEach(function (el) {
      var cat = el.getAttribute("data-avcat") || "classic";
      var catOk = qStr ? true : (k === "all" || cat === k);
      var txt = (el.textContent || "").toLowerCase() + " " + (el.getAttribute("data-k") || "") + " " + cat;
      var vis = !!(catOk && (!qStr || txt.indexOf(qStr) >= 0));
      el.classList.toggle("ag-off", !vis);
      if (vis) shown++;
    });
    var em = root.querySelector("#as-av-empty"); if (em) em.classList.toggle("ag-off", shown > 0);
  }
  function filterDice() {
    if (!root) return;
    var qEl = root.querySelector("#as-di-q"), qStr = qEl ? String(qEl.value || "").trim().toLowerCase() : "";
    var qClr = root.querySelector("#as-di-qclr"); if (qClr) qClr.classList.toggle("ag-off", !qStr);
    var shown = 0;
    root.querySelectorAll(".as-dices [data-p='dice']").forEach(function (el) {
      var txt = (el.textContent || "").toLowerCase() + " " + (el.getAttribute("data-k") || "");
      var vis = !qStr || txt.indexOf(qStr) >= 0;
      el.classList.toggle("ag-off", !vis);
      if (vis) shown++;
    });
    var em = root.querySelector("#as-di-empty"); if (em) em.classList.toggle("ag-off", shown > 0);
  }

  function drawThumbs(forceAll) {
    if (!root) return;
    var w0 = root.querySelector(".ag-wrap");
    var inGame = !!(w0 && w0.classList.contains("ag-playing"));
    var studioVis = !!(S.open && (!inGame || (w0 && w0.classList.contains("ag-peek-cz"))) && api.getTab() !== "quiz");
    var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2), pal = getPalette();
    if (!inGame) {
      if (api.paintPiecePickers) api.paintPiecePickers(root);
      if (api.paintAvatarPickers) api.paintAvatarPickers(root);
    }
    if (!forceAll && !studioVis) return;
    if (forceAll || S.czTab === "pieces") {
      root.querySelectorAll(".as-thumb").forEach(function (cv, idx) {
        var s = 46, c = cv.getContext && cv.getContext("2d"); if (!c) return;
        var tw = Math.round(s * dpr);
        if (cv.width !== tw) { cv.width = tw; cv.height = tw; cv.style.width = s + "px"; cv.style.height = s + "px"; }
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, s, s);
        drawToken(c, s / 2, s / 2 + 1, 16, pal[idx % 4], cv.getAttribute("data-k"), S.style, 0);
      });
      root.querySelectorAll(".as-avthumb").forEach(function (cv) {
        var s = 38, c = cv.getContext && cv.getContext("2d"); if (!c) return;
        var tw = Math.round(s * dpr);
        if (cv.width !== tw) { cv.width = tw; cv.height = tw; cv.style.width = s + "px"; cv.style.height = s + "px"; }
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, s, s);
        var k = cv.getAttribute("data-k"), sp = ART.avatars && ART.avatars[k];
        if (sp) { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(sp, 1, 1, s - 2, s - 2); }
        else { c.fillStyle = "rgba(255,255,255,.75)"; c.font = "900 15px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(k.charAt(0).toUpperCase(), s / 2, s / 2); }
      });
    }
    if (forceAll || S.czTab === "fx") {
      root.querySelectorAll(".as-cthumb").forEach(function (cv) {
        var s = 38, c = cv.getContext && cv.getContext("2d"); if (!c) return;
        var tw = Math.round(s * dpr);
        if (cv.width !== tw) { cv.width = tw; cv.height = tw; cv.style.width = s + "px"; cv.style.height = s + "px"; }
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, s, s);
        drawCenter(c, s / 2, s / 2, s * 0.4, 0, cv.getAttribute("data-k"));
      });
    }
  }

  /* ---------- Upgraded Interactive Live Preview + Day/Night Lighting + Full-Board Zoom Modal ---------- */
  var slPvPhase = -1, pvRings = [], pvDie = { val: 5, t0: 0, dur: 640, rolling: false, hit: false };
  var pvLight = ""; /* "" = auto site theme, "day" = bright daylight, "night" = twilight night */
  var pvZoomEl = null, pvZoomRaf = 0, pvZoomT0 = 0, pvZoomLastHop = -1, pvZoomSlPhase = -1, pvZoomSparks = [], pvZoomRings = [];
  PV_TC.embers = ["#ef4444", "#fb923c", "#fde047"];
  PV_TC.magic = ["#e879f9", "#22d3ee", "#a78bfa", "#ffffff"];

  function pvIsDay() { return pvLight ? (pvLight === "day") : bright(); }
  function getPvBoard() {
    if (S.board === "auto" && pvLight) {
      var t0 = pvLight === "day" ? BOARDS.auto_light : BOARDS.auto_dark, o = { id: "auto_" + S.palette }, k;
      for (k in t0) o[k] = t0[k];
      o.name = "Auto"; o.modern = S.style === "modern";
      if (S.boardColors) {
        var bc = S.boardColors; o.customColors = bc;
        if (bc.base) { o.base = bc.base; o.base2 = api.shade(bc.base, isDarkHex(bc.base) ? 0.14 : -0.14); }
        if (bc.frame) o.frame = bc.frame;
        if (bc.cellA) { o.cellA = bc.cellA; o.track = bc.cellA; }
        if (bc.cellB) o.cellB = bc.cellB;
        if (bc.line) o.line = bc.line;
        var dkTile = isDarkHex(o.cellA || o.base);
        o.dark = dkTile; o.text = dkTile ? "#f8fafc" : "#0f172a"; o.id += "_bc_" + bcSig(bc);
      }
      return o;
    }
    return getBoard();
  }
  function paintPvBoardBg(c, x, y, w, h, rad) {
    paintBoardBg(c, x, y, w, h, rad, getPvBoard());
  }
  function paintPvLighting(c, w, h, rad) {
    if (!pvLight) return;
    c.save();
    rr(c, 0, 0, w, h, rad || 14); c.clip();
    if (pvLight === "day") {
      var dg = c.createRadialGradient(w * 0.22, h * 0.1, 4, w * 0.35, h * 0.25, Math.max(w, h) * 0.95);
      dg.addColorStop(0, "rgba(255,252,235,0.24)");
      dg.addColorStop(0.55, "rgba(255,250,235,0.09)");
      dg.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = dg; c.fillRect(0, 0, w, h);
    } else {
      var ng = c.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.18, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      ng.addColorStop(0, "rgba(6,10,28,0.06)");
      ng.addColorStop(0.65, "rgba(6,10,28,0.28)");
      ng.addColorStop(1, "rgba(2,6,23,0.52)");
      c.fillStyle = ng; c.fillRect(0, 0, w, h);
    }
    c.restore();
  }
  function syncPvControls() {
    var isD = pvIsDay(), lbl = isD ? "☀️ Day" : "🌙 Night";
    var btn = root && root.querySelector("#as-pv-lit");
    if (btn) {
      btn.textContent = lbl;
      btn.classList.toggle("day", isD);
      btn.classList.toggle("night", !isD);
    }
    if (pvZoomEl) {
      var zb = pvZoomEl.querySelector("[data-zm='light']");
      if (zb) { zb.textContent = lbl; zb.classList.toggle("day", isD); zb.classList.toggle("night", !isD); }
      var zt = pvZoomEl.querySelector("#as-zm-title"), b = getPvBoard();
      if (zt) zt.innerHTML = esc((S.board === "auto" ? "Auto" : b.name) + (S.boardColors ? " (Custom)" : "")) +
        '<span class="as-zm-sub">' + esc(nameOf(PIECES, S.piece) + " · " + nameOf(DICE_SKINS, S.dice) + " · " + nameOf(TRAILS, S.trail) + (api.getTab() === "snakes" ? (" · " + nameOf(SNAKE_SKINS, S.snake)) : (" · " + nameOf(CENTERS, S.center)))) + '</span>';
    }
  }
  function togglePvLight() {
    pvLight = pvIsDay() ? "night" : "day";
    syncPvControls();
    api.playSfx("click"); buzz(10);
    startPreview();
  }
  function triggerPvRoll() {
    var dt = S.diceThrow || "classic";
    var baseDur = dt === "flick" ? 420 : (dt === "high" ? 780 : (dt === "slam" ? 720 : 620));
    var nextV = 1 + Math.floor(Math.random() * 6);
    if (nextV === pvDie.val) nextV = (nextV % 6) + 1;
    pvDie = { val: nextV, t0: performance.now(), dur: baseDur / Math.max(1, S.speed * 0.85), rolling: true, hit: false, zHit: false };
    api.playSfx("dice");
    buzz("roll");
    startPreview();
  }

  function pvTrailCol(i, t, pal) {
    if (PV_TC[S.trail]) return PV_TC[S.trail][i % PV_TC[S.trail].length];
    if (S.trail === "fire") return i % 2 ? "#f97316" : "#fde047";
    if (S.trail === "rainbow") return "hsl(" + Math.round((t * 220 + i * 42) % 360) + ",95%,62%)";
    if (S.trail === "star") return i % 2 ? "#ffffff" : "#fde047";
    return pal[0];
  }
  function pushPvSparksTo(list, x, y, n, t, pal, forceCols) {
    if (S.trail === "none" && !forceCols) return;
    var cap = S.eco ? 22 : 54;
    for (var i = 0; i < (n || 6); i++) {
      if (list.length >= cap) list.shift();
      var ang = Math.random() * TAU, sp = 0.55 + Math.random() * 1.65;
      var sc = forceCols ? forceCols[i % forceCols.length] : pvTrailCol(i, t, pal);
      var k = S.trail;
      list.push({
        k: k, x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp + (k === "fire" || k === "embers" || k === "bubbles" || k === "hearts" ? -0.55 : (k === "leaves" || k === "snow" ? 0.35 : 0)),
        rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.28,
        life: 1, col: sc, r: 2.2 + Math.random() * 2.1
      });
    }
  }
  function pushPvRingTo(list, x, y, col, maxR) {
    if (list.length >= 10) list.shift();
    list.push({ x: x, y: y, col: col, max: maxR || 26, life: 1 });
  }
  function drawPvFxLayer(c, rings, sparks) {
    var i, rg, spk, a;
    for (i = rings.length - 1; i >= 0; i--) {
      rg = rings[i]; rg.life -= 0.045;
      if (rg.life <= 0) { rings.splice(i, 1); continue; }
      c.save(); c.globalAlpha = rg.life * 0.85; c.strokeStyle = rg.col; c.lineWidth = Math.max(1.2, 3 * rg.life);
      c.beginPath(); c.arc(rg.x, rg.y, rg.max * (1 - rg.life) + 4, 0, TAU); c.stroke(); c.restore();
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      spk = sparks[i];
      spk.x += spk.vx; spk.y += spk.vy; spk.rot += spk.vr; spk.life -= 0.04;
      if (spk.life <= 0) { sparks.splice(i, 1); continue; }
      a = Math.max(0, spk.life);
      c.save(); c.globalAlpha = a; c.translate(spk.x, spk.y);
      if (spk.k === "hearts") {
        var hr = spk.r * 1.15; c.fillStyle = spk.col;
        c.beginPath(); c.moveTo(0, hr * 0.6);
        c.bezierCurveTo(-hr, 0, -hr * 0.8, -hr, 0, -hr * 0.35);
        c.bezierCurveTo(hr * 0.8, -hr, hr, 0, 0, hr * 0.6); c.fill();
      } else if (spk.k === "bubbles") {
        c.strokeStyle = spk.col; c.fillStyle = "rgba(255,255,255,.22)"; c.lineWidth = 1.1;
        c.beginPath(); c.arc(0, 0, spk.r * 1.15, 0, TAU); c.fill(); c.stroke();
      } else if (spk.k === "leaves") {
        c.rotate(spk.rot); c.fillStyle = spk.col;
        c.beginPath(); c.ellipse(0, 0, spk.r * 1.35, spk.r * 0.62, 0, 0, TAU); c.fill();
      } else if (spk.k === "confetti") {
        c.rotate(spk.rot); c.fillStyle = spk.col;
        c.fillRect(-spk.r, -spk.r * 0.5, spk.r * 2, spk.r);
      } else if (spk.k === "star") {
        c.rotate(spk.rot); c.fillStyle = spk.col; c.beginPath();
        for (var j = 0; j < 8; j++) { var r0 = j % 2 ? spk.r * 0.45 : spk.r * 1.3; var a0 = j * Math.PI / 4; if (j) c.lineTo(Math.cos(a0) * r0, Math.sin(a0) * r0); else c.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0); }
        c.closePath(); c.fill();
      } else {
        c.fillStyle = spk.col; c.beginPath(); c.arc(0, 0, spk.r * a + 0.7, 0, TAU); c.fill();
      }
      c.restore();
    }
  }
  function drawPvTile(c, x, y, w, topC, botC, strokeC, rad) {
    c.save();
    c.shadowColor = "rgba(0,0,0,.26)"; c.shadowBlur = 3.5; c.shadowOffsetY = 1.6;
    rr(c, x, y, w, w, rad || 5);
    var g = c.createLinearGradient(x, y, x, y + w);
    g.addColorStop(0, topC); g.addColorStop(1, botC);
    c.fillStyle = g; c.fill();
    c.restore();
    c.save(); rr(c, x, y, w, w, rad || 5); c.clip();
    var hi = c.createLinearGradient(x, y, x, y + w * 0.45);
    hi.addColorStop(0, "rgba(255,255,255,.35)"); hi.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = hi; c.fillRect(x, y, w, w * 0.45);
    c.restore();
    rr(c, x, y, w, w, rad || 5);
    c.strokeStyle = strokeC; c.lineWidth = 1; c.stroke();
  }
  function drawPvStar(c, cx, cy, r, fill, stroke) {
    c.save(); c.translate(cx, cy); c.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rd = i % 2 ? r * 0.45 : r;
      if (i) c.lineTo(Math.cos(a) * rd, Math.sin(a) * rd); else c.moveTo(Math.cos(a) * rd, Math.sin(a) * rd);
    }
    c.closePath(); c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 0.9; c.stroke(); }
    c.restore();
  }

  /* ---- Compact Ludo Preview (Yard Pocket + Track + Safe Star + Home Lane + Live Center Emblem) ---- */
  function ludoPreview(c, w, h, t, now, b, pal) {
    var arenaW = w - 96;
    var cw = Math.max(24, Math.min(arenaW / 7.2, (h - 14) / 3.1));
    var ox = Math.max(10, (arenaW - cw * 6.8) / 2);
    var oy = (h - cw * 3) / 2;
    var isOcean = !b.customColors && (b.tex === "pirate" || b.tex === "reef");
    var tTop = isOcean ? "rgba(186,230,253,.36)" : (b.modern ? alpha(b.cellA, 0.94) : shade(b.track, 0.1));
    var tBot = isOcean ? "rgba(14,165,233,.24)" : (b.modern ? alpha(b.cellB, 0.94) : shade(b.track, -0.08));
    var tLn = isOcean ? "rgba(186,230,253,.58)" : alpha(b.line, 0.52);

    var yx = ox, yy = oy + cw * 0.5, ys = cw * 2;
    c.save();
    rr(c, yx, yy, ys, ys, cw * 0.28);
    var yg = c.createLinearGradient(yx, yy, yx + ys, yy + ys);
    yg.addColorStop(0, shade(pal[0], 0.22)); yg.addColorStop(1, shade(pal[0], -0.25));
    c.fillStyle = b.modern ? alpha(pal[0], 0.3) : yg; c.fill();
    c.strokeStyle = b.modern ? alpha(pal[0], 0.9) : "rgba(255,255,255,.58)"; c.lineWidth = 1.6; c.stroke();
    rr(c, yx + cw * 0.22, yy + cw * 0.22, ys - cw * 0.44, ys - cw * 0.44, cw * 0.22);
    c.fillStyle = b.dark ? "rgba(15,23,42,.66)" : "rgba(255,255,255,.88)"; c.fill();
    [[0.62, 0.62, 1], [1.38, 1.38, 2]].forEach(function (sp) {
      var sx = yx + sp[0] * cw, sy = yy + sp[1] * cw;
      c.fillStyle = alpha(pal[sp[2]], 0.22); c.strokeStyle = pal[sp[2]]; c.lineWidth = 1.2;
      c.beginPath(); c.arc(sx, sy, cw * 0.28, 0, TAU); c.fill(); c.stroke();
    });
    c.restore();

    var tx0 = ox + cw * 2.15, i, col, row;
    for (col = 0; col < 3; col++) {
      for (row = 0; row < 3; row++) {
        var cx0 = tx0 + col * cw + 1.5, cy0 = oy + row * cw + 1.5, tw = cw - 3;
        var isHomeLane = row === 1, isStart = row === 0 && col === 0, isSafe = row === 0 && col === 2;
        if (isHomeLane || isStart) {
          drawPvTile(c, cx0, cy0, tw, shade(pal[0], 0.22), shade(pal[0], -0.18), "rgba(255,255,255,.55)", 6);
          if (isHomeLane) {
            c.save(); c.fillStyle = "rgba(255,255,255,.8)";
            var ax = cx0 + tw / 2, ay = cy0 + tw / 2, as = cw * 0.16;
            c.beginPath(); c.moveTo(ax + as, ay); c.lineTo(ax - as * 0.6, ay - as * 0.8); c.lineTo(ax - as * 0.2, ay); c.lineTo(ax - as * 0.6, ay + as * 0.8); c.closePath(); c.fill();
            c.restore();
          }
        } else {
          drawPvTile(c, cx0, cy0, tw, tTop, tBot, tLn, 6);
        }
        if (isSafe || isStart) {
          var stPulse = S.uiAnim === false ? 0.5 : (0.5 + 0.5 * Math.sin(now / 360 + col));
          c.fillStyle = "rgba(253,224,71," + (0.12 + 0.18 * stPulse).toFixed(2) + ")";
          c.beginPath(); c.arc(cx0 + tw / 2, cy0 + tw / 2, cw * 0.36, 0, TAU); c.fill();
          drawPvStar(c, cx0 + tw / 2, cy0 + tw / 2, cw * 0.27, isStart ? "#ffffff" : "#fde047", isStart ? "rgba(0,0,0,.25)" : "#92400e");
        }
      }
    }

    var hx = tx0 + cw * 3.12, hy = oy + cw * 0.3, hs = cw * 2.4, hcx = hx + hs / 2, hcy = hy + hs / 2;
    c.save();
    rr(c, hx, hy, hs, hs, cw * 0.22); c.clip();
    var tris = [
      [[hx, hy], [hx, hy + hs], pal[0]],
      [[hx, hy], [hx + hs, hy], pal[1]],
      [[hx + hs, hy], [hx + hs, hy + hs], pal[2]],
      [[hx, hy + hs], [hx + hs, hy + hs], pal[3]]
    ];
    for (i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(hcx, hcy); c.lineTo(tris[i][0][0], tris[i][0][1]); c.lineTo(tris[i][1][0], tris[i][1][1]); c.closePath();
      c.fillStyle = b.modern ? alpha(tris[i][2], 0.72) : tris[i][2]; c.fill();
      c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.4; c.stroke();
    }
    c.restore();
    rr(c, hx, hy, hs, hs, cw * 0.22); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.6; c.stroke();
    drawCenter(c, hcx, hcy, hs * 0.34, S.uiAnim === false ? 0 : now);

    drawToken(c, yx + 0.62 * cw, yy + 0.56 * cw, cw * 0.34, pal[1], S.piece, S.style, 0);
    drawToken(c, yx + 1.38 * cw, yy + 1.32 * cw, cw * 0.34, pal[2], S.piece, S.style, 0);
    drawToken(c, tx0 + 1.5 * cw, oy + 2.44 * cw, cw * 0.38, pal[3], S.piece, S.style, 0);

    var pathPts = [
      [tx0 + 0.5 * cw, oy + 0.5 * cw],
      [tx0 + 1.5 * cw, oy + 0.5 * cw],
      [tx0 + 2.5 * cw, oy + 0.5 * cw],
      [tx0 + 0.5 * cw, oy + 1.5 * cw],
      [tx0 + 1.5 * cw, oy + 1.5 * cw],
      [tx0 + 2.5 * cw, oy + 1.5 * cw],
      [hcx - hs * 0.18, hcy]
    ];
    var totalSegs = pathPts.length - 1;
    var prog = (t * 1.05) % (totalSegs + 0.8), segI = Math.min(totalSegs - 1, Math.floor(prog)), frac = prog >= totalSegs ? 1 : (prog - segI);
    var pA = pathPts[segI], pB = pathPts[segI + 1];
    var dir = pB[0] >= pA[0] ? 1 : -1;
    var pm = api.pieceMotion(S.piece, frac, dir, segI, S.uiAnim === false);
    var hopX = pA[0] + (pB[0] - pA[0]) * pm.u + pm.jx * cw;
    var hopY = pA[1] + (pB[1] - pA[1]) * pm.u;
    var lift = prog >= totalSegs ? Math.abs(Math.sin((prog - totalSegs) * Math.PI * 2.5)) * cw * 0.25 : pm.arcV * cw * 0.45;
    if (segI !== pvLastHop) {
      pvLastHop = segI;
      var landP = pathPts[segI];
      if (segI === 2) pushPvRingTo(pvRings, landP[0], landP[1], "#fde047", cw * 0.72);
      else if (segI === totalSegs - 1) { pushPvRingTo(pvRings, hcx, hcy, "#fde047", cw * 1.1); pushPvSparksTo(pvSparks, hcx, hcy, 10, t, pal); }
      else pushPvSparksTo(pvSparks, landP[0], landP[1], 5, t, pal, pm.fx && pm.fx.cols);
    }
    if (S.trail !== "none" && prog < totalSegs && Math.random() < 0.5) {
      pushPvSparksTo(pvSparks, hopX, hopY - lift * 0.45, 1, t, pal, pm.fx && Math.random() < 0.45 ? pm.fx.cols : null);
    }
    if (S.hints && prog < totalSegs) {
      c.save(); c.strokeStyle = "#ffffff"; c.lineWidth = 1.6; c.setLineDash([4, 3]); c.lineDashOffset = -now / 70;
      c.fillStyle = alpha(pal[0], 0.26);
      c.beginPath(); c.arc(pB[0], pB[1], cw * 0.3, 0, TAU); c.fill(); c.stroke(); c.restore();
    }
    drawPvFxLayer(c, pvRings, pvSparks);
    var fadeOut = prog > totalSegs + 0.55 ? Math.max(0, 1 - (prog - (totalSegs + 0.55)) / 0.25) : 1;
    drawToken(c, hopX, hopY - cw * 0.08, cw * 0.44 * pm.sc, pal[0], S.piece, S.style, lift, { rot: pm.rot, sq: pm.sq, a: pm.a * fadeOut });
  }

  /* ---- Compact Snakes & Ladders Preview (2.5D Tiles, Painted Ladders & Snake Heads, WIN Crown) ---- */
  function slPreview(c, w, h, t, now, b, pal) {
    var arenaW = w - 96, cols = 6, rows = 3;
    var cw = Math.max(24, Math.min(arenaW / cols, (h - 14) / rows));
    var ox = Math.max(10, (arenaW - cw * cols) / 2), oy = (h - cw * rows) / 2;
    var i, j, k, u, r, LS = ladderNow(), SC = snakeColsNow();
    function cc(col, row) { return [ox + (col + 0.5) * cw, oy + (row + 0.5) * cw]; }
    var tTop = b.modern ? alpha(b.cellA, 0.94) : shade(b.track, 0.1);
    var tBot = b.modern ? alpha(b.cellB, 0.94) : shade(b.track, -0.09);

    c.textAlign = "left"; c.textBaseline = "top"; c.font = "800 " + Math.max(7, Math.round(cw * 0.25)) + "px sans-serif";
    for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
      var x = ox + i * cw + 1.5, y = oy + j * cw + 1.5, tw = cw - 3;
      var sqNum = j === 2 ? (i + 1) : (j === 1 ? (12 - i) : (13 + i));
      var isWin = j === 0 && i === cols - 1;
      if (isWin) {
        drawPvTile(c, x, y, tw, "#fef08a", "#f59e0b", "#b45309", 6);
        c.save(); c.fillStyle = "#78350f"; c.font = Math.round(cw * 0.42) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("👑", x + tw / 2, y + tw / 2 + 1); c.restore();
      } else {
        drawPvTile(c, x, y, tw, (i + j) % 2 ? tTop : tBot, (i + j) % 2 ? shade(tTop, -0.08) : shade(tBot, -0.08), alpha(b.line, 0.5), 6);
        c.fillStyle = alpha(b.text, 0.8); c.fillText(String(sqNum), x + 3, y + 2);
      }
    }

    var lf = cc(1, 2), lt = cc(2, 0);
    if (!api.drawLadderArt || !api.drawLadderArt(c, lf[0], lf[1], lt[0], lt[1], cw, LS.id)) {
      var dx = lt[0] - lf[0], dy = lt[1] - lf[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / len * cw * 0.17, ny = dx / len * cw * 0.17, rungs = Math.max(3, Math.round(len / (cw * 0.4)));
      c.save(); c.lineCap = "round";
      if (LS.glow) { c.shadowColor = LS.glow; c.shadowBlur = cw * 0.3; }
      c.strokeStyle = LS.rung; c.lineWidth = Math.max(2, cw * 0.07);
      for (r = 1; r < rungs; r++) { u = r / rungs; c.beginPath(); c.moveTo(lf[0] + dx * u + nx, lf[1] + dy * u + ny); c.lineTo(lf[0] + dx * u - nx, lf[1] + dy * u - ny); c.stroke(); }
      c.strokeStyle = LS.rail; c.lineWidth = Math.max(2.6, cw * 0.095);
      c.beginPath(); c.moveTo(lf[0] + nx, lf[1] + ny); c.lineTo(lt[0] + nx, lt[1] + ny); c.moveTo(lf[0] - nx, lf[1] - ny); c.lineTo(lt[0] - nx, lt[1] - ny); c.stroke();
      c.strokeStyle = LS.railHi; c.lineWidth = Math.max(1.1, cw * 0.036); c.stroke();
      c.restore();
    }

    var sh = cc(4, 0), stl = cc(3, 2), sdx = stl[0] - sh[0], sdy = stl[1] - sh[1], slen = Math.sqrt(sdx * sdx + sdy * sdy) || 1, snx = -sdy / slen, sny = sdx / slen, N = 18;
    function snPt(uu) {
      var wav = Math.sin(uu * Math.PI * 2.5 + (S.uiAnim === false ? 0 : t * 3)) * cw * 0.26 * Math.sin(uu * Math.PI);
      return [sh[0] + sdx * uu + snx * wav, sh[1] + sdy * uu + sny * wav];
    }
    var pts = [], col = SC[0], dark = shade(col, -0.5), mid = shade(col, -0.14), lite = shade(col, 0.34), tt, wd, a, b2;
    for (k = 0; k <= N; k++) pts.push(snPt(k / N));
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    for (k = N; k >= 1; k--) { tt = (k - 0.5) / N; wd = cw * (0.05 + 0.18 * Math.pow(1 - tt, 0.7)); a = pts[k - 1]; b2 = pts[k]; c.strokeStyle = dark; c.lineWidth = wd + cw * 0.05; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.stroke(); }
    for (k = N; k >= 1; k--) { tt = (k - 0.5) / N; wd = cw * (0.05 + 0.18 * Math.pow(1 - tt, 0.7)); a = pts[k - 1]; b2 = pts[k]; c.strokeStyle = (Math.floor(k / 3) % 2) ? mid : col; c.lineWidth = wd; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.stroke(); }
    for (k = N; k >= 1; k--) { tt = (k - 0.5) / N; wd = cw * (0.05 + 0.18 * Math.pow(1 - tt, 0.7)); a = pts[k - 1]; b2 = pts[k]; c.strokeStyle = lite; c.lineWidth = wd * 0.25; c.beginPath(); c.moveTo(a[0], a[1] - wd * 0.18); c.lineTo(b2[0], b2[1] - wd * 0.18); c.stroke(); }
    var hp = pts[0], hq = pts[2], hang = Math.atan2(hp[1] - hq[1], hp[0] - hq[0]);
    c.save(); c.translate(hp[0], hp[1]); c.rotate(hang);
    if (!api.drawSnakeHeadArt || !api.drawSnakeHeadArt(c, col, false, cw * 0.32, cw * 0.22, 0.15, true, 0.6, hang, now)) {
      c.fillStyle = mid; c.strokeStyle = dark; c.lineWidth = cw * 0.04;
      c.beginPath(); c.ellipse(cw * 0.05, 0, cw * 0.25, cw * 0.18, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "#fde047"; c.beginPath(); c.arc(cw * 0.1, -cw * 0.09, cw * 0.055, 0, TAU); c.arc(cw * 0.1, cw * 0.09, cw * 0.055, 0, TAU); c.fill();
      c.fillStyle = "#111827"; c.beginPath(); c.arc(cw * 0.12, -cw * 0.09, cw * 0.026, 0, TAU); c.arc(cw * 0.12, cw * 0.09, cw * 0.026, 0, TAU); c.fill();
    }
    c.restore(); c.restore();

    drawToken(c, cc(0, 0)[0], cc(0, 0)[1] - cw * 0.06, cw * 0.36, pal[1], S.piece, S.style, 0);
    drawToken(c, cc(5, 2)[0], cc(5, 2)[1] - cw * 0.06, cw * 0.36, pal[2], S.piece, S.style, 0);

    function mix(p1, p2, q) { return [p1[0] + (p2[0] - p1[0]) * q, p1[1] + (p2[1] - p1[1]) * q]; }
    var T = 5.4, tm = t % T, pos, lift = 0, sq = 0, rot = 0, pa = 1, psc = 1, phase, e, pm;
    var B0 = cc(0, 2), B1 = cc(1, 2), T2 = cc(2, 0), T3 = cc(3, 0), T4 = cc(4, 0);
    if (tm < 0.6) { u = tm / 0.6; pm = api.pieceMotion(S.piece, u, 1, 0, S.uiAnim === false); pos = mix(B0, B1, pm.u); pos[0] += pm.jx * cw; lift = pm.arcV * cw * 0.42; rot = pm.rot; sq = pm.sq; pa = pm.a; psc = pm.sc; phase = 0; }
    else if (tm < 0.9) { pos = B1; phase = 1; }
    else if (tm < 1.9) { u = tm - 0.9; e = u * u * (3 - 2 * u); pos = mix(B1, T2, e); lift = cw * 0.15 + Math.abs(Math.sin(u * Math.PI * 5)) * cw * 0.08; phase = 2; }
    else if (tm < 2.55) { u = (tm - 1.9) / 0.65; pm = api.pieceMotion(S.piece, u, 1, 1, S.uiAnim === false); pos = mix(T2, T3, pm.u); pos[0] += pm.jx * cw; lift = pm.arcV * cw * 0.42; rot = pm.rot; sq = pm.sq; pa = pm.a; psc = pm.sc; phase = 3; }
    else if (tm < 3.2) { u = (tm - 2.55) / 0.65; pm = api.pieceMotion(S.piece, u, 1, 2, S.uiAnim === false); pos = mix(T3, T4, pm.u); pos[0] += pm.jx * cw; lift = pm.arcV * cw * 0.42; rot = pm.rot; sq = pm.sq; pa = pm.a; psc = pm.sc; phase = 4; }
    else if (tm < 3.55) { pos = T4; sq = Math.sin((tm - 3.2) / 0.35 * Math.PI) * 0.16; phase = 5; }
    else if (tm < 4.75) { u = (tm - 3.55) / 1.2; e = u * u * (3 - 2 * u); pos = snPt(e); sq = 0.12 * Math.sin(u * Math.PI); rot = Math.sin(u * Math.PI * 4) * 0.3; phase = 6; }
    else { pos = snPt(1); phase = 7; }

    if (phase !== slPvPhase) {
      slPvPhase = phase;
      if (phase === 3) { pushPvRingTo(pvRings, T2[0], T2[1], "#fde047", cw * 0.9); pushPvSparksTo(pvSparks, T2[0], T2[1], 8, t, pal); }
      else if (phase === 5) { pushPvRingTo(pvRings, T4[0], T4[1], "#ef4444", cw * 0.9); pushPvSparksTo(pvSparks, T4[0], T4[1], 7, t, pal, ["#ef4444", "#fde047", "#ffffff"]); }
      else if (phase === 7) pushPvSparksTo(pvSparks, pos[0], pos[1], 6, t, pal);
    }
    if (S.trail !== "none" && (lift > 2 || phase === 6) && Math.random() < 0.48) pushPvSparksTo(pvSparks, pos[0], pos[1] - lift * 0.45, 1, t, pal);
    drawPvFxLayer(c, pvRings, pvSparks);
    drawToken(c, pos[0], pos[1] - cw * 0.08, cw * 0.43 * psc, pal[0], S.piece, S.style, lift, (rot || sq || pa < 1) ? { rot: rot, sq: sq, a: pa } : null);
  }

  /* ---- Reusable 2.5D Interactive Dice Cube Painter ---- */
  function drawPvDieCube(c, cx, cy, dsz, t, now, pal, onImpact) {
    var ds = DICE_SKINS[0], i;
    for (i = 0; i < DICE_SKINS.length; i++) if (DICE_SKINS[i][0] === S.dice) ds = DICE_SKINS[i];

    var jumpY = 0, rot = S.uiAnim === false ? 0 : Math.sin(t * 2.1) * 0.11, sc = 1, dispVal = pvDie.val;
    if (pvDie.rolling) {
      var u = Math.min(1, (now - pvDie.t0) / pvDie.dur);
      var dt = S.diceThrow || "classic";
      if (u < 1) {
        dispVal = 1 + (Math.floor(u * 9) % 6);
        if (dt === "high") {
          jumpY = Math.sin(u * Math.PI) * (dsz * 0.65) + Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u) * 6;
          rot = u * TAU * 2.2; sc = 1 + Math.sin(u * Math.PI) * 0.22;
        } else if (dt === "slam") {
          jumpY = u < 0.72 ? Math.sin((u / 0.72) * Math.PI) * (dsz * 0.55) : 0;
          rot = u < 0.72 ? (u / 0.72) * TAU * 1.6 : 0;
          sc = u >= 0.72 ? (1 + Math.sin(((u - 0.72) / 0.28) * Math.PI) * 0.18) : (1 + Math.sin((u / 0.72) * Math.PI) * 0.15);
          if (u >= 0.72 && onImpact) onImpact(true);
        } else if (dt === "flick") {
          jumpY = Math.sin(u * Math.PI) * (dsz * 0.28);
          rot = u * TAU * 2.5; sc = 1 + Math.sin(u * Math.PI) * 0.12;
        } else {
          jumpY = Math.sin(u * Math.PI) * (dsz * 0.4);
          rot = u * TAU * 1.4; sc = 1 + Math.sin(u * Math.PI) * 0.15;
        }
      } else {
        pvDie.rolling = false;
        if (onImpact) onImpact(false);
      }
    }

    c.save();
    var shW = Math.max(10, dsz * 0.46 - jumpY * 0.22);
    c.fillStyle = "rgba(0,0,0," + Math.max(0.14, 0.42 - jumpY * 0.008).toFixed(2) + ")";
    c.beginPath(); c.ellipse(cx + 2, cy + dsz * 0.5, shW, Math.max(4, dsz * 0.13), 0, 0, TAU); c.fill();
    c.restore();

    c.save();
    c.translate(cx, cy - jumpY); c.rotate(rot); c.scale(sc, sc);
    var spDie = S.diceArt && ART.diceCv && ART.diceCv[S.dice] && ART.diceCv[S.dice]._ok ? ART.diceCv[S.dice] : null;
    var rD = dsz * 0.23;
    rr(c, -dsz / 2 + 2.5, -dsz / 2 + 3.5, dsz, dsz, rD);
    c.fillStyle = shade(ds[3], -0.44); c.fill();

    if (spDie) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
      c.drawImage(spDie, -dsz / 2, -dsz / 2, dsz, dsz);
    } else {
      rr(c, -dsz / 2, -dsz / 2, dsz, dsz, rD);
      var dg;
      if (S.dice === "tricolour") {
        dg = c.createLinearGradient(0, -dsz / 2, 0, dsz / 2);
        dg.addColorStop(0, "#f97316"); dg.addColorStop(0.32, "#f97316"); dg.addColorStop(0.34, "#ffffff"); dg.addColorStop(0.66, "#ffffff"); dg.addColorStop(0.68, "#16a34a"); dg.addColorStop(1, "#16a34a");
      } else {
        dg = c.createLinearGradient(-dsz / 2, -dsz / 2, dsz / 2, dsz / 2);
        dg.addColorStop(0, ds[2]); dg.addColorStop(1, ds[3]);
      }
      c.fillStyle = dg;
      if (S.dice === "neon" || S.dice === "dragon" || S.dice === "firework") { c.shadowColor = ds[4]; c.shadowBlur = 9; }
      c.fill(); c.shadowBlur = 0;
      if (S.dice === "wood") {
        c.save(); rr(c, -dsz / 2, -dsz / 2, dsz, dsz, rD); c.clip();
        c.strokeStyle = "rgba(40,16,4,.34)"; c.lineWidth = 1.1;
        for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-dsz / 2, i * dsz * 0.17); c.quadraticCurveTo(0, i * dsz * 0.17 + 3, dsz / 2, i * dsz * 0.17 - 1); c.stroke(); }
        c.restore();
      }
      c.save(); rr(c, -dsz / 2, -dsz / 2, dsz, dsz, rD); c.clip();
      var gls = c.createLinearGradient(0, -dsz / 2, 0, 0);
      gls.addColorStop(0, "rgba(255,255,255,.38)"); gls.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = gls; c.fillRect(-dsz / 2, -dsz / 2, dsz, dsz * 0.45);
      c.restore();
      rr(c, -dsz / 2, -dsz / 2, dsz, dsz, rD);
      c.strokeStyle = S.dice === "ivory" ? pal[0] : ds[4]; c.lineWidth = Math.max(1.6, dsz * 0.048); c.stroke();
    }

    var pvDm = ds[5] || "pip", uP = dsz * 0.22;
    var PIP_POS = {
      1: [[0, 0]],
      2: [[-uP, -uP], [uP, uP]],
      3: [[-uP, -uP], [0, 0], [uP, uP]],
      4: [[-uP, -uP], [uP, -uP], [-uP, uP], [uP, uP]],
      5: [[-uP, -uP], [uP, -uP], [0, 0], [-uP, uP], [uP, uP]],
      6: [[-uP, -uP * 1.1], [uP, -uP * 1.1], [-uP, 0], [uP, 0], [-uP, uP * 1.1], [uP, uP * 1.1]]
    };
    var ptsD = PIP_POS[dispVal] || PIP_POS[5];
    if (pvDm === "num") {
      c.font = "900 " + Math.round(dsz * 0.56) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = Math.max(2, dsz * 0.07); c.lineJoin = "round";
      c.strokeStyle = S.dice === "tricolour" ? "#ffffff" : "rgba(0,0,0,.78)";
      c.strokeText(String(dispVal), 0, 1);
      c.fillStyle = ds[4]; c.fillText(String(dispVal), 0, 1);
    } else if (pvDm === "king" && dispVal === 6) {
      var ks = dsz * 0.3;
      c.fillStyle = "#fde047"; c.strokeStyle = "#78350f"; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-ks, ks * 0.7); c.lineTo(-ks * 1.15, -ks * 0.45); c.lineTo(-ks * 0.46, ks * 0.08); c.lineTo(0, -ks * 0.85); c.lineTo(ks * 0.46, ks * 0.08); c.lineTo(ks * 1.15, -ks * 0.45); c.lineTo(ks, ks * 0.7); c.closePath();
      c.fill(); c.stroke();
    } else if (pvDm === "heart") {
      var hr0 = dsz * 0.09; c.fillStyle = "#e11d48";
      for (i = 0; i < ptsD.length; i++) {
        var hx0 = ptsD[i][0], hy0 = ptsD[i][1];
        c.beginPath(); c.moveTo(hx0, hy0 + hr0);
        c.bezierCurveTo(hx0 - hr0 * 1.25, hy0 + hr0 * 0.12, hx0 - hr0 * 1.2, hy0 - hr0, hx0, hy0 - hr0 * 0.35);
        c.bezierCurveTo(hx0 + hr0 * 1.2, hy0 - hr0, hx0 + hr0 * 1.25, hy0 + hr0 * 0.12, hx0, hy0 + hr0);
        c.fill();
      }
    } else {
      c.fillStyle = S.dice === "ivory" ? pal[0] : ds[4];
      var pr0 = Math.max(2.4, dsz * 0.082);
      for (i = 0; i < ptsD.length; i++) {
        c.beginPath(); c.arc(ptsD[i][0], ptsD[i][1], pr0, 0, TAU); c.fill();
      }
    }
    c.restore();
  }

  function drawPvDieStage(c, w, h, t, now, b, pal) {
    var cx = w - 47, cy = h * 0.58, wellR = 33, dsz = 46;
    c.save();
    var wg = c.createRadialGradient(cx, cy, 4, cx, cy, wellR + 8);
    wg.addColorStop(0, alpha(pal[0], 0.34)); wg.addColorStop(0.65, alpha(b.accent, 0.14)); wg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = wg; c.beginPath(); c.arc(cx, cy, wellR + 8, 0, TAU); c.fill();
    rr(c, cx - wellR, cy - wellR, wellR * 2, wellR * 2, 15);
    c.fillStyle = "rgba(15,23,42,.38)"; c.fill();
    c.strokeStyle = alpha(b.accent, 0.58); c.lineWidth = 1.6; c.stroke();
    c.restore();

    drawPvDieCube(c, cx, cy, dsz, t, now, pal, function (isSlam) {
      if (pvDie.hit) return;
      pvDie.hit = true;
      pushPvRingTo(pvRings, cx, cy, isSlam ? "#fde047" : pal[0], isSlam ? 42 : 34);
      pushPvSparksTo(pvSparks, cx, cy, isSlam ? 10 : 6, t, pal, isSlam ? [pal[0], "#fde047", "#ffffff"] : null);
      if (isSlam) buzz(14);
    });

    /* Mini Avatar Medallion in top-right corner */
    var avSp = (S.avatar && S.avatar !== "auto" && ART.avatars) ? ART.avatars[S.avatar] : null;
    var avX = w - 20, avY = 19, avR = 13;
    c.save();
    c.fillStyle = "rgba(15,23,42,.74)"; c.strokeStyle = "#fde047"; c.lineWidth = 1.6;
    c.beginPath(); c.arc(avX, avY, avR, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(avX, avY, avR - 1.5, 0, TAU); c.clip();
    if (avSp) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
      c.drawImage(avSp, avX - avR + 1, avY - avR + 1, (avR - 1) * 2, (avR - 1) * 2);
    } else {
      c.fillStyle = "#fde047"; c.font = "900 12px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("P", avX, avY + 0.5);
    }
    c.restore();
  }

  /* ---- Full-Board Zoom Popup Modal (15x15 Ludo Board OR 10x10 Snakes & Ladders Board) ---- */
  var Z_TRACK = [
    [1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],
    [8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],
    [14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],
    [6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]
  ];
  var Z_HOMES = [
    [[1,7],[2,7],[3,7],[4,7],[5,7]],
    [[7,1],[7,2],[7,3],[7,4],[7,5]],
    [[13,7],[12,7],[11,7],[10,7],[9,7]],
    [[7,13],[7,12],[7,11],[7,10],[7,9]]
  ];
  var Z_YARDS = [[0,0],[9,0],[9,9],[0,9]];
  var Z_START = [0, 13, 26, 39], Z_SAFE = [0, 8, 13, 21, 26, 34, 39, 47];

  function drawFullLudoBoard(c, s, t, now, b, pal) {
    var pad = s * (api.hasScrollArt() ? 0.085 : 0.04), inner = s - pad * 2, cw = inner / 15, i, j;
    var isOcean = !b.customColors && (b.tex === "pirate" || b.tex === "reef");
    var tTop = isOcean ? "rgba(186,230,253,.34)" : (b.modern ? alpha(b.cellA, 0.94) : shade(b.track, 0.1));
    var tBot = isOcean ? "rgba(14,165,233,.22)" : (b.modern ? alpha(b.cellB, 0.94) : shade(b.track, -0.09));
    var tLn = isOcean ? "rgba(186,230,253,.55)" : alpha(b.line, 0.5);
    c.save(); c.translate(pad, pad);

    /* 4 Corner Yards */
    for (i = 0; i < 4; i++) {
      var sc = pal[i], yx = Z_YARDS[i][0] * cw, yy = Z_YARDS[i][1] * cw, yp = cw * 0.15;
      rr(c, yx + yp, yy + yp, cw * 6 - yp * 2, cw * 6 - yp * 2, cw * 0.45);
      var yg = c.createLinearGradient(yx, yy, yx + cw * 6, yy + cw * 6);
      yg.addColorStop(0, shade(sc, 0.25)); yg.addColorStop(1, shade(sc, -0.28));
      c.fillStyle = b.modern ? alpha(sc, 0.26) : yg; c.fill();
      c.strokeStyle = b.modern ? alpha(sc, 0.9) : "rgba(255,255,255,.55)"; c.lineWidth = 1.6; c.stroke();
      var ix = yx + cw * 0.85, iy = yy + cw * 0.85, iw = cw * 4.3;
      rr(c, ix, iy, iw, iw, cw * 0.65);
      c.fillStyle = b.dark ? alpha(b.base, 0.88) : "#ffffff"; c.fill();
      c.strokeStyle = alpha(sc, 0.55); c.lineWidth = 1.4; c.stroke();
      [[1.8, 1.8], [4.2, 1.8], [1.8, 4.2], [4.2, 4.2]].forEach(function (sp, si) {
        var sx = (Z_YARDS[i][0] + sp[0]) * cw, sy = (Z_YARDS[i][1] + sp[1]) * cw;
        c.fillStyle = alpha(sc, 0.22); c.strokeStyle = sc; c.lineWidth = 1.4;
        c.beginPath(); c.arc(sx, sy, cw * 0.46, 0, TAU); c.fill(); c.stroke();
        if (si > 0) drawToken(c, sx, sy - cw * 0.04, cw * 0.52, sc, S.piece, S.style, 0);
      });
    }

    /* 52 Outer Track Tiles */
    for (i = 0; i < 52; i++) {
      var stI = Z_START.indexOf(i);
      if (stI >= 0) drawPvTile(c, Z_TRACK[i][0] * cw + 1, Z_TRACK[i][1] * cw + 1, cw - 2, shade(pal[stI], 0.24), shade(pal[stI], -0.2), "rgba(255,255,255,.65)", cw * 0.16);
      else drawPvTile(c, Z_TRACK[i][0] * cw + 1, Z_TRACK[i][1] * cw + 1, cw - 2, tTop, tBot, tLn, cw * 0.16);
    }

    /* 4 Home Lanes */
    for (i = 0; i < 4; i++) {
      for (j = 0; j < 5; j++) {
        var hc = Z_HOMES[i][j];
        drawPvTile(c, hc[0] * cw + 1, hc[1] * cw + 1, cw - 2, shade(pal[i], 0.24), shade(pal[i], -0.18), "rgba(255,255,255,.55)", cw * 0.16);
      }
    }

    /* 8 Safe Stars */
    for (i = 0; i < Z_SAFE.length; i++) {
      var sq = Z_TRACK[Z_SAFE[i]], isSt = Z_START.indexOf(Z_SAFE[i]) >= 0;
      drawPvStar(c, (sq[0] + 0.5) * cw, (sq[1] + 0.5) * cw, cw * 0.32, isSt ? "#ffffff" : "#fde047", isSt ? "rgba(0,0,0,.25)" : "#92400e");
    }

    /* Center Finish Triangles + Live Emblem */
    var ctr = 7.5 * cw;
    var fTris = [
      [[6 * cw, 6 * cw], [6 * cw, 9 * cw], pal[0]],
      [[6 * cw, 6 * cw], [9 * cw, 6 * cw], pal[1]],
      [[9 * cw, 6 * cw], [9 * cw, 9 * cw], pal[2]],
      [[6 * cw, 9 * cw], [9 * cw, 9 * cw], pal[3]]
    ];
    for (i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(ctr, ctr); c.lineTo(fTris[i][0][0], fTris[i][0][1]); c.lineTo(fTris[i][1][0], fTris[i][1][1]); c.closePath();
      c.fillStyle = b.modern ? alpha(fTris[i][2], 0.72) : fTris[i][2]; c.fill();
      c.strokeStyle = "rgba(255,255,255,.88)"; c.lineWidth = 1.5; c.stroke();
    }
    drawCenter(c, ctr, ctr, cw * 0.88, S.uiAnim === false ? 0 : now);

    /* 4 Animated Racing Pieces */
    var stepF = (t * 1.65) % 52, stepI = Math.floor(stepF), frac = stepF - stepI;
    if (stepI !== pvZoomLastHop) {
      pvZoomLastHop = stepI;
      var lp0 = Z_TRACK[stepI % 52];
      pushPvSparksTo(pvZoomSparks, (lp0[0] + 0.5) * cw, (lp0[1] + 0.5) * cw, 4, t, pal);
      if (Z_SAFE.indexOf(stepI % 52) >= 0) pushPvRingTo(pvZoomRings, (lp0[0] + 0.5) * cw, (lp0[1] + 0.5) * cw, "#fde047", cw * 0.9);
    }
    drawPvFxLayer(c, pvZoomRings, pvZoomSparks);
    for (i = 0; i < 4; i++) {
      var idxA = (Z_START[i] + stepI) % 52, idxB = (idxA + 1) % 52;
      var pA = Z_TRACK[idxA], pB = Z_TRACK[idxB];
      var pm = api.pieceMotion(S.piece, frac, pB[0] >= pA[0] ? 1 : -1, stepI + i, S.uiAnim === false);
      var gx = (pA[0] + 0.5 + (pB[0] - pA[0]) * pm.u) * cw + pm.jx * cw;
      var gy = (pA[1] + 0.5 + (pB[1] - pA[1]) * pm.u) * cw;
      var lft = pm.arcV * cw * 0.55;
      if (i === 0 && S.trail !== "none" && Math.random() < 0.5) pushPvSparksTo(pvZoomSparks, gx, gy - lft * 0.4, 1, t, pal);
      drawToken(c, gx, gy - cw * 0.05, cw * 0.62 * pm.sc, pal[i], S.piece, S.style, lft, { rot: pm.rot, sq: pm.sq, a: pm.a });
    }
    c.restore();
  }

  function drawFullSlBoard(c, s, t, now, b, pal) {
    var pad = s * (api.hasScrollArt() ? 0.085 : 0.04), inner = s - pad * 2, cw = inner / 10, n, i, k, r, u;
    var LS = ladderNow(), SC = snakeColsNow();
    function cellPt(num) {
      var idx = Math.max(0, Math.min(99, num - 1)), row = Math.floor(idx / 10), col = idx % 10;
      if (row % 2 === 1) col = 9 - col;
      return [pad + (col + 0.5) * cw, pad + (9 - row + 0.5) * cw];
    }
    var tTop = b.modern ? alpha(b.cellA, 0.94) : shade(b.track, 0.1);
    var tBot = b.modern ? alpha(b.cellB, 0.94) : shade(b.track, -0.09);

    c.textAlign = "left"; c.textBaseline = "top"; c.font = "800 " + Math.max(7, Math.round(cw * 0.27)) + "px sans-serif";
    for (n = 1; n <= 100; n++) {
      var pt = cellPt(n), x = pt[0] - cw / 2 + 1, y = pt[1] - cw / 2 + 1, tw = cw - 2;
      var row0 = Math.floor((n - 1) / 10), alt = (row0 + ((n - 1) % 10)) % 2 === 0;
      if (n === 100) {
        drawPvTile(c, x, y, tw, "#fef08a", "#f59e0b", "#b45309", cw * 0.16);
        c.save(); c.font = Math.round(cw * 0.45) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("👑", pt[0], pt[1] + 1); c.restore();
      } else if (n === 1) {
        drawPvTile(c, x, y, tw, "#86efac", "#22c55e", "#15803d", cw * 0.16);
        c.fillStyle = "#14532d"; c.fillText("1", x + 2.5, y + 2);
      } else {
        drawPvTile(c, x, y, tw, alt ? tTop : tBot, alt ? shade(tTop, -0.08) : shade(tBot, -0.08), alpha(b.line, 0.42), cw * 0.16);
        c.fillStyle = alpha(b.text, 0.8); c.fillText(String(n), x + 2.5, y + 2);
      }
    }

    /* 4 Ladders */
    [[4, 25], [13, 46], [42, 63], [62, 81]].forEach(function (ld) {
      var lf = cellPt(ld[0]), lt = cellPt(ld[1]);
      if (!api.drawLadderArt || !api.drawLadderArt(c, lf[0], lf[1], lt[0], lt[1], cw, LS.id)) {
        var dx = lt[0] - lf[0], dy = lt[1] - lf[1], len = Math.hypot(dx, dy) || 1;
        var nx = -dy / len * cw * 0.18, ny = dx / len * cw * 0.18, rungs = Math.max(3, Math.round(len / (cw * 0.42)));
        c.save(); c.lineCap = "round";
        c.strokeStyle = LS.rung; c.lineWidth = Math.max(1.8, cw * 0.07);
        for (r = 1; r < rungs; r++) { u = r / rungs; c.beginPath(); c.moveTo(lf[0] + dx * u + nx, lf[1] + dy * u + ny); c.lineTo(lf[0] + dx * u - nx, lf[1] + dy * u - ny); c.stroke(); }
        c.strokeStyle = LS.rail; c.lineWidth = Math.max(2.4, cw * 0.095);
        c.beginPath(); c.moveTo(lf[0] + nx, lf[1] + ny); c.lineTo(lt[0] + nx, lt[1] + ny); c.moveTo(lf[0] - nx, lf[1] - ny); c.lineTo(lt[0] - nx, lt[1] - ny); c.stroke();
        c.strokeStyle = LS.railHi; c.lineWidth = Math.max(1, cw * 0.036); c.stroke();
        c.restore();
      }
    });

    /* 4 Wiggling Snakes */
    var snDefs = [[38, 17], [56, 33], [79, 58], [98, 64]];
    snDefs.forEach(function (sn, si) {
      var sh = cellPt(sn[0]), stl = cellPt(sn[1]), sdx = stl[0] - sh[0], sdy = stl[1] - sh[1], slen = Math.hypot(sdx, sdy) || 1;
      var snx = -sdy / slen, sny = sdx / slen, N = 18, pts = [], col = SC[si % SC.length], dark = shade(col, -0.5), mid = shade(col, -0.14), lite = shade(col, 0.34);
      for (k = 0; k <= N; k++) {
        var uu = k / N, wav = Math.sin(uu * Math.PI * 3 + (S.uiAnim === false ? 0 : t * 2.8) + si) * cw * 0.36 * Math.sin(uu * Math.PI) * (si % 2 ? -1 : 1);
        pts.push([sh[0] + sdx * uu + snx * wav, sh[1] + sdy * uu + sny * wav]);
      }
      c.save(); c.lineCap = "round"; c.lineJoin = "round";
      for (k = N; k >= 1; k--) { var tt = (k - 0.5) / N, wd = cw * (0.05 + 0.19 * Math.pow(1 - tt, 0.7)); c.strokeStyle = dark; c.lineWidth = wd + cw * 0.05; c.beginPath(); c.moveTo(pts[k - 1][0], pts[k - 1][1]); c.lineTo(pts[k][0], pts[k][1]); c.stroke(); }
      for (k = N; k >= 1; k--) { var tt2 = (k - 0.5) / N, wd2 = cw * (0.05 + 0.19 * Math.pow(1 - tt2, 0.7)); c.strokeStyle = (Math.floor(k / 3) % 2) ? mid : col; c.lineWidth = wd2; c.beginPath(); c.moveTo(pts[k - 1][0], pts[k - 1][1]); c.lineTo(pts[k][0], pts[k][1]); c.stroke(); }
      for (k = N; k >= 1; k--) { var tt3 = (k - 0.5) / N, wd3 = cw * (0.05 + 0.19 * Math.pow(1 - tt3, 0.7)); c.strokeStyle = lite; c.lineWidth = wd3 * 0.25; c.beginPath(); c.moveTo(pts[k - 1][0], pts[k - 1][1] - wd3 * 0.18); c.lineTo(pts[k][0], pts[k][1] - wd3 * 0.18); c.stroke(); }
      var hp = pts[0], hq = pts[2], hang = Math.atan2(hp[1] - hq[1], hp[0] - hq[0]);
      c.save(); c.translate(hp[0], hp[1]); c.rotate(hang);
      if (!api.drawSnakeHeadArt || !api.drawSnakeHeadArt(c, col, si === 3, cw * 0.34, cw * 0.23, 0.12, si === 3, 0.5, hang, now)) {
        c.fillStyle = mid; c.strokeStyle = dark; c.lineWidth = cw * 0.04;
        c.beginPath(); c.ellipse(cw * 0.05, 0, cw * 0.26, cw * 0.19, 0, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = "#fde047"; c.beginPath(); c.arc(cw * 0.1, -cw * 0.09, cw * 0.055, 0, TAU); c.arc(cw * 0.1, cw * 0.09, cw * 0.055, 0, TAU); c.fill();
        c.fillStyle = "#111827"; c.beginPath(); c.arc(cw * 0.12, -cw * 0.09, cw * 0.025, 0, TAU); c.arc(cw * 0.12, cw * 0.09, cw * 0.025, 0, TAU); c.fill();
      }
      c.restore(); c.restore();
    });

    /* Animated climber + 3 rivals */
    drawToken(c, cellPt(18)[0], cellPt(18)[1] - cw * 0.06, cw * 0.44, pal[1], S.piece, S.style, 0);
    drawToken(c, cellPt(51)[0], cellPt(51)[1] - cw * 0.06, cw * 0.44, pal[2], S.piece, S.style, 0);
    drawToken(c, cellPt(88)[0], cellPt(88)[1] - cw * 0.06, cw * 0.44, pal[3], S.piece, S.style, 0);

    var seq = [2, 3, 4, 25, 26, 27, 42, 63, 64];
    var prog = (t * 1.15) % (seq.length - 1), si0 = Math.floor(prog), fr0 = prog - si0;
    var pA = cellPt(seq[si0]), pB = cellPt(seq[si0 + 1]), isClimb = (seq[si0] === 4 || seq[si0] === 42);
    var pm = isClimb ? { u: fr0 * fr0 * (3 - 2 * fr0), arcV: 0.25 + Math.abs(Math.sin(fr0 * Math.PI * 5)) * 0.16, rot: 0, sq: 0, sc: 1.08, a: 1, jx: 0 } : api.pieceMotion(S.piece, fr0, pB[0] >= pA[0] ? 1 : -1, si0, S.uiAnim === false);
    var gx = pA[0] + (pB[0] - pA[0]) * pm.u + pm.jx * cw, gy = pA[1] + (pB[1] - pA[1]) * pm.u, lft = pm.arcV * cw * 0.5;
    if (si0 !== pvZoomSlPhase) {
      pvZoomSlPhase = si0;
      if (seq[si0] === 25 || seq[si0] === 63) { pushPvRingTo(pvZoomRings, pA[0], pA[1], "#fde047", cw * 1.1); pushPvSparksTo(pvZoomSparks, pA[0], pA[1], 8, t, pal); }
    }
    if (S.trail !== "none" && Math.random() < 0.48) pushPvSparksTo(pvZoomSparks, gx, gy - lft * 0.4, 1, t, pal);
    drawPvFxLayer(c, pvZoomRings, pvZoomSparks);
    drawToken(c, gx, gy - cw * 0.06, cw * 0.52 * pm.sc, pal[0], S.piece, S.style, lft, { rot: pm.rot, sq: pm.sq, a: pm.a });
  }

  function drawZoomLoop(now) {
    pvZoomRaf = 0;
    if (!pvZoomEl || !pvZoomEl.isConnected || document.hidden) return;
    var zcv = pvZoomEl.querySelector("#as-zm-cv"), dcv = pvZoomEl.querySelector("#as-zm-diecv");
    if (!zcv) return;
    var s = Math.floor(zcv.clientWidth);
    if (s < 40) { pvZoomRaf = window.requestAnimationFrame(drawZoomLoop); return; }
    var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
    if (zcv.width !== s * dpr || zcv.height !== s * dpr) { zcv.width = s * dpr; zcv.height = s * dpr; }
    var c = zcv.getContext("2d"); if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, s, s);

    var b = getPvBoard(), pal = getPalette(), t = (now - pvZoomT0) * 0.001 * S.speed;
    paintPvBoardBg(c, 0, 0, s, s, 16);
    if (!S.eco && S.uiAnim !== false && S.cinematicFx !== false && api.paintAmbient) {
      api.paintAmbient(c, s, now, false, s);
    }
    if (S.watermark && api.drawWatermark) {
      api.drawWatermark(c, s / 2, s / 2, s, !!b.dark);
    }
    if (api.getTab() === "snakes") drawFullSlBoard(c, s, t, now, b, pal);
    else drawFullLudoBoard(c, s, t, now, b, pal);
    paintPvLighting(c, s, s, 16);

    if (dcv) {
      var ds0 = 46;
      if (dcv.width !== ds0 * dpr) { dcv.width = ds0 * dpr; dcv.height = ds0 * dpr; }
      var dc = dcv.getContext("2d");
      if (dc) {
        dc.setTransform(dpr, 0, 0, dpr, 0, 0); dc.clearRect(0, 0, ds0, ds0);
        drawPvDieCube(dc, ds0 / 2, ds0 / 2 + 1, 31, t, now, pal, function (isSlam) {
          if (pvDie.zHit) return;
          pvDie.zHit = true;
          pushPvRingTo(pvZoomRings, s / 2, s / 2, isSlam ? "#fde047" : pal[0], s * 0.22);
          pushPvSparksTo(pvZoomSparks, s / 2, s / 2, isSlam ? 12 : 6, t, pal, isSlam ? [pal[0], "#fde047", "#ffffff"] : null);
        });
      }
    }
    pvZoomRaf = window.requestAnimationFrame(drawZoomLoop);
  }
  function closePvZoom() {
    if (pvZoomRaf) { window.cancelAnimationFrame(pvZoomRaf); pvZoomRaf = 0; }
    if (pvZoomEl && pvZoomEl.parentNode) pvZoomEl.parentNode.removeChild(pvZoomEl);
    pvZoomEl = null;
    var wC = root && root.querySelector(".ag-wrap");
    var hidInGame = !!(wC && wC.classList.contains("ag-playing") && !wC.classList.contains("ag-peek-cz"));
    if (S.open && !hidInGame && api.getTab() !== "quiz") startPreview();
  }
  function openPvZoom() {
    closePvZoom();
    var m = document.createElement("div");
    m.id = "as-pv-zoom";
    var isD = pvIsDay(), isSL = api.getTab() === "snakes";
    m.innerHTML = '<div class="as-zm-card" role="dialog" aria-modal="true" aria-label="Full Board Preview">' +
      '<div class="as-zm-hd"><div id="as-zm-title" class="as-zm-t"></div>' +
      '<button type="button" class="as-zm-undo' + (asUndoStack.length ? '' : ' ag-off') + '" data-zm="undo" title="Undo Mix">↺ Undo</button>' +
      '<button type="button" class="as-zm-x" data-zm="close" aria-label="Close">✕</button></div>' +
      '<div class="as-zm-stage" data-zm="roll" title="Tap board to test dice throw"><canvas id="as-zm-cv" class="as-zm-cv"></canvas></div>' +
      '<div class="as-zm-ft"><button type="button" class="as-zm-diebox" data-zm="roll" title="Roll preview dice"><canvas id="as-zm-diecv" class="as-zm-diecv"></canvas></button>' +
      '<div class="as-zm-btns">' +
      '<button type="button" class="as-zm-btn ' + (isD ? "day" : "night") + '" data-zm="light">' + (isD ? "☀️ Day" : "🌙 Night") + '</button>' +
      '<button type="button" class="as-zm-btn roll" data-zm="roll">🎲 Roll</button>' +
      '<button type="button" class="as-zm-btn mix" data-zm="mix">🔀 Mix</button></div></div></div>';
    m.addEventListener("click", function (ev) {
      if (ev.target === m) { closePvZoom(); api.playSfx("click"); return; }
      var bt = ev.target.closest && ev.target.closest("[data-zm]");
      if (!bt) return;
      var act = bt.getAttribute("data-zm");
      if (act === "close") { closePvZoom(); api.playSfx("click"); }
      else if (act === "light") { togglePvLight(); }
      else if (act === "roll") { triggerPvRoll(); }
      else if (act === "undo") { popStudioUndo(); }
      else if (act === "mix") {
        pushStudioUndo();
        var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
        S.style = pick(STYLES)[0]; S.board = pick(BOARD_IDS.slice(1)); S.piece = pick(PIECES)[0];
        S.palette = pick(PALETTE_IDS); S.dice = pick(DICE_SKINS)[0]; S.trail = pick(TRAILS.slice(0, TRAILS.length - 1))[0]; S.center = pick(CENTERS.filter(function (x) { return x[0] !== "none"; }))[0];
        S.snake = pick(SNAKE_SKINS)[0]; S.ladder = pick(LADDER_STYLES)[0]; S.boardColors = null;
        commit("all"); showStudioFeedback("🎲 Random mix applied!"); api.playSfx("home"); buzz(18);
      }
    });
    document.body.appendChild(m);
    pvZoomEl = m; pvZoomT0 = performance.now(); pvZoomSparks = []; pvZoomRings = []; pvZoomLastHop = -1; pvZoomSlPhase = -1;
    syncPvControls();
    api.playSfx("tab"); buzz(10);
    pvZoomRaf = window.requestAnimationFrame(drawZoomLoop);
  }

  /* ---------- Live Animated Studio Preview Loop ---------- */
  var pvInView = true, pvIdleT = 0, pvIo = null;
  function stopPreview() {
    if (pvRaf) { window.cancelAnimationFrame(pvRaf); pvRaf = 0; }
    if (pvIdleT) { clearTimeout(pvIdleT); pvIdleT = 0; }
  }
  function startPreview() {
    if (pvRaf || !root || pvZoomEl || isPvHiddenNow()) return;
    if (!pvInView) {
      var cvCheck = root.querySelector("#as-live-cv");
      var rcCheck = cvCheck && cvCheck.getBoundingClientRect();
      if (rcCheck && rcCheck.width > 20 && rcCheck.height > 20 && rcCheck.bottom > 0 && rcCheck.top < (window.innerHeight || 800)) {
        pvInView = true;
      } else {
        return;
      }
    }
    if (pvIdleT) { clearTimeout(pvIdleT); pvIdleT = 0; }
    pvT0 = performance.now();
    pvRaf = window.requestAnimationFrame(drawPreview);
  }
  function drawPreview(now) {
    pvRaf = 0;
    if (!root || !S.open || pvZoomEl || !pvInView || isPvHiddenNow() || document.hidden || api.getTab() === "quiz") return;
    var vq0 = document.getElementById("view-quiz");
    if (vq0 && vq0.classList.contains("hidden")) return;
    var w0 = root.querySelector(".ag-wrap");
    if (w0 && w0.classList.contains("ag-playing") && !w0.classList.contains("ag-peek-cz")) return;
    var cv = root.querySelector("#as-live-cv"); if (!cv) return;
    var pvr = cv.getBoundingClientRect();
    if (pvr.bottom < 0 || pvr.top > (window.innerHeight || 800)) {
      if (!pvIo) pvIdleT = setTimeout(function () { pvIdleT = 0; startPreview(); }, 280);
      return;
    }
    var w = Math.floor(cv.clientWidth), h = Math.floor(cv.clientHeight);
    if (w < 40 || h < 40) { pvRaf = window.requestAnimationFrame(drawPreview); return; }
    var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    var c = cv.getContext("2d"); if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);

    var b = getPvBoard(), pal = getPalette(), t = (now - pvT0) * 0.001 * S.speed;
    paintPvBoardBg(c, 0, 0, w, h, 16);
    if (!S.eco && S.uiAnim !== false && S.cinematicFx !== false && api.paintAmbient) {
      api.paintAmbient(c, w, now, true, h);
    }
    if (S.watermark && api.drawWatermark) {
      api.drawWatermark(c, (w - 86) / 2, h / 2, Math.min(w - 86, h) * 1.15, !!b.dark);
    }

    if (api.getTab() === "snakes") slPreview(c, w, h, t, now, b, pal);
    else ludoPreview(c, w, h, t, now, b, pal);

    drawPvDieStage(c, w, h, t, now, b, pal);
    paintPvLighting(c, w, h, 16);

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
    if (!document.documentElement.classList.contains("ag-game-on")) {
      try { root.scrollIntoView({ block: "start" }); } catch (e) { }
    }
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
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pvZoomEl && !(root && root.querySelector(".ag-wrap.ag-peek-cz")) && !document.getElementById("ag-card-drawer") && !document.getElementById("ag-rules-modal") && !document.getElementById("ag-hist-modal") && !document.getElementById("ag-lb-modal") && !document.getElementById("ag-badge-modal") && !document.getElementById("ag-qchat-drawer") && fsOn() && !fsApiEl()) exitFs(); });
  function fsWatchPlaying() {
    var w = root && root.querySelector(".ag-wrap");
    if (!w || w._asFs) return;
    w._asFs = true;
    try {
      new MutationObserver(function () { if (!w.classList.contains("ag-playing")) { if (fsOn()) exitFs(); if (pvZoomEl) closePvZoom(); } })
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
    var pvCvEl = cz.querySelector("#as-live-cv");
    if (pvCvEl) {
      pvCvEl.addEventListener("click", function () { triggerPvRoll(); });
      try {
        if (window.IntersectionObserver) {
          pvIo = new IntersectionObserver(function (entries) {
            var ent = entries && entries[0];
            if (!ent) return;
            var vis = !!ent.isIntersecting;
            /* Ignore collapsed drawer (0x0) reports when Studio is closed so cold-open never stalls */
            if (!vis && !S.open) return;
            pvInView = vis;
            if (vis && S.open && !pvZoomEl && api.getTab() !== "quiz") {
              var wI = root && root.querySelector(".ag-wrap");
              if (!(wI && wI.classList.contains("ag-playing") && !wI.classList.contains("ag-peek-cz"))) startPreview();
            } else if (!vis) {
              stopPreview();
            }
          }, { threshold: 0.02 });
          pvIo.observe(pvCvEl);
        }
      } catch (e) { pvIo = null; }
    }
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && pvZoomEl) { closePvZoom(); ev.preventDefault(); ev.stopImmediatePropagation(); }
    }, true);

    var bcDragRaf = 0, bcUndoArmed = false;
    root.addEventListener("input", function (e) {
      var t = e.target;
      if (!t) return;
      var bck = t.getAttribute && t.getAttribute("data-as-bc");
      if (bck) {
        if (!bcUndoArmed) { pushStudioUndo(); bcUndoArmed = true; }
        if (!S.boardColors) S.boardColors = {};
        S.boardColors[bck] = String(t.value || "").toLowerCase();
        if (!bcDragRaf) {
          bcDragRaf = window.requestAnimationFrame(function () {
            bcDragRaf = 0;
            applyRootAttrs();
            var bcs0 = root && root.querySelector("#as-bc-stat");
            if (bcs0) bcs0.textContent = "Custom colors active (auto-contrast on)";
            var tag0 = root && root.querySelector("#as-pv-tag");
            if (tag0) { var b0 = getBoard(); tag0.textContent = (S.board === "auto" ? "Auto" : b0.name) + " (Custom) · " + nameOf(PIECES, S.piece) + " · " + nameOf(DICE_SKINS, S.dice); }
            notifyGames("board");
          });
        }
        return;
      }
      if (t.id === "as-pr-q") { filterPresets(); return; }
      if (t.id === "as-bd-q") { filterBoards(); return; }
      if (t.id === "as-pc-q") { filterPieces(); return; }
      if (t.id === "as-av-q") { ensureAllAvatarPacks(); filterAvatars(); return; }
      if (t.id === "as-di-q") { filterDice(); return; }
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
    root.addEventListener("change", function (e) {
      var t = e.target; if (!t) return;
      if (t.getAttribute && t.getAttribute("data-as-bc")) { bcUndoArmed = false; commit("board"); return; }
      if (t.id === "ag-mus") { saveStudio(); if (S.music > 0) api.previewTrack(); }
    });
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
      } else if (a === "pvtog") {
        var wP = root.querySelector(".ag-wrap");
        if (wP && wP.classList.contains("ag-playing") && wP.classList.contains("ag-peek-cz")) pvMidShow = !pvMidShow;
        else pvSetupHide = !pvSetupHide;
        if (!isPvHiddenNow()) pvInView = true;
        syncStudio(); api.playSfx("tab"); buzz(8);
      } else if (a === "undo") {
        popStudioUndo();
      } else if (a === "togglegame") {
        S.perGameMode = !S.perGameMode;
        var commitG = "perGameMode";
        if (S.perGameMode) {
          var curTabG = api.getTab();
          if (S.perGame && S.perGame[curTabG]) { loadPerGame(curTabG); commitG = "perGameTab"; }
          else { snapPerGame(curTabG); }
        }
        commit(commitG); api.playSfx("click"); buzz(10);
        showStudioFeedback(S.perGameMode ? ("🎮 Saving for " + (api.getTab() === "snakes" ? "Snakes" : "Ludo") + " only") : "🔗 Shared across both games");
      } else if (a === "locate") {
        locateActiveControl(k);
      } else if (a === "savelook") {
        if (!Array.isArray(S.myLooks)) S.myLooks = [];
        var bL = getBoard(), palL = getPalette(), snapL = snapMyLookSet(), sigL = JSON.stringify(snapL);
        var dupI = S.myLooks.findIndex(function (x) { return JSON.stringify(x.set) === sigL; });
        if (dupI >= 0) {
          showStudioFeedback("✓ Already in My Looks");
          api.playSfx("tap"); return;
        }
        var lookObj = {
          id: "ml_" + Date.now().toString(36),
          name: (S.board === "auto" ? "Auto" : bL.name) + (S.boardColors ? " ★" : ""),
          sub: nameOf(PIECES, S.piece) + " · " + nameOf(DICE_SKINS, S.dice),
          emoji: S.boardColors ? "🎨" : "✨",
          grad: "linear-gradient(135deg," + bL.base + "," + (palL[0] || bL.accent) + "," + bL.base2 + ")",
          set: snapL
        };
        S.myLooks.unshift(lookObj);
        if (S.myLooks.length > 4) S.myLooks.length = 4;
        saveStudio(); syncStudio(); api.playSfx("home"); buzz(14);
        showStudioFeedback("💾 Saved to My Looks!");
      } else if (a === "applylook") {
        var mlsA = Array.isArray(S.myLooks) ? S.myLooks : [];
        var foundL = mlsA.find(function (x) { return x.id === k; });
        if (foundL && foundL.set) {
          pushStudioUndo();
          var ls0 = foundL.set, lk0;
          for (lk0 in ls0) S[lk0] = (lk0 === "boardColors" && ls0[lk0]) ? cleanBoardColors(ls0[lk0]) : ls0[lk0];
          if ("sfx" in ls0) { S.sfxL = "auto"; S.sfxS = "auto"; }
          commit("all"); api.playSfx("home"); buzz(14);
          showStudioFeedback("✨ Applied " + foundL.name);
        }
      } else if (a === "dellook") {
        e.stopPropagation();
        if (Array.isArray(S.myLooks)) S.myLooks = S.myLooks.filter(function (x) { return x.id !== k; });
        saveStudio(); syncStudio(); api.playSfx("click"); buzz(8);
        showStudioFeedback("🗑️ Look removed");
      } else if (a === "sharecode") {
        var codeS = encodeStudioCode();
        if (codeS) {
          copyStudioText(codeS).then(function (okC) {
            showStudioFeedback(okC ? "📋 Theme code copied!" : "Code ready");
          });
          api.playSfx("click"); buzz(10);
        }
      } else if (a === "importtog") {
        mlImpOpen = !mlImpOpen;
        syncStudio(); api.playSfx("tab");
        if (mlImpOpen) { var ii = root.querySelector("#as-imp-in"); if (ii) setTimeout(function () { try { ii.focus(); } catch (err) { } }, 20); }
      } else if (a === "importgo") {
        var impIn = root.querySelector("#as-imp-in");
        var okI = applyStudioCode(impIn ? impIn.value : "");
        if (okI) { mlImpOpen = false; syncStudio(); }
        else { api.playSfx("error"); showStudioFeedback("⚠️ Invalid theme code"); }
      } else if (a === "avqclr") {
        var avq0 = root.querySelector("#as-av-q"); if (avq0) avq0.value = "";
        root.querySelectorAll("[data-as='avcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === "all"); });
        filterAvatars(); api.playSfx("tab");
      } else if (a === "diqclr") {
        var diq0 = root.querySelector("#as-di-q"); if (diq0) diq0.value = "";
        filterDice(); api.playSfx("tab");
      } else if (a === "prmore") {
        prExpanded = !prExpanded;
        filterPresets(); api.playSfx("tab");
      } else if (a === "qclr") {
        var pq0 = root.querySelector("#as-pr-q"); if (pq0) pq0.value = "";
        root.querySelectorAll("[data-as='pcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === "all"); });
        filterPresets();
        api.playSfx("tab");
      } else if (a === "pcat") {
        var pq = root.querySelector("#as-pr-q"); if (pq) pq.value = "";
        root.querySelectorAll("[data-as='pcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === k); });
        filterPresets();
        api.playSfx("tab");
      } else if (a === "bdqclr") {
        var bq0 = root.querySelector("#as-bd-q"); if (bq0) bq0.value = "";
        root.querySelectorAll("[data-as='bcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === "all"); });
        filterBoards();
        api.playSfx("tab");
      } else if (a === "pcqclr") {
        var pcq0 = root.querySelector("#as-pc-q"); if (pcq0) pcq0.value = "";
        root.querySelectorAll("[data-as='pccat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === "all"); });
        filterPieces();
        api.playSfx("tab");
      } else if (a === "muspreview") {
        api.previewTrack(); buzz(10);
      } else if (a === "autonext") {
        if (api.nextAutoTrack) api.nextAutoTrack();
        syncStudio(); buzz(10);
      } else if (a === "bcat") {
        var bq = root.querySelector("#as-bd-q"); if (bq) bq.value = "";
        root.querySelectorAll("[data-as='bcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === k); });
        filterBoards();
        api.playSfx("tab");
      } else if (a === "pccat") {
        var pcq = root.querySelector("#as-pc-q"); if (pcq) pcq.value = "";
        root.querySelectorAll("[data-as='pccat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === k); });
        filterPieces();
        api.playSfx("tab");
      } else if (a === "fold") {
        var fd = b.closest && b.closest(".as-fold");
        if (fd) {
          var op = fd.classList.toggle("open");
          var pl = fd.querySelector(".as-fold-pill");
          if (pl) pl.textContent = op ? "Hide ▴" : "Edit ▾";
        }
        api.playSfx("tab");
      } else if (a === "avcat") {
        ensureAllAvatarPacks();
        var avq = root.querySelector("#as-av-q"); if (avq) avq.value = "";
        root.querySelectorAll("[data-as='avcat']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === k); });
        filterAvatars();
        api.playSfx("tab");
      } else if (a === "cztab") {
        S.czTab = k; saveStudio();
        if (k === "fx") ensureDiceArt();
        if (k === "pieces") { ensureAllPiecePacks(); ensureAllAvatarPacks(); }
        syncStudio(); drawThumbs(); api.playSfx("tab");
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
        if (S.watermark) pushStudioUndo();
        S.watermark = "";
        var wmi = root.querySelector("#as-wm-in"); if (wmi) wmi.value = "";
        commit("watermark"); showStudioFeedback("Watermark cleared"); api.playSfx("click"); buzz(10);
      } else if (a === "sfxpreview") {
        api.previewSoundboard(k || api.getTab()); buzz(12);
      } else if (a === "voicepreview") {
        if (api.previewVoice) api.previewVoice(S.voice); buzz(10);
      } else if (a === "stereotest") {
        api.previewStereoTest(); buzz(12);
      } else if (a === "preset") {
        for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === k) {
          pushStudioUndo();
          var st = PRESETS[i].set, pk; for (pk in st) S[pk] = st[pk];
          if ("sfx" in st) { S.sfxL = "auto"; S.sfxS = "auto"; }   /* a preset sound pack applies to both games again */
          S.boardColors = null;
          commit("all"); showStudioFeedback(PRESETS[i].emoji + " " + PRESETS[i].name); api.playSfx("home"); buzz(18); break;
        }
      } else if (a === "bcmood") {
        for (var mi = 0; mi < BOARD_MOODS.length; mi++) if (BOARD_MOODS[mi][0] === k) {
          pushStudioUndo();
          S.boardColors = cleanBoardColors(BOARD_MOODS[mi][2]);
          commit("board"); api.playSfx("click"); buzz(12); break;
        }
      } else if (a === "bcreset") {
        pushStudioUndo(); S.boardColors = null; commit("board"); api.playSfx("click"); buzz(10);
      } else if (a === "pvlight") {
        togglePvLight();
      } else if (a === "pvzoom") {
        openPvZoom();
      } else if (a === "pvroll") {
        triggerPvRoll();
      } else if (a === "rand") {
        pushStudioUndo();
        var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
        S.style = pick(STYLES)[0]; S.board = pick(BOARD_IDS.slice(1)); S.piece = pick(PIECES)[0];
        S.palette = pick(PALETTE_IDS); S.dice = pick(DICE_SKINS)[0]; S.trail = pick(TRAILS.slice(0, TRAILS.length - 1))[0]; S.center = pick(CENTERS.filter(function (x) { return x[0] !== "none"; }))[0];
        S.snake = pick(SNAKE_SKINS)[0]; S.ladder = pick(LADDER_STYLES)[0]; S.boardColors = null;
        commit("all"); showStudioFeedback("🎲 Random mix applied!"); api.playSfx("home"); buzz(18);
      } else if (a === "set") {
        var p = b.getAttribute("data-p"), v = k === "true" ? true : k === "false" ? false : ((p === "speed" || p === "turnSec") ? +k : k);
        if (UNDO_KEYS.indexOf(p) >= 0 && (S[p] !== v || (p === "board" && S.boardColors))) pushStudioUndo();
        S[p] = v; if (p === "board") S.boardColors = null;
        var commitKey = p;
        if (p === "perGameMode" && v) {
          var curTabP = api.getTab();
          if (S.perGame && S.perGame[curTabP]) { loadPerGame(curTabP); commitKey = "perGameTab"; }
          else { snapPerGame(curTabP); }
        }
        commit(commitKey); api.playSfx("click"); buzz(10);
        if (p === "trackL" || p === "trackS") api.previewTrack(true);
        else if (p === "ladderSfx" || p === "snakeSfx") setTimeout(function () { api.previewSfx(p); }, 140);
        else if (p === "sfxL" || p === "sfxS") setTimeout(function () { api.playSfx("home"); }, 140);
        else if (p === "stereo") setTimeout(function () { api.previewStereoTest(); }, 110);
        else if ((p === "voice" && v !== "off") || (p === "voiceTts" && v === true)) { if (api.previewVoice) setTimeout(function () { api.previewVoice(S.voice); }, 110); }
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
        var nowR = Date.now(), rTx = b.querySelector(".as-rst-tx");
        if (!b._arm || nowR - b._arm > 3000) {
          b._arm = nowR;
          b.classList.add("confirm");
          if (rTx) rTx.textContent = "Tap again to reset";
          api.playSfx("tap"); buzz(12);
          clearTimeout(b._armT);
          b._armT = setTimeout(function () {
            b._arm = 0; b.classList.remove("confirm");
            if (rTx) rTx.textContent = "Reset Studio";
          }, 3000);
          return;
        }
        clearTimeout(b._armT); b._arm = 0; b.classList.remove("confirm");
        if (rTx) rTx.textContent = "Reset Studio";
        pushStudioUndo();
        savedLook = null; prExpanded = false;
        var o = S.open, ct = S.czTab, keepLooks0 = Array.isArray(S.myLooks) ? S.myLooks.slice() : []; for (var dk in DEFAULTS) S[dk] = Array.isArray(DEFAULTS[dk]) ? DEFAULTS[dk].slice() : (DEFAULTS[dk] && typeof DEFAULTS[dk] === "object" ? Object.assign({}, DEFAULTS[dk]) : DEFAULTS[dk]); S.open = o; S.czTab = ct; S.myLooks = keepLooks0;
        ["#as-pr-q", "#as-bd-q", "#as-pc-q", "#as-av-q", "#as-di-q"].forEach(function (sid) { var elS = root.querySelector(sid); if (elS) elS.value = ""; });
        ["pcat", "bcat", "pccat", "avcat"].forEach(function (fk) {
          root.querySelectorAll("[data-as='" + fk + "']").forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-k") === "all"); });
        });
        filterPresets(); filterBoards(); filterPieces(); filterAvatars(); filterDice();
        commit("all"); showStudioFeedback("↺ Studio reset to defaults"); api.playSfx("home"); buzz(18);
      }
    });
    root.addEventListener("keydown", function (ev) {
      var da = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-as");
      if ((ev.key === "Enter" || ev.key === " ") && (da === "favpreset" || da === "dellook")) {
        ev.preventDefault(); ev.stopPropagation(); ev.target.click();
      } else if (ev.key === "Enter" && ev.target && ev.target.id === "as-imp-in") {
        ev.preventDefault();
        var okE = applyStudioCode(ev.target.value);
        if (okE) { mlImpOpen = false; syncStudio(); }
        else { api.playSfx("error"); showStudioFeedback("⚠️ Invalid theme code"); }
      }
    });

    origSubscribe(function (prefs, key) {
      if (key === "speed" && prefs && !(api.isShowcaseFast && api.isShowcaseFast()) && (prefs.speed === 1 || prefs.speed === 1.5 || prefs.speed === 2) && S.speed !== prefs.speed) {
        S.speed = prefs.speed; saveStudio(); applyRootAttrs(); syncStudio();
      } else if (key === "mute" && prefs && typeof prefs.mute === "boolean" && S.mute !== prefs.mute) {
        S.mute = prefs.mute; saveStudio(); syncStudio();
      } else if (key === "tab") {
        if (pvZoomEl) closePvZoom();
        if (loadPerGame(api.getTab())) {
          commit("perGameTab");
        } else {
          ensureBoardArt(S.board);
          applyRootAttrs(); syncStudio(); drawThumbs();
        }
      } else if (key === "theme") {
        ensureBoardArt(S.board);
        applyRootAttrs(); syncStudio(); drawThumbs();
      } else if (key === "turnSec" && prefs && [0, 10, 18, 30].indexOf(+prefs.turnSec) >= 0 && S.turnSec !== +prefs.turnSec) {
        S.turnSec = +prefs.turnSec; saveStudio(); syncStudio();
      } else if (key === "music") {
        syncStudio();
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && S.open && api.getTab() !== "quiz") startPreview();
      if (!document.hidden && pvZoomEl && !pvZoomRaf) pvZoomRaf = window.requestAnimationFrame(drawZoomLoop);
    });

    var moT = 0;
    try {
      new MutationObserver(function () {
        if (moT) return;
        moT = setTimeout(function () { moT = 0; injectMidGameBtn(); enhanceChorPoliceDom(); }, 90);
      }).observe(root, { childList: true, subtree: true });
    } catch (e) { }

    loadPerGame(api.getTab()); syncOuterPrefs("all"); bootArtAssets(); applyRootAttrs(); syncStudio(); drawThumbs(); injectMidGameBtn(); fsWatchPlaying();
  }

  window.ArenaStudio = { version: "5.12.8", fullscreen: toggleFs, exitFs: exitFs, toggle: toggleInGameStudio, closeZoom: closePvZoom, getBoard: getBoard, getPalette: getPalette, applyAttrs: applyRootAttrs };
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
    "html #quiz-arena-root .ag-cz-pad .as-tabs{position:sticky;top:0;z-index:6;margin:0 0 8px;background:#12092e;box-shadow:0 8px 12px -8px rgba(0,0,0,.55)}",
    "html.bright-mode #quiz-arena-root .ag-cz-pad .as-tabs{background:rgba(226,232,240,.96)!important;box-shadow:0 8px 12px -8px rgba(15,23,42,.22)}",
    "html.ag-game-on:not(.bright-mode) #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz{--ag-tx:#f8fafc;--ag-t2:#cbd5e1;--ag-bg:rgba(15,23,42,.78);--ag-bg2:rgba(30,41,59,.82);--ag-bd:rgba(148,163,184,.34);--ag-ac:#fbbf24;--ag-actx:#fde68a;--ag-on:rgba(251,191,36,.18);--ag-onb:rgba(251,191,36,.68);background:linear-gradient(180deg,#19103c,#0c0f2e)!important;color:#f5f3ff!important;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}",
    "html.ag-game-on:not(.bright-mode) #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz #ag-cz-h{position:sticky;top:0;z-index:8;background:linear-gradient(90deg,#3d1157,#10223f)!important;border-bottom:1.5px solid rgba(34,231,255,.35)}",
    "html.ag-game-on:not(.bright-mode) #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz .ag-cz-pad .as-tabs{top:var(--as-hdr-h,60px);z-index:7;background:#12092e!important}",
    "html.bright-mode.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz{background:linear-gradient(180deg,rgba(255,255,255,.95),rgba(241,245,249,.95))!important;color:#0f172a!important;backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%)}",
    "html.bright-mode.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz #ag-cz-h{position:sticky;top:0;z-index:8;background:linear-gradient(90deg,rgba(254,243,199,.96),rgba(224,242,254,.96))!important;border-bottom:1.5px solid #cbd5e1}",
    "html.bright-mode.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz .ag-cz-pad .as-tabs{top:var(--as-hdr-h,60px);z-index:7;background:rgba(226,232,240,.97)!important}",
    "html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz .ag-cz-in{overflow:visible;visibility:visible!important}",
    "@media (orientation:landscape) and (max-height:520px){html.ag-game-on #quiz-arena-root .ag-playing.ag-peek-cz .ag-cz{left:auto;right:8px;width:min(430px,62vw);max-height:88vh;max-height:88dvh}}",
    "@media (display-mode:standalone){html.ag-game-on #quiz-arena-root{height:100dvh!important;max-height:100dvh!important;min-height:100svh!important}}"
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

  /* in-game sheet: swipe down on header to dismiss smoothly */
  var swY0 = 0, swDy = 0, swT0 = 0, swActive = false, swBlockClickUntil = 0;
  document.addEventListener("touchstart", function (e) {
    var w = $(".ag-wrap"), cz = $("#ag-cz");
    if (!w || !cz || !w.classList.contains("ag-playing") || !w.classList.contains("ag-peek-cz")) return;
    if (!e.touches || e.touches.length !== 1) return;
    if (!(e.target && e.target.closest && e.target.closest("#ag-cz-h"))) return;
    swActive = true; swY0 = e.touches[0].clientY; swDy = 0; swT0 = Date.now();
    cz.style.transition = "none";
  }, { passive: true });
  document.addEventListener("touchmove", function (e) {
    if (!swActive || !e.touches || e.touches.length !== 1) return;
    var cz = $("#ag-cz"); if (!cz) return;
    swDy = Math.max(0, e.touches[0].clientY - swY0);
    if (swDy > 4) cz.style.transform = "translateY(" + Math.min(260, swDy) + "px)";
  }, { passive: true });
  function endSheetSwipe() {
    if (!swActive) return;
    swActive = false;
    var cz = $("#ag-cz");
    var dt = Math.max(1, Date.now() - swT0), quickFlick = swDy > 28 && (swDy / dt) > 0.35;
    if (swDy > 10) swBlockClickUntil = Date.now() + 360;
    if (cz) {
      cz.style.transition = "transform .2s ease";
      cz.style.transform = "";
      setTimeout(function () { if (cz) cz.style.transition = ""; }, 220);
    }
    if (swDy >= 56 || quickFlick) {
      try { window.ArenaStudio && window.ArenaStudio.toggle(); } catch (err) { }
    }
    swDy = 0;
  }
  document.addEventListener("touchend", endSheetSwipe, { passive: true });
  document.addEventListener("touchcancel", endSheetSwipe, { passive: true });
  document.addEventListener("click", function (e) {
    if (Date.now() < swBlockClickUntil && e.target && e.target.closest && e.target.closest("#ag-cz-h")) {
      e.preventDefault(); e.stopPropagation();
    }
  }, true);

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
