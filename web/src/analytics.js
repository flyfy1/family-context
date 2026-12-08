/* global window, location, document, URL, URLSearchParams */
// Page routes only: user-entered text, account identifiers and URL queries (except utm tags) stay local.
(() => {
  if (location.hostname !== 'family.integ.life' || window.top !== window.self || window.integAnalyticsStarted) return;
  window.integAnalyticsStarted = true;
  const routes = new Set(['/', '/feed', '/space', '/elder', '/settings']);
  const safePath = () => {
    const path = location.hash.slice(1).split(/[?#]/, 1)[0] || '/';
    return routes.has(path) ? path : '/not-found';
  };
  const GA_ID = 'G-1BT6RCD1CZ';
  const GA_ROLLUP_ID = 'G-S3SWEL5RC8'; // shared integ.life rollup property (all sites, split by hostname)
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  // Traffic source: only the utm tags (address query, then the hash route's query), in a fixed order.
  const utm = () => {
    const sources = [new URLSearchParams(location.search), new URLSearchParams(location.hash.split('?').slice(1).join('?'))];
    const kept = new URLSearchParams();
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
      const value = sources.map((params) => params.get(key)).find(Boolean);
      if (value) kept.set(key, value);
    }
    return kept.toString() ? `?${kept}` : '';
  };
  // The external site this load came from, origin only; same host or unreadable is ''. First view only.
  let referrer = '';
  try {
    const from = document.referrer ? new URL(document.referrer) : null;
    if (from && from.hostname !== location.hostname) referrer = `${from.origin}/`;
  } catch {
    referrer = '';
  }
  const page = () => ({page_location: `https://family.integ.life${safePath()}${utm()}`, page_title: 'Family Daily', page_referrer: referrer});
  gtag('js', new Date());
  for (const id of [GA_ID, GA_ROLLUP_ID]) {
    gtag('config', id, {...page(), send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false});
  }
  let previous;
  const track = () => {
    if (previous === safePath()) return;
    previous = safePath();
    gtag('set', page());
    gtag('event', 'page_view', {...page(), send_to: [GA_ID, GA_ROLLUP_ID]});
    referrer = '';
  };
  for (const method of ['pushState', 'replaceState']) {
    const original = window.history[method];
    window.history[method] = function(...args) { original.apply(this, args); track(); };
  }
  window.addEventListener('popstate', track);
  window.addEventListener('hashchange', track);
  track();
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(script);
})();
