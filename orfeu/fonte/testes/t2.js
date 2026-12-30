require('./base.js');
var M=peca('m11'),lm=O.linha(M,0,7),A=peca('l6389103'),la=O.linha(A,0,3),E=O.abc('X:1\nM:4/4\nL:1/4\nK:D\nDEFG|ABcd|dcBA|GFED|]'),le=O.linha(E),P1=peca('polo1'),lp=O.linha(P1,0,3),D2=O.abc('X:1\nM:4/4\nL:1/2\nK:G\n[Bd][Ac]|[GB][FA]|[Gd][Fd]|[DB][GB]|]'),ld=O.linha(D2);
function pausa(em,s){return function(t){return t>em?t+s:t}}
var casos=[
 ['notas baixas',lm,100,{cents:4,erros:{3:{c:-32},7:{c:30},12:{c:-45}}},{}],
 ['nota errada',lm,100,{cents:4,erros:{5:{m:lm[5].m+1},10:{m:lm[10].m-2}}},{}],
 ['nota faltando',lm,100,{cents:4,erros:{6:{falta:1}}},{}],
 ['adiantada',lm,100,{cents:4,jit:0.01,erros:{4:{dt:-0.12},9:{dt:0.14}}},{}],
 ['travou no meio',lm,100,{cents:4,jit:0.01,curva:pausa(9,1.8)},{}],
 ['parou na metade',lm.slice(0,16),100,{cents:4,jit:0.01},{},lm],
 ['com clique',le,80,{cents:5,jit:0.015,t0:3.15},{clique:true,bpm:80}],
 ['ruido forte',lm,100,{cents:8,ruido:0.02,eco:0.4},{}],
 ['violino 30c baixo',la,48,{cents:8,geral:-30},{}],
 ['outra musica',le,90,{cents:8},{},lm],
 ['polo',lp,66,{cents:12,s:3},{}],
 ['duplas',ld,60,{cents:0,erros:{2:{c:-30}}},{}],
 ['lento demais',lm,55,{cents:8},{bpm:110}],
];
var i=0;(function vai(){if(i>=casos.length)return;var c=casos[i++],x=executa(c[1],c[2],Object.assign({s:i+20},c[3])),ref=c[5]||c[1];ouve(x.pcm,ref,c[4],function(r){if(r.vazio){console.log(c[0],'VAZIO');return vai();}
 var l=[];r.notas.forEach(function(o,q){var t=[];if(o.falta)t.push('FALTA');if(o.duvida)t.push('duvida');if(o.nota==='errada')t.push('errada tocou '+o.tocou+' era '+o.m);else if(o.nota==='fora'||o.nota==='quase')t.push(o.c.toFixed(0)+'c');if(o.rit&&o.rit!=='certa')t.push(o.rit+' '+(o.dt*1000).toFixed(0));if(t.length)l.push(o.k+':'+t.join(','));});
 console.log(c[0],r.parou?'PAROU em '+r.ate:'',JSON.stringify(r.travou),'| af',r.afinacao,'rit',r.ritmo,'bpm',r.bpm,'desvio',r.desvio,'conf',r.conf.toFixed(2),r.perdido?'PERDIDO':'',r.passou?'passou':'','|',l.slice(0,14).join(' '));vai();});})();
