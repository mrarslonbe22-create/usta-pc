// Do'kon egasi: yurish, uchinchi shaxs kamerasi, buyumlarga yaqinlashish.
import * as THREE from 'three';
import * as W from './world.js';
import * as Sh from './shop.js';

export const P = { who: null, on: false, yaw: 0.25, pitch: 0.2, items: [] };
const keys = new Set(), joy = { x: 0, y: 0 }, vel = W.V(0, 0, 0), $ = (i) => document.getElementById(i); let camK = 1, go = null, stuck = 0;
const MOVE = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', (e) => { if (P.on) { if (MOVE[e.code]) { keys.add(e.code); go = null; e.preventDefault(); } if (e.code === 'KeyE' && !e.repeat) use(); } if (e.key === 'Shift') keys.add('Shift'); });
addEventListener('keyup', (e) => { keys.delete(e.code); if (e.key === 'Shift') keys.delete('Shift'); }); addEventListener('blur', () => keys.clear());
// Kamerani sudrab aylantirish; qisqa bosish = o'sha joyga yurish
let drag = null; const ray = new THREE.Raycaster(), gp = new THREE.Plane(W.V(0, 1, 0), 0);
W.canvas.addEventListener('pointerdown', (e) => { if (!P.on) return; drag = { x: e.clientX, y: e.clientY, m: 0, id: e.pointerId }; });
addEventListener('pointermove', (e) => { if (!P.on || !drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(dx) + Math.abs(dy); P.yaw -= dx * 0.0052; P.pitch = THREE.MathUtils.clamp(P.pitch + dy * 0.0035, -0.12, 0.85); });
addEventListener('pointerup', (e) => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!P.on || d.m > 7) return; ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), W.camera); const p = ray.ray.intersectPlane(gp, W.V(0, 0, 0)); if (p && Math.abs(p.x) < Sh.RX && Math.abs(p.z) < Sh.RZ) { go = p; stuck = 0; } });
// Telefon uchun joystik
{ const j = $('joy'), k = j.firstElementChild; let id = null; const mv = (e) => { const r = j.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = -y; k.style.transform = `translate(${x * 32}px,${y * 32}px)`; };
  j.addEventListener('pointerdown', (e) => { id = e.pointerId; j.setPointerCapture(id); go = null; mv(e); }); j.addEventListener('pointermove', (e) => { if (e.pointerId === id) mv(e); }); const end = () => { id = null; joy.x = joy.y = 0; k.style.transform = ''; }; j.addEventListener('pointerup', end); j.addEventListener('pointercancel', end); }

const R = 0.27;
function collide(p) {
  p.x = THREE.MathUtils.clamp(p.x, -Sh.RX + R, Sh.RX - R); p.z = THREE.MathUtils.clamp(p.z, -Sh.RZ + R, Sh.RZ - R - 0.05);
  for (const [x0, z0, x1, z1] of Sh.walls) { const cx = THREE.MathUtils.clamp(p.x, x0, x1), cz = THREE.MathUtils.clamp(p.z, z0, z1); let dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz); if (d >= R) continue; if (d < 1e-4) { const m = [p.x - x0, x1 - p.x, p.z - z0, z1 - p.z], i = m.indexOf(Math.min(...m)); if (i === 0) p.x = x0 - R; else if (i === 1) p.x = x1 + R; else if (i === 2) p.z = z0 - R; else p.z = z1 + R; } else { p.x = cx + dx / d * R; p.z = cz + dz / d * R; } }
}
let near = null;
export function use() { if (P.on && near) { const n = near; go = null; keys.clear(); n.act(); } }
$('use').onclick = (e) => { use(); e.currentTarget.blur(); };
export function setOn(o) { P.on = o; document.body.classList.toggle('walk', o); vel.set(0, 0, 0); go = null; drag = null; if (!o) { $('use').hidden = true; near = null; P.who?.play('idle'); } else { W.stopCam(); if (W.camera.fov !== 52) { W.camera.fov = 52; W.camera.updateProjectionMatrix(); } camK = 0; } }
export function placeAt(x, z, rot, yaw = rot + Math.PI) { P.who.at(x, z, rot); P.yaw = yaw; P.pitch = 0.2; camK = 1; camera(1, true); }

