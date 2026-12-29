// Legend: only what is coloured on the map right now.

// Colour of a layer at a given strength, over the colour of the land.
const landMix = (c, a) => `color-mix(in srgb, var(--${c}) ${Math.round(a * 100)}%, var(--land))`;
// Continuous scale. ticks: [position from 0 to 1, text].
const gradientScale = (cols, ticks, soft) => [
  h('i', { class: 'ramp', style: `background:linear-gradient(90deg,${cols.join(',')})` }),
  h(
    'div',
    { class: 'tks' + (soft ? ' soft' : '') },
    ticks.map(([p, v]) =>
      h(
        'span',
        { style: p <= 0 ? 'left:0' : p >= 1 ? 'right:0' : `left:${p * 100}%;transform:translateX(-50%)` },
        v,
      ),
    ),
  ),
];
// Scale in steps; each tick is written between two colours.
const stepScale = (cols, ticks) => [
  h(
    'i',
    { class: 'ramp seg' },
    cols.map(c => h('b', { style: 'background:' + c })),
  ),
  h(
    'div',
    { class: 'tks' },
    ticks.map((v, i) =>
      h('span', { style: `left:${((i + 1) / cols.length) * 100}%;transform:translateX(-50%)` }, v),
    ),
  ),
];
const imageScale = k => IMAGE_SCALES[k].split(' ').map(c => '#' + c),
  evenTicks = l => l.map((v, i) => [i / (l.length - 1), v]);
