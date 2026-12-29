// O'yin oqimi: dars, mijozlar, ombor, yig'ish, darajalar, kino sahnalar.
import * as THREE from 'three';
import * as W from './world.js';
import * as Sh from './shop.js';
import * as A from './assembly.js';
import * as Pl from './player.js';
import * as Cine from './cine.js';
import { Person, loadBase } from './people.js';
import { sfx, unlock, setMuted, setMusic, setVib } from './audio.js';
import * as D from './data.js';

// Brauzer keshida eski sahifa qolgan bo'lsa, yangisini olib qayta ochamiz
if (!document.getElementById('setb') && !sessionStorage.getItem('yangilash')) { sessionStorage.setItem('yangilash', '1'); fetch(location.href, { cache: 'reload' }).finally(() => location.reload()); throw new Error('Sahifa yangilanmoqda'); }

const $ = (id) => document.getElementById(id), KEY = 'usta-pc-2', OLD = 'usta-pc-1', { V } = W, P = Pl.P;
const usd = (n) => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, ' ');
const fresh = () => ({ cash: D.START_CASH, profit: 0, served: 0, met: 0, stars: [], stock: { ...D.START_STOCK }, pending: [], arrived: [], order: null, muted: false, lv: 1, xp: 0, lesson: false, log: [], last: '', repairs: 0, lastFault: '', clock: 1, upg: [], wall: 'yashil', walls: ['yashil'], ach: [], v: 4, day: -1, mk: {}, tasks: [], dailyAll: 0, offers: [], offersDay: -1, deal: null, deals: 0, accN: 0, set: { q: 'auto', music: true, vib: true } });
let S = fresh(), phase = 'load', cust = null, open = 'cpu', hands = [], CAP = 5, mini = null;
const free = () => S.lv >= D.FREE_LV, has = (id) => S.upg.includes(id);

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* saqlash o'chirilgan */ } }
window.claude?.hot?.snapshot?.(() => S);
const allParts = D.ALL.flatMap((c) => D.PARTS[c.id].map((p) => ({ ...p, cat: c.id }))), byId = (id) => allParts.find((p) => p.id === id);
const orderIds = () => (S.order ? Object.values(S.order.ids) : []), taken = (id) => S.order.got.includes(id) || S.order.bench.includes(id);
const left = () => (S.order?.paid ? orderIds().filter((id) => !taken(id)) : []);
const missing = () => left().filter((id) => !(S.stock[id] > 0) && !S.pending.includes(id) && !S.arrived.includes(id));
const buyP = (id) => Math.max(1, Math.round(byId(id).price * (S.mk[id] || 1))), sum = (ids) => ids.reduce((s, id) => s + buyP(id), 0), // bozor narxi har kuni o'zgaradi
  locked = () => sum(missing());
const title = () => (S.lv >= 15 ? 'Afsona' : S.lv >= 10 ? 'Usta' : S.lv >= 5 ? 'Yordamchi' : 'Shogird');

function hud() {
  $('cash').textContent = usd(S.cash); $('profit').textContent = usd(S.profit); $('served').textContent = S.served;
  $('rate').textContent = S.stars.length ? (S.stars.reduce((a, b) => a + b, 0) / S.stars.length).toFixed(1) + ' ★' : '— ★';
  $('lv').textContent = `${S.lv}-daraja`; $('rank').textContent = title(); $('xp').style.transform = `scaleX(${Math.min(1, S.xp / D.xpNeed(S.lv))})`;
  Sh.drawShop(S);
}
// Xabarlar navbat bilan chiqadi, xato xabari esa darhol
let tt = 0; const tq = [];
function toast(t, bad) { if (bad) { tq.length = 0; clearTimeout(tt); tt = 0; } if (tq.length < 4) tq.push([t, bad]); if (!tt) nextToast(); }
function nextToast() { const e = $('toast'), m = tq.shift(); if (!m) { tt = 0; e.className = ''; return; } e.textContent = m[0]; e.className = 'show' + (m[1] ? ' bad' : ''); tt = setTimeout(nextToast, tq.length ? 1700 : 3000); }

// ---------- vazifa ----------
function quest() {
  let t = '', p = null; const o = S.order;
  if (phase === 'walkin') t = 'Mijoz kelyapti…'; else if (phase === 'talk') { t = o?.lesson ? 'Usta Anvar oldiga, kassaga boring' : `Kassaga borib ${o.c.n} bilan gaplashing`; p = Sh.SELL; } else if (phase === 'pc') { t = 'Ombor kompyuterini oching'; p = Sh.PCDESK; } else if (phase === 'carry') { t = mini ? 'Kompyuterni ish stoliga olib boring' : 'Ish stolida tashxis qo‘ying'; p = Sh.BENCH; } else if (phase === 'gather') {
    const all = orderIds().length, l = left(), can = l.filter((id) => S.stock[id] > 0);
    if (!l.length && !o.got.length) { t = o.repair ? 'Detal stolda. Tuzatishni boshlang' : 'Hamma detal stolda. Yig‘ishni boshlang'; p = Sh.BENCH; } else if (o.got.length >= CAP || (o.got.length && !can.length)) { t = 'Qutilarni ish stoliga olib boring'; p = Sh.BENCH; } else if (missing().length) { t = `${missing().length} ta detal tugagan. Kompyuterdan zakaz qiling`; p = Sh.PCDESK; } else if (S.arrived.length) { t = 'Kelgan qutilarni qabul qiling'; p = Sh.PARCEL; } else if (can.length) { const r = Sh.SPOTS.find((q) => q.cats.some((c) => o.ids[c.id] && can.includes(o.ids[c.id]))); t = `Ombordan detallarni oling (${all - l.length}/${all})`; p = r.stand; } else t = 'Furgon yo‘lda, biroz kuting…';
  }
  $('quest').hidden = !t || !P.on; $('questt').textContent = t; Sh.beacon.visible = !!p && P.on && !free(); if (p) Sh.beacon.position.copy(p);
  const td = $('todo'); td.hidden = !(phase === 'gather' && P.on); if (!td.hidden) td.innerHTML = `<h3>${o.c.n}</h3>` + D.ALL.filter((c) => o.ids[c.id]).map((c) => { const id = o.ids[c.id], st = o.bench.includes(id) ? ['ok', 'stolda'] : o.got.includes(id) ? ['ok', 'qo‘lda'] : S.stock[id] > 0 ? ['', 'omborda'] : S.pending.includes(id) ? ['w', 'yo‘lda'] : S.arrived.includes(id) ? ['w', 'eshikda'] : ['no', 'tugagan']; return `<div class="${st[0]}"><b>${byId(id).name}</b><span>${st[1]}</span></div>`; }).join('');
}
const control = (on) => { Pl.setOn(on); quest(); };

// ---------- suhbat ----------
function dialog(name, lines, who) {
  return new Promise((res) => {
    let i = 0, tm; const end = () => { clearTimeout(tm); if (who) { who.talking = false; who.play('idle', 0.4); } }, show = () => { if (i >= lines.length) { end(); $('dlg').hidden = true; removeEventListener('keydown', k); return res(); } $('dlgn').textContent = name; $('dlgt').innerHTML = lines[i++]; if (who) { who.talking = true; who.play('talk', 0.35); sfx.speak(who.f); clearTimeout(tm); tm = setTimeout(() => { who.talking = false; }, 700 + lines[i - 1].length * 42); } }, k = (e) => { if ((e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); show(); } };
    $('dlgb').onclick = (e) => { unlock(); e.currentTarget.blur(); show(); }; $('dlg').hidden = false; addEventListener('keydown', k); show();
  });
}
function dialogCam() { P.who.at(Sh.SELL.x, Sh.SELL.z, 0); P.who.root.visible = true; P.who.lookAt = cust; const m = W.camera.aspect < 0.95; W.setCam(m ? V(-2.55, 1.72, -0.55) : V(-2.72, 1.7, -0.72), m ? V(-2.25, 0.75, 2.05) : V(-2.72, 1.38, 2.05), m ? 58 : 38); }

