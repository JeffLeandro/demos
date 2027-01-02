"""Monta o Orfeu comercial em /orfeu-app/ a partir do motor de /orfeu/fonte (que nao e alterado).
Uso: python3 orfeu-app/fonte/monta.py   (precisa de terser via npx; letras ja ficam em ../letras)"""
import os,re,json,glob,shutil,subprocess,hashlib
R=os.path.dirname(os.path.abspath(__file__))+'/'; S=os.path.dirname(R[:-1])+'/'; M=os.path.dirname(S[:-1])+'/orfeu/'; F=M+'fonte/'
le=lambda p:open(p,encoding='utf-8').read()
def troca(s,a,b,n=1):
    assert s.count(a)>=1,a[:60]; return s.replace(a,b) if n==0 else s.replace(a,b,n)
js='\n'.join(le(F+'js/%s.js'%f) for f in 'base musica dedo glifos pauta som ouvido gerar importar rede metodos aulas agenda estante telas'.split())
js=troca(js,"O.V = '1.0';","O.V = '2.0'; (function () { var s = document.getElementById('orf'), u = s ? s.src : ''; O.raiz = u.replace(/app\\.js.*$/, ''); })();")
js=troca(js,"PRE = 'orfeu:'","PRE = 'orfeuapp:'")          # nunca mistura com os dados do Orfeu pessoal
js=troca(js,"$('tela').innerHTML = h; tela = nome; }","$('tela').innerHTML = h; tela = nome; }\nO.pinta = pinta;")
js=troca(js,"nav(q); window.scrollTo(0, 0);\n","nav(q); window.scrollTo(0, 0); if (O.antes(q, p)) return;\n")
js=troca(js,"else if (q === 'creditos') creditos(); else hoje();","else if (q === 'creditos') creditos(); else if (O.rotas[q]) O.rotas[q](p); else hoje();")
js=troca(js,"['treino', 'Treino'],","['treino', 'Treino'], ['aovivo', 'Ao vivo'],")
js=troca(js,"['progresso', 'Progresso']], PAI = {","['progresso', 'Progresso'], ['escola', 'Professores'], ['visual', 'Visual'], ['acesso', 'Seu acesso'], ['mais', 'Mais']], PAI = {")
js=troca(js,"O.rota = rota;","O.rota = rota; O.nav = function () { nav((location.hash.slice(1).split('/')[0]) || 'hoje'); }; O.indice = indice; O.pega = pega; O.carrega = carrega; O.copia = copia; O.b64 = b64; O.db64 = db64;")
js=troca(js,"O.abreDados(); O.simbolos();","O.abreDados(); O.aoAbrir(); O.simbolos();")
js=troca(js,"function primeira() { var id","function primeira() { if (!O.le('conta') && window.ORFEU_BANCO || /^#(aovivo|licao|visual|escola|mais)/.test(location.hash) || O.D.cfg.visual === 'cordas') { rota(); return; } var id")
# a colecao sem licenca clara para venda fica fora: creditos sem ela
js,n=re.subn(r"<li>Músicas achadas pela busca na internet:.*?</li>","<li>Músicas achadas pela busca na internet: Wikimedia Commons. A origem e a licença ficam na ficha de cada uma.</li>",js); assert n==1
js,n=re.subn(r"<li>Csárdás, Humoresque.*?</li>","",js); assert n==1
js,n=re.subn(r"<li>Letras: League Gothic.*?</li>","<li>Letras: Bricolage Grotesque, Figtree e Rubik, SIL OFL 1.1.</li>",js); assert n==1
js+='\n'+le(R+'novo.js')+'\nO.inicia();\n'
open('/tmp/orfeu_app.js','w',encoding='utf-8').write(js)
ts=os.environ.get('TERSER'); ts=['node',ts] if ts else ['npx','--yes','terser']
r=subprocess.run(ts+['/tmp/orfeu_app.js','--ecma','2020','--compress','passes=1','--mangle','--format','ascii_only=false,comments=false','-o',S+'app.js'],capture_output=True,text=True); assert not r.returncode,r.stderr[:1500]
# ---- estilo: o do motor, com as cores e letras trocadas por papeis ----
c=re.sub(r'@font-face \{.*?\}\n?','',le(F+'css/orfeu.css'))
c=re.sub(r'font: (?:400|700) ([\d.]+)px(/[\d.]+(?:px)?)? "League Gothic", "Arial Narrow", sans-serif',lambda m:'font: var(--pt) calc(%spx * var(--ft))%s var(--titulo)'%(m[1],m[2] or ''),c)
c=re.sub(r'Atkinson(, "Helvetica Neue", Arial)?, sans-serif','var(--texto)',c)
def regra(m):
    sel,d=m[1],m[2]
    if re.search(r'background: #(f0b74a)',d): d=re.sub(r'(?<![-\w])color: #(14272c|fff)','color: var(--sd)',d)
    if re.search(r'background: #7a2a1c',d): d=re.sub(r'(?<![-\w])color: #fff','color: var(--sa)',d)
    if re.search(r'background: #14272c',d): d=re.sub(r'(?<![-\w])color: #fff','color: var(--papel)',d)
    if re.search(r'background: #(fff|eaf0f1)',d) is None or 'transparent' in d: d=re.sub(r'(?<![-\w])color: #fff','color: var(--sobre)',d)
    d=re.sub(r'border(-\w+)?: ?((?:\d+px solid )?)#fff',lambda k:'border%s: %svar(--sobre)'%(k[1] or '',k[2]),d)
    return sel+'{'+d+'}'
