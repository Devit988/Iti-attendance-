/*! ITI CONNECT — Arena Games: Ludo (split out of arena_games.js v5.12.14 · Camera Polish + Sound & UI)
 *  Ludo Arena (registers itself as the "ludo" tab).
 *  Load AFTER ./arena_games.js (the core). Does not need the other game file.
 */
(function () {
  "use strict";
  var C = window.ArenaGamesCore;
  if (!C) { try { console.error("ArenaGamesCore missing: load arena_games.js before this file"); } catch (e) { } return; }
  var api = C.api;
  /* shared helpers from the core (P, root, pendingInvite are read live as C.P / C.root / C.pendingInvite) */
  var EXPIRE_MS = C.EXPIRE_MS, INVITE_BASE = C.INVITE_BASE, SHOWCASE_NAMES = C.SHOWCASE_NAMES, TAU = C.TAU;
  var alpha = C.alpha, armQuitBtn = C.armQuitBtn, extractRoomCode = C.extractRoomCode, showHintPill = C.showHintPill, autoModeNow = C.autoModeNow, autoNext = C.autoNext, autoPillHTML = C.autoPillHTML;
  var autoRotateOn = C.autoRotateOn, avatarLabelOf = C.avatarLabelOf, avatarPickerInnerHTML = C.avatarPickerInnerHTML, bracketHTML = C.bracketHTML;
  var bracketMatchLabel = C.bracketMatchLabel, bright = C.bright, calloutsModeNow = C.calloutsModeNow || function () { return "minimal"; }, camModeNow = C.camModeNow, cardCastDomFx = C.cardCastDomFx;
  var cardGainFx = C.cardGainFx, cinematicFxOn = C.cinematicFxOn, clearOnlineRoom = C.clearOnlineRoom, colorPickerHTML = C.colorPickerHTML;
  var copyText = C.copyText, cycleSpeed = C.cycleSpeed, drawCardCastList = C.drawCardCastList, drawPaintedPowerCard = C.drawPaintedPowerCard;
  var ecoNow = C.ecoNow, esc = C.esc, fbErr = C.fbErr, finMark = C.finMark;
  var finNext = C.finNext, finPanel = C.finPanel, finRank = C.finRank, finRecord = C.finRecord;
  var flash = C.flash, fsBtnHTML = C.fsBtnHTML, getPalette = C.getPalette, hex6 = C.hex6;
  var ico = C.ico, icons = C.icons, loadFb = C.loadFb, loadJsonLS = C.loadJsonLS;
  var loadSeatPieces = C.loadSeatPieces, lookEnd = C.lookEnd, ls = C.ls, lsSet = C.lsSet;
  var makeBracket = C.makeBracket, makeNudger = C.makeNudger, makeTurnTimer = C.makeTurnTimer, microShakeEl = C.microShakeEl;
  var mixUniqueAvatars = C.mixUniqueAvatars, mixUniquePieces = C.mixUniquePieces, nextBracketMatch = C.nextBracketMatch, onlineReactHTML = C.onlineReactHTML;
  var openQuickChatDrawer = C.openQuickChatDrawer, closeQuickChatDrawer = C.closeQuickChatDrawer, openCardDrawer = C.openCardDrawer, closeCardDrawer = C.closeCardDrawer, triggerHurryFx = C.triggerHurryFx;
  var normTurnSec = C.normTurnSec, turnClockMs = C.turnClockMs, turnClockTag = C.turnClockTag;
  var normRoomTitle = C.normRoomTitle, savedRoomTitle = C.savedRoomTitle, saveRoomTitle = C.saveRoomTitle;
  var getEquippedBadge = C.getEquippedBadge, badgeLabelOf = C.badgeLabelOf, badgePillHTML = C.badgePillHTML, showBadgeModal = C.showBadgeModal;
  var paintAvatarPickers = C.paintAvatarPickers, paintPiecePickers = C.paintPiecePickers, paintPodiumTokens = C.paintPodiumTokens, pauseOverlayHTML = C.pauseOverlayHTML;
  var panFromX = C.panFromX || function () { return 0; }, panFromXY = C.panFromXY || function (x, y, w) { return panFromX(x, w); };
  var pieceLabelOf = C.pieceLabelOf, piecePickerInnerHTML = C.piecePickerInnerHTML, playHopSfx = C.playHopSfx, playSfx = C.playSfx, playCrowd = C.playCrowd, playVoice = C.playVoice || function () { return false; }, drawWatermark = C.drawWatermark, diceThrowDur = C.diceThrowDur, makeSeedCode = C.makeSeedCode, normSeed = C.normSeed, makeMatchRng = C.makeMatchRng;
  var podiumHTML = C.podiumHTML, powerCardsOn = C.powerCardsOn, preloadPlayerAvatars = C.preloadPlayerAvatars, preloadPlayerPieces = C.preloadPlayerPieces;
  var pulseDiceWellEl = C.pulseDiceWellEl, q = C.q, qa = C.qa, quickToolsHTML = C.quickToolsHTML;
  var recordHistory = C.recordHistory, recordWeeklyLb = C.recordWeeklyLb, registerGame = C.registerGame, rejoinBannerHTML = C.rejoinBannerHTML;
  var resChampAvatarHTML = C.resChampAvatarHTML, resConfettiHTML = C.resConfettiHTML, rr = C.rr, saveJsonLS = C.saveJsonLS;
  var saveName = C.saveName, saveOnlineRoom = C.saveOnlineRoom, saveSeatPieces = C.saveSeatPieces, savedName = C.savedName;
  var scaleCam = C.scaleCam, seatPilotBtnHTML = C.seatPilotBtnHTML, setAgPaused = C.setAgPaused, setEndgameTension = C.setEndgameTension;
  var setPlaying = C.setPlaying, setPref = C.setPref, shade = C.shade, showHandoffBanner = C.showHandoffBanner;
  var showcaseSpeedOff = C.showcaseSpeedOff, showcaseSpeedOn = C.showcaseSpeedOn, syncAutoBtn = C.syncAutoBtn, syncQuickTools = C.syncQuickTools;
  var toggleInGameStudio = C.toggleInGameStudio, uiIco = C.uiIco, vibrate = C.vibrate;
  /* shared 3D dice kit lives in the core so both games can use it */
  var lxCss = C.dice.lxCss, pipFace = C.dice.pipFace, cubeHTML = C.dice.cubeHTML, dieVars = C.dice.dieVars;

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
      return {
        rush: !!o.rush && !o.bounty, capUnlock: !!o.capUnlock, blockade: !!o.blockade, suddenDeath: !!o.suddenDeath, crates: !!o.crates, onlineCards: !!o.onlineCards,
        bounty: !!o.bounty, revenge: !!o.revenge, lastStand: !!o.lastStand, noMercy: !!o.noMercy, starWarp: !!o.starWarp, shieldSwap: !!o.shieldSwap, fogYard: !!o.fogYard,
        homeBounce: !!o.homeBounce, faceToFace: !!o.faceToFace
      };
    }
    function saveLdRules() {
      saveJsonLS(LD_RULES_KEY, {
        rush: !!cfg.rush, capUnlock: !!cfg.capUnlock, blockade: !!cfg.blockade, suddenDeath: !!cfg.suddenDeath, crates: !!cfg.crates, onlineCards: !!cfg.onlineCards,
        bounty: !!cfg.bounty, revenge: !!cfg.revenge, lastStand: !!cfg.lastStand, noMercy: !!cfg.noMercy, starWarp: !!cfg.starWarp, shieldSwap: !!cfg.shieldSwap, fogYard: !!cfg.fogYard,
        homeBounce: !!cfg.homeBounce, faceToFace: !!cfg.faceToFace
      });
    }
    function loadBotStyle() {
      var v = ls("iti_ld_bstyle_v1") || "balanced";
      return ["balanced", "hunter", "sprinter", "fortress", "mixed"].indexOf(v) >= 0 ? v : "balanced";
    }
    var BOT_PERSONAS = { hunter: ["⚔️", "Hunter"], sprinter: ["🏃", "Sprinter"], fortress: ["🧱", "Fortress"] };
    var PERSONA_CYCLE = ["hunter", "sprinter", "fortress"];
    function personaForBot(botOrdinal) {
      var bs = cfg.botStyle || "balanced";
      if (bs === "mixed") return PERSONA_CYCLE[botOrdinal % PERSONA_CYCLE.length];
      return BOT_PERSONAS[bs] ? bs : "";
    }
    var initR = loadLdRules();
    var RUSH_ROUNDS = 15, SUDDEN_TURN = 35, BOUNTY_GOAL = 5;
    var LD_BR_KEY = "iti_ld_bracket_v1", ldBr = loadJsonLS(LD_BR_KEY);
    var LD_PC_KEY = "iti_ld_pieces_v1", LD_AV_KEY = "iti_ld_avatars_v1", LD_TR_KEY = "iti_ld_trails_v1";
    var cfg = { mode: "ai", turbo: true, teams: false, rush: initR.rush, capUnlock: initR.capUnlock, blockade: initR.blockade, suddenDeath: initR.suddenDeath, crates: initR.crates, onlineCards: initR.onlineCards, bounty: initR.bounty, revenge: initR.revenge, lastStand: initR.lastStand, noMercy: initR.noMercy, starWarp: initR.starWarp, shieldSwap: initR.shieldSwap, fogYard: initR.fogYard, homeBounce: initR.homeBounce, faceToFace: initR.faceToFace, botStyle: loadBotStyle(), showcase: false, advOpen: ls("iti_ld_adv_open") === "1", missionsOpen: ls("iti_ld_ms_open") === "1", count: 2, seatOff: 0, myName: savedName(), roomTitle: savedRoomTitle(), myPiece: ls("iti_ag_mypiece_v1") || "", myAvatar: ls("iti_ag_myavatar_v1") || "", names: ["You", "Bot 1", "Bot 2", "Bot 3"], bots: [false, true, true, true], localBots: [false, false, false, false], code: "", matchSeed: "", custom: {}, pieces: loadSeatPieces(LD_PC_KEY), avatars: loadSeatPieces(LD_AV_KEY), trails: loadSeatPieces(LD_TR_KEY), pick: null, avCat: "all", moreShades: false, lobPick: false, lobAvPick: false };
    var st = null, rm = null, busy = false;
    var cv = null, ctx = null, off = null, offCtx = null, offKey = "", size = 0, fullSz = 0, dpr = 1, padX = 0, padY = 0;
    var dprCap = 2.5, prevNow = 0, slowN = 0, lastDprT = 0, pendingDprDrop = false, lastPartT = 0, ldRo = null; /* adaptive HD: steps down cleanly when idle */
    var raf = 0, lastT = 0, botT = 0, diceT = 0, particles = [];
    var ldCam = { k: 1, x: 0, y: 0, tx: 0, ty: 0, hold: null, until: 0, lastNow: 0 }, ldTexts = [], stepGlows = [], fxCards = [], ldCastFxs = [], ldSlashes = [], ldComet = [], ldHitstopUntil = 0, ldPauseLast = 0;
    function ldPauseTick(now) {
      if (st && st.paused) {
        if (ldPauseLast) {
          var pd = now - ldPauseLast, pi;
          for (pi = 0; pi < ldTexts.length; pi++) ldTexts[pi].t0 += pd;
          for (pi = 0; pi < stepGlows.length; pi++) stepGlows[pi].t0 += pd;
          for (pi = 0; pi < fxCards.length; pi++) fxCards[pi].t0 += pd;
          for (pi = 0; pi < ldSlashes.length; pi++) ldSlashes[pi].t0 += pd;
          for (pi = 0; pi < ldComet.length; pi++) ldComet[pi].t0 += pd;
          if (ldHitstopUntil > ldPauseLast) ldHitstopUntil += pd;
        }
        ldPauseLast = now;
      } else if (ldPauseLast) {
        var pd2 = now - ldPauseLast, pi2;
        for (pi2 = 0; pi2 < ldTexts.length; pi2++) ldTexts[pi2].t0 += pd2;
        for (pi2 = 0; pi2 < stepGlows.length; pi2++) stepGlows[pi2].t0 += pd2;
        for (pi2 = 0; pi2 < fxCards.length; pi2++) fxCards[pi2].t0 += pd2;
        for (pi2 = 0; pi2 < ldSlashes.length; pi2++) ldSlashes[pi2].t0 += pd2;
        for (pi2 = 0; pi2 < ldComet.length; pi2++) ldComet[pi2].t0 += pd2;
        if (ldHitstopUntil > ldPauseLast) ldHitstopUntil += pd2;
        ldPauseLast = 0;
      }
    }
    function ldCamReset() { ldCam.k = 1; ldCam.x = 0; ldCam.y = 0; ldCam.tx = 0; ldCam.ty = 0; ldCam.hold = null; ldCam.until = 0; ldCam.lastNow = 0; }
    function ldCamFocus(x, y, scale, holdMs) {
      if (REDUCE || camModeNow() === "off") return;
      ldCam.hold = { x: x, y: y, k: scaleCam(scale || 1.42) };
      ldCam.until = performance.now() + api.dur(holdMs || 950);
      kickLoop();
    }
    function ldCamTick(now, activeAnim) {
      if (!size || REDUCE) { ldCamReset(); return; }
      var dt = ldCam.lastNow ? Math.min(0.06, Math.max(0.004, (now - ldCam.lastNow) / 1000)) : 0.016;
      if (st && st.paused) {
        if (ldCam.lastNow && ldCam.hold && ldCam.until) ldCam.until += Math.min(250, Math.max(0, now - ldCam.lastNow));
        ldCam.lastNow = now; return;
      }
      ldCam.lastNow = now;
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
      var fk = 1 - Math.exp(-(a ? 7.5 : 9.2) * dt), fp = 1 - Math.exp(-(a ? 11.5 : 7.5) * dt);
      ldCam.k += (tk - ldCam.k) * fk;
      if (a) {
        if (ldCam.x === 0 && ldCam.y === 0) { ldCam.x = a.x; ldCam.y = a.y; }
        ldCam.x += (a.x - ldCam.x) * fp; ldCam.y += (a.y - ldCam.y) * fp;
      } else if (ldCam.k > 1.004) {
        ldCam.x += (size / 2 - ldCam.x) * fp; ldCam.y += (size / 2 - ldCam.y) * fp;
      }
      if (!a && ldCam.k < 1.004) { ldCam.k = 1; ldCam.x = 0; ldCam.y = 0; ldCam.tx = 0; ldCam.ty = 0; return; }
      var full = fullSz || (size + padX * 2);
      ldCam.tx = Math.max(full * (1 - ldCam.k), Math.min(0, full / 2 - (ldCam.x + padX) * ldCam.k));
      ldCam.ty = Math.max(full * (1 - ldCam.k), Math.min(0, full / 2 - (ldCam.y + padY) * ldCam.k));
    }
    function ldPop(txt, x, y, col, dur, opts) {
      if (!size || !txt) return;
      opts = opts || {};
      var cm = calloutsModeNow();
      if (cm === "off" && !opts.win) return;
      if (cm === "minimal" && opts.minor) return;
      var isCenter = !!(opts.banner || opts.screen);
      var px = isCenter ? x : Math.max(size * 0.16, Math.min(size * 0.84, x));
      var py = isCenter ? y : Math.max(size * 0.1, y);
      if (isCenter && !opts.win) {
        for (var ci = ldTexts.length - 1; ci >= 0; ci--) {
          if (ldTexts[ci].banner || ldTexts[ci].screen) ldTexts.splice(ci, 1);
        }
      } else if (!isCenter) {
        var wIdxs = [], wi;
        for (wi = 0; wi < ldTexts.length; wi++) if (!ldTexts[wi].banner && !ldTexts[wi].screen) wIdxs.push(wi);
        while (wIdxs.length >= 2) {
          var dr = wIdxs.shift();
          ldTexts.splice(dr, 1);
          for (var u = 0; u < wIdxs.length; u++) wIdxs[u]--;
        }
      }
      ldTexts.push({ txt: txt, x: px, y: py, col: col || "#fde047", t0: performance.now(), dur: Math.min(dur || 1080, opts.win ? 4000 : 1150), banner: !!opts.banner, screen: !!opts.screen, fsz: opts.fsz || 0 });
    }
    function ldFlyCard(x, y, kind, seat) {
      if (!size || REDUCE) return;
      var corners = [[0.22, -0.04], [0.78, -0.04], [0.78, 1.04], [0.22, 1.04]];
      var vs = seat != null ? ((seat + ldRotQ()) % 4) : -1;
      var cc = (vs >= 0 && corners[vs]) ? corners[vs] : [0.5, 1.03];
      var tx = size * cc[0], ty = size * cc[1];
      try {
        var pIdx = -1, pi0;
        if (st && st.players) for (pi0 = 0; pi0 < st.players.length; pi0++) if (st.players[pi0].seat === seat) { pIdx = pi0; break; }
        var cardEl = pIdx >= 0 ? q("#ld-chip-" + pIdx, host) : null, cvRect = cv && cv.getBoundingClientRect();
        if (cardEl && cvRect && cvRect.width > 10) {
          var cr = cardEl.getBoundingClientRect(), isTop = !!cardEl.closest(".lx-tcell");
          tx = Math.max(size * 0.14, Math.min(size * 0.86, ((cr.left + cr.width / 2) - cvRect.left) * (size / cvRect.width)));
          ty = isTop ? -size * 0.06 : size * 1.06;
        }
      } catch (e) { }
      fxCards.push({ x: x, y: y, tx: tx, ty: ty, kind: kind, t0: performance.now(), dur: 760 });
    }
    var gen = 0;
    function later(fn, ms) { var g = gen; function run() { if (g !== gen) return; if (st && st.paused) { setTimeout(run, 120); return; } fn(); } return setTimeout(run, ms); }
    var hiddenAnims = [];
    function animFrame(fn) {
      if (rm && document.hidden) return setTimeout(function () { fn(performance.now()); }, 16);
      var done = false, id = 0;
      var wrap = function (now) {
        if (done) return;
        done = true;
        if (id) window.cancelAnimationFrame(id);
        fn(typeof now === "number" ? now : performance.now());
      };
      if (rm) hiddenAnims.push(wrap);
      id = window.requestAnimationFrame(function (now) {
        if (rm) { var hi = hiddenAnims.indexOf(wrap); if (hi >= 0) hiddenAnims.splice(hi, 1); }
        wrap(now);
      });
      return id;
    }
    function flushHiddenAnims() {
      if (!rm || !document.hidden || !hiddenAnims.length) return;
      var q0 = hiddenAnims.splice(0);
      q0.forEach(function (fn) { setTimeout(function () { fn(performance.now()); }, 0); });
    }
    var dieRots = {}, lastTurnShown = -1, resizeBound = false, subBound = false, perDie = false;
    function isLastPieceDrama(pl) {
      if (!pl || pl.done || !pl.tokens || pl.tokens.length < 2) return false;
      var left = 0;
      for (var i = 0; i < pl.tokens.length; i++) if (pl.tokens[i] !== 56) left++;
      return left === 1;
    }
    function rotOf(i) { i = i || 0; return dieRots[i] || (dieRots[i] = { x: 0, y: 0 }); }
    function dieEl(i) { return q(perDie ? "#ld-die-" + i : "#ld-die", host); }
    function dwEl(i) { return q(perDie ? "#ld-dw-" + i : ".lx-dwrap", host); }

    if (C.pendingInvite && C.pendingInvite.game === "ludo") {
      cfg.mode = "online"; cfg.code = C.pendingInvite.code;
    }

    function seatColors() { var c = getPalette(), k; if (!rm && cfg.mode !== "online") for (k in cfg.custom) c[+k] = cfg.custom[k]; return c; }

    /* ---------------------------------------------------------------
     * Styles (scoped under #quiz-arena-root, prefix lx- + 6 Dice Skins)
     * --------------------------------------------------------------- */
    /* lxCss() moved to arena_games.js (shared 3D dice kit) - aliased at the top of this file */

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
      var scrRdy = (api.hasScrollArtReady && api.hasScrollArtReady()) ? "1" : "0";
      var rq = ldRotQ();
      var full = fullSz || (size + padX * 2);
      var wmNow = api.getWatermark ? api.getWatermark() : "";
      var key = size + "|" + full + "|" + dpr + "|" + padX + "|" + padY + "|" + rq + "|" + b.id + "|" + (b.modern ? "m" : "c") + "|" + b.dark + "|" + b.base + "|" + b.cellA + "|" + b.cellB + "|" + b.line + "|" + b.frame + "|" + (api.getPaletteId ? api.getPaletteId() : C.P.palette) + "|" + cols.join(",") + "|" + scrKey + ":" + scrRdy + "|" + wmNow + "|v60";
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
      if (wmNow && drawWatermark) drawWatermark(c, size / 2, size / 2, size, !!b.dark);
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
      var trNow = api.getTrail ? api.getTrail() : C.P.trail;
      if (trNow === "none") return;
      var k = (size || 440) / 440, cnt = n || 14;
      if (ecoNow()) cnt = Math.max(2, Math.ceil(cnt * 0.45));
      for (var i = 0; i < cnt; i++) {
        var a = Math.random() * TAU, sp = (1.4 + Math.random() * 3.6) * k;
        var pc = trNow === "fire" ? (i % 2 ? "#f97316" : "#fde047") : (trNow === "rainbow" ? "hsl(" + Math.round(Math.random() * 360) + ",95%,62%)" : col);
        particles.push({ k: "s", x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, col: pc, r: (1.4 + Math.random() * 2.4) * Math.max(.8, k) });
      }
    }
    function spawnTrail(x, y, col, trOverride) {
      if (REDUCE) return;
      if (api.spawnTrail) { api.spawnTrail(particles, x, y, col, size || 440, trOverride || ""); return; }
      if (C.P.trail === "none") return;
      var sz = size || 440;
      if (C.P.trail === "fire") {
        particles.push({ k: "f", x: x + (Math.random() - 0.5) * 4, y: y, vx: (Math.random() - 0.5) * 0.8, vy: -0.9 - Math.random() * 1.1, life: 0.9, col: Math.random() < 0.5 ? "#f97316" : "#fde047", r: sz * 0.02 });
      } else if (C.P.trail === "star") {
        particles.push({ k: "st", x: x, y: y, vx: (Math.random() - 0.5) * 0.9, vy: (Math.random() - 0.5) * 0.9, rot: Math.random() * TAU, life: 0.9, col: "#fde047", r: sz * 0.022 });
      } else if (C.P.trail === "rainbow") {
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
    function stepParticles(fdt) {
      var dt = fdt || 1, sp = api.speed() * dt, i, p, d99 = Math.pow(0.99, dt), d96 = Math.pow(0.96, dt);
      var pCap = ecoNow() ? 75 : 200;
      if (particles.length > pCap) particles.splice(0, particles.length - pCap);   /* hard budget: keeps the win celebration smooth on mid-range phones */
      for (i = particles.length - 1; i >= 0; i--) {
        p = particles[i];
        if (p.k === "r") p.life -= 0.05 * sp;
        else if (p.k === "d") p.life -= 0.07 * sp;
        else if (p.k === "f") { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= 0.065 * sp; }
        else if (p.k === "st") { p.x += p.vx * dt; p.y += p.vy * dt; p.rot += 0.14 * dt; p.life -= 0.055 * sp; }
        else if (p.k === "h") { p.x += (p.vx + Math.sin(p.life * 9) * 0.25) * dt; p.y += p.vy * dt; p.life -= 0.032 * sp; }
        else if (p.k === "bb") { p.x += (p.vx + Math.sin(p.life * 12) * 0.3) * dt; p.y += p.vy * dt; p.life -= 0.03 * sp; }
        else if (p.k === "lf") { p.x += (p.vx + Math.sin(p.rot) * 0.35) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.life -= 0.032 * sp; }
        else if (p.k === "sn") { p.x += (p.vx + Math.sin(p.life * 10) * 0.2) * dt; p.y += p.vy * dt; p.life -= 0.034 * sp; }
        else if (p.k === "c") { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.14 * dt; p.vx *= d99; p.rot += p.vr * dt; p.life -= 0.011 * sp; }
        else { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= d96; p.vy = p.vy * d96 + 0.05 * dt; p.life -= 0.03 * sp; }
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
    function ldPan(x, y, elev) {
      if (!size) return 0;
      return y != null ? panFromXY(x, y, size, size, elev || 0) : panFromX(x, size);
    }
    function ldSeatPan(seat) {
      var vs = ((seat | 0) + ldRotQ()) % 4;
      var sx = (vs === 0 || vs === 3) ? -0.62 : 0.62;
      var sz = (vs === 0 || vs === 1) ? -1.48 : -0.68;
      return { x: sx, y: 0.1, z: sz };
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
      if (C.P.center === "crown") {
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
      } else if (C.P.center === "star") {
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
      ldPauseTick(t);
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
      /* Home-Lane Sniping (No-Mercy) crosshair indicators on entry tiles */
      if (st.noMercy && !st.bounty && !st.winner) {
        for (i = 0; i < st.players.length; i++) {
          var nmPl = st.players[i];
          if (nmPl.done) continue;
          var nmSq = TRACK[trackIdx(nmPl.seat, 50)], nmP = rotPt((nmSq[0] + 0.5) * cw, (nmSq[1] + 0.5) * cw, size, rq);
          c.save();
          c.strokeStyle = "rgba(239,68,68," + (0.45 + 0.35 * slow).toFixed(2) + ")";
          c.lineWidth = Math.max(1.4, cw * 0.055);
          c.beginPath(); c.arc(nmP.x, nmP.y, cw * 0.36, 0, TAU); c.stroke();
          c.font = Math.max(8, Math.round(cw * 0.3)) + "px sans-serif";
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText("🎯", nmP.x, nmP.y - cw * 0.32);
          c.restore();
        }
      }
      /* Capture-to-Unlock padlock on locked home-lane entrances */
      if (st.capUnlock && !st.bounty && !st.winner) {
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
      /* Ludo Mystery Crates (🎁 painted multi-sprite boxes) */
      if (st.crates && st.crates.length) {
        for (i = 0; i < st.crates.length; i++) {
          var tc0 = TRACK[st.crates[i]], crp = rotPt((tc0[0] + 0.5) * cw, (tc0[1] + 0.5) * cw, size, rq);
          var cbob = REDUCE ? 0 : Math.sin(t / 260 + i * 1.6) * cw * 0.08, cby = crp.y + cbob;
          var crSp = api.getCrateSprite ? api.getCrateSprite("ludo", st.crates[i]) : null;
          c.save();
          var cAura = c.createRadialGradient(crp.x, cby, cw * 0.06, crp.x, cby, cw * 0.5);
          cAura.addColorStop(0, "rgba(250,204,21,.36)"); cAura.addColorStop(1, "rgba(168,85,247,0)");
          c.fillStyle = cAura; c.beginPath(); c.arc(crp.x, cby, cw * 0.5, 0, TAU); c.fill();
          c.fillStyle = "rgba(0,0,0,.28)";
          c.beginPath(); c.ellipse(crp.x, crp.y + cw * 0.34, cw * 0.28, cw * 0.09, 0, 0, TAU); c.fill();
          if (crSp) {
            var csw = cw * 0.86, csh = csw * (crSp.height / Math.max(1, crSp.width));
            if (csh > cw * 0.86) { csh = cw * 0.86; csw = csh * (crSp.width / Math.max(1, crSp.height)); }
            c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
            if (!ecoNow()) { c.shadowColor = "rgba(250,204,21,.55)"; c.shadowBlur = cw * 0.22; }
            c.drawImage(crSp, crp.x - csw / 2, cby - csh / 2, csw, csh);
          } else {
            var cs = cw * 0.34;
            var cg = c.createLinearGradient(crp.x - cs, cby - cs, crp.x + cs, cby + cs);
            cg.addColorStop(0, "#c084fc"); cg.addColorStop(1, "#6d28d9");
            rr(c, crp.x - cs, cby - cs * 0.85, cs * 2, cs * 1.7, cs * 0.32); c.fillStyle = cg; c.fill();
            c.strokeStyle = "#fde047"; c.lineWidth = Math.max(1.5, cw * 0.055); c.stroke();
            c.fillStyle = "#fde047"; c.font = "900 " + Math.max(10, Math.round(cw * 0.44)) + "px sans-serif";
            c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", crp.x, cby + 0.5);
          }
          c.restore();
        }
      }

      if (!st.winner && st.players[st.turn]) {
        var ap = st.players[st.turn], yy = YARDS[(ap.seat + rq) % 4];
        c.save();
        if (!curB.customColors && (curB.tex === "pirate" || curB.tex === "reef")) {
          c.beginPath(); c.arc((yy[0] + 3) * cw, (yy[1] + 3) * cw, cw * (curB.tex === "reef" ? 2.66 : 2.58), 0, TAU);
        } else {
          rr(c, yy[0] * cw + cw * 0.14, yy[1] * cw + cw * 0.14, cw * 6 - cw * 0.28, cw * 6 - cw * 0.28, cw * 0.6);
        }
        c.strokeStyle = alpha(ap.color, 0.5 + 0.45 * slow); c.lineWidth = cw * 0.12;
        c.shadowColor = ap.color; c.shadowBlur = cw * (0.4 + 0.7 * slow); c.stroke(); c.restore();
      }

      var curCtr = api.getCenter ? api.getCenter() : C.P.center;
      (api.drawCenter || drawCenterEmblem)(c, size / 2, size / 2, cw * (curCtr === "island" ? 1.05 : (curB.tex === "pirate" ? 0.86 : 0.68)), t);

      // destination markers for movable pieces (respecting hints toggle)
      if (C.P.hints && st.awaitMove && st.validTokens.length && st.players[st.turn]) {
        var vp = st.players[st.turn];
        for (j = 0; j < st.validTokens.length; j++) {
          var vt = st.validTokens[j], cur = vp.tokens[vt], ds = ldDestStep(vp, cur, st.dice, vt, !st._sprintMove);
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
        var sg = stepGlows[i], sa = 1 - Math.max(0, t - sg.t0) * api.speed() / 420;
        if (sa <= 0) { stepGlows.splice(i, 1); continue; }
        c.save(); c.globalAlpha = sa * 0.55; c.fillStyle = sg.col;
        rr(c, sg.x - cw * 0.44, sg.y - cw * 0.44, cw * 0.88, cw * 0.88, cw * 0.18); c.fill(); c.restore();
      }


      /* Home-Stretch Tension & Ring (1-6 steps from finishing) */
      if (!st.winner && st.players[st.turn]) {
        var hp0 = st.players[st.turn], nearFinSteps = canEnterHome(hp0) ? hp0.tokens.filter(function (v) { return v >= 50 && v <= 55; }) : [];
        if (nearFinSteps.length) {
          var minNear = Math.min.apply(null, nearFinSteps);
          var startLane = Math.max(0, minNear - 50);
          var wave = REDUCE ? 2 : (t / 170) % 5, hPulse = REDUCE ? 0.65 : (0.55 + 0.45 * Math.sin(t / 190));
          for (j = 0; j < 5; j++) {
            var hc2 = HOME_LANES[hp0.seat][j], hrp = rotPt((hc2[0] + 0.5) * cw, (hc2[1] + 0.5) * cw, size, rq);
            var isAhead = j >= startLane - 1;
            var ga = (isAhead ? (0.24 + 0.24 * hPulse) : 0.08) + (REDUCE ? 0 : Math.max(0, 1 - Math.abs(wave - j)) * 0.42);
            if (ga > 0.05) {
              c.save();
              c.fillStyle = "rgba(254,240,138," + Math.min(0.75, ga).toFixed(2) + ")";
              rr(c, hrp.x - cw * 0.41, hrp.y - cw * 0.41, cw * 0.82, cw * 0.82, cw * 0.17); c.fill();
              if (isAhead) {
                c.strokeStyle = "rgba(253,224,71," + (0.55 + 0.4 * hPulse).toFixed(2) + ")";
                c.lineWidth = Math.max(1.5, cw * 0.065);
                if (!ecoNow() && cinematicFxOn()) { c.shadowColor = "#fbbf24"; c.shadowBlur = cw * 0.26; }
                c.stroke();
              }
              c.restore();
            }
          }
          /* Pulsing tension ring at Home goal center mouth */
          c.save();
          c.strokeStyle = "rgba(253,224,71," + (0.5 + 0.45 * hPulse).toFixed(2) + ")";
          c.lineWidth = Math.max(2, cw * 0.08);
          if (!ecoNow() && cinematicFxOn()) { c.shadowColor = "#f59e0b"; c.shadowBlur = cw * 0.35; }
          c.beginPath(); c.arc(size / 2, size / 2, cw * (0.76 + 0.12 * hPulse), 0, TAU); c.stroke();
          c.restore();
        }
      }

      var curPc = api.getPiece ? api.getPiece() : C.P.piece;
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
          draws.push({ x: it.anim.x, y: it.anim.y - cw * 0.04, r: itBaseR * (it.anim.sc || 1.12), c: it.pl.color, pc: itPc, lift: it.anim.liftPx != null ? it.anim.liftPx : cw * 0.14, sq: it.anim.sq || 0, rot: it.anim.rot || 0, a: it.anim.a != null ? it.anim.a : 1, z: 1e6 });
          continue;
        }
        var pos = tokenCoords(it.pl.seat, it.tIdx, it.step, size);
        var grp = groups[it.key] || [it], idx = grp.indexOf(it), len = grp.length, ox = 0, oy = 0, sc2 = 1;
        if (len > 1) {
          sc2 = 0.86; ox = (idx - (len - 1) / 2) * cw * 0.26; oy = -idx * cw * 0.05;
          var sameCnt = grp.filter(function (g2) { return g2.pIdx === it.pIdx || (st.teams && g2.pl.team === it.pl.team); }).length;
          var sbKey = it.key + "_" + (st.teams ? ("t" + it.pl.team) : it.pIdx);
          if (sameCnt > 1 && !stackBadges[sbKey]) {
            var sqBlk = isTrackStep(it.step) ? trackIdx(it.pl.seat, it.step) : -1;
            var isBlk = !!(st.blockade && sqBlk >= 0 && START_IDX.indexOf(sqBlk) < 0 && !isSafeSq(sqBlk));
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
        var xf = (d0.sq || d0.rot || (d0.a != null && d0.a < 1)) ? { rot: d0.rot || 0, sq: d0.sq || 0, a: d0.a != null ? d0.a : 1 } : null;
        api.drawToken(c, d0.x, d0.y, d0.r, d0.c, d0.pc || null, null, d0.lift, xf);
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
      /* flying portrait power cards */
      for (i = fxCards.length - 1; i >= 0; i--) {
        var fc = fxCards[i], fu = (t - fc.t0) * api.speed() / fc.dur;
        if (fu >= 1) { fxCards.splice(i, 1); continue; }
        var fx0 = fc.x + (fc.tx - fc.x) * fu, fy0 = fc.y + (fc.ty - fc.y) * fu - Math.sin(fu * Math.PI) * size * 0.18;
        c.save(); c.translate(fx0, fy0); c.rotate(fu * TAU * 0.65); c.globalAlpha = fu > 0.84 ? (1 - fu) / 0.16 : 1;
        c.shadowColor = fc.kind === "gold" ? "#fde047" : (fc.kind === "nudge" ? "#c084fc" : (fc.kind === "freeze" ? "#22d3ee" : (fc.kind === "sprint" ? "#f97316" : "#38bdf8"))); c.shadowBlur = ecoNow() ? 0 : cw * 0.35;
        drawPaintedPowerCard(c, fc.kind, -cw * 0.54, -cw * 0.72, cw * 1.08, cw * 1.44);
        c.restore();
      }
      function paintLdText(lt2, tu) {
        var isB = !!lt2.banner;
        var lsc = isB ? Math.min(1.06, 0.72 + Math.min(1, tu * 4) * 0.34) : (tu < 0.18 ? 0.5 + (tu / 0.18) * 0.75 : 1.25 - (tu - 0.18) * 0.25);
        var la = isB ? (tu > 0.82 ? (1 - tu) / 0.18 : 1) : (tu > 0.68 ? 1 - (tu - 0.68) / 0.32 : 1);
        var fsz = lt2.fsz || Math.max(12, Math.round(cw * 0.52));
        c.save(); c.globalAlpha = Math.max(0, la); c.translate(lt2.x, lt2.y - (isB ? 0 : tu * cw * 1.15)); c.scale(lsc, lsc);
        c.font = "900 " + Math.round(fsz) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
        if (isB) {
          var bmw = Math.min(size * 0.86, c.measureText(lt2.txt).width + fsz * 1.1), bmh = fsz * 1.38;
          c.fillStyle = "rgba(15, 23, 42, 0.88)";
          rr(c, -bmw / 2, -bmh / 2, bmw, bmh, bmh * 0.45);
          c.fill();
          c.lineWidth = Math.max(1.5, fsz * 0.06);
          c.strokeStyle = "rgba(253, 224, 71, 0.85)";
          c.stroke();
        }
        c.strokeStyle = "rgba(15,23,42,.92)"; c.lineWidth = fsz * 0.22; c.strokeText(lt2.txt, 0, 0, size * 0.8);
        c.fillStyle = lt2.col; c.fillText(lt2.txt, 0, 0, size * 0.8); c.restore();
      }
      var scrTexts = [];
      for (i = ldTexts.length - 1; i >= 0; i--) {
        var lt2 = ldTexts[i], tu = (t - lt2.t0) * (lt2.screen ? Math.min(api.speed(), 1.35) : api.speed()) / lt2.dur;
        if (tu >= 1) { ldTexts.splice(i, 1); continue; }
        if (lt2.banner || lt2.screen) scrTexts.push([lt2, tu]);
        else paintLdText(lt2, tu);
      }
      /* Unzoomed screen-space overlays: card spells & center banners never crop under camera zoom */
      c.setTransform(dpr, 0, 0, dpr, padX * dpr, padY * dpr);
      if (ldCastFxs.length) drawCardCastList(c, ldCastFxs, t, size, size, api.speed(), !!(st && st.paused));
      for (i = scrTexts.length - 1; i >= 0; i--) paintLdText(scrTexts[i][0], scrTexts[i][1]);
    }

    function adaptHd(now) {
      var dt = now - prevNow; prevNow = now;
      if (dt <= 0 || dt > 200) { slowN = 0; return; }
      slowN = dt > 36 ? slowN + 1 : Math.max(0, slowN - 1);
      if (slowN >= 18 && dprCap > 1.5 && now - lastDprT > 1200) { dprCap = dprCap > 2.4 ? 2 : 1.5; slowN = 0; lastDprT = now; pendingDprDrop = true; }
    }
    function loop(now) {
      raf = 0;
      if (!st || view !== "game" || !cv || document.hidden) { prevNow = 0; lastPartT = 0; return; }
      adaptHd(now);
      if (pendingDprDrop && !st.busy && ldCam.k <= 1.003) { pendingDprDrop = false; resizeBoard(); }
      var fast = particles.length > 0 || ldTexts.length > 0 || fxCards.length > 0 || ldCastFxs.length > 0 || stepGlows.length > 0 || ldSlashes.length > 0 || ldComet.length > 0 || ldCam.k > 1.003 || !!(ldCam.hold && now < ldCam.until) || st.awaitMove || st.busy || (st.introT0 && now - st.introT0 < 1000);
      if ((fast && !(particles.length > 90 && now - lastT < 30)) || now - lastT >= (rm ? 85 : 55)) {
        lastT = now;
        if (particles.length && !st.paused && now >= ldHitstopUntil) {
          var fdtP = lastPartT ? Math.min(2.5, Math.max(0.35, (now - lastPartT) / 16.67)) : 1;
          lastPartT = now; stepParticles(fdtP);
        } else { lastPartT = 0; }
        drawFrame();
      }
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
        var prevSz = size;
        size = inner; fullSz = full; padX = npx; padY = npy;
        if (prevSz > 0 && inner !== prevSz && ldCam.k > 1.001) {
          var rs = inner / prevSz;
          ldCam.x *= rs; ldCam.y *= rs;
          if (ldCam.hold) { ldCam.hold.x *= rs; ldCam.hold.y *= rs; }
          ldCam.tx = Math.max(full * (1 - ldCam.k), Math.min(0, full / 2 - (ldCam.x + padX) * ldCam.k));
          ldCam.ty = Math.max(full * (1 - ldCam.k), Math.min(0, full / 2 - (ldCam.y + padY) * ldCam.k));
        }
        wrap.style.marginTop = wrap.style.marginBottom = "0px";
        cv.style.left = cv.style.top = "0px"; cv.style.width = cv.style.height = "100%";
        cv.width = Math.round(full * dpr); cv.height = Math.round(full * dpr); offKey = "";
      }
      drawFrame();
    }
    /* ---------------------------------------------------------------
     * 3D dice
     * --------------------------------------------------------------- */
    /* pipFace() moved to arena_games.js (shared 3D dice kit) */
    /* cubeHTML() moved to arena_games.js (shared 3D dice kit) */
    /* dieVars() moved to arena_games.js (shared 3D dice kit) */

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
      d.classList.remove("jump", "land"); dw.classList.remove("rolling", "lx-dw-hit"); void d.offsetWidth;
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
    function toast(txt, col, minor) {
      var cm = calloutsModeNow();
      if (cm === "off") return;
      if (cm === "minimal" && minor) return;
      var el = q("#ld-toast", host); if (!el) return;
      el.textContent = txt; el.style.setProperty("--tc", col || "#f59e0b");
      el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
    }
    function shake() {
      if (!cinematicFxOn() || C.P.boardShake === false) return;
      var w = q(".lx-bw", host); if (!w) return;
      w.classList.remove("lx-enter", "lx-mshake", "shake");
      if (w.style && w.style.animationDelay) w.style.animationDelay = "";
      void w.offsetWidth; w.classList.add("shake");
      clearTimeout(w._shT);
      w._shT = setTimeout(function () { if (w) w.classList.remove("shake"); }, 470);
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
      var isTxt = String(emo || "").length > 2 && /[A-Za-z\u0900-\u09FF!?…]/.test(emo);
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
      if (st && st.bounty) return false;
      return !st || !st.capUnlock || !!(pl && pl.unlocked);
    }
    function isLastStand(pl) {
      if (!st || !st.lastStand || st.bounty || st.winner || !pl || pl.done) return false;
      var myHome = pl.tokens.filter(function (v) { return v === 56; }).length;
      if (myHome > 0) return false;
      var req = Math.max(1, pl.tokens.length - 1);
      for (var i = 0; i < st.players.length; i++) {
        var o = st.players[i];
        if (o === pl || (st.teams && o.team === pl.team)) continue;
        var oHome = o.tokens.filter(function (v) { return v === 56; }).length;
        if (oHome >= req) return true;
      }
      return false;
    }
    function canExitYard(pl, tIdx, dice) {
      if (dice === 6) return true;
      if (dice !== 5) return false;
      if (st && st.bounty) return true;
      if (st && st.revenge && pl && pl.revenge && tIdx != null && pl.revenge[tIdx]) return true;
      if (isLastStand(pl)) return true;
      return false;
    }
    function nextSafeStarStep(pl, cur) {
      if (!st || !st.starWarp || !isTrackStep(cur) || cur === 57) return -1;
      var sq = trackIdx(pl.seat, cur);
      if (!isSafeSq(sq)) return -1;
      var idx = SAFE_TRACK.indexOf(sq);
      if (idx < 0) return -1;
      var dist = 0, sk;
      for (sk = 1; sk < SAFE_TRACK.length; sk++) {
        var candSq = SAFE_TRACK[(idx + sk) % SAFE_TRACK.length];
        var d0 = (candSq - sq + 52) % 52;
        if (d0 > 6) { dist = d0; break; }
      }
      if (!dist) return -1;
      if (canEnterHome(pl)) {
        var dest = cur + dist;
        if (dest > 50) return -1;
        return dest;
      }
      var n52 = (cur + dist) % 52;
      return n52 === 51 ? 57 : n52;
    }
    function isFogHidden(idx) {
      if (!st || !st.fogYard || st.winner || !st.players[idx]) return false;
      var viewer = rm ? (rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; })) : (ldIsLocal() ? st.turn : ldHumanIdx());
      if (viewer < 0) return false;
      if (idx === viewer) return false;
      if (st.teams && st.players[viewer] && st.players[idx].team === st.players[viewer].team) return false;
      return true;
    }
    function bountyKOsOf(pIdx) {
      if (!st || !st.players[pIdx]) return 0;
      if (!st.teams) return stat(pIdx).cap || 0;
      var tm = st.players[pIdx].team, tot = 0;
      for (var i = 0; i < st.players.length; i++) if (st.players[i].team === tm) tot += (stat(i).cap || 0);
      return tot;
    }
    function findShieldSwapTarget(pl) {
      if (!st || !st.teams || !st.shieldSwap || st.winner || st.busy || st.awaitMove || !pl || pl.done) return null;
      if (!st.teamSwaps || !(st.teamSwaps[pl.team] > 0)) return null;
      var myY = pl.tokens.indexOf(-1);
      if (myY < 0 || !pl.tokens.every(function (v) { return v < 0 || v === 56; })) return null;
      for (var i = 0; i < st.players.length; i++) {
        var mate = st.players[i];
        if (mate === pl || mate.team !== pl.team || mate.done) continue;
        for (var mt = 0; mt < mate.tokens.length; mt++) {
          var ms = mate.tokens[mt];
          if (isTrackStep(ms) && SAFE_TRACK.indexOf(trackIdx(mate.seat, ms)) >= 0) {
            return { mate: mate, mt: mt, sq: trackIdx(mate.seat, ms), myT: myY };
          }
        }
      }
      return null;
    }
    function doShieldSwap() {
      if (!st || st.paused || st.winner || st.busy || st.awaitMove || !canActNow()) return;
      var pl = st.players[st.turn], sw = findShieldSwapTarget(pl);
      if (!sw) return;
      var rel = (sw.sq - START_IDX[pl.seat] + 52) % 52;
      var newStep = rel === 51 ? 57 : rel;
      var pFrom = tokenCoords(sw.mate.seat, sw.mt, sw.mate.tokens[sw.mt], size);
      var pYard = tokenCoords(pl.seat, sw.myT, -1, size);
      pl.tokens[sw.myT] = newStep;
      sw.mate.tokens[sw.mt] = -1;
      if (st.revenge) { sw.mate.revenge = sw.mate.revenge || []; sw.mate.revenge[sw.mt] = true; }
      st.teamSwaps[pl.team]--;
      spawnRing(pFrom.x, pFrom.y, "#34d399", size * 0.16);
      spawnRing(pYard.x, pYard.y, "#38bdf8", size * 0.14);
      spawnSparks(pFrom.x, pFrom.y, "#34d399", 22);
      ldPop("🔄 2v2 SAFE SWAP!", size / 2, size * 0.34, "#34d399", 1350, { banner: true });
      toast("🔄 2v2 SAFE SWAP!", "#10b981");
      feed("🔄 " + pl.name + " & " + sw.mate.name + " swapped onto a Safe Star!");
      playSfx("shield", ldPan(pFrom.x, pFrom.y, 0.75)); vibrate("card");
      if (rm) {
        st.moveId = Math.max((st.moveId || 0) + 1, Date.now());
        pushOnlineState(st.turn, -1, "🔄 " + pl.name + " used 2v2 Safe Swap!");
      }
      ldSaveGame(); updateHUD(); drawFrame(); kickLoop();
    }
    function isBlockadeSq(sq, moverPl) {
      if (!st || !st.blockade || START_IDX.indexOf(sq) >= 0 || isSafeSq(sq)) return false;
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
    function ldMovePath(pl, cur, dice, tIdx, allowYard) {
      if (cur === 56) return null;
      if (cur < 0) {
        if (allowYard === false || !canExitYard(pl, tIdx, dice)) return null;
        return [0];
      }
      if (dice === 6 && allowYard !== false) {
        var warpDest = nextSafeStarStep(pl, cur);
        if (warpDest >= 0) return [warpDest];
      }
      var path = [], s, k;
      if (canEnterHome(pl)) {
        if (cur === 57) {
          for (k = 1; k <= dice; k++) path.push(k - 1);
        } else if (cur + dice > 56) {
          if (!(st && st.homeBounce)) return null;
          var posB = cur, dirB = 1;
          for (k = 0; k < dice; k++) {
            if (posB === 56) dirB = -1;
            else if (posB === 51 && dirB === -1) dirB = 1;
            posB += dirB;
            path.push(posB);
          }
        } else {
          for (s = cur + 1; s <= cur + dice; s++) path.push(s);
        }
      } else {
        /* Capture to Unlock Home / Bounty Hunt: loop smoothly around all 52 outer track tiles (step 57 = TRACK[51]) */
        var base52 = cur === 57 ? 51 : cur;
        for (k = 1; k <= dice; k++) {
          var n52 = (base52 + k) % 52;
          path.push(n52 === 51 ? 57 : n52);
        }
      }
      return path;
    }
    function ldDestStep(pl, cur, dice, tIdx, allowYard) {
      var path = ldMovePath(pl, cur, dice, tIdx, allowYard);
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
    function legalMoves(pl, dice, allowYard) {
      var valid = [];
      for (var t = 0; t < pl.tokens.length; t++) {
        var s = pl.tokens[t];
        var path = ldMovePath(pl, s, dice, t, allowYard);
        if (!path) continue;
        var isWarpL = s >= 0 && dice === 6 && allowYard !== false && path.length === 1 && nextSafeStarStep(pl, s) === path[0];
        if (st && st.blockade && !isWarpL) {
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
        if (rm && document.hidden) { pl.tokens[tIdx] = steps[steps.length - 1]; pl.anims[tIdx] = null; if (onDone) onDone(); return; }
        var from = tokenCoords(pl.seat, tIdx, pl.tokens[tIdx], size);
        var to = tokenCoords(pl.seat, tIdx, steps[i], size);
        var effPc = pl.piece || (api.getPiece ? api.getPiece() : C.P.piece);
        var dxM = to.x - from.x, dirM = Math.abs(dxM) > 1 ? (dxM > 0 ? 1 : -1) : (to.y <= from.y ? 1 : -1);
        var lastHop = i === steps.length - 1, start = performance.now(), ms = api.dur(lastHop && o.lastMs ? o.lastMs : (o.ms || 190)), baseArc = lastHop && o.lastArc ? o.lastArc : (o.arc || 0.036), pLast = 0;
        if (!o.quiet) { playHopSfx(i, ldPan(to.x, to.y)); if (!pl.bot) vibrate("hop"); }
        function tick(now) {
          if (!st || g !== gen) return;
          if (rm && document.hidden) { pl.tokens[tIdx] = steps[steps.length - 1]; pl.anims[tIdx] = null; if (onDone) onDone(); return; }
          if (st.paused) { if (pLast) start += now - pLast; pLast = now; animFrame(tick); return; }
          if (pLast) { start += now - pLast; pLast = 0; }
          var t = Math.max(0, Math.min(1, (now - start) / ms));
          var pm = api.pieceMotion ? api.pieceMotion(effPc, t, dirM, i, REDUCE) : { u: t, arcV: Math.sin(t * Math.PI), rot: 0, sq: 0, sc: 1.08, a: 1, jx: 0, fx: null };
          var arc = pm.arcV * (size * baseArc);
          var gx = from.x + (to.x - from.x) * pm.u + pm.jx * from.cw, gy = from.y + (to.y - from.y) * pm.u;
          var rot = o.spin ? (i + t) * TAU : pm.rot;
          var scA = o.spin ? 0.96 : (1.04 * pm.sc);
          pl.anims[tIdx] = { x: gx, y: gy, liftPx: arc, sq: pm.sq, rot: rot, sc: scA, a: pm.a };
          var tyAir = gy - arc;
          if (o.sixComet && cinematicFxOn() && !REDUCE) {
            ldComet.push({ x: gx, y: tyAir, t0: now });
            if (ldComet.length > 22) ldComet.shift();
            if (Math.random() < 0.5) spawnSparks(gx, tyAir, "#fde047", 1);
          }
          if (Math.random() < (o.trail || 0.72)) spawnTrail(gx, tyAir, pl.color, pl.trail || "");
          if (!REDUCE && !ecoNow() && cinematicFxOn() && pm.fx && (pm.fx.on === "mid" || pm.fx.on === "both") && Math.random() < 0.24) {
            spawnSparks(gx, tyAir, pm.fx.cols[Math.floor(Math.random() * pm.fx.cols.length)], 1);
          }
          if (o.trail && Math.random() < 0.18) spawnSparks(gx, tyAir, "#ffffff", 2);
          if (t < 1) animFrame(tick);
          else {
            if (!o.spin) {
              stepGlows.push({ x: to.x, y: to.y, col: pl.color, t0: performance.now() });
              if (!REDUCE && !ecoNow() && cinematicFxOn() && pm.fx && (pm.fx.on === "land" || pm.fx.on === "both")) {
                spawnSparks(to.x, to.y + size * 0.012, pm.fx.cols[i % pm.fx.cols.length], lastHop ? 5 : 3);
                if (lastHop && pm.fx.stomp) microShakeEl(q(".lx-bw", host));
              } else if (steps.length > 1) spawnSparks(to.x, to.y + size * 0.015, "#ffffff", 3);
            }
            pl.tokens[tIdx] = steps[i]; i++; next();
          }
        }
        animFrame(tick);
      }
      next();
    }

    var ldBusyWatchT = 0, ldNudgeT = 0;
    function hasActiveAnims() {
      return !!(st && st.players && st.players.some(function (p) { return p && p.anims && p.anims.some(Boolean); }));
    }
    function rmUpdate(up, tries, kind, seqOverride) {
      if (!rm || !rm.F || !rm.ref) return;
      var ref0 = rm.ref, code0 = rm.code, left = tries == null ? 2 : tries;
      var seq = seqOverride || (rm._txSeq = (rm._txSeq || 0) + 1);
      if (!seqOverride && kind === "state") rm._stateSeq = seq;
      rm.F.updateDoc(ref0, up).catch(function () {
        if (left > 0 && kind !== "roll" && rm && rm.code === code0) {
          setTimeout(function () {
            if (!rm || rm.code !== code0) return;
            if (kind === "move" && (rm._stateSeq || 0) > seq) return;
            if (kind === "state" && (rm._stateSeq || 0) !== seq) return;
            rmUpdate(up, left - 1, kind, seq);
          }, left === 2 ? 650 : 1400);
        }
      });
    }
    function scheduleSyncWatch(syncId, ms) {
      if (!rm || !st || !syncId) return;
      clearTimeout(rm.syncT);
      rm.syncT = setTimeout(function () {
        if (!rm || !st || st.winner || st.waitSyncId !== syncId) return;
        if (hasActiveAnims()) { scheduleSyncWatch(syncId, 1600); return; }
        st.waitSyncId = 0; st._waitAt = 0;
        reconcileOnlineLd(true);
        updateHUD();
      }, ms || 5500);
    }
    function armBusyWatch() {
      clearTimeout(ldBusyWatchT); ldBusyWatchT = 0;
      if (!st || !st.busy || st.winner || st.paused) return;
      st._busyAt = Date.now();
      var g0 = gen, waitMs = rm ? 6500 : 9000;
      ldBusyWatchT = setTimeout(function () {
        ldBusyWatchT = 0;
        if (!st || g0 !== gen || st.winner || st.paused || !st.busy || st.pendingNudge) return;
        if (hasActiveAnims()) { armBusyWatch(); return; }
        st.busy = false; st.waitSyncId = 0; st._waitAt = 0; st._busyAt = 0; st._curRollId = 0;
        if (rm) { clearTimeout(rm.syncT); reconcileOnlineLd(true); }
        updateHUD(); drawFrame(); kickLoop();
      }, waitMs);
    }
    function checkBusyRecovery() {
      if (!st || st.winner || st.paused) return;
      if (st.busy && !st.pendingNudge && st._busyAt && (Date.now() - st._busyAt) > (rm ? 5500 : 8500)) {
        if (!hasActiveAnims()) {
          st.busy = false; st.waitSyncId = 0; st._waitAt = 0; st._busyAt = 0; st._curRollId = 0;
          if (rm) { clearTimeout(rm.syncT); reconcileOnlineLd(true); }
        }
      } else if (rm && !st.busy && st.waitSyncId && st._waitAt && (Date.now() - st._waitAt) > 3500) {
        st.waitSyncId = 0; st._waitAt = 0; st._curRollId = 0;
        clearTimeout(rm.syncT); reconcileOnlineLd(true);
      }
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
        "ld.caps": st.players.map(function (p, i) { return stat(i).cap || 0; }),
        "ld.unlocked": st.players.map(function (p) { return !!p.unlocked; }),
        "ld.revenge": st.players.map(function (p) { return { r: p.tokens.map(function (_, i) { return !!(p.revenge && p.revenge[i]); }) }; }),
        "ld.teamSwaps": st.teamSwaps ? st.teamSwaps.slice() : [1, 1],
        "ld.dice": st.dice,
        "ld.sixes": st.sixes,
        "ld.moveId": st.moveId || 0,
        "ld.msg": msg
      };
      if (st.onlineCards) {
        up["ld.cards"] = st.players.map(function (p) { var cc = p.cards || {}; return { gold: cc.gold | 0, shield: cc.shield | 0, nudge: cc.nudge | 0, freeze: cc.freeze | 0, sprint: cc.sprint | 0 }; });
        up["ld.shields"] = st.players.map(function (p) { return p.shield | 0; });
        up["ld.frozen"] = st.players.map(function (p) { return p.frozen | 0; });
      }
      if (st.cratesOn) up["ld.crates"] = (st.crates || []).slice();
      if (winnerIdx >= 0) { up.status = "finished"; up["ld.winner"] = winnerIdx; }
      rmUpdate(up, 2, "state");
    }

    var LD_SAVE_KEY = "iti_ld_save_v1";
    function ldSaveGame() {
      if (rm || !st || st.showcase || st.winner || view !== "game" || (st.busy && !st.pendingNudge)) return;
      var pnTurn = st.pendingNudge ? st.pendingNudge.turn : -1;
      var savedSixes = st.awaitMove ? Math.max(0, (st.sixes || 0) - (st.dice === 6 ? 1 : 0)) : (st.sixes || 0);
      saveJsonLS(LD_SAVE_KEY, {
        mode: cfg.mode, tournKey: st.tournKey || "", seed: st.seed || "", turbo: !!cfg.turbo, teams: !!st.teams, rush: !!st.rush, bounty: !!st.bounty, capUnlock: !!st.capUnlock, blockade: !!st.blockade, suddenDeath: !!st.suddenDeath, suddenActive: !!st.suddenActive, revenge: !!st.revenge, lastStand: !!st.lastStand, noMercy: !!st.noMercy, starWarp: !!st.starWarp, shieldSwap: !!st.shieldSwap, fogYard: !!st.fogYard, homeBounce: !!st.homeBounce, faceToFace: !!st.faceToFace, teamSwaps: st.teamSwaps ? st.teamSwaps.slice() : [1, 1], cratesOn: !!st.cratesOn, crates: (st.crates || []).slice(), diff: cfg.diff || "normal", count: st.players.length,
        players: st.players.map(function (p, idx) {
          var refSp = (st.awaitMove && st._sprintMove && idx === st.turn) ? 1 : 0;
          var c0 = p.cards ? { gold: p.cards.gold | 0, shield: p.cards.shield | 0, nudge: (p.cards.nudge | 0) + (idx === pnTurn ? 1 : 0), freeze: p.cards.freeze | 0, sprint: (p.cards.sprint | 0) + refSp } : { gold: 0, shield: 0, nudge: idx === pnTurn ? 1 : 0, freeze: 0, sprint: refSp };
          return { bid: p.bid != null ? p.bid : null, seat: p.seat, team: p.team, name: p.name, badge: p.badge || "", persona: p.persona || "", color: p.color, piece: p.piece || "", avatar: p.avatar || "", trail: p.trail || "", tokens: p.tokens.slice(), revenge: (p.revenge || []).slice(), bot: !!p.bot, shield: p.shield | 0, frozen: p.frozen | 0, done: !!p.done, pilot: !!p.pilot, pts: p.pts || 0, unlocked: !!p.unlocked, lastDice: Math.min(6, p.lastDice || 1), cards: c0 };
        }),
        turn: st.turn, dice: Math.min(6, st.dice || 6), sixes: savedSixes, turns: st.turns || 0,
        force: st.force || 0, nudgeArmed: pnTurn >= 0 ? false : !!st.nudgeArmed, sprintArmed: !!st.sprintArmed, undos: st.undos == null ? 3 : st.undos,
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
      cfg.mode = sv.mode || "ai"; cfg.turbo = !!sv.turbo; cfg.teams = !!sv.teams; cfg.rush = !!sv.rush; cfg.bounty = !!sv.bounty; cfg.capUnlock = !!sv.capUnlock; cfg.blockade = !!sv.blockade; cfg.suddenDeath = !!sv.suddenDeath; cfg.revenge = !!sv.revenge; cfg.lastStand = !!sv.lastStand; cfg.noMercy = !!sv.noMercy; cfg.starWarp = !!sv.starWarp; cfg.shieldSwap = !!sv.shieldSwap; cfg.fogYard = !!sv.fogYard; cfg.homeBounce = !!sv.homeBounce; cfg.faceToFace = !!sv.faceToFace; cfg.crates = !!sv.cratesOn; cfg.diff = sv.diff || "normal"; cfg.count = sv.players.length; sv.players.forEach(function (sp0, si0) { if (si0 < 4) { cfg.names[si0] = sp0.name || cfg.names[si0]; if (cfg.mode === "local") cfg.localBots[si0] = !!sp0.bot; } });
      var pls = sv.players.map(function (p) {
        var c = p.cards || {};
        return { bid: p.bid != null ? p.bid : undefined, seat: p.seat, team: p.team != null ? p.team : (p.seat % 2), name: p.name, badge: p.badge || "", persona: p.persona || "", color: p.color, piece: p.piece || "", avatar: p.avatar || "", trail: p.trail || "", tokens: (p.tokens || [-1, -1]).slice(), revenge: (p.revenge || []).slice(), bot: !!p.bot, anims: [], shield: p.shield | 0, frozen: p.frozen | 0, done: !!p.done, pilot: !!p.pilot, pts: p.pts || 0, unlocked: !!p.unlocked, lastDice: p.lastDice || 1, cards: { gold: c.gold | 0, shield: c.shield | 0, nudge: c.nudge | 0, freeze: c.freeze | 0, sprint: c.sprint | 0 } };
      });
      var ord = (sv.order || []).map(function (i) { return pls[i]; }).filter(Boolean);
      st = {
        players: pls, tournKey: sv.tournKey || "", seed: sv.seed || "", rng: sv.seed ? makeMatchRng(sv.seed) : null, teams: !!sv.teams, rush: !!sv.rush, bounty: !!sv.bounty, capUnlock: !!sv.capUnlock, blockade: !!sv.blockade, suddenDeath: !!sv.suddenDeath, suddenActive: !!sv.suddenActive, revenge: !!sv.revenge, lastStand: !!sv.lastStand, noMercy: !!sv.noMercy, starWarp: !!sv.starWarp, shieldSwap: !!sv.shieldSwap, fogYard: !!sv.fogYard, homeBounce: !!sv.homeBounce, faceToFace: !!sv.faceToFace, teamSwaps: Array.isArray(sv.teamSwaps) ? sv.teamSwaps.slice() : [1, 1], cratesOn: !!sv.cratesOn, crates: Array.isArray(sv.crates) ? sv.crates.slice() : [], stats: sv.stats || [], t0: sv.t0 || Date.now(), introT0: 0,
        feedTxt: "▶ Match resumed!", turn: Math.min(sv.turn || 0, pls.length - 1), dice: sv.dice || 6, sixes: sv.sixes || 0, turns: sv.turns || 0,
        force: sv.force || 0, nudgeArmed: !!sv.nudgeArmed, sprintArmed: !!sv.sprintArmed, undos: sv.undos == null ? 3 : sv.undos,
        moveId: 0, busy: false, awaitMove: false, validTokens: [], winner: null, order: ord,
        msg: sv.msg || turnTxt(pls[sv.turn || 0].name)
      };
      if (st.players[st.turn] && st.players[st.turn].done) { st.turn = finNext(st, st.turn); st.msg = turnTxt(st.players[st.turn].name); }
      preloadPlayerPieces(pls); preloadPlayerAvatars(pls); particles = []; ldTexts = []; stepGlows = []; fxCards = []; ldCastFxs = []; ldSlashes = []; ldComet = []; ldHitstopUntil = 0; ldCamReset(); view = "game"; render();
    }

    function endTurn(bonus, isActor) {
      if (!st || st.winner) return;
      clearTimeout(ldBusyWatchT); ldBusyWatchT = 0; clearPilot();
      st.busy = false; st._busyAt = 0; st._curRollId = 0; st._flashId = (st._flashId || 0) + 1; st.awaitMove = false; st.validTokens = []; st._camZoom = false;
      var prevTurn = st.turn;
      var nextTurn = (bonus && !st.players[st.turn].done) ? st.turn : finNext(st, st.turn);
      if (!bonus) {
        st.sixes = 0; st.turns = (st.turns || 0) + 1;
        if ((!rm || isActor) && st.turns % 12 === 0) comeback();
        if ((!rm || isActor) && st.cratesOn && st.crates && st.crates.length < 2 && st.turns % 6 === 0) {
          st.crates = ldSpawnCrates(st.crates, st.players, Math.min(2, st.crates.length + 1));
        }
        if (st.suddenDeath && !st.suddenActive && st.turns >= SUDDEN_TURN) {
          st.suddenActive = true;
          toast("💀 SUDDEN DEATH!", "#ef4444");
          ldPop("💀 SAFE STARS GONE!", size / 2, size * 0.62, "#fca5a5", 1600);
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
          var vWinR = playVoice("win", 0, { priority: true }); playSfx("win", 0, { stinger: !!vWinR });
          spawnConfetti(size / 2, size * 0.6, 26);
          later(function () { celebrateWin(bestP, 1, st.teams ? ("⚡ TEAM " + (bestP.team === 0 ? "A" : "B") + " WINS!") : "⚡ TIME UP · WINNER!"); }, 180);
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
      var skippedNames = [];
      if (!bonus) {
        var fGuard = 0;
        while (fGuard++ < st.players.length && st.players[nextTurn] && st.players[nextTurn].frozen > 0 && !st.players[nextTurn].done) {
          var fPl = st.players[nextTurn];
          fPl.frozen--;
          skippedNames.push(fPl.name);
          if (size) {
            spawnRing(size / 2, size / 2, "#22d3ee", size * 0.3);
            spawnSparks(size / 2, size / 2, "#cffafe", 16);
            ldPop("❄️ " + fPl.name.toUpperCase() + " FROZEN!", size / 2, size * 0.34, "#67e8f9", 1300, { banner: true });
          }
          playSfx("freeze", ldSeatPan(fPl.seat)); vibrate("freeze");
          feed("❄️ " + fPl.name + " was frozen and skipped a turn!");
          nextTurn = finNext(st, nextTurn);
        }
      }
      var msg = (bonus && !st.players[st.turn].done) ? (st.players[st.turn].name + " gets a bonus roll!") : (skippedNames.length ? ("❄️ " + skippedNames.join(", ") + " skipped · " + turnTxt(st.players[nextTurn].name)) : turnTxt(st.players[nextTurn].name));
      st.turn = nextTurn; if (!bonus && st.players[nextTurn].shield > 0) st.players[nextTurn].shield--;
      setMsg(msg);
      var isMyTurn = rm ? (!rm.spectator && st.players[nextTurn].uid === rm.uid) : !st.players[nextTurn].bot;
      if (!bonus && isMyTurn) { playSfx("turn"); vibrate("turn"); }
      if (!bonus && ldIsLocal() && prevTurn !== nextTurn && !st.players[nextTurn].bot && !st.players[nextTurn].pilot) {
        var topFlip = !!(st.faceToFace && host && q("#ld-chip-" + nextTurn, host) && q("#ld-chip-" + nextTurn, host).closest(".lx-tcell"));
        showHandoffBanner(q(".lx-bw", host), st.players[nextTurn].name, st.players[nextTurn].color, topFlip);
      } else if (!bonus && isMyTurn && !ldIsLocal()) {
        toast("🎲 YOUR TURN", st.players[nextTurn].color, true);
      }
      if (rm && isActor) pushOnlineState(nextTurn, -1, msg);
      ldSaveGame();
      st._turnSpentCard = null;
      if (rm && rm.pending && rm.pending.length) {
        var qmv = rm.pending.shift();
        if (qmv._skip) playRemoteLdSkip(qmv);
        else playRemoteLdMove(qmv);
        drawFrame(); kickLoop();
        return;
      }
      if (rm && !isActor) {
        var rld0 = rm.data && rm.data.ld;
        if (st.waitSyncId && rld0 && ((rld0.moveId || 0) >= st.waitSyncId || (rld0.turns || 0) > (st.turns || 0) || (rld0.turn === st.turn && st.players[st.turn] && st.players[st.turn].uid === rm.uid))) {
          st.waitSyncId = 0; st._waitAt = 0; clearTimeout(rm.syncT);
        } else if (st.waitSyncId) {
          scheduleSyncWatch(st.waitSyncId, 1800);
        }
        reconcileOnlineLd(false);
      }
      updateHUD(); drawFrame(); kickLoop();
      if (!rm) maybeBot();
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
      if (rm && document.hidden) { finish(); return; }
      function tick(now) {
        if (!st || g !== gen) return;
        if (rm && document.hidden) { finish(); return; }
        if (st.paused) { if (pLast) t0 += now - pLast; pLast = now; animFrame(tick); return; }
        if (pLast) { t0 += now - pLast; pLast = 0; }
        var el = Math.max(0, now - t0), px, py, rot, sc, lift = 0, sq = 0;
        if (el < d1) {
          var u = el / d1, dist = ease(u) * total, j = 0, acc = 0;
          while (j < segs.length - 1 && acc + segs[j] < dist) { acc += segs[j]; j++; }
          var f = segs[j] ? Math.min(1, Math.max(0, (dist - acc) / segs[j])) : 0;
          px = pts[j].x + (pts[j + 1].x - pts[j].x) * f; py = pts[j].y + (pts[j + 1].y - pts[j].y) * f;
          lift = Math.sin(u * Math.PI) * size * 0.022;
          rot = ease(u) * TAU * 1.6; sc = 1 + 0.1 * Math.sin(u * Math.PI);
          if (Math.random() < 0.55) spawnTrail(px, py - lift, pl.color);
          if (Math.random() < 0.12) spawnSparks(px, py - lift, "#ffffff", 2);
        } else {
          var t = Math.min(1, (el - d1) / d2), a = pts[n - 1], e2 = 1 - Math.pow(1 - t, 3);
          px = a.x + (yp.x - a.x) * e2; py = a.y + (yp.y - a.y) * e2;
          lift = Math.sin(t * Math.PI) * size * 0.09;
          rot = TAU * 1.6 + e2 * TAU * 0.4; sc = 1 + 0.12 * Math.sin(t * Math.PI);
          sq = t > 0.8 ? 0.16 * Math.sin(((t - 0.8) / 0.2) * Math.PI) : 0;
          if (Math.random() < 0.7) spawnTrail(px, py - lift, pl.color);
          if (t >= 1) { finish(); return; }
        }
        pl.anims[tIdx] = { x: px, y: py, liftPx: lift, sq: sq, rot: rot, sc: sc };
        animFrame(tick);
      }
      animFrame(tick);
    }

    function executeTokenMove(pIdx, tIdx, dice, isActor, natSixArg) {
      var pl = st.players[pIdx], cur = pl.tokens[tIdx];
      var isNatSix = natSixArg != null ? !!natSixArg : (dice === 6 && !st._sprintMove);
      if (!rm && !pl.bot && cfg.mode === "ai") {
        var spC = st._turnSpentCard;
        var snapCards = st.players.map(function (p, ci) {
          if (!p.cards) return null;
          var copy = { gold: p.cards.gold | 0, shield: p.cards.shield | 0, nudge: p.cards.nudge | 0, freeze: p.cards.freeze | 0, sprint: p.cards.sprint | 0 };
          if (spC && ci === pIdx) {
            if (spC.gold) copy.gold++;
            if (spC.nudge) copy.nudge++;
            if (spC.sprint) copy.sprint++;
          }
          return copy;
        });
        st.snap = { tk: st.players.map(function (p) { return p.tokens.slice(); }), rev: st.players.map(function (p) { return (p.revenge || []).slice(); }), tsw: st.teamSwaps ? st.teamSwaps.slice() : [1, 1], stats: JSON.stringify(st.stats || []), pi: pIdx, cards: JSON.stringify(snapCards), sh: st.players.map(function (p) { return p.shield || 0; }), frz: st.players.map(function (p) { return p.frozen || 0; }), pts: st.players.map(function (p) { return p.pts || 0; }), unl: st.players.map(function (p) { return !!p.unlocked; }), dn: st.players.map(function (p) { return !!p.done; }), ord: (st.order || []).map(function (p) { return st.players.indexOf(p); }), sx: Math.max(0, (st.sixes || 0) - (isNatSix ? 1 : 0)), turns: st.turns || 0, sdAct: !!st.suddenActive, cr: (st.crates || []).slice() };
      }
      st._turnSpentCard = null; st._sprintMove = false;
      stat(pIdx).moves++; if (isNatSix) stat(pIdx).six++;
      st.awaitMove = false; st.validTokens = []; st.busy = true; armBusyWatch(); updateHUD();

      var path = ldMovePath(pl, cur, dice, tIdx, isNatSix || dice === 5) || [cur < 0 ? 0 : Math.min(56, cur + dice)];
      var entering = cur < 0, isStarWarp = !entering && isNatSix && path.length === 1 && nextSafeStarStep(pl, cur) === path[0];
      var bouncedHome = !!(st.homeBounce && canEnterHome(pl) && !entering && cur !== 57 && cur + dice > 56 && path[path.length - 1] < 56);
      var usedRevenge = entering && dice === 5 && !!(st.revenge && pl.revenge && pl.revenge[tIdx]);
      var usedLastStand = entering && dice === 5 && !usedRevenge && isLastStand(pl);
      var wrappedLock = !entering && !st.bounty && !canEnterHome(pl) && ((cur === 57 ? 51 : cur) + dice > 50);
      var destPlan = path[path.length - 1], willCap = false, cm0 = camModeNow();
      if (isTrackStep(destPlan)) {
        var sqPlan = trackIdx(pl.seat, destPlan);
        if (!isSafeSq(sqPlan)) {
          for (var co = 0; co < st.players.length && !willCap; co++) {
            if (co === pIdx) continue;
            var cop = st.players[co];
            if (st.teams && cop.team === pl.team) continue;
            for (var cot = 0; cot < cop.tokens.length; cot++) {
              var oStP = cop.tokens[cot];
              var sameTr = isTrackStep(oStP) && trackIdx(cop.seat, oStP) === sqPlan;
              var snipeP = !!(st.noMercy && !st.bounty && trackIdx(cop.seat, 50) === sqPlan && oStP === 51);
              if (sameTr || snipeP) { willCap = true; break; }
            }
          }
        }
      }
      var isSpecialMove = entering || isStarWarp || destPlan === 56 || willCap, isBigRoll = dice >= 4;
      ldCam.hold = null;
      st._camZoom = cm0 === "all" || (cm0 === "big" && (isBigRoll || isSpecialMove)) || (cm0 === "special" && isSpecialMove);
      st._camScale = isSpecialMove ? 1.42 : (dice === 6 ? 1.38 : 1.32);
      animateHop(pl, tIdx, path, function () {
        var dest = pl.tokens[tIdx], bonus = isNatSix, lp = tokenCoords(pl.seat, tIdx, dest, size), caps = [];
        spawnRing(lp.x, lp.y, pl.color, size * 0.07);
        if (entering) {
          if (pl.revenge) pl.revenge[tIdx] = false;
          addPts(pl, 5, lp.x, lp.y, "🚀"); ldCamFocus(lp.x, lp.y, 1.38, 520);
          if (usedRevenge) { ldPop("🔥 REVENGE EXIT!", lp.x, lp.y - size * 0.06, "#fb923c", 1150); feed("🔥 " + pl.name + " re-deployed with Revenge (5)!"); }
          else if (usedLastStand) { ldPop("⚡ LAST STAND!", lp.x, lp.y - size * 0.06, "#fde047", 1150); feed("⚡ " + pl.name + " deployed with Last-Stand Boost!"); }
          else feed("🚀 " + pl.name + " deploys a piece");
          spawnSparks(lp.x, lp.y, usedRevenge ? "#f97316" : pl.color, 16); spawnRing(lp.x, lp.y, "#ffffff", size * 0.11); playSfx("six", ldPan(lp.x, lp.y, 0.45)); if (!pl.bot) vibrate("deploy");
        }
        else if (isStarWarp) {
          addPts(pl, 12, lp.x, lp.y, "✨"); ldCamFocus(lp.x, lp.y, 1.42, 650);
          spawnRing(lp.x, lp.y, "#c084fc", size * 0.15); spawnSparks(lp.x, lp.y, "#e879f9", 22);
          ldPop("✨ STAR WARP!", lp.x, lp.y - size * 0.06, "#e9d5ff", 1150); toast("✨ SAFE-STAR WARP!", "#a855f7");
          feed("✨ " + pl.name + " warped straight to the next Safe Star!"); playSfx("warp", ldPan(lp.x, lp.y, 1.1)); if (!pl.bot) vibrate("card");
        }
        else { addPts(pl, dice); }
        if (bouncedHome) { spawnRing(lp.x, lp.y, "#38bdf8", size * 0.13); ldPop("↩️ BOUNCE!", lp.x, lp.y - size * 0.06, "#7dd3fc", 1100); playSfx("refund", ldPan(lp.x, lp.y, 0.4)); feed("↩️ " + pl.name + " over-rolled and rebounded in the Home Lane!"); }
        if (wrappedLock) { ldPop("🔒 CAPTURE TO UNLOCK!", lp.x, lp.y - size * 0.06, "#fca5a5", 1150); feed("🔒 " + pl.name + " needs a capture to enter Home!"); }
        if (dest === 56) {
          addPts(pl, 50, lp.x, lp.y, "🏠");
          ldCamFocus(lp.x, lp.y, 1.46, 950);
          bonus = true; stat(pIdx).home++; if (!rm || isActor) giveCard(pl, 0, lp); var vHmL = playVoice("home", ldPan(lp.x, lp.y)); playSfx("home", ldPan(lp.x, lp.y, 1.25), { stinger: !!vHmL }); playCrowd("cheer", ldPan(lp.x, lp.y)); feed("🏠 " + pl.name + " gets a piece home (" + pl.tokens.filter(function (v) { return v === 56; }).length + "/" + pl.tokens.length + ")");
          spawnSparks(lp.x, lp.y, pl.color, 24); spawnRing(lp.x, lp.y, "#fde047", size * 0.16); spawnConfetti(lp.x, lp.y, 28);
          ldPop("🏠 HOME!", lp.x, lp.y - size * 0.05, "#fde047", 1200);
          vibrate([40, 40, 70, 40, 120]);
        } else if (isTrackStep(dest)) {
          var tSq = trackIdx(pl.seat, dest);
          if (isSafeSq(tSq) && !entering) { addPts(pl, 5, lp.x, lp.y, "⭐"); spawnSparks(lp.x, lp.y, "#fde047", 12); spawnRing(lp.x, lp.y, "#fde047", size * 0.09); if (!pl.bot) vibrate("safe"); }
          if (st.crates && st.crates.indexOf(tSq) >= 0) {
            st.crates.splice(st.crates.indexOf(tSq), 1);
            playSfx("card", ldPan(lp.x, lp.y, 0.85)); vibrate("card");
            spawnRing(lp.x, lp.y, "#c084fc", size * 0.14); spawnSparks(lp.x, lp.y, "#fde047", 20);
            var cTotL = pl.cards ? ((pl.cards.gold | 0) + (pl.cards.shield | 0) + (pl.cards.nudge | 0) + (pl.cards.freeze | 0) + (pl.cards.sprint | 0)) : 0;
            var ldOuts = [];
            if (ldCardsOn() && cTotL < 6) ldOuts.push("card");
            ldOuts.push("shield", "bonus");
            if (st.rush) ldOuts.push("rush");
            var seedCL = ((st.moveId || 0) + tSq * 31 + pIdx * 7) >>> 0;
            var lPick = ldOuts[rm ? (seedCL % ldOuts.length) : Math.floor(Math.random() * ldOuts.length)];
            if (lPick === "shield" && pl.shield > 0) lPick = "bonus";
            if (lPick === "card" && ((!rm || isActor) ? giveCard(pl, 0, lp) : true)) { ldPop("🎁 +1 CARD!", lp.x, lp.y - size * 0.06, "#e9d5ff", 1100); }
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
                var oStep = op.tokens[ot];
                var onSameTrack = isTrackStep(oStep) && trackIdx(op.seat, oStep) === tSq;
                var isSnipe = !!(st.noMercy && !st.bounty && trackIdx(op.seat, 50) === tSq && oStep === 51);
                if (onSameTrack || isSnipe) {
                  var hitPos = tokenCoords(op.seat, ot, oStep, size);
                  if (op.shield > 0 && !isSnipe) {
                    if (!shDeflected) {
                      shDeflected = true;
                      /* Shield Deflect FX (once per shielded rival even if stacked) */
                      ldCamFocus(hitPos.x, hitPos.y, 1.46, 900);
                      spawnRing(hitPos.x, hitPos.y, "#38bdf8", size * 0.16); spawnRing(hitPos.x, hitPos.y, "#ffffff", size * 0.1);
                      spawnSparks(hitPos.x, hitPos.y, "#7dd3fc", 22);
                      ldPop("🛡️ BLOCKED!", hitPos.x, hitPos.y - size * 0.05, "#7dd3fc", 1150);
                      toast("🛡️ SHIELD BLOCKED!", "#38bdf8"); playSfx("block", ldPan(hitPos.x, hitPos.y, 0.7)); playVoice("shield_block", ldPan(hitPos.x, hitPos.y, 0.7), { priority: true }); vibrate("block");
                      feed("🛡️ " + op.name + "'s Shield deflected " + pl.name + "!");
                    }
                  } else {
                    ldCamFocus(hitPos.x, hitPos.y, 1.48, 950);
                    caps.push({ op: op, ot: ot, from: oStep === 51 ? 50 : oStep, snipe: isSnipe }); bonus = true; stat(pIdx).cap++; stat(o).lost++; addPts(pl, isSnipe ? 35 : 25, hitPos.x, hitPos.y, isSnipe ? "🎯" : "⚔️");
                    if (st.revenge) { op.revenge = op.revenge || []; op.revenge[ot] = true; }
                    if (isSnipe) {
                      ldPop("🎯 HOME-LANE SNIPE!", hitPos.x, hitPos.y - size * 0.09, "#fca5a5", 1350);
                      toast("🎯 NO-MERCY SNIPE!", "#dc2626");
                      feed("🎯 NO MERCY! " + pl.name + " sniped " + op.name + " at the Home gate!");
                    }
                    if (st.capUnlock && !pl.unlocked) {
                      pl.unlocked = true;
                      if (st.teams) st.players.forEach(function (tm) { if (tm.team === pl.team) tm.unlocked = true; });
                      ldPop("🔓 HOME UNLOCKED!", size / 2, size * 0.36, "#4ade80", 1450);
                      feed("🔓 " + pl.name + " unlocked their Home Lane!");
                    }
                    if (!rm || isActor) giveCard(pl, 0, hitPos);
                    playSfx("capture", ldPan(hitPos.x, hitPos.y, 0.45));
                    spawnSparks(hitPos.x, hitPos.y, op.color, 30); spawnRing(hitPos.x, hitPos.y, "#ffffff", size * 0.16); spawnRing(hitPos.x, hitPos.y, op.color, size * 0.11);
                    var capPc = pl.piece || (api.getPiece ? api.getPiece() : C.P.piece);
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
          if (caps.some(function (cc) { return cc.from >= 38; })) playCrowd("gasp", ldPan(lp.x, lp.y));
          if (caps.length >= 2) {
            playCrowd("cheer", ldPan(lp.x, lp.y)); playVoice("double_ko", ldPan(lp.x, lp.y, 1.3), { priority: true });
            var streakTxt = caps.length === 2 ? "🔥 DOUBLE KO!" : (caps.length === 3 ? "⚡ TRIPLE KO!" : "💥 MEGA KO ×" + caps.length + "!");
            ldPop(streakTxt, size / 2, size * 0.34, "#fde047", 1550, { banner: true, fsz: Math.max(16, Math.round(size * 0.062)) });
            toast(streakTxt, "#f97316");
            feed(streakTxt + " " + pl.name + " wiped out " + caps.length + " rival pieces in one strike!");
            spawnConfetti(lp.x, lp.y, 18);
            spawnRing(lp.x, lp.y, "#fde047", size * 0.22);
            playSfx("home", ldPan(lp.x, lp.y, 1.25));
          }
          else { playVoice("capture", ldPan(lp.x, lp.y, 0.5)); }
          /* brief capture hitstop, then captured pieces spin & retrace home */
          var left = caps.length;
          later(function () {
            if (caps.length === 1) { st._camZoom = camModeNow() !== "off"; st._camScale = 1.38; }
            else { st._camZoom = false; ldCam.hold = null; }
            caps.forEach(function (c) {
              var retP = tokenCoords(c.op.seat, c.ot, c.from, size); playSfx("move", ldPan(retP.x, retP.y));
              animateReturn(c.op, c.ot, c.from, function () {
                var yp = tokenCoords(c.op.seat, c.ot, -1, size);
                spawnRing(yp.x, yp.y, c.op.color, size * 0.1); spawnRing(yp.x, yp.y, "#ffffff", size * 0.06); spawnSparks(yp.x, yp.y, c.op.color, 16);
                if (--left === 0) {
                  updateHUD();
                  if (st.bounty && bountyKOsOf(pIdx) >= BOUNTY_GOAL) {
                    if (st.teams) st.winTeam = pl.team;
                    st.winner = pl; st.busy = false; if (!rm) ldClearSave();
                    var vWinB = playVoice("win", 0, { priority: true }); playSfx("win", 0, { stinger: !!vWinB }); playCrowd("cheer");
                    spawnConfetti(size / 2, size * 0.6, 32);
                    later(function () { celebrateWin(pl, 1, st.teams ? ("⚔️ TEAM " + (pl.team === 0 ? "A" : "B") + " BOUNTY WIN!") : "⚔️ BOUNTY CHAMPION!"); }, 180);
                    later(function () { fireworks(pl); }, 420);
                    vibrate([40, 40, 80, 40, 160]);
                    if (rm && isActor) pushOnlineState(st.turn, pIdx, "⚔️ " + pl.name + " reached " + BOUNTY_GOAL + " KOs and won Bounty Hunt!");
                    updateHUD(); drawFrame(); kickLoop();
                    later(function () { view = "result"; render(); }, 4600);
                    return;
                  }
                  endTurn(bonus, isActor);
                }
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
          st.winner = pl; st.busy = false; if (!rm) ldClearSave(); var vWinL = playVoice("win", 0, { priority: true }); playSfx("win", 0, { stinger: !!vWinL });
          spawnConfetti(size / 2, size * 0.6, 24); spawnConfetti(size * 0.2, size * 0.7, 6); spawnConfetti(size * 0.8, size * 0.7, 6);
          var placeNum = (st.order ? st.order.length : 0) + 1;
          later(function () { celebrateWin(pl, placeNum); }, 180); later(function () { fireworks(pl); }, 420);
          vibrate([40, 40, 80, 40, 160]);
          if (rm && isActor) pushOnlineState(st.turn, pIdx, st.teams ? ("Team " + (pl.team === 0 ? "A" : "B") + " wins!") : (pl.name + " wins!"));
          kickLoop();
          if (!rm && !st.showcase && !st.teams && !st.rush && st.players.length >= 3 && finRecord(st, pl)) { updateHUD(); later(ldFinShow, api.dur(2600)); return; }   /* offer: keep playing for the next places */
          later(function () { view = "result"; render(); }, 5500);   /* fixed wait so the celebration is always seen */
          return;
        }
        endTurn(bonus, isActor);
      }, entering ? { ms: 330, arc: 0.1, sixComet: dice === 6 } : (isStarWarp ? { ms: 380, arc: 0.15, sixComet: true } : (dice === 6 ? { sixComet: true } : null)));
    }

    function ldFinShow() { if (!st || !host || view !== "game") return; st.finPanel = true; var w = q(".lx-bw", host); if (w && !q(".lx-fin", w)) w.appendChild(finPanel("ld", st)); }
    function ldFinContinue() {
      if (!st || !st.order || !st.order.length) return;
      var w = q(".lx-fin", host); if (w) w.remove();
      var nb = q(".lx-nudge-bar", host); if (nb) nb.remove();
      gen++; ldCastFxs = []; ldCam.hold = null; st._camZoom = false;
      var pl = st.order[st.order.length - 1]; st.finPanel = false; st.winner = null; st.busy = false; st.awaitMove = false; st.validTokens = []; st.sixes = 0; st.force = 0; st.nudgeArmed = false; st.sprintArmed = false; st._sprintMove = false; st.pendingNudge = null; st.pendingFreeze = null; st.snap = null;
      st.turn = finNext(st, st.players.indexOf(pl)); setMsg(turnTxt(st.players[st.turn].name));
      ldSaveGame(); updateHUD(); drawFrame(); kickLoop(); if (!rm) maybeBot();
    }
    function ldFinEnd() { if (!st) return; st.finPanel = false; ldNudge(-1); view = "result"; render(); }

    function celebrateWin(pl, place, customHead) {
      var cols = [pl.color, "#fde047", "#ffffff", "#38bdf8", "#f472b6"], i, pNum = place || 1;
      var wHead = customHead || ((st && st.teams) ? ("🏆 TEAM " + (pl.team === 0 ? "A" : "B") + " WINS!") : (pNum === 2 ? "🥈 2ND PLACE!" : (pNum === 3 ? "🥉 3RD PLACE!" : "🏆 WINNER!")));
      var wSub = (st && st.teams) ? st.players.filter(function (pp) { return pp.team === pl.team; }).map(function (pp) { return pp.name; }).join(" & ") : pl.name;
      flash("#fde047");
      if (size) {
        ldPop(wHead, size * 0.5, size * 0.41, "#fde047", 3600, { banner: true, win: true, fsz: Math.max(18, Math.round(size * 0.072)) });
        ldPop(wSub, size * 0.5, size * 0.56, "#ffffff", 3600, { banner: true, win: true, fsz: Math.max(14, Math.round(size * 0.048)) });
        spawnRing(size * 0.5, size * 0.5, "#fde047", size * 0.42);
        spawnSparks(size * 0.5, size * 0.5, "#fde047", 24);
      }
      pl.tokens.forEach(function (v, t) {
        var hp = tokenCoords(pl.seat, t, 56, size);
        for (var r = 0; r < 2; r++) (function (r) { later(function () { spawnRing(hp.x, hp.y, pl.color, size * (0.1 + r * 0.06)); if (r === 0 && t % 2 === 0) spawnSparks(hp.x, hp.y, cols[1], 8); }, r * 300 + t * 140); })(r);
      });
      for (i = 0; i < 8; i++) (function (i) { later(function () {
        var x = size * (0.16 + Math.random() * 0.68), y = size * (0.16 + Math.random() * 0.68);
        spawnSparks(x, y, cols[i % cols.length], 12); spawnRing(x, y, cols[(i + 1) % cols.length], size * 0.14);
        if (i % 2 === 0) playSfx("home", ldPan(x, y, 1.65));
        if (i === 0 || i === 4) vibrate(28);
      }, 240 + i * 380); })(i);
      kickLoop();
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
function adaptiveTier() {
  var L = lifeLoad(), st0 = L.streak | 0, wr = L.games >= 4 ? (L.wins / L.games) : 0;
  if (st0 >= 4 || (L.games >= 6 && wr >= 0.72 && st0 >= 2)) return "insane";
  if (st0 >= 2 || (L.games >= 4 && wr >= 0.55)) return "hard";
  if (st0 >= 1 || L.games >= 3) return "normal";
  return "easy";
}
function effBotDiff() {
  return cfg.diff === "adaptive" ? adaptiveTier() : (cfg.diff || "normal");
}
function scoreMove(pl, t, dice, allowYard) {
  var cur = pl.tokens[t], dest = ldDestStep(pl, cur, dice, t, allowYard), sc = 0, why = "", safe = false;
  var prs = pl && pl.bot ? (pl.persona || "") : "";
  var didBounce = !!(st && st.homeBounce && canEnterHome(pl) && cur >= 0 && cur !== 57 && cur + dice > 56 && dest < 56);
  if (dest === 56) { sc += (prs === "sprinter" ? 145 : 100); why = "finish a piece"; }
  else if (isTrackStep(dest)) {
    var sq = trackIdx(pl.seat, dest); safe = isSafeSq(sq);
    if (!safe) st.players.forEach(function (o) {
      if (o === pl || (st.teams && o.team === pl.team)) return;
      o.tokens.forEach(function (s) {
        var hitSame = isTrackStep(s) && trackIdx(o.seat, s) === sq;
        var hitSnipe = !!(st.noMercy && !st.bounty && trackIdx(o.seat, 50) === sq && s === 51);
        if ((hitSame && !(o.shield > 0)) || hitSnipe) {
          sc += (st.bounty ? 150 : (st.capUnlock && !pl.unlocked ? 120 : 80)) + (prs === "hunter" ? 55 : 0) + (hitSnipe ? (prs === "hunter" ? 55 : 35) : 0) + (s === 57 ? 51 : s) * 0.5;
          why = hitSnipe ? "snipe at Home gate" : "capture an opponent";
        } else if ((st.bounty || prs === "hunter") && isTrackStep(s)) {
          var dCh = (trackIdx(o.seat, s) - sq + 52) % 52;
          if (dCh >= 1 && dCh <= 6 && !isSafeSq(trackIdx(o.seat, s))) sc += (prs === "hunter" ? 34 : 26);
        }
      });
    });
    if (cur >= 0 && dice === 6 && allowYard !== false && nextSafeStarStep(pl, cur) === dest) {
      sc += 42; why = why || "warp to the next Safe Star";
    }
    if (st.blockade && START_IDX.indexOf(sq) < 0 && !isSafeSq(sq)) {
      var hasAlly = pl.tokens.some(function (s, idx2) { return idx2 !== t && isTrackStep(s) && trackIdx(pl.seat, s) === sq; }) ||
        (st.teams && st.players.some(function (tm) { return tm !== pl && tm.team === pl.team && tm.tokens.some(function (s) { return isTrackStep(s) && trackIdx(tm.seat, s) === sq; }); }));
      if (hasAlly) { sc += (prs === "fortress" ? 52 : 24); why = why || "form a blockade"; }
    }
    if (st.crates && st.crates.indexOf(sq) >= 0) { sc += 22; why = why || "grab a mystery crate"; }
    if (safe) { sc += (prs === "fortress" ? 48 : 28); why = why || "land on a safe square"; }
    else sc -= (prs === "fortress" ? 30 : (prs === "hunter" ? 11 : 18)) * threat(pl, sq);
  } else {
    sc += didBounce ? -12 : (prs === "sprinter" ? 55 : 35);
    if (didBounce) why = why || "rebound in Home Lane";
  }
  if (cur < 0) { sc += (prs === "sprinter" ? 22 : 30); why = why || "bring a piece out"; }
  else if (isTrackStep(cur) && !isSafeSq(trackIdx(pl.seat, cur)) && threat(pl, trackIdx(pl.seat, cur)) > 0) { sc += (prs === "fortress" ? 34 : 22); why = why || "escape danger"; }
  var progW = prs === "sprinter" ? 0.95 : 0.25;
  return { sc: sc + stepProg(dest) * progW, why: why };
}
function bestMove(pl, valid, dice, allowYard) {
  var b = null;
  valid.forEach(function (t) { var m = scoreMove(pl, t, dice, allowYard); if (!b || m.sc > b.sc) { b = m; b.t = t; } });
  return b;
}
function pickBestBotToken(pl, valid, dice, allowYard) {
  var dEff = effBotDiff();
  if (Math.random() < ({ easy: 0.45, normal: 0.08, hard: 0.02, insane: 0 })[dEff]) return valid[Math.floor(Math.random() * valid.length)];   /* bots stay beatable */
  return bestMove(pl, valid, dice, allowYard).t;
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
  var h = '<div class="arc-res-card"><div class="arc-res-hd"><span>📊 Match Stats</span><span style="opacity:.8">⏱ ' + Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2) + ' · ' + mv + ' moves</span></div>';
  st.players.forEach(function (p, i) {
    var s = stat(i), isMvp = sc(mvp) > 0 && i === mvp;
    h += '<div class="arc-res-row' + (isMvp ? " mvp" : "") + '"><span style="color:' + p.color + ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0">● ' + esc(p.name) + (isMvp ? '<span class="arc-mvp-tag">⭐ MVP</span>' : '') + '</span><span style="flex:none">⚔️ ' + s.cap + ' &nbsp;🎲 ' + s.six + ' &nbsp;🏠 ' + s.home + '</span></div>';
  });
  h += '</div>';
  if (!st.srd) { st.srd = 1; var wtS = st.teams ? (st.winTeam != null ? st.winTeam : ranked[0].team) : -1; var wn = st.teams ? ("Team " + (wtS === 0 ? "A" : "B")) : ranked[0].name; cfg.series = cfg.series || {}; cfg.series[wn] = (cfg.series[wn] || 0) + 1; cfg.series._n = (cfg.series._n || 0) + 1; }
  if (cfg.series && cfg.series._n > 1) {
    var S0 = cfg.series, ks0 = Object.keys(S0).filter(function (k) { return k !== "_n"; });
    h += '<div class="arc-res-card" style="text-align:center"><div style="font-size:10.5px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#fde68a">🏅 Series · Game ' + S0._n + '</div><div style="font-size:16px;font-weight:900;margin-top:4px;color:#fff">' + ks0.map(function (k) { return esc(k) + " " + S0[k]; }).join(" &nbsp;–&nbsp; ") + '</div></div>';
  }
  if (me >= 0) {
    var xL = xpBar(life);
    h += '<div class="arc-res-card"><div class="arc-res-hd"><span>⭐ Lv ' + xL.lv + ' · ' + TITLES[Math.min(TITLES.length - 1, xL.lv - 1)] + '</span>' +
      (st.xpGain || st.lvUp ? '<span class="arc-res-xp">' + (st.xpGain ? '+' + st.xpGain + ' XP' : '') + (st.lvUp ? ' · LEVEL UP! 🎉' : '') + '</span>' : '') + '</div>' +
      '<div class="arc-xp-bar" style="margin-top:0"><i style="width:' + xL.pc + '%"></i></div>' +
      (st.dq && st.dq.length ? '<div style="margin-top:7px;font-size:11.5px;color:#fde68a;font-weight:800">✅ Mission complete: ' + st.dq.map(esc).join(", ") + '</div>' : '') +
      '<div class="arc-res-kpis">' +
      [["Games", life.games], ["Wins", life.wins], ["Win %", life.games ? Math.round(life.wins / life.games * 100) : 0], ["Captures", life.cap]].map(function (x) { return '<div class="arc-res-kpi"><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join("") + '</div>';
    var bd = badges(life);
    if (bd.length) h += '<div class="arc-res-bds">' + bd.map(function (x) { var isN = fresh.indexOf(x) >= 0; return '<span class="arc-res-bd' + (isN ? " new" : "") + '">' + x + (isN ? ' NEW!' : '') + '</span>'; }).join("") + '</div>';
    h += '</div>';
  }
  return h;
}

/* ---- v3.2 BIG UPDATE: live Race Tracker + win odds, commentary ticker, Rewind (undo) ---- */
function feed(txt) { if (!st) return; st.feedTxt = txt; var e = host && q("#ld-feed", host); if (e) e.textContent = txt; }
function raceHTML() { return '<div id="ld-race"></div>'; }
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
  var outH = '<div class="lx-util' + (centered ? ' lx-util-c' : '') + (emos ? ' lx-util-online' : '') + '">' + (leftTools ? '<div class="lx-utools">' + leftTools + '</div>' : '') + emos + quickToolsHTML("ld") + '</div>';
  if (el.getAttribute("data-h") !== outH) { el.setAttribute("data-h", outH); el.innerHTML = outH; }
}
/* power-card icons (uses painted PNGs with emoji fallback) */
function pcIco(f, emo) { return '<img class="lx-pci" src="assets/' + f + '.png" alt="' + emo + '" draggable="false" onerror="this.outerHTML=\'' + emo + '\'">'; }
function doUndo() {
  if (!st || rm || st.showcase || cfg.mode !== "ai" || st.winner || st.paused || st.pendingNudge || st.finPanel) return;
  var left = st.undos == null ? 3 : st.undos;
  if (!st.snap) { toast("Nothing to rewind yet", "#64748b"); return; }
  if (left < 1) { toast("No rewinds left", "#64748b"); return; }
  if (st.busy || st.awaitMove || st.turn !== st.snap.pi) { toast("Wait for your turn ⏳", "#64748b"); return; }
  gen++; ldCastFxs = []; ldCam.hold = null; st._camZoom = false; ldTimer.stop(); clearTimeout(ldPilotT); clearTimeout(diceT); clearTimeout(botT);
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
  st.players.forEach(function (p, i) { p.tokens = st.snap.tk[i].slice(); p.revenge = st.snap.rev && st.snap.rev[i] ? st.snap.rev[i].slice() : []; p.anims = []; p.cards = cd[i] || undefined; p.shield = st.snap.sh ? st.snap.sh[i] : 0; p.frozen = st.snap.frz ? st.snap.frz[i] : 0; if (st.snap.pts) p.pts = st.snap.pts[i] || 0; if (st.snap.unl) p.unlocked = !!st.snap.unl[i]; if (st.snap.dn) p.done = !!st.snap.dn[i]; });
  if (st.snap.tsw) st.teamSwaps = st.snap.tsw.slice();
  if (st.snap.ord) st.order = st.snap.ord.map(function (i) { return st.players[i]; }).filter(Boolean);
  if (st.snap.turns != null) st.turns = st.snap.turns;
  if (st.snap.sdAct != null) st.suddenActive = !!st.snap.sdAct;
  if (st.snap.cr) st.crates = st.snap.cr.slice();
  st.force = 0; st.nudgeArmed = false; st.sprintArmed = false; st.pendingNudge = null; st.pendingFreeze = null; var nb0 = host && q(".lx-nudge-bar", host); if (nb0) nb0.remove();
  st.stats = JSON.parse(st.snap.stats); st.turn = st.snap.pi; st.sixes = st.snap.sx || 0; st.busy = false; st.awaitMove = false; st.validTokens = []; st.undos = left - 1; st.snap = null; ldSaveGame();
  spawnRing(size / 2, size / 2, "#38bdf8", size * 0.56); spawnRing(size / 2, size / 2, "#a855f7", size * 0.36);
  spawnSparks(size / 2, size / 2, "#7dd3fc", 24);
  feed("↩ " + st.players[st.turn].name + " rewinds time!"); toast("⏪ TIME REWIND", "#38bdf8"); playSfx("shield"); vibrate("card");
  setMsg(turnTxt(st.players[st.turn].name));
  if (glides.length && !REDUCE) {
    st.busy = true; updateHUD();
    var t0 = performance.now(), g0 = gen, ms = api.dur(420), pLast = 0;
    function rTick(now) {
      if (!st || g0 !== gen) return;
      if (st.paused) { if (pLast) t0 += now - pLast; pLast = now; window.requestAnimationFrame(rTick); return; }
      if (pLast) { t0 += now - pLast; pLast = 0; }
      var u = Math.max(0, Math.min(1, (now - t0) / ms)), e = 1 - Math.pow(1 - u, 3);
      glides.forEach(function (gl) {
        gl.p.anims[gl.tIdx] = { x: gl.from.x + (gl.to.x - gl.from.x) * e, y: gl.from.y + (gl.to.y - gl.from.y) * e, liftPx: Math.sin(u * Math.PI) * size * 0.05, rot: -(1 - e) * TAU };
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
function ldCardsOn() { return !!(powerCardsOn() && (!rm || (st && st.onlineCards))); }
function ldCardTotal(c) { return c ? ((c.gold | 0) + (c.shield | 0) + (c.nudge | 0) + (c.freeze | 0) + (c.sprint | 0)) : 0; }
function giveCard(pl, again, pos) { if (!ldCardsOn()) return false; if (!again && pl.bot && effBotDiff() === "insane") giveCard(pl, 1, pos); var c = pl.cards || (pl.cards = { gold: 0, shield: 0, nudge: 0, freeze: 0, sprint: 0 }); if (ldCardTotal(c) >= 6) return false;
  var r = Math.random(), k = r < 0.22 ? "gold" : (r < 0.44 ? "shield" : (r < 0.64 ? "nudge" : (r < 0.82 ? "freeze" : "sprint"))); c[k] = (c[k] | 0) + 1; playSfx("card", pos ? ldPan(pos.x, pos.y, 0.9) : ldSeatPan(pl.seat)); vibrate("card");
  if (!pl.bot && pos) ldFlyCard(pos.x, pos.y, k, pl.seat);
  var nmC = k === "gold" ? "Golden Dice ✨" : (k === "shield" ? "Shield 🛡️" : (k === "nudge" ? "±1 Nudge 🧲" : (k === "freeze" ? "Freeze ❄️" : "2× Sprint ⚡")));
  feed("🎴 " + pl.name + " earns a " + nmC + " card!");
  return true;
}
function ldTriggerCardCast(k, pl, tgtPl) {
  if (!size) return;
  var col = k === "gold" ? "#fbbf24" : (k === "nudge" ? "#c084fc" : (k === "freeze" ? "#22d3ee" : (k === "sprint" ? "#f97316" : "#38bdf8")));
  var hi  = k === "gold" ? "#fde047" : (k === "nudge" ? "#f5d0fe" : (k === "freeze" ? "#cffafe" : (k === "sprint" ? "#fef08a" : "#7dd3fc")));
  if (REDUCE || !cinematicFxOn()) {
    spawnRing(size / 2, size / 2, col, size * 0.36);
    spawnSparks(size / 2, size / 2, hi, 14);
    return;
  }
  var pIdx = st ? st.players.indexOf(pl) : -1, isBot = !!(pl && pl.bot);
  var full = fullSz || (size + padX * 2);
  var corners = [[0.22, -0.04], [0.78, -0.04], [0.78, 1.04], [0.22, 1.04]];
  var vs = pl && pl.seat != null ? ((pl.seat + ldRotQ()) % 4) : 2;
  var cc = corners[vs] || [0.5, 1.04];
  var sx = size * cc[0], sy = size * cc[1], dx = sx, dy = sy < size * 0.5 ? (0.04 * size - padY) : (size * 0.96 + padY), isTop = sy < size * 0.5;
  try {
    var cvRect = cv && cv.getBoundingClientRect();
    var btnEl = (ldUseFocusDock() ? q('#ld-focus-dock .lx-pcd[data-k="' + k + '"]', host) : null) || (pIdx >= 0 ? (q('#ld-pfoot-' + pIdx + ' .lx-pcd[data-k="' + k + '"]', host) || q('#ld-pfoot-' + pIdx + ' .lx-drw-btn', host)) : null);
    var cardEl = btnEl || (pIdx >= 0 ? q("#ld-chip-" + pIdx, host) : null);
    var sideMode = "";
    if (cardEl && cvRect && cvRect.width > 10) {
      var cr = cardEl.getBoundingClientRect();
      var crCx = ((cr.left + cr.width / 2) - cvRect.left) * (full / cvRect.width) - padX;
      var crCy = ((cr.top + cr.height / 2) - cvRect.top) * (full / cvRect.height) - padY;
      if (cr.right <= cvRect.left + 14) {
        sideMode = "L"; sx = -padX - size * 0.03; sy = Math.max(size * 0.08, Math.min(size * 0.92, crCy));
        dx = -padX + size * 0.03; dy = sy;
      } else if (cr.left >= cvRect.right - 14) {
        sideMode = "R"; sx = size + padX + size * 0.03; sy = Math.max(size * 0.08, Math.min(size * 0.92, crCy));
        dx = size + padX - size * 0.03; dy = sy;
      } else {
        isTop = !!cardEl.closest(".lx-tcell");
        sx = Math.max(-padX + size * 0.04, Math.min(size + padX - size * 0.04, crCx));
        sy = isTop ? (-padY - size * 0.03) : (size + padY + size * 0.03);
        dx = sx; dy = isTop ? (-padY + size * 0.04) : (size + padY - size * 0.04);
      }
    }
    var dw0 = pIdx >= 0 ? dwEl(pIdx) : null;
    if (dw0 && cvRect && cvRect.width > 10) {
      var dr = dw0.getBoundingClientRect();
      var drCx = ((dr.left + dr.width / 2) - cvRect.left) * (full / cvRect.width) - padX;
      var drCy = ((dr.top + dr.height / 2) - cvRect.top) * (full / cvRect.height) - padY;
      if (sideMode === "L") { dx = -padX + size * 0.03; dy = Math.max(size * 0.08, Math.min(size * 0.92, drCy)); }
      else if (sideMode === "R") { dx = size + padX - size * 0.03; dy = Math.max(size * 0.08, Math.min(size * 0.92, drCy)); }
      else { dx = Math.max(-padX + size * 0.04, Math.min(size + padX - size * 0.04, drCx)); dy = isTop ? (-padY + size * 0.03) : (size + padY - size * 0.03); }
    }
  } catch (e) { }
  var tgs = [];
  var beamPl = (k === "freeze" && tgtPl) ? tgtPl : pl;
  if ((k === "shield" || k === "freeze") && beamPl && beamPl.tokens) {
    var bSavePl = pl; pl = beamPl;
    var ti, tp;
    for (ti = 0; ti < pl.tokens.length; ti++) {
      if (pl.tokens[ti] >= 0 && pl.tokens[ti] !== 56) {
        tp = tokenCoords(pl.seat, ti, pl.tokens[ti], size);
        tgs.push({ x: tp.x, y: tp.y });
      }
    }
    if (!tgs.length) {
      for (ti = 0; ti < pl.tokens.length; ti++) {
        if (pl.tokens[ti] < 0) {
          tp = tokenCoords(pl.seat, ti, -1, size);
          tgs.push({ x: tp.x, y: tp.y });
        }
      }
    }
    pl = bSavePl;
  }
  if (!tgs.length) tgs.push({ x: dx, y: dy });
  var offIdx = ldCastFxs.length;
  var cx0 = size * 0.5 + (offIdx ? ((offIdx % 2 ? 1 : -1) * size * 0.07) : 0);
  ldCastFxs.push({
    kind: k, lite: isBot, sx: sx, sy: sy, cx: cx0, cy: size * 0.5, bounds: { x: -padX, y: -padY, w: full, h: full }, targets: tgs, t0: performance.now(), dur: isBot ? 960 : 1320,
    onImpact: function () {
      if (!isBot) {
        flash(col);
        microShakeEl(q(".lx-bw", host));
        if (!ecoNow()) ldCamFocus(size * 0.5, size * 0.5, 1.07, 260);
        vibrate(12);
      }
      spawnRing(cx0, size / 2, col, size * (isBot ? 0.32 : 0.44));
      spawnSparks(cx0, size / 2, hi, isBot ? 14 : 28);
      if (ecoNow() && k !== "shield" && k !== "freeze" && pIdx >= 0) pulseDiceWellEl(dwEl(pIdx));
    },
    onArrive: function (arr) {
      for (var ai = 0; ai < arr.length; ai++) {
        spawnRing(arr[ai].x, arr[ai].y, hi, size * 0.14);
        spawnSparks(arr[ai].x, arr[ai].y, hi, isBot ? 7 : 12);
      }
      if (!isBot) playSfx("tick");
      if (k !== "shield" && k !== "freeze" && pIdx >= 0) pulseDiceWellEl(dwEl(pIdx));
    }
  });
}
function ldFreezeRivals(pl) {
  if (!st || !pl) return [];
  var out = [];
  st.players.forEach(function (o, oi) {
    if (o === pl || o.done || o.left || (o.frozen > 0)) return;
    if (st.teams && o.team === pl.team) return;
    out.push(oi);
  });
  return out;
}
function ldShowFreezePicker(pIdx, rivalIdxs) {
  var wrap = host && q(".lx-bw", host);
  if (!wrap || !rivalIdxs.length) return;
  st.pendingFreeze = { by: pIdx, targets: rivalIdxs };
  var old = wrap.querySelector(".lx-nudge-bar"); if (old) old.remove();
  var el = document.createElement("div"); el.className = "lx-nudge-bar";
  el.innerHTML = '<div class="lx-nb-t">❄️ Choose rival to Freeze (skips next turn)</div><div class="lx-nb-r">' +
    rivalIdxs.map(function (ti) {
      var rp = st.players[ti];
      return '<button type="button" class="lx-nb-b" style="border-color:' + rp.color + '" data-ld="freezepick" data-k="' + ti + '">' + esc(rp.name) + '</button>';
    }).join("") +
    '<button type="button" class="lx-nb-b keep" data-ld="freezepick" data-k="cancel">Cancel</button></div>';
  wrap.appendChild(el);
  updateHUD();
  playSfx("tap");
}
function ldResolveFreeze(choice) {
  if (!st || st.paused || !st.pendingFreeze) return;
  var pf = st.pendingFreeze; st.pendingFreeze = null;
  var old = host && q(".lx-nudge-bar", host); if (old) old.remove();
  if (choice === "cancel") { updateHUD(); playSfx("click"); return; }
  var ti = +choice;
  if (pf.targets.indexOf(ti) >= 0) useCard("freeze", st.players[pf.by], false, ti);
}
function useCard(k, pl, deferHud, targetIdx) {
  if (!st || !ldCardsOn() || st.paused || st.winner || st.busy || st.awaitMove || st.pendingNudge || st.pendingFreeze) return false;
  if (rm && !canActNow()) return false;
  pl = pl || st.players[st.turn]; var c = pl.cards; if (!c || !(c[k] > 0)) return false;
  var pIdx = st.players.indexOf(pl), tgtPl = null, tgtIdx = -1;
  var popFsz = Math.max(14, Math.round(size * 0.052)), popY = size * (0.21 + Math.min(2, ldCastFxs.length) * 0.075);
  if (k === "gold") {
    if (st.force) return false;
    if (st.sprintArmed) { if (!pl.bot) { toast("⚡ Can't stack Lucky 6 with 2× Sprint!", "#f59e0b"); playSfx("error"); } return false; }
    if ((st.sixes || 0) >= 2) { if (!pl.bot) { toast("⚠️ Double Six — 3rd 6 burns turn!", "#f59e0b"); playSfx("error"); } return false; }
    st.force = 6; ldPop("✨ LUCKY 6 ARMED!", size * 0.5, popY, "#fde047", 1320, { fsz: popFsz, screen: true }); feed("✨ " + pl.name + " plays Golden Dice — next roll is a 6!");
  }
  else if (k === "nudge") { if (st.nudgeArmed) return false; st.nudgeArmed = true; if (st.afkPilot) st.afkPilot = false; if (!ldIsLocal() && autoModeNow() === "pilot") setPref("autoMode", "smart"); ldPop("🧲 ±1 NUDGE ARMED!", size * 0.5, popY, "#d8b4fe", 1320, { fsz: popFsz, screen: true }); feed("🧲 " + pl.name + " armed ±1 Nudge — roll now!"); }
  else if (k === "freeze") {
    var rvs = ldFreezeRivals(pl);
    if (!rvs.length) { if (!pl.bot) { toast("❄️ No rival available to freeze!", "#38bdf8"); playSfx("error"); } return false; }
    if (targetIdx != null && rvs.indexOf(+targetIdx) >= 0) {
      tgtIdx = +targetIdx;
    } else if (rvs.length === 1 || pl.bot || ldIsPilot()) {
      rvs.sort(function (a, b) {
        var pa = st.players[a].tokens.reduce(function (ac, v) { return ac + stepProg(v); }, 0);
        var pb = st.players[b].tokens.reduce(function (ac, v) { return ac + stepProg(v); }, 0);
        return pb - pa;
      });
      tgtIdx = rvs[0];
    } else {
      ldShowFreezePicker(pIdx, rvs);
      return true;
    }
    tgtPl = st.players[tgtIdx];
    tgtPl.frozen = (tgtPl.frozen | 0) + 1;
    ldPop("❄️ " + tgtPl.name.toUpperCase() + " FROZEN!", size * 0.5, popY, "#67e8f9", 1350, { fsz: popFsz, screen: true });
    toast("❄️ FROZE " + tgtPl.name + "!", "#06b6d4");
    feed("❄️ " + pl.name + " froze " + tgtPl.name + " — their next turn will be skipped!");
  }
  else if (k === "sprint") {
    if (st.sprintArmed) return false;
    if (st.force) { if (!pl.bot) { toast("⚡ Can't stack 2× Sprint with Lucky 6!", "#f59e0b"); playSfx("error"); } return false; }
    if (pl.tokens.every(function (v) { return v < 0 || v === 56; })) { if (!pl.bot) { toast("⚡ Deploy a piece first to use 2× Sprint!", "#f97316"); playSfx("error"); } return false; }
    st.sprintArmed = true;
    ldPop("⚡ 2× SPRINT ARMED!", size * 0.5, popY, "#fde047", 1320, { fsz: popFsz, screen: true });
    feed("⚡ " + pl.name + " armed 2× Sprint — next non-6 roll doubles!");
  }
  else { if (pl.shield > 0) return false; pl.shield = 1; ldPop("🛡️ SHIELD UP!", size * 0.5, popY, "#7dd3fc", 1320, { fsz: popFsz, screen: true }); feed("🛡️ " + pl.name + " is shielded until their next turn!"); }
  c[k]--; ldTriggerCardCast(k, pl, tgtPl);
  if (!pl.bot && k !== "nudge") { var dr = dailyAdd({ card: 1 }); if (dr.bonus) { addXp(dr.bonus); feed("✅ Mission complete: " + dr.names[0] + " +" + dr.bonus + " XP"); } }
  var sfxK = k === "gold" ? "gold" : (k === "nudge" ? "nudge" : (k === "freeze" ? "freeze" : (k === "sprint" ? "sprint" : "shield")));
  playSfx(sfxK, ldSeatPan(pl.seat)); vibrate(sfxK);
  if (rm && st.onlineCards) {
    var lcId = Math.max((st.moveId || 0) + 1, Date.now());
    st.moveId = lcId;
    rm.lastCardId = lcId;
    rmUpdate({
      "ld.cards": st.players.map(function (p0) { var c0 = p0.cards || {}; return { gold: c0.gold | 0, shield: c0.shield | 0, nudge: c0.nudge | 0, freeze: c0.freeze | 0, sprint: c0.sprint | 0 }; }),
      "ld.shields": st.players.map(function (p0) { return p0.shield | 0; }),
      "ld.frozen": st.players.map(function (p0) { return p0.frozen | 0; }),
      "ld.lastCard": { by: pIdx, kind: k, target: tgtIdx, id: lcId },
      "ld.moveId": lcId
    }, 2, "card");
  }
  ldSaveGame();
  if (!deferHud) updateHUD();
  if (!pl.bot && pIdx >= 0) cardCastDomFx(host, ldUseFocusDock() ? "ld-focus-dock" : ("ld-pfoot-" + pIdx), k);
  kickLoop(); return true;
}
function botCards(pl) {
  if (!ldCardsOn()) return false;
  var c = pl.cards, used = false, prs = pl.persona || ""; if (!c) return false;
  if (c.gold > 0 && !st.sprintArmed && (st.sixes || 0) < 2 && pl.tokens.some(function (v) { return v < 0; }) && pl.tokens.every(function (v) { return v < 0 || v === 56; })) used = useCard("gold", pl, true) || used;
  var inDanger = pl.tokens.some(function (v) { return isTrackStep(v) && !isSafeSq(trackIdx(pl.seat, v)) && threat(pl, trackIdx(pl.seat, v)) > 0; });
  if (c.shield > 0 && !(pl.shield > 0) && (inDanger || (prs === "fortress" && pl.tokens.some(function (v) { return isTrackStep(v) && !isSafeSq(trackIdx(pl.seat, v)); })))) used = useCard("shield", pl, true) || used;
  if (c.freeze > 0 && ldFreezeRivals(pl).length && (prs === "hunter" || (st.turns || 0) >= 6)) {
    if (prs === "hunter" || Math.random() < 0.45) used = useCard("freeze", pl, true) || used;
  }
  if (c.sprint > 0 && !st.force && !st.sprintArmed && pl.tokens.some(function (v) { return v >= 0 && v < 46; })) {
    if (prs === "sprinter" || Math.random() < 0.35) used = useCard("sprint", pl, true) || used;
  }
  return used;
}
function ldShowNudge(turn, rawVal) {
  var pl = st && st.players[turn], wrap = host && q(".lx-bw", host);
  if (!pl || !wrap) { afterDice(rawVal); return; }
  st.pendingNudge = { turn: turn, val: rawVal };
  var old = wrap.querySelector(".lx-nudge-bar"); if (old) old.remove();
  var tagFor = function (v) {
    if (v === 6 && (st.sixes || 0) >= 2) return " 💨";
    var effV = (st.sprintArmed && v < 6) ? (v * 2) : v, allowV = !(st.sprintArmed && v < 6);
    var lm = legalMoves(pl, effV, allowV);
    if (!lm.length) return " ⛔";
    var bm = bestMove(pl, lm, effV, allowV);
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
  clearTimeout(ldNudgeT); ldNudgeT = 0;
  if (rm) {
    var nGen = gen, nTurn = turn;
    ldNudgeT = setTimeout(function () {
      ldNudgeT = 0;
      if (st && gGenOk(nGen) && st.pendingNudge && st.pendingNudge.turn === nTurn) {
        toast("⏱ Kept " + rawVal, "#94a3b8");
        ldResolveNudge("keep");
      }
    }, 8500);
  }
  updateHUD();
}
function gGenOk(g0) { return g0 === gen; }
function ldResolveNudge(choice) {
  if (!st || st.paused || !st.pendingNudge) return;
  clearTimeout(ldNudgeT); ldNudgeT = 0;
  var pn = st.pendingNudge; st.pendingNudge = null;
  var old = host && q(".lx-nudge-bar", host); if (old) old.remove();
  var pl = st.players[pn.turn], val = pn.val;
  if (choice === "keep") {
    if (pl && pl.cards) pl.cards.nudge = (pl.cards.nudge | 0) + 1;
    playSfx("refund"); vibrate("refund");
  } else {
    val = Math.max(1, Math.min(6, +choice || pn.val));
    st._turnSpentCard = st._turnSpentCard || {}; st._turnSpentCard.nudge = 1;
    st.dice = val; if (pl) pl.lastDice = val;
    if (pl && !pl.bot) { var drN = dailyAdd({ card: 1 }); if (drN.bonus) { addXp(drN.bonus); feed("✅ Mission complete: " + drN.names[0] + " +" + drN.bonus + " XP"); } }
    setCube(val, false, 0, pn.turn); refreshLast(pn.turn);
    playSfx(val > pn.val ? "nudge_up" : "nudge_dn"); vibrate("nudge_hit");
    ldPop("🧲 NUDGED → " + val + "!", size / 2, size * 0.45, "#d8b4fe", 950);
  }
  if (st.sprintArmed) {
    st.sprintArmed = false;
    if (val === 6) {
      if (pl && pl.cards) pl.cards.sprint = (pl.cards.sprint | 0) + 1;
      toast("⚡ Nudged to 6 — Sprint saved!", "#fbbf24", true);
      updateHUD();
      afterDice(val, val);
    } else {
      var spValN = val * 2;
      st._turnSpentCard = st._turnSpentCard || {}; st._turnSpentCard.sprint = 1;
      st.dice = spValN;
      toast("⚡ 2× SPRINT → " + spValN + "!", "#f97316");
      ldPop("⚡ 2× SPRINT → " + spValN + "!", size / 2, size * 0.44, "#fde047", 1150, { banner: true });
      playSfx("sprint", ldSeatPan(pl.seat)); vibrate("sprint");
      updateHUD();
      afterDice(spValN, val);
    }
    return;
  }
  updateHUD();
  afterDice(val, val);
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
function ldMidPilotHTML(idx) {
  if (!st || !st.players[idx] || st.winner) return "";
  var p = st.players[idx], local = ldIsLocal(), isMe = idx === ldSingleHumanIdx();
  if (local && !p.bot && !p.done) return seatPilotBtnHTML("ld", idx, !!p.pilot);
  if (!local && isMe && ldIsPilot()) return '<button type="button" class="lx-pbtn on" data-ld="imback" title="Tap to take back manual control"><i class="lx-pdot"></i>I\'m Back</button>';
  return "";
}
function ldPlayerFootHTML(idx) {
  if (!st || !st.players[idx]) return "";
  var p = st.players[idx], fogHid = isFogHidden(idx), meIdx = ldHumanIdx();
  var statH = "";
  if (p.left) { statH += '<span class="lx-buff left">🚪 Left</span>'; }
  if (st.bounty && !st.winner) {
    statH += '<span class="lx-buff bnt" title="First to ' + BOUNTY_GOAL + ' captures wins">⚔️ ' + bountyKOsOf(idx) + '/' + BOUNTY_GOAL + ' KO</span>';
  }
  if (fogHid) {
    statH += '<span class="lx-buff fog" title="Fog-of-War Yard hides rival timers &amp; cards">🌫️ ❓</span>';
  } else {
    if (!st.winner && !p.done && idx === st.turn && st.sixes === 2) {
      statH += '<span class="lx-hot6" title="One more 6 burns your turn!">🔥 6×2</span>';
    }
    if (!st.winner && !p.done && isLastStand(p)) {
      statH += '<span class="lx-buff gd" title="Trailing with 0 Home — exit yard on 5 or 6!">🔥 5/6 EXIT</span>';
    }
    if (!st.winner && !p.done && !st.bounty) {
      var needs = ldNeedNums(p);
      if (needs.length) statH += '<span class="lx-need">🎯 Need ' + needs.slice(0, 2).join(",") + '</span>';
    }
    if (p.frozen > 0 && !st.winner && !p.left) {
      statH += '<span class="lx-buff frz" title="Frozen: next turn will be skipped">❄️ FROZEN</span>';
    }
    if (ldCardsOn() && (p.bot || (rm && idx !== meIdx)) && !st.winner && !p.left) {
      if (p.shield > 0) statH += '<span class="lx-buff sh">' + pcIco("pc_shield", "🛡️") + 'ON</span>';
      if (idx === st.turn && st.force) statH += '<span class="lx-buff gd">' + pcIco("pc_gold", "✨") + '6</span>';
      if (idx === st.turn && st.sprintArmed) statH += '<span class="lx-buff spr">' + pcIco("pc_sprint", "⚡") + '2×</span>';
    }
    if (idx === st.turn && canActNow() && findShieldSwapTarget(p)) {
      statH += '<button type="button" class="lx-swap-btn" data-ld="shieldswap" title="One-time 2v2 swap with partner on a Safe Star">🔄 Safe Swap</button>';
    }
  }
  var cardsH = "";
  if (ldCardsOn() && !p.bot && !p.done && !p.left && !fogHid && (!rm || idx === meIdx)) {
    if (ldUseDrawer()) {
      statH += ldDrawerBtnHTML(idx);
    } else if (ldUseFocusDock()) {
      if (idx !== ldFocusPlayerIdx()) {
        var mcL = ldMiniCardsHTML(p);
        if (mcL) statH += mcL;
      }
    } else {
      cardsH = ldCardsMarkup(idx, false);
    }
  }
  return (statH ? '<div class="lx-pstat">' + statH + '</div>' : '') + cardsH;
}
function ldCardTrayMode() {
  return (C.root && C.root.getAttribute("data-as-ctray")) || "drawer";
}
function ldUseDrawer() {
  if (!st || st.winner || !ldCardsOn()) return false;
  return ldCardTrayMode() === "drawer";
}
function ldUseFocusDock() {
  if (!st || st.winner || !ldCardsOn() || st.players.length < 3) return false;
  return ldCardTrayMode() === "focus";
}
function ldOpenCardDrawer(dpi, flipD) {
  if (!st || st.paused || st.winner || !ldCardsOn()) return;
  var dPl = st.players[dpi]; if (!dPl || dPl.bot || dPl.done || dPl.left || isFogHidden(dpi)) return;
  var dc = dPl.cards || {};
  var dTot = (dc.gold | 0) + (dc.shield | 0) + (dc.nudge | 0) + (dc.freeze | 0) + (dc.sprint | 0);
  var canC = dpi === st.turn && canActNow() && !st.paused && !st.busy && !st.awaitMove && !st.pendingNudge && !st.pendingFreeze;
  openCardDrawer({
    name: dPl.name, color: dPl.color, total: dTot, canCast: canC, flip180: !!flipD,
    cardsHTML: ldCardsMarkup(dpi, true),
    onUse: function (ck) { return (dpi === st.turn && canActNow()) ? useCard(ck) : false; }
  });
}
function ldDrawerBtnHTML(idx) {
  var p = st && st.players[idx]; if (!p) return "";
  var c = p.cards || {}, tot = (c.gold | 0) + (c.shield | 0) + (c.nudge | 0) + (c.freeze | 0) + (c.sprint | 0);
  var isTurn = idx === st.turn && !st.winner;
  var live = isTurn && !st.busy && !st.paused && !st.awaitMove && !st.pendingNudge && !st.pendingFreeze && (!rm || canActNow());
  var gOn = isTurn && !!st.force, sOn = p.shield > 0, nOn = isTurn && !!st.nudgeArmed, spOn = isTurn && !!st.sprintArmed;
  var hasOnBoard = p.tokens.some(function (v) { return v >= 0 && v < 56; });
  var canPlayAny = ((c.gold | 0) > 0 && !gOn && !spOn && (st.sixes || 0) < 2) ||
    ((c.shield | 0) > 0 && !sOn) ||
    ((c.nudge | 0) > 0 && !nOn) ||
    ((c.freeze | 0) > 0 && ldFreezeRivals(p).length > 0) ||
    ((c.sprint | 0) > 0 && !spOn && !gOn && hasOnBoard);
  var armed = gOn ? "✨6" : (sOn ? "🛡️ON" : (nOn ? "🧲±1" : (spOn ? "⚡2×" : "")));
  var idleCls = (!isTurn && st.players.length >= 3) ? " idle" : "";
  var lbl = idleCls ? ("🎴 " + (tot > 0 ? ("×" + tot) : "0")) : ("🎴 " + (tot > 0 ? ("Cards ×" + tot) : "Cards"));
  return '<button type="button" class="lx-drw-btn' + idleCls + (tot > 0 ? ' has' : '') + (live && canPlayAny ? ' live' : '') + (armed ? ' armed' : '') + '" data-ld="card_drawer" data-p="' + idx + '" title="Open Power Cards Drawer">' + lbl + (armed ? (' · ' + armed) : '') + '</button>';
}
function ldFocusPlayerIdx() {
  if (!st || st.winner || !ldCardsOn()) return -1;
  var meIdx = ldHumanIdx();
  if (rm) return (meIdx >= 0 && st.players[meIdx] && !st.players[meIdx].done && !st.players[meIdx].left && !isFogHidden(meIdx)) ? meIdx : -1;
  var singleH = ldSingleHumanIdx();
  if (singleH >= 0) return (!st.players[singleH].done && !st.players[singleH].left && !isFogHidden(singleH)) ? singleH : -1;
  var curP = st.players[st.turn];
  if (curP && !curP.bot && !curP.done && !curP.left && !isFogHidden(st.turn)) return st.turn;
  for (var k = 1; k < st.players.length; k++) {
    var ni = (st.turn + k) % st.players.length, np = st.players[ni];
    if (np && !np.bot && !np.done && !np.left && !isFogHidden(ni)) return ni;
  }
  return -1;
}
function ldMiniCardsHTML(p) {
  var c = p && p.cards; if (!c) return "";
  var bits = [];
  if (c.gold > 0) bits.push("✨" + c.gold);
  if (c.shield > 0) bits.push("🛡️" + c.shield);
  if (c.nudge > 0) bits.push("🧲" + c.nudge);
  if (c.freeze > 0) bits.push("❄️" + c.freeze);
  if (c.sprint > 0) bits.push("⚡" + c.sprint);
  return bits.length ? '<span class="lx-cmini" title="Owned power cards (expands on their turn)">' + bits.slice(0, 3).join(" ") + '</span>' : '';
}
function ldCardsMarkup(idx, forFocus) {
  var p = st && st.players[idx]; if (!p) return "";
  var c = p.cards || { gold: 0, shield: 0, nudge: 0, freeze: 0, sprint: 0 };
  var live = idx === st.turn && !st.busy && !st.paused && !st.awaitMove && !st.winner && !st.pendingNudge && !st.pendingFreeze && (!rm || canActNow());
  var gOn = idx === st.turn && !!st.force, sOn = p.shield > 0, nOn = idx === st.turn && !!st.nudgeArmed, spOn = idx === st.turn && !!st.sprintArmed;
  var hasOnBoard = p.tokens.some(function (v) { return v >= 0 && v < 56; });
  var hasRivalFrz = ldFreezeRivals(p).length > 0;
  var chip = function (k, ic, tag, n, on, tip, rawN, blockWhy) {
    var act = n > 0 && live && !on, dispN = rawN != null ? rawN : n;
    var waitMsg = (idx === st.turn && st.awaitMove) ? "Move a glowing piece first" : (st.paused ? "Resume match first" : "Wait for your roll");
    var hint = on ? ("✓ " + tag + " already active") : (dispN < 1 ? (tip + " · Earn via Capture or Home") : (blockWhy ? blockWhy : (!live ? (waitMsg + " · " + tip) : tip)));
    return '<button type="button" data-ld="card" data-k="' + k + '" data-p="' + idx + '" data-tip="' + esc(hint) + '" title="' + esc(hint) + '"' + (act ? "" : ' aria-disabled="true"') + ' class="lx-pcd ' + k + (on ? " on" : "") + (act ? " live" : (dispN > 0 && !on ? " has dis" : " dis")) + (dispN < 1 && !on ? " zero" : "") + '"><span class="lx-pcb">' + (on ? "✓" : "×" + dispN) + '</span>' + ic + '<b>' + tag + '</b></button>';
  };
  var gBlk = (idx === st.turn && (st.sixes || 0) >= 2) ? "⚠️ Double Six — 3rd 6 burns turn!" : (idx === st.turn && spOn ? "⚡ Can't stack Lucky 6 with 2× Sprint" : "");
  var fBlk = !hasRivalFrz ? "❄️ No rival available to freeze right now" : "";
  var spBlk = !hasOnBoard ? "⚡ Deploy a piece first to use 2× Sprint" : (gOn ? "⚡ Can't stack 2× Sprint with Lucky 6" : "");
  var out = '<div class="lx-pcards">' +
    chip("gold", pcIco("pc_gold", "✨"), "6", gBlk && !gOn ? 0 : (c.gold | 0), gOn, "✨ Lucky 6: next roll is a 6", c.gold | 0, gBlk) +
    chip("shield", pcIco("pc_shield", "🛡️"), "SHIELD", c.shield | 0, sOn, "🛡️ Shield: blocks captures until your next turn") +
    chip("nudge", pcIco("pc_nudge", "🧲"), "±1", c.nudge | 0, nOn, "🧲 ±1 Nudge: shift your roll by +1 or -1") +
    chip("freeze", pcIco("pc_freeze", "❄️"), "FREEZE", hasRivalFrz ? (c.freeze | 0) : 0, false, "❄️ Freeze: skip a chosen rival's next turn", c.freeze | 0, fBlk) +
    chip("sprint", pcIco("pc_sprint", "⚡"), "2×", (hasOnBoard && !gOn) ? (c.sprint | 0) : 0, spOn, "⚡ 2× Sprint: double your next non-6 roll", c.sprint | 0, spBlk) +
    '</div>';
  var totCardsL = (c.gold | 0) + (c.shield | 0) + (c.nudge | 0) + (c.freeze | 0) + (c.sprint | 0);
  if (!forFocus && C.root && C.root.getAttribute("data-as-ctray") === "owned" && totCardsL === 0 && !gOn && !sOn && !nOn && !spOn) {
    return '<span class="lx-buff" title="No power cards yet · Switch tray in Arena Studio">🎴 ×0</span>';
  }
  return out;
}
function ldFocusDockHTML(idx) {
  var p = st && st.players[idx]; if (!p) return "";
  var c = p.cards || {}, tot = (c.gold | 0) + (c.shield | 0) + (c.nudge | 0) + (c.freeze | 0) + (c.sprint | 0);
  var hd = '<div class="lx-fd-hd"><span class="lx-fd-dot"></span><span>' + esc(p.name) + '&#39;s Power Cards</span>' +
    (tot > 0 ? '<span class="lx-fd-cnt">🎴 ' + tot + ' held</span>' : '') + '</div>';
  return hd + ldCardsMarkup(idx, true);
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
  }
  if (ambT === "stars") { u = (t % 7000) / 7000; if (u < 0.2) { var q2 = u / 0.2; c.strokeStyle = "rgba(255,255,255," + (1 - q2).toFixed(2) + ")"; c.lineWidth = 2; c.beginPath(); c.moveTo(s * (0.1 + q2 * 0.6), s * (0.05 + q2 * 0.35)); c.lineTo(s * (0.1 + q2 * 0.6) - s * 0.09, s * (0.05 + q2 * 0.35) - s * 0.05); c.stroke(); } }
  c.restore();
}
function overlays(c, list, cw, t) {
  var cur = st.players[st.turn], i, it, sp, k, ang, sq;
  /* Last-Piece Drama Mode: subtle radial spotlight & golden pulse around a player's final active piece */
  if (cur && !st.winner && isLastPieceDrama(cur)) {
    var dramaIt = null;
    for (i = 0; i < list.length; i++) {
      if (list[i].pl === cur && list[i].step !== 56) { dramaIt = list[i]; break; }
    }
    if (dramaIt && dramaIt.screenX != null) {
      var dy0 = dramaIt.anim ? (dramaIt.anim.y - (dramaIt.anim.liftPx != null ? dramaIt.anim.liftPx : cw * 0.14) - cw * 0.04) : dramaIt.screenY;
      var dp0 = REDUCE ? 0.6 : (0.5 + 0.5 * Math.sin(t / 200));
      if (!REDUCE && !ecoNow() && cinematicFxOn()) {
        c.save();
        var vg = c.createRadialGradient(dramaIt.screenX, dy0, cw * 1.15, dramaIt.screenX, dy0, size * 0.82);
        vg.addColorStop(0, "rgba(6,10,24,0)");
        vg.addColorStop(0.55, "rgba(6,10,24,0.12)");
        vg.addColorStop(1, "rgba(6,10,24,0.28)");
        c.fillStyle = vg;
        c.fillRect(-padX, -padY, fullSz || (size + padX * 2), fullSz || (size + padY * 2));
        c.restore();
      }
      c.save();
      c.strokeStyle = "rgba(253,224,71," + (0.62 + 0.35 * dp0).toFixed(2) + ")";
      c.lineWidth = Math.max(2.2, cw * 0.085);
      if (!ecoNow()) { c.shadowColor = "#f59e0b"; c.shadowBlur = cw * 0.42; }
      c.beginPath(); c.arc(dramaIt.screenX, dy0, cw * (0.68 + 0.1 * dp0), 0, TAU); c.stroke();
      c.restore();
    }
  }
  if (C.P.hints && st.awaitMove && canActNow() && st.validTokens) preview(c, cw, t);
  for (i = 0; i < list.length; i++) {
    it = list[i]; if (it.screenX == null) continue;
    var oy = it.anim ? (it.anim.y - (it.anim.liftPx != null ? it.anim.liftPx : cw * 0.14) - cw * 0.04) : it.screenY;
    /* 2v2 Teammate Highlight Ring */
    if (st.teams && cur && !st.winner && it.pl !== cur && it.pl.team === cur.team && !it.pl.done && it.step >= 0 && it.step < 56) {
      var tpA = REDUCE ? 0.65 : (0.48 + 0.36 * Math.sin(t / 320 + i));
      c.save();
      c.strokeStyle = "rgba(52,211,153," + tpA.toFixed(2) + ")";
      c.lineWidth = Math.max(2, cw * 0.075);
      c.setLineDash([cw * 0.13, cw * 0.09]);
      c.lineDashOffset = -t / 90;
      c.beginPath(); c.arc(it.screenX, oy, cw * 0.58, 0, TAU); c.stroke();
      c.setLineDash([]);
      if (!it.anim) {
        c.font = Math.max(8, Math.round(cw * 0.32)) + "px sans-serif";
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("🤝", it.screenX, oy - cw * 0.62);
      }
      c.restore();
    }
    var fogHidO = isFogHidden(it.pIdx);
    if (it.pl.frozen > 0 && !st.winner) {
      sp = REDUCE ? 0.5 : 0.5 + 0.5 * Math.sin(t / 240 + i); c.save();
      c.strokeStyle = "rgba(103,232,249," + (0.62 + 0.34 * sp).toFixed(2) + ")"; c.fillStyle = "rgba(6,182,212," + (0.14 + 0.08 * sp).toFixed(2) + ")"; c.lineWidth = 2.4;
      c.beginPath(); c.arc(it.screenX, oy, cw * (0.60 + 0.04 * sp), 0, TAU); c.fill(); c.stroke();
      c.font = Math.max(8, Math.round(cw * 0.34)) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("❄️", it.screenX - cw * 0.34, oy - cw * 0.36); c.restore();
    }
    if (it.pl.shield > 0 && !fogHidO) {
      sp = REDUCE ? 0.5 : 0.5 + 0.5 * Math.sin(t / 260 + i); c.save();
      c.strokeStyle = "rgba(125,211,252," + (0.55 + 0.35 * sp).toFixed(2) + ")"; c.fillStyle = "rgba(56,189,248," + (0.1 + 0.08 * sp).toFixed(2) + ")"; c.lineWidth = 2.2;
      c.beginPath(); c.arc(it.screenX, oy, cw * (0.62 + 0.05 * sp), 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.6; c.beginPath(); c.arc(it.screenX, oy, cw * 0.5, Math.PI * 1.1, Math.PI * 1.45); c.stroke(); c.restore();
    }
    if (st.revenge && it.step < 0 && it.pl.revenge && it.pl.revenge[it.tIdx] && !st.winner) {
      sp = REDUCE ? 0.5 : 0.5 + 0.5 * Math.sin(t / 210 + i); c.save();
      c.strokeStyle = "rgba(249,115,22," + (0.65 + 0.3 * sp).toFixed(2) + ")"; c.lineWidth = 2.2;
      c.beginPath(); c.arc(it.screenX, oy, cw * (0.56 + 0.06 * sp), 0, TAU); c.stroke();
      c.font = Math.max(8, Math.round(cw * 0.34)) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("🔥", it.screenX + cw * 0.34, oy - cw * 0.36);
      c.restore();
    }
    if (st.force && it.pl === cur && !st.winner && !fogHidO) {
      c.save(); c.fillStyle = "#fde047"; c.shadowColor = "#f59e0b"; c.shadowBlur = 8;
      for (k = 0; k < 3; k++) { ang = t / 320 + k * TAU / 3; c.beginPath(); c.arc(it.screenX + Math.cos(ang) * cw * 0.62, oy + Math.sin(ang) * cw * 0.62, cw * 0.07, 0, TAU); c.fill(); }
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
    if (document.getElementById("ag-card-drawer")) { if (e.code === "Escape" || e.code === "KeyC") { e.preventDefault(); closeCardDrawer(true); } return; }
    if (document.getElementById("ag-rules-modal") || document.getElementById("ag-hist-modal") || document.getElementById("ag-lb-modal") || document.getElementById("ag-badge-modal") || document.getElementById("ag-qchat-drawer")) return;
    var tg = (e.target && e.target.tagName) || ""; if (tg === "INPUT" || tg === "TEXTAREA" || tg === "BUTTON") return;
    if (C.root && C.root.querySelector(".ag-wrap.ag-peek-cz")) { if (e.code === "Escape") { e.preventDefault(); toggleInGameStudio(); } return; }
    if (e.code === "Escape" && (C.root && C.root.classList.contains("as-fs"))) return;
    if ((e.code === "KeyP" || e.code === "Escape") && !rm && !st.winner) { e.preventDefault(); ldSetPaused(!st.paused); return; }
    if (st.paused) return;
    if (e.code === "Space" && canActNow() && !st.busy && !st.awaitMove && !st.pendingNudge && !st.pendingFreeze) { e.preventDefault(); rollDice(); }
    else if (e.code === "KeyC" && ldCardsOn() && !st.winner) {
      var ciL = rm ? ldHumanIdx() : (ldSingleHumanIdx() >= 0 ? ldSingleHumanIdx() : st.turn);
      var cpL = st.players[ciL];
      if (cpL && !cpL.bot && !cpL.done && !cpL.left && !isFogHidden(ciL)) {
        e.preventDefault();
        var chipElL = host && q("#ld-chip-" + ciL, host);
        ldOpenCardDrawer(ciL, !!(st.faceToFace && chipElL && chipElL.closest && chipElL.closest(".lx-tcell")));
      }
    }
    else if (e.code === "KeyG" && canActNow()) useCard("gold");
    else if (e.code === "KeyS" && canActNow()) useCard("shield");
    else if (e.code === "KeyN" && canActNow()) useCard("nudge");
    else if (e.code === "KeyF" && canActNow()) useCard("freeze");
    else if (e.code === "KeyX" && canActNow()) useCard("sprint");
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
  return { lv: lv, pc: pc, html: '<div style="height:7px;border-radius:9px;background:rgba(255,255,255,.15);margin-top:4px;overflow:hidden"><i style="display:block;height:100%;width:' + pc + '%;background:linear-gradient(90deg,#38bdf8,#a855f7)"></i></div>' };
}
function xpHTML() {
  var L = lifeLoad(), x = xpBar(L);
  return '<div style="margin:2px 0 8px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>⭐ Lv ' + x.lv + ' · ' + TITLES[Math.min(TITLES.length - 1, x.lv - 1)] + '</span><span style="opacity:.85">' + (st.xpGain ? "+" + st.xpGain + " XP" : "") + (st.lvUp ? " · LEVEL UP! 🎉" : "") + '</span></div>' + x.html + (st.dq && st.dq.length ? '<div style="margin-top:6px;color:#fde68a">✅ Mission complete: ' + st.dq.map(esc).join(", ") + '</div>' : "") + '</div>';
}
function profileHTML() {
  var L = lifeLoad(), x = xpBar(L), D = dailyLoad();
  var h = '<div class="arc-prof arc-prof-ld lx-enter" style="animation-delay:.03s">' +
    '<div class="arc-prof-top">' +
      '<div class="arc-lv-badge"><span>LV</span><b>' + x.lv + '</b></div>' +
      '<div class="arc-prof-meta"><div class="arc-prof-nm">' + TITLES[Math.min(TITLES.length - 1, x.lv - 1)] + '</div>' +
      '<div class="arc-prof-sub"><span>⚡ ' + L.xp + ' XP · 🏆 ' + L.wins + 'W / ' + L.games + 'G</span>' + (badgeLabelOf(getEquippedBadge()) ? '<span class="lx-lob-badge">' + esc(badgeLabelOf(getEquippedBadge())) + '</span>' : '') + '</div></div>' +
      '<div class="arc-prof-acts"><button type="button" class="arc-pbtn gold" data-ld="lb" title="Weekly Leaderboard">🏆 Ranks</button><button type="button" class="arc-pbtn" data-ld="badges" aria-label="Career Badges" title="Career Badges">🏅<span class="arc-pbtn-lbl"> Badge</span></button><button type="button" class="arc-pbtn" data-ld="history" aria-label="Match History" title="Match History">' + uiIco("pc_history", "📜") + '<span class="arc-pbtn-lbl">History</span></button></div>' +
    '</div>' +
    '<div class="arc-xp-bar"><i style="width:' + x.pc + '%"></i></div>';
  var mDone = D.m.filter(function (m) { return m.done; }).length;
  h += '<button type="button" class="arc-m-tog' + (mDone === D.m.length ? " all-done" : "") + '" data-ld="tog_missions" aria-expanded="' + (cfg.missionsOpen ? "true" : "false") + '">' +
    '<span>' + (mDone === D.m.length ? '✅ Daily Missions · All Done!' : ('🎯 Daily Missions · ' + mDone + '/' + D.m.length)) + '</span>' +
    '<span class="arc-m-pill">' + (cfg.missionsOpen ? 'Hide ▴' : 'View ▾') + '</span></button>';
  if (cfg.missionsOpen) {
    h += '<div class="arc-ms">';
    D.m.forEach(function (m) {
      var d = DQ[m.k], pc = Math.min(100, Math.round(m.p / d[2] * 100));
      h += '<div class="arc-m' + (m.done ? " done" : "") + '"><span class="arc-m-tx">' + (m.done ? "✅ " : "✦ ") + d[1] + '</span>' +
        '<span class="arc-m-bar"><i style="width:' + pc + '%"></i></span><span class="arc-m-ct">' + m.p + '/' + d[2] + '</span></div>';
    });
    h += '</div>';
  }
  return h + '</div>';
}
function diffHTML() {
  var cur = cfg.diff || "normal", bCur = cfg.botStyle || "balanced";
  var items = [
    ["easy", "😊", "Easy", "#22c55e", "#16a34a", "#15803d"],
    ["normal", "🙂", "Normal", "#0ea5e9", "#2563eb", "#1d4ed8"],
    ["hard", "😎", "Hard", "#f97316", "#ef4444", "#b91c1c"],
    ["insane", "😈", "Insane", "#a855f7", "#db2777", "#86198f"],
    ["adaptive", "🧠", "Adaptive", "#06b6d4", "#6366f1", "#3730a3"]
  ];
  var styles = [
    ["balanced", "🎲 Balanced"],
    ["hunter", "⚔️ Hunter"],
    ["sprinter", "🏃 Sprinter"],
    ["fortress", "🧱 Fortress"],
    ["mixed", "🎭 Mixed"]
  ];
  var aTier = adaptiveTier(), aLbl = aTier.charAt(0).toUpperCase() + aTier.slice(1), L0 = lifeLoad();
  return '<div class="arc-sec-hd" style="margin-top:9px"><span class="arc-sec-ic" style="--c1:#f97316;--c2:#ef4444">' + ico("bot") + '</span><span>Bot Level &amp; Style</span></div>' +
    '<div class="lx-g5">' + items.map(function (d) {
      return '<button type="button" data-ld="diff" data-k="' + d[0] + '" class="lx-tile arc-t arc-diff' + (cur === d[0] ? " on" : "") + '" style="--tc:' + d[3] + ';--tc2:' + d[4] + ';--tsh:' + d[5] + '"><span class="arc-de">' + d[1] + '</span><span class="t">' + d[2] + '</span></button>';
    }).join("") + '</div>' +
    (cur === "adaptive" ? '<div class="lx-adapt-note">🧠 Adaptive AI · Currently <b>' + aLbl + '</b> (Win Streak: ' + (L0.streak | 0) + ')</div>' : '') +
    '<div class="lx-bstyle-row">' + styles.map(function (s) {
      return '<button type="button" data-ld="botstyle" data-k="' + s[0] + '" class="lx-bstyle-b' + (bCur === s[0] ? " on" : "") + '">' + s[1] + '</button>';
    }).join("") + '</div>';
}

/* ---- v3.6: move preview, win fireworks, series score, comeback boost ---- */
function fireworks(pl) {
  var cols = [pl.color, "#fde047", "#ffffff", "#38bdf8", "#f472b6"];
  for (var k = 0; k < 9; k++) (function (k) { later(function () {
    var x = size * (0.12 + Math.random() * 0.76), y = size * (0.1 + Math.random() * 0.55), col = cols[k % cols.length];
    spawnSparks(x, y, col, 16); if (k % 2 === 0) spawnRing(x, y, col, size * 0.16); if (k % 2 === 0) playSfx("pop", ldPan(x, y, 1.85)); if (k % 4 === 0) vibrate([12]);
  }, 340 * k + 120); })(k);
}
function comeback() {
  if (!ldCardsOn() || st.players.length < 2) return;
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
  var pl = st.players[st.turn], dv = st.dice, allowP = !st._sprintMove;
  if (st && st.blockade) {
    pl.tokens.forEach(function (stB, tkB) {
      if (st.validTokens.indexOf(tkB) >= 0) return;
      var pthB = ldMovePath(pl, stB, dv, tkB, allowP);
      if (!pthB) return;
      var wallSq = -1;
      for (var wj = 0; wj < pthB.length; wj++) {
        if (isTrackStep(pthB[wj]) && isBlockadeSq(trackIdx(pl.seat, pthB[wj]), pl)) { wallSq = pthB[wj]; break; }
      }
      if (wallSq >= 0) {
        var wpB = tokenCoords(pl.seat, tkB, wallSq, size);
        c.save(); c.globalAlpha = 0.88;
        c.font = Math.max(10, Math.round(cw * 0.44)) + "px sans-serif";
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("🧱", wpB.x, wpB.y - cw * 0.56);
        c.restore();
      }
    });
  }
  st.validTokens.forEach(function (tk) {
    var step = pl.tokens[tk], dest = ldDestStep(pl, step, dv, tk, allowP), a = tokenCoords(pl.seat, tk, step, size), b = tokenCoords(pl.seat, tk, dest < 0 ? 0 : dest, size), m = scoreMove(pl, tk, dv, allowP);
    var isW = step >= 0 && dv === 6 && allowP && nextSafeStarStep(pl, step) === dest;
    var sp = REDUCE ? 0.5 : 0.5 + 0.5 * Math.sin(t / 240), em = m.why === "snipe at Home gate" ? "🎯" : m.why === "capture an opponent" ? "⚔️" : m.why === "warp to the next Safe Star" ? "✨" : m.why === "finish a piece" ? "🏠" : m.why === "grab a mystery crate" ? "🎁" : m.why === "form a blockade" ? "🧱" : m.why === "land on a safe square" ? "⭐" : m.why === "escape danger" ? "💨" : "";
    c.save(); c.globalAlpha = isW ? 0.92 : 0.75; c.strokeStyle = isW ? "#c084fc" : pl.color; c.lineWidth = isW ? 3 : 2.4; c.setLineDash([cw * 0.14, cw * 0.1]); c.lineDashOffset = -t / 55;
    c.beginPath(); c.moveTo(a.x, a.y);
    if (isW) { c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - cw * 1.15, b.x, b.y); } else { c.lineTo(b.x, b.y); }
    c.stroke(); c.setLineDash([]);
    c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, cw * (0.34 + 0.06 * sp), 0, TAU); c.stroke();
    c.fillStyle = alpha(pl.color, 0.3); c.fill();
    if (em) { c.globalAlpha = 1; c.font = Math.round(cw * 0.5) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(em, b.x, b.y - cw * 0.62); }
    c.restore();
  });
  /* Hunt & Danger Distance Tags above nearby rivals (⚔️ N ahead to capture, ⚠️ N behind hunting) */
  var huntSq = {}, dangerSq = {}, rqP = ldRotQ();
  st.validTokens.forEach(function (tk) {
    var step = pl.tokens[tk];
    if (!isTrackStep(step)) return;
    var mySq = trackIdx(pl.seat, step);
    st.players.forEach(function (o) {
      if (o === pl || o.done || (st.teams && o.team === pl.team)) return;
      o.tokens.forEach(function (os) {
        if (!isTrackStep(os)) return;
        var oSq = trackIdx(o.seat, os);
        var dAhead = (oSq - mySq + 52) % 52;
        if (dAhead >= 1 && dAhead <= 6 && !isSafeSq(oSq) && !(o.shield > 0)) {
          if (!huntSq[oSq] || dAhead < huntSq[oSq]) huntSq[oSq] = dAhead;
        }
        var dBehind = (mySq - oSq + 52) % 52;
        if (dBehind >= 1 && dBehind <= 6 && !isSafeSq(mySq) && !(pl.shield > 0)) {
          if (!dangerSq[oSq] || dBehind < dangerSq[oSq]) dangerSq[oSq] = dBehind;
        }
      });
    });
  });
  var drawDistBadge = function (sqIdx, label, bgCol, bdCol, txCol, yOff) {
    var tcB = TRACK[sqIdx], ptB = rotPt((tcB[0] + 0.5) * cw, (tcB[1] + 0.5) * cw, size, rqP);
    var fsB = Math.max(8, Math.round(cw * 0.25));
    c.save();
    c.font = "900 " + fsB + "px sans-serif";
    var bwB = Math.max(cw * 0.78, c.measureText(label).width + cw * 0.22), bhB = cw * 0.42;
    var bxB = Math.max(2, Math.min(size - bwB - 2, ptB.x - bwB / 2));
    var byB = Math.max(2, ptB.y - cw * yOff - bhB / 2);
    c.fillStyle = bgCol; c.strokeStyle = bdCol; c.lineWidth = 1.4;
    rr(c, bxB, byB, bwB, bhB, bhB / 2); c.fill(); c.stroke();
    c.fillStyle = txCol; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(label, bxB + bwB / 2, byB + bhB / 2 + 0.5);
    c.restore();
  };
  var skP;
  for (skP in huntSq) drawDistBadge(+skP, "⚔️ " + huntSq[skP], "rgba(185,28,28,.92)", "#fde047", "#ffffff", 0.68);
  for (skP in dangerSq) drawDistBadge(+skP, "⚠️ " + dangerSq[skP], "rgba(15,23,42,.92)", "#fb923c", "#fed7aa", huntSq[skP] ? 1.12 : 0.68);
}
    function canActNow() {
      if (!st || st.paused || st.winner || st.waitSyncId) return false;
      if (rm) return !rm.spectator && st.players[st.turn].uid === rm.uid;
      return !st.players[st.turn].bot;
    }

    function afterDice(val, rawVal) { try { spawnRing(size / 2, size / 2, st.players[st.turn].color, size * 0.28); } catch (e) { }
      var turn = st.turn, pl = st.players[turn];
      if (!pl) return;
      var natVal = rawVal != null ? rawVal : val, isNatSix = natVal === 6;
      st._lastRawDice = Math.max(1, Math.min(6, natVal | 0));
      st._sprintMove = !!(rawVal != null && val !== rawVal);
      if (isNatSix) {
        st.sixes = (st.sixes || 0) + 1; vibrate([30, 30, 60]);
        if (st.sixes >= 3) {
          playCrowd("gasp", ldSeatPan(pl.seat)); var vBurnL = playVoice("burn", ldSeatPan(pl.seat), { priority: true }); playSfx("six", ldSeatPan(pl.seat), { stinger: !!vBurnL });
          setMsg(pl.name + " rolled three 6s! Turn skipped");
          toast("3 SIXES 💨", "#64748b");
          spawnSparks(size / 2, size / 2, "#94a3b8", 22);
          var dwb = dwEl(turn); if (dwb) { dwb.classList.add("dice-burn"); later(function () { dwb.classList.remove("dice-burn"); }, api.dur(850)); }
          if (rm) { st.moveId = Math.max((st.moveId || 0) + 1, Date.now()); rm.lastSkipId = st.moveId; var rSkB = st._curRollId || 0; st._curRollId = 0; rmUpdate({ "ld.lastSkip": { by: turn, dice: val, reason: "burn", id: st.moveId, rollId: rSkB }, "ld.dice": val }, 2, "move"); }
          armBusyWatch();
          later(function () { if (st && !st.winner && st.turn === turn) endTurn(false, true); }, api.dur(900));
          return;
        }
        if (st.sixes === 2) playCrowd("cheer", ldSeatPan(pl.seat));
        var vSixL = playVoice(st.sixes === 2 ? "double_six" : "six", ldSeatPan(pl.seat));
        playSfx("six", ldSeatPan(pl.seat), { stinger: !!vSixL });
        toast(st.sixes === 2 ? "DOUBLE SIX! 🔥🔥" : "SIX! 🔥", pl.color, st.sixes !== 2);
        feed("🎲 " + pl.name + " rolled a SIX" + (st.sixes === 2 ? " — one more and the turn is lost!" : "!"));
        spawnSparks(size / 2, size / 2, pl.color, 18);
      } else { st.sixes = 0; }

      var allowY = !st._sprintMove;
      var valid = legalMoves(pl, val, allowY);
      if (!valid.length) {
        st._sprintMove = false;
        var hitWall = false;
        if (st && st.blockade) {
          for (var bt = 0; bt < pl.tokens.length; bt++) {
            var bpth = ldMovePath(pl, pl.tokens[bt], val, bt, allowY);
            if (bpth && bpth.some(function (st0) { return isTrackStep(st0) && isBlockadeSq(trackIdx(pl.seat, st0), pl); })) { hitWall = true; break; }
          }
        }
        setMsg(hitWall ? ("🧱 Blocked by a 2-piece wall! No moves for " + pl.name) : ("No valid moves for " + pl.name));
        if (hitWall) { toast("🧱 BLOCKED BY WALL!", "#f97316"); playSfx("error"); }
        if (rm) { st.moveId = Math.max((st.moveId || 0) + 1, Date.now()); rm.lastSkipId = st.moveId; var rSkN = st._curRollId || 0; st._curRollId = 0; rmUpdate({ "ld.lastSkip": { by: turn, dice: val, rawDice: natVal, natSix: isNatSix, reason: "nomove", id: st.moveId, rollId: rSkN }, "ld.dice": val }, 2, "move"); }
        armBusyWatch();
        /* clean no-move transition */
        later(function () { if (st && !st.winner && st.turn === turn) endTurn(isNatSix, true); }, api.dur(800));
        return;
      }
      if (pl.bot) {
        var pick = pickBestBotToken(pl, valid, val, allowY);
        armBusyWatch();
        later(function () { if (st && !st.winner && st.turn === turn) executeTokenMove(turn, pick, val, true, isNatSix); }, api.dur(600));
        return;
      }
      var prefValid = (st.revenge && val === 6) ? valid.slice().sort(function (a, b) {
        var ra = (pl.tokens[a] < 0 && pl.revenge && pl.revenge[a]) ? 1 : 0;
        var rb = (pl.tokens[b] < 0 && pl.revenge && pl.revenge[b]) ? 1 : 0;
        return ra - rb;
      }) : valid;
      var uniq = prefValid.filter(function (v, i) { return prefValid.findIndex(function (w) { return pl.tokens[w] === pl.tokens[v]; }) === i; });   /* pieces on the same spot (e.g. two in the yard) count as one choice; saves Revenge tokens when rolling 6 */
      var mode = autoModeNow(ldIsLocal()), pilot = ldIsPilot();
      if (pilot) {
        var pb = bestMove(pl, valid, val, allowY);
        ldFlashAndMove(pl, pb.t, val, st.afkPilot ? "🤖 AFK" : "🤖 PILOT");
        return;
      }
      if (mode === "smart") {
        if (uniq.length === 1) {
          ldFlashAndMove(pl, uniq[0], val, "⚡ AUTO");
          return;
        }
        /* Smart quick-finish: if exactly one piece can reach Home (56) and no rival capture is competing, finish automatically */
        var fins = uniq.filter(function (t) { return pl.tokens[t] >= 0 && ldDestStep(pl, pl.tokens[t], val, t, allowY) === 56; });
        var hasCap = uniq.some(function (t) { return scoreMove(pl, t, val, allowY).why === "capture an opponent"; });
        if (fins.length === 1 && !hasCap) {
          ldFlashAndMove(pl, fins[0], val, "⚡ HOME");
          return;
        }
      }
      clearTimeout(ldBusyWatchT); ldBusyWatchT = 0;
      ldCam.hold = null; st._camZoom = false;
      st.busy = false; st._busyAt = 0; st.awaitMove = true; st.validTokens = valid;
      var hb = bestMove(pl, valid, val, allowY); setMsg((st._sprintMove ? ("⚡ 2× Sprint (" + val + ") · ") : "") + "Tap a glowing piece" + (hb && hb.why ? " · 💡 You can " + hb.why : ""));
      updateHUD(); kickLoop();
    }

    var ldPilotT = 0, ldPilotKey = "";
    function clearPilot() { clearTimeout(ldPilotT); ldPilotT = 0; ldPilotKey = ""; }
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
      clearPilot(); ldTimer.stop();
      var actTurn = st.turn, flashId = (st._flashId = (st._flashId || 0) + 1);
      st.busy = true; st.awaitMove = false; st.validTokens = [];
      armBusyWatch();
      if (size) {
        var fp = tokenCoords(pl.seat, tIdx, pl.tokens[tIdx], size);
        spawnRing(fp.x, fp.y, "#fde047", size * 0.12);
        spawnSparks(fp.x, fp.y, "#fde047", 8);
        ldPop(label || "⚡ AUTO", fp.x, fp.y - size * 0.055, "#fde047", 680);
      }
      updateHUD(); kickLoop();
      later(function () {
        if (st && !st.winner && st.turn === actTurn && st._flashId === flashId) sendAndMove(tIdx, val);
      }, api.dur(240));
    }
    var ldTimer = makeTurnTimer({
      getCard: function (i) { return host ? q("#ld-chip-" + i, host) : null; },
      isPaused: function () {
        if (!rm && (document.hidden || (st && st.paused) || (C.root && C.root.querySelector(".ag-wrap.ag-peek-cz")) || document.getElementById("ag-rules-modal") || document.getElementById("ag-badge-modal") || document.getElementById("ag-qchat-drawer") || document.getElementById("ag-card-drawer"))) return true;
        return !st || st.busy || !!st.winner || !!st.finPanel || !!st.pendingNudge || (!rm && !!st.pendingFreeze);
      },
      onWarn: function () { playSfx("tick"); vibrate("tap"); },
      onExpire: function () {
        if (!st || st.busy || st.winner || !canActNow() || ldIsLocal()) return;
        st.afkCount = (st.afkCount || 0) + 1;
        if (st.afkCount >= 2 && !st.afkPilot) {
          st.afkPilot = true;
          toast("🤖 AFK Copilot ON", "#10b981");
        }
        if (st.pendingFreeze) {
          st.pendingFreeze = null;
          var oldF = host && q(".lx-nudge-bar", host); if (oldF) oldF.remove();
        }
        if (st.awaitMove && st.validTokens && st.validTokens.length) {
          var pl = st.players[st.turn], bm = bestMove(pl, st.validTokens, st.dice, !st._sprintMove);
          toast("⏱ Auto Move!", "#f59e0b");
          ldFlashAndMove(pl, bm.t, st.dice, "⏱ AUTO");
        } else {
          toast("⏱ Auto Roll!", "#f59e0b");
          rollDice("timeout");
        }
      }
    });
    function ldSchedulePilot() {
      if (!st || st.paused || st.busy || st.winner || st.finPanel || st.pendingNudge || !canActNow() || !ldIsPilot()) {
        clearPilot();
        return;
      }
      var pk = st.turn + "|" + (st.awaitMove ? "m" : "r") + "|" + (st.moveId || 0) + "|" + (st.turns || 0) + "|" + (st.sixes || 0) + "|" + (st.dice || 0) + "|" + (st.afkPilot ? 1 : 0);
      if (ldPilotT && ldPilotKey === pk) return;
      clearPilot(); ldPilotKey = pk;
      ldPilotT = later(function () {
        ldPilotT = 0; ldPilotKey = "";
        if (!st || st.paused || st.busy || st.winner || st.pendingNudge || !canActNow() || !ldIsPilot()) return;
        if (st.awaitMove && st.validTokens && st.validTokens.length) {
          var plP = st.players[st.turn], bmP = bestMove(plP, st.validTokens, st.dice, !st._sprintMove);
          ldFlashAndMove(plP, bmP.t, st.dice, st.afkPilot ? "🤖 AFK" : "🤖 PILOT");
        } else if (!st.awaitMove) {
          rollDice("pilot");
        }
      }, api.dur(st.awaitMove ? 320 : 480));
    }

    function sendAndMove(tIdx, val) {
      ldTimer.stop(); clearPilot();
      var natSixM = (val === 6 && !st._sprintMove);
      st.moveId = Math.max((st.moveId || 0) + 1, Date.now());
      if (rm) {
        var rollEv = st._curRollId || 0; st._curRollId = 0;
        rm.lastMoveId = st.moveId;
        var rawD = (st._lastRawDice >= 1 && st._lastRawDice <= 6) ? st._lastRawDice : ldFaceVal(val, natSixM);
        rmUpdate({
          "ld.lastMove": { by: st.turn, tIdx: tIdx, dice: val, rawDice: rawD, natSix: natSixM, id: st.moveId, rollId: rollEv },
          "ld.dice": val
        }, 2, "move");
      }
      executeTokenMove(st.turn, tIdx, val, true, natSixM);
    }

    function rollDice(byBot, afterCard) {
      if (!st || st.paused || st.winner || st.busy || st.awaitMove || st.pendingNudge || st.pendingFreeze) return;
      var playedCard = false;
      if (byBot === true) { if (rm || C.P.tab !== "ludo" || !st.players[st.turn].bot) return; if (!afterCard) playedCard = botCards(st.players[st.turn]); }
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
              toast("✋ Back in control", "#f59e0b");
            }
          }
        } else if (!afterCard && ldCardsOn() && (byBot === "pilot" || st.afkPilot || (ldIsLocal() && curPl && curPl.pilot))) {
          playedCard = botCards(curPl);
        }
      }
      if (playedCard) {
        clearPilot(); ldTimer.stop();
        var cardTurn = st.turn;
        st.busy = true; armBusyWatch(); updateHUD();
        later(function () {
          if (st && !st.winner && st.turn === cardTurn) {
            st.busy = false; st._busyAt = 0; clearTimeout(ldBusyWatchT); ldBusyWatchT = 0;
            rollDice(byBot, true);
          }
        }, Math.round(api.dur(640)));
        return;
      }
      ldCam.hold = null;
      clearPilot(); ldTimer.stop();
      var turn = st.turn, usedGold = !!st.force; st._turnSpentCard = usedGold ? { gold: 1 } : null;
      var rngFnL = (!rm && st.rng) ? st.rng : Math.random;
      var finalVal = st.force ? (function () { var f = st.force; st.force = 0; return f; })() : (1 + Math.floor(rngFnL() * 6)), ms = diceThrowDur(rm ? 820 : 1150);
      st._curRollId = 0;
      if (rm && !st.nudgeArmed) {
        var rEv = Math.max((st.moveId || 0) + 1, Date.now());
        st._curRollId = rEv; rm.lastRollEvId = rEv;
        rmUpdate({ "ld.lastRoll": { by: turn, dice: finalVal, id: rEv }, "ld.dice": finalVal }, 0, "roll");
      }
      st.busy = true; armBusyWatch(); updateHUD(); playSfx("dice", ldSeatPan(st.players[turn].seat)); vibrate("roll"); kickLoop();
      dieVisual(turn, finalVal, ms);
      clearTimeout(diceT);
      diceT = later(function () {
        if (!st || !st.players[turn] || st.turn !== turn) return;
        st.dice = finalVal; st.players[turn].lastDice = finalVal; refreshLast(turn);
        var d = dieEl(turn); if (d) { d.classList.remove("land"); void d.offsetWidth; d.classList.add("land"); }
        if (api.getDiceThrow && api.getDiceThrow() === "slam" && size) { spawnRing(size / 2, size / 2, st.players[turn].color, size * 0.24); microShakeEl(q(".lx-bw", host)); vibrate(14); }
        if (ldCardsOn() && st.nudgeArmed && !st.players[turn].bot && !ldIsPilot()) {
          st.nudgeArmed = false;
          clearTimeout(ldBusyWatchT); ldBusyWatchT = 0;
          ldShowNudge(turn, finalVal);
          return;
        }
        if (st.nudgeArmed) {
          st.nudgeArmed = false;
          if (ldCardsOn() && st.players[turn] && !st.players[turn].bot && st.players[turn].cards) {
            st.players[turn].cards.nudge = (st.players[turn].cards.nudge | 0) + 1;
          }
        }
        if (st.sprintArmed) {
          st.sprintArmed = false;
          if (finalVal === 6) {
            if (st.players[turn] && st.players[turn].cards) st.players[turn].cards.sprint = (st.players[turn].cards.sprint | 0) + 1;
            toast("⚡ Rolled 6 — Sprint saved!", "#fbbf24", true);
            playSfx("refund", ldSeatPan(st.players[turn].seat));
            afterDice(finalVal, finalVal);
          } else {
            var spVal = finalVal * 2;
            st._turnSpentCard = st._turnSpentCard || {}; st._turnSpentCard.sprint = 1;
            st.dice = spVal;
            toast("⚡ 2× SPRINT → " + spVal + "!", "#f97316");
            ldPop("⚡ 2× SPRINT → " + spVal + "!", size / 2, size * 0.44, "#fde047", 1150, { banner: true });
            playSfx("sprint", ldSeatPan(st.players[turn].seat)); vibrate("sprint");
            feed("⚡ " + st.players[turn].name + " doubled " + finalVal + " → " + spVal + " with 2× Sprint!");
            afterDice(spVal, finalVal);
          }
          return;
        }
        afterDice(finalVal, finalVal);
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
          var vt = st.validTokens[j], ds = ldDestStep(dpPl, dpPl.tokens[vt], st.dice, vt, !st._sprintMove);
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
          if (st.afkPilot || autoModeNow() === "pilot") {
            st.afkPilot = false;
            if (autoModeNow() === "pilot") setPref("autoMode", "smart");
            toast("✋ Back in control", "#f59e0b");
          }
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
        closeCardDrawer(); clearTimeout(botT); clearTimeout(ldPilotT); ldTimer.stop(); ldNudge(-1);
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

    var lastBellAt = 0;
    function sendEmoji(emo, isBell) {
      if (!st || !rm) return;
      var now = Date.now();
      if (isBell) {
        if (now - lastBellAt < 6000) { toast("🔔 Bell cooling down…", "#94a3b8", true); return; }
        lastBellAt = now;
      }
      var myIdx = rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
      if (myIdx < 0) {
        ldPop("👁️ " + emo, size / 2, size * 0.22, "#7dd3fc", 1100);
      } else {
        showReaction(myIdx, emo);
      }
      if (isBell) {
        triggerHurryFx(q("#ld-chip-" + st.turn, host), dwEl(st.turn));
      } else {
        playSfx("click");
      }
      rm.F.updateDoc(rm.ref, { "ld.react": { by: myIdx, emo: emo, bell: !!isBell, target: st.turn, name: savedName(), id: now } }).catch(function () { });
    }

    /* ---------- Online Rooms for Ludo ---------- */
    function ldActivePlayers(pls, excludeUid) {
      return (pls || []).filter(function (p) { return p && p.uid !== excludeUid && !p.left && !p.done; });
    }
    function ldRemainingWinner(pls, excludeUid, isTeams) {
      var rem = ldActivePlayers(pls, excludeUid);
      if (!rem.length) return null;
      if (isTeams) {
        var tms = {}; rem.forEach(function (p) { tms[p.team] = 1; });
        return Object.keys(tms).length <= 1 ? rem[0] : null;
      }
      return rem.length === 1 ? rem[0] : null;
    }
    function sendLdForfeit(r, curSt) {
      if (!r || r.spectator || !r.data || r.data.status !== "playing" || !curSt) return;
      var myP = curSt.players.find(function (p) { return p.uid === r.uid; });
      var myNm = (myP && myP.name) || savedName();
      var leftArr = ((r.data.ld && Array.isArray(r.data.ld.leftUids)) ? r.data.ld.leftUids : []).slice();
      if (leftArr.indexOf(r.uid) < 0) leftArr.push(r.uid);
      var up = { "ld.leftUids": leftArr };
      up["players." + r.uid + ".left"] = true;
      var sole = ldRemainingWinner(curSt.players, r.uid, curSt.teams);
      if (sole) {
        var wIdx = curSt.players.indexOf(sole);
        up.status = "finished"; up.forfeitId = r.uid; up.endReason = "forfeit";
        up["ld.winner"] = wIdx;
        up["ld.msg"] = "🚪 " + myNm + " left — " + (curSt.teams ? ("Team " + (sole.team === 0 ? "A" : "B")) : sole.name) + " wins!";
      } else if (curSt.players[curSt.turn] && curSt.players[curSt.turn].uid === r.uid) {
        var nx = curSt.turn, nL = curSt.players.length, kk;
        for (kk = 1; kk <= nL; kk++) { var ci = (curSt.turn + kk) % nL; if (curSt.players[ci].uid !== r.uid && !curSt.players[ci].left && !curSt.players[ci].done) { nx = ci; break; } }
        var fId = Math.max((curSt.moveId || 0) + 1, Date.now());
        up["ld.turn"] = nx; up["ld.sixes"] = 0; up["ld.moveId"] = fId;
        up["ld.msg"] = "🚪 " + myNm + " left — " + turnTxt(curSt.players[nx].name);
      } else {
        up["ld.msg"] = "🚪 " + myNm + " left the match";
      }
      r.F.updateDoc(r.ref, up).catch(function () { });
    }
    if (!window._ldUnloadBound) {
      window._ldUnloadBound = true;
      window.addEventListener("pagehide", function () { if (rm && st && !st.winner) sendLdForfeit(rm, st); });
    }
    function leaveOnline() {
      if (!rm) return;
      closeQuickChatDrawer(); closeCardDrawer();
      clearOnlineRoom("ludo");
      var r = rm, prevSt = st; rm = null; lookEnd(); st = null; gen++; hiddenAnims = []; ldTimer.stop(); clearTimeout(ldPilotT); ldPilotKey = "";
      clearTimeout(r.wd); clearTimeout(r.syncT); clearTimeout(ldBusyWatchT); ldBusyWatchT = 0; clearTimeout(ldNudgeT); ldNudgeT = 0;
      if (r.unsub) r.unsub();
      if (r.spectator && r.F && r.F.deleteField) {
        var du = {}; du["spectators." + r.uid] = r.F.deleteField();
        r.F.updateDoc(r.ref, du).catch(function () { });
      } else if (r.isHost && r.data && r.data.status === "waiting") {
        r.F.deleteDoc(r.ref).catch(function () { });
      } else if (!r.isHost && r.data && r.data.status === "waiting" && r.F && r.F.deleteField) {
        var gp = {}; gp["players." + r.uid] = r.F.deleteField();
        r.F.updateDoc(r.ref, gp).catch(function () { });
      } else if (!r.spectator && r.data && r.data.status === "playing" && prevSt) {
        sendLdForfeit(r, prevSt);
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
            var rTitle = normRoomTitle(cfg.roomTitle); saveRoomTitle(rTitle);
            var pl = {}; pl[f.uid] = { name: name, piece: cfg.myPiece || "", avatar: initAv, badge: badgeLabelOf(getEquippedBadge()), joinedAt: Date.now() };
            return F.setDoc(ref, {
              gameType: "ludo", status: "waiting", hostId: f.uid, roomTitle: rTitle, turnSec: normTurnSec(C.P.turnSec), maxPlayers: cfg.count, turbo: !!cfg.turbo, powerCards: !!cfg.onlineCards, crates: !!cfg.crates, teams: !!(cfg.count === 4 && cfg.teams), rush: !!cfg.rush, bounty: !!cfg.bounty, capUnlock: !!cfg.capUnlock, blockade: !!cfg.blockade, suddenDeath: !!cfg.suddenDeath, revenge: !!cfg.revenge, lastStand: !!cfg.lastStand, noMercy: !!cfg.noMercy, starWarp: !!cfg.starWarp, shieldSwap: !!cfg.shieldSwap, fogYard: !!cfg.fogYard, homeBounce: !!cfg.homeBounce,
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
          var up = {}; up["players." + f.uid] = { name: name, piece: cfg.myPiece || "", avatar: joinAv, badge: badgeLabelOf(getEquippedBadge()), joinedAt: Date.now() };
          return F.updateDoc(ref, up).then(function () { return { code: code, ref: ref, f: f, spec: false, isHost: isHostJoin }; });
        });
      }).then(function (res) {
        attachRoom(res.code, res.ref, res.f, !!res.isHost, res.spec);
      }).catch(function (e) {
        if (msg) msg.textContent = fbErr(e);
      }).then(function () { busy = false; });
    }

    function startOnlineMatch(isRematch) {
      if (!rm || !rm.isHost || !rm.data || rm.starting) return;
      var d = rm.data, uids = Object.keys(d.players).filter(function (u0) {
        return !isRematch || !(d.players[u0] && d.players[u0].left);
      }).sort(function (a, b) {
        return a === d.hostId ? -1 : b === d.hostId ? 1 : (d.players[a].joinedAt || 0) - (d.players[b].joinedAt || 0);
      });
      if (uids.length < 2) return;
      rm.starting = true;
      var useTurbo = (isRematch && rm.rematchTurbo != null) ? !!rm.rematchTurbo : !!d.turbo;
      var useTeams = uids.length === 4 && ((isRematch && rm.rematchTeams != null) ? !!rm.rematchTeams : !!d.teams);
      var useRush = !!d.rush && !d.bounty, useBnt = !!d.bounty, useCapU = !!d.capUnlock, useBlk = !!d.blockade, useSD = !!d.suddenDeath;
      var useRev = !!d.revenge, useLS = !!d.lastStand, useNM = !!d.noMercy, useSW = !!d.starWarp, useShSw = !!d.shieldSwap, useFogY = !!d.fogYard, useHB = !!d.homeBounce;
      var useCards = !!d.powerCards, useCrates = !!d.crates;
      var initToks = uids.map(function () { return { t: useBnt ? (useTurbo ? [0, -1] : [0, -1, -1, -1]) : (useTurbo ? [0, -1] : [-1, -1, -1, -1]) }; });
      var initCards = uids.map(function () { return { gold: 0, shield: 0, nudge: 0, freeze: 0, sprint: 0 }; });
      var initCrates = useCrates ? ldSpawnCrates([], null, 2) : [];
      var nextRound = isRematch ? (((d.ld && d.ld.round) || 1) + 1) : 1;
      var rmRef = rm;
      var upStart = {
        status: "playing",
        endReason: null,
        forfeitId: null,
        turbo: useTurbo,
        teams: useTeams,
        ld: { round: nextRound, turnSec: normTurnSec(d.turnSec != null ? d.turnSec : C.P.turnSec), powerCards: useCards, cards: initCards, shields: uids.map(function () { return 0; }), frozen: uids.map(function () { return 0; }), cratesOn: useCrates, crates: initCrates, leftUids: [], lastCard: null, lastRoll: null, teams: useTeams, rush: useRush, bounty: useBnt, capUnlock: useCapU, blockade: useBlk, suddenDeath: useSD, suddenActive: false, revengeOn: useRev, lastStand: useLS, noMercy: useNM, starWarp: useSW, shieldSwap: useShSw, fogYard: useFogY, homeBounce: useHB, teamSwaps: [1, 1], turns: 0, scores: uids.map(function () { return 0; }), caps: uids.map(function () { return 0; }), unlocked: uids.map(function () { return false; }), revenge: uids.map(function () { return { r: [] }; }), order: uids, tokens: initToks, turn: 0, dice: 6, sixes: 0, moveId: 0, lastMove: null, winner: null, msg: d.players[uids[0]].name + "'s turn" }
      };
      if (isRematch) uids.forEach(function (u0) { upStart["players." + u0 + ".left"] = false; });
      rm.F.updateDoc(rm.ref, upStart).catch(function () { }).then(function () { if (rmRef) rmRef.starting = false; });
    }

    function armWatch(turnIdx, sig) {
      if (!rm || rm.spectator || !st || rm.sig === sig) return;
      rm.sig = sig; clearTimeout(rm.wd);
      var me = st.players.findIndex(function (p) { return p.uid === rm.uid; });
      if (me < 0 || me === turnIdx) return;
      var rank = 0, k;
      for (k = 0; k < me; k++) if (k !== turnIdx && !st.players[k].left && !st.players[k].done) rank++;
      rm.wd = setTimeout(function () {
        if (!rm || !st || st.winner || rm.sig !== sig) return;
        rm.toCounts = rm.toCounts || {};
        var tPl = st.players[turnIdx]; if (!tPl) return;
        rm.toCounts[tPl.uid] = (rm.toCounts[tPl.uid] || 0) + 1;
        var toId = Math.max((st.moveId || 0) + 1, Date.now());
        st.moveId = toId;
        if (rm.toCounts[tPl.uid] >= 2) {
          var leftArr = ((rm.data && rm.data.ld && Array.isArray(rm.data.ld.leftUids)) ? rm.data.ld.leftUids : []).slice();
          if (leftArr.indexOf(tPl.uid) < 0) leftArr.push(tPl.uid);
          var sole = ldRemainingWinner(st.players, tPl.uid, st.teams);
          if (sole) {
            rm.F.updateDoc(rm.ref, { status: "finished", forfeitId: tPl.uid, endReason: "forfeit", "ld.leftUids": leftArr, "ld.winner": st.players.indexOf(sole), "ld.msg": "🚪 " + tPl.name + " disconnected — " + sole.name + " wins!" }).catch(function () { });
            return;
          }
          tPl.left = true; tPl.done = true;
          var nxD = finNext(st, turnIdx);
          rm.F.updateDoc(rm.ref, { "ld.leftUids": leftArr, "ld.turn": nxD, "ld.turns": (st.turns || 0) + 1, "ld.sixes": 0, "ld.moveId": toId, "ld.msg": "🚪 " + tPl.name + " disconnected — " + turnTxt(st.players[nxD].name) }).catch(function () { });
          return;
        }
        var nx = finNext(st, turnIdx);
        rm.F.updateDoc(rm.ref, { "ld.turn": nx, "ld.turns": (st.turns || 0) + 1, "ld.sixes": 0, "ld.moveId": toId, "ld.msg": tPl.name + " timed out — " + turnTxt(st.players[nx].name) }).catch(function () { });
      }, ((st && st.turnSec === 0) ? 90000 : ((st && st.turnSec != null ? st.turnSec * 1000 : 18000) + 10000)) + rank * 4000);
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
    function reconcileOnlineLd(force) {
      if (!rm || !st || st.winner) return;
      if (!force && (st.busy || (rm.pending && rm.pending.length))) return;
      var d = rm.data, ld = d && d.ld;
      if (!d || d.status !== "playing" || !ld) return;
      var latestId = Math.max(rm.lastMoveId || 0, rm.lastSkipId || 0);
      var myTurnInDoc = st.players[ld.turn] && st.players[ld.turn].uid === rm.uid;
      if (!force && (ld.moveId || 0) < latestId && (ld.turns || 0) <= (st.turns || 0) && !(ld.turn !== st.turn && myTurnInDoc)) return;
      if (force) {
        gen++; clearTimeout(diceT);
        st.players.forEach(function (p0) { p0.anims = []; });
        st.busy = false; st._busyAt = 0; st._curRollId = 0; st._flashId = (st._flashId || 0) + 1; st.awaitMove = false; st.validTokens = []; st.pendingNudge = null; st.pendingFreeze = null; st._sprintMove = false; st.sprintArmed = false;
        clearTimeout(ldNudgeT); ldNudgeT = 0; clearTimeout(ldBusyWatchT); ldBusyWatchT = 0; clearPilot();
        var oldNb = host && q(".lx-nudge-bar", host); if (oldNb) oldNb.remove();
      }
      st._curRollId = 0;
      if (st.waitSyncId && (force || (ld.moveId || 0) >= st.waitSyncId || (ld.turns || 0) > (st.turns || 0) || myTurnInDoc)) { st.waitSyncId = 0; st._waitAt = 0; clearTimeout(rm.syncT); }
      st.turn = ld.turn; st.sixes = ld.sixes || 0;
      if (ld.turns != null) st.turns = ld.turns;
      if (ld.suddenActive != null) {
        var wasSdR = !!st.suddenActive;
        st.suddenActive = !!ld.suddenActive;
        if (!wasSdR && st.suddenActive && st.suddenDeath) {
          toast("💀 SUDDEN DEATH!", "#ef4444");
          ldPop("💀 SAFE STARS GONE!", size / 2, size * 0.62, "#fca5a5", 1600);
          playSfx("danger"); flash("#ef4444");
        }
      }
      if (Array.isArray(ld.teamSwaps)) st.teamSwaps = ld.teamSwaps.slice();
      st.players.forEach(function (p, i) {
        if (ld.tokens[i] && ld.tokens[i].t) p.tokens = ld.tokens[i].t.slice();
        if (ld.scores && ld.scores[i] != null) p.pts = ld.scores[i];
        if (Array.isArray(ld.caps) && ld.caps[i] != null) stat(i).cap = ld.caps[i] | 0;
        if (ld.unlocked && ld.unlocked[i] != null) p.unlocked = !!ld.unlocked[i];
        if (Array.isArray(ld.revenge) && ld.revenge[i] && Array.isArray(ld.revenge[i].r)) p.revenge = ld.revenge[i].r.slice();
        if (st.onlineCards && Array.isArray(ld.cards) && ld.cards[i]) p.cards = { gold: ld.cards[i].gold | 0, shield: ld.cards[i].shield | 0, nudge: ld.cards[i].nudge | 0, freeze: ld.cards[i].freeze | 0, sprint: ld.cards[i].sprint | 0 };
        if (st.onlineCards && Array.isArray(ld.shields) && ld.shields[i] != null) p.shield = ld.shields[i] | 0;
        if (st.onlineCards && Array.isArray(ld.frozen) && ld.frozen[i] != null) p.frozen = ld.frozen[i] | 0;
        if (st.teams && !p.left) p.done = p.tokens.every(function (v) { return v === 56; });
      });
      if (st.cratesOn && Array.isArray(ld.crates)) st.crates = ld.crates.slice();
      if (ld.msg) setMsg(ld.msg);
      updateHUD(); drawFrame();
    }
    function ldFaceVal(d, natSix, rawD) {
      if (rawD >= 1 && rawD <= 6) return rawD | 0;
      var v = d | 0;
      if (v > 6 && v <= 10 && v % 2 === 0 && !natSix) return v / 2;
      if (v === 6 && natSix === false) return 3;
      return Math.max(1, Math.min(6, v || 1));
    }
    function playRemoteLdSkip(skL) {
      if (!st || !rm || !skL) return;
      if (!st.players[skL.by] || st.players[skL.by].uid === rm.uid) return;
      st._curRollId = 0;
      var skFace = ldFaceVal(skL.dice, skL.natSix != null ? !!skL.natSix : (skL.dice === 6), skL.rawDice);
      st.dice = skL.dice; st.players[skL.by].lastDice = skFace;
      st.waitSyncId = skL.id || 0; st._waitAt = Date.now();
      scheduleSyncWatch(st.waitSyncId, 2600);
      var alreadySpunS = !!(skL.rollId && rm.rolledId === skL.rollId);
      var rms = (document.hidden || alreadySpunS) ? 60 : api.dur(480);
      st.busy = true; armBusyWatch(); updateHUD();
      if (!alreadySpunS) { dieVisual(skL.by, skFace, rms); playSfx("dice", ldSeatPan(st.players[skL.by].seat)); }
      if (skL.reason === "burn") { toast("3 SIXES 💨", "#64748b"); playVoice("burn", ldSeatPan(st.players[skL.by].seat), { priority: true }); }
      later(function () {
        if (!st || !rm) return;
        st.busy = false; st._busyAt = 0; clearTimeout(ldBusyWatchT); ldBusyWatchT = 0;
        if (rm.pendingFinish) {
          var pfS = rm.pendingFinish; rm.pendingFinish = null;
          applyOnlineLdFinish(pfS);
          return;
        }
        if (rm.pending && rm.pending.length) {
          var nxt = rm.pending.shift();
          if (nxt._skip) playRemoteLdSkip(nxt);
          else playRemoteLdMove(nxt);
        } else {
          var docLd = rm.data && rm.data.ld;
          if (skL.reason === "burn" || !(skL.natSix != null ? skL.natSix : skL.dice === 6)) {
            if (st.turn === skL.by && (!docLd || (docLd.moveId || 0) < (skL.id || 0))) {
              st.turn = finNext(st, skL.by); st.sixes = 0;
            }
            st.waitSyncId = 0; st._waitAt = 0; clearTimeout(rm.syncT);
          } else if (docLd && ((docLd.moveId || 0) >= (skL.id || 0) || (docLd.turns || 0) > (st.turns || 0))) {
            st.waitSyncId = 0; st._waitAt = 0; clearTimeout(rm.syncT);
          }
          reconcileOnlineLd(false);
          updateHUD();
        }
      }, rms + 60);
    }
    function playRemoteLdMove(mv) {
      if (!st || !rm || !mv) return;
      var actorIdx = mv.by, mvT = mv.tIdx, mvD = mv.dice, mvNat6 = mv.natSix != null ? !!mv.natSix : (mvD === 6);
      var mvFace = ldFaceVal(mvD, mvNat6, mv.rawDice);
      if (!st.players[actorIdx] || st.players[actorIdx].uid === rm.uid) return;
      st._curRollId = 0;
      st.dice = mvD; st.players[actorIdx].lastDice = mvFace; st.turn = actorIdx;
      st.sixes = mvNat6 ? ((st.sixes || 0) + 1) : 0;
      st.waitSyncId = mv.id || 0; st._waitAt = Date.now();
      scheduleSyncWatch(st.waitSyncId, 7500);
      st.busy = true; armBusyWatch(); updateHUD();
      var alreadySpun = !!(mv.rollId && rm.rolledId === mv.rollId);
      var rms = (document.hidden || alreadySpun) ? 60 : api.dur(520);
      if (!alreadySpun) { playSfx("dice", ldSeatPan(st.players[actorIdx].seat)); dieVisual(actorIdx, mvFace, rms); }
      later(function () {
        if (!st || !st.players[actorIdx]) return;
        refreshLast(actorIdx);
        executeTokenMove(actorIdx, mvT, mvD, false, mvNat6);
      }, rms + 30);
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
      var fLeftU = Array.isArray(d.ld.leftUids) ? d.ld.leftUids : [];
      st.forfeitEnd = d.endReason === "forfeit";
      st.rush = !!d.ld.rush;
      st.bounty = !!d.ld.bounty;
      st.players.forEach(function (p, i) {
        if (d.ld.tokens[i] && d.ld.tokens[i].t) p.tokens = d.ld.tokens[i].t.slice();
        if (d.ld.scores && d.ld.scores[i] != null) p.pts = d.ld.scores[i];
        if (Array.isArray(d.ld.caps) && d.ld.caps[i] != null) stat(i).cap = d.ld.caps[i] | 0;
        if ((d.players && d.players[p.uid] && d.players[p.uid].left) || fLeftU.indexOf(p.uid) >= 0) { p.left = true; p.done = true; }
        else if (st.teams) p.done = p.tokens.every(function (v) { return v === 56; });
      });
      st.winner = st.players[wIdx] || st.players[0];
      if (st.teams && st.winner) st.winTeam = st.winner.team;
      st.busy = false; st.awaitMove = false;
      view = "result"; render();
    }
    function attachRoom(code, ref, f, isHost, isSpec) {
      if (!isSpec) saveOnlineRoom("ludo", code);
      rm = { code: code, ref: ref, F: f.F, uid: f.uid, isHost: isHost, spectator: !!isSpec, data: null, lastMoveId: 0, lastSkipId: 0, lastRollEvId: 0, rolledId: 0, lastCardId: 0, lastReactId: 0, toCounts: {}, pending: [], unsub: null };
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
            if (!rm.spectator) saveOnlineRoom("ludo", rm.code);
            var pls = ld.order.map(function (u, idx) {
              var seat = seats[idx], toks = ((ld.tokens[idx] && ld.tokens[idx].t) || [-1, -1]).slice();
              var initC = (Array.isArray(ld.cards) && ld.cards[idx]) ? { gold: ld.cards[idx].gold | 0, shield: ld.cards[idx].shield | 0, nudge: ld.cards[idx].nudge | 0, freeze: ld.cards[idx].freeze | 0, sprint: ld.cards[idx].sprint | 0 } : { gold: 0, shield: 0, nudge: 0, freeze: 0, sprint: 0 };
              var isLeft0 = !!(d.players && d.players[u] && d.players[u].left) || (Array.isArray(ld.leftUids) && ld.leftUids.indexOf(u) >= 0);
              return { uid: u, seat: seat, team: seat % 2, left: isLeft0, done: isLeft0 || (useTeams && toks.every(function (v) { return v === 56; })), pts: (ld.scores && ld.scores[idx]) || 0, unlocked: !!(ld.unlocked && ld.unlocked[idx]), revenge: (Array.isArray(ld.revenge) && ld.revenge[idx] && Array.isArray(ld.revenge[idx].r)) ? ld.revenge[idx].r.slice() : [], shield: (Array.isArray(ld.shields) && ld.shields[idx]) ? (ld.shields[idx] | 0) : 0, frozen: (Array.isArray(ld.frozen) && ld.frozen[idx]) ? (ld.frozen[idx] | 0) : 0, cards: initC, name: (d.players[u] && d.players[u].name) || seatName(seat), badge: (d.players[u] && d.players[u].badge) || "", color: cols[seat], piece: (d.players[u] && d.players[u].piece) || "", avatar: (d.players[u] && d.players[u].avatar) || "", tokens: toks, bot: false, anims: [] };
            });
            preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
            var initStats = Array.isArray(ld.caps) ? pls.map(function (_, si0) { return { cap: ld.caps[si0] | 0, lost: 0, six: 0, home: 0, moves: 0 }; }) : [];
            st = { round: ldRound, roomTitle: normRoomTitle(d.roomTitle || ""), turnSec: normTurnSec(ld.turnSec != null ? ld.turnSec : d.turnSec), onlineCards: !!ld.powerCards, cratesOn: !!ld.cratesOn, crates: Array.isArray(ld.crates) ? ld.crates.slice() : [], teams: useTeams, rush: !!ld.rush, bounty: !!ld.bounty, capUnlock: !!ld.capUnlock, blockade: !!ld.blockade, suddenDeath: !!ld.suddenDeath, suddenActive: !!ld.suddenActive, revenge: !!(ld.revengeOn != null ? ld.revengeOn : d.revenge), lastStand: !!ld.lastStand, noMercy: !!ld.noMercy, starWarp: !!ld.starWarp, shieldSwap: !!ld.shieldSwap, fogYard: !!ld.fogYard, homeBounce: !!(ld.homeBounce != null ? ld.homeBounce : d.homeBounce), teamSwaps: Array.isArray(ld.teamSwaps) ? ld.teamSwaps.slice() : [1, 1], turns: ld.turns || 0, players: pls, stats: initStats, t0: Date.now(), turn: ld.turn || 0, dice: ld.dice || 6, sixes: ld.sixes || 0, moveId: Math.max(ld.moveId || 0, (ld.lastMove && ld.lastMove.id) || 0, (ld.lastSkip && ld.lastSkip.id) || 0), busy: false, awaitMove: false, validTokens: [], winner: null, msg: ld.msg || "" };
            gen++; hiddenAnims = []; clearTimeout(rm.syncT); rm.lastMoveId = (ld.lastMove && ld.lastMove.id) || 0; rm.lastSkipId = (ld.lastSkip && ld.lastSkip.id) || 0; rm.lastRollEvId = (ld.lastRoll && ld.lastRoll.id) || 0; rm.lastCardId = (ld.lastCard && ld.lastCard.id) || 0; rm.rolledId = 0; rm.toCounts = {}; rm.pending = []; rm.pendingFinish = null;
            if (ldRound === 1 && C.P.autoMode === "pilot") setPref("autoMode", "smart");
            particles = []; view = "game"; render();
          }
          armWatch(ld.turn || 0, JSON.stringify([ld.turn, ld.tokens, ld.lastMove && ld.lastMove.id, ld.lastCard && ld.lastCard.id]));
          if (ld.react && ld.react.id && ld.react.id !== rm.lastReactId) {
            rm.lastReactId = ld.react.id;
            var myIdx = rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
            if (ld.react.by < 0) {
              ldPop("👁️ " + (ld.react.name ? ld.react.name + ": " : "") + ld.react.emo, size / 2, size * 0.22, "#7dd3fc", 1250);
            } else if (ld.react.by !== myIdx) {
              showReaction(ld.react.by, ld.react.emo);
            }
            if (ld.react.bell && ld.react.by !== myIdx) {
              var tgtB = ld.react.target != null ? ld.react.target : st.turn;
              triggerHurryFx(q("#ld-chip-" + tgtB, host), dwEl(tgtB));
              if (tgtB === myIdx) toast("🔔 " + (ld.react.name || "Friend") + ": Hurry up!", "#f59e0b");
            }
          }
          /* sync departed players (left mid-match) */
          var anyNewLeft = false, lUids = Array.isArray(ld.leftUids) ? ld.leftUids : [];
          st.players.forEach(function (plL) {
            var isL = !!(d.players && d.players[plL.uid] && d.players[plL.uid].left) || lUids.indexOf(plL.uid) >= 0;
            if (isL && !plL.left) { plL.left = true; plL.done = true; anyNewLeft = true; toast("🚪 " + plL.name + " left!", "#64748b"); }
          });
          if (anyNewLeft && !st.winner && !rm.spectator) {
            var soleL = ldRemainingWinner(st.players, "", st.teams);
            if (soleL && soleL.uid === rm.uid) {
              rm.F.updateDoc(rm.ref, { status: "finished", endReason: "forfeit", "ld.winner": st.players.indexOf(soleL), "ld.msg": "🏆 " + soleL.name + " wins by forfeit!" }).catch(function () { });
            }
            updateHUD();
          }
          if (ld.lastRoll && ld.lastRoll.id && ld.lastRoll.id !== rm.lastRollEvId) {
            rm.lastRollEvId = ld.lastRoll.id;
            var rl0 = ld.lastRoll;
            if (st.players[rl0.by] && st.players[rl0.by].uid !== rm.uid) {
              if (rm.toCounts) rm.toCounts[st.players[rl0.by].uid] = 0;
              if (!st.busy) { rm.rolledId = rl0.id; st.dice = rl0.dice; st.players[rl0.by].lastDice = rl0.dice; dieVisual(rl0.by, rl0.dice, api.dur(720)); playSfx("dice", ldSeatPan(st.players[rl0.by].seat)); }
            }
          }
          if (st.onlineCards && ld.lastCard && ld.lastCard.id && ld.lastCard.id !== rm.lastCardId) {
            rm.lastCardId = ld.lastCard.id;
            var lc0 = ld.lastCard, lcPl = st.players[lc0.by];
            if (lcPl && lcPl.uid !== rm.uid) {
              if (Array.isArray(ld.cards) && ld.cards[lc0.by]) lcPl.cards = { gold: ld.cards[lc0.by].gold | 0, shield: ld.cards[lc0.by].shield | 0, nudge: ld.cards[lc0.by].nudge | 0, freeze: ld.cards[lc0.by].freeze | 0, sprint: ld.cards[lc0.by].sprint | 0 };
              if (Array.isArray(ld.shields) && ld.shields[lc0.by] != null) lcPl.shield = ld.shields[lc0.by] | 0;
              if (Array.isArray(ld.frozen)) st.players.forEach(function (fp0, fi0) { if (ld.frozen[fi0] != null) fp0.frozen = ld.frozen[fi0] | 0; });
              var tgtRemote = (lc0.kind === "freeze" && lc0.target != null && st.players[lc0.target]) ? st.players[lc0.target] : null;
              ldTriggerCardCast(lc0.kind, lcPl, tgtRemote);
              var rSfx = lc0.kind === "gold" ? "gold" : (lc0.kind === "nudge" ? "nudge" : (lc0.kind === "freeze" ? "freeze" : (lc0.kind === "sprint" ? "sprint" : "shield")));
              playSfx(rSfx, ldSeatPan(lcPl.seat));
              if (tgtRemote) toast("❄️ " + lcPl.name + " froze " + tgtRemote.name + "!", "#06b6d4");
              updateHUD(); kickLoop();
            }
          }
          var remoteEvs = [], hadNewEv = false;
          if (ld.lastSkip && ld.lastSkip.id && ld.lastSkip.id !== rm.lastSkipId) {
            rm.lastSkipId = ld.lastSkip.id;
            st.moveId = Math.max(st.moveId || 0, ld.lastSkip.id, ld.moveId || 0);
            hadNewEv = true;
            var skL = ld.lastSkip;
            if (st.players[skL.by] && st.players[skL.by].uid !== rm.uid) {
              if (rm.toCounts) rm.toCounts[st.players[skL.by].uid] = 0;
              remoteEvs.push({ _skip: true, id: skL.id, by: skL.by, dice: skL.dice, rawDice: skL.rawDice, natSix: skL.natSix, reason: skL.reason, rollId: skL.rollId || 0 });
            }
          }
          if (ld.lastMove && ld.lastMove.id && ld.lastMove.id !== rm.lastMoveId) {
            rm.lastMoveId = ld.lastMove.id;
            st.moveId = Math.max(st.moveId || 0, ld.lastMove.id, ld.moveId || 0);
            hadNewEv = true;
            var mvL = ld.lastMove;
            if (st.players[mvL.by] && st.players[mvL.by].uid !== rm.uid) {
              if (rm.toCounts) rm.toCounts[st.players[mvL.by].uid] = 0;
              remoteEvs.push({ _skip: false, id: mvL.id, by: mvL.by, tIdx: mvL.tIdx, dice: mvL.dice, rawDice: mvL.rawDice, natSix: mvL.natSix, rollId: mvL.rollId || 0 });
            }
          }
          if (remoteEvs.length > 1) remoteEvs.sort(function (a, b) { return (a.id || 0) - (b.id || 0); });
          for (var revI = 0; revI < remoteEvs.length; revI++) {
            var rev = remoteEvs[revI];
            if (st.busy) {
              rm.pending = rm.pending || [];
              if (!rm.pending.some(function (x) { return x && x.id === rev.id; })) rm.pending.push(rev);
            } else if (rev._skip) {
              playRemoteLdSkip(rev);
            } else {
              playRemoteLdMove(rev);
            }
          }
          var turnAdvancedDoc = (ld.turn !== st.turn) && ((ld.turns || 0) > (st.turns || 0) || (ld.moveId || 0) >= Math.max(rm.lastMoveId || 0, rm.lastSkipId || 0));
          if (!hadNewEv && turnAdvancedDoc && (st.pendingNudge || (st.busy && !hasActiveAnims() && st._busyAt && (Date.now() - st._busyAt) > 4200))) {
            clearTimeout(ldNudgeT); ldNudgeT = 0; clearTimeout(ldBusyWatchT); ldBusyWatchT = 0; clearTimeout(rm.syncT); clearPilot();
            st.busy = false; st._busyAt = 0; st._curRollId = 0; st.waitSyncId = 0; st._waitAt = 0; st.awaitMove = false; st.validTokens = []; st.pendingNudge = null; st.pendingFreeze = null; st._sprintMove = false; st.sprintArmed = false;
            var oldNb2 = host && q(".lx-nudge-bar", host); if (oldNb2) oldNb2.remove();
          }
          var isMyActiveRoll = (st.busy || st.awaitMove || st.pendingNudge) && st.players[st.turn] && st.players[st.turn].uid === rm.uid && st._curRollId && (ld.moveId || 0) < st._curRollId && ld.turn === st.turn;
          if (!hadNewEv && !st.busy && !st.pendingNudge && !isMyActiveRoll && (!st.awaitMove || ld.turn !== st.turn) && ((ld.moveId || 0) >= Math.max(rm.lastMoveId || 0, rm.lastSkipId || 0) || (ld.turns || 0) > (st.turns || 0) || (ld.turn !== st.turn && st.players[ld.turn] && st.players[ld.turn].uid === rm.uid))) {
            if (st.waitSyncId && ((ld.moveId || 0) >= st.waitSyncId || (ld.turns || 0) > (st.turns || 0) || (st.players[ld.turn] && st.players[ld.turn].uid === rm.uid))) { st.waitSyncId = 0; st._waitAt = 0; clearTimeout(rm.syncT); }
            var prevT = st.turn;
            st._curRollId = 0; st.awaitMove = false; st.validTokens = [];
            st.turn = ld.turn; st.sixes = ld.sixes || 0;
            if (ld.dice) {
              st.dice = ld.dice;
              if (prevT !== ld.turn && st.players[prevT] && !(ld.lastSkip && ld.lastSkip.by === prevT)) {
                var lmPrev = (ld.lastMove && ld.lastMove.by === prevT) ? ld.lastMove : null;
                var fPrev = ldFaceVal(ld.dice, lmPrev ? lmPrev.natSix : (ld.dice <= 6), lmPrev && lmPrev.rawDice);
                st.players[prevT].lastDice = fPrev; setCube(fPrev, false, 0, prevT);
              }
            }
            if (ld.turns != null) st.turns = ld.turns;
            if (ld.suddenActive != null) {
              var wasSdA = !!st.suddenActive;
              st.suddenActive = !!ld.suddenActive;
              if (!wasSdA && st.suddenActive && st.suddenDeath) {
                toast("💀 SUDDEN DEATH!", "#ef4444");
                ldPop("💀 SAFE STARS GONE!", size / 2, size * 0.62, "#fca5a5", 1600);
                playSfx("danger"); flash("#ef4444");
              }
            }
            if (Array.isArray(ld.teamSwaps)) st.teamSwaps = ld.teamSwaps.slice();
            st.players.forEach(function (p, i) {
              if (ld.tokens[i] && ld.tokens[i].t) p.tokens = ld.tokens[i].t.slice();
              if (ld.scores && ld.scores[i] != null) p.pts = ld.scores[i];
              if (Array.isArray(ld.caps) && ld.caps[i] != null) stat(i).cap = ld.caps[i] | 0;
              if (ld.unlocked && ld.unlocked[i] != null) p.unlocked = !!ld.unlocked[i];
              if (Array.isArray(ld.revenge) && ld.revenge[i] && Array.isArray(ld.revenge[i].r)) p.revenge = ld.revenge[i].r.slice();
              if (st.onlineCards && Array.isArray(ld.cards) && ld.cards[i]) p.cards = { gold: ld.cards[i].gold | 0, shield: ld.cards[i].shield | 0, nudge: ld.cards[i].nudge | 0, freeze: ld.cards[i].freeze | 0, sprint: ld.cards[i].sprint | 0 };
              if (st.onlineCards && Array.isArray(ld.shields) && ld.shields[i] != null) p.shield = ld.shields[i] | 0;
              if (st.onlineCards && Array.isArray(ld.frozen) && ld.frozen[i] != null) p.frozen = ld.frozen[i] | 0;
              if (st.teams && !p.left) p.done = p.tokens.every(function (v) { return v === 56; });
            });
            if (st.cratesOn && Array.isArray(ld.crates)) st.crates = ld.crates.slice();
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
      var bBnt = o.bounty != null ? !!o.bounty : !!cfg.bounty;
      var bRev = o.revenge != null ? !!o.revenge : !!cfg.revenge;
      var bLS = o.lastStand != null ? !!o.lastStand : !!cfg.lastStand;
      var bNM = o.noMercy != null ? !!o.noMercy : !!cfg.noMercy;
      var bSW = o.starWarp != null ? !!o.starWarp : !!cfg.starWarp;
      var bFogY = o.fogYard != null ? !!o.fogYard : !!cfg.fogYard;
      var bHB = o.homeBounce != null ? !!o.homeBounce : !!cfg.homeBounce;
      var bCapU = o.capUnlock != null ? !!o.capUnlock : !!cfg.capUnlock;
      var bBlk = o.blockade != null ? !!o.blockade : !!cfg.blockade;
      var bSD = o.suddenDeath != null ? !!o.suddenDeath : !!cfg.suddenDeath;
      var bCrates = o.crates != null ? !!o.crates : !!cfg.crates;
      if (o.diff) cfg.diff = o.diff;
      ldBr.active = mk; saveJsonLS(LD_BR_KEY, ldBr);
      if (C.P.autoMode === "pilot") setPref("autoMode", "smart");
      gen++; clearTimeout(diceT); clearTimeout(botT); ldTimer.stop(); clearTimeout(ldPilotT); ldClearSave(); rm = null; lookEnd();
      var botOrdB = 0, seats = seatMap(2), pls = [pa, pb].map(function (p, i) {
        var seat = seats[i];
        return { bid: p.id, seat: seat, team: seat % 2, name: p.name, badge: !p.bot && p.id === 0 ? badgeLabelOf(getEquippedBadge()) : "", persona: p.bot ? personaForBot(botOrdB++) : "", color: p.color, piece: p.piece || "", avatar: p.avatar || "", tokens: bBnt ? (bTurbo ? [0, -1] : [0, -1, -1, -1]) : (bTurbo ? [0, -1] : [-1, -1, -1, -1]), revenge: [], bot: !!p.bot, frozen: 0, anims: [], pts: 0, unlocked: false, cards: { gold: 0, shield: 0, nudge: 0, freeze: 0, sprint: 0 } };
      });
      preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
      st = { players: pls, tournKey: mk, teams: false, rush: bRush && !bBnt, bounty: bBnt, capUnlock: bCapU, blockade: bBlk, suddenDeath: bSD, suddenActive: false, revenge: bRev, lastStand: bLS, noMercy: bNM, starWarp: bSW, shieldSwap: false, fogYard: bFogY, homeBounce: bHB, faceToFace: false, teamSwaps: [1, 1], cratesOn: bCrates, crates: bCrates ? ldSpawnCrates([], pls, 2) : [], stats: [], t0: Date.now(), introT0: performance.now(), feedTxt: bracketMatchLabel(mk) + " · Winner advances!", turn: 0, dice: 6, sixes: 0, turns: 0, force: 0, nudgeArmed: false, moveId: 0, busy: false, awaitMove: false, validTokens: [], winner: null, msg: bracketMatchLabel(mk) + " · " + turnTxt(pls[0].name) };
      particles = []; ldTexts = []; stepGlows = []; fxCards = []; ldCastFxs = []; ldSlashes = []; ldComet = []; ldHitstopUntil = 0; ldCamReset(); view = "game"; render();
    }
    function startOfflineMatch() {
      if (cfg.mode === "tourn") {
        var colsT = seatColors(), ps4 = [];
        for (var ti = 0; ti < 4; ti++) {
          var nmT = (cfg.names[ti] || "").trim() || (cfg.bots[ti] ? "Bot " + ti : seatName(ti));
          ps4.push({ name: nmT, bot: !!cfg.bots[ti], color: colsT[ti], piece: cfg.pieces[ti] || "", avatar: cfg.avatars[ti] || "" });
        }
        ldBr = makeBracket("ludo", ps4, { turbo: !!cfg.turbo, diff: cfg.diff || "normal", rush: !!cfg.rush, bounty: !!cfg.bounty, capUnlock: !!cfg.capUnlock, blockade: !!cfg.blockade, suddenDeath: !!cfg.suddenDeath, revenge: !!cfg.revenge, lastStand: !!cfg.lastStand, noMercy: !!cfg.noMercy, starWarp: !!cfg.starWarp, fogYard: !!cfg.fogYard, homeBounce: !!cfg.homeBounce, crates: !!cfg.crates });
        saveJsonLS(LD_BR_KEY, ldBr);
        view = "bracket"; render();
        return;
      }
      if (C.P.autoMode === "pilot") setPref("autoMode", "smart");
      gen++; clearTimeout(diceT); clearTimeout(botT); ldTimer.stop(); clearTimeout(ldPilotT); ldClearSave(); rm = null; lookEnd();
      var isShow = !!cfg.showcase, cols = seatColors(), pls = [], i, seat, nm;
      var effCnt = isShow ? 4 : cfg.count, seats = seatMap(effCnt), useTeams = !!(effCnt === 4 && cfg.teams);
      if (isShow) {
        showcaseSpeedOn();
        var shPcsL = mixUniquePieces(4);
        for (i = 0; i < 4; i++) {
          seat = seats[i];
          pls.push({ seat: seat, team: seat % 2, name: SHOWCASE_NAMES[i], persona: PERSONA_CYCLE[i % PERSONA_CYCLE.length], color: cols[seat], piece: shPcsL[i] || "", tokens: cfg.bounty ? (cfg.turbo ? [0, -1] : [0, -1, -1, -1]) : (cfg.turbo ? [0, -1] : [-1, -1, -1, -1]), revenge: [], bot: true, frozen: 0, anims: [], pts: 0, unlocked: false, cards: { gold: 0, shield: 0, nudge: 0, freeze: 0, sprint: 0 } });
        }
      } else {
        showcaseSpeedOff();
        var botOrdL = 0;
        for (i = 0; i < cfg.count; i++) {
          seat = seats[i];
          var isBotL = cfg.mode === "local" ? !!cfg.localBots[i] : (cfg.mode === "ai" && i > 0);
          nm = (cfg.names[i] || "").trim() || (isBotL ? "Bot " + (cfg.mode === "ai" ? i : (i + 1)) : seatName(seat));
          pls.push({ seat: seat, team: seat % 2, name: nm, badge: !isBotL && i === 0 ? badgeLabelOf(getEquippedBadge()) : "", persona: isBotL ? personaForBot(botOrdL++) : "", color: cols[seat], piece: cfg.pieces[i] || "", avatar: cfg.avatars[i] || "", trail: cfg.trails[i] || "", tokens: cfg.bounty ? (cfg.turbo ? [0, -1] : [0, -1, -1, -1]) : (cfg.turbo ? [0, -1] : [-1, -1, -1, -1]), revenge: [], bot: isBotL, frozen: 0, anims: [], pts: 0, unlocked: false, cards: { gold: 0, shield: 0, nudge: 0, freeze: 0, sprint: 0 } });
        }
      }
      preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
      var mSeedL = normSeed(cfg.matchSeed) || makeSeedCode();
      var useF2F = !!(cfg.mode === "local" && cfg.count === 2 && !isShow && cfg.faceToFace && !pls.some(function (pp) { return pp.bot; }));
      st = { players: pls, seed: mSeedL, rng: makeMatchRng(mSeedL), showcase: isShow, teams: useTeams, rush: !!cfg.rush && !cfg.bounty, bounty: !!cfg.bounty, capUnlock: !!cfg.capUnlock, blockade: !!cfg.blockade, suddenDeath: !!cfg.suddenDeath, suddenActive: false, revenge: !!cfg.revenge, lastStand: !!cfg.lastStand, noMercy: !!cfg.noMercy, starWarp: !!cfg.starWarp, shieldSwap: !!(useTeams && cfg.shieldSwap), fogYard: !!cfg.fogYard, homeBounce: !!cfg.homeBounce, faceToFace: useF2F, teamSwaps: [1, 1], cratesOn: !!cfg.crates, crates: cfg.crates ? ldSpawnCrates([], pls, 2) : [], stats: [], t0: Date.now(), introT0: performance.now(), feedTxt: isShow ? "📺 4-Bot Live Showcase at 2× speed!" : (cfg.rush ? "⚡ 15-Turn Points Rush! Score big to win!" : "🎴 Capture or get home to earn power cards!"), turn: 0, dice: 6, sixes: 0, turns: 0, force: 0, nudgeArmed: false, moveId: 0, busy: false, awaitMove: false, validTokens: [], winner: null, msg: isShow ? "📺 Live Showcase (4 Bots · 2×)" : turnTxt(pls[0].name) };
      particles = []; ldTexts = []; stepGlows = []; fxCards = []; ldCastFxs = []; ldSlashes = []; ldComet = []; ldHitstopUntil = 0; ldCamReset(); view = "game"; render();
    }

    /* ---------------------------------------------------------------
     * HUD
     * --------------------------------------------------------------- */
    var ldNudge = makeNudger(function (i) { return q("#ld-dw-" + i, host); });
    function updateHUD() { try { paintRace(); } catch (e) { }
      if (!st || !host) return;
      if (st.winner || (st._drwTurn != null && st._drwTurn !== st.turn)) closeCardDrawer();
      st._drwTurn = st.turn;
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
          var nfo = el.querySelector(".lx-mid");
          if (nfo) {
            var kl = nfo.querySelector(".lx-kill-tag");
            var needKill = !!(st.capUnlock && !st.bounty && !p.unlocked && !p.done && !st.winner);
            if (needKill && !kl) {
              kl = document.createElement("span");
              kl.className = "lx-kill-tag";
              kl.title = "Capture a rival to unlock your Home Lane";
              kl.textContent = "🔒 Kill";
              nfo.appendChild(kl);
            } else if (!needKill && kl) {
              kl.remove();
            }
          }
        }
        var mp = q("#ld-mid-p-" + idx, host);
        if (mp) {
          var mh = ldMidPilotHTML(idx);
          if (mp.getAttribute("data-h") !== mh) { mp.setAttribute("data-h", mh); mp.innerHTML = mh; }
          mp.classList.toggle("empty", !mh);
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
      var fdL = q("#ld-focus-dock", host);
      if (fdL) {
        var fIdxL = ldUseFocusDock() ? ldFocusPlayerIdx() : -1;
        if (fIdxL >= 0 && st.players[fIdxL]) {
          var fpL = st.players[fIdxL], fdhL = ldFocusDockHTML(fIdxL);
          fdL.style.setProperty("--fc", fpL.color);
          if (fdL._fi !== fIdxL) { fdL._fi = fIdxL; fdL._cn = null; }
          if (fdL.getAttribute("data-h") !== fdhL) { fdL.setAttribute("data-h", fdhL); fdL.innerHTML = fdhL; }
          cardGainFx(fdL, fpL.cards);
          fdL.classList.remove("empty");
          fdL.classList.toggle("is-turn", fIdxL === st.turn && !st.winner);
          fdL.classList.toggle("idle-hand", fIdxL !== st.turn && !st.winner);
        } else {
          if (fdL.getAttribute("data-h") !== "") { fdL.setAttribute("data-h", ""); fdL.innerHTML = ""; }
          fdL._fi = -1; fdL._cn = null;
          fdL.classList.add("empty");
          fdL.classList.remove("is-turn", "idle-hand");
        }
      }
      var die = dieEl(st.turn), dw = dwEl(st.turn), isGold = !!(st.force && rdy), isHot = !!(st.sixes === 2 && rdy);
      if (perDie) {
        st.players.forEach(function (p, i) {
          var di = dieEl(i), wi = dwEl(i), on = rdy && i === st.turn;
          if (di) { di.disabled = !on; di.classList.toggle("ready", on); }
          if (wi) {
            if (wi.getAttribute("data-c") !== p.color) { wi.setAttribute("style", dieVars(p.color)); wi.setAttribute("data-c", p.color); }
            var isDrama = isLastPieceDrama(p) && !st.winner;
            wi.classList.toggle("ready", on); wi.classList.toggle("idle", i !== st.turn); wi.classList.toggle("dice-gold", isGold && i === st.turn); wi.classList.toggle("dice-nudge", !!(st.nudgeArmed && rdy && i === st.turn)); wi.classList.toggle("dice-sprint", !!(st.sprintArmed && rdy && i === st.turn)); wi.classList.toggle("dice-hot", isHot && i === st.turn); wi.classList.toggle("dice-drama", isDrama && on && !isGold && !isHot);
            if (isDrama && i === st.turn && !p._dramaAnnounced && size) { p._dramaAnnounced = true; ldPop("⚡ FINAL PIECE!", size / 2, size * 0.28, "#fde047", 1300, { banner: true }); }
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
        var sdLive = !!(st.suddenDeath && st.suddenActive);
        if (st.bounty) {
          mb.style.display = ""; mb.className = "lx-mbadge sudden"; mb.textContent = "⚔️ " + BOUNTY_GOAL + " KO" + (sdLive ? " · 💀" : "");
        } else if (sdLive) {
          mb.style.display = ""; mb.className = "lx-mbadge sudden"; mb.textContent = "💀 SUDDEN";
        } else if (st.rush) {
          var curR = Math.min(RUSH_ROUNDS, Math.floor((st.turns || 0) / st.players.length) + 1);
          mb.style.display = ""; mb.className = "lx-mbadge"; mb.textContent = "⚡ R " + curR + "/" + RUSH_ROUNDS;
        } else if (st.suddenDeath) {
          var leftS = Math.max(0, SUDDEN_TURN - (st.turns || 0));
          mb.style.display = ""; mb.className = "lx-mbadge"; mb.textContent = "💀 -" + leftS + "T";
        } else if (st.capUnlock || st.blockade || st.revenge || st.lastStand || st.noMercy || st.starWarp || st.shieldSwap || st.fogYard || st.homeBounce || st.cratesOn) {
          mb.style.display = ""; mb.className = "lx-mbadge"; mb.textContent = "⚡ TWISTS";
        } else {
          mb.style.display = "none";
        }
      }
      var local = ldIsLocal();
      syncAutoBtn(q("#ld-auto-btn", host), local, !!st.afkPilot);
      var canTimer = can && !st.busy && !st.winner && !st.finPanel && !ldIsPilot();
      var tKey = st.turn + "|" + (st.awaitMove ? "m" : "r") + "|" + (st.moveId || 0) + "|" + (st.turns || 0) + "|" + (st.sixes || 0) + "|" + (st.dice || 0);
      var tMsL = rm ? ((st.turnSec != null ? st.turnSec : 18) * 1000) : turnClockMs();
      ldTimer.sync(canTimer && tMsL > 0 ? st.turn : -1, tKey, !local && tMsL > 0 && !!(rm || autoModeNow() !== "off"), tMsL);
      setEndgameTension(!st.winner && !st.paused && st.players.some(function (pp) {
        if (pp.done) return false;
        var rem = pp.tokens.filter(function (v) { return v !== 56; });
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
      var inPlace = !!(host && host.querySelector(".arc-lobby"));
      if (host) host.classList.toggle("ag-no-enter", inPlace);
      var m = cfg.mode, seats = seatMap(cfg.count), cols = seatColors(), i, h = '<div class="lx lx-gap">';
      h += '<div class="lx-hero lx-enter">' +
        '<i class="lx-orb" style="color:' + cols[0] + ';width:12px;height:12px;right:26%;top:14%"></i>' +
        '<i class="lx-orb" style="color:' + cols[1] + ';width:9px;height:9px;right:5%;top:10%;animation-delay:-2s"></i>' +
        '<i class="lx-orb" style="color:' + cols[3] + ';width:10px;height:10px;right:6%;bottom:12%;animation-delay:-4s"></i>' +
        '<i class="lx-orb" style="color:' + cols[2] + ';width:12px;height:12px;right:24%;bottom:12%;animation-delay:-1s"></i>' +
        '<div class="lx-hero-in"><div><div class="lx-title">LUDO<span>ARENA</span></div>' +
        '<div class="lx-sub">Roll. Race. Capture. Rule the board.</div></div>' +
        '<div class="lx-die" style="' + dieVars("#f59e0b") + '">' + cubeHTML(true) + '</div></div></div>';

      var brBan = (ldBr && nextBracketMatch(ldBr)) ? '<div class="lx-resume ag-glass lx-enter"><div class="lx-res-info"><div class="lx-res-t">🏆 Active 4P Ludo Cup</div><div class="lx-res-s">Next: ' + esc(bracketMatchLabel(nextBracketMatch(ldBr))) + '</div></div><button type="button" class="lx-res-go" data-ld="tr_open">Open</button><button type="button" class="lx-res-x" data-ld="tr_clear" aria-label="Clear bracket">✕</button></div>' : '';
      h += '<div class="arc-lobby">' + rejoinBannerHTML("ld", "ludo") + brBan + ldResumeHTML();
      h += profileHTML();

      /* QUICK START: 1-Tap Friendly Setup Presets */
      var isQs1v1 = m === "ai" && cfg.count === 2 && cfg.turbo && !cfg.showcase;
      var isQs4p = m === "local" && cfg.count === 4 && !cfg.teams && !cfg.showcase;
      var isQs2v2 = m !== "online" && m !== "tourn" && cfg.count === 4 && cfg.teams && !cfg.showcase;
      var isQsNet = m === "online";
      h += '<div class="arc-qs lx-enter" style="animation-delay:.03s"><div class="arc-qs-hd"><span>⚡ Quick Start</span><small>Tap again to launch</small></div><div class="arc-qs-grid">' +
        '<button type="button" class="arc-qs-btn' + (isQs1v1 ? " on" : "") + '" data-ld="qpreset" data-k="1v1" style="--qc:#f59e0b;--qc2:#ea580c;--qsh:#b45309"><i>⚡</i><b>1v1 Turbo</b><span>vs Bot · 2P</span></button>' +
        '<button type="button" class="arc-qs-btn' + (isQs4p ? " on" : "") + '" data-ld="qpreset" data-k="party4" style="--qc:#10b981;--qc2:#059669;--qsh:#047857"><i>🎉</i><b>4P Party</b><span>Same phone</span></button>' +
        '<button type="button" class="arc-qs-btn' + (isQs2v2 ? " on" : "") + '" data-ld="qpreset" data-k="teams2v2" style="--qc:#3b82f6;--qc2:#4f46e5;--qsh:#1d4ed8"><i>🤝</i><b>2v2 Teams</b><span>Co-op 4P</span></button>' +
        '<button type="button" class="arc-qs-btn' + (isQsNet ? " on" : "") + '" data-ld="qpreset" data-k="online" style="--qc:#ec4899;--qc2:#8b5cf6;--qsh:#9d174d"><i>🌐</i><b>Online</b><span>Friends</span></button>' +
        '</div></div>';

      /* DECK 1: Core Match Setup (Mode, Tokens, Bot Level, Players, Match Style) */
      h += '<div class="arc-deck arc-core lx-enter" style="animation-delay:.06s">';
      h += '<div class="arc-sec-hd"><span class="arc-step">1</span><span class="arc-sec-ic" style="--c1:#3b82f6;--c2:#6366f1">' + ico("gamepad-2") + '</span><span>Mode &amp; Setup</span></div>';
      h += '<div class="lx-g2 arc-mgrid">' + [
        ["ai", "bot", "vs Bots", "Solo arcade", "#3b82f6", "#4f46e5", "#1d4ed8"],
        ["local", "users", "Pass & Play", "Same phone", "#10b981", "#059669", "#047857"],
        ["online", "wifi", "Online", "Play or watch", "#ec4899", "#8b5cf6", "#9d174d"],
        ["tourn", "trophy", "4P Cup", "Knockout cup", "#f59e0b", "#ea580c", "#b45309"]
      ].map(function (t) {
        return '<button type="button" data-ld="mode" data-k="' + t[0] + '" class="lx-tile arc-t arc-mode' + (m === t[0] ? " on" : "") + '" style="--tc:' + t[4] + ';--tc2:' + t[5] + ';--tsh:' + t[6] + '"><span class="ic">' + ico(t[1]) + '</span><span class="arc-mt"><span class="t">' + t[2] + '</span><span class="s">' + t[3] + '</span></span></button>';
      }).join("") + '</div>';

      h += '<div class="arc-sec-hd" style="margin-top:9px"><span class="arc-sec-ic" style="--c1:#f59e0b;--c2:#ea580c">' + ico("zap") + '</span><span>Tokens</span></div>';
      h += '<div class="arc-seg">' +
        '<button type="button" data-ld="turbo" data-k="1" class="arc-seg-b' + (cfg.turbo ? " on" : "") + '" style="--tc:#f59e0b;--tc2:#ea580c">⚡ Turbo <small>2 tokens</small></button>' +
        '<button type="button" data-ld="turbo" data-k="0" class="arc-seg-b' + (!cfg.turbo ? " on" : "") + '" style="--tc:#0ea5e9;--tc2:#2563eb">🏁 Classic <small>4 tokens</small></button></div>';

      var hasLocBot = m === "local" && cfg.localBots.slice(0, cfg.count).some(Boolean);
      if (m === "ai" || m === "tourn" || hasLocBot || (cfg.showcase && m !== "online")) h += diffHTML();
      if (m !== "tourn" && !(cfg.showcase && m !== "online")) {
        h += '<div class="arc-sec-hd" style="margin-top:9px"><span class="arc-sec-ic" style="--c1:#8b5cf6;--c2:#ec4899">' + ico("users") + '</span><span>' + (m === "online" ? "Room Size" : "Players") + '</span></div><div class="lx-g3">' +
          [2, 3, 4].map(function (n) {
            var pcT = n === 2 ? ["#06b6d4", "#2563eb", "#1d4ed8"] : (n === 3 ? ["#8b5cf6", "#6d28d9", "#5b21b6"] : ["#ec4899", "#db2777", "#9d174d"]);
            return '<button type="button" data-ld="count" data-k="' + n + '" class="lx-tile arc-t arc-pcount' + (cfg.count === n ? " on" : "") + '" style="--tc:' + pcT[0] + ';--tc2:' + pcT[1] + ';--tsh:' + pcT[2] + '"><span class="t">' + n + 'P</span><span class="dots">' + seatDots(n) + '</span></button>';
          }).join("") + '</div>';
      }
      if (m === "local" && cfg.count === 2 && !cfg.showcase && !cfg.localBots[0] && !cfg.localBots[1]) {
        h += '<div style="margin-top:8px"><button type="button" data-ld="rule" data-k="faceToFace" class="lx-rtog arc-sw' + (cfg.faceToFace ? " on" : "") + '" style="--ac:#06b6d4;--ac2:#2563eb;width:100%"><span class="arc-sw-top"><b>🪑 Face-to-Face Tabletop (180°)</b><i class="arc-tog"></i></span><small>Flips top player HUD upside-down for across-the-table play</small></button></div>';
      }
      if (m !== "tourn" && (cfg.count === 4 || (cfg.showcase && m !== "online"))) {
        h += '<div class="arc-sec-hd" style="margin-top:9px"><span class="arc-sec-ic" style="--c1:#10b981;--c2:#0ea5e9">' + ico("shield") + '</span><span>Match Style</span></div><div class="arc-seg">' +
          '<button type="button" data-ld="teams" data-k="0" class="arc-seg-b' + (!cfg.teams ? " on" : "") + '" style="--tc:#3b82f6;--tc2:#6366f1">👤 Free-for-All</button>' +
          '<button type="button" data-ld="teams" data-k="1" class="arc-seg-b' + (cfg.teams ? " on" : "") + '" style="--tc:#10b981;--tc2:#0d9488">🤝 2v2 Teams</button></div>';
      }
      h += '</div>';

      /* DECK 2: Collapsible Arcade & House Rules with Live Active Chips */
      var ldChips = [];
      if (cfg.bounty) ldChips.push(["⚔️ Bounty 5", "#dc2626"]);
      if (cfg.rush) ldChips.push(["⚡ 15T Rush", "#f59e0b"]);
      if (cfg.capUnlock) ldChips.push(["🔓 Kill", "#ef4444"]);
      if (cfg.blockade) ldChips.push(["🧱 Wall", "#f97316"]);
      if (cfg.suddenDeath) ldChips.push(["💀 Sudden", "#e11d48"]);
      if (cfg.revenge) ldChips.push(["🔥 Revenge", "#ea580c"]);
      if (cfg.lastStand) ldChips.push(["⚡ Last Stand", "#eab308"]);
      if (cfg.noMercy) ldChips.push(["🎯 No Mercy", "#b91c1c"]);
      if (cfg.starWarp) ldChips.push(["✨ Star Warp", "#a855f7"]);
      if (cfg.shieldSwap && cfg.teams && cfg.count === 4) ldChips.push(["🔄 2v2 Swap", "#10b981"]);
      if (cfg.fogYard) ldChips.push(["🌫️ Fog Yard", "#475569"]);
      if (cfg.homeBounce) ldChips.push(["↩️ Bounce", "#0ea5e9"]);
      if (m === "online" && cfg.onlineCards) ldChips.push(["🎴 Cards", "#f59e0b"]);
      if (cfg.crates) ldChips.push(["🎁 Crates", "#ec4899"]);
      if (m !== "online" && m !== "tourn" && cfg.showcase) ldChips.push(["📺 4-Bot 2×", "#8b5cf6"]);
      if (!ldChips.length) ldChips.push(["Classic Rules", "#64748b"]);

      var ldChipVis = ldChips.slice(0, 3), ldMore = ldChips.length - ldChipVis.length;
      h += '<div class="arc-deck arc-twists' + (cfg.advOpen ? " open" : "") + ' lx-enter" style="animation-delay:.1s">';
      h += '<button type="button" class="arc-acc-hd" data-ld="tog_adv" aria-expanded="' + (cfg.advOpen ? "true" : "false") + '">' +
        '<span class="arc-step">2</span><span class="arc-sec-ic" style="--c1:#f59e0b;--c2:#ec4899">' + ico("flame") + '</span>' +
        '<span class="arc-acc-t"><b>Rules &amp; Twists' + (m === "online" ? ' · Host' : '') + '</b><span class="arc-chips">' + ldChipVis.map(function (ch) { return '<i style="--ch:' + ch[1] + '">' + ch[0] + '</i>'; }).join("") + (ldMore > 0 ? '<i class="more">+' + ldMore + ' more</i>' : '') + '</span></span>' +
        '<span class="arc-acc-pill">' + (cfg.advOpen ? "Hide ▴" : "Edit ▾") + '</span></button>';

      if (cfg.advOpen) {
        var isLpPure = !cfg.rush && !cfg.bounty && !cfg.capUnlock && !cfg.blockade && !cfg.suddenDeath && !cfg.revenge && !cfg.lastStand && !cfg.noMercy && !cfg.starWarp && !cfg.shieldSwap && !cfg.fogYard && !cfg.homeBounce && !cfg.crates;
        var isLpBounty = cfg.bounty && cfg.revenge && cfg.noMercy && !cfg.rush;
        var isLpChaos = cfg.rush && cfg.blockade && cfg.suddenDeath && cfg.starWarp && !cfg.bounty;
        h += '<div class="arc-acc-body"><div class="lx-lbl">One-tap rule combos</div><div class="sl-tpresets">' +
          '<button type="button" class="sl-tpbtn' + (isLpPure ? " on" : "") + '" data-ld="rule_preset" data-k="pure">🏁 Classic Pure</button>' +
          '<button type="button" class="sl-tpbtn' + (isLpBounty ? " on" : "") + '" data-ld="rule_preset" data-k="bounty">⚔️ Bounty Brawl</button>' +
          '<button type="button" class="sl-tpbtn' + (isLpChaos ? " on" : "") + '" data-ld="rule_preset" data-k="chaos">🔥 Chaos Arcade</button>' +
          '</div><div class="lx-rules-row">' +
          '<button type="button" data-ld="rule" data-k="rush" class="lx-rtog arc-sw' + (cfg.rush ? " on" : "") + '" style="--ac:#f59e0b;--ac2:#ea580c"><span class="arc-sw-top"><b>⚡ 15T Points Rush</b><i class="arc-tog"></i></span><small>High score in 15 rounds</small></button>' +
          '<button type="button" data-ld="rule" data-k="capUnlock" class="lx-rtog arc-sw' + (cfg.capUnlock ? " on" : "") + '" style="--ac:#ef4444;--ac2:#dc2626"><span class="arc-sw-top"><b>⚔️ Kill to Enter</b><i class="arc-tog"></i></span><small>1 capture unlocks Home</small></button>' +
          '<button type="button" data-ld="rule" data-k="blockade" class="lx-rtog arc-sw' + (cfg.blockade ? " on" : "") + '" style="--ac:#f97316;--ac2:#d97706"><span class="arc-sw-top"><b>🧱 Blockades</b><i class="arc-tog"></i></span><small>2+ pieces form a wall</small></button>' +
          '<button type="button" data-ld="rule" data-k="suddenDeath" class="lx-rtog arc-sw' + (cfg.suddenDeath ? " on" : "") + '" style="--ac:#e11d48;--ac2:#9f1239"><span class="arc-sw-top"><b>💀 Sudden Death</b><i class="arc-tog"></i></span><small>Stars off after Turn 35</small></button>' +
          '<button type="button" data-ld="rule" data-k="bounty" class="lx-rtog arc-sw' + (cfg.bounty ? " on" : "") + '" style="--ac:#dc2626;--ac2:#991b1b"><span class="arc-sw-top"><b>⚔️ Bounty Hunt</b><i class="arc-tog"></i></span><small>First to 5 KOs wins!</small></button>' +
          '<button type="button" data-ld="rule" data-k="revenge" class="lx-rtog arc-sw' + (cfg.revenge ? " on" : "") + '" style="--ac:#f97316;--ac2:#ea580c"><span class="arc-sw-top"><b>🔥 Revenge Buff</b><i class="arc-tog"></i></span><small>Captured exits on 5 or 6</small></button>' +
          '<button type="button" data-ld="rule" data-k="lastStand" class="lx-rtog arc-sw' + (cfg.lastStand ? " on" : "") + '" style="--ac:#eab308;--ac2:#ca8a04"><span class="arc-sw-top"><b>⚡ Last-Stand</b><i class="arc-tog"></i></span><small>0 Home vs 3 → exit 5/6</small></button>' +
          '<button type="button" data-ld="rule" data-k="noMercy" class="lx-rtog arc-sw' + (cfg.noMercy ? " on" : "") + '" style="--ac:#b91c1c;--ac2:#7f1d1d"><span class="arc-sw-top"><b>🎯 No-Mercy</b><i class="arc-tog"></i></span><small>Snipe at Home gate</small></button>' +
          '<button type="button" data-ld="rule" data-k="starWarp" class="lx-rtog arc-sw' + (cfg.starWarp ? " on" : "") + '" style="--ac:#a855f7;--ac2:#7e22ce"><span class="arc-sw-top"><b>✨ Star Teleport</b><i class="arc-tog"></i></span><small>Roll 6 on Star → Warp</small></button>' +
          '<button type="button" data-ld="rule" data-k="fogYard" class="lx-rtog arc-sw' + (cfg.fogYard ? " on" : "") + '" style="--ac:#64748b;--ac2:#334155"><span class="arc-sw-top"><b>🌫️ Fog-of-War</b><i class="arc-tog"></i></span><small>Hide rival cards/shields</small></button>' +
          '<button type="button" data-ld="rule" data-k="homeBounce" class="lx-rtog arc-sw' + (cfg.homeBounce ? " on" : "") + '" style="--ac:#0ea5e9;--ac2:#0369a1"><span class="arc-sw-top"><b>↩️ Home Bounce</b><i class="arc-tog"></i></span><small>Rebound on Home over-roll</small></button>' +
          (m !== "tourn" && cfg.count === 4 && cfg.teams ? '<button type="button" data-ld="rule" data-k="shieldSwap" class="lx-rtog arc-sw' + (cfg.shieldSwap ? " on" : "") + '" style="--ac:#10b981;--ac2:#047857"><span class="arc-sw-top"><b>🔄 2v2 Safe Swap</b><i class="arc-tog"></i></span><small>1× partner Star swap</small></button>' : '') +
          (m === "online" ? '<button type="button" data-ld="rule" data-k="onlineCards" class="lx-rtog arc-sw' + (cfg.onlineCards ? " on" : "") + '" style="--ac:#f59e0b;--ac2:#d97706"><span class="arc-sw-top"><b>🎴 Power Cards</b><i class="arc-tog"></i></span><small>5 cards incl. Freeze &amp; 2× Sprint</small></button>' : '') +
          '<button type="button" data-ld="rule" data-k="crates" class="lx-rtog arc-sw' + (cfg.crates ? " on" : "") + '" style="--ac:#ec4899;--ac2:#db2777' + (m === "tourn" ? ';grid-column:1/-1' : '') + '"><span class="arc-sw-top"><b>🎁 Mystery Crates</b><i class="arc-tog"></i></span><small>Surprise gift tiles</small></button>' +
          (m !== "online" && m !== "tourn" ? '<button type="button" data-ld="showcase" class="lx-rtog arc-sw' + (cfg.showcase ? " on" : "") + '" style="--ac:#a855f7;--ac2:#7c3aed"><span class="arc-sw-top"><b>📺 4-Bot Showcase</b><i class="arc-tog"></i></span><small>' + (cfg.showcase ? "Watch 4 bots @ 2×" : "Hands-free preview") + '</small></button>' : '') +
          '</div>' +
          (m !== "online" ? '<div class="lx-lbl" style="margin-top:10px">🌱 Match Seed (Optional · Replay Exact Rolls)</div><div class="arc-seed-row"><input id="ld-seed-in" class="arc-seed-in" type="text" maxlength="6" placeholder="Auto 6-char" value="' + esc(cfg.matchSeed || "") + '"><button type="button" class="arc-seed-btn" data-ld="seed_rand">🎲</button>' + (cfg.matchSeed ? '<button type="button" class="arc-seed-btn" data-ld="seed_clr">✕</button>' : '') + '</div>' : '') +
          '</div>';
      }
      h += '</div>';

      /* DECK 3: Seats / Online Room + Giant 3D Arcade Play Button */
      h += '<div class="arc-deck arc-seats lx-enter" style="animation-delay:.14s">';
      if (m === "online") {
        h += '<div class="arc-sec-hd"><span class="arc-step">3</span><span class="arc-sec-ic" style="--c1:#ec4899;--c2:#8b5cf6">' + ico("globe") + '</span><span>Online Match</span></div>';
        h += '<input class="lx-in arc-in" type="text" maxlength="14" data-ld-myname="1" value="' + esc(cfg.myName) + '" placeholder="Your player name">';
        h += '<input class="lx-in arc-in" style="margin-top:7px" type="text" maxlength="22" data-ld-rtitle="1" value="' + esc(cfg.roomTitle || "") + '" placeholder="🏷️ Room title (optional · e.g. Night Cup)">';
        var curClkL = normTurnSec(C.P.turnSec);
        h += '<div class="lx-lbl" style="margin-top:8px">⏱️ Turn Clock</div><div class="lx-clk-row">' + [[10, "⚡ 10s"], [18, "18s"], [30, "30s"], [0, "Off"]].map(function (ck) {
          return '<button type="button" class="lx-clk-b' + (curClkL === ck[0] ? " on" : "") + '" data-ld="turnsec" data-k="' + ck[0] + '">' + ck[1] + '</button>';
        }).join("") + '</div>';
        h += '<div style="margin-top:10px"><button type="button" class="lx-cta arc-go arc-go-net" data-ld="create">' + ico("plus") + 'CREATE ONLINE ROOM</button></div>';
        h += '<div class="arc-join-row"><input id="ld-code-in" class="lx-in arc-pin" type="text" inputmode="numeric" maxlength="240" placeholder="0000" value="' + esc(cfg.code) + '">' +
          '<button type="button" class="arc-paste-btn" data-ld="pastecode" title="Paste room code or invite link" aria-label="Paste room code">📋</button>' +
          '<button type="button" class="arc-join-btn" data-ld="join">' + ico("log-in") + 'Join</button>' +
          '<button type="button" class="lx-watch-btn arc-watch-btn" data-ld="watch" title="Watch live match as spectator">👁️ Watch</button></div>';
        h += '<div id="ld-net-msg" style="font-size:12px;text-align:center;color:var(--ag-t2);margin-top:8px;min-height:1rem;font-weight:700"></div>';
      } else if (cfg.showcase && m !== "tourn") {
        h += '<div class="arc-show-box">📺 <b>4-Bot Live Showcase</b> · 4 AI bots battle hands-free at <b>2× speed</b>. Open <b>✨ Arena Studio</b> anytime to preview themes live!</div>';
      } else {
        var nCntL = m === "tourn" ? 4 : cfg.count, seatsL = m === "tourn" ? [0, 1, 2, 3] : seats, canMixL = m === "tourn" || m === "local";
        h += '<div class="arc-sec-hd" style="justify-content:space-between"><span style="display:flex;align-items:center;gap:6px;min-width:0"><span class="arc-step">3</span><span class="arc-sec-ic" style="--c1:#22c55e;--c2:#14b8a6">' + ico("crown") + '</span><span>' + (m === "tourn" ? '4P Cup' : 'Players') + '</span></span>' +
          '<span class="cp-mix-row"><button type="button" class="cp-mix arc-mix" data-ld="mixpieces" title="Give every player a unique piece">🎲 Pieces</button><button type="button" class="cp-mix arc-mix" data-ld="mixavatars" title="Give every player a unique avatar">🎭 Avatars</button></span></div>';
        h += '<div class="arc-seat-tip">Tap a piece to customize colour, shape &amp; avatar</div><div class="lx-g2">';
        for (i = 0; i < nCntL; i++) {
          var seat = seatsL[i], isBotL = m === "tourn" ? !!cfg.bots[i] : (m === "local" ? !!cfg.localBots[i] : (m === "ai" && i > 0));
          var def = isBotL ? ("Bot " + (m === "ai" ? i : (i + 1))) : (m === "ai" && i === 0 ? "You" : (m === "tourn" && i === 0 ? "You" : seatName(seat)));
          var val = cfg.names[i] && cfg.names[i].indexOf("Bot ") !== 0 && !isColorName(cfg.names[i]) && cfg.names[i] !== "You" ? cfg.names[i] : def;
          cfg.names[i] = val;
          var pPcL0 = cfg.pieces[i] || "", pAvL0 = cfg.avatars[i] || "";
          if (pPcL0 && api.ensurePieceArt) api.ensurePieceArt(pPcL0);
          if (pAvL0 && api.ensureAvatarArt) api.ensureAvatarArt(pAvL0);
          h += '<div class="lx-nr arc-seat' + (cfg.pick === i ? " open" : "") + '" style="--sc:' + cols[seat] + ';--scb:' + alpha(cols[seat], 0.14) + '"><button type="button" class="lx-pawn cp-pawn' + (cfg.pick === i ? " sel" : "") + '" data-ld="pick" data-k="' + i + '" aria-label="Change colour, piece &amp; avatar" title="Tap to pick colour, piece &amp; avatar" style="--c:' + cols[seat] + ';--cd:' + shade(cols[seat], -0.35) + '"><canvas class="cp-row-cv" data-col="' + esc(cols[seat]) + '" data-pc="' + esc(pPcL0) + '"></canvas></button>' +
            '<input type="text" maxlength="14" data-ld-name="' + i + '" value="' + esc(val) + '"' + (m === "ai" && i > 0 ? " readonly" : "") + '>' +
            (canMixL
              ? '<button type="button" class="lx-bot-tog' + (isBotL ? " bot" : "") + '" data-ld="' + (m === "tourn" ? "tr_bot" : "loc_bot") + '" data-k="' + i + '" data-role-bot="' + (isBotL ? 1 : 0) + '" data-av-i="' + i + '" data-av-me="' + (i === 0 ? 1 : 0) + '" data-av-n="' + esc(val) + '" data-av-id="' + esc(pAvL0) + '" title="' + (isBotL ? "Bot seat — tap for Human" : "Human seat — tap for Bot") + '" aria-label="' + (isBotL ? "Bot seat" : "Human seat") + '">' + api.seatRoleHTML(isBotL, val, i, i === 0, pAvL0) + '</button>'
              : '<button type="button" class="lx-bot-tog' + (isBotL && !pAvL0 ? " bot" : "") + '" data-ld="pick" data-k="' + i + '" data-role-bot="' + (isBotL ? 1 : 0) + '" data-av-i="' + i + '" data-av-me="' + (i === 0 ? 1 : 0) + '" data-av-n="' + esc(val) + '" data-av-id="' + esc(pAvL0) + '" title="Tap to pick avatar (' + esc(avatarLabelOf(pAvL0)) + ')" aria-label="Pick avatar">' + api.seatRoleHTML(isBotL, val, i, i === 0, pAvL0) + '</button>') + '</div>';
        }
        h += '</div>';
        if (cfg.pick != null && cfg.pick < nCntL) {
          var tk = [], j; for (j = 0; j < nCntL; j++) if (j !== cfg.pick) tk.push(cols[seatsL[j]]);
          h += colorPickerHTML("ld", cols[seatsL[cfg.pick]], tk, esc(cfg.names[cfg.pick] || "Player"), getPalette(), !!cfg.moreShades, cfg.pieces[cfg.pick] || "", cfg.avatars[cfg.pick] || "", cfg.avCat || "all", cfg.trails[cfg.pick] || "");
        }
      }
      h += '</div>';
      if (m !== "online") {
        var ldModeNm = cfg.showcase && m !== "tourn" ? "📺 4-Bot 2×" : (m === "tourn" ? "🏆 4P Cup" : (m === "local" ? "👥 Pass & Play" : "🤖 vs Bots"));
        var ldSubD = (m === "tourn" ? "4P Knockout" : (cfg.count + "P" + (cfg.count === 4 && cfg.teams ? " · 2v2 Teams" : ""))) + " · " + (cfg.turbo ? "⚡ Turbo" : "🏁 Classic") + (ldChips.length && ldChips[0][0] !== "Classic Rules" ? (" · " + ldChips.length + " twist" + (ldChips.length > 1 ? "s" : "")) : "");
        var ldBtnCls = cfg.showcase && m !== "tourn" ? " show" : (m === "tourn" ? " cup" : "");
        var ldBtnTxt = cfg.showcase && m !== "tourn" ? "WATCH 2×" : (m === "tourn" ? "BUILD CUP" : "PLAY NOW");
        h += '<div class="arc-dock"><div class="arc-dock-info"><div class="arc-dock-t">' + ldModeNm + '</div><div class="arc-dock-s">' + ldSubD + '</div></div>' +
          '<button type="button" class="arc-dock-go' + ldBtnCls + '" data-ld="start">' + ico(m === "tourn" ? "trophy" : (cfg.showcase ? "tv" : "play")) + ldBtnTxt + '</button></div>';
      }
      h += '</div></div>';
      host.innerHTML = h; icons(); paintPiecePickers(host); paintAvatarPickers(host);
    }

    function renderLobby() {
      var d = rm.data, seats = seatMap(d.maxPlayers, true), cols = seatColors(), uids = Object.keys(d.players).sort(function (a, b) { return a === d.hostId ? -1 : b === d.hostId ? 1 : (d.players[a].joinedAt || 0) - (d.players[b].joinedAt || 0); });
      var rTitL = normRoomTitle(d.roomTitle || "");
      var wa = "https://wa.me/?text=" + encodeURIComponent((rTitL ? ("Join " + rTitL + " (Soboro Ludo)! 🎲") : "Join my Soboro Ludo match! 🎲") + "\nCode: " + rm.code + "\n" + INVITE_BASE + rm.code + "&game=ludo");
      var h = '<div class="lx lx-gap"><div class="ag-glass lx-card lx-enter" style="text-align:center">';
      var clkTagL = " · " + turnClockTag(d.turnSec != null ? d.turnSec : 18);
      var rTags = clkTagL + (d.powerCards ? " · 🎴Cards" : "") + (d.crates ? " · 🎁Crates" : "") + (d.bounty ? " · ⚔️Bounty5" : "") + (d.rush ? " · ⚡15T" : "") + (d.capUnlock ? " · 🔓Kill" : "") + (d.blockade ? " · 🧱Wall" : "") + (d.suddenDeath ? " · 💀SD" : "") + (d.revenge ? " · 🔥Rev" : "") + (d.starWarp ? " · ✨Warp" : "") + (d.noMercy ? " · 🎯Snipe" : "") + (d.homeBounce ? " · ↩️Bounce" : "");
      h += '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><span style="font-size:12.5px;font-weight:900;text-align:left">🎲 Ludo Room · ' + (d.turbo ? "Turbo" : "Classic") + (d.teams ? " · 🤝 2v2" : "") + rTags + '</span><button type="button" class="lx-ib" data-ld="leave" aria-label="Leave room">' + ico("x") + '</button></div>';
      if (rTitL) h += '<div class="lx-lob-title">🏷️ ' + esc(rTitL) + '</div>';
      h += '<div class="lx-lbl" style="text-align:center">Room code</div><div class="lx-code">' + String(rm.code).split("").map(function (ch, i) { return '<span class="lx-dg" style="animation-delay:' + (i * 0.08) + 's">' + esc(ch) + '</span>'; }).join("") + '</div>';
      h += '<div class="lx-lob-acts"><button type="button" class="bg-sec" data-ld="copy">' + ico("copy") + '<span class="lx-t">Code</span></button>' +
        '<button type="button" class="bg-sec" data-ld="sharelink">' + ico("share-2") + '<span class="lx-t">Invite Link</span></button>' +
        '<a class="bg-sec" style="text-decoration:none" target="_blank" rel="noopener" href="' + wa + '">' + ico("send") + 'WhatsApp</a></div>';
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
          (u ? esc(nmLd) + (u === rm.uid ? " (You)" : "") + (d.players[u] && d.players[u].badge ? '<span class="lx-lob-badge">' + esc(d.players[u].badge) + '</span>' : '') : '<span style="color:var(--ag-t2);font-weight:700">Waiting for friend <span class="lx-wait"><i></i><i></i><i></i></span></span>') + '</span>' +
          (u && u === rm.uid && !rm.spectator ? '<span class="cp-lob-acts"><button type="button" class="cp-lob-btn' + (cfg.lobPick ? " on" : "") + '" data-ld="lobpick">♟️ ' + esc(pPcLd ? pieceLabelOf(pPcLd) : "Piece") + '</button><button type="button" class="cp-lob-btn' + (cfg.lobAvPick ? " on" : "") + '" data-ld="lobavpick">🎭 ' + esc(pAvLd ? avatarLabelOf(pAvLd) : "Avatar") + '</button><button type="button" class="cp-lob-btn" data-ld="lobbadge" title="Equip Career Badge">🏅</button></span>' : '') + '</div>';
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
        '<div class="lx-mid"><div class="lx-tks">' + dots + '</div>' + (pl.bot && pl.persona && BOT_PERSONAS[pl.persona] ? '<span class="lx-pbadge">' + BOT_PERSONAS[pl.persona][0] + ' ' + BOT_PERSONAS[pl.persona][1] + '</span>' : badgePillHTML(pl.badge)) + (st.rush ? '<span class="lx-pts">⭐ ' + (pl.pts || 0) + '</span>' : '') + (st.teams ? '<span class="lx-tbadge">🤝 Team ' + (pl.team === 0 ? "A" : "B") + '</span>' : '') + '<div id="ld-mid-p-' + idx + '" class="lx-mid-p"></div></div>' +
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
      var canF2F = !rm && !st.showcase && st.players.length === 2 && !st.players.some(function (pp) { return pp.bot; });
      var cur = st.players[st.turn], h = '<div class="lx lx-gap lx-pdl' + (st.players.length <= 2 ? " lx-few" : "") + (canF2F && st.faceToFace ? " lx-f2f" : "") + '" style="gap:3px">';
      h += '<div class="lx-top lx-enter"><button type="button" class="lx-ib" data-ld="quit" aria-label="Quit game">' + ico("x") + '</button>' +
        (rm ? '' : '<button type="button" class="lx-ib lx-pause-btn" data-ld="pause" aria-label="Pause match" title="Pause">' + ico("pause") + '</button>') +
        (canF2F ? '<button type="button" class="lx-ib lx-f2f-btn' + (st.faceToFace ? " on" : "") + '" data-ld="tog_f2f" aria-label="Toggle Face-to-Face 180° HUD" title="Face-to-Face 180° Split HUD">🪑</button>' : '') +
        '<div id="ld-msg" class="lx-msg">' + esc(st.msg) + '</div>' +
        (rm && st.roomTitle ? '<span class="lx-rtitle-pill" title="' + esc(st.roomTitle) + '">🏷️ ' + esc(st.roomTitle) + '</span>' : '') + (rm ? '<span id="ld-spec-badge" class="lx-spec-pill" style="display:none"></span>' : '') + (st.showcase ? '<span class="lx-show-pill">📺 LIVE 2×</span>' : '') + (st.tournKey ? '<span class="lx-mbadge">' + bracketMatchLabel(st.tournKey) + '</span>' : '') + '<button type="button" id="ld-mode-badge" class="lx-mbadge" data-ld="active_twists" title="View active match rules" style="display:none"></button>' +
        '<button type="button" class="lx-ib studio" data-ld="studio" aria-label="Arena Studio" title="Live Theme &amp; Piece Studio">' + ico("sparkles") + '</button>' +
        ((rm && rm.spectator) || st.showcase || (!rm && !st.players.some(function (pp) { return !pp.bot; })) ? "" : autoPillHTML("ld", "ld-auto-btn", ldIsLocal())) + '</div>';
      var rq0 = ldRotQ();
      h += '<div class="lx-row lx-rt lx-enter" style="animation-delay:.04s">' + ldCell((0 - rq0 + 4) % 4, true) + ldCell((1 - rq0 + 4) % 4, true) + '</div>';
      h += '<div class="lx-bw"><canvas id="ld-canvas" class="lx-cv"></canvas><div id="ld-toast" class="lx-toast"></div></div>';
      h += '<div class="lx-row lx-rb lx-enter" style="animation-delay:.12s">' + ldCell((3 - rq0 + 4) % 4) + ldCell((2 - rq0 + 4) % 4) + '</div>';
      h += '<div id="ld-focus-dock" class="lx-pfoot lx-focus-dock empty"></div>';
      h += raceHTML();
      h += '</div>';
      host.innerHTML = h; icons();
      cv = q("#ld-canvas", host); ctx = cv.getContext("2d");
      var bwEl = q(".lx-bw", host);
      bwEl.addEventListener("click", handleBoardTap);
      if (ldRo) { try { ldRo.disconnect(); } catch (e) { } ldRo = null; }
      if (window.ResizeObserver && bwEl) {
        ldRo = new ResizeObserver(function () {
          if (view === "game" && st && cv && Math.floor(bwEl.clientWidth) !== fullSz) resizeBoard();
        });
        ldRo.observe(bwEl);
      }
      if (!off) { off = document.createElement("canvas"); offCtx = off.getContext("2d"); }
      offKey = ""; dieRots = {}; lastTurnShown = -1;
      st.players.forEach(function (p, i) { setCube(p.lastDice || 1, false, 0, i); });
      if (st.paused) { var pw0 = q(".lx-bw", host); if (pw0 && !pw0.querySelector(".lx-paused")) pw0.insertAdjacentHTML("beforeend", pauseOverlayHTML("ld")); var pb0 = q("[data-ld='pause']", host); if (pb0) { pb0.classList.add("on"); pb0.innerHTML = ico("play"); icons(); } }
      window.requestAnimationFrame(function () { resizeBoard(); updateHUD(); maybeBot(); kickLoop(); });
      later(function () { if (host) qa(".lx-enter", host).forEach(function (el) { el.classList.remove("lx-enter"); if (el.style && el.style.animationDelay) el.style.animationDelay = ""; }); }, 800);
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
        if (!st.teams && st.winner) {
          var wwA = a === st.winner ? 1 : 0, wwB = b === st.winner ? 1 : 0;
          if (wwB !== wwA) return wwB - wwA;
        }
        var lfA = a.left ? 1 : 0, lfB = b.left ? 1 : 0;
        if (lfA !== lfB) return lfA - lfB;
        if (st.teams && winTeam != null) {
          var wa = a.team === winTeam ? 1 : 0, wb = b.team === winTeam ? 1 : 0;
          if (wb !== wa) return wb - wa;
        }
        if (st.bounty) {
          var ka = bountyKOsOf(st.players.indexOf(a)), kb = bountyKOsOf(st.players.indexOf(b));
          if (kb !== ka) return kb - ka;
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
      var win0 = ranked[0], wIdx0 = st.players.indexOf(win0);
      var heroAvs = st.teams
        ? st.players.filter(function (p) { return p.team === winTeam; }).map(function (p) { var pi = st.players.indexOf(p); return resChampAvatarHTML(p, pi, pi === ldHumanIdx()); }).join("")
        : resChampAvatarHTML(win0, wIdx0 >= 0 ? wIdx0 : 0, wIdx0 === ldHumanIdx());
      var h = '<div class="lx lx-res-wrap"><div class="lx-res lx-res-ld lx-enter" style="--wc:' + esc(win0.color) + '">' +
        '<div class="lx-res-rays" aria-hidden="true"></div>' + resConfettiHTML(38, seatColors());
      var winLabel = st.teams ? ("TEAM " + (winTeam === 0 ? "A" : "B") + " WINS!") : esc(win0.name);
      var winSub = st.teams ? st.players.filter(function (p) { return p.team === winTeam; }).map(function (p) { return esc(p.name); }).join(" & ") : "";
      h += '<div class="lx-res-hero"><div class="lx-trophy">🏆</div>' + heroAvs + '</div>' +
        '<div class="lx-wt">' + (isCupChamp ? "CUP CHAMPION" : (st.tournKey ? bracketMatchLabel(st.tournKey) : (st.forfeitEnd ? "FORFEIT WIN" : (st.teams ? "2v2 CHAMPIONS" : "ARENA WINNER")))) + '</div>' +
        '<div class="lx-wn">' + winLabel + '</div>' + (winSub ? '<div class="lx-wsub">🤝 ' + winSub + '</div>' : '');
      h += podiumHTML(ranked, function (pl) {
        if (pl.left) return "🚪 Left";
        if (st.bounty) return "⚔️ " + (stat(st.players.indexOf(pl)).cap || 0) + " KOs";
        if (st.rush) return "⭐ " + (pl.pts || 0) + " pts";
        var done = pl.tokens.filter(function (v) { return v === 56; }).length;
        return done + "/" + pl.tokens.length + " Home";
      });
      h += resultExtras(ranked);
      if (!rm && st.seed) {
        h += '<div class="arc-seed-card"><div><div style="font-size:9.5px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;opacity:.75">🌱 Match Seed</div><div class="arc-seed-code">' + esc(st.seed) + '</div></div>' +
          '<div class="arc-seed-acts"><button type="button" class="arc-seed-pill" data-ld="copy_seed">📋 Copy</button><button type="button" class="arc-seed-pill go" data-ld="replay_seed">↻ Replay</button></div></div>';
      }
      var activeRmL = (rm && rm.data && rm.data.players) ? Object.keys(rm.data.players).filter(function (u0) { return !(rm.data.players[u0] && rm.data.players[u0].left); }).length : 0;
      if (rm && rm.isHost && activeRmL >= 2) {
        if (rm.rematchTurbo == null) rm.rematchTurbo = !!(rm.data && rm.data.turbo);
        if (rm.rematchTeams == null) rm.rematchTeams = !!(st.teams);
        var can2v2 = activeRmL === 4;
        h += '<div class="lx-rm-box"><div class="lx-rm-lbl">Rematch options</div><div class="lx-rm-row">' +
          '<button type="button" class="lx-rm-pill' + (rm.rematchTurbo ? " on" : "") + '" data-ld="rmturbo" data-k="1">⚡ Turbo (2)</button>' +
          '<button type="button" class="lx-rm-pill' + (!rm.rematchTurbo ? " on" : "") + '" data-ld="rmturbo" data-k="0">👑 Classic (4)</button>' +
          (can2v2 ? '<button type="button" class="lx-rm-pill' + (rm.rematchTeams ? " on" : "") + '" data-ld="rmteams" data-k="' + (rm.rematchTeams ? "0" : "1") + '">🤝 2v2: ' + (rm.rematchTeams ? "ON" : "OFF") + '</button>' : '') +
          '</div></div>';
      } else if (rm && activeRmL < 2) h += '<div style="font-size:11.5px;opacity:.78;margin-top:10px">🚪 Opponent left — start a new room to play again.</div>';
      else if (rm && !rm.isHost) h += '<div style="font-size:11.5px;opacity:.78;margin-top:10px">Waiting if host starts a rematch…</div>';
      h += '<button type="button" class="arc-res-sec" style="width:100%;margin-top:10px;padding:.65rem .9rem;font-size:13px" data-ld="share_res">📤 Share Match Scorecard</button>';
      h += '<div class="arc-res-acts">' +
        (rm ? (rm.isHost && activeRmL >= 2 ? '<button type="button" class="lx-cta arc-go" data-ld="onrematch">' + ico("rotate-ccw") + 'Rematch</button><button type="button" class="arc-res-sec" data-ld="leave">' + ico("log-out") + 'Leave</button>'
                         : '<button type="button" class="lx-cta arc-go-net" style="grid-column:span 2" data-ld="leave">' + ico("log-out") + 'Leave Room</button>') :
          (st.tournKey ? '<button type="button" class="lx-cta arc-go-cup" data-ld="tr_open">' + ico("trophy") + (isCupChamp ? 'View Bracket' : 'Next Round') + '</button><button type="button" class="arc-res-sec" data-ld="tr_exit">' + ico("sliders-horizontal") + 'Setup</button>'
                       : '<button type="button" class="lx-cta arc-go" data-ld="start">' + ico("rotate-ccw") + 'Rematch</button><button type="button" class="arc-res-sec" data-ld="setup">' + ico("sliders-horizontal") + 'Setup</button>')) +
        '</div></div></div>';
      host.innerHTML = h; icons();
      paintPodiumTokens(host);
    }

    function renderBracket() {
      host.innerHTML = bracketHTML("ld", "Ludo Arena", ldBr); icons();
    }
    function render() {
      if (!host) return;
      if (view !== "setup") host.classList.remove("ag-no-enter");
      setPlaying(view === "game" && !!st, ldExitToSetup);
      if (view !== "game") { closeQuickChatDrawer(); closeCardDrawer(); if (raf) { window.cancelAnimationFrame(raf); raf = 0; } if (ldRo) { try { ldRo.disconnect(); } catch (e) { } ldRo = null; } }
      if (view === "lobby" && rm) renderLobby();
      else if (view === "bracket" && ldBr) renderBracket();
      else if (view === "game" && st) renderGame();
      else if (view === "result" && st) renderResult();
      else { view = "setup"; renderSetup(); }
    }

    /* shared 3D dice kit (Snakes & Ladders reuses Ludo's cube + skins) */
    /* api.diceKit is now defined in arena_games.js so Snakes & Ladders no longer needs this file */

    registerGame("ludo", {
      mount: function (el) {
        host = el; lxCss(); bindKeys(); try { var dsv = localStorage.getItem("iti_ld_diff"); if (dsv === "easy" || dsv === "normal" || dsv === "hard" || dsv === "insane" || dsv === "adaptive") cfg.diff = dsv; } catch (e) { }
        if (!host._ldBound) {
        host._ldBound = true;
        host.addEventListener("click", function (e) {   /* tap anywhere on the active player's card to roll */
          var cd = e.target.closest && e.target.closest(".lx-pc.turn");
          if (cd && host.contains(cd) && !e.target.closest("[data-ld]") && !ldIsPilot()) { var dd = cd.querySelector(".lx-die"); if (dd && !dd.disabled) dd.click(); }
        });
        host.addEventListener("click", function (e) {
          var b = e.target.closest && e.target.closest("[data-ld]");
          if (!b || !host.contains(b)) return;
          var a = b.getAttribute("data-ld"), k = b.getAttribute("data-k");
          if (a === "mode") {
            cfg.mode = k;
            if (k === "ai" || k === "tourn") cfg.names = ["You", "Bot 1", "Bot 2", "Bot 3"];
            else if (k === "local") cfg.names = [0, 1, 2, 3].map(seatName);
            playSfx("click"); renderSetup();
          } else if (a === "turbo") { cfg.turbo = k === "1"; playSfx("click"); renderSetup(); }
          else if (a === "tog_adv") { cfg.advOpen = !cfg.advOpen; lsSet("iti_ld_adv_open", cfg.advOpen ? "1" : "0"); playSfx("tab"); renderSetup(); }
          else if (a === "tog_missions") { cfg.missionsOpen = !cfg.missionsOpen; lsSet("iti_ld_ms_open", cfg.missionsOpen ? "1" : "0"); playSfx("tab"); renderSetup(); }
          else if (a === "pastecode") {
            if (navigator.clipboard && navigator.clipboard.readText) {
              navigator.clipboard.readText().then(function (txt) {
                var codeP = extractRoomCode(txt);
                var inp = q("#ld-code-in", host);
                if (codeP && codeP.length === 4) {
                  cfg.code = codeP; if (inp) inp.value = codeP;
                  playSfx("click"); vibrate("tap");
                  showHintPill("📋 Room code " + codeP + " pasted!");
                } else {
                  playSfx("error"); showHintPill("No 4-digit room code found in clipboard");
                }
              }, function () { showHintPill("Tap the box and paste your room code"); });
            } else {
              var inp2 = q("#ld-code-in", host); if (inp2) try { inp2.focus(); } catch (err) { }
              showHintPill("Long-press the code box to paste");
            }
          }
          else if (a === "diff") { cfg.diff = k; try { localStorage.setItem("iti_ld_diff", k); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "botstyle") { cfg.botStyle = k || "balanced"; lsSet("iti_ld_bstyle_v1", cfg.botStyle); playSfx("click"); renderSetup(); }
          else if (a === "count") { cfg.count = +k; playSfx("click"); renderSetup(); }
          else if (a === "pick") { cfg.pick = cfg.pick === +k ? null : +k; playSfx("click"); renderSetup(); }
          else if (a === "cpclose") { cfg.pick = null; playSfx("click"); renderSetup(); }
          else if (a === "qpreset") {
            var alreadyOn = b.classList.contains("on");
            if (alreadyOn && k !== "online") { playSfx("click"); startOfflineMatch(); return; }
            cfg.showcase = false; cfg.pick = null;
            if (k === "1v1") { cfg.mode = "ai"; cfg.count = 2; cfg.turbo = true; cfg.teams = false; cfg.names = ["You", "Bot 1", "Bot 2", "Bot 3"]; }
            else if (k === "party4") { cfg.mode = "local"; cfg.count = 4; cfg.turbo = false; cfg.teams = false; cfg.localBots = [false, false, false, false]; cfg.names = [0, 1, 2, 3].map(seatName); }
            else if (k === "teams2v2") { cfg.mode = "ai"; cfg.count = 4; cfg.turbo = true; cfg.teams = true; cfg.names = ["You", "Bot 1", "Bot 2", "Bot 3"]; }
            else if (k === "online") { cfg.mode = "online"; }
            playSfx("home"); renderSetup();
            if (k === "online") { var sEl = host.querySelector(".arc-seats"); if (sEl && sEl.scrollIntoView) sEl.scrollIntoView({ behavior: "smooth", block: "center" }); }
            else { var dkL = host.querySelector(".arc-dock"); if (dkL) { dkL.classList.remove("arc-dock-pulse"); void dkL.offsetWidth; dkL.classList.add("arc-dock-pulse"); } }
          }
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
            delete cfg.custom[smR[cfg.pick]]; delete cfg.pieces[cfg.pick]; delete cfg.avatars[cfg.pick]; delete cfg.trails[cfg.pick];
            saveSeatPieces(LD_PC_KEY, cfg.pieces); saveSeatPieces(LD_AV_KEY, cfg.avatars); saveSeatPieces(LD_TR_KEY, cfg.trails);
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
          else if (a === "trail" && cfg.pick != null) {
            if (k) cfg.trails[cfg.pick] = k; else delete cfg.trails[cfg.pick];
            saveSeatPieces(LD_TR_KEY, cfg.trails); playSfx("click"); renderSetup();
          }
          else if (a === "seed_rand") { cfg.matchSeed = makeSeedCode(); playSfx("click"); renderSetup(); }
          else if (a === "seed_clr") { cfg.matchSeed = ""; playSfx("click"); renderSetup(); }
          else if (a === "copy_seed" && st && st.seed) { copyText(st.seed); playSfx("click"); b.textContent = "✓ Copied"; setTimeout(function () { if (b) b.textContent = "📋 Copy"; }, 1400); }
          else if (a === "replay_seed" && st && st.seed) { cfg.matchSeed = st.seed; playSfx("click"); startOfflineMatch(); }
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
          else if (a === "rule_preset") {
            if (k === "pure") {
              cfg.rush = false; cfg.bounty = false; cfg.capUnlock = false; cfg.blockade = false; cfg.suddenDeath = false;
              cfg.revenge = false; cfg.lastStand = false; cfg.noMercy = false; cfg.starWarp = false; cfg.shieldSwap = false; cfg.fogYard = false; cfg.homeBounce = false; cfg.crates = false;
            } else if (k === "bounty") {
              cfg.bounty = true; cfg.rush = false; cfg.revenge = true; cfg.noMercy = true; cfg.crates = true;
              cfg.capUnlock = false; cfg.blockade = false; cfg.suddenDeath = false; cfg.lastStand = false; cfg.starWarp = false; cfg.fogYard = false;
            } else if (k === "chaos") {
              cfg.rush = true; cfg.bounty = false; cfg.blockade = true; cfg.suddenDeath = true; cfg.starWarp = true; cfg.crates = true; cfg.revenge = true;
              cfg.capUnlock = false; cfg.noMercy = false; cfg.fogYard = false;
            }
            saveLdRules(); playSfx("preset"); vibrate("tap"); renderSetup();
          }
          else if (a === "active_twists" && st) {
            var twL = [];
            if (st.teams) twL.push(["🤝", "<b>2v2 Teams:</b> Opposite corners team up and win together."]);
            if (st.bounty) twL.push(["⚔️", "<b>Bounty Hunt:</b> First to " + BOUNTY_GOAL + " captures wins immediately."]);
            if (st.rush) twL.push(["⚡", "<b>15T Points Rush:</b> Highest score after " + RUSH_ROUNDS + " rounds wins."]);
            if (st.capUnlock) twL.push(["🔓", "<b>Kill to Enter:</b> Score 1 capture to unlock your Home Lane."]);
            if (st.blockade) twL.push(["🧱", "<b>Blockades:</b> 2+ allied pieces on a tile form an impassable wall."]);
            if (st.suddenDeath) twL.push(["💀", "<b>Sudden Death:</b> Safe Stars deactivate after Turn " + SUDDEN_TURN + "."]);
            if (st.revenge) twL.push(["🔥", "<b>Revenge Buff:</b> Captured pieces can re-deploy on a 5 or 6."]);
            if (st.lastStand) twL.push(["⚡", "<b>Last-Stand Boost:</b> Trailing 0 Home vs 3 opens yard exits on 5 or 6."]);
            if (st.noMercy) twL.push(["🎯", "<b>No-Mercy Rule:</b> Snipe opponents waiting at their Home gate."]);
            if (st.starWarp) twL.push(["✨", "<b>Safe-Star Teleport:</b> Roll a 6 on a Star to warp to the next Star."]);
            if (st.shieldSwap) twL.push(["🔄", "<b>2v2 Safe Swap:</b> One-time partner swap onto a Safe Star."]);
            if (st.fogYard) twL.push(["🌫️", "<b>Fog-of-War Yard:</b> Rival cards &amp; shield timers stay hidden."]);
            if (st.homeBounce) twL.push(["↩️", "<b>Home-Lane Bounce:</b> Over-rolling in the Home Lane rebounds back down instead of skipping."]);
            if (st.faceToFace) twL.push(["🪑", "<b>Face-to-Face (180°):</b> Top player HUD is rotated 180° for across-the-table play."]);
            if (st.onlineCards) twL.push(["🎴", "<b>5 Power Cards (Online):</b> Earn Lucky 6, Shield, ±1 Nudge, ❄️ Freeze &amp; ⚡ 2× Sprint!"]);
            if (st.cratesOn) twL.push(["🎁", "<b>Mystery Crates:</b> Surprise bonus tiles spawn on the track."]);
            api.showActiveTwists("🎲 Active Ludo Twists", twL);
          }
          else if (a === "share_res" && st) {
            var wPlS = st.winner || st.players[0], secsS = Math.round((Date.now() - (st.t0 || Date.now())) / 1000);
            var linesS = ["🎲 Soboro Ludo Arena Result", "🏆 Winner: " + (st.teams ? ("Team " + ((st.winTeam != null ? st.winTeam : wPlS.team) === 0 ? "A" : "B")) : wPlS.name)];
            st.players.forEach(function (pp, pi) {
              var ss = stat(pi), hm = pp.tokens.filter(function (v) { return v === 56; }).length;
              linesS.push("• " + pp.name + ": " + (st.bounty ? (ss.cap + " KOs") : (st.rush ? (pp.pts + " pts") : (hm + "/" + pp.tokens.length + " Home"))) + " (⚔️" + ss.cap + " 🎲" + ss.six + ")");
            });
            linesS.push("⏱ " + Math.floor(secsS / 60) + ":" + ("0" + (secsS % 60)).slice(-2) + (st.seed ? (" · 🌱 Seed: " + st.seed) : ""));
            api.shareMatchResult(linesS.join("\n"), b);
          }
          else if (a === "rule" && (k === "rush" || k === "bounty" || k === "capUnlock" || k === "blockade" || k === "suddenDeath" || k === "revenge" || k === "lastStand" || k === "noMercy" || k === "starWarp" || k === "shieldSwap" || k === "fogYard" || k === "homeBounce" || k === "faceToFace" || k === "crates" || k === "onlineCards")) {
            cfg[k] = !cfg[k];
            if (k === "bounty" && cfg.bounty) cfg.rush = false;
            if (k === "rush" && cfg.rush) cfg.bounty = false;
            saveLdRules(); playSfx("click"); renderSetup();
          }
          else if (a === "shieldswap") { doShieldSwap(); }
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
          else if (a === "freezepick") { ldResolveFreeze(k); }
          else if (a === "tog_f2f" && st && !rm && st.players.length === 2) {
            st.faceToFace = !st.faceToFace; cfg.faceToFace = st.faceToFace; saveLdRules();
            var pdlEl = q(".lx-pdl", host); if (pdlEl) pdlEl.classList.toggle("lx-f2f", st.faceToFace);
            var fb0 = q(".lx-f2f-btn", host); if (fb0) fb0.classList.toggle("on", st.faceToFace);
            playSfx("click"); toast(st.faceToFace ? "🪑 Face-to-Face 180° ON" : "🪑 Standard View", "#06b6d4", true);
            ldSaveGame();
          }
          else if (a === "qmute") { setPref("mute", !C.P.mute); if (!C.P.mute) playSfx("click"); syncQuickTools(host); }
          else if (a === "qspeed") { cycleSpeed(); syncQuickTools(host); }
          else if (a === "copy" && rm) {
            copyText(rm.code); playSfx("click");
            var lab = b.querySelector(".lx-t"); if (lab) { lab.textContent = "Copied!"; setTimeout(function () { lab.textContent = "Code"; }, 1500); }
          }
          else if (a === "sharelink" && rm) {
            var invUrl = INVITE_BASE + rm.code + "&game=ludo";
            playSfx("click");
            if (navigator.share) {
              navigator.share({ title: (rm.data && rm.data.roomTitle) ? rm.data.roomTitle : "Soboro Ludo Arena", text: ((rm.data && rm.data.roomTitle) ? ("Join " + rm.data.roomTitle + " (Ludo)! Code: ") : "Join my Soboro Ludo match! Code: ") + rm.code, url: invUrl }).catch(function () { copyText(invUrl); });
            } else {
              copyText(invUrl);
              var labU = b.querySelector(".lx-t"); if (labU) { labU.textContent = "Copied!"; setTimeout(function () { labU.textContent = "Invite Link"; }, 1500); }
            }
          }
          else if (a === "leave") { playSfx("click"); leaveOnline(); }
          else if (a === "setup") { playSfx("click"); showcaseSpeedOff(); st = null; view = "setup"; render(); }
          else if (a === "studio") { toggleInGameStudio(); }
          else if (a === "rules") { api.showRules("ludo"); }
          else if (a === "fincont") { playSfx("click"); ldFinContinue(); }
          else if (a === "finend") { playSfx("click"); ldFinEnd(); }
          else if (a === "card_drawer" && st) {
            ldOpenCardDrawer(+(b.getAttribute("data-p") || st.turn), !!(st.faceToFace && b.closest && b.closest(".lx-tcell")));
          }
          else if (a === "card") {
            if (b.getAttribute("aria-disabled") === "true" || b.classList.contains("dis")) {
              var tipT = b.getAttribute("data-tip"); if (tipT) showHintPill(tipT, 2200);
              playSfx("tap"); vibrate("tap");
            } else {
              var cpi = b.getAttribute("data-p");
              if (canActNow() && (cpi == null || +cpi === st.turn)) {
                if (!useCard(k)) { var tipF = b.getAttribute("data-tip"); if (tipF) showHintPill(tipF, 2200); }
              } else {
                var tipW = b.getAttribute("data-tip"); if (tipW) showHintPill(tipW, 2000);
                playSfx("tap");
              }
            }
          }
          else if (a === "undo") { doUndo(); }
          else if (a === "roll") { rollDice(); }
          else if (a === "emo") { sendEmoji(k, false); }
          else if (a === "qchat_open") { openQuickChatDrawer(function (tx) { sendEmoji(tx, false); }, function () { sendEmoji("🔔 Hurry up!", true); }); }
          else if (a === "hurry") { sendEmoji("🔔 Hurry up!", true); }
          else if (a === "turnsec") { setPref("turnSec", +k); playSfx("click"); renderSetup(); }
          else if (a === "badges") { showBadgeModal("ludo", function () { if (view === "setup") renderSetup(); }); }
          else if (a === "lobbadge" && rm && !rm.spectator) {
            showBadgeModal("ludo", function (bid, lbl) {
              var bu = {}; bu["players." + rm.uid + ".badge"] = lbl || "";
              rm.F.updateDoc(rm.ref, bu).catch(function () { });
              if (view === "lobby") renderLobby();
            });
          }
          else if (a === "automode") {
            var loc = ldIsLocal(), curM = (!loc && st && st.afkPilot) ? "pilot" : autoModeNow(loc), nxt = autoNext(curM, loc);
            if (st) { st.afkPilot = false; st.afkCount = 0; }
            setPref("autoMode", nxt); playSfx("click");
            if (st) {
              toast(nxt === "pilot" ? "🤖 PILOT COPILOT ON" : (nxt === "smart" ? "⚡ SMART AUTO" : "✋ AUTO OFF"), nxt === "pilot" ? "#10b981" : (nxt === "smart" ? "#f59e0b" : "#64748b"));
              updateHUD();
              if (!loc && st.awaitMove && !st.pendingNudge && canActNow() && st.validTokens && st.validTokens.length) {
                var allowA = !st._sprintMove, plA = st.players[st.turn], bm = bestMove(plA, st.validTokens, st.dice, allowA);
                if (nxt === "pilot") {
                  ldFlashAndMove(plA, bm.t, st.dice, "🤖 PILOT");
                } else if (nxt === "smart") {
                  var prefA = (st.revenge && st.dice === 6 && allowA) ? st.validTokens.slice().sort(function (a, b) {
                    var ra = (plA.tokens[a] < 0 && plA.revenge && plA.revenge[a]) ? 1 : 0;
                    var rb = (plA.tokens[b] < 0 && plA.revenge && plA.revenge[b]) ? 1 : 0;
                    return ra - rb;
                  }) : st.validTokens;
                  var uniqA = prefA.filter(function (v, i) { return prefA.findIndex(function (w) { return plA.tokens[w] === plA.tokens[v]; }) === i; });
                  var finsA = uniqA.filter(function (t) { return plA.tokens[t] >= 0 && ldDestStep(plA, plA.tokens[t], st.dice, t, allowA) === 56; });
                  var hasCapA = uniqA.some(function (t) { return scoreMove(plA, t, st.dice, allowA).why === "capture an opponent"; });
                  if (uniqA.length === 1) ldFlashAndMove(plA, uniqA[0], st.dice, "⚡ AUTO");
                  else if (finsA.length === 1 && !hasCapA) ldFlashAndMove(plA, finsA[0], st.dice, "⚡ HOME");
                }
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
              var sbm = bestMove(spPl, st.validTokens, st.dice, !st._sprintMove);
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
            var isLiveOnlineL = !!(rm && !rm.spectator && st && !st.winner);
            if (armQuitBtn(b, isLiveOnlineL)) {
              var backBrL = !!(st && st.tournKey && ldBr);
              gen++; ldNudge(-1); ldTimer.stop(); clearTimeout(ldPilotT); clearTimeout(diceT); clearTimeout(botT);
              setAgPaused(false);
              if (st && st.showcase) showcaseSpeedOff();
              if (rm) leaveOnline(); else { ldClearSave(); st = null; view = backBrL ? "bracket" : "setup"; render(); }
            } else {
              var keepMsg = st && st.msg, qgL = gen, qTxtL = isLiveOnlineL ? "Tap Forfeit? again to leave room" : "Tap Quit? again to exit";
              setMsg(qTxtL);
              setTimeout(function () { if (qgL === gen && st && st.msg === qTxtL) setMsg(keepMsg || ""); }, 2800);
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
          if (e.target.getAttribute && e.target.getAttribute("data-ld-rtitle")) { cfg.roomTitle = normRoomTitle(e.target.value); saveRoomTitle(cfg.roomTitle); }
          if (e.target.id === "ld-code-in") { var cEx = extractRoomCode(e.target.value); e.target.value = cEx; cfg.code = cEx; }
          if (e.target.id === "ld-seed-in") { e.target.value = normSeed(e.target.value); cfg.matchSeed = e.target.value; }
        });
        host.addEventListener("keydown", function (e) {
          if (e.key === "Enter" && e.target && e.target.id === "ld-code-in") {
            e.preventDefault(); playSfx("click"); joinOnlineRoom(e.target.value, false);
          }
        });
        }
        if (!subBound) {
        subBound = true;
        api.subscribe(function (_, key) {
          if (key === "art") {
            if (view === "game") { offKey = ""; drawFrame(); kickLoop(); }
            else if (view === "setup" || view === "lobby") { paintPiecePickers(host); paintAvatarPickers(host); }
            else if (view === "result") { paintPodiumTokens(host); }
            return;
          }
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
          if (key === "badge" && view === "setup") { renderSetup(); }
          if (key === "turnSec" && view === "setup" && cfg.mode === "online") { renderSetup(); }
          if (key === "cardTray" || key === "powerCards" || key === "open" || key === "perGameTab") closeCardDrawer();
          if (key === "open" || key === "modal" || key === "autoMode" || key === "autoMove" || key === "powerCards" || key === "cardTray" || key === "cardSize" || key === "perGameTab" || key === "turnSec" || key === "all") {
            syncAutoBtn(q("#ld-auto-btn", host), ldIsLocal(), !!(st && st.afkPilot));
            if (st && view === "game") updateHUD();
          }
          if (view === "game" && (key === "board" || key === "frameArt" || key === "watermark" || key === "density" || key === "cardTray" || key === "cardSize" || key === "perGameTab" || key === "all")) {
            offKey = ""; resizeBoard();
          } else if (view === "game" && (key === "style" || key === "piece" || key === "palette" || key === "center" || key === "pieceArt" || key === "centerArt" || key === "diceArt" || key === "hints" || key === "theme")) {
            offKey = ""; drawFrame();
          } else if ((view === "setup" || view === "lobby") && (key === "style" || key === "piece" || key === "pieceArt" || key === "palette" || key === "avatar" || key === "all")) {
            paintPiecePickers(host); paintAvatarPickers(host);
          }
        });
        }
        if (!resizeBound) {
          resizeBound = true;
          var rt = 0;
          window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (view === "game" && C.P.tab === "ludo") resizeBoard(); }, 120); });
          function onResume() { if (document.hidden) flushHiddenAnims(); else checkBusyRecovery(); if (st && view === "game" && (rm || C.P.tab === "ludo")) updateHUD(); if (document.hidden || !cv || !st || view !== "game" || C.P.tab !== "ludo") return; resizeBoard(); kickLoop(); setTimeout(function () { if (document.hidden || !cv || !st || view !== "game" || C.P.tab !== "ludo") return; resizeBoard(); kickLoop(); }, 250); }
          document.addEventListener("visibilitychange", onResume);
          window.addEventListener("pageshow", onResume);
          window.addEventListener("focus", onResume);
        }
        render();
      },
      onResize: function () { if (view === "game" && st) { resizeBoard(); kickLoop(); } },
      onShow: function () { setPlaying(view === "game" && !!st, ldExitToSetup); if (view === "game" && st) { if (st.showcase && !st.winner) showcaseSpeedOn(); if (st.paused) setAgPaused(true); else { updateHUD(); maybeBot(); } } resizeBoard(); kickLoop(); },
      onHide: function () { ldNudge(-1); if (!rm) { ldTimer.stop(); clearTimeout(ldPilotT); ldPilotT = 0; ldPilotKey = ""; } clearTimeout(botT); if (st && st.showcase) showcaseSpeedOff(); if (raf) { window.cancelAnimationFrame(raf); raf = 0; } }
    });
  })();
})();
