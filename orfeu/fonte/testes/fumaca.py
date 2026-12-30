import sys,json
from tela import *
s=serve('/tmp/site'); alvo=sys.argv[1] if len(sys.argv)>1 else 'ipad'
RO="hoje bloco/0 bloco/1 bloco/2 bloco/3 bloco/4 bloco/5 musicas musica/l6389103 musica/m38 musica/m113 musica/p_canone musica/m97 trazer treino treino/l6389103/0-2 inteira/l6389103 metronomo aulas aula/paz1 aula/paz5 aula/paz9 aula/arco4 aula/mao2 aula/mao4 aula/ler1 aula/ler2 aula/ler3 aula/corpo2 pratica/mao4/3 pratica/arco2/1 metodos metodo/kreu metodo/flesch metodo/suzuki metodo/maz metodo/pagan estudo/kreu/kreu2 estudo/schr/schr1 estudo/polo/polo5 estudo/sev/sev1 estudo/maz/maz10 ferramentas ferramentas/afinador ferramentas/escalas ferramentas/mapa ferramentas/mudancas ferramentas/livre progresso ajustes creditos".split()
with sync_playwright() as p:
    b=nav(p); w,h=TAM[alvo]; pg=b.new_context(viewport={'width':w,'height':h}).new_page(); er=[]; cur=['']
    pg.on('pageerror',lambda e:er.append((cur[0],str(e)[:200]))); pg.on('console',lambda m:er.append((cur[0],m.text[:200])) if m.type=='error' else None)
    pg.goto(URL); pg.wait_for_selector('.prog'); 
    for r in RO:
        cur[0]=r; pg.evaluate("location.hash=%r"%r); pg.wait_for_timeout(350 if not r.startswith(('estudo','metodo/','musica/')) else 600)
        tx=pg.inner_text('#tela'); of=pg.evaluate("document.documentElement.scrollWidth-window.innerWidth"); bad=[z for z in ('undefined','NaN','[object','null') if z in tx]
        if len(tx)<60 or of>1 or bad: print('ATENCAO',r,'texto',len(tx),'estouro',of,bad)
    # aulas todas e metodos todos
    for a in pg.evaluate("O.aulas.L.map(function(x){return x.id})"):
        cur[0]='aula/'+a; pg.evaluate("location.hash='aula/%s'"%a); pg.wait_for_timeout(120)
    for a in pg.evaluate("O.metodos.L.map(function(x){return x.id})"):
        cur[0]='metodo/'+a; pg.evaluate("location.hash='metodo/%s'"%a); pg.wait_for_timeout(120)
        if pg.evaluate("document.documentElement.scrollWidth-window.innerWidth")>1: print('estouro metodo',a)
    print('erros',len(er),er[:12]); b.close()
