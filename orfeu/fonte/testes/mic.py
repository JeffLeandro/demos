# microfone de verdade (navegador moderno), com audio falso vindo de /tmp/exec.wav
import tela
from tela import *
s=serve('/tmp/site')
def L(t): return ' '.join(t.split())
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/tmp/exec.wav%noloop','--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':1366,'height':700},permissions=['microphone']); pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None)
    pg.goto(URL); pg.wait_for_selector('.prog'); pg.evaluate("location.hash='treino/l6389103/0-2'"); pg.wait_for_selector('#svg svg'); print('temMic',pg.evaluate("O.ouvido.temMic()"))
    pg.click('[data-a=gravar]'); pg.wait_for_timeout(1500); print('gravando:',L(pg.inner_text('.barra') if pg.query_selector('.barra') else '')[:200]); pg.wait_for_timeout(14500)
    pg.screenshot(path='/tmp/t_mic_0.png')
    pg.click('[data-a=gravar]'); pg.wait_for_selector('#rel .num, #rel h2',timeout=30000); pg.wait_for_timeout(600); print(L(pg.inner_text('#rel'))[:500]); print(L(pg.inner_text('#rel2'))[:700]); pg.screenshot(path='/tmp/t_mic_1.png'); print('erros',er); b.close()
