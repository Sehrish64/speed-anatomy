// Speed Anatomy MVP — 3D mode (Three.js, vendored locally — works offline)
// Real per-bone skull meshes from BodyParts3D (DBCLS, Japan), CC BY-SA 2.1 Japan.
// Touch: one finger rotate, pinch zoom (OrbitControls).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

// bone id (same ids as data.js / 2D SVG) -> OBJ files in models/
const BONE_FILES = {
  frontal:   ['frontal.obj'],
  parietal:  ['parietal-r.obj', 'parietal-l.obj'],
  temporal:  ['temporal-r.obj', 'temporal-l.obj'],
  occipital: ['occipital.obj'],
  sphenoid:  ['sphenoid.obj'],
  ethmoid:   ['ethmoid.obj'],
  nasal:     ['nasal-r.obj', 'nasal-l.obj'],
  lacrimal:  ['lacrimal-r.obj', 'lacrimal-l.obj'],
  zygomatic: ['zygomatic-r.obj', 'zygomatic-l.obj'],
  maxilla:   ['maxilla-r.obj', 'maxilla-l.obj'],
  mandible:  ['mandible.obj']
};

const wrap = document.getElementById('gl');
const loadingEl = document.getElementById('glLoading');

let started = false;       // scene built
let active = false;        // 3D mode currently visible
let renderer, scene, camera, controls, clock;
let boneMeshes = {};       // boneId -> [Mesh]
let currentBone = null;
let rafId = null;
let modelScaler = null;    // set in finishLoad — used for the win "pop"
let baseScale = 1;
let popT = 0;              // 1 -> 0 decay after a correct answer
let prevT = 0;
let sparkPts = null, sparkVel = null, sparkLife = 0;
const viewLabelEl = document.getElementById('viewLabel');
let lastViewLabel = '';

const MAT_BASE = { color: 0xf6f0e0, roughness: 0.62, metalness: 0.0 }; // warm white bone (was brownish 0x8a7a68)
const HL_COLOR = new THREE.Color(0xffd21f);       // bright yellow — the target bone (Sehrish: highlighted part yellow)
const HL_EMISSIVE = new THREE.Color(0xffd21f);
const GHOST_COLOR = new THREE.Color(0xa99c82);    // pale warm ghost for the rest, so the whole skull reads whiter

function makeMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAT_BASE.color, roughness: MAT_BASE.roughness, metalness: MAT_BASE.metalness
  });
}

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
  renderer.setClearColor(0x000000, 0); // transparent — skull floats on the page's dark stage
  wrap.appendChild(renderer.domElement);

  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(1.4, 0.7, 5.2);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a5f, 0.95));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 4, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.55);
  fill.position.set(-4, 1, -3);
  scene.add(fill);

  // Touch controls — THE core feature: 1 finger rotate, 2 finger pinch zoom.
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 2.2;
  controls.maxDistance = 9;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  controls.target.set(0, 0, 0);
  controls.autoRotateSpeed = 0.9; // home demo: ahista khud ghumti hui khopri
  controls.autoRotate = !!window.SA_DEMO_ACTIVE; // app.js pehle chala ho to flag se sync

  clock = new THREE.Clock();

  // Load all per-bone OBJs (they share one BodyParts3D coordinate space,
  // so they assemble into a complete skull by themselves).
  const loader = new OBJLoader();
  const outer = new THREE.Group();   // recentre offset
  const scaler = new THREE.Group();  // uniform scale
  const model = new THREE.Group();   // Z-up (BP3D) -> Y-up (Three)
  model.rotation.x = -Math.PI / 2;
  scaler.add(model);
  outer.add(scaler);
  scene.add(outer);

  const ids = Object.keys(BONE_FILES);
  let total = 0, done = 0;
  ids.forEach(function (id) { total += BONE_FILES[id].length; });

  let failed = 0;
  ids.forEach(function (boneId) {
    boneMeshes[boneId] = [];
    BONE_FILES[boneId].forEach(function (file) {
      loader.load('models/' + file,
        function (obj) {
          obj.traverse(function (child) {
            if (child.isMesh) {
              child.material = makeMaterial();
              boneMeshes[boneId].push(child);
            }
          });
          model.add(obj);
          done++;
          loadingEl.textContent = '3D khopri load ho rahi hai… ' + done + '/' + total;
          if (done + failed === total) finishLoad(model, outer, scaler);
        },
        undefined,
        function () {
          failed++; done++;
          if (done + failed === total) finishLoad(model, outer, scaler);
        });
    });
  });

  function finishLoad(model, outer, scaler) {
    if (failed > 0) {
      loadingEl.textContent = 'Kuch 3D files load nahi huin (' + failed + '). Internet/file check karo.';
    } else {
      loadingEl.style.display = 'none';
    }
    // centre + scale to fit view
    outer.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const s = 3.4 / size.y; // skull height -> 3.4 units
    scaler.scale.setScalar(s);
    modelScaler = scaler; baseScale = s;
    initSparks();
    outer.position.set(-center.x * s, -center.y * s, -center.z * s);
    // apply current quiz bone highlight
    const cur = (window.SA_getCurrentBone && window.SA_getCurrentBone()) || currentBone;
    if (cur) setBone(cur);
    resize();
  }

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

