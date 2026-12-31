// Preserve the originating post language on an explicit language switch.
// Static links still work when scripts are disabled.
(() => {
  const query = new URLSearchParams(location.search);
  const source = query.get('source');
  const code = {threads:'th', x:'x'};
  const lang = query.get('origin') || document.documentElement.lang;
  if (query.get('campaign') !== 'shelf_261231' || !Object.hasOwn(code,source) || !['ko','en'].includes(lang)) return;
  const alternate = document.getElementById('language');
  const next = new URL(alternate.href);
  if (next.origin === location.origin) {
    next.search = new URLSearchParams({source,campaign:'shelf_261231',origin:lang}).toString();
    alternate.href = next.href;
  }
  for (const link of document.querySelectorAll('a[data-os]')) {
    const url = new URL(link.href);
    if (link.dataset.os === 'ios' && url.origin === 'https://apps.apple.com' && /^\/(kr|us)\/app\/id6809292356$/.test(url.pathname)) {
      url.searchParams.set('ct',code[source]+'_qti_'+lang+'_shelf_261231');
    } else if (link.dataset.os === 'android' && url.origin === 'https://play.google.com' && url.pathname === '/store/apps/details' && url.searchParams.get('id') === 'com.developerbonney.quicktimeout') {
      const tags = new URLSearchParams({utm_source:source,utm_medium:'organic_social',utm_campaign:code[source]+'_qta_'+lang+'_shelf_261231',utm_content:'qt_'+lang+'_shelf'});
      for (const [key,value] of tags) url.searchParams.set(key,value);
      url.searchParams.set('referrer',tags.toString());
    } else continue;
    link.href = url.href;
  }
})();
