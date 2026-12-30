"""livros JSON do caprice-studio -> modelo de compassos"""
import json,re
from fractions import Fraction as F
STP={'c':0,'d':1,'e':2,'f':3,'g':4,'a':5,'b':6}
KF={'C':0,'G':1,'D':2,'A':3,'E':4,'B':5,'F#':6,'C#':7,'F':-1,'Bb':-2,'Eb':-3,'Ab':-4,'Db':-5,'Gb':-6,'Am':0,'Em':1,'Bm':2,'F#m':3,'C#m':4,'G#m':5,'Dm':-1,'Gm':-2,'Cm':-3,'Fm':-4,'Bbm':-5,'Ebm':-6}
B='/home/claude/fontes/x_caprice-studio/caprice-studio-main/public/repertoire/books/'
def book(b): return json.load(open(B+b+'.json'))['excerpts']
def pit(s):
    m=re.match(r'^([a-g])(#{1,2}|b{1,2}|n)?/(\d)$',s)
    if not m: raise ValueError(s)
    return (STP[m[1]],{None:0,'n':0,'#':1,'##':2,'b':-1,'bb':-2}[m[2]],int(m[3])-4)
def typ(d):
    """duracao em semicolcheias -> (base,pontos) ou None"""
    d=F(d)
    for b in(1,2,4,8,16,32,64):
        u=F(16,b)
        if d==u: return (b,0)
        if d==u*F(3,2): return (b,1)
        if d==u*F(7,4): return (b,2)
    return None
def conv(e):
    ts=(e['timeSignature']['beats'],e['timeSignature']['beatValue']); L=F(ts[0],ts[1]); ms=[]
    unk=set()
    for bi,b in enumerate(e['bars']):
        m={'L':L,'ts':ts,'key':KF[e['keySignature']],'mode':'minor' if e['keySignature'].endswith('m') else 'major','ev':[]}
        for tk in b.split():
            q=tk
            fing=re.findall(r'@(\d)',q)
            mm=re.match(r'^(R|[^:]+):([\d.]+)(?:/(\d+))?',q)
            if not mm: unk.add(tk); continue
            d=F(mm[2]); 
            body=mm[1]
            if body=='R': m['ev'].append({'p':[],'len':d/16,'art':[]}); continue
            try: ps=[pit(x) for x in body.split('+')]
            except ValueError: unk.add(tk); continue
            ev={'p':ps,'len':d/16,'art':[]}
            if fing: ev['fing']=[int(fing[-1])]
            ev['tok']=tk; m['ev'].append(ev)
        ms.append(m)
    return ms,unk
if __name__=='__main__':
    import collections
    c=collections.Counter()
    for b in ['kreutzer','wohlfahrt','kayser','sitt','mazas','dont','polo','schradieck','paganini','bach']:
        n=bad=0; un=collections.Counter()
        for e in book(b):
            ms,u=conv(e); 
            for x in u: un[re.sub(r'[a-g][#bn]*/\d','P',x)]+=1
            for m in ms:
                n+=1; s=sum(x['len'] for x in m['ev'])
                if s!=m['L']: bad+=1
        print(b,'compassos',n,'com soma diferente',bad,un.most_common(6))
    sl=[e for e in book('wohlfahrt') if e.get('slurs')][0]; print(sl['id'],sl['slurs'][:6],sl['bars'][:2])
    print(set(re.sub(r'[a-g][#bn]*/\d','P',t) for b in ['kreutzer','wohlfahrt','kayser','mazas','dont'] for e in book(b) for x in e['bars'] for t in x.split() if not re.match(r'^[a-gR#bn/\d+]+:\d+(@\d)?$',t)))
