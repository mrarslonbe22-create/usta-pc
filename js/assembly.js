// Qo'lda yig'ish: detalni sudrash, vint burash, pasta surtish, kabel ulash, sinov.
import * as THREE from 'three';
import * as W from './world.js';
import * as B from './models.js';
import * as Sh from './shop.js';
import { GAMES, fpsOf } from './data.js';
import { sfx } from './audio.js';

export const STEPS = ['Ona plata', 'Protsessor', 'Termopasta', 'Kuler', 'Xotira', 'SSD', 'Quvvat bloki', 'Videokarta', 'Kabellar', 'Sinov'];
const V = (a) => new THREE.Vector3(...a);
const el = W.renderer.domElement;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0)), hit = new THREE.Vector3();

let mode = null, pc = null, down = false, ui = null, errors = 0;
let spins = [], glows = [], power = 0, spinV = 0;
let hints = true; // false = usta rejimi: soya, halqa va yozuvlarsiz

function aim(e) {
  const r = el.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, W.camera);
}
// Nurning korpusga nisbatan y balandlikdagi nuqtasi
function onPlane(y) { plane.constant = -(y + W.BENCH_Y); return ray.ray.intersectPlane(plane, hit) ? hit.clone().sub(pc.position) : null; }
const near = (local, r) => ray.ray.distanceToPoint(pc.localToWorld(local.clone())) < r;

el.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !e.isPrimary || !mode) return;
  aim(e); down = true; try { el.setPointerCapture(e.pointerId); } catch { /* sintetik hodisa */ }
  mode.down?.();
});
el.addEventListener('pointermove', (e) => { if (!e.isPrimary || !mode) return; aim(e); mode.move?.(); el.style.cursor = down ? 'grabbing' : mode.hover?.() ? 'grab' : 'default'; });
const release = (e) => { if (!e.isPrimary || !down) return; down = false; if (mode) { aim(e); mode.up?.(); } };
el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release);

W.ticks.add((dt, t) => {
  B.pulse(t); mode?.tick?.(dt, t);
  spinV += (power - spinV) * Math.min(1, dt * 1.2);
  if (spinV > 0.002) {
    for (const s of spins) s.rotation.y += dt * 17 * spinV;
    for (const g of glows) { g.material.emissive.setHSL((g.userData.glow + t * 0.07) % 1, 1, 0.5); g.material.emissiveIntensity = spinV * 1.7; }
    W.pcLight.intensity = spinV * 7; W.pcLight.color.setHSL((t * 0.07 + 0.5) % 1, 0.9, 0.55);
    if (!W.macro) W.pcLight.intensity = 0;
  } else W.pcLight.intensity = 0;
});

function mistake(text) { errors++; sfx.error(); ui.mistake(text, errors); }
const tray = () => (W.portrait() ? V([0.3, 0.05, 3.0]) : V([3.9, 0.05, 0.5]));