// ---- win celebration: sparkle burst on the solved bone + a little pop ----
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
window.addEventListener('sa:correct', function (e) {
  if (e.detail && e.detail.id) burst(e.detail.id);
});

function loop() {
  if (!active) { rafId = null; return; }
  rafId = requestAnimationFrame(loop);
  const t = clock.getElapsedTime();
  const dt = Math.min(t - prevT, 0.05); prevT = t;
  if (currentBone && boneMeshes[currentBone]) {
    // subtle yellow breathing glow (+ flash while the pop runs)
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
      sparkVel[i + 1] -= 0.55 * dt; // gentle gravity
    }
    sparkPts.geometry.attributes.position.needsUpdate = true;
    sparkPts.material.opacity = sparkLife * 0.95;
    if (sparkLife <= 0) sparkPts.visible = false;
  }
  // view label follows the camera (front / side / back)
  if (controls && viewLabelEl) {
    const deg = (controls.getAzimuthalAngle() * 180 / Math.PI % 360 + 360) % 360;
    const lbl = (deg < 40 || deg > 320) ? 'front view' : (deg < 140 ? 'side view' : (deg < 220 ? 'back view' : 'side view'));
    if (lbl !== lastViewLabel) { lastViewLabel = lbl; viewLabelEl.textContent = 'Skull · ' + lbl; }
  }
  controls.update();
  renderer.render(scene, camera);
}

// public API used by the mode toggle in index.html
window.SA3D = {
  show: function () {
    init();
    active = true;
    if (controls) controls.autoRotate = !!window.SA_DEMO_ACTIVE;
    resize();
    const cur = (window.SA_getCurrentBone && window.SA_getCurrentBone()) || currentBone;
    if (cur) setBone(cur);
    if (!rafId) { clock && (clock = new THREE.Clock()); loop(); }
  },
  hide: function () { active = false; }
};

// quiz engine (app.js) announces every new bone
window.addEventListener('sa:bone', function (e) {
  if (e.detail && e.detail.id) {
    currentBone = e.detail.id;
    if (started) setBone(currentBone);
  }
});

// home demo (app.js): jab tak demo on hai, khopri ahista khud ghoomti hai —
// front se side profile tak. User ke tap par demo band, autoRotate bhi band.
let demoMode = false;
window.addEventListener('sa:demo', function (e) {
  demoMode = !!(e.detail && e.detail.active);
  if (controls) {
    controls.autoRotate = demoMode;
    if (demoMode && controls.setAzimuthalAngle) controls.setAzimuthalAngle(0.35);
  }
});

// 3D is the default mode in the restyled UI, lekin pehla paint halka
// rakhne ke liye scene tabhi start hota hai jab stage pehli baar screen
// ke paas aaye — ya jab koi SA3D.show() khud bula le (mode toggle / KBC
// quiz dono wahi istemal karte hain, init wahan pehle se idempotent hai).
(function lazyShow() {
  const s3 = document.getElementById('stage3d');
  if (!s3 || s3.hidden) return;
  if (!window.IntersectionObserver) { window.SA3D.show(); return; }
  const io = new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) { io.disconnect(); window.SA3D.show(); }
  }, { rootMargin: '240px' });
  io.observe(s3);
})();

