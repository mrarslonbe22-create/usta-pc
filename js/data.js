// O'yin qoidalari: moslik, mijozlar, darajalar, bozor. Mahsulot va narxlar catalog.js da.
import { CATS, ACC, ALL, PARTS } from './catalog.js';
export * from './catalog.js';

export const MARKUP = 0.10; // har bir mijozdan 10% ustama

export const part = (cat, id) => PARTS[cat].find((p) => p.id === id);

// ---------- o'yinlar ----------
// Taxminiy FPS. g: videokarta kuchi GX nuqtalarida, c: protsessor kuchi CX nuqtalarida beradigan chegara; orasi hisoblab topiladi.
const GX = [18, 38, 56, 62, 80, 94, 100], CX = [34, 48, 58, 76, 86, 100];
export const GAMES = {
  cs2: { n: 'CS2', g: [105, 215, 300, 360, 430, 520, 590], c: [150, 220, 310, 390, 520, 640] },
  dota: { n: 'Dota 2', g: [92, 170, 225, 250, 290, 310, 330], c: [105, 150, 190, 230, 300, 340] },
  valo: { n: 'Valorant', g: [165, 320, 400, 460, 540, 640, 720], c: [190, 280, 380, 450, 600, 720] },
  mine: { n: 'Minecraft', g: [140, 260, 330, 370, 440, 520, 580], c: [120, 190, 250, 320, 420, 500] },
  fort: { n: 'Fortnite', g: [72, 140, 195, 220, 290, 350, 400], c: [100, 150, 200, 250, 330, 400] },
  fc: { n: 'EA FC 26', g: [70, 130, 175, 200, 240, 270, 300], c: [95, 135, 170, 200, 240, 280] },
  gta: { n: 'GTA 5', g: [68, 128, 162, 175, 186, 187, 187], c: [88, 122, 150, 170, 187, 187] },
  pubg: { n: 'PUBG', g: [58, 118, 168, 192, 240, 290, 330], c: [95, 135, 175, 200, 250, 300] },
  rdr: { n: 'Red Dead 2', g: [36, 72, 104, 118, 152, 190, 215], c: [75, 105, 130, 145, 165, 215] },
  cyber: { n: 'Cyberpunk 2077', g: [30, 64, 98, 112, 160, 215, 260], c: [62, 92, 118, 135, 170, 260] },
  wukong: { n: 'Black Myth: Wukong', g: [18, 42, 62, 72, 100, 135, 165], c: [50, 72, 92, 110, 135, 165] },
};
const lerpAt = (X, Y, v) => { if (v <= X[0]) return (Y[0] * v) / X[0]; for (let i = 1; i < X.length; i++) if (v <= X[i]) return Y[i - 1] + ((Y[i] - Y[i - 1]) * (v - X[i - 1])) / (X[i] - X[i - 1]); return Y.at(-1); };
export const gpuFps = (id, p) => Math.round(lerpAt(GX, GAMES[id].g, p.pw));
export const fpsOf = (id, b) => (b.cpu && b.gpu ? Math.round(Math.min(lerpAt(GX, GAMES[id].g, b.gpu.pw), lerpAt(CX, GAMES[id].c, b.cpu.pw))) : 0);

