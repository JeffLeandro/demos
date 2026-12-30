require('./base.js');L('gerar.js');L('importar.js');
function m(P){return P.t+' | '+O.nomeTom(P.tom.f,P.tom.modo)+' q'+P.q+' '+P.ms.map(function(x){return x.dur/O.TQ}).join(',')+' | '+O.linha(P).filter(function(x){return !x.r}).map(function(x){return O.nome(x.s,x.a)+(x.evs[0].fg!==undefined?x.evs[0].fg:'')}).join(' ').slice(0,230)}
var G=O.gera;
console.log(m(G.escala(6,-1,'maior',2,'sem',60)));console.log(m(G.escala(2,0,'melodica',2,'lig2')));console.log(m(G.arpejo(4,0,'maior',2)));console.log(m(G.arpejos(6,-1,'maior')));console.log(m(G.tercas(1,0,'maior',1)));
console.log(m(G.mudanca(2,1,3,2)));var P=G.mudanca(2,1,3,2),d=O.dedilha(O.linha(P),{mx:3});console.log(d.map(function(x){return x.f+'/'+x.p+'c'+x.k}).join(' '));
console.log(m(G.cordasSoltas()));P=G.quartoDedo();console.log(m(P));console.log(O.dedilha(O.linha(P),{mx:3}).map(function(x){return x.f+'c'+x.k}).join(' '));console.log(m(G.dedoCorda(1,2)));
var M=peca('m11'),lm=O.linha(M,0,7),x=executa(lm,100,{cents:4,erros:{5:{c:-45},14:{dt:-0.2}}});ouve(x.pcm,lm,{},function(r){var Q=G.sobMedida(M,lm,r,0);console.log(m(Q),JSON.stringify(Q.motivos));});
