// Do'kon binosi va jihozlari (metrda). Devor, vitrina, javonlar, kassa, ish stoli, ko'cha.
import * as THREE from 'three';
import * as W from './world.js';
import { CATS, ACC, PARTS } from './data.js';
const { M, metal, box, cyl, canvasTex, rep, env, V } = W;

export const RX = 6, RZ = 4.5, H = 3.2;
export const DOOR = V(1.8, 0, RZ), COUNTER = V(-2.6, 0, 1.1), CUST = V(-2.1, 0, 2.05), SELL = V(-2.1, 0, 0.35);
export const RACKS = [-4.9, -3.2, -1.5].map((x, i) => ({ pos: V(x, 0, -4.16), stand: V(x, 0, -3.35), cats: CATS.slice(i * 3, i * 3 + 3) }));
// Aksessuarlar o'ng devordagi vitrina javonida turadi
export const ACCRACK = { pos: V(5.62, 0, 0.1), stand: V(4.75, 0, 0.1), cats: ACC, side: true }, SPOTS = [...RACKS, ACCRACK];
export const PCDESK = V(-3.75, 0, 0.3), BENCH = V(3.2, 0, -2.75), PARCEL = V(3.7, 0, 3.2);
// To'siqlar: [x0, z0, x1, z1]
export const walls = [[-5.85, -4.5, -0.6, -3.88, 2.3], [1.6, -4.5, 4.8, -3.08, 1.25], [-4.35, 0.74, -0.85, 1.46, 1.05], [5.15, -2.1, 6, 2.3, 2.3], [-6, 3.1, -4.6, 4.5, 1.6]]; // oxirgisi: balandlik

// ---------- teksturalar ----------
export const setWall = (hex) => wallM.color.set(hex);
const speck = (g, w, h, n, c, a) => { for (let i = 0; i < n; i++) { g.globalAlpha = Math.random() * a; g.fillStyle = c[i % c.length]; const s = 0.6 + Math.random() * 2.2; g.fillRect(Math.random() * w, Math.random() * h, s, s); } g.globalAlpha = 1; };
const noiseMap = (n = 5000, a = 0.35) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); speck(g, w, h, n, ['#fff', '#000'], a); }, false);
const woodTex = (base, dark, planks = 4) => canvasTex(1024, 1024, (g, w, h) => {
  const H1 = h / planks; g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let p = 0; p < planks; p++) {
    g.globalAlpha = 0.04 + Math.random() * 0.14; g.fillStyle = dark; g.fillRect(0, p * H1, w, H1);
    for (let i = 0; i < 90; i++) { g.globalAlpha = 0.04 + Math.random() * 0.1; g.strokeStyle = dark; g.lineWidth = 0.6 + Math.random() * 2.4; g.beginPath(); const y = p * H1 + Math.random() * H1; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + Math.random() * 16 - 8, w * 0.7, y + Math.random() * 16 - 8, w, y); g.stroke(); }
    g.globalAlpha = 0.6; g.fillStyle = dark; g.fillRect(0, p * H1, w, 2.5); g.fillRect((p * 397) % w, p * H1, 2.5, H1);
  } g.globalAlpha = 1;
});
const tile = canvasTex(1024, 1024, (g, w, h) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const l = 62 + ((i + j) % 2) * 2 + Math.random() * 2; g.fillStyle = `hsl(32 9% ${l}%)`; g.fillRect(i * 512, j * 512, 512, 512); }
  speck(g, w, h, 16000, ['#efe9df', '#5d564d', '#a08f7c'], 0.4); g.fillStyle = '#77716a'; for (let i = 0; i < 2; i++) { g.fillRect(i * 512, 0, 5, h); g.fillRect(0, i * 512, w, 5); }
});
const plaster = noiseMap(9000, 0.3);

