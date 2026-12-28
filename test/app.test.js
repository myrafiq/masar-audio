import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.js';
import { byId, check, makePlan, replan, answer, toMin, packPlan, unpackPlan } from '../public/core.js';
import { STORIES } from '../public/stories.js';
import { INFO } from '../public/info.js';
import { PLACES, GOVS } from '../public/data.js';

const now = { date: '2026-12-25', min: 600 }, citadel = byId.get('saladin-citadel');
test('gate check follows the fixed order', () => {
  const st = (o) => ({ date: now.date, state: 'open', at: '08:30', ...o });
  assert.equal(check(citadel, null, now).answer, 'unsure');
  assert.equal(check(citadel, st(), now).answer, 'open');
  assert.equal(check(citadel, st({ date: '2026-12-24' }), now).answer, 'unsure');
  assert.equal(check(citadel, st(), { ...now, min: 1200 }).answer, 'hours');
  assert.equal(check(citadel, st({ state: 'closed', reason: 'x' }), { ...now, min: 1200 }).answer, 'closed');
  assert.equal(check(byId.get('museum-of-islamic-art'), st(), { ...now, min: toMin('16:10') }).answer, 'hours');
});
test('every governorate gets a sane plan', () => {
  for (const g of GOVS) { const p = makePlan({ gov: g.id, days: 3 }); assert.ok(p.days.length && p.days[0].items.length, g.id); for (const d of p.days) { const ids = d.items.map((i) => byId.get(i.id)); assert.ok(ids.every((x) => x.zone === ids[0].zone)); for (let i = 1; i < d.items.length; i++) assert.ok(d.items[i].t > d.items[i - 1].t); } }
});
test('replanning keeps visited places and never edits the original', () => {
  const p = makePlan({ gov: 'luxor' }), copy = structuredClone(p); p.days[0].items[0].done = copy.days[0].items[0].done = true;
  const victim = p.days[0].items[1].id;
  for (const [r, a] of [['closed', victim], ['late', 120], ['tired'], ['hot']]) { const out = replan(p, 0, r, a, { now }); assert.deepEqual(out.items[0], p.days[0].items[0]); assert.ok(out.changes.length); }
  assert.ok(!replan(p, 0, 'closed', victim, { now }).items.some((i) => i.id === victim)); assert.deepEqual(p, copy);
  assert.equal(replan(p, 0, 'closed', p.days[0].items[0].id, { now }), null);
});
test('the guide answers from the record or says it cannot', () => {
  assert.equal(answer('احكيلي عن شجرة مريم', null, STORIES, 'ar').place, 'mary-tree'); assert.equal(answer('تذكرة الكرنك بكام؟', null, STORIES, 'ar').kind, 'price');
  assert.equal(answer('hello', null, STORIES, 'en').kind, 'unknown'); assert.equal(PLACES.length, 281);
  for (const p of PLACES) for (const l of ['ar', 'en']) assert.ok(INFO[p.id][l].every((x) => x.length > 10), p.id);
  assert.match(answer('احكيلي عن معبد دندرة', null, STORIES, 'ar').text, /حتحور/);
});
test('API: roles, sessions, claims and hotels', async (t) => {
  const s = await createApp({ DB_FILE: ':memory:', ADMIN_EMAIL: 'boss@test.local', ADMIN_PASSWORD: 'correct-horse-1', DEMO_CLOCK: '10:00', ANTHROPIC_API_KEY: '' });
  await new Promise((r) => s.listen(0, r)); t.after(() => { s.closeAllConnections(); s.close(); });
  const base = `http://localhost:${s.address().port}`;
  const call = async (m, p, b, c, h = {}) => { const r = await fetch(base + p, { method: m, headers: { ...(m !== 'GET' && { 'content-type': 'application/json' }), ...(c && { cookie: c }), ...h }, body: m === 'GET' ? undefined : JSON.stringify(b || {}) }); return { code: r.status, body: await r.json(), cookie: r.headers.get('set-cookie')?.split(';')[0], raw: r.headers.get('set-cookie') }; };
  const gate = { place: 'saladin-citadel', state: 'open' };
  assert.equal((await call('POST', '/api/gate', gate)).code, 401);
  const v = await call('POST', '/api/register', { email: 'a@b.co', password: 'long-enough-1' }); assert.equal(v.code, 200); assert.match(v.raw, /HttpOnly; SameSite=Strict/);
  assert.equal((await call('POST', '/api/gate', gate, v.cookie)).code, 403); assert.equal((await call('GET', '/api/stats', null, v.cookie)).code, 403);
  assert.equal((await call('POST', '/api/login', { email: 'a@b.co', password: 'nope' })).code, 401);
  const e = await call('POST', '/api/login', { email: 'boss@test.local', password: 'correct-horse-1' }); assert.equal(e.code, 200);
  assert.equal((await call('POST', '/api/staff', { email: 'g@b.co', password: 'gate-pass-123', place: 'saladin-citadel' }, e.cookie)).code, 200);
  const g = await call('POST', '/api/login', { email: 'g@b.co', password: 'gate-pass-123' });
  assert.equal((await call('POST', '/api/gate', { ...gate, place: 'luxor-temple' }, g.cookie)).code, 403);
  assert.equal((await call('POST', '/api/claims', { place: gate.place, kind: 'closed' })).body.result.answer, 'unsure');
  assert.equal((await call('POST', '/api/gate', gate, g.cookie)).code, 200);
  assert.equal((await call('POST', '/api/claims', { place: gate.place, kind: 'closed' })).body.result.answer, 'open');
  assert.equal((await call('POST', '/api/gate', { ...gate, state: 'closed' }, g.cookie)).code, 400);
  assert.equal((await call('POST', '/api/gate', { ...gate, state: 'closed', reason: 'صيانة' }, g.cookie)).code, 200);
  assert.equal((await call('POST', '/api/claims', { place: gate.place, kind: 'closed' })).body.result.answer, 'closed');
  assert.equal((await call('POST', '/api/gate', gate, g.cookie, { origin: 'https://evil.example' })).code, 403);
  const plan = makePlan({ gov: 'aswan' }); assert.equal((await call('PUT', '/api/plan', { plan }, v.cookie)).code, 200); assert.deepEqual((await call('GET', '/api/plan', null, v.cookie)).body.plan, JSON.parse(JSON.stringify(plan)));
  assert.equal((await call('POST', '/api/hotels', { gov: 'luxor', name: 'Test', phone: '0100000000', site: 'javascript:alert(1)', licence: 'L-1', checkin: '14:00', checkout: '12:00' }, g.cookie)).code, 400);
  assert.equal((await call('POST', '/api/hotels', { gov: 'luxor', name: 'Test', phone: '0100000000', checkin: '14:00', checkout: '12:00', price_from: 900 })).code, 401);
  assert.equal((await call('POST', '/api/hotels', { gov: 'luxor', name: 'Test', phone: '0100000000', checkin: '14:00', checkout: '12:00', price_from: 900 }, g.cookie)).code, 400); // no licence
  assert.equal((await call('POST', '/api/hotels', { gov: 'luxor', name: 'Test', phone: '0100000000', checkin: '14:00', checkout: '12:00', price_from: 900, licence: 'L-1' }, g.cookie)).code, 200);
  assert.ok(!(await call('GET', '/api/hotels')).body.hotels.some((h) => h.name === 'Test'));
  const st = (await call('GET', '/api/stats', null, e.cookie)).body; assert.equal(st.pending.length, 1); assert.equal(st.claims[0].n, 3);
  await call('POST', '/api/hotels/review', { id: st.pending[0].id, state: 'approved' }, e.cookie); assert.ok((await call('GET', '/api/hotels')).body.hotels.some((h) => h.name === 'Test'));
  assert.equal((await call('DELETE', '/api/me', {}, v.cookie)).code, 200); assert.equal((await call('GET', '/api/plan', null, v.cookie)).code, 401);
  assert.equal((await fetch(base + '/..%2fserver.js')).status, 404); assert.equal((await fetch(base + '/api/nope')).status, 404);
  let last; for (let i = 0; i < 9; i++) last = await call('POST', '/api/login', { email: 'x@y.co', password: 'bad' }); assert.equal(last.code, 429);
});

