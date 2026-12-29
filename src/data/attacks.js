// Attack attempts seen by volunteers' sensors, and the names of the services they target.

const PORTS = {
  21: 'FTP, file transfer',
  22: 'SSH, remote access',
  23: 'Telnet, connected objects',
  25: 'SMTP, mail',
  53: 'DNS',
  80: 'HTTP, web',
  81: 'Web cameras',
  110: 'POP3, mail',
  123: 'NTP, time',
  135: 'Windows RPC',
  139: 'Windows file sharing',
  143: 'IMAP, mail',
  161: 'SNMP, network devices',
  443: 'HTTPS, web',
  445: 'Windows file sharing',
  993: 'IMAP, mail',
  1433: 'Microsoft SQL Server',
  1723: 'PPTP, VPN',
  2222: 'SSH, remote access',
  2375: 'Docker',
  3128: 'Web proxy',
  3306: 'MySQL',
  3389: 'Windows remote desktop',
  5060: 'SIP, phone calls',
  5432: 'PostgreSQL',
  5555: 'Android debugging',
  5900: 'VNC, remote screen',
  5985: 'Windows remote management',
  6379: 'Redis',
  7547: 'Internet boxes',
  7680: 'Windows updates',
  8000: 'Web',
  8080: 'Web',
  8081: 'Web',
  8088: 'Web',
  8443: 'HTTPS, web',
  8545: 'Ethereum nodes',
  8728: 'MikroTik routers',
  8888: 'Web',
  9200: 'Elasticsearch',
  11211: 'Memcached',
  27017: 'MongoDB',
  37215: 'Huawei routers',
};
SOURCES.isc = {
  name: 'SANS ISC',
  label: 'Attack attempts',
  every: 3 * HOUR,
  home: 'https://isc.sans.edu/',
  on: () => state.topic === 'cyber',
  async load() {
    const day = new Date(Date.now() - DAY).toISOString().slice(0, 10),
      [a, b] = await Promise.all([
        getJSON('https://isc.sans.edu/api/infocon?json'),
        getJSON(`https://isc.sans.edu/api/topports/records/10/${day}?json`),
      ]);
    const p = Object.values(b)
      .filter(q => q?.targetport)
      .map(q => [q.targetport, +q.sources, +q.records])
      .sort((x, y) => y[1] - x[1]);
    if (!p.length) throw new Error('empty');
    return { lv: a.status, day, p };
  },
};
