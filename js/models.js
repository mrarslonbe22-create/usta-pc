// Kompyuter detallarining 3D modellari. Hammasi yotgan korpus ichiga o'rnatiladigan holatda.
import * as THREE from 'three';
import { M, metal, box, cyl, canvasTex } from './world.js';

// O'rnatish joylari (korpusga nisbatan)
export const P = {
  mobo: [-0.5, 0.16, -0.45], cpu: [-0.8, 0.27, -0.95], cooler: [-0.8, 0.39, -0.95],
  ram1: [0.2, 0.26, -0.95], ram2: [0.48, 0.26, -0.95], ssd: [-0.75, 0.27, -0.12],
  gpu: [-0.75, 0.27, 0.42], psu: [-1.55, 0.1, 1.5],
};
export const LID_Y = 0.385, LID = 0.5;
export const MOBO_SCREWS = [[-1.98, -1.73], [0.98, -1.73], [-1.98, 0.83], [0.98, 0.83]].map(([x, z]) => [x, 0.25, z]);
export const COOLER_SCREWS = [[-1.3, -1.45], [-0.3, -0.45], [-0.3, -1.45], [-1.3, -0.45]].map(([x, z]) => [x, 0.42, z]);
export const PORT = { psu: [-0.78, 0.55, 1.5], atx: [1.0, 0.36, -0.55], cpu: [-1.75, 0.36, -1.45], gpu: [0.3, 1.0, 0.42] };

// Videokarta uzunligiga qarab quvvat porti joyi
export const setGpuPort = (d) => { PORT.gpu[0] = Math.min(0.3, d.len - 2.07); };

const glow = (m, hue) => { m.userData.glow = hue; m.castShadow = false; return m; };
const gmat = () => new THREE.MeshStandardMaterial({ color: 0x565e63, emissive: 0x000000, roughness: 0.35 });

function fan(r, body = 0x17191d, hue = 0.5) {
  const g = new THREE.Group(), rot = new THREE.Group(), bl = M(body, { roughness: 0.4 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.075, 10, 40), gmat()); ring.rotation.x = Math.PI / 2; g.add(glow(ring, hue));
  rot.add(cyl(r * 0.3, r * 0.3, 0.09, bl)); const geo = new THREE.BoxGeometry(r * 0.66, 0.016, r * 0.36);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(geo, bl), p = new THREE.Group(); b.position.x = r * 0.6; b.rotation.x = 0.55; b.castShadow = true; p.rotation.y = (i / 9) * Math.PI * 2; p.add(b); rot.add(p); }
  rot.userData.spin = true; g.add(rot); return g;
}