test('reviews wait for the editor, groups need their code, AI features say when there is no key', async () => {
  const server = await createApp({ DB_FILE: ':memory:', ADMIN_EMAIL: 'a@b.co', ADMIN_PASSWORD: 'long-pass-123', DEMO_CLOCK: '10:00', ANTHROPIC_API_KEY: '' });
  await new Promise((ok) => server.listen(0, ok)); const url = `http://localhost:${server.address().port}`; let sid = '';
  const call = async (m, p, b) => { const r = await fetch(url + '/api' + p, { method: m, headers: { 'content-type': 'application/json', cookie: sid }, body: b && JSON.stringify(b) }); return { status: r.status, cookie: r.headers.get('set-cookie'), ...(await r.json()) }; };
  assert.equal((await call('POST', '/reviews', { place: 'karnak-temples', stars: 6 })).status, 400);
  assert.equal((await call('POST', '/reviews', { place: 'karnak-temples', stars: 5, text: 'جميل' })).status, 200);
  assert.deepEqual((await call('GET', '/reviews')).reviews, {}); assert.equal((await call('POST', '/reviews/state', { id: 1, state: 'approved' })).status, 401);
  sid = (await call('POST', '/login', { email: 'a@b.co', password: 'long-pass-123' })).cookie.split(';')[0];
  assert.equal((await call('GET', '/stats')).reviews.length, 1); await call('POST', '/reviews/state', { id: 1, state: 'approved' }); assert.equal((await call('GET', '/reviews')).reviews['karnak-temples'].avg, 5); sid = '';
  const a = await call('POST', '/groups/new', { name: 'منى', plan: makePlan({ gov: 'luxor' }) }), b = await call('POST', '/groups/join', { code: a.code, name: 'Tom' });
  assert.match(a.code, /^[A-Z2-9]{6}$/); assert.equal((await call('POST', '/groups/sync', { code: 'ZZZZZZ', token: b.token })).status, 404);
  await call('POST', '/groups/sync', { code: a.code, token: b.token, loc: { lat: 25.7, lon: 32.6 } }); const m = await call('POST', '/groups/sync', { code: a.code, token: a.token });
  assert.deepEqual(m.members.map((x) => x.name), ['منى', 'Tom']); assert.equal(m.members[1].loc.lat, 25.7); assert.equal(m.plan.gov, 'luxor');
  assert.equal((await call('POST', '/groups/sync', { code: a.code, token: b.token, loc: null })).members[1].loc, null);
  await call('POST', '/groups/leave', { code: a.code, token: b.token }); assert.equal((await call('POST', '/groups/sync', { code: a.code, token: b.token })).status, 404);
  assert.equal((await call('POST', '/translate', { q: 'hello', from: 'en', to: 'ar' })).error, 'no_ai'); assert.equal((await call('POST', '/see', { image: 'x', lang: 'ar' })).status, 400);
  server.closeAllConnections?.(); server.close();
});
test('museums with a midday break and weekly days off', () => {
  const m = byId.get('luxor-museum'), s = byId.get('st-catherines-monastery');
  assert.equal(check(m, null, { date: '2026-12-26', min: 15 * 60 }).answer, 'hours'); assert.equal(check(m, null, { date: '2026-12-26', min: 15 * 60 }).opens, '17:00'); assert.equal(check(m, null, { date: '2026-12-26', min: 18 * 60 }).answer, 'unsure');
  assert.equal(check(s, null, { date: '2026-12-27', min: 600 }).answer, 'closed'); assert.equal(check(s, null, { date: '2026-12-28', min: 600 }).answer, 'unsure');
});

