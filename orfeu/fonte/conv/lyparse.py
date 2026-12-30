"""Leitor de LilyPond como TEXTO (nao executa Scheme nem LilyPond).
Produz uma linha do tempo de eventos e compassos."""
import re, os
from fractions import Fraction as F

STEPS = {'c':0,'d':1,'e':2,'f':3,'g':4,'a':5,'b':6}
def dutch():
    t={}
    for n,s in STEPS.items():
        for suf,a in (('',0),('is',1),('es',-1),('isis',2),('eses',-2)):
            t[n+suf]=(s,a)
    t.update({'es':(2,-1),'as':(5,-1),'eses':(2,-2),'ases':(5,-2),'h':(6,0),'his':(6,1),'heses':(6,-2)})
    return t
def deutsch():
    t=dutch(); t['b']=(6,-1); t['h']=(6,0); t['his']=(6,1); t['beses']=(6,-2); t['heses']=(6,-2); return t
def english():
    t={}
    for n,s in STEPS.items():
        for suf,a in (('',0),('s',1),('f',-1),('ss',2),('x',2),('ff',-2),('sharp',1),('flat',-1),('-sharp',1),('-flat',-1)):
            t[n+suf]=(s,a)
    return t
def romance(sh,fl,extra=None):
    names=['do','re','mi','fa','sol','la','si']; t={}
    for s,n in enumerate(names):
        t[n]=(s,0)
        for x in sh: t[n+x]=(s,1); t[n+x+x]=(s,2)
        for x in fl: t[n+x]=(s,-1); t[n+x+x]=(s,-2)
    t['ré']=(1,0); t['réb']=(1,-1); t['réd']=(1,1)
    return t
LANG={'nederlands':dutch,'dutch':dutch,'deutsch':deutsch,'english':english,'italiano':lambda:romance(['d'],['b']),
 'catalan':lambda:romance(['d'],['b']),'espanol':lambda:romance(['s'],['b']),'español':lambda:romance(['s'],['b']),'francais':lambda:romance(['d','s'],['b']),'français':lambda:romance(['d','s'],['b']),
 'portugues':lambda:romance(['s'],['b']),'svenska':lambda:sven(),'norsk':lambda:sven(),'suomi':deutsch}
def sven():
    t=deutsch()
    for n,s in STEPS.items():
        if n!='b':
            t[n+'iss']=(s,1); t[n+'ess']=(s,-1)
    t['ess']=(2,-1); t['ass']=(5,-1); return t

TOK=re.compile(r'''
 (?P<cb>%\{.*?%\})|(?P<c>%[^\n]*)|(?P<ws>\s+)|
 (?P<str>"(?:[^"\\]|\\.)*")|
 (?P<vsep>\\\\)|
 (?P<cmd>\\[A-Za-z]+(?:[-_][A-Za-z]+)*)|
 (?P<snum>\\\d+)|
 (?P<esc>\\[!<>()\[\]=])|
 (?P<dl><<)|(?P<dr>>>)|
 (?P<num>\d+(?:\.\d+)?)|
 (?P<word>[A-Za-zÀ-ÿ]+(?:[-_][A-Za-zÀ-ÿ]+)*)|
 (?P<sch>[\#$])|
 (?P<sym>.)
''',re.X|re.S)

def scheme_end(s,i):
    """i aponta logo depois de # ou $; devolve o fim do dado Scheme."""
    n=len(s)
    while i<n and s[i] in "'`,@#$":
        if s[i]=='#' and i+1<n and s[i+1] in 'tf':
            return i+2
        if s[i]=='#' and i+1<n and s[i+1]=='{':
            j=s.find('#}',i); return (j+2) if j>=0 else n
        i+=1
    if i<n and s[i]=='(':
        d=0
        while i<n:
            c=s[i]
            if c=='"':
                i+=1
                while i<n and s[i]!='"':
                    if s[i]=='\\': i+=1
                    i+=1
            elif c==';':
                while i<n and s[i]!='\n': i+=1
            elif c=='#' and i+1<n and s[i+1]=='\\': i+=2
            elif c=='#' and i+1<n and s[i+1]=='{':
                j=s.find('#}',i); i=j+1 if j>=0 else n
            elif c=='(': d+=1
            elif c==')':
                d-=1
                if d==0: return i+1
            i+=1
        return n
    if i<n and s[i]=='"':
        i+=1
        while i<n and s[i]!='"':
            if s[i]=='\\': i+=1
            i+=1
        return i+1
    m=re.compile(r'[^\s(){}<>"]+').match(s,i)
    return m.end() if m else i

ANTIGO=[False]
def lex(s):
    if 'old-relative' in s: ANTIGO[0]=True
    out=[]; i=0; n=len(s)
    while i<n:
        m=TOK.match(s,i); k=m.lastgroup; v=m.group()
        if k in('cb','c','ws'): i=m.end(); continue
        if k=='sch':
            j=scheme_end(s,m.end()); out.append(('sch',s[m.end():j])); i=j; continue
        out.append((k,v)); i=m.end()
    return out

