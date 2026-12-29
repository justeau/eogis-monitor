// Heat in large cities.

// Upper limit in °C, colour, name
const HEAT_LEVELS = [
    [0, '#7d97e0', 'Freezing'],
    [27, '#4fae5b', 'No heat risk'],
    [32, '#e3c02f', 'Caution'],
    [41, '#f08a2c', 'Extreme caution'],
    [54, '#e2504a', 'Danger'],
    [99, '#a870c9', 'Extreme danger'],
  ],
  heatLevel = v => HEAT_LEVELS.find(q => v < q[0]) || HEAT_LEVELS.at(-1);
SOURCES.heat = {
  name: 'Open-Meteo',
  label: 'Heat in large cities',
  every: 3 * HOUR,
  calm: 1,
  home: 'https://open-meteo.com/en/docs',
  on: () => shows('heat'),
  async load() {
    const c = largeCities(),
      d = await getJSON(
        `https://api.open-meteo.com/v1/forecast?latitude=${c.map(q => q[2])}&longitude=${c.map(q => q[1])}&daily=apparent_temperature_max,temperature_2m_max,uv_index_max&timezone=auto&forecast_days=1`,
      );
    return d
      .map((r, i) => ({
        id: 'ht' + i,
        k: 'heat',
        nm: c[i][0],
        x: c[i][1],
        y: c[i][2],
        iso: [c[i][3]],
        v: Math.round(r.daily.apparent_temperature_max[0]),
        info: [
          ['Feels like, today’s peak', num(r.daily.apparent_temperature_max[0]) + ' °C'],
          ['Heat risk', heatLevel(r.daily.apparent_temperature_max[0])[2]],
          ['Temperature, today’s peak', num(r.daily.temperature_2m_max[0]) + ' °C'],
          ['UV index, today’s peak', num(r.daily.uv_index_max[0])],
        ],
        src: 'Open-Meteo',
        url: 'https://open-meteo.com/',
      }))
      .filter(r => isFinite(r.v));
  },
};
