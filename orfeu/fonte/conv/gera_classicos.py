import sys,re,os,json,collections
from fractions import Fraction as F
from lyparse import *; from model import *
from classicos import CL,M
IDX={x['p'][4:]:x for x in json.load(open('/tmp/mut.json'))}
def lic(f):
    x=IDX.get(f)
    if x and x['l']: return x['l']
    d=os.path.dirname(f)
    while d and '/' in d:
        for k,x in IDX.items():
            if k.startswith(d+'/') and x['l']: return x['l']
        d=os.path.dirname(d)
    return ''
def cab(f):
    x=IDX.get(f); return x
cache={}
def carrega(f):
    if f not in cache:
        if len(cache)>6: cache.clear()
        b=f.split('/')[-1]
        if b in PATCH:
            t=texto(f)
            for a,z in PATCH[b]: assert a in t,a; t=t.replace(a,z)
            n='/tmp/patch_'+b; open(n,'w').write(t); cache[f]=load(n)
        else: cache[f]=load(M+f)
    return cache[f]
PATCH={'CanonInD.ly':[('cis4.) a( g2)','cis4.) a8( g2)'),('cis8( b a4 cis2.)','cis8( b a4 cis2)')]}
def texto(f): return open(M+f,encoding='utf-8',errors='replace').read()
def solto(f):
    """arquivo que e so um pedaco de musica: junta com o bloco global do movimento"""
    d=os.path.dirname(f); mu=texto(d+'/music.ily') if os.path.exists(M+d+'/music.ily') else ''
    g=re.search(r'global\s*=\s*\{([^}]*)\}',mu); defs=''
    s='Musica = { %s %s }\n'%(g[1] if g else '',texto(f))
    p=P(s,M+d); p.novo=True; p.tocou=True; p.toplevel(); p.antigo=False; return p
def faz(c,ver=True):
    f,si,vr,ti,co,cat,al,op=c
    if si=='arq':
        g=op['arq2'] if os.path.exists(M+op['arq2']) else f
        p=carrega(f); node=None
        cand=[v for k,v in p.vars.items() if v and v[0]!='str']
        p2=carrega(op['arq2'])
        sc=(p2.scores or p2.top)
        if not sc: 
            sc=[max(cand,key=lambda v:len(rodar(p,v).out))] if cand else []; q=p
        else: q=p2
        if not sc: return None,'sem musica'
        node=sc[0]
    else:
        p=q=carrega(f) if si!='@@' else solto(f)
        if si=='@@': node=p.vars.get('Musica')
        elif isinstance(si,str) and si[0]=='@':
            node=p.vars.get(si[1:])
        elif isinstance(si,str) and si.startswith('top'):
            node=p.top[int(si[3:])] if len(p.top)>int(si[3:]) else None
        else:
            L=p.scores or p.top; node=L[si] if si<len(L) else None
    if node is None: return None,'sem score'
    e=rodar(q,node)
    out=e.out
    if vr=='0': vr=r'^\(\(0'
    if vr:
        o2=[x for x in out if re.search(vr,str(x['v']))]
        if not o2: return None,'voz nao achada '+str(sorted(set(str(x['v']) for x in out))[:4])
        out=o2
    elif op.get('sat'):
        # coral: fica so com a primeira voz com notas
        vs=collections.OrderedDict()
        for x in out: vs.setdefault(x['v'],[]).append(x)
        best=[v for v,l in vs.items() if sum(1 for x in l if x['p'])>=8]
        if best:
            b=best[0]; out=[x for x in out if x['v'][:len(b)]==b or x['v']==b]
    ln=line_from(out,lambda v:str(v))
    if cat in('bach','concerto') :
        for a,b in ln:
            for x in b:
                for q_ in x['p']:
                    if a['p'] and len(a['p'])<4 and midi(q_) not in [midi(z) for z in a['p']] and abs(midi(q_)-midi(a['p'][0]))<30: a['p']=a['p']+[q_]
                if x.get('fing') and not a.get('fing'): a['fing']=x['fing']
    ms=measures([a for a,b in ln],e.ctl)
    if op.get('sat') or op.get('topo') :
        for m in ms:
            for x in m['ev']:
                if len(x['p'])>1: x['p']=[max(x['p'],key=midi)]; 
    return ms,None
def rodar(p,node):
    e=Ev(p); e.run(node); return e
if __name__=='__main__':
    filt=sys.argv[1] if len(sys.argv)>1 else ''
    res=[]
    for c in CL:
        if filt and filt not in c[0] and filt not in c[3]: continue
        try: ms,er=faz(c)
        except Exception as x: ms,er=None,repr(x)[:120]
        if er or not ms: print('XX',c[0].split('/')[-1][:40],c[1],er or 'vazio'); continue
        # apara
        a=0
        while a<len(ms) and not any(x['p'] for x in ms[a]['ev']): a+=1
        b=len(ms)
        while b>a and not any(x['p'] for x in ms[b-1]['ev']): b-=1
        op=c[7]
        if op.get('de'): a=max(a,op['de'])
        if op.get('ate'): b=min(b,op['ate'])
        ms=ms[a:b]
        bad=[i for i,m in enumerate(ms[:-1]) if sum(x['len'] for x in m['ev'])!=m['L']]
        r=[midi(q) for m in ms for x in m['ev'] for q in x['p']]
        n=sum(1 for m in ms for x in m['ev'] if x['p'])
        if n<8: print('XX',c[0].split('/')[-1][:40],c[1],'poucas notas',n); continue
        print('%s %-42s %-3s comp %3d notas %4d ruins %3d %d-%d ts %s k %d | %s | %s'%('!!' if len(bad)>max(2,len(ms)*.06) else 'ok',c[0].split('/')[-1][:42],c[1],len(ms),n,len(bad),min(r),max(r),ms[0]['ts'],ms[0]['key'],' '.join(str(max(midi(q) for q in x['p'])) for m in ms[:4] for x in m['ev'] if x['p'])[:44],lic(c[0])))
        res.append((c,ms,bad))
