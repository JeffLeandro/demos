from tela import *
s=serve('/tmp/site')
with sync_playwright() as p:
    b=nav(p); pg=b.new_context(viewport={'width':1024,'height':672}).new_page(); pg.goto(URL); pg.wait_for_selector('.prog'); cdp=pg.context.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate',{'rate':20})
    def t(n,js): print(n, pg.evaluate("()=>{var a=performance.now();%s;return Math.round(performance.now()-a)+' ms'}"%js))
    t('programa de hoje (com semana)',"O.agenda.hoje().ch='';O.rota()")
    t('so a semana',"O.agenda.semana()")
    t('metodosDoDia',"O.agenda.metodosDoDia(O.partitura('l6389103'),'2026-12-31')")
    t('gera 1 dia',"O.agenda.gera('2026-12-31',50)")
    t('indice liso',"O.liso('Ellens Gesang III (Ave Maria) Franz Schubert')")
    pg.evaluate("location.hash='estudo/kreu/kreu2'"); pg.wait_for_selector('#svg svg'); t('desenha estudo 25 compassos',"O.estante.refaz()")
    pg.evaluate("location.hash='treino/l6389103/0-2'"); pg.wait_for_timeout(3000); t('desenha trecho',"O.estante.refaz()")
    pg.evaluate("location.hash='musicas'"); pg.wait_for_timeout(4000); 
    print('busca', pg.evaluate("()=>new Promise(function(ok){var q=document.getElementById('q');q.value='ave maria';var a=performance.now();var e=document.createEvent('Event');e.initEvent('input',true,true);q.dispatchEvent(e);setTimeout(function(){requestAnimationFrame(function(){ok(Math.round(performance.now()-a)-160+' ms')})},161)})"))
    print('analise 20 s de audio', pg.evaluate("""()=>new Promise(function(ok){var sr=44100,n=sr*20,d=new Float32Array(n),i;for(i=0;i<n;i++)d[i]=0.2*Math.sin(2*Math.PI*440*Math.pow(2,Math.floor(i/22050)%7/12)*i/sr)+0.1*Math.sin(4*Math.PI*440*i/sr);var a=performance.now();O.ouvido.alturas({d:d,sr:sr},null,function(A){var m=performance.now()-a,ln=O.linha(O.partitura('l6389103'),0,2);var c=performance.now();O.ouvido.compara(A,ln,{});ok('alturas '+Math.round(m)+' ms, compara '+Math.round(performance.now()-c)+' ms')})})"""))
    b.close()
