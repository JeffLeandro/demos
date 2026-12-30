/* importador de MIDI contra o que o original diz */
var fs=require('fs'),vm=require('vm');global.window={};
function L(f){vm.runInThisContext(fs.readFileSync('/home/claude/orfeu/js/'+f,'utf8'),f)}
['base.js','musica.js','dedo.js','importar.js'].forEach(L);
var V=JSON.parse(fs.readFileSync('/tmp/verd.json')),R='/home/claude/fontes/cellist/repo/',ok=0,som=0,ruim=[],erro=[],nn=0,no=0,alt=0;
V.forEach(function(v){
  var u;try{u=new Uint8Array(fs.readFileSync(R+v.f.slice(0,-3)+'.midi'))}catch(e){return}
  var P;try{P=O.importa.midi(u,'x',{tr:0,pk:v.pk||0}).P}catch(e){erro.push([v.f,String(e).slice(0,60)]);return}
  var t=[];v.l.forEach(function(x){var a=t[t.length-1];if(a&&a.lig&&a.m===x[1]){a.lig=x[3];return}t.push({t:x[0],m:x[1],lig:x[3]})});
  var ln=O.linha(P).filter(function(x){return !x.r});/* tempos em seminimas do primeiro andamento */
  var tt=0,q=[],acc=0;P.ms.forEach(function(m){m.ev.forEach(function(e){if(!e.r){var a=q[q.length-1];if(a&&a.lig&&a.m===e.ps[e.ps.length-1].m){a.lig=e.lig}else q.push({t:acc,m:e.ps[e.ps.length-1].m,lig:e.lig})}acc+=e.d/O.TQ})});
  if(!q.length||!t.length)return;var d0=q[0].t-t[0].t,b=0,r=0,n=Math.min(t.length,q.length);for(var i=0;i<n;i++){if(q[i].m!==t[i].m)b++;else if(Math.abs(q[i].t-d0-t[i].t)>0.01)r++}
  nn+=n;no+=n-b-r;if(b===0&&r===0)ok++;else ruim.push([v.f.split('/').pop(),n,b,r]);
  /* barras no lugar? */ var bad=P.ms.filter(function(m,k){return k&&k<P.ms.length-1&&Math.abs(m.dur/O.TQ-m.ts[0]*4/m.ts[1])>0.01}).length;if(bad>2)alt++;
});
console.log('pecas',V.length,'identicas',ok,'notas certas',(no/nn*100).toFixed(1)+'%','erros',erro.length,erro.slice(0,3),'com barras tortas',alt);
ruim.sort(function(a,b){return (b[2]+b[3])/b[1]-(a[2]+a[3])/a[1]});console.log('piores',JSON.stringify(ruim.slice(0,14)));console.log('quase',JSON.stringify(ruim.slice(-14)));
var fx=[0,0,0,0];ruim.forEach(function(x){var p=(x[2]+x[3])/x[1];fx[p<.02?0:p<.1?1:p<.5?2:3]++});console.log('com <2%,<10%,<50%,mais',fx);
