// News and Briefing tabs.

function newsBody() {
  const articles = visibleArticles();
  return [
    articles.length
      ? articles.slice(0, state.shown).map(a => articleRow(a))
      : emptyText(
          topicArticles().length
            ? 'newsEmpty'
            : isLoading(s => s.feed)
              ? 'newsLoading'
              : state.articles.length
                ? 'newsEmpty'
                : 'newsFail',
        ),
    moreButton(articles.length),
  ];
}
function briefBody() {
  if (!state.data.wiki) return [state.status.wiki.fail ? emptyText('briefFail') : emptyText('loading')];
  const byDay = new Map();
  for (const event of state.data.wiki) {
    if (!byDay.has(event.day)) byDay.set(event.day, new Map());
    const themes = byDay.get(event.day);
    if (!themes.has(event.cat)) themes.set(event.cat, []);
    themes.get(event.cat).push(event);
  }
  return [
    h(
      'p',
      { class: 'note', style: 'margin-top:12px' },
      externalLink('https://en.wikipedia.org/wiki/Portal:Current_events', t('briefNote')),
    ),
    [...byDay].slice(0, 4).map(([day, themes]) => [
      h(
        'h2',
        { class: 'day' },
        new Intl.DateTimeFormat('en-GB', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          timeZone: 'UTC',
        }).format(day),
      ),
      [...themes].map(([theme, entries]) =>
        h(
          'section',
          { class: 'brief' },
          h('h3', null, theme),
          entries.map(event =>
            h(
              'div',
              { class: 'bi' },
              event.topic && h('b', null, event.topic),
              h('p', null, event.txt),
              h(
                'div',
                { class: 'cts' },
                event.refs.slice(0, 3).map(r => externalLink(r[1], r[0])),
                event.iso
                  .slice(0, 2)
                  .map(q => h('button', { onclick: () => openCountry(q) }, countryName(q))),
              ),
            ),
          ),
        ),
      ),
    ]),
  ];
}
