const fs=require('node:fs'),assert=require('node:assert/strict')
const base='https://quicktimeoutsupport-cmd.github.io/quick-timeout-privacy/apps/guides/'
const guide=f=>fs.readFileSync('apps/guides/'+f,'utf8')
for (const [locale,market] of [['vi','vi'],['pt-BR','br']]){
 const l=locale.toLowerCase(),name='quick-timeout-android-'+l+'.html',ios='quick-timeout-screen-'+l+'.html'
 const html=guide(name)
 assert(guide('index.html').includes('href="'+name+'"'))
 assert(guide(ios).includes('href="'+name+'"'))
 assert(html.includes('href="'+ios+'"'))
 assert(html.includes('<html lang="'+locale+'">'))
 assert(html.includes('<link rel="canonical" href="'+base+name+'">'))
 for (const lang of ['vi','pt-BR'])assert(html.includes('hreflang="'+lang+'" href="'+base+'quick-timeout-android-'+lang.toLowerCase()+'.html"'))
 const u=new URL(html.match(/data-store="android" href="([^"]+)"/)[1].replaceAll('&amp;','&'))
 assert.equal(u.origin+u.pathname,'https://play.google.com/store/apps/details')
 const q=u.searchParams
 assert.equal(q.get('id'),'com.developerbonney.quicktimeout')
 assert.equal(q.get('hl'),locale.replace('-','_'))
 assert.equal(q.get('utm_campaign'),'web_qta_'+market+'_cook_270102')
 const ref=new URLSearchParams(q.get('referrer'))
 for (const key of ['utm_campaign','utm_source','utm_medium','utm_content'])assert.equal(ref.get(key),q.get(key))
 for(const dir of ['','apps/guides/'])assert.equal(fs.readFileSync(dir+'sitemap.xml','utf8').split('<loc>'+base+name+'</loc>').length,2)
 for(const m of html.matchAll(/src="(assets\/[^"]+)"/g))assert(fs.existsSync('apps/guides/'+m[1]))
 assert(html.includes('15 '+(market==='vi'?'giây':'segundos')))
}
