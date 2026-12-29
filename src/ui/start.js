// Fixed texts, buttons of the page, keyboard, then the start of everything. This file runs last.

function credits() {
  $('#credits').classList.toggle('on', !!state.background);
  $('#credits').replaceChildren(
    externalLink('https://www.openstreetmap.org/copyright', '© OpenStreetMap'),
    ', ',
    externalLink('https://openfreemap.org', 'OpenFreeMap'),
    ', © OpenMapTiles, Natural Earth, NASA',
    ...(shows('radar')
      ? [', ', externalLink('https://www.rainviewer.com/', 'Weather data by RainViewer')]
      : []),
    ...(state.background
      ? [
          ', ',
          externalLink(
            'https://dataspace.copernicus.eu',
            `contains modified Copernicus Sentinel data ${new Date().getFullYear()}`,
          ),
        ]
      : []),
  );
}
function renderFixedTexts() {
  document.documentElement.dataset.theme = state.theme;
  applyAccent();
  document.title = t('appTitle');
  document.querySelectorAll('[data-t]').forEach(n => (n.textContent = t(n.dataset.t)));
  const lab = (n, k) => {
    n.setAttribute('aria-label', t(k));
    n.title = t(k);
  };
  lab($('#themeBtn'), 'look');
  $('#searchBtn').setAttribute('aria-label', t('search'));
  $('#srcBtn').setAttribute('aria-label', t('sources'));
  $('#q').placeholder = t('searchPh');
  $('#q').setAttribute('aria-label', t('search'));
  $('#res').setAttribute('aria-label', t('search'));
  lab($('#compass'), 'compass');
  lab($('#toolBtn'), 'tools');
  $('#toolPop').setAttribute('aria-label', t('tools'));
  document
    .querySelectorAll('#zoom [data-z]')
    .forEach(b => lab(b, { in: 'zoomIn', out: 'zoomOut', home: 'home' }[b.dataset.z]));
  $('#side').setAttribute('aria-label', t('domains'));
  $('#srcPop').setAttribute('aria-label', t('sources'));
  credits();
}
// Shows everything again, from the state.
function render() {
  credits();
  renderSide();
  renderTime();
  if (!state.view) renderPanel(true);
  drawMap();
}
$('#searchBtn').onclick = openSearch;
$('#q').oninput = doSearch;
$('#search').addEventListener('click', e => {
  if (e.target === $('#search')) $('#search').close();
});
$('#q').onkeydown = e => {
  const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (d && results.length) {
    e.preventDefault();
    activeResult = (activeResult + d + results.length) % results.length;
    markActive();
  }
  if (e.key === 'Enter' && results[activeResult]) {
    e.preventDefault();
    $('#search').close();
    results[activeResult]();
  }
};
addEventListener('keydown', e => {
  if (
    ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') ||
    (e.key === '/' && !/INPUT/.test(document.activeElement.tagName))
  ) {
    e.preventDefault();
    openSearch();
  } else if (!$('#search').open && $('#lookPop').hidden && $('#srcPop').hidden && handleToolKey(e))
    e.preventDefault();
  else if (e.key === 'Escape' && !$('#search').open) {
    if (!$('#lookPop').hidden) toggleAppearance(false);
    else if (!$('#srcPop').hidden) toggleSources(false);
    else if (state.view && document.activeElement.id !== 'tls') goBack();
  }
});
function toggleSources(v = $('#srcPop').hidden) {
  $('#srcPop').hidden = !v;
  $('#srcBtn').setAttribute('aria-expanded', String(v));
  renderSources();
}
$('#srcBtn').onclick = () => toggleSources();
addEventListener('pointerdown', e => {
  if (!$('#srcPop').hidden && !e.target.closest('#srcPop,#srcBtn')) toggleSources(false);
  if (!$('#lookPop').hidden && !e.target.closest('#lookPop,#themeBtn')) toggleAppearance(false);
});
$('#themeBtn').onclick = () => toggleAppearance();
$('#zoom').onclick = e => {
  const z = e.target.closest('button')?.dataset.z;
  if (!map || !z) return;
  z === 'in' ? map.zoomIn() : z === 'out' ? map.zoomOut() : flyTo(18, 24, homeZoom());
};

// ---------- The page starts here ----------
initTools();
renderFixedTexts();
assemble();
initMap();
render();
loadAll(true);
renderSources();
setInterval(() => {
  if (!document.hidden) {
    loadAll();
    render();
  }
}, MIN);
setInterval(() => {
  if (!document.hidden) {
    load('iss');
    if (shows('orb')) {
      drawMap();
      if (findPoint(state.view?.id)?.k === 'orb') renderPanel();
    }
  }
}, 15e3);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) loadAll();
});
// Back online: ask again at once, then once more, as the first requests can leave before the network is really up
addEventListener('online', () => {
  for (const ms of [1000, 10000])
    setTimeout(() => {
      for (const st of Object.values(state.status)) if (st.fail) st.tried = st.n = 0;
      loadAll();
      render();
    }, ms);
});
