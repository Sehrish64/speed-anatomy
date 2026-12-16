// Speed Anatomy — GLB piece loader (OBJLoader-compatible adapter).
// Pehle har bone ek alag text .obj file se load hota tha (17–54 requests,
// MBs of text). Ab har section ka EK binary .glb (meshopt-compressed)
// load hota hai; har purani file us GLB ke andar ek NAMED node hai.
// Ye class OBJLoader ki jagah drop-in hai: .load('models-hand/x.obj', cb)
// wahi purana group wapas karta hai — andar se GLB node ka clone.
// Geometry clones ke darmiyan share hoti hai (halka), materials har
// caller apne khud ke lagata hai (pehle ki tarah).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// models dir -> us section ki ek-mesh-file GLB
export const DIR_GLB = {
  'models': 'models-glb/skull.glb',
  'models-hand': 'models-glb/hand.glb',
  'models-brain': 'models-glb/brain.glb',
  'models-nerves': 'models-glb/nerves.glb',
  'models-heart': 'models-glb/heart.glb',
  'models-muscles': 'models-glb/muscles.glb',
  'models-arteries': 'models-glb/arteries.glb',
  'models-cage': 'models-glb/cage.glb',
  'models-shoulder': 'models-glb/shoulder.glb',
  'models-arm': 'models-glb/arm.glb',
  'models-elbow': 'models-glb/elbow.glb',
  'models-forearm': 'models-glb/forearm.glb',
  'models-wrist': 'models-glb/wrist.glb',
  'models-hip': 'models-glb/hip.glb',
  'models-thigh': 'models-glb/thigh.glb',
  'models-knee': 'models-glb/knee.glb',
  'models-leg': 'models-glb/leg.glb',
  'models-ankle': 'models-glb/ankle.glb',
  'models-foot': 'models-glb/foot.glb'
};

const gltfLoader = new GLTFLoader();
gltfLoader.setMeshoptDecoder(MeshoptDecoder);

const sceneCache = new Map(); // glbUrl -> Promise<THREE.Scene>

function setLoadingPct(pct) {
  // jahan bhi "load ho raha/rahi hai…" wala label hai, wahan asal
  // download % dikhao — ek hi GLB hai, progress sach bolta hai.
  document.querySelectorAll('[id$="Loading"]').forEach(function (el) {
    if (/load ho rah/i.test(el.textContent) || /%$/.test(el.textContent.trim())) {
      const base = el.textContent.replace(/….*$/, '…');
      el.textContent = base + ' ' + pct + '%';
    }
  });
}

// GitHub push sirf UTF-8 text leta hai, is liye repo mein har GLB
// base64 text (.glb.b64) ki surat mein rehti hai — yahan fetch karke
// decode + parse kar lete hain. Site par asar bilkul wahi purana hai.
function b64ToBytes(b64) {
  const bin = atob(b64.replace(/\s+/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function fetchSection(glbUrl) {
  if (!sceneCache.has(glbUrl)) {
    sceneCache.set(glbUrl, new Promise(function (resolve, reject) {
      fetch(glbUrl + '.b64').then(function (r) {
        if (!r.ok) throw new Error('GLB fetch fail ' + r.status + ': ' + glbUrl);
        const total = +r.headers.get('Content-Length') || 0;
        if (!r.body || !r.body.getReader) return r.text();
        const reader = r.body.getReader();
        const dec = new TextDecoder();
        let out = '', loaded = 0;
        function pump() {
          return reader.read().then(function (res) {
            if (res.done) return out;
            loaded += res.value.length;
            if (total) setLoadingPct(Math.min(99, Math.round(loaded / total * 100)));
            out += dec.decode(res.value, { stream: true });
            return pump();
          });
        }
        return pump();
      }).then(function (txt) {
        setLoadingPct(100);
        return gltfLoader.parseAsync(b64ToBytes(txt).buffer, '');
      }).then(function (gltf) { resolve(gltf.scene); }, reject);
    }));
  }
  return sceneCache.get(glbUrl);
}

// section ki GLB peeche se fetch kar lo (swap/click foran ho jaye)
export function preloadSection(dir) {
  const url = DIR_GLB[dir];
  if (url) fetchSection(url).catch(function () { /* preload fail = click par dobara koshish */ });
}

export class OBJLoader {
  load(url, onLoad, onProgress, onError) {
    const slash = url.lastIndexOf('/');
    const dir = slash >= 0 ? url.slice(0, slash) : '';
    const base = url.slice(slash + 1).replace(/\.obj$/, '');
    const glbUrl = DIR_GLB[dir];
    if (!glbUrl) {
      if (onError) onError(new Error('GLB mapping nahi: ' + url));
      return;
    }
    fetchSection(glbUrl).then(function (scene) {
      const node = scene.getObjectByName(base);
      if (!node) {
        if (onError) onError(new Error('GLB mein hissa nahi mila: ' + base));
        return;
      }
      if (onProgress) onProgress({ loaded: 1, total: 1 });
      onLoad(node.clone(true));
    }, function (err) {
      if (onError) onError(err);
    });
  }

  parse() {
    // purana SA_MODELS inline-text rasta — GLB duniya mein maujud nahi.
    throw new Error('OBJ parse supported nahi (GLB loader)');
  }
}
