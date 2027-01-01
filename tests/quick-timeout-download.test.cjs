const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync('apps/download/quick-timeout.js','utf8');
const origin = 'https://quicktimeoutsupport-cmd.github.io';
const campaign = '?source=x&campaign=sketch_270101';
for (const page of require('../apps/download/manifest.json').filter(p=>p.code==='qt')) {
 const {lang,platform} = page;
 const markup = fs.readFileSync(page.path,'utf8');
 assert.ok(markup.includes('qt-assembly-'+platform+'-'+lang+'.png'));
 assert.ok(markup.includes('quick-timeout.js'));
 assert.ok(markup.includes('quick-timeout.css'));
 const routes = [...markup.matchAll(/class="(?:cta|other-store)" href="([^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'));
 assert.equal(routes.length,2);
 function apply(search,urls=routes) {
   const links=urls.map(href=>({href}));
   const language={href:new URL(markup.match(/id="language" href="([^"]+)"/)[1],page.url).href};
   const document={body:{dataset:{app:'qt'}},documentElement:{lang},querySelectorAll:()=>links,getElementById:()=>language};
   vm.runInNewContext(code,{URL,URLSearchParams,document,location:{search,origin}});
   return {links:links.map(l=>l.href),language:new URL(language.href)};
 }
 for (const q of ['',campaign+'&origin=de','?source=threads&campaign=sketch_270101','?source=x&campaign=discover_20261113']) {
   assert.deepEqual(apply(q).links,routes);
 }
 for (const base of ['en','ko']) {
   const result=apply(campaign+'&origin='+base+'&extra=unused');
   assert.equal(result.language.searchParams.get('origin'),base);
   for (const link of result.links) {
     const url=new URL(link);
     const params=url.searchParams;
     assert(!params.has('extra'));
     if(url.hostname==='play.google.com'){
       assert.equal(params.get('hl'),lang);
       assert.equal(params.get('utm_campaign'),'x_qta_'+base+'_sketch_270101');
       assert.equal(new URLSearchParams(params.get('referrer')).get('utm_campaign'),params.get('utm_campaign'));
     } else {
       assert.equal(url.hostname,'apps.apple.com');
       assert.equal(params.get('l'),lang);
       assert.equal(params.get('ct'),'x_qti_'+base+'_sketch_270101');
     }
   }
 }
}
