// Stock exchanges, open or closed according to their usual trading hours.

// code, name, longitude, latitude, time zone, sessions, days when not Monday to Friday
const SUNDAY_TO_THURSDAY = 'SunMonTueWedThu',
  EXCHANGES = [
    ['NYSE', 'New York Stock Exchange and Nasdaq', -74.01, 40.71, 'America/New_York', '9:30-16:00'],
    ['TSX', 'Toronto Stock Exchange', -79.38, 43.65, 'America/Toronto', '9:30-16:00'],
    ['BMV', 'Mexican Stock Exchange', -99.16, 19.43, 'America/New_York', '9:30-16:00'],
    ['B3', 'B3, São Paulo', -46.63, -23.55, 'America/Sao_Paulo', '10:00-16:55', 0, { us: '10:00-17:55' }],
    [
      'BYMA',
      'Buenos Aires Stock Exchange',
      -58.37,
      -34.6,
      'America/Argentina/Buenos_Aires',
      '10:30-17:00',
      0,
      { us: '10:30-18:00' },
    ],
    ['BCS', 'Santiago Stock Exchange', -70.65, -33.44, 'America/Santiago', '9:05-16:00'],
    ['BVC', 'Colombia Stock Exchange', -74.05, 4.66, 'America/New_York', '9:30-16:00'],
    ['BVL', 'Lima Stock Exchange', -77.03, -12.05, 'America/New_York', '9:30-16:00'],
    ['LSE', 'London Stock Exchange', -0.1, 51.51, 'Europe/London', '8:00-16:30'],
    ['ISE', 'Euronext Dublin', -6.26, 53.34, 'Europe/Dublin', '8:00-16:30'],
    ['PAR', 'Euronext Paris', 2.34, 48.87, 'Europe/Paris', '9:00-17:30'],
    ['AMS', 'Euronext Amsterdam', 4.89, 52.37, 'Europe/Amsterdam', '9:00-17:30'],
    ['BRU', 'Euronext Brussels', 4.35, 50.85, 'Europe/Brussels', '9:00-17:30'],
    ['LIS', 'Euronext Lisbon', -9.14, 38.72, 'Europe/Lisbon', '8:00-16:30'],
    ['FRA', 'Frankfurt Stock Exchange, Xetra', 8.68, 50.11, 'Europe/Berlin', '9:00-17:30'],
    ['SIX', 'SIX Swiss Exchange', 8.53, 47.39, 'Europe/Zurich', '9:00-17:20'],
    ['BME', 'Madrid Stock Exchange', -3.69, 40.42, 'Europe/Madrid', '9:00-17:30'],
    ['MIL', 'Borsa Italiana, Milan', 9.18, 45.46, 'Europe/Rome', '9:00-17:30'],
    ['VIE', 'Vienna Stock Exchange', 16.37, 48.21, 'Europe/Vienna', '9:00-17:30'],
    ['WSE', 'Warsaw Stock Exchange', 21.02, 52.23, 'Europe/Warsaw', '9:00-16:50'],
    ['STO', 'Nasdaq Stockholm', 18.07, 59.33, 'Europe/Stockholm', '9:00-17:30'],
    ['CPH', 'Nasdaq Copenhagen', 12.57, 55.68, 'Europe/Copenhagen', '9:00-17:00'],
    ['HEL', 'Nasdaq Helsinki', 24.94, 60.17, 'Europe/Helsinki', '10:00-18:30'],
    ['OSE', 'Oslo Stock Exchange', 10.74, 59.91, 'Europe/Oslo', '9:00-16:20'],
    ['ATH', 'Athens Stock Exchange', 23.73, 37.98, 'Europe/Athens', '10:30-17:00'],
    ['BIST', 'Borsa Istanbul', 29.05, 41.11, 'Europe/Istanbul', '10:00-18:00'],
    ['MOEX', 'Moscow Exchange', 37.61, 55.76, 'Europe/Moscow', '9:00-19:00'],
    ['JSE', 'Johannesburg Stock Exchange', 28.05, -26.1, 'Africa/Johannesburg', '9:00-16:50'],
    ['EGX', 'Egyptian Exchange, Cairo', 31.24, 30.05, 'Africa/Cairo', '10:00-14:15', SUNDAY_TO_THURSDAY],
    ['NGX', 'Nigerian Exchange, Lagos', 3.39, 6.45, 'Africa/Lagos', '9:00-16:00'],
    ['CSE', 'Casablanca Stock Exchange', -7.62, 33.59, 'Africa/Casablanca', '9:30-15:30'],
    [
      'NSEK',
      'Nairobi Securities Exchange',
      36.82,
      -1.29,
      'Africa/Nairobi',
      '9:30-15:00',
      0,
      { from: ['2027-01-04', '9:30-16:00'] },
    ],
    ['TADAWUL', 'Saudi Exchange, Riyadh', 46.64, 24.76, 'Asia/Riyadh', '10:00-15:00', SUNDAY_TO_THURSDAY],
    ['QSE', 'Qatar Stock Exchange', 51.53, 25.29, 'Asia/Qatar', '9:30-13:00', SUNDAY_TO_THURSDAY],
    ['BK', 'Boursa Kuwait', 47.98, 29.37, 'Asia/Kuwait', '9:00-13:00', SUNDAY_TO_THURSDAY],
    ['DFM', 'Dubai Financial Market', 55.29, 25.22, 'Asia/Dubai', '10:00-14:45'],
    ['ADX', 'Abu Dhabi Securities Exchange', 54.37, 24.49, 'Asia/Dubai', '10:00-14:45'],
    ['NSE', 'Mumbai, NSE and BSE', 72.85, 19.02, 'Asia/Kolkata', '9:15-15:30'],
    [
      'PSX',
      'Pakistan Stock Exchange, Karachi',
      67,
      24.85,
      'Asia/Karachi',
      '9:32-15:30',
      0,
      { fri: '9:17-12:00 14:32-16:30' },
    ],
    ['DSE', 'Dhaka Stock Exchange', 90.41, 23.73, 'Asia/Dhaka', '10:00-14:10', SUNDAY_TO_THURSDAY],
    ['CSEL', 'Colombo Stock Exchange', 79.84, 6.93, 'Asia/Colombo', '9:30-14:30'],
    ['SSE', 'Shanghai Stock Exchange', 121.51, 31.24, 'Asia/Shanghai', '9:30-11:30 13:00-15:00'],
    ['SZSE', 'Shenzhen Stock Exchange', 114.06, 22.54, 'Asia/Shanghai', '9:30-11:30 13:00-15:00'],
    ['HKEX', 'Hong Kong Stock Exchange', 114.16, 22.28, 'Asia/Hong_Kong', '9:30-12:00 13:00-16:00'],
    ['TWSE', 'Taiwan Stock Exchange, Taipei', 121.56, 25.03, 'Asia/Taipei', '9:00-13:30'],
    ['TSE', 'Tokyo Stock Exchange', 139.78, 35.68, 'Asia/Tokyo', '9:00-11:30 12:30-15:30'],
    ['KRX', 'Korea Exchange, Seoul', 126.93, 37.52, 'Asia/Seoul', '9:00-15:30'],
    ['SGX', 'Singapore Exchange', 103.85, 1.28, 'Asia/Singapore', '9:00-12:00 13:00-17:00'],
    ['MYX', 'Bursa Malaysia, Kuala Lumpur', 101.69, 3.15, 'Asia/Kuala_Lumpur', '9:00-12:30 14:30-16:45'],
    [
      'IDX',
      'Indonesia Stock Exchange, Jakarta',
      106.81,
      -6.22,
      'Asia/Jakarta',
      '9:00-12:00 13:30-15:49',
      0,
      { fri: '9:00-11:30 14:00-15:49' },
    ],
    ['SET', 'Stock Exchange of Thailand, Bangkok', 100.56, 13.76, 'Asia/Bangkok', '10:00-12:30 14:00-16:30'],
    ['PSE', 'Philippine Stock Exchange, Manila', 121.05, 14.55, 'Asia/Manila', '9:30-12:00 13:00-14:45'],
    ['HOSE', 'Ho Chi Minh City Stock Exchange', 106.7, 10.77, 'Asia/Ho_Chi_Minh', '9:15-11:30 13:00-14:30'],
    ['ASX', 'Australian Securities Exchange, Sydney', 151.21, -33.86, 'Australia/Sydney', '10:00-16:00'],
    ['NZX', 'New Zealand Exchange, Wellington', 174.78, -41.29, 'Pacific/Auckland', '10:00-16:45'],
  ].map(([c, nm, x, y, tz, s, days, alt]) => ({
    c,
    nm,
    x,
    y,
    s,
    alt,
    tz,
    days: days || 'MonTueWedThuFri',
    f: new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    }),
  }));
