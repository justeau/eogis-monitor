// The map itself, described to MapLibre: its data and its layers, from bottom to top.
// Data: c: countries, cl: their names, omt: detailed background, night, tr: paths of cyclones, ev: events and places, grid: power lines,
// hl: ring around the selected event, notes: drawings, grat: grid of coordinates, m_...: large sets of places.

const cssVariable = v =>
  getComputedStyle(document.documentElement)
    .getPropertyValue('--' + v)
    .trim();
let map,
  styleReady = false;
const featureCollection = f => ({ type: 'FeatureCollection', features: f });
// Space taken by the panel, so that the map centres places in the part that stays visible.
const panelMargins = () =>
  innerWidth > 820
    ? { right: innerWidth > 1180 ? 404 : 352, bottom: 100, left: 0, top: 0 }
    : { right: 0, left: 0, top: 50, bottom: innerHeight * 0.52 + 70 };
// The half of the world where the sun is down, from the usual approximate formulas for its position.
function nightArea() {
  const now = Date.now(),
    days = now / DAY + 2440587.5 - 2451545,
    RADIAN = Math.PI / 180,
    sunAnomaly = (357.529 + 0.98560028 * days) * RADIAN,
    sunLongitude =
      (280.459 + 0.98564736 * days + 1.915 * Math.sin(sunAnomaly) + 0.02 * Math.sin(2 * sunAnomaly)) * RADIAN,
    axisTilt = 23.439 * RADIAN;
  const declination = Math.asin(Math.sin(axisTilt) * Math.sin(sunLongitude)),
    rightAscension = Math.atan2(Math.cos(axisTilt) * Math.sin(sunLongitude), Math.cos(sunLongitude)),
    noonLongitude = (rightAscension / RADIAN - (280.46062 + 360.98564737 * days)) % 360,
    points = [];
  for (let x = -180; x <= 180; x += 2)
    points.push([x, Math.atan(-Math.cos((x - noonLongitude) * RADIAN) / Math.tan(declination)) / RADIAN]);
  const pole = declination > 0 ? -90 : 90;
  return {
    type: 'Feature',
    properties: {},
    geometry: { type: 'Polygon', coordinates: [[...points, [180, pole], [-180, pole], points[0]]] },
  };
}
// Each path is a start point followed by steps, in 1/50 of a degree.
const POWER_LINES = featureCollection(
  EMBEDDED.grid.map((l, c) => ({
    type: 'Feature',
    properties: { c },
    geometry: {
      type: 'MultiLineString',
      coordinates: l.map(p => {
        let x = 0,
          y = 0;
        const o = [];
        for (let i = 0; i < p.length; i += 2) o.push([(x += p[i]) / 50, (y += p[i + 1]) / 50]);
        return o;
      }),
    },
  })),
);
// Built again when the theme or the colour changes. Zoomed out, borders are ours; from zoom 5.5, those of the detailed background.
function buildStyle() {
  const visibilityOf = k => ({ visibility: shows(k) ? 'visible' : 'none' }),
    dark = state.theme === 'dark',
    sea = cssVariable('sea'),
    land = cssVariable('land'),
    text = cssVariable('text'),
    muted = cssVariable('muted'),
    border = dark ? '#6d6750' : '#b39f68',
    road = dark ? '#4d4836' : '#dccb97',
    halo = dark ? '#171c1d' : '#fff9e6',
    accent = cssVariable('accent'),
    font = ['Noto Sans Regular'];
  return {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    projection: { type: state.display.globe ? 'globe' : 'mercator' },
    sky: {
      'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, dark ? 0.5 : 0.25, 5, 0],
      'sky-color': dark ? '#1c3a55' : '#9cc6dc',
      'horizon-color': dark ? '#35536b' : '#e4f2f8',
    },
    sources: {
      c: { type: 'geojson', data: COUNTRIES, promoteId: 'id', tolerance: 0.2 },
      cl: {
        type: 'geojson',
        data: featureCollection(
          Object.values(countryById).map(p => ({
            type: 'Feature',
            properties: { id: p.id, en: p.en, pop: p.pop },
            geometry: { type: 'Point', coordinates: [p.x, p.y] },
          })),
        ),
      },
      omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
      night: { type: 'geojson', data: nightArea() },
      tr: { type: 'geojson', data: featureCollection([]) },
      ev: { type: 'geojson', data: featureCollection([]) },
      grid: { type: 'geojson', data: POWER_LINES },
      hl: { type: 'geojson', data: featureCollection([]) },
      notes: { type: 'geojson', data: notesToFeatures() },
      grat: { type: 'geojson', data: gridFeatures() },
      ...placeSources(),
    },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': sea } },
      { id: 'land', type: 'fill', source: 'c', paint: { 'fill-color': land, 'fill-antialias': false } },
      { id: 'landin', type: 'background', minzoom: 5.5, paint: { 'background-color': land } },
      {
        id: 'wood',
        type: 'fill',
        source: 'omt',
        'source-layer': 'landcover',
        minzoom: 5.5,
        filter: ['==', ['get', 'class'], 'wood'],
        paint: { 'fill-color': dark ? '#2b3326' : '#e2e2b4', 'fill-opacity': 0.7 },
      },
      {
        id: 'water',
        type: 'fill',
        source: 'omt',
        'source-layer': 'water',
        minzoom: 5.5,
        paint: { 'fill-color': sea },
      },
      {
        id: 'tint',
        type: 'fill',
        source: 'c',
        layout: { visibility: state.display.tint ? 'visible' : 'none' },
        paint: {
          'fill-color': accent,
          'fill-opacity': [
            'interpolate',
            ['linear'],
            ['zoom'],
            5,
            [
              'interpolate',
              ['linear'],
              ['coalesce', ['feature-state', 'n'], 0],
              0,
              0,
              1,
              0.1,
              5,
              0.26,
              15,
              0.42,
            ],
            7,
            0,
          ],
        },
      },
      {
        id: 'choro',
        type: 'fill',
        source: 'c',
        layout: { visibility: 'none' },
        paint: {
          'fill-color': cssVariable('lowc'),
          'fill-opacity': [
            'interpolate',
            ['linear'],
            ['zoom'],
            5,
            ['*', 0.8, ['coalesce', ['feature-state', 'v'], 0]],
            7,
            0,
          ],
        },
      },
      {
        id: 'road',
        type: 'line',
        source: 'omt',
        'source-layer': 'transportation',
        minzoom: 6,
        filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary']]],
        paint: { 'line-color': road, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 0.5, 12, 2.5] },
      },
      {
        id: 'road2',
        type: 'line',
        source: 'omt',
        'source-layer': 'transportation',
        minzoom: 11,
        filter: ['in', ['get', 'class'], ['literal', ['secondary', 'tertiary', 'minor']]],
        paint: { 'line-color': road, 'line-width': 1 },
      },
      {
        id: 'border',
        type: 'line',
        source: 'c',
        maxzoom: 5.5,
        paint: { 'line-color': border, 'line-width': ['interpolate', ['linear'], ['zoom'], 0, 0.5, 5, 1.1] },
      },
      {
        id: 'border2',
        type: 'line',
        source: 'omt',
        'source-layer': 'boundary',
        minzoom: 5.5,
        filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]],
        paint: { 'line-color': border, 'line-width': 1.3 },
      },
      {
        id: 'grid',
        type: 'line',
        source: 'grid',
        layout: { ...visibilityOf('grid'), 'line-join': 'round' },
        paint: {
          'line-color': cssVariable('grid'),
          'line-width': [
            'interpolate',
            ['linear'],
            ['zoom'],
            1,
            ['match', ['get', 'c'], 0, 0.5, 1, 0.9, 1.4],
            6,
            ['match', ['get', 'c'], 0, 1.2, 1, 2, 3],
          ],
          'line-opacity': 0.8,
        },
      },
      {
        id: 'cs',
        type: 'line',
        source: 'c',
        maxzoom: 7,
        filter: ['==', ['get', 'id'], ''],
        paint: { 'line-color': accent, 'line-width': 2 },
      },
      {
        id: 'night',
        type: 'fill',
        source: 'night',
        layout: { visibility: state.display.night ? 'visible' : 'none' },
        paint: {
          'fill-color': dark ? '#000814' : '#1c3550',
          'fill-opacity': dark ? 0.36 : 0.16,
          'fill-antialias': false,
        },
      },
      ...gridLayers(font),
      {
        id: 'city',
        type: 'symbol',
        source: 'omt',
        'source-layer': 'place',
        minzoom: 4.5,
        filter: [
          'any',
          ['==', ['get', 'class'], 'city'],
          ['all', ['==', ['get', 'class'], 'town'], ['>=', ['zoom'], 8]],
          ['all', ['==', ['get', 'class'], 'village'], ['>=', ['zoom'], 11]],
        ],
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name:latin'], ['get', 'name']],
          'text-font': font,
          'text-size': ['interpolate', ['linear'], ['zoom'], 4, 11, 10, 14],
          'symbol-sort-key': ['get', 'rank'],
          'text-max-width': 8,
        },
        paint: { 'text-color': text, 'text-halo-color': halo, 'text-halo-width': 1.2 },
      },
      {
        id: 'cname',
        type: 'symbol',
        source: 'cl',
        minzoom: 1.3,
        maxzoom: 7,
        filter: ['>=', ['get', 'pop'], ['step', ['zoom'], 3e7, 2, 8e6, 3, 1e6, 4, 0]],
        layout: {
          'text-field': ['get', 'en'],
          'text-font': font,
          'text-size': ['interpolate', ['linear'], ['zoom'], 1, 11, 5, 15],
          'text-max-width': 7,
          'symbol-sort-key': ['-', 0, ['get', 'pop']],
        },
        paint: {
          'text-color': dark ? '#cfc7a8' : '#5c4d1f',
          'text-halo-color': halo,
          'text-halo-width': 1.3,
        },
      },
      ...placeLayers(font),
      {
        id: 'track',
        type: 'line',
        source: 'tr',
        paint: { 'line-color': cssVariable('storm'), 'line-width': 2, 'line-dasharray': [2, 1.5] },
      },
      {
        id: 'halo',
        type: 'circle',
        source: 'ev',
        filter: ['all', ['>=', ['get', 'sev'], 2], ['!=', ['get', 'k'], 'air']],
        paint: {
          'circle-radius': ['match', ['get', 'sev'], 3, 21, 15],
          'circle-color': ['get', 'c'],
          'circle-opacity': 0.2,
          'circle-stroke-width': ['match', ['get', 'sev'], 3, 2, 0],
          'circle-stroke-color': ['get', 'c'],
        },
      },
      {
        id: 'hl',
        type: 'circle',
        source: 'hl',
        paint: {
          'circle-radius': 19,
          'circle-opacity': 0,
          'circle-stroke-width': 3,
          'circle-stroke-color': accent,
        },
      },
      {
        id: 'air',
        type: 'circle',
        source: 'ev',
        filter: ['in', ['get', 'k'], ['literal', ['air', 'wave', 'heat', 'bourse']]],
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 6, 4, 12],
          'circle-color': ['get', 'c'],
          'circle-stroke-width': 1.5,
          'circle-stroke-color': dark ? '#0b141c' : '#fff',
        },
      },
      {
        id: 'airn',
        type: 'symbol',
        source: 'ev',
        minzoom: 2.5,
        filter: ['in', ['get', 'k'], ['literal', ['air', 'wave', 'heat', 'bourse']]],
        layout: {
          'text-field': ['to-string', ['get', 'v']],
          'text-font': font,
          'text-size': 11,
          'text-allow-overlap': true,
          'text-offset': ['match', ['get', 'k'], 'bourse', ['literal', [0, 1.5]], ['literal', [0, 0]]],
        },
        paint: {
          'text-color': ['match', ['get', 'k'], 'bourse', text, '#101418'],
          'text-halo-color': halo,
          'text-halo-width': ['match', ['get', 'k'], 'bourse', 1.4, 0],
        },
      },
      {
        id: 'ev',
        type: 'symbol',
        source: 'ev',
        filter: ['!', ['in', ['get', 'k'], ['literal', ['air', 'wave', 'heat', 'bourse']]]],
        layout: {
          'icon-rotate': ['get', 'r'],
          'icon-rotation-alignment': 'viewport',
          'icon-image': ['get', 'k'],
          'icon-size': ['get', 'z'],
          'icon-allow-overlap': true,
          'icon-ignore-placement': true,
          'symbol-sort-key': ['get', 'sev'],
        },
      },
      ...noteLayers(font),
    ],
  };
}
