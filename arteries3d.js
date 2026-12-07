// Speed Anatomy — ARTERIES 3D (Three.js, vendored locally — works offline)
// Real artery meshes from BodyParts3D (DBCLS, Japan), CC BY-SA 2.1 Japan.
// Arteries: 14 quiz items, 54 files in models-arteries/ — cage3d.js ka mirror:
// ek game scene (typing game ke saath) + ek hero show (section ke top par,
// hamesha KHAMOSH, khud chalta hai). Dono lazy init — pehla paint halka.
// Touch: one finger rotate, pinch zoom (OrbitControls).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader } from './glb-loader.js';
// artery id (arteries.js ke ARTERY_BONES walay ids) -> OBJ file in models-arteries/
// bone id (data.js ke ARTERY_BONES walay ids) -> OBJ file in models-arteries/
const ARTERY_FILES = {
  // aorta — 4 segments (ascending + arch + descending + abdominal) aik item
  'aorta': ['aorta-ascending.obj', 'aorta-arch.obj', 'aorta-descending.obj', 'aorta-abdominal.obj'],
  // pulmonary trunk (FJ2966) — yahin se left/right pulmonary arteries bantti hain
  'pulmonary': ['pulmonary-trunk.obj'],
  // paired arteries — left+right aik hi item (skull/cage pattern)
  'carotid': ['carotid-r.obj', 'carotid-l.obj'],
  'subclavian': ['subclavian-r.obj', 'subclavian-l.obj'],
  'brachial': ['brachial-r.obj', 'brachial-l.obj'],
  'radial': ['radial-r-1.obj', 'radial-r-2.obj', 'radial-r-3.obj', 'radial-l-1.obj', 'radial-l-2.obj', 'radial-l-3.obj'],
  'ulnar': ['ulnar-r-1.obj', 'ulnar-r-2.obj', 'ulnar-r-3.obj', 'ulnar-r-4.obj', 'ulnar-r-5.obj', 'ulnar-r-6.obj', 'ulnar-l-1.obj', 'ulnar-l-2.obj', 'ulnar-l-3.obj', 'ulnar-l-4.obj', 'ulnar-l-5.obj', 'ulnar-l-6.obj'],
  'coronary': ['coronary-r.obj', 'coronary-l.obj'],
  'celiac': ['celiac-trunk.obj'],
  'renal': ['renal-r.obj', 'renal-l.obj'],
  'iliac': ['iliac-r.obj', 'iliac-l.obj'],
  'femoral': ['femoral-r-1.obj', 'femoral-r-2.obj', 'femoral-r-3.obj', 'femoral-r-4.obj', 'femoral-l-1.obj', 'femoral-l-2.obj', 'femoral-l-3.obj', 'femoral-l-4.obj'],
  'popliteal': ['popliteal-r.obj', 'popliteal-l.obj'],
  'anterior-tibial': ['tibial-r-1.obj', 'tibial-r-2.obj', 'tibial-r-3.obj', 'tibial-r-4.obj', 'tibial-l-1.obj', 'tibial-l-2.obj', 'tibial-l-3.obj', 'tibial-l-4.obj']
};

const MAT_BASE = { color: 0xbf2f2c, roughness: 0.5, metalness: 0.0 }; // sharyan ka laal (arterial red)
// asal rang — saari sharyanein laal, aorta sab se roshan laal,
// pulmonary trunk neela (deoxygenated khoon dil se phuphron ko).
const PART_COLORS = {
  'aorta': 0xc93a30, 'pulmonary': 0x6673a8
};
function colorFor(id) { return PART_COLORS[id] || MAT_BASE.color; }
const HL_COLOR = new THREE.Color(0xffd21f);       // bright yellow — target bone
const HL_EMISSIVE = new THREE.Color(0xffd21f);
const GHOST_COLOR = new THREE.Color(0xa99c82);    // pale warm ghost for the rest

function makeMaterial(boneId) {
  return new THREE.MeshStandardMaterial({
    color: colorFor(boneId), roughness: MAT_BASE.roughness, metalness: MAT_BASE.metalness
  });
}

