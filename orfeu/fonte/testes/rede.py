from tela import *
import json,urllib.parse
s=serve('/tmp/site'); R='/home/claude/fontes/cellist/repo/'
WM={"query":{"pages":[{"title":"File:Frog galliard live piano.mid","index":0,"imageinfo":[{"url":"https://upload.wikimedia.org/wikipedia/commons/c/cd/Vivo.mid","duration":60,"descriptionurl":"https://commons.wikimedia.org/wiki/File:Vivo.mid"}]},{"title":"File:My bonnie is over the ocean.mid","index":1,"imageinfo":[{"url":"https://upload.wikimedia.org/wikipedia/commons/a/ab/My_bonnie.mid?utm_source=x","duration":30.1,"descriptionurl":"https://commons.wikimedia.org/wiki/File:My_bonnie.mid","extmetadata":{"LicenseShortName":{"value":"CC BY-SA 4.0"},"Artist":{"value":"<a href='x'>Fulano</a>"}}}]},{"title":"File:C major chord progression.mid","index":2,"imageinfo":[{"url":"https://upload.wikimedia.org/x.mid","duration":30}]}]}}
def L(t): return ' '.join(t.split())
modo={'direto':True}; pedidos=[]
def rota(route):
    u=route.request.url; pedidos.append(('D ' if 'api/orfeu' not in u else 'P ')+u[:70])
    if '/api/orfeu' in u: u=urllib.parse.parse_qs(urllib.parse.urlparse(u).query)['u'][0]
    elif not modo['direto']: route.abort(); return
    h={'access-control-allow-origin':'*'}
    if 'raw.githubusercontent' in u:
        p=urllib.parse.unquote(u.split('Lilypond-Sheet-Music/')[1].split('/',1)[1]); route.fulfill(status=200,headers=h,body=open(R+p,'rb').read())
    elif 'commons.wikimedia' in u and ('zumbido' in u or not modo.get('foi')): modo['foi']=True; route.fulfill(status=200,headers=h,body='{"error":{"code":"cirrussearch-too-busy-error"}}',content_type='application/json')
    elif 'commons.wikimedia' in u: route.fulfill(status=200,headers=h,body=json.dumps(WM),content_type='application/json')
    elif 'Vivo' in u: route.fulfill(status=200,headers=h,body=open('/tmp/vivo.mid','rb').read())
    else: route.fulfill(status=200,headers=h,body=open(R+"Vl, Vlc/Traditional/Loch Lomond/traditional_loch_lomond.midi",'rb').read() if False else open(__import__('glob').glob(R+'Vl, Vlc/Traditional/*/*.midi')[0],'rb').read())
with sync_playwright() as p:
    b=nav(p); c=b.new_context(viewport={'width':1024,'height':672},service_workers='block'); pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.route('**/*',lambda r: rota(r) if any(k in r.request.url for k in ('githubusercontent','wikimedia','/api/orfeu')) else r.continue_())
    pg.goto(URL); pg.wait_for_selector('.prog'); pg.evaluate("location.hash='musicas'"); pg.wait_for_selector('.lm')
    pg.fill('#q','frog galliard'); pg.wait_for_timeout(300); print('biblioteca:',L(pg.inner_text('#lista'))[:200]); pg.wait_for_selector('.outras',timeout=9000); print('rede:',L(pg.inner_text('#rede'))[:420]); pg.wait_for_timeout(1500); print('conferida:',L(pg.inner_text('#rede'))[:300]); pg.screenshot(path='/tmp/t_rede_0.png')
    pg.click('#rede .lm li:not(.some) a'); pg.wait_for_selector('.ficha',timeout=9000); print('trouxe:',pg.inner_text('.tt'),'|',L(pg.inner_text('.ficha'))[:300]); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/t_rede_1.png')
    modo['direto']=False; pg.evaluate("location.hash='musicas'"); pg.wait_for_selector('#q'); pg.fill('#q','bonnie'); pg.wait_for_timeout(300)
    if pg.query_selector('[data-a=rede]'): pg.click('[data-a=rede]')
    pg.wait_for_selector('.outras',timeout=9000); print('pela ponte:',L(pg.inner_text('#rede'))[:300]); pg.click('#rede .lm li:not(.some) a'); pg.wait_for_selector('.ficha',timeout=9000); print('trouxe:',pg.inner_text('.tt'),'|',L(pg.inner_text('.ficha'))[-160:]); modo['direto']=True; pg.evaluate("location.hash='musicas'"); pg.wait_for_selector('#q'); pg.fill('#q','zumbido'); pg.wait_for_selector('.outras',timeout=15000); print('ocupado:',L(pg.inner_text('#rede'))[:200]); pg.screenshot(path='/tmp/t_rede_2.png'); print(len(pedidos)); print('erros',er); b.close()