test('Google hours, camera and translation call the right services and never leak the keys', async () => {
  const real = globalThis.fetch, seen = [];
  globalThis.fetch = async (u, o) => { u = String(u); if (u.startsWith('http://localhost')) return real(u, o); seen.push([u, o]); const j = (v) => new Response(JSON.stringify(v), { headers: { 'content-type': 'application/json' } });
    if (u.includes('places:searchText')) return j({ places: [{ id: 'ChIJabcdefghij' }] }); if (u.includes('/places/')) return j({ businessStatus: 'CLOSED_TEMPORARILY', currentOpeningHours: { openNow: false, weekdayDescriptions: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] }, googleMapsUri: 'https://maps.google.com/?cid=1' }); return j({ content: [{ type: 'text', text: ' أهلًا ' }] }); };
  const server = await createApp({ DB_FILE: ':memory:', ADMIN_PASSWORD: 'long-pass-123', GOOGLE_MAPS_KEY: 'gk-secret', ANTHROPIC_API_KEY: 'ak-secret' });
  try {
    await new Promise((ok) => server.listen(0, ok)); const url = `http://localhost:${server.address().port}/api`, post = async (p, b) => (await fetch(url + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })).json();
    const g = await post('/hours', { place: 'karnak-temples', lang: 'ar' }); assert.equal(g.google.status, 'CLOSED_TEMPORARILY'); assert.equal(g.google.today.length, 1);
    await post('/hours', { place: 'karnak-temples', lang: 'ar' }); assert.equal(seen.filter(([u]) => u.includes('searchText')).length, 1);
    assert.equal((await post('/translate', { q: 'hello', from: 'en', to: 'ar' })).text, 'أهلًا'); assert.equal((await post('/see', { image: '/9j/4AAQ', lang: 'ar' })).text, 'أهلًا');
    const img = JSON.parse(seen.at(-1)[1].body).messages[0].content[0]; assert.equal(img.source.media_type, 'image/jpeg'); assert.doesNotMatch(JSON.stringify(g), /secret/);
  } finally { globalThis.fetch = real; server.closeAllConnections?.(); server.close(); }
});

