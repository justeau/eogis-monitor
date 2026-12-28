// ---------- Large sets of places, embedded in the file ----------
const FUELS = [['Coal', '#6b7280'], ['Gas', '#9a5fd0'], ['Oil', '#d0483e'], ['Hydro', '#1f7fd1'], ['Wind', '#18a999'], ['Solar', '#f0b400'], ['Biomass', '#6f9e3a'], ['Geothermal', '#c2571a'], ['Other', '#a3a3a3']];
const MASS = {};
for (const [k, m] of Object.entries(INFRA.mass)) {
  const n = m.n.split('|').map(s => s.replace(/~$/, ' Airport').replace(/\^$/, ' Airfield')), X = [], Y = []; let x = 0, y = 0;
  for (let i = 0; i < m.p.length; i += 2) { X.push((x += m.p[i]) / m.s); Y.push((y += m.p[i + 1]) / m.s); }
  MASS[k] = { n, X, Y, o: m.o?.split('|'), c: m.c, l: m.l, w: m.w, f: m.f, N: n.length };
}
const MSRC = { airport: ['OurAirports', 'https://ourairports.com/'], aero: ['OurAirports', 'https://ourairports.com/'], plant: ['WRI, Global Power Plant Database', 'https://datasets.wri.org/datasets/global-power-plant-database'], dc: ['OpenStreetMap', 'https://www.openstreetmap.org/'], refinery: ['OpenStreetMap', 'https://www.openstreetmap.org/'] };
function massPoint(id) {
  const [, k, i] = String(id).match(/^m:(\w+):(\d+)$/) || [], m = MASS[k]; if (!m || !(i < m.N)) return null;
  const info = k === 'airport' ? [['IATA code', m.c[i]], ['Size', m.l[i] ? 'Large' : 'Medium']] : k === 'plant' ? [['Capacity', num(m.w[i]) + ' MW'], ['Energy source', FUELS[m.f[i]][0]]] : m.o?.[i] ? [['Operator', m.o[i]]] : [];
  return { id, k, nm: m.n[i], x: m.X[i], y: m.Y[i], iso: [], info, src: MSRC[k][0], url: m.o ? `https://www.openstreetmap.org/#map=16/${m.Y[i]}/${m.X[i]}` : MSRC[k][1] };
}
let massFold; const massFind = (q, max) => { massFold ||= ['airport', 'refinery', 'dc', 'plant', 'aero'].map(k => [k, MASS[k].n.map((n, i) => fold(k === 'airport' ? n + ' ' + MASS[k].c[i] : n))]); const out = []; for (const [k, l] of massFold) { let c = 0; for (let i = 0; i < l.length && c < 3 && out.length < max; i++) if (l[i].includes(q)) { out.push(massPoint(`m:${k}:${i}`)); c++; } } return out; };
const massFC = k => { const m = MASS[k]; return fc(m.n.map((n, i) => ({ type: 'Feature', properties: { id: `m:${k}:${i}`, k, n, ...(m.l && { l: m.l[i] }), ...(m.w && { w: m.w[i], f: m.f[i] }) }, geometry: { type: 'Point', coordinates: [m.X[i], m.Y[i]] } }))); };
const massSources = () => Object.fromEntries(Object.keys(MASS).map(k => ['m_' + k, { type: 'geojson', data: fc([]), tolerance: 0 }]));
const zoomed = (...s) => ['interpolate', ['linear'], ['zoom'], ...s];
function massLayers(F) {
  const edge = S.theme === 'dark' ? '#0b141c' : '#ffffff', none = { visibility: 'none' }, w = ['sqrt', ['get', 'w']], L = (a, b) => ['match', ['get', 'l'], 1, a, b];
  const R = { aero: zoomed(1, .8, 4, 1.700, 8, 4, 12, 6), airport: zoomed(1, L(2.300, 1.200), 4, L(5, 2.600), 6, L(10, 7)), plant: zoomed(1, ['*', .065, w], 4, ['*', .14, w], 8, ['*', .26, w]), dc: zoomed(1, 1.800, 4, 3.500, 7, 9), refinery: zoomed(1, 2.800, 4, 6, 6, 9) };
  return ['aero', 'plant', 'dc', 'refinery', 'airport'].flatMap(k => {
    const col = k === 'plant' ? ['match', ['get', 'f'], ...FUELS.slice(0, -1).flatMap((f, i) => [i, f[1]]), FUELS.at(-1)[1]] : css(k), src = 'm_' + k;
    return [{ id: 'mc_' + k, type: 'circle', source: src, layout: none, paint: { 'circle-radius': R[k], 'circle-color': col, 'circle-opacity': k === 'plant' ? .72 : .9, 'circle-stroke-color': edge, 'circle-stroke-width': k === 'aero' ? zoomed(5, 0, 8, 1) : zoomed(1, k === 'plant' ? .2 : .4, 5, 1) } },
      KIND[k].i && k !== 'plant' && k !== 'aero' && { id: 'mi_' + k, type: 'symbol', source: src, minzoom: k === 'airport' ? 5 : 4.500, layout: { ...none, 'icon-image': 'w_' + k, 'icon-size': zoomed(4, .15, 7, k === 'airport' ? .32 : .23), 'icon-allow-overlap': true, 'icon-ignore-placement': true } },
      { id: 'mn_' + k, type: 'symbol', source: src, minzoom: { airport: 6.500, refinery: 7, plant: 8, dc: 10, aero: 8.500 }[k], layout: { ...none, 'text-field': ['get', 'n'], 'text-font': F, 'text-size': 11.500, 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 1, 'text-max-width': 9 }, paint: { 'text-color': css('text'), 'text-halo-color': edge, 'text-halo-width': 1.400 } }];
  }).filter(Boolean);
}
const massTop = Object.keys(MASS).map(k => 'mc_' + k);
let massIn = new Set(); // sets already sent to the map since the last style change
function drawMass() {
  for (const k in MASS) { const on = shows(k); if (on && !massIn.has(k)) { map.getSource('m_' + k).setData(massFC(k)); massIn.add(k); } for (const p of ['mc_', 'mi_', 'mn_']) if (map.getLayer(p + k)) map.setLayoutProperty(p + k, 'visibility', on ? 'visible' : 'none'); }
}

