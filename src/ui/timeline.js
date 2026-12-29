// The timeline: events above the line, articles below. A range can be dragged with the pointer or moved with the arrow keys.

// For each period in days: number of bars, and time covered by each.
const TIMELINE_STEPS = { 1: [24, HOUR], 7: [56, 3 * HOUR], 30: [30, DAY] };
function renderTime() {
  showTooltip();
  const [count, step] = TIMELINE_STEPS[state.days],
    end = Math.ceil(Date.now() / step) * step,
    start = end - count * step,
    eventBars = Array(count).fill(0),
    articleBars = Array(count).fill(0);
  for (const e of state.events)
    if (shows(e.k)) {
      const i = Math.floor((e.t - start) / step);
      if (i >= 0 && i < count) eventBars[i]++;
    }
  for (const e of topicArticles()) {
    const i = Math.floor((e.t - start) / step);
    if (i >= 0 && i < count) articleBars[i]++;
  }
  const WIDTH = 1000,
    barWidth = WIDTH / count,
    mostEvents = Math.max(1, ...eventBars),
    mostArticles = Math.max(1, ...articleBars),
    isSelected = i =>
      !state.range || (start + i * step < state.range[1] && start + (i + 1) * step > state.range[0]);
  const svg = h(
    'svg',
    {
      id: 'tls',
      viewBox: '0 0 1000 50',
      preserveAspectRatio: 'none',
      tabindex: '0',
      role: 'application',
      'aria-label': t('tlLabel'),
    },
    state.range &&
      h('rect', {
        class: 'sel',
        x: ((state.range[0] - start) / (count * step)) * WIDTH,
        y: 0,
        width: Math.max(1, ((state.range[1] - state.range[0]) / (count * step)) * WIDTH),
        height: 50,
      }),
    eventBars.map(
      (v, i) =>
        v > 0 &&
        h('rect', {
          class: 'e' + (isSelected(i) ? '' : ' dim'),
          x: i * barWidth + barWidth * 0.1,
          y: 29 - (v / mostEvents) * 28,
          width: barWidth * 0.8,
          height: (v / mostEvents) * 28,
        }),
    ),
    articleBars.map(
      (v, i) =>
        v > 0 &&
        h('rect', {
          class: 'n' + (isSelected(i) ? '' : ' dim'),
          x: i * barWidth + barWidth * 0.1,
          y: 31,
          width: barWidth * 0.8,
          height: (v / mostArticles) * 18,
        }),
    ),
    h('line', { class: 'ax', x1: 0, x2: WIDTH, y1: 30, y2: 30 }),
  );
  const barAt = e => {
    const b = svg.getBoundingClientRect();
    return Math.max(0, Math.min(count - 1, Math.floor(((e.clientX - b.left) / b.width) * count)));
  };
  const label = ts =>
    new Intl.DateTimeFormat(
      locale(),
      state.days === 30
        ? { day: 'numeric', month: 'short' }
        : { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' },
    ).format(ts);
  svg.addEventListener('pointermove', e => {
    const i = barAt(e);
    showTooltip(
      e.clientY > innerHeight - 90 ? { clientX: e.clientX, clientY: e.clientY - 70 } : e,
      t('tlBin', { d: label(start + i * step), e: eventBars[i], n: articleBars[i] }),
    );
  });
  svg.addEventListener('pointerleave', () => showTooltip());
  svg.addEventListener('pointerdown', e => {
    e.preventDefault();
    const s = barAt(e);
    let cur = s;
    const box = h('rect', { class: 'sel', y: 0, height: 50 });
    svg.querySelector('.sel')?.remove();
    svg.prepend(box);
    const draw = () => {
      box.setAttribute('x', Math.min(s, cur) * barWidth);
      box.setAttribute('width', (Math.abs(cur - s) + 1) * barWidth);
    };
    draw();
    const mv = q => {
        cur = barAt(q);
        draw();
      },
      up = () => {
        removeEventListener('pointermove', mv);
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', up);
        selectRange([start + Math.min(s, cur) * step, start + (Math.max(s, cur) + 1) * step]);
      };
    addEventListener('pointermove', mv);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  });
  svg.addEventListener('keydown', e => {
    if (e.key === 'Escape') return selectRange(null);
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const s = state.range || [end - step, end];
    const q = state.range ? [s[0] + d * step, s[1] + d * step] : s;
    if (q[0] >= start && q[1] <= end) selectRange(q);
    $('#tls').focus();
  });
  $('#time').replaceChildren(
    h(
      'div',
      { class: 'per', role: 'group', 'aria-label': t('period') },
      [1, 7, 30].map(d =>
        h(
          'button',
          {
            'aria-pressed': String(state.days === d),
            onclick: () => {
              state.days = d;
              state.range = null;
              savePrefs();
              render();
            },
          },
          t('p' + d),
        ),
      ),
    ),
    h(
      'div',
      { class: 'tl' },
      h(
        'div',
        { class: 'tlh' },
        h('span', null, h('i'), t('tlEvents')),
        h('span', null, h('i', { class: 'n' }), t('tlNews')),
        state.range
          ? h('button', { class: 'link', onclick: () => selectRange(null) }, t('tlClear'))
          : h('span', null, t('tlHint')),
      ),
      svg,
      h(
        'div',
        { class: 'tla' },
        [0, 0.25, 0.5, 0.75, 1].map(q => h('span', null, label(start + q * count * step))),
      ),
    ),
  );
}
const selectRange = s => {
  state.range = s;
  state.shown = 60;
  render();
};
