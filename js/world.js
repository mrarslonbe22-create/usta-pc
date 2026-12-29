// 3D dvijok: renderer, yorug'lik, kamera rejimlari, animatsiya.
// Do'kon metrda qurilgan ("env"). Yig'ish paytida env kattalashadi (makro rejim), detallar esa o'z o'lchamida qoladi.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const BENCH_Y = 2;          // makro rejimda stol usti
export const F = 11;               // makro kattalashtirish: korpus 5 birlik = 0.45 m
export const WP = new THREE.Vector3(3.2, 0.92, -3.72); // stoldagi ish nuqtasi (metr)
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const coarse = matchMedia('(pointer: coarse)').matches; // telefon yoki planshet

export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
export const canvas = renderer.domElement;

export const scene = new THREE.Scene();
// Kun vaqtlari: tong, kunduz, oqshom, tun
const sky = (a, b, d) => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(0, a); l.addColorStop(0.55, b); l.addColorStop(1, d); g.fillStyle = l; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const TIMES = [
  { n: 'Tong', key: 2.7, col: 0xffcf9c, pos: [-7.5, 4.4, 11], hemi: 0.27, env: 0.32, lamp: 1, night: 0.1, sky: sky('#7fa6c4', '#c9d5d6', '#f6d9b4') },
  { n: 'Kunduz', key: 3.1, col: 0xffe2ba, pos: [-5.2, 6.4, 11.5], hemi: 0.3, env: 0.34, lamp: 1, night: 0, sky: sky('#5f8db4', '#a9c3cf', '#ecd9bd') },
  { n: 'Oqshom', key: 2.6, col: 0xff9450, pos: [-8.5, 3.4, 10.5], hemi: 0.2, env: 0.26, lamp: 1.1, night: 0.6, sky: sky('#31456e', '#b87a78', '#ffb072') },
  { n: 'Tun', key: 0.45, col: 0x9db8ff, pos: [-4, 8, 11], hemi: 0.1, env: 0.17, lamp: 1.3, night: 1, sky: sky('#070d1e', '#101a33', '#1d2743') },
];
let now_ = TIMES[1]; export const timeHooks = [];
export function setTime(i) { now_ = TIMES[i % TIMES.length]; scene.background = now_.sky; timeHooks.forEach((f) => f(now_.night)); setMacro(macro); }
export const env = new THREE.Group(); scene.add(env);
export const people = new THREE.Group(); scene.add(people);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

export const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 400);
export const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.enablePan = false; controls.enabled = false;
controls.minDistance = 3; controls.maxDistance = 20; controls.maxPolarAngle = 1.45;
controls.mouseButtons = { LEFT: null, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
controls.touches = { ONE: null, TWO: THREE.TOUCH.DOLLY_ROTATE };
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const ao = new GTAOPass(scene, camera, 4, 4); ao.blendIntensity = 0.9; composer.addPass(ao);
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.5, 1.05);
composer.addPass(bloom); composer.addPass(new OutputPass());

// ---------- yordamchilar ----------
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.1, ...o });
export const metal = (color = 0xb8bec6, r = 0.32) => M(color, { metalness: 0.92, roughness: r });
export function box(w, h, d, mat, x = 0, y = 0, z = 0, r = 0) {
  const g = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}
export function cyl(rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}
export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const rep = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
let meas = null;
export function label(text, { bg = '#f4ead4', fg = '#1d2a2c', size = 0.5 } = {}) {
  const font = '700 50px "Golos Text", sans-serif'; meas ??= document.createElement('canvas').getContext('2d'); meas.font = font; const w = Math.max(text.length < 3 ? 256 : 170, Math.ceil(meas.measureText(text).width) + 60);
  const t = canvasTex(w, 96, (g) => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, 88, 22); g.fill(); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 51); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false })), h = size * 0.375; s.scale.set((h * w) / 96, h, 1); s.renderOrder = 20; return s;
}
export function dispose(o) { o.removeFromParent(); o.traverse((m) => { if (m.isMesh && !m.isSkinnedMesh) m.geometry.dispose(); }); }

// ---------- tween ----------
const tweens = new Set();
export const ease = {
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), soft: (t) => t * t * (3 - 2 * t),
  out: (t) => 1 - Math.pow(1 - t, 3), in: (t) => t * t, lin: (t) => t,
  bounce: (t) => { const n = 7.56, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984; },
};
export function tween(dur, fn, e = ease.io) { return new Promise((res) => { const w = { t: 0, dur, fn, e, res }; tweens.add(w); }); }
export const wait = (s) => tween(s, () => {}, ease.lin);
export function moveTo(o, p, dur = 0.5, e = ease.io, arc = 0) {
  const a = o.position.clone(), b = p.clone();
  return tween(dur, (k) => { o.position.lerpVectors(a, b, k); if (arc) o.position.y += Math.sin(Math.min(1, k) * Math.PI) * arc; }, e);
}

