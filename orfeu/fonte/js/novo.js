/* novo.js: teste do visual comercial. so liga com ?visual=novo no endereco; sem isso o app fica como sempre foi. */
(function () {
'use strict';
if (!/[?&]visual=novo/.test(location.search)) return;
document.documentElement.className += ' novo';
var esc = O.esc || function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
function $(i) { return document.getElementById(i); }
var N = O.novo = {};
/* a tela Hoje abre com a musica: o trecho do dia escrito na folha */
N.hoje = function (d, m, prox, feitos) {
  var t = $('tela'), cab = t.querySelector('.cab'), barra = t.querySelector('.barra'), prog = t.querySelector('.prog'), vez = t.querySelector('.vez'), bt = prog.querySelector('.bt.largo'), P = m && O.partitura(O.D.atual), l, x, i, p, h = document.createElement('section');
  if (!P) return; l = O.agenda.trechos(O.D.atual); p = O.D.prog[O.D.atual]; x = l[0]; for (i = 0; i < l.length; i++) { var q = p.t[l[i][0] + '-' + l[i][1]]; if (!q || !q.dom) { x = l[i]; break; } }
  h.className = 'capa1' + (m.t.length > 34 ? ' c3' : m.t.length > 17 ? ' c2' : ''); h.innerHTML = '<div class="c1t"><p class="c1d">' + cab.querySelector('.sub').innerHTML + '</p><h1>' + esc(m.t) + '</h1><p class="c1a">' + esc(m.c) + '</p></div><a class="c1f" href="#treino/' + encodeURIComponent(O.D.atual) + '/' + x[0] + '-' + x[1] + '"><span class="pt" id="svg1"></span><span class="c1l">Trecho de hoje: ' + (x[1] > x[0] ? 'compassos ' + (x[0] + 1) + ' a ' + (x[1] + 1) : 'compasso ' + (x[0] + 1)) + '</span></a><div class="c1b"></div>';
  t.insertBefore(h, cab); t.removeChild(cab); var b = h.querySelector('.c1b');
  if (bt) { bt.innerHTML = feitos ? 'Continuar o treino' : 'Começar o treino'; b.appendChild(bt); } b.appendChild(barra);
  var tr = document.createElement('div'); tr.className = 'c1p'; tr.innerHTML = '<span>' + vez.querySelector('.tr').innerHTML + '</span><a href="#musicas">Trocar de música</a>'; h.querySelector('.c1t').appendChild(tr);
  vez.innerHTML = '<h2>Programa de hoje</h2><span>' + feitos + ' de ' + d.b.length + ' feitos</span>';
  desenha(P, x);
  N.refaz = function () { if ($('svg1')) desenha(P, x); };
};
function desenha(P, x) { var w = window.innerWidth, c = $('svg1'), L = c.clientWidth; c.innerHTML = O.pauta(P, { a: x[0], b: x[1], larg: Math.max(260, L), sp: w < 480 ? 7.6 : w < 760 ? 9 : 11, num: false }).svg; }
window.addEventListener('resize', function () { if (N.refaz) N.refaz(); }, false);
/* no celular, quatro lugares e "Mais" */
N.nav = function () {
  var b = $('braco'), l = b.getElementsByTagName('a'), m = $('mais'), i, fora = false; if (!m) { m = document.createElement('button'); m.id = 'mais'; m.type = 'button'; m.innerHTML = 'Mais'; m.onclick = function () { var on = b.className !== 'aberto'; b.className = on ? 'aberto' : ''; m.setAttribute('aria-expanded', on ? 'true' : 'false'); }; for (i = 0; i < l.length; i++) if (l[i].getAttribute('href') === '#aulas') { b.insertBefore(m, l[i]); break; } }
  b.className = ''; m.setAttribute('aria-expanded', 'false'); for (i = 0; i < l.length; i++) if (l[i].className === 'on' && /aulas|metodos|ferramentas|progresso/.test(l[i].getAttribute('href'))) fora = true; m.className = fora ? 'on' : '';
};
})();