test('hours follow the day of the week, and the day off is announced', () => {
  const esna = byId.get('temple-of-esna'), edfu = byId.get('edfu-temple'), kat = byId.get('st-catherines-monastery');
  assert.equal(check(esna, null, { date: '2026-12-25', min: 18 * 60 }).answer, 'unsure'); assert.equal(check(esna, null, { date: '2026-12-26', min: 18 * 60 }).answer, 'hours'); // Friday late, Saturday not
  assert.equal(check(edfu, null, { date: '2026-12-26', min: 6 * 60 }).opens, '07:00'); assert.equal(check(edfu, null, { date: '2026-12-27', min: 6 * 60 }).answer, 'unsure');
  assert.equal(check(kat, null, { date: '2026-12-27', min: 600 }).dayOff, true); const late = check(byId.get('karnak-temples'), null, { date: '2026-12-25', min: 1200 }); assert.equal(late.over, true); assert.equal(late.opens, '06:00');
  for (const p of PLACES) { assert.ok(p.lat > 21.9 && p.lat < 31.8 && p.lon > 24.6 && p.lon < 37, p.id); assert.ok(!p.prices || (p.source && p.read), p.id); assert.ok(!p.hours || p.source, p.id); }
});
test('a plan travels in a link and comes back the same; broken links are refused', () => {
  const plan = makePlan({ gov: 'luxor', days: 3, type: 'egyptianStudent' }), back = unpackPlan(packPlan(plan)); assert.deepEqual(back.days.map((d) => d.items), plan.days.map((d) => d.items)); assert.equal(back.type, 'egyptianStudent');
  assert.match(packPlan(plan), /^[A-Za-z0-9_.~-]+$/); for (const bad of ['', 'luxor', 'luxor_foreign_', 'nowhere_foreign_540.karnak-temples', 'luxor_foreign_540.<script>', 'luxor_foreign_9999.karnak-temples']) assert.equal(unpackPlan(bad), null, bad);
});
test('forgotten password, email confirmation, and reports shown only from two visitors', async () => {
  const lines = [], log = console.log; console.log = (...a) => lines.push(a.join(' ')); const server = await createApp({ DB_FILE: ':memory:', ADMIN_PASSWORD: 'long-pass-123', DEMO_CLOCK: '10:00', TRUST_PROXY: '1' });
  try {
    await new Promise((ok) => server.listen(0, ok)); const url = `http://localhost:${server.address().port}/api`; let sid = '';
    const post = async (p, b, ip = '1.1.1.1') => { const r = await fetch(url + p, { method: 'POST', headers: { 'content-type': 'application/json', cookie: sid, 'x-forwarded-for': ip }, body: JSON.stringify(b) }); return { status: r.status, set: r.headers.get('set-cookie'), ...(await r.json()) }; }, link = (k) => lines.join(' ').match(new RegExp(`#${k}-([0-9a-f]{64})`, 'g'))?.at(-1).split('-')[1];
    const reg = await post('/register', { email: 'v@x.co', password: 'first-pass-1', lang: 'en' }); assert.equal(reg.user.verified, false); const v = link('verify'); assert.equal((await post('/verify', { token: v })).status, 200); assert.equal((await post('/verify', { token: v })).error, 'bad_link');
    assert.equal((await post('/forgot', { email: 'nobody@x.co' })).status, 200); assert.equal(link('reset'), undefined); await post('/forgot', { email: 'v@x.co' }); const t = link('reset');
    assert.equal((await post('/reset', { token: 'a'.repeat(64), password: 'second-pass-2' })).error, 'bad_link'); assert.equal((await post('/reset', { token: v, password: 'second-pass-2' })).error, 'bad_link');
    const old = reg.set.split(';')[0]; assert.equal((await post('/reset', { token: t, password: 'second-pass-2' })).status, 200); assert.equal((await post('/reset', { token: t, password: 'third-pass-3' })).error, 'bad_link');
    assert.ok(!(await (await fetch(url + '/me', { headers: { cookie: old } })).json()).user); assert.equal((await post('/login', { email: 'v@x.co', password: 'first-pass-1' })).status, 401); assert.equal((await post('/login', { email: 'v@x.co', password: 'second-pass-2' })).user.verified, true);
    const st = async () => (await (await fetch(url + '/status')).json()).reports, c = { place: 'saladin-citadel', kind: 'closed' }; await post('/claims', c); await post('/claims', c); await post('/claims', c); assert.deepEqual(await st(), {}); await post('/claims', c, '2.2.2.2'); assert.deepEqual(await st(), { 'saladin-citadel': { closed: 2 } });
  } finally { console.log = log; server.closeAllConnections?.(); server.close(); }
  const prod = await createApp({ DB_FILE: ':memory:', ADMIN_PASSWORD: 'long-pass-123', NODE_ENV: 'production', RESEND_API_KEY: '', MAIL_FROM: '' }); await new Promise((ok) => prod.listen(0, ok)); const r = await fetch(`http://localhost:${prod.address().port}/api/forgot`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"email":"a@b.co"}' }); assert.equal((await r.json()).error, 'mail_off'); prod.closeAllConnections?.(); prod.close();
});

