(() => {
  const input = document.getElementById('glossary-query');
  const result = document.getElementById('glossary-result');
  const groups = Array.from(document.querySelectorAll('.glossary > details'), group => ({
    group,
    entries: Array.from(group.querySelectorAll('.glossary-entry'), node =>
      ({node, text: node.textContent.toLowerCase(), word: node.querySelector('h3').textContent}))
  }));
  let previous;
  let next;
  function filter() {
    const query = input.value.trim().toLowerCase();
    if (query && !previous) previous = groups.map(({group}) => group.open);
    let count = 0, exact;
    groups.forEach(({group, entries}, index) => {
      let hits = 0;
      for (const {node, text, word} of entries) {
        node.hidden = !text.includes(query);
        if (!node.hidden) hits++;
        if (word === query) exact = node;
      }
      group.hidden = !hits;
      group.open = query ? !!hits : (previous?.[index] ?? group.open);
      count += hits;
    });
    if (!query) previous = null;
    result.textContent = count ? count + ' 条' : '没有找到，请换一个词。';
    if (exact) {
      const link = document.createElement('a');
      link.href = '#' + exact.id;
      link.textContent = '直达「' + query + '」';
      result.append('　', link);
    }
  }
  input.closest('.glossary-tools').hidden = false;
  input.addEventListener('input', () => {
    cancelAnimationFrame(next);
    next = requestAnimationFrame(filter);
  });
  window.addEventListener('hashchange', () => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.matches('.glossary-entry') || !target.hidden) return;
    input.value = '';
    filter();
    target.closest('details').open = true;
    target.scrollIntoView();
  });
  filter();
})();
