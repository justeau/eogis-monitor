// Large sets of places, embedded in the page: airports, airfields, power plants, data centres, refineries.
// They are kept as lists rather than one object per place, to stay light with 60,000 of them.

const FUELS = [
  ['Coal', '#6b7280'],
  ['Gas', '#9a5fd0'],
  ['Oil', '#d0483e'],
  ['Hydro', '#1f7fd1'],
  ['Wind', '#18a999'],
  ['Solar', '#f0b400'],
  ['Biomass', '#6f9e3a'],
  ['Geothermal', '#c2571a'],
  ['Other', '#a3a3a3'],
];
// n: names, X and Y: positions, N: count. Then, depending on the set, o: operators, c: airport codes,
// l: 1 for a large airport, w: megawatts, f: number of the fuel in FUELS.
// In the file, each position is the difference with the one before, times s; ~ and ^ stand for two frequent words.
const PLACE_SETS = {};
for (const [k, set] of Object.entries(EMBEDDED.mass)) {
  const n = set.n.split('|').map(s => s.replace(/~$/, ' Airport').replace(/\^$/, ' Airfield')),
    X = [],
    Y = [];
  let x = 0,
    y = 0;
  for (let i = 0; i < set.p.length; i += 2) {
    X.push((x += set.p[i]) / set.s);
    Y.push((y += set.p[i + 1]) / set.s);
  }
  PLACE_SETS[k] = { n, X, Y, o: set.o?.split('|'), c: set.c, l: set.l, w: set.w, f: set.f, N: n.length };
}
const PLACE_SET_SOURCES = {
  airport: ['OurAirports', 'https://ourairports.com/'],
  aero: ['OurAirports', 'https://ourairports.com/'],
  plant: [
    'WRI, Global Power Plant Database',
    'https://datasets.wri.org/datasets/global-power-plant-database',
  ],
  dc: ['OpenStreetMap', 'https://www.openstreetmap.org/'],
  refinery: ['OpenStreetMap', 'https://www.openstreetmap.org/'],
};
function placeDetails(k, set, i) {
  if (k === 'airport')
    return [
      ['IATA code', set.c[i]],
      ['Size', set.l[i] ? 'Large' : 'Medium'],
    ];
  if (k === 'plant')
    return [
      ['Capacity', num(set.w[i]) + ' MW'],
      ['Energy source', FUELS[set.f[i]][0]],
    ];
  return set.o?.[i] ? [['Operator', set.o[i]]] : [];
}
// The id of a place is m:<set>:<number>.
function placeById(id) {
  const [, k, i] = String(id).match(/^m:(\w+):(\d+)$/) || [],
    set = PLACE_SETS[k];
  if (!set || !(i < set.N)) return null;
  return {
    id,
    k,
    nm: set.n[i],
    x: set.X[i],
    y: set.Y[i],
    iso: [],
    info: placeDetails(k, set, i),
    src: PLACE_SET_SOURCES[k][0],
    url: set.o ? `https://www.openstreetmap.org/#map=16/${set.Y[i]}/${set.X[i]}` : PLACE_SET_SOURCES[k][1],
  };
}
let searchableNames;
// For the search: at most three per set.
const findPlaces = (text, max) => {
  searchableNames ||= ['airport', 'refinery', 'dc', 'plant', 'aero'].map(k => [
    k,
    PLACE_SETS[k].n.map((n, i) => simplify(k === 'airport' ? n + ' ' + PLACE_SETS[k].c[i] : n)),
  ]);
  const out = [];
  for (const [k, names] of searchableNames) {
    let count = 0;
    for (let i = 0; i < names.length && count < 3 && out.length < max; i++)
      if (names[i].includes(text)) {
        out.push(placeById(`m:${k}:${i}`));
        count++;
      }
  }
  return out;
};
const placeFeatures = k => {
  const set = PLACE_SETS[k];
  return featureCollection(
    set.n.map((n, i) => ({
      type: 'Feature',
      properties: {
        id: `m:${k}:${i}`,
        k,
        n,
        ...(set.l && { l: set.l[i] }),
        ...(set.w && { w: set.w[i], f: set.f[i] }),
      },
      geometry: { type: 'Point', coordinates: [set.X[i], set.Y[i]] },
    })),
  );
};
const placeSources = () =>
  Object.fromEntries(
    Object.keys(PLACE_SETS).map(k => [
      'm_' + k,
      { type: 'geojson', data: featureCollection([]), tolerance: 0 },
    ]),
  );
