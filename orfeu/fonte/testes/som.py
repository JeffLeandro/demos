from tela import *
s=serve('/tmp/site')
with sync_playwright() as p:
    b=nav(p); pg=b.new_context(viewport={'width':1024,'height':672}).new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.goto(URL); pg.wait_for_selector('.prog'); pg.evaluate("location.hash='treino/l6389103/0-2'"); pg.wait_for_selector('#svg svg'); pg.wait_for_timeout(300)
    r=pg.evaluate("""()=>new Promise(function(ok){var S=O.som,c=S.abre();S.carrega(function(){var sp=c.createScriptProcessor(4096,1,1),l=[],n=0;S.saida.connect(sp);sp.connect(c.destination);sp.onaudioprocess=function(e){l.push(new Float32Array(e.inputBuffer.getChannelData(0)));n+=4096};
      var P=O.partitura('l6389103'),ln=O.linha(P,0,2);S.toca(ln,{bpm:60,fim:function(){var d=new Float32Array(n),o=0;l.forEach(function(x){d.set(x,o);o+=x.length});O.ouvido.alturas({d:d,sr:c.sampleRate},null,function(A){var R=O.ouvido.compara(A,ln,{bpm:60});ok({af:R.afinacao,r:R.ritmo,bpm:R.bpm,cents:R.notas.map(function(z){return z.c===undefined?null:Math.round(z.c+R.desvio)}),dt:R.notas.map(function(z){return z.dt===undefined?null:Math.round(z.dt*1000)}),desvio:R.desvio,pico:(function(){var m=0,i;for(i=0;i<d.length;i++)m=Math.max(m,Math.abs(d[i]));return m})(),pronto:S.pronto})})}})})})""")
    print(r); print(er)
    # tocar junto e ouvir pela tela, com contagem
    pg.click('[data-a=junto]'); pg.wait_for_timeout(1500); print('contagem visivel:',pg.evaluate("document.getElementById('conta').style.display+' '+document.getElementById('conta').textContent")); pg.wait_for_timeout(4500); print('cursor:',pg.evaluate("document.getElementById('cur').style.display+' '+document.getElementById('cur').style.transform"), pg.inner_text('#rod').replace('\n',' ')); pg.click('[data-a=junto]'); pg.wait_for_timeout(200); print('parou:',pg.evaluate("O.som.tocando"))
    for i in range(3): pg.click('[data-a=limpo]'); pg.wait_for_timeout(150)
    print('apos 3 limpos:',pg.inner_text('.num'),'|',pg.inner_text('#aviso')); print(er); b.close()
