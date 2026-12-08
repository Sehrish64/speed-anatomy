// Speed Anatomy — SHOULDER 3D (Three.js, vendored locally — works offline)
// Real BodyParts3D meshes (DBCLS, Japan), CC BY-SA: RIGHT shoulder —
// clavicle (FJ3362), scapula (FJ3384), humerus (FJ3368) partof; deltoid
// (3 parts, FJ1467/1468/1513), supraspinatus (FJ1506), infraspinatus
// (FJ1500), teres minor (FJ1508), subscapularis (FJ1504), teres major
// (FJ1507) IS-A — in models-shoulder/.
// hand3d.js ka mirror: ek game scene (typing game ke saath) + ek hero show
// (section ke top par, hamesha KHAMOSH, khud chalta hai). Dono lazy init.
// Touch: one finger rotate, pinch zoom (OrbitControls).
//
// SACH / HONESTY NOTE: acromion / coracoid / glenoid scapula ke HISSE hain
// aur humeral head humerus ka HISSA hai — in ke alag BP3D meshes NAHI
// hain. Is liye har landmark ki jagah us ke parent mesh par peela MARKER
// sphere dikhaya jata hai (nerves3d.js wala hi tareeqa) — marker aik
// diagram nishan hai, landmark ka jhoota model NAHI. Marker positions
// mesh geometry se nikali gayi hain (cluster averages, surface se ~2mm).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader } from './glb-loader.js';

// structure id (shoulder.js ke SHOULDER_BONES walay ids) -> OBJ file in models-shoulder/
const SHOULDER_FILES = {
  'clavicle': ['clavicle.obj'],
  'scapula': ['scapula.obj'],
  'humerus': ['humerus.obj'],
  'deltoid': ['deltoid-clavicular.obj', 'deltoid-acromial.obj', 'deltoid-spinal.obj'],
  'supraspinatus': ['supraspinatus.obj'],
  'infraspinatus': ['infraspinatus.obj'],
  'teres-minor': ['teres-minor.obj'],
  'subscapularis': ['subscapularis.obj'],
  'teres-major': ['teres-major.obj']
};

// landmark id -> marker ki jagah, BP3D LOCAL coordinates mein [x, y, z]
// (x = side — RIGHT shoulder par lateral = -X, y = aagay-peeche — zyada
// negative = anterior/front, z = upar-neeche; shoulder span z ~1029..1355)
const SHOULDER_POS = {
  'acromion':     [-164.8, -57.4, 1343.5], // scapula ki sab se unchi lateral nok
  'coracoid':     [-133.8, -100.3, 1323.4], // scapula ki aagay nikli hui chonch
  'glenoid':      [-150.1, -58.4, 1298.0], // scapula ka socket — humeral head ke bilkul paas
  'humeral-head': [-141.0, -78.3, 1314.7]  // humerus ke gol sar ki medial satah
};
// marker kis parent mesh ke saath explode mein safar karega
const SHOULDER_MARKER_PARENT = {
  'acromion': 'scapula', 'coracoid': 'scapula', 'glenoid': 'scapula',
  'humeral-head': 'humerus'
};
const MARKER_IDS = Object.keys(SHOULDER_POS);
const MARKER_R = 8; // mm — shoulder model ~326mm lamba, nerves (3.4) se bara

// har structure ka apna natural rang (panel ke PANEL_COLORS se milta hai):
// haddiyan ivory, muscles gehre laal (deltoid zara roshan)
const PART_COLORS = {
  'clavicle': 0xf6f0e0, 'scapula': 0xf6f0e0, 'humerus': 0xf6f0e0,
  'deltoid': 0xa83a30, 'supraspinatus': 0x8f2f27, 'infraspinatus': 0x8f2f27,
  'teres-minor': 0x8f2f27, 'subscapularis': 0x8f2f27, 'teres-major': 0x8f2f27
};
const HL_COLOR = new THREE.Color(0xffd21f);       // bright yellow — target
const HL_EMISSIVE = new THREE.Color(0xffd21f);
const GHOST_COLOR = new THREE.Color(0xa99c82);    // pale warm ghost for the rest
const MARKER_BASE = 0x8a8172;                     // marker ka aam rang (nerves jaisa)

