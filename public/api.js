// One interface, two back ends: the real server, or an in-page stand-in for the preview.
import { free, nights } from './stay.js';
import { check, cairoNow, byId, answer } from './core.js';
import { STORIES } from './stories.js';
import { seePrompt, trPrompt } from './prompts.js';
import { FOOD } from './food.js';
import { GOVS } from './data.js';
export const PREVIEW = !!globalThis.MASAR_PREVIEW;
const listeners = new Set();
export const onChange = (f) => listeners.add(f);
const tell = () => listeners.forEach((f) => f());
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('masar.' + k)) ?? d; } catch { return d; } };
export const save = (k, v) => { try { localStorage.setItem('masar.' + k, JSON.stringify(v)); } catch { /* private mode */ } };
export { load };

export const live = { clock: PREVIEW ? '10:00' : load('clock', ''), statuses: PREVIEW ? {} : load('statuses', {}), reports: {}, online: true };
export const now = () => cairoNow(live.clock);
async function call(method, path, body) {
  const r = await fetch('/api' + path, { method, headers: method === 'GET' ? {} : { 'content-type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body || {}) }).catch(() => { throw new Error('offline'); });
  const v = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(v.error || 'err'), { status: r.status }); return v;
}
const mock = { newGuides: [], guides: [['cairo', 'مرشد تجريبي ١', 'ar,en'], ['luxor', 'مرشد تجريبي ٢', 'ar,en,fr'], ['aswan', 'مرشد تجريبي ٣', 'ar,de,it']].map(([gov, name, langs], i) => ({ id: i + 1, gov, name, langs, phone: '', price: 1800, about: '', demo: 1 })), reviews: [], claims: [], pending: [], hotels: [['cairo', 'فندق تجريبي ١'], ['luxor', 'فندق تجريبي ٢'], ['aswan', 'فندق تجريبي ٣']].map(([gov, name], i) => ({ id: i + 1, gov, name, phone: '', site: '', price_from: null, checkin: '14:00', checkout: '12:00', demo: 1 })) };

export async function refresh() {
  if (PREVIEW) return;
  try { const v = await call('GET', '/status'); Object.assign(live, { clock: v.clock, statuses: v.statuses, reports: v.reports || {}, online: true }); save('clock', v.clock); save('statuses', v.statuses); flush(); } catch { live.online = false; }
  tell();
}
async function flush() { const q = load('queue', []); if (!q.length) return; save('queue', []); for (const c of q) await call('POST', '/claims', c).catch((e) => { if (!e.status) save('queue', [...load('queue', []), c]); }); }
export function connect() {
  if (PREVIEW) return; refresh(); const es = new EventSource('/api/events');
  es.onopen = () => { if (!live.online) refresh(); }; es.onerror = () => { live.online = false; };
  es.onmessage = (e) => { const v = JSON.parse(e.data); if (v.reports) live.reports = v.reports; if (v.status) { live.statuses = v.status; live.online = true; save('statuses', v.status); } tell(); };
}
export async function claim(c) {
  const local = () => check(byId.get(c.place), live.statuses[c.place], now());
  if (PREVIEW) { const r = local(); mock.claims.push({ ...c, answer: r.answer }); const n = mock.claims.filter((x) => x.place === c.place && x.kind === c.kind).length; if (n > 1) live.reports = { ...live.reports, [c.place]: { ...live.reports[c.place], [c.kind]: n } }; return { result: r }; }
  try { return await call('POST', '/claims', c); } catch (e) { if (e.status) throw e; live.online = false; save('queue', [...load('queue', []), c].slice(-30)); return { result: local(), offline: true }; }
}
export async function gate(b) {
  if (!PREVIEW) return call('POST', '/gate', b);
  if (b.state === 'closed' && !b.reason) throw new Error('reason');
  const n = now(); live.statuses = { ...live.statuses, [b.place]: { ...b, date: n.date, at: live.clock } }; tell();
}
/* "Where do I eat?" is answered from the restaurant list. The place guide knows sights only and would name a museum instead. */
const flat = (s) => String(s || '').toLowerCase().replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const EAT = /^(و|ف|ب|ل)?(ال|لل)?(مطعم|مطاعم|اكل|اكله|اكلات|ناكل|تاكل|هاكل|هناكل|اتغدي|نتغدي|اتعشي|نتعشي|افطر|نفطر|سمك|كشري|كباب|مشويات)$/, EAT_EN = /\b(restaurants?|eat|eating|food|lunch|dinner|breakfast|seafood|koshary)\b/;
const TOWNS = { 'red-sea': ['غردقه', 'hurghada', 'مرسي علم', 'marsa alam', 'الجونه', 'gouna', 'سفاجا', 'القصير'], 'south-sinai': ['شرم', 'sharm', 'دهب', 'dahab', 'نويبع', 'nuweiba', 'طابا'], matrouh: ['سيوه', 'siwa', 'علمين', 'alamein'], dakahlia: ['منصوره', 'mansoura'], gharbia: ['طنطا', 'tanta'], sharqia: ['زقازيق', 'zagazig'], damietta: ['راس البر', 'ras el bar'], beheira: ['دمنهور', 'damanhour', 'رشيد', 'rosetta'], monufia: ['شبين', 'shebin'], qalyubia: ['بنها', 'benha'], 'north-sinai': ['عريش', 'arish'], 'new-valley': ['داخله', 'dakhla', 'خارجه', 'kharga'], alexandria: ['اسكندريه'], cairo: ['زمالك', 'zamalek', 'وسط البلد'] };
export function eatAnswer(q, lang) {
  const s = flat(q); if (!s.split(/[^\u0621-\u064Aa-z0-9-]+/).some((w) => EAT.test(w)) && !EAT_EN.test(s)) return null;
  const ar = lang === 'ar', bare = (n) => flat(n).replace(/^ال/, ''), g = GOVS.find((x) => (TOWNS[x.id] || []).some((n) => s.includes(n))) || GOVS.find((x) => (bare(x.ar).length > 3 ? s.includes(bare(x.ar)) : ` ${s} `.includes(` ${bare(x.ar)} `)) || s.includes(flat(x.en)));
  if (!g) return { kind: 'eat', text: ar ? 'قولي في أنهي محافظة أو مدينة، وهقولك على مطاعم معروفة هناك.' : 'Tell me which city or governorate, and I will name well-known restaurants there.' };
  const all = FOOD[g.id] || [], fish = /سمك|جمبري|fish|seafood/.test(s) ? all.filter((r) => /سمك|بحري|جمبري/.test(r.what[0])) : [], town = (TOWNS[g.id] || []).find((n) => s.includes(n));
  let pick = fish.length ? fish : all; const there = town ? pick.filter((r) => flat(r.ar + ' ' + r.en).includes(town)) : []; if (there.length) pick = there;
  if (!pick.length) return { kind: 'eat', text: ar ? `مفيش عندنا مطعم مسجل في ${g.ar} لسه. بص على صفحة الأكل.` : `We have no restaurant recorded in ${g.en} yet. See the Food page.` };
  const names = pick.slice(0, 3).map((r) => (ar ? `${r.ar} (${r.what[0]})` : `${r.en} (${r.what[1]})`));
  return { kind: 'eat', text: ar ? `مطاعم معروفة في ${g.ar}: ${names.join('، ')}. إحنا ماجربناهاش، فبص على التقييمات قبل ما تروح.` : `Known restaurants in ${g.en}: ${names.join('; ')}. We have not tried them, so check recent reviews first.` };
}
export async function guide(q, place, lang) {
  const eat = eatAnswer(q, lang); if (eat) return eat;
  if (!PREVIEW) try { return (await call('POST', '/guide', { q, place, lang })).answer; } catch (e) { if (e.status === 429) throw e; }
  return answer(q, place, STORIES, lang);
}
const claudeSays = async (prompt, images) => { const sample = await globalThis.claude?.use?.('sample'); if (!sample) throw new Error('no_ai'); return (await sample(prompt, images ? { images } : {})).text.trim(); };
export async function see(blob, lang) {
  if (PREVIEW) return claudeSays(seePrompt(lang), [blob]);
  const u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
  return (await call('POST', '/see', { image: btoa(s), lang })).text;
}
export const google = async (place, lang) => (PREVIEW ? null : (await call('POST', '/hours', { place, lang })).google);
export const translate = async (q, from, to) => (PREVIEW ? claudeSays(trPrompt(q, from, to)) : (await call('POST', '/translate', { q, from, to })).text);
const pile = (list) => { const o = {}; for (const r of list) { const e = (o[r.place] ||= { n: 0, avg: 0, list: [] }); e.avg = (e.avg * e.n + r.stars) / (e.n + 1); e.n++; if (r.text && e.list.length < 5) e.list.push(r); } return o; };
export const reviews = async () => (PREVIEW ? pile(mock.reviews.filter((r) => r.state === 'approved')) : (await call('GET', '/reviews')).reviews);
export const addReview = async (b) => { if (!PREVIEW) return call('POST', '/reviews', b); mock.reviews.push({ ...b, id: mock.reviews.length + 1, state: 'pending' }); };
export const reviewState = async (id, state) => { if (!PREVIEW) return call('POST', '/reviews/state', { id, state }); mock.reviews.find((r) => r.id === id).state = state; };
export const group = (what, b) => call('POST', '/groups/' + what, b);
export const guides = async () => (PREVIEW ? mock.guides : (await call('GET', '/guides')).guides);
export const addGuide = async (b) => { if (!PREVIEW) return call('POST', '/guides', b); if (!b.langs.length || !/^[+\d][\d\s-]{6,}$/.test(b.phone)) throw new Error('bad_input'); mock.newGuides.push({ ...b, langs: b.langs.join(','), price: Number(b.price) || null, id: Date.now() }); };
export const guideState = async (id, state) => { if (!PREVIEW) return call('POST', '/guides/review', { id, state }); const [g] = mock.newGuides.splice(mock.newGuides.findIndex((x) => x.id === id), 1); if (state === 'approved') mock.guides.push(g); };
export const hotels = async () => (PREVIEW ? mock.hotels : (await call('GET', '/hotels')).hotels);
export async function addHotel(b) { if (!PREVIEW) return call('POST', '/hotels', b); if (!b.name || b.name.length < 2 || !/^[+\d][\d\s-]{6,}$/.test(b.phone) || (b.site && !/^https:\/\//.test(b.site))) throw new Error('bad_input'); mock.pending.push({ ...b, id: Date.now(), price_from: Number(b.price_from) || null }); }
// Rooms and bookings. The preview keeps them in memory, with the same rules as the server.
const M = { rooms: mock.hotels.flatMap((h) => [{ id: h.id * 10 + 1, hotel: h.id, name: 'غرفة مزدوجة', guests: 2, price: 1500, count: 3 }, { id: h.id * 10 + 2, hotel: h.id, name: 'غرفة عائلية', guests: 4, price: 2600, count: 1 }]), books: [] };
if (PREVIEW) for (const h of mock.hotels) { h.rooms = 2; h.price_from = 1500; }
const fails = (ok, code = 'bad_input') => { if (!ok) throw new Error(code); }, mheld = (id, not) => M.books.filter((b) => b.room === id && b.id !== not);
export const rooms = async (b) => { if (!PREVIEW) return call('POST', '/hotels/rooms', b); const n = nights(b.from, b.to); fails(n >= 1 && n <= 30, 'bad_dates'); return { nights: n, rooms: M.rooms.filter((r) => r.hotel === b.hotel).map((r) => ({ ...r, free: free(r.count, mheld(r.id), b.from, b.to) })) }; };
export const book = async (b) => { if (!PREVIEW) return call('POST', '/bookings', b); fails(/^[+\d][\d\s-]{6,}$/.test(b.phone)); const r = M.rooms.find((x) => x.id === b.room), n = nights(b.from, b.to); fails(free(r.count, mheld(r.id), b.from, b.to) > 0, 'full'); const v = { ...b, id: Date.now(), ref: 'demo-' + Date.now(), qty: 1, hotelId: r.hotel, total: r.price * n, state: 'pending' }; M.books.unshift(v); return { ref: v.ref, total: v.total, nights: n }; };
export const myBookings = async (refs) => { if (!PREVIEW) return (await call('POST', '/bookings/mine', { refs })).bookings; return refs.map((ref) => { const b = M.books.find((x) => x.ref === ref); return b ? { ...b, hotel: mock.hotels.find((h) => h.id === b.hotelId).name, room: M.rooms.find((r) => r.id === b.room)?.name, phone: '' } : { ref, state: 'gone' }; }); };
export const cancelBooking = async (ref) => { if (!PREVIEW) return call('POST', '/bookings/cancel', { ref }); M.books.find((x) => x.ref === ref).state = 'cancelled'; };
export const myHotel = async () => (PREVIEW ? mock.hotels.map((h) => ({ id: h.id, name: h.name, state: 'approved', rooms: M.rooms.filter((r) => r.hotel === h.id), bookings: M.books.filter((b) => b.hotelId === h.id && b.state !== 'cancelled') })) : (await call('GET', '/myhotel')).hotels);
export const saveRoom = async (b) => { if (!PREVIEW) return call('POST', '/myhotel/room', b); fails(b.name.length > 1 && [b.price, b.guests, b.count].every((x) => Number.isInteger(x) && x > 0)); const r = M.rooms.find((x) => x.id === b.id); if (r) Object.assign(r, b, { hotel: r.hotel }); else M.rooms.push({ ...b, id: Date.now() }); };
export const delRoom = async (b) => { if (!PREVIEW) return call('POST', '/myhotel/room/delete', b); M.rooms.splice(M.rooms.findIndex((r) => r.id === b.id), 1); };
export const setBooking = async (b) => { if (!PREVIEW) return call('POST', '/myhotel/booking', b); const x = M.books.find((y) => y.id === b.id), r = M.rooms.find((y) => y.id === x.room); fails(b.state !== 'confirmed' || (r && free(r.count, mheld(r.id, x.id), x.from, x.to) > 0), 'full'); x.state = b.state; };
export const blockRoom = async (b) => { if (!PREVIEW) return call('POST', '/myhotel/block', b); const r = M.rooms.find((x) => x.id === b.room), n = free(r.count, mheld(r.id), b.from, b.to); fails(n > 0, 'full'); M.books.push({ id: Date.now(), room: r.id, hotelId: b.hotel, from: b.from, to: b.to, qty: n, state: 'blocked' }); };
export async function stats() {
  if (!PREVIEW) return call('GET', '/stats');
  const m = new Map(); for (const c of mock.claims) { const k = c.place + '|' + c.kind; m.set(k, (m.get(k) || 0) + 1); }
  return { claims: [...m].map(([k, n]) => ({ place: k.split('|')[0], kind: k.split('|')[1], n })).sort((a, b) => b.n - a.n), pending: mock.pending, guides: mock.newGuides, reviews: mock.reviews.filter((r) => r.state === 'pending') };
}
export async function review(id, state) { if (!PREVIEW) return call('POST', '/hotels/review', { id, state }); const i = mock.pending.findIndex((h) => h.id === id), [h] = mock.pending.splice(i, 1); if (state === 'approved') mock.hotels.push(h); }
export const auth = { me: async () => (PREVIEW ? { role: 'editor' } : (await call('GET', '/me')).user), login: (b) => call('POST', '/login', b), register: (b) => call('POST', '/register', b), forgot: (b) => call('POST', '/forgot', b), reset: (b) => call('POST', '/reset', b), verify: (token) => call('POST', '/verify', { token }), sendVerify: (lang) => call('POST', '/verify/send', { lang }), logout: () => call('POST', '/logout'), remove: () => call('DELETE', '/me'), staff: (b) => call('POST', '/staff', b), getPlan: () => call('GET', '/plan'), putPlan: (plan) => call('PUT', '/plan', { plan }) };
