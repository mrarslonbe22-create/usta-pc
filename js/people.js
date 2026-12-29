// Odamlar: Microsoft Rocketbox modellari (MIT) + mocap harakatlar.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as W from './world.js';
import { sfx } from './audio.js';

// Rasmlar <img> orqali o'qiladi: sahifa xavfsizlik siyosati blob: manzilga fetch qilishni to'sishi mumkin
const loader = new GLTFLoader().register((parser) => { parser.textureLoader = new THREE.TextureLoader(parser.options.manager); return { name: 'img-textures' }; }), cache = {}; let clips = null;
function decode(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Int16Array(u.buffer); }
async function loadClips() {
  const j = await (await fetch('assets/anims.json')).json(), out = {};
  for (const [name, c] of Object.entries(j)) {
    const tr = c.t.filter((x) => x[0] !== 'MotionExtractionHelper').map(([bone, isP, d]) => { const a = decode(d), sz = isP ? 3 : 4, n = a.length / sz, v = Float32Array.from(a, (x) => x / (isP ? 100 : 32767)), t = Float32Array.from({ length: n }, (_, i) => (n > 1 ? (i / (n - 1)) * c.d : 0)); return isP ? new THREE.VectorKeyframeTrack(bone + '.position', t, v) : new THREE.QuaternionKeyframeTrack(bone + '.quaternion', t, v); });
    out[name] = new THREE.AnimationClip(name, c.d, tr);
  } return out;
}
export const loadModel = (id) => (cache[id] ??= fetch(`assets/${id}.json`).then((r) => r.json()).then((j) => { const b = atob(j.glb), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return loader.parseAsync(u.buffer, ''); }));
export async function loadBase(onP) { let n = 0; const p = (x) => x.then((v) => { onP?.(++n / 3); return v; }); const [c] = await Promise.all([p(loadClips()), p(loadModel('owner')), p(loadModel('mentor'))]); clips = c; }

