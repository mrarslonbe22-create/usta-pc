// KATALOG: do'kon aloqasi, mahsulot turlari va narxlari.
// Narxni o'zgartirish uchun "price" ni, yangi mahsulot qo'shish uchun yangi qatorni tahrirlang. Narxlar taxminiy, AQSH dollarida.

// ---------- HAQIQIY DO'KON ----------
// Telegram yoki telefon yozilsa, o'yinda "Haqiqiy buyurtma" tugmalari chiqadi. Bo'sh bo'lsa, ko'rinmaydi.
export const SHOP = {
  name: '',     // do'kon nomi
  telegram: '', // faqat username, @ belgisisiz
  phone: '',    // xalqaro ko'rinishda, + bilan
  address: '',  // manzil (ixtiyoriy)
};

// Kompyuterning 9 ta asosiy detali
export const CATS = [
  { id: 'cpu', name: 'Protsessor' }, { id: 'mobo', name: 'Ona plata' }, { id: 'cooler', name: 'Kuler' },
  { id: 'paste', name: 'Termopasta' }, { id: 'ram', name: 'Operativ xotira' }, { id: 'ssd', name: 'SSD disk' },
  { id: 'gpu', name: 'Videokarta' }, { id: 'psu', name: 'Quvvat bloki' }, { id: 'case', name: 'Korpus' },
];
// Qo'shimcha savdo: mijoz so'rasa, kompyuter bilan birga sotiladi
export const ACC = [{ id: 'mon', name: 'Monitor' }, { id: 'kb', name: 'Klaviatura' }, { id: 'mouse', name: 'Sichqoncha' }, { id: 'head', name: 'Quloqchin' }];
export const ALL = [...CATS, ...ACC];

