// All interface text lives here, in English only.
const TXT = {
  appTitle: 'EoGIS, the world live', search: 'Search', searchPh: 'Country, event, article, place…', searchNone: 'No results for “{q}”', searchHint: 'Type at least two letters.',
  back: 'Back', close: 'Close', look: 'Appearance', theme: 'Theme', dark: 'Dark', light: 'Light', colour: 'Main colour', custom: 'Your own colour', colourNote: 'The shade is adjusted so that text stays readable.',
  sources: 'Sources', sourcesOk: 'All active sources are responding', sourcesBad: '{n} source(s) not responding', sourcesLoading: 'Loading sources', refresh: 'Refresh all',
  stOk: 'Updated {t}', stCache: 'Saved copy, {t}', stLoad: 'Loading…', stWait: 'Waiting', stErr: 'Unavailable', stOff: 'Loads when needed',
  srcNote: 'Everything is requested directly by your browser. Headlines come from each outlet’s feed or official Bluesky account.', viaBsky: 'via Bluesky',
  tabNews: 'News', tabData: 'Data', tabEvents: 'Events', tabBrief: 'Briefing',
  newsLoading: 'Loading articles…', newsEmpty: 'No articles in this period.', newsFail: 'Articles could not be loaded. Check your connection, then refresh from Sources.',
  evEmpty: 'No events in this period with the active layers.', evLoading: 'Loading events…', more: 'Show more ({n})', loading: 'Loading…', noData: 'No data', loadFail: 'Could not load. It will be retried automatically.',
  tabPick: 'Layers', pickNote: 'Mix layers from any topic. Your choice is kept on this computer.', pickClear: 'Clear all', pickNone: 'No layers yet. Choose some in the panel.', pickEmpty: 'Choose layers first: their data will appear here.', pickImages: 'Weather and satellite images',
  base: 'Map background', baseNote: { s2: 'Sentinel-2: cloud-free photo mosaic, made from about three months of images.', s1: 'Sentinel-1: radar mosaic of one month. It sees through clouds and at night.' }, baseErr: 'Copernicus is not sending images at the moment.',
  domains: 'Topics', layers: 'Map layers', display: 'Display', tint: 'Countries in the news', night: 'Night areas', globe: 'Globe view', radar: 'Rain radar', sat: 'Satellite image', sst: 'Sea temperature',
  sevTitle: 'Level', sev0: 'Minor', sev1: 'Moderate', sev2: 'Major', sev3: 'Extreme', ongoing: 'Ongoing', atSea: 'At sea', overSea: 'Above the sea',
  fDate: 'Date', fStart: 'Started', fEnd: 'Last activity', fUntil: 'Until', fPlace: 'Location', fDepth: 'Depth', fWind: 'Top wind speed', fArea: 'Area', fFelt: 'Felt reports', fTsunami: 'Tsunami', tsunamiYes: 'Bulletin issued, see the source', fCoord: 'Coordinates', fSource: 'Source',
  openSource: 'Open on {s}', seeCountry: 'Country page: {c}', zoomHere: 'Centre the map', reports: 'Reports',
  weatherAt: 'Weather in {c}', weatherHere: 'Local weather', localTime: 'Local time: {t}', wind: 'Wind {v} km/h', humidity: 'humidity {v}%',
  keyFigures: 'Key figures', wbSource: 'World Bank, latest year available', pop: 'Population', gdp: 'GDP', infl: 'Inflation', life: 'Life expectancy', capital: 'Capital: {c}',
  ctyNews: 'Articles mentioning it', ctyEvents: 'Current or recent events', ctyNoNews: 'No loaded article mentions this country.', ctyNoEvents: 'No events in this period.',
  p1: '24 h', p7: '7 d', p30: '30 d', period: 'Period', tlLabel: 'Timeline. Drag to select a range, arrow keys to move it, Escape to clear it.', tlEvents: 'Events', tlNews: 'Articles', tlClear: 'Clear range', tlHint: 'Drag to select a range', tlBin: '{d}: {e} events, {n} articles',
  zoomIn: 'Zoom in', zoomOut: 'Zoom out', home: 'World view', map: 'World map', noWebgl: 'The map needs WebGL, which is disabled in this browser. The panels still work.',
  gCountry: 'Countries', gEvent: 'Events and places', gNews: 'Articles', mapCredits: 'Base map: ',
  briefNote: 'Written by Wikipedia editors, Portal:Current events, CC BY-SA', briefFail: 'The briefing could not be loaded.',
  fxTitle: 'One euro buys', fxNote: 'ECB reference rates of {d}, change over one month', cryptoTitle: 'Cryptocurrencies', cryptoNote: 'In US dollars, 24-hour change, 7-day line', markets: 'Markets', marketsNote: 'Live charts by TradingView, some quotes delayed', metals: 'Metals', metalsNote: 'Spot prices in US dollars, per ounce (copper per pound)', fng: 'Crypto fear and greed', fngNote: 'Index from 0 (extreme fear) to 100 (extreme greed)',
  kpTitle: 'Geomagnetic activity', kpNote: 'Kp index over 7 days. From 5 upward, magnetic storm and possible auroras.', kpCalm: 'Quiet', kpActive: 'Unsettled', kpStorm: 'Magnetic storm',
  forecasts: 'Forecasts', forecastsNote: 'Probabilities from Manifold, a play-money prediction market', confTitle: 'Armed conflicts and attacks',
  airTitle: 'Air quality in large cities', airNote: 'US air quality index, highest first. Above 100, unhealthy for sensitive groups.',
  gridTitle: 'Power grid', gridNote: 'Lines of 330 kV and above. Thicker lines carry a higher voltage. Simplified copy of OpenStreetMap from December 2026, prepared from OpenInfraMap; some countries are less completely mapped.', gridV: ['Power line, 330 to 499 kV', 'Power line, 500 to 699 kV', 'Power line, 700 kV and above'],
  infraNote: 'Locations are a fixed copy embedded in this file.', plantsNote: 'Nuclear plants and {n} other plants of 100 MW or more, from the WRI Global Power Plant Database. Its last edition dates from 2021, so newer plants are missing.',
  flights: 'Live flights and ships', flightsNote: 'No open feed covers the whole world. These sites show them live:',
  crisTitle: 'Humanitarian emergencies', crisNote: 'Latest operations reported to the Red Cross and Red Crescent (IFRC GO)', fHit: 'People affected',
  refuTitle: 'Where refugees come from', refuTo: 'Where they are hosted', refuNote: 'Refugees and other people in need of international protection, {y} (UNHCR). The map layer “Refugees by origin” shows every country.', refuCty: 'Refugees', refuCtyNote: 'Including other people in need of international protection, {y} (UNHCR)', refuFrom: 'From this country', refuIn: 'Hosted here',
  waveTitle: 'Highest waves now', waveNote: 'Wave height at {n} points across the oceans (Open-Meteo)', rivTitle: 'Large rivers', rivNote: 'Modelled flow in m³/s and change expected in 7 days (GloFAS, via Open-Meteo)', rivNext: '{v} in 7 days', rivFlat: 'Stable over 7 days', fFlow: 'Flow today', fWas: '7 days ago', fNext: 'Forecast in 7 days', fPeriod: 'Time between waves',
  satTitle: 'Satellite layers', satNote: 'NASA images, one to three days old. Choose one or more to show on the map.', rain: 'Rain and snow', dust: 'Dust and smoke', no2: 'NO₂ pollution', seaice: 'Sea ice', aurora: 'Aurora forecast',
  half: 'Half transparent', pickLegend: 'These layers are images. Their colours are explained in the legend on the map.', grat: 'Map grid', info: 'Scale and coordinates', compass: 'North. Click to turn the map back. Drag with the right button to rotate it.', tools: 'Map tools: measure, annotate, grid, scale',
  tool: { measure: 'Measure', annotate: 'Annotate', names: { dist: 'Distance', surf: 'Area', point: 'Marker', text: 'Text', line: 'Line', area: 'Shape', free: 'Freehand' }, ink: 'Colour', inkSel: 'Item colour', inks: ['Main colour', 'Red', 'Orange', 'Yellow', 'Green', 'Blue'],
    list: 'On the map', name: 'Name', go: 'Show on the map', del: 'Delete', empty: 'What you draw is kept in this browser only.', export: 'Export', import: 'Import', clear: 'Clear all', sure: 'Delete everything?', undo: 'Undo', finish: 'Finish', cancel: 'Cancel',
    added: n => n === 1 ? '1 item added.' : n + ' items added.', bad: 'Nothing to add: the file must be GeoJSON with points, lines or polygons.',
    hint: { dist: 'Click the start of the line', surf: 'Click the first corner', point: 'Click to place the marker', text: 'Click where the text goes', line: 'Click the start of the line', area: 'Click the first corner', free: 'Hold and drag to draw', more: 'Click to add points, double-click to finish' } },
  lights: 'Night lights',
  compare: 'Countries compared', highest: 'Highest', lowest: 'Lowest', ctyInd: 'Compared figures',
  airports: 'Airports', airportsNote: '{a} airports with airline flights and {b} smaller airfields, from OurAirports. The airfields are off at first: turn on “Small airfields” in the layers.',
  bourseTitle: 'Stock exchanges now', bourseNote: '{a} of {b} are within their usual trading hours. Public holidays, Ramadan hours and extended sessions are not taken into account.', closesIn: '{v} left',
  dcNote: '{n} sites mapped in OpenStreetMap, December 2026. Europe and North America are more completely mapped than the rest.', refinNote: '{n} sites mapped in OpenStreetMap, December 2026. China and Japan are only partly covered.',
  heatNote: 'Highest “feels like” temperature of the day, with humidity and wind (Open-Meteo)', iscTitle: 'Most targeted services', iscNote: 'Number of addresses seen trying each service on {d}, by volunteers’ sensors (SANS Internet Storm Center). Alert level: {v}.',
  legend: 'Legend', lg: { open: 'Usual trading hours', shut: 'Closed', plant: 'Larger dot, more power', gap: 'No colour: no data', radar: ['Light', 'Moderate', 'Heavy'], dust: ['Clear', 'Hazy', 'Thick'], air: ['Good', 'Hazardous'], news: 'articles', refu: 'people', aurora: 'chance to see it', rain: 'Rain', snow: 'Snow',
    s1: [['1428ff', 'Open water'], ['8f8a12', 'Vegetation, crops'], ['f6ee3c', 'Towns, buildings'], ['1c1206', 'Dry or smooth ground']] },
  lowTitle: 'Low-carbon electricity', lowNote: 'Share of nuclear and renewables in each country’s electricity, latest year available (Our World in Data, from Ember and the Energy Institute). A stronger colour on the map means a higher share.', lowMost: 'Large countries, highest share', lowLeast: 'Large countries, lowest share', lowCty: 'Low-carbon electricity',
  orbTitle: 'Satellites', orbNote: '{a} of the brightest objects and {b} navigation satellites (GPS, Galileo, GLONASS, BeiDou). Positions are computed from their orbits and approximate.', fPer: 'One orbit', auTitle: 'Aurora forecast', auNote: 'Chance of seeing an aurora, for {t}. A stronger green on the map means more likely. Highest chance now: {n}% in the north, {s}% in the south.',
  netTitle: 'Internet network', netNote: 'Address blocks visible worldwide over one year (RIPEstat). A sudden drop can mean a shutdown.', netNow: 'Visible now',
  kevTitle: 'Exploited vulnerabilities', kevNote: 'Latest additions to the US CISA catalogue', kevRansom: 'Used by ransomware', outTitle: 'Internet outage signals', outNote: 'Countries with the strongest drop signals in 24 hours, measured by IODA. Small networks can trigger false signals.',
  whoTitle: 'Disease outbreak news', whoNote: 'World Health Organization',
  launches: 'Next launches', issTitle: 'International Space Station', issNow: 'Altitude {a} km, {v} km/h', swTitle: 'Space weather alerts', follow: 'Show on the map',
 
};
const missing = new Set();
function t(key, vars) {
  const s = TXT[key]; if (s == null) { missing.add(key); console.warn('[text] missing:', key); return key; }
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '') : s;
}
const US = { AK:'Alaska', AL:'Alabama', AR:'Arkansas', AZ:'Arizona', CA:'California', CO:'Colorado', HI:'Hawaii', ID:'Idaho', IL:'Illinois', KS:'Kansas', KY:'Kentucky', MO:'Missouri', MT:'Montana', NC:'North Carolina', NM:'New Mexico', NV:'Nevada', NY:'New York', OK:'Oklahoma', OR:'Oregon', SC:'South Carolina', TN:'Tennessee', TX:'Texas', UT:'Utah', VA:'Virginia', WA:'Washington', WY:'Wyoming' };
const WMO = { 0:'Clear sky', 1:'Mostly clear', 2:'Partly cloudy', 3:'Overcast', 45:'Fog', 48:'Fog', 51:'Drizzle', 53:'Drizzle', 55:'Drizzle', 56:'Freezing drizzle', 57:'Freezing drizzle', 61:'Rain', 63:'Rain', 65:'Heavy rain', 66:'Freezing rain', 67:'Freezing rain', 71:'Snow', 73:'Snow', 75:'Heavy snow', 77:'Snow', 80:'Showers', 81:'Showers', 82:'Heavy showers', 85:'Snow showers', 86:'Snow showers', 95:'Thunderstorm', 96:'Thunderstorm', 99:'Thunderstorm' };