// ---------- Countries compared: one figure per country ----------
// n name, u unit, d decimals, r range of the colours, log for figures that span several orders of magnitude, w World Bank code, q what it means
const IND = {
  growth: { n: 'Economic growth', u: '% a year', d: 1, r: [-2, 8], tk: ['−2', '3', '8+'], w: 'NY.GDP.MKTP.KD.ZG', q: 'Change in gross domestic product over one year, after inflation' },
  infl: { n: 'Inflation', u: '% a year', d: 1, r: [0, 20], tk: ['0', '10', '20+'], w: 'FP.CPI.TOTL.ZG', q: 'Rise in consumer prices over one year' },
  gdppc: { n: 'Wealth per person', u: 'dollars', d: 0, r: [1e3, 1e5], log: 1, tk: ['1k', '10k', '100k+'], w: 'NY.GDP.PCAP.PP.CD', q: 'Gross domestic product per person, adjusted for local prices' },
  jobless: { n: 'Unemployment', u: '%', d: 1, r: [0, 20], tk: ['0', '10', '20+'], w: 'SL.UEM.TOTL.ZS', q: 'Share of the labour force without a job, ILO estimate' },
  power: { n: 'Access to electricity', u: '%', d: 0, r: [0, 100], tk: ['0', '50', '100'], w: 'EG.ELC.ACCS.ZS', q: 'Share of people with electricity' },
  net: { n: 'Internet users', u: '%', d: 0, r: [0, 100], tk: ['0', '50', '100'], w: 'IT.NET.USER.ZS', q: 'Share of people who used the internet in the last three months' },
  secure: { n: 'Secure servers', u: 'per million people', d: 0, r: [10, 1e5], log: 1, tk: ['10', '1k', '100k+'], w: 'IT.NET.SECR.P6', q: 'Servers with a trusted encryption certificate' },
  rnd: { n: 'Research spending', u: '% of GDP', d: 1, r: [0, 4], tk: ['0', '2', '4+'], w: 'GB.XPD.RSDV.GD.ZS', q: 'Research and development, public and private' },
  life: { n: 'Life expectancy', u: 'years', d: 1, r: [55, 85], tk: ['55', '70', '85'], w: 'SP.DYN.LE00.IN', q: 'Average length of life expected at birth' },
  doctors: { n: 'Doctors', u: 'per 1,000 people', d: 1, r: [0, 5], tk: ['0', '2.5', '5+'], w: 'SH.MED.PHYS.ZS', q: 'Physicians per 1,000 people' },
  vacc: { n: 'Measles vaccination', u: '% of children', d: 0, r: [40, 100], tk: ['40', '70', '100'], w: 'SH.IMM.MEAS', q: 'Children aged 12 to 23 months who are vaccinated. 95% stops the spread' },
  measles: { n: 'Measles cases', u: 'in a year', d: 0, r: [10, 1e5], log: 1, tk: ['10', '1k', '100k+'], q: 'Cases reported to the World Health Organization' },
  flu: { n: 'Flu activity', u: '% of tests', d: 0, r: [0, 40], tk: ['0', '20', '40+'], q: 'Share of samples positive for influenza over the last weeks reported, for countries with at least 30 samples' },
};
const HI = { gdppc: 1, secure: 1, measles: 1 };
for (const [k, v] of Object.entries(IND)) {
  KIND[k] = { n: v.n, choro: 1, i: KIND.lowc.i };
  SHADE_IND(k, v);
  // Some cached copies at the World Bank lack the header that lets a page read them: a second address gets a fresh one.
  if (v.w) SOURCES[k] = { name: 'World Bank', label: v.n, every: 7 * DAY, calm: 1, home: 'https://data.worldbank.org/indicator/' + v.w, on: () => shows(k) || S.cmp[S.dom] === k, async load() {
    const u = `https://api.worldbank.org/v2/country/all/indicator/${v.w}?format=json&mrnev=1&per_page=`, d = await getJSON(u + 400).catch(() => getJSON(u + 500)), out = {}, min = new Date().getUTCFullYear() - 10;
    for (const r of d[1] || []) { const c = byI3[r.countryiso3code]; if (c && r.value != null && +r.date >= min) out[c] = [r.value, r.date]; }
    if (Object.keys(out).length < 60) throw new Error('empty'); return out;
  } };
}
function SHADE_IND(k, v) { v.at = x => { const [a, b] = v.r, f = v.log ? Math.log10(Math.max(x, a) / a) / Math.log10(b / a) : (x - a) / (b - a); return .06 + .94 * Math.max(0, Math.min(1, f)); }; }
SOURCES.measles = { name: 'WHO, Our World in Data', label: 'Measles cases', every: 7 * DAY, calm: 1, home: 'https://ourworldindata.org/grapher/reported-cases-of-measles', on: () => shows('measles') || S.cmp[S.dom] === 'measles', async load() {
  const r = await fetch('https://ourworldindata.org/grapher/reported-cases-of-measles.csv?csvType=filtered&tab=map&useColumnShortNames=true', { signal: AbortSignal.timeout(30000), credentials: 'omit' }); if (!r.ok) throw new Error('HTTP ' + r.status);
  const out = {}; for (const l of (await r.text()).trim().split(/\r?\n/).slice(1)) { const c = l.replace(/^"[^"]*"/, 'x').split(','), id = byI3[c[1]]; if (id && c[3] !== '') out[id] = [+c[3], c[4] || c[2]]; }
  if (Object.keys(out).length < 60) throw new Error('empty'); return out;
} };
SOURCES.flu = { name: 'WHO FluNet', label: 'Flu activity', every: 12 * HOUR, calm: 1, home: 'https://www.who.int/tools/flunet', on: () => shows('flu') || S.cmp[S.dom] === 'flu', async load() {
  const from = new Date(Date.now() - 42 * DAY).toISOString().slice(0, 10), d = await getJSON(`https://xmart-api-public.who.int/FLUMART/VIW_FNT?$filter=ISO_WEEKSTARTDATE%20ge%20${from}T00:00:00Z&$select=ISO2,ISO_YEAR,ISO_WEEK,INF_ALL,SPEC_PROCESSED_NB&$format=json`, 45000), n = {}, out = {};
  for (const r of d.value) if (byId[r.ISO2] && r.SPEC_PROCESSED_NB > 0) { const q = n[r.ISO2] ||= [0, 0, 0]; q[0] += r.INF_ALL || 0; q[1] += r.SPEC_PROCESSED_NB; q[2] = Math.max(q[2], r.ISO_YEAR * 100 + r.ISO_WEEK); }
  for (const [c, q] of Object.entries(n)) if (q[1] >= 30 && q[0] <= q[1]) out[c] = [q[0] / q[1] * 100, 'to week ' + q[2] % 100];
  if (Object.keys(out).length < 15) throw new Error('empty'); return out;
} };
const indVal = (k, v) => num(v[0], IND[k].d) + (/^%/.test(IND[k].u) ? '%' : '');
// Highest and lowest among countries of more than two million people
function indLists(k) {
  const v = IND[k], d = S.data[k], l = Object.keys(d).filter(c => byId[c]?.pop > 2e6).sort((a, b) => d[b][0] - d[a][0]), row = c => h('div', null, h('span', { title: cName(c) }, cName(c)), h('i', null, h('b', { style: `width:${Math.max(2, (v.at(d[c][0]) - .06) / .94 * 100)}%;background:var(--${k})` })), h('em', { title: String(d[c][1]) }, indVal(k, d[c])));
  const zeros = l.filter(c => !d[c][0]).length, top = l.length < 7 || d[l[0]][0] !== d[l[6]][0],
    low = zeros > 5 ? [] : l.slice(top ? -6 : -10).reverse(), yrs = l.map(c => d[c][1]).filter(y => /^\d{4}$/.test(y)).sort();
  return [h('p', { class: 'note' }, `${v.q}. ${yrs.length ? (yrs[0] === yrs.at(-1) ? yrs[0] : `Latest year of each country, mostly ${yrs[yrs.length >> 1]}`) + '. ' : ''}${SOURCES[k].name}.`), top && [h('h3', { class: 'sub' }, t('highest')), h('div', { class: 'bars' }, l.slice(0, 6).map(row))], low.length > 0 && [h('h3', { class: 'sub' }, t('lowest')), h('div', { class: 'bars' }, low.map(row))]];
}
// One section per topic: the chosen figure is also the one coloured on the map.
function compare(keys) {
  const k = keys.find(shows) || (keys.includes(S.cmp[S.dom]) ? S.cmp[S.dom] : keys[0]); if (S.cmp[S.dom] !== k) { S.cmp[S.dom] = k; setTimeout(() => load(k)); }
  return sec(t('compare'), null, keys.length > 1 && h('div', { class: 'chips' }, keys.map(q => h('button', { 'aria-pressed': String(q === k), onclick: () => { S.cmp[S.dom] = q; if (!shows(q)) toggleLayer(q); else renderPanel(true); } }, IND[q].n))), need(k, () => indLists(k)));
}

// ---------- Stock exchanges, by usual trading hours ----------
// code, name, longitude, latitude, time zone, sessions, days when not Monday to Friday
const SUNTHU = 'SunMonTueWedThu', BOURSES = [
  ['NYSE', 'New York Stock Exchange and Nasdaq', -74.01, 40.71, 'America/New_York', '9:30-16:00'], ['TSX', 'Toronto Stock Exchange', -79.38, 43.65, 'America/Toronto', '9:30-16:00'], ['BMV', 'Mexican Stock Exchange', -99.16, 19.43, 'America/New_York', '9:30-16:00'],
  ['B3', 'B3, São Paulo', -46.63, -23.55, 'America/Sao_Paulo', '10:00-16:55', 0, { us: '10:00-17:55' }], ['BYMA', 'Buenos Aires Stock Exchange', -58.37, -34.6, 'America/Argentina/Buenos_Aires', '10:30-17:00', 0, { us: '10:30-18:00' }], ['BCS', 'Santiago Stock Exchange', -70.65, -33.44, 'America/Santiago', '9:05-16:00'], ['BVC', 'Colombia Stock Exchange', -74.05, 4.66, 'America/New_York', '9:30-16:00'], ['BVL', 'Lima Stock Exchange', -77.03, -12.05, 'America/New_York', '9:30-16:00'],
  ['LSE', 'London Stock Exchange', -.1, 51.51, 'Europe/London', '8:00-16:30'], ['ISE', 'Euronext Dublin', -6.26, 53.34, 'Europe/Dublin', '8:00-16:30'], ['PAR', 'Euronext Paris', 2.34, 48.87, 'Europe/Paris', '9:00-17:30'], ['AMS', 'Euronext Amsterdam', 4.89, 52.37, 'Europe/Amsterdam', '9:00-17:30'], ['BRU', 'Euronext Brussels', 4.35, 50.85, 'Europe/Brussels', '9:00-17:30'], ['LIS', 'Euronext Lisbon', -9.14, 38.72, 'Europe/Lisbon', '8:00-16:30'],
  ['FRA', 'Frankfurt Stock Exchange, Xetra', 8.68, 50.11, 'Europe/Berlin', '9:00-17:30'], ['SIX', 'SIX Swiss Exchange', 8.53, 47.39, 'Europe/Zurich', '9:00-17:20'], ['BME', 'Madrid Stock Exchange', -3.69, 40.42, 'Europe/Madrid', '9:00-17:30'], ['MIL', 'Borsa Italiana, Milan', 9.18, 45.46, 'Europe/Rome', '9:00-17:30'], ['VIE', 'Vienna Stock Exchange', 16.37, 48.21, 'Europe/Vienna', '9:00-17:30'], ['WSE', 'Warsaw Stock Exchange', 21.02, 52.23, 'Europe/Warsaw', '9:00-16:50'],
  ['STO', 'Nasdaq Stockholm', 18.07, 59.33, 'Europe/Stockholm', '9:00-17:30'], ['CPH', 'Nasdaq Copenhagen', 12.57, 55.68, 'Europe/Copenhagen', '9:00-17:00'], ['HEL', 'Nasdaq Helsinki', 24.94, 60.17, 'Europe/Helsinki', '10:00-18:30'], ['OSE', 'Oslo Stock Exchange', 10.74, 59.91, 'Europe/Oslo', '9:00-16:20'], ['ATH', 'Athens Stock Exchange', 23.73, 37.98, 'Europe/Athens', '10:30-17:00'], ['BIST', 'Borsa Istanbul', 29.05, 41.11, 'Europe/Istanbul', '10:00-18:00'], ['MOEX', 'Moscow Exchange', 37.61, 55.76, 'Europe/Moscow', '9:00-19:00'],
  ['JSE', 'Johannesburg Stock Exchange', 28.05, -26.1, 'Africa/Johannesburg', '9:00-16:50'], ['EGX', 'Egyptian Exchange, Cairo', 31.24, 30.05, 'Africa/Cairo', '10:00-14:15', SUNTHU], ['NGX', 'Nigerian Exchange, Lagos', 3.39, 6.45, 'Africa/Lagos', '9:00-16:00'], ['CSE', 'Casablanca Stock Exchange', -7.62, 33.59, 'Africa/Casablanca', '9:30-15:30'], ['NSEK', 'Nairobi Securities Exchange', 36.82, -1.29, 'Africa/Nairobi', '9:30-15:00', 0, { from: ['2027-01-04', '9:30-16:00'] }],
  ['TADAWUL', 'Saudi Exchange, Riyadh', 46.64, 24.76, 'Asia/Riyadh', '10:00-15:00', SUNTHU], ['QSE', 'Qatar Stock Exchange', 51.53, 25.29, 'Asia/Qatar', '9:30-13:00', SUNTHU], ['BK', 'Boursa Kuwait', 47.98, 29.37, 'Asia/Kuwait', '9:00-13:00', SUNTHU], ['DFM', 'Dubai Financial Market', 55.29, 25.22, 'Asia/Dubai', '10:00-14:45'], ['ADX', 'Abu Dhabi Securities Exchange', 54.37, 24.49, 'Asia/Dubai', '10:00-14:45'],
  ['NSE', 'Mumbai, NSE and BSE', 72.85, 19.02, 'Asia/Kolkata', '9:15-15:30'], ['PSX', 'Pakistan Stock Exchange, Karachi', 67, 24.85, 'Asia/Karachi', '9:32-15:30', 0, { fri: '9:17-12:00 14:32-16:30' }], ['DSE', 'Dhaka Stock Exchange', 90.41, 23.73, 'Asia/Dhaka', '10:00-14:10', SUNTHU], ['CSEL', 'Colombo Stock Exchange', 79.84, 6.93, 'Asia/Colombo', '9:30-14:30'],
  ['SSE', 'Shanghai Stock Exchange', 121.51, 31.24, 'Asia/Shanghai', '9:30-11:30 13:00-15:00'], ['SZSE', 'Shenzhen Stock Exchange', 114.06, 22.54, 'Asia/Shanghai', '9:30-11:30 13:00-15:00'], ['HKEX', 'Hong Kong Stock Exchange', 114.16, 22.28, 'Asia/Hong_Kong', '9:30-12:00 13:00-16:00'], ['TWSE', 'Taiwan Stock Exchange, Taipei', 121.56, 25.03, 'Asia/Taipei', '9:00-13:30'], ['TSE', 'Tokyo Stock Exchange', 139.78, 35.68, 'Asia/Tokyo', '9:00-11:30 12:30-15:30'], ['KRX', 'Korea Exchange, Seoul', 126.93, 37.52, 'Asia/Seoul', '9:00-15:30'],
  ['SGX', 'Singapore Exchange', 103.85, 1.28, 'Asia/Singapore', '9:00-12:00 13:00-17:00'], ['MYX', 'Bursa Malaysia, Kuala Lumpur', 101.69, 3.15, 'Asia/Kuala_Lumpur', '9:00-12:30 14:30-16:45'], ['IDX', 'Indonesia Stock Exchange, Jakarta', 106.81, -6.22, 'Asia/Jakarta', '9:00-12:00 13:30-15:49', 0, { fri: '9:00-11:30 14:00-15:49' }], ['SET', 'Stock Exchange of Thailand, Bangkok', 100.56, 13.76, 'Asia/Bangkok', '10:00-12:30 14:00-16:30'], ['PSE', 'Philippine Stock Exchange, Manila', 121.05, 14.55, 'Asia/Manila', '9:30-12:00 13:00-14:45'], ['HOSE', 'Ho Chi Minh City Stock Exchange', 106.7, 10.77, 'Asia/Ho_Chi_Minh', '9:15-11:30 13:00-14:30'],
  ['ASX', 'Australian Securities Exchange, Sydney', 151.21, -33.86, 'Australia/Sydney', '10:00-16:00'], ['NZX', 'New Zealand Exchange, Wellington', 174.78, -41.29, 'Pacific/Auckland', '10:00-16:45'],
].map(([c, nm, x, y, tz, s, days, alt]) => ({ c, nm, x, y, s, alt, tz, days: days || 'MonTueWedThuFri', f: new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }) }));
// Hours of the day: `us` applies while New York is on winter time, `fri` on Fridays, `from` after a date. Checked against public sources in December 2026.
const usWinter = d => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName: 'short' }).format(d).includes('EST');
const hoursOf = (b, day, now) => b.alt?.fri && day === 'Fri' ? b.alt.fri : b.alt?.us && usWinter(now) ? b.alt.us : b.alt?.from && now >= Date.parse(b.alt.from[0]) ? b.alt.from[1] : b.s;
const sessions = s => s.split(' ').map(r => r.split('-').map(q => { const [a, b] = q.split(':'); return a * 60 + +b; }));
function bourses(now = Date.now()) {
  return BOURSES.map((b, i) => { const p = Object.fromEntries(b.f.formatToParts(now).map(q => [q.type, q.value])), m = p.hour * 60 + +p.minute, hrs = hoursOf(b, p.weekday, now), s = b.days.includes(p.weekday) && sessions(hrs).find(r => m >= r[0] && m < r[1]);
    return { id: 'bo' + i, k: 'bourse', nm: b.nm, code: b.c, x: b.x, y: b.y, iso: [], open: !!s, left: s ? s[1] - m : 0, info: [['Now', s ? 'Within usual trading hours' : 'Outside usual trading hours'], ['Local time', `${p.weekday} ${p.hour}:${p.minute}`], [b.alt?.fri ? p.weekday === 'Fri' ? 'Usual hours, Friday' : 'Usual hours, except Friday' : 'Usual hours', hrs.split(' ').map(r => r.replace('-', ' to ')).join(', ') + (b.tz === 'America/New_York' && b.c !== 'NYSE' ? ', New York time' : ', local time')], ['Days', b.days === SUNTHU ? 'Sunday to Thursday' : 'Monday to Friday']], src: 'Compiled for EoGIS' }; });
}
const bourseList = () => { const l = bourses(), o = l.filter(b => b.open).sort((a, b) => b.left - a.left), dur = m => m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : m + ' min'; return [h('p', { class: 'note' }, t('bourseNote', { a: o.length, b: l.length })), o.map(b => h('button', { class: 'ev', onclick: () => openEvent(b.id) }, icon('bourse'), h('strong', null, b.nm), h('time', null, t('closesIn', { v: dur(b.left) }))))]; };

