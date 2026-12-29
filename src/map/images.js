// Images laid on the map: satellite backgrounds, weather, night lights, aurora.

const TILE = 128; // pixels
// Value of the aurora grid (one number per degree, 360 × 181) between its points. lat goes from 0 at the south pole to 180.
function auroraAt(grid, lng, lat) {
  const x0 = Math.floor(lng),
    x1 = (x0 + 1) % 360,
    y0 = Math.min(179, Math.floor(lat)),
    fx = lng - x0,
    fy = lat - y0;
  return (
    (grid[y0 * 360 + x0] * (1 - fx) + grid[y0 * 360 + x1] * fx) * (1 - fy) +
    (grid[(y0 + 1) * 360 + x0] * (1 - fx) + grid[(y0 + 1) * 360 + x1] * fx) * fy
  );
}
// The aurora forecast is a grid of numbers: it is drawn here, tile by tile.
maplibregl.addProtocol('aurora', async p => {
  const [z, tx, ty] = p.url.split('/').slice(-3).map(Number),
    canvas = new OffscreenCanvas(TILE, TILE),
    pen = canvas.getContext('2d'),
    image = pen.createImageData(TILE, TILE),
    grid = state.data.aurora?.g,
    worldSize = TILE * 2 ** z;
  if (!grid) throw new Error('no data');
  for (let j = 0; j < TILE; j++) {
    const mercator = Math.PI * (1 - (2 * (ty * TILE + j + 0.5)) / worldSize),
      lat = (Math.atan(Math.sinh(mercator)) * 180) / Math.PI + 90;
    for (let i = 0; i < TILE; i++) {
      const lng = (((tx * TILE + i + 0.5) / worldSize) * 360 + 180) % 360,
        chance = auroraAt(grid, lng, lat);
      if (chance < 3) continue;
      // The legend uses the same colours: see legendItems().
      const o = (j * TILE + i) * 4;
      image.data[o] = Math.min(255, chance * 2.4);
      image.data[o + 1] = 205;
      image.data[o + 2] = 110;
      image.data[o + 3] = Math.min(225, 25 + chance * 4.5);
    }
  }
  pen.putImageData(image, 0, 0);
  return { data: await (await canvas.convertToBlob()).arrayBuffer() };
});
let backgroundShown = '';
function drawBackground() {
  if (state.background === backgroundShown && !!map.getSource('base0') === !!state.background) return; // already in place: do not ask for the images again
  backgroundShown = state.background;
  if (map.getLayer('deep')) map.removeLayer('deep');
  ['base0', 'base1'].forEach(k => {
    if (map.getLayer(k)) map.removeLayer(k);
    if (map.getSource(k)) map.removeSource(k);
  });
  if (state.background)
    map.addLayer({ id: 'deep', type: 'background', paint: { 'background-color': '#0b1a30' } }, 'tint'); // open sea has no images
  if (state.background)
    SENTINEL_SERVERS.forEach((server, i) => {
      const k = 'base' + i;
      map.addSource(k, {
        type: 'raster',
        tileSize: 512,
        minzoom: i ? 9 : 1,
        maxzoom: i ? 13 : 8,
        tiles: [
          `${server}?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=${BACKGROUNDS[state.background][1]}&STYLES=&FORMAT=image/webp&TRANSPARENT=true&WIDTH=512&HEIGHT=512&CRS=EPSG:3857&BBOX={bbox-epsg-3857}`,
        ],
      });
      map.addLayer({ id: k, type: 'raster', source: k, ...(i ? { minzoom: 9 } : { maxzoom: 9 }) }, 'tint');
    });
}
function setBackground(b) {
  state.background = b;
  state.baseErr = false;
  savePrefs();
  renderFixedTexts();
  drawImages();
  renderSide();
  renderAppearance();
}
const backgroundButtons = () =>
  [
    h(
      'div',
      { class: 'chips' },
      Object.keys(BACKGROUNDS).map(k =>
        h(
          'button',
          {
            'data-f': 'b' + k,
            'aria-pressed': String(state.background === k),
            onclick: () => setBackground(k),
          },
          BACKGROUNDS[k][0],
        ),
      ),
    ),
    state.background &&
      h('p', { class: 'note' }, state.baseErr ? t('baseErr') : t('baseNote')[state.background]),
  ].filter(Boolean);
function drawImages() {
  if (!map || !styleReady) return;
  drawBackground();
  // For each image: address, deepest zoom level, and the map layer it goes under. NASA images take one to three days to be complete.
  const dayAgo = n => new Date(Date.now() - n * DAY).toISOString().slice(0, 10),
    GIBS = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/',
    radar = state.data.radar;
  const images = {
    lights: [
      `${GIBS}VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png`,
      8,
      'tint',
    ],
    sat: [
      `${GIBS}VIIRS_NOAA20_CorrectedReflectance_TrueColor/default/${dayAgo(1)}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`,
      9,
      'tint',
    ],
    rain: [
      `${GIBS}IMERG_Precipitation_Rate/default/${dayAgo(3)}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`,
      6,
      'city',
    ],
    dust: [
      `${GIBS}MODIS_Combined_Value_Added_AOD/default/${dayAgo(2)}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`,
      6,
      'border',
    ],
    no2: [
      `${GIBS}TROPOMI_L2_Nitrogen_Dioxide_Tropospheric_Column/default/${dayAgo(2)}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`,
      6,
      'border',
    ],
    seaice: [
      `${GIBS}GHRSST_L4_MUR_Sea_Ice_Concentration/default/${dayAgo(3)}/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png`,
      7,
      'border',
    ],
    aurora: state.data.aurora ? [`aurora://${state.data.aurora.t}/{z}/{x}/{y}`, 3, 'city'] : null,
    sst: [
      `${GIBS}GHRSST_L4_MUR_Sea_Surface_Temperature/default/${dayAgo(3)}/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png`,
      7,
      'tint',
    ],
    radar:
      radar && Date.now() - radar.time < 2 * HOUR
        ? [radar.url + '/256/{z}/{x}/{y}/2/1_1.png', 7, 'city']
        : null,
  };
  for (const k of IMAGE_LAYERS) {
    if (map.getLayer(k)) map.removeLayer(k);
    if (map.getSource(k)) map.removeSource(k);
    const image = images[k];
    if (!shows(k) || !image) continue;
    map.addSource(k, { type: 'raster', tiles: [image[0]], tileSize: 256, maxzoom: image[1] });
    map.addLayer(
      { id: k, type: 'raster', source: k, paint: { 'raster-opacity': state.half[k] ? 0.5 : 1 } },
      image[2],
    );
  }
}
