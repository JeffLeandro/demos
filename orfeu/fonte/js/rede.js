/* rede.js: a busca que sai para a internet. Duas fontes abertas, com permissao de uso:
   1) a colecao de musica para cordas de "cellist" no GitHub, por um indice que vem com o app (so autores em dominio publico);
   2) os arquivos MIDI do Wikimedia Commons, perguntando na hora.
   O arquivo vem da fonte direto para o aparelho. Se o aparelho for antigo demais para conectar nela, vai pela ponte /api/orfeu. */
(function () {
'use strict';
var N = O.rede = {}, GH = 'https://raw.githubusercontent.com/cellist/Lilypond-Sheet-Music/', WM = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=24&prop=imageinfo&iiprop=url%7Cextmetadata&iiextmetadatafilter=LicenseShortName%7CArtist&format=json&formatversion=2&origin=*&gsrsearch=', IDX = null, ponte = false;
function traz(url, tipo, ok, erro) {
  function pela() { O.traz('/api/orfeu?u=' + encodeURIComponent(url), ok, erro, tipo); }
  if (ponte) { pela(); return; } O.traz(url, function (r) { N.direto = true; ok(r); }, function (s) { if (s >= 400) { N.direto = true; erro(s); return; } O.traz('/api/orfeu?u=' + encodeURIComponent(url), function (r) { ponte = true; ok(r); }, erro, tipo); }, tipo);
}
function indice(ok, erro) { if (IDX) { ok(IDX); return; } O.json('dados/rede.json', function (d) { O.cada(d.m, function (x) { x.liso = O.liso(x[1] + ' ' + x[2] + ' ' + (x[8] || '')); }); IDX = d; ok(d); }, erro); }
/* fragmentos de aula de harmonia nao interessam a ninguem que quer tocar */
var CACO = /\b(chords?|scales?|cadence|motif|motive|pattern|example|beispiel|progression|interval|modulation|bars?|mm|measures?|takt|bass|ostinato|tuning|triad|seventh|ninth|tritone|minor second|major second|third|fifth|clave|rhythm|a440|hz|inversion|resolution|counterpoint|species|figure|excerpt|opening|incipit|row|series)\b/i;
/* la fora quase tudo esta com o nome em ingles ou alemao */
var LA = { 'lago dos cisnes': 'swan lake', 'quebra nozes': 'nutcracker', 'bela adormecida': 'sleeping beauty', 'para elisa': 'elise', 'fur elise': 'elise', 'marcha turca': 'turkish march', 'rondo alla turca': 'turkish march', 'sonata ao luar': 'moonlight sonata', 'danubio azul': 'blue danube', 'marcha nupcial': 'wedding march', 'aleluia': 'hallelujah', 'noite feliz': 'stille nacht', 'bate o sino': 'jingle bells', 'ode a alegria': 'ode to joy', 'hino a alegria': 'ode to joy', 'valsa das flores': 'waltz of the flowers', 'cavalgada das valquirias': 'valkyries', 'rei da montanha': 'mountain king', 'guilherme tell': 'william tell', 'barbeiro de sevilha': 'barber of seville', 'flauta magica': 'magic flute', 'bodas de figaro': 'figaro', 'hino nacional': 'hino nacional brasil', 'sublime graca': 'amazing grace', 'graca excelsa': 'amazing grace', 'canone': 'canon', 'quatro estacoes': 'four seasons', 'primavera': 'spring vivaldi', 'verao': 'summer vivaldi', 'outono': 'autumn vivaldi', 'inverno': 'winter vivaldi', 'jesus alegria': 'jesu joy', 'voo do besouro': 'bumblebee', 'danca hungara': 'hungarian dance', 'dancas hungaras': 'hungarian dance', 'danca macabra': 'danse macabre', 'o cisne': 'swan saint-saens', 'marcha funebre': 'funeral march', 'marcha radetzky': 'radetzky', 'pompa e circunstancia': 'pomp and circumstance', 'serenata noturna': 'nachtmusik', 'marselhesa': 'marseillaise', 'valsa do minuto': 'minute waltz', 'noturno': 'nocturne', 'minueto': 'minuet', 'tico tico': 'tico-tico', 'odeon': 'odeon nazareth', 'valsa': 'waltz', 'marcha': 'march', 'cancao de ninar': 'lullaby' };
function deFora(q) { var l = O.liso(q), k; for (k in LA) if (l.indexOf(k) >= 0) return l.replace(k, LA[k]); return ''; }
/* aoAchar(lista, acabou). cada item: {t, c, s (linha de baixo), b (baixar), nv} */
N.busca = function (q, aoAchar) {
  var ps = O.liso(q).split(' ').filter(Boolean), q2 = deFora(q), falta = q2 ? 3 : 2, L = [[], [], []], ja = {}, mudo = false; if (!ps.length) { aoAchar([], true); return; }
  function pronto(k, l) { L[k] = l; falta--; aoAchar(L[0].concat(L[1], L[2]), falta === 0, mudo); }
  indice(function (I) {
    var r = []; O.cada(I.m, function (x, i) { var k, s = 0; for (k = 0; k < ps.length; k++) { var p = x.liso.indexOf(ps[k]); if (p < 0) return; s += p === 0 || x.liso.charAt(p - 1) === ' ' ? 2 : 0; } r.push([s, i, x]); });
    r.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; });
    pronto(0, O.cada(r.slice(0, 40), function (y) { var x = y[2], cam = O.cada(x[0].split('/'), encodeURIComponent).join('/'); return { t: x[1], c: x[2], s: x[3] ? 'arranjo de ' + x[3] : '', nv: x[5], url: GH + I.c + '/' + cam + '.midi', op: { tr: 0, pk: x[4], t: x[1], c: x[2] }, o: { n: 'coleção de cellist no GitHub' + (x[3] ? ', arranjo de ' + x[3] : ''), u: 'https://github.com/cellist/Lilypond-Sheet-Music/tree/' + I.c + '/' + cam.replace(/\/[^\/]*$/, '') } }; }));
  }, function () { pronto(0, []); });
  /* a busca de la as vezes responde que esta ocupada: insiste, e se nao der, avisa */
  function commons(q, k, vez) { vez = vez || 1; function falhou() { if (vez < 4) setTimeout(function () { commons(q, k, vez + 1); }, 700 * vez); else { mudo = true; pronto(k, []); } } traz(WM + encodeURIComponent('filemime:midi ' + q), '', function (t) {
    var d, r = []; try { d = JSON.parse(t); } catch (e) { falhou(); return; } if (d.error) { falhou(); return; } var pg = (d.query && d.query.pages) || []; pg.sort(function (a, b) { return (a.index || 0) - (b.index || 0); });
    O.cada(pg, function (p) { var i = p.imageinfo && p.imageinfo[0]; if (!i || !i.url) return; var n = p.title.replace(/^File:/, '').replace(/\.midi?$/i, '').replace(/_/g, ' '), em = i.extmetadata || {}, li = em.LicenseShortName ? em.LicenseShortName.value : '', ar = em.Artist ? String(em.Artist.value).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '').slice(0, 60) : ''; if (ja[i.url] || CACO.test(n) || (i.duration && i.duration < 14)) return; ja[i.url] = 1; r.push({ t: n, c: '', s: 'Wikimedia Commons', url: i.url.replace(/\?.*$/, ''), op: { t: n }, o: { n: 'Wikimedia Commons' + (ar ? ', enviada por ' + ar : '') + (li ? ', ' + li : ''), u: i.descriptionurl } }); });
    pronto(k, r);
  }, falhou); }
  commons(q, 1); if (q2) commons(q2, 2);
};
N.baixa = function (it, ok, erro) { traz(it.url, 'arraybuffer', function (b) { var r; try { r = O.importa.midi(new Uint8Array(b), it.t, it.op); } catch (e) { erro(e.livre ? O.importa.LIVRE : 'O arquivo veio, mas não tem uma melodia que dê para ler.', true); return; } r.o = it.o; ok(r); }, function () { erro('Não consegui baixar agora. Confira a internet. Se este aparelho for antigo, traga pelo celular e use Mandar para outro aparelho.'); }); };
})();
