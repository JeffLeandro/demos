import json,re,os,glob,collections,sys
from fractions import Fraction as F
from model import *
import mx,cap
from lyparse import dlen
from gera_classicos import CL,faz,lic,IDX
from proprias import P as PROP
OUT=[]
def q(t): return int(round(t)) if t else 0
def cabeca(ms,tempo=None,and_=''):
    m=ms[0]; ts='%d/%d'%m['ts']
    return 'M:%s\nL:1/16\n%sK:%s\n'%(ts,('Q:%s1/4=%d\n'%(('"%s" '%and_.replace('"','')) if and_ else '',q(tempo))) if tempo else ('Q:"%s"\n'%and_.replace('"','') if and_ else ''),kname(m['key'],m['mode']))
def qbpm(z):
    """(texto, figura, numero) do original -> seminimas por minuto"""
    if not isinstance(z,(tuple,list)) or len(z)<3 or not z[1] or not z[2]: return None
    try: d=float(dlen(z[1])) if isinstance(z[1],tuple) else float(z[1]); n=z[2][0] if isinstance(z[2],(tuple,list)) else z[2]; return d*4*float(n)
    except Exception: return None
def andamentos(ms,ini):
    """marca onde o andamento muda no meio da musica"""
    at=ini
    for k,m in enumerate(ms):
        z=m.get('tempo')
        if not k or not isinstance(z,(tuple,list)): continue
        tx=re.sub(r'\s+',' ',str(z[0] or '')).strip(); v=qbpm(z)
        if not v:
            if re.search(r'tempo\s*(i\b|1|primo)|come prima',tx,re.I): v=ini
            elif tx and not re.search(r'rit|rall|poco|pi[uù]|meno|molto|a tempo',tx,re.I): v=bpm(tx)
        if v and 26<=v<=260 and (not at or abs(v-at)>1.5): m['q']=(tx[:24],int(round(v))); at=v
def limpa(ms):
    for m in ms:
        m.pop('tempo',None)
        if m.get('mark'): m['mark']=str(m['mark'])[:20]
    return ms
