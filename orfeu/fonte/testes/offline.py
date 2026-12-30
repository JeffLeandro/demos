from tela import *
s=serve('/tmp/site')
def L(t): return ' '.join(t.split())
with sync_playwright() as p:
    b=nav(p); c=b.new_context(viewport={'width':390,'height':780}); pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.goto(URL); pg.wait_for_selector('.prog'); pg.evaluate("navigator.serviceWorker.register('/orfeu/sw.js',{scope:'/orfeu/'}).then(function(){return navigator.serviceWorker.ready}).then(function(){return 1})"); pg.wait_for_timeout(2500)
    print('caches',pg.evaluate("caches.keys().then(function(k){return Promise.all(k.map(function(n){return caches.open(n).then(function(x){return x.keys()}).then(function(l){return n+': '+l.length})}))})"))
    pg.reload(); pg.wait_for_selector('.prog'); c.set_offline(True); 
    if 0:
        pass
    pg.reload(); pg.wait_for_selector('.prog',timeout=8000); print('offline abriu:',L(pg.inner_text('.vez')))
    for r in ('musicas','musica/m113','estudo/kreu/kreu2','aulas','metronomo'):
        pg.evaluate("h=>{location.hash=h}",r); pg.wait_for_timeout(900); print(r,'|',L(pg.inner_text('#palco') if pg.query_selector('#palco') else pg.inner_text('body'))[:110], '| svg',pg.evaluate("document.querySelectorAll('svg').length"))
    print('erros',er); b.close()
