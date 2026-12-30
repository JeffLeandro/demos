/* ouvido.js: grava (ou le o video da camera do iPad 2), acha as notas e compara com a partitura. */
(function () {
'use strict';
var V = O.ouvido = {}, HOP = 0.01;
/* ================= 1. captar ================= */
V.temMic = function () { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext)); };
var g = null;
V.grava = function (ok, erro, nivel) {
  var ctx = O.som.abre(); if (!ctx || !V.temMic()) { erro('semmic'); return; }
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (st) {
    var src = ctx.createMediaStreamSource(st), sp = ctx.createScriptProcessor(4096, 1, 1), mudo = ctx.createGain(); mudo.gain.value = 0;
    g = { st: st, src: src, sp: sp, l: [], n: 0, sr: ctx.sampleRate, t0: null, ctx: ctx };
    sp.onaudioprocess = function (e) {
      if (!g || g.pausa) return; var d = e.inputBuffer.getChannelData(0), c = new Float32Array(d.length), i, m = 0; for (i = 0; i < d.length; i++) { c[i] = d[i]; var a = d[i] < 0 ? -d[i] : d[i]; if (a > m) m = a; }
      if (g.t0 === null) g.t0 = (e.playbackTime || ctx.currentTime) - 2 * d.length / ctx.sampleRate; g.l.push(c); g.n += c.length; if (g.n > g.sr * 420) { V.para(function () {}); return; } if (nivel) nivel(m, g.n / g.sr); if (V.vivo) V.vivo(c, g.sr);
    };
    src.connect(sp); sp.connect(mudo); mudo.connect(ctx.destination); ok(g);
  })['catch'](function (e) { erro(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'negado' : 'falhou'); });
};
V.gravando = function () { return !!g; };
V.para = function (fim) {
  if (!g) { fim(null); return; } var x = g, b, o = 0; g = null; try { x.src.disconnect(); x.sp.disconnect(); } catch (e) {} O.cada(x.st.getTracks(), function (t) { t.stop(); });
  b = new Float32Array(x.n); O.cada(x.l, function (c) { b.set(c, o); o += c.length; }); fim({ d: b, sr: x.sr, t0: x.t0 });
};

