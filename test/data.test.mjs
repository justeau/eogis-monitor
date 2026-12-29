// Calculations and lists.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadPage, read } from './page.mjs';

const page = loadPage(
  'LAYERS, TOPICS, BACKGROUNDS, IMAGE_LAYERS, IMAGE_SCALES, SOURCES, FEEDS, FEED_READERS, INDICATORS, EXCHANGES',
  'PLACE_SETS, PLACE_SET_SOURCES, FUELS, TEXTS, t, state, eventTitle, eventTime, oceanAt',
  'countryAt, countriesIn, countryById, lineLength, surface, exchangesNow, placeById, findPlaces, airLevel, heatLevel',
);
const near = (value, expected, margin) =>
  assert.ok(Math.abs(value - expected) <= margin, `${value} is far from ${expected}`);

test('distances and areas on a sphere', () => {
  near(
    page.lineLength([
      [2.35, 48.86],
      [-74.01, 40.71],
    ]),
    5837,
    10,
  ); // Paris to New York
  near(
    page.lineLength([
      [179, 0],
      [-179, 0],
    ]),
    222.4,
    0.5,
  ); // across the 180° line
  near(
    page.surface([
      [0, 0],
      [90, 0],
      [0, 90],
    ]),
    (4 * Math.PI * 6371.0088 ** 2) / 8,
    5e4,
  ); // an eighth of the Earth
});

test('countries are found from a place', () => {
  assert.equal(page.countryAt(2.35, 48.86), 'FR');
  assert.equal(page.countryAt(139.7, 35.7), 'JP');
  assert.equal(page.countryAt(-30, 40), null);
  assert.equal(page.oceanAt(-30, 40), 'North Atlantic');
  assert.equal(page.oceanAt(80, -10), 'Indian Ocean');
});

test('countries are found in a headline', () => {
  assert.deepEqual([...page.countriesIn('Earthquake hits Japan')], ['JP']);
  assert.deepEqual([...page.countriesIn('Nigeria and Niger sign a deal')].sort(), ['NE', 'NG']);
  assert.deepEqual([...page.countriesIn('Cat rescued from a tree')], []);
});

test('stock exchanges follow local time', () => {
  const isNewYorkOpen = time => page.exchangesNow(Date.parse(time)).find(e => e.code === 'NYSE').open;
  assert.equal(isNewYorkOpen('2026-07-01T14:00:00Z'), true); // Wednesday, 10:00
  assert.equal(isNewYorkOpen('2026-07-01T12:00:00Z'), false); // 8:00
  assert.equal(isNewYorkOpen('2026-07-04T15:00:00Z'), false); // Saturday
});

test('embedded places can be found again', () => {
  for (const [k, set] of Object.entries(page.PLACE_SETS)) {
    assert.ok(page.LAYERS[k] && page.PLACE_SET_SOURCES[k], k);
    assert.equal(set.X.length, set.N, k);
    const last = page.placeById(`m:${k}:${set.N - 1}`);
    assert.ok(last.nm != null && Math.abs(last.x) <= 180 && Math.abs(last.y) <= 90, k);
    assert.equal(page.placeById(`m:${k}:${set.N}`), null);
  }
  assert.ok(page.PLACE_SETS.plant.f.every(f => page.FUELS[f]));
});

test('every topic uses layers that exist', () => {
  const known = { ...page.LAYERS, ...page.INDICATORS, ...page.IMAGE_SCALES };
  for (const [name, topic] of Object.entries(page.TOPICS)) {
    assert.ok(topic.n && topic.tabs.length, name);
    for (const k of [...topic.on, ...topic.more])
      assert.ok(known[k] || page.IMAGE_LAYERS.includes(k), `${name}: unknown layer ${k}`);
  }
});

test('every layer and indicator has a colour', () => {
  const css = read('src/style.css');
  for (const [k, layer] of Object.entries({ ...page.LAYERS, ...page.INDICATORS })) {
    assert.ok(layer.n, k);
    if (page.INDICATORS[k] || layer.i)
      assert.match(css, new RegExp(`--${k}: `), `--${k} is missing in style.css`);
  }
});

test('every source can be shown and asked', () => {
  for (const [k, source] of Object.entries(page.SOURCES)) {
    assert.ok(source.name && source.every > 0 && typeof source.load === 'function', k);
    assert.match(source.home, /^https:/, k);
  }
  for (const [name, reader, , topic] of page.FEEDS) {
    assert.ok(page.FEED_READERS[reader], name);
    if (topic) assert.equal(typeof topic, 'string', name);
  }
});

test('events are put into words', () => {
  assert.equal(page.eventTitle({ k: 'quake', mag: 6.1 }), 'Magnitude 6.1 earthquake');
  assert.equal(page.eventTitle({ k: 'storm', nm: 'Ana' }), 'Cyclone Ana');
  assert.equal(page.eventTime({ k: 'heat', v: 41 }), 'Feels like 41 °C');
});
