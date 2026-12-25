// Downloads one freely licensed photo per place, with its author and licence, and the exact position, into public/photos/.
// Run: npm run photos     Render runs it by itself at each build. Safe to repeat: what is already there is kept.
import { mkdir, writeFile, readFile, access } from 'node:fs/promises';
import { WIKI } from '../public/photos.js';
const DIR = new URL('../public/photos/', import.meta.url), UA = { 'User-Agent': 'MasarTourismApp/1.0 (student project; one-time photo download)' };
const FREE = /^(CC0|CC BY|CC-BY|Public domain|PD|No restrictions|Attribution)/i, NOT = /NC|ND/;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), plain = (h) => (h || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&quot;/g, "'").replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 90);
const api = async (host, q) => { const r = await fetch(`https://${host}/w/api.php?format=json&formatversion=2&action=query&${new URLSearchParams(q)}`, { headers: UA, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${host} ${r.status}`); return (await r.json()).query || {}; };
await mkdir(DIR, { recursive: true });
const out = await readFile(new URL('index.json', DIR), 'utf8').then(JSON.parse).catch(() => ({})); out.photos ||= {}; out.coords ||= {};
const ids = Object.keys(WIKI), info = {};
for (let i = 0; i < ids.length; i += 40) { // names, positions and main picture, forty articles at a time
  const part = ids.slice(i, i + 40), q = await api('en.wikipedia.org', { titles: part.map((x) => WIKI[x]).join('|'), redirects: 1, prop: 'pageimages|coordinates', piprop: 'name', pilicense: 'free', pilimit: 50, colimit: 'max' });
  const to = Object.fromEntries([...(q.normalized || []), ...(q.redirects || [])].map((r) => [r.from, r.to])), pages = Object.fromEntries((q.pages || []).map((p) => [p.title, p]));
  for (const id of part) { let t = WIKI[id]; for (let n = 0; n < 4 && to[t]; n++) t = to[t]; info[id] = pages[t] || {}; }
  await wait(300);
}
let done = 0, none = 0, failed = 0;
for (const id of ids) {
  const p = info[id], c = p.coordinates?.[0]; if (c && c.lat > 21.5 && c.lat < 32 && c.lon > 24.5 && c.lon < 37.5) out.coords[id] = [Number(c.lat.toFixed(5)), Number(c.lon.toFixed(5))];
  if (out.photos[id] && await access(new URL(id + '.jpg', DIR)).then(() => 1, () => 0)) { done++; continue; }
  if (!p.pageimage) { none++; continue; }
  try {
    const f = (await api('commons.wikimedia.org', { titles: 'File:' + p.pageimage, prop: 'imageinfo', iiprop: 'url|extmetadata|mime', iiurlwidth: 960 })).pages?.[0]?.imageinfo?.[0], m = f?.extmetadata || {}, license = plain(m.LicenseShortName?.value);
    if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(f?.thumburl || '') || f.mime !== 'image/jpeg' || !FREE.test(license) || NOT.test(license)) { none++; continue; }
    const r = await fetch(f.thumburl, { headers: UA, signal: AbortSignal.timeout(30000) }), b = Buffer.from(await r.arrayBuffer()); if (!r.ok || b[0] !== 0xff || b[1] !== 0xd8 || b.length > 1.5e6) throw new Error('image ' + r.status);
    await writeFile(new URL(id + '.jpg', DIR), b);
    const s = await fetch(f.thumburl.replace('/960px-', '/330px-'), { headers: UA, signal: AbortSignal.timeout(30000) }).then(async (x) => (x.ok ? Buffer.from(await x.arrayBuffer()) : b)).catch(() => b); await writeFile(new URL(id + '.s.jpg', DIR), s[0] === 0xff && s[1] === 0xd8 ? s : b); out.photos[id] = { by: plain(m.Artist?.value) || 'Wikimedia Commons', license, page: f.descriptionurl }; done++;
  } catch (e) { failed++; console.warn(id, e.message); }
  await writeFile(new URL('index.json', DIR), JSON.stringify(out)); await wait(250);
}
await writeFile(new URL('index.json', DIR), JSON.stringify(out)); console.log(`photos: ${done}, no free photo: ${none}, failed: ${failed}, exact positions: ${Object.keys(out.coords).length}`);
