const $ = s => document.querySelector(s);
function h(tag, props, ...kids) {
  const svg = ['svg','path','rect','line','polyline'].includes(tag), n = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'style') n.style.cssText = v; else n.setAttribute(k, v === true ? '' : v); }
  n.append(...kids.flat(9).filter(c => c != null && c !== false)); return n;
}
const icon = k => h('svg', { class: 'ic', viewBox: '0 0 20 20', 'aria-hidden': 'true', style: `--c:var(--${k})` }, h('path', { d: KIND[k].i || 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'fill-rule': 'evenodd' }));
const ext = (url, ...kids) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, ...kids);

// ---------- State ----------
const saved = store.get('prefs2') || {};
const S = { theme: saved.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'), accent: /^#[0-9a-f]{6}$/i.test(saved.accent) ? saved.accent : '', days: saved.days || 7, dom: DOMAINS[saved.dom] ? saved.dom : 'overview', on: {}, over: { tint: 1, night: 1, globe: 1, info: 1, grat: 0, ...saved.over }, half: saved.half || {}, cmp: {}, base: BASES[saved.base] ? saved.base : '', leg: saved.leg ?? innerWidth >= 1100, tabs: saved.tabs || {}, view: null, sel: null, shown: 60, evs: [], arts: [], st: {}, data: {} };
for (const [d, v] of Object.entries(DOMAINS)) S.on[d] = { ...Object.fromEntries([...v.on.map(k => [k, 1]), ...v.more.map(k => [k, 0])]), ...saved.on?.[d] };
const savePrefs = () => store.set('prefs2', { theme: S.theme, accent: S.accent, days: S.days, dom: S.dom, on: S.on, over: S.over, half: S.half, base: S.base, leg: S.leg, tabs: S.tabs });
const shows = k => !!S.on[S.dom][k];
const curTab = () => S.tabs[S.dom] || DOMAINS[S.dom].tabs[0];
const loc = () => 'en-GB';
const num = (n, d = 0) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
const signed = (n, d = 1) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: d, minimumFractionDigits: d, signDisplay: 'exceptZero' }).format(n) + '%';
const hm = d => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(d);
const when = d => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(d);
const dayF = d => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(d);
function ago(ts) {
  const s = (ts - Date.now()) / 1000, f = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto', style: 'short' }), a = Math.abs(s);
  return a < 60 ? 'just now' : a < 3600 ? f.format(Math.round(s / 60), 'minute') : a < 86400 ? f.format(Math.round(s / 3600), 'hour') : f.format(Math.round(s / 86400), 'day');
}
const range = () => S.sel || [Date.now() - S.days * DAY, Date.now() + HOUR];
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- Wording of events ----------
function placeOf(e) {
  if (e.k === 'quake') { const i = e.pl.lastIndexOf(', '), reg = e.pl.slice(i + 2); return i > 0 && US[reg] ? e.pl.slice(0, i + 2) + US[reg] : e.pl; }
  if (e.where != null) return e.where;
  const c = (e.iso || []).map(cName).filter(Boolean);
  if (!c.length) return e.k === 'health' ? '' : t(e.k === 'orb' || e.k === 'iss' ? 'overSea' : 'atSea');
  return c.length > 3 ? `${c.slice(0, 2).join(', ')} and ${c.length - 2} other countries` : c.join(', ');
}
const NAMES = { fire: 'Wildfire', flood: 'Flood', drought: 'Drought' };
const evTitle = e => e.k === 'quake' ? `Magnitude ${num(e.mag, 1)} earthquake` : e.k === 'storm' ? 'Cyclone ' + e.nm : e.k === 'ice' ? 'Iceberg ' + e.nm : e.k === 'volcano' ? (e.nm ? e.nm + ' volcano' : 'Volcanic eruption') : NAMES[e.k] || e.nm || KIND[e.k].n;
const evWhen = e => e.k === 'launch' ? ago(e.at) : e.k === 'heat' ? 'Feels like ' + e.v + ' °C' : e.k === 'bourse' ? e.open ? 'Trading hours' : 'Closed' : e.k === 'air' ? 'AQI ' + aqv(e.v) : !e.t ? '' : e.on ? t('ongoing') : e.day != null ? (Date.now() - e.day < DAY ? 'today' : dayF(e.day)) : ago(Math.min(e.end || e.t, Date.now()));
const AQI = [[50, '#4fae5b', 'Good'], [100, '#e3c02f', 'Moderate'], [150, '#f08a2c', 'Unhealthy for sensitive groups'], [200, '#e2504a', 'Unhealthy'], [300, '#a870c9', 'Very unhealthy'], [1e9, '#b0566b', 'Hazardous']], aqi = v => AQI.find(a => v <= a[0]), aqv = v => v > 500 ? '500+' : String(v);
const tide = v => v < 1 ? '#9fd4e8' : v < 2.5 ? '#5fb3dc' : v < 4 ? '#e3c02f' : v < 6 ? '#f08a2c' : '#e2504a';
// Country colouring: a value from 0 to 1 per country.
const SHADE = { ...Object.fromEntries(Object.keys(IND).map(k => [k, () => Object.entries(S.data[k] || {}).map(([c, v]) => [c, IND[k].at(v[0])])])), lowc: () => Object.entries(S.data.lowc || {}).map(([c, v]) => [c, .06 + v[0] / 100 * .94]), refo: () => Object.entries(S.data.refu?.c || {}).filter(q => q[1].from > 1000).map(([c, v]) => [c, .1 + .9 * Math.min(1, Math.log10(v.from / 1000) / 3.8)]) };

// ---------- Assembly ----------
const STATIC = {
  nuclear: INFRA.nuclear.map((p, i) => ({ id: 'nu' + i, k: 'nuclear', nm: p[0] === p[0].toUpperCase() ? title1(p[0]) : p[0], x: p[1], y: p[2], info: [['Capacity', p[3] + ' MW']], src: 'WRI, Global Power Plant Database' })),
  port: INFRA.port.map((p, i) => ({ id: 'po' + i, k: 'port', nm: 'Port of ' + p[0].replace(/^port of /i, ''), x: p[1], y: p[2], src: 'Natural Earth' })),
};
const pointsOf = k => STATIC[k] || (k === 'bourse' ? bourses() : null) || (k === 'orb' ? (S.data.orb || []).map(o => orbit(o)) : ['launch', 'iss', 'air', 'wave', 'river', 'heat'].includes(k) ? S.data[k] || [] : []);
const placed = e => { if (!e.iso?.length && e.iso !== null) { const c = e.x == null ? null : countryAt(e.x, e.y); e.iso = c ? [c] : []; } return e; };
function findPoint(id) { const p = S.evs.find(e => e.id === id) || massPoint(id) || ['launch', 'iss', 'air', 'wave', 'river', 'heat', 'bourse', 'orb', ...Object.keys(STATIC)].reduce((r, k) => r || pointsOf(k).find(e => e.id === id), null); return p && (MASS[p.k] || p.k === 'bourse') ? placed(p) : p; }
function conflicts(list) {
  const n = {};
  return list.filter(e => /conflict|attack/i.test(e.cat)).map(e => {
    let { x, y } = e; const c = byId[e.iso[0]]; if (x == null && c) { x = c.x; y = c.y; }
    if (x != null) { const key = x + ',' + y, i = n[key] = (n[key] ?? -1) + 1; if (i) { const a = i * 2.4, d = .35 * Math.sqrt(i); x += Math.cos(a) * d; y += Math.sin(a) * d; } }
    const m = [...e.txt.toLowerCase().replace(/,/g, '').matchAll(/(\d+|dozens|hundreds)[^.]{0,40}?\b(?:killed|dead|dies?|died)\b/g)].map(q => q[1] === 'dozens' ? 24 : q[1] === 'hundreds' ? 200 : q[1] > 1900 && q[1] < 2100 ? 0 : +q[1]), dead = Math.max(0, ...m);
    return { ...e, k: 'conflict', nm: e.topic || 'Conflict event', x, y, t: Math.min(e.day + 12 * HOUR, Date.now()), sev: dead >= 50 ? 3 : dead >= 10 ? 2 : 1, src: 'Wikipedia', url: e.refs[0]?.[1] || 'https://en.wikipedia.org/wiki/Portal:Current_events' };
  });
}
function assemble() {
  const d = S.data, g = d.gdacs || [], ids = new Set(g.map(e => e.gid)), names = new Set(g.filter(e => e.nm).map(e => e.k + fold(e.nm)));
  const eo = (d.eonet || []).filter(e => !(e.gid && ids.has(e.gid))), tracks = {};
  for (const e of eo) if (e.track && e.nm) tracks[e.k + fold(e.nm)] = e;
  for (const e of g) { const q = tracks[e.k + fold(e.nm)]; if (q) { e.track = q.track; e.sev = Math.max(e.sev, q.sev); e.wind ||= q.wind; } }
  const us = d.usgs || [], em = (d.emsc || []).filter(e => !us.some(u => Math.abs(u.t - e.t) < 90e3 && Math.abs(u.y - e.y) < 2 && Math.abs(u.x - e.x) < 3));
  S.evs = [...us, ...em, ...g, ...eo.filter(e => !(e.nm && names.has(e.k + fold(e.nm)))), ...conflicts(d.wiki || []), ...(d.who || []), ...(d.ioda || []), ...(d.ifrc || [])];
  S.evs.forEach(placed);
  const seen = new Set();
  S.arts = Object.keys(SOURCES).filter(k => SOURCES[k].feed).flatMap(k => d[k] || []).sort((a, b) => b.t - a.t).filter(a => { const f = fold(a.title); return !seen.has(f) && seen.add(f); });
}
const inTime = (e, [a, b]) => e.t <= b && (e.end || e.t) >= a;
const visEvs = (r = range()) => S.evs.filter(e => shows(e.k) && inTime(e, r));
const domArts = () => S.arts.filter(a => { if (S.dom !== 'overview' && S.dom !== 'custom') return a.dom.includes(S.dom); const q = S.dom === 'custom' ? PICK.filter(p => p[1].some(shows)).map(p => p[0]) : []; return q.length ? q.some(d => a.dom.includes(d)) : !a.soft; });
const visArts = (r = range()) => domArts().filter(a => a.t >= r[0] && a.t <= r[1]);

// ---------- Loading; the last good copy is kept on this computer ----------
for (const k of Object.keys(SOURCES)) { const c = store.get('v2:' + k); if (c && Date.now() - c.at < 7 * DAY) { S.data[k] = c.v; S.st[k] = { s: 'cache', at: c.at }; } else S.st[k] = { s: 'wait' }; }
try { Object.keys(localStorage).filter(k => k.startsWith('eogis:d:') || k === 'eogis:prefs' || k.startsWith('eogis:v2:') && !SOURCES[k.slice(9)]).forEach(k => localStorage.removeItem(k)); } catch { /* no storage */ }
const pause = (st, src) => src.wait || Math.min(src.every, 60 * MIN, 3 * MIN * 2 ** Math.min(5, (st.n || 1) - 1)); // failed sources are asked less and less often
const isOn = k => !SOURCES[k].on || !!SOURCES[k].on();
async function load(k, force) {
  const st = S.st[k], src = SOURCES[k];
  if (!isOn(k) || st.busy) return;
  if (src.calm && st.at && Date.now() - st.at < src.every) return; // slow data: never asked more often than needed
  if (!force && Date.now() - Math.max(st.at || 0, st.tried || 0) < (st.s === 'err' || st.fail ? pause(st, src) : src.every)) return;
  st.busy = true; st.tried = Date.now(); srcUI();
  try { S.data[k] = await src.load(); S.st[k] = { s: 'ok', at: Date.now(), tried: st.tried }; if (!src.nocache) store.set('v2:' + k, { at: Date.now(), v: S.data[k] }); }
  catch (e) { console.info('[source]', k, e.message); S.st[k] = { s: S.data[k] ? 'cache' : 'err', at: st.at, tried: st.tried, fail: true, n: (st.n || 0) + 1 }; }
  if (k === 'aurora') { rasters(); renderLegend(); later(); } else if (k === 'radar') rasters(); else if (k === 'iss' && st.at) drawMap(); else later(); srcUI();
}
let pend; const later = () => { clearTimeout(pend); pend = setTimeout(() => { assemble(); render(); }, 150); };
const loadAll = force => Object.keys(SOURCES).forEach(k => load(k, force));

