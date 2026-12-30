var fs=require('fs'),vm=require('vm');global.window={};
function L(f){vm.runInThisContext(fs.readFileSync('/home/claude/orfeu/js/'+f,'utf8'),f)}
L('base.js');L('musica.js');L('dedo.js');
var B=JSON.parse(fs.readFileSync('/home/claude/conv/bruto.json','utf8')),h={},ex=process.argv.slice(2),t0=Date.now();
B.forEach(function(o){var P=O.abc('X:1\nT:'+o.t+'\n'+o.abc);if(o.tr)P=O.transpor(P,o.tr);var r=O.perfil(P);o.r=r;h[o.cat]=h[o.cat]||{};h[o.cat][r.nivel]=(h[o.cat][r.nivel]||0)+1;});
console.log(JSON.stringify(h),Date.now()-t0+'ms');
function s(id){var o=B.filter(function(x){return x.id===id||x.t.indexOf(id)===0})[0];if(!o)return console.log('?',id);var r=o.r;console.log(r.nv,o.id,(o.g?o.g.slice(0,14)+' ':'')+o.t.slice(0,44),'lo',r.lo,'hi',r.hi,'mx',r.mx,'pos',r.pos,'nps',r.nps.toFixed(1),'dup',r.dup,'mud',r.mud,'n',r.n,'q',o.abc.match(/Q:.*/)||'');}
['p_estrelinha','p_parabens','Ode à','Minueto em Sol maior (P','p_jesus','p_canone','Ave Maria (Bach','Ellens Gesang III','Concerto em Si menor op. 35: 1','Concerto em Si menor op. 35: 3','Primavera: Allegro','Verão: Presto','Concerto para 2 violinos em Ré menor: 1º mov. (violino 2','Partita nº 3 em Mi maior: Prel','Partita nº 2 em Ré menor: Chac','Capricho nº 1','Capricho nº 24','Romance nº 2','wohl1','wohl30','wohl60','kays1','kays20','kreu2','kreu8','kreu42','maz1','maz31','dont1','sitt1','sitt41','polo1','schr1','sev1','Noite Feliz','Gavota','Aloha','Mattinata','Je te veux','À Chloris','Dança sueca nº 5','Soldier','Greensleeves com'].forEach(s);
