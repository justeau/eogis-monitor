// The world briefing: Wikipedia's “Current events”, one page a day, with bullets grouped by theme.
// The conflict events of the map also come from it: see conflictEvents() in ui/events.js.

const dayPage = d => {
  const q = new Date(d);
  return [
    q.getUTCFullYear(),
    q.toLocaleString('en', { month: 'long', timeZone: 'UTC' }),
    q.getUTCDate(),
  ].join('_');
};
async function loadWiki() {
  const out = [],
    site = 'https://en.wikipedia.org',
    days = [...Array(8)].map((_, i) => Date.now() - i * DAY);
  const pages = await Promise.all(
    days.map(d =>
      getJSON(
        `${site}/w/api.php?action=parse&page=Portal:Current_events/${dayPage(d)}&prop=text&format=json&formatversion=2&origin=*`,
      ).then(
        query => query.parse?.text || '',
        e => {
          if (d === days[1]) throw e;
          return '';
        },
      ),
    ),
  );
  pages.forEach((html, i) => {
    const doc = new DOMParser().parseFromString(html, 'text/html'),
      root = doc.querySelector('.current-events-content');
    if (!root) return;
    const day = Math.floor(days[i] / DAY) * DAY;
    let theme = '',
      n = 0;
    for (const el of root.children) {
      if (el.tagName !== 'UL') {
        const b = el.textContent.trim();
        if (b) theme = b;
        continue;
      }
      for (const li of el.querySelectorAll('li')) {
        if (li.querySelector('ul')) continue;
        const copy = li.cloneNode(true),
          refs = [...copy.querySelectorAll('a.external')]
            .map(a => [a.textContent.replace(/[()]/g, '').trim(), safeUrl(a.getAttribute('href'))])
            .filter(a => a[1]);
        copy.querySelectorAll('a.external,style').forEach(a => a.remove());
        const txt = copy.textContent
          .replace(/\s+/g, ' ')
          .replace(/\(\s*\)/g, '')
          .trim();
        if (txt.length < 15) continue;
        const path = [];
        for (let p = li.parentElement?.closest('li'); p; p = p.parentElement?.closest('li'))
          path.unshift(
            [...p.childNodes]
              .filter(q => q.nodeName !== 'UL')
              .map(q => q.textContent)
              .join('')
              .trim(),
          );
        const links = [...li.querySelectorAll('a[href^="/wiki/"]')]
          .map(a => decodeURIComponent(a.getAttribute('href').slice(6)).split('#')[0].replace(/_/g, ' '))
          .filter(l => !l.includes(':'));
        out.push({
          id: `k${day}-${n++}`,
          day,
          cat: theme,
          topic: path.at(-1) || '',
          txt,
          refs,
          links,
          iso: countriesIn(txt).length ? countriesIn(txt) : countriesIn(path.join(' ')),
        });
      }
    }
  });
  if (!out.length) throw new Error('empty');
  // Place of an event: the first linked town whose coordinates Wikipedia knows, else the country.
  // Answers are kept in the browser, 0 meaning “no coordinates”, so that each title is asked only once.
  const geo = store.get('geo') || {},
    unknown = [...new Set(out.filter(e => /conflict|disaster/i.test(e.cat)).flatMap(e => e.links))].filter(
      l => !(l in geo) && !idByName[simplify(l)],
    );
  for (let i = 0; i < unknown.length; i += 50)
    try {
      const part = unknown.slice(i, i + 50),
        query = (
          await getJSON(
            `${site}/w/api.php?action=query&prop=coordinates&titles=${encodeURIComponent(part.join('|'))}&coprop=type|dim&colimit=max&redirects=1&format=json&formatversion=2&origin=*`,
          )
        ).query;
      const to = Object.fromEntries(
          [...(query.normalized || []), ...(query.redirects || [])].map(q => [q.from, q.to]),
        ),
        places = Object.fromEntries((query.pages || []).map(p => [p.title, p.coordinates?.[0]]));
      for (const l of part) {
        let k = l;
        for (let j = 0; j < 3 && to[k]; j++) k = to[k];
        const copy = places[k];
        geo[l] =
          copy && copy.type !== 'country' && !idByName[simplify(k)]
            ? [round2(copy.lon), round2(copy.lat), copy.type === 'adm1st' ? 1 : 0]
            : 0;
      }
    } catch {
      break;
    }
  store.set('geo', geo);
  for (const e of out) {
    const g = e.links
      .map(l => geo[l])
      .filter(Boolean)
      .sort((a, b) => a[2] - b[2])[0];
    delete e.links;
    if (g) {
      e.x = g[0];
      e.y = g[1];
      const copy = countryAt(g[0], g[1]);
      if (copy) e.iso = [copy, ...e.iso.filter(q => q !== copy)];
      e.pin = true;
    }
  }
  return out;
}
