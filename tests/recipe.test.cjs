const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const dir='apps/guides/',origin='https://quicktimeoutsupport-cmd.github.io'
for (const lang of ['ko','en']) {
  const page=fs.readFileSync(dir+'quick-timeout-'+lang+'.html','utf8')
  for(const m of page.matchAll(/src="(assets\/[^"]+)"/g)) assert(fs.existsSync(dir+m[1]))
  for(const source of ['web','pinterest','youtube','unknown']){
    const links=Array.from(page.matchAll(/data-store="(ios|android)" href="([^"]+)"/g),
      m=>({dataset:{app:'quick_timeout',store:m[1]},href:m[2].replaceAll('&amp;','&')}))
    assert.equal(links.length,2)
    const location={origin,search:'?source='+source+(source==='youtube'?'':'&campaign=pasta_270101&origin=invalid')}
    const language={href:origin+'/quick-timeout-'+(lang==='ko'?'en':'ko')+'.html'}
    const document={documentElement:{lang},getElementById:()=>language,querySelectorAll:()=>links}
    for(const file of ['apps/campaign-links.js',dir+'recipe.js'])
      vm.runInNewContext(fs.readFileSync(file,'utf8'),{document,location,URL,URLSearchParams})
    const [ios,android]=links.map(a=>new URL(a.href))
    assert.equal(ios.pathname,'/'+(lang==='ko'?'kr':'us')+'/app/id6809292356')
    assert.equal(ios.searchParams.get('pt'),'129336484')
    assert.equal(ios.searchParams.get('l'),lang)
    assert.equal(android.searchParams.get('id'),'com.developerbonney.quicktimeout')
    assert.equal(android.searchParams.get('hl'),lang)
    const ref=new URLSearchParams(android.searchParams.get('referrer'))
    assert.equal(ref.get('utm_campaign'),android.searchParams.get('utm_campaign'))
    const prefix=source==='youtube'?'yt':source==='pinterest'?'pn':'web'
    assert(ios.searchParams.get('ct').startsWith(prefix+'_qti_'))
    assert(ref.get('utm_campaign').startsWith(prefix+'_qta_'))
    assert(!JSON.stringify(links).includes('invalid'))
    if(source==='pinterest')assert.equal(new URL(language.href).searchParams.get('origin'),lang)
  }
}