function makeMaterial(color) {
  return new THREE.MeshStandardMaterial({
    color: color, roughness: 0.62, metalness: 0.0
  });
}
function markerMaterial() {
  return new THREE.MeshStandardMaterial({ color: MARKER_BASE, roughness: 0.45, metalness: 0.0 });
}
function setMarkerState(mats, focusId) {
  MARKER_IDS.forEach(function (id) {
    const m = mats[id]; if (!m) return;
    if (focusId && id === focusId) {
      m.color.copy(HL_COLOR); m.emissive.copy(HL_EMISSIVE); m.emissiveIntensity = 0.3;
      m.transparent = false; m.opacity = 1;
    } else if (focusId) {
      m.color.setHex(MARKER_BASE); m.emissive.setHex(0x000000); m.emissiveIntensity = 0;
      m.transparent = true; m.opacity = 0.75;
    } else {
      m.color.setHex(MARKER_BASE); m.emissive.setHex(0x000000); m.emissiveIntensity = 0;
      m.transparent = false; m.opacity = 1;
    }
    m.needsUpdate = true;
  });
}

function loadPieces(loader, dir, onPiece, onDone) {
  const ids = Object.keys(SHOULDER_FILES);
  let total = 0, done = 0, failed = 0;
  ids.forEach(function (id) { total += SHOULDER_FILES[id].length; });
  ids.forEach(function (boneId) {
    SHOULDER_FILES[boneId].forEach(function (file) {
      loader.load(dir + file,
        function (obj) { done++; onPiece(boneId, obj); if (done + failed === total) onDone(failed); },
        undefined,
        function () { failed++; done++; if (done + failed === total) onDone(failed); });
    });
  });
}

// aik landmark ke liye marker sphere bana kar parent mein lagao
function makeMarkers(parent, matsOut, meshesOut) {
  const geo = new THREE.SphereGeometry(MARKER_R, 20, 14);
  MARKER_IDS.forEach(function (id) {
    const p = SHOULDER_POS[id];
    const mat = markerMaterial();
    matsOut[id] = mat;
    const s = new THREE.Mesh(geo, mat);
    s.position.set(p[0], p[1], p[2]);
    parent.add(s);
    meshesOut[id] = s;
  });
}

