// Fixed lists of points where some sources are asked, and the computed position of satellites.

// Large cities that are not capitals: name, longitude, latitude, country.
const EXTRA_CITIES = [
  ['Shanghai', 121.47, 31.23, 'CN'],
  ['Mumbai', 72.88, 19.08, 'IN'],
  ['Kolkata', 88.36, 22.57, 'IN'],
  ['Karachi', 67.01, 24.86, 'PK'],
  ['Lahore', 74.34, 31.55, 'PK'],
  ['Istanbul', 28.98, 41.01, 'TR'],
  ['São Paulo', -46.63, -23.55, 'BR'],
  ['Lagos', 3.38, 6.52, 'NG'],
  ['New York', -74.01, 40.71, 'US'],
  ['Los Angeles', -118.24, 34.05, 'US'],
  ['Chicago', -87.63, 41.88, 'US'],
  ['Toronto', -79.38, 43.65, 'CA'],
  ['Sydney', 151.21, -33.87, 'AU'],
  ['Johannesburg', 28.05, -26.2, 'ZA'],
  ['Milan', 9.19, 45.46, 'IT'],
  ['Hong Kong', 114.17, 22.32, 'HK'],
  ['Chengdu', 104.07, 30.57, 'CN'],
  ['Ho Chi Minh City', 106.63, 10.82, 'VN'],
  ['Almaty', 76.95, 43.25, 'KZ'],
  ['Dubai', 55.27, 25.2, 'AE'],
];
// Open sea points, one every 24° by 10°, and the name of their ocean.
let seaList;
const seaPoints = () =>
  (seaList ||= [...Array(14)]
    .flatMap((_, j) => [...Array(15)].map((_, i) => [-180 + i * 24 + (j % 2) * 12, j * 10 - 60]))
    .filter(p => !countryAt(...p)));
function oceanAt(x, y) {
  if (y < -45) return 'Southern Ocean';
  if (y > 66) return 'Arctic Ocean';
  if (x > -6 && x < 36 && y > 30 && y < 46) return 'Mediterranean Sea';
  if (y < 30 && ((x > 20 && x < 100) || (x >= 100 && x < 145 && y < -8))) return 'Indian Ocean';
  const isAtlantic = x > (y > 9 ? -100 : -70) && x < 25;
  return (y >= 0 ? 'North ' : 'South ') + (isAtlantic ? 'Atlantic' : 'Pacific');
}
// Gauges chosen on the main channel of the GloFAS model.
const RIVERS = [
  ['Amazon, Óbidos', -1.87, -55.62],
  ['Congo, Kinshasa', -4.3, 15.25],
  ['Yangtze, Wuhan', 30.65, 114.4],
  ['Ganges, Farakka', 24.7, 87.88],
  ['Brahmaputra, Guwahati', 26.18, 91.7],
  ['Mekong, Phnom Penh', 11.85, 105.0],
  ['Mississippi, Vicksburg', 32.2, -91.0],
  ['Paraná, Rosario', -33.0, -60.6],
  ['Orinoco, Ciudad Bolívar', 8.19, -63.5],
  ['Lena, Yakutsk', 62.1, 129.8],
  ['Ob, Salekhard', 66.6, 66.5],
  ['Yenisei, Krasnoyarsk', 56.0, 92.8],
  ['Amur, Khabarovsk', 48.4, 134.95],
  ['Nile, northern Sudan', 16.65, 33.3],
  ['Niger, Lokoja', 7.7, 6.7],
  ['Zambezi, Tete', -16.15, 33.55],
  ['Danube, Budapest', 47.6, 19.05],
  ['Rhine, Cologne', 51.05, 6.87],
  ['Volga, Volgograd', 48.8, 44.55],
  ['Indus, Sukkur', 27.8, 68.87],
  ['Yellow River, Jinan', 36.83, 117.05],
  ['Irrawaddy, Mandalay', 21.95, 96.0],
  ['Yukon, Pilot Station', 61.98, -162.88],
  ['Mackenzie, Norman Wells', 65.28, -126.8],
  ['St. Lawrence, Montreal', 45.45, -73.55],
  ['Murray, Renmark', -34.22, 140.65],
  ['Loire, Orléans', 47.85, 1.8],
  ['Po, Ferrara', 44.9, 11.7],
  ['Columbia, Portland', 45.72, -122.8],
];
// Position of a satellite from its published orbit: Kepler motion plus the drift due to the Earth's flattening. Good to a few tens of km, enough for a world map.
function satelliteAt(
  [name, epoch, inclination, node, eccentricity, perigee, anomaly, motion, motionChange, id, group],
  now = Date.now(),
) {
  const RADIAN = Math.PI / 180,
    days = (now - epoch) / DAY,
    radiansPerSecond = (motion * 2 * Math.PI) / 86400,
    semiAxis = Math.cbrt(398600.4418 / radiansPerSecond ** 2),
    cosine = Math.cos(inclination * RADIAN),
    drift =
      1.5 * 1.08263e-3 * (6378.137 / (semiAxis * (1 - eccentricity * eccentricity))) ** 2 * motion * 360;
  const meanAnomaly = ((anomaly + 360 * (motion * days + motionChange * days * days)) % 360) * RADIAN;
  // Kepler's equation has no direct solution: each turn gets closer.
  let eccentricAnomaly = meanAnomaly;
  for (let i = 0; i < 12; i++)
    eccentricAnomaly -=
      (eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly) /
      (1 - eccentricity * Math.cos(eccentricAnomaly));
  const latitudeArgument =
      2 *
        Math.atan2(
          Math.sqrt(1 + eccentricity) * Math.sin(eccentricAnomaly / 2),
          Math.sqrt(1 - eccentricity) * Math.cos(eccentricAnomaly / 2),
        ) +
      (perigee + drift * (2 - 2.5 * (1 - cosine * cosine)) * days) * RADIAN,
    earthAngle = 280.46061837 + 360.98564736629 * (now / DAY - 10957.5);
  const longitude =
    Math.atan2(cosine * Math.sin(latitudeArgument), Math.cos(latitudeArgument)) / RADIAN +
    node -
    drift * cosine * days -
    earthAngle;
  return {
    id: 'ob' + id,
    k: 'orb',
    nm: name,
    x: (((longitude % 360) + 540) % 360) - 180,
    y: Math.asin(Math.sin(inclination * RADIAN) * Math.sin(latitudeArgument)) / RADIAN,
    alt: semiAxis * (1 - eccentricity * Math.cos(eccentricAnomaly)) - 6371,
    per: 1440 / motion,
    g: group,
    iso: [],
    src: 'CelesTrak',
    url: 'https://celestrak.org/satcat/records.php?CATNR=' + id,
  };
}
// Capitals of the countries of more than 9 million people, and the cities above.
let cityList;
const largeCities = () =>
  (cityList ||= [
    ...Object.values(countryById)
      .filter(p => p.cap && p.pop > 9e6)
      .map(p => [p.cap[1], p.cap[2], p.cap[3], p.id]),
    ...EXTRA_CITIES,
  ]);
