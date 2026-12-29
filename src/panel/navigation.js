// Moving around: to a place, an event, a country, a topic, and back.

const flyTo = (x, y, z) =>
  map &&
  x != null &&
  map.flyTo({
    center: [x, y],
    zoom: z,
    duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1400,
  });

// ---------- Panel ----------
const setView = v => {
  state.view = v;
  renderPanel();
  drawMap();
  $('.body')?.scrollTo(0, 0);
};
function openEvent(id, go = true) {
  const event = findPoint(id);
  if (!event) return;
  withCountry(event);
  setView({ type: 'ev', id, from: state.view });
  if (go)
    flyTo(event.x, event.y, Math.max(map?.getZoom() || 0, event.k === 'iss' || event.k === 'orb' ? 2.2 : 4));
}
function openCountry(id, go = true) {
  const country = countryById[id];
  if (!country) return;
  setView({ type: 'c', id, from: state.view });
  if (go) {
    // Frames the largest part of the country, leaving out its distant islands.
    const box = country.boxes.reduce((largest, q) =>
      (q[2] - q[0]) * (q[3] - q[1]) > (largest[2] - largest[0]) * (largest[3] - largest[1]) ? q : largest,
    );
    flyTo(
      country.x,
      country.y,
      Math.max(1.8, Math.min(6, 7.2 - Math.log2(Math.max(box[2] - box[0], (box[3] - box[1]) * 1.5, 1)))),
    );
  }
}
const goBack = () => {
  state.view = state.view?.from || null;
  renderPanel();
  drawMap();
};
function openTopic(d) {
  state.topic = d;
  state.view = null;
  state.shown = 60;
  savePrefs();
  drawImages();
  loadAll();
  render();
  renderPanel();
  $('.body').scrollTop = 0;
  renderSources();
}
