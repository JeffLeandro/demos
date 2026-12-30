import sys,subprocess,time,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
def serve(d,porta=8123):
    s=http.server.ThreadingHTTPServer(('127.0.0.1',porta),functools.partial(H,directory=d)); threading.Thread(target=s.serve_forever,daemon=True).start(); return s
URL='http://127.0.0.1:8123/orfeu/'
def nav(p,**k): return p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required','--disable-background-networking','--disable-component-update']+k.get('args',[]))
TAM={'ipad':(1024,672),'pe':(768,928),'cel':(390,780),'pc':(1366,650)}
if __name__=='__main__':
    s=serve('/tmp/site'); alvo=sys.argv[1]; rotas=sys.argv[2].split(','); cheio='cheia' in sys.argv
    with sync_playwright() as p:
        b=nav(p); w,h=TAM[alvo]; c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1); pg=c.new_page(); er=[]
        pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None)
        pg.goto(URL); pg.wait_for_function("document.querySelector('.prog,.vazio')!==null",timeout=15000); pg.wait_for_timeout(500)
        for i,r in enumerate(rotas):
            pg.evaluate("location.hash=%r"%r); pg.wait_for_timeout(900); pg.evaluate("document.getElementById('aviso').className=''"); pg.wait_for_timeout(250); pg.screenshot(path='/tmp/t_%s_%d.png'%(alvo,i),full_page=cheio)
            of=pg.evaluate("document.documentElement.scrollWidth>window.innerWidth+1"); print(r,'ESTOURA LARGURA' if of else '')
        print('erros',er[:6]); b.close()
