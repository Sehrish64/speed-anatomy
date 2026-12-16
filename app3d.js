// Speed Anatomy MVP — 3D mode (Three.js, vendored locally — works offline)
// Real per-bone skull meshes from BodyParts3D (DBCLS, Japan), CC BY-SA 2.1 Japan.
// Touch: one finger rotate, pinch zoom (OrbitControls).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader, preloadSection } from './glb-loader.js';
import { HERO_EXTRA } from './hero-registry.js';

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

// WebGL na mile (Brave Shields ki fingerprinting protection, kisi app ke
// andar wala webview, ya GPU context loss) to viewer khaamoshi se hamesha
// ke liye "load ho rahi hai…" par na atka rahe — pehle check karo, fail
// ho to saaf Roman Urdu paighaam dikhao.
const WEBGL_FALLBACK_MSG = '3D is browser mein band hai — page ko Chrome mein kholein, ya Brave Shields mein fingerprinting allow karein';
function webglOK() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; }
}
function makeRenderer() {
  if (!webglOK()) return null;
  try { return new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
}
function showWebglFallback(box) {
  if (!box) return;
  let el = box.querySelector('.sa-webgl-fallback');
  if (!el) {
    el = document.createElement('div');
    el.className = 'sa-webgl-fallback';
    el.style.cssText = 'position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;text-align:center;padding:18px;color:#f3ead8;font-weight:700;font-size:.95rem;line-height:1.55;pointer-events:none;';
    if (window.getComputedStyle(box).position === 'static') box.style.position = 'relative';
    box.appendChild(el);
  }
  el.textContent = WEBGL_FALLBACK_MSG;
}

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

  renderer = makeRenderer();
  if (!renderer) {
    started = false; // mode toggle dobara try kar sake
    if (loadingEl) loadingEl.textContent = WEBGL_FALLBACK_MSG;
    return;
  }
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
    if (!renderer) return; // WebGL band — fallback paighaam lag chuka, loop mat chalao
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
// HERO SHOW — home hero mein LIVE 3D show. Ye koi VIDEO nahi hai:
// asal BodyParts3D pieces, real-time three.js scene, Play button ke
// upar. Aur ye hamesha KHAMOSH hai — is section mein koi sound call
// nahi hota (app.js ka global click handler bhi #heroShow ko skip karta
// hai). Cycle: part assembled ghoomta hai -> pieces phailte hain
// (exploded view, halki float) -> ek ek hissa YELLOW highlight + label
// line ke saath focus hota hai -> sab wapas jud jate hain, loop repeat.
// INTERACTIVE: user canvas ko pakre to auto-animation wahin tham jati
// hai (timeline + rotation dono ruk jate hain); chhorne ke thodi der
// baad show khud dobara chal parta hai.
//
// VIEWER SWITCHER (Sehrish, Dec 2026): upar wale panel (strip) ke har
// part ka click ISI viewer mein part badal deta hai — koi page change
// nahi. Naya part jab bhi bane, use bas HERO_PARTS mein ek entry de
// kar strip mein data-hero-part="<key>" wala button lagana hai —
// switcher khud sambhal lega. (Standing rule: "Jo jo bante jayen,
// usko isi panel mein add karte jana.")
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

  // ---- part registry: id -> files, labels, focus tour, orientation ----
  const HAND_FILES_HERO = {
    'scaphoid': ['scaphoid.obj'], 'lunate': ['lunate.obj'],
    'triquetrum': ['triquetrum.obj'], 'pisiform': ['pisiform.obj'],
    'trapezium': ['trapezium.obj'], 'trapezoid': ['trapezoid.obj'],
    'capitate': ['capitate.obj'], 'hamate': ['hamate.obj'],
    'metacarpal-1': ['metacarpal-1.obj'], 'metacarpal-2': ['metacarpal-2.obj'],
    'metacarpal-3': ['metacarpal-3.obj'], 'metacarpal-4': ['metacarpal-4.obj'],
    'metacarpal-5': ['metacarpal-5.obj'],
    'proximal-thumb': ['proximal-thumb.obj'], 'proximal-index': ['proximal-index.obj'],
    'proximal-middle': ['proximal-middle.obj'], 'proximal-ring': ['proximal-ring.obj'],
    'proximal-little': ['proximal-little.obj'],
    'middle-index': ['middle-index.obj'], 'middle-middle': ['middle-middle.obj'],
    'middle-ring': ['middle-ring.obj'], 'middle-little': ['middle-little.obj'],
    'distal-thumb': ['distal-thumb.obj'], 'distal-index': ['distal-index.obj'],
    'distal-middle': ['distal-middle.obj'], 'distal-ring': ['distal-ring.obj'],
    'distal-little': ['distal-little.obj']
  };
  const CAGE_FILES_HERO = {
    'rib-1': ['rib-1-r.obj', 'rib-1-l.obj'], 'rib-2': ['rib-2-r.obj', 'rib-2-l.obj'],
    'rib-3': ['rib-3-r.obj', 'rib-3-l.obj'], 'rib-4': ['rib-4-r.obj', 'rib-4-l.obj'],
    'rib-5': ['rib-5-r.obj', 'rib-5-l.obj'], 'rib-6': ['rib-6-r.obj', 'rib-6-l.obj'],
    'rib-7': ['rib-7-r.obj', 'rib-7-l.obj'], 'rib-8': ['rib-8-r.obj', 'rib-8-l.obj'],
    'rib-9': ['rib-9-r.obj', 'rib-9-l.obj'], 'rib-10': ['rib-10-r.obj', 'rib-10-l.obj'],
    'rib-11': ['rib-11-r.obj', 'rib-11-l.obj'], 'rib-12': ['rib-12-r.obj', 'rib-12-l.obj'],
    'sternum': ['sternum-manubrium.obj', 'sternum-body.obj', 'sternum-xiphoid.obj'],
    'thoracic-1': ['thoracic-1.obj'], 'thoracic-2': ['thoracic-2.obj'],
    'thoracic-3': ['thoracic-3.obj'], 'thoracic-4': ['thoracic-4.obj'],
    'thoracic-5': ['thoracic-5.obj'], 'thoracic-6': ['thoracic-6.obj'],
    'thoracic-7': ['thoracic-7.obj'], 'thoracic-8': ['thoracic-8.obj'],
    'thoracic-9': ['thoracic-9.obj'], 'thoracic-10': ['thoracic-10.obj'],
    'thoracic-11': ['thoracic-11.obj'], 'thoracic-12': ['thoracic-12.obj']
  };
  function infoMap(list) {
    const m = {};
    if (typeof list !== 'undefined' && list) list.forEach(function (b) { m[b.id] = b; });
    return m;
  }
  const HERO_PARTS = {
    skull: {
      dir: 'models', files: BONE_FILES, flip: false, fit: 3.05, explodeF: 0.36,
      info: infoMap(typeof BONES !== 'undefined' ? BONES : null),
      tour: ['frontal', 'parietal', 'temporal', 'zygomatic', 'maxilla',
        'mandible', 'nasal', 'occipital', 'sphenoid', 'ethmoid', 'lacrimal']
    },
    hand: {
      dir: 'models-hand', files: HAND_FILES_HERO, flip: true,
      info: infoMap(typeof HAND_BONES !== 'undefined' ? HAND_BONES : null),
      tour: ['scaphoid', 'capitate', 'metacarpal-3', 'proximal-thumb',
        'hamate', 'distal-middle', 'pisiform', 'trapezium']
    },
    cage: {
      dir: 'models-cage', files: CAGE_FILES_HERO, flip: true,
      info: infoMap(typeof CAGE_BONES !== 'undefined' ? CAGE_BONES : null),
      tour: ['sternum', 'rib-1', 'rib-4', 'rib-7', 'rib-10', 'rib-12',
        'thoracic-1', 'thoracic-6', 'thoracic-12']
    }
  };
  // baqi tamam LIVE sections (heart, brain, nerves, muscles, arteries)
  // hero-registry.js se aate hain — wo har section ke apne data files se
  // generated hai. Naya section live ho to registry mein entry aa jayegi
  // aur wo khud panel + switcher mein shamil ho jayega.
  Object.keys(HERO_EXTRA).forEach(function (k) {
    if (k !== 'cage_order_note' && !HERO_PARTS[k]) HERO_PARTS[k] = HERO_EXTRA[k];
  });
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let hRenderer, hScene, hCamera, hClock;
  let hOuter, hRot, hScaler;
  let hPieces = [];        // active part ke pieces
  let hByBone = {};        // active part: boneId -> [piece]
  let hReady = false, hVisible = true;
  let hLocalH = 1, hMaxDist = 1;
  let activeKey = null;
  let activeExplode = 1;   // nerves jaise parts ke liye 0 (markers jagah par rehte hain)
  let activeExplodeF = 0.36; // explode distance factor: skull 0.36, baqi sections 0.20
  let PART_INFO = {}, TOUR = [];
  const parts = {};        // key -> {group, model, pieces, byBone, localH, maxDist, scale, pos, ready, loading}

  // timeline
  const T_ASSEMBLED = 2.8, T_MOVE = 1.6, T_FOCUS = 2.3;
  let phase = 'assembled', phaseT = 0, tourIdx = -1;
  let explodeF = 0, focusId = null, focusMeshes = [], focusMarkerObjs = [];
  let focusHold = false; // topic search (topic.js) ek structure ko focus par rok sakta hai

  // rotation: auto + user drag (user jeet-ta hai)
  let autoRotY = 0.5, userRotY = 0, userRotX = 0;
  let dragging = false, lastPX = 0, lastPY = 0, idleT = 99;

  // label smoothing
  let lblX = 0, lblY = 0, lblInit = false;

  // Panel ke ASAL rang — har section ke apne *3d.js ke PART_COLORS se liye
  // gaye hain. Ek hi flat rang NAHI: har andar ki structure ka apna natural
  // rang hai — dil ki sharyanein garam laal, ragein (vena cava / pulmonary)
  // neeli, chambers gehre laal-bhoore ke alag shades, valves halke gore;
  // dimagh ke lobes halke mukhtalif gulaabi-bhoore, white matter sab se
  // halka, brainstem/cerebellum zara gehre. Jo part is list mein nahi
  // (skull / hand / cage) wo haddi wala ivory (0xf6f0e0) rehta hai.
  const PANEL_COLORS = {
    heart: { base: 0xaa2c31, rough: 0.58, map: {
      'right-atrium': 0xa52a30, 'left-atrium': 0xb03138,
      'right-ventricle': 0xa3272d, 'left-ventricle': 0xb23439,
      'aorta': 0xc23a2e, 'pulmonary-trunk': 0x6673a8,
      'superior-vena-cava': 0x5d6cae, 'inferior-vena-cava': 0x5d6cae,
      'tricuspid-valve': 0xd6c2a0, 'mitral-valve': 0xd6c2a0,
      'aortic-valve': 0xd6c2a0, 'pulmonary-valve': 0xd6c2a0 } },
    brain: { base: 0xd9a08c, rough: 0.6, map: {
      'frontal-lobe': 0xdaa48e, 'parietal-lobe': 0xd69e88,
      'temporal-lobe': 0xdba78f, 'occipital-lobe': 0xd29a84,
      'limbic-lobe': 0xcd937c, 'insula': 0xc98f76,
      'white-matter': 0xe6c3ab, 'hypothalamus': 0xc98a70,
      'midbrain': 0xcf9a80, 'pons': 0xcf9a80, 'medulla-oblongata': 0xcf9a80,
      'cerebellum': 0xd09a7e } },
    arteries: { base: 0xbf2f2c, rough: 0.5, map: {
      'aorta': 0xc93a30, 'pulmonary': 0x6673a8 } },
    muscles: { base: 0x8f2f27, rough: 0.58, map: { 'platysma': 0x9a362c } },
    // shoulder: haddiyan ivory, deltoid zara roshan laal, baqi cuff
    // muscles gehre laal (apne *3d.js PART_COLORS se).
    shoulder: { base: 0x8f2f27, rough: 0.62, map: {
      'clavicle': 0xf6f0e0, 'scapula': 0xf6f0e0, 'humerus': 0xf6f0e0,
      'deltoid': 0xa83a30 } },
    // arm: haddi ivory, biceps zara roshan, brachialis zara gehra.
    arm: { base: 0x8f2f27, rough: 0.62, map: {
      'humerus': 0xf6f0e0, 'biceps-brachii': 0x9a362c,
      'brachialis': 0x7e2a22 } },
    // elbow: teeno haddiyan ivory, anconeus gehra laal (apne *3d.js
    // PART_COLORS se).
    elbow: { base: 0x8f2f27, rough: 0.62, map: {
      'humerus': 0xf6f0e0, 'radius': 0xf6f0e0, 'ulna': 0xf6f0e0 } },
    // forearm: haddiyan ivory, membrane halki tan, muscles gehre laal,
    // radial artery roshan laal (apne forearm3d.js PART_COLORS se).
    forearm: { base: 0x8f2f27, rough: 0.62, map: {
      'radius': 0xf6f0e0, 'ulna': 0xf6f0e0, 'interosseous-membrane': 0xd6c2a0,
      'pronator-teres': 0x9a362c, 'flexor-digitorum-superficialis': 0xa83a30,
      'flexor-pollicis-longus': 0x7e2a22, 'brachioradialis': 0x9a362c,
      'radial-artery': 0xc23a2e } },
    // wrist: saari carpals + radius/ulna ivory.
    wrist: { base: 0xf6f0e0, rough: 0.62, map: {} },
    // hip: teeno haddiyan ivory shades (apne hip3d.js PART_COLORS se).
    hip: { base: 0xf6f0e0, rough: 0.62, map: {
      'hip-bone': 0xf6f0e0, 'femur': 0xefe3c8, 'sacrum': 0xe8dcc0 } },
    // thigh: femur ivory, muscles gehre laal shades, femoral artery roshan.
    thigh: { base: 0x8f2f27, rough: 0.62, map: {
      'femur-shaft': 0xf6f0e0, 'rectus-femoris': 0xa83a30,
      'vastus-lateralis': 0x9a362c, 'sartorius': 0xb04438,
      'biceps-femoris': 0x7e2a22, 'femoral-artery': 0xc23a2e } },
    // knee: haddiyan ivory shades, quadriceps laal, popliteal artery roshan.
    knee: { base: 0xf6f0e0, rough: 0.62, map: {
      'femur-distal': 0xf6f0e0, 'tibia-proximal': 0xefe3c8,
      'fibula-proximal': 0xe8dcc0, 'quadriceps': 0xa83a30,
      'patella': 0xf2e8d2, 'popliteal-artery': 0xc23a2e } },
    // leg: haddiyan ivory, pindli muscles gehre laal, artery roshan.
    leg: { base: 0x8f2f27, rough: 0.62, map: {
      'tibia': 0xf6f0e0, 'fibula': 0xefe3c8, 'gastrocnemius': 0xa83a30,
      'soleus': 0x8f2f27, 'tibialis-anterior': 0x9a362c,
      'anterior-tibial-artery': 0xc23a2e } },
    // ankle: haddiyan ivory, Achilles tan, tendons laal-bhoore, artery roshan.
    ankle: { base: 0xf6f0e0, rough: 0.62, map: {
      'tibia-distal': 0xf6f0e0, 'fibula-distal': 0xefe3c8, 'talus': 0xf2e8d2,
      'calcaneus': 0xe8dcc0, 'achilles-tendon': 0xd6c2a0,
      'tibialis-posterior-tendon': 0x9a362c, 'peroneal-tendons': 0x84302a,
      'flexor-hallucis-longus': 0x8f2f27, 'dorsalis-pedis-artery': 0xc23a2e } },
    // foot: saari haddiyan ivory shades.
    foot: { base: 0xf6f0e0, rough: 0.62, map: {
      'calcaneus-foot': 0xe8dcc0, 'talus-foot': 0xf2e8d2,
      'cuboid': 0xefe3c8, 'metatarsals': 0xefe3c8, 'sesamoids-foot': 0xe8dcc0 } },
    // nerves ka __ctx = brainstem + cerebellum — dimagh ke neeche wale
    // rang (gulaabi-bhoora); peele markers is par baithte hain.
    nerves: { base: 0xcf9a80, rough: 0.6, map: {} }
  };
  function panelColorFor(key, boneId) {
    const c = PANEL_COLORS[key];
    if (!c) return 0xf6f0e0;
    return c.map[boneId] !== undefined ? c.map[boneId] : c.base;
  }

  function heroMat(key, boneId) {
    const c = PANEL_COLORS[key];
    return new THREE.MeshStandardMaterial({
      color: panelColorFor(key, boneId),
      roughness: c ? c.rough : 0.62, metalness: 0
    });
  }

  function setHeroFocus(id) {
    focusId = id; focusMeshes = []; focusMarkerObjs = [];
    Object.keys(hByBone).forEach(function (bid) {
      const isT = bid === id;
      hByBone[bid].forEach(function (p) {
        if (p.marker) {
          // Cranial Nerve markers: SELECTED nerve har haal mein WAZEH
          // alag dikhna chahiye (Sehrish ki shikayat: sab peele gole ek
          // jaise lagte thay, chuna hua khara nahi hota tha). Is liye:
          // selected = bara (1.6x, pulse ke saath) + SAFED rang + tez
          // peeli emissive chamak + safed halo; baqi markers = chhote
          // (0.78x) + halke gehre peele + aadhe ghayab (opacity .5).
          // Koi focus na ho to sab barabar chamkeele peele (purana hal).
          const halo = p.obj.getObjectByName('saHalo');
          p.meshes.forEach(function (m) {
            if (!id) {
              p.obj.scale.setScalar(1);
              if (halo) halo.visible = false;
              m.material.color.setHex(0xffd21f);
              m.material.emissive.setHex(0x000000); m.material.emissiveIntensity = 0;
              m.material.transparent = false; m.material.opacity = 1;
            } else if (isT) {
              p.obj.scale.setScalar(1.6);
              if (halo) halo.visible = true;
              m.material.color.setHex(0xffffff);
              m.material.emissive.setHex(0xffd21f); m.material.emissiveIntensity = 1.1;
              m.material.transparent = false; m.material.opacity = 1;
              focusMeshes.push(m);
              if (focusMarkerObjs.indexOf(p.obj) < 0) focusMarkerObjs.push(p.obj);
            } else {
              p.obj.scale.setScalar(0.78);
              if (halo) halo.visible = false;
              m.material.color.setHex(0x8f711f);
              m.material.emissive.setHex(0x000000); m.material.emissiveIntensity = 0;
              m.material.transparent = true; m.material.opacity = 0.5;
            }
            m.material.needsUpdate = true;
          });
          return;
        }
        p.meshes.forEach(function (m) {
          if (!id) {
            m.material.color.setHex(m.userData.baseColor !== undefined ? m.userData.baseColor : 0xf6f0e0);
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
    if (id && PART_INFO[id]) {
      nameEl.textContent = PART_INFO[id].name;
      hintEl.textContent = PART_INFO[id].hint || '';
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

  // ek part ke pieces GLB se bana kar cache karo (scene mein tab lagao
  // jab wo active ho) — purana finishHero wala hisaab har part ke liye.
  function loadPart(key, onReady) {
    if (parts[key]) { if (parts[key].ready && onReady) onReady(); return; }
    const cfg = HERO_PARTS[key];
    if (!cfg) return;
    const part = parts[key] = {
      ready: false, pieces: [], byBone: {},
      group: new THREE.Group(), model: new THREE.Group(),
      localH: 1, maxDist: 1, scale: 1, pos: new THREE.Vector3()
    };
    if (cfg.flip) part.group.rotation.z = Math.PI; // BP3D mein haath/pasliyan ulta latke hain
    part.model.rotation.x = -Math.PI / 2; // BP3D Z-up -> Y-up (game scene jaisa)
    part.group.add(part.model);

    const loader = new OBJLoader();
    const ids = Object.keys(cfg.files);
    let total = 0, done = 0, failed = 0;
    ids.forEach(function (id) { total += cfg.files[id].length; part.byBone[id] = []; });
    if (cfg.markers) Object.keys(cfg.markers.pos).forEach(function (id) { part.byBone[id] = []; });

    function pieceDone() {
      done++;
      if (done + failed >= total) finishPart(key, part, onReady);
    }
    ids.forEach(function (boneId) {
      cfg.files[boneId].forEach(function (file) {
        loader.load(cfg.dir + '/' + file, function (obj) {
          const meshes = [];
          obj.traverse(function (child) {
            if (child.isMesh) {
              child.material = heroMat(key, boneId);
              child.userData.baseColor = panelColorFor(key, boneId);
              meshes.push(child);
            }
          });
          const cbox = new THREE.Box3().setFromObject(obj); // parentless = local (shared BP3D space)
          const piece = {
            obj: obj, boneId: boneId, meshes: meshes,
            centroid: cbox.getCenter(new THREE.Vector3()),
            dir: new THREE.Vector3(), dist: 0, phase: Math.random() * Math.PI * 2
          };
          part.pieces.push(piece);
          part.byBone[boneId].push(piece);
          part.model.add(obj);
          pieceDone();
        }, undefined, function () { failed++; pieceDone(); });
      });
    });
  }

  function finishPart(key, part, onReady) {
    const cfg = HERO_PARTS[key];
    if (!part.pieces.length) return;
    // poori part ka local box -> centre, height, explode distances
    const union = new THREE.Box3();
    part.pieces.forEach(function (p) { union.union(new THREE.Box3().setFromObject(p.obj)); });
    const centre = union.getCenter(new THREE.Vector3());
    const usize = union.getSize(new THREE.Vector3());
    part.localH = usize.z || 1; // local space mein Z up hai
    part.maxDist = 0.0001;
    part.pieces.forEach(function (p) {
      p.dir.copy(p.centroid).sub(centre);
      p.dist = p.dir.length();
      if (p.dist > part.maxDist) part.maxDist = p.dist;
      if (p.dist > 0.0001) p.dir.divideScalar(p.dist); else p.dir.set(0, 0, 1);
    });
    // markers wale part (cranial nerves): asal nerve meshes maujud hi
    // nahi — har nerve ki jagah us ke nikalne ki jagah par sphere marker
    // (nerves3d.js wala hi tareeqa; marker diagram nishan hai, model nahi)
    if (cfg.markers) {
      const geo = new THREE.SphereGeometry(cfg.markers.radius, 20, 14);
      // parent wala marker (shoulder/arm): landmark aik hi taraf (RIGHT)
      // hai — mirror NAHI, sirf aik sphere. Parent-less markers (nerves)
      // pair mein hote hain, is liye [-1, 1] mirror rehta hai.
      const hasParent = !!cfg.markers.parent;
      Object.keys(cfg.markers.pos).forEach(function (id) {
        const p0 = cfg.markers.pos[id];
        const signs = hasParent ? [1] : [-1, 1];
        // Markers = label pins: hamesha chamkeela peela (0xffd21f) —
        // registry wala baseColor (grey-bhoora) jaan-bujh kar NAHI liya,
        // usi ki wajah se markers label ke paas dikhai nahi dete thay.
        signs.forEach(function (sgn) {
          // har sphere ka APNA material — pehle sab ek shared material
          // tha, is liye ek marker ka rang badalna sab ko badal deta tha.
          const mat = new THREE.MeshStandardMaterial({ color: 0xffd21f, roughness: 0.45, metalness: 0 });
          const s = new THREE.Mesh(geo, mat);
          s.userData.baseColor = 0xffd21f;
          s.userData.isMarker = true;
          // safed halo gole — sirf selected marker par dikhta hai
          // (setHeroFocus isay on/off karta hai, heroLoop pulse deta hai)
          const halo = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.markers.radius * 1.65, 20, 14),
            new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })
          );
          halo.name = 'saHalo';
          halo.visible = false;
          s.add(halo);
          s.position.set(p0[0] * sgn, p0[1], p0[2]);
          part.model.add(s);
          // parent wala marker: explode/float mein parent mesh ke saath
          // safar kare — is liye parent piece ki dir/dist/phase lo
          // (nerves markers ka koi parent nahi: dir (0,0,1), dist 0,
          // purana hal — wo hamesha apni jagah par rehte hain).
          const parentId = hasParent ? cfg.markers.parent[id] : null;
          const parentPiece = (parentId && part.byBone[parentId]) ? part.byBone[parentId][0] : null;
          const piece = {
            obj: s, boneId: id, meshes: [s], marker: true,
            basePos: new THREE.Vector3(p0[0] * sgn, p0[1], p0[2]),
            centroid: new THREE.Vector3(p0[0] * sgn, p0[1], p0[2]),
            dir: parentPiece ? parentPiece.dir.clone() : new THREE.Vector3(0, 0, 1),
            dist: parentPiece ? parentPiece.dist : 0,
            phase: parentPiece ? parentPiece.phase : Math.random() * Math.PI * 2,
            parentPiece: parentPiece
          };
          part.pieces.push(piece);
          part.byBone[id].push(piece);
        });
      });
    }
    // centre + scale (game scene wala tareeqa) — LEKIN offset group ke
    // ANDAR lagta hai (position, unscaled): hRot ghoomta hai, is liye
    // offset agar bahar (hOuter) par lage to part rotation ke saath
    // orbit karke frame se bahar nikal jata hai (haath ke centre ka
    // XZ fasla bara hai — wahi purana hero bug jo khopri par halka tha).
    part.group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(part.group);
    const wcentre = box.getCenter(new THREE.Vector3());
    const wsize = box.getSize(new THREE.Vector3());
    part.scale = (cfg.fit || 2.55) / (wsize.y || 1); // har section ke apne hero wala fit (skull 3.05, baqi 2.55)
    part.pos.copy(wcentre); // attach par group.position = -centre
    part.explodeF = cfg.explodeF != null ? cfg.explodeF : 0.2; // skull hero 0.36, baqi sections 0.20 (un ke apne heroes ki tarah)
    part.ready = true;
    if (onReady) onReady();
  }

  function attachPart(key) {
    const part = parts[key];
    if (!part || !part.ready) return;
    if (activeKey && parts[activeKey]) hScaler.remove(parts[activeKey].group);
    activeKey = key;
    activeExplodeF = part.explodeF;
    hScaler.add(part.group);
    part.group.position.copy(part.pos).multiplyScalar(-1); // centre ko origin par (rotation-safe)
    hScaler.scale.setScalar(part.scale);
    hOuter.position.set(0, 0, 0);
    hPieces = part.pieces;
    hByBone = part.byBone;
    hLocalH = part.localH;
    hMaxDist = part.maxDist;
    PART_INFO = HERO_PARTS[key].info;
    TOUR = HERO_PARTS[key].tour;
    activeExplode = (HERO_PARTS[key].explode === 0) ? 0 : 1;
    activeExplodeF = part.explodeF;
    // show dobara shuru se: assembled -> explode -> label tour
    phase = 'assembled'; phaseT = 0; tourIdx = -1; explodeF = 0;
    setHeroFocus(null);
    hReady = true;
    heroResize();
  }

  function showPart(key) {
    focusHold = false; // strip se part badla to topic-search wala hold khatam
    if (!HERO_PARTS[key] || key === activeKey) return;
    if (parts[key] && parts[key].ready) attachPart(key);
    else loadPart(key, function () { attachPart(key); });
  }
  window.SA_HERO_PART = showPart;

  // ---- "Topic Likho, Samajh Lo" (topic.js) ke liye hooks ----
  // Label data (har part ke structures: naam + hint) aur tour lists
  // bahar bhi do, taake topic search is file ko chhede baghair kaam kare.
  window.SA_PART_INFO = {};
  window.SA_PART_TOUR = {};
  Object.keys(HERO_PARTS).forEach(function (k) {
    window.SA_PART_INFO[k] = HERO_PARTS[k].info;
    window.SA_PART_TOUR[k] = HERO_PARTS[k].tour;
  });
  // Ek structure ko focus par HOLD karo: part load/attach hota hai, wo
  // structure highlight rehta hai aur auto tour wahan ruk jata hai —
  // jab tak SA_HERO_RELEASE na bulaya jaye (ya user strip se part badle).
  window.SA_HERO_FOCUS = function (key, id) {
    if (!HERO_PARTS[key]) return;
    if (!hRenderer) initHero();
    focusHold = true;
    const apply = function () {
      if (activeKey !== key) return;
      phase = 'tour'; phaseT = 0;
      tourIdx = TOUR.indexOf(id);
      setHeroFocus(id); lblInit = false;
    };
    document.querySelectorAll('[data-hero-part]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-hero-part') === key);
    });
    if (parts[key] && parts[key].ready) { attachPart(key); apply(); }
    else loadPart(key, function () { attachPart(key); apply(); });
  };
  window.SA_HERO_RELEASE = function () {
    if (!focusHold) return;
    focusHold = false;
    phase = 'assembling'; phaseT = 0;
    setHeroFocus(null);
  };

  // strip (upar wala panel) ke buttons — page change NAHI, yahi swap
  document.querySelectorAll('[data-hero-part]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      showPart(btn.getAttribute('data-hero-part'));
      document.querySelectorAll('[data-hero-part]').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      heroBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  function initHero() {
    hRenderer = makeRenderer();
    if (!hRenderer) { showWebglFallback(heroBox); return; }
    hRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    hRenderer.setClearColor(0x000000, 0);
    heroWrap.appendChild(hRenderer.domElement);

    hScene = new THREE.Scene();
    hCamera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    hCamera.position.set(0.7, 0.4, 5.6);
    // lookAt zaroori hai: is ke baghair camera seedha -Z dekhta hai aur
    // model frame mein 0.4 unit neeche baithta hai — khopri ki thuddi
    // stage ke neeche wale kinare se kat jati thi (Play button ke neeche
    // chhupti hui lagti thi). Ab model frame ke beech mein hai.
    hCamera.lookAt(0, 0, 0);

    hScene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a5f, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 4, 5); hScene.add(key);
    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.55);
    fill.position.set(-4, 1, -3); hScene.add(fill);

    hOuter = new THREE.Group();
    hRot = new THREE.Group();
    hScaler = new THREE.Group();
    hRot.add(hScaler); hOuter.add(hRot);
    hScene.add(hOuter);
    hClock = new THREE.Clock();

    loadPart('skull', function () {
      attachPart('skull');
      requestAnimationFrame(heroLoop);
      // baqi parts panel order mein peeche se tayyar rakho — pehla click
      // foran swap kare, aur pehla paint in ki wajah se slow na ho.
      const order = ['hand', 'cage', 'heart', 'brain', 'nerves', 'muscles', 'arteries', 'shoulder', 'arm', 'elbow', 'forearm', 'wrist', 'hip', 'thigh', 'knee', 'leg', 'ankle', 'foot'];
      order.forEach(function (k, i) {
        setTimeout(function () { preloadSection(HERO_PARTS[k].dir); }, 800 + i * 500);
        setTimeout(function () { loadPart(k); }, 2400 + i * 700);
      });
    });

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
      if (p.marker) {
        // marker sphere ka centre hi anchor hai — centroid ko
        // localToWorld se na guzaro (sphere ki local origin us ka centre
        // hai; centroid dobara jud kar anchor ko 2x door phenk deta tha).
        const v = new THREE.Vector3();
        p.obj.getWorldPosition(v);
        acc.add(v);
        return;
      }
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
        if (focusHold) {
          // Topic search ka focus hold: timeline aage NAHI barhti —
          // sirf explode naram andaz mein apni jagah par aa jata hai,
          // taake highlight wala structure saaf dikhta rahe.
          const tgt = activeExplode ? 1 : 0;
          explodeF += (tgt - explodeF) * Math.min(1, dt * 3.4);
          if (Math.abs(tgt - explodeF) < 0.001) explodeF = tgt;
        } else {
          advance(dt);
        }
        autoRotY += dt * (reduced ? 0.1 : 0.22) * (phase === 'tour' ? 0.55 : 1);
      }
    }

    // rotation: user ka offset + auto, naram follow ke saath
    const targetY = autoRotY + userRotY;
    hRot.rotation.y += (targetY - hRot.rotation.y) * Math.min(1, dt * 9);
    hRot.rotation.x = userRotX + (reduced ? 0 : Math.sin(t * 0.35) * 0.03);

    // exploded positions + halki float
    const D = activeExplodeF * hLocalH * activeExplode;
    const floatAmp = reduced ? 0 : (0.25 + 0.75 * explodeF);
    for (let i = 0; i < hPieces.length; i++) {
      const p = hPieces[i];
      // marker spheres: parent wala marker (shoulder/arm) parent mesh
      // ke saath explode/float mein safar kare — parent ka offset
      // basePos mein jod do. Parent-less marker (nerves) hamesha apni
      // asal jagah par rahe (purana hal).
      if (p.marker) {
        p.obj.position.copy(p.basePos);
        if (p.parentPiece) p.obj.position.add(p.parentPiece.obj.position);
        continue;
      }
      const amp = D * (0.55 + 0.45 * (p.dist / hMaxDist)) * explodeF;
      p.obj.position.copy(p.dir).multiplyScalar(amp);
      p.obj.position.z += Math.sin(t * 0.9 + p.phase) * 0.016 * hLocalH * floatAmp;
      p.obj.position.x += Math.cos(t * 0.7 + p.phase * 1.7) * 0.009 * hLocalH * floatAmp;
    }

    // focus haddi ki saans leti hui yellow chamak
    if (focusId) {
      const pulse = 0.26 + 0.13 * (0.5 + 0.5 * Math.sin(t * 3.2));
      for (let i = 0; i < focusMeshes.length; i++) {
        // selected nerve marker ki chamak haddi se kahin tez pulse kare
        focusMeshes[i].material.emissiveIntensity = focusMeshes[i].userData.isMarker
          ? 0.85 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.2)) : pulse;
      }
      // selected marker ka size + halo bhi saans le — phone par foran nazar aaye
      const mp = 0.5 + 0.5 * Math.sin(t * 3.2);
      for (let i = 0; i < focusMarkerObjs.length; i++) {
        const o = focusMarkerObjs[i];
        o.scale.setScalar(1.6 + 0.16 * mp);
        const halo = o.getObjectByName('saHalo');
        if (halo) halo.material.opacity = 0.16 + 0.16 * mp;
      }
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