// ---------- xona ----------
const floor = new THREE.Mesh(new THREE.PlaneGeometry(RX * 2, RZ * 2), M(0xffffff, { map: rep(tile, 8, 6), roughness: 0.52, metalness: 0 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; env.add(floor);
const wallM = M(0x2f6765, { roughness: 0.93, metalness: 0, bumpMap: rep(plaster, 4, 2), bumpScale: 0.6 }), wallW = M(0xe9e2d3, { roughness: 0.94, metalness: 0, bumpMap: plaster, bumpScale: 0.6 });
env.add(box(RX * 2, H, 0.12, wallM, 0, H / 2, -RZ - 0.06), box(0.12, H, RZ * 2, wallW, -RX - 0.06, H / 2, 0), box(0.12, H, RZ * 2, wallW, RX + 0.06, H / 2, 0));
const ceil = box(RX * 2 + 0.3, 0.12, RZ * 2 + 0.3, M(0xf1ede4, { roughness: 0.95 }), 0, H + 0.06, 0); env.add(ceil);
env.add(box(RX * 2, 0.1, 0.03, M(0xf4efe4), 0, 0.05, -RZ + 0.015), box(0.03, 0.1, RZ * 2, M(0x3b3f41), -RX + 0.015, 0.05, 0), box(0.03, 0.1, RZ * 2, M(0x3b3f41), RX - 0.015, 0.05, 0));
// Shift chiroqlari
const panel = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1da, emissiveIntensity: 1.25 });
for (const [x, z] of [[-3.2, -2.2], [0.2, -0.9], [3.2, -2.4], [-2.6, 1.4], [3.4, 1.8]]) { const p = box(1.5, 0.05, 0.2, panel, x, H - 0.03, z, 0.02); p.castShadow = false; env.add(p, box(1.56, 0.04, 0.26, metal(0x4a5052), x, H - 0.005, z)); }

// Vitrina va eshik
const frame = metal(0x22282b, 0.45), glassM = new THREE.MeshPhysicalMaterial({ color: 0xdcecee, transparent: true, opacity: 0.12, roughness: 0.03, metalness: 0, depthWrite: false });
const pane = (w, h, x, y, p = env, z = RZ) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), glassM); m.position.set(x, y, z); p.add(m); return m; };
env.add(box(RX * 2 + 0.2, 0.5, 0.2, M(0x22282b, { roughness: 0.6 }), 0, H - 0.25, RZ), box(RX + 1.1, 0.32, 0.18, M(0x2b3134), -2.45, 0.16, RZ), box(3.5, 0.32, 0.18, M(0x2b3134), 4.25, 0.16, RZ));
for (const x of [-6, -4, -2, 0, 1.1, 2.5, 4.2, 6]) env.add(box(0.08, H, 0.14, frame, x, H / 2, RZ));
for (const [w, x] of [[1.92, -5], [1.92, -3], [1.92, -1], [1.02, 0.55], [1.62, 3.35], [1.72, 5.1]]) pane(w, 2.38, x, 1.51);
export const door = new THREE.Group(); door.position.set(1.16, 0, RZ); env.add(door);
door.add(box(0.07, 2.6, 0.05, frame, 0.03, 1.32, 0), box(0.07, 2.6, 0.05, frame, 1.25, 1.32, 0), box(1.28, 0.08, 0.05, frame, 0.64, 2.6, 0), box(1.28, 0.16, 0.05, frame, 0.64, 0.1, 0)); pane(1.16, 2.4, 0.64, 1.36, door, 0);
door.add(box(0.03, 0.6, 0.05, metal(0xd8b26a, 0.3), 1.14, 1.15, 0.05), box(0.03, 0.6, 0.05, metal(0xd8b26a, 0.3), 1.14, 1.15, -0.05));
let doorTo = 0; export const setDoor = (o) => { doorTo = o ? 1.5 : 0; };
W.ticks.add((dt) => { door.rotation.y += (doorTo - door.rotation.y) * Math.min(1, dt * 4.5); });

