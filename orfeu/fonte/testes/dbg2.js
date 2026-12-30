require('./base.js');
var M=peca('m11'),lm=O.linha(M,0,7),r=executa(lm,100,{cents:4,erros:{6:{falta:1}}});O.ouvido.alturas(r.pcm,null,function(A){var l=[];for(var i=358;i<430;i+=2)l.push(i+':'+A.e[i].toFixed(3)+(A.c[i]>0.55?'':'!'));console.log(l.join(' '))});