// ---------- Map ----------
const css = v => getComputedStyle(document.documentElement).getPropertyValue('--' + v).trim();
let map, styleOK = false; const fc = f => ({ type: 'FeatureCollection', features: f });
const PANEL = () => innerWidth > 820 ? { right: innerWidth > 1180 ? 404 : 352, bottom: 100, left: 0, top: 0 } : { right: 0, left: 0, top: 50, bottom: innerHeight * .52 + 70 };
function nightPoly() {
  const now = Date.now(), n = now / DAY + 2440587.5 - 2451545, R = Math.PI / 180, g = (357.529 + .98560028 * n) * R, L = (280.459 + .98564736 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = 23.439 * R;
  const dec = Math.asin(Math.sin(e) * Math.sin(L)), ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), sub = (ra / R - (280.46062 + 360.98564737 * n)) % 360, pts = [];
  for (let x = -180; x <= 180; x += 2) pts.push([x, Math.atan(-Math.cos((x - sub) * R) / Math.tan(dec)) / R]);
  const pole = dec > 0 ? -90 : 90; return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...pts, [180, pole], [-180, pole], pts[0]]] } };
}
// Each path is a start point followed by steps, in 1/50 of a degree.
const GRID = fc(INFRA.grid.map((l, c) => ({ type: 'Feature', properties: { c }, geometry: { type: 'MultiLineString', coordinates: l.map(p => { let x = 0, y = 0; const o = []; for (let i = 0; i < p.length; i += 2) o.push([(x += p[i]) / 50, (y += p[i + 1]) / 50]); return o; }) } })));
function buildStyle() {
  const vis = k => ({ visibility: shows(k) ? 'visible' : 'none' }), dark = S.theme === 'dark', sea = css('sea'), land = css('land'), text = css('text'), muted = css('muted'), ln = dark ? '#6d6750' : '#b39f68', road = dark ? '#4d4836' : '#dccb97', halo = dark ? '#171c1d' : '#fff9e6', ac = css('accent'), F = ['Noto Sans Regular'];
  return { version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf', projection: { type: S.over.globe ? 'globe' : 'mercator' },
    sky: { 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, dark ? .5 : .25, 5, 0], 'sky-color': dark ? '#1c3a55' : '#9cc6dc', 'horizon-color': dark ? '#35536b' : '#e4f2f8' },
    sources: { c: { type: 'geojson', data: COUNTRIES, promoteId: 'id', tolerance: .2 }, cl: { type: 'geojson', data: fc(Object.values(byId).map(p => ({ type: 'Feature', properties: { id: p.id, en: p.en, pop: p.pop }, geometry: { type: 'Point', coordinates: [p.x, p.y] } }))) },
      omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' }, night: { type: 'geojson', data: nightPoly() }, tr: { type: 'geojson', data: fc([]) }, ev: { type: 'geojson', data: fc([]) }, grid: { type: 'geojson', data: GRID }, hl: { type: 'geojson', data: fc([]) }, notes: { type: 'geojson', data: notesFC() }, grat: { type: 'geojson', data: gridFC() }, ...massSources() },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': sea } },
      { id: 'land', type: 'fill', source: 'c', paint: { 'fill-color': land, 'fill-antialias': false } },
      { id: 'landin', type: 'background', minzoom: 5.500, paint: { 'background-color': land } },
      { id: 'wood', type: 'fill', source: 'omt', 'source-layer': 'landcover', minzoom: 5.500, filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': dark ? '#2b3326' : '#e2e2b4', 'fill-opacity': .7 } },
      { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', minzoom: 5.500, paint: { 'fill-color': sea } },
      { id: 'tint', type: 'fill', source: 'c', layout: { visibility: S.over.tint ? 'visible' : 'none' }, paint: { 'fill-color': ac, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 5, ['interpolate', ['linear'], ['coalesce', ['feature-state', 'n'], 0], 0, 0, 1, .1, 5, .26, 15, .42], 7, 0] } },
      { id: 'choro', type: 'fill', source: 'c', layout: { visibility: 'none' }, paint: { 'fill-color': css('lowc'), 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 5, ['*', .8, ['coalesce', ['feature-state', 'v'], 0]], 7, 0] } },
      { id: 'road', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 6, filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary']]], paint: { 'line-color': road, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, .5, 12, 2.500] } },
      { id: 'road2', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 11, filter: ['in', ['get', 'class'], ['literal', ['secondary', 'tertiary', 'minor']]], paint: { 'line-color': road, 'line-width': 1 } },
      { id: 'border', type: 'line', source: 'c', maxzoom: 5.500, paint: { 'line-color': ln, 'line-width': ['interpolate', ['linear'], ['zoom'], 0, .5, 5, 1.100] } },
      { id: 'border2', type: 'line', source: 'omt', 'source-layer': 'boundary', minzoom: 5.500, filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': ln, 'line-width': 1.300 } },
      { id: 'grid', type: 'line', source: 'grid', layout: { ...vis('grid'), 'line-join': 'round' }, paint: { 'line-color': css('grid'), 'line-width': ['interpolate', ['linear'], ['zoom'], 1, ['match', ['get', 'c'], 0, .5, 1, .9, 1.4], 6, ['match', ['get', 'c'], 0, 1.2, 1, 2, 3]], 'line-opacity': .8 } },
      { id: 'cs', type: 'line', source: 'c', maxzoom: 7, filter: ['==', ['get', 'id'], ''], paint: { 'line-color': ac, 'line-width': 2 } },
      { id: 'night', type: 'fill', source: 'night', layout: { visibility: S.over.night ? 'visible' : 'none' }, paint: { 'fill-color': dark ? '#000814' : '#1c3550', 'fill-opacity': dark ? .36 : .16, 'fill-antialias': false } },
      ...gridLayers(F),
      { id: 'city', type: 'symbol', source: 'omt', 'source-layer': 'place', minzoom: 4.500, filter: ['any', ['==', ['get', 'class'], 'city'], ['all', ['==', ['get', 'class'], 'town'], ['>=', ['zoom'], 8]], ['all', ['==', ['get', 'class'], 'village'], ['>=', ['zoom'], 11]]], layout: { 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name:latin'], ['get', 'name']], 'text-font': F, 'text-size': ['interpolate', ['linear'], ['zoom'], 4, 11, 10, 14], 'symbol-sort-key': ['get', 'rank'], 'text-max-width': 8 }, paint: { 'text-color': text, 'text-halo-color': halo, 'text-halo-width': 1.200 } },
      { id: 'cname', type: 'symbol', source: 'cl', minzoom: 1.300, maxzoom: 7, filter: ['>=', ['get', 'pop'], ['step', ['zoom'], 3e7, 2, 8e6, 3, 1e6, 4, 0]], layout: { 'text-field': ['get', 'en'], 'text-font': F, 'text-size': ['interpolate', ['linear'], ['zoom'], 1, 11, 5, 15], 'text-max-width': 7, 'symbol-sort-key': ['-', 0, ['get', 'pop']] }, paint: { 'text-color': dark ? '#cfc7a8' : '#5c4d1f', 'text-halo-color': halo, 'text-halo-width': 1.300 } },
      ...massLayers(F),
      { id: 'track', type: 'line', source: 'tr', paint: { 'line-color': css('storm'), 'line-width': 2, 'line-dasharray': [2, 1.500] } },
      { id: 'halo', type: 'circle', source: 'ev', filter: ['all', ['>=', ['get', 'sev'], 2], ['!=', ['get', 'k'], 'air']], paint: { 'circle-radius': ['match', ['get', 'sev'], 3, 21, 15], 'circle-color': ['get', 'c'], 'circle-opacity': .2, 'circle-stroke-width': ['match', ['get', 'sev'], 3, 2, 0], 'circle-stroke-color': ['get', 'c'] } },
      { id: 'hl', type: 'circle', source: 'hl', paint: { 'circle-radius': 19, 'circle-opacity': 0, 'circle-stroke-width': 3, 'circle-stroke-color': ac } },
      { id: 'air', type: 'circle', source: 'ev', filter: ['in', ['get', 'k'], ['literal', ['air', 'wave', 'heat', 'bourse']]], paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 6, 4, 12], 'circle-color': ['get', 'c'], 'circle-stroke-width': 1.500, 'circle-stroke-color': dark ? '#0b141c' : '#fff' } },
      { id: 'airn', type: 'symbol', source: 'ev', minzoom: 2.500, filter: ['in', ['get', 'k'], ['literal', ['air', 'wave', 'heat', 'bourse']]], layout: { 'text-field': ['to-string', ['get', 'v']], 'text-font': F, 'text-size': 11, 'text-allow-overlap': true, 'text-offset': ['match', ['get', 'k'], 'bourse', ['literal', [0, 1.500]], ['literal', [0, 0]]] }, paint: { 'text-color': ['match', ['get', 'k'], 'bourse', text, '#101418'], 'text-halo-color': halo, 'text-halo-width': ['match', ['get', 'k'], 'bourse', 1.400, 0] } },
      { id: 'ev', type: 'symbol', source: 'ev', filter: ['!', ['in', ['get', 'k'], ['literal', ['air', 'wave', 'heat', 'bourse']]]], layout: { 'icon-rotate': ['get', 'r'], 'icon-rotation-alignment': 'viewport', 'icon-image': ['get', 'k'], 'icon-size': ['get', 'z'], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'symbol-sort-key': ['get', 'sev'] } },
      ...noteLayers(F),
    ] };
}
function addIcons() {
  for (const k of Object.keys(KIND)) { if (!KIND[k].i) continue; if (map.hasImage(k)) map.removeImage(k); const c = document.createElement('canvas'); c.width = c.height = 56; const x = c.getContext('2d'); x.translate(4, 4); x.scale(2.4, 2.4); const p = new Path2D(KIND[k].i); x.lineJoin = 'round'; x.lineWidth = 2.2; x.strokeStyle = S.theme === 'dark' ? '#0b141c' : '#fff'; x.stroke(p); x.fillStyle = css(k); x.fill(p, 'evenodd'); map.addImage(k, x.getImageData(0, 0, 56, 56), { pixelRatio: 2 }); }
  for (const k in MASS) { if (!KIND[k].i || map.hasImage('w_' + k)) continue; const c = document.createElement('canvas'); c.width = c.height = 56; const x = c.getContext('2d'); x.translate(4, 4); x.scale(2.4, 2.4); x.fillStyle = S.theme === 'dark' ? '#0b141c' : '#fff'; x.fill(new Path2D(KIND[k].i), 'evenodd'); map.addImage('w_' + k, x.getImageData(0, 0, 56, 56)); }
}
const HOME = () => innerWidth > 820 ? 2.15 : .9;
function initMap() {
  try { map = new maplibregl.Map({ container: 'map', style: buildStyle(), center: [18, 24], zoom: HOME(), minZoom: .3, maxZoom: 15, attributionControl: false, pitchWithRotate: false, fadeDuration: 0 }); }
  catch (e) { console.info('[map]', e.message); map = null; $('#nogl').hidden = false; $('#nogl').textContent = t('noWebgl'); return; }
  window.eogisMap = map; map.setPadding(PANEL()); map.touchZoomRotate.disableRotation(); map.getCanvas().setAttribute('aria-label', t('map'));
  let wide = true; map.on('zoomend', () => { const w = map.getZoom() < 7; if (w !== wide) { wide = w; renderLegend(); } });
  mapTools();
  map.on('style.load', () => { styleOK = true; massIn = new Set(); drawGrid(); addIcons(); rasters(); drawMap(); });
  map.on('error', e => { if (/^base/.test(e.sourceId) && !S.baseErr && e.error?.name !== 'AbortError') { S.baseErr = true; renderSide(); lookUI(); } if (!/tile|Failed to fetch|AbortError/i.test(e.error?.message || '')) console.info('[map]', e.error?.message); if (e.sourceId === 'omt' && !map.isSourceLoaded('omt') && map.getLayer('landin')) map.setLayoutProperty('landin', 'visibility', 'none'); });
  map.on('sourcedata', e => { if (e.sourceId === 'omt' && e.tile && map.getLayer('landin') && map.getLayoutProperty('landin', 'visibility') === 'none') map.setLayoutProperty('landin', 'visibility', 'visible'); });
  const at = (p, r = 6, layers = [...massTop, 'ev', 'air']) => map.queryRenderedFeatures([[p.x - r, p.y - r], [p.x + r, p.y + r]], { layers })[0];
  map.on('click', e => { if (!styleOK || toolClick(e)) return; const f = at(e.point); if (f) return openEvent(f.properties.id, f.properties.k !== 'orb'); const id = countryAt(((e.lngLat.lng + 540) % 360) - 180, e.lngLat.lat); if (id) openCountry(id, false); });
  map.on('mousemove', e => { if (!styleOK) return; if (N.tool) return drawMove(e); const f = at(e.point); map.getCanvas().style.cursor = f ? 'pointer' : ''; const ev = f && findPoint(f.properties.id); if (ev) return tip(e.originalEvent, evTitle(ev), ...(ev.k === 'conflict' ? [ev.txt.slice(0, 150) + (ev.txt.length > 150 ? '…' : '')] : [cap1(placeOf(placed(ev))), evWhen(ev)])); const g = shows('grid') && at(e.point, 3, ['grid']); if (g) return tip(e.originalEvent, t('gridV')[g.properties.c]); const sh = Object.keys(SHADE).find(shows), cc = sh && at(e.point, 1, ['choro'])?.properties.id, cv = cc && (IND[sh] ? S.data[sh]?.[cc] : null); if (cv) tip(e.originalEvent, cName(cc), IND[sh].n + ' ' + indVal(sh, cv), String(cv[1])); else tip(); });
  map.on('mouseout', () => tip());
  addEventListener('resize', () => map.setPadding(PANEL()));
}
function tip(ev, a, ...b) { const n = $('#tip'); if (!ev) { n.hidden = true; return; } n.replaceChildren(h('b', null, a), b.filter(Boolean).join(', ')); n.hidden = false; n.style.left = Math.min(ev.clientX + 14, innerWidth - 285) + 'px'; n.style.top = Math.min(ev.clientY + 14, innerHeight - 110) + 'px'; }
let tinted = [], shaded = [];
const SIZE = { nuclear: .62, plant: .5, port: .5, airport: .52, river: .7, orb: .5, launch: .85, iss: 1.1, conflict: .72 };
function drawMap() {
  if (!map || !styleOK) return;
  const evs = visEvs().filter(e => e.x != null), size = e => e.k === 'quake' ? Math.min(1.15, .25 + Math.max(0, e.mag - 2.5) * .16) : e.sev != null ? [e.k === 'fire' ? .42 : .7, .78, .9, 1.05][e.sev] : SIZE[e.k] || .6;
  const pts = Object.keys(KIND).filter(k => !KIND[k].dated && !KIND[k].line && !KIND[k].choro && !MASS[k] && shows(k)).flatMap(pointsOf);
  map.getSource('ev').setData(fc([...pts, ...evs].map(e => ({ type: 'Feature', properties: { id: e.id, k: e.k, sev: e.sev ?? -1, z: size(e), r: e.rot || 0, v: e.k === 'wave' ? e.v.toFixed(1) : e.k === 'bourse' ? e.code : e.k === 'heat' ? e.v + '°' : Math.min(500, e.v || 0), c: e.k === 'air' ? aqi(e.v)[1] : e.k === 'wave' ? tide(e.v) : e.k === 'heat' ? heat(e.v)[1] : e.k === 'bourse' ? css(e.open ? 'bourse' : 'shut') : css(e.k) }, geometry: { type: 'Point', coordinates: [e.x, e.y] } }))));
  map.getSource('tr').setData(fc(evs.filter(e => e.track && e.k === 'storm').map(e => { let o = 0; const l = e.track.map((p, i, a) => { if (i) { const d = p[0] - a[i - 1][0]; if (d > 180) o -= 360; if (d < -180) o += 360; } return [p[0] + o, p[1]]; }); return { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l } }; })));
  for (const id of tinted) map.setFeatureState({ source: 'c', id }, { n: 0 });
  const cnt = {}; for (const a of visArts()) for (const c of a.iso) cnt[c] = (cnt[c] || 0) + 1;
  tinted = Object.keys(cnt); for (const id of tinted) map.setFeatureState({ source: 'c', id }, { n: cnt[id] });
  const v = S.view, e = v?.type === 'ev' && findPoint(v.id);
  map.getSource('hl').setData(fc(e && e.x != null ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [e.x, e.y] } }] : []));
  map.setFilter('cs', ['==', ['get', 'id'], v?.type === 'c' ? v.id : '']);
  const sh = Object.keys(SHADE).find(shows); for (const id of shaded) map.setFeatureState({ source: 'c', id }, { v: 0 });
  shaded = []; if (sh) { for (const [id, v] of SHADE[sh]()) if (byId[id]) { map.setFeatureState({ source: 'c', id }, { v }); shaded.push(id); } map.setPaintProperty('choro', 'fill-color', css(sh)); }
  map.setLayoutProperty('grid', 'visibility', shows('grid') ? 'visible' : 'none'); map.setLayoutProperty('choro', 'visibility', sh ? 'visible' : 'none'); map.setLayoutProperty('tint', 'visibility', S.over.tint && !sh ? 'visible' : 'none');
  map.getSource('night').setData(nightPoly()); drawMass();
}
// The aurora forecast is a grid of numbers: it is drawn here, tile by tile.
maplibregl.addProtocol('aurora', async p => {
  const [z, tx, ty] = p.url.split('/').slice(-3).map(Number), c = new OffscreenCanvas(128, 128), x = c.getContext('2d'), im = x.createImageData(128, 128), g = S.data.aurora?.g, n = 128 * 2 ** z; if (!g) throw new Error('no data');
  for (let j = 0; j < 128; j++) { const la = Math.atan(Math.sinh(Math.PI * (1 - 2 * (ty * 128 + j + .5) / n))) * 180 / Math.PI + 90, y0 = Math.min(179, Math.floor(la)), fy = la - y0;
    for (let i = 0; i < 128; i++) { const lo = ((tx * 128 + i + .5) / n * 360 + 180) % 360, x0 = Math.floor(lo), fx = lo - x0, x1 = (x0 + 1) % 360, v = (g[y0 * 360 + x0] * (1 - fx) + g[y0 * 360 + x1] * fx) * (1 - fy) + (g[(y0 + 1) * 360 + x0] * (1 - fx) + g[(y0 + 1) * 360 + x1] * fx) * fy; if (v < 3) continue; const o = (j * 128 + i) * 4; im.data[o] = Math.min(255, v * 2.4); im.data[o + 1] = 205; im.data[o + 2] = 110; im.data[o + 3] = Math.min(225, 25 + v * 4.5); } }
  x.putImageData(im, 0, 0); return { data: await (await c.convertToBlob()).arrayBuffer() };
});
let baseNow = '';
function baseMap() {
  if (S.base === baseNow && !!map.getSource('base0') === !!S.base) return; // already in place: do not ask for the images again
  baseNow = S.base;
  if (map.getLayer('deep')) map.removeLayer('deep');
  ['base0', 'base1'].forEach(k => { if (map.getLayer(k)) map.removeLayer(k); if (map.getSource(k)) map.removeSource(k); });
  if (S.base) map.addLayer({ id: 'deep', type: 'background', paint: { 'background-color': '#0b1a30' } }, 'tint'); // open sea has no images
  if (S.base) SENTINEL.forEach((u, i) => { const k = 'base' + i;
    map.addSource(k, { type: 'raster', tileSize: 512, minzoom: i ? 9 : 1, maxzoom: i ? 13 : 8, tiles: [`${u}?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=${BASES[S.base][1]}&STYLES=&FORMAT=image/webp&TRANSPARENT=true&WIDTH=512&HEIGHT=512&CRS=EPSG:3857&BBOX={bbox-epsg-3857}`] });
    map.addLayer({ id: k, type: 'raster', source: k, ...(i ? { minzoom: 9 } : { maxzoom: 9 }) }, 'tint'); });
}
function setBase(b) { S.base = b; S.baseErr = false; savePrefs(); statics(); rasters(); renderSide(); lookUI(); }
const basePick = () => [h('div', { class: 'chips' }, Object.keys(BASES).map(k => h('button', { 'data-f': 'b' + k, 'aria-pressed': String(S.base === k), onclick: () => setBase(k) }, BASES[k][0]))), S.base && h('p', { class: 'note' }, S.baseErr ? t('baseErr') : t('baseNote')[S.base])].filter(Boolean);
function rasters() {
  if (!map || !styleOK) return;
  baseMap();
  const iso = n => new Date(Date.now() - n * DAY).toISOString().slice(0, 10), G = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/', d = S.data.radar;
  const R = { lights: [`${G}VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png`, 8, 'tint'], sat: [`${G}VIIRS_NOAA20_CorrectedReflectance_TrueColor/default/${iso(1)}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`, 9, 'tint'], rain: [`${G}IMERG_Precipitation_Rate/default/${iso(3)}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`, 6, 'city'], dust: [`${G}MODIS_Combined_Value_Added_AOD/default/${iso(2)}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`, 6, 'border'],
    no2: [`${G}TROPOMI_L2_Nitrogen_Dioxide_Tropospheric_Column/default/${iso(2)}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`, 6, 'border'], seaice: [`${G}GHRSST_L4_MUR_Sea_Ice_Concentration/default/${iso(3)}/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png`, 7, 'border'], aurora: S.data.aurora ? [`aurora://${S.data.aurora.t}/{z}/{x}/{y}`, 3, 'city'] : null, sst: [`${G}GHRSST_L4_MUR_Sea_Surface_Temperature/default/${iso(3)}/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png`, 7, 'tint'], radar: d && Date.now() - d.time < 2 * HOUR ? [d.url + '/256/{z}/{x}/{y}/2/1_1.png', 7, 'city'] : null };
  for (const k of RASTER) { if (map.getLayer(k)) map.removeLayer(k); if (map.getSource(k)) map.removeSource(k); const q = R[k]; if (!shows(k) || !q) continue; map.addSource(k, { type: 'raster', tiles: [q[0]], tileSize: 256, maxzoom: q[1] }); map.addLayer({ id: k, type: 'raster', source: k, paint: { 'raster-opacity': S.half[k] ? .5 : 1 } }, q[2]); }
}
const fly = (x, y, z) => map && x != null && map.flyTo({ center: [x, y], zoom: z, duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1400 });