// ---------- buyurtma varag'i ----------
const pips = (n) => `<i class="pips" aria-label="sifati ${n}/5">${'●'.repeat(n)}<s>${'●'.repeat(5 - n)}</s></i>`, pw = (n) => `<i class="pw" aria-label="kuchi ${n}"><b style="width:${n}%"></b></i>${n}`;
const info = (c, p) => (p.q ? pips(p.q) : { cpu: () => `${pw(p.pw)} · ${p.socket} · ${p.watt} W`, mobo: () => `${p.socket} · ${p.ram}`, cooler: () => `${p.cool} W gacha${p.rad ? ` · radiator ${p.rad} mm` : ''}`, paste: () => (p.temp > 0 ? `${p.temp} °C sovuqroq` : p.temp < 0 ? `${-p.temp} °C issiqroq` : 'o‘rtacha'), ram: () => p.type, ssd: () => 'M.2', gpu: () => `${pw(p.pw)} · ${p.watt} W`, psu: () => `${p.watt} W`, case: () => [p.rgb && 'RGB', p.rad ? `radiator ${p.rad} mm gacha` : 'faqat havo kuleri', p.len < 3 && 'uzun karta sig‘maydi'].filter(Boolean).join(' · ') }[c]());
let fitOnly = true; // faqat mos detallarni ko'rsatish
function ticket() {
  const o = S.order, el = $('ticket'); el.hidden = phase !== 'ticket'; if (el.hidden) return;
  const b = D.resolve(o.ids), w = D.wishes(o.c.need, b), bad = D.conflicts(b), c = D.cost(b), total = D.withMarkup(c), list = D.wanted(o.c.need), full = list.every((x) => o.ids[x.id]), sc = $('list')?.scrollTop || 0; let rows = '';
  // Boshlovchilarga maslahat: tanlanganlarga mos eng tejamli detal
  const fx = { ...o.ids }; delete fx[open]; const tip = open && !free() ? D.cheapest(o.c.need, fx)?.[open]?.id : null;
  for (const x of list) {
    const p = b[x.id], is = open === x.id; rows += `<div class="row${is ? ' open' : ''}"><button class="cat" data-cat="${x.id}" aria-expanded="${is}"><span>${x.name}</span><b>${p ? p.name : 'Tanlang'}</b><em>${p ? usd(p.price) : ''}</em></button>`;
    if (is) { const all = D.PARTS[x.id], ok = all.filter((q) => D.fits(x.id, q, b)), show = fitOnly && ok.length ? ok : all, hid = all.length - show.length;
      rows += '<div class="opts">' + show.map((q) => `<button data-pick="${q.id}" class="${o.ids[x.id] === q.id ? 'on' : ''}${ok.includes(q) ? '' : ' nofit'}"><b>${q.name}${q.id === tip ? ' <span class="tip">Tavsiya</span>' : ''}</b><em>${usd(q.price)}</em><small>${info(x.id, q)}</small><u class="${S.stock[q.id] ? 'in' : 'out'}">${ok.includes(q) ? (S.stock[q.id] ? S.stock[q.id] + ' dona' : 'zakaz') : 'mos emas'}</u></button>`).join('') + (hid ? `<button class="more" data-fit="1">Mos kelmaydigan yana ${hid} tasini ko‘rsatish</button>` : !fitOnly && ok.length < all.length ? '<button class="more" data-fit="1">Faqat moslarini ko‘rsatish</button>' : '') + '</div>'; } rows += '</div>';
  }
  const over = total > o.c.budget, why = bad[0] || (!full ? `Barcha ${list.length} ta mahsulotni tanlang` : !w.every((q) => q.ok) ? 'Mijoz talabi hali bajarilmadi' : over ? `Budjetdan ${usd(total - o.c.budget)} oshib ketdi` : '');
  el.innerHTML = `<header><h2>${o.c.n}</h2><span>${o.c.title}</span></header><ul class="wish">${w.map((q) => `<li class="${q.ok ? 'ok' : ''}">${q.t}${q.x && !q.ok ? ` <small>(${q.x})</small>` : ''}</li>`).join('')}</ul><div id="list">${rows}</div>
    <dl><dt>Detallar</dt><dd>${usd(c)}</dd><dt>Ustama 10%</dt><dd>${usd(total - c)}</dd><dt class="big">Jami</dt><dd class="big${over ? ' over' : ''}">${usd(total)}</dd><dt>Mijoz budjeti</dt><dd>${usd(o.c.budget)}</dd></dl>${why ? `<p class="warn">${why}</p>` : '<p class="fine">Hammasi mos. Pulni oldindan oling.</p>'}<div class="acts"><button class="cta" data-act="pay" ${why ? 'disabled' : ''}>Oldindan to‘lov olish · ${usd(total)}</button><button class="ghost" data-act="skip">Boshqa mijoz</button></div>`;
  $('list').scrollTop = sc;
}
$('ticket').addEventListener('click', (e) => {
  const t = e.target.closest('button'); if (!t || t.disabled) return; unlock();
  if (t.dataset.cat) { open = open === t.dataset.cat ? '' : t.dataset.cat; sfx.tap(); ticket(); } else if (t.dataset.pick) { S.order.ids[open] = t.dataset.pick; const nx = D.wanted(S.order.c.need).find((c) => !S.order.ids[c.id]); open = nx ? nx.id : ''; sfx.pick(); save(); ticket(); if (open) $('ticket').querySelector('.row.open')?.scrollIntoView({ block: 'nearest' }); } else if (t.dataset.fit) { fitOnly = !fitOnly; sfx.tap(); ticket(); } else ({ pay, skip })[t.dataset.act]?.();
});

// ---------- mijoz ----------
const OUT = [V(-0.2, 0, 2.7), V(1.8, 0, 3.5), V(1.8, 0, 5.6), V(-7, 0, 6.4)], WAIT = [V(-0.2, 0, 2.7), V(2.4, 0, 2.7), V(3.9, 0, 1.9)];
async function enter(c, cine) {
  cust?.remove(); cust = await Person.make(c.m); cust.at(5, 6.3, -Math.PI / 2); cust.stepVol = 0.25; cust.lookAt = null; if (S.order?.repair && !S.order.paid) give(cust, D.resolve(S.order.cfg)); phase = 'walkin'; quest();
  setTimeout(() => { Sh.setDoor(true); sfx.door(); }, 1700); setTimeout(() => Sh.setDoor(false), 5200);
  const w = cust.path([V(1.8, 0, 5.7), V(1.8, 0, 3.5), V(-0.4, 0, 2.6), Sh.CUST]);
  if (cine) { control(false); await Cine.play([{ a: [V(3.3, 0.55, 7.6), V(2.6, 1.15, 5.6)], b: [V(2.9, 0.8, 7.2), V(1.7, 1.2, 4.6)], d: 2.9, fov: 38, t: `${c.n}: ${c.title}` }, { a: [V(-0.5, 1.5, 0.35), V(1.4, 1.35, 3.6)], b: [V(-0.9, 1.52, 0.2), V(-1.1, 1.35, 2.4)], d: 3.1, fov: 36 }]); control(true); }
  await w; await cust.face(Sh.SELL.x, Sh.SELL.z); cust.lookAt = P.who; phase = 'talk'; quest();
}
// Odam qo'liga tayyor kompyuter berish
function give(who, b) { mini?.removeFromParent(); mini = A.miniPC(b); mini.position.set(0, 1.0 + 2.15 / W.F, 0.33); who.g.add(mini); Object.assign(who, { hold: true, holdW: 0.2, holdY: 1.02, holdZ: 0.36 }); }
function putDown() { if (mini) { mini.removeFromParent(); W.dispose(mini); mini = null; } P.who.hold = false; }
let benchPC = null;
function showBenchPC(b) { if (benchPC) { W.env.remove(benchPC); W.dispose(benchPC); benchPC = null; } if (b) { benchPC = A.miniPC(b); benchPC.position.set(W.WP.x + 0.05, W.WP.y + 2.15 / W.F, W.WP.z); W.env.add(benchPC); } }
async function next() {
  hands = []; if (!S.order && S.lv >= 3 && S.last !== 'Ta’mirlash' && (!S.repairs || Math.random() < 0.38)) { S.order = D.makeRepair(S.met, S.lv, S.lastFault); S.lastFault = S.order.fault; S.last = 'Ta’mirlash'; S.met++; save(); }
  if (!S.order) { S.order = { c: D.makeCustomer(S.met, S.lv, S.last), ids: {}, paid: false, got: [], bench: [] }; S.last = S.order.c.title; S.met++; open = 'cpu'; save(); }
  const o = S.order; Sh.drawScreen(['Yangi buyurtma kutilmoqda', `Tayyor kompyuterlar: ${S.served}`, `Daraja: ${S.lv}`]); if (!P.on) control(true); if (o.paid) return resume();
  await W.wait(1.2); await enter(o.c, S.met <= 2 || S.met % 4 === 0);
}
async function resume() { const o = S.order; o.bench.push(...o.got); o.got = []; phase = o.repair && !o.diag ? 'carry' : 'gather'; if (o.repair) showBenchPC(D.resolve(o.cfg)); cust?.remove(); cust = await Person.make(o.c.m); cust.at(3.9, 1.9, Math.PI / 2); benchBoxes(); quest(); }
async function talk() {
  const o = S.order; phase = 'busy'; control(false); await Cine.fade(1, 0.2); dialogCam(); $('fade').style.opacity = 0;
  if (o.lesson) return lessonTalk(); if (o.repair) return repairTalk(); await dialog(o.c.n, [o.c.quote, `Budjetim ${usd(o.c.budget)}. Pulni oldindan to‘layman.`], cust); phase = 'ticket'; ticket();
}
// Ta'mirlash: xizmat haqi oldindan olinadi, detal kerak bo'lsa narxi +10% bilan qo'shiladi
async function repairTalk() {
  const o = S.order; await dialog(o.c.n, [o.c.quote, 'Bir qarab bera olasizmi? Xizmat haqini oldindan to‘layman.'], cust);
  modal(`<h2>Ta’mirlash</h2><p class="lead">${o.c.n}ning kompyuterini tekshirib, nosozini topasiz.</p><dl><dt>Tashxis va ish haqi</dt><dd>${usd(o.fee)}</dd><dt>Yangi detal kerak bo‘lsa</dt><dd>narxi + 10%</dd></dl>`, [{ t: `Oldindan to‘lov olish · ${usd(o.fee)}`, main: true, fn: async () => {
    close(); o.paid = true; o.total = o.fee; S.cash += o.fee; save(); hud(); sfx.cash(); await dialog(o.c.n, ['Mana, olib keldim. Ehtiyot bo‘ling, ichida rasmlarim bor!'], cust);
    cust.hold = false; cust.lookAt = null; P.who.lookAt = null; give(P.who, D.resolve(o.cfg)); phase = 'carry'; P.yaw = Math.PI * 0.9; control(true); const c = cust; await c.path(WAIT); if (c === cust) c.face(6, 1); } }, { t: 'Boshqa mijoz', fn: () => { close(); skip(); } }], true);
}
async function skip() { phase = 'busy'; ticket(); S.order = null; save(); P.who.lookAt = null; control(true); phase = 'walkin'; const c = cust; c.lookAt = null; setTimeout(() => { Sh.setDoor(true); sfx.door(); }, 2300); await c.path(OUT); Sh.setDoor(false); if (mini) { mini.removeFromParent(); mini = null; } c.hold = false; next(); }
async function pay() {
  const o = S.order, total = D.withMarkup(D.cost(D.resolve(o.ids))); o.paid = true; o.total = total; S.cash += total; phase = 'busy'; ticket(); sfx.cash(); toast(`${o.c.n} ${usd(total)} oldindan to‘ladi`); save(); hud();
  await dialog(o.c.n, ['Mana pul. Sizga ishonaman, kutib turaman!'], cust); P.who.lookAt = null; cust.lookAt = null; phase = 'gather'; P.yaw = Math.PI * 0.9; control(true); const c = cust; await c.path(WAIT); if (c === cust) c.face(6, 1);
}

