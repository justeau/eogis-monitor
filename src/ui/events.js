// Puts the answers of the sources together: one list of events, one of articles, without duplicates.

// Places embedded in the page and few enough to be plain objects.
const FIXED_PLACES = {
  nuclear: EMBEDDED.nuclear.map((p, i) => ({
    id: 'nu' + i,
    k: 'nuclear',
    nm: p[0] === p[0].toUpperCase() ? titleCase(p[0]) : p[0],
    x: p[1],
    y: p[2],
    info: [['Capacity', p[3] + ' MW']],
    src: 'WRI, Global Power Plant Database',
  })),
  port: EMBEDDED.port.map((p, i) => ({
    id: 'po' + i,
    k: 'port',
    nm: 'Port of ' + p[0].replace(/^port of /i, ''),
    x: p[1],
    y: p[2],
    src: 'Natural Earth',
  })),
};
// Places of a layer that is not dated.
const pointsOf = k =>
  FIXED_PLACES[k] ||
  (k === 'bourse' ? exchangesNow() : null) ||
  (k === 'orb'
    ? (state.data.orb || []).map(o => satelliteAt(o))
    : ['launch', 'iss', 'air', 'wave', 'river', 'heat'].includes(k)
      ? state.data[k] || []
      : []);
// Finds the country of an event from its position, once: [] means at sea.
const withCountry = event => {
  if (!event.iso?.length && event.iso !== null) {
    const c = event.x == null ? null : countryAt(event.x, event.y);
    event.iso = c ? [c] : [];
  }
  return event;
};
function findPoint(id) {
  const p =
    state.events.find(e => e.id === id) ||
    placeById(id) ||
    ['launch', 'iss', 'air', 'wave', 'river', 'heat', 'bourse', 'orb', ...Object.keys(FIXED_PLACES)].reduce(
      (r, k) => r || pointsOf(k).find(e => e.id === id),
      null,
    );
  return p && (PLACE_SETS[p.k] || p.k === 'bourse') ? withCountry(p) : p;
}
// Conflict events of the briefing. The level comes from the number of deaths read in the text.
function conflictEvents(list) {
  const samePlace = {};
  return list
    .filter(event => /conflict|attack/i.test(event.cat))
    .map(event => {
      let { x, y } = event;
      const c = countryById[event.iso[0]];
      if (x == null && c) {
        x = c.x;
        y = c.y;
      }
      if (x != null) {
        const key = x + ',' + y,
          rank = (samePlace[key] = (samePlace[key] ?? -1) + 1);
        // Several events at the same place: spread them in a spiral, so that each can be clicked.
        if (rank) {
          const angle = rank * 2.4,
            distance = 0.35 * Math.sqrt(rank);
          x += Math.cos(angle) * distance;
          y += Math.sin(angle) * distance;
        }
      }
      const deaths = [
          ...event.txt
            .toLowerCase()
            .replace(/,/g, '')
            .matchAll(/(\d+|dozens|hundreds)[^.]{0,40}?\b(?:killed|dead|dies?|died)\b/g),
        ].map(([, n]) => {
          if (n === 'dozens') return 24;
          if (n === 'hundreds') return 200;
          return n > 1900 && n < 2100 ? 0 : +n; // a year, not a count
        }),
        dead = Math.max(0, ...deaths);
      return {
        ...event,
        k: 'conflict',
        nm: event.topic || 'Conflict event',
        x,
        y,
        t: Math.min(event.day + 12 * HOUR, Date.now()),
        sev: dead >= 50 ? 3 : dead >= 10 ? 2 : 1,
        src: 'Wikipedia',
        url: event.refs[0]?.[1] || 'https://en.wikipedia.org/wiki/Portal:Current_events',
      };
    });
}
// Two pairs of sources overlap: GDACS and EONET for disasters, USGS and EMSC for earthquakes.
// The first of each pair is kept, and the second only adds what is missing.
function assemble() {
  const data = state.data,
    gdacs = data.gdacs || [],
    gdacsIds = new Set(gdacs.map(event => event.gid)),
    gdacsNames = new Set(gdacs.filter(event => event.nm).map(event => event.k + simplify(event.nm)));
  const eonet = (data.eonet || []).filter(event => !(event.gid && gdacsIds.has(event.gid))),
    tracks = {};
  for (const event of eonet) if (event.track && event.nm) tracks[event.k + simplify(event.nm)] = event;
  for (const event of gdacs) {
    const twin = tracks[event.k + simplify(event.nm)];
    if (twin) {
      event.track = twin.track;
      event.sev = Math.max(event.sev, twin.sev);
      event.wind ||= twin.wind;
    }
  }
  // Same earthquake: less than 90 seconds and a few degrees apart.
  const usgs = data.usgs || [],
    emsc = (data.emsc || []).filter(
      event =>
        !usgs.some(
          u => Math.abs(u.t - event.t) < 90e3 && Math.abs(u.y - event.y) < 2 && Math.abs(u.x - event.x) < 3,
        ),
    );
  state.events = [
    ...usgs,
    ...emsc,
    ...gdacs,
    ...eonet.filter(event => !(event.nm && gdacsNames.has(event.k + simplify(event.nm)))),
    ...conflictEvents(data.wiki || []),
    ...(data.who || []),
    ...(data.ioda || []),
    ...(data.ifrc || []),
  ];
  state.events.forEach(withCountry);
  const seen = new Set();
  state.articles = Object.keys(SOURCES)
    .filter(k => SOURCES[k].feed)
    .flatMap(k => data[k] || [])
    .sort((a, b) => b.t - a.t)
    .filter(a => {
      const f = simplify(a.title);
      return !seen.has(f) && seen.add(f);
    });
}
const isInRange = (event, [a, b]) => event.t <= b && (event.end || event.t) >= a;
const visibleEvents = (r = currentRange()) =>
  state.events.filter(event => shows(event.k) && isInRange(event, r));
const topicArticles = () =>
  state.articles.filter(a => {
    if (state.topic !== 'overview' && state.topic !== 'custom') return a.dom.includes(state.topic);
    const q = state.topic === 'custom' ? LAYER_GROUPS.filter(p => p[1].some(shows)).map(p => p[0]) : [];
    return q.length ? q.some(d => a.dom.includes(d)) : !a.soft;
  });
const visibleArticles = (r = currentRange()) => topicArticles().filter(a => a.t >= r[0] && a.t <= r[1]);