const RAIN_TICKS = [
  [0, '0.1'],
  [0.367, '1'],
  [0.734, '10'],
  [1, '50+'],
];
function legendItems() {
  const words = t('lg'),
    isWideView = (map?.getZoom() || 0) < 7,
    shade = Object.keys(COUNTRY_SHADES).find(shows),
    out = [],
    addSection = (n, u, ...b) =>
      out.push(h('section', null, h('h3', null, n, u && h('small', null, u)), ...b));
  if (state.background === 's1')
    addSection(
      'Sentinel-1',
      '',
      h(
        'div',
        { class: 'keys' },
        words.s1.map(([c, n]) => h('span', null, h('i', { style: 'background:#' + c }), n)),
      ),
    );
  if (isWideView && shade === 'lowc')
    addSection(
      LAYERS.lowc.n,
      '%',
      gradientScale([landMix('lowc', 0.05), landMix('lowc', 0.8)], evenTicks(['0', '50', '100'])),
    );
  if (isWideView && shade === 'refo')
    addSection(
      LAYERS.refo.n,
      words.refu,
      gradientScale(
        [landMix('refo', 0.08), landMix('refo', 0.8)],
        [
          [0, '1k'],
          [0.263, '10k'],
          [0.526, '100k'],
          [0.789, '1M'],
          [1, '6M+'],
        ],
      ),
    );
  if (isWideView && !shade && state.display.tint)
    addSection(
      t('tint'),
      words.news,
      gradientScale(
        [landMix('accent', 0.1), landMix('accent', 0.26), landMix('accent', 0.42)],
        evenTicks(['1', '5', '15+']),
      ),
    );
  if (isWideView && INDICATORS[shade])
    addSection(
      INDICATORS[shade].n,
      INDICATORS[shade].u,
      gradientScale([landMix(shade, 0.05), landMix(shade, 0.8)], evenTicks(INDICATORS[shade].tk)),
      h('p', { class: 'ends' }, words.gap),
    );
  if (shows('plant'))
    addSection(
      LAYERS.plant.n,
      '',
      h(
        'div',
        { class: 'keys two' },
        FUELS.map(([n, c]) => h('span', null, h('i', { style: 'background:' + c }), n)),
      ),
      h('p', { class: 'ends' }, words.plant),
    );
  if (shows('bourse'))
    addSection(
      LAYERS.bourse.n,
      '',
      h(
        'div',
        { class: 'keys' },
        [
          ['bourse', words.open],
          ['shut', words.shut],
        ].map(([c, n]) => h('span', null, h('i', { style: `background:var(--${c})` }), n)),
      ),
    );
  if (shows('heat'))
    addSection(
      LAYERS.heat.n,
      '°C',
      stepScale(
        HEAT_LEVELS.map(a => a[1]),
        HEAT_LEVELS.slice(0, -1).map(a => a[0]),
      ),
    );
  if (shows('air'))
    addSection(
      LAYERS.air.n,
      'US AQI',
      stepScale(
        AIR_LEVELS.map(a => a[1]),
        AIR_LEVELS.slice(0, -1).map(a => a[0]),
      ),
      h('p', { class: 'ends' }, h('span', null, words.air[0]), h('span', null, words.air[1])),
    );
  if (shows('wave'))
    addSection(LAYERS.wave.n, 'm', stepScale([0, 2, 3, 5, 7].map(waveColour), ['1', '2.5', '4', '6']));
  if (shows('grid'))
    addSection(
      LAYERS.grid.n,
      'kV',
      h(
        'div',
        { class: 'wires' },
        [
          ['330+', 1],
          ['500+', 2],
          ['700+', 4],
        ].map(([n, w]) => h('span', null, h('i', { style: `height:${w}px` }), n)),
      ),
    );
  if (shows('radar')) addSection(t('radar'), '', gradientScale(imageScale('radar'), evenTicks(words.radar)));
  if (shows('rain'))
    addSection(
      t('rain'),
      'mm per hour',
      h('p', { class: 'ends' }, words.rain),
      gradientScale(imageScale('rain'), RAIN_TICKS),
      h('p', { class: 'ends' }, words.snow),
      gradientScale(imageScale('snow'), RAIN_TICKS),
    );
  if (shows('dust')) addSection(t('dust'), '', gradientScale(imageScale('dust'), evenTicks(words.dust)));
  if (shows('no2'))
    addSection(
      t('no2'),
      '10¹⁵ molecules/cm²',
      gradientScale(imageScale('no2'), evenTicks(['0', '5', '10', '15', '20+'])),
    );
  if (shows('seaice'))
    addSection(
      t('seaice'),
      '% of the surface',
      gradientScale(imageScale('seaice'), evenTicks(['0', '25', '50', '75', '100'])),
    );
  if (shows('sst'))
    addSection(t('sst'), '°C', gradientScale(imageScale('sst'), evenTicks(['0', '8', '16', '24', '32+'])));
  if (shows('aurora') && state.data.aurora)
    addSection(
      t('aurora'),
      words.aurora,
      gradientScale(
        [3, 25, 50, 75, 100].map(
          v =>
            `rgba(${Math.round(Math.min(255, v * 2.4))},205,110,${(Math.min(225, 25 + v * 4.5) / 255).toFixed(2)})`,
        ),
        [
          [0, '3%'],
          [0.485, '50%'],
          [1, '100%'],
        ],
      ),
    );
  return out;
}
function renderLegend() {
  const box = $('#legend'),
    sections = legendItems(),
    scroll = $('#legend .lgb')?.scrollTop || 0,
    hadFocus = box.contains(document.activeElement);
  box.hidden = !sections.length;
  if (!sections.length) return;
  box.replaceChildren(
    h(
      'button',
      {
        'aria-expanded': String(!!state.legendOpen),
        onclick: () => {
          state.legendOpen = !state.legendOpen;
          savePrefs();
          renderLegend();
        },
      },
      t('legend'),
      h(
        'svg',
        { viewBox: '0 0 20 20', 'aria-hidden': 'true' },
        h('path', { d: state.legendOpen ? 'M5 8l5 5 5-5' : 'M5 12l5-5 5 5' }),
      ),
    ),
    state.legendOpen ? h('div', { class: 'lgb' }, sections) : '',
  );
  if (state.legendOpen) $('#legend .lgb').scrollTop = scroll;
  if (hadFocus) box.querySelector('button').focus();
}
