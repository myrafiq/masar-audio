// Hotel rooms and nights: the same rules for the server and the browser. A night belongs to the day it starts on.
const D = 864e5, day = (s) => Date.parse(s + 'T12:00:00Z');
export const validDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(day(s)).toISOString().slice(0, 10) === s;
export const nights = (from, to) => (validDay(from) && validDay(to) ? Math.round((day(to) - day(from)) / D) : 0);
export const HOLDS = ['confirmed', 'blocked']; // what takes a room off the market; a request alone does not
// Rooms left on the busiest night of a stay.
export function free(count, bookings, from, to) {
  const n = nights(from, to); if (n < 1) return 0; let most = 0;
  for (let i = 0; i < n; i++) { const d = new Date(day(from) + i * D).toISOString().slice(0, 10); let used = 0; for (const b of bookings) if (HOLDS.includes(b.state) && b.from <= d && b.to > d) used += b.qty || 1; most = Math.max(most, used); }
  return Math.max(0, count - most);
}
