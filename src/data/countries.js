// The countries: names, shapes, and how to recognise one from a place or from a headline.
// One country: { id: two letters, i3: three letters, en, fr: names, x, y: centre, pop: population,
//   cap: capital [French name, English name, x, y], polys: its shapes, boxes: a rectangle around each shape }.

const COUNTRIES = JSON.parse(document.getElementById('countries').textContent);
const BETTER_NAMES = {
  CN: ['Chine', 'China'],
  US: ['États-Unis', 'United States'],
  CD: ['RD Congo', 'DR Congo'],
  CG: ['Congo', 'Congo'],
  GM: ['Gambie', 'Gambia'],
  CZ: ['Tchéquie', 'Czechia'],
  VN: ['Viêt Nam', 'Vietnam'],
  CI: ['Côte d’Ivoire', 'Ivory Coast'],
};
const countryById = {},
  idByIso3 = {},
  idByName = {};
// Without accents or capitals, to compare names.
const simplify = s =>
  (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`]/g, "'")
    .toLowerCase();
for (const f of COUNTRIES.features) {
  const country = f.properties;
  idByName[simplify(country.fr)] = idByName[simplify(country.en)] = country.id;
  if (BETTER_NAMES[country.id]) [country.fr, country.en] = BETTER_NAMES[country.id];
  idByName[simplify(country.fr)] ??= country.id;
  idByName[simplify(country.en)] ??= country.id;
  if (!(countryById[country.id]?.pop > country.pop)) countryById[country.id] = country; // a few islets share their country's code
  if (country.i3 && country.i3 !== '-99') idByIso3[country.i3] ??= country.id;
  country.polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  country.boxes = country.polys.map(q =>
    q[0].reduce(
      (b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)],
      [180, 90, -180, -90],
    ),
  );
}
Object.assign(idByName, {
  turkiye: 'TR',
  'viet nam': 'VN',
  "cote d'ivoire": 'CI',
  burma: 'MM',
  'czech republic': 'CZ',
  usa: 'US',
  'democratic republic of congo': 'CD',
  'democratic republic of the congo': 'CD',
  micronesia: 'FM',
  'timor leste': 'TL',
  fiji: 'FJ',
  'east timor': 'TL',
});
const countryName = id => countryById[id]?.en || '';
// Counts how many edges a horizontal line crosses on its way out: an odd number means inside.
function isInRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [d, e] = ring[j];
    if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) inside = !inside;
  }
  return inside;
}
// Country at a longitude and latitude, or null at sea. The rectangles avoid testing most shapes.
function countryAt(x, y) {
  for (const f of COUNTRIES.features) {
    const country = f.properties;
    for (let i = 0; i < country.polys.length; i++) {
      const b = country.boxes[i];
      if (
        x >= b[0] &&
        x <= b[2] &&
        y >= b[1] &&
        y <= b[3] &&
        isInRing(x, y, country.polys[i][0]) &&
        !country.polys[i].slice(1).some(h => isInRing(x, y, h))
      )
        return country.id;
    }
  }
  return null;
}
// Other words that name a country in a headline: people, capitals, leaders. They are pieces of regular expressions.
// Leaders change: check them from time to time.
const ALIASES = {
  US: ['USA', 'US', 'U\\.S\\.', 'Washington', 'Trump', 'White House', 'Pentagon', 'Americans?'],
  RU: ['Russians?', 'Moscow', 'Putin', 'Kremlin'],
  UA: ['Ukrainians?', 'Kyiv', 'Zelenskyy?'],
  CN: ['Chinese', 'Beijing', 'Xi Jinping'],
  IL: ['Israelis?', 'Netanyahu', 'Tel Aviv'],
  PS: ['Gaza', 'West Bank', 'Palestinians?', 'Hamas'],
  IR: ['Iranians?', 'Tehran'],
  LB: ['Lebanese', 'Beirut', 'Hezbollah'],
  SY: ['Syrians?', 'Damascus'],
  FR: ['French', 'Paris', 'Macron'],
  DE: ['Germans?', 'Berlin'],
  GB: ['British', 'Britain', 'UK', 'London', 'England', 'Scotland', 'Wales'],
  ES: ['Spanish', 'Madrid'],
  IT: ['Italians?', 'Rome', 'Meloni'],
  TR: ['Turkish', 'Turkiye', 'Ankara', 'Istanbul', 'Erdogan'],
  IN: ['Indians?', 'New Delhi', 'Delhi', 'Modi'],
  PK: ['Pakistanis?', 'Islamabad'],
  JP: ['Japanese', 'Tokyo'],
  KR: ['South Koreans?', 'Seoul'],
  KP: ['North Koreans?', 'Pyongyang', 'Kim Jong[ -]un'],
  TW: ['Taiwanese', 'Taipei'],
  CU: ['Cubans?', 'Havana'],
  VE: ['Venezuelans?', 'Caracas', 'Maduro'],
  BR: ['Brazilians?', 'Lula'],
  MX: ['Mexicans?'],
  CO: ['Colombians?', 'Bogota'],
  AR: ['Argentines?', 'Milei'],
  CL: ['Chileans?'],
  HT: ['Haitians?', 'Port-au-Prince'],
  CA: ['Canadians?', 'Ottawa'],
  SD: ['Sudanese', 'Khartoum', 'Darfur'],
  CD: ['DRC', 'Congo', 'Congolese', 'Kinshasa', 'Goma', 'Kivu'],
  RW: ['Rwandans?', 'Kigali'],
  ML: ['Malians?', 'Bamako'],
  NE: ['Niamey'],
  BF: ['Ouagadougou'],
  NG: ['Nigerians?', 'Abuja', 'Lagos'],
  SN: ['Dakar'],
  CM: ['Cameroonians?'],
  KE: ['Kenyans?', 'Nairobi'],
  ET: ['Ethiopians?', 'Addis Ababa', 'Tigray'],
  SO: ['Somalis?', 'Mogadishu'],
  ZA: ['South Africans?', 'Pretoria', 'Johannesburg'],
  DZ: ['Algerians?'],
  MA: ['Moroccans?'],
  TN: ['Tunisians?'],
  LY: ['Libyans?'],
  EG: ['Egyptians?', 'Cairo'],
  SA: ['Saudis?', 'Riyadh'],
  YE: ['Yemenis?', 'Houthis?', 'Sanaa'],
  IQ: ['Iraqis?', 'Baghdad'],
  AE: ['UAE', 'Dubai', 'Abu Dhabi', 'Emirati'],
  QA: ['Qataris?', 'Doha'],
  AF: ['Afghans?', 'Kabul', 'Taliban'],
  BD: ['Bangladeshis?', 'Dhaka'],
  MM: ['Burmese'],
  PL: ['Polish', 'Warsaw'],
  HU: ['Hungarians?', 'Budapest', 'Orban'],
  RO: ['Romanians?'],
  RS: ['Serbians?', 'Belgrade'],
  BE: ['Belgians?'],
  CH: ['Swiss'],
  GR: ['Greeks?', 'Athens'],
  BY: ['Belarusians?', 'Lukashenko', 'Minsk'],
  DK: ['Danish'],
  NL: ['Dutch'],
  SE: ['Swedish'],
  NO: ['Norwegians?'],
  FI: ['Finnish', 'Helsinki'],
  IE: ['Irish'],
  ID: ['Indonesians?', 'Jakarta'],
  PH: ['Filipinos?', 'Philippine', 'Manila'],
  TH: ['Thais?', 'Bangkok'],
  VN: ['Vietnamese', 'Hanoi'],
  KH: ['Cambodians?'],
  AU: ['Australians?', 'Sydney', 'Melbourne'],
  NZ: ['New Zealanders?'],
  VA: ['Vatican', 'Pope'],
  NP: ['Nepali', 'Kathmandu'],
  PE: ['Peruvians?'],
  CI: ['Ivorian'],
  CZ: ['Czech'],
};
// Longest first, so that “Guinea” is not read inside “Equatorial Guinea”.
const MATCHERS = [];
for (const country of Object.values(countryById)) {
  const names = new Set([country.en].map(s => simplify(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  if (country.id === 'JO') names.delete('jordan');
  if (country.id === 'CG') {
    names.clear();
    names.add('congo-brazzaville');
    names.add('brazzaville');
  }
  if (country.id === 'US') names.delete('us');
  for (const n of names) if (n.length > 2) MATCHERS.push([n, country.id]);
  for (const a of ALIASES[country.id] || []) MATCHERS.push([simplify(a), country.id]);
}
MATCHERS.sort((a, b) => b[0].length - a[0].length);
const NAME_PATTERNS = MATCHERS.map(([s, id]) => [
  new RegExp(`(?<![\\p{L}\\d])(?:${s})(?![\\p{L}\\d])`, 'gu'),
  id,
]);
// Codes of the countries named in a headline, in the order of the text. A name found is wiped out, so that it is not read twice.
function countriesIn(title) {
  let text = simplify(
    title
      .replace(/\bus\b/g, '')
      .replace(/\bNew (Mexico|South Wales|England|Jersey)\b|\bPolish(?:ed|ing)\b/g, ' '),
  );
  const found = [];
  for (const [re, id] of NAME_PATTERNS) {
    const i = text.search(re);
    if (i >= 0) {
      found.push([i, id]);
      text = text.replace(re, m => ' '.repeat(m.length));
    }
  }
  return [...new Set(found.sort((a, b) => a[0] - b[0]).map(o => o[1]))];
}