// ---------- mijozlar ---------- lv: qaysi darajadan keladi
const KINDS = [
  { lv: 1, t: 'O‘qish uchun', q: 'Assalomu alaykum! Darslar va internet uchun arzon, lekin ishonchli kompyuter kerak edi.', need: { cpu: 20, ram: 16, ssd: 500 } },
  { lv: 1, t: 'Eng arzoni', q: 'Pulim oz. Faqat Word va Telegram ochilsa bo‘ldi, eng arzonini yig‘ib bering.', need: { ram: 8, ssd: 128 } },
  { lv: 1, t: 'Do‘kon kassasi', q: 'Oziq-ovqat do‘konim bor. Kassa dasturi uchun kichkina kompyuter kerak.', need: { cpu: 8, ram: 8, ssd: 256 }, acc: { mon: 1, kb: 1 } },
  { lv: 2, t: 'CS2 uchun', q: 'Do‘stlarim bilan CS2 o‘ynayman. 144 Hz monitorim bor, FPS hech tushmasin!', need: { play: { cs2: 200 }, ram: 16, ssd: 500 } },
  { lv: 2, t: 'Dota 2 va CS2', q: 'Kechqurunlari Dota 2 va CS2 o‘ynayman. Qotmaydigan qilib terib bering.', need: { play: { dota: 140, cs2: 200 }, ram: 16, ssd: 500 } },
  { lv: 2, t: 'Minecraft uchun', q: 'O‘g‘lim Minecraft o‘ynaydi. Tug‘ilgan kuniga sovg‘a qilmoqchiman!', need: { play: { mine: 120 }, ram: 16, ssd: 500 }, acc: { kb: 2, mouse: 2 } },
  { lv: 2, t: 'Ofis uchun', q: 'Buxgalteriya dasturlari uchun kerak. Tez yoqilsin, disk 1 TB bo‘lsin.', need: { cpu: 40, ram: 16, ssd: 1000 } },
  { lv: 3, t: 'GTA 5 uchun', q: 'GTA 5 ni yuqori sozlamalarda o‘ynamoqchiman. Modlar ham o‘rnataman, joy ko‘p kerak.', need: { play: { gta: 110 }, ram: 16, ssd: 1000 } },
  { lv: 3, t: 'Futbol muxlisi', q: 'Ukalarim bilan EA FC o‘ynaymiz. Katta ekranda silliq yursin.', need: { play: { fc: 110 }, ram: 16, ssd: 1000 }, acc: { mon: 3 } },
  { lv: 4, t: 'PUBG va Valorant', q: 'PUBG va Valorantda turnirga tayyorlanyapman. Har bir kadr muhim!', need: { play: { pubg: 110, valo: 270 }, ram: 16, ssd: 1000 } },
  { lv: 4, t: 'Fortnite uchun', q: 'Fortnite’da 144 FPS dan pastga tushmasin, iltimos!', need: { play: { fort: 144 }, ram: 16, ssd: 1000 } },
  { lv: 5, t: 'Red Dead 2 uchun', q: 'Red Dead 2 ni 100 FPS da ko‘rmoqchiman. Tabiati juda chiroyli deyishadi.', need: { play: { rdr: 100 }, ram: 32, ssd: 1000 } },
  { lv: 5, t: 'Dizayn uchun', q: 'Photoshop va 3D dasturlarda ishlayman, xotira ko‘p bo‘lsin.', need: { cpu: 55, gpu: 30, ram: 32, ssd: 1000 }, acc: { mon: 4 } },
  { lv: 6, t: 'Strim uchun', q: 'CS2 dan strim qilaman. Orqamda RGB chiroqlar chiroyli yonib tursin!', need: { cpu: 55, play: { cs2: 280 }, ram: 32, ssd: 1000, rgb: true }, acc: { head: 3 } },
  { lv: 7, t: 'Video montaj', q: '4K video montaj qilaman. Protsessor kuchli, disk katta bo‘lsin.', need: { cpu: 75, gpu: 45, ram: 32, ssd: 2000 } },
  { lv: 7, t: 'Jim va chiroyli', q: 'Yotoqxonamga qo‘yaman. Suv bilan sovutiladigan, jim ishlaydigani kerak.', need: { cpu: 58, gpu: 38, ram: 32, ssd: 1000, aio: true } },
  { lv: 8, t: 'Cyberpunk va GTA 5', q: 'Cyberpunk 2077 va GTA 5, ikkisi ham maksimal sozlamada yursin.', need: { play: { cyber: 110, gta: 150 }, ram: 32, ssd: 2000 } },
  { lv: 9, t: 'Orzudagi kompyuter', q: 'Yillab pul yig‘dim. Eng zo‘rini o‘z ko‘zim bilan ko‘rmoqchiman!', need: { cpu: 86, play: { cyber: 150, cs2: 400 }, ram: 64, ssd: 2000, rgb: true } },
  { lv: 10, t: 'Wukong 4K', q: 'Black Myth: Wukong 100 FPS da yursin. Suvli sovutish ham bo‘lsin.', need: { play: { wukong: 100 }, ram: 32, ssd: 2000, aio: true }, acc: { mon: 5 } },
  { lv: 11, t: 'Kibersportchi', q: 'Professional jamoaga qabul qilindim. CS2 da 500 FPS kerak, arzoniga rozi emasman.', need: { play: { cs2: 500 }, ram: 32, ssd: 1000 }, acc: { mon: 5, mouse: 5, kb: 5 } },
  { lv: 12, t: 'Chegarasiz byudjet', q: 'Menga eng zo‘ri kerak. Narxi muhim emas, do‘stlarim hayron qolsin!', need: { cpu: 95, gpu: 100, ram: 96, ssd: 4000, rgb: true, aio: true } },
  { lv: 13, t: '3D studiya', q: 'Multfilm studiyamiz bor. Render uchun Threadripper va 128 GB ECC xotira kerak.', need: { cpu: 100, gpu: 94, ram: 128, ssd: 8000 } },
];
export const UNLOCK = { 2: 'CS2, Dota 2 va Minecraft o‘yinchilari keladi', 3: 'GTA 5 va ta’mirlash buyurtmalari ochildi', 4: 'PUBG, Valorant va Fortnite buyurtmalari ochildi', 5: 'Red Dead 2 va dizaynerlar keladi', 6: 'RGB strim va o‘yin klublari shartnomasi ochildi', 7: 'Video montaj va suvli sovutish buyurtmalari ochildi', 8: 'Cyberpunk 2077 buyurtmalari ochildi', 9: 'Orzudagi kompyuter buyurtmasi ochildi', 10: 'Usta rejimi: endi yo‘l-yo‘riqsiz, o‘zingiz terasiz!', 11: 'Kibersportchilar keladi', 12: 'Chegarasiz byudjetli mijozlar keladi', 13: 'Threadripper ish stansiyalari ochildi' };
const PEOPLE = [{ n: 'Jasur', m: 'm1' }, { n: 'Dilnoza', m: 'f1' }, { n: 'Sardor', m: 'm2' }, { n: 'Madina', m: 'f2' }, { n: 'Bekzod', m: 'm3' }, { n: 'Shahzoda', m: 'f3' }, { n: 'Otabek', m: 'm1' }, { n: 'Malika', m: 'f1' }, { n: 'Aziz', m: 'm2' }, { n: 'Nilufar', m: 'f2' }];

