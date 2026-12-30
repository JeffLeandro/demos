var fs=require('fs'),vm=require('vm');global.window={};
function L(f){vm.runInThisContext(fs.readFileSync('/home/claude/orfeu/js/'+f,'utf8'),f)}
L('base.js');L('musica.js');L('dedo.js');
var B=JSON.parse(fs.readFileSync('/home/claude/conv/bruto.json','utf8')),bad=0,t0=Date.now(),R=[];
B.forEach(function(o){
  var P; try{P=O.abc('X:1\nT:'+o.t+'\n'+o.abc);}catch(e){console.log('ERRO',o.id,e.message);bad++;return;}
  var n=0,d=0;P.ms.forEach(function(m){d+=m.dur;m.ev.forEach(function(e){if(!e.r)n++;})});
  d=d/O.TQ/4;
  if(o.nn&&(Math.abs(n-o.nn)>0||Math.abs(d-o.dur)>0.01||P.ms.length!==o.nc)){bad++;if(bad<25)console.log(o.id,o.t.slice(0,30),'notas',n,o.nn,'dur',d.toFixed(3),o.dur,'comp',P.ms.length,o.nc);}
  if(!o.nn)console.log(o.id,P.ms.length,n,P.ms.map(function(m){return m.dur/O.TQ}).join(','));
  R.push([o,P]);
});
console.log('lidos',B.length,'diferentes',bad,(Date.now()-t0)+'ms');
