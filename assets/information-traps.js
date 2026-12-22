// The complete handbook and the answer key remain available without JavaScript.
(() => {
  const tools = document.querySelector('.trap-tools');
  if (!tools) return;
  const query = tools.querySelector('#trap-query');
  const source = tools.querySelector('#trap-source');
  const status = tools.querySelector('.trap-status');
  const normalize = text => text.toLowerCase().normalize('NFKC').replace(/\s+/g, '');
  const families = [...document.querySelectorAll('.trap-family')].map(node => ({
    node,
    link: document.querySelector('.trap-nav a[href="#' + node.id + '"]'),
    rows: [...node.querySelectorAll('.trap-row')].map(row => ({
      row,
      count: row.querySelector('.trap-count'),
      terms: normalize([node.querySelector('h3').textContent, row.dataset.aliases,
        ...['.trap-name','.trap-method','.trap-mini','.trap-deep'].map(s => row.querySelector(s).textContent)].join(' ')),
      cases: [...row.querySelectorAll('.trap-case')].map(el => ({el, terms: normalize(el.textContent)}))
    }))
  }));
  function filter() {
    const words = query.value.trim().split(/\s+/).map(normalize);
    let modes = 0, examples = 0;
    for (const {node, link, rows} of families) {
      let found = false;
      for (const {row, terms, count, cases} of rows) {
        let total = 0;
        for (const entry of cases) {
          const match = (!source.value || entry.el.dataset.source === source.value)
            && words.every(w => terms.includes(w) || entry.terms.includes(w));
          entry.el.hidden = !match;
          if (match) total++;
        }
        row.hidden = !total;
        count.textContent = total + ' 例';
        if (total) { found = true; modes++; examples += total; }
      }
      link.hidden = node.hidden = !found;
    }
    status.textContent = modes ? '共 ' + modes + ' 种模式 · ' + examples + ' 则题例' : '没有匹配的题例。请更换关键词或重置来源。';
  }
  function clear() {
    query.value = source.value = '';
    filter();
  }
  function prepare(hash) {
    const target = document.getElementById(hash.slice(1));
    if (target?.closest('[hidden]') && target.closest('.trap-family')) clear();
  }
  query.addEventListener('input', filter);
  source.addEventListener('change', filter);
  tools.querySelector('button').addEventListener('click', () => { clear(); query.focus(); });
  document.addEventListener('click', event => {
    const a = event.target.closest('a[href^="#"]');
    if (a) prepare(a.hash);
  }, true);
  for (const event of ['popstate','hashchange']) {
    window.addEventListener(event, () => prepare(location.hash), true);
  }
  tools.hidden = false;
  filter();
  // Revealing the search controls changes the height above an initial fragment.
  if (location.hash) {
    prepare(location.hash);
    document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'});
  }
  document.querySelectorAll('.trap-drill').forEach(drill => {
    const key = drill.querySelector('details');
    const feedback = drill.querySelector('.trap-response');
    drill.addEventListener('change', event => {
      const choice = event.target.value;
      const correct = choice === key.dataset.answer;
      feedback.dataset.correct = String(correct);
      feedback.textContent = (correct ? '判断成立。' : '再核对一步。') +
        key.querySelector('[data-explain="' + choice + '"]').textContent.slice(2);
    });
  });
})();
