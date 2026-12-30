var fs=require('fs'),vm=require('vm');global.window={};
function L(f){vm.runInThisContext(fs.readFileSync('/home/claude/orfeu/js/'+f,'utf8'),f)}
L('base.js');L('musica.js');L('dedo.js');
var B=JSON.parse(fs.readFileSync('/home/claude/conv/bruto.json','utf8')),D='/home/claude/orfeu/dados/';
try{fs.mkdirSync(D)}catch(e){} fs.readdirSync(D).forEach(function(f){fs.unlinkSync(D+f)});
var LIC=['CC0-1.0','CC-BY-4.0','CC-BY-SA-4.0','CC-BY-SA-2.5','dominio publico'],SRC=['app','mutopia','openscore','kallimacheia','caprice','buttgenbach'];
var COMP=[],GR=[''];function ix(l,v){var i=l.indexOf(v);if(i<0){l.push(v);i=l.length-1;}return i;}
var mus=B.filter(function(o){return o.cat!=='estudo'}),est=B.filter(function(o){return o.cat==='estudo'});
var ORD={casamento:0,classico:1,brasil:2,natal:3,tradicional:4,hino:5,concerto:6,bach:7,cancao:8};
mus.sort(function(a,b){return ORD[a.cat]-ORD[b.cat]||(a.cat==='cancao'?(a.c<b.c?-1:a.c>b.c?1:(a.g<b.g?-1:a.g>b.g?1:a.n-b.n)):0)});
var pac=[],cur=null,tam=0,I=[];
mus.forEach(function(o){
  var abc=o.abc.replace(/\s+$/,''),P=O.abc('X:1\nT:'+o.t+'\n'+abc),Q=o.tr?O.transpor(P,o.tr):P,r=O.perfil(Q);
  if(!cur||tam+abc.length>58000){cur={};pac.push(cur);tam=0;}
  cur[o.id]=abc;tam+=abc.length;
  I.push([o.id,o.t,ix(COMP,o.c),ORD[o.cat],r.nivel,P.tom.f,P.tom.modo==='menor'?1:0,P.ms.length,pac.length-1,LIC.indexOf(o.lic),SRC.indexOf(o.src),ix(GR,o.g||''),o.al||0,o.tr||0,Math.round(r.dur)]);
  if(LIC.indexOf(o.lic)<0)console.log('licenca?',o.id,o.lic);
});
pac.forEach(function(p,i){fs.writeFileSync(D+'p'+i+'.json',JSON.stringify(p))});
var CATS=Object.keys(ORD);
fs.writeFileSync(D+'indice.json',JSON.stringify({cat:CATS,lic:LIC,src:SRC,comp:COMP,gr:GR,m:I}));
/* metodos */
var ms={};est.forEach(function(o){(ms[o.met]=ms[o.met]||[]).push(o)});
Object.keys(ms).forEach(function(k){
  ms[k].sort(function(a,b){return a.n-b.n||(a.ini||0)-(b.ini||0)});
  var l=ms[k].map(function(o){var P=O.abc('X:1\nT:x\n'+o.abc),r=O.perfil(P);return {id:o.id,n:o.n,t:o.t,abc:o.abc.replace(/\s+$/,''),nv:r.nivel,mx:r.mx,sk:o.sk||'',lic:LIC.indexOf(o.lic),src:SRC.indexOf(o.src),fl:o.fl||0}});
  fs.writeFileSync(D+'m_'+k+'.json',JSON.stringify(l));
  console.log(k,l.length,Math.round(JSON.stringify(l).length/1024)+'KB','niveis',l.map(function(x){return x.nv}).join(''));
});
console.log('musicas',I.length,'pacotes',pac.length,'indice',Math.round(fs.statSync(D+'indice.json').size/1024)+'KB','total',Math.round(fs.readdirSync(D).reduce(function(s,f){return s+fs.statSync(D+f).size},0)/1024)+'KB');
var h={};I.forEach(function(x){h[CATS[x[3]]]=(h[CATS[x[3]]]||0)+1});console.log(JSON.stringify(h));
/* resumo dos estudos para a agenda escolher sem abrir os livros */
var RS={};Object.keys(ms).forEach(function(k){RS[k]=ms[k].map(function(o){var r=O.perfil(O.abc('X:1\nT:x\n'+o.abc)),t=0;if(r.pos>0.12)t|=1;if(r.dup>0.12)t|=2;if(r.nps>4.6)t|=4;if(r.arp+r.sal>0.45)t|=8;if(r.esc>0.55)t|=16;if(r.tri>0.03)t|=32;if(r.leg>0.45)t|=64;if(r.cor>0.42)t|=128;return [o.id,o.n,r.nivel,r.mx,t]})});
fs.writeFileSync(D+'estudos.json',JSON.stringify(RS));
