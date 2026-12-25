// Lists for any city that has no list written into the app. They are looked up as soon as the city is in a trip,
// from free services that need no key: Wikivoyage (travellers' picks), Wikidata (how well known a sight is) and
// OpenStreetMap (restaurants, chemists, hospitals). The result is kept on the device, so it also opens offline.
(() => {
const KEY = 'tw_auto2', DAYS = 30;
const enc = encodeURIComponent, wait = ms => new Promise(r => setTimeout(r, ms));
const km = (a, b) => { const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos((a.lat + b.lat) * r / 2), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371; };
const getJSON = async url => {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000);
  try { const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); }
};

// ---- Wikivoyage: its pages hold listings such as {{eat | name=… | lat=… | content=…}} ----
const plain = s => (s || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[\s\S]*?(<\/ref>|\/>)/gi, '')
  .replace(/\{\{\s*([A-Z]{3})\s*\|\s*([^|}]+)[^}]*\}\}/g, '$1 $2').replace(/\{\{[^{}]*\}\}/g, '')
  .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\[(?:https?:)?\/\/\S+\s+([^\]]*)\]/g, '$1').replace(/\[(?:https?:)?\/\/\S+\]/g, '')
  .replace(/<[^>]+>/g, ' ').replace(/'{2,}/g, '').replace(/&nbsp;/g, ' ').replace(/&ndash;/g, '–').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
function listings(text, page) {
  const out = [], re = /\{\{\s*(see|do|eat)\s*(?=\|)/gi; let m;
  while ((m = re.exec(text))) {
    let i = m.index + 2, depth = 1, link = 0, part = '', parts = [];
    for (; i < text.length && depth; i++) {
      const two = text.substr(i, 2);
      if (two === '{{') { depth++; part += two; i++; } else if (two === '}}') { depth--; i++; if (depth) part += two; }
      else if (two === '[[') { link++; part += two; i++; } else if (two === ']]') { link = Math.max(0, link - 1); part += two; i++; }
      else if (text[i] === '|' && depth === 1 && !link) { parts.push(part); part = ''; } else part += text[i];
    }
    parts.push(part); re.lastIndex = i;
    const f = {}; for (const p of parts.slice(1)) { const e = p.indexOf('='); if (e > 0) f[p.slice(0, e).trim().toLowerCase()] = p.slice(e + 1).trim(); }
    const x = { type: m[1].toLowerCase(), page, name: plain(f.name), text: plain(f.content || f.description), price: plain(f.price).replace(/\s*\((?:[A-Za-z]+\.? )?20\d\d\)/g, ''), hours: plain(f.hours), addr: plain(f.address), phone: (f.phone || '').split(/[,;/]/)[0].trim(), url: /^https?:\/\//.test(f.url || '') ? f.url.split(/\s/)[0] : '', wd: /^Q\d+$/.test(f.wikidata || '') ? f.wikidata : '', lat: parseFloat(f.lat), lon: parseFloat(f.long) };
    if (x.name && !/permanently closed|closed permanently|closed down/i.test(x.text)) out.push(x);
  }
  return out;
}
const VOY = 'https://en.wikivoyage.org/w/api.php?format=json&origin=*&';
async function voyage(city, g) {
  const q = (await getJSON(`${VOY}action=query&redirects=1&prop=coordinates&titles=${enc(city)}&list=geosearch&gscoord=${g.lat}%7C${g.lon}&gsradius=10000&gslimit=30`)).query || {};
  const main = Object.values(q.pages || {})[0] || {}, at = (main.coordinates || [])[0], near = (q.geosearch || []).map(x => x.title);
  // The page with the city's name counts only if it is about this place, not another one with the same name.
  const own = main.title && main.missing == null && at && km(g, at) < 60 ? main.title : null;
  // Big cities keep their listings on district pages, so those near the centre are read as well.
  const queue = [...new Set([own, ...near.filter(t => own && t.startsWith(own + '/')), ...near])].filter(Boolean);
  const got = []; let read = 0;
  for (const title of queue) {
    const n = k => got.filter(x => x.type === k).length;
    if (read >= 7 || (n('see') >= 12 && n('eat') >= 12)) break;
    if (read && !title.startsWith((own || '\n') + '/') && n('see') >= 6 && n('eat') >= 6) continue;
    const j = await getJSON(`${VOY}action=parse&prop=wikitext&page=${enc(title)}`); read++;
    if (j.parse) got.push(...listings(j.parse.wikitext['*'], title));
  }
  const seen = new Set();
  return got.filter(x => { const k = x.type + x.name.toLowerCase(); return seen.has(k) || (x.lat && km(g, x) > 40) ? false : seen.add(k); });
}
// How many languages write about a sight: a fair sign of how well known it is.
async function fame(list) {
  const ids = [...new Set(list.map(x => x.wd).filter(Boolean))], n = {};
  for (let i = 0; i < ids.length; i += 50) {
    const j = await getJSON(`https://www.wikidata.org/w/api.php?format=json&origin=*&action=query&prop=pageprops&ppprop=wb-sitelinks&titles=${ids.slice(i, i + 50).join('%7C')}`);
    for (const p of Object.values((j.query || {}).pages || {})) n[p.title] = +((p.pageprops || {})['wb-sitelinks'] || 0);
  }
  return n;
}
// The first sentence or two, cut at a word.
function brief(s, max = 110) {
  if (s.length <= max) return s.replace(/\.$/, '');
  const cut = s.slice(0, max), dot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '));
  return dot > 35 ? cut.slice(0, dot) : cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:(–-]+$/, '') + '…';
}

// ---- OpenStreetMap, through its Nominatim search. At most one request a second is allowed. ----
let last = 0;
async function osm(what, g, d) {
  const w = d / Math.max(.2, Math.cos(g.lat * Math.PI / 180)), hold = Math.max(0, last + 1200 - Date.now()); last = Date.now() + hold; if (hold) await wait(hold);
  const j = await getJSON(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=40&extratags=1&addressdetails=1&bounded=1&accept-language=en&q=${enc(what)}&viewbox=${g.lon - w},${+g.lat + d},${+g.lon + w},${g.lat - d}`);
  return j.filter(x => x.name).map(x => { const a = x.address || {}, t = x.extratags || {}; return { name: x.name, type: x.type, t, lat: +x.lat, lon: +x.lon, addr: [[a.road || a.pedestrian || a.square, a.house_number].filter(Boolean).join(' '), a.suburb || a.neighbourhood].filter(Boolean).join(', '), phone: (t.phone || t['contact:phone'] || '').split(';')[0].trim(), hours: t.opening_hours || '', url: /^https?:\/\//.test(t.website || t['contact:website'] || '') ? t.website || t['contact:website'] : '' }; });
}
const tidy = s => (s || '').split(';')[0].replace(/_/g, ' ').replace(/^./, x => x.toUpperCase());
const INDIAN = /\bindian?\b|punjab|tandoor|curry house|\bdosa|biryani|\bdhaba|bhavan/i, VEG = /vegetarian|vegan|\bveggie/i;
const eatRow = x => { const v = VEG.test(`${x.name} ${x.text}`); return { n: x.name, k: INDIAN.test(`${x.name} ${x.text.slice(0, 60)}`) ? 'Indian' : 'Restaurant', a: x.addr, p: x.price.length < 40 ? x.price : '', t: x.text, ph: x.phone, w: x.url, ...(x.lat ? { la: x.lat, lo: x.lon } : {}), ...(x.hours ? { hr: x.hours } : {}), ...(v ? { vo: 1 } : {}), pick: 1 }; };
const osmRow = x => { const dv = x.t['diet:vegetarian'], dg = x.t['diet:vegan']; return { n: x.name, cu: (x.t.cuisine || '').toLowerCase(), k: tidy(x.t.cuisine) || (x.type === 'cafe' ? 'Café' : 'Restaurant'), a: x.addr, ph: x.phone, w: x.url, la: x.lat, lo: x.lon, ...(x.hours ? { hr: x.hours } : {}), ...(dg === 'only' ? { v: 'vegan' } : dv === 'only' ? { v: 'veg' } : dv === 'yes' ? { vo: 1 } : {}), ...(dg === 'yes' ? { vg: 1 } : {}) }; };
// Cuisines are told from the map's cuisine tag, or from the name. The keys are those of CUISINES in app.js.
// [key, label, tag, name, what to search for when the first search finds too few]
const KITCHENS = [
  ['italian', 'Italian', /italian|pizza|pasta/, /pizzeri|trattori|osteria|ristorante|\bpasta\b/i, ['italian', 'pizzeria']],
  ['chinese', 'Chinese', /chinese|cantonese|sichuan|dim_?sum|dumpling|hotpot/, /\bchin(a|ese)\b|dim sum|sichuan|szechuan|peking|dumpling/i, ['chinese']],
  ['japanese', 'Japanese', /japanese|sushi|ramen|udon|izakaya/, /sushi|ramen|izakaya|japan|teppan/i, ['japanese', 'sushi']],
  ['thai', 'Thai', /thai/, /\bthai\b|bangkok/i, ['thai']],
  ['mexican', 'Mexican', /mexican|tex-?mex|burrito|tacos?/, /mexic|taquer|\btacos?\b|burrito|cantina/i, ['mexican']],
  ['mideast', 'Middle Eastern', /lebanese|arab|turkish|middle_eastern|persian|iranian|moroccan|syrian|egyptian|israeli|falafel|shawarma/, /leban|liban|beirut|shawarma|falafel|istanbul|persian|turkish|arabi/i, ['lebanese', 'turkish']],
  ['med', 'Mediterranean', /mediterranean|greek|spanish|tapas/, /mediterran|\bgreek\b|taverna|tapas/i, ['mediterranean', 'greek']]
];
// What counts as local food in a country, as the map tags it.
const HOME = { Austria: /austrian|viennese/, Australia: /australian/, Belgium: /belgian/, Canada: /canadian/, China: /chinese/, Czechia: /czech/, 'Czech Republic': /czech/, Croatia: /croatian|dalmatian/, Denmark: /danish/, Egypt: /egyptian/, France: /french|crepe|breton|alsacian/, Germany: /german|bavarian/, Greece: /greek/, Hungary: /hungarian/, Indonesia: /indonesian|balinese/, Ireland: /irish/, Italy: /regional|tuscan|roman|venetian|sicilian/, Japan: /japanese/, Malaysia: /malaysian|malay/, Mexico: /mexican/, Morocco: /moroccan/, Nepal: /nepal/, Netherlands: /dutch/, Poland: /polish/, Portugal: /portuguese/, Singapore: /singapor|peranakan|malay|hawker/, 'South Korea': /korean/, Spain: /spanish|tapas|catalan|basque/, 'Sri Lanka': /sri_?lankan/, Switzerland: /swiss|fondue/, Thailand: /thai/, Turkey: /turkish|kebab/, 'United Arab Emirates': /arab|emirati/, 'United Kingdom': /british|english|scottish|fish_and_chips|pub/, 'United States': /american/, Vietnam: /vietnamese/ };
const uniq = l => { const s = new Set(); return l.filter(x => { const k = x.n.toLowerCase(); return s.has(k) ? false : s.add(k); }); };

const PARTS = {
  // Sights and things to do, best known first. Big cities are covered by Wikidata too, as Wikivoyage splits them over many pages.
  async see(city, g, voy, wiki) {
    let partial = false; const l = await voy().catch(() => { partial = true; return []; }), n = await fame(l).catch(() => ({}));
    const known = await wiki(city, g).catch(() => []);
    for (const p of known) n[p.id] = p.links;
    const own = x => x.name.toLowerCase() !== city.toLowerCase();
    const best = list => list.map((x, i) => ({ x, i, f: n[x.wd] || 0 })).sort((a, b) => b.f - a.f || !!b.x.text - !!a.x.text || a.i - b.i).map(o => o.x);
    const see = l.filter(x => x.type === 'see' && own(x)), ids = new Set(see.map(x => x.wd).filter(Boolean)), called = new Set(see.map(x => x.name.toLowerCase()));
    const more = known.filter(p => p.sight && !ids.has(p.id) && !called.has(p.name.toLowerCase())).map(p => ({ name: p.name, text: p.note.replace(/^./, c => c.toUpperCase()), addr: '', wd: p.id }));
    const row = x => [x.name, brief(x.text) || x.addr || 'Place of interest', x.lat && !x.wd ? `${x.lat},${x.lon}` : ''];
    const sights = best([...see, ...more]), top = sights.slice(0, 12).map(row);
    // Classes and schools are listed under "do" as well; one theatre after another is not much of a list either.
    let shows = 0;
    const must = best(l.filter(x => x.type === 'do' && own(x) && x.text && !/universit|college|school|institut|academy|volunteer|fitness|\bgym\b/i.test(x.name + ' ' + x.text.slice(0, 80)))).filter(x => !/theat|opera|cinema/i.test(x.name) || ++shows <= 2).slice(0, 8).map(row);
    for (const x of sights.slice(12)) if (must.length < 6) must.push(row(x));
    if (!top.length) throw new Error('no sights');
    return { top, must, partial };
  },
  // Travellers' picks first, then places from the map around the centre.
  async eat(city, g, voy) {
    let partial = false; const picked = (await voy().catch(() => { partial = true; return []; })).filter(x => x.type === 'eat').map(eatRow), byKm = l => l.sort((a, b) => km(g, { lat: a.la, lon: a.lo }) - km(g, { lat: b.la, lon: b.lo }));
    const map = await osm('restaurant', g, .02).catch(() => null), ind = await osm('indian restaurant', g, .06).catch(() => []), caf = await osm('cafe', g, .015).catch(() => []);
    if (!picked.length && !map) throw new Error('no restaurants');
    const eatery = x => /restaurant|cafe|fast_food|food_court/.test(x.type), rows = l => l.filter(eatery).map(osmRow), near = byKm(rows(map || [])), isInd = x => /indian/i.test(x.k) || INDIAN.test(x.n);
    // One search returns 40 places at most, so the streets around the centre are searched as well: more cuisines turn up.
    const wide = [...near]; let missed = false;
    if (map) for (const [y, x] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) wide.push(...rows(await osm('restaurant', { lat: +g.lat + y * .02, lon: +g.lon + x * .02 / Math.max(.2, Math.cos(g.lat * Math.PI / 180)) }, .02).catch(() => { missed = true; return []; })));
    // Places with details filled in are listed before bare names.
    near.sort((a, b) => (b.k !== 'Restaurant') - (a.k !== 'Restaurant'));
    const all = uniq([...picked.filter(x => x.t), ...near]), out = {};
    // A tag decides when there is one: "Pizzeria Bangkok" tagged thai is Thai.
    const isKind = ([, , tag, name]) => x => !isInd(x) && (x.cu ? tag.test(x.cu) : name.test(x.n)), show = (label, tag) => x => ({ ...x, k: x.cu && !tag.test(x.cu.split(';')[0]) || /^Restaurant$|^Regional$/.test(x.k) ? label : x.k });
    for (const kit of KITCHENS) {
      const mine = l => uniq([...picked, ...byKm(l)].filter(isKind(kit))); let l = mine([...wide]);
      for (const word of kit[4]) if (map && l.length < 3) { const more = rows(await osm(word + ' restaurant', g, .06).catch(() => { missed = true; return []; })); wide.push(...more.map(x => x.cu ? x : { ...x, cu: isInd(x) ? '' : word === 'pizzeria' ? 'pizza' : word })); l = mine([...wide]); }
      out[kit[0]] = l.slice(0, 8).map(show(kit[1], kit[2]));
    }
    const home = HOME[g.country]; out.local = home ? uniq(byKm(wide.filter(x => home.test(x.cu)))).slice(0, 8).map(show('Local', home)) : [];
    return { partial: partial || !map || missed, best: all.filter(x => !isInd(x)).slice(0, 15), ...out, indian: uniq([...picked.filter(isInd), ...byKm([...wide, ...rows(ind)].filter(isInd))]).slice(0, 5).map(x => ({ ...x, k: 'Indian' })), veg: uniq([...picked.filter(x => x.vo), ...byKm(wide.filter(x => x.v))]).filter(x => x.v).slice(0, 5), cafe: uniq(byKm(caf.filter(x => x.type === 'cafe').map(osmRow))).slice(0, 5) };
  },
  async help(city, g) {
    const chem = await osm('pharmacy', g, .03), hosp = await osm('hospital', g, .12);
    if (!chem.length && !hosp.length) throw new Error('no chemists');
    const row = kind => x => ({ kind, name: x.name, addr: x.addr, phone: x.phone, lat: x.lat, lon: x.lon, er: x.t.emergency === 'yes', hours: x.hours });
    return [...chem.filter(x => x.type === 'pharmacy').map(row('pharmacy')), ...hosp.filter(x => x.type === 'hospital' && x.t.emergency !== 'no').map(row('hospital'))];
  }
};

try { localStorage.removeItem('tw_auto1'); } catch (e) {}   // lists from before there were cuisines
let store = {}; try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
const keep = () => { for (let i = 0; i < 3; i++) try { localStorage.setItem(KEY, JSON.stringify(store)); return; } catch (e) { const old = Object.keys(store).sort((a, b) => store[a].t - store[b].t)[0]; if (!old) return; delete store[old]; } };
const spot = (city, g) => `${city}|${(+g.lat).toFixed(1)},${(+g.lon).toFixed(1)}`;
const failed = {}, tries = {}, busy = {}; let line = Promise.resolve();
window.AUTO = {
  // { see, eat, help, t }: whatever is known so far.
  get: (city, g) => store[spot(city, g)] || {},
  failed: (city, g, part) => !!failed[spot(city, g) + part],
  // Looks up the parts that are missing or older than a month. One city at a time; changed() is called after each part.
  want(city, g, parts, wiki, changed) {
    const id = spot(city, g), voyOnce = () => (voyOnce.p = voyOnce.p || voyage(city, g));
    for (const part of parts) {
      const have = store[id] || {}, key = id + part, age = Date.now() - ((have.at || {})[part] || 0);
      if (busy[key] || (have[part] && age < DAYS * 864e5) || (failed[key] && Date.now() - failed[key] < 60000)) continue;
      busy[key] = true;
      line = line.then(async () => {
        try { const r = await PARTS[part](city, g, voyOnce, wiki), s = store[id] || {}; store[id] = { ...s, [part]: r, at: { ...s.at, [part]: Date.now() - (r.partial ? DAYS * 864e5 - 36e5 : 0) }, t: Date.now() }; delete failed[key]; keep(); }   // a list with a source missing is tried again after an hour
        catch (e) { failed[key] = Date.now(); if ((tries[key] = (tries[key] || 0) + 1) < 4) setTimeout(() => window.AUTO.want(city, g, [part], wiki, changed), 61000); }
        delete busy[key]; changed(city, part);
      });
    }
  }
};
})();
