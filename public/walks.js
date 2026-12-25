// Walks that tell the story of each stop when the visitor reaches it. Stops are places of the app, in walking order.
export const WALKS = [
  { id: 'moez', g: 'cairo', ar: 'شارع المعز وخان الخليلي', en: 'Al-Muizz Street and Khan el-Khalili', stops: ['al-hakim-mosque', 'bayt-al-suhaymi', 'al-muizz-street', 'al-hussein-mosque', 'khan-el-khalili', 'al-azhar-mosque', 'al-ghuri-complex', 'bab-zuweila'] },
  { id: 'citadel', g: 'cairo', ar: 'من ابن طولون للقلعة', en: 'From Ibn Tulun to the Citadel', stops: ['mosque-of-ibn-tulun', 'gayer-anderson-museum', 'prince-taz-palace', 'mawlawiyya-takiyya', 'sultan-hassan-and-al-rifai-mosques', 'saladin-citadel'] },
  { id: 'coptic', g: 'cairo', ar: 'مصر القديمة', en: 'Old Cairo', stops: ['the-hanging-church', 'coptic-museum', 'abu-serga-church', 'ben-ezra-synagogue', 'mosque-of-amr-ibn-al-as'] },
  { id: 'alex', g: 'alexandria', ar: 'وسط إسكندرية', en: 'Central Alexandria', stops: ['kom-al-dikka', 'cavafy-museum', 'graeco-roman-museum', 'alexandria-national-museum', 'shallalat-gardens'] },
  { id: 'luxor', g: 'luxor', ar: 'كورنيش الأقصر', en: 'The Luxor waterfront', stops: ['luxor-temple', 'mummification-museum', 'luxor-souq', 'avenue-of-sphinxes', 'luxor-museum'] }
];
export function metres(a, b) { const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos(a.lat * r), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371000; }
// How near counts as "there". A position written with three decimals or fewer can be off by about 50 metres, so it gets a wider circle.
export const reach = (p) => (p.exact || (String(p.lat).split('.')[1] || '').length > 3 ? 60 : 90);
// The stop to tell now: the nearest one inside its circle that was not told yet. A vague fix (over 80 m) tells nothing.
export function arrived(stops, me, told) {
  if (!me || me.acc > 80) return null;
  return stops.filter((p) => !told.includes(p.id)).map((p) => [metres(me, p), p]).filter(([d, p]) => d <= reach(p)).sort((a, b) => a[0] - b[0])[0]?.[1] || null;
}
// Length on foot: straight lines plus a quarter for the turns of the streets.
export const walkLen = (stops) => Math.round(stops.slice(1).reduce((s, p, i) => s + metres(stops[i], p), 0) * 1.25 / 50) * 50;
