// Speed Anatomy — CRANIAL NERVES data (12 pairs, self-contained in this file)
// Naam site style mein: 'Optic Nerve' waghera — typing game ke liye saaf.
// NOTE (sach): BodyParts3D partof set mein kisi cranial nerve ka alag 3D
// mesh NAHI hai — nerves3d.js brainstem + cerebellum ke asal BP3D model par
// har nerve ke nikalne ki jagah peela marker dikhata hai. I aur II brainstem
// se nahi, forebrain se aati hain — ye baat un ke facts mein bhi likhi hai.
window.NERVES_BONES = [
  { id: 'olfactory',       name: 'Olfactory Nerve',       hint: 'CN I · smell · soonghne ki nerve',        fact: 'Soonghne wali nerve — ye brainstem se nahi, seedha forebrain (naak ke upar) se aati hai. Khushboo pehchan-na isi ka kaam hai.' },
  { id: 'optic',           name: 'Optic Nerve',           hint: 'CN II · vision · dekhne ki nerve',        fact: 'Dekhne wali nerve — aankh se dimagh tak tasveer ka signal le jati hai. Ye bhi brainstem se nahi aati; asal mein ye dimagh ka hi hissa (tract) hai.' },
  { id: 'oculomotor',      name: 'Oculomotor Nerve',      hint: 'CN III · eye movement · aankh ghumati hai', fact: 'Aankh ko zyada-tar dishaon mein ghumane wali nerve — aur putli (pupil) ko chhota karna aur palak uthana bhi isi ke kaam hain.' },
  { id: 'trochlear',       name: 'Trochlear Nerve',       hint: 'CN IV · eye down-and-in · sab se patli nerve', fact: 'Sab se patli (thinnest) cranial nerve — aur akeli nerve jo brainstem ke PEECHAY (dorsal side) se nikalti hai. Aankh ko neechay-andar ghumati hai.' },
  { id: 'trigeminal',      name: 'Trigeminal Nerve',      hint: 'CN V · face feeling + chewing · sab se bari nerve', fact: 'Sab se bari cranial nerve — chehray ka ehsaas (touch, dard) aur chabane (chewing) wale muscles, dono isi ke kaam hain. Is ki teen bari shakhein hain: isiliye naam TRI-geminal.' },
  { id: 'abducent',        name: 'Abducent Nerve',        hint: 'CN VI · eye outward · aankh bahar ki taraf', fact: 'Aankh ko bahar (kaan ki taraf) ghumane wali nerve. Is ka brainstem ke andar ka safar sab se lamba hai, is liye sar ki chot mein ye aksar pehle mutasir hoti hai.' },
  { id: 'facial',          name: 'Facial Nerve',          hint: 'CN VII · face expressions · chehray ke expressions', fact: 'Chehray ke expressions wali nerve — muskurana, aankh band karna, maatha sikodna sab isi se. Zaiqa (taste) zabaan ke aglay hisse se bhi yehi le jati hai.' },
  { id: 'vestibulocochlear', name: 'Vestibulocochlear Nerve', hint: 'CN VIII · hearing + balance · sunna aur tawazun', fact: 'Sunne aur balance — do kaam, ek nerve. Vestibular hissa tawazun (balance) aur cochlear hissa awaz ka signal dimagh ko bhejta hai.' },
  { id: 'glossopharyngeal', name: 'Glossopharyngeal Nerve', hint: 'CN IX · throat + taste · nigalna aur zaiqa', fact: 'Gale (throat) aur zabaan ke pichlay hisse ke zaiqe wali nerve — nigalne (swallowing) mein bhi madad karti hai.' },
  { id: 'vagus',           name: 'Vagus Nerve',           hint: 'CN X · the wanderer · dil, phephray, pait tak', fact: '"Wanderer" nerve — dimagh se nikal kar gardan, dil, phephron aur poore pait tak jati hai, sab cranial nerves mein sab se lamba safar. Dil ki dharkan ahista karna bhi isi ka kaam hai.' },
  { id: 'accessory',       name: 'Accessory Nerve',       hint: 'CN XI · neck + shoulders · gardan aur kandhay', fact: 'Gardan ghumane aur kandhay uchkane (shrug) wale muscles ki nerve — sar ko left-right ghumana isi se hota hai.' },
  { id: 'hypoglossal',     name: 'Hypoglossal Nerve',     hint: 'CN XII · tongue movement · zabaan hilati hai', fact: 'Zabaan ko hilane wali nerve — bolna aur khana nigalna isi par hai. Naam ka matlab: hypo = neechay, glossal = zabaan — zabaan ke neechay wali nerve.' }
];

