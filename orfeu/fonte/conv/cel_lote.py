import os,re,json,sys,glob
from multiprocessing import Pool
from cel import *
def lista():
    l=[]
    for d,_,fs in os.walk(R):
        rel=d[len(R):]
        top=rel.split('/')[0]
        if not (top.startswith('Vl') and not top.startswith('Vlc') and not top.startswith('Vla')) and top!='Orchestra' and not re.match(r'^(Fl|Ob|Klar|Git|Sax), Vl\b(?!c|a)',top): continue
        for f in fs:
            if not f.endswith('.ly'): continue
            t=open(d+'/'+f,encoding='utf-8',errors='replace').read()
            if '\\header' in t and '\\score' in t: l.append((rel+'/'+f,cabeca(t)))
    return l
def um(a):
    rel,h=a; o=dict(f=rel,t=h.get('title',''),c=h.get('composer',''),a=h.get('arranger',''),op=h.get('opus',''),sub=h.get('subtitle',''),por=h.get('enteredby',''))
    o['m']=morte(o['c'])
    if not (o['m'] and o['m']<=1955) and not re.search(r'trad|volks|anon|unbek|folk|^\(?aus |irisch|schott|scottish|gälisch|gaelic|englisch|english|irish|russisch|schwed|norweg|jhd|century|^$|Bach|Händel|Handel|Mozart|Beethoven|Haydn|Schubert|Schumann|Mendelssohn|Pachelbel|Purcell|Charpentier|Rameau|Praetorius|Joplin|Caldara|Dowland|Sousa|Skrjabin|Vivaldi|Corelli|Telemann|Delibes|Tschaik|Brahms|Chopin|Satie|Debussy|Fauré|Grieg|Dvo|Eyck|Lully|Couperin|Puccini|Verdi|Bizet|Offenbach|Strau',o['c'],re.I): o['fora']='autor'; return o
    try:
        ms,i=tira(R+rel,0)
        if not ms: o['fora']=str(i); return o
        a=0
        while a<len(ms) and not any(x['p'] for x in ms[a]['ev']): a+=1
        b=len(ms)
        while b>a and not any(x['p'] for x in ms[b-1]['ev']): b-=1
        o['ini']=a; ms=ms[a:b]
        o['nn']=i['nn']; o['nc']=len(ms); o['ruins']=sum(1 for m in ms[:-1] if sum(x['len'] for x in m['ev'])!=m['L'])
        n=[max(midi(q) for q in x['p']) for m in ms for x in m['ev'] if x['p']]; o['n']=len(n); o['lo']=min(midi(q) for m in ms for x in m['ev'] for q in x['p']); o['hi']=max(n)
        tot=sum(float(x['len']) for m in ms for x in m['ev']); pz=sum(float(x['len']) for m in ms for x in m['ev'] if not x['p']); o['pausa']=round(pz/max(tot,.001),2); o['dur']=round(tot,1)
        o['ts']='%d/%d'%ms[0]['ts']; o['k']=kname(ms[0]['key'],ms[0]['mode']); o['tempo']=[str(ms[0].get('tempo'))[:40],str(ms[0].get('mark'))[:40]]
    except Tempo: o['fora']='tempo'
    except Exception as x: o['fora']='erro '+repr(x)[:90]
    return o
if __name__=='__main__':
    L=lista(); print(len(L),'arquivos')
    with Pool(8) as p: res=p.map(um,L,chunksize=4)
    json.dump(res,open('/tmp/cel.json','w'),ensure_ascii=False)
    import collections
    print(collections.Counter((r.get('fora') or 'ok').split(' ')[0] for r in res)); ok=[r for r in res if not r.get('fora')]; print('ok',len(ok),'sem compasso ruim',sum(1 for r in ok if r['ruins']==0))
    print(collections.Counter(r['fora'] for r in res if r.get('fora','').startswith('erro')).most_common(12))
