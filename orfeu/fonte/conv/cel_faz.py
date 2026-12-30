"""Converte a lista escolhida. Usado pelo bruto.py; sozinho, mostra a conferencia."""
import subprocess,re,sys,copy
from cel import *
from cel_lista import CEL
import mx
TODOS=subprocess.run(['find',R,'-name','*.ly'],capture_output=True,text=True).stdout.split('\n')
def acha(top,rx):
    l=sorted(f[len(R):] for f in TODOS if f.startswith(R+top+'/') and re.search(rx,f[len(R)+len(top)+1:]) and '\\score' in open(f,encoding='utf-8',errors='replace').read())
    return l
def nota(x): return [midi(q) for q in x['p']]
def oitava(m,k):
    for x in m['ev']:
        x['p']=[(p[0],p[1],p[2]+k) for p in x['p']]
        for g in x.get('gr') or []: g['p']=[(p[0],p[1],p[2]+k) for p in g['p']]
def converte(c):
    top,rx,st,id,ti,co,cat,al,op=c; l=acha(top,rx)
    if not l: return None,'arquivo nao achado'
    ms,i=tira(R+l[0],st)
    if not ms: return None,str(i)
    for a,b,s2 in op.get('troca',[]):
        o,_=tira(R+l[0],s2)
        for k in range(a-1,min(b,len(ms),len(o))): ms[k]['ev']=o[k]['ev']
    for a,b in op.get('copia',[]): ms[a-1]['ev']=copy.deepcopy(ms[b-1]['ev'])
    for a,b,k8 in op.get('seg',[]):
        for k in range(a-1,min(b,len(ms))):
            if k8: oitava(ms[k],k8)
    for m in ms:
        if op.get('oit'): oitava(m,op['oit'])
        if op.get('sobe'):
            for x in m['ev']: x['p']=[(p[0],p[1],p[2]+1) if midi(p)<55 else p for p in x['p']]
    a=0
    while a<len(ms) and not any(x['p'] for x in ms[a]['ev']): a+=1
    b=len(ms)
    while b>a and not any(x['p'] for x in ms[b-1]['ev']): b-=1
    if op.get('de'): a=max(a,op['de']-1)
    if op.get('ate'): b=min(b,op['ate'])
    ms=ms[a:b]; bad=[k+1 for k,m in enumerate(ms[:-1]) if k and sum(x['len'] for x in m['ev'])!=m['L']]
    ms=mx.trim([dict(m,ev=m['ev'] or [{'p':[],'len':m['L'],'art':[]}]) for m in ms])
    return (ms,bad,l),None
if __name__=='__main__':
    ids=[c[3] for c in CEL]; print(len(CEL),'musicas; ids repetidos',[i for i in set(ids) if ids.count(i)>1])
    for c in CEL:
        try: r,er=converte(c)
        except Exception as x: r,er=None,repr(x)[:100]
        if er: print('XX',c[3],er); continue
        ms,bad,l=r; ps=[q for m in ms for x in m['ev'] for q in nota(x)]; n=sum(1 for m in ms for x in m['ev'] if x['p']); pz=sum(float(x['len']) for m in ms for x in m['ev'] if not x['p'])/max(.01,sum(float(x['len']) for m in ms for x in m['ev']))
        print('%-12s c%-4d n%-4d %d-%d pausa %2d%% ruins %s %s'%(c[3],len(ms),n,min(ps),max(ps),pz*100,bad[:6],'' if len(l)==1 else '(%d arquivos: %s)'%(len(l),l[0].split('/')[-1])), '<<<' if bad or pz>.3 or max(ps)-min(ps)>40 else '')
