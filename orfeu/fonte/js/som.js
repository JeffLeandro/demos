/* som.js: violino de amostras reais, bordao, metronomo com agenda antecipada. */
(function () {
'use strict';
var AC = window.AudioContext || window.webkitAudioContext, ctx = null, bufs = null, saida = null, desl = 0, carregando = null, S = O.som = {};
/* [midi, inicio, duracao, correcao em centesimos] */
var TAB = [[55, 0.15, 2.9, 0], [57, 3.17, 2.9, 0], [60, 6.19, 2.9, 1], [64, 9.21, 2.9, 0], [67, 12.23, 2.9, 0], [69, 15.25, 2.9, 8], [72, 18.27, 2.9, 6], [76, 21.29, 2.9, 4], [79, 24.31, 2.9, 3], [81, 27.33, 2.9, -4], [84, 30.35, 2.9, -13], [88, 33.37, 2.9, 11], [91, 36.39, 2.2, 10], [93, 38.71, 2.2, 9], [96, 41.03, 2.2, 3]];
S.tem = !!AC; S.pronto = false; S.vol = 1; S.la = 440;
S.ctx = function () { return ctx; };
S.agora = function () { return ctx ? ctx.currentTime : 0; };
/* precisa ser chamado dentro de um toque do dedo (regra do iPad) */
S.abre = function () {
  if (!AC) return null;
  if (!ctx) {
    try { ctx = new AC(); } catch (e) { return null; }
    if (/iPad|iPhone|iPod/.test(navigator.userAgent) && ctx.sampleRate !== 44100 && ctx.close) { toquinho(); try { ctx.close(); } catch (e2) {} ctx = new AC(); }
    saida = ctx.createGain(); saida.gain.value = 1; var c = ctx.createDynamicsCompressor ? ctx.createDynamicsCompressor() : null;
    if (c) { c.threshold.value = -12; c.ratio.value = 3; saida.connect(c); c.connect(ctx.destination); } else saida.connect(ctx.destination);
    S.saida = saida; bipes(); if (!bufs) S.carrega();
  }
  if (ctx.state && ctx.state !== 'running' && ctx.resume) ctx.resume(); toquinho(); return ctx;
};
function toquinho() { var b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); if (s.start) s.start(0); else s.noteOn(0); }
/* depois de usar a camera o iPad pode calar o audio: comeca de novo */
S.renova = function () { S.paraTudo(); if (ctx && ctx.close) try { ctx.close(); } catch (e) {} ctx = null; };
S.carrega = function (fim) {
  if (S.pronto) { if (fim) fim(); return; } if (fim) (S.espera = S.espera || []).push(fim); if (carregando || !ctx) return; carregando = true;
  O.traz('som/violino.mp3', function (ab) {
    ctx.decodeAudioData(ab, function (b) {
      /* o mp3 ganha um atraso que muda de navegador para navegador: o estalo do comeco (aos 0,05 s) mostra quanto */
      var d = b.getChannelData(0), i, n = Math.floor(b.sampleRate * 0.14), m = 0, p = 0; for (i = 0; i < n; i++) if (Math.abs(d[i]) > m) { m = Math.abs(d[i]); p = i; }
      desl = p / b.sampleRate - 0.0502; bufs = b; S.pronto = true; carregando = null; O.cada(S.espera || [], function (f) { f(); }); S.espera = [];
    }, function () { carregando = null; S.falhou = true; });
  }, function () { carregando = null; S.falhou = true; }, 'arraybuffer');
};
var vivos = [];
function poe(no, ate) { vivos.push({ n: no, ate: ate }); if (vivos.length > 120) { var t = ctx.currentTime; vivos = vivos.filter(function (v) { return v.ate > t - 1; }); } }
function dispara(s, q, of, du) { if (s.start) { if (of === undefined) s.start(q); else s.start(q, of, du); } else if (of === undefined) s.noteOn(q); else s.noteGrainOn(q, of, du); }
function cala(s, q) { try { if (s.stop) s.stop(q || 0); else s.noteOff(q || 0); } catch (e) {} }
S.paraTudo = function () { O.cada(vivos, function (v) { cala(v.n, 0); }); vivos = []; if (S.tocando) { var p = S.tocando; S.tocando = null; p.vivo = false; clearInterval(p.id); if (p.fim) p.fim(true); } };
/* toca uma nota: m midi, q quando, d duracao, op {leg: veio ligada, vol} */
S.nota = function (m, q, d, op) {
  if (!ctx) return; op = op || {}; var v = (op.vol === undefined ? 0.8 : op.vol) * S.vol, g = ctx.createGain(), at = op.leg ? 0.018 : 0.03, i, b = null, f = 440 * Math.pow(2, (m - 69) / 12) * S.la / 440;
  g.connect(saida);
  if (bufs) {
    for (i = 0; i < TAB.length; i++) if (!b || Math.abs(TAB[i][0] - m) < Math.abs(b[0] - m)) b = TAB[i];
    var s = ctx.createBufferSource(), r = Math.pow(2, (m - b[0] - b[3] / 100) / 12) * S.la / 440, of = b[1] + desl + (op.leg ? 0.22 : 0.012), max = b[2] - (op.leg ? 0.24 : 0.03); s.buffer = bufs; s.playbackRate.value = r; s.connect(g);
    /* notas longas: emenda pedacos do meio da amostra */
    var disp = max / r; env(g, q, d, v, at, op.leg ? 0.05 : 0.09); dispara(s, q, Math.max(0, of), max); poe(s, q + d + 0.3); cala(s, q + d + 0.25);
    var ini = q + disp - 0.35; while (ini < q + d) { var s2 = ctx.createBufferSource(), g2 = ctx.createGain(); s2.buffer = bufs; s2.playbackRate.value = r; s2.connect(g2); g2.connect(g); g2.gain.setValueAtTime(0.0001, ini); g2.gain.linearRampToValueAtTime(1, ini + 0.18); dispara(s2, ini, b[1] + desl + 0.5, b[2] - 0.55); poe(s2, q + d + 0.3); cala(s2, q + d + 0.25); ini += (b[2] - 0.55) / r - 0.35; }
  } else {
    var o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g3 = ctx.createGain(); o1.type = 'sawtooth'; o2.type = 'triangle'; o1.frequency.value = o2.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = Math.min(6000, f * 5); g3.gain.value = 0.22; o1.connect(lp); o2.connect(lp); lp.connect(g3); g3.connect(g);
    env(g, q, d, v, 0.05, 0.08); dispara(o1, q); dispara(o2, q); cala(o1, q + d + 0.2); cala(o2, q + d + 0.2); poe(o1, q + d + 0.3); poe(o2, q + d + 0.3);
  }
};
function env(g, q, d, v, a, r) { g.gain.setValueAtTime(0.0001, q); g.gain.linearRampToValueAtTime(v, q + a); g.gain.setValueAtTime(v, Math.max(q + a, q + d - 0.02)); g.gain.linearRampToValueAtTime(0.0001, Math.max(q + a, q + d - 0.02) + r); }

/* toca uma linha (O.linha). op: {bpm, t0, aoTocar(i), fim(cancelado), leg, vol, clique: bool, comp} */
S.toca = function (ln, op) {
  if (!S.abre()) return null; if (!op.segue) S.paraTudo(); else if (S.tocando) { S.tocando.vivo = false; clearInterval(S.tocando.id); S.tocando = null; } var ps = op.passo || 1, an = op.ana || 0, u = 60 / op.bpm, p = { vivo: true, fim: op.fim, i: 0, v: 0, b: 0 }, t0 = op.t0 || ctx.currentTime + 0.12, N = ln.length, tot = N ? ln[N - 1].t + ln[N - 1].d : 0, bt = op.clique ? (an % ps) : 1e9; p.t0 = t0; p.u = u; p.tot = tot; S.tocando = p;
  function passo() {
    if (!p.vivo) return; var t = ctx.currentTime, x, q, d, pr;
    while (p.i < N && t0 + ln[p.i].t * u < t + 0.6) {
      x = ln[p.i]; pr = ln[p.i - 1]; q = t0 + x.t * u; d = x.d * u;
      if (!x.r) { var gr = x.evs[0].gr, ga = 0; if (gr.length && d > 0.12) { ga = Math.min(0.11, d * 0.4 / gr.length); O.cada(gr, function (g, k) { S.nota(g.m, q + k * ga, ga, { vol: 0.6, leg: k > 0 }); }); ga *= gr.length; }
        var lg = pr && !pr.r && pr.leg, du = x.stac ? Math.min(d * 0.5, 0.25) : x.leg ? d + 0.02 : d * 0.94; O.cada(x.ms, function (m, k) { S.nota(m, q + ga + (x.ms.length > 2 ? k * 0.03 : 0), Math.max(0.06, du - ga), { leg: lg || ga > 0, vol: (op.vol || 0.8) * (x.ms.length > 1 ? 0.6 : 1) }); }); }
      p.i++;
    }
    if (op.bts) { while (p.b < op.bts.length && t0 + op.bts[p.b].t * u < t + 0.6) { S.clique(t0 + op.bts[p.b].t * u, op.bts[p.b].f ? 2 : 1); p.b++; } }
    else while (bt < tot && t0 + bt * u < t + 0.6) { var fr = ((bt - an) % (op.comp || 4) + (op.comp || 4)) % (op.comp || 4); S.clique(t0 + bt * u, fr < 0.02 || (op.comp || 4) - fr < 0.02 ? 2 : 1); bt += ps; }
    var pos = (t - t0) / u; if (op.aoTocar) { while (p.v < N && ln[p.v].t <= pos + 0.02) { op.aoTocar(p.v, ln[p.v]); p.v++; } }
    if (t > t0 + tot * u + 0.25) { p.vivo = false; clearInterval(p.id); if (S.tocando === p) S.tocando = null; if (op.fim) op.fim(false); }
  }
  p.id = setInterval(passo, 40); passo(); return p;
};
S.para = S.paraTudo;

/* cliques do metronomo */
var CLI = [];
function bipes() {
  var sr = ctx.sampleRate, cfg = [[0, 0], [1150, 0.045], [1750, 0.05], [820, 0.03]], k; CLI = [];
  for (k = 0; k < 4; k++) { var n = Math.floor(sr * 0.07), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), i, f = cfg[k][0]; for (i = 0; i < n; i++) { var e = Math.exp(-i / sr / 0.011); d[i] = f ? e * (0.75 * Math.sin(2 * Math.PI * f * i / sr) + 0.35 * Math.sin(2 * Math.PI * f * 2.76 * i / sr) * Math.exp(-i / sr / 0.004)) * Math.min(1, i / 12) : 0; } CLI.push(b); }
}
S.volClique = 0.9;
S.clique = function (q, tipo) { if (!ctx || !tipo) return; var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = CLI[tipo]; g.gain.value = S.volClique * (tipo === 2 ? 1 : tipo === 3 ? 0.45 : 0.75); s.connect(g); g.connect(ctx.destination); dispara(s, q); poe(s, q + 0.1); return s; };