// Detalni joyiga sudrab o'rnatish. seat > 0 bo'lsa, detal biroz tepada qoladi va bosib kiritiladi.
async function place(part, target, { from = tray(), rotate = false, seat = 0, radius = 0.75 } = {}) {
  const T = V(target), g = B.ghost(part); g.position.copy(T); g.visible = hints; pc.add(g);
  let turn = 0;
  if (rotate) { turn = 1 + Math.floor(Math.random() * 3); part.rotation.y = turn * Math.PI / 2; }
  part.position.copy(from).add(V([0, 4, 0])); pc.add(part);
  await W.moveTo(part, from, 0.45, W.ease.bounce); sfx.place();
  const rot = () => { if (busy) return; turn = (turn + 1) % 4; sfx.tap(); const a = part.rotation.y, b = a + Math.PI / 2; W.tween(0.18, (k) => { part.rotation.y = a + (b - a) * k; }); };
  const onKey = (e) => { if (rotate && e.code === 'KeyR') rot(); };
  let busy = false;
  addEventListener('keydown', onKey);
  if (rotate) ui.buttons([{ t: 'Aylantirish (R)', fn: rot }]);
  await new Promise((done) => {
    let drag = false; const off = new THREE.Vector3(), want = part.position.clone();
    const mid = () => part.position.clone().add(V([0, 0.25, 0]));
    mode = {
      hover: () => near(mid(), radius),
      down() { if (busy || !near(mid(), radius)) return; const p = onPlane(T.y); if (!p) return; drag = true; off.copy(part.position).sub(p).setY(0); if (off.length() > 0.6) off.setLength(0.6); sfx.pick(); },
      move() { if (!drag) return; const p = onPlane(T.y); if (p) { off.multiplyScalar(0.93); want.copy(p).add(off).setY(T.y + 0.45); want.x = THREE.MathUtils.clamp(want.x, -5, 5.5); want.z = THREE.MathUtils.clamp(want.z, -2.6, 3.7); } },
      tick(dt) { if (drag) part.position.lerp(want, Math.min(1, dt * 20)); },
      async up() {
        if (!drag) return; drag = false; busy = true;
        const d = Math.hypot(want.x - T.x, want.z - T.z);
        if (d < 0.55 && rotate && turn !== 0) { mistake('Oltin uchburchaklar mos kelmadi. Avval protsessorni aylantiring!'); await W.moveTo(part, from, 0.4, W.ease.out, 0.4); busy = false; return; }
        if (d < 0.55) { await W.moveTo(part, T.clone().add(V([0, seat, 0])), 0.22, W.ease.in); sfx.place(); done(); return; }
        await W.moveTo(part, from, 0.35, W.ease.out, 0.3); busy = false;
      },
    };
  });
  removeEventListener('keydown', onKey); ui.buttons([]); mode = null; W.dispose(g.clone(false)); g.removeFromParent();
}

// Bosib turib bajariladigan ish (xotira, videokarta, qopqoq)
function press(pos, dur, onK, radius = 0.6) {
  const p = V(pos), ring = marker(p, 0.3); let k = 0, on = false;
  return new Promise((done) => {
    mode = {
      hover: () => near(p, radius), down() { on = near(p, radius); if (on) sfx.tap(); }, up() { on = false; },
      tick(dt, t) { ring.scale.setScalar(1 + Math.sin(t * 5) * 0.12); if (on) k = Math.min(1, k + dt / dur); else k = Math.max(0, k - dt); onK(k); ui.meter(k, 'Bosib turing'); if (k >= 1) { mode = null; pc.remove(ring); ui.meter(null); sfx.snap(); done(); } },
    };
  });
}
function marker(p, r, always) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffb347, depthTest: false, transparent: true }));
  m.rotation.x = Math.PI / 2; m.position.copy(p); m.renderOrder = 15; m.visible = hints || !!always; pc.add(m); return m;
}

// Vintlar: ustiga bosib turib buraladi
async function screws(list, { ordered = false } = {}) {
  const drv = B.buildDriver(); pc.add(drv); drv.position.set(3.4, 0.4, -1);
  const S = list.map((a, i) => {
    const m = B.buildScrew(), p = V(a), r = marker(p.clone().add(V([0, 0.06, 0])), 0.15); m.position.copy(p).add(V([0, 0.22, 0])); pc.add(m);
    let lab = null; if (ordered) { lab = W.label(String(i + 1), { size: 0.5 }); lab.position.copy(p).add(V([0, 0.55, 0])); lab.visible = hints; pc.add(lab); }
    return { m, p, r, k: 0, lab };
  });
  await new Promise((done) => {
    let cur = null, ang = 0, home = V([3.4, 0.4, -1]);
    const find = () => S.filter((s) => s.k < 1).map((s) => [ray.ray.distanceToPoint(pc.localToWorld(s.p.clone())), s]).sort((a, b) => a[0] - b[0])[0];
    const pick = () => { const f = find(); return f && f[0] < 0.3 ? f[1] : null; };
    mode = {
      hover: () => !!pick(),
      down() { const s = pick(); if (!s) return; if (ordered && s !== S.find((q) => q.k < 1)) { mistake('Kuler vintlari diagonal tartibda buraladi: 1 → 2 → 3 → 4'); return; } cur = s; },
      up() { cur = null; },
      tick(dt, t) {
        for (const s of S) if (s.k < 1) s.r.scale.setScalar(1 + Math.sin(t * 5) * 0.14);
        const to = cur ? cur.m.position.clone().add(V([0, 0.05, 0])) : home; drv.position.lerp(to, Math.min(1, dt * 14));
        if (!cur || drv.position.distanceTo(to) > 0.12) return;
        cur.k = Math.min(1, cur.k + dt / 0.85); ang += dt * 13; drv.rotation.y = -ang; cur.m.rotation.y = -ang; cur.m.position.y = cur.p.y + 0.22 * (1 - cur.k);
        if (Math.floor(ang / 1.1) !== Math.floor((ang - dt * 13) / 1.1)) sfx.ratchet();
        ui.meter(S.reduce((a, s) => a + s.k, 0) / S.length, 'Vintlar');
        if (cur.k >= 1) { sfx.tight(); pc.remove(cur.r); if (cur.lab) pc.remove(cur.lab); home = cur.m.position.clone().add(V([0, 0.7, 0])); cur = null; if (S.every((s) => s.k >= 1)) { mode = null; done(); } }
      },
    };
  });
  ui.meter(null); await W.moveTo(drv, V([5, 5, 0]), 0.35, W.ease.in); W.dispose(drv);
}

