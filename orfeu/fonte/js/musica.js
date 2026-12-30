/* musica.js: alturas, tons, leitor de ABC, trechos.
   Altura: s = degrau diatonico absoluto (do central = 28), a = alteracao, m = numero MIDI. */
(function () {
'use strict';
var TQ = 10080, INT = TQ * 4, SEM = [0, 2, 4, 5, 7, 9, 11], LET = 'CDEFGAB';
var NOM = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'], SUS = [3, 0, 4, 1, 5, 2, 6], BEM = [6, 2, 5, 1, 4, 0, 3], QUI = [0, 2, 4, -1, 1, 3, 5];
O.TQ = TQ;
O.midi = function (s, a) { var o = Math.floor(s / 7); return 12 * (o + 1) + SEM[s - o * 7] + a; };
O.acTom = function (f) { var r = [0, 0, 0, 0, 0, 0, 0], i; for (i = 0; i < f; i++) r[SUS[i % 7]]++; for (i = 0; i < -f; i++) r[BEM[i % 7]]--; return r; };
O.SIN = { '-2': '𝄫', '-1': '♭', '0': '', '1': '♯', '2': '𝄪' };
O.nome = function (s, a) { return NOM[((s % 7) + 7) % 7] + (a === -2 ? '♭♭' : a === 2 ? '♯♯' : O.SIN[a]); };
O.nomeMidi = function (m) { var n = ['Dó', 'Dó♯', 'Ré', 'Mi♭', 'Mi', 'Fá', 'Fá♯', 'Sol', 'Sol♯', 'Lá', 'Si♭', 'Si']; return n[((m % 12) + 12) % 12]; };
O.hz = function (m, la) { return (la || 440) * Math.pow(2, (m - 69) / 12); };
O.deHz = function (h, la) { return 69 + 12 * Math.log(h / (la || 440)) / Math.LN2; };
/* tonica a partir das quintas */
O.nomeTom = function (f, modo) {
  var menor = modo === 'menor', q = f + (menor ? 3 : 0), i = (((q + 1) % 7) + 7) % 7, l = [3, 0, 4, 1, 5, 2, 6][i], a = Math.floor((q + 1) / 7);
  return NOM[l] + (a === 1 ? '♯' : a === -1 ? '♭' : '') + (menor ? ' menor' : ' maior');
};
O.tonica = function (f, modo) { var q = f + (modo === 'menor' ? 3 : 0), i = (((q + 1) % 7) + 7) % 7; return { l: [3, 0, 4, 1, 5, 2, 6][i], a: Math.floor((q + 1) / 7) }; };

function lerTom(v) {
  v = v.replace(/^\s+/, ''); if (/^(none|perc)/i.test(v)) return { f: 0, modo: 'maior' }; if (/^HP/i.test(v)) return { f: 2, modo: 'maior' };
  var m = /^([A-G])([#b]?)\s*([A-Za-z]*)/.exec(v); if (!m) return { f: 0, modo: 'maior' };
  var f = QUI[LET.indexOf(m[1])] + (m[2] === '#' ? 7 : m[2] === 'b' ? -7 : 0), k = m[3].toLowerCase().slice(0, 3), d = { min: -3, m: -3, aeo: -3, dor: -2, mix: -1, phr: -4, loc: -5, lyd: 1 };
  if (k === 'cle') k = '';
  /* md: a armadura antiga (dorica, lidia...) tem um acidente a mais ou a menos que o tom de hoje */
  return { f: f + (d[k] || 0), modo: (k === 'm' || k === 'min' || k === 'aeo' || k === 'dor' || k === 'phr') ? 'menor' : 'maior', md: { dor: 1, lyd: 1, mix: -1, phr: -1 }[k] || 0 };
}
O.lerTom = lerTom;
/* figura (1=semibreve, 2, 4, 8...) e pontos para uma duracao em ticks */
var TIPOS = [];
(function () { var b, p; for (b = 1; b <= 64; b *= 2) for (p = 2; p >= 0; p--) TIPOS.push({ d: INT / b * (2 - 1 / Math.pow(2, p)), b: b, p: p }); TIPOS.sort(function (a, b) { return b.d - a.d; }); })();
function tipo(d) { var i; for (i = 0; i < TIPOS.length; i++) if (Math.abs(TIPOS[i].d - d) < 2) return TIPOS[i]; return null; }
O.tipo = tipo;
function parte(d) { /* quebra duracoes esquisitas em figuras ligadas */
  var r = [], i, g = 0; while (d > 150 && g++ < 12) { for (i = 0; i < TIPOS.length; i++) if (TIPOS[i].p < 2 && TIPOS[i].d <= d + 2) { r.push(TIPOS[i]); d -= TIPOS[i].d; break; } if (i === TIPOS.length) break; } return r;
}
var DECO = { '.': 'stac', T: 'tr', H: 'ferm', L: 'acc', M: 'mord', P: 'pral', u: 'cima', v: 'baixo', '~': 'turn' };
var DECOX = { trill: 'tr', fermata: 'ferm', accent: 'acc', '>': 'acc', emphasis: 'acc', tenuto: 'ten', '^': 'marc', marcato: 'marc', wedge: 'cunha', mordent: 'mord', lowermordent: 'mord', uppermordent: 'pral', pralltriller: 'pral', turn: 'turn', upbow: 'cima', downbow: 'baixo', open: 'harm', staccato: 'stac', roll: 'turn' };

O.abc = function (txt) {
  var P = { t: '', c: '', o: '', tom: { f: 0, modo: 'maior' }, ts: [4, 4], q: 0, and: '', ms: [] };
  var lin = String(txt).replace(/\r/g, '').split('\n'), corpo = false, L = 0, i, voz = null, vozAtual = null;
  var kmap = O.acTom(0), f = 0, modo = 'maior', md = 0, ts = [4, 4], cur = null, ac = {}, prox = {}, qi = null, quebra = 1, deco = [], gr = [], abre = 0, dedo = null, tx = '', ult = null, tpid = 0;
  function novo() { cur = { ts: ts, f: f, modo: modo, ev: [], dur: 0 }; if (md) cur.md = md; var k; for (k in prox) if (prox.hasOwnProperty(k)) cur[k] = prox[k]; prox = {}; ac = {}; }
  function fecha() { if (cur && cur.ev.length) { P.ms.push(cur); } else if (cur) { var k; for (k in cur) if (/^(rs|volta|marca|tsN|kN|q)$/.test(k)) prox[k] = cur[k]; } cur = null; }
  function alt(l, oit, a) { /* altura */
    var g = LET.indexOf(l.toUpperCase()), s = 28 + g + (l === l.toLowerCase() ? 7 : 0) + 7 * oit, al = a, mostra = null;
    if (a === null) al = ac[s] !== undefined ? ac[s] : kmap[g]; else { ac[s] = a; mostra = a; }
    return { s: s, a: al, m: O.midi(s, al), ac: mostra };
  }
  function comp(m) { /* multiplicador de duracao: 3/2, /, //, /4 */
    var n = m[1] ? +m[1] : 1, b = m[2] ? m[2].length : 0; if (!b) return n; if (m[3]) return n / +m[3]; return n / Math.pow(2, b);
  }
  function poe(ps, mult) {
    if (!cur) novo();
    var nom = L * mult * quebra, real = nom, tp = null; quebra = 1;
    if (qi) { real = nom * qi.q / qi.p; tp = qi.o; if (--qi.r <= 0) qi = null; }
    var ty = tipo(nom), l = ty ? [ty] : parte(nom), j, e;
    if (!l.length) l = [{ b: 4, p: 0, d: nom }];
    for (j = 0; j < l.length; j++) {
      e = { t: cur.dur, d: ty ? real : real * l[j].d / nom, b: l[j].b, pt: l[j].p, ps: j ? O.cada(ps, function (x) { return { s: x.s, a: x.a, m: x.m, ac: null }; }) : ps, r: !ps.length, tp: tp, so: 0, sc: 0, gr: [], ar: [] };
      if (!j) { e.so = abre; e.gr = gr; e.ar = deco; if (dedo !== null) e.fg = dedo; if (tx) e.tx = tx; }
      if (j < l.length - 1 && ps.length) e.lig = true;
      e.nom = nom; cur.ev.push(e); cur.dur += e.d; ult = e;
    }
    abre = 0; gr = []; deco = []; dedo = null; tx = '';
  }
  function campo(k, v, dentro) {
    v = v.replace(/%.*$/, '').replace(/\s+$/, '').replace(/^\s+/, '');
    if (k === 'T') { if (!P.t) P.t = v; } else if (k === 'C') P.c = v; else if (k === 'O' || k === 'S') P.o = P.o || v;
    else if (k === 'M') { var m; if (v === 'C') m = [4, 4]; else if (v === 'C|') m = [2, 2]; else { m = /(\d+)\s*\/\s*(\d+)/.exec(v.replace(/[()]/g, '').replace(/^(\d+)\+(\d+)(\+(\d+))?/, function (x, a, b, c, d) { return (+a) + (+b) + (+d || 0); })); m = m ? [+m[1], +m[2]] : [4, 4]; }
      if (corpo) { if (cur && cur.ev.length) prox.tsN = 1; else if (cur) { cur.ts = m; cur.tsN = 1; } else prox.tsN = 1; } else P.ts = m; ts = m; }
    else if (k === 'L') { var x = /(\d+)\s*\/\s*(\d+)/.exec(v); if (x) L = INT * +x[1] / +x[2]; }
    else if (k === 'Q') { var q = /(\d+)\s*\/\s*(\d+)\s*=\s*(\d+)/.exec(v), a = /"([^"]*)"/.exec(v), nq = q ? Math.round(+q[3] * 4 * +q[1] / +q[2]) : /^\d+$/.test(v) ? +v : 0, meio = corpo && (P.ms.length || (cur && cur.ev.length)); if (a && meio) tx = a[1]; else if (a && !P.and) P.and = a[1]; if (nq && meio && P.q) { if (cur && !cur.ev.length) cur.q = nq; else prox.q = nq; } else if (nq && !P.q) P.q = nq; }
    else if (k === 'K') { var t = lerTom(v); f = t.f; modo = t.modo; md = t.md; kmap = O.acTom(f); if (corpo) { if (cur && cur.ev.length) { prox.kN = 1; } else if (cur) { cur.kN = cur.f; cur.f = f; cur.modo = modo; cur.md = md; ac = {}; } else prox.kN = 1; } else P.tom = t; }
    else if (k === 'P') { if (corpo) { if (cur && !cur.ev.length) cur.marca = v; else prox.marca = v; } }
    else if (k === 'V') { var id = v.split(/\s/)[0]; if (voz === null) voz = id; vozAtual = id; }
  }
  function musica(s) {
    var i = 0, m, c, r, j;
    while (i < s.length) {
      if (voz !== null && vozAtual !== voz) { m = /\[V:\s*([^\]\s]+)/.exec(s.slice(i)); if (!m) return; i += m.index; }
      r = s.slice(i); c = r.charAt(0);
      if (c === '%') return;
      if (/\s/.test(c) || c === '`' || c === '\\' || c === '$') { i++; continue; }
      if ((m = /^\[([A-Za-z]):([^\]]*)\]/.exec(r))) { campo(m[1], m[2], true); i += m[0].length; continue; }
      if ((m = /^"([^"]*)"/.exec(r))) { if (/^[\^_<>@]/.test(m[1])) { var tt = m[1].slice(1); if (/^\d+[.]?$|^(I|V|X)+[.]?$/.test(tt) && (!cur || !cur.ev.length)) { if (!cur) novo(); cur.marca = tt; } else tx = tt; } i += m[0].length; continue; }
      if ((m = /^!([^!\s]*)!/.exec(r)) || (m = /^\+([^+\s]*)\+/.exec(r))) { if (/^[0-5]$/.test(m[1])) dedo = +m[1]; else if (DECOX[m[1]]) deco.push(DECOX[m[1]]); i += m[0].length; continue; }
      if ((m = /^\{\/?([^}]*)\}/.exec(r))) { var g = /(\^\^|\^|__|_|=)?([A-Ga-g])([',]*)(\d*)(\/*)(\d*)/g, h; gr = []; while ((h = g.exec(m[1]))) { gr.push(alt(h[2], oitava(h[3]), sinal(h[1]))); } i += m[0].length; continue; }
      if ((m = /^\((\d)(?::(\d*))?(?::(\d*))?/.exec(r))) {
        var p = +m[1], q = m[2] ? +m[2] : (p === 3 || p === 6) ? 2 : (p === 2 || p === 4 || p === 8) ? 3 : (ts[0] % 3 === 0 && ts[1] === 8) ? 3 : 2; if (p === 6 && !m[2]) q = 2;
        if (p === 6 && !m[2]) q = 4; if (p === 5 && !m[2]) q = (ts[0] % 3 === 0 && ts[1] === 8) ? 3 : 4; if (p === 7 && !m[2]) q = 4;
        qi = { p: p, q: q, r: m[3] ? +m[3] : p, o: { id: ++tpid, p: p, q: q } }; i += m[0].length; continue;
      }
      if (c === '(') { abre++; i++; continue; }
      if (c === ')') { if (ult) ult.sc++; i++; continue; }
      if (c === '-') { if (ult) ult.lig = true; i++; continue; }
      if (c === '>' || c === '<') { j = 0; while (r.charAt(j) === c) j++; if (ult && cur) { var fx = Math.pow(2, -j), a1 = c === '>' ? 2 - fx : fx, a2 = c === '>' ? fx : 2 - fx, nn = ult.nom * a1, y = tipo(nn), dl = ult.d * a1 - ult.d; ult.nom = nn; if (y) { ult.b = y.b; ult.pt = y.p; } ult.d += dl; cur.dur += dl; quebra = a2; } i += j; continue; }
      if ((m = /^(::|\[\|\]?|:*\|+[\]|:]*|:+\|*[\]|:]*)/.exec(r)) && m[0]) {
        var b = m[0]; i += b.length;
        if (cur && cur.ev.length) { if (b.charAt(0) === ':') cur.re = 1; if (/\|\||\|\]|\[\|/.test(b) && !/:$/.test(b)) cur.dbl = 1; fecha(); }
        else if (P.ms.length && b.charAt(0) === ':') P.ms[P.ms.length - 1].re = 1;
        if (/:$/.test(b) && b.length > 1 && b !== ':|') prox.rs = 1;
        if (b === '::') { prox.rs = 1; }
        ac = {}; if ((m = /^\s*(\d)(?=[^\d])/.exec(s.slice(i)))) { prox.volta = +m[1]; i += m[0].length; }
        continue;
      }
      if ((m = /^\[(\d)/.exec(r))) { if (cur && !cur.ev.length) cur.volta = +m[1]; else prox.volta = +m[1]; i += m[0].length; continue; }
      if (c === '[') {
        j = r.indexOf(']'); if (j < 0) { i++; continue; }
        var dn = r.slice(1, j), g2 = /(!\d!)?(\^\^|\^|__|_|=)?([A-Ga-g])([',]*)(\d*)(\/*)(\d*)/g, ps = [], h2, mu = 1;
        if (!cur) novo();
        while ((h2 = g2.exec(dn))) { ps.push(alt(h2[3], oitava(h2[4]), sinal(h2[2]))); if (ps.length === 1) mu = comp([0, h2[5], h2[6], h2[7]]); if (h2[1]) dedo = +h2[1].charAt(1); }
        i += j + 1; m = /^(\d*)(\/*)(\d*)/.exec(s.slice(i)); i += m[0].length; ps.sort(function (a, b) { return a.m - b.m; });
        if (ps.length) poe(ps, mu * comp(m)); continue;
      }
      if ((m = /^(\^\^|\^|__|_|=)?([A-Ga-g])([',]*)(\d*)(\/*)(\d*)/.exec(r))) { if (!cur) novo(); poe([alt(m[2], oitava(m[3]), sinal(m[1]))], comp([0, m[4], m[5], m[6]])); i += m[0].length; continue; }
      if ((m = /^([zxZ])(\d*)(\/*)(\d*)/.exec(r))) {
        if (m[1] === 'Z') { if (!cur) novo(); poe([], ts[0] * INT / ts[1] / L); if (+m[2] > 1) cur.espera = +m[2]; } else poe([], comp([0, m[2], m[3], m[4]])); i += m[0].length; continue;
      }
      if (DECO[c]) { deco.push(DECO[c]); i++; continue; }
      if (c === 'y') { i++; continue; }
      i++;
    }
  }
  function oitava(x) { var n = 0, k; for (k = 0; k < x.length; k++) n += x.charAt(k) === "'" ? 1 : -1; return n; }
  function sinal(x) { return !x ? null : x === '^' ? 1 : x === '^^' ? 2 : x === '_' ? -1 : x === '__' ? -2 : 0; }
  for (i = 0; i < lin.length; i++) {
    var l = lin[i], h = /^([A-Za-z]):(.*)$/.exec(l);
    if (/^%/.test(l) || (!l && !corpo)) continue; if (!l) break;
    if (h && !(corpo && /^[a-gz]$/i.test(h[1]) && !/^[A-Z]$/.test(h[1])) && (h[1] !== 'w')) {
      if (h[1] === 'X' && corpo) break;
      campo(h[1], h[2]); if (h[1] === 'K' && !corpo) { corpo = true; if (!L) L = (P.ts[0] / P.ts[1] < 0.75) ? INT / 16 : INT / 8; }
    } else if (h && h[1] === 'w') continue;
    else { if (!corpo) { corpo = true; if (!L) L = INT / 8; } musica(l); }
  }
  fecha();
  /* acertos finais: notas ligadas nao repetem o sinal de alteracao */
  var ant = null, n = 0;
  O.cada(P.ms, function (m, k) {
    m.i = k; O.cada(m.ev, function (e) { if (ant && ant.lig && !e.r) O.cada(e.ps, function (x) { if (O.acha(ant.ps, function (y) { return y.m === x.m; })) x.ac = null; }); ant = e; e.id = n++; });
  });
  if (!P.q) P.q = 72;
  var qa = P.q; O.cada(P.ms, function (m) { if (m.q) { if (m.q !== qa) m.qN = 1; qa = m.q; } else m.q = qa; });
  return P;
};

/* unidade do clique em seminimas e quantas por compasso: 6/8 bate em seminima pontuada, 2/2 em minima */
O.unid = function (ts) { var c = ts[1] === 8 && ts[0] % 3 === 0 && ts[0] > 3; return { u: c ? 1.5 : 4 / ts[1], n: c ? ts[0] / 3 : ts[0], comp: ts[0] * 4 / ts[1] }; };
O.bat = function (P, bpm, c) { return Math.round(bpm / O.unid(P.ms[c || 0] ? P.ms[c || 0].ts : P.ts).u); };
/* linha tocavel do compasso a ao b: junta notas ligadas. tempos em seminimas */
O.qDe = function (P, a) { var m = P.ms[a || 0]; return (m && m.q) || P.q || 72; };
/* cliques de um pedaco em que o andamento muda no meio; null quando ele e um so */
O.batidas = function (P, a, b) {
  var i, j, t = 0, r = [], qr = O.qDe(P, a), muda = false, m, un, k, d, ini; for (i = a; i <= b; i++) {
    m = P.ms[i]; if (O.qDe(P, i) !== qr) muda = true; un = O.unid(m.ts); k = qr / O.qDe(P, i); d = m.dur / TQ; ini = i === a && d < un.comp - 0.02 ? d % un.u : 0;
    for (j = ini; j < d - 0.02; j += un.u) r.push({ t: t + j * k, f: j < 0.02 && !(i === a && d < un.comp - 0.02) }); t += d * k;
  }
  return muda ? r : null;
};
O.linha = function (P, a, b) {
  var r = [], t = 0, i, j, e, m, u, leg = 0, x, dt, qr = O.qDe(P, a); a = a || 0; if (b === undefined) b = P.ms.length - 1;
  for (i = a; i <= b; i++) {
    m = P.ms[i]; dt = (m.q ? qr / m.q : 1) / TQ; /* onde o andamento muda, o tempo estica ou encolhe em relacao ao comeco do trecho */
    for (j = 0; j < m.ev.length; j++) {
      e = m.ev[j]; u = r[r.length - 1];
      if (!e.r && u && !u.r && u.lig && u.ms.length === e.ps.length && u.m === e.ps[e.ps.length - 1].m) { u.d += e.d * dt; u.evs.push(e); u.lig = e.lig; leg += e.so - e.sc; u.leg = leg > 0; t += e.d * dt; continue; }
      leg += e.so;
      x = { r: e.r, m: e.r ? 0 : e.ps[e.ps.length - 1].m, s: e.r ? 0 : e.ps[e.ps.length - 1].s, a: e.r ? 0 : e.ps[e.ps.length - 1].a, ms: O.cada(e.ps, function (p) { return p.m; }), t: t, d: e.d * dt, evs: [e], c: i, lig: e.lig, leg: false, stac: e.ar.indexOf('stac') >= 0 || e.ar.indexOf('cunha') >= 0 };
      leg -= e.sc; if (leg < 0) leg = 0; x.leg = leg > 0 || !!e.lig; r.push(x); t += e.d * dt;
    }
  }
  return r;
};

/* divide a musica em trechos curtos, cortando em pausas, notas longas e fins de frase */
O.trechos = function (P) {
  var N = P.ms.length, n = [], fim = [], i, j, k, e, m, ab = 0, me = [0], de = [0], c, nn, nb, x, r = [];
  for (i = 0; i < N; i++) {
    m = P.ms[i]; nn = 0; for (k = 0; k < m.ev.length; k++) if (!m.ev[k].r) { nn++; ab += m.ev[k].so - m.ev[k].sc; }
    n.push(nn); e = m.ev[m.ev.length - 1]; x = 0.5;
    if (e.r) x -= 0.5; else if (e.d >= TQ * 1.5) x -= 0.3; if (e.lig) x += 1.2; if (ab > 0) x += 0.5;
    if (m.dbl || m.re) x -= 0.5; if (P.ms[i + 1] && (P.ms[i + 1].marca || P.ms[i + 1].rs || P.ms[i + 1].kN || P.ms[i + 1].tsN)) x -= 1.5; fim.push(x);
  }
  for (j = 1; j <= N; j++) {
    me[j] = 1e9;
    for (i = Math.max(0, j - 8); i < j; i++) {
      nn = 0; for (k = i; k < j; k++) nn += n[k]; nb = j - i;
      c = Math.pow((nn - 15) / 9, 2) + (nb > 4 ? (nb - 4) * 0.7 : 0) + (nb === 1 && N > 1 ? 0.5 : 0) + (nb === 3 ? 0.1 : 0) + (j < N ? fim[j - 1] : 0);
      for (k = i + 1; k < j; k++) { if (P.ms[k].marca) c += 2; if (P.ms[k].qN) c += 400; }
      if (me[i] + c < me[j]) { me[j] = me[i] + c; de[j] = i; }
    }
  }
  j = N; while (j > 0) { r.unshift({ a: de[j], b: j - 1 }); j = de[j]; }
  /* trechos so de pausa somem dentro do anterior */
  for (i = r.length - 1; i > 0; i--) { nn = 0; for (k = r[i].a; k <= r[i].b; k++) nn += n[k]; if (!nn) { r[i - 1].b = r[i].b; r.splice(i, 1); } }
  return r;
};

/* transpor: k semitons, escolhendo o tom mais simples */
O.transpor = function (P, k) {
  if (!k) return P;
  function novoTom(f) { var g = f + 7 * k; while (g > 6) g -= 12; while (g < -6) g += 12; return g; }
  var Q = JSON.parse(JSON.stringify(P)), f0 = P.ms.length ? P.ms[0].f : P.tom.f;
  O.cada(Q.ms, function (m) {
    var f = m.f, g = novoTom(f), a = O.tonica(f), b = O.tonica(g), ds = b.l - a.l, ac = {}, km = O.acTom(g);
    var dif = O.midi(28 + b.l, b.a) - O.midi(28 + a.l, a.a); while (dif - k > 6) { ds -= 7; dif -= 12; } while (k - dif > 6) { ds += 7; dif += 12; }
    if (dif !== k) { if (dif > k) ds -= 7; else ds += 7; }
    function tr(x) { var s = x.s + ds, al = x.m + k - O.midi(s, 0), p = ((s % 7) + 7) % 7, vi = ac[s] !== undefined ? ac[s] : km[p]; x.s = s; x.a = al; x.m += k; x.ac = al !== vi ? al : null; ac[s] = al; }
    m.f = g; O.cada(m.ev, function (e) { O.cada(e.gr, tr); O.cada(e.ps, tr); delete e.fg; });
  });
  var ant = null; O.cada(Q.ms, function (m) { O.cada(m.ev, function (e) { if (ant && ant.lig) O.cada(e.ps, function (x) { x.ac = null; }); ant = e; }); });
  Q.tom = { f: novoTom(P.tom.f), modo: P.tom.modo }; Q.transp = (P.transp || 0) + k; return Q;
};

/* escreve ABC a partir de uma lista simples [{ps:[{s,a}],d:ticks}] em compassos */
O.escreveAbc = function (c) {
  var u = INT / 16, out = ['X:1', 'T:' + (c.t || 'Sem nome'), 'C:' + (c.c || ''), 'M:' + c.ts[0] + '/' + c.ts[1], 'L:1/16', 'Q:1/4=' + Math.round(c.q || 72), 'K:' + tomAbc(c.f || 0)], cor = [], km = O.acTom(c.f || 0);
  O.cada(c.ms, function (m) {
    var ac = {}, s = O.cada(m, function (e) {
      var d = e.d / u, x, dn = [1, 2, 4, 8, 3, 6, 12, 5, 7], i, tx = '';
      for (i = 0; i < dn.length; i++) if (Math.abs(d * dn[i] - Math.round(d * dn[i])) < 0.02) { x = Math.round(d * dn[i]); tx = dn[i] === 1 ? (x === 1 ? '' : x) : (x === 1 ? '' : x) + '/' + dn[i]; break; }
      if (!e.ps.length) return 'z' + tx;
      function nt(p) { var g = ((p.s % 7) + 7) % 7, o = Math.floor(p.s / 7) - 4, vi = ac[p.s] !== undefined ? ac[p.s] : km[g], q = ''; if (p.a !== vi) { q = p.a === 0 ? '=' : p.a > 0 ? (p.a === 2 ? '^^' : '^') : (p.a === -2 ? '__' : '_'); ac[p.s] = p.a; } q += o >= 1 ? LET.charAt(g).toLowerCase() : LET.charAt(g); while (o > 1) { q += "'"; o--; } while (o < 0) { q += ','; o++; } return q; }
      return (e.pre || '') + (e.ps.length > 1 ? '[' + O.html(e.ps, nt) + ']' : nt(e.ps[0])) + tx + (e.lig ? '-' : '') + (e.pos || '');
    }).join(' ');
    cor.push(s);
  });
  var i, l = []; for (i = 0; i < cor.length; i += 4) l.push(cor.slice(i, i + 4).join('|') + (i + 4 >= cor.length ? '|]' : '|'));
  return out.concat(l).join('\n');
};
function tomAbc(f, menor) { var i = O.lim(f, -7, 7) + 7; return menor ? ['Abm', 'Ebm', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm', 'Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'A#m'][i] : ['Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#'][i]; }
O.tomAbc = tomAbc;
O.tomDoCompasso = function (m) { return O.nomeTom(m.f - (m.md || 0), m.modo); };
/* maior ou menor? muito arquivo nao diz. decide pela melodia: onde comeca, onde termina, sensivel e perfil das notas.
   pesos ajustados em 1.375 cancoes cuja tonalidade foi tirada da partitura completa, com piano. devolve [{a, b, s}], s > 0 = menor */
var KM = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], KN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17], FIM = { 0: -2.24, 2: -0.52, 4: 0.41, 7: -1.47, 9: 2.16, 11: 0.43 }, INI = { 0: -0.86, 2: -0.25, 4: 0.09, 7: -2.51, 9: 0.52, 11: 0.65 };
O.achaModo = function (P) {
  function cor(h, k, t) { var a = 0, b = 0, c = 0, mh = O.soma(h) / 12, mk = O.soma(k) / 12, i, x, y; for (i = 0; i < 12; i++) { x = h[(t + i) % 12] - mh; y = k[i] - mk; a += x * y; b += x * x; c += y * y; } return b ? a / Math.sqrt(b * c) : 0; }
  var r = [], i = 0, n = P.ms.length; while (i < n) { var a = i, f = P.ms[i].f, T = (((7 * f) % 12) + 12) % 12, h = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], g = []; while (i < n && P.ms[i].f === f) { O.cada(P.ms[i].ev, function (e) { if (e.r || !e.ps.length) return; var p = ((e.ps[e.ps.length - 1].m % 12) + 12) % 12; h[p] += e.d; g.push((p - T + 12) % 12); }); i++; }
    var s = 0, x = h[(T + 8) % 12], y = h[(T + 7) % 12]; if (g.length) s = -0.41 + 4.31 * (cor(h, KN, (T + 9) % 12) - cor(h, KM, T)) + 2.01 * (x + y ? x / (x + y) : 0) + (FIM[g[g.length - 1]] || 0) * (a === 0 && i === n ? 1 : 0.5) + (INI[g[0]] || 0); r.push({ a: a, b: i - 1, f: f, s: s }); }
  return r;
};
/* grafia de um numero MIDI dentro de um tom */
O.grafia = function (m, f) {
  var km = O.acTom(f), o = Math.floor(m / 12) - 1, i, s, best = null, c;
  for (s = o * 7 - 1; s <= o * 7 + 7; s++) { i = ((s % 7) + 7) % 7; c = m - O.midi(s, 0); if (Math.abs(c) > 1) continue; var cu = (c === km[i] ? 0 : c === 0 ? 1 : 2) + ((f >= 0 && c < 0) || (f < 0 && c > 0) ? 0.5 : 0); if (!best || cu < best.cu) best = { s: s, a: c, m: m, cu: cu }; }
  return { s: best.s, a: best.a, m: m };
};
})();
