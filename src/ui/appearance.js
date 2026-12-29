// Theme and main colour.

const toRgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255),
  luminance = c => {
    const [r, g, b] = toRgb(c).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
// Contrast between two colours, as defined by the web accessibility rules: 4.5 is the minimum for text.
const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
// Moves a colour towards white or black, step by step, until text in it is readable on the background.
function readable(colour, background, target) {
  for (let i = 0; i < 50 && contrast(colour, background) < 4.6; i++)
    colour =
      '#' +
      toRgb(colour)
        .map(v =>
          Math.round((v + (target - v) * 0.06) * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');
  return colour;
}
function applyAccent() {
  const style = document.documentElement.style;
  if (!state.accent) {
    style.removeProperty('--accent');
    style.removeProperty('--on-accent');
    return;
  }
  const colour =
    state.theme === 'dark' ? readable(state.accent, '#1e2f3d', 1) : readable(state.accent, '#eef3f6', 0);
  style.setProperty('--accent', colour);
  style.setProperty(
    '--on-accent',
    contrast(colour, '#ffffff') >= contrast(colour, '#0b141c') ? '#ffffff' : '#0b141c',
  );
}
function restyle() {
  savePrefs();
  renderFixedTexts();
  renderTools();
  render();
  renderAppearance();
  if (map) {
    styleReady = false;
    tintedCountries = [];
    shadedCountries = [];
    map.setStyle(buildStyle(), { diff: false });
  }
}
function renderAppearance() {
  const box = $('#lookPop');
  if (box.hidden) return;
  const isCustom = state.accent && !COLOURS.some(c => c[1] === state.accent),
    focused = box.contains(document.activeElement) && document.activeElement.dataset.f;
  const input = h('input', {
    type: 'color',
    id: 'own',
    'data-f': 'own',
    oninput: e => {
      state.accent = e.target.value;
      applyAccent();
    },
    onchange: e => {
      state.accent = e.target.value;
      restyle();
    },
  });
  input.value = state.accent || '#a8176f';
  box.replaceChildren(
    h('h2', null, t('theme')),
    h(
      'div',
      { class: 'chips' },
      ['light', 'dark'].map(k =>
        h(
          'button',
          {
            'data-f': k,
            'aria-pressed': String(state.theme === k),
            onclick: () => {
              state.theme = k;
              restyle();
            },
          },
          t(k),
        ),
      ),
    ),
    h('h2', null, t('colour')),
    h(
      'div',
      { class: 'sws' },
      COLOURS.map(([n, c]) =>
        h('button', {
          'data-f': n,
          'aria-label': n,
          title: n,
          'aria-pressed': String(state.accent === c),
          style: `--s:${c || '#a8176f'}`,
          onclick: () => {
            state.accent = c;
            restyle();
          },
        }),
      ),
    ),
    h('label', { class: 'own' + (isCustom ? ' on' : ''), for: 'own' }, input, t('custom')),
    h('p', { class: 'note' }, t('colourNote')),
    h(
      'div',
      { class: 'mob' },
      h('h2', null, t('base')),
      backgroundButtons(),
      h('h2', null, t('display')),
      ['tint', 'night', 'globe'].map(displaySwitch),
    ),
  );
  if (focused) box.querySelector(`[data-f="${focused}"]`)?.focus();
}
function toggleAppearance(v = $('#lookPop').hidden) {
  $('#lookPop').hidden = !v;
  $('#themeBtn').setAttribute('aria-expanded', String(v));
  renderAppearance();
}