// Termopasta surtish: yuzani to'liq, lekin ortiqcha emas
async function paste() {
  const N = 6, C = V([B.P.cpu[0], B.LID_Y, B.P.cpu[2]]), half = B.LID / 2, tube = B.buildTube(); pc.add(tube);
  const mat = W.M(0x7d848a, { roughness: 0.38, metalness: 0.45 }), geo = new THREE.SphereGeometry(0.075, 14, 10);
  let cells = new Set(), amount = 0, blobs = [], last = null; const home = C.clone().add(V([1.1, 0.5, 0.7])), want = home.clone(); tube.position.copy(home);
  const cover = () => cells.size / (N * N);
  const res = await new Promise((done) => {
    const show = () => { const c = cover(), a = amount > 115; ui.meter(c, a ? 'Qoplama · pasta juda ko‘p!' : 'Qoplama (kamida 75%)', a ? 'bad' : c >= 0.75 ? 'good' : ''); };
    const wipe = () => { blobs.forEach((b) => pc.remove(b)); blobs = []; cells = new Set(); amount = 0; last = null; sfx.pick(); show(); };
    const finish = () => {
      if (cover() < 0.4) { ui.say('Pasta juda kam. Protsessor yuzasiga ko‘proq surting.'); sfx.error(); return; }
      let q = 1; if (cover() < 0.75) { q = 0.5; mistake('Pasta yetarli emas, protsessor qiziydi'); } else if (amount > 115) { q = 0.7; mistake('Pasta ortiqcha, chetlaridan oqib chiqdi'); }
      done(q);
    };
    ui.buttons([{ t: 'Artib tashlash', fn: wipe }, { t: 'Tayyor', main: true, fn: finish }]); show();
    mode = {
      hover: () => near(C, 0.4),
      down() { last = null; this.move(); }, up() { last = null; want.copy(home); },
      move() {
        const p = onPlane(B.LID_Y); if (!p) return; const inside = Math.abs(p.x - C.x) < half && Math.abs(p.z - C.z) < half;
        want.copy(Math.hypot(p.x - C.x, p.z - C.z) < 0.9 ? p : home); want.y = Math.max(B.LID_Y + 0.02, want.y);
        if (!down || !inside) { last = null; return; }
        const a = last || p, d = a.distanceTo(p), n = Math.max(1, Math.ceil(d / 0.05)); if (last && d < 0.02) return;
        for (let i = 1; i <= n; i++) {
          const q = a.clone().lerp(p, i / n); amount += last ? (d / n) * 24 : 1;
          for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) { const cx = C.x - half + (x + 0.5) * B.LID / N, cz = C.z - half + (z + 0.5) * B.LID / N; if (Math.hypot(cx - q.x, cz - q.z) < 0.085) cells.add(x * N + z); }
          if (blobs.length < 260) { const b = new THREE.Mesh(geo, mat); b.scale.set(1, 0.2 + Math.random() * 0.08, 1); b.position.set(THREE.MathUtils.clamp(q.x, C.x - 0.2, C.x + 0.2), B.LID_Y + 0.002, THREE.MathUtils.clamp(q.z, C.z - 0.2, C.z + 0.2)); b.receiveShadow = true; pc.add(b); blobs.push(b); }
        }
        last = p; if (Math.random() < 0.3) sfx.squish(); show();
      },
      tick(dt) { tube.position.lerp(want, Math.min(1, dt * 18)); },
    };
  });
  mode = null; ui.buttons([]); ui.meter(null); W.moveTo(tube, V([5, 5, 0]), 0.4, W.ease.in).then(() => W.dispose(tube)); return res;
}

