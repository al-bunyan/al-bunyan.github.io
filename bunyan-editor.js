(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const form = get('article-form');
  const review = get('article-review');
  const status = get('article-status');
  const downloadStatus = get('download-status');
  let draft = null;
  let filename = '';
  function todayInRiyadh() {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
  }
  for (const name of ['title', 'body']) {
    form.elements[name].addEventListener('input', () => form.elements[name].setCustomValidity(''));
  }
  form.addEventListener('input', () => {
    if (draft) status.textContent = 'عدّلت المقال. اعمل معاينة جديدة قبل تنزيله.';
    review.hidden = true;
    draft = null;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const title = form.elements.title.value.trim();
    const summary = form.elements.summary.value.trim();
    const body = form.elements.body.value.trim();
    if (!title || !body) {
      const input = form.elements[!title ? 'title' : 'body'];
      input.setCustomValidity(!title ? 'اكتب عنوان المقال.' : 'اكتب نص المقال.');
      input.reportValidity();
      return;
    }
    const date = todayInRiyadh();
    draft = { title, summary, body, date, published: true };
    filename = `article-${date}-${crypto.randomUUID().slice(0, 12)}.json`;
    get('preview-title').textContent = title;
    get('preview-summary').textContent = summary;
    get('preview-summary').hidden = !summary;
    get('preview-body').textContent = body;
    status.textContent = '';
    downloadStatus.textContent = '';
    review.hidden = false;
    get('review-heading').focus();
  });
  get('article-download').addEventListener('click', () => {
    if (!draft) return;
    const blob = new Blob([JSON.stringify(draft, null, 2) + '\n'], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    downloadStatus.textContent = `الملف جاهز للرفع: ${filename}`;
  });
})();
