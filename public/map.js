// The real map: OpenStreetMap tiles drawn by Leaflet (kept in vendor/, loaded only when the map is opened).
let L = null;
const load = () => (L ? Promise.resolve(L) : new Promise((ok, no) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'vendor/leaflet.css'; document.head.append(c); const s = document.createElement('script'); s.src = 'vendor/leaflet.js'; s.onload = () => ok((L = globalThis.L)); s.onerror = no; document.head.append(s); }));
let map = null;
export async function draw(box, places, { name, exact, open, near, attribution }) {
  await load(); if (!box.isConnected) return; map?.remove(); map = L.map(box, { zoomControl: true, attributionControl: true }); map.attributionControl.setPrefix('');
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
  const pts = []; for (const p of places) { if (!p.lat) continue; pts.push([p.lat, p.lon]); const m = L.circleMarker([p.lat, p.lon], { radius: 10, weight: 4, color: '#B5431F', fillColor: exact(p) ? '#F2C14E' : '#fff', fillOpacity: 1 }).addTo(map); const e = document.createElement('div'), b = document.createElement('b'), a = document.createElement('a'); b.textContent = name(p); a.href = '#p-' + p.id; a.textContent = open; e.append(b, document.createElement('br')); if (!exact(p)) { const s = document.createElement('small'); s.textContent = near; e.append(s, document.createElement('br')); } e.append(a); m.bindPopup(e); if (places.length === 1) m.openPopup(); }
  if (pts.length > 1) map.fitBounds(pts, { padding: [36, 36], maxZoom: 15 }); else if (pts.length) map.setView(pts[0], 15); else map.setView([26.8, 30.8], 6);
}