// ---------- daraja ----------
export const FREE_LV = 10; // shu darajadan o'yinchi yo'l-yo'riqsiz yig'adi
export const xpNeed = (lv) => 100 + (lv - 1) * 12;
export const xpFor = (stars, total) => 60 + stars * 15 + Math.min(40, Math.round(total / 60));

export const needWatt = (b) => (b.cpu && b.gpu ? Math.ceil(((b.cpu.watt + b.gpu.watt + 80) * 1.2) / 10) * 10 : 0);

export function resolve(ids) {
  const b = {};
  for (const c of ALL) if (ids[c.id]) b[c.id] = part(c.id, ids[c.id]);
  return b;
}
export const cost = (b) => Object.values(b).reduce((s, p) => s + p.price, 0);
export const withMarkup = (c) => Math.round(c * (1 + MARKUP));

// Detallar bir-biriga mosmi?
export function conflicts(b) {
  const e = [];
  if (b.cpu && b.mobo && b.cpu.socket !== b.mobo.socket) e.push(`Protsessor (${b.cpu.socket}) bu plataga (${b.mobo.socket}) tushmaydi`);
  if (b.ram && b.mobo && b.ram.type !== b.mobo.ram) e.push(`Plata ${b.mobo.ram} xotira talab qiladi`);
  if (b.cpu && b.cooler && b.cooler.cool < b.cpu.watt) e.push(`Kuler kuchsiz: protsessor ${b.cpu.watt} W issiqlik beradi`);
  if (b.cooler?.rad && b.case && b.case.rad < b.cooler.rad) e.push(b.case.rad ? `Bu korpusga ${b.case.rad} mm radiator sig‘adi, ${b.cooler.rad} mm emas` : 'Bu korpusga suvli sovutish sig‘maydi');
  if (b.gpu && b.case && b.gpu.len > b.case.len) e.push(`${b.gpu.name} bu korpusga sig‘maydi, kattaroq korpus kerak`);
  if (b.psu && b.cpu && b.gpu && b.psu.watt < needWatt(b)) e.push(`Quvvat bloki yetmaydi: kamida ${needWatt(b)} W kerak`);
  return e;
}

