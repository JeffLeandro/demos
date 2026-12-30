require('./base.js');
var P=peca('c_csardas');console.log('q',P.q,'mudancas',P.ms.map(function(m,i){return m.qN?(i+1)+'='+m.q:''}).filter(Boolean).join(' '));
var tr=O.trechos(P);console.log('trechos',tr.length,tr.map(function(t){return (t.a+1)+'-'+(t.b+1)}).join(' '));
var ln=O.linha(P,19,23),u=60/O.qDe(P,19);console.log(ln.filter(function(x){return !x.r}).map(function(x){return x.c+1+':'+(x.t*u).toFixed(2)}).join(' '));
var b=O.batidas(P,19,23);console.log('cliques',b.map(function(x){return (x.t*u).toFixed(2)+(x.f?'*':'')}).join(' '));console.log(O.batidas(P,0,5));
/* toca o pedaco com a mudanca e ouve */
var r=executa(ln,O.qDe(P,19),{s:3,cents:5});ouve(r.pcm,ln,{bpm:O.qDe(P,19)},function(R){console.log('af',R.afinacao,'rit',R.ritmo,'bpm',R.bpm,'faltou',R.faltou,'err',R.erradas,JSON.stringify(R.travou))});