/* ---- arquivo de audio ou video ---- */
function lePedaco(f, a, b, ok, erro) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { erro('leitura'); }; r.readAsArrayBuffer((f.slice || f.webkitSlice).call(f, a, b)); }
function mono(b) { var n = b.length, d = new Float32Array(n), c, i, x, k = b.numberOfChannels; for (c = 0; c < k; c++) { x = b.getChannelData(c); for (i = 0; i < n; i++) d[i] += x[i] / k; } return { d: d, sr: b.sampleRate, t0: null }; }
function decodifica(ab, ok, erro) { var c = O.som.abre(); if (!c) { erro('semaudio'); return; } var feito = false; try { var p = c.decodeAudioData(ab, function (b) { if (!feito) { feito = true; ok(mono(b)); } }, function () { if (!feito) { feito = true; erro('formato'); } }); if (p && p['catch']) p['catch'](function () {}); } catch (e) { if (!feito) { feito = true; erro('formato'); } } }
V.arquivo = function (f, ok, erro, prog) {
  /* video de iPhone/iPad (.mov) nao abre direto: tira a trilha de som de dentro */
  if (prog) prog(0.02);
  V.trilha(f, function (t) {
    if (t.pcm) { ok(t.pcm); return; }
    decodifica(t.adts.slice(0), ok, function () { decodifica(t.m4a(), ok, inteiro); });
  }, inteiro, prog);
  function inteiro() { if (f.size > 60e6) { erro('grande'); return; } lePedaco(f, 0, f.size, function (ab) { decodifica(ab, ok, erro); }, erro); }
};
/* leitor de MOV/MP4: le so os cabecalhos e os pedacos de audio, nunca o video inteiro */
V.trilha = function (f, ok, erro, prog) {
  function cc(v, p) { return String.fromCharCode(v.getUint8(p), v.getUint8(p + 1), v.getUint8(p + 2), v.getUint8(p + 3)); }
  function topo(p) {
    if (p + 8 > f.size) { erro('semmoov'); return; }
    lePedaco(f, p, Math.min(f.size, p + 16), function (ab) {
      var v = new DataView(ab), n = v.getUint32(0), t = cc(v, 4); if (p === 0 && !/^(ftyp|moov|mdat|wide|free|skip|pnot)$/.test(t)) { erro('naomp4'); return; }
      if (n === 1 && ab.byteLength >= 16) n = v.getUint32(8) * 4294967296 + v.getUint32(12); if (n === 0) n = f.size - p; if (n < 8) { erro('ruim'); return; }
      if (t === 'moov') lePedaco(f, p, p + n, moov, erro); else topo(p + n);
    }, erro);
  }
  function filhos(v, a, b) { var r = [], n; while (a + 8 <= b) { n = v.getUint32(a); if (n === 0) n = b - a; if (n < 8) break; r.push({ t: cc(v, a + 4), a: a + 8, b: Math.min(b, a + n), i: a }); a += n; } return r; }
  function um(l, t) { return O.acha(l, function (x) { return x.t === t; }); }
  function moov(ab) {
    try {
      var v = new DataView(ab), tr = filhos(v, 8, ab.byteLength).filter(function (x) { return x.t === 'trak'; }), i, som = null;
      for (i = 0; i < tr.length && !som; i++) {
        var md = um(filhos(v, tr[i].a, tr[i].b), 'mdia'); if (!md) continue; var fm = filhos(v, md.a, md.b), hd = um(fm, 'hdlr'), mh = um(fm, 'mdhd'), mi = um(fm, 'minf'); if (!hd || cc(v, hd.a + 8) !== 'soun' || !mi) continue;
        var st = um(filhos(v, mi.a, mi.b), 'stbl'); if (!st) continue; som = { s: filhos(v, st.a, st.b), esc: v.getUint32(mh.a + (v.getUint8(mh.a) === 1 ? 20 : 12)) };
      }
      if (!som) { erro('semsom'); return; }
      var sd = um(som.s, 'stsd'), sz = um(som.s, 'stsz'), sc = um(som.s, 'stsc'), co = um(som.s, 'stco'), c64 = !co; if (c64) co = um(som.s, 'co64');
      var e0 = sd.a + 8, tipo = cc(v, e0 + 4), ver = v.getUint16(e0 + 16), ch = v.getUint16(e0 + 24), bits = v.getUint16(e0 + 26), sr = v.getUint16(e0 + 32), eb = e0 + v.getUint32(e0), cab = e0 + 36 + (ver === 1 ? 16 : ver === 2 ? 36 : 0);
      var fix = v.getUint32(sz.a + 4), N = v.getUint32(sz.a + 8), nc = v.getUint32(co.a + 4), ns = v.getUint32(sc.a + 4), cks = [], k = 0, s = 0, j;
      for (i = 0; i < nc; i++) { while (k + 1 < ns && v.getUint32(sc.a + 8 + (k + 1) * 12) <= i + 1) k++; var q = v.getUint32(sc.a + 8 + k * 12 + 4), of = c64 ? v.getUint32(co.a + 8 + i * 8) * 4294967296 + v.getUint32(co.a + 12 + i * 8) : v.getUint32(co.a + 8 + i * 4), l = []; for (j = 0; j < q && s < N; j++, s++) l.push(fix && tipo === 'mp4a' ? fix : fix || v.getUint32(sz.a + 12 + s * 4)); cks.push({ o: of, l: l, n: 0, q: l.length }); }
      if (tipo === 'mp4a') { var asc = esds(v, cab, eb); if (!asc) { erro('semesds'); return; } O.cada(cks, function (c) { c.n = O.soma(c.l); }); junta(cks, function (ps) { aac(ps, cks, asc, v, e0, eb, som.esc); }); }
      else if (/^(sowt|twos|lpcm|in24|raw )$/.test(tipo)) { var bpf = ch * (tipo === 'in24' ? 3 : Math.max(1, bits >> 3)); O.cada(cks, function (c) { c.n = c.q * (fix > 1 ? fix : bpf); }); junta(cks, function (ps) { var tot = 0, d, z = 0, le = tipo !== 'twos' && tipo !== 'in24'; O.cada(ps, function (p) { tot += Math.floor(p.byteLength / bpf); }); d = new Float32Array(tot); O.cada(ps, function (p) { var w = new DataView(p), y; for (y = 0; y + bpf <= p.byteLength; y += bpf) d[z++] = bits === 16 ? w.getInt16(y, le) / 32768 : bits === 32 ? w.getInt32(y, le) / 2147483648 : (w.getInt8(y + (le ? 2 : 0)) * 65536) / 8388608; }); ok({ pcm: { d: d, sr: sr || som.esc, t0: null } }); }); }
      else erro('codec ' + tipo);
    } catch (e) { erro('ruim'); }
  }
  function junta(cks, fim) { var r = [], i = 0; (function vai() { if (i >= cks.length) { fim(r); return; } var a = i, b = i; while (b + 1 < cks.length && cks[b + 1].o === cks[b].o + cks[b].n) b++; lePedaco(f, cks[a].o, cks[b].o + cks[b].n, function (ab) { r.push(ab); i = b + 1; if (prog) prog(0.02 + 0.13 * i / cks.length); vai(); }, erro); })(); }
  function esds(v, a, b) { /* procura o descritor 5 (AudioSpecificConfig), tambem dentro de 'wave' */
    var l = filhos(v, a, b), w = um(l, 'wave'), x = um(l, 'esds') || (w && um(filhos(v, w.a, w.b), 'esds')), p; if (!x) return null; p = x.a + 4;
    function tam() { var n = 0, c, k = 0; do { c = v.getUint8(p++); n = (n << 7) | (c & 127); } while (c & 128 && ++k < 4); return n; }
    while (p < x.b) { var t = v.getUint8(p++), n = tam(); if (t === 3) { var fl = v.getUint8(p + 2); p += 3 + (fl & 128 ? 2 : 0) + (fl & 32 ? 2 : 0); } else if (t === 4) p += 13; else if (t === 5) { var r = [], i; for (i = 0; i < n; i++) r.push(v.getUint8(p + i)); return { b: r, raw: [x.i, x.b] }; } else p += n; } return null;
  }
  function aac(ps, cks, asc, v, e0, eb, esc) {
    var ot = asc.b[0] >> 3, si = ((asc.b[0] & 7) << 1) | (asc.b[1] >> 7), cc2 = (asc.b[1] >> 3) & 15, tam = [], tot = 0; O.cada(cks, function (c) { O.cada(c.l, function (n) { tam.push(n); tot += n; }); });
    if (ot === 5 || ot === 29) { ot = 2; } var u = new Uint8Array(tot + tam.length * 7), cru = new Uint8Array(tot), i, k = 0, z = 0, pi = 0, po = 0, cur = new Uint8Array(ps[0]);
    for (i = 0; i < tam.length; i++) {
      var n = tam[i], L = n + 7; if (po >= cur.length) { pi++; if (!ps[pi]) break; cur = new Uint8Array(ps[pi]); po = 0; }
      u[k] = 255; u[k + 1] = 0xF1; u[k + 2] = ((ot - 1) << 6) | (si << 2) | (cc2 >> 2); u[k + 3] = ((cc2 & 3) << 6) | (L >> 11); u[k + 4] = (L >> 3) & 255; u[k + 5] = ((L & 7) << 5) | 31; u[k + 6] = 0xFC;
      var ped = cur.subarray(po, po + n); u.set(ped, k + 7); cru.set(ped, z); k += L; z += n; po += n;
    }
    ok({ adts: u.buffer.slice(0, k), m4a: function () { return m4a(cru, tam, new Uint8Array(v.buffer.slice(e0, eb)), esc); } });
  }
  function m4a(cru, tam, ent, esc) { /* caixa M4A minima com a mesma descricao de audio do original */
    function u32(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
    function cx(t) { var p = [], i, n = 8, a = Array.prototype.slice.call(arguments, 1); O.cada(a, function (x) { n += x.length; }); p = p.concat(u32(n)); for (i = 0; i < 4; i++) p.push(t.charCodeAt(i)); O.cada(a, function (x) { for (i = 0; i < x.length; i++) p.push(x[i]); }); return p; }
    function zr(n) { var r = []; while (n--) r.push(0); return r; } var du = tam.length * 1024, mat = [0, 1, 0, 0].concat(zr(12), [0, 1, 0, 0], zr(12), [0x40, 0, 0, 0]);
    var ft = cx('ftyp', [77, 52, 65, 32, 0, 0, 0, 0, 77, 52, 65, 32, 109, 112, 52, 50, 105, 115, 111, 109]), sz = u32(0).concat(u32(0), u32(tam.length)); O.cada(tam, function (n) { sz = sz.concat(u32(n)); });
    function mv(of) { return cx('moov', cx('mvhd', zr(12), u32(esc), u32(du), [0, 1, 0, 0, 1, 0], zr(10), mat, zr(24), u32(2)), cx('trak', cx('tkhd', [0, 0, 0, 7], zr(8), u32(1), zr(4), u32(du), zr(12), [1, 0, 0, 0], mat, zr(8)), cx('mdia', cx('mdhd', zr(12), u32(esc), u32(du), [0x55, 0xC4, 0, 0]), cx('hdlr', zr(8), [115, 111, 117, 110], zr(13)), cx('minf', cx('smhd', zr(8)), cx('dinf', cx('dref', zr(4), u32(1), cx('url ', [0, 0, 0, 1]))), cx('stbl', cx('stsd', zr(4), u32(1), ent), cx('stts', zr(4), u32(1), u32(tam.length), u32(1024)), cx('stsc', zr(4), u32(1), u32(1), u32(tam.length), u32(1)), cx('stsz', sz), cx('stco', zr(4), u32(1), u32(of))))))); }
    var h = mv(0), tot = ft.length + h.length + 8 + cru.length, r = new Uint8Array(tot); h = mv(ft.length + h.length + 8); r.set(ft, 0); r.set(h, ft.length); r.set(u32(cru.length + 8).concat([109, 100, 97, 116]), ft.length + h.length); r.set(cru, ft.length + h.length + 8); return r.buffer;
  }
  topo(0);
};

/* ================= 2. altura de cada instante (YIN refinado) ================= */
function reduz(d, sr) { /* passa-baixa simples e corta a taxa pela metade; tira ronco grave */
  var f = sr >= 40000 ? 2 : 1, n = Math.floor(d.length / f), r = new Float32Array(n), i, s2 = sr / f, a = Math.exp(-2 * Math.PI * 130 / s2), px = 0, py = 0, x, k = 0;
  for (i = 0; i < n; i++) { if (f === 2) { k = i * 2; x = 0.5 * d[k] + 0.25 * ((d[k - 1] || 0) + (d[k + 1] || 0)); } else x = d[i]; py = a * (py + x - px); px = x; r[i] = py; }
  return { d: r, sr: s2 };
}
V.alturas = function (pcm, prog, fim) {
  var z = reduz(pcm.d, pcm.sr), d = z.d, sr = z.sr, hop = HOP * sr, N = Math.max(0, Math.floor((d.length - 1200) / hop)), W = Math.round(sr * 0.0232), TM = Math.ceil(sr / 185), tm = Math.floor(sr / 2900), P = new Float32Array(N), C = new Float32Array(N), E = new Float32Array(N), df = new Float32Array(TM + 3), i = 0;
  function quadro(f) {
    var o = Math.round(f * hop), t, j, s, x, e = 0, soma = 0, best = -1, mv = 9, y; for (j = 0; j < W; j++) { x = d[o + j]; e += x * x; } E[f] = Math.sqrt(e / W); if (E[f] < 0.0012) return;
    for (t = 1; t <= TM + 1; t++) { s = 0; for (j = 0; j < W; j += 2) { x = d[o + j] - d[o + j + t]; s += x * x; } soma += s; df[t] = s * t / (soma || 1e-12); }
    for (t = Math.max(2, tm); t <= TM; t++) { if (df[t] < 0.16 && df[t] <= df[t - 1] && df[t] <= df[t + 1]) { best = t; break; } if (df[t] < mv && df[t] <= df[t - 1] && df[t] <= df[t + 1]) { mv = df[t]; y = t; } }
    if (best < 0) { best = y; if (!best) return; } var v = df[best]; C[f] = Math.max(0, 1 - v); if (v > 0.5) { return; }
    var p = best + par(df[best - 1], df[best], df[best + 1]);
    /* refina medindo varios periodos de uma vez: o erro cai na mesma proporcao */
    var k = Math.floor((TM * 1.7) / p), t0, q, l = [], m = -1, mvv = 1e99, u; if (k > 1) { t0 = Math.round(k * p); for (u = -2; u <= 2; u++) { s = 0; for (j = 0; j < W; j++) { x = d[o + j] - d[o + j + t0 + u]; s += x * x; } l.push(s); if (s < mvv) { mvv = s; m = u + 2; } } if (m > 0 && m < 4) { q = (t0 + m - 2 + par(l[m - 1], l[m], l[m + 1])) / k; if (Math.abs(q - p) / p < 0.03) p = q; } }
    P[f] = O.deHz(sr / p, O.som.la);
  }
  function par(a, b, c) { var h = a - 2 * b + c; return h > 0 ? O.lim(0.5 * (a - c) / h, -0.6, 0.6) : 0; }
  (function vai() { var t = Date.now(); while (i < N && Date.now() - t < 45) { quadro(i); i++; } if (i < N) { if (prog) prog(i / N); setTimeout(vai, 0); } else fim({ p: P, c: C, e: E, n: N, dur: d.length / sr, d: d, sr: sr }); })();
};

/* espectro de um trecho, para medir cada nota de uma corda dupla */
function espectro(A, a, b) {
  var n = 8192, i, j, k, m, c = Math.round((a + b) / 2 * HOP * A.sr), L = Math.min(n, Math.round((b - a) * HOP * A.sr)), re = new Float32Array(n), im = new Float32Array(n), t, u, w;
  for (i = 0; i < L; i++) re[i] = (A.d[c - (L >> 1) + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / L));
  for (i = 0, j = 0; i < n; i++) { if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; } m = n >> 1; while (m >= 1 && j & m) { j ^= m; m >>= 1; } j |= m; }
  for (m = 2; m <= n; m <<= 1) { var h = m >> 1, an = -2 * Math.PI / m; for (k = 0; k < h; k++) { var cr = Math.cos(an * k), ci = Math.sin(an * k); for (i = k; i < n; i += m) { j = i + h; t = re[j] * cr - im[j] * ci; u = re[j] * ci + im[j] * cr; re[j] = re[i] - t; im[j] = im[i] - u; re[i] += t; im[i] += u; } } }
  w = new Float32Array(n >> 1); for (i = 0; i < w.length; i++) w[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]); return { m: w, r: A.sr / n };
}
function centsAcorde(A, a, b, ms) {
  var E = espectro(A, a, b), r = [], q, h, z, i, mx = 0; for (i = 20; i < E.m.length; i++) mx = Math.max(mx, E.m[i]);
  for (q = 0; q < ms.length; q++) {
    var f0 = O.hz(ms[q], O.som.la), so = 0, pe = 0; for (h = 1; h <= 6; h++) {
      var f = f0 * h, bate = false; if (f > 4500) break; for (z = 0; z < ms.length; z++) if (z !== q) { var g = O.hz(ms[z], O.som.la), k = Math.max(1, Math.round(f / g)); if (Math.abs(1200 * Math.log(f / (g * k)) / Math.LN2) < 85) bate = true; } if (bate) continue;
      var lo = Math.floor(f * 0.966 / E.r), hi = Math.ceil(f * 1.035 / E.r), p = -1, v = 0; for (i = lo; i <= hi; i++) if (E.m[i] > v && E.m[i] >= E.m[i - 1] && E.m[i] >= E.m[i + 1]) { v = E.m[i]; p = i; } if (p < 0 || v < mx * 0.02) continue;
      var l1 = Math.log(E.m[p - 1] + 1e-9), l2 = Math.log(E.m[p] + 1e-9), l3 = Math.log(E.m[p + 1] + 1e-9), d = (l1 - l3) / (2 * (l1 - 2 * l2 + l3) || 1e9); so += v * 1200 * Math.log((p + O.lim(d, -0.6, 0.6)) * E.r / f) / Math.LN2; pe += v;
    } r.push(pe ? so / pe : null);
  } return r;
}
/* ================= 3. alinhar com a partitura ================= */
/* ln: O.linha; op: {bpm, t0: inicio em s na gravacao se tocou com clique} */
V.compara = function (A, ln, op) {
  op = op || {}; var ns = [], i, j, T = A.n, pico = 0, eo = [], vz = new Uint8Array(T); for (i = 0; i < T; i++) eo.push(A.e[i]); eo.sort(function (a, b) { return b - a; }); pico = eo[Math.floor(T * 0.05)] || 0; var lim = Math.max(0.0025, pico * 0.055);
  for (i = 0; i < T; i++) vz[i] = A.e[i] > lim && A.c[i] > 0.55 && A.p[i] > 0 ? 1 : 0;
  O.cada(ln, function (x, k) { if (!x.r) ns.push({ k: k, m: x.m, ms: x.ms, t: x.t, d: x.d, prox: 0 }); }); var N = ns.length; if (!N) return null;
  for (i = 0; i < N; i++) ns[i].iv = i < N - 1 ? ns[i + 1].t - ns[i].t : ns[i].d;
  var pri = -1, ult = -1, cont = 0; for (i = 0; i < T; i++) { if (vz[i]) { cont++; if (cont >= 5) { if (pri < 0) pri = i - 4; ult = i; } } else if (!(A.e[i] > lim)) cont = 0; }
  if (pri < 0 || ult - pri < 12) return { vazio: true };
  /* afinacao geral grosseira: quanto tudo esta fora do semitom */
  var tot = ns[N - 1].t + ns[N - 1].d - ns[0].t, ext = ult - pri, r0 = ext / tot, som = 0, voz = 0, cands = [], q0 = op.bpm ? 60 / op.bpm / HOP : 0;
  O.cada(ns, function (n) { som += n.d; }); for (i = pri; i <= ult; i++) voz += vz[i];
  /* andamentos possiveis, dos mais provaveis para os menos. Quem para no meio, trava ou repete muda a conta */
  if (q0) cands.push(q0); cands.push(r0, voz / som * 1.06); if (q0) cands.push(q0 * 1.12, q0 * 0.89, q0 * 1.26, q0 * 0.79);
  cands.push(r0 * 0.88, r0 * 1.12, r0 * 0.77, r0 * 1.28); if (N > 4) cands.push(r0 * 1.5, r0 * 1.8, r0 * 2.2, r0 * 2.8, r0 * 3.8); cands.push(r0 * 0.66, r0 * 0.52);
  var af = desvioGeral(A, vz), PS = {}, mel = null, feitos = []; af = Math.abs(af) < 0.42 ? af : 0;
  function custo(f, ms) { if (!vz[f]) return A.e[f] > lim ? 0.42 : 0.33; var c = 9, k, x, dd; for (k = 0; k < ms.length; k++) { x = Math.abs(A.p[f] - ms[k] - af); dd = x < 0.35 ? x * 0.2 : x < 1.2 ? 0.07 + (x - 0.35) * 1.05 : Math.min(1.25, 1 + (x - 1.2) * 0.07); if (Math.abs(x - 12) < 0.45) dd = 0.34; else if (Math.abs(x - 19) < 0.4 || Math.abs(x - 24) < 0.4) dd = 0.5; if (dd < c) c = dd; } if (ms.length > 1) { for (k = 0; k < ms.length; k++) { x = ms[k] - A.p[f] - af; if (x > 0 && (Math.abs(x - 12) < 0.4 || Math.abs(x - 19) < 0.4 || Math.abs(x - 24) < 0.4 || Math.abs(x - 28) < 0.4)) c = Math.min(c, 0.25); } c = Math.min(c, 0.8); } return c; }
  function pre(ms) { var k = ms.join('_'); if (PS[k]) return PS[k]; var a = new Float32Array(T + 1), s = 0, f; for (f = 0; f < T; f++) { s += custo(f, ms); a[f + 1] = s; } return (PS[k] = a); }
  O.cada(ns, function (n) { n.ps = pre(n.ms); });
  var fora = new Float32Array(T + 1), s = 0; for (i = 0; i < T; i++) { s += vz[i] ? 0.62 : 0.02; fora[i + 1] = s; }
  /* nota repetida pede um ataque: onde o som segue inteiro, sem respiro do arco, nao ha duas notas */
  var liso = new Float32Array(T + 1); for (i = 0; i <= T; i++) { var mn = 1e9, mx = 0; for (j = Math.max(0, i - 16); j < Math.min(T, i + 17); j++) { if (A.e[j] > mx) mx = A.e[j]; if (j >= i - 4 && j <= i + 4) { if (A.e[j] < mn) mn = A.e[j]; if (!vz[j]) mn = 0; } } liso[i] = mx > lim ? O.lim((mn / mx - 0.35) / 0.25, 0, 1) * 10 : 0; }
  for (i = 0; i < N; i++) ns[i].igual = i > 0 && ns[i].ms.join('_') === ns[i - 1].ms.join('_');
  var ivs = O.cada(ns, function (n) { return n.iv; }).sort(function (a, b) { return a - b; }), ivc = ivs[Math.floor(N * 0.12)];
  for (i = 0; i < cands.length; i++) {
    var qc = cands[i], rep = false, D, r; if (!(qc > 4 && qc < 900)) continue; for (j = 0; j < feitos.length; j++) if (Math.abs(feitos[j] / qc - 1) < 0.045) rep = true; if (rep) continue; feitos.push(qc);
    D = O.lim(Math.floor(ivc * qc / 3.5), 1, 5); r = dp(qc, D, null); if (r && (!mel || r.c < mel.c)) mel = r;
    if (mel && mel.c / (T + 200) < 0.1 && mel.f === N - 1) break;
  }
  if (!mel) return { vazio: true }; if (mel.D > 1) { r = dp(mel.q, 1, mel); if (r) mel = r; }
  /* caminho mais barato pela gravacao. D junta quadros (primeiro grosso, depois fino em volta do grosso).
     Entre duas notas cabe uma pausa: silencio quase de graca, nota segurada barato, nota a mais caro. */
  function dp(q, D, g) {
    var INF = 1e9, Tn = Math.floor(T / D), bk = [], i, t, d, esp, a, dmi, dma, c, m, ps, v, cap = 7, fm = INF, fi = -1, ft = -1, larg = 0.12 * tot * q + 130, sobra = Math.max(0, ext - tot * q) + 40, W = g ? 3 * g.D + 5 : 0, u, eu = 0;
    /* faixa em que cada nota pode terminar */
    var fa = [], fb = []; for (i = 0; i < N; i++) {
      if (g) { u = g.s[i]; if (u) eu = u[1]; fa.push(O.lim(eu - W, 0, Tn)); fb.push(O.lim(eu + W, 0, Tn)); }
      else { c = pri + (ns[i].t - ns[0].t + ns[i].iv) * q; fa.push(O.lim(Math.floor((c - larg) / D), 0, Tn)); fb.push(O.lim(Math.ceil((c + larg + sobra) / D), 0, Tn)); }
    }
    var ia = 0, ib = g ? O.lim((g.s[0] ? g.s[0][0] : eu) + W, 0, Tn) : fb[0], ini = new Float32Array(ib - ia + 1); for (t = 0; t <= ib; t++) ini[t] = fora[t * D];
    for (i = 0; i < N; i++) {
      var ta = fa[i], tb = fb[i], atu = new Float32Array(tb - ta + 1), B = new Int16Array(tb - ta + 1), LC = []; ps = ns[i].ps;
      esp = Math.max(3, ns[i].iv * q); dmi = Math.max(1, Math.floor(Math.max(2, esp * 0.35) / D)); dma = Math.max(dmi + 2, Math.ceil(esp * (i === N - 1 ? 2 : 2.4) / D)); var pd = Math.max(1, Math.floor((dma - dmi) / 44)), wd = (2.6 + 0.09 * esp) * (ns[i].ms.length > 1 ? 6 : 1);
      var ig = ns[i].igual; if (g) pd = 1; for (d = dmi; d <= dma; d += pd) { a = Math.log(d * D / esp); LC.push(wd * a * a); }
      for (t = ta; t <= tb; t++) {
        m = t >= ia && t <= ib ? ini[t - ia] + cap + 0.12 * esp : INF; v = -1; /* pular a nota */
        d = dmi; if (t - d > ib) d += Math.ceil((t - ib - d) / pd) * pd; var pt = ps[t * D], dz = Math.min(dma, t - ia); for (a = (d - dmi) / pd; d <= dz; d += pd, a++) { c = ini[t - d - ia] + pt - ps[(t - d) * D] + LC[a]; if (ig) c += liso[(t - d) * D]; if (c < m) { m = c; v = d; } }
        atu[t - ta] = m; B[t - ta] = v;
      }
      var rs = N - 1 - i, cf = rs ? 6 + 2.4 * rs : 0, FT = fora[T]; for (t = ta; t <= tb; t++) { c = atu[t - ta] + FT - fora[t * D] + cf; if (c < fm) { fm = c; fi = i; ft = t; } }
      if (i === N - 1) { bk.push([ta, B, 0, null]); break; }
      /* onde a proxima pode comecar: logo depois, ou depois de uma pausa */
      var nb = Math.max(tb, fb[i + 1]), ni = new Float32Array(nb - ta + 1), G = new Int16Array(nb - ta + 1), men = INF, ms = 0, ac = 0, f, abre = 6 + (ns[i].ms.length > 1 || ns[i + 1].ms.length > 1 ? 22 : 0);
      for (t = ta; t <= nb; t++) {
        if (t > ta) for (f = (t - 1) * D; f < t * D; f++) { if (vz[f]) { c = 0.42 + ps[f + 1] - ps[f]; ac += c < 1 ? c : 1; } else ac += 0.02; }
        c = t <= tb ? atu[t - ta] : INF; if (men + ac < c) { ni[t - ta] = men + ac; G[t - ta] = Math.min(32000, t - ms); } else ni[t - ta] = c;
        if (c - ac + abre < men) { men = c - ac + abre; ms = t; }
      }
      bk.push([ta, B, ta, G]); ini = ni; ia = ta; ib = nb;
    }
    if (ft < 0 || fm >= INF) return null;
    var seg = [], tt = ft; for (i = N - 1; i > fi; i--) seg[i] = null;
    for (i = fi; i >= 0; i--) { d = bk[i][1][tt - bk[i][0]]; if (d < 0) seg[i] = null; else { seg[i] = [(tt - d) * D, tt * D]; tt -= d; } if (i > 0) tt -= bk[i - 1][3][tt - bk[i - 1][2]]; }
    return { c: fm, s: seg, q: q, D: D, f: fi };
  }
  /* ---- fronteiras finas ---- */
  var sg = mel.s, u = -1; for (i = 0; i < N; i++) {
    if (!sg[i]) continue; if (u >= 0 && sg[u][1] === sg[i][0]) {
      var b0 = sg[i][0], ra = Math.min(12, Math.floor((sg[u][1] - sg[u][0]) * 0.45), Math.floor((sg[i][1] - sg[i][0]) * 0.45)), me = b0, mv = 1e9, f2, x;
      if (ns[u].m !== ns[i].m) { var pu = ns[u].ps, pi2 = ns[i].ps; for (f2 = b0 - ra; f2 <= b0 + ra; f2++) { x = (pu[f2] - pu[b0 - ra]) + (pi2[b0 + ra] - pi2[f2]); if (x < mv) { mv = x; me = f2; } } }
      else for (f2 = b0 - ra; f2 <= b0 + ra; f2++) { x = A.e[f2] / (pico || 1) + 0.6 * A.c[f2]; if (x < mv) { mv = x; me = f2; } }
      sg[u][1] = me; sg[i][0] = me;
    } u = i;
  }
  /* primeira nota: encosta no comeco do som */
  for (i = 0; i < N; i++) if (sg[i]) { while (sg[i][0] < sg[i][1] - 4 && !vz[sg[i][0]]) sg[i][0]++; }
  /* o que houve entre uma nota e outra: silencio (parou) ou som (repetiu um pedaco) */
  u = -1; for (i = 0; i < N; i++) { if (!sg[i]) continue; if (u >= 0 && sg[i][0] > sg[u][1]) { for (j = sg[u][1], x = 0; j < sg[i][0]; j++) x += vz[j]; ns[i].buraco = (sg[i][0] - sg[u][1]) * HOP; ns[i].cheio = x * HOP; } u = i; }
  /* ---- medir ---- */
  var R = [], cs = []; for (i = 0; i < N; i++) {
    var o = { k: ns[i].k, m: ns[i].m, ac: ns[i].ms.length > 1 }, S = sg[i]; R.push(o); if (!S) { o.falta = true; continue; } o.a = S[0] * HOP; o.b = S[1] * HOP;
    var L = S[1] - S[0], fa = S[0] + Math.max(2, Math.round(L * 0.18)), fb = S[1] - Math.max(1, Math.round(L * 0.12)), l = [], e = 0, nv = 0; if (fb - fa < 3) { fa = S[0] + 1; fb = S[1]; }
    for (j = fa; j < fb; j++) { e += A.e[j]; if (vz[j] && A.c[j] > 0.7) l.push(A.p[j]); if (vz[j]) nv++; } o.e = e / Math.max(1, fb - fa);
    if (o.ac && nv > (fb - fa) * 0.3 && fb - fa >= 14) {
      var ca = centsAcorde(A, fa, fb, ns[i].ms), pior = null; O.cada(ca, function (v, z) { if (v !== null && (pior === null || Math.abs(v - af * 100) > Math.abs(ca[pior] - af * 100))) pior = z; }); if (pior === null) { o.duvida = true; continue; } o.cs = ca; o.c = ca[pior]; o.qual = ns[i].ms[pior]; o.md = o.qual + o.c / 100; if (Math.abs(o.c) < 60) cs.push(o.c); continue;
    }
    if (l.length < Math.max(2, (fb - fa) * 0.22)) { if (nv < (fb - fa) * 0.3) { o.falta = true; continue; } o.duvida = true; continue; }
    var md = O.med(l), dv = md - ns[i].m; if (o.ac) { var bb = null; O.cada(ns[i].ms, function (z) { if (bb === null || Math.abs(md - z) < Math.abs(bb)) bb = md - z; }); if (Math.abs(bb) < 0.7) { dv = bb; } else { o.duvida = true; continue; } }
    if (Math.abs(Math.abs(dv) - 12) < 0.5) { dv -= dv > 0 ? 12 : -12; o.oit = true; } o.md = md; o.c = dv * 100; o.lim = O.soma(A.c.subarray ? Array.prototype.slice.call(A.c, fa, fb) : []) / Math.max(1, fb - fa);
    if (Math.abs(dv) < 0.62 && !o.ac && !o.oit) cs.push(o.c);
    if (l.length > 38) o.vib = vibra(l);
  }
  var of = cs.length >= 4 ? O.med(cs) : 0; if (Math.abs(of) > 38) of = 0; if (Math.abs(of) < 4) of = 0;
  O.cada(R, function (o) { if (o.c === undefined) return; o.c -= of; var x = Math.abs(o.c); o.nota = x > 62 ? 'errada' : x <= 12 ? 'otima' : x <= 25 ? 'boa' : x <= 40 ? 'quase' : 'fora'; if (o.nota === 'errada') { o.tocou = Math.round(o.md - of / 100); } });
  ritmo(R, ns, op);
  return resumo(R, ns, of, op, mel);
};
function vibra(l) { var i, m = 0, n = l.length, x = [], z = 0, ex = 0, u = 0; for (i = 4; i < n - 4; i++) { var s = 0, k; for (k = -4; k <= 4; k++) s += l[i + k]; x.push(l[i]); m += l[i]; } m /= x.length; for (i = 0; i < x.length; i++) { var v = x[i] - m; ex += v * v; if (i && (v > 0) !== (u > 0)) z++; u = v; } ex = Math.sqrt(ex / x.length) * 141; var hz = z / 2 / (x.length * HOP); return ex > 7 && hz > 3.4 && hz < 9 ? { ex: Math.round(ex), hz: Math.round(hz * 10) / 10 } : null; }
function desvioGeral(A, vz) { var h = [], i, b, mx = 0, mi = 0; for (i = 0; i < 20; i++) h.push(0); for (i = 0; i < A.n; i++) if (vz[i] && A.c[i] > 0.85) { b = A.p[i] - Math.floor(A.p[i]); h[Math.floor(b * 20) % 20]++; } for (i = 0; i < 20; i++) { b = h[(i + 19) % 20] + 2 * h[i] + h[(i + 1) % 20]; if (b > mx) { mx = b; mi = i; } } b = (mi + 0.5) / 20; return b > 0.5 ? b - 1 : b; }
/* ritmo: reta que melhor explica os ataques; o que sobra e adiantamento ou atraso */
function ritmo(R, ns, op) {
  var p = [], i, j, w, N = ns.length; for (i = 0; i < R.length; i++) if (!R[i].falta) p.push([ns[i].t, R[i].a, i]); if (p.length < 3) { R.u = null; return; }
  /* parou no meio? tira a parada da conta e guarda onde foi */
  var loc = [], u0, extra = 0, corr = []; R.travou = []; for (i = 1; i < p.length; i++) loc.push((p[i][1] - p[i - 1][1]) / (p[i][0] - p[i - 1][0])); u0 = O.med(loc); corr.push(p[0][1]);
  for (i = 1; i < p.length; i++) { var es0 = (p[i][0] - p[i - 1][0]) * u0, so0 = p[i][1] - p[i - 1][1] - es0; if (!op.clique && so0 > Math.max(0.38, Math.min(0.85, es0 * 0.75)) && (p[i][2] - p[i - 1][2] === 1 || so0 > 1.2) && (!R[p[i][2]].ac && !R[p[i - 1][2]].ac || (ns[p[i][2]].buraco || 0) - (ns[p[i][2]].cheio || 0) > 0.35)) { extra += so0; var ch = (ns[p[i][2]].cheio || 0) > Math.max(0.35, so0 * 0.45); if (ch && p[i][2] <= Math.max(2, N * 0.2)) R.recomecou = true; else { var ut = R.travou[R.travou.length - 1]; if (ut && p[i][2] - ut.i <= 2) ut.s = Math.round((ut.s + so0) * 10) / 10; else R.travou.push({ i: p[i][2], s: Math.round(so0 * 10) / 10 }); } } corr.push(p[i][1] - extra); }
  for (i = 0; i < p.length; i++) p[i][1] = corr[i];
  var inc = []; for (i = 0; i < p.length; i++) for (j = i + 1; j < p.length; j++) if (p[j][0] - p[i][0] >= 1) inc.push((p[j][1] - p[i][1]) / (p[j][0] - p[i][0])); if (!inc.length) for (i = 1; i < p.length; i++) if (p[i][0] > p[i - 1][0]) inc.push((p[i][1] - p[i - 1][1]) / (p[i][0] - p[i - 1][0]));
  var u = O.med(inc), ui = op.clique && op.bpm ? 60 / op.bpm : u; if (op.clique && Math.abs(u - ui) / ui > 0.2) ui = u; var b = O.med(O.cada(p, function (x) { return x[1] - ui * x[0]; }));
  R.u = ui; R.bpm = 60 / u; R.b0 = b; w = 0;
  /* tolerancia: 50 ms ou 13% do tempo, o que for maior, ate 110 ms */
  var tol = O.lim(ui * 0.13, 0.05, 0.11); R.tol = tol; O.cada(p, function (x) { var o = R[x[2]]; o.dt = x[1] - (b + ui * x[0]); o.rit = Math.abs(o.dt) <= tol ? 'certa' : Math.abs(o.dt) <= tol * 2 ? (o.dt < 0 ? 'cedo' : 'tarde') : (o.dt < 0 ? 'muitocedo' : 'muitotarde'); });
  for (i = 0; i < p.length - 1; i++) { var a = R[p[i][2]], es = (p[i + 1][0] - p[i][0]) * ui; a.razao = (p[i + 1][1] - p[i][1]) / es; }
  /* mudou de andamento no caminho? */
  /* acelerou ou freou? compara a inclinacao tipica das duas metades, sem confiar em uma nota so */
  function incl(a, z) { var l = [], x, y; for (x = a; x <= z; x++) for (y = x + 1; y <= z; y++) if (p[y][0] - p[x][0] >= 1) l.push((p[y][1] - p[x][1]) / (p[y][0] - p[x][0])); return l.length >= 4 ? O.med(l) : 0; }
  var h = Math.floor(p.length / 2), r1 = p[h][0] - p[0][0], r2 = p[p.length - 1][0] - p[h][0]; if (p.length >= 8 && r1 >= 3 && r2 >= 3) { var v1 = incl(0, h), v2 = incl(h, p.length - 1); var na = 0; O.cada(p, function (o) { if (R[o[2]].ac) na++; }); if (v1 && v2 && na < p.length * 0.3) R.deriva = (v1 / v2 - 1) * 100; }
  /* encaixes impossiveis ao lado de notas que faltam: tambem faltaram */
  O.cada(p, function (x) { var q = x[2], o = R[q]; if (Math.abs(o.dt) > Math.max(1.1, 2 * ui) && ((R[q + 1] && R[q + 1].falta) || (R[q - 1] && R[q - 1].falta))) { o.falta = true; o.sai = 1; } }); if (O.acha(R, function (o) { return o.sai; })) { O.cada(R, function (o) { if (o.sai) { o.sai = 0; delete o.nota; delete o.rit; } }); return ritmo(R, ns, op); }
  R.dp = Math.sqrt(O.soma(O.cada(p, function (x) { return Math.pow(R[x[2]].dt, 2); })) / p.length);
}
function resumo(R, ns, of, op, mel) {
  var ate = -1; for (var z0 = 0; z0 < R.length; z0++) if (!R[z0].falta) ate = z0; var parou = R.length - 1 - ate >= Math.max(3, R.length * 0.15);
  var N = parou ? ate + 1 : R.length, af = 0, rt = 0, na = 0, nr = 0, falta = 0, err = 0, i, o, P = { otima: 1, boa: 0.88, quase: 0.52, fora: 0.15, errada: 0 };
  for (i = 0; i < N; i++) { o = R[i]; if (o.falta) { falta++; na++; nr++; continue; } if (o.nota) { na++; af += P[o.nota]; if (o.nota === 'errada') err++; } if (o.rit) { nr++; rt += o.rit === 'certa' ? 1 : o.rit === 'cedo' || o.rit === 'tarde' ? 0.55 : 0.1; } }
  var tv = R.travou || [], a = na ? Math.round(af / na * 100) : null, r = nr && R.u ? Math.max(0, Math.round(rt / nr * 100) - 8 * tv.length) : null, conf = 1 - Math.min(1, (falta + err) / N);
  return { notas: R, afinacao: a, ritmo: r, bpm: R.bpm ? Math.round(R.bpm) : null, deriva: R.deriva || 0, dp: R.dp, desvio: Math.round(of), faltou: falta, erradas: err, n: N, total: R.length, ate: ate, parou: parou, travou: tv, recomecou: !!R.recomecou, conf: conf, perdido: conf < 0.45, passou: !parou && !tv.length && a !== null && a >= 80 && (r === null || r >= 75) && falta <= Math.max(1, N * 0.08) && err <= Math.max(0, Math.floor(N * 0.04)) };
}
/* ================= 4. sem partitura: diario de notas ================= */
V.livre = function (A) {
  var T = A.n, i, eo = [], pico, lim, l = [], c = null; for (i = 0; i < T; i++) eo.push(A.e[i]); eo.sort(function (a, b) { return b - a; }); pico = eo[Math.floor(T * 0.05)] || 0; lim = Math.max(0.0025, pico * 0.07);
  function fecha() { if (c && c.l.length >= 7) { var m = O.med(c.l); if (Math.abs(m - Math.round(m)) < 0.51) l.push({ m: Math.round(m), md: m, a: c.a * HOP, b: c.f * HOP }); } c = null; }
  for (i = 0; i < T; i++) { var v = A.e[i] > lim && A.c[i] > 0.78 && A.p[i] > 0; if (!v) { if (c && i - c.f > 5) fecha(); continue; } if (c && Math.abs(A.p[i] - c.u) > 0.55 && Math.abs(A.p[i] - O.med(c.l.slice(-9))) > 0.55) fecha(); if (!c) c = { a: i, l: [], u: A.p[i] }; c.l.push(A.p[i]); c.u = A.p[i]; c.f = i; }
  fecha(); if (!l.length) return { vazio: true }; var of = O.med(O.cada(l, function (x) { return (x.md - x.m) * 100; })); if (Math.abs(of) < 4 || l.length < 5) of = 0; var por = {}, af = 0; O.cada(l, function (x) { x.c = (x.md - x.m) * 100 - of; af += Math.abs(x.c) <= 12 ? 1 : Math.abs(x.c) <= 25 ? 0.88 : Math.abs(x.c) <= 40 ? 0.5 : 0.15; (por[x.m] = por[x.m] || []).push(x.c); });
  return { l: l, desvio: Math.round(of), por: por, afinacao: Math.round(af / l.length * 100) };
};
})();
