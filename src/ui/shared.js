// Helpers used everywhere, and the state of the page.
// h('div', { class: 'x' }, 'text', child) makes an element; children that are null or false are ignored.

const $ = s => document.querySelector(s);
function h(tag, props, ...kids) {
  const svg = ['svg', 'path', 'rect', 'line', 'polyline'].includes(tag),
    node = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k === 'style') node.style.cssText = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  node.append(...kids.flat(9).filter(c => c != null && c !== false));
  return node;
}
const icon = k =>
  h(
    'svg',
    { class: 'ic', viewBox: '0 0 20 20', 'aria-hidden': 'true', style: `--c:var(--${k})` },
    h('path', { d: LAYERS[k].i || 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'fill-rule': 'evenodd' }),
  );
const externalLink = (url, ...kids) =>
  h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, ...kids);

// ---------- State ----------
// Names on the left are those of the running page; saved ones are the names kept in the browser, which must not change.
const saved = store.get('prefs2') || {};
const state = {
  theme: saved.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'),
  accent: /^#[0-9a-f]{6}$/i.test(saved.accent) ? saved.accent : '', // main colour, '' for the original one
  topic: TOPICS[saved.dom] ? saved.dom : 'overview',
  tabs: saved.tabs || {}, // for each topic, the tab last opened
  layers: {}, // for each topic, its layers with 1 (shown) or 0
  half: saved.half || {}, // images shown half transparent
  display: { tint: 1, night: 1, globe: 1, info: 1, grat: 0, ...saved.over }, // switches that apply to all topics
  background: BACKGROUNDS[saved.base] ? saved.base : '', // '' for the plain map
  legendOpen: saved.leg ?? innerWidth >= 1100,
  compared: {}, // for each topic, the figure chosen in "Countries compared"
  days: saved.days || 7, // period of the timeline
  range: null, // [start, end] chosen on the timeline, or null for the whole period
  view: null, // what the panel details: { type: 'ev' or 'c' (country), id, from: the view before }
  shown: 60, // number of lines displayed in long lists
  data: {}, // last answer of each source
  status: {}, // state of each source: see loading.js
  events: [], // everything dated, from all sources: see events.js
  articles: [],
};
for (const [d, v] of Object.entries(TOPICS))
  state.layers[d] = {
    ...Object.fromEntries([...v.on.map(k => [k, 1]), ...v.more.map(k => [k, 0])]),
    ...saved.on?.[d],
  };
const savePrefs = () =>
  store.set('prefs2', {
    theme: state.theme,
    accent: state.accent,
    days: state.days,
    dom: state.topic,
    on: state.layers,
    over: state.display,
    half: state.half,
    base: state.background,
    leg: state.legendOpen,
    tabs: state.tabs,
  });
// Is this layer on, in the current topic?
const shows = k => !!state.layers[state.topic][k];
const currentTab = () => state.tabs[state.topic] || TOPICS[state.topic].tabs[0];
const locale = () => 'en-GB';
const num = (n, d = 0) =>
  new Intl.NumberFormat('en-GB', { maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
const signed = (n, d = 1) =>
  new Intl.NumberFormat('en-GB', {
    maximumFractionDigits: d,
    minimumFractionDigits: d,
    signDisplay: 'exceptZero',
  }).format(n) + '%';
const formatTime = d => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(d);
const formatDateTime = d =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
const formatDay = d => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(d);
// “2 hours ago”, “in 3 days”
function ago(time) {
  const seconds = (time - Date.now()) / 1000,
    format = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto', style: 'short' }),
    distance = Math.abs(seconds);
  if (distance < 60) return 'just now';
  if (distance < 3600) return format.format(Math.round(seconds / 60), 'minute');
  if (distance < 86400) return format.format(Math.round(seconds / 3600), 'hour');
  return format.format(Math.round(seconds / 86400), 'day');
}
const currentRange = () => state.range || [Date.now() - state.days * DAY, Date.now() + HOUR];
const capitalise = s => s.charAt(0).toUpperCase() + s.slice(1);
