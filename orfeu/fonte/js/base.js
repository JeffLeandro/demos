/* Orfeu: base. Tudo em JavaScript de 2009 (ES5) para rodar no Safari 9 do iPad 2.
   Nada de let, const, =>, fetch, class, template string, Map, Promise. */
var O = {};
(function () {
'use strict';
O.V = '1.0';
O.$ = function (id) { return document.getElementById(id); };
O.esc = function (t) {
  return String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
};
O.cada = function (l, f) { var r = [], i; for (i = 0; i < l.length; i++) r.push(f(l[i], i)); return r; };
O.html = function (l, f) { return O.cada(l, f).join(''); };
O.acha = function (l, f) { var i; for (i = 0; i < l.length; i++) if (f(l[i], i)) return l[i]; return null; };
O.lim = function (v, a, b) { return v < a ? a : v > b ? b : v; };
O.med = function (l) { /* mediana */
  if (!l.length) return 0; var c = l.slice().sort(function (a, b) { return a - b; }), m = c.length >> 1;
  return c.length % 2 ? c[m] : (c[m - 1] + c[m]) / 2;
};
O.soma = function (l) { var s = 0, i; for (i = 0; i < l.length; i++) s += l[i]; return s; };
O.dois = function (n) { return (n < 10 ? '0' : '') + n; };

/* datas locais, sempre AAAA-MM-DD */
O.dia = function (d) { d = d || new Date(); return d.getFullYear() + '-' + O.dois(d.getMonth() + 1) + '-' + O.dois(d.getDate()); };
O.deDia = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); };
O.maisDias = function (s, n) { var d = O.deDia(s); d.setDate(d.getDate() + n); return O.dia(d); };
O.entre = function (a, b) { return Math.round((O.deDia(b) - O.deDia(a)) / 864e5); };
O.SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
O.MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/* sorteio com semente: o mesmo dia gera sempre o mesmo plano */
O.sorte = function (txt) {
  var h = 2166136261, i; for (i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = (h * 16777619) >>> 0; h = h >>> 0; }
  return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h = h >>> 0; return h / 4294967296; };
};

/* guardar no aparelho. Se o navegador recusar, vale so ate fechar a pagina */
var mem = {}, PRE = 'orfeu:';
O.podeGuardar = true;
O.le = function (k) { try { var v = window.localStorage.getItem(PRE + k); if (v !== null) return JSON.parse(v); } catch (e) {} return mem[k] === undefined ? null : JSON.parse(mem[k]); };
O.poe = function (k, v) {
  var s = JSON.stringify(v); mem[k] = s;
  try { window.localStorage.setItem(PRE + k, s); O.podeGuardar = true; return true; } catch (e) { O.podeGuardar = false; return false; }
};
O.tira = function (k) { delete mem[k]; try { window.localStorage.removeItem(PRE + k); } catch (e) {} };

/* buscar arquivo do proprio site */
O.traz = function (url, ok, erro, tipo) {
  var x = new XMLHttpRequest();
  try {
    x.open('GET', /^(https?:|\/)/.test(url) ? url : (O.raiz || '') + url, true); if (tipo) x.responseType = tipo;
    x.onload = function () { if (x.status === 200 || (x.status === 0 && (tipo ? x.response : x.responseText))) ok(tipo ? x.response : x.responseText); else if (erro) erro(x.status); };
    x.onerror = function () { if (erro) erro(0); };
    x.send();
  } catch (e) { if (erro) erro(0); }
};
var guardado = {};
O.json = function (url, ok, erro) {
  if (guardado[url]) { ok(guardado[url]); return; }
  O.traz(url, function (t) { var d; try { d = JSON.parse(t); } catch (e) { if (erro) erro(-1); return; } guardado[url] = d; ok(d); }, erro);
};
/* texto sem acento, para busca */
O.liso = function (t) {
  var de = 'áàâãäåéèêëíìîïóòôõöøúùûüçñýšžřčěůőű', pa = 'aaaaaaeeeeiiiioooooouuuucnyszrceuou', r = '', i, k; t = String(t).toLowerCase();
  for (i = 0; i < t.length; i++) { k = de.indexOf(t.charAt(i)); r += k < 0 ? t.charAt(i) : pa.charAt(k); }
  return r.replace(/[^a-z0-9]+/g, ' ').replace(/^ | $/g, '');
};
})();
