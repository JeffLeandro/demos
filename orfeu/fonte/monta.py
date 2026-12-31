"""Monta o app: junta e encolhe o JavaScript (sempre ES5) e gera a pagina e a lista de arquivos para uso sem internet.
Uso: python3 monta.py            escreve na pasta de cima (a pasta publica /orfeu/)
     python3 monta.py /tmp/x/orfeu/   escreve em outro lugar, para testar"""
import os,subprocess,hashlib,shutil,json,glob,sys
R=os.path.dirname(os.path.abspath(__file__))+'/'; S=(sys.argv[1] if len(sys.argv)>1 else os.path.dirname(R.rstrip('/'))).rstrip('/')+'/'; FIXAS=('letras','som','dados','icones')
ORD='base musica dedo glifos pauta som ouvido gerar importar rede metodos aulas agenda estante telas novo'.split()
os.makedirs(S,exist_ok=True)
js='\n'.join(open(R+'js/%s.js'%f,encoding='utf-8').read() for f in ORD)
js=js.replace("O.V = '1.0';","O.V = '1.0'; (function () { var s = document.getElementById('orf'), u = s ? s.src : ''; O.raiz = u.replace(/orfeu\\.js.*$/, ''); })();")
js+="\nO.inicia();\n"+"""(function () { if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.applicationCache) navigator.serviceWorker.register(O.raiz + 'sw.js', { scope: O.raiz })['catch'](function () {});
var c = window.applicationCache; if (c) c.addEventListener('updateready', function () { try { c.swapCache(); } catch (e) {} if (O.aviso) O.aviso('Versão nova baixada. Ela entra na próxima vez que você abrir.', 4000); }, false); })();"""
open('/tmp/orfeu_junto.js','w',encoding='utf-8').write(js)
TS='/home/claude/fontes/npm/node_modules/terser/bin/terser'; TS=['node',TS] if os.path.exists(TS) else ['npx','--yes','terser']
r=subprocess.run(TS+['/tmp/orfeu_junto.js','--ecma','5','--compress','passes=1,arrows=false','--mangle','--safari10','--format','ascii_only=false,comments=false','-o',S+'orfeu.js'],capture_output=True,text=True)
if r.returncode: print(r.stderr[:2000]); sys.exit(1)
css=(open(R+'css/orfeu.css',encoding='utf-8').read()+open(R+'css/novo.css',encoding='utf-8').read()).replace('../letras/','letras/'); open(S+'orfeu.css','w',encoding='utf-8').write(css)
for d in FIXAS: # na oficina ficam junto do codigo; no repositorio ja moram na pasta publica
    if os.path.isdir(R+d): shutil.rmtree(S+d,ignore_errors=True); shutil.copytree(R+d,S+d)
h=hashlib.md5()
for f in [S+'orfeu.js',S+'orfeu.css',R+'pagina/index.html']+sorted(x for d in FIXAS for x in glob.glob(S+d+'/*')): h.update(open(f,'rb').read())
V=h.hexdigest()[:8]
ht=open(R+'pagina/index.html',encoding='utf-8').read().replace('VERSAO',V); open(S+'index.html','w',encoding='utf-8').write(ht)
json.dump({'name':'Orfeu, estante de violino','short_name':'Orfeu','lang':'pt-BR','start_url':'/orfeu/','scope':'/orfeu/','display':'standalone','background_color':'#17454f','theme_color':'#3c130d','icons':[{'src':'/orfeu/icones/192.png','sizes':'192x192','type':'image/png'},{'src':'/orfeu/icones/512.png','sizes':'512x512','type':'image/png'}]},open(S+'app.webmanifest','w'),ensure_ascii=False)
L=['/orfeu/orfeu.js?v='+V,'/orfeu/orfeu.css?v='+V]+['/orfeu/'+os.path.relpath(f,S) for d in ('letras','som','icones','dados') for f in sorted(glob.glob(S+d+'/*'))]
open(S+'orfeu.appcache','w').write('CACHE MANIFEST\n# versao '+V+'\nCACHE:\n'+'\n'.join(L)+'\n\nNETWORK:\n*\n')
open(S+'sw.js','w').write("var V='orfeu-%s',L=%s;\nself.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(L.concat(['/orfeu/']))}).then(function(){return self.skipWaiting()}))});\nself.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(x){return x.indexOf('orfeu-')===0&&x!==V?caches.delete(x):null}))}).then(function(){return self.clients.claim()}))});\nself.addEventListener('fetch',function(e){if(e.request.method!=='GET'||e.request.url.indexOf(self.location.origin+'/orfeu')!==0)return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open(V).then(function(k){k.put('/orfeu/',c)});return r}).catch(function(){return caches.match('/orfeu/')}));return}e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request)}))});\n"%(V,json.dumps(L)))
t=sum(os.path.getsize(f) for f in glob.glob(S+'*')+[x for d in FIXAS for x in glob.glob(S+d+'/*')] if os.path.isfile(f)); print('versao',V,'js',os.path.getsize(S+'orfeu.js')//1024,'KB css',os.path.getsize(S+'orfeu.css')//1024,'KB total',t//1024,'KB arquivos',len(L)+4)
