// Speed Anatomy — SHOULDER data (RIGHT shoulder, 13 labelled structures)
// Meshes: BodyParts3D (DBCLS, Japan), CC BY-SA — clavicle (FJ3362), scapula
// (FJ3384), humerus (FJ3368) partof; deltoid 3 parts (FJ1467/1468/1513),
// supraspinatus (FJ1506), infraspinatus (FJ1500), teres minor (FJ1508),
// subscapularis (FJ1504), teres major (FJ1507) IS-A.
// NOTE (sach): acromion / coracoid / glenoid scapula ke HISSE hain aur
// humeral head humerus ka HISSA hai — in ke alag BP3D meshes NAHI hain.
// Is liye har landmark ki jagah peela MARKER sphere dikhata hai (nerves
// wala hi tareeqa) — marker diagram nishan hai, model NAHI.
window.SHOULDER_BONES = [
  { id: 'clavicle',       name: 'Clavicle',       hint: 'the collarbone · shoulder to breastbone',  fact: 'Hansli (collarbone) — kandhay ko seene se jodne wali lambi patli haddi, gale ke neeche upar se mehsoos bhi hoti hai.' },
  { id: 'scapula',        name: 'Scapula',        hint: 'the shoulder blade · the flat triangle on your back',  fact: 'Kandhay ki chaptay (flat) haddi — peeth ke upar triangle jaisi. Is ke 3 mashhoor nishan (acromion, coracoid, glenoid) neeche alag se hain.' },
  { id: 'humerus',        name: 'Humerus',        hint: 'the upper-arm bone · shoulder to elbow',  fact: 'Baazu (upper arm) ki haddi — kandhay se kohni tak, poore baazu ki sab se lambi aur mazboot haddi.' },
  { id: 'deltoid',        name: 'Deltoid',        hint: 'the shoulder cap muscle · lifts the arm sideways',  fact: 'Kandhay ko gol topi ki tarah dhakne wala patha — baazu ko side se upar uthata hai. Is ke teen hisse hain (aagay, upar, peeche).' },
  { id: 'supraspinatus',  name: 'Supraspinatus',  hint: 'rotator cuff 1 · starts the arm lift',  fact: 'Rotator cuff ke 4 muscles mein se pehla — baazu ko upar uthana isi se shuru hota hai. Ye scapula ke upar wale gaddhe mein baitha hai.' },
  { id: 'infraspinatus',  name: 'Infraspinatus',  hint: 'rotator cuff 2 · turns the arm outward',  fact: 'Kandhay ke peeche wala cuff muscle — baazu ko bahar ki taraf ghumata hai. Scapula ke peeche wali satah par baitha hai.' },
  { id: 'teres-minor',    name: 'Teres Minor',    hint: 'rotator cuff 3 · the small round one',  fact: 'Cuff ka chhota gol muscle — infraspinatus ke neeche, baazu ko bahar ghumane mein madad karta hai.' },
  { id: 'subscapularis',  name: 'Subscapularis',  hint: 'rotator cuff 4 · turns the arm inward',  fact: 'Cuff ka akela aagay wala muscle — scapula ke saamne (seenay ki taraf) baitha hai, baazu ko andar ki taraf ghumata hai.' },
  { id: 'teres-major',    name: 'Teres Major',    hint: 'the big round one · pulls the arm down and back',  fact: 'Kandhay ke peeche bara gol muscle — baazu ko neeche aur peeche khainchta hai. Lat (latissimus) ka chhota bhai samjho.' },
  { id: 'acromion',       name: 'Acromion',       hint: 'the roof of the shoulder · top of the scapula',  fact: 'Scapula ka upar wala chhajja (roof) — kandhay ki sab se unchi nok. Isi ke neeche humerus ka sar ghoomta hai. MARKER hai: ye scapula ka hissa hai, alag haddi nahi — peela nishan is ki jagah dikhata hai.' },
  { id: 'coracoid',       name: 'Coracoid',       hint: 'the beak of the scapula · hooks forward',  fact: 'Scapula ki chonch (beak) jaisi nok — aagay ki taraf nikli hui. Biceps aur chhote muscles isi se judte hain. MARKER hai: ye scapula ka hissa hai, alag haddi nahi.' },
  { id: 'glenoid',        name: 'Glenoid',        hint: 'the socket · where the arm bone sits',  fact: 'Scapula ka halka sa gaddha (shallow socket) — humerus ka gol sar isi mein baith kar ghoomta hai. Kandha isi liye itna zyada ghoom sakta hai. MARKER hai: ye scapula ka hissa hai, alag haddi nahi.' },
  { id: 'humeral-head',   name: 'Humeral Head',   hint: 'the ball of the arm bone · sits in the socket',  fact: 'Humerus ka gol sar (ball) — glenoid socket mein baithta hai. Ball-and-socket joint ki wajah se kandha har taraf ghoomta hai. MARKER hai: ye humerus ka hissa hai, alag haddi nahi.' }
];