test('guides: licence stays private, listed only after review; fair prices judge correctly', async (t) => {
  const { FAIR, judge, meter } = await import('../public/fair.js'); const { GOV_MORE } = await import('../public/info.js');
  assert.equal(meter(1), 17); assert.equal(meter(11), 62); assert.equal(judge('taxi', 65, 11).verdict, 'fair'); assert.equal(judge('taxi', 300, 11).verdict, 'over'); assert.equal(judge('taxi', 300, 0), null); assert.equal(judge('camel', 100).verdict, 'low'); assert.equal(judge('guide-day', 1000).verdict, 'low'); assert.equal(judge('guide-day', 9000).verdict, 'min');
  for (const f of FAIR) assert.ok(/^https:/.test(f.source) && f.ar && f.en && f.tip.length === 2, f.id);
  for (const g of GOVS) assert.ok(GOV_MORE[g.id]?.ar.text && GOV_MORE[g.id].en.food, g.id);
  for (const p of PLACES.filter((x) => x.shut)) assert.equal(check(p, null, { date: '2026-12-25', min: 600 }).answer, 'closed');
  const app = await createApp({ DB_FILE: ':memory:', ADMIN_EMAIL: 'a@b.co', ADMIN_PASSWORD: 'long-password-1' }); await new Promise((ok) => app.listen(0, ok)); t.after(() => app.close());
  const url = `http://127.0.0.1:${app.address().port}/api`, call = async (m, p, b, cookie) => { const r = await fetch(url + p, { method: m, headers: { 'content-type': 'application/json', origin: `http://127.0.0.1:${app.address().port}`, ...(cookie && { cookie }) }, ...(b && { body: JSON.stringify(b) }) }); return { code: r.status, cookie: r.headers.get('set-cookie')?.split(';')[0], ...(await r.json()) }; };
  const g = { gov: 'luxor', name: 'Guide Tester', licence: 'L-12345', phone: '01000000000', langs: ['ar', 'en'] };
  assert.equal((await call('POST', '/guides', { ...g, langs: [] })).code, 400); assert.equal((await call('POST', '/guides', { ...g, langs: ['xx'] })).code, 400); assert.equal((await call('POST', '/guides', g)).code, 200);
  assert.ok(!(await call('GET', '/guides')).guides.some((x) => x.name === g.name)); assert.equal((await call('POST', '/guides/review', { id: 4, state: 'approved' })).code, 401); assert.equal((await call('POST', '/reviews', { place: 'mentor-4', stars: 5 })).code, 400);
  const { cookie } = await call('POST', '/login', { email: 'a@b.co', password: 'long-password-1' }); assert.equal((await call('GET', '/stats', null, cookie)).guides[0].licence, 'L-12345');
  assert.equal((await call('POST', '/guides/review', { id: 4, state: 'approved' }, cookie)).code, 200); const out = await call('GET', '/guides'); assert.ok(out.guides.some((x) => x.name === g.name) && !JSON.stringify(out).includes('L-12345')); assert.equal((await call('POST', '/reviews', { place: 'mentor-4', stars: 5 })).code, 200);
});

