// Speed Anatomy — FOOT data (RIGHT foot, 12 labelled structures)
// Meshes: BodyParts3D 4.0 (DBCLS, Japan), CC BY 4.0 — models-foot/.
// Marker pins (peele nishan) alag models NAHI hain — sach har fact mein likha hai.
window.FOOT_BONES = [
  { id: 'calcaneus-foot', name: 'Calcaneus', hint: 'airhi ki haddi · chalne mein sab se pehle zameen ko yehi lagti hai', fact: 'It is the heel bone. It strikes the ground first when walking. Plantar fasciitis mein dard airhi ke andar wale hisse par hota hai, subah pehle qadam par zyada.' },
  { id: 'talus-foot', name: 'Talus', hint: 'takhne ke neeche ki haddi · taang ka wazan paon mein bantti hai', fact: 'It carries weight from leg to foot. It sits on top of the heel bone. Talus ki khoon supply nazuk hai — gardan ka fracture necrosis kar sakta hai.' },
  { id: 'navicular', name: 'Navicular', hint: 'paon ke andar darmiyan ki kashti jaisi haddi · arch ki kunji', fact: 'It is a boat-shaped bone of the inner foot. It is key to the foot arch. Navicular stress fracture khiladiyon mein khatarnak hai — khoon ki supply kam honay se dair se bharta hai.' },
  { id: 'cuboid', name: 'Cuboid', hint: 'paon ke bahar darmiyan ki chaukor haddi · bahar wale arch ko sahara deti hai', fact: 'It is a cube-shaped bone of the outer foot. It supports the outer arch. Cuboid ke neeche se peroneus longus ki tendon guzarti hai.' },
  { id: 'cuneiforms', name: 'Cuneiform Bones', hint: 'paon ke darmiyan teen chhoti phaana jaisi haddiyan · arch ko ungliyon se jodti hain', fact: 'Three wedge-shaped bones sit mid-foot. They join the arch to the toes. Lisfranc injury mein ye haddiyan metatarsals se alag ho jati hain — paon ke darmiyan neel (bruise) nishani hai.' },
  { id: 'metatarsals', name: 'Metatarsals', hint: 'paon ke agle hisse ki paanch lambi haddiyan · ungliyon se pehle', fact: 'Five long bones form the front of the foot. They connect the arch to the toes. March fracture doosri metatarsal ka stress fracture hai — zyada chalne walon mein hota hai.' },
  { id: 'phalanges-foot', name: 'Phalanges', hint: 'paon ki ungliyon ki haddiyan · angoothay mein do, baqi mein teen teen', fact: 'These are the toe bones. The big toe has two, others have three. Angootha (hallux) chalne ke dhakke ke liye sab se ahem hai — hallux rigidus mein ye akard jata hai.' },
  { id: 'plantar-fascia', name: 'Plantar Fascia', hint: 'talwe ki mazboot patti · airhi se ungliyon tak, arch ko bandhe rakhti hai · MARKER pin', fact: 'It is a strong band under the foot. It supports the arch like a bowstring. Plantar fasciitis: subah pehle qadam par airhi mein tez dard — sab se aam pehchan. MARKER hai: BodyParts3D mein is ka alag mesh nahi mila, peela pin sirf us ki jagah dikhata hai — ye is ka model nahi hai.' },
  { id: 'first-metatarsal', name: 'First Metatarsal', hint: 'angoothay ke peeche ki moti haddi · sab se zyada wazan uthati hai · MARKER pin', fact: 'It is the thick bone behind the big toe. It carries the most weight in push-off. Bunion (hallux valgus) mein angootha doosri ungli ki taraf mud jata hai. MARKER hai: ye asal haddi ka hissa hai, alag haddi nahi — peela pin usi asal haddi par us ki jagah dikhata hai.' },
  { id: 'fifth-metatarsal-base', name: 'Fifth Metatarsal Base', hint: 'paon ke bahar chhoti ungli ke peeche ka ubhaar · moch mein toot sakta hai · MARKER pin', fact: 'It is the bump on the outer foot. It can break when the ankle twists. Jones fracture is ke qareeb hota hai aur khoon kam honay se dair se bharta hai — avulsion se farq ahem hai. MARKER hai: ye asal haddi ka hissa hai, alag haddi nahi — peela pin usi asal haddi par us ki jagah dikhata hai.' },
  { id: 'sesamoids-foot', name: 'Sesamoid Bones', hint: 'angoothay ke jod ke neeche do chhoti haddiyan · tendon ke andar', fact: 'Two small bones sit under the big toe joint. They act like pulleys for tendons. Sesamoiditis mein angoothay ke neeche dard hota hai, khaas kar daudne walon mein.' },
  { id: 'medial-longitudinal-arch', name: 'Medial Longitudinal Arch', hint: 'paon ke andar wala mehrab · spring ki tarah jhatka bardasht karta hai · MARKER pin', fact: 'It is the curved arch of the inner foot. It works like a spring when you walk. Arch girne se chapta paon (flat foot) banta hai; tibialis posterior aur spring ligament isay sambhalte hain. MARKER hai: ye ek jagah / band hissa hai, is ka alag model nahi hota — peela pin sirf us ki jagah dikhata hai.' },
];

