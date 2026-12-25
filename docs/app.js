/* Trip Wallet — a private travel companion.
   Bookings live in a database row that is only returned with the app passcode.
   Open with ?demo=1 to see the app with made-up bookings and no passcode. */
(() => {
'use strict';

// ---------- small helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const enc = encodeURIComponent;
const DEMO = new URLSearchParams(location.search).has('demo');
const LS = { pass: 'tw_pass', data: 'tw_data', my: 'tw_my' };
// Friends' copy (config.js sets local: true): no database at all. Trips are typed in and kept on this device only.
// A config.js that still has the placeholder address also runs this way, so a fresh copy works before any setup.
const LOCAL = !!(window.CFG && (window.CFG.local || /YOUR-PROJECT/.test(window.CFG.url || '')));
// Food rules (no steak, grill, burger or seafood places; no beef, pork, lamb or shellfish dishes). Off with foodRules: false in config.js.
// Hosted copy: trips live in the page's private storage; the page cannot reach weather, map-tile or city-search services.
const HOSTED = !!(window.CFG || {}).claudeStore;
// Supabase copy: bookings can be added, edited and deleted here, and are saved with the passcode (travel_save).
const CLOUD = !LOCAL && !DEMO, EDIT = LOCAL || CLOUD;
const RULES = !LOCAL && (window.CFG || {}).foodRules !== false;

const PATHS = {
  plane: '<path d="M10.5 3.5a1.5 1.5 0 0 1 3 0V9l8 5v2l-8-2.5V19l2 1.5V22l-3.5-1L8.5 22v-1.5l2-1.5v-5.5L2.5 16v-2l8-5z"/>',
  bed: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M12 4v6M2 17h20"/>',
  ship: '<path d="M3 17l1.5 4h15L21 17l-9-3-9 3zM6 15.5V9h12v6.5M9 9V5h6v4M12 14v3"/>',
  pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V20h-5v-5H9v5H4z"/>',
  cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  nav: '<path d="M4 11l16-7-7 16-2-7z"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  sync: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  food: '<path d="M6 3v8a2 2 0 0 0 4 0V3M8 3v18M17 3c-2 2-2 6 0 9v9"/>',
  mail: '<path d="M3 6h18v12H3zM3 7l9 6 9-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.5-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 17.5 18z"/>',
  rain: '<path d="M7 15a4 4 0 0 1-.5-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 17.5 15zM8 18v3M12 18v3M16 18v3"/>',
  car: '<path d="M5 16v-5l2-5h10l2 5v5M3 16h18v2H3zM7 11h10M7 18v1.5M17 18v1.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  lock: '<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  ticket: '<path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4zM14 6v12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
};
const ic = (n, s = 20, w = 1.8) => `<svg class="ic" aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${PATHS[n] || ''}</svg>`;
const RINGS = '<svg class="rings" aria-hidden="true" viewBox="0 0 260 260"><circle cx="130" cy="130" r="128" fill="#DDEEFC"/><circle cx="130" cy="130" r="92" fill="#E9F5FE"/><circle cx="130" cy="130" r="56" fill="#FFEFBD"/></svg>';
const PERF = '<div class="perf" aria-hidden="true"><i></i><b></b><i></i></div>';
const TYPE_ICON = { flight: 'plane', hotel: 'bed', cruise: 'ship', event: 'ticket' };

// ---------- dates (all times are local to the place, read as plain wall-clock times) ----------
const dt = s => { const m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : new Date(NaN); };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dayStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const dayDiff = (a, b) => Math.round((dayStart(a) - dayStart(b)) / 864e5);
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fDay = d => `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`;
const fShort = d => `${d.getDate()} ${MON[d.getMonth()]}`;
const fTime = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const hasTime = s => /T\d\d:\d\d/.test(s || '');
const rel = (d, now) => { const n = dayDiff(d, now); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 1 ? `In ${n} days` : `${-n} days ago`; };

// ---------- state ----------
const state = { data: null, updatedAt: null, open: false, detail: null, search: false, results: [], loc: null, locMsg: '', eatSort: 'rating', veg: false, cuisine: 'all', food: null, place: null, form: null, tab: 'home', trip: null, city: null, guideTab: 'top', offline: false, wx: {} };
const now = () => new Date();

// ---------- data access ----------
async function rpc(fn, body) {
  const r = await fetch(`${window.CFG.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: window.CFG.key }, body: JSON.stringify(body || {}) });
  if (!r.ok) throw new Error('Server answered ' + r.status);
  return r.json();
}

function demoData() {
  const t = dayStart(now()), d = n => iso(addDays(t, n));
  return {
    owner: 'Demo',
    trips: [{
      id: 'demo', name: 'Mediterranean (demo)', start: d(-4), end: d(10),
      stops: [{ city: 'Barcelona', from: d(-4), to: d(1) }, { city: 'Palma de Mallorca', from: d(2), to: d(2) }, { city: 'Marseille', from: d(3), to: d(3) }, { city: 'La Spezia', from: d(4), to: d(4) }, { city: 'Rome', from: d(5), to: d(5) }, { city: 'Naples', from: d(6), to: d(6) }],
      items: [
        { type: 'flight', provider: 'Example Air', title: 'Delhi → Barcelona', start: d(-4) + 'T03:55', flight: 'EX 101', via: 'Doha', refs: ['DEMO01'], city: 'Barcelona' },
        { type: 'hotel', provider: 'Example Hotels', title: 'Harbour View Hotel', start: d(-4), end: d(1), nights: 5, ref: 'DEMO02', detail: '2 adults · 1 room', city: 'Barcelona', lat: 41.3868, lon: 2.1966 },
        { type: 'cruise', provider: 'Example Cruises', title: 'Sea Star', sub: '7-night Western Mediterranean', start: d(1) + 'T17:00', end: d(8) + 'T05:00', nights: 7, ref: 'DEMO03', detail: 'Cabin 8042 · 2 guests', guests: 2, city: 'Barcelona', place: 'Port of Barcelona cruise terminal', lat: 41.3608, lon: 2.18,
          ports: [{ date: d(1), name: 'Barcelona', note: 'Departs 17:00', lat: 41.3608, lon: 2.18 }, { date: d(2), name: 'Palma de Mallorca', note: '08:00 – 16:00', lat: 39.551, lon: 2.638 }, { date: d(3), name: 'Marseille', note: '09:00 – 18:00', lat: 43.2965, lon: 5.3698 }, { date: d(4), name: 'La Spezia', note: '08:30 – 20:00', lat: 44.1025, lon: 9.8241 }, { date: d(5), name: 'Rome (Civitavecchia)', note: '07:00 – 20:00', lat: 42.093, lon: 11.79 }, { date: d(6), name: 'Naples', note: '07:00 – 19:00', lat: 40.8394, lon: 14.252 }, { date: d(7), name: 'Day at sea', note: '' }, { date: d(8), name: 'Barcelona', note: 'Arrives 05:00', lat: 41.3608, lon: 2.18 }] },
        { type: 'flight', provider: 'Example Air', title: 'Barcelona → Delhi', start: d(10) + 'T16:25', flight: 'EX 102', via: 'Doha', refs: ['DEMO04'], city: 'Barcelona' }
      ]
    }],
    accounts: [{ icon: 'plane', name: 'Example Air', note: '2 flights' }, { icon: 'bed', name: 'Example Hotels', note: '1 stay' }, { icon: 'ship', name: 'Example Cruises', note: '1 cruise' }, { icon: 'mail', name: 'Email', note: 'Booking confirmations' }, { icon: 'pin', name: 'Google Maps', note: 'Directions and places' }]
  };
}

function useData(d, updatedAt) {
  state.data = d; state.updatedAt = updatedAt || null;
  const trips = (d.trips || []).slice().sort((a, b) => dt(a.start) - dt(b.start));
  d.trips = trips;
  const t = dayStart(now());
  const cur = trips.find(x => dt(x.end) >= t) || trips[trips.length - 1];
  state.trip = cur ? cur.id : null;
  state.city = null;
}

async function load(pass) {
  // pass === null means the store is open without a passcode
  const res = pass == null ? await rpc('travel_public') : await rpc('travel_get', { p_passcode: pass });
  if (!res.ok) return res;
  state.open = pass == null;
  if (pass != null) localStorage.setItem(LS.pass, pass);
  localStorage.setItem(LS.data, JSON.stringify({ data: res.data, updated_at: res.updated_at }));
  state.offline = false;
  cloudAt = res.updated_at;
  useData(res.data, res.updated_at);
  return res;
}

// ---------- derived views ----------
const NOTRIP = { id: '', name: '', stops: [], items: [] };
const trip = () => (state.data.trips || []).find(t => t.id === state.trip) || (state.data.trips || [])[0] || NOTRIP;
const itemStart = it => dt(it.type === 'hotel' && !hasTime(it.start) ? it.start + 'T15:00' : it.start);
const itemEnd = it => it.end ? dt(it.type === 'hotel' && !hasTime(it.end) ? it.end + 'T12:00' : it.end) : addDays(itemStart(it), 0);
const nightsOf = it => it.nights || Math.max(1, dayDiff(dt(it.end), dt(it.start)));
const placeQuery = it => it.place || (it.type === 'hotel' ? it.title : it.type === 'cruise' ? `${it.city} cruise terminal` : `${(it.title || '').split('→')[0].trim()} airport`);
const gmaps = q => `https://www.google.com/maps/dir/?api=1&destination=${enc(q)}`;
const gsearch = q => `https://www.google.com/maps/search/?api=1&query=${enc(q)}`;
const uber = (q, lat, lon) => `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${enc(q)}${lat != null ? `&dropoff[latitude]=${lat}&dropoff[longitude]=${lon}` : ''}`;

function events() {
  const ev = [];
  for (const t of state.data.trips || []) for (const it of t.items || []) {
    if (it.type === 'flight') ev.push({ t: itemStart(it), verb: 'you fly.', sub: `${it.title} · ${it.flight || it.provider} at ${fTime(itemStart(it))}`, it, trip: t });
    if (it.type === 'event') ev.push({ t: itemStart(it), verb: 'it’s showtime.', sub: `${it.title} at ${fTime(itemStart(it))}`, it, trip: t });
    if (it.type === 'hotel') {
      ev.push({ t: itemStart(it), verb: 'you check in.', sub: `${it.title} · ${nightsOf(it)} night${nightsOf(it) > 1 ? 's' : ''}`, it, trip: t, soft: true });
      ev.push({ t: itemEnd(it), verb: 'you check out.', sub: `${it.title}`, it, trip: t, soft: true, minor: true });
    }
    if (it.type === 'cruise') {
      ev.push({ t: itemStart(it), verb: 'you sail.', sub: `${it.title} leaves ${it.city} at ${fTime(itemStart(it))}`, it, trip: t });
      (it.ports || []).slice(1, -1).forEach(p => { if (p.lat != null) ev.push({ t: dt(p.date + 'T08:00'), verb: `you dock in ${p.name.replace(/\s*\(.*\)/, '').split(' / ')[0]}.`, sub: `${it.title} · ${p.note || 'port day'}`, it, trip: t, port: p, soft: true }); });
      ev.push({ t: itemEnd(it), verb: 'you’re back in port.', sub: `${it.title} arrives ${fTime(itemEnd(it))}`, it, trip: t, minor: true });
    }
  }
  return ev.sort((a, b) => a.t - b.t);
}
// The next thing worth a headline: for day-level events (check-in, port days) the whole day counts.
function nextEvent() {
  const n = now(), ev = events();
  return ev.find(e => !e.minor && (e.soft ? dayDiff(e.t, n) >= 0 && (dayDiff(e.t, n) > 0 || e.t > addDays(n, 0) - 6 * 36e5) : e.t > n))
    || ev.find(e => e.t > n) || null;
}
function upcomingItems() {
  const n = now(), out = [];
  for (const t of state.data.trips || []) for (const it of t.items || []) if (itemEnd(it) >= n || itemStart(it) >= n) out.push({ it, trip: t });
  return out.sort((a, b) => itemStart(a.it) - itemStart(b.it));
}
function gaps(t) {
  const covered = new Set();
  for (const it of t.items || []) if (it.end && (it.type === 'hotel' || it.type === 'cruise')) for (let d = dayStart(dt(it.start)); d < dayStart(dt(it.end)); d = addDays(d, 1)) covered.add(iso(d));
  const last = (t.items || []).reduce((m, it) => Math.max(m, +dayStart(itemStart(it))), 0);
  const out = []; let run = null;
  for (let d = dayStart(dt(t.start)); +d < last; d = addDays(d, 1)) {
    if (!covered.has(iso(d))) { if (!run) run = { from: d, to: addDays(d, 1) }; else run.to = addDays(d, 1); }
    else if (run) { out.push(run); run = null; }
  }
  if (run) out.push(run);
  return out;
}

// ---------- weather (Open-Meteo, no key; forecast when close, last year's same dates otherwise) ----------
const WX = c => c === 0 ? ['sun', 'sunny'] : c <= 2 ? ['sun', 'mostly sunny'] : c === 3 ? ['cloud', 'cloudy'] : c <= 48 ? ['cloud', 'foggy'] : c <= 67 ? ['rain', 'rainy'] : c <= 77 ? ['cloud', 'snowy'] : c <= 82 ? ['rain', 'showery'] : ['rain', 'stormy'];
async function weather(city, from, to) {
  const g = cityInfo(city); if (!g) return null;
  let a = dt(from), b = dt(to || from);
  const t = dayStart(now());
  if (b < t) { a = t; b = addDays(t, 2); }           // stay already over: show the days ahead
  if (dayDiff(b, a) > 6) b = addDays(a, 6);
  const key = `${city}|${iso(a)}|${iso(b)}`;
  if (state.wx[key]) return state.wx[key];
  const saved = () => { try { const o = JSON.parse(localStorage.getItem('tw_wx') || '{}')[key]; return o ? { mode: o.mode, days: o.days.map(d => ({ ...d, date: new Date(d.date) })) } : null; } catch (e) { return null; } };
  let url, mode;
  if (dayDiff(b, t) <= 14 && dayDiff(a, t) >= 0) { mode = 'Forecast'; url = `https://api.open-meteo.com/v1/forecast?latitude=${g.lat}&longitude=${g.lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto&start_date=${iso(a)}&end_date=${iso(b)}`; }
  else {
    mode = 'Typical for these dates';
    let ya = new Date(a), yb = new Date(b);
    while (yb > addDays(t, -7)) { ya.setFullYear(ya.getFullYear() - 1); yb.setFullYear(yb.getFullYear() - 1); }
    url = `https://archive-api.open-meteo.com/v1/archive?latitude=${g.lat}&longitude=${g.lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto&start_date=${iso(ya)}&end_date=${iso(yb)}`;
  }
  try {
    const r = await fetch(url); if (!r.ok) throw 0;
    const j = await r.json(), D = j.daily || {};
    const days = (D.time || []).map((_, i) => ({ date: addDays(a, i), max: D.temperature_2m_max[i], min: D.temperature_2m_min[i], code: D.weathercode[i] })).filter(x => x.max != null);
    if (!days.length) throw 0;
    try { const all = JSON.parse(localStorage.getItem('tw_wx') || '{}'); all[key] = { mode, days }; const ks = Object.keys(all); if (ks.length > 40) delete all[ks[0]]; localStorage.setItem('tw_wx', JSON.stringify(all)); } catch (e) {}
    return (state.wx[key] = { mode, days });
  } catch (e) { return saved(); }
}

// ---------- pieces ----------
function header({ meta, h1, sub, extra = '' }) {
  return `<section class="head">${RINGS}<div class="top"><span class="meta">${meta}</span><button class="avatar" data-tab="accounts" aria-label="${LOCAL ? 'My trips' : 'Accounts'}">${esc(initials())}</button></div><h1>${h1}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}${extra}</section>`;
}
const initials = () => (state.data.owner || 'Me').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
function passRow(it, right) {
  const k = it.type === 'hotel' ? `${it.provider}` : it.provider;
  return `<button class="pass ${it.type}" data-item="${esc(itemId(it))}" style="border:0;width:100%;text-align:left">${ic(TYPE_ICON[it.type], 22)}<span style="flex:1;min-width:0"><span class="k">${esc(k)}</span><span class="t">${esc(it.title)}</span></span><span class="r">${esc(right)}</span></button>`;
}
const itemId = it => { const t = (state.data.trips || []).find(x => (x.items || []).includes(it)); return t ? `${t.id}|${t.items.indexOf(it)}` : ''; };
const tripOf = it => ((state.data.trips || []).find(t => (t.items || []).includes(it)) || {}).id || '';
function facts(it) {
  if (it.type === 'flight') return [['Departs', fTime(itemStart(it))], ['Flight', it.flight || '—'], ['Via', it.via ? it.via.split(' ')[0] : 'Direct']];
  if (it.type === 'hotel') return [['Check-in', fShort(dt(it.start))], ['Check-out', fShort(dt(it.end))], ['Nights', nightsOf(it)]];
  if (it.type === 'event') return [['Starts', fTime(itemStart(it))], ['Tickets', it.tickets || '—'], ['Date', fShort(itemStart(it))]];
  return [['Sails', fTime(itemStart(it))], ['Nights', nightsOf(it)], ['Back', fShort(itemEnd(it))]];
}
const refText = it => (it.bookings || []).length ? it.bookings.map(b => `${b.who} ${b.ref}`).join(' · ') : it.ref ? `Booking ${it.ref}` : (it.refs || []).length ? `Booking ${it.refs.join(' · ')}` : '';
// Each airline's own check-in page, by the code in the flight number. Only pages that were opened and checked are here:
// an airline without one shows no link. Add an airline by adding its line.
const CHECKIN = {
  WY: 'https://www.omanair.com/en/before-you-fly',
  GF: 'https://www.gulfair.com/flying-with-us/before-you-travel/check-in',
  SV: 'https://www.saudia.com/travel-with-saudia/manage/web-check-in',
  TK: 'https://www.turkishairlines.com/en-int/flights/manage-booking/',
  TG: 'https://www.thaiairways.com/en-th/content/check-in/',
  VJ: 'https://www.vietjetair.com/en/checkin',
  VZ: 'https://www.vietjetair.com/en/checkin',
  AF: 'https://wwws.airfrance.us/check-in',
  KL: 'https://www.klm.com/check-in',
  LO: 'https://www.lot.com/us/en/check-in',
  FR: 'https://www.ryanair.com/gb/en/lp/check-in',
  W6: 'https://www.wizzair.com/en-gb/help-centre/check-in-and-boarding/check-in/check-in-process',
  UA: 'https://www.united.com/en/us/checkin',
  AC: 'https://www.aircanada.com/home/us/en/aco/checkin',
  TP: 'https://www.flytap.com/en-us/check-in-information',
  VY: 'https://help.vueling.com/hc/en-gb/articles/19798828851473-Online-Check-in',
  AI: 'https://www.airindia.com/in/en/manage/web-checkin.html',
  IX: 'https://www.airindiaexpress.com/checkin-home',
  "6E": 'https://www.goindigo.in/web-check-in.html',
  SG: 'https://sod.spicejet.com/WebCheckIn/CheckIn',
  QP: 'https://www.akasaair.com/check-in/web-check-in',
  QR: 'https://www.qatarairways.com/en-us/services-checking-in.html',
  EK: 'https://www.emirates.com/ae/english/manage-booking/online-check-in/',
  EY: 'https://www.etihad.com/en-us/manage/check-in',
  FZ: 'https://www.flydubai.com/en/flying-with-us/check-in/online-check-in/',
  G9: 'https://www.airarabia.com/en/check-in/online-check-in',
  KU: 'https://kuwaitairways.com/en/online-check-in',
  SQ: 'https://www.singaporeair.com/en_UK/ch/travel-info/check-in/online-mobile-checkin/',
  TR: 'https://checkin.flyscoot.com/',
  FD: 'https://www.airasia.com/check-in/',
  AK: 'https://www.airasia.com/check-in/',
  D7: 'https://www.airasia.com/check-in/',
  VN: 'https://www.vietnamairlines.com/us/en/travel-information/check-in/online-check-in',
  MH: 'https://www.malaysiaairlines.com/my/en/travel-info/check-in.html',
  UL: 'https://www.srilankan.com/online-checkin',
  NH: 'https://www.ana.co.jp/en/us/guide/boarding-procedures/checkin/online-checkin/',
  JL: 'https://www.jal.co.jp/jp/en/inter/boarding/online-checkin/',
  KE: 'https://www.koreanair.com/contents/plan-your-travel/check-in/self-check-in/online-check-in?hl=en',
  CA: 'https://www.airchina.com.cn/en-US/flight/booking/service-handle?type=checkin',
  QF: 'https://www.qantas.com/en-us/manage-booking/check-in',
  NZ: 'https://www.airnewzealand.com/online-check-in',
  BA: 'https://www.britishairways.com/travel/olcilandingpageauthreq/public/en_in',
  VS: 'https://www.virginatlantic.com/PCCOciWeb/findBy',
  LH: 'https://www.lufthansa.com/ge/en/online-check-in',
  LX: 'https://www.swiss.com/xx/en/fly/check-in/online-check-in',
  OS: 'https://www.austrian.com/us/en/online-check-in',
  IB: 'https://www.iberia.com/us/checkin-information/',
  AZ: 'https://www.ita-airways.com/us/en/manage-my-bookings/manage/check-in',
  AY: 'https://www.finnair.com/en/check-in',
  SK: 'https://www.flysas.com/us-en/checkin',
  U2: 'https://www.easyjet.com/en/help/booking-and-check-in/check-in',
  AA: 'https://www.aa.com/reservation/view/find-your-reservation',
  ET: 'https://www.ethiopianairlines.com/ae/book/check-in/web-check-in',
  KQ: 'https://www.kenya-airways.com/en/book-manage/post-booking/check-in/',
  MS: 'https://www.egyptair.com/en/fly/check-in/pages/web-check-in.aspx',
  RJ: 'https://www.rj.com/en/info-and-tips/check-in-options/online-check-in',
};
// The airline is known by the flight number (AI 185); without one, by the airline's name in the booking.
function airlineOf(it) {
  const m = /^\s*([A-Z][A-Z0-9]|[0-9][A-Z])\s?-?\d{1,4}\b/i.exec(it.flight || ''), code = m && m[1].toUpperCase(); if (code && AIRLINES[code]) return code;
  const low = t => (t || '').toLowerCase().replace(/\b(airlines?|airways)\b/g, '').replace(/[^a-z]/g, ''), p = low(it.provider);
  return p && !code ? Object.keys(AIRLINES).find(k => low(AIRLINES[k]) === p) || '' : '';
}
// Shown until the flight has left.
function checkinLink(it, cls = 'btn grow') {
  if (it.type !== 'flight' || itemStart(it) < now()) return '';
  const code = airlineOf(it), url = CHECKIN[code]; if (!url) return '';
  return `<a class="${cls} ckin" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(AIRLINES[code])} web check-in">${ic('ticket', 18)}${cls === 'btn grow' ? `${esc(AIRLINES[code])} web check-in` : 'Web check-in'}</a>`;
}
function bigCard(it, tag, opts = {}) {
  const f = facts(it).map(([a, b]) => `<div><div>${esc(a)}</div><div>${esc(b)}</div></div>`).join('');
  const q = placeQuery(it);
  const ports = it.type === 'cruise' && (it.ports || []).length && opts.ports ? `<details class="ports"><summary>${ic('chev', 16, 2.2)}${it.ports.filter(p => p.lat != null).length - 2 > 0 ? `${new Set(it.ports.filter(p => p.lat != null).map(p => p.name)).size - 1} ports of call` : 'Itinerary'}</summary><ol>${it.ports.map(p => `<li><b>${esc(fDay(dt(p.date)).slice(0, -4))}</b><span>${esc(p.name)}</span><em>${esc(p.note || '')}</em></li>`).join('')}</ol></details>` : '';
  return `<article class="card"><div class="in"><div class="hd"><span>${ic(TYPE_ICON[it.type], 20)}${esc(it.provider)}</span>${tag ? `<span class="tagy">${esc(tag)}</span>` : ''}</div><h3>${esc(it.title)}</h3>${it.sub || it.detail ? `<div class="small">${esc([it.sub, it.detail].filter(Boolean).join(' · '))}</div>` : ''}<div class="facts">${f}</div>${it.note ? `<div class="small" style="margin-top:8px">${esc(it.note)}</div>` : ''}${ports}${checkinLink(it) ? `<div class="row" style="margin-top:12px">${checkinLink(it, 'btn light grow')}</div>` : ''}</div>${PERF}<div class="ft">${opts.actions ? `<a class="btn grow" href="${gmaps(q)}" target="_blank" rel="noopener">${ic('nav', 18)}Directions</a><button class="btn light sq" data-item="${esc(itemId(it))}" aria-label="Booking details">${ic('chev', 18, 2.2)}</button>` : `<span>${esc(refText(it))}</span><button class="btn light" data-item="${esc(itemId(it))}" style="height:40px;padding:0 14px">Details${ic('chev', 16, 2.2)}</button>`}</div>${opts.actions && refText(it) ? `<div class="small" style="padding:0 18px 14px">${esc(refText(it))}</div>` : ''}</article>`;
}

// ---------- screens ----------
function home() {
  const n = now(), e = nextEvent(), up = upcomingItems();
  if (!e && EDIT) return homeLocal(n);
  if (!e) return header({ meta: esc(fDay(n)), h1: 'No trips<br>coming up.', sub: 'New bookings appear here after the next refresh.' }) + `<main><div class="note">Ask Claude to refresh your travel app after you book something.</div></main>`;
  const hrs = Math.round((e.t - n) / 36e5);
  const togo = hrs <= 0 ? 'Today' : hrs < 48 ? `${hrs} h to go` : `${Math.round(hrs / 24)} days to go`;
  const city = e.port ? e.port.name : e.it.city;
  const q = e.port ? e.port.name : placeQuery(e.it);
  const head = header({
    meta: `${esc(fDay(n))} · <span id="wx-home">${esc(city || '')}</span>`,
    h1: `${esc(dayDiff(e.t, n) === 1 && e.t.getHours() < 5 && n.getHours() >= 12 ? 'Tonight' : rel(e.t, n))},<br>${esc(e.verb)}`, sub: esc(e.sub),
    extra: `<div class="row"><a class="btn grow" href="${gmaps(q)}" target="_blank" rel="noopener">${ic('nav', 18)}Directions</a><span class="pill">${esc(togo)}</span></div>`
  });
  const three = up.slice(0, 3).map(x => x.it);
  const front = e.it && three.includes(e.it) ? e.it : three[0];
  const back = three.filter(x => x !== front).reverse();
  const right = it => itemStart(it) <= n ? (it.type === 'hotel' ? `to ${fShort(dt(it.end))}` : 'now') : fShort(itemStart(it));
  const tag = itemStart(front) <= n ? 'Now' : rel(itemStart(front), n);
  const ht = (state.data.trips || []).find(x => (x.items || []).includes(e.it));
  return head + `<main>${wxRow(ht)}<div class="sec"><h2>Your passes</h2><button data-tab="trip">${up.length} booking${up.length === 1 ? '' : 's'}${ic('chev', 16, 2.2)}</button></div><div class="stack">${back.map(it => passRow(it, right(it))).join('')}${bigCard(front, tag)}</div>${state.updatedAt ? `<div class="small" style="text-align:center;margin-top:6px">Bookings updated ${esc(fDay(new Date(state.updatedAt)))}</div>` : ''}</main>`;
}

function wxRow(ht) {
  if (HOSTED) return '';
  const stops = homeStops(ht);
  return stops.length ? `<div class="sec"><h2>Weather on your trip</h2></div><div class="chips" id="home-wx">${stops.map((s, i) => `<button class="wxcard" data-tab="guide" data-trip="${esc(ht.id)}" data-city="${esc(s.city)}"><b>${esc(s.city)}</b><span>${esc(s.from === s.to ? fShort(dt(s.from)) : `${fShort(dt(s.from))} – ${fShort(dt(s.to))}`)}</span><span class="t" id="hw-${i}">…</span><span id="hwc-${i}">Checking…</span></button>`).join('')}</div><p class="note" id="home-wx-note"></p>` : '';
}
// Friends' copy: the first trip that has not ended yet.
const nextTrip = () => { const today = iso(dayStart(now())); return (state.data.trips || []).find(x => (x.end || '') >= today) || null; };
function homeLocal(n) {
  const t = nextTrip(), add = `<button class="btn" data-form="trip">${ic('plus', 18, 2.4)}Add a trip</button>`;
  if (!t) return header({ meta: esc(fDay(n)), h1: 'Where to<br>next?', sub: 'Add your trip to get a city guide, the weather for your dates, places to eat, a map and emergency numbers.', extra: `<div class="row">${add}</div>` })
    + `<main><p class="note">${HOSTED || CLOUD ? 'Your trips are private to you.' : 'Your trips are kept on this phone or computer only. Nobody else can see them, and nothing is shared.'}</p></main>`;
  const d = dayDiff(dt(t.start), n);
  return header({ meta: esc(fDay(n)), h1: `${esc(t.name)},<br>${d > 1 ? `in ${d} days` : d === 1 ? 'tomorrow' : 'now'}.`, sub: `${esc(fShort(dt(t.start)))} – ${esc(fShort(dt(t.end)))} ${dt(t.end).getFullYear()}`, extra: `<div class="row"><button class="btn" data-tab="trip" data-trip="${esc(t.id)}">${ic('plus', 18, 2.4)}Add your bookings</button></div>` })
    + `<main>${wxRow(t)}<p class="note">No flight, hotel or cruise added yet. Add them from the Trip tab and they will show here as passes.</p></main>`;
}

function tripScreen() {
  const t = trip(), n = now();
  if (!t.id) return header({ meta: 'Itinerary', h1: 'No trips<br>yet.', extra: EDIT ? `<div class="row"><button class="btn" data-form="trip">${ic('plus', 18, 2.4)}Add a trip</button></div>` : '' }) + '<main></main>';
  const chips = (state.data.trips || []).map(x => `<button class="chip" data-trip="${esc(x.id)}" aria-pressed="${x.id === t.id}">${esc(x.name)}</button>`).join('');
  const days = dayDiff(dt(t.end), dt(t.start)) + 1;
  const head = header({ meta: days === 1 ? `${esc(fDay(dt(t.start)))} ${dt(t.end).getFullYear()}` : `${esc(fShort(dt(t.start)))} – ${esc(fShort(dt(t.end)))} ${dt(t.end).getFullYear()} · ${days} days`, h1: EDIT ? esc(t.name) + '.' : 'Your itinerary.', extra: EDIT ? `<div class="chips">${chips}<button class="chip" data-form="trip">${ic('plus', 16, 2.4)}New trip</button></div>` : (state.data.trips || []).length > 1 ? `<div class="chips">${chips}</div>` : '' });
  const rows = (t.items || []).map(it => ({ at: itemStart(it), html: itemCard(it, n), label: labelFor(it, n) }));
  for (const g of gaps(t)) rows.push({ at: new Date(+g.from + 1), html: `<div class="gap"><i>!</i><span><b>${esc(fShort(g.from))} – ${esc(fShort(g.to))}: nothing booked.</b> No stay found for ${dayDiff(g.to, g.from)} night${dayDiff(g.to, g.from) > 1 ? 's' : ''}.</span></div>` });
  rows.sort((a, b) => a.at - b.at);
  const addBar = EDIT ? `<div class="chips">${[['paste', 'mail', 'Paste booking email'], ['flight', 'plane', 'Add flight'], ['hotel', 'bed', 'Add hotel'], ['cruise', 'ship', 'Add cruise'], ['event', 'ticket', 'Add event'], ['city', 'pin', 'Add city']].map(([k, i, l]) => `<button class="chip" data-form="${k}">${ic(i, 16, 2)}${l}</button>`).join('')}</div>${(t.items || []).length ? '' : '<p class="note">No bookings yet. Paste a booking email, or add your flight and hotel with the buttons above.</p>'}` : '';
  const stopList = EDIT && !(t.stops || []).length ? `<button class="btn light" data-deltrip="${esc(t.id)}" style="background:#fff;align-self:flex-start">Delete this trip</button>` : EDIT ? `<div class="lab">Cities on this trip</div><section class="list">${(t.stops || []).map(s => `<div class="li"><span class="num">${ic('pin', 15, 2)}</span><span class="tx"><b>${esc(s.city)}</b><span>${esc(s.from === s.to ? fDay(dt(s.from)) : `${fShort(dt(s.from))} – ${fShort(dt(s.to))}`)}</span></span>${t.stops.length > 1 ? `<button class="copy" data-delstop="${esc(s.city)}">Remove</button>` : ''}</div>`).join('')}</section><button class="btn light" data-deltrip="${esc(t.id)}" style="background:#fff;align-self:flex-start">Delete this trip</button>` : '';
  return head + `<main>${addBar}${rows.map(r => (r.label ? `<div class="lab">${esc(r.label)}</div>` : '') + r.html).join('')}${stopList}</main>`;
}
function labelFor(it, n) {
  const s = itemStart(it), d = dayDiff(s, n);
  const stay = it.end && s <= n && itemEnd(it) >= n;
  return `${stay ? 'Now' : d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : ''}${stay || d === 0 || d === 1 ? ' · ' : ''}${fDay(s)}${it.type === 'flight' ? ' · flight' : it.type === 'event' ? ' · event' : ''}`;
}
function itemCard(it, n) {
  if (it.type === 'cruise') return bigCard(it, `${nightsOf(it)} nights`, { actions: true, ports: true });
  const right = it.type === 'flight' || it.type === 'event' ? fTime(itemStart(it)) : `${nightsOf(it)} night${nightsOf(it) > 1 ? 's' : ''}`;
  const who = (it.bookings || []).map(b => `<span class="s" style="margin-top:3px"><b>${esc(b.who)}</b> · booking ${esc(b.ref)}${b.note ? ' · ' + esc(b.note) : ''}</span>`).join('');
  const sub = it.type === 'flight' ? [it.flight, it.via ? 'via ' + it.via : '', who ? '' : refText(it)].filter(Boolean).join(' · ') : it.type === 'event' ? [it.place, it.detail].filter(Boolean).join(' · ') : [`Check-out ${fDay(dt(it.end))}`, it.detail, refText(it)].filter(Boolean).join(' · ');
  const ck = checkinLink(it, 'cktab');
  return `${ck ? '<div class="withck">' : ''}<button class="pass ${it.type}" data-item="${esc(itemId(it))}" style="border:0;width:100%;text-align:left">${ic(TYPE_ICON[it.type], 24)}<span style="flex:1;min-width:0"><span class="k">${esc(it.provider)}</span><span class="t">${esc(it.title)}</span><span class="s">${esc(sub)}</span>${who}</span><span class="r" style="font-size:18px;font-weight:800">${esc(right)}</span></button>${ck ? ck + '</div>' : ''}`;
}

function detailScreen() {
  const [tid, i] = state.detail.split('|'), t = (state.data.trips || []).find(x => x.id === tid), it = t && (t.items || [])[+i];
  if (!it) { state.detail = null; return tripScreen(); }
  const n = now(), s = itemStart(it), yr = d => `${fDay(d)} ${d.getFullYear()}`, rows = [];
  if (it.type === 'flight') rows.push(['Date', yr(s)], ['Departs', fTime(s)], ['Flight', it.flight], ['Route', it.title], ['Connection', it.via ? 'Via ' + it.via : 'Direct'], ['Booking reference', (it.bookings || []).length ? '' : (it.refs || []).join(' · '), true]);
  if (it.type === 'hotel') rows.push(['Check-in', yr(dt(it.start))], ['Check-out', yr(dt(it.end))], ['Check-in from', it.cin], ['Check-out by', it.cout], ['Nights', nightsOf(it)], ['Guests and rooms', it.detail], ['Booking number', it.ref, true]);
  if (it.type === 'cruise') rows.push(['Cruise', it.sub], ['Sails', `${yr(s)} at ${fTime(s)}`], ['Returns', `${yr(itemEnd(it))} at ${fTime(itemEnd(it))}`], ['Nights', nightsOf(it)], ['Cabin and guests', it.detail], ['Reservation', it.ref, true]);
  if (it.type === 'event') rows.push(['Date', yr(s)], ['Starts', fTime(s)], ['Venue', it.place], ['Tickets', it.detail], ['Booking ID', it.ref, true]);
  (it.extra || []).forEach(([k, v]) => rows.push([k, v]));
  const kv = rows.filter(r => r[1] != null && r[1] !== '').map(([k, v, copy]) => `<div class="kv"><span>${esc(k)}</span><b>${esc(v)}${copy ? `<button class="copy" data-copy="${esc(v)}">Copy</button>` : ''}</b></div>`).join('');
  const bk = (it.bookings || []).map(b => `<div class="kv"><span><b style="color:var(--ink)">${esc(b.who)}</b>${b.note ? '<br>' + esc(b.note) : ''}</span><b>${esc(b.ref)}<button class="copy" data-copy="${esc(b.ref)}">Copy</button></b></div>`).join('');
  const ports = it.type === 'cruise' && (it.ports || []).length ? `<div class="lab">Ports of call</div><section class="list ports" style="padding:4px 16px"><ol>${it.ports.map(p => `<li><b>${esc(fDay(dt(p.date)).slice(0, -4))}</b><span>${esc(p.name)}</span><em>${esc(p.note || '')}</em></li>`).join('')}</ol></section>` : '';
  const q = placeQuery(it), stay = it.end && s <= n && itemEnd(it) >= n;
  const head = header({ meta: `<button class="back" data-back="1">${ic('chev', 16, 2.4)}Back</button>`, h1: esc(it.title), sub: `${esc(it.provider)} · ${esc(stay ? 'now' : rel(s, n).toLowerCase())}` });
  return head + `<main><div class="lab">${it.type === 'flight' ? 'Flight' : it.type === 'hotel' ? 'Stay' : it.type === 'event' ? 'Event' : 'Cruise'} details</div><section class="list" style="padding:4px 16px">${kv}</section>
${bk ? `<div class="lab">Bookings by traveller</div><section class="list" style="padding:4px 16px">${bk}</section>` : ''}${ports}
${checkinLink(it) ? `<div class="row" style="margin-top:6px">${checkinLink(it)}</div><p class="note">Opens the airline’s own page. Have the booking reference above and the traveller’s surname ready.</p>` : ''}
${it.note ? `<p class="note">${esc(it.note)}</p>` : ''}
${it.addr ? `<div class="lab">Show this to the taxi driver</div><section class="list driver"><b>${esc(it.title)}</b><span>${esc(it.addr)}</span><div class="row"><button class="copy" data-copy="${esc(it.title + ', ' + it.addr)}">Copy address</button>${it.phone ? `<a class="copy" href="tel:${esc(it.phone.replace(/[^+\d]/g, ''))}">Call ${esc(it.phone)}</a>` : ''}</div></section>${it.addrAuto ? '<p class="note">This address was found automatically on OpenStreetMap. Check it against your booking, and correct it with Edit if it is wrong.</p>' : ''}` : ''}
<div class="row" style="margin-top:6px"><a class="btn grow" href="${gmaps(q)}" target="_blank" rel="noopener">${ic('nav', 18)}Directions</a><a class="btn orange grow" href="${uber(q, it.lat, it.lon)}" target="_blank" rel="noopener">${ic('car', 18)}Uber</a></div>
${it.link ? `<a class="note" style="text-align:center;padding:10px 0;text-decoration:underline" href="${esc(it.link)}" target="_blank" rel="noopener">Open the ${esc(it.provider)} website</a>` : ''}
${EDIT ? `<div class="row" style="margin-top:2px"><button class="btn light grow" style="background:#fff" data-form="${esc(it.type)}" data-i="${+i}">Edit</button><button class="btn light grow" style="background:#fff" data-delitem="1">Delete</button></div>` : ''}</main>`;
}

// Cities the user added with the search button are kept on this device only.
const customCities = () => { try { return JSON.parse(localStorage.getItem('tw_cities') || '[]'); } catch (e) { return []; } };
// A city typed into a trip in the friends' copy carries its own position and country.
const stopCity = c => { for (const t of (state.data || {}).trips || []) for (const s of t.stops || []) if (s.city === c && s.lat != null) return { name: c, lat: s.lat, lon: s.lon, country: s.country || '' }; return null; };
// Cities without a written list get one looked up by auto.js.
const AUTO = HOSTED ? null : window.AUTO, autoOf = c => { const g = cityInfo(c); return AUTO && g ? AUTO.get(c, g) : {}; };
const autoFailed = (c, part) => !!AUTO && AUTO.failed(c, cityInfo(c), part);
const hasFood = c => (((state.food || {})[c] || {}).best || []).length > 0;
const foodOf = c => { if (hasFood(c)) return state.food[c]; const a = autoOf(c), e = a.eat; return e && (e.best || []).length ? { ...e, auto: true, checked: iso(new Date(a.t)) } : null; };
function lookUp(c) {
  const g = cityInfo(c); if (!AUTO || !g || !state.food) return;
  const parts = [...((window.GUIDE || {})[c] ? [] : ['see']), ...(hasFood(c) ? [] : ['eat']), ...((window.GUIDE_HELP || {})[c] ? [] : ['help'])];
  if (parts.length) AUTO.want(c, g, parts, wikiPlaces, (city, part) => {
    const shown = { eat: 'eat', help: 'help' }[state.guideTab] || 'see';
    if (part === shown && state.tab === 'guide' && state.city === city && !state.form && !state.place && !state.detail && !state.search) render();
  });
}
// Every city still ahead, so that a new trip has its lists before anyone opens them.
const lookUpAll = () => { if (AUTO && state.data) cities(trip() || NOTRIP).forEach(lookUp); };
const cityInfo = c => (window.GUIDE || {})[c] || customCities().find(x => x.name === c) || stopCity(c);
function cities(t) {
  const a = (t.stops || []).map(s => s.city).filter((c, i, arr) => ((window.GUIDE || {})[c] || stopCity(c)) && arr.indexOf(c) === i);
  if (HOSTED || !LOCAL) for (const x of state.data.trips || []) if ((x.end || '') >= iso(now())) for (const s of x.stops || []) if (cityInfo(s.city) && !a.includes(s.city)) a.push(s.city);
  customCities().forEach(x => { if (!a.includes(x.name)) a.push(x.name); });
  return a;
}
function stopFor(t, c) {
  const s = (t.stops || []).find(x => x.city === c) || ((HOSTED || !LOCAL) && (state.data.trips || []).flatMap(x => x.stops || []).find(x => x.city === c)); if (s) return s;
  const d = dayStart(now()); return { city: c, from: iso(d), to: iso(addDays(d, 3)), added: true };
}
// href is a Google Maps directions link, or empty for advice that is not a place.
const guideRow = (name, note, badge, href) => `<div class="li"><span class="num">${badge}</span><span class="tx"><b>${esc(name)}</b><span>${esc(note)}</span></span>${href ? `<a class="go" href="${href}" target="_blank" rel="noopener" aria-label="Directions to ${esc(name)}">${ic('nav', 16)}</a>` : ''}</div>`;
const infoRow = text => `<div class="li"><span class="tx"><span>${esc(text)}</span></span></div>`;
// ---------- where to eat: rating, cuisine and distance ----------
const hav = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLon = r(b.lon - a.lon); const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const fKm = k => k < 1 ? `${Math.round(k * 100) * 10} m` : k < 10 ? `${k.toFixed(1)} km` : `${Math.round(k)} km`;
const fCount = n => n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
// Distances are measured from you when you are in the city, otherwise from your hotel there, otherwise from the centre.
function eatBase(c, g, t) {
  if (state.loc && hav(state.loc, g) <= 80) return { p: state.loc, label: 'from you' };
  const n = now(), hs = (HOSTED || !LOCAL ? (state.data.trips || []).flatMap(x => x.items || []) : t.items || []).filter(it => it.type === 'hotel' && it.city === c && it.lat != null);
  const h = hs.find(it => itemStart(it) <= n && itemEnd(it) >= n) || hs.find(it => itemEnd(it) >= n) || hs[0];
  if (h) return { p: h, label: 'from ' + h.title.replace(/ (Barcelona|Hotel|Resort).*$/i, '').trim() };
  return { p: g, label: 'from the centre' };
}
function eatRows(list, base, dest) {
  const KIND = { veg: 'All vegetarian', vegan: 'All vegan' };
  const rows = list.filter(r => okPlace({ n: r[0], k: r[3] })).map(([name, rating, reviews, cuisine, lat, lon, kind]) => ({ name, rating, reviews, pure: kind === 'veg' || kind === 'vegan' ? 1 : 0, cuisine: KIND[kind] || (kind === 'options' ? `${cuisine} · veg options` : cuisine), km: lat != null ? hav(base.p, { lat, lon }) : null }));
  rows.sort(state.eatSort === 'near' ? (a, b) => (a.km ?? 1e9) - (b.km ?? 1e9) : (a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0));
  return rows.map(r => `<div class="li"><span class="num" style="font-size:${r.rating ? 12 : 15}px">${r.rating ? r.rating.toFixed(1) : ic('food', 16)}</span><span class="tx"><b>${esc(r.name)}</b><span>${esc([r.cuisine, r.rating ? `${fCount(r.reviews)} reviews` : '', r.km != null ? `${fKm(r.km)} ${base.label}` : ''].filter(Boolean).join(' · '))}</span></span><a class="go" href="${gmaps(r.name + ', ' + dest)}" target="_blank" rel="noopener" aria-label="Directions to ${esc(r.name)}">${ic('nav', 16)}</a></div>`).join('');
}
const eatBar = auto => `<div class="chips" style="margin-top:2px"><button class="chip" data-veg="1" aria-pressed="${state.veg}">Vegetarian</button><button class="chip" data-es="rating" aria-pressed="${state.eatSort === 'rating'}">${auto ? 'Recommended' : 'Top rated'}</button><button class="chip" data-es="near" aria-pressed="${state.eatSort === 'near'}">Nearest</button><button class="chip" data-loc="1">${ic('pin', 16)}${state.loc ? 'Location on' : 'Use my location'}</button></div>${state.locMsg ? `<p class="note">${esc(state.locMsg)}</p>` : ''}`;
// Places to eat collected from Google Maps and stored in the database: state.food[city] = { best, indian, veg, cafe, sweet, checked }.
async function loadFood() {
  if (LOCAL) { state.food = window.GUIDE_FOOD || null; return; }   // the friends' copy carries the lists inside config.js
  state.food = window.GUIDE_FOOD || null;   // lists shipped with the app (food.js); rows in travel_guide replace them city by city
  try { const c = localStorage.getItem('tw_food2'); if (c) state.food = { ...(window.GUIDE_FOOD || {}), ...JSON.parse(c) }; } catch (e) {}
  try {
    const f = await rpc('travel_guide_get');
    if (f && typeof f === 'object') { state.food = { ...(window.GUIDE_FOOD || {}), ...f }; localStorage.setItem('tw_food2', JSON.stringify(f)); lookUpAll(); if (state.data && state.tab === 'guide' && !state.detail && !state.place) render(); }
  } catch (e) { lookUpAll(); }
}
const shortName = n => (n || '').split(/ \| | - | – /)[0].trim();
// Food rules for the main app: no beef, and no seafood other than fish.
// So steak houses, grills, burger places and seafood restaurants are never listed.
const NEVER = /steak|grill|asador|barbecue|bbq|churrasc|seafood|marisc|oyster|burger/i;
const okPlace = x => !RULES || !NEVER.test((x.k || '') + ' | ' + (x.n || ''));
// Dishes that are clearly beef, pork, lamb or shellfish by name are left off the "Popular dishes" list.
const NODISH = /beef|steak|angus|oxtail|veal|ternera|buey|entrecot|burger|hamburg|\bmeat|pork|\bpig\b|ib[eé]ric|iberian|jam[oó]n|\bham\b|schinken|bacon|chorizo|fuet|lamb|cordero|mutton|carbonara|prawn|shrimp|gamba|crevette|squid|calamar|octopus|pulpo|clam|mussel|oyster|lobster|crab|scallop|zamburi|seafood|marisc|langost|arroz negro|black rice|\bcarne|frutos del mar|frutti di mare|guancial|guanci\.|vongole|astice|seppia|cochinita|al pastor|carnitas|birria|ribeye|\bbife|entraña|agneau|\bporc|cerdo|\bmoo\b|alb[oó]ndigas|bolo[ñg]|rag[uù]\b|sausage|foie|escargot|percebes|vieiras|almejas|poulpe|hu[iî]tres|camarones|centolla|kebab|kebbe|kibbeh|charcut|embutidos|xiao long bao|rumsteck|yaki niku/i;
const dishesFor = x => (x.d || []).filter(d => !RULES || !NODISH.test(d));
const VEGKIND = { veg: 'All vegetarian', vegan: 'All vegan' };
// "Vegetarian" means the place serves vegetarian dishes, not that it is a vegetarian restaurant.
const vegOK = (x, kind) => !!(x.vo || x.vg || x.v || kind === 'indian');
const vegText = x => VEGKIND[x.v] || (x.vo ? (x.vg ? 'Vegetarian and vegan dishes' : 'Vegetarian dishes') : x.vg ? 'Vegan dishes' : '');
const kindText = x => VEGKIND[x.v] || (x.k || 'Restaurant');
// My picks: places saved with the heart, kept on this device.
const picks = () => { try { return JSON.parse(localStorage.getItem('tw_picks') || '[]'); } catch (e) { return []; } };
const pickKey = (city, x) => `${city}|${shortName(x.n)}`;
const isPick = (city, x) => picks().includes(pickKey(city, x));
const picksIn = city => picks().filter(k => k.startsWith(city + '|')).length;
// Rupee estimate from the day's exchange rate (open.er-api.com), kept for a day.
const CUR = { '€': 'EUR', '$': 'USD', '£': 'GBP', '฿': 'THB', 'AED': 'AED', 'CA$': 'CAD' };
let fx = null; try { fx = JSON.parse(localStorage.getItem('tw_fx') || 'null'); } catch (e) {}
async function loadFx() {
  if (HOSTED) return;
  if (fx && fx.r.AED && Date.now() - fx.t < 864e5) return;
  try { const r = await fetch('https://open.er-api.com/v6/latest/INR'); const j = await r.json(); if (j && j.rates && j.rates.EUR) { fx = { t: Date.now(), r: { EUR: j.rates.EUR, USD: j.rates.USD, GBP: j.rates.GBP, THB: j.rates.THB, AED: j.rates.AED, CAD: j.rates.CAD } }; localStorage.setItem('tw_fx', JSON.stringify(fx)); if (state.place) render(); } } catch (e) {}
}
function rupees(p) {
  const cur = CUR[(/^\D+/.exec((p || '').trim()) || [''])[0].trim()], rate = fx && cur && fx.r[cur]; if (!rate) return '';
  const nums = (p.match(/\d[\d,]*/g) || []).map(n => +n.replace(/,/g, '')); if (!nums.length) return '';
  const f = n => { const v = n / rate, step = v < 1000 ? 50 : 100; return '₹' + (Math.round(v / step) * step).toLocaleString('en-IN'); };
  return nums.length > 1 ? `${f(nums[0])}–${f(nums[1]).slice(1)}` : f(nums[0]) + (/\+/.test(p) ? '+' : '');
}
const CUISINES = [['local', 'Local'], ['indian', 'Indian'], ['italian', 'Italian'], ['chinese', 'Chinese'], ['japanese', 'Japanese'], ['thai', 'Thai'], ['mexican', 'Mexican'], ['mideast', 'Middle Eastern'], ['med', 'Mediterranean'], ['multi', 'Multi-cuisine']];
const cuisinesFor = food => CUISINES.filter(([k]) => (food[k] || []).some(okPlace));
// The cuisine chosen in one city stays chosen in the next only if that city has it; "All" is always there to go back.
const cuisineNow = (food, c) => state.cuisine === 'picks' ? (picksIn(c) ? 'picks' : 'all') : cuisinesFor(food).some(([k]) => k === state.cuisine) ? state.cuisine : 'all';
const cuisineBar = (food, c) => { const cs = cuisinesFor(food), np = picksIn(c), on = cuisineNow(food, c); return cs.length || np ? `<div class="chips" style="margin-top:2px"><button class="chip" data-cu="all" aria-pressed="${on === 'all'}">All</button>${np ? `<button class="chip" data-cu="picks" aria-pressed="${on === 'picks'}">${ic('heart', 16, 2.2)}My picks · ${np}</button>` : ''}${cs.map(([k, l]) => `<button class="chip" data-cu="${k}" aria-pressed="${on === k}">${l}</button>`).join('')}</div>` : ''; };
// What Google Maps is asked to find: the name with its address, or with the city if there is no address.
const placeQ = (x, city) => `${x.n}, ${x.a || city}`;
// Entries are { x: place, i: its index in food[kind], kind }.
function foodRows(c, entries, base, max) {
  const rows = entries.map(e => ({ ...e, km: e.x.la != null ? hav(base.p, { lat: e.x.la, lon: e.x.lo }) : null }));
  rows.sort(state.eatSort === 'near' ? (a, b) => (a.km ?? 1e9) - (b.km ?? 1e9) : (a, b) => (b.x.r || 0) - (a.x.r || 0) || (b.x.c || 0) - (a.x.c || 0));
  return rows.slice(0, max).map(({ x, i, kind, km }) => `<div class="li"><button class="rowbtn placebtn" data-place="${esc(c)}|${kind}|${i}"><span class="num" style="font-size:12px">${x.r ? x.r.toFixed(1) : ic('food', 15)}</span><span class="tx"><b>${esc(shortName(x.n))}${isPick(c, x) ? `<i class="pk">${ic('heart', 13, 2.4)}</i>` : ''}</b><span>${esc([kindText(x), state.veg && x.v === 'options' ? 'vegetarian dishes' : state.veg && !x.v && (x.vo || x.vg) ? (x.vo ? 'vegetarian dishes' : 'vegan dishes') : '', x.p ? (x.r ? `${x.p} per person` : x.p) : '', x.c ? `${fCount(x.c)} reviews` : '', km != null ? `${fKm(km)} ${base.label}` : ''].filter(Boolean).join(' · '))}</span></span></button><a class="go" href="${gmaps(placeQ(x, c))}" target="_blank" rel="noopener" aria-label="Directions to ${esc(shortName(x.n))}">${ic('nav', 16)}</a></div>`).join('');
}
function foodSections(c, food, base) {
  const dest = `${c}, ${(cityInfo(c) || {}).country || ''}`;
  const pick = (kind, f) => (food[kind] || []).map((x, i) => ({ x, i, kind })).filter(e => okPlace(e.x) && (!f || f(e.x, kind)));
  const sec = (title, entries, max) => { const rows = foodRows(c, entries, base, max); return rows ? `<div class="lab">${title}</div><section class="list">${rows}</section>` : ''; };
  const veg = state.veg ? vegOK : null;
  const on = cuisineNow(food, c);
  if (on === 'picks') {
    const seen = new Set(), all = ['best', 'indian', ...CUISINES.map(([k]) => k), 'veg', 'cafe', 'sweet'].flatMap(k => pick(k)).filter(e => isPick(c, e.x) && !seen.has(pickKey(c, e.x)) && seen.add(pickKey(c, e.x)));
    return sec('My picks', all, 40) + '<p class="note">Saved with the heart on a place’s page. Picks are kept on this phone or computer only.</p>';
  }
  const cu = cuisinesFor(food).find(([k]) => k === on), plainTitle = l => `${food.auto ? '' : 'Best '}${l} restaurants`.replace(/^l/, 'L');
  if (cu) {
    if (!veg) return sec(plainTitle(cu[1]), pick(cu[0]), food.auto ? 8 : 6);
    // Many places have no word on vegetarian dishes. They are shown apart, not hidden, or a whole cuisine could look empty.
    const sure = pick(cu[0], veg), ask = pick(cu[0], (x, k) => !veg(x, k) && x.vo == null);
    return sec(`${cu[1]} restaurants with vegetarian dishes`, sure, 6) + sec(sure.length ? 'Ask about vegetarian dishes' : `${cu[1]} restaurants: ask about vegetarian dishes`, ask, 6)
      || `<p class="note">None of the listed ${cu[1]} restaurants show vegetarian dishes. Turn off Vegetarian to see them.</p>`;
  }
  const more = sec(food.auto ? 'Cafés' : 'Best cafés', pick('cafe'), 5) + sec('Ice cream and treats', pick('sweet'), 4);
  // Without a cuisine chosen: the best of the city, then a few of every cuisine. A place shows once.
  if (!state.veg) {
    const top = pick('best'), shown = new Set(top.map(e => shortName(e.x.n).toLowerCase()));
    const each = cuisinesFor(food).map(([k, l]) => { const all = pick(k), fresh = all.filter(e => !shown.has(shortName(e.x.n).toLowerCase())); return sec(plainTitle(l), (fresh.length ? fresh : all).filter(e => shown.add(shortName(e.x.n).toLowerCase())), 3); });
    return sec(food.auto ? 'Restaurants' : 'Top restaurants', top, food.auto ? 12 : 10) + each.join('') + more;
  }
  // Vegetarian: ordinary good restaurants that also serve vegetarian dishes come first.
  const seen = new Set(), mixed = [...pick('best', vegOK), ...CUISINES.filter(([k]) => k !== 'indian').flatMap(([k]) => pick(k, vegOK)), ...pick('veg', x => x.v === 'options')].filter(e => { const k = shortName(e.x.n).toLowerCase(); return seen.has(k) ? false : seen.add(k); });
  const top = sec('Restaurants with vegetarian dishes', mixed, 12);
  return top
    + sec('Indian restaurants', pick('indian'), 3) + sec('Fully vegetarian or vegan places', pick('veg', x => x.v === 'veg' || x.v === 'vegan'), 5) + more;
}
function placeScreen() {
  const { city, kind, i } = state.place, food = foodOf(city) || {}, x = (food[kind] || [])[i];
  if (!x) { state.place = null; return guide(); }
  const g = cityInfo(city) || { lat: x.la, lon: x.lo }, base = eatBase(city, g, trip()), km = x.la != null ? hav(base.p, { lat: x.la, lon: x.lo }) : null;
  const q = placeQ(x, city), uniq = a => a.map(d => d.replace(/^- /, '')).filter((d, i, l) => l.indexOf(d) === i);
  // x.vd: the popular dishes that are vegetarian by name (set in the database by tools/veg-dishes.sql).
  const vd = !x.v && Array.isArray(x.vd) ? uniq(x.vd) : null, dishes = uniq(dishesFor(x)).filter(d => !vd || !vd.includes(d)), hidden = dishesFor(x).length < (x.d || []).length;
  const rows = [['Rating', x.r ? `★ ${x.r.toFixed(1)} from ${Number(x.c).toLocaleString('en')} Google reviews` : ''], ['Type', kindText(x)], ['Vegetarian', x.v ? '' : vegText(x) || (x.vo === 0 ? 'None listed on Google' : '')], ['Price', x.p ? (x.r ? `${x.p} per person` : x.p) : ''], ['Hours', x.hr || ''], ['In rupees', x.r && x.p && rupees(x.p) ? `about ${rupees(x.p)} per person` : ''], ['Distance', km != null ? `${fKm(km)} ${base.label}` : ''], ['Address', x.a]];
  const kv = rows.filter(r => r[1]).map(([k, v]) => `<div class="kv"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('') + (x.ph ? `<div class="kv"><span>Phone</span><b><a href="tel:${esc(x.ph.replace(/[^+\d]/g, ''))}" style="text-decoration:underline">${esc(x.ph)}</a></b></div>` : '');
  const hours = (x.h || []).map(h => { const m = /^(\w{3})\s*(.*)$/.exec(h) || [0, '', h]; return `<div class="kv"><span>${esc(m[1])}</span><b>${esc(m[2].replace(/[^\x20-\u024F\u2013*]/g, '').replace(/(AM|PM)(\d)/g, '$1, $2').trim())}</b></div>`; }).join('');
  const head = header({ meta: `<button class="back" data-back="1">${ic('chev', 16, 2.4)}Back</button>`, h1: esc(shortName(x.n)), sub: `${esc(kindText(x))} · ${esc(city)}` });
  return head + `<main>${x.t ? `<section class="card"><div class="in" style="font-size:15px;line-height:1.45">${esc(x.t)}</div></section>` : ''}<div class="lab">Details</div><section class="list" style="padding:4px 16px">${kv}</section>
<div class="row" style="margin-top:2px"><button class="btn light grow" style="background:#fff" data-pick="1" aria-pressed="${isPick(city, x)}">${ic('heart', 18, 2.2)}${isPick(city, x) ? 'Saved to my picks' : 'Save to my picks'}</button><button class="btn light sq" style="background:#fff" data-share="1" aria-label="Share this place">${ic('share', 18, 2.2)}</button></div>
${vd ? `<div class="lab">Popular vegetarian dishes</div>${vd.length ? `<div class="tags veg">${vd.map(d => `<span>${esc(d)}</span>`).join('')}</div>` : '<p class="note">None of the most-ordered dishes here is clearly vegetarian by name. Ask for the vegetarian options.</p>'}` : ''}
${dishes.length ? `<div class="lab">${vd ? 'Other popular dishes' : 'Popular dishes'}</div><div class="tags">${dishes.map(d => `<span>${esc(d)}</span>`).join('')}</div>` : ''}
${vd || hidden ? `<p class="note">${vd && vd.length ? 'Vegetarian dishes are picked by name from what people order most here, and can include egg. Confirm when you order. ' : ''}${hidden ? 'Dishes that are clearly beef, pork, lamb or shellfish are left out.' : ''}</p>` : ''}
${x.m || x.w ? `<a class="btn" href="${esc(x.m || x.w)}" target="_blank" rel="noopener">${ic('food', 18)}${x.m ? 'See the full menu' : 'Restaurant website'}</a>` : ''}
${hours ? `<div class="lab">Opening hours</div><section class="list" style="padding:4px 16px">${hours}</section><p class="note">Hours are for the week they were checked${food.checked ? ` (${fShort(dt(food.checked))})` : ''}. * marks a public holiday, when hours differ.</p>` : ''}
<div class="row" style="margin-top:6px"><a class="btn grow" href="${gmaps(q)}" target="_blank" rel="noopener">${ic('nav', 18)}Directions</a><a class="btn orange grow" href="${uber(q, x.la, x.lo)}" target="_blank" rel="noopener">${ic('car', 18)}Uber</a></div></main>`;
}

// ---------- help: emergency numbers and chemists ----------
const SOS = {
  Spain: [['Any emergency', '112', 'Police, ambulance or fire'], ['Ambulance', '061', 'Medical emergencies'], ['National police', '091', 'Theft, lost passport'], ['Local police', '092', 'City police']],
  Italy: [['Any emergency', '112', 'Police, ambulance or fire'], ['Ambulance', '118', 'Medical emergencies'], ['Police', '113', 'State police']],
  France: [['Any emergency', '112', 'Police, ambulance or fire'], ['Ambulance', '15', 'SAMU medical emergencies'], ['Police', '17', 'Police']],
  Thailand: [['Tourist police', '1155', 'English spoken, 24 hours'], ['Ambulance', '1669', 'Medical emergencies'], ['Police', '191', 'Police']],
  Canada: [['Any emergency', '911', 'Police, ambulance or fire']],
  India: [['Any emergency', '112', 'Police, ambulance or fire'], ['Ambulance', '108', 'Medical emergencies'], ['Police', '100', 'Police']],
  Qatar: [['Any emergency', '999', 'Police, ambulance or fire']],
  'United Arab Emirates': [['Police', '999', 'Police'], ['Ambulance', '998', 'Medical emergencies']],
};
function helpBlock(c, g, t) {
  const known = SOS[g.country], nums = known || [['Emergency', '112', 'Works from most mobile phones']];
  const base = eatBase(c, g, t), near = base.label === 'from you' ? 'near you' : base.label === 'from the centre' ? 'near the centre' : 'near ' + base.label.replace(/^from /, '');
  const call = ([name, num, note]) => `<a class="li rowbtn" href="tel:${num}"><span class="num">${ic('phone', 15, 2.2)}</span><span class="tx"><b>${esc(name)} · ${num}</b><span>${esc(note)} · tap to call</span></span><span class="go">${ic('chev', 16, 2.2)}</span></a>`;
  return `<div class="lab">Police and ambulance${g.country ? ' in ' + esc(g.country) : ''}</div><section class="list">${nums.map(call).join('')}</section>
${known ? '' : `<p class="note">This app has no checked local numbers for ${esc(g.country || c)}. 112 connects to the emergency services from most mobile phones.</p>`}
<div class="lab">Chemists ${esc(near)}</div><section class="list" id="help-list"><div class="li"><span class="tx"><span>Finding chemists…</span></span></div></section>
<div class="lab">Hospitals ${esc(near)}</div><section class="list" id="hosp-list">${infoRow('Finding hospitals…')}</section>`;
}
function paintHelp(c) {
  const g = cityInfo(c), base = eatBase(c, g, trip());
  // Cities with a checked list use it; other cities use the one looked up by auto.js.
  const own = (window.GUIDE_HELP || {})[c], conv = (l, kind) => l.map(([name, addr, phone, flag, lat, lon]) => ({ kind, name, addr, phone, lat, lon, er: kind === 'hospital' && !!flag, hours: kind === 'pharmacy' && flag ? '24/7' : '' }));
  const places = own ? [...conv(own.chem, 'pharmacy'), ...conv(own.hosp, 'hospital')] : autoOf(c).help;
  if (!places && !autoFailed(c, 'help')) return;
  const el = $('#help-list');
  if (!el || state.tab !== 'guide' || state.city !== c || state.guideTab !== 'help') return;
  const failed = 'This list could not be loaded. Check your connection, then open this page again.';
  const draw = (box, kind, max, first, icon, label, none) => {
    const rows = (places || []).filter(p => p.kind === kind).map(p => ({ ...p, km: hav(base.p, p) })).sort((a, b) => first(b) - first(a) || a.km - b.km).slice(0, max);
    if (box) box.innerHTML = rows.length ? rows.map(p => `<div class="li"><span class="num">${ic(icon, 15)}</span><span class="tx"><b>${esc(label(p))}</b><span>${esc([`${fKm(p.km)} ${base.label}`, p.er ? 'Emergency room' : '', /24\/7/.test(p.hours) ? 'Open 24 hours' : p.hours.length <= 34 ? p.hours : '', p.addr].filter(Boolean).join(' · '))}</span>${p.phone ? `<a href="tel:${esc(p.phone.split(';')[0].replace(/[^+\d]/g, ''))}" style="font-size:13px;text-decoration:underline">${esc(p.phone.split(';')[0])}</a>` : ''}</span><a class="go" href="${gmaps(own && p.addr ? `${p.name}, ${p.addr}, ${c}` : `${p.lat},${p.lon}`)}" target="_blank" rel="noopener" aria-label="Directions to ${esc(p.name)}">${ic('nav', 16)}</a></div>`).join('') : infoRow(places ? none : failed);
  };
  draw(el, 'pharmacy', 8, p => /24\/7/.test(p.hours) ? 1 : 0, 'cross', p => /farm|pharm|chem|apot|botica/i.test(p.name) ? p.name : 'Chemist, ' + p.name, 'No chemists were found near the centre.');
  draw($('#hosp-list'), 'hospital', 6, p => p.er ? 1 : 0, 'cross', p => p.name, 'No hospitals were found nearby. Call the emergency number above.');
}

function guide() {
  const t = trip(), cs = cities(t);
  const addChip = HOSTED ? '' : `<button class="chip" data-search="1" aria-pressed="${state.search}">${ic('search', 16, 2.2)}Add city</button>`;
  const searchBox = state.search ? `<section class="card"><div class="in"><form id="cityform" class="searchrow"><label class="sr" for="cityq">City name</label><input id="cityq" type="search" placeholder="Type a city, e.g. Florence" autocomplete="off" required><button class="btn" type="submit">${ic('search', 18, 2.2)}Search</button></form><div id="cityres" class="small" style="margin-top:8px">Search for any city to add it to your guide.</div></div></section>` : '';
  if (!cs.length) return header({ meta: 'City guide', h1: 'Add a city<br>to start.', extra: `<div class="chips">${addChip}</div>` }) + `<main>${searchBox}</main>`;
  if (!cs.includes(state.city)) { const n = iso(now()); state.city = ((t.stops || []).find(s => s.to >= n && cs.includes(s.city)) || {}).city || cs[0]; }
  const c = state.city, g = cityInfo(c), stop = stopFor(t, c), written = (window.GUIDE || {})[c], found = autoOf(c).see, lists = written || found;
  const mine = customCities().some(x => x.name === c);
  const tabs = [['top', lists ? `Top ${lists.top.length}` : 'Top sights'], ['eat', 'Where to eat'], ['must', 'Must do'], ['help', 'Help']];
  const dest = `${c}, ${g.country}`;
  const head = header({
    meta: stop.added ? 'City guide · added by you' : `City guide · ${esc(fShort(dt(stop.from)))}${stop.to !== stop.from ? ' – ' + esc(fShort(dt(stop.to))) : ''}`,
    h1: `<span id="wx-h1">${esc(c)}.</span>`, sub: HOSTED ? esc(g.country) : `<span id="wx-sub">Checking the weather…</span>`,
    extra: `<div class="fc" id="wx-fc"></div><div class="chips">${addChip}${cs.map(x => `<button class="chip" data-city="${esc(x)}" aria-pressed="${x === c}">${esc(x)}</button>`).join('')}</div>`
  });
  const food = foodOf(c), help = state.guideTab === 'help', noList = 'This list could not be loaded. Check your connection, then open this page again.';
  let list; const restAll = (window.GUIDE_RESTAURANTS || {})[c], rest = state.veg ? (window.GUIDE_VEG || {})[c] : restAll, eat = state.guideTab === 'eat';
  if (eat && rest) list = eatRows(rest, eatBase(c, g, t), dest);
  else if (eat) list = infoRow(autoFailed(c, 'eat') ? noList : 'Finding restaurants. This takes a few seconds the first time…');
  else if (lists) list = (lists[state.guideTab] || []).map(([name, note, at], i) => guideRow(name, note, i + 1, at ? gmaps(at) : state.guideTab === 'top' || !written ? gmaps(name + ', ' + dest) : '')).join('') || infoRow('Nothing is listed for this city yet.');
  else list = infoRow(autoFailed(c, 'see') ? noList : 'Finding places. This takes a few seconds the first time…');
  return head + `<main>${searchBox}<div class="chips">${tabs.map(([k, l]) => `<button class="chip" data-gt="${k}" aria-pressed="${k === state.guideTab}">${esc(l)}</button>`).join('')}</div>
${eat ? eatBar(food && food.auto) + (food ? cuisineBar(food, c) : '') : ''}${help ? helpBlock(c, g, t) : eat && food ? foodSections(c, food, eatBase(c, g, t)) : `<section class="list" id="guide-list">${list}</section>`}
<div class="row" style="margin-top:4px"><a class="btn grow" href="${uber(dest)}" target="_blank" rel="noopener">${ic('car', 18)}Book an Uber</a><a class="btn light grow" style="background:#fff" href="https://www.tripadvisor.com/Search?q=${enc(c)}" target="_blank" rel="noopener">Tripadvisor${ic('ext', 16)}</a></div>
<p class="note">${HOSTED && help ? 'Emergency calls are free. The links open Google Maps.' : HOSTED && !written ? 'Lists for this city open in Google Maps.' : help ? `Emergency calls are free. ${(window.GUIDE_HELP || {})[c] ? `Chemists and hospitals are from Google Maps, checked on ${fShort(dt(window.GUIDE_HELP_CHECKED))} ${dt(window.GUIDE_HELP_CHECKED).getFullYear()}.` : 'Chemists and hospitals come from OpenStreetMap (© its contributors).'} Hours can change, so call before you go late at night. In an emergency, call the number above first. Distances are straight-line.` : eat && food && food.auto ? `Places with a description are travellers’ picks from Wikivoyage (CC BY-SA). The others are from OpenStreetMap (© its contributors). Neither has ratings. Looked up on ${fShort(dt(food.checked))}. Distances are straight-line.${state.veg ? ' Check the menu for vegetarian dishes.' : ''}` : eat && food ? `Ratings, prices and hours are from Google Maps${food.checked ? `, checked on ${fShort(dt(food.checked))} ${dt(food.checked).getFullYear()}` : ''}. Prices are Google’s estimate per person. Distances are straight-line.${RULES ? ' Steak, grill, burger and seafood places are left out.' : ''}${state.veg ? ' “Vegetarian dishes” is what Google lists for the place; menus change, so check before you go.' : ''}` : eat && rest && state.veg ? `“All vegetarian” and “All vegan” are how Google lists the place. “Veg options” means it came up in Google’s results for vegetarian restaurants, so check the menu. Ratings checked on ${fShort(dt(window.GUIDE_RESTAURANTS_CHECKED))} ${dt(window.GUIDE_RESTAURANTS_CHECKED).getFullYear()}.` : eat && rest ? `Ratings are Google ratings as checked on ${fShort(dt(window.GUIDE_RESTAURANTS_CHECKED))} ${dt(window.GUIDE_RESTAURANTS_CHECKED).getFullYear()}; they change over time. Distances are straight-line.` : eat ? '' : written ? 'These are suggestions written for this app, not live Tripadvisor rankings.' : lists ? 'From Wikivoyage, a free travel guide written by travellers (CC BY-SA), and Wikidata. The best known places come first. Check opening times before you go.' : ''}</p>
${mine ? `<button class="btn light" data-remove="${esc(c)}" style="background:#fff;align-self:flex-start">Remove ${esc(c)} from my guide</button>` : ''}</main>`;
}
async function paintGuideWeather() {
  if (HOSTED) return paintLinks();
  const t = trip(), c = state.city; if (!c || !cityInfo(c)) return;
  const stop = stopFor(t, c);
  if (state.guideTab === 'help') paintHelp(c);
  const w = await weather(c, stop.from, stop.to);
  if (state.tab !== 'guide' || state.city !== c) return;
  const h = $('#wx-h1'), s = $('#wx-sub'), f = $('#wx-fc'); if (!h) return;
  if (!w) { s.textContent = 'Weather is not available right now.'; return; }
  const d0 = w.days[0], [, word] = WX(d0.code);
  h.innerHTML = `${esc(c)},<br>${Math.round(d0.max)}° and ${esc(word)}.`;
  s.textContent = w.mode === 'Forecast' ? `Forecast for ${fDay(d0.date)}` : `Typical for your dates, based on last year`;
  f.innerHTML = w.days.slice(1, 4).map(x => `<span>${ic(WX(x.code)[0], 20, 2)}<span><b>${Math.round(x.max)}°</b><em>${esc(fDay(x.date).slice(0, -4))}</em></span></span>`).join('');
}
// Hosted copy: lists that need an outside service open in Google Maps instead.
function paintLinks() {
  const c = state.city, g = cityInfo(c); if (!c || !g) return;
  const dest = `${c}, ${g.country}`, el = $('#guide-list'), h = $('#help-list');
  if (h) h.closest('section').previousElementSibling.remove(), h.remove();
  if (!el || (window.GUIDE || {})[c]) return;
  if (state.guideTab === 'top') el.innerHTML = guideRow('Top sights', 'Open the list in Google Maps', 1, gsearch('top sights in ' + dest)) + guideRow('Museums and galleries', 'Open the list in Google Maps', 2, gsearch('museums in ' + dest)) + guideRow('Parks and viewpoints', 'Open the list in Google Maps', 3, gsearch('parks and viewpoints in ' + dest));
  if (state.guideTab === 'eat') el.innerHTML = guideRow(state.veg ? 'Vegetarian restaurants' : 'Best restaurants', 'Open the list in Google Maps', ic('food', 16), gsearch((state.veg ? 'vegetarian restaurants in ' : 'best restaurants in ') + dest)) + guideRow('Indian restaurants', 'Open the list in Google Maps', ic('food', 16), gsearch('indian restaurants in ' + dest));
}
// Well-known places around the centre, for the sights list: [{ id, name, note, links, sight }].
async function wikiPlaces(c, g) {
  // Wikidata: things with a location within 12 km, ranked by how many language editions write about them.
  const q = `SELECT ?item ?itemLabel ?itemDescription ?links WHERE { SERVICE wikibase:around { ?item wdt:P625 ?loc . bd:serviceParam wikibase:center "Point(${g.lon} ${g.lat})"^^geo:wktLiteral . bd:serviceParam wikibase:radius "12" . } ?item wikibase:sitelinks ?links . FILTER(?links > 8) SERVICE wikibase:label { bd:serviceParam wikibase:language "en". } } ORDER BY DESC(?links) LIMIT 150`;
  const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + enc(q), { headers: { Accept: 'application/sparql-results+json' } });
  const j = await r.json(), seen = new Set();
  const bad = /\b(city|town|village|comune|commune|municipality|capital|province|prefecture|district|region|state|duchy|republic|kingdom|empire|council|university|institute|academy|college|school|station|football|stadium|club|team|league|airport|airline|company|county|neighbou?rhood|suburb|quarter|election|conspiracy|war|battle|siege|treaty|newspaper|river|island|festival|olympics|championships?|language|agency|organi[sz]ation|intergovernmental|attacks?|terrorist|games|olympiad|tournament|competition|revolution|massacre|riots?|uprising|dynasty|government|ministry|political|party|bank|corporation|manufacturer|brand|publisher|magazine|broadcaster|channel|film|album|song|novel|painting|sculpture by|agreement|protocol|conference|summit|exposition|world's fair|family|people|ethnic|dialect|cuisine|dish|disaster|fire|crash|accident|earthquake|flood|pandemic|strike|protests?|incident|bombing|shooting|murder|trial|coup|law|constitution|declaration|code|standard|award|prize|order of|medal)\b/i;
  // Things a visitor can actually go to are listed first.
  const sight = /residence|museum|gallery|tower|cathedral|church|basilica|chapel|abbey|monastery|temple|mosque|synagogue|shrine|pagoda|palace|castle|fort|citadel|monument|memorial|landmark|statue|fountain|arch\b|gate\b|bridge|square|plaza|piazza|park|garden|zoo|aquarium|beach|promenade|boulevard|avenue|street|market|bazaar|theatre|theater|opera|concert hall|library|observatory|viewpoint|hill|mountain|lake|waterfall|canal|harbou?r|pier|lighthouse|ruins|archaeolog|amphitheat|aqueduct|mausoleum|tomb|cemetery|old town|historic|heritage|attraction|building|skyscraper|house|villa|hall\b|cable car|funicular/i;
  // Only the first words of a description say what the thing is; the rest is often where it is ("castle on the river ...").
  const kind = p => p.note.split(/,|\s(?:in|on|at|near|by|from|located|situated|dedicated|held|that|which)\s/)[0];
  const places = j.results.bindings.map(x => ({ id: x.item.value.split('/').pop(), links: +x.links.value, name: x.itemLabel.value, note: (x.itemDescription || {}).value || 'Place of interest' }))
    .filter(p => p.name !== c && !/^Q\d+$/.test(p.name) && !/^\d{4}\b|grand prix/i.test(p.name) && !bad.test(kind(p)) && !seen.has(p.name) && seen.add(p.name));
  return places.map(p => ({ ...p, sight: sight.test(kind(p)) }));
}
// The cities of the trip that are still ahead, with the dates you are there.
const homeStops = t => { const today = iso(dayStart(now())); return ((t || {}).stops || []).filter(s => s.to >= today && cityInfo(s.city)); };
async function paintTripWeather(t) {
  const stops = homeStops(t); let typical = false, forecast = false;
  await Promise.all(stops.map(async (s, i) => {
    const w = await weather(s.city, s.from, s.to), a = $('#hw-' + i), b = $('#hwc-' + i);
    if (!a || !b || state.tab !== 'home') return;
    if (!w) { a.textContent = '–'; b.textContent = 'Not available'; return; }
    const avg = k => Math.round(w.days.reduce((m, d) => m + d[k], 0) / w.days.length);
    const tally = {}; for (const d of w.days) { const k = WX(d.code).join('|'); tally[k] = (tally[k] || 0) + 1; }
    const [icon, word] = Object.keys(tally).sort((x, y) => tally[y] - tally[x])[0].split('|');
    a.innerHTML = `${ic(icon, 20, 2)}${avg('max')}°<small>/ ${avg('min')}°</small>`;
    b.textContent = word.charAt(0).toUpperCase() + word.slice(1);
    if (w.mode === 'Forecast') forecast = true; else typical = true;
  }));
  const n = $('#home-wx-note'); if (!n || state.tab !== 'home') return;
  n.textContent = typical ? `${forecast ? 'Stops more than 14 days away show' : 'This is'} what your travel dates were like last year, as a guide. The real forecast appears 14 days before each stop.` : forecast ? 'Forecast for your travel dates.' : '';
}
async function paintHomeWeather() {
  if (HOSTED) return;
  const e = nextEvent(); if (!e) { if (EDIT && nextTrip()) paintTripWeather(nextTrip()); return; }
  paintTripWeather((state.data.trips || []).find(x => (x.items || []).includes(e.it)));
  const key = e.port ? e.port.name.replace(/\s*\(.*\)/, '') : e.it.city;
  const city = Object.keys(window.GUIDE || {}).find(k => key && (k === key || key.includes(k) || k.includes(key))) || (key && cityInfo(key) ? key : null); if (!city) return;
  const w = await weather(city, iso(e.t), iso(e.t)); const el = $('#wx-home');
  if (!w || !el || state.tab !== 'home') return;
  el.innerHTML = `${esc(city)} · ${ic(WX(w.days[0].code)[0], 16, 2)} ${Math.round(w.days[0].max)}°`;
  el.style.cssText = 'display:inline-flex;align-items:center;gap:5px';
}

let mapObj = null;
function mapPoints(t) {
  const pts = [];
  for (const it of t.items || []) {
    if (it.type === 'cruise' && (it.ports || []).length) it.ports.forEach((p, i) => { if (p.lat != null && !(i === it.ports.length - 1 && p.name === it.ports[0].name)) pts.push({ lat: p.lat, lon: p.lon, kind: i === 0 ? 'cruise' : 'port', icon: 'ship', name: p.name, sub: `${fDay(dt(p.date))}${p.note ? ' · ' + p.note : ''}`, q: i === 0 ? placeQuery(it) : p.name }); });
    else if (it.lat != null) pts.push({ lat: it.lat, lon: it.lon, kind: it.type, icon: TYPE_ICON[it.type], name: it.title, sub: `${fDay(itemStart(it))}`, q: placeQuery(it) });
  }
  for (const s of t.stops || []) if (s.lat != null) pts.push({ lat: s.lat, lon: s.lon, kind: 'port', icon: 'pin', name: s.city, sub: s.from === s.to ? fDay(dt(s.from)) : `${fShort(dt(s.from))} – ${fShort(dt(s.to))}`, q: `${s.city}, ${s.country || ''}` });
  return pts;
}
function mapScreen() {
  const t = trip(), pts = mapPoints(t), e = nextEvent();
  const target = e && e.trip === t ? e : null;
  const q = target ? (target.port ? target.port.name : placeQuery(target.it)) : (pts[0] || {}).q;
  const lat = target ? (target.port || target.it).lat : (pts[0] || {}).lat, lon = target ? (target.port || target.it).lon : (pts[0] || {}).lon;
  const card = q ? `<article class="card"><div class="in"><span class="tagy">${target ? esc(rel(target.t, now())) + ' · ' + esc(target.verb.replace(/^you(’re)? /, '').replace(/\.$/, '')) : 'On this trip'}</span><h3 style="font-size:24px;font-weight:800;letter-spacing:-.02em">${esc(target ? (target.port ? target.port.name : target.it.title) : pts[0].name)}</h3><div class="small">${esc(target ? target.sub : pts[0].sub)}</div></div>${PERF}<div class="ft"><a class="btn" style="flex:1.7" href="${gmaps(q)}" target="_blank" rel="noopener">${ic('nav', 18)}Directions</a><a class="btn orange grow" href="${uber(q, lat, lon)}" target="_blank" rel="noopener">${ic('car', 18)}Uber</a></div></article>` : '';
  const chips = (state.data.trips || []).length > 1 ? `<div class="chips">${state.data.trips.map(x => `<button class="chip" data-trip="${esc(x.id)}" aria-pressed="${x.id === t.id}">${esc(x.name)}</button>`).join('')}</div>` : '';
  return `<div id="map" role="img" aria-label="Map of the places on this trip"></div><main>${chips}${card}<div class="chips">${pts.map((p, i) => `<button class="chip" data-pt="${i}">${ic(p.icon, 18)}${esc(p.name.replace(/\s*\(.*\)/, ''))}</button>`).join('')}</div>${pts.length ? '' : '<p class="note">No places with a location on this trip yet.</p>'}</main>`;
}
function paintMap() {
  const el = $('#map'); if (!el) return;
  if (mapObj) { mapObj.remove(); mapObj = null; }
  if (!window.L) { el.innerHTML = '<p class="note" style="padding:24px">The map needs a connection to load.</p>'; return; }
  const t = trip(), pts = mapPoints(t); if (!pts.length) return;
  const L = window.L;
  mapObj = L.map(el, { zoomControl: false, attributionControl: true });
  if (HOSTED) { mapObj.setView([pts[0].lat, pts[0].lon], 5); L.geoJSON(window.LAND || { type: 'FeatureCollection', features: [] }, { interactive: false, style: { color: '#CFC8E6', weight: 1, fillColor: '#FFFDF8', fillOpacity: 1 } }).addTo(mapObj); mapObj.attributionControl.setPrefix(false).addAttribution('Natural Earth'); }
  // OpenStreetMap refuses map tiles ("Access blocked") unless the request says which site it comes from.
  // The rest of the app sends no referrer at all (index.html), so the site's address is sent for the map tiles only.
  if (!HOSTED) L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors', referrerPolicy: 'strict-origin-when-cross-origin' }).addTo(mapObj);
  const marks = pts.map(p => L.marker([p.lat, p.lon], { icon: L.divIcon({ className: '', html: `<div class="pin ${p.kind}">${ic(p.icon, 16, 2)}</div>`, iconSize: [34, 34], iconAnchor: [17, 17] }), title: p.name }).addTo(mapObj).bindPopup(`<b>${esc(p.name)}</b><br>${esc(p.sub)}`));
  if (HOSTED) { const seen = new Set(); marks.forEach((m, i) => { const n = pts[i].kind === 'hotel' ? '' : pts[i].name.replace(/\s*\(.*\)/, ''); if (!n || seen.has(n)) return; seen.add(n); m.bindTooltip(n, { permanent: true, direction: 'bottom', offset: [0, 14], className: 'nm' }); }); }
  const route = pts.filter(p => (p.kind === 'cruise' || p.kind === 'port') && p.icon === 'ship').map(p => [p.lat, p.lon]);
  if (route.length > 1) L.polyline(route.concat([route[0]]), { color: '#2B78B0', weight: 3, dashArray: '2 8', lineCap: 'round' }).addTo(mapObj);
  mapObj.fitBounds(L.latLngBounds(pts.map(p => [p.lat, p.lon])).pad(0.2), { maxZoom: HOSTED ? 6 : 13 });
  mapObj._tw = { pts, marks };
}

const installBlock = () => `<div class="sec" style="margin-top:6px"><h2>Install the app</h2></div>
${standalone() ? '<p class="note">Installed. You are using the app version now.</p>' : installEvt ? `<button class="btn" id="install" style="align-self:flex-start">${ic('home', 18)}Install on this device</button><p class="note">Puts Trip Wallet in your Dock or Start menu and opens it in its own window.</p>` : `<p class="note"><b>Computer, Chrome or Edge:</b> click the install icon at the right end of the address bar, or open the ⋮ menu → Cast, save and share → Install page as app.<br><b>Mac, Safari:</b> File → Add to Dock.<br><b>iPhone:</b> Share → Add to Home Screen. <b>Android:</b> ⋮ menu → Add to Home screen.</p>`}`;

// ---------- my trips, forms and backup ----------
const tripRows = () => (state.data.trips || []).map(t => `<div class="li"><span class="num">${ic('cal', 15, 2)}</span><button class="tx rowbtn" data-tab="trip" data-trip="${esc(t.id)}"><b>${esc(t.name)}</b><span>${esc(fShort(dt(t.start)))} – ${esc(fShort(dt(t.end)))} ${dt(t.end).getFullYear()} · ${(t.items || []).length} booking${(t.items || []).length === 1 ? '' : 's'}</span></button><button class="copy" data-deltrip="${esc(t.id)}">Delete</button></div>`).join('');
const backupRow = () => `<div class="row" style="margin-top:0"><button class="btn light" id="backup" style="background:#fff">Save a backup file</button><label class="btn light" style="background:#fff;cursor:pointer">Restore from a backup<input type="file" id="restore" accept="application/json,.json" hidden></label></div>`;
function more() {
  const trips = state.data.trips || [];
  const head = header({ meta: HOSTED ? 'Private to your Claude account' : 'Kept on this phone or computer only', h1: `${trips.length ? 'Your trips,' : 'No trips yet,'}<br>your wallet.`, extra: `<div class="row"><button class="btn" data-form="trip">${ic('plus', 18, 2.4)}Add a trip</button></div>` });
  const rows = tripRows();
  return head + `<main>${rows ? `<div class="sec"><h2>My trips</h2></div><section class="list">${rows}</section>` : ''}
<div class="sec" style="margin-top:6px"><h2>Backup</h2></div>
${backupRow()}
<p class="note">${HOSTED ? 'Your trips are stored with this page, so your phone and computer show the same bookings. Restoring a backup replaces the trips shown here.' : 'Your trips live only in this browser. Clearing the browser’s data, or changing phone, loses them, so save a backup file now and then. Restoring a backup replaces the trips shown here.'}</p>
${HOSTED ? '' : installBlock()}
<div class="sec" style="margin-top:6px"><h2>Privacy</h2></div>
<p class="note">${HOSTED ? 'Only you can open this page unless you share it. Anyone you share it with can see every booking and reference in it. This copy cannot show live weather or street maps; the Directions and Google Maps buttons open the real map.' : `There is no account and no sign-in. What you type stays on this device. To show weather, maps, places and a hotel’s address, the app asks public services (Open-Meteo, OpenStreetMap, Wikidata) using only the city or hotel name.`}</p></main>`;
}
const cityLabel = x => `${x.name}${x.region && x.region !== x.name ? ', ' + x.region : ''}${x.country ? ', ' + x.country : ''}`;
function formScreen() {
  const f = state.form, t = (state.data.trips || []).find(x => x.id === f.trip), v = (t && f.i != null && (t.items || [])[f.i]) || f.pre || {}, stops = t ? t.stops || [] : [];
  const d10 = s => (s || '').slice(0, 10), tm = s => hasTime(s) ? s.slice(11, 16) : '', s0 = stops.find(s => s.city === v.city) || stops[0] || {};
  const inp = (id, label, attrs = '', val = '') => `<div><label for="f-${id}">${label}</label><input id="f-${id}" name="${id}" value="${esc(val || '')}" ${attrs}></div>`;
  const two = (a, b) => `<div class="two">${a}${b}</div>`;
  const citySel = label => stops.length ? `<div><label for="f-city">${label}</label><select id="f-city" name="city">${stops.map(s => `<option${s.city === s0.city ? ' selected' : ''}>${esc(s.city)}</option>`).join('')}</select></div>` : '';
  const cityPick = label => `<div><label for="f-cityq">${label}</label><div class="searchrow"><input id="f-cityq" type="search" placeholder="Type a city, e.g. Paris" autocomplete="off" value="${esc(f.city ? f.city.name : '')}"><button class="btn" type="button" data-find="1">${ic('search', 18, 2.2)}Find</button></div><div id="f-cityres" class="small" style="margin-top:8px">${f.city ? `Chosen: <b>${esc(cityLabel(f.city))}</b>` : 'Type the city, press Find, then pick it from the list.'}</div></div>`;
  let h1, body;
  if (f.kind === 'trip') { h1 = 'Add a trip.'; body = cityPick('Where are you going?') + two(inp('from', 'Arrive', 'type="date" required'), inp('to', 'Leave', 'type="date" required')) + inp('name', 'Trip name (optional)', 'maxlength="40" placeholder="e.g. Summer holiday"') + '<p class="note">More cities, flights and hotels can be added after this.</p>'; }
  else if (f.kind === 'city') { h1 = 'Add a city.'; body = cityPick('Which city?') + two(inp('from', 'Arrive', 'type="date" required'), inp('to', 'Leave', 'type="date" required')); }
  else if (f.kind === 'paste') { h1 = 'Paste your<br>booking email.'; body = `<div><label for="f-text">Booking email text</label><textarea id="f-text" name="text" rows="11" required placeholder="Open the booking email, select all of it, copy, and paste it here."></textarea></div><p class="note">Works with flight, hotel and cruise confirmations. The text is read on this phone or computer only and is not sent anywhere. You check the details on the next screen before anything is saved.</p>`; }
  else if (f.kind === 'hotel') { h1 = f.i != null ? 'Edit hotel.' : 'Add a hotel.'; body = inp('title', 'Hotel name', 'required maxlength="80" placeholder="As written on your booking"', v.title) + citySel('City') + two(inp('start', 'Check-in', 'type="date" required', d10(v.start) || s0.from), inp('end', 'Check-out', 'type="date" required', d10(v.end) || s0.to)) + inp('ref', 'Booking number (optional)', 'maxlength="40" autocomplete="off"', v.ref) + inp('detail', 'Guests and rooms (optional)', 'maxlength="60" placeholder="e.g. 2 adults · 1 room"', v.detail) + inp('addr', 'Address (optional)', 'maxlength="160" placeholder="Leave empty and the app will try to find it"', v.addrAuto ? '' : v.addr) + inp('phone', 'Hotel phone (optional)', 'type="tel" maxlength="30"', v.phone); }
  else if (f.kind === 'flight') { const [a, b] = (v.title || '').split(' → '); h1 = f.i != null ? 'Edit flight.' : 'Add a flight.'; body = two(inp('fromc', 'From', 'required maxlength="40" placeholder="e.g. Delhi"', a), inp('toc', 'To', 'required maxlength="40" placeholder="e.g. Paris"', b)) + two(inp('date', 'Date', 'type="date" required', d10(v.start) || s0.from), inp('time', 'Departs', 'type="time" required', tm(v.start))) + two(inp('airline', 'Airline', 'maxlength="40" placeholder="e.g. Air India"', v.provider === 'Flight' ? '' : v.provider), inp('flight', 'Flight number', 'maxlength="12" placeholder="e.g. AI 143"', v.flight)) + inp('via', 'Stops on the way (optional)', 'maxlength="40" placeholder="e.g. Doha"', v.via) + ((v.bookings || []).length ? v.bookings.map((b, k) => two(inp('bref' + k, `${esc(b.who)}: reference`, 'maxlength="40" autocomplete="off"', b.ref), inp('bnote' + k, 'Seat or note', 'maxlength="60"', b.note))).join('') : inp('ref', 'Booking reference (optional)', 'maxlength="40" autocomplete="off"', (v.refs || [])[0])); }
  else if (f.kind === 'event') { h1 = f.i != null ? 'Edit event.' : 'Add an event.'; body = inp('title', 'Event name', 'required maxlength="80" placeholder="e.g. Coldplay concert"', v.title) + inp('place', 'Venue and city', 'required maxlength="100"', v.place) + two(inp('date', 'Date', 'type="date" required', d10(v.start) || s0.from || (t && t.start)), inp('time', 'Starts', 'type="time" required', tm(v.start))) + two(inp('tickets', 'Tickets (optional)', 'type="number" min="1" max="99"', v.tickets), inp('detail', 'Seats or stand (optional)', 'maxlength="60"', v.detail)) + inp('line', 'Booked with (optional)', 'maxlength="40" placeholder="e.g. BookMyShow"', v.provider === 'Event' ? '' : v.provider) + inp('ref', 'Booking ID (optional)', 'maxlength="40" autocomplete="off"', v.ref); }
  else { h1 = f.i != null ? 'Edit cruise.' : 'Add a cruise.'; body = inp('title', 'Ship name', 'required maxlength="60"', v.title) + inp('line', 'Cruise line (optional)', 'maxlength="40"', v.provider === 'Cruise' ? '' : v.provider) + citySel('Sails from') + two(inp('date', 'Sails on', 'type="date" required', d10(v.start) || s0.from), inp('time', 'At', 'type="time"', tm(v.start))) + two(inp('rdate', 'Returns on', 'type="date" required', d10(v.end) || s0.to), inp('rtime', 'At', 'type="time"', tm(v.end))) + inp('ref', 'Reservation number (optional)', 'maxlength="40" autocomplete="off"', v.ref) + inp('detail', 'Cabin and guests (optional)', 'maxlength="60" placeholder="e.g. Cabin 8042 · 2 guests"', v.detail); }
  return header({ meta: `<button class="back" data-cancel="1">${ic('chev', 16, 2.4)}Back</button>`, h1, sub: t && f.kind !== 'trip' ? esc(t.name) : '' }) + `<main><form id="twform" class="form" autocomplete="off"><div class="err" id="f-err" role="alert" hidden></div>${f.pre ? `<p class="tip"><b>Filled in from your email${f.of > 1 ? ` · booking ${f.n} of ${f.of}` : ''}.</b> Check every detail against the email before you save. Boxes left empty could not be read.</p>` : ''}${body}<div class="row" style="margin-top:10px"><button class="btn grow" type="submit">${f.kind === 'paste' ? 'Read it' : 'Save'}</button><button class="btn light" type="button" data-cancel="1" style="background:#fff">Cancel</button></div></form></main>`;
}
const uid = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// Keeps each trip's dates in step with its cities and bookings, then writes everything to this device.
function saveLocal() {
  const d = state.data;
  for (const t of d.trips) {
    t.items = (t.items || []).sort((a, b) => itemStart(a) - itemStart(b));
    t.stops = (t.stops || []).sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
    const ds = [...t.stops.flatMap(s => [s.from, s.to]), ...t.items.flatMap(it => [it.start, it.end])].filter(Boolean).map(x => x.slice(0, 10)).sort();
    if (ds.length) { t.start = ds[0]; t.end = ds[ds.length - 1]; }
    // A trip that was not given a name is named after its cities.
    const cs = t.stops.map(s => s.city).filter((c, i, a) => a.indexOf(c) === i);
    if (t.auto && cs.length) t.name = cs.length === 1 ? cs[0] : cs.length === 2 ? `${cs[0]} & ${cs[1]}` : `${cs[0]}, ${cs[1]} & more`;
  }
  d.trips.sort((a, b) => dt(a.start) - dt(b.start));
  if (HOSTED) return storeSave(d);
  if (CLOUD) return cloudSave(d);
  localStorage.setItem(LS.my, JSON.stringify(d));
}
// Supabase copy: sends the trips with the passcode. The server refuses the save when the bookings changed since they
// were loaded (another device, or the daily email check), and the app then shows the newer ones.
let cloudAt = null, cloudQueue = Promise.resolve(), cloudBad = false;
function cloudSave(d) {
  const trips = JSON.parse(JSON.stringify(d.trips));
  cloudQueue = cloudQueue.then(async () => {
    if (cloudBad) return;
    const pass = localStorage.getItem(LS.pass);
    let r = null;
    try { r = await rpc('travel_save', { p_passcode: pass, p_trips: trips, p_updated_at: cloudAt }); } catch (e) {}
    if (r && r.ok) {
      cloudAt = state.updatedAt = r.updated_at; state.offline = false;
      localStorage.setItem(LS.data, JSON.stringify({ data: { ...state.data, trips }, updated_at: cloudAt }));
      if (state.saveErr) { state.saveErr = ''; if (!state.form) render(); }
      return;
    }
    // Not saved: drop any later queued change too, and go back to what the server (or the last good copy) has.
    cloudBad = true;
    const msg = r && r.error === 'conflict' ? 'Your bookings had changed somewhere else, so your last change was not saved. The newest ones are shown: please make the change again.' : 'Your last change was not saved. Check your connection and try again.';
    const tid = state.trip;
    try { const x = await load(pass); if (!x.ok) throw 0; }
    catch (e) { const c = JSON.parse(localStorage.getItem(LS.data) || 'null'); if (c) useData(c.data, c.updated_at); state.offline = true; }
    if ((state.data.trips || []).some(t => t.id === tid)) state.trip = tid;
    state.saveErr = msg; state.detail = null; state.form = null; render();
    setTimeout(() => { cloudBad = false; }, 0);
  });
}
// Hosted copy: one document, trips/main = { json: the trips as text, updated_at }.
let store = null, storeQueue = Promise.resolve();
function storeSave(d) {
  const json = JSON.stringify(d), at = state.updatedAt;
  storeQueue = storeQueue.then(async () => {
    try { if (!store) throw 0; await store.set({ json, updated_at: at || '' }); state.saveErr = ''; }
    catch (e) { state.saveErr = 'Your last change was not saved. Reload the page and try again.'; render(); }
  });
}
async function storeLoad() {
  const late = new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 12000));
  const read = (async () => { const db = window.claude && await window.claude.use('db'); if (!db) throw 0; const ref = db.doc('trips/main'), snap = await ref.get(); if (!snap.exists && snap.metadata && snap.metadata.fromCache) throw 0; return { ref, v: snap.exists ? snap.data() : null }; })();
  const { ref, v } = await Promise.race([read, late]);
  store = ref;
  const d = v ? JSON.parse(v.json) : { owner: 'Me', trips: [] };
  useData(d, (v && v.updated_at) || null);
}
// Finds a hotel's position and street address on OpenStreetMap, only if it lies in or near the chosen city.
async function findPlace(name, stop) {
  if (HOSTED) return null;
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&accept-language=en&q=${enc(name + ', ' + stop.city)}`);
    const x = (await r.json())[0]; if (!x) return null;
    const p = { lat: +x.lat, lon: +x.lon }, a = x.address || {};
    if (stop.lat != null && hav(p, stop) > 60) return null;
    p.addr = [[a.road, a.house_number].filter(Boolean).join(' '), [a.postcode, a.city || a.town || a.village || stop.city].filter(Boolean).join(' '), a.country].filter(Boolean).join(', ');
    return p;
  } catch (e) { return null; }
}
async function submitForm(form) {
  const f = state.form, q = Object.fromEntries(new FormData(form)), g = k => String(q[k] || '').trim();
  const fail = m => { const e = $('#f-err'); e.textContent = m; e.hidden = false; e.scrollIntoView({ block: 'center' }); };
  let t = (state.data.trips || []).find(x => x.id === f.trip);
  if (f.kind === 'paste') {
    const found = parseBooking(q.text, (t && t.stops) || []);
    if (!found.length) return fail('No flight, hotel or cruise could be found in that text. Copy the whole email and try again, or add the booking with the buttons instead.');
    state.form = { ...found[0], trip: f.trip, i: null, city: null, queue: found.slice(1), n: 1, of: found.length };
    window.scrollTo(0, 0); return render();
  }
  if (f.kind === 'trip' || f.kind === 'city') {
    if (!f.city) return fail('Press Find and pick the city from the list first.');
    if (g('to') < g('from')) return fail('The leaving date is before the arriving date.');
    const stop = { city: f.city.name, from: g('from'), to: g('to'), lat: f.city.lat, lon: f.city.lon, country: f.city.country };
    if (f.kind === 'trip') { t = { id: uid(), name: g('name') || f.city.name, auto: !g('name'), stops: [stop], items: [] }; state.data.trips.push(t); }
    else { t.stops = (t.stops || []).filter(s => s.city !== stop.city); t.stops.push(stop); }
    state.city = stop.city;
  } else {
    const old = f.i != null ? t.items[f.i] : {}, stop = (t.stops || []).find(s => s.city === g('city')) || {};
    let it;
    if (f.kind === 'hotel') {
      if (g('end') <= g('start')) return fail('Check-out has to be after check-in.');
      it = { ...old, type: 'hotel', provider: old.provider || 'Hotel', title: g('title'), start: g('start'), end: g('end'), ref: g('ref'), detail: g('detail'), city: g('city'), phone: g('phone') };
      delete it.nights;
      const moved = it.title !== old.title || it.city !== old.city;
      if (g('addr')) { it.addr = g('addr'); it.addrAuto = false; } else if (!old.addrAuto || moved) { it.addr = ''; it.addrAuto = false; }
      if (moved || it.lat == null || !it.addr) {
        const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Finding the hotel…';
        const p = stop.city ? await findPlace(it.title, stop) : null;
        if (p) { it.lat = p.lat; it.lon = p.lon; if (!it.addr && p.addr) { it.addr = p.addr; it.addrAuto = true; } } else if (moved) { delete it.lat; delete it.lon; }
      }
    } else if (f.kind === 'flight') {
      it = { ...old, type: 'flight', provider: g('airline') || 'Flight', title: `${g('fromc')} → ${g('toc')}`, start: `${g('date')}T${g('time')}`, flight: g('flight'), via: g('via'), refs: g('ref') ? [g('ref')] : [], city: g('toc') };
      if ((old.bookings || []).length) { it.refs = old.refs; it.bookings = old.bookings.map((b, k) => ({ ...b, ref: g('bref' + k), note: g('bnote' + k) })); }
    } else if (f.kind === 'event') {
      const moved = g('place') !== old.place;
      it = { ...old, type: 'event', provider: g('line') || 'Event', title: g('title'), start: `${g('date')}T${g('time')}`, place: g('place'), city: moved ? g('place').split(',').pop().trim() : old.city, tickets: +g('tickets') || undefined, detail: g('detail'), ref: g('ref') };
      if (moved) { delete it.lat; delete it.lon; }
    } else {
      const start = `${g('date')}T${g('time') || '17:00'}`, end = `${g('rdate')}T${g('rtime') || '07:00'}`;
      if (end <= start) return fail('The return has to be after the sailing date.');
      it = { ...old, type: 'cruise', provider: g('line') || 'Cruise', title: g('title'), start, end, ref: g('ref'), detail: g('detail'), city: g('city'), lat: stop.lat ?? (g('city') === old.city ? old.lat : undefined), lon: stop.lon ?? (g('city') === old.city ? old.lon : undefined) };
      delete it.nights;
    }
    if (f.i != null) t.items[f.i] = it; else t.items.push(it);
  }
  const rest = f.queue || [];
  saveLocal(); state.trip = t.id; state.form = rest.length ? { ...rest[0], trip: t.id, i: null, city: null, queue: rest.slice(1), n: f.n + 1, of: f.of } : null; state.detail = null; state.tab = 'trip'; window.scrollTo(0, 0); render();
}

// ---------- friends' copy: read a pasted booking email. Everything here runs on the device; nothing is sent anywhere. ----------
const AIRLINES = { AI: 'Air India', IX: 'Air India Express', '6E': 'IndiGo', UK: 'Vistara', SG: 'SpiceJet', QP: 'Akasa Air', QR: 'Qatar Airways', EK: 'Emirates', EY: 'Etihad', FZ: 'flydubai', G9: 'Air Arabia', WY: 'Oman Air', GF: 'Gulf Air', KU: 'Kuwait Airways', SV: 'Saudia', TK: 'Turkish Airlines', SQ: 'Singapore Airlines', TR: 'Scoot', TG: 'Thai Airways', FD: 'Thai AirAsia', AK: 'AirAsia', D7: 'AirAsia X', VZ: 'Thai Vietjet', VJ: 'Vietjet', VN: 'Vietnam Airlines', MH: 'Malaysia Airlines', OD: 'Batik Air', GA: 'Garuda Indonesia', CX: 'Cathay Pacific', UL: 'SriLankan', NH: 'ANA', JL: 'Japan Airlines', KE: 'Korean Air', OZ: 'Asiana', CA: 'Air China', MU: 'China Eastern', CZ: 'China Southern', QF: 'Qantas', NZ: 'Air New Zealand', BA: 'British Airways', VS: 'Virgin Atlantic', LH: 'Lufthansa', LX: 'Swiss', OS: 'Austrian', AF: 'Air France', KL: 'KLM', IB: 'Iberia', VY: 'Vueling', AZ: 'ITA Airways', TP: 'TAP Air Portugal', AY: 'Finnair', SK: 'SAS', LO: 'LOT', FR: 'Ryanair', U2: 'easyJet', W6: 'Wizz Air', UA: 'United', AA: 'American Airlines', DL: 'Delta', AC: 'Air Canada', ET: 'Ethiopian', KQ: 'Kenya Airways', MS: 'EgyptAir', RJ: 'Royal Jordanian' };
const AIRPORTS = { DEL: 'Delhi', BOM: 'Mumbai', BLR: 'Bengaluru', MAA: 'Chennai', HYD: 'Hyderabad', CCU: 'Kolkata', ATQ: 'Amritsar', AMD: 'Ahmedabad', COK: 'Kochi', GOI: 'Goa', GOX: 'Goa', PNQ: 'Pune', JAI: 'Jaipur', LKO: 'Lucknow', IXC: 'Chandigarh', TRV: 'Thiruvananthapuram', SXR: 'Srinagar', IXL: 'Leh', VNS: 'Varanasi', GAU: 'Guwahati', BBI: 'Bhubaneswar', NAG: 'Nagpur', IDR: 'Indore', UDR: 'Udaipur', IXB: 'Bagdogra', DED: 'Dehradun', DOH: 'Doha', DXB: 'Dubai', AUH: 'Abu Dhabi', SHJ: 'Sharjah', MCT: 'Muscat', BAH: 'Bahrain', KWI: 'Kuwait', RUH: 'Riyadh', JED: 'Jeddah', IST: 'Istanbul', SIN: 'Singapore', BKK: 'Bangkok', DMK: 'Bangkok', HKT: 'Phuket', CNX: 'Chiang Mai', USM: 'Koh Samui', KBV: 'Krabi', KUL: 'Kuala Lumpur', DPS: 'Bali', CGK: 'Jakarta', HAN: 'Hanoi', SGN: 'Ho Chi Minh City', DAD: 'Da Nang', HKG: 'Hong Kong', NRT: 'Tokyo', HND: 'Tokyo', KIX: 'Osaka', ICN: 'Seoul', PEK: 'Beijing', PVG: 'Shanghai', CMB: 'Colombo', MLE: 'Malé', KTM: 'Kathmandu', DAC: 'Dhaka', LHR: 'London', LGW: 'London', MAN: 'Manchester', EDI: 'Edinburgh', DUB: 'Dublin', CDG: 'Paris', ORY: 'Paris', NCE: 'Nice', MRS: 'Marseille', FRA: 'Frankfurt', MUC: 'Munich', BER: 'Berlin', AMS: 'Amsterdam', BRU: 'Brussels', ZRH: 'Zurich', GVA: 'Geneva', VIE: 'Vienna', PRG: 'Prague', BUD: 'Budapest', BCN: 'Barcelona', MAD: 'Madrid', PMI: 'Palma de Mallorca', LIS: 'Lisbon', FCO: 'Rome', MXP: 'Milan', VCE: 'Venice', NAP: 'Naples', FLR: 'Florence', ATH: 'Athens', CPH: 'Copenhagen', ARN: 'Stockholm', OSL: 'Oslo', HEL: 'Helsinki', WAW: 'Warsaw', CAI: 'Cairo', NBO: 'Nairobi', JNB: 'Johannesburg', CPT: 'Cape Town', MRU: 'Mauritius', SEZ: 'Seychelles', JFK: 'New York', EWR: 'Newark', BOS: 'Boston', IAD: 'Washington', ORD: 'Chicago', ATL: 'Atlanta', MIA: 'Miami', DFW: 'Dallas', IAH: 'Houston', LAX: 'Los Angeles', SFO: 'San Francisco', SEA: 'Seattle', YYZ: 'Toronto', YVR: 'Vancouver', SYD: 'Sydney', MEL: 'Melbourne', BNE: 'Brisbane', PER: 'Perth', AKL: 'Auckland' };
const CRUISE_LINES = ['Royal Caribbean', 'Celebrity Cruises', 'Norwegian Cruise Line', 'MSC Cruises', 'Carnival', 'Princess Cruises', 'Costa Cruises', 'Cordelia Cruises', 'Disney Cruise Line', 'Holland America', 'Cunard', 'Viking', 'Resorts World Cruises', 'Genting Dream'];
const guessYear = (m, d) => { const n = now(), y = n.getFullYear(); return new Date(y, m - 1, d) < addDays(n, -30) ? y + 1 : y; };
// Every date in the text, in order, as { i: where it was found, d: 'YYYY-MM-DD' }. Dates written as numbers are read day first.
function datesIn(src) {
  let s = src; const out = [], MN = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?', ORDER = 'janfebmaraprmayjunjulaugsepoctnovdec', mi = x => ORDER.indexOf(x.slice(0, 3).toLowerCase()) / 3 + 1;
  const push = (i, y, m, d) => { if (y != null && String(y).length === 2 && (+y < 24 || +y > 40)) y = null; y = y == null ? guessYear(m, d) : +y < 100 ? 2000 + +y : +y; if (m >= 1 && m <= 12 && d >= 1 && d <= 31 && y >= 2020 && y <= 2040) out.push({ i, d: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` }); };
  const run = (re, fn) => { s = s.replace(re, (...a) => { fn(a[a.length - 2], a); return ' '.repeat(a[0].length); }); };
  run(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (i, a) => push(i, a[1], +a[2], +a[3]));
  run(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?[\\s\\-/.]{0,3}(${MN})(?![a-z])\\.?,?[\\s\\-/.']{0,3}(\\d{4}|\\d{2})?(?![\\d:])`, 'gi'), (i, a) => push(i, a[3], mi(a[2]), +a[1]));
  run(new RegExp(`\\b(${MN})(?![a-z])\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?![\\d:])(?:,?\\s*(\\d{4})\\b)?`, 'gi'), (i, a) => push(i, a[3], mi(a[1]), +a[2]));
  run(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})\b/g, (i, a) => { const x = +a[1], y = +a[2]; if (y > 12) push(i, a[3], x, y); else push(i, a[3], y, x); });
  return out.sort((a, b) => a.i - b.i);
}
function timesIn(s) {
  const out = [], re = /\b(\d{1,2})[:.](\d{2})(?::\d{2})?\s*(?:([ap])\.?m\b\.?)?|\b(\d{2})(\d{2})\s*(?:hrs|hours)\b/gi; let m;
  while ((m = re.exec(s))) {
    let h = +(m[1] ?? m[4]); const mm = +(m[2] ?? m[5]), ap = (m[3] || '').toLowerCase();
    if (m[1] != null && /^\d{1,2}\./.test(m[0]) && !ap) continue;   // 4.50 without am or pm is a price or rating, not a time
    if (ap === 'p' && h < 12) h += 12; if (ap === 'a' && h === 12) h = 0;
    if (h < 24 && mm < 60) out.push({ i: m.index, t: `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}` });
  }
  return out;
}
// A booking reference: a code in capitals or digits that follows a label such as PNR or "Booking number".
function refIn(s) {
  const re = /(\bPNR\b|record\s*locator|(?:booking|confirmation|reservation|reference|itinerary)(\s*(?:reference|ref\.?|number|no\.?|num\.?|id|code|#|\(?PNR\)?))*)[\s)\]]*(?:is|:|#|-|–)?\s*(\d{3,5}(?:[.\-]\d{3,5}){1,3}|[A-Za-z0-9]{5,14})\b/gi; let m;
  while ((m = re.exec(s))) { const v = m[3]; if (v !== v.toUpperCase()) continue; if (/\d/.test(v) || ((m[2] || /pnr|locator/i.test(m[1])) && v.length === 6)) return v; }
  return '';
}
// The first date that follows one of the label's appearances closely.
function dateAfter(text, ds, label) { const re = new RegExp(label, 'gi'); let m; while ((m = re.exec(text))) { const d = ds.find(x => x.i >= m.index && x.i - m.index < 120); if (d) return d; } return null; }
function parseFlights(text) {
  const re = /\b([A-Z][A-Z0-9]|[0-9][A-Z])[ -]?(\d{2,4})\b/g, segs = [], seen = new Set(); let m;
  while ((m = re.exec(text))) { if (!AIRLINES[m[1]]) continue; const fl = `${m[1]} ${m[2]}`; if (seen.has(fl)) continue; seen.add(fl); segs.push({ i: m.index, code: m[1], flight: fl }); }
  if (!segs.length || !/flight|pnr|boarding|e-?ticket|itinerary|depart/i.test(text)) return [];
  const ds = datesIn(text), ts = timesIn(text), ref = refIn(text);
  const place = (name, code) => AIRPORTS[code] || name.replace(/^(?:from|to|departure|arrival|departs?|arrives?|origin|destination)\b[\s:]*/i, '').trim().split(/\s+/).slice(-3).join(' ') || code;
  const named = [...text.matchAll(/([A-Z][A-Za-z.' \-]{2,30}?)\s*\(([A-Z]{3})\)/g)].filter(x => AIRPORTS[x[2]] || !/^(PNR|GST|INR|USD|EUR|GBP|AED|VAT|TAX|UTC|GMT|PDF|SMS|OTP|ADT|CHD|INF)$/.test(x[2])).map(x => ({ i: x.index, c: place(x[1], x[2]) }));
  const bare = [...text.matchAll(/\b([A-Z]{3})\s*(?:-|–|—|→|->|>|to|✈)\s*([A-Z]{3})\b/g)].filter(x => AIRPORTS[x[1]] || AIRPORTS[x[2]]).map(x => ({ i: x.index, a: AIRPORTS[x[1]] || x[1], b: AIRPORTS[x[2]] || x[2] }));
  const words = [...text.matchAll(/\b(?:from\s+([A-Z][a-zA-Z.']+(?: [A-Z][a-zA-Z.']+){0,2})\s+to\s+([A-Z][a-zA-Z.']+(?: [A-Z][a-zA-Z.']+){0,2})|([A-Z][a-zA-Z.']+(?: [A-Z][a-zA-Z.']+){0,2})\s*(?:→|->|➔)\s*([A-Z][a-zA-Z.']+(?: [A-Z][a-zA-Z.']+){0,2}))/g)].map(x => ({ i: x.index, a: x[1] || x[3], b: x[2] || x[4] }));
  // Emails put the route before or after the flight number, so when the counts match the routes are paired with the flights in order.
  let routes = null;
  const pairs = l => segs.map((_, k) => ({ i: l[2 * k].i, a: l[2 * k].c, b: l[2 * k + 1].c }));
  if (named.length === segs.length * 2) routes = pairs(named);
  else if (segs.length > 1 && named.length === segs.length * 2 + 2 && named[0].i < segs[0].i) routes = pairs(named.slice(2));   // a summary line of the whole journey comes first
  else if (bare.length === segs.length) routes = bare;
  else if (words.length === segs.length) routes = words;
  const items = segs.map((sg, k) => {
    let r = routes && routes[k];
    if (!r) {
      // Otherwise look beside the flight number: before it when the email names places first, after it when it does not.
      const first = named.length && named[0].i < segs[0].i, lo = first ? (k ? segs[k - 1].i : 0) : sg.i, hi = first ? sg.i : segs[k + 1] ? segs[k + 1].i : sg.i + 900;
      const n = named.filter(x => x.i >= lo && x.i < hi), two = first ? n.slice(-2) : n.slice(0, 2), inWin = l => l.find(x => x.i >= sg.i && x.i < (segs[k + 1] ? segs[k + 1].i : sg.i + 900)) || l.slice().reverse().find(x => x.i < sg.i && x.i > sg.i - 400);
      r = two.length === 2 ? { i: two[0].i, a: two[0].c, b: two[1].c } : inWin(bare) || inWin(words) || null;
    }
    return { ...sg, a: r ? r.a : '', b: r ? r.b : '', at: Math.min(sg.i, r ? r.i : sg.i) };
  });
  items.forEach((it, k) => {
    const end = items[k + 1] ? items[k + 1].at : text.length, d = ds.find(x => x.i >= it.at && x.i < end), t = ts.find(x => x.i >= (d ? d.i : it.at) && x.i < end) || ts.find(x => x.i >= it.at && x.i < end);
    it.date = d ? d.d : k ? items[k - 1].date : (ds[0] || {}).d || ''; it.time = t ? t.t : '';
  });
  // A connection (arrives and leaves the same place within a day) is shown as one flight with a stop.
  const out = [];
  for (const it of items) {
    const p = out[out.length - 1];
    if (p && p.b && it.a && p.b.toLowerCase() === it.a.toLowerCase() && it.b.toLowerCase() !== p.a.toLowerCase() && p.date && it.date && Math.abs(dayDiff(dt(it.date), dt(p.date))) <= 1) { p.via = p.via ? `${p.via}, ${p.b}` : p.b; p.b = it.b; continue; }
    out.push({ ...it });
  }
  return out.map(it => ({ type: 'flight', provider: AIRLINES[it.code], title: it.a && it.b ? `${it.a} → ${it.b}` : '', start: it.date ? it.date + (it.time ? 'T' + it.time : '') : '', flight: it.flight, via: it.via || '', refs: ref ? [ref] : [], city: it.b }));
}
function parseHotel(text, stops) {
  const ds = datesIn(text); let cin = dateAfter(text, ds, 'check[\\s-]?in|arrival(?: date)?|arriving'), cout = dateAfter(text, ds, 'check[\\s-]?out|departure(?: date)?|departing');
  if (!cin && ds.length >= 2) cin = ds[0];
  if (cin && (!cout || cout.d <= cin.d)) cout = ds.find(x => x.d > cin.d && x.i > cin.i) || null;
  const clean = x => (x || '').replace(/\s+/g, ' ').replace(/[\s,.;:!|\-–]+$/, '').trim();
  const BRAND = /\b(hotel|resort|inn|suites?|palace|lodge|hostel|villas?|residency|residences?|apartments?|sofitel|novotel|ibis|pullman|mercure|marriott|hyatt|hilton|sheraton|westin|taj|oberoi|radisson|ritz|four seasons|fairmont|raffles|intercontinental|ramada|accor|lemon tree|itc)\b/i;
  let name = clean((/(?:hotel name|property name|property|accommodation)\s*:\s*([^\n|]{3,70})/i.exec(text) || [])[1])
    || clean((/(?:your (?:stay|reservation|booking) (?:at|with)|staying at|welcome to|thank you for (?:choosing|booking(?: with)?))\s+(?:the\s+)?([A-Z][^\n,.!|]{2,60})/.exec(text) || [])[1]);
  if (!name) name = clean(text.split('\n').map(l => l.trim()).find(l => l.length >= 4 && l.length <= 60 && l.split(/\s+/).length <= 8 && BRAND.test(l) && !/your|thank|dear|confirm|booking|reservation|policy|polic|check|www|http|@|cancel|payment|:/i.test(l)));
  if (!cin && !name) return null;
  const n = re => (re.exec(text) || [])[1], ad = n(/(\d+)\s*adults?/i), ch = n(/(\d+)\s*child(?:ren)?/i), rm = n(/(\d+)\s*rooms?\b/i);
  const stop = (stops || []).find(s => text.toLowerCase().includes(s.city.toLowerCase()));
  return { type: 'hotel', title: name, start: cin ? cin.d : '', end: cout ? cout.d : '', ref: refIn(text), detail: [ad && `${ad} adult${ad === '1' ? '' : 's'}`, ch && +ch ? `${ch} child${ch === '1' ? '' : 'ren'}` : '', rm && `${rm} room${rm === '1' ? '' : 's'}`].filter(Boolean).join(' · '),
    addr: clean((/\baddress\s*:?\s*([^\n]{8,140})/i.exec(text) || [])[1]), phone: clean((/(?:phone|tel(?:ephone)?)\s*(?:no\.?|number)?\s*:?\s*(\+?\d[\d\s().\-]{7,18}\d)/i.exec(text) || [])[1]), city: stop ? stop.city : '' };
}
function parseCruise(text, stops) {
  const ds = datesIn(text), ts = timesIn(text); let a = dateAfter(text, ds, 'sail(?:s|ing)?(?: date)?|departure(?: date)?|departs?|embark(?:ation)?') || ds[0] || null, b = dateAfter(text, ds, 'return(?:s|ing)?(?: date)?|arriv(?:al|es?)|disembark(?:ation)?|end date');
  const nights = +((/(\d{1,2})[\s-]*nights?/i.exec(text) || [])[1] || 0);
  if (a && (!b || b.d <= a.d)) b = nights ? { d: iso(addDays(dt(a.d), nights)) } : ds.find(x => x.d > a.d && x.i > a.i) || null;
  const clean = x => (x || '').replace(/\s+/g, ' ').replace(/[\s,.;:!|\-–]+$/, '').trim();
  const ship = clean((/(?:ship(?: name)?|vessel)\s*:\s*([^\n|]{3,50})/i.exec(text) || [])[1]) || clean((/\b((?:[A-Z][a-z]+ ){1,3}of the Seas)\b/.exec(text) || [])[1]) || clean((/(?:on ?board|aboard)\s+(?:the\s+)?([A-Z][A-Za-z]+(?: [A-Z][A-Za-z]+){0,3})/.exec(text) || [])[1]);
  if (!a && !ship) return null;
  const line = CRUISE_LINES.find(l => text.toLowerCase().includes(l.toLowerCase())) || '', cabin = (/(?:stateroom|cabin|suite)\s*(?:number|no\.?|#)?\s*:?\s*([A-Z]?\d{3,5}[A-Z]?)\b/i.exec(text) || [])[1], guests = (/(\d+)\s*guests?/i.exec(text) || [])[1];
  const stop = (stops || []).find(s => text.toLowerCase().includes(s.city.toLowerCase())), t = a && a.i != null && ts.find(x => x.i > a.i && x.i - a.i < 60);
  return { type: 'cruise', provider: line || 'Cruise', title: ship, sub: nights ? `${nights}-night cruise` : '', start: a ? a.d + (t ? 'T' + t.t : '') : '', end: b ? b.d : '', ref: refIn(text), detail: [cabin && `Cabin ${cabin}`, guests && `${guests} guest${guests === '1' ? '' : 's'}`].filter(Boolean).join(' · '), city: stop ? stop.city : '' };
}
// Returns the bookings found in the text as form fills: [{ kind, pre }].
function parseBooking(raw, stops) {
  const text = String(raw || '').replace(/\r/g, '').replace(/[\u00A0\u2007\u202F]/g, ' ');
  const fl = parseFlights(text); if (fl.length) return fl.map(v => ({ kind: 'flight', pre: v }));
  if (/\bcruise|stateroom|of the seas|sail(?:ing|s)? date|embarkation/i.test(text)) { const c = parseCruise(text, stops); if (c) return [{ kind: 'cruise', pre: c }]; }
  const h = parseHotel(text, stops); return h ? [{ kind: 'hotel', pre: h }] : [];
}

function accounts() {
  const acc = (state.data.accounts || []).filter(a => !/google maps/i.test(a.name || ''));   // Maps is only used for directions, it is not a source of bookings
  const cols = ['#D3E8FB', '#E6DFFB', '#CFF0E3', '#FFEFBD', '#FFDFCB', '#fff'].map(c => [c, '#26344D', '#4C5870']);
  const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
  const head = header({
    meta: 'Read-only · nothing is changed on these sites', h1: `${words[acc.length] || acc.length} source${acc.length === 1 ? '' : 's'},<br>one wallet.`,
    extra: `<div class="row" style="align-items:center"><button class="btn" id="refresh">${ic('sync', 16, 2.2)}Check again</button><span style="font-size:14px;font-weight:500">${state.updatedAt ? 'Bookings updated ' + esc(fDay(new Date(state.updatedAt))) : DEMO ? 'Demo data' : ''}</span></div>`
  });
  const stack = acc.map((a, i) => { const [bg, fg, sub] = cols[i % cols.length], last = i === acc.length - 1; return `<${a.url ? `a href="${esc(a.url)}" target="_blank" rel="noopener"` : 'div'} class="pass" style="background:${bg};color:${fg};border-radius:${last ? '26px' : '26px 26px 0 0'};padding-bottom:${last ? '14px' : '34px'}${last ? ';box-shadow:0 -6px 20px rgba(27,18,54,.12)' : ''}">${ic(a.icon || 'link', 22)}<span style="flex:1;min-width:0"><span class="t" style="font-size:17px">${esc(a.name)}</span><span class="s" style="color:${sub}">${esc(a.note || '')}</span></span><span class="r" style="display:flex;align-items:center;gap:4px;font-size:13px">${ic('check', 16, 2.4)}${esc(a.checked ? fShort(dt(a.checked)) : 'Linked')}</span></${a.url ? 'a' : 'div'}>`; }).join('');
  const mine = CLOUD ? `<div class="sec"><h2>My trips</h2><button data-form="trip">Add a trip${ic('plus', 16, 2.2)}</button></div>${tripRows() ? `<section class="list">${tripRows()}</section>` : ''}<div class="sec" style="margin-top:6px"><h2>Backup</h2></div>${backupRow()}<p class="note">Changes you make here are saved to your private database and show on every device. Restoring a backup replaces the trips shown here.</p>` : '';
  return head + `<main>${mine}<div class="sec"><h2>Where bookings come from</h2></div><div class="stack">${stack}</div>
<p class="note" style="margin-top:8px">Airlines, hotels and cruise lines don’t let an app sign in for you. Booking emails in your two Gmail inboxes are checked every morning at 9. For anything else, ask Claude to “refresh my travel app”.</p>
${installBlock()}
${DEMO || state.open ? '' : `<button class="btn light" id="lock" style="background:#fff;align-self:flex-start">${ic('lock', 18)}Lock this device</button>`}</main>`;
}

// ---------- render ----------
const TABS = [['home', 'home', 'Home'], ['trip', 'cal', 'Trip'], ['guide', 'compass', 'Guide'], ['map', 'map', 'Map'], ['accounts', 'link', 'Accounts']];
if (LOCAL) TABS[4] = ['accounts', 'more', 'My trips'];
function render() {
  if (mapObj && state.tab !== 'map') { mapObj.remove(); mapObj = null; }
  const body = state.form ? formScreen() : state.place ? placeScreen() : state.detail ? detailScreen() : { home, trip: tripScreen, guide, map: mapScreen, accounts: LOCAL ? more : accounts }[state.tab]();
  app.innerHTML = `${state.offline ? '<div class="banner">Offline: showing the last saved bookings.</div>' : ''}${state.saveErr ? `<div class="banner" role="alert">${esc(state.saveErr)}</div>` : ''}${DEMO ? '<div class="banner">Demo mode: made-up bookings.</div>' : ''}<div class="screen">${body}</div><nav class="tabs" aria-label="Main"><div>${TABS.map(([k, i, l]) => `<button data-tab="${k}" ${k === state.tab ? 'aria-current="page"' : `aria-label="${l}"`}>${ic(i, k === state.tab ? 20 : 22)}<span>${l}</span></button>`).join('')}</div></nav>`;
  lookUpAll();
  if (state.tab === 'home') paintHomeWeather();
  if (state.tab === 'guide') paintGuideWeather();
  if (state.tab === 'map') paintMap();
}
app.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-place],[data-pick],[data-share],[data-veg],[data-cu],[data-es],[data-loc],#install,[data-search],[data-add],[data-remove],[data-copy],[data-item],[data-back],[data-tab],[data-trip],[data-city],[data-gt],[data-pt],#refresh,#lock,[data-form],[data-cancel],[data-find],[data-pickcity],[data-delitem],[data-deltrip],[data-delstop],#backup'); if (!b) return;
  if (EDIT) {
    if (b.dataset.cancel) { state.form = null; return render(); }
    if (b.dataset.form) {
      const edit = b.dataset.i != null, tid = edit ? (state.detail || '').split('|')[0] : trip().id, kind = tid ? b.dataset.form : 'trip';
      state.form = { kind, trip: kind === 'trip' ? null : tid, i: edit ? +b.dataset.i : null, city: null };
      window.scrollTo(0, 0); return render();
    }
    if (b.dataset.find) {
      const q = $('#f-cityq').value.trim(), out = $('#f-cityres'); if (!q) { out.textContent = 'Type a city name first.'; return; }
      out.textContent = 'Searching…';
      try {
        if (HOSTED) { const known = Object.keys(window.GUIDE || {}).filter(k => k.toLowerCase().includes(q.toLowerCase())); state.results = known.length ? known.map(k => ({ name: k, country: window.GUIDE[k].country, region: '', lat: window.GUIDE[k].lat, lon: window.GUIDE[k].lon })) : [{ name: q.slice(0, 40), country: '', region: '' }]; out.innerHTML = 'Pick your city:<br>' + state.results.map((x, i) => `<button class="chip" type="button" data-pickcity="${i}" style="margin:6px 6px 0 0">${esc(cityLabel(x))}</button>`).join(''); return; }
        const j = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${enc(q)}&count=6&language=en&format=json`)).json();
        state.results = (j.results || []).map(x => ({ name: x.name, country: x.country || '', region: x.admin1 || '', lat: x.latitude, lon: x.longitude }));
        out.innerHTML = state.results.length ? 'Pick your city:<br>' + state.results.map((x, i) => `<button class="chip" type="button" data-pickcity="${i}" style="margin:6px 6px 0 0">${esc(cityLabel(x))}</button>`).join('') : 'No city found with that name. Check the spelling.';
      } catch (e) { out.textContent = 'Search needs a connection. Try again.'; }
      return;
    }
    if (b.dataset.pickcity != null) { const x = state.results[+b.dataset.pickcity]; if (x && state.form) { state.form.city = x; $('#f-cityq').value = x.name; $('#f-cityres').innerHTML = `Chosen: <b>${esc(cityLabel(x))}</b>`; } return; }
    if (b.dataset.delitem || b.dataset.deltrip || b.dataset.delstop) {
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete'; return; }
      if (b.dataset.delitem) { const [tid, i] = state.detail.split('|'), t = state.data.trips.find(x => x.id === tid); if (t) t.items.splice(+i, 1); state.detail = null; }
      else if (b.dataset.deltrip) { state.data.trips = state.data.trips.filter(x => x.id !== b.dataset.deltrip); if (state.trip === b.dataset.deltrip) { state.trip = (nextTrip() || state.data.trips[0] || {}).id || null; } state.city = null; }
      else { const t = trip(); t.stops = t.stops.filter(s => s.city !== b.dataset.delstop); state.city = null; }
      saveLocal(); return render();
    }
    if (b.id === 'backup' && HOSTED) { try { const dl = await window.claude.use('downloads'); if (!dl) throw 0; await dl.save({ filename: `trip-wallet-backup-${iso(now())}.json`, data: JSON.stringify(state.data) }); } catch (e) { b.textContent = 'Not saved. Tap to try again'; } return; }
    if (b.id === 'backup') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(state.data)], { type: 'application/json' })); a.download = `trip-wallet-backup-${iso(now())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return; }
  }
  if (b.dataset.copy) { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch (e) { b.textContent = 'Press and hold to copy'; } return; }
  if (b.dataset.item) { state.detail = b.dataset.item; window.scrollTo(0, 0); return render(); }
  if (b.dataset.back) { const y = state.place ? state.backY : 0; state.detail = null; state.place = null; render(); if (y) window.scrollTo(0, y); return; }
  if (b.dataset.place) { const [city, kind, i] = b.dataset.place.split('|'); state.place = { city, kind, i: +i }; state.backY = window.scrollY; window.scrollTo(0, 0); return render(); }
  if ((b.dataset.pick || b.dataset.share) && state.place) {
    const { city, kind, i } = state.place, x = ((foodOf(city) || {})[kind] || [])[i]; if (!x) return;
    if (b.dataset.pick) { const k = pickKey(city, x), l = picks(); localStorage.setItem('tw_picks', JSON.stringify(l.includes(k) ? l.filter(y => y !== k) : [...l, k])); const y = window.scrollY; render(); return window.scrollTo(0, y); }
    const text = `${shortName(x.n)} (${kindText(x)}${x.r ? `, ★ ${x.r.toFixed(1)}${x.p ? ', ' + x.p + ' per person' : ''}` : ''})\n${x.a || city}`, url = gmaps(placeQ(x, city));
    try { if (navigator.share && !HOSTED) await navigator.share({ title: shortName(x.n), text, url }); else { await navigator.clipboard.writeText(`${text}\n${url}`); b.innerHTML = ic('check', 18, 2.4); } } catch (e) {}
    return;
  }
  if (b.dataset.veg) { state.veg = !state.veg; return render(); }
  if (b.dataset.cu) { state.cuisine = b.dataset.cu; return render(); }
  if (b.dataset.es) { state.eatSort = b.dataset.es; return render(); }
  if (b.dataset.loc) {
    if (!navigator.geolocation) { state.locMsg = 'This browser cannot share a location.'; return render(); }
    b.lastChild.textContent = 'Finding you…';
    navigator.geolocation.getCurrentPosition(p => {
      state.loc = { lat: p.coords.latitude, lon: p.coords.longitude };
      const g = cityInfo(state.city);
      state.locMsg = g && hav(state.loc, g) > 80 ? `You are not in ${state.city} right now, so distances are measured ${eatBase(state.city, g, trip()).label}.` : '';
      if (g && hav(state.loc, g) <= 80) state.eatSort = 'near';
      render();
    }, () => { state.locMsg = 'Location was not shared. Distances are measured from your hotel or the city centre.'; render(); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    return;
  }
  if (b.id === 'install') { if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; } return render(); }
  if (b.dataset.search) { state.search = !state.search; render(); const q = $('#cityq'); if (q) q.focus(); return; }
  if (b.dataset.add != null) { const x = state.results[+b.dataset.add]; if (x) { const list = customCities().filter(y => y.name !== x.name); list.push(x); localStorage.setItem('tw_cities', JSON.stringify(list)); state.city = x.name; state.search = false; state.guideTab = 'top'; } return render(); }
  if (b.dataset.remove) { localStorage.setItem('tw_cities', JSON.stringify(customCities().filter(y => y.name !== b.dataset.remove))); state.city = null; return render(); }
  state.detail = null; state.place = null;
  if (b.dataset.trip) { state.trip = b.dataset.trip; state.city = null; }
  if (b.dataset.tab) { state.tab = b.dataset.tab; window.scrollTo(0, 0); }
  if (b.dataset.city) state.city = b.dataset.city;
  if (b.dataset.gt) state.guideTab = b.dataset.gt;
  if (b.dataset.pt != null && mapObj) { const p = mapObj._tw.pts[+b.dataset.pt]; mapObj.flyTo([p.lat, p.lon], HOSTED ? 7 : 13, { duration: 0.6 }); mapObj._tw.marks[+b.dataset.pt].openPopup(); return; }
  if (b.id === 'lock') { localStorage.removeItem(LS.pass); localStorage.removeItem(LS.data); state.data = null; return start(); }
  if (b.id === 'refresh') {
    if (DEMO) return;
    b.disabled = true; b.lastChild.textContent = 'Checking…';
    try { const r = await load(state.open ? null : localStorage.getItem(LS.pass)); if (!r.ok) return start(); } catch (e) { state.offline = true; }
  }
  render();
});

app.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'f-cityq') { ev.preventDefault(); const b = $('[data-find]'); if (b) b.click(); } });
app.addEventListener('change', async ev => {
  if (ev.target.id !== 'restore' || !ev.target.files[0]) return;
  try { const d = JSON.parse(await ev.target.files[0].text()); if (!d || !Array.isArray(d.trips) || d.trips.some(t => !t || !t.id || !Array.isArray(t.items))) throw 0; useData({ owner: d.owner || 'Me', trips: d.trips, ...(CLOUD ? { owner: state.data.owner, accounts: state.data.accounts } : {}) }, CLOUD ? state.updatedAt : null); saveLocal(); state.tab = 'home'; render(); }
  catch (e) { ev.target.parentNode.firstChild.textContent = 'That file is not a Trip Wallet backup'; }
});
app.addEventListener('submit', async ev => {
  if (ev.target.id === 'twform') { ev.preventDefault(); return submitForm(ev.target); }
  if (ev.target.id !== 'cityform') return;
  ev.preventDefault();
  const q = $('#cityq').value.trim(), out = $('#cityres'); if (!q) return;
  out.textContent = 'Searching…';
  try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${enc(q)}&count=6&language=en&format=json`);
    const j = await r.json();
    state.results = (j.results || []).map(x => ({ name: x.name, country: x.country || '', region: x.admin1 || '', lat: x.latitude, lon: x.longitude }));
    out.innerHTML = state.results.length ? state.results.map((x, i) => `<button class="chip" data-add="${i}" style="margin:6px 6px 0 0;background:var(--ground)">${esc(x.name)}${x.region && x.region !== x.name ? ', ' + esc(x.region) : ''}${x.country ? ', ' + esc(x.country) : ''}</button>`).join('') : 'No city found with that name.';
  } catch (e) { out.textContent = 'Search needs a connection. Try again.'; }
});

// ---------- install as an app ----------
let installEvt = null;
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (state.data && state.tab === 'accounts' && !state.detail) render(); });
window.addEventListener('appinstalled', () => { installEvt = null; if (state.data) render(); });

// ---------- lock screen ----------
function lockScreen(mode, msg) {
  const create = mode === 'create';
  app.innerHTML = `<div class="lock">${RINGS}<h1>Trip<br>Wallet.</h1><p>${create ? 'First time here. Choose a passcode to keep your bookings private. You will need it on each new phone or computer.' : 'Enter your passcode to see your bookings.'}</p>
<form id="lockform" autocomplete="off">${msg ? `<div class="err" role="alert">${esc(msg)}</div>` : ''}
<label for="p1">${create ? 'New passcode (6 characters or more)' : 'Passcode'}</label><input id="p1" type="password" minlength="6" maxlength="72" required autocomplete="${create ? 'new-password' : 'current-password'}">
${create ? '<label for="p2">Type it again</label><input id="p2" type="password" minlength="6" maxlength="72" required autocomplete="new-password">' : ''}
<button class="btn" type="submit">${create ? 'Save passcode and open' : 'Open my wallet'}</button></form></div>`;
  $('#lockform').addEventListener('submit', async ev => {
    ev.preventDefault();
    const p = $('#p1').value, btn = ev.target.querySelector('button'); btn.disabled = true; btn.textContent = 'One moment…';
    try {
      if (create) {
        if (p !== $('#p2').value) return lockScreen('create', 'The two passcodes do not match.');
        const r = await rpc('travel_set_passcode', { p_passcode: p });
        if (!r.ok) return lockScreen(r.error === 'already_set' ? 'enter' : 'create', r.error === 'already_set' ? 'A passcode was already set. Enter it to continue.' : 'Use at least 6 characters.');
      }
      const r = await load(p);
      if (r.ok) return render();
      lockScreen('enter', r.error === 'locked' ? `Too many tries. Try again in ${Math.ceil((r.retry_after_seconds || 600) / 60)} minutes.` : r.error === 'no_passcode' ? '' : 'That passcode is not right.');
      if (r.error === 'no_passcode') lockScreen('create');
    } catch (e) { lockScreen(mode, 'Could not reach the server. Check your connection and try again.'); }
  });
}

async function start() {
  if (DEMO) { useData(demoData(), null); return render(); }
  if (HOSTED) {
    try { await storeLoad(); } catch (e) { app.innerHTML = '<div class="boot"><p>Your trips could not be loaded. Check your connection, then reload this page.</p></div>'; return; }
    const hot = window.claude && window.claude.hot;
    if (hot && hot.snapshot) { try { hot.snapshot(() => ({ tab: state.tab, trip: state.trip, city: state.city, guideTab: state.guideTab, detail: state.detail, form: state.form, vals: [...document.querySelectorAll('#twform [id]')].filter(e => 'value' in e && e.tagName !== 'BUTTON').map(e => [e.id, e.value]) })); hot.ready && hot.ready(s => { if (!s || !s.tab) return; const { vals, ...rest } = s; Object.assign(state, rest); render(); (vals || []).forEach(([i, x]) => { const e = document.getElementById(i); if (e) e.value = x; }); }); } catch (e) {} }
    return render();
  }
  if (LOCAL) { let d = null; try { d = JSON.parse(localStorage.getItem(LS.my) || 'null'); } catch (e) {} useData(d && Array.isArray(d.trips) ? d : { owner: 'Me', trips: [] }, null); return render(); }
  const pass = localStorage.getItem(LS.pass), cached = localStorage.getItem(LS.data);
  const fromCache = () => { if (!cached) return false; const c = JSON.parse(cached); state.offline = true; cloudAt = c.updated_at; useData(c.data, c.updated_at); render(); return true; };
  let s;
  try { s = await rpc('travel_status'); }
  catch (e) { if (fromCache()) return; return lockScreen('enter', 'Could not reach the server. Check your connection and try again.'); }
  if (s && s.public_read) {
    try { const r = await load(null); if (r.ok) return render(); } catch (e) { if (fromCache()) return; }
  }
  if (pass) {
    try { const r = await load(pass); if (r.ok) return render(); localStorage.removeItem(LS.pass); localStorage.removeItem(LS.data); return lockScreen('enter', r.error === 'wrong' ? 'The passcode has changed. Enter the new one.' : ''); }
    catch (e) { if (fromCache()) return; }
  }
  lockScreen(s && s.passcode_set ? 'enter' : 'create');
}

if (!HOSTED && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
start();
loadFood(); loadFx();
})();
