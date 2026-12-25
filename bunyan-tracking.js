(() => {
  'use strict';
  // This queues sanitized events only. No Google request is made without the configured GTM snippet.
  if (window.BunyanTracking || document.querySelector('meta[name="robots"]')?.content.toLowerCase().includes('noindex')) return;
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  const url = new URL(canonical.href);
  const pageLocation = url.origin + url.pathname;
  const pageTitle = document.querySelector('meta[property="og:title"]')?.content || document.title;
  const services = new Set(['roof_insulation','foam_insulation','tank_insulation','leak_detection','restoration']);
  const service = document.body.dataset.serviceName;
  const serviceName = services.has(service) ? service : null;
  const queue = window.dataLayer = window.dataLayer || [];
  const emit = (event, location = null, link = null) => {
    queue.push({event,page_location:pageLocation,page_title:pageTitle,service_name:serviceName,button_location:location,link_url:link});
  };
  const area = node => node.closest('.fixed-contact')?'fixed_contact':node.closest('.hero,.page-hero')?'hero':node.closest('.site-footer')?'footer':node.closest('.site-header,.mobile-drawer')?'navigation':node.closest('.inner-cta,.home-action')?'conversion_section':'body';
  const sent = new WeakSet();
  window.BunyanTracking = Object.freeze({
    contactFormSucceeded(form) {
      // Call only from an actual customer form handler after a verified successful submission.
      if (!(form instanceof HTMLFormElement) || !form.matches('[data-bunyan-contact-form]') || sent.has(form)) return false;
      sent.add(form);
      emit('contact_form_submit', area(form));
      return true;
    },
  });
  emit('page_view');
  if (serviceName) emit('service_page_view');
  document.addEventListener('click', event => {
    if (event.button !== 0 || !(event.target instanceof Element)) return;
    const a = event.target.closest('a[href]');
    if (!a) return;
    let click, safeLink;
    const destination = new URL(a.href);
    // Never send message text, phone numbers, email addresses, queries, fragments or raw link URLs.
    if (destination.protocol === 'tel:') {click = 'click_phone'; safeLink = 'tel:';}
    else if (destination.protocol === 'mailto:') {click = 'click_email'; safeLink = 'mailto:';}
    else if (destination.protocol === 'https:' && (destination.hostname === 'wa.me' || destination.hostname === 'api.whatsapp.com')) {click = 'click_whatsapp'; safeLink = destination.origin;}
    else return;
    const placement = area(a);
    emit(click, placement, safeLink);
    const intent = a.dataset.bunyanIntent;
    if (intent === 'request_inspection' || intent === 'click_quote_button') emit(intent, placement, safeLink);
  });
})();
