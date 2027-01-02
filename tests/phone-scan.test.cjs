const assert = require('node:assert/strict')
const fs = require('node:fs')
const guides = 'apps/guides/'
for (const lang of ['ko', 'en']) {
  for (const os of ['ios','android']) {
    const name = 'quick-timeout-' + (os === 'ios' ? 'screen' : 'android') + '-' + lang + '.html'
    const page = fs.readFileSync(guides + name, 'utf8')
    const asset = 'assets/qt-qr-' + os + '-' + lang + '.png'
    assert.ok(page.includes('href="phone-scan.css"'))
    assert.equal(page.match(/class="phone-scan"/g).length, 1)
    assert.ok(page.includes('src="' + asset + '"'))
    assert.equal(fs.readFileSync(guides + asset).toString('ascii', 1, 4), 'PNG')
    assert.equal(page.match(/class="install"/g).length, 1)
    assert.ok(page.includes('data-store="' + os + '"'))
  }
}