// Kabel: quvvat blokidan to'g'ri portga sudrash
function cableGeo(a, b, sag = 0.45) {
  const m1 = a.clone().lerp(b, 0.3), m2 = a.clone().lerp(b, 0.7), y = Math.max(a.y, b.y) + sag * 0.6; m1.y = y; m2.y = y;
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m1, m2, b]), 28, 0.045, 8);
}
async function cables() {
  const all = [{ id: 'atx', t: '24-pin', c: 0xe5b93c, n: 'Ona plata (24-pin)' }, { id: 'cpu', t: 'CPU', c: 0x4aa8e0, n: 'Protsessor (CPU)' }, { id: 'gpu', t: 'PCIe', c: 0xe0563a, n: 'Videokarta (PCIe)' }];
  const ports = all.map((c) => { const p = V(B.PORT[c.id]), l = W.label(c.t, { size: 0.85 }); l.position.copy(p).add(V([0, 0.38, 0])); l.visible = hints; const r = marker(p, 0.17); pc.add(l); return { ...c, p, l, r }; });
  for (let i = 0; i < all.length; i++) {
    const c = ports[i], A = V(B.PORT.psu).add(V([0, 0, (i - 1) * 0.24])), start = A.clone().add(V([0.35, 0.65, 0.05]));
    const plug = B.buildPlug(c.c), cm = W.M(c.c, { roughness: 0.6 }), wire = new THREE.Mesh(cableGeo(A, start), cm); wire.castShadow = true; plug.position.copy(start); pc.add(plug, wire);
    const tag = W.label(c.t, { bg: '#e06a35', fg: '#1a0d06', size: 0.85 }); pc.add(tag);
    ui.say(`<b>${c.n}</b> kabelini ushlab, xuddi shu yozuvli portga sudrang.`);
    await new Promise((done) => {
      let drag = false, busy = false, want = start.clone();
      const draw = () => { wire.geometry.dispose(); wire.geometry = cableGeo(A, plug.position.clone(), 0.3); tag.position.copy(plug.position).add(V([0, 0.32, 0])); }; draw();
      const back = () => { want = start.clone(); };
      mode = {
        hover: () => near(plug.position, 0.35),
        down() { if (!busy && near(plug.position, 0.45)) { drag = true; sfx.pick(); } },
        move() { if (drag) { const p = onPlane(0.75); if (p) want.set(THREE.MathUtils.clamp(p.x, -3, 3), 0.85, THREE.MathUtils.clamp(p.z, -2.4, 2.6)); } },
        tick(dt, t) { ports.forEach((q) => q.r.scale.setScalar(1 + Math.sin(t * 5) * 0.12)); if (!busy && plug.position.distanceTo(want) > 0.004) { plug.position.lerp(want, Math.min(1, dt * 18)); draw(); } },
        async up() {
          if (!drag) return; drag = false;
          const n = ports.filter((q) => !q.used).map((q) => [ray.ray.distanceToPoint(pc.localToWorld(q.p.clone())), q]).sort((a, b) => a[0] - b[0])[0];
          if (n[0] > 0.45) return back();
          if (n[1] !== c) { mistake(`Bu port boshqa kabel uchun. ${c.t} yozuvini toping.`); return back(); }
          busy = true; const s = plug.position.clone(); await W.tween(0.2, (k) => { plug.position.lerpVectors(s, c.p, k); draw(); }); sfx.snap(); c.used = true; pc.remove(tag, c.l, c.r); done();
        },
      };
    });
    mode = null;
  }
}

