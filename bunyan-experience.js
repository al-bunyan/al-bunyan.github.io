(() => {
  'use strict';
  const normalize = text => text.toLowerCase().normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').trim();
  document.querySelectorAll('[data-filter-root]').forEach(root => {
    const controls = root.querySelector('[data-filter-tools]');
    const search = root.querySelector('[data-faq-search]');
    const input = search?.querySelector('input');
    const buttons = [...controls.querySelectorAll('[data-filter]')];
    const items = [...root.querySelectorAll('[data-filter-item]')];
    const report = root.querySelector('[data-filter-empty]');
    let target = 'all';
    if (!items.length) return;
    const update = () => {
      const query = normalize(input?.value || '');
      let shown = 0;
      for (const item of items) {
        const category = target === 'all' || item.dataset.filterItem === target;
        const questions = [...item.querySelectorAll('details.question-card')];
        if (questions.length) {
          for (const question of questions) question.hidden = !!query && !normalize(question.textContent).includes(query);
          item.hidden = !category || questions.every(question => question.hidden);
        } else item.hidden = !category;
        if (!item.hidden) shown++;
      }
      report.hidden = shown !== 0;
    };
    buttons.forEach(button => button.addEventListener('click', () => {
      target = button.dataset.filter;
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
      update();
    }));
    input?.addEventListener('input', update);
    controls.hidden = false;
    if (search) search.hidden = false;
  });
  const dialog = document.querySelector('#gallery-view');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('img');
  const title = dialog.querySelector('h2');
  const caption = dialog.querySelector('p');
  const close = dialog.querySelector('[data-gallery-close]');
  let opener;
  document.querySelectorAll('[data-gallery-image]').forEach(link => link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    opener = link;
    const figure = link.closest('figure');
    image.src = link.href;
    image.hidden = false;
    image.alt = link.querySelector('img').alt;
    title.textContent = figure.querySelector('h3').textContent;
    caption.textContent = figure.querySelector('figcaption p').textContent;
    dialog.showModal();
    close.focus();
  }));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {if (event.target === dialog) dialog.close();});
  dialog.addEventListener('close', () => {image.hidden = true;image.removeAttribute('src');opener?.focus();});
})();
