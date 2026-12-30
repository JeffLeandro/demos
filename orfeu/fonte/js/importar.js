/* importar.js: MusicXML (.xml, .musicxml, .mxl), MIDI (.mid) e codigo ABC viram musica do app. */
(function () {
'use strict';
var I = O.importa = {}, TQ = O.TQ;
I.arquivo = function (f, ok, erro) {
  var n = (f.name || '').toLowerCase(), r = new FileReader(); r.onerror = function () { erro('Não consegui ler o arquivo.'); };
  r.onload = function () {
    try {
      var u = new Uint8Array(r.result), t; if (u[0] === 0x50 && u[1] === 0x4B) { t = zip(u); if (!t) throw 0; ok(I.xml(t, f.name)); }
      else if (u[0] === 0x4D && u[1] === 0x54 && u[2] === 0x68) { try { ok(I.midi(u, f.name)); } catch (e) { if (!e.livre) throw e; erro(I.LIVRE); } } else { t = texto(u); if (/<score-partwise/.test(t)) ok(I.xml(t, f.name)); else if (/^\s*K:/m.test(t)) ok(I.abc(t)); else erro('Este arquivo não é uma partitura que eu saiba ler. Servem MusicXML (.mxl, .xml), MIDI (.mid) e ABC (.abc). PDF e foto não servem: mande a foto para o Claude e cole aqui o código que ele devolver.'); }
    } catch (e) { erro('O arquivo abriu, mas o conteúdo não fez sentido. Tente exportar de novo como MusicXML.'); }
  }; r.readAsArrayBuffer(f);
};
function texto(u) { var s = '', i, l = []; if (u[0] === 0xFF && u[1] === 0xFE) { for (i = 2; i + 1 < u.length; i += 2) s += String.fromCharCode(u[i] | (u[i + 1] << 8)); return s; } for (i = 0; i < u.length; i += 8192) l.push(String.fromCharCode.apply(null, Array.prototype.slice.call(u, i, i + 8192))); s = l.join(''); try { return decodeURIComponent(escape(s)); } catch (e) { return s; } }
I.abc = function (t) { var m = /(^|\n)X:/.exec(t); if (m) t = t.slice(m.index).replace(/^\n/, ''); else t = 'X:1\n' + t; var P = O.abc(t); if (!P.ms.length) throw 0; return { t: P.t || 'Música importada', c: P.c || '', abc: corpo(t), P: P }; };
/* tira cabecalhos repetidos: o app guarda titulo e autor a parte */
function corpo(t) { return O.cada(t.replace(/\r/g, '').split('\n').filter(function (l) { return l && !/^(X|T|C|Z|N|S|O|R|B|D|F|G|H|A|w|W|%.*):/.test(l) && !/^%/.test(l); }), function (l) { return l; }).join('\n'); }
I.corpo = corpo;

/* ---- zip e inflate, so o necessario para abrir .mxl ---- */
function zip(u) {
  var p = u.length - 22, n, o, i, alvo = null; while (p >= 0 && !(u[p] === 0x50 && u[p + 1] === 0x4B && u[p + 2] === 5 && u[p + 3] === 6)) p--; if (p < 0) return null; n = u[p + 10] | (u[p + 11] << 8); o = l32(p + 16);
  function l16(q) { return u[q] | (u[q + 1] << 8); } function l32(q) { return (u[q] | (u[q + 1] << 8) | (u[q + 2] << 16)) + u[q + 3] * 16777216; }
  for (i = 0; i < n; i++) { var nl = l16(o + 28), nome = String.fromCharCode.apply(null, Array.prototype.slice.call(u, o + 46, o + 46 + nl)), e = { m: l16(o + 10), c: l32(o + 20), t: l32(o + 24), l: l32(o + 42) }; if (!/^META-INF/.test(nome) && /\.(xml|musicxml)$/i.test(nome)) { alvo = e; } o += 46 + nl + l16(o + 30) + l16(o + 32); }
  if (!alvo) return null; var d = alvo.l + 30 + l16(alvo.l + 26) + l16(alvo.l + 28), c = u.subarray(d, d + alvo.c); return texto(alvo.m === 0 ? c : infla(c, alvo.t));
}
function infla(s, tam) {
  var out = new Uint8Array(tam), op = 0, ip = 0, bb = 0, bn = 0, LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  function b(n) { while (bn < n) { bb |= s[ip++] << bn; bn += 8; } var v = bb & ((1 << n) - 1); bb >>>= n; bn -= n; return v; }
  function arv(l) { var c = [], o = [], i, n = l.length, sy = []; for (i = 0; i < 16; i++) c[i] = 0; for (i = 0; i < n; i++) c[l[i]]++; c[0] = 0; o[1] = 0; for (i = 1; i < 15; i++) o[i + 1] = o[i] + c[i]; for (i = 0; i < n; i++) if (l[i]) sy[o[l[i]]++] = i; return { c: c, s: sy }; }
  function le(h) { var cod = 0, pri = 0, ix = 0, i; for (i = 1; i < 16; i++) { cod |= b(1); var c = h.c[i]; if (cod - c < pri) return h.s[ix + (cod - pri)]; ix += c; pri += c; pri <<= 1; cod <<= 1; } throw 0; }
  var fim = 0; while (!fim) {
    fim = b(1); var t = b(2), hl, hd, i; if (t === 0) { bb = 0; bn = 0; var n = s[ip] | (s[ip + 1] << 8); ip += 4; for (i = 0; i < n; i++) out[op++] = s[ip++]; continue; }
    if (t === 1) { var l = []; for (i = 0; i < 288; i++) l.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); hl = arv(l); l = []; for (i = 0; i < 30; i++) l.push(5); hd = arv(l); }
    else { var a = b(5) + 257, d = b(5) + 1, c = b(4) + 4, cl = [], or = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]; for (i = 0; i < 19; i++) cl[i] = 0; for (i = 0; i < c; i++) cl[or[i]] = b(3); var hc = arv(cl), ls = []; while (ls.length < a + d) { var y = le(hc), r, v = 0; if (y < 16) { ls.push(y); continue; } if (y === 16) { v = ls[ls.length - 1]; r = 3 + b(2); } else r = y === 17 ? 3 + b(3) : 11 + b(7); while (r--) ls.push(v); } hl = arv(ls.slice(0, a)); hd = arv(ls.slice(a)); }
    for (;;) { var x = le(hl); if (x < 256) { out[op++] = x; continue; } if (x === 256) break; x -= 257; var len = LB[x] + b(LX[x]), dd = le(hd), dis = DB[dd] + b(DX[dd]); while (len--) { out[op] = out[op - dis]; op++; } }
  } return out;
}
I.infla = infla;

