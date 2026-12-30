from tela import *
import glob
s=serve('/tmp/site')
def L(t): return ' '.join(t.split())
with sync_playwright() as p:
    b=nav(p); c=b.new_context(viewport={'width':1024,'height':672},service_workers='block'); pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.goto(URL); pg.wait_for_selector('.prog')
    for i,(h,sel) in enumerate([('musica/c_csardas','.ficha'),('musica/c_bohm','.ficha')]):
        pg.evaluate("location.hash='%s'"%h); pg.wait_for_selector(sel,timeout=9000); pg.wait_for_timeout(500); print(L(pg.inner_text('#tela') if pg.query_selector('#tela') else pg.inner_text('body'))[:900]); print(); pg.screenshot(path='/tmp/t_novas_%d.png'%i,full_page=True)
    # estudar a sarabanda
    bt=pg.query_selector('text=Estudar esta música'); bt.click(); pg.wait_for_timeout(1200); print(pg.evaluate('location.hash'),L(pg.inner_text('body'))[60:460]); pg.screenshot(path='/tmp/t_novas_2.png',full_page=True)
    # midi pela tela de trazer
    pg.evaluate("location.hash='trazer'"); pg.wait_for_selector('input[type=file]'); fs=pg.query_selector_all('input[type=file]'); print('campos',[ (f.get_attribute('id'),f.get_attribute('accept')) for f in fs])
    m=[f for f in glob.glob('/home/claude/fontes/cellist/repo/**/*.midi',recursive=True) if 'galliard' in f.lower()][:1]; print(m)
    alvo=[f for f in fs if 'mid' in (f.get_attribute('accept') or '') or f.get_attribute('accept') is None] or fs
    alvo[0].set_input_files(m[0]); pg.wait_for_timeout(1500); print('midi:',pg.evaluate('location.hash'),L(pg.inner_text('body'))[60:520]); pg.screenshot(path='/tmp/t_novas_3.png')
    print('erros',er); b.close()
