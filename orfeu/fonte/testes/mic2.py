import tela, base64, numpy as np, wave
from tela import *
s=serve('/tmp/site')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/tmp/exec.wav%noloop','--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':1366,'height':700},permissions=['microphone']); pg=c.new_page()
    pg.goto(URL); pg.wait_for_selector('.prog'); 
    r=pg.evaluate("""()=>new Promise(function(ok){O.ouvido.grava(function(){setTimeout(function(){O.ouvido.para(function(x){var u=new Int16Array(x.d.length),i;for(i=0;i<u.length;i++)u[i]=Math.max(-32767,Math.min(32767,x.d[i]*32767));var by=new Uint8Array(u.buffer),s='';for(i=0;i<by.length;i+=8192)s+=String.fromCharCode.apply(null,by.subarray(i,i+8192));ok([x.sr,x.d.length,btoa(s)])})},17000)},function(e){ok(['erro',e])})})""")
    b.close()
sr,n,d=r; x=np.frombuffer(base64.b64decode(d),dtype=np.int16).astype(float); print(sr,n,n/sr)
w=wave.open('/tmp/exec.wav'); y=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float); print(w.getframerate(),len(y)/w.getframerate(), w.getnchannels())
if w.getframerate()!=sr:
    y=np.interp(np.arange(0,len(y)/w.getframerate(),1/sr),np.arange(len(y))/w.getframerate(),y)
# alinhamento local em pedacos de 0,4 s
T=int(.4*sr); ult=None
for k in range(0,len(y)-T,int(1.0*sr)):
    t=y[k:k+T]
    if np.abs(t).max()<400: continue
    F=np.fft.rfft(x,2**int(np.ceil(np.log2(len(x)+T)))); G=np.fft.rfft(t,2**int(np.ceil(np.log2(len(x)+T)))); cc=np.fft.irfft(F*np.conj(G)); cc=cc[:len(x)]
    i=cc.argmax(); print('%.2f s -> desloc %.3f s'%(k/sr,(i-k)/sr), 'corr %.2f'%(cc[i]/np.sqrt((t**2).sum()*(x[i:i+T]**2).sum()+1)))
