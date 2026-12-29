// Small pieces shared by the pages of the panel: lines, sections, bars, small curves.

const countryButtons = iso =>
  iso.length > 0 &&
  h(
    'div',
    { class: 'cts' },
    iso.slice(0, 4).map(c => h('button', { onclick: () => openCountry(c) }, countryName(c))),
  );
const articleRow = (article, tags = true) =>
  h(
    'article',
    { class: 'art' },
    h('div', { class: 'meta' }, h('span', null, article.o), h('time', null, ago(article.t))),
    externalLink(article.url, article.title),
    tags && countryButtons(article.iso),
  );
const eventRow = event =>
  h(
    'button',
    { class: 'ev', onclick: () => openEvent(event.id) },
    icon(event.k),
    h(
      'span',
      null,
      h('strong', null, eventTitle(event)),
      h(
        'small',
        null,
        event.k === 'conflict'
          ? event.txt.length > 170
            ? event.txt.slice(0, 170) + '…'
            : event.txt
          : capitalise(placeOf(event)),
      ),
      event.sev > 1 && h('span', { class: 'sev', style: `--c:var(--${event.k})` }, t('sev' + event.sev)),
    ),
    h('time', null, eventTime(event)),
  );
const isLoading = f =>
  Object.keys(SOURCES).some(k => f(SOURCES[k], k) && isNeeded(k) && state.status[k].busy);
// Major events first, then the most recent.
const byImportance = (first, second) =>
  (second.sev > 1) - (first.sev > 1) ||
  second.sev * (second.sev > 1) - first.sev * (first.sev > 1) ||
  (second.end || second.t) - (first.end || first.t);
const emptyText = k => h('p', { class: 'empty' }, t(k));
const moreButton = n =>
  n > state.shown &&
  h(
    'div',
    { class: 'acts' },
    h(
      'button',
      {
        class: 'btn',
        onclick: () => {
          state.shown += 100;
          renderPanel(true);
        },
      },
      t('more', { n: num(n - state.shown) }),
    ),
  );
const section = (title, note, ...content) =>
  h('section', { class: 'sec' }, h('h2', null, title), note && h('p', { class: 'note' }, note), ...content);
const waitingText = k =>
  h('p', { class: 'empty' }, t(state.status[k].fail || state.status[k].s === 'err' ? 'loadFail' : 'loading'));
// Draws the answer of a source, or says that it is on its way or missing.
const whenLoaded = (k, f) => (state.data[k] ? f(state.data[k]) : waitingText(k));
const eventList = kinds => {
  const list = visibleEvents()
    .filter(e => !kinds || kinds.includes(e.k))
    .sort(byImportance);
  return [
    list.length
      ? list.slice(0, state.shown).map(eventRow)
      : emptyText(
          isLoading((s, k) => ['usgs', 'gdacs', 'eonet', 'wiki', 'who'].includes(k))
            ? 'evLoading'
            : 'evEmpty',
        ),
    moreButton(list.length),
  ];
};
function sparkline(values) {
  const lowest = Math.min(...values),
    highest = Math.max(...values);
  return h(
    'svg',
    { viewBox: '0 0 84 26', 'aria-hidden': 'true' },
    h('polyline', {
      points: values
        .map(
          (y, i) =>
            `${((i / (values.length - 1)) * 82 + 1).toFixed(1)},${(24 - ((y - lowest) / (highest - lowest || 1)) * 22).toFixed(1)}`,
        )
        .join(' '),
    }),
  );
}
const changeText = (v, d) =>
  h('span', { class: Math.abs(v) < 0.05 ? '' : v > 0 ? 'up' : 'down' }, signed(v, d));
const bars = (rows, unit, colourOf) => {
  const longest = unit === '%' ? 100 : Math.max(...rows.map(r => r[1]));
  return h(
    'div',
    { class: 'bars' },
    rows.map(r =>
      h(
        'div',
        null,
        h('span', null, r[0]),
        h(
          'i',
          null,
          h('b', {
            style: `width:${(r[1] / longest) * 100}%;background:${colourOf?.(r) || 'var(--accent)'}`,
          }),
        ),
        h('em', null, r[2] || num(r[1], unit === '%' ? 1 : 0) + unit),
      ),
    ),
  );
};
const infoRow = (label, value, detail, url) =>
  h(
    'div',
    { class: 'ln' },
    h('span', null, url ? externalLink(url, label) : label, detail && h('small', null, detail)),
    value && h('b', null, value),
  );