// ---------- majburiy dars ----------
async function lessonTalk() {
  await dialog('Usta Anvar', ['Assalomu alaykum, shogird! Bu do‘kon endi sizniki. Bugun birinchi kompyuterni birga yig‘amiz.', 'Tartib shunday: mijoz <b>oldindan</b> to‘laydi, narxga <b>10% ustama</b> qo‘shasiz, detalni ombordan o‘zingiz olib kelasiz va qo‘lda yig‘asiz.', 'Avval orqamizdagi <b>ombor kompyuterini</b> ko‘ring. Unda har bir detal haqida ma’lumot va qoldiq bor.'], cust);
  P.who.lookAt = null; phase = 'pc'; P.yaw = Math.PI * 0.8; control(true);
}

// ---------- ombor kompyuteri ----------
let tab = 'stock', cat = 'cpu', shopOpen = false, sel = null;
const hush = () => { tq.length = 0; clearTimeout(tt); tt = 0; $('toast').className = ''; };
function openPC() { hush(); shopOpen = true; tab = S.order?.paid && missing().length ? 'order' : 'stock'; sfx.tap(); Pl.setOn(false); quest(); P.who.face(Sh.PCDESK.x, 1.2); P.who.play('type', 0.35); $('pcui').hidden = false; pcui(); }
function closePC() { if (!shopOpen) return; shopOpen = false; $('pcui').hidden = true; P.who.play('idle'); if (phase === 'pc') { phase = 'gather'; toast('Endi ombordan detallarni olib keling'); } control(true); }
function pcui() {
  if (!shopOpen) return; const spare = S.cash - locked(), tot = allParts.reduce((s, p) => s + (S.stock[p.id] || 0), 0), val = allParts.reduce((s, p) => s + (S.stock[p.id] || 0) * p.price, 0), miss = missing(), sc = $('pcbody')?.scrollTop || 0; let h = '';
  if (tab === 'stock') {
    const list = D.PARTS[cat]; if (!list.some((p) => p.id === sel)) sel = list[0].id; const p = list.find((x) => x.id === sel), n = S.stock[sel] || 0, wt = S.pending.filter((x) => x === sel).length + S.arrived.filter((x) => x === sel).length, bp = buyP(sel);
    h = `<nav class="cats">${D.ALL.map((c) => { const k = D.PARTS[c.id].reduce((s, x) => s + (S.stock[x.id] || 0), 0); return `<button data-c="${c.id}" class="${c.id === cat ? 'on' : ''}">${c.name}<u class="${k < 2 ? 'out' : 'in'}">${k}</u></button>`; }).join('')}</nav><div class="plist">${list.map((x) => `<button data-s="${x.id}" class="${x.id === sel ? 'on' : ''}"><span><b>${x.name}</b><br><small>${usd(buyP(x.id))}${sale(x.id)}</small></span><u class="${S.stock[x.id] ? 'in' : 'out'}">${S.stock[x.id] ? S.stock[x.id] + ' dona' : 'tugagan'}</u></button>`).join('')}</div>
    <div class="pinfo"><h3>${p.name}</h3><p class="spec">${info(cat, p)}</p><p>${D.ABOUT[cat]}</p>${cat === 'gpu' ? `<table><tr><th>O‘yin</th><th>Taxminiy FPS</th></tr>${Object.keys(D.GAMES).map((g) => `<tr><td>${D.GAMES[g].n}</td><td>${D.gpuFps(g, p)}</td></tr>`).join('')}</table>` : ''}<dl><dt>Omborda</dt><dd>${n} dona${wt ? ` (+${wt} yo‘lda)` : ''}</dd><dt>Bugungi olish narxi</dt><dd>${usd(bp)}${sale(sel)}</dd><dt>Sotish narxi (+10%)</dt><dd>${usd(p.price * 1.1)}</dd></dl><div class="qty">${[1, 3, 5].map((k) => `<button class="cta" data-buy="${sel}" data-n="${k}" ${bp * k > spare ? 'disabled' : ''}>${k} dona · ${usd(bp * k)}</button>`).join('')}</div></div>`;
  } else if (tab === 'sale') {
    const l = Object.keys(S.mk).filter((id) => S.mk[id] < 1 && byId(id)).sort((a, b) => byId(b).price * (1 - S.mk[b]) - byId(a).price * (1 - S.mk[a]));
    h = `<div class="wide"><h3>Bugungi aksiyalar</h3><p>Arzon olib qo‘ying: mijozga odatdagi narxda sotasiz, farqi sizga foyda. Ertaga ro‘yxat yangilanadi.</p><div class="ups">${l.map((id) => `<div><b>${byId(id).name}</b><p><s>${usd(byId(id).price)}</s> ${usd(buyP(id))}${sale(id)}<br>Omborda ${S.stock[id] || 0} dona${S.pending.includes(id) ? ', yo‘lda' : ''}</p><button class="cta" data-buy="${id}" data-n="1" ${buyP(id) > spare ? 'disabled' : ''}>Olish</button></div>`).join('')}</div></div>`;
  } else if (tab === 'deal') {
    if (S.lv >= 6 && S.offersDay !== S.day) { S.offers = D.makeOffers(S.lv); S.offersDay = S.day; save(); } const d = S.deal;
    h = `<div class="wide"><h3>O‘yin klublari bilan shartnoma</h3>${S.lv < 6 ? '<p>6-darajadan ochiladi. Klublar bir xil kompyuterdan bir nechtasini buyurtma qiladi.</p>' : !has('helper') ? '<p>Shartnomani Usta Anvar yig‘adi, siz esa mijozlar bilan ishlayverasiz. Avval uni ishga oling.</p><button class="cta" data-t="up">Jihozlarga o‘tish</button>' : d ? `<p><b>${d.n}</b>: ${d.t}, ${d.count} ta kompyuter</p><div class="dbar"><i id="dealbar" style="width:${((d.done + d.t2 / D.DEAL_SEC) / d.count) * 100}%"></i></div><p>Tayyor: ${d.done}/${d.count}. Usta Anvar yig‘yapti, siz bemalol ishlayvering.</p><p>Shartnoma foydasi: <b>${usd(d.pay - d.cost)}</b></p>` : S.offers.length ? `<p>Klub pulni oldindan to‘laydi, detallar darhol zakaz qilinadi. Yig‘ish Usta Anvardan.</p><div class="ups">${S.offers.map((o, i) => `<div><b>${o.n}</b><p>${o.t}: ${o.count} ta kompyuter<br>${byId(o.ids.cpu).name}, ${byId(o.ids.gpu).name}<br>To‘lov ${usd(o.pay)}, detallar ${usd(o.cost)}<br>Foyda <b>${usd(o.pay - o.cost)}</b></p><button class="cta" data-deal="${i}">Shartnoma tuzish</button></div>`).join('')}</div>` : '<p>Bugungi takliflar tugadi. Ertaga yangilari keladi.</p>'}</div>`;
  } else if (tab === 'order') {
    const o = S.order; h = !o?.paid ? '<p class="empty">Hozir to‘langan buyurtma yo‘q.</p>' : `<div class="wide"><h3>${o.c.n}: ${o.c.title}</h3><table>${D.ALL.filter((c) => o.ids[c.id]).map((c) => { const id = o.ids[c.id], m = miss.includes(id); return `<tr><td>${c.name}</td><td><b>${byId(id).name}</b></td><td class="${m ? 'out' : 'in'}">${taken(id) ? 'olingan' : S.stock[id] > 0 ? `omborda ${S.stock[id]}` : m ? 'tugagan' : 'yo‘lda'}</td></tr>`; }).join('')}</table>${miss.length ? `<p>Mijoz puli kassada. Yetishmagan ${miss.length} ta detalni zakaz qiling.</p><button class="cta" data-all="1">Hammasini zakaz qilish · ${usd(sum(miss))}</button>` : '<p class="fine">Hamma detal bor. Javonlardan olib keling.</p>'}</div>`;
  } else if (tab === 'up') {
    h = `<div class="wide"><h3>Jihozlar</h3><div class="ups">${D.UPG.map((u) => `<div class="${has(u.id) ? 'own' : ''}"><b>${u.n}</b><p>${u.d}</p>${has(u.id) ? '<u class="in">Olingan</u>' : `<button class="cta" data-up="${u.id}" ${u.p > spare || S.lv < (u.lv || 0) ? 'disabled' : ''}>${S.lv < (u.lv || 0) ? `${u.lv}-darajadan` : usd(u.p)}</button>`}</div>`).join('')}</div><h3>Devor rangi</h3><div class="walls">${D.WALLS.map((w) => `<button data-wall="${w.id}" class="${S.wall === w.id ? 'on' : ''}" ${!S.walls.includes(w.id) && w.p > spare ? 'disabled' : ''}><i style="background:#${w.c.toString(16).padStart(6, '0')}"></i>${w.n}<em>${S.walls.includes(w.id) ? (S.wall === w.id ? 'tanlangan' : 'olingan') : usd(w.p)}</em></button>`).join('')}</div></div>`;
  } else if (tab === 'ach') {
    h = `<div class="wide"><h3>Bugungi vazifalar</h3><div class="achs tasks">${S.tasks.map((t) => `<div class="${t.done ? 'own' : ''}"><i>${t.done ? '★' : '☆'}</i><span><b>${D.taskName(t)}</b><br>${t.done ? 'Bajarildi' : `${Math.min(t.g, Math.round(t.have))}/${t.g}`} · mukofot ${usd(t.p)}</span></div>`).join('')}</div><h3>Yutuqlar: ${S.ach.length}/${D.ACH.length}</h3><p>Har bir yutuq uchun ${usd(D.ACH_PRIZE)} mukofot.</p><div class="achs">${D.ACH.map((a) => `<div class="${S.ach.includes(a.id) ? 'own' : ''}"><i>${S.ach.includes(a.id) ? '★' : '☆'}</i><span><b>${a.n}</b><br>${a.d}</span></div>`).join('')}</div></div>`;
  } else h = `<div class="wide"><div class="cards"><p><b>${usd(S.cash)}</b>kassa</p><p><b>${usd(S.profit)}</b>sof foyda</p><p><b>${tot}</b>ombordagi detal</p><p><b>${usd(val)}</b>ombor qiymati</p></div><h3>Oxirgi buyurtmalar</h3>${S.log.length ? `<table><tr><th>Mijoz</th><th>Maqsad</th><th>Summa</th><th>Foyda</th><th>Baho</th></tr>${S.log.slice(-8).reverse().map((l) => `<tr><td>${l.n}</td><td>${l.t}</td><td>${usd(l.s)}</td><td>${usd(l.f)}</td><td>${l.r} ★</td></tr>`).join('')}</table>` : '<p>Hali buyurtma topshirilmagan.</p>'}${S.log.some((l) => l.rv) ? `<h3>Mijozlar sharhi</h3><div class="achs">${S.log.filter((l) => l.rv).slice(-6).reverse().map((l) => `<div class="own"><span><b>${l.n}</b> <em class="st">${'★'.repeat(l.r)}</em><br>${l.rv}</span></div>`).join('')}</div>` : ''}</div>`;
  $('pcui').innerHTML = `<div class="os"><header><b>Usta Ombor</b>${[['stock', 'Ombor'], ['order', `Buyurtma${miss.length ? ` (${miss.length})` : ''}`], ['sale', 'Aksiya'], ['deal', 'Shartnoma'], ['up', 'Jihozlar'], ['ach', 'Vazifalar'], ['stat', 'Hisobot']].map(([k, n]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}<span>Kassa ${usd(S.cash)}</span><button data-x="1" class="x">Yopish</button></header><div id="pcbody" class="t-${tab}">${h}</div></div>`; $('pcbody').scrollTop = sc;
}
$('pcui').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; unlock(); sfx.tap(); const d = b.dataset; if (d.x) closePC(); else if (d.t) { tab = d.t; pcui(); } else if (d.c) { cat = d.c; pcui(); } else if (d.s) { sel = d.s; pcui(); } else if (d.buy) buy(Array(+d.n || 1).fill(d.buy)); else if (d.deal) startDeal(+d.deal); else if (d.all) buy(missing()); else if (d.up) { const u = D.UPG.find((x) => x.id === d.up); S.cash -= u.p; S.upg.push(u.id); sfx.cash(); toast(`${u.n} olindi`); applyShop(); achieve(); save(); hud(); pcui(); } else if (d.wall) { const w = D.WALLS.find((x) => x.id === d.wall); if (!S.walls.includes(w.id)) { S.cash -= w.p; S.walls.push(w.id); sfx.cash(); } S.wall = w.id; applyShop(); save(); hud(); pcui(); } });
const cartG = Sh.buildCart();
function applyShop() { CAP = has('cart') ? 9 : 5; Sh.coffee.visible = has('coffee'); Sh.rgbStrip.visible = has('rgb'); Sh.setWall(D.WALLS.find((w) => w.id === S.wall)?.c ?? D.WALLS[0].c); Sh.setHelper(has('helper')); if (has('helper') && P.who && !helper) hire(); }
const sale = (id) => (S.mk[id] < 1 ? ` <span class="off">−${Math.round((1 - S.mk[id]) * 100)}%</span>` : S.mk[id] > 1 ? ` <span class="up">+${Math.round((S.mk[id] - 1) * 100)}%</span>` : '');

