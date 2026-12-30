# python3 zoom.py alvo rota seletor escala saida
from tela import *
s=serve('/tmp/site'); alvo,rota,sel,esc,sai=sys.argv[1:6]
with sync_playwright() as p:
    b=nav(p); w,h=TAM[alvo]; c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=float(esc)); pg=c.new_page(); pg.goto(URL); pg.wait_for_selector('.prog'); pg.evaluate("h=>{location.hash=h}",rota); pg.wait_for_timeout(1200); pg.evaluate("document.getElementById('aviso').className=''"); pg.wait_for_timeout(200); pg.query_selector(sel).screenshot(path=sai); b.close()