def poe(id,t,c,cat,al,ms,tempo=None,and_='',g='',lic_='CC0-1.0',src='',met='',n=0,fl='',extra=None):
    if cat!='estudo' and tempo: andamentos(ms,tempo)
    ms=limpa(ms)
    al_=[midi(p) for m in ms for x in m['ev'] for p in x['p']]; tr=0
    if al_ and cat!='estudo' and min(al_)<55:
        up=12*(-(-(55-min(al_))//12))
        if max(al_)+up<=93:
            for m in ms:
                for x in m['ev']:
                    x['p']=[(p[0],p[1],p[2]+up//12) for p in x['p']]
                    for g_ in x.get('gr') or []: g_['p']=[(p[0],p[1],p[2]+up//12) for p in g_['p']]
        else: tr=55-min(al_)
    if al_ and cat in('cancao','brasil') and min(al_)>=67 and max(al_)>88: tr=-12
    b=to_abc(ms)
    notas=sum(1 for m in ms for x in m['ev'] if x['p']); dur=sum(float(sum(x['len'] for x in m['ev'])) for m in ms)
    d=dict(id=id,t=t,c=c,cat=cat,al=al,abc=cabeca(ms,tempo,and_)+b,g=g,lic=lic_,src=src,met=met,n=n,fl=fl,nc=len(ms),nn=notas,dur=round(dur,5),tr=tr)
    if extra: d.update(extra)
    OUT.append(d)
ANDA={'largo':50,'larghetto':60,'lento':54,'adagio':58,'grave':46,'andante':72,'andantino':80,'moderato':96,'allegretto':108,'allegro':126,'vivace':144,'presto':168,'maestoso':84}
def bpm(txt):
    t=(txt or '').lower()
    if 'allegro' in t and ('moderato' in t or 'non troppo' in t or 'ma non' in t): return 108
    if 'andante' in t and 'adagio' in t: return 66
    for k in ('larghetto','andantino','allegretto','largo','lento','adagio','grave','andante','vivace','presto','allegro','moderato','maestoso'):
        if k in t: return ANDA[k]
    return None
# ---- 1. escritas a mao
for id,t,c,cat,al,abc in PROP:
    OUT.append(dict(id='p_'+id,t=t,c=c,cat=cat,al=al,abc=abc,g='',lic='dominio publico',src='app',met='',n=0,fl='',nc=0,nn=0,dur=0))
# ---- 2. classicos (Mutopia)
pol=0; fora=[]
NOTEMPO={'Largo':50,'Adagio':58}
for i,c in enumerate(CL):
    f,si,vr,ti,co,cat,al,op=c
    try: ms,er=faz(c)
    except Exception as x: ms,er=None,repr(x)
    if er or not ms: fora.append((ti,er)); continue
    a=0
    while a<len(ms) and not any(x['p'] for x in ms[a]['ev']): a+=1
    b=len(ms)
    while b>a and not any(x['p'] for x in ms[b-1]['ev']): b-=1
    if op.get('de'): a=max(a,op['de'])
    if op.get('ate'): b=min(b,op['ate'])
    ms=ms[a:b]
    if op.get('topo') or op.get('sat'):
        for m in ms:
            for x in m['ev']:
                if len(x['p'])>1: x['p']=[max(x['p'],key=midi)]
    bad=[k for k,m in enumerate(ms[:-1]) if sum(x['len'] for x in m['ev'])!=m['L']]
    n=sum(1 for m in ms for x in m['ev'] if x['p'])
    if n<8 or len(bad)>max(4,len(ms)*.06): fora.append((ti,'ruins %d de %d'%(len(bad),len(ms)))); continue
    # comprime pausas longas
    ms=mx.trim([dict(m,ev=m['ev'] or [{'p':[],'len':m['L'],'art':[]}]) for m in ms])
    tp=None; an=''
    for m in ms[:2]:
        if m.get('tempo'):
            z=m['tempo']; an=z[0] or ''
            tp=qbpm(z) or tp
    if not tp: tp=bpm(an) or bpm(ti)
    if ti=='@polska':
        pol+=1; x=IDX.get(f) or {}; ti='Dança sueca nº %d'%pol
        if not tp or tp>170 or tp<60: tp=108
    poe('m%d'%i,ti,co,cat,al,ms,tp if tp and 30<=tp<=220 else None,an[:30],lic_=lic(f),src='mutopia')
print('classicos',len(OUT),'fora',fora)
# ---- 2b. melodias da colecao cellist (cordas), escolhidas a mao
from cel_faz import CEL,converte
nc=0
for c in CEL:
    r,er=converte(c)
    if er: print('XX',c[3],er); continue
    ms,bad,_=r; tp=None; an=''
    if bad: print('ruins',c[3],bad)
    for m in ms[:2]:
        if m.get('tempo'):
            z=m['tempo']; an=str(z[0] or '').strip()
            tp=qbpm(z) or tp
            break
    if not tp: tp=bpm(an) or bpm(c[4])
    poe('c_'+c[3],c[4],c[5],c[6],c[7],ms,tp if tp and 26<=tp<=230 else None,an[:30],lic_='livre',src='cellist'); nc+=1
print('cellist',nc)
# ---- 3. cancoes (OpenScore Lieder)
sys.path.insert(0,'.')
from apelidos import AP
B='/home/claude/fontes/lied/Lieder-main/scores/'
MODO=json.load(open('/home/claude/conv/modo.json'))
nl=0; pul=collections.Counter()
for f in sorted(glob.glob(B+'*/*/*/lc*.mxl')):
    co,se,ti=f[len(B):].split('/')[:3]
    r=mx.root(f); ps=mx.parts(r); ms,tempo,words=mx.read(ps[0][1])
    for z in MODO.get(re.search(r'lc(\d+)',f)[1],[]):
        for m in ms[z[0]:z[1]+1]: m['mode']='minor' if z[2] else 'major'
    ms=mx.trim(ms); n=sum(1 for m in ms for x in m['ev'] if x['p'])
    if n<16 or len(ms)<4: pul['curta']+=1; continue
    u=co.split(',_'); cc=(u[1]+' '+u[0]) if len(u)>1 else co; cc=cc.replace('_',' ')
    mm=re.match(r'^(\d+)[a-z]?_(.*)$',ti); num=int(mm[1]) if mm else 0; t=(mm[2] if mm else ti).replace('_',' ')
    g='' if se=='_' else se.replace('_',' ')
    al=AP.get((u[0].replace('_',' '),t.split(',')[0].strip()),'') 
    if not al:
        for (k1,k2),v in AP.items():
            if k1==u[0].replace('_',' ') and t.startswith(k2): al=v
    cat='brasil' if 'Gonzaga' in co else 'cancao'
    for m in ms: m['mode']='minor' if m['mode'] in('minor',) else 'major'
    w=[x for x in words if x and len(x)<28][:1]
    poe('l'+re.search(r'lc(\d+)',f)[1],t,cc,cat,al,ms,tempo if tempo and 28<=tempo<=220 else None,w[0] if w else '',g=g,src='openscore',n=num); nl+=1
print('cancoes',nl,pul)
# ---- 4. metodos
K='/home/claude/fontes/x_Kallimacheia/Kallimacheia-main/library/'
from lyparse import load,Ev
def kal(pat,met,c,g):
    k=0
    for f in sorted(glob.glob(K+pat)):
        num=int(re.match(r'(\d+)',os.path.basename(os.path.dirname(f)))[1])
        p=load(f); scs=p.scores or p.top; allm=[]
        for sc in scs:
            e=Ev(p); e.run(sc); ln=line_from(e.out,lambda v:str(v)); ms=measures([a for a,b in ln],e.ctl)
            if allm and ms: allm[-1]['dbl']=1
            allm+=ms
        ms=allm; bad=[i for i,m in enumerate(ms) if sum(x['len'] for x in m['ev'])!=m['L']]
        an='';tp=None
        for m in ms[:1]:
            if m.get('tempo'):
                z=m['tempo']; an=z[0] or ''
                tp=qbpm(z) or tp
        h=p.header; tt=str(h.get('title') or h.get('piece') or '')
        poe('%s%d'%(met,num),'nº %d'%num,c,'estudo','',ms,tp or bpm(an),an[:30],g=g,src='kallimacheia',met=met,n=num,fl='ruim' if len(bad)>3 else '',extra={'tt':tt[:60]}); k+=1
    print(met,k)
kal('w/wohlfahrt-franz/etudes/*/[0-9]*/*.ly','wohl','Franz Wohlfahrt','60 Estudos op. 45')
kal('s/schradieck-henry/etudes/*/[0-9]*/*.ly','schr','Henry Schradieck','Escola de Técnica do Violino, livro 1')
kal('s/sevcik-otakar/etudes/*/[0-9]*/*.ly','sev','Otakar Ševčík','Escola de Técnica op. 1, livro 1')
LICB={'kayser':('CC-BY-SA-4.0','buttgenbach'),'sitt':('CC0-1.0','caprice'),'mazas':('CC0-1.0','caprice'),'kreutzer':('dominio publico','caprice'),'dont':('dominio publico','caprice'),'polo':('dominio publico','caprice')}
TIT={'kreutzer':('Rodolphe Kreutzer','42 Estudos','kreu'),'kayser':('H. E. Kayser','36 Estudos op. 20','kays'),'mazas':('J. F. Mazas','Estudos op. 36','maz'),'dont':('Jakob Dont','24 Exercícios op. 37','dont'),'sitt':('Hans Sitt','100 Estudos op. 32','sitt'),'polo':('Enrico Polo','30 Estudos de cordas duplas','polo')}
for b,(c,g,met) in TIT.items():
    k=0
    for e in cap.book(b):
        ms,unk=cap.conv(e)
        for s in e.get('slurs') or []:
            try:
                b1,e1,b2,e2=s; ms[b1]['ev'][e1]['ss']=ms[b1]['ev'][e1].get('ss',0)+1; ms[b2]['ev'][e2]['se']=ms[b2]['ev'][e2].get('se',0)+1
            except (IndexError,ValueError): pass
        m=re.search(r'No\. (\d+)',e['workTitle']); num=int(m[1]) if m else 0
        pt=re.search(r'_p(\d+)$',e['id']); parte=int(pt[1]) if pt else 0
        l,s=LICB[b]
        if b=='sitt' and 'CC BY-SA' in e['sourceAttribution']: l='CC-BY-SA-2.5'
        poe('%s%d%s'%(met,num,('p%d'%parte) if parte else ('' if not any(o['id']=='%s%d'%(met,num) for o in OUT) else 'b')),'nº %d%s'%(num,(' (parte %d)'%parte) if parte else ''),c,'estudo','',ms,e.get('tempoBpm'),(e.get('tempoMarking') or '')[:30],g=g,lic_=l,src=s,met=met,n=num,fl='uma',extra={'dif':e.get('difficulty'),'sk':e.get('skill'),'ini':e.get('startBarNumber')}); k+=1
    print(met,k)
ids=collections.Counter(o['id'] for o in OUT); print('repetidos',[k for k,v in ids.items() if v>1][:10])
json.dump(OUT,open('/home/claude/conv/bruto.json','w'),ensure_ascii=False)
print(len(OUT),sum(len(o['abc']) for o in OUT))