IGN1=set('''stemUp stemDown stemNeutral slurUp slurDown slurNeutral slurSolid slurDashed slurDotted tieUp tieDown tieNeutral tieDotted tieSolid autoBeamOff autoBeamOn oneVoice voiceOne voiceTwo voiceThree voiceFour
 break noBreak pageBreak noPageBreak pageTurn noPageTurn allowPageTurn shiftOn shiftOff shiftOnn shiftOnnn dynamicUp dynamicDown dynamicNeutral mergeDifferentlyHeadedOn mergeDifferentlyDottedOn mergeDifferentlyHeadedOff mergeDifferentlyDottedOff
 cadenzaOn cadenzaOff tupletUp tupletDown tupletNeutral hideNotes unHideNotes tiny small normalsize teeny large huge arpeggioArrowUp arpeggioArrowDown arpeggioNormal arpeggioBracket phrasingSlurUp phrasingSlurDown phrasingSlurNeutral
 dotsUp dotsDown dotsNeutral textSpannerUp textSpannerDown textSpannerNeutral compressFullBarRests expandFullBarRests compressMMRests expandEmptyMeasures compressEmptyMeasures germanChords startStaff stopStaff numericTimeSignature defaultTimeSignature
 textLengthOn textLengthOff aikenHeads easyHeadsOn balloonLengthOn sustainOn sustainOff startGroup stopGroup startTextSpan stopTextSpan glissando breathe noBeam laissezVibrer repeatTie default bassFigureExtendersOn change crossStaff improvisationOn improvisationOff
 fatText emptyText normalText showStaffSwitch hideStaffSwitch harmonicsOn harmonicsOff autoBreaksOff autoBreaksOn autoLineBreaksOff autoLineBreaksOn autoPageBreaksOff autoPageBreaksOn noBreak trebleClef frenchChords italianChords semiGermanChords'''.split())
POST={'trill':'trill','prall':'prall','mordent':'mordent','turn':'turn','reverseturn':'turn','fermata':'fermata','shortfermata':'fermata','longfermata':'fermata','downbow':'v','upbow':'u','staccato':'.','accent':'>','tenuto':'-','marcato':'^','staccatissimo':'!','portato':'-','open':'open','flageolet':'harm','harmonic':'harm','stopped':'+','thumb':'','espressivo':'','arpeggio':'','prallprall':'prall','pralltriller':'trill','lineprall':'prall','startTrillSpan':'trill','stopTrillSpan':'','segno':'','coda':'','lheel':'','rheel':'','ltoe':'','rtoe':'','signumcongruentiae':'','snappizzicato':'','prallmordent':'prall','upprall':'prall','downprall':'prall','upmordent':'mordent','downmordent':'mordent','pralldown':'prall','prallup':'prall','haydnturn':'turn'}
DYN=set('ppppp pppp ppp pp p mp mf f ff fff ffff fffff fp sf sff sp spp sfz rfz cr decr rf dim cresc endcr enddecr fz decresc dimin endcresc enddim'.split())

