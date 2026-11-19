// URL-only campaign continuity. No requests, cookies, storage or visitor IDs.
(() => {
  const query = new URLSearchParams(location.search);
  const cohorts = {discover_20261113:'261113', discover_20261120:'261120'};
  const sources = {youtube:'yt', instagram:'ig', tiktok:'tt', threads:'th', x:'x', pinterest:'pn'};
  const apps = {
    qt:{slug:'quick-timeout',hub:'quick_timeout',android:'com.developerbonney.quicktimeout',ios:'6809292356',creatives:['qtrcp','qtdiy']},
    ab:{slug:'app-break',hub:'app_break',android:'com.developerbonney.pause',creatives:['abbed']},
    ln:{slug:'link-now',hub:'link_now',android:'com.developerbonney.linknow',creatives:['lncar','lndesk']},
    er:{slug:'eat-run',hub:'eat_run',android:'com.developerbonney.eatrun',ios:'6813880654',creatives:['errun']},
    lt:{slug:'lumo-tilt',hub:'lumo_tilt',android:'com.lumotilt.prototype',ios:'6823873526',creatives:['lttilt']},
    rm:{slug:'readmori',hub:'readmori',android:'com.readmori.readmori',ios:'6821009705',creatives:['rmquote']}
  };
  const campaign = query.get('campaign'), source = query.get('source'), creative = query.get('creative');
  if (!Object.hasOwn(cohorts,campaign) || !Object.hasOwn(sources,source)) return;
  const local = new URL(location.href);
  const base = local.pathname.match(/^(.*\/apps\/)(?:download\/|guides\/|(?:index\.html)?$)/)?.[1];
  if (!base) return;
  const data = document.body.dataset;
  // Entry is set once on a download page, then carried across explicit links.
  // Do not guess a promotion from a user's referrer or device language.
  const entry = query.get('entry') || (data.app && data.platform ? `${data.app}_${data.platform}` : '');
  const match = /^(qt|ab|ln|er|lt|rm)_(android|ios)$/.exec(entry);
  const lang = query.get('origin') || document.documentElement.lang;
  if (!match || !['ko','en'].includes(lang)) return;
  const [,originApp,originPlatform] = match;
  if (!apps[originApp][originPlatform] || !apps[originApp].creatives.includes(creative)) return;
  const context = {source,campaign,creative,origin:lang,entry};
  document.querySelectorAll('a[href]').forEach(link => {
    const target = new URL(link.href);
    if (target.origin === local.origin) {
      // Only carry attribution to app pages, never mail, privacy or other sites.
      const path = target.pathname.slice(base.length);
      if (!target.pathname.startsWith(base) ||
          !/^(?:index\.html)?$|^(?:download|guides)\/[a-z0-9-]+\.html$/.test(path)) return;
      for (const [key,value] of Object.entries(context)) target.searchParams.set(key,value);
      if (/^(?:index\.html)?$/.test(path) && ['ko','en'].includes(document.documentElement.lang)) target.searchParams.set('lang',document.documentElement.lang);
      link.href = target.href;
      return;
    }
    if (target.protocol !== 'https:') return;
    let destination;
    for (const [code,app] of Object.entries(apps)) {
      if (target.hostname === 'play.google.com' && target.pathname === '/store/apps/details' && target.searchParams.get('id') === app.android) destination = [code,'android'];
      if (app.ios && target.hostname === 'apps.apple.com' && new RegExp(`^/(?:kr/|us/)?app/(?:apple-store/)?id${app.ios}$`).test(target.pathname)) destination = [code,'ios'];
    }
    if (!destination) return;
    const [app,platform] = destination;
    const sameDestination = app === originApp && platform === originPlatform;
    // Existing direct campaign IDs stay byte-for-byte unchanged. Cross-app or
    // cross-platform visits get a separate ID, retaining the original creative.
    const material = sameDestination ? creative : `${originApp}${originPlatform[0]}${creative}`;
    const token = `${sources[source]}_${app}${platform[0]}_${lang}_${material}_${cohorts[campaign]}`;
    if (platform === 'android') {
      const tags = {utm_source:source,utm_medium:'organic_social',utm_campaign:token,utm_content:`${originApp}_${originPlatform}_${lang}_${creative}`};
      for (const [key,value] of Object.entries(tags)) target.searchParams.set(key,value);
      target.searchParams.set('referrer',new URLSearchParams(tags).toString());
    } else {
      target.searchParams.set('pt','129336484');
      target.searchParams.set('ct',token);
      target.searchParams.set('mt','8');
    }
    link.href = target.href;
  });
})();
