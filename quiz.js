// Speed Anatomy — KBC Quiz Mode (Sehrish ki idea, hamara apna andaaz)
// 10 sawal, 4 options, ek 50:50 lifeline. Ek ghalti = khel khatam.
// Sawal 5 = safe level. Best score apni alag localStorage key mein save
// hota hai — typing game ki progress (speedAnatomySkullV1) ko haath NAHI
// lagta. 3D khopri wahi game wali hai: #stage3d ko quiz ke andar le aate
// hain, aur haddi 'sa:bone' event se YELLOW highlight hoti hai.
(function () {
  'use strict';

  var LADDER = [10, 20, 40, 70, 110, 160, 220, 300, 400, 500]; // rung 1..10 XP
  var SAFE_Q = 5;                       // sawal 5 clear = 110 XP pakke
  var LS_BEST = 'speedAnatomyKbcBest';  // SIRF quiz ki key
  var LS_SOUND = 'speedAnatomySound';   // app.js wali hi pref (read-only)
  var LETTERS = ['A', 'B', 'C', 'D'];

  // mushkil ke hisaab se haddiyan — pehle mashhoor, aakhir mein chhoti
  var TIERS = {
    easy: ['frontal', 'mandible', 'maxilla', 'zygomatic'],
    med: ['parietal', 'temporal', 'occipital', 'nasal'],
    hard: ['sphenoid', 'ethmoid', 'lacrimal']
  };

  var $ = function (id) { return document.getElementById(id); };
  var overlay = $('kbcOverlay'), startScr = $('kbcStart'), playScr = $('kbcPlay'),
      endScr = $('kbcEnd'), qNumEl = $('kbcQNum'), scoreEl = $('kbcScore'),
      qEl = $('kbcQuestion'), optEl = $('kbcOptions'), ladderEl = $('kbcLadder'),
      msgEl = $('kbcMsg'), lifeBtn = $('kbcLifeline'), quitBtn = $('kbcQuit'),
      slot = $('kbcStageSlot'), stage3d = $('stage3d');

  function boneById(id) {
    for (var i = 0; i < BONES.length; i++) if (BONES[i].id === id) return BONES[i];
    return null;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function getBest() { try { return parseInt(localStorage.getItem(LS_BEST), 10) || 0; } catch (e) { return 0; } }
  function setBest(v) { try { localStorage.setItem(LS_BEST, String(v)); } catch (e) {} }

  // ---------- sounds (app.js jaisi WebAudio tarkeeb, koi file nahi) ----------
  var AC = null;
  function soundOn() { try { return localStorage.getItem(LS_SOUND) !== 'off'; } catch (e) { return true; } }
  function tone(fA, fB, dur, type, vol, delay) {
    if (!soundOn()) return;
    try {
      if (!AC) {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        AC = new Ctx();
      }
      if (AC.state === 'suspended') AC.resume();
      var t0 = AC.currentTime + (delay || 0);
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = type;
      o.frequency.setValueAtTime(fA, t0);
      o.frequency.exponentialRampToValueAtTime(Math.max(fB, 1), t0 + dur);
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(AC.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* khamoshi bhi theek hai */ }
  }
  function goodSound() { tone(660, 660, 0.1, 'triangle', 0.07); tone(880, 880, 0.12, 'triangle', 0.07, 0.09); tone(1320, 1320, 0.16, 'triangle', 0.06, 0.19); }
  function badSound() { tone(200, 90, 0.32, 'sawtooth', 0.05); }
  function lifeSound() { tone(500, 1250, 0.22, 'sine', 0.06); }

  // ---------- 3D stage: game wala hi stage quiz mein le aana / wapas rakhna ----------
  var origParent = null, origNext = null, wasHidden = false, stageMoved = false;
  function attachStage() {
    if (!stage3d || stageMoved) return;
    origParent = stage3d.parentNode; origNext = stage3d.nextSibling;
    wasHidden = stage3d.hidden;
    // home demo chal raha ho to usi tarah roko jaise asal tap rokta hai
    if (window.SA_DEMO_ACTIVE) {
      try { stage3d.dispatchEvent(new window.PointerEvent('pointerdown', { bubbles: true })); } catch (e) {}
    }
    slot.appendChild(stage3d);
    stage3d.hidden = false;
    stageMoved = true;
    if (window.SA3D) window.SA3D.show();
    setTimeout(function () { if (document.activeElement) document.activeElement.blur(); }, 140);
  }
  function detachStage() {
    if (!stage3d || !stageMoved) return;
    if (origParent) origParent.insertBefore(stage3d, origNext);
    stage3d.hidden = wasHidden;
    stageMoved = false;
    if (window.SA3D) { if (wasHidden) window.SA3D.hide(); else window.SA3D.show(); }
    // typing game ki haddi dobara highlight, taake wahan sab pehle jaisa ho
    var cur = window.SA_getCurrentBone && window.SA_getCurrentBone();
    if (cur) { try { window.dispatchEvent(new CustomEvent('sa:bone', { detail: { id: cur } })); } catch (e) {} }
  }
  function highlight(id) {
    try { window.dispatchEvent(new CustomEvent('sa:bone', { detail: { id: id } })); } catch (e) {}
  }

  // ---------- sawal banana ----------
  function makeOptions(correctText, poolTexts) {
    var others = shuffle(poolTexts.slice()).slice(0, 3);
    return shuffle(others.concat([correctText])).map(function (t) {
      return { text: t, correct: t === correctText, removed: false };
    });
  }
  function buildRun() {
    var used = {}, qs = [];
    function take(tier) {
      var pool = shuffle(TIERS[tier].filter(function (id) { return !used[id]; }).slice());
      var b = boneById(pool[0]); used[b.id] = 1; return b;
    }
    // sawal ki type: 5 pehchan (3D highlight) + 5 fact — ghula mila order
    var types = shuffle(['id', 'id', 'id', 'id', 'id', 'fact', 'fact', 'fact', 'fact', 'fact']);
    for (var i = 0; i < 10; i++) {
      var tier = i < 3 ? 'easy' : (i < 7 ? 'med' : 'hard');
      var bone = take(tier), type = types[i], q;
      if (type === 'id') {
        q = {
          bone: bone, type: 'id',
          text: 'Ye YELLOW wali haddi konsi hai?',
          options: makeOptions(bone.name, BONES.filter(function (b) { return b.id !== bone.id; })
            .map(function (b) { return b.name; }))
        };
      } else {
        q = {
          bone: bone, type: 'fact',
          text: bone.name + ' ke baare mein sahi baat konsi hai?',
          options: makeOptions(bone.fact, BONES.filter(function (b) { return b.id !== bone.id; })
            .map(function (b) { return b.fact; }))
        };
      }
      qs.push(q);
    }
    return qs;
  }

  // ---------- run state ----------
  var run = null; // { qs, idx, cleared, lifeline, locked }
  function winnings() { return run.cleared > 0 ? LADDER[run.cleared - 1] : 0; }
  function secured() { return run.cleared >= SAFE_Q ? LADDER[SAFE_Q - 1] : 0; }

  function renderLadder() {
    ladderEl.innerHTML = '';
    for (var n = 10; n >= 1; n--) {
      var li = document.createElement('li');
      li.className = 'rung'
        + (n <= run.cleared ? ' done' : '')
        + (n === run.idx + 1 ? ' current' : '')
        + (n === SAFE_Q ? ' safe' : '');
      li.innerHTML = '<span class="rung-n">' + n + '</span><span class="rung-x">' + LADDER[n - 1] + ' XP</span>'
        + (n === SAFE_Q ? '<span class="rung-safe">◆</span>' : '');
      ladderEl.appendChild(li);
    }
  }

  function showQuestion() {
    var q = run.qs[run.idx];
    run.locked = false;
    highlight(q.bone.id);
    qNumEl.textContent = 'Sawal ' + (run.idx + 1) + ' / 10';
    scoreEl.textContent = winnings() + ' XP';
    qEl.textContent = q.text;
    msgEl.textContent = ''; msgEl.className = 'kbc-msg';
    lifeBtn.disabled = !run.lifeline;
    lifeBtn.classList.toggle('used', !run.lifeline);
    optEl.innerHTML = '';
    q.options.forEach(function (opt, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'kbc-opt';
      b.innerHTML = '<span class="kbc-opt-letter">' + LETTERS[i] + '</span><span class="kbc-opt-text"></span>';
      b.querySelector('.kbc-opt-text').textContent = opt.text;
      b.addEventListener('click', function () { answer(i, b); });
      optEl.appendChild(b);
    });
    renderLadder();
  }

  function answer(i, btn) {
    if (!run || run.locked) return;
    var q = run.qs[run.idx], opt = q.options[i];
    if (opt.removed) return;
    run.locked = true;
    btn.classList.add('picked');
    setTimeout(function () {
      var btns = optEl.children;
      if (opt.correct) {
        btn.classList.add('correct');
        goodSound();
        run.cleared = run.idx + 1;
        scoreEl.textContent = winnings() + ' XP';
        msgEl.textContent = 'Sahi jawab! +' + LADDER[run.idx] + ' XP';
        msgEl.className = 'kbc-msg good';
        renderLadder();
        setTimeout(function () {
          if (run.idx >= 9) endRun(true, 'win');
          else { run.idx++; showQuestion(); }
        }, 1050);
      } else {
        btn.classList.add('wrong');
        for (var k = 0; k < q.options.length; k++) if (q.options[k].correct) btns[k].classList.add('correct');
        badSound();
        msgEl.textContent = q.type === 'id'
          ? 'Ghalat! Sahi jawab tha: ' + q.bone.name
          : 'Ghalat! Sahi jawab green wala option tha.';
        msgEl.className = 'kbc-msg bad';
        setTimeout(function () { endRun(false, 'wrong'); }, 1500);
      }
    }, 480);
  }

  function useLifeline() {
    if (!run || run.locked || !run.lifeline) return;
    run.lifeline = false;
    lifeSound();
    var q = run.qs[run.idx];
    var wrongIdx = [];
    q.options.forEach(function (o, i) { if (!o.correct) wrongIdx.push(i); });
    shuffle(wrongIdx).slice(0, 2).forEach(function (i) {
      q.options[i].removed = true;
      optEl.children[i].classList.add('removed');
      optEl.children[i].disabled = true;
    });
    lifeBtn.disabled = true;
    lifeBtn.classList.add('used');
    msgEl.textContent = '50:50 — do ghalat options gayab!';
    msgEl.className = 'kbc-msg note';
  }

  function endRun(finished, why) {
    var xp, title, msg;
    if (why === 'win') {
      xp = LADDER[9]; title = 'Crorepati! 🏆';
      msg = 'Saare 10 sawal sahi! Tum to khopri ke ustaad ho.';
    } else if (why === 'quit') {
      xp = winnings(); title = 'Samajhdari wala rukna!';
      msg = run.cleared + ' sawal sahi kiye — jeetay hue XP tumhare paas rahe.';
    } else {
      xp = secured(); title = 'Khel Khatam!';
      msg = xp > 0
        ? 'Ghalat jawab — lekin safe level ki wajah se ' + xp + ' XP phir bhi tumhare!'
        : 'Ghalat jawab! Safe level (sawal ' + SAFE_Q + ') tak pohanchna tha. Dobara koshish karo!';
    }
    var best = getBest(), isBest = xp > best;
    if (isBest) { setBest(xp); best = xp; }
    $('kbcEndTitle').textContent = title;
    $('kbcEndXP').textContent = xp;
    $('kbcEndMsg').textContent = msg + (isBest && xp > 0 ? ' Ye tumhara naya best score hai!' : '');
    $('kbcBest2').textContent = best + ' XP';
    playScr.hidden = true;
    endScr.hidden = false;
    run = null;
  }

  function startRun() {
    run = { qs: buildRun(), idx: 0, cleared: 0, lifeline: true, locked: false };
    startScr.hidden = true; endScr.hidden = true; playScr.hidden = false;
    attachStage();
    showQuestion();
    overlay.scrollTop = 0;
  }

  // ---------- open / close ----------
  function openQuiz() {
    $('kbcBest').textContent = getBest() + ' XP';
    startScr.hidden = false; playScr.hidden = true; endScr.hidden = true;
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    overlay.scrollTop = 0;
  }
  function closeQuiz() {
    run = null;
    detachStage();
    overlay.hidden = true;
    document.body.style.overflow = '';
  }

  $('kbcBtn').addEventListener('click', openQuiz);
  $('kbcClose').addEventListener('click', closeQuiz);
  $('kbcStartBtn').addEventListener('click', startRun);
  $('kbcAgainBtn').addEventListener('click', startRun);
  $('kbcHomeBtn').addEventListener('click', closeQuiz);
  lifeBtn.addEventListener('click', useLifeline);
  quitBtn.addEventListener('click', function () {
    if (run && !run.locked) endRun(false, 'quit');
  });

  // test / debug hook (headless check ke liye)
  window.SA_KBC = { open: openQuiz, close: closeQuiz, start: startRun };
})();
