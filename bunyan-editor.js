(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const form = get('article-form');
  const review = get('article-review');
  const status = get('article-status');
  const downloadStatus = get('download-status');
  const base = document.body.dataset.siteOrigin;
  const brand = 'بنيان العزل';
  const brandId = `${base}/#bunyan`;
  const topics = {
    general: { name: 'أدلة العزل', image: 'building.webp', alt: 'واجهة مبنى', service: '/services.html', cta: 'خدمات بنيان العزل' },
    foam: { name: 'عزل الأسطح والفوم', image: 'bunyan-service-foam.webp', alt: 'صورة توضيحية لعزل الأسطح بالفوم', service: '/foam-insulation.html', cta: 'خدمة عزل الأسطح بالفوم' },
    tank: { name: 'عزل الخزانات', image: 'bunyan-service-tank.webp', alt: 'صورة توضيحية لخزان المياه', service: '/tank-insulation.html', cta: 'خدمة عزل خزانات المياه' },
    leak: { name: 'كشف التسربات', image: 'bunyan-service-leak.webp', alt: 'صورة توضيحية لفحص التسربات', service: '/leak-detection.html', cta: 'خدمة كشف تسربات المياه' },
  };
  let draft = null;
  const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '{': '&#123;', '}': '&#125;' };
  const esc = text => String(text).replace(/[&<>"'{}]/g, c => chars[c]);
  const json = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\{(?=[{%])/g, '\\u007b').replace(/[\u0085\u2028\u2029]/g, c => `\\u${c.codePointAt(0).toString(16).padStart(4, '0')}`);
  const attributes = items => Object.entries(items).map(([key, text]) => ` ${key}="${esc(text)}"`).join('');
  const meta = (kind, fields) => Object.entries(fields).map(([key, value]) => `<meta${attributes({ [kind]: key, content: value })}>`).join('\n');
  const plain = text => text.trim().replace(/\s+/gu, ' ');
  const previewRange = (text, limit) => {
    const letters = Array.from(text);
    if (letters.length <= limit) return text;
    const short = letters.slice(0, limit - 1).join('');
    return (short.lastIndexOf(' ') > limit - 35 ? short.slice(0, short.lastIndexOf(' ')) : short) + '…';
  };
  function riyadhDate() {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
  }
  function bodyBlocks(body) {
    const blocks = [];
    let lines = [];
    const flush = () => { if (lines.length) blocks.push({ type: 'p', text: lines.join('\n') }); lines = []; };
    for (const line of body.split(/\r?\n/)) {
      const heading = /^\s*##\s+(.+)$/.exec(line);
      if (heading) { flush(); blocks.push({ type: 'h2', text: heading[1].trim() }); }
      else if (!line.trim()) flush();
      else lines.push(line.trim());
    }
    flush();
    return blocks;
  }
  function page(article) {
    // GitHub Pages fills the trusted deployment origin when the exported article is built.
    const originToken = "{{ site.bunyan_origin }}";
    const { title, description, blocks, date, filename, topic } = article;
    const canonical = `${base}/${filename}`;
    const titleTag = `${title} | ${brand}`;
    const image = `${base}/${topic.image}`;
    const organization = { '@type': 'Organization', '@id': brandId, name: brand, url: `${base}/`, logo: `${base}/logo.png` };
    const structured = {
      '@context': 'https://schema.org', '@type': 'Article', '@id': `${canonical}#article`,
      mainEntityOfPage: canonical, headline: title, description, inLanguage: 'ar-SA',
      datePublished: date, image: [image], articleSection: topic.name, author: organization, publisher: { '@id': brandId },
    };
    const crumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${base}/` },
      { '@type': 'ListItem', position: 2, name: 'المقالات', item: `${base}/articles.html` },
      { '@type': 'ListItem', position: 3, name: title, item: canonical },
    ] };
    const fonts = Array.from(document.querySelectorAll('link[rel="preconnect"],link[href*="fonts.googleapis.com/css"]')).map(link => link.outerHTML).join('\n');
    const fronts = { bunyan_article: true, publication_date: date, article_title: title, article_description: description, article_category: topic.name, article_topic: article.topicKey === 'foam' ? 'roof' : article.topicKey, article_cover: `/${topic.image}`, article_minutes: Math.max(1, Math.ceil(blocks.map(block => block.text).join(' ').split(/\s+/u).length / 215)) };
    return `---\nlayout: null\n${Object.entries(fronts).map(([key, text]) => `${key}: ${json(text)}`).join('\n')}\n---\n<!doctype html>
<html class="lang-ar" lang="ar" dir="rtl">
<head>
{% include_relative _bunyan-seo-head.html %}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="theme-color" content="#153C32">
<title>${esc(titleTag)}</title>
<link rel="canonical" href="${canonical}">
${meta('name', { description, 'twitter:card': 'summary_large_image', 'twitter:title': titleTag, 'twitter:description': description, 'twitter:image': image, 'twitter:image:alt': topic.alt })}
${meta('property', { 'og:type': 'article', 'og:title': titleTag, 'og:description': description, 'og:url': canonical, 'og:site_name': brand, 'og:locale': 'ar_SA', 'og:image': image, 'og:image:alt': topic.alt, 'article:section': topic.name })}
<script type="application/ld+json">${json([structured, crumb])}</script>
${fonts}
<link rel="stylesheet" href="/bunyan-site.css">
<link rel="stylesheet" href="/bunyan-design.css">
<script src="/bunyan-inner.js" defer></script>
<script src="/bunyan-experience.js" defer></script>
<script src="/bunyan-tracking.js" defer></script>
</head>
<body>
{% include_relative _bunyan-gtm-body.html %}
<a class="skip-link" href="#main-content">تخطى إلى المحتوى الرئيسي</a>
{% include_relative _bunyan-header.html %}
<main id="main-content" class="motion-main">
<article>
<header class="inner-hero page-hero"><div class="container page-hero-copy"><div class="crumb"><a href="/">الرئيسية</a><span aria-hidden="true">‹</span><a href="/articles.html">المقالات</a></div>
<div class="article-kicker"><span>${esc(topic.name)}</span><time datetime="${date}">${date}</time><span class="reading-time">قراءة ${fronts.article_minutes} دقيقة تقريباً</span><span>${brand}</span></div>
<h1>${esc(title)}</h1>${article.summary ? `<p class="inner-lead">${esc(article.summary)}</p>` : ''}</div></header>
<div class="inner-content inner-shell"><div class="container article-list"><div class="article-prose editorial-prose">
${blocks.map(({type, text}) => `<${type}>${esc(text)}</${type}>`).join('\n')}
</div><aside class="inner-card inner-cta" aria-label="روابط مرتبطة"><a class="editor-link" href="${topic.service}">${esc(topic.cta)}</a><a class="editor-link" href="/articles.html">كل المقالات</a></aside></div></div>
</article>
</main>
{% include_relative _bunyan-footer.html %}
</body>
</html>\n`.replaceAll(base, originToken);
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
    const title = plain(form.elements.title.value);
    const summary = plain(form.elements.summary.value);
    const blocks = bodyBlocks(form.elements.body.value);
    const firstParagraph = blocks.find(block => block.type === 'p');
    if (!title || !firstParagraph) {
      const input = form.elements[!title ? 'title' : 'body'];
      input.setCustomValidity(!title ? 'اكتب عنوان المقال.' : 'اكتب فقرة واحدة على الأقل في نص المقال.');
      input.reportValidity();
      return;
    }
    const topicKey = form.elements.category.value;
    const date = riyadhDate();
    const filename = `article-${topicKey}-${date}-${crypto.randomUUID().slice(0, 8)}.html`;
    draft = { title, summary, blocks, date, filename, topicKey, topic: topics[topicKey], description: summary || previewRange(plain(firstParagraph.text), 155) };
    get('preview-title').textContent = title;
    get('preview-summary').textContent = summary;
    get('preview-summary').hidden = !summary;
    const preview = blocks.map(({ type, text }) => {
      const node = document.createElement(type === 'h2' ? 'h4' : type);
      node.textContent = text;
      return node;
    });
    get('preview-body').replaceChildren(...preview);
    status.textContent = '';
    downloadStatus.textContent = '';
    review.hidden = false;
    get('review-heading').focus();
  });
  get('article-download').addEventListener('click', () => {
    if (!draft) return;
    const blob = new Blob([page(draft)], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = draft.filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    downloadStatus.textContent = `الملف جاهز للرفع: ${draft.filename}`;
  });
})();