// ---------- yorug'lik ----------
const hemi = new THREE.HemisphereLight(0xdfeef2, 0x6a5140, 0.55); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffe2ba, 2.3); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 4; scene.add(key, key.target);
const lamp = new THREE.SpotLight(0xffd9ae, 60, 14, 0.75, 0.7, 1.8); lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.radius = 5; scene.add(lamp, lamp.target);
const fillA = new THREE.PointLight(0xfff0dc, 0, 9, 1.7), fillB = new THREE.PointLight(0x7fd8e6, 0, 8, 1.7); scene.add(fillA, fillB);
export const pcLight = new THREE.PointLight(0x55ddff, 0, 8, 1.5); pcLight.position.set(0.3, 4.1, 0.25); scene.add(pcLight);

export const quality = { mode: 'auto', ao: true, bloom: true, lamp: true };
// Grafika: past | mid | high | auto (telefonda o'rtadan, kompyuterda yuqoridan boshlanadi)
export function setQuality(m) {
  quality.mode = m; const q = m === 'auto' ? (coarse ? 'mid' : 'high') : m, dpr = devicePixelRatio || 1;
  quality.ao = q === 'high'; quality.bloom = q !== 'low'; quality.lamp = q === 'high'; const sz = q === 'high' ? 2048 : q === 'mid' ? 1536 : 1024;
  if (key.shadow.mapSize.x !== sz) { key.shadow.mapSize.set(sz, sz); key.shadow.map?.dispose(); key.shadow.map = null; }
  const n = q === 'low' ? 0 : 4; for (const t of [composer.renderTarget1, composer.renderTarget2]) if (t.samples !== n) { t.samples = n; t.dispose(); }
  renderer.setPixelRatio(Math.min(dpr, q === 'high' ? 2 : q === 'mid' ? 1.5 : 1)); slow = 0; resize(); setMacro(macro);
}
export let macro = false;
export function setMacro(on) {
  macro = on; people.visible = !on; controls.enabled = false;
  env.scale.setScalar(on ? F : 1); on ? env.position.set(-WP.x * F, BENCH_Y - WP.y * F, -WP.z * F) : env.position.set(0, 0, 0);
  const sc = key.shadow.camera;
  if (on) {
    key.position.set(-5.5, 13, 7); key.color.set(0xffe2ba); key.target.position.set(0, 1.5, -1); Object.assign(sc, { left: -10, right: 10, top: 9, bottom: -8, near: 1, far: 32 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025;
    lamp.position.set(0.5, 7.6, 1); lamp.target.position.set(0.5, 2, 0.2); lamp.angle = 0.75; lamp.distance = 14; lamp.castShadow = false;
    fillA.intensity = 0; fillB.position.set(-7, 5, -5.5); fillB.distance = 14; camera.near = 0.1; camera.far = 400;
    ao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 12 });
  } else {
    key.position.set(...now_.pos); key.color.set(now_.col); key.target.position.set(0.4, 0, 0.6); Object.assign(sc, { left: -8.5, right: 8.5, top: 7, bottom: -6, near: 1, far: 28 }); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02;
    lamp.position.set(0.2, 3.1, -0.9); lamp.target.position.set(0.2, 0, -1.2); lamp.angle = 1.2; lamp.distance = 11; lamp.castShadow = quality.lamp; lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.02; lamp.shadow.camera.near = 0.3;
    fillA.position.set(-3.2, 2.7, -2.2); fillB.position.set(5.2, 2.1, 0.8); fillB.distance = 6; camera.near = 0.06; camera.far = 160;
    ao.updateGtaoMaterial({ radius: 0.28, distanceExponent: 1.3, thickness: 0.6, scale: 1.15, samples: 12 });
  }
  bloom.threshold = on ? 1.05 : 1.3; bloom.strength = on ? 0.42 : 0.34; sc.updateProjectionMatrix(); camera.updateProjectionMatrix(); setRoom(1);
}
// Xona chirog'i: 1 = to'liq, 0 = qorong'i (RGB ko'rinishi uchun)
export function setRoom(k) {
  if (macro) { hemi.intensity = 0.1 + 0.42 * k; key.intensity = 0.4 + 1.9 * k; lamp.intensity = 6 + 54 * k; fillB.intensity = 22 * k; scene.environmentIntensity = 0.1 + 0.3 * k; } else { const n = now_; hemi.intensity = n.hemi * k; key.intensity = n.key * k; lamp.intensity = 17 * n.lamp * k; fillA.intensity = 5 * n.lamp * k; fillB.intensity = 3.5 * k; scene.environmentIntensity = n.env; }
}

