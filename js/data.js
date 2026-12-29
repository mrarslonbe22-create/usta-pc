// Do'kon ma'lumotlari: detallar, mijozlar, moslik qoidalari.
// Narxlarni o'zgartirish uchun shu fayldagi "price" qiymatlarini tahrirlang.

// ---------- HAQIQIY DO'KON ----------
// Telegram yoki telefon yozilsa, o'yinda "Haqiqiy buyurtma" tugmalari chiqadi. Bo'sh bo'lsa, ko'rinmaydi.
export const SHOP = {
  name: '',     // do'kon nomi
  telegram: '', // faqat username, @ belgisisiz
  phone: '',    // xalqaro ko'rinishda, + bilan
  address: '',  // manzil (ixtiyoriy)
};

export const MARKUP = 0.10; // har bir mijozdan 10% ustama

export const CATS = [
  { id: 'cpu', name: 'Protsessor' },
  { id: 'mobo', name: 'Ona plata' },
  { id: 'cooler', name: 'Kuler' },
  { id: 'paste', name: 'Termopasta' },
  { id: 'ram', name: 'Operativ xotira' },
  { id: 'ssd', name: 'SSD disk' },
  { id: 'gpu', name: 'Videokarta' },
  { id: 'psu', name: 'Quvvat bloki' },
  { id: 'case', name: 'Korpus' },
];

export const PARTS = {
  cpu: [
    { id: 'i3', name: 'Core i3-12100F', price: 95, tier: 1, watt: 75, socket: 'LGA1700' },
    { id: 'i5', name: 'Core i5-14400F', price: 170, tier: 2, watt: 120, socket: 'LGA1700' },
    { id: 'r5', name: 'Ryzen 5 7600', price: 200, tier: 3, watt: 90, socket: 'AM5' },
    { id: 'i7', name: 'Core i7-14700K', price: 360, tier: 4, watt: 250, socket: 'LGA1700' },
    { id: 'r7', name: 'Ryzen 7 7800X3D', price: 400, tier: 5, watt: 140, socket: 'AM5' },
  ],
  mobo: [
    { id: 'h610', name: 'H610M', price: 75, socket: 'LGA1700', ram: 'DDR4', color: 0x1c4a3c },
    { id: 'b760', name: 'B760 Pro', price: 135, socket: 'LGA1700', ram: 'DDR5', color: 0x20262e },
    { id: 'b650', name: 'B650 Gaming', price: 150, socket: 'AM5', ram: 'DDR5', color: 0x1b2740 },
    { id: 'x670', name: 'X670E Elite', price: 260, socket: 'AM5', ram: 'DDR5', color: 0x2b2b30 },
  ],
  cooler: [
    { id: 'c1', name: 'Mini kuler', price: 15, cool: 95, size: 0 },
    { id: 'c2', name: 'Minora kuler', price: 40, cool: 180, size: 1 },
    { id: 'c3', name: 'Katta RGB kuler', price: 85, cool: 280, size: 2 },
  ],
  paste: [
    { id: 'p1', name: 'Oddiy pasta', price: 5, temp: 0 },
    { id: 'p2', name: 'Premium pasta', price: 14, temp: 5 },
  ],
  ram: [
    { id: 'd4-16', name: 'DDR4 16 GB', price: 40, gb: 16, type: 'DDR4', color: 0x2f7d5b },
    { id: 'd5-16', name: 'DDR5 16 GB', price: 62, gb: 16, type: 'DDR5', color: 0x3a3f4a },
    { id: 'd5-32', name: 'DDR5 32 GB', price: 108, gb: 32, type: 'DDR5', color: 0xd8d8dc },
    { id: 'd5-64', name: 'DDR5 64 GB', price: 205, gb: 64, type: 'DDR5', color: 0x17181c },
  ],
  ssd: [
    { id: 's5', name: 'NVMe 500 GB', price: 42, gb: 500 },
    { id: 's10', name: 'NVMe 1 TB', price: 72, gb: 1000 },
    { id: 's20', name: 'NVMe 2 TB', price: 130, gb: 2000 },
  ],
  gpu: [
    { id: 'g1', name: 'GTX 1650', price: 145, tier: 1, watt: 75, len: 1.7, fps: 62 },
    { id: 'g2', name: 'RTX 4060', price: 300, tier: 2, watt: 115, len: 2.0, fps: 118 },
    { id: 'g3', name: 'RX 7800 XT', price: 490, tier: 3, watt: 263, len: 2.4, fps: 176 },
    { id: 'g4', name: 'RTX 4070 Super', price: 600, tier: 4, watt: 220, len: 2.4, fps: 205 },
    { id: 'g5', name: 'RTX 4080 Super', price: 1000, tier: 5, watt: 320, len: 2.8, fps: 288 },
  ],
  psu: [
    { id: 'w450', name: '450 W Bronze', price: 40, watt: 450 },
    { id: 'w650', name: '650 W Bronze', price: 68, watt: 650 },
    { id: 'w850', name: '850 W Gold', price: 118, watt: 850 },
  ],
  case: [
    { id: 'k1', name: 'Oddiy korpus', price: 42, color: 0x33383f, rgb: false },
    { id: 'k2', name: 'Oq oynali korpus', price: 78, color: 0xe4e6e8, rgb: false },
    { id: 'k3', name: 'RGB korpus', price: 135, color: 0x16181d, rgb: true },
  ],
};

