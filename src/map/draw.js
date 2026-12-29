// Refreshes what is on the map.

// Countries that have a colour now, to be cleared before the next one.
let tintedCountries = [],
  shadedCountries = [];
const ICON_SIZES = {
  nuclear: 0.62,
  plant: 0.5,
  port: 0.5,
  airport: 0.52,
  river: 0.7,
  orb: 0.5,
  launch: 0.85,
  iss: 1.1,
  conflict: 0.72,
};
const pointFeature = (e, properties) => ({
  type: 'Feature',
  properties,
  geometry: { type: 'Point', coordinates: [e.x, e.y] },
});
function iconSize(e) {
  if (e.k === 'quake') return Math.min(1.15, 0.25 + Math.max(0, e.mag - 2.5) * 0.16);
  if (e.sev != null) return [e.k === 'fire' ? 0.42 : 0.7, 0.78, 0.9, 1.05][e.sev];
  return ICON_SIZES[e.k] || 0.6;
}
// Text written on the round markers
function markerText(e) {
  if (e.k === 'wave') return e.v.toFixed(1);
  if (e.k === 'bourse') return e.code;
  if (e.k === 'heat') return e.v + '°';
  return Math.min(500, e.v || 0);
}
function markerColour(e) {
  if (e.k === 'air') return airLevel(e.v)[1];
  if (e.k === 'wave') return waveColour(e.v);
  if (e.k === 'heat') return heatLevel(e.v)[1];
  if (e.k === 'bourse') return cssVariable(e.open ? 'bourse' : 'shut');
  return cssVariable(e.k);
}
// Path of a cyclone. Longitudes go on past 180° instead of jumping to -180°, which would draw a line across the map.
function trackFeature(e) {
  let shift = 0;
  const points = e.track.map((p, i, all) => {
    if (i) {
      const step = p[0] - all[i - 1][0];
      if (step > 180) shift -= 360;
      if (step < -180) shift += 360;
    }
    return [p[0] + shift, p[1]];
  });
  return { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: points } };
}
// Puts the current events, colours and selection on the map.
function drawMap() {
  if (!map || !styleReady) return;
  const events = visibleEvents().filter(e => e.x != null);
  const places = Object.keys(LAYERS)
    .filter(k => !LAYERS[k].dated && !LAYERS[k].line && !LAYERS[k].choro && !PLACE_SETS[k] && shows(k))
    .flatMap(pointsOf);
  const markers = [...places, ...events].map(e =>
    pointFeature(e, {
      id: e.id,
      k: e.k,
      sev: e.sev ?? -1,
      z: iconSize(e),
      r: e.rot || 0,
      v: markerText(e),
      c: markerColour(e),
    }),
  );
  map.getSource('ev').setData(featureCollection(markers));
  map
    .getSource('tr')
    .setData(featureCollection(events.filter(e => e.track && e.k === 'storm').map(trackFeature)));

  // Countries in the news: n is the number of articles.
  for (const id of tintedCountries) map.setFeatureState({ source: 'c', id }, { n: 0 });
  const articleCount = {};
  for (const a of visibleArticles()) for (const c of a.iso) articleCount[c] = (articleCount[c] || 0) + 1;
  tintedCountries = Object.keys(articleCount);
  for (const id of tintedCountries) map.setFeatureState({ source: 'c', id }, { n: articleCount[id] });

  // Selection
  const v = state.view,
    selected = v?.type === 'ev' && findPoint(v.id);
  map
    .getSource('hl')
    .setData(featureCollection(selected && selected.x != null ? [pointFeature(selected, {})] : []));
  map.setFilter('cs', ['==', ['get', 'id'], v?.type === 'c' ? v.id : '']);

  // A figure per country: v is the strength of the colour, from 0 to 1.
  const shade = Object.keys(COUNTRY_SHADES).find(shows);
  for (const id of shadedCountries) map.setFeatureState({ source: 'c', id }, { v: 0 });
  shadedCountries = [];
  if (shade) {
    for (const [id, v] of COUNTRY_SHADES[shade]())
      if (countryById[id]) {
        map.setFeatureState({ source: 'c', id }, { v });
        shadedCountries.push(id);
      }
    map.setPaintProperty('choro', 'fill-color', cssVariable(shade));
  }
  map.setLayoutProperty('grid', 'visibility', shows('grid') ? 'visible' : 'none');
  map.setLayoutProperty('choro', 'visibility', shade ? 'visible' : 'none');
  map.setLayoutProperty('tint', 'visibility', state.display.tint && !shade ? 'visible' : 'none');
  map.getSource('night').setData(nightArea());
  drawPlaces();
}