// =====================================================================
// HERO SHOW — home hero mein LIVE exploded skull. Ye koi VIDEO nahi hai:
// wahi asal 17 BodyParts3D pieces, real-time three.js scene, Play button
// ke upar. Aur ye hamesha KHAMOSH hai — is section mein koi sound call
// nahi hota (app.js ka global click handler bhi #heroShow ko skip karta
// hai). Cycle: khopri assembled ghoomti hai -> haddiyan phailti hain
// (exploded view, halki float) -> ek ek haddi YELLOW highlight + label
// line ke saath focus hoti hai -> sab wapas jud jati hain, loop repeat.
// INTERACTIVE: user canvas ko pakre to auto-animation wahin tham jati
// hai (timeline + rotation dono ruk jate hain); chhorne ke thodi der
// baad show khud dobara chal parta hai.
// =====================================================================
(function heroShow() {
  const heroWrap = document.getElementById('heroGl');
  const heroBox = document.getElementById('heroShow');
  if (!heroWrap || !heroBox) return;
  const labelEl = document.getElementById('heroLabel');
  const nameEl = document.getElementById('heroBoneName');
  const hintEl = document.getElementById('heroBoneHint');
  const svgEl = document.getElementById('heroSvg');
  const lineEl = document.getElementById('heroLine');
  const dotEl = document.getElementById('heroDot');

  const BONE_INFO = {};
  if (typeof BONES !== 'undefined') BONES.forEach(function (b) { BONE_INFO[b.id] = b; });
  // focus tour — bari, pehchan-wali haddiyan pehle
  const TOUR = ['frontal', 'parietal', 'temporal', 'zygomatic', 'maxilla',
    'mandible', 'nasal', 'occipital', 'sphenoid', 'ethmoid', 'lacrimal'];
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let hRenderer, hScene, hCamera, hClock;
  let hOuter, hRot, hScaler, hModel;
  let hPieces = [];        // {obj, boneId, dir, dist, phase, centroid, meshes}
  let hByBone = {};        // boneId -> [piece]
  let hReady = false, hVisible = true;
  let hLocalH = 1, hMaxDist = 1;

  // timeline
  const T_ASSEMBLED = 2.8, T_MOVE = 1.6, T_FOCUS = 2.3;
  let phase = 'assembled', phaseT = 0, tourIdx = -1;
  let explodeF = 0, focusId = null, focusMeshes = [];

  // rotation: auto + user drag (user jeet-ta hai)
  let autoRotY = 0.5, userRotY = 0, userRotX = 0;
  let dragging = false, lastPX = 0, lastPY = 0, idleT = 99;

  // label smoothing
  let lblX = 0, lblY = 0, lblInit = false;

  function heroMat() {
    return new THREE.MeshStandardMaterial({ color: 0xf6f0e0, roughness: 0.62, metalness: 0 });
  }

  function setHeroFocus(id) {
    focusId = id; focusMeshes = [];
    Object.keys(hByBone).forEach(function (bid) {
      const isT = bid === id;
      hByBone[bid].forEach(function (p) {
        p.meshes.forEach(function (m) {
          if (!id) {
            m.material.color.setHex(0xf6f0e0);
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
    hCamera.position.set(0.7, 0.4, 5.6);

    hScene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a5f, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 4, 5); hScene.add(key);
    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.55);
    fill.position.set(-4, 1, -3); hScene.add(fill);

    hOuter = new THREE.Group();
    hRot = new THREE.Group();
    hScaler = new THREE.Group();
    hModel = new THREE.Group();
    hModel.rotation.x = -Math.PI / 2; // BP3D Z-up -> Y-up (game scene jaisa)
    hScaler.add(hModel); hRot.add(hScaler); hOuter.add(hRot);
    hScene.add(hOuter);

    const loader = new OBJLoader();
    const ids = Object.keys(BONE_FILES);
    let total = 0, done = 0, failed = 0;
    ids.forEach(function (id) { total += BONE_FILES[id].length; hByBone[id] = []; });

    function pieceDone() {
      done++;
      if (done + failed >= total) finishHero();
    }
    ids.forEach(function (boneId) {
      BONE_FILES[boneId].forEach(function (file) {
        function onObj(obj) {
          const meshes = [];
          obj.traverse(function (child) {
            if (child.isMesh) { child.material = heroMat(); meshes.push(child); }
          });
          const cbox = new THREE.Box3().setFromObject(obj); // parentless = local (shared BP3D space)
          const piece = {
            obj: obj, boneId: boneId, meshes: meshes,
            centroid: cbox.getCenter(new THREE.Vector3()),
            dir: new THREE.Vector3(), dist: 0, phase: Math.random() * Math.PI * 2
          };
          hPieces.push(piece);
          hByBone[boneId].push(piece);
          hModel.add(obj);
          pieceDone();
        }
        if (window.SA_MODELS && window.SA_MODELS[file]) {
          try { onObj(loader.parse(window.SA_MODELS[file])); }
          catch (e) { failed++; pieceDone(); }
        } else {
          loader.load('models/' + file, onObj, undefined, function () { failed++; pieceDone(); });
        }
      });
    });

    function finishHero() {
      if (!hPieces.length) return;
      // poori khopri ka local box -> centre, height, explode distances
      const union = new THREE.Box3();
      hPieces.forEach(function (p) { union.union(new THREE.Box3().setFromObject(p.obj)); });
      const centre = union.getCenter(new THREE.Vector3());
      const usize = union.getSize(new THREE.Vector3());
      hLocalH = usize.z || 1; // local space mein Z up hai
      hMaxDist = 0.0001;
      hPieces.forEach(function (p) {
        p.dir.copy(p.centroid).sub(centre);
        p.dist = p.dir.length();
        if (p.dist > hMaxDist) hMaxDist = p.dist;
        if (p.dist > 0.0001) p.dir.divideScalar(p.dist); else p.dir.set(0, 0, 1);
      });
      // centre + scale (game scene wala tareeqa)
      hOuter.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(hModel);
      const wcentre = box.getCenter(new THREE.Vector3());
      const wsize = box.getSize(new THREE.Vector3());
      const s = 3.3 / (wsize.y || 1);
      hScaler.scale.setScalar(s);
      hOuter.position.set(-wcentre.x * s, -wcentre.y * s, -wcentre.z * s);
      hClock = new THREE.Clock();
      hReady = true;
      heroResize();
      requestAnimationFrame(heroLoop);
    }

    // ---- drag: user pakre to show us ke haath mein ----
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

  const tmpV = new THREE.Vector3();
  function updateLabel(w, h) {
    if (!focusId || !hByBone[focusId] || !hByBone[focusId].length) return;
    hOuter.updateMatrixWorld(true);
    tmpV.set(0, 0, 0);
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
    // label haddi se bahar ki taraf; clamp label ki ASAL chaudai/unchai
    // ke hisaab se taake box kabhi kinare se bahar na jaye
    const side = sx < w / 2 ? 1 : -1;
    const hw = labelEl.offsetWidth / 2, hh = labelEl.offsetHeight / 2;
    const tx = Math.max(hw + 6, Math.min(w - hw - 6, sx + side * w * 0.17));
    const ty = Math.max(hh + 6, Math.min(h - hh - 6, sy - h * 0.12));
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
    // cap 0.25: slow devices par bhi timeline asal waqt par chale
    // (0.05 cap software-render mein show ko slow-motion bana deta tha)
    const dt = Math.min(hClock.getDelta(), 0.25);
    const t = hClock.elapsedTime;

    // user pakre hue ho ya abhi chhora ho -> timeline wahin ruki rehti hai
    if (!dragging) {
      idleT += dt;
      if (idleT > 0.6) {
        advance(dt);
        autoRotY += dt * (reduced ? 0.1 : 0.22) * (phase === 'tour' ? 0.55 : 1);
      }
    }

    // rotation: user ka offset + auto, naram follow ke saath
    const targetY = autoRotY + userRotY;
    hRot.rotation.y += (targetY - hRot.rotation.y) * Math.min(1, dt * 9);
    hRot.rotation.x = userRotX + (reduced ? 0 : Math.sin(t * 0.35) * 0.03);

    // exploded positions + halki float
    const D = 0.36 * hLocalH;
    const floatAmp = reduced ? 0 : (0.25 + 0.75 * explodeF);
    for (let i = 0; i < hPieces.length; i++) {
      const p = hPieces[i];
      const amp = D * (0.55 + 0.45 * (p.dist / hMaxDist)) * explodeF;
      p.obj.position.copy(p.dir).multiplyScalar(amp);
      p.obj.position.z += Math.sin(t * 0.9 + p.phase) * 0.016 * hLocalH * floatAmp;
      p.obj.position.x += Math.cos(t * 0.7 + p.phase * 1.7) * 0.009 * hLocalH * floatAmp;
    }

    // focus haddi ki saans leti hui yellow chamak
    if (focusId) {
      const pulse = 0.26 + 0.13 * (0.5 + 0.5 * Math.sin(t * 3.2));
      for (let i = 0; i < focusMeshes.length; i++) focusMeshes[i].material.emissiveIntensity = pulse;
    }

    hRenderer.render(hScene, hCamera);
    updateLabel(heroWrap.clientWidth, heroWrap.clientHeight);
  }

  // Hero show bhi lazy hai: pehla paint halka rahe, is liye init tab jab
  // hero screen par aaye (home par ye foran hota hai — bas pehle paint ke
  // baad wale frame mein). Safety timer har soorat mein init kar dega.
  if (window.IntersectionObserver) {
    const hio = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { hio.disconnect(); initHero(); }
    }, { rootMargin: '120px' });
    hio.observe(heroBox);
    setTimeout(function () { if (!hRenderer) { hio.disconnect(); initHero(); } }, 2500);
  } else {
    initHero();
  }
})();
