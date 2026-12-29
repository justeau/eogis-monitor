// The panel on the right. keep: same page refreshed, so the scroll position stays.

function renderPanel(keep) {
  const panel = $('#panel'),
    view = state.view,
    scroll = $('.body')?.scrollTop || 0,
    toNodes = l => l.flat(9).filter(Boolean);
  if (view) {
    const event = view.type === 'ev' && findPoint(view.id);
    if (view.type === 'ev' && !event) {
      state.view = null;
      return renderPanel();
    }
    const country = countryById[view.id];
    panel.replaceChildren(
      h(
        'div',
        { class: 'dh' },
        h(
          'button',
          { class: 'back', onclick: goBack },
          h('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true' }, h('path', { d: 'M12 4 6 10l6 6' })),
          t('back'),
        ),
        h('h2', null, event ? eventTitle(event) : country.en),
        h(
          'p',
          null,
          event ? capitalise(placeOf(event)) : country.cap ? t('capital', { c: country.cap[1] }) : '',
        ),
      ),
      h('div', { class: 'body ctry' }, toNodes(event ? eventBody(event) : countryBody(view.id))),
    );
    return;
  }
  const tabNames = {
      news: 'tabNews',
      events: 'tabEvents',
      data: 'tabData',
      brief: 'tabBrief',
      pick: 'tabPick',
    },
    tab = currentTab(),
    topic = TOPICS[state.topic];
  const items = toNodes(
    tab === 'news'
      ? newsBody()
      : tab === 'events'
        ? eventList()
        : tab === 'brief'
          ? briefBody()
          : tab === 'pick'
            ? pickBody()
            : TOPIC_PAGES[state.topic](),
  );
  // The market charts would restart if they were replaced: keep them, and replace only what follows.
  const kept = keep && panel.querySelector('[data-keep]'),
    first = items[0];
  if (kept && first?.dataset?.keep === kept.dataset.keep && kept.isConnected) {
    const body = kept.parentElement;
    while (kept.nextSibling) kept.nextSibling.remove();
    body.append(...items.slice(1));
    body.scrollTop = scroll;
    return;
  }
  panel.replaceChildren(
    h('div', { class: 'ph' }, h('h2', null, topic.n)),
    (topic.tabs.length > 1 &&
      h(
        'div',
        { class: 'tabs', role: 'tablist' },
        topic.tabs.map(k =>
          h(
            'button',
            {
              role: 'tab',
              'aria-selected': String(tab === k),
              onclick: () => {
                state.tabs[state.topic] = k;
                state.shown = 60;
                savePrefs();
                renderPanel();
              },
            },
            t(tabNames[k]),
          ),
        ),
      )) ||
      '',
    h('div', { class: 'body', role: 'tabpanel' }, items),
  );
  if (keep) $('.body').scrollTop = scroll;
}
