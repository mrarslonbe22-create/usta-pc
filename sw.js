// Internetsiz ishlash uchun kesh. assets/ yoki vendor/ o'zgarsa, NOM ni yangilang.
const NOM = 'usta-pc-4';
const CORE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "js/assembly.js",
  "js/audio.js",
  "js/catalog.js",
  "js/cine.js",
  "js/data.js",
  "js/main.js",
  "js/models.js",
  "js/people.js",
  "js/player.js",
  "js/shop.js",
  "js/world.js",
  "assets/anims.json",
  "assets/owner.json",
  "assets/mentor.json",
  "assets/m1.json",
  "assets/f1.json",
  "vendor/three/addons/controls/OrbitControls.js",
  "vendor/three/addons/environments/RoomEnvironment.js",
  "vendor/three/addons/geometries/RoundedBoxGeometry.js",
  "vendor/three/addons/loaders/GLTFLoader.js",
  "vendor/three/addons/math/SimplexNoise.js",
  "vendor/three/addons/postprocessing/EffectComposer.js",
  "vendor/three/addons/postprocessing/GTAOPass.js",
  "vendor/three/addons/postprocessing/MaskPass.js",
  "vendor/three/addons/postprocessing/OutputPass.js",
  "vendor/three/addons/postprocessing/Pass.js",
  "vendor/three/addons/postprocessing/RenderPass.js",
  "vendor/three/addons/postprocessing/ShaderPass.js",
  "vendor/three/addons/postprocessing/UnrealBloomPass.js",
  "vendor/three/addons/shaders/CopyShader.js",
  "vendor/three/addons/shaders/GTAOShader.js",
  "vendor/three/addons/shaders/LuminosityHighPassShader.js",
  "vendor/three/addons/shaders/OutputShader.js",
  "vendor/three/addons/shaders/PoissonDenoiseShader.js",
  "vendor/three/addons/utils/BufferGeometryUtils.js",
  "vendor/three/build/three.core.min.js",
  "vendor/three/build/three.module.min.js"
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NOM).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('usta-pc-') && n !== NOM).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
const saqla = async (req, res) => { if (res.ok || res.type === 'opaque') (await caches.open(NOM)).put(req, res.clone()); return res; };
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (u.origin !== location.origin && !font) return;
  // Og'ir va o'zgarmas fayllar keshdan, kod va sahifa avval internetdan olinadi
  if (font || /\/(assets|vendor)\//.test(u.pathname)) e.respondWith(caches.match(r).then((c) => c || fetch(r).then((res) => saqla(r, res))));
  else e.respondWith(fetch(r).then((res) => saqla(r, res)).catch(() => caches.match(r, { ignoreSearch: true }).then((c) => c || Response.error())));
});