// Speed Anatomy — CRANIAL NERVES game engine (12 nerve pairs)
// Cage engine (cage.js) ka mirror: wahi Leitner rounds — Box 1 -> Round 1
// (name shown), Box 2 -> Round 2 (first letter), Box 3 -> Round 3 (memory).
// Apni alag progress: localStorage key 'speedAnatomyNervesV1' — skull wali
// key ('speedAnatomySkullV1') aur hand wali key ko cage NAHI lagta.
// 3D hook events bhi alag hain: 'san:bone' / 'san:correct' (cage3d.js sunta hai).
// Naam spaces ke saath hain ('Rib One') — typing sirf letters par
// hoti hai, spaces fixed gap ki tarah render hote hain.
// Har nerve left+right pair hai — marker bhi pair mein dikhta hai.
(function () {
  'use strict';
  var LS_KEY = 'speedAnatomyNervesV1';
  var LS_SOUND = 'speedAnatomySound'; // skull ke saath shared sound pref
  var MAX_MISTAKES = 3;
  var B = (typeof window.NERVES_BONES !== 'undefined') ? window.NERVES_BONES : [];
  if (!B.length) return;

  var $ = function (id) { return document.getElementById(id); };
  var stageEl = $('nStage3d'), inputEl = $('nAnswer'), wordEl = $('nWord'),
      surfaceEl = $('nTypeSurface'), roundEl = $('nRoundBadge'), instrEl = $('nInstr'),
      fbEl = $('nFeedback'), factEl = $('nFact'), xpEl = $('nXpNum'),
      streakEl = $('nStreakNum'), progFill = $('nProgFill'),
      gridEl = $('nBoneGrid'), accEl = $('nAccNum'),
      railProgEl = $('nRailProg'), showBtn = $('nShowBtn'), nextBtn = $('nNextBtn'),
      playBtn = $('nPlayBtn'), botdBtn = $('nBotdBtn'), levelCard = $('levelNerves'),
      sparkLayer = $('nSparkLayer'), hintEl = $('nHintLine'),
      cardPctEl = $('nProgLbl');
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
  window.SAN_getCurrentBone = function () { return current ? current.id : null; };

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
    try { window.dispatchEvent(new CustomEvent('san:bone', { detail: { id: current.id } })); } catch (e) {}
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
    try { window.dispatchEvent(new CustomEvent('san:correct', { detail: { id: current.id } })); } catch (e) {}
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
    factEl.textContent = '💡 ' + current.fact + ' Ye nerve dobara Round 1 mein aayegi.';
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
    var g = $('nervesGame');
    if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { inputEl.focus({ preventScroll: true }); }, 350);
    if (window.SAN3D) window.SAN3D.show();
  }
  if (playBtn) playBtn.addEventListener('click', scrollToGame);
  if (botdBtn) botdBtn.addEventListener('click', scrollToGame);
  if (levelCard) levelCard.addEventListener('click', scrollToGame);
  var startCard = $('nervesStartCard');
  if (startCard) startCard.addEventListener('click', scrollToGame);
  if (stageEl) stageEl.addEventListener('pointerdown', function () {
    if (window.SAN3D) window.SAN3D.show();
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
  var botdNameEl = $('nBotdName');
  if (botdNameEl) botdNameEl.textContent = botd.name;
  if (state.lastDay !== todayStr()) { state.lastDay = todayStr(); save(); }

  var resetBtn = $('nResetBtn');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (confirm('Cranial nerves wali progress delete kar dein? (XP, streak, boxes sab reset)')) {
      state = freshState(); save(); startEncounter();
    }
  });

  renderStats();
  startEncounter();
})();