/* ---- MusicXML: pega a primeira parte aguda e a primeira voz ---- */
I.xml = function (t, nome) {
  var x = new DOMParser().parseFromString(t.replace(/<!DOCTYPE[^>\[]*(\[[^\]]*\])?[^>]*>/, ''), 'text/xml'), ps = x.getElementsByTagName('part'), nomes = {}, i; if (!ps.length) throw 0;
  function tx(e, n) { var r = e.getElementsByTagName(n)[0]; return r ? (r.textContent || '').replace(/^\s+|\s+$/g, '') : ''; } O.cada(x.getElementsByTagName('score-part'), function (p) { nomes[p.getAttribute('id')] = tx(p, 'part-name'); });
  var esc = ps[0]; for (i = 0; i < ps.length; i++) if (/viol[ií]n|violon|geige|fiddle/i.test(nomes[ps[i].getAttribute('id')] || '')) { esc = ps[i]; break; }
  var tit = tx(x, 'work-title') || tx(x, 'movement-title') || (nome || '').replace(/\.[^.]*$/, ''), aut = ''; O.cada(x.getElementsByTagName('creator'), function (c) { if (c.getAttribute('type') === 'composer') aut = c.textContent; });
  var div = 1, f = 0, men = {}, ts = [4, 4], ms = [], q = 0, mm = esc.childNodes, voz, LE = 'CDEFGAB', ts0 = null, f0 = null; O.cada(x.getElementsByTagName('sound'), function (s) { if (!q && s.getAttribute('tempo')) q = Math.round(+s.getAttribute('tempo')); });
  O.cada(mm, function (M) {
    if (M.nodeName !== 'measure') return; var ev = [], pre = '', ult = null, gr = '', m = { ev: ev }; voz = null;
    O.cada(M.childNodes, function (n) {
      if (n.nodeName === 'attributes') { if (tx(n, 'divisions')) div = +tx(n, 'divisions'); if (tx(n, 'fifths') !== '') { f = +tx(n, 'fifths'); if (tx(n, 'mode') === 'minor') men[f] = 1; if (f0 !== null && f !== m.f) pre += '[K:' + O.tomAbc(f) + ']'; } if (tx(n, 'beats')) { var b = O.soma(O.cada(tx(n, 'beats').split('+'), Number)); ts = [b, +tx(n, 'beat-type')]; if (ts0) pre += '[M:' + ts[0] + '/' + ts[1] + ']'; } }
      if (n.nodeName === 'barline') { O.cada(n.getElementsByTagName('repeat'), function (r) { if (r.getAttribute('direction') === 'forward') m.rs = 1; else m.re = 1; }); O.cada(n.getElementsByTagName('ending'), function (r) { if (r.getAttribute('type') === 'start') m.volta = parseInt(r.getAttribute('number'), 10) || 1; }); }
      if (n.nodeName !== 'note') return; if (tx(n, 'staff') && tx(n, 'staff') !== '1') return; var v = tx(n, 'voice') || '1'; if (voz === null) voz = v; if (v !== voz || n.getElementsByTagName('cue').length) return;
      var pt = n.getElementsByTagName('pitch')[0], p = null; if (pt) { var s = LE.indexOf(tx(pt, 'step')) + 7 * (+tx(pt, 'octave') + 0), a = +tx(pt, 'alter') || 0; p = { s: s, a: a, m: O.midi(s, a) }; }
      if (n.getElementsByTagName('grace').length) { if (p) gr += abcNota(p, f); return; } if (n.getElementsByTagName('chord').length) { if (ult && p) ult.ps.push(p); return; }
      ult = { ps: p ? [p] : [], d: (+tx(n, 'duration') || 0) / div, pre: '', pos: '' }; if (gr) { ult.pre += '{' + gr + '}'; gr = ''; } if (pre) { ult.pre = pre + ult.pre; pre = ''; }
      O.cada(n.getElementsByTagName('slur'), function (z) { if (z.getAttribute('type') === 'start') ult.pre = '(' + ult.pre; else if (z.getAttribute('type') === 'stop') ult.pos += ')'; }); O.cada(n.getElementsByTagName('tie'), function (z) { if (z.getAttribute('type') === 'start') ult.lig = true; });
      if (n.getElementsByTagName('staccato').length) ult.pre += '.'; if (n.getElementsByTagName('trill-mark').length) ult.pre += 'T'; if (n.getElementsByTagName('fermata').length) ult.pre += 'H'; if (n.getElementsByTagName('up-bow').length) ult.pre += 'u'; if (n.getElementsByTagName('down-bow').length) ult.pre += 'v'; var fg = tx(n, 'fingering'); if (/^[0-4]$/.test(fg)) ult.pre += '!' + fg + '!';
      var tm = n.getElementsByTagName('time-modification')[0]; if (tm) ult.tp = [+tx(tm, 'actual-notes'), +tx(tm, 'normal-notes')]; ev.push(ult);
    });
    if (f0 === null) { f0 = f; ts0 = ts; } m.f = f; if (ev.length) ms.push(m);
  });
  return fecha(tit, aut, ts0, f0, q || 80, ms, men);
};
function abcNota(p, f, ac) { var km = O.acTom(f), g = ((p.s % 7) + 7) % 7, o = Math.floor(p.s / 7) - 4, vi = ac && ac[p.s] !== undefined ? ac[p.s] : km[g], q = ''; if (p.a !== vi) { q = p.a === 0 ? '=' : p.a > 0 ? (p.a > 1 ? '^^' : '^') : (p.a < -1 ? '__' : '_'); if (ac) ac[p.s] = p.a; } q += o >= 1 ? 'cdefgab'.charAt(g) : 'CDEFGAB'.charAt(g); while (o > 1) { q += "'"; o--; } while (o < 0) { q += ','; o++; } return q; }
function dur(d) { var u = d * 4, i, x, dn = [1, 2, 4, 8, 3, 6, 12, 16]; for (i = 0; i < dn.length; i++) { x = u * dn[i]; if (Math.abs(x - Math.round(x)) < 0.02) { x = Math.round(x); return dn[i] === 1 ? (x === 1 ? '' : '' + x) : (x === 1 ? '' : x) + '/' + dn[i]; } } return '' + Math.round(u); }
/* men: armaduras que o arquivo disse serem de tom menor. quando ele nao diz, a melodia responde */
function fecha(tit, aut, ts, f, q, ms, men) {
  var cor = O.cada(ms, function (m) {
    var ac = {}, i, s = [], e, som; for (i = 0; i < m.ev.length; i++) { e = m.ev[i]; var pr = '', d = e.d; if (e.tp) { if (!e.junto) { var z = i, n = 0; som = 0; while (z < m.ev.length && m.ev[z].tp && m.ev[z].tp[0] === e.tp[0]) { m.ev[z].junto = 1; som += m.ev[z].d; n++; z++; if (n > 1 && Math.abs(som * 2 - Math.round(som * 2)) < 0.02) break; } pr = '(' + e.tp[0] + ':' + e.tp[1] + ':' + n; } d = e.d * e.tp[0] / e.tp[1]; } s.push(pr + e.pre + (e.ps.length ? (e.ps.length > 1 ? '[' + O.html(e.ps, function (p) { return abcNota(p, m.f, ac); }) + ']' : abcNota(e.ps[0], m.f, ac)) : 'z') + dur(d) + (e.lig ? '-' : '') + e.pos); }
    return (m.rs ? '|:' : '') + (m.cam || '') + (m.volta ? '[' + m.volta + ' ' : '') + s.join(' ') + (m.re ? ':|' : '|');
  }), l = [], i; for (i = 0; i < cor.length; i += 4) l.push(cor.slice(i, i + 4).join('').replace(/\|\|:/g, '|:'));
  var abc = 'M:' + ts[0] + '/' + ts[1] + '\nL:1/16\nQ:1/4=' + q + '\nK:' + O.tomAbc(f) + '\n' + l.join('\n'), P = O.abc('X:1\nT:' + tit + '\n' + abc); if (!P.ms.length) throw 0;
  var g = O.achaModo(P), k = -1, mud = false; abc = abc.replace(/(^K:|\[K:)([A-G][b#]?)(?=\]|\n)/gm, function (x, a) { var y = g[++k]; if (!y || !(y.s > 0.5 || (men && men[y.f]))) return x; mud = true; return a + O.tomAbc(y.f, true); }); if (mud) P = O.abc('X:1\nT:' + tit + '\n' + abc);
  return { t: tit || 'Música importada', c: aut || '', abc: abc, P: P };
}
/* o arquivo MIDI nao diz se a musica comeca no meio do compasso. aqui se acha onde cai a primeira barra: a que deixa as notas longas
   nos tempos fortes. pesos ajustados em 1.432 pecas cuja anacruse e conhecida: acerta 86 em cada 100 (sem isto, 75) */
function anacruse(r, ts) {
  var len = ts[0] * 4 / ts[1], bt = ts[1] === 8 && ts[0] % 3 === 0 ? 1.5 : 4 / ts[1], pk, q, b = 0, s;
  function perto(p) { return p < 0.02 || len - p < 0.02; } function em(v, pk) { return ((v - pk) % len + len) % len; }
  function vale(pk) { var s = 0, t = 0, i, u = r[r.length - 1]; for (i = 0; i < r.length; i++) { var x = r[i], io = Math.min(r[i + 1] ? r[i + 1].a - x.a : x.b - x.a, len), p = em(x.a, pk), w = Math.min(io, 4) * 3.68 + 0.07; if (perto(p)) p = 0; t += w; s += w * (p < 0.02 ? 1 : Math.abs(p - len / 2) < 0.02 && ts[0] % 4 === 0 ? 0.284 : Math.abs(p / bt - Math.round(p / bt)) < 0.02 ? 0.061 : 0); if (p > 0.02 && p + io > len + 0.02) s -= 0.239 * Math.min(1, p + io - len) * w; } return s / t + (perto(em(u.a, pk)) ? 0.007 : 0) + (em(u.b, pk) < 0.06 || len - em(u.b, pk) < 0.06 ? 0.004 : 0); }
  s = vale(0) + 0.091; for (pk = 0.25; pk < len - 0.01; pk += 0.25) { q = vale(pk) - (pk > len / 2 ? 0.116 : 0) - (Math.abs(pk * 2 - Math.round(pk * 2)) > 0.1 ? 0.08 : 0); if (q > s) { s = q; b = pk; } } return b;
}
/* ---- MIDI: a melodia mais aguda, arredondada tempo a tempo para a figura mais simples que explica os ataques ----
   op.tr: qual trilha; op.pk: tamanho da anacruse em seminimas; op.t, op.c: nome e autor ja sabidos */
I.LIVRE = 'Este arquivo foi tocado ao vivo, sem metrônomo, e não tem compasso para virar partitura. Escolha outro.';
I.midi = function (u, nome, op) {
  op = op || {}; function n32(p) { return u[p] * 16777216 + (u[p + 1] << 16) + (u[p + 2] << 8) + u[p + 3]; }
  var div = (u[12] << 8) | u[13], p = 14, tr = [], tit = '', and = [], cmp = [], tom = [], men = {}, i, x, q; if (div & 32768) throw 0;
  while (p + 8 <= u.length) {
    var n = n32(p + 4), a = p + 8, b = Math.min(u.length, a + n), t = 0, st = 0, on = {}, l = []; p = b; if (u[a - 8] !== 0x4D) continue;
    while (a < b) {
      var v = 0, c; do { c = u[a++]; v = (v << 7) | (c & 127); } while (c & 128); if (v < 0) break; t += v; if (u[a] & 128) st = u[a++]; var h = st >> 4, ch = st & 15;
      if (st === 255) { var ty = u[a++], z = 0; do { c = u[a++]; z = (z << 7) | (c & 127); } while (c & 128); if (z < 0 || a + z > b) break; if (ty === 0x51 && (u[a] || u[a + 1])) and.push([t / div, 6e7 / ((u[a] << 16) | (u[a + 1] << 8) | u[a + 2])]); if (ty === 0x58 && u[a] && u[a] < 65 && u[a + 1] < 7) cmp.push([t / div, u[a], Math.pow(2, u[a + 1])]); if (ty === 0x59) { x = u[a] > 127 ? u[a] - 256 : u[a]; tom.push([t / div, x]); if (u[a + 1] === 1) men[x] = 1; } if (ty === 3) { l.nome = texto(u.subarray(a, a + z)); if (!tit) tit = l.nome; } a += z; }
      else if (st === 240 || st === 247) { z = 0; do { c = u[a++]; z = (z << 7) | (c & 127); } while (c & 128); if (z < 0) break; a += z; }
      else if (h === 9 || h === 8) { var k = u[a++], ve = u[a++]; if (ch === 9) continue; if (on[k] !== undefined) { if (t > on[k]) l.push({ a: on[k] / div, b: t / div, m: k }); delete on[k]; } if (h === 9 && ve) on[k] = t; }
      else a += h === 12 || h === 13 ? 1 : 2;
    }
    if (l.length > 6) tr.push(l);
  }
  if (!tr.length) throw 0; function pt(q, w) { return q[0] - w[0]; } and.sort(pt); cmp.sort(pt); tom.sort(pt);
  /* a melodia costuma estar na trilha mais aguda, e as trilhas vem na ordem da partitura */
  var mxn = Math.max.apply(null, O.cada(tr, function (l) { return l.length; })); O.cada(tr, function (l, i) { var m = O.med(O.cada(l, function (x) { return x.m; })); l.nota = m - 2.5 * i - (l.length < mxn * 0.12 ? 15 : 0) - (m < 52 || m > 98 ? 20 : 0) + (/viol[io]n|violon|geige|melod|voz|voice|vocal|sopran|flut|flaut|fl[oö]te|lead|solo|right|direita/i.test(l.nome || '') ? 6 : 0); });
  var L = op.tr !== undefined && tr[op.tr] ? tr[op.tr] : tr.slice().sort(function (x, y) { return y.nota - x.nota; })[0]; L.sort(function (x, y) { return x.a - y.a || y.m - x.m; });
  /* varias vozes na mesma trilha (piano): fica a linha de cima. nota que entra por baixo de outra mais aguda, que ainda soa, e acompanhamento */
  var cob = 0, y; for (i = 0; i < L.length; i++) { x = L[i]; for (q = i - 1; q >= 0 && q > i - 30; q--) { y = L[q]; if (y.m > x.m && y.b - x.a > 0.08 && y.b >= x.a + Math.min(0.25, (x.b - x.a) * 0.5)) { x.sob = 1; cob++; break; } } }
  if (cob > L.length * 0.15) { L = L.filter(function (x) { return !x.sob; }); L = L.filter(function (x, i) { var v = [], k; for (k = Math.max(0, i - 12); k < L.length && k < i + 13; k++) if (Math.abs(L[k].a - x.a) < 5) v.push(L[k].m); var r = O.med(v), an = L[i - 1], de = L[i + 1]; return !(x.m < r - 11 && (!an || an.m > x.m + 9 || an.m < r - 11) && (!de || de.m > x.m + 9 || de.m < r - 11)); }); }
  /* gravado ao vivo, sem metronomo? ai as notas caem fora da grade e nao ha compasso para escrever */
  function exata(d) { var c = 0; O.cada(L, function (x) { var v = x.a - d, k = v - Math.floor(v); if (Math.abs(k * 16 - Math.round(k * 16)) < 0.1 || Math.abs(k * 12 - Math.round(k * 12)) < 0.08) c++; }); return c / L.length; }
  if (op.tr === undefined && exata(0) < 0.62) { var me = 0, dm = 0; O.cada(L.slice(0, 40), function (x) { var d = x.a * 4 - Math.round(x.a * 4), e = exata(d / 4); if (e > me) { me = e; dm = d / 4; } }); if (me < 0.75) throw { livre: true }; O.cada(L, function (x) { x.a -= dm; x.b -= dm; }); }
  /* apojaturas: curtinhas, coladas na nota seguinte e fora da grade */
  var ls = [], gr = []; for (i = 0; i < L.length; i++) { x = L[i]; var du = x.b - x.a, px = null; for (q = i + 1; q < L.length && q < i + 5; q++) if (L[q].a > x.a + 0.005) { px = L[q]; break; } if (du < 0.14 && px && Math.abs(px.a - x.b) < 0.02 && Math.abs(x.a * 8 - Math.round(x.a * 8)) > 0.12 && Math.abs(x.a * 6 - Math.round(x.a * 6)) > 0.12) { gr.push(x); continue; } x.gr = gr; gr = []; ls.push(x); }
  /* grade de cada tempo */
  var bt = {}, gd = {}; O.cada(ls, function (x) { var k = Math.floor(x.a + 0.02); (bt[k] = bt[k] || []).push(x.a - k); });
  function grade(k) {
    if (gd[k]) return gd[k]; var f = bt[k], C = [1, 2, 4, 3, 8, 6, 12, 16], i, g, e, m, bg = 4, bm = 9; if (!f) return (gd[k] = 0);
    function er(g, tt) { var s = 0; O.cada(f, function (y) { var d = Math.abs(y - Math.round(y * g) / g); s = tt ? s + d : Math.max(s, d); }); return tt ? s / f.length : s; }
    for (i = 0; i < C.length; i++) if (er(C[i]) < 0.02) return (gd[k] = C[i]);
    for (i = 2; i < 6; i++) { g = C[i]; m = er(g, true) + 0.006 * g; if (m < bm) { bm = m; bg = g; } } return (gd[k] = bg);
  }
  function qz(v, fim) { var k = Math.floor(v + (fim ? -0.02 : 0.02)), g = grade(k); if (!g) g = Math.abs((v - k) * 4 - Math.round((v - k) * 4)) < 0.1 ? 4 : Math.abs((v - k) * 3 - Math.round((v - k) * 3)) < 0.1 ? 3 : 4; return k + Math.round((v - k) * Math.max(g, fim ? (g === 3 || g === 6 ? g : 4) : g)) / Math.max(g, fim ? (g === 3 || g === 6 ? g : 4) : g); }
  var r = []; O.cada(ls, function (x) { var a2 = qz(x.a), b2 = qz(x.b, true); if (b2 <= a2 + 0.01) b2 = a2 + 0.125; var ul = r[r.length - 1]; if (ul && a2 < ul.a + 0.01) { if (x.b - x.a > (ul.rb - ul.ra) * 4 && x.m > ul.m - 13) { ul.m = x.m; ul.b = b2; } return; } if (ul && ul.b > a2) ul.b = a2; r.push({ a: a2, b: b2, m: x.m, gr: x.gr, ra: x.a, rb: x.b }); });
  for (i = 0; i < r.length - 1; i++) { var tt = r[i + 1].a - r[i].a, ga = r[i + 1].a - r[i].b; if (ga < 0.01) continue; if (ga < 0.14 || ga < tt * 0.2) r[i].b = r[i + 1].a; else if (tt <= 1.01 && Math.abs(ga - tt / 2) < 0.03) { r[i].b = r[i + 1].a; r[i].st = true; } }
  var pk = op.pk; if (pk === undefined && cmp.length < 2 && r.length > 15) pk = anacruse(r, cmp.length ? cmp[0].slice(1) : [4, 4]);
  /* compassos, tons e andamentos ao longo da musica */
  function val(l, t) { var i, v = null; for (i = 0; i < l.length && l[i][0] <= t + 0.02; i++) v = l[i]; return v; }
  var fg = null; if (!tom.length) { var be = 0, me = -1; for (i = -5; i <= 5; i++) { var pc = {}, ct = 0; O.cada(O.acTom(i), function (ac, g) { pc[(O.midi(28 + g, ac)) % 12] = 1; }); O.cada(r, function (x) { if (pc[x.m % 12]) ct += x.b - x.a; }); if (ct - Math.abs(i) * 0.01 > me) { me = ct - Math.abs(i) * 0.01; be = i; } } fg = be; }
  var ms = [], B = 0, fim = r[r.length - 1].b, j = 0, ts0 = null, f0 = null, q0 = 0, abriu = false, T0 = [4, 4], F0 = 0;
  if (r[0].a > 4000) throw 0; var gira = 0; while (B < fim - 0.01 && ms.length < 900 && gira++ < 5000) {
    var C1 = val(cmp, B) || [0, 4, 4], len = C1[1] * 4 / C1[2], f = fg !== null ? fg : (val(tom, B) || [0, 0])[1], ev = [], pos = B, cam = ''; if (!B && pk) len = pk; O.cada(cmp, function (c) { if (c[0] > B + 0.02 && c[0] < B + len - 0.02) len = c[0] - B; });
    while (j < r.length && r[j].a < B + len - 0.01) {
      x = r[j]; if (x.a > pos + 0.01) ev.push({ ps: [], d: x.a - pos, pre: '', pos: '' }); var ate = Math.min(x.b, B + len), ini = Math.max(x.a, B), pre = (x.gr && x.gr.length ? '{' + O.cada(x.gr, function (g) { return abcNota(O.grafia(g.m, f), f); }).join('') + '}' : '') + (x.st ? '.' : '');
      ev.push({ ps: [O.grafia(x.m, f)], d: ate - ini, pre: pre, pos: '', lig: x.b > B + len + 0.01 }); pos = ate; if (x.b > B + len + 0.01) { r[j] = { a: B + len, b: x.b, m: x.m }; break; } j++;
    }
    var soPausa = !ev.length; if (pos < B + len - 0.01) ev.push({ ps: [], d: B + len - pos, pre: '', pos: '' });
    if (!abriu && soPausa) { B += len; continue; } /* silencio antes da primeira nota */
    O.cada(ev, function (e) { if (Math.abs(e.d * 16 - Math.round(e.d * 16)) > 0.05) e.tp = [3, 2]; });
    var qv = val(and, B), qn = Math.round(qv ? qv[1] : 80), pr = val(and, B + len); if (!abriu) { T0 = [C1[1], C1[2]]; F0 = f; q0 = qn; } else { if (C1[1] !== ts0[1] || C1[2] !== ts0[2]) cam += '[M:' + C1[1] + '/' + C1[2] + ']'; if (f !== f0) cam += '[K:' + O.tomAbc(f) + ']'; if (Math.abs(qn / q0 - 1) > 0.12 && pr && Math.abs(pr[1] / qn - 1) < 0.02) { cam += '[Q:1/4=' + qn + ']'; q0 = qn; } }
    abriu = true; ts0 = C1; f0 = f; ms.push({ ev: ev, f: f, cam: cam }); B += len;
  }
  return fecha(op.t || tit || (nome || '').replace(/\.[^.]*$/, ''), op.c || '', T0, F0, O.lim(Math.round((val(and, ms.length ? 0.5 : 0) || [0, 80])[1]), 20, 300), ms, men);
};
/* cabe no violino? sobe ou desce de oitava, ou transpoe */
I.ajusta = function (P) { var lo = 999, hi = 0; O.cada(P.ms, function (m) { O.cada(m.ev, function (e) { O.cada(e.ps, function (p) { lo = Math.min(lo, p.m); hi = Math.max(hi, p.m); }); }); }); if (lo >= 55 && hi <= 100) return 0; if (lo < 55) { var u = 12 * Math.ceil((55 - lo) / 12); return hi + u <= 96 ? u : 55 - lo; } return lo - 12 >= 55 ? -12 : 0; };
})();
