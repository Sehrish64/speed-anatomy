// Speed Anatomy — Arteries data (14 quiz items, 54 BodyParts3D files)
// Self-contained: data isi file mein hai (data.js ko haath nahi lagaya).
// Paired arteries (left+right) aik hi item hain — skull/cage ke paired
// pattern ki tarah. Aorta: 4 segments (ascending + arch + descending +
// abdominal) aik item — sternum (3 files, 1 item) ki tarah.
window.ARTERY_BONES = [
  { id: 'aorta',           name: 'Aorta',                hint: 'the main artery \u00b7 dil se nikalne wali sab se bari sharyan', fact: 'Aorta jism ki sab se bari artery hai \u2014 dil se nikal kar poore jism ko khoon pohanchati hai; is ka diameter takreeban 3 cm hota hai.' },
  { id: 'pulmonary',       name: 'Pulmonary Artery',     hint: 'heart to lungs \u00b7 khoon ko phephron tak le jati hai', fact: 'Ye wahid artery hai jo oxygen-kam khoon le jati hai \u2014 dil se phephron tak, taake khoon oxygen le sake.' },
  { id: 'carotid',         name: 'Carotid Artery',       hint: 'the neck artery \u00b7 dimagh ko khoon pohanchati hai', fact: 'Gardan ki ye artery dimagh ko khoon deti hai \u2014 gardan par ungli rakh kar carotid pulse mehsoos hota hai.' },
  { id: 'subclavian',      name: 'Subclavian Artery',    hint: 'under the collarbone \u00b7 kandhay aur baazu ki taraf', fact: 'Hansli (collarbone) ke neechay se guzar kar ye baazu ki taraf jati hai \u2014 aagay ja kar yehi brachial ban jati hai.' },
  { id: 'brachial',        name: 'Brachial Artery',      hint: 'the upper arm \u00b7 BP yahin se mapa jata hai', fact: 'Baazu ki is artery par cuff bandh kar blood pressure mapa jata hai \u2014 kohni ke paas is ki pulse bhi mehsoos hoti hai.' },
  { id: 'radial',          name: 'Radial Artery',        hint: 'the wrist pulse \u00b7 kalai par nabz wali', fact: 'Kalai par angoothay ki taraf jo nabz (pulse) mehsoos hoti hai, wo radial artery ki hai \u2014 doctor sab se pehle yehi check karte hain.' },
  { id: 'ulnar',           name: 'Ulnar Artery',         hint: 'the forearm \u00b7 little-finger side se kalai tak', fact: 'Radial ki saathi artery \u2014 kohni se kalai tak little-finger wali taraf chalti hai aur hatheli ko khoon deti hai.' },
  { id: 'coronary',        name: 'Coronary Artery',      hint: "the heart's own supply \u00b7 dil ko khoon deti hai", fact: 'Ye chhoti arteries khud dil ke muscles ko khoon deti hain \u2014 in mein blockage ho jaye to heart attack ho sakta hai.' },
  { id: 'celiac',          name: 'Celiac Trunk',         hint: 'the belly branch \u00b7 pait ke aaza ki pehli bari branch', fact: 'Abdominal aorta ki pehli bari branch \u2014 ye liver, stomach aur spleen (tilli) ko khoon pohanchati hai.' },
  { id: 'renal',           name: 'Renal Artery',         hint: 'to the kidneys \u00b7 gurdon ko khoon deti hai', fact: 'Har gurday (kidney) ko us ki apni renal artery khoon deti hai \u2014 gurday har roz takreeban 180 litre khoon filter karte hain.' },
  { id: 'iliac',           name: 'Common Iliac Artery',  hint: 'the pelvic fork \u00b7 aorta ka aakhri mor', fact: 'Pait ke neechay aorta do common iliac arteries mein bant jati hai \u2014 yahan se khoon tangon ki taraf jata hai.' },
  { id: 'femoral',         name: 'Femoral Artery',       hint: 'the thigh artery \u00b7 jaangh ki bari sharyan', fact: 'Tang ki sab se bari artery \u2014 jaangh (thigh) se guzarti hai; is ki pulse groin mein mehsoos hoti hai.' },
  { id: 'popliteal',       name: 'Popliteal Artery',     hint: 'behind the knee \u00b7 ghutnay ke peechay', fact: 'Femoral artery ghutnay ke peechay popliteal kehlati hai \u2014 ghutnay ke peechay is ki pulse mehsoos ki ja sakti hai.' },
  { id: 'anterior-tibial', name: 'Anterior Tibial Artery', hint: 'the shin artery \u00b7 pindli ke saamne se paon tak', fact: 'Ye artery pindli ke saamne wali taraf se neechay ja kar paon tak khoon pohanchati hai \u2014 upar paon par ye dorsalis pedis kehlati hai.' }
];

