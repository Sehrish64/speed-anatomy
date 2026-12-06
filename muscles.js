// Speed Anatomy — HEAD MUSCLES data (14 quiz items, 35 BodyParts3D files)
// SELF-CONTAINED: ye array muscles.js ke andar hi hai — data.js ko haath
// nahi lagaya. Har muscle left+right pair = aik item (skull ke paired
// bones ki tarah). Trapezius ke 3 hisse (descending/transverse/ascending)
// aur Digastric ke bellies aik hi item mein jute hain (sternum ki tarah).
// Model source: BodyParts3D 4.0 IS-A archive (DBCLS, Japan), CC BY-SA —
// FJ ids har item ke saath build-notes-muscles.md mein darj hain.
const MUSCLES = [
  { id: 'sternocleidomastoid', name: 'Sternocleidomastoid', hint: 'the big strap of the neck · turns the head to the opposite side', fact: 'Gardan ki sab se numayan patti (strap) — aik taraf wali kasay to sar dusri taraf ghumta hai; dono kasain to sar aagay jhukta hai. Naam hi is ke 3 jod batata hai: sternum, clavicle aur mastoid.' },
  { id: 'trapezius', name: 'Trapezius', hint: 'the big diamond of neck and back · shrugs the shoulders', fact: 'Gardan se peeth tak phaila bara diamond-shaped muscle — kandhay uchkana (shrug) aur sar peeche le jana isi ka kaam hai. Is ke 3 hisse hain: descending, transverse aur ascending — teeno is aik item mein hain.' },
  { id: 'platysma', name: 'Platysma', hint: 'the thin sheet under the neck skin · tenses the neck', fact: 'Gardan ki jild ke bilkul neeche phaili patli si sheet — dar, ghusse ya zor lagane par gardan ki jild khinch jati hai, yehi muscle kaam karta hai.' },
  { id: 'scalenus-anterior', name: 'Scalenus Anterior', hint: 'deep in the neck · lifts the first rib when you breathe in', fact: 'Gardan ke gehray hisse mein chhupa muscle — saans lete waqt pehli pasli ko upar uthata hai aur gardan ko side par jhukata hai.' },
  { id: 'scalenus-medius', name: 'Scalenus Medius', hint: 'the middle scalene · the biggest of the three scalenes', fact: 'Teeno scalene muscles mein sab se bara — anterior aur posterior ke darmiyan hota hai, gardan ko side jhukane mein madad deta hai.' },
  { id: 'scalenus-posterior', name: 'Scalenus Posterior', hint: 'the back scalene · lifts the second rib', fact: 'Sab se peeche wala scalene — dusri pasli ko uthata hai aur saans bharne mein madad deta hai.' },
  { id: 'splenius-capitis', name: 'Splenius Capitis', hint: 'the bandage muscle of the head · straightens and rotates the head', fact: 'Naam Greek lafz "splenion" (patti / bandage) se aaya hai — ye sar ko peeche seedha karta hai aur apni taraf ghumata hai.' },
  { id: 'semispinalis-capitis', name: 'Semispinalis Capitis', hint: 'deep back-of-neck muscle · holds the head up', fact: 'Gardan ke peeche gehray mein hota hai — sar ko seedha khada rakhna isi ki zimmedari hai; zyada der jhuk kar phone dekhne se yehi thakta hai.' },
  { id: 'levator-scapulae', name: 'Levator Scapulae', hint: 'lifts the shoulder blade · kandha uchkane wala', fact: 'Naam hi kaam hai: levator = uthane wala, scapulae = kandhay ki haddi. Gardan se kandhay ki haddi tak jata hai.' },
  { id: 'digastric', name: 'Digastric', hint: 'the two-bellied muscle under the jaw · helps open the jaw', fact: 'Di = do, gastric = pait (belly) — is ke do pait (bellies) hain! Jabday ke neeche hota hai; jabda kholne aur nigalte waqt hyoid haddi uthane mein madad deta hai.' },
  { id: 'mylohyoid', name: 'Mylohyoid', hint: 'the floor of the mouth · munh ka farsh banata hai', fact: 'Munh ka farsh (floor) yehi muscle banata hai — zuban is ke upar rehti hai, aur nigalne mein ye farsh upar uthta hai.' },
  { id: 'geniohyoid', name: 'Geniohyoid', hint: 'just above the mylohyoid · pulls the hyoid forward', fact: 'Mylohyoid ke bilkul upar chhupa chhota sa muscle — nigalte waqt hyoid haddi ko aagay kheenchta hai taake khana saans ki naali mein na jaye.' },
  { id: 'sternohyoid', name: 'Sternohyoid', hint: 'the front neck strap · pulls the hyoid down after swallowing', fact: 'Seene ki haddi (sternum) se hyoid tak jane wali seedhi patti — nigalne ke baad hyoid ko wapas neeche lata hai.' },
  { id: 'omohyoid', name: 'Omohyoid', hint: 'the diagonal strap across the neck · shoulder to hyoid', fact: 'Omo = kandha (Greek lafz) — kandhay se hyoid tak terchha (diagonal) jata hai, aur is ke bhi do pait (bellies) hote hain, darmiyan mein aik tendon ke saath.' }
];

