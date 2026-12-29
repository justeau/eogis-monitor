// The Data tab of each topic, and “My view”.

// In “My view”, the section that goes with each layer.
const SECTION_OF_LAYER = {
  ...Object.fromEntries(Object.keys(INDICATORS).map(k => [k, 'x_' + k])),
  dc: 'dcs',
  refinery: 'refin',
  airport: 'airports',
  aero: 'airports',
  bourse: 'bourse',
  heat: 'heat',
  conflict: 'conf',
  crisis: 'cris',
  refo: 'refu',
  air: 'air',
  river: 'river',
  wave: 'wave',
  lowc: 'low',
  grid: 'grid',
  nuclear: 'plants',
  plant: 'plants',
  outage: 'out',
  health: 'who',
  launch: 'launch',
  iss: 'iss',
  orb: 'orb',
  aurora: 'aurora',
};
const pickedLayers = () => LAYER_GROUPS.flatMap(p => p[1]).filter(shows),
  layerName = k => (IMAGE_LAYERS.includes(k) ? t(k) : LAYERS[k].n);
function customBody() {
  const chosen = pickedLayers();
  if (!chosen.length) return [emptyText('pickEmpty')];
  const eventLayers = chosen.filter(k => LAYERS[k]?.dated && !SECTION_OF_LAYER[k]),
    hasImage = chosen.some(k => IMAGE_LAYERS.includes(k));
  return [
    [...new Set(chosen.map(k => SECTION_OF_LAYER[k]).filter(Boolean))].map(k => SECTIONS[k]()),
    eventLayers.length > 0 && section(t('tabEvents'), null, eventList(eventLayers)),
    !eventLayers.length &&
      !chosen.some(k => SECTION_OF_LAYER[k]) &&
      emptyText(hasImage ? 'pickLegend' : 'noData'),
  ];
}
const pickBody = () => [
  h('p', { class: 'note', style: 'margin-top:12px' }, t('pickNote')),
  LAYER_GROUPS.map(([d, l, n]) =>
    section(
      n ? t(n) : TOPICS[d].n,
      null,
      h(
        'div',
        { class: 'chips' },
        l.map(k =>
          h('button', { 'aria-pressed': String(shows(k)), onclick: () => toggleLayer(k) }, layerName(k)),
        ),
      ),
    ),
  ),
  pickedLayers().length > 0 &&
    h(
      'div',
      { class: 'acts' },
      h(
        'button',
        {
          class: 'btn',
          onclick: () => {
            for (const k in state.layers.custom) state.layers.custom[k] = 0;
            savePrefs();
            drawImages();
            render();
          },
        },
        t('pickClear'),
      ),
    ),
];
const TOPIC_PAGES = {
  custom: customBody,
  conflict: () => [
    SECTIONS.conf(),
    SECTIONS.cris(),
    SECTIONS.refu(),
    section(
      t('forecasts'),
      t('forecastsNote'),
      whenLoaded('mani', l => l.map(m => infoRow(m.q, num(m.p * 100) + '%', null, m.u))),
    ),
  ],
  environment: () => [
    SECTIONS.air(),
    section(
      t('satTitle'),
      t('satNote'),
      h(
        'div',
        { class: 'chips' },
        ['sat', 'rain', 'dust', 'no2', 'seaice', 'sst'].map(k =>
          h(
            'button',
            {
              'aria-pressed': String(shows(k)),
              onclick: () => {
                toggleLayer(k);
                renderPanel(true);
              },
            },
            t(k),
          ),
        ),
      ),
    ),
    SECTIONS.river(),
    section(
      t('tabEvents'),
      null,
      eventList(['quake', 'storm', 'volcano', 'fire', 'flood', 'drought', 'ice']),
    ),
  ],
  transport: () => [
    SECTIONS.airports(),
    SECTIONS.wave(),
    section(
      t('flights'),
      t('flightsNote'),
      h(
        'div',
        { class: 'acts' },
        [
          ['Flightradar24', 'https://www.flightradar24.com/'],
          ['ADS-B Exchange', 'https://globe.adsbexchange.com/'],
          ['MarineTraffic', 'https://www.marinetraffic.com/'],
        ].map(l => h('a', { class: 'btn', href: l[1], target: '_blank', rel: 'noopener noreferrer' }, l[0])),
      ),
    ),
  ],
  energy: () => [
    SECTIONS.low(),
    compareSection(['power']),
    SECTIONS.grid(),
    SECTIONS.plants(),
    SECTIONS.refin(),
  ],
  finance: () => {
    const fx = state.data.fx,
      l = fx?.at(-1),
      f = fx?.[0],
      cur = new Intl.DisplayNames('en', { type: 'currency' });
    return [
      compareSection(['growth', 'infl', 'gdppc', 'jobless']),
      SECTIONS.bourse(),
      marketsWidget(),
      section(
        t('metals'),
        t('metalsNote'),
        whenLoaded('metal', m => m.map(q => infoRow(q[0], num(q[1], 2)))),
      ),
      section(
        t('fxTitle'),
        l &&
          t('fxNote', {
            d: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' }).format(new Date(l[0])),
          }),
        whenLoaded('fx', () =>
          ['USD', 'GBP', 'CHF', 'JPY', 'CNY', 'CAD'].map(c =>
            h(
              'div',
              { class: 'rate' },
              h('span', null, cur.of(c)),
              sparkline(fx.map(r => r[1][c])),
              h('b', null, num(l[1][c], c === 'JPY' ? 2 : 4)),
              changeText((l[1][c] / f[1][c] - 1) * 100),
            ),
          ),
        ),
      ),
      section(
        t('cryptoTitle'),
        t('cryptoNote'),
        whenLoaded('crypto', q =>
          q.map(c =>
            h(
              'div',
              { class: 'rate' },
              h('span', null, c.n),
              sparkline(c.l),
              h('b', null, num(c.p, c.p < 1000 ? 2 : 0)),
              changeText(c.d),
            ),
          ),
        ),
        h('p', { class: 'note' }, externalLink('https://www.coingecko.com/', 'Powered by CoinGecko')),
      ),
      section(
        t('fng'),
        t('fngNote'),
        whenLoaded('fng', q =>
          h(
            'div',
            { class: 'now' },
            h('b', null, q.at(-1)[0]),
            h('span', null, q.at(-1)[1]),
            sparkline(q.map(r => r[0])),
          ),
        ),
      ),
    ];
  },
  cyber: () => [
    SECTIONS.out(),
    section(
      t('iscTitle'),
      state.data.isc && t('iscNote', { d: formatDay(new Date(state.data.isc.day)), v: state.data.isc.lv }),
      whenLoaded('isc', q =>
        q.p
          .slice(0, 8)
          .map(r => infoRow(PORTS[r[0]] || 'Port ' + r[0], num(r[1]), PORTS[r[0]] && 'Port ' + r[0])),
      ),
    ),
    compareSection(['net', 'secure', 'rnd']),
    SECTIONS.dcs(),
    section(
      t('kevTitle'),
      t('kevNote'),
      whenLoaded('kev', l =>
        l.map(v =>
          infoRow(
            v.n,
            formatDay(new Date(v.d)),
            v.id + (v.r ? ', ' + t('kevRansom').toLowerCase() : ''),
            'https://nvd.nist.gov/vuln/detail/' + v.id,
          ),
        ),
      ),
    ),
  ],
  health: () => [
    SECTIONS.who(),
    compareSection(['flu', 'measles', 'vacc', 'life', 'doctors']),
    SECTIONS.air(),
    shows('heat') && SECTIONS.heat(),
  ],
  space: () => [
    SECTIONS.launch(),
    SECTIONS.iss(),
    SECTIONS.aurora(),
    SECTIONS.orb(),
    section(
      t('kpTitle'),
      null,
      whenLoaded('kp', ({ kp }) => {
        const k = kp.at(-1)[1];
        return [
          h(
            'p',
            { class: 'now' },
            h('b', null, num(k, 1)),
            t(k >= 5 ? 'kpStorm' : k >= 4 ? 'kpActive' : 'kpCalm'),
          ),
          h(
            'div',
            { class: 'kp', role: 'img', 'aria-label': t('kpNote') },
            kp.map(r =>
              h('i', {
                class: r[1] >= 5 ? 'hi' : '',
                style: `height:${(r[1] / 9) * 100}%`,
                title: `${formatDateTime(r[0])}: ${num(r[1], 1)}`,
              }),
            ),
          ),
          h(
            'div',
            { class: 'axis' },
            h('span', null, formatDay(kp[0][0])),
            h('span', null, formatDay(kp.at(-1)[0])),
          ),
          h('p', { class: 'note', style: 'margin-top:8px' }, t('kpNote')),
        ];
      }),
    ),
    section(
      t('swTitle'),
      'NOAA Space Weather Prediction Center',
      whenLoaded('kp', d => d.al.map(a => infoRow(a.m, ago(a.t)))),
    ),
  ],
};
