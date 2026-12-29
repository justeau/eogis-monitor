// How events are put into words and colours. An event is described in data/sources.js.

// “Country”, “Country, Country” or “At sea”
function placeOf(event) {
  if (event.k === 'quake') {
    const i = event.pl.lastIndexOf(', '),
      reg = event.pl.slice(i + 2);
    return i > 0 && US_STATES[reg] ? event.pl.slice(0, i + 2) + US_STATES[reg] : event.pl;
  }
  if (event.where != null) return event.where;
  const c = (event.iso || []).map(countryName).filter(Boolean);
  if (!c.length)
    return event.k === 'health' ? '' : t(event.k === 'orb' || event.k === 'iss' ? 'overSea' : 'atSea');
  return c.length > 3 ? `${c.slice(0, 2).join(', ')} and ${c.length - 2} other countries` : c.join(', ');
}
const EVENT_NAMES = { fire: 'Wildfire', flood: 'Flood', drought: 'Drought' };
function eventTitle(event) {
  switch (event.k) {
    case 'quake':
      return `Magnitude ${num(event.mag, 1)} earthquake`;
    case 'storm':
      return 'Cyclone ' + event.nm;
    case 'ice':
      return 'Iceberg ' + event.nm;
    case 'volcano':
      return event.nm ? event.nm + ' volcano' : 'Volcanic eruption';
    default:
      return EVENT_NAMES[event.k] || event.nm || LAYERS[event.k].n;
  }
}
// The short text on the right of a line: a time, or the value of a place.
function eventTime(event) {
  if (event.k === 'launch') return ago(event.at);
  if (event.k === 'heat') return 'Feels like ' + event.v + ' °C';
  if (event.k === 'bourse') return event.open ? 'Trading hours' : 'Closed';
  if (event.k === 'air') return 'AQI ' + airValue(event.v);
  if (!event.t) return '';
  if (event.on) return t('ongoing');
  if (event.day != null) return Date.now() - event.day < DAY ? 'today' : formatDay(event.day);
  return ago(Math.min(event.end || event.t, Date.now()));
}
// Upper limit of the US index, colour, name
const AIR_LEVELS = [
    [50, '#4fae5b', 'Good'],
    [100, '#e3c02f', 'Moderate'],
    [150, '#f08a2c', 'Unhealthy for sensitive groups'],
    [200, '#e2504a', 'Unhealthy'],
    [300, '#a870c9', 'Very unhealthy'],
    [1e9, '#b0566b', 'Hazardous'],
  ],
  airLevel = v => AIR_LEVELS.find(a => v <= a[0]),
  airValue = v => (v > 500 ? '500+' : String(v));
const waveColour = v =>
  v < 1 ? '#9fd4e8' : v < 2.5 ? '#5fb3dc' : v < 4 ? '#e3c02f' : v < 6 ? '#f08a2c' : '#e2504a';
// Country colouring: a value from 0 to 1 per country.
const COUNTRY_SHADES = {
  ...Object.fromEntries(
    Object.keys(INDICATORS).map(k => [
      k,
      () => Object.entries(state.data[k] || {}).map(([c, v]) => [c, INDICATORS[k].at(v[0])]),
    ]),
  ),
  lowc: () => Object.entries(state.data.lowc || {}).map(([c, v]) => [c, 0.06 + (v[0] / 100) * 0.94]),
  refo: () =>
    Object.entries(state.data.refu?.c || {})
      .filter(q => q[1].from > 1000)
      .map(([c, v]) => [c, 0.1 + 0.9 * Math.min(1, Math.log10(v.from / 1000) / 3.8)]),
};
