// Speed Anatomy — ELBOW data (RIGHT elbow joint, 11 labelled structures)
// Meshes: BodyParts3D (DBCLS, Japan), CC BY-SA — humerus (FJ3368),
// radius (FJ3349), ulna (FJ3391) partof; anconeus (FJ1485) IS-A.
// NOTE (sach): olecranon + coronoid process ulna ke HISSE hain, radial
// head radius ka HISSA hai, trochlea + capitulum + dono epicondyles
// humerus ke HISSE hain — in ke alag BP3D meshes NAHI hain. Har landmark
// ki jagah peela MARKER sphere dikhata hai (arm wala hi tareeqa) —
// marker diagram nishan hai, model NAHI.
window.ELBOW_BONES = [
  { id: 'humerus',            name: 'Humerus',            hint: 'the upper-arm bone · its lower end makes the elbow',  fact: 'Baazu ki haddi ka NEECHE wala sira kohni banata hai — is ke aakhir mein spool jaisi trochlea aur gol capitulum hote hain, jin par kalai ki dono haddiyan baithti hain.' },
  { id: 'radius',             name: 'Radius',             hint: 'the thumb-side forearm bone · its head spins at the elbow',  fact: 'Kalai (forearm) ki angoothe wali taraf ki haddi. Kohni ke paas is ka gol sar (radial head) capitulum ke neeche ghumta hai — haath ulta-seedha karna isi ghoom se hota hai.' },
  { id: 'ulna',               name: 'Ulna',               hint: 'the little-finger-side forearm bone · makes the elbow point',  fact: 'Kalai ki chhoti ungli wali taraf ki haddi. Kohni ki nok (olecranon) isi ka hissa hai — kohni ka poora kabza (hinge) isi par chalta hai.' },
  { id: 'anconeus',           name: 'Anconeus',           hint: 'the little elbow muscle · helps straighten',  fact: 'Kohni ke peeche chhota sa patha — triceps ki madad se kohni seedhi karta hai. Is ka naam elbow (Greek lafz ancon) se aaya hai.' },
  { id: 'olecranon',          name: 'Olecranon',          hint: 'the point of the elbow · tip of the ulna',  fact: 'Kohni ki nok jo tum mehsoos karte ho aur desk par tikate ho. MARKER hai: ye ulna ka hissa hai, alag haddi nahi. Kohni seedhi hone par ye humerus ke peeche wale khadday mein baith jata hai.' },
  { id: 'coronoid-process',   name: 'Coronoid Process',   hint: 'the front lip of the ulna · grips the spool',  fact: 'Ulna ke aagay wala utha hua hissa jo trochlea ko aagay se pakarta hai — kohni modne par ye humerus ke coronoid khadday mein chala jata hai. MARKER hai: ye ulna ka hissa hai.' },
  { id: 'radial-head',        name: 'Radial Head',        hint: 'the round top of the radius · spins when you turn your hand',  fact: 'Radius ka gol upar wala hissa — capitulum ke neeche baith kar gol gol ghumta hai jab tum hatheli upar-neeche karte ho. MARKER hai: ye radius ka hissa hai.' },
  { id: 'trochlea',           name: 'Trochlea',           hint: 'the spool of the humerus · the ulna grips it',  fact: 'Humerus ke neeche dhage ki reel (spool) jaisa hissa — ulna is ko kas kar pakarti hai, isi liye kohni sirf kabze (hinge) ki tarah aagay-peeche chalti hai. MARKER hai: ye humerus ka hissa hai.' },
  { id: 'capitulum',          name: 'Capitulum',          hint: 'the round knob of the humerus · the radius head sits under it',  fact: 'Humerus ke neeche bahar wali taraf gol ghanti (knob) — radial head is ke neeche ghumta hai. MARKER hai: ye humerus ka hissa hai.' },
  { id: 'medial-epicondyle',  name: 'Medial Epicondyle',  hint: 'the inner elbow bump · the funny bone groove',  fact: 'Kohni ke andar wali nok — is ke peeche wali naali se ulnar nerve guzarti hai; yahin takrane par jhanjhanahat hoti hai — isi liye isay funny bone kehte hain (asal mein nerve hai, haddi nahi!). MARKER hai: ye humerus ka hissa hai.' },
  { id: 'lateral-epicondyle', name: 'Lateral Epicondyle', hint: 'the outer elbow bump · wrist-lifter muscles start here',  fact: 'Kohni ke bahar wali nok — kalai ko peeche uthane wale muscles isi se shuru hote hain; in mein dard ko tennis elbow kehte hain. MARKER hai: ye humerus ka hissa hai.' }
];