const okFps = (need, b) => !need.play || Object.entries(need.play).every(([g, f]) => fpsOf(g, b) >= f);
const ACC_T = { mon: ['', 'Monitor', 'Full HD monitor', '180 Hz monitor', '2K monitor', '4K yoki OLED monitor'], kb: ['', 'Klaviatura', 'Yoritgichli klaviatura', 'Mexanik klaviatura', 'Simsiz mexanik', 'Pro klaviatura'], mouse: ['', 'Sichqoncha', 'O‘yin sichqonchasi', 'Aniq sichqoncha', 'Simsiz sichqoncha', 'Pro sichqoncha'], head: ['', 'Quloqchin', 'Mikrofonli quloqchin', 'O‘yin quloqchini', 'Simsiz quloqchin', 'Studiya quloqchini'] };
const tb = (g) => (g >= 1000 ? g / 1000 + ' TB' : g + ' GB');
// Mijozga kerakli bo'limlar: 9 ta detal va so'ralgan aksessuarlar
export const wanted = (need) => [...CATS, ...ACC.filter((c) => need.acc?.[c.id])];
export function wishes(need, b) {
  const r = [];
  for (const [g, f] of Object.entries(need.play || {})) { const x = fpsOf(g, b); r.push({ t: `${GAMES[g].n}: ${f}+ FPS`, x: x ? `hozir ${x}` : '', ok: x >= f }); }
  if (need.cpu) r.push({ t: `Protsessor kuchi ${need.cpu}+`, x: b.cpu ? `hozir ${b.cpu.pw}` : '', ok: !!b.cpu && b.cpu.pw >= need.cpu });
  if (need.gpu) r.push({ t: `Videokarta kuchi ${need.gpu}+`, x: b.gpu ? `hozir ${b.gpu.pw}` : '', ok: !!b.gpu && b.gpu.pw >= need.gpu });
  r.push({ t: `Xotira ${need.ram} GB`, ok: !!b.ram && b.ram.gb >= need.ram }, { t: `Disk ${tb(need.ssd)}`, ok: !!b.ssd && b.ssd.gb >= need.ssd });
  if (need.aio) r.push({ t: 'Suvli sovutish', ok: !!b.cooler?.rad });
  if (need.rgb) r.push({ t: 'RGB korpus', ok: !!b.case && b.case.rgb });
  for (const [k, q] of Object.entries(need.acc || {})) r.push({ t: ACC_T[k][q], ok: !!b[k] && b[k].q >= q });
  return r;
}