function loadPieces(loader, dir, onPiece, onDone) {
  const ids = Object.keys(ARTERY_FILES);
  let total = 0, done = 0, failed = 0;
  ids.forEach(function (id) { total += ARTERY_FILES[id].length; });
  ids.forEach(function (boneId) {
    ARTERY_FILES[boneId].forEach(function (file) {
      loader.load(dir + file,
        function (obj) { done++; onPiece(boneId, obj); if (done + failed === total) onDone(failed); },
        undefined,
        function () { failed++; done++; if (done + failed === total) onDone(failed); });
    });
  });
}

// =====================================================================
// GAME SCENE — typing game ke stage par asal 3D arterial tree. Current bone
// YELLOW chamakta hai, baqi ghost. Lazy: stage ke paas aane par init.
// =====================================================================
(function gameScene() {
  const wrap = document.getElementById('agl');
  const loadingEl = document.getElementById('aglLoading');
  const viewLabelEl = document.getElementById('aViewLabel');
  if (!wrap) return;

  let started = false, active = false;
  let renderer, scene, camera, controls, clock;
  let boneMeshes = {};
  let currentBone = null;
  let rafId = null;
  let modelScaler = null, baseScale = 1, popT = 0, prevT = 0;
  let sparkPts = null, sparkVel = null, sparkLife = 0;
  let lastViewLabel = '';

  function setBone(id) {
    currentBone = id;
    Object.keys(boneMeshes).forEach(function (bid) {
      const isTarget = bid === id;
      boneMeshes[bid].forEach(function (m) {
        if (isTarget) {
          m.material.color.copy(HL_COLOR);
          m.material.emissive.copy(HL_EMISSIVE);
          m.material.emissiveIntensity = 0.28;
          m.material.transparent = false;
          m.material.opacity = 1;
        } else {
          m.material.color.copy(GHOST_COLOR);
          m.material.emissive.setHex(0x000000);
          m.material.emissiveIntensity = 0;
          m.material.transparent = true;
          m.material.opacity = 0.35;
        }
        m.material.needsUpdate = true;
      });
    });
  }

  function init() {
    if (started) return;
    started = true;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    wrap.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(1.0, 0.5, 6.0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a5f, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 4, 5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.55);
    fill.position.set(-4, 1, -3);
    scene.add(fill);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 2.2;
    controls.maxDistance = 9;
    controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    controls.target.set(0, 0, 0);

    clock = new THREE.Clock();

    const loader = new OBJLoader();
    const outer = new THREE.Group();
    const scaler = new THREE.Group();
    const flip = new THREE.Group();
    // koi flip NAHI — arterial tree seedha hai (sar upar); dbg render se
    // verify. (Cage game mein ribcage ke liye 180° flip tha — yahan NAHI.)
    const model = new THREE.Group();
    model.rotation.x = -Math.PI / 2; // BP3D Z-up -> Y-up
    flip.add(model);
    scaler.add(flip);
    outer.add(scaler);
    scene.add(outer);

    let loaded = 0;
    // total FILES (54) — kuch items ke 2-12 files hain (pairs, aorta segments),
    // is liye keys (14) nahi, files gino — warna counter 54/14 dikhata.
    let totalFiles = 0;
    Object.keys(ARTERY_FILES).forEach(function (id) { totalFiles += ARTERY_FILES[id].length; });
    Object.keys(ARTERY_FILES).forEach(function (id) { boneMeshes[id] = []; });
    loadPieces(loader, 'models-arteries/', function (boneId, obj) {
      obj.traverse(function (child) {
        if (child.isMesh) {
          child.material = makeMaterial(boneId); child.userData.baseColor = colorFor(boneId);
          boneMeshes[boneId].push(child);
        }
      });
      model.add(obj);
      loaded++;
      loadingEl.textContent = '3D arterial tree load ho raha hai… ' + loaded + '/' + totalFiles;
    }, function (failed) {
      if (failed > 0) {
        loadingEl.textContent = 'Kuch 3D files load nahi huin (' + failed + '). Internet/file check karo.';
      } else {
        loadingEl.style.display = 'none';
      }
      outer.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const s = 3.6 / size.y; // tree height -> 3.6 units (lamba model)
      scaler.scale.setScalar(s);
      modelScaler = scaler; baseScale = s;
      initSparks();
      outer.position.set(-center.x * s, -center.y * s, -center.z * s);
      const cur = (window.SAA_getCurrentBone && window.SAA_getCurrentBone()) || currentBone;
      if (cur) setBone(cur);
      resize();
    });

    window.addEventListener('resize', resize);
    resize();
  }

  function resize() {
    if (!renderer) return;
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function initSparks() {
    if (sparkPts || !scene) return;
    const N = 70;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    sparkVel = new Float32Array(N * 3);
    sparkPts = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xff5040, size: 0.09, transparent: true, opacity: 0, depthWrite: false
    }));
    sparkPts.visible = false;
    sparkPts.frustumCulled = false;
    scene.add(sparkPts);
  }
  function burst(id) {
    if (!sparkPts || !boneMeshes[id] || !boneMeshes[id].length) return;
    const box = new THREE.Box3();
    boneMeshes[id].forEach(function (m) { box.expandByObject(m); });
    const c = box.getCenter(new THREE.Vector3());
    const pos = sparkPts.geometry.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = c.x + (Math.random() - 0.5) * 0.3;
      pos[i + 1] = c.y + (Math.random() - 0.5) * 0.3;
      pos[i + 2] = c.z + (Math.random() - 0.5) * 0.3;
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      const sp = 0.7 + Math.random() * 1.1;
      sparkVel[i] = Math.sin(ph) * Math.cos(th) * sp;
      sparkVel[i + 1] = Math.abs(Math.cos(ph)) * sp * 0.9 + 0.4;
      sparkVel[i + 2] = Math.sin(ph) * Math.sin(th) * sp;
    }
    sparkPts.geometry.attributes.position.needsUpdate = true;
    sparkLife = 1;
    sparkPts.visible = true;
    popT = 1;
  }
  window.addEventListener('saa:correct', function (e) {
    if (e.detail && e.detail.id) burst(e.detail.id);
  });

  function loop() {
    if (!active) { rafId = null; return; }
    rafId = requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    const dt = Math.min(t - prevT, 0.05); prevT = t;
    if (currentBone && boneMeshes[currentBone]) {
      const pulse = 0.24 + 0.12 * (0.5 + 0.5 * Math.sin(t * 3.2)) + popT * 0.45;
      boneMeshes[currentBone].forEach(function (m) { m.material.emissiveIntensity = pulse; });
    }
    if (popT > 0 && modelScaler) {
      popT = Math.max(0, popT - dt / 0.55);
      modelScaler.scale.setScalar(baseScale * (1 + 0.035 * Math.sin(popT * Math.PI)));
    }
    if (sparkLife > 0 && sparkPts) {
      sparkLife = Math.max(0, sparkLife - dt / 0.9);
      const pos = sparkPts.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += sparkVel[i] * dt;
        pos[i + 1] += sparkVel[i + 1] * dt;
        pos[i + 2] += sparkVel[i + 2] * dt;
        sparkVel[i + 1] -= 0.55 * dt;
      }
      sparkPts.geometry.attributes.position.needsUpdate = true;
      sparkPts.material.opacity = sparkLife * 0.95;
      if (sparkLife <= 0) sparkPts.visible = false;
    }
    if (controls && viewLabelEl) {
      const deg = (controls.getAzimuthalAngle() * 180 / Math.PI % 360 + 360) % 360;
      const lbl = (deg < 40 || deg > 320) ? 'front view' : (deg < 140 ? 'side view' : (deg < 220 ? 'back view' : 'side view'));
      if (lbl !== lastViewLabel) { lastViewLabel = lbl; viewLabelEl.textContent = 'Arteries · ' + lbl; }
    }
    controls.update();
    renderer.render(scene, camera);
  }

  window.SAA3D = {
    show: function () {
      init();
      active = true;
      resize();
      const cur = (window.SAA_getCurrentBone && window.SAA_getCurrentBone()) || currentBone;
      if (cur) setBone(cur);
      if (!rafId) { clock && (clock = new THREE.Clock()); loop(); }
    },
    hide: function () { active = false; }
  };

  window.addEventListener('saa:bone', function (e) {
    if (e.detail && e.detail.id) {
      currentBone = e.detail.id;
      if (started) setBone(currentBone);
    }
  });

  // lazy init: stage screen ke paas aaye to scene shuru
  (function lazyShow() {
    const s3 = document.getElementById('aStage3d');
    if (!s3) return;
    if (!window.IntersectionObserver) { window.SAA3D.show(); return; }
    const io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { io.disconnect(); window.SAA3D.show(); }
    }, { rootMargin: '240px' });
    io.observe(s3);
  })();
})();

