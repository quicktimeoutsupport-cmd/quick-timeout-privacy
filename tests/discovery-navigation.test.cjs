const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync('apps/discovery-navigation.js','utf8');
const manifest = JSON.parse(fs.readFileSync('apps/download/manifest.json'));
const creative = {qt:'qtrcp',ab:'abbed',ln:'lndesk',er:'errun',lt:'lttilt',rm:'rmquote'};
function run(url, lang, links, data={}) {
  const location = new URL(url);
  const anchors = links.map(href=>({href:new URL(href,url).href}));
  vm.runInNewContext(code,{URL,URLSearchParams,location,document:{body:{dataset:data},documentElement:{lang},querySelectorAll:()=>anchors}});
  return anchors.map(a=>new URL(a.href));
}
function store(page) {
  return fs.readFileSync(page.path,'utf8').match(/id="download" class="cta" href="([^"]+)"/)[1].replaceAll('&amp;','&');
}
let cases = 0;
for (const page of manifest) for (const cohort of ['discover_20261113','discover_20261120']) {
  const query=`?source=youtube&campaign=${cohort}&creative=${creative[page.code]}`;
  const data={app:page.code,platform:page.platform};
  const guide=new URL('../guides/index.html',page.url);
  const hub=new URL('../',page.url);
  const foreign='https://example.com/apps/guides/test.html';
  const privateURL=new URL('../../privacy-policy.html',page.url).href;
  const [direct,guided,home,privacy,external] = run(page.url+query,page.lang,[store(page),guide,hub,privateURL,foreign],data);
  const key=page.platform==='ios'?'ct':'utm_campaign';
  const token=direct.searchParams.get(key);
  assert.equal(token,`yt_${page.code}${page.platform[0]}_${page.lang}_${creative[page.code]}_${cohort.slice(-6)}`);
  assert.equal(privacy.href,privateURL);assert.equal(external.href,foreign);
  const [fromGuide,guideHome] = run(guided.href,page.lang,[store(page),hub]);
  assert.equal(fromGuide.searchParams.get(key),token,'guide keeps direct campaign');
  assert.equal(guideHome.searchParams.get('entry'),`${page.code}_${page.platform}`);
  const [fromHub] = run(guideHome.href,page.lang,[store(page)]);
  assert.equal(fromHub.searchParams.get(key),token,'guide -> hub -> same store');
  const otherLang=page.lang==='ko'?'en':'ko';
  const [translated] = run(guided.href,otherLang,[store(page)]);
  assert.equal(translated.searchParams.get(key),token,'display-language switch keeps original creative');
  for (const dest of manifest.filter(x=>x.lang===page.lang)) {
    const [cross] = run(home.href,page.lang,[store(dest)]);
    const crossKey=dest.platform==='ios'?'ct':'utm_campaign';
    const crossToken=cross.searchParams.get(crossKey);
    assert.ok(crossToken && crossToken.length<=30);
    if(dest.code!==page.code||dest.platform!==page.platform) assert.notEqual(crossToken,token);
    if(dest.platform==='android') assert.equal(new URLSearchParams(cross.searchParams.get('referrer')).get('utm_campaign'),crossToken);
  }
  const [wrong] = run(home.href,page.lang,['https://play.google.com/store/apps/details?id=com.other.app']);
  assert.equal(wrong.searchParams.get('utm_campaign'),null);
  for(const invalid of ['?source=evil&campaign='+cohort+'&creative=qtrcp','?source=youtube&campaign='+cohort+'&creative=bad',query+'&origin=bad',query+'&entry=ab_ios','?source=youtube&campaign=older&creative=qtrcp']) {
    assert.equal(run(page.url+invalid,page.lang,[store(page)],data)[0].href,new URL(store(page)).href);
  }
  cases++;
}
for (const page of manifest) assert.ok(fs.readFileSync(page.path,'utf8').includes('../discovery-navigation.js?v=20261120'));
assert.ok(fs.readFileSync('apps/index.html','utf8').includes('discovery-navigation.js?v=20261120'));
for(const f of fs.readdirSync('apps/guides').filter(x=>x.endsWith('.html'))) assert.ok(fs.readFileSync('apps/guides/'+f,'utf8').includes('../discovery-navigation.js?v=20261120'));
assert.ok(!/\b(fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage)\s*[.(]/.test(code));
console.log(`PASS: ${cases} origin/cohort paths; guide/hub/language round trips; 400 destination paths; invalid input; external/privacy links; no tracking requests`);
