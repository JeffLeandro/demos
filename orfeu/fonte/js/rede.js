/* rede.js: a busca que sai para a internet. Duas fontes abertas, com permissao de uso:
   1) a colecao de musica para cordas de "cellist" no GitHub, por um indice que vem com o app (so autores em dominio publico);
   2) os arquivos MIDI do Wikimedia Commons, perguntando na hora.
   O arquivo vem da fonte direto para o aparelho. Se o aparelho for antigo demais para conectar nela, vai pela ponte /api/orfeu. */
(function () {
'use strict';
var N = O.rede = {}, GH = 'https://raw.githubusercontent.com/cellist/Lilypond-Sheet-Music/', WM = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=24&prop=imageinfo&iiprop=url%7Cextmetadata&iiextmetadatafilter=LicenseShortName%7CArtist&format=json&formatversion=2&origin=*&gsrsearch=', IDX = null, ponte = false;
function traz(url, tipo, ok, erro) {
  function pela() { O.traz('/api/orfeu?u=' + encodeURIComponent(url), ok, erro, tipo); }
  if (ponte) { pela(); return; } O.traz(url, ok, function (s) { if (s >= 400) { erro(s); return; } O.traz('/api/orfeu?u=' + encodeURIComponent(url), function (r) { ponte = true; ok(r); }, erro, tipo); }, tipo);
}
function indice(ok, erro) { if (IDX) { ok(IDX); return; } O.json('dados/rede.json', function (d) { O.cada(d.m, function (x) { x.liso = O.liso(x[1] + ' ' + x[2] + ' ' + (x[8] || '')); }); IDX = d; ok(d); }, erro); }
/* fragmentos de aula de harmonia nao interessam a ninguem que quer tocar */
var CACO = /\b(chords?|scales?|cadence|motif|motive|pattern|example|beispiel|progression|interval|modulation|bars?|mm|measures?|takt|bass|ostinato|tuning|triad|seventh|ninth|tritone|minor second|major second|third|fifth|clave|rhythm|a440|hz|inversion|resolution|counterpoint|species|figure|excerpt|opening|incipit|row|series)\b/i;
/* aoAchar(lista, acabou). cada item: {t, c, s (linha de baixo), b (baixar), nv} */
N.busca = function (q, aoAchar) {
  var ps = O.liso(q).split(' ').filter(Boolean), falta = 2, L = [[], []]; if (!ps.length) { aoAchar([], true); return; }
  function pronto(k, l) { L[k] = l; falta--; aoAchar(L[0].concat(L[1]), falta === 0); }
  indice(function (I) {
    var r = []; O.cada(I.m, function (x, i) { var k, s = 0; for (k = 0; k < ps.length; k++) { var p = x.liso.indexOf(ps[k]); if (p < 0) return; s += p === 0 || x.liso.charAt(p - 1) === ' ' ? 2 : 0; } r.push([s, i, x]); });
    r.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; });
    pronto(0, O.cada(r.slice(0, 40), function (y) { var x = y[2], cam = O.cada(x[0].split('/'), encodeURIComponent).join('/'); return { t: x[1], c: x[2], s: x[3] ? 'arranjo de ' + x[3] : '', nv: x[5], url: GH + I.c + '/' + cam + '.midi', op: { tr: 0, pk: x[4], t: x[1], c: x[2] }, o: { n: 'coleção de cellist no GitHub' + (x[3] ? ', arranjo de ' + x[3] : ''), u: 'https://github.com/cellist/Lilypond-Sheet-Music/tree/' + I.c + '/' + cam.replace(/\/[^\/]*$/, '') } }; }));
  }, function () { pronto(0, []); });
  traz(WM + encodeURIComponent('filemime:midi ' + q), '', function (t) {
    var d, r = []; try { d = JSON.parse(t); } catch (e) { pronto(1, []); return; } var pg = (d.query && d.query.pages) || []; pg.sort(function (a, b) { return (a.index || 0) - (b.index || 0); });
    O.cada(pg, function (p) { var i = p.imageinfo && p.imageinfo[0]; if (!i || !i.url) return; var n = p.title.replace(/^File:/, '').replace(/\.midi?$/i, '').replace(/_/g, ' '), em = i.extmetadata || {}, li = em.LicenseShortName ? em.LicenseShortName.value : '', ar = em.Artist ? String(em.Artist.value).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '').slice(0, 60) : ''; if (CACO.test(n) || (i.duration && i.duration < 14)) return; r.push({ t: n, c: '', s: 'Wikimedia Commons', url: i.url.replace(/\?.*$/, ''), op: { t: n }, o: { n: 'Wikimedia Commons' + (ar ? ', enviada por ' + ar : '') + (li ? ', ' + li : ''), u: i.descriptionurl } }); });
    pronto(1, r);
  }, function () { pronto(1, []); });
};
N.baixa = function (it, ok, erro) { traz(it.url, 'arraybuffer', function (b) { var r; try { r = O.importa.midi(new Uint8Array(b), it.t, it.op); } catch (e) { erro('O arquivo veio, mas não tem uma melodia que dê para ler.'); return; } r.o = it.o; ok(r); }, function () { erro('Não consegui baixar agora. Confira a internet. Se este aparelho for antigo, traga pelo celular e use Mandar para outro aparelho.'); }); };
})();