// ---------- yangi kun, vazifalar ----------
function newDay() { S.day = Math.floor(S.clock / 4); S.mk = D.makeMarket(); S.tasks = D.makeTasks(S.lv); }
// Vazifaga hissa qo'shadi, bajarilganlarini qaytaradi
function task(k, v = 1) { const ok = []; for (const t of S.tasks) if (t.k === k && !t.done) { t.have += v; if (t.have >= t.g) { t.done = true; S.cash += t.p; ok.push(t); if (S.tasks.every((x) => x.done)) S.dailyAll++; } } return ok; }
const taskMsg = (l) => { if (l.length) { sfx.level(); toast(`Vazifa bajarildi: ${l.map(D.taskName).join(', ')} (+${usd(l.reduce((a, t) => a + t.p, 0))})`); achieve(); } };

// ---------- yordamchi usta va shartnoma ----------
let helper = null, dealS = 0;
async function hire() { helper = 1; helper = await Person.make('mentor'); helper.at(Sh.HELP.x, Sh.HELP.z, -Math.PI / 2); helper.play(S.deal ? 'work' : 'idle'); Sh.helperBoxes(S.deal?.done || 0); }
function startDeal(i) { const o = S.offers.splice(i, 1)[0]; S.deal = { ...o, done: 0, t2: 0 }; S.cash += o.pay - o.cost; sfx.cash(); toast(`${o.n} ${usd(o.pay)} oldindan to‘ladi`); helper?.play?.('work', 0.4); Sh.helperBoxes(0); save(); hud(); pcui(); }
W.ticks.add((dt) => {
  const d = S.deal; if (!d || phase === 'load') { if (!$('deal').hidden) $('deal').hidden = true; return; } d.t2 += dt;
  if (d.t2 >= D.DEAL_SEC) { d.t2 = 0; d.done++; Sh.helperBoxes(d.done); save(); if (d.done >= d.count) { S.deal = null; S.deals++; S.profit += d.pay - d.cost; S.xp += 40; S.log.push({ n: d.n, t: `Shartnoma: ${d.count} ta`, s: d.pay, f: d.pay - d.cost, r: 5 }); helper?.play?.('idle', 0.4); sfx.win(); toast(`Shartnoma bajarildi: ${d.n}. Foyda ${usd(d.pay - d.cost)}`); achieve(); taskMsg(task('profit', d.pay - d.cost)); save(); hud(); pcui(); setTimeout(() => Sh.helperBoxes(0), 4000); return; } pcui(); }
  if ((dealS -= dt) < 0) { dealS = 0.5; $('deal').hidden = !P.on; $('deal').textContent = `Usta Anvar: ${d.done}/${d.count}`; const b = $('dealbar'); if (b) b.style.width = `${((d.done + d.t2 / D.DEAL_SEC) / d.count) * 100}%`; }
});
// Yutuqlarni tekshirish: yangi ochilganlari ro'yxatini qaytaradi
function achieve(e) { const got = D.ACH.filter((a) => !S.ach.includes(a.id) && a.t(S, e)); for (const a of got) { S.ach.push(a.id); S.cash += D.ACH_PRIZE; } if (got.length && !e) { sfx.level(); toast(`Yutuq: ${got.map((a) => a.n).join(', ')} (+${usd(D.ACH_PRIZE * got.length)})`); } return got; }

