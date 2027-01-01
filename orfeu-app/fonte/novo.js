/* Orfeu comercial: visuais, tela ao vivo, jogo das cordas, inicio infantil e licao por link.
   Fica por cima do motor de /orfeu/fonte. Aqui pode usar JavaScript atual. */
(() => {
'use strict';
const $ = O.$, S = O.som, A = O.agenda, T = O.acoes, E = O.estante, esc = O.esc;
const VIS = [
  ['palco', 'Palco', 'Escuro, com a nota gigante. Dá para ler de longe, com o aparelho na estante.'],
  ['partitura', 'Partitura viva', 'Claro e sóbrio, como uma boa edição impressa. Para conservatório.'],
  ['cordas', 'Quatro cordas', 'Uma cor para cada corda. Para crianças e para quem está começando.'],
  ['coxia', 'Coxia', 'Luz baixa e folha escura, para ensaiar à noite.']];
const CORES = ['#2f6fd0', '#f0603a', '#ffc52e', '#23a06b'];
const visual = () => O.D.cfg.visual || 'palco';
const veste = v => { document.documentElement.setAttribute('data-visual', v); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--braco').trim(); };
T.visual = e => { O.D.cfg.visual = e.getAttribute('data-v'); O.salva(); veste(visual()); O.nav(); telaVisual(); };
const cab = (t, s, v) => `<header class="cab">${v ? `<a class="volta" href="${v[0]}">${v[1]}</a>` : ''}<h1>${t}</h1>${s ? `<p class="sub">${s}</p>` : ''}</header>`;

function telaVisual() {
  O.pinta(cab('Visual', 'Troque quando quiser. Suas músicas e seu progresso continuam iguais.', ['#mais', 'Mais']) +
    `<div class="vis">${VIS.map(v => `<button class="vb vb-${v[0]}${visual() === v[0] ? ' on' : ''}" data-a="visual" data-v="${v[0]}" aria-pressed="${visual() === v[0]}"><span class="am" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b>${v[1]}</b><span>${v[2]}</span></button>`).join('')}</div>`, 'visual');
}
function mais() {
  const l = [['aulas', 'Aulas', '34 aulas curtas, com doze só de metrônomo'], ['metodos', 'Métodos', 'Estudos clássicos, com exercícios dentro'], ['metronomo', 'Metrônomo', 'Com clique que cala e escada automática'], ['ferramentas', 'Ferramentas', 'Afinador, escalas, mapa do braço'], ['progresso', 'Progresso', 'Seu tempo, suas gravações e ajustes'], ['escola', 'Para professores', 'Mande um trecho como lição, por link'], ['visual', 'Visual', 'Palco, Partitura viva, Quatro cordas ou Coxia'], ['acesso', 'Seu acesso', 'Dias de teste e código de liberação']];
  O.pinta(cab('Mais') + `<ul class="ferr">${l.map(x => `<li><a href="#${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></a></li>`).join('')}</ul>`, 'mais');
}

/* ---- musica pelo codigo, mesmo que ainda nao esteja na estante ---- */
function comMusica(id, ok) {
  const P = O.partitura(id); if (P) { ok(P); return; }
  O.carrega('Abrindo a música');
  O.indice(I => { const x = I.m.find(y => y[0] === id); if (!x) { O.aviso('Não achei esta música.'); location.hash = 'musicas'; return; }
    O.pega(x, (Q, abc) => { O.guardaMusica(id, { t: x[1], c: I.comp[x[2]], g: I.gr[x[11]] || '', tr: x[13], nv: x[4], lic: I.lic[x[9]], src: I.src[x[10]] }, abc); if (!O.D.atual) O.D.atual = id; O.salva(); ok(O.partitura(id) || Q); }); });
}
/* primeira frase boa de tocar */
const trecho = (P, r) => { const m = /^(\d+)-(\d+)$/.exec(r || ''), n = P.ms.length - 1; if (m) { const a = Math.min(+m[1], n); return [a, Math.max(a, Math.min(+m[2], n))]; } const t = O.trechos(P)[0]; return [t[0], t[1]]; };

/* ================= AO VIVO ================= */
let V = null;
/* YIN: devolve [midi, confianca] */
function altura(b, sr, la) {
  const n = b.length, W = n >> 1, mx = Math.min(W - 2, Math.ceil(sr / 185)), mn = Math.floor(sr / 2900); let e = 0, i, t;
  for (i = 0; i < n; i++) e += b[i] * b[i]; e = Math.sqrt(e / n); if (e < 0.008) return { r: e };
  const d = new Float32Array(mx + 2); let s = 0, ac = -1; d[0] = 1;
  for (t = 1; t <= mx + 1; t++) { let q = 0; for (i = 0; i < W; i++) { const z = b[i] - b[i + t]; q += z * z; } s += q; d[t] = s ? q * t / s : 1; }
  for (t = mn; t <= mx; t++) if (d[t] < 0.15) { while (t < mx && d[t + 1] < d[t]) t++; ac = t; break; }
  if (ac < 1) return { r: e }; const a = d[ac - 1], c = d[ac + 1], m = d[ac], k = a + c - 2 * m, p = ac + (k ? (a - c) / (2 * k) : 0);
  return { r: e, m: O.deHz(sr / p, la), c: 1 - m };
}
O.altura = altura;

function aoVivo(o) { /* {P,a,b,bpm,modo,volta,mus,nome} */
  desliga(); E.fecha(); S.paraTudo();
  const ln0 = O.linha(o.P, o.a, o.b), dd0 = O.dedilha(ln0, { mx: o.P.mx || O.D.cfg.mx, quarto: o.modo === 'cordas' ? false : O.D.cfg.quarto }), N = [];
  ln0.forEach((n, i) => { if (!n.r && dd0[i]) N.push({ n, d: dd0[i], i, nome: O.nome(n.s, n.a), de: [], et: 0 }); });
  if (!N.length) { O.aviso('Este trecho só tem pausas.'); return; }
  const cri = o.modo === 'cordas', v = V = { o, N, ln: ln0, i: 0, pos: N[0].n.t, seg: 0, mx: 0, modo: o.modo, rastro: [], firme: 0, baixo: 1, solto: true, cri, t: 0, fim: false };
  O.pinta(`<div class="vivo vivo-${o.modo}"><header class="vt"><div><h1>${esc(o.P.t)}</h1><p>${esc(maiu(A.comps(o.a, o.b)))}</p></div><a class="fecha" href="${o.volta}" aria-label="Fechar"><svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></a></header>
  <div class="vn"><b id="vnota" aria-live="polite"></b><p id="vdiz"></p></div><canvas id="vc" role="img" aria-label="Notas que vêm a seguir"></canvas>
  <div class="vp" role="progressbar" aria-label="Progresso do trecho" aria-valuemin="0" aria-valuemax="${N.length}"><i id="vbar"></i></div>
  <footer class="vr"><button class="bt" data-a="vivouve" id="vouve">Ouvir</button>${O.ouvido.temMic() ? '<button class="bt forte" data-a="vivomic" id="vmic">Começar a tocar</button>' : ''}<button class="bt" data-a="vivomodo">${cri ? 'Ver no palco' : 'Ver nas cordas'}</button></footer></div>`, 'vivo');
  document.body.classList.add('v-vivo');
  mostra(); laco();
}
const maiu = s => s.charAt(0).toUpperCase() + s.slice(1);
const dizDedo = d => d.f === 0 ? `Corda ${O.CORDA[d.k]} solta` : `${['', 'Primeiro', 'Segundo', 'Terceiro', 'Quarto'][d.f]} dedo na corda ${O.CORDA[d.k]}${d.p > 1 ? `, ${d.p}ª posição` : ''}`;
function mostra(t, cls) { const v = V, x = v && v.N[v.i]; if (!x || !$('vnota')) return; $('vnota').textContent = x.nome; $('vdiz').textContent = t || dizDedo(x.d); $('vdiz').className = cls || ''; $('vbar').style.width = v.i / v.N.length * 100 + '%'; $('vbar').parentNode.setAttribute('aria-valuenow', v.i); }
function fechaMic() { const v = V; if (!v || !v.mic) return; v.mic.st.getTracks().forEach(t => t.stop()); v.mic.cx.close().catch(() => {}); v.mic = null; }
function desliga() { if (!V) return; fechaMic(); cancelAnimationFrame(V.raf); S.paraTudo(); V = null; document.body.classList.remove('v-vivo'); }
T.vivouve = () => { const v = V; if (!v) return; if (v.toca) { S.paraTudo(); return; } if (!S.abre()) return;
  const vai = () => { if (V !== v) return; v.toca = true; $('vouve').textContent = 'Parar'; v.guarda = v.i; v.i = 0; mostra();
    S.toca(v.ln, { bpm: v.o.bpm, aoTocar: i => { const k = v.N.findIndex(x => x.i === i); if (V === v && k >= 0) { v.i = k; mostra(); } }, fim: () => { v.toca = false; if (V !== v || !$('vouve')) return; $('vouve').textContent = 'Ouvir'; v.i = v.guarda; mostra(); } }); };
  if (S.pronto || S.falhou) vai(); else { O.aviso('Buscando o som do violino', 1500); let foi = false; const u = () => { if (!foi) { foi = true; vai(); } }; S.carrega(u); setTimeout(u, 6000); } };
T.vivomodo = () => { const o = V && V.o; if (o) { o.modo = o.modo === 'cordas' ? 'palco' : 'cordas'; aoVivo(o); } };
T.vivomic = async e => { const v = V; if (!v) return; if (v.mic) { fechaMic(); e.textContent = 'Continuar'; mostra(); return; } S.paraTudo();
  try { const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); if (V !== v) { st.getTracks().forEach(t => t.stop()); return; }
    const cx = new (window.AudioContext || window.webkitAudioContext)(); await cx.resume(); const an = cx.createAnalyser(); an.fftSize = 2048; cx.createMediaStreamSource(st).connect(an); v.mic = { st, cx, an, b: new Float32Array(2048) }; e.textContent = 'Pausar'; $('vdiz').textContent = 'Estou ouvindo. ' + dizDedo(v.N[v.i].d); v.ini = v.ini || Date.now();
  } catch (x) { O.aviso('Não consegui abrir o microfone. Libere o microfone para este site e tente de novo.', 5000); } };

function escuta(dt) {
  const v = V, m = v.mic; if (!m || v.toca || v.fim) return; m.an.getFloatTimeDomainData(m.b);
  const r = altura(m.b, m.cx.sampleRate, S.la), x = v.N[v.i]; v.baixo = Math.min(v.baixo * 1.02, r.r); if (r.r > v.baixo * 1.6 && r.r > (v.rms || 0) * 1.25) v.solto = true; v.rms = (v.rms || 0) * 0.8 + r.r * 0.2; if (r.r < 0.008) v.solto = true;
  if (r.m === undefined || r.c < 0.82) { v.firme = Math.max(0, v.firme - dt * 2); v.som = null; return; }
  let ct = 1e9; x.n.ms.forEach(q => { const c = (r.m - q) * 100; if (Math.abs(c) < Math.abs(ct)) ct = c; }); v.som = ct; x.et += dt;
  /* media curta: o vibrato balanca em volta da nota e nao conta como erro */ if (Math.abs(ct) < 120) { x.me = x.me === undefined || Math.abs(x.me - ct) > 60 ? ct : x.me + (ct - x.me) * Math.min(1, dt * 9); ct = x.me; }
  const tol = v.cri ? 35 : 24; if (!v.solto && v.seg < x.n.d * 60 / v.o.bpm * 0.6) return;
  if (Math.abs(ct) <= tol) { v.firme += dt; x.de.push(ct); if (v.firme > 0.11) certo(x); return; }
  v.firme = 0; if (Math.abs(ct) <= 90) { x.erro = (x.erro || 0) + dt; x.lado = ct; if (x.erro > 0.3 && v.t - (v.ud || 0) > 0.35) { v.ud = v.t; $('vdiz').className = ct < 0 ? 'baixa' : 'alta'; $('vdiz').textContent = x.d.f === 0 ? `A corda ${O.CORDA[x.d.k]} está ${ct < 0 ? 'baixa' : 'alta'}. Confira a afinação.` : ct < 0 ? 'Um pouco baixo. Suba o dedo um fio.' : 'Um pouco alto. Desça o dedo um fio.'; } }
  else if (!(v.i && v.N[v.i - 1].n.ms.some(q => Math.abs(r.m - q) < 0.6))) { x.outra = (x.outra || 0) + dt; if (x.outra > 0.45 && v.t - (v.ud || 0) > 0.5) { v.ud = v.t; $('vdiz').className = ''; $('vdiz').textContent = `Ouvi ${O.nomeMidi(Math.round(r.m))}. Procure ${x.nome}.`; } }
}
function certo(x) { const v = V; x.ok = true; x.prim = !(x.erro > 0.3); v.seq = x.prim ? (v.seq || 0) + 1 : 0; v.mx = Math.max(v.mx, v.seq); const ant = v.N[v.i].n.m; v.firme = 0; v.seg = 0; v.i++; if (v.i >= v.N.length) { fim(); return; } v.solto = v.N[v.i].n.m !== ant; if (v.solto === false) v.rms = Math.max(v.rms, 0.01); mostra(v.seq > 2 && v.seq % 4 === 0 ? v.seq + ' seguidas! ' + dizDedo(v.N[v.i].d) : ''); }
function fim() {
  const v = V, o = v.o, n = v.N.length, p = v.N.filter(x => x.prim).length, q = p / n, es = q > 0.9 ? 3 : q > 0.65 ? 2 : 1, ruins = v.N.filter(x => !x.prim).slice(0, 4); v.fim = true; cancelAnimationFrame(v.raf);
  if (o.mus) { const t = O.D.estr || (O.D.estr = {}); t[o.mus] = Math.max(t[o.mus] || 0, es); } A.soma(Math.min(1800, Math.round((Date.now() - (v.ini || Date.now())) / 1000))); O.salva(); fechaMic(); document.body.classList.remove('v-vivo');
  const est = `<div class="estr" role="img" aria-label="${es} de 3 estrelas">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= es ? 'on' : ''}"><path d="M12 2l3 6.500 7 .9-5.200 4.900 1.400 7L12 17.800 5.800 21.300l1.400-7L2 9.400l7-.9z"/></svg>`).join('')}</div>`;
  O.pinta(`<div class="est">${cab(q > 0.9 ? 'Que beleza!' : q > 0.65 ? 'Está quase!' : 'Chegou ao fim!', esc(o.P.t) + ', ' + esc(A.comps(o.a, o.b)), [o.volta, 'Voltar'])}<section class="folha fimv">${est}<div class="notas"><div><b class="g">${p} de ${n}</b><span>notas afinadas de primeira</span></div><div><b class="g">${v.mx}</b><span>${v.mx === 1 ? 'acerto seguido' : 'acertos seguidos'}</span></div></div>${ruins.length ? `<h2>Para olhar de novo</h2><ul>${ruins.map(x => `<li><b>${x.nome}</b>, ${esc(A.comps(x.n.c, x.n.c))}: ${x.lado < 0 ? 'começou baixo' : 'começou alto'}. ${dizDedo(x.d)}.</li>`).join('')}</ul>` : '<p>Nenhuma nota precisou de conserto.</p>'}<div class="acs"><button class="bt forte" data-a="vivodenovo">Tocar de novo</button>${o.mus ? `<a class="bt" href="#treino/${encodeURIComponent(o.mus)}/${o.a}-${o.b}">Gravar e conferir o ritmo</a>` : ''}</div></section></div>`, 'fimvivo'); O.ultimo = o; window.scrollTo(0, 0); V = null;
}
T.vivodenovo = () => aoVivo(O.ultimo);

/* ---- desenho ---- */
let antes = 0;
function laco(ts) {
  const v = V; if (!v) return; if (!$('vc')) { desliga(); return; } const dt = Math.min(0.1, ((ts || 0) - antes) / 1000 || 0); antes = ts || 0; v.t += dt; v.seg += dt; escuta(dt); if (V !== v || v.fim) return;
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches, al = v.N[v.i].n.t; v.pos = calmo ? al : v.pos + (al - v.pos) * Math.min(1, dt * 9);
  v.vis = v.som === null || v.som === undefined || Math.abs(v.som) > 200 ? null : v.vis === null || v.vis === undefined ? v.som : v.vis + (v.som - v.vis) * 0.35;
  const c = $('vc'), w = c.clientWidth, h = c.clientHeight, D = Math.min(2, window.devicePixelRatio || 1); if (c.width !== Math.round(w * D) || c.height !== Math.round(h * D)) { c.width = Math.round(w * D); c.height = Math.round(h * D); }
  const g = c.getContext('2d'); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, w, h); (v.modo === 'cordas' ? dCordas : dPalco)(g, w, h, v); v.raf = requestAnimationFrame(laco);
}
const cor = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
const pil = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
function dPalco(g, w, h, v) {
  const C = { f: cor('--fiosobre'), n: cor('--nota'), j: cor('--destaque'), s: cor('--sobre'), e: cor('--erro'), t: cor('--sobre2') }, px = Math.max(54, Math.min(110, w / 7)), cx = w * 0.3, jan = v.N.slice(Math.max(0, v.i - 4), v.i + 12), lo = Math.min(...jan.map(x => x.n.m)), hi = Math.max(...jan.map(x => x.n.m)), al = Math.min(34, h / (hi - lo + 5)), mei = (lo + hi) / 2; v.mei = v.mei === undefined ? mei : v.mei + (mei - v.mei) * 0.08;
  const Y = m => h / 2 - (m - v.mei) * al, X = t => cx + (t - v.pos) * px, ph = Math.min(30, Math.max(18, al * 1.1)), alt = [...new Set(jan.map(x => x.n.m))]; g.font = `600 15px ${cor('--texto')}`; g.textBaseline = 'middle';
  g.strokeStyle = C.f; g.lineWidth = 1.5; alt.forEach(m => { g.beginPath(); g.moveTo(0, Y(m)); g.lineTo(w, Y(m)); g.stroke(); });
  v.N.forEach((x, i) => { const a = X(x.n.t), l = Math.max(20, x.n.d * px - 6); if (a > w || a + l < 0) return; g.globalAlpha = i < v.i && !x.ok ? 0.4 : 1; g.fillStyle = i === v.i ? C.s : x.ok ? (x.prim ? C.j : C.e) : C.n; pil(g, a, Y(x.n.m) - ph / 2, l, ph, ph / 2); g.fill(); g.globalAlpha = 1; if (i >= v.i && l > 34) { g.fillStyle = i === v.i ? cor('--fundo') : C.s; g.textAlign = 'left'; g.fillText(x.nome, a + 10, Y(x.n.m) + 1); } });
  if (v.vis !== null && v.vis !== undefined) { const y = Y(v.N[v.i].n.m) - v.vis / 100 * Math.max(al, 30), bom = Math.abs(v.vis) <= 24; v.rastro.push(y); if (v.rastro.length > 26) v.rastro.shift(); g.strokeStyle = bom ? C.j : C.e; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); v.rastro.forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](cx - (v.rastro.length - k) * 4, q)); g.stroke(); g.fillStyle = C.s; g.beginPath(); g.arc(cx, y, 13, 0, 7); g.fill(); g.fillStyle = bom ? C.j : C.e; g.beginPath(); g.arc(cx, y, 7, 0, 7); g.fill(); } else v.rastro = [];
}
function dCordas(g, w, h, v) {
  const L = w / 4, alvo = h - Math.min(96, h * 0.2), px = Math.min(96, h / 5), f = cor('--titulo'); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 0; k < 4; k++) { g.fillStyle = CORES[k]; g.fillRect(k * L, 0, L + 1, h); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 7 - k * 1.5; g.beginPath(); g.moveTo((k + 0.5) * L, 56); g.lineTo((k + 0.5) * L, h); g.stroke(); }
  g.fillStyle = '#17324d'; g.fillRect(0, alvo - 5, w, 10);
  let ant = null; const ys = []; v.N.forEach((x, i) => { ys[i] = ant === null ? 0 : ys[i - 1] + Math.max(0.78, Math.min(1.6, x.n.t - v.N[i - 1].n.t)); ant = i; }); v.q = v.q === undefined ? ys[v.i] : v.q + (ys[v.i] - v.q) * 0.16;
  for (let i = Math.min(v.N.length - 1, v.i + 9); i >= v.i; i--) { const x = v.N[i], a = (x.d.k + 0.5) * L, at = i === v.i, R = Math.min(at ? 42 : 28, L * (at ? 0.44 : 0.33)), y = Math.min(alvo, alvo - (ys[i] - v.q) * px); if (y < 50) continue; if (at) { g.fillStyle = '#17324d'; g.beginPath(); g.arc(a, y, R + 8, 0, 7); g.fill(); } const bom = at && v.vis !== null && v.vis !== undefined && Math.abs(v.vis) <= 35; g.fillStyle = bom ? '#c9f5dc' : '#fff'; g.beginPath(); g.arc(a, y, R, 0, 7); g.fill(); g.fillStyle = '#17324d'; g.font = `900 ${Math.round(R * 1.1)}px ${f}`; g.fillText(x.d.f, a, y + 2); }
  for (let k = 0; k < 4; k++) { g.fillStyle = CORES[k]; g.fillRect(k * L, 0, L + 1, 50); g.fillStyle = '#10253a'; g.font = `900 24px ${f}`; g.fillText(O.CORDA[k], (k + 0.5) * L, 27); }
}

/* ---- portas de entrada ---- */
function rotaVivo(p) { const id = p[1] || O.D.atual; if (!id) { O.aviso('Escolha uma música primeiro.'); location.hash = 'musicas'; return; }
  comMusica(id, P => { const t = trecho(P, p[2]), modo = p[3] || (visual() === 'cordas' ? 'cordas' : 'palco'); aoVivo({ P, a: t[0], b: t[1], bpm: Math.max(40, Math.round((O.qDe(P, t[0]) || 72) * 0.7)), modo, mus: id, volta: visual() === 'cordas' ? '#hoje' : '#treino/' + encodeURIComponent(id) }); }); }
const abre0 = E.abre; E.abre = o => { desliga(); abre0(o); const s = E.estado(), c = document.querySelector('#tela .cab'); if (!s || !c) return; const d = document.createElement('p'); d.className = 'porta'; d.innerHTML = '<button class="bt" data-a="vivodaqui">Tocar ao vivo, nota por nota</button>'; c.appendChild(d); };
T.vivodaqui = () => { const s = E.estado(), f = s.pags[s.pag]; aoVivo({ P: s.P, a: f[0], b: f[1], bpm: Math.max(36, s.bpm), modo: visual() === 'cordas' ? 'cordas' : 'palco', mus: s.mus, volta: location.hash || '#hoje' }); };
document.addEventListener('visibilitychange', () => { if (document.hidden && V && V.mic) { fechaMic(); if ($('vmic')) $('vmic').textContent = 'Continuar'; } });

/* ================= CRIANCA ================= */
const FACEIS = [['p_estrelinha', 'Brilha, Brilha, Estrelinha'], ['m6', 'Ode à Alegria'], ['p_irmaojorge', 'Frei João'], ['p_parabens', 'Parabéns pra Você'], ['p_sino', 'Bate o Sino'], ['m151', 'Formoso Jesus'], ['p_novomundo', 'Largo do Novo Mundo'], ['m9', 'Canção de Ninar']];
function crianca() {
  const e = O.D.estr || {}, tot = FACEIS.reduce((s, x) => s + (e[x[0]] || 0), 0);
  O.pinta(`<header class="cab grande"><h1>Vamos tocar?</h1><p class="sub">Você tem ${tot} ${tot === 1 ? 'estrela' : 'estrelas'}. Escolha uma música.</p></header><div class="cri">${FACEIS.map((x, i) => `<a href="#aovivo/${x[0]}" style="background:${CORES[i % 4]}"><b>${x[1]}</b><span role="img" aria-label="${e[x[0]] || 0} de 3 estrelas">${[1, 2, 3].map(k => `<i class="${k <= (e[x[0]] || 0) ? 'on' : ''}"></i>`).join('')}</span></a>`).join('')}</div><p class="outras"><a class="bt" href="#musicas">Mais músicas</a><a class="bt" href="#ferramentas/afinador">Afinar o violino</a><a class="bt" href="#visual">Trocar o visual</a></p>`, 'hoje');
}

/* ================= PROFESSOR ================= */
const esco = { id: null, a: 0, b: 3, modo: 'palco' };
function escola() {
  const l = O.D.ord.filter(id => /^[a-z]/.test(id) && O.minha(id) && O.minha(id).src), id = esco.id && l.includes(esco.id) ? esco.id : (l.includes(O.D.atual) ? O.D.atual : l[0]); esco.id = id;
  if (!id) { O.pinta(cab('Para professores', '', ['#mais', 'Mais']) + '<section class="folha"><p>Escolha uma música da biblioteca primeiro.</p><a class="bt forte" href="#musicas">Ver as músicas</a></section>', 'escola'); return; }
  const P = O.partitura(id), n = P.ms.length; esco.a = Math.min(esco.a, n - 1); esco.b = Math.max(esco.a, Math.min(esco.b, n - 1));
  O.pinta(cab('Para professores', 'Monte a lição e mande o link. O aluno abre e toca.', ['#mais', 'Mais']) + `<section class="folha lic"><label class="cx" for="lmus">Música<select id="lmus">${l.map(k => `<option value="${esc(k)}"${k === id ? ' selected' : ''}>${esc(O.minha(k).t)}</option>`).join('')}</select></label><div class="dois"><label class="cx" for="lde">Do compasso<input id="lde" type="number" inputmode="numeric" min="1" max="${n}" value="${esco.a + 1}"></label><label class="cx" for="late">Até o compasso<input id="late" type="number" inputmode="numeric" min="1" max="${n}" value="${esco.b + 1}"></label></div><fieldset><legend>Como o aluno vê</legend><div class="seg">${[['palco', 'Palco'], ['cordas', 'Quatro cordas, para crianças']].map(m => `<button data-a="lmodo" data-v="${m[0]}" class="${esco.modo === m[0] ? 'on' : ''}" aria-pressed="${esco.modo === m[0]}">${m[1]}</button>`).join('')}</div></fieldset><div class="acs"><button class="bt forte" data-a="lcopia">Copiar o link da lição</button><a class="bt" id="lver" href="${liga()}">Ver como o aluno</a></div><p class="obs">A música tem ${n} compassos. O resultado fica no aparelho do aluno; peça para ele mostrar a tela final.</p></section>`, 'escola');
}
const liga = () => `#aovivo/${encodeURIComponent(esco.id)}/${esco.a}-${esco.b}/${esco.modo}`;
document.addEventListener('change', e => { const t = e.target; if (t.id === 'lmus') { esco.id = t.value; esco.a = 0; esco.b = 3; escola(); } else if (t.id === 'lde' || t.id === 'late') { const n = Math.max(1, Math.round(+t.value) || 1) - 1; if (t.id === 'lde') esco.a = n; else esco.b = n; escola(); } });
T.lmodo = e => { esco.modo = e.getAttribute('data-v'); escola(); };
T.lcopia = () => O.copia(location.href.split('#')[0] + liga(), 'Link da lição copiado.');

/* ================= TESTE DE 3 DIAS ================= */
const DIAS = 3, UM = 864e5, ZAP = '5581991425631', LIBERA = ["7dac1adfdd128c190ccd94bd", "744931bd78bce4931f025b62", "069bf1a0c9ec3591b2055493", "20ae34fc3c6497ef0859b8e1", "0fae4c8f4ba8a6f7089d1dd2", "d4981a13bcf23d00907bddd5", "80bdd74ad14ce077d29679e7", "957b1457777c9e51d9311fc0", "e7707db0787aab45a48183d0", "19b23397d12346db87339033", "5c7228846d1db586671cff95", "ee75d00a70a50d9c3b7a30ee", "6e2a4854c0e5580adcfd9a33", "27334ae024e184d6544168af", "831b03caa04120efa6eb011e", "8dd1f738ad3bbf89cf492a7a", "4e1ea27383fc744baafc3bd5", "e991368e65e63ff61d7a71ff", "364e38929932556e631a314f", "f8c6c40abde17e1bfc74ae72", "b23287f44b820f5a6882e01c", "850c6c83e13f2a4f09c9bbf2", "2d7bbafef13aa0fadff20fee", "cc51d506017b133d2d6862e6", "c7199be729ea83648e32f9ed", "9866a38f9864689983df0c36", "8f8e1c3cac52e259c94cd99e", "be3ccabf118b6e0b40b00671", "3ecfe971c26ee29004f62aa1", "8597389e7435b0b4f0549d9d", "413fa47189095c6bb0229b61", "75def6885a500a86f28438d9", "57518c31389132863ee92755", "33b9893ed9cc119c9f7c9a65", "520729d9b0c135d192a47f6d", "667a4e20fef5443cfb5935cb", "242f9689f1894edb450747b3", "bc4e55759e8699e386eca1be", "5806ba0f3086d8ef06f780ac", "2f77e33f91d37356f87da6fa", "cd2de74cf7ed21f28dfbb3d3", "55c94d6718306d25e4e9c9b3", "2acba6fb97c01ab418e1a183", "43073b723abf9267c602cf85", "5f5f1c99276f341f28dfea34", "e1a1adcb47442e7ea5d251f1", "02dea9f6658cc891fc2eb4e2", "dfceb489309fb4dddd08fc4a", "3fdc11071096a5c71c70d2f5", "c9d68c5544dc5f136ef57d89", "7c80700ce3ce1f2b1e98479f", "c51b760815b29cdc992c320b", "8b11ee1d3661ba1ed33b31a7", "c00b77007b331818d40313f3", "b96d43747f6b23e9687eedbe", "ef18251bc0cc73390cdb8ea8", "255e1ba12f0bf6859bfe178a", "28709f3e59900a59ac8ad3c2", "91dc4f579dae493c9cbf33e9", "ee65dceed5aa884e936e9085"];
/* Cadastro. Enquanto BANCO estiver vazio, vale o teste guardado so no aparelho. url e chave publica do Supabase. */
const BANCO = window.ORFEU_BANCO || null;
const pede = async (f, d) => { const r = await fetch(`${BANCO.url}/rest/v1/rpc/${f}`, { method: 'POST', headers: { apikey: BANCO.chave, Authorization: 'Bearer ' + BANCO.chave, 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw r.status; return r.json(); };
const anota = e => { const dif = Date.parse(e.agora) - Date.now(); O.poe('conta', Object.assign(O.le('conta') || {}, { nome: e.nome, teste: Date.parse(e.teste_ate) - dif, pago: e.pago_ate ? Date.parse(e.pago_ate) - dif : 0 })); };
const ERRO = { nome: 'Escreva nome e sobrenome.', zap: 'Confira o WhatsApp: DDD e 9 números.', email: 'Confira o e-mail.', existe: 'Este WhatsApp ou e-mail já tem conta. Entre com os mesmos dois dados do primeiro cadastro.', cheio: 'Muita gente entrando agora. Tente de novo em alguns minutos.', codigo: 'Este código não confere ou já foi usado.' };
function cadastro() { const m = O.le('teste'); O.pinta(cab('Teste 3 dias grátis', 'Sem cartão. Se já tem conta, use o mesmo WhatsApp e o mesmo e-mail.') + `<form class="folha lic" id="fcad" novalidate><label class="cx" for="cnome">Nome completo<input id="cnome" autocomplete="name" required></label><label class="cx" for="czap">WhatsApp, com DDD<input id="czap" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="(81) 90000-0000" required></label><label class="cx" for="cemail">E-mail<input id="cemail" type="email" autocomplete="email" autocapitalize="none" required></label><p class="obs">O aluno é menor de idade? Quem preenche é o responsável, com os próprios dados.</p><label class="marca1" for="cmsg"><input id="cmsg" type="checkbox"> <span>Quero receber novidades e ofertas do Orfeu por WhatsApp e e-mail. Posso sair quando quiser.</span></label><button class="bt forte" id="cvai">Começar o teste</button><p id="cerr" role="alert"></p><p class="obs">Uso seus dados para abrir a conta, controlar o teste e falar do seu acesso. Não vendo nem repasso. Para ver ou apagar tudo: WhatsApp (81) 99142-5631.</p></form>`, 'cadastro'); void m; }
document.addEventListener('submit', async ev => { if (ev.target.id !== 'fcad') return; ev.preventDefault(); const b = $('cvai'); b.disabled = true; $('cerr').textContent = '';
  try { const r = await pede('orfeu_entrar', { p_nome: $('cnome').value, p_zap: $('czap').value, p_email: $('cemail').value, p_aceita: $('cmsg').checked }); if (r.erro) { $('cerr').textContent = ERRO[r.erro] || 'Não deu certo. Tente de novo.'; const c = $({ nome: 'cnome', zap: 'czap', email: 'cemail' }[r.erro] || 'cnome'); if (c) c.focus(); } else { O.poe('conta', { chave: r.chave }); anota(r.estado); O.rota(); return; } } catch (e) { $('cerr').textContent = 'Não consegui conectar. Confira a internet e tente de novo.'; } if ($('cvai')) $('cvai').disabled = false; });
const confere = async () => { const c = O.le('conta'); if (!BANCO || !c) return; try { const r = await pede('orfeu_estado', { p_chave: c.chave }); if (r.erro === 'chave') O.tira('conta'); else if (r.estado) anota(r.estado); } catch (e) { /* sem internet: vale o que ja estava anotado */ } };
const teste = () => { let t = O.le('teste'); if (!t) { t = { ini: Date.now(), ate: 0, usados: [] }; O.poe('teste', t); } return t; };
const resta = () => { if (BANCO) { const c = O.le('conta') || { teste: 0, pago: 0 }, h = Date.now(); return c.pago > h ? { pago: true, d: Math.ceil((c.pago - h) / UM) } : { d: Math.max(0, Math.ceil((c.teste - h) / UM)) }; } const t = teste(), a = Date.now(); return t.ate > a ? { pago: true, d: Math.ceil((t.ate - a) / UM) } : { d: Math.max(0, Math.ceil((t.ini + DIAS * UM - a) / UM)) }; };
const zap = m => `https://wa.me/${ZAP}?text=${encodeURIComponent(m)}`;
function porta() { const r = resta(); O.pinta(cab(r.pago ? 'Seu acesso' : r.d ? 'Seu teste grátis' : 'Seu teste terminou', r.pago ? `Liberado por mais ${r.d} ${r.d === 1 ? 'dia' : 'dias'}.` : r.d ? `${r.d === 1 ? 'Falta 1 dia' : `Faltam ${r.d} dias`}. Nenhum cartão foi pedido, e nada é cobrado sozinho.` : 'Os 3 dias passaram. Suas músicas e seu progresso continuam guardados neste aparelho.') + `<section class="folha lic"><h2>Continuar com o Orfeu</h2><p><b>R$ 29,90 por mês</b>, por Pix. Me chame no WhatsApp e eu mando o seu código de 31 dias. Nada é cobrado sozinho.</p><a class="bt forte" target="_blank" rel="noopener" href="${zap('Oi, Jeff! Testei o Orfeu e quero continuar usando.')}">Falar no WhatsApp</a><p class="obs">(81) 99142-5631</p><h2>Quer um professor com você?</h2><p>Aula de violino online comigo por R$ 50 a hora, com 31 dias de Orfeu de bônus.</p><a class="bt" target="_blank" rel="noopener" href="${zap('Oi, Jeff! Estou usando o Orfeu e quero saber da aula online de violino.')}">Quero uma aula</a><label class="cx" for="cod">Já tenho um código<input id="cod" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ORF-XXXXX-XXXXX"></label><button class="bt" data-a="codigo">Liberar</button><p id="codr" role="status"></p></section>`, 'acesso'); }
T.codigo = async () => { if (BANCO) { try { const r = await pede('orfeu_codigo', { p_chave: (O.le('conta') || {}).chave, p_codigo: $('cod').value }); if (r.erro) { $('codr').textContent = ERRO[r.erro] || 'Entre de novo na sua conta.'; return; } anota(r.estado); O.aviso('Acesso liberado por 31 dias.'); location.hash = 'hoje'; } catch (e) { $('codr').textContent = 'Não consegui conectar. Tente de novo.'; } return; } const v = $('cod').value.toUpperCase().replace(/[^A-Z0-9]/g, ''), t = teste(), b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('orfeu|' + v)), h = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 24);
  if (!LIBERA.includes(h)) { $('codr').textContent = 'Este código não confere. Veja se copiou inteiro.'; return; } if (t.usados.includes(h)) { $('codr').textContent = 'Este código já foi usado neste aparelho.'; return; }
  t.usados.push(h); t.ate = Math.max(Date.now(), t.ate) + 31 * UM; O.poe('teste', t); O.aviso('Acesso liberado por 31 dias.'); location.hash = 'hoje'; };

O.antes = q => { desliga(); if (BANCO && !O.le('conta') && q !== 'creditos') { cadastro(); return true; } if (!resta().d && q !== 'creditos') { porta(); return true; } if (q === 'hoje' && visual() === 'cordas') { crianca(); return true; } return false; };
O.rotas = { aovivo: rotaVivo, acesso: porta, visual: telaVisual, mais, escola };
O.aoAbrir = () => { veste(visual()); confere(); };
})();
