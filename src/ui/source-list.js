// The Sources button and its window.

// Colour of the dot and text for one source
function sourceState(k) {
  const q = state.status[k];
  if (q.busy) return ['', t('stLoad')];
  if (q.s === 'ok') return ['ok', t('stOk', { t: formatTime(q.at) })];
  if (q.s === 'cache') {
    const isOld = Date.now() - q.at > 12 * HOUR;
    return ['warn', t('stCache', { t: isOld ? formatDateTime(q.at) : formatTime(q.at) })];
  }
  if (!isNeeded(k)) return ['', t('stOff')];
  return q.s === 'err' ? ['err', t('stErr')] : ['', t('stWait')];
}
function renderSources() {
  const needed = Object.keys(SOURCES).filter(isNeeded),
    failed = needed.filter(k => state.status[k].fail),
    loading = needed.some(k => state.status[k].busy && k !== 'iss'),
    dot = $('#srcBtn .dot');
  dot.className = 'dot ' + (loading ? '' : failed.length ? 'warn' : 'ok');
  $('#srcBtn').title = loading
    ? t('sourcesLoading')
    : failed.length
      ? t('sourcesBad', { n: failed.length })
      : t('sourcesOk');
  const box = $('#srcPop');
  if (box.hidden) return;
  const row = k => {
    const s = SOURCES[k];
    const [colour, text] = sourceState(k);
    return h(
      'div',
      { class: 'src' },
      h('i', { class: 'dot ' + colour }),
      h(
        'span',
        null,
        externalLink(s.home, s.name),
        ' ',
        h('small', null, s.feed ? (s.how === 'bsky' ? t('viaBsky') : '') : s.label),
      ),
      h('small', null, text),
    );
  };
  const scroll = box.scrollTop,
    keys = Object.keys(SOURCES);
  box.replaceChildren(
    h('h2', null, t('sources')),
    h('p', null, t('srcNote')),
    h(
      'div',
      { class: 'acts', style: 'margin:0 0 14px' },
      h('button', { class: 'btn p', onclick: () => loadAll(true) }, t('refresh')),
    ),
    ...keys.filter(k => !SOURCES[k].feed).map(row),
    h('h2', { style: 'margin-top:18px' }, t('tabNews')),
    ...keys.filter(k => SOURCES[k].feed).map(row),
    h(
      'p',
      null,
      'Also embedded: power grid (© OpenStreetMap contributors, ODbL, via OpenInfraMap), power plants (WRI, CC BY), ports, airports and borders (Natural Earth).',
    ),
  );
  box.scrollTop = scroll;
}
