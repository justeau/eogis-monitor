// Turning layers and display options on and off.

function toggleLayer(k) {
  state.layers[state.topic][k] = shows(k) ? 0 : 1;
  // A country has one colour at a time.
  if (shows(k) && LAYERS[k]?.choro)
    for (const o in COUNTRY_SHADES) if (o !== k) state.layers[state.topic][o] = 0;
  savePrefs();
  loadAll();
  if (IMAGE_LAYERS.includes(k)) drawImages();
  render();
  renderSources();
}
const displaySwitch = k =>
  h(
    'button',
    {
      class: 'lay',
      'data-f': 'o' + k,
      'aria-pressed': String(!!state.display[k]),
      onclick: () => {
        toggleDisplay(k);
        renderAppearance();
        renderTools();
      },
    },
    t(k),
    h('i', { class: 'sw' }),
  );
function toggleDisplay(k) {
  state.display[k] = state.display[k] ? 0 : 1;
  savePrefs();
  renderSide();
  if (!map || !styleReady) return;
  if (k === 'globe') map.setProjection({ type: state.display.globe ? 'globe' : 'mercator' });
  else if (k === 'tint') drawMap();
  else if (k === 'info') renderScale();
  else if (k === 'grat') {
    for (const l of ['grat', 'gratl'])
      map.setLayoutProperty(l, 'visibility', state.display.grat ? 'visible' : 'none');
    drawGrid();
  } else map.setLayoutProperty(k, 'visibility', state.display[k] ? 'visible' : 'none');
}