// Speed Anatomy — MUSCLES game engine (sar aur gardan ke 14 muscles)
// Cage engine (cage.js) ka mirror: wahi Leitner rounds — Box 1 -> Round 1
// (name shown), Box 2 -> Round 2 (first letter), Box 3 -> Round 3 (memory).
// Apni alag progress: localStorage key 'speedAnatomyMusclesV1' — skull wali
// key ('speedAnatomySkullV1') aur hand/cage wali keys ko muscles NAHI lagta.
// 3D hook events bhi alag hain: 'sam:bone' / 'sam:correct' (muscles3d.js sunta hai).
// Kuch naam spaces ke saath hain ('Scalenus Anterior') — typing sirf letters par
// hoti hai, spaces fixed gap ki tarah render hote hain.
// Muscles: left+right pair aik hi item (skull ke paired bones ki tarah).
(function () {
  'use strict';
  var LS_KEY = 'speedAnatomyMusclesV1';
  var LS_SOUND = 'speedAnatomySound'; // skull ke saath shared sound pref
  var MAX_MISTAKES = 3;
  var B = (typeof MUSCLES !== 'undefined') ? MUSCLES : [];
  if (!B.length) return;

  var $ = function (id) { return document.getElementById(id); };
  var stageEl = $('mStage3d'), inputEl = $('mAnswer'), wordEl = $('mWord'),
      surfaceEl = $('mTypeSurface'), roundEl = $('mRoundBadge'), instrEl = $('mInstr'),
      fbEl = $('mFeedback'), factEl = $('mFact'), xpEl = $('mXpNum'),
      streakEl = $('mStreakNum'), progFill = $('mProgFill'),
      gridEl = $('mBoneGrid'), accEl = $('mAccNum'),
      railProgEl = $('mRailProg'), showBtn = $('mShowBtn'), nextBtn = $('mNextBtn'),
      playBtn = $('mPlayBtn'), botdBtn = $('mBotdBtn'), levelCard = $('levelMuscles'),
      sparkLayer = $('mSparkLayer'), hintEl = $('mHintLine'),
      cardPctEl = $('mProgLbl');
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

  // 3D hook (muscles3d.js sunta hai)
  window.SAM_getCurrentMuscle = function () { return current ? current.id : null; };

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
    try { window.dispatchEvent(new CustomEvent('sam:bone', { detail: { id: current.id } })); } catch (e) {}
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
    try { window.dispatchEvent(new CustomEvent('sam:correct', { detail: { id: current.id } })); } catch (e) {}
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
    factEl.textContent = '💡 ' + current.fact + ' Ye muscle dobara Round 1 mein aayega.';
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
    var g = $('musclesGame');
    if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { inputEl.focus({ preventScroll: true }); }, 350);
    if (window.SAM3D) window.SAM3D.show();
  }
  if (playBtn) playBtn.addEventListener('click', scrollToGame);
  if (botdBtn) botdBtn.addEventListener('click', scrollToGame);
  if (levelCard) levelCard.addEventListener('click', scrollToGame);
  var startCard = $('musclesStartCard');
  if (startCard) startCard.addEventListener('click', scrollToGame);
  if (stageEl) stageEl.addEventListener('pointerdown', function () {
    if (window.SAM3D) window.SAM3D.show();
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
  var botdNameEl = $('mBotdName');
  if (botdNameEl) botdNameEl.textContent = botd.name;
  if (state.lastDay !== todayStr()) { state.lastDay = todayStr(); save(); }

  var resetBtn = $('mResetBtn');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (confirm('Head Muscles wali progress delete kar dein? (XP, streak, boxes sab reset)')) {
      state = freshState(); save(); startEncounter();
    }
  });

  renderStats();
  startEncounter();
})();