export const PARTS = {
  // pw: kuch, 1..100. watt: eng ko'p sarfi
  cpu: [
    { id: 'cel', name: 'Celeron G5905', price: 35, pw: 8, watt: 58, socket: 'LGA1200' },
    { id: 'ath', name: 'Athlon 3000G', price: 42, pw: 10, watt: 35, socket: 'AM4' },
    { id: 'pen', name: 'Pentium G6405', price: 58, pw: 13, watt: 58, socket: 'LGA1200' },
    { id: 'i310', name: 'Core i3-10105F', price: 68, pw: 24, watt: 65, socket: 'LGA1200' },
    { id: 'r55', name: 'Ryzen 5 5500', price: 78, pw: 33, watt: 76, socket: 'AM4' },
    { id: 'i3', name: 'Core i3-12100F', price: 95, pw: 34, watt: 75, socket: 'LGA1700' },
    { id: 'r56', name: 'Ryzen 5 5600', price: 105, pw: 41, watt: 76, socket: 'AM4' },
    { id: 'i512', name: 'Core i5-12400F', price: 125, pw: 44, watt: 117, socket: 'LGA1700' },
    { id: 'i5', name: 'Core i5-14400F', price: 170, pw: 48, watt: 120, socket: 'LGA1700' },
    { id: 'r57x', name: 'Ryzen 7 5700X3D', price: 195, pw: 60, watt: 105, socket: 'AM4' },
    { id: 'r5', name: 'Ryzen 5 7600', price: 200, pw: 58, watt: 90, socket: 'AM5' },
    { id: 'u5', name: 'Core Ultra 5 245K', price: 270, pw: 66, watt: 160, socket: 'LGA1851' },
    { id: 'i7', name: 'Core i7-14700K', price: 360, pw: 76, watt: 253, socket: 'LGA1700' },
    { id: 'r7', name: 'Ryzen 7 7800X3D', price: 400, pw: 86, watt: 140, socket: 'AM5' },
    { id: 'i9', name: 'Core i9-14900K', price: 480, pw: 84, watt: 253, socket: 'LGA1700' },
    { id: 'r98', name: 'Ryzen 7 9800X3D', price: 490, pw: 95, watt: 160, socket: 'AM5' },
    { id: 'u9', name: 'Core Ultra 9 285K', price: 590, pw: 88, watt: 250, socket: 'LGA1851' },
    { id: 'r99', name: 'Ryzen 9 9950X3D', price: 700, pw: 98, watt: 230, socket: 'AM5' },
    { id: 'tr', name: 'Threadripper 7970X', price: 2450, pw: 100, watt: 350, socket: 'sTR5' },
  ],
  mobo: [
    { id: 'a320', name: 'A320M', price: 42, socket: 'AM4', ram: 'DDR4', color: 0x2a4a34 },
    { id: 'h410', name: 'H410M', price: 48, socket: 'LGA1200', ram: 'DDR4', color: 0x1c4a3c },
    { id: 'b450', name: 'B450M Pro', price: 66, socket: 'AM4', ram: 'DDR4', color: 0x26282c },
    { id: 'h610', name: 'H610M', price: 75, socket: 'LGA1700', ram: 'DDR4', color: 0x1c4a3c },
    { id: 'b550', name: 'B550 Gaming', price: 108, socket: 'AM4', ram: 'DDR4', color: 0x1f2430 },
    { id: 'b760', name: 'B760 Pro', price: 135, socket: 'LGA1700', ram: 'DDR5', color: 0x20262e },
    { id: 'b650', name: 'B650 Gaming', price: 150, socket: 'AM5', ram: 'DDR5', color: 0x1b2740 },
    { id: 'b860', name: 'B860 Plus', price: 165, socket: 'LGA1851', ram: 'DDR5', color: 0x242a33 },
    { id: 'x670', name: 'X670E Elite', price: 260, socket: 'AM5', ram: 'DDR5', color: 0x2b2b30 },
    { id: 'z790', name: 'Z790 Master', price: 295, socket: 'LGA1700', ram: 'DDR5', color: 0x1a1b1f },
    { id: 'z890', name: 'Z890 Hero', price: 340, socket: 'LGA1851', ram: 'DDR5', color: 0xd4d6da },
    { id: 'x870', name: 'X870E Extreme', price: 590, socket: 'AM5', ram: 'DDR5', color: 0x141418 },
    { id: 'trx', name: 'TRX50 Studio', price: 790, socket: 'sTR5', ram: 'DDR5 ECC', color: 0x2a2320 },
  ],
  // cool: necha vattgacha sovutadi. rad: suv radiatori uzunligi (mm)
  cooler: [
    { id: 'c0', name: 'Oddiy kuler 65', price: 8, cool: 65, size: 0 },
    { id: 'c1', name: 'Mini kuler', price: 15, cool: 95, size: 0 },
    { id: 'c12', name: 'Kichik minora', price: 24, cool: 130, size: 1 },
    { id: 'c2', name: 'Minora kuler', price: 40, cool: 180, size: 1 },
    { id: 'c25', name: 'Qo‘sh minora', price: 62, cool: 235, size: 2 },
    { id: 'c3', name: 'Katta RGB kuler', price: 85, cool: 280, size: 2 },
    { id: 'w24', name: 'Suvli sovutish 240', price: 115, cool: 310, size: 3, rad: 240 },
    { id: 'w36', name: 'Suvli sovutish 360', price: 175, cool: 380, size: 3, rad: 360 },
    { id: 'w36l', name: 'Suvli 360 ekranli', price: 310, cool: 430, size: 3, rad: 360, lcd: true },
  ],
  paste: [
    { id: 'p0', name: 'KPT-8', price: 2, temp: -4 },
    { id: 'p1', name: 'Oddiy pasta', price: 5, temp: 0 },
    { id: 'p2', name: 'Premium pasta', price: 14, temp: 5 },
    { id: 'p3', name: 'Suyuq metall', price: 26, temp: 9 },
  ],
  ram: [
    { id: 'd4-8', name: 'DDR4 8 GB', price: 20, gb: 8, type: 'DDR4', color: 0x2f7d5b },
    { id: 'd4-16', name: 'DDR4 16 GB', price: 40, gb: 16, type: 'DDR4', color: 0x2f7d5b },
    { id: 'd5-16', name: 'DDR5 16 GB', price: 62, gb: 16, type: 'DDR5', color: 0x3a3f4a },
    { id: 'd4-32', name: 'DDR4 32 GB', price: 72, gb: 32, type: 'DDR4', color: 0xa33a2c },
    { id: 'd5-32', name: 'DDR5 32 GB', price: 108, gb: 32, type: 'DDR5', color: 0xd8d8dc },
    { id: 'd4-64', name: 'DDR4 64 GB', price: 140, gb: 64, type: 'DDR4', color: 0x22252b },
    { id: 'd5-64', name: 'DDR5 64 GB', price: 205, gb: 64, type: 'DDR5', color: 0x17181c },
    { id: 'd5-96', name: 'DDR5 96 GB', price: 340, gb: 96, type: 'DDR5', color: 0xc9a24a },
    { id: 'd5-128', name: 'DDR5 ECC 128 GB', price: 760, gb: 128, type: 'DDR5 ECC', color: 0x1d5a40 },
  ],
  ssd: [
    { id: 's1', name: 'M.2 128 GB', price: 14, gb: 128 },
    { id: 's2', name: 'NVMe 256 GB', price: 23, gb: 256 },
    { id: 's5', name: 'NVMe 500 GB', price: 42, gb: 500 },
    { id: 's10', name: 'NVMe 1 TB', price: 72, gb: 1000 },
    { id: 's20', name: 'NVMe 2 TB', price: 130, gb: 2000 },
    { id: 's40', name: 'NVMe 4 TB', price: 290, gb: 4000 },
    { id: 's41', name: 'Gen5 4 TB', price: 460, gb: 4000 },
    { id: 's80', name: 'NVMe 8 TB', price: 820, gb: 8000 },
  ],
  // len: 3D modeldagi uzunligi (korpusga sig'ishi shunga bog'liq)
  gpu: [
    { id: 'g71', name: 'GT 710', price: 38, pw: 3, watt: 19, len: 1.2 },
    { id: 'g73', name: 'GT 1030', price: 76, pw: 8, watt: 30, len: 1.3 },
    { id: 'g1', name: 'GTX 1650', price: 145, pw: 18, watt: 75, len: 1.7 },
    { id: 'g66', name: 'RX 6600', price: 200, pw: 30, watt: 132, len: 2.0 },
    { id: 'g36', name: 'RTX 3060', price: 270, pw: 34, watt: 170, len: 2.2 },
    { id: 'g2', name: 'RTX 4060', price: 300, pw: 38, watt: 115, len: 2.0 },
    { id: 'g56', name: 'RTX 5060 Ti', price: 410, pw: 48, watt: 180, len: 2.2 },
    { id: 'g3', name: 'RX 7800 XT', price: 490, pw: 56, watt: 263, len: 2.4 },
    { id: 'g4', name: 'RTX 4070 Super', price: 600, pw: 62, watt: 220, len: 2.4 },
    { id: 'g97', name: 'RX 9070 XT', price: 660, pw: 70, watt: 304, len: 2.6 },
    { id: 'g57', name: 'RTX 5070 Ti', price: 790, pw: 74, watt: 300, len: 2.6 },
    { id: 'g5', name: 'RTX 4080 Super', price: 1000, pw: 80, watt: 320, len: 2.8 },
    { id: 'g49', name: 'RTX 4090', price: 1850, pw: 94, watt: 450, len: 3.0 },
    { id: 'g59', name: 'RTX 5090', price: 2600, pw: 100, watt: 575, len: 3.0 },
  ],
  psu: [
    { id: 'w350', name: '350 W Office', price: 22, watt: 350 },
    { id: 'w450', name: '450 W Bronze', price: 40, watt: 450 },
    { id: 'w550', name: '550 W Bronze', price: 52, watt: 550 },
    { id: 'w650', name: '650 W Bronze', price: 68, watt: 650 },
    { id: 'w750', name: '750 W Gold', price: 95, watt: 750 },
    { id: 'w850', name: '850 W Gold', price: 118, watt: 850 },
    { id: 'w1000', name: '1000 W Gold', price: 180, watt: 1000 },
    { id: 'w1200', name: '1200 W Platinum', price: 270, watt: 1200 },
    { id: 'w1600', name: '1600 W Titanium', price: 490, watt: 1600 },
  ],
  // rad: sig'adigan eng katta suv radiatori, len: sig'adigan eng uzun videokarta
  case: [
    { id: 'k0', name: 'Ofis korpusi', price: 22, color: 0x2a2d31, rgb: false, rad: 0, len: 2.2 },
    { id: 'k1', name: 'Oddiy korpus', price: 42, color: 0x33383f, rgb: false, rad: 0, len: 2.6 },
    { id: 'k15', name: 'Setkali korpus', price: 62, color: 0x3b4a4a, rgb: false, rad: 240, len: 2.8 },
    { id: 'k2', name: 'Oq oynali korpus', price: 78, color: 0xe4e6e8, rgb: false, rad: 240, len: 2.8 },
    { id: 'k3', name: 'RGB korpus', price: 135, color: 0x16181d, rgb: true, rad: 360, len: 3 },
    { id: 'k4', name: 'Pushti RGB korpus', price: 155, color: 0xe79ab4, rgb: true, rad: 360, len: 3 },
    { id: 'k5', name: 'Yog‘och panelli', price: 175, color: 0x24211f, rgb: false, rad: 360, len: 3, wood: true },
    { id: 'k6', name: 'Panorama RGB', price: 210, color: 0xf0f1f3, rgb: true, rad: 360, len: 3, pano: true },
    { id: 'k7', name: 'Full Tower Titan', price: 390, color: 0x0f1013, rgb: true, rad: 360, len: 3, pano: true, wood: true },
  ],
  // q: sifat darajasi 1..5
  mon: [
    { id: 'm19', name: '19" HD 60 Hz', price: 55, q: 1 }, { id: 'm24', name: '24" Full HD 100 Hz', price: 95, q: 2 }, { id: 'm24g', name: '24" Full HD 180 Hz', price: 150, q: 3 },
    { id: 'm27', name: '27" 2K 180 Hz', price: 240, q: 4 }, { id: 'm32', name: '32" 4K 144 Hz', price: 520, q: 5 }, { id: 'm27o', name: '27" 2K OLED 360 Hz', price: 850, q: 5 }, { id: 'm49', name: '49" OLED ultrakeng', price: 1300, q: 5 },
  ],
  kb: [
    { id: 'kb1', name: 'Oddiy klaviatura', price: 6, q: 1 }, { id: 'kb2', name: 'Yoritgichli klaviatura', price: 18, q: 2 }, { id: 'kb3', name: 'Mexanik klaviatura', price: 42, q: 3 },
    { id: 'kb4', name: 'Simsiz mexanik', price: 95, q: 4 }, { id: 'kb5', name: 'Magnitli Pro klaviatura', price: 190, q: 5 },
  ],
  mouse: [
    { id: 'ms1', name: 'Oddiy sichqoncha', price: 4, q: 1 }, { id: 'ms2', name: 'O‘yin sichqonchasi', price: 16, q: 2 }, { id: 'ms3', name: 'Aniq sensorli', price: 38, q: 3 },
    { id: 'ms4', name: 'Yengil simsiz', price: 80, q: 4 }, { id: 'ms5', name: 'Pro simsiz 8K', price: 160, q: 5 },
  ],
  head: [
    { id: 'h1', name: 'Oddiy quloqchin', price: 8, q: 1 }, { id: 'h2', name: 'Mikrofonli quloqchin', price: 24, q: 2 }, { id: 'h3', name: 'O‘yin quloqchini 7.1', price: 55, q: 3 },
    { id: 'h4', name: 'Simsiz quloqchin', price: 120, q: 4 }, { id: 'h5', name: 'Studiya quloqchini', price: 280, q: 5 },
  ],
};
// 3D model uchun: ventilyatorlar soni va rangi kuchga qarab tanlanadi
for (const g of PARTS.gpu) g.tier = g.pw >= 80 ? 5 : g.pw >= 60 ? 4 : g.pw >= 45 ? 3 : g.pw >= 28 ? 2 : 1;