/* metronomo. c: {bpm, tempos, sub, acento, so24, mudo:[toca,cala], acel:{ate,passo,cada}, aoTempo(info)} */
S.metro = { ligado: false, c: { bpm: 60, tempos: 4, sub: 1, acento: true, so24: false, mudo: null, acel: null } };
S.metro.liga = function (c, t0) {
  var M = S.metro; if (!S.abre()) return false; M.desliga(); if (c) M.c = c; M.ligado = true; M.fila = []; M.k = 0; M.comp = 0; M.t = t0 || ctx.currentTime + 0.1; M.ini = M.t; M.bpm = M.c.bpm; M.cl = [];
  M.id = setInterval(passo, 25); passo(); return true;
  function passo() {
    if (!M.ligado) return; var t = ctx.currentTime, c = M.c;
    while (M.t < t + 0.15) {
      var sub = c.sub || 1, tp = Math.floor(M.k / sub), s = M.k % sub, mudo = false; if (c.mudo) mudo = M.comp % (c.mudo[0] + c.mudo[1]) >= c.mudo[0];
      var tipo = s ? 3 : tp === 0 && c.acento && c.tempos > 1 ? 2 : 1; if (c.so24 && !s && tp % 2 === 0) tipo = 0; if (c.so24 && s) tipo = 0; if (mudo) tipo = 0;
      if (tipo) M.cl.push(S.clique(M.t, tipo)); if (M.cl.length > 60) M.cl.splice(0, 30);
      if (!s) M.fila.push({ q: M.t, tempo: tp, comp: M.comp, mudo: mudo, bpm: M.bpm });
      M.t += 60 / M.bpm / sub; M.k++; if (M.k >= c.tempos * sub) { M.k = 0; M.comp++; if (c.acel && M.comp % c.acel.cada === 0 && M.bpm < c.acel.ate) { M.bpm = Math.min(c.acel.ate, M.bpm + c.acel.passo); if (M.aoMudar) M.aoMudar(M.bpm); } if (c.bpmNovo) { M.bpm = c.bpmNovo; c.bpmNovo = 0; } }
    }
    while (M.fila.length && M.fila[0].q <= t + 0.012) { var f = M.fila.shift(); M.ult = f; if (M.aoTempo) M.aoTempo(f); }
  }
};
S.metro.desliga = function () { var M = S.metro; if (!M.ligado) return; M.ligado = false; clearInterval(M.id); O.cada(M.cl || [], function (s) { if (s) cala(s, 0); }); M.cl = []; if (M.aoParar) M.aoParar(); };
S.metro.muda = function (bpm) { var M = S.metro; M.c.bpm = bpm; M.bpm = bpm; };

/* bordao: nota continua para afinar */
var bd = null;
S.bordao = function (m, quinta) {
  S.semBordao(); if (!S.abre()) return; var g = ctx.createGain(), l = [], t = ctx.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 * S.vol, t + 0.4); g.connect(saida);
  function som(f, v) { var h = [1, 0.62, 0.42, 0.24, 0.15, 0.09], i; for (i = 0; i < h.length; i++) { if (f * (i + 1) > 7000) break; var o = ctx.createOscillator(), k = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * (i + 1); k.gain.value = h[i] * v; o.connect(k); k.connect(g); dispara(o, t); l.push(o); } }
  var f = O.hz(m, S.la); som(f, 0.9); if (quinta) som(f * 1.5, 0.4); bd = { g: g, l: l, m: m }; S.bordaoM = m;
};
S.semBordao = function () { if (!bd) return; var b = bd, t = ctx.currentTime; bd = null; S.bordaoM = null; b.g.gain.cancelScheduledValues(t); b.g.gain.setValueAtTime(0.2 * S.vol, t); b.g.gain.linearRampToValueAtTime(0.0001, t + 0.2); O.cada(b.l, function (o) { cala(o, t + 0.25); }); };
})();