// ---------- Panel ----------
const setView = v => { S.view = v; renderPanel(); drawMap(); $('.body')?.scrollTo(0, 0); };
function openEvent(id, go = true) { const e = findPoint(id); if (!e) return; placed(e); setView({ type: 'ev', id, from: S.view }); if (go) fly(e.x, e.y, Math.max(map?.getZoom() || 0, e.k === 'iss' || e.k === 'orb' ? 2.2 : 4)); }
function openCountry(id, go = true) { const p = byId[id]; if (!p) return; setView({ type: 'c', id, from: S.view }); if (go) { const b = p.boxes.reduce((m, q) => (q[2] - q[0]) * (q[3] - q[1]) > (m[2] - m[0]) * (m[3] - m[1]) ? q : m); fly(p.x, p.y, Math.max(1.8, Math.min(6, 7.2 - Math.log2(Math.max(b[2] - b[0], (b[3] - b[1]) * 1.5, 1))))); } }
const goBack = () => { S.view = S.view?.from || null; renderPanel(); drawMap(); };
function setDom(d) { S.dom = d; S.view = null; S.shown = 60; savePrefs(); rasters(); loadAll(); render(); renderPanel(); $('.body').scrollTop = 0; srcUI(); }
const cts = iso => iso.length > 0 && h('div', { class: 'cts' }, iso.slice(0, 4).map(c => h('button', { onclick: () => openCountry(c) }, cName(c))));
const artRow = (a, tags = true) => h('article', { class: 'art' }, h('div', { class: 'meta' }, h('span', null, a.o), h('time', null, ago(a.t))), ext(a.url, a.title), tags && cts(a.iso));
const evRow = e => h('button', { class: 'ev', onclick: () => openEvent(e.id) }, icon(e.k), h('span', null, h('strong', null, evTitle(e)), h('small', null, e.k === 'conflict' ? e.txt.length > 170 ? e.txt.slice(0, 170) + '…' : e.txt : cap1(placeOf(e))), e.sev > 1 && h('span', { class: 'sev', style: `--c:var(--${e.k})` }, t('sev' + e.sev))), h('time', null, evWhen(e)));
const busy = f => Object.keys(SOURCES).some(k => f(SOURCES[k], k) && isOn(k) && S.st[k].busy);
const rankEv = (a, b) => (b.sev > 1) - (a.sev > 1) || b.sev * (b.sev > 1) - a.sev * (a.sev > 1) || (b.end || b.t) - (a.end || a.t);
const empty = k => h('p', { class: 'empty' }, t(k));
const more = n => n > S.shown && h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => { S.shown += 100; renderPanel(true); } }, t('more', { n: num(n - S.shown) })));
const sec = (title, note, ...kids) => h('section', { class: 'sec' }, h('h2', null, title), note && h('p', { class: 'note' }, note), ...kids);
const lack = k => h('p', { class: 'empty' }, t(S.st[k].fail || S.st[k].s === 'err' ? 'loadFail' : 'loading'));
const need = (k, f) => S.data[k] ? f(S.data[k]) : lack(k);
const evList = kinds => { const l = visEvs().filter(e => !kinds || kinds.includes(e.k)).sort(rankEv); return [l.length ? l.slice(0, S.shown).map(evRow) : empty(busy((s, k) => ['usgs', 'gdacs', 'eonet', 'wiki', 'who'].includes(k)) ? 'evLoading' : 'evEmpty'), more(l.length)]; };
function spark(v) { const a = Math.min(...v), b = Math.max(...v); return h('svg', { viewBox: '0 0 84 26', 'aria-hidden': 'true' }, h('polyline', { points: v.map((y, i) => `${(i / (v.length - 1) * 82 + 1).toFixed(1)},${(24 - (y - a) / (b - a || 1) * 22).toFixed(1)}`).join(' ') })); }
const chg = (v, d) => h('span', { class: Math.abs(v) < .05 ? '' : v > 0 ? 'up' : 'down' }, signed(v, d));
const bars = (rows, unit, col) => { const m = unit === '%' ? 100 : Math.max(...rows.map(r => r[1])); return h('div', { class: 'bars' }, rows.map(r => h('div', null, h('span', null, r[0]), h('i', null, h('b', { style: `width:${r[1] / m * 100}%;background:${col?.(r) || 'var(--accent)'}` })), h('em', null, r[2] || num(r[1], unit === '%' ? 1 : 0) + unit)))); };
const line = (a, b, sub, url) => h('div', { class: 'ln' }, h('span', null, url ? ext(url, a) : a, sub && h('small', null, sub)), b && h('b', null, b));

