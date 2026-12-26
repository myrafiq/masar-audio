// Booking a hotel room, the hotel's own desk, walks that speak by location, events and Egyptian phrases.
import { byId } from './core.js';
import { GOVS } from './data.js';
import { ICON, chev, stamp } from './art.js';
import { nights } from './stay.js';
import { EVENTS, upcoming, during } from './events.js';
import { WALKS, metres, arrived, walkLen } from './walks.js';
import { PHRASES } from './phrases.js';
import { PACKS, TIERS, LEGS, LEG_SRC, COST_READ, packCost, packDays } from './packs.js';
import { schedule } from './core.js';
import { RATE } from './food.js';
import * as api from './api.js';

export function trips({ S, t, esc, nm, rtl, render, go, toast, oops, hush, narrate, voice, player, loginForm, setPlan, ptype }) {
  const i = () => (rtl() ? 0 : 1), name = (o) => esc(rtl() ? o.ar : o.en), gov = (id) => GOVS.find((g) => g.id === id);
  const back = (h) => `<a class="round" href="#${h}" aria-label="${t('back')}">${chev(rtl())}</a>`;
  const link = (u, k = 'srcAny') => `<a href="${esc(/^https:\/\//.test(u) ? u : '')}" target="_blank" rel="noopener">${t(k)}</a>`;
  const egp = (n) => `${Number(n).toLocaleString('en')} ${rtl() ? 'جنيه' : 'EGP'}`;
  const day = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(d + 'T12:00:00Z').toLocaleDateString(rtl() ? 'ar-EG-u-nu-latn' : S.lang, { ...o, timeZone: 'UTC' });
  const plus = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10), today = () => api.now().date;
  const state = (s) => `<span class="pill p-${{ confirmed: 'open', declined: 'closed', cancelled: 'closed', gone: 'closed' }[s] || 'unsure'}">${t('bk_' + s)}</span>`;
  const box = 'class="card col" style="background:var(--mist);gap:8px"';

  /* a hotel's rooms for the chosen nights */
  function stayView(id) {
    const h = S.hotels?.find((x) => x.id === Number(id)); if (!S.hotels) { api.hotels().then((l) => { S.hotels = l; render(); }).catch(oops); return `<div class="pad">${back('hotels')}<p>${t('wait')}</p></div>`; } if (!h) return `<div class="pad">${back('hotels')}<p>${t('bk_gone')}</p></div>`;
    if (S.stay?.id !== h.id) S.stay = { id: h.id, from: S.stay?.from || plus(today(), 1), to: S.stay?.to || plus(today(), 3) }; const T = S.stay, room = T.rooms?.find((r) => r.id === T.room);
    return `<div class="pad">${back('hotels-' + h.gov)}<div class="col" style="gap:4px"><h1>${esc(h.name)}</h1><span class="small">${esc(gov(h.gov)[rtl() ? 'ar' : 'en'])} · ${t('inOut')} <bdi dir="ltr">${esc(h.checkin)} / ${esc(h.checkout)}</bdi></span>${h.demo ? `<span class="flag" style="width:max-content">${t('demoTag')}</span>` : ''}</div>
    <form id="stayf" class="col" style="gap:14px"><div class="row"><label class="field grow">${t('bkIn')}<input type="date" name="from" value="${T.from}" min="${today()}" required></label><label class="field grow">${t('bkOut')}<input type="date" name="to" value="${T.to}" min="${plus(today(), 1)}" required></label></div><button class="btn">${t('bkFind')}</button></form>
    ${T.rooms ? `<h2>${t('bkRooms')}</h2>${T.rooms.length ? T.rooms.map((r) => `<div class="eat" style="gap:6px"><div class="row between"><b style="font-size:1.1rem">${esc(r.name)}</b><b>${egp(r.price)}</b></div><span class="small">${t('bkUpTo')} ${r.guests} · ${t('bkNight')} · ${r.free ? `${t('bkLeft')} ${r.free}` : t('bkFull')}</span>${r.free ? `<button class="chip" style="align-self:flex-start" data-act="bkRoom" data-v="${r.id}" aria-pressed="${T.room === r.id}">${t('bkPick')}</button>` : ''}</div>`).join('') : `<p>${t('bkNone')}</p>`}` : ''}
    ${room ? `<form id="bookf" class="col" style="gap:14px"><h2>${esc(room.name)}</h2><div class="tk"><div><span>${T.nights} ${t('bkNights')}</span><b>${(room.price * T.nights).toLocaleString('en')}</b><span>${rtl() ? 'جنيه' : 'EGP'}</span></div><div>${t('bkPayThere')}</div></div><label class="field">${t('bkName')}<input name="name" required minlength="2" maxlength="80" autocomplete="name"></label><label class="field">${t('bkPhone')}<input name="phone" required inputmode="tel" dir="ltr" maxlength="20" autocomplete="tel" placeholder="+44"></label><label class="field">${t('bkGuests')}<select name="guests">${Array.from({ length: room.guests }, (_, k) => `<option>${k + 1}</option>`).join('')}</select></label><label class="field">${t('bkNote')}<input name="note" maxlength="300"></label><button class="btn sun">${t('bkSend')}</button><p class="small">${t('bkHow')}</p></form>` : ''}
    ${h.demo ? `<p class="small">${t('bkDemo')}</p>` : ''}</div>`;
  }
  const refs = () => api.load('books', []);
  function bookingsView() {
    if (!S.books && refs().length) { S.books = []; api.myBookings(refs()).then((l) => { S.books = l; render(); }).catch(oops); }
    const l = S.books || []; return `<div class="pad">${back('hotels')}<h1>${t('bk1')}</h1>${refs().length ? '' : `<p>${t('bk2')}</p><a class="btn" href="#hotels">${t('hotels')}</a>`}${l.map((b) => `<div ${box}>${b.state === 'gone' ? '' : `<b style="font-size:1.15rem">${esc(b.hotel)}</b><span>${esc(b.room)}</span><span>${day(b.from)} – ${day(b.to)}</span><span>${egp(b.total)}, ${t('bkPayThere')}</span>`}${state(b.state)}${b.phone ? `<b><bdi dir="ltr">${esc(b.phone)}</bdi></b>` : ''}${['pending', 'confirmed'].includes(b.state) ? `<button class="chip" style="align-self:flex-start;background:#fff" data-act="bkCancel" data-v="${esc(b.ref)}">${t(S.sureB === b.ref ? 'bkSure' : 'bkCancel')}</button>` : `<button class="chip" style="align-self:flex-start;background:#fff" data-act="bkForget" data-v="${esc(b.ref)}">${t('bkForget')}</button>`}</div>`).join('')}${l.length ? `<button class="btn quiet" data-act="bkFresh">${t('refresh')}</button><p class="small">${t('bk3')}</p>` : ''}</div>`;
  }

  /* the hotel's own desk */
  function myHotelView() {
    if (!S.user) return `<div class="pad">${back('hotels')}<h1>${t('mh1')}</h1><p>${t('mh2')}</p>${loginForm()}</div>`;
    if (!S.mine) { S.mine = []; api.myHotel().then((l) => { S.mine = l; render(); }).catch(oops); }
    const num = (n, k, v = '') => `<label class="field grow">${t(k)}<input name="${n}" required inputmode="numeric" dir="ltr" maxlength="7" value="${v}"></label>`;
    return `<div class="pad">${back('hotels')}<h1>${t('mh1')}</h1>${S.mine.length ? '' : `<p>${t('mh3')}</p>`}<a class="btn quiet" href="#join">${t('join')}</a>${S.mine.map((h) => { const E = S.room?.hotel === h.id ? S.room : null, r = E?.id ? h.rooms.find((x) => x.id === E.id) : null, rn = (x) => esc(h.rooms.find((y) => y.id === x.room)?.name || '—'), wait = h.bookings.filter((b) => b.state === 'pending'), rest = h.bookings.filter((b) => ['confirmed', 'blocked'].includes(b.state));
      const guest = (b) => `<span>${rn(b)}</span><span>${day(b.from)} – ${day(b.to)}</span>`;
      return `<section class="col" style="gap:16px;border-top:3px solid var(--ink);padding-top:16px"><div class="row between"><h2 style="margin:0">${esc(h.name)}</h2>${h.state === 'approved' ? '' : `<span class="pill p-unsure">${t('mh_' + h.state)}</span>`}</div>
      <h3>${t('mhNew')} (${wait.length})</h3>${wait.map((b) => `<div ${box}><b style="font-size:1.1rem">${esc(b.name)}</b>${guest(b)}<span>${t('bkGuests')}: ${b.guests} · ${egp(b.total)}</span>${b.note ? `<span class="small">${esc(b.note)}</span>` : ''}<a href="tel:${esc(b.phone.replace(/[^+\d]/g, ''))}"><bdi dir="ltr">${esc(b.phone)}</bdi></a><div class="row"><button class="btn" data-act="mhBook" data-v="${b.id}:confirmed">${t('mhYes')}</button><button class="btn quiet" data-act="mhBook" data-v="${b.id}:declined">${t('mhNo')}</button></div></div>`).join('') || `<p class="small">${t('mhNone')}</p>`}
      ${rest.length ? `<h3>${t('mhBusy')}</h3>${rest.map((b) => `<div class="eat"><div class="row between"><b>${b.state === 'blocked' ? t('mhShut') : esc(b.name || '')}</b>${b.state === 'blocked' ? '' : `<a href="tel:${esc((b.phone || '').replace(/[^+\d]/g, ''))}"><bdi dir="ltr">${esc(b.phone || '')}</bdi></a>`}</div>${guest(b)}<button class="chip" style="align-self:flex-start" data-act="mhBook" data-v="${b.id}:declined">${t(S.sureB === b.id ? 'bkSure' : b.state === 'blocked' ? 'mhOpen' : 'bkCancel')}</button></div>`).join('')}` : ''}
      <h3>${t('bkRooms')}</h3><div>${h.rooms.map((x) => `<div class="eat"><div class="row between"><b>${esc(x.name)}</b><b>${egp(x.price)}</b></div><span class="small">${t('bkUpTo')} ${x.guests} · ${x.count} ${t('mhSame')}</span><div class="chips"><button class="chip" data-act="mhRoom" data-v="${h.id}:${x.id}">${t('mhEdit')}</button><button class="chip" data-act="mhDel" data-v="${h.id}:${x.id}">${t(S.sureB === 'r' + x.id ? 'bkSure' : 'mhDel')}</button></div></div>`).join('')}</div>
      ${E ? `<form id="roomf" class="col" style="gap:12px"><label class="field">${t('mhName')}<input name="name" required minlength="2" maxlength="60" value="${esc(r?.name || '')}"></label><div class="row">${num('price', 'mhPrice', r?.price)}${num('guests', 'mhGuests', r?.guests || 2)}</div>${num('count', 'mhCount', r?.count || 1)}<button class="btn sun">${t('mhSave')}</button></form>` : `<button class="btn quiet" data-act="mhRoom" data-v="${h.id}:0">${t('mhAdd')}</button>`}
      ${h.rooms.length ? `<h3>${t('mhShutT')}</h3><p class="small">${t('mhShutD')}</p><form class="blockf col" data-h="${h.id}" style="gap:12px"><label class="field">${t('mhName')}<select name="room">${h.rooms.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label><div class="row"><label class="field grow">${t('bkIn')}<input type="date" name="from" min="${today()}" required></label><label class="field grow">${t('bkOut')}<input type="date" name="to" min="${plus(today(), 1)}" required></label></div><button class="btn quiet">${t('mhShutB')}</button></form>` : ''}</section>`; }).join('')}${S.mine.length ? `<button class="btn quiet" data-act="mhFresh">${t('refresh')}</button>` : ''}</div>`;
  }

  /* walks */
  // A blob, because the server's security policy refuses data: sounds.
  const SILENCE = URL.createObjectURL(new Blob([Uint8Array.from(atob('UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='), (c) => c.charCodeAt(0))], { type: 'audio/wav' }));
  let W = null; // the walk that is running: { id, told, now, me, watch, lock, sim }
  const stopsOf = (w) => w.stops.map((id) => byId.get(id));
  const dist = (m) => (m >= 950 ? `${(m / 1000).toFixed(1)} ${t('wkKm')}` : `${Math.round(m / 10) * 10} ${t('metre')}`);
  function tell(p) { W.told.push(p.id); W.now = p.id; hush(); const mine = W; const done = () => { voice.on = false; if (W === mine) { W.now = null; look(); draw(); } }; if (!narrate(p.id, S.lang, null, done)) done(); draw(); navigator.vibrate?.(120); }
  const look = () => { if (!W || W.now) return; const p = arrived(stopsOf(W.w), W.me, W.told); if (p) tell(p); };
  const draw = () => { if (location.hash === '#walk-' + W?.id) render(); };
  const awake = async () => { try { if (W && document.visibilityState === 'visible') W.lock = await navigator.wakeLock?.request('screen'); } catch { /* the screen setting stays the phone's own */ } };
  document.addEventListener('visibilitychange', () => { if (W?.watch != null) awake(); });
  function end() { if (!W) return; if (W.watch != null) navigator.geolocation.clearWatch(W.watch); clearInterval(W.sim); W.lock?.release?.().catch(() => {}); W = null; hush(); }
  addEventListener('hashchange', () => { if (W && location.hash !== '#walk-' + W.id) end(); });
  const begin = (id) => { end(); hush(); W = { id, w: WALKS.find((x) => x.id === id), told: [], now: null, me: null }; player.src = SILENCE; player.play().catch(() => {}); }; // the tap that starts the walk is what lets the phone play the later stories by itself
  const act = {
    wkGo: (id) => { if (!navigator.geolocation) return toast(t('wkNo')); begin(id); const mine = W; W.watch = navigator.geolocation.watchPosition((p) => { if (W !== mine) return; const first = !W.me; W.me = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy }; look(); if (first || Date.now() - (W.at || 0) > 3000) { W.at = Date.now(); draw(); } }, (e) => { if (W === mine && e.code === 1) { end(); toast(t('wkNo')); render(); } }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 }); awake(); render(); },
    wkSim: (id) => { begin(id); const s = stopsOf(W.w); let k = 0; const mine = W; const step = () => { if (W !== mine) return; if (W.now) return; if (k >= s.length) return clearInterval(W.sim); const p = s[k++]; W.me = { lat: p.lat, lon: p.lon, acc: 5 }; look(); draw(); }; W.sim = setInterval(step, 1500); render(); },
    wkEnd: () => { end(); render(); }, wkNext: () => { hush(); if (W) { W.now = null; draw(); } },
    wkSay: (v) => { if (W) { if (!W.told.includes(v)) tell(byId.get(v)); else { W.told = W.told.filter((x) => x !== v); tell(byId.get(v)); } return; } if (voice.on && S.wkSaid === v) { S.wkSaid = null; hush(); return render(); } hush(); S.wkSaid = v; narrate(v, S.lang, null, () => { voice.on = false; S.wkSaid = null; render(); }); render(); }
  };
  function chart(stops) { // the stops where they really are, north up
    const la = stops.map((p) => p.lat), lo = stops.map((p) => p.lon), c = Math.cos(la[0] * Math.PI / 180), w = Math.max((Math.max(...lo) - Math.min(...lo)) * c, 0.002), h = Math.max(Math.max(...la) - Math.min(...la), 0.002), k = Math.min(290 / w, 300 / h), H = Math.round(h * k) + 70, x0 = (350 - (Math.max(...lo) - Math.min(...lo)) * c * k) / 2, xy = (p) => [x0 + (p.lon - Math.min(...lo)) * c * k, 35 + (Math.max(...la) - p.lat) * k], pts = stops.map(xy);
    const me = W?.me && metres(W.me, stops[0]) < 5000 ? xy(W.me) : null, on = me && me[0] > 0 && me[0] < 350 && me[1] > 0 && me[1] < H;
    return `<svg viewBox="0 0 350 ${H}" style="width:100%;background:var(--stock);border:1px solid var(--line);border-radius:12px" role="img" aria-label="${t('wkMap')}"><polyline points="${pts.map((p) => p.map((n) => n.toFixed(1)).join()).join(' ')}" fill="none" stroke="#B5431F" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="1 11"/>${pts.map(([x, y], n) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="${W?.now === stops[n].id ? '#F2C14E' : W?.told.includes(stops[n].id) ? '#0B6B45' : '#0B5C7A'}" stroke="#fff" stroke-width="2"/><text x="${x.toFixed(1)}" y="${(y + 5.5).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="700" fill="${W?.now === stops[n].id ? '#10232B' : '#fff'}">${n + 1}</text>`).join('')}${on ? `<circle cx="${me[0].toFixed(1)}" cy="${me[1].toFixed(1)}" r="22" fill="#1B6FE0" opacity=".25"/><circle cx="${me[0].toFixed(1)}" cy="${me[1].toFixed(1)}" r="8" fill="#1B6FE0" stroke="#fff" stroke-width="3"/>` : ''}</svg>`;
  }
  function walkView(id) {
    const w = WALKS.find((x) => x.id === id); if (!w) return `<div class="pad">${back('more')}<h1>${t('wk1')}</h1><p>${t('wk2')}</p><div>${WALKS.map((x) => `<a class="eat" href="#walk-${x.id}" style="text-decoration:none;flex-direction:row;align-items:center;gap:16px"><span style="flex:none;width:64px">${stamp(x.g)}</span><span class="col" style="gap:2px"><b style="font-size:1.15rem">${name(x)}</b><span class="small">${esc(gov(x.g)[rtl() ? 'ar' : 'en'])} · ${x.stops.length} ${t('wkStops')} · ${dist(walkLen(stopsOf(x)))}</span></span></a>`).join('')}</div><p class="small">${t('wk3')}</p></div>`;
    const on = W?.id === id, s = stopsOf(w), next = on && s.find((p) => !W.told.includes(p.id)), now = on && W.now && byId.get(W.now), dir = `https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${s.at(-1).lat},${s.at(-1).lon}&waypoints=${encodeURIComponent(s.slice(0, -1).map((p) => `${p.lat},${p.lon}`).join('|'))}`;
    return `<div class="pad">${back('walk')}<div class="col" style="gap:4px"><h1>${name(w)}</h1><span class="small">${s.length} ${t('wkStops')} · ${dist(walkLen(s))}</span></div>
    ${on ? `<div class="card col" role="status" style="background:${now ? 'var(--sun)' : 'var(--mist)'};gap:8px"><b style="font-size:1.15rem">${now ? `${t('wkHere')} ${esc(nm(now))}` : !next ? t('wkDone') : W.me ? `${t('wkNext')} ${esc(nm(next))}` : t('wkFind')}</b>${!now && next && W.me ? `<span>${dist(metres(W.me, next))}${W.me.acc > 80 ? ` · ${t('wkWeak')}` : ''}</span>` : ''}${W.sim ? `<span class="small">${t('wkSimOn')}</span>` : ''}<div class="row">${now ? `<button class="btn quiet" style="background:#fff" data-act="wkNext">${t('stop')}</button>` : ''}<button class="btn quiet" style="background:#fff" data-act="wkEnd">${t('wkEnd')}</button></div></div>` : `<p>${t('wk4')}</p>${api.PREVIEW ? `<button class="btn sun" data-act="wkSim" data-v="${id}">${t('wkSim')}</button><p class="small">${t('wkPrev')}</p>` : `<button class="btn sun" data-act="wkGo" data-v="${id}">${t('wkGo')}</button>`}`}
    ${chart(s)}<div>${s.map((p, n) => `<div class="eat" style="flex-direction:row;align-items:center;gap:14px"><b style="flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff;background:${on && W.told.includes(p.id) ? 'var(--green)' : 'var(--teal)'}">${n + 1}</b><a class="col grow" href="#p-${p.id}" style="gap:0;text-decoration:none"><b>${esc(nm(p))}</b>${on && W.me ? `<span class="small">${dist(metres(W.me, p))}</span>` : ''}</a><button class="round" style="background:var(--mist)" data-act="wkSay" data-v="${p.id}" aria-label="${t('listen')} ${esc(nm(p))}">${S.wkSaid === p.id || (on && W.now === p.id) ? ICON.stop : ICON.play}</button></div>`).join('')}</div>
    <a class="btn quiet" href="${dir}" target="_blank" rel="noopener">${t('wkWay')}</a><p class="small">${t('wk5')}</p></div>`;
  }

  /* ready trips */
  const K = () => (S.pk ||= { cur: 'USD', tier: 'mid', rate: null }), usd = () => K().rate || RATE.USD;
  const cash = (n) => { const c = K().cur, v = c === 'EGP' ? n * usd() : c === 'SAR' ? n * 3.75 : n, r = v >= 1000 ? Math.round(v / 50) * 50 : v >= 100 ? Math.round(v / 5) * 5 : Math.round(v); return r.toLocaleString('en'); };
  const unit = () => ({ USD: rtl() ? 'دولار' : 'USD', SAR: rtl() ? 'ريال' : 'SAR', EGP: rtl() ? 'جنيه' : 'EGP' })[K().cur];
  const span = ([a, b]) => (cash(a) === cash(b) ? `${cash(a)} ${unit()}` : rtl() ? `من ${cash(a)} لـ${cash(b)} ${unit()}` : `${cash(a)} – ${cash(b)} ${unit()}`);
  const tiers = () => `<div class="chips" role="group" aria-label="${t('pkTier')}">${Object.keys(TIERS).map((k) => `<button class="chip" data-act="pkTier" data-v="${k}" aria-pressed="${K().tier === k}">${t('pk_' + k)}</button>`).join('')}</div>`, coins = () => `<div class="chips" role="group" aria-label="${t('bu4')}">${['USD', 'SAR', 'EGP'].map((k) => `<button class="chip" data-act="pkCur" data-v="${k}" aria-pressed="${K().cur === k}">${{ USD: '$', SAR: rtl() ? 'ريال' : 'SAR', EGP: rtl() ? 'جنيه' : 'EGP' }[k]}</button>`).join('')}</div>`;
  const place = (g) => esc(gov(g)[rtl() ? 'ar' : 'en']);
  function packView(id) {
    const p = PACKS.find((x) => x.id === id), k = ptype(); if (!p) return `<div class="pad">${back('more')}<h1>${t('n_pk')}</h1><p>${t('pk1')}</p>${tiers()}${coins()}<div>${PACKS.map((x) => { const c = packCost(x, K().tier, k, usd()); return `<a class="eat" href="#pack-${x.id}" style="text-decoration:none;flex-direction:row;align-items:center;gap:16px"><span style="flex:none;width:88px">${stamp(x.g)}</span><span class="col grow" style="gap:2px"><b style="font-size:1.25rem">${name(x)}</b><span>${x.d.length} ${t('pkDays')}</span><b style="color:var(--clay)">${span(c.day)}</b><span class="small">${t('pkPer')}</span></span></a>`; }).join('')}</div><p class="small">${t('pk2')}</p></div>`;
    const c = packCost(p, K().tier, k, usd()), T = TIERS[K().tier], hi = K().tier === 'low' ? 0 : 1, govs = [...new Set(p.d.filter((x) => x[1].length).map((x) => x[0]))];
    return `<div class="pad">${back('pack')}<div style="border-radius:12px;overflow:hidden">${stamp(p.g)}</div><div class="col" style="gap:4px"><h1>${name(p)}</h1><span class="small">${p.d.length} ${t('pkDays')} · ${govs.map(place).join(rtl() ? '، ' : ', ')}</span></div>${tiers()}${coins()}
    <div class="tk"><div><span>${t('pkPer')}</span><b style="font-size:1.9rem">${span(c.day)}</b><span>${t('pkAll')} ${span(c.total)}</span></div><div>${t('pk_' + K().tier)}</div></div><p class="small">${t('pk3')}</p>
    <h2>${t('pkIn')}</h2><div class="facts">${Object.entries(c.lines).filter(([, v]) => v[1] > 0).map(([n, v]) => `<div><span>${t('pkl_' + n)}</span><b>${span(v)}</b></div>`).join('')}</div>${c.missing ? `<p class="small">${t('missing')}: ${c.missing}</p>` : ''}
    <form id="rateK" class="col" style="gap:10px"><label class="field">${t('bu5')} USD<input name="rate" inputmode="decimal" dir="ltr" maxlength="6" value="${usd()}"></label><button class="btn quiet">${t('pkRate')}</button></form>
    <h2>${t('pkDay')}</h2><div>${p.d.map(([g, l], n) => `<div class="eat"><b style="font-size:1.1rem">${t('dayW')} ${n + 1}${rtl() ? '،' : ','} ${place(g)}</b>${l.length ? `<span>${l.map((x) => `<a href="#p-${x}">${esc(nm(byId.get(x)))}</a>`).join(rtl() ? '، ' : ', ')}</span>` : `<span>${t('pkFree')}</span>`}</div>`).join('')}</div>
    ${p.legs.length ? `<h2>${t('pkl_legs')}</h2><div class="facts">${p.legs.map((l) => { const x = LEGS[l], C = { cairo: ['القاهرة', 'Cairo'], luxor: ['الأقصر', 'Luxor'], aswan: ['أسوان', 'Aswan'], hurghada: ['الغردقة', 'Hurghada'] }; return `<div><span>${l.split('-').map((y) => C[y][i()]).join(' – ')}</span><b>${esc(x[rtl() ? 'ar' : 'en'][hi])}</b></div>`; }).join('')}</div>` : ''}
    <h2>${t('pkGo')}</h2><div class="chips">${govs.map((g) => `<button class="chip" data-act="pkPlan" data-v="${p.id}:${g}">${t('pkPut')} ${place(g)}</button>`).join('')}</div><button class="btn sun" data-act="pkShare" data-v="${p.id}">${t('pkShare')}</button><a class="btn quiet" href="#guides-${govs[0]}">${t('n_guides')}</a>
    <p class="small">${t('pk2')} ${link(T.source)} · ${link(LEG_SRC, 'pkl_legs')}<br>${t('arR')} <bdi dir="ltr">${COST_READ.split('-').reverse().join('/')}</bdi></p></div>`;
  }
  Object.assign(act, {
    pkTier: (v) => { K().tier = v; render(); }, pkCur: (v) => { K().cur = v; render(); },
    pkPlan: (v) => { const [id, g] = v.split(':'), p = PACKS.find((x) => x.id === id); setPlan({ gov: g, type: ptype(), budget: 0, days: packDays(p, g).map((l) => ({ zone: byId.get(l[0]).zone, items: schedule(l.map((x) => byId.get(x))) })) }); S.day = 0; S.making = false; toast(t('ok')); go('plan'); },
    pkShare: async (id) => { const url = `${location.origin}${location.pathname}#pack-${id}`; if (api.PREVIEW) return toast(t('shPrev')); try { if (navigator.share) await navigator.share({ title: t('n_pk'), url }); else { await navigator.clipboard.writeText(url); toast(t('shCopied')); } } catch (e) { if (e.name !== 'AbortError') toast(t('err')); } }
  });

  /* events */
  const when = (e) => (e.from ? (e.from === e.to ? day(e.from) : `${day(e.from, { day: 'numeric', month: 'long' })} – ${day(e.to, { day: 'numeric', month: 'long' })}`) : `${t('evUsual')} ${new Date(Date.UTC(2027, e.month - 1, 1)).toLocaleDateString(rtl() ? 'ar-EG' : S.lang, { month: 'long', timeZone: 'UTC' })}`);
  const event = (e) => `<div class="eat" style="gap:6px"><div class="tk" style="margin:0 0 8px"><div><b style="font-size:1.35rem;line-height:1.35">${name(e)}</b><span>${when(e)}${e.from ? ` ${e.from.slice(0, 4)}` : ''}</span></div><div>${e.g ? esc(gov(e.g)[rtl() ? 'ar' : 'en']) : t('evAll')}</div></div><span>${esc(e.at[i()])}</span>${e.from ? '' : `<span class="small">${t('evSoon')}</span>`}<div class="chips">${e.g && e.from && e.from >= today() ? `<button class="chip" data-act="evPlan" data-v="${e.id}">${t('evPlan')}</button>` : ''}${e.place ? `<a class="chip" href="#p-${e.place}">${esc(nm(byId.get(e.place)))}</a>` : ''}</div><span class="small">${link(e.source)}</span></div>`;
  const eventsView = (g) => { const l = upcoming(today()).filter((e) => !gov(g) || e.g === g || !e.g); return `<div class="pad">${back('more')}<h1>${t('n_ev')}</h1><p>${t('ev1')}</p>${g ? `<a class="chip" style="align-self:flex-start" href="#events">${t('evAllB')}</a>` : ''}<div>${l.map(event).join('')}</div><p class="small">${t('ev2')}</p></div>`; };
  act.evPlan = (id) => { const e = EVENTS.find((x) => x.id === id), s = plus(e.from, -1); S.form = { gov: e.g, days: 3, interests: [], type: (S.nat === 'eg' ? 'egyptian' : 'foreign') + (S.stu ? 'Student' : ''), budget: '', start: s < today() ? today() : s }; S.making = true; toast(t('evSet')); go('plan'); };
  const eventNote = (g, from, to = from) => during(g, from, to).map((e) => `<a class="card row between" href="#events-${g}" style="text-decoration:none;background:var(--sun);color:var(--ink)"><span class="col" style="gap:2px"><b>${name(e)}</b><span>${when(e)}</span></span></a>`).join('');
  const govEvents = (g) => { const l = upcoming(today()).filter((e) => e.g === g); return l.length ? `<h2>${t('n_ev')}</h2><div class="facts">${l.slice(0, 4).map((e) => `<div><a href="#events-${g}">${name(e)}</a><b>${when(e)}</b></div>`).join('')}</div>` : ''; };

  /* phrases */
  const phrasesView = () => `<div class="pad">${back('more')}<h1>${t('n_ph')}</h1><p>${t('phr1')}</p>${PHRASES.map((c) => `<h2>${name(c)}</h2><div>${c.l.map(([n, ar, say, en]) => `<div class="eat" style="flex-direction:row;align-items:center;gap:14px"><div class="col grow" style="gap:2px"><b lang="ar" dir="rtl" style="font-size:1.35rem;text-align:start">${esc(ar)}</b>${rtl() ? '' : `<span dir="ltr">${esc(say)}</span>`}<span class="small" lang="en" dir="ltr" style="text-align:${rtl() ? 'end' : 'start'}">${esc(en)}</span></div><button class="round" style="background:var(--sun)" data-act="phrase" data-v="${n}" aria-label="${t('readIt')}: ${esc(ar)}">${ICON.play}</button></div>`).join('')}</div>`).join('')}<p class="small">${t('phr2')}</p></div>`;

  /* official tickets */
  const SHOP = { 'grand-egyptian-museum': 'https://tickets.gem.eg/', 'national-museum-of-egyptian-civilization': 'https://nmec.gov.eg/' };
  const buy = (p) => (p.prices && !p.shut && (p.official || SHOP[p.id]) ? `<a class="btn" href="${SHOP[p.id] || 'https://egymonuments.com/'}" target="_blank" rel="noopener">${t('buy1')}</a><p class="small">${t(SHOP[p.id] ? 'buy3' : 'buy2')}</p>` : '');
  const walkOf = (id) => { const w = WALKS.find((x) => x.stops.includes(id)); return w ? `<a class="btn quiet" href="#walk-${w.id}">${t('wk1')}: ${name(w)}</a>` : ''; };

  const twice = (k) => { if (S.sureB === k) { S.sureB = null; return true; } S.sureB = k; render(); return false; };
  const again = async () => { S.mine = await api.myHotel(); render(); };
  Object.assign(act, {
    bkRoom: (v) => { S.stay.room = Number(v); render(); document.querySelector('#bookf')?.scrollIntoView({ behavior: 'smooth' }); },
    bkCancel: async (v) => { if (!twice(v)) return; try { await api.cancelBooking(v); S.books = null; render(); toast(t('bk_cancelled')); } catch (e) { oops(e); } },
    bkForget: (v) => { api.save('books', refs().filter((x) => x !== v)); S.books = S.books.filter((x) => x.ref !== v); render(); }, bkFresh: () => { S.books = null; render(); },
    mhFresh: () => again().catch(oops), mhRoom: (v) => { const [h, r] = v.split(':').map(Number); S.room = { hotel: h, id: r }; render(); document.querySelector('#roomf')?.scrollIntoView({ block: 'center' }); },
    mhDel: async (v) => { const [h, r] = v.split(':').map(Number); if (!twice('r' + r)) return; try { await api.delRoom({ hotel: h, id: r }); await again(); } catch (e) { oops(e); } },
    mhBook: async (v) => { const [id, s] = v.split(':'), b = S.mine.flatMap((h) => h.bookings).find((x) => x.id === Number(id)); if (b?.state !== 'pending' && !twice(Number(id))) return; try { await api.setBooking({ id: Number(id), state: s }); await again(); toast(t('ok')); } catch (e) { oops(e); } }
  });
  // Returns true when the form belongs to this file.
  function submit(f) {
    const b = Object.fromEntries(new FormData(f)), run = (p) => { p.catch(oops); return true; };
    if (f.id === 'stayf') return run((async () => { if (nights(b.from, b.to) < 1) throw new Error('bad_dates'); const r = await api.rooms({ hotel: S.stay.id, from: b.from, to: b.to }); Object.assign(S.stay, b, r, { room: null }); render(); })());
    if (f.id === 'bookf') return run((async () => { const T = S.stay, r = await api.book({ room: T.room, from: T.from, to: T.to, name: b.name, phone: b.phone.trim(), note: b.note, guests: Number(b.guests) }); api.save('books', [r.ref, ...refs()].slice(0, 20)); S.books = null; S.stay = null; toast(t('bkSent')); go('bookings'); })());
    if (f.id === 'rateK') { const v = Number(b.rate); if (!(v >= 5 && v <= 500)) toast(t('bad_input')); else { K().rate = v; render(); } return true; }
    if (f.id === 'roomf') return run((async () => { await api.saveRoom({ hotel: S.room.hotel, ...(S.room.id && { id: S.room.id }), name: b.name, price: Number(b.price), guests: Number(b.guests), count: Number(b.count) }); S.room = null; await again(); toast(t('ok')); })());
    if (f.classList.contains('blockf')) return run((async () => { if (nights(b.from, b.to) < 1) throw new Error('bad_dates'); await api.blockRoom({ hotel: Number(f.dataset.h), room: Number(b.room), from: b.from, to: b.to }); await again(); toast(t('ok')); })());
    return false;
  }
  return { views: { stay: stayView, bookings: bookingsView, myhotel: myHotelView, walk: walkView, events: eventsView, pack: packView, phrases: phrasesView }, act, submit, buy, walkOf, eventNote, govEvents };
}
