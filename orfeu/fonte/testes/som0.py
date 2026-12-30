from tela import *
s=serve('/tmp/site')
with sync_playwright() as p:
    b=nav(p); pg=b.new_context(viewport={'width':1024,'height':672}).new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.on('console',lambda m:er.append(m.text[:200]))
    pg.goto(URL); pg.wait_for_selector('.prog'); pg.evaluate("O.som.abre();O.som.carrega(function(){window._ok=1})"); 
    for i in range(4): pg.wait_for_timeout(700); print(pg.evaluate("[O.som.ctx().state,O.som.ctx().currentTime,O.som.pronto,O.som.falhou,window._ok,O.som.ctx().sampleRate]"))
    print(er); b.close()