// Speed Anatomy — FOOT game engine (12 structures)
// Nerves engine (nerves.js) ka mirror: wahi Leitner rounds — Box 1 -> Round 1
// (name shown), Box 2 -> Round 2 (first letter), Box 3 -> Round 3 (memory).
// Apni alag progress: localStorage key 'speedAnatomyFootV1' — skull wali
// key ('speedAnatomySkullV1') aur baqi parts wali keys ko NAHI lagta.
// 3D hook events bhi alag hain: 'saft:bone' / 'saft:correct' (foot3d.js sunta hai).
// Naam spaces ke saath hain ('Biceps Brachii') — typing sirf letters par
// hoti hai, spaces fixed gap ki tarah render hote hain.
// Har landmark (epicondyle) aik hi taraf hai — marker aik hi hota hai.
(function () {
  'use strict';
  var LS_KEY = 'speedAnatomyFootV1';
  var LS_SOUND = 'speedAnatomySound'; // skull ke saath shared sound pref
  var MAX_MISTAKES = 3;
  var B = (typeof window.FOOT_BONES !== 'undefined') ? window.FOOT_BONES : [];
  if (!B.length) return;

  var $ = function (id) { return document.getElementById(id); };
  var stageEl = $('eStage3d'), inputEl = $('eAnswer'), wordEl = $('eWord'),
      surfaceEl = $('eTypeSurface'), roundEl = $('eRoundBadge'), instrEl = $('eInstr'),
      fbEl = $('eFeedback'), factEl = $('eFact'), xpEl = $('eXpNum'),
      streakEl = $('eStreakNum'), progFill = $('eProgFill'),
      gridEl = $('eBoneGrid'), accEl = $('eAccNum'),
      railProgEl = $('eRailProg'), showBtn = $('eShowBtn'), nextBtn = $('eNextBtn'),
      playBtn = $('ePlayBtn'), botdBtn = $('eBotdBtn'), levelCard = $('levelFoot'),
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

  // 3D hook (foot3d.js sunta hai)
  window.SAFT_getCurrentBone = function () { return current ? current.id : null; };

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
    try { window.dispatchEvent(new CustomEvent('saft:bone', { detail: { id: current.id } })); } catch (e) {}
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
    try { window.dispatchEvent(new CustomEvent('saft:correct', { detail: { id: current.id } })); } catch (e) {}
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
    var g = $('footGame');
    if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { inputEl.focus({ preventScroll: true }); }, 350);
    if (window.SAFT3D) window.SAFT3D.show();
  }
  if (playBtn) playBtn.addEventListener('click', scrollToGame);
  if (botdBtn) botdBtn.addEventListener('click', scrollToGame);
  if (levelCard) levelCard.addEventListener('click', scrollToGame);
  var startCard = $('footStartCard');
  if (startCard) startCard.addEventListener('click', scrollToGame);
  if (stageEl) stageEl.addEventListener('pointerdown', function () {
    if (window.SAFT3D) window.SAFT3D.show();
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
    if (confirm('Foot wali progress delete kar dein? (XP, streak, boxes sab reset)')) {
      state = freshState(); save(); startEncounter();
    }
  });

  renderStats();
  startEncounter();
})();