export const part = (cat, id) => PARTS[cat].find((p) => p.id === id);

export const START_CASH = 600;
export const START_STOCK = {
  i3: 2, i5: 1, r5: 1, i7: 0, r7: 0, h610: 2, b760: 1, b650: 1, x670: 0,
  c1: 2, c2: 1, c3: 0, p1: 3, p2: 1, 'd4-16': 2, 'd5-16': 1, 'd5-32': 1, 'd5-64': 0,
  s5: 1, s10: 1, s20: 0, g1: 0, g2: 1, g3: 0, g4: 0, g5: 0,
  w450: 2, w650: 1, w850: 0, k1: 2, k2: 1, k3: 0,
};

// ---------- o'yinlar ----------
// g: videokarta kuchi 1..5 bo'yicha FPS, c: protsessor kuchi 1..5 beradigan chegara. Taxminiy qiymatlar.
export const GAMES = {
  cs2: { n: 'CS2', g: [105, 215, 300, 360, 430], c: [150, 220, 310, 390, 520], ram: 16, ssd: 500 },
  dota: { n: 'Dota 2', g: [92, 170, 225, 250, 290], c: [105, 150, 190, 230, 300], ram: 16, ssd: 500 },
  valo: { n: 'Valorant', g: [165, 320, 400, 460, 540], c: [190, 280, 380, 450, 600], ram: 16, ssd: 500 },
  gta: { n: 'GTA 5', g: [68, 128, 162, 175, 186], c: [88, 122, 150, 170, 187], ram: 16, ssd: 500 },
  pubg: { n: 'PUBG', g: [58, 118, 168, 192, 240], c: [95, 135, 175, 200, 250], ram: 16, ssd: 500 },
  rdr: { n: 'Red Dead 2', g: [36, 72, 104, 118, 152], c: [75, 105, 130, 145, 165], ram: 16, ssd: 1000 },
  cyber: { n: 'Cyberpunk 2077', g: [30, 64, 98, 112, 160], c: [62, 92, 118, 135, 170], ram: 16, ssd: 1000 },
};
export const fpsOf = (id, b) => { const g = GAMES[id]; return b.cpu && b.gpu ? Math.min(g.g[b.gpu.tier - 1], g.c[b.cpu.tier - 1]) : 0; };