const v1 = W.V(0, 0, 0), v2 = W.V(0, 0, 0), v3 = W.V(0, 0, 0), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
export class Person {
  static async make(id) { let g; try { g = await loadModel(id); } catch { delete cache[id]; id = 'mentor'; g = await loadModel(id); } return new Person(g.scene, id); } // internet uzilsa, yuklangan model ishlatiladi
  constructor(root, id) { // har bir model sahnada bitta nusxada ishlatiladi
    this.id = id; this.g = new THREE.Group(); this.root = root; root.scale.setScalar(0.01); this.g.add(root); this.b = {};
    root.traverse((o) => { if (o.isBone) this.b[o.name.replace('Bip01_', '')] = o; if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
    this.mix = new THREE.AnimationMixer(root); this.f = id[0] === 'f'; this.cur = null; this.name = ''; this.talking = false; this.hold = null; this.holdK = 0; this.lookAt = null; this.lookK = 0; this.stepT = 0;
    this.act = {}; W.people.add(this.g); this.play('idle', 0); this.mix.update(Math.random() * 5);
    this.jaw0 = this.b.MJaw?.quaternion.clone(); this.tick = (dt, t) => this.update(dt, t); W.ticks.add(this.tick);
  }
  play(n, fade = 0.3, once = false, ts = 1) {
    const c = (this.f && clips['f_' + n]) || clips[n]; if (this.name === n && !once) { this.cur.timeScale = ts; return this.cur; }
    const a = (this.act[n] ??= this.mix.clipAction(c)); a.reset(); a.timeScale = ts; a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = once; a.enabled = true; a.setEffectiveWeight(1); a.play();
    if (this.cur && this.cur !== a) this.cur.crossFadeTo(a, fade, false); this.cur = a; this.name = n; return a;
  }
  async once(n, sec, back = 'idle') { this.play(n, 0.25, true); await W.wait(sec ?? this.cur.getClip().duration); if (this.name === n) this.play(back, 0.35); }
  update(dt, t) {
    if (!this.g.visible) return; this.mix.update(dt);
    if (this.name === 'walk' || this.name === 'run') { const c = this.cur, p = (c.time / c.getClip().duration * 2) | 0; if (p !== this.stepP) { this.stepP = p; if (!W.macro) sfx.step(this.stepVol ?? 0.5); } }
    if (this.b.MJaw && this.jaw0) { const a = this.talking ? Math.max(0, Math.sin(t * 13) * 0.5 + Math.sin(t * 21 + 1) * 0.5) * 0.16 : 0; this.b.MJaw.quaternion.copy(this.jaw0).multiply(q1.setFromAxisAngle(v1.set(0, 0, 1), -a)); }
    // Bosh bilan qarash
    this.lookK += ((this.lookAt ? 1 : 0) - this.lookK) * Math.min(1, dt * 4);
    if (this.lookK > 0.02 && (this.lookAt || this.lastLook)) { if (this.lookAt) (this.lastLook ??= W.V(0, 0, 0)).copy(this.lookAt.isVector3 ? this.lookAt : this.lookAt.g.position).setY(this.lookAt.isVector3 ? this.lookAt.y : 1.62); this.g.updateMatrixWorld(true); this.b.Head.getWorldPosition(v1); v2.copy(this.lastLook).sub(v1).normalize(); v3.set(0, 0, 1).applyQuaternion(this.g.quaternion); const an = v3.angleTo(v2); if (an > 0.01) { q1.setFromUnitVectors(v3, v2); q2.identity().slerp(q1, this.lookK * Math.min(1, 0.95 / an) * 0.8); this.rotW(this.b.Head, q2); } }
    this.holdK += ((this.hold ? 1 : 0) - this.holdK) * Math.min(1, dt * 7); if (this.holdK > 0.01) this.arms();
  }
  rotW(bone, q) { bone.parent.getWorldQuaternion(q1); bone.quaternion.premultiply(q1.clone().invert().multiply(q).multiply(q1)); bone.updateMatrixWorld(true); }
  // Qo'llarni qutiga olib borish (CCD teskari kinematika)
  arms() {
    this.g.updateMatrixWorld(true); const w = this.holdW ?? 0.13, y = this.holdY ?? 1.0;
    for (const [s, sg] of [['L', 1], ['R', -1]]) { const T = this.g.localToWorld(W.V(sg * w, y, this.holdZ ?? 0.34)), up = this.b[s + '_UpperArm'], fo = this.b[s + '_Forearm'], ha = this.b[s + '_Hand'], a0 = up.quaternion.clone(), b0 = fo.quaternion.clone();
      for (let i = 0; i < 7; i++) for (const j of [fo, up]) { j.getWorldPosition(v1); ha.getWorldPosition(v2).sub(v1).normalize(); v3.copy(T).sub(v1).normalize(); this.rotW(j, q2.setFromUnitVectors(v2, v3)); }
      const a1 = up.quaternion.clone(), b1 = fo.quaternion.clone(); up.quaternion.copy(a0).slerp(a1, this.holdK); fo.quaternion.copy(b0).slerp(b1, this.holdK); up.updateMatrixWorld(true); }
  }
  face(x, z, dur = 0.35) { const a = this.g.rotation.y; let d = Math.atan2(x - this.g.position.x, z - this.g.position.z) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return W.tween(dur, (k) => { this.g.rotation.y = a + d * k; }, W.ease.soft); }
  // Nuqtalar bo'ylab yurish
  async path(pts, sp = 1.35) {
    this.play('walk', 0.25, false, sp / (this.f ? 1.3 : 1.4));
    for (const p of pts) await new Promise((res) => { const f = (dt) => { const o = this.g.position, dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); if (d < 0.06) { W.ticks.delete(f); return res(); } let r = Math.atan2(dx, dz) - this.g.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); this.g.rotation.y += r * Math.min(1, dt * 7); const m = Math.min(d, sp * dt * Math.max(0.3, Math.cos(r))); o.x += (dx / d) * m; o.z += (dz / d) * m; }; W.ticks.add(f); });
    this.play('idle', 0.3);
  }
  at(x, z, rot = 0) { this.g.position.set(x, 0, z); this.g.rotation.y = rot; return this; }
  remove() { W.ticks.delete(this.tick); this.mix.stopAllAction(); this.g.removeFromParent(); this.root.removeFromParent(); }
}