// ---------- yetkazib berish ----------
let parcel = null, vanJob = Promise.resolve();
function buy(ids) {
  const c = sum(ids); if (!ids.length || c > S.cash) return toast('Kassada pul yetmaydi', true); S.cash -= c; S.profit += ids.reduce((a, id) => a + byId(id).price, 0) - c; S.pending.push(...ids); const tk = task('deal', ids.filter((id) => S.mk[id] < 1).length); save(); hud(); pcui(); quest(); sfx.cash(); toast(`Zakaz berildi: ${ids.length} ta mahsulot, ${usd(c)}`); taskMsg(tk);
  vanJob = vanJob.then(async () => { await W.wait(has('express') ? 0.3 : 3); sfx.engine(); await Sh.driveVan(true); sfx.truck(); await W.wait(0.9); if (!parcel) { parcel = Sh.parcel(); W.env.add(parcel); } parcel.position.copy(Sh.PARCEL).setY(1.4); W.moveTo(parcel, Sh.PARCEL, 0.5, W.ease.bounce).then(sfx.thud); for (const id of ids) { S.pending.splice(S.pending.indexOf(id), 1); S.arrived.push(id); } save(); quest(); pcui(); toast('Furgon keldi: qutilar eshik yonida'); sfx.engine(); await Sh.driveVan(false); });
}
async function receive() { if (!parcel) return; const g = parcel; parcel = null; for (const id of S.arrived) S.stock[id] = (S.stock[id] || 0) + 1; const n = S.arrived.length; S.arrived = []; save(); P.on = false; await P.who.once('take', 1.1); P.on = true; sfx.pick(); W.dispose(g); Sh.updateShelf(S.stock); hud(); quest(); toast(`${n} ta mahsulot javonlarga joylandi`); }

// ---------- ombordan olish ----------
let rack = null;
const handG = new THREE.Group();
function drawHands() { handG.clear(); const cart = has('cart') && S.order?.got.length > 0; if (cart) { S.order.got.forEach((id, i) => { const b = Sh.partBox(byId(id).cat); b.position.set((i % 3 - 1) * 0.228, 0.316 + Math.floor(i / 3) * 0.202, 0); handG.add(b); }); handG.add(cartG); const w = P.who; Object.assign(w, { hold: true, holdW: 0.24, holdY: 1.02, holdZ: 0.4 }); w.g.add(handG); handG.position.set(0, 0, 0.66); return; } S.order?.got.forEach((id, i) => { const b = Sh.partBox(byId(id).cat); b.position.set((i % 2 ? 1 : -1) * 0.112, 0.1 + Math.floor(i / 2) * 0.202, 0); if (i % 2 === 0 && i === S.order.got.length - 1) b.position.x = 0; b.rotation.y = Math.sin(i * 5) * 0.05; handG.add(b); }); const w = P.who; w.hold = S.order?.got.length > 0; w.holdW = 0.2; w.holdY = 0.98; w.holdZ = 0.36; if (handG.parent !== w.g) w.g.add(handG); handG.position.set(0, 0.95, 0.42); }
const benchG = new THREE.Group(); W.env.add(benchG);
function benchBoxes() { benchG.clear(); S.order?.bench.forEach((id, i) => { const b = Sh.partBox(byId(id).cat); b.position.set(3.72 + (i % 3) * 0.25, W.WP.y + 0.1 + Math.floor(i / 6) * 0.2, -3.42 - (Math.floor(i / 3) % 2) * 0.36); b.rotation.y = Math.sin(i * 3) * 0.12; benchG.add(b); }); }
function openRack(r) { hush(); rack = r; Pl.setOn(false); quest(); P.who.root.visible = true; P.who.at(r.stand.x, r.stand.z, P.who.g.rotation.y); P.who.face(r.pos.x, r.pos.z); W.camera.fov = 52; const m = W.camera.aspect < 0.95; r.side ? W.view(V(5.5, m ? 0.75 : 1.3, 0.1 + (m ? 0 : 0.75)), V(-1, m ? 0.3 : 0.18, -0.35), m ? 2.1 : 2.9, 0.5) : W.view(V(r.pos.x + (m ? 0 : 0.75), m ? 0.75 : 1.2, -4), V(m ? 0.25 : 0.45, m ? 0.3 : 0.18, 1), m ? 2.1 : 2.75, 0.5); P.yaw = r.side ? -Math.PI / 2 - 0.25 : 0.25; P.pitch = 0.2; sfx.tap(); rackUI(); }
function rackUI() {
  if (!rack) return; const o = S.order, need = left(), full = o?.paid && o.got.length >= CAP;
  modal(`<h2>Javon</h2>${o?.paid ? `<p>Qo‘lda ${o.got.length}/${CAP} quti.${full ? ' Joy qolmadi, stolga olib boring.' : ''}</p>` : '<p>Hozircha buyurtma yo‘q, qoldiqni ko‘rishingiz mumkin.</p>'}<div class="body stock">${rack.cats.map((c) => `<h3>${c.name}</h3>` + (D.PARTS[c.id].some((p) => S.stock[p.id] > 0 || need.includes(p.id)) ? '' : '<p class="nil">Hozir tugagan</p>') + D.PARTS[c.id].filter((p) => S.stock[p.id] > 0 || need.includes(p.id)).sort((a, z) => (free() ? 0 : need.includes(z.id) - need.includes(a.id))).map((p) => { const nd = need.includes(p.id) && !free(); return `<div class="${nd ? 'need' : ''}"><b>${p.name}</b><u class="${S.stock[p.id] ? 'in' : 'out'}">${S.stock[p.id] || 0} dona</u><button data-take="${p.id}" class="${nd ? 'hot' : ''}" ${!S.stock[p.id] || !o?.paid || full ? 'disabled' : ''}>Olish</button></div>`; }).join('')).join('')}</div>`, [{ t: 'Yopish', fn: closeRack }]); $('modal').className = 'side';
}
function closeRack() { if (!rack) return; rack = null; close(); control(true); }
async function take(id) {
  const o = S.order; if (!left().includes(id)) { sfx.error(); return toast(o.ids[byId(id).cat] === id ? 'Bu detal allaqachon olingan' : 'Bu detal buyurtmada yo‘q', true); }
  S.stock[id]--; o.got.push(id); save(); sfx.pick(); P.who.play('take', 0.2, true); setTimeout(() => { if (P.who.name === 'take') P.who.play('idle', 0.3); }, 900); drawHands(); Sh.updateShelf(S.stock); hud(); toast(`${byId(id).name} olindi`);
  if (o.got.length >= CAP || !rack.cats.some((c) => left().includes(o.ids[c.id]) && S.stock[o.ids[c.id]] > 0)) closeRack(); else rackUI();
}
async function drop() { const o = S.order; P.on = false; P.who.face(3.2, -4); await W.wait(0.3); o.bench.push(...o.got); o.got = []; save(); drawHands(); benchBoxes(); sfx.place(); await W.wait(0.25); P.on = true; quest(); }