function newsBody() { const l = visArts(); return [l.length ? l.slice(0, S.shown).map(a => artRow(a)) : empty(domArts().length ? 'newsEmpty' : busy(s => s.feed) ? 'newsLoading' : S.arts.length ? 'newsEmpty' : 'newsFail'), more(l.length)]; }
function briefBody() {
  if (!S.data.wiki) return [S.st.wiki.fail ? empty('briefFail') : empty('loading')];
  const by = new Map(); for (const e of S.data.wiki) { if (!by.has(e.day)) by.set(e.day, new Map()); const c = by.get(e.day); if (!c.has(e.cat)) c.set(e.cat, []); c.get(e.cat).push(e); }
  return [h('p', { class: 'note', style: 'margin-top:12px' }, ext('https://en.wikipedia.org/wiki/Portal:Current_events', t('briefNote'))), [...by].slice(0, 4).map(([d, c]) => [h('h2', { class: 'day' }, new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d)), [...c].map(([n, l]) => h('section', { class: 'brief' }, h('h3', null, n), l.map(e => h('div', { class: 'bi' }, e.topic && h('b', null, e.topic), h('p', null, e.txt), h('div', { class: 'cts' }, e.refs.slice(0, 3).map(r => ext(r[1], r[0])), e.iso.slice(0, 2).map(q => h('button', { onclick: () => openCountry(q) }, cName(q))))))))])];
}
const TV = () => { const g = (n, l) => ({ title: n, symbols: l.map(([s, d]) => ({ s, d })) }); const c = { colorTheme: S.theme, dateRange: '1D', showChart: true, locale: 'en', isTransparent: true, showSymbolLogo: false, width: '100%', height: 460, tabs: [g('Indices', [['FOREXCOM:SPXUSD', 'S&P 500'], ['FOREXCOM:NSXUSD', 'Nasdaq 100'], ['FOREXCOM:DJI', 'Dow Jones'], ['INDEX:DEU40', 'DAX'], ['FOREXCOM:FRXEUR', 'CAC 40'], ['FOREXCOM:UKXGBP', 'FTSE 100'], ['INDEX:NKY', 'Nikkei 225'], ['INDEX:HSI', 'Hang Seng']]), g('Commodities', [['TVC:UKOIL', 'Brent crude'], ['TVC:USOIL', 'WTI crude'], ['TVC:GOLD', 'Gold'], ['TVC:SILVER', 'Silver']]), g('Forex', [['FX:EURUSD', 'EUR/USD'], ['FX:GBPUSD', 'GBP/USD'], ['FX:USDJPY', 'USD/JPY'], ['FX:USDCHF', 'USD/CHF']]), g('Bonds', [['TVC:US10Y', 'US 10-year'], ['TVC:DE10Y', 'Germany 10-year'], ['TVC:FR10Y', 'France 10-year'], ['TVC:GB10Y', 'UK 10-year']])] };
  return h('section', { class: 'sec', 'data-keep': 'tv-' + S.theme }, h('h2', null, t('markets')), h('p', { class: 'note' }, t('marketsNote')), h('iframe', { title: t('markets'), src: 'https://www.tradingview-widget.com/embed-widget/market-overview/?locale=en#' + encodeURIComponent(JSON.stringify(c)), sandbox: 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox', height: 460 })); };
const refTop = k => { const c = S.data.refu.c; return bars(Object.keys(c).filter(i => c[i][k]).sort((a, b) => c[b][k] - c[a][k]).slice(0, 8).map(i => [cName(i), c[i][k]]), '', () => 'var(--refo)'); };
const pct = (a, b) => signed((b / a - 1) * 100, 0);
const lowList = up => { const d = S.data.lowc; return Object.keys(d).filter(c => byId[c]?.pop > 3e7).sort((a, b) => up ? d[b][0] - d[a][0] : d[a][0] - d[b][0]).slice(0, 7).map(c => [cName(c), d[c][0]]); };
// Panel sections, shared by the topics and by “My view”.
const SEC = {
  conf: () => [sec(t('confTitle'), t('briefNote'), evList(['conflict']))],
  cris: () => [sec(t('crisTitle'), t('crisNote'), need('ifrc', l => l.slice(0, 10).map(placed).map(evRow)))],
  refu: () => [sec(t('refuTitle'), S.data.refu && t('refuNote', { y: S.data.refu.y }), need('refu', () => refTop('from'))), sec(t('refuTo'), null, need('refu', () => refTop('to')))],
  air: () => [sec(t('airTitle'), t('airNote'), need('air', a => bars([...a].sort((x, y) => y.v - x.v).slice(0, 8).map(r => [r.nm, Math.min(r.v, 500), aqv(r.v)]), '', r => aqi(r[1])[1])))],
  river: () => [sec(t('rivTitle'), t('rivNote'), need('river', l => [...l].sort((x, y) => Math.abs(Math.log(y.next / y.q)) - Math.abs(Math.log(x.next / x.q))).slice(0, 8).map(r => h('button', { class: 'ev', onclick: () => openEvent(r.id) }, icon('river'), h('span', null, h('strong', null, r.nm), h('small', null, Math.abs(r.next / r.q - 1) < .03 ? t('rivFlat') : t('rivNext', { v: pct(r.q, r.next) }))), h('time', null, num(r.q) + ' m³/s')))))],
  wave: () => [sec(t('waveTitle'), S.data.wave && t('waveNote', { n: num(S.data.wave.length) }), need('wave', l => [...l].sort((a, b) => b.v - a.v).slice(0, 8).map(w => h('button', { class: 'ev', onclick: () => openEvent(w.id) }, icon('wave'), h('span', null, h('strong', null, w.where), h('small', null, `${num(Math.abs(w.y))}° ${w.y < 0 ? 'S' : 'N'}, ${num(Math.abs(w.x))}° ${w.x < 0 ? 'W' : 'E'}`)), h('time', null, num(w.v, 1) + ' m')))))],
  low: () => [sec(t('lowTitle'), t('lowNote')), sec(t('lowMost'), null, need('lowc', () => bars(lowList(true), '%', () => 'var(--lowc)'))), sec(t('lowLeast'), null, need('lowc', () => bars(lowList(false), '%', () => 'var(--lowc)')))],
  grid: () => [sec(t('gridTitle'), t('gridNote'))],
  dcs: () => [sec(KIND.dc.n, t('dcNote', { n: num(MASS.dc.N) }))],
  refin: () => [sec(KIND.refinery.n, t('refinNote', { n: num(MASS.refinery.N) }))],
  airports: () => [sec(t('airports'), t('airportsNote', { a: num(MASS.airport.N), b: num(MASS.aero.N) }))],
  bourse: () => [sec(t('bourseTitle'), null, bourseList())],
  heat: () => [sec(KIND.heat.n, t('heatNote'), need('heat', a => bars([...a].sort((x, y) => y.v - x.v).slice(0, 8).map(r => [r.nm, r.v]), ' °C', r => heat(r[1])[1])))],
  ...Object.fromEntries(Object.keys(IND).map(k => ['x_' + k, () => [sec(IND[k].n, null, need(k, () => indLists(k)))]])),
  plants: () => [sec(KIND.nuclear.n + ' and ' + KIND.plant.n.toLowerCase(), t('plantsNote', { n: num(MASS.plant.N) }) + ' ' + t('infraNote'))],
  out: () => [sec(t('outTitle'), t('outNote'), need('ioda', l => l.length ? l.map(placed).map(e => line(cName(e.iso[0]), t('sev' + e.sev), null, e.url)) : empty('noData')))],
  who: () => [sec(t('whoTitle'), t('whoNote'), need('who', l => l.map(e => h('button', { class: 'ev', onclick: () => openEvent(e.id) }, icon('health'), h('strong', null, e.nm), h('time', null, dayF(e.t))))))],
  launch: () => [sec(t('launches'), null, need('launch', l => l.slice(0, 12).map(e => h('button', { class: 'ev', onclick: () => openEvent(e.id) }, icon('launch'), h('span', null, h('strong', null, e.nm), h('small', null, `${when(e.at)}, ${e.where}`), h('small', null, e.st)), h('time', null, ago(e.at))))))],
  iss: () => [sec(t('issTitle'), null, need('iss', ([i]) => [h('p', { class: 'note' }, t('issNow', { a: num(i.alt), v: num(i.v) })), h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => openEvent('iss') }, t('follow')))]))],
  aurora: () => [sec(t('auTitle'), S.data.aurora && t('auNote', { t: hm(S.data.aurora.t), n: Math.max(...S.data.aurora.g.subarray(90 * 360)), s: Math.max(...S.data.aurora.g.subarray(0, 90 * 360)) }), !S.data.aurora && shows('aurora') && lack('aurora'))],
  orb: () => [sec(t('orbTitle'), null, need('orb', l => h('p', { class: 'note' }, t('orbNote', { a: num(l.filter(o => o[10] === 'visual').length), b: num(l.filter(o => o[10] === 'gnss').length) }))))],
};
const SEC_OF = { ...Object.fromEntries(Object.keys(IND).map(k => [k, 'x_' + k])), dc: 'dcs', refinery: 'refin', airport: 'airports', aero: 'airports', bourse: 'bourse', heat: 'heat', conflict: 'conf', crisis: 'cris', refo: 'refu', air: 'air', river: 'river', wave: 'wave', lowc: 'low', grid: 'grid', nuclear: 'plants', plant: 'plants', outage: 'out', health: 'who', launch: 'launch', iss: 'iss', orb: 'orb', aurora: 'aurora' };
const picked = () => PICK.flatMap(p => p[1]).filter(shows), layName = k => RASTER.includes(k) ? t(k) : KIND[k].n;
function customBody() {
  const on = picked(); if (!on.length) return [empty('pickEmpty')];
  const ev = on.filter(k => KIND[k]?.dated && !SEC_OF[k]), im = on.some(k => RASTER.includes(k));
  return [[...new Set(on.map(k => SEC_OF[k]).filter(Boolean))].map(k => SEC[k]()), ev.length > 0 && sec(t('tabEvents'), null, evList(ev)), !ev.length && !on.some(k => SEC_OF[k]) && empty(im ? 'pickLegend' : 'noData')];
}
const pickBody = () => [h('p', { class: 'note', style: 'margin-top:12px' }, t('pickNote')), PICK.map(([d, l, n]) => sec(n ? t(n) : DOMAINS[d].n, null, h('div', { class: 'chips' }, l.map(k => h('button', { 'aria-pressed': String(shows(k)), onclick: () => toggleLayer(k) }, layName(k)))))),
  picked().length > 0 && h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => { for (const k in S.on.custom) S.on.custom[k] = 0; savePrefs(); rasters(); render(); } }, t('pickClear')))];
