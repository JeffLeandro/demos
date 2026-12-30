import numpy as np, wave, subprocess, json
W='/home/claude/fontes/wav/LLVln_ArcoVib_%s_%s.wav'
N=['G3','A3','C4','E4','G4','A4','C5','E5','G5','A5','C6','E6','G6','A6','C7']
S={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def rd(p):
    w=wave.open(p); n=w.getnframes(); a=np.frombuffer(w.readframes(n),dtype=np.int16).astype(float)/32768; a=a.reshape(-1,w.getnchannels()).mean(1); return a,w.getframerate()
def yin(x,sr,f0):
    # frequencia media por autocorrelacao normalizada perto de f0
    r=[]; W_=int(sr*0.05)
    for s in range(int(sr*0.4),len(x)-W_*2-2000,int(sr*0.04)):
        a=x[s:s+W_]; lo=int(sr/f0*0.93); hi=int(sr/f0*1.07)+2; best=None; d=[]
        # usa varios periodos para precisao
        k=max(1,int(0.02*f0)); L=[]
        for tau in range(int(k*sr/f0*0.955),int(k*sr/f0*1.045)+2):
            b=x[s+tau:s+tau+W_]; d.append(((a-b)**2).sum()/( (a*a).sum()+(b*b).sum()+1e-9)); L.append(tau)
        i=int(np.argmin(d)); 
        if 0<i<len(d)-1:
            y0,y1,y2=d[i-1],d[i],d[i+1]; q=(y0-y2)/(2*(y0-2*y1+y2)+1e-12); r.append(k*sr/(L[i]+q))
    return np.median(r)
out=[]; pos=0.0; tab=[]; SR=44100; gap=np.zeros(int(SR*0.12)); out.append(np.zeros(int(SR*0.1))); pos=0.1
# marca de alinhamento: um clique curto no inicio
clk=np.zeros(int(SR*0.1)); clk[0:20]=0.9; out=[np.zeros(int(SR*0.05)),clk]; pos=0.15
for n in N:
    m=12*(int(n[-1])+1)+S[n[0]]; f0=440*2**((m-69)/12); a,sr=rd(W%(n,'f'))
    e=np.sqrt(np.convolve(a*a,np.ones(441)/441,'same')); pk=e.max(); i0=int(np.argmax(e>pk*0.06)); a=a[max(0,i0-200):]
    f=yin(a,sr,f0); c=1200*np.log2(f/f0)
    D=2.9 if m<90 else 2.2; a=a[:int(sr*D)]; body=np.sqrt((a[int(sr*.3):int(sr*1.8)]**2).mean()); a=a*(0.16/body); a=np.tanh(a*1.1)/1.1
    fo=int(sr*0.25); a[-fo:]*=np.linspace(1,0,fo)**2; a[:60]*=np.linspace(0,1,60)
    tab.append([m,round(pos,4),round(len(a)/sr,3),round(float(c),1)]); out.append(a); out.append(gap); pos+=len(a)/sr+0.12
x=np.concatenate(out); x=np.clip(x,-0.98,0.98)
w=wave.open('/tmp/am.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/am.wav','-ac','1','-ar','32000','-b:a','72k','/home/claude/orfeu/som/violino.mp3'],check=True)
import os; print(os.path.getsize('/home/claude/orfeu/som/violino.mp3')//1024,'KB',round(len(x)/SR,1),'s'); print(json.dumps(tab))
