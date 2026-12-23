const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const code = fs.readFileSync('apps/campaign-links.js','utf8');
for (const lang of ['en','ko']) {
  const page = fs.readFileSync('apps/guides/quick-timeout-screen-'+lang+'.html','utf8');
  const schema = JSON.parse(page.match(/ld\+json">(.*?)<\/script>/)[1]);
  assert.equal(schema.inLanguage,lang);
  assert.equal(schema.step.length,4);
  for(const {text} of schema.step) assert.ok(page.includes('<li>'+text+'</li>'));
  assert.doesNotMatch(page,/Tap Start|시작을 눌/);
  assert.ok(page.includes('quick-timeout-ios-'+lang+'.jpg'));
  const original = page.match(/data-store="ios" href="(.*?)"/)[1].replaceAll('&amp;','&');
  function run(search,href=original) {
    const link={href,dataset:{store:'ios',app:'quick_timeout'}};
    vm.runInNewContext(code,{URL, URLSearchParams, location:{search}, document:{querySelectorAll:()=>[link]}});
    return new URL(link.href);
  }
  assert.equal(run('').href,original);
  assert.equal(run('').searchParams.get('ct'),'web_qti_'+lang+'_screen_261224');
  assert.equal(run('?source=youtube').searchParams.get('ct'),'yt_qti_bi_allaprofile_261024');
  assert.equal(run('?source=threads&campaign=focus_20261110&content=qt_ios_'+lang+'_qtrcp').searchParams.get('ct'),'th_qti_'+lang+'_qtiqtrcp_261110');
  for(const url of [original.replace('6809292356','1234'), original.replace('screen','unknown'),original.replace('129336484','123')])
    assert.equal(run('',url).searchParams.has('ct'),false);
}