// ---------- belgi ----------
const signT = (t, w = 1024, h = 256, f = 170) => { const x = canvasTex(w, h, () => {}); const dr = () => { const g = x.image.getContext('2d'); g.clearRect(0, 0, w, h); g.font = `800 ${f}px "Unbounded", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(t, w / 2, h / 2 + 6); x.needsUpdate = true; }; dr(); document.fonts?.load('800 60px "Unbounded"').then(dr); return x; };
const neon = new THREE.MeshBasicMaterial({ map: signT('USTA PC'), transparent: true, color: new THREE.Color(2.6, 1.1, 0.42), side: THREE.DoubleSide });
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), neon); s.position.set(0.5, 2.62, -RZ + 0.05); env.add(s); const o = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), neon); o.position.set(-2, H + 0.5, RZ + 0.24); env.add(o, box(4.2, 1.05, 0.14, M(0x18292b), -2, H + 0.5, RZ + 0.12, 0.03)); }

// ---------- ish stoli ----------
const oak = M(0xffffff, { map: rep(woodTex('#c08a56', '#5a3417'), 1.6, 1), roughness: 0.48, metalness: 0 });
env.add(box(3.1, 0.05, 1.3, oak, 3.2, WPy() - 0.026, -3.78, 0.008)); function WPy() { return W.WP.y; }
for (const x of [1.75, 4.65]) for (const z of [-4.3, -3.25]) env.add(box(0.06, 0.88, 0.06, metal(0x3a4246, 0.5), x, 0.44, z)); env.add(box(2.9, 0.03, 0.9, M(0x7c5a3b, { roughness: 0.7 }), 3.2, 0.25, -3.8));
for (let i = 0; i < 4; i++) env.add(box(0.42, 0.3, 0.34, M([0xb98d5e, 0xc49a6a, 0xa87e52, 0xbf9463][i], { roughness: 0.9 }), 2.1 + i * 0.6, 0.42, -3.8 + (i % 2) * 0.12));
{ const t = canvasTex(1024, 680, (g, w, h) => { g.fillStyle = '#2f7168'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(215,255,245,.2)'; for (let x = 0; x <= w; x += 20) { g.lineWidth = x % 100 ? 0.7 : 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 20) { g.lineWidth = y % 100 ? 0.7 : 2; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
  const m = box(0.9, 0.0016, 0.62, M(0xffffff, { roughness: 0.92, metalness: 0, map: t }), W.WP.x + 0.08, W.WP.y, W.WP.z + 0.07); m.castShadow = false; env.add(m); }
// Stol chirog'i
{ const g = new THREE.Group(), c = M(0xd8622f, { roughness: 0.4, metalness: 0.3 }); g.position.set(4.3, W.WP.y, -4.1); g.add(cyl(0.09, 0.1, 0.03, c, 0, 0.015, 0)); const a = cyl(0.012, 0.012, 0.42, metal(), -0.09, 0.2, 0.02); a.rotation.z = 0.45; const b = cyl(0.012, 0.012, 0.4, metal(), -0.33, 0.47, 0.06); b.rotation.z = 1.15; const s = cyl(0.03, 0.1, 0.14, c, -0.52, 0.52, 0.09); s.rotation.z = -0.35; g.add(a, b, s); env.add(g); }

// ---------- monitorlar ----------
const mkScreen = (w = 640, h = 384) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { g: c.getContext('2d'), t, w, h }; };
function monitor(scr, w) {
  const h = w * 0.6, g = new THREE.Group(); g.add(box(w, h, 0.02, M(0x15181b, { roughness: 0.4 }), 0, h / 2 + 0.11, 0, 0.006), box(0.04, 0.16, 0.02, metal(0x50585e), 0, 0.09, -0.025), box(w * 0.4, 0.008, 0.14, metal(0x50585e), 0, 0.004, 0));
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.965, h * 0.94), new THREE.MeshBasicMaterial({ map: scr.t })); s.position.set(0, h / 2 + 0.11, 0.0112); g.add(s); return g;
}
function keyboard() { const g = new THREE.Group(); g.add(box(0.4, 0.016, 0.13, M(0x22282c), 0, 0.008, 0, 0.004)); const geo = new THREE.BoxGeometry(0.024, 0.01, 0.024), im = new THREE.InstancedMesh(geo, M(0xe2e5e2), 56), m = new THREE.Matrix4(); for (let i = 0; i < 56; i++) im.setMatrixAt(i, m.setPosition(-0.178 + (i % 14) * 0.0274, 0.02, -0.042 + Math.floor(i / 14) * 0.028)); g.add(im); return g; }
const benchScr = mkScreen(), shopScr = mkScreen(800, 480);
{ const m = monitor(benchScr, 0.42); m.position.set(W.WP.x - 0.58, W.WP.y, W.WP.z - 0.14); m.rotation.y = 0.36; env.add(m); const k = keyboard(); k.position.set(W.WP.x - 0.56, W.WP.y, W.WP.z + 0.08); k.rotation.y = 0.25; k.scale.setScalar(0.7); env.add(k); }
export function drawScreen(lines, title = 'USTA PC', color = '#7fe3d0') {
  const { g, t } = benchScr; g.fillStyle = '#0c1c1e'; g.fillRect(0, 0, 640, 384); g.fillStyle = color; g.font = '700 44px "Unbounded", sans-serif'; g.fillText(title, 34, 76); g.fillRect(34, 98, 572, 3);
  g.font = '500 29px "Golos Text", sans-serif'; g.fillStyle = '#e8f3ef'; lines.forEach((l, i) => g.fillText(l, 34, 150 + i * 45)); t.needsUpdate = true;
}
// O'yin sinovi: o'zimizning mavhum poyga manzarasi + FPS
export function drawBench(tt, name, fps, temp) {
  const { g, t } = benchScr, w = 640, h = 384; const sky = g.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, '#27225a'); sky.addColorStop(1, '#f0824a'); g.fillStyle = sky; g.fillRect(0, 0, w, 200); g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(320, 165, 46, 0, 7); g.fill();
  g.fillStyle = '#1b1838'; for (let i = 0; i < 16; i++) { const bh = 40 + ((i * 53) % 80), x = ((i * 48 - tt * 26) % 760 + 760) % 760 - 60; g.fillRect(x, 200 - bh, 40, bh); }
  g.fillStyle = '#2b2a3f'; g.fillRect(0, 200, w, 184); g.fillStyle = '#45435f'; g.beginPath(); g.moveTo(290, 200); g.lineTo(350, 200); g.lineTo(620, 384); g.lineTo(20, 384); g.fill();
  g.fillStyle = '#ffe9b0'; for (let i = 0; i < 7; i++) { const k = ((i / 7 + tt * 0.9) % 1) ** 2.2, y = 200 + k * 184; g.fillRect(320 - 2 - k * 7, y, 4 + k * 14, 3 + k * 26); }
  const cx = 320 + Math.sin(tt * 1.3) * 50; g.fillStyle = '#d8402e'; g.fillRect(cx - 52, 300, 104, 34); g.fillStyle = '#8c1f18'; g.fillRect(cx - 38, 278, 76, 26); g.fillStyle = '#ffb4a0'; g.fillRect(cx - 46, 312, 18, 9); g.fillRect(cx + 28, 312, 18, 9); g.fillStyle = '#111'; g.fillRect(cx - 50, 332, 22, 14); g.fillRect(cx + 28, 332, 22, 14);
  g.fillStyle = '#000a'; g.fillRect(14, 14, 330, 92); g.fillStyle = '#fff'; g.font = '700 25px "Golos Text"'; g.fillText(name, 28, 46); g.fillStyle = '#8df0b5'; g.font = '700 34px "Golos Text"'; g.fillText(`${fps} FPS`, 28, 88); g.fillStyle = temp > 82 ? '#ff8a6a' : '#ffe0a0'; g.fillText(`${temp}°C`, 215, 88); t.needsUpdate = true;
}
drawScreen(['Xush kelibsiz!']);

// ---------- kassa ----------
{ const g = new THREE.Group(); g.position.copy(COUNTER); env.add(g); const front = M(0xffffff, { map: rep(woodTex('#6b4a33', '#24140b', 6), 2, 1), roughness: 0.55, metalness: 0 });
  g.add(box(3.4, 0.94, 0.55, front, 0, 0.47, 0), box(3.5, 0.05, 0.7, M(0xefe7d8, { roughness: 0.25 }), 0, 0.965, 0, 0.01), box(3.4, 0.04, 0.02, new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xff9a4d, emissiveIntensity: 1.6 }), 0, 0.12, 0.285));
  const m = monitor(shopScr, 0.6); m.position.set(-1.12, 0.99, 0.12); m.rotation.y = Math.PI; g.add(m); const k = keyboard(); k.position.set(-1.12, 0.99, -0.17); g.add(k); k.rotation.y = Math.PI;
  g.add(box(0.13, 0.03, 0.19, M(0x23292c), 0.75, 1.0, 0.1, 0.008), box(0.1, 0.004, 0.06, new THREE.MeshStandardMaterial({ color: 0x7fe3d0, emissive: 0x4fc7b2, emissiveIntensity: 0.8 }), 0.75, 1.017, 0.05), cyl(0.035, 0.03, 0.1, M(0xd8622f), -0.55, 1.04, -0.12)); }
export function drawShop(S) {
  const { g, t, w, h } = shopScr; g.fillStyle = '#10282b'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff9a5c'; g.font = '800 38px "Unbounded"'; g.fillText('OMBOR', 34, 62); g.font = '600 24px "Golos Text"';
  CATS.forEach((c, i) => { const n = PARTS[c.id].reduce((s, p) => s + (S.stock[p.id] || 0), 0), y = 108 + i * 39; g.fillStyle = '#d6e6e1'; g.fillText(c.name, 34, y); g.fillStyle = '#23474b'; g.fillRect(300, y - 18, 380, 20); g.fillStyle = n < 2 ? '#e2603c' : '#58b894'; g.fillRect(300, y - 18, Math.min(380, n * 48), 20); g.fillStyle = '#fff'; g.fillText(n, 710, y); }); t.needsUpdate = true;
}

// ---------- javonlar va ombor qutilari ----------
export const ROWS = [1.62, 1.0, 0.38], steel = metal(0x596267, 0.42), shelfW = M(0xffffff, { map: woodTex('#b98d61', '#5d3b20', 2), roughness: 0.65, metalness: 0 });
const CC = { cpu: 0x3a7fc4, mobo: 0x3f9b69, cooler: 0x7d909c, paste: 0xd6d0be, ram: 0x9a58b2, ssd: 0xe0ab34, gpu: 0xd9553a, psu: 0x4a525a, case: 0xc99e6c, mon: 0x2f8f84, kb: 0xe06a35, mouse: 0x8a5fd0, head: 0xd14f7a };
for (const r of RACKS) {
  for (const x of [-0.79, 0.79]) for (const z of [-0.21, 0.21]) env.add(box(0.035, 2.15, 0.035, steel, r.pos.x + x, 1.075, r.pos.z + z));
  ROWS.forEach((y, i) => { env.add(box(1.6, 0.03, 0.46, shelfW, r.pos.x, y - 0.015, r.pos.z)); const c = r.cats[i]; const t = canvasTex(512, 72, (g) => { g.fillStyle = '#f4ead4'; g.fillRect(0, 0, 512, 72); g.fillStyle = '#' + new THREE.Color(CC[c.id]).getHexString(); g.fillRect(0, 0, 22, 72); g.fillStyle = '#1d2a2c'; g.font = '700 42px "Golos Text", sans-serif'; g.fillText(c.name, 44, 51); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.085), M(0xbdbdbd, { map: t, roughness: 0.8 })); m.position.set(r.pos.x, y - 0.02, r.pos.z + 0.242); env.add(m); });
  env.add(box(1.6, 0.03, 0.46, shelfW, r.pos.x, 2.14, r.pos.z));
}
const card = canvasTex(256, 256, (g) => { g.fillStyle = '#c79c68'; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, 2600, ['#e4c394', '#8a6338'], 0.35); g.fillStyle = 'rgba(240,226,196,.75)'; g.fillRect(112, 0, 32, 256); });
export const cardM = M(0xffffff, { map: card, roughness: 0.86, metalness: 0 }); const lidM = M(0xb5b5b5, { roughness: 0.75, metalness: 0 });
const bg = new THREE.BoxGeometry(0.215, 0.2, 0.32), sg = new THREE.BoxGeometry(0.217, 0.075, 0.006), boxes = new THREE.InstancedMesh(bg, cardM, 220), tags = new THREE.InstancedMesh(sg, lidM, 220);
boxes.castShadow = boxes.receiveShadow = true; boxes.frustumCulled = tags.frustumCulled = false; env.add(boxes, tags); tags.setColorAt(0, new THREE.Color());
export function updateShelf(stock) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1), c = new THREE.Color(); let n = 0;
  RACKS.forEach((r) => r.cats.forEach((cat, row) => { const k = Math.min(12, PARTS[cat.id].reduce((s, p) => s + (stock[p.id] || 0), 0)); for (let i = 0; i < k; i++) { const x = r.pos.x - 0.62 + (i % 6) * 0.247, y = ROWS[row] + 0.1 + Math.floor(i / 6) * 0.2, a = Math.sin(i * 7 + row * 3) * 0.07; q.setFromEuler(e.set(0, a, 0)); boxes.setMatrixAt(n, m.compose(V(x, y, r.pos.z), q, one)); tags.setMatrixAt(n, m.compose(V(x + Math.sin(a) * 0.162, y, r.pos.z + 0.162), q, one)); tags.setColorAt(n, c.set(CC[cat.id])); n++; } }));
  ACC.forEach((cat, k) => { const q2 = Math.min(8, PARTS[cat.id].reduce((s, p) => s + (stock[p.id] || 0), 0)); q.setFromEuler(e.set(0, -Math.PI / 2, 0)); for (let i = 0; i < q2; i++) { const x = 5.64, y = 1.918 + Math.floor(i / 4) * 0.2, z = 0.1 - 1.5 + k - 0.37 + (i % 4) * 0.247; boxes.setMatrixAt(n, m.compose(V(x, y, z), q, one)); tags.setMatrixAt(n, m.compose(V(x - 0.162, y, z), q, one)); tags.setColorAt(n, c.set(CC[cat.id])); n++; } });
  boxes.count = tags.count = n; boxes.instanceMatrix.needsUpdate = tags.instanceMatrix.needsUpdate = tags.instanceColor.needsUpdate = true;
}
export function partBox(cat) { const g = new THREE.Group(), b = new THREE.Mesh(bg, cardM), s = new THREE.Mesh(sg, M(CC[cat])); b.castShadow = true; s.position.z = 0.162; g.add(b, s); return g; }

// ---------- asboblar devori ----------
{ const p = new THREE.Group(); p.position.set(3.2, 1.78, -RZ + 0.03); env.add(p); p.add(box(2.4, 1, 0.03, M(0xb98955, { roughness: 0.85, bumpMap: plaster, bumpScale: 0.5 })));
  [[-1, 1.3], [-0.84, 1.1], [-0.68, 1.5]].forEach(([x, l], i) => p.add(cyl(0.016, 0.019, 0.1, M([0xe06a35, 0xe5b93c, 0x2f8f84][i]), x, 0.28, 0.04), cyl(0.005, 0.005, l * 0.12, metal(), x, 0.23 - l * 0.06, 0.04)));
  p.add(box(0.03, 0.3, 0.015, metal(0x8c949b), -0.4, 0.1, 0.03, 0.005)); for (const [x, c] of [[0, 0x1d1f22], [0.26, 0xe06a35], [0.52, 0x3a7fc4]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.013, 10, 36), M(c)); t.position.set(x, 0.14, 0.04); t.castShadow = true; p.add(t); }
  p.add(box(0.5, 0.02, 0.14, oak, 0.9, 0, 0.08)); for (let i = 0; i < 4; i++) p.add(box(0.09, 0.11, 0.1, M([0x3f9b69, 0xe0ab34, 0xd9553a, 0x3a7fc4][i]), 0.72 + i * 0.12, 0.066, 0.08, 0.006)); }

// ---------- vitrina javoni, o'simlik, plakat ----------
{ const g = new THREE.Group(); g.position.set(5.62, 0, 0.1); env.add(g); for (const y of [0.5, 1.15, 1.8]) g.add(box(0.55, 0.035, 4, oak, 0, y, 0)); for (const z of [-2, 0, 2]) g.add(box(0.5, 2.2, 0.035, M(0x2b3134), 0.02, 1.1, z));
  const col = [0x1d2126, 0xe6e8ea, 0x23364f, 0x1d2126]; [-1.5, -0.55, 0.5, 1.45].forEach((z, i) => { for (const y of [0.52, 1.17]) { const c = new THREE.Group(); c.position.set(0, y, z); c.add(box(0.36, 0.42, 0.2, M(col[(i + (y > 1 ? 1 : 0)) % 4], { metalness: 0.4 }), 0, 0.21, 0, 0.008)); const l = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.007, 8, 28), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: new THREE.Color().setHSL((i * 0.23 + y) % 1, 1, 0.5), emissiveIntensity: 1.7 })); l.position.set(-0.183, 0.3, 0); l.rotation.y = Math.PI / 2; const l2 = l.clone(); l2.position.y = 0.13; c.add(l, l2); g.add(c); } }); ACC.forEach((c, i) => { const t = canvasTex(320, 60, (x) => { x.fillStyle = '#f4ead4'; x.fillRect(0, 0, 320, 60); x.fillStyle = '#1d2a2c'; x.font = '700 38px "Golos Text", sans-serif'; x.textAlign = 'center'; x.fillText(c.name, 160, 43); }), m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.08), M(0xbdbdbd, { map: t, roughness: 0.8 })); m.rotation.y = -Math.PI / 2; m.position.set(-0.279, 1.8, -1.5 + i); g.add(m); }); }
{ const p = new THREE.Group(); p.position.set(-5.3, 0, 3.8); p.add(cyl(0.24, 0.18, 0.42, M(0xc4704a, { roughness: 0.8 }), 0, 0.21, 0)); const leaf = new THREE.SphereGeometry(0.2, 12, 8), lm = M(0x3d8055, { roughness: 0.75 }); for (let i = 0; i < 16; i++) { const l = new THREE.Mesh(leaf, lm); l.scale.set(0.34, 1.9, 0.08); const a = i * 2.4; l.position.set(Math.cos(a) * 0.17, 0.75 + (i % 4) * 0.13, Math.sin(a) * 0.17); l.rotation.set(Math.sin(a) * 0.55, -a, -Math.cos(a) * 0.65); l.castShadow = true; p.add(l); } env.add(p); }
[['TERMA PASTA', 'yupqa va tekis', '#d8622f', -1.6], ['10% USTAMA', 'halol narx', '#1f7355', 0.1]].forEach(([a, b, c, z]) => { const t = canvasTex(400, 560, (g) => { g.fillStyle = '#f4ead4'; g.fillRect(0, 0, 400, 560); g.fillStyle = c; g.beginPath(); g.arc(200, 215, 128, 0, 7); g.fill(); g.fillStyle = '#f4ead4'; g.fillRect(140, 155, 120, 120); g.fillStyle = '#1d2a2c'; g.fillRect(160, 175, 80, 80); g.textAlign = 'center'; g.font = '800 41px sans-serif'; g.fillText(a, 200, 440); g.font = '500 29px sans-serif'; g.fillText(b, 200, 490); }); const m = box(0.02, 0.98, 0.7, M(0x22282b), -RX + 0.012, 1.75, z), f = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.92), M(0xffffff, { map: t, roughness: 0.6 })); f.rotation.y = Math.PI / 2; f.position.set(-RX + 0.026, 1.75, z); env.add(m, f); });

// ---------- ko'cha ----------
const street = new THREE.Group(); env.add(street);
{ const gr = (w, d, m, x, y, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; street.add(p); };
  gr(60, 3.4, M(0xb9b2a6, { roughness: 0.95, bumpMap: rep(plaster, 20, 2) }), 0, -0.01, RZ + 1.75); gr(60, 8, M(0x4a4d50, { roughness: 0.96, bumpMap: rep(plaster, 20, 4), bumpScale: 1.2 }), 0, -0.1, RZ + 7.4); gr(60, 14, M(0xaea698, { roughness: 0.95 }), 0, -0.02, RZ + 18.4);
  for (let i = -8; i < 9; i++) gr(1.6, 0.14, M(0xe8e4d8), i * 3.4, -0.09, RZ + 7.4);
  const litT = canvasTex(512, 512, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#ffc46a'; for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) if (!((x * 3 + y * 5) % 4) || (x + y * 2) % 5 === 0) g.fillRect(x * 128 + 33, y * 128 + 27, 62, 74); });
  const fac = (base) => canvasTex(512, 512, (g) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); speck(g, 512, 512, 5000, ['#fff', '#000'], 0.12); for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { g.fillStyle = '#f3ecdf'; g.fillRect(x * 128 + 26, y * 128 + 20, 76, 88); g.fillStyle = (x * 3 + y * 5) % 4 ? '#3d5564' : '#f0c67a'; g.fillRect(x * 128 + 33, y * 128 + 27, 62, 74); g.fillStyle = '#f3ecdf'; g.fillRect(x * 128 + 62, y * 128 + 27, 5, 74); } });
  [[-14, 9, 0xd9c3a2], [-4, 12, 0xcfa98a], [6, 8, 0xc9cdbd], [16, 11, 0xdcb98f]].forEach(([x, h, c]) => { const t = rep(fac('#' + new THREE.Color(c).getHexString()), 2, h / 6); street.add(box(9.6, h, 5, facM(t, h), x, h / 2, RZ + 16.5)); });
  function facM(t, h) { const e = rep(litT.clone(), 2, h / 6); e.needsUpdate = true; const m = M(0xffffff, { map: t, roughness: 0.95, metalness: 0, emissive: 0xffffff, emissiveMap: e, emissiveIntensity: 0 }); W.timeHooks.push((n) => { m.emissiveIntensity = n * 0.9; }); return m; }
  // Ko'cha chiroqlari
  const bulb = new THREE.MeshStandardMaterial({ color: 0xfff2d8, emissive: 0xffc67a, emissiveIntensity: 0 }), spot = new THREE.PointLight(0xffc27a, 0, 11, 1.6); spot.position.set(1.8, 3.4, RZ + 2.6); street.add(spot); W.timeHooks.push((n) => { bulb.emissiveIntensity = n * 3; spot.intensity = n > 0.3 ? n * 16 : 0; });
  for (const x of [-7.8, 5.4, 13]) street.add(cyl(0.045, 0.07, 3.9, metal(0x2b3134, 0.5), x, 1.95, RZ + 3), box(0.09, 0.07, 0.9, metal(0x2b3134, 0.5), x, 3.9, RZ + 2.65), box(0.16, 0.06, 0.4, bulb, x, 3.85, RZ + 2.35, 0.02));
  const lm = [M(0x4f8f4d, { roughness: 0.9 }), M(0x659f4c, { roughness: 0.9 })]; for (const x of [-9, -3.4, 7.5, 12]) { street.add(cyl(0.12, 0.17, 2.4, M(0x6d5038, { roughness: 0.95 }), x, 1.2, RZ + 12.6)); for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75 + (i % 3) * 0.2, 2), lm[i % 2]); s.position.set(x + Math.cos(i * 2.4) * 0.75, 2.9 + (i % 4) * 0.42, RZ + 12.6 + Math.sin(i * 2.4) * 0.7); street.add(s); } }
  // tashqi devor (vitrina ustida)
  street.add(box(16, 3.6, 0.3, M(0xd3bb96, { roughness: 0.95, bumpMap: plaster }), 0, H + 1.8, RZ - 0.05), box(3, H, 0.3, M(0xd3bb96, { roughness: 0.95 }), -7.6, H / 2, RZ), box(3, H, 0.3, M(0xd3bb96, { roughness: 0.95 }), 7.6, H / 2, RZ)); }
// Yetkazib berish furgoni
export const van = new THREE.Group(); van.position.set(26, -0.1, RZ + 5); street.add(van);
{ const w = M(0xf0ede4, { roughness: 0.35, metalness: 0.2 }), k = M(0x16191b, { roughness: 0.8 }), gl = M(0x24353d, { roughness: 0.08, metalness: 0.5 }); van.add(box(3.4, 1.75, 1.9, w, 0.5, 1.35, 0, 0.08), box(1.35, 1.1, 1.85, w, -1.8, 0.95, 0, 0.12), box(0.8, 0.62, 1.7, gl, -1.45, 1.62, 0, 0.1), box(4.9, 0.2, 1.7, k, 0, 0.42, 0)); for (const x of [-1.6, 1.5]) for (const z of [-0.85, 0.85]) { const c = cyl(0.36, 0.36, 0.24, k, x, 0.36, z); c.rotation.x = Math.PI / 2; van.add(c); }
  const t = canvasTex(512, 200, (g) => { g.fillStyle = '#f0ede4'; g.fillRect(0, 0, 512, 200); g.fillStyle = '#d8622f'; g.fillRect(0, 150, 512, 50); g.font = '800 70px sans-serif'; g.textAlign = 'center'; g.fillText('YETKAZISH', 256, 110); }); const s = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.1), M(0xffffff, { map: t, roughness: 0.4 })); s.rotation.y = Math.PI; s.position.set(0.5, 1.5, -0.96); van.add(s); }
export async function driveVan(inn) { const a = van.position.x, b = inn ? 2.4 : -28; await W.tween(inn ? 2.6 : 3, (k) => { van.position.x = a + (b - a) * k; }, inn ? W.ease.out : W.ease.in); if (!inn) van.position.x = 26; }
export function parcel() { const g = new THREE.Group(); for (const [x, y, z, r] of [[0, 0.17, 0, 0.1], [0.42, 0.17, 0.05, -0.2], [0.15, 0.5, 0, 0.35]]) { const b = box(0.4, 0.33, 0.34, cardM, x, y, z); b.rotation.y = r; g.add(b); } return g; }

// ---------- do'kon yaxshilanishlari ----------
export const coffee = new THREE.Group(); { coffee.position.set(-1.25, 0.99, 1.1); const k = M(0x1c2023, { roughness: 0.35, metalness: 0.5 }); coffee.add(box(0.26, 0.05, 0.3, k, 0, 0.025, 0, 0.01), box(0.26, 0.36, 0.14, k, 0, 0.2, -0.08, 0.015), box(0.26, 0.09, 0.28, metal(0xc0392b, 0.35), 0, 0.36, 0, 0.015), cyl(0.012, 0.012, 0.05, metal(), 0, 0.29, 0.06)); for (let i = 0; i < 3; i++) coffee.add(cyl(0.032, 0.025, 0.07, M(0xf4ead4), 0.22 + (i % 2) * 0.08, 0.035, -0.05 + i * 0.07)); coffee.visible = false; env.add(coffee); }
export const rgbStrip = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xff0000, emissiveIntensity: 1.15 }); rgbStrip.add(box(5.2, 0.025, 0.03, m, -3.2, 2.17, -3.92), box(2.4, 0.025, 0.03, m, 3.2, 2.32, -RZ + 0.06), box(0.03, 0.025, 4, m, 5.36, 2.22, 0.1)); const l = new THREE.PointLight(0xff0000, 2.2, 4, 1.6); l.position.set(-3.2, 2.3, -3.4); rgbStrip.add(l); rgbStrip.traverse((o) => { o.castShadow = false; }); rgbStrip.visible = false; env.add(rgbStrip); W.ticks.add((dt, t) => { if (!rgbStrip.visible) return; m.emissive.setHSL((t * 0.06) % 1, 1, 0.5); l.color.copy(m.emissive); }); }
// Yordamchi usta stoli (chap devor yonida)
export const helperDesk = new THREE.Group(); { const g = helperDesk; g.position.set(-5.5, 0, -1.5); g.add(box(0.8, 0.05, 1.5, oak, 0, 0.9, 0, 0.008), box(0.72, 0.03, 1.3, M(0x7c5a3b, { roughness: 0.7 }), 0, 0.25, 0)); for (const x of [-0.34, 0.34]) for (const z of [-0.68, 0.68]) g.add(box(0.05, 0.88, 0.05, metal(0x3a4246, 0.5), x, 0.44, z)); g.add(box(0.5, 0.004, 0.7, M(0x2f7168, { roughness: 0.92 }), 0.05, 0.927, 0)); g.visible = false; env.add(g); }
export const HELP = V(-4.72, 0, -1.5); let helpOn = false;
export function setHelper(on) { helperDesk.visible = on; if (on && !helpOn) { helpOn = true; walls.push([-5.95, -2.3, -5.08, -0.7, 1.05]); } }
const doneG = new THREE.Group(); helperDesk.add(doneG);
export function helperBoxes(n) { doneG.clear(); for (let i = 0; i < Math.min(8, n); i++) { const b = box(0.34, 0.3, 0.34, cardM, 0, 0.42 + Math.floor(i / 4) * 0.31, -0.5 + (i % 4) * 0.36); if (i > 3) { b.position.set(0.05, 1.08, -0.52 + (i % 4) * 0.36); } doneG.add(b); } }
export function buildCart() { const g = new THREE.Group(), s = metal(0xd8622f, 0.4), k = M(0x16191b, { roughness: 0.8 }); g.add(box(0.76, 0.03, 0.42, metal(0x3a4246, 0.5), 0, 0.2, 0, 0.008)); for (const x of [-0.34, 0.34]) { g.add(cyl(0.014, 0.014, 0.84, s, x, 0.6, -0.2, 10)); for (const z of [-0.15, 0.15]) { const w = cyl(0.06, 0.06, 0.035, k, x, 0.075, z, 16); w.rotation.z = Math.PI / 2; g.add(w); } } const h = cyl(0.016, 0.016, 0.7, k, 0, 1.01, -0.2, 10); h.rotation.z = Math.PI / 2; g.add(h); return g; }

// Vazifa ko'rsatkichi: yerdagi halqa va o'q
export const beacon = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 0.85, 0.3), transparent: true, opacity: 0.85, depthWrite: false }); const r = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.36, 40), m); r.rotation.x = -Math.PI / 2; r.position.y = 0.012; const c = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4), m); c.rotation.x = Math.PI; beacon.add(r, c); beacon.userData = { r, c }; env.add(beacon); beacon.visible = false; }
W.ticks.add((dt, t) => { const { r, c } = beacon.userData; r.scale.setScalar(1 + Math.sin(t * 3.5) * 0.09); c.position.y = 2.25 + Math.sin(t * 3) * 0.07; c.rotation.y = t * 1.6; });
