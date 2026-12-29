// Pages of a country and of an event. Weather and key figures are requested when a page is opened.

const requestCache = new Map();
// The same question is not asked again for 15 minutes.
const cachedRequest = (key, ask) => {
  const kept = requestCache.get(key);
  if (kept && Date.now() - kept.at < 15 * MIN) return kept.p;
  const answer = ask();
  requestCache.set(key, { at: Date.now(), p: answer });
  answer.catch(() => requestCache.delete(key));
  return answer;
};
// A box that says “Loading”, then shows the answer.
function fillLater(answer, draw) {
  const box = h('div', null, h('p', { class: 'note' }, t('loading')));
  answer.then(
    v => box.replaceChildren(...[draw(v)].flat(9).filter(Boolean)),
    () => box.replaceChildren(h('p', { class: 'note' }, t('loadFail'))),
  );
  return box;
}
const weatherName = c => WEATHER_NAMES[c] || '';
function weatherSection(x, y, title) {
  const p = cachedRequest(`w${x},${y}`, () =>
    getJSON(
      `https://api.open-meteo.com/v1/forecast?latitude=${y}&longitude=${x}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`,
    ),
  );
  return h(
    'section',
    { class: 'sec' },
    h('h2', null, title),
    fillLater(p, d => [
      h(
        'p',
        { class: 'note' },
        t('localTime', {
          t: new Intl.DateTimeFormat(locale(), {
            weekday: 'long',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: d.timezone,
          }).format(new Date()),
        }),
      ),
      h(
        'div',
        { class: 'now' },
        h('b', null, num(d.current.temperature_2m) + ' °C'),
        weatherName(d.current.weather_code),
      ),
      h(
        'p',
        { class: 'note' },
        t('wind', { v: num(d.current.wind_speed_10m) }) +
          ', ' +
          t('humidity', { v: num(d.current.relative_humidity_2m) }),
      ),
      h(
        'div',
        { class: 'days' },
        d.daily.time.map((q, i) =>
          h(
            'div',
            null,
            new Intl.DateTimeFormat(locale(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(q)),
            h('span', null, weatherName(d.daily.weather_code[i])),
            h('b', null, num(d.daily.temperature_2m_max[i]) + '°'),
            ' ' + num(d.daily.temperature_2m_min[i]) + '°',
          ),
        ),
      ),
    ]),
  );
}
function keyFigures(country) {
  const codes = { pop: 'SP.POP.TOTL', gdp: 'NY.GDP.MKTP.CD', infl: 'FP.CPI.TOTL.ZG', life: 'SP.DYN.LE00.IN' };
  const big = new Intl.NumberFormat(locale(), {
    notation: 'compact',
    compactDisplay: 'long',
    maximumFractionDigits: 1,
  });
  const formats = {
    pop: v => big.format(v),
    gdp: v => big.format(v) + ' dollars',
    infl: v => signed(v).replace('+', ''),
    life: v => num(v, 1) + ' years',
  };
  const all = cachedRequest('f' + country.i3, () =>
    Promise.all(
      Object.entries(codes).map(([k, c]) => {
        const u = `https://api.worldbank.org/v2/country/${country.i3}/indicator/${c}?format=json&mrnev=1`;
        return getJSON(u)
          .catch(() => getJSON(u + '&per_page=5'))
          .then(
            r => [k, r[1]?.[0]],
            () => [k, null],
          );
      }),
    ).then(r => {
      if (r.every(q => !q[1])) throw new Error('empty');
      return r;
    }),
  );
  return h(
    'section',
    { class: 'sec' },
    h('h2', null, t('keyFigures')),
    fillLater(all, r => [
      h('p', { class: 'note' }, t('wbSource')),
      h(
        'dl',
        null,
        r.map(([k, v]) => [
          h('dt', null, t(k)),
          h('dd', null, v ? `${formats[k](v.value)} (${v.date})` : t('noData')),
        ]),
      ),
    ]),
  );
}
function networkSection(id) {
  const from = new Date(Date.now() - 365 * DAY).toISOString().slice(0, 10),
    p = cachedRequest('n' + id, () =>
      getJSON(
        `https://stat.ripe.net/data/country-routing-stats/data.json?resource=${id.toLowerCase()}&starttime=${from}`,
      ).then(d => d.data.stats.map(s => s.v4_prefixes_ris).filter(v => v > 0)),
    );
  return h(
    'section',
    { class: 'sec' },
    h('h2', null, t('netTitle')),
    fillLater(p, v =>
      v.length > 2
        ? [
            h('p', { class: 'note' }, t('netNote')),
            h(
              'div',
              { class: 'rate' },
              h('span', null, t('netNow')),
              sparkline(v),
              h('b', null, num(v.at(-1))),
              changeText((v.at(-1) / v[0] - 1) * 100),
            ),
          ]
        : h('p', { class: 'note' }, t('noData')),
    ),
  );
}
function countryBody(id) {
  const lowCarbon = state.data.lowc?.[id],
    refugees = state.data.refu?.c[id],
    country = countryById[id],
    articles = state.articles.filter(a => a.iso.includes(id)),
    period = currentRange(),
    events = state.events.filter(e => e.iso.includes(id) && isInRange(e, period)).sort(byImportance);
  return [
    section(
      t('ctyNews'),
      null,
      articles.length
        ? articles.slice(0, 12).map(a => articleRow(a, false))
        : h('p', { class: 'note' }, t('ctyNoNews')),
    ),
    section(
      t('ctyEvents'),
      null,
      events.length ? events.slice(0, 15).map(eventRow) : h('p', { class: 'note' }, t('ctyNoEvents')),
    ),
    country.cap
      ? weatherSection(country.cap[2], country.cap[3], t('weatherAt', { c: country.cap[1] }))
      : weatherSection(country.x, country.y, t('weatherHere')),
    country.i3 && country.i3 !== '-99' && keyFigures(country),
    Object.keys(INDICATORS).some(k => state.data[k]?.[id]) &&
      section(
        t('ctyInd'),
        null,
        Object.keys(INDICATORS)
          .filter(k => state.data[k]?.[id])
          .map(k =>
            infoRow(
              INDICATORS[k].n,
              indicatorValue(k, state.data[k][id]),
              (/^%/.test(INDICATORS[k].u)
                ? INDICATORS[k].u.slice(1).trim() + (INDICATORS[k].u.length > 1 ? ', ' : '')
                : INDICATORS[k].u + ', ') + state.data[k][id][1],
            ),
          ),
      ),
    lowCarbon &&
      section(t('lowCty'), null, infoRow('Our World in Data, ' + lowCarbon[1], num(lowCarbon[0]) + '%')),
    refugees &&
      section(
        t('refuCty'),
        t('refuCtyNote', { y: state.data.refu.y }),
        refugees.from && infoRow(t('refuFrom'), num(refugees.from)),
        refugees.to && infoRow(t('refuIn'), num(refugees.to)),
      ),
    /^[A-Z]{2}$/.test(id) && networkSection(id),
  ];
}
function eventBody(event) {
  const rows = [],
    addRow = (k, v) => v && rows.push([TEXTS[k] || k, v]);
  if (event.sev != null && !['conflict', 'health', 'crisis'].includes(event.k))
    addRow('sevTitle', t('sev' + event.sev));
  if (event.k === 'quake') {
    addRow('fDate', formatDateTime(event.t));
    addRow('fDepth', num(event.dep) + ' km');
    addRow('fFelt', event.felt && num(event.felt));
    addRow('fTsunami', event.tsu && t('tsunamiYes'));
  } else if (event.k === 'conflict' || event.k === 'health' || event.k === 'crisis')
    addRow(
      'fDate',
      new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(event.day ?? event.t),
    );
  else if (event.k === 'launch') {
    addRow('fDate', formatDateTime(event.at));
    addRow('Status', event.st);
    addRow('Operator', event.by);
  } else if (event.k === 'air') {
    addRow('Air quality index', `${airValue(event.v)}, ${airLevel(event.v)[2].toLowerCase()}`);
    addRow('Fine particles (PM2.5)', num(event.pm, 1) + ' µg/m³');
  } else if (event.k === 'iss') {
    addRow('Altitude', num(event.alt) + ' km');
    addRow('Speed', num(event.v) + ' km/h');
  } else if (event.k === 'orb') {
    addRow('Altitude', num(event.alt) + ' km');
    addRow('fPer', event.per < 200 ? num(event.per) + ' minutes' : num(event.per / 60, 1) + ' hours');
  } else if (event.k === 'wave') {
    addRow('Wave height', num(event.v, 1) + ' m');
    addRow('fPeriod', event.per && num(event.per, 1) + ' s');
  } else if (event.k === 'river') {
    addRow('fWas', event.was && num(event.was) + ' m³/s');
    addRow('fFlow', num(event.q) + ' m³/s');
    addRow('fNext', event.next && num(event.next) + ' m³/s');
  } else if (event.t && event.k !== 'outage') {
    addRow('fStart', formatDateTime(event.t));
    addRow(
      'fEnd',
      event.on
        ? t('ongoing')
        : event.end && event.end !== event.t && formatDateTime(Math.min(event.end, Date.now())),
    );
    addRow('fWind', event.wind && num(event.wind) + ' km/h');
    addRow(
      'fArea',
      event.ha ? num(event.ha) + ' ha' : (event.km2 || event.nm2) && num(event.km2 || event.nm2) + ' km²',
    );
  }
  addRow('fHit', event.hit && num(event.hit));
  for (const [k, v] of event.info || []) addRow(k, v);
  addRow('fPlace', placeOf(event));
  addRow('fCoord', event.x != null && `${num(event.y, 2)}°, ${num(event.x, 2)}°`);
  addRow('fSource', event.src);
  return [
    event.txt && h('p', { class: 'txt' }, event.txt),
    event.refs?.length > 0 &&
      h(
        'div',
        { class: 'cts' },
        event.refs.map(r => externalLink(r[1], r[0])),
      ),
    h(
      'dl',
      null,
      rows.map(([k, v]) => [h('dt', null, k), h('dd', null, v)]),
    ),
    h(
      'div',
      { class: 'acts' },
      safeUrl(event.url) &&
        !event.refs &&
        h(
          'a',
          { class: 'btn p', href: event.url, target: '_blank', rel: 'noopener noreferrer' },
          t('openSource', { s: new URL(event.url).hostname.replace('www.', '') }),
        ),
      event.x != null &&
        h('button', { class: 'btn', onclick: () => flyTo(event.x, event.y, 6) }, t('zoomHere')),
      event.iso
        .slice(0, 3)
        .map(c =>
          h(
            'button',
            { class: 'btn', onclick: () => openCountry(c) },
            t('seeCountry', { c: countryName(c) }),
          ),
        ),
    ),
    event.x != null &&
      !['iss', 'conflict', 'orb', 'wave'].includes(event.k) &&
      weatherSection(round2(event.x), round2(event.y), t('weatherHere')),
  ];
}