const DATA = {
  custom: customBody,
  conflict: () => [
    SEC.conf(), SEC.cris(),
    SEC.refu(), sec(t('forecasts'), t('forecastsNote'), need('mani', l => l.map(m => line(m.q, num(m.p * 100) + '%', null, m.u))))],
  environment: () => [SEC.air(),
    sec(t('satTitle'), t('satNote'), h('div', { class: 'chips' }, ['sat', 'rain', 'dust', 'no2', 'seaice', 'sst'].map(k => h('button', { 'aria-pressed': String(shows(k)), onclick: () => { toggleLayer(k); renderPanel(true); } }, t(k))))),
    SEC.river(), sec(t('tabEvents'), null, evList(['quake', 'storm', 'volcano', 'fire', 'flood', 'drought', 'ice']))],
  transport: () => [SEC.airports(), SEC.wave(),
    sec(t('flights'), t('flightsNote'), h('div', { class: 'acts' }, [['Flightradar24', 'https://www.flightradar24.com/'], ['ADS-B Exchange', 'https://globe.adsbexchange.com/'], ['MarineTraffic', 'https://www.marinetraffic.com/']].map(l => h('a', { class: 'btn', href: l[1], target: '_blank', rel: 'noopener noreferrer' }, l[0]))))],
  energy: () => [SEC.low(), compare(['power']), SEC.grid(), SEC.plants(), SEC.refin()],
  finance: () => { const fx = S.data.fx, l = fx?.at(-1), f = fx?.[0], cur = new Intl.DisplayNames('en', { type: 'currency' }); return [compare(['growth', 'infl', 'gdppc', 'jobless']), SEC.bourse(), TV(),
    sec(t('metals'), t('metalsNote'), need('metal', m => m.map(q => line(q[0], num(q[1], 2))))),
    sec(t('fxTitle'), l && t('fxNote', { d: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' }).format(new Date(l[0])) }), need('fx', () => ['USD', 'GBP', 'CHF', 'JPY', 'CNY', 'CAD'].map(c => h('div', { class: 'rate' }, h('span', null, cur.of(c)), spark(fx.map(r => r[1][c])), h('b', null, num(l[1][c], c === 'JPY' ? 2 : 4)), chg((l[1][c] / f[1][c] - 1) * 100))))),
    sec(t('cryptoTitle'), t('cryptoNote'), need('crypto', q => q.map(c => h('div', { class: 'rate' }, h('span', null, c.n), spark(c.l), h('b', null, num(c.p, c.p < 1000 ? 2 : 0)), chg(c.d)))), h('p', { class: 'note' }, ext('https://www.coingecko.com/', 'Powered by CoinGecko'))),
    sec(t('fng'), t('fngNote'), need('fng', q => h('div', { class: 'now' }, h('b', null, q.at(-1)[0]), h('span', null, q.at(-1)[1]), spark(q.map(r => r[0])))))]; },
  cyber: () => [SEC.out(), sec(t('iscTitle'), S.data.isc && t('iscNote', { d: dayF(new Date(S.data.isc.day)), v: S.data.isc.lv }), need('isc', q => q.p.slice(0, 8).map(r => line(PORTS[r[0]] || 'Port ' + r[0], num(r[1]), PORTS[r[0]] && 'Port ' + r[0])))), compare(['net', 'secure', 'rnd']), SEC.dcs(), sec(t('kevTitle'), t('kevNote'), need('kev', l => l.map(v => line(v.n, dayF(new Date(v.d)), v.id + (v.r ? ', ' + t('kevRansom').toLowerCase() : ''), 'https://nvd.nist.gov/vuln/detail/' + v.id))))],
  health: () => [SEC.who(), compare(['flu', 'measles', 'vacc', 'life', 'doctors']), SEC.air(), shows('heat') && SEC.heat()],
  space: () => [SEC.launch(),
    SEC.iss(),
    SEC.aurora(),
    SEC.orb(),
    sec(t('kpTitle'), null, need('kp', ({ kp }) => { const k = kp.at(-1)[1]; return [h('p', { class: 'now' }, h('b', null, num(k, 1)), t(k >= 5 ? 'kpStorm' : k >= 4 ? 'kpActive' : 'kpCalm')), h('div', { class: 'kp', role: 'img', 'aria-label': t('kpNote') }, kp.map(r => h('i', { class: r[1] >= 5 ? 'hi' : '', style: `height:${r[1] / 9 * 100}%`, title: `${when(r[0])}: ${num(r[1], 1)}` }))), h('div', { class: 'axis' }, h('span', null, dayF(kp[0][0])), h('span', null, dayF(kp.at(-1)[0]))), h('p', { class: 'note', style: 'margin-top:8px' }, t('kpNote'))]; })),
    sec(t('swTitle'), 'NOAA Space Weather Prediction Center', need('kp', d => d.al.map(a => line(a.m, ago(a.t)))))],
};
// Weather and key figures, requested when a page is opened
const memo = new Map();
const once = (k, f) => { const c = memo.get(k); if (c && Date.now() - c.at < 15 * MIN) return c.p; const p = f(); memo.set(k, { at: Date.now(), p }); p.catch(() => memo.delete(k)); return p; };
function slot(p, draw) { const n = h('div', null, h('p', { class: 'note' }, t('loading'))); p.then(v => n.replaceChildren(...[draw(v)].flat(9).filter(Boolean)), () => n.replaceChildren(h('p', { class: 'note' }, t('loadFail')))); return n; }
const wcode = c => WMO[c] || '';
function weather(x, y, title) {
  const p = once(`w${x},${y}`, () => getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${y}&longitude=${x}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`));
  return h('section', { class: 'sec' }, h('h2', null, title), slot(p, d => [
    h('p', { class: 'note' }, t('localTime', { t: new Intl.DateTimeFormat(loc(), { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: d.timezone }).format(new Date()) })),
    h('div', { class: 'now' }, h('b', null, num(d.current.temperature_2m) + ' °C'), wcode(d.current.weather_code)), h('p', { class: 'note' }, t('wind', { v: num(d.current.wind_speed_10m) }) + ', ' + t('humidity', { v: num(d.current.relative_humidity_2m) })),
    h('div', { class: 'days' }, d.daily.time.map((q, i) => h('div', null, new Intl.DateTimeFormat(loc(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(q)), h('span', null, wcode(d.daily.weather_code[i])), h('b', null, num(d.daily.temperature_2m_max[i]) + '°'), ' ' + num(d.daily.temperature_2m_min[i]) + '°')))]));
}
function figures(p) {
  const I = { pop: 'SP.POP.TOTL', gdp: 'NY.GDP.MKTP.CD', infl: 'FP.CPI.TOTL.ZG', life: 'SP.DYN.LE00.IN' };
  const big = new Intl.NumberFormat(loc(), { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 1 });
  const fmt = { pop: v => big.format(v), gdp: v => big.format(v) + ' dollars', infl: v => signed(v).replace('+', ''), life: v => num(v, 1) + ' years' };
  const all = once('f' + p.i3, () => Promise.all(Object.entries(I).map(([k, c]) => { const u = `https://api.worldbank.org/v2/country/${p.i3}/indicator/${c}?format=json&mrnev=1`; return getJSON(u).catch(() => getJSON(u + '&per_page=5')).then(r => [k, r[1]?.[0]], () => [k, null]); })).then(r => { if (r.every(q => !q[1])) throw new Error('empty'); return r; }));
  return h('section', { class: 'sec' }, h('h2', null, t('keyFigures')), slot(all, r => [h('p', { class: 'note' }, t('wbSource')), h('dl', null, r.map(([k, v]) => [h('dt', null, t(k)), h('dd', null, v ? `${fmt[k](v.value)} (${v.date})` : t('noData'))]))]));
}
function network(id) {
  const from = new Date(Date.now() - 365 * DAY).toISOString().slice(0, 10), p = once('n' + id, () => getJSON(`https://stat.ripe.net/data/country-routing-stats/data.json?resource=${id.toLowerCase()}&starttime=${from}`).then(d => d.data.stats.map(s => s.v4_prefixes_ris).filter(v => v > 0)));
  return h('section', { class: 'sec' }, h('h2', null, t('netTitle')), slot(p, v => v.length > 2 ? [h('p', { class: 'note' }, t('netNote')), h('div', { class: 'rate' }, h('span', null, t('netNow')), spark(v), h('b', null, num(v.at(-1))), chg((v.at(-1) / v[0] - 1) * 100))] : h('p', { class: 'note' }, t('noData'))));
}
function countryBody(id) {
  const lc = S.data.lowc?.[id], ref = S.data.refu?.c[id], p = byId[id], arts = S.arts.filter(a => a.iso.includes(id)), r = range(), evs = S.evs.filter(e => e.iso.includes(id) && inTime(e, r)).sort(rankEv);
  return [sec(t('ctyNews'), null, arts.length ? arts.slice(0, 12).map(a => artRow(a, false)) : h('p', { class: 'note' }, t('ctyNoNews'))), sec(t('ctyEvents'), null, evs.length ? evs.slice(0, 15).map(evRow) : h('p', { class: 'note' }, t('ctyNoEvents'))),
    p.cap ? weather(p.cap[2], p.cap[3], t('weatherAt', { c: p.cap[1] })) : weather(p.x, p.y, t('weatherHere')), p.i3 && p.i3 !== '-99' && figures(p),
    Object.keys(IND).some(k => S.data[k]?.[id]) && sec(t('ctyInd'), null, Object.keys(IND).filter(k => S.data[k]?.[id]).map(k => line(IND[k].n, indVal(k, S.data[k][id]), (/^%/.test(IND[k].u) ? IND[k].u.slice(1).trim() + (IND[k].u.length > 1 ? ', ' : '') : IND[k].u + ', ') + S.data[k][id][1]))),
    lc && sec(t('lowCty'), null, line('Our World in Data, ' + lc[1], num(lc[0]) + '%')), ref && sec(t('refuCty'), t('refuCtyNote', { y: S.data.refu.y }), ref.from && line(t('refuFrom'), num(ref.from)), ref.to && line(t('refuIn'), num(ref.to))), /^[A-Z]{2}$/.test(id) && network(id)];
}
function eventBody(e) {
  const f = [], add = (k, v) => v && f.push([TXT[k] || k, v]);
  if (e.sev != null && !['conflict', 'health', 'crisis'].includes(e.k)) add('sevTitle', t('sev' + e.sev));
  if (e.k === 'quake') { add('fDate', when(e.t)); add('fDepth', num(e.dep) + ' km'); add('fFelt', e.felt && num(e.felt)); add('fTsunami', e.tsu && t('tsunamiYes')); }
  else if (e.k === 'conflict' || e.k === 'health' || e.k === 'crisis') add('fDate', new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(e.day ?? e.t));
  else if (e.k === 'launch') { add('fDate', when(e.at)); add('Status', e.st); add('Operator', e.by); }
  else if (e.k === 'air') { add('Air quality index', `${aqv(e.v)}, ${aqi(e.v)[2].toLowerCase()}`); add('Fine particles (PM2.5)', num(e.pm, 1) + ' µg/m³'); }
  else if (e.k === 'iss') { add('Altitude', num(e.alt) + ' km'); add('Speed', num(e.v) + ' km/h'); }
  else if (e.k === 'orb') { add('Altitude', num(e.alt) + ' km'); add('fPer', e.per < 200 ? num(e.per) + ' minutes' : num(e.per / 60, 1) + ' hours'); }
  else if (e.k === 'wave') { add('Wave height', num(e.v, 1) + ' m'); add('fPeriod', e.per && num(e.per, 1) + ' s'); }
  else if (e.k === 'river') { add('fWas', e.was && num(e.was) + ' m³/s'); add('fFlow', num(e.q) + ' m³/s'); add('fNext', e.next && num(e.next) + ' m³/s'); }
  else if (e.t && e.k !== 'outage') { add('fStart', when(e.t)); add('fEnd', e.on ? t('ongoing') : e.end && e.end !== e.t && when(Math.min(e.end, Date.now()))); add('fWind', e.wind && num(e.wind) + ' km/h'); add('fArea', e.ha ? num(e.ha) + ' ha' : (e.km2 || e.nm2) && num(e.km2 || e.nm2) + ' km²'); }
  add('fHit', e.hit && num(e.hit));
  for (const [k, v] of e.info || []) add(k, v);
  add('fPlace', placeOf(e)); add('fCoord', e.x != null && `${num(e.y, 2)}°, ${num(e.x, 2)}°`); add('fSource', e.src);
  return [e.txt && h('p', { class: 'txt' }, e.txt), e.refs?.length > 0 && h('div', { class: 'cts' }, e.refs.map(r => ext(r[1], r[0]))), h('dl', null, f.map(([k, v]) => [h('dt', null, k), h('dd', null, v)])),
    h('div', { class: 'acts' }, safeUrl(e.url) && !e.refs && h('a', { class: 'btn p', href: e.url, target: '_blank', rel: 'noopener noreferrer' }, t('openSource', { s: new URL(e.url).hostname.replace('www.', '') })), e.x != null && h('button', { class: 'btn', onclick: () => fly(e.x, e.y, 6) }, t('zoomHere')), e.iso.slice(0, 3).map(c => h('button', { class: 'btn', onclick: () => openCountry(c) }, t('seeCountry', { c: cName(c) })))),
    e.x != null && !['iss', 'conflict', 'orb', 'wave'].includes(e.k) && weather(r2(e.x), r2(e.y), t('weatherHere'))];
}
function renderPanel(keep) {
  const P = $('#panel'), v = S.view, old = $('.body')?.scrollTop || 0, flat = l => l.flat(9).filter(Boolean);
  if (v) {
    const e = v.type === 'ev' && findPoint(v.id); if (v.type === 'ev' && !e) { S.view = null; return renderPanel(); }
    const p = byId[v.id];
    P.replaceChildren(h('div', { class: 'dh' }, h('button', { class: 'back', onclick: goBack }, h('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true' }, h('path', { d: 'M12 4 6 10l6 6' })), t('back')), h('h2', null, e ? evTitle(e) : p.en), h('p', null, e ? cap1(placeOf(e)) : p.cap ? t('capital', { c: p.cap[1] }) : '')), h('div', { class: 'body ctry' }, flat(e ? eventBody(e) : countryBody(v.id))));
    return;
  }
  const T = { news: 'tabNews', events: 'tabEvents', data: 'tabData', brief: 'tabBrief', pick: 'tabPick' }, tab = curTab(), D = DOMAINS[S.dom];
  const items = flat(tab === 'news' ? newsBody() : tab === 'events' ? evList() : tab === 'brief' ? briefBody() : tab === 'pick' ? pickBody() : DATA[S.dom]());
  const kept = keep && P.querySelector('[data-keep]'), first = items[0];
  if (kept && first?.dataset?.keep === kept.dataset.keep && kept.isConnected) { const B = kept.parentElement; while (kept.nextSibling) kept.nextSibling.remove(); B.append(...items.slice(1)); B.scrollTop = old; return; }
  P.replaceChildren(h('div', { class: 'ph' }, h('h2', null, D.n)), D.tabs.length > 1 && h('div', { class: 'tabs', role: 'tablist' }, D.tabs.map(k => h('button', { role: 'tab', 'aria-selected': String(tab === k), onclick: () => { S.tabs[S.dom] = k; S.shown = 60; savePrefs(); renderPanel(); } }, t(T[k])))) || '', h('div', { class: 'body', role: 'tabpanel' }, items));
  if (keep) $('.body').scrollTop = old;
}

// ---------- Topics and layers ----------
function renderSide() {
  const r = range(), n = {}, D = DOMAINS[S.dom]; for (const e of S.evs) if (inTime(e, r)) n[e.k] = (n[e.k] || 0) + 1;
  $('#doms').replaceChildren(...Object.entries(DOMAINS).map(([k, v]) => h('button', { 'aria-pressed': String(S.dom === k), onclick: () => setDom(k) }, v.n))); if (innerWidth < 768) { const b = $('#doms [aria-pressed=true]'), box = $('#side'); box.scrollLeft += b.getBoundingClientRect().left - box.getBoundingClientRect().left - 12; }
  const EYE = 'M10 4.500c4 0 7 2.900 8.500 5.500-1.500 2.600-4.500 5.500-8.500 5.500S3 12.600 1.500 10C3 7.400 6 4.500 10 4.500z', PUPIL = 'M10 7.300a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400z';
  const eye = on => h('svg', { class: 'ic eye', viewBox: '0 0 20 20', 'aria-hidden': 'true' }, h('path', { d: EYE }), h('path', { d: on ? PUPIL : 'M3.500 16.500l13-13', class: on ? 'pu' : '' }));
  // Images on the map: an eye for shown or hidden, and a switch between full and half strength.
  const image = k => { const on = shows(k), half = !!S.half[k]; return h('div', { class: 'img' }, h('button', { class: 'lay', 'data-l': k, 'aria-pressed': String(on), onclick: () => toggleLayer(k) }, eye(on), h('span', null, t(k))), on && h('button', { class: 'half', 'data-h': k, 'aria-pressed': String(half), 'aria-label': `${t(k)}: ${t('half')}`, title: t('half'), onclick: () => { S.half[k] = half ? 0 : 1; savePrefs(); if (map?.getLayer(k)) map.setPaintProperty(k, 'raster-opacity', S.half[k] ? .5 : 1); renderSide(); $(`[data-h=${k}]`)?.focus(); } }, half ? '50%' : '100%')); };
  const row = k => { if (RASTER.includes(k)) return image(k); const on = shows(k), c = KIND[k].dated ? n[k] || 0 : KIND[k].line || KIND[k].choro ? null : MASS[k]?.N ?? pointsOf(k).length; return h('button', { class: 'lay', 'aria-pressed': String(on), onclick: () => toggleLayer(k) }, icon(k), h('span', null, layName(k)), c != null && h('b', null, num(c))); };
  $('#layers').replaceChildren(h('h2', null, t('base')), ...basePick(), h('h2', null, t('layers')), ...(S.dom === 'custom' ? picked().length ? picked().map(row) : [h('p', { class: 'note', style: 'padding:2px 8px 8px' }, t('pickNone'))] : [...D.on, ...D.more].map(row)), h('h2', null, t('display')), ...['tint', 'night', 'globe'].map(over));
  renderLegend();
}
// ---------- Legend: only what is coloured on the map right now ----------
const mix = (c, a) => `color-mix(in srgb, var(--${c}) ${Math.round(a * 100)}%, var(--land))`;
const ramp = (cols, ticks, soft) => [h('i', { class: 'ramp', style: `background:linear-gradient(90deg,${cols.join(',')})` }), h('div', { class: 'tks' + (soft ? ' soft' : '') }, ticks.map(([p, v]) => h('span', { style: p <= 0 ? 'left:0' : p >= 1 ? 'right:0' : `left:${p * 100}%;transform:translateX(-50%)` }, v)))];
const steps = (cols, ticks) => [h('i', { class: 'ramp seg' }, cols.map(c => h('b', { style: 'background:' + c }))), h('div', { class: 'tks' }, ticks.map((v, i) => h('span', { style: `left:${(i + 1) / cols.length * 100}%;transform:translateX(-50%)` }, v)))];
const scale = k => SCALE[k].split(' ').map(c => '#' + c), evenly = l => l.map((v, i) => [i / (l.length - 1), v]);
const rate = [[0, '0.1'], [.367, '1'], [.734, '10'], [1, '50+']];
function legendItems() {
  const L = t('lg'), near = (map?.getZoom() || 0) < 7, sh = Object.keys(SHADE).find(shows), out = [], add = (n, u, ...b) => out.push(h('section', null, h('h3', null, n, u && h('small', null, u)), ...b));
  if (S.base === 's1') add('Sentinel-1', '', h('div', { class: 'keys' }, L.s1.map(([c, n]) => h('span', null, h('i', { style: 'background:#' + c }), n))));
  if (near && sh === 'lowc') add(KIND.lowc.n, '%', ramp([mix('lowc', .05), mix('lowc', .8)], evenly(['0', '50', '100'])));
  if (near && sh === 'refo') add(KIND.refo.n, L.refu, ramp([mix('refo', .08), mix('refo', .8)], [[0, '1k'], [.263, '10k'], [.526, '100k'], [.789, '1M'], [1, '6M+']]));
  if (near && !sh && S.over.tint) add(t('tint'), L.news, ramp([mix('accent', .1), mix('accent', .26), mix('accent', .42)], evenly(['1', '5', '15+'])));
  if (near && IND[sh]) add(IND[sh].n, IND[sh].u, ramp([mix(sh, .05), mix(sh, .8)], evenly(IND[sh].tk)), h('p', { class: 'ends' }, L.gap));
  if (shows('plant')) add(KIND.plant.n, '', h('div', { class: 'keys two' }, FUELS.map(([n, c]) => h('span', null, h('i', { style: 'background:' + c }), n))), h('p', { class: 'ends' }, L.plant));
  if (shows('bourse')) add(KIND.bourse.n, '', h('div', { class: 'keys' }, [['bourse', L.open], ['shut', L.shut]].map(([c, n]) => h('span', null, h('i', { style: `background:var(--${c})` }), n))));
  if (shows('heat')) add(KIND.heat.n, '°C', steps(HEAT.map(a => a[1]), HEAT.slice(0, -1).map(a => a[0])));
  if (shows('air')) add(KIND.air.n, 'US AQI', steps(AQI.map(a => a[1]), AQI.slice(0, -1).map(a => a[0])), h('p', { class: 'ends' }, h('span', null, L.air[0]), h('span', null, L.air[1])));
  if (shows('wave')) add(KIND.wave.n, 'm', steps([0, 2, 3, 5, 7].map(tide), ['1', '2.5', '4', '6']));
  if (shows('grid')) add(KIND.grid.n, 'kV', h('div', { class: 'wires' }, [['330+', 1], ['500+', 2], ['700+', 4]].map(([n, w]) => h('span', null, h('i', { style: `height:${w}px` }), n))));
  if (shows('radar')) add(t('radar'), '', ramp(scale('radar'), evenly(L.radar)));
  if (shows('rain')) add(t('rain'), 'mm per hour', h('p', { class: 'ends' }, L.rain), ramp(scale('rain'), rate), h('p', { class: 'ends' }, L.snow), ramp(scale('snow'), rate));
  if (shows('dust')) add(t('dust'), '', ramp(scale('dust'), evenly(L.dust)));
  if (shows('no2')) add(t('no2'), '10¹⁵ molecules/cm²', ramp(scale('no2'), evenly(['0', '5', '10', '15', '20+'])));
  if (shows('seaice')) add(t('seaice'), '% of the surface', ramp(scale('seaice'), evenly(['0', '25', '50', '75', '100'])));
  if (shows('sst')) add(t('sst'), '°C', ramp(scale('sst'), evenly(['0', '8', '16', '24', '32+'])));
  if (shows('aurora') && S.data.aurora) add(t('aurora'), L.aurora, ramp([3, 25, 50, 75, 100].map(v => `rgba(${Math.round(Math.min(255, v * 2.4))},205,110,${(Math.min(225, 25 + v * 4.5) / 255).toFixed(2)})`), [[0, '3%'], [.485, '50%'], [1, '100%']]));
  return out;
}
function renderLegend() {
  const P = $('#legend'), l = legendItems(), top = $('#legend .lgb')?.scrollTop || 0, had = P.contains(document.activeElement); P.hidden = !l.length; if (!l.length) return;
  P.replaceChildren(h('button', { 'aria-expanded': String(!!S.leg), onclick: () => { S.leg = !S.leg; savePrefs(); renderLegend(); } }, t('legend'), h('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true' }, h('path', { d: S.leg ? 'M5 8l5 5 5-5' : 'M5 12l5-5 5 5' }))), S.leg ? h('div', { class: 'lgb' }, l) : '');
  if (S.leg) $('#legend .lgb').scrollTop = top; if (had) P.querySelector('button').focus();
}
function toggleLayer(k) { S.on[S.dom][k] = shows(k) ? 0 : 1; if (shows(k) && KIND[k]?.choro) for (const o in SHADE) if (o !== k) S.on[S.dom][o] = 0; savePrefs(); loadAll(); if (RASTER.includes(k)) rasters(); render(); srcUI(); }
const over = k => h('button', { class: 'lay', 'data-f': 'o' + k, 'aria-pressed': String(!!S.over[k]), onclick: () => { toggleOver(k); lookUI(); toolUI(); } }, t(k), h('i', { class: 'sw' }));
function toggleOver(k) {
  S.over[k] = S.over[k] ? 0 : 1; savePrefs(); renderSide(); if (!map || !styleOK) return;
  if (k === 'globe') map.setProjection({ type: S.over.globe ? 'globe' : 'mercator' }); else if (k === 'tint') drawMap(); else if (k === 'info') scaleUI(); else if (k === 'grat') { for (const l of ['grat', 'gratl']) map.setLayoutProperty(l, 'visibility', S.over.grat ? 'visible' : 'none'); drawGrid(); } else map.setLayoutProperty(k, 'visibility', S.over[k] ? 'visible' : 'none');
}

// ---------- Timeline ----------
const TL = { 1: [24, HOUR], 7: [56, 3 * HOUR], 30: [30, DAY] };
function renderTime() {
  tip();
  const [n, w] = TL[S.days], end = Math.ceil(Date.now() / w) * w, a = end - n * w, ev = Array(n).fill(0), ar = Array(n).fill(0);
  for (const e of S.evs) if (shows(e.k)) { const i = Math.floor((e.t - a) / w); if (i >= 0 && i < n) ev[i]++; }
  for (const e of domArts()) { const i = Math.floor((e.t - a) / w); if (i >= 0 && i < n) ar[i]++; }
  const W = 1000, bw = W / n, me = Math.max(1, ...ev), mn = Math.max(1, ...ar), lit = i => !S.sel || (a + i * w < S.sel[1] && a + (i + 1) * w > S.sel[0]);
  const svg = h('svg', { id: 'tls', viewBox: '0 0 1000 50', preserveAspectRatio: 'none', tabindex: '0', role: 'application', 'aria-label': t('tlLabel') },
    S.sel && h('rect', { class: 'sel', x: (S.sel[0] - a) / (n * w) * W, y: 0, width: Math.max(1, (S.sel[1] - S.sel[0]) / (n * w) * W), height: 50 }),
    ev.map((v, i) => v > 0 && h('rect', { class: 'e' + (lit(i) ? '' : ' dim'), x: i * bw + bw * .1, y: 29 - v / me * 28, width: bw * .8, height: v / me * 28 })), ar.map((v, i) => v > 0 && h('rect', { class: 'n' + (lit(i) ? '' : ' dim'), x: i * bw + bw * .1, y: 31, width: bw * .8, height: v / mn * 18 })), h('line', { class: 'ax', x1: 0, x2: W, y1: 30, y2: 30 }));
  const idx = e => { const b = svg.getBoundingClientRect(); return Math.max(0, Math.min(n - 1, Math.floor((e.clientX - b.left) / b.width * n))); };
  const lab = ts => new Intl.DateTimeFormat(loc(), S.days === 30 ? { day: 'numeric', month: 'short' } : { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(ts);
  svg.addEventListener('pointermove', e => { const i = idx(e); tip(e.clientY > innerHeight - 90 ? { clientX: e.clientX, clientY: e.clientY - 70 } : e, t('tlBin', { d: lab(a + i * w), e: ev[i], n: ar[i] })); });
  svg.addEventListener('pointerleave', () => tip());
  svg.addEventListener('pointerdown', e => {
    e.preventDefault(); const s = idx(e); let cur = s; const box = h('rect', { class: 'sel', y: 0, height: 50 }); svg.querySelector('.sel')?.remove(); svg.prepend(box);
    const draw = () => { box.setAttribute('x', Math.min(s, cur) * bw); box.setAttribute('width', (Math.abs(cur - s) + 1) * bw); }; draw();
    const mv = q => { cur = idx(q); draw(); }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); setSel([a + Math.min(s, cur) * w, a + (Math.max(s, cur) + 1) * w]); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  svg.addEventListener('keydown', e => {
    if (e.key === 'Escape') return setSel(null); const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault();
    const s = S.sel || [end - w, end]; const q = S.sel ? [s[0] + d * w, s[1] + d * w] : s; if (q[0] >= a && q[1] <= end) setSel(q); $('#tls').focus();
  });
  $('#time').replaceChildren(h('div', { class: 'per', role: 'group', 'aria-label': t('period') }, [1, 7, 30].map(d => h('button', { 'aria-pressed': String(S.days === d), onclick: () => { S.days = d; S.sel = null; savePrefs(); render(); } }, t('p' + d)))),
    h('div', { class: 'tl' }, h('div', { class: 'tlh' }, h('span', null, h('i'), t('tlEvents')), h('span', null, h('i', { class: 'n' }), t('tlNews')), S.sel ? h('button', { class: 'link', onclick: () => setSel(null) }, t('tlClear')) : h('span', null, t('tlHint'))), svg, h('div', { class: 'tla' }, [0, .25, .5, .75, 1].map(q => h('span', null, lab(a + q * n * w))))));
}
const setSel = s => { S.sel = s; S.shown = 60; render(); };

// ---------- Sources ----------
function srcUI() {
  const on = Object.keys(SOURCES).filter(isOn), bad = on.filter(k => S.st[k].fail), ld = on.some(k => S.st[k].busy && k !== 'iss'), dot = $('#srcBtn .dot');
  dot.className = 'dot ' + (ld ? '' : bad.length ? 'warn' : 'ok'); $('#srcBtn').title = ld ? t('sourcesLoading') : bad.length ? t('sourcesBad', { n: bad.length }) : t('sourcesOk');
  const P = $('#srcPop'); if (P.hidden) return;
  const row = k => { const s = SOURCES[k], q = S.st[k]; const [c, l] = q.busy ? ['', t('stLoad')] : q.s === 'ok' ? ['ok', t('stOk', { t: hm(q.at) })] : q.s === 'cache' ? ['warn', t('stCache', { t: Date.now() - q.at > 12 * HOUR ? when(q.at) : hm(q.at) })] : !isOn(k) ? ['', t('stOff')] : q.s === 'err' ? ['err', t('stErr')] : ['', t('stWait')];
    return h('div', { class: 'src' }, h('i', { class: 'dot ' + c }), h('span', null, ext(s.home, s.name), ' ', h('small', null, s.feed ? (s.how === 'bsky' ? t('viaBsky') : '') : s.label)), h('small', null, l)); };
  const top = P.scrollTop, K = Object.keys(SOURCES);
  P.replaceChildren(h('h2', null, t('sources')), h('p', null, t('srcNote')), h('div', { class: 'acts', style: 'margin:0 0 14px' }, h('button', { class: 'btn p', onclick: () => loadAll(true) }, t('refresh'))), ...K.filter(k => !SOURCES[k].feed).map(row), h('h2', { style: 'margin-top:18px' }, t('tabNews')), ...K.filter(k => SOURCES[k].feed).map(row), h('p', null, 'Also embedded: power grid (© OpenStreetMap contributors, ODbL, via OpenInfraMap), power plants (WRI, CC BY), ports, airports and borders (Natural Earth).')); P.scrollTop = top;
}

// ---------- Search ----------
let hits = [], cur = 0;
function doSearch() {
  const raw = $('#q').value.trim(), q = fold(raw), R = $('#res'); hits = []; cur = 0;
  if (q.length < 2) return R.replaceChildren(h('p', { class: 'empty' }, t('searchHint')));
  const rank = p => { const o = fold(p.en + ' ' + p.fr + ' ' + (p.cap ? p.cap[1] : '')); return fold(p.en).startsWith(q) ? 0 : o.split(/[\s'-]+/).some(w => w.startsWith(q)) || o.includes(q) && q.length > 3 ? 1 : 9; };
  const cs = Object.values(byId).map(p => [rank(p), p]).filter(r => r[0] < 9).sort((a, b) => a[0] - b[0] || b[1].pop - a[1].pop).slice(0, 6);
  const es = [...S.evs.filter(e => fold(evTitle(e) + ' ' + placeOf(e) + ' ' + KIND[e.k].n + ' ' + (e.txt || '')).includes(q)).sort(rankEv).slice(0, 6), ...[...Object.values(STATIC).flat(), ...pointsOf('launch'), ...bourses()].filter(e => fold(e.nm).includes(q)).slice(0, 4), ...massFind(q, 9)], as = S.arts.filter(a => fold(a.title + ' ' + a.o).includes(q)).slice(0, 8), ds = Object.entries(DOMAINS).filter(([, d]) => fold(d.n).startsWith(q)), out = [];
  const grp = (k, l, f) => { if (l.length) { out.push(h('h2', null, t(k))); l.forEach(x => { const [n, go] = f(x), i = hits.length; hits.push(go); n.setAttribute('role', 'option'); n.addEventListener('click', () => { $('#search').close(); go(); }); n.addEventListener('pointermove', () => { if (cur !== i) { cur = i; mark(); } }); out.push(n); }); } };
  grp('domains', ds, ([k, d]) => [h('button', null, d.n), () => setDom(k)]);
  grp('gCountry', cs, ([, p]) => [h('button', null, p.en, h('small', null, p.cap ? p.cap[1] : '')), () => openCountry(p.id)]);
  grp('gEvent', es.map(placed), e => [h('button', null, icon(e.k), h('span', null, evTitle(e), h('br'), h('small', null, e.t ? cap1(placeOf(e)) : KIND[e.k].n)), h('small', null, evWhen(e))), () => openEvent(e.id)]);
  grp('gNews', as, a => [h('button', null, h('span', null, a.title), h('small', null, a.o)), () => window.open(a.url, '_blank', 'noopener,noreferrer')]);
  R.replaceChildren(...(out.length ? out : [h('p', { class: 'empty' }, t('searchNone', { q: raw }))])); mark();
}
const mark = () => $('#res').querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-selected', String(i === cur)); if (i === cur) b.scrollIntoView({ block: 'nearest' }); });
const openSearch = () => { if ($('#search').open) return; $('#q').value = ''; $('#search').showModal(); doSearch(); };

// ---------- Appearance ----------
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), lum = c => { const [r, g, b] = rgb(c).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
// Moves a colour towards white or black, step by step, until text in it is readable on the background.
function readable(c, bg, to) { for (let i = 0; i < 50 && contrast(c, bg) < 4.6; i++) c = '#' + rgb(c).map(v => Math.round((v + (to - v) * .06) * 255).toString(16).padStart(2, '0')).join(''); return c; }
function tone() {
  const st = document.documentElement.style; if (!S.accent) { st.removeProperty('--accent'); st.removeProperty('--on-accent'); return; }
  const c = S.theme === 'dark' ? readable(S.accent, '#1e2f3d', 1) : readable(S.accent, '#eef3f6', 0); st.setProperty('--accent', c); st.setProperty('--on-accent', contrast(c, '#ffffff') >= contrast(c, '#0b141c') ? '#ffffff' : '#0b141c');
}
function restyle() { savePrefs(); statics(); toolUI(); render(); lookUI(); if (map) { styleOK = false; tinted = []; shaded = []; map.setStyle(buildStyle(), { diff: false }); } }
function lookUI() {
  const P = $('#lookPop'); if (P.hidden) return; const own = S.accent && !COLOURS.some(c => c[1] === S.accent), had = P.contains(document.activeElement) && document.activeElement.dataset.f;
  const inp = h('input', { type: 'color', id: 'own', 'data-f': 'own', oninput: e => { S.accent = e.target.value; tone(); }, onchange: e => { S.accent = e.target.value; restyle(); } }); inp.value = S.accent || '#a8176f';
  P.replaceChildren(h('h2', null, t('theme')), h('div', { class: 'chips' }, ['light', 'dark'].map(k => h('button', { 'data-f': k, 'aria-pressed': String(S.theme === k), onclick: () => { S.theme = k; restyle(); } }, t(k)))),
    h('h2', null, t('colour')), h('div', { class: 'sws' }, COLOURS.map(([n, c]) => h('button', { 'data-f': n, 'aria-label': n, title: n, 'aria-pressed': String(S.accent === c), style: `--s:${c || '#a8176f'}`, onclick: () => { S.accent = c; restyle(); } }))),
    h('label', { class: 'own' + (own ? ' on' : ''), for: 'own' }, inp, t('custom')), h('p', { class: 'note' }, t('colourNote')), h('div', { class: 'mob' }, h('h2', null, t('base')), basePick(), h('h2', null, t('display')), ['tint', 'night', 'globe'].map(over)));
  if (had) P.querySelector(`[data-f="${had}"]`)?.focus();
}
function toggleLook(v = $('#lookPop').hidden) { $('#lookPop').hidden = !v; $('#themeBtn').setAttribute('aria-expanded', String(v)); lookUI(); }

// ---------- Start ----------
function credits() {
  $('#credits').classList.toggle('on', !!S.base); $('#credits').replaceChildren(ext('https://www.openstreetmap.org/copyright', '© OpenStreetMap'), ', ', ext('https://openfreemap.org', 'OpenFreeMap'), ', © OpenMapTiles, Natural Earth, NASA', ...(shows('radar') ? [', ', ext('https://www.rainviewer.com/', 'Weather data by RainViewer')] : []), ...(S.base ? [', ', ext('https://dataspace.copernicus.eu', `contains modified Copernicus Sentinel data ${new Date().getFullYear()}`)] : []));
}
function statics() {
  document.documentElement.dataset.theme = S.theme; tone(); document.title = t('appTitle');
  document.querySelectorAll('[data-t]').forEach(n => n.textContent = t(n.dataset.t));
  const lab = (n, k) => { n.setAttribute('aria-label', t(k)); n.title = t(k); };
  lab($('#themeBtn'), 'look'); $('#searchBtn').setAttribute('aria-label', t('search')); $('#srcBtn').setAttribute('aria-label', t('sources'));
  $('#q').placeholder = t('searchPh'); $('#q').setAttribute('aria-label', t('search')); $('#res').setAttribute('aria-label', t('search'));
  lab($('#compass'), 'compass'); lab($('#toolBtn'), 'tools'); $('#toolPop').setAttribute('aria-label', t('tools')); document.querySelectorAll('#zoom [data-z]').forEach(b => lab(b, { in: 'zoomIn', out: 'zoomOut', home: 'home' }[b.dataset.z])); $('#side').setAttribute('aria-label', t('domains')); $('#srcPop').setAttribute('aria-label', t('sources'));
  credits();
}
function render() { credits(); renderSide(); renderTime(); if (!S.view) renderPanel(true); drawMap(); }
$('#searchBtn').onclick = openSearch; $('#q').oninput = doSearch; $('#search').addEventListener('click', e => { if (e.target === $('#search')) $('#search').close(); });
$('#q').onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && hits.length) { e.preventDefault(); cur = (cur + d + hits.length) % hits.length; mark(); } if (e.key === 'Enter' && hits[cur]) { e.preventDefault(); $('#search').close(); hits[cur](); } };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' || e.key === '/' && !/INPUT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } else if (!$('#search').open && $('#lookPop').hidden && $('#srcPop').hidden && toolKey(e)) e.preventDefault(); else if (e.key === 'Escape' && !$('#search').open) { if (!$('#lookPop').hidden) toggleLook(false); else if (!$('#srcPop').hidden) toggleSrc(false); else if (S.view && document.activeElement.id !== 'tls') goBack(); } });
function toggleSrc(v = $('#srcPop').hidden) { $('#srcPop').hidden = !v; $('#srcBtn').setAttribute('aria-expanded', String(v)); srcUI(); }
$('#srcBtn').onclick = () => toggleSrc();
addEventListener('pointerdown', e => { if (!$('#srcPop').hidden && !e.target.closest('#srcPop,#srcBtn')) toggleSrc(false); if (!$('#lookPop').hidden && !e.target.closest('#lookPop,#themeBtn')) toggleLook(false); });
$('#themeBtn').onclick = () => toggleLook();
$('#zoom').onclick = e => { const z = e.target.closest('button')?.dataset.z; if (!map || !z) return; z === 'in' ? map.zoomIn() : z === 'out' ? map.zoomOut() : fly(18, 24, HOME()); };
initTools(); statics(); assemble(); initMap(); render(); loadAll(true); srcUI();
setInterval(() => { if (!document.hidden) { loadAll(); render(); } }, MIN);
setInterval(() => { if (!document.hidden) { load('iss'); if (shows('orb')) { drawMap(); if (findPoint(S.view?.id)?.k === 'orb') renderPanel(); } } }, 15e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden) loadAll(); });
// Back online: ask again at once, then once more, as the first requests can leave before the network is really up
addEventListener('online', () => { for (const ms of [1000, 10000]) setTimeout(() => { for (const st of Object.values(S.st)) if (st.fail) st.tried = st.n = 0; loadAll(); render(); }, ms); });
