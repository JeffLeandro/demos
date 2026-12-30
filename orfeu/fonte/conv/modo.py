"""Descobre se cada trecho de armadura das cancoes esta em maior ou menor.
O MusicXML do OpenScore nao traz o modo; aqui ele sai da partitura inteira (com o piano): baixo final, baixo inicial e notas."""
import glob,re,json,os,sys,math
from fractions import Fraction as F
sys.path.insert(0,'/home/claude/conv')
import mx
B='/home/claude/fontes/lied/Lieder-main/scores/'
KM=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]; Km=[6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17]
ST={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def corr(h,k,t):
    x=[h[(t+i)%12] for i in range(12)]; mx_=sum(x)/12; mk=sum(k)/12
    a=sum((x[i]-mx_)*(k[i]-mk) for i in range(12)); b=math.sqrt(sum((v-mx_)**2 for v in x)*sum((v-mk)**2 for v in k)); return a/b if b else 0
def notas(part):
    """[(compasso, inicio, dur, midi)], armadura por compasso"""
    div=1; key=0; out=[]; ks=[]
    for mi,me in enumerate(part.findall('measure')):
        pos=F(0); last=F(0)
        for x in me:
            t=x.tag
            if t=='attributes':
                d=x.findtext('divisions'); div=int(d) if d else div
                k=x.find('key')
                if k is not None and k.findtext('fifths') is not None: key=int(k.findtext('fifths'))
            elif t=='backup': pos-=F(int(x.findtext('duration')),div)
            elif t=='forward': pos+=F(int(x.findtext('duration')),div)
            elif t=='note':
                if x.find('grace') is not None: continue
                d=F(int(x.findtext('duration') or 0),div); p=x.find('pitch')
                if x.find('chord') is None: last=pos; pos+=d
                if p is not None: out.append((mi,last,d,12*(int(p.findtext('octave'))+1)+ST[p.findtext('step')]+int(float(p.findtext('alter') or 0))))
        ks.append(key)
    return out,ks
def baixo(ns,ini):
    """classe de altura do baixo no primeiro/ultimo acorde"""
    if not ns: return None
    if ini: m=min((n[0],n[1]) for n in ns); s=[n for n in ns if (n[0],n[1])==m or (n[0]==m[0] and n[1]<m[1]+F(1,2))]
    else:
        m=max((n[0],n[1]+n[2]) for n in ns); s=[n for n in ns if n[0]==m[0] and n[1]+n[2]>=m[1]-F(1,8)]
    return min(n[3] for n in s)%12
def analisa(f):
    r=mx.root(f); ps=mx.parts(r); T=[]; K=None
    for nm,p in ps:
        n,k=notas(p); T+=n
        if K is None: K=k
    segs=[]; a=0
    for i in range(1,len(K)+1):
        if i==len(K) or K[i]!=K[a]: segs.append((a,i-1,K[a])); a=i
    out=[]
    for a,b,k in segs:
        ns=[n for n in T if a<=n[0]<=b]; h=[0.0]*12
        for n in ns: h[n[3]%12]+=float(n[2])
        t=(7*k)%12; m=(t+9)%12; bf=baixo(ns,False); bi=baixo(ns,True)
        cm=corr(h,KM,t); cn=corr(h,Km,m); s=(cn-cm)*4
        lt=h[(t+8)%12]; nt=h[(t+7)%12]; s+=1.2*(lt/(lt+nt)-0.28) if lt+nt else 0
        ult=(b==len(K)-1)
        w=3.0 if ult else 0.9
        if bf==m: s+=w
        elif bf==t: s-=w
        if bi==m: s+=1.2
        elif bi==t: s-=1.2
        # terca no ultimo acorde maior sobre a tonica menor (picardia) nao muda nada
        out.append({'a':a,'b':b,'f':k,'s':round(s,2),'bf':(bf-t)%12 if bf is not None else None,'bi':(bi-t)%12 if bi is not None else None,'kk':round(cn-cm,2)})
    return out
def rn(f):
    g=os.path.join(os.path.dirname(f),'analysis_automatic.rntxt').replace('/home/claude/fontes/lied',os.environ.get('RN','/tmp/rn'))
    if not os.path.exists(g): return None
    ks=[]
    for l in open(g,encoding='utf-8'):
        m=re.match(r'm(\d+)',l)
        if not m: continue
        for k in re.findall(r'\b([A-Ga-g][b#-]*):',l): ks.append((int(m[1]),k))
    return ks
PCL={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def pc(k):
    x=PCL[k[0].lower()]
    for c in k[1:]: x+=-1 if c in 'b-' else 1
    return x%12,k[0].islower()
def voto(k,f):
    q,mi=pc(k); t=(7*f)%12
    return 1.6 if mi and q==(t+9)%12 else -1.6 if not mi and q==t else 0
if __name__=='__main__':
    R={}
    for f in sorted(glob.glob(B+'*/*/*/lc*.mxl')):
        g=analisa(f); k=rn(f)
        if k: g[0]['s']+=voto(k[0][1],g[0]['f']); g[-1]['s']+=voto(k[-1][1],g[-1]['f'])
        R[re.search(r'lc(\d+)',f)[1]]=[[s['a'],s['b'],1 if s['s']>0 else 0] for s in g]
    json.dump(R,open('/home/claude/conv/modo.json','w')); print(len(R),'cancoes; comecam em menor',sum(v[0][2] for v in R.values()))