VAZA=[True] # duracao escrita dentro da apojatura vale para a nota seguinte (LilyPond 2.x)
class P:
    def nova(s): return getattr(s,'novo',False)
    def __init__(s,text,base=None,lang='nederlands',vars=None,seen=None):
        s.t=lex(text); s.i=0; s.vars=vars if vars is not None else {}; s.base=base; s.names=LANG[lang](); s.scores=[]; s.warn=[]; s.header={}; s.seen=seen or set(); s.lastdur=(2,0,F(1)); s.lastchord=None; s.top=[]
    def pk(s,k=0): return s.t[s.i+k] if s.i+k<len(s.t) else ('eof','')
    def nx(s): x=s.pk(); s.i+=1; return x
    def skipblock(s):
        """pula { } ou << >> balanceado"""
        o=s.nx(); d=1; pair={'{':'}','<<':'>>'}
        if o[1] not in pair: return
        while d and s.i<len(s.t):
            x=s.nx()
            if x[1] in('{','<<'): d+=1
            elif x[1] in('}','>>'): d-=1
    def skipmarkup(s):
        """pula argumento de \\markup"""
        x=s.pk()
        if x[1]=='{': s.skipblock(); return
        if x[0]=='cmd':
            c=s.nx()[1]
            # consome argumentos scheme e um argumento final
            n=0
            while s.pk()[0]=='sch' and n<4: s.nx(); n+=1
            if c in('\\column','\\line','\\center-column','\\left-column','\\right-column','\\concat','\\fill-line','\\justify','\\wordwrap','\\overlay') or s.pk()[1]=='{' :
                if s.pk()[1]=='{': s.skipblock(); return
            if c in('\\null','\\sharp','\\flat','\\natural','\\doublesharp','\\doubleflat','\\semisharp') : return
            if c in ('\\combine','\\note','\\put-adjacent'): s.skipmarkup()
            s.skipmarkup(); return
        if x[0] in('str','word','num','sch'): s.nx(); return
        s.nx()
    # ---- topo
    def toplevel(s):
        while s.i<len(s.t):
            k,v=s.pk()
            if k=='cmd':
                if v in('\\header',):
                    s.nx(); s.hdr(); continue
                if v in('\\paper','\\layout','\\midi','\\with'): s.nx(); s.skipblock(); continue
                if v=='\\markup' or v=='\\markuplist' or v=='\\markuplines': s.nx(); s.skipmarkup(); continue
                if v=='\\version': s.nx(); s.nx(); continue
                if v=='\\include':
                    s.nx(); f=s.nx()[1].strip('"'); s.include(f); continue
                if v=='\\language':
                    s.nx(); l=s.nx()[1].strip('"').lower(); s.names=LANG.get(l,dutch)(); continue
                if v in('\\book','\\bookpart'): s.nx(); s.nx(); continue
                if v=='\\score': s.nx(); s.score(); continue
                m=s.music()
                if m is not None: s.top.append(m)
                continue
            if k in('word','str') and s.pk(1)[1]=='=':
                name=v.strip('"'); s.nx(); s.nx(); s.assign(name); continue
            if k=='word' and s.pk(1)[1] in('.',) : # A.B = ...
                j=1
                while s.pk(j)[1]=='.' or s.pk(j)[0] in('word','num'): j+=1
                if s.pk(j)[1]=='=': s.i+=j+1; s.assign('_'); continue
            if v in('{','<<'):
                m=s.music(); s.top.append(m); continue
            s.nx()
    def hdr(s):
        if s.pk()[1]!='{': return
        s.nx(); d=1
        while s.i<len(s.t) and d:
            k,v=s.pk()
            if v=='}': d-=1; s.nx(); continue
            if v=='{': d+=1; s.nx(); continue
            if k=='word' and s.pk(1)[1]=='=':
                s.nx(); s.nx()
                if s.pk()[0]=='str': s.header.setdefault(v,s.nx()[1].strip('"'))
                elif s.pk()[1]=='\\markup': s.nx(); s.skipmarkup()
                continue
            s.nx()
    def include(s,f):
        l=os.path.splitext(os.path.basename(f))[0]
        if l in LANG: s.names=LANG[l](); return
        if not s.base: return
        p=os.path.join(s.base,f)
        if not os.path.exists(p):
            p=os.path.join(s.base,os.path.basename(f))
        if os.path.exists(p) and p not in s.seen:
            s.seen.add(p)
            q=P(open(p,encoding='utf-8',errors='replace').read(),os.path.dirname(p),vars=s.vars,seen=s.seen); q.names=s.names; q.novo=s.nova(); q.tocou=True; q.toplevel(); s.names=q.names
            s.scores+=q.scores; s.top+=q.top; s.warn+=q.warn
            for k,v in q.header.items(): s.header.setdefault(k,v)
    def costura(s,f):
        """include no meio da musica: o texto do arquivo entra naquele ponto, como no LilyPond"""
        l=os.path.splitext(os.path.basename(f))[0]
        if l in LANG: s.names=LANG[l](); return
        for p in (os.path.join(s.base or '',f),os.path.join(s.base or '',os.path.basename(f))):
            if os.path.isfile(p):
                tx=open(p,encoding='utf-8',errors='replace').read()
                t=[x for x in lex(tx)]
                # tira \\version do pedaco
                r=[]; i=0
                while i<len(t):
                    if t[i][1]=='\\version': i+=2; continue
                    r.append(t[i]); i+=1
                s.t[s.i:s.i]=r; return
    def assign(s,name):
        k,v=s.pk()
        if k in('str','num','sch'):
            s.nx();
            if k=='str': s.vars[name]=('str',v)
            # pode ser numero*unidade
            while s.pk()[1] in('*','\\mm','\\cm','\\in','\\pt','-','+'): s.nx()
            return
        if v=='-' and s.pk(1)[0]=='num': s.nx(); s.nx(); return
        if v=='\\markup': s.nx(); s.skipmarkup(); return
        if v in('\\lyricmode','\\lyrics','\\chordmode','\\chords','\\figuremode','\\drummode','\\with','\\paper','\\layout','\\midi','\\header'): s.nx(); s.skipblock(); s.vars[name]=('seq',[]); return
        if v in('^','_','-'): s.nx(); s.nx(); return
        if v=='\\score': s.nx(); s.score(); return
        m=s.music()
        s.vars[name]=m if m is not None else ('seq',[])
    def score(s):
        if s.pk()[1]!='{': return
        s.nx(); ms=[]
        while s.i<len(s.t) and s.pk()[1]!='}':
            k,v=s.pk()
            if v in('\\layout','\\midi','\\paper','\\with'):
                s.nx()
                if s.pk()[1]=='{': s.skipblock()
                continue
            if v=='\\header': s.nx(); s.hdr(); continue
            if v in('{','<<','<') or k in('cmd','word'):
                m=s.music()
                if m is not None: ms.append(m)
                continue
            s.nx()
        s.nx()
        if ms: s.scores.append(ms[0] if len(ms)==1 else ('seq',ms))
    # ---- musica
    def octave(s):
        o=0
        while s.pk()[1] in("'",','):
            o+= 1 if s.nx()[1]=="'" else -1
        return o
    def pitch(s):
        k,v=s.pk()
        if k=='word' and v in s.names:
            s.nx(); st,al=s.names[v]; return [st,al,s.octave()]
        return None
    def dur(s):
        k,v=s.pk()
        d=None
        if k=='num' and '.' not in v and int(v) in(1,2,4,8,16,32,64,128): d=int(v); s.nx()
        elif k=='num' and v.endswith('.') : d=int(v[:-1]); s.nx()
        elif v in('\\breve','\\longa','\\maxima'): d={'\\breve':F(1,2),'\\longa':F(1,4),'\\maxima':F(1,8)}[v]; s.nx()
        if d is None:
            fac=s.factor()
            if fac!=1:
                b=s.lastdur; s.lastdur=(b[0],b[1],fac); return s.lastdur
            return s.lastdur
        dots=0
        while s.pk()[1]=='.': s.nx(); dots+=1
        fac=s.factor()
        s.lastdur=(d,dots,fac); return s.lastdur
    def factor(s):
        fac=F(1)
        while s.pk()[1]=='*' and s.pk(1)[0]=='num':
            s.nx(); n=int(s.nx()[1])
            if s.pk()[1]=='/' and s.pk(1)[0]=='num': s.nx(); fac*=F(n,int(s.nx()[1]))
            else: fac*=n
        return fac
    def posts(s,n):
        while True:
            k,v=s.pk()
            if v=='(' : n['ss']=n.get('ss',0)+1; s.nx(); continue
            if v==')' : n['se']=n.get('se',0)+1; s.nx(); continue
            if v in('[',']'): s.nx(); continue
            if v=='~': n['tie']=1; s.nx(); continue
            if v==':' :
                s.nx()
                if s.pk()[0]=='num': n['trem']=int(s.nx()[1])
                continue
            if k=='esc': s.nx();
            elif k=='snum': s.nx(); n.setdefault('str',int(v[1:]))
            elif k=='cmd' and v[1:] in POST:
                s.nx(); a=POST[v[1:]]
                if a: n.setdefault('art',[]).append(a)
            elif k=='cmd' and (v[1:] in DYN or v[1:] in('glissando','noBeam','laissezVibrer','repeatTie','startTextSpan','stopTextSpan','sustainOn','sustainOff','startGroup','stopGroup','breathe','espressivo','bendAfter','trillFlat','cueDuring')):
                s.nx()
                if v[1:] in('p','pp','mp','mf','f','ff','ppp','fff','sf','sfz','fp'): n['dyn']=v[1:]
            elif v in('-','^','_'):
                s.nx(); k2,v2=s.pk()
                if v2 in('-','^','_') and v=='-' and s.pk(1)[1]!='' :
                    s.nx(); n.setdefault('art',[]).append({'-':'-','^':'^','_':'-'}[v2]); continue
                if v2=='\\tweak' or v2=='\\single':
                    s.nx(); s.tweak();
                    k2,v2=s.pk()
                    while v2=='\\tweak': s.nx(); s.tweak(); k2,v2=s.pk()
                    if v2 in('-','^','_'): s.nx(); k2,v2=s.pk()
                if k2=='num': n.setdefault('fing',[]).append(int(float(v2))); s.nx()
                elif v2=='.': s.nx(); n.setdefault('art',[]).append('.')
                elif v2=='>': s.nx(); n.setdefault('art',[]).append('>')
                elif v2=='|' or v2=='!': s.nx(); n.setdefault('art',[]).append('!')
                elif v2=='+': s.nx()
                elif v2=='-': s.nx(); n.setdefault('art',[]).append('-')
                elif v2=='^': s.nx(); n.setdefault('art',[]).append('^')
                elif v2=='_': s.nx(); n.setdefault('art',[]).append('-')
                elif k2=='str': s.nx()
                elif v2=='\\markup': s.nx(); s.skipmarkup()
                elif v2 in('(',')','[',']','~') or k2 in('esc','snum'): continue
                elif k2=='cmd':
                    if v2[1:] in POST or v2[1:] in DYN: continue
                    s.nx()
                elif k2=='sch': s.nx()
                else: break
            elif v=='\\tweak': s.nx(); s.tweak()
            elif k=='sym' and v in('!','?'): s.nx()
            else: break
    def tweak(s):
        k,v=s.pk()
        # caminho opcional
        if k in('word',) or (k=='sch' and s.pk(1)[0] in('sch','num','str','cmd') ):
            s.nx()
            while s.pk()[1]=='.' : s.nx(); s.nx()
        k,v=s.pk()
        if v=='-' and s.pk(1)[0]=='num': s.nx()
        if v=='\\markup': s.nx(); s.skipmarkup()
        else: s.nx()
    def path(s):
        while s.pk()[0] in('word','cmd') or s.pk()[1]=='.':
            if s.pk()[0]=='cmd': break
            s.nx()
            if s.pk()[1]!='.' and s.pk()[0]!='sch': break
        while s.pk()[0]=='sch' and s.pk()[1].startswith("'") and s.pk(1)[1] in('=',) : s.nx()
        while s.pk()[0]=='sch' and s.pk(1)[1]=='=': s.nx()
        while s.pk()[0]=='sch' and s.pk(1)[0]=='sch' and s.pk(2)[1]=='=': s.nx(); s.nx()
    def value(s):
        k,v=s.pk()
        if v=='\\markup': s.nx(); s.skipmarkup(); return
        if v in('-','+'): s.nx()
        k,v=s.pk()
        if v=='{': s.skipblock(); return
        s.nx()
        while s.pk()[1] in('*','/') and s.pk(1)[0]=='num': s.nx(); s.nx()
    def seq(s,end):
        out=[]
        while s.i<len(s.t) and s.pk()[1]!=end:
            if s.pk()[0]=='vsep': out.append(('vsep',)); s.nx(); continue
            j=s.i; m=s.music()
            if m is not None: out.append(m)
            if s.i==j: s.nx()
        s.nx(); return out
    def frac(s):
        a=int(float(s.nx()[1]));
        if s.pk()[1]=='/': s.nx(); b=int(float(s.nx()[1])); return F(a,b)
        return F(a)
    def music(s):
        k,v=s.pk()
        if v=='{': s.nx(); return ('seq',s.seq('}'))
        if v=='<<': s.nx(); return ('sim',s.seq('>>'))
        if v=='<':
            s.nx(); ps=[]; n={}
            while s.i<len(s.t) and s.pk()[1]!='>':
                p=s.pitch()
                if p:
                    q={}; s.posts(q); ps.append(p)
                    if q.get('fing'): n.setdefault('fing',[]).extend(q['fing'])
                    if q.get('tie'): n['tie']=1
                else: s.nx()
            s.nx(); d=s.dur(); n['dur']=d; s.posts(n); s.lastchord=ps
            return ('note',ps,n)
        if k=='word':
            if v in s.names:
                p=s.pitch(); n={}
                while s.pk()[1] in('!','?'): s.nx()
                if s.pk()[1]=='=' :
                    s.nx(); s.octave()
                n['dur']=s.dur();
                if s.pk()[1]=='\\rest': s.nx(); s.posts(n); return ('rest',n)
                s.posts(n); return ('note',[p],n)
            if v in('r','R','s'):
                s.nx(); n={'dur':s.dur()}; s.posts(n); return ('rest' if v!='s' else 'skip',n) if v!='R' else ('mrest',n)
            if v=='q' and s.lastchord:
                s.nx(); n={'dur':s.dur()}; s.posts(n); return ('note',[list(p) for p in s.lastchord],n,'q')
            s.nx(); return None
        if k=='num': # duracao solta repete a ultima nota (LilyPond 2.20 em diante)
            an=s.t[s.i-1] if s.i else ('','')
            if s.nova() and re.match(r'^(1|2|4|8|16|32|64)$',v) and getattr(s,'tocou',False) and not(an[0]=='cmd' and an[1][1:] not in IGN1 and an[1][1:] not in DYN and an[1][1:] not in POST) and an[1]!='=':
                n={'dur':s.dur()}; s.posts(n); return ('note',[],n,'i')
            s.nx(); return None
        if v=='|': s.nx(); return ('check',)
        if k!='cmd':
            s.nx(); return None
        c=v[1:]; s.nx()
        if c in IGN1 or c in DYN: return None
        if c in POST: return ('postlast',POST[c])
        if c in('relative','fixed'):
            p=s.pitch()
            m=s.music(); return (c[:3],p,m)
        if c=='absolute': return ('abs',s.music())
        if c in('transpose',):
            a=s.pitch(); b=s.pitch(); return ('transp',a,b,s.music())
        if c in('transposition',): s.pitch(); return None
        if c=='repeat':
            t=s.nx()[1].strip('"'); n=s.nx()[1];
            m=s.music(); alt=None
            if s.pk()[1]=='\\alternative': s.nx(); alt=s.music()
            return ('repeat',t,int(n) if n.isdigit() else 2,m,alt)
        if c in('times','tuplet'):
            f=s.frac();
            if c=='tuplet':
                f=1/f
                if s.pk()[0]=='num':
                    ld=s.lastdur; s.dur(); s.lastdur=ld
            return ('tup',f,s.music())
        if c=='scaleDurations': f=s.frac() if s.pk()[0]=='num' else F(1); return ('scale',f,s.music())
        if c in('grace','acciaccatura','appoggiatura','slashedGrace','stemlessGrace'):
            ld=s.lastdur; m=s.music(); s.lastdur=ld if c!='grace' and not VAZA[0] else s.lastdur; return ('grace',m,c)
        if c=='afterGrace':
            if s.pk()[0]=='num': s.frac()
            a=s.music(); b=s.music(); return ('seq',[a])
        if c in('new','context'):
            t=s.nx()[1]; ident=''
            if s.pk()[1]=='=': s.nx(); ident=s.nx()[1].strip('"')
            while s.pk()[1]=='\\with':
                s.nx()
                if s.pk()[1]=='{': s.skipblock()
                else: s.nx()
            if t in('Lyrics','FiguredBass','ChordNames','Dynamics','DrumStaff','TabStaff','FretBoards','RhythmicStaff'):
                s.music(); return None
            return ('ctx',t,ident,s.music())
        if c=='with': s.skipblock(); return None
        if c in('lyricmode','lyrics','addlyrics','chordmode','chords','figuremode','figures','drummode','drums'):
            if s.pk()[1] in('{','<<'): s.skipblock()
            else: s.nx()
            return None
        if c=='lyricsto':
            s.nx(); s.music(); return None
        if c=='key':
            p=s.pitch();
            m=s.nx()[1] if s.pk()[0]=='cmd' else '\\major'
            return ('key',p,m[1:]) if p else None
        if c=='time':
            if s.pk()[0]=='sch' or s.pk()[1]=='(' : s.nx()
            while s.pk()[1] in (',','+') or (s.pk()[0]=='num' and s.pk(1)[1]==','): s.nx()
            f=s.t[s.i][1]; a=int(float(s.nx()[1]));
            if s.pk()[1]=='/': s.nx(); b=int(float(s.nx()[1]))
            else: b=4
            return ('time',a,b)
        if c=='partial':
            ld=s.lastdur; d=s.dur(); s.lastdur=ld; return ('partial',d)
        if c=='clef': return ('clef',s.nx()[1].strip('"'))
        if c=='bar': return ('bar',s.nx()[1].strip('"'))
        if c=='tempo':
            txt='';bpm=None;u=None
            if s.pk()[1]=='\\markup': s.nx(); s.skipmarkup()
            elif s.pk()[0]=='str': txt=s.nx()[1].strip('"')
            if s.pk()[0]=='num' :
                ld=s.lastdur; u=s.dur(); s.lastdur=ld
                if s.pk()[1]=='=' :
                    s.nx(); bpm=int(float(s.nx()[1]))
                    if s.pk()[1] in('-','~') and s.pk(1)[0]=='num': s.nx(); s.nx()
            return ('tempo',txt,u,bpm)
        if c=='mark' or c=='textMark' or c=='textEndMark':
            txt=''
            k2,v2=s.pk()
            if v2=='\\markup':
                j=s.i; s.nx(); s.skipmarkup(); txt=' '.join(x[1].strip('"') for x in s.t[j:s.i] if x[0]=='str')
            else: txt=v2.strip('"'); s.nx()
            return ('mark',txt)
        if c in('markup',): s.skipmarkup(); return None
        if c in('set',):
            s.path()
            if s.pk()[1]=='=': s.nx(); s.value()
            return None
        if c in('override','overrideProperty'):
            s.path()
            while s.pk()[0]=='sch' and s.pk()[1]!='' and s.pk(1)[1]=='=': s.nx()
            if s.pk()[1]=='=': s.nx(); s.value()
            elif s.pk()[0]=='sch': s.nx()
            return None
        if c in('revert','unset'): s.path();
        if c in('revert','unset'):
            while s.pk()[0]=='sch' and s.pk()[1].startswith("'"): s.nx()
            return None
        if c in('once','temporary','undo','noindent'): return None
        if c in('omit','hide'):
            s.path(); return None
        if c=='tweak': s.tweak(); return None
        if c=='shape':
            s.nx();
            if s.pk()[0]=='word' and s.pk()[1][0].isupper(): s.path()
            return None
        if c in('tag','keepWithTag','removeWithTag','pushToTag','appendToTag'):
            s.nx(); return s.music()
        if c in('parallelMusic',): s.nx(); s.skipblock(); return None
        if c in('partcombine','partCombine'): a=s.music(); b=s.music(); return ('sim',[a,b])
        if c in('unfoldRepeats','makeClusters','oldaddlyrics','killCues','voices','context'): return s.music()
        if c in('ottava',): s.nx(); return None
        if c in('musicLength','tupletSpan','unfoldedTupletSpan'): s.nx(); return None
        if c in('skip',): return ('skip',{'dur':s.dur()})
        if c in('include',):
            f=s.nx()[1].strip('"'); s.costura(f); return s.music() if s.pk()[1] not in('}','>>') else None
        if c=='language': l=s.nx()[1].strip('"').lower(); s.names=LANG.get(l,dutch)(); return None
        if c in('acciac','magnifyStaff','magnifyMusic','cueClef','accidentalStyle','pointAndClickOff'):
            s.nx(); return None
        if c in('quoteDuring','cueDuring'):
            s.nx()
            if c=='cueDuring': s.nx()
            return s.music()
        if c in('bendAfter','afterGraceFraction'): s.nx(); return None
        if c in('score','layout','midi','paper','header'):
            if s.pk()[1]=='{': s.skipblock()
            return None
        if c in s.vars:
            return ('var',c)
        # comando desconhecido: ignora argumentos Scheme/strings logo em seguida
        while s.pk()[0] in('sch','str'): s.nx()
        s.warn.append(c)
        return None

