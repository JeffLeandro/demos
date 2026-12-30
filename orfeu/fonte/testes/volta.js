require('./base.js');
function junta(l){var n=0,o=0,r;l.forEach(function(x){n+=x.length});r=new Float32Array(n);l.forEach(function(x){r.set(x,o);o+=x.length});return {d:r,sr:44100}}
function sil(s){var a=new Float32Array(Math.floor(s*44100));for(var i=0;i<a.length;i++)a[i]=(Math.random()-.5)*.003;return a}
var fila=[];[['ave',peca('l6389103'),0,3,48],['minueto',peca('m11'),0,7,100],['escala',O.abc('X:1\nM:4/4\nL:1/4\nK:D\nDEFG|ABcd|dcBA|GFED|]'),0,3,80]].forEach(function(p){var ln=O.linha(p[1],p[2],p[3]),nt=ln.filter(function(x){return !x.r}),u=60/p[4];
 function T(k){return Math.floor((0.6+nt[k].t*u-0.02)*44100)}
 var a=executa(ln,p[4],{s:1,cents:6,jit:.015}).pcm.d,b=executa(ln,p[4],{s:2,cents:6,jit:.015}).pcm.d;
 fila.push([p[0]+' errou na 6 e recomecou tudo',ln,p[4],junta([a.subarray(0,T(6)),sil(.8),b])]);
 fila.push([p[0]+' na 10 voltou para a 7 e seguiu',ln,p[4],junta([a.subarray(0,T(10)),sil(.6),b.subarray(T(7))])]);
 fila.push([p[0]+' repetiu a nota 8 tres vezes',ln,p[4],junta([a.subarray(0,T(9)),sil(.3),b.subarray(T(8),T(9)),sil(.3),b.subarray(T(8))])]);
 fila.push([p[0]+' tocou duas vezes inteiro',ln,p[4],junta([a,sil(.5),b])]);
 fila.push([p[0]+' sem bpm, 30% mais lento',ln,p[4],executa(ln,p[4]*.7,{s:3,cents:6}).pcm]);
 fila.push([p[0]+' 40% mais rapido',ln,p[4],executa(ln,p[4]*1.4,{s:3,cents:6}).pcm]);
});
(function v(i){if(i>=fila.length)return;var f=fila[i],t=Date.now();ouve(f[3],f[1],{bpm:/sem bpm/.test(f[0])?0:f[2]},function(R){console.log(f[0],'->',R.vazio?'VAZIO':(R.parou?'PAROU ':'')+(R.perdido?'PERDIDO ':'')+'af '+R.afinacao+' rit '+R.ritmo+' bpm '+R.bpm+'('+f[2]+') travou '+JSON.stringify(R.travou)+' '+(Date.now()-t)+'ms |',R.notas.map(function(n,i){return n.falta?i+':F':n.nota==='errada'?i+':errada':n.rit&&n.rit!=='certa'?i+':'+n.rit+Math.round(n.dt*1000):''}).filter(Boolean).slice(0,12).join(' '));v(i+1)})})(0);
/* segura a nota enquanto pensa */
[['ave',peca('l6389103'),0,3,48],['minueto',peca('m11'),0,7,100]].forEach(function(p){var ln=O.linha(p[1],p[2],p[3]),nt=ln.filter(function(x){return !x.r}),u=60/p[4];[5,9,14].forEach(function(k){var ln2=JSON.parse(JSON.stringify(ln)),i,n=-1,ex=1.4/u,at=false;for(i=0;i<ln2.length;i++){if(at)ln2[i].t+=ex;if(!ln2[i].r){n++;if(n===k){ln2[i].d+=ex;at=true;}}}
 fila.push([p[0]+' segurou 1,4 s a nota '+k,ln,p[4],executa(ln2,p[4],{s:4,cents:6}).pcm]);});});