// Speed Anatomy — ELBOW game engine (11 structures)
// Nerves engine (nerves.js) ka mirror: wahi Leitner rounds — Box 1 -> Round 1
// (name shown), Box 2 -> Round 2 (first letter), Box 3 -> Round 3 (memory).
// Apni alag progress: localStorage key 'speedAnatomyElbowV1' — skull wali
// key ('speedAnatomySkullV1') aur baqi parts wali keys ko NAHI lagta.
// 3D hook events bhi alag hain: 'sael:bone' / 'sael:correct' (elbow3d.js sunta hai).
// Naam spaces ke saath hain ('Biceps Brachii') — typing sirf letters par
// hoti hai, spaces fixed gap ki tarah render hote hain.
// Har landmark (epicondyle) aik hi taraf hai — marker aik hi hota hai.
(function () {
  'use strict';
  var LS_KEY = 'speedAnatomyElbowV1';
  var LS_SOUND = 'speedAnatomySound'; // skull ke saath shared sound pref
  var MAX_MISTAKES = 3;
  var B = (typeof window.ELBOW_BONES !== 'undefined') ? window.ELBOW_BONES : [];
  if (!B.length) return;

  var $ = function (id) { return document.getElementById(id); };
  var stageEl = $('eStage3d'), inputEl = $('eAnswer'), wordEl = $('eWord'),
      surfaceEl = $('eTypeSurface'), roundEl = $('eRoundBadge'), instrEl = $('eInstr'),
      fbEl = $('eFeedback'), factEl = $('eFact'), xpEl = $('eXpNum'),
      streakEl = $('eStreakNum'), progFill = $('eProgFill'),
      gridEl = $('eBoneGrid'), accEl = $('eAccNum'),
      railProgEl = $('eRailProg'), showBtn = $('eShowBtn'), nextBtn = $('eNextBtn'),
      playBtn = $('ePlayBtn'), botdBtn = $('eBotdBtn'), levelCard = $('levelElbow'),
      sparkLayer = $('eSparkLayer'), hintEl = $('eHintLine'),
      cardPctEl = $('eProgLbl');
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

  // 3D hook (elbow3d.js sunta hai)
  window.SAEL_getCurrentBone = function () { return current ? current.id : null; };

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
    try { window.dispatchEvent(new CustomEvent('sael:bone', { detail: { id: current.id } })); } catch (e) {}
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
    try { window.dispatchEvent(new CustomEvent('sael:correct', { detail: { id: current.id } })); } catch (e) {}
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
    var g = $('elbowGame');
    if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { inputEl.focus({ preventScroll: true }); }, 350);
    if (window.SAEL3D) window.SAEL3D.show();
  }
  if (playBtn) playBtn.addEventListener('click', scrollToGame);
  if (botdBtn) botdBtn.addEventListener('click', scrollToGame);
  if (levelCard) levelCard.addEventListener('click', scrollToGame);
  var startCard = $('elbowStartCard');
  if (startCard) startCard.addEventListener('click', scrollToGame);
  if (stageEl) stageEl.addEventListener('pointerdown', function () {
    if (window.SAEL3D) window.SAEL3D.show();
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
  var botdNameEl = $('eBotdName');
  if (botdNameEl) botdNameEl.textContent = botd.name;
  if (state.lastDay !== todayStr()) { state.lastDay = todayStr(); save(); }

  var resetBtn = $('eResetBtn');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (confirm('Kohni wali progress delete kar dein? (XP, streak, boxes sab reset)')) {
      state = freshState(); save(); startEncounter();
    }
  });

  renderStats();
  startEncounter();
})();
