require('./base.js');
var M=peca('m11'),lm=O.linha(M,0,7);console.log(lm.slice(0,12).map(function(x,i){return i+':'+x.m+'@'+x.t+'+'+x.d}).join(' '));
var r=executa(lm,100,{cents:4,erros:{6:{falta:1}}});ouve(r.pcm,lm,{},function(R){console.log(R.notas.slice(0,12).map(function(n,i){return i+':'+(n.falta?'F':n.a.toFixed(2)+'-'+n.b.toFixed(2))}).join(' '),JSON.stringify(R.travou),R.bpm)});
var P1=peca('polo1');
