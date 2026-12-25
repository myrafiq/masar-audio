// Ramadan, feasts and hot months. Feast dates are astronomical estimates: update them once a year, after the official announcement.
export const SEASONS = [
  { id: 'ramadan', from: '2027-02-08', to: '2027-03-08', ar: 'رمضان', en: 'Ramadan', dates: 'https://www.masrawy.com/official-holidays', source: 'https://www.cairo24.com/2371704' },
  { id: 'fitr', from: '2027-03-09', to: '2027-03-11', ar: 'عيد الفطر', en: 'Eid al-Fitr', dates: 'https://al-ain.com/article/eid-alfitr-adha-dates-2027' },
  { id: 'adha', from: '2027-05-15', to: '2027-05-18', ar: 'عيد الأضحى', en: 'Eid al-Adha', dates: 'https://al-ain.com/article/eid-alfitr-adha-dates-2027' }
];
export const seasonOn = (date) => SEASONS.find((s) => date >= s.from && date <= s.to) || null;
export const hotMonth = (date) => { const m = Number(date.slice(5, 7)); return m >= 5 && m <= 9; };
// Hours the antiquities council set for Ramadan 2026. A guide for the next Ramadan until new hours are announced. Qena, Luxor and Aswan did not change.
const LATE = ['giza-pyramids-and-sphinx', 'saqqara', 'saladin-citadel', 'the-egyptian-museum', 'graeco-roman-museum', 'grand-egyptian-museum'];
export function ramadanHours(p) {
  if (!p.hours || !p.official && p.id !== 'grand-egyptian-museum' || !['site', 'museum'].includes(p.type) || ['qena', 'luxor', 'aswan'].includes(p.g)) return null;
  if (['hurghada-museum', 'sharm-el-sheikh-museum'].includes(p.id)) return { open: '10:00', close: '23:00', last: null, pause: ['14:00', '20:00'] };
  const early = ['giza-pyramids-and-sphinx', 'saqqara', 'saladin-citadel'].includes(p.id);
  return { open: early ? '08:00' : '09:00', close: LATE.includes(p.id) ? '16:00' : '15:00', last: p.id === 'grand-egyptian-museum' ? '15:00' : null };
}