const rnd = (a, b) => a + Math.random() * (b - a);
export function clearPC() { if (pc) { W.scene.remove(pc); W.dispose(pc); pc = null; } power = 0; spinV = 0; spins = []; glows = []; mode = null; sfx.fans(false); }
export const getPC = () => pc;
export const powerOff = (now) => { if (now) spinV = 0; power = 0; sfx.fans(false); for (const g of glows) g.material.emissiveIntensity = 0.5; };

const WHY = {
  mobo: 'Ona plata birinchi qo‘yiladi, chunki qolgan hamma narsa unga ulanadi.', cpu: 'Uchburchak belgi noto‘g‘ri qo‘yishdan saqlaydi. Kuch ishlatilsa, kontaktlar egiladi.', paste: 'Pasta mayda bo‘shliqlarni to‘ldiradi. Ko‘p bo‘lsa oqadi, kam bo‘lsa protsessor qiziydi.',
  cooler: 'Diagonal burash kulerni bir tekis bosadi, protsessor bir tomonga qiyshaymaydi.', ram: 'Ikkita planka juft kanalda ishlaydi va o‘yinlarda FPS ko‘tariladi.', ssd: 'Disk videokartadan oldin o‘rnatiladi, keyin unga qo‘l yetmaydi.', psu: 'Quvvat bloki pastda turadi: og‘irligi barqarorlik beradi.', gpu: 'Videokarta og‘ir, shuning uchun slotga oxirigacha kirishi shart.', cables: '24-pin platani, CPU protsessorni, PCIe videokartani tok bilan ta’minlaydi.',
};
const NAMES = { mobo: 'Ona plata', cpu: 'Protsessor', paste: 'Termopasta', cooler: 'Kuler', ram: 'Xotira', ssd: 'SSD', psu: 'Quvvat bloki', gpu: 'Videokarta', cables: 'Kabellar', close: 'Yopish va yoqish' };
const NEED = { mobo: [], cpu: ['mobo'], paste: ['cpu'], cooler: ['cpu', 'paste'], ram: ['mobo'], ssd: ['mobo'], psu: [], gpu: ['mobo', 'ssd'], cables: ['mobo', 'psu', 'gpu', 'cooler', 'ram', 'ssd'], close: ['cables'] };
const NOPE = { mobo: 'Avval ona plata kerak, bu detal unga ulanadi', cpu: 'Protsessor hali o‘rnatilmagan', paste: 'Termopasta surtilmagan! Kuler qo‘yib bo‘lmaydi', ssd: 'Avval SSD: videokarta uning ustini yopib qo‘yadi', cables: 'Kabellar ulanmagan, kompyuter yonmaydi' };
const say = (t, short) => ui.say(hints ? t : short || '');