// Talabga mos eng arzon yig'ma: budjet har doim bajarib bo'ladigan bo'lishi uchun.
// fx berilsa ({ cpu: 'i5', ... }), shu tanlovlar o'zgartirilmaydi
export function cheapest(need, fx = {}) {
  const L = (cat) => (fx[cat] ? PARTS[cat].filter((p) => p.id === fx[cat]) : PARTS[cat]), min = (cat, f) => L(cat).filter(f).sort((a, b) => a.price - b.price)[0]; let best = null;
  for (const cpu of L('cpu').filter((p) => p.pw >= (need.cpu || 0)))
    for (const mobo of L('mobo').filter((m) => m.socket === cpu.socket))
      for (const gpu of L('gpu').filter((g) => g.pw >= (need.gpu || 0))) {
        const b = { cpu, mobo, gpu }; if (!okFps(need, b)) continue;
        b.cooler = min('cooler', (c) => c.cool >= cpu.watt && (!need.aio || c.rad)); b.paste = min('paste', () => true); b.ram = min('ram', (r) => r.type === mobo.ram && r.gb >= need.ram);
        b.ssd = min('ssd', (s) => s.gb >= need.ssd); b.psu = min('psu', (p) => p.watt >= needWatt(b)); b.case = min('case', (k) => (!need.rgb || k.rgb) && k.rad >= (b.cooler?.rad || 0) && k.len >= gpu.len);
        if (CATS.some((c) => !b[c.id])) continue; if (!best || cost(b) < cost(best)) best = b;
      }
  if (best) for (const [k, q] of Object.entries(need.acc || {})) best[k] = min(k, (p) => p.q >= q);
  return best;
}
// Shu detal tanlanganlarga mosmi (yangi ziddiyat qo'shmaydimi)
export const fits = (cat, p, b) => { const o = { ...b }; delete o[cat]; return conflicts({ ...o, [cat]: p }).length <= conflicts(o).length; };
export const testGames = (need) => (need.play ? Object.keys(need.play) : ['cs2', 'gta']);

export function makeCustomer(met, lv, lastT) {
  let pool = KINDS.filter((k) => k.lv <= lv && k.t !== lastT); const fresh = pool.filter((k) => k.lv >= lv - 2); if (fresh.length && Math.random() < 0.7) pool = fresh;
  const kind = pool[Math.floor(Math.random() * pool.length)], slack = lv < 3 ? 1.2 : 1.06 + Math.random() * 0.14, need = { ...kind.need }, acc = { ...kind.acc };
  // Ba'zan mijoz qo'shimcha narsa ham so'raydi
  if (lv > 1 && !kind.acc && Math.random() < 0.4) { const a = ACC[Math.floor(Math.random() * ACC.length)].id; acc[a] = Math.min(5, 1 + Math.floor(Math.random() * (0.5 + kind.lv / 2))); }
  if (Object.keys(acc).length) need.acc = acc;
  return { ...PEOPLE[met % PEOPLE.length], title: kind.t, quote: kind.q, need, budget: Math.ceil((withMarkup(cost(cheapest(need))) * slack) / 10) * 10 };
}
export const LESSON = { c: { n: 'Usta Anvar', m: 'mentor', title: 'O‘quv kompyuteri', quote: '', need: { cpu: 2, gpu: 2, ram: 16, ssd: 1000 }, budget: 0 }, ids: { cpu: 'i5', mobo: 'b760', cooler: 'c2', paste: 'p1', ram: 'd5-16', ssd: 's10', gpu: 'g2', psu: 'w450', case: 'k1' }, lesson: true, paid: true, total: 0, got: [], bench: [] };