// Speed Anatomy — ARTERIES game engine (14 arteries)
// Cage engine (cage.js) ka mirror: wahi Leitner rounds — Box 1 -> Round 1
// (name shown), Box 2 -> Round 2 (first letter), Box 3 -> Round 3 (memory).
// Apni alag progress: localStorage key 'speedAnatomyCageV1' — skull wali
// key ('speedAnatomySkullV1') aur hand wali key ko arteries NAHI lagta.
// 3D hook events bhi alag hain: 'saa:bone' / 'saa:correct' (arteries3d.js sunta hai).
// Naam spaces ke saath hain ('Rib One') — typing sirf letters par
// hoti hai, spaces fixed gap ki tarah render hote hain.
// Ribs: left+right pair aik hi item (skull ke paired bones ki tarah).
(function () {
  'use strict';
  var LS_KEY = 'speedAnatomyArteriesV1';
  var LS_SOUND = 'speedAnatomySound'; // skull ke saath shared sound pref
  var MAX_MISTAKES = 3;
  var B = (typeof ARTERY_BONES !== 'undefined') ? ARTERY_BONES : [];
  if (!B.length) return;

  var $ = function (id) { return document.getElementById(id); };
  var stageEl = $('aStage3d'), inputEl = $('aAnswer'), wordEl = $('aWord'),
      surfaceEl = $('aTypeSurface'), roundEl = $('aRoundBadge'), instrEl = $('aInstr'),
      fbEl = $('aFeedback'), factEl = $('aFact'), xpEl = $('aXpNum'),
      streakEl = $('aStreakNum'), progFill = $('aProgFill'),
      gridEl = $('aBoneGrid'), accEl = $('aAccNum'),
      railProgEl = $('aRailProg'), showBtn = $('aShowBtn'), nextBtn = $('aNextBtn'),
      playBtn = $('aPlayBtn'), botdBtn = $('aBotdBtn'), levelCard = $('levelArteries'),
      sparkLayer = $('aSparkLayer'), hintEl = $('aHintLine'),
      cardPctEl = $('aProgLbl');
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
  window.SAA_getCurrentBone = function () { return current ? current.id : null; };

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
    try { window.dispatchEvent(new CustomEvent('saa:bone', { detail: { id: current.id } })); } catch (e) {}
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
    try { window.dispatchEvent(new CustomEvent('saa:correct', { detail: { id: current.id } })); } catch (e) {}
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
    factEl.textContent = '💡 ' + current.fact + ' Ye haddi dobara Round 1 mein aayegi.';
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
    var g = $('arteriesGame');
    if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { inputEl.focus({ preventScroll: true }); }, 350);
    if (window.SAA3D) window.SAA3D.show();
  }
  if (playBtn) playBtn.addEventListener('click', scrollToGame);
  if (botdBtn) botdBtn.addEventListener('click', scrollToGame);
  if (levelCard) levelCard.addEventListener('click', scrollToGame);
  var startCard = $('artStartCard');
  if (startCard) startCard.addEventListener('click', scrollToGame);
  if (stageEl) stageEl.addEventListener('pointerdown', function () {
    if (window.SAA3D) window.SAA3D.show();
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
  var botdNameEl = $('aBotdName');
  if (botdNameEl) botdNameEl.textContent = botd.name;
  if (state.lastDay !== todayStr()) { state.lastDay = todayStr(); save(); }

  var resetBtn = $('aResetBtn');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (confirm('Arteries wali progress delete kar dein? (XP, streak, boxes sab reset)')) {
      state = freshState(); save(); startEncounter();
    }
  });

  renderStats();
  startEncounter();
})();
