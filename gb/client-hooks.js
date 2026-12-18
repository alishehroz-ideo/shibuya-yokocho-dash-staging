// GameBull hooks into the client's page (渋谷横丁 DASH！: a lane-crossing game drawn on one 900x1600 canvas, their
// source/game.js; the same engine as KAPPA DASH！, re-dressed). A classic script the build puts right AFTER their
// game.js, so their files stay exactly as delivered.
// Their game functions (begin, tick, move, miss, finishGame, home, game, result, banner, txt, bgm, play, unlock, frame,
// actor) are global function declarations: this file wraps them on window, and their own calls (by name) go through the
// wrappers. Their top-level lets (mode, sound, score, sec, start, hits, high, deliveries, coins, who, row, col, now, last,
// seed, audio, warned...) and consts (el, c, music, brand, reward, lane, river...) are shared with every classic script:
// read here, and written only where noted (each write says why). The GameBull shell (main.tsx, a module) talks only to
// window.YDClient below.
//
// A GameBull run (tournament / Score Challenge / solo / room), the client's design kept:
//  - their own begin(): score 0, 3 lives (their hearts), their 60 s clock, their fixed course (their seed 729 every run,
//    the same for every player); the GameBull seed is only logged;
//  - their home screen never shows: the GameBull lobby replaces it, and its character choice (紺のソウタ / 赤のハナ,
//    their `who`, default 紺のソウタ) is a GameBull pick panel over their frozen board before the run (ui/Pick.tsx). Their
//    characters are drawn in code (their staff(), through actor() on their home screen); the panel shows pictures of
//    them drawn by their own actor() on their canvas once, at load, and copied off it (portraits() below);
//  - a challenge time limit (or ?devSeconds) shorter than their 60 s moves their run's start reading (their `start`,
//    read by their tick() for their clock, their dishes / trays positions, their time bar and their 10 s warning, and by
//    their move() for their input deadline) back by the difference, so all of them run the run's length unchanged.
//    Their clock is capped at 60 s in their own tick() (sec = Math.min(60, ...)), so a longer limit runs their 60 s;
//  - their scoring (tick(): road row +10, tray 30 / 60 / 100 x2 in the centre, course end 100 / every 3rd 300, 福銭
//    +50), their misses (3 = game over), their sounds and their music levels (their <audio> at .14 on load, .17 from
//    their begin(), .10 from their 10 s warning: nothing here sets a volume) are kept; the board rows are rebuilt from
//    each change of their score inside their tick() (their result screen has no breakdown), and every run logs
//    `score check ok`;
//  - their round end is their own finishGame(): their clock at 0 ("0" held 0.7 s by the shell) or their 3rd miss.
//    Challenge target: their score reaches it -> no new move -> their own finishGame() 0.9 s later. Their result screen
//    (ゲーム終了！ / タイムアップ！, their TOP 3, もう一度, タイトルへ) never shows: the GameBull board replaces it. Their
//    finishGame() still writes their per-browser TOP 3 (localStorage yokocho60v1), as delivered; nothing shows it.
(function () {
  "use strict";

  // ---- what is particular to THIS delivery (a re-dressed copy of the same engine changes these; checked at build time
  // by vite.gamebull.config.ts) ----
  var GAME = {
    tag: "YD-GB",
    runSeconds: 60,                          // their 60 s (tick(): sec = Math.min(60, ... 60 - (ms - start) / 1000))
    prefs: "YokochoDash",                     // YokochoDash_Muted, YokochoDash_Who (GameBull keys; theirs are untouched)
    names: ["紺のソウタ", "赤のハナ"],        // home(): txt(... (i ? '赤のハナ' : '紺のソウタ') ...), their who 0 / 1
    clockDigits: { x: 356, y: 54 },           // banner(): txt(Math.ceil(sec), 356, 54, 27, ...) (their seconds)
    clockUnit: { x: 356, y: 76 },             // banner(): txt('秒', 356, 76, 11, ...)
    clockDisc: { x: 356, y: 59, r: 32, font: 27 },
    soundButton: { x0: 397, y0: 37, x1: 441, y1: 81 },   // banner(): their speaker disc at 419, 59, r 22
    soundSpot: { x: 392, yPlay: 116, yElse: 85 },        // their pointerup: x > 392 && y < (play ? 116 : 85)
    banner: { x0: 0, y0: 0, x1: 450, y1: 128 },          // banner(): their top bar (logo, region, lanterns, lives, score, clock, sound)
    underSound: { x0: 394, y0: 84, x1: 448, y1: 114 },   // their bar under their speaker: plain gradient and scallops only
    strip: { x0: 0, y0: 776, x1: 450, y1: 800 },         // game(): box(0, 774, 450, 26, '#102436') + gold line: plain
    units: { w: 450, h: 800 },                           // c.scale(2, 2) on their 900 x 1600 canvas
    portrait: { x: 225, feet: 520, h: 240 },             // actor(i, x, feet, h): their front view, 1.5x their home screen's 160
                                                         // (about 510 px tall: the pick panel shows it at up to ~470 px)
  };

  var hooks = { onLock: null, onEnd: null, onSound: null };   // set by the shell
  var RUN = GAME.runSeconds;
  var R = null;            // the current GameBull run, null under the lobby
  var lastRun = null;      // the last run's facts (not their `last`, their frame clock)
  var ready = false, readyWaiters = [];
  var log = function (m) { console.log("[" + GAME.tag + "] " + m); };

  var clientBegin = window.begin, clientTick = window.tick, clientMove = window.move, clientFinish = window.finishGame,
    clientGame = window.game, clientBanner = window.banner,
    clientTxt = window.txt, clientBgm = window.bgm, clientPlay = window.play, clientUnlock = window.unlock,
    clientFrame = window.frame, clientActor = window.actor;

  // ---- their canvas loop: nothing drawn while no GameBull run is up ----
  // The lobby, the tutorial and the end panel cover their whole canvas; their home screen (title, character pick, rules,
  // スタート) must never show, and drawing it under them would only cost the phone's battery. Their frame() asks for
  // its next frame by name (requestAnimationFrame(frame)), so it comes back through this wrapper.
  var frameMs = 0;           // the last frame time their frame() was given (their tick(ms) reads the clock from it)
  window.frame = function (ms) {
    frameMs = ms;
    if (!R) { requestAnimationFrame(window.frame); return; }
    return clientFrame.apply(this, arguments);
  };
  // Their home and result screens never show: in a GameBull run their board stays on screen (frozen once their round is
  // over, under the GameBull "0" and board), as their own game() draws it. (Their night() alley picture, drawn only by
  // those two screens, is never made.)
  window.home = function () { if (R) return clientGame.apply(this, arguments); };
  window.result = function () { if (R) return clientGame.apply(this, arguments); };

  // ---- their run start: only the shell starts it (their スタート, Enter / Space and もう一度 do nothing) ----
  var starting = false;
  window.begin = function () {
    if (!starting) return;                  // their own key / tap start: the GameBull lobby and board replace it
    return clientBegin.apply(this, arguments);
  };
  function theirBegin() { starting = true; try { clientBegin(); } finally { starting = false; } }

  // ---- their characters, as pictures for the GameBull pick panel ----
  // Their characters have no picture files: their staff() draws them on their canvas through their own `c` (a const, on
  // their canvas, already scaled x2). So each is drawn once by their own actor(i, ...) (their home screen's front view)
  // on their canvas, copied off it (only the drawn part), and their canvas put back exactly as it was, all in one go
  // (the browser shows nothing in between). Done at load, before their canvas has drawn anything else; the pictures are
  // encoded off the page's thread (toBlob) and their game counts as loaded once both are in.
  var faces = null, facesIn = null;
  function portraits() {
    if (faces) return faces;
    faces = ["", ""];
    var encodes = [];
    var W = el.width, H = el.height, keep = document.createElement("canvas"), t0 = performance.now(), tDraw = 0, tRead = 0, tt;
    keep.width = W; keep.height = H;
    var wipe = function () { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.restore(); };
    try {
      keep.getContext("2d").drawImage(el, 0, 0);
      for (var i = 0; i < 2; i++) {
        wipe();
        tt = performance.now();
        c.save();
        clientActor(i, GAME.portrait.x, GAME.portrait.feet, GAME.portrait.h);
        c.restore();
        tDraw += performance.now() - tt; tt = performance.now();
        // Only the part of their canvas the figure can reach is read (staff() spans about ±52 x ±56 of its units, at
        // h / 105 units each, around (x, feet - h / 2), x2 for their canvas pixels), with a margin.
        var P = GAME.portrait, k2 = 2 * P.h / 105, sx = Math.max(0, Math.floor(2 * P.x - 70 * k2)), sy = Math.max(0, Math.floor(2 * (P.feet - P.h / 2) - 75 * k2)),
          sw = Math.min(W - sx, Math.ceil(140 * k2)), sh = Math.min(H - sy, Math.ceil(150 * k2));
        // Copied to a scratch canvas first and read there: their own canvas is never read back pixel by pixel (Chrome
        // moves a canvas that is read back off the GPU, which would slow their drawing for the whole session).
        var area = document.createElement("canvas"); area.width = sw; area.height = sh;
        var ac2 = area.getContext("2d", { willReadFrequently: true });
        ac2.drawImage(el, sx, sy, sw, sh, 0, 0, sw, sh);
        var px = new Uint32Array(ac2.getImageData(0, 0, sw, sh).data.buffer), x0 = sw, y0 = sh, x1 = -1, y1 = -1;
        for (var y = 0; y < sh; y++) {
          var row0 = y * sw, any = false;
          for (var x = 0; x < sw; x++) if (px[row0 + x]) { any = true; if (x < x0) x0 = x; break; }
          if (!any) continue;
          for (var x2 = sw - 1; x2 >= 0; x2--) if (px[row0 + x2]) { if (x2 > x1) x1 = x2; break; }
          if (y < y0) y0 = y; y1 = y;
        }
        tRead += performance.now() - tt; tt = performance.now();
        if (x1 < 0) continue;
        if (x0 === 0 || y0 === 0 || x1 === sw - 1 || y1 === sh - 1) log("Note: their character " + i + " touches the edge of the area read; widen GAME.portrait.");
        var out = document.createElement("canvas");
        out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
        out.getContext("2d").drawImage(area, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
        encodes.push(png(out, i));
      }
      var tCopy = performance.now() - t0;
      facesIn = Promise.all(encodes).then(function () {
        log("Their characters drawn by their own actor() and copied for the pick panel: " + GAME.names.join(" / ") + " (" + Math.round(tCopy) + " ms on the page: drawing " +
          Math.round(tDraw) + ", reading " + Math.round(tRead) + "; PNG " + faces.map(function (f) { return f ? "ok" : "none"; }).join(" / ") + " " + Math.round(performance.now() - t0) + " ms after the start).");
      });
    } catch (e) {
      log("Their characters could not be copied off their canvas (" + e + "); the pick panel shows their names only.");
    } finally {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.drawImage(keep, 0, 0); c.restore();
    }
    if (!facesIn) facesIn = Promise.resolve();
    return faces;
  }
  function png(cv, i) {
    return new Promise(function (res) {
      try { cv.toBlob(function (b) { if (b) faces[i] = URL.createObjectURL(b); res(); }, "image/png"); }
      catch (e) { try { faces[i] = cv.toDataURL("image/png"); } catch (e2) { /* tainted */ } res(); }
    });
  }

  // ---- their game is loaded: their picture (their 渋谷横丁 logo) decoded ----
  // Their music is an <audio> on a data URL whose bytes are already in the page (their assets.js); it is not waited for:
  // Safari (iPhone included) loads no media before a tap, so its canplaythrough would never come under the lobby (their
  // own code does not wait for it either).
  var marking = false;
  function markReady(how) {
    if (ready || marking) return;
    marking = true;
    portraits();
    facesIn.then(function () {
      ready = true;
      log("Their game is loaded (" + how + "); parked under the GameBull lobby (their round has not started).");
      readyWaiters.splice(0).forEach(function (f) { f(); });
    });
  }
  (function waitForTheirArt() {
    var pics = [brand];                     // their only picture: the logo their banner draws (images/logo.svg)
    var picsIn = Promise.all(pics.map(function (img) {
      return img.complete && img.naturalWidth ? Promise.resolve() : new Promise(function (res) { img.addEventListener("load", res, { once: true }); img.addEventListener("error", res, { once: true }); });
    }));
    picsIn.then(function () {
      markReady(pics.length + " picture decoded (their logo, " + brand.naturalWidth + "x" + brand.naturalHeight + "); their music: media readyState " + music.readyState +
        (music.duration ? ", " + music.duration.toFixed(1) + " s" : "") + ", volume " + music.volume);
    });
  })();

  // ---- input: their canvas sees a pointer only while the run takes moves (and their sound spot whenever a run is up) ----
  // Their pointerup also starts their round (their スタート / もう一度 on their own screens), picks a character on their
  // home screen and returns to their title (タイトルへ: mode = 'home'), so after the end and under the 5..1 GO their canvas
  // must see nothing but their sound spot.
  function takesMoves() { return !!R && R.live && !R.locked && !R.ended; }
  function onSoundSpot(e) {
    var r = el.getBoundingClientRect(); if (!r.width) return false;
    var x = (e.clientX - r.left) * GAME.units.w / r.width, y = (e.clientY - r.top) * GAME.units.h / r.height;
    return x > GAME.soundSpot.x && y < (mode === "play" ? GAME.soundSpot.yPlay : GAME.soundSpot.yElse);
  }
  ["pointerdown", "pointerup"].forEach(function (t) {
    window.addEventListener(t, function (e) {
      if (e.target !== el || takesMoves() || (R && onSoundSpot(e))) return;
      e.stopImmediatePropagation();
    }, true);
  });
  // Their move(): no move before GO, after a challenge target or after the end (their keys reach it too).
  window.move = function () {
    if (R && !takesMoves()) return;
    return clientMove.apply(this, arguments);
  };

  // ---- their clock and scoring, every frame ----
  window.tick = function (ms) {
    if (R && R.frozen) {
      // Their board is up but their round has not started (the pick panel, the 5..1 GO): their clock stands at the run's
      // seconds, their dishes and trays stand still at that moment of their course, nothing moves or scores. Their own
      // tick() does exactly these two writes first (their now / last); sec is what their tick() would show at the run's
      // start.
      now = ms / 1000; last = now; sec = R.seconds;
      return;
    }
    var b = R && R.live && !R.ended ? { score: score, high: high, deliveries: deliveries, coins: coins, warned: warned } : null;
    var out = clientTick.apply(this, arguments);
    if (b && score !== b.score) tally(b);
    if (b && warned && !b.warned) log("Their 10 s warning at " + (Math.round(sec * 10) / 10) + " s: their three tones" + (sound && audio ? "" : " (silent: sound off or no tap yet)") + ", their music volume now " + music.volume + ".");
    if (R) soundWatch();
    return out;
  };
  // Every change of their score happens at their one `score += plus` in their tick(): a new row (road / safe +10, river
  // = their tray's 30 / 60 / 100, doubled within 20 px of its centre), plus their course end (deliveries: 100, every 3rd
  // 300) and their 福銭 (coins: 50). The rows are taken from their own counters and their own lane() / reward.
  function tally(b) {
    var d = score - b.score, extra = 0, coin = (coins - b.coins) * 50;
    if (deliveries > b.deliveries) {
      extra = deliveries % 3 === 0 ? 300 : 100;     // their rule, on their own counter
      R.rows.yokocho.n++; R.rows.yokocho.points += extra; if (extra === 300) R.rows.yokocho.big++;
    }
    if (coin) { R.rows.coin.n += coins - b.coins; R.rows.coin.points += coin; }
    var rowPts = d - extra - coin, what = "";
    if (high > b.high) {
      if (river(high)) {
        var base = reward[lane(high).tier];
        R.rows.plate.n++; R.rows.plate.points += base; R.rows.plate.tiers[lane(high).tier]++;
        if (rowPts === 2 * base) { R.rows.centre.n++; R.rows.centre.points += base; what = "tray " + base + " x2 (中央)"; }
        else what = "tray " + base;
        if (rowPts !== base && rowPts !== 2 * base) R.odd += rowPts - base;
      } else {
        R.rows.road.n++; R.rows.road.points += rowPts; what = "row +" + rowPts;
        if (rowPts !== 10) R.odd += rowPts - 10;
      }
    } else if (rowPts) R.odd += rowPts;
    R.events++;
    if (R.events <= 60 || extra || coin) log("+" + d + ": " + [what, extra ? "course end " + extra + " (横丁 " + deliveries + ")" : "", coin ? "福銭 50 (福銭 " + coins + ")" : ""].filter(Boolean).join(", ") + "; their score " + score + ".");
    checkTarget();
  }
  // Challenge target: checked on their score as soon as it changes (their banner shows it that frame); no new move from
  // then on (their player stands where they landed), and the round ends 0.9 s later through their own finishGame().
  function checkTarget() {
    if (!R || !R.live || R.ended || R.locked || !(R.target > 0) || score < R.target) return;
    R.locked = true; R.why = "target"; pending = null;    // their queued move (their `pending`): dropped, no new move
    log("Challenge target " + R.target + " reached: their score " + score + "; no new move, ending in 0.9 s.");
    hooks.onLock && hooks.onLock("target");
    setTimeout(function () { if (R && R.live && !R.ended) window.finishGame(); }, 900);
  }

  // ---- their round end: their own finishGame() (their clock at 0 or their 3rd miss) ----
  window.finishGame = function () {
    var was = !!R && R.live && !R.ended;
    var out = clientFinish.apply(this, arguments);
    if (was) roundOver();
    return out;
  };
  function roundOver() {
    R.ended = true; R.locked = true;
    var why = R.why || (hits >= 3 ? "misses" : "time");
    var rows = R.rows, sum = rows.road.points + rows.plate.points + rows.centre.points + rows.yokocho.points + rows.coin.points;
    lastRun = { reason: why, total: score, rows: JSON.parse(JSON.stringify(rows)), high: high, deliveries: deliveries, coins: coins,
      hits: hits, who: who, seconds: R.seconds, playMs: Math.round(performance.now() - R.startedAt) };
    log("Round over (" + why + "): their score " + score + "; their 「" + high + " 段　横丁 " + deliveries + " 軒　福銭 " + coins + " 枚」, " + hits + " miss(es); rows: " +
      "段 " + rows.road.n + " = " + rows.road.points + ", お盆 " + rows.plate.n + " (blue " + rows.plate.tiers[0] + " / green " + rows.plate.tiers[1] + " / red " + rows.plate.tiers[2] + ") = " + rows.plate.points +
      ", 中央 " + rows.centre.n + " = +" + rows.centre.points + ", 横丁 " + rows.yokocho.n + " (" + rows.yokocho.big + " x 300) = " + rows.yokocho.points + ", 福銭 " + rows.coin.n + " = " + rows.coin.points + "; " +
      (sum === score && !R.odd ? "score check ok (rows = their score)." : "SCORE CHECK FAILED: rows give " + sum + (R.odd ? ", unexplained " + R.odd : "") + "."));
    if (rows.road.n + rows.plate.n !== high) log("Note: rows reached " + (rows.road.n + rows.plate.n) + " vs their " + high + " 段.");
    if (why !== "target") hooks.onLock && hooks.onLock(why);
    hooks.onEnd && hooks.onEnd(lastRun);
  }

  // ---- their clock digits, hidden while the GameBull 10..1 is drawn over them ----
  // Their banner() draws the seconds with txt(Math.ceil(sec), 356, 54, ...) and 秒 under them (checked at build time);
  // only those two calls are skipped while GameBull's number shows. Their disc, its ring, the time bar and score stay.
  var hideDigits = false, digitTxt = function (t, x, y) {
    if ((x === GAME.clockDigits.x && y === GAME.clockDigits.y) || (x === GAME.clockUnit.x && y === GAME.clockUnit.y)) return;
    return clientTxt.apply(this, arguments);
  };
  window.banner = function () {
    if (!hideDigits) return clientBanner.apply(this, arguments);
    window.txt = digitTxt;                  // their banner() calls txt by name: only during this call
    try { return clientBanner.apply(this, arguments); } finally { window.txt = clientTxt; }
  };

  // ---- sound ----
  // GameBull mute = their own sound spot on their canvas (their `sound`: their music and effects together; their spot also
  // suspends / resumes their AudioContext and their bgm()). Their default is sound ON: kept. Their page does not save the
  // choice; GameBull remembers it (YokochoDash_Muted) so the lobby's button and theirs agree after a reload. Nothing here
  // sets their music's volume: their own .14 / .17 / .10 levels stand.
  // Their sounds play only in a GameBull run: not under the lobby, the pick panel / 5..1 GO, the board or the end panel.
  // Their music restarts at every run start (their own begin(): music.volume = .17, music.currentTime = 0, bgm()).
  var MUTE_KEY = GAME.prefs + "_Muted", saved = null;
  try { saved = localStorage.getItem(MUTE_KEY); } catch (e) { /* private mode */ }
  if (saved === "1") sound = false;         // their `sound` (let): the player's earlier mute, remembered by GameBull
  log("Sound " + (sound ? "ON" : "OFF") + (saved === null ? " (their default: sound on)." : " (the player's choice)."));
  var lastSound = sound;
  function soundWatch() {                   // their spot flips `sound` in their pointerup: remember the player's choice
    if (sound === lastSound) return;
    lastSound = sound;
    try { localStorage.setItem(MUTE_KEY, sound ? "0" : "1"); } catch (e) { /* private mode */ }
    log("Their sound spot: " + (sound ? "sound on" : "muted") + " (remembered).");
    hooks.onSound && hooks.onSound();
  }
  function gateOpen() { return !!R && R.live && !R.silent; }
  window.play = function () { if (!gateOpen()) return; return clientPlay.apply(this, arguments); };
  window.bgm = function () {
    if (!gateOpen()) { music.pause(); return; }
    return clientBgm.apply(this, arguments);
  };
  // iPhone / Safari: their AudioContext is made in their unlock(), from their canvas pointerdown / keydown; a GameBull
  // run starts after a server call (the lobby's Join) or at the challenge's GO, outside any tap (traps W1, W2). So every
  // tap (the lobby's Join, the pick panel, the challenge's Start, their own moves) also calls their own unlock() inside
  // the gesture when sound is on (their context made / resumed, their effects decoded), and the first tap of a run whose
  // music was refused starts it (their own bgm()). Audio session "playback" (iOS 16.4+): the silent switch does not mute.
  try { if (navigator.audioSession) { navigator.audioSession.type = "playback"; log("Audio session set to playback."); } } catch (e) { /* n/a */ }
  var unlocked = false;
  function unlockTap() {
    try {
      if (!sound) return;
      clientUnlock();                        // their own: new AudioContext + their four effects decoded, then resume()
      var ac = audio;                        // their `audio` (AudioContext)
      if (ac && !unlocked) {
        var ok = function () { if (!unlocked && ac.state === "running") { unlocked = true; log("Game sound unlocked by a tap (their Web Audio running)."); } };
        if (ac.state === "running") ok(); else ac.resume().then(ok).catch(function () {});
      }
      if (gateOpen() && mode === "play" && music.paused) {
        window.bgm();
        log("Their music started on this tap (it was refused outside a tap).");
      }
    } catch (e) { /* no Web Audio */ }
  }
  ["touchend", "pointerup", "click", "keydown"].forEach(function (t) { document.addEventListener(t, unlockTap, { capture: true, passive: true }); });

  // ---- their canvas geometry: their 450 x 800 units (c.scale(2, 2) on 900 x 1600), fitted by their CSS ----
  function unitRect(a) {
    var cr = el.getBoundingClientRect(); if (!cr.width) return null;
    var k = cr.width / GAME.units.w, ky = cr.height / GAME.units.h;
    return { left: cr.left + a.x0 * k, top: cr.top + a.y0 * ky, right: cr.left + a.x1 * k, bottom: cr.top + a.y1 * ky, width: (a.x1 - a.x0) * k, height: (a.y1 - a.y0) * ky, k: k };
  }

  window.YDClient = {
    hooks: hooks,
    game: GAME,
    // Resolves when their game has loaded (their logo decoded, their characters copied for the pick panel).
    whenReady: function () { return new Promise(function (res) { if (ready) res(); else readyWaiters.push(res); }); },
    isReady: function () { return ready; },
    // Under the lobby: no run, their sounds stopped and blocked, their canvas not drawn (their mode back to their title
    // state, so their own handlers would not move anything; their title screen itself is never drawn).
    park: function () {
      if (R && R.live && !R.ended) R.silent = true;
      R = null; hideDigits = false;
      mode = "home";                          // their `mode`: no run (their tick() does nothing in it)
      music.pause();
    },
    // Their board for a run, frozen: their own begin() (score 0, 3 lives, their course from their seed 729, their player
    // at their start row), silent, with their clock standing at the run's seconds until go(). opt.seconds = the run length
    // (their 60 s, a challenge limit or ?devSeconds, capped at their 60); opt.target = challenge target (0 = none).
    prepare: function (opt) {
      opt = opt || {};
      var want = opt.seconds > 0 ? opt.seconds : RUN, secs = Math.min(RUN, want);
      if (want > RUN) log("A " + want + " s run was asked for; their clock is capped at " + RUN + " s in their own tick(): the run is their " + RUN + " s.");
      R = { seconds: secs, target: opt.target || 0, frozen: true, live: false, locked: false, ended: false, silent: false, why: null,
        startedAt: -1, events: 0, odd: 0,
        rows: { road: { n: 0, points: 0 }, plate: { n: 0, points: 0, tiers: [0, 0, 0] }, centre: { n: 0, points: 0 }, yokocho: { n: 0, points: 0, big: 0 }, coin: { n: 0, points: 0 } } };
      lastRun = null; hideDigits = false;
      theirBegin();                           // their reset, silent here (their jump sound and music wait for go())
      sec = secs;                             // their clock shows the run's seconds from this frame
      log("Their board is set (their begin(): course seed " + seed + ", " + (3 - hits) + " lives, their player " + GAME.names[who ? 1 : 0] + "): " + secs + " s run" +
        (R.target ? ", challenge target " + R.target : "") + "; frozen until go().");
    },
    // Their round starts: their own begin() again (the same reset: their seed 729, their clock read now, their jump sound,
    // their music from the top at their .17), then their start reading moved back by the part of their 60 s the run does
    // not use.
    go: function () {
      if (!R || R.live) return;
      R.frozen = false; R.live = true;
      theirBegin();
      var shift = (RUN - R.seconds) * 1000;
      // Their `start` (let): their clock, dishes, trays, bar, warning and input deadline all read it. Their begin() read
      // performance.now(); their tick() compares it with the frame time it is given, which in the same frame can be a few
      // ms earlier (go() runs in a tap or in the GO frame): taken from that frame time, so their clock never shows one
      // second more than the run has.
      start = Math.min(start, frameMs || start) - shift;
      R.startedAt = performance.now();
      // Their course, the same in every run: their lane() makes rows in order from their seed, so making the first 40 now
      // is what their drawing would make anyway; its fingerprint is logged (the same number on every run and device).
      lane(39);
      var fp = 5381, cs = JSON.stringify(lanes.slice(0, 40));
      for (var i = 0; i < cs.length; i++) fp = (fp * 33 + cs.charCodeAt(i)) >>> 0;
      R.course = fp.toString(16);
      log("Their begin(): " + R.seconds + " s on their clock" + (shift ? " (" + shift / 1000 + " s of their 60 s used up front: their start moved back)" : "") +
        "; their course fingerprint " + R.course + " (rows 0-39); player " + GAME.names[who ? 1 : 0] + "; sound " + (sound ? "on" : "off") +
        (sound && music.paused ? " (their music waits for a tap)" : "") + ", their music volume " + music.volume + ".");
    },
    start: function (opt) { window.YDClient.prepare(opt); window.YDClient.go(); },
    // Under the results board: their sounds stopped and blocked until the next run (their end jingle already started).
    silence: function () {
      if (R) R.silent = true;
      music.pause();
      log("Game audio stopped under the results board (their music stopped, their sounds blocked).");
    },
    totalScore: function () { return R && !R.ended ? score : lastRun ? lastRun.total : 0; },   // their banner's score
    livesLeft: function () { return 3 - hits; },
    remaining: function () { return R && R.live && !R.ended ? sec : 0; },                // their banner's seconds (their sec)
    isLive: function () { return !!R && R.live && !R.ended; },
    canMove: function () { return takesMoves() && mode === "play"; },
    // Their character (their `who`: 0 紺のソウタ, 1 赤のハナ): pictures drawn by their own actor() (portraits()) and their
    // names for the pick panel, and the choice, set before their round starts (it only changes how their player looks:
    // their back() draws staff(who, ...), and their result screen's pictures).
    characters: function () { var f = portraits(); return [{ who: 0, name: GAME.names[0], src: f[0] }, { who: 1, name: GAME.names[1], src: f[1] }]; },
    who: function () { return who; },
    setWho: function (w) { who = w ? 1 : 0; },  // their `who` (let), as their home screen's tap sets it
    // Their clock (the disc in their banner, centre 356, 59, r 32 units), in page pixels, and a switch that hides their
    // digits and 秒 while the GameBull 10..1 is drawn over them.
    clock: function () {
      var d = GAME.clockDisc, r = unitRect({ x0: d.x - d.r, y0: d.y - d.r, x1: d.x + d.r, y1: d.y + d.r });
      return r ? { left: r.left, top: r.top, width: r.width, height: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2, fontPx: d.font * r.k } : null;
    },
    hideClock: function (hide) { hideDigits = !!hide; },
    // Spots measured on their canvas (units -> page pixels): their whole canvas (game), their banner (header), their sound
    // button (mute), the plain part of their banner under it (underMute: their dark bar and its scallops only), and their
    // plain navy strip at the bottom of the course (strip: nothing of theirs is drawn on it).
    spots: function () {
      var cr = el.getBoundingClientRect(); if (!cr.width) return null;
      var box = function (a) { var r = unitRect(a); return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null; };
      return { game: { left: cr.left, top: cr.top, right: cr.right, bottom: cr.bottom, width: cr.width, height: cr.height },
        header: box(GAME.banner), mute: box(GAME.soundButton), underMute: box(GAME.underSound), strip: box(GAME.strip) };
    },
    muted: function () { return !sound; },
    // The GameBull mute (lobby): their own switch, as their sound spot sets it (their sound, their bgm(), their
    // AudioContext suspended / resumed), remembered.
    setMuted: function (v) {
      v = !!v;
      if (sound === !v) return;
      sound = !v; lastSound = sound;
      try { localStorage.setItem(MUTE_KEY, v ? "1" : "0"); } catch (e) { /* private mode */ }
      window.bgm();
      if (audio) { if (sound) audio.resume(); else audio.suspend(); }
    },
    // Localhost autoplay only (gamebull/ui/DevAuto.tsx, every frame): moves through their own move() (what their tap and
    // swipe handlers call), like a careful player reading their course: where their dishes and trays will be when a jump
    // lands is read from their own each() / boat() with their clock looked ahead (their sec, put back at once; nothing
    // else of theirs is touched). Forward when the landing is clear (a belt row with no dish near, a tray under the
    // landing, waiting on a safe row for a tray centre: their x2), sideways to dodge or to their 福銭. reckless
    // (?devAuto=2) adds a blind tap every 6th move, so misses happen too. Their code decides every landing and score.
    autoStep: function (reckless) {
      if (!window.YDClient.canMove() || jump > now || hurt > now) return;
      var t = performance.now(); if (t < autoNext) return;
      autoNext = t + 60;
      var ahead = function (dt, f) { var s = sec; sec = s - dt; try { return f(); } finally { sec = s; } };   // their sec, looked ahead
      var LAND = 0.2;
      var trayUnder = function (r, cx, dt) { return ahead(dt, function () { var best = 1e9; boat(r, function (bx) { best = Math.min(best, Math.abs(cx - bx)); }); return best; }); };
      var dishNear = function (r, cx, dt) { return ahead(dt, function () { var d = 1e9; each(r, function (sx) { d = Math.min(d, Math.abs(cx - sx)); }); return d; }); };
      var clear = function (r, cx) {      // safe to stand at cx on row r from landing until a moment after
        if (lane(r).type === "safe") return true;
        if (river(r)) return trayUnder(r, cx, LAND) < 50;
        return dishNear(r, cx, LAND) > 62 && dishNear(r, cx, LAND + 0.25) > 62 && dishNear(r, cx, LAND + 0.45) > 55;
      };
      autoMoves++;
      if (reckless && autoMoves % 6 === 0) { autoNext = t + 250; clientMove(0, 1); return; }
      var next = row + 1, nx = river(next) ? X(col) : X(Math.max(0, Math.min(6, Math.round(col))));
      // On a safe row before a river: wait for a tray centre (their x2), but not for ever.
      if (river(next) && lane(row).type === "safe") {
        var d = trayUnder(next, nx, LAND);
        if (d <= 12 || (d < 45 && t - autoWait > 1800)) { autoWait = 0; clientMove(0, 1); return; }
        if (!autoWait) autoWait = t;
        return;
      }
      autoWait = 0;
      // Their 福銭 on this row: step towards it when that step is clear.
      var b = lane(row).bonus;
      if (b >= 0 && !got.has(row) && !river(row) && b !== col) { var s = b > col ? 1 : -1; if (clear(row, X(col + s))) { clientMove(s, 0); return; } }
      if (clear(next, nx)) { clientMove(0, 1); return; }
      // Standing here about to be hit (belt) or carried off (river): dodge sideways or back.
      var stay = river(row) ? trayUnder(row, X(col), 0.35) < 60 && col > 0.2 && col < 5.8 : lane(row).type === "safe" || dishNear(row, X(col), 0.35) > 60;
      if (stay) return;
      for (var o of [[-1, 0], [1, 0], [0, -1]]) {
        var r2 = row + o[1], c2 = col + o[0];
        if (r2 < checkpoint || c2 < 0 || c2 > 6) continue;
        if (clear(r2, X(river(r2) ? c2 : Math.round(c2)))) { clientMove(o[0], o[1]); return; }
      }
    },
  };
  var autoNext = 0, autoMoves = 0, autoWait = 0;
  window.dispatchEvent(new Event("ydclient-ready"));
})();