// ---------- mijozlar ---------- lv: qaysi darajadan keladi
const KINDS = [
  { lv: 1, t: 'O‘qish uchun', q: 'Assalomu alaykum! Darslar va internet uchun arzon, lekin ishonchli kompyuter kerak edi.', need: { cpu: 1, gpu: 1, ram: 16, ssd: 500 } },
  { lv: 2, t: 'CS2 uchun', q: 'Do‘stlarim bilan CS2 o‘ynayman. 144 Hz monitorim bor, FPS hech tushmasin!', need: { play: { cs2: 200 }, ram: 16, ssd: 500 } },
  { lv: 2, t: 'Dota 2 va CS2', q: 'Kechqurunlari Dota 2 va CS2 o‘ynayman. Qotmaydigan qilib terib bering.', need: { play: { dota: 140, cs2: 200 }, ram: 16, ssd: 500 } },
  { lv: 2, t: 'Ofis uchun', q: 'Buxgalteriya dasturlari uchun kerak. Tez yoqilsin, disk 1 TB bo‘lsin.', need: { cpu: 2, gpu: 1, ram: 16, ssd: 1000 } },
  { lv: 3, t: 'GTA 5 uchun', q: 'GTA 5 ni yuqori sozlamalarda o‘ynamoqchiman. Modlar ham o‘rnataman, joy ko‘p kerak.', need: { play: { gta: 110 }, ram: 16, ssd: 1000 } },
  { lv: 4, t: 'PUBG va Valorant', q: 'PUBG va Valorantda turnirga tayyorlanyapman. Har bir kadr muhim!', need: { play: { pubg: 110, valo: 270 }, ram: 16, ssd: 1000 } },
  { lv: 5, t: 'Red Dead 2 uchun', q: 'Red Dead 2 ni 100 FPS da ko‘rmoqchiman. Tabiati juda chiroyli deyishadi.', need: { play: { rdr: 100 }, ram: 32, ssd: 1000 } },
  { lv: 5, t: 'Dizayn uchun', q: 'Photoshop va 3D dasturlarda ishlayman, xotira ko‘p bo‘lsin.', need: { cpu: 3, gpu: 2, ram: 32, ssd: 1000 } },
  { lv: 6, t: 'Strim uchun', q: 'CS2 dan strim qilaman. Orqamda RGB chiroqlar chiroyli yonib tursin!', need: { cpu: 3, play: { cs2: 280 }, ram: 32, ssd: 1000, rgb: true } },
  { lv: 7, t: 'Video montaj', q: '4K video montaj qilaman. Protsessor kuchli, disk katta bo‘lsin.', need: { cpu: 4, gpu: 3, ram: 32, ssd: 2000 } },
  { lv: 8, t: 'Cyberpunk va GTA 5', q: 'Cyberpunk 2077 va GTA 5, ikkisi ham maksimal sozlamada yursin.', need: { play: { cyber: 110, gta: 150 }, ram: 32, ssd: 2000 } },
  { lv: 9, t: 'Orzudagi kompyuter', q: 'Yillab pul yig‘dim. Eng zo‘rini o‘z ko‘zim bilan ko‘rmoqchiman!', need: { cpu: 5, play: { cyber: 150, cs2: 400 }, ram: 64, ssd: 2000, rgb: true } },
];
export const UNLOCK = { 2: 'CS2 va Dota 2 o‘yinchilari keladi', 3: 'GTA 5 va ta’mirlash buyurtmalari ochildi', 4: 'PUBG va Valorant buyurtmalari ochildi', 5: 'Red Dead 2 va dizaynerlar keladi', 6: 'RGB strim kompyuterlari ochildi', 7: 'Video montaj buyurtmalari ochildi', 8: 'Cyberpunk 2077 buyurtmalari ochildi', 9: 'Orzudagi kompyuter buyurtmasi ochildi', 10: 'Usta rejimi: endi yo‘l-yo‘riqsiz, o‘zingiz terasiz!' };
const PEOPLE = [{ n: 'Jasur', m: 'm1' }, { n: 'Dilnoza', m: 'f1' }, { n: 'Sardor', m: 'm2' }, { n: 'Madina', m: 'f2' }, { n: 'Bekzod', m: 'm3' }, { n: 'Shahzoda', m: 'f3' }, { n: 'Otabek', m: 'm1' }, { n: 'Malika', m: 'f1' }, { n: 'Aziz', m: 'm2' }, { n: 'Nilufar', m: 'f2' }];

// ---------- daraja ----------
export const FREE_LV = 10; // shu darajadan o'yinchi yo'l-yo'riqsiz yig'adi
export const xpNeed = (lv) => 100 + (lv - 1) * 12;
export const xpFor = (stars, total) => 60 + stars * 15 + Math.min(40, Math.round(total / 60));

export const needWatt = (b) => (b.cpu && b.gpu ? Math.ceil(((b.cpu.watt + b.gpu.watt + 80) * 1.2) / 10) * 10 : 0);

export function resolve(ids) {
  const b = {};
  for (const c of CATS) if (ids[c.id]) b[c.id] = part(c.id, ids[c.id]);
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
  if (b.psu && b.cpu && b.gpu && b.psu.watt < needWatt(b)) e.push(`Quvvat bloki yetmaydi: kamida ${needWatt(b)} W kerak`);
  return e;
}

