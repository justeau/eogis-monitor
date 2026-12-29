// Sections of the Data tab. Each topic page and “My view” choose from them: see topics.js in this folder.

// Charts of TradingView, in their own frame: the page itself receives nothing from it.
const marketsWidget = () => {
  const group = (n, l) => ({ title: n, symbols: l.map(([s, d]) => ({ s, d })) });
  const settings = {
    colorTheme: state.theme,
    dateRange: '1D',
    showChart: true,
    locale: 'en',
    isTransparent: true,
    showSymbolLogo: false,
    width: '100%',
    height: 460,
    tabs: [
      group('Indices', [
        ['FOREXCOM:SPXUSD', 'S&P 500'],
        ['FOREXCOM:NSXUSD', 'Nasdaq 100'],
        ['FOREXCOM:DJI', 'Dow Jones'],
        ['INDEX:DEU40', 'DAX'],
        ['FOREXCOM:FRXEUR', 'CAC 40'],
        ['FOREXCOM:UKXGBP', 'FTSE 100'],
        ['INDEX:NKY', 'Nikkei 225'],
        ['INDEX:HSI', 'Hang Seng'],
      ]),
      group('Commodities', [
        ['TVC:UKOIL', 'Brent crude'],
        ['TVC:USOIL', 'WTI crude'],
        ['TVC:GOLD', 'Gold'],
        ['TVC:SILVER', 'Silver'],
      ]),
      group('Forex', [
        ['FX:EURUSD', 'EUR/USD'],
        ['FX:GBPUSD', 'GBP/USD'],
        ['FX:USDJPY', 'USD/JPY'],
        ['FX:USDCHF', 'USD/CHF'],
      ]),
      group('Bonds', [
        ['TVC:US10Y', 'US 10-year'],
        ['TVC:DE10Y', 'Germany 10-year'],
        ['TVC:FR10Y', 'France 10-year'],
        ['TVC:GB10Y', 'UK 10-year'],
      ]),
    ],
  };
  return h(
    'section',
    { class: 'sec', 'data-keep': 'tv-' + state.theme },
    h('h2', null, t('markets')),
    h('p', { class: 'note' }, t('marketsNote')),
    h('iframe', {
      title: t('markets'),
      src:
        'https://www.tradingview-widget.com/embed-widget/market-overview/?locale=en#' +
        encodeURIComponent(JSON.stringify(settings)),
      sandbox: 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox',
      height: 460,
    }),
  );
};
const refugeeBars = k => {
  const c = state.data.refu.c;
  return bars(
    Object.keys(c)
      .filter(i => c[i][k])
      .sort((a, b) => c[b][k] - c[a][k])
      .slice(0, 8)
      .map(i => [countryName(i), c[i][k]]),
    '',
    () => 'var(--refo)',
  );
};
const percentChange = (a, b) => signed((b / a - 1) * 100, 0);
const lowCarbonRanking = up => {
  const d = state.data.lowc;
  return Object.keys(d)
    .filter(c => countryById[c]?.pop > 3e7)
    .sort((a, b) => (up ? d[b][0] - d[a][0] : d[a][0] - d[b][0]))
    .slice(0, 7)
    .map(c => [countryName(c), d[c][0]]);
};
const SECTIONS = {
  conf: () => [section(t('confTitle'), t('briefNote'), eventList(['conflict']))],
  cris: () => [
    section(
      t('crisTitle'),
      t('crisNote'),
      whenLoaded('ifrc', l => l.slice(0, 10).map(withCountry).map(eventRow)),
    ),
  ],
  refu: () => [
    section(
      t('refuTitle'),
      state.data.refu && t('refuNote', { y: state.data.refu.y }),
      whenLoaded('refu', () => refugeeBars('from')),
    ),
    section(
      t('refuTo'),
      null,
      whenLoaded('refu', () => refugeeBars('to')),
    ),
  ],
  air: () => [
    section(
      t('airTitle'),
      t('airNote'),
      whenLoaded('air', a =>
        bars(
          [...a]
            .sort((x, y) => y.v - x.v)
            .slice(0, 8)
            .map(r => [r.nm, Math.min(r.v, 500), airValue(r.v)]),
          '',
          r => airLevel(r[1])[1],
        ),
      ),
    ),
  ],
  river: () => [
    section(
      t('rivTitle'),
      t('rivNote'),
      whenLoaded('river', l =>
        [...l]
          .sort((x, y) => Math.abs(Math.log(y.next / y.q)) - Math.abs(Math.log(x.next / x.q)))
          .slice(0, 8)
          .map(r =>
            h(
              'button',
              { class: 'ev', onclick: () => openEvent(r.id) },
              icon('river'),
              h(
                'span',
                null,
                h('strong', null, r.nm),
                h(
                  'small',
                  null,
                  Math.abs(r.next / r.q - 1) < 0.03
                    ? t('rivFlat')
                    : t('rivNext', { v: percentChange(r.q, r.next) }),
                ),
              ),
              h('time', null, num(r.q) + ' m³/s'),
            ),
          ),
      ),
    ),
  ],
  wave: () => [
    section(
      t('waveTitle'),
      state.data.wave && t('waveNote', { n: num(state.data.wave.length) }),
      whenLoaded('wave', l =>
        [...l]
          .sort((a, b) => b.v - a.v)
          .slice(0, 8)
          .map(w =>
            h(
              'button',
              { class: 'ev', onclick: () => openEvent(w.id) },
              icon('wave'),
              h(
                'span',
                null,
                h('strong', null, w.where),
                h(
                  'small',
                  null,
                  `${num(Math.abs(w.y))}° ${w.y < 0 ? 'S' : 'N'}, ${num(Math.abs(w.x))}° ${w.x < 0 ? 'W' : 'E'}`,
                ),
              ),
              h('time', null, num(w.v, 1) + ' m'),
            ),
          ),
      ),
    ),
  ],
  low: () => [
    section(t('lowTitle'), t('lowNote')),
    section(
      t('lowMost'),
      null,
      whenLoaded('lowc', () => bars(lowCarbonRanking(true), '%', () => 'var(--lowc)')),
    ),
    section(
      t('lowLeast'),
      null,
      whenLoaded('lowc', () => bars(lowCarbonRanking(false), '%', () => 'var(--lowc)')),
    ),
  ],
  grid: () => [section(t('gridTitle'), t('gridNote'))],
  dcs: () => [section(LAYERS.dc.n, t('dcNote', { n: num(PLACE_SETS.dc.N) }))],
  refin: () => [section(LAYERS.refinery.n, t('refinNote', { n: num(PLACE_SETS.refinery.N) }))],
  airports: () => [
    section(t('airports'), t('airportsNote', { a: num(PLACE_SETS.airport.N), b: num(PLACE_SETS.aero.N) })),
  ],
  bourse: () => [section(t('bourseTitle'), null, exchangeList())],
  heat: () => [
    section(
      LAYERS.heat.n,
      t('heatNote'),
      whenLoaded('heat', a =>
        bars(
          [...a]
            .sort((x, y) => y.v - x.v)
            .slice(0, 8)
            .map(r => [r.nm, r.v]),
          ' °C',
          r => heatLevel(r[1])[1],
        ),
      ),
    ),
  ],
  ...Object.fromEntries(
    Object.keys(INDICATORS).map(k => [
      'x_' + k,
      () => [
        section(
          INDICATORS[k].n,
          null,
          whenLoaded(k, () => highestAndLowest(k)),
        ),
      ],
    ]),
  ),
  plants: () => [
    section(
      LAYERS.nuclear.n + ' and ' + LAYERS.plant.n.toLowerCase(),
      t('plantsNote', { n: num(PLACE_SETS.plant.N) }) + ' ' + t('infraNote'),
    ),
  ],
  out: () => [
    section(
      t('outTitle'),
      t('outNote'),
      whenLoaded('ioda', l =>
        l.length
          ? l.map(withCountry).map(e => infoRow(countryName(e.iso[0]), t('sev' + e.sev), null, e.url))
          : emptyText('noData'),
      ),
    ),
  ],
  who: () => [
    section(
      t('whoTitle'),
      t('whoNote'),
      whenLoaded('who', l =>
        l.map(e =>
          h(
            'button',
            { class: 'ev', onclick: () => openEvent(e.id) },
            icon('health'),
            h('strong', null, e.nm),
            h('time', null, formatDay(e.t)),
          ),
        ),
      ),
    ),
  ],
  launch: () => [
    section(
      t('launches'),
      null,
      whenLoaded('launch', l =>
        l
          .slice(0, 12)
          .map(e =>
            h(
              'button',
              { class: 'ev', onclick: () => openEvent(e.id) },
              icon('launch'),
              h(
                'span',
                null,
                h('strong', null, e.nm),
                h('small', null, `${formatDateTime(e.at)}, ${e.where}`),
                h('small', null, e.st),
              ),
              h('time', null, ago(e.at)),
            ),
          ),
      ),
    ),
  ],
  iss: () => [
    section(
      t('issTitle'),
      null,
      whenLoaded('iss', ([i]) => [
        h('p', { class: 'note' }, t('issNow', { a: num(i.alt), v: num(i.v) })),
        h(
          'div',
          { class: 'acts' },
          h('button', { class: 'btn', onclick: () => openEvent('iss') }, t('follow')),
        ),
      ]),
    ),
  ],
  aurora: () => [
    section(
      t('auTitle'),
      state.data.aurora &&
        t('auNote', {
          t: formatTime(state.data.aurora.t),
          n: Math.max(...state.data.aurora.g.subarray(90 * 360)),
          s: Math.max(...state.data.aurora.g.subarray(0, 90 * 360)),
        }),
      !state.data.aurora && shows('aurora') && waitingText('aurora'),
    ),
  ],
  orb: () => [
    section(
      t('orbTitle'),
      null,
      whenLoaded('orb', l =>
        h(
          'p',
          { class: 'note' },
          t('orbNote', {
            a: num(l.filter(o => o[10] === 'visual').length),
            b: num(l.filter(o => o[10] === 'gnss').length),
          }),
        ),
      ),
    ),
  ],
};
