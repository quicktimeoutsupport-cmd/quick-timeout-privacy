const fs=require('node:fs'),assert=require('node:assert/strict')
const base='https://quicktimeoutsupport-cmd.github.io/quick-timeout-privacy/apps/guides/'
const read=f=>fs.readFileSync('apps/guides/'+f,'utf8')
const file=l=>'quick-timeout-screen-'+l.toLowerCase()+'.html'
const languages=['en','ko','vi','pt-BR','ja','tr','ru','zh-Hans']
const targets={
 vi:['vn','vi_guide_261219','Có quảng cáo'],
 tr:['tr','tr_recipe_261227','Reklam içerir'],
 ru:['ru','ru_recipe_261227','Есть реклама'],
 'zh-Hans':['cn','zh_recipe_261227','含广告']
}
for(const lang of languages){
 const page=read(file(lang))
 assert(page.includes('lang="'+lang+'"'))
 for(const l of languages)assert.equal(page.split('hreflang="'+l+'" href="'+base+file(l)+'"').length,2,lang+' -> '+l)
 if(!targets[lang])continue
 const [country,campaign,ads]=targets[lang]
 assert(page.includes(ads)&&page.includes('PiP'))
 assert(read('index.html').includes('href="'+file(lang)+'"'))
 const links=Array.from(page.matchAll(/href="(https:\/\/apps.apple.com\/[^"]+)"/g),m=>m[1].replaceAll('&amp;','&'))
 assert.deepEqual(links,['https://apps.apple.com/'+country+'/app/id6809292356?pt=129336484&ct=web_qti_'+campaign+'&mt=8&l='+lang])
 for(const dir of ['','apps/guides/'])assert.equal(fs.readFileSync(dir+'sitemap.xml','utf8').split('<loc>'+base+file(lang)+'</loc>').length,2)
 assert(fs.existsSync('apps/guides/'+page.match(/<img class="screen" src="([^"]+)"/)[1]))
}
