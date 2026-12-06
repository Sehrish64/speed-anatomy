// Speed Anatomy — CRANIAL NERVES 3D (Three.js, vendored locally — works offline)
// Real BodyParts3D meshes (DBCLS, Japan), CC BY-SA: brainstem (11 files,
// FJ1738/1762/1769/1770/1775/1779/1810/1817/1822/1826/1831) + cerebellum
// (2 files, FJ1781/1830) in models-nerves/ — cage3d.js ka mirror structure:
// ek game scene + ek hero show, dono lazy init.
//
// SACH / HONESTY NOTE: BodyParts3D ke partof set mein kisi bhi cranial nerve
// ka alag 3D mesh MAUJUD NAHI hai (poora element index check kiya — 'nerve'
// naam ka koi concept hi nahi). Is liye har nerve ki jagah us ke brainstem se
// nikalne ki jagah par peela MARKER sphere dikhaya jata hai — ye marker aik
// diagram nishan hai, nerve ka jhoota model NAHI. CN I (olfactory) aur CN II
// (optic) brainstem se nahi aatein — un ke markers brainstem ke upar,
// forebrain ki taraf rakhe hain.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

// context model files (models-nerves/) — sab aik hi coordinate space mein
const CONTEXT_FILES = [
  'brainstem-01.obj', 'brainstem-02.obj', 'brainstem-03.obj', 'brainstem-04.obj',
  'brainstem-05.obj', 'brainstem-06.obj', 'brainstem-07.obj', 'brainstem-08.obj',
  'brainstem-09.obj', 'brainstem-10.obj', 'brainstem-11.obj',
  'cerebellum-r.obj', 'cerebellum-l.obj'
];

// nerve id -> marker ki jagah, BP3D LOCAL coordinates mein [x, y, z]
// (x = side, y = aagay-peeche — zyada negative = anterior/front,
//  z = upar-neeche, brainstem ki lambai ~1464..1546)
// Har nerve left+right pair hai: x ka sign ulta kar ke dusri taraf.
const NERVE_POS = {
  'olfactory':        [10, -80, 1562],  // CN I  — forebrain ki taraf (brainstem se NAHI)
  'optic':            [13, -84, 1549],  // CN II — forebrain ki taraf (brainstem se NAHI)
  'oculomotor':       [6,  -90, 1536],  // CN III — midbrain, front, medial
  'trochlear':        [15, -70, 1532],  // CN IV — midbrain ke side se ghoom kar aati hai
  'trigeminal':       [21, -90, 1520],  // CN V  — pons, lateral, bari root
  'abducent':         [5,  -96, 1503],  // CN VI — pons-medulla junction, medial
  'facial':           [16, -93, 1500],  // CN VII — pons-medulla junction
  'vestibulocochlear': [25, -88, 1499], // CN VIII — VII ke lateral
  'glossopharyngeal': [14, -86, 1490],  // CN IX — upper medulla, lateral
  'vagus':            [14, -86, 1478],  // CN X  — IX ke neeche
  'accessory':        [15, -83, 1466],  // CN XI — lower medulla / upper cord
  'hypoglossal':      [7,  -93, 1483]   // CN XII — medulla front (pyramid/olive ke beech)
};
const NERVE_IDS = Object.keys(NERVE_POS);
const MARKER_R = 3.4;

const HL_COLOR = new THREE.Color(0xffd21f);
const HL_EMISSIVE = new THREE.Color(0xffd21f);
const GHOST_COLOR = new THREE.Color(0xa99c82);

function contextMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0xf6f0e0, roughness: 0.62, metalness: 0.0 });
}
function markerMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x8a8172, roughness: 0.45, metalness: 0.0 });
}

// context OBJs load karo — onPiece(mesh), onDone(failedCount)
function loadContext(loader, onPiece, onDone) {
  let done = 0, failed = 0;
  CONTEXT_FILES.forEach(function (file) {
    loader.load('models-nerves/' + file,
      function (obj) { done++; onPiece(obj); if (done + failed === CONTEXT_FILES.length) onDone(failed); },
      undefined,
      function () { failed++; done++; if (done + failed === CONTEXT_FILES.length) onDone(failed); });
  });
}

