"""Modelo comum de compassos + escrita em ABC."""
from fractions import Fraction as F
import re
MAJ=[0,2,4,5,7,9,11]
def midi(p): return 60+MAJ[p[0]]+p[1]+12*p[2]   # oitava 0 = c' (do central)

def pick_voice(ev, want=None):
    """escolhe a voz principal; junta eventos das vozes filhas. want: funcao(voz)->bool"""
    vs={}
    for e in ev.out: vs.setdefault(e['v'],[]).append(e)
    return vs

def line_from(out, key):
    """linha monofonica: percorre o tempo; em caso de sobreposicao usa a voz de menor prioridade 'key(v)'.
    Notas de outras vozes que comecam junto e duram >= sao somadas como acorde."""
    out=[e for e in out if e['k']!='s']
    byt={}
    for e in out: byt.setdefault(e['t'],[]).append(e)
    ts=sorted(byt); res=[]; cur=F(-1)
    for t in ts:
        if t<cur: continue
        c=sorted(byt[t],key=lambda e:(0 if e['p'] else 1,key(e['v'])))
        m=c[0]
        res.append((m,[x for x in c[1:] if x['p']]))
        cur=t+m['len']
    return res

def measures(evs, ctl, end=None):
    """evs: lista de eventos de uma linha, sem sobreposicao. ctl: controles. devolve compassos."""
    evs=sorted(evs,key=lambda e:e['t'])
    if not evs: return []
    T=max(e['t']+e['len'] for e in evs)
    c=sorted(ctl,key=lambda x:x[0])
    ts=(4,4); cuts=[]  # limites de compasso
    changes={}
    for x in c: changes.setdefault(x[0],[]).append(x)
    times=sorted(set(x[0] for x in c if x[1] in('time','partial')))
    t=F(0); pos=0; bounds=[F(0)]; mts=[]
    import bisect
    tm=[(x[0],(x[2],x[3])) for x in c if x[1]=='time']; pt=[(x[0],x[2]) for x in c if x[1]=='partial']
    def ts_at(t):
        r=(4,4)
        for a,b in tm:
            if a<=t: r=b
        return r
    guard=0
    while t<T and guard<5000:
        guard+=1
        r=ts_at(t); L=F(r[0],r[1])
        p=[b for a,b in pt if a==t]
        if p: L=p[-1]
        # partial no meio do compasso
        mid=[(a,b) for a,b in pt if t<a<t+L]
        if mid: L=mid[0][0]-t
        # mudanca de compasso no meio
        mt=[a for a,b in tm if t<a<t+L]
        if mt: L=mt[0]-t
        mts.append((t,L,r)); t+=L
    ms=[]
    i=0
    keys=[(x[0],x[2],x[3]) for x in c if x[1]=='key']
    lastkey=None; lastts=None
    for (t,L,r) in mts:
        m={'t':t,'L':L,'ts':r,'ev':[]}
        ks=[k for k in keys if k[0]<=t]
        m['key']=ks[-1][1] if ks else 0; m['mode']=ks[-1][2] if ks else 'major'
        ms.append(m)
    starts=[m['t'] for m in ms]
    for e in evs:
        j=bisect.bisect_right(starts,e['t'])-1
        if not e['p'] and e['t']+e['len']>ms[j]['t']+ms[j]['L']:
            # pausa que atravessa barras: reparte
            t0=e['t']; fim=e['t']+e['len']
            while t0<fim and j<len(ms):
                d=min(fim,ms[j]['t']+ms[j]['L'])-t0
                x=dict(e); x['t']=t0; x['len']=d; x.pop('tup',None); ms[j]['ev'].append(x); t0+=d; j+=1
            continue
        ms[j]['ev'].append(e)
    for x in c:
        j=bisect.bisect_right(starts,x[0])-1
        if j<0: continue
        k=x[1]; at=(j<len(ms) and starts[j]==x[0])
        if k=='rs' and at: ms[j]['rs']=1
        elif k=='re':
            jj=j-1 if at else j
            if jj>=0: ms[jj]['re']=1
        elif k=='bar':
            jj=j-1 if at else j
            if jj>=0 and x[2] in('||','|.','.|:',':|.',':|.|:','|:',':|','.||.',':|:','..','|.|:',':|][|:') :
                if x[2] in('||','.||.'): ms[jj]['dbl']=1
                if x[2] in(':|.',':|',':|.|:',':|:',':|][|:'): ms[jj]['re']=1
                if x[2] in('.|:','|:',':|.|:',':|:','|.|:',':|][|:') and jj+1<len(ms): ms[jj+1]['rs']=1
        elif k=='volta' and at: ms[j]['volta']=x[2]
        elif k=='mark' and x[2]:
            if at or j==0: ms[j]['mark']=x[2]
            else: ms[j]['mark']=x[2]
        elif k=='tempo':
            ms[j].setdefault('tempo',(x[2],x[3],x[4]))
    return ms

NOTE='CDEFGAB'
def keyacc(f):
    a=[0]*7
    if f>0:
        for i in range(min(f,7)): a[[3,0,4,1,5,2,6][i]]=1
    if f<0:
        for i in range(min(-f,7)): a[[6,2,5,1,4,0,3][i]]=-1
    return a