// ---------- konfetti ----------
const bits = [];
export function burst(pos, { n = 60, colors = [0xe06a35, 0xe5b93c, 0x2f8f84, 0xf4ead4], up = 6, size = 0.09, g = 9 } = {}) {
  if (reduced) n = Math.min(n, 12);
  const geo = new THREE.PlaneGeometry(size, size * 0.6);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide, roughness: 0.6 }));
    m.position.copy(pos); m.userData = { v: V((Math.random() - 0.5) * up, up * (0.4 + Math.random() * 0.7), (Math.random() - 0.5) * up), l: 1 + Math.random() * 1.4, s: Math.random() * 9, g }; scene.add(m); bits.push(m);
  }
}

// ---------- kamera: makro ko'rinishlar ----------
const aspectK = () => { const a = camera.aspect; return a >= 1.45 ? 1 : Math.min(1.9, Math.pow(1.45 / a, 0.62)); };
export const portrait = () => camera.aspect < 0.95;
export const look = V(0, 0, 0); // kamera qarab turgan nuqta
let lastView = null, camJob = 0, slow = 0;
export const stopCam = () => { camJob++; lastView = null; controls.enabled = false; };
export function view(target, dir, dist, dur = 1.1) {
  lastView = [target, dir, dist];
  const id = ++camJob, p0 = camera.position.clone(), t0 = look.clone(), p1 = target.clone().add(dir.clone().normalize().multiplyScalar(dist * aspectK()));
  controls.enabled = false;
  return tween(reduced ? 0.01 : dur, (k) => { if (id !== camJob) return; camera.position.lerpVectors(p0, p1, k); look.lerpVectors(t0, target, k); if (k >= 1 && macro) { controls.target.copy(look); controls.enabled = true; } });
}
export function setCam(p, t, fov = 40) { stopCam(); camera.position.copy(p); look.copy(t); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
// Yotiq telefon: panel chapda turadi, shuning uchun sahna o'ngga suriladi
export const flat = () => innerHeight < 500 && camera.aspect > 1.3;
export const benchView = (x = 0.7, z = 0.3, dist = 9.6, d = 1) => (flat() ? view(V(x - dist * 0.13, BENCH_Y + 0.2, z), V(0, 1, 0.5), dist * 0.96, d) : portrait() ? view(V(x < 0 ? x : x * 0.4, BENCH_Y, z + 0.9), V(0, 1, 0.42), dist, d) : view(V(x, BENCH_Y + 0.2, z), V(0, 1, 0.62), dist, d));
export const finalView = (d = 1.6) => (portrait() ? view(V(0.1, BENCH_Y + 1.6, -0.4), V(0.05, 0.2, 1), 11, d) : view(V(-1.3, BENCH_Y + 1.8, -0.4), V(0.16, 0.18, 1), 9.6, d));

function resize() {
  const w = innerWidth, h = innerHeight; camera.aspect = w / h; camera.updateProjectionMatrix();
  renderer.setSize(w, h); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h);
  if (lastView) view(...lastView, 0.01);
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
addEventListener('resize', resize); resize();

// ---------- sikl ----------
export const ticks = new Set();
let last = performance.now(), time = 0;
function degrade() {
  if (renderer.getPixelRatio() > 1) renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() * 0.75));
  else if (quality.ao) quality.ao = false; else if (quality.lamp) { quality.lamp = lamp.castShadow = false; } else if (quality.bloom) quality.bloom = false; else if (renderer.getPixelRatio() > 0.7) renderer.setPixelRatio(0.7);
  resize();
}
function frame(now) {
  const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; time += dt;
  for (const w of [...tweens]) { w.t += dt; const k = Math.min(1, w.t / w.dur); w.fn(k >= 1 ? 1 : w.e(k), k); if (k >= 1) { tweens.delete(w); w.res(); } }
  for (const f of ticks) f(dt, time);
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], u = b.userData; u.l -= dt; u.v.y -= u.g * dt; u.v.multiplyScalar(1 - dt * 1.6); b.position.addScaledVector(u.v, dt); b.rotation.x += u.s * dt; b.rotation.y += u.s * dt * 0.7; if (u.l <= 0 || b.position.y < 0) { scene.remove(b); b.material.dispose(); bits.splice(i, 1); } }
  if (controls.enabled) { controls.update(); look.copy(controls.target); } else camera.lookAt(look);
  // Sekin qurilmada sifatni avtomatik pasaytirish
  if (quality.mode === 'auto' && time > 8 && raw < 0.3 && document.hasFocus()) slow = Math.max(0, slow + (raw > 0.036 ? raw : -raw));
  if (slow > 4) { slow = 0; degrade(); }
  ao.enabled = quality.ao; bloom.enabled = quality.bloom; composer.render(dt);
}
export const start = () => renderer.setAnimationLoop(frame);
setMacro(false);