test('hot days, Ramadan and wheelchair plans', async () => {
  const { ACCESS } = await import('../public/access.js'), { ramadanHours } = await import('../public/seasons.js');
  for (const g of GOVS) for (const d of makePlan({ gov: g.id, days: 3, hot: true, start: '2027-07-04' }).days) { const ids = d.items.map((i) => i.id); assert.equal(new Set(ids).size, ids.length); let end = 0; for (const i of d.items) { const p = byId.get(i.id); assert.ok(i.t >= end, g.id); end = i.t; if (p.io !== 'in') assert.ok(i.t < 660 || i.t >= 960, `${p.id} ${i.t}`); if (p.hours) assert.ok(i.t >= toMin(p.hours.open) && i.t < toMin(p.hours.close), p.id); } }
  assert.ok(makePlan({ gov: 'luxor', hot: true }).days[0].items.length >= 3);
  for (const g of GOVS) for (const d of makePlan({ gov: g.id, days: 4, start: '2027-02-10' }).days) for (const i of d.items) { const h = ramadanHours(byId.get(i.id)); if (h) assert.ok(i.t + 30 <= toMin(h.last || h.close), i.id); }
  const w = makePlan({ gov: 'aswan', wheel: true, days: 3 }); assert.ok(w.days.flatMap((d) => d.items).every((i) => ['easy', 'part'].includes(ACCESS[i.id][0])) && w.days.length); assert.equal(makePlan({ gov: 'minya', wheel: true }).days.length, 0);
  for (const [id, a] of Object.entries(ACCESS)) assert.ok(byId.has(id) && a.length === 4 && /^https:/.test(a[3]), id);
});

test('restaurants name their source, and the budget adds up', async () => {
  const { FOOD, budget } = await import('../public/food.js');
  for (const [g, L] of Object.entries(FOOD)) { assert.ok(GOVS.some((x) => x.id === g), g); for (const r of L) assert.ok(r.ar && r.en && r.what[1] && /^https:/.test(r.source || ''), r.ar); }
  const b = budget({ total: 20000, days: 4, style: 'mid', tickets: 500 }); assert.equal(b.tickets, 2000); assert.equal(b.lo, 5600); assert.equal(b.hi, 9600); assert.equal(b.left, 12400); assert.equal(b.ok, 'yes'); assert.equal(budget({ total: 5000, days: 4, style: 'mid', tickets: 500 }).ok, 'no'); assert.equal(budget({ total: 0, days: 4, style: 'mid', tickets: 0 }), null);
});

