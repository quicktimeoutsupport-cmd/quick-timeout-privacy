// This X campaign has a single entry page with two destinations.
// Preserve the original language through the language switch. No user IDs.
(() => {
  const query = new URLSearchParams(location.search);
  if (document.body.dataset.app !== 'qt' || query.get('source') !== 'x' ||
      query.get('campaign') !== 'sketch_270101') return;
  const lang = document.documentElement.lang;
  const origin = query.get('origin') ?? lang;
  if (![lang, origin].every(value => ['en','ko'].includes(value))) return;
  const language = document.getElementById('language');
  const other = new URL(language.href);
  if (other.origin === location.origin) {
    other.search = new URLSearchParams({source:'x',campaign:'sketch_270101',origin});
    language.href = other.href;
  }
  for (const link of document.querySelectorAll('#download,.other-store')) {
    const url = new URL(link.href);
    if (url.origin === 'https://play.google.com' && url.pathname === '/store/apps/details' &&
        url.searchParams.get('id') === 'com.developerbonney.quicktimeout') {
      const tags = {utm_source:'x',utm_medium:'organic_social',
        utm_campaign:'x_qta_'+origin+'_sketch_270101',utm_content:'qt_'+origin+'_sketch'};
      for (const [key,value] of Object.entries(tags)) url.searchParams.set(key,value);
      url.searchParams.set('referrer',new URLSearchParams(tags).toString());
    } else if (url.origin === 'https://apps.apple.com' && /^\/(kr|us)\/app\/id6809292356$/.test(url.pathname)) {
      url.search = new URLSearchParams({pt:'129336484',ct:'x_qti_'+origin+'_sketch_270101',mt:'8',l:lang});
    } else continue;
    link.href = url.href;
  }
})();
