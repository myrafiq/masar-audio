// Fair prices. `official` comes from a government decision; the others are ranges published by travel sites, so they are a guide, not a rule.
// Update an item here when the tariff changes. Amounts are in Egyptian pounds.
export const TAXI = { start: 17, km: 4.5, wait: 35, date: '2026-12-10', source: 'https://www.elbalad.news/7212045' };
export const FAIR = [
  { id: 'taxi', ar: 'تاكسي أبيض في القاهرة', en: 'White taxi in Cairo', official: true, km: true, source: TAXI.source, date: TAXI.date, tip: ['قول "شغّل العداد". العداد بيبدأ بـ17 جنيه وبعدها 4.5 للكيلو.', 'Say “use the meter”. It starts at 17 pounds, then 4.5 per km.'] },
  { id: 'airport', ar: 'تاكسي من مطار القاهرة لوسط البلد', en: 'Taxi from Cairo Airport to downtown', lo: 400, hi: 600, source: 'https://city-buddy.com/en/attractions/Egypt/scams-and-tips', tip: ['تطبيقات العربيات غالبًا أرخص. ماتركبش مع حد بيكلمك جوه الصالة.', 'Ride apps are usually cheaper. Ignore drivers who approach you inside the terminal.'] },
  { id: 'felucca-cairo', ar: 'فلوكة في القاهرة، ساعة للمركب كله', en: 'Felucca in Cairo, one hour, whole boat', lo: 400, hi: 600, source: 'https://www.cairotourism.org/tipping-guide-cairo-baksheesh-and-service-charges/', tip: ['اتفق على السعر والمدة ومين هيركب قبل ما تنزل المركب.', 'Agree the price, the time and who is aboard before you step on.'] },
  { id: 'felucca-luxor', ar: 'فلوكة في الأقصر، ساعة للمركب كله', en: 'Felucca in Luxor, one hour, whole boat', lo: 200, hi: 400, source: 'https://travelcurrencyguide.com/guides/city/luxor.html', tip: ['السعر للمركب كله مش للفرد. اتأكد من دي.', 'The price is for the whole boat, not per person. Make that clear.'] },
  { id: 'felucca-aswan', ar: 'فلوكة في أسوان، ساعة للمركب كله', en: 'Felucca in Aswan, one hour, whole boat', lo: 150, hi: 300, source: 'https://passporttrails.com/%D8%AA%D9%83%D9%84%D9%81%D8%A9-%D8%A7%D9%84%D8%B3%D9%81%D8%B1-%D8%A5%D9%84%D9%89-%D9%85%D8%B5%D8%B1/', tip: ['اتفق على ساعة الرجوع قبل ما تتحركوا.', 'Agree the return time before you leave.'] },
  { id: 'caleche-short', ar: 'حنطور في الأقصر، مشوار قصير', en: 'Calèche in Luxor, a short ride', lo: 50, hi: 100, source: 'https://www.atlas-guide.com/resources/scams/egypt', tip: ['اتفق على السعر الكلي، بالجنيه، ومش للفرد.', 'Agree the total, in Egyptian pounds, not per person.'] },
  { id: 'caleche-hour', ar: 'حنطور في الأقصر، ساعة', en: 'Calèche in Luxor, one hour', lo: 150, hi: 250, source: 'https://tabiji.ai/scams/luxor/', tip: ['قول الرقم بصوت عالي قبل ما تركب، واتأكد إنه للرحلة كلها.', 'Repeat the number aloud before you get in, and check it covers the whole ride.'] },
  { id: 'camel', ar: 'جمل عند الأهرامات، رايح جاي', en: 'Camel ride at the pyramids, and back', lo: 150, hi: 300, source: 'https://www.atlas-guide.com/resources/scams/egypt', tip: ['اتفق إن السعر يشمل الرجوع لنفس المكان والنزول من الجمل.', 'Agree that it includes the way back and getting off.'] },
  { id: 'luxor-airport', ar: 'تاكسي من مطار الأقصر للمدينة', en: 'Taxi from Luxor Airport to town', lo: 100, hi: 300, source: 'https://www.bootsnall.com/egypt/luxor', tip: ['ابعد شوية عن باب الصالة، السعر بيقل.', 'Walk past the drivers at the door; the price drops.'] },
  { id: 'west-bank', ar: 'تاكسي يوم كامل في البر الغربي', en: 'West Bank taxi for a full day', lo: 400, hi: 600, source: 'https://travelcurrencyguide.com/guides/city/luxor.html', tip: ['اكتب الأماكن اللي هتزورها واتفق عليها كلها من الأول.', 'List every stop and agree on all of them first.'] },
  { id: 'guide-day', ar: 'مرشد سياحي مرخص، يوم كامل', en: 'Licensed guide, full day', official: true, lo: 1800, hi: null, floor: true, date: '2025-07-30', source: 'https://www.goegypia.com/98', tip: ['1800 جنيه هو الحد الأدنى الرسمي لليوم، و1100 لنص يوم. اللغات النادرة أغلى.', '1,800 pounds is the official minimum for a day, 1,100 for half. Rare languages cost more.'] }
];
export const meter = (km) => Math.round(TAXI.start + Math.max(0, km - 1) * TAXI.km);
// 'low' | 'fair' | 'high' | 'over', with the range it was judged by.
export function judge(id, asked, km = 0) {
  const f = FAIR.find((x) => x.id === id); if (!f || !(asked > 0) || (f.km && !(km > 0 && km <= 300))) return null;
  const lo = f.km ? meter(km) : f.lo, hi = f.km ? Math.ceil((lo * 1.25) / 5) * 5 : f.hi;
  if (f.floor) return { lo, hi, floor: true, verdict: asked < lo ? 'low' : 'min' }; // only a minimum is official: we have no upper limit to judge by
  return { lo, hi, floor: !!f.floor, verdict: asked < lo * 0.9 ? 'low' : asked <= hi ? 'fair' : asked <= hi * 1.35 ? 'high' : 'over' };
}
