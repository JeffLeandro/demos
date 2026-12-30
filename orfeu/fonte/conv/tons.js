/* passa em bruto.json (depois do bruto.py, antes do empacota.js) e corrige o tom das pecas cujo arquivo so dizia a armadura.
   as cancoes do OpenScore ja vem certas do modo.py. FIXO e o que foi conferido a mao. */
var fs=require('fs'),vm=require('vm');global.window={};
function L(f){vm.runInThisContext(fs.readFileSync('/home/claude/orfeu/js/'+f,'utf8'),f)}
L('base.js');L('musica.js');
var A='/home/claude/conv/bruto.json',B=JSON.parse(fs.readFileSync(A,'utf8')),FIXO={m101:'Gdor',m102:'Gdor',m103:'Bblyd',m104:'Gdor',c_nimrod:'C',c_gymno3:'Am',m17:'D',c_wachet:'Eb',m83:'C'},NOTA={},mud=[],est=[];
B.forEach(function(o){
  if(o.src==='openscore')return;var P=O.abc('X:1\nT:x\n'+o.abc),g=O.achaModo(P),k=-1;
  o.abc=o.abc.replace(/(^K:|\[K:)([A-G][b#]?)(m?)(?=\]|\n)/gm,function(x,a,b,c){k++;var y=g[k];if(!k&&FIXO[o.id]){mud.push(o.id+' '+o.t+': '+b+c+' -> '+FIXO[o.id]);return a+FIXO[o.id]}
    if(!y||O.lerTom(b+c).f!==y.f){if(y)console.log('desalinhado',o.id,k,b+c,y.f);return x}
    if(!c&&y.s>=0.95){(o.cat==='estudo'?est:mud).push(o.id+' '+o.t+(k?' ['+k+']':'')+': '+b+' -> '+O.tomAbc(y.f,true)+' ('+y.s.toFixed(1)+')');return a+O.tomAbc(y.f,true)}
    if(c&&y.s<=-2.5){(o.cat==='estudo'?est:mud).push(o.id+' '+o.t+(k?' ['+k+']':'')+': '+b+c+' -> '+O.tomAbc(y.f)+' ('+y.s.toFixed(1)+')');return a+O.tomAbc(y.f)}
    return x});
});
fs.writeFileSync(A,JSON.stringify(B));console.log(mud.length+' musicas\n'+mud.join('\n'));console.log(est.length+' estudos\n'+est.join('\n'));
