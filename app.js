// Speed Anatomy — game engine + our presentation layer
// Round = Leitner box of the bone: Box 1 -> Round 1 (name shown),
// Box 2 -> Round 2 (first letter hint), Box 3 -> Round 3 (memory + tilt).
// Extras: WebAudio click sounds (no files), letter-slot typing surface,
// a living mascot (eyes follow you, winks when you win), spark bursts.
(function () {
  'use strict';
  var LS_KEY = 'speedAnatomySkullV1';
  var LS_SOUND = 'speedAnatomySound';
  var MAX_MISTAKES = 3;

  var $ = function (id) { return document.getElementById(id); };
  var stageEl = $('stage'), inputEl = $('answer'), wordEl = $('word'),
      surfaceEl = $('typeSurface'), roundEl = $('roundBadge'), instrEl = $('instr'),
      fbEl = $('feedback'), factEl = $('fact'), xpEl = $('xpNum'),
      streakEl = $('streakNum'), progFill = $('progFill'), progLbl = $('progLbl'),
      botdEl = $('botd'), gridEl = $('boneGrid'), accEl = $('accNum'),
      railProgEl = $('railProg'), showBtn = $('showBtn'), nextBtn = $('nextBtn'),
      soundBtn = $('soundBtn'), playBtn = $('playBtn'), levelCard = $('levelSkull'),
      mascotEl = $('mascot'), sparkLayer = $('sparkLayer'), hintEl = $('hintLine');

  // ================= sounds (WebAudio, generated — no files) =================
  var soundOn = true;
  try { soundOn = localStorage.getItem(LS_SOUND) !== 'off'; } catch (e) {}
  var AC = null;
  function ac() {
    if (!AC) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      AC = new Ctx();
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(freqA, freqB, dur, type, vol, delay) {
    if (!soundOn) return;
    try {
      var a = ac(); if (!a) return;
      var t0 = a.currentTime + (delay || 0);
      var o = a.createOscillator(), g = a.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freqA, t0);
      o.frequency.exponentialRampToValueAtTime(Math.max(freqB, 1), t0 + dur);
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(a.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* no sound, no problem */ }
  }
  function clickSound() { tone(950, 320, 0.055, 'square', 0.035); }
  function keySound() { tone(2100, 1500, 0.025, 'square', 0.018); }
  function popSound() { tone(620, 940, 0.09, 'triangle', 0.07); tone(930, 1320, 0.1, 'triangle', 0.05, 0.07); }
  function buzzSound() { tone(170, 120, 0.13, 'sawtooth', 0.04); }
  function applySoundBtn() { if (soundBtn) soundBtn.classList.toggle('off', !soundOn); }
  applySoundBtn();
  if (soundBtn) soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    try { localStorage.setItem(LS_SOUND, soundOn ? 'on' : 'off'); } catch (e) {}
    applySoundBtn();
    if (soundOn) clickSound();
  });
  // click on every tap of buttons, cards, chips and the 3D model
  // (hero show hamesha KHAMOSH hai — wahan koi click sound nahi)
  document.addEventListener('pointerdown', function (e) {
    if (e.target.closest('#heroShow') || e.target.closest('#handHeroShow')) return;
    if (e.target.closest('button, .level-card, .chip, canvas, .type-surface')) clickSound();
  }, { passive: true });

  // ================= mascot (eyes follow, wink, happy jump) =================
  var eyeL = $('eyeL'), eyeR = $('eyeR'), pupils = document.querySelectorAll('#mascotSvg .pupil');
  var followX = 0, followY = 0, rafPending = false;
  function applyFollow() {
    rafPending = false;
    var t = 'translate(' + followX.toFixed(1) + 'px,' + followY.toFixed(1) + 'px)';
    if (eyeL) eyeL.style.transform = t;
    if (eyeR) eyeR.style.transform = t;
    for (var i = 0; i < pupils.length; i++) pupils[i].style.transform = t;
  }
  document.addEventListener('pointermove', function (e) {
    if (!mascotEl) return;
    var r = mascotEl.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var dx = e.clientX - cx, dy = e.clientY - cy;
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    var m = Math.min(d / 26, 1.9);
    followX = (dx / d) * m; followY = (dy / d) * m;
    if (!rafPending) { rafPending = true; requestAnimationFrame(applyFollow); }
  }, { passive: true });
  function wink() {
    if (!eyeR) return;
    var ell = eyeR.querySelector('ellipse');
    if (!ell) return;
    ell.setAttribute('ry', '0.4');
    setTimeout(function () { ell.setAttribute('ry', '3.9'); }, 150);
  }
  // gentle blinking every few seconds, so Haddi feels alive in the header
  // even when nobody is touching anything (same ry trick as the wink)
  var blinking = false;
  function blink() {
    if (blinking || !eyeL || !eyeR) return;
    var el = eyeL.querySelector('ellipse'), er = eyeR.querySelector('ellipse');
    if (!el || !er) return;
    blinking = true;
    el.setAttribute('ry', '0.4'); er.setAttribute('ry', '0.4');
    setTimeout(function () {
      el.setAttribute('ry', '3.9'); er.setAttribute('ry', '3.9');
      blinking = false;
    }, 130);
  }
  (function blinkLoop() {
    setTimeout(function () { blink(); blinkLoop(); }, 2300 + Math.random() * 2600);
  })();
  function mascotHappy() {
    if (mascotEl) {
      mascotEl.classList.remove('happy'); void mascotEl.offsetWidth;
      mascotEl.classList.add('happy');
    }
    wink();
  }
  function sparkBurst() {
    if (!sparkLayer) return;
    var colors = ['#ff3b30', '#f2e3a1', '#2dd4bf'];
    for (var i = 0; i < 14; i++) {
      var s = document.createElement('span');
      s.className = 'spark';
      s.style.background = colors[i % colors.length];
      s.style.left = (42 + Math.random() * 16) + '%';
      s.style.top = '38%';
      var ang = Math.random() * Math.PI * 2, dist = 46 + Math.random() * 70;
      s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--dy', (Math.sin(ang) * dist - 26) + 'px');
      sparkLayer.appendChild(s);
      (function (el) { setTimeout(function () { el.remove(); }, 800); })(s);
    }
  }

  // ================= state =================
  function freshState() {
    var boxes = {};
    BONES.forEach(function (b) { boxes[b.id] = 1; });
    return { boxes: boxes, xp: 0, streak: 0, lastDay: '', botdPlayedDay: '' };
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(LS_KEY));
      if (s && s.boxes) {
        var f = freshState();
        BONES.forEach(function (b) {
          if (s.boxes[b.id] >= 1 && s.boxes[b.id] <= 3) f.boxes[b.id] = s.boxes[b.id];
        });
        f.xp = s.xp | 0; f.streak = s.streak | 0;
        f.lastDay = s.lastDay || ''; f.botdPlayedDay = s.botdPlayedDay || '';
        return f;
      }
    } catch (e) { /* ignore */ }
    return freshState();
  }
  function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {} }
  var state = load();

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function boneOfTheDay() {
    var now = new Date();
    var start = new Date(now.getFullYear(), 0, 0);
    var doy = Math.floor((now - start) / 86400000);
    return BONES[doy % BONES.length];
  }

  // ================= game vars =================
  var current = null;      // bone object
  var round = 1;           // = box of current bone
  var mistakes = 0;
  var locked = false;      // during success/fail pause
  var lastId = null;
  var revealed = false;    // Show-me reveal state
  var pendingTimer = null;
  var goodKeys = 0, badKeys = 0, sessionSolved = 0, prevLen = 0;

  function pickNext() {
    var today = todayStr();
    // Bone of the Day goes first on a new day
    if (state.botdPlayedDay !== today) {
      state.botdPlayedDay = today; save();
      return boneOfTheDay();
    }
    var minBox = 4;
    BONES.forEach(function (b) { if (state.boxes[b.id] < minBox) minBox = state.boxes[b.id]; });
    var pool = BONES.filter(function (b) { return state.boxes[b.id] === minBox; });
    var notLast = pool.filter(function (b) { return b.id !== lastId; });
    if (notLast.length) pool = notLast;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // 3D mode hook (app3d.js listens; harmless in 2D-only use)
  window.SA_getCurrentBone = function () { return current ? current.id : null; };

  // ---------- big-letter word: typed bright, rest grey / dashes / caret ----------
  function renderWord() {
    if (!current) return;
    var name = current.name;
    var typed = revealed ? name.length : inputEl.value.length;
    wordEl.innerHTML = '';
    var caret = null;
    if (!revealed) {
      caret = document.createElement('span');
      caret.className = 'caret';
    }
    var caretPlaced = false;
    for (var i = 0; i < name.length; i++) {
      if (caret && i === typed) { wordEl.appendChild(caret); caretPlaced = true; }
      if (round === 3 && i >= typed && !revealed) continue; // R3: no ghost letters
      var span = document.createElement('span');
      span.className = 'wl';
      if (i < typed) {
        span.textContent = name[i];
        span.classList.add('done');
      } else if (round === 2 && i === 0) {
        span.textContent = name[i];
        span.classList.add('given');
      } else if (round === 2) {
        span.textContent = '_';
        span.classList.add('dash');
      } else if (round === 1) {
        span.textContent = name[i]; // halka grey preview — type over it
        span.classList.add('todo');
      } else {
        continue; // round 3 untyped — sirf caret
      }
      wordEl.appendChild(span);
    }
    if (caret && !caretPlaced) wordEl.appendChild(caret);
  }

  function setRoundLabel() {
    var mode = round === 1 ? 'TYPE IT' : (round === 2 ? 'FIRST LETTER' : 'FROM MEMORY');
    roundEl.textContent = 'ROUND ' + round + ' · ' + mode;
  }

  function startEncounter() {
    if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = null; }
    current = pickNext();
    round = state.boxes[current.id];
    mistakes = 0; locked = false; revealed = false; prevLen = 0;
    lastId = current.id;
    try { window.dispatchEvent(new CustomEvent('sa:bone', { detail: { id: current.id } })); } catch (e) {}

    // highlight (2D)
    var all = document.querySelectorAll('#skullSvg .bone');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('hl');
    var el = $('bone-' + current.id);
    if (el) el.classList.add('hl');
    stageEl.classList.add('playing');
    stageEl.classList.toggle('tilt', round === 3);

    // round label + hint + clue
    setRoundLabel();
    hintEl.textContent = current.hint || '';
    instrEl.textContent = round === 1
      ? 'Is naam ko dekh kar type karo — yaad karne ki practice!'
      : (round === 2 ? 'Pehla letter diya hai — ab naam khud yaad karke type karo!'
                     : 'Koi hint nahi — sirf yaad se type karo!');

    fbEl.textContent = ''; fbEl.className = 'feedback';
    factEl.className = 'fact'; factEl.textContent = '';
    inputEl.value = '';
    surfaceEl.classList.remove('err');
    nextBtn.hidden = true;
    renderWord();
    renderStats();
    setTimeout(function () { inputEl.focus({ preventScroll: true }); }, 60);
  }

  function goNext(delay) {
    if (pendingTimer) clearTimeout(pendingTimer);
    pendingTimer = setTimeout(function () { pendingTimer = null; startEncounter(); }, delay);
  }

  // ================= home demo: khud khelta hua attract mode =================
  // Home par 3D khopri khud ghoomti hai, ek haddi highlight hoti hai aur us ka
  // naam khud-ba-khud type hota hai. Koi bhi tap = demo band, asal game shuru.
  // Demo Leitner state / XP ko haath NAHI lagata.
  var DEMO_SEQ = [
    { id: 'zygomatic', round: 1 }, { id: 'maxilla', round: 2 },
    { id: 'temporal', round: 3 }, { id: 'frontal', round: 1 },
    { id: 'mandible', round: 2 }, { id: 'parietal', round: 3 }
  ];
  var demo = { on: false, step: 0, typed: 0, timer: null };

  function boneById(id) {
    for (var i = 0; i < BONES.length; i++) if (BONES[i].id === id) return BONES[i];
    return BONES[0];
  }
  function demoHighlight(id) {
    try { window.dispatchEvent(new CustomEvent('sa:bone', { detail: { id: id } })); } catch (e) {}
    var all = document.querySelectorAll('#skullSvg .bone');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('hl');
    var el = $('bone-' + id);
    if (el) el.classList.add('hl');
    stageEl.classList.add('playing');
  }
  function demoEncounter() {
    if (!demo.on) return;
    var spec = DEMO_SEQ[demo.step % DEMO_SEQ.length]; demo.step++;
    current = boneById(spec.id); round = spec.round;
    mistakes = 0; revealed = false; demo.typed = 0;
    demoHighlight(current.id);
    stageEl.classList.toggle('tilt', round === 3);
    setRoundLabel();
    hintEl.textContent = current.hint || '';
    instrEl.textContent = '';
    fbEl.textContent = ''; fbEl.className = 'feedback';
    factEl.className = 'fact'; factEl.textContent = '';
    inputEl.value = '';
    renderWord();
    demo.timer = setTimeout(demoType, 700);
  }
  function demoType() {
    if (!demo.on || !current) return;
    if (demo.typed < current.name.length) {
      demo.typed++;
      inputEl.value = current.name.slice(0, demo.typed);
      renderWord();
      demo.timer = setTimeout(demoType, 190 + Math.random() * 150);
    } else {
      demo.timer = setTimeout(demoEncounter, 1600);
    }
  }
  function startDemo() {
    demo.on = true; demo.step = 0;
    window.SA_DEMO_ACTIVE = true; // app3d der se load ho to bhi flag parh lega
    document.body.classList.add('demo-on');
    try { window.dispatchEvent(new CustomEvent('sa:demo', { detail: { active: true } })); } catch (e) {}
    demoEncounter();
  }
  function stopDemo() {
    if (!demo.on) return;
    demo.on = false;
    window.SA_DEMO_ACTIVE = false;
    if (demo.timer) { clearTimeout(demo.timer); demo.timer = null; }
    document.body.classList.remove('demo-on');
    try { window.dispatchEvent(new CustomEvent('sa:demo', { detail: { active: false } })); } catch (e) {}
  }
  function takeOver(scroll) {
    if (!demo.on) return;
    stopDemo();
    inputEl.value = '';
    startEncounter();
    if (scroll) scrollToGame();
  }
  function playTap() {
    if (demo.on) takeOver(true); else scrollToGame();
  }

  function succeed() {
    locked = true;
    var gained = round * 10;
    state.xp += gained;
    state.streak += 1;
    sessionSolved++;
    if (round < 3) state.boxes[current.id] = round + 1;
    save();
    fbEl.textContent = 'Right. The ' + current.name + '.  +' + gained + ' XP';
    fbEl.className = 'feedback good';
    factEl.textContent = '💡 ' + current.fact;
    factEl.className = 'fact show';
    nextBtn.hidden = false;
    popSound(); mascotHappy(); sparkBurst();
    try { window.dispatchEvent(new CustomEvent('sa:correct', { detail: { id: current.id } })); } catch (e) {}
    renderStats();
    goNext(2300);
  }

  function endReveal(kind) {
    // kind: 'fail' | 'show'
    locked = true; revealed = true;
    state.streak = 0;
    state.boxes[current.id] = 1;
    save();
    if (kind === 'fail') {
      fbEl.textContent = '✖ Koi baat nahi! Sahi spelling: ' + current.name.toUpperCase();
      fbEl.className = 'feedback bad';
    } else {
      fbEl.textContent = 'Ye thi: ' + current.name.toUpperCase() + ' — ab ye wali yaad kar lo!';
      fbEl.className = 'feedback note';
    }
    factEl.textContent = '💡 ' + current.fact + ' Ye haddi dobara Round 1 mein aayegi.';
    factEl.className = 'fact show';
    nextBtn.hidden = false;
    renderWord();
    renderStats();
    goNext(2800);
  }

  // letter-by-letter typing check
  inputEl.addEventListener('input', function () {
    if (demo.on) { takeOver(false); return; }
    if (locked || !current) return;
    var target = current.name.toUpperCase();
    var val = inputEl.value.toUpperCase().replace(/[^A-Z]/g, '');
    if (inputEl.value !== val) inputEl.value = val;
    if (val === target) { renderWord(); succeed(); return; }
    if (target.indexOf(val) !== 0) {
      // wrong letter typed
      badKeys++;
      mistakes++;
      buzzSound();
      var keep = val.slice(0, -1);
      while (keep && target.indexOf(keep) !== 0) keep = keep.slice(0, -1);
      inputEl.value = keep;
      surfaceEl.classList.remove('shake', 'err'); void surfaceEl.offsetWidth;
      surfaceEl.classList.add('shake', 'err');
      setTimeout(function () { surfaceEl.classList.remove('err'); }, 380);
      renderWord();
      if (mistakes >= MAX_MISTAKES) { endReveal('fail'); return; }
      fbEl.textContent = '✖ Ghalat letter! (' + mistakes + '/' + MAX_MISTAKES + ')';
      fbEl.className = 'feedback bad';
    } else {
      if (val.length > prevLen) { goodKeys++; keySound(); }
      fbEl.textContent = ''; fbEl.className = 'feedback';
      renderWord();
    }
    prevLen = inputEl.value.length;
    renderStats();
  });
  // block form submit / enter reload
  inputEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });

  if (showBtn) showBtn.addEventListener('click', function () {
    if (demo.on) { takeOver(false); return; }
    if (locked || !current) return;
    endReveal('show');
  });
  if (nextBtn) nextBtn.addEventListener('click', function () { startEncounter(); });

  function scrollToGame() {
    var g = $('gameArea');
    if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { inputEl.focus({ preventScroll: true }); }, 350);
    wink();
  }
  if (playBtn) playBtn.addEventListener('click', playTap);
  if (levelCard) levelCard.addEventListener('click', playTap);
  // demo takeover: stage / typing surface par tap, ya koi bhi Play button
  var stage3dEl = $('stage3d'), heroPlayBtn = $('heroPlayBtn'),
      botdBtn = $('botdBtn'), startCard = $('startCard'),
      mode2dBtn = $('mode2d'), mode3dBtn = $('mode3d');
  if (stage3dEl) stage3dEl.addEventListener('pointerdown', function () { takeOver(false); });
  if (stageEl) stageEl.addEventListener('pointerdown', function () { takeOver(false); });
  if (surfaceEl) surfaceEl.addEventListener('pointerdown', function () { takeOver(false); });
  if (mode2dBtn) mode2dBtn.addEventListener('pointerdown', function () { takeOver(false); });
  if (mode3dBtn) mode3dBtn.addEventListener('pointerdown', function () { takeOver(false); });
  if (heroPlayBtn) heroPlayBtn.addEventListener('click', playTap);
  if (botdBtn) botdBtn.addEventListener('click', playTap);
  if (startCard) startCard.addEventListener('click', playTap);

  // ---------- stats / grid ----------
  function renderStats() {
    xpEl.textContent = state.xp;
    streakEl.textContent = state.streak;
    var pts = 0, mastered = 0;
    BONES.forEach(function (b) {
      pts += state.boxes[b.id] - 1;
      if (state.boxes[b.id] === 3) mastered++;
    });
    var pct = Math.round((pts / (BONES.length * 2)) * 100);
    progFill.style.width = pct + '%';
    progLbl.textContent = pct + '%';
    railProgEl.textContent = mastered + '/' + BONES.length;
    var totalKeys = goodKeys + badKeys;
    accEl.textContent = totalKeys === 0 ? '100%' : Math.round((goodKeys / totalKeys) * 100) + '%';
    gridEl.innerHTML = '';
    BONES.forEach(function (b) {
      var box = state.boxes[b.id];
      var dots = '';
      for (var i = 1; i <= 3; i++) dots += (i <= box ? '●' : '<span class="off">●</span>');
      var chip = document.createElement('span');
      chip.className = 'chip' + (box === 3 ? ' mastered' : '');
      chip.innerHTML = b.name + ' <span class="dots">' + dots + '</span>';
      gridEl.appendChild(chip);
    });
  }

  // ---------- init ----------
  var botd = boneOfTheDay();
  botdEl.innerHTML = '🌟 Bone of the Day: <b>' + botd.name + '</b>';
  var botdNameEl = $('botdName');
  if (botdNameEl) botdNameEl.textContent = botd.name;
  if (state.lastDay !== todayStr()) { state.lastDay = todayStr(); save(); }

  $('resetBtn').addEventListener('click', function () {
    if (confirm('Saari progress delete kar dein? (XP, streak, boxes sab reset)')) {
      state = freshState(); save(); startEncounter();
    }
  });

  renderStats();
  startDemo();
})();