// ---------- Layers: what can be drawn on the map ----------
// dated: follows the period and timeline. Icons are 20×20 filled paths.
const KIND = {
  conflict: { n: 'Conflict events', dated: 1, i: 'M10 1l2.200 5.200L17.500 4l-2.200 5.200L19 12l-5 .8L13 18l-3-3.800L7 18l-1-5.200L1 12l3.700-2.800L2.500 4l5.300 2.200z' },
  quake: { n: 'Earthquakes', dated: 1, i: 'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8z' },
  storm: { n: 'Cyclones', dated: 1, i: 'M9.500 4A6 6 0 0 1 16 10c0 5-4.500 8-10.500 8.500 2-1 3.500-1.800 4-2.500A6 6 0 0 1 4 10c0-5 4.500-8 10.500-8.500-2 1-4 1.800-5 2.500zM10 7.600a2.400 2.400 0 1 0 0 4.800 2.400 2.400 0 0 0 0-4.800z' },
  volcano: { n: 'Volcanoes', dated: 1, i: 'M7.500 7h5l6 11h-17zM9 1.500h2V5H9zM4.500 3l1.500-1 2 3-1.500 1zM15.500 3 14 2l-2 3 1.500 1z' },
  fire: { n: 'Wildfires', dated: 1, i: 'M10.500 1c.5 4 5.500 6 5.500 11a6 6 0 0 1-12 0c0-2.500 1.200-4 2.500-5.500.3 1.500.8 2.300 1.700 2.800C8 6 8.500 3 10.500 1z' },
  flood: { n: 'Floods', dated: 1, i: 'M10 1.500c3.500 4.500 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-11z' },
  drought: { n: 'Droughts', dated: 1, i: 'M3 3h14v14H3zm3.500 3v2.500L9 10l-2.500 2v2H8l2.500-3L13 14h1.500v-1.500L12 9.500 14 7V6h-1.500l-2 2.500L8 6z' },
  ice: { n: 'Icebergs', dated: 1, i: 'M10 1.500 18 10l-8 8.500L2 10z' },
  health: { n: 'Disease outbreaks', dated: 1, i: 'M7.500 2h5v5.500H18v5h-5.500V18h-5v-5.500H2v-5h5.500z' },
  outage: { n: 'Internet outages', dated: 1, i: 'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM6.500 5 10 8.500 13.500 5 15 6.500 11.500 10l3.500 3.500-1.500 1.500-3.500-3.500L6.500 15 5 13.500 8.500 10 5 6.500z' },
  air: { n: 'Air quality' },
  launch: { n: 'Rocket launches', i: 'M10 1c3 2.500 4 5.500 4 9l3 3.500V17l-4-1.500H7L3 17v-3.500L6 10c0-3.500 1-6.500 4-9zM8.500 16.500h3L10 19.500z' },
  iss: { n: 'Space station', i: 'M8 7h4v6H8zM1 6h5.500v8H1zM13.500 6H19v8h-5.500zM9.300 3h1.400v4H9.300zM9.300 13h1.400v4H9.300z' },
  nuclear: { n: 'Nuclear plants', i: 'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM10 8a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM6.700 4.400 8.600 7.600A2.800 2.800 0 0 0 7.200 10H3.600a6.400 6.400 0 0 1 3.100-5.600zM13.300 4.400A6.400 6.400 0 0 1 16.400 10h-3.600a2.800 2.800 0 0 0-1.400-2.400zM8.600 12.400a2.800 2.800 0 0 0 2.800 0l1.900 3.200a6.400 6.400 0 0 1-6.600 0z' },
  grid: { n: 'Power grid', line: 1, i: 'M8 2h4l1 4h4v2h-3.500l2.500 10h-2l-1.200-4H7.200L6 18H4L6.500 8H3V6h4zM8.600 8l-.9 4h4.600l-.9-4z' },
  plant: { n: 'Power plants', i: 'M2 18V9l5 3V9l5 3V2h4v16z' },
  port: { n: 'Ports', i: 'M10 1.500a2.500 2.500 0 0 1 1.200 4.700V8H14v2h-2.800v6c2.300-.4 3.800-1.800 4.300-3.500l-1.500.5 1.500-4 3 3.500-1.300.1C16.500 16 13.500 18.500 10 18.500S3.500 16 2.800 12.600L1.500 12.500l3-3.500L6 13l-1.500-.5c.5 1.700 2 3.100 4.300 3.500v-6H6V8h2.800V6.200A2.500 2.500 0 0 1 10 1.500z' },
  airport: { n: 'Airports', i: 'M10 1c1 0 1.500 1.500 1.500 3v3.500L19 12v2l-7.500-2.200V16l2 1.500V19L10 18l-3.500 1v-1.500l2-1.500v-4.200L1 14v-2l7.500-4.500V4C8.500 2.500 9 1 10 1z' },
  aero: { n: 'Small airfields', i: 'M10 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8z' },
  dc: { n: 'Data centres', i: 'M3 3h14v4H3zM3 8h14v4H3zM3 13h14v4H3zM5 4.500v1h2v-1zM5 9.500v1h2v-1zM5 14.500v1h2v-1z' },
  refinery: { n: 'Oil refineries', i: 'M2 18V8h4v10zM7 18V3h3v15zM11 18v-7h7v7zM12 9l2-4 1.500 2L17 4l1 5z' },
  bourse: { n: 'Stock exchanges', i: 'M3 17V9h3v8zM8.500 17V3h3v14zM14 17v-6h3v6z' },
  heat: { n: 'Heat in cities', i: 'M8 3a2 2 0 0 1 4 0v8.500a4 4 0 1 1-4 0z' },
  crisis: { n: 'Relief operations', dated: 1, i: 'M10 1.500 19 9l-1.300 1.500L16 9.200V18h-4.500v-5h-3v5H4V9.200l-1.700 1.300L1 9z' },
  wave: { n: 'Wave height', circ: 1, i: 'M1 9c3 0 3-3 6-3s3 3 6 3 3-2 6-2v3c-3 0-3 2-6 2s-3-3-6-3-3 3-6 3zM1 15c3 0 3-3 6-3s3 3 6 3 3-2 6-2v3c-3 0-3 2-6 2s-3-3-6-3-3 3-6 3z' },
  river: { n: 'River flow', i: 'M7 1h5c-1 4 4 5 4 9s-4 5-4 9H4c0-5 5-6 5-9S5 5 7 1z' },
  orb: { n: 'Satellites', i: 'M10 5.500 14.500 10 10 14.500 5.500 10zM1 7.500h3.500v5H1zM15.500 7.500H19v5h-3.500z' },
  lowc: { n: 'Low-carbon electricity', choro: 1, i: 'M2 3h7v6H2zM11 3h7v6h-7zM2 11h7v6H2zM11 11h7v6h-7z' }, refo: { n: 'Refugees by origin', choro: 1, i: 'M2 3h7v6H2zM11 3h7v6h-7zM2 11h7v6H2zM11 11h7v6h-7z' },
};
// Map backgrounds. ESA's public map services, the ones behind dataspace.copernicus.eu/globe: a light one for wide views, a detailed one from zoom 9.
const SENTINEL = ['6c1e9740-23fa-41be-935a-adc93398360e', 'f6f2479a-f026-4ee2-a504-05b68c28a4a0'].map(id => 'https://sh.dataspace.copernicus.eu/ogc/wms/' + id);
const BASES = { '': ['Map'], s2: ['Sentinel-2', 'S2-TRUE-COLOUR'], s1: ['Sentinel-1', 'S1-ENHANCED-VISUALISATION'] };
// Colour scales: NASA GIBS and RainViewer, sampled at regular steps from their published tables.
const SCALE = {rain: '00764e 008c32 00a503 35bb00 85d400 daea00 ffc201 ff7a1a ff4730 ff0707 ce0000 9c0000 640000 330000', snow: 'b1faee 98f4f4 7ed5ea 6ab4df 578ccf 4c6dc6 4350d0 4838da 5f2fe4 6f12e5 7a09bc 770792 630563 3a0330', dust: 'fffdcd fff090 ffe271 ffd055 ffb93e ff9c2b ff8121 ff621b fd3c13 ef200e dd0d0b c2020d a1000e 7d000e', no2: 'fffcc7 fff191 ffe67a ffda64 ffcf51 ffbb40 ffa530 ff9227 ff7f21 ff681c ff4d16 fd3312 f0210e 7f000e', seaice: '111111 870087 f800f8 7f00ff 0010ff 0094ff 00f1d4 00c247 44c100 bce900 ffb100 ff2a00 ff5555 ffffff', sst: '2b001a 510245 780673 560965 250c4c 1f2569 204291 2464b6 2b8edd 2daede 26b706 a5e100 ffe400 ff9f00 f66600 dc3700 ab1900 6b0200', radar: 'cec087 88ddee 00a3e0 0077aa 005588 ffee00 ffaa00 ff4400 c10000 ffaaff ff77ff ffffff'};
const RASTER = ['radar', 'sat', 'sst', 'rain', 'dust', 'no2', 'seaice', 'aurora', 'lights'];
// on: layers shown when the topic is opened. more: layers offered but off.
const DOMAINS = {
  overview: { n: 'Overview', on: ['conflict', 'quake', 'storm', 'volcano', 'flood', 'health'], more: ['crisis', 'fire', 'drought', 'radar'], tabs: ['news', 'brief', 'events'] },
  conflict: { n: 'Conflict', on: ['conflict', 'crisis'], more: ['refo', 'nuclear', 'outage'], tabs: ['data', 'news'], re: /\b(wars?|strikes?|struck|missiles?|drones?|troops|military|army|navy|ceasefire|truce|airstrikes?|bomb\w*|shelling|attack\w*|kill\w*|hostages?|rebels?|militants?|insurgen\w*|nuclear|weapons?|defen[cs]e|invasion|front ?line|nato|sanctions?)\b/i },
  environment: { n: 'Environment', on: ['quake', 'storm', 'volcano', 'fire', 'flood', 'air'], more: ['wave', 'river', 'drought', 'ice', 'radar', 'rain', 'dust', 'no2', 'seaice', 'sat', 'sst'], tabs: ['data', 'news'], re: /\b(climate|weather|storms?|cyclone|hurricane|typhoon|floods?|flooding|wildfires?|droughts?|earthquakes?|volcan\w*|emissions?|carbon|pollution|species|biodiversity|wildlife|forests?|glaciers?|heatwave|snow|conservation|environment\w*|el ni[nñ]o)\b/i },
  transport: { n: 'Transport', on: ['airport', 'port', 'wave'], more: ['aero', 'storm', 'radar'], tabs: ['data', 'news'], re: /\b(airlines?|airports?|flights?|planes?|aircraft|boeing|airbus|aviation|rail\w*|trains?|shipping|ships?|vessels?|tankers?|ports?|ferry|canal|strait|metro|subway|road|traffic|crash|cars?|trucks?|motorway|highway)\b/i },
  energy: { n: 'Energy', on: ['lowc', 'grid', 'nuclear', 'plant'], more: ['refinery', 'power', 'lights', 'port'], tabs: ['data', 'news'], re: /\b(oil|gas|lng|opec|brent|crude|energy|electricity|power (?:plants?|grid|cuts?|outages?)|blackouts?|nuclear|solar|wind farms?|coal|pipelines?|refiner\w*|fuel|petrol|batter(?:y|ies)|hydrogen|renewables?)\b/i },
  finance: { n: 'Finance', on: ['bourse', 'growth'], more: ['infl', 'gdppc', 'jobless', 'port', 'lights'], tabs: ['data', 'news'], re: /\b(markets?|stocks?|shares|bonds?|inflation|interest rates?|central bank|fed|ecb|tariffs?|trade|econom\w*|gdp|currency|dollar|euro|yen|yuan|bitcoin|crypto\w*|banks?|investors?|ipo|earnings|profits?|billion|debt|budget|gold|merger|acquire\w*)\b/i },
  cyber: { n: 'Tech & cyber', on: ['outage', 'dc'], more: ['net', 'secure', 'rnd'], tabs: ['data', 'news'], re: /\b(cyber\w*|hack\w*|ransomware|malware|breach\w*|vulnerabilit\w*|ai|artificial intelligence|chips?|semiconductors?|nvidia|openai|google|apple|microsoft|meta|software|internet|data cent(?:er|re)s?|quantum)\b/i },
  health: { n: 'Health', on: ['health', 'flu', 'air'], more: ['heat', 'measles', 'vacc', 'life', 'doctors'], tabs: ['data', 'news'], re: /\b(health|disease\w*|virus\w*|outbreaks?|epidemic|pandemic|ebola|mpox|cholera|measles|flu|influenza|covid|vaccin\w*|hospitals?|cancer|drugs?|medical|medicine|patients?|doctors?)\b/i },
  space: { n: 'Space', on: ['launch', 'iss', 'orb', 'aurora'], more: [], tabs: ['data', 'news'], re: /\b(space\w*|nasa|esa|rockets?|satellites?|orbit\w*|astronauts?|moon|lunar|mars|asteroids?|telescope|starship|artemis)\b/i },
};
// “My view” mixes layers from every topic. The last group belongs to Environment for the news.
const PICK = [['conflict', ['conflict', 'crisis', 'refo']], ['environment', ['quake', 'storm', 'volcano', 'fire', 'flood', 'drought', 'ice', 'air', 'wave', 'river']], ['transport', ['airport', 'aero', 'port']], ['energy', ['lowc', 'grid', 'nuclear', 'plant', 'refinery', 'power']], ['finance', ['bourse', 'growth', 'infl', 'gdppc', 'jobless']], ['cyber', ['outage', 'dc', 'net', 'secure', 'rnd']], ['health', ['health', 'heat', 'flu', 'measles', 'vacc', 'life', 'doctors']], ['space', ['launch', 'iss', 'orb', 'aurora']], ['environment', ['radar', 'sat', 'rain', 'dust', 'no2', 'seaice', 'sst'], 'pickImages']];
DOMAINS.custom = { n: 'My view', on: [], more: PICK.flatMap(p => p[1]), tabs: ['pick', 'data', 'events', 'news'] };
// Main colours offered; the first is the original one.
const COLOURS = [['Magenta', ''], ['Red', '#c62828'], ['Orange', '#c2570c'], ['Green', '#1f7a3f'], ['Teal', '#0f766e'], ['Blue', '#1d5fbf'], ['Violet', '#6d3fc0'], ['Grey', '#4b5b68']];