// ---------- ta'mirlash ----------
// part: almashtiriladigan detal (bo'lmasa, shu joyning o'zida tuzatiladi)
export const FAULTS = {
  psu: { q: 'Kompyuterim umuman yoqilmay qoldi. Tugmasini bossam, hech narsa bo‘lmaydi.', part: 'psu', n: 'Quvvat bloki kuygan' },
  gpu: { q: 'Ekranda rangli chiziqlar chiqadi, o‘yin esa birdan o‘chib qoladi.', part: 'gpu', n: 'Videokarta xotirasi buzilgan' },
  ssd: { q: 'Yoqilyapti, lekin Windows ochilmaydi. “Disk topilmadi” deb yozadi.', part: 'ssd', n: 'SSD disk ishdan chiqqan' },
  cooler: { q: 'O‘yin boshlanishi bilan 95 darajaga chiqib, o‘chib qolyapti.', part: 'paste', n: 'Termopasta qurib qolgan' },
  ram: { q: 'Yoqsam, uch marta “bip” qiladi, ekran esa qora turadi.', part: null, n: 'Xotira slotdan chiqib qolgan' },
  dust: { q: 'Juda qattiq shovqin qiladi, ikki yildan beri ochib ko‘rmaganman.', part: null, n: 'Ichi changga to‘lib qolgan' },
};
// Tekshiruv natijalari: [soz, nosoz]
export const TESTS = {
  psu: { n: 'Quvvat bloki', r: ['12V chizig‘i: 12.1 V (norma 11.4–12.6)', '12V chizig‘i: 2.7 V (norma 11.4–12.6)'] },
  gpu: { n: 'Videokarta', r: ['Xotira sinovi: 0 ta xato', 'Xotira sinovi: 1 284 ta xato'] },
  ssd: { n: 'SSD disk', r: ['Disk sog‘lig‘i: 97%', 'Disk sog‘lig‘i: 0%, o‘qib bo‘lmadi'] },
  cooler: { n: 'Kuler va pasta', r: ['Pasta yumshoq, harorat 54 °C', 'Pasta qotib qolgan, harorat 97 °C'] },
  ram: { n: 'Xotira', r: ['Plankalar slotda mahkam turibdi', 'Bitta planka slotdan ko‘tarilib qolgan'] },
  dust: { n: 'Shamollatish', r: ['Panjaralar toza, havo erkin o‘tyapti', 'Panjaralar chang bilan yopilgan, havo o‘tmayapti'] },
};
export function makeRepair(met, lv, last) {
  const fs = Object.keys(FAULTS).filter((f) => f !== last), fault = fs[Math.floor(Math.random() * fs.length)], kinds = KINDS.filter((k) => k.lv <= Math.max(3, lv)), kind = kinds[Math.floor(Math.random() * kinds.length)], b = cheapest(kind.need), cfg = {};
  for (const c of CATS) cfg[c.id] = b[c.id].id;
  return { repair: true, fault, cfg, ids: {}, fee: 35 + Math.min(6, Math.max(0, lv - 3)) * 5, c: { ...PEOPLE[met % PEOPLE.length], title: 'Ta’mirlash', quote: FAULTS[fault].q, need: kind.need, budget: 0 }, paid: false, diag: false, err: 0, total: 0, got: [], bench: [] };
}

// ---------- do'konni yaxshilash ----------
export const UPG = [
  { id: 'cart', n: 'Aravacha', d: 'Ombordan bir yo‘la 9 ta quti olib kelasiz', p: 350 },
  { id: 'driver', n: 'Elektr otvyortka', d: 'Vintlar 2.5 barobar tez buraladi', p: 280 },
  { id: 'express', n: 'Tezkor yetkazish', d: 'Furgon 2 barobar tez keladi', p: 200 },
  { id: 'coffee', n: 'Qahva burchagi', d: 'Mijoz kayfiyati ko‘tariladi, choychaqa 2 barobar', p: 320 },
  { id: 'helper', n: 'Yordamchi usta', d: 'Usta Anvar ishga qaytadi va klub shartnomalarini o‘zi yig‘adi', p: 700, lv: 6 },
  { id: 'rgb', n: 'RGB yoritish', d: 'Javon va vitrina tepasida rangli chiroq', p: 150 },
];
export const WALLS = [{ id: 'yashil', n: 'Zumrad', c: 0x2f6765, p: 0 }, { id: 'kok', n: 'Ko‘k', c: 0x2c4f7c, p: 60 }, { id: 'gisht', n: 'G‘isht', c: 0x7c3f36, p: 60 }, { id: 'binafsha', n: 'Binafsha', c: 0x57457f, p: 60 }, { id: 'grafit', n: 'Grafit', c: 0x3b4146, p: 60 }];