// =====================================================================
// GAME SCENE — typing game ke stage par asal 3D kandha. Current structure
// YELLOW chamakta hai, baqi ghost. Lazy: stage ke paas aane par init.
// =====================================================================
(function gameScene() {
  const wrap = document.getElementById('shgl');
  const loadingEl = document.getElementById('shglLoading');
  const viewLabelEl = document.getElementById('shViewLabel');
  if (!wrap) return;

  let started = false, active = false;
  let renderer, scene, camera, controls, clock;
  let boneMeshes = {};
  let markerMats = {}, markerMeshes = {};
  let currentBone = null;
  let rafId = null;
  let modelScaler = null, baseScale = 1, popT = 0, prevT = 0;
  let sparkPts = null, sparkVel = null, sparkLife = 0;
  let lastViewLabel = '';

  function setBone(id) {
    currentBone = id;
    const isMarker = MARKER_IDS.indexOf(id) >= 0;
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
    setMarkerState(markerMats, isMarker ? id : null);
    // mesh focus ho to markers apne aam rang mein (ghayab nahi) rehte hain
    if (!isMarker && id) setMarkerState(markerMats, null);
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
    camera.position.set(1.2, 0.6, 5.4);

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
    const model = new THREE.Group();
    model.rotation.x = -Math.PI / 2; // BP3D Z-up -> Y-up
    scaler.add(model);
    outer.add(scaler);
    scene.add(outer);
    makeMarkers(model, markerMats, markerMeshes);

    let loaded = 0;
    const totalFiles = Object.keys(SHOULDER_FILES).length;
    Object.keys(SHOULDER_FILES).forEach(function (id) { boneMeshes[id] = []; });
    loadPieces(loader, 'models-shoulder/', function (boneId, obj) {
      obj.traverse(function (child) {
        if (child.isMesh) {
          child.material = makeMaterial(PART_COLORS[boneId]);
          boneMeshes[boneId].push(child);
        }
      });
      model.add(obj);
      loaded++;
      loadingEl.textContent = '3D kandha load ho raha hai… ' + loaded + '/' + totalFiles;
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
      const s = 3.4 / Math.max(size.x, size.y); // kandha lamba + chauda dono — bara side fit karo
      scaler.scale.setScalar(s);
      modelScaler = scaler; baseScale = s;
      initSparks();
      outer.position.set(-center.x * s, -center.y * s, -center.z * s);
      const cur = (window.SASH_getCurrentBone && window.SASH_getCurrentBone()) || currentBone;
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
    if (!sparkPts) return;
    const box = new THREE.Box3();
    let cx, cy, cz;
    if (MARKER_IDS.indexOf(id) >= 0 && markerMeshes[id]) {
      const v = new THREE.Vector3();
      markerMeshes[id].getWorldPosition(v);
      cx = v.x; cy = v.y; cz = v.z;
    } else {
      if (!boneMeshes[id] || !boneMeshes[id].length) return;
      boneMeshes[id].forEach(function (m) { box.expandByObject(m); });
      const c = box.getCenter(new THREE.Vector3());
      cx = c.x; cy = c.y; cz = c.z;
    }
    const pos = sparkPts.geometry.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = cx + (Math.random() - 0.5) * 0.3;
      pos[i + 1] = cy + (Math.random() - 0.5) * 0.3;
      pos[i + 2] = cz + (Math.random() - 0.5) * 0.3;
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
  window.addEventListener('sash:correct', function (e) {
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
    if (currentBone && markerMats[currentBone]) {
      markerMats[currentBone].emissiveIntensity =
        0.24 + 0.12 * (0.5 + 0.5 * Math.sin(t * 3.2)) + popT * 0.45;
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
      if (lbl !== lastViewLabel) { lastViewLabel = lbl; viewLabelEl.textContent = 'Shoulder · ' + lbl; }
    }
    controls.update();
    renderer.render(scene, camera);
  }

  window.SASH3D = {
    show: function () {
      init();
      active = true;
      resize();
      const cur = (window.SASH_getCurrentBone && window.SASH_getCurrentBone()) || currentBone;
      if (cur) setBone(cur);
      if (!rafId) { clock && (clock = new THREE.Clock()); loop(); }
    },
    hide: function () { active = false; }
  };

  window.addEventListener('sash:bone', function (e) {
    if (e.detail && e.detail.id) {
      currentBone = e.detail.id;
      if (started) setBone(currentBone);
    }
  });

  // lazy init: stage screen ke paas aaye to scene shuru
  (function lazyShow() {
    const s3 = document.getElementById('shStage3d');
    if (!s3) return;
    if (!window.IntersectionObserver) { window.SASH3D.show(); return; }
    const io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { io.disconnect(); window.SASH3D.show(); }
    }, { rootMargin: '240px' });
    io.observe(s3);
  })();
})();

// =====================================================================
// HERO SHOW — shoulder section ke top par LIVE 3D kandha. Koi VIDEO nahi:
// wahi asal BodyParts3D pieces, real-time scene. Hamesha KHAMOSH.
// Cycle: kandha assembled ghoomta hai -> hisse halke phailte hain ->
// ek ek hissa YELLOW highlight + label ke saath focus hota hai -> wapas
// jud jata hai, loop. Landmark markers apne parent mesh ke saath explode
// mein safar karte hain (warna marker hawa mein reh jata). User pakre to
// show us ke haath mein; chhorne ke thodi der baad khud dobara chal parta hai.
// =====================================================================
(function heroShow() {
  const heroWrap = document.getElementById('shoulderHeroGl');
  const heroBox = document.getElementById('shoulderHeroShow');
  if (!heroWrap || !heroBox) return;
  const labelEl = document.getElementById('shoulderHeroLabel');
  const nameEl = document.getElementById('shoulderHeroBoneName');
  const hintEl = document.getElementById('shoulderHeroBoneHint');
  const svgEl = document.getElementById('shoulderHeroSvg');
  const lineEl = document.getElementById('shoulderHeroLine');
  const dotEl = document.getElementById('shoulderHeroDot');

  const BONE_INFO = {};
  if (typeof window.SHOULDER_BONES !== 'undefined') window.SHOULDER_BONES.forEach(function (b) { BONE_INFO[b.id] = b; });
  // focus tour — haddiyan pehle, phir muscles, landmarks apne parent ke paas
  const TOUR = ['clavicle', 'scapula', 'acromion', 'glenoid', 'humerus',
    'humeral-head', 'deltoid', 'supraspinatus', 'infraspinatus',
    'subscapularis', 'teres-minor', 'coracoid', 'teres-major'];
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let hRenderer, hScene, hCamera, hClock;
  let hOuter, hRot, hScaler, hModel;
  let hPieces = [];
  let hByBone = {};
  let hMarkerMats = {}, hMarkerMeshes = {};
  let hReady = false, hVisible = true;
  let hLocalH = 1, hMaxDist = 1;

  const T_ASSEMBLED = 2.8, T_MOVE = 1.6, T_FOCUS = 2.3;
  let phase = 'assembled', phaseT = 0, tourIdx = -1;
  let explodeF = 0, focusId = null, focusMeshes = [];

  let autoRotY = 0.5, userRotY = 0, userRotX = 0;
  let dragging = false, lastPX = 0, lastPY = 0, idleT = 99;

  let lblX = 0, lblY = 0, lblInit = false;

  function heroMat(boneId) {
    return new THREE.MeshStandardMaterial({ color: PART_COLORS[boneId], roughness: 0.62, metalness: 0 });
  }

  function setHeroFocus(id) {
    focusId = id; focusMeshes = [];
    const isMarker = MARKER_IDS.indexOf(id) >= 0;
    Object.keys(hByBone).forEach(function (bid) {
      const isT = bid === id;
      hByBone[bid].forEach(function (p) {
        if (p.marker) return; // markers alag se (neeche)
        p.meshes.forEach(function (m) {
          if (!id) {
            m.material.color.setHex(PART_COLORS[bid]);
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
    setMarkerState(hMarkerMats, isMarker ? id : null);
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
    hModel.rotation.x = -Math.PI / 2; // BP3D Z-up -> Y-up
    hScaler.add(hModel); hRot.add(hScaler); hOuter.add(hRot);
    hScene.add(hOuter);

    // markers — model local space mein; explode mein parent mesh ke saath
    makeMarkers(hModel, hMarkerMats, hMarkerMeshes);

    const loader = new OBJLoader();
    Object.keys(SHOULDER_FILES).forEach(function (id) { hByBone[id] = []; });
    MARKER_IDS.forEach(function (id) { hByBone[id] = []; });
    loadPieces(loader, 'models-shoulder/', function (boneId, obj) {
      const meshes = [];
      obj.traverse(function (child) {
        if (child.isMesh) { child.material = heroMat(boneId); meshes.push(child); }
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
      // explode directions LOCAL (BP3D) space mein
      const union = new THREE.Box3();
      hPieces.forEach(function (p) { union.union(p.localBox); });
      const centre = union.getCenter(new THREE.Vector3());
      const usize = union.getSize(new THREE.Vector3());
      hLocalH = usize.z || 1; // local space mein Z up hai (kandhay ki lambai)
      hMaxDist = 0.0001;
      hPieces.forEach(function (p) {
        p.dir.copy(p.centroid).sub(centre);
        p.dist = p.dir.length();
        if (p.dist > hMaxDist) hMaxDist = p.dist;
        if (p.dist > 0.0001) p.dir.divideScalar(p.dist); else p.dir.set(0, 0, 1);
      });
      // markers: parent piece ki dir/dist/phase lo — explode mein usi ke
      // saath safar karein, apni jagah se na haten
      MARKER_IDS.forEach(function (id) {
        const parentId = SHOULDER_MARKER_PARENT[id];
        const parent = (hByBone[parentId] && hByBone[parentId][0]) || null;
        const mesh = hMarkerMeshes[id];
        if (!mesh) return;
        const piece = {
          obj: mesh, boneId: id, meshes: [mesh], marker: true,
          basePos: new THREE.Vector3(SHOULDER_POS[id][0], SHOULDER_POS[id][1], SHOULDER_POS[id][2]),
          centroid: new THREE.Vector3(SHOULDER_POS[id][0], SHOULDER_POS[id][1], SHOULDER_POS[id][2]),
          dir: parent ? parent.dir.clone() : new THREE.Vector3(0, 0, 1),
          dist: parent ? parent.dist : 0,
          phase: parent ? parent.phase : Math.random() * Math.PI * 2,
          parentPiece: parent
        };
        hPieces.push(piece);
        hByBone[id].push(piece);
      });
      hOuter.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(hModel);
      const wcentre = box.getCenter(new THREE.Vector3());
      const wsize = box.getSize(new THREE.Vector3());
      const s = 2.55 / (wsize.y || 1);
      hScaler.scale.setScalar(s);
      // Centre offset ROTATION group ke ANDAR (hScaler par) — offset bahar
      // ho to rotation model ko orbit mein phaink deta hai (hand wala bug).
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
      if (p.marker) {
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
      if (p.marker) {
        // marker apne parent mesh ke saath safar kare: parent ka offset
        // (explode + float) base position mein jod do
        const po = p.parentPiece ? p.parentPiece.obj.position : null;
        p.obj.position.copy(p.basePos);
        if (po) p.obj.position.add(po);
        continue;
      }
      const amp = D * (0.55 + 0.45 * (p.dist / hMaxDist)) * explodeF;
      p.obj.position.copy(p.dir).multiplyScalar(amp);
      p.obj.position.z += Math.sin(t * 0.9 + p.phase) * 0.016 * hLocalH * floatAmp;
      p.obj.position.x += Math.cos(t * 0.7 + p.phase * 1.7) * 0.009 * hLocalH * floatAmp;
    }

    if (focusId) {
      const pulse = 0.26 + 0.13 * (0.5 + 0.5 * Math.sin(t * 3.2));
      for (let i = 0; i < focusMeshes.length; i++) focusMeshes[i].material.emissiveIntensity = pulse;
      if (hMarkerMats[focusId]) {
        hMarkerMats[focusId].emissiveIntensity = 0.26 + 0.13 * (0.5 + 0.5 * Math.sin(t * 3.2));
      }
    }

    hRenderer.render(hScene, hCamera);
    updateLabel(heroWrap.clientWidth, heroWrap.clientHeight);
  }

  window.__SH = function () {
    let focusWorld = null;
    try {
      if (focusId && hByBone[focusId] && hByBone[focusId].length) {
        hOuter.updateMatrixWorld(true);
        const v = new THREE.Vector3();
        const p0 = hByBone[focusId][0];
        if (p0.marker) p0.obj.getWorldPosition(v);
        else { v.copy(p0.centroid); p0.obj.localToWorld(v); }
        const pr = v.clone().project(hCamera);
        focusWorld = [pr.x, pr.y, pr.z];
      }
    } catch (e) { focusWorld = 'err:' + e.message; }
    return {
      ready: hReady, pieces: hPieces.length, phase: phase, focus: focusId,
      scale: hScaler ? hScaler.scale.x : null,
      rotY: hRot ? hRot.rotation.y : null,
      visible: hVisible, focusNDC: focusWorld,
      label: nameEl ? nameEl.textContent : null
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