# ---------- avaliacao
def dlen(d):
    b,dots,fac=d
    base=F(1)/b if not isinstance(b,F) else F(1)/b
    return base*(2-F(1,2**dots))*fac
class St: pass
def near(p,ref):
    """octava relativa"""
    st,al,o=p
    rs=ref[0]+7*ref[2]
    # escolhe oitava mais proxima (dif <=3 passos)
    b=ref[2]
    best=min((-1,0,1),key=lambda k:abs((st+7*(b+k))-rs))
    return [st,al,b+best+o]

class Ev:
    def __init__(s,par): s.p=par; s.out=[]; s.ctl=[]; s.tupid=0; s.depth=0
    def run(s,node):
        st=St(); st.rel=None; st.fix=None; st.tr=[]; st.voice=(); st.tup=None; st.scale=F(1); st.staff='';
        s.last={}
        return s.ev(node,F(0),st)
    def cp(s,st,**k):
        n=St(); n.__dict__.update(st.__dict__); n.__dict__.update(k); return n
    def abs_pitch(s,p,st):
        q=list(p)
        if st.rel is not None:
            q=near(q,st.rel[0]); st.rel[0]=q
        elif st.fix is not None:
            q=[q[0],q[1],q[2]+st.fix]
        for a,b in st.tr[::-1]: q=transp(q,a,b)
        return q
    def ev(s,n,t,st):
        if n is None: return t
        k=n[0]
        s.depth+=1
        if s.depth>300: s.depth-=1; return t
        try:
            if k=='seq':
                i=0; L=n[1]
                # << {a} \\ {b} >> fica em sim
                for x in L: t=s.ev(x,t,st)
                return t
            if k=='sim':
                groups=[[]]
                for x in n[1]:
                    if x and x[0]=='vsep': groups.append([])
                    else: groups[-1].append(x)
                groups=[g for g in groups if g]
                end=t; first=None
                multi=len(groups)>1
                idx=0
                for gi,g in enumerate(groups):
                    for xi,x in enumerate(g):
                        v=st.voice+((idx,),)
                        idx+=1
                        e=s.ev(x,t,s.cp(st,voice=v))
                        if st.rel is not None and first is None: first=list(st.rel[0])
                        end=max(end,e)
                # a referencia depois do >> e a ultima nota escrita; no modo antigo, a do primeiro elemento
                if first is not None and getattr(s.p,'antigo',False): st.rel[0]=first
                return end
            if k=='rel':
                r=n[1]; start=[r[0],r[1],r[2]] if r else [0,0,0]
                if r is None: start=[3,0,-1]  # f sem altura: referencia fa
                return s.ev(n[2],t,s.cp(st,rel=[start],fix=None))
            if k=='fix':
                r=n[1]; return s.ev(n[2],t,s.cp(st,rel=None,fix=r[2] if r else 0))
            if k=='abs': return s.ev(n[1],t,s.cp(st,rel=None,fix=0))
            if k=='transp': return s.ev(n[3],t,s.cp(st,tr=st.tr+[(n[1],n[2])]))
            if k=='ctx':
                nm=n[2] or ''
                st2=s.cp(st,voice=st.voice+((n[1],nm),));
                if n[1]=='Staff': st2.staff=nm
                r=s.ev(n[3],t,st2); return r
            if k=='var':
                v=s.p.vars.get(n[1]);
                if v and v[0]!='str': return s.ev(v,t,st)
                return t
            if k=='note':
                ps=[];
                ref=None
                if len(n)>3:
                    c0=(getattr(s,'uc',None) if n[3]=='q' else getattr(s,'un',None))
                    if c0 is None: return t
                    ps=[list(x) for x in c0[0]]; ref=list(c0[1]) if c0[1] else None
                    if st.rel is None: ref=None
                for p in (n[1] if len(n)<4 else []):
                    q=s.abs_pitch(p,st); ps.append(q)
                    if ref is None and st.rel is not None: ref=list(st.rel[0])
                if ref is not None: st.rel[0]=list(ref)
                if len(n)<4 or n[3]=='q':
                    g=(ps,ref); s.un=g
                    if len(n)>3 or len(n[1])>1: s.uc=g
                a=n[2]; b,dots,fac=a['dur']; L=dlen(a['dur'])*st.scale
                e=dict(t=t,len=L,p=[[x[0],x[1],x[2]-1] for x in ps],b=b,dots=dots,fac=fac,tup=st.tup,v=st.voice,k='n',staff=st.staff)
                for x in('tie','ss','se','art','fing','trem','dyn','str'):
                    if x in a: e[x]=a[x]
                if getattr(st,'grace',None) is not None: st.grace.append(e); return t
                g=s.pend.pop(st.voice,None) if hasattr(s,'pend') else None
                if g: e['gr']=g
                s.out.append(e); s.last[st.voice]=e
                return t+L
            if k in('rest','mrest','skip'):
                a=n[1]; b,dots,fac=a['dur']; L=dlen(a['dur'])*st.scale
                if getattr(st,'grace',None) is not None: return t
                s.out.append(dict(t=t,len=L,p=[],b=b,dots=dots,fac=fac,tup=st.tup,v=st.voice,k={'rest':'r','mrest':'R','skip':'s'}[k],staff=st.staff,art=a.get('art',[]))); return t+L
            if k=='postlast':
                e=s.last.get(st.voice)
                if e is not None and n[1]: e.setdefault('art',[]).append(n[1])
                return t
            if k=='tup':
                s.tupid+=1; f=n[1]
                return s.ev(n[2],t,s.cp(st,scale=st.scale*f,tup=(s.tupid,f) if st.tup is None else (st.tup[0],st.tup[1]*f)))
            if k=='scale': return s.ev(n[2],t,s.cp(st,scale=st.scale*n[1]))
            if k=='grace':
                g=[]; s.ev(n[1],t,s.cp(st,grace=g,scale=F(1),tup=None));
                if not hasattr(s,'pend'): s.pend={}
                s.pend.setdefault(st.voice,[]).extend(g); return t
            if k=='repeat':
                _,ty,cnt,m,alt=n
                if ty=='unfold' or ty=='percent':
                    alts=alt[1] if alt else None; r0=list(st.rel[0]) if st.rel else None; ini={}; ra=None
                    for i in range(cnt):
                        if i and r0: st.rel[0]=list(r0) # a oitava relativa se resolve uma vez so; as repeticoes sao copias
                        t=s.ev(m,t,st)
                        if alts:
                            j=max(0,i-(cnt-len(alts)));
                            if j<len(alts):
                                if r0:
                                    if j not in ini: ini[j]=list(ra) if ra else list(st.rel[0])
                                    st.rel[0]=list(ini[j])
                                t=s.ev(alts[j],t,st); ra=list(st.rel[0]) if r0 else None
                    return t
                if ty=='tremolo':
                    # nota(s) repetidas: escreve por extenso
                    r0=list(st.rel[0]) if st.rel else None
                    for i in range(cnt):
                        if i and r0: st.rel[0]=list(r0)
                        t=s.ev(m,t,st)
                    return t
                s.ctl.append((t,'rs',st.voice));
                t=s.ev(m,t,st)
                if alt:
                    al=[x for x in alt[1] if x] if alt[0] in('seq','sim') else [alt]
                    for i,x in enumerate(al):
                        s.ctl.append((t,'volta',i+1,st.voice)); t=s.ev(x,t,st)
                        if i<len(al)-1: s.ctl.append((t,'re',st.voice))
                else: s.ctl.append((t,'re',st.voice))
                return t
            if k=='key':
                st0,al,o=n[1]
                q=[st0,al,0]
                for a,b in st.tr[::-1]: q=transp(q,a,b)
                s.ctl.append((t,'key',fifths(q[0],q[1],n[2]),n[2],st.voice)); return t
            if k=='time': s.ctl.append((t,'time',n[1],n[2],st.voice)); return t
            if k=='partial': s.ctl.append((t,'partial',dlen(n[1])*st.scale,st.voice)); return t
            if k=='bar': s.ctl.append((t,'bar',n[1],st.voice)); return t
            if k=='mark': s.ctl.append((t,'mark',n[1],st.voice)); return t
            if k=='tempo': s.ctl.append((t,'tempo',n[1],n[2],n[3],st.voice)); return t
            if k=='clef': s.ctl.append((t,'clef',n[1],st.voice)); return t
            if k=='check': s.ctl.append((t,'check',st.voice)); return t
            return t
        finally: s.depth-=1
MAJ=[0,2,4,5,7,9,11]
def semis(p): return MAJ[p[0]]+p[1]+12*p[2]
def transp(q,a,b):
    ds=(b[0]+7*b[2])-(a[0]+7*a[2]); dc=semis(b)-semis(a)
    x=q[0]+7*q[2]+ds; st=x%7; o=x//7
    al=semis(q)+dc-(MAJ[st]+12*o)
    return [st,al,o]
F5=[0,2,4,-1,1,3,5]  # quintas de C D E F G A B
def fifths(st,al,mode):
    f=F5[st]+7*al
    return f+{'major':0,'ionian':0,'minor':-3,'aeolian':-3,'dorian':-2,'phrygian':-4,'lydian':1,'mixolydian':-1,'locrian':-5}.get(mode,0)

def load(path):
    s=open(path,encoding='utf-8',errors='replace').read()
    ANTIGO[0]=False; p=P(s,os.path.dirname(path))
    m=re.search(r'\\version\s+"2\.(\d+)',s); p.novo=bool(m and int(m[1])>=19); p.tocou=True
    p.seen.add(path); p.toplevel(); p.antigo=ANTIGO[0]; return p
