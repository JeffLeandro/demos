"""Le a colecao 'cellist/Lilypond-Sheet-Music' (o autor libera usar e compartilhar) e tira a linha do primeiro violino."""
import os,re,sys,json,collections,signal
from fractions import Fraction as F
from lyparse import *; from model import *
from gera_classicos import rodar
import lyparse
lyparse.VAZA[0]=True
R='/home/claude/fontes/cellist/repo/'
def cabeca(t):
    h={}; m=re.search(r'\\header\s*\{',t)
    if not m: return h
    b=t[m.end():m.end()+1500]
    for k,v in re.findall(r'(\w+)\s*=\s*(?:\\markup\s*)?(?:\\\w+\s*)*\{?\s*(?:\\\w+\s*)*"([^"]*)"',b): h.setdefault(k,v)
    return h
def morte(c):
    a=[int(x) for x in re.findall(r'\b(1[3-9]\d\d|20\d\d)\b',c or '')]
    return max(a) if a else None
class Tempo(Exception): pass
def alarme(*a): raise Tempo()
signal.signal(signal.SIGALRM,alarme)
def carrega(f,seg=20):
    signal.alarm(seg)
    try: return load(f)
    finally: signal.alarm(0)
def tira(f,staff=0,score=0):
    """devolve (compassos, info) da pauta pedida"""
    p=carrega(f); L=p.scores or p.top
    if not L: return None,'sem score'
    node=L[score] if score<len(L) else L[0]
    signal.alarm(20)
    try: e=rodar(p,node)
    finally: signal.alarm(0)
    vs=collections.OrderedDict()
    for x in e.out: vs.setdefault(chave(x['v']),[]).append(x)
    ks=list(vs)
    if not ks: return None,'vazio'
    if staff>=len(ks): return None,'pauta %d de %d'%(staff,len(ks))
    out=vs[ks[staff]]; fim=max((x['t']+x['d'] for l in vs.values() for x in l if 't' in x and 'd' in x),default=None)
    ln=line_from(out,lambda v:str(v)); ms=measures([a for a,b in ln],e.ctl)
    return ms,dict(n=len(ks),nn=[sum(1 for x in vs[k] if x['p']) for k in ks])
def chave(v):
    """cada pauta do conjunto vira uma chave: o caminho ate a primeira divisao simultanea"""
    s=str(v); m=re.match(r'^\(\((\d+),\)',s); 
    return s if not m else m[1]
if __name__=='__main__':
    f=R+sys.argv[1]; ms,i=tira(f,int(sys.argv[2]) if len(sys.argv)>2 else 0); print(i)
    if ms:
        bad=[k+1 for k,m in enumerate(ms[:-1]) if sum(x['len'] for x in m['ev'])!=m['L']]; print(len(ms),'compassos, ruins',bad[:12]); print(to_abc(ms)[:1500])