// =====================================================================
// HERO SHOW — arteries section ke top par LIVE 3D arterial tree. Koi VIDEO nahi:
// wahi asal 54 BodyParts3D pieces, real-time scene. Hamesha KHAMOSH.
// Cycle: arterial tree assembled ghoomta hai -> haddiyan halki phailti hain ->
// ek ek artery YELLOW highlight + label ke saath focus hoti hai -> wapas
// jud jati hain, loop. User pakre to show us ke arterial tree mein; chhorne ke
// thodi der baad khud dobara chal parta hai.
// =====================================================================
(function heroShow() {
  const heroWrap = document.getElementById('artHeroGl');
  const heroBox = document.getElementById('artHeroShow');
  if (!heroWrap || !heroBox) return;
  const labelEl = document.getElementById('artHeroLabel');
  const nameEl = document.getElementById('artHeroBoneName');
  const hintEl = document.getElementById('artHeroBoneHint');
  const svgEl = document.getElementById('artHeroSvg');
  const lineEl = document.getElementById('artHeroLine');
  const dotEl = document.getElementById('artHeroDot');

  const BONE_INFO = {};
  if (typeof ARTERY_BONES !== 'undefined') ARTERY_BONES.forEach(function (b) { BONE_INFO[b.id] = b; });
  // focus tour — pehchan-wali arteries pehle, poore arterial tree par phaili hui
  const TOUR = ['aorta', 'carotid', 'brachial', 'femoral',
    'pulmonary', 'renal', 'subclavian', 'popliteal',
    'radial', 'iliac', 'anterior-tibial', 'coronary'];
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let hRenderer, hScene, hCamera, hClock;
  let hOuter, hRot, hScaler, hModel;
  let hPieces = [];
  let hByBone = {};
  let hReady = false, hVisible = true;
  let hLocalH = 1, hMaxDist = 1;

  const T_ASSEMBLED = 2.8, T_MOVE = 1.6, T_FOCUS = 2.3;
  let phase = 'assembled', phaseT = 0, tourIdx = -1;
  let explodeF = 0, focusId = null, focusMeshes = [];

  let autoRotY = 0.5, userRotY = 0, userRotX = 0;
  let dragging = false, lastPX = 0, lastPY = 0, idleT = 99;

  let lblX = 0, lblY = 0, lblInit = false;

  function heroMat(boneId) {
    return new THREE.MeshStandardMaterial({ color: colorFor(boneId), roughness: MAT_BASE.roughness, metalness: 0 });
  }

  function setHeroFocus(id) {
    focusId = id; focusMeshes = [];
    Object.keys(hByBone).forEach(function (bid) {
      const isT = bid === id;
      hByBone[bid].forEach(function (p) {
        p.meshes.forEach(function (m) {
          if (!id) {
            m.material.color.setHex(m.userData.baseColor !== undefined ? m.userData.baseColor : MAT_BASE.color);
            m.material.emissive.setHex(0x000000); m.material.emissiveIntensity = 0;
            m.material.transparent = false; m.material.opacity = 1;
          } else if (isT) {
            m.material.color.copy(HL_COLOR);
            m.material.emissive.copy(HL_EMISSIVE); m.material.emissiveIntensity = 0.3;
            m.material.transparent = false; m.material.opacity = 1;
            focusMeshes.push(m);
          } else {
            m.material.color.copy(GHOST_COLOR);
            m.material.emissive.setHex(0x000000); m.material.emissiveIntensity = 0;
            m.material.transparent = true; m.material.opacity = 0.38;
          }
          m.material.needsUpdate = true;
        });
      });
    });
    if (id && BONE_INFO[id]) {
      nameEl.textContent = BONE_INFO[id].name;
      hintEl.textContent = BONE_INFO[id].hint || '';
      heroBox.classList.add('focus');
    } else {
      heroBox.classList.remove('focus');
    }
  }

  function advance(dt) {
    phaseT += dt;
    if (phase === 'assembled') {
      if (phaseT >= T_ASSEMBLED) { phase = 'exploding'; phaseT = 0; }
    } else if (phase === 'exploding') {
      if (phaseT >= T_MOVE) {
        phase = 'tour'; phaseT = 0; tourIdx = 0;
        setHeroFocus(TOUR[0]); lblInit = false;
      }
    } else if (phase === 'tour') {
      if (phaseT >= T_FOCUS) {
        phaseT = 0; tourIdx++;
        if (tourIdx >= TOUR.length) { phase = 'assembling'; setHeroFocus(null); }
        else { setHeroFocus(TOUR[tourIdx]); lblInit = false; }
      }
    } else if (phase === 'assembling') {
      if (phaseT >= T_MOVE) { phase = 'assembled'; phaseT = 0; }
    }
    const target = (phase === 'exploding' || phase === 'tour') ? 1 : 0;
    explodeF += (target - explodeF) * Math.min(1, dt * 3.4);
    if (Math.abs(target - explodeF) < 0.001) explodeF = target;
  }

  function initHero() {
    hRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    hRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    hRenderer.setClearColor(0x000000, 0);
    heroWrap.appendChild(hRenderer.domElement);

    hScene = new THREE.Scene();
    hCamera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    hCamera.position.set(0.6, 0.3, 6.2);

    hScene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a5f, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 4, 5); hScene.add(key);
    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.55);
    fill.position.set(-4, 1, -3); hScene.add(fill);

    hOuter = new THREE.Group();
    hRot = new THREE.Group();
    hScaler = new THREE.Group();
    const hFlip = new THREE.Group();
    // arterial tree seedha hai — koi flip nahi (game scene jaisa)
    hModel = new THREE.Group();
    hModel.rotation.x = -Math.PI / 2; // BP3D Z-up -> Y-up
    hFlip.add(hModel);
    hScaler.add(hFlip); hRot.add(hScaler); hOuter.add(hRot);
    hScene.add(hOuter);

    const loader = new OBJLoader();
    Object.keys(ARTERY_FILES).forEach(function (id) { hByBone[id] = []; });
    loadPieces(loader, 'models-arteries/', function (boneId, obj) {
      const meshes = [];
      obj.traverse(function (child) {
        if (child.isMesh) { child.material = heroMat(boneId); child.userData.baseColor = colorFor(boneId); meshes.push(child); }
      });
      const cbox = new THREE.Box3().setFromObject(obj);
      const piece = {
        obj: obj, boneId: boneId, meshes: meshes, localBox: cbox,
        centroid: cbox.getCenter(new THREE.Vector3()),
        dir: new THREE.Vector3(), dist: 0, phase: Math.random() * Math.PI * 2
      };
      hPieces.push(piece);
      hByBone[boneId].push(piece);
      hModel.add(obj);
    }, function () { finishHero(); });

    function finishHero() {
      if (!hPieces.length) return;
      // explode directions LOCAL (BP3D) space mein — p.localBox wohi hai
      const union = new THREE.Box3();
      hPieces.forEach(function (p) { union.union(p.localBox); });
      const centre = union.getCenter(new THREE.Vector3());
      const usize = union.getSize(new THREE.Vector3());
      hLocalH = usize.z || 1; // local space mein Z up hai (arterial tree ki lambai)
      hMaxDist = 0.0001;
      hPieces.forEach(function (p) {
        p.dir.copy(p.centroid).sub(centre);
        p.dist = p.dir.length();
        if (p.dist > hMaxDist) hMaxDist = p.dist;
        if (p.dist > 0.0001) p.dir.divideScalar(p.dist); else p.dir.set(0, 0, 1);
      });
      hOuter.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(hModel);
      const wcentre = box.getCenter(new THREE.Vector3());
      const wsize = box.getSize(new THREE.Vector3());
      const s = 2.55 / (wsize.y || 1); // skull se chhota: exploded arterial tree
      // ko frame ke andar rehne ki jagah chahiye
      hScaler.scale.setScalar(s);
      // Centre offset ROTATION group ke ANDAR (hScaler par) lagana zaroori
      // hai: arterial tree ka centre Y-axis par nahi hota (khopri ka hota hai, is
      // liye wahan ye masla kabhi dikha nahi) — offset bahar (hOuter par)
      // ho to rotation model ko ghumane ke bajaye orbit mein phaink deta
      // hai. Scaler ki position outer units mein hai: -wcentre * s.
      hOuter.position.set(0, 0, 0);
      hScaler.position.set(-wcentre.x * s, -wcentre.y * s, -wcentre.z * s);
      hClock = new THREE.Clock();
      hReady = true;
      heroResize();
      requestAnimationFrame(heroLoop);
    }

    const el = hRenderer.domElement;
    el.addEventListener('pointerdown', function (e) {
      dragging = true; idleT = 0;
      lastPX = e.clientX; lastPY = e.clientY;
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
    });
    el.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      const dx = e.clientX - lastPX, dy = e.clientY - lastPY;
      lastPX = e.clientX; lastPY = e.clientY;
      userRotY += dx * 0.009;
      userRotX = Math.max(-0.5, Math.min(0.5, userRotX + dy * 0.004));
      idleT = 0;
    });
    function endDrag() { dragging = false; idleT = 0; }
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);

    window.addEventListener('resize', heroResize);
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (en) { hVisible = en[0].isIntersecting; }, { threshold: 0.02 })
        .observe(heroBox);
    }
    heroResize();
  }

  function heroResize() {
    if (!hRenderer) return;
    const w = heroWrap.clientWidth, h = heroWrap.clientHeight;
    if (!w || !h) return;
    hRenderer.setSize(w, h);
    hCamera.aspect = w / h;
    hCamera.updateProjectionMatrix();
    svgEl.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  }

  function updateLabel(w, h) {
    if (!focusId || !hByBone[focusId] || !hByBone[focusId].length) return;
    hOuter.updateMatrixWorld(true);
    const acc = new THREE.Vector3();
    hByBone[focusId].forEach(function (p) {
      const v = p.centroid.clone();
      p.obj.localToWorld(v);
      acc.add(v);
    });
    acc.divideScalar(hByBone[focusId].length);
    acc.project(hCamera);
    const sx = (acc.x * 0.5 + 0.5) * w;
    const sy = (-acc.y * 0.5 + 0.5) * h;
    const side = sx < w / 2 ? 1 : -1;
    const hw = labelEl.offsetWidth / 2, hh = labelEl.offsetHeight / 2;
    const tx = Math.max(hw + 6, Math.min(w - hw - 6, sx + side * w * 0.17));
    const ty = Math.max(hh + 6, Math.min(h - hh - 30, sy - h * 0.12)); // neeche 30px drag-hint ke liye khali
    if (!lblInit) { lblX = tx; lblY = ty; lblInit = true; }
    lblX += (tx - lblX) * 0.12;
    lblY += (ty - lblY) * 0.12;
    labelEl.style.left = lblX + 'px';
    labelEl.style.top = lblY + 'px';
    lineEl.setAttribute('x1', sx); lineEl.setAttribute('y1', sy);
    lineEl.setAttribute('x2', lblX); lineEl.setAttribute('y2', lblY);
    dotEl.setAttribute('cx', sx); dotEl.setAttribute('cy', sy);
  }

  function heroLoop() {
    requestAnimationFrame(heroLoop);
    if (!hReady || !hVisible) return;
    const dt = Math.min(hClock.getDelta(), 0.25);
    const t = hClock.elapsedTime;

    if (!dragging) {
      idleT += dt;
      if (idleT > 0.6) {
        advance(dt);
        autoRotY += dt * (reduced ? 0.1 : 0.22) * (phase === 'tour' ? 0.55 : 1);
      }
    }

    const targetY = autoRotY + userRotY;
    hRot.rotation.y += (targetY - hRot.rotation.y) * Math.min(1, dt * 9);
    hRot.rotation.x = userRotX + (reduced ? 0 : Math.sin(t * 0.35) * 0.03);

    const D = 0.20 * hLocalH;
    const floatAmp = reduced ? 0 : (0.25 + 0.75 * explodeF);
    for (let i = 0; i < hPieces.length; i++) {
      const p = hPieces[i];
      const amp = D * (0.55 + 0.45 * (p.dist / hMaxDist)) * explodeF;
      p.obj.position.copy(p.dir).multiplyScalar(amp);
      p.obj.position.z += Math.sin(t * 0.9 + p.phase) * 0.016 * hLocalH * floatAmp;
      p.obj.position.x += Math.cos(t * 0.7 + p.phase * 1.7) * 0.009 * hLocalH * floatAmp;
    }

    if (focusId) {
      const pulse = 0.26 + 0.13 * (0.5 + 0.5 * Math.sin(t * 3.2));
      for (let i = 0; i < focusMeshes.length; i++) focusMeshes[i].material.emissiveIntensity = pulse;
    }

    hRenderer.render(hScene, hCamera);
    updateLabel(heroWrap.clientWidth, heroWrap.clientHeight);
  }

  window.__AA = function () {
    let aortaWorld = null, aortaNDC = null, modelBox = null;
    try {
      if (hByBone['aorta'] && hByBone['aorta'].length) {
        hOuter.updateMatrixWorld(true);
        const v = hByBone['aorta'][0].centroid.clone();
        hByBone['aorta'][0].obj.localToWorld(v);
        aortaWorld = [v.x, v.y, v.z];
        const p = v.clone().project(hCamera);
        aortaNDC = [p.x, p.y, p.z];
      }
      if (hModel) {
        const b = new THREE.Box3().setFromObject(hModel);
        const c = b.getCenter(new THREE.Vector3());
        modelBox = [c.x, c.y, c.z];
      }
    } catch (e) { aortaWorld = 'err:' + e.message; }
    return {
      ready: hReady, pieces: hPieces.length, phase: phase, focus: focusId,
      outerPos: hOuter ? [hOuter.position.x, hOuter.position.y, hOuter.position.z] : null,
      scale: hScaler ? hScaler.scale.x : null,
      rotY: hRot ? hRot.rotation.y : null,
      camPos: hCamera ? [hCamera.position.x, hCamera.position.y, hCamera.position.z] : null,
      visible: hVisible, aortaWorld: aortaWorld, aortaNDC: aortaNDC, modelBoxC: modelBox,
      modelRotX: hModel ? hModel.rotation.x : null,
      modelParent: hModel && hModel.parent ? (hModel.parent === hScaler ? 'scaler' : 'other') : null,
      scalerParent: hScaler && hScaler.parent ? (hScaler.parent === hRot ? 'rot' : 'other') : null,
      rotParent: hRot && hRot.parent ? (hRot.parent === hOuter ? 'outer' : 'other') : null,
      outerParentIsScene: hOuter ? (hOuter.parent === hScene) : null,
      sceneChildren: hScene ? hScene.children.length : null
    };
  };

  // lazy init — hero screen par aaye tab (pehla paint halka rahe)
  if (window.IntersectionObserver) {
    const hio = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { hio.disconnect(); initHero(); }
    }, { rootMargin: '120px' });
    hio.observe(heroBox);
    setTimeout(function () { if (!hRenderer) { hio.disconnect(); initHero(); } }, 4000);
  } else {
    initHero();
  }
})();