const want = W.V(0, 0, 0), tgt = W.V(0, 0, 0);
function camera(dt, snap) {
  const p = P.who.g.position, port = W.camera.aspect < 0.95, dist = port ? 3 : 2.45; tgt.set(p.x + Math.cos(P.yaw) * (port ? 0 : 0.33), 1.5, p.z - Math.sin(P.yaw) * (port ? 0 : 0.33));
  const cp = Math.cos(P.pitch), dx = Math.sin(P.yaw) * cp, dy = Math.sin(P.pitch), dz = Math.cos(P.yaw) * cp; let d = dist; const m = 0.14;
  if (dx) d = Math.min(d, ((dx > 0 ? Sh.RX - m : -Sh.RX + m) - tgt.x) / dx); if (dz) d = Math.min(d, ((dz > 0 ? Sh.RZ - m - 0.05 : -Sh.RZ + m) - tgt.z) / dz); if (dy > 0) d = Math.min(d, (Sh.H - m - tgt.y) / dy); for (let s = 0.4; s < d; s += 0.08) { const x = tgt.x + dx * s, y = tgt.y + dy * s, z = tgt.z + dz * s; if (Sh.walls.some((q) => x > q[0] - 0.12 && x < q[2] + 0.12 && z > q[1] - 0.12 && z < q[3] + 0.12 && y < q[4] + 0.1)) { d = s - 0.08; break; } } d = Math.max(0.45, d);
  want.set(tgt.x + dx * d, tgt.y + dy * d, tgt.z + dz * d); const k = snap ? 1 : 1 - Math.exp(-dt * (3 + camK * 14)); camK = Math.min(1, camK + dt * 1.6);
  W.camera.position.lerp(want, k); W.look.lerp(tgt, k); P.who.root.visible = W.camera.position.distanceTo(W.V(p.x, 1.5, p.z)) > 0.55;
}
W.ticks.add((dt) => {
  const w = P.who; if (!w || !P.on) return; let x = joy.x, y = joy.y; for (const k of keys) if (MOVE[k]) { x += MOVE[k][0]; y += MOVE[k][1]; }
  const p = w.g.position; let mx, mz, l = Math.hypot(x, y), run = keys.has('Shift') || Math.hypot(joy.x, joy.y) > 0.93;
  if (l > 0.12) { x /= Math.max(1, l); y /= Math.max(1, l); mx = x * Math.cos(P.yaw) - y * Math.sin(P.yaw); mz = -x * Math.sin(P.yaw) - y * Math.cos(P.yaw); } else if (go) { mx = go.x - p.x; mz = go.z - p.z; l = Math.hypot(mx, mz); if (l < 0.12 || stuck > 0.5) { go = null; mx = mz = l = 0; } else { mx /= l; mz /= l; l = 1; } } else { mx = mz = l = 0; }
  if (w.hold) run = false; const sp = run ? 3.5 : w.hold ? 1.75 : 2.05; const k = 1 - Math.exp(-dt * 11); vel.x += ((mx || 0) * sp - vel.x) * k; vel.z += ((mz || 0) * sp - vel.z) * k;
  const o = p.clone(); p.x += vel.x * dt; p.z += vel.z * dt; collide(p); const real = Math.hypot(p.x - o.x, p.z - o.z) / dt; if (go) stuck = real < 0.5 ? stuck + dt : 0;
  if (Math.hypot(vel.x, vel.z) > 0.25 && l) { let r = Math.atan2(vel.x, vel.z) - w.g.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); w.g.rotation.y += r * Math.min(1, dt * 11); run ? w.play('run', 0.2, false, sp / 3.08) : w.play('walk', 0.18, false, sp / 1.42); } else if (/walk|run/.test(w.name)) w.play('idle', 0.22);
  camera(dt);
  let b = null, bd = 9; for (const i of P.items) { if (!i.when()) continue; const d = Math.hypot(i.pos.x - p.x, i.pos.z - p.z); if (d < (i.r ?? 1) && d < bd) { b = i; bd = d; } }
  if (b !== near || (b && b.txt !== b.label())) { near = b; $('use').hidden = !b; if (b) { b.txt = b.label(); $('usetxt').textContent = b.txt; } }
});