const JOB = {
  async mobo(b) {
    W.benchView(); say('<b>Ona platani</b> ushlab, korpus ichidagi yashil soyaga sudrab qo‘ying.', 'Ona platani joylang.'); await place(B.buildMobo(b.mobo), B.P.mobo, { radius: 1.5 });
    W.benchView(-0.2, -0.3, 7); say('Har bir vint ustiga <b>bosib turing</b>, otvyortka uni burab kiritadi.', 'Platani to‘rt vint bilan qotiring.'); await screws(B.MOBO_SCREWS);
  },
  async cpu(b) {
    W.benchView(0.1, -0.5, 4.6); say('<b>Protsessorni</b> soketga qo‘ying. Undagi oltin uchburchak soketdagi uchburchakka mos bo‘lsin.', 'Protsessorni to‘g‘ri tomoni bilan qo‘ying.');
    await place(B.buildCPU(b.cpu), B.P.cpu, { rotate: true, from: W.portrait() ? V([-0.3, 0.35, 0.75]) : V([1.5, 0.35, -0.5]), radius: 0.4 }); sfx.snap();
  },
  async paste(b, R) { W.benchView(-0.55, -0.85, 2.9); say('Bosib turib, <b>termopastani</b> protsessor yuzasiga yupqa surting.', 'Termopasta surting.'); R.pq = await paste(); },
  async cooler(b) {
    W.benchView(0.6, -0.1, 7.4); say('<b>Kulerni</b> protsessor ustiga qo‘ying.', 'Kulerni o‘rnating.'); await place(B.buildCooler(b.cooler), B.P.cooler, { radius: 0.8 });
    W.benchView(-0.7, -0.8, 4.2); say('Kuler bir tekis bosilishi uchun vintlarni <b>1 → 2 → 3 → 4</b> tartibida burang.', 'Vintlarni diagonal tartibda burang.'); await screws(B.COOLER_SCREWS, { ordered: true });
  },
  async ram(b) {
    for (const [i, key] of ['ram1', 'ram2'].entries()) {
      W.benchView(0.9, -0.1, 7.2); say(`<b>${i + 1}-xotira plankasini</b> slotga olib boring.`, `${i + 1}-xotira plankasi.`); const r = B.buildRAM(b.ram); await place(r, B.P[key], { seat: 0.13, radius: 0.7 });
      say('Endi “chiq” etguncha <b>bosib turing</b>.', 'Slotga bosib kiriting.'); const y = B.P[key][1]; await press([B.P[key][0], y + 0.5, B.P[key][2]], 0.7, (k) => { r.position.y = y + 0.13 * (1 - k); });
    }
  },
  async ssd(b) { const p = B.P.ssd; W.benchView(0.9, 0.1, 7); say('<b>SSD diskni</b> kuler ostidagi M.2 slotga qo‘ying.', 'SSD ni M.2 slotga qo‘ying.'); await place(B.buildSSD(b.ssd), p, { radius: 0.65 }); W.benchView(-0.5, 0, 3.8); say('Uni bitta kichik vint bilan mahkamlang.', 'Vintini burang.'); await screws([[p[0] + 0.58, 0.3, p[2]]]); },
  async psu(b) { W.benchView(0.7, 0.5, 9.2); say('<b>Quvvat blokini</b> korpusning pastki burchagiga joylang.', 'Quvvat blokini joylang.'); await place(B.buildPSU(b.psu), B.P.psu, { radius: 1 }); W.benchView(-1.5, 1, 5.4); say('Quvvat blokini ikki vint bilan qotiring.', 'Ikki vint bilan qotiring.'); await screws([[-2.2, 1.1, 1.1], [-2.2, 1.1, 1.9]]); },
  async gpu(b) {
    const p = B.P.gpu; W.benchView(0.7, 0.4, 9); say('<b>Videokartani</b> uzun PCIe slotga olib boring.', 'Videokartani slotga olib boring.'); const g = B.buildGPU(b.gpu); await place(g, p, { seat: 0.18, radius: 1.2 });
    W.benchView(-0.6, 0.3, 5.4); say('Slotga o‘tirguncha <b>bosib turing</b>.', 'Slotga bosib kiriting.'); await press([p[0], 1.1, p[2]], 0.9, (k) => { g.position.y = p[1] + 0.18 * (1 - k); });
  },
  async cables() { W.benchView(-0.2, 0.1, 6.6); await cables(); },
};
const ORDER = Object.keys(JOB);
// Usta rejimi: keyingi detalni o'yinchining o'zi tanlaydi
function choose(done) {
  const left = [...ORDER, 'close'].filter((j) => !done.has(j)); W.benchView(0.3, 0.2, 9); ui.step(done.size, 'Usta rejimi'); ui.say('Keyingi ishni <b>o‘zingiz tanlang</b>.');
  return new Promise((res) => ui.buttons(left.map((j) => ({ t: NAMES[j], fn: () => { const no = NEED[j].find((n) => !done.has(n)); if (no) return mistake(NOPE[no] || `Avval: ${NAMES[no]}`); ui.buttons([]); sfx.pick(); res(j); } }))));
}