// ---------- yutuqlar ---------- e: tugagan ish natijasi (bo'lmasligi ham mumkin)
export const ACH_PRIZE = 20;
export const ACH = [
  { id: 'first', n: 'Birinchi mijoz', d: 'Bitta buyurtmani topshiring', t: (S) => S.served >= 1 },
  { id: 'clean', n: 'Toza ish', d: 'Bitta ishni xatosiz tugating', t: (S, e) => e?.stars === 5 },
  { id: 'streak', n: 'Uchtadan uch', d: 'Ketma-ket 3 ta 5 yulduz oling', t: (S) => S.stars.length > 2 && S.stars.slice(-3).every((x) => x === 5) },
  { id: 'fast', n: 'Chaqqon qo‘llar', d: 'Kompyuterni 2.5 daqiqadan tez yig‘ing', t: (S, e) => !!e && !e.repair && e.secs < 150 },
  { id: 'cool', n: 'Muzdek', d: 'Sinovda 52 °C dan oshmasin', t: (S, e) => !!e && e.temp <= 52 },
  { id: 'cs2', n: 'CS2 ustasi', d: 'CS2 uchun kompyuter yig‘ing', t: (S, e) => !!e?.play?.cs2 },
  { id: 'gta', n: 'GTA 5 ustasi', d: 'GTA 5 uchun kompyuter yig‘ing', t: (S, e) => !!e?.play?.gta },
  { id: 'rgb', n: 'Yorqin ish', d: 'RGB korpusli kompyuter yig‘ing', t: (S, e) => !!e?.rgb },
  { id: 'fix1', n: 'Tashxischi', d: 'Bitta kompyuterni tuzating', t: (S) => S.repairs >= 1 },
  { id: 'fix5', n: 'Kompyuter shifokori', d: '5 ta kompyuterni tuzating', t: (S) => S.repairs >= 5 },
  { id: 'ten', n: 'Ishonchli do‘kon', d: '10 ta buyurtmani topshiring', t: (S) => S.served >= 10 },
  { id: 'rich', n: 'Yaxshi savdo', d: '$1 000 sof foyda qiling', t: (S) => S.profit >= 1000 },
  { id: 'cheap', n: 'Tejamkor usta', d: '$250 dan arzon kompyuter yig‘ing', t: (S, e) => !!e && !e.repair && e.total > 0 && e.total < 250 },
  { id: 'max', n: 'Chegarasiz', d: '$5 000 dan qimmat kompyuter yig‘ing', t: (S, e) => !!e && !e.repair && e.total >= 5000 },
  { id: 'aio', n: 'Suv ustasi', d: 'Suvli sovutishli kompyuter yig‘ing', t: (S, e) => !!e?.aio },
  { id: 'acc', n: 'To‘liq to‘plam', d: '10 ta aksessuar soting', t: (S) => S.accN >= 10 },
  { id: 'club', n: 'Klub hamkori', d: 'Bitta shartnomani yakunlang', t: (S) => S.deals >= 1 },
  { id: 'daily', n: 'Rejali do‘kon', d: 'Bir kunda uchala vazifani bajaring', t: (S) => S.dailyAll >= 1 },
  { id: 'lv10', n: 'Haqiqiy usta', d: '10-darajaga yeting', t: (S) => S.lv >= 10 },
  { id: 'shop', n: 'Zamonaviy do‘kon', d: 'Barcha jihozlarni oling', t: (S) => UPG.every((u) => S.upg.includes(u.id)) },
];
export const SITE = 'https://mrarslonbe22-create.github.io/usta-pc/';

