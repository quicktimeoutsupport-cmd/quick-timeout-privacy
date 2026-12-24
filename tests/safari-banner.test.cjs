const fs = require('node:fs');
const assert = require('node:assert/strict');
const ids = {'quick-timeout':'6809292356', 'lumo-tilt':'6823873526', readmori:'6821009705', 'eat-run':'6813880654'};
let counts = {download:0, guides:0};
for (const dir of ['download','guides']) {
  for (const file of fs.readdirSync('apps/'+dir).filter(f => f.endsWith('.html'))) {
    const html = fs.readFileSync('apps/'+dir+'/'+file,'utf8');
    const slug = Object.keys(ids).find(key => file.startsWith(key+'-'));
    const banners = html.match(/<meta name="apple-itunes-app"[^>]*>/g) || [];
    if (!slug || file.includes('-android-')) {
      assert.equal(banners.length, 0, file);
      continue;
    }
    const exact = '<meta name="apple-itunes-app" content="app-id='+ids[slug]+'">';
    assert.deepEqual(banners, [exact], file);
    assert.ok(html.split('</head>')[0].includes(exact),file);
    assert.ok(html.match(new RegExp('href="https://apps[.]apple[.]com/[^"]*id'+ids[slug]+'[?"]')),file);
    counts[dir]++;
  }
}
assert.deepEqual(counts, {download:8, guides:15});
