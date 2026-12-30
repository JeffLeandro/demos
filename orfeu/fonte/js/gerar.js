/* gerar.js: escalas, arpejos, mudancas de posicao, aquecimento e o exercicio sob medida. */
(function () {
'use strict';
var TQ = O.TQ, G = O.gera = {};
var DEG = { maior: [0, 2, 4, 5, 7, 9, 11], natural: [0, 2, 3, 5, 7, 8, 10], harmonica: [0, 2, 3, 5, 7, 8, 11], melodica: [0, 2, 3, 5, 7, 9, 11] };
var NAT = [0, 2, 4, 5, 7, 9, 11];
function tom(l, a, modo) { var q = [0, 2, 4, -1, 1, 3, 5][l] + 7 * a; return modo === 'maior' ? q : q - 3; }
G.tom = tom;
/* nota do grau g (0 = tonica) acima do degrau s0, no modo */
function grau(s0, a0, modo, g) { var o = Math.floor(g / 7), k = g - o * 7, m0 = O.midi(s0, a0), s = s0 + g, m = m0 + 12 * o + DEG[modo][k]; return { s: s, a: m - O.midi(s, 0), m: m }; }
function base(l, a) { var s = 21 + l; while (O.midi(s, a) < 55) s += 7; return s; }
G.base = base;
/* sequencia de alturas vira musica com um ritmo e ligaduras */
function monta(t, f, seq, op) {
  /* op.r: lista de duracoes que se repete (em seminimas); op.lig: quantas notas por arco; op.fim: ultima nota longa */
  var ms = [[]], pos = 0, i, k = 0, comp = (op.ts || [4, 4]), cap = comp[0] * 4 / comp[1], r = op.r || [0.5], lig = op.lig || 1, nl = 0;
  for (i = 0; i < seq.length; i++) {
    var d = r[k % r.length], n = seq[i], e; k++; if (n.d) d = n.d; if (i === seq.length - 1 && op.fim !== false) { d = cap - pos; if (d <= 0.01) { d = cap; pos = 0; ms.push([]); } if (d < 1 && seq.length > 4) { /* completa com pausa */ } }
    if (pos + d > cap + 0.001) { if (cap - pos > 0.001) ms[ms.length - 1].push({ ps: [], d: (cap - pos) * TQ }); ms.push([]); pos = 0; nl = 0; }
    e = { ps: n.r ? [] : [{ s: n.s, a: n.a }], d: d * TQ }; if (n.ps) e.ps = n.ps;
    if (!n.r) { if (lig > 1 && (i < seq.length - 1 || op.fim === false)) { if (nl === 0) e.pre = '('; nl++; if (nl === lig) { e.pos = ')'; nl = 0; } } if (n.fg !== undefined) e.pre = (e.pre || '') + '!' + n.fg + '!'; if (n.v) e.pre = (e.pre || '') + n.v; }
    ms[ms.length - 1].push(e); pos += d; if (Math.abs(pos - cap) < 0.001 && i < seq.length - 1) { ms.push([]); pos = 0; }
  }
  if (nl > 0) { var ul = ms[ms.length - 1], z = ul.length - 1; if (lig > 1) { /* fecha arco aberto na penultima */ var ach = false, mi = ms.length - 1; while (mi >= 0 && !ach) { for (z = ms[mi].length - 1; z >= 0; z--) { if (mi === ms.length - 1 && z === ms[mi].length - 1) continue; if (ms[mi][z].ps.length && !ms[mi][z].pos) { ms[mi][z].pos = ')'; ach = true; break; } } mi--; } } }
  if (!ms[ms.length - 1].length) ms.pop();
  var P = O.abc(O.escreveAbc({ t: t, ts: comp, q: op.q || 60, f: f, ms: ms })); P.gerado = true; if (op.co) { var z2 = 0; O.cada(P.ms, function (m) { O.cada(m.ev, function (e2) { if (!e2.r) { if (seq[z2] && seq[z2].co !== undefined) e2.co = seq[z2].co; z2++; } }); }); } return P;
}
G.monta = monta;
G.PADROES = [
  { id: 'min', n: 'Notas longas', r: [2], lig: 1, d: 'Uma nota por arco, dois tempos cada. O arco inteiro, do talão à ponta.' },
  { id: 'sem', n: 'Uma por tempo', r: [1], lig: 1, d: 'Uma nota por clique. O ataque cai em cima do clique, nunca antes.' },
  { id: 'lig2', n: 'Duas ligadas', r: [1], lig: 2, d: 'Duas notas por arco. Cada nota ganha exatamente meio arco.' },
  { id: 'col', n: 'Colcheias, quatro por arco', r: [0.5], lig: 4, d: 'Quatro notas por arco. O dedo cai junto do clique, o arco não percebe.' },
  { id: 'pont', n: 'Ritmo pontuado', r: [0.75, 0.25], lig: 1, d: 'Longa e curta. A curta gruda na próxima.' },
  { id: 'pinv', n: 'Pontuado invertido', r: [0.25, 0.75], lig: 1, d: 'Curta e longa. É o melhor remédio para dedo preguiçoso.' },
  { id: 'lig8', n: 'Oito por arco', r: [0.5], lig: 8, d: 'Oito notas por arco, som sem emenda. Economize arco no começo.' },
  { id: 'semi', n: 'Semicolcheias', r: [0.25], lig: 4, d: 'Quatro notas por clique. Só suba o andamento se estiver limpo.' }
];
G.escala = function (l, a, modo, oit, pad, bpm) {
  var s0 = base(l, a), seq = [], i, n = oit * 7, desc = modo === 'melodica' ? 'natural' : modo, p = typeof pad === 'string' ? O.acha(G.PADROES, function (x) { return x.id === pad; }) || G.PADROES[1] : pad || G.PADROES[1], top;
  while (oit > 1 && grau(s0, a, modo === 'maior' ? 'maior' : modo, n).m > 96) { oit--; n = oit * 7; }
  for (i = 0; i <= n; i++) seq.push(grau(s0, a, modo, i)); for (i = n - 1; i >= 0; i--) seq.push(grau(s0, a, desc, i)); top = O.nome(28 + l, a);
  var P = monta('Escala de ' + top + ' ' + nomeModo(modo), tom(l, a, modo), seq, { r: p.r, lig: p.lig, q: bpm || 60 }); P.oit = oit; return P;
};
function nomeModo(m) { return m === 'maior' ? 'maior' : m === 'harmonica' ? 'menor harmônica' : m === 'melodica' ? 'menor melódica' : 'menor natural'; }
G.nomeModo = nomeModo;
G.arpejo = function (l, a, modo, oit, bpm, lig) {
  var s0 = base(l, a), seq = [], g = [0, 2, 4], i, o; for (o = 0; o < oit; o++) for (i = 0; i < 3; i++) seq.push(grau(s0, a, modo === 'maior' ? 'maior' : 'natural', g[i] + 7 * o)); seq.push(grau(s0, a, modo === 'maior' ? 'maior' : 'natural', 7 * oit)); for (i = seq.length - 2; i >= 0; i--) seq.push(seq[i]);
  return monta('Arpejo de ' + O.nome(28 + l, a) + ' ' + (modo === 'maior' ? 'maior' : 'menor'), tom(l, a, modo === 'maior' ? 'maior' : 'menor'), seq, { ts: [3, 4], r: [1], lig: lig || 3, q: bpm || 60 });
};
/* arpejos da escala inteira: tonica, relativo, subdominante, setima diminuta, dominante com setima */
G.arpejos = function (l, a, modo, bpm) {
  var s0 = base(l, a), m = modo === 'maior' ? 'maior' : 'harmonica', gr = modo === 'maior' ? [[0, 2, 4, 7], [-2, 0, 2, 5], [0, 3, 5, 7], [-1, 1, 3, 5], [-3, -1, 1, 3], [0, 2, 4, 7]] : [[0, 2, 4, 7], [0, 2, 5, 7], [0, 3, 5, 7], [-1, 1, 3, 5], [-3, -1, 1, 3], [0, 2, 4, 7]], seq = [], ok = true;
  O.cada(gr, function (c) { O.cada(c, function (g) { if (grau(s0, a, m, g).m < 55) ok = false; }); }); if (!ok) s0 += 7;
  O.cada(gr, function (c) { var i, l2 = c.concat([c[2], c[1], c[0], c[1]]); for (i = 0; i < 8; i++) seq.push(grau(s0, a, m, l2[i])); }); seq.push(grau(s0, a, m, 0));
  return monta('Arpejos no tom de ' + O.nome(28 + l, a) + ' ' + (modo === 'maior' ? 'maior' : 'menor'), tom(l, a, modo === 'maior' ? 'maior' : 'menor'), seq, { r: [0.5], lig: 4, q: bpm || 60 });
};
G.tercas = function (l, a, modo, oit, bpm) { var s0 = base(l, a), m = modo === 'maior' ? 'maior' : 'natural', seq = [], i, n = oit * 7; for (i = 0; i <= n - 2; i++) { seq.push(grau(s0, a, m, i)); seq.push(grau(s0, a, m, i + 2)); } for (i = n; i >= 2; i--) { seq.push(grau(s0, a, m, i)); seq.push(grau(s0, a, m, i - 2)); } seq.push(grau(s0, a, m, 0)); return monta('Terças quebradas em ' + O.nome(28 + l, a) + ' ' + (modo === 'maior' ? 'maior' : 'menor'), tom(l, a, m === 'maior' ? 'maior' : 'menor'), seq, { r: [0.5], lig: 4, q: bpm || 60 }); };
/* mudancas de posicao numa corda, de p1 para p2, no tom f */
G.mudanca = function (k, p1, p2, f, bpm) {
  var AS = [25, 29, 33, 37], km = O.acTom(f), seq = [], par = [[1, 1], [2, 2], [3, 3], [4, 4], [1, 2], [1, 3], [1, 4]]; function nt(p, d) { var s = AS[k] + p - 1 + d, a = km[((s % 7) + 7) % 7]; return { s: s, a: a, m: O.midi(s, a), fg: d, co: k }; }
  O.cada(par, function (q) { var A = nt(p1, q[0]), B = nt(p2, q[1]); if (B.m > 100) return; seq.push(d(A, 1), d(B, 1), d(A, 1), d(B, 1)); }); function d(x, t) { return { s: x.s, a: x.a, m: x.m, fg: x.fg, co: x.co, d: t }; }
  var P = monta('Mudança da ' + p1 + 'ª para a ' + p2 + 'ª posição, corda ' + O.CORDA[k], f, seq, { r: [1], lig: 2, q: bpm || 54, co: 1, fim: false }); P.mx = p2; return P;
};
G.cordasSoltas = function (bpm) { var seq = [], i, k = [25, 29, 33, 37, 33, 29, 25]; for (i = 0; i < k.length; i++) seq.push({ s: k[i], a: 0, d: 4, fg: 0 }); return monta('Cordas soltas, arco inteiro', 1, seq, { r: [4], q: bpm || 60, fim: false }); };
/* quarto dedo contra a corda solta */
G.quartoDedo = function (bpm) { var seq = [], k, AS = [25, 29, 33], T = [29, 33, 37]; for (k = 0; k < 3; k++) { var x = { s: T[k], a: 0 }; seq.push({ s: x.s, a: 0, d: 2, fg: 0, co: k + 1 }, { s: x.s, a: 0, d: 2, fg: 4, co: k }, { s: AS[k] + 2, a: O.acTom(1)[(AS[k] + 2) % 7], d: 1, fg: 2, co: k }, { s: AS[k] + 3, a: O.acTom(1)[(AS[k] + 3) % 7], d: 1, fg: 3, co: k }, { s: x.s, a: 0, d: 2, fg: 4, co: k }); } return monta('Quarto dedo igual à corda solta', 1, seq, { r: [1], q: bpm || 56, co: 1, fim: false }); };
/* trinado medido */
G.dedoCorda = function (k, f, bpm) { var AS = [25, 29, 33, 37], km = O.acTom(f), seq = [], par = [[0, 1], [1, 2], [2, 3], [3, 4]]; O.cada(par, function (q) { var i, a = AS[k] + q[0], b = AS[k] + q[1]; for (i = 0; i < 4; i++) seq.push(n(a, q[0]), n(b, q[1])); function n(s, d) { return { s: s, a: q[0] === 0 && s === a ? 0 : km[s % 7], fg: d, co: k }; } }); return monta('Dedos independentes, corda ' + O.CORDA[k], f, seq, { r: [0.5], lig: 8, q: bpm || 60, co: 1 }); };

/* ---- exercicio sob medida: isola as passagens que falharam ---- */
G.sobMedida = function (P, ln, R, a) {
  var ns = ln.filter(function (x) { return !x.r; }), pio = [], i, o, f = P.ms[a].f, seq = [], usados = {}, mot = [];
  for (i = 0; i < R.notas.length; i++) { o = R.notas[i]; if (o.k === undefined || o.ac) continue; var g = o.falta ? 30 : o.nota === 'errada' ? 60 : o.nota === 'fora' ? 45 : o.nota === 'quase' ? 28 : 0; if (o.rit === 'muitocedo' || o.rit === 'muitotarde') g += 32; else if (o.rit === 'cedo' || o.rit === 'tarde') g += 14; if (g >= 26) pio.push({ i: i, g: g, rit: !(o.nota === 'errada' || o.nota === 'fora' || o.nota === 'quase' || o.falta) }); }
  if (!pio.length) return null; pio.sort(function (x, y) { return y.g - x.g; });
  O.cada(pio, function (p) { if (mot.length >= 3 || usados[p.i] || usados[p.i - 1] || usados[p.i + 1]) return; usados[p.i] = 1; mot.push(p); }); mot.sort(function (x, y) { return x.i - y.i; });
  function nt(x, d) { return { s: x.s, a: x.a, d: d }; }
  O.cada(mot, function (p) {
    var A = ns[p.i - 1] || ns[p.i + 1], B = ns[p.i], C = ns[p.i + 1] || A, D = ns[p.i + 2] || C; if (!A || !B) return; var t = p.i - 1 < 0 ? [B, C, D, C] : [A, B, C, B];
    if (!p.rit) seq.push(nt(t[0], 2), nt(t[1], 2), nt(t[0], 1), nt(t[1], 1), nt(t[0], 1), nt(t[1], 1)); seq.push(nt(t[0], 0.75), nt(t[1], 0.25), nt(t[2], 0.75), nt(t[3], 0.25), nt(t[0], 0.25), nt(t[1], 0.75), nt(t[2], 0.25), nt(t[3], 0.75)); seq.push(nt(t[0], 0.5), nt(t[1], 0.5), nt(t[2], 0.5), nt(t[3], 0.5), nt(t[0], 0.5), nt(t[1], 0.5), nt(t[2], 1));
  });
  if (!seq.length) return null; var Q = monta('Exercício sob medida', f, seq, { r: [1], q: Math.max(44, Math.round((R.bpm || 60) * 0.7)), fim: false }); Q.motivos = O.cada(mot, function (p) { return { k: R.notas[p.i].k, rit: p.rit }; }); return Q;
};
})();
