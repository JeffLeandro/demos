"""MusicXML (.mxl) -> modelo de compassos, primeira pauta/voz"""
import zipfile, xml.etree.ElementTree as ET, re
from fractions import Fraction as F
from model import *
STP={'C':0,'D':1,'E':2,'F':3,'G':4,'A':5,'B':6}
TY={'whole':1,'half':2,'quarter':4,'eighth':8,'16th':16,'32nd':32,'64th':64,'128th':128,'breve':F(1,2)}
def root(path):
    z=zipfile.ZipFile(path)
    n=[x for x in z.namelist() if x.endswith(('.xml','.musicxml')) and not x.startswith('META')]
    return ET.fromstring(z.read(n[0]))
def parts(r):
    pl={p.get('id'):(p.findtext('part-name') or '').strip() for p in r.iter('score-part')}
    return [(pl.get(p.get('id'),''),p) for p in r.findall('part')]
def read(part, staff=None):
    div=1; key=0; mode='major'; ts=(4,4); ms=[]; tupid=0; tup=None; tempo=None; words=[]
    volta=None
    for me in part.findall('measure'):
        m={'ev':[],'key':key,'mode':mode,'ts':ts}
        pos=F(0); mx=F(0); voice1=None; gr=[]; last=None
        for x in me:
            t=x.tag
            if t=='attributes':
                d=x.findtext('divisions'); div=int(d) if d else div
                k=x.find('key')
                if k is not None and k.findtext('fifths') is not None: 
                    key=int(k.findtext('fifths')); mode=k.findtext('mode') or 'major'; m['key']=key; m['mode']=mode
                ti=x.find('time')
                if ti is not None and ti.findtext('beats'):
                    b=ti.findtext('beats'); b=sum(int(q) for q in b.split('+')); ts=(b,int(ti.findtext('beat-type'))); m['ts']=ts
            elif t=='backup': pos-=F(int(x.findtext('duration')),div*4)
            elif t=='forward': pos+=F(int(x.findtext('duration')),div*4)
            elif t=='direction':
                s=x.find('sound'); 
                if s is not None and s.get('tempo') and tempo is None: tempo=float(s.get('tempo'))
                for w in x.iter('words'):
                    if w.text and len(words)<3 and not ms: words.append(w.text.strip())
            elif t=='barline':
                rp=x.find('repeat'); en=x.find('ending')
                if rp is not None: m['rs' if rp.get('direction')=='forward' else 're']=1
                if en is not None and en.get('type')=='start': 
                    try: m['volta']=int(re.findall(r'\d+',en.get('number') or '1')[0])
                    except Exception: pass
                bs=x.findtext('bar-style')
                if bs in('light-light',): m['dbl']=1
            elif t=='note':
                v=x.findtext('voice') or '1'; st=x.findtext('staff')
                g=x.find('grace') is not None; ch=x.find('chord') is not None
                dur=F(int(x.findtext('duration') or 0),div*4)
                if staff and st and st!=staff:
                    if not g and not ch: pos+=dur
                    continue
                if voice1 is None: voice1=v
                if v!=voice1:
                    if not g and not ch: pos+=dur
                    continue
                p=x.find('pitch'); pi=None
                if p is not None: pi=(STP[p.findtext('step')],int(float(p.findtext('alter') or 0)),int(p.findtext('octave'))-4)
                if x.get('print-object')=='no' and p is None:
                    pos+=dur; continue
                if ch and last is not None:
                    if pi: last['p'].append(pi)
                    continue
                if x.find('cue') is not None: 
                    if not g: pos+=dur
                    continue
                if g:
                    if pi: gr.append({'p':[pi],'len':F(1,TY.get(x.findtext('type') or 'eighth',8))})
                    continue
                e={'p':[pi] if pi else [],'len':dur,'art':[],'pos':pos}
                ty=x.findtext('type'); dots=len(x.findall('dot'))
                tm=x.find('time-modification')
                nt=x.findall('notations'); 
                if tm is not None and dur:
                    f=F(int(tm.findtext('normal-notes')),int(tm.findtext('actual-notes')))
                    start=any(q.get('type')=='start' for n in nt for q in n.findall('tuplet'))
                    stop=any(q.get('type')=='stop' for n in nt for q in n.findall('tuplet'))
                    if start or tup is None or tup[1]!=f: tupid+=1; tup=(tupid,f)
                    e['tup']=tup
                    if stop: tup=None
                else: tup=None
                if any(q.get('type')=='start' for q in x.findall('tie')): e['tie']=1
                for n in nt:
                    for q in n.findall('slur'):
                        if q.get('type')=='start': e['ss']=e.get('ss',0)+1
                        elif q.get('type')=='stop': e['se']=e.get('se',0)+1
                    if n.find('fermata') is not None: e['art'].append('fermata')
                    a=n.find('articulations')
                    if a is not None:
                        for q in a:
                            c={'staccato':'.','accent':'>','tenuto':'-','strong-accent':'^','staccatissimo':'!'}.get(q.tag)
                            if c: e['art'].append(c)
                    o=n.find('ornaments')
                    if o is not None:
                        for q in o:
                            c={'trill-mark':'trill','turn':'turn','mordent':'mordent','inverted-mordent':'prall'}.get(q.tag)
                            if c: e['art'].append(c)
                if gr: e['gr']=gr; gr=[]
                m['ev'].append(e); last=e; pos+=dur; mx=max(mx,pos)
        m['L']=mx
        ms.append(m)
    return ms,tempo,words
def allrest(m): return not any(e['p'] for e in m['ev'])
def trim(ms, keep=1):
    """tira pausas de compasso inteiro das pontas e encurta as longas do meio"""
    a=0; b=len(ms)
    while a<b and allrest(ms[a]): a+=1
    while b>a and allrest(ms[b-1]): b-=1
    out=[]; run=0; leva=None
    skipped=0
    for i in range(a,b):
        if allrest(ms[i]):
            run+=1
            if run>keep: 
                skipped+=1; out[-1]['wait']=out[-1].get('wait',1)+1; 
                if ms[i].get('re'): out[-1]['re']=1
                if ms[i].get('tempo'): leva=ms[i]['tempo']
                continue
        else: run=0
        if leva and not ms[i].get('tempo'): ms[i]=dict(ms[i],tempo=leva) # o andamento mudou durante a pausa cortada
        leva=None
        out.append(ms[i])
    if a and out:
        out[0]=dict(out[0])
    return out