P.items = [
  { pos: Sh.SELL, r: 0.95, when: () => phase === 'talk', label: () => 'Gaplashish', act: talk }, { pos: Sh.PCDESK, r: 0.95, when: () => !/talk|load|carry/.test(phase), label: () => 'Ombor kompyuteri', act: openPC },
  ...Sh.SPOTS.map((r) => ({ pos: r.stand, r: 0.95, when: () => phase !== 'carry' && (phase !== 'pc' || S.lesson), label: () => 'Javondan olish', act: () => openRack(r) })),
  { pos: Sh.BENCH, r: 1.35, when: () => phase === 'carry' || (phase === 'gather' && (S.order.got.length || S.order.bench.length === orderIds().length)), label: () => (phase === 'carry' ? 'Tashxis qo‘yish' : S.order.got.length ? 'Stolga qo‘yish' : S.order.repair ? 'Tuzatishni boshlash' : 'Yig‘ishni boshlash'), act: () => (phase === 'gather' && S.order.got.length ? drop() : build()) },
  { pos: Sh.PARCEL, r: 1.3, when: () => !!parcel, label: () => 'Qutilarni olish', act: receive },
];

// ---------- yig'ish ----------
const job = {
  step(i, n) { $('steps').innerHTML = Array.from({ length: 10 }, (_, k) => `<li class="${k < i ? 'done' : k === i ? 'now' : ''}"></li>`).join(''); $('stepname').textContent = `${i + 1}/10 · ${n}`; },
  say(t) { $('say').innerHTML = t; $('say').hidden = !t; }, why(t) { $('why').innerHTML = t ? `<b>Nega?</b> ${t}` : ''; $('why').hidden = !t; },
  buttons(l) { const h = $('btns'); h.innerHTML = ''; h.className = l.length > 3 ? 'many' : ''; l.forEach((b) => { const e = document.createElement('button'); e.textContent = b.t; if (b.main) e.className = 'cta'; e.onclick = () => { b.fn(); e.blur(); }; h.append(e); }); },
  meter(k, t, c = '') { $('meter').hidden = k == null; if (k == null) return; $('bar').style.transform = `scaleX(${Math.min(1, k)})`; $('meter').className = c; $('mt').textContent = t; },
  mistake(t, n) { toast(t, true); $('errs').textContent = `Xato: ${n}`; $('job').animate?.([{ translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 180 }); }, boot() { $('job').hidden = true; },
};
// Yoqilgandan keyingi kino: RGB detallar yaqindan
const showOff = () => Cine.play([
  { a: [V(1.3, 5.6, 2.7), V(-0.6, 5, 0.2)], b: [V(-0.1, 5.3, 2.5), V(-0.8, 5, 0.2)], d: 3, fov: 34, t: 'Kuler aylandi, tizim uyg‘ondi', shake: 0.01 },
  { a: [V(-2.8, 3, 2.4), V(-1.2, 3.8, 0.2)], b: [V(0.7, 3.3, 2.7), V(-0.4, 3.8, 0.2)], d: 3, fov: 34, t: 'Videokarta to‘liq kuchda', shake: 0.01 },
  { a: [V(4.6, 3.6, 7.2), V(-1.2, 3.8, -0.4)], b: [V(-0.6, 4.6, 9.6), V(-1.9, 3.9, -0.4)], d: 4.4, fov: 40, t: 'O‘yin sinovi', shake: 0.01 }]);
async function build() {
  const o = S.order, fromCarry = phase === 'carry'; phase = 'build'; control(false); if (fromCarry) { putDown(); showBenchPC(D.resolve(o.cfg)); sfx.place(); } Cine.play([{ a: [V(1.6, 1.75, -1.5), V(3.1, 1.1, -3.6)], b: [V(2.5, 1.65, -2.5), V(3.2, 1, -3.7)], d: 1.5, fov: 40 }], { keep: true, skippable: false }); P.who.at(3.75, -2.75, Math.PI); P.who.root.visible = true; P.who.play('work', 0.2); await W.wait(1.2); await Cine.fade(1); Cine.bars(false);
  W.camera.fov = 40; W.setMacro(true); benchG.visible = false; if (benchPC) benchPC.visible = false; document.body.classList.add('build'); $('job').hidden = false; $('errs').textContent = 'Xato: 0'; job.buttons([]); job.meter(null); job.why(''); setTimeout(() => Cine.fade(0), 150);
  const games = D.testGames(o.c.need), opt = { hints: !free(), why: S.lv <= 2 && !o.repair, games, show: showOff, fast: has('driver'), stage: o.diag ? 'fix' : 'diag' }, r = o.repair ? await A.repair(D.resolve(o.cfg), o.fault, job, opt) : await A.assemble(D.resolve(o.ids), job, opt); if (r.need) return afterDiag(r); if (o.repair) r.errors += o.err; $('job').hidden = true; W.camera.fov = 40; W.camera.updateProjectionMatrix(); W.finalView(1.2); finish(r);
}
// Tashxisdan keyin: kerakli detal buyurtmaga qo'shiladi, mijoz uni ham oldindan to'laydi
async function afterDiag(r) {
  const o = S.order, k = D.FAULTS[o.fault].part, pr = D.withMarkup(byId(o.cfg[k]).price); o.diag = true; o.err = r.errors; o.ids = { [k]: o.cfg[k] }; o.total += pr; S.cash += pr; save();
  await Cine.fade(1); $('job').hidden = true; A.clearPC(); W.setMacro(false); document.body.classList.remove('build'); benchG.visible = true; if (benchPC) benchPC.visible = true; Pl.placeAt(3.2, -2.6, -Math.PI / 2); P.who.root.visible = true; P.who.play('idle', 0); phase = 'gather'; hud(); control(true); await Cine.fade(0); sfx.cash(); toast(`${o.c.n} ${byId(o.cfg[k]).name} uchun ${usd(pr)} to‘ladi`);
}
function finish(r) {
  const o = S.order, c = D.cost(D.resolve(o.ids)), mark = o.lesson ? 0 : o.total - c, stars = Math.max(1, 5 - Math.ceil(r.errors / 2) - (r.temp > 82 ? 1 : 0)), tip = stars === 5 && !o.lesson ? Math.max(o.repair ? 5 : 0, Math.round(o.total * 0.02)) * (has('coffee') ? 2 : 1) : 0, xp = o.lesson ? D.xpNeed(1) : D.xpFor(stars, o.total);
  o.done = true; S.cash += tip; S.profit += mark + tip; if (!o.lesson) { S.served++; S.stars.push(stars); S.log.push({ n: o.c.n, t: o.c.title, s: o.total, f: mark + tip, r: stars, rv: D.review(stars) }); if (S.log.length > 30) S.log.shift(); }
  const up = []; S.xp += xp; while (S.xp >= D.xpNeed(S.lv)) { S.xp -= D.xpNeed(S.lv); S.lv++; up.push(S.lv); } if (o.lesson) S.lesson = true; if (o.repair) S.repairs++; const accs = D.ACC.filter((c) => o.ids[c.id]).length; S.accN += accs; const done = o.lesson ? [] : [...task('build', o.repair ? 0 : 1), ...task('fix', o.repair ? 1 : 0), ...task('clean', stars === 5 ? 1 : 0), ...task('profit', mark + tip), ...task('acc', accs)];
  const nm = o.c.n, got = o.lesson ? [] : achieve({ ...r, stars, repair: o.repair, play: o.repair ? null : o.c.need.play, rgb: !o.repair && byId(o.ids.case).rgb, aio: !o.repair && !!byId(o.ids.cooler).rad, total: o.total }); S.order = null; save(); hud(); showBenchPC(null); sfx.win(); W.burst(V(0, 5.6, 0.8), { n: 120, up: 8 });
  const money = o.lesson ? '<p>Birinchi kompyuteringiz tayyor. Bu o‘quv ishi edi, endi haqiqiy mijozlar keladi.</p>' : `<dl><dt>Mijoz to‘ladi</dt><dd>${usd(o.total)}</dd>${c ? `<dt>Detallar narxi</dt><dd>−${usd(c)}</dd>` : ''}<dt>${o.repair ? 'Ish haqi va ustama' : 'Ustama 10%'}</dt><dd>${usd(mark)}</dd>${tip ? `<dt>Choychaqa</dt><dd>${usd(tip)}</dd>` : ''}<dt class="big">Sof foyda</dt><dd class="big">${usd(mark + tip)}</dd></dl>`;
  const share = navigator.share || navigator.clipboard ? [{ t: 'Ulashish', fn: () => shareIt(o, r, stars) }] : [];
  modal(`<h2>${o.repair ? 'Kompyuter tuzaldi!' : stars === 5 ? 'Mukammal ish!' : stars >= 4 ? 'Zo‘r yig‘ildi!' : 'Kompyuter tayyor'}</h2><p class="stars" aria-label="${stars} yulduz">${'★'.repeat(stars)}<s>${'★'.repeat(5 - stars)}</s></p>${money}<p>${r.fps.map(([n, f]) => `${n}: <b>${f} FPS</b>`).join(' · ')}<br>${r.temp} °C · xatolar: ${r.errors} · vaqt: ${Math.floor(r.secs / 60)}:${String(r.secs % 60).padStart(2, '0')} · tajriba +${xp}</p>${done.map((t) => `<p class="ach">✓ Vazifa: <b>${D.taskName(t)}</b> (+${usd(t.p)})</p>`).join('')}${got.map((a) => `<p class="ach">★ Yutuq: <b>${a.n}</b> (+${usd(D.ACH_PRIZE)})</p>`).join('')}${realBox(o.repair ? null : o.ids)}`, [{ t: `${nm}${/k$/.test(nm) ? 'ka' : 'ga'} topshirish`, main: true, fn: async () => { close(); for (const l of up) await levelUp(l); handover(o); } }, ...share], true);
}
async function shareIt(o, r, stars) {
  const text = o.repair ? `“Usta PC” o‘yinida buzilgan kompyuterni tuzatdim: ${'★'.repeat(stars)}` : `“Usta PC” o‘yinida kompyuter yig‘dim: ${r.fps.map(([n, f]) => `${n} ${f} FPS`).join(', ')}. ${'★'.repeat(stars)} Sen ham sinab ko‘r!`;
  try { if (navigator.share) await navigator.share({ title: 'Usta PC', text, url: D.SITE }); else { await navigator.clipboard.writeText(`${text} ${D.SITE}`); toast('Matn va havola nusxalandi'); } } catch (e) { if (e.name !== 'AbortError') toast('Ulashib bo‘lmadi', true); }
}
const levelUp = (l) => new Promise((res) => { sfx.level(); modal(`<div class="lvup"><span>Yangi daraja</span><b>${l}</b><h2>${title()}</h2><p>${D.UNLOCK[l] || 'Mijozlar sizga ko‘proq ishonadi, budjetlar kattalashdi.'}</p></div>`, [{ t: 'Davom etish', main: true, fn: () => { close(); res(); } }], true); });
async function handover(o) {
  await Cine.fade(1); const pc = A.getPC(), k = 1 / W.F; A.powerOff(true); if (!o.lesson) S.clock++; const fresh2 = S.day !== Math.floor(S.clock / 4); if (fresh2) newDay(); W.setTime(S.clock); save(); W.setMacro(false); document.body.classList.remove('build'); benchG.clear(); benchG.visible = true; pc.scale.setScalar(k); pc.position.set(-2.1, 0.99 + 2.15 * k, 1.08);
  const w = P.who; w.hold = false; w.holdK = 0; handG.clear(); w.at(Sh.SELL.x, Sh.SELL.z, 0); w.root.visible = true; w.play('idle', 0); cust.at(Sh.CUST.x, Sh.CUST.z, Math.PI); cust.play('idle', 0); w.lookAt = cust; cust.lookAt = V(-2.1, 1.15, 1.1); setTimeout(() => Cine.fade(0), 120);
  const T = o.lesson ? ['Ofarin, shogird! Qo‘lingiz ishga yotadi.', 'Endi do‘kon sizniki. 10-darajadan keyin yo‘l-yo‘riqsiz yig‘asiz.'] : o.repair ? ['Yana ishlayaptimi? Zo‘r!', 'Rahmat, usta! Rasmlarim ham joyida ekan.'] : ['Voy, juda chiroyli bo‘libdi!', 'Rahmat, usta! Do‘stlarimga ham aytaman.'];
  await Cine.play([{ a: [V(-0.1, 1.5, 2.9), V(-2.1, 1.25, 1.25)], b: [V(-0.45, 1.45, 2.45), V(-2.1, 1.28, 1.25)], d: 3, fov: 36, t: 'Buyurtma topshirildi', on: () => { w.play('talk', 0.3); w.talking = true; } }, { a: [V(-1.2, 1.55, 0.25), V(-2.1, 1.42, 2.05)], b: [V(-1.45, 1.55, 0.4), V(-2.1, 1.45, 2.05)], d: 2.9, fov: 30, t: `${o.c.n}: ${T[0]}`, on: () => { w.talking = false; w.play('idle'); cust.lookAt = w; cust.play('cheer', 0.25); cust.talking = true; sfx.speak(cust.f); } }], { keep: true });
  cust.talking = false; cust.lookAt = null; w.lookAt = null; pc.position.set(0, 1.0 + 2.15 * k, 0.33); cust.g.add(pc); cust.hold = true; cust.holdW = 0.2; cust.holdY = 1.02; cust.holdZ = 0.36; const c = cust; cust = null; const go = c.path(OUT); setTimeout(() => { Sh.setDoor(true); sfx.door(); }, 2100); setTimeout(() => Sh.setDoor(false), 6200); w.play('wave', 0.3, true);
  await Cine.play([{ a: [V(-3.4, 1.7, -0.6), V(-1.2, 1.2, 2.4)], b: [V(-3.2, 1.75, -0.3), V(1.3, 1.1, 3.6)], d: 3.6, fov: 42, t: `${o.c.n}: ${T[1]}`, on: () => sfx.speak(c.f) }]); w.play('idle');
  go.then(() => { A.clearPC(); c.remove(); }); Pl.placeAt(Sh.SELL.x, Sh.SELL.z, 0, Math.PI - 0.35); phase = 'idle'; control(true); if (!o.lesson) toast(`${S.day + 1}-kun · ${W.TIMES[S.clock % 4].n}${fresh2 ? '. Yangi aksiya va vazifalar!' : ''}`); next();
}

// ---------- haqiqiy do'kon ----------
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const realShop = () => !!(D.SHOP.telegram || D.SHOP.phone);
// ids berilsa, yig'ilgan kompyuter detallari Telegram xabariga tayyor yoziladi
function realLinks(ids) {
  const s = D.SHOP, b = ids && D.resolve(ids), msg = b ? `Assalomu alaykum! “Usta PC” o‘yinida shunday kompyuter yig‘dim:\n${D.ALL.filter((c) => b[c.id]).map((c) => `${c.name}: ${b[c.id].name}`).join('\n')}\nShunga o‘xshashini buyurtma qilmoqchiman. Narxi qancha bo‘ladi?` : 'Assalomu alaykum! “Usta PC” o‘yinidan yozyapman. Kompyuter buyurtma qilmoqchiman.';
  return `<div class="reallinks">${s.telegram ? `<a class="tg" target="_blank" rel="noopener" href="https://t.me/${encodeURIComponent(s.telegram.replace(/^@/, ''))}?text=${encodeURIComponent(msg)}">Telegramda yozish</a>` : ''}${s.phone ? `<a href="tel:${esc(s.phone.replace(/[^+\d]/g, ''))}">Qo‘ng‘iroq: ${esc(s.phone)}</a>` : ''}</div>`;
}
const realBox = (ids) => (realShop() ? `<section class="real"><b>Shu kompyuter haqiqatda ham kerakmi?</b><p>${esc(D.SHOP.name || 'Do‘konimiz')} siz uchun yig‘ib beradi. Aniq narxni do‘konda bilasiz.</p>${realLinks(ids)}</section>` : '');
const realBtn = $('real') || document.createElement('button'); // keshdagi eski sahifada tugma bo'lmasligi mumkin
realBtn.hidden = !realShop();
realBtn.onclick = () => { unlock(); if (!$('modal').hidden) return; modal(`<h2>Haqiqiy kompyuter buyurtma qilish</h2><p class="lead">${esc(D.SHOP.name || 'Do‘konimiz')} kompyuterni siz uchun noldan yig‘ib beradi.</p>${D.SHOP.address ? `<p>Manzil: ${esc(D.SHOP.address)}</p>` : ''}${realLinks()}`, [{ t: 'O‘yinga qaytish', fn: close }]); };

// ---------- oynalar ----------
let sticky = false;
function modal(html, btns, keep) { const m = $('modal'), sc = m.querySelector('.body')?.scrollTop || 0; sticky = !!keep; m.className = ''; m.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}<div class="acts"></div></div>`; const a = m.querySelector('.card > .acts'); btns.forEach((b) => { const e = document.createElement('button'); e.textContent = b.t; e.className = b.main ? 'cta' : 'ghost'; e.onclick = () => { unlock(); sfx.tap(); b.fn(); }; a.append(e); }); m.hidden = false; const bd = m.querySelector('.body'); if (bd) bd.scrollTop = sc; }
function close() { $('modal').hidden = true; $('modal').innerHTML = ''; }
$('modal').addEventListener('click', (e) => { const b = e.target.closest('[data-take]'); if (b && !b.disabled) { unlock(); take(b.dataset.take); } else if (e.target === $('modal') && !sticky) rack ? closeRack() : close(); });
addEventListener('keydown', (e) => { if (e.code === 'Escape') { if (shopOpen) closePC(); else if (rack) closeRack(); else if (!sticky && !$('modal').hidden) close(); } else if (e.code === 'KeyE' && !e.repeat && rack && !free()) { e.preventDefault(); $('modal').querySelector('.hot:not(:disabled)')?.click(); } }, true);
const HOW = W.coarse ? '<ul class="how"><li><b>Chap pastdagi joystik</b>: yurish. Oxirigacha sursangiz, yuguradi</li><li><b>Ekranni surish</b>: atrofga qarash. Polga bosilsa, personaj o‘sha yerga boradi</li><li><b>O‘ngdagi tugma</b>: gaplashish, detal olish</li><li>Yig‘ishda: detalni <b>sudrang</b>, vint ustida <b>bosib turing</b></li><li>Telefonni yotiq tutsangiz, ekran kengroq bo‘ladi</li></ul>' : '<ul class="how"><li><b>W A S D</b> yoki strelkalar: yurish, <b>Shift</b>: yugurish</li><li><b>Sichqonni bosib surish</b>: atrofga qarash. Polga bosilsa, personaj o‘sha yerga boradi</li><li><b>E</b>: gaplashish, detal olish, kompyuterni ochish</li><li>Yig‘ishda: detalni <b>sudrang</b>, vint ustida <b>bosib turing</b></li></ul>';
$('help').onclick = () => { unlock(); hush(); if (!$('modal').hidden) return; modal(`<h2>Boshqaruv</h2>${HOW}<p>Har bir kompyuter tajriba beradi. ${D.FREE_LV}-darajadan boshlab yo‘l-yo‘riqsiz, o‘zingiz yig‘asiz.</p>`, [{ t: 'Tushunarli', main: true, fn: close }, { t: 'Boshidan boshlash', fn: () => modal('<h2>Boshidan boshlaysizmi?</h2><p>Pul, daraja va yulduzlar o‘chib ketadi.</p>', [{ t: 'Ha, boshidan', main: true, fn: () => { S = fresh(); save(); location.reload(); } }, { t: 'Yo‘q', fn: close }]) }]); };
// ---------- sozlamalar ----------
let installer = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installer = e; });
function applySet() { setMuted(S.muted); setMusic(S.set.music); setVib(S.set.vib); }
function settings() {
  const row = (n, k, on) => `<div><span>${n}</span><button data-tg="${k}" role="switch" aria-checked="${on}" class="sw${on ? ' on' : ''}"><i></i><span class="vh">${n}</span></button></div>`, Q = [['auto', 'Avto'], ['low', 'Past'], ['mid', 'O‘rta'], ['high', 'Yuqori']], ios = /iPhone|iPad/.test(navigator.userAgent), app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  modal(`<h2>Sozlamalar</h2><div class="sets">${row('Ovoz', 'snd', !S.muted)}${row('Fon musiqasi', 'music', S.set.music)}${navigator.vibrate && W.coarse ? row('Titrash', 'vib', S.set.vib) : ''}<div class="col"><span>Grafika</span><p class="seg">${Q.map(([k, n]) => `<button data-q="${k}" class="${S.set.q === k ? 'on' : ''}" aria-pressed="${S.set.q === k}">${n}</button>`).join('')}</p></div></div>${document.fullscreenEnabled ? `<button class="wide2" data-fs="1">${document.fullscreenElement ? 'To‘liq ekrandan chiqish' : 'To‘liq ekran'}</button>` : ''}${installer ? '<button class="wide2" data-inst="1">Telefonga o‘rnatish</button>' : ios && !app ? '<p>iPhone’ga o‘rnatish: Safari’da “Ulashish” tugmasi, keyin “Bosh ekranga qo‘shish”.</p>' : ''}`, [{ t: 'Tayyor', main: true, fn: close }]);
}
$('modal').addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.tg) { if (d.tg === 'snd') S.muted = !S.muted; else S.set[d.tg] = !S.set[d.tg]; } else if (d.q) { S.set.q = d.q; W.setQuality(d.q); } else if (d.fs) { try { await (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()); } catch { toast('To‘liq ekran ochilmadi', true); } } else if (d.inst) { installer.prompt(); await installer.userChoice; installer = null; } else return;
  unlock(); applySet(); sfx.tap(); save(); settings();
});
$('setb').onclick = () => { unlock(); hush(); if ($('modal').hidden) settings(); };
// Internetsiz rejim o'yin ochilgandan keyin yuklanadi, birinchi ochilishni sekinlashtirmaydi
const offline = () => { if ('serviceWorker' in navigator && /\.github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {}); };

// ---------- boshlanish ----------
const intro = () => Cine.play([
  { a: [V(5.8, 1.3, 13.5), V(0.5, 2.4, 4.5)], b: [V(1.6, 1.65, 10.4), V(-0.8, 2.3, 4.5)], d: 5, fov: 40, t: 'Toshkent. Yangi ochilgan kompyuter do‘koni.' },
  { a: [V(-5.3, 0.9, -2.3), V(-3.6, 1.1, -4.2)], b: [V(-1, 1.7, -2.1), V(-2.6, 1.15, -4.2)], d: 4.2, fov: 36, t: 'Omborda har bir detal bor.' },
  { a: [V(1.9, 1.25, -2.6), V(3.3, 1.05, -3.8)], b: [V(3.9, 1.5, -2.45), V(3.1, 1.1, -3.9)], d: 4, fov: 36, t: 'Shu stolda orzular yig‘iladi.' },
  { a: [V(-1.1, 1.45, 1.75), V(-2.1, 1.5, 0.35)], b: [V(-1.5, 1.6, 1.95), V(-2.15, 1.55, 0.35)], d: 3.8, fov: 30, t: 'Va endi bu do‘kon sizniki.', on: () => P.who.at(Sh.SELL.x, Sh.SELL.z, 0.35) }]);
async function begin() {
  close(); if (!S.lesson) {
    if (!S.order?.lesson) { S.order = structuredClone(D.LESSON); } for (const id of Object.values(S.order.ids)) if (!taken(id)) S.stock[id] = Math.max(1, S.stock[id] || 0); save(); Sh.updateShelf(S.stock); hud();
    if (!S.order.got.length && !S.order.bench.length) { P.who.lookAt = null; await intro(); cust = await Person.make('mentor'); cust.at(Sh.CUST.x, Sh.CUST.z, Math.PI); cust.lookAt = P.who; Pl.placeAt(1.2, 1.9, -1.9, 1.15); phase = 'talk'; control(true); toast(W.coarse ? 'Chap pastdagi joystik bilan sariq halqaga boring' : 'Yurish: W A S D. Sariq halqaga boring'); return; }
  }
  Pl.placeAt(0.4, -0.6, 0.6); control(true); next();
}
async function boot(data) {
  let s = data?.stock ? data : null; if (!s) try { s = JSON.parse(localStorage.getItem(KEY)); if (!s) { const o = JSON.parse(localStorage.getItem(OLD)); if (o?.stock) s = { cash: o.cash, profit: o.profit, served: o.served, stars: o.stars, stock: o.stock, muted: o.muted }; } } catch { /* yo'q */ }
  if (s?.stock) { S = { ...fresh(), ...s, set: { ...fresh().set, ...s.set } }; if ((s.v || 0) < 4) { S.v = 4; if (S.order && !S.order.paid && !S.order.lesson) S.order = null; for (const [id, n] of Object.entries(D.START_STOCK)) if (!(id in s.stock)) S.stock[id] = n; } } // eski saqlangan o'yin yangi katalogga o'tkaziladi for (const id of [...S.pending, ...S.arrived]) S.stock[id] = (S.stock[id] || 0) + 1; S.pending = []; S.arrived = []; if (S.order && !S.order.got) S.order = null;
  if (S.day !== Math.floor(S.clock / 4) || !S.tasks.length) newDay(); applySet(); applyShop(); W.setQuality(S.set.q); W.setTime(S.clock); await loadBase((k) => { $('ldb').style.transform = `scaleX(${k})`; }); P.who = await Person.make('owner'); applyShop(); P.who.at(Sh.SELL.x, Sh.SELL.z, 0); Sh.updateShelf(S.stock); hud(); W.setCam(V(5.2, 1.4, 11.5), V(-0.4, 2.2, 4.5), 42); W.start(); await new Promise((r) => setTimeout(r, 400)); $('load').remove(); setTimeout(offline, 4000);
  modal(`<h1>USTA PC</h1><p class="lead">Do‘koningizda yuring, ombordan detal oling va mijozlarga CS2, GTA 5 kabi o‘yinlar uchun kompyuterni o‘z qo‘lingiz bilan yig‘ing.</p>${HOW}`, [{ t: S.lesson ? 'Davom etish' : 'O‘yinni boshlash', main: true, fn: begin }], true);
}
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data);
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__g = { applyShop, achieve, S: () => S, A, W, D, Sh, Pl, Cine, ph: () => phase, cust: () => cust, save, quest, hud, drawHands, finish };
