/* Poe uma musica nova na biblioteca.
   Uso: node poe.js musica.abc --cat classico --lic "dominio publico" --apelidos "csardas czardas monti"
   O arquivo leva T: (nome), C: (compositor), M:, L:, Q:, K: e as notas. So musica de dominio publico ou de licenca aberta.
   Depois: python3 monta.py */
var fs=require('fs'),vm=require('vm'),path=require('path');global.window={};var R=__dirname+'/',D=fs.existsSync(R+'dados')?R+'dados/':path.dirname(__dirname)+'/dados/';
['base.js','musica.js','dedo.js'].forEach(function(f){vm.runInThisContext(fs.readFileSync(R+'js/'+f,'utf8'),f)});
var a=process.argv.slice(2),arq=a[0],op={};for(var i=1;i<a.length;i+=2)op[a[i].replace(/^--/,'')]=a[i+1];
if(!arq){console.log('faltou o arquivo .abc');process.exit(1);}
var tx=fs.readFileSync(arq,'utf8').replace(/\r/g,''),T=(/^T:\s*(.+)$/m.exec(tx)||[])[1],C=(/^C:\s*(.+)$/m.exec(tx)||[])[1]||'Tradicional',abc=tx.split('\n').filter(function(l){return l&&!/^(X|T|C|Z|N|S|O|R|B|D|F|G|H|A|w|W):/.test(l)&&!/^%/.test(l)}).join('\n');
if(!T){console.log('faltou T: com o nome');process.exit(1);}
var I=JSON.parse(fs.readFileSync(D+'indice.json','utf8')),P=O.abc('X:1\nT:'+T+'\n'+abc),r=O.perfil(P),id='n_'+O.liso(T+' '+C).replace(/[^a-z0-9]+/g,'_').slice(0,40);
function ix(l,v){var k=l.indexOf(v);if(k<0){l.push(v);k=l.length-1;}return k;}
var ruins=P.ms.map(function(m,k){var c=m.ts[0]*4/m.ts[1],d=m.dur/O.TQ;return Math.abs(c-d)>0.01&&k&&k<P.ms.length-1?(k+1)+' ('+d+' de '+c+')':''}).filter(Boolean);if(ruins.length)console.log('compassos que nao fecham a conta:',ruins.join(', '));
I.m=I.m.filter(function(x){return x[0]!==id});var pk=22,p;for(;;pk++){p=D+'p'+pk+'.json';if(!fs.existsSync(p)||fs.statSync(p).size<58000||JSON.parse(fs.readFileSync(p,'utf8'))[id])break;}
var o=fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):{};o[id]=abc;fs.writeFileSync(p,JSON.stringify(o));
var cat=I.cat.indexOf(op.cat||'classico');if(cat<0){console.log('categorias:',I.cat.join(', '));process.exit(1);}
var linha=[id,T,ix(I.comp,C),cat,r.nivel,P.tom.f,P.tom.modo==='menor'?1:0,P.ms.length,pk,ix(I.lic,op.lic||'dominio publico'),ix(I.src,op.src||'app'),0,op.apelidos||0,0,Math.round(r.dur)],pos=0;while(pos<I.m.length&&I.m[pos][3]<=cat)pos++;I.m.splice(pos,0,linha);
fs.writeFileSync(D+'indice.json',JSON.stringify(I));console.log('entrou',id,'| nivel',r.nivel,'|',P.ms.length,'compassos |',Math.round(r.dur)+' s | pacote',pk);
