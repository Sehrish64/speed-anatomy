// Speed Anatomy — EXPLORE panel ke LIVE mini 3D previews
// Skull aur Hand cards ke andar chhote rotating previews — wahi asal
// BodyParts3D models jo bade scenes use karte hain, bas chhota canvas.
// Har preview mein naam-label tour: ek haddi peeli chamakti hai aur
// us ka naam chip par aata hai (bare hero show ka chhota roop).
// Halka rakhne ke liye: lazy init (card pehli dafa nazar aane par),
// off-screen / hidden-tab par pause, pixelRatio cap 1.5, ek hi shared
// render loop. WebGL ya model fail ho jaye to poster image hi rehti hai.
import * as THREE from 'three';
import { OBJLoader } from './glb-loader.js';

const SKULL_FILES = {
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
const HAND_FILES = {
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
const CAGE_FILES = {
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
const SETS = {
  skull: { dir: 'models/', files: SKULL_FILES,
           tour: ['frontal', 'parietal', 'zygomatic', 'temporal', 'maxilla', 'mandible', 'occipital', 'nasal'] },
  hand:  { dir: 'models-hand/', files: HAND_FILES,
           tour: ['scaphoid', 'capitate', 'metacarpal-3', 'proximal-thumb', 'hamate', 'distal-middle', 'pisiform', 'trapezium'] },
  cage:  { dir: 'models-cage/', files: CAGE_FILES,
           tour: ['sternum', 'rib-1', 'rib-4', 'rib-7', 'rib-10', 'thoracic-1', 'thoracic-6', 'thoracic-12'] }
};
const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

// WebGL na mile (Brave Shields / in-app webview / GPU context loss) to
// mini preview khaamosh na rahe — naam wale label par saaf paighaam aaye.
const WEBGL_FALLBACK_MSG = '3D is browser mein band hai — page ko Chrome mein kholein, ya Brave Shields mein fingerprinting allow karein';
function webglOK() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; }
}
function makeRenderer() {
  if (!webglOK()) return null;
  try { return new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
}

function boneName(setKey, id) {
  const list = setKey === 'skull'
    ? (typeof BONES !== 'undefined' ? BONES : [])
    : setKey === 'cage'
    ? (typeof CAGE_BONES !== 'undefined' ? CAGE_BONES : [])
    : (typeof HAND_BONES !== 'undefined' ? HAND_BONES : []);
  for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
  return id;
}

const previews = [];
const clock = new THREE.Clock();

function makePreview(el) {
  const key = el.getAttribute('data-preview3d');
  const set = SETS[key];
  if (!set) return;
  const label = el.querySelector('.idx-preview-name');
  const pv = { el, key, set, label, ready: false, visible: false, tourIdx: -1, tourTimer: 0 };

  function init() {
    if (pv.ready || pv.initing) return;
    pv.initing = true;
    try {
      const w = el.clientWidth || 260, h = el.clientHeight || 92;
      const renderer = makeRenderer();
      if (!renderer) {
        // WebGL band hai — poster image ke upar naam-label ki jagah
        // wajah saaf likh do, taake khaali ghoomta preview na lage.
        if (label) {
          label.textContent = WEBGL_FALLBACK_MSG;
          label.style.opacity = '1';
          label.style.whiteSpace = 'normal';
          label.style.fontSize = '.52rem';
          label.style.lineHeight = '1.35';
        }
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h);
      renderer.setClearColor(0x000000, 0);
      el.appendChild(renderer.domElement);
      renderer.domElement.style.pointerEvents = 'none'; // display-only preview — tap card par jaye, canvas par na ruke

      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight(0xfff4e0, 0x33261a, 0.95));
      const dir = new THREE.DirectionalLight(0xffffff, 1.7);
      dir.position.set(2.5, 3.5, 4.5);
      scene.add(dir);

      const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 10000);
      const outer = new THREE.Group();       // ye ghoomta hai
      const centerWrap = new THREE.Group();  // centering ke liye
      const flip = new THREE.Group();        // haath BP3D mein ulta latka hai
      const model = new THREE.Group();
      model.rotation.x = -Math.PI / 2;       // BP3D Z-up -> Y-up (app3d/hand3d jaisa)
      if (key === 'hand') flip.rotation.z = Math.PI;
      outer.add(centerWrap);
      centerWrap.add(flip);
      flip.add(model);
      outer.rotation.set(0.06, 0.5, 0);
      scene.add(outer);

      const baseMat = new THREE.MeshStandardMaterial({ color: 0xf6f0e0, roughness: 0.62, metalness: 0 });
      const hlMat = new THREE.MeshStandardMaterial({ color: 0xffd21f, emissive: 0xffd21f, emissiveIntensity: 0.5, roughness: 0.5, metalness: 0 });
      const byBone = {};
      const loader = new OBJLoader();
      const ids = Object.keys(set.files);
      let pending = 0;
      ids.forEach(id => { pending += set.files[id].length; });

      function finish() {
        // bbox hamesha outer ke BINA rotation ke lo: world centre ko
        // rotated frame mein offset bana kar lagane se model orbit mein
        // phisal jata hai (haath ka centre Y-axis par nahi hota).
        outer.rotation.set(0, 0, 0);
        scene.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(centerWrap);
        if (box.isEmpty()) return;
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        centerWrap.position.set(-center.x, -center.y, -center.z);
        outer.rotation.set(0.06, 0.5, 0);
        const fov = camera.fov * Math.PI / 180;
        const fitH = (size.y / 2) / Math.tan(fov / 2);
        const fitW = (Math.max(size.x, size.z) / 2) / (Math.tan(fov / 2) * camera.aspect);
        const dist = Math.max(fitH, fitW) * 1.22;
        camera.position.set(0, 0, dist);
        camera.near = Math.max(dist / 100, 0.1);
        camera.far = dist * 40;
        camera.updateProjectionMatrix();
        camera.lookAt(0, 0, 0);
        pv.ready = true;
        el.classList.add('on');
        stepTour(); // pehli haddi + naam foran
        renderer.render(scene, camera);
      }
      ids.forEach(id => {
        byBone[id] = [];
        set.files[id].forEach(file => {
          loader.load(set.dir + file, obj => {
            obj.traverse(child => {
              if (child.isMesh) { child.material = baseMat; byBone[id].push(child); }
            });
            model.add(obj);
            if (--pending === 0) finish();
          }, undefined, () => { if (--pending === 0) finish(); });
        });
      });

      function stepTour() {
        pv.tourIdx = (pv.tourIdx + 1) % set.tour.length;
        const id = set.tour[pv.tourIdx];
        ids.forEach(bid => byBone[bid].forEach(m => { m.material = (bid === id) ? hlMat : baseMat; }));
        if (label) {
          label.style.opacity = '0';
          setTimeout(() => { label.textContent = boneName(key, id); label.style.opacity = '1'; }, 180);
        }
      }
      pv.stepTour = stepTour;
      pv.renderer = renderer; pv.scene = scene; pv.camera = camera; pv.outer = outer;

      pv.resize = function () {
        const nw = el.clientWidth, nh = el.clientHeight;
        if (!nw || !nh) return;
        renderer.setSize(nw, nh);
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
      };
      window.addEventListener('resize', pv.resize);
    } catch (e) { /* WebGL nahi — poster image hi kaafi hai */ }
  }

  pv.init = init;
  previews.push(pv);

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(en => {
      pv.visible = en[0].isIntersecting;
      if (pv.visible) init();
    }, { threshold: 0.12, rootMargin: '80px' });
    io.observe(el);
  } else {
    pv.visible = true;
    init();
  }
}

document.querySelectorAll('[data-preview3d]').forEach(makePreview);

// ek shared loop — sirf visible previews render hote hain
(function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (document.hidden) return;
  for (const pv of previews) {
    if (!pv.ready || !pv.visible || !pv.renderer) continue;
    if (!REDUCED) {
      pv.outer.rotation.y += dt * 0.28;      // ahista ghoomna
      pv.tourTimer += dt;
      if (pv.tourTimer >= 2.4) { pv.tourTimer = 0; pv.stepTour(); }
    }
    pv.renderer.render(pv.scene, pv.camera);
  }
})();
