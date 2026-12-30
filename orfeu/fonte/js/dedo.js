/* dedo.js: escolhe corda, posicao e dedo de cada nota (programacao dinamica) e mede a dificuldade.
   Cordas: 0 = Sol, 1 = Re, 2 = La, 3 = Mi. */
(function () {
'use strict';
var AB = [55, 62, 69, 76], AS = [25, 29, 33, 37];
O.CORDA = ['Sol', 'Ré', 'Lá', 'Mi']; O.SOLTA = AB;

/* todas as maneiras de tocar uma nota em cada corda ate a posicao mx */
function jeitos(s, m, mx, k0) {
  var r = [], k, p, f, d, sem;
  for (k = 0; k < 4; k++) {
    if (k0 !== undefined && k !== k0) continue;
    d = s - AS[k]; sem = m - AB[k]; if (sem < 0 || d < -1) continue;
    if (sem === 0) { for (p = 1; p <= mx; p++) r.push({ k: k, p: p, f: 0, c: 0, st: 0 }); }
    if (d <= 0 && sem > 0) { r.push({ k: k, p: 1, f: 1, c: 0.4, st: sem, meia: 1 }); continue; }
    for (p = 1; p <= mx; p++) {
      f = d - (p - 1); if (f < 1 || f > 5) continue;
      /* semitom esperado do dedo 1 na posicao p, escala media: 1,75 semitom por grau */
      var esp = 1.75 * (d - 1) + 1.6, ex = Math.abs(sem - esp) > 1.6 ? 0.6 : 0;
      if (f === 5) { if (sem - (1.75 * (p - 1) + 0.6) > 8.3) continue; r.push({ k: k, p: p, f: 4, c: 1.9 + ex, st: sem, ext: 1 }); }
      else if (d > 0) r.push({ k: k, p: p, f: f, c: ex, st: sem });
    }
  }
  return r;
}
var CP = [0, 0, 1.3, 0.45, 1.1, 0.8, 1.6, 1.4, 1.8, 2, 2.3, 2.6, 3, 3.4, 3.8];

function acorde(n, mx) {
  /* notas simultaneas: cada uma numa corda vizinha, mesma posicao */
  var q = n.ps.length, r = [], a, p, i, ok, l, j, c, x;
  for (a = 0; a <= 4 - q; a++) for (p = 1; p <= mx; p++) {
    l = []; ok = true; c = 0;
    for (i = 0; i < q && ok; i++) {
      j = jeitos(n.ps[i].s, n.ps[i].m, mx, a + i); x = null;
      for (var z = 0; z < j.length; z++) if ((j[z].f === 0 || j[z].p === p) && (!x || j[z].c < x.c)) x = j[z];
      if (!x) ok = false; else { l.push(x); c += x.c; }
    }
    if (!ok) continue;
    for (i = 0; i < q; i++) for (j = i + 1; j < q; j++) if (l[i].f && l[i].f === l[j].f && l[i].st !== l[j].st) c += 2.2;
    x = l[q - 1]; r.push({ k: x.k, p: p, f: x.f, c: c, st: x.st, ac: l, kb: l[0].k });
  }
  return r;
}

/* ln: linha de O.linha. op: {mx: posicao maxima, quarto: preferir 4o dedo a corda solta} */
O.dedilha = function (ln, op) {
  op = op || {}; var mx = op.mx || 3, qt = op.quarto !== false, N = ln.length, cand = [], i, j, k, n, c, a, b, custo, ant = -1, back = [], tot = [], e, fg, res = [];
  for (i = 0; i < N; i++) {
    n = ln[i]; back.push(null); tot.push(null); if (n.r) { cand.push(null); continue; }
    e = n.evs[0]; n.ps = e.ps; fg = e.fg;
    for (var m2 = mx; m2 <= 14; m2 += 2) { c = e.ps.length > 1 && e.ps.length < 5 ? acorde(n, m2) : jeitos(n.s, n.m, m2); if (c.length) break; }
    if (!c.length && e.ps.length > 1) { for (m2 = mx; m2 <= 14; m2 += 2) { c = jeitos(n.s, n.m, m2); if (c.length) break; } }
    if (!c.length) c = [{ k: 3, p: 14, f: 4, c: 9, st: n.m - 76, fora: 1 }];
    for (j = 0; j < c.length; j++) {
      a = c[j]; a.b = a.c + (a.f === 0 ? 0 : CP[Math.min(14, a.p)]) + (a.f === 4 && !a.ext ? 0.2 : 0);
      if (a.f === 0 && !a.ac) a.b += a.k === 0 ? 0.1 : qt ? (n.d < 0.2 ? 0.7 : 1.1) : 0.05;
      if (a.f === 0 && n.d >= 1.5 && a.k > 0 && !a.ac) a.b += 0.5;
      if (e.co !== undefined && a.k !== e.co) a.b += 9;
      if (fg !== undefined && fg !== a.f && !(a.ac && O.acha(a.ac, function (x) { return x.f === fg; }))) a.b += e.co !== undefined ? 20 : 5;
    }
    cand.push(c);
    tot[i] = []; back[i] = [];
    for (j = 0; j < c.length; j++) {
      a = c[j]; var me = 1e9, mi = 0;
      if (ant < 0) { me = a.b + (a.p > 1 ? 0.6 : 0); }
      else {
        var pc = cand[ant], pausa = i - ant > 1, u = ln[ant];
        for (k = 0; k < pc.length; k++) {
          b = pc[k]; custo = tot[ant][k];
          var dk = Math.abs((a.kb !== undefined && a.kb > b.k ? a.kb : a.k) - b.k), dp = Math.abs(a.p - b.p);
          custo += dk ? 0.3 * dk + (dk > 1 ? 0.7 : 0) + (u.leg && dk > 1 ? 0.8 : 0) : 0;
          if (dp) { custo += (b.f === 0 ? 1.0 : pausa ? 0.8 : 2.1) + 0.22 * dp - (a.f === b.f && a.f ? 0.35 : 0) + (u.leg && b.f ? 0.4 : 0) + (u.d < 0.3 ? 0.8 : 0); }
          else if (a.f && a.f === b.f && a.k !== b.k && a.st !== b.st) custo += 0.9;
          else if (a.f && a.f === b.f && a.k === b.k && a.st !== b.st) custo += 0.7;
          if (custo < me) { me = custo; mi = k; }
        }
        me += a.b;
      }
      tot[i].push(me); back[i].push(mi);
    }
    ant = i;
  }
  /* volta */
  var ult = -1, esc = []; for (i = N - 1; i >= 0; i--) {
    if (!cand[i]) { esc[i] = null; continue; }
    if (ult < 0) { j = 0; for (k = 1; k < tot[i].length; k++) if (tot[i][k] < tot[i][j]) j = k; }
    else j = back[ult][esc[ult]];
    esc[i] = j; ult = i;
  }
  var pp = null; for (i = 0; i < N; i++) {
    if (esc[i] === null || esc[i] === undefined) { res.push(null); continue; }
    a = cand[i][esc[i]]; var o = { k: a.k, f: a.f, p: a.p, st: a.st, ext: a.ext, meia: a.meia, fora: a.fora, ac: a.ac };
    o.muda = pp !== null && a.f !== 0 && a.p !== pp; if (a.f !== 0) pp = a.p; else if (pp === null) pp = a.p; res.push(o);
  }
  return res;
};

/* perfil tecnico e nivel 1..10 */
O.perfil = function (P, op) {
  var ln = O.linha(P), dd = O.dedilha(ln, op || { mx: 5 }), q = P.q || 72, n = 0, r = { pos: 0, mud: 0, dup: 0, rap: 0, leg: 0, esc: 0, arp: 0, sal: 0, tri: 0, sinc: 0, crom: 0, cor: 0, mx: 1, nps: 0 }, i, x, d, u = null, ud = null, dur = 0, lo = 999, hi = 0, nps = [], w;
  for (i = 0; i < ln.length; i++) {
    x = ln[i]; dur += x.d; if (x.r) { u = null; continue; } d = dd[i]; n++;
    lo = Math.min(lo, x.ms[0]); hi = Math.max(hi, x.m); if (d.p >= 3 && d.f) r.pos++; if (d.muda) r.mud++; if (x.ms.length > 1) r.dup++; if (x.leg) r.leg++;
    if (d.f) r.mx = Math.max(r.mx, d.p); w = q / 60 / x.d; nps.push(w); if (w > 4.5) r.rap++;
    if (x.evs[0].ar.indexOf('tr') >= 0) r.tri++; if (x.evs[0].ps[0].ac !== null) r.crom++;
    if (u) { var s = Math.abs(x.s - u.s); if (s === 1) r.esc++; else if (s > 1 && s < 5) r.arp++; else if (s >= 5) r.sal++; if (ud.k !== d.k) r.cor++; }
    if (Math.abs(x.t * 2 - Math.round(x.t * 2)) < 0.01 && Math.round(x.t * 2) % 2 && x.d >= 1) r.sinc++;
    u = x; ud = d;
  }
  n = n || 1; nps.sort(function (a, b) { return b - a; }); r.nps = nps[Math.floor(nps.length * 0.2)] || 0;
  var k; for (k in r) if (k !== 'mx' && k !== 'nps') r[k] = Math.round(r[k] / n * 100) / 100;
  r.n = n; r.dur = dur * 60 / q; r.lo = lo; r.hi = hi;
  var ac = Math.abs(P.ms.length ? P.ms[0].f : 0);
  var L = 1 + (r.mx <= 1 ? 0 : r.mx <= 3 ? 1.2 : r.mx <= 5 ? 2.4 : 3.6) + O.lim(r.pos * 2, 0, 0.9) + O.lim((r.nps - 1.6) * 0.42, 0, 3.4) + O.lim(r.dup * 7, 0, 2.6) + O.lim(r.mud * 8, 0, 0.9) + O.lim((ac - 2) * 0.22, 0, 0.8) + O.lim(r.crom * 3, 0, 0.8) + O.lim(r.sal * 4, 0, 0.7) + O.lim(r.cor * 0.9, 0, 0.5) + O.lim((n - 40) / 260, 0, 0.8);
  r.nivel = O.lim(Math.round(L), 1, 10); r.nv = Math.round(L * 10) / 10;
  return r;
};
O.NIVEL = ['', 'Primeiras notas', 'Iniciante', 'Iniciante firme', 'Básico', 'Intermediário', 'Intermediário firme', 'Avançado', 'Avançado firme', 'Concertista', 'Virtuose'];
})();