// aik nerve ke liye left+right marker spheres bana kar parent mein lagao
function makeMarkers(parent, matsOut) {
  const geo = new THREE.SphereGeometry(MARKER_R, 20, 14);
  NERVE_IDS.forEach(function (id) {
    const p = NERVE_POS[id];
    const mat = markerMaterial();
    matsOut[id] = mat;
    [-1, 1].forEach(function (sgn) {
      const s = new THREE.Mesh(geo, mat);
      s.position.set(p[0] * sgn, p[1], p[2]);
      parent.add(s);
    });
  });
}
function setMarkerState(mats, focusId) {
  NERVE_IDS.forEach(function (id) {
    const m = mats[id]; if (!m) return;
    if (focusId && id === focusId) {
      m.color.copy(HL_COLOR); m.emissive.copy(HL_EMISSIVE); m.emissiveIntensity = 0.3;
      m.transparent = false; m.opacity = 1;
    } else if (focusId) {
      m.color.setHex(0x8a8172); m.emissive.setHex(0x000000); m.emissiveIntensity = 0;
      m.transparent = true; m.opacity = 0.75;
    } else {
      m.color.setHex(0x8a8172); m.emissive.setHex(0x000000); m.emissiveIntensity = 0;
      m.transparent = false; m.opacity = 1;
    }
    m.needsUpdate = true;
  });
}

// =====================================================================
// GAME SCENE — typing game ke stage par asal 3D brainstem + cerebellum.
// Current nerve ka marker YELLOW chamakta hai, context ghost rehta hai.
// Lazy: stage ke paas aane par init.
// =====================================================================
(function gameScene() {
  const wrap = document.getElementById('ngl');
  const loadingEl = document.getElementById('nglLoading');
  const viewLabelEl = document.getElementById('nViewLabel');
  if (!wrap) return;

  let started = false, active = false;
  let renderer, scene, camera, controls, clock;
  let ctxMeshes = [];
  let markerMats = {};
  let currentBone = null;
  let rafId = null;
  let modelScaler = null, baseScale = 1, popT = 0, prevT = 0;
  let sparkPts = null, sparkVel = null, sparkLife = 0;
  let lastViewLabel = '';

  function setBone(id) {
    currentBone = id;
    setMarkerState(markerMats, id);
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
    camera.position.set(0.4, 0.3, 6.0);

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
    const ctx = new THREE.Group();
    model.add(ctx);
    scaler.add(model);
    outer.add(scaler);
    scene.add(outer);
    makeMarkers(model, markerMats);

    let loaded = 0;
    loadContext(loader, function (obj) {
      obj.traverse(function (child) {
        if (child.isMesh) {
          child.material = contextMaterial();
          // game scene mein context hamesha halka ghost — marker hero hai
          child.material.color.copy(GHOST_COLOR);
          child.material.transparent = true;
          child.material.opacity = 0.5;
          ctxMeshes.push(child);
        }
      });
      ctx.add(obj);
      loaded++;
      loadingEl.textContent = '3D brainstem load ho raha hai… ' + loaded + '/' + CONTEXT_FILES.length;
    }, function (failed) {
      if (failed > 0) {
        loadingEl.textContent = 'Kuch 3D files load nahi huin (' + failed + '). Internet/file check karo.';
      } else {
        loadingEl.style.display = 'none';
      }
      outer.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(ctx);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const s = 3.6 / Math.max(size.x, size.y, size.z);
      scaler.scale.setScalar(s);
      modelScaler = scaler; baseScale = s;
      initSparks();
      // centre offset scaler par (cage hero wali seekh) — rotation orbit na kare
      scaler.position.set(-center.x * s, -center.y * s, -center.z * s);
      outer.position.set(0, 0, 0);
      const cur = (window.SAN_getCurrentBone && window.SAN_getCurrentBone()) || currentBone;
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
    if (!sparkPts || !NERVE_POS[id]) return;
    // marker ki world jagah (model local -> world)
    const p = NERVE_POS[id];
    const v = new THREE.Vector3(p[0], p[1], p[2]);
    // model group ko dhoondo: sparkPts scene mein hai, marker model mein —
    // scaler transform ka asaan badal: current nerve ke meshes nahi, is liye
    // scene ke kisi context mesh se transform lo
    if (ctxMeshes.length) ctxMeshes[0].localToWorld(v);
    const pos = sparkPts.geometry.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = v.x + (Math.random() - 0.5) * 0.3;
      pos[i + 1] = v.y + (Math.random() - 0.5) * 0.3;
      pos[i + 2] = v.z + (Math.random() - 0.5) * 0.3;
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
  window.addEventListener('san:correct', function (e) {
    if (e.detail && e.detail.id) burst(e.detail.id);
  });

  function loop() {
    if (!active) { rafId = null; return; }
    rafId = requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    const dt = Math.min(t - prevT, 0.05); prevT = t;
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
      if (lbl !== lastViewLabel) { lastViewLabel = lbl; viewLabelEl.textContent = 'Brainstem · ' + lbl; }
    }
    controls.update();
    renderer.render(scene, camera);
  }

  window.SAN3D = {
    show: function () {
      init();
      active = true;
      resize();
      const cur = (window.SAN_getCurrentBone && window.SAN_getCurrentBone()) || currentBone;
      if (cur) setBone(cur);
      if (!rafId) { clock && (clock = new THREE.Clock()); loop(); }
    },
    hide: function () { active = false; }
  };

  window.addEventListener('san:bone', function (e) {
    if (e.detail && e.detail.id) {
      currentBone = e.detail.id;
      if (started) setBone(currentBone);
    }
  });

  (function lazyShow() {
    const s3 = document.getElementById('nStage3d');
    if (!s3) return;
    if (!window.IntersectionObserver) { window.SAN3D.show(); return; }
    const io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { io.disconnect(); window.SAN3D.show(); }
    }, { rootMargin: '240px' });
    io.observe(s3);
  })();
})();

