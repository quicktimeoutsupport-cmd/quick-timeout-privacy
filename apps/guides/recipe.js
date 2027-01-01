// Run after legacy campaign handlers. Keep their explicit attribution intact.
(() => {
  const query = new URLSearchParams(location.search);
  const lang = document.documentElement.lang;
  if (!['ko', 'en'].includes(lang)) return;
  const pin = query.get('source') === 'pinterest' && query.get('campaign') === 'pasta_270101';
  const origin = pin && ['ko','en'].includes(query.get('origin')) ? query.get('origin') : lang;
  if (pin) {
    const link = document.getElementById('language');
    const other = new URL(link.href);
    if (other.origin === location.origin) {
      other.search = new URLSearchParams({source:'pinterest',campaign:'pasta_270101',origin});
      link.href = other.href;
    }
  }
  for (const link of document.querySelectorAll('.install[data-app="quick_timeout"]')) {
    const u = new URL(link.href);
    const p = u.searchParams;
    if (link.dataset.store === 'ios' && u.origin === 'https://apps.apple.com' &&
        /^\/(kr|us)\/app\/id6809292356$/.test(u.pathname)) {
      if (!pin && p.has('ct')) continue;
      const ct = (pin ? 'pn' : 'web') + '_qti_' + origin + '_pasta_270101';
      u.search = new URLSearchParams({pt:'129336484',ct,mt:'8',l:lang});
    } else if (pin && link.dataset.store === 'android' && u.origin === 'https://play.google.com' &&
               u.pathname === '/store/apps/details' && p.get('id') === 'com.developerbonney.quicktimeout') {
      const tags = new URLSearchParams({utm_source:'pinterest',utm_medium:'organic_social',
        utm_campaign:'pn_qta_'+origin+'_pasta_270101',utm_content:'qt_'+origin+'_pasta'});
      for (const [k,v] of tags) p.set(k,v);
      p.set('referrer',tags.toString());
    } else continue;
    link.href = u.href;
  }
})();
