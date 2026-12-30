/* pauta.js: desenha a partitura em SVG. y cresce para baixo; a linha de cima da pauta e y=0; 1 espaco = sp pixels. */
(function () {
'use strict';
var INT = O.TQ * 4, TQ = O.TQ;
var LARG = { cp: 1.18, cm: 1.18, cs: 1.69, su: 1, be: 0.9, na: 0.67, ds: 1, db: 1.65, sol: 2.68 };
var posta = false;
/* os contornos entram uma vez so na pagina e cada nota aponta para eles */
O.simbolos = function () {
  if (posta) return; posta = true; var d = document.createElement('div'), k, h = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute"><defs>';
  for (k in O.GL) if (O.GL.hasOwnProperty(k)) h += '<path id="g-' + k + '" d="' + O.GL[k] + '"/>';
  d.innerHTML = h + '</defs></svg>'; d.style.position = 'absolute'; d.style.width = d.style.height = '0'; d.style.overflow = 'hidden'; d.setAttribute('aria-hidden', 'true'); document.body.insertBefore(d, document.body.firstChild);
};
function f1(v) { return Math.round(v * 10) / 10; }

O.pauta = function (P, op) {
  var sp = op.sp || 11, W = op.larg, a = op.a || 0, b = op.b === undefined ? P.ms.length - 1 : op.b, K = sp / 250, out = [], pos = {}, linhas = [], abertos = [], arcos = [], ligada = null;
  function gl(n, x, y, esc, c) { return '<use xlink:href="#g-' + n + '" transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + (Math.round(K * (esc || 1) * 1e5) / 1e5) + ')"' + (c ? ' class="' + c + '"' : '') + '/>'; }
  function tx(t, x, y, tam, c, an) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" font-size="' + f1(tam * sp) + '"' + (an ? ' text-anchor="' + an + '"' : ' text-anchor="middle"') + (c ? ' class="' + c + '"' : '') + '>' + O.esc(t) + '</text>'; }
  function ret(x, y, w, h, c) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '"' + (c ? ' class="' + c + '"' : '') + '/>'; }
  function yde(s) { return (38 - s) * sp / 2; } /* Fa5 (s=38) na linha de cima */

  /* ---- 1. largura natural de cada evento ---- */
  function natural(e) {
    var d = e.d / INT, w = 2.15 + 1.45 * Math.max(0, Math.log(d * 16) / Math.LN2 * 0.72); if (d < 1 / 16) w = 1.95; if (e.tp) w = Math.max(w * 0.96, 1.95);
    var ac = acid(e).length; w += ac * 1.15 + (e.pt ? 0.7 : 0) + (e.gr.length ? 0.6 + e.gr.length * 1.35 : 0); if (op.nomes && !e.r && w < 2.7) w = 2.7; if (op.res && w < 2.6) w = 2.6; return w * sp;
  }
  function acid(e) { return e.r ? [] : e.ps.filter(function (p) { return p.ac !== null && p.ac !== undefined; }); }
  /* ---- 2. blocos: compassos, partidos quando nao cabem ---- */
  var bl = [], i, j, m, w, k, uf = null, uts = null;
  for (i = a; i <= b; i++) {
    m = P.ms[i]; var evs = m.ev, ws = O.cada(evs, natural), tot = O.soma(ws), max = W - 9.5 * sp, part = [], ini = 0, ac2 = 0;
    if (tot > max * 1.12) {
      var alvo = tot / Math.ceil(tot / max);
      for (j = 0; j < evs.length; j++) { ac2 += ws[j]; var prox = evs[j + 1]; if (prox && ac2 > alvo * 0.86 && Math.abs(prox.t / TQ - Math.round(prox.t / TQ)) < 0.01 || (prox && ac2 + ws[j + 1] > max * 1.15)) { part.push([ini, j + 1]); ini = j + 1; ac2 = 0; } }
    }
    part.push([ini, evs.length]);
    for (j = 0; j < part.length; j++) bl.push({ m: m, i: i, ev: evs.slice(part[j][0], part[j][1]), ws: ws.slice(part[j][0], part[j][1]), pri: j === 0, ult: j === part.length - 1, w: O.soma(ws.slice(part[j][0], part[j][1])) });
  }
  function larTom(f, ant) { var n = Math.abs(f); if (ant && !f) n = Math.abs(ant); return n ? n * (f < 0 || (ant < 0 && !f) ? 0.95 : 1.05) + 0.6 : 0; }
  /* ---- 3. quebra em linhas ---- */
  var lin = [], cur = null, x;
  for (i = 0; i < bl.length; i++) {
    var B = bl[i], h = 0; B.kN = B.pri && uf !== null && B.m.f !== uf; B.tN = B.pri && uts !== null && (B.m.ts[0] !== uts[0] || B.m.ts[1] !== uts[1]);
    B.fA = uf; h = (B.kN ? larTom(B.m.f, uf) : 0) + (B.tN ? 2.3 : 0) + (B.m.rs && B.pri ? 1.6 : 0) + 1.1; B.cab = h * sp;
    var fim = (B.ult ? (B.m.re ? 1.4 : 0.6) : 0.3) * sp; B.fim = fim;
    if (cur) { x = cur.w + B.cab + B.w + fim; if (x > W * 1.06 || cur.n >= (op.porLinha || 99)) { lin.push(cur); cur = null; } }
    if (!cur) { cur = { b: [], w: 0, n: 0, f: B.m.f, ts: i === 0 || B.tN ? B.m.ts : null }; B.kN = false; if (B.tN) B.tN = false; B.cab = ((B.m.rs && B.pri ? 1.6 : 0) + 0.7) * sp; cur.cab = (3.1 + larTom(B.m.f, 0) + (cur.ts ? (cur.ts[0] > 9 ? 3.7 : 2.2) : 0) + (B.m.rs && B.pri ? 0.6 : 0)) * sp; cur.w = cur.cab; }
    cur.b.push(B); cur.w += B.cab + B.w + fim; cur.n++; uf = B.m.f; uts = B.m.ts;
  }
  if (cur) lin.push(cur);
  /* ---- 4. cada linha ---- */
  var Y = 0, nl;
  for (nl = 0; nl < lin.length; nl++) {
    var L = lin[nl], h2 = [], top = (op.num === false ? -1.8 : -3.5) * sp, bot = 5.9 * sp, soE = 0, fix = L.cab; O.cada(L.b, function (B) { soE += B.w; fix += B.cab + B.fim; });
    var est = (W - 1 - fix) / soE; if (nl === lin.length - 1 && est > 1.45) est = lin.length > 1 && op.b !== undefined ? 1.45 : Math.min(est, op.estica || 1.9); if (est > 2.4) est = 2.4;
    var X = 0, fimX = fix + soE * est, y, evL = [];
    for (k = 0; k < 5; k++) h2.push(ret(0, Math.round(k * sp) - 0.5, Math.min(W, fimX), 1, 'lp'));
    h2.push(gl('sol', 0.45 * sp, 3 * sp)); X = 3.2 * sp; X = tom(h2, L.f, 0, X); if (L.ts) { X = comp(h2, L.ts, X); } else X = L.cab; X = L.cab;
    if (op.num !== false && L.b[0].pri) h2.push(tx(L.b[0].i + 1, 0.2 * sp, -2.1 * sp, 1.25, 'nc', 'start'));
    for (k = 0; k < L.b.length; k++) {
      var Bk = L.b[k], M = Bk.m, xi = X;
      if (Bk.kN) X = tom(h2, M.f, Bk.fA, X + 0.4 * sp); if (Bk.tN) X = comp(h2, M.ts, X + 0.3 * sp);
      if (M.rs && Bk.pri) { h2.push(ret(X, 0, 0.5 * sp, 4 * sp)); h2.push(ret(X + 0.8 * sp, 0, 1.4, 4 * sp)); h2.push(gl('pto', X + 1.25 * sp, 1.5 * sp)); h2.push(gl('pto', X + 1.25 * sp, 2.5 * sp)); }
      if (Bk.pri && M.volta) { Bk.vx = X; }
      if (Bk.pri && M.marca) h2.push('<!--m-->' + tx(M.marca, X + 0.3 * sp, -3.1 * sp, 1.5, 'mk', 'start')), top = Math.min(top, -4.6 * sp);
      if (Bk.pri && M.espera) h2.push(tx(M.espera, X + 3 * sp, -1 * sp, 2, 'mk'));
      X = xi + Bk.cab; var x0 = X;
      for (j = 0; j < Bk.ev.length; j++) { var e = Bk.ev[j], ww = Bk.ws[j] * est, ex = 0; ex = acid(e).length * 1.15 * sp + (e.gr.length ? (0.6 + e.gr.length * 1.35) * sp : 0); evL.push({ e: e, x: X + ex, xr: X, w: ww, B: Bk, m: M }); X += ww; }
      X += Bk.fim;
      if (Bk.ult) {
        var xb = X; if (M.re) { h2.push(ret(xb - 0.5 * sp, 0, 0.5 * sp, 4 * sp)); h2.push(ret(xb - 0.95 * sp, 0, 1.4, 4 * sp)); h2.push(gl('pto', xb - 1.55 * sp, 1.5 * sp)); h2.push(gl('pto', xb - 1.55 * sp, 2.5 * sp)); }
        else if (Bk.i === P.ms.length - 1) { h2.push(ret(xb - 0.5 * sp, 0, 0.5 * sp, 4 * sp)); h2.push(ret(xb - 0.95 * sp, 0, 1.4, 4 * sp)); }
        else { h2.push(ret(xb - 1, 0, 1.4, 4 * sp, 'bc')); if (M.dbl) h2.push(ret(xb - 0.5 * sp, 0, 1.4, 4 * sp)); }
      }
      if (Bk.vx !== undefined) { h2.push('<path d="M' + f1(Bk.vx) + ' ' + f1(-1.2 * sp) + 'V' + f1(-2.9 * sp) + 'H' + f1(X - 3) + '" class="li"/>' + tx(M.volta + '.', Bk.vx + 0.9 * sp, -1.5 * sp, 1.4, 'mk')); top = Math.min(top, -3.6 * sp); }
    }
    /* ---- 5. hastes e barras de ligacao ---- */
    var gru = agrupa(evL); O.cada(gru, function (g) { haste(g); });
    /* ---- 6. notas ---- */
    arcos = []; for (k = 0; k < evL.length; k++) nota(evL[k], h2);
    O.cada(gru, function (g) { if (g.length > 1) barra(g, h2); });
    curvas(evL, h2, nl === lin.length - 1, fimX); for (k = 0; k < evL.length; k++) sinais(evL[k], h2); quialteras(evL, h2);
    /* ---- 7. extremos ---- */
    var faixa = op.res ? 2.6 * sp : op.nomes ? 2.2 * sp : 0, yb = bot + (faixa ? 0.5 * sp : 0);
    for (k = 0; k < evL.length; k++) {
      var E = evL[k]; pos[E.e.id] = { x: E.x, w: E.w, l: nl, xr: E.xr }; if (E.e.r) continue;
      if (op.nomes) h2.push(tx(O.nome(E.e.ps[E.e.ps.length - 1].s, E.e.ps[E.e.ps.length - 1].a), E.x + 0.59 * sp, yb + 1.1 * sp, 1.35, 'nn'));
      var R = op.res && op.res[E.e.id]; if (R && R.t) h2.push(tx(R.t, E.x + 0.59 * sp, yb + (op.nomes ? 2.7 : 1.3) * sp, 1.3, 'rt ' + (R.c || '')));
    }
    bot = yb + (op.res ? (op.nomes ? 3.2 : 2) * sp : op.nomes ? 1.6 * sp : 0);
    top = -Math.ceil(-top); bot = Math.ceil(bot); linhas.push({ y: Y - top, top: Y, alt: bot - top });
    out.push('<g transform="translate(0 ' + (Y - top + 0.5) + ')">' + h2.join('') + '</g>'); Y += bot - top + (nl < lin.length - 1 ? Math.round(1.3 * sp) : 0);
  }
  Y = Math.ceil(Y + 2);
  return { svg: '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="pauta" width="' + W + '" height="' + Y + '" viewBox="0 0 ' + W + ' ' + Y + '" role="img" aria-label="Partitura">' + out.join('') + '</svg>', pos: pos, linhas: linhas, alt: Y, sp: sp };

  function tom(h, f, ant, x) {
    var SU = [38, 35, 39, 36, 33, 37, 34], BE = [34, 37, 33, 36, 32, 35, 31], q;
    if (!f && ant) { for (q = 0; q < Math.abs(ant); q++) { h.push(gl('na', x, yde((ant > 0 ? SU : BE)[q]))); x += 0.95 * sp; } return x + 0.6 * sp; }
    for (q = 0; q < Math.abs(f); q++) { h.push(gl(f > 0 ? 'su' : 'be', x, yde((f > 0 ? SU : BE)[q % 7]))); x += (f > 0 ? 1.05 : 0.95) * sp; } return x + (f ? 0.6 * sp : 0);
  }
  function comp(h, ts, x) {
    function num(n, y) { var s = String(n), q, w = s.length * 1.8, x1 = x + (2.0 - w) / 2 * sp + (s.length > 1 ? 0.7 * sp : 0); for (q = 0; q < s.length; q++) h.push(gl('n' + s.charAt(q), x1 + q * 1.7 * sp, y)); }
    num(ts[0], sp); num(ts[1], 3 * sp); return x + 2.2 * sp + (ts[0] > 9 ? 1 * sp : 0);
  }
  function agrupa(l) {
    var g = [], c = null, q, E, ts, un, ch, u = null;
    for (q = 0; q < l.length; q++) {
      E = l[q]; ts = E.m.ts; if (E.e.r) { c = null; continue; }
      un = ts[1] === 8 || ts[1] === 16 ? (ts[0] % 3 === 0 ? INT / ts[1] * 3 : INT / 4) : ts[1] === 2 ? INT / 2 : TQ;
      if (ts[1] === 4 && ts[0] === 4 && meio(E, l, q)) un = INT / 2;
      ch = E.B.i + ':' + Math.floor((E.e.t + 1) / un);
      if (E.e.b >= 8 && c && c.ch === ch && u.e.b >= 8 && c[c.length - 1] === u && u.B === E.B) c.push(E); else { c = [E]; c.ch = ch; g.push(c); } u = E;
    }
    return g;
  }
  function meio(E, l, q) { var z, h = Math.floor((E.e.t + 1) / (INT / 2)); for (z = 0; z < l.length; z++) if (l[z].B === E.B && Math.floor((l[z].e.t + 1) / (INT / 2)) === h && (l[z].e.b !== 8 || l[z].e.pt || l[z].e.tp || l[z].e.r)) return false; return true; }
  function haste(g) {
    var lo = 99, hi = 0, q, E; for (q = 0; q < g.length; q++) { E = g[q]; lo = Math.min(lo, E.e.ps[0].s); hi = Math.max(hi, E.e.ps[E.e.ps.length - 1].s); }
    var cima = 34 - lo > hi - 34; if (34 - lo === hi - 34) cima = false; if (g.length === 1 && hi === lo) cima = hi < 34;
    for (q = 0; q < g.length; q++) {
      E = g[q]; E.up = cima; E.yt = yde(E.e.ps[E.e.ps.length - 1].s); E.yb = yde(E.e.ps[0].s); E.xh = cima ? E.x + 1.13 * sp : E.x + 0.05 * sp;
      var tam = 3.5 * sp + (E.e.b >= 32 ? 0.6 * sp : 0); E.yh = cima ? Math.min(E.yt - tam, 2 * sp) : Math.max(E.yb + tam, 2 * sp);
    }
    if (g.length > 1) {
      var A = g[0], Z = g[g.length - 1], inc = O.lim((Z.yh - A.yh) / (Z.xh - A.xh), -0.16, 0.16) * 0.62, d = 0, nv = 0; for (q = 0; q < g.length; q++) nv = Math.max(nv, Math.round(Math.log(g[q].e.b / 4) / Math.LN2));
      var mi = (2.55 + 0.72 * (nv - 1)) * sp, y0 = A.yh;
      for (q = 0; q < g.length; q++) { E = g[q]; var yy = y0 + inc * (E.xh - A.xh); d = cima ? Math.min(d, E.yt - mi - yy) : Math.max(d, E.yb + mi - yy); }
      var fol = cima ? 1e9 : -1e9; for (q = 0; q < g.length; q++) { E = g[q]; yy = y0 + d + inc * (E.xh - A.xh); fol = cima ? Math.min(fol, E.yt - 3.3 * sp - yy) : Math.max(fol, E.yb + 3.3 * sp - yy); }
      for (q = 0; q < g.length; q++) { E = g[q]; E.yh = y0 + d + inc * (E.xh - A.xh); E.gr = g; } g.inc = inc; g.nv = nv;
    }
  }
  function nota(E, h) {
    var e = E.e, x = E.x, s = '', q, p, y, cls = 'nt', c = e.b >= 4 ? 'cp' : e.b === 2 ? 'cm' : 'cs', ly = 0, xx;
    if (e.r) {
      q = e.b === 1 ? 'p1' : e.b === 2 ? 'p2' : e.b === 4 ? 'p4' : e.b === 8 ? 'p8' : e.b === 16 ? 'p16' : e.b === 32 ? 'p32' : 'p64';
      xx = E.B.ev.length === 1 && E.B.pri && E.B.ult ? E.xr + E.w / 2 - 0.6 * sp : x; h.push(gl(q, xx, q === 'p1' ? sp : 2 * sp)); if (e.pt) h.push(gl('pto', xx + 1.5 * sp, 1.5 * sp)); if (e.pt > 1) h.push(gl('pto', xx + 2.1 * sp, 1.5 * sp)); return;
    }
    var R = op.res && op.res[e.id]; if (R && R.c) cls += ' ' + R.c; if (op.esconde && op.esconde(e.id)) cls += ' oculta';
    s += '<g id="' + (op.pre || 'n') + e.id + '" class="' + cls + '">';
    /* linhas suplementares */
    for (q = 0; q < e.ps.length; q++) { y = yde(e.ps[q].s); for (ly = -sp; ly >= y - 1; ly -= sp) s += ret(x - 0.35 * sp, ly - 0.6, (e.b === 1 ? 2.4 : 1.9) * sp, 1.2); for (ly = 5 * sp; ly <= y + 1; ly += sp) s += ret(x - 0.35 * sp, ly - 0.6, (e.b === 1 ? 2.4 : 1.9) * sp, 1.2); }
    var dx = [], ant = null; for (q = 0; q < e.ps.length; q++) { dx[q] = 0; if (ant !== null && e.ps[q].s - e.ps[ant].s === 1 && !dx[ant]) dx[q] = E.up ? 1.13 * sp : (dx[ant] = 0, 1.13 * sp); ant = q; }
    if (!E.up && O.acha(dx, function (v) { return v; })) { for (q = 0; q < dx.length; q++) dx[q] = dx[q] ? 0 : (temviz(e, q) ? -1.13 * sp : 0); }
    var ax = 0; for (q = e.ps.length - 1; q >= 0; q--) {
      p = e.ps[q]; y = yde(p.s); s += gl(c, x + dx[q], y);
      if (p.ac !== null && p.ac !== undefined) { var g = p.ac === 1 ? 'su' : p.ac === -1 ? 'be' : p.ac === 0 ? 'na' : p.ac === 2 ? 'ds' : 'db', aw = LARG[g]; s += gl(g, x - (aw + 0.22 + ax) * sp + Math.min(0, dx[q]), y); ax += aw + 0.15; }
      if (e.pt) { var py = (38 - p.s) % 2 === 0 ? y - sp / 2 : y, px = x + (e.b === 1 ? 2.0 : 1.55) * sp + Math.max(0, dx[q]); s += gl('pto', px, py); if (e.pt > 1) s += gl('pto', px + 0.6 * sp, py); }
    }
    if (e.b > 1) {
      s += ret(E.xh - 0.7, Math.min(E.yh, E.up ? E.yb : E.yt), 1.4, Math.abs(E.yh - (E.up ? E.yb : E.yt)));
      if (e.b >= 8 && !E.gr) s += gl('f' + Math.min(64, e.b) + (E.up ? 'c' : 'b'), E.xh - 0.7, E.yh);
    }
    s += '</g>'; h.push(s);
    /* apojaturas */
    if (e.gr.length) { var gx = x - ax * sp - (ax ? 0.3 : 0.1) * sp - e.gr.length * 1.35 * sp; for (q = 0; q < e.gr.length; q++) { var gg = e.gr[q], gy = yde(gg.s), k6 = 0.62; for (ly = -sp; ly >= gy - 1; ly -= sp) h.push(ret(gx - 0.2 * sp, ly - 0.5, 1.2 * sp, 1)); for (ly = 5 * sp; ly <= gy + 1; ly += sp) h.push(ret(gx - 0.2 * sp, ly - 0.5, 1.2 * sp, 1)); if (gg.ac !== null) h.push(gl(gg.ac === 1 ? 'su' : gg.ac === -1 ? 'be' : 'na', gx - 0.62 * sp, gy, 0.55)); h.push(gl('cp', gx, gy, k6)); h.push(ret(gx + 0.68 * sp, gy - 2.3 * sp, 1, 2.2 * sp)); if (e.gr.length === 1) { h.push(gl('f8c', gx + 0.66 * sp, gy - 2.3 * sp, 0.6)); } else if (q) h.push('<path d="M' + f1(gx - 0.67 * sp) + ' ' + f1(yde(e.gr[q - 1].s) - 2.3 * sp) + 'L' + f1(gx + 0.68 * sp + 1) + ' ' + f1(gy - 2.3 * sp) + '" stroke="currentColor" stroke-width="' + f1(0.32 * sp) + '" fill="none"/>'); top = Math.min(top, gy - 2.8 * sp); gx += 1.35 * sp; } }
  }
  /* dedos, posicoes, arcadas e textos: por cima de tudo, inclusive das ligaduras */
  function sinais(E, h) {
    var e = E.e, x = E.x, q; if (e.r) return;
    var topo = Math.min(E.yt - 0.85 * sp, E.up && e.b > 1 ? E.yh - 0.5 * sp : 1e9), base = Math.max(E.yb, !E.up && e.b > 1 ? E.yh : -1e9) + 0.55 * sp, cx = x + 0.59 * sp;
    function perto(g, alt) { var la = E.up, y1 = la ? E.yb + 1.05 * sp : E.yt - 1.05 * sp; if (y1 > -1 && y1 < 4 * sp + 1 && Math.abs(y1 / sp - Math.round(y1 / sp)) < 0.1) y1 += la ? 0.5 * sp : -0.5 * sp; if (g === 'ac') y1 += la ? 0.5 * sp : 0; if (g === 'ac' || g === 'te') h.push(gl(g, cx - (g === 'ac' ? 0.68 : 0.68) * sp, y1)); else h.push(gl(g, cx - 0.17 * sp, y1)); if (la) base = Math.max(base, y1 + alt * sp); else topo = Math.min(topo, y1 - alt * sp); }
    if (e.ar.indexOf('stac') >= 0) perto('st', 0.5); if (e.ar.indexOf('ten') >= 0) perto('te', 0.5); if (e.ar.indexOf('acc') >= 0) perto('ac', 1.1);
    topo = Math.min(topo, -0.5 * sp);
    if (e.ar.indexOf('marc') >= 0) { h.push(gl('ma', cx - 0.5 * sp, topo)); topo -= 1.2 * sp; }
    var D = op.dd && op.dd[e.id], dedos = op.dedos === undefined ? 0 : op.dedos, mostra = null;
    if (D) {
      if (dedos === 2 || (dedos === 1 && (D.muda || D.destaque || D.pri))) mostra = D.ac && D.ac.length > 1 ? O.cada(D.ac, function (z) { return z.f; }).reverse() : [D.f];
    } else if (e.fg !== undefined && op.dedos !== -1) mostra = [e.fg];
    if (mostra || e.ar.length || e.tx) {
      var alto = (mostra ? mostra.length * 1.35 : 0) + (D && D.muda && dedos ? 1.35 : 0) + (e.ar.length ? 1.6 : 0) + 0.3;
      O.cada(arcos, function (c) { if (cx < c[0] - 0.4 * sp || cx > c[2] + 0.4 * sp) return; var k, t, ya = 1e9; for (k = -1; k < 2; k++) { t = O.lim((cx + k * 0.45 * sp - c[0]) / (c[2] - c[0]), 0, 1); ya = Math.min(ya, c[1] + (c[3] - c[1]) * t * t * (3 - 2 * t) - c[4] * 3 * t * (1 - t)); } if (topo - ya < alto * sp) topo = Math.min(topo, ya - 0.3 * sp); });
    }
    if (mostra) { for (q = mostra.length - 1; q >= 0; q--) { h.push(tx(mostra[q], cx, topo - 0.05 * sp, 1.45, 'dd')); topo -= 1.35 * sp; } }
    if (D && D.muda && dedos) { h.push(tx(D.p + 'ª', cx, topo - 0.1 * sp, 1.3, 'ps')); topo -= 1.35 * sp; }
    if (e.ar.indexOf('harm') >= 0) { h.push(gl('ha', cx - 0.35 * sp, topo - 0.3 * sp)); topo -= 1.1 * sp; }
    if (e.ar.indexOf('baixo') >= 0) { h.push(gl('bx', cx - 0.62 * sp, topo, 0.95)); topo -= 1.6 * sp; } if (e.ar.indexOf('cima') >= 0) { h.push(gl('bc', cx - 0.5 * sp, topo, 0.95)); topo -= 2.2 * sp; }
    if (e.ar.indexOf('tr') >= 0) { h.push(gl('tr', cx - 1 * sp, topo)); topo -= 1.9 * sp; } if (e.ar.indexOf('mord') >= 0) { h.push(gl('mo', cx - 1.1 * sp, topo)); topo -= 1.3 * sp; } if (e.ar.indexOf('pral') >= 0) { h.push(gl('pr', cx - 1.1 * sp, topo)); topo -= 1.3 * sp; } if (e.ar.indexOf('turn') >= 0) { h.push(gl('tu', cx - 1 * sp, topo)); topo -= 1.3 * sp; }
    if (e.ar.indexOf('ferm') >= 0) { h.push(gl('fe', cx - 1.2 * sp, topo)); topo -= 1.7 * sp; }
    if (e.tx) { h.push(tx(e.tx, x, topo - 0.2 * sp, 1.3, 'mk', 'start')); topo -= 1.6 * sp; }
    E.topo = topo; E.base = base; top = Math.min(top, topo - 0.4 * sp); bot = Math.max(bot, base + 0.4 * sp, E.yb + 1.2 * sp);
  }
  function temviz(e, q) { return O.acha(e.ps, function (p, z) { return z !== q && Math.abs(p.s - e.ps[q].s) === 1; }) && q % 2 === 0; }
  function barra(g, h) {
    var A = g[0], n, q, E, esp = 0.5 * sp, sen = A.up ? 1 : -1, s = '', nb = O.cada(g, function (E) { return Math.round(Math.log(E.e.b / 4) / Math.LN2); });
    function pol(x1, x2, n) { var y1 = A.yh + g.inc * (x1 - A.xh) + sen * n * 0.75 * sp, y2 = A.yh + g.inc * (x2 - A.xh) + sen * n * 0.75 * sp, e2 = sen * esp; s += 'M' + f1(x1 - 0.7) + ' ' + f1(y1) + 'L' + f1(x2 + 0.7) + ' ' + f1(y2) + 'L' + f1(x2 + 0.7) + ' ' + f1(y2 + e2) + 'L' + f1(x1 - 0.7) + ' ' + f1(y1 + e2) + 'Z'; }
    pol(A.xh, g[g.length - 1].xh, 0);
    for (n = 1; n < g.nv; n++) {
      q = 0; while (q < g.length) {
        if (nb[q] <= n) { q++; continue; } var z = q; while (z + 1 < g.length && nb[z + 1] > n && !(n >= 2 && corta(g[z], g[z + 1]))) z++;
        if (z > q) pol(g[q].xh, g[z].xh, n); else { var esq = q === g.length - 1 || (q > 0 && nb[q - 1] >= nb[Math.min(g.length - 1, q + 1)] && Math.abs((g[q].e.t / (TQ / 2)) % 1) > 0.01); pol(esq ? g[q].xh - 1.1 * sp : g[q].xh, esq ? g[q].xh : g[q].xh + 1.1 * sp, n); } q = z + 1;
      }
    }
    h.push('<path d="' + s + '"' + (op.esconde && op.esconde(A.e.id) ? ' class="oculta"' : '') + '/>');
    for (q = 0; q < g.length; q++) { top = Math.min(top, g[q].yh - 0.8 * sp); bot = Math.max(bot, g[q].yh + 0.8 * sp); }
  }
  function corta(A, B) { return Math.floor((A.e.t + 1) / (TQ / 2)) !== Math.floor((B.e.t + 1) / (TQ / 2)); }
  function quialteras(l, h) {
    var q = 0, z; while (q < l.length) {
      var t = l[q].e.tp; if (!t) { q++; continue; } z = q; while (z + 1 < l.length && l[z + 1].e.tp && l[z + 1].e.tp.id === t.id) z++;
      /* grupos longos (3:2:12) mostram um numero por tempo */
      var s = q; while (s <= z) {
        var f = s; if (z - q + 1 > t.p * 1.5) { while (f < z && Math.floor((l[f + 1].e.t + 1) / TQ) === Math.floor((l[s].e.t + 1) / TQ)) f++; } else f = z;
        var A = l[s], Z = l[f], nota1 = A.e.r ? Z : A, up = nota1.up, junto = A.gr && A.gr === Z.gr, xm = (A.x + Z.x) / 2 + 0.59 * sp, ym, q2;
        if (junto || up === undefined) { ym = (A.yh + Z.yh) / 2 + (up ? -0.5 * sp : 1.6 * sp); if (up) { for (q2 = s; q2 <= f; q2++) if (l[q2].topo !== undefined) ym = Math.min(ym, l[q2].topo - 0.3 * sp); } }
        else { ym = -0.8 * sp; for (q2 = s; q2 <= f; q2++) if (l[q2].topo !== undefined) ym = Math.min(ym, l[q2].topo); h.push('<path d="M' + f1(A.x) + ' ' + f1(ym + 0.4 * sp) + 'v' + f1(-0.7 * sp) + 'H' + f1(xm - 0.8 * sp) + 'M' + f1(xm + 0.8 * sp) + ' ' + f1(ym - 0.3 * sp) + 'H' + f1(Z.x + 1.2 * sp) + 'v' + f1(0.7 * sp) + '" class="li"/>'); ym += 0.2 * sp; }
        if (s === q || f < z || z - q + 1 <= t.p * 1.5 || s < q + 9) h.push(tx(z - q + 1 > t.p * 1.5 ? f - s + 1 : t.p, xm, ym, 1.35, 'qi')); top = Math.min(top, ym - 1.3 * sp); bot = Math.max(bot, ym + 0.4 * sp); s = f + 1;
      }
      q = z + 1;
    }
  }
  function curvas(l, h, ultima, fx) {
    var q, E, prev = null, aber = O.cada(abertos, function (o) { return { x: L.cab - 0.8 * sp, y: null, cont: true, ini: 0 }; }); abertos = [];
    function arco(x1, y1, x2, y2, cima, alt) { var s = cima ? -1 : 1, d = x2 - x1, hh = alt || O.lim(d * 0.13, 0.7 * sp, 2.1 * sp), a1 = 0.28 * d, g = 0.16 * sp; if (cima) arcos.push([x1, y1, x2, y2, hh + g]); h.push('<path class="cv" d="M' + f1(x1) + ' ' + f1(y1) + 'C' + f1(x1 + a1) + ' ' + f1(y1 + s * hh) + ' ' + f1(x2 - a1) + ' ' + f1(y2 + s * hh) + ' ' + f1(x2) + ' ' + f1(y2) + 'C' + f1(x2 - a1) + ' ' + f1(y2 + s * (hh + g)) + ' ' + f1(x1 + a1) + ' ' + f1(y1 + s * (hh + g)) + ' ' + f1(x1) + ' ' + f1(y1) + 'Z"/>'); var ym = (y1 + y2) / 2 + s * hh * 0.78; if (cima) top = Math.min(top, ym - 0.5 * sp); else bot = Math.max(bot, ym + 0.5 * sp); }
    if (ligada && l.length && !l[0].e.r) { E = l[0]; arco(L.cab - 0.6 * sp, E.up ? E.yb + 0.8 * sp : E.yt - 0.8 * sp, E.x + 0.1 * sp, E.up ? E.yb + 0.8 * sp : E.yt - 0.8 * sp, !E.up, 0.7 * sp); } ligada = null;
    for (q = 0; q < l.length; q++) {
      E = l[q]; if (E.e.r) { for (var z = 0; z < E.e.sc; z++) aber.pop(); continue; }
      if (E.e.lig) { var N = l[q + 1]; if (N && !N.e.r) O.cada(E.e.ps, function (p) { if (!O.acha(N.e.ps, function (r) { return r.m === p.m; })) return; var c = E.e.ps.length > 1 ? p === E.e.ps[E.e.ps.length - 1] : !E.up, y = yde(p.s) + (c ? -0.75 : 0.75) * sp; arco(E.x + 0.95 * sp, y, N.x + 0.2 * sp, y, c, O.lim((N.x - E.x) * 0.12, 0.45 * sp, 0.9 * sp)); }); else if (!N) { ligada = E.e; arco(E.x + 0.95 * sp, E.up ? E.yb + 0.75 * sp : E.yt - 0.75 * sp, fx - 0.2 * sp, E.up ? E.yb + 0.75 * sp : E.yt - 0.75 * sp, !E.up, 0.6 * sp); } }
      for (z = 0; z < E.e.sc; z++) { var o = aber.pop(); if (o) liga(o, q); }
      for (z = 0; z < E.e.so; z++) aber.push({ x: E.x + 0.4 * sp, ini: q });
    }
    O.cada(aber, function (o) { o.fimLinha = true; liga(o, l.length - 1); abertos.push(1); });
    function liga(o, fim) {
      var q, cima = false, A = l[o.ini], Z = l[fim], y1, y2, x1, x2; if (!A || !Z || (A === Z && !o.cont && !o.fimLinha)) return;
      for (q = o.ini; q <= fim; q++) if (!l[q].e.r && !l[q].up) cima = true;
      function ponta(E) { if (E.e.r) return cima ? -0.6 * sp : 4.6 * sp; return cima ? (E.up && E.e.b > 1 ? E.yh - 0.5 * sp : E.yt - 0.85 * sp - (E.e.ar.indexOf('stac') >= 0 || E.e.ar.indexOf('ten') >= 0 ? 0.6 * sp : 0)) : E.yb + 0.85 * sp + (E.e.ar.indexOf('stac') >= 0 || E.e.ar.indexOf('ten') >= 0 ? 0.6 * sp : 0); }
      y1 = ponta(A); y2 = ponta(Z); x1 = o.cont ? L.cab - 0.6 * sp : A.x + (cima && A.up ? 1 : 0.6) * sp; x2 = o.fimLinha ? fx - 0.2 * sp : Z.x + 0.6 * sp; if (x2 - x1 < sp) return;
      if (o.cont) y1 = y2; if (o.fimLinha) y2 = y1; var lim = O.lim((x2 - x1) * 0.16, 1.2 * sp, 2.4 * sp); if (y2 - y1 > lim) { if (cima) y2 = y1 + lim; else y1 = y2 - lim; } else if (y1 - y2 > lim) { if (cima) y1 = y2 + lim; else y2 = y1 - lim; }
      var alt = O.lim((x2 - x1) * 0.13, 0.75 * sp, 1.9 * sp), nec = 0, t, base;
      for (q = o.ini + 1; q < fim; q++) if (!l[q].e.r) { t = (l[q].x + 0.6 * sp - x1) / (x2 - x1); base = y1 + (y2 - y1) * t; var pr = cima ? base - ponta(l[q]) : ponta(l[q]) - base, k4 = 3 * t * (1 - t); if (k4 > 0.2) nec = Math.max(nec, pr / k4); }
      arco(x1, y1, x2, y2, cima, Math.min(Math.max(alt, nec + 0.15 * sp), 5.5 * sp));
    }
  }
};
})();
