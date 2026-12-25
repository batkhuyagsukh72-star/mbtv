// Кино бүрийн Facebook-т хуваалцах хуудас, зураг (k/<id>.html, k/<id>.jpg). Серверийн жагсаалтаас өөрөө шинэчилнэ.
import fs from 'node:fs';
import { execSync } from 'node:child_process';
const api = fs.readFileSync('api.js', 'utf8'), url = process.env.API || /url:\s*'([^']+)'/.exec(api)[1], key = /key:\s*'([^']+)'/.exec(api)[1];
const r = await fetch(url + '/rest/v1/rpc/mbtv_catalog', { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: '{}' });
if (!r.ok) throw new Error('catalogue ' + r.status);
const cat = await r.json(), all = cat.films, hours = (cat.cfg || {}).rent_hours || 48; if (!Array.isArray(all) || !all.length) { console.log('no films'); process.exit(0); }
/* эхний кинонуудын постер, өнгө, хугацаа сайтын өөрийн файлд байгаа */
globalThis.window = {}; (0, eval)(fs.readFileSync('data.js', 'utf8')); const own = {}; window.KTV_FILMS.forEach(m => { own[m.id] = m; });
all.forEach(f => { const o = own[f.id], m = f.m = f.m || {}; if (!o) return; f.d = f.d || o.d; f.g = f.g || o.g; m.room = m.room || o.room; m.lit = m.lit || o.lit; if (!m.img && fs.existsSync(`a/${f.id}p.webp`)) m.img = `https://mbtv.mn/a/${f.id}`; });
const show = all.filter(f => !f.off && !f.x), S = 'k/list.json', was = fs.existsSync(S) ? JSON.parse(fs.readFileSync(S, 'utf8')) : {}, sig = f => [2, f.n, f.p, f.g, f.d, f.soon, ...(f.h ? [f.h] : []), f.m && f.m.img, f.m && f.m.room].join('|');
fs.mkdirSync('k', { recursive: true });
for (const x of fs.readdirSync('k')) { const id = +(/^(\d+)\./.exec(x) || [])[1]; if (id && !show.some(f => f.id === id)) { fs.rmSync('k/' + x); delete was[id]; } }
const todo = show.filter(f => /^\d+$/.test(f.id) && f.m && /^https:\/\/[\w.-]+\/[\w./-]+$/.test(f.m.img || '') && (was[f.id] !== sig(f) || !fs.existsSync(`k/${f.id}.jpg`)));
console.log(`${show.length} films, ${todo.length} to draw`);
if (todo.length) {
  if (!process.env.LOCAL) execSync('npm i --no-save playwright@1.56 && npx playwright install --with-deps chromium', { stdio: 'inherit' });
  const { chromium } = process.env.LOCAL ? (await import(execSync('npm root -g').toString().trim() + '/playwright/index.mjs')) : await import('playwright');
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), hex = (c, d) => /^#[0-9a-f]{6}$/i.test(c || '') ? c : d;
  const ix = fs.readFileSync('index.html', 'utf8'), lg = ix.match(/<span class="lgr">[\s\S]*?<\/span>/)[0], font = fs.readFileSync('fonts.css', 'utf8').replace(/url\(["']?([^"')]+)["']?\)/g, (m, p) => p.startsWith('data:') ? m : `url(data:font/woff2;base64,${fs.readFileSync(p.replace(/^\.?\//, '').split('?')[0]).toString('base64')})`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const f of todo) {
    const room = hex(f.m.room, '#3d0b2a'), lit = hex(f.m.lit, '#ff8fbf'), loc = `a/${f.id}p.webp`, pr = f.m.img === `https://mbtv.mn/a/${f.id}` ? new Response(fs.readFileSync(loc)) : await fetch(f.m.img + 'p.webp'); if (!pr.ok) { console.log('no poster', f.id); continue; }
    const im = 'data:image/webp;base64,' + Buffer.from(await pr.arrayBuffer()).toString('base64'), sub = [f.g, f.d].filter(Boolean).join(', ');
    await p.setContent(`<style>${font}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:${room};font-family:Geo;color:#fff;position:relative}.po{position:absolute;left:64px;top:50%;transform:translateY(-50%);height:566px;max-width:470px;border-radius:44px;object-fit:cover}.tx{position:absolute;left:590px;right:64px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center}h1{font-size:${f.n.length > 34 ? 52 : f.n.length > 20 ? 64 : 78}px;line-height:1.06;letter-spacing:-.025em;font-weight:800;text-wrap:balance;overflow-wrap:anywhere}p{margin-top:24px;font-size:31px;font-weight:640;color:rgba(255,255,255,.86)}.pl{margin-top:36px;align-self:flex-start;background:${lit};color:#14080f;font-size:31px;font-weight:760;border-radius:26px;padding:19px 34px 20px}.lgr{position:absolute;right:64px;top:52px;display:flex;align-items:center;gap:11px}.lgi{height:46px;width:46px}.lg{height:31px;width:auto}.lgs{fill:${lit}}.lgp{fill:#fff;stroke:#14080f;stroke-width:74;paint-order:stroke}</style><img class="po" src="${im}"><div class="tx"><h1>${esc(f.n)}</h1><p>${esc(sub)}</p><span class="pl">mbtv.mn дээр үзэх</span></div>${lg}`);
    await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); }); await p.waitForTimeout(80); await p.screenshot({ path: `k/${f.id}.jpg`, type: 'jpeg', quality: 80 });
    const d = f.soon ? sub + '. Удахгүй гарна.' : `${sub}. ${Number(f.p).toLocaleString('en-US')}₮, ${f.h || hours} цаг. QPay-ээр төлмөгц нээгдэнэ.`, v = Date.now().toString(36);
    fs.writeFileSync(`k/${f.id}.html`, `<!doctype html><html lang="mn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="https://mbtv.mn/k/${f.id}.html"><title>${esc(f.n)}, MBTV</title><meta name="description" content="${esc(d)}"><meta property="og:type" content="video.movie"><meta property="og:site_name" content="MBTV"><meta property="og:title" content="${esc(f.n)}"><meta property="og:description" content="${esc(d)}"><meta property="og:url" content="https://mbtv.mn/k/${f.id}.html"><meta property="og:image" content="https://mbtv.mn/k/${f.id}.jpg?v=${v}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><script>location.replace('../'+location.search+'#/m/${f.id}')</script></head><body style="background:${room};color:#fff;font:18px system-ui;text-align:center;padding:40px"><img src="${esc(f.m.img)}p.webp" alt="${esc(f.n)}" width="280"><h1>${esc(f.n)}</h1><p><a style="color:#fff" href="../#/m/${f.id}">MBTV дээр үзэх</a></p></body></html>`);
    was[f.id] = sig(f);
  }
  await b.close();
}
fs.writeFileSync(S, JSON.stringify(was));
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...show.filter(f => fs.existsSync(`k/${f.id}.html`)).map(f => `k/${f.id}.html`)].map(u => `<url><loc>https://mbtv.mn/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
