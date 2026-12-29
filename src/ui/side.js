// The card on the left: topics, map backgrounds, layers and display switches.

function renderSide() {
  const period = currentRange(),
    counts = {},
    topic = TOPICS[state.topic];
  for (const e of state.events) if (isInRange(e, period)) counts[e.k] = (counts[e.k] || 0) + 1;
  $('#doms').replaceChildren(
    ...Object.entries(TOPICS).map(([k, v]) =>
      h('button', { 'aria-pressed': String(state.topic === k), onclick: () => openTopic(k) }, v.n),
    ),
  );
  if (innerWidth < 768) {
    const b = $('#doms [aria-pressed=true]'),
      box = $('#side');
    box.scrollLeft += b.getBoundingClientRect().left - box.getBoundingClientRect().left - 12;
  }
  const EYE =
      'M10 4.500c4 0 7 2.900 8.500 5.500-1.500 2.600-4.500 5.500-8.500 5.500S3 12.600 1.500 10C3 7.400 6 4.500 10 4.500z',
    PUPIL = 'M10 7.300a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400z';
  const eye = on =>
    h(
      'svg',
      { class: 'ic eye', viewBox: '0 0 20 20', 'aria-hidden': 'true' },
      h('path', { d: EYE }),
      h('path', { d: on ? PUPIL : 'M3.500 16.500l13-13', class: on ? 'pu' : '' }),
    );
  // Images on the map: an eye for shown or hidden, and a switch between full and half strength.
  const image = k => {
    const on = shows(k),
      half = !!state.half[k];
    return h(
      'div',
      { class: 'img' },
      h(
        'button',
        { class: 'lay', 'data-l': k, 'aria-pressed': String(on), onclick: () => toggleLayer(k) },
        eye(on),
        h('span', null, t(k)),
      ),
      on &&
        h(
          'button',
          {
            class: 'half',
            'data-h': k,
            'aria-pressed': String(half),
            'aria-label': `${t(k)}: ${t('half')}`,
            title: t('half'),
            onclick: () => {
              state.half[k] = half ? 0 : 1;
              savePrefs();
              if (map?.getLayer(k)) map.setPaintProperty(k, 'raster-opacity', state.half[k] ? 0.5 : 1);
              renderSide();
              $(`[data-h=${k}]`)?.focus();
            },
          },
          half ? '50%' : '100%',
        ),
    );
  };
  const row = k => {
    if (IMAGE_LAYERS.includes(k)) return image(k);
    const on = shows(k),
      count = LAYERS[k].dated
        ? counts[k] || 0
        : LAYERS[k].line || LAYERS[k].choro
          ? null
          : (PLACE_SETS[k]?.N ?? pointsOf(k).length);
    return h(
      'button',
      { class: 'lay', 'aria-pressed': String(on), onclick: () => toggleLayer(k) },
      icon(k),
      h('span', null, layerName(k)),
      count != null && h('b', null, num(count)),
    );
  };
  $('#layers').replaceChildren(
    h('h2', null, t('base')),
    ...backgroundButtons(),
    h('h2', null, t('layers')),
    ...(state.topic === 'custom'
      ? pickedLayers().length
        ? pickedLayers().map(row)
        : [h('p', { class: 'note', style: 'padding:2px 8px 8px' }, t('pickNone'))]
      : [...topic.on, ...topic.more].map(row)),
    h('h2', null, t('display')),
    ...['tint', 'night', 'globe'].map(displaySwitch),
  );
  renderLegend();
}