const byZoom = (...s) => ['interpolate', ['linear'], ['zoom'], ...s];
// Three map layers per set: mc_ a circle, then mi_ an icon and mn_ a name when zooming in.
function placeLayers(font) {
  const edge = state.theme === 'dark' ? '#0b141c' : '#ffffff',
    hidden = { visibility: 'none' },
    powerRoot = ['sqrt', ['get', 'w']],
    largeOr = (a, b) => ['match', ['get', 'l'], 1, a, b];
  const radius = {
    aero: byZoom(1, 0.8, 4, 1.7, 8, 4, 12, 6),
    airport: byZoom(1, largeOr(2.3, 1.2), 4, largeOr(5, 2.6), 6, largeOr(10, 7)),
    plant: byZoom(1, ['*', 0.065, powerRoot], 4, ['*', 0.14, powerRoot], 8, ['*', 0.26, powerRoot]),
    dc: byZoom(1, 1.8, 4, 3.5, 7, 9),
    refinery: byZoom(1, 2.8, 4, 6, 6, 9),
  };
  return ['aero', 'plant', 'dc', 'refinery', 'airport']
    .flatMap(k => {
      const colour =
          k === 'plant'
            ? ['match', ['get', 'f'], ...FUELS.slice(0, -1).flatMap((f, i) => [i, f[1]]), FUELS.at(-1)[1]]
            : cssVariable(k),
        source = 'm_' + k;
      return [
        {
          id: 'mc_' + k,
          type: 'circle',
          source: source,
          layout: hidden,
          paint: {
            'circle-radius': radius[k],
            'circle-color': colour,
            'circle-opacity': k === 'plant' ? 0.72 : 0.9,
            'circle-stroke-color': edge,
            'circle-stroke-width':
              k === 'aero' ? byZoom(5, 0, 8, 1) : byZoom(1, k === 'plant' ? 0.2 : 0.4, 5, 1),
          },
        },
        LAYERS[k].i &&
          k !== 'plant' &&
          k !== 'aero' && {
            id: 'mi_' + k,
            type: 'symbol',
            source: source,
            minzoom: k === 'airport' ? 5 : 4.5,
            layout: {
              ...hidden,
              'icon-image': 'w_' + k,
              'icon-size': byZoom(4, 0.15, 7, k === 'airport' ? 0.32 : 0.23),
              'icon-allow-overlap': true,
              'icon-ignore-placement': true,
            },
          },
        {
          id: 'mn_' + k,
          type: 'symbol',
          source: source,
          minzoom: { airport: 6.5, refinery: 7, plant: 8, dc: 10, aero: 8.5 }[k],
          layout: {
            ...hidden,
            'text-field': ['get', 'n'],
            'text-font': font,
            'text-size': 11.5,
            'text-variable-anchor': ['top', 'bottom', 'left', 'right'],
            'text-radial-offset': 1,
            'text-max-width': 9,
          },
          paint: { 'text-color': cssVariable('text'), 'text-halo-color': edge, 'text-halo-width': 1.4 },
        },
      ];
    })
    .filter(Boolean);
}
const placeCircles = Object.keys(PLACE_SETS).map(k => 'mc_' + k);
let placesSent = new Set(); // sets already sent to the map since the last style change
function drawPlaces() {
  for (const k in PLACE_SETS) {
    const on = shows(k);
    if (on && !placesSent.has(k)) {
      map.getSource('m_' + k).setData(placeFeatures(k));
      placesSent.add(k);
    }
    for (const p of ['mc_', 'mi_', 'mn_'])
      if (map.getLayer(p + k)) map.setLayoutProperty(p + k, 'visibility', on ? 'visible' : 'none');
  }
}