const okFps = (need, b) => !need.play || Object.entries(need.play).every(([g, f]) => fpsOf(g, b) >= f);
export function wishes(need, b) {
  const r = [];
  for (const [g, f] of Object.entries(need.play || {})) { const x = fpsOf(g, b); r.push({ t: `${GAMES[g].n}: ${f}+ FPS`, x: x ? `hozir ${x}` : '', ok: x >= f }); }
  if (need.cpu) r.push({ t: `Protsessor kuchi ${need.cpu}/5`, ok: !!b.cpu && b.cpu.tier >= need.cpu });
  if (need.gpu) r.push({ t: `Videokarta kuchi ${need.gpu}/5`, ok: !!b.gpu && b.gpu.tier >= need.gpu });
  r.push({ t: `Xotira ${need.ram} GB`, ok: !!b.ram && b.ram.gb >= need.ram }, { t: `Disk ${need.ssd >= 1000 ? need.ssd / 1000 + ' TB' : need.ssd + ' GB'}`, ok: !!b.ssd && b.ssd.gb >= need.ssd });
  if (need.rgb) r.push({ t: 'RGB korpus', ok: !!b.case && b.case.rgb });
  return r;
}

// Talabga mos eng arzon yig'ma: budjet har doim bajarib bo'ladigan bo'lishi uchun.
export function cheapest(need) {
  const min = (cat, f) => PARTS[cat].filter(f).sort((a, b) => a.price - b.price)[0]; let best = null;
  for (const cpu of PARTS.cpu.filter((p) => p.tier >= (need.cpu || 1)))
    for (const mobo of PARTS.mobo.filter((m) => m.socket === cpu.socket))
      for (const gpu of PARTS.gpu.filter((g) => g.tier >= (need.gpu || 1))) {
        const b = { cpu, mobo, gpu }; if (!okFps(need, b)) continue;
        b.cooler = min('cooler', (c) => c.cool >= cpu.watt); b.paste = PARTS.paste[0]; b.ram = min('ram', (r) => r.type === mobo.ram && r.gb >= need.ram);
        b.ssd = min('ssd', (s) => s.gb >= need.ssd); b.psu = min('psu', (p) => p.watt >= needWatt(b)); b.case = min('case', (k) => !need.rgb || k.rgb);
        if (CATS.some((c) => !b[c.id])) continue; if (!best || cost(b) < cost(best)) best = b;
      }
  return best;
}
export const testGames = (need) => (need.play ? Object.keys(need.play) : ['cs2', 'gta']);

export function makeCustomer(met, lv, lastT) {
  let pool = KINDS.filter((k) => k.lv <= lv && k.t !== lastT); const fresh = pool.filter((k) => k.lv >= lv - 2); if (fresh.length && Math.random() < 0.75) pool = fresh;
  const kind = pool[Math.floor(Math.random() * pool.length)], slack = lv < 3 ? 1.2 : 1.06 + Math.random() * 0.14;
  return { ...PEOPLE[met % PEOPLE.length], title: kind.t, quote: kind.q, need: kind.need, budget: Math.ceil((withMarkup(cost(cheapest(kind.need))) * slack) / 10) * 10 };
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
  { id: 'lv10', n: 'Haqiqiy usta', d: '10-darajaga yeting', t: (S) => S.lv >= 10 },
  { id: 'shop', n: 'Zamonaviy do‘kon', d: 'Barcha jihozlarni oling', t: (S) => UPG.every((u) => S.upg.includes(u.id)) },
];
export const SITE = 'https://mrarslonbe22-create.github.io/usta-pc/';

// Ombor kompyuteridagi ma'lumotlar
export const ABOUT = {
  cpu: 'Kompyuterning miyasi. Soketi ona plata soketi bilan bir xil bo‘lishi shart.', mobo: 'Barcha detallarni bog‘laydi. Soket va xotira turiga (DDR4/DDR5) qarang.', cooler: 'Protsessorni sovutadi. Quvvati protsessor vattidan katta bo‘lsin.', paste: 'Protsessor va kuler orasidagi issiqlikni o‘tkazadi. Usiz kompyuter qiziydi.',
  ram: 'Bir vaqtda ochiq dasturlar uchun. Juft planka tezroq ishlaydi.', ssd: 'O‘yin va fayllar shu yerda turadi. NVMe eng tez turi.', gpu: 'O‘yinlardagi FPS eng ko‘p shunga bog‘liq.', psu: 'Tok beradi. Protsessor va videokartadan 20% zaxira bilan tanlang.', case: 'Hammasini ushlab turadi va havo aylanishini ta’minlaydi.',
};
