(() => {
  'use strict';
  const header = document.getElementById('siteHeader');
  const toggle = document.getElementById('mobileToggle');
  const drawer = document.getElementById('mobileDrawer');
  const year = document.getElementById('yearNow');
  const menus = [...document.querySelectorAll('.nav-menu')];
  const setDrawer = open => {
    toggle.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    drawer.inert = !open;
    drawer.classList.toggle('open', open);
  };
  const onScroll = () => header?.classList.toggle('scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toggle && drawer) {
    toggle.addEventListener('click', () => setDrawer(toggle.getAttribute('aria-expanded') !== 'true'));
    drawer.addEventListener('click', e => { if (e.target.closest('a')) setDrawer(false); });
    document.addEventListener('click', e => {
      if (drawer.classList.contains('open') && !drawer.contains(e.target) && !toggle.contains(e.target)) setDrawer(false);
    });
    addEventListener('resize', () => { if (getComputedStyle(toggle).display === 'none') setDrawer(false); });
  }
  menus.forEach(menu => menu.addEventListener('toggle', () => { if (menu.open) menus.filter(other => other !== menu).forEach(other => { other.open = false; }); }));
  document.addEventListener('click', e => { if (!e.target.closest('.nav-menu')) menus.forEach(menu => { menu.open = false; }); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (drawer?.classList.contains('open')) { setDrawer(false); toggle.focus(); }
    const menu = menus.find(item => item.open);
    if (menu) { menu.open = false; menu.querySelector('summary').focus(); }
  });
  if (year) year.textContent = new Date().getFullYear();
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(items => {
      items.forEach(item => {
        if (!item.isIntersecting) return;
        item.target.classList.add('motion-enter');
        observer.unobserve(item.target);
      });
    }, { threshold: 0.13 });
    document.querySelectorAll('.motion-main .page-card, .motion-main .page-block > h2, .motion-main .page-timeline li, .motion-main .service-intro, .motion-main .guide-grid .inner-card, .motion-main .article-tile, .motion-main .article-prose, .motion-main .inner-cta').forEach(el => observer.observe(el));
  }
})();
