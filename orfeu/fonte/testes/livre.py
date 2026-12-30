from tela import *
s=serve('/tmp/site')
def L(t): return ' '.join(t.split())
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/tmp/exec.wav%noloop','--autoplay-policy=no-user-gesture-required','--disable-background-networking','--disable-component-update'])
    c=b.new_context(viewport={'width':1024,'height':672},permissions=['microphone']); pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.goto(URL); pg.wait_for_selector('.prog'); pg.evaluate("location.hash='ferramentas/livre'"); pg.wait_for_selector('[data-a=glivre]'); pg.click('[data-a=glivre]'); pg.wait_for_timeout(12000); pg.click('[data-a=glivre]'); pg.wait_for_timeout(4000); print('livre:',L(pg.inner_text('#tela'))[:900]); pg.screenshot(path='/tmp/t_livre_0.png')
    pg.evaluate("location.hash='ferramentas/afinador'"); pg.wait_for_selector('[data-a=ligaaf]'); pg.click('[data-a=ligaaf]')
    for i in range(6): pg.wait_for_timeout(900); print(L(pg.inner_text('#tela'))[190:330])
    pg.screenshot(path='/tmp/t_livre_1.png'); pg.click('[data-a=ligaaf]'); pg.evaluate("location.hash='hoje'"); pg.wait_for_timeout(400); print('gravando ainda?',pg.evaluate("O.ouvido.gravando()"))
    print('erros',er); b.close()
