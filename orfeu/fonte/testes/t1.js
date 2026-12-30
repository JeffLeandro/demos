require('./base.js');
var casos=[
 ['escala ré',O.abc('X:1\nM:4/4\nL:1/4\nK:D\nDEFG|ABcd|dcBA|GFED|]'),0,3,80,{}],
 ['estrelinha',peca('p_estrelinha'),0,3,88,{}],
 ['ave maria',peca('l6389103'),0,3,44,{}],
 ['ave maria p',peca('l6389103'),0,3,50,{z:'p',cents:20,geral:-18}],
 ['minueto',peca('m11'),0,7,110,{cents:25,jit:0.04}],
 ['canone 16',peca('p_canone'),8,10,60,{cents:15}],
 ['primavera',peca('m38'),0,5,100,{cents:15}],
 ['kreutzer2',peca('kreu2'),0,2,80,{cents:15}],
 ['schradieck',peca('schr1'),0,2,70,{cents:15}],
 ['polo duplas',peca('polo1'),0,3,66,{cents:10}],
 ['rapido',peca('kreu2'),0,3,112,{cents:15}],
 ['grave sol',O.abc('X:1\nM:4/4\nL:1/8\nK:C\nG,A,B,C DEFG|FEDC B,A,G,2|]'),0,1,90,{cents:20}],
 ['agudo',O.abc('X:1\nM:4/4\nL:1/8\nK:C\ncdef gabc\'|d\'c\'ba gfe2|]'),0,1,90,{cents:20}],
 ['acelera',peca('m11'),0,7,100,{cents:10,curva:function(t){return t-0.004*t*t}}],
];
var i=0;(function vai(){if(i>=casos.length)return;var c=casos[i++],ln=O.linha(c[1],c[2],c[3]),x=executa(ln,c[4],Object.assign({s:i},c[5])),t=Date.now();ouve(x.pcm,ln,{bpm:c[4]},function(r){var dt=Date.now()-t;if(r.vazio){console.log(c[0],'VAZIO');return vai();}
 var ec=[],et=[],falso=0,g=c[5].geral||0;r.notas.forEach(function(o,q){var v=x.ver[q];if(o.falta||o.duvida){falso++;return;}if(!o.ac&&o.c!==undefined){ec.push(o.c-v.c+(r.desvio-g));}if(o.dt!==undefined)et.push(o.dt*1000-v.j*1000);});
 var mt=O.med(et);console.log((c[0]+'            ').slice(0,14),'notas',r.n,'af',r.afinacao,'rit',r.ritmo,'bpm',r.bpm,'('+c[4]+')','falta',r.faltou,'errada',r.erradas,'perdidas',falso,'| erro cents med',O.med(ec.map(Math.abs)).toFixed(1),'max',Math.max.apply(0,ec.map(Math.abs)).toFixed(0),'| erro ataque med',O.med(et.map(function(z){return Math.abs(z-mt)})).toFixed(0)+'ms max',Math.max.apply(0,et.map(function(z){return Math.abs(z-mt)})).toFixed(0),'| travou',JSON.stringify(r.travou),'desvio',r.desvio,'deriva',r.deriva.toFixed(0)+'%',dt+'ms',(x.pcm.d.length/44100).toFixed(0)+'s');vai();});})();
