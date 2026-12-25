// Ready trips: a plan and a rough cost, not something for sale. Dollars per person, two people sharing a room, without the flight to Egypt or the visa.
import { byId } from './core.js';
import { STYLE } from './food.js';
export const COST_READ = '2026-12-25';
// room: one double room a night. help: guide and car for the day, per person.
export const TIERS = {
  low: { room: [20, 50], help: [0, 0], food: 'low', ride: 'low', source: 'https://lets-explore-egypt.com/egypt-travel-costs/' },
  mid: { room: [80, 150], help: [50, 100], food: 'mid', ride: 'mid', source: 'https://egypttoursm.com/trip-to-egypt-cost-2026-flights-hotels/' },
  vip: { room: [250, 700], help: [100, 225], food: 'high', ride: 'high', source: 'https://lets-explore-egypt.com/egypt-travel-costs/' }
};
// Between cities, one way for one person: the cheap way for "low", the quick way for the others.
export const LEGS = {
  'cairo-luxor': { low: [10, 20], hi: [60, 150], ar: ['أتوبيس 9 لـ11 ساعة', 'طيران حوالي ساعة'], en: ['Coach, 9 to 11 hours', 'Flight, about an hour'] },
  'cairo-aswan': { low: [10, 20], hi: [60, 150], ar: ['أتوبيس بالليل', 'طيران ساعة وتلت'], en: ['Overnight coach', 'Flight, 1 h 20'] },
  'luxor-aswan': { low: [10, 20], hi: [10, 20], ar: ['قطر 3 لـ4 ساعات', 'قطر 3 لـ4 ساعات'], en: ['Train, 3 to 4 hours', 'Train, 3 to 4 hours'] },
  'luxor-hurghada': { low: [15, 20], hi: [15, 20], ar: ['أتوبيس 4 لـ5 ساعات', 'أتوبيس 4 لـ5 ساعات'], en: ['Coach, 4 to 5 hours', 'Coach, 4 to 5 hours'] },
  'cairo-hurghada': { low: [10, 20], hi: [60, 90], ar: ['أتوبيس', 'طيران حوالي ساعة'], en: ['Coach', 'Flight, about an hour'] }
};
export const LEG_SRC = 'https://thisis-egypt.com/guides/getting-around-egypt';
// d: one entry a day, [governorate, places]. An empty list is a free day.
export const PACKS = [
  { id: 'cairo4', ar: 'القاهرة والجيزة', en: 'Cairo and Giza', g: 'giza', legs: [], d: [['giza', ['giza-pyramids-and-sphinx', 'grand-egyptian-museum']], ['giza', ['saqqara', 'dahshur']], ['cairo', ['saladin-citadel', 'sultan-hassan-and-al-rifai-mosques', 'al-muizz-street', 'khan-el-khalili']], ['cairo', ['the-egyptian-museum', 'the-hanging-church', 'coptic-museum']]] },
  { id: 'classic5', ar: 'القاهرة والأقصر', en: 'Cairo and Luxor', g: 'luxor', legs: ['cairo-luxor', 'cairo-luxor'], d: [['giza', ['giza-pyramids-and-sphinx', 'grand-egyptian-museum']], ['cairo', ['saladin-citadel', 'al-muizz-street', 'khan-el-khalili']], ['luxor', ['karnak-temples', 'luxor-temple']], ['luxor', ['valley-of-the-kings', 'temple-of-hatshepsut', 'colossi-of-memnon']], ['luxor', ['medinet-habu', 'luxor-museum']]] },
  { id: 'nile7', ar: 'النيل من القاهرة لأسوان', en: 'The Nile, Cairo to Aswan', g: 'aswan', legs: ['cairo-luxor', 'luxor-aswan', 'cairo-aswan'], d: [['giza', ['giza-pyramids-and-sphinx', 'grand-egyptian-museum']], ['cairo', ['saladin-citadel', 'al-muizz-street', 'khan-el-khalili']], ['luxor', ['karnak-temples', 'luxor-temple']], ['luxor', ['valley-of-the-kings', 'temple-of-hatshepsut', 'colossi-of-memnon']], ['aswan', ['edfu-temple', 'kom-ombo-temple']], ['aswan', ['philae-temple', 'aswan-high-dam', 'gharb-soheil-nubian-village']], ['aswan', ['abu-simbel-temples']]] },
  { id: 'sea8', ar: 'تاريخ وبحر', en: 'History and the Red Sea', g: 'red-sea', legs: ['cairo-luxor', 'luxor-hurghada', 'cairo-hurghada'], d: [['giza', ['giza-pyramids-and-sphinx', 'grand-egyptian-museum']], ['cairo', ['saladin-citadel', 'khan-el-khalili']], ['luxor', ['karnak-temples', 'luxor-temple']], ['luxor', ['valley-of-the-kings', 'temple-of-hatshepsut']], ['red-sea', ['giftun-islands']], ['red-sea', []], ['red-sea', ['el-gouna', 'hurghada-museum']], ['red-sea', []]] },
  { id: 'alex3', ar: 'إسكندرية على البحر', en: 'Alexandria by the sea', g: 'alexandria', legs: [], d: [['alexandria', ['qaitbay-citadel', 'abu-al-abbas-al-mursi-mosque', 'bibliotheca-alexandrina']], ['alexandria', ['catacombs-of-kom-al-shuqafa', 'pompeys-pillar', 'graeco-roman-museum']], ['alexandria', ['montaza-palace-and-gardens', 'alexandria-national-museum']]] }
];
// Every line is [low, high] in dollars for the whole trip. rate: pounds for one dollar.
export function packCost(p, tier, kind, rate) {
  const T = TIERS[tier], n = p.d.length, two = (a, k) => a.map((x) => x * k), pounds = (a, k) => a.map((x) => (x / rate) * k); let sum = 0, missing = 0;
  for (const [, l] of p.d) for (const id of l) { const v = byId.get(id).prices?.[kind]; if (v == null) missing++; else sum += v; }
  const legs = p.legs.map((l) => LEGS[l][tier === 'low' ? 'low' : 'hi']), lines = {
    room: two(T.room, (n - 1) / 2), food: pounds(STYLE[T.food].food, n), ride: pounds(STYLE[T.ride].ride, n), help: two(T.help, p.d.filter(([, l]) => l.length).length), tickets: [sum / rate, sum / rate], legs: [legs.reduce((s, x) => s + x[0], 0), legs.reduce((s, x) => s + x[1], 0)]
  };
  const total = [0, 1].map((i) => Object.values(lines).reduce((s, x) => s + x[i], 0));
  return { lines, total, day: total.map((x) => x / n), missing };
}
// The days of one governorate, as a plan the visitor can follow and change.
export const packDays = (p, g) => p.d.filter((x) => x[0] === g && x[1].length).map((x) => x[1]);