// =====================================================================
// HERO SHOW — section ke top par LIVE 3D brainstem. Koi VIDEO nahi:
// wahi asal BodyParts3D pieces, real-time scene. Hamesha KHAMOSH.
// Cycle: brainstem assembled ghoomta hai -> pieces halki phailti hain ->
// ek ek nerve ka marker YELLOW highlight + label ke saath focus hota
// hai -> wapas jud jata hai, loop.
// =====================================================================
(function heroShow() {
  const heroWrap = document.getElementById('nervesHeroGl');
  const heroBox = document.getElementById('nervesHeroShow');
  if (!heroWrap || !heroBox) return;
  const labelEl = document.getElementById('nervesHeroLabel');
  const nameEl = document.getElementById('nervesHeroBoneName');
  const hintEl = document.getElementById('nervesHeroBoneHint');
  const svgEl = document.getElementById('nervesHeroSvg');
  const lineEl = document.getElementById('nervesHeroLine');
  const dotEl = document.getElementById('nervesHeroDot');

  const BONE_INFO = {};
  if (typeof window.NERVES_BONES !== 'undefined') window.NERVES_BONES.forEach(function (b) { BONE_INFO[b.id] = b; });
  // focus tour — CN I se CN XII tak, tartib se
  const TOUR = NERVE_IDS.slice();
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let hRenderer, hScene, hCamera, hClock;
  let hOuter, hRot, hScaler, hModel, hCtx;
  let hPieces = [];
  let hMarkerMats = {};
  let hMarkerMeshes = {}; // id -> [meshes] label anchor ke liye
  let hReady = false, hVisible = true;
  let hLocalH = 1, hMaxDist = 1;

  const T_ASSEMBLED = 2.8, T_MOVE = 1.6, T_FOCUS = 2.3;
  let phase = 'assembled', phaseT = 0, tourIdx = -1;
  let explodeF = 0, focusId = null;

  let autoRotY = 0.5, userRotY = 0, userRotX = 0;
  let dragging = false, lastPX = 0, lastPY = 0, idleT = 99;
  let lblX = 0, lblY = 0, lblInit = false;

  function heroMat() {
    return new THREE.MeshStandardMaterial({ color: 0xf6f0e0, roughness: 0.62, metalness: 0 });
  }

  function setHeroFocus(id) {
    focusId = id;
    hPieces.forEach(function (p) {
      p.meshes.forEach(function (m) {
        if (!id) {
          m.material.color.setHex(0xf6f0e0);
          m.material.emissive.setHex(0x000000); m.material.emissiveIntensity = 0;
          m.material.transparent = false; m.material.opacity = 1;
        } else {
          m.material.color.copy(GHOST_COLOR);
          m.material.emissive.setHex(0x000000); m.material.emissiveIntensity = 0;
          m.material.transparent = true; m.material.opacity = 0.38;
        }
        m.material.needsUpdate = true;
      });
    });
    setMarkerState(hMarkerMats, id);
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
    hCamera.position.set(0.4, 0.3, 6.2);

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
    hCtx = new THREE.Group();
    hModel.add(hCtx);
    hScaler.add(hModel); hRot.add(hScaler); hOuter.add(hRot);
    hScene.add(hOuter);

    // markers — model local space mein (explode se nahi hilte, jagah sabit)
    const geo = new THREE.SphereGeometry(MARKER_R, 20, 14);
    NERVE_IDS.forEach(function (id) {
      const p = NERVE_POS[id];
      const mat = markerMaterial();
      hMarkerMats[id] = mat;
      hMarkerMeshes[id] = [];
      [-1, 1].forEach(function (sgn) {
        const s = new THREE.Mesh(geo, mat);
        s.position.set(p[0] * sgn, p[1], p[2]);
        hModel.add(s);
        hMarkerMeshes[id].push(s);
      });
    });

    const loader = new OBJLoader();
    loadContext(loader, function (obj) {
      const meshes = [];
      obj.traverse(function (child) {
        if (child.isMesh) { child.material = heroMat(); meshes.push(child); }
      });
      const cbox = new THREE.Box3().setFromObject(obj);
      const piece = {
        obj: obj, meshes: meshes, localBox: cbox,
        centroid: cbox.getCenter(new THREE.Vector3()),
        dir: new THREE.Vector3(), dist: 0, phase: Math.random() * Math.PI * 2
      };
      hPieces.push(piece);
      hCtx.add(obj);
    }, function () { finishHero(); });

    function finishHero() {
      if (!hPieces.length) return;
      const union = new THREE.Box3();
      hPieces.forEach(function (p) { union.union(p.localBox); });
      const centre = union.getCenter(new THREE.Vector3());
      const usize = union.getSize(new THREE.Vector3());
      hLocalH = usize.z || 1;
      hMaxDist = 0.0001;
      hPieces.forEach(function (p) {
        p.dir.copy(p.centroid).sub(centre);
        p.dist = p.dir.length();
        if (p.dist > hMaxDist) hMaxDist = p.dist;
        if (p.dist > 0.0001) p.dir.divideScalar(p.dist); else p.dir.set(0, 0, 1);
      });
      hOuter.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(hCtx);
      const wcentre = box.getCenter(new THREE.Vector3());
      const wsize = box.getSize(new THREE.Vector3());
      const s = 2.6 / (Math.max(wsize.x, wsize.y, wsize.z) || 1);
      hScaler.scale.setScalar(s);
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
    if (!focusId || !hMarkerMeshes[focusId] || !hMarkerMeshes[focusId].length) return;
    hOuter.updateMatrixWorld(true);
    const acc = new THREE.Vector3();
    hMarkerMeshes[focusId].forEach(function (m) {
      const v = new THREE.Vector3();
      m.getWorldPosition(v);
      acc.add(v);
    });
    acc.divideScalar(hMarkerMeshes[focusId].length);
    acc.project(hCamera);
    const sx = (acc.x * 0.5 + 0.5) * w;
    const sy = (-acc.y * 0.5 + 0.5) * h;
    const side = sx < w / 2 ? 1 : -1;
    const hw = labelEl.offsetWidth / 2, hh = labelEl.offsetHeight / 2;
    const tx = Math.max(hw + 6, Math.min(w - hw - 6, sx + side * w * 0.17));
    const ty = Math.max(hh + 6, Math.min(h - hh - 30, sy - h * 0.12));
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

    if (focusId && hMarkerMats[focusId]) {
      hMarkerMats[focusId].emissiveIntensity = 0.26 + 0.13 * (0.5 + 0.5 * Math.sin(t * 3.2));
    }

    hRenderer.render(hScene, hCamera);
    updateLabel(heroWrap.clientWidth, heroWrap.clientHeight);
  }

  window.__CN = function () {
    let markerNDC = null;
    try {
      if (focusId && hMarkerMeshes[focusId]) {
        hOuter.updateMatrixWorld(true);
        const v = new THREE.Vector3();
        hMarkerMeshes[focusId][0].getWorldPosition(v);
        const p = v.clone().project(hCamera);
        markerNDC = [p.x, p.y, p.z];
      }
    } catch (e) { markerNDC = 'err:' + e.message; }
    return {
      ready: hReady, pieces: hPieces.length, phase: phase, focus: focusId,
      scale: hScaler ? hScaler.scale.x : null,
      rotY: hRot ? hRot.rotation.y : null,
      visible: hVisible, markerNDC: markerNDC,
      label: nameEl ? nameEl.textContent : null
    };
  };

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
