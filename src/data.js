// ---------- Countries ----------
const COUNTRIES = JSON.parse(document.getElementById('countries').textContent);
const RENAME = { CN:['Chine','China'], US:['États-Unis','United States'], CD:['RD Congo','DR Congo'], CG:['Congo','Congo'], GM:['Gambie','Gambia'], CZ:['Tchéquie','Czechia'], VN:['Viêt Nam','Vietnam'], CI:['Côte d’Ivoire','Ivory Coast'] };
const byId = {}, byI3 = {}, nameToId = {};
const fold = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").toLowerCase();
for (const f of COUNTRIES.features) {
  const p = f.properties;
  nameToId[fold(p.fr)] = nameToId[fold(p.en)] = p.id;
  if (RENAME[p.id]) [p.fr, p.en] = RENAME[p.id];
  nameToId[fold(p.fr)] ??= p.id; nameToId[fold(p.en)] ??= p.id;
  if (!(byId[p.id]?.pop > p.pop)) byId[p.id] = p; // a few islets share their country's code
  if (p.i3 && p.i3 !== '-99') byI3[p.i3] ??= p.id;
  p.polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  p.boxes = p.polys.map(q => q[0].reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [180, 90, -180, -90]));
}
Object.assign(nameToId, { 'turkiye':'TR', 'viet nam':'VN', "cote d'ivoire":'CI', 'burma':'MM', 'czech republic':'CZ', 'usa':'US', 'democratic republic of congo':'CD', 'democratic republic of the congo':'CD', 'micronesia':'FM', 'timor leste':'TL', 'fiji':'FJ', 'east timor':'TL' });
const cName = id => byId[id]?.en || '';
function inRing(x, y, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [d, e] = r[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; }
function countryAt(x, y) {
  for (const f of COUNTRIES.features) { const p = f.properties;
    for (let i = 0; i < p.polys.length; i++) { const b = p.boxes[i];
      if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && inRing(x, y, p.polys[i][0]) && !p.polys[i].slice(1).some(h => inRing(x, y, h))) return p.id; } }
  return null;
}
// Countries named in a headline: names, demonyms, capitals, leaders.
const ALIAS = {
  US:['USA','US','U\\.S\\.','Washington','Trump','White House','Pentagon','Americans?'], RU:['Russians?','Moscow','Putin','Kremlin'], UA:['Ukrainians?','Kyiv','Zelenskyy?'], CN:['Chinese','Beijing','Xi Jinping'], IL:['Israelis?','Netanyahu','Tel Aviv'], PS:['Gaza','West Bank','Palestinians?','Hamas'], IR:['Iranians?','Tehran'],
  LB:['Lebanese','Beirut','Hezbollah'], SY:['Syrians?','Damascus'], FR:['French','Paris','Macron'], DE:['Germans?','Berlin'], GB:['British','Britain','UK','London','England','Scotland','Wales'], ES:['Spanish','Madrid'], IT:['Italians?','Rome','Meloni'],
  TR:['Turkish','Turkiye','Ankara','Istanbul','Erdogan'], IN:['Indians?','New Delhi','Delhi','Modi'], PK:['Pakistanis?','Islamabad'], JP:['Japanese','Tokyo'], KR:['South Koreans?','Seoul'], KP:['North Koreans?','Pyongyang','Kim Jong[ -]un'], TW:['Taiwanese','Taipei'],
  CU:['Cubans?','Havana'], VE:['Venezuelans?','Caracas','Maduro'], BR:['Brazilians?','Lula'], MX:['Mexicans?'], CO:['Colombians?','Bogota'], AR:['Argentines?','Milei'], CL:['Chileans?'],
  HT:['Haitians?','Port-au-Prince'], CA:['Canadians?','Ottawa'], SD:['Sudanese','Khartoum','Darfur'], CD:['DRC','Congo','Congolese','Kinshasa','Goma','Kivu'], RW:['Rwandans?','Kigali'], ML:['Malians?','Bamako'], NE:['Niamey'],
  BF:['Ouagadougou'], NG:['Nigerians?','Abuja','Lagos'], SN:['Dakar'], CM:['Cameroonians?'], KE:['Kenyans?','Nairobi'], ET:['Ethiopians?','Addis Ababa','Tigray'], SO:['Somalis?','Mogadishu'],
  ZA:['South Africans?','Pretoria','Johannesburg'], DZ:['Algerians?'], MA:['Moroccans?'], TN:['Tunisians?'], LY:['Libyans?'], EG:['Egyptians?','Cairo'], SA:['Saudis?','Riyadh'],
  YE:['Yemenis?','Houthis?','Sanaa'], IQ:['Iraqis?','Baghdad'], AE:['UAE','Dubai','Abu Dhabi','Emirati'], QA:['Qataris?','Doha'], AF:['Afghans?','Kabul','Taliban'], BD:['Bangladeshis?','Dhaka'], MM:['Burmese'],
  PL:['Polish','Warsaw'], HU:['Hungarians?','Budapest','Orban'], RO:['Romanians?'], RS:['Serbians?','Belgrade'], BE:['Belgians?'], CH:['Swiss'], GR:['Greeks?','Athens'],
  BY:['Belarusians?','Lukashenko','Minsk'], DK:['Danish'], NL:['Dutch'], SE:['Swedish'], NO:['Norwegians?'], FI:['Finnish','Helsinki'], IE:['Irish'],
  ID:['Indonesians?','Jakarta'], PH:['Filipinos?','Philippine','Manila'], TH:['Thais?','Bangkok'], VN:['Vietnamese','Hanoi'], KH:['Cambodians?'], AU:['Australians?','Sydney','Melbourne'], NZ:['New Zealanders?'],
  VA:['Vatican','Pope'], NP:['Nepali','Kathmandu'], PE:['Peruvians?'], CI:['Ivorian'], CZ:['Czech'],
};
// Longest first, so that “Guinea” is not read inside “Equatorial Guinea”.
const MATCHERS = [];
for (const p of Object.values(byId)) {
  const names = new Set([p.en].map(s => fold(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  if (p.id === 'JO') names.delete('jordan');           
  if (p.id === 'CG') { names.clear(); names.add('congo-brazzaville'); names.add('brazzaville'); }
  if (p.id === 'US') names.delete('us');
  for (const n of names) if (n.length > 2) MATCHERS.push([n, p.id]);
  for (const a of ALIAS[p.id] || []) MATCHERS.push([fold(a), p.id]);
}
MATCHERS.sort((a, b) => b[0].length - a[0].length);
const COMPILED = MATCHERS.map(([s, id]) => [new RegExp(`(?<![\\p{L}\\d])(?:${s})(?![\\p{L}\\d])`, 'gu'), id]);
function countriesIn(title) {
  let s = fold(title.replace(/\bus\b/g, '').replace(/\bNew (Mexico|South Wales|England|Jersey)\b|\bPolish(?:ed|ing)\b/g, ' ')); const out = [];
  for (const [re, id] of COMPILED) { const i = s.search(re); if (i >= 0) { out.push([i, id]); s = s.replace(re, m => ' '.repeat(m.length)); } }
  return [...new Set(out.sort((a, b) => a[0] - b[0]).map(o => o[1]))];
}

// ---------- Sources ----------
const INFRA = JSON.parse(document.getElementById('infra').textContent);
const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('eogis:' + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('eogis:' + k, JSON.stringify(v)); } catch { /* storage full or blocked: the app works without it */ } },
};
async function getJSON(url, ms = 30000) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms), referrerPolicy: 'no-referrer', credentials: 'omit', headers: { 'Accept-Language': 'en' } });
  if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status, body: await r.json().catch(() => null) });
  return r.json();
}
const utc = s => Date.parse(/Z|[+-]\d\d:?\d\d$/.test(s) ? s : s.replace(' ', 'T') + 'Z');
const title1 = s => s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, m => m.toUpperCase());
const r2 = n => Math.round(n * 100) / 100;
function centre(g) {
  if (g.type === 'Point') return g.coordinates;
  const r = g.type === 'Polygon' ? g.coordinates[0] : g.coordinates[0][0];
  const xs = r.map(c => c[0]), ys = r.map(c => c[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
}
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : null;

const SOURCES = {
  usgs: { name: 'USGS', label: 'Earthquakes', every: 5 * MIN, home: 'https://earthquake.usgs.gov/', async load() {
    const B = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/';
    const m = await getJSON(B + '4.5_month.geojson'); // the smaller ones are only complete for the United States
    const seen = new Map();
    for (const f of m.features) {
      const p = f.properties, [x, y, d] = f.geometry.coordinates;
      if (p.type !== 'earthquake' || p.mag == null) continue;
      const pager = { orange: 2, red: 3 }[p.alert] || 0;
      seen.set(f.id, { id: 'q' + f.id, k: 'quake', t: p.time, x: r2(x), y: r2(y), mag: p.mag, dep: Math.round(d), pl: p.place || '', felt: p.felt || 0, tsu: p.tsunami || 0, src: 'USGS', url: p.url, sev: Math.max(pager, p.mag >= 7 ? 3 : p.mag >= 6 ? 2 : p.mag >= 4.5 ? 1 : 0) });
    }
    return [...seen.values()];
  } },
  gdacs: { name: 'GDACS', label: 'Disaster alerts', every: 30 * MIN, home: 'https://www.gdacs.org/', async load() {
    const iso = d => new Date(d).toISOString().slice(0, 10), base = 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?';
    const range = `&fromdate=${iso(Date.now() - 30 * DAY)}&todate=${iso(Date.now() + DAY)}`;
    const [a, b] = await Promise.all([getJSON(base + 'eventlist=TC;FL;VO;DR;WF&alertlevel=orange;red'), getJSON(base + 'eventlist=TC;FL;VO;DR&alertlevel=green;orange;red' + range)]);
    const K = { TC: 'storm', FL: 'flood', VO: 'volcano', DR: 'drought', WF: 'fire' }, seen = new Map();
    for (const f of [...a.features, ...b.features]) {
      const p = f.properties, k = K[p.eventtype]; if (!k || !f.geometry) continue;
      const [x, y] = centre(f.geometry), t0 = utc(p.fromdate), t1 = utc(p.todate);
      if (t1 < Date.now() - 31 * DAY) continue;
      const sv = p.severitydata || {}, iso2 = [...new Set((p.affectedcountries || []).map(c => byI3[c.iso3] || c.iso2).filter(i => byId[i]))];
      seen.set(p.eventid, { id: 'g' + p.eventtype + p.eventid, gid: String(p.eventid), k, t: t0, end: t1, x: r2(x), y: r2(y), nm: title1((p.eventname || '').replace(/-\d+$/, '')), iso: iso2, src: 'GDACS', url: p.url?.report,
        sev: { Green: 0, Orange: 2, Red: 3 }[p.alertlevel] ?? 0, wind: k === 'storm' && sv.severity ? Math.round(sv.severity) : 0, ha: k === 'fire' ? Math.round(sv.severity || 0) : 0, km2: k === 'drought' ? Math.round(sv.severity || 0) : 0 });
    }
    return [...seen.values()];
  } },
  eonet: { name: 'NASA EONET', label: 'Natural events', every: 60 * MIN, home: 'https://eonet.gsfc.nasa.gov/', async load() {
    const d = await getJSON('https://eonet.gsfc.nasa.gov/api/v3/events?days=30&status=all&limit=700', 60000);
    const K = { wildfires: 'fire', floods: 'flood', severeStorms: 'storm', volcanoes: 'volcano', seaLakeIce: 'ice' }, out = [];
    for (const e of d.events) {
      const k = K[e.categories[0]?.id], g = e.geometry; if (!k || !g?.length) continue;
      const last = g[g.length - 1], [x, y] = centre(last), kts = Math.max(0, ...g.filter(q => q.magnitudeUnit === 'kts').map(q => q.magnitudeValue || 0));
      let nm = '';
      if (k === 'storm') nm = title1(e.title.replace(/^(tropical cyclone|tropical storm|tropical depression|super typhoon|typhoon|hurricane|cyclone)\s+/i, ''));
      if (k === 'volcano') nm = e.title.replace(/\s+Volcano.*$/i, '');
      if (k === 'ice') nm = e.title.replace(/^Iceberg\s+/i, '').toUpperCase();
      if (/^\d/.test(nm)) nm = nm.toUpperCase();
      const inC = k === 'volcano' && nameToId[fold(e.title.split(', ').pop())];
      const s = e.sources.find(q => /^https?:.*\.(html?|aspx|cfm)?/.test(q.url) && !/\.(csv|tcw)$/.test(q.url));
      out.push({ id: 'n' + e.id, gid: e.title.match(/\s(\d{6,})$/)?.[1] || '', k, t: utc(g[0].date), end: e.closed ? utc(e.closed) : k === 'volcano' ? Date.now() : utc(last.date), x: r2(x), y: r2(y), nm, on: k === 'volcano' && !e.closed, iso: inC ? [inC] : [], src: 'NASA EONET', url: s?.url || e.link,
        sev: kts >= 96 ? 3 : kts >= 64 ? 2 : k === 'volcano' || kts >= 34 ? 1 : 0, wind: Math.round(kts * 1.852), track: g.length > 1 ? g.filter(q => q.type === 'Point').slice(-60).map(q => q.coordinates.map(r2)) : undefined,
        nm2: k === 'ice' && last.magnitudeUnit === 'NM^2' ? Math.round(last.magnitudeValue * 3.43) : 0 });
    }
    return out;
  } },
  radar: { name: 'RainViewer', label: 'Rain radar', every: 10 * MIN, home: 'https://www.rainviewer.com/', on: () => shows('radar'), async load() {
    const d = await getJSON('https://api.rainviewer.com/public/weather-maps.json'), l = d.radar.past.at(-1);
    return { url: d.host + l.path, time: l.time * 1000 };
  } },
  wiki: { name: 'Wikipedia', label: 'World briefing, conflict events', every: 30 * MIN, home: 'https://en.wikipedia.org/wiki/Portal:Current_events', load: loadWiki },
  mani: { name: 'Manifold', label: 'Forecasts', every: 30 * MIN, home: 'https://manifold.markets/', on: () => S.dom === 'conflict', async load() {
    const r = await Promise.all(['war', 'ceasefire', 'invade', 'nuclear weapon'].map(q => getJSON(`https://api.manifold.markets/v0/search-markets?term=${encodeURIComponent(q)}&sort=24-hour-vol&filter=open&contractType=BINARY&limit=12`))), seen = new Set();
    return r.flat().filter(m => m.probability != null && m.volume > 3000 && DOMAINS.conflict.re.test(m.question) && !/avengers|star wars|movie|game|season/i.test(m.question) && !seen.has(m.id) && seen.add(m.id)).sort((a, b) => b.volume24Hours - a.volume24Hours).slice(0, 12).map(m => ({ q: m.question, p: m.probability, u: safeUrl(m.url) }));
  } },
  air: { name: 'Open-Meteo, CAMS', label: 'Air quality', every: 60 * MIN, home: 'https://open-meteo.com/en/docs/air-quality-api', on: () => shows('air') || S.dom === 'environment' || S.dom === 'health', async load() {
    const c = CITIES(), d = await getJSON(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${c.map(q => q[2])}&longitude=${c.map(q => q[1])}&current=us_aqi,pm2_5`);
    return d.map((r, i) => ({ id: 'air' + i, k: 'air', nm: c[i][0], x: c[i][1], y: c[i][2], iso: [c[i][3]], v: Math.round(r.current.us_aqi), pm: r.current.pm2_5, src: 'Open-Meteo, CAMS', url: 'https://open-meteo.com/en/docs/air-quality-api' })).filter(r => isFinite(r.v));
  } },
  fx: { name: 'ECB, Frankfurter', label: 'Exchange rates', every: 6 * HOUR, home: 'https://frankfurter.dev/', on: () => S.dom === 'finance', async load() {
    const from = new Date(Date.now() - 31 * DAY).toISOString().slice(0, 10), d = await getJSON(`https://api.frankfurter.dev/v1/${from}..?base=EUR&symbols=USD,GBP,CHF,JPY,CNY,CAD`);
    return Object.entries(d.rates).sort((a, b) => a[0] < b[0] ? -1 : 1);
  } },
  crypto: { name: 'CoinGecko', label: 'Cryptocurrencies', every: 10 * MIN, home: 'https://www.coingecko.com/', on: () => S.dom === 'finance', async load() {
    return (await getJSON('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,ripple,binancecoin&sparkline=true')).map(c => ({ n: c.name, p: c.current_price, d: c.price_change_percentage_24h, l: c.sparkline_in_7d.price.filter((_, i) => i % 4 === 0) }));
  } },
  metal: { name: 'Gold-API', label: 'Metals', every: 10 * MIN, home: 'https://gold-api.com/', on: () => S.dom === 'finance', async load() { // one request at a time: their terms ban bursts
    const out = []; for (const s of ['XAU', 'XAG', 'XPT', 'XPD', 'HG']) { if (out.length) await new Promise(r => setTimeout(r, 1100)); const d = await getJSON('https://api.gold-api.com/price/' + s); out.push([d.name, d.price]); } return out; } },
  fng: { name: 'Alternative.me', label: 'Fear and greed', every: 3 * HOUR, home: 'https://alternative.me/crypto/fear-and-greed-index/', on: () => S.dom === 'finance', async load() { return (await getJSON('https://api.alternative.me/fng/?limit=30')).data.map(d => [+d.value, d.value_classification]).reverse(); } },
  emsc: { name: 'EMSC', label: 'Earthquakes', every: 5 * MIN, home: 'https://www.seismicportal.eu/', async load() {
    const d = await getJSON(`https://www.seismicportal.eu/fdsnws/event/1/query?format=json&minmag=4.5&limit=500&start=${new Date(Date.now() - 7 * DAY).toISOString().slice(0, 10)}`);
    return d.features.map(f => { const p = f.properties; return { id: 'em' + p.unid, k: 'quake', t: utc(p.time), x: r2(p.lon), y: r2(p.lat), mag: p.mag, dep: Math.round(p.depth), pl: title1(p.flynn_region), src: 'EMSC', url: 'https://www.seismicportal.eu/eventdetails.html?unid=' + p.unid, sev: p.mag >= 7 ? 3 : p.mag >= 6 ? 2 : 1 }; });
  } },
  ifrc: { name: 'IFRC GO', label: 'Humanitarian emergencies', every: 3 * HOUR, home: 'https://go.ifrc.org/', async load() {
    const d = await getJSON('https://goadmin.ifrc.org/api/v2/event/?limit=60&ordering=-disaster_start_date', 60000), seen = new Set(), N = { 'Pluvial/Flash Flood': 'Flash flood', Other: 'Emergency' };
    return d.results.filter(e => e.countries.length).map(e => { const iso = e.countries.map(c => (c.iso || '').toUpperCase()).filter(c => byId[c]), t = Date.parse(e.disaster_start_date), n = e.dtype?.name || 'Other', c = byId[iso[0]]; return { id: 'r' + e.id, k: 'crisis', nm: N[n] || n[0] + n.slice(1).toLowerCase(), iso, x: c?.x ?? null, y: c?.y ?? null, t: Math.min(t, Date.now()), day: t, sev: { Orange: 2, Red: 3 }[e.ifrc_severity_level_display] || 1, hit: e.num_affected, src: 'IFRC GO', url: 'https://go.ifrc.org/emergencies/' + e.id }; })
      .filter(e => { const q = e.nm + e.iso[0] + e.day; return e.iso.length && !seen.has(q) && seen.add(q); });
  } },
  refu: { name: 'UNHCR', label: 'Refugees by country', every: 3 * DAY, calm: 1, home: 'https://www.unhcr.org/refugee-statistics/', async load() {
    const get = (y, w) => getJSON(`https://api.unhcr.org/population/v1/population/?limit=300&year=${y}&${w}_all=true`), n = r => (+r.refugees || 0) + (+r.oip || 0), out = {};
    let y = new Date().getUTCFullYear(), a = await get(y, 'coo'); if (a.items.length < 100) a = await get(--y, 'coo'); const b = await get(y, 'coa');
    for (const [l, w, k] of [[a.items, 'coo', 'from'], [b.items, 'coa', 'to']]) for (const r of l) { const c = byI3[r[w + '_iso']]; if (c && n(r)) (out[c] ||= {})[k] = n(r); }
    if (Object.keys(out).length < 100) throw new Error('empty'); return { y, c: out };
  } },
  wave: { name: 'Open-Meteo Marine', label: 'Wave height', every: 3 * HOUR, calm: 1, home: 'https://open-meteo.com/en/docs/marine-weather-api', on: () => shows('wave') || S.dom === 'transport', async load() {
    const p = SEA(), d = await getJSON(`https://marine-api.open-meteo.com/v1/marine?latitude=${p.map(q => q[1])}&longitude=${p.map(q => q[0])}&current=wave_height,wave_period`);
    return d.map((r, i) => ({ id: 'wv' + i, k: 'wave', x: p[i][0], y: p[i][1], where: basin(...p[i]), iso: [], v: r.current?.wave_height, per: r.current?.wave_period, src: 'Open-Meteo', url: 'https://open-meteo.com/en/docs/marine-weather-api' })).filter(r => r.v != null).map(r => ({ ...r, nm: `Waves of ${r.v.toFixed(1)} m` }));
  } },
  river: { name: 'Open-Meteo, GloFAS', label: 'River flow', every: 12 * HOUR, calm: 1, home: 'https://open-meteo.com/en/docs/flood-api', on: () => shows('river') || S.dom === 'environment', async load() {
    const d = await getJSON(`https://flood-api.open-meteo.com/v1/flood?latitude=${RIVERS.map(r => r[1])}&longitude=${RIVERS.map(r => r[2])}&daily=river_discharge&past_days=7&forecast_days=8`);
    return d.map((r, i) => { const q = r.daily.river_discharge; return { id: 'rv' + i, k: 'river', nm: RIVERS[i][0], x: RIVERS[i][2], y: RIVERS[i][1], q: q[7], was: q[0], next: q[14], src: 'Open-Meteo, GloFAS', url: 'https://open-meteo.com/en/docs/flood-api' }; }).filter(r => r.q);
  } },
  lowc: { name: 'Our World in Data', label: 'Low-carbon electricity', every: 3 * DAY, calm: 1, home: 'https://ourworldindata.org/grapher/share-electricity-low-carbon', async load() {
    const r = await fetch('https://ourworldindata.org/grapher/electricity-mix.csv?frequency=annual&metric=share_of_generation&source=low_carbon&csvType=filtered&time=latest', { signal: AbortSignal.timeout(30000), credentials: 'omit' }); if (!r.ok) throw new Error('HTTP ' + r.status);
    const out = {}; for (const l of (await r.text()).trim().split(/\r?\n/).slice(1)) { const c = l.replace(/^"[^"]*"/, 'x').split(','), id = byI3[c[1]]; if (id && c[3] !== '') out[id] = [+c[3], +(c[4] || c[2])]; }
    if (Object.keys(out).length < 100) throw new Error('empty'); return out;
  } },
  orb: { name: 'CelesTrak', label: 'Satellite orbits', every: 12 * HOUR, wait: 30 * MIN, calm: 1, home: 'https://celestrak.org/', on: () => shows('orb'), async load() {
    const g = async n => (await getJSON(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${n}&FORMAT=json`)).filter(o => o.NORAD_CAT_ID !== 25544).map(o => [o.OBJECT_NAME, utc(o.EPOCH), o.INCLINATION, o.RA_OF_ASC_NODE, o.ECCENTRICITY, o.ARG_OF_PERICENTER, o.MEAN_ANOMALY, o.MEAN_MOTION, o.MEAN_MOTION_DOT, o.NORAD_CAT_ID, n]);
    return [...await g('visual'), ...await g('gnss')];
  } },
  aurora: { name: 'NOAA SWPC, OVATION', label: 'Aurora forecast', every: 10 * MIN, nocache: true, home: 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast', on: () => shows('aurora'), async load() {
    const d = await getJSON('https://services.swpc.noaa.gov/json/ovation_aurora_latest.json'), g = new Uint8Array(360 * 181); for (const [x, y, v] of d.coordinates) g[(y + 90) * 360 + x % 360] = v; return { t: Date.parse(d['Forecast Time']), g };
  } },
  kev: { name: 'CISA', label: 'Exploited vulnerabilities', every: 6 * HOUR, home: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', on: () => S.dom === 'cyber', async load() {
    const d = await getJSON('https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json');
    return d.vulnerabilities.sort((a, b) => a.dateAdded < b.dateAdded ? 1 : -1).slice(0, 25).map(v => ({ id: v.cveID, n: v.vulnerabilityName, d: v.dateAdded, r: v.knownRansomwareCampaignUse === 'Known' }));
  } },
  ioda: { name: 'IODA, Georgia Tech', label: 'Internet outages', every: 20 * MIN, home: 'https://ioda.inetintel.cc.gatech.edu/', on: () => shows('outage') || S.dom === 'cyber', async load() {
    const n = Math.floor(Date.now() / 1000), d = await getJSON(`https://api.ioda.inetintel.cc.gatech.edu/v2/outages/summary?entityType=country&from=${n - 86400}&until=${n}&limit=15`);
    return d.data.filter(o => o.scores.overall >= 1e5 && byId[o.entity.code]).map(o => ({ id: 'o' + o.entity.code, k: 'outage', nm: 'Internet outage signal', x: byId[o.entity.code].x, y: byId[o.entity.code].y, iso: [o.entity.code], t: Date.now() - DAY, end: Date.now(), on: true, sev: o.scores.overall > 1e7 ? 2 : 1, src: 'IODA', url: 'https://ioda.inetintel.cc.gatech.edu/country/' + o.entity.code }));
  } },
  who: { name: 'WHO', label: 'Disease outbreaks', every: 3 * HOUR, home: 'https://www.who.int/emergencies/disease-outbreak-news', async load() {
    const d = await getJSON('https://www.who.int/api/news/diseaseoutbreaknews?$orderby=PublicationDate%20desc&$top=25&$select=Title,PublicationDate,ItemDefaultUrl,Summary');
    return d.value.map(v => { const title = plain(v.Title), iso = countriesIn(title), c = byId[iso[0]]; return { id: 'w' + v.ItemDefaultUrl, k: 'health', nm: title, iso, x: c?.x ?? null, y: c?.y ?? null, t: Date.parse(v.PublicationDate), end: Date.parse(v.PublicationDate) + 30 * DAY, day: Date.parse(v.PublicationDate), sev: 1, txt: plain(v.Summary).slice(0, 600), src: 'WHO', url: 'https://www.who.int/emergencies/disease-outbreak-news/item' + v.ItemDefaultUrl }; });
  } },
  launch: { name: 'The Space Devs', label: 'Rocket launches', every: 60 * MIN, calm: 1, wait: 20 * MIN, home: 'https://thespacedevs.com/', on: () => shows('launch') || S.dom === 'space', async load() {
    const d = await getJSON('https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=20&mode=normal');
    return d.results.filter(l => Date.parse(l.net) > Date.now() - 6 * HOUR).map(l => ({ id: 'l' + l.id, k: 'launch', nm: l.name.replace(' | ', ', '), x: +l.pad.longitude, y: +l.pad.latitude, iso: [], where: l.pad.location.name, at: Date.parse(l.net), st: l.status.name, by: l.launch_service_provider?.name, txt: l.mission?.description || '', src: 'The Space Devs', url: 'https://spacelaunchnow.me/launch/' + l.slug }));
  } },
  iss: { name: 'Where the ISS at', label: 'Space station position', every: 15e3, nocache: true, home: 'https://wheretheiss.at/', on: () => shows('iss'), async load() { const d = await getJSON('https://api.wheretheiss.at/v1/satellites/25544'); return [{ id: 'iss', k: 'iss', nm: 'International Space Station', x: d.longitude, y: d.latitude, alt: d.altitude, v: d.velocity, iso: [], src: 'wheretheiss.at', url: 'https://wheretheiss.at/' }]; } },
  kp: { name: 'NOAA SWPC', label: 'Space weather', every: 60 * MIN, home: 'https://www.swpc.noaa.gov/', on: () => S.dom === 'space', async load() {
    const [a, b] = await Promise.all([getJSON('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json'), getJSON('https://services.swpc.noaa.gov/products/alerts.json')]);
    return { kp: a.map(r => [utc(r.time_tag), +r.Kp]).filter(r => isFinite(r[1])), al: b.slice(0, 40).map(x => ({ t: utc(x.issue_datetime), m: (x.message.match(/(?:ALERT|WARNING|WATCH|SUMMARY): *([^\r\n]+)/) || [])[1] })).filter(x => x.m).slice(0, 6) };
  } },
};
const EXTRA = [['Shanghai', 121.47, 31.23, 'CN'], ['Mumbai', 72.88, 19.08, 'IN'], ['Kolkata', 88.36, 22.57, 'IN'], ['Karachi', 67.01, 24.86, 'PK'], ['Lahore', 74.34, 31.55, 'PK'], ['Istanbul', 28.98, 41.01, 'TR'], ['São Paulo', -46.63, -23.55, 'BR'], ['Lagos', 3.38, 6.52, 'NG'], ['New York', -74.01, 40.71, 'US'], ['Los Angeles', -118.24, 34.05, 'US'], ['Chicago', -87.63, 41.88, 'US'], ['Toronto', -79.38, 43.65, 'CA'], ['Sydney', 151.21, -33.87, 'AU'], ['Johannesburg', 28.05, -26.2, 'ZA'], ['Milan', 9.19, 45.46, 'IT'], ['Hong Kong', 114.17, 22.32, 'HK'], ['Chengdu', 104.07, 30.57, 'CN'], ['Ho Chi Minh City', 106.63, 10.82, 'VN'], ['Almaty', 76.95, 43.25, 'KZ'], ['Dubai', 55.27, 25.2, 'AE']];
// Open sea points, one every 24° by 10°, and the name of their ocean.
let seaList; const SEA = () => seaList ||= [...Array(14)].flatMap((_, j) => [...Array(15)].map((_, i) => [-180 + i * 24 + (j % 2) * 12, j * 10 - 60])).filter(p => !countryAt(...p));
const basin = (x, y) => y < -45 ? 'Southern Ocean' : y > 66 ? 'Arctic Ocean' : x > -6 && x < 36 && y > 30 && y < 46 ? 'Mediterranean Sea' : (x > 20 && x < 100 || x >= 100 && x < 145 && y < -8) && y < 30 ? 'Indian Ocean' : (y >= 0 ? 'North ' : 'South ') + (x > (y > 9 ? -100 : -70) && x < 25 ? 'Atlantic' : 'Pacific');
// Gauges chosen on the main channel of the GloFAS model.
const RIVERS = [['Amazon, Óbidos', -1.87, -55.62], ['Congo, Kinshasa', -4.3, 15.25], ['Yangtze, Wuhan', 30.65, 114.4], ['Ganges, Farakka', 24.7, 87.88], ['Brahmaputra, Guwahati', 26.18, 91.7], ['Mekong, Phnom Penh', 11.85, 105.0], ['Mississippi, Vicksburg', 32.2, -91.0], ['Paraná, Rosario', -33.0, -60.6], ['Orinoco, Ciudad Bolívar', 8.19, -63.5], ['Lena, Yakutsk', 62.1, 129.8], ['Ob, Salekhard', 66.6, 66.5], ['Yenisei, Krasnoyarsk', 56.0, 92.8], ['Amur, Khabarovsk', 48.4, 134.95], ['Nile, northern Sudan', 16.65, 33.3], ['Niger, Lokoja', 7.7, 6.7], ['Zambezi, Tete', -16.15, 33.55], ['Danube, Budapest', 47.6, 19.05], ['Rhine, Cologne', 51.05, 6.87], ['Volga, Volgograd', 48.8, 44.55], ['Indus, Sukkur', 27.8, 68.87], ['Yellow River, Jinan', 36.83, 117.05], ['Irrawaddy, Mandalay', 21.95, 96.0], ['Yukon, Pilot Station', 61.98, -162.88], ['Mackenzie, Norman Wells', 65.28, -126.8], ['St. Lawrence, Montreal', 45.45, -73.55], ['Murray, Renmark', -34.22, 140.65], ['Loire, Orléans', 47.85, 1.8], ['Po, Ferrara', 44.9, 11.7], ['Columbia, Portland', 45.72, -122.8]];
// Position of a satellite from its published orbit: Kepler motion plus the drift due to the Earth's flattening. Good to a few tens of km, enough for a world map.
function orbit([nm, ep, inc, ra, ec, ar, ma, mm, md, id, g], now = Date.now()) {
  const R = Math.PI / 180, d = (now - ep) / DAY, n = mm * 2 * Math.PI / 86400, a = Math.cbrt(398600.4418 / n ** 2), c = Math.cos(inc * R), k = 1.5 * 1.08263e-3 * (6378.137 / (a * (1 - ec * ec))) ** 2 * mm * 360;
  const M = ((ma + 360 * (mm * d + md * d * d)) % 360) * R; let E = M; for (let i = 0; i < 12; i++) E -= (E - ec * Math.sin(E) - M) / (1 - ec * Math.cos(E));
  const u = 2 * Math.atan2(Math.sqrt(1 + ec) * Math.sin(E / 2), Math.sqrt(1 - ec) * Math.cos(E / 2)) + (ar + k * (2 - 2.5 * (1 - c * c)) * d) * R, gm = 280.46061837 + 360.98564736629 * (now / DAY - 10957.5);
  const x = Math.atan2(c * Math.sin(u), Math.cos(u)) / R + ra - k * c * d - gm;
  return { id: 'ob' + id, k: 'orb', nm, x: ((x % 360) + 540) % 360 - 180, y: Math.asin(Math.sin(inc * R) * Math.sin(u)) / R, alt: a * (1 - ec * Math.cos(E)) - 6371, per: 1440 / mm, g, iso: [], src: 'CelesTrak', url: 'https://celestrak.org/satcat/records.php?CATNR=' + id };
}
let cityList; const CITIES = () => cityList ||= [...Object.values(byId).filter(p => p.cap && p.pop > 9e6).map(p => [p.cap[1], p.cap[2], p.cap[3], p.id]), ...EXTRA];

// Wikipedia “Current events”: one page a day, bullets grouped by theme. Place = first linked town with coordinates, else the country.
const wikiDay = d => { const q = new Date(d); return [q.getUTCFullYear(), q.toLocaleString('en', { month: 'long', timeZone: 'UTC' }), q.getUTCDate()].join('_'); };
async function loadWiki() {
  const out = [], W = 'https://en.wikipedia.org', days = [...Array(8)].map((_, i) => Date.now() - i * DAY);
  const pages = await Promise.all(days.map(d => getJSON(`${W}/w/api.php?action=parse&page=Portal:Current_events/${wikiDay(d)}&prop=text&format=json&formatversion=2&origin=*`).then(r => r.parse?.text || '', e => { if (d === days[1]) throw e; return ''; })));
  pages.forEach((html, i) => {
    const doc = new DOMParser().parseFromString(html, 'text/html'), root = doc.querySelector('.current-events-content'); if (!root) return;
    const day = Math.floor(days[i] / DAY) * DAY; let cat = '', n = 0;
    for (const el of root.children) {
      if (el.tagName !== 'UL') { const b = el.textContent.trim(); if (b) cat = b; continue; }
      for (const li of el.querySelectorAll('li')) {
        if (li.querySelector('ul')) continue;
        const c = li.cloneNode(true), refs = [...c.querySelectorAll('a.external')].map(a => [a.textContent.replace(/[()]/g, '').trim(), safeUrl(a.getAttribute('href'))]).filter(a => a[1]); c.querySelectorAll('a.external,style').forEach(a => a.remove());
        const txt = c.textContent.replace(/\s+/g, ' ').replace(/\(\s*\)/g, '').trim(); if (txt.length < 15) continue;
        const path = []; for (let p = li.parentElement?.closest('li'); p; p = p.parentElement?.closest('li')) path.unshift([...p.childNodes].filter(q => q.nodeName !== 'UL').map(q => q.textContent).join('').trim());
        const links = [...li.querySelectorAll('a[href^="/wiki/"]')].map(a => decodeURIComponent(a.getAttribute('href').slice(6)).split('#')[0].replace(/_/g, ' ')).filter(l => !l.includes(':'));
        out.push({ id: `k${day}-${n++}`, day, cat, topic: path.at(-1) || '', txt, refs, links, iso: countriesIn(txt).length ? countriesIn(txt) : countriesIn(path.join(' ')) });
      }
    }
  });
  if (!out.length) throw new Error('empty');
  const geo = store.get('geo') || {}, need = [...new Set(out.filter(e => /conflict|disaster/i.test(e.cat)).flatMap(e => e.links))].filter(l => !(l in geo) && !nameToId[fold(l)]);
  for (let i = 0; i < need.length; i += 50) try {
    const part = need.slice(i, i + 50), r = (await getJSON(`${W}/w/api.php?action=query&prop=coordinates&titles=${encodeURIComponent(part.join('|'))}&coprop=type|dim&colimit=max&redirects=1&format=json&formatversion=2&origin=*`)).query;
    const to = Object.fromEntries([...(r.normalized || []), ...(r.redirects || [])].map(q => [q.from, q.to])), at = Object.fromEntries((r.pages || []).map(p => [p.title, p.coordinates?.[0]]));
    for (const l of part) { let k = l; for (let j = 0; j < 3 && to[k]; j++) k = to[k]; const c = at[k]; geo[l] = c && c.type !== 'country' && !nameToId[fold(k)] ? [r2(c.lon), r2(c.lat), c.type === 'adm1st' ? 1 : 0] : 0; }
  } catch { break; }
  store.set('geo', geo);
  for (const e of out) { const g = e.links.map(l => geo[l]).filter(Boolean).sort((a, b) => a[2] - b[2])[0]; delete e.links; if (g) { e.x = g[0]; e.y = g[1]; const c = countryAt(g[0], g[1]); if (c) e.iso = [c, ...e.iso.filter(q => q !== c)]; e.pin = true; } }
  return out;
}

// ---------- News ----------
// Two ways in: a feed the browser may read directly, or the outlet's official Bluesky account.
const FEEDS = [
  ['Reuters', 'bsky', 'reuters.com'], ['Associated Press', 'bsky', 'apnews.com'], ['Al Jazeera', 'bsky', 'aljazeera.com'], ['The Guardian', 'bsky', 'theguardian.com'], ['France 24', 'bsky', 'en.france24.com'], ['Deutsche Welle', 'rss', 'https://rss.dw.com/rdf/rss-en-world'],
  ['NPR', 'bsky', 'npr.org'], ['Euronews', 'bsky', 'euronews.com'], ['The New York Times', 'bsky', 'nytimes.com'], ['The Washington Post', 'bsky', 'washingtonpost.com'], ['Politico Europe', 'bsky', 'politico.eu'], ['The Economist', 'bsky', 'economist.com'], ['Foreign Policy', 'bsky', 'foreignpolicy.com'],
  ['The Kyiv Independent', 'bsky', 'kyivindependent.com', 'conflict'], ['Crisis Group', 'bsky', 'crisisgroup.org', 'conflict'], ['Bellingcat', 'bsky', 'bellingcat.com', 'conflict'], ['USNI News', 'bsky', 'usni.org', 'conflict'],
  ['Bloomberg', 'bsky', 'bloomberg.com', 'finance'], ['CNBC', 'bsky', 'cnbc.com', 'finance'], ['Carbon Brief', 'bsky', 'carbonbrief.org', 'environment'], ['Inside Climate News', 'bsky', 'insideclimatenews.org', 'environment'],
  ['TechCrunch', 'bsky', 'techcrunch.com', 'cyber'], ['Ars Technica', 'bsky', 'arstechnica.com', 'cyber'], ['The Verge', 'bsky', 'theverge.com', 'cyber'], ['BleepingComputer', 'bsky', 'bleepingcomputer.com', 'cyber'],
  ['The Japan Times', 'bsky', 'japantimes.co.jp'], ['The Irish Times', 'bsky', 'irishtimes.com'], ['RTÉ', 'bsky', 'rte.ie'], ['The Moscow Times', 'bsky', 'themoscowtimes.com'], ['Mongabay', 'bsky', 'mongabay.com', 'environment'], ['Rest of World', 'bsky', 'restofworld.org', 'cyber'],
  ['STAT', 'bsky', 'statnews.com', 'health'], ['Nature', 'bsky', 'nature.com', 'science'], ['Spaceflight News', 'sfn', 'https://api.spaceflightnewsapi.net/v4/articles/?limit=40', 'space'],
];
const plain = s => new DOMParser().parseFromString(s || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
const READ = {
  async bsky(actor) {
    const d = await getJSON(`https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${actor}&filter=posts_no_replies&limit=60`);
    return d.feed.filter(i => !i.reason && i.post.embed?.external?.title).map(i => [i.post.embed.external.title, i.post.embed.external.uri, Date.parse(i.post.indexedAt)]);
  },
  async sfn(url) { return (await getJSON(url)).results.map(a => [a.title, a.url, Date.parse(a.published_at)]); },
  async rss(url) {
    const r = await fetch(url, { signal: AbortSignal.timeout(30000), referrerPolicy: 'no-referrer', credentials: 'omit' }); if (!r.ok) throw new Error('HTTP ' + r.status);
    const x = new DOMParser().parseFromString(await r.text(), 'text/xml'); if (x.querySelector('parsererror')) throw new Error('unreadable feed');
    const g = (n, tag) => n.getElementsByTagName(tag)[0]?.textContent.trim();
    return [...x.getElementsByTagName('item')].map(n => [g(n, 'title'), g(n, 'link'), Date.parse(g(n, 'pubDate') || g(n, 'dc:date'))]);
  },
};
FEEDS.forEach(([name, how, addr, topic]) => {
  SOURCES['f_' + name] = { name, feed: true, how, every: 15 * MIN, home: how === 'bsky' ? 'https://bsky.app/profile/' + addr : new URL(addr).origin, async load() {
    const seen = new Set();
    return (await READ[how](addr)).map(([ti, u, tm]) => { const title = plain(ti), dom = Object.keys(DOMAINS).filter(d => d === topic || DOMAINS[d].re?.test(title) && !(topic === 'cyber' && d === 'finance') && !(topic === 'space' && d !== 'space')); return { id: 'a' + u, title, url: safeUrl(u), t: Math.min(tm, Date.now()), o: name, dom, soft: topic && topic !== 'conflict', iso: countriesIn(title) }; })
      .filter(a => a.title && a.url && isFinite(a.t) && a.t > Date.now() - 31 * DAY && !seen.has(a.url) && seen.add(a.url));
  } };
});