// opt: { hints, why, games }
export async function assemble(b, api, opt) {
  ui = api; errors = 0; hints = opt.hints; clearPC(); const t0 = performance.now(), R = { pq: 1 };
  pc = new THREE.Group(); pc.position.set(0, W.BENCH_Y + 0.02, 0); W.scene.add(pc);
  const cs = B.buildCase(b.case); cs.position.y = 5; pc.add(cs);
  Sh.drawScreen(['Yig‘ish boshlandi', b.cpu.name, b.gpu.name, b.ram.name], 'BUYURTMA');
  W.benchView(0.7, 0.3, 9.6, 0.01); await W.moveTo(cs, V([0, 0, 0]), 0.7, W.ease.bounce); sfx.thud();
  const done = new Set();
  while (true) {
    const j = hints ? ORDER.find((x) => !done.has(x)) : await choose(done); if (!j || j === 'close') break;
    ui.step(done.size, NAMES[j]); ui.why(opt.why ? WHY[j] : ''); await JOB[j](b, R); done.add(j);
  }
  ui.why(''); const pq = R.pq;
  ui.step(9, 'Sinov'); W.benchView(0.4, 0.4, 9); ui.say('Yon oynani yopish uchun <b>bosib turing</b>.');
  const gl = B.buildGlass(); gl.position.set(4.6, 1.24, 0); pc.add(gl); await W.moveTo(gl, V([0, 1.5, 0]), 0.6);
  await press([0, 1.4, 0.4], 0.6, (k) => { gl.position.y = 1.5 - 0.27 * k; }, 1.6);
  pc.traverse((o) => { if (o.userData.spin) spins.push(o); if (o.isMesh && o.userData.glow != null) glows.push(o); });
  W.finalView(1.6); const p0 = pc.position.clone();
  await W.tween(1.3, (k) => { pc.rotation.x = k * Math.PI / 2; pc.position.set(p0.x, p0.y + 2.13 * k, p0.z - 0.6 * k); }); sfx.thud();

  ui.say('Hayajonli lahza! Yuqori burchakdagi <b>quvvat tugmasini</b> bosing.');
  const pw = V([2.3, 1.24, -1.88]), ring = marker(pw, 0.2, true);
  await new Promise((done) => { mode = { hover: () => near(pw, 0.4), down() { if (near(pw, 0.45)) { mode = null; done(); } }, tick(dt, t) { ring.scale.setScalar(1.1 + Math.sin(t * 6) * 0.25); } }; });
  pc.remove(ring); power = 1; W.tween(0.9, (k) => W.setRoom(1 - k * 0.85)); sfx.power(); setTimeout(() => sfx.fans(power === 1), 250);
  ui.say('Kompyuter sinovdan o‘tmoqda…');
  const temp = Math.round(44 + (b.cpu.watt / b.cooler.cool) * 26 - b.paste.temp + (1 - pq) * 38 + rnd(-1, 1)), hot = temp > 82 ? 0.86 : 1;
  const fps = opt.games.map((g) => [GAMES[g].n, Math.round(fpsOf(g, b) * hot * rnd(0.99, 1.04))]);
  const L = [`Protsessor: ${b.cpu.name} ✓`, `Xotira: ${b.ram.name} ✓`, `Disk: ${b.ssd.name} ✓`, `Videokarta: ${b.gpu.name} ✓`];
  await W.wait(0.8); for (let i = 1; i <= 4; i++) { Sh.drawScreen(L.slice(0, i), 'TEKSHIRUV'); sfx.tap(); await W.wait(0.35); }
  ui.boot?.(); let T = 0, sh = 0; const demo = (dt) => { T += dt; if ((sh += dt) < 0.05) return; sh = 0; const g = fps[Math.floor(T / 3.2) % fps.length], k = Math.min(1, T / 1.6); Sh.drawBench(T, g[0], Math.round(g[1] * k * (0.985 + Math.random() * 0.03)), Math.round(34 + (temp - 34) * k)); }; W.ticks.add(demo);
  await opt.show?.(); W.ticks.delete(demo);
  return { errors, temp, fps, secs: Math.round((performance.now() - t0) / 1000) };
}

// Sinov uchun (faqat localhost): maqsadlarning ekrandagi joyi
export const debug = { mode: () => mode, screen(a) { const v = pc.localToWorld(V(a)).project(W.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, V, B, pc: () => pc };
