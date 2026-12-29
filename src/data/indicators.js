// Countries compared: one figure per country, coloured on the map and ranked in the panel.

// n: name, u: unit, d: decimals, r: range of the colours, tk: marks of the legend, q: what it means.
// log: 1 for figures that go from tens to thousands. w: World Bank code, enough to add another of its figures.
const INDICATORS = {
  growth: {
    n: 'Economic growth',
    u: '% a year',
    d: 1,
    r: [-2, 8],
    tk: ['−2', '3', '8+'],
    w: 'NY.GDP.MKTP.KD.ZG',
    q: 'Change in gross domestic product over one year, after inflation',
  },
  infl: {
    n: 'Inflation',
    u: '% a year',
    d: 1,
    r: [0, 20],
    tk: ['0', '10', '20+'],
    w: 'FP.CPI.TOTL.ZG',
    q: 'Rise in consumer prices over one year',
  },
  gdppc: {
    n: 'Wealth per person',
    u: 'dollars',
    d: 0,
    r: [1e3, 1e5],
    log: 1,
    tk: ['1k', '10k', '100k+'],
    w: 'NY.GDP.PCAP.PP.CD',
    q: 'Gross domestic product per person, adjusted for local prices',
  },
  jobless: {
    n: 'Unemployment',
    u: '%',
    d: 1,
    r: [0, 20],
    tk: ['0', '10', '20+'],
    w: 'SL.UEM.TOTL.ZS',
    q: 'Share of the labour force without a job, ILO estimate',
  },
  power: {
    n: 'Access to electricity',
    u: '%',
    d: 0,
    r: [0, 100],
    tk: ['0', '50', '100'],
    w: 'EG.ELC.ACCS.ZS',
    q: 'Share of people with electricity',
  },
  net: {
    n: 'Internet users',
    u: '%',
    d: 0,
    r: [0, 100],
    tk: ['0', '50', '100'],
    w: 'IT.NET.USER.ZS',
    q: 'Share of people who used the internet in the last three months',
  },
  secure: {
    n: 'Secure servers',
    u: 'per million people',
    d: 0,
    r: [10, 1e5],
    log: 1,
    tk: ['10', '1k', '100k+'],
    w: 'IT.NET.SECR.P6',
    q: 'Servers with a trusted encryption certificate',
  },
  rnd: {
    n: 'Research spending',
    u: '% of GDP',
    d: 1,
    r: [0, 4],
    tk: ['0', '2', '4+'],
    w: 'GB.XPD.RSDV.GD.ZS',
    q: 'Research and development, public and private',
  },
  life: {
    n: 'Life expectancy',
    u: 'years',
    d: 1,
    r: [55, 85],
    tk: ['55', '70', '85'],
    w: 'SP.DYN.LE00.IN',
    q: 'Average length of life expected at birth',
  },
  doctors: {
    n: 'Doctors',
    u: 'per 1,000 people',
    d: 1,
    r: [0, 5],
    tk: ['0', '2.5', '5+'],
    w: 'SH.MED.PHYS.ZS',
    q: 'Physicians per 1,000 people',
  },
  vacc: {
    n: 'Measles vaccination',
    u: '% of children',
    d: 0,
    r: [40, 100],
    tk: ['40', '70', '100'],
    w: 'SH.IMM.MEAS',
    q: 'Children aged 12 to 23 months who are vaccinated. 95% stops the spread',
  },
  measles: {
    n: 'Measles cases',
    u: 'in a year',
    d: 0,
    r: [10, 1e5],
    log: 1,
    tk: ['10', '1k', '100k+'],
    q: 'Cases reported to the World Health Organization',
  },
  flu: {
    n: 'Flu activity',
    u: '% of tests',
    d: 0,
    r: [0, 40],
    tk: ['0', '20', '40+'],
    q: 'Share of samples positive for influenza over the last weeks reported, for countries with at least 30 samples',
  },
};
for (const [k, v] of Object.entries(INDICATORS)) {
  LAYERS[k] = { n: v.n, choro: 1, i: LAYERS.lowc.i };
  addShade(k, v);
  // Some cached copies at the World Bank lack the header that lets a page read them: a second address gets a fresh one.
  if (v.w)
    SOURCES[k] = {
      name: 'World Bank',
      label: v.n,
      every: 7 * DAY,
      calm: 1,
      home: 'https://data.worldbank.org/indicator/' + v.w,
      on: () => shows(k) || state.compared[state.topic] === k,
      async load() {
        const u = `https://api.worldbank.org/v2/country/all/indicator/${v.w}?format=json&mrnev=1&per_page=`,
          d = await getJSON(u + 400).catch(() => getJSON(u + 500)),
          out = {},
          min = new Date().getUTCFullYear() - 10;
        for (const r of d[1] || []) {
          const c = idByIso3[r.countryiso3code];
          if (c && r.value != null && +r.date >= min) out[c] = [r.value, r.date];
        }
        if (Object.keys(out).length < 60) throw new Error('empty');
        return out;
      },
    };
}
// Gives a figure its at(): from a value to a strength of colour, between 0.06 and 1.
function addShade(k, indicator) {
  indicator.at = x => {
    const [a, b] = indicator.r,
      f = indicator.log ? Math.log10(Math.max(x, a) / a) / Math.log10(b / a) : (x - a) / (b - a);
    return 0.06 + 0.94 * Math.max(0, Math.min(1, f));
  };
}
SOURCES.measles = {
  name: 'WHO, Our World in Data',
  label: 'Measles cases',
  every: 7 * DAY,
  calm: 1,
  home: 'https://ourworldindata.org/grapher/reported-cases-of-measles',
  on: () => shows('measles') || state.compared[state.topic] === 'measles',
  async load() {
    const r = await fetch(
      'https://ourworldindata.org/grapher/reported-cases-of-measles.csv?csvType=filtered&tab=map&useColumnShortNames=true',
      { signal: AbortSignal.timeout(30000), credentials: 'omit' },
    );
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const out = {};
    for (const l of (await r.text()).trim().split(/\r?\n/).slice(1)) {
      const c = l.replace(/^"[^"]*"/, 'x').split(','),
        id = idByIso3[c[1]];
      if (id && c[3] !== '') out[id] = [+c[3], c[4] || c[2]];
    }
    if (Object.keys(out).length < 60) throw new Error('empty');
    return out;
  },
};
SOURCES.flu = {
  name: 'WHO FluNet',
  label: 'Flu activity',
  every: 12 * HOUR,
  calm: 1,
  home: 'https://www.who.int/tools/flunet',
  on: () => shows('flu') || state.compared[state.topic] === 'flu',
  async load() {
    const from = new Date(Date.now() - 42 * DAY).toISOString().slice(0, 10),
      d = await getJSON(
        `https://xmart-api-public.who.int/FLUMART/VIW_FNT?$filter=ISO_WEEKSTARTDATE%20ge%20${from}T00:00:00Z&$select=ISO2,ISO_YEAR,ISO_WEEK,INF_ALL,SPEC_PROCESSED_NB&$format=json`,
        45000,
      ),
      n = {},
      out = {};
    for (const r of d.value)
      if (countryById[r.ISO2] && r.SPEC_PROCESSED_NB > 0) {
        const q = (n[r.ISO2] ||= [0, 0, 0]);
        q[0] += r.INF_ALL || 0;
        q[1] += r.SPEC_PROCESSED_NB;
        q[2] = Math.max(q[2], r.ISO_YEAR * 100 + r.ISO_WEEK);
      }
    for (const [c, q] of Object.entries(n))
      if (q[1] >= 30 && q[0] <= q[1]) out[c] = [(q[0] / q[1]) * 100, 'to week ' + (q[2] % 100)];
    if (Object.keys(out).length < 15) throw new Error('empty');
    return out;
  },
};
const indicatorValue = (k, v) => num(v[0], INDICATORS[k].d) + (/^%/.test(INDICATORS[k].u) ? '%' : '');
// Highest and lowest among countries of more than two million people
function highestAndLowest(k) {
  const indicator = INDICATORS[k],
    values = state.data[k],
    ranked = Object.keys(values)
      .filter(c => countryById[c]?.pop > 2e6)
      .sort((a, b) => values[b][0] - values[a][0]),
    barRow = c =>
      h(
        'div',
        null,
        h('span', { title: countryName(c) }, countryName(c)),
        h(
          'i',
          null,
          h('b', {
            style: `width:${Math.max(2, ((indicator.at(values[c][0]) - 0.06) / 0.94) * 100)}%;background:var(--${k})`,
          }),
        ),
        h('em', { title: String(values[c][1]) }, indicatorValue(k, values[c])),
      );
  const zeros = ranked.filter(c => !values[c][0]).length,
    showHighest = ranked.length < 7 || values[ranked[0]][0] !== values[ranked[6]][0],
    lowest = zeros > 5 ? [] : ranked.slice(showHighest ? -6 : -10).reverse(),
    years = ranked
      .map(c => values[c][1])
      .filter(y => /^\d{4}$/.test(y))
      .sort();
  return [
    h(
      'p',
      { class: 'note' },
      `${indicator.q}. ${years.length ? (years[0] === years.at(-1) ? years[0] : `Latest year of each country, mostly ${years[years.length >> 1]}`) + '. ' : ''}${SOURCES[k].name}.`,
    ),
    showHighest && [
      h('h3', { class: 'sub' }, t('highest')),
      h('div', { class: 'bars' }, ranked.slice(0, 6).map(barRow)),
    ],
    lowest.length > 0 && [
      h('h3', { class: 'sub' }, t('lowest')),
      h('div', { class: 'bars' }, lowest.map(barRow)),
    ],
  ];
}
// One section per topic: the chosen figure is also the one coloured on the map.
function compareSection(keys) {
  const shown =
    keys.find(shows) || (keys.includes(state.compared[state.topic]) ? state.compared[state.topic] : keys[0]);
  if (state.compared[state.topic] !== shown) {
    state.compared[state.topic] = shown;
    setTimeout(() => load(shown));
  }
  return section(
    t('compare'),
    null,
    keys.length > 1 &&
      h(
        'div',
        { class: 'chips' },
        keys.map(key =>
          h(
            'button',
            {
              'aria-pressed': String(key === shown),
              onclick: () => {
                state.compared[state.topic] = key;
                if (!shows(key)) toggleLayer(key);
                else renderPanel(true);
              },
            },
            INDICATORS[key].n,
          ),
        ),
      ),
    whenLoaded(shown, () => highestAndLowest(shown)),
  );
}
