const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const g='apps/guides/',name=l=>'quick-timeout-assembly-'+l+'.html'
const origin='https://quicktimeoutsupport-cmd.github.io',base=origin+'/quick-timeout-privacy/apps/guides/'
const js=fs.readFileSync(g+'assembly.js','utf8')
for(const lang of ['ko','en']){
 const file=name(lang),s=fs.readFileSync(g+file,'utf8')
 assert(s.includes('rel="canonical" href="'+base+file+'"'))
 for(const locale of ['ko','en'])assert(s.includes('hreflang="'+locale+'" href="'+base+name(locale)+'"'))
 for(const p of ['sitemap.xml',g+'sitemap.xml'])assert.equal(fs.readFileSync(p,'utf8').split('<loc>'+base+file+'</loc>').length,2)
 assert(fs.readFileSync(g+'index.html','utf8').includes(file))
 for(const [,path]of s.matchAll(/(?:src|href)="([^"#?]+)[^"]*"/g))if(!path.startsWith('https:'))assert(fs.existsSync(g+path),path)
 const original=[...s.matchAll(/data-os="(.*?)" href="(.*?)"/g)].map(([,os,href])=>({dataset:{os},href:href.replaceAll('&amp;','&')}))
 assert.equal(original.length,4)
 const run=(search,links=structuredClone(original))=>{
 const alternate={href:base+name(lang==='ko'?'en':'ko')}
 vm.runInNewContext(js,{URL,URLSearchParams,location:{search,origin},document:{documentElement:{lang},querySelectorAll:()=>links,getElementById:()=>alternate}})
 return {links,alternate}
 }
 for(const source of ['threads','x']){
 const query='?campaign=shelf_261231&source='+source
 for(const start of [lang,lang==='ko'?'en':'ko']){
 const {links,alternate}=run(query+'&origin='+start)
 assert.equal(new URL(alternate.href).searchParams.get('origin'),start)
 for(const a of links){
 const u=new URL(a.href),p=u.searchParams,ios=a.dataset.os==='ios'
 assert.equal(u.hostname,ios?'apps.apple.com':'play.google.com')
 if(ios)assert.equal(u.pathname,'/'+(lang==='ko'?'kr':'us')+'/app/id6809292356')
 else{
 assert.equal(p.get('id'),'com.developerbonney.quicktimeout')
 const ref=new URLSearchParams(p.get('referrer'))
 for(const key of ['utm_source','utm_campaign','utm_medium','utm_content'])assert.equal(p.get(key),ref.get(key))
 }
 assert.equal(p.get(ios?'ct':'utm_campaign'),(source==='x'?'x':'th')+'_qt'+(ios?'i':'a')+'_'+start+'_shelf_261231')
 }
 }
 const external=original.map(a=>({...a,href:'https://example.org/'}))
 assert(run(query,external).links.every(a=>a.href==='https://example.org/'))
 }
 for(const query of ['','?source=threads','?source=constructor&campaign=shelf_261231','?source=threads&campaign=shelf_261231&origin=xx'])assert.deepEqual(run(query).links,original)
}