// ---------- bozor: har kuni narxlar o'zgaradi ----------
export function makeMarket() {
  const ids = ALL.flatMap((c) => PARTS[c.id].map((p) => p.id)).sort(() => Math.random() - 0.5), mk = {};
  ids.slice(0, 12).forEach((id) => { mk[id] = 1 - (10 + Math.floor(Math.random() * 4) * 5) / 100; }); ids.slice(12, 20).forEach((id) => { mk[id] = 1.05; }); return mk;
}
// ---------- kunlik vazifalar ----------
const TASKS = [
  { k: 'build', n: (g) => `${g} ta kompyuter yig‘ing`, g: [2, 3], p: 30 }, { k: 'clean', n: (g) => `${g} ta ishni xatosiz tugating`, g: [1, 2], p: 40 }, { k: 'fix', n: () => 'Bitta kompyuterni tuzating', g: [1], p: 35, lv: 3 },
  { k: 'profit', n: (g) => `$${g} sof foyda qiling`, g: [100, 150, 200], p: 40 }, { k: 'deal', n: (g) => `Aksiyadan ${g} ta mahsulot oling`, g: [2, 3], p: 25 }, { k: 'acc', n: (g) => `${g} ta aksessuar soting`, g: [1, 2], p: 25, lv: 2 },
];
export const taskName = (t) => TASKS.find((x) => x.k === t.k).n(t.g);
export function makeTasks(lv) { return TASKS.filter((t) => !t.lv || lv >= t.lv).sort(() => Math.random() - 0.5).slice(0, 3).map((t) => ({ k: t.k, g: t.g[Math.floor(Math.random() * t.g.length)], have: 0, p: t.p, done: false })); }

// ---------- o'yin klublari bilan shartnoma ----------
const CLUBS = ['Cyber Arena', 'Shohsaroy Game', 'Level Up klubi', 'Pixel o‘quv markazi', 'Registon Games', 'IT Bilim maktabi'];
const DEALS = [
  { t: 'CS2 zali', need: { play: { cs2: 200 }, ram: 16, ssd: 500 } }, { t: 'GTA 5 va EA FC zali', need: { play: { gta: 110, fc: 110 }, ram: 16, ssd: 1000 } }, { t: 'O‘quv sinfi', need: { cpu: 20, ram: 16, ssd: 256 } },
  { t: 'PUBG turnir zali', need: { play: { pubg: 150 }, ram: 32, ssd: 1000 } }, { t: 'VIP zal', need: { play: { cyber: 110, cs2: 280 }, ram: 32, ssd: 1000, rgb: true } },
];
export function makeOffers(lv) {
  const mix = (l) => [...l].sort(() => Math.random() - 0.5), ds = mix(DEALS.slice(0, Math.min(DEALS.length, 2 + Math.floor((lv - 5) / 1.5)))), cs = mix(CLUBS);
  return [0, 1].map((i) => { const d = ds[i], b = cheapest(d.need), c = cost(b), n = 3 + Math.floor(Math.random() * 4), ids = {}; for (const k in b) ids[k] = b[k].id; return { n: cs[i], t: d.t, ids, count: n, cost: c * n, pay: withMarkup(c) * n }; });
}
export const DEAL_SEC = 45; // yordamchi bitta kompyuterni shuncha soniyada yig'adi

// ---------- mijoz sharhlari ----------
const REV = { 5: ['Zo‘r! Hammasi toza va tez yig‘ilgan.', 'Kabellari chiroyli terilgan, gap yo‘q.', 'Do‘stimga ham shu do‘konni aytdim.', 'Usta ishini biladi, rahmat!'], 4: ['Yaxshi, kichik kamchiligi bor, lekin rozi bo‘ldim.', 'Ishlayapti, narxi ham halol.', 'Yaxshi xizmat, yana kelaman.'], 3: ['O‘rtacha. Ehtiyotkorroq bo‘lish kerak ekan.', 'Ishlayapti-yu, usta biroz shoshildi.'], 2: ['Ko‘p xato qilishdi, kutib qoldim.'], 1: ['Bir necha marta adashishdi, xafa bo‘ldim.'] };
export const review = (stars) => { const l = REV[stars]; return l[Math.floor(Math.random() * l.length)]; };
