from tela import *
s=serve('/tmp/site')
def tira(pg,n): pg.evaluate("document.getElementById('aviso').className=''"); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/n_%s.png'%n); 
with sync_playwright() as p:
    b=nav(p); er=[]
    for nome in ('ipad','pe','cel','pc'):
        w,h=TAM[nome]; pg=b.new_context(viewport={'width':w,'height':h},service_workers='block').new_page(); pg.on('pageerror',lambda e:er.append(nome+str(e)[:200]))
        pg.goto(URL+'?visual=novo'); pg.wait_for_selector('.capa1',timeout=15000); pg.wait_for_timeout(500); tira(pg,nome+'_hoje')
        for r in ('musicas','treino/l6389103/0-2','metronomo','aulas','metodos','ferramentas','progresso','ajustes','metodo/kreu','musica/c_csardas','treino'):
            pg.evaluate("location.hash=%r"%r); pg.wait_for_timeout(700)
            if pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"): print(nome,r,'ESTOURA')
            tira(pg,nome+'_'+r.split('/')[0]+('t' if '/' in r else ''))
        if nome=='cel': pg.click('#mais'); tira(pg,'cel_mais'); pg.click('#braco a[href="#aulas"]'); pg.wait_for_timeout(400); print('menu:',pg.evaluate('location.hash'),pg.evaluate("document.getElementById('braco').offsetHeight"))
        pg.evaluate("location.hash='hoje'"); pg.wait_for_selector('.capa1'); pg.click('.c1b .seg button:nth-child(1)'); pg.wait_for_timeout(300); print(nome,'10 min:',pg.inner_text('.vez span'),pg.query_selector('.capa1') is not None)
        pg.click('.ck'); pg.wait_for_timeout(300); print(pg.inner_text('.vez span'),'|',pg.inner_text('.c1b .bt')); pg.click('.c1b .bt'); pg.wait_for_timeout(500); print(pg.evaluate('location.hash'))
    pg=b.new_context(viewport={'width':1024,'height':672},service_workers='block').new_page(); pg.goto(URL); pg.wait_for_selector('.prog'); print('normal intacto:',pg.query_selector('.capa1') is None, pg.evaluate("document.documentElement.className")=='')
    print('erros',er); b.close()