export const START_CASH = 600;
export const START_STOCK = {
  cel: 1, ath: 1, i310: 1, i3: 2, i5: 1, r5: 1, a320: 1, h410: 1, h610: 2, b760: 1, b650: 1, c0: 1, c1: 2, c2: 1, p0: 2, p1: 3, p2: 1,
  'd4-8': 2, 'd4-16': 2, 'd5-16': 1, 'd5-32': 1, s1: 1, s2: 1, s5: 1, s10: 1, g71: 1, g1: 1, g2: 1, w350: 1, w450: 2, w650: 1, k0: 1, k1: 2, k2: 1,
  m19: 1, m24: 1, kb1: 2, kb2: 1, ms1: 2, ms2: 1, h1: 1, h2: 1,
};

// Ombor kompyuteridagi ma'lumotlar
export const ABOUT = {
  cpu: 'Kompyuterning miyasi. Soketi ona plata soketi bilan bir xil bo‘lishi shart.', mobo: 'Barcha detallarni bog‘laydi. Soket va xotira turiga (DDR4/DDR5) qarang.', cooler: 'Protsessorni sovutadi. Quvvati protsessor vattidan katta bo‘lsin. Suvli sovutish radiatori korpusga sig‘ishi kerak.', paste: 'Protsessor va kuler orasidagi issiqlikni o‘tkazadi. Usiz kompyuter qiziydi.',
  ram: 'Bir vaqtda ochiq dasturlar uchun. Juft planka tezroq ishlaydi.', ssd: 'O‘yin va fayllar shu yerda turadi. NVMe eng tez turi.', gpu: 'O‘yinlardagi FPS eng ko‘p shunga bog‘liq. Uzun karta kichik korpusga sig‘maydi.', psu: 'Tok beradi. Protsessor va videokartadan 20% zaxira bilan tanlang.', case: 'Hammasini ushlab turadi va havo aylanishini ta’minlaydi.',
  mon: 'Gerts qancha ko‘p bo‘lsa, o‘yin shuncha silliq ko‘rinadi.', kb: 'O‘yinchilar mexanik klaviaturani yoqtiradi.', mouse: 'Aniq sensor otishma o‘yinlarida muhim.', head: 'Do‘stlar bilan gaplashish uchun mikrofonlisi kerak.',
};
