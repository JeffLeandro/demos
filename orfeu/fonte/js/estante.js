/* estante.js: a tela de estudar. Serve para trecho de musica, estudo de metodo, escala e exercicio gerado. */
(function () {
'use strict';
var E = O.estante = {}, S = O.som, A = O.agenda, $ = O.$;
var x = null; /* estado da estante aberta */
E.estado = function () { return x; };
/* o: {P, a, b, bpm, alvo, t, s, tipo, mus, bloco, volta, mem, mx} */
E.abre = function (o) {
  E.fecha(); var D = O.D, c = D.cfg, P = o.P; x = o; x.a = o.a || 0; x.b = o.b === undefined ? P.ms.length - 1 : o.b; x.ini = Date.now(); x.dedos = o.dedos === undefined ? c.dedos : o.dedos; x.nomes = c.nomes; x.laco = o.laco !== false; x.mem = o.mem || 0; x.res = null; x.alvo = o.alvo || P.q || 72; x.bpm = o.bpm || Math.max(36, Math.round(x.alvo * 0.6 / 2) * 2); x.clique = true; x.pag = 0; x.vivo = true;
  x.mx = o.mx || P.mx || (P.estudo ? Math.max(c.mx, P.estudo.mx) : c.mx);
  /* paginas: no maximo 28 compassos de cada vez */
  var n = x.b - x.a + 1, por = n > 34 ? 24 : n; x.pags = []; for (var i = x.a; i <= x.b; i += por) x.pags.push([i, Math.min(x.b, i + por - 1)]); if (x.pags.length > 1 && x.pags[x.pags.length - 1][1] - x.pags[x.pags.length - 1][0] < 5) { var u = x.pags.pop(); x.pags[x.pags.length - 1][1] = u[1]; }
  $('tela').innerHTML = casca(); monta(); E.crono = setInterval(function () { if (!document.hidden) A.soma(5); }, 5000);
};
E.fecha = function () { if (E.crono) clearInterval(E.crono); E.crono = null; if (x) { x.vivo = false; S.paraTudo(); S.metro.desliga(); S.semBordao(); if (O.ouvido.gravando()) O.ouvido.para(function () {}); } x = null; };
function faixa() { return x.pags[x.pag]; }
function casca() {
  return '<div class="est"><header class="cab"><a class="volta" href="' + O.esc(x.volta || '#hoje') + '">Voltar</a><h1 class="tt">' + O.esc(x.t || x.P.t) + '</h1>' + (x.s ? '<p class="sub">' + O.esc(x.s) + '</p>' : '') + '</header>' +
    '<section class="folha" id="folha"><div id="rel"></div><div class="pt" id="pt"><div id="cur"></div><div id="svg"></div></div><div id="pagn"></div><div id="rel2"></div></section><section id="lado" class="lado"></section>' +
    '<div class="rodape" id="rod"></div></div>';
}
E.larg = function () { var f = $('folha'); return Math.max(280, Math.floor((f ? f.clientWidth : window.innerWidth) - (window.innerWidth < 640 ? 20 : 44))); };
function espaco() { var w = window.innerWidth, t = O.D.cfg.tam || 0; return (w < 480 ? 8 : w < 760 ? 9.5 : w < 1200 ? 11.5 : 12) + t * 1.4; }
function monta() { if (!x) return; desenha(); rodape(); lateral(); }
function linha() { var f = faixa(); return O.linha(x.P, f[0], f[1]); }
function desenha() {
  var f = faixa(), ln = x.ln = linha(), c = O.D.cfg, dd = x.dd = O.dedilha(ln, { mx: x.mx, quarto: c.quarto }), M = {}, i, pri = true, ant = null; x.id2 = {};
  for (i = 0; i < ln.length; i++) { var d = dd[i], n = ln[i]; O.cada(n.evs, function (e) { x.id2[e.id] = i; }); if (!d) continue; d.pri = pri; d.destaque = d.f === 4 || (d.f === 0 && d.k > 0) || (ant && ant.k !== d.k && d.f > 1) || (n.evs[0].fg !== undefined); pri = false; ant = d; M[n.evs[0].id] = d; }
  var res = null; if (x.res && x.resP === x.pag) { res = {}; O.cada(x.res.notas, function (r) { var e = ln[r.k] && ln[r.k].evs[0]; if (!e) return; var o = { c: 'ok', t: '' }; if (r.falta) { o.c = 'falta'; o.t = '?'; } else if (r.duvida || r.nota === undefined) { o.c = 'duv'; } else if (r.nota === 'errada') { o.c = 'errada'; o.t = O.nomeMidi(r.tocou); } else if (Math.abs(r.c) > 12) { o.c = r.nota === 'boa' ? 'ok' : r.c < 0 ? 'baixa' : 'alta'; o.t = (r.c > 0 ? '+' : '−') + Math.abs(Math.round(r.c)); } if (r.rit === 'muitocedo' || r.rit === 'cedo') o.t = '‹' + o.t; if (r.rit === 'muitotarde' || r.rit === 'tarde') o.t += '›'; res[e.id] = o; }); }
  var hide = null; if (x.mem) { var rn = O.sorte('mem' + f[0] + x.mem), gg = {}; O.cada(ln, function (n, k) { var es = x.mem >= 3 || (k > 0 && rn() < (x.mem === 1 ? 0.34 : 0.67)); O.cada(n.evs, function (e) { gg[e.id] = es; }); }); if (!x.espia) hide = function (id) { return gg[id]; }; }
  x.larg = E.larg(); var r = O.pauta(x.P, { a: f[0], b: f[1], larg: x.larg, sp: espaco(), dd: M, dedos: x.dedos, nomes: x.nomes, res: res, esconde: hide, num: true }); x.r = r; $('svg').innerHTML = r.svg; $('cur').style.display = 'none';
  $('pagn').innerHTML = x.pags.length > 1 ? '<div class="pagn"><button data-a="pagina" data-v="-1"' + (x.pag ? '' : ' disabled') + '>Página anterior</button><span>' + (x.pag + 1) + ' de ' + x.pags.length + '</span><button data-a="pagina" data-v="1"' + (x.pag < x.pags.length - 1 ? '' : ' disabled') + '>Próxima página</button></div>' : '';
}
E.refaz = function () { if (x) desenha(); };
/* cursor que anda com a musica */
var acesa = null; function acende(i) {
  if (!x || !x.r) return; var n = x.ln[i], e = n && n.evs[0], p = e && x.r.pos[e.id], c = $('cur'), l, g; if (acesa) { acesa.setAttribute('class', acesa.getAttribute('class').replace(' toca', '')); acesa = null; } if (!p) { c.style.display = 'none'; return; }
  l = x.r.linhas[p.l]; c.style.display = 'block'; c.style.width = Math.max(14, x.r.sp * 1.9) + 'px'; c.style.height = Math.round(l.alt) + 'px'; var tr = 'translate(' + Math.round(p.x - x.r.sp * 0.36) + 'px,' + Math.round(l.top) + 'px)'; c.style.webkitTransform = tr; c.style.transform = tr; g = O.$('n' + e.id); if (g) { g.setAttribute('class', g.getAttribute('class') + ' toca'); acesa = g; }
  if (x.ultL !== p.l) { x.ultL = p.l; if (x.r.linhas.length > 2) { var bx = $('pt').getBoundingClientRect(), y = bx.top + l.top, vh = window.innerHeight - 170; if (y < 70 || y + l.alt > vh) window.scrollTo(0, Math.max(0, window.pageYOffset + y - 90)); } }
}
function apaga() { acende(-1); x && (x.ultL = -1); }
/* ---- rodape: os botoes de tocar ---- */
function rodape() {
  var g = O.ouvido.gravando(), t = x.tocando, h = '<div class="linha1"><button class="bt" data-a="ouvir">' + (t === 'ouvir' ? 'Parar' : 'Ouvir') + '</button><button class="bt" data-a="junto">' + (t === 'junto' ? 'Parar' : 'Tocar junto') + '</button><button class="bt forte" data-a="gravar">' + (g ? 'Parar gravação' : 'Gravar') + '</button></div>' +
    '<div class="bpm"><button data-a="bpm" data-v="-2" aria-label="Mais lento">−</button><button class="num" data-a="bpmsalto" aria-label="Andamento">' + O.bat(x.P, x.bpm * ra(), faixa()[0]) + '</button><button data-a="bpm" data-v="2" aria-label="Mais rápido">+</button><span class="alvo">meta ' + O.bat(x.P, x.alvo * ra(), faixa()[0]) + '</span></div>';
  if (x.tipo === 'trecho' || x.tipo === 'memoria') { var tr = A.trecho(x.mus, x.a, x.b); h += '<div class="placar"><span class="tres" aria-label="' + tr.ac + ' de 3 vezes limpo"><i class="' + (tr.ac > 0 ? 'on' : '') + '"></i><i class="' + (tr.ac > 1 ? 'on' : '') + '"></i><i class="' + (tr.ac > 2 ? 'on' : '') + '"></i></span><button class="bt" data-a="limpo">Saiu limpo</button><button class="bt" data-a="errei">Errei</button></div>'; }
  else h += '<div class="placar"><button class="bt" data-a="concluir">' + (x.tipo === 'estudo' ? 'Feito por hoje' : x.bloco !== undefined ? 'Feito' : 'Terminar') + '</button>' + (x.tipo === 'estudo' ? '<button class="bt" data-a="aprendi">Aprendi este</button>' : '') + '</div>';
  $('rod').innerHTML = h;
}
E.rodape = rodape;
function bt(a, v, on, t) { return '<button class="op' + (on ? ' on' : '') + '" data-a="' + a + '" data-v="' + v + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + t + '</button>'; }
function lateral() {
  var h = '<div class="ops"><div><b>Dedos</b>' + bt('dedos', 0, x.dedos === 0, 'sem') + bt('dedos', 1, x.dedos === 1, 'os que importam') + bt('dedos', 2, x.dedos === 2, 'todos') + '</div><div><b>Nomes das notas</b>' + bt('nomes', 1, x.nomes, x.nomes ? 'mostrando' : 'mostrar') + '</div><div><b>De cor</b>' + bt('mem', 0, x.mem === 0, 'ver tudo') + bt('mem', 1, x.mem === 1, 'esconder um terço') + bt('mem', 2, x.mem === 2, 'dois terços') + bt('mem', 3, x.mem === 3, 'tudo') + (x.mem ? bt('espia', 1, x.espia, 'espiar') : '') + '</div><div><b>Repetir</b>' + bt('laco', 1, x.laco, x.laco ? 'em laço' : 'uma vez') + '</div><div><b>Tamanho</b>' + bt('tam', -1, false, 'menor') + bt('tam', 1, false, 'maior') + '</div>';
  if (x.tipo === 'trecho' || x.tipo === 'memoria') h += '<div><b>Trecho</b>' + bt('trviz', -1, false, 'anterior') + bt('trviz', 1, false, 'próximo') + bt('trparte', 1, false, 'partir ao meio') + bt('trjunta', 1, false, 'juntar com o próximo') + '</div>';
  $('lado').innerHTML = h + '</div>';
}
/* ---- acoes ---- */
var T = O.acoes = O.acoes || {};
function para() { if (!x) return; x.tocando = null; x.volt = 0; S.paraTudo(); S.metro.desliga(); apaga(); rodape(); }
E.para = para;
T.ouvir = function () { if (x.tocando) { var era = x.tocando; para(); if (era === 'ouvir') return; } x.tocando = 'ouvir'; rodape(); esperaSom(function () { if (x && x.tocando === 'ouvir') toca(false); }); };
function esperaSom(f) { if (!S.abre()) { O.aviso('Este navegador não toca som.'); return; } if (S.pronto || S.falhou) { f(); return; } O.aviso('Buscando o som do violino', 1500); var foi = false; function vai() { if (!foi) { foi = true; f(); } } S.carrega(vai); setTimeout(vai, 6000); }
/* numa musica com varios andamentos, cada pagina segue o seu, na proporcao do que esta marcado */
function ra() { return O.qDe(x.P, faixa()[0]) / O.qDe(x.P, x.a); }
function toca(junto, t0) {
  var ln = x.ln, f = faixa(), un = O.unid(x.P.ms[f[0]].ts); S.vol = junto ? 0 : 1;
  S.toca(ln, { bpm: x.bpm * ra(), bts: junto ? O.batidas(x.P, f[0], f[1]) : null, t0: t0, segue: !!t0, aoTocar: acende, clique: junto, passo: un.u, comp: un.comp, ana: anacruse(), fim: function (canc) { S.vol = 1; if (canc || !x || !x.tocando) return; if (!x.laco && x.pag < x.pags.length - 1) { x.pag++; desenha(); toca(junto); return; } if (x.laco || junto) { x.volt = (x.volt || 0) + 1; if (junto) conta(function (t) { toca(true, t); }); else toca(false, S.agora() + 0.7); } else para(); } });
}
/* compasso incompleto no comeco da musica */
function anacruse() { var m = x.P.ms[faixa()[0]], d = m.dur / O.TQ, c = O.unid(m.ts).comp; return d < c - 0.02 && x.P.ms.length > 1 ? d : 0; }
/* um compasso de contagem antes de cada volta */
function conta(f) {
  var un = O.unid(x.P.ms[faixa()[0]].ts), n = un.n, u = 60 / x.bpm / ra() * un.u, t0 = S.agora() + 0.25, i, an = anacruse() * 60 / x.bpm / ra(), ini; if (n < 3) n *= 2; if (n > 6) n = 4; ini = t0 + n * u; if (an && an < n * u - 0.05) ini -= an;
  for (i = 0; i < n; i++) if (t0 + i * u < ini - 0.02) S.clique(t0 + i * u, i === 0 ? 2 : 1); grande(Math.round((ini - t0) / u) || n, t0, u); f(ini);
}
function grande(n, t0, u) { var c = $('conta'), i = -1, id; if (!c) { c = document.createElement('div'); c.id = 'conta'; document.body.appendChild(c); } var de = x; id = setInterval(function () { var k = Math.floor((S.agora() - t0) / u); if (!x || x !== de || !x.tocando && !x.preg || k >= n) { clearInterval(id); c.style.display = 'none'; return; } if (k !== i && k >= 0) { i = k; c.textContent = n - k; c.style.display = 'block'; } }, 30); }
T.junto = function () { if (x.tocando) { var era = x.tocando; para(); if (era === 'junto') return; } if (!S.abre()) return; x.tocando = 'junto'; x.volt = 0; rodape(); conta(function (t) { toca(true, t); }); };
T.bpm = function (e) { var q0 = O.unid(x.P.ms[faixa()[0]].ts).u; x.bpm = O.lim((Math.round(x.bpm * ra() / q0) + +e.getAttribute('data-v')) * q0, 18, 320) / ra(); guardaBpm(); if (x.tocando) { var q = x.tocando; para(); T[q === 'ouvir' ? 'ouvir' : 'junto'](); } else rodape(); };
T.bpmsalto = function () { x.bpm = x.bpm < x.alvo ? x.alvo : Math.max(36, Math.round(x.alvo * 0.6 / 2) * 2); guardaBpm(); if (x.tocando) para(); rodape(); };
function guardaBpm() { if (x.tipo === 'trecho' || x.tipo === 'memoria') { A.trecho(x.mus, x.a, x.b).bpm = x.bpm; O.salva(); } if (x.P.estudo) { var u = O.D.est[x.P.estudo.id] || (O.D.est[x.P.estudo.id] = {}); u.bpm = x.bpm; O.salva(); } }
T.dedos = function (e) { x.dedos = +e.getAttribute('data-v'); O.D.cfg.dedos = x.dedos; O.salva(); desenha(); lateral(); };
T.nomes = function () { x.nomes = !x.nomes; O.D.cfg.nomes = x.nomes; O.salva(); desenha(); lateral(); };
T.mem = function (e) { x.mem = +e.getAttribute('data-v'); x.espia = false; desenha(); lateral(); };
T.espia = function () { x.espia = !x.espia; desenha(); lateral(); };
T.laco = function () { x.laco = !x.laco; lateral(); };
T.tam = function (e) { O.D.cfg.tam = O.lim((O.D.cfg.tam || 0) + +e.getAttribute('data-v'), -2, 4); O.salva(); desenha(); };
T.pagina = function (e) { para(); x.pag = O.lim(x.pag + +e.getAttribute('data-v'), 0, x.pags.length - 1); desenha(); window.scrollTo(0, 0); };
function marca(limpo, af, rit) { var antes = x.bpm, m = A.resultado(x.mus, x.a, x.b, limpo, af, rit), t = A.trecho(x.mus, x.a, x.b); x.bpm = t.bpm; if (x.tipo === 'memoria' && limpo && x.mem === 3) { t.mem = 1; O.salva(); } if (limpo || af === null || x.bpm !== antes) O.aviso(m, 4200); if (x.bpm !== antes && x.tocando) para(); rodape(); if (limpo && x.bloco !== undefined) { x.limpos = (x.limpos || 0) + 1; if (x.limpos >= 3 || t.dom) A.feito(x.bloco); } A.registra({ q: x.tipo, m: x.mus, a: x.a, b: x.b, l: limpo ? 1 : 0, v: antes }); }
T.limpo = function () { marca(true, null, null); }; T.errei = function () { marca(false, null, null); };
T.concluir = function () { if (x.bloco !== undefined) { A.feito(x.bloco); } if (x.tipo === 'estudo') { var id = x.P.estudo.id, u = O.D.est[id] || (O.D.est[id] = {}); u.ult = O.dia(); u.n = (u.n || 0) + 1; if (x.sabe) u.ok = 1; O.salva(); } if (x.tipo === 'escala' && x.tom) { O.D.tons[x.tom] = O.dia(); O.salva(); } if (x.tipo === 'passada') { var p = O.D.prog[x.mus]; if (p) { p.passadas = (p.passadas || 0) + 1; O.salva(); } } A.registra({ q: x.tipo, t: x.t }); var v0 = x.volta || '#hoje'; if (location.hash === v0) O.rota(); else location.hash = v0.slice(1); };
T.aprendi = function () { x.sabe = 1; O.aviso('Riscado do livro. O próximo já entra na agenda.'); T.concluir(); };
T.trviz = function (e) { var l = A.trechos(x.mus), i, k = -1; for (i = 0; i < l.length; i++) if (l[i][0] === x.a && l[i][1] === x.b) k = i; k = O.lim(k + +e.getAttribute('data-v'), 0, l.length - 1); troca(l[k][0], l[k][1]); };
function troca(a, b) { location.hash = 'treino/' + encodeURIComponent(x.mus) + '/' + a + '-' + b + (x.bloco !== undefined ? '/' + x.bloco : ''); }
T.trparte = function () { if (x.b === x.a) { O.aviso('Este trecho já é um compasso só.'); return; } var p = O.D.prog[x.mus], m = Math.floor((x.a + x.b) / 2), a = x.a, b = x.b; p.l = [].concat.apply([], O.cada(p.l, function (t) { return t[0] === a && t[1] === b ? [[a, m], [m + 1, b]] : [t]; })); O.salva(); O.aviso('Trecho partido em dois. Domine cada metade e depois junte.'); troca(a, m); };
T.trjunta = function () { var p = O.D.prog[x.mus], i, k = -1; for (i = 0; i < p.l.length; i++) if (p.l[i][0] === x.a && p.l[i][1] === x.b) k = i; if (k < 0 || k >= p.l.length - 1) { O.aviso('Não há trecho depois deste.'); return; } var n = [p.l[k][0], p.l[k + 1][1]]; p.l.splice(k, 2, n); O.salva(); troca(n[0], n[1]); };

/* ---- gravar ---- */
T.gravar = function () {
  if (O.ouvido.gravando()) { O.ouvido.para(function (r) { clearInterval(x.rel); rodape(); if (r && r.d.length > r.sr * 0.8) analisa(r); else { $('rel').innerHTML = ''; O.aviso('Gravação curta demais.'); } }); return; }
  para(); if (!O.ouvido.temMic()) { painelCamera(); return; }
  $('rel').innerHTML = '<div class="rel gravando"><p><b>Abrindo o microfone</b></p></div>';
  O.ouvido.grava(function () { var ini = Date.now(); x.resP = null; rodape(); $('rel2').innerHTML = ''; $('rel').innerHTML = '<div class="rel gravando"><p><b>Gravando.</b> Toque o trecho uma vez, no andamento que quiser. <span id="seg">0 s</span></p><div class="nivel"><i id="niv"></i></div></div>'; x.rel = setInterval(function () { var s = $('seg'); if (s) s.textContent = Math.floor((Date.now() - ini) / 1000) + ' s'; }, 500); }, function (m) { if (m === 'negado') { $('rel').innerHTML = '<div class="rel"><p><b>O microfone está bloqueado.</b> Libere o acesso nas permissões do navegador, ou use um arquivo:</p>' + entradaArquivo() + '</div>'; } else painelCamera(); rodape(); }, function (v) { var n = $('niv'); if (n) n.style.width = Math.min(100, Math.round(Math.sqrt(v) * 110)) + '%'; });
};
function entradaArquivo() { return '<label class="bt forte arq">Gravar com a câmera<input type="file" accept="video/*" capture="camcorder" data-m="arquivo"></label><label class="bt arq">Escolher um arquivo<input type="file" accept="audio/*,video/*" data-m="arquivo"></label>'; }
E.entrada = entradaArquivo;
function painelCamera() { $('rel').innerHTML = '<div class="rel"><p><b>Neste aparelho a gravação passa pela câmera.</b> Só o som interessa, então pode apontar para o teto.</p><ol><li>Toque em Gravar com a câmera. Se aparecer um menu, escolha gravar vídeo.</li><li>Aperte o botão vermelho, toque o trecho uma vez e pare.</li><li>Escolha Usar vídeo. O app tira o som e faz a análise.</li></ol>' + entradaArquivo() + '</div>'; topo(); }
function topo() { var r = $('rel').getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * 0.5) window.scrollTo(0, Math.max(0, window.pageYOffset + r.top - 80)); }
E.arquivo = function (f) { S.renova(); S.abre(); progresso(0, 'Lendo o som'); O.ouvido.arquivo(f, function (r) { analisa(r); }, function (m) { $('rel').innerHTML = '<div class="rel"><p><b>' + (m === 'grande' ? 'O arquivo é grande demais para este aparelho.' : 'Não consegui tirar o som deste arquivo.') + '</b> Grave de novo, mais curto, ou mande um áudio em M4A, MP3 ou WAV.</p>' + entradaArquivo() + '</div>'; }, function (p) { progresso(p, 'Lendo o som'); }); };
function progresso(p, t) { if ($('rel2')) $('rel2').innerHTML = ''; var b = $('prog'); if (!b) { $('rel').innerHTML = '<div class="rel"><p><b id="progt"></b></p><div class="nivel"><i id="prog"></i></div></div>'; b = $('prog'); topo(); } $('progt').textContent = t; b.style.width = Math.round(p * 100) + '%'; }
function analisa(r) {
  var de = x; x.pcm = r; progresso(0.15, 'Ouvindo nota por nota'); O.ouvido.alturas(r, function (p) { if (x === de) progresso(0.15 + p * 0.8, 'Ouvindo nota por nota'); }, function (al) { if (x !== de) return; progresso(0.97, 'Comparando com a partitura'); setTimeout(function () { if (x !== de) return; var R = O.ouvido.compara(al, x.ln, { bpm: x.bpm * ra() }); relatorio(R); }, 30); });
}
E.analisa = analisa;
/* ---- relatorio ---- */
function relatorio(R) {
  if (!R || R.vazio) { $('rel').innerHTML = '<div class="rel"><p><b>Não ouvi o violino.</b> Chegue mais perto do aparelho e grave de novo.</p>' + (O.ouvido.temMic() ? '' : entradaArquivo()) + '</div>'; return; }
  if (R.perdido) { x.res = null; desenha(); $('rel').innerHTML = '<div class="rel"><p><b>O que ouvi não combina com este trecho.</b> Confira se é a parte certa (' + A.comps(faixa()[0], faixa()[1]) + ') e se há barulho de fundo. Tocar mais devagar ajuda.</p></div>'; O.D.conta.grav++; O.salva(); return; }
  x.res = R; x.resP = x.pag; O.D.conta.grav++; A.tendencia(R, x.dd); desenha(); var C = E.conselhos(R, x.ln, x.dd, faixa()[0]);
  $('rel').innerHTML = '<div class="rel res"><div class="notas"><div><b class="g">' + (R.afinacao === null ? '?' : R.afinacao) + '</b><span>afinação</span></div><div><b class="g">' + (R.ritmo === null ? '?' : R.ritmo) + '</b><span>ritmo</span></div><div><b class="g">' + (R.bpm ? O.bat(x.P, R.bpm, faixa()[0]) : '?') + '</b><span>batidas</span></div></div><h2 class="ver">' + C.v + '</h2></div>';
  $('rel2').innerHTML = '<div class="rel fimr"><ol class="cons">' + O.html(C.l, function (c) { return '<li>' + c + '</li>'; }) + '</ol>' + grafico(R) + '<p class="leg"><span class="ok">afinada</span><span class="baixa">baixa</span><span class="alta">alta</span><span class="errada">outra nota</span><span class="falta">não ouvi</span> O número é o desvio em centésimos de semitom. ‹ é cedo, › é tarde.</p><div class="acs"><button class="bt" data-a="minha">Ouvir minha gravação</button>' + (x.tipo !== 'medida' && O.gera.sobMedida(x.P, x.ln, R, faixa()[0]) ? '<button class="bt" data-a="medida">Exercício sob medida</button>' : '') + (O.ouvido.temMic() ? '' : '<label class="bt forte arq">Gravar de novo<input type="file" accept="video/*" capture="camcorder" data-m="arquivo"></label>') + '</div></div>'; topo();
  A.registra({ q: 'gravacao', t: x.t, m: x.mus, af: R.afinacao, r: R.ritmo, v: R.bpm }); if (x.tipo === 'trecho' || x.tipo === 'memoria') { var alvo = x.bpm; if (R.passou && R.bpm && R.bpm < alvo * 0.88) O.aviso('Limpo, mas abaixo do andamento marcado. Tente a ' + O.bat(x.P, alvo, x.a) + '.', 4200); else if (!R.parou) marca(R.passou, R.afinacao, R.ritmo); } O.salva();
}
function grafico(R) { /* andamento nota a nota */
  var p = [], i; for (i = 0; i < R.notas.length; i++) if (R.notas[i].razao && R.u && R.notas[i].razao > 0.3 && R.notas[i].razao < 3) p.push([x.ln[R.notas[i].k].t, 60 / (R.u * R.notas[i].razao)]); if (p.length < 6 || !R.bpm) return ''; var s = [], w = 300, h = 54, t0 = p[0][0], t1 = p[p.length - 1][0] || 1, m = R.bpm; for (i = 0; i < p.length; i++) { var a = 0, n = 0, j; for (j = Math.max(0, i - 2); j <= Math.min(p.length - 1, i + 2); j++) { a += p[j][1]; n++; } s.push([(p[i][0] - t0) / (t1 - t0 || 1) * w, h / 2 - O.lim((a / n / m - 1) * 90, -24, 24)]); }
  return '<figure class="and"><svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" preserveAspectRatio="none" role="img" aria-label="Linha do andamento"><path d="M0 ' + h / 2 + 'H' + w + '" class="meio"/><path d="M' + O.cada(s, function (q) { return Math.round(q[0] * 10) / 10 + ' ' + Math.round(q[1] * 10) / 10; }).join('L') + '" class="lin"/></svg><figcaption>Seu andamento do começo ao fim: acima da linha você correu, abaixo segurou.</figcaption></figure>'; }
E.conselhos = function (R, ln, dd, comp0) {
  var l = [], N = R.notas, i, fora = [], v, porD = {}, cd = [], tm = []; function onde(k) { return 'compasso ' + (ln[k].c + 1); } function nome(k) { return O.nome(ln[k].s, ln[k].a); }
  if (R.passou) v = R.afinacao >= 93 && R.ritmo >= 92 ? 'Limpo e seguro.' : 'Saiu limpo.'; else if (R.parou) v = 'Você tocou até o ' + onde(N[R.ate].k) + '.'; else if (R.travou.length) v = R.travou.length === 1 ? 'Quase: houve uma parada no meio.' : 'O trecho ainda para em ' + R.travou.length + ' lugares.'; else if (R.afinacao >= 80 && (R.ritmo === null || R.ritmo >= 75)) v = R.erradas === 1 ? 'Quase: só uma nota trocada.' : R.erradas ? 'Quase: ' + R.erradas + ' notas trocadas.' : 'Quase: faltaram notas.'; else if (R.afinacao < 80 && R.ritmo !== null && R.ritmo < 75) v = 'Ainda não. Baixe o andamento e resolva um ponto por vez.'; else if (R.afinacao < 80) v = 'O ritmo está bom. O foco agora é a afinação.'; else v = 'A afinação está boa. O foco agora é o ritmo.';
  O.cada(N, function (n) { if (n.nota === 'errada') l.push([90, 'No ' + onde(n.k) + ' era ' + nome(n.k) + ' e soou ' + O.nomeMidi(n.tocou) + '. Confira ' + (dd[n.k] ? 'o ' + (dd[n.k].f || 'zero') + (dd[n.k].f ? 'º dedo' : '') + ' na corda ' + O.CORDA[dd[n.k].k] : 'a armadura') + '.']); else if (n.nota === 'fora' || n.nota === 'quase') fora.push(n); if (dd[n.k] && n.c !== undefined && n.nota !== 'errada' && dd[n.k].f) { var q = dd[n.k].f; (porD[q] = porD[q] || []).push(n.c); } if (n.rit === 'muitocedo' || n.rit === 'cedo') cd.push(n); if (n.rit === 'muitotarde' || n.rit === 'tarde') tm.push(n); });
  O.cada(R.travou, function (t) { l.push([95, 'Você levou ' + String(t.s).replace('.', ',') + ' s a mais para chegar na nota ' + nome(N[t.i].k) + ', no ' + onde(N[t.i].k) + '. É aí que o trecho emperra: estude só a emenda, a nota anterior e essa.']); });
  if (R.recomecou) l.push([40, 'Você recomeçou. Valeu a segunda tentativa.']);
  for (i in porD) if (porD[i].length >= 3) { var md = O.med(porD[i]); if (Math.abs(md) > 13) l.push([70 + Math.abs(md), 'Seu ' + i + 'º dedo está ' + (md < 0 ? 'baixo' : 'alto') + ' quase sempre, em média ' + Math.abs(Math.round(md)) + ' centésimos. ' + (md < 0 ? 'Leve a ponta um tiquinho em direção ao cavalete.' : 'Recue a ponta um tiquinho em direção à voluta.')]); }
  fora.sort(function (a, b) { return Math.abs(b.c) - Math.abs(a.c); }); if (fora[0]) { var f = fora[0], d = dd[f.k]; l.push([60 + Math.abs(f.c) / 4, 'A nota mais desafinada foi ' + nome(f.k) + ', no ' + onde(f.k) + ': ' + Math.abs(Math.round(f.c)) + ' centésimos ' + (f.c < 0 ? 'baixa' : 'alta') + (d && d.f ? ', com o ' + d.f + 'º dedo na corda ' + O.CORDA[d.k] + (d.muda ? ', logo depois de uma mudança de posição' : '') : '') + '.']); }
  if (cd.length > tm.length && cd.length >= 2) l.push([58 + cd.length * 3, 'Você adiantou ' + cd.length + ' notas, a maior parte no ' + onde(comum(cd, ln)) + '. Conte em voz alta a subdivisão ali.']); else if (tm.length >= 2) l.push([58 + tm.length * 3, 'Você atrasou ' + tm.length + ' notas, a maior parte no ' + onde(comum(tm, ln)) + '. Prepare o dedo antes.']);
  if (R.deriva > 7) l.push([66, 'Você acelerou uns ' + Math.round(R.deriva) + '% do começo para o fim. Ligue o clique que cala e segure o pulso.']); else if (R.deriva < -7) l.push([64, 'Você foi freando, uns ' + Math.round(-R.deriva) + '% até o fim. O andamento está acima do que a mão quer hoje.']);
  if (R.faltou > 0 && !R.parou) l.push([50, 'Não ouvi ' + (R.faltou === 1 ? 'uma nota' : R.faltou + ' notas') + '. Pode ser nota fraca ou engolida.']);
  if (Math.abs(R.desvio) >= 12) l.push([55, 'O violino inteiro está ' + Math.abs(R.desvio) + ' centésimos ' + (R.desvio < 0 ? 'abaixo' : 'acima') + ' do diapasão. Isso não descontou pontos, mas afine as cordas.']);
  l.sort(function (a, b) { return b[0] - a[0]; }); l = O.cada(l.slice(0, 3), function (q) { return q[1]; }); if (!l.length) l.push(R.passou ? 'Nada a corrigir neste andamento. Suba ou toque de cor.' : 'Repita prestando atenção nas notas coloridas.'); return { v: v, l: l };
};
function comum(l, ln) { var c = {}, m = 0, r = l[0].k; O.cada(l, function (n) { var k = ln[n.k].c; c[k] = (c[k] || 0) + 1; if (c[k] > m) { m = c[k]; r = n.k; } }); return r; }
T.minha = function () { if (!x.pcm || !S.abre()) return; if (x.tocando) { para(); return; } var c = S.ctx(), b = c.createBuffer(1, x.pcm.d.length, x.pcm.sr), d = b.getChannelData(0), m = 0, i, s = c.createBufferSource(), g = c.createGain(); for (i = 0; i < d.length; i += 7) m = Math.max(m, Math.abs(x.pcm.d[i])); for (i = 0; i < d.length; i++) d[i] = x.pcm.d[i]; s.buffer = b; g.gain.value = Math.min(6, 0.75 / (m || 1)); s.connect(g); g.connect(c.destination); var t0 = c.currentTime + 0.05; s.start(t0); x.tocando = 'minha'; var N = x.res ? x.res.notas.filter(function (n) { return n.a !== undefined; }) : [], k = 0, de = x; var id = setInterval(function () { if (!x || x !== de || x.tocando !== 'minha') { clearInterval(id); try { s.stop(0); } catch (e) {} return; } var t = c.currentTime - t0; while (k < N.length && N[k].a <= t) { acende(N[k].k); k++; } if (t > b.duration) { clearInterval(id); para(); } }, 40); };
T.medida = function () { var Q = O.gera.sobMedida(x.P, x.ln, x.res, faixa()[0]); if (!Q) return; var v = location.hash; E.abre({ P: Q, t: 'Exercício sob medida', s: 'Feito com as passagens que falharam na sua gravação. Cada uma aparece lenta, em dois ritmos trocados e no ritmo certo.', tipo: 'medida', bpm: Q.q, alvo: Math.round(Q.q * 1.5), volta: v, dedos: 2 }); window.scrollTo(0, 0); E.medida = true; };
})();