// ---------- Heat in large cities ----------
const HEAT = [[0, '#7d97e0', 'Freezing'], [27, '#4fae5b', 'No heat risk'], [32, '#e3c02f', 'Caution'], [41, '#f08a2c', 'Extreme caution'], [54, '#e2504a', 'Danger'], [99, '#a870c9', 'Extreme danger']], heat = v => HEAT.find(q => v < q[0]) || HEAT.at(-1);
SOURCES.heat = { name: 'Open-Meteo', label: 'Heat in large cities', every: 3 * HOUR, calm: 1, home: 'https://open-meteo.com/en/docs', on: () => shows('heat'), async load() {
  const c = CITIES(), d = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${c.map(q => q[2])}&longitude=${c.map(q => q[1])}&daily=apparent_temperature_max,temperature_2m_max,uv_index_max&timezone=auto&forecast_days=1`);
  return d.map((r, i) => ({ id: 'ht' + i, k: 'heat', nm: c[i][0], x: c[i][1], y: c[i][2], iso: [c[i][3]], v: Math.round(r.daily.apparent_temperature_max[0]), info: [['Feels like, today’s peak', num(r.daily.apparent_temperature_max[0]) + ' °C'], ['Heat risk', heat(r.daily.apparent_temperature_max[0])[2]], ['Temperature, today’s peak', num(r.daily.temperature_2m_max[0]) + ' °C'], ['UV index, today’s peak', num(r.daily.uv_index_max[0])]], src: 'Open-Meteo', url: 'https://open-meteo.com/' })).filter(r => isFinite(r.v));
} };
// ---------- Attack attempts seen by volunteers' sensors ----------
const PORTS = { 21: 'FTP, file transfer', 22: 'SSH, remote access', 23: 'Telnet, connected objects', 25: 'SMTP, mail', 53: 'DNS', 80: 'HTTP, web', 81: 'Web cameras', 110: 'POP3, mail', 123: 'NTP, time', 135: 'Windows RPC', 139: 'Windows file sharing', 143: 'IMAP, mail', 161: 'SNMP, network devices', 443: 'HTTPS, web', 445: 'Windows file sharing', 993: 'IMAP, mail', 1433: 'Microsoft SQL Server', 1723: 'PPTP, VPN', 2222: 'SSH, remote access', 2375: 'Docker', 3128: 'Web proxy', 3306: 'MySQL', 3389: 'Windows remote desktop', 5060: 'SIP, phone calls', 5432: 'PostgreSQL', 5555: 'Android debugging', 5900: 'VNC, remote screen', 5985: 'Windows remote management', 6379: 'Redis', 7547: 'Internet boxes', 7680: 'Windows updates', 8000: 'Web', 8080: 'Web', 8081: 'Web', 8088: 'Web', 8443: 'HTTPS, web', 8545: 'Ethereum nodes', 8728: 'MikroTik routers', 8888: 'Web', 9200: 'Elasticsearch', 11211: 'Memcached', 27017: 'MongoDB', 37215: 'Huawei routers' };
SOURCES.isc = { name: 'SANS ISC', label: 'Attack attempts', every: 3 * HOUR, home: 'https://isc.sans.edu/', on: () => S.dom === 'cyber', async load() {
  const day = new Date(Date.now() - DAY).toISOString().slice(0, 10), [a, b] = await Promise.all([getJSON('https://isc.sans.edu/api/infocon?json'), getJSON(`https://isc.sans.edu/api/topports/records/10/${day}?json`)]);
  const p = Object.values(b).filter(q => q?.targetport).map(q => [q.targetport, +q.sources, +q.records]).sort((x, y) => y[1] - x[1]); if (!p.length) throw new Error('empty'); return { lv: a.status, day, p };
} };