test('before you arrive: every way to change money has a caution, and links are https', async () => {
  const A = await import('../public/arrive.js'); assert.equal(A.MONEY.length, 5); assert.equal(A.NETS.length, 4);
  for (const m of A.MONEY) assert.ok(m.best[1] && m.mind[1] && (m.source === null || /^https:/.test(m.source)), m.en);
  for (const u of [A.VISA.portal, A.VISA.source, A.CASH.source, A.SIMS.source, A.TIPS.source, ...A.NETS.map((n) => n.site)]) assert.ok(/^https:/.test(u), u);
});

test('hotels: rooms, requests, no double booking, and nobody else sees the guest', async () => {
  const server = await createApp({ DB_FILE: ':memory:', ADMIN_EMAIL: 'a@b.co', ADMIN_PASSWORD: 'long-pass-123', DEMO_CLOCK: '10:00' });
  await new Promise((ok) => server.listen(0, ok)); const url = `http://localhost:${server.address().port}`;
  const call = async (m, p, b, c) => { const r = await fetch(url + '/api' + p, { method: m, headers: { 'content-type': 'application/json', ...(c && { cookie: c }) }, body: b && JSON.stringify(b) }); return { status: r.status, cookie: r.headers.get('set-cookie')?.split(';')[0], ...(await r.json()) }; };
  const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), H = { gov: 'aswan', name: 'Nile', phone: '0100000000', checkin: '14:00', checkout: '12:00', licence: 'SECRET-9' };
  const own = (await call('POST', '/register', { email: 'own@b.co', password: 'long-enough-1' })).cookie, other = (await call('POST', '/register', { email: 'oth@b.co', password: 'long-enough-1' })).cookie, boss = (await call('POST', '/login', { email: 'a@b.co', password: 'long-pass-123' })).cookie;
  await call('POST', '/hotels', H, own); const h = (await call('GET', '/myhotel', null, own)).hotels[0]; assert.equal(h.state, 'pending');
  assert.equal((await call('GET', '/stats', null, boss)).pending[0].licence, 'SECRET-9');
  assert.equal((await call('POST', '/myhotel/room', { hotel: h.id, name: 'Double', guests: 2, price: 1000, count: 1 }, other)).status, 403);
  assert.equal((await call('POST', '/myhotel/room', { hotel: h.id, name: 'Double', guests: 2, price: -5, count: 1 }, own)).status, 400);
  assert.equal((await call('POST', '/myhotel/room', { hotel: h.id, name: 'Double', guests: 2, price: 1000, count: 1 }, own)).status, 200);
  assert.equal((await call('POST', '/hotels/rooms', { hotel: h.id, from: day(5), to: day(7) })).status, 404, 'not shown before the review');
  await call('POST', '/hotels/review', { id: h.id, state: 'approved' }, boss);
  const list = (await call('GET', '/hotels')).hotels; assert.ok(!JSON.stringify(list).includes('SECRET') && !('owner' in list[0]));
  const r = (await call('POST', '/hotels/rooms', { hotel: h.id, from: day(5), to: day(7) })).rooms[0]; assert.equal(r.free, 1);
  const ask = { room: r.id, from: day(5), to: day(7), guests: 2, name: 'Anna', phone: '+44 20 1234 5678' };
  assert.equal((await call('POST', '/bookings', { ...ask, to: day(5) })).error, 'bad_dates'); assert.equal((await call('POST', '/bookings', { ...ask, from: '2020-01-01' })).error, 'bad_dates'); assert.equal((await call('POST', '/bookings', { ...ask, guests: 3 })).error, 'bad_guests');
  const a = await call('POST', '/bookings', ask), b = await call('POST', '/bookings', { ...ask, name: 'Bob' }); assert.equal(a.total, 2000); assert.equal(a.nights, 2);
  assert.equal((await call('GET', '/myhotel', null, other)).hotels.length, 0); assert.equal((await call('GET', '/myhotel')).status, 401);
  const [x, y] = (await call('GET', '/myhotel', null, own)).hotels[0].bookings.sort((m, n) => m.id - n.id); assert.equal(x.name, 'Anna');
  assert.equal((await call('POST', '/myhotel/booking', { id: x.id, state: 'confirmed' }, other)).status, 404, 'a booking that is not yours looks like one that is not there');
  assert.equal((await call('POST', '/myhotel/booking', { id: x.id, state: 'confirmed' }, own)).status, 200);
  assert.equal((await call('POST', '/myhotel/booking', { id: y.id, state: 'confirmed' }, own)).error, 'full', 'the one room cannot be sold twice');
  assert.equal((await call('POST', '/bookings', ask)).error, 'full'); assert.equal((await call('POST', '/hotels/rooms', { hotel: h.id, from: day(7), to: day(8) })).rooms[0].free, 1, 'the leaving day is free');
  const mine = (await call('POST', '/bookings/mine', { refs: [a.ref, b.ref, 'x'.repeat(24)] })).bookings; assert.deepEqual(mine.map((m) => m.state), ['confirmed', 'pending', 'gone']);
  assert.equal((await call('POST', '/bookings/cancel', { ref: a.ref })).status, 200); assert.equal((await call('POST', '/myhotel/booking', { id: x.id, state: 'confirmed' }, own)).error, 'bad_state');
  assert.equal((await call('POST', '/myhotel/block', { hotel: h.id, room: r.id, from: day(5), to: day(9) }, own)).status, 200); assert.equal((await call('POST', '/hotels/rooms', { hotel: h.id, from: day(8), to: day(9) })).rooms[0].free, 0);
  await call('DELETE', '/me', {}, own); assert.ok(!(await call('GET', '/hotels')).hotels.some((v) => v.id === h.id));
  server.closeAllConnections(); server.close();
});

