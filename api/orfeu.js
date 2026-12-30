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
    const r = await fetch(u, { redirect: 'error', signal: AbortSignal.timeout(9000), headers: { 'User-Agent': 'Orfeu/1.0 (app de estudo de violino; https://demos-jeff.vercel.app/orfeu/)' } });
    if (!r.ok) return fim(r.status === 404 ? 404 : 502, 'a fonte respondeu ' + r.status);
    const b = Buffer.from(await r.arrayBuffer());
    if (b.length > 800000) return fim(413, 'arquivo grande demais');
    res.setHeader('Content-Type', /\.midi?$/i.test(u) ? 'audio/midi' : 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
    res.setHeader('X-Robots-Tag', 'noindex');
    res.end(b);
  } catch (e) { fim(502, 'a fonte nao respondeu'); }
};
