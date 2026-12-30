// Ponte do app Orfeu (/orfeu/). Aparelho antigo, como o iPad 2, pode nao conseguir conectar direto
// nas fontes abertas de partituras; entao ele pede por aqui. So passa o que esta nesta lista.
const LISTA = [
  /^https:\/\/raw\.githubusercontent\.com\/cellist\/Lilypond-Sheet-Music\/[0-9a-f]{40}\/[^?#]+\.midi$/,
  /^https:\/\/commons\.wikimedia\.org\/w\/api\.php\?action=query&generator=search&gsrnamespace=6&[^#]*$/,
  /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[0-9a-f]\/[0-9a-f]{2}\/[^?#]+\.midi?$/i
];
module.exports = async (req, res) => {
  const u = String((req.query && req.query.u) || '');
  const fim = (s, t) => { res.statusCode = s; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.end(t); };
  if (req.method !== 'GET' || u.length > 900 || /\.\.|%2e%2e/i.test(u) || !LISTA.some((r) => r.test(u))) return fim(400, 'endereco fora da lista');
  try {
    const midi = /\.midi?$/i.test(u);
    let r, b;
    // a busca do Wikimedia as vezes responde "ocupada" com status 200: tenta de novo e nunca guarda essa resposta
    for (let vez = 1; vez < 4; vez++) {
      r = await fetch(u, { redirect: 'error', signal: AbortSignal.timeout(5000), headers: { 'User-Agent': 'Orfeu/1.0 (app de estudo de violino; https://demos-jeff.vercel.app/orfeu/)' } });
      b = Buffer.from(await r.arrayBuffer());
      if (r.ok && (midi || !b.slice(0, 40).toString().includes('"error"'))) break;
      if (r.status === 404 || vez === 3) { res.setHeader('Cache-Control', 'no-store'); return fim(r.status === 404 ? 404 : 503, 'a fonte nao respondeu agora'); }
      await new Promise((ok) => setTimeout(ok, 500 * vez));
    }
    if (b.length > 800000) return fim(413, 'arquivo grande demais');
    res.setHeader('Content-Type', midi ? 'audio/midi' : 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
    res.setHeader('X-Robots-Tag', 'noindex');
    res.end(b);
  } catch (e) { res.setHeader('Cache-Control', 'no-store'); fim(502, 'a fonte nao respondeu'); }
};
