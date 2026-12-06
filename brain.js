// Speed Anatomy — BRAIN data (self-contained: ye array brain.js ke andar hi hai,
// data.js ko haath nahi lagaya). Har item ke models models-brain/ mein hain —
// BodyParts3D (DBCLS, Japan) FJ pieces, build-notes-brain.md mein mapping hai.
// Lobes: left+right pair aik hi item (skull/cage ke paired items ki tarah).
var BRAIN_BONES = [
  { id: 'frontal-lobe',   name: 'Frontal Lobe',   hint: 'the front lobe · soch aur faislay wala',   fact: 'Frontal Lobe — dimagh ka sab se bara lobe; sochna, plan banana, faislay aur personality yahin se chalte hain. Motor cortex bhi isi mein hai.' },
  { id: 'parietal-lobe',  name: 'Parietal Lobe',  hint: 'the top-middle lobe · chhoona aur jagah',   fact: 'Parietal Lobe — chhoone ka ehsaas (touch), dard, temperature aur jagah ka andaza (space sense) yahin process hota hai.' },
  { id: 'temporal-lobe',  name: 'Temporal Lobe',  hint: 'the side lobe · sunna aur yaad',             fact: 'Temporal Lobe — kaan ke paas wala lobe; sunna, bol samajhna aur yaadein (memory) yahin banti hain — hippocampus bhi is ke andar hai.' },
  { id: 'occipital-lobe', name: 'Occipital Lobe', hint: 'the back lobe · dekhna',                    fact: 'Occipital Lobe — dimagh ke bilkul peechay; aankhon se aayi hui saari maloomat yahin tasveer banti hai. Dekhna isi ka kaam hai.' },
  { id: 'insula',         name: 'Insula',         hint: 'the hidden lobe · andar chhupa hua',       fact: 'Insula — dimagh ka "chhupa hua" paanchwa lobe, temporal lobe ke andar gehrai mein; zaiqa, dil ki dhadkan ka ehsaas aur emotions yahan judte hain.' },
  { id: 'limbic-lobe',    name: 'Limbic Lobe',    hint: 'the emotion lobe · jazbaat aur yaad',       fact: 'Limbic Lobe — dimagh ke andar wala kinara (ring); jazbaat, motivation aur yaadein yahin se guzarti hain — cingulate gyrus aur hippocampus is ke hisse hain.' },
  { id: 'white-matter',   name: 'White Matter',   hint: 'the wiring · andar wali safed taarein',     fact: 'White Matter — dimagh ki andar wali safed "wiring": myelin wali taarein (axons) jo har hisse ko har hisse se jodti hain. Grey matter ke neechay hoti hai.' },
  { id: 'hypothalamus',   name: 'Hypothalamus',   hint: 'the control room · bhook, pyaas, temperature', fact: 'Hypothalamus — thalamus ke neechay chhota sa control room: bhook, pyaas, jism ka temperature, neend aur hormones yahin se control hote hain.' },
  { id: 'midbrain',       name: 'Midbrain',       hint: 'the middle brainstem · sab se upar wala',   fact: 'Midbrain — brainstem ka sab se upar wala hissa; aankh aur kaan ke reflex (palak jhapakna, sar ghumana) aur jagte rehne (arousal) mein is ka bara role hai.' },
  { id: 'pons',           name: 'Pons',           hint: 'the bridge · dimagh ka pul',                 fact: 'Pons — "pons" ka matlab hai PUL (bridge): ye cerebellum ko baqi dimagh se jodta hai, aur neend/saans ke signals bhi yahin se guzarte hain.' },
  { id: 'medulla-oblongata', name: 'Medulla Oblongata', hint: 'the lowest part · saans aur dil',     fact: 'Medulla Oblongata — brainstem ka sab se neechay wala hissa jo spinal cord se judta hai; saans, dil ki dhadkan aur blood pressure ka automatic control yahin hai.' },
  { id: 'cerebellum',     name: 'Cerebellum',     hint: 'the little brain · peechay neechay',        fact: 'Cerebellum — "chhota dimagh": peechay neechay wala hissa; balance, chal-phir aur har movement ki smoothness yahin se theek hoti hai.' }
];

(function () {
  'use strict';
  var LS_KEY = 'speedAnatomyBrainV1';
  var LS_SOUND = 'speedAnatomySound'; // skull ke saath shared sound pref
  var MAX_MISTAKES = 3;
  var B = (typeof BRAIN_BONES !== 'undefined') ? BRAIN_BONES : [];
  if (!B.length) return;

  var $ = function (id) { return document.getElementById(id); };
  var stageEl = $('bStage3d'), inputEl = $('bAnswer'), wordEl = $('bWord'),
      surfaceEl = $('bTypeSurface'), roundEl = $('bRoundBadge'), instrEl = $('bInstr'),
      fbEl = $('bFeedback'), factEl = $('bFact'), xpEl = $('bXpNum'),
      streakEl = $('bStreakNum'), progFill = $('bProgFill'),
      gridEl = $('bBoneGrid'), accEl = $('bAccNum'),
      railProgEl = $('bRailProg'), showBtn = $('bShowBtn'), nextBtn = $('bNextBtn'),
      playBtn = $('bPlayBtn'), botdBtn = $('bBotdBtn'), levelCard = $('levelBrain'),
      sparkLayer = $('bSparkLayer'), hintEl = $('bHintLine'),
      cardPctEl = $('bProgLbl');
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
  window.SAB_getCurrentBone = function () { return current ? current.id : null; };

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
    try { window.dispatchEvent(new CustomEvent('sab:bone', { detail: { id: current.id } })); } catch (e) {}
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
    try { window.dispatchEvent(new CustomEvent('sab:correct', { detail: { id: current.id } })); } catch (e) {}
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
    var g = $('brainGame');
    if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { inputEl.focus({ preventScroll: true }); }, 350);
    if (window.SAB3D) window.SAB3D.show();
  }
  if (playBtn) playBtn.addEventListener('click', scrollToGame);
  if (botdBtn) botdBtn.addEventListener('click', scrollToGame);
  if (levelCard) levelCard.addEventListener('click', scrollToGame);
  var startCard = $('brainStartCard');
  if (startCard) startCard.addEventListener('click', scrollToGame);
  if (stageEl) stageEl.addEventListener('pointerdown', function () {
    if (window.SAB3D) window.SAB3D.show();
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
  var botdNameEl = $('bBotdName');
  if (botdNameEl) botdNameEl.textContent = botd.name;
  if (state.lastDay !== todayStr()) { state.lastDay = todayStr(); save(); }

  var resetBtn = $('bResetBtn');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (confirm('Brain wali progress delete kar dein? (XP, streak, boxes sab reset)')) {
      state = freshState(); save(); startEncounter();
    }
  });

  renderStats();
  startEncounter();
})();
