// Where the data comes from. One entry per source; loading.js asks for each one when it is needed.
//
// name, label, home: shown in the Sources window.
// every: time between two requests. calm: 1 for slow data, not asked again sooner even when the user refreshes.
// wait: pause after a failure, for services that ban insistent clients.
// on: when the source is needed; without it, always. nocache: the answer is not kept in the browser.
// load: asks and turns the answer into our own form.
//
// Most sources give events or places. All have the same fields, whatever the source:
//   id, k: key of the layer, nm: name, x, y: longitude and latitude, iso: codes of the countries,
//   t, end: start and end, day: date without a time, on: still going on, sev: level from 0 (minor) to 3 (extreme),
//   src, url: source and its page, info: [label, value] pairs for the details, track: points of a path.
// Other fields belong to one kind of event (mag and dep for an earthquake, wind for a storm...).
// Answers are kept in the browser: if you change the form of one, also change 'v2:' in loading.js, so that old copies are ignored.

const SOURCES = {
  usgs: {
    name: 'USGS',
    label: 'Earthquakes',
    every: 5 * MIN,
    home: 'https://earthquake.usgs.gov/',
    async load() {
      const B = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/';
      const m = await getJSON(B + '4.5_month.geojson'); // the smaller ones are only complete for the United States
      const seen = new Map();
      for (const feature of m.features) {
        const p = feature.properties,
          [x, y, d] = feature.geometry.coordinates;
        if (p.type !== 'earthquake' || p.mag == null) continue;
        const pager = { orange: 2, red: 3 }[p.alert] || 0;
        seen.set(feature.id, {
          id: 'q' + feature.id,
          k: 'quake',
          t: p.time,
          x: round2(x),
          y: round2(y),
          mag: p.mag,
          dep: Math.round(d),
          pl: p.place || '',
          felt: p.felt || 0,
          tsu: p.tsunami || 0,
          src: 'USGS',
          url: p.url,
          sev: Math.max(pager, p.mag >= 7 ? 3 : p.mag >= 6 ? 2 : p.mag >= 4.5 ? 1 : 0),
        });
      }
      return [...seen.values()];
    },
  },
  gdacs: {
    name: 'GDACS',
    label: 'Disaster alerts',
    every: 30 * MIN,
    home: 'https://www.gdacs.org/',
    async load() {
      const iso = d => new Date(d).toISOString().slice(0, 10),
        base = 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?';
      const range = `&fromdate=${iso(Date.now() - 30 * DAY)}&todate=${iso(Date.now() + DAY)}`;
      // Serious alerts whatever their age, since some last for months, then all those of the month.
      const [a, b] = await Promise.all([
        getJSON(base + 'eventlist=TC;FL;VO;DR;WF&alertlevel=orange;red'),
        getJSON(base + 'eventlist=TC;FL;VO;DR&alertlevel=green;orange;red' + range),
      ]);
      const kinds = { TC: 'storm', FL: 'flood', VO: 'volcano', DR: 'drought', WF: 'fire' },
        seen = new Map();
      for (const feature of [...a.features, ...b.features]) {
        const p = feature.properties,
          k = kinds[p.eventtype];
        if (!k || !feature.geometry) continue;
        const [x, y] = centreOf(feature.geometry),
          t0 = parseDate(p.fromdate),
          t1 = parseDate(p.todate);
        if (t1 < Date.now() - 31 * DAY) continue;
        const severity = p.severitydata || {},
          iso2 = [
            ...new Set(
              (p.affectedcountries || []).map(c => idByIso3[c.iso3] || c.iso2).filter(i => countryById[i]),
            ),
          ];
        seen.set(p.eventid, {
          id: 'g' + p.eventtype + p.eventid,
          gid: String(p.eventid),
          k,
          t: t0,
          end: t1,
          x: round2(x),
          y: round2(y),
          nm: titleCase((p.eventname || '').replace(/-\d+$/, '')),
          iso: iso2,
          src: 'GDACS',
          url: p.url?.report,
          sev: { Green: 0, Orange: 2, Red: 3 }[p.alertlevel] ?? 0,
          wind: k === 'storm' && severity.severity ? Math.round(severity.severity) : 0,
          ha: k === 'fire' ? Math.round(severity.severity || 0) : 0,
          km2: k === 'drought' ? Math.round(severity.severity || 0) : 0,
        });
      }
      return [...seen.values()];
    },
  },
  eonet: {
    name: 'NASA EONET',
    label: 'Natural events',
    every: 60 * MIN,
    home: 'https://eonet.gsfc.nasa.gov/',
    async load() {
      const d = await getJSON(
        'https://eonet.gsfc.nasa.gov/api/v3/events?days=30&status=all&limit=700',
        60000,
      );
      const kinds = {
          wildfires: 'fire',
          floods: 'flood',
          severeStorms: 'storm',
          volcanoes: 'volcano',
          seaLakeIce: 'ice',
        },
        out = [];
      for (const e of d.events) {
        const k = kinds[e.categories[0]?.id],
          g = e.geometry;
        if (!k || !g?.length) continue;
        const last = g[g.length - 1],
          [x, y] = centreOf(last),
          knots = Math.max(0, ...g.filter(q => q.magnitudeUnit === 'kts').map(q => q.magnitudeValue || 0));
        let nm = '';
        if (k === 'storm')
          nm = titleCase(
            e.title.replace(
              /^(tropical cyclone|tropical storm|tropical depression|super typhoon|typhoon|hurricane|cyclone)\s+/i,
              '',
            ),
          );
        if (k === 'volcano') nm = e.title.replace(/\s+Volcano.*$/i, '');
        if (k === 'ice') nm = e.title.replace(/^Iceberg\s+/i, '').toUpperCase();
        if (/^\d/.test(nm)) nm = nm.toUpperCase();
        const inC = k === 'volcano' && idByName[simplify(e.title.split(', ').pop())];
        const s = e.sources.find(
          q => /^https?:.*\.(html?|aspx|cfm)?/.test(q.url) && !/\.(csv|tcw)$/.test(q.url),
        );
        out.push({
          id: 'n' + e.id,
          gid: e.title.match(/\s(\d{6,})$/)?.[1] || '',
          k,
          t: parseDate(g[0].date),
          end: e.closed ? parseDate(e.closed) : k === 'volcano' ? Date.now() : parseDate(last.date),
          x: round2(x),
          y: round2(y),
          nm,
          on: k === 'volcano' && !e.closed,
          iso: inC ? [inC] : [],
          src: 'NASA EONET',
          url: s?.url || e.link,
          // Thresholds of the Saffir-Simpson scale: tropical storm, hurricane, major hurricane.
          sev: knots >= 96 ? 3 : knots >= 64 ? 2 : k === 'volcano' || knots >= 34 ? 1 : 0,
          wind: Math.round(knots * 1.852), // km/h
          track:
            g.length > 1
              ? g
                  .filter(q => q.type === 'Point')
                  .slice(-60)
                  .map(q => q.coordinates.map(round2))
              : undefined,
          nm2: k === 'ice' && last.magnitudeUnit === 'NM^2' ? Math.round(last.magnitudeValue * 3.43) : 0, // square nautical miles to km²
        });
      }
      return out;
    },
  },
  radar: {
    name: 'RainViewer',
    label: 'Rain radar',
    every: 10 * MIN,
    home: 'https://www.rainviewer.com/',
    on: () => shows('radar'),
    async load() {
      const d = await getJSON('https://api.rainviewer.com/public/weather-maps.json'),
        l = d.radar.past.at(-1);
      return { url: d.host + l.path, time: l.time * 1000 };
    },
  },
  wiki: {
    name: 'Wikipedia',
    label: 'World briefing, conflict events',
    every: 30 * MIN,
    home: 'https://en.wikipedia.org/wiki/Portal:Current_events',
    load: loadWiki,
  },
  mani: {
    name: 'Manifold',
    label: 'Forecasts',
    every: 30 * MIN,
    home: 'https://manifold.markets/',
    on: () => state.topic === 'conflict',
    async load() {
      const r = await Promise.all(
          ['war', 'ceasefire', 'invade', 'nuclear weapon'].map(q =>
            getJSON(
              `https://api.manifold.markets/v0/search-markets?term=${encodeURIComponent(q)}&sort=24-hour-vol&filter=open&contractType=BINARY&limit=12`,
            ),
          ),
        ),
        seen = new Set();
      return r
        .flat()
        .filter(
          m =>
            m.probability != null &&
            m.volume > 3000 &&
            TOPICS.conflict.re.test(m.question) &&
            !/avengers|star wars|movie|game|season/i.test(m.question) &&
            !seen.has(m.id) &&
            seen.add(m.id),
        )
        .sort((a, b) => b.volume24Hours - a.volume24Hours)
        .slice(0, 12)
        .map(m => ({ q: m.question, p: m.probability, u: safeUrl(m.url) }));
    },
  },
  air: {
    name: 'Open-Meteo, CAMS',
    label: 'Air quality',
    every: 60 * MIN,
    home: 'https://open-meteo.com/en/docs/air-quality-api',
    on: () => shows('air') || state.topic === 'environment' || state.topic === 'health',
    async load() {
      const c = largeCities(),
        d = await getJSON(
          `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${c.map(q => q[2])}&longitude=${c.map(q => q[1])}&current=us_aqi,pm2_5`,
        );
      return d
        .map((r, i) => ({
          id: 'air' + i,
          k: 'air',
          nm: c[i][0],
          x: c[i][1],
          y: c[i][2],
          iso: [c[i][3]],
          v: Math.round(r.current.us_aqi),
          pm: r.current.pm2_5,
          src: 'Open-Meteo, CAMS',
          url: 'https://open-meteo.com/en/docs/air-quality-api',
        }))
        .filter(r => isFinite(r.v));
    },
  },
  fx: {
    name: 'ECB, Frankfurter',
    label: 'Exchange rates',
    every: 6 * HOUR,
    home: 'https://frankfurter.dev/',
    on: () => state.topic === 'finance',
    async load() {
      const from = new Date(Date.now() - 31 * DAY).toISOString().slice(0, 10),
        d = await getJSON(
          `https://api.frankfurter.dev/v1/${from}..?base=EUR&symbols=USD,GBP,CHF,JPY,CNY,CAD`,
        );
      return Object.entries(d.rates).sort((a, b) => (a[0] < b[0] ? -1 : 1));
    },
  },
  crypto: {
    name: 'CoinGecko',
    label: 'Cryptocurrencies',
    every: 10 * MIN,
    home: 'https://www.coingecko.com/',
    on: () => state.topic === 'finance',
    async load() {
      return (
        await getJSON(
          'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,ripple,binancecoin&sparkline=true',
        )
      ).map(c => ({
        n: c.name,
        p: c.current_price,
        d: c.price_change_percentage_24h,
        l: c.sparkline_in_7d.price.filter((_, i) => i % 4 === 0),
      }));
    },
  },
  metal: {
    name: 'Gold-API',
    label: 'Metals',
    every: 10 * MIN,
    home: 'https://gold-api.com/',
    on: () => state.topic === 'finance',
    async load() {
      // one request at a time: their terms ban bursts
      const out = [];
      for (const s of ['XAU', 'XAG', 'XPT', 'XPD', 'HG']) {
        if (out.length) await new Promise(r => setTimeout(r, 1100));
        const d = await getJSON('https://api.gold-api.com/price/' + s);
        out.push([d.name, d.price]);
      }
      return out;
    },
  },
  fng: {
    name: 'Alternative.me',
    label: 'Fear and greed',
    every: 3 * HOUR,
    home: 'https://alternative.me/crypto/fear-and-greed-index/',
    on: () => state.topic === 'finance',
    async load() {
      return (await getJSON('https://api.alternative.me/fng/?limit=30')).data
        .map(d => [+d.value, d.value_classification])
        .reverse();
    },
  },
  emsc: {
    name: 'EMSC',
    label: 'Earthquakes',
    every: 5 * MIN,
    home: 'https://www.seismicportal.eu/',
    async load() {
      const d = await getJSON(
        `https://www.seismicportal.eu/fdsnws/event/1/query?format=json&minmag=4.5&limit=500&start=${new Date(Date.now() - 7 * DAY).toISOString().slice(0, 10)}`,
      );
      return d.features.map(feature => {
        const p = feature.properties;
        return {
          id: 'em' + p.unid,
          k: 'quake',
          t: parseDate(p.time),
          x: round2(p.lon),
          y: round2(p.lat),
          mag: p.mag,
          dep: Math.round(p.depth),
          pl: titleCase(p.flynn_region),
          src: 'EMSC',
          url: 'https://www.seismicportal.eu/eventdetails.html?unid=' + p.unid,
          sev: p.mag >= 7 ? 3 : p.mag >= 6 ? 2 : 1,
        };
      });
    },
  },
  ifrc: {
    name: 'IFRC GO',
    label: 'Humanitarian emergencies',
    every: 3 * HOUR,
    home: 'https://go.ifrc.org/',
    async load() {
      const d = await getJSON(
          'https://goadmin.ifrc.org/api/v2/event/?limit=60&ordering=-disaster_start_date',
          60000,
        ),
        seen = new Set(),
        N = { 'Pluvial/Flash Flood': 'Flash flood', Other: 'Emergency' };
      return d.results
        .filter(e => e.countries.length)
        .map(e => {
          const iso = e.countries.map(c => (c.iso || '').toUpperCase()).filter(c => countryById[c]),
            t = Date.parse(e.disaster_start_date),
            n = e.dtype?.name || 'Other',
            c = countryById[iso[0]];
          return {
            id: 'r' + e.id,
            k: 'crisis',
            nm: N[n] || n[0] + n.slice(1).toLowerCase(),
            iso,
            x: c?.x ?? null,
            y: c?.y ?? null,
            t: Math.min(t, Date.now()),
            day: t,
            sev: { Orange: 2, Red: 3 }[e.ifrc_severity_level_display] || 1,
            hit: e.num_affected,
            src: 'IFRC GO',
            url: 'https://go.ifrc.org/emergencies/' + e.id,
          };
        })
        .filter(e => {
          const q = e.nm + e.iso[0] + e.day;
          return e.iso.length && !seen.has(q) && seen.add(q);
        });
    },
  },
  refu: {
    name: 'UNHCR',
    label: 'Refugees by country',
    every: 3 * DAY,
    calm: 1,
    home: 'https://www.unhcr.org/refugee-statistics/',
    async load() {
      const get = (y, w) =>
          getJSON(`https://api.unhcr.org/population/v1/population/?limit=300&year=${y}&${w}_all=true`),
        n = r => (+r.refugees || 0) + (+r.oip || 0),
        out = {};
      let y = new Date().getUTCFullYear(),
        a = await get(y, 'coo');
      // The figures of the current year are published late: until then, take those of the year before.
      if (a.items.length < 100) a = await get(--y, 'coo');
      const b = await get(y, 'coa');
      for (const [l, w, k] of [
        [a.items, 'coo', 'from'],
        [b.items, 'coa', 'to'],
      ])
        for (const r of l) {
          const c = idByIso3[r[w + '_iso']];
          if (c && n(r)) (out[c] ||= {})[k] = n(r);
        }
      if (Object.keys(out).length < 100) throw new Error('empty');
      return { y, c: out };
    },
  },
  wave: {
    name: 'Open-Meteo Marine',
    label: 'Wave height',
    every: 3 * HOUR,
    calm: 1,
    home: 'https://open-meteo.com/en/docs/marine-weather-api',
    on: () => shows('wave') || state.topic === 'transport',
    async load() {
      const p = seaPoints(),
        d = await getJSON(
          `https://marine-api.open-meteo.com/v1/marine?latitude=${p.map(q => q[1])}&longitude=${p.map(q => q[0])}&current=wave_height,wave_period`,
        );
      return d
        .map((r, i) => ({
          id: 'wv' + i,
          k: 'wave',
          x: p[i][0],
          y: p[i][1],
          where: oceanAt(...p[i]),
          iso: [],
          v: r.current?.wave_height,
          per: r.current?.wave_period,
          src: 'Open-Meteo',
          url: 'https://open-meteo.com/en/docs/marine-weather-api',
        }))
        .filter(r => r.v != null)
        .map(r => ({ ...r, nm: `Waves of ${r.v.toFixed(1)} m` }));
    },
  },
  river: {
    name: 'Open-Meteo, GloFAS',
    label: 'River flow',
    every: 12 * HOUR,
    calm: 1,
    home: 'https://open-meteo.com/en/docs/flood-api',
    on: () => shows('river') || state.topic === 'environment',
    async load() {
      const d = await getJSON(
        `https://flood-api.open-meteo.com/v1/flood?latitude=${RIVERS.map(r => r[1])}&longitude=${RIVERS.map(r => r[2])}&daily=river_discharge&past_days=7&forecast_days=8`,
      );
      return d
        .map((r, i) => {
          const q = r.daily.river_discharge;
          return {
            id: 'rv' + i,
            k: 'river',
            nm: RIVERS[i][0],
            x: RIVERS[i][2],
            y: RIVERS[i][1],
            q: q[7],
            was: q[0],
            next: q[14],
            src: 'Open-Meteo, GloFAS',
            url: 'https://open-meteo.com/en/docs/flood-api',
          };
        })
        .filter(r => r.q);
    },
  },
  lowc: {
    name: 'Our World in Data',
    label: 'Low-carbon electricity',
    every: 3 * DAY,
    calm: 1,
    home: 'https://ourworldindata.org/grapher/share-electricity-low-carbon',
    async load() {
      const r = await fetch(
        'https://ourworldindata.org/grapher/electricity-mix.csv?frequency=annual&metric=share_of_generation&source=low_carbon&csvType=filtered&time=latest',
        { signal: AbortSignal.timeout(30000), credentials: 'omit' },
      );
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const out = {};
      for (const l of (await r.text()).trim().split(/\r?\n/).slice(1)) {
        const c = l.replace(/^"[^"]*"/, 'x').split(','),
          id = idByIso3[c[1]];
        if (id && c[3] !== '') out[id] = [+c[3], +(c[4] || c[2])];
      }
      if (Object.keys(out).length < 100) throw new Error('empty');
      return out;
    },
  },
  orb: {
    name: 'CelesTrak',
    label: 'Satellite orbits',
    every: 12 * HOUR,
    wait: 30 * MIN,
    calm: 1,
    home: 'https://celestrak.org/',
    on: () => shows('orb'),
    async load() {
      const g = async n =>
        (await getJSON(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${n}&FORMAT=json`))
          .filter(o => o.NORAD_CAT_ID !== 25544 /* the space station has its own layer */)
          .map(o => [
            o.OBJECT_NAME,
            parseDate(o.EPOCH),
            o.INCLINATION,
            o.RA_OF_ASC_NODE,
            o.ECCENTRICITY,
            o.ARG_OF_PERICENTER,
            o.MEAN_ANOMALY,
            o.MEAN_MOTION,
            o.MEAN_MOTION_DOT,
            o.NORAD_CAT_ID,
            n,
          ]);
      return [...(await g('visual')), ...(await g('gnss'))];
    },
  },
  aurora: {
    name: 'NOAA SWPC, OVATION',
    label: 'Aurora forecast',
    every: 10 * MIN,
    nocache: true,
    home: 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast',
    on: () => shows('aurora'),
    async load() {
      const d = await getJSON('https://services.swpc.noaa.gov/json/ovation_aurora_latest.json'),
        g = new Uint8Array(360 * 181);
      for (const [x, y, v] of d.coordinates) g[(y + 90) * 360 + (x % 360)] = v;
      return { t: Date.parse(d['Forecast Time']), g };
    },
  },
  kev: {
    name: 'CISA',
    label: 'Exploited vulnerabilities',
    every: 6 * HOUR,
    home: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
    on: () => state.topic === 'cyber',
    async load() {
      const d = await getJSON(
        'https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json',
      );
      return d.vulnerabilities
        .sort((a, b) => (a.dateAdded < b.dateAdded ? 1 : -1))
        .slice(0, 25)
        .map(v => ({
          id: v.cveID,
          n: v.vulnerabilityName,
          d: v.dateAdded,
          r: v.knownRansomwareCampaignUse === 'Known',
        }));
    },
  },
  ioda: {
    name: 'IODA, Georgia Tech',
    label: 'Internet outages',
    every: 20 * MIN,
    home: 'https://ioda.inetintel.cc.gatech.edu/',
    on: () => shows('outage') || state.topic === 'cyber',
    async load() {
      const n = Math.floor(Date.now() / 1000),
        d = await getJSON(
          `https://api.ioda.inetintel.cc.gatech.edu/v2/outages/summary?entityType=country&from=${n - 86400}&until=${n}&limit=15`,
        );
      return d.data
        .filter(o => o.scores.overall >= 1e5 && countryById[o.entity.code])
        .map(o => ({
          id: 'o' + o.entity.code,
          k: 'outage',
          nm: 'Internet outage signal',
          x: countryById[o.entity.code].x,
          y: countryById[o.entity.code].y,
          iso: [o.entity.code],
          t: Date.now() - DAY,
          end: Date.now(),
          on: true,
          sev: o.scores.overall > 1e7 ? 2 : 1,
          src: 'IODA',
          url: 'https://ioda.inetintel.cc.gatech.edu/country/' + o.entity.code,
        }));
    },
  },
  who: {
    name: 'WHO',
    label: 'Disease outbreaks',
    every: 3 * HOUR,
    home: 'https://www.who.int/emergencies/disease-outbreak-news',
    async load() {
      const d = await getJSON(
        'https://www.who.int/api/news/diseaseoutbreaknews?$orderby=PublicationDate%20desc&$top=25&$select=Title,PublicationDate,ItemDefaultUrl,Summary',
      );
      return d.value.map(v => {
        const title = plainText(v.Title),
          iso = countriesIn(title),
          c = countryById[iso[0]];
        return {
          id: 'w' + v.ItemDefaultUrl,
          k: 'health',
          nm: title,
          iso,
          x: c?.x ?? null,
          y: c?.y ?? null,
          t: Date.parse(v.PublicationDate),
          end: Date.parse(v.PublicationDate) + 30 * DAY,
          day: Date.parse(v.PublicationDate),
          sev: 1,
          txt: plainText(v.Summary).slice(0, 600),
          src: 'WHO',
          url: 'https://www.who.int/emergencies/disease-outbreak-news/item' + v.ItemDefaultUrl,
        };
      });
    },
  },
  launch: {
    name: 'The Space Devs',
    label: 'Rocket launches',
    every: 60 * MIN,
    calm: 1,
    wait: 20 * MIN,
    home: 'https://thespacedevs.com/',
    on: () => shows('launch') || state.topic === 'space',
    async load() {
      const d = await getJSON('https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=20&mode=normal');
      return d.results
        .filter(l => Date.parse(l.net) > Date.now() - 6 * HOUR)
        .map(l => ({
          id: 'l' + l.id,
          k: 'launch',
          nm: l.name.replace(' | ', ', '),
          x: +l.pad.longitude,
          y: +l.pad.latitude,
          iso: [],
          where: l.pad.location.name,
          at: Date.parse(l.net),
          st: l.status.name,
          by: l.launch_service_provider?.name,
          txt: l.mission?.description || '',
          src: 'The Space Devs',
          url: 'https://spacelaunchnow.me/launch/' + l.slug,
        }));
    },
  },
  iss: {
    name: 'Where the ISS at',
    label: 'Space station position',
    every: 15e3,
    nocache: true,
    home: 'https://wheretheiss.at/',
    on: () => shows('iss'),
    async load() {
      const d = await getJSON('https://api.wheretheiss.at/v1/satellites/25544');
      return [
        {
          id: 'iss',
          k: 'iss',
          nm: 'International Space Station',
          x: d.longitude,
          y: d.latitude,
          alt: d.altitude,
          v: d.velocity,
          iso: [],
          src: 'wheretheiss.at',
          url: 'https://wheretheiss.at/',
        },
      ];
    },
  },
  kp: {
    name: 'NOAA SWPC',
    label: 'Space weather',
    every: 60 * MIN,
    home: 'https://www.swpc.noaa.gov/',
    on: () => state.topic === 'space',
    async load() {
      const [a, b] = await Promise.all([
        getJSON('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json'),
        getJSON('https://services.swpc.noaa.gov/products/alerts.json'),
      ]);
      return {
        kp: a.map(r => [parseDate(r.time_tag), +r.Kp]).filter(r => isFinite(r[1])),
        al: b
          .slice(0, 40)
          .map(x => ({
            t: parseDate(x.issue_datetime),
            m: (x.message.match(/(?:ALERT|WARNING|WATCH|SUMMARY): *([^\r\n]+)/) || [])[1],
          }))
          .filter(x => x.m)
          .slice(0, 6),
      };
    },
  },
};
