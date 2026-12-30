"""para conferir o importador de MIDI: o que o .ly diz sobre o comeco de cada peca"""
import json,sys
from multiprocessing import Pool
from cel import *
r=[x for x in json.load(open('/tmp/cel.json')) if not x.get('fora') and x['ruins']==0]
def um(x):
    try: ms,i=tira(R+x['f'],0)
    except Exception: return None
    tot=sum(float(y['len']) for y in ms[0]['ev'])*4; cheio=ms[0]['ts'][0]*4/ms[0]['ts'][1]; l=[]; t=0
    for k,m in enumerate(ms):
        if k and (m.get('rs') or m.get('volta')): break
        for e in m['ev']:
            if e['p']: l.append([round(t,4),max(midi(q) for q in e['p']),round(float(e['len'])*4,4),1 if e.get('tie') else 0])
            t+=float(e['len'])*4
        if m.get('re'): break
    return dict(f=x['f'],pk=round(tot,4) if tot<cheio-0.01 else 0,ts=list(ms[0]['ts']),k=ms[0]['key'],l=l)
if __name__=='__main__':
    with Pool(2) as p: v=[y for y in p.map(um,r,chunksize=8) if y]
    json.dump(v,open('/tmp/verd.json','w')); print(len(v), sum(1 for y in v if y['pk']))
