from tela import *
s=serve('/tmp/site')
def L(t): return ' '.join(t.split())
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/tmp/exec.wav','--autoplay-policy=no-user-gesture-required','--disable-background-networking','--disable-component-update'])
    c=b.new_context(viewport={'width':1024,'height':672},permissions=['microphone']); pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.goto(URL); pg.wait_for_selector('.prog'); pg.evaluate("location.hash='metronomo'"); pg.wait_for_selector('#mliga')
    pg.evaluate("window.LG=[];var o=O.som.clique;O.som.clique=function(t,tp){LG.push([t,tp]);return o.apply(this,arguments)}")
    def roda(nome,seg):
        pg.evaluate("LG.length=0"); pg.wait_for_timeout(seg*1000); l=pg.evaluate("LG.slice()"); d=[round(l[i+1][0]-l[i][0],3) for i in range(len(l)-1)]; print(nome,'cliques',len(l),'intervalos',d[:14],'tipos',[x[1] for x in l[:14]],'bpm',pg.inner_text('#mb'))
    pg.click('#mliga'); roda('72 em 4',4)
    pg.click('[data-a=msub][data-v="2"]'); roda('com colcheias',3); pg.click('[data-a=msub][data-v="1"]')
    pg.click('[data-a=m24][data-v="1"]'); roda('so 2 e 4',6); pg.click('[data-a=m24][data-v="0"]')
    for i in range(12): pg.click('[data-a=mbpm][data-v="5"]')
    pg.click('[data-a=mmudo][data-v="1-1"]'); roda('132, 1 toca 1 cala',8); pg.click('[data-a=mmudo][data-v="0"]')
    pg.click('[data-a=macel][data-v="4"]'); roda('acelera +4 a cada 4 comp.',16); pg.screenshot(path='/tmp/t_metro_0.png'); pg.click('#mliga'); pg.wait_for_timeout(300); print('desligou',pg.inner_text('#mliga'),pg.evaluate("O.som.metro.ligado"))
    # bater o andamento
    t=pg.query_selector('[data-a=tap]') or pg.query_selector('text=Bater o andamento'); 
    for i in range(5): t.click(); pg.wait_for_timeout(590)
    print('batido ~100:',pg.inner_text('#mb'))
    pg.evaluate("location.hash='ferramentas/afinador'"); pg.wait_for_timeout(500); print('afinador:',L(pg.inner_text('#tela'))[:260]); 
    bt=[x.get_attribute('data-a') for x in pg.query_selector_all('#tela button')]; print(bt)
    pg.screenshot(path='/tmp/t_metro_1.png')
    pg.evaluate("location.hash='ferramentas/livre'"); pg.wait_for_timeout(500); print('livre:',L(pg.inner_text('#tela'))[:260]); print([x.get_attribute('data-a') for x in pg.query_selector_all('#tela button')])
    print('erros',er); b.close()
