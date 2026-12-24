const assert=require('node:assert/strict'),fs=require('node:fs')
const base='https://quicktimeoutsupport-cmd.github.io/quick-timeout-privacy/apps/guides/'
const name=l=>'quick-timeout-screen-'+l+'.html'
const read=f=>fs.readFileSync('apps/guides/'+f,'utf8')
const ja=read(name('ja'))
for(const l of ['ko','en','vi','pt-br','ja']){
 const page=read(name(l))
 assert(page.includes('hreflang="ja" href="'+base+name('ja')+'"'))
 assert(ja.includes('hreflang="'+(l==='pt-br'?'pt-BR':l)+'" href="'+base+name(l)+'"'))
 if(l!=='ja')assert(page.includes('href="'+name('ja')+'" lang="ja"'))
}
assert(read('index.html').includes(name('ja')))
for(const dir of ['','apps/guides/'])assert.equal(fs.readFileSync(dir+'sitemap.xml','utf8').split('<loc>'+base+name('ja')+'</loc>').length,2)
assert(ja.includes('https://apps.apple.com/jp/app/id6809292356?pt=129336484&amp;ct=web_qti_ja_chords_261225&amp;mt=8'))
assert(ja.includes('無料・広告あり')&&ja.includes('PiP')&&ja.includes('カスタム'))
assert(fs.existsSync('apps/guides/assets/quick-timeout-ja.png'))
