/*! ITI CONNECT — Arena Games: Snakes & Ladders (split out of arena_games.js v5.12.14 · Camera Polish + Monster Snakes)
 *  Offline + online Snakes & Ladders (registers itself as the "snakes" tab).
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
  var avatarLabelOf = C.avatarLabelOf, avatarPickerInnerHTML = C.avatarPickerInnerHTML, bracketHTML = C.bracketHTML, bracketMatchLabel = C.bracketMatchLabel;
  var calloutsModeNow = C.calloutsModeNow || function () { return "minimal"; };
  var camModeNow = C.camModeNow, cardCastDomFx = C.cardCastDomFx, cardGainFx = C.cardGainFx, cinematicFxOn = C.cinematicFxOn;
  var clearOnlineRoom = C.clearOnlineRoom, colorPickerHTML = C.colorPickerHTML, copyText = C.copyText, cycleSpeed = C.cycleSpeed;
  var drawCardCastList = C.drawCardCastList, drawPaintedPowerCard = C.drawPaintedPowerCard, ecoNow = C.ecoNow, esc = C.esc;
  var fbErr = C.fbErr, finMark = C.finMark, finNext = C.finNext, finPanel = C.finPanel;
  var finRank = C.finRank, finRecord = C.finRecord, flash = C.flash, fsBtnHTML = C.fsBtnHTML;
  var getPalette = C.getPalette, hex6 = C.hex6, ico = C.ico, icons = C.icons;
  var loadFb = C.loadFb, loadJsonLS = C.loadJsonLS, loadSeatPieces = C.loadSeatPieces, lookEnd = C.lookEnd;
  var ls = C.ls, lsSet = C.lsSet, makeBracket = C.makeBracket, makeNudger = C.makeNudger;
  var makeTurnTimer = C.makeTurnTimer, microShakeEl = C.microShakeEl, mixUniqueAvatars = C.mixUniqueAvatars, mixUniquePieces = C.mixUniquePieces;
  var nextBracketMatch = C.nextBracketMatch, onlineReactHTML = C.onlineReactHTML, paintAvatarPickers = C.paintAvatarPickers, paintPiecePickers = C.paintPiecePickers;
  var openQuickChatDrawer = C.openQuickChatDrawer, closeQuickChatDrawer = C.closeQuickChatDrawer, openCardDrawer = C.openCardDrawer, closeCardDrawer = C.closeCardDrawer, triggerHurryFx = C.triggerHurryFx;
  var normTurnSec = C.normTurnSec, turnClockMs = C.turnClockMs, turnClockTag = C.turnClockTag;
  var normRoomTitle = C.normRoomTitle, savedRoomTitle = C.savedRoomTitle, saveRoomTitle = C.saveRoomTitle;
  var getEquippedBadge = C.getEquippedBadge, badgeLabelOf = C.badgeLabelOf, badgePillHTML = C.badgePillHTML, showBadgeModal = C.showBadgeModal;
  var paintPodiumTokens = C.paintPodiumTokens, pauseOverlayHTML = C.pauseOverlayHTML, pieceLabelOf = C.pieceLabelOf, piecePickerInnerHTML = C.piecePickerInnerHTML;
  var panFromX = C.panFromX || function () { return 0; }, panFromXY = C.panFromXY || function (x, y, w) { return panFromX(x, w); };
  var playHopSfx = C.playHopSfx, playSfx = C.playSfx, playCrowd = C.playCrowd, playVoice = C.playVoice || function () { return false; }, drawWatermark = C.drawWatermark, diceThrowDur = C.diceThrowDur, makeSeedCode = C.makeSeedCode, normSeed = C.normSeed, makeMatchRng = C.makeMatchRng, podiumHTML = C.podiumHTML, powerCardsOn = C.powerCardsOn;
  var preloadPlayerAvatars = C.preloadPlayerAvatars, preloadPlayerPieces = C.preloadPlayerPieces, pulseDiceWellEl = C.pulseDiceWellEl, q = C.q;
  var quickToolsHTML = C.quickToolsHTML, recordHistory = C.recordHistory, recordWeeklyLb = C.recordWeeklyLb, registerGame = C.registerGame;
  var rejoinBannerHTML = C.rejoinBannerHTML, resChampAvatarHTML = C.resChampAvatarHTML, resConfettiHTML = C.resConfettiHTML, saveJsonLS = C.saveJsonLS;
  var saveName = C.saveName, saveOnlineRoom = C.saveOnlineRoom, saveSeatPieces = C.saveSeatPieces, savedName = C.savedName;
  var scaleCam = C.scaleCam, seatPilotBtnHTML = C.seatPilotBtnHTML, setAgPaused = C.setAgPaused, setEndgameTension = C.setEndgameTension;
  var setPlaying = C.setPlaying, setPref = C.setPref, shade = C.shade, showHandoffBanner = C.showHandoffBanner;
  var showcaseSpeedOff = C.showcaseSpeedOff, showcaseSpeedOn = C.showcaseSpeedOn, syncAutoBtn = C.syncAutoBtn, syncQuickTools = C.syncQuickTools;
  var toggleInGameStudio = C.toggleInGameStudio, uiIco = C.uiIco, vibrate = C.vibrate;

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
    function loadSlMapMode() { try { var v = localStorage.getItem("iti_sl_map"); if (v === "classic" || v === "daily" || v === "random" || v === "custom") return v; } catch (e) { } return "classic"; }
    function loadSlShiftFreq() { try { var v = localStorage.getItem("iti_sl_sfreq"); if (v === "frequent" || v === "normal" || v === "rare") return v; } catch (e) { } return "normal"; }
    function loadSlWeather() { try { var v = localStorage.getItem("iti_sl_weather"); if (v === "clear" || v === "wind" || v === "monsoon") return v; } catch (e) { } return "clear"; }
    var SL_CUSTOM_KEY = "iti_sl_custom_board_v1";
    function loadCustomBoard(isSp) {
      var all = loadJsonLS(SL_CUSTOM_KEY) || {}, key = isSp ? "s50" : "s100", b = all[key];
      if (b && b.L && b.S && (Object.keys(b.L).length || Object.keys(b.S).length)) return { L: cloneSnakes(b.L), S: cloneSnakes(b.S) };
      var d = (isSp ? SPRINT_DIFFS : DIFFS).easy;
      return { L: cloneSnakes(d.L), S: cloneSnakes(d.S) };
    }
    function saveCustomBoard(isSp, L, S) {
      var all = loadJsonLS(SL_CUSTOM_KEY) || {};
      all[isSp ? "s50" : "s100"] = { L: cloneSnakes(L), S: cloneSnakes(S) };
      saveJsonLS(SL_CUSTOM_KEY, all);
    }
    var SL_P4_KEY = "iti_sl_p4_v1";
    function loadSlP4() {
      var o = loadJsonLS(SL_P4_KEY) || {};
      return { coins: !!o.coins, swaps: !!o.swaps, goldLadder: !!o.goldLadder, venom: !!o.venom, escalation: !!o.escalation, shrink: !!o.shrink, twin: !!o.twin, onlineCards: !!o.onlineCards, survival: !!o.survival, snakeEggs: !!o.snakeEggs, faceToFace: !!o.faceToFace };
    }
    function saveSlP4() {
      saveJsonLS(SL_P4_KEY, { coins: !!cfg.coins, swaps: !!cfg.swaps, goldLadder: !!cfg.goldLadder, venom: !!cfg.venom, escalation: !!cfg.escalation, shrink: !!cfg.shrink, twin: !!cfg.twin, onlineCards: !!cfg.onlineCards, survival: !!cfg.survival, snakeEggs: !!cfg.snakeEggs, faceToFace: !!cfg.faceToFace });
    }
    var p4Init = loadSlP4();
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

    var host = null, view = "setup", subBound = false;
    function loadSlEg() {
      var o = loadJsonLS("iti_sl_eg_v1") || {};
      return { easy: o.easy !== false, medium: !!o.medium, hard: !!o.hard };
    }
    function saveSlEg() { saveJsonLS("iti_sl_eg_v1", cfg.egSlither); }
    function egSlitherOnFor(diff) { return !!(cfg.egSlither && cfg.egSlither[diff || cfg.diff]); }
    function egThresholds() { return curMax === 50 ? [36, 42, 46] : [75, 85, 95]; }
    var SL_BR_KEY = "iti_sl_bracket_v1", slBr = loadJsonLS(SL_BR_KEY);
    var SL_PC_KEY = "iti_sl_pieces_v1", SL_AV_KEY = "iti_sl_avatars_v1", SL_TR_KEY = "iti_sl_trails_v1";
    var edState = { tool: "ladder", startSq: 0, L: {}, S: {}, hist: [], msg: "Tap a start tile, then an end tile" };
    var cfg = { mode: "ai", diff: loadDiff(), shiftFreq: loadSlShiftFreq(), weather: loadSlWeather(), coins: p4Init.coins, swaps: p4Init.swaps, goldLadder: p4Init.goldLadder, venom: p4Init.venom, escalation: p4Init.escalation, shrink: p4Init.shrink, twin: p4Init.twin, onlineCards: p4Init.onlineCards, survival: p4Init.survival, snakeEggs: p4Init.snakeEggs, faceToFace: p4Init.faceToFace, sprint: loadSlFlag("iti_sl_sprint"), fog: loadSlFlag("iti_sl_fog"), finishRule: loadSlFin(), mapMode: loadSlMapMode(), randSeed: Math.floor(10000 + Math.random() * 90000), matchSeed: "", crates: loadSlFlag("iti_sl_crates"), egSlither: loadSlEg(), showcase: false, advOpen: ls("iti_sl_adv_open") === "1", count: 2, myName: savedName(), roomTitle: savedRoomTitle(), myPiece: ls("iti_ag_mypiece_v1") || "", myAvatar: ls("iti_ag_myavatar_v1") || "", names: ["You", "Bot 1", "Bot 2", "Bot 3"], bots: [false, true, true, true], localBots: [false, false, false, false], code: "", custom: {}, pieces: loadSeatPieces(SL_PC_KEY), avatars: loadSeatPieces(SL_AV_KEY), trails: loadSeatPieces(SL_TR_KEY), pick: null, avCat: "all", lobPick: false, lobAvPick: false };
    var st = null, rm = null, busy = false;
    var cv = null, ctx = null, off = null, offCtx = null, offKey = "", size = 0, sizeH = 0, dpr = 1;
    var snOff = null, snCtx = null, snKey = "", snOffT = 0, glowStamps = {}, fogTarget = 1;
    function getGlowStamp(rgb) {
      if (glowStamps[rgb]) return glowStamps[rgb];
      var c = document.createElement("canvas"); c.width = 64; c.height = 64;
      var g0 = c.getContext("2d"), gr = g0.createRadialGradient(32, 32, 2, 32, 32, 31);
      gr.addColorStop(0, "rgba(" + rgb + ",1)");
      gr.addColorStop(0.45, "rgba(" + rgb + ",0.42)");
      gr.addColorStop(1, "rgba(" + rgb + ",0)");
      g0.fillStyle = gr; g0.fillRect(0, 0, 64, 64);
      return (glowStamps[rgb] = c);
    }
    function stampGlow(c, x, y, r, rgb, a) {
      if (a <= 0.01) return;
      c.save(); c.globalAlpha *= a;
      c.drawImage(getGlowStamp(rgb), x - r, y - r, r * 2, r * 2);
      c.restore();
    }
    var raf = 0, botT = 0, diceT = 0, particles = [];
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

    if (C.pendingInvite && C.pendingInvite.game === "snakes") {
      cfg.mode = "online"; cfg.code = C.pendingInvite.code;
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
    function slPan(x, y, elev) {
      if (!size) return 0;
      return y != null ? panFromXY(x, y, size, sizeH || boardH(size), elev || 0) : panFromX(x, size);
    }
    function slSqPan(sq, elev) {
      if (!size) return 0;
      var cc = cellCenter(sq, size);
      return slPan(cc.x, cc.y, elev || 0);
    }
    function slCardPan(idx) {
      try {
        var el = host && q("#sl-chip-" + idx, host);
        if (el) {
          var rc = el.getBoundingClientRect(), vw = window.innerWidth || 360;
          if (rc.width > 0 && vw > 0) return panFromX(rc.left + rc.width / 2, vw);
        }
      } catch (e) { }
      return (st && st.players[idx]) ? slSqPan(st.players[idx].pos) : 0;
    }

    /* ================= WOW ENGINE: living snakes, ladders, FX ================= */
    var REDUCE_SL = false;
    try { REDUCE_SL = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { }
    var lraf = 0, lastDraw = 0, lastF = 0, dprCap = 2, lowFx = false, slowFrames = 0, pendingLowFx = false, slRo = null;
    var fx = { texts: [], rings: [], flash: null, celebrate: null };
    var biteFx = null, climbFx = null, swallowFx = null, fluteFx = null, slitherFx = null, inspectFx = null, slComet = [], slStars = [], slFxCards = [], slCastFxs = [], fogRow = 1, slPauseLast = 0;
    function slPauseTick(now) {
      if (st && st.paused) {
        if (slPauseLast) {
          var pd = now - slPauseLast, pi;
          for (pi = 0; pi < fx.texts.length; pi++) fx.texts[pi].t0 += pd;
          for (pi = 0; pi < fx.rings.length; pi++) fx.rings[pi].t0 += pd;
          if (fx.flash) fx.flash.t0 += pd;
          if (fx.celebrate) fx.celebrate.until += pd;
          if (fx.victory) fx.victory.t0 += pd;
          for (pi = 0; pi < slStars.length; pi++) slStars[pi].t0 += pd;
          for (pi = 0; pi < slFxCards.length; pi++) slFxCards[pi].t0 += pd;
          for (pi = 0; pi < slComet.length; pi++) slComet[pi].t0 += pd;
          if (inspectFx) inspectFx.t0 += pd;
          if (cam.shUntil > slPauseLast) cam.shUntil += pd;
        }
        slPauseLast = now;
      } else if (slPauseLast) {
        var pd2 = now - slPauseLast, pi2;
        for (pi2 = 0; pi2 < fx.texts.length; pi2++) fx.texts[pi2].t0 += pd2;
        for (pi2 = 0; pi2 < fx.rings.length; pi2++) fx.rings[pi2].t0 += pd2;
        if (fx.flash) fx.flash.t0 += pd2;
        if (fx.celebrate) fx.celebrate.until += pd2;
        if (fx.victory) fx.victory.t0 += pd2;
        for (pi2 = 0; pi2 < slStars.length; pi2++) slStars[pi2].t0 += pd2;
        for (pi2 = 0; pi2 < slFxCards.length; pi2++) slFxCards[pi2].t0 += pd2;
        for (pi2 = 0; pi2 < slComet.length; pi2++) slComet[pi2].t0 += pd2;
        if (inspectFx) inspectFx.t0 += pd2;
        if (cam.shUntil > slPauseLast) cam.shUntil += pd2;
        slPauseLast = 0;
      }
    }
    var SN_COLS = ["#22c55e", "#ef4444", "#a855f7", "#f97316", "#06b6d4", "#eab308", "#ec4899", "#84cc16"];
    var snakeKeys = [], snakeMeta = {}, nextSnUid = 1, snAnim = {}, snAnimT = 0;
    function snAnimOf(meta) {
      var id = (meta && meta.id != null) ? meta.id : 0;
      return snAnim[id] || (snAnim[id] = { phase: ((meta && meta.colIdx) || 0) * 1.7, t: 0, flipY: null });
    }
    function snCol(i, meta) {
      var a = api.getSnakeCols ? api.getSnakeCols() : SN_COLS;
      var idx = meta ? meta.colIdx : i;
      return a[((idx % a.length) + a.length) % a.length];
    }
    var geoT = -1, geoV = {};
    function cloneSnakes(map) { var o = {}, k; for (k in map) o[+k] = +map[k]; return o; }
    function setSnakeMap(map, metaMap) {
      SNAKES = cloneSnakes(map);
      snakeKeys = Object.keys(SNAKES).map(Number).sort(function (a, b) { return a - b; });
      var nextM = {}, i, k;
      for (i = 0; i < snakeKeys.length; i++) {
        k = snakeKeys[i];
        if (metaMap && metaMap[k]) nextM[k] = metaMap[k];
        else if (snakeMeta[k]) nextM[k] = snakeMeta[k];
        else nextM[k] = { id: nextSnUid++, colIdx: i, spcIdx: i };
      }
      snakeMeta = nextM;
      geoT = -1; geoV = {}; offKey = ""; snKey = ""; snOffT = 0;
    }
    function buildNextMeta(pairs) {
      var m = {}, k, i;
      for (k in snakeMeta) m[+k] = snakeMeta[+k];
      if (pairs) {
        for (i = 0; i < pairs.length; i++) delete m[pairs[i].ok];
        for (i = 0; i < pairs.length; i++) if (pairs[i].meta) m[pairs[i].nk] = pairs[i].meta;
      }
      return m;
    }
    function diffMaxShifts(diff, isSprint, freq) {
      var tbl = isSprint ? SPRINT_DIFFS : DIFFS;
      var baseM = (tbl[diff] && tbl[diff].maxShifts) || 0;
      if (!baseM) return 0;
      if (freq === "frequent") return baseM + 2;
      if (freq === "rare") return Math.max(1, baseM - 1);
      return baseM;
    }
    function applyLayout(id, opts) {
      opts = opts || {};
      var isSp = opts.sprint != null ? !!opts.sprint : !!cfg.sprint;
      curDiff = DIFFS[id] ? id : "easy";
      curMax = isSp ? 50 : 100;
      curRows = isSp ? 5 : 10;
      snakeMeta = {}; nextSnUid = 1;
      if (opts.ladders && opts.snakes && (Object.keys(opts.ladders).length || Object.keys(opts.snakes).length)) {
        LADDERS = cloneSnakes(opts.ladders);
        setSnakeMap(opts.snakes, opts.snakeMeta || null);
        curMapTag = opts.mapTag || "";
        return;
      }
      var mMode = opts.mapMode || cfg.mapMode || "classic";
      if (mMode === "daily") {
        var dk = istDateKey();
        var genD = generateSeededBoard(curDiff, curMax, "DAILY-" + dk + "-" + curDiff + "-" + curMax);
        LADDERS = genD.L; setSnakeMap(genD.S);
        curMapTag = "📅 Daily " + dk.slice(5);
      } else if (mMode === "custom") {
        var cb = loadCustomBoard(isSp);
        LADDERS = cb.L; setSnakeMap(cb.S);
        curMapTag = "🎨 Custom Map";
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
    function slOccupiedSet(players, extraArrs, skipSnakes, fresh) {
      var used = { 1: 1 }, k, i, a;
      used[curMax] = 1;
      for (k in LADDERS) { used[+k] = 1; used[+LADDERS[k]] = 1; }
      if (!skipSnakes) for (k in SNAKES) { used[+k] = 1; used[+SNAKES[k]] = 1; }
      if (!fresh && st && st.crates) for (i = 0; i < st.crates.length; i++) used[st.crates[i]] = 1;
      if (!fresh && st && st.coins) for (i = 0; i < st.coins.length; i++) used[st.coins[i]] = 1;
      if (!fresh && st && st.swaps) for (i = 0; i < st.swaps.length; i++) used[st.swaps[i]] = 1;
      if (!fresh && st && st.traps) for (i = 0; i < st.traps.length; i++) used[st.traps[i].sq] = 1;
      if (!fresh && st && st.eggs) for (i = 0; i < st.eggs.length; i++) used[st.eggs[i].sq] = 1;
      if (extraArrs) for (a = 0; a < extraArrs.length; a++) if (extraArrs[a]) for (i = 0; i < extraArrs[a].length; i++) used[extraArrs[a][i]] = 1;
      if (players) for (i = 0; i < players.length; i++) {
        used[players[i].pos] = 1;
        if (players[i].tokens) { used[players[i].tokens[0]] = 1; used[players[i].tokens[1]] = 1; }
      }
      return used;
    }
    function slSpawnCoins(existing, players, want, extraArrs, fresh) {
      var arr = (existing || []).slice(), used = slOccupiedSet(players, [arr].concat(extraArrs || []), false, fresh), pool = [], i;
      var lo = curMax === 50 ? 4 : 8, hi = curMax - (curMax === 50 ? 4 : 8);
      for (i = lo; i <= hi; i++) if (!used[i]) pool.push(i);
      var capW = want || (curMax === 50 ? 5 : 6);
      while (arr.length < capW && pool.length) {
        arr.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      }
      return arr;
    }
    function slSpawnSwaps(players, want, extraArrs, fresh) {
      var arr = [], used = slOccupiedSet(players, extraArrs || [], false, fresh), pool = [], i;
      var lo = curMax === 50 ? 12 : 24, hi = curMax - (curMax === 50 ? 6 : 12);
      for (i = lo; i <= hi; i++) if (!used[i]) pool.push(i);
      var capW = want || (curMax === 50 ? 1 : 2);
      while (arr.length < capW && pool.length) {
        arr.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      }
      return arr;
    }
    function pickGoldLadder() {
      var ks = Object.keys(LADDERS).map(Number);
      return ks.length ? ks[Math.floor(Math.random() * ks.length)] : 0;
    }
    function snakeHeadForTail(tailSq) {
      for (var k in SNAKES) if (+SNAKES[k] === tailSq) return +k;
      return 0;
    }
    function plTokPos(pl, tokIdx) {
      if (st && st.twin && pl.tokens && tokIdx != null) return pl.tokens[tokIdx];
      return pl.pos;
    }
    function setPlTokPos(pl, tokIdx, sq) {
      if (st && st.twin && pl.tokens && tokIdx != null) {
        pl.tokens[tokIdx] = sq;
        pl.pos = Math.max(pl.tokens[0], pl.tokens[1]);
      } else {
        pl.pos = sq;
      }
    }
    function plFinished(pl) {
      if (st && st.twin && pl.tokens) return pl.tokens[0] === curMax && pl.tokens[1] === curMax;
      return pl.pos === curMax;
    }
    function activeTokPositions(pl) {
      if (!pl) return [1];
      if (st && st.twin && pl.tokens) {
        var out = [];
        for (var ti = 0; ti < pl.tokens.length; ti++) {
          if (pl.tokens[ti] < curMax && out.indexOf(pl.tokens[ti]) < 0) out.push(pl.tokens[ti]);
        }
        return out.length ? out : [curMax];
      }
      return [pl.pos];
    }
    function primaryActivePos(pl) {
      var arr = activeTokPositions(pl);
      return Math.max.apply(null, arr);
    }
    function slWindDelta() {
      if (!st || st.weather !== "wind") return 0;
      var pCnt = Math.max(1, (st.players && st.players.length) || 2);
      return (Math.floor((st.turnCount || 0) / pCnt) % 2 === 0) ? 1 : -1;
    }
    function slEffectiveRoll(pl, rawVal) {
      var eff = rawVal;
      if (st && st.weather === "wind") eff = Math.max(1, eff + slWindDelta());
      if (pl && pl.poison > 0) eff = Math.max(1, eff - 1);
      return eff;
    }
    function slHeartsHTML(pl) {
      if (!st || !st.survival || !pl) return "";
      if (pl.eliminated || (pl.hearts != null && pl.hearts <= 0)) return '<div class="sl-hearts">💀 OUT</div>';
      var nH = pl.hearts != null ? Math.max(0, Math.min(3, pl.hearts | 0)) : 3, out = "", iH;
      for (iH = 0; iH < 3; iH++) out += iH < nH ? "❤️" : "🖤";
      return '<div class="sl-hearts" title="' + nH + '/3 Survival Hearts">' + out + '</div>';
    }
    function slSpawnEggs(existing, players, want, extraArrs, fresh) {
      var arr = (existing || []).map(function (e) { return { sq: e.sq, ttl: e.ttl }; });
      var sqs = arr.map(function (e) { return e.sq; });
      var used = slOccupiedSet(players, [sqs].concat(extraArrs || []), false, fresh), i, pool = [];
      var lo = curMax === 50 ? 12 : 22, hi = curMax - 3;
      for (i = lo; i <= hi; i++) if (!used[i]) pool.push(i);
      var capW = want || (curMax === 50 ? 1 : 2);
      while (arr.length < capW && pool.length) {
        var r = Math.floor(Math.random() * pool.length);
        arr.push({ sq: pool.splice(r, 1)[0], ttl: 3 });
      }
      return arr;
    }
    function slHatchEgg(headSq) {
      var occ = slOccupiedSet(st ? st.players : [], [], false, false);
      if (SNAKES[headSq] || LADDERS[headSq]) return 0;
      var hRow = Math.floor((headSq - 1) / 10), tCands = [], x;
      var minT = Math.max(2, headSq - (curMax === 50 ? 18 : 28));
      var maxT = headSq - 6;
      for (x = minT; x <= maxT; x++) {
        if (!occ[x] && Math.floor((x - 1) / 10) < hRow) tCands.push(x);
      }
      if (!tCands.length) {
        for (x = 2; x < headSq - 2; x++) {
          if (!SNAKES[x] && !LADDERS[x] && Math.floor((x - 1) / 10) < hRow) tCands.push(x);
        }
      }
      if (!tCands.length) return 0;
      var tail = tCands[Math.floor(Math.random() * tCands.length)];
      var nMap = cloneSnakes(SNAKES); nMap[headSq] = tail;
      setSnakeMap(nMap);
      offKey = ""; snKey = "";
      return tail;
    }
    function slSpawnCrates(existing, players, want, extraArrs, fresh) {
      var arr = (existing || []).slice(), used = slOccupiedSet(players, [arr].concat(extraArrs || []), false, fresh), i, pool = [];
      var lo = curMax === 50 ? 4 : 6, hi = curMax - (curMax === 50 ? 4 : 6);
      for (i = lo; i <= hi; i++) if (!used[i]) pool.push(i);
      var capW = want || (curMax === 50 ? 2 : 3);
      while (arr.length < capW && pool.length) {
        var r = Math.floor(Math.random() * pool.length);
        arr.push(pool.splice(r, 1)[0]);
      }
      return arr;
    }
    function drawCrateIcon(c, x, y, cw, now, idx, tileSq) {
      var bob = REDUCE_SL ? 0 : Math.sin(now / 260 + idx * 1.4) * cw * 0.075;
      var by = y + bob;
      var sp = api.getCrateSprite ? api.getCrateSprite("snakes", tileSq != null ? tileSq : idx) : null;
      c.save();
      var aura = c.createRadialGradient(x, by, cw * 0.06, x, by, cw * 0.48);
      aura.addColorStop(0, "rgba(253,224,71,.34)"); aura.addColorStop(1, "rgba(253,224,71,0)");
      c.fillStyle = aura; c.beginPath(); c.arc(x, by, cw * 0.48, 0, TAU); c.fill();
      c.fillStyle = "rgba(0,0,0,.28)";
      c.beginPath(); c.ellipse(x, y + cw * 0.33, cw * 0.27, cw * 0.09, 0, 0, TAU); c.fill();
      if (sp) {
        var sw0 = cw * 0.84, sh0 = sw0 * (sp.height / Math.max(1, sp.width));
        if (sh0 > cw * 0.84) { sh0 = cw * 0.84; sw0 = sh0 * (sp.width / Math.max(1, sp.height)); }
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
        if (!ecoNow() && !lowFx) { c.shadowColor = "rgba(250,204,21,.55)"; c.shadowBlur = cw * 0.22; }
        c.drawImage(sp, x - sw0 / 2, by - sh0 / 2, sw0, sh0);
      } else {
        var s = cw * 0.34;
        var g = c.createLinearGradient(x - s, by - s, x + s, by + s);
        g.addColorStop(0, "#10b981"); g.addColorStop(1, "#065f46");
        rrp(c, x - s, by - s * 0.85, s * 2, s * 1.7, s * 0.32);
        c.fillStyle = g; c.fill();
        c.strokeStyle = "#fde047"; c.lineWidth = Math.max(1.5, cw * 0.055); c.stroke();
        c.fillStyle = "#fde047";
        c.font = "900 " + Math.max(10, Math.round(cw * 0.42)) + "px sans-serif";
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("?", x, by + 0.5);
      }
      c.restore();
    }
    applyLayout(cfg.diff);

    function calcShiftEvery(diff, n, freq) {
      n = Math.max(2, n || 2);
      var base = diff === "hard" ? Math.max(4, n * 2) : (diff === "medium" ? Math.max(6, n * 2 + 2) : 999);
      if (base >= 999) return 999;
      if (freq === "frequent") return Math.max(3, Math.round(base * 0.65));
      if (freq === "rare") return Math.round(base * 1.5);
      return base;
    }
    function isStirring() {
      return !!(st && !st.winner && st.maxShifts > 0 && st.shiftsDone < st.maxShifts && ((st.turnCount + 1) % st.shiftEvery === 0));
    }
    function nearEgSlither() {
      if (!st || st.winner || !st.egSlither) return 0;
      var ths = egThresholds(), idx = st.egStage || 0;
      if (idx >= ths.length) return 0;
      var th = ths[idx];
      for (var i = 0; i < st.players.length; i++) {
        var pp = st.players[i];
        if (!pp.done && pp.pos >= th - 3 && pp.pos < th) return th;
      }
      return 0;
    }
    function isShiftAlert() {
      return isStirring() || nearEgSlither() > 0;
    }
    function buildShiftedSnakes(diff, oldMap, players) {
      var used = slOccupiedSet(players, null, true), k, i, out = {}, isSp = curMax === 50;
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
        var siB = snakeKeys.indexOf(okB);
        pairs.push({ ok: okB, ot: oldMap[okB], nk: nkB, nt: newMap[nkB], si: siB, meta: snakeMeta[okB] || { id: nextSnUid++, colIdx: Math.max(0, siB), spcIdx: Math.max(0, siB) }, isBoss: true });
      }
      var len = Math.min(oKeys.length, nKeys.length);
      for (i = 0; i < len; i++) {
        var okI = oKeys[i], siI = snakeKeys.indexOf(okI); if (siI < 0) siI = i;
        pairs.push({ ok: okI, ot: oldMap[okI], nk: nKeys[i], nt: newMap[nKeys[i]], si: siI, meta: snakeMeta[okI] || { id: nextSnUid++, colIdx: siI, spcIdx: siI }, isBoss: (nKeys[i] - newMap[nKeys[i]] >= bMin) });
      }
      return pairs;
    }
    function buildEndgameSlither(oldMap, count, players) {
      var keys = Object.keys(oldMap).map(Number).sort(function (a, b) { return b - a; });
      if (!keys.length) return null;
      var used = slOccupiedSet(players, null, true), i, isSp = curMax === 50, nextMap = cloneSnakes(oldMap), moved = [];
      var pool = keys.slice(), chosen = [];
      while (chosen.length < count && pool.length) {
        var idx = Math.floor(Math.random() * Math.min(pool.length, Math.max(3, Math.ceil(pool.length * 0.65))));
        chosen.push(pool.splice(idx, 1)[0]);
      }
      for (i = 0; i < pool.length; i++) { used[pool[i]] = 1; used[oldMap[pool[i]]] = 1; }
      for (i = 0; i < chosen.length; i++) { used[chosen[i]] = 1; used[oldMap[chosen[i]]] = 1; delete nextMap[chosen[i]]; }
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
        moved.push({ ok: ok, ot: ot, nk: nk, nt: nt, si: si, meta: snakeMeta[ok] || { id: nextSnUid++, colIdx: si, spcIdx: si }, isBoss: (nk - nt) >= bossDropMin() });
      }
      return moved.length ? { next: nextMap, moved: moved } : null;
    }

    function resetFx() {
      fx = { texts: [], rings: [], flash: null, celebrate: null };
      biteFx = null; climbFx = null; swallowFx = null; fluteFx = null; slitherFx = null; inspectFx = null; slComet = []; slStars = []; slFxCards = []; slCastFxs = []; particles = []; geoT = -1; geoV = {}; snKey = ""; snOffT = 0; snAnim = {}; snAnimT = 0; fogRow = 1; fogTarget = 1;
      cam.k = 1; cam.x = 0; cam.y = 0; cam.tx = 0; cam.ty = 0; cam.hold = null; cam.until = 0; cam.lastNow = 0; cam.shUntil = 0; if (cv) cv.style.transform = "";   /* a quit mid-move must not leave the next board zoomed in */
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
    function biteStyleNow() { return BITE_STYLES[C.P.biteStyle] || BITE_STYLES.classic; }
    function biteState(now) {
      var b = biteFx; if (!b) return null;
      var B = b.bs || BITE_STYLES.classic, T = B.ts, e = (b.el != null ? b.el : (now - b.t0) * api.speed()), s = 0, open = 0, sh = 0, u;
      e = e / T;   /* normalise to the classic timeline; style time-scale stretches/squeezes it */
      if (e < 260) { u = e / 260; u = 1 - (1 - u) * (1 - u); s = -0.62 * B.rear * u; open = 0.7 * u; }
      else if (e < 380) { u = (e - 260) / 120; u = u * u * (3 - 2 * u); s = -0.62 * B.rear + (0.62 * B.rear + 0.43 * B.lunge) * u; open = 0.7 + 0.3 * u; }
      else if (e < 760) { u = (e - 380) / 380; s = 0.43 * B.lunge - 0.37 * B.lunge * Math.min(1, u * 3); open = Math.max(0.1, 1 - u * 3.2); sh = Math.sin(e * 0.13) * 1.8 * B.shake * (1 - u); }
      else { s = 0.06 * (1 - Math.min(1, (e - 760) / 300)); open = 0.08; }
      return { s: s, open: open, sh: sh, e: e };
    }
    function softClamp(v, lo, hi, pad) {
      if (v < lo + pad) { var d0 = (lo + pad) - v; return (lo + pad) - pad * (d0 / (d0 + pad)); }
      if (v > hi - pad) { var d1 = v - (hi - pad); return (hi - pad) + pad * (d1 / (d1 + pad)); }
      return v;
    }
    function monsterBw(isBoss) {
      if (C.P.monsterSnakes === false) return 1;
      return isBoss ? 1.44 : 1.18;
    }
    function monsterHalf(len, cw, mon, isBoss) {
      return mon ? Math.max(3, Math.min(isBoss ? 10 : 8, Math.round(len / (cw * 1.25)))) : Math.max(2, Math.min(9, Math.round(len / (cw * 1.5))));
    }
    function monsterAmp(len, cw, mon, isBoss) {
      if (!mon) return cw * 0.44;
      return cw * (isBoss ? Math.min(1.08, 0.56 + len / (cw * 5.8)) : Math.min(0.92, 0.44 + len / (cw * 6.5)));
    }
    function snakeGeo(k, now) {
      var f = cellCenter(k, size), t = cellCenter(SNAKES[k], size), cw = f.cw;
      var dx = t.x - f.x, dy = t.y - f.y, len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len, ny = dx / len;
      var si = snakeKeys.indexOf(k), meta = snakeMeta[k] || { id: k, colIdx: Math.max(0, si), spcIdx: Math.max(0, si) };
      var dir = (meta.colIdx % 2) ? -1 : 1, isBoss = (k - SNAKES[k]) >= bossDropMin();
      var MON = C.P.monsterSnakes !== false;
      var half = monsterHalf(len, cw, MON, isBoss);
      var amp = monsterAmp(len, cw, MON, isBoss) * dir, N = (lowFx || ecoNow()) ? 18 : 26, pts = [], i, tt, env, w, cum = [0];
      var ph = REDUCE_SL ? 0 : Math.sin(snAnimOf(meta).phase) * 0.9, shGeo = boardH(size), mPad = cw * 0.48, mLo = cw * 0.28;
      for (i = 0; i <= N; i++) {
        tt = i / N; env = Math.pow(Math.sin(tt * Math.PI), 0.58);
        w = Math.sin(tt * Math.PI * half + ph) * amp * env;
        if (MON) w += Math.sin(tt * Math.PI * half * 1.65 + ph * 1.35 + meta.colIdx) * amp * (isBoss ? 0.16 : 0.12) * env;
        var px = f.x + dx * tt + nx * w, py = f.y + dy * tt + ny * w;
        if (MON) { px = softClamp(px, mLo, size - mLo, mPad); py = softClamp(py, mLo, shGeo - mLo, mPad); }
        pts.push([px, py]);
      }
      if (!REDUCE_SL && C.P.boardShake !== false && snThreat(k)) {
        for (i = Math.max(2, N - 4); i <= N; i++) {
          var rFrac = (i - (N - 5)) / 5;
          var rOff = Math.sin(now * 0.042 + i * 0.9) * cw * 0.045 * rFrac;
          pts[i][0] += nx * rOff; pts[i][1] += ny * rOff;
        }
      }
      var open = 0, bs = biteState(now), spc0 = speciesOf(meta.spcIdx);
      if (!(bs && biteFx && biteFx.k === k)) bs = null;
      if (!bs && spc0 && !REDUCE_SL) {
        if (spc0 === "viper") { var iu = Math.max(0, Math.sin(now * 0.0011 + meta.spcIdx * 2.3) - 0.9) / 0.1; if (iu > 0) bs = { s: 0.36 * iu, open: 0.9 * iu, sh: 0 }; }
        else if (spc0 === "cobra") { var cth = snThreat(k); bs = { s: cth ? 0.14 : 0.05, open: cth ? 0.3 : 0.1, sh: Math.sin(now * 0.004 + meta.spcIdx) * (cth ? 2.6 : 1.1) }; }
        else if (spc0 === "wraith") { var wu = Math.max(0, Math.sin(now * 0.0006 + meta.spcIdx * 1.3) - 0.93) / 0.07; if (wu > 0) bs = { s: -0.3 * wu, open: 0.3, sh: Math.sin(now * 0.05) * 2 * wu }; }
        else if (spc0 === "volt") { var vu = Math.max(0, Math.sin(now * 0.0009 + meta.spcIdx * 1.9) - 0.95) / 0.05; if (vu > 0) bs = { s: 0.1 * vu, open: 0.4 * vu, sh: Math.sin(now * 0.09) * 3 * vu }; }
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
      return { pts: pts, cum: cum, cw: cw, open: open, si: si, meta: meta };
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
      var wmNowS = api.getWatermark ? api.getWatermark() : "";
      var b = api.getBoard(), scrRdyS = (api.hasScrollArtReady && api.hasScrollArtReady()) ? "1" : "0", key = size + "x" + sh + "|" + curMax + "|" + dpr + "|" + b.id + "|" + (b.modern ? "m" : "c") + "|" + b.dark + "|" + b.base + "|" + b.cellA + "|" + b.cellB + "|" + b.line + "|" + b.frame + "|sl16|" + curDiff + "|" + lSig + "|" + snakeKeys.join(",") + "|" + (api.getLadderStyle ? api.getLadderStyle().id : "wood") + "|" + ((api.hasScrollArt && api.hasScrollArt()) || "") + ":" + scrRdyS + "|" + ((api.hasSlArt && api.hasSlArt()) || "") + "|" + wmNowS;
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
          /* WOW goal plate: molten-gold bevel, double frame, four corner gems */
          g = c.createLinearGradient(x, y, x + tw, y + tw);
          g.addColorStop(0, "#fff7ae"); g.addColorStop(0.35, "#fde047"); g.addColorStop(0.7, "#f59e0b"); g.addColorStop(1, "#b45309");
          c.fillStyle = g; rrp(c, x, y, tw, tw, rad); c.fill();
          c.save(); rrp(c, x, y, tw, tw, rad); c.clip();
          g = c.createLinearGradient(x, y, x, y + tw * 0.5); g.addColorStop(0, "rgba(255,255,255,.6)"); g.addColorStop(1, "rgba(255,255,255,0)");
          c.fillStyle = g; c.fillRect(x, y, tw, tw * 0.5);
          c.restore();
          c.strokeStyle = "#7c2d12"; c.lineWidth = Math.max(1.4, cw * 0.045); rrp(c, x + 1, y + 1, tw - 2, tw - 2, rad * 0.9); c.stroke();
          c.strokeStyle = "#fff7c2"; c.lineWidth = Math.max(1, cw * 0.03); rrp(c, x + cw * 0.07, y + cw * 0.07, tw - cw * 0.14, tw - cw * 0.14, rad * 0.7); c.stroke();
          [[0.17, 0.17, "#ef4444"], [0.83, 0.17, "#38bdf8"], [0.17, 0.83, "#22c55e"], [0.83, 0.83, "#ec4899"]].forEach(function (gm) {
            var gx = x + tw * gm[0], gy = y + tw * gm[1];
            c.fillStyle = gm[2]; c.beginPath(); c.arc(gx, gy, cw * 0.06, 0, TAU); c.fill();
            c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(gx - cw * 0.02, gy - cw * 0.02, cw * 0.022, 0, TAU); c.fill();
          });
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
      var crG = c.createLinearGradient(p100.x, p100.y - cw * 0.24, p100.x, p100.y + cw * 0.05);
      crG.addColorStop(0, "#fff7ae"); crG.addColorStop(0.5, "#fbbf24"); crG.addColorStop(1, "#b45309");
      c.fillStyle = crG; c.strokeStyle = "#78350f"; c.lineWidth = Math.max(1, cw * 0.035);
      c.beginPath(); c.moveTo(p100.x - cw * 0.24, p100.y + cw * 0.05); c.lineTo(p100.x - cw * 0.28, p100.y - cw * 0.18);
      c.lineTo(p100.x - cw * 0.1, p100.y - cw * 0.04); c.lineTo(p100.x, p100.y - cw * 0.24);
      c.lineTo(p100.x + cw * 0.1, p100.y - cw * 0.04); c.lineTo(p100.x + cw * 0.28, p100.y - cw * 0.18);
      c.lineTo(p100.x + cw * 0.24, p100.y + cw * 0.05); c.closePath(); c.fill(); c.stroke();
      [[-0.28, -0.18, "#ef4444"], [0, -0.24, "#38bdf8"], [0.28, -0.18, "#22c55e"]].forEach(function (jw) {
        c.fillStyle = jw[2]; c.beginPath(); c.arc(p100.x + cw * jw[0], p100.y + cw * jw[1], cw * 0.05, 0, TAU); c.fill();
        c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(p100.x + cw * jw[0] - cw * 0.015, p100.y + cw * jw[1] - cw * 0.015, cw * 0.018, 0, TAU); c.fill();
      });
      c.restore();

      c.textAlign = "center"; c.textBaseline = "middle";
      c.font = "900 " + Math.max(7.5, Math.round(cw * 0.19)) + "px sans-serif";
      c.fillStyle = b.dark ? "#86efac" : "#166534";
      c.fillText("START", p1.x, p1.y + cw * 0.31);
      c.fillStyle = "#78350f"; c.fillText("WIN", p100.x, p100.y + cw * 0.31);

      if (wmNowS && drawWatermark) drawWatermark(c, size / 2, sh / 2, Math.min(size, sh), !!b.dark);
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
      if ((api.getTrail ? api.getTrail() : C.P.trail) === "none") return;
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
    function popText(txt, x, y, col, fsz, dur, isBanner, isScreen, tier) {
      if (!txt || !size0()) return;
      var cm = calloutsModeNow(), tr = tier || "major";
      if (cm === "off" && tr !== "inspect") return;
      if (cm === "minimal" && tr === "minor") return;
      var isCenter = !!(isBanner || isScreen);
      var effFsz = isCenter ? fsz * 0.92 : fsz * 0.88;
      var effDur = isCenter ? Math.min(dur || 1100, 1180) : Math.min(dur || 900, 920);
      var m = effFsz * 2.6, sh0 = sizeH || boardH(size0());
      var px = Math.max(m, Math.min(size0() - m, x));
      var py = Math.max(effFsz * 1.4, Math.min(sh0 - effFsz * 1.1, y));
      if (isCenter) {
        /* Max 1 center/screen callout at a time — replace older center banners so they never collide */
        for (var ci = fx.texts.length - 1; ci >= 0; ci--) {
          if (fx.texts[ci].banner || fx.texts[ci].screen) fx.texts.splice(ci, 1);
        }
      } else {
        /* Cap floating world-space popups to 2 max & auto-stagger Y if overlapping */
        var wIdxs = [], wi;
        for (wi = 0; wi < fx.texts.length; wi++) if (!fx.texts[wi].banner && !fx.texts[wi].screen) wIdxs.push(wi);
        while (wIdxs.length >= 2) {
          var dropI = wIdxs.shift();
          fx.texts.splice(dropI, 1);
          for (var u = 0; u < wIdxs.length; u++) wIdxs[u]--;
        }
        for (wi = 0; wi < fx.texts.length; wi++) {
          var ex = fx.texts[wi];
          if (!ex.banner && !ex.screen && Math.abs(ex.x - px) < effFsz * 4.5 && Math.abs(ex.y - py) < effFsz * 1.45) {
            py = Math.max(effFsz * 1.4, py - effFsz * 1.5);
          }
        }
      }
      fx.texts.push({ txt: txt, x: px, y: py, col: col, size: effFsz, t0: performance.now(), dur: effDur, banner: !!isBanner, screen: !!isScreen });
    }
    function size0() { return size; }
    function addRing(x, y, col, max, dur) { fx.rings.push({ x: x, y: y, col: col, max: max, t0: performance.now(), dur: dur || 520 }); }
    function flashBoard(rgb, a, dur) { if (!cinematicFxOn()) return; fx.flash = { rgb: rgb, a: a, t0: performance.now(), dur: dur || 520 }; }
    function shakeBoard() {
      if (REDUCE_SL || !cinematicFxOn() || C.P.boardShake === false) return;
      var w = q(".bg-cv-wrap", host); if (!w) return;
      w.classList.remove("lx-enter", "lx-mshake", "sl-shake");
      if (w.style && w.style.animationDelay) w.style.animationDelay = "";
      void w.offsetWidth; w.classList.add("sl-shake");
      clearTimeout(w._slShT);
      w._slShT = setTimeout(function () { if (w) w.classList.remove("sl-shake"); }, 560);
    }
    function drawStar4(c, x, y, r, rot) {
      c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath();
      for (var si = 0; si < 8; si++) { var sr = si % 2 ? r * 0.24 : r, sa = si * Math.PI / 4 - Math.PI / 2; c.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr); }
      c.closePath(); c.fill(); c.restore();
    }
    function drawWinCrown(c, x, y, r, now) {
      var b = REDUCE_SL ? 0 : Math.sin(now / 260) * r * 0.08, w = r * 0.9, h = r * 0.7;
      c.save(); c.translate(x, y + b - h * 0.55); c.shadowColor = "#fbbf24"; c.shadowBlur = (lowFx || ecoNow()) ? 0 : r * 0.6;
      var g = c.createLinearGradient(0, -h, 0, h * 0.4); g.addColorStop(0, "#fff7ae"); g.addColorStop(0.5, "#fbbf24"); g.addColorStop(1, "#b45309");
      c.fillStyle = g; c.strokeStyle = "#78350f"; c.lineWidth = Math.max(1, r * 0.07); c.lineJoin = "round";
      c.beginPath(); c.moveTo(-w, h * 0.4); c.lineTo(-w * 1.05, -h * 0.55); c.lineTo(-w * 0.45, -h * 0.1); c.lineTo(0, -h); c.lineTo(w * 0.45, -h * 0.1); c.lineTo(w * 1.05, -h * 0.55); c.lineTo(w, h * 0.4); c.closePath(); c.fill();
      c.shadowBlur = 0; c.stroke();
      [[-w * 1.05, -h * 0.55, "#ef4444"], [0, -h, "#38bdf8"], [w * 1.05, -h * 0.55, "#22c55e"]].forEach(function (j) { c.fillStyle = j[2]; c.beginPath(); c.arc(j[0], j[1], r * 0.1, 0, TAU); c.fill(); });
      c.restore();
    }
    /* Grand victory scene: spotlight vignette, spinning god-rays, glowing trophy, red-gold ribbon with shine-sweep, champion nameplate */
    function drawVictory(c, v, now, sp) {
      var tp = (now - v.t0) * sp / v.dur;
      if (tp >= 1) { fx.victory = null; return; }
      var shv = sizeH || boardH(size), cw0 = Math.min(size, shv) * 0.092, cx = size / 2, cy = shv * 0.47, calm = REDUCE_SL, t = now / 1000, i;
      var xe = Math.min(1, tp / 0.16), c1 = 1.70158, ent = 1 + (c1 + 1) * Math.pow(xe - 1, 3) + c1 * Math.pow(xe - 1, 2);
      var fade = Math.max(0, tp > 0.88 ? (1 - tp) / 0.12 : 1), glow = !(lowFx || ecoNow());
      c.save();
      /* spotlight vignette */
      var vg = c.createRadialGradient(cx, cy, cw0 * 1.2, cx, cy, Math.max(size, shv) * 0.78);
      vg.addColorStop(0, "rgba(30,15,60,0)"); vg.addColorStop(1, "rgba(10,6,30,.72)");
      c.globalAlpha = fade * Math.min(1, tp * 6); c.fillStyle = vg; c.fillRect(0, 0, size, shv);
      c.globalAlpha = fade;
      /* god-rays */
      var rn = glow ? 16 : 8;
      c.save(); c.translate(cx, cy); c.rotate(calm ? 0 : t * 0.35);
      for (i = 0; i < rn; i++) {
        c.rotate(TAU / rn);
        var rgd = c.createLinearGradient(0, 0, 0, -size * 0.75); rgd.addColorStop(0, "rgba(255,244,170,.36)"); rgd.addColorStop(1, "rgba(255,244,170,0)");
        c.fillStyle = rgd; c.beginPath(); c.moveTo(0, 0); c.lineTo(size * 0.05, -size * 0.75); c.lineTo(-size * 0.05, -size * 0.75); c.closePath(); c.fill();
      }
      c.restore();
      /* entrance pop */
      c.translate(cx, cy); c.scale(ent, ent); c.translate(-cx, -cy);
      c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
      /* trophy */
      var tby = calm ? 0 : Math.sin(t * 2.4) * cw0 * 0.08;
      c.save(); c.font = Math.round(cw0 * 2.5) + "px sans-serif";
      if (glow) { c.shadowColor = "#fbbf24"; c.shadowBlur = cw0 * 0.9; }
      c.fillText(v.icon || "🏆", cx, shv * 0.29 + tby); c.restore();
      /* ribbon */
      var ry = shv * 0.465, rw = size * 0.92, rh = cw0 * 1.55, L = cx - rw / 2, R = cx + rw / 2, T = ry - rh / 2, B = ry + rh / 2, nn = rh * 0.28;
      c.save();
      if (glow) { c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = cw0 * 0.3; c.shadowOffsetY = cw0 * 0.1; }
      var rg2 = c.createLinearGradient(0, T, 0, B); rg2.addColorStop(0, "#ef4444"); rg2.addColorStop(0.55, "#b91c1c"); rg2.addColorStop(1, "#7f1d1d");
      c.fillStyle = rg2; c.beginPath(); c.moveTo(L, T); c.lineTo(R, T); c.lineTo(R - nn, ry); c.lineTo(R, B); c.lineTo(L, B); c.lineTo(L + nn, ry); c.closePath(); c.fill();
      c.shadowBlur = 0; c.shadowOffsetY = 0; c.strokeStyle = "#fde047"; c.lineWidth = cw0 * 0.07; c.stroke();
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = Math.max(1, cw0 * 0.03); c.beginPath(); c.moveTo(L + nn * 1.2, T + rh * 0.14); c.lineTo(R - nn * 1.2, T + rh * 0.14); c.stroke();
      c.restore();
      /* WINNER! with shine sweep */
      var fsz = Math.min(cw0 * 1.2, size * 0.13), ty = ry + fsz * 0.04, mw = size * 0.8;
      c.save(); c.font = "900 " + Math.round(fsz) + "px sans-serif";
      var rTitle = v.title || "WINNER!";
      c.strokeStyle = "#450a0a"; c.lineWidth = fsz * 0.2; c.strokeText(rTitle, cx, ty, mw);
      var tg = c.createLinearGradient(0, ty - fsz * 0.5, 0, ty + fsz * 0.5);
      tg.addColorStop(0, "#ffffff"); tg.addColorStop(0.25, "#fff3a3"); tg.addColorStop(0.5, "#fde047"); tg.addColorStop(0.8, "#f59e0b"); tg.addColorStop(1, "#b45309");
      if (glow) { c.shadowColor = "rgba(253,224,71,.9)"; c.shadowBlur = fsz * 0.35; }
      c.fillStyle = tg; c.fillText(rTitle, cx, ty, mw); c.shadowBlur = 0;
      var sx = cx + (((t * 0.9) % 1.6) - 0.8) * size * 0.9, sg = c.createLinearGradient(sx - fsz * 0.6, 0, sx + fsz * 0.6, 0);
      sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,.95)"); sg.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = sg; c.fillText(rTitle, cx, ty, mw);
      c.restore();
      /* champion nameplate */
      var ny = shv * 0.60, f2 = Math.min(cw0 * 0.78, size * 0.085);
      c.save(); c.font = "900 " + Math.round(f2) + "px sans-serif";
      var nm = "👑 " + String(v.name || ""), pw = Math.min(size * 0.76, c.measureText(nm).width + f2 * 2.4), ph = f2 * 1.7;
      if (glow) { c.shadowColor = v.col; c.shadowBlur = f2 * 0.8; }
      var pg = c.createLinearGradient(cx - pw / 2, 0, cx + pw / 2, 0); pg.addColorStop(0, shade(v.col, 0.2)); pg.addColorStop(1, shade(v.col, -0.25));
      rrp(c, cx - pw / 2, ny - ph / 2, pw, ph, ph / 2); c.fillStyle = pg; c.fill(); c.shadowBlur = 0;
      c.strokeStyle = "#ffffff"; c.lineWidth = Math.max(2, f2 * 0.12); c.stroke();
      c.strokeStyle = "rgba(15,23,42,.85)"; c.lineWidth = f2 * 0.2; c.strokeText(nm, cx, ny + f2 * 0.04, size * 0.7);
      c.fillStyle = "#ffffff"; c.fillText(nm, cx, ny + f2 * 0.04, size * 0.7);
      c.font = "900 " + Math.round(f2 * 0.52) + "px sans-serif"; c.strokeStyle = "rgba(15,23,42,.9)"; c.lineWidth = f2 * 0.14;
      var rSub = v.sub || "🎉 CHAMPION 🎉";
      c.strokeText(rSub, cx, ny + ph * 0.92, size * 0.7); c.fillStyle = "#fde68a"; c.fillText(rSub, cx, ny + ph * 0.92, size * 0.7);
      c.restore();
      /* twinkling sparkles around the ribbon */
      for (i = 0; i < 9; i++) {
        var sa2 = (calm ? 0 : t * 0.5) + i * TAU / 9, tw = calm ? 0.6 : 0.5 + 0.5 * Math.sin(t * 5 + i * 1.9);
        c.globalAlpha = fade * (0.35 + 0.65 * tw); c.fillStyle = i % 2 ? "#ffffff" : "#fde047";
        drawStar4(c, cx + Math.cos(sa2) * size * 0.45, ry + Math.sin(sa2 * 1.3) * cw0 * 1.5, cw0 * (0.14 + 0.14 * tw), t + i);
      }
      c.restore();
    }
    function celebrate(pl, place) {
      var now = performance.now(), sh0 = sizeH || boardH(size), cw = size * 0.092, c = cellCenter(curMax, size);
      var pNum = place || 1;
      var vTitle = pNum === 2 ? "2ND PLACE!" : (pNum === 3 ? "3RD PLACE!" : "WINNER!");
      var vSub = pNum === 2 ? "🥈 RUNNER-UP 🥈" : (pNum === 3 ? "🥉 3RD PLACE 🥉" : "🎉 CHAMPION 🎉");
      var vIcon = pNum === 2 ? "🥈" : (pNum === 3 ? "🥉" : "🏆");
      fx.celebrate = { until: now + api.dur(3800) };
      flashBoard("251,191,36", 0.55, 900); flash("#fde047"); shakeBoard();
      for (var fi = 0; fi < 10; fi++) (function (fi) { later(function () {
        var fx0 = size * (0.12 + Math.random() * 0.76), fy0 = sh0 * (0.12 + Math.random() * 0.76), pal = [["#ef4444", "#fca5a5"], ["#22c55e", "#bbf7d0"], ["#38bdf8", "#e0f2fe"], ["#fbbf24", "#fff"], ["#ec4899", "#fbcfe8"]][fi % 5];
        spawnBurst(fx0, fy0, pal.concat(["#ffffff"]), 36, { sp: 1.8, spr: 4.2, g: 0.05 }); addRing(fx0, fy0, pal[0], cw * 2.2, 700); playSfx("home", slPan(fx0, fy0, 1.75));
        if (fi % 3 === 0) vibrate(30);
      }, api.dur(250 + fi * 300)); })(fi);
      fx.victory = { name: pl.name, col: pl.color || "#f59e0b", title: vTitle, sub: vSub, icon: vIcon, t0: now, dur: 3900 };
      spawnBurst(c.x, c.y, ["#fbbf24", "#fde047", "#fff"], 40, { sp: 2, spr: 4.5, g: 0.05 });
      addRing(c.x, c.y, "#fde047", cw * 3, 900);
      [0.25, 0.75].forEach(function (fxp, i) { later(function () { spawnBurst(size * fxp, sh0 * (0.3 + i * 0.2), ["#ef4444", "#22c55e", "#38bdf8", "#fbbf24", "#ec4899"], 34, { sp: 1.6, spr: 4, g: 0.05 }); }, api.dur(300 + i * 350)); });
      vibrate([70, 40, 110, 40, 170, 40, 240]);
    }

    /* ---------- the main painter ---------- */
    /* ---- Dangerous snake species (visual traits + weird behaviours) ---- */
    var SPECIES = ["viper", "cobra", "wraith", "inferno", "volt"], spcT = {};
    function speciesOf(si) { return (C.P.wildSnakes === false) ? null : SPECIES[((si % SPECIES.length) + SPECIES.length) % SPECIES.length]; }
    function spcFxOk() { return !REDUCE_SL && !ecoNow() && !lowFx; }
    function spcTick(key, now, ms) { if (now - (spcT[key] || 0) > ms) { spcT[key] = now; return true; } return false; }
    function drawSpecies(c, g, now, k) {
      var spcIdx = g.meta ? g.meta.spcIdx : g.si;
      var spc = speciesOf(spcIdx); if (!spc) return;
      var pts = g.pts, N = pts.length - 1, cw = g.cw, col = snCol(g.si, g.meta), i, thr = snThreat(k) || !!g.slithering, calm = REDUCE_SL, fxok = spcFxOk();
      var lite = shade(col, 0.34), dark = shade(col, -0.5), gl;
      if (spc === "viper") {
        c.save(); c.fillStyle = "#7f1d1d"; c.strokeStyle = "#fecaca"; c.lineWidth = cw * 0.012; c.lineJoin = "round";
        c.beginPath();
        for (i = 4; i < N - 2; i += 2) {
          var dxs = pts[i + 1][0] - pts[i - 1][0], dys = pts[i + 1][1] - pts[i - 1][1], sln = Math.hypot(dxs, dys) || 1;
          var uxv = dxs / sln, uyv = dys / sln, nxv = uyv, nyv = -uxv, tt2 = i / N, hgt = cw * (0.13 + 0.12 * (1 - tt2)), wd2 = cw * 0.042;
          c.moveTo(pts[i][0] - uxv * wd2, pts[i][1] - uyv * wd2);
          c.lineTo(pts[i][0] + nxv * hgt, pts[i][1] + nyv * hgt);
          c.lineTo(pts[i][0] + uxv * wd2, pts[i][1] + uyv * wd2);
          c.closePath();
        }
        c.fill(); c.stroke(); c.restore();
        if (!calm) {
          var pu = 0.5 + 0.5 * Math.sin(now * 0.008);
          stampGlow(c, pts[0][0], pts[0][1], cw * (0.64 + 0.12 * pu), "239,68,68", 0.34 + 0.18 * pu);
          if (fxok && st && st.busy && particles.length < 30 && spcTick("v" + spcIdx, now, 850)) spawnBurst(pts[0][0], pts[0][1] + cw * 0.12, ["#84cc16", "#bef264"], 1, { sp: 0.15, spr: 0.35, g: 0.09, sz: 1.8, szr: 0.7, d: 0.06 });
        }
      } else if (spc === "cobra") {
        if (VENOM_HEADS && (!api.hasSlArt || api.hasSlArt().indexOf("H") < 0)) return;
        var hp = pts[2], ang = Math.atan2(pts[0][1] - pts[5][1], pts[0][0] - pts[5][0]), fl = thr ? 1 : (calm ? 0.55 : 0.5 + 0.18 * Math.sin(now * 0.004 + spcIdx));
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
          c.strokeStyle = "rgba(147,197,253," + (0.14 + 0.1 * Math.sin(now * 0.005 + spcIdx)).toFixed(2) + ")"; c.lineWidth = cw * 0.34;
          c.beginPath(); for (i = 0; i <= N; i++) c[i ? "lineTo" : "moveTo"](pts[i][0], pts[i][1]); c.stroke(); c.restore();
          if (fxok && st && st.busy && particles.length < 30 && spcTick("w" + spcIdx, now, 520)) { var wi = 2 + Math.floor(Math.random() * Math.max(1, N - 3)); spawnBurst(pts[wi][0], pts[wi][1], ["#bfdbfe", "#e0e7ff"], 1, { sp: 0.25, spr: 0.5, g: -0.03, sz: 2.2, szr: 1.1, d: 0.04 }); }
        }
      } else if (spc === "inferno") {
        if (!calm) {
          c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; c.lineJoin = "round";
          c.strokeStyle = "rgba(249,115,22," + (0.18 + 0.1 * Math.sin(now * 0.011 + spcIdx)).toFixed(2) + ")"; c.lineWidth = cw * 0.3;
          c.beginPath(); for (i = 0; i <= N; i++) c[i ? "lineTo" : "moveTo"](pts[i][0], pts[i][1]); c.stroke(); c.restore();
          if (fxok && st && st.busy && particles.length < 30 && spcTick("f" + spcIdx, now, 340)) { var fi = 1 + Math.floor(Math.random() * Math.max(1, N - 1)); spawnBurst(pts[fi][0], pts[fi][1], ["#f97316", "#facc15"], 1, { sp: 0.28, spr: 0.6, g: -0.07, sz: 1.8, szr: 1.1, d: 0.06 }); }
        }
      } else if (spc === "volt") {
        if (!calm) {
          c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; c.lineJoin = "round";
          c.strokeStyle = "rgba(56,189,248,0.16)"; c.lineWidth = cw * 0.3;
          c.beginPath(); for (i = 0; i <= N; i++) c[i ? "lineTo" : "moveTo"](pts[i][0], pts[i][1]); c.stroke();
          if (Math.sin(now * 0.021 + spcIdx * 3) > 0.15) {
            var i0 = 2 + Math.floor(((now * 0.012 + spcIdx * 7) % 1) * Math.max(1, N - 7)), i1 = Math.min(N, i0 + 5), jx, jy, seg;
            c.beginPath(); c.moveTo(pts[i0][0], pts[i0][1]);
            for (seg = i0 + 1; seg <= i1; seg++) { jx = (Math.random() - 0.5) * cw * 0.26; jy = (Math.random() - 0.5) * cw * 0.26; c.lineTo(pts[seg][0] + jx, pts[seg][1] + jy); }
            c.lineWidth = cw * 0.1; c.strokeStyle = "rgba(56,189,248,0.45)"; c.stroke();
            c.lineWidth = cw * 0.035; c.strokeStyle = "#e0f2fe"; c.stroke();
          }
          c.restore();
        }
      }
    }
    function snThreat(k) {
      var pl = st && st.players[st.turn];
      if (!pl || st.winner || st.busy) return false;
      return activeTokPositions(pl).some(function (pos) { return k - pos >= 1 && k - pos <= 6; });
    }
    /* ===== VENOM HEADS: menacing species-specific snake heads (arrowhead skull, glowing slit eyes, fangs, venom drip, hoods & horns) ===== */
    var VENOM_HEADS = true;
    function drawVenomHead(c, spc, col, isBoss, hr, hh, open, thr, fl, lx, ly, cw, now) {
      var dark = shade(col, -0.5), lite = shade(col, 0.38), sd, i, lw = Math.max(1.4, cw * 0.042);
      var EYE = { viper: "#facc15", cobra: "#fbbf24", wraith: "#67e8f9", inferno: "#fb923c", volt: "#fef08a" }, eyeC = isBoss ? "#f87171" : (EYE[spc] || "#facc15");
      c.lineJoin = "round"; c.lineCap = "round";
      /* hood: cobras & mega-snakes */
      if (spc === "cobra" || isBoss) {
        var hg = c.createRadialGradient(-hr * 0.5, 0, hr * 0.1, -hr * 0.5, 0, hr * 1.5);
        hg.addColorStop(0, lite); hg.addColorStop(0.65, col); hg.addColorStop(1, dark);
        c.fillStyle = hg; c.strokeStyle = isBoss ? "#fde047" : dark; c.lineWidth = lw;
        c.beginPath(); c.moveTo(hr * 0.1, -hh * 0.8); c.bezierCurveTo(-hr * 0.5, -hh * 2.7, -hr * 1.5, -hh * 2.1, -hr * 1.6, 0);
        c.bezierCurveTo(-hr * 1.5, hh * 2.1, -hr * 0.5, hh * 2.7, hr * 0.1, hh * 0.8); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = isBoss ? "#fde047" : "rgba(255,247,214,.85)"; c.lineWidth = Math.max(1.2, cw * 0.03);
        c.beginPath(); c.arc(-hr * 0.7, -hh * 0.55, hh * 0.58, 0.5, 3.7); c.stroke();
        c.beginPath(); c.arc(-hr * 0.7, hh * 0.55, hh * 0.58, -3.7, -0.5); c.stroke();
      }
      /* horns / spikes */
      if (spc === "inferno" || spc === "volt" || isBoss) {
        c.fillStyle = spc === "volt" ? "#fde047" : (isBoss ? "#fde68a" : "#fed7aa"); c.strokeStyle = dark; c.lineWidth = Math.max(1, lw * 0.6);
        [-1, 1].forEach(function (d) {
          c.beginPath(); c.moveTo(-hr * 0.05, d * hh * 0.7); c.quadraticCurveTo(-hr * 0.55, d * hh * 1.9, -hr * 1.15, d * hh * 1.45);
          c.quadraticCurveTo(-hr * 0.55, d * hh * 1.1, -hr * 0.5, d * hh * 0.5); c.closePath(); c.fill(); c.stroke();
        });
      }
      /* forked tongue */
      if ((fl > 0.05 && open < 0.5) || open > 0.05) {
        var tl = hr * (0.7 + 0.9 * Math.min(1, fl + open));
        c.strokeStyle = "#ef4444"; c.lineWidth = Math.max(1.4, cw * 0.034);
        c.beginPath(); c.moveTo(hr * 0.9, 0); c.lineTo(hr + tl * 0.6, 0); c.lineTo(hr + tl, -tl * 0.3); c.moveTo(hr + tl * 0.6, 0); c.lineTo(hr + tl, tl * 0.3); c.stroke();
      }
      /* arrowhead skull (glow stamp instead of expensive per-head shadowBlur) */
      if (spc === "inferno" || spc === "volt" || spc === "wraith") {
        stampGlow(c, 0, 0, hr * (thr ? 1.8 : 1.4), spc === "inferno" ? "249,115,22" : (spc === "volt" ? "250,204,21" : "103,232,249"), thr ? 0.48 : 0.28);
      }
      var bg = c.createLinearGradient(0, -hh * 1.3, 0, hh * 1.3); bg.addColorStop(0, lite); bg.addColorStop(0.5, col); bg.addColorStop(1, dark);
      c.fillStyle = bg; c.strokeStyle = dark; c.lineWidth = lw;
      c.beginPath(); c.moveTo(hr * 1.1, 0); c.quadraticCurveTo(hr * 0.72, -hh * 0.95, hr * 0.1, -hh * 1.3); c.quadraticCurveTo(-hr * 0.55, -hh * 1.25, -hr * 0.88, -hh * 0.55);
      c.lineTo(-hr * 0.88, hh * 0.55); c.quadraticCurveTo(-hr * 0.55, hh * 1.25, hr * 0.1, hh * 1.3); c.quadraticCurveTo(hr * 0.72, hh * 0.95, hr * 1.1, 0); c.closePath(); c.fill(); c.stroke();
      /* species markings */
      c.lineWidth = Math.max(1.2, cw * 0.034);
      if (spc === "volt") { c.strokeStyle = "#fde047"; c.beginPath(); c.moveTo(-hr * 0.8, 0); c.lineTo(-hr * 0.45, -hh * 0.35); c.lineTo(-hr * 0.2, hh * 0.3); c.lineTo(hr * 0.15, -hh * 0.25); c.lineTo(hr * 0.4, 0); c.stroke(); }
      else if (spc === "inferno") { c.strokeStyle = "#fb923c"; c.beginPath(); c.moveTo(-hr * 0.8, -hh * 0.2); c.lineTo(-hr * 0.35, -hh * 0.5); c.moveTo(-hr * 0.8, hh * 0.2); c.lineTo(-hr * 0.35, hh * 0.5); c.moveTo(-hr * 0.5, 0); c.lineTo(hr * 0.1, 0); c.stroke(); }
      else if (spc === "wraith") { c.strokeStyle = "rgba(224,242,254,.8)"; c.beginPath(); c.moveTo(-hr * 0.2, -hh * 0.2); c.lineTo(hr * 0.15, 0); c.lineTo(-hr * 0.2, hh * 0.2); c.moveTo(-hr * 0.7, -hh * 0.4); c.lineTo(-hr * 0.7, hh * 0.4); c.stroke(); }
      else { c.strokeStyle = alpha(dark, 0.75); c.beginPath(); c.moveTo(-hr * 0.8, 0); c.lineTo(-hr * 0.35, -hh * 0.55); c.lineTo(hr * 0.05, 0); c.lineTo(-hr * 0.35, hh * 0.55); c.closePath(); c.stroke(); }
      c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(hr * 0.1, -hh * 0.55, hr * 0.5, hh * 0.14, 0, 0, TAU); c.fill();
      /* open jaw: blood-red mouth (never black) */
      if (open > 0.06) {
        var mg = c.createRadialGradient(hr * 0.55, 0, 0, hr * 0.55, 0, hr * 0.6); mg.addColorStop(0, "#fca5a5"); mg.addColorStop(0.55, "#dc2626"); mg.addColorStop(1, "#7f1d1d");
        c.fillStyle = mg; c.beginPath(); c.ellipse(hr * 0.55, 0, hr * 0.55, hh * 0.95 * Math.min(1, open * 1.1), 0, 0, TAU); c.fill();
      }
      /* fangs + venom drip */
      var fgl = hh * (0.42 + 0.7 * Math.min(1, open * 1.3));
      [-1, 1].forEach(function (d) {
        c.fillStyle = "#fff"; c.strokeStyle = "#cbd5e1"; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(hr * 0.68, d * hh * 0.26); c.lineTo(hr * 1.0, d * hh * 0.24); c.lineTo(hr * 0.92, d * (hh * 0.26 + fgl)); c.closePath(); c.fill(); c.stroke();
        if (thr || open > 0.2) { c.fillStyle = "#86efac"; c.beginPath(); c.arc(hr * 0.92, d * (hh * 0.26 + fgl + hh * 0.14 + 0.1 * hh * Math.sin(now * 0.01)), Math.max(1, hh * 0.09), 0, TAU); c.fill(); }
      });
      c.fillStyle = dark; [-1, 1].forEach(function (d) { c.beginPath(); c.arc(hr * 0.92, d * hh * 0.12, Math.max(0.8, cw * 0.016), 0, TAU); c.fill(); });
      /* glowing slit eyes with angry brow */
      for (i = -1; i <= 1; i += 2) {
        var ex = hr * 0.22, ey = i * hh * 0.62;
        if (thr) stampGlow(c, ex, ey, hh * 0.85, isBoss ? "248,113,113" : "250,204,21", 0.5);
        c.fillStyle = eyeC; c.beginPath(); c.ellipse(ex, ey, hh * 0.4, hh * 0.25, i * 0.42, 0, TAU); c.fill();
        c.strokeStyle = dark; c.lineWidth = 1; c.beginPath(); c.ellipse(ex, ey, hh * 0.4, hh * 0.25, i * 0.42, 0, TAU); c.stroke();
        c.fillStyle = "#2a0a0a"; c.beginPath(); c.ellipse(ex + lx * hh * 0.08, ey + ly * hh * 0.05, hh * 0.07, hh * 0.22, 0, 0, TAU); c.fill();
        c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(ex - hh * 0.1, ey - i * hh * 0.07, hh * 0.05, 0, TAU); c.fill();
        c.strokeStyle = dark; c.lineWidth = Math.max(1.6, cw * 0.05);
        c.beginPath(); c.moveTo(ex - hh * 0.42, ey + i * hh * 0.4); c.lineTo(ex + hh * 0.46, ey + i * hh * 0.02); c.stroke();
      }
      /* crown of spikes on mega snakes */
      if (isBoss) { c.fillStyle = "#fde047"; c.strokeStyle = "#78350f"; c.lineWidth = 1; for (i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-hr * 0.05 + i * hr * 0.3, -hh * 0.18); c.lineTo(hr * 0.1 + i * hr * 0.3, 0); c.lineTo(-hr * 0.05 + i * hr * 0.3, hh * 0.18); c.closePath(); c.fill(); c.stroke(); } }
      return true;
    }
    function drawHead(c, k, now, customGeo, customBoss) {
      var g = customGeo || geo(k, now), P0 = g.pts[0], P1 = g.pts[4], cw = g.cw, col = snCol(g.si, g.meta);
      var dark = shade(col, -0.5), ang = customGeo && customGeo.ang != null ? customGeo.ang : Math.atan2(P0[1] - P1[1], P0[0] - P1[0]), isBoss = customBoss != null ? customBoss : (k - SNAKES[k] >= bossDropMin()), thr = customGeo ? !!g.slithering : snThreat(k);
      var hr = cw * (isBoss ? 0.34 : 0.29), hh = cw * (isBoss ? 0.24 : 0.2), open = Math.max(g.open || 0, thr && !REDUCE_SL ? 0.12 + 0.08 * Math.sin(now * 0.014) : 0);
      var ca = Math.cos(ang), sa = Math.sin(ang), tg = (customGeo && customGeo.lookAt) ? customGeo.lookAt : headTarget(k), i;
      var lx = (tg.x - P0[0]) * ca + (tg.y - P0[1]) * sa, ly = -(tg.x - P0[0]) * sa + (tg.y - P0[1]) * ca, ll = Math.sqrt(lx * lx + ly * ly) || 1;
      lx /= ll; ly /= ll;
      c.save(); c.translate(P0[0], P0[1]); c.rotate(ang);
      if (thr && !REDUCE_SL && !customGeo) c.translate(Math.sin(now * 0.014 + g.si) * cw * 0.035, 0);
      var spcIdx0 = g.meta ? g.meta.spcIdx : g.si;
      var fl0 = REDUCE_SL ? 0 : Math.pow(Math.max(0, Math.sin(now * (thr ? 0.015 : 0.0065) + spcIdx0 * 2.1)), thr ? 3 : 8);
      if (api.drawSnakeHeadArt && api.drawSnakeHeadArt(c, col, isBoss, hr, hh, open, thr, fl0, ang, now, snAnimOf(g.meta))) {
        c.restore();
        return;
      }
      if (VENOM_HEADS && C.P.wildSnakes !== false) {
        var spcV = speciesOf(spcIdx0) || "viper";
        if (drawVenomHead(c, spcV, col, isBoss, hr, hh, open, thr, fl0, lx, ly, cw, now)) { c.restore(); return; }
      }
      /* Sharp arrowhead predator skull even when Wild Species toggle is off */
      if (isBoss) {
        var hdg = c.createRadialGradient(-hr * 0.55, 0, hr * 0.1, -hr * 0.55, 0, hr * 1.25);
        hdg.addColorStop(0, shade(col, 0.25)); hdg.addColorStop(0.7, col); hdg.addColorStop(1, dark);
        c.fillStyle = hdg; c.strokeStyle = "#fde047"; c.lineWidth = Math.max(1.4, cw * 0.042);
        c.beginPath(); c.ellipse(-hr * 0.52, 0, hr * 0.76, hh * 1.75, 0, 0, TAU); c.fill(); c.stroke();
      }
      if ((fl0 > 0.05 && open < 0.45) || open > 0.05) {
        var tl = hr * (0.85 + 0.9 * Math.min(1, fl0 + open));
        c.strokeStyle = "#ef4444"; c.lineWidth = Math.max(1.4, cw * 0.035); c.lineCap = "round"; c.lineJoin = "round";
        c.beginPath(); c.moveTo(hr * 0.85, 0); c.lineTo(hr + tl * 0.6, 0); c.lineTo(hr + tl, -tl * 0.3); c.moveTo(hr + tl * 0.6, 0); c.lineTo(hr + tl, tl * 0.3); c.stroke();
      }
      var hg = c.createLinearGradient(0, -hh * 1.2, 0, hh * 1.2); hg.addColorStop(0, shade(col, 0.36)); hg.addColorStop(0.55, col); hg.addColorStop(1, dark);
      c.fillStyle = hg; c.strokeStyle = dark; c.lineWidth = Math.max(1.5, cw * 0.046);
      c.beginPath(); c.moveTo(hr * 1.08, 0); c.quadraticCurveTo(hr * 0.68, -hh * 0.92, hr * 0.06, -hh * 1.22);
      c.quadraticCurveTo(-hr * 0.55, -hh * 1.18, -hr * 0.86, -hh * 0.52); c.lineTo(-hr * 0.86, hh * 0.52);
      c.quadraticCurveTo(-hr * 0.55, hh * 1.18, hr * 0.06, hh * 1.22); c.quadraticCurveTo(hr * 0.68, hh * 0.92, hr * 1.08, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.ellipse(hr * 0.08, -hh * 0.5, hr * 0.48, hh * 0.14, 0, 0, TAU); c.fill();
      if (isBoss) {
        c.fillStyle = "#fde68a"; c.strokeStyle = "#78350f"; c.lineWidth = 1;
        [-1, 1].forEach(function (sd) {
          c.beginPath(); c.moveTo(-hr * 0.25, sd * hh * 0.58); c.lineTo(-hr * 0.9, sd * hh * 1.25); c.lineTo(-hr * 0.05, sd * hh * 0.86); c.closePath(); c.fill(); c.stroke();
        });
      }
      if (open > 0.06) {
        c.fillStyle = "#7f1d1d"; c.beginPath(); c.ellipse(hr * 0.48, 0, hr * 0.54, hh * 0.9 * Math.min(1, open), 0, 0, TAU); c.fill();
      }
      var fgl0 = hh * (0.36 + 0.62 * Math.min(1, open * 1.2));
      [-1, 1].forEach(function (d) {
        c.fillStyle = "#fff"; c.strokeStyle = "#cbd5e1"; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(hr * 0.64, d * hh * 0.24); c.lineTo(hr * 0.96, d * hh * 0.22); c.lineTo(hr * 0.88, d * (hh * 0.24 + fgl0)); c.closePath(); c.fill(); c.stroke();
      });
      for (i = -1; i <= 1; i += 2) {
        var ex = hr * 0.16, ey = i * hh * 0.58;
        c.fillStyle = (thr || isBoss) ? "#facc15" : "#fef08a"; c.beginPath(); c.ellipse(ex, ey, hh * 0.38, hh * 0.24, i * 0.38, 0, TAU); c.fill();
        c.strokeStyle = dark; c.lineWidth = 1; c.stroke();
        c.fillStyle = "#1c0808"; c.beginPath(); c.ellipse(ex + lx * hh * 0.08, ey + ly * hh * 0.05, hh * 0.07, hh * 0.2, 0, 0, TAU); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.arc(ex - hh * 0.08, ey - i * hh * 0.06, hh * 0.05, 0, TAU); c.fill();
        c.strokeStyle = dark; c.lineWidth = Math.max(1.5, cw * 0.045);
        c.beginPath(); c.moveTo(ex - hh * 0.36, ey + i * hh * 0.36); c.lineTo(ex + hh * 0.4, ey + i * hh * 0.02); c.stroke();
      }
      c.restore();
    }
    function headTarget(k) {
      if (biteFx && biteFx.k === k && biteFx.pos) return biteFx.pos;
      var pl = st && st.players[st.turn];
      if (pl) {
        if (pl.anim) return pl.anim;
        var poss = activeTokPositions(pl);
        if (poss.length > 1) {
          var hc = cellCenter(k, size), bestP = cellCenter(poss[0], size), bestD = Math.hypot(bestP.x - hc.x, bestP.y - hc.y);
          for (var ti = 1; ti < poss.length; ti++) {
            var tp = cellCenter(poss[ti], size), dd = Math.hypot(tp.x - hc.x, tp.y - hc.y);
            if (dd < bestD) { bestD = dd; bestP = tp; }
          }
          return bestP;
        }
        return cellCenter(poss[0] || pl.pos, size);
      }
      return { x: size / 2, y: size / 2 };
    }
    /* ===== MONSTER BODY (Layered 3D): under-body spines/barbed tail/Boss aura + over-body armored scales & threat-reactive glowing veins ===== */
    function drawMonsterUnder(c, g, col, now, bw, isBoss) {
      var pts = g.pts, cw = g.cw, N = pts.length - 1, dark = shade(col, -0.58), i, d, tt, th, sx, sy, dx0, dy0, ln, ux, uy, nx, ny;
      var cIdx = g.meta ? g.meta.colIdx : g.si;
      var BONE = isBoss ? "#fde68a" : ["#f5ead0", "#fde68a", "#bae6fd", "#fdba74", "#fef08a"][((cIdx % 5) + 5) % 5];
      c.save(); c.lineCap = "round"; c.lineJoin = "round";
      /* MEGA Boss subtle pulsing dragon aura beneath the body */
      if (isBoss && !REDUCE_SL && !lowFx && !ecoNow()) {
        var bPulse = 0.16 + 0.1 * Math.sin(now * 0.006);
        c.save(); c.globalCompositeOperation = "lighter";
        c.strokeStyle = "rgba(251,146,60," + bPulse.toFixed(3) + ")";
        c.lineWidth = cw * 0.38;
        c.beginPath(); for (i = 0; i <= N; i++) c[i ? "lineTo" : "moveTo"](pts[i][0], pts[i][1]); c.stroke();
        c.restore();
      }
      /* Lateral bone spines emerging cleanly from behind the dark body outline + barbed tail blade */
      c.fillStyle = BONE;
      c.strokeStyle = isBoss ? "#b45309" : dark;
      c.lineWidth = Math.max(0.9, cw * (isBoss ? 0.022 : 0.017));
      c.beginPath();
      var stepS = isBoss ? 2 : 3;
      for (i = 3; i < N - 1; i += stepS) {
        tt = i / N; th = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)) * bw;
        var sl = th * ((isBoss ? 1.05 : 0.82) - 0.42 * tt);
        dx0 = pts[i + 1][0] - pts[i - 1][0]; dy0 = pts[i + 1][1] - pts[i - 1][1]; ln = Math.hypot(dx0, dy0) || 1;
        ux = dx0 / ln; uy = dy0 / ln; nx = -uy; ny = ux; sx = pts[i][0]; sy = pts[i][1];
        for (d = -1; d <= 1; d += 2) {
          c.moveTo(sx - ux * th * 0.14 + nx * d * th * 0.28, sy - uy * th * 0.14 + ny * d * th * 0.28);
          c.lineTo(sx + ux * sl * 0.55 + nx * d * (th * 0.44 + sl), sy + uy * sl * 0.55 + ny * d * (th * 0.44 + sl));
          c.lineTo(sx + ux * th * 0.34 + nx * d * th * 0.28, sy + uy * th * 0.34 + ny * d * th * 0.28);
          c.closePath();
        }
      }
      var tdX = pts[N][0] - pts[N - 2][0], tdY = pts[N][1] - pts[N - 2][1], tLn = Math.hypot(tdX, tdY) || 1, bl = cw * (isBoss ? 0.50 : 0.38);
      ux = tdX / tLn; uy = tdY / tLn; nx = -uy; ny = ux; sx = pts[N][0]; sy = pts[N][1];
      c.moveTo(sx + ux * bl, sy + uy * bl);
      c.lineTo(sx - ux * bl * 0.14 - nx * bl * (isBoss ? 0.36 : 0.28), sy - uy * bl * 0.14 - ny * bl * (isBoss ? 0.36 : 0.28));
      c.lineTo(sx + ux * bl * 0.12, sy + uy * bl * 0.12);
      c.lineTo(sx - ux * bl * 0.14 + nx * bl * (isBoss ? 0.36 : 0.28), sy - uy * bl * 0.14 + ny * bl * (isBoss ? 0.36 : 0.28));
      c.closePath();
      c.fill(); c.stroke();
      c.restore();
    }
    function drawMonsterOver(c, g, col, now, bw, isBoss, thr) {
      var pts = g.pts, cw = g.cw, N = pts.length - 1, dark = shade(col, -0.55), i, tt, th, sx, sy, dx0, dy0, ln, ux, uy, nx, ny;
      var spcIdx = g.meta ? g.meta.spcIdx : g.si, spc = speciesOf(spcIdx);
      c.save(); c.lineCap = "round"; c.lineJoin = "round";
      /* Pass 1: batched flank rib seams */
      c.strokeStyle = "rgba(15,10,30,.34)"; c.lineWidth = Math.max(1, cw * 0.018);
      c.beginPath();
      for (i = 4; i < N - 1; i += 2) {
        tt = i / N; th = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)) * bw * 0.42;
        dx0 = pts[i + 1][0] - pts[i - 1][0]; dy0 = pts[i + 1][1] - pts[i - 1][1]; ln = Math.hypot(dx0, dy0) || 1;
        nx = -dy0 / ln * th; ny = dx0 / ln * th; sx = pts[i][0]; sy = pts[i][1];
        c.moveTo(sx - nx, sy - ny); c.lineTo(sx + nx, sy + ny);
      }
      c.stroke();
      /* Pass 2: armored dorsal chevron plates (gold-rimmed on MEGA Boss) */
      c.fillStyle = isBoss ? "#451a03" : dark;
      c.strokeStyle = isBoss ? "#fde047" : "rgba(255,255,255,.32)";
      c.lineWidth = Math.max(0.7, cw * (isBoss ? 0.018 : 0.012));
      c.beginPath();
      for (i = 3; i < N - 1; i += 2) {
        tt = i / N; th = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)) * bw;
        dx0 = pts[i + 1][0] - pts[i - 1][0]; dy0 = pts[i + 1][1] - pts[i - 1][1]; ln = Math.hypot(dx0, dy0) || 1;
        ux = dx0 / ln; uy = dy0 / ln; nx = -uy; ny = ux; sx = pts[i][0]; sy = pts[i][1];
        c.moveTo(sx - ux * th * 0.28, sy - uy * th * 0.28);
        c.lineTo(sx + ux * th * 0.22 - nx * th * 0.19, sy + uy * th * 0.22 - ny * th * 0.19);
        c.lineTo(sx + ux * th * 0.06, sy + uy * th * 0.06);
        c.lineTo(sx + ux * th * 0.22 + nx * th * 0.19, sy + uy * th * 0.22 + ny * th * 0.19);
        c.closePath();
      }
      c.fill(); c.stroke();
      /* Pass 3: threat-reactive energy veins pulsing from tail -> head when player is in strike range (or ambiently on MEGA Boss) */
      if ((thr || isBoss) && !REDUCE_SL) {
        var vCol = spc === "viper" ? "190,242,100" : (spc === "volt" ? "103,232,249" : (spc === "inferno" ? "251,146,60" : (spc === "wraith" ? "147,197,253" : (isBoss ? "253,224,71" : "248,113,113"))));
        var wavePos = 1 - ((now * (thr ? 0.0011 : 0.00055) + spcIdx * 0.37) % 1);
        c.save(); c.globalCompositeOperation = "lighter";
        for (i = 2; i < N - 1; i++) {
          tt = i / N;
          var distW = Math.abs(tt - wavePos);
          if (distW > 0.26) continue;
          var wInt = Math.pow(1 - distW / 0.26, 1.6) * (thr ? 0.85 : 0.45);
          th = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)) * bw;
          c.strokeStyle = "rgba(" + vCol + "," + wInt.toFixed(3) + ")";
          c.lineWidth = Math.max(1.2, th * 0.24);
          c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke();
        }
        c.restore();
      }
      c.restore();
    }
    /* Batched tapered snake body renderer (~70% fewer Canvas stroke() calls while keeping smooth taper & stripe bands) */
    function drawSnakeBodyBands(c, pts, N, cw, bw, dark, mid, col, lite, glowCol, glowBlur) {
      var step = Math.max(2, Math.ceil(N / 6)), i0, i1, j, tt, wd;
      /* 1. Tapered dark outline (5-6 batched polylines) */
      c.strokeStyle = dark;
      if (glowBlur > 0) { c.shadowColor = glowCol; c.shadowBlur = glowBlur; }
      for (i0 = N; i0 > 0; i0 = i1) {
        i1 = Math.max(0, i0 - step);
        tt = ((i0 + i1) * 0.5) / N; wd = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)) * bw;
        c.lineWidth = wd + cw * 0.055;
        c.beginPath(); c.moveTo(pts[i0][0], pts[i0][1]);
        for (j = i0 - 1; j >= i1; j--) c.lineTo(pts[j][0], pts[j][1]);
        c.stroke();
      }
      if (glowBlur > 0) c.shadowBlur = 0;
      /* 2. Tapered alternating 3-segment color bands (~8-9 batched polylines) */
      for (i0 = N; i0 > 0; i0 = i1) {
        var grp = Math.floor(i0 / 3);
        i1 = Math.max(0, grp * 3 - 1);
        if (i1 >= i0) i1 = Math.max(0, i0 - 3);
        tt = ((i0 + i1) * 0.5) / N; wd = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)) * bw;
        c.strokeStyle = (grp % 2) ? mid : col;
        c.lineWidth = wd;
        c.beginPath(); c.moveTo(pts[i0][0], pts[i0][1]);
        for (j = i0 - 1; j >= i1; j--) c.lineTo(pts[j][0], pts[j][1]);
        c.stroke();
      }
      /* 3. Tapered specular dorsal highlight (5-6 batched polylines) */
      c.strokeStyle = lite;
      for (i0 = N; i0 > 0; i0 = i1) {
        i1 = Math.max(0, i0 - step);
        tt = ((i0 + i1) * 0.5) / N; wd = cw * (0.045 + 0.16 * Math.pow(1 - tt, 0.7)) * bw;
        var hy = wd * 0.2;
        c.lineWidth = wd * 0.28;
        c.beginPath(); c.moveTo(pts[i0][0], pts[i0][1] - hy);
        for (j = i0 - 1; j >= i1; j--) c.lineTo(pts[j][0], pts[j][1] - hy);
        c.stroke();
      }
    }
    function drawSnake(c, k, now, skipHead) {
      var g = geo(k, now), pts = g.pts, cw = g.cw, N = pts.length - 1, col = snCol(g.si, g.meta), i, tt;
      var dark = shade(col, -0.5), mid = shade(col, -0.14), lite = shade(col, 0.34), thr = snThreat(k), isBoss = (k - SNAKES[k]) >= bossDropMin(), bw = monsterBw(isBoss);
      var spcIdx = g.meta ? g.meta.spcIdx : g.si;
      c.save(); c.lineCap = "round"; c.lineJoin = "round";
      if (speciesOf(spcIdx) === "wraith" && !REDUCE_SL) c.globalAlpha = (Math.sin(now * 0.0007 + spcIdx * 2) > 0.965) ? 0.28 : 0.74 + 0.2 * Math.sin(now * 0.004 + spcIdx);
      c.strokeStyle = isBoss ? "rgba(0,0,0,.36)" : "rgba(0,0,0,.28)"; c.lineWidth = cw * 0.18 * bw;
      c.beginPath(); for (i = 0; i <= N; i++) c[i ? "lineTo" : "moveTo"](pts[i][0] + cw * 0.06 * bw, pts[i][1] + cw * 0.095 * bw); c.stroke();
      if (bw > 1) drawMonsterUnder(c, g, col, now, bw, isBoss);
      drawSnakeBodyBands(c, pts, N, cw, bw, dark, mid, col, lite, "", 0);
      if (bw <= 1) {
        /* diamond dorsal scale lozenges (classic mode only; monster mode renders armored chevron plates) */
        c.fillStyle = alpha(dark, 0.62);
        c.beginPath();
        for (i = 3; i < N - 2; i += 2) {
          tt = i / N; var sr = cw * (0.024 + 0.042 * (1 - tt));
          var sdx = pts[i + 1][0] - pts[i - 1][0], sdy = pts[i + 1][1] - pts[i - 1][1], sln0 = Math.hypot(sdx, sdy) || 1;
          var sux = sdx / sln0 * sr * 1.25, suy = sdy / sln0 * sr * 1.25, snx = -sdy / sln0 * sr * 0.68, sny = sdx / sln0 * sr * 0.68;
          var spx = pts[i][0], spy = pts[i][1];
          c.moveTo(spx + sux, spy + suy); c.lineTo(spx - snx, spy - sny); c.lineTo(spx - sux, spy - suy); c.lineTo(spx + snx, spy + sny); c.closePath();
        }
        c.fill();
      } else {
        drawMonsterOver(c, g, col, now, bw, isBoss, thr);
      }
      drawSpecies(c, g, now, k);
      if (swallowFx && swallowFx.k === k) {
        var bp = pointAt(g, swallowFx.u), br = cw * (0.27 + 0.03 * Math.sin(now * 0.02)) * (isBoss ? 1.14 : 1);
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
      var meta = pair.meta || { id: pair.ok, colIdx: pair.si, spcIdx: pair.si };
      var isBoss = !!pair.isBoss, dir = (meta.colIdx % 2) ? -1 : 1, MON = C.P.monsterSnakes !== false, bw = monsterBw(isBoss);
      /* Phase 1 (0..0.16): coil back & bare fangs; Phase 2 (0.16..1): head leads along sinuous S-path, tail follows */
      var coilU = Math.min(1, u / 0.16);
      var moveU = u <= 0.16 ? 0 : Math.min(1, (u - 0.16) / 0.84);
      var headE = easeIO(moveU);
      var tailE = easeIO(Math.max(0, Math.min(1, (moveU - 0.13) / 0.87)));
      var oDx = of0.x - ot0.x, oDy = of0.y - ot0.y, oLen = Math.hypot(oDx, oDy) || 1;
      var recoil = !REDUCE_SL ? -Math.sin(coilU * Math.PI) * cw * 0.26 : 0;
      var hdx = nf0.x - of0.x, hdy = nf0.y - of0.y, hlen = Math.hypot(hdx, hdy) || 1, hnx = -hdy / hlen, hny = hdx / hlen;
      var headWeave = !REDUCE_SL ? (Math.sin(headE * Math.PI * 2) * 0.34 + Math.sin(headE * Math.PI) * 0.56) * cw * 0.68 * dir : 0;
      var fx = of0.x + hdx * headE + hnx * headWeave + (oDx / oLen) * recoil;
      var fy = of0.y + hdy * headE + hny * headWeave + (oDy / oLen) * recoil;
      var tdx = nt0.x - ot0.x, tdy = nt0.y - ot0.y, tlen = Math.hypot(tdx, tdy) || 1, tnx = -tdy / tlen, tny = tdx / tlen;
      var tailWeave = !REDUCE_SL ? Math.sin(tailE * Math.PI) * cw * 0.42 * dir : 0;
      var tx = ot0.x + tdx * tailE + tnx * tailWeave;
      var ty = ot0.y + tdy * tailE + tny * tailWeave;
      var dx = tx - fx, dy = ty - fy, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      var nLen = Math.hypot(nt0.x - nf0.x, nt0.y - nf0.y) || 1;
      var halfOld = monsterHalf(oLen, cw, MON, isBoss);
      var halfNew = monsterHalf(nLen, cw, MON, isBoss);
      var half = halfOld + (halfNew - halfOld) * headE;
      var ampOld = monsterAmp(oLen, cw, MON, isBoss) * dir;
      var ampNew = monsterAmp(nLen, cw, MON, isBoss) * dir;
      var amp = ampOld + (ampNew - ampOld) * headE;
      var N = (lowFx || ecoNow()) ? 18 : 26, pts = [], i, tt, env, w, shSl = boardH(size), mPadS = cw * 0.48, mLoS = cw * 0.28;
      /* Continuous wave phase: exact match with snakeGeo at u=0 and u=1 while waves propagate strictly forward head-to-tail */
      var phBase = REDUCE_SL ? 0 : Math.sin(snAnimOf(meta).phase) * 0.9;
      var phTravel = REDUCE_SL ? 0 : TAU * 2 * headE;
      for (i = 0; i <= N; i++) {
        tt = i / N; env = Math.pow(Math.sin(tt * Math.PI), 0.58);
        w = Math.sin(tt * Math.PI * half + phBase - phTravel) * amp * env;
        if (MON) w += Math.sin(tt * Math.PI * half * 1.65 + phBase * 1.35 - phTravel * 1.5 + meta.colIdx) * amp * (isBoss ? 0.16 : 0.12) * env;
        var px = fx + dx * tt + nx * w, py = fy + dy * tt + ny * w;
        if (MON) { px = softClamp(px, mLoS, size - mLoS, mPadS); py = softClamp(py, mLoS, shSl - mLoS, mPadS); }
        pts.push([px, py]);
      }
      var col = snCol(pair.si, meta), dark = shade(col, -0.5), mid = shade(col, -0.14), lite = shade(col, 0.34);
      var jawOpen = u < 0.16 ? easeIO(coilU) * 0.65 : (0.65 * Math.cos(moveU * Math.PI * 0.5) + Math.sin(moveU * Math.PI) * 0.2);
      var gSl = { pts: pts, cw: cw, open: jawOpen, si: pair.si, meta: meta, slithering: u > 0.02 && u < 0.96, lookAt: nf0 };
      c.save(); c.lineCap = "round"; c.lineJoin = "round";
      c.strokeStyle = isBoss ? "rgba(0,0,0,.38)" : "rgba(0,0,0,.30)"; c.lineWidth = cw * 0.19 * bw;
      c.beginPath(); for (i = 0; i <= N; i++) c[i ? "lineTo" : "moveTo"](pts[i][0] + cw * 0.065 * bw, pts[i][1] + cw * 0.11 * bw); c.stroke();
      if (bw > 1) drawMonsterUnder(c, gSl, col, now, bw, isBoss);
      drawSnakeBodyBands(c, pts, N, cw, bw, dark, mid, col, lite, alpha(col, 0.65), (!lowFx && !ecoNow()) ? cw * 0.26 : 0);
      if (bw <= 1) {
        c.fillStyle = alpha(dark, 0.62);
        c.beginPath();
        for (i = 3; i < N - 2; i += 2) {
          tt = i / N; var sr = cw * (0.024 + 0.042 * (1 - tt));
          var sdx = pts[i + 1][0] - pts[i - 1][0], sdy = pts[i + 1][1] - pts[i - 1][1], sln0 = Math.hypot(sdx, sdy) || 1;
          var sux = sdx / sln0 * sr * 1.25, suy = sdy / sln0 * sr * 1.25, snx = -sdy / sln0 * sr * 0.68, sny = sdx / sln0 * sr * 0.68;
          var spx = pts[i][0], spy = pts[i][1];
          c.moveTo(spx + sux, spy + suy); c.lineTo(spx - snx, spy - sny); c.lineTo(spx - sux, spy - suy); c.lineTo(spx + snx, spy + sny); c.closePath();
        }
        c.fill();
      } else {
        drawMonsterOver(c, gSl, col, now, bw, isBoss, gSl.slithering);
      }
      drawSpecies(c, gSl, now, pair.nk);
      c.restore();
      drawHead(c, pair.nk, now, gSl, isBoss);
    }
    function putToken(c, x, y, r, col, lift, an, pc) {
      var xf = (an && (an.sq || an.rot || an.a != null)) ? { rot: an.rot || 0, sq: an.sq || 0, a: an.a != null ? an.a : 1 } : null;
      api.drawToken(c, x, y, r, col, pc || null, null, lift, xf);
    }

    function drawFrame(now) {
      if (!ctx || !size) return;
      now = (typeof now === "number") ? now : performance.now();
      slPauseTick(now);
      var tStart = performance.now();
      buildCache();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      var shX = 0, shY = 0;
      if (cam.shUntil && now < cam.shUntil && !REDUCE_SL && cinematicFxOn() && !ecoNow() && C.P.boardShake !== false) {
        var shU = (cam.shUntil - now) / 170;
        shX = Math.sin(now * 0.085) * 3 * shU;
        shY = Math.cos(now * 0.11) * 1.5 * shU;
      }
      ctx.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, (cam.tx + shX) * dpr, (cam.ty + shY) * dpr);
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
      /* WOW goal tile: royal halo + counter-rotating light rays + orbiting sparkles (boosted once someone wins) */
      if (!lowFx || st.winner) {
        var wMul = st.winner ? 1.9 : 1, wHalo = ctx.createRadialGradient(wp.x, wp.y, cw * 0.08, wp.x, wp.y, cw * (1.25 + 0.2 * pulse) * (st.winner ? 1.35 : 1));
        wHalo.addColorStop(0, "rgba(255,247,174," + Math.min(0.75, (0.34 + 0.14 * pulse) * wMul).toFixed(3) + ")");
        wHalo.addColorStop(0.55, "rgba(251,191,36," + Math.min(0.5, 0.16 * wMul).toFixed(3) + ")");
        wHalo.addColorStop(1, "rgba(251,191,36,0)");
        ctx.save(); ctx.fillStyle = wHalo; ctx.beginPath(); ctx.arc(wp.x, wp.y, cw * 2, 0, TAU); ctx.fill(); ctx.restore();
        if (!REDUCE_SL && !ecoNow()) {
          ctx.save(); ctx.translate(wp.x, wp.y); ctx.rotate(-now / 3400);
          ctx.fillStyle = "rgba(255,255,255," + (0.10 + 0.08 * pulse).toFixed(3) + ")";
          for (i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cw * 0.07, -cw * 1.15); ctx.lineTo(-cw * 0.07, -cw * 1.15); ctx.closePath(); ctx.fill(); }
          ctx.restore();
          for (i = 0; i < 4; i++) {
            var oa2 = now / 900 + i * TAU / 4, orr = cw * (0.62 + 0.06 * Math.sin(now / 500 + i)), tw2 = 0.5 + 0.5 * Math.sin(now / 220 + i * 1.7);
            ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * tw2; ctx.fillStyle = i % 2 ? "#ffffff" : "#fde047";
            drawStar4(ctx, wp.x + Math.cos(oa2) * orr, wp.y + Math.sin(oa2) * orr * 0.9, cw * (0.07 + 0.07 * tw2), now / 600 + i); ctx.restore();
          }
        }
      }
      ctx.save(); ctx.translate(wp.x, wp.y - cw * 0.06); ctx.rotate(now / 2600);
      ctx.fillStyle = "rgba(253,224,71," + (0.16 + 0.16 * pulse).toFixed(3) + ")";
      for (i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cw * 0.1, -cw * (0.55 + 0.12 * pulse)); ctx.lineTo(-cw * 0.1, -cw * (0.55 + 0.12 * pulse)); ctx.closePath(); ctx.fill(); }
      ctx.restore();

      /* Exact-Roll Finish Indicator now lives cleanly inside each player's footer tray below their dice card */

      /* Expire Tap-to-Inspect before snake dimming/cache check (beam draws above snakes right before tokens) */
      var inspU = -1;
      if (inspectFx) {
        inspU = (now - inspectFx.t0) / inspectFx.dur;
        if (inspU >= 1) { inspectFx = null; inspU = -1; }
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

      /* danger aura: fast pre-rendered glow stamps (zero per-frame gradient allocations) */
      if (curDiff !== "easy" && !lowFx && !ecoNow()) {
        var hardM = curDiff === "hard", ai, hk, hc, haz;
        for (ai = 0; ai < snakeKeys.length; ai++) {
          hk = snakeKeys[ai]; hc = cellCenter(hk, size);
          haz = (hardM ? 0.22 : 0.12) + (REDUCE_SL ? 0 : (hardM ? 0.1 : 0.05) * Math.sin(now / 380 + ai * 1.3));
          stampGlow(ctx, hc.x, hc.y, cw * 0.9, "239,68,68", haz);
          if (hardM && !REDUCE_SL && st.busy && particles.length < 40 && Math.random() < 0.015) spawnBurst(hc.x, hc.y, ["#fb923c", "#fde047", "#ef4444"], 1, { sp: 0.1, spr: 0.35, g: -0.012, up: 0.5, sz: 1.1, szr: 1.0, d: 0.028 });
        }
      }

      /* Snake Danger Heatmap / Preview when ±1 Nudge is armed or choosing */
      if (!st.winner && (st.pendingNudge || (st.nudgeArmed && st.players[st.turn] && !st.players[st.turn].bot))) {
        var nPl = st.pendingNudge ? st.players[st.pendingNudge.actor] : st.players[st.turn];
        var hmPulse = REDUCE_SL ? 0.65 : (0.5 + 0.5 * Math.sin(now / 180));
        var isFogHid = function (sq0) { return !!(st.fog && Math.floor((sq0 - 1) / 10) > Math.floor(fogRow + 0.45)); };
        var drawHmTile = function (sq0, fillC, strokeC, badgeTxt) {
          if (sq0 < 1 || sq0 > curMax || isFogHid(sq0)) return;
          var hpC = cellCenter(sq0, size);
          ctx.save();
          ctx.fillStyle = fillC;
          rrp(ctx, hpC.x - cw * 0.45, hpC.y - cw * 0.45, cw * 0.9, cw * 0.9, cw * 0.17);
          ctx.fill();
          ctx.strokeStyle = strokeC; ctx.lineWidth = Math.max(1.8, cw * 0.068);
          ctx.stroke();
          if (badgeTxt) {
            ctx.font = Math.max(8, Math.round(cw * 0.34)) + "px sans-serif";
            ctx.textAlign = "right"; ctx.textBaseline = "bottom";
            ctx.fillText(badgeTxt, hpC.x + cw * 0.4, hpC.y + cw * 0.4);
          }
          ctx.restore();
        };
        if (nPl) {
          var aPosList = activeTokPositions(nPl);
          if (st.pendingNudge) {
            var rvN = st.pendingNudge.val, candsN = [];
            if (rvN > 1) candsN.push(rvN - 1);
            candsN.push(rvN);
            if (rvN < 6) candsN.push(rvN + 1);
            for (var apI = 0; apI < aPosList.length; apI++) {
              var baseP = aPosList[apI];
              for (var ciN = 0; ciN < candsN.length; ciN++) {
                var destN = slLandingTile(baseP, slEffectiveRoll(nPl, candsN[ciN]));
                if (SNAKES[destN]) {
                  drawHmTile(destN, "rgba(239,68,68," + (0.36 + 0.22 * hmPulse).toFixed(2) + ")", "#f87171", "⚠️");
                } else if (LADDERS[destN] || destN === curMax) {
                  drawHmTile(destN, "rgba(34,197,94," + (0.32 + 0.2 * hmPulse).toFixed(2) + ")", "#4ade80", destN === curMax ? "🏆" : "🪜");
                } else {
                  drawHmTile(destN, "rgba(192,132,252," + (0.2 + 0.12 * hmPulse).toFixed(2) + ")", "#d8b4fe", "");
                }
              }
            }
          } else {
            for (var apI2 = 0; apI2 < aPosList.length; apI2++) {
              var baseP2 = aPosList[apI2];
              for (var nd = 1; nd <= 6; nd++) {
                var sqH = slLandingTile(baseP2, slEffectiveRoll(nPl, nd));
                if (sqH === baseP2) continue;
                if (SNAKES[sqH]) {
                  drawHmTile(sqH, "rgba(239,68,68," + (0.32 + 0.18 * hmPulse).toFixed(2) + ")", "#f87171", "🐍");
                  if (sqH > 1 && !SNAKES[sqH - 1] && !LADDERS[sqH - 1]) {
                    drawHmTile(sqH - 1, "rgba(251,146,60," + (0.18 + 0.12 * hmPulse).toFixed(2) + ")", "rgba(251,146,60,.82)", "");
                  }
                } else if (LADDERS[sqH]) {
                  drawHmTile(sqH, "rgba(34,197,94," + (0.24 + 0.14 * hmPulse).toFixed(2) + ")", "#4ade80", "🪜");
                }
              }
            }
          }
        }
      }

      /* Golden Ladder Rush shimmer overlay */
      if (st.goldLadder && LADDERS[st.goldLadder]) {
        var glF = cellCenter(st.goldLadder, size), glT = cellCenter(LADDERS[st.goldLadder], size);
        var glDx = glT.x - glF.x, glDy = glT.y - glF.y, glLen = Math.hypot(glDx, glDy) || 1;
        var glNx = -glDy / glLen * cw * 0.2, glNy = glDx / glLen * cw * 0.2;
        var glP = REDUCE_SL ? 0.65 : (0.5 + 0.5 * Math.sin(now / 220));
        ctx.save(); ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(253,224,71," + (0.62 + 0.34 * glP).toFixed(2) + ")";
        ctx.lineWidth = Math.max(3.2, cw * 0.115);
        if (!ecoNow() && !lowFx) { ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = cw * 0.55; }
        ctx.beginPath(); ctx.moveTo(glF.x + glNx, glF.y + glNy); ctx.lineTo(glT.x + glNx, glT.y + glNy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(glF.x - glNx, glF.y - glNy); ctx.lineTo(glT.x - glNx, glT.y - glNy); ctx.stroke();
        ctx.fillStyle = "#fffbeb";
        var glSpU = (now / 1100) % 1;
        drawStar4(ctx, glF.x + glDx * glSpU, glF.y + glDy * glSpU, cw * 0.22, now / 300);
        ctx.font = Math.max(8, Math.round(cw * 0.34)) + "px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("✨", glF.x, glF.y - cw * 0.36);
        ctx.restore();
      }
      /* Sudden-Death Shrink: tile-aligned pulsing crimson-gold border + compact FINAL ZONE badge */
      if (st.shrunk && !st.winner) {
        var shP = REDUCE_SL ? 0.6 : (0.5 + 0.5 * Math.sin(now / 240));
        var cL = cellCenter(curMax, size), cR = cellCenter(curMax - 9, size), cB = cellCenter(curMax - 19, size);
        var zLeft = Math.min(cL.x, cR.x) - cw * 0.48, zRight = Math.max(cL.x, cR.x) + cw * 0.48;
        var zTop = Math.min(cL.y, cB.y) - cw * 0.48, zBot = Math.max(cL.y, cB.y) + cw * 0.48;
        var zW = zRight - zLeft, zH = zBot - zTop;
        ctx.save();
        ctx.fillStyle = "rgba(239,68,68," + (0.055 + 0.045 * shP).toFixed(3) + ")";
        rrp(ctx, zLeft, zTop, zW, zH, cw * 0.18); ctx.fill();
        ctx.strokeStyle = "rgba(251,191,36," + (0.62 + 0.32 * shP).toFixed(2) + ")";
        ctx.lineWidth = Math.max(2, cw * 0.068);
        ctx.setLineDash([cw * 0.24, cw * 0.14]); ctx.lineDashOffset = -now / 48;
        rrp(ctx, zLeft, zTop, zW, zH, cw * 0.18); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      /* Coin Trail (🪙 glowing spinning coins) */
      if (st.coins && st.coins.length) {
        for (i = 0; i < st.coins.length; i++) {
          var cnPt = cellCenter(st.coins[i], size), cnBob = REDUCE_SL ? 0 : Math.sin(now / 280 + i * 1.3) * cw * 0.06;
          var cnSpin = REDUCE_SL ? 1 : Math.max(0.32, Math.abs(Math.cos(now / 420 + i)));
          ctx.save(); ctx.translate(cnPt.x, cnPt.y + cnBob); ctx.scale(cnSpin, 1);
          var cng = ctx.createRadialGradient(-cw * 0.06, -cw * 0.06, cw * 0.02, 0, 0, cw * 0.24);
          cng.addColorStop(0, "#fffbeb"); cng.addColorStop(0.5, "#fde047"); cng.addColorStop(1, "#b45309");
          ctx.fillStyle = cng; ctx.strokeStyle = "#78350f"; ctx.lineWidth = Math.max(1.2, cw * 0.045);
          ctx.beginPath(); ctx.arc(0, 0, cw * 0.22, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#78350f"; ctx.font = "900 " + Math.max(7, Math.round(cw * 0.24)) + "px sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("★", 0, 0.5);
          ctx.restore();
        }
      }
      /* Rival Swap Tiles (⇄ spinning cyan-violet vortex pads) */
      if (st.swaps && st.swaps.length) {
        for (i = 0; i < st.swaps.length; i++) {
          var swPt = cellCenter(st.swaps[i], size);
          ctx.save(); ctx.translate(swPt.x, swPt.y);
          ctx.rotate(REDUCE_SL ? 0 : now / 900);
          ctx.strokeStyle = "rgba(56,189,248,.88)"; ctx.fillStyle = "rgba(99,102,241,.28)"; ctx.lineWidth = Math.max(1.8, cw * 0.065);
          ctx.setLineDash([cw * 0.16, cw * 0.1]);
          ctx.beginPath(); ctx.arc(0, 0, cw * 0.36, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.setLineDash([]); ctx.rotate(REDUCE_SL ? 0 : -now / 900);
          ctx.fillStyle = "#e0f2fe"; ctx.font = "900 " + Math.max(10, Math.round(cw * 0.42)) + "px sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("⇄", 0, 0.5);
          ctx.restore();
        }
      }
      /* Mud Traps (🟤 painted assets/mud_trap.png sprite or vector puddle fallback) */
      if (st.traps && st.traps.length) {
        var trSp = api.getMudTrapSprite ? api.getMudTrapSprite() : null;
        for (i = 0; i < st.traps.length; i++) {
          var trO = st.traps[i], trPt = cellCenter(trO.sq, size);
          ctx.save(); ctx.translate(trPt.x, trPt.y);
          if (trSp) {
            var tsw = cw * 0.86, tsh = tsw * (trSp.height / Math.max(1, trSp.width));
            if (tsh > cw * 0.86) { tsh = cw * 0.86; tsw = tsh * (trSp.width / Math.max(1, trSp.height)); }
            ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
            ctx.drawImage(trSp, -tsw / 2, -tsh / 2 + cw * 0.03, tsw, tsh);
            ctx.fillStyle = "rgba(120,53,15,.92)"; ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(cw * 0.28, -cw * 0.26, Math.max(6, cw * 0.17), 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#fef3c7"; ctx.font = "900 " + Math.max(7.5, Math.round(cw * 0.22)) + "px sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(trO.ttl), cw * 0.28, -cw * 0.25);
          } else {
            ctx.fillStyle = "rgba(120,53,15,.72)"; ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = Math.max(1.5, cw * 0.055);
            ctx.beginPath(); ctx.ellipse(0, cw * 0.05, cw * 0.38, cw * 0.28, 0, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#fef3c7"; ctx.font = "900 " + Math.max(8, Math.round(cw * 0.28)) + "px sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🟤" + trO.ttl, 0, cw * 0.04);
          }
          ctx.restore();
        }
      }
      /* Snake Egg Tiles (🥚 glowing speckled egg with 3-turn countdown) */
      if (st.eggs && st.eggs.length) {
        for (i = 0; i < st.eggs.length; i++) {
          var egO = st.eggs[i], egPt = cellCenter(egO.sq, size), hotE = egO.ttl <= 1;
          var egWob = REDUCE_SL ? 0 : Math.sin(now / (hotE ? 95 : 280) + i * 2.1) * (hotE ? 0.22 : 0.08);
          var egP = REDUCE_SL ? 0.6 : 0.5 + 0.5 * Math.sin(now / (hotE ? 170 : 380) + i);
          ctx.save(); ctx.translate(egPt.x, egPt.y + cw * 0.02);
          var eAura = ctx.createRadialGradient(0, 0, cw * 0.05, 0, 0, cw * 0.46);
          eAura.addColorStop(0, hotE ? ("rgba(239,68,68," + (0.34 + 0.22 * egP).toFixed(2) + ")") : ("rgba(52,211,153," + (0.28 + 0.16 * egP).toFixed(2) + ")"));
          eAura.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = eAura; ctx.beginPath(); ctx.arc(0, 0, cw * 0.46, 0, TAU); ctx.fill();
          ctx.save(); ctx.rotate(egWob);
          var eGr = ctx.createRadialGradient(-cw * 0.08, -cw * 0.12, cw * 0.03, 0, 0, cw * 0.34);
          eGr.addColorStop(0, "#fefce8"); eGr.addColorStop(0.55, hotE ? "#fca5a5" : "#86efac"); eGr.addColorStop(1, hotE ? "#b91c1c" : "#15803d");
          ctx.fillStyle = eGr; ctx.strokeStyle = hotE ? "#fef08a" : "#ecfdf5"; ctx.lineWidth = Math.max(1.4, cw * 0.045);
          ctx.beginPath(); ctx.ellipse(0, 0, cw * 0.23, cw * 0.30, 0, 0, TAU); ctx.fill(); ctx.stroke();
          /* speckles */
          ctx.fillStyle = hotE ? "rgba(127,29,29,.48)" : "rgba(6,95,70,.48)";
          ctx.beginPath(); ctx.arc(-cw * 0.06, -cw * 0.06, cw * 0.04, 0, TAU); ctx.arc(cw * 0.08, cw * 0.05, cw * 0.035, 0, TAU); ctx.arc(-cw * 0.03, cw * 0.12, cw * 0.03, 0, TAU); ctx.fill();
          ctx.restore();
          /* countdown pill */
          ctx.fillStyle = hotE ? "#dc2626" : "#065f46"; ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(cw * 0.24, -cw * 0.24, Math.max(6, cw * 0.17), 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.font = "900 " + Math.max(7.5, Math.round(cw * 0.22)) + "px sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(egO.ttl), cw * 0.24, -cw * 0.23);
          ctx.restore();
        }
      }
      /* Mystery Crates (🎁) */
      if (st.crates && st.crates.length) {
        for (i = 0; i < st.crates.length; i++) {
          var crPt = cellCenter(st.crates[i], size);
          drawCrateIcon(ctx, crPt.x, crPt.y, cw, now, i, st.crates[i]);
        }
      }
      /* advance continuous per-snake wiggle phases (pause-safe, zero snapping across speed/state changes) */
      var snDt = (snAnimT && !st.paused && !REDUCE_SL) ? Math.min(80, Math.max(0, now - snAnimT)) : 0;
      snAnimT = now;
      if (snDt > 0) {
        var stirR = (isStirring() || slitherFx) ? 2.2 : 1;
        for (i = 0; i < snakeKeys.length; i++) {
          var ak = snakeKeys[i], am = snakeMeta[ak], ao = snAnimOf(am);
          if (ao.t !== now) {
            ao.t = now;
            var aRate = (swallowFx && swallowFx.k === ak) ? 2.6 : ((fluteFx && fluteFx.k === ak) ? 1.8 : stirR);
            ao.phase += snDt * 0.0032 * aRate;
          }
        }
        if (slitherFx && slitherFx.pairs) {
          for (i = 0; i < slitherFx.pairs.length; i++) {
            var pm = slitherFx.pairs[i].meta, po = snAnimOf(pm);
            if (po.t !== now) { po.t = now; po.phase += snDt * 0.0032 * 2.2; }
          }
        }
      }
      /* snakes: cached offscreen layer aligned to idle cadence (~30 FPS offline / ~15 FPS online); active biting/swallowing/flute/slithering snakes draw live at 60 FPS */
      var sk, biting = biteFx ? biteFx.k : -1, swK = swallowFx ? swallowFx.k : -1, flK = fluteFx ? fluteFx.k : -1;
      if (slitherFx) {
        var elSl = (now - slitherFx.t0) * sp;
        if (slitherFx.movingKeys) {
          for (i = 0; i < snakeKeys.length; i++) {
            sk = snakeKeys[i];
            if (!slitherFx.movingKeys[sk]) drawSnake(ctx, sk, now, sk === biting);
          }
          var stg = slitherFx.stagger || 300, gDur = slitherFx.glideDur || 940;
          for (i = 0; i < slitherFx.pairs.length; i++) {
            var pu = (elSl - i * stg) / gDur;
            if (pu <= 0) {
              drawSnake(ctx, slitherFx.pairs[i].ok, now, false);
              var wc = cellCenter(slitherFx.pairs[i].ok, size), wpP = 0.5 + 0.5 * Math.sin(now / 95 + i);
              ctx.save(); ctx.strokeStyle = "rgba(239,68,68," + (0.45 + 0.45 * wpP).toFixed(2) + ")";
              ctx.lineWidth = Math.max(1.8, cw * 0.065);
              ctx.beginPath(); ctx.arc(wc.x, wc.y, cw * (0.44 + 0.1 * wpP), 0, TAU); ctx.stroke(); ctx.restore();
            } else {
              drawSlitherSnake(ctx, slitherFx.pairs[i], Math.min(1, pu), now);
            }
          }
        } else {
          var stgA = slitherFx.stagger || 85, gDurA = slitherFx.glideDur || slitherFx.dur;
          for (i = 0; i < slitherFx.pairs.length; i++) {
            var puA = (elSl - i * stgA) / gDurA;
            if (puA <= 0) drawSnake(ctx, slitherFx.pairs[i].ok, now, false);
            else drawSlitherSnake(ctx, slitherFx.pairs[i], Math.min(1, puA), now);
          }
        }
      } else {
        if (!snOff) { snOff = document.createElement("canvas"); snCtx = snOff.getContext("2d"); }
        var inspK = (inspectFx && inspectFx.kind === "snake" && SNAKES[inspectFx.from]) ? inspectFx.from : -1;
        var turnPlSn = st.players[st.turn], turnPosKey = turnPlSn ? (st.twin && turnPlSn.tokens ? turnPlSn.tokens.join(",") : turnPlSn.pos) : 0;
        var curSnKey = size + "x" + sh0 + "|" + dpr + "|" + snakeKeys.join(",") + "|" + biting + "|" + swK + "|" + flK + "|" + inspK + "|" + (st.busy ? 1 : 0) + "|" + (st.winner ? 1 : 0) + "|" + (C.P.monsterSnakes !== false ? 1 : 0) + "|" + (C.P.wildSnakes !== false ? 1 : 0) + "|" + (api.getSnakeCols ? api.getSnakeCols().join(",") : "") + "|" + ((api.hasSlArt && api.hasSlArt()) || "") + "|" + turnPosKey;
        var snInterval = REDUCE_SL ? 1e9 : ((lowFx || ecoNow() || rm) ? 60 : 28);
        if (snKey !== curSnKey || (!st.paused && (now - snOffT >= snInterval))) {
          snKey = curSnKey; snOffT = now;
          var snW = Math.round(size * dpr), snH = Math.round(sh0 * dpr);
          if (snOff.width !== snW || snOff.height !== snH) { snOff.width = snW; snOff.height = snH; }
          snCtx.setTransform(1, 0, 0, 1, 0, 0); snCtx.clearRect(0, 0, snW, snH);
          snCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          for (i = 0; i < snakeKeys.length; i++) {
            sk = snakeKeys[i];
            if (sk === biting || sk === swK || sk === flK || sk === inspK) continue;
            drawSnake(snCtx, sk, now, false);
          }
        }
        if (inspK >= 0) {
          ctx.save(); ctx.globalAlpha = 0.38;
          ctx.drawImage(snOff, 0, 0, size, sh0);
          ctx.restore();
        } else {
          ctx.drawImage(snOff, 0, 0, size, sh0);
        }
        if (inspK >= 0 && inspK !== biting && inspK !== swK && inspK !== flK) drawSnake(ctx, inspK, now, false);
        if (biting >= 0 && SNAKES[biting]) drawSnake(ctx, biting, now, true);
        if (swK >= 0 && swK !== biting && SNAKES[swK]) drawSnake(ctx, swK, now, false);
        if (flK >= 0 && flK !== biting && flK !== swK && SNAKES[flK]) drawSnake(ctx, flK, now, false);
      }

      /* Tap-to-Inspect highlight beam (drawn cleanly above snakes, below tokens) */
      if (inspectFx && inspU >= 0) {
        var ia = inspU > 0.72 ? (1 - inspU) / 0.28 : 1;
        var ifp = cellCenter(inspectFx.from, size), itp = cellCenter(inspectFx.to, size);
        var isBossIn = inspectFx.kind === "snake" && (inspectFx.from - inspectFx.to) >= bossDropMin();
        var icol = inspectFx.kind === "ladder" ? "#4ade80" : (isBossIn ? "#fde047" : "#f87171");
        ctx.save(); ctx.globalAlpha = ia;
        ctx.strokeStyle = icol; ctx.lineWidth = Math.max(3, cw * (isBossIn ? 0.15 : 0.13)); ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.shadowColor = icol; ctx.shadowBlur = cw * 0.55;
        ctx.setLineDash([cw * 0.22, cw * 0.14]); ctx.lineDashOffset = -(now / 35);
        ctx.beginPath();
        if (inspectFx.kind === "snake" && SNAKES[inspectFx.from]) {
          var ig = geo(inspectFx.from, now), ipts = ig.pts;
          for (var ii = 0; ii < ipts.length; ii++) ctx[ii ? "lineTo" : "moveTo"](ipts[ii][0], ipts[ii][1]);
        } else {
          ctx.moveTo(ifp.x, ifp.y); ctx.lineTo(itp.x, itp.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineWidth = Math.max(2, cw * 0.08);
        ctx.beginPath(); ctx.arc(ifp.x, ifp.y, cw * 0.46, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(itp.x, itp.y, cw * 0.46, 0, TAU); ctx.stroke();
        ctx.restore();
      }

      /* tokens: resting first, moving on top (supports both Single & Twin-Token Climb) */
      var tokItems = [];
      for (i = 0; i < st.players.length; i++) {
        pl = st.players[i];
        var tCnt = (st.twin && pl.tokens) ? pl.tokens.length : 1;
        for (var ti = 0; ti < tCnt; ti++) {
          if (pl.anim && (pl.anim.tokIdx == null || pl.anim.tokIdx === ti)) continue;
          var tPos = (st.twin && pl.tokens) ? pl.tokens[ti] : pl.pos;
          var tkIt = { pi: i, ti: ti, pl: pl, pos: tPos, id: i + "_" + ti };
          tokItems.push(tkIt);
          key = String(tPos); (groups[key] = groups[key] || []).push(tkIt.id);
        }
      }
      st._tokRendered = [];
      for (i = 0; i < tokItems.length; i++) {
        var tkIt = tokItems[i]; pl = tkIt.pl;
        c0 = cellCenter(tkIt.pos, size); var grp = groups[String(tkIt.pos)], idx = grp.indexOf(tkIt.id), len = grp.length, tox = 0, toy = 0, sc = st.twin ? 0.86 : 1;
        var isChampTok = tkIt.pos === curMax && ((st.order && st.order.length) ? st.order[0] === pl : st.winner === pl);
        if (len > 1 && tkIt.pos === curMax) {
          var fcols = len > 4 ? 3 : 2, frows = Math.ceil(len / fcols), fcx = idx % fcols, fcy = Math.floor(idx / fcols), fInRow = (fcy === frows - 1) ? (len - fcy * fcols) : fcols;
          tox = (fcx - (fInRow - 1) / 2) * cw * 0.46; toy = (fcy - (frows - 1) / 2) * cw * 0.42 + cw * 0.04;
          sc = len > 2 ? 0.56 : 0.7; if (isChampTok) sc *= 1.15;
        } else if (len > 1) { var ang = (idx / len) * TAU - Math.PI / 4, dist = cw * 0.24; tox = Math.cos(ang) * dist; toy = Math.sin(ang) * dist; sc *= 0.86; }
        pl._oxMap = pl._oxMap || {}; pl._oyMap = pl._oyMap || {};
        if (pl._oxMap[tkIt.ti] == null) { pl._oxMap[tkIt.ti] = tox; pl._oyMap[tkIt.ti] = toy; }
        pl._oxMap[tkIt.ti] += (tox - pl._oxMap[tkIt.ti]) * 0.22; pl._oyMap[tkIt.ti] += (toy - pl._oyMap[tkIt.ti]) * 0.22;
        var ox = pl._oxMap[tkIt.ti], oy = pl._oyMap[tkIt.ti];
        var isAwaitSel = !!(st.awaitTok && st.awaitTok.pIdx === tkIt.pi && st.awaitTok.valid.indexOf(tkIt.ti) >= 0);
        st._tokRendered.push({ pi: tkIt.pi, ti: tkIt.ti, x: c0.x + ox, y: c0.y + oy });
        if ((tkIt.pi === st.turn && !st.busy && !st.winner) || isAwaitSel) {
          var rp = 1 + 0.14 * Math.sin(now / (isAwaitSel ? 170 : 260));
          ctx.save(); ctx.strokeStyle = isAwaitSel ? "#fde047" : pl.color; ctx.lineWidth = isAwaitSel ? 2.8 : 2.2; ctx.globalAlpha = 0.75 + 0.25 * Math.sin(now / 260);
          ctx.beginPath(); ctx.arc(c0.x + ox, c0.y + oy + baseR * 0.3, baseR * sc * 0.98 * rp, 0, TAU); ctx.stroke(); ctx.restore();
        }
        if (isChampTok) {
          ctx.save(); ctx.strokeStyle = "rgba(253,224,71,.95)"; ctx.lineWidth = Math.max(2, cw * 0.06);
          if (!lowFx && !ecoNow()) { ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = cw * 0.35; }
          ctx.beginPath(); ctx.arc(c0.x + ox, c0.y + oy, baseR * sc * (1.12 + (REDUCE_SL ? 0 : 0.05 * Math.sin(now / 240))), 0, TAU); ctx.stroke(); ctx.restore();
        }
        var tokLift = isAwaitSel ? Math.abs(Math.sin(now / 190)) * cw * 0.18 : (REDUCE_SL ? 0 : Math.max(0, Math.sin(now / 420 + i) * cw * 0.035));
        api.drawToken(ctx, c0.x + ox, c0.y + oy, baseR * sc, pl.color, pl.piece || null, null, pl.eliminated ? 0 : tokLift, pl.eliminated ? { a: 0.34 } : null);
        if (pl.eliminated) { ctx.save(); ctx.font = Math.max(9, Math.round(cw * 0.36)) + "px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("💀", c0.x + ox, c0.y + oy - baseR * sc * 0.15); ctx.restore(); }
        if (st.twin) {
          ctx.save(); ctx.fillStyle = "#0f172a"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(c0.x + ox + baseR * sc * 0.56, c0.y + oy - baseR * sc * 0.56 - tokLift, Math.max(5.5, cw * 0.17), 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#fde047"; ctx.font = "900 " + Math.max(7, Math.round(cw * 0.2)) + "px sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(tkIt.ti + 1), c0.x + ox + baseR * sc * 0.56, c0.y + oy - baseR * sc * 0.56 - tokLift + 0.5);
          ctx.restore();
        }
        if (isChampTok) drawWinCrown(ctx, c0.x + ox, c0.y + oy - baseR * sc * 0.82, baseR * sc * 0.8, now);
        if (pl.shield > 0) {
          var shP = REDUCE_SL ? 0.5 : 0.5 + 0.5 * Math.sin(now / 250 + i);
          ctx.save(); ctx.strokeStyle = "rgba(125,211,252," + (0.6 + 0.35 * shP).toFixed(2) + ")"; ctx.fillStyle = "rgba(56,189,248," + (0.12 + 0.08 * shP).toFixed(2) + ")"; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(c0.x + ox, c0.y + oy, baseR * sc * (1.28 + 0.07 * shP), 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
        }
        if (pl.flute > 0) {
          var flP = REDUCE_SL ? 0.5 : 0.5 + 0.5 * Math.sin(now / 230 + i);
          ctx.save(); ctx.strokeStyle = "rgba(52,211,153," + (0.6 + 0.35 * flP).toFixed(2) + ")"; ctx.lineWidth = 2; ctx.setLineDash([cw * 0.12, cw * 0.08]);
          ctx.beginPath(); ctx.arc(c0.x + ox, c0.y + oy, baseR * sc * 1.18, 0, TAU); ctx.stroke(); ctx.restore();
        }
        if (((tkIt.pi === st.turn && st.force) || (cinematicFxOn() && !REDUCE_SL && tkIt.pos >= nearSq && tkIt.pos < curMax)) && !st.winner) {
          ctx.save(); ctx.fillStyle = "#fde047"; ctx.shadowColor = "#f59e0b"; ctx.shadowBlur = 8;
          var eSpd = (tkIt.pi === st.turn && st.force) ? 280 : 420, eRad = baseR * (tkIt.pos >= nearSq ? 1.16 : 1.2);
          for (var ok = 0; ok < 3; ok++) { var oa = now / eSpd + ok * TAU / 3 + i; ctx.beginPath(); ctx.arc(c0.x + ox + Math.cos(oa) * eRad, c0.y + oy + Math.sin(oa) * eRad * 0.72, cw * 0.06, 0, TAU); ctx.fill(); }
          ctx.restore();
        }
      }
      for (i = 0; i < st.players.length; i++) {
        pl = st.players[i]; if (!pl.anim) continue;
        var an = pl.anim, sc2 = an.s || 1;
        if (an.swK != null && SNAKES[an.swK]) {
          var spSync = pointAt(geo(an.swK, now), an.swU);
          an.x = spSync[0]; an.y = spSync[1];
        } else if (an.flK != null && SNAKES[an.flK]) {
          var fpSync = pointAt(geo(an.flK, now), an.flU);
          an.x = fpSync[0]; an.y = fpSync[1]; an.cx = fpSync[0]; an.cy = fpSync[1];
        }
        var anLift = an.liftPx != null ? an.liftPx : cw * 0.14 * (an.lift == null ? 1 : an.lift);
        putToken(ctx, an.x, an.y, baseR * 1.12 * sc2, pl.color, anLift, an, pl.piece || null);
        if (an.tint) { ctx.save(); var tCol = an.tintCol || "#ef4444"; ctx.strokeStyle = alpha(tCol, 0.55 + 0.38 * Math.sin(now / 55)); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(an.x, an.y, baseR * (1.05 * sc2 + 0.16), 0, TAU); ctx.stroke(); ctx.restore(); }
      }
      if (biting >= 0 && SNAKES[biting]) drawHead(ctx, biting, now);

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
        fogTarget = topRowVis;
        fogRow += (topRowVis - fogRow) * (REDUCE_SL ? 1 : 0.12);
        if (Math.abs(topRowVis - fogRow) < 0.02) fogRow = topRowVis;
        if (fogRow < curRows - 0.12) {
          var revRow = Math.floor(fogRow + 0.45);
          var rowCeilY = cellCenter(Math.min(curMax, Math.max(1, revRow * 10 + 1)), size).y - cw * 0.52;
          var fogBot = Math.min(sh0, Math.max(0, rowCeilY));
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
      if (fx.celebrate && !st.paused) {
        if (now > fx.celebrate.until) fx.celebrate = null;
        else for (i = 0; i < 3; i++) spawnBurst(Math.random() * size, -4, ["#ef4444", "#22c55e", "#38bdf8", "#fbbf24", "#ec4899", "#fff"], 1, { sp: 0.2, spr: 1.2, g: 0.035, d: 0.007, rect: 1, sz: 3, szr: 3 });
      }
      /* particles */
      for (i = particles.length - 1; i >= 0; i--) {
        pt = particles[i];
        if (!st.paused) {
          pt.vy += (pt.g || 0) * fdt; pt.x += pt.vx * fdt; pt.y += pt.vy * fdt; pt.life -= (pt.d || 0.035) * sp * fdt; pt.rot += (pt.vr || 0) * fdt;
          if (pt.life <= 0 || pt.y > sh0 + 20) { particles.splice(i, 1); continue; }
        }
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * 1.4)); ctx.fillStyle = pt.col;
        if (pt.rect) { ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot); ctx.fillRect(-pt.sz, -pt.sz * 0.5, pt.sz * 2, pt.sz); }
        else { ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.sz || 3, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
      /* flying portrait power cards (world space) */
      for (i = slFxCards.length - 1; i >= 0; i--) {
        var sfc = slFxCards[i], sfu = (now - sfc.t0) * sp / sfc.dur;
        if (sfu >= 1) { slFxCards.splice(i, 1); continue; }
        var sfx0 = sfc.x + (sfc.tx - sfc.x) * sfu, sfy0 = sfc.y + (sfc.ty - sfc.y) * sfu - Math.sin(sfu * Math.PI) * size * 0.16;
        ctx.save(); ctx.translate(sfx0, sfy0); ctx.rotate(sfu * TAU * 0.65); ctx.globalAlpha = sfu > 0.84 ? (1 - sfu) / 0.16 : 1;
        ctx.shadowColor = sfc.kind === "gold" ? "#fde047" : (sfc.kind === "nudge" ? "#c084fc" : (sfc.kind === "flute" ? "#34d399" : (sfc.kind === "trap" ? "#f59e0b" : "#38bdf8"))); ctx.shadowBlur = (lowFx || ecoNow()) ? 0 : cw * 0.3;
        drawPaintedPowerCard(ctx, sfc.kind, -cw * 0.42, -cw * 0.56, cw * 0.84, cw * 1.12);
        ctx.restore();
      }
      function paintSlText(tx, tp) {
        var isWinBan = !!tx.banner;
        var ts2 = isWinBan ? Math.min(1.06, 0.72 + Math.min(1, tp * 4) * 0.34) : (tp < 0.2 ? 0.5 + (tp / 0.2) * 0.85 : 1.35 - (tp - 0.2) * 0.35);
        var ta = isWinBan ? (tp > 0.82 ? (1 - tp) / 0.18 : 1) : (tp > 0.65 ? 1 - (tp - 0.65) / 0.35 : 1);
        var tyOff = isWinBan ? 0 : (tp * tx.size * (curRows === 5 && tx.screen ? 0.85 : 1.5));
        ctx.save(); ctx.globalAlpha = Math.max(0, ta); ctx.translate(tx.x, tx.y - tyOff); ctx.scale(ts2, ts2);
        ctx.font = "900 " + Math.round(tx.size) + "px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
        if (isWinBan) {
          var mw = Math.min(size * 0.84, ctx.measureText(tx.txt).width + tx.size * 1.1), mh = tx.size * 1.35;
          ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
          rrp(ctx, -mw / 2, -mh / 2, mw, mh, mh * 0.45);
          ctx.fill();
          ctx.lineWidth = Math.max(1.5, tx.size * 0.06);
          ctx.strokeStyle = "rgba(253, 224, 71, 0.8)";
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(15,23,42,.92)"; ctx.lineWidth = tx.size * 0.22; ctx.strokeText(tx.txt, 0, 0, size * 0.78);
        ctx.fillStyle = tx.col; ctx.fillText(tx.txt, 0, 0, size * 0.78); ctx.restore();
      }
      var scrTexts = [];
      for (i = fx.texts.length - 1; i >= 0; i--) {
        var tx = fx.texts[i], tp = (now - tx.t0) * (tx.screen ? Math.min(sp, 1.35) : sp) / tx.dur;
        if (tp >= 1) { fx.texts.splice(i, 1); continue; }
        if (tx.banner || tx.screen) scrTexts.push([tx, tp]);
        else paintSlText(tx, tp);
      }
      /* Weather Modifiers atmospheric overlay */
      if (st.weather && st.weather !== "clear" && !REDUCE_SL && !ecoNow()) {
        ctx.save();
        if (st.weather === "wind") {
          ctx.strokeStyle = "rgba(186,230,253,.28)"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
          for (var wi = 0; wi < 12; wi++) {
            var wu = ((now / 1100) + wi * 0.173) % 1;
            var wx = wu * (size + 80) - 40, wy = ((wi * 0.618) % 1) * sh0;
            ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 34, wy - 7); ctx.stroke();
          }
        } else if (st.weather === "monsoon") {
          ctx.strokeStyle = "rgba(125,211,252,.3)"; ctx.lineWidth = 1.2;
          for (var ri = 0; ri < 22; ri++) {
            var ru = ((now / 720) + ri * 0.137) % 1;
            var rx = ((ri * 0.371) % 1) * size - ru * 18, ry = ru * (sh0 + 40) - 20;
            ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 18); ctx.stroke();
          }
        }
        ctx.restore();
      }
      /* Unzoomed screen-space overlays: flash, card spells, victory scene & screen callouts never crop under zoom */
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (fx.flash) {
        var fp = (now - fx.flash.t0) * sp / fx.flash.dur;
        if (fp >= 1) fx.flash = null;
        else {
          var fg = ctx.createRadialGradient(size / 2, sh0 / 2, Math.min(size, sh0) * 0.2, size / 2, sh0 / 2, Math.max(size, sh0) * 0.75);
          fg.addColorStop(0, "rgba(" + fx.flash.rgb + ",0)"); fg.addColorStop(1, "rgba(" + fx.flash.rgb + "," + (fx.flash.a * (1 - fp)).toFixed(3) + ")");
          ctx.fillStyle = fg; ctx.fillRect(0, 0, size, sh0);
        }
      }
      if (slCastFxs.length) drawCardCastList(ctx, slCastFxs, now, size, sh0, sp, !!(st && st.paused));
      if (fx.victory) drawVictory(ctx, fx.victory, now, sp);
      for (i = scrTexts.length - 1; i >= 0; i--) paintSlText(scrTexts[i][0], scrTexts[i][1]);
      /* adaptive quality: step down by itself if frames are slow */
      var dur = performance.now() - tStart;
      if (!slCastFxs.length) {
        slowFrames = dur > 22 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (!lowFx && slowFrames >= 14) { lowFx = true; dprCap = 1.5; pendingLowFx = true; }
      }
    }
    /* camera: canvas-space zoom (never overflows scroll frame) supporting Off / Special / 4-6+Special / All */
    var cam = { k: 1, x: 0, y: 0, tx: 0, ty: 0, hold: null, until: 0, lastNow: 0, shUntil: 0 };
    function slScaleCam(base) {
      var k = scaleCam(base || 1.38);
      return curRows === 5 ? (1 + (k - 1) * 0.65) : k;
    }
    function slCamFocus(x, y, scale, holdMs) {
      if (REDUCE_SL || camModeNow() === "off") return;
      cam.hold = { x: x, y: y, k: slScaleCam(scale || 1.42) };
      cam.until = performance.now() + api.dur(holdMs || 950);
      kickLoop();
    }
    function slCamReset() { cam.k = 1; cam.x = 0; cam.y = 0; cam.tx = 0; cam.ty = 0; cam.hold = null; cam.until = 0; cam.lastNow = 0; }
    function camTick(now) {
      if (!cv || !st || !size) return;
      if (REDUCE_SL) { slCamReset(); return; }
      now = now || performance.now();
      var dt = cam.lastNow ? Math.min(0.06, Math.max(0.004, (now - cam.lastNow) / 1000)) : 0.016;
      if (st.paused) {
        if (cam.lastNow && cam.hold && cam.until) cam.until += Math.min(250, Math.max(0, now - cam.lastNow));
        cam.lastNow = now; return;
      }
      cam.lastNow = now;
      var cm = camModeNow();
      if (cm === "off" && cam.k === 1) return;
      var a = null, tk = 1, i;
      if (cm !== "off") {
        if (st._camZoom) {
          for (i = 0; i < st.players.length; i++) if (st.players[i].anim) a = st.players[i].anim;
        }
        if (a) {
          tk = slScaleCam(st._camScale || 1.38);
        } else if (cam.hold && now < cam.until) {
          a = cam.hold; tk = cam.hold.k || slScaleCam(1.42);
        } else {
          cam.hold = null;
        }
      } else {
        cam.hold = null;
      }
      var fk = 1 - Math.exp(-(a ? 5.6 : 8.2) * dt), fp = 1 - Math.exp(-(a ? 7.4 : 6.8) * dt);
      var shCam = sizeH || boardH(size);
      cam.k += (tk - cam.k) * fk;
      if (a) {
        var ax = a.cx != null ? a.cx : a.x, ay = a.cy != null ? a.cy : a.y;
        if (cam.x === 0 && cam.y === 0) { cam.x = ax; cam.y = ay; }
        cam.x += (ax - cam.x) * fp; cam.y += (ay - cam.y) * fp;
      } else if (cam.k > 1.004) {
        cam.x += (size / 2 - cam.x) * fp; cam.y += (shCam / 2 - cam.y) * fp;
      }
      if (!a && cam.k < 1.004) { cam.k = 1; cam.x = 0; cam.y = 0; cam.tx = 0; cam.ty = 0; return; }
      cam.tx = Math.max(size * (1 - cam.k), Math.min(0, size / 2 - cam.x * cam.k));
      cam.ty = Math.max(shCam * (1 - cam.k), Math.min(0, shCam / 2 - cam.y * cam.k));
    }
    function fxBusy(now) {
      var tN = now || performance.now();
      var fogMoving = !!(st && st.fog && !st.winner && Math.abs(fogTarget - fogRow) > 0.03);
      return !!(st && (cam.k > 1.003 || !!(cam.hold && tN < cam.until) || (cam.shUntil && cam.shUntil > tN) || st.busy || fogMoving || fluteFx || slitherFx || inspectFx || slComet.length || slStars.length || slFxCards.length || slCastFxs.length || particles.length || fx.victory || fx.texts.length || fx.rings.length || fx.flash || fx.celebrate));
    }
    function loop(now) {
      lraf = 0;
      if (!cv || !st || view !== "game" || document.hidden) return;
      if (pendingLowFx && !st.busy && !slitherFx && cam.k <= 1.003) { pendingLowFx = false; offKey = ""; snKey = ""; geoT = -1; resizeBoard(); }
      camTick(now);
      if (fxBusy(now) || now - lastDraw >= ((lowFx || ecoNow() || rm) ? 64 : 30)) { lastDraw = now; drawFrame(now); }
      lraf = window.requestAnimationFrame(loop);
    }
    function kickLoop() { if (!lraf && cv && st && view === "game") lraf = window.requestAnimationFrame(loop); }
    function sgResume() { if (document.hidden) flushHiddenAnims(); else checkBusyRecovery(); if (st && view === "game" && (rm || C.P.tab === "snakes")) updateHUD(); if (document.hidden || !cv || !st || view !== "game" || C.P.tab !== "snakes") return; resizeBoard(); kickLoop(); setTimeout(function () { if (document.hidden || !cv || !st || view !== "game" || C.P.tab !== "snakes") return; resizeBoard(); kickLoop(); }, 250); }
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
      if (w !== size || h !== sizeH || cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        var prevW = size, prevH = sizeH || boardH(prevW);
        size = w; sizeH = h;
        if (prevW > 0 && prevH > 0 && (w !== prevW || h !== prevH) && cam.k > 1.001) {
          var rx = w / prevW, ry = h / prevH;
          cam.x *= rx; cam.y *= ry;
          if (cam.hold) { cam.hold.x *= rx; cam.hold.y *= ry; }
          cam.tx = Math.max(size * (1 - cam.k), Math.min(0, size / 2 - cam.x * cam.k));
          cam.ty = Math.max(sizeH * (1 - cam.k), Math.min(0, sizeH / 2 - cam.y * cam.k));
        }
        cv.width = Math.round(size * dpr); cv.height = Math.round(sizeH * dpr); offKey = ""; snKey = ""; snOffT = 0; geoT = -1;
      }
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
      var isTxt = String(emo || "").length > 2 && /[A-Za-z\u0900-\u09FF!?…]/.test(emo);
      sp.className = "bg-bubble" + (isTxt ? " txt" : ""); sp.textContent = emo;
      chip.appendChild(sp);
      setTimeout(function () { if (sp.parentNode) sp.remove(); }, isTxt ? 1850 : 1350);
    }

    function animatePath(pl, steps, onDone, isSix, tokIdx) {
      var i = 0, g = gen, pIdxA = st ? st.players.indexOf(pl) : -1, hitTrap = false;
      function commitStep(sqS, toPt, quiet) {
        setPlTokPos(pl, tokIdx, sqS);
        if (st.coins && st.coins.indexOf(sqS) >= 0) {
          st.coins.splice(st.coins.indexOf(sqS), 1);
          pl.coins = (pl.coins | 0) + 1;
          if (!quiet) { playSfx("coin", slPan(toPt.x, toPt.y, 0.65)); spawnBurst(toPt.x, toPt.y, ["#fde047", "#f59e0b", "#ffffff"], 10, { sp: 0.9, spr: 2.0, g: 0.03 }); }
          if (pl.coins >= 3) {
            pl.coins = 0;
            if (!rm || pl.uid === rm.uid) slGiveCard(pl, sqS, "⚒️ ", quiet);
          } else if (!quiet) {
            popText("🪙 " + pl.coins + "/3", toPt.x, toPt.y - toPt.cw * 0.55, "#fde047", toPt.cw * 0.38, 720, false, false, "minor");
          }
        }
        if (st.eggs && st.eggs.length) {
          for (var egI = st.eggs.length - 1; egI >= 0; egI--) {
            if (st.eggs[egI].sq === sqS) {
              st.eggs.splice(egI, 1);
              if (!quiet) {
                playSfx("pop", slPan(toPt.x, toPt.y, 0.7)); vibrate("card");
                addRing(toPt.x, toPt.y, "#4ade80", toPt.cw * 1.8, 560);
                spawnBurst(toPt.x, toPt.y, ["#86efac", "#fde047", "#ffffff"], 18, { sp: 1.4, spr: 2.8, g: 0.04 });
              }
              var gotCardE = (!rm || pl.uid === rm.uid) ? slGiveCard(pl, sqS, "🥚 ", quiet) : false;
              if (!gotCardE && st.survival && (pl.hearts != null ? pl.hearts : 3) < 3) {
                pl.hearts = Math.min(3, (pl.hearts | 0) + 1);
                if (!quiet) popText("🥚 CRUSHED! +1 ❤️", toPt.x, toPt.y - toPt.cw * 0.75, "#fb7185", toPt.cw * 0.46, 1150);
              } else if (!gotCardE && !quiet) {
                popText("🥚 EGG CRUSHED!", toPt.x, toPt.y - toPt.cw * 0.75, "#86efac", toPt.cw * 0.46, 1050);
              }
              setMsg("🥚 " + pl.name + " crushed a Snake Egg" + (gotCardE ? " for a free Power Card!" : "!"));
              break;
            }
          }
        }
        if (st.traps && st.traps.length) {
          for (var trI = 0; trI < st.traps.length; trI++) {
            if (st.traps[trI].sq === sqS && st.traps[trI].owner !== pIdxA) {
              st.traps.splice(trI, 1);
              hitTrap = true;
              if (!quiet) {
                playSfx("mud", slPan(toPt.x, toPt.y, -0.5)); vibrate("miss");
                spawnBurst(toPt.x, toPt.y, ["#92400e", "#d97706", "#fde68a"], 18, { sp: 1.2, spr: 2.4, g: 0.05 });
                popText("🟤 MUD TRAP HALT!", toPt.x, toPt.y - toPt.cw * 0.68, "#fde68a", toPt.cw * 0.48, 1200);
              }
              setMsg("🟤 " + pl.name + " stepped in a Mud Trap and stopped!");
              break;
            }
          }
        }
      }
      function finishHiddenPath() {
        while (st && i < steps.length && !hitTrap) { commitStep(steps[i], cellCenter(steps[i], size), true); i++; }
        pl.anim = null;
        if (onDone) onDone(hitTrap);
      }
      function stepNext() {
        if (g !== gen) return;
        if (!st || i >= steps.length || hitTrap) { pl.anim = null; if (onDone) onDone(hitTrap); return; }
        if (rm && document.hidden) { finishHiddenPath(); return; }
        var curSqP = plTokPos(pl, tokIdx);
        var from = cellCenter(curSqP, size), to = cellCenter(steps[i], size);
        var start = performance.now(), ms = api.dur(i === steps.length - 1 ? 300 : 250), pLast = 0;
        playHopSfx(i, slPan(to.x, to.y));
        var dxM = to.x - from.x, dirM = Math.abs(dxM) > 1 ? (dxM > 0 ? 1 : -1) : (to.y <= from.y ? 1 : -1), lastStep = i === steps.length - 1;
        function tick(now) {
          if (!st || g !== gen) return;
          if (rm && document.hidden) { finishHiddenPath(); return; }
          if (st.paused) { if (pLast) start += now - pLast; pLast = now; animFrame(tick); return; }
          if (pLast) { start += now - pLast; pLast = 0; }
          var effPc = pl.piece || (api.getPiece ? api.getPiece() : C.P.piece);
          var t = Math.max(0, Math.min(1, (now - start) / ms));
          var pm = api.pieceMotion ? api.pieceMotion(effPc, t, dirM, i, REDUCE_SL) : { u: t, arcV: Math.sin(t * Math.PI), rot: 0, sq: 0, sc: 1.06, a: 1, jx: 0, fx: null };
          var arc = pm.arcV * (size * 0.042);
          var gx = from.x + (to.x - from.x) * pm.u + pm.jx * from.cw, gy = from.y + (to.y - from.y) * pm.u, ayAir = gy - arc;
          pl.anim = { x: gx, y: gy, liftPx: arc, s: pm.sc, sq: pm.sq, rot: pm.rot, a: pm.a, tokIdx: tokIdx };
          if ((isSix || (st && st._sixRoll)) && cinematicFxOn() && !REDUCE_SL) {
            slComet.push({ x: gx, y: ayAir, t0: now });
            if (slComet.length > 22) slComet.shift();
            if (Math.random() < 0.45) spawnBurst(gx, ayAir, ["#fde047", "#f59e0b", "#ffffff"], 1, { sp: 0.2, spr: 0.7, g: 0.01, sz: 1.5, szr: 1.4, d: 0.06 });
          }
          var seatTr = pl.trail || (api.getTrail ? api.getTrail() : C.P.trail);
          if (!REDUCE_SL && seatTr && seatTr !== "none" && Math.random() < 0.45) {
            var trCols = seatTr === "fire" ? ["#f97316", "#fde047"] : seatTr === "embers" ? ["#ef4444", "#fb923c"] : seatTr === "magic" ? ["#e879f9", "#22d3ee"] : seatTr === "star" ? ["#fde047", "#ffffff"] : seatTr === "rainbow" ? ["hsl(" + Math.round((now * 0.5) % 360) + ",95%,62%)"] : seatTr === "hearts" ? ["#fb7185", "#f472b6"] : seatTr === "bubbles" ? ["#bae6fd", "#38bdf8"] : seatTr === "leaves" ? ["#4ade80", "#bef264"] : seatTr === "snow" ? ["#ffffff", "#e0f2fe"] : [pl.color, "#ffffff"];
            spawnBurst(gx, ayAir, trCols, 1, { sp: 0.2, spr: 0.65, g: seatTr === "bubbles" || seatTr === "fire" ? -0.025 : 0.025, sz: 2.1, szr: 1.3, d: 0.055, rect: seatTr === "confetti" ? 1 : 0 });
          }
          if (!REDUCE_SL && !ecoNow() && cinematicFxOn() && pm.fx && (pm.fx.on === "mid" || pm.fx.on === "both") && Math.random() < 0.26) {
            spawnBurst(gx, ayAir, pm.fx.cols, 1, { sp: 0.25, spr: 0.7, g: 0.015, sz: 1.5, szr: 1.2, d: 0.065 });
          }
          if (t < 1) animFrame(tick);
          else {
            var landCols = (!REDUCE_SL && !ecoNow() && cinematicFxOn() && pm.fx && (pm.fx.on === "land" || pm.fx.on === "both")) ? pm.fx.cols : [(isSix || (st && st._sixRoll)) && cinematicFxOn() ? "#fde047" : pl.color, "#ffffff"];
            spawnBurst(to.x, to.y + size * 0.02, landCols, lastStep && pm.fx && pm.fx.stomp ? 8 : 5, { sp: 0.5, spr: 1.2, g: 0.03, sz: 1.5, szr: 1.2, d: 0.06 });
            if (lastStep && !REDUCE_SL && !ecoNow() && cinematicFxOn() && pm.fx && pm.fx.stomp) microShakeEl(q(".bg-cv-wrap", host));
            commitStep(steps[i], to, false);
            i++; stepNext();
          }
        }
        animFrame(tick);
      }
      stepNext();
    }

    /* ladder: the piece hops up rung by rung while the ladder lights up */
    function animateLadder(pl, dest, onDone, tokIdx, isGoldL) {
      var g0 = gen, pos0 = plTokPos(pl, tokIdx), from = cellCenter(pos0, size), to = cellCenter(dest, size), cw = from.cw;
      var dx = to.x - from.x, dy = to.y - from.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var rungs = Math.max(3, Math.round(len / (cw * 0.42))), t0 = performance.now(), MS = 1300, lastSp = 0, pLast = 0;
      playSfx("climb", [slPan(from.x, from.y, -0.25), slPan(to.x, to.y, 1.75)]); playVoice("ladder", slPan(to.x, to.y, 1.2)); vibrate([20, 25, 30]);
      addRing(from.x, from.y, "#4ade80", cw * 1.4, 520);
      spawnBurst(from.x, from.y, ["#34d399", "#bbf7d0"], 14, {});
      if (rm && document.hidden) { climbFx = null; setPlTokPos(pl, tokIdx, dest); pl.anim = null; if (onDone) onDone(); return; }
      climbFx = { from: from, to: to, u: 0 };
      function tick(now) {
        if (!st || g0 !== gen) { climbFx = null; return; }
        if (rm && document.hidden) { climbFx = null; setPlTokPos(pl, tokIdx, dest); pl.anim = null; if (onDone) onDone(); return; }
        if (st.paused) { if (pLast) t0 += now - pLast; pLast = now; animFrame(tick); return; }
        if (pLast) { t0 += now - pLast; pLast = 0; }
        var e = (now - t0) * api.speed(), u = Math.max(0, Math.min(1, e / MS)), ue = easeIO(u);
        var sway = Math.sin(ue * rungs * Math.PI * 2) * (1 - ue * 0.5);
        var launch = ue > 0.84 ? Math.sin(((ue - 0.84) / 0.16) * Math.PI) * cw * 0.38 : 0;
        var hop = Math.abs(Math.sin(ue * rungs * Math.PI)) * cw * 0.12 + launch;
        var x = from.x + dx * ue + (-dy / len) * sway * cw * 0.05, y = from.y + dy * ue - hop;
        pl.anim = { x: x, y: y, cx: from.x + dx * ue, cy: from.y + dy * ue, s: ue > 0.84 ? 1.2 : 1.1, lift: 0.8 + (launch > 0 ? 1.1 : 0), sq: ue > 0.95 ? 0.16 : 0, tokIdx: tokIdx };
        climbFx.u = ue; climbFx.sway = sway;
        if (now - lastSp > 45) { lastSp = now; spawnBurst(x, y, ["#fde047", "#ffffff"], 2, { sp: 0.3, spr: 0.8, g: 0.04, sz: 1.6, szr: 1.6, d: 0.05 }); }
        if (u < 1) { animFrame(tick); return; }
        climbFx = null; setPlTokPos(pl, tokIdx, dest); pl.anim = null;
        slCamFocus(to.x, to.y, 1.38, 460);
        flashBoard("250,204,21", 0.38, 560);
        addRing(to.x, to.y, "#fde047", cw * 1.8, 640);
        if (cinematicFxOn() && !REDUCE_SL) {
          slStars.push({ x: to.x, y: to.y, t0: performance.now(), dur: 700 });
        }
        spawnBurst(to.x, to.y, ["#fbbf24", "#fde047", "#ffffff", "#34d399"], 28, { sp: 1.8, spr: 3.6, g: 0.05 });
        popText((isGoldL ? "✨ +" : "🪜 +") + (dest - pos0) + (isGoldL ? " · 2× XP!" : " UP!"), to.x, to.y - cw * 0.55, "#fde047", cw * 0.54, 980);
        vibrate([30, 40, 80, 40, 40]);
        if (onDone) onDone();
      }
      animFrame(tick);
    }

    /* snake: head rears back, STRIKES, bites, then rides visibly down the snake with smooth tumble & style-matched FX */
    function animateSnake(pl, dest, onDone, tokIdx, isVenom) {
      var g0 = gen, k = plTokPos(pl, tokIdx), c0 = cellCenter(k, size), cw = c0.cw, tLast = performance.now(), el = 0;
      var BS = biteStyleNow(), STRIKE = 380 * BS.ts, trailT = 0, BITE_END = 760 * BS.ts, SLIDE = BS.slide, POP = BS.pop, struck = false, slid = false, popped = false, tailPos = cellCenter(dest, size);
      if (rm && document.hidden) { biteFx = null; swallowFx = null; setPlTokPos(pl, tokIdx, dest); pl.anim = null; if (onDone) onDone(); return; }
      biteFx = { k: k, t0: tLast, el: 0, pos: { x: c0.x, y: c0.y }, bs: BS };
      playSfx("bite", slPan(c0.x, c0.y, 0.4)); playVoice("snake", slPan(c0.x, c0.y)); vibrate([45, 30, 70]);
      if (BS.pre) popText(BS.pre, c0.x, c0.y - cw * 0.95, BS === BITE_STYLES.horror ? "#fca5a5" : "#bbf7d0", cw * 0.38, 700 * BS.ts, false, false, "minor");
      function tick(now) {
        if (!st || g0 !== gen) { biteFx = null; swallowFx = null; return; }
        if (rm && document.hidden) { biteFx = null; swallowFx = null; setPlTokPos(pl, tokIdx, dest); pl.anim = null; if (onDone) onDone(); return; }
        var dt = Math.min(80, Math.max(0, now - tLast)); tLast = now;
        if (st.paused) { animFrame(tick); return; }
        el += dt * api.speed();
        if (biteFx) biteFx.el = el;
        var e = el, u, p;
        if (e < BITE_END) {
          if (!struck && e >= STRIKE) {
            struck = true;
            flashBoard(BS.flash, BS.fa, 560 * BS.ts); shakeBoard();
            if (BS.twice) later(function () { if (st && g0 === gen) shakeBoard(); }, api.dur(140));
            if (BS.vig) later(function () { if (st && g0 === gen) flashBoard("0,0,0", BS.vig, 1000); }, api.dur(200));
            addRing(c0.x, c0.y, "#fecaca", cw * 1.7, 540); addRing(c0.x, c0.y, BS.cols[0], cw * 1.0, 420);
            spawnBurst(c0.x, c0.y, BS.cols, BS === BITE_STYLES.quick ? 16 : 26, { sp: 1.8 * BS.shake + 0.4, spr: 3.6, g: 0.05 });
            if (BS === BITE_STYLES.cartoon) { popText("💥", c0.x + cw * 0.5, c0.y - cw * 0.3, "#fde047", cw * 0.65, 820, false, false, "minor"); spawnBurst(c0.x, c0.y, ["#facc15", "#f472b6", "#38bdf8", "#a3e635"], 16, { sp: 2.4, spr: 4, g: 0.02 }); }
            if (BS.extra === "venom") { spawnBurst(c0.x, c0.y, ["#84cc16", "#a3e635", "#a855f7"], 22, { sp: 1.1, spr: 2.6, g: -0.025, sz: 2.4, szr: 2 }); addRing(c0.x, c0.y, "#84cc16", cw * 2.1, 700); }
            else if (BS.extra === "inferno") { spawnBurst(c0.x, c0.y, ["#f97316", "#facc15", "#ef4444"], 30, { sp: 1.6, spr: 3, g: -0.06, sz: 2.2, szr: 2 }); addRing(c0.x, c0.y, "#fb923c", cw * 2.4, 640); }
            else if (BS.extra === "electric") { spawnBurst(c0.x, c0.y, ["#38bdf8", "#ffffff", "#facc15"], 28, { sp: 3.2, spr: 4.5, g: 0 }); later(function () { if (st && g0 === gen) flashBoard("255,255,255", 0.6, 160); }, api.dur(90)); }
            else if (BS.extra === "frost") { spawnBurst(c0.x, c0.y, ["#e0f2fe", "#7dd3fc", "#ffffff"], 30, { sp: 2.2, spr: 5, g: 0.06, sz: 2.6, szr: 2 }); addRing(c0.x, c0.y, "#bae6fd", cw * 2.2, 800); }
            var biteTxt = isVenom ? ("☠️ VENOM -" + (k - dest) + "!") : (k - dest >= bossDropMin() ? BS.mega : (BS.txt + " -" + (k - dest)));
            var biteCol = isVenom ? "#bef264" : (BS === BITE_STYLES.horror ? "#fca5a5" : (BS === BITE_STYLES.cartoon ? "#fde047" : (BS.extra === "venom" ? "#d9f99d" : (BS.extra === "inferno" ? "#fdba74" : (BS.extra === "electric" ? "#bae6fd" : (BS.extra === "frost" ? "#e0f2fe" : "#fecaca"))))));
            popText(biteTxt, c0.x, c0.y - cw * 0.75, biteCol, cw * (BS === BITE_STYLES.cartoon ? 0.66 : 0.56), 1050);
            if (k - dest >= bossDropMin()) { flashBoard("239,68,68", 0.75, 900); addRing(c0.x, c0.y, "#fb923c", cw * 2.6, 760); spawnBurst(c0.x, c0.y, ["#fb923c", "#ef4444", "#fde047"], 30, { sp: 2.2, spr: 4, g: 0.05 }); }
            playSfx("chomp", slPan(c0.x, c0.y, 0.15)); vibrate(BS.hv);
          }
          var shv = e < STRIKE ? Math.sin(e * 0.11 / BS.ts) * cw * 0.05 * (e / STRIKE) : Math.sin(e * 0.2 / BS.ts) * cw * 0.03 * BS.shake * Math.max(0, 1 - (e - STRIKE) / (380 * BS.ts));
          pl.anim = { x: c0.x + shv, y: c0.y, cx: c0.x, cy: c0.y, s: e < 260 * BS.ts ? 1 + 0.06 * (e / (260 * BS.ts)) : 1, lift: 0.4 + (e < STRIKE ? 0.25 * (e / STRIKE) : 0), sq: e >= STRIKE ? 0.3 * BS.sq * Math.sin((e - STRIKE) * 0.07 / BS.ts) : 0, tint: e >= STRIKE ? 1 : 0, tintCol: BS.cols[0], tokIdx: tokIdx };
          animFrame(tick);
        } else if (e < BITE_END + SLIDE) {
          if (!slid) { slid = true; playSfx("swallow", [slPan(c0.x, c0.y, 0.55), slPan(tailPos.x, tailPos.y, -1.35)]); flashBoard(BS.flash, Math.min(0.24, BS.fa * 0.45), 520); vibrate([20, 30, 20]); }
          var su0 = (e - BITE_END) / SLIDE;
          u = easeIO(su0); p = pointAt(geo(k, now), u);
          swallowFx = { k: k, u: u };
          var easeIn = Math.min(1, su0 / 0.18), rideScale = (1 - 0.34 * easeIn) - 0.045 * Math.sin(e * 0.032);
          var rideRot = Math.sin(su0 * Math.PI * 5) * 0.36 * (1 - su0 * 0.25);
          pl.anim = { x: p[0], y: p[1], swK: k, swU: u, s: rideScale, lift: 0.22 * (1 - easeIn), sq: 0.12 * Math.sin(e * 0.042), rot: rideRot, tint: 1, tintCol: BS.cols[0], tokIdx: tokIdx };
          if (now - (trailT || 0) > 55) { trailT = now; spawnBurst(p[0], p[1], BS.cols, 3, { sp: 0.85, spr: 2.1, g: 0.02 }); }
          animFrame(tick);
        } else if (e < BITE_END + SLIDE + POP) {
          if (!popped) {
            popped = true; swallowFx = null; biteFx = null; setPlTokPos(pl, tokIdx, dest);
            addRing(tailPos.x, tailPos.y, BS.cols[0], cw * 1.5, 560);
            spawnBurst(tailPos.x, tailPos.y, BS.cols, 22, { sp: 1.6, spr: 3.2, g: 0.05 });
            popText("-" + (k - dest) + " DOWN", tailPos.x, tailPos.y - cw * 0.6, "#fca5a5", cw * 0.5, 850, false, false, "minor");
            if (BS.end) popText(BS.end, tailPos.x, tailPos.y - cw * 1.25, "#fde047", cw * (BS === BITE_STYLES.cartoon ? 0.62 : 0.45), 750, false, false, "minor"); vibrate([30, 40, 60]);
          }
          u = (e - BITE_END - SLIDE) / POP;
          pl.anim = { x: tailPos.x, y: tailPos.y, s: 0.66 + 0.34 * u + 0.28 * Math.sin(u * Math.PI), lift: 1.8 * Math.sin(u * Math.PI), rot: (1 - u) * 0.25 * Math.sin(u * Math.PI * 2), tokIdx: tokIdx };
          animFrame(tick);
        } else {
          biteFx = null; swallowFx = null; setPlTokPos(pl, tokIdx, dest); pl.anim = null;
          slCamFocus(tailPos.x, tailPos.y, 1.36, 440);
          if (onDone) onDone();
        }
      }
      animFrame(tick);
    }

    function animateJump(pl, dest, isLadder, onDone, tokIdx, extraFlag) {
      if (isLadder) animateLadder(pl, dest, onDone, tokIdx, extraFlag); else animateSnake(pl, dest, onDone, tokIdx, extraFlag);
    }
    function animateFluteRide(pl, headSq, onDone, tokIdx) {
      var g0 = gen, tailSq = plTokPos(pl, tokIdx), from = cellCenter(tailSq, size), to = cellCenter(headSq, size), cw = from.cw;
      var t0 = performance.now(), MS = 1250, pLast = 0, lastSp = 0;
      if (rm && document.hidden) { fluteFx = null; setPlTokPos(pl, tokIdx, headSq); pl.anim = null; if (onDone) onDone(); return; }
      fluteFx = { k: headSq, u: 1 };
      playSfx("flute", slPan(from.x, from.y, 1.1)); playCrowd("cheer", slPan(to.x, to.y)); playVoice("flute", slPan(to.x, to.y), { priority: true }); vibrate([24, 30, 48]);
      popText("🪈 CHARMED UP! " + tailSq + " → " + headSq, from.x, from.y - cw * 0.6, "#6ee7b7", cw * 0.48, 1250);
      addRing(from.x, from.y, "#10b981", cw * 1.5, 560);
      function tick(now) {
        if (!st || g0 !== gen) { fluteFx = null; return; }
        if (rm && document.hidden) { fluteFx = null; setPlTokPos(pl, tokIdx, headSq); pl.anim = null; if (onDone) onDone(); return; }
        if (st.paused) { if (pLast) t0 += now - pLast; pLast = now; animFrame(tick); return; }
        if (pLast) { t0 += now - pLast; pLast = 0; }
        var u = Math.max(0, Math.min(1, (now - t0) * api.speed() / MS)), ue = easeIO(u), fu = 1 - ue;
        if (fluteFx) fluteFx.u = fu;
        var pt = SNAKES[headSq] ? pointAt(geo(headSq, now), fu) : [from.x + (to.x - from.x) * ue, from.y + (to.y - from.y) * ue];
        pl.anim = { x: pt[0], y: pt[1], cx: pt[0], cy: pt[1], flK: SNAKES[headSq] ? headSq : null, flU: fu, s: 1.14, lift: 0.75 + Math.sin(ue * Math.PI) * 0.6, tokIdx: tokIdx };
        if (now - lastSp > 55) { lastSp = now; spawnBurst(pt[0], pt[1], ["#34d399", "#a7f3d0", "#fde047"], 2, { sp: 0.4, spr: 1.1, g: -0.02, sz: 1.8, szr: 1.2, d: 0.05 }); }
        if (u < 1) { animFrame(tick); return; }
        fluteFx = null; setPlTokPos(pl, tokIdx, headSq); pl.anim = null;
        slCamFocus(to.x, to.y, 1.38, 460);
        addRing(to.x, to.y, "#34d399", cw * 1.8, 620);
        spawnBurst(to.x, to.y, ["#10b981", "#fde047", "#ffffff"], 24, { sp: 1.5, spr: 3.2, g: 0.04 });
        if (onDone) onDone();
      }
      animFrame(tick);
    }
    function animateSwapPlayers(plA, plB, onDone, tokA) {
      if (st) st._camZoom = false; cam.hold = null;
      var g0 = gen, tokB = (st.twin && plB.tokens) ? (plB.tokens[0] >= plB.tokens[1] && plB.tokens[0] < curMax ? 0 : (plB.tokens[1] < curMax ? 1 : 0)) : null;
      var sqA = plTokPos(plA, tokA), sqB = plTokPos(plB, tokB);
      var pA = cellCenter(sqA, size), pB = cellCenter(sqB, size), cw = pA.cw, t0 = performance.now(), MS = 860, pLast = 0;
      playSfx("warp", slPan((pA.x + pB.x) * 0.5, (pA.y + pB.y) * 0.5, 1.2)); vibrate([28, 30, 42]);
      popText("⇄ RIVAL SWAP! (" + sqA + " ⇄ " + sqB + ")", size / 2, (sizeH || boardH(size)) * 0.36, "#7dd3fc", cw * 0.5, 1300, true, true);
      if (rm && document.hidden) { plA.anim = null; plB.anim = null; setPlTokPos(plA, tokA, sqB); setPlTokPos(plB, tokB, sqA); if (onDone) onDone(); return; }
      addRing(pA.x, pA.y, "#38bdf8", cw * 1.6, 540); addRing(pB.x, pB.y, "#a855f7", cw * 1.6, 540);
      function tick(now) {
        if (!st || g0 !== gen) return;
        if (rm && document.hidden) { plA.anim = null; plB.anim = null; setPlTokPos(plA, tokA, sqB); setPlTokPos(plB, tokB, sqA); if (onDone) onDone(); return; }
        if (st.paused) { if (pLast) t0 += now - pLast; pLast = now; animFrame(tick); return; }
        if (pLast) { t0 += now - pLast; pLast = 0; }
        var u = Math.max(0, Math.min(1, (now - t0) * api.speed() / MS)), ue = easeIO(u), arc = Math.sin(ue * Math.PI) * cw * 1.1;
        plA.anim = { x: pA.x + (pB.x - pA.x) * ue, y: pA.y + (pB.y - pA.y) * ue - arc, s: 1.12, lift: 0.7, tokIdx: tokA };
        plB.anim = { x: pB.x + (pA.x - pB.x) * ue, y: pB.y + (pA.y - pB.y) * ue + arc * 0.65, s: 1.12, lift: 0.7, tokIdx: tokB };
        if (u < 1) { animFrame(tick); return; }
        plA.anim = null; plB.anim = null;
        setPlTokPos(plA, tokA, sqB); setPlTokPos(plB, tokB, sqA);
        spawnBurst(pB.x, pB.y, [plA.color, "#38bdf8", "#fff"], 16, {}); spawnBurst(pA.x, pA.y, [plB.color, "#c084fc", "#fff"], 16, {});
        if (onDone) onDone();
      }
      animFrame(tick);
    }

    function animateSlitherShift(newSnakes, onDone) {
      if (st) st._camZoom = false; cam.hold = null; inspectFx = null;
      var g0 = gen, cw = cellCenter(1, size).cw, pairs = pairShiftSnakes(SNAKES, newSnakes), lastDust = 0;
      var stg = REDUCE_SL ? 20 : 85, gDur = REDUCE_SL ? 220 : 1080;
      var totalDur = Math.max(gDur, (pairs.length - 1) * stg + gDur);
      var nextMeta = buildNextMeta(pairs);
      if (rm && document.hidden) { slitherFx = null; setSnakeMap(newSnakes, nextMeta); if (onDone) onDone(); return; }
      slitherFx = { t0: performance.now(), dur: totalDur, stagger: stg, glideDur: gDur, pairs: pairs, next: newSnakes };
      playSfx("snake"); vibrate([24, 30, 38, 26, 22]);
      flashBoard("245,158,11", 0.34, 780);
      popText("🐍 SNAKES SHIFTED!", size / 2, (sizeH || boardH(size)) * 0.45, "#fde047", cw * 0.66, 1350);
      for (var i = 0; i < pairs.length; i++) {
        var oc = cellCenter(pairs[i].ok, size);
        addRing(oc.x, oc.y, snCol(pairs[i].si, pairs[i].meta), cw * 1.15, 480);
      }
      kickLoop();
      var pLast = 0;
      function tick(now) {
        if (!st || g0 !== gen || !slitherFx) { slitherFx = null; return; }
        if (rm && document.hidden) { slitherFx = null; setSnakeMap(newSnakes, nextMeta); if (onDone) onDone(); return; }
        if (st.paused) { if (pLast) slitherFx.t0 += now - pLast; pLast = now; animFrame(tick); return; }
        if (pLast) { slitherFx.t0 += now - pLast; pLast = 0; }
        var el = (now - slitherFx.t0) * api.speed();
        if (!REDUCE_SL && !lowFx && now - lastDust > 90) {
          lastDust = now;
          for (var j = 0; j < pairs.length; j += 2) {
            var puJ = Math.max(0, Math.min(1, (el - j * stg) / gDur));
            var of0 = cellCenter(pairs[j].ok, size), nf0 = cellCenter(pairs[j].nk, size), eu = easeIO(puJ);
            spawnBurst(of0.x + (nf0.x - of0.x) * eu, of0.y + (nf0.y - of0.y) * eu, [snCol(pairs[j].si, pairs[j].meta), "#fde047"], 2, { sp: 0.3, spr: 1.0, g: 0.02, sz: 1.6, szr: 1.4, d: 0.05 });
          }
        }
        if (el < totalDur) { animFrame(tick); return; }
        slitherFx = null;
        setSnakeMap(newSnakes, nextMeta);
        for (var k = 0; k < snakeKeys.length; k++) {
          var nc = cellCenter(snakeKeys[k], size);
          addRing(nc.x, nc.y, "#fca5a5", cw * 1.15, 520);
        }
        drawFrame();
        if (onDone) onDone();
      }
      animFrame(tick);
    }

    function animateStaggeredSlither(newSnakes, movedPairs, label, onDone) {
      if (st) st._camZoom = false; cam.hold = null; inspectFx = null;
      if (!movedPairs || !movedPairs.length) { animateSlitherShift(newSnakes, onDone); return; }
      var g0 = gen, cw = cellCenter(1, size).cw, sh0 = sizeH || boardH(size);
      var stg = REDUCE_SL ? 40 : 300, gDur = REDUCE_SL ? 180 : 940;
      var totalDur = (movedPairs.length - 1) * stg + gDur;
      var nextMeta = buildNextMeta(movedPairs);
      if (rm && document.hidden) { slitherFx = null; setSnakeMap(newSnakes, nextMeta); if (onDone) onDone(); return; }
      var mKeys = {}, started = [], landed = [], lastDust = 0, i;
      for (i = 0; i < movedPairs.length; i++) {
        mKeys[movedPairs[i].ok] = 1;
        if (!movedPairs[i].meta) movedPairs[i].meta = snakeMeta[movedPairs[i].ok] || { id: nextSnUid++, colIdx: movedPairs[i].si, spcIdx: movedPairs[i].si };
      }
      slitherFx = { t0: performance.now(), dur: totalDur, stagger: stg, glideDur: gDur, pairs: movedPairs, movingKeys: mKeys, next: newSnakes };
      flashBoard("245,158,11", 0.3, 720);
      popText(label || ("🐍 " + movedPairs.length + " SNAKE" + (movedPairs.length > 1 ? "S" : "") + " GLIDE!"), size / 2, sh0 * 0.44, "#fde047", cw * 0.58, 1450);
      kickLoop();
      var pLast = 0;
      function tick(now) {
        if (!st || g0 !== gen || !slitherFx) { slitherFx = null; return; }
        if (rm && document.hidden) { slitherFx = null; setSnakeMap(newSnakes, nextMeta); if (onDone) onDone(); return; }
        if (st.paused) { if (pLast) slitherFx.t0 += now - pLast; pLast = now; animFrame(tick); return; }
        if (pLast) { slitherFx.t0 += now - pLast; pLast = 0; }
        var el = (now - slitherFx.t0) * api.speed();
        for (i = 0; i < movedPairs.length; i++) {
          var pr = movedPairs[i], pu = (el - i * stg) / gDur, pCol = snCol(pr.si, pr.meta);
          if (pu >= 0 && !started[i]) {
            started[i] = 1;
            var oc = cellCenter(pr.ok, size);
            addRing(oc.x, oc.y, pCol, cw * 1.35, 500);
            playSfx("snake", slPan(oc.x, oc.y, -0.35)); vibrate([18, 22, 24]);
          }
          if (pu >= 1 && !landed[i]) {
            landed[i] = 1;
            var nc = cellCenter(pr.nk, size);
            addRing(nc.x, nc.y, "#fca5a5", cw * 1.3, 540);
            spawnBurst(nc.x, nc.y, [pCol, "#fde047", "#ffffff"], 14, { sp: 0.7, spr: 2.1, g: 0.03, sz: 1.6, szr: 1.4, d: 0.05 });
          }
          if (!REDUCE_SL && !lowFx && pu > 0 && pu < 1 && now - lastDust > 75) {
            var of0 = cellCenter(pr.ok, size), nf0 = cellCenter(pr.nk, size), eu = easeIO(pu);
            spawnBurst(of0.x + (nf0.x - of0.x) * eu, of0.y + (nf0.y - of0.y) * eu, [pCol, "#fde047"], 2, { sp: 0.25, spr: 0.9, g: 0.02, sz: 1.5, szr: 1.3, d: 0.055 });
          }
        }
        if (now - lastDust > 75) lastDust = now;
        if (el < totalDur) { animFrame(tick); return; }
        slitherFx = null;
        setSnakeMap(newSnakes, nextMeta);
        drawFrame();
        if (onDone) onDone();
      }
      animFrame(tick);
    }

    var slBusyWatchT = 0;
    function slHasActiveAnims() {
      return !!(st && (slitherFx || biteFx || fluteFx || (st.players && st.players.some(function (p) { return !!(p && p.anim); }))));
    }
    function rmUpdate(up, tries, kind, seqOverride) {
      if (!rm || !rm.F || !rm.ref) return;
      var ref0 = rm.ref, code0 = rm.code, left = tries == null ? 2 : tries;
      var seq = seqOverride || (rm._txSeq = (rm._txSeq || 0) + 1);
      if (!seqOverride && kind === "state") rm._stateSeq = seq;
      rm.F.updateDoc(ref0, up).catch(function () {
        if (left > 0 && rm && rm.code === code0) {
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
        if (slHasActiveAnims()) { scheduleSyncWatch(syncId, 1600); return; }
        st.waitSyncId = 0; st._waitAt = 0;
        reconcileOnlineSl(true);
        updateHUD();
      }, ms || 7500);
    }
    function armBusyWatch() {
      clearTimeout(slBusyWatchT); slBusyWatchT = 0;
      if (!st || !st.busy || st.winner || st.paused) return;
      st._busyAt = Date.now();
      var g0 = gen, waitMs = rm ? 7000 : 9500;
      slBusyWatchT = setTimeout(function () {
        slBusyWatchT = 0;
        if (!st || g0 !== gen || st.winner || st.paused || !st.busy || st.pendingNudge || st.awaitTok || st.pendingSwap) return;
        if (slHasActiveAnims()) { armBusyWatch(); return; }
        st.busy = false; st.waitSyncId = 0; st._waitAt = 0; st._busyAt = 0;
        if (rm) { clearTimeout(rm.syncT); reconcileOnlineSl(true); }
        updateHUD(); drawFrame(); kickLoop();
      }, waitMs);
    }
    function checkBusyRecovery() {
      if (!st || st.winner || st.paused) return;
      if (st.busy && !st.pendingNudge && !st.awaitTok && !st.pendingSwap && st._busyAt && (Date.now() - st._busyAt) > (rm ? 6000 : 9000)) {
        if (!slHasActiveAnims()) {
          st.busy = false; st.waitSyncId = 0; st._waitAt = 0; st._busyAt = 0;
          if (rm) { clearTimeout(rm.syncT); reconcileOnlineSl(true); }
        }
      } else if (rm && !st.busy && st.waitSyncId && st._waitAt && (Date.now() - st._waitAt) > 3500) {
        st.waitSyncId = 0; st._waitAt = 0;
        clearTimeout(rm.syncT); reconcileOnlineSl(true);
      }
    }
    function pushOnlineState(nextTurn, winnerIdx, msg, shiftedSnakes, egMeta) {
      if (!rm || !st) return;
      var positions = st.players.map(function (p) { return p.pos; });
      var up = {
        "sl.positions": positions,
        "sl.poisons": st.players.map(function (p) { return p.poison | 0; }),
        "sl.turn": nextTurn,
        "sl.dice": st.dice,
        "sl.rollId": st.rollId,
        "sl.turnCount": st.turnCount || 0,
        "sl.shiftsDone": st.shiftsDone || 0,
        "sl.egStage": st.egStage || 0,
        "sl.msg": msg
      };
      if (st.onlineCards) {
        up["sl.cards"] = st.players.map(function (p) { var cc = p.cards || {}; return { gold: cc.gold | 0, shield: cc.shield | 0, nudge: cc.nudge | 0, flute: cc.flute | 0, trap: cc.trap | 0 }; });
        up["sl.shields"] = st.players.map(function (p) { return p.shield | 0; });
        up["sl.flutes"] = st.players.map(function (p) { return p.flute | 0; });
        up["sl.traps"] = (st.traps || []).slice();
      }
      if (st.cratesOn) up["sl.crates"] = (st.crates || []).slice();
      if (st.coinsOn) { up["sl.coins"] = (st.coins || []).slice(); up["sl.plCoins"] = st.players.map(function (p) { return p.coins | 0; }); }
      if (st.survival) { up["sl.hearts"] = st.players.map(function (p) { return p.hearts != null ? (p.hearts | 0) : 3; }); up["sl.eliminated"] = st.players.map(function (p) { return !!p.eliminated; }); }
      if (st.snakeEggs) { up["sl.eggs"] = (st.eggs || []).map(function (e) { return { sq: e.sq, ttl: e.ttl }; }); }
      if (shiftedSnakes) {
        up["sl.snakes"] = shiftedSnakes;
        up["sl.snakeMeta"] = JSON.parse(JSON.stringify(snakeMeta));
        up["sl.shiftId"] = st.shiftId || Date.now();
        up["sl.egMoved"] = (egMeta && egMeta.moved) ? egMeta.moved : null;
        up["sl.egLabel"] = (egMeta && egMeta.label) ? egMeta.label : "";
      }
      if (winnerIdx >= 0) { up.status = "finished"; up["sl.winner"] = winnerIdx; if (st.survivalWin) up["sl.survivalWin"] = true; }
      rmUpdate(up, 2, "state");
    }

    /* a remote player's move: dice roll, then walk. Moves that arrive while one is still playing are queued (rm.pending) */
    function playRemoteMove(mv) {
      var a = mv.by, pl = st && st.players[a];
      if (!pl || !rm || pl.uid === rm.uid) return;
      st.turn = a; st.busy = true; st.dice = mv.val; pl.lastDice = mv.val;
      st.waitSyncId = mv.id || 0; st._waitAt = Date.now();
      scheduleSyncWatch(st.waitSyncId, 7500);
      armBusyWatch();
      var rms = document.hidden ? 50 : Math.round(api.dur(620));
      dieVisual(a, mv.val, rms); updateHUD(); playSfx("dice", slCardPan(a));
      later(function () { executeMove(a, mv.val, false); }, rms + 40);
    }

    function slFinShow() { if (!st || !host || view !== "game") return; st.finPanel = true; var w = q(".bg-cv-wrap", host); if (w && !q(".lx-fin", w)) w.appendChild(finPanel("sl", st)); }
    function slFinContinue() {
      if (!st || !st.order || !st.order.length) return;
      var w = q(".lx-fin", host); if (w) w.remove();
      var nb = q(".lx-nudge-bar", host); if (nb) nb.remove();
      gen++; clearTimeout(slNudgeT); slNudgeT = 0; clearTimeout(slBusyWatchT); slBusyWatchT = 0; fx.celebrate = null; fx.victory = null; slCastFxs = []; cam.hold = null; st._camZoom = false;
      var pl = st.order[st.order.length - 1]; st.finPanel = false; st.winner = null; st.busy = false; st.bonusAuto = false; st.force = 0; st.nudgeArmed = false; st.pendingNudge = null; st.awaitTok = null; st.pendingSwap = null;
      st.turn = finNext(st, st.players.indexOf(pl)); setMsg(turnTxt(st.players[st.turn].name));
      slSaveGame(); updateHUD(); drawFrame(); kickLoop(); maybeBot();
    }
    function slFinEnd() { if (!st) return; st.finPanel = false; slNudge(-1); view = "result"; render(); }

    var slPilotT = 0, slPilotKey = "", slNudgeT = 0;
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
    function slCardsOn() { return !!(powerCardsOn() && (!rm || (st && st.onlineCards))); }
    function slSnakeWithShield(pl) {
      if (!slCardsOn() || !pl || !pl.cards || !(pl.cards.shield > 0) || pl.shield > 0) return false;
      var ps = activeTokPositions(pl);
      for (var pi = 0; pi < ps.length; pi++) {
        for (var d = 1; d <= 6; d++) {
          var dest = slLandingTile(ps[pi], slEffectiveRoll(pl, d));
          if (dest !== ps[pi] && SNAKES[dest]) return true;
        }
      }
      return false;
    }
    var slTimer = makeTurnTimer({
      getCard: function (i) { return host ? q("#sl-chip-" + i, host) : null; },
      isPaused: function () {
        if (!rm && (document.hidden || (st && st.paused) || (C.root && C.root.querySelector(".ag-wrap.ag-peek-cz")) || document.getElementById("ag-rules-modal") || document.getElementById("ag-badge-modal") || document.getElementById("ag-qchat-drawer") || document.getElementById("ag-card-drawer"))) return true;
        return !st || st.busy || !!st.winner || !!st.finPanel || !!st.pendingNudge || !!st.awaitTok || !!st.pendingSwap;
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
      if (!st || st.paused || st.busy || st.winner || st.finPanel || !canRollNow()) {
        clearTimeout(slPilotT); slPilotT = 0; slPilotKey = "";
        return;
      }
      var pl = st.players[st.turn], local = slIsLocal(), pilot = slIsPilot();
      if (!pilot && !(autoModeNow(local) === "smart" && st.bonusAuto && !slSnakeWithShield(pl))) {
        clearTimeout(slPilotT); slPilotT = 0; slPilotKey = "";
        return;
      }
      var sk = st.turn + "|" + (st.rollId || 0) + "|" + (st.turnCount || 0) + "|" + (st.bonusAuto ? 1 : 0) + "|" + (pilot ? "p" : "s");
      if (slPilotT && slPilotKey === sk) return;
      clearTimeout(slPilotT); slPilotKey = sk;
      if (pilot) {
        slPilotT = later(function () { slPilotT = 0; slPilotKey = ""; if (st && !st.busy && !st.winner && canRollNow() && slIsPilot()) rollDice("pilot"); }, api.dur(620));
      } else {
        slPilotT = later(function () {
          slPilotT = 0; slPilotKey = "";
          if (!st || st.busy || st.winner || !canRollNow() || autoModeNow(slIsLocal()) !== "smart") return;
          st.bonusAuto = false;
          if (size) popText("⚡ BONUS ROLL", size / 2, (sizeH || boardH(size)) * 0.46, "#fde047", size * 0.048, 720, false, true, "minor");
          rollDice("bonus");
        }, api.dur(580));
      }
    }

    var SL_SAVE_KEY = "iti_sl_save_v1";
    function slSaveGame() {
      if (rm || !st || st.showcase || st.winner || view !== "game" || (st.busy && !st.pendingNudge)) return;
      var pnActor = st.pendingNudge ? st.pendingNudge.actor : -1;
      saveJsonLS(SL_SAVE_KEY, {
        mode: cfg.mode, tournKey: st.tournKey || "", seed: st.seed || "", diff: curDiff, sprint: curMax === 50, fog: !!st.fog, finishRule: st.finishRule || "exact", weather: st.weather || "clear", twin: !!st.twin, coinsOn: !!st.coinsOn, coins: (st.coins || []).slice(), swapsOn: !!st.swapsOn, swaps: (st.swaps || []).slice(), goldLadder: st.goldLadder || 0, venom: !!st.venom, escalation: !!st.escalation, shrink: !!st.shrink, shrunk: !!st.shrunk, survival: !!st.survival, snakeEggs: !!st.snakeEggs, faceToFace: !!st.faceToFace, eggs: (st.eggs || []).map(function (e) { return { sq: e.sq, ttl: e.ttl }; }), traps: (st.traps || []).slice(), egSlither: !!st.egSlither, egStage: st.egStage || 0, mapTag: curMapTag || "", count: st.players.length,
        players: st.players.map(function (p, idx) {
          var c0 = p.cards ? { gold: p.cards.gold | 0, shield: p.cards.shield | 0, nudge: (p.cards.nudge | 0) + (idx === pnActor ? 1 : 0), flute: p.cards.flute | 0, trap: p.cards.trap | 0 } : { gold: 0, shield: 0, nudge: idx === pnActor ? 1 : 0, flute: 0, trap: 0 };
          return { bid: p.bid != null ? p.bid : null, name: p.name, badge: p.badge || "", color: p.color, piece: p.piece || "", avatar: p.avatar || "", trail: p.trail || "", pos: p.pos, tokens: p.tokens ? p.tokens.slice() : null, coins: p.coins | 0, poison: p.poison | 0, flute: p.flute | 0, goldClimb: p.goldClimb | 0, hearts: p.hearts != null ? (p.hearts | 0) : 3, eliminated: !!p.eliminated, bot: !!p.bot, shield: p.shield | 0, done: !!p.done, pilot: !!p.pilot, near: !!p.near, lastDice: p.lastDice || 1, cards: c0 };
        }),
        turn: st.turn, dice: st.dice, force: st.force || 0, nudgeArmed: pnActor >= 0 ? false : !!st.nudgeArmed,
        turnCount: st.turnCount || 0, shiftsDone: st.shiftsDone || 0, maxShifts: st.maxShifts || 0, shiftEvery: st.shiftEvery || 999, shiftFreq: st.shiftFreq || cfg.shiftFreq || "normal",
        ladders: cloneSnakes(LADDERS), snakes: cloneSnakes(SNAKES), snakeMeta: JSON.parse(JSON.stringify(snakeMeta)), cratesOn: !!st.cratesOn, crates: (st.crates || []).slice(), stats: st.stats || [], t0: st.t0 || Date.now(),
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
      gen++; clearTimeout(diceT); clearTimeout(botT); slTimer.stop(); clearTimeout(slPilotT); clearTimeout(slBusyWatchT); slBusyWatchT = 0; rm = null; lookEnd();
      cfg.mode = sv.mode || "ai"; cfg.diff = DIFFS[sv.diff] ? sv.diff : "easy"; cfg.sprint = !!sv.sprint; cfg.fog = !!sv.fog; cfg.finishRule = sv.finishRule || "exact"; cfg.crates = !!sv.cratesOn; cfg.weather = sv.weather || "clear"; cfg.twin = !!sv.twin; cfg.coins = !!sv.coinsOn; cfg.swaps = !!sv.swapsOn; cfg.goldLadder = !!sv.goldLadder; cfg.venom = !!sv.venom; cfg.escalation = !!sv.escalation; cfg.shrink = !!sv.shrink; cfg.survival = !!sv.survival; cfg.snakeEggs = !!sv.snakeEggs; cfg.faceToFace = !!sv.faceToFace; cfg.shiftFreq = sv.shiftFreq || "normal"; if (sv.egSlither != null && cfg.egSlither) cfg.egSlither[cfg.diff] = !!sv.egSlither; cfg.count = sv.players.length; sv.players.forEach(function (sp0, si0) { if (si0 < 4) { cfg.names[si0] = sp0.name || cfg.names[si0]; if (cfg.mode === "local") cfg.localBots[si0] = !!sp0.bot; } });
      applyLayout(cfg.diff, { sprint: !!sv.sprint, ladders: sv.ladders, snakes: sv.snakes, snakeMeta: sv.snakeMeta, mapTag: sv.mapTag || "" });
      var pls = sv.players.map(function (p) {
        var c = p.cards || {};
        return { bid: p.bid != null ? p.bid : undefined, name: p.name, badge: p.badge || "", color: p.color, piece: p.piece || "", avatar: p.avatar || "", trail: p.trail || "", pos: p.pos || 1, tokens: Array.isArray(p.tokens) ? p.tokens.slice() : (sv.twin ? [p.pos || 1, p.pos || 1] : null), coins: p.coins | 0, poison: p.poison | 0, flute: p.flute | 0, goldClimb: p.goldClimb | 0, hearts: p.hearts != null ? (p.hearts | 0) : 3, eliminated: !!p.eliminated, bot: !!p.bot, anim: null, shield: p.shield | 0, done: !!p.done, pilot: !!p.pilot, near: !!p.near, lastDice: p.lastDice || 1, cards: { gold: c.gold | 0, shield: c.shield | 0, nudge: c.nudge | 0, flute: c.flute | 0, trap: c.trap | 0 } };
      });
      var ord = (sv.order || []).map(function (i) { return pls[i]; }).filter(Boolean);
      st = {
        players: pls, tournKey: sv.tournKey || "", seed: sv.seed || "", rng: sv.seed ? makeMatchRng(sv.seed) : null, fog: !!sv.fog, finishRule: sv.finishRule || "exact", weather: sv.weather || "clear", twin: !!sv.twin, coinsOn: !!sv.coinsOn, coins: Array.isArray(sv.coins) ? sv.coins.slice() : [], swapsOn: !!sv.swapsOn, swaps: Array.isArray(sv.swaps) ? sv.swaps.slice() : [], goldLadder: sv.goldLadder || 0, venom: !!sv.venom, escalation: !!sv.escalation, shrink: !!sv.shrink, shrunk: !!sv.shrunk, survival: !!sv.survival, snakeEggs: !!sv.snakeEggs, faceToFace: !!sv.faceToFace, eggs: Array.isArray(sv.eggs) ? sv.eggs.map(function (e) { return { sq: e.sq, ttl: e.ttl }; }) : [], traps: Array.isArray(sv.traps) ? sv.traps.slice() : [], egSlither: !!sv.egSlither, egStage: sv.egStage || 0, stats: sv.stats || [], t0: sv.t0 || Date.now(), force: sv.force || 0, nudgeArmed: !!sv.nudgeArmed,
        turn: Math.min(sv.turn || 0, pls.length - 1), dice: sv.dice || 6, rollId: 0,
        turnCount: sv.turnCount || 0, shiftsDone: sv.shiftsDone || 0, maxShifts: sv.maxShifts || 0, shiftFreq: sv.shiftFreq || "normal", shiftEvery: sv.shiftEvery || calcShiftEvery(curDiff, pls.length, sv.shiftFreq || "normal"),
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
      var fLeftS = Array.isArray(d.sl.leftUids) ? d.sl.leftUids : [];
      st.forfeitEnd = d.endReason === "forfeit";
      st.survivalWin = !!d.sl.survivalWin;
      if (d.sl.survival != null) st.survival = !!d.sl.survival;
      st.players.forEach(function (p, i) {
        if (d.sl.positions[i]) p.pos = d.sl.positions[i];
        if (Array.isArray(d.sl.hearts) && d.sl.hearts[i] != null) p.hearts = d.sl.hearts[i] | 0;
        if (Array.isArray(d.sl.eliminated) && d.sl.eliminated[i] != null) { p.eliminated = !!d.sl.eliminated[i]; if (p.eliminated) p.done = true; }
        if ((d.players && d.players[p.uid] && d.players[p.uid].left) || fLeftS.indexOf(p.uid) >= 0) { p.left = true; p.done = true; }
      });
      st.winner = st.players[wIdx] || st.players[0];
      st.busy = false;
      view = "result"; render();
    }
    function reconcileOnlineSl(force) {
      if (!rm || !st || st.winner) return;
      if (!force && (st.busy || (rm.pendingShifts && rm.pendingShifts.length) || (rm.pending && rm.pending.length))) return;
      var d = rm.data, sl = d && d.sl;
      if (!d || d.status !== "playing" || !sl) return;
      if (!force && (sl.rollId || 0) < (rm.lastRollId || 0) && (sl.turnCount || 0) <= (st.turnCount || 0)) return;
      if (force) {
        gen++; clearTimeout(diceT); clearTimeout(slNudgeT); slNudgeT = 0; clearTimeout(slBusyWatchT); slBusyWatchT = 0;
        clearTimeout(slPilotT); slPilotT = 0; slPilotKey = "";
        st.players.forEach(function (p0) { p0.anim = null; });
        biteFx = null; fluteFx = null; slitherFx = null;
        st.busy = false; st._busyAt = 0; st.pendingNudge = null; st.awaitTok = null; st.pendingSwap = null;
        var oldNbF = host && q(".lx-nudge-bar", host); if (oldNbF) oldNbF.remove();
      }
      if (st.waitSyncId && (force || (sl.rollId || 0) >= st.waitSyncId || (sl.turnCount || 0) > (st.turnCount || 0))) { st.waitSyncId = 0; st._waitAt = 0; clearTimeout(rm.syncT); }
      st.turn = sl.turn;
      if (sl.turnCount != null) st.turnCount = sl.turnCount;
      st.players.forEach(function (p, i) {
        if (sl.positions && sl.positions[i]) p.pos = sl.positions[i];
        if (Array.isArray(sl.poisons) && sl.poisons[i] != null) p.poison = sl.poisons[i] | 0;
        if (st.onlineCards && Array.isArray(sl.cards) && sl.cards[i]) p.cards = { gold: sl.cards[i].gold | 0, shield: sl.cards[i].shield | 0, nudge: sl.cards[i].nudge | 0, flute: sl.cards[i].flute | 0, trap: sl.cards[i].trap | 0 };
        if (st.onlineCards && Array.isArray(sl.shields) && sl.shields[i] != null) p.shield = sl.shields[i] | 0;
        if (st.onlineCards && Array.isArray(sl.flutes) && sl.flutes[i] != null) p.flute = sl.flutes[i] | 0;
        if (st.coinsOn && Array.isArray(sl.plCoins) && sl.plCoins[i] != null) p.coins = sl.plCoins[i] | 0;
        if (st.survival && Array.isArray(sl.hearts) && sl.hearts[i] != null) p.hearts = sl.hearts[i] | 0;
        if (st.survival && Array.isArray(sl.eliminated) && sl.eliminated[i] != null) { p.eliminated = !!sl.eliminated[i]; if (p.eliminated) p.done = true; }
      });
      if (st.onlineCards && Array.isArray(sl.traps)) st.traps = sl.traps.slice();
      if (st.cratesOn && Array.isArray(sl.crates)) st.crates = sl.crates.slice();
      if (st.coinsOn && Array.isArray(sl.coins)) st.coins = sl.coins.slice();
      if (st.snakeEggs && Array.isArray(sl.eggs)) st.eggs = sl.eggs.map(function (e) { return { sq: e.sq, ttl: e.ttl }; });
      if (sl.msg) setMsg(sl.msg);
      updateHUD(); drawFrame();
    }
    function continueAfterTurn(isActor) {
      if (!st || st.winner) return;
      clearTimeout(slBusyWatchT); slBusyWatchT = 0;
      st.busy = false; st._busyAt = 0;
      if (!isActor && rm && st.waitSyncId && rm.data && rm.data.sl && ((rm.data.sl.rollId || 0) >= st.waitSyncId || (rm.data.sl.turnCount || 0) > (st.turnCount || 0))) {
        st.waitSyncId = 0; st._waitAt = 0; clearTimeout(rm.syncT);
      } else if (!isActor && rm && st.waitSyncId) {
        scheduleSyncWatch(st.waitSyncId, 1800);
      }
      if (rm && rm.pendingFinish) {
        var pf0 = rm.pendingFinish; rm.pendingFinish = null;
        applyOnlineFinish(pf0);
        return;
      }
      slSaveGame();
      if (rm && rm.pendingShifts && rm.pendingShifts.length) {
        var ps0 = rm.pendingShifts.shift();
        if (ps0.msg) setMsg(ps0.msg);
        st.busy = true; armBusyWatch(); updateHUD();
        if (ps0.moved && ps0.moved.length) animateStaggeredSlither(ps0.snakes, ps0.moved, ps0.label, function () { continueAfterTurn(false); });
        else animateSlitherShift(ps0.snakes || ps0, function () { continueAfterTurn(false); });
        return;
      }
      if (rm && rm.pending && rm.pending.length) {
        var nmv = rm.pending.shift(); playRemoteMove(nmv);
        return;
      }
      if (rm && !isActor) {
        reconcileOnlineSl(false);
      }
      updateHUD();
      if (!rm) maybeBot();
    }

    function finishTurn(rolledSix, isActor, bonusSrc) {
      if (!st || st.winner) return;
      st._shWarned = false; st._camZoom = false;
      st.bonusAuto = !!(rolledSix && (!rm || isActor));
      var nextTurn = rolledSix ? st.turn : finNext(st, st.turn);
      if (!rolledSix) {
        st.turnCount = (st.turnCount || 0) + 1;
        if (st.traps && st.traps.length) {
          for (var tiD = st.traps.length - 1; tiD >= 0; tiD--) {
            if (st.traps[tiD].owner === st.turn) {
              st.traps[tiD].ttl--;
              if (st.traps[tiD].ttl <= 0) st.traps.splice(tiD, 1);
            }
          }
        }
        if ((!rm || isActor) && st.coinsOn && st.coins && st.coins.length < 3 && st.turnCount % 4 === 0) {
          st.coins = slSpawnCoins(st.coins, st.players, curMax === 50 ? 5 : 6);
        }
        if ((!rm || isActor) && st.cratesOn && st.crates && st.crates.length < 3 && st.turnCount % 5 === 0) {
          var beforeL = st.crates.length;
          st.crates = slSpawnCrates(st.crates, st.players, Math.min(3, beforeL + 1));
          if (st.crates.length > beforeL && size) {
            var ncPt = cellCenter(st.crates[st.crates.length - 1], size);
            addRing(ncPt.x, ncPt.y, "#c084fc", ncPt.cw * 1.4, 560);
          }
        }
        var boardUp = null;
        if (st.snakeEggs && (!rm || isActor)) {
          st.eggs = st.eggs || [];
          var hatchedSqs = [];
          for (var egT = st.eggs.length - 1; egT >= 0; egT--) {
            st.eggs[egT].ttl--;
            if (st.eggs[egT].ttl <= 0) {
              var hSqE = st.eggs.splice(egT, 1)[0].sq;
              var hTailE = slHatchEgg(hSqE);
              if (hTailE > 0) {
                hatchedSqs.push(hSqE);
                if (size) {
                  var hPtE = cellCenter(hSqE, size);
                  addRing(hPtE.x, hPtE.y, "#ef4444", hPtE.cw * 2.1, 680);
                  spawnBurst(hPtE.x, hPtE.y, ["#4ade80", "#ef4444", "#fde047"], 24, { sp: 1.5, spr: 3.2, g: 0.04 });
                }
              }
            }
          }
          if (hatchedSqs.length) {
            if (size) {
              popText("🐍 EGG HATCHED AT " + hatchedSqs.join(", ") + "!", size / 2, (sizeH || boardH(size)) * 0.34, "#fca5a5", size * 0.052, 1550, true, true);
              flashBoard("239,68,68", 0.34, 620); playSfx("bite"); playSfx("snake"); vibrate("capture");
            }
            if (rm && isActor) {
              boardUp = boardUp || {};
              boardUp["sl.eggHatched"] = hatchedSqs[0];
            }
          }
          var eggCap = curMax === 50 ? 1 : 2;
          if (st.eggs.length < eggCap && st.turnCount % 4 === 0) {
            var prevE = st.eggs.length;
            st.eggs = slSpawnEggs(st.eggs, st.players, eggCap);
            if (st.eggs.length > prevE && size) {
              var nePt = cellCenter(st.eggs[st.eggs.length - 1].sq, size);
              addRing(nePt.x, nePt.y, "#4ade80", nePt.cw * 1.5, 560);
            }
          }
        }
        if (st.escalation && (!rm || isActor) && st.turnCount > 0 && st.turnCount % 10 === 0) {
          var lKs = Object.keys(LADDERS).map(Number);
          if (lKs.length > 1) {
            var remL = lKs[Math.floor(Math.random() * lKs.length)];
            delete LADDERS[remL];
            if (st.goldLadder === remL) st.goldLadder = pickGoldLadder();
          }
          var occE = slOccupiedSet(st.players, []), eCands = [], ex;
          for (ex = curMax === 50 ? 15 : 22; ex <= curMax - 2; ex++) if (!occE[ex]) eCands.push(ex);
          if (eCands.length) {
            var newH = eCands[Math.floor(Math.random() * eCands.length)];
            var hRowE = Math.floor((newH - 1) / 10), tCands = [];
            for (ex = Math.max(2, newH - (curMax === 50 ? 18 : 28)); ex <= newH - 7; ex++) {
              if (!occE[ex] && Math.floor((ex - 1) / 10) < hRowE) tCands.push(ex);
            }
            if (tCands.length) {
              var newT = tCands[Math.floor(Math.random() * tCands.length)];
              var nMapE = cloneSnakes(SNAKES); nMapE[newH] = newT;
              setSnakeMap(nMapE);
            }
          }
          offKey = "";
          if (size) {
            popText("🌋 ESCALATION! -1 🪜  +1 🐍", size / 2, (sizeH || boardH(size)) * 0.32, "#fb923c", size * 0.05, 1500, true, true);
            flashBoard("249,115,22", 0.34, 650); playSfx("danger");
          }
          if (rm && isActor) {
            boardUp = boardUp || {};
            boardUp["sl.ladders"] = cloneSnakes(LADDERS);
            boardUp["sl.goldLadder"] = st.goldLadder || 0;
          }
        }
        var shrinkAt = curMax === 50 ? 18 : 30;
        if (st.shrink && !st.shrunk && (!rm || isActor) && st.turnCount >= shrinkAt) {
          st.shrunk = true;
          var cutSq = curMax === 50 ? 18 : 35, keptS = {}, removedAny = false, skC;
          for (skC in SNAKES) {
            if (+skC >= cutSq) keptS[+skC] = SNAKES[skC];
            else removedAny = true;
          }
          if (removedAny && Object.keys(keptS).length) setSnakeMap(keptS);
          if (size) {
            popText("🔥 SUDDEN-DEATH SHRINK!", size / 2, (sizeH || boardH(size)) * 0.38, "#fca5a5", size * 0.056, 1650, true, true);
            flashBoard("239,68,68", 0.42, 760); playSfx("danger"); playCrowd("gasp");
          }
          if (rm && isActor) {
            boardUp = boardUp || {};
            boardUp["sl.shrunk"] = true;
          }
        }
        if (boardUp && rm && isActor) {
          st.boardRev = Math.max((st.boardRev || 0) + 1, Date.now());
          boardUp["sl.boardRev"] = st.boardRev;
          boardUp["sl.snakes"] = cloneSnakes(SNAKES);
          boardUp["sl.snakeMeta"] = JSON.parse(JSON.stringify(snakeMeta));
          if (st.snakeEggs) boardUp["sl.eggs"] = (st.eggs || []).map(function (e) { return { sq: e.sq, ttl: e.ttl }; });
          if (!("sl.eggHatched" in boardUp)) boardUp["sl.eggHatched"] = null;
          rmUpdate(boardUp, 2, "board");
        }
      }
      var prevTurn = st.turn;
      var notifyTurnHandoff = function () {
        if (!st || st.winner || rolledSix || prevTurn === nextTurn) return;
        var np = st.players[nextTurn]; if (!np) return;
        var isMyTurnS = rm ? (!rm.spectator && np.uid === rm.uid) : !np.bot;
        if (isMyTurnS) { playSfx("turn", slCardPan(nextTurn)); vibrate("turn"); }
        if (slIsLocal() && !np.bot && !np.pilot) {
          var topFlipS = !!(st.faceToFace && host && q("#sl-chip-" + nextTurn, host) && q("#sl-chip-" + nextTurn, host).closest(".lx-tcell"));
          showHandoffBanner(q(".bg-cv-wrap", host), np.name, np.color, topFlipS);
        }
      };
      var shouldShift = !rolledSix && (!rm || isActor) && st.maxShifts > 0 && st.shiftsDone < st.maxShifts && st.turnCount > 0 && (st.turnCount % st.shiftEvery === 0);
      var runPeriodicShift = function () {
        st.busy = true;
        st.shiftsDone++;
        st.shiftId = Date.now();
        var nextSnakes = buildShiftedSnakes(curDiff, SNAKES, st.players);
        var sMsg = "🐍 Snakes slithered! " + turnTxt(st.players[nextTurn].name);
        st.turn = nextTurn;
        setMsg(sMsg);
        if (rm && isActor) pushOnlineState(nextTurn, -1, sMsg, nextSnakes);
        updateHUD();
        animateSlitherShift(nextSnakes, function () { notifyTurnHandoff(); continueAfterTurn(isActor); });
      };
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
            animateStaggeredSlither(egRes.next, egRes.moved, egLbl, function () {
              if (shouldShift) runPeriodicShift();
              else { notifyTurnHandoff(); continueAfterTurn(isActor); }
            });
            return;
          }
        }
      }
      if (shouldShift) {
        runPeriodicShift();
        return;
      }
      var nearEgTh = nearEgSlither();
      var msg = rolledSix ? (bonusSrc === "crate" ? (st.players[st.turn].name + " gets a bonus roll!") : (st.players[st.turn].name + " rolled 6! Roll again")) : turnTxt(st.players[nextTurn].name);
      if (isStirring()) {
        msg += " · ⚠️ Snakes stirring!";
        if (size && st._stirAlertT !== st.turnCount) {
          st._stirAlertT = st.turnCount;
          popText("⚠️ SNAKES STIRRING!", size / 2, (sizeH || boardH(size)) * 0.26, "#fbbf24", size * 0.046, 1050, true, true, "minor");
        }
      } else if (nearEgTh > 0) {
        msg += " · 🐍 Slither near " + nearEgTh + "+!";
        if (size && st._egAlertStg !== (st.egStage || 0) + 1) {
          st._egAlertStg = (st.egStage || 0) + 1;
          popText("🐍 SLITHER NEAR " + nearEgTh + "+!", size / 2, (sizeH || boardH(size)) * 0.26, "#fca5a5", size * 0.044, 1050, true, true, "minor");
        }
      }
      st.turn = nextTurn;
      setMsg(msg);
      notifyTurnHandoff();
      if (rm && isActor) pushOnlineState(nextTurn, -1, msg);
      continueAfterTurn(isActor);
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
      return '<div class="arc-prof arc-prof-sl lx-enter" style="animation-delay:.03s">' +
        '<div class="arc-prof-top">' +
          '<div class="arc-lv-badge"><span>LV</span><b>' + lv + '</b></div>' +
          '<div class="arc-prof-meta"><div class="arc-prof-nm">' + SL_TITLES[Math.min(SL_TITLES.length - 1, lv - 1)] + '</div>' +
          '<div class="arc-prof-sub"><span>⚡ ' + L.xp + ' XP · 🏆 ' + L.wins + 'W / ' + L.games + 'G</span>' + (badgeLabelOf(getEquippedBadge()) ? '<span class="lx-lob-badge">' + esc(badgeLabelOf(getEquippedBadge())) + '</span>' : '') + '</div></div>' +
          '<div class="arc-prof-acts"><button type="button" class="arc-pbtn gold" data-sl="lb" title="Weekly Leaderboard">🏆 Ranks</button><button type="button" class="arc-pbtn" data-sl="badges" aria-label="Career Badges" title="Career Badges">🏅<span class="arc-pbtn-lbl"> Badge</span></button><button type="button" class="arc-pbtn" data-sl="history" aria-label="Match History" title="Match History">' + uiIco("pc_history", "📜") + '<span class="arc-pbtn-lbl">History</span></button></div>' +
        '</div>' +
        '<div class="arc-xp-bar"><i style="width:' + pc + '%"></i></div>' +
        (bd.length ? '<div class="arc-badges">' + bd.slice(0, 4).map(function (x) { return '<span>' + x + '</span>'; }).join("") + '</div>' : '') +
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
        var goldMult = (st.players[me] && st.players[me].goldClimb > 0) ? 2 : 1;
        var gain = Math.round((20 + (won ? 50 : 0) + s.ladders * 6 + s.blocked * 10 + s.six * 2) * mult * goldMult);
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
      var scSl = function (i) { var s0 = slStat(i); return s0.ladders * 3 + s0.blocked * 4 + s0.six; };
      var mvpSl = 0; st.players.forEach(function (p, i) { if (scSl(i) > scSl(mvpSl)) mvpSl = i; });
      var h = '<div class="arc-res-card"><div class="arc-res-hd"><span>📊 Match Stats</span><span style="opacity:.8">⏱ ' + Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2) + '</span></div>';
      st.players.forEach(function (p, i) {
        var s = slStat(i), isMvp = scSl(mvpSl) > 0 && i === mvpSl;
        h += '<div class="arc-res-row' + (isMvp ? " mvp" : "") + '"><span style="color:' + p.color + ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0">● ' + esc(p.name) + (isMvp ? '<span class="arc-mvp-tag">⭐ MVP</span>' : '') + '</span><span style="flex:none">🪜 ' + s.ladders + ' &nbsp;🐍 ' + s.snakes + (s.blocked ? ' &nbsp;🛡️ ' + s.blocked : '') + ' &nbsp;🎲 ' + s.six + '</span></div>';
      });
      h += '</div>';
      if (me >= 0) {
        var lv = slLvlOf(life.xp), a = 55 * (lv - 1) * (lv - 1), b = 55 * lv * lv, pc = Math.max(0, Math.min(100, Math.round((life.xp - a) / (b - a) * 100)));
        h += '<div class="arc-res-card"><div class="arc-res-hd"><span>⭐ Lv ' + lv + ' · ' + SL_TITLES[Math.min(SL_TITLES.length - 1, lv - 1)] + '</span>' +
          (st.xpGain || st.lvUp ? '<span class="arc-res-xp">' + (st.xpGain ? '+' + st.xpGain + ' XP' : '') + (st.lvUp ? ' · LEVEL UP! 🎉' : '') + '</span>' : '') + '</div>' +
          '<div class="arc-xp-bar" style="margin-top:0"><i style="width:' + pc + '%"></i></div>' +
          '<div class="arc-res-kpis">' +
          [["Games", life.games], ["Wins", life.wins], ["Ladders", life.ladders], ["Blocked", life.blocked]].map(function (x) { return '<div class="arc-res-kpi"><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join("") + '</div>';
        var bd = slBadges(life);
        if (bd.length) h += '<div class="arc-res-bds">' + bd.map(function (x) { var isN = fresh.indexOf(x) >= 0; return '<span class="arc-res-bd' + (isN ? " new" : "") + '">' + x + (isN ? ' NEW!' : '') + '</span>'; }).join("") + '</div>';
        h += '</div>';
      }
      return h;
    }
    function slFlyCard(x, y, kind, pIdx) {
      if (!size || REDUCE_SL) return;
      var sh0 = sizeH || boardH(size), tx = size * 0.5, ty = sh0 * 1.05;
      try {
        var cardEl = q("#sl-chip-" + pIdx, host), cvRect = cv && cv.getBoundingClientRect();
        if (cardEl && cvRect && cvRect.width > 10) {
          var cr = cardEl.getBoundingClientRect(), isTop = !!cardEl.closest(".lx-tcell");
          tx = Math.max(size * 0.14, Math.min(size * 0.86, ((cr.left + cr.width / 2) - cvRect.left) * (size / cvRect.width)));
          ty = isTop ? -sh0 * 0.06 : sh0 * 1.06;
        }
      } catch (e) { }
      slFxCards.push({ x: x, y: y, tx: tx, ty: ty, kind: kind, t0: performance.now(), dur: 760 });
      kickLoop();
    }
    function slGiveCard(pl, posCell, prefix, quietPop) {
      if (!slCardsOn()) return false;
      var c = pl.cards || (pl.cards = { gold: 0, shield: 0, nudge: 0, flute: 0, trap: 0 });
      if ((c.gold | 0) + (c.shield | 0) + (c.nudge | 0) + (c.flute | 0) + (c.trap | 0) >= 6) return false;
      var r = Math.random(), k = r < 0.24 ? "gold" : (r < 0.48 ? "shield" : (r < 0.72 ? "nudge" : (r < 0.86 ? "flute" : "trap")));
      c[k] = (c[k] | 0) + 1; playSfx("card", posCell ? slSqPan(posCell) : 0); vibrate("card");
      if (posCell && size) {
        var pt = cellCenter(posCell, size);
        if (!quietPop) {
          var nmC = k === "gold" ? "+1 LUCKY 6" : (k === "shield" ? "+1 SHIELD" : (k === "nudge" ? "+1 ±1 NUDGE" : (k === "flute" ? "+1 FLUTE" : "+1 MUD TRAP")));
          var pre = prefix != null ? prefix : (k === "flute" ? "🪈 " : (k === "trap" ? "🟤 " : "🎴 "));
          var col = k === "gold" ? "#fde047" : (k === "shield" ? "#7dd3fc" : (k === "nudge" ? "#c4b5fd" : (k === "flute" ? "#6ee7b7" : "#fde68a")));
          popText(pre + nmC + "!", pt.x, pt.y - pt.cw * 0.85, col, pt.cw * 0.44, 920, false, false, prefix ? "major" : "minor");
        }
        if (!pl.bot && st) slFlyCard(pt.x, pt.y, k, st.players.indexOf(pl));
      }
      return true;
    }
    function slTriggerCardCast(k, pl, pt) {
      if (!size) return;
      var col = k === "gold" ? "#fbbf24" : (k === "nudge" ? "#c084fc" : (k === "flute" ? "#10b981" : (k === "trap" ? "#d97706" : "#38bdf8")));
      var hi  = k === "gold" ? "#fde047" : (k === "nudge" ? "#f5d0fe" : (k === "flute" ? "#a7f3d0" : (k === "trap" ? "#fde68a" : "#7dd3fc")));
      var rgb = k === "gold" ? "251,191,36" : (k === "nudge" ? "168,85,247" : (k === "flute" ? "16,185,129" : (k === "trap" ? "217,119,6" : "56,189,248")));
      var cw0 = pt.cw || size * 0.092;
      if (REDUCE_SL || !cinematicFxOn()) {
        addRing(pt.x, pt.y, hi, cw0 * 1.75, 520);
        spawnBurst(pt.x, pt.y, [col, hi, "#ffffff"], 12, { sp: 1.1, spr: 2.4, g: 0.03 });
        return;
      }
      var sh0 = sizeH || boardH(size), pIdx = st ? st.players.indexOf(pl) : -1, isBot = !!(pl && pl.bot);
      var sx = size * 0.5, sy = sh0 * 1.04, dx = sx, dy = sh0 * 0.96, isTop = false;
      try {
        var cvRect = cv && cv.getBoundingClientRect();
        var btnEl = (slUseFocusDock() ? q('#sl-focus-dock .lx-pcd[data-k="' + k + '"]', host) : null) || (pIdx >= 0 ? (q('#sl-pfoot-' + pIdx + ' .lx-pcd[data-k="' + k + '"]', host) || q('#sl-pfoot-' + pIdx + ' .lx-drw-btn', host)) : null);
        var cardEl = btnEl || (pIdx >= 0 ? q("#sl-chip-" + pIdx, host) : null);
        var sideMode = "";
        if (cardEl && cvRect && cvRect.width > 10) {
          var cr = cardEl.getBoundingClientRect();
          var crCx = ((cr.left + cr.width / 2) - cvRect.left) * (size / cvRect.width);
          var crCy = ((cr.top + cr.height / 2) - cvRect.top) * (sh0 / cvRect.height);
          if (cr.right <= cvRect.left + 14) {
            sideMode = "L"; sx = -size * 0.03; sy = Math.max(sh0 * 0.1, Math.min(sh0 * 0.9, crCy));
            dx = size * 0.03; dy = sy;
          } else if (cr.left >= cvRect.right - 14) {
            sideMode = "R"; sx = size * 1.03; sy = Math.max(sh0 * 0.1, Math.min(sh0 * 0.9, crCy));
            dx = size * 0.97; dy = sy;
          } else {
            isTop = !!cardEl.closest(".lx-tcell");
            sx = Math.max(size * 0.08, Math.min(size * 0.92, crCx));
            sy = isTop ? -sh0 * 0.04 : sh0 * 1.04;
            dx = sx; dy = isTop ? sh0 * 0.04 : sh0 * 0.96;
          }
        }
        var dw0 = pIdx >= 0 ? q("#sl-dw-" + pIdx, host) : null;
        if (dw0 && cvRect && cvRect.width > 10) {
          var dr = dw0.getBoundingClientRect();
          var drCx = ((dr.left + dr.width / 2) - cvRect.left) * (size / cvRect.width);
          var drCy = ((dr.top + dr.height / 2) - cvRect.top) * (sh0 / cvRect.height);
          if (sideMode === "L") { dx = size * 0.03; dy = Math.max(sh0 * 0.1, Math.min(sh0 * 0.9, drCy)); }
          else if (sideMode === "R") { dx = size * 0.97; dy = Math.max(sh0 * 0.1, Math.min(sh0 * 0.9, drCy)); }
          else { dx = Math.max(size * 0.08, Math.min(size * 0.92, drCx)); dy = isTop ? sh0 * 0.03 : sh0 * 0.97; }
        }
      } catch (e) { }
      var tgs = k === "shield" ? [{ x: pt.x, y: pt.y }] : [{ x: dx, y: dy }];
      var offIdx = slCastFxs.length;
      var cx0 = size * 0.5 + (offIdx ? ((offIdx % 2 ? 1 : -1) * size * 0.07) : 0);
      slCastFxs.push({
        kind: k, lite: isBot, sx: sx, sy: sy, cx: cx0, cy: sh0 * 0.5, targets: tgs, t0: performance.now(), dur: isBot ? 960 : 1320,
        onImpact: function () {
          if (!isBot) {
            flashBoard(rgb, 0.36, 500);
            if (!ecoNow()) {
              cam.shUntil = performance.now() + 170;
              slCamFocus(size * 0.5, sh0 * 0.5, 1.07, 260);
            }
            vibrate(12);
          }
          spawnBurst(cx0, sh0 / 2, [col, hi, "#ffffff"], isBot ? 14 : 28, { sp: 1.8, spr: 3.8, g: 0.035 });
          if (ecoNow() && k !== "shield" && pIdx >= 0) pulseDiceWellEl(q("#sl-dw-" + pIdx, host));
        },
        onArrive: function (arr) {
          for (var ai = 0; ai < arr.length; ai++) {
            addRing(arr[ai].x, arr[ai].y, hi, cw0 * 1.75, 480);
            spawnBurst(arr[ai].x, arr[ai].y, [col, hi, "#ffffff"], isBot ? 8 : 14, { sp: 1.1, spr: 2.5, g: 0.03 });
          }
          if (!isBot) playSfx("tick");
          if (k !== "shield" && pIdx >= 0) pulseDiceWellEl(q("#sl-dw-" + pIdx, host));
        }
      });
    }
    function slUseCard(k, pl) {
      if (!st || !slCardsOn() || st.paused || st.winner || st.busy || st.pendingNudge || st.pendingSwap) return false;
      if (rm && !canRollNow()) return false;
      pl = pl || st.players[st.turn];
      var c = pl.cards; if (!c || !(c[k] > 0)) return false;
      var pIdx = st.players.indexOf(pl), pt = cellCenter(primaryActivePos(pl), size), shC0 = sizeH || boardH(size);
      var cPopY = Math.max(pt.cw * 1.15, shC0 * (curRows === 5 ? 0.30 : 0.23)) + Math.min(2, slCastFxs.length) * pt.cw * 0.72;
      if (k === "gold") {
        if (st.force) return false;
        st.force = 6; c.gold--;
        playSfx("gold", slPan(pt.x, pt.y, 0.9)); vibrate("gold");
        slTriggerCardCast("gold", pl, pt);
        popText("✨ LUCKY 6 ARMED!", size / 2, cPopY, "#fde047", pt.cw * 0.52, 1320, false, true);
        setMsg("✨ " + pl.name + " armed Lucky 6!");
      } else if (k === "nudge") {
        if (st.nudgeArmed) return false;
        st.nudgeArmed = true; c.nudge--;
        if (st.afkPilot) st.afkPilot = false;
        if (!slIsLocal() && autoModeNow() === "pilot") setPref("autoMode", "smart");
        playSfx("nudge", slPan(pt.x, pt.y, 0.65)); vibrate("nudge");
        slTriggerCardCast("nudge", pl, pt);
        popText("🧲 ±1 NUDGE ARMED!", size / 2, cPopY, "#d8b4fe", pt.cw * 0.52, 1320, false, true);
        setMsg("🧲 " + pl.name + " armed ±1 Nudge — roll now!");
      } else if (k === "flute") {
        if (pl.flute > 0) return false;
        pl.flute = 1; c.flute--;
        playSfx("flute", slPan(pt.x, pt.y, 0.95)); vibrate("card");
        slTriggerCardCast("flute", pl, pt);
        popText("🪈 FLUTE ARMED! (TAIL → HEAD)", size / 2, cPopY, "#6ee7b7", pt.cw * 0.48, 1380, false, true);
        setMsg("🪈 " + pl.name + " armed Snake Charmer Flute — land on a tail to ride UP!");
      } else if (k === "trap") {
        var occT = slOccupiedSet(st.players, []), trapSq = 0, baseTrapSq = primaryActivePos(pl);
        for (var back = 1; back <= 5; back++) {
          var candT = baseTrapSq - back;
          if (candT >= 2 && !occT[candT]) { trapSq = candT; break; }
        }
        if (!trapSq) {
          if (!pl.bot) { popText("NO EMPTY TILE BEHIND!", size / 2, cPopY, "#fca5a5", pt.cw * 0.44, 950, false, true, "inspect"); playSfx("error"); }
          return false;
        }
        c.trap--;
        st.traps = st.traps || [];
        st.traps.push({ sq: trapSq, ttl: 2, owner: pIdx });
        var trP = cellCenter(trapSq, size);
        playSfx("mud", slPan(trP.x, trP.y, -0.5)); vibrate("tap");
        slTriggerCardCast("trap", pl, trP);
        addRing(trP.x, trP.y, "#d97706", trP.cw * 1.5, 560);
        popText("🟤 MUD TRAP AT SQ " + trapSq + "!", size / 2, cPopY, "#fde68a", pt.cw * 0.48, 1320, false, true);
        setMsg("🟤 " + pl.name + " dropped a 2-turn Mud Trap on Sq " + trapSq + "!");
      } else {
        if (pl.shield > 0) return false;
        pl.shield = 1; c.shield--;
        playSfx("shield", slPan(pt.x, pt.y, 0.8)); vibrate("shield");
        slTriggerCardCast("shield", pl, pt);
        popText("🛡️ SNAKE SHIELD UP!", size / 2, cPopY, "#7dd3fc", pt.cw * 0.52, 1320, false, true);
        setMsg("🛡️ " + pl.name + " raised a Snake Shield!");
      }
      if (rm && st.onlineCards) {
        var scId = Math.max((st.rollId || 0) + 1, Date.now());
        st.rollId = scId; rm.lastCardId = scId;
        rmUpdate({
          "sl.cards": st.players.map(function (p0) { var c0 = p0.cards || {}; return { gold: c0.gold | 0, shield: c0.shield | 0, nudge: c0.nudge | 0, flute: c0.flute | 0, trap: c0.trap | 0 }; }),
          "sl.shields": st.players.map(function (p0) { return p0.shield | 0; }),
          "sl.flutes": st.players.map(function (p0) { return p0.flute | 0; }),
          "sl.traps": (st.traps || []).slice(),
          "sl.lastCard": { by: pIdx, kind: k, id: scId },
          "sl.rollId": scId
        }, 2, "card");
      }
      slSaveGame(); updateHUD();
      if (!pl.bot && pIdx >= 0) cardCastDomFx(host, slUseFocusDock() ? "sl-focus-dock" : ("sl-pfoot-" + pIdx), k);
      kickLoop();
      return true;
    }
    function slBotCards(pl) {
      if (!slCardsOn()) return false;
      var c = pl.cards, used = false; if (!c) return false;
      var ps = activeTokPositions(pl), leadSq = primaryActivePos(pl), snakeAhead = false, pi, d;
      for (pi = 0; pi < ps.length; pi++) {
        for (d = 1; d <= 6; d++) {
          var ld0 = slLandingTile(ps[pi], slEffectiveRoll(pl, d));
          if (ld0 !== ps[pi] && SNAKES[ld0]) snakeAhead = true;
        }
      }
      var tailAhead = false;
      for (pi = 0; pi < ps.length && !tailAhead; pi++) {
        for (d = 1; d <= 6; d++) {
          var td0 = slLandingTile(ps[pi], slEffectiveRoll(pl, d));
          if (td0 !== ps[pi] && snakeHeadForTail(td0) > 0) { tailAhead = true; break; }
        }
      }
      if (c.shield > 0 && !(pl.shield > 0) && snakeAhead) used = slUseCard("shield", pl) || used;
      if (c.flute > 0 && !(pl.flute > 0) && tailAhead) used = slUseCard("flute", pl) || used;
      if (c.trap > 0 && leadSq >= 8) {
        var rivalBehind = st.players.some(function (op) { if (op === pl || op.done) return false; var opPos = primaryActivePos(op); return opPos < leadSq && leadSq - opPos <= 7; });
        if (rivalBehind) used = slUseCard("trap", pl) || used;
      }
      var eff6 = slEffectiveRoll(pl, 6), dest6 = slLandingTile(leadSq, eff6);
      if (c.gold > 0 && !st.force && (leadSq + eff6 <= curMax || st.finishRule === "relaxed") && !SNAKES[dest6]) used = slUseCard("gold", pl) || used;
      return used;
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
        if (SNAKES[sq0]) return (st && st.survival) ? " 💔" : " 🐍";
        if (st && st.eggs && st.eggs.some(function (eg) { return eg.sq === sq0; })) return " 🥚";
        if (st && st.crates && st.crates.indexOf(sq0) >= 0) return " 🎁";
        return "";
      };
      var aPsN = activeTokPositions(pl);
      var tagFor = function (v) {
        var effV = slEffectiveRoll(pl, v), bestTag = "", prio = -1, piN;
        for (piN = 0; piN < aPsN.length; piN++) {
          var rawD = aPsN[piN] + effV, tOut = "", pr = 0;
          if (rawD === curMax || (rawD > curMax && fRuleN === "relaxed")) { tOut = " 🏆"; pr = 5; }
          else if (rawD > curMax) {
            if (fRuleN === "bounce") {
              var bd = Math.max(1, curMax - (rawD - curMax));
              tOut = " ↩️" + tileTag(bd).trim(); pr = 2;
            } else { tOut = " ⛔"; pr = 0; }
          } else {
            tOut = tileTag(rawD);
            pr = tOut.indexOf("🪜") >= 0 ? 4 : ((tOut.indexOf("🎁") >= 0 || tOut.indexOf("🥚") >= 0) ? 3 : ((tOut.indexOf("🐍") >= 0 || tOut.indexOf("💔") >= 0) ? 1 : 2));
          }
          if (pr > prio) { prio = pr; bestTag = tOut; }
        }
        return bestTag;
      };
      var el = document.createElement("div"); el.className = "lx-nudge-bar";
      el.innerHTML = '<div class="lx-nb-t">' + uiIco("pc_nudge", "🧲") + 'Nudge roll <b>' + rawVal + '</b></div><div class="lx-nb-r">' +
        (rawVal > 1 ? '<button type="button" class="lx-nb-b" data-sl="nudgepick" data-k="' + (rawVal - 1) + '">' + (rawVal - 1) + ' <small>(-1)' + tagFor(rawVal - 1) + '</small></button>' : '') +
        '<button type="button" class="lx-nb-b keep" data-sl="nudgepick" data-k="keep">Keep ' + rawVal + '<small>' + tagFor(rawVal) + '</small></button>' +
        (rawVal < 6 ? '<button type="button" class="lx-nb-b" data-sl="nudgepick" data-k="' + (rawVal + 1) + '">' + (rawVal + 1) + ' <small>(+1)' + tagFor(rawVal + 1) + '</small></button>' : '') +
        '</div>';
      wrap.appendChild(el);
      setMsg("🧲 Choose -1, Keep, or +1!");
      clearTimeout(slNudgeT); slNudgeT = 0;
      if (rm) {
        var nGen = gen, nActor = actor;
        slNudgeT = setTimeout(function () {
          slNudgeT = 0;
          if (st && nGen === gen && st.pendingNudge && st.pendingNudge.actor === nActor) {
            if (size) popText("⏱ KEPT " + rawVal, size / 2, (sizeH || boardH(size)) * 0.44, "#94a3b8", size * 0.05, 850, false, true, "minor");
            slResolveNudge("keep");
          }
        }, 8500);
      }
      updateHUD();
    }
    function slResolveNudge(choice) {
      if (!st || st.paused || !st.pendingNudge) return;
      clearTimeout(slNudgeT); slNudgeT = 0;
      var pn = st.pendingNudge; st.pendingNudge = null;
      var old = host && q(".lx-nudge-bar", host); if (old) old.remove();
      var pl = st.players[pn.actor], val = pn.val;
      if (choice === "keep") {
        if (pl && pl.cards) pl.cards.nudge = (pl.cards.nudge | 0) + 1;
        playSfx("refund"); vibrate("refund");
      } else {
        val = Math.max(1, Math.min(6, +choice || pn.val));
        st.dice = val; if (pl) pl.lastDice = val;
        var K = dkit(); if (K) K.set(q("#sl-cube-" + pn.actor, host), slRot(pn.actor), val, false);
        playSfx(val > pn.val ? "nudge_up" : "nudge_dn"); vibrate("nudge_hit");
        if (size) popText("🧲 NUDGED → " + val + "!", size / 2, (sizeH || boardH(size)) * 0.45, "#d8b4fe", size * 0.056, 950);
      }
      updateHUD();
      if (rm) {
        st.rollId = Math.max((st.rollId || 0) + 1, Date.now());
        rm.lastRollId = st.rollId;
        if (rm.seenRolls) rm.seenRolls[st.rollId] = 1;
        rmUpdate({ "sl.lastMove": { by: pn.actor, val: val, id: st.rollId }, "sl.dice": val }, 2, "move");
      }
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
    function slMidPilotHTML(idx) {
      if (!st || !st.players[idx] || st.winner) return "";
      var p = st.players[idx], local = slIsLocal(), isMe = idx === slSingleHumanIdx();
      if (local && !p.bot && !p.done) return seatPilotBtnHTML("sl", idx, !!p.pilot);
      if (!local && isMe && slIsPilot()) return '<button type="button" class="lx-pbtn on" data-sl="imback" title="Tap to take back manual control"><i class="lx-pdot"></i>I\'m Back</button>';
      return "";
    }
    function slPlayerFootHTML(idx) {
      if (!st || !st.players[idx]) return "";
      var p = st.players[idx], meIdx = slHumanIdx();
      var statH = "";
      if (p.left) { statH += '<span class="lx-buff left">🚪 Left</span>'; }
      if (p.eliminated) { statH += '<span class="lx-buff elim">💀 Eliminated</span>'; }
      if (!st.winner && !p.done && st.weather && st.weather !== "clear" && idx === st.turn) {
        var wMod = st.weather === "wind" ? (slWindDelta() > 0 ? "🌬️ +1" : "🌬️ -1") : "🌧️ 10s Slip";
        statH += '<span class="lx-buff sh">' + wMod + '</span>';
      }
      if (!st.winner && !p.done && p.poison > 0) {
        statH += '<span class="lx-buff vnm" title="Venom Poison: -1 on next roll">☠️ -1</span>';
      }
      if (!st.winner && !p.done && st.coinsOn && (p.coins | 0) > 0) {
        statH += '<span class="lx-buff cn" title="Collect 3 coins to forge a Power Card">🪙 ' + (p.coins | 0) + '/3</span>';
      }
      if (!st.winner && !p.done && p.flute > 0) {
        statH += '<span class="lx-buff flt" title="Snake Charmer Flute active: land on a snake tail to ride UP">🪈 UP</span>';
      }
      if (!st.winner && !p.done && st.twin && p.tokens) {
        statH += '<span class="lx-need" title="Twin-Token Climb positions">♟️ ' + p.tokens[0] + ' · ' + p.tokens[1] + '</span>';
      } else if (!st.winner && !p.done && st.finishRule !== "relaxed" && p.pos >= curMax - 6 && p.pos < curMax) {
        statH += '<span class="lx-need">' + (st.finishRule === "bounce" ? '↩️ ' : '🎯 ') + 'Need ' + (curMax - p.pos) + '</span>';
      }
      if (slCardsOn() && (p.bot || (rm && idx !== meIdx)) && !st.winner && !p.left) {
        if (p.shield > 0) statH += '<span class="lx-buff sh">' + slPcIco("pc_shield", "🛡️") + 'ON</span>';
        if (idx === st.turn && st.force) statH += '<span class="lx-buff gd">' + slPcIco("pc_gold", "✨") + '6</span>';
      }
      var cardsH = "";
      if (slCardsOn() && !p.bot && !p.done && !p.left && (!rm || idx === meIdx)) {
        if (slUseDrawer()) {
          statH += slDrawerBtnHTML(idx);
        } else if (slUseFocusDock()) {
          if (idx !== slFocusPlayerIdx()) {
            var mcS = slMiniCardsHTML(p);
            if (mcS) statH += mcS;
          }
        } else {
          cardsH = slCardsMarkup(idx, false);
        }
      }
      return (statH ? '<div class="lx-pstat">' + statH + '</div>' : '') + cardsH;
    }
    function slCardTrayMode() {
      return (C.root && C.root.getAttribute("data-as-ctray")) || "drawer";
    }
    function slUseDrawer() {
      if (!st || st.winner || !slCardsOn()) return false;
      return slCardTrayMode() === "drawer";
    }
    function slUseFocusDock() {
      if (!st || st.winner || !slCardsOn() || st.players.length < 3) return false;
      return slCardTrayMode() === "focus";
    }
    function slHasTrapSpot(p) {
      if (!st || !p) return false;
      var occ = slOccupiedSet(st.players, []), base = primaryActivePos(p);
      for (var bk = 1; bk <= 5; bk++) {
        var sq = base - bk;
        if (sq >= 2 && !occ[sq]) return true;
      }
      return false;
    }
    function slOpenCardDrawer(dpiS, flipDS) {
      if (!st || st.paused || st.winner || !slCardsOn()) return;
      var dPlS = st.players[dpiS]; if (!dPlS || dPlS.bot || dPlS.done || dPlS.left) return;
      var dcS = dPlS.cards || {};
      var dTotS = (dcS.gold | 0) + (dcS.shield | 0) + (dcS.nudge | 0) + (dcS.flute | 0) + (dcS.trap | 0);
      var canCS = dpiS === st.turn && canRollNow() && !st.paused && !st.busy && !st.pendingNudge && !st.pendingSwap;
      openCardDrawer({
        name: dPlS.name, color: dPlS.color, total: dTotS, canCast: canCS, flip180: !!flipDS,
        cardsHTML: slCardsMarkup(dpiS, true),
        onUse: function (ck) { return (dpiS === st.turn && canRollNow()) ? slUseCard(ck) : false; }
      });
    }
    function slDrawerBtnHTML(idx) {
      var p = st && st.players[idx]; if (!p) return "";
      var c = p.cards || {}, tot = (c.gold | 0) + (c.shield | 0) + (c.nudge | 0) + (c.flute | 0) + (c.trap | 0);
      var isTurn = idx === st.turn && !st.winner;
      var live = isTurn && !st.busy && !st.paused && !st.pendingNudge && !st.pendingSwap && (!rm || canRollNow());
      var gOn = isTurn && !!st.force, sOn = p.shield > 0, nOn = isTurn && !!st.nudgeArmed, fOn = p.flute > 0;
      var canPlayAny = ((c.gold | 0) > 0 && !gOn) ||
        ((c.shield | 0) > 0 && !sOn) ||
        ((c.nudge | 0) > 0 && !nOn) ||
        ((c.flute | 0) > 0 && !fOn) ||
        ((c.trap | 0) > 0 && slHasTrapSpot(p));
      var armed = gOn ? "✨6" : (sOn ? "🛡️ON" : (nOn ? "🧲±1" : (fOn ? "🪈UP" : "")));
      var idleCls = (!isTurn && st.players.length >= 3) ? " idle" : "";
      var lbl = idleCls ? ("🎴 " + (tot > 0 ? ("×" + tot) : "0")) : ("🎴 " + (tot > 0 ? ("Cards ×" + tot) : "Cards"));
      return '<button type="button" class="lx-drw-btn' + idleCls + (tot > 0 ? ' has' : '') + (live && canPlayAny ? ' live' : '') + (armed ? ' armed' : '') + '" data-sl="card_drawer" data-p="' + idx + '" title="Open Power Cards Drawer">' + lbl + (armed ? (' · ' + armed) : '') + '</button>';
    }
    function slFocusPlayerIdx() {
      if (!st || st.winner || !slCardsOn()) return -1;
      var meIdx = slHumanIdx();
      if (rm) return (meIdx >= 0 && st.players[meIdx] && !st.players[meIdx].done && !st.players[meIdx].left) ? meIdx : -1;
      var singleH = slSingleHumanIdx();
      if (singleH >= 0) return (!st.players[singleH].done && !st.players[singleH].left) ? singleH : -1;
      var curP = st.players[st.turn];
      if (curP && !curP.bot && !curP.done && !curP.left) return st.turn;
      for (var k = 1; k < st.players.length; k++) {
        var ni = (st.turn + k) % st.players.length, np = st.players[ni];
        if (np && !np.bot && !np.done && !np.left) return ni;
      }
      return -1;
    }
    function slMiniCardsHTML(p) {
      var c = p && p.cards; if (!c) return "";
      var bits = [];
      if (c.gold > 0) bits.push("✨" + c.gold);
      if (c.shield > 0) bits.push("🛡️" + c.shield);
      if (c.nudge > 0) bits.push("🧲" + c.nudge);
      if (c.flute > 0) bits.push("🪈" + c.flute);
      if (c.trap > 0) bits.push("🟤" + c.trap);
      return bits.length ? '<span class="lx-cmini" title="Owned power cards (expands on their turn)">' + bits.slice(0, 3).join(" ") + '</span>' : '';
    }
    function slCardsMarkup(idx, forFocus) {
      var p = st && st.players[idx]; if (!p) return "";
      var c = p.cards || { gold: 0, shield: 0, nudge: 0, flute: 0, trap: 0 };
      var live = idx === st.turn && !st.busy && !st.paused && !st.winner && !st.pendingNudge && !st.pendingSwap && (!rm || canRollNow());
      var gOn = idx === st.turn && !!st.force, sOn = p.shield > 0, nOn = idx === st.turn && !!st.nudgeArmed, fOn = p.flute > 0;
      var hasTrapSpot = (c.trap | 0) > 0 && slHasTrapSpot(p);
      var chip = function (k, ic, tag, n, on, tip, rawN, blockWhy) {
        var act = n > 0 && live && !on, dispN = rawN != null ? rawN : n;
        var hint = on ? ("✓ " + tag + " already active") : (dispN < 1 ? (tip + " · Earn via Ladders, Crates or Coins") : (blockWhy ? blockWhy : (!live ? ("Wait for your roll · " + tip) : tip)));
        return '<button type="button" data-sl="card" data-k="' + k + '" data-p="' + idx + '" data-tip="' + esc(hint) + '" title="' + esc(hint) + '"' + (act ? "" : ' aria-disabled="true"') + ' class="lx-pcd ' + k + (on ? " on" : "") + (act ? " live" : (dispN > 0 && !on ? " has dis" : " dis")) + (dispN < 1 && !on ? " zero" : "") + '"><span class="lx-pcb">' + (on ? "✓" : "×" + dispN) + '</span>' + ic + '<b>' + tag + '</b></button>';
      };
      var trapBlk = !hasTrapSpot ? "🟤 Need an empty tile 1–5 squares behind you" : "";
      var out = '<div class="lx-pcards">' +
        chip("gold", slPcIco("pc_gold", "✨"), "6", c.gold | 0, gOn, "✨ Lucky 6: next roll is a 6") +
        chip("shield", slPcIco("pc_shield", "🛡️"), "SHIELD", c.shield | 0, sOn, "🛡️ Snake Shield: blocks your next snake bite") +
        chip("nudge", slPcIco("pc_nudge", "🧲"), "±1", c.nudge | 0, nOn, "🧲 ±1 Nudge: shift your roll by +1 or -1") +
        ((c.flute | 0) > 0 || fOn ? chip("flute", '<span class="lx-pemo">🪈</span>', "FLUTE", c.flute | 0, fOn, "🪈 Snake Flute: ride UP a snake from tail to head!") : '') +
        ((c.trap | 0) > 0 ? chip("trap", '<span class="lx-pemo">🟤</span>', "TRAP", hasTrapSpot ? (c.trap | 0) : 0, false, "🟤 Mud Trap: drop a 2-turn trap behind you", c.trap | 0, trapBlk) : '') +
        '</div>';
      var totCardsS = (c.gold | 0) + (c.shield | 0) + (c.nudge | 0) + (c.flute | 0) + (c.trap | 0);
      if (!forFocus && C.root && C.root.getAttribute("data-as-ctray") === "owned" && totCardsS === 0 && !gOn && !sOn && !nOn && !fOn) {
        return '<span class="lx-buff" title="No power cards yet · Switch tray in Arena Studio">🎴 ×0</span>';
      }
      return out;
    }
    function slFocusDockHTML(idx) {
      var p = st && st.players[idx]; if (!p) return "";
      var c = p.cards || {}, tot = (c.gold | 0) + (c.shield | 0) + (c.nudge | 0) + (c.flute | 0) + (c.trap | 0);
      var hd = '<div class="lx-fd-hd"><span class="lx-fd-dot"></span><span>' + esc(p.name) + '&#39;s Power Cards</span>' +
        (tot > 0 ? '<span class="lx-fd-cnt">🎴 ' + tot + ' held</span>' : '') + '</div>';
      return hd + slCardsMarkup(idx, true);
    }

    function slScoreTwinTok(pl, tokIdx, effVal) {
      var sq0 = pl.tokens[tokIdx], fRule = st.finishRule || "exact";
      if (sq0 >= curMax) return -999;
      var dest = slLandingTile(sq0, effVal);
      if (dest === sq0 && fRule === "exact") return -50;
      var sc = dest - sq0;
      if (dest === curMax) sc += 200;
      if (LADDERS[dest]) sc += (LADDERS[dest] - dest) * 2 + (st.goldLadder === dest ? 60 : 25);
      if (SNAKES[dest] && !(pl.shield > 0)) sc -= st.survival ? ((pl.hearts || 3) <= 1 ? 350 : 80) : (dest - SNAKES[dest]) * 2.2;
      if (pl.flute > 0 && snakeHeadForTail(dest)) sc += 90;
      if (st.coins && st.coins.indexOf(dest) >= 0) sc += 18;
      if (st.crates && st.crates.indexOf(dest) >= 0) sc += 22;
      if (st.eggs && st.eggs.some(function (eg) { return eg.sq === dest; })) sc += 28;
      return sc;
    }
    function slShowTwinPicker(pIdx, val, effVal, rolledSix, isActor, valid) {
      var pl = st && st.players[pIdx], wrap = host && q(".bg-cv-wrap", host);
      if (!pl || !wrap) { executeMoveToken(pIdx, valid[0], val, effVal, rolledSix, isActor); return; }
      st.awaitTok = { pIdx: pIdx, val: val, effVal: effVal, rolledSix: rolledSix, isActor: isActor, valid: valid };
      var old = wrap.querySelector(".lx-nudge-bar"); if (old) old.remove();
      var el = document.createElement("div"); el.className = "lx-nudge-bar";
      el.innerHTML = '<div class="lx-nb-t">♟️ Twin-Token · Move ' + effVal + ' steps</div><div class="lx-nb-r">' +
        valid.map(function (ti) {
          var sq0 = pl.tokens[ti], d0 = slLandingTile(sq0, effVal);
          var tag = d0 === curMax ? " 🏆" : (LADDERS[d0] ? " 🪜" : (SNAKES[d0] ? (st.survival ? " 💔" : " 🐍") : (st.eggs && st.eggs.some(function (eg) { return eg.sq === d0; }) ? " 🥚" : (st.coins && st.coins.indexOf(d0) >= 0 ? " 🪙" : ""))));
          return '<button type="button" class="lx-nb-b" data-sl="twinpick" data-k="' + ti + '">Token ' + (ti + 1) + '<small>Sq ' + sq0 + ' → ' + d0 + tag + '</small></button>';
        }).join("") + '</div>';
      wrap.appendChild(el);
      setMsg("♟️ Tap Token 1 or Token 2 to move!");
      updateHUD(); kickLoop();
    }
    function slResolveTwin(tokIdx) {
      if (!st || st.paused || !st.awaitTok) return;
      var at = st.awaitTok;
      if (at.valid.indexOf(tokIdx) < 0) return;
      st.awaitTok = null;
      var old = host && q(".lx-nudge-bar", host); if (old) old.remove();
      playSfx("select");
      executeMoveToken(at.pIdx, tokIdx, at.val, at.effVal, at.rolledSix, at.isActor);
    }
    function slShowSwapPicker(pIdx, tokIdx, rolledSix, isActor) {
      var pl = st.players[pIdx], others = [], i;
      for (i = 0; i < st.players.length; i++) if (i !== pIdx && !st.players[i].done) others.push(i);
      if (!others.length) { finishTurn(rolledSix, isActor); return; }
      var leadIdx = others[0];
      for (i = 1; i < others.length; i++) if (primaryActivePos(st.players[others[i]]) > primaryActivePos(st.players[leadIdx])) leadIdx = others[i];
      var wrap = host && q(".bg-cv-wrap", host);
      if (rm || pl.bot || slIsPilot() || others.length === 1 || !wrap) {
        animateSwapPlayers(pl, st.players[leadIdx], function () { updateHUD(); finishTurn(rolledSix, isActor); }, tokIdx);
        return;
      }
      st.pendingSwap = { pIdx: pIdx, tokIdx: tokIdx, rolledSix: rolledSix, isActor: isActor };
      var old = wrap.querySelector(".lx-nudge-bar"); if (old) old.remove();
      var el = document.createElement("div"); el.className = "lx-nudge-bar";
      el.innerHTML = '<div class="lx-nb-t">⇄ Rival Swap · Trade position with:</div><div class="lx-nb-r">' +
        others.map(function (oi) {
          var op = st.players[oi];
          return '<button type="button" class="lx-nb-b" data-sl="swappick" data-k="' + oi + '">' + esc(op.name) + (oi === leadIdx ? ' 👑' : '') + '<small>Sq ' + primaryActivePos(op) + '</small></button>';
        }).join("") + '</div>';
      wrap.appendChild(el);
      setMsg("⇄ Pick a rival to swap positions with!");
      updateHUD();
    }
    function slResolveSwap(targetIdx) {
      if (!st || st.paused || !st.pendingSwap) return;
      var ps = st.pendingSwap; st.pendingSwap = null;
      var old = host && q(".lx-nudge-bar", host); if (old) old.remove();
      var plA = st.players[ps.pIdx], plB = st.players[targetIdx];
      if (!plA || !plB || plA === plB) { finishTurn(ps.rolledSix, ps.isActor); return; }
      animateSwapPlayers(plA, plB, function () { updateHUD(); finishTurn(ps.rolledSix, ps.isActor); }, ps.tokIdx);
    }
    function executeMove(pIdx, val, isActor) {
      var pl = st.players[pIdx], rolledSix = val === 6, effVal = val;
      if (st.weather === "wind") {
        effVal = Math.max(1, effVal + slWindDelta());
      }
      if (pl.poison > 0) {
        pl.poison = 0;
        effVal = Math.max(1, effVal - 1);
        if (size) {
          var vp0 = cellCenter(primaryActivePos(pl), size);
          popText("☠️ VENOM -1", vp0.x, vp0.y - vp0.cw * 0.72, "#bef264", vp0.cw * 0.44, 820, false, false, "minor");
        }
      }
      if (st.twin && pl.tokens) {
        var validT = [];
        for (var ti = 0; ti < pl.tokens.length; ti++) if (pl.tokens[ti] < curMax) validT.push(ti);
        if (!validT.length) { finishTurn(rolledSix, isActor); return; }
        var sameSq = validT.length === 2 && pl.tokens[validT[0]] === pl.tokens[validT[1]];
        if (validT.length === 1 || sameSq) {
          executeMoveToken(pIdx, validT[0], val, effVal, rolledSix, isActor);
          return;
        }
        if (pl.bot || slIsPilot() || rm) {
          var pickT = slScoreTwinTok(pl, validT[0], effVal) >= slScoreTwinTok(pl, validT[1], effVal) ? validT[0] : validT[1];
          executeMoveToken(pIdx, pickT, val, effVal, rolledSix, isActor);
          return;
        }
        slShowTwinPicker(pIdx, val, effVal, rolledSix, isActor, validT);
        return;
      }
      executeMoveToken(pIdx, null, val, effVal, rolledSix, isActor);
    }
    function executeMoveToken(pIdx, tokIdx, val, effVal, rolledSix, isActor) {
      var pl = st.players[pIdx], curPos = plTokPos(pl, tokIdx), fRule = st.finishRule || "exact", rawTarget = curPos + effVal, cm = camModeNow(); st._sixRoll = rolledSix;
      var target = (rawTarget > curMax && fRule === "relaxed") ? curMax : rawTarget;
      var isBig = effVal >= 4, isBounce = rawTarget > curMax && fRule !== "relaxed", isWin = target === curMax;
      cam.hold = null;
      st._camZoom = cm === "all" || (cm === "big" && (isBig || isBounce || isWin)) || (cm === "special" && (isBounce || isWin));
      st._camScale = (isBounce || isWin) ? 1.42 : (val === 6 ? 1.38 : 1.32);
      slStat(pIdx).moves++; if (rolledSix) slStat(pIdx).six++;
      if (rolledSix) { var sc6 = cellCenter(curPos, size), sc6p = slPan(sc6.x, sc6.y, 0.5), vSixS = playVoice("six", sc6p); playSfx("six", sc6p, { stinger: !!vSixS }); popText("SIX! 🔥", sc6.x, sc6.y - sc6.cw * 0.7, "#fde047", sc6.cw * 0.46, 760, false, false, "minor"); addRing(sc6.x, sc6.y, "#fde047", sc6.cw * 1.5, 520); }
      if (rawTarget > curMax && fRule === "exact") {
        var need = curMax - curPos, g0 = gen, p0 = cellCenter(curPos, size), p100 = cellCenter(curMax, size), cw0 = p100.cw, t0 = performance.now(), hit = false, pLast = 0;
        setMsg("Need exact " + need + " to finish!");
        if (rm && document.hidden) { pl.anim = null; finishTurn(rolledSix, isActor); return; }
        function bTick(now) {
          if (!st || g0 !== gen) return;
          if (rm && document.hidden) { pl.anim = null; finishTurn(rolledSix, isActor); return; }
          if (st.paused) { if (pLast) t0 += now - pLast; pLast = now; animFrame(bTick); return; }
          if (pLast) { t0 += now - pLast; pLast = 0; }
          var u = Math.max(0, Math.min(1, (now - t0) * api.speed() / 780));
          var f = u < 0.45 ? easeIO(u / 0.45) : 1 - easeIO((u - 0.45) / 0.55);
          if (!hit && u >= 0.45) {
            hit = true; playSfx("shield", slPan(p100.x, p100.y, 0.6)); vibrate("miss");
            addRing(p100.x, p100.y, "#fde047", cw0 * 1.95, 540);
            addRing(p100.x, p100.y, "#ffffff", cw0 * 1.25, 380);
            spawnBurst(p100.x, p100.y, ["#fde047", "#ffffff", "#fb923c"], 20, { sp: 1.5, spr: 3.4, g: 0.05 });
            popText("NEED " + need + "!", p100.x, p100.y - cw0 * 0.58, "#fde047", cw0 * 0.48, 820, false, false, "minor");
          }
          pl.anim = { x: p0.x + (p100.x - p0.x) * f, y: p0.y + (p100.y - p0.y) * f, liftPx: Math.sin(u * Math.PI) * cw0 * 0.42, s: 1 + 0.08 * Math.sin(u * Math.PI), sq: (hit && u < 0.62) ? 0.22 * Math.sin(((u - 0.45) / 0.17) * Math.PI) : 0, tokIdx: tokIdx };
          if (u < 1) animFrame(bTick);
          else { pl.anim = null; finishTurn(rolledSix, isActor); }
        }
        animFrame(bTick);
        return;
      }
      var path = [], s;
      if (rawTarget > curMax && fRule === "bounce") {
        var excess = rawTarget - curMax, rebDest = Math.max(1, curMax - excess);
        for (s = curPos + 1; s <= curMax; s++) path.push(s);
        for (s = curMax - 1; s >= rebDest; s--) path.push(s);
        var pTop = cellCenter(curMax, size);
        popText("↩️ BOUNCE!", pTop.x, pTop.y - pTop.cw * 0.55, "#fbbf24", pTop.cw * 0.46, 850, false, false, "minor");
        setMsg(pl.name + " bounced back to Sq " + rebDest + "!");
      } else {
        for (s = curPos + 1; s <= target; s++) path.push(s);
      }
      animatePath(pl, path, function (hitTrap) {
        updateHUD();
        if (hitTrap) { finishTurn(false, isActor); return; }
        var landSq = plTokPos(pl, tokIdx);
        if (st.weather === "monsoon" && landSq > 1 && landSq < curMax && landSq % 10 === 0 && !LADDERS[landSq]) {
          var mBack = landSq - 1, mPt = cellCenter(landSq, size);
          popText("🌧️ SLIP -1", mPt.x, mPt.y - mPt.cw * 0.65, "#93c5fd", mPt.cw * 0.44, 820, false, false, "minor");
          spawnBurst(mPt.x, mPt.y, ["#38bdf8", "#bae6fd", "#ffffff"], 14, { sp: 0.9, spr: 2.1, g: 0.05 });
          animatePath(pl, [mBack], function (hitTrapM) {
            updateHUD();
            if (hitTrapM) { finishTurn(false, isActor); return; }
            slResolveLanding(pIdx, tokIdx, rolledSix, isActor);
          }, false, tokIdx);
          return;
        }
        slResolveLanding(pIdx, tokIdx, rolledSix, isActor);
      }, rolledSix, tokIdx);
    }
    function slHandleSnakeHit(pIdx, hitSq, tokIdx, rolledSix, isActor) {
      var pl = st.players[pIdx];
      if (!pl || !SNAKES[hitSq]) { finishTurn(rolledSix, isActor); return; }
      if (pl.shield > 0) {
        pl.shield = 0; slStat(pIdx).blocked++;
        var sc = cellCenter(hitSq, size);
        slCamFocus(sc.x, sc.y, 1.46, 950);
        playSfx("block", slPan(sc.x, sc.y, 0.75)); playVoice("shield_block", slPan(sc.x, sc.y, 0.75), { priority: true }); vibrate("block");
        flashBoard("56,189,248", 0.36, 560);
        addRing(sc.x, sc.y, "#38bdf8", sc.cw * 1.9, 600);
        addRing(sc.x, sc.y, "#ffffff", sc.cw * 1.2, 420);
        spawnBurst(sc.x, sc.y, ["#38bdf8", "#7dd3fc", "#ffffff"], 26, { sp: 1.6, spr: 3.4, g: 0.04 });
        popText("🛡️ SNAKE BLOCKED!", sc.x, sc.y - sc.cw * 0.65, "#7dd3fc", sc.cw * 0.56, 1200);
        setMsg("🛡️ " + pl.name + "'s Shield blocked the snake!");
        updateHUD();
        later(function () { finishTurn(rolledSix, isActor); }, api.dur(700));
        return;
      }
      var dn = SNAKES[hitSq], snMetaB = snakeMeta[hitSq];
      var isViperOrBoss = (hitSq - dn >= bossDropMin()) || (snMetaB && speciesOf(snMetaB.spcIdx) === "viper");
      slStat(pIdx).snakes++;
      if (st.survival) {
        pl.hearts = Math.max(0, (pl.hearts != null ? pl.hearts : 3) - 1);
        var hcS = cellCenter(hitSq, size);
        slCamFocus(hcS.x, hcS.y, 1.46, 950);
        playSfx("bite", slPan(hcS.x, hcS.y, 0.5));
        later(function () { playSfx("chomp", slPan(hcS.x, hcS.y, 0.4)); }, 140);
        vibrate("capture"); shakeBoard();
        flashBoard("239,68,68", 0.42, 620);
        addRing(hcS.x, hcS.y, "#ef4444", hcS.cw * 2.0, 620);
        spawnBurst(hcS.x, hcS.y, ["#ef4444", "#fb7185", "#fde047"], 26, { sp: 1.5, spr: 3.3, g: 0.05 });
        if (pl.hearts <= 0) {
          pl.eliminated = true; pl.done = true;
          playCrowd("gasp", slPan(hcS.x, hcS.y));
          popText("💀 " + pl.name.toUpperCase() + " OUT!", hcS.x, hcS.y - hcS.cw * 0.72, "#fca5a5", hcS.cw * 0.56, 1500, true);
          var alive = st.players.filter(function (x) { return !x.done && !x.left && !x.eliminated; });
          if (alive.length <= 1) {
            var hasPriorFin = !!(st.order && st.order.length);
            var survW = alive[0] || st.players.slice().sort(function (a, b) { return (a.left ? 1 : 0) - (b.left ? 1 : 0) || b.pos - a.pos; })[0];
            if (hasPriorFin && alive[0] && st.order.indexOf(alive[0]) < 0) { st.order.push(alive[0]); alive[0].done = true; }
            var champW = hasPriorFin ? st.order[0] : survW;
            var wIdxS = st.players.indexOf(champW);
            st.winner = champW; st.survivalWin = !hasPriorFin; st.busy = false; if (!rm) slClearSave();
            setMsg(hasPriorFin ? ("🏁 " + survW.name + " survived for podium!") : ("❤️ " + survW.name + " is the last survivor!"));
            var vWinS = playVoice("win", 0, { priority: true }); playSfx("win", 0, { stinger: !!vWinS }); playCrowd("cheer");
            celebrate(survW, hasPriorFin ? st.order.length : 1); vibrate([40, 40, 80]);
            if (rm && isActor) pushOnlineState(st.turn, wIdxS, "❤️ " + champW.name + " is the last survivor!");
            updateHUD();
            later(function () { view = "result"; render(); }, Math.round(api.dur(3900)));
            return;
          }
          setMsg("💀 " + pl.name + " lost all 3 Hearts and is eliminated!");
          updateHUD();
          later(function () { finishTurn(false, isActor); }, api.dur(950));
          return;
        }
        popText("💔 -1 HEART (" + pl.hearts + " LEFT)", hcS.x, hcS.y - hcS.cw * 0.68, "#fda4af", hcS.cw * 0.5, 1300);
        setMsg("💔 " + pl.name + " survived the bite at Sq " + hitSq + " (" + pl.hearts + "/3 ❤️)!");
        updateHUD();
        later(function () { finishTurn(rolledSix, isActor); }, api.dur(850));
        return;
      }
      st._camZoom = camModeNow() !== "off"; st._camScale = 1.46;
      if (hitSq - dn >= bossDropMin()) playCrowd("gasp", slSqPan(hitSq));
      var didVenom = !!(st.venom && isViperOrBoss);
      if (didVenom) { pl.poison = 1; playSfx("venom", slSqPan(hitSq)); }
      setMsg("Snake slid " + pl.name + " to " + dn + (didVenom ? " · ☠️ Poisoned!" : "!"));
      animateJump(pl, dn, false, function () { updateHUD(); finishTurn(rolledSix, isActor); }, tokIdx, didVenom);
    }
    function slResolveLanding(pIdx, tokIdx, rolledSix, isActor) {
        var pl = st.players[pIdx], landSq = plTokPos(pl, tokIdx), nearMark = curMax - (curMax === 50 ? 8 : 10);
        if (landSq >= nearMark && landSq < curMax && !pl.near) { pl.near = true; var nc = cellCenter(landSq, size); popText("ALMOST THERE!", nc.x, nc.y - nc.cw * 0.7, "#bbf7d0", nc.cw * 0.4, 820, false, false, "minor"); addRing(nc.x, nc.y, "#4ade80", nc.cw * 1.6, 600); }
        if (landSq === curMax && !plFinished(pl)) {
          var tp1 = cellCenter(curMax, size);
          playSfx("home", slPan(tp1.x, tp1.y, 1.35)); playCrowd("cheer", slPan(tp1.x, tp1.y));
          popText("♟️ TOKEN 1 HOME! (1/2)", tp1.x, tp1.y - tp1.cw * 0.7, "#fde047", tp1.cw * 0.48, 1250);
          spawnBurst(tp1.x, tp1.y, ["#fde047", pl.color, "#ffffff"], 24, { sp: 1.4, spr: 3.2, g: 0.04 });
          updateHUD(); finishTurn(true, isActor, "crate");
          return;
        }
        if (plFinished(pl)) {
          var p100c = cellCenter(curMax, size), placeNum = (st.order ? st.order.length : 0) + 1;
          slCamFocus(p100c.x, p100c.y, 1.34, 1450);
          st.winner = pl; st.busy = false; if (!rm) slClearSave();
          setMsg(placeNum === 1 ? ("🏆 " + pl.name + " wins!") : ((placeNum === 2 ? "🥈 " : "🥉 ") + pl.name + " finished " + (placeNum === 2 ? "2nd!" : "3rd!")));
          var vWinS = playVoice("win", 0, { priority: true }); playSfx("win", 0, { stinger: !!vWinS }); playCrowd("cheer");
          celebrate(pl, placeNum);
          vibrate([40, 40, 80]);
          if (rm && isActor) pushOnlineState(st.turn, pIdx, pl.name + " wins!");
          if (!rm && !st.showcase && st.players.length >= 3 && finRecord(st, pl)) { updateHUD(); later(slFinShow, Math.round(api.dur(3950))); return; }   /* wait for victory ribbon to finish before modal */
          later(function () { view = "result"; render(); }, Math.round(api.dur(4100)));
          return;
        }
        var fHead = pl.flute > 0 ? snakeHeadForTail(landSq) : 0;
        if (fHead > 0) {
          pl.flute = 0;
          st._camZoom = camModeNow() !== "off"; st._camScale = 1.42;
          setMsg("🪈 " + pl.name + " charmed a snake UP to Sq " + fHead + "!");
          animateFluteRide(pl, fHead, function () { updateHUD(); finishTurn(rolledSix, isActor); }, tokIdx);
        } else if (LADDERS[landSq]) {
          var up = LADDERS[landSq], isGoldL = !!(st.goldLadder && st.goldLadder === landSq);
          st._camZoom = camModeNow() !== "off"; st._camScale = 1.44;
          slStat(pIdx).ladders++;
          if (isGoldL) { pl.goldClimb = (pl.goldClimb || 0) + 1; playCrowd("cheer", slSqPan(up)); }
          else if (up - landSq >= 18) playCrowd("cheer", slSqPan(up));
          setMsg((isGoldL ? "✨ GOLDEN LADDER! " : "") + pl.name + " climbed to " + up + (isGoldL ? " (2× XP + Bonus Roll)!" : "!"));
          animateJump(pl, up, true, function () {
            if (!rm || isActor) slGiveCard(pl, up, null, true); updateHUD();
            finishTurn(rolledSix || isGoldL, isActor, isGoldL ? "crate" : "");
          }, tokIdx, isGoldL);
        } else if (SNAKES[landSq]) {
          slHandleSnakeHit(pIdx, landSq, tokIdx, rolledSix, isActor);
        } else if (st.swaps && st.swaps.indexOf(landSq) >= 0) {
          slShowSwapPicker(pIdx, tokIdx, rolledSix, isActor);
        } else if (st.crates && st.crates.indexOf(landSq) >= 0) {
          var crI = st.crates.indexOf(landSq);
          st.crates.splice(crI, 1);
          var crC = cellCenter(landSq, size);
          playSfx("card", slPan(crC.x, crC.y, 0.85)); vibrate("card");
          addRing(crC.x, crC.y, "#c084fc", crC.cw * 1.9, 600);
          spawnBurst(crC.x, crC.y, ["#c084fc", "#fde047", "#ffffff"], 22, { sp: 1.6, spr: 3.4, g: 0.04 });
          var cTotS = pl.cards ? ((pl.cards.gold | 0) + (pl.cards.shield | 0) + (pl.cards.nudge | 0) + (pl.cards.flute | 0) + (pl.cards.trap | 0)) : 0;
          var outcomes = (slCardsOn() && cTotS < 6) ? ["card", "boost", "shield", "bonus", "slip"] : ["boost", "shield", "bonus", "slip"];
          var seedCS = ((st.rollId || 0) + landSq * 31 + pIdx * 7) >>> 0;
          var pickC = outcomes[rm ? (seedCS % outcomes.length) : Math.floor(Math.random() * outcomes.length)];
          if (pickC === "shield" && pl.shield > 0) pickC = "boost";
          if (pickC === "card" && ((!rm || isActor) ? slGiveCard(pl, landSq, "🎁 ") : (popText("🎁 +1 CARD!", crC.x, crC.y - crC.cw * 0.7, "#e9d5ff", crC.cw * 0.5, 1100), true))) {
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
            var bDest = Math.min(curMax, landSq + 3), bPath = [];
            for (var bs = landSq + 1; bs <= bDest; bs++) bPath.push(bs);
            popText("🎁 TURBO +3! 🚀", crC.x, crC.y - crC.cw * 0.7, "#4ade80", crC.cw * 0.52, 1150);
            setMsg("🎁 " + pl.name + " got a +3 Turbo Boost!");
            animatePath(pl, bPath, function (hitTrapB) {
              updateHUD();
              if (hitTrapB) { finishTurn(false, isActor); return; }
              var bPos = plTokPos(pl, tokIdx);
              if (bPos === curMax && !plFinished(pl)) {
                var tpB1 = cellCenter(curMax, size);
                playSfx("home", slPan(tpB1.x, tpB1.y, 1.35)); playCrowd("cheer", slPan(tpB1.x, tpB1.y));
                popText("♟️ TOKEN 1 HOME! (1/2)", tpB1.x, tpB1.y - tpB1.cw * 0.7, "#fde047", tpB1.cw * 0.48, 1250);
                spawnBurst(tpB1.x, tpB1.y, ["#fde047", pl.color, "#ffffff"], 24, { sp: 1.4, spr: 3.2, g: 0.04 });
                updateHUD(); finishTurn(true, isActor, "crate");
                return;
              }
              if (plFinished(pl)) {
                var bp100 = cellCenter(curMax, size), bPlaceNum = (st.order ? st.order.length : 0) + 1;
                slCamFocus(bp100.x, bp100.y, 1.34, 1450);
                st.winner = pl; st.busy = false; if (!rm) slClearSave();
                setMsg(bPlaceNum === 1 ? ("🏆 " + pl.name + " wins!") : ((bPlaceNum === 2 ? "🥈 " : "🥉 ") + pl.name + " finished " + (bPlaceNum === 2 ? "2nd!" : "3rd!")));
                var vWinS = playVoice("win", 0, { priority: true }); playSfx("win", 0, { stinger: !!vWinS }); playCrowd("cheer"); celebrate(pl, bPlaceNum); vibrate([40, 40, 80]);
                if (rm && isActor) pushOnlineState(st.turn, pIdx, pl.name + " wins!");
                if (!rm && !st.showcase && st.players.length >= 3 && finRecord(st, pl)) { updateHUD(); later(slFinShow, Math.round(api.dur(3950))); return; }
                later(function () { view = "result"; render(); }, Math.round(api.dur(4100)));
                return;
              }
              var bFlHead = pl.flute > 0 ? snakeHeadForTail(bPos) : 0;
              if (bFlHead > 0) { pl.flute = 0; st._camZoom = camModeNow() !== "off"; st._camScale = 1.42; setMsg("🪈 " + pl.name + " charmed a snake UP to Sq " + bFlHead + "!"); animateFluteRide(pl, bFlHead, function () { updateHUD(); finishTurn(rolledSix, isActor); }, tokIdx); }
              else if (LADDERS[bPos]) { var bUp = LADDERS[bPos], bGold = !!(st.goldLadder && st.goldLadder === bPos); st._camZoom = camModeNow() !== "off"; st._camScale = 1.44; slStat(pIdx).ladders++; if (bGold) pl.goldClimb = (pl.goldClimb || 0) + 1; setMsg(pl.name + " climbed ladder to " + bUp + "!"); animateJump(pl, bUp, true, function () { if (!rm || isActor) slGiveCard(pl, bUp, null, true); updateHUD(); finishTurn(rolledSix || bGold, isActor, bGold ? "crate" : ""); }, tokIdx, bGold); }
              else if (SNAKES[bPos]) { slHandleSnakeHit(pIdx, bPos, tokIdx, rolledSix, isActor); }
              else finishTurn(rolledSix, isActor);
            }, true, tokIdx);
          } else {
            if (pl.shield > 0) {
              pl.shield = 0; slStat(pIdx).blocked++;
              popText("🛡️ SLIP BLOCKED!", crC.x, crC.y - crC.cw * 0.7, "#7dd3fc", crC.cw * 0.48, 1150);
              setMsg("🛡️ " + pl.name + "'s Shield blocked an icy crate trap!");
              updateHUD(); finishTurn(rolledSix, isActor);
            } else {
              var sDest = Math.max(1, landSq - 2), sPath = [];
              for (var ss = landSq - 1; ss >= sDest; ss--) sPath.push(ss);
              popText("❄️ ICY SLIP -2!", crC.x, crC.y - crC.cw * 0.7, "#93c5fd", crC.cw * 0.5, 1150);
              setMsg("❄️ " + pl.name + " hit an icy crate trap (-2)!");
              animatePath(pl, sPath, function (hitTrapS) {
                updateHUD();
                if (hitTrapS) { finishTurn(false, isActor); return; }
                var sPos = plTokPos(pl, tokIdx);
                var sFlHead = pl.flute > 0 ? snakeHeadForTail(sPos) : 0;
                if (sFlHead > 0) { pl.flute = 0; st._camZoom = camModeNow() !== "off"; st._camScale = 1.42; setMsg("🪈 " + pl.name + " charmed a snake UP to Sq " + sFlHead + "!"); animateFluteRide(pl, sFlHead, function () { updateHUD(); finishTurn(rolledSix, isActor); }, tokIdx); }
                else if (LADDERS[sPos]) { var sUp = LADDERS[sPos], sGold = !!(st.goldLadder && st.goldLadder === sPos); st._camZoom = camModeNow() !== "off"; st._camScale = 1.44; slStat(pIdx).ladders++; if (sGold) pl.goldClimb = (pl.goldClimb || 0) + 1; setMsg(pl.name + " climbed ladder to " + sUp + "!"); animateJump(pl, sUp, true, function () { if (!rm || isActor) slGiveCard(pl, sUp, null, true); updateHUD(); finishTurn(rolledSix || sGold, isActor, sGold ? "crate" : ""); }, tokIdx, sGold); }
                else if (SNAKES[sPos]) { slHandleSnakeHit(pIdx, sPos, tokIdx, rolledSix, isActor); }
                else finishTurn(rolledSix, isActor);
              }, false, tokIdx);
            }
          }
        } else {
          for (var mgK in SNAKES) {
            var mgH = +mgK;
            if (mgH - SNAKES[mgK] >= bossDropMin() && mgH - landSq >= 1 && mgH - landSq <= 2) { playCrowd("gasp", slSqPan(mgH)); break; }
          }
          finishTurn(rolledSix, isActor);
        }
    }

    function canRollNow() {
      if (!st || st.paused || st.busy || st.winner || st.waitSyncId) return false;
      if (rm) return !rm.spectator && st.players[st.turn].uid === rm.uid;
      return !st.players[st.turn].bot;
    }

    function rollDice(byBot, afterCard) {
      if (st && st.paused) return;
      var playedCard = false;
      if (byBot === true) { if (rm || !st || st.busy || st.winner || C.P.tab !== "snakes" || !st.players[st.turn].bot) return; if (!afterCard) playedCard = slBotCards(st.players[st.turn]); }
      else {
        if (!canRollNow()) return;
        var isAuto = byBot === "pilot" || byBot === "bonus" || byBot === "timeout";
        var curPl = st.players[st.turn];
        if (!isAuto) {
          if (slIsLocal()) {
            if (curPl && curPl.pilot) {
              curPl.pilot = false;
              if (size) popText("✋ " + curPl.name.toUpperCase() + " MANUAL", size / 2, (sizeH || boardH(size)) * 0.46, "#fde047", size * 0.048, 850, false, true);
            }
          } else {
            st.afkCount = 0;
            if (st.afkPilot || autoModeNow() === "pilot") {
              st.afkPilot = false;
              if (autoModeNow() === "pilot") setPref("autoMode", "smart");
              if (size) popText("✋ MANUAL", size / 2, (sizeH || boardH(size)) * 0.46, "#fde047", size * 0.052, 850, false, true);
            }
          }
        } else if (!afterCard && slCardsOn() && (byBot === "pilot" || st.afkPilot || (slIsLocal() && curPl && curPl.pilot))) {
          playedCard = slBotCards(curPl);
        }
      }
      if (playedCard) {
        clearTimeout(slPilotT); slPilotT = 0; slTimer.stop(); st.bonusAuto = false;
        var cardTurn = st.turn;
        st.busy = true; armBusyWatch(); updateHUD();
        later(function () {
          if (st && !st.winner && st.turn === cardTurn) {
            st.busy = false; st._busyAt = 0; clearTimeout(slBusyWatchT); slBusyWatchT = 0;
            rollDice(byBot, true);
          }
        }, Math.round(api.dur(640)));
        return;
      }
      cam.hold = null;
      clearTimeout(slPilotT); slPilotT = 0; slTimer.stop(); st.bonusAuto = false;
      var rngFnS = (!rm && st.rng) ? st.rng : Math.random;
      var finalVal = st.force ? (function () { var fv = st.force; st.force = 0; return fv; })() : (1 + Math.floor(rngFnS() * 6)), actor = st.turn, ms = diceThrowDur(rm ? 780 : 1000);
      var sentEarly = false;
      if (rm && !st.nudgeArmed) {
        sentEarly = true;
        st.rollId = Math.max((st.rollId || 0) + 1, Date.now());
        rm.lastRollId = st.rollId;
        if (rm.seenRolls) rm.seenRolls[st.rollId] = 1;
        rmUpdate({
          "sl.lastMove": { by: actor, val: finalVal, id: st.rollId },
          "sl.dice": finalVal
        }, 2, "move");
      }
      st.busy = true; armBusyWatch(); updateHUD();
      playSfx("dice", slCardPan(actor));
      clearTimeout(diceT);
      st.dice = finalVal; st.players[actor].lastDice = finalVal;
      dieVisual(actor, finalVal, ms);
      diceT = later(function () {
        if (api.getDiceThrow && api.getDiceThrow() === "slam" && size) { addRing(size / 2, (sizeH || boardH(size)) / 2, st.players[actor].color, size * 0.24, 460); microShakeEl(q(".bg-cv-wrap", host)); vibrate(14); }
        if (!sentEarly) st.rollId = Math.max((st.rollId || 0) + 1, Date.now());
        if (slCardsOn() && st.nudgeArmed && !st.players[actor].bot && !slIsPilot()) {
          st.nudgeArmed = false;
          slShowNudge(actor, finalVal);
          return;
        }
        if (st.nudgeArmed) {
          st.nudgeArmed = false;
          if (slCardsOn() && st.players[actor] && !st.players[actor].bot && st.players[actor].cards) {
            st.players[actor].cards.nudge = (st.players[actor].cards.nudge | 0) + 1;
          }
        }
        if (rm && !sentEarly) {
          rm.lastRollId = st.rollId;
          if (rm.seenRolls) rm.seenRolls[st.rollId] = 1;
          rmUpdate({
            "sl.lastMove": { by: actor, val: finalVal, id: st.rollId },
            "sl.dice": finalVal
          }, 2, "move");
        }
        executeMove(actor, finalVal, true);
      }, ms + 60);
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
        closeCardDrawer(); clearTimeout(botT); clearTimeout(slPilotT); clearTimeout(slBusyWatchT); slBusyWatchT = 0; slTimer.stop(); slNudge(-1);
        if (wrap && !old) wrap.insertAdjacentHTML("beforeend", pauseOverlayHTML("sl"));
      } else {
        if (old) old.remove();
        updateHUD(); maybeBot(); kickLoop();
      }
      var pb = host && q("[data-sl='pause']", host);
      if (pb) { pb.classList.toggle("on", st.paused); pb.innerHTML = ico(st.paused ? "play" : "pause"); icons(); }
    }
    function slExitToSetup() {
      gen++; slNudge(-1); slTimer.stop(); clearTimeout(slPilotT); clearTimeout(slNudgeT); slNudgeT = 0; clearTimeout(slBusyWatchT); slBusyWatchT = 0; clearTimeout(diceT); clearTimeout(botT);
      setAgPaused(false);
      if (st && st.showcase) showcaseSpeedOff();
      if (rm) { leaveOnline(); return; }
      var backBr = !!(st && st.tournKey && slBr);
      if (st && !st.winner) slSaveGame();
      st = null; view = backBr ? "bracket" : "setup"; render();
    }

    var lastBellAt = 0;
    function sendEmoji(emo, isBell) {
      if (!st || !rm) return;
      var now = Date.now();
      if (isBell) {
        if (now - lastBellAt < 6000) { if (size) popText("🔔 WAIT…", size / 2, (sizeH || boardH(size)) * 0.36, "#94a3b8", size * 0.044, 700, false, true, "minor"); return; }
        lastBellAt = now;
      }
      var myIdx = rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
      if (myIdx < 0) {
        if (size) popText("👁️ " + emo, size / 2, (sizeH || boardH(size)) * 0.22, "#7dd3fc", size * 0.056, 1100);
      } else {
        showReaction(myIdx, emo);
      }
      if (isBell) {
        triggerHurryFx(q("#sl-chip-" + st.turn, host), q("#sl-dw-" + st.turn, host));
      } else {
        playSfx("click");
      }
      rm.F.updateDoc(rm.ref, { "sl.react": { by: myIdx, emo: emo, bell: !!isBell, target: st.turn, name: savedName(), id: now } }).catch(function () { });
    }

    /* ---------- Online Rooms for Snakes & Ladders ---------- */
    function slActivePlayers(pls, excludeUid) {
      return (pls || []).filter(function (p) { return p && p.uid !== excludeUid && !p.left && !p.done; });
    }
    function sendSlForfeit(r, curSt) {
      if (!r || r.spectator || !r.data || r.data.status !== "playing" || !curSt) return;
      var myP = curSt.players.find(function (p) { return p.uid === r.uid; });
      var myNm = (myP && myP.name) || savedName();
      var leftArr = ((r.data.sl && Array.isArray(r.data.sl.leftUids)) ? r.data.sl.leftUids : []).slice();
      if (leftArr.indexOf(r.uid) < 0) leftArr.push(r.uid);
      var up = { "sl.leftUids": leftArr };
      up["players." + r.uid + ".left"] = true;
      var rem = slActivePlayers(curSt.players, r.uid);
      if (rem.length === 1) {
        var sole = rem[0];
        up.status = "finished"; up.forfeitId = r.uid; up.endReason = "forfeit";
        up["sl.winner"] = curSt.players.indexOf(sole);
        up["sl.msg"] = "🚪 " + myNm + " left — " + sole.name + " wins!";
      } else if (rem.length >= 2 && curSt.players[curSt.turn] && curSt.players[curSt.turn].uid === r.uid) {
        var nx = curSt.turn, nS = curSt.players.length, kk;
        for (kk = 1; kk <= nS; kk++) { var ci = (curSt.turn + kk) % nS; if (curSt.players[ci].uid !== r.uid && !curSt.players[ci].left && !curSt.players[ci].done) { nx = ci; break; } }
        var fId = Math.max((curSt.rollId || 0) + 1, Date.now());
        up["sl.turn"] = nx; up["sl.rollId"] = fId;
        up["sl.msg"] = "🚪 " + myNm + " left — " + turnTxt(curSt.players[nx].name);
      } else {
        up["sl.msg"] = "🚪 " + myNm + " left the match";
      }
      r.F.updateDoc(r.ref, up).catch(function () { });
    }
    if (!window._slUnloadBound) {
      window._slUnloadBound = true;
      window.addEventListener("pagehide", function () { if (rm && st && !st.winner) sendSlForfeit(rm, st); });
    }
    function leaveOnline() {
      if (!rm) return;
      closeQuickChatDrawer(); closeCardDrawer();
      clearOnlineRoom("snakes");
      var r = rm, prevSt = st; rm = null; lookEnd(); st = null; gen++; hiddenAnims = []; slTimer.stop(); clearTimeout(slPilotT); slPilotKey = ""; clearTimeout(slNudgeT); slNudgeT = 0;
      clearTimeout(r.wd); clearTimeout(r.syncT); clearTimeout(slBusyWatchT); slBusyWatchT = 0;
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
        sendSlForfeit(r, prevSt);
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
            var rTitle = normRoomTitle(cfg.roomTitle); saveRoomTitle(rTitle);
            var pl = {}; pl[f.uid] = { name: name, piece: cfg.myPiece || "", avatar: initAv, badge: badgeLabelOf(getEquippedBadge()), joinedAt: Date.now() };
            return F.setDoc(ref, {
              gameType: "snakes", status: "waiting", hostId: f.uid, roomTitle: rTitle, turnSec: normTurnSec(C.P.turnSec), maxPlayers: cfg.count,
              diff: cfg.diff, powerCards: !!cfg.onlineCards, crates: !!cfg.crates, coins: !!cfg.coins, shiftFreq: cfg.shiftFreq || "normal", weather: cfg.weather || "clear", goldLadder: !!cfg.goldLadder, venom: !!cfg.venom, escalation: !!cfg.escalation, shrink: !!cfg.shrink, survival: !!cfg.survival, snakeEggs: !!cfg.snakeEggs, swaps: !!cfg.swaps, sprint: !!cfg.sprint, fog: !!cfg.fog, finishRule: cfg.finishRule || "exact", egSlither: egSlitherOnFor(cfg.diff), mapMode: cfg.mapMode || "classic",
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
      var pos = uids.map(function () { return 1; });
      var df = (isRematch && rm.rematchDiff && DIFFS[rm.rematchDiff]) ? rm.rematchDiff : ((d.sl && d.sl.diff && DIFFS[d.sl.diff]) ? d.sl.diff : (d.diff && DIFFS[d.diff] ? d.diff : cfg.diff));
      var useSp = (d.sl && d.sl.sprint != null) ? !!d.sl.sprint : (d.sprint != null ? !!d.sprint : !!cfg.sprint);
      var useFog = (d.sl && d.sl.fog != null) ? !!d.sl.fog : (d.fog != null ? !!d.fog : !!cfg.fog);
      var useFin = (d.sl && d.sl.finishRule) ? d.sl.finishRule : (d.finishRule || cfg.finishRule || "exact");
      var useEg = (d.sl && d.sl.egSlither != null) ? !!d.sl.egSlither : (d.egSlither != null ? !!d.egSlither : egSlitherOnFor(df));
      var useSF = (d.sl && d.sl.shiftFreq) ? d.sl.shiftFreq : (d.shiftFreq || cfg.shiftFreq || "normal");
      var useWea = (d.sl && d.sl.weather) ? d.sl.weather : (d.weather || cfg.weather || "clear");
      var useGL = (d.sl && d.sl.goldLadder != null) ? d.sl.goldLadder : (d.goldLadder ? pickGoldLadder() : 0);
      var useVnm = !!(d.venom || (d.sl && d.sl.venom));
      var useEsc = !!(d.escalation || (d.sl && d.sl.escalation));
      var useShr = !!(d.shrink || (d.sl && d.sl.shrink));
      var useSurv = !!(d.survival || (d.sl && d.sl.survival));
      var useEggs = !!(d.snakeEggs || (d.sl && d.sl.snakeEggs));
      var mMode = d.mapMode || cfg.mapMode || "classic";
      var seedVal = mMode === "random" ? Math.floor(10000 + Math.random() * 90000) : cfg.randSeed;
      applyLayout(df, { sprint: useSp, mapMode: mMode, randSeed: seedVal });
      if (d.goldLadder && !useGL) useGL = pickGoldLadder();
      var useSwaps = d.swaps ? slSpawnSwaps(null, useSp ? 1 : 2, [], true) : [];
      var useCards = !!d.powerCards, useCrates = !!d.crates, useCoins = !!d.coins;
      var initCards = uids.map(function () { return { gold: 0, shield: df === "hard" ? 1 : 0, nudge: 0, flute: 0, trap: 0 }; });
      var initCrates = useCrates ? slSpawnCrates([], null, useSp ? 2 : 3, [useSwaps], true) : [];
      var initCoins = useCoins ? slSpawnCoins([], null, useSp ? 5 : 6, [useSwaps, initCrates], true) : [];
      var initEggs = useEggs ? slSpawnEggs([], null, useSp ? 1 : 2, [useSwaps, initCrates, initCoins], true) : [];
      var nextRound = isRematch ? (((d.sl && d.sl.round) || 1) + 1) : 1;
      var rmRef = rm;
      var upStartS = {
        status: "playing",
        endReason: null,
        forfeitId: null,
        sl: { round: nextRound, turnSec: normTurnSec(d.turnSec != null ? d.turnSec : C.P.turnSec), powerCards: useCards, cards: initCards, shields: uids.map(function () { return 0; }), flutes: uids.map(function () { return 0; }), traps: [], cratesOn: useCrates, crates: initCrates, coinsOn: useCoins, coins: initCoins, plCoins: uids.map(function () { return 0; }), leftUids: [], lastCard: null, order: uids, positions: pos, turn: 0, dice: 6, rollId: 0, diff: df, shiftFreq: useSF, weather: useWea, goldLadder: useGL || 0, venom: useVnm, escalation: useEsc, shrink: useShr, shrunk: false, survival: useSurv, hearts: uids.map(function () { return 3; }), eliminated: uids.map(function () { return false; }), snakeEggs: useEggs, eggs: initEggs, swaps: useSwaps, sprint: useSp, fog: useFog, finishRule: useFin, egSlither: useEg, egStage: 0, mapTag: curMapTag || "", ladders: cloneSnakes(LADDERS), snakes: cloneSnakes(SNAKES), snakeMeta: JSON.parse(JSON.stringify(snakeMeta)), poisons: uids.map(function () { return 0; }), turnCount: 0, shiftsDone: 0, shiftId: 0, lastMove: null, winner: null, msg: d.players[uids[0]].name + "'s turn" }
      };
      if (isRematch) uids.forEach(function (u0) { upStartS["players." + u0 + ".left"] = false; });
      rm.F.updateDoc(rm.ref, upStartS).catch(function () { }).then(function () { if (rmRef) rmRef.starting = false; });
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
        var toId = Math.max((st.rollId || 0) + 1, Date.now());
        st.rollId = toId;
        if (rm.toCounts[tPl.uid] >= 2) {
          var leftArr = ((rm.data && rm.data.sl && Array.isArray(rm.data.sl.leftUids)) ? rm.data.sl.leftUids : []).slice();
          if (leftArr.indexOf(tPl.uid) < 0) leftArr.push(tPl.uid);
          var rem = slActivePlayers(st.players, tPl.uid);
          if (rem.length === 1) {
            rm.F.updateDoc(rm.ref, { status: "finished", forfeitId: tPl.uid, endReason: "forfeit", "sl.leftUids": leftArr, "sl.winner": st.players.indexOf(rem[0]), "sl.msg": "🚪 " + tPl.name + " disconnected — " + rem[0].name + " wins!" }).catch(function () { });
            return;
          }
          tPl.left = true; tPl.done = true;
          var nxD = finNext(st, turnIdx);
          rm.F.updateDoc(rm.ref, { "sl.leftUids": leftArr, "sl.turn": nxD, "sl.turnCount": (st.turnCount || 0) + 1, "sl.rollId": toId, "sl.msg": "🚪 " + tPl.name + " disconnected — " + turnTxt(st.players[nxD].name) }).catch(function () { });
          return;
        }
        var nx = finNext(st, turnIdx);
        rm.F.updateDoc(rm.ref, { "sl.turn": nx, "sl.turnCount": (st.turnCount || 0) + 1, "sl.rollId": toId, "sl.msg": tPl.name + " timed out — " + turnTxt(st.players[nx].name) }).catch(function () { });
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
    function attachRoom(code, ref, f, isHost, isSpec) {
      if (!isSpec) saveOnlineRoom("snakes", code);
      rm = { code: code, ref: ref, F: f.F, uid: f.uid, isHost: isHost, spectator: !!isSpec, data: null, lastRollId: 0, seenRolls: {}, lastCardId: 0, lastReactId: 0, lastShiftId: 0, toCounts: {}, pending: [], pendingShifts: [], unsub: null };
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
            if (!rm.spectator) saveOnlineRoom("snakes", rm.code);
            applyLayout(sl.diff, { sprint: !!sl.sprint, ladders: sl.ladders, snakes: sl.snakes, snakeMeta: sl.snakeMeta || null, mapTag: sl.mapTag || "" });
            var pls = sl.order.map(function (u, idx) {
              var cS = (Array.isArray(sl.cards) && sl.cards[idx]) ? { gold: sl.cards[idx].gold | 0, shield: sl.cards[idx].shield | 0, nudge: sl.cards[idx].nudge | 0, flute: sl.cards[idx].flute | 0, trap: sl.cards[idx].trap | 0 } : { gold: 0, shield: 0, nudge: 0, flute: 0, trap: 0 };
              var isL0 = !!(d.players && d.players[u] && d.players[u].left) || (Array.isArray(sl.leftUids) && sl.leftUids.indexOf(u) >= 0);
              var isEl0 = !!(Array.isArray(sl.eliminated) && sl.eliminated[idx]);
              return { uid: u, left: isL0, eliminated: isEl0, hearts: (Array.isArray(sl.hearts) && sl.hearts[idx] != null) ? (sl.hearts[idx] | 0) : 3, done: isL0 || isEl0, name: (d.players[u] && d.players[u].name) || "Player " + (idx + 1), badge: (d.players[u] && d.players[u].badge) || "", color: cols[idx], piece: (d.players[u] && d.players[u].piece) || "", avatar: (d.players[u] && d.players[u].avatar) || "", pos: sl.positions[idx] || 1, poison: (Array.isArray(sl.poisons) && sl.poisons[idx]) ? (sl.poisons[idx] | 0) : 0, shield: (Array.isArray(sl.shields) && sl.shields[idx]) ? (sl.shields[idx] | 0) : 0, flute: (Array.isArray(sl.flutes) && sl.flutes[idx]) ? (sl.flutes[idx] | 0) : 0, coins: (Array.isArray(sl.plCoins) && sl.plCoins[idx]) ? (sl.plCoins[idx] | 0) : 0, cards: cS, bot: false, anim: null };
            });
            preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
            var sFrq = sl.shiftFreq || d.shiftFreq || "normal";
            var mSh = diffMaxShifts(curDiff, !!sl.sprint, sFrq);
            st = { round: slRound, roomTitle: normRoomTitle(d.roomTitle || ""), turnSec: normTurnSec(sl.turnSec != null ? sl.turnSec : d.turnSec), onlineCards: !!sl.powerCards, cratesOn: !!sl.cratesOn, crates: Array.isArray(sl.crates) ? sl.crates.slice() : [], coinsOn: !!sl.coinsOn, coins: Array.isArray(sl.coins) ? sl.coins.slice() : [], traps: Array.isArray(sl.traps) ? sl.traps.slice() : [], fog: !!sl.fog, finishRule: sl.finishRule || "exact", weather: sl.weather || "clear", goldLadder: sl.goldLadder || 0, venom: !!sl.venom, escalation: !!sl.escalation, shrink: !!sl.shrink, shrunk: !!sl.shrunk, survival: !!(sl.survival != null ? sl.survival : d.survival), snakeEggs: !!(sl.snakeEggs != null ? sl.snakeEggs : d.snakeEggs), eggs: Array.isArray(sl.eggs) ? sl.eggs.map(function (e) { return { sq: e.sq, ttl: e.ttl }; }) : [], swaps: Array.isArray(sl.swaps) ? sl.swaps.slice() : [], swapsOn: !!(sl.swaps && sl.swaps.length), egSlither: !!sl.egSlither, egStage: sl.egStage || 0, players: pls, stats: [], t0: Date.now(), turn: sl.turn || 0, dice: sl.dice || 6, rollId: Math.max(sl.rollId || 0, (sl.lastMove && sl.lastMove.id) || 0), turnCount: sl.turnCount || 0, shiftsDone: sl.shiftsDone || 0, maxShifts: mSh, shiftFreq: sFrq, shiftEvery: calcShiftEvery(curDiff, pls.length, sFrq), shiftId: sl.shiftId || 0, busy: false, winner: null, msg: sl.msg || "" };
            gen++; hiddenAnims = []; clearTimeout(rm.syncT); rm.lastRollId = (sl.lastMove && sl.lastMove.id) || 0; rm.seenRolls = {}; if (rm.lastRollId) rm.seenRolls[rm.lastRollId] = 1; rm.lastCardId = (sl.lastCard && sl.lastCard.id) || 0; rm.toCounts = {}; rm.lastShiftId = sl.shiftId || 0; rm.lastBoardRev = sl.boardRev || 0; rm.pending = []; rm.pendingShifts = []; rm.pendingFinish = null;
            if (slRound === 1 && C.P.autoMode === "pilot") setPref("autoMode", "smart");
            particles = []; view = "game"; render();
          }
          armWatch(sl.turn || 0, JSON.stringify([sl.turn, sl.positions, sl.lastMove && sl.lastMove.id, sl.lastCard && sl.lastCard.id]));
          if (sl.react && sl.react.id && sl.react.id !== rm.lastReactId) {
            rm.lastReactId = sl.react.id;
            var myIdx = rm.spectator ? -1 : st.players.findIndex(function (p) { return p.uid === rm.uid; });
            if (sl.react.by < 0) {
              if (size) popText("👁️ " + (sl.react.name ? sl.react.name + ": " : "") + sl.react.emo, size / 2, (sizeH || boardH(size)) * 0.22, "#7dd3fc", size * 0.048, 1250);
            } else if (sl.react.by !== myIdx) {
              showReaction(sl.react.by, sl.react.emo);
            }
            if (sl.react.bell && sl.react.by !== myIdx) {
              var tgtBS = sl.react.target != null ? sl.react.target : st.turn;
              triggerHurryFx(q("#sl-chip-" + tgtBS, host), q("#sl-dw-" + tgtBS, host));
              if (tgtBS === myIdx && size) popText("🔔 HURRY UP!", size / 2, (sizeH || boardH(size)) * 0.34, "#fde047", size * 0.056, 1150, true, true);
            }
          }
          /* sync departed players */
          var anyNewLeftS = false, lUidsS = Array.isArray(sl.leftUids) ? sl.leftUids : [];
          st.players.forEach(function (plS) {
            var isLS = !!(d.players && d.players[plS.uid] && d.players[plS.uid].left) || lUidsS.indexOf(plS.uid) >= 0;
            if (isLS && !plS.left) { plS.left = true; plS.done = true; anyNewLeftS = true; if (size) popText("🚪 " + plS.name + " LEFT", size / 2, (sizeH || boardH(size)) * 0.28, "#cbd5e1", size * 0.048, 1250, true, true); }
          });
          if (anyNewLeftS && !st.winner && !rm.spectator) {
            var remS = slActivePlayers(st.players, "");
            if (remS.length === 1 && remS[0].uid === rm.uid) {
              rm.F.updateDoc(rm.ref, { status: "finished", endReason: "forfeit", "sl.winner": st.players.indexOf(remS[0]), "sl.msg": "🏆 " + remS[0].name + " wins by forfeit!" }).catch(function () { });
            }
            updateHUD();
          }
          if (st.onlineCards && sl.lastCard && sl.lastCard.id && sl.lastCard.id !== rm.lastCardId) {
            rm.lastCardId = sl.lastCard.id;
            var sc0 = sl.lastCard, scPl = st.players[sc0.by];
            if (scPl && scPl.uid !== rm.uid) {
              if (Array.isArray(sl.cards) && sl.cards[sc0.by]) scPl.cards = { gold: sl.cards[sc0.by].gold | 0, shield: sl.cards[sc0.by].shield | 0, nudge: sl.cards[sc0.by].nudge | 0, flute: sl.cards[sc0.by].flute | 0, trap: sl.cards[sc0.by].trap | 0 };
              if (Array.isArray(sl.shields) && sl.shields[sc0.by] != null) scPl.shield = sl.shields[sc0.by] | 0;
              if (Array.isArray(sl.flutes) && sl.flutes[sc0.by] != null) scPl.flute = sl.flutes[sc0.by] | 0;
              if (Array.isArray(sl.traps)) st.traps = sl.traps.slice();
              if (size) slTriggerCardCast(sc0.kind, scPl, cellCenter(primaryActivePos(scPl), size));
              playSfx(sc0.kind === "gold" ? "gold" : (sc0.kind === "nudge" ? "nudge" : (sc0.kind === "flute" ? "flute" : (sc0.kind === "trap" ? "mud" : "shield"))), slCardPan(sc0.by));
              updateHUD(); kickLoop();
            }
          }
          var handledMove = false;
          if (sl.lastMove && sl.lastMove.id && sl.lastMove.id !== rm.lastRollId && !(rm.seenRolls && rm.seenRolls[sl.lastMove.id])) {
            rm.lastRollId = sl.lastMove.id;
            if (rm.seenRolls) rm.seenRolls[sl.lastMove.id] = 1;
            st.rollId = Math.max(st.rollId || 0, sl.lastMove.id, sl.rollId || 0);
            var mv = sl.lastMove, mine = st.players[mv.by] && st.players[mv.by].uid === rm.uid;
            if (!mine) { if (rm.toCounts && st.players[mv.by]) rm.toCounts[st.players[mv.by].uid] = 0; handledMove = true; if (st.busy) { rm.pending = rm.pending || []; rm.pending.push(mv); } else playRemoteMove(mv); }
          }
          if (sl.boardRev && sl.boardRev > (rm.lastBoardRev || 0)) {
            rm.lastBoardRev = sl.boardRev;
            if (sl.boardRev !== st.boardRev) {
              if (sl.ladders) LADDERS = cloneSnakes(sl.ladders);
              if (sl.goldLadder != null) st.goldLadder = sl.goldLadder;
              var wasShr = !!st.shrunk;
              if (sl.shrunk != null) st.shrunk = !!sl.shrunk;
              if (sl.snakes && !(sl.shiftId && sl.shiftId > rm.lastShiftId)) setSnakeMap(sl.snakes, sl.snakeMeta || null);
              offKey = "";
              if (st.snakeEggs && Array.isArray(sl.eggs)) st.eggs = sl.eggs.map(function (e) { return { sq: e.sq, ttl: e.ttl }; });
              if (!wasShr && st.shrunk && size) {
                popText("🔥 SUDDEN-DEATH SHRINK!", size / 2, (sizeH || boardH(size)) * 0.38, "#fca5a5", size * 0.056, 1650, true, true);
                flashBoard("239,68,68", 0.42, 760); playSfx("danger"); playCrowd("gasp");
              } else if (sl.eggHatched && size) {
                popText("🐍 EGG HATCHED AT " + sl.eggHatched + "!", size / 2, (sizeH || boardH(size)) * 0.34, "#fca5a5", size * 0.052, 1550, true, true);
                flashBoard("239,68,68", 0.34, 620); playSfx("bite"); playSfx("snake");
              } else if (sl.ladders && size) {
                popText("🌋 ESCALATION! -1 🪜  +1 🐍", size / 2, (sizeH || boardH(size)) * 0.32, "#fb923c", size * 0.05, 1450, true, true);
                playSfx("danger");
              }
              drawFrame(); kickLoop();
            }
          }
          if (sl.shiftId && sl.shiftId > rm.lastShiftId && sl.snakes) {
            rm.lastShiftId = sl.shiftId;
            st.shiftsDone = sl.shiftsDone || st.shiftsDone;
            st.turnCount = sl.turnCount || st.turnCount;
            if (sl.egStage != null) st.egStage = sl.egStage;
            if (sl.shiftId !== st.shiftId) {
              var sNext = cloneSnakes(sl.snakes), sMov = Array.isArray(sl.egMoved) && sl.egMoved.length ? sl.egMoved : null, sLbl = sl.egLabel || "";
              if (st.busy) { rm.pendingShifts = rm.pendingShifts || []; rm.pendingShifts.push({ snakes: sNext, moved: sMov, label: sLbl, msg: sl.msg || "" }); }
              else {
                st.turn = sl.turn;
                st.players.forEach(function (p, i) { if (sl.positions[i]) p.pos = sl.positions[i]; });
                if (sl.msg) setMsg(sl.msg);
                st.busy = true; updateHUD();
                if (sMov) animateStaggeredSlither(sNext, sMov, sLbl, function () { continueAfterTurn(false); });
                else animateSlitherShift(sNext, function () { continueAfterTurn(false); });
              }
            }
          } else if (!handledMove && (!st.busy || (st.pendingNudge && sl.turn !== st.turn && (sl.turnCount || 0) > (st.turnCount || 0))) && ((sl.rollId || 0) >= (rm.lastRollId || 0) || (sl.turnCount || 0) > (st.turnCount || 0))) {
            if (st.pendingNudge) {
              clearTimeout(slNudgeT); slNudgeT = 0; clearTimeout(slBusyWatchT); slBusyWatchT = 0; st.pendingNudge = null; st.busy = false; st._busyAt = 0;
              var oldNbS = host && q(".lx-nudge-bar", host); if (oldNbS) oldNbS.remove();
            }
            if (st.waitSyncId && ((sl.rollId || 0) >= st.waitSyncId || (sl.turnCount || 0) > (st.turnCount || 0))) { st.waitSyncId = 0; st._waitAt = 0; clearTimeout(rm.syncT); }
            st.turn = sl.turn;
            if (sl.turnCount != null) st.turnCount = sl.turnCount;
            st.players.forEach(function (p, i) {
              if (sl.positions[i]) p.pos = sl.positions[i];
              if (Array.isArray(sl.poisons) && sl.poisons[i] != null) p.poison = sl.poisons[i] | 0;
              if (st.onlineCards && Array.isArray(sl.cards) && sl.cards[i]) p.cards = { gold: sl.cards[i].gold | 0, shield: sl.cards[i].shield | 0, nudge: sl.cards[i].nudge | 0, flute: sl.cards[i].flute | 0, trap: sl.cards[i].trap | 0 };
              if (st.onlineCards && Array.isArray(sl.shields) && sl.shields[i] != null) p.shield = sl.shields[i] | 0;
              if (st.onlineCards && Array.isArray(sl.flutes) && sl.flutes[i] != null) p.flute = sl.flutes[i] | 0;
              if (st.coinsOn && Array.isArray(sl.plCoins) && sl.plCoins[i] != null) p.coins = sl.plCoins[i] | 0;
            });
            if (st.onlineCards && Array.isArray(sl.traps)) st.traps = sl.traps.slice();
            if (st.cratesOn && Array.isArray(sl.crates)) st.crates = sl.crates.slice();
            if (st.coinsOn && Array.isArray(sl.coins)) st.coins = sl.coins.slice();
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
      var bWea = o.weather || cfg.weather || "clear";
      var bCoins = o.coins != null ? !!o.coins : !!cfg.coins;
      var bSwaps = o.swaps != null ? !!o.swaps : !!cfg.swaps;
      var bGL = o.goldLadder != null ? !!o.goldLadder : !!cfg.goldLadder;
      var bVnm = o.venom != null ? !!o.venom : !!cfg.venom;
      var bEsc = o.escalation != null ? !!o.escalation : !!cfg.escalation;
      var bShr = o.shrink != null ? !!o.shrink : !!cfg.shrink;
      var bSurv = o.survival != null ? !!o.survival : !!cfg.survival;
      var bEggs = o.snakeEggs != null ? !!o.snakeEggs : !!cfg.snakeEggs;
      var bTwin = o.twin != null ? !!o.twin : !!cfg.twin;
      slBr.active = mk; saveJsonLS(SL_BR_KEY, slBr);
      if (C.P.autoMode === "pilot") setPref("autoMode", "smart");
      gen++; clearTimeout(diceT); clearTimeout(botT); slTimer.stop(); clearTimeout(slPilotT); slClearSave(); rm = null; lookEnd(); applyLayout(bDiff, { sprint: bSprint, mapMode: bMap, randSeed: bSeed });
      var pls = [pa, pb].map(function (p) {
        return { bid: p.id, name: p.name, badge: !p.bot && p.id === 0 ? badgeLabelOf(getEquippedBadge()) : "", color: p.color, piece: p.piece || "", avatar: p.avatar || "", pos: 1, tokens: bTwin ? [1, 1] : null, coins: 0, poison: 0, flute: 0, goldClimb: 0, hearts: 3, eliminated: false, bot: !!p.bot, anim: null, shield: 0, cards: { gold: 0, shield: curDiff === "hard" ? 1 : 0, nudge: 0, flute: 0, trap: 0 } };
      });
      preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
      var bSF = o.shiftFreq || cfg.shiftFreq || "normal";
      var mSh0 = diffMaxShifts(curDiff, bSprint, bSF);
      var brSwaps = bSwaps ? slSpawnSwaps(pls, curMax === 50 ? 1 : 2, [], true) : [];
      var brCrates = bCrates ? slSpawnCrates([], pls, curMax === 50 ? 2 : 3, [brSwaps], true) : [];
      var brCoins = bCoins ? slSpawnCoins([], pls, curMax === 50 ? 5 : 6, [brSwaps, brCrates], true) : [];
      var brEggs = bEggs ? slSpawnEggs([], pls, curMax === 50 ? 1 : 2, [brSwaps, brCrates, brCoins], true) : [];
      st = { players: pls, tournKey: mk, fog: bFog, finishRule: bFin, weather: bWea, twin: bTwin, coinsOn: bCoins, coins: brCoins, swapsOn: bSwaps, swaps: brSwaps, goldLadder: bGL ? pickGoldLadder() : 0, venom: bVnm, escalation: bEsc, shrink: bShr, shrunk: false, survival: bSurv, snakeEggs: bEggs, eggs: brEggs, traps: [], egSlither: bEg, egStage: 0, stats: [], t0: Date.now(), force: 0, nudgeArmed: false, turn: 0, dice: 6, rollId: 0, turnCount: 0, shiftsDone: 0, maxShifts: mSh0, shiftFreq: bSF, shiftEvery: calcShiftEvery(curDiff, 2, bSF), shiftId: 0, cratesOn: bCrates, crates: brCrates, busy: false, winner: null, msg: bracketMatchLabel(mk) + " · " + turnTxt(pls[0].name) };
      particles = []; view = "game"; render();
    }
    function startOfflineMatch() {
      if (cfg.mode === "tourn") {
        var colsT = slColors(), ps4 = [];
        for (var ti = 0; ti < 4; ti++) {
          var nmT = (cfg.names[ti] || "").trim() || (cfg.bots[ti] ? "Bot " + ti : "Player " + (ti + 1));
          ps4.push({ name: nmT, bot: !!cfg.bots[ti], color: colsT[ti], piece: cfg.pieces[ti] || "", avatar: cfg.avatars[ti] || "" });
        }
        slBr = makeBracket("snakes", ps4, { diff: cfg.diff, shiftFreq: cfg.shiftFreq || "normal", weather: cfg.weather || "clear", coins: !!cfg.coins, swaps: !!cfg.swaps, goldLadder: !!cfg.goldLadder, venom: !!cfg.venom, escalation: !!cfg.escalation, shrink: !!cfg.shrink, survival: !!cfg.survival, snakeEggs: !!cfg.snakeEggs, twin: !!cfg.twin, sprint: !!cfg.sprint, fog: !!cfg.fog, finishRule: cfg.finishRule || "exact", egSlither: egSlitherOnFor(cfg.diff), crates: !!cfg.crates, mapMode: cfg.mapMode || "classic", randSeed: cfg.randSeed });
        saveJsonLS(SL_BR_KEY, slBr);
        view = "bracket"; render();
        return;
      }
      if (C.P.autoMode === "pilot") setPref("autoMode", "smart");
      var mSeedS = normSeed(cfg.matchSeed) || makeSeedCode();
      var effMapMode = normSeed(cfg.matchSeed) && cfg.mapMode === "random" ? "random" : cfg.mapMode;
      var effSeedBoard = normSeed(cfg.matchSeed) ? mSeedS : cfg.randSeed;
      gen++; clearTimeout(diceT); clearTimeout(botT); slTimer.stop(); clearTimeout(slPilotT); slClearSave(); rm = null; lookEnd(); applyLayout(cfg.diff, { sprint: !!cfg.sprint, mapMode: effMapMode, randSeed: effSeedBoard });
      var isShow = !!cfg.showcase, cols = slColors(), pls = [], i, nm;
      if (isShow) {
        showcaseSpeedOn();
        var shPcs = mixUniquePieces(4);
        for (i = 0; i < 4; i++) {
          pls.push({ name: SHOWCASE_NAMES[i], color: cols[i], piece: shPcs[i] || "", pos: 1, hearts: 3, eliminated: false, bot: true, anim: null, shield: 0, cards: { gold: 0, shield: curDiff === "hard" ? 1 : 0, nudge: 0 } });
        }
      } else {
        showcaseSpeedOff();
        for (i = 0; i < cfg.count; i++) {
          var isBotS = cfg.mode === "local" ? !!cfg.localBots[i] : (cfg.mode === "ai" && i > 0);
          nm = (cfg.names[i] || "").trim() || (isBotS ? "Bot " + (i + 1) : "Player " + (i + 1));
          pls.push({ name: nm, badge: !isBotS && i === 0 ? badgeLabelOf(getEquippedBadge()) : "", color: cols[i], piece: cfg.pieces[i] || "", avatar: cfg.avatars[i] || "", trail: cfg.trails[i] || "", pos: 1, tokens: cfg.twin ? [1, 1] : null, coins: 0, poison: 0, flute: 0, goldClimb: 0, hearts: 3, eliminated: false, bot: isBotS, anim: null, shield: 0, cards: { gold: 0, shield: curDiff === "hard" ? 1 : 0, nudge: 0, flute: 0, trap: 0 } });
        }
      }
      preloadPlayerPieces(pls); preloadPlayerAvatars(pls);
      var mSh0 = diffMaxShifts(curDiff, !!cfg.sprint, cfg.shiftFreq || "normal");
      var offSwaps = cfg.swaps ? slSpawnSwaps(pls, curMax === 50 ? 1 : 2, [], true) : [];
      var offCrates = cfg.crates ? slSpawnCrates([], pls, curMax === 50 ? 2 : 3, [offSwaps], true) : [];
      var offCoins = cfg.coins ? slSpawnCoins([], pls, curMax === 50 ? 5 : 6, [offSwaps, offCrates], true) : [];
      var offEggs = cfg.snakeEggs ? slSpawnEggs([], pls, curMax === 50 ? 1 : 2, [offSwaps, offCrates, offCoins], true) : [];
      var useF2FS = !!(cfg.mode === "local" && cfg.count === 2 && !isShow && cfg.faceToFace && !pls.some(function (pp) { return pp.bot; }));
      st = { players: pls, seed: mSeedS, rng: makeMatchRng(mSeedS), showcase: isShow, faceToFace: useF2FS, fog: !!cfg.fog, finishRule: cfg.finishRule || "exact", weather: cfg.weather || "clear", twin: !!cfg.twin && !isShow, coinsOn: !!cfg.coins, coins: offCoins, swapsOn: !!cfg.swaps, swaps: offSwaps, goldLadder: cfg.goldLadder ? pickGoldLadder() : 0, venom: !!cfg.venom, escalation: !!cfg.escalation, shrink: !!cfg.shrink, shrunk: false, survival: !!cfg.survival, snakeEggs: !!cfg.snakeEggs, eggs: offEggs, traps: [], egSlither: egSlitherOnFor(cfg.diff), egStage: 0, stats: [], t0: Date.now(), force: 0, nudgeArmed: false, turn: 0, dice: 6, rollId: 0, turnCount: 0, shiftsDone: 0, maxShifts: mSh0, shiftFreq: cfg.shiftFreq || "normal", shiftEvery: calcShiftEvery(curDiff, pls.length, cfg.shiftFreq || "normal"), shiftId: 0, cratesOn: !!cfg.crates, crates: offCrates, busy: false, winner: null, msg: isShow ? "📺 Live Showcase (4 Bots · 2×)" : turnTxt(pls[0].name) };
      particles = []; view = "game"; render();
    }

    var slNudge = makeNudger(function (i) { return q("#sl-dw-" + i, host); });
    function updateHUD() {
      if (!st || !host) return;
      if (st.winner || (st._drwTurn != null && st._drwTurn !== st.turn)) closeCardDrawer();
      st._drwTurn = st.turn;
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
        w.classList.toggle("dice-nudge", !!(st.nudgeArmed && ready));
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
        el.classList.toggle("lx-elim", !!p.eliminated);
        finMark(st, el, p);
        var hrtEl = el.querySelector(".sl-hearts-wrap");
        if (hrtEl) { var hh = slHeartsHTML(p); if (hrtEl.getAttribute("data-h") !== hh) { hrtEl.setAttribute("data-h", hh); hrtEl.innerHTML = hh; } }
        el.style.setProperty("--c", p.color); el.style.setProperty("--cd", shade(p.color, -0.4));
        var dispPos = (st.twin && p.tokens) ? Math.round((p.tokens[0] + p.tokens[1]) / 2) : p.pos;
        var posEl = el.querySelector(".sl-pos");
        if (posEl) posEl.textContent = (st.twin && p.tokens) ? primaryActivePos(p) : p.pos;
        var barEl = el.querySelector(".sl-pbar i");
        if (barEl) barEl.style.width = Math.min(100, Math.round(dispPos / curMax * 100)) + "%";
        var mp = q("#sl-mid-p-" + idx, host);
        if (mp) {
          var mh = slMidPilotHTML(idx);
          if (mp.getAttribute("data-h") !== mh) { mp.setAttribute("data-h", mh); mp.innerHTML = mh; }
          mp.classList.toggle("empty", !mh);
        }
        var ft = q("#sl-pfoot-" + idx, host);
        if (ft) {
          var fh = slPlayerFootHTML(idx);
          if (ft.getAttribute("data-h") !== fh) { ft.setAttribute("data-h", fh); ft.innerHTML = fh; }
          cardGainFx(ft, p.cards);
          ft.classList.toggle("empty", !fh);
          ft.classList.toggle("lx-idle-tray", !!(slIsLocal() && st.players.length >= 3 && !st.winner && idx !== st.turn));
        }
      });
      var fdS = q("#sl-focus-dock", host);
      if (fdS) {
        var fIdxS = slUseFocusDock() ? slFocusPlayerIdx() : -1;
        if (fIdxS >= 0 && st.players[fIdxS]) {
          var fpS = st.players[fIdxS], fdhS = slFocusDockHTML(fIdxS);
          fdS.style.setProperty("--fc", fpS.color);
          if (fdS._fi !== fIdxS) { fdS._fi = fIdxS; fdS._cn = null; }
          if (fdS.getAttribute("data-h") !== fdhS) { fdS.setAttribute("data-h", fdhS); fdS.innerHTML = fdhS; }
          cardGainFx(fdS, fpS.cards);
          fdS.classList.remove("empty");
          fdS.classList.toggle("is-turn", fIdxS === st.turn && !st.winner);
          fdS.classList.toggle("idle-hand", fIdxS !== st.turn && !st.winner);
        } else {
          if (fdS.getAttribute("data-h") !== "") { fdS.setAttribute("data-h", ""); fdS.innerHTML = ""; }
          fdS._fi = -1; fdS._cn = null;
          fdS.classList.add("empty");
          fdS.classList.remove("is-turn", "idle-hand");
        }
      }
      var dbEl = q("#sl-dbadge", host);
      if (dbEl) {
        var rem = Math.max(0, (st.maxShifts || 0) - (st.shiftsDone || 0));
        var egRem = st.egSlither ? Math.max(0, 3 - (st.egStage || 0)) : 0;
        var shiftCnt = rem > 0 ? rem : egRem;
        var wTag = (st.weather === "wind" ? " 🌬️" : (st.weather === "monsoon" ? " 🌧️" : "")) + (st.shrunk ? " 🔥" : "") + (st.survival ? " ❤️" : "") + (st.snakeEggs && st.eggs && st.eggs.length ? (" 🥚" + st.eggs.length) : "");
        dbEl.textContent = (curMax === 50 ? "⚡50 · " : "") + DIFFS[curDiff].name.toUpperCase() + (shiftCnt > 0 ? " · 🐍" + shiftCnt : "") + wTag;
        var sAlert = isShiftAlert();
        dbEl.classList.toggle("sl-stir", sAlert);
        var cvW = q(".bg-cv-wrap", host); if (cvW) cvW.classList.toggle("sl-stir-wrap", sAlert);
      }
      var rEl = q("#sl-race", host);
      if (rEl && st.players.length) {
        var rPosOf = function (pp) { return (st.twin && pp.tokens) ? Math.max(1, Math.round((pp.tokens[0] + pp.tokens[1]) / 2)) : pp.pos; };
        var rTitOf = function (pp) { return (st.twin && pp.tokens) ? (pp.name + " · " + pp.tokens[0] + " & " + pp.tokens[1]) : (pp.name + " · Sq " + pp.pos); };
        if (rEl.children.length !== st.players.length) {
          rEl.innerHTML = st.players.map(function (pp) {
            var rp = rPosOf(pp);
            return '<div style="flex:' + rp + ';background:' + pp.color + '" title="' + esc(rTitOf(pp)) + '">' + rp + '</div>';
          }).join("");
        } else {
          for (var ri = 0; ri < st.players.length; ri++) {
            var ppR = st.players[ri], rpR = rPosOf(ppR), barD = rEl.children[ri];
            barD.style.flex = String(rpR);
            barD.style.background = ppR.color;
            barD.title = rTitOf(ppR);
            barD.textContent = String(rpR);
          }
        }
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
      syncAutoBtn(q("#sl-auto-btn", host), local, !!st.afkPilot);
      var canTimer = can && !st.busy && !st.winner && !st.finPanel && !slIsPilot();
      var tKey = st.turn + "|" + (st.rollId || 0) + "|" + (st.turnCount || 0) + "|" + (pl ? pl.pos : 0);
      var tMsS = rm ? ((st.turnSec != null ? st.turnSec : 18) * 1000) : turnClockMs();
      slTimer.sync(canTimer && tMsS > 0 ? st.turn : -1, tKey, !local && tMsS > 0 && !!(rm || autoModeNow() !== "off"), tMsS);
      setEndgameTension(!st.winner && !st.paused && st.players.some(function (pp) { if (pp.done) return false; var ap = primaryActivePos(pp); return ap >= curMax - 8 && ap < curMax; }));
      slScheduleAuto();
    }

    function renderSetup() {
      var inPlace = !!(host && host.querySelector(".arc-lobby"));
      if (host) host.classList.toggle("ag-no-enter", inPlace);
      var K0 = dkit(); if (K0) K0.css();
      var m = cfg.mode, cols = slColors(), i;
      var brBan = (slBr && nextBracketMatch(slBr)) ? '<div class="lx-resume ag-glass lx-enter"><div class="lx-res-info"><div class="lx-res-t">🏆 Active 4P Cup Bracket</div><div class="lx-res-s">Next: ' + esc(bracketMatchLabel(nextBracketMatch(slBr))) + '</div></div><button type="button" class="lx-res-go" data-sl="tr_open">Open</button><button type="button" class="lx-res-x" data-sl="tr_clear" aria-label="Clear bracket">✕</button></div>' : '';
      var h = '<div class="bg-box lx arc-lobby">' + rejoinBannerHTML("sl", "snakes") + brBan + slResumeHTML() + slProfileHTML();

      /* QUICK START: 1-Tap Friendly Setup Presets */
      var isSlSprint = m === "ai" && cfg.count === 2 && cfg.sprint && !cfg.showcase;
      var isSlClass = m === "ai" && cfg.count === 4 && !cfg.sprint && !cfg.showcase;
      var isSlParty = m === "local" && cfg.count === 4 && !cfg.showcase;
      var isSlNet = m === "online";
      h += '<div class="arc-qs lx-enter" style="animation-delay:.03s"><div class="arc-qs-hd"><span>⚡ Quick Start</span><small>Tap again to launch</small></div><div class="arc-qs-grid">' +
        '<button type="button" class="arc-qs-btn' + (isSlSprint ? " on" : "") + '" data-sl="qpreset" data-k="sprint2" style="--qc:#f59e0b;--qc2:#ea580c;--qsh:#b45309"><i>⚡</i><b>2-Min Sprint</b><span>50-Sq · 2P</span></button>' +
        '<button type="button" class="arc-qs-btn' + (isSlClass ? " on" : "") + '" data-sl="qpreset" data-k="classic4" style="--qc:#0ea5e9;--qc2:#2563eb;--qsh:#1d4ed8"><i>🎲</i><b>Classic 100</b><span>vs Bots · 4P</span></button>' +
        '<button type="button" class="arc-qs-btn' + (isSlParty ? " on" : "") + '" data-sl="qpreset" data-k="party4" style="--qc:#10b981;--qc2:#059669;--qsh:#047857"><i>🎉</i><b>4P Party</b><span>Same phone</span></button>' +
        '<button type="button" class="arc-qs-btn' + (isSlNet ? " on" : "") + '" data-sl="qpreset" data-k="online" style="--qc:#ec4899;--qc2:#8b5cf6;--qsh:#9d174d"><i>🌐</i><b>Online</b><span>Friends</span></button>' +
        '</div></div>';

      /* DECK 1: Core Match Setup (Mode, Format, Difficulty, Players) */
      h += '<div class="arc-deck arc-core lx-enter" style="animation-delay:.06s">';
      h += '<div class="arc-sec-hd"><span class="arc-step">1</span><span class="arc-sec-ic" style="--c1:#3b82f6;--c2:#6366f1">' + ico("gamepad-2") + '</span><span>Mode &amp; Setup</span></div>';
      h += '<div class="lx-g2 arc-mgrid">' + [
        ["ai", "bot", "vs Bots", "Solo arcade", "#3b82f6", "#4f46e5", "#1d4ed8"],
        ["local", "users", "Pass & Play", "Same phone", "#10b981", "#059669", "#047857"],
        ["online", "wifi", "Online", "Play or watch", "#ec4899", "#8b5cf6", "#9d174d"],
        ["tourn", "trophy", "4P Cup", "Knockout cup", "#f59e0b", "#ea580c", "#b45309"]
      ].map(function (t) {
        return '<button type="button" data-sl="mode" data-k="' + t[0] + '" class="lx-tile arc-t arc-mode' + (m === t[0] ? " on" : "") + '" style="--tc:' + t[4] + ';--tc2:' + t[5] + ';--tsh:' + t[6] + '"><span class="ic">' + ico(t[1]) + '</span><span class="arc-mt"><span class="t">' + t[2] + '</span><span class="s">' + t[3] + '</span></span></button>';
      }).join("") + '</div>';

      h += '<div class="arc-sec-hd" style="margin-top:9px"><span class="arc-sec-ic" style="--c1:#0ea5e9;--c2:#2563eb">' + ico("flag") + '</span><span>Board Format' + (m === "online" ? ' · Host' : '') + '</span></div>';
      h += '<div class="arc-seg">' +
        '<button type="button" data-sl="sprint" data-k="0" class="arc-seg-b' + (!cfg.sprint ? " on" : "") + '" style="--tc:#0ea5e9;--tc2:#2563eb">🏁 Classic 100</button>' +
        '<button type="button" data-sl="sprint" data-k="1" class="arc-seg-b' + (cfg.sprint ? " on" : "") + '" style="--tc:#f59e0b;--tc2:#ea580c">⚡ 50-Sq Sprint</button></div>';
      if (m !== "online" && m !== "tourn" && !cfg.showcase) {
        h += '<div class="arc-sec-hd" style="margin-top:9px"><span class="arc-sec-ic" style="--c1:#10b981;--c2:#0ea5e9">' + ico("layers") + '</span><span>Climb Tokens</span></div>' +
          '<div class="arc-seg">' +
          '<button type="button" data-sl="twin" data-k="0" class="arc-seg-b' + (!cfg.twin ? " on" : "") + '" style="--tc:#3b82f6;--tc2:#4f46e5">1️⃣ Single (1)</button>' +
          '<button type="button" data-sl="twin" data-k="1" class="arc-seg-b' + (cfg.twin ? " on" : "") + '" style="--tc:#10b981;--tc2:#0d9488">2️⃣ Twin (2)</button></div>';
      }

      h += '<div class="arc-sec-hd" style="margin-top:9px"><span class="arc-sec-ic" style="--c1:#f97316;--c2:#ef4444">' + ico("flame") + '</span><span>' + (m === "online" ? "Difficulty · Host" : "Difficulty") + '</span></div>';
      var diffTheme = { easy: ["#22c55e", "#16a34a", "#15803d"], medium: ["#f59e0b", "#ea580c", "#b45309"], hard: ["#ef4444", "#dc2626", "#991b1b"] };
      h += '<div class="lx-g3">' + ["easy", "medium", "hard"].map(function (k) {
        var D = DIFFS[k], dt = diffTheme[k], spSub = cfg.sprint ? (k === "easy" ? "5 snakes" : (k === "medium" ? "6 · 2× shift" : "7 · 3× shift")) : D.sub;
        return '<button type="button" data-sl="diff" data-k="' + k + '" class="lx-tile arc-t arc-compact sl-dt sl-d-' + k + (cfg.diff === k ? " on" : "") + '" style="--tc:' + dt[0] + ';--tc2:' + dt[1] + ';--tsh:' + dt[2] + '"><span class="ic">' + ico(D.icon) + '</span><span class="t">' + D.name + '</span><span class="s">' + spSub + '</span></button>';
      }).join("") + '</div><div class="arc-note">' + (cfg.sprint ? SPRINT_DIFFS[cfg.diff].note : DIFFS[cfg.diff].note) + '</div>';
      if (cfg.diff !== "easy") {
        var sfCur = cfg.shiftFreq || "normal";
        h += '<div class="lx-lbl" style="margin-top:8px;margin-bottom:4px">Snake Shift Pace</div><div class="arc-seg">' + [
          ["frequent", "🔥", "Frequent", "#ef4444", "#dc2626"],
          ["normal", "⚖️", "Normal", "#f59e0b", "#d97706"],
          ["rare", "🐢", "Rare", "#0ea5e9", "#2563eb"]
        ].map(function (sf) {
          return '<button type="button" data-sl="sfreq" data-k="' + sf[0] + '" class="arc-seg-b' + (sfCur === sf[0] ? " on" : "") + '" style="--tc:' + sf[3] + ';--tc2:' + sf[4] + '">' + sf[1] + ' ' + sf[2] + '</button>';
        }).join("") + '</div>';
      }

      if (m !== "tourn" && !(cfg.showcase && m !== "online")) {
        h += '<div class="arc-sec-hd" style="margin-top:9px"><span class="arc-sec-ic" style="--c1:#8b5cf6;--c2:#ec4899">' + ico("users") + '</span><span>' + (m === "online" ? "Room Size" : "Players") + '</span></div><div class="lx-g3">' +
          [2, 3, 4].map(function (n) {
            var pcT = n === 2 ? ["#06b6d4", "#2563eb", "#1d4ed8"] : (n === 3 ? ["#8b5cf6", "#6d28d9", "#5b21b6"] : ["#ec4899", "#db2777", "#9d174d"]);
            return '<button type="button" data-sl="count" data-k="' + n + '" class="lx-tile arc-t arc-pcount' + (cfg.count === n ? " on" : "") + '" style="--tc:' + pcT[0] + ';--tc2:' + pcT[1] + ';--tsh:' + pcT[2] + '"><span class="t">' + n + 'P</span><span class="dots">' +
              cols.slice(0, n).map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + '</span></button>';
          }).join("") + '</div>';
      }
      if (m === "local" && cfg.count === 2 && !cfg.showcase && !cfg.localBots[0] && !cfg.localBots[1]) {
        h += '<div style="margin-top:8px"><button type="button" data-sl="p4" data-k="faceToFace" class="lx-rtog arc-sw' + (cfg.faceToFace ? " on" : "") + '" style="--ac:#06b6d4;--ac2:#2563eb;width:100%"><span class="arc-sw-top"><b>🪑 Face-to-Face Tabletop (180°)</b><i class="arc-tog"></i></span><small>Flips top player HUD upside-down for across-the-table play</small></button></div>';
      }
      h += '</div>';

      /* DECK 2: Collapsible Arcade Map, Finish Rules & Twists */
      var egOn = egSlitherOnFor(cfg.diff), egLbl = cfg.sprint ? "36 / 42 / 46 glide" : "75 / 85 / 95 glide";
      var finCur = cfg.finishRule || "exact";
      var slChips = [];
      slChips.push(cfg.mapMode === "custom" ? ["🎨 Custom", "#10b981"] : (cfg.mapMode === "daily" ? ["📅 Daily IST", "#06b6d4"] : (cfg.mapMode === "random" ? ["🎲 #" + cfg.randSeed, "#a855f7"] : ["🗺️ Standard", "#3b82f6"])));
      if (cfg.weather === "wind") slChips.push(["🌬️ Wind", "#0ea5e9"]);
      else if (cfg.weather === "monsoon") slChips.push(["🌧️ Monsoon", "#3b82f6"]);
      if (cfg.goldLadder) slChips.push(["✨ Gold Ladder", "#eab308"]);
      if (m === "online" && cfg.onlineCards) slChips.push(["🎴 Cards", "#f59e0b"]);
      if (cfg.coins) slChips.push(["🪙 Coins", "#f59e0b"]);
      if (cfg.swaps) slChips.push(["⇄ Swaps", "#6366f1"]);
      if (cfg.venom) slChips.push(["☠️ Venom", "#65a30d"]);
      if (cfg.escalation) slChips.push(["🌋 Escalation", "#ea580c"]);
      if (cfg.shrink) slChips.push(["🔥 Shrink", "#dc2626"]);
      if (cfg.survival) slChips.push(["❤️ 3 Lives", "#e11d48"]);
      if (cfg.snakeEggs) slChips.push(["🥚 Eggs", "#10b981"]);
      slChips.push(finCur === "bounce" ? ["↩️ Bounce", "#f59e0b"] : (finCur === "relaxed" ? ["🏁 Relaxed", "#22c55e"] : ["🎯 Exact", "#ef4444"]));
      if (egOn) slChips.push(["🐍 Slither", "#10b981"]);
      if (cfg.fog) slChips.push(["🌫️ Fog", "#6366f1"]);
      if (cfg.crates) slChips.push(["🎁 Crates", "#ec4899"]);
      if (m !== "online" && m !== "tourn" && cfg.showcase) slChips.push(["📺 4-Bot 2×", "#8b5cf6"]);

      var slChipVis = slChips.slice(0, 3), slMore = slChips.length - slChipVis.length;
      h += '<div class="arc-deck arc-twists' + (cfg.advOpen ? " open" : "") + ' lx-enter" style="animation-delay:.1s">';
      h += '<button type="button" class="arc-acc-hd" data-sl="tog_adv" aria-expanded="' + (cfg.advOpen ? "true" : "false") + '">' +
        '<span class="arc-step">2</span><span class="arc-sec-ic" style="--c1:#a855f7;--c2:#ec4899">' + ico("zap") + '</span>' +
        '<span class="arc-acc-t"><b>Map &amp; Twists' + (m === "online" ? ' · Host' : '') + '</b><span class="arc-chips">' + slChipVis.map(function (ch) { return '<i style="--ch:' + ch[1] + '">' + ch[0] + '</i>'; }).join("") + (slMore > 0 ? '<i class="more">+' + slMore + ' more</i>' : '') + '</span></span>' +
        '<span class="arc-acc-pill">' + (cfg.advOpen ? "Hide ▴" : "Edit ▾") + '</span></button>';

      if (cfg.advOpen) {
        h += '<div class="arc-acc-body">';
        var isP_speed = cfg.sprint && egOn && finCur === "bounce" && !cfg.fog;
        var isP_mist = cfg.fog && (m === "online" || cfg.crates) && cfg.mapMode === "daily";
        var isP_pure = !cfg.sprint && !cfg.fog && !cfg.crates && finCur === "exact" && cfg.mapMode === "classic" && !egOn && (cfg.weather || "clear") === "clear" && !cfg.coins && !cfg.swaps && !cfg.goldLadder && !cfg.venom && !cfg.escalation && !cfg.shrink && !cfg.survival && !cfg.snakeEggs && !cfg.twin;
        h += '<div class="lx-lbl">One-tap twist combos</div><div class="sl-tpresets">' +
          '<button type="button" class="sl-tpbtn' + (isP_speed ? " on" : "") + '" data-sl="twist_preset" data-k="speed">⚡ Speed Slither</button>' +
          '<button type="button" class="sl-tpbtn' + (isP_mist ? " on" : "") + '" data-sl="twist_preset" data-k="mist">🌫️ Mystery Mist</button>' +
          '<button type="button" class="sl-tpbtn' + (isP_pure ? " on" : "") + '" data-sl="twist_preset" data-k="pure">🏁 Classic Pure</button>' +
          '</div>';
        h += '<div class="lx-lbl">Board map' + (cfg.mapMode === "custom" ? ' · Custom Board' : (cfg.mapMode === "daily" ? ' · IST ' + istDateKey() : (cfg.mapMode === "random" ? ' · Seed #' + cfg.randSeed : ''))) + '</div><div class="lx-g4">' + [
          ["classic", "🗺️", "Standard", "#3b82f6", "#2563eb", "#1d4ed8"],
          ["daily", "📅", "Daily", "#06b6d4", "#0284c7", "#0369a1"],
          ["random", "🎲", "Shuffle", "#a855f7", "#7c3aed", "#5b21b6"],
          ["custom", "🎨", "Custom", "#10b981", "#059669", "#047857"]
        ].map(function (mp) {
          return '<button type="button" data-sl="mapmode" data-k="' + mp[0] + '" class="lx-tile arc-t arc-diff' + (cfg.mapMode === mp[0] ? " on" : "") + '" style="--tc:' + mp[3] + ';--tc2:' + mp[4] + ';--tsh:' + mp[5] + '"><span class="arc-de">' + mp[1] + '</span><span class="t">' + mp[2] + '</span></button>';
        }).join("") + '</div><div class="lx-g2" style="margin-top:7px">' +
          '<button type="button" class="arc-shuf-btn" style="margin-top:0" data-sl="shuffle">🔀 Shuffle Seed</button>' +
          '<button type="button" class="arc-shuf-btn" style="margin-top:0;background:linear-gradient(135deg,#10b981,#0d9488);box-shadow:0 3px 0 #047857" data-sl="open_editor">✏️ Board Builder</button></div>';

        h += '<div class="lx-lbl" style="margin-top:11px">Finish rule (Tile ' + (cfg.sprint ? "50" : "100") + ')</div><div class="lx-g3">' + [
          ["exact", "🎯", "Exact", "Land on " + (cfg.sprint ? "50" : "100"), "#ef4444", "#dc2626", "#991b1b"],
          ["bounce", "↩️", "Bounce", "Rebound back", "#f59e0b", "#ea580c", "#b45309"],
          ["relaxed", "🏁", "Relaxed", "Overshoot wins", "#22c55e", "#16a34a", "#15803d"]
        ].map(function (fr) {
          return '<button type="button" data-sl="finrule" data-k="' + fr[0] + '" class="lx-tile arc-t arc-compact' + (finCur === fr[0] ? " on" : "") + '" style="--tc:' + fr[4] + ';--tc2:' + fr[5] + ';--tsh:' + fr[6] + '"><span class="ic">' + fr[1] + '</span><span class="t">' + fr[2] + '</span><span class="s">' + fr[3] + '</span></button>';
        }).join("") + '</div>';

        var wCur = cfg.weather || "clear";
        h += '<div class="lx-lbl" style="margin-top:11px">Weather modifier</div><div class="lx-g3">' + [
          ["clear", "☀️", "Clear", "Standard rolls", "#f59e0b", "#d97706", "#b45309"],
          ["wind", "🌬️", "High Wind", "+1/-1 by round", "#0ea5e9", "#0284c7", "#0369a1"],
          ["monsoon", "🌧️", "Monsoon", "10s slide back 1", "#6366f1", "#4f46e5", "#3730a3"]
        ].map(function (wt) {
          return '<button type="button" data-sl="weather" data-k="' + wt[0] + '" class="lx-tile arc-t arc-compact' + (wCur === wt[0] ? " on" : "") + '" style="--tc:' + wt[4] + ';--tc2:' + wt[5] + ';--tsh:' + wt[6] + '"><span class="ic">' + wt[1] + '</span><span class="t">' + wt[2] + '</span><span class="s">' + wt[3] + '</span></button>';
        }).join("") + '</div>';
        h += '<div class="lx-lbl" style="margin-top:11px">Board twists &amp; showcase</div><div class="lx-rules-row">' +
          '<button type="button" data-sl="p4" data-k="goldLadder" class="lx-rtog arc-sw' + (cfg.goldLadder ? " on" : "") + '" style="--ac:#eab308;--ac2:#ca8a04"><span class="arc-sw-top"><b>✨ Golden Ladder</b><i class="arc-tog"></i></span><small>2× XP + instant bonus roll</small></button>' +
          '<button type="button" data-sl="p4" data-k="venom" class="lx-rtog arc-sw' + (cfg.venom ? " on" : "") + '" style="--ac:#65a30d;--ac2:#4d7c0f"><span class="arc-sw-top"><b>☠️ Venom Poison</b><i class="arc-tog"></i></span><small>Viper/Mega bite → -1 roll</small></button>' +
          '<button type="button" data-sl="p4" data-k="swaps" class="lx-rtog arc-sw' + (cfg.swaps ? " on" : "") + '" style="--ac:#6366f1;--ac2:#4f46e5"><span class="arc-sw-top"><b>⇄ Rival Swap Tiles</b><i class="arc-tog"></i></span><small>Trade spot with leader/rival</small></button>' +
          '<button type="button" data-sl="p4" data-k="escalation" class="lx-rtog arc-sw' + (cfg.escalation ? " on" : "") + '" style="--ac:#ea580c;--ac2:#c2410c"><span class="arc-sw-top"><b>🌋 Escalation</b><i class="arc-tog"></i></span><small>Every 10T: -1 🪜 +1 🐍</small></button>' +
          '<button type="button" data-sl="p4" data-k="shrink" class="lx-rtog arc-sw' + (cfg.shrink ? " on" : "") + '" style="--ac:#dc2626;--ac2:#991b1b"><span class="arc-sw-top"><b>🔥 Sudden Shrink</b><i class="arc-tog"></i></span><small>Clear low snakes @ T' + (cfg.sprint ? '18' : '30') + '</small></button>' +
          '<button type="button" data-sl="p4" data-k="survival" class="lx-rtog arc-sw' + (cfg.survival ? " on" : "") + '" style="--ac:#e11d48;--ac2:#9f1239"><span class="arc-sw-top"><b>❤️ Survival Hearts</b><i class="arc-tog"></i></span><small>3 Lives · bite = -1 Heart (no slide)</small></button>' +
          '<button type="button" data-sl="p4" data-k="snakeEggs" class="lx-rtog arc-sw' + (cfg.snakeEggs ? " on" : "") + '" style="--ac:#10b981;--ac2:#047857"><span class="arc-sw-top"><b>🥚 Snake Eggs</b><i class="arc-tog"></i></span><small>3T timer: crush for Card or hatch 🐍</small></button>' +
          (m === "online" ? '<button type="button" data-sl="p4" data-k="onlineCards" class="lx-rtog arc-sw' + (cfg.onlineCards ? " on" : "") + '" style="--ac:#f59e0b;--ac2:#d97706"><span class="arc-sw-top"><b>🎴 Power Cards</b><i class="arc-tog"></i></span><small>Earn &amp; cast cards online</small></button>' : '') +
          '<button type="button" data-sl="p4" data-k="coins" class="lx-rtog arc-sw' + (cfg.coins ? " on" : "") + '" style="--ac:#f59e0b;--ac2:#d97706"><span class="arc-sw-top"><b>🪙 Coin Forge</b><i class="arc-tog"></i></span><small>3 coins mint a Power Card</small></button>' +
          '<button type="button" data-sl="egslither" class="lx-rtog arc-sw' + (egOn ? " on" : "") + '" style="--ac:#10b981;--ac2:#059669"><span class="arc-sw-top"><b>🐍 Endgame Slither</b><i class="arc-tog"></i></span><small>' + (egOn ? egLbl : "Static endgame") + '</small></button>' +
          '<button type="button" data-sl="fog" class="lx-rtog arc-sw' + (cfg.fog ? " on" : "") + '" style="--ac:#6366f1;--ac2:#4f46e5"><span class="arc-sw-top"><b>🌫️ Fog of War</b><i class="arc-tog"></i></span><small>' + (cfg.fog ? "Mist lifts as you climb" : "Full board visible") + '</small></button>' +
          '<button type="button" data-sl="crates" class="lx-rtog arc-sw' + (cfg.crates ? " on" : "") + '" style="--ac:#ec4899;--ac2:#db2777"><span class="arc-sw-top"><b>🎁 Mystery Crates</b><i class="arc-tog"></i></span><small>' + (cfg.crates ? "Surprise gift tiles" : "Classic board") + '</small></button>' +
          (m !== "online" && m !== "tourn" ? '<button type="button" data-sl="showcase" class="lx-rtog arc-sw' + (cfg.showcase ? " on" : "") + '" style="--ac:#a855f7;--ac2:#7c3aed"><span class="arc-sw-top"><b>📺 4-Bot Showcase</b><i class="arc-tog"></i></span><small>' + (cfg.showcase ? "Watch 4 bots @ 2×" : "Hands-free preview") + '</small></button>' : '') +
          '</div>' +
          (m !== "online" ? '<div class="lx-lbl" style="margin-top:10px">🌱 Match Seed (Optional · Replay Exact Board &amp; Dice)</div><div class="arc-seed-row"><input id="sl-seed-in" class="arc-seed-in" type="text" maxlength="6" placeholder="Auto 6-char" value="' + esc(cfg.matchSeed || "") + '"><button type="button" class="arc-seed-btn" data-sl="seed_rand">🎲</button>' + (cfg.matchSeed ? '<button type="button" class="arc-seed-btn" data-sl="seed_clr">✕</button>' : '') + '</div>' : '') +
          '</div>';
      }
      h += '</div>';

      /* DECK 3: Seats / Online Room + Giant 3D Arcade Play Button */
      h += '<div class="arc-deck arc-seats lx-enter" style="animation-delay:.14s">';
      if (m === "online") {
        h += '<div class="arc-sec-hd"><span class="arc-step">3</span><span class="arc-sec-ic" style="--c1:#ec4899;--c2:#8b5cf6">' + ico("globe") + '</span><span>Online Match</span></div>';
        h += '<input class="lx-in arc-in" type="text" maxlength="14" data-sl-myname="1" value="' + esc(cfg.myName) + '" placeholder="Your player name">';
        h += '<input class="lx-in arc-in" style="margin-top:7px" type="text" maxlength="22" data-sl-rtitle="1" value="' + esc(cfg.roomTitle || "") + '" placeholder="🏷️ Room title (optional · e.g. Night Cup)">';
        var curClkS = normTurnSec(C.P.turnSec);
        h += '<div class="lx-lbl" style="margin-top:8px">⏱️ Turn Clock</div><div class="lx-clk-row">' + [[10, "⚡ 10s"], [18, "18s"], [30, "30s"], [0, "Off"]].map(function (ck) {
          return '<button type="button" class="lx-clk-b' + (curClkS === ck[0] ? " on" : "") + '" data-sl="turnsec" data-k="' + ck[0] + '">' + ck[1] + '</button>';
        }).join("") + '</div>';
        h += '<div style="margin-top:10px"><button type="button" class="lx-cta arc-go arc-go-net" data-sl="create">' + ico("plus") + 'CREATE ONLINE ROOM</button></div>';
        h += '<div class="arc-join-row"><input id="sl-code-in" class="lx-in arc-pin" type="text" inputmode="numeric" maxlength="240" placeholder="0000" value="' + esc(cfg.code) + '">' +
          '<button type="button" class="arc-paste-btn" data-sl="pastecode" title="Paste room code or invite link" aria-label="Paste room code">📋</button>' +
          '<button type="button" class="arc-join-btn" data-sl="join">' + ico("log-in") + 'Join</button>' +
          '<button type="button" class="lx-watch-btn arc-watch-btn" data-sl="watch" title="Watch live match as spectator">👁️ Watch</button></div>';
        h += '<div id="sl-net-msg" style="font-size:12px;text-align:center;color:var(--ag-t2);margin-top:8px;min-height:1rem;font-weight:700"></div>';
      } else if (cfg.showcase && m !== "tourn") {
        h += '<div class="arc-show-box">📺 <b>4-Bot Live Showcase</b> · 4 AI bots battle hands-free at <b>2× speed</b>. Open <b>✨ Arena Studio</b> anytime to preview themes live!</div>';
      } else {
        var nCnt = m === "tourn" ? 4 : cfg.count, canMix = m === "tourn" || m === "local";
        h += '<div class="arc-sec-hd" style="justify-content:space-between"><span style="display:flex;align-items:center;gap:6px;min-width:0"><span class="arc-step">3</span><span class="arc-sec-ic" style="--c1:#22c55e;--c2:#14b8a6">' + ico("crown") + '</span><span>' + (m === "tourn" ? '4P Cup' : 'Players') + '</span></span>' +
          '<span class="cp-mix-row"><button type="button" class="cp-mix arc-mix" data-sl="mixpieces" title="Give every player a unique piece">🎲 Pieces</button><button type="button" class="cp-mix arc-mix" data-sl="mixavatars" title="Give every player a unique avatar">🎭 Avatars</button></span></div>';
        h += '<div class="arc-seat-tip">Tap a piece to customize colour, shape &amp; avatar</div><div class="lx-g2">';
        for (i = 0; i < nCnt; i++) {
          var isBotI = m === "tourn" ? !!cfg.bots[i] : (m === "local" ? !!cfg.localBots[i] : (m === "ai" && i > 0));
          var def = isBotI ? ("Bot " + (m === "ai" ? i : (i + 1))) : (m === "ai" && i === 0 ? "You" : (m === "tourn" && i === 0 ? "You" : "Player " + (i + 1)));
          var val = cfg.names[i] && cfg.names[i].indexOf("Player ") !== 0 && cfg.names[i].indexOf("Bot ") !== 0 && cfg.names[i] !== "You" ? cfg.names[i] : def;
          cfg.names[i] = val;
          var pPcI = cfg.pieces[i] || "", pAvI = cfg.avatars[i] || "";
          if (pPcI && api.ensurePieceArt) api.ensurePieceArt(pPcI);
          if (pAvI && api.ensureAvatarArt) api.ensureAvatarArt(pAvI);
          h += '<div class="lx-nr arc-seat' + (cfg.pick === i ? " open" : "") + '" style="--sc:' + cols[i] + ';--scb:' + alpha(cols[i], 0.14) + '"><button type="button" class="lx-pawn cp-pawn' + (cfg.pick === i ? " sel" : "") + '" data-sl="pick" data-k="' + i + '" aria-label="Change colour, piece &amp; avatar" title="Tap to pick colour, piece &amp; avatar" style="--c:' + cols[i] + ';--cd:' + shade(cols[i], -0.35) + '"><canvas class="cp-row-cv" data-col="' + esc(cols[i]) + '" data-pc="' + esc(pPcI) + '"></canvas></button>' +
            '<input type="text" maxlength="14" data-sl-name="' + i + '" value="' + esc(val) + '"' + (m === "ai" && i > 0 ? " readonly" : "") + '>' +
            (canMix
              ? '<button type="button" class="lx-bot-tog' + (isBotI ? " bot" : "") + '" data-sl="' + (m === "tourn" ? "tr_bot" : "loc_bot") + '" data-k="' + i + '" data-role-bot="' + (isBotI ? 1 : 0) + '" data-av-i="' + i + '" data-av-me="' + (i === 0 ? 1 : 0) + '" data-av-n="' + esc(val) + '" data-av-id="' + esc(pAvI) + '" title="' + (isBotI ? "Bot seat — tap for Human" : "Human seat — tap for Bot") + '" aria-label="' + (isBotI ? "Bot seat" : "Human seat") + '">' + api.seatRoleHTML(isBotI, val, i, i === 0, pAvI) + '</button>'
              : '<button type="button" class="lx-bot-tog' + (isBotI && !pAvI ? " bot" : "") + '" data-sl="pick" data-k="' + i + '" data-role-bot="' + (isBotI ? 1 : 0) + '" data-av-i="' + i + '" data-av-me="' + (i === 0 ? 1 : 0) + '" data-av-n="' + esc(val) + '" data-av-id="' + esc(pAvI) + '" title="Tap to pick avatar (' + esc(avatarLabelOf(pAvI)) + ')" aria-label="Pick avatar">' + api.seatRoleHTML(isBotI, val, i, i === 0, pAvI) + '</button>') + '</div>';
        }
        h += '</div>';
        if (cfg.pick != null && cfg.pick < nCnt) {
          var tk = [], j; for (j = 0; j < nCnt; j++) if (j !== cfg.pick) tk.push(cols[j]);
          h += colorPickerHTML("sl", cols[cfg.pick], tk, esc(cfg.names[cfg.pick] || "Player"), getPalette(), !!cfg.moreShades, cfg.pieces[cfg.pick] || "", cfg.avatars[cfg.pick] || "", cfg.avCat || "all", cfg.trails[cfg.pick] || "");
        }
      }
      h += '</div>';
      if (m !== "online") {
        var slModeNm = cfg.showcase && m !== "tourn" ? "📺 4-Bot 2×" : (m === "tourn" ? "🏆 4P Cup" : (m === "local" ? "👥 Pass & Play" : "🤖 vs Bots"));
        var slTwCnt = slChips.filter(function (ch) { return ch[0] !== "🗺️ Standard" && ch[0] !== "🎯 Exact"; }).length;
        var slSubD = (m === "tourn" ? "4P Cup" : (cfg.count + "P")) + " · " + (cfg.sprint ? "⚡ 50-Sq" : "🏁 100-Sq") + (cfg.twin && !cfg.showcase && m !== "tourn" ? " · Twin (2)" : "") + " · " + DIFFS[cfg.diff].name + (slTwCnt > 0 ? (" · " + slTwCnt + " twist" + (slTwCnt > 1 ? "s" : "")) : "");
        var slBtnCls = cfg.showcase && m !== "tourn" ? " show" : (m === "tourn" ? " cup" : "");
        var slBtnTxt = cfg.showcase && m !== "tourn" ? "WATCH 2×" : (m === "tourn" ? "BUILD CUP" : "PLAY NOW");
        h += '<div class="arc-dock"><div class="arc-dock-info"><div class="arc-dock-t">' + slModeNm + '</div><div class="arc-dock-s">' + slSubD + '</div></div>' +
          '<button type="button" class="arc-dock-go' + slBtnCls + '" data-sl="start">' + ico(m === "tourn" ? "trophy" : (cfg.showcase ? "tv" : "play")) + slBtnTxt + '</button></div>';
      }
      h += '</div>';
      var hero = '<div class="sl-hero">' +
        '<i class="sl-orb" style="color:' + cols[0] + ';width:12px;height:12px;right:28%;top:14%"></i>' +
        '<i class="sl-orb" style="color:' + cols[1] + ';width:9px;height:9px;right:5%;top:10%;animation-delay:-2s"></i>' +
        '<i class="sl-orb" style="color:' + (cols[3] || cols[0]) + ';width:10px;height:10px;right:24%;bottom:12%;animation-delay:-4s"></i>' +
        '<i class="sl-orb" style="color:' + (cols[2] || cols[1]) + ';width:11px;height:11px;right:7%;bottom:14%;animation-delay:-1s"></i>' +
        '<div class="sl-hero-in"><div><div class="sl-title">SNAKES<span>&amp; LADDERS</span></div>' +
        '<div class="sl-sub">Climb. Slide. Race to ' + (cfg.sprint ? '50' : '100') + '.</div></div>' +
        '<div class="sl-art"><svg viewBox="0 0 90 90" aria-hidden="true"><g stroke="#fbbf24" stroke-linecap="round" fill="none"><path d="M14 84L38 10M30 86L54 12" stroke-width="4"/><path d="M17.6 72.9L33.6 74.9M22.4 58.1L38.4 60.1M27.2 43.3L43.2 45.3M32 28.5L48 30.5" stroke-width="3"/></g><path d="M70 12C90 24 50 36 66 52S84 72 62 84" fill="none" stroke="#15803d" stroke-width="10" stroke-linecap="round"/><path d="M70 12C90 24 50 36 66 52S84 72 62 84" fill="none" stroke="#4ade80" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/><circle cx="70" cy="10" r="7" fill="#16a34a"/><circle cx="67.5" cy="8" r="1.8" fill="#fff"/><circle cx="72.5" cy="8" r="1.8" fill="#fff"/><path d="M70 17v6M70 23l-2 3M70 23l2 3" stroke="#ef4444" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg></div></div></div>';
      host.innerHTML = hero + h; icons(); paintPiecePickers(host); paintAvatarPickers(host);
    }

    function renderLobby() {
      var K0 = dkit(); if (K0) K0.css();
      var d = rm.data, cols = slColors(), uids = Object.keys(d.players).sort(function (a, b) { return a === d.hostId ? -1 : b === d.hostId ? 1 : (d.players[a].joinedAt || 0) - (d.players[b].joinedAt || 0); });
      var rTitS = normRoomTitle(d.roomTitle || "");
      var wa = "https://wa.me/?text=" + encodeURIComponent((rTitS ? ("Join " + rTitS + " (Snakes & Ladders)! 🐍") : "Join my Soboro Snakes & Ladders room! 🐍") + "\nCode: " + rm.code + "\n" + INVITE_BASE + rm.code + "&game=snakes");
      var lobDf = (d.diff && DIFFS[d.diff]) ? d.diff : cfg.diff;
      var lobTags = (d.sprint ? "⚡ 50-Sq" : "🏁 100-Sq") + " · " + DIFFS[lobDf].name + " · " + turnClockTag(d.turnSec != null ? d.turnSec : 18) +
        (d.mapMode === "custom" ? " · 🎨 Custom" : (d.mapMode === "daily" ? " · 📅 Daily" : "")) +
        (d.weather === "wind" ? " · 🌬️ Wind" : (d.weather === "monsoon" ? " · 🌧️ Monsoon" : "")) +
        (d.powerCards ? " · 🎴 Cards" : "") + (d.crates ? " · 🎁 Crates" : "") + (d.coins ? " · 🪙 Coins" : "") + (d.goldLadder ? " · ✨ Gold" : "") + (d.venom ? " · ☠️ Venom" : "") + (d.swaps ? " · ⇄ Swaps" : "") +
        (d.escalation ? " · 🌋 Esc" : "") + (d.shrink ? " · 🔥 Shrink" : "") + (d.survival ? " · ❤️ 3 Lives" : "") + (d.snakeEggs ? " · 🥚 Eggs" : "") + (d.fog ? " · 🌫️ Fog" : "") +
        (d.finishRule && d.finishRule !== "exact" ? (" · " + (d.finishRule === "bounce" ? "↩️ Bounce" : "🏁 Relaxed")) : "") +
        (d.egSlither ? " · 🐍 Slither" : "");
      var h = '<div class="lx lx-gap"><div class="ag-glass lx-card lx-enter" style="text-align:center">';
      h += '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px"><span style="font-size:12.5px;font-weight:900;text-align:left">🐍 S&amp;L Room · ' + lobTags + '</span><button type="button" class="lx-ib" data-sl="leave" aria-label="Leave room">' + ico("x") + '</button></div>';
      if (rTitS) h += '<div class="lx-lob-title">🏷️ ' + esc(rTitS) + '</div>';
      h += '<div class="lx-lbl" style="text-align:center">Room code</div><div class="lx-code">' + String(rm.code).split("").map(function (ch, ci) { return '<span class="lx-dg" style="animation-delay:' + (ci * 0.08) + 's">' + esc(ch) + '</span>'; }).join("") + '</div>';
      h += '<div class="lx-lob-acts"><button type="button" class="bg-sec" data-sl="copy">' + ico("copy") + '<span class="lx-t">Code</span></button>' +
        '<button type="button" class="bg-sec" data-sl="sharelink">' + ico("share-2") + '<span class="lx-t">Invite Link</span></button>' +
        '<a class="bg-sec" style="text-decoration:none" target="_blank" rel="noopener" href="' + wa + '">' + ico("send") + 'WhatsApp</a></div>';
      h += '<div style="display:flex;flex-direction:column;gap:8px;text-align:left">';
      var myIdxL = -1;
      for (var i = 0; i < d.maxPlayers; i++) {
        var u = uids[i], pPcL = (u && d.players[u] && d.players[u].piece) || "", pAvL = (u && d.players[u] && d.players[u].avatar) || "";
        if (pPcL && api.ensurePieceArt) api.ensurePieceArt(pPcL);
        if (pAvL && api.ensureAvatarArt) api.ensureAvatarArt(pAvL);
        if (u && u === rm.uid) myIdxL = i;
        var nmL = (u && d.players[u] && d.players[u].name) || "Player";
        h += '<div class="lx-slot' + (u === rm.uid ? " me" : "") + '"><span class="lx-pawn" style="--c:' + cols[i] + ';--cd:' + shade(cols[i], -0.35) + ';display:grid;place-items:center">' +
          (u ? '<canvas class="cp-row-cv" data-col="' + esc(cols[i]) + '" data-pc="' + esc(pPcL) + '"></canvas>' : '') + '</span>' +
          (u ? '<span class="cp-lob-av" data-role-bot="0" data-av-i="' + i + '" data-av-me="' + (u === rm.uid ? 1 : 0) + '" data-av-n="' + esc(nmL) + '" data-av-id="' + esc(pAvL) + '">' + api.seatRoleHTML(false, nmL, i, u === rm.uid, pAvL) + '</span>' : '') +
          '<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
          (u ? esc(nmL) + (u === rm.uid ? " (You)" : "") + (d.players[u] && d.players[u].badge ? '<span class="lx-lob-badge">' + esc(d.players[u].badge) + '</span>' : '') : '<span style="color:var(--ag-t2);font-weight:700">Waiting for friend <span class="lx-wait"><i></i><i></i><i></i></span></span>') + '</span>' +
          (u && u === rm.uid && !rm.spectator ? '<span class="cp-lob-acts"><button type="button" class="cp-lob-btn' + (cfg.lobPick ? " on" : "") + '" data-sl="lobpick">♟️ ' + esc(pPcL ? pieceLabelOf(pPcL) : "Piece") + '</button><button type="button" class="cp-lob-btn' + (cfg.lobAvPick ? " on" : "") + '" data-sl="lobavpick">🎭 ' + esc(pAvL ? avatarLabelOf(pAvL) : "Avatar") + '</button><button type="button" class="cp-lob-btn" data-sl="lobbadge" title="Equip Career Badge">🏅</button></span>' : '') + '</div>';
      }
      h += '</div>';
      if (cfg.lobPick && myIdxL >= 0 && !rm.spectator) {
        var myPcL = (d.players[rm.uid] && d.players[rm.uid].piece) || "";
        h += '<div class="cp-wrap" style="text-align:left;margin-top:8px">' + piecePickerInnerHTML("sl", myPcL, cols[myIdxL], true) + '</div>';
      }
      if (cfg.lobAvPick && myIdxL >= 0 && !rm.spectator) {
        var myAvL = (d.players[rm.uid] && d.players[rm.uid].avatar) || "";
        h += '<div class="cp-wrap" style="text-align:left;margin-top:8px">' + avatarPickerInnerHTML("sl", myAvL, true, cfg.avCat || "all") + '</div>';
      }
      h += '<div style="margin-top:14px">';
      if (rm.isHost) {
        h += '<button type="button" class="lx-cta" data-sl="onstart"' + (uids.length < 2 ? " disabled" : "") + '>' + ico("play") + 'START MATCH (' + uids.length + '/' + d.maxPlayers + ')</button>';
      } else {
        h += '<div style="font-size:12px;font-weight:700;color:var(--ag-t2)">' + (rm.spectator ? "👁️ Watching lobby · match starts soon" : "Waiting for host to start") + ' <span class="lx-wait"><i></i><i></i><i></i></span></div>';
      }
      h += '</div></div></div>';
      host.innerHTML = h; icons(); paintPiecePickers(host); paintAvatarPickers(host);
    }

    function slDie(idx) {
      var pl = st.players[idx], K = dkit();
      return '<div class="lx-dwrap lx-well' + (idx === st.turn ? "" : " idle") + '" id="sl-dw-' + idx + '" style="' + (K ? K.vars(pl.color) : "") + '">' +
        '<button type="button" id="sl-die-' + idx + '" class="lx-die" data-sl="roll" aria-label="Roll dice for ' + esc(pl.name) + '" disabled>' + (K ? K.cube("sl-cube-" + idx) : "") + '</button></div>';
    }
    function slCard(idx) {
      var pl = st.players[idx], isMe = idx === slHumanIdx(), local = slIsLocal();
      var dispPos = (st.twin && pl.tokens) ? Math.round((pl.tokens[0] + pl.tokens[1]) / 2) : pl.pos;
      var sqTxt = (st.twin && pl.tokens) ? primaryActivePos(pl) : pl.pos;
      return '<div id="sl-chip-' + idx + '" class="lx-pc lx-emb sl-card' + (idx === st.turn ? " turn" : "") + (local && pl.pilot ? " is-pilot" : "") + '" style="--c:' + pl.color + ';--cd:' + shade(pl.color, -0.4) + '">' +
        '<div class="lx-avw"><div class="lx-av" data-av-i="' + idx + '" data-av-me="' + (isMe ? 1 : 0) + '" data-av-bot="' + (pl.bot ? 1 : 0) + '" data-av-n="' + esc(pl.name) + '" data-av-id="' + esc(pl.avatar || "") + '">' + api.avatarHTML(pl.name, idx, isMe, !!pl.bot, pl.avatar || "") + '</div><div class="lx-nm">' + esc(pl.name) + '</div></div>' +
        '<div class="lx-mid"><div class="sl-sq">Sq <b class="sl-pos">' + sqTxt + '</b></div>' + (st.survival ? '<div class="sl-hearts-wrap">' + slHeartsHTML(pl) + '</div>' : '') + badgePillHTML(pl.badge) + '<div class="sl-pbar"><i style="width:' + Math.min(100, Math.round(dispPos / curMax * 100)) + '%"></i></div><div id="sl-mid-p-' + idx + '" class="lx-mid-p"></div></div>' +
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
        var cyc = function (i) { return n === 2 ? (i ? 2 : 0) : i; }, rot = (C.P.dpos === "left" ? 3 : 2) - cyc(meIdx), slots = [-1, -1, -1, -1], pi;   /* cycle: 0 TL, 1 TR, 2 BR, 3 BL */
        for (pi = 0; pi < n; pi++) slots[(cyc(pi) + rot + 4) % 4] = pi;
        topRow = [slots[0], slots[1]]; botRow = [slots[3], slots[2]];
        if (C.P.dpos === "center") { var opp = [], oi; for (oi = 1; oi < n; oi++) opp.push((meIdx + oi) % n); topRow = opp; botRow = [meIdx]; }   /* me alone, bottom centre */
      } else if (n === 2 && C.P.dpos !== "split") { topRow = [0]; botRow = [1]; }   /* same phone, 2 players: both dice in the chosen column */
      var rowH = function (arr, top) {
        return '<div class="lx-row ' + (top ? "lx-rt" : "lx-rb") + ' lx-enter' + (arr.length === 1 ? " sl-one" : arr.length === 3 ? " sl-three" : "") + '" style="animation-delay:' + (top ? ".05" : ".15") + 's' + (arr.length === 1 ? ";justify-content:" + (C.P.dpos === "left" ? "start" : C.P.dpos === "right" ? "end" : "center") : "") + (arr.length === 3 ? ";grid-template-columns:repeat(3,1fr)" : "") + '">' + arr.map(function (i) { return slCell(i, top); }).join("") + "</div>";
      };
      var canF2FS = !rm && !st.showcase && n === 2 && !st.players.some(function (pp) { return pp.bot; });
      var h = '<div class="bg-box lx lx-gap lx-pdl' + (n <= 2 ? " lx-few" : "") + (canF2FS && st.faceToFace ? " lx-f2f" : "") + '" style="gap:3px">';
      h += '<div class="lx-top lx-enter"><button type="button" class="lx-ib" data-sl="quit" aria-label="Quit game">' + ico("x") + '</button>' +
        (rm ? '' : '<button type="button" class="lx-ib lx-pause-btn" data-sl="pause" aria-label="Pause match" title="Pause">' + ico("pause") + '</button>') +
        (canF2FS ? '<button type="button" class="lx-ib lx-f2f-btn' + (st.faceToFace ? " on" : "") + '" data-sl="tog_f2f" aria-label="Toggle Face-to-Face 180° HUD" title="Face-to-Face 180° Split HUD">🪑</button>' : '') +
        '<div id="sl-msg" class="lx-msg">' + esc(st.msg) + '</div>' +
        (rm && st.roomTitle ? '<span class="lx-rtitle-pill" title="' + esc(st.roomTitle) + '">🏷️ ' + esc(st.roomTitle) + '</span>' : '') + (rm ? '<span id="sl-spec-badge" class="lx-spec-pill" style="display:none"></span>' : '') + (st.showcase ? '<span class="lx-show-pill">📺 LIVE 2×</span>' : '') + (st.tournKey ? '<span class="lx-mbadge">' + bracketMatchLabel(st.tournKey) + '</span>' : '') + '<button type="button" id="sl-dbadge" class="sl-dbadge sl-d-' + curDiff + '" data-sl="active_twists" title="Tap to view active match twists">' + DIFFS[curDiff].name.toUpperCase() + (st.maxShifts > 0 ? ' · 🐍' + Math.max(0, st.maxShifts - (st.shiftsDone || 0)) : '') + '</button>' +
        '<button type="button" class="lx-ib studio" data-sl="studio" aria-label="Arena Studio" title="Arena Studio">' + ico("sparkles") + '</button>' +
        ((rm && rm.spectator) || st.showcase || (!rm && !st.players.some(function (pp) { return !pp.bot; })) ? "" : autoPillHTML("sl", "sl-auto-btn", slIsLocal())) + '</div>';
      h += '<div class="sl-bar-row lx-enter" style="animation-delay:.03s"><div id="sl-race" class="sl-race" title="Live race to ' + curMax + '"></div></div>';
      h += rowH(topRow, true);
      h += '<div class="bg-cv-wrap ag-glass' + (curRows === 5 ? " sl-sprint" : "") + '"><canvas id="sl-canvas" class="bg-cv"></canvas></div>';
      h += rowH(botRow, false);
      h += '<div id="sl-focus-dock" class="lx-pfoot lx-focus-dock empty"></div>';
      h += '<div class="lx-util sl-util' + (rm ? ' lx-util-online' : ' lx-util-c') + ' lx-enter" style="animation-delay:.18s">' +
        (rm ? onlineReactHTML("sl") : '') +
        quickToolsHTML("sl") + '</div>';
      h += '</div>';
      host.innerHTML = h; icons();
      cv = q("#sl-canvas", host); ctx = cv.getContext("2d");
      var slWrap = q(".bg-cv-wrap", host);
      if (slRo) { try { slRo.disconnect(); } catch (e) { } slRo = null; }
      if (window.ResizeObserver && slWrap) {
        slRo = new ResizeObserver(function () {
          if (view === "game" && st && cv && Math.floor(slWrap.clientWidth) !== size) resizeBoard();
        });
        slRo.observe(slWrap);
      }
      cv.addEventListener("click", function (ev) {
        if (!st || !size || st.paused || st.pendingNudge || st.pendingSwap) return;
        var rc = cv.getBoundingClientRect(), shC = sizeH || boardH(size);
        var vx = (ev.clientX - rc.left) * (size / rc.width), vy = (ev.clientY - rc.top) * (shC / rc.height);
        var tx = (vx - cam.tx) / (cam.k || 1), ty = (vy - cam.ty) / (cam.k || 1);
        if (st.awaitTok && st._tokRendered) {
          var bestT = -1, bestD = Math.max(26, cellCenter(1, size).cw * 0.85);
          for (var ti0 = 0; ti0 < st._tokRendered.length; ti0++) {
            var tr0 = st._tokRendered[ti0];
            if (tr0.pi !== st.awaitTok.pIdx || st.awaitTok.valid.indexOf(tr0.ti) < 0) continue;
            var dd0 = Math.hypot(tx - tr0.x, ty - tr0.y);
            if (dd0 < bestD) { bestD = dd0; bestT = tr0.ti; }
          }
          if (bestT >= 0) { slResolveTwin(bestT); return; }
        }
        var sq = squareAtPoint(tx, ty, size);
        if (!sq) return;
        if (st.fog && !st.winner && Math.floor((sq - 1) / 10) > Math.floor(fogRow + 0.45)) {
          popText("🌫️ HIDDEN IN FOG", size / 2, shC * 0.34, "#c7d2fe", size * 0.046, 950, false, false, "inspect");
          playSfx("tap"); kickLoop(); return;
        }
        var kind = "", from = 0, to = 0, kk;
        var eggHit = st.eggs ? st.eggs.filter(function (eg) { return eg.sq === sq; })[0] : null;
        if (eggHit) {
          var egp = cellCenter(sq, size);
          addRing(egp.x, egp.y, eggHit.ttl <= 1 ? "#ef4444" : "#4ade80", egp.cw * 1.5, 560);
          popText("🥚 SNAKE EGG · " + eggHit.ttl + "T LEFT (Step to crush!)", size / 2, Math.max(egp.y - egp.cw * 0.7, size * 0.14), eggHit.ttl <= 1 ? "#fca5a5" : "#86efac", egp.cw * 0.44, 1350, false, false, "inspect");
          playSfx("tap", slPan(egp.x, egp.y)); vibrate("tap"); kickLoop(); return;
        }
        if (st.crates && st.crates.indexOf(sq) >= 0) {
          var mcp = cellCenter(sq, size);
          addRing(mcp.x, mcp.y, "#c084fc", mcp.cw * 1.4, 560);
          popText("🎁 MYSTERY CRATE (Sq " + sq + ")", size / 2, Math.max(mcp.y - mcp.cw * 0.7, size * 0.14), "#e9d5ff", mcp.cw * 0.46, 1250, false, false, "inspect");
          playSfx("tap", slPan(mcp.x, mcp.y)); vibrate("tap"); kickLoop(); return;
        }
        var tapNow = performance.now(), cwTap = cellCenter(1, size).cw;
        if (LADDERS[sq]) { kind = "ladder"; from = sq; to = LADDERS[sq]; }
        else if (SNAKES[sq]) { kind = "snake"; from = sq; to = SNAKES[sq]; }
        else {
          for (kk in LADDERS) if (LADDERS[kk] === sq) { kind = "ladder"; from = +kk; to = sq; break; }
          if (!kind) for (kk in SNAKES) if (SNAKES[kk] === sq) { if (st.fog && !st.winner && Math.floor((+kk - 1) / 10) > Math.floor(fogRow + 0.45)) continue; kind = "snake"; from = +kk; to = sq; break; }
          if (!kind && snakeKeys.length) {
            var hitRad = Math.max(16, cwTap * 0.44), bestSnD = hitRad, bestSnK = 0;
            for (var siT = 0; siT < snakeKeys.length; siT++) {
              var skT = snakeKeys[siT];
              if (st.fog && !st.winner && Math.floor((skT - 1) / 10) > Math.floor(fogRow + 0.45)) continue;
              var gT = geo(skT, tapNow), ptsT = gT.pts;
              for (var piT = 0; piT < ptsT.length - 1; piT++) {
                var ax = ptsT[piT][0], ay = ptsT[piT][1], bx = ptsT[piT + 1][0], by = ptsT[piT + 1][1];
                var abx = bx - ax, aby = by - ay, ab2 = abx * abx + aby * aby || 1;
                var proj = Math.max(0, Math.min(1, ((tx - ax) * abx + (ty - ay) * aby) / ab2));
                var dSeg = Math.hypot(tx - (ax + abx * proj), ty - (ay + aby * proj));
                if (dSeg < bestSnD) { bestSnD = dSeg; bestSnK = skT; }
              }
            }
            if (bestSnK) { kind = "snake"; from = bestSnK; to = SNAKES[bestSnK]; }
          }
        }
        if (!kind) return;
        inspectFx = { kind: kind, from: from, to: to, t0: tapNow, dur: 2200 };
        var mp = cellCenter(sq, size), diffN = Math.abs(to - from);
        if (!st.busy && !st.winner) slCamFocus(mp.x, mp.y, 1.14, 1100);
        var inspPre = "🪜 ", inspCol = "#86efac";
        if (kind === "snake") {
          var isBossI = diffN >= bossDropMin();
          var spcIdxI = snakeMeta[from] ? snakeMeta[from].spcIdx : snakeKeys.indexOf(from);
          var spcI = speciesOf(spcIdxI);
          var spcMapI = { viper: "☠️ VIPER · ", cobra: "👑 COBRA · ", wraith: "👻 WRAITH · ", inferno: "🔥 INFERNO · ", volt: "⚡ VOLT · " };
          inspPre = isBossI ? "🐉 MEGA BOSS · " : (spcMapI[spcI] || "🐍 ");
          inspCol = isBossI ? "#fde047" : "#fca5a5";
        }
        popText(inspPre + from + " → " + to + (kind === "ladder" ? " (+" + diffN + ")" : " (-" + diffN + ")"), size / 2, Math.max(mp.y - mp.cw * 0.7, size * 0.14), inspCol, mp.cw * 0.48, 1450, false, false, "inspect");
        playSfx("tap", slPan(mp.x, mp.y)); vibrate("tap"); kickLoop();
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
      later(function () { if (host) Array.prototype.forEach.call(host.querySelectorAll(".lx-enter"), function (el) { el.classList.remove("lx-enter"); if (el.style && el.style.animationDelay) el.style.animationDelay = ""; }); }, 800);
    }

    function renderResult() {
      slNudge(-1); slTimer.stop(); clearTimeout(slPilotT);
      var ranked = finRank(st, function (a, b) {
        if (st.winner) {
          var wwA = a === st.winner ? 1 : 0, wwB = b === st.winner ? 1 : 0;
          if (wwB !== wwA) return wwB - wwA;
        }
        var lfA = (a.left || a.eliminated) ? 1 : 0, lfB = (b.left || b.eliminated) ? 1 : 0;
        if (lfA !== lfB) return lfA - lfB;
        if (st.twin && a.tokens && b.tokens) return (b.tokens[0] + b.tokens[1]) - (a.tokens[0] + a.tokens[1]);
        return b.pos - a.pos;
      });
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
      var K0 = dkit(); if (K0) K0.css();
      var win0 = ranked[0], wIdx0 = st.players.indexOf(win0);
      var h = '<div class="bg-box lx lx-res-wrap"><div class="lx-res lx-res-sl lx-enter" style="--wc:' + esc(win0.color) + '">' +
        '<div class="lx-res-rays" aria-hidden="true"></div>' + resConfettiHTML(36, slColors());
      h += '<div class="lx-res-hero"><div class="lx-trophy">🏆</div>' + resChampAvatarHTML(win0, wIdx0 >= 0 ? wIdx0 : 0, wIdx0 === slHumanIdx()) + '</div>';
      h += '<div class="lx-wt">' + (isCupChamp ? "CUP CHAMPION" : (st.tournKey ? bracketMatchLabel(st.tournKey) : (st.forfeitEnd ? "FORFEIT WIN" : (st.survivalWin ? "❤️ LAST SURVIVOR" : "SUMMIT WINNER")))) + '</div>';
      h += '<div class="lx-wn">' + esc(win0.name) + '</div>';
      h += podiumHTML(ranked, function (pl) {
        if (pl.left) return "🚪 Left";
        if (pl.eliminated) return "💀 Eliminated";
        if (st.twin && pl.tokens) {
          var dnT = (pl.tokens[0] === curMax ? 1 : 0) + (pl.tokens[1] === curMax ? 1 : 0);
          return dnT === 2 ? "2/2 ★" : (dnT + "/2 · Sq " + primaryActivePos(pl));
        }
        return (st.survival ? ("❤️" + (pl.hearts != null ? pl.hearts : 3) + " · ") : "") + (pl.pos === curMax ? (curMax + " ★") : "Tile " + pl.pos);
      });
      h += slResultExtras(ranked);
      if (!rm && st.seed) {
        h += '<div class="arc-seed-card"><div><div style="font-size:9.5px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;opacity:.75">🌱 Match Seed</div><div class="arc-seed-code">' + esc(st.seed) + '</div></div>' +
          '<div class="arc-seed-acts"><button type="button" class="arc-seed-pill" data-sl="copy_seed">📋 Copy</button><button type="button" class="arc-seed-pill go" data-sl="replay_seed">↻ Replay</button></div></div>';
      }
      var activeRmS = (rm && rm.data && rm.data.players) ? Object.keys(rm.data.players).filter(function (u0) { return !(rm.data.players[u0] && rm.data.players[u0].left); }).length : 0;
      if (rm && rm.isHost && activeRmS >= 2) {
        var rmd = (rm.rematchDiff && DIFFS[rm.rematchDiff]) ? rm.rematchDiff : curDiff;
        rm.rematchDiff = rmd;
        h += '<div class="lx-rm-box"><div class="lx-rm-lbl">Rematch difficulty</div><div class="lx-rm-row">' +
          ["easy", "medium", "hard"].map(function (dk) {
            return '<button type="button" class="lx-rm-pill' + (rmd === dk ? " on" : "") + '" data-sl="rmdiff" data-k="' + dk + '">' + DIFFS[dk].name + '</button>';
          }).join("") + '</div></div>';
      } else if (rm && activeRmS < 2) h += '<div style="font-size:11.5px;opacity:.78;margin-top:10px">🚪 Opponent left — start a new room to play again.</div>';
      else if (rm && !rm.isHost) h += '<div style="font-size:11.5px;opacity:.78;margin-top:10px">Waiting if host starts a rematch…</div>';
      h += '<button type="button" class="arc-res-sec" style="width:100%;margin-top:10px;padding:.65rem .9rem;font-size:13px" data-sl="share_res">📤 Share Match Scorecard</button>';
      h += '<div class="arc-res-acts">' +
        (rm ? (rm.isHost && activeRmS >= 2 ? '<button type="button" class="lx-cta arc-go" data-sl="onrematch">' + ico("rotate-ccw") + 'Rematch</button><button type="button" class="arc-res-sec" data-sl="leave">' + ico("log-out") + 'Leave</button>'
                         : '<button type="button" class="lx-cta arc-go-net" style="grid-column:span 2" data-sl="leave">' + ico("log-out") + 'Leave Room</button>') :
          (st.tournKey ? '<button type="button" class="lx-cta arc-go-cup" data-sl="tr_open">' + ico("trophy") + (isCupChamp ? 'View Bracket' : 'Next Round') + '</button><button type="button" class="arc-res-sec" data-sl="tr_exit">' + ico("sliders-horizontal") + 'Setup</button>'
                       : '<button type="button" class="lx-cta arc-go" data-sl="start">' + ico("rotate-ccw") + 'Play Again</button><button type="button" class="arc-res-sec" data-sl="setup">' + ico("sliders-horizontal") + 'Setup</button>')) +
        '</div></div></div>';
      host.innerHTML = h; icons();
      paintPodiumTokens(host);
    }

    function renderBracket() {
      host.innerHTML = bracketHTML("sl", "Snakes & Ladders", slBr); icons();
    }
    function openCustomEditor() {
      var cb = loadCustomBoard(!!cfg.sprint);
      curMax = cfg.sprint ? 50 : 100; curRows = cfg.sprint ? 5 : 10;
      edState = { tool: "ladder", startSq: 0, L: cloneSnakes(cb.L), S: cloneSnakes(cb.S), hist: [], msg: "🪜 Tap a base tile, then a higher top tile" };
      view = "editor"; render();
    }
    function edCellCenter(n, w) {
      n = Math.max(1, Math.min(curMax, n));
      var idx = n - 1, row = Math.floor(idx / 10), col = idx % 10;
      if (row % 2 === 1) col = 9 - col;
      var sh = boardH(w), pad = w * 0.028, cw = (w - pad * 2) / 10;
      var padB = curRows === 5 ? (sh - 5 * cw) / 2 : pad;
      return { x: pad + (col + 0.5) * cw, y: sh - padB - (row + 0.5) * cw, cw: cw };
    }
    function edSquareAt(x, y, w) {
      var sh = boardH(w), pad = w * 0.028, cw = (w - pad * 2) / 10;
      var padB = curRows === 5 ? (sh - 5 * cw) / 2 : pad;
      var col = Math.floor((x - pad) / cw), row = Math.floor((sh - padB - y) / cw);
      if (col < 0 || col > 9 || row < 0 || row >= curRows) return 0;
      if (row % 2 === 1) col = 9 - col;
      return row * 10 + col + 1;
    }
    function paintEditorCanvas() {
      var ecv = host && q("#sl-ed-cv", host); if (!ecv) return;
      var w = Math.floor(ecv.clientWidth) || 320, h = boardH(w), dp = Math.min(2, window.devicePixelRatio || 1);
      ecv.width = Math.round(w * dp); ecv.height = Math.round(h * dp);
      var c = ecv.getContext("2d"); c.setTransform(dp, 0, 0, dp, 0, 0);
      var b = api.getBoard(), cw = edCellCenter(1, w).cw, n, p, k;
      api.paintBoardBg(c, 0, 0, w, h, 14);
      for (n = 1; n <= curMax; n++) {
        p = edCellCenter(n, w);
        var alt = (Math.floor((n - 1) / 10) + (n - 1)) % 2 === 0;
        c.fillStyle = alt ? b.cellA : b.cellB;
        c.fillRect(p.x - cw * 0.46, p.y - cw * 0.46, cw * 0.92, cw * 0.92);
        if (edState.startSq === n) {
          c.fillStyle = edState.tool === "ladder" ? "rgba(34,197,94,.42)" : "rgba(239,68,68,.42)";
          c.fillRect(p.x - cw * 0.46, p.y - cw * 0.46, cw * 0.92, cw * 0.92);
          c.strokeStyle = "#fde047"; c.lineWidth = 2.4;
          c.strokeRect(p.x - cw * 0.44, p.y - cw * 0.44, cw * 0.88, cw * 0.88);
        }
        c.fillStyle = alpha(b.text, 0.85); c.font = "800 " + Math.max(8, Math.round(cw * 0.28)) + "px sans-serif";
        c.textAlign = "left"; c.textBaseline = "top";
        c.fillText(String(n), p.x - cw * 0.4, p.y - cw * 0.4);
      }
      c.lineCap = "round";
      for (k in edState.L) {
        var lf = edCellCenter(+k, w), lt = edCellCenter(edState.L[k], w);
        c.strokeStyle = "#22c55e"; c.lineWidth = Math.max(3, cw * 0.14);
        c.beginPath(); c.moveTo(lf.x, lf.y); c.lineTo(lt.x, lt.y); c.stroke();
        c.fillStyle = "#bbf7d0"; c.beginPath(); c.arc(lf.x, lf.y, cw * 0.16, 0, TAU); c.arc(lt.x, lt.y, cw * 0.16, 0, TAU); c.fill();
      }
      for (k in edState.S) {
        var sf = edCellCenter(+k, w), st0 = edCellCenter(edState.S[k], w);
        c.strokeStyle = "#ef4444"; c.lineWidth = Math.max(3, cw * 0.14);
        c.beginPath(); c.moveTo(sf.x, sf.y); c.quadraticCurveTo((sf.x + st0.x) / 2 + cw * 0.6, (sf.y + st0.y) / 2, st0.x, st0.y); c.stroke();
        c.fillStyle = "#fecaca"; c.beginPath(); c.arc(sf.x, sf.y, cw * 0.22, 0, TAU); c.fill();
        c.fillStyle = "#ef4444"; c.beginPath(); c.arc(st0.x, st0.y, cw * 0.12, 0, TAU); c.fill();
      }
    }
    function handleEditorTap(ev) {
      var ecv = host && q("#sl-ed-cv", host); if (!ecv) return;
      var rc = ecv.getBoundingClientRect(), w = rc.width, h = rc.height;
      var sq = edSquareAt((ev.clientX - rc.left) * (w / rc.width), (ev.clientY - rc.top) * (boardH(w) / h), w);
      if (!sq) return;
      if (sq === 1 || sq === curMax) { edState.msg = "⚠️ Square 1 and " + curMax + " are reserved!"; playSfx("error"); renderEditor(); return; }
      var isUsed = function (x) {
        if (edState.L[x] || edState.S[x]) return true;
        for (var kk in edState.L) if (+edState.L[kk] === x) return true;
        for (var kk2 in edState.S) if (+edState.S[kk2] === x) return true;
        return false;
      };
      if (edState.tool === "erase") {
        var erased = false, kk;
        if (edState.L[sq]) { edState.hist.push({ L: cloneSnakes(edState.L), S: cloneSnakes(edState.S) }); delete edState.L[sq]; erased = true; }
        else if (edState.S[sq]) { edState.hist.push({ L: cloneSnakes(edState.L), S: cloneSnakes(edState.S) }); delete edState.S[sq]; erased = true; }
        else {
          for (kk in edState.L) if (+edState.L[kk] === sq) { edState.hist.push({ L: cloneSnakes(edState.L), S: cloneSnakes(edState.S) }); delete edState.L[kk]; erased = true; break; }
          if (!erased) for (kk in edState.S) if (+edState.S[kk] === sq) { edState.hist.push({ L: cloneSnakes(edState.L), S: cloneSnakes(edState.S) }); delete edState.S[kk]; erased = true; break; }
        }
        edState.msg = erased ? ("🧹 Removed feature at Sq " + sq) : ("No snake or ladder endpoint on Sq " + sq);
        playSfx(erased ? "click" : "error"); renderEditor(); return;
      }
      if (!edState.startSq) {
        if (isUsed(sq)) { edState.msg = "⚠️ Sq " + sq + " already has a snake or ladder!"; playSfx("error"); renderEditor(); return; }
        edState.startSq = sq;
        edState.msg = edState.tool === "ladder" ? ("🪜 Base Sq " + sq + " set — tap a HIGHER row tile") : ("🐍 Head Sq " + sq + " set — tap a LOWER row tile");
        playSfx("tap"); renderEditor(); return;
      }
      if (sq === edState.startSq) { edState.startSq = 0; edState.msg = "Selection cancelled"; playSfx("click"); renderEditor(); return; }
      if (isUsed(sq)) { edState.msg = "⚠️ Sq " + sq + " is already occupied!"; playSfx("error"); renderEditor(); return; }
      var r1 = Math.floor((edState.startSq - 1) / 10), r2 = Math.floor((sq - 1) / 10);
      if (edState.tool === "ladder") {
        if (sq <= edState.startSq || r2 <= r1) { edState.msg = "⚠️ Ladder top must be on a HIGHER row than Sq " + edState.startSq; playSfx("error"); renderEditor(); return; }
        edState.hist.push({ L: cloneSnakes(edState.L), S: cloneSnakes(edState.S) });
        edState.L[edState.startSq] = sq;
        edState.msg = "✅ Added Ladder " + edState.startSq + " → " + sq;
      } else {
        if (sq >= edState.startSq || r2 >= r1) { edState.msg = "⚠️ Snake tail must be on a LOWER row than Sq " + edState.startSq; playSfx("error"); renderEditor(); return; }
        edState.hist.push({ L: cloneSnakes(edState.L), S: cloneSnakes(edState.S) });
        edState.S[edState.startSq] = sq;
        edState.msg = "✅ Added Snake " + edState.startSq + " → " + sq;
      }
      edState.startSq = 0; playSfx("card"); renderEditor();
    }
    function renderEditor() {
      var lCnt = Object.keys(edState.L).length, sCnt = Object.keys(edState.S).length;
      var h = '<div class="bg-box lx lx-gap"><div class="ag-glass lx-card">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">' +
        '<span style="font-size:14px;font-weight:900">🎨 Custom Board Builder (' + (cfg.sprint ? "50-Sq" : "100-Sq") + ')</span>' +
        '<button type="button" class="lx-ib" data-sl="ed_cancel" aria-label="Close builder">' + ico("x") + '</button></div>' +
        '<div class="sl-tpresets" style="margin-bottom:8px">' +
        '<button type="button" class="sl-tpbtn' + (edState.tool === "ladder" ? " on" : "") + '" data-sl="ed_tool" data-k="ladder">🪜 Ladder (' + lCnt + ')</button>' +
        '<button type="button" class="sl-tpbtn' + (edState.tool === "snake" ? " on" : "") + '" data-sl="ed_tool" data-k="snake">🐍 Snake (' + sCnt + ')</button>' +
        '<button type="button" class="sl-tpbtn' + (edState.tool === "erase" ? " on" : "") + '" data-sl="ed_tool" data-k="erase">🧹 Erase</button></div>' +
        '<div style="font-size:11.5px;font-weight:800;text-align:center;color:var(--ag-actx);margin-bottom:8px">' + esc(edState.msg) + '</div>' +
        '<div class="bg-cv-wrap' + (cfg.sprint ? " sl-sprint" : "") + '" style="max-width:420px"><canvas id="sl-ed-cv" class="bg-cv"></canvas></div>' +
        '<div class="sl-tpresets" style="margin-top:9px">' +
        '<button type="button" class="sl-tpbtn" data-sl="ed_undo">↩ Undo</button>' +
        '<button type="button" class="sl-tpbtn" data-sl="ed_preset">🗺️ Default</button>' +
        '<button type="button" class="sl-tpbtn" data-sl="ed_clear">🗑️ Clear</button></div>' +
        '<div class="lx-g2" style="margin-top:7px">' +
        '<button type="button" class="sl-tpbtn" data-sl="ed_export">📋 Copy Map Code</button>' +
        '<button type="button" class="sl-tpbtn" data-sl="ed_import">📥 Import Map</button></div>' +
        '<div class="lx-g2" style="margin-top:10px">' +
        '<button type="button" class="lx-cta arc-go" style="padding:.72rem .8rem;font-size:13.5px" data-sl="ed_save">✓ Save &amp; Use</button>' +
        '<button type="button" class="bg-sec" style="border-radius:16px" data-sl="ed_cancel">Cancel</button></div>' +
        '</div></div>';
      host.innerHTML = h; icons();
      var ecv = q("#sl-ed-cv", host);
      if (ecv) { ecv.addEventListener("click", handleEditorTap); window.requestAnimationFrame(paintEditorCanvas); }
    }
    function render() {
      if (!host) return;
      if (view !== "setup") host.classList.remove("ag-no-enter");
      if (view !== "game") { closeQuickChatDrawer(); closeCardDrawer(); if (slRo) { try { slRo.disconnect(); } catch (e) { } slRo = null; } }
      setPlaying(view === "game" && !!st, slExitToSetup);
      if (view === "editor") renderEditor();
      else if (view === "lobby" && rm) renderLobby();
      else if (view === "bracket" && slBr) renderBracket();
      else if (view === "game" && st) renderGame();
      else if (view === "result" && st) renderResult();
      else { view = "setup"; renderSetup(); }
    }

    function slWowCss() {
      if (document.getElementById("sl-wow-style")) return;
      var R = "#quiz-arena-root ", t = document.createElement("style"); t.id = "sl-wow-style";
      t.textContent = [
        R + ".sl-dbadge{flex:none;border:1px solid rgba(255,255,255,.48);font-size:10px;font-weight:900;letter-spacing:.05em;padding:3.5px 7px;border-radius:999px;color:#ffffff;text-shadow:0 1px 2px rgba(0,0,0,.65);white-space:nowrap;align-self:center;box-shadow:0 2px 8px -2px rgba(0,0,0,.45)}",
        R + ".sl-dbadge.sl-d-easy{background:linear-gradient(135deg,#16a34a,#15803d)}",
        R + ".sl-dbadge.sl-d-medium{background:linear-gradient(135deg,#d97706,#b45309)}",
        R + ".sl-dbadge.sl-d-hard, " + R + ".sl-dbadge.sl-stir{animation:slDPulse 1.1s ease-in-out infinite}",
        R + ".sl-dbadge.sl-d-hard{background:linear-gradient(135deg,#dc2626,#991b1b)}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-stir-wrap{animation:slStirWrap 1.25s ease-in-out infinite}",
        "@keyframes slStirWrap{0%,100%{box-shadow:0 0 0 2px rgba(251,191,36,.65),0 0 24px -2px rgba(245,158,11,.65),0 20px 44px -14px rgba(0,0,0,.7)}50%{box-shadow:0 0 0 3.5px rgba(248,113,113,.95),0 0 36px 4px rgba(239,68,68,.8),0 20px 44px -14px rgba(0,0,0,.7)}}",
        R + ".sl-tpresets{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}",
        R + ".sl-tpbtn{padding:7px 4px;border-radius:11px;border:1.5px solid var(--ag-bd);background:var(--ag-bg2);font-size:10.5px;font-weight:900;color:var(--ag-tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:transform .12s,border-color .18s,background .18s}",
        R + ".sl-tpbtn:active{transform:scale(.95)}",
        R + ".sl-tpbtn.on{background:linear-gradient(135deg,#f59e0b,#ec4899);color:#fff!important;border-color:rgba(255,255,255,.72);box-shadow:0 4px 12px -4px rgba(236,72,153,.75)}",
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
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-box.lx{padding-bottom:2px;overflow:hidden}",
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-cv-wrap{width:min(100%,calc(100vh - 248px),calc(100vw - 2px));width:min(100%,calc(100dvh - 248px),calc(100vw - 2px));min-width:220px;max-width:610px;margin:0 auto;flex:none;position:relative;z-index:1}",
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-box.lx-few .bg-cv-wrap{width:min(100%,calc(100vh - 314px),calc(100vw - 2px));width:min(100%,calc(100dvh - 314px),calc(100vw - 2px));min-width:220px;max-width:610px}",
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-cv-wrap.has-scroll{width:min(100vw,calc(100vh - 230px));width:min(100vw,calc(100dvh - 230px));max-width:630px}",
        "html.ag-game-on " + R + "#ag-pane-snakes .bg-box.lx-few .bg-cv-wrap.has-scroll{width:min(100vw,calc(100vh - 296px));width:min(100vw,calc(100dvh - 296px));max-width:630px}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint{aspect-ratio:10/5.8!important;max-width:620px}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint .lx-paused{padding:8px 10px}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint .lx-ps-ic{font-size:20px;margin-bottom:2px}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint .lx-ps-t{font-size:14px}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint .lx-ps-s{display:none}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint .lx-paused .lx-fin-b{padding:6px 8px;margin-top:4px;font-size:11px;max-width:200px}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint .lx-fin{padding:8px 10px}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint .lx-fin-t{font-size:12.5px}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint .lx-fin-s{margin:2px 0 6px;font-size:10px}",
        R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint .lx-fin .lx-fin-b{padding:6px 8px;margin-top:4px;font-size:11px}",
        "@media (max-width:719px),(orientation:portrait){" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-cv-wrap.sl-sprint{width:min(100vw,calc((100dvh - 224px) / 0.58),620px)!important}" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box:has(.lx-pcards) .bg-cv-wrap.sl-sprint{width:min(100vw,calc((100dvh - 318px) / 0.58),620px)!important}" +
          "html.ag-game-on " + R + "#ag-pane-snakes .bg-box.lx-few:has(.lx-pcards) .bg-cv-wrap.sl-sprint{width:min(100vw,calc((100dvh - 344px) / 0.58),620px)!important}" +
        "}",
        R + "#ag-pane-snakes .bg-cv-wrap.has-scroll{box-shadow:none!important;border-radius:0!important;overflow:visible!important;background:transparent!important;border:0!important}",
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 248px),calc(100vw - 2px));width:min(100%,calc(100dvh - 248px),calc(100vw - 2px));max-width:610px}",
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box.lx-few .bg-cv-wrap:not(.sl-sprint){width:min(100%,calc(100vh - 314px),calc(100vw - 2px));width:min(100%,calc(100dvh - 314px),calc(100vw - 2px));max-width:610px}",
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-cv-wrap.has-scroll:not(.sl-sprint){width:min(100vw,calc(100vh - 230px));width:min(100vw,calc(100dvh - 230px));max-width:630px}",
        "html.ag-game-on #quiz-arena-root.as-fs #ag-pane-snakes .bg-box.lx-few .bg-cv-wrap.has-scroll:not(.sl-sprint){width:min(100vw,calc(100vh - 296px));width:min(100vw,calc(100dvh - 296px));max-width:630px}",
        R + "#ag-pane-snakes .lx-pc.lx-emb{margin-right:0;padding-right:16px;min-width:0}",
        R + "#ag-pane-snakes .lx-pc.lx-emb.lx-has-tbar{padding-right:16px}",
        R + "#ag-pane-snakes .lx-pc.lx-emb .lx-tbar{right:4px;width:6px;top:6px;bottom:6px}",
        R + "#ag-pane-snakes .lx-row.sl-three .lx-pc.lx-emb{margin-right:0;padding-right:12px}",
        R + "#ag-pane-snakes .lx-row.sl-three .lx-pc.lx-emb.lx-has-tbar{padding-right:12px}",
        R + "#ag-pane-snakes .lx-row.sl-three .lx-tbar{right:3px;width:5px}",
        R + "#ag-pane-snakes .lx-few .lx-pc.lx-emb{margin-right:0;padding-right:20px}",
        R + "#ag-pane-snakes .lx-few .lx-pc.lx-emb.lx-has-tbar{padding-right:20px}",
        R + "#ag-pane-snakes .lx-few .lx-tbar{right:6px;width:7px}",
        R + "#ag-pane-snakes .lx-emb .lx-nm{font-size:9px}",
        R + "#ag-pane-snakes .lx-top," + R + "#ag-pane-snakes .lx-row{padding:0 4px;max-width:100%;box-sizing:border-box}",
        R + "#ag-pane-snakes .sl-bar-row{position:relative;z-index:5;flex:none;box-sizing:border-box;max-width:min(100%,calc(100vw - 8px))}",
        R + "#ag-pane-snakes .sl-race{height:18px;min-width:96px}",
        R + "#ag-pane-snakes .sl-race>div{min-width:22px;overflow:hidden;font-size:9.5px;white-space:nowrap}",
        R + "#ag-pane-snakes .sl-util{width:calc(100% - 12px);max-width:520px;min-width:0;margin:0 auto;box-sizing:border-box;flex:none}"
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
            if (document.getElementById("ag-card-drawer")) { if (e.code === "Escape" || e.code === "KeyC") { e.preventDefault(); closeCardDrawer(true); } return; }
            if (document.getElementById("ag-rules-modal") || document.getElementById("ag-hist-modal") || document.getElementById("ag-lb-modal") || document.getElementById("ag-badge-modal") || document.getElementById("ag-qchat-drawer")) return;
            var tg = (e.target && e.target.tagName) || ""; if (tg === "INPUT" || tg === "TEXTAREA" || tg === "BUTTON") return;
            if (C.root && C.root.querySelector(".ag-wrap.ag-peek-cz")) { if (e.code === "Escape") { e.preventDefault(); toggleInGameStudio(); } return; }
            if (e.code === "Escape" && (C.root && C.root.classList.contains("as-fs"))) return;
            if ((e.code === "KeyP" || e.code === "Escape") && !rm && !st.winner) { e.preventDefault(); slSetPaused(!st.paused); return; }
            if (st.paused) return;
            if (e.code === "Space" && canRollNow() && !st.pendingNudge) { e.preventDefault(); rollDice(); }
            else if (e.code === "KeyC" && slCardsOn() && !st.winner) {
              var ciS = rm ? slHumanIdx() : (slSingleHumanIdx() >= 0 ? slSingleHumanIdx() : st.turn);
              var cpS = st.players[ciS];
              if (cpS && !cpS.bot && !cpS.done && !cpS.left) {
                e.preventDefault();
                var chipElS = host && q("#sl-chip-" + ciS, host);
                slOpenCardDrawer(ciS, !!(st.faceToFace && chipElS && chipElS.closest && chipElS.closest(".lx-tcell")));
              }
            }
            else if (e.code === "KeyG" && canRollNow()) slUseCard("gold");
            else if (e.code === "KeyS" && canRollNow()) slUseCard("shield");
            else if (e.code === "KeyN" && canRollNow()) slUseCard("nudge");
            else if (e.code === "KeyF" && canRollNow()) slUseCard("flute");
            else if (e.code === "KeyT" && canRollNow()) slUseCard("trap");
          });
        }
        if (!host._slBound) {
        host._slBound = true;
        host.addEventListener("click", function (e) {   /* tap anywhere on the active player's card to roll */
          var cd = e.target.closest && e.target.closest(".lx-pc.turn");
          if (cd && host.contains(cd) && !e.target.closest("[data-sl]") && !slIsPilot()) { var dd = cd.querySelector(".lx-die"); if (dd && !dd.disabled) dd.click(); }
        });
        host.addEventListener("click", function (e) {
          var b = e.target.closest && e.target.closest("[data-sl]");
          if (!b || !host.contains(b)) return;
          var a = b.getAttribute("data-sl"), k = b.getAttribute("data-k");
          if (a === "mode") {
            cfg.mode = k;
            if (k === "ai") cfg.names = ["You", "Bot 1", "Bot 2", "Bot 3"];
            else if (k === "local") cfg.names = ["Player 1", "Player 2", "Player 3", "Player 4"];
            else if (k === "tourn") cfg.names = ["You", "Bot 1", "Bot 2", "Bot 3"];
            playSfx("click"); renderSetup();
          } else if (a === "diff") { cfg.diff = DIFFS[k] ? k : "easy"; try { localStorage.setItem("iti_sl_diff", cfg.diff); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "sfreq" && (k === "frequent" || k === "normal" || k === "rare")) { cfg.shiftFreq = k; try { localStorage.setItem("iti_sl_sfreq", k); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "twist_preset") {
            if (k === "speed") {
              cfg.sprint = true; cfg.fog = false; cfg.finishRule = "bounce"; cfg.crates = true; cfg.egSlither[cfg.diff] = true;
            } else if (k === "mist") {
              cfg.fog = true; cfg.crates = true; cfg.mapMode = "daily"; cfg.egSlither[cfg.diff] = true;
            } else if (k === "pure") {
              cfg.sprint = false; cfg.fog = false; cfg.crates = false; cfg.finishRule = "exact"; cfg.mapMode = "classic"; cfg.egSlither[cfg.diff] = false;
              cfg.weather = "clear"; cfg.coins = false; cfg.swaps = false; cfg.goldLadder = false; cfg.venom = false; cfg.escalation = false; cfg.shrink = false; cfg.survival = false; cfg.snakeEggs = false; cfg.twin = false;
              try { localStorage.setItem("iti_sl_weather", "clear"); } catch (e) { }
              saveSlP4();
            }
            try {
              localStorage.setItem("iti_sl_sprint", cfg.sprint ? "1" : "0");
              localStorage.setItem("iti_sl_fog", cfg.fog ? "1" : "0");
              localStorage.setItem("iti_sl_crates", cfg.crates ? "1" : "0");
              localStorage.setItem("iti_sl_fin", cfg.finishRule);
              localStorage.setItem("iti_sl_map", cfg.mapMode);
            } catch (e) { }
            saveSlEg(); playSfx("preset"); vibrate("tap"); renderSetup();
          }
          else if (a === "crates") { cfg.crates = !cfg.crates; try { localStorage.setItem("iti_sl_crates", cfg.crates ? "1" : "0"); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "sprint") { cfg.sprint = k === "1"; try { localStorage.setItem("iti_sl_sprint", cfg.sprint ? "1" : "0"); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "fog") { cfg.fog = !cfg.fog; try { localStorage.setItem("iti_sl_fog", cfg.fog ? "1" : "0"); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "tog_adv") { cfg.advOpen = !cfg.advOpen; lsSet("iti_sl_adv_open", cfg.advOpen ? "1" : "0"); playSfx("tab"); renderSetup(); }
          else if (a === "finrule" && (k === "exact" || k === "bounce" || k === "relaxed")) { cfg.finishRule = k; try { localStorage.setItem("iti_sl_fin", k); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "mapmode" && (k === "classic" || k === "daily" || k === "random" || k === "custom")) { cfg.mapMode = k; try { localStorage.setItem("iti_sl_map", k); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "weather" && (k === "clear" || k === "wind" || k === "monsoon")) { cfg.weather = k; try { localStorage.setItem("iti_sl_weather", k); } catch (e) { } playSfx("click"); renderSetup(); }
          else if (a === "twin") { cfg.twin = k === "1"; saveSlP4(); playSfx("click"); renderSetup(); }
          else if (a === "p4" && (k === "coins" || k === "swaps" || k === "goldLadder" || k === "venom" || k === "escalation" || k === "shrink" || k === "survival" || k === "snakeEggs" || k === "onlineCards" || k === "faceToFace")) { cfg[k] = !cfg[k]; saveSlP4(); playSfx("click"); renderSetup(); }
          else if (a === "twinpick") { slResolveTwin(+k); }
          else if (a === "swappick") { slResolveSwap(+k); }
          else if (a === "open_editor") { playSfx("click"); openCustomEditor(); }
          else if (a === "ed_tool" && (k === "ladder" || k === "snake" || k === "erase")) { edState.tool = k; edState.startSq = 0; edState.msg = k === "ladder" ? "🪜 Tap base tile, then higher top tile" : (k === "snake" ? "🐍 Tap head tile, then lower tail tile" : "🧹 Tap any snake or ladder endpoint to erase"); playSfx("tab"); renderEditor(); }
          else if (a === "ed_undo") { var prevE = edState.hist.pop(); if (prevE) { edState.L = prevE.L; edState.S = prevE.S; edState.startSq = 0; edState.msg = "↩ Undid last edit"; playSfx("click"); renderEditor(); } }
          else if (a === "ed_clear") { edState.hist.push({ L: cloneSnakes(edState.L), S: cloneSnakes(edState.S) }); edState.L = {}; edState.S = {}; edState.startSq = 0; edState.msg = "🗑️ Cleared board"; playSfx("click"); renderEditor(); }
          else if (a === "ed_preset") { var dE = (cfg.sprint ? SPRINT_DIFFS : DIFFS)[cfg.diff] || DIFFS.easy; edState.hist.push({ L: cloneSnakes(edState.L), S: cloneSnakes(edState.S) }); edState.L = cloneSnakes(dE.L); edState.S = cloneSnakes(dE.S); edState.startSq = 0; edState.msg = "🗺️ Loaded default layout"; playSfx("preset"); renderEditor(); }
          else if (a === "ed_save") {
            if (!Object.keys(edState.L).length && !Object.keys(edState.S).length) { edState.msg = "⚠️ Place at least 1 snake or ladder first!"; playSfx("error"); renderEditor(); return; }
            saveCustomBoard(!!cfg.sprint, edState.L, edState.S); cfg.mapMode = "custom"; try { localStorage.setItem("iti_sl_map", "custom"); } catch (e) { }
            playSfx("home"); view = "setup"; render();
          }
          else if (a === "ed_export") {
            var lStr = Object.keys(edState.L).map(function (k0) { return k0 + "-" + edState.L[k0]; }).join(",");
            var sStr = Object.keys(edState.S).map(function (k0) { return k0 + "-" + edState.S[k0]; }).join(",");
            var mCode = (cfg.sprint ? "S50" : "S100") + "|L:" + lStr + "|S:" + sStr;
            copyText(mCode); playSfx("click");
            edState.msg = "📋 Copied map code! Share via WhatsApp"; renderEditor();
          }
          else if (a === "ed_import") {
            var raw = window.prompt("Paste Custom Map Code (e.g. S100|L:4-14,9-31|S:99-41,54-34):");
            if (!raw) return;
            var mL = {}, mS = {}, usedI = { 1: 1 }, okCnt = 0; usedI[curMax] = 1;
            var parsePairList = function (seg, isLad) {
              if (!seg) return;
              seg.split(",").forEach(function (pair) {
                var ps = pair.trim().split("-"), a0 = +ps[0], b0 = +ps[1];
                if (!(a0 > 1 && a0 < curMax && b0 > 1 && b0 < curMax) || usedI[a0] || usedI[b0]) return;
                var rA = Math.floor((a0 - 1) / 10), rB = Math.floor((b0 - 1) / 10);
                if (isLad && b0 > a0 && rB > rA) { mL[a0] = b0; usedI[a0] = 1; usedI[b0] = 1; okCnt++; }
                else if (!isLad && b0 < a0 && rB < rA) { mS[a0] = b0; usedI[a0] = 1; usedI[b0] = 1; okCnt++; }
              });
            };
            var lMat = /L:([0-9,\-\s]+)/i.exec(raw), sMat = /S:([0-9,\-\s]+)/i.exec(raw);
            if (lMat) parsePairList(lMat[1], true);
            if (sMat) parsePairList(sMat[1], false);
            if (okCnt > 0) {
              edState.hist.push({ L: cloneSnakes(edState.L), S: cloneSnakes(edState.S) });
              edState.L = mL; edState.S = mS; edState.startSq = 0;
              edState.msg = "✅ Imported " + Object.keys(mL).length + " ladders & " + Object.keys(mS).length + " snakes!";
              playSfx("home"); renderEditor();
            } else {
              edState.msg = "⚠️ Invalid map code for this board size"; playSfx("error"); renderEditor();
            }
          }
          else if (a === "active_twists" && st) {
            var twS = [["🎯", "<b>Board:</b> " + (curMax === 50 ? "50-Sq Sprint" : "Classic 100") + " · " + DIFFS[curDiff].name + " · Finish: " + (st.finishRule === "bounce" ? "Bounce-Back" : (st.finishRule === "relaxed" ? "Relaxed" : "Exact"))]];
            if (st.twin) twS.push(["♟️", "<b>Twin-Token Climb:</b> Race 2 tokens to the top."]);
            if (st.weather === "wind") twS.push(["🌬️", "<b>High Wind:</b> +1 on odd rounds, -1 on even rounds."]);
            if (st.weather === "monsoon") twS.push(["🌧️", "<b>Monsoon Slip:</b> Stopping on multiples of 10 slides back 1."]);
            if (st.goldLadder) twS.push(["✨", "<b>Golden Ladder:</b> Glowing ladder gives 2× XP + bonus roll."]);
            if (st.venom) twS.push(["☠️", "<b>Venom Poison:</b> Viper/Mega bites give -1 on your next roll."]);
            if (st.coinsOn) twS.push(["🪙", "<b>Coin Forge:</b> Stepping over 3 coins mints a Power Card."]);
            if (st.swapsOn) twS.push(["⇄", "<b>Rival Swap Tiles:</b> Trade positions with a rival or leader."]);
            if (st.escalation) twS.push(["🌋", "<b>Escalation:</b> Every 10 turns removes 1 ladder &amp; adds 1 snake."]);
            if (st.shrink) twS.push(["🔥", "<b>Sudden-Death Shrink:</b> Clears low snakes after turn " + (curMax === 50 ? 18 : 30) + "."]);
            if (st.survival) twS.push(["❤️", "<b>Survival Hearts (3 Lives):</b> Snake bites cost 1 Heart instead of sliding down; losing all 3 eliminates you!"]);
            if (st.snakeEggs) twS.push(["🥚", "<b>Snake Egg Tiles:</b> Glowing eggs count down 3 turns — step on them to crush for a Power Card, or let them hatch a new snake!"]);
            if (st.egSlither) twS.push(["🐍", "<b>Endgame Slither:</b> Snakes glide smoothly at late milestones."]);
            if (st.fog) twS.push(["🌫️", "<b>Fog of War:</b> Mist lifts dynamically as you climb."]);
            if (st.onlineCards) twS.push(["🎴", "<b>Power Cards (Online):</b> Earn Lucky 6, Shield, ±1 Nudge, Flute &amp; Mud Traps online!"]);
            if (st.faceToFace) twS.push(["🪑", "<b>Face-to-Face (180°):</b> Top player HUD is rotated 180° for across-the-table play."]);
            if (st.cratesOn) twS.push(["🎁", "<b>Mystery Crates:</b> Surprise gift tiles spawn across the board."]);
            api.showActiveTwists("🐍 Active Match Twists", twS);
          }
          else if (a === "share_res" && st) {
            var wPlS = st.winner || st.players[0], secsS = Math.round((Date.now() - (st.t0 || Date.now())) / 1000);
            var linesS = ["🐍 Soboro Snakes & Ladders Result (" + (curMax === 50 ? "50-Sq" : "100-Sq") + " · " + DIFFS[curDiff].name + ")", "🏆 Winner: " + wPlS.name];
            st.players.forEach(function (pp, pi) {
              var ss = slStat(pi);
              var posLbl = st.twin && pp.tokens ? (pp.tokens[0] + " & " + pp.tokens[1]) : ("Sq " + pp.pos);
              linesS.push("• " + pp.name + ": " + posLbl + " (🪜" + ss.ladders + " 🐍" + ss.snakes + (ss.blocked ? " 🛡️" + ss.blocked : "") + ")");
            });
            linesS.push("⏱ " + Math.floor(secsS / 60) + ":" + ("0" + (secsS % 60)).slice(-2) + (st.seed ? (" · 🌱 Seed: " + st.seed) : ""));
            api.shareMatchResult(linesS.join("\n"), b);
          }
          else if (a === "ed_cancel") { playSfx("click"); view = "setup"; render(); }
          else if (a === "shuffle") { cfg.mapMode = "random"; cfg.randSeed = Math.floor(10000 + Math.random() * 90000); try { localStorage.setItem("iti_sl_map", "random"); } catch (e) { } playSfx("preset"); vibrate("tap"); renderSetup(); }
          else if (a === "count") { cfg.count = +k; playSfx("click"); renderSetup(); }
          else if (a === "pick") { cfg.pick = cfg.pick === +k ? null : +k; playSfx("click"); renderSetup(); }
          else if (a === "cpclose") { cfg.pick = null; playSfx("click"); renderSetup(); }
          else if (a === "qpreset") {
            var alreadyOnS = b.classList.contains("on");
            if (alreadyOnS && k !== "online") { playSfx("click"); startOfflineMatch(); return; }
            cfg.showcase = false; cfg.pick = null;
            if (k === "sprint2") {
              cfg.mode = "ai"; cfg.count = 2; cfg.sprint = true; cfg.diff = "easy"; cfg.names = ["You", "Bot 1", "Bot 2", "Bot 3"];
              try { localStorage.setItem("iti_sl_sprint", "1"); localStorage.setItem("iti_sl_diff", "easy"); } catch (e) { }
            } else if (k === "classic4") {
              cfg.mode = "ai"; cfg.count = 4; cfg.sprint = false; cfg.diff = "medium"; cfg.names = ["You", "Bot 1", "Bot 2", "Bot 3"];
              try { localStorage.setItem("iti_sl_sprint", "0"); localStorage.setItem("iti_sl_diff", "medium"); } catch (e) { }
            } else if (k === "party4") {
              cfg.mode = "local"; cfg.count = 4; cfg.sprint = false; cfg.localBots = [false, false, false, false]; cfg.names = ["Player 1", "Player 2", "Player 3", "Player 4"];
              try { localStorage.setItem("iti_sl_sprint", "0"); } catch (e) { }
            } else if (k === "online") {
              cfg.mode = "online";
            }
            playSfx("home"); renderSetup();
            if (k === "online") { var sEl = host.querySelector(".arc-seats"); if (sEl && sEl.scrollIntoView) sEl.scrollIntoView({ behavior: "smooth", block: "center" }); }
            else { var dkS = host.querySelector(".arc-dock"); if (dkS) { dkS.classList.remove("arc-dock-pulse"); void dkS.offsetWidth; dkS.classList.add("arc-dock-pulse"); } }
          }
          else if ((a === "color" || a === "qcolor") && cfg.pick != null) {
            var slCl = slColors(), oldC = hex6(slCl[cfg.pick]), newC = hex6(k), effN = cfg.mode === "tourn" ? 4 : cfg.count, j2;
            for (j2 = 0; j2 < effN; j2++) {
              if (j2 !== cfg.pick && hex6(slCl[j2]) === newC) { cfg.custom[j2] = oldC; break; }
            }
            cfg.custom[cfg.pick] = newC; playSfx("click"); renderSetup();
          }
          else if (a === "cpmore") { cfg.moreShades = !cfg.moreShades; playSfx("click"); renderSetup(); }
          else if (a === "colorreset" && cfg.pick != null) { delete cfg.custom[cfg.pick]; delete cfg.pieces[cfg.pick]; delete cfg.avatars[cfg.pick]; delete cfg.trails[cfg.pick]; saveSeatPieces(SL_PC_KEY, cfg.pieces); saveSeatPieces(SL_AV_KEY, cfg.avatars); saveSeatPieces(SL_TR_KEY, cfg.trails); playSfx("click"); renderSetup(); }
          else if (a === "trail" && cfg.pick != null) { if (k) cfg.trails[cfg.pick] = k; else delete cfg.trails[cfg.pick]; saveSeatPieces(SL_TR_KEY, cfg.trails); playSfx("click"); renderSetup(); }
          else if (a === "seed_rand") { cfg.matchSeed = makeSeedCode(); playSfx("click"); renderSetup(); }
          else if (a === "seed_clr") { cfg.matchSeed = ""; playSfx("click"); renderSetup(); }
          else if (a === "copy_seed" && st && st.seed) { copyText(st.seed); playSfx("click"); b.textContent = "✓ Copied"; setTimeout(function () { if (b) b.textContent = "📋 Copy"; }, 1400); }
          else if (a === "replay_seed" && st && st.seed) { cfg.matchSeed = st.seed; playSfx("click"); startOfflineMatch(); }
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
          else if (a === "tog_f2f" && st && !rm && st.players.length === 2) {
            st.faceToFace = !st.faceToFace; cfg.faceToFace = st.faceToFace; saveSlP4();
            var pdlS = q(".lx-pdl", host); if (pdlS) pdlS.classList.toggle("lx-f2f", st.faceToFace);
            var fbS = q(".lx-f2f-btn", host); if (fbS) fbS.classList.toggle("on", st.faceToFace);
            playSfx("click");
            if (size) popText(st.faceToFace ? "🪑 FACE-TO-FACE 180° ON" : "🪑 STANDARD VIEW", size / 2, (sizeH || boardH(size)) * 0.45, "#67e8f9", size * 0.044, 1100, true, true, "minor");
            slSaveGame();
          }
          else if (a === "nudgepick") { slResolveNudge(k); }
          else if (a === "qmute") { setPref("mute", !C.P.mute); if (!C.P.mute) playSfx("click"); syncQuickTools(host); }
          else if (a === "qspeed") { cycleSpeed(); syncQuickTools(host); }
          else if (a === "copy" && rm) { copyText(rm.code); playSfx("click"); var labS = b.querySelector(".lx-t"); if (labS) { labS.textContent = "Copied!"; setTimeout(function () { labS.textContent = "Code"; }, 1500); } }
          else if (a === "sharelink" && rm) {
            var invUrlS = INVITE_BASE + rm.code + "&game=snakes";
            playSfx("click");
            if (navigator.share) {
              navigator.share({ title: (rm.data && rm.data.roomTitle) ? rm.data.roomTitle : "Soboro Snakes & Ladders", text: ((rm.data && rm.data.roomTitle) ? ("Join " + rm.data.roomTitle + " (Snakes & Ladders)! Code: ") : "Join my Snakes & Ladders match! Code: ") + rm.code, url: invUrlS }).catch(function () { copyText(invUrlS); });
            } else {
              copyText(invUrlS);
              var labSU = b.querySelector(".lx-t"); if (labSU) { labSU.textContent = "Copied!"; setTimeout(function () { labSU.textContent = "Invite Link"; }, 1500); }
            }
          }
          else if (a === "leave") { playSfx("click"); leaveOnline(); }
          else if (a === "setup") { playSfx("click"); showcaseSpeedOff(); st = null; view = "setup"; render(); }
          else if (a === "studio") { toggleInGameStudio(); }
          else if (a === "rules") { api.showRules("snakes"); }
          else if (a === "card_drawer" && st) {
            slOpenCardDrawer(+(b.getAttribute("data-p") || st.turn), !!(st.faceToFace && b.closest && b.closest(".lx-tcell")));
          }
          else if (a === "card") {
            if (b.getAttribute("aria-disabled") === "true" || b.classList.contains("dis")) {
              var tipT = b.getAttribute("data-tip"); if (tipT) showHintPill(tipT, 2200);
              playSfx("tap"); vibrate("tap");
            } else {
              var cpi = b.getAttribute("data-p");
              if (canRollNow() && (cpi == null || +cpi === st.turn)) {
                if (!slUseCard(k)) { var tipF = b.getAttribute("data-tip"); if (tipF) showHintPill(tipF, 2200); }
              } else {
                var tipW = b.getAttribute("data-tip"); if (tipW) showHintPill(tipW, 2000);
                playSfx("tap");
              }
            }
          }
          else if (a === "pastecode") {
            if (navigator.clipboard && navigator.clipboard.readText) {
              navigator.clipboard.readText().then(function (txt) {
                var codeP = extractRoomCode(txt);
                var inp = q("#sl-code-in", host);
                if (codeP && codeP.length === 4) {
                  cfg.code = codeP; if (inp) inp.value = codeP;
                  playSfx("click"); vibrate("tap");
                  showHintPill("📋 Room code " + codeP + " pasted!");
                } else {
                  playSfx("error"); showHintPill("No 4-digit room code found in clipboard");
                }
              }, function () { showHintPill("Tap the box and paste your room code"); });
            } else {
              var inp2 = q("#sl-code-in", host); if (inp2) try { inp2.focus(); } catch (err) { }
              showHintPill("Long-press the code box to paste");
            }
          }
          else if (a === "fincont") { playSfx("click"); slFinContinue(); }
          else if (a === "finend") { playSfx("click"); slFinEnd(); }
          else if (a === "roll") { rollDice(); }
          else if (a === "automode") {
            var loc = slIsLocal(), curM = (!loc && st && st.afkPilot) ? "pilot" : autoModeNow(loc), nxt = autoNext(curM, loc);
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
          else if (a === "emo") { sendEmoji(k, false); }
          else if (a === "qchat_open") { openQuickChatDrawer(function (tx) { sendEmoji(tx, false); }, function () { sendEmoji("🔔 Hurry up!", true); }); }
          else if (a === "hurry") { sendEmoji("🔔 Hurry up!", true); }
          else if (a === "turnsec") { setPref("turnSec", +k); playSfx("click"); renderSetup(); }
          else if (a === "badges") { showBadgeModal("snakes", function () { if (view === "setup") renderSetup(); }); }
          else if (a === "lobbadge" && rm && !rm.spectator) {
            showBadgeModal("snakes", function (bid, lbl) {
              var bu = {}; bu["players." + rm.uid + ".badge"] = lbl || "";
              rm.F.updateDoc(rm.ref, bu).catch(function () { });
              if (view === "lobby") renderLobby();
            });
          }
          else if (a === "quit") {
            var isLiveOnlineS = !!(rm && !rm.spectator && st && !st.winner);
            if (armQuitBtn(b, isLiveOnlineS)) {
              var backBrS = !!(st && st.tournKey && slBr);
              gen++; slNudge(-1); slTimer.stop(); clearTimeout(slPilotT); clearTimeout(slNudgeT); slNudgeT = 0; clearTimeout(slBusyWatchT); slBusyWatchT = 0; clearTimeout(diceT); clearTimeout(botT);
              setAgPaused(false);
              if (st && st.showcase) showcaseSpeedOff();
              if (rm) leaveOnline(); else { slClearSave(); st = null; view = backBrS ? "bracket" : "setup"; render(); }
            } else {
              var keepMsg = st && st.msg, qg = gen, qTxtS = isLiveOnlineS ? "Tap Forfeit? again to leave room" : "Tap Quit? again to exit";
              setMsg(qTxtS);
              setTimeout(function () { if (qg === gen && st && st.msg === qTxtS) setMsg(keepMsg || ""); }, 2800);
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
          if (e.target.getAttribute && e.target.getAttribute("data-sl-rtitle")) { cfg.roomTitle = normRoomTitle(e.target.value); saveRoomTitle(cfg.roomTitle); }
          if (e.target.id === "sl-code-in") { var cExS = extractRoomCode(e.target.value); e.target.value = cExS; cfg.code = cExS; }
          if (e.target.id === "sl-seed-in") { e.target.value = normSeed(e.target.value); cfg.matchSeed = e.target.value; }
        });
        host.addEventListener("keydown", function (e) {
          if (e.key === "Enter" && e.target && e.target.id === "sl-code-in") {
            e.preventDefault(); playSfx("click"); joinOnlineRoom(e.target.value, false);
          }
        });
        }
        if (!subBound) {
        subBound = true;
        api.subscribe(function (_, key) {
          if (key === "art") {
            if (view === "game") { offKey = ""; geoT = -1; drawFrame(); kickLoop(); }
            else if (view === "setup" || view === "lobby") { paintPiecePickers(host); paintAvatarPickers(host); }
            else if (view === "result") { paintPodiumTokens(host); }
            return;
          }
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
          if (key === "badge" && view === "setup") { renderSetup(); }
          if (key === "turnSec" && view === "setup" && cfg.mode === "online") { renderSetup(); }
          if (key === "cardTray" || key === "powerCards" || key === "open" || key === "perGameTab") closeCardDrawer();
          if ((key === "open" || key === "modal" || key === "autoMode" || key === "autoMove" || key === "powerCards" || key === "cardTray" || key === "cardSize" || key === "perGameTab" || key === "turnSec" || key === "all") && st && view === "game") { updateHUD(); }
          if (key === "dpos" && st && view === "game" && !st.busy && !st.winner) { renderGame(); }
          if (view === "game" && (key === "board" || key === "frameArt" || key === "watermark" || key === "density" || key === "cardTray" || key === "cardSize" || key === "perGameTab" || key === "all")) {
            offKey = ""; resizeBoard();
          } else if (view === "game" && (key === "style" || key === "piece" || key === "palette" || key === "theme" || key === "snake" || key === "ladder" || key === "monsterSnakes" || key === "wildSnakes" || key === "slHeadArt" || key === "slLadderArt" || key === "pieceArt" || key === "centerArt" || key === "diceArt")) {
            offKey = ""; snKey = ""; snOffT = 0; geoT = -1; drawFrame(); kickLoop();
          } else if ((view === "setup" || view === "lobby") && (key === "style" || key === "piece" || key === "pieceArt" || key === "palette" || key === "avatar" || key === "all")) {
            paintPiecePickers(host); paintAvatarPickers(host);
          }
        });
        }
        render();
      },
      onResize: function () { if (view === "game" && st) { resizeBoard(); kickLoop(); } else if (view === "editor") { paintEditorCanvas(); } },
      onShow: function () { setPlaying(view === "game" && !!st, slExitToSetup); if (view === "game" && st) { if (st.showcase && !st.winner) showcaseSpeedOn(); if (st.paused) setAgPaused(true); else { updateHUD(); maybeBot(); } } resizeBoard(); kickLoop(); },
      onHide: function () { slNudge(-1); if (!rm) { slTimer.stop(); clearTimeout(slPilotT); slPilotT = 0; slPilotKey = ""; } clearTimeout(botT); if (st && st.showcase) showcaseSpeedOff(); if (lraf) { window.cancelAnimationFrame(lraf); lraf = 0; } }
    });
  })();
})();
