const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const code = fs.readFileSync('apps/campaign-links.js', 'utf8')
for (const lang of ['ko','en']) {
  const html = fs.readFileSync('apps/guides/quick-timeout-android-'+lang+'.html','utf8')
  assert.equal(html.match(/<header>/g).length,1)
  assert.ok(html.includes('assets/qt-assembly-android-'+lang+'.png'))
  const href = html.match(/data-store="android" href="(.*?)"/)[1].replaceAll('&amp;','&')
  for (const [source,search] of [
    ['bonney',''], ['youtube','?source=youtube'],
    ['threads','?source=threads&campaign=focus_20261110&content=qt_android_'+lang+'_qtdiy']
  ]) {
    const link={href,dataset:{app:'quick_timeout',store:'android'}}
    vm.runInNewContext(code,{URL,URLSearchParams,location:{search},document:{querySelectorAll:()=>[link]}})
    const url = new URL(link.href), p=url.searchParams
    assert.equal(url.origin+url.pathname,'https://play.google.com/store/apps/details')
    assert.equal(p.get('id'),'com.developerbonney.quicktimeout')
    assert.equal(p.get('hl'),lang)
    const ref = new URLSearchParams(p.get('referrer'))
    assert.equal(ref.get('utm_source'),source)
    for(const k of ['utm_source','utm_campaign']) assert.equal(p.get(k),ref.get(k))
    if(!search) assert.equal(p.get('utm_campaign'),'web_qta_'+lang+'_read_270101')
  }
}
