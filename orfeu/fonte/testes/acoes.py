from tela import *
s=serve('/tmp/site')
def L(t): return ' '.join(t.split())
with sync_playwright() as p:
    b=nav(p); pg=b.new_context(viewport={'width':1024,'height':672}).new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None)
    pg.goto(URL); pg.wait_for_selector('.prog'); ti=lambda:[x.replace('\n',' ') for x in pg.eval_on_selector_all('.itens .ti','l=>l.map(e=>e.textContent)')]
    print('1',ti())
    pg.click('.itens li:nth-child(1) .ck'); pg.wait_for_timeout(100); pg.click('.itens li:nth-child(3) .tc'); pg.wait_for_timeout(150); print('2 marcou 1 e trocou 3',ti())
    pg.click('[data-a=minutos][data-v="25"]'); pg.wait_for_timeout(150); print('3 25min',ti())
    pg.click('[data-a=minutos][data-v="90"]'); pg.wait_for_timeout(150); print('4 90min',ti())
    pg.evaluate("location.hash='musicas'"); pg.wait_for_selector('.lm'); 
    for q in ('csardas','noite feliz','quatro estações','bach duplo','ave maria','casamento','chiquinha'):
        pg.fill('#q',q); pg.wait_for_timeout(350); print('busca',q,'|',L(pg.inner_text('#lista'))[:170])
    pg.fill('#q','rieding'); pg.wait_for_timeout(350); pg.click('#lista .lm li:nth-child(1) a'); pg.wait_for_selector('[data-a=usar]'); pg.click('[data-a=usar]'); pg.wait_for_selector('.prog'); pg.wait_for_timeout(200); print('5 trocou musica',ti(),L(pg.inner_text('.vez')))
    print('   semana',L(pg.inner_text('.dl'))[:420])
    pg.evaluate("location.hash='trazer'"); pg.wait_for_selector('#cod'); pg.fill('#cod','```abc\nM:3/4\nL:1/8\nQ:1/4=90\nK:Gm\nG2 B2 d2|g3 f e2|d2 c2 B2|A6|\nG2 B2 d2|c3 B A2|G2 ^F2 A2|G6|]\n```'); pg.fill('#ct','Sarabanda teste'); pg.click('[data-a=colar]'); pg.wait_for_selector('.ficha'); print('6 colou',pg.inner_text('.tt'),L(pg.inner_text('.ficha'))[:200],'|',pg.inner_text('#aviso'))
    # link para outro aparelho
    lk=pg.evaluate("""()=>{var id=location.hash.split('/')[1],m=O.minha(id);function b(s){return btoa(unescape(encodeURIComponent(s))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'')};return '#m='+b(JSON.stringify({t:m.t,c:m.c,tr:0,abc:O.le('m:'+id)}))}"""); pg.evaluate("h=>{location.hash=h}",lk); pg.wait_for_timeout(500); print('7 link',pg.inner_text('.tt'),pg.evaluate("O.D.ord.length"))
    # copia e restauracao
    cod=pg.evaluate("""()=>{var m={};O.D.ord.forEach(function(i){m[i]=O.le('m:'+i)});return 'ORFEU1'+btoa(unescape(encodeURIComponent(JSON.stringify({D:O.D,m:m})))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'')}"""); pg.evaluate("localStorage.clear();location.hash='ajustes'"); pg.wait_for_selector('#rst'); pg.fill('#rst',cod); pg.click('[data-a=restaura]'); pg.wait_for_selector('.prog'); print('8 restaurou',pg.evaluate("O.D.ord.length+' '+localStorage.length"),len(cod)//1024,'KB')
    pg.reload(); pg.wait_for_selector('.prog'); print('9 recarregou',L(pg.inner_text('.vez')))
    # arquivo musicxml comprimido e midi
    import glob
    mxl=glob.glob('/home/claude/fontes/lied/Lieder-main/scores/Hahn*/_/*Chloris*/*.mxl')[0]; pg.evaluate("location.hash='trazer'"); pg.wait_for_selector('[data-m=musica]'); pg.set_input_files('[data-m=musica]',mxl); pg.wait_for_selector('.ficha',timeout=20000); print('10 mxl',pg.inner_text('.tt'),L(pg.inner_text('.ficha'))[:150],'|',pg.inner_text('#aviso'))
    print('erros',er); b.close()
