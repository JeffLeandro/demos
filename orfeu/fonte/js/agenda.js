/* agenda.js: guarda o caminho do aluno e monta o programa de cada dia. */
(function () {
'use strict';
var A = O.agenda = {}, G = O.gera;
/* ---- dados ---- */
O.D = null;
var NOVO = { v: 1, cfg: { nivel: 5, mx: 3, quarto: true, min: 50, la: 440, dedos: 1, nomes: false, dias: [1, 1, 1, 1, 1, 1, 1], fixos: [], tam: 0 }, atual: null, mus: {}, ord: [], prog: {}, est: {}, aulas: {}, dias: {}, tend: {}, log: [], tons: {}, conta: { limpos: 0, grav: 0 } };
O.abreDados = function () { var d = O.le('dados'), k; O.D = d && d.v ? d : JSON.parse(JSON.stringify(NOVO)); for (k in NOVO) if (O.D[k] === undefined) O.D[k] = JSON.parse(JSON.stringify(NOVO[k])); for (k in NOVO.cfg) if (O.D.cfg[k] === undefined) O.D.cfg[k] = NOVO.cfg[k]; O.som.la = O.D.cfg.la; return !d; };
var tmr = null; O.salva = function () { if (tmr) return; tmr = setTimeout(function () { tmr = null; if (!O.poe('dados', O.D) && !O.avisouCheio) { O.avisouCheio = true; if (O.aviso) O.aviso('O aparelho não deixou guardar. Se o Safari estiver em navegação privada, abra em uma aba normal.'); } }, 250); };
/* ---- musicas guardadas ---- */
O.minha = function (id) { return O.D.mus[id] || null; };
O.guardaMusica = function (id, m, abc) { O.poe('m:' + id, abc); if (!O.D.mus[id]) O.D.ord.unshift(id); m.em = m.em || O.dia(); O.D.mus[id] = m; O.salva(); };
O.tiraMusica = function (id) { O.tira('m:' + id); delete O.D.mus[id]; delete O.D.prog[id]; O.D.ord = O.D.ord.filter(function (x) { return x !== id; }); if (O.D.atual === id) O.D.atual = O.D.ord[0] || null; delete cache[id]; O.salva(); };
var cache = {}; O.partitura = function (id) { if (cache[id]) return cache[id]; var m = O.D.mus[id], abc = O.le('m:' + id); if (!m || !abc) return null; var P = O.abc('X:1\nT:' + m.t + '\n' + abc); if (m.tr) P = O.transpor(P, m.tr); P.id = id; P.t = m.t; P.c = m.c; if (m.q) P.q = m.q; return (cache[id] = P); };
O.esquece = function (id) { delete cache[id]; };
/* ---- progresso por trecho ---- */
A.trechos = function (id) { var p = O.D.prog[id], P; if (!p) p = O.D.prog[id] = { t: {}, l: null, passadas: 0 }; if (!p.l) { P = O.partitura(id); if (!P) return []; p.l = O.cada(O.trechos(P), function (x) { return [x.a, x.b]; }); O.salva(); } return p.l; };
A.alvoBpm = function (P, a) { return Math.max(40, O.qDe(P, a)); };
A.trecho = function (id, a, b) { var p = O.D.prog[id] || (O.D.prog[id] = { t: {}, l: null, passadas: 0 }), k = a + '-' + b, t = p.t[k]; if (!t) { var P = O.partitura(id), al = P ? A.alvoBpm(P, a) : 72; t = p.t[k] = { bpm: Math.max(36, Math.round(al * 0.6 / 2) * 2), ac: 0, er: 0, v: 0, iv: 0, prox: null, ult: null, dom: 0, af: null, rit: null, mem: 0 }; } return t; };
/* depois de cada passada: sobe, repete ou desce */
A.resultado = function (id, a, b, limpo, af, rit) {
  var t = A.trecho(id, a, b), P = O.partitura(id), al = A.alvoBpm(P, a), h = O.dia(), msg; t.v++; t.ult = h; if (af !== null && af !== undefined) t.af = af; if (rit !== null && rit !== undefined) t.rit = rit;
  if (limpo) { t.er = 0; t.ac++; O.D.conta.limpos++; if (t.ac >= 3) { if (t.bpm >= al) { var S = [2, 5, 12, 30, 60]; t.dom = 1; t.prox = O.maisDias(h, S[Math.min(t.iv, 4)]); t.iv++; t.ac = 0; msg = 'Trecho dominado no andamento. Ele volta para revisão em ' + O.entre(h, t.prox) + ' dias.'; } else { var n = Math.min(al, t.bpm + Math.max(4, Math.round(al * 0.07))); msg = 'Três vezes limpo. Sobe de ' + O.bat(P, t.bpm, a) + ' para ' + O.bat(P, n, a) + '.'; t.bpm = n; t.ac = 0; } } else msg = 'Limpo. ' + (t.ac === 1 ? 'Faltam mais duas' : 'Falta mais uma') + ' para subir o andamento.'; }
  else { t.ac = 0; t.er++; if (t.dom && t.er >= 1) { t.dom = 0; t.iv = Math.max(0, t.iv - 2); } if (t.er >= 2) { var d = Math.max(30, Math.round(t.bpm * 0.9)); msg = 'Duas vezes com erro: desce de ' + O.bat(P, t.bpm, a) + ' para ' + O.bat(P, d, a) + '. Devagar e certo ensina a mão; rápido e errado também ensina, mas ensina o erro.'; t.bpm = d; t.er = 0; } else msg = 'Sem problema. Repita no mesmo andamento, prestando atenção só no ponto marcado.'; }
  O.salva(); return msg;
};
/* proximo trecho: revisao vencida, depois o mais adiantado em estudo, depois um novo */
A.escolhe = function (id, dia, n) {
  var l = A.trechos(id), r = [], i, p = O.D.prog[id]; function g(x) { return p.t[x[0] + '-' + x[1]]; }
  for (i = 0; i < l.length; i++) { var t = g(l[i]), nt = 0; if (t && t.dom) nt = t.prox && t.prox <= dia ? 60 + Math.min(20, O.entre(t.prox, dia)) : -50; else if (t && t.v) nt = 50 - i * 0.1 - (t.ult === dia ? 12 : 0); else nt = 30 - i; r.push({ a: l[i][0], b: l[i][1], i: i, n: nt, t: t }); }
  r.sort(function (x, y) { return y.n - x.n; }); return r.slice(0, n || 1);
};
A.andamento = function (id) { var l = A.trechos(id), p = O.D.prog[id], s = 0, d = 0, P = O.partitura(id); if (!l.length || !P) return { pc: 0, dom: 0, n: 0 }; O.cada(l, function (x) { var t = p.t[x[0] + '-' + x[1]]; if (!t) return; if (t.dom) { s += 1; d++; } else if (t.v) s += O.lim((t.bpm / A.alvoBpm(P, x[0]) - 0.5) * 1.6, 0.05, 0.9); }); return { pc: Math.round(s / l.length * 100), dom: d, n: l.length }; };

/* ---- o que a musica pede ---- */
A.pede = function (P) { if (P.pd) return P.pd; var r = O.perfil(P, { mx: 5 }), v = {}; v[1] = O.lim(r.pos * 2.4, 0, 1.4); v[2] = O.lim(r.dup * 5, 0, 1.5); v[4] = O.lim((r.nps - 3) * 0.35, 0, 1.3); v[8] = O.lim((r.arp + r.sal) * 1.8, 0, 1.2); v[16] = O.lim(r.esc * 1.2, 0, 1); v[32] = O.lim(r.tri * 14, 0, 1.2); v[64] = O.lim(r.leg * 1.4, 0, 1.2); v[128] = O.lim(r.cor * 1.8, 0, 1.2); r.v = v; P.pd = r; return r; };
A.MOTIVO = { 1: 'sua música sai da primeira posição', 2: 'sua música tem cordas duplas', 4: 'sua música tem notas rápidas', 8: 'sua música salta muito', 16: 'sua música anda por graus, como escala', 32: 'sua música tem trinados', 64: 'sua música é cheia de ligaduras', 128: 'sua música troca muito de corda' };
var EST = null; A.estudos = function (d) { if (d) EST = d; return EST; };
/* ordena um estudo por metodo, do mais util para o menos */
A.metodosDoDia = function (P, dia) {
  if (!EST) return []; var c = O.D.cfg, pd = P ? A.pede(P) : null, r = [], k, rnd = O.sorte('met' + dia), ont = O.maisDias(dia, -1), aont = O.maisDias(dia, -2);
  for (k in EST) if (EST.hasOwnProperty(k)) {
    var l = EST[k], be = null, i; for (i = 0; i < l.length; i++) { var e = l[i], u = O.D.est[e[0]], s = 0; if (u && u.ok) continue; s -= Math.abs(e[2] - c.nivel) * (e[2] > c.nivel ? 1.7 : 0.9); if (e[3] > c.mx) s -= 3 + (e[3] - c.mx); if (u && u.ult && u.ult < dia) s += 2.2; s -= i * 0.035; if (!be || s > be.s) be = { s: s, e: e }; }
    if (!be) continue; var t = be.e[4], por = 0, mp = 0, b; if (pd) for (b in pd.v) if (t & b) { be.s += pd.v[b] * 1.3; if (pd.v[b] > mp) { mp = pd.v[b]; por = +b; } } if (O.D.est['@' + k] === ont) be.s -= 1.6; if (O.D.est['@' + k] === aont) be.s -= 0.6; if (c.fixos.indexOf(k) >= 0) be.s += 5; be.s += rnd() * 1.1; r.push({ met: k, id: be.e[0], n: be.e[1], nv: be.e[2], s: be.s, por: por });
  } r.sort(function (x, y) { return y.s - x.s; }); return r;
};

/* ---- programa do dia ---- */
function tomDe(P, a) { var m = P ? P.ms[a || 0] : null, f = m ? m.f - (m.md || 0) : 0, modo = m ? m.modo : 'maior', t; if (Math.abs(f) > 5) f = f > 0 ? 5 : -5; t = O.tonica(f, modo); return { l: t.l, a: t.a, modo: modo, f: f }; }
A.tomDe = tomDe;
A.TIPOS = { soltas: 'Aquecer', dedos: 'Aquecer', quarto: 'Aquecer', escala: 'Escala', arpejo: 'Arpejos', tercas: 'Terças', mudanca: 'Mudança de posição', metodo: 'Método', paz: 'Metrônomo', trecho: 'Trecho', memoria: 'De cor', passada: 'Do começo ao fim', pausa: 'Pausa', leitura: 'Leitura à primeira vista' };
A.receita = function (min, dia) {
  var d = O.deDia(dia).getDay(), sab = d === 6; if (min <= 10) return [['escala', 3], ['trecho', 5], ['passada', 2]];
  if (min <= 25) return sab ? [['aquece', 3], ['escala', 4], ['paz', 4], ['trecho', 8], ['passada', 6]] : [['aquece', 3], ['escala', 5], ['paz', 4], ['trecho', 9], ['memoria', 4]];
  if (min <= 50) return sab ? [['aquece', 4], ['escala', 7], ['paz', 6], ['trecho', 12], ['memoria', 6], ['passada', 10], ['leitura', 5]] : [['aquece', 4], ['escala', 8], ['metodo', 12], ['paz', 5], ['trecho', 14], ['memoria', 7]];
  return sab ? [['aquece', 6], ['escala', 12], ['metodo', 14], ['paz', 8], ['pausa', 5], ['trecho', 16], ['memoria', 9], ['passada', 12], ['leitura', 8]] : [['aquece', 6], ['escala', 12], ['metodo', 14], ['paz', 8], ['pausa', 5], ['trecho', 15], ['metodo', 12], ['trecho', 10], ['memoria', 8]];
};
A.gera = function (dia, min, antigos) {
  var D = O.D, id = D.atual, P = id ? O.partitura(id) : null, rec = A.receita(min, dia), rnd = O.sorte('dia' + dia + (id || '')), nd = Math.floor(O.deDia(dia) / 864e5), esc = P ? A.escolhe(id, dia, 3) : [], T = tomDe(P, esc[0] ? esc[0].a : 0), pd = P ? A.pede(P) : null, mets = A.metodosDoDia(P, dia), im = 0, it = 0, r = [], ja = {}, c = D.cfg;
  O.cada(antigos || [], function (b) { if (b.ok) ja[b.papel] = (ja[b.papel] || []).concat([b]); });
  O.cada(rec, function (q, n) {
    var papel = q[0], mi = q[1], b = null; if (ja[papel] && ja[papel].length) { b = ja[papel].shift(); r.push(b); if (papel === 'trecho') it++; if (papel === 'metodo') im++; return; }
    if (papel === 'aquece') { var w = ['soltas', c.mx >= 3 && (!pd || pd.v[1] > 0.2) ? 'mudanca' : 'dedos', c.quarto ? 'quarto' : 'soltas', 'dedos'][nd % 4]; b = w === 'soltas' ? { tipo: 'soltas', t: 'Cordas soltas com o arco inteiro', s: 'Quatro tempos por arco. Procure um som igual do talão à ponta.', p: {} } : w === 'quarto' ? { tipo: 'quarto', t: 'Quarto dedo contra a corda solta', s: 'O quarto dedo tem que soar igual à corda solta vizinha.', p: {} } : w === 'mudanca' ? mudanca(nd, T) : { tipo: 'dedos', t: 'Dedos independentes na corda ' + O.CORDA[1 + nd % 3], s: 'Levante pouco, desça com decisão. O polegar fica solto.', p: { k: 1 + nd % 3, f: T.f } }; }
    else if (papel === 'escala') { var oit = c.mx >= 5 && c.nivel >= 6 ? 3 : 2, tp = nd % 4, nm = O.nome(28 + T.l, T.a), pads = c.nivel <= 3 ? ['min', 'sem', 'lig2', 'pont'] : c.nivel <= 5 ? ['sem', 'lig2', 'col', 'pont', 'pinv'] : ['col', 'lig8', 'pont', 'pinv', 'semi'], pad = pads[Math.floor(nd / 1) % pads.length], pn = O.acha(G.PADROES, function (x) { return x.id === pad; });
      if (tp === 1) b = { tipo: 'arpejo', t: 'Arpejos no tom de ' + nm + ' ' + T.modo, s: 'Mesmo tom da sua música. Prepare a mão inteira antes de tocar cada acorde.', p: { l: T.l, a: T.a, modo: T.modo } }; else if (tp === 3 && c.nivel >= 4) b = { tipo: 'tercas', t: 'Terças quebradas em ' + nm + ' ' + T.modo, s: 'Deixe o dedo de baixo preso enquanto o de cima cai.', p: { l: T.l, a: T.a, modo: T.modo } };
      else { var md = T.modo === 'maior' ? 'maior' : tp === 0 ? 'melodica' : 'harmonica'; b = { tipo: 'escala', t: 'Escala de ' + nm + ' ' + G.nomeModo(md), s: 'É o tom da sua música. Hoje: ' + pn.n.toLowerCase() + '. ' + pn.d, p: { l: T.l, a: T.a, modo: md, oit: oit, pad: pad } }; } }
    else if (papel === 'metodo') { var m = mets[im++]; if (m) { var I = O.metodos ? O.metodos.info(m.met) : { t: m.met, a: '' }; b = { tipo: 'metodo', t: I.a.split(' ').pop() + ', estudo nº ' + m.n, s: m.por ? 'Por que este: ' + A.MOTIVO[m.por] + ', e o estudo treina exatamente isso.' : 'Por que este: está no seu nível e é o próximo do livro.', p: { met: m.met, id: m.id } }; } else b = { tipo: 'mudanca', t: 'Mudança de posição', s: 'O polegar vai junto com a mão.', p: mudanca(nd, T).p }; }
    else if (papel === 'paz') { var au = O.aulas ? O.aulas.proximaPaz() : null; b = au ? { tipo: 'paz', t: 'Paz com o metrônomo: ' + au.t, s: au.s, p: { aula: au.id } } : { tipo: 'paz', t: 'Desafio do metrônomo', s: ['O clique some por um compasso e volta. Você ainda estará junto?', 'Clique só no segundo e no quarto tempo.', 'Um clique por compasso. O resto é com você.'][nd % 3], p: { desafio: nd % 3 } }; }
    else if (papel === 'trecho' && P) { var e = esc[it % Math.max(1, esc.length)] || esc[0]; it++; if (e) { var t = A.trecho(id, e.a, e.b); b = { tipo: 'trecho', t: P.t + ', ' + comps(e.a, e.b), s: (e.t && e.t.dom ? 'Revisão: este trecho já estava dominado. ' : t.v ? 'Continuação. ' : 'Trecho novo. ') + 'Comece a ' + O.bat(P, t.bpm, e.a) + ' batidas; a meta é ' + O.bat(P, A.alvoBpm(P, e.a), e.a) + '.', p: { mus: id, a: e.a, b: e.b } }; } }
    else if (papel === 'memoria' && P) { var ms = esc.slice(0).sort(function (x, y) { return ((y.t && y.t.v) || 0) - ((x.t && x.t.v) || 0); })[0]; if (ms) b = { tipo: 'memoria', t: 'Decorar ' + comps(ms.a, ms.b), s: 'As notas vão sumindo da folha. Cante antes de tocar.', p: { mus: id, a: ms.a, b: ms.b } }; }
    else if (papel === 'passada' && P) b = { tipo: 'passada', t: P.t + ' do começo ao fim', s: O.deDia(dia).getDay() === 6 ? 'Concerto de sábado: grave, sem parar nos erros, como se tivesse plateia.' : 'Toque sem parar nos erros. É para acabar com música.', p: { mus: id } };
    else if (papel === 'pausa') b = { tipo: 'pausa', t: 'Solte o violino por cinco minutos', s: 'Gire os ombros, abra e feche as mãos, beba água.', p: {} };
    else if (papel === 'leitura') { var L = A.fila; b = { tipo: 'leitura', t: 'Uma canção que você nunca viu', s: 'Olhe 30 segundos, escolha um andamento lento e vá até o fim sem parar.', p: { r: Math.floor(rnd() * 1e6) } }; }
    if (!b) return; b.papel = papel; b.min = mi; b.id = papel + n; b.ok = false; r.push(b);
  }); return r;
};
function comps(a, b) { return a === b ? 'compasso ' + (a + 1) : 'compassos ' + (a + 1) + ' a ' + (b + 1); } A.comps = comps;
function mudanca(nd, T) { var c = O.D.cfg, p2 = c.mx >= 5 && nd % 2 ? 5 : 3, k = [2, 1, 3, 0][Math.floor(nd / 4) % 4]; return { tipo: 'mudanca', t: 'Mudança da ' + (p2 === 5 ? '3ª para a 5ª' : '1ª para a 3ª') + ' posição na corda ' + O.CORDA[k], s: 'O dedo desliza leve, o polegar vai junto, o arco não para.', p: { k: k, p1: p2 === 5 ? 3 : 1, p2: p2, f: T.f } }; }
/* programa guardado do dia; refaz o que ainda nao foi feito quando algo muda */
A.hoje = function () { var h = O.dia(), d = O.D.dias[h], c = O.D.cfg, ch = [O.D.atual, d && d.min || c.min, c.nivel, c.mx, c.quarto, c.fixos.join('.'), !!EST].join('|'); if (!d) d = O.D.dias[h] = { min: c.dias[O.deDia(h).getDay()] ? c.min : 10, b: null, seg: 0, ch: '' }; ch = [O.D.atual, d.min, c.nivel, c.mx, c.quarto, c.fixos.join('.'), !!EST].join('|'); if (!d.b || d.ch !== ch) { d.b = A.gera(h, d.min, d.b); d.ch = ch; O.salva(); } return d; };
A.minutos = function (m) { var d = A.hoje(); d.min = m; O.salva(); return A.hoje(); };
A.troca = function (i) { /* outro exercicio no mesmo papel */
  var d = A.hoje(), b = d.b[i], P = O.D.atual ? O.partitura(O.D.atual) : null, h = O.dia(), usados = O.cada(d.b, function (x) { return x.p.id || ''; }), T = tomDe(P, 0), nd = (b.tr || 0) + 1, novo = null; b.tr = nd;
  if (b.papel === 'metodo') { var l = A.metodosDoDia(P, h).filter(function (m) { return usados.indexOf(m.id) < 0; }), m = l[(nd - 1) % Math.max(1, l.length)]; if (m) { var I = O.metodos.info(m.met); novo = { tipo: 'metodo', t: I.a.split(' ').pop() + ', estudo nº ' + m.n, s: 'Você trocou o anterior. ' + (m.por ? 'Este entra porque ' + A.MOTIVO[m.por] + '.' : 'Este está no seu nível.'), p: { met: m.met, id: m.id } }; } }
  else if (b.papel === 'aquece' || b.papel === 'escala') { var g = A.gera(O.maisDias(h, nd), d.min).filter(function (x) { return x.papel === b.papel; })[0]; if (g) novo = g; }
  else if (b.papel === 'trecho' || b.papel === 'memoria') { var e = A.escolhe(O.D.atual, h, 9), z = e[nd % Math.max(1, e.length)]; if (z) { novo = { tipo: b.tipo, t: (b.papel === 'memoria' ? 'Decorar ' : P.t + ', ') + comps(z.a, z.b), s: 'Trecho escolhido por você.', p: { mus: O.D.atual, a: z.a, b: z.b } }; } }
  else if (b.papel === 'leitura') novo = { tipo: 'leitura', t: b.t, s: b.s, p: { r: (b.p.r || 0) + 7919 } };
  if (novo) { novo.papel = b.papel; novo.id = b.id; novo.min = b.min; novo.ok = false; novo.tr = nd; d.b[i] = novo; O.salva(); } return !!novo;
};
A.feito = function (i, v) { var d = A.hoje(), b = d.b[i]; b.ok = v === undefined ? true : v; if (b.tipo === 'metodo' && b.ok) { O.D.est['@' + b.p.met] = O.dia(); } O.salva(); };
A.semana = function () { var h = O.dia(), r = [], i, c = O.D.cfg; for (i = 1; i <= 6; i++) { var d = O.maisDias(h, i), w = O.deDia(d).getDay(), m = c.dias[w] ? c.min : 10; r.push({ d: d, min: m, b: A.gera(d, m) }); } return r; };
/* tempo de estudo de verdade: conta enquanto uma tela de treino esta aberta */
A.soma = function (s) { var d = A.hoje(); d.seg = (d.seg || 0) + s; O.salva(); };
A.registra = function (o) { o.d = O.dia(); O.D.log.unshift(o); if (O.D.log.length > 400) O.D.log.length = 400; O.salva(); };
/* tendencias por dedo e corda, so notas certas */
A.tendencia = function (R, dd) { O.cada(R.notas, function (n) { if (n.c === undefined || n.nota === 'errada' || n.ac) return; var x = dd[n.k]; if (!x) return; var k = x.k + '' + x.f, t = O.D.tend[k] || (O.D.tend[k] = [0, 0, 0]); var p = Math.min(t[2], 40); t[0] = (t[0] * p + n.c) / (p + 1); t[1] = (t[1] * p + Math.abs(n.c)) / (p + 1); t[2]++; }); O.salva(); };
})();