// Hours of the day: `us` applies while New York is on winter time, `fri` on Fridays, `from` after a date. Checked against public sources in December 2026.
const isNewYorkWinter = d =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName: 'short' })
    .format(d)
    .includes('EST');
function hoursOf(exchange, day, now) {
  const { fri, us, from } = exchange.alt || {};
  if (fri && day === 'Fri') return fri;
  if (us && isNewYorkWinter(now)) return us;
  if (from && now >= Date.parse(from[0])) return from[1];
  return exchange.s;
}
// '9:00-12:00 13:00-17:00' becomes [[540, 720], [780, 1020]], in minutes since midnight.
const sessions = s =>
  s.split(' ').map(r =>
    r.split('-').map(q => {
      const [a, b] = q.split(':');
      return a * 60 + +b;
    }),
  );
function exchangesNow(now = Date.now()) {
  return EXCHANGES.map((b, i) => {
    const clock = Object.fromEntries(b.f.formatToParts(now).map(q => [q.type, q.value])),
      minutes = clock.hour * 60 + +clock.minute,
      hours = hoursOf(b, clock.weekday, now),
      session =
        b.days.includes(clock.weekday) && sessions(hours).find(r => minutes >= r[0] && minutes < r[1]);
    return {
      id: 'bo' + i,
      k: 'bourse',
      nm: b.nm,
      code: b.c,
      x: b.x,
      y: b.y,
      iso: [],
      open: !!session,
      left: session ? session[1] - minutes : 0,
      info: [
        ['Now', session ? 'Within usual trading hours' : 'Outside usual trading hours'],
        ['Local time', `${clock.weekday} ${clock.hour}:${clock.minute}`],
        [
          b.alt?.fri
            ? clock.weekday === 'Fri'
              ? 'Usual hours, Friday'
              : 'Usual hours, except Friday'
            : 'Usual hours',
          hours
            .split(' ')
            .map(r => r.replace('-', ' to '))
            .join(', ') +
            (b.tz === 'America/New_York' && b.c !== 'NYSE' ? ', New York time' : ', local time'),
        ],
        ['Days', b.days === SUNDAY_TO_THURSDAY ? 'Sunday to Thursday' : 'Monday to Friday'],
      ],
      src: 'Compiled for EoGIS',
    };
  });
}
const exchangeList = () => {
  const all = exchangesNow(),
    open = all.filter(b => b.open).sort((a, b) => b.left - a.left),
    duration = minutes =>
      minutes >= 60
        ? `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`
        : minutes + ' min';
  return [
    h('p', { class: 'note' }, t('bourseNote', { a: open.length, b: all.length })),
    open.map(b =>
      h(
        'button',
        { class: 'ev', onclick: () => openEvent(b.id) },
        icon('bourse'),
        h('strong', null, b.nm),
        h('time', null, t('closesIn', { v: duration(b.left) })),
      ),
    ),
  ];
};