KN={0:'C',1:'G',2:'D',3:'A',4:'E',5:'B',6:'F#',7:'C#',-1:'F',-2:'Bb',-3:'Eb',-4:'Ab',-5:'Db',-6:'Gb',-7:'Cb'}
KM={0:'Am',1:'Em',2:'Bm',3:'F#m',4:'C#m',5:'G#m',6:'D#m',7:'A#m',-1:'Dm',-2:'Gm',-3:'Cm',-4:'Fm',-5:'Bbm',-6:'Ebm',-7:'Abm'}
def kname(f,mode): return (KM if mode in('minor','aeolian') else KN)[max(-7,min(7,f))]
def abclen(x):
    """x em unidades de L"""
    x=F(x)
    if x==1: return ''
    if x.denominator==1: return str(x.numerator)
    if x.numerator==1 and x.denominator==2: return '/'
    return ('' if x.numerator==1 else str(x.numerator))+'/'+str(x.denominator)
def pabc(p,st,force=False):
    s,a,o=p; k=(s,o); cur=st.get(k,st['key'][s]); r=''
    if a!=cur or force:
        r={0:'=',1:'^',2:'^^',-1:'_',-2:'__'}[a]; st[k]=a
    if o>=1: r+=NOTE[s].lower()+"'"*(o-1)
    else: r+=NOTE[s]+','*(-o)
    return r
def to_abc(ms, L=F(1,16)):
    """compassos -> corpo ABC"""
    out=[]; key=ms[0]['key'] if ms else 0; ts=ms[0]['ts'] if ms else (4,4)
    line=[]; tied={}; auto=10**6
    for m in ms:
        # quialteras sem marca no original: agrupa ate a soma voltar a ser binaria
        ab=None; ac=F(0)
        for e in m['ev']:
            if not e.get('tup') and e['len'].denominator%3==0:
                if ab is None: auto+=1; ab=auto; ac=F(0)
                e['tup']=(ab,F(2,3)); ac+=e['len']
                if ac.denominator%3: ab=None
            else: ab=None
    for i,m in enumerate(ms):
        s=''
        if m.get('rs'): s+='|:' if i else '|:'
        if m.get('volta'): s+='[%d '%m['volta']
        if i and m['key']!=key: s+='[K:%s]'%kname(m['key'],m['mode'])
        if i and m['ts']!=ts: s+='[M:%d/%d]'%m['ts']
        key=m['key']; ts=m['ts']
        if i and m.get('q'): s+='[Q:"%s" 1/4=%d]'%(re.sub(r'["\\]','',m['q'][0]),m['q'][1])
        if m.get('mark'): s+='"^%s"'%re.sub(r'["\\]','',m['mark'])[:24]
        st={'key':keyacc(key)}
        ev=m['ev']; j=0; toks=[]
        while j<len(ev):
            e=ev[j]
            if e.get('tup'):
                g=[e]; jj=j+1
                while jj<len(ev) and ev[jj].get('tup') and ev[jj]['tup'][0]==e['tup'][0]: g.append(ev[jj]); jj+=1
                f=e['tup'][1];
                tot=sum(x['len'] for x in g);
                p=f.denominator; q=f.numerator; r=len(g)
                # normaliza 2/3 -> (3:2
                if not(p==3 and q==2 and r==3): toks.append('(%d:%d:%d'%(p,q,r))
                else: toks.append('(3')
                for x in g: toks.append(evabc(x,st,L,f))
                j=jj
            else:
                toks.append(evabc(e,st,L,F(1))); j+=1
        s+=' '.join(toks)
        if m.get('re'): s+=':|'
        elif m.get('dbl'): s+='||'
        elif i==len(ms)-1: s+='|]'
        else: s+='|'
        out.append(s)
    # quebra em linhas de ~4 compassos
    return '\n'.join(''.join(out[i:i+4]) for i in range(0,len(out),4)).replace('||:','|:').replace(':||:','::')
ART={'.':'.','>':'!>!','-':'!tenuto!','^':'!^!','!':'!wedge!','trill':'T','prall':'P','mordent':'M','turn':'!turn!','fermata':'H','v':'v','u':'u','open':'!0!','harm':'!open!','+':''}
def evabc(e,st,L,f):
    n=e['len']/f/L
    if not e['p']: return ('H' if 'fermata' in e.get('art',[]) else '')+'z'+abclen(n)
    s=''
    s+='('*e.get('ss',0)
    if e.get('gr'):
        s+='{'+''.join(pabc(sorted(g['p'],key=midi)[-1],st)+abclen(F(g['len'])/F(1,8)) for g in e['gr'])+'}'
    fg=e.get('fing',[])
    seen=set()
    for a in e.get('art',[]):
        if a in seen: continue
        seen.add(a); s+=ART.get(a,'')
    for x in fg[-1:]:
        if 0<=x<=4: s+='!%d!'%x
    ps=sorted(e['p'],key=midi)
    if len(ps)>1: s+='['+''.join(pabc(p,st) for p in ps)+']'
    else: s+=pabc(ps[0],st)
    s+=abclen(n)
    if e.get('tie'): s+='-'
    s+=')'*e.get('se',0)
    return s
def flat(ms):
    """sequencia (midi do topo, duracao) para comparar fontes"""
    r=[]
    for m in ms:
        for e in m['ev']:
            if e['p']: r.append((max(midi(p) for p in e['p']),F(e['len'])))
    return r