test('restaurants in every governorate, events, walks, phrases and ready trips point at real things', async () => {
  const { FOOD } = await import('../public/food.js'), { EVENTS, during } = await import('../public/events.js'), { WALKS, arrived, reach } = await import('../public/walks.js'), { PHRASES } = await import('../public/phrases.js'), { PACKS, TIERS, packCost } = await import('../public/packs.js'), { CLIPS } = await import('../public/audio.js'), { schedule } = await import('../public/core.js');
  for (const g of GOVS) assert.ok(FOOD[g.id]?.length >= 2, g.id);
  for (const e of EVENTS) { assert.match(e.source, /^https:/); assert.ok(e.from ? e.from <= e.to : e.month); if (e.place) assert.equal(byId.get(e.place).g, e.g); }
  assert.equal(during('aswan', '2027-02-22', '2027-02-22')[0].id, 'sun-feb'); assert.equal(during('cairo', '2027-02-22', '2027-02-22').length, 0);
  for (const w of WALKS) { const s = w.stops.map((id) => byId.get(id)); s.forEach((p) => { assert.equal(p.g, w.g); assert.ok(CLIPS.ar[p.id] && CLIPS.en[p.id]); });
    const told = []; for (const p of s) { let x; while ((x = arrived(s, { lat: p.lat, lon: p.lon, acc: 10 }, told))) told.push(x.id); } assert.equal(told.length, s.length, w.id); }
  const p = byId.get('luxor-temple'); assert.equal(arrived([p], { lat: p.lat, lon: p.lon, acc: 200 }, []), null, 'a vague position tells nothing'); assert.equal(arrived([p], { lat: p.lat + 0.01, lon: p.lon, acc: 5 }, []), null); assert.ok(reach(p) <= 90);
  const ns = PHRASES.flatMap((c) => c.l.map((l) => l[0])); assert.equal(new Set(ns).size, ns.length); for (const n of ns) assert.ok(CLIPS.ar['ph-' + n], 'ph-' + n);
  for (const k of PACKS) for (const type of ['foreign', 'egyptian']) { const c = Object.keys(TIERS).map((x) => packCost(k, x, type, 54)); assert.ok(c.every((v) => v.day[0] > 0 && v.day[0] < v.day[1]) && c[0].day[1] < c[1].day[1] && c[1].day[1] < c[2].day[1], k.id); }
  for (const k of PACKS) for (const [g, l] of k.d) { l.forEach((id) => assert.equal(byId.get(id).g, g, id)); if (l.length) assert.equal(schedule(l.map((id) => byId.get(id))).length, l.length, k.id + ' ' + l); }
});
