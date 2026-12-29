// The search window: topics, countries, events, places and articles.

let results = [],
  activeResult = 0;
function doSearch() {
  const typed = $('#q').value.trim(),
    text = simplify(typed),
    list = $('#res');
  results = [];
  activeResult = 0;
  if (text.length < 2) return list.replaceChildren(h('p', { class: 'empty' }, t('searchHint')));
  // 0: the name starts with the text. 1: one of its words does. 9: no match.
  const rank = p => {
    const o = simplify(p.en + ' ' + p.fr + ' ' + (p.cap ? p.cap[1] : ''));
    return simplify(p.en).startsWith(text)
      ? 0
      : o.split(/[\s'-]+/).some(w => w.startsWith(text)) || (o.includes(text) && text.length > 3)
        ? 1
        : 9;
  };
  const countries = Object.values(countryById)
    .map(p => [rank(p), p])
    .filter(r => r[0] < 9)
    .sort((a, b) => a[0] - b[0] || b[1].pop - a[1].pop)
    .slice(0, 6);
  const events = [
      ...state.events
        .filter(e =>
          simplify(eventTitle(e) + ' ' + placeOf(e) + ' ' + LAYERS[e.k].n + ' ' + (e.txt || '')).includes(
            text,
          ),
        )
        .sort(byImportance)
        .slice(0, 6),
      ...[...Object.values(FIXED_PLACES).flat(), ...pointsOf('launch'), ...exchangesNow()]
        .filter(e => simplify(e.nm).includes(text))
        .slice(0, 4),
      ...findPlaces(text, 9),
    ],
    articles = state.articles.filter(a => simplify(a.title + ' ' + a.o).includes(text)).slice(0, 8),
    topics = Object.entries(TOPICS).filter(([, d]) => simplify(d.n).startsWith(text)),
    out = [];
  const addGroup = (k, l, f) => {
    if (l.length) {
      out.push(h('h2', null, t(k)));
      l.forEach(x => {
        const [n, go] = f(x),
          i = results.length;
        results.push(go);
        n.setAttribute('role', 'option');
        n.addEventListener('click', () => {
          $('#search').close();
          go();
        });
        n.addEventListener('pointermove', () => {
          if (activeResult !== i) {
            activeResult = i;
            markActive();
          }
        });
        out.push(n);
      });
    }
  };
  addGroup('domains', topics, ([k, d]) => [h('button', null, d.n), () => openTopic(k)]);
  addGroup('gCountry', countries, ([, p]) => [
    h('button', null, p.en, h('small', null, p.cap ? p.cap[1] : '')),
    () => openCountry(p.id),
  ]);
  addGroup('gEvent', events.map(withCountry), e => [
    h(
      'button',
      null,
      icon(e.k),
      h('span', null, eventTitle(e), h('br'), h('small', null, e.t ? capitalise(placeOf(e)) : LAYERS[e.k].n)),
      h('small', null, eventTime(e)),
    ),
    () => openEvent(e.id),
  ]);
  addGroup('gNews', articles, a => [
    h('button', null, h('span', null, a.title), h('small', null, a.o)),
    () => window.open(a.url, '_blank', 'noopener,noreferrer'),
  ]);
  list.replaceChildren(...(out.length ? out : [h('p', { class: 'empty' }, t('searchNone', { q: typed }))]));
  markActive();
}
const markActive = () =>
  $('#res')
    .querySelectorAll('button')
    .forEach((b, i) => {
      b.setAttribute('aria-selected', String(i === activeResult));
      if (i === activeResult) b.scrollIntoView({ block: 'nearest' });
    });
const openSearch = () => {
  if ($('#search').open) return;
  $('#q').value = '';
  $('#search').showModal();
  doSearch();
};