// Speed Anatomy — SHOULDER game engine (13 structures)
// Nerves engine (nerves.js) ka mirror: wahi Leitner rounds — Box 1 -> Round 1
// (name shown), Box 2 -> Round 2 (first letter), Box 3 -> Round 3 (memory).
// Apni alag progress: localStorage key 'speedAnatomyShoulderV1' — skull wali
// key ('speedAnatomySkullV1') aur baqi parts wali keys ko NAHI lagta.
// 3D hook events bhi alag hain: 'sash:bone' / 'sash:correct' (shoulder3d.js sunta hai).
// Naam spaces ke saath hain ('Humeral Head') — typing sirf letters par
// hoti hai, spaces fixed gap ki tarah render hote hain.
// Har landmark (acromion, coracoid, glenoid, humeral head) aik hi taraf hai — marker aik hi hota hai.
(function () {
  'use strict';
  var LS_KEY = 'speedAnatomyShoulderV1';
  var LS_SOUND = 'speedAnatomySound'; // skull ke saath shared sound pref
  var MAX_MISTAKES = 3;
  var B = (typeof window.SHOULDER_BONES !== 'undefined') ? window.SHOULDER_BONES : [];
  if (!B.length) return;

  var $ = function (id) { return document.getElementById(id); };
  var stageEl = $('shStage3d'), inputEl = $('shAnswer'), wordEl = $('shWord'),
      surfaceEl = $('shTypeSurface'), roundEl = $('shRoundBadge'), instrEl = $('shInstr'),
      fbEl = $('shFeedback'), factEl = $('shFact'), xpEl = $('shXpNum'),
      streakEl = $('shStreakNum'), progFill = $('shProgFill'),
      gridEl = $('shBoneGrid'), accEl = $('shAccNum'),
      railProgEl = $('shRailProg'), showBtn = $('shShowBtn'), nextBtn = $('shNextBtn'),
      playBtn = $('shPlayBtn'), botdBtn = $('shBotdBtn'), levelCard = $('levelShoulder'),
      sparkLayer = $('shSparkLayer'), hintEl = $('shHintLine'),
      cardPctEl = $('shProgLbl');
  if (!inputEl || !wordEl) return;

  // ================= sounds (WebAudio — app.js jaisi, koi file nahi) =================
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
    try { soundOn = localStorage.getItem(LS_SOUND) !== 'off'; } catch (e) {}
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
  function keySound() { tone(2100, 1500, 0.025, 'square', 0.018); }
  function popSound() { tone(620, 940, 0.09, 'triangle', 0.07); tone(930, 1320, 0.1, 'triangle', 0.05, 0.07); }
  function buzzSound() { tone(170, 120, 0.13, 'sawtooth', 0.04); }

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
    B.forEach(function (b) { boxes[b.id] = 1; });
    return { boxes: boxes, xp: 0, streak: 0, lastDay: '', botdPlayedDay: '' };
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(LS_KEY));
      if (s && s.boxes) {
        var f = freshState();
        B.forEach(function (b) {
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
    return B[doy % B.length];
  }
  function lettersOf(name) { return name.replace(/[^A-Za-z]/g, '').toUpperCase(); }

  // ================= game vars =================
  var current = null, round = 1, mistakes = 0, locked = false,
      lastId = null, revealed = false, pendingTimer = null;
  var goodKeys = 0, badKeys = 0, prevLen = 0;

  function pickNext() {
    var today = todayStr();
    if (state.botdPlayedDay !== today) {
      state.botdPlayedDay = today; save();
      return boneOfTheDay();
    }
    var minBox = 4;
    B.forEach(function (b) { if (state.boxes[b.id] < minBox) minBox = state.boxes[b.id]; });
    var pool = B.filter(function (b) { return state.boxes[b.id] === minBox; });
    var notLast = pool.filter(function (b) { return b.id !== lastId; });
    if (notLast.length) pool = notLast;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // 3D hook (hand3d.js sunta hai)
  window.SASH_getCurrentBone = function () { return current ? current.id : null; };

  // ---------- word render: letters type hote hain, spaces fixed gap ----------
  function renderWord() {
    if (!current) return;
    var name = current.name;
    var typed = revealed ? 999 : inputEl.value.length; // letters only count
    wordEl.innerHTML = '';
    var caret = null;
    if (!revealed) {
      caret = document.createElement('span');
      caret.className = 'caret';
    }
    var caretPlaced = false, li = 0;
    for (var i = 0; i < name.length; i++) {
      var ch = name[i];
      if (ch === ' ') {
        var gap = document.createElement('span');
        gap.className = 'wl gap';
        gap.textContent = ' ';
        wordEl.appendChild(gap);
        continue;
      }
      if (caret && li === typed) { wordEl.appendChild(caret); caretPlaced = true; }
      if (round === 3 && li >= typed && !revealed) { li++; continue; } // R3: no ghost letters
      var span = document.createElement('span');
      span.className = 'wl';
      if (li < typed) {
        span.textContent = ch;
        span.classList.add('done');
      } else if (round === 2 && li === 0) {
        span.textContent = ch;
        span.classList.add('given');
      } else if (round === 2) {
        span.textContent = '_';
        span.classList.add('dash');
      } else if (round === 1) {
        span.textContent = ch;
        span.classList.add('todo');
      } else {
        li++; continue; // round 3 untyped — sirf caret
      }
      wordEl.appendChild(span);
      li++;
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
    try { window.dispatchEvent(new CustomEvent('sash:bone', { detail: { id: current.id } })); } catch (e) {}
    if (stageEl) stageEl.classList.toggle('tilt', round === 3);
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
  }

  function goNext(delay) {
    if (pendingTimer) clearTimeout(pendingTimer);
    pendingTimer = setTimeout(function () { pendingTimer = null; startEncounter(); }, delay);
  }

  function succeed() {
    locked = true;
    var gained = round * 10;
    state.xp += gained;
    state.streak += 1;
    if (round < 3) state.boxes[current.id] = round + 1;
    save();
    fbEl.textContent = 'Right. The ' + current.name + '.  +' + gained + ' XP';
    fbEl.className = 'feedback good';
    factEl.textContent = '💡 ' + current.fact;
    factEl.className = 'fact show';
    nextBtn.hidden = false;
    popSound(); sparkBurst();
    try { window.dispatchEvent(new CustomEvent('sash:correct', { detail: { id: current.id } })); } catch (e) {}
    renderStats();
    goNext(2300);
  }

  function endReveal(kind) {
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
    factEl.textContent = '💡 ' + current.fact + ' Ye hissa dobara Round 1 mein aayega.';
    factEl.className = 'fact show';
    nextBtn.hidden = false;
    renderWord();
    renderStats();
    goNext(2800);
  }

  inputEl.addEventListener('input', function () {
    if (locked || !current) return;
    var target = lettersOf(current.name);
    var val = inputEl.value.toUpperCase().replace(/[^A-Z]/g, '');
    if (inputEl.value !== val) inputEl.value = val;
    if (val === target) { renderWord(); succeed(); return; }
    if (target.indexOf(val) !== 0) {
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
  inputEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });

  if (showBtn) showBtn.addEventListener('click', function () {
    if (locked || !current) return;
    endReveal('show');
  });
  if (nextBtn) nextBtn.addEventListener('click', function () { startEncounter(); });

  function scrollToGame() {
    var g = $('shoulderGame');
    if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { inputEl.focus({ preventScroll: true }); }, 350);
    if (window.SASH3D) window.SASH3D.show();
  }
  if (playBtn) playBtn.addEventListener('click', scrollToGame);
  if (botdBtn) botdBtn.addEventListener('click', scrollToGame);
  if (levelCard) levelCard.addEventListener('click', scrollToGame);
  var startCard = $('shoulderStartCard');
  if (startCard) startCard.addEventListener('click', scrollToGame);
  if (stageEl) stageEl.addEventListener('pointerdown', function () {
    if (window.SASH3D) window.SASH3D.show();
  });

  // ---------- stats / grid ----------
  function renderStats() {
    if (xpEl) xpEl.textContent = state.xp;
    if (streakEl) streakEl.textContent = state.streak;
    var pts = 0, mastered = 0;
    B.forEach(function (b) {
      pts += state.boxes[b.id] - 1;
      if (state.boxes[b.id] === 3) mastered++;
    });
    var pct = Math.round((pts / (B.length * 2)) * 100);
    if (progFill) progFill.style.width = pct + '%';
    if (cardPctEl) cardPctEl.textContent = pct + '%';
    if (railProgEl) railProgEl.textContent = mastered + '/' + B.length;
    var totalKeys = goodKeys + badKeys;
    if (accEl) accEl.textContent = totalKeys === 0 ? '100%' : Math.round((goodKeys / totalKeys) * 100) + '%';
    if (gridEl) {
      gridEl.innerHTML = '';
      B.forEach(function (b) {
        var box = state.boxes[b.id];
        var dots = '';
        for (var i = 1; i <= 3; i++) dots += (i <= box ? '●' : '<span class="off">●</span>');
        var chip = document.createElement('span');
        chip.className = 'chip' + (box === 3 ? ' mastered' : '');
        chip.innerHTML = b.name + ' <span class="dots">' + dots + '</span>';
        gridEl.appendChild(chip);
      });
    }
  }

  // ---------- init ----------
  var botd = boneOfTheDay();
  var botdNameEl = $('shBotdName');
  if (botdNameEl) botdNameEl.textContent = botd.name;
  if (state.lastDay !== todayStr()) { state.lastDay = todayStr(); save(); }

  var resetBtn = $('shResetBtn');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (confirm('Kandhay wali progress delete kar dein? (XP, streak, boxes sab reset)')) {
      state = freshState(); save(); startEncounter();
    }
  });

  renderStats();
  startEncounter();
})();
