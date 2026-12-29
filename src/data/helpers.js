// Requests, dates and storage in the browser.

const EMBEDDED = JSON.parse(document.getElementById('infra').textContent);
const MIN = 60e3,
  HOUR = 60 * MIN,
  DAY = 24 * HOUR;
const store = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem('eogis:' + k));
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('eogis:' + k, JSON.stringify(v));
    } catch {
      /* storage full or blocked: the app works without it */
    }
  },
};
async function getJSON(url, ms = 30000) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(ms),
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
    headers: { 'Accept-Language': 'en' },
  });
  if (!r.ok)
    throw Object.assign(new Error('HTTP ' + r.status), {
      status: r.status,
      body: await r.json().catch(() => null),
    });
  return r.json();
}
// Dates without a time zone are in universal time.
const parseDate = s => Date.parse(/Z|[+-]\d\d:?\d\d$/.test(s) ? s : s.replace(' ', 'T') + 'Z');
const titleCase = s => s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, m => m.toUpperCase());
const round2 = n => Math.round(n * 100) / 100;
// Middle of a shape, good enough to place an icon.
function centreOf(g) {
  if (g.type === 'Point') return g.coordinates;
  const r = g.type === 'Polygon' ? g.coordinates[0] : g.coordinates[0][0];
  const xs = r.map(c => c[0]),
    ys = r.map(c => c[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
}
// Links come from other sites: only web addresses are kept.
const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : null);
