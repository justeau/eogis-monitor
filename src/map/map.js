// Creates the map and answers the pointer: clicks, and the small label that follows it.

// Draws a 20×20 path on a 56×56 image.
function iconImage(k, fill, outline) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 56;
  const pen = canvas.getContext('2d');
  pen.translate(4, 4);
  pen.scale(2.4, 2.4);
  const path = new Path2D(LAYERS[k].i);
  if (outline) {
    pen.lineJoin = 'round';
    pen.lineWidth = 2.2;
    pen.strokeStyle = outline;
    pen.stroke(path);
  }
  pen.fillStyle = fill;
  pen.fill(path, 'evenodd');
  return pen.getImageData(0, 0, 56, 56);
}
// Coloured icons for events, and plain ones (w_) laid on the circles of the large sets of places.
function addIcons() {
  const edge = state.theme === 'dark' ? '#0b141c' : '#fff';
  for (const k of Object.keys(LAYERS)) {
    if (!LAYERS[k].i) continue;
    if (map.hasImage(k)) map.removeImage(k);
    map.addImage(k, iconImage(k, cssVariable(k), edge), { pixelRatio: 2 });
  }
  for (const k in PLACE_SETS)
    if (LAYERS[k].i && !map.hasImage('w_' + k)) map.addImage('w_' + k, iconImage(k, edge));
}
const homeZoom = () => (innerWidth > 820 ? 2.15 : 0.9);
function initMap() {
  try {
    map = new maplibregl.Map({
      container: 'map',
      style: buildStyle(),
      center: [18, 24],
      zoom: homeZoom(),
      minZoom: 0.3,
      maxZoom: 15,
      attributionControl: false,
      pitchWithRotate: false,
      fadeDuration: 0,
    });
  } catch (e) {
    console.info('[map]', e.message);
    map = null;
    $('#nogl').hidden = false;
    $('#nogl').textContent = t('noWebgl');
    return;
  }
  window.eogisMap = map;
  map.setPadding(panelMargins());
  map.touchZoomRotate.disableRotation();
  map.getCanvas().setAttribute('aria-label', t('map'));
  let wasWide = true;
  map.on('zoomend', () => {
    const isWide = map.getZoom() < 7;
    if (isWide !== wasWide) {
      wasWide = isWide;
      renderLegend();
    }
  });
  connectMapTools();
  map.on('style.load', () => {
    styleReady = true;
    placesSent = new Set();
    drawGrid();
    addIcons();
    drawImages();
    drawMap();
  });
  map.on('error', e => {
    if (/^base/.test(e.sourceId) && !state.baseErr && e.error?.name !== 'AbortError') {
      state.baseErr = true;
      renderSide();
      renderAppearance();
    }
    if (!/tile|Failed to fetch|AbortError/i.test(e.error?.message || ''))
      console.info('[map]', e.error?.message);
    // Without the detailed background, hide its plain land, or the whole map would be one colour.
    if (e.sourceId === 'omt' && !map.isSourceLoaded('omt') && map.getLayer('landin'))
      map.setLayoutProperty('landin', 'visibility', 'none');
  });
  map.on('sourcedata', e => {
    if (
      e.sourceId === 'omt' &&
      e.tile &&
      map.getLayer('landin') &&
      map.getLayoutProperty('landin', 'visibility') === 'none'
    )
      map.setLayoutProperty('landin', 'visibility', 'visible');
  });
  // What is drawn within r pixels of the pointer.
  const featureAt = (p, r = 6, layers = [...placeCircles, 'ev', 'air']) =>
    map.queryRenderedFeatures(
      [
        [p.x - r, p.y - r],
        [p.x + r, p.y + r],
      ],
      { layers },
    )[0];
  map.on('click', e => {
    if (!styleReady || handleToolClick(e)) return;
    const f = featureAt(e.point);
    if (f) return openEvent(f.properties.id, f.properties.k !== 'orb');
    const id = countryAt(((e.lngLat.lng + 540) % 360) - 180, e.lngLat.lat);
    if (id) openCountry(id, false);
  });
  map.on('mousemove', e => {
    if (!styleReady) return;
    if (drawing.tool) return drawMove(e);
    const f = featureAt(e.point);
    map.getCanvas().style.cursor = f ? 'pointer' : '';
    const item = f && findPoint(f.properties.id);
    if (item)
      return showTooltip(
        e.originalEvent,
        eventTitle(item),
        ...(item.k === 'conflict'
          ? [item.txt.slice(0, 150) + (item.txt.length > 150 ? '…' : '')]
          : [capitalise(placeOf(withCountry(item))), eventTime(item)]),
      );
    const powerLine = shows('grid') && featureAt(e.point, 3, ['grid']);
    if (powerLine) return showTooltip(e.originalEvent, t('gridV')[powerLine.properties.c]);
    const shade = Object.keys(COUNTRY_SHADES).find(shows),
      country = shade && featureAt(e.point, 1, ['choro'])?.properties.id,
      figure = country && (INDICATORS[shade] ? state.data[shade]?.[country] : null);
    if (figure)
      showTooltip(
        e.originalEvent,
        countryName(country),
        INDICATORS[shade].n + ' ' + indicatorValue(shade, figure),
        String(figure[1]),
      );
    else showTooltip();
  });
  map.on('mouseout', () => showTooltip());
  addEventListener('resize', () => map.setPadding(panelMargins()));
}
function showTooltip(pointer, title, ...lines) {
  const box = $('#tip');
  if (!pointer) {
    box.hidden = true;
    return;
  }
  box.replaceChildren(h('b', null, title), lines.filter(Boolean).join(', '));
  box.hidden = false;
  box.style.left = Math.min(pointer.clientX + 14, innerWidth - 285) + 'px';
  box.style.top = Math.min(pointer.clientY + 14, innerHeight - 110) + 'px';
}