export function buildCase(d) {
  const g = new THREE.Group(), c = M(d.color, { metalness: 0.45, roughness: 0.42 }), inn = M(new THREE.Color(d.color).multiplyScalar(0.62), { metalness: 0.4, roughness: 0.55 });
  g.add(box(5, 0.1, 4.2, inn, 0, 0.05, 0), box(0.08, 1.2, 4.2, c, -2.46, 0.6, 0), box(0.08, 1.2, 4.2, c, 2.46, 0.6, 0), box(5, 1.2, 0.08, c, 0, 0.6, -2.06), box(5, 1.2, 0.08, c, 0, 0.6, 2.06));
  for (const [x, z] of MOBO_SCREWS.map((s) => [s[0], s[2]])) g.add(cyl(0.05, 0.05, 0.07, metal(0xc9a24a), x, 0.125, z, 10));
  const slot = M(0x0c0e10); for (let i = 0; i < 5; i++) g.add(box(0.03, 0.75, 0.06, slot, -2.505, 0.6, -0.2 + i * 0.22));
  const cr = [-1.32, 0, 1.32]; cr.forEach((z, i) => { const f = fan(0.48, 0x1b1e23, i / 3); f.rotation.z = Math.PI / 2; f.position.set(2.26, 0.62, z); if (!d.rgb) f.children[0].userData.glow = null; g.add(f); });
  if (d.rgb) { g.add(glow(box(4.5, 0.05, 0.05, gmat(), 0, 1.12, -1.98), 0.1), glow(box(4.5, 0.05, 0.05, gmat(), 0, 1.12, 1.98), 0.6)); }
  const btn = cyl(0.09, 0.09, 0.06, gmat(), 2.3, 1.2, -1.88); btn.name = 'power'; g.add(glow(btn, 0.45));
  if (d.wood) { const t = canvasTex(256, 256, (x) => { x.fillStyle = '#9a6a3f'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#8a5b33' : '#a87647'; x.fillRect(0, i * 29, 256, 26); x.fillStyle = '#3a2412'; x.fillRect(0, i * 29 + 26, 256, 3); } }); g.add(box(0.05, 1.08, 3.9, M(0xffffff, { map: t, roughness: 0.6 }), 2.525, 0.6, 0)); g.add(box(4.6, 0.03, 0.16, M(0x9a6a3f, { roughness: 0.6 }), 0, 1.215, -2.03)); }
  if (d.pano) { const gl = new THREE.MeshPhysicalMaterial({ color: 0x8fb6bd, transparent: true, opacity: 0.25, roughness: 0.05 }), p = box(0.03, 1.0, 3.7, gl, 2.53, 0.62, 0); if (!d.wood) { p.castShadow = false; g.add(p); } g.add(glow(box(0.05, 0.05, 3.9, gmat(), 2.44, 1.15, 0), 0.33)); }
  const feet = M(0x111315); for (const x of [-1.9, 1.9]) g.add(box(0.6, 0.9, 0.1, feet, x, 0.6, 2.14));
  return g;
}
export function buildGlass() {
  const m = box(4.96, 0.05, 4.16, new THREE.MeshPhysicalMaterial({ color: 0x223033, transparent: true, opacity: 0.12, roughness: 0.04, metalness: 0, clearcoat: 1 })); m.castShadow = false; return m;
}

export function buildMobo(d) {
  const g = new THREE.Group(), hex = '#' + new THREE.Color(d.color).getHexString();
  const pcb = canvasTex(640, 560, (x, w, h) => {
    x.fillStyle = hex; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 1.6;
    for (let i = 0; i < 130; i++) { let a = Math.random() * w, b = Math.random() * h; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 3; k++) { const l = 14 + Math.random() * 60, s = Math.random() < 0.5 ? 1 : -1; if (k % 2) { a += l * s; } else { a += l * 0.5 * s; b += l * 0.5; } x.lineTo(a, b); } x.stroke(); x.fillStyle = 'rgba(214,180,95,.7)'; x.fillRect(a - 1.5, b - 1.5, 3, 3); }
    x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '700 24px sans-serif'; x.fillText(d.name.toUpperCase(), 400, 535);
  });
  const side = M(d.color), t = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.07, 2.8), [side, side, M(0xffffff, { map: pcb, roughness: 0.45 }), side, side, side]); t.position.y = 0.035; t.castShadow = t.receiveShadow = true; g.add(t);
  const hs = metal(0x5b6670, 0.38), blk = M(0x14171a, { roughness: 0.5 });
  // koordinatalar plata markaziga nisbatan
  g.add(box(0.74, 0.05, 0.74, metal(0xb7bcc2), -0.3, 0.09, -0.5), box(0.56, 0.02, 0.56, M(0xc9a24a, { metalness: 0.7, roughness: 0.4 }), -0.3, 0.117, -0.5)); // soket
  const tri = new THREE.Mesh(new THREE.CircleGeometry(0.07, 3), new THREE.MeshBasicMaterial({ color: 0xffd23c })); tri.rotation.x = -Math.PI / 2; tri.position.set(-0.61, 0.122, -0.81); g.add(tri);
  for (let i = 0; i < 5; i++) g.add(box(0.3, 0.2, 0.09, hs, -1.05, 0.16, -0.9 + i * 0.14)); g.add(box(0.95, 0.2, 0.18, hs, -0.3, 0.16, -1.2, 0.02));
  for (const x of [0.7, 0.98]) g.add(box(0.12, 0.1, 1.5, blk, x, 0.11, -0.5), box(0.14, 0.16, 0.08, M(0xe8e8e8), x, 0.13, -1.26), box(0.14, 0.16, 0.08, M(0xe8e8e8), x, 0.13, 0.26));
  g.add(box(1.1, 0.03, 0.05, M(0xc9a24a), -0.25, 0.08, 0.33), box(2.1, 0.09, 0.12, metal(0x9aa2aa), -0.45, 0.11, 0.87)); // M.2 va PCIe
  g.add(box(0.55, 0.1, 0.5, hs, 0.95, 0.12, 0.8, 0.03), box(0.18, 0.2, 0.62, blk, 1.48, 0.16, -0.1), box(0.4, 0.2, 0.18, blk, -1.25, 0.16, -1.0 - 0.0));
  for (let i = 0; i < 9; i++) g.add(cyl(0.045, 0.045, 0.14, metal(0xd3d7db), -0.75 + (i % 5) * 0.13, 0.13, i < 5 ? 0.0 : 0.13, 12));
  g.add(cyl(0.13, 0.13, 0.03, metal(0xe5e7ea), 0.45, 0.09, 0.62)); g.add(box(0.32, 0.42, 1.3, metal(0x9da5ab, 0.45), -1.44, 0.27, -0.2)); g.children[g.children.length - 1].scale.z = 0.72;
  g.add(glow(box(0.05, 0.03, 0.9, gmat(), 1.56, 0.09, 0.85), 0.55)); return g;
}
export function buildCPU(d) {
  const g = new THREE.Group();
  g.add(box(0.6, 0.05, 0.6, M(0x2f6b4f, { roughness: 0.5 }), 0, 0.025, 0));
  const t = canvasTex(256, 256, (x) => { x.fillStyle = '#cfd3d7'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#4b5259'; x.textAlign = 'center'; x.font = '700 32px sans-serif'; const w = d.name.split(' '); x.fillText(w.slice(0, -1).join(' '), 128, 108); x.font = '700 30px sans-serif'; x.fillText(w.at(-1), 128, 152); });
  const s = metal(0xd2d6da, 0.35), lid = new THREE.Mesh(new THREE.BoxGeometry(LID, 0.06, LID), [s, s, M(0xffffff, { map: t, metalness: 0.55, roughness: 0.36 }), s, s, s]); lid.position.y = 0.08; lid.castShadow = true; g.add(lid);
  const tri = new THREE.Mesh(new THREE.CircleGeometry(0.06, 3), new THREE.MeshBasicMaterial({ color: 0xffd23c })); tri.rotation.x = -Math.PI / 2; tri.position.set(-0.262, 0.0535, -0.262); g.add(tri); return g;
}
// Suvli sovutish: nasos bloki, shlanglar va old paneldagi radiator
function buildAIO(d) {
  const g = new THREE.Group(), k = M(0x15171b, { roughness: 0.35, metalness: 0.4 }), L = d.rad === 360 ? 3.7 : 2.55; g.add(box(0.5, 0.06, 0.5, metal(0xc77a4a, 0.28), 0, 0.03, 0));
  for (const [x, z] of COOLER_SCREWS.map((s) => [s[0] + 0.8, s[2] + 0.95])) { const a = box(0.62, 0.025, 0.09, metal(0x6d757c), x * 0.62, 0.03, z * 0.62); a.rotation.y = -Math.atan2(z, x); g.add(a); }
  g.add(cyl(0.31, 0.33, 0.26, k, 0, 0.19, 0, 40)); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.022, 10, 48), gmat()); ring.rotation.x = Math.PI / 2; ring.position.y = 0.325; g.add(glow(ring, 0.52));
  const t = canvasTex(128, 128, (x) => { x.fillStyle = d.lcd ? '#0a1a2c' : '#1b1e23'; x.fillRect(0, 0, 128, 128); x.fillStyle = d.lcd ? '#7fe3ff' : '#cfd5da'; x.textAlign = 'center'; x.font = '700 38px sans-serif'; x.fillText(d.lcd ? '36°' : 'AIO', 64, 70); if (d.lcd) { x.font = '600 17px sans-serif'; x.fillText('CPU', 64, 98); } }), top = new THREE.Mesh(new THREE.CircleGeometry(0.265, 40), d.lcd ? new THREE.MeshBasicMaterial({ map: t }) : M(0xffffff, { map: t, roughness: 0.25, metalness: 0.3 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.323; g.add(top);
  const X = 2.8, Z = 0.95, rad = box(0.2, 0.96, L, k, X, 0.22, Z, 0.02); g.add(rad); const n = Math.round(L * 15), fin = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.84, 0.02), metal(0x6b747b, 0.5), n), mx = new THREE.Matrix4(); for (let i = 0; i < n; i++) fin.setMatrixAt(i, mx.setPosition(X - 0.104, 0.22, Z - L / 2 + 0.12 + (i / (n - 1)) * (L - 0.24))); g.add(fin);
  for (const s of [-0.09, 0.09]) { const c = new THREE.CatmullRomCurve3([[0.2, 0.2, s], [0.6, 0.5, s - 0.1], [1.6, 0.66, s - 0.25], [2.45, 0.52, s * 1.6 - 0.25], [2.72, 0.42, s * 1.6 - 0.25]].map((p) => new THREE.Vector3(...p))), h = new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.055, 10), M(0x1a1c20, { roughness: 0.75 })); h.castShadow = true; g.add(h); }
  return g;
}
export function buildCooler(d) {
  if (d.rad) return buildAIO(d);
  const g = new THREE.Group(), al = metal(0xc6ccd2, 0.3), cu = metal(0xc77a4a, 0.28), w = [0.86, 0.94, 1.04][d.size], n = [6, 9, 11][d.size], h = [0.22, 0.42, 0.5][d.size];
  g.add(box(0.5, 0.06, 0.5, cu, 0, 0.03, 0)); for (const [x, z] of COOLER_SCREWS.map((s) => [s[0] + 0.8, s[2] + 0.95])) { const a = box(0.62, 0.025, 0.09, metal(0x6d757c), x * 0.62, 0.03, z * 0.62); a.rotation.y = -Math.atan2(z, x); g.add(a); }
  for (let i = 0; i < n; i++) g.add(box(w, 0.016, w * 0.92, al, 0, 0.09 + (i / n) * h, 0));
  if (d.size) for (const x of [-0.27, -0.09, 0.09, 0.27]) g.add(cyl(0.035, 0.035, h, cu, x, 0.08 + h / 2, 0.2, 10));
  const f = fan(w * 0.45, d.size === 2 ? 0xe9ecef : 0x1a1d21, 0.52); f.position.y = 0.14 + h; f.scale.y = 0.9; if (d.size < 1) f.children[0].userData.glow = null; g.add(f); return g;
}
export function buildRAM(d) {
  const g = new THREE.Group(); g.add(box(0.05, 0.34, 1.32, M(0x1d5a40), 0, 0.2, 0), box(0.1, 0.3, 1.3, M(d.color, { metalness: 0.6, roughness: 0.35 }), 0, 0.27, 0, 0.02), box(0.04, 0.05, 1.2, M(0xd9b04a, { metalness: 0.9, roughness: 0.3 }), 0, 0.03, 0));
  if (d.type === 'DDR5') g.add(glow(box(0.09, 0.05, 1.24, gmat(), 0, 0.44, 0), 0.8)); return g;
}
export function buildSSD(d) {
  const t = canvasTex(256, 64, (x) => { x.fillStyle = '#16181b'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#e06a35'; x.fillRect(0, 0, 14, 64); x.fillStyle = '#f2f2ee'; x.font = '700 27px sans-serif'; x.fillText(d.name, 28, 42); });
  const s = M(0x16181b), g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.05, 0.25), [s, s, M(0xffffff, { map: t }), s, s, s]); b.position.y = 0.025; b.castShadow = true; g.add(b); return g;
}
export function buildPSU(d) {
  const g = new THREE.Group(); g.add(box(1.5, 0.95, 1, M(0x1b1e22, { metalness: 0.5, roughness: 0.5 }), 0, 0.475, 0, 0.03));
  const t = canvasTex(256, 160, (x) => { x.fillStyle = '#e8e2d2'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#e06a35'; x.fillRect(0, 0, 256, 26); x.fillStyle = '#1b1e22'; x.font = '800 62px sans-serif'; x.textAlign = 'center'; x.fillText(d.watt + ' W', 128, 104); });
  const l = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.62), M(0xb0b0b0, { map: t, roughness: 0.8 })); l.rotation.x = -Math.PI / 2; l.position.set(-0.1, 0.954, 0); g.add(l);
  g.add(box(0.05, 0.34, 0.7, M(0x0b0c0e), 0.75, 0.45, 0)); return g;
}
export function buildGPU(d) {
  const g = new THREE.Group(), L = d.len, sh = M(d.tier > 3 ? 0xd9dce0 : 0x24282e, { metalness: 0.45, roughness: 0.36 }), off = (L - 2.4) / 2;
  g.add(box(L, 0.72, 0.06, M(0x123a2b), off, 0.44, -0.18), box(L, 0.78, 0.34, sh, off, 0.46, 0.02, 0.05), box(1.7, 0.09, 0.05, M(0xd9b04a, { metalness: 0.9, roughness: 0.3 }), -0.25, 0.04, -0.18));
  const n = d.tier < 2 ? 1 : d.tier < 4 ? 2 : 3; for (let i = 0; i < n; i++) { const f = fan(0.3, 0x111316, 0.08 + i * 0.3); f.rotation.x = Math.PI / 2; f.position.set(off - L / 2 + (L / n) * (i + 0.5), 0.46, 0.21); g.add(f); }
  const nt = canvasTex(512, 64, (x) => { x.clearRect(0, 0, 512, 64); x.fillStyle = d.tier > 3 ? '#20242a' : '#f1eee6'; x.font = '800 42px sans-serif'; x.textAlign = 'center'; x.fillText(d.name, 256, 47); });
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.19), M(0xffffff, { map: nt, transparent: true })); nm.rotation.x = -Math.PI / 2; nm.position.set(-0.25, 0.856, -0.02); g.add(nm);
  g.add(glow(box(L * 0.85, 0.03, 0.05, gmat(), off, 0.86, 0.13), 0.02), box(0.05, 1, 0.46, metal(), -1.65 + 0.0, 0.46, 0));
  if (L < 2.3) g.add(box(0.5, 0.6, 0.05, metal(), -1.4, 0.44, 0)); return g;
}
export function buildScrew() {
  const g = new THREE.Group(), s = metal(0xd9dde1, 0.25), h = cyl(0.075, 0.065, 0.05, s, 0, 0.025, 0, 18); g.add(h, cyl(0.03, 0.02, 0.18, s, 0, -0.09, 0, 10));
  for (const r of [0, Math.PI / 2]) { const c = box(0.1, 0.012, 0.02, M(0x15171a), 0, 0.05, 0); c.rotation.y = r; g.add(c); } return g;
}
export function buildDriver() {
  const g = new THREE.Group(); g.add(cyl(0.03, 0.02, 1.0, metal(0xc9ced3, 0.22), 0, 0.5, 0, 12), cyl(0.13, 0.1, 0.75, M(0xe06a35, { roughness: 0.4 }), 0, 1.35, 0, 8), cyl(0.135, 0.135, 0.12, M(0x1c1f22), 0, 1.1, 0, 8), cyl(0.08, 0.13, 0.1, M(0x1c1f22), 0, 1.77, 0, 8)); return g;
}
export function buildTube() {
  const g = new THREE.Group(), i = new THREE.Group(); i.add(cyl(0.012, 0.03, 0.2, M(0x33373b), 0, 0.1, 0, 12), cyl(0.09, 0.09, 0.7, M(0xf0f2f2, { roughness: 0.3 }), 0, 0.55, 0, 18), cyl(0.092, 0.092, 0.28, M(0xe06a35), 0, 0.55, 0, 18), cyl(0.05, 0.05, 0.45, M(0x33373b), 0, 1.1, 0, 12), cyl(0.11, 0.11, 0.04, M(0x33373b), 0, 1.33, 0, 16)); i.children[0].rotation.x = Math.PI; i.rotation.set(0.45, 0, -0.45); g.add(i); return g;
}
export function buildPlug(color) { const g = new THREE.Group(); g.add(box(0.2, 0.18, 0.26, M(0x15171a), 0, 0, 0, 0.02), box(0.21, 0.05, 0.27, M(color, { emissive: color, emissiveIntensity: 0.5 }), 0, 0.03, 0)); return g; }
export function buildParcel() { const g = new THREE.Group(); g.add(box(1.5, 1.1, 1.2, M(0xc79a66, { roughness: 0.85 }), 0, 0.55, 0, 0.02), box(0.22, 1.12, 1.22, M(0xe9dcc0), 0, 0.55, 0)); return g; }

const ghostMat = new THREE.MeshBasicMaterial({ color: 0x7df5dc, transparent: true, opacity: 0.25, depthWrite: false });
export function ghost(o) {
  const g = o.clone(true); g.traverse((m) => { if (m.isMesh) { m.material = ghostMat; m.castShadow = m.receiveShadow = false; } }); return g;
}
export const pulse = (t) => { ghostMat.opacity = 0.2 + Math.sin(t * 4) * 0.1; };
