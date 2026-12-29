// Asks the sources when they are needed. The last good answer is kept in the browser and shown at the next opening.
// state.status[key]: { s: wait, ok, cache (old copy) or err, at: time of the last answer, tried: time of the last request,
//   busy: request in progress, fail: the last one failed, n: failures in a row }.

for (const k of Object.keys(SOURCES)) {
  const c = store.get('v2:' + k);
  if (c && Date.now() - c.at < 7 * DAY) {
    state.data[k] = c.v;
    state.status[k] = { s: 'cache', at: c.at };
  } else state.status[k] = { s: 'wait' };
}
// Removes what older versions or removed sources left behind.
try {
  Object.keys(localStorage)
    .filter(
      k =>
        k.startsWith('eogis:d:') ||
        k === 'eogis:prefs' ||
        (k.startsWith('eogis:v2:') && !SOURCES[k.slice(9)]),
    )
    .forEach(k => localStorage.removeItem(k));
} catch {
  /* no storage */
}
// Failed sources are asked less and less often: 3 minutes, then 6, 12... up to one hour.
const retryDelay = (status, source) =>
  source.wait || Math.min(source.every, 60 * MIN, 3 * MIN * 2 ** Math.min(5, (status.n || 1) - 1));
const isNeeded = k => !SOURCES[k].on || !!SOURCES[k].on();
// force: the user asked for it, or the page has just opened.
async function load(key, force) {
  const status = state.status[key],
    source = SOURCES[key];
  if (!isNeeded(key) || status.busy) return;
  if (source.calm && status.at && Date.now() - status.at < source.every) return; // slow data: never asked more often than needed
  if (
    !force &&
    Date.now() - Math.max(status.at || 0, status.tried || 0) <
      (status.s === 'err' || status.fail ? retryDelay(status, source) : source.every)
  )
    return;
  status.busy = true;
  status.tried = Date.now();
  renderSources();
  try {
    state.data[key] = await source.load();
    state.status[key] = { s: 'ok', at: Date.now(), tried: status.tried };
    if (!source.nocache) store.set('v2:' + key, { at: Date.now(), v: state.data[key] });
  } catch (e) {
    console.info('[source]', key, e.message);
    state.status[key] = {
      s: state.data[key] ? 'cache' : 'err',
      at: status.at,
      tried: status.tried,
      fail: true,
      n: (status.n || 0) + 1,
    };
  }
  if (key === 'aurora') {
    drawImages();
    renderLegend();
    renderSoon();
  } else if (key === 'radar') drawImages();
  else if (key === 'iss' && status.at) drawMap();
  else renderSoon();
  renderSources();
}
// Several answers often arrive together: one display for all.
let renderTimer;
const renderSoon = () => {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(() => {
    assemble();
    render();
  }, 150);
};
const loadAll = force => Object.keys(SOURCES).forEach(k => load(k, force));