c=re.sub(r'([^{}]+)\{([^{}]*)\}',regra,c)
for a,b in {'#17454f':'--fundo','#3c130d':'--braco','#14272c':'--tinta','#111':'--tinta','#332c28':'--tinta','#f0b74a':'--destaque','#e0a030':'--destaque','#7a2a1c':'--acao','#cfe0e2':'--sobre2','#4b6167':'--tinta2','#6f6660':'--tinta2','#6b777b':'--tinta2','#eaf0f1':'--papel2','#d5dfe1':'--fio','#c3d0d3':'--fio','#9fb2b6':'--fio2','#6f8a90':'--fio2','#5c8790':'--fiosobre','#3a6670':'--fiosobre','#0f333b':'--rodape','#e3c3ae':'--nav','#f3ded0':'--nav','#fdf5e2':'--dica','#fff':'--papel'}.items(): c=re.sub(re.escape(a)+r'(?![0-9a-f])','var(%s)'%b,c)
c=c.replace('rgba(240,183,74,.42)','color-mix(in srgb, var(--destaque) 38%, transparent)')
open(S+'app.css','w',encoding='utf-8').write(le(R+'tema.css')+c+le(R+'extra.css'))
# ---- dados: sem as musicas da colecao "livre" ----
shutil.rmtree(S+'dados',ignore_errors=True); shutil.copytree(M+'dados',S+'dados'); shutil.rmtree(S+'som',ignore_errors=True); shutil.copytree(M+'som',S+'som'); shutil.rmtree(S+'icones',ignore_errors=True); shutil.copytree(M+'icones',S+'icones')
I=json.loads(le(S+'dados/indice.json')); L=I['lic'].index('livre'); fora={x[0] for x in I['m'] if x[9]==L}; I['m']=[x for x in I['m'] if x[9]!=L]; grava=lambda p,d:open(p,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,separators=(',',':'))); grava(S+'dados/indice.json',I)
for p in glob.glob(S+'dados/p*.json'):
    d=json.loads(le(p)); grava(p,{k:v for k,v in d.items() if k not in fora})
q=json.loads(le(S+'dados/rede.json')); q['m']=[]; grava(S+'dados/rede.json',q)
import sys; sys.path.insert(0,R); import termos   # grave e agudo, no lugar de baixo e alto
_a=termos.aplica(le(S+'app.js')); open(S+'app.js','w',encoding='utf-8').write(_a)
v=hashlib.md5(open(S+'app.js','rb').read()+open(S+'app.css','rb').read()).hexdigest()[:8]
h=le(F+'pagina/index.html'); h=troca(h,' manifest="/orfeu/orfeu.appcache"',''); h=h.replace('/orfeu/orfeu.css','/orfeu-app/app.css').replace('/orfeu/orfeu.js','/orfeu-app/app.js').replace('/orfeu/','/orfeu-app/').replace('VERSAO',v).replace('#3c130d','#260b2a').replace('Orfeu, estante de violino','Orfeu, treino de violino').replace('Tire um print desta tela e mande para o Claude:','Recarregue a página. Se continuar, mande um print desta tela para o suporte:')
# chave publica do Supabase: so alcanca as tres funcoes do cadastro
h=troca(h,'<script id="orf"','<script>window.ORFEU_BANCO={url:"https://jgkffudzzxumsivmvhnr.supabase.co",chave:"sb_publishable_Hz6-e3TLoXThes0noG4APg_MmYDp7Ji"}</script>\n<script id="orf"')
open(S+'index.html','w',encoding='utf-8').write(h)
ic=[{'src':'/orfeu-app/icones/%d.png'%n,'sizes':'%dx%d'%(n,n),'type':'image/png'} for n in (192,512)]
grava(S+'app.webmanifest',{'name':'Orfeu, treino de violino','short_name':'Orfeu','lang':'pt-BR','start_url':'/orfeu-app/','scope':'/orfeu-app/','display':'standalone','background_color':'#35123a','theme_color':'#260b2a','icons':ic})
print('versao',v,'musicas',len(I['m']),'fora',len(fora),'js',os.path.getsize(S+'app.js')//1024,'KB')
