import sys
from tela import *
s=serve('/tmp/site')
def limpa(t): return ' '.join(t.split())[:900]
with sync_playwright() as p:
    b=nav(p); c=b.new_context(viewport={'width':1024,'height':672}); er=[]
    # finge o iPad 2: sem microfone, sem recursos novos
    c.add_init_script("""delete window.fetch; try{Object.defineProperty(navigator,'mediaDevices',{get:function(){return undefined}})}catch(e){}; window.PointerEvent=undefined; window.ReadableStream=undefined; delete window.MediaRecorder; delete window.IntersectionObserver; delete window.ResizeObserver; Object.defineProperty(navigator,'serviceWorker',{get:function(){return undefined}}); var AC=window.AudioContext; window.webkitAudioContext=function(){var x=new AC();return x}; delete window.AudioContext; Array.prototype.includes=undefined; Array.prototype.find=undefined; Object.assign=undefined; Object.entries=undefined; String.prototype.padStart=undefined; Array.from=undefined; window.Promise=window.Promise;""")
    pg=c.new_page(); pg.on('pageerror',lambda e:er.append(str(e)[:400])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' else None)
    pg.goto(URL); pg.wait_for_selector('.prog',timeout=15000); pg.evaluate("location.hash='treino/l6389103/0-2'"); pg.wait_for_selector('#svg svg')
    pg.click('[data-a=gravar]'); pg.wait_for_selector('.rel .arq input'); print('painel:',limpa(pg.inner_text('#rel')))
    for f in ['/tmp/camera.mov','/tmp/pcm.mov','/tmp/exec.wav']:
        pg.set_input_files('.rel .arq input >> nth=0',f); pg.wait_for_selector('.rel .notas',timeout=60000); print('\n##',f,limpa(pg.inner_text('#rel')))
        pg.wait_for_timeout(300)
        if f=='/tmp/camera.mov': pg.screenshot(path='/tmp/rel.png',full_page=True)
        pg.evaluate("location.hash='hoje'"); pg.wait_for_selector('.prog'); pg.evaluate("location.hash='treino/l6389103/0-2'"); pg.wait_for_selector('#svg svg'); pg.click('[data-a=gravar]'); pg.wait_for_selector('.rel .arq input')
    pg.set_input_files('.rel .arq input >> nth=0','/tmp/camera.mov'); pg.wait_for_selector('.rel .notas',timeout=60000); pg.click('[data-a=medida]'); pg.wait_for_timeout(500); print('\nmedida:',pg.inner_text('.tt'),'|',limpa(pg.inner_text('.sub'))); pg.screenshot(path='/tmp/med.png'); pg.click('.volta'); pg.wait_for_timeout(400); print('volta:',pg.inner_text('.tt'))
    print('erros',er[:5]); b.close()
