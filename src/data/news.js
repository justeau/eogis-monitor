// The headlines, and how each one finds its topics and countries.

// Name, how it is read, address, and the topic of a specialised outlet.
// Most sites do not let another page read their feed, hence the official Bluesky accounts (bsky).
const FEEDS = [
  ['Reuters', 'bsky', 'reuters.com'],
  ['Associated Press', 'bsky', 'apnews.com'],
  ['Al Jazeera', 'bsky', 'aljazeera.com'],
  ['The Guardian', 'bsky', 'theguardian.com'],
  ['France 24', 'bsky', 'en.france24.com'],
  ['Deutsche Welle', 'rss', 'https://rss.dw.com/rdf/rss-en-world'],
  ['NPR', 'bsky', 'npr.org'],
  ['Euronews', 'bsky', 'euronews.com'],
  ['The New York Times', 'bsky', 'nytimes.com'],
  ['The Washington Post', 'bsky', 'washingtonpost.com'],
  ['Politico Europe', 'bsky', 'politico.eu'],
  ['The Economist', 'bsky', 'economist.com'],
  ['Foreign Policy', 'bsky', 'foreignpolicy.com'],
  ['The Kyiv Independent', 'bsky', 'kyivindependent.com', 'conflict'],
  ['Crisis Group', 'bsky', 'crisisgroup.org', 'conflict'],
  ['Bellingcat', 'bsky', 'bellingcat.com', 'conflict'],
  ['USNI News', 'bsky', 'usni.org', 'conflict'],
  ['Bloomberg', 'bsky', 'bloomberg.com', 'finance'],
  ['CNBC', 'bsky', 'cnbc.com', 'finance'],
  ['Carbon Brief', 'bsky', 'carbonbrief.org', 'environment'],
  ['Inside Climate News', 'bsky', 'insideclimatenews.org', 'environment'],
  ['TechCrunch', 'bsky', 'techcrunch.com', 'cyber'],
  ['Ars Technica', 'bsky', 'arstechnica.com', 'cyber'],
  ['The Verge', 'bsky', 'theverge.com', 'cyber'],
  ['BleepingComputer', 'bsky', 'bleepingcomputer.com', 'cyber'],
  ['The Japan Times', 'bsky', 'japantimes.co.jp'],
  ['The Irish Times', 'bsky', 'irishtimes.com'],
  ['RTÉ', 'bsky', 'rte.ie'],
  ['The Moscow Times', 'bsky', 'themoscowtimes.com'],
  ['Mongabay', 'bsky', 'mongabay.com', 'environment'],
  ['Rest of World', 'bsky', 'restofworld.org', 'cyber'],
  ['STAT', 'bsky', 'statnews.com', 'health'],
  ['Nature', 'bsky', 'nature.com', 'science'],
  ['Spaceflight News', 'sfn', 'https://api.spaceflightnewsapi.net/v4/articles/?limit=40', 'space'],
];
const plainText = s =>
  new DOMParser()
    .parseFromString(s || '', 'text/html')
    .body.textContent.replace(/\s+/g, ' ')
    .trim();
// Each one gives [title, address, date] triples.
const FEED_READERS = {
  async bsky(actor) {
    const d = await getJSON(
      `https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${actor}&filter=posts_no_replies&limit=60`,
    );
    return d.feed
      .filter(i => !i.reason && i.post.embed?.external?.title)
      .map(i => [i.post.embed.external.title, i.post.embed.external.uri, Date.parse(i.post.indexedAt)]);
  },
  async sfn(url) {
    return (await getJSON(url)).results.map(a => [a.title, a.url, Date.parse(a.published_at)]);
  },
  async rss(url) {
    const r = await fetch(url, {
      signal: AbortSignal.timeout(30000),
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const x = new DOMParser().parseFromString(await r.text(), 'text/xml');
    if (x.querySelector('parsererror')) throw new Error('unreadable feed');
    const g = (n, tag) => n.getElementsByTagName(tag)[0]?.textContent.trim();
    return [...x.getElementsByTagName('item')].map(n => [
      g(n, 'title'),
      g(n, 'link'),
      Date.parse(g(n, 'pubDate') || g(n, 'dc:date')),
    ]);
  },
};
FEEDS.forEach(([name, how, addr, topic]) => {
  SOURCES['f_' + name] = {
    name,
    feed: true,
    how,
    every: 15 * MIN,
    home: how === 'bsky' ? 'https://bsky.app/profile/' + addr : new URL(addr).origin,
    async load() {
      const seen = new Set();
      return (await FEED_READERS[how](addr))
        .map(([ti, u, tm]) => {
          const title = plainText(ti),
            dom = Object.keys(TOPICS).filter(
              d =>
                d === topic ||
                (TOPICS[d].re?.test(title) &&
                  !(topic === 'cyber' && d === 'finance') &&
                  !(topic === 'space' && d !== 'space')),
            );
          return {
            id: 'a' + u,
            title,
            url: safeUrl(u),
            t: Math.min(tm, Date.now()),
            o: name,
            dom,
            soft: topic /* specialised outlet: kept out of the overview */ && topic !== 'conflict',
            iso: countriesIn(title),
          };
        })
        .filter(
          a =>
            a.title &&
            a.url &&
            isFinite(a.t) &&
            a.t > Date.now() - 31 * DAY &&
            !seen.has(a.url) &&
            seen.add(a.url),
        );
    },
  };
});
