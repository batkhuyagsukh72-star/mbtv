/* MBTV — нэг постероос автоматаар: дүр салгах, ард талыг нөхөх, хүрээнээс гарах мөр, өнгө.
   Загвар: IS-Net (Apache-2.0), ONNX Runtime Web (MIT). Зөвхөн админы хөтөч дээр ажиллана, төлбөр, кредитгүй. */
importScripts('ort.wasm.min.js', 'pop.js?v=6');
ort.env.wasm.wasmPaths = self.location.href.replace(/[^/]+$/, ''); ort.env.wasm.numThreads = 1;
let ses = null; const S = 1024, W0 = 900;
const say = (p, t) => postMessage({ p, t });
async function model() {
  if (ses) return ses;
  const r = await fetch('isnet-q8.onnx'); const len = +r.headers.get('content-length') || 46360912, rd = r.body.getReader(), ch = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); n += value.length; say(Math.min(.45, n / len * .45), 'Хэрэгсэл ачаалж байна (зөвхөн эхний удаа)'); }
  const b = new Uint8Array(n); let o = 0; ch.forEach(c => { b.set(c, o); o += c.length; });
  return ses = await ort.InferenceSession.create(b, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
}
const cv = (w, h) => new OffscreenCanvas(w, h);
const cx = c => c.getContext('2d', { willReadFrequently: true });
const scaled = (src, w, h) => { const c = cv(w, h), x = cx(c); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, w, h); return c; };
const blob = (c, q) => c.convertToBlob({ type: 'image/webp', quality: q });

/* --- өнгө (OKLCH) --- */
const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
const lch = (r, g, b) => { r = lin(r); g = lin(g); b = lin(b); const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; };
const PAL = { red: { room: '#5c0c18', lit: '#ff7a72' }, rose: { room: '#5e1036', lit: '#ff92bf' }, violet: { room: '#3a1766', lit: '#c9a0ff' }, navy: { room: '#1a2160', lit: '#ffd06b' }, blue: { room: '#0b2f68', lit: '#82bcff' }, teal: { room: '#06404f', lit: '#74dff0' }, green: { room: '#07402f', lit: '#74e6b3' }, wine: { room: '#4a0f2c', lit: '#ffd06b' }, plum: { room: '#321549', lit: '#ffd06b' } };
function colours(d, w, h) {
  const B = 36, bin = Array.from({ length: B }, () => [0, 0, 0, 0]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, [L, C, H] = lch(d[i], d[i + 1], d[i + 2]); if (C < .025 || L < .12) continue;
    let k = C ** 1.4 * Math.min(1, L * 1.6); if (y > h * .52) k *= .3; if (H > 38 && H < 78 && C < .13) k *= .3; // арьсны өнгө, бичээсийн хэсгийг бага тооцно
    const b = bin[Math.floor(H / 360 * B) % B]; b[0] += k; b[1] += k * L; b[2] += k * C; b[3] += k * H;
  }
  const sm = bin.map((b, i) => b[0] + .6 * (bin[(i + 1) % B][0] + bin[(i + B - 1) % B][0])), out = [];
  const all = sm.reduce((a, b) => a + b, 0) || 1, idx = sm.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
  for (const [v, i] of idx) { if (out.length >= 5 || v < all * .012) break; if (!bin[i][0]) continue; const H = bin[i][3] / bin[i][0]; if (out.some(o => Math.min(Math.abs(o[2] - H), 360 - Math.abs(o[2] - H)) < 28)) continue; out.push([bin[i][1] / bin[i][0], bin[i][2] / bin[i][0], H]); }
  if (!out.length) out.push([.4, .02, 260]);
  // бохирдсон хүрэн гаргахгүй: өнгийг цэвэр өрөөний өнгөнд буулгана
  const R = out.map(([, C, H]) => C < .03 && out.length < 2 ? PAL.navy : H < 12 || H >= 338 ? PAL.rose : H < 34 ? PAL.red : H < 100 ? null : H < 190 ? PAL.green : H < 232 ? PAL.teal : H < 268 ? PAL.blue : H < 292 ? PAL.navy : H < 338 ? PAL.violet : PAL.rose);
  const first = R.find(Boolean), gold = [PAL.wine, PAL.navy, PAL.plum][Math.floor(Math.abs(out[0][2] * 97 + out[0][0] * 1e4)) % 3];
  const top = R[0] || (R[1] && idx.find(x => Math.abs(bin[x[1]][3] / bin[x[1]][0] - out[1][2]) < 1)[0] > idx[0][0] * .22 ? R[1] : gold);
  return [top, first, gold, ...Object.values(PAL)].filter((v, i, A) => v && A.indexOf(v) === i);
}

/* --- ард талын зураг: дүрийн оронд эргэн тойрных нь өнгөөр дүүргэнэ --- */
function plate(src, mask, w, h) {
  const lv = []; let a = cx(src).getImageData(0, 0, w, h).data, r = new Float32Array(w * h * 4);
  for (let i = 0; i < w * h; i++) { const k = mask[i] < 12 ? 1 : 0; r[i * 4] = a[i * 4] * k; r[i * 4 + 1] = a[i * 4 + 1] * k; r[i * 4 + 2] = a[i * 4 + 2] * k; r[i * 4 + 3] = k; }
  lv.push([r, w, h]); let c = lv[0];
  while (c[1] > 2 || c[2] > 2) { const W = Math.max(1, c[1] >> 1), H = Math.max(1, c[2] >> 1), o = new Float32Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = (y * W + x) * 4; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const p = (Math.min(c[2] - 1, y * 2 + dy) * c[1] + Math.min(c[1] - 1, x * 2 + dx)) * 4; for (let k = 0; k < 4; k++) o[j + k] += c[0][p + k]; } const s = o[j + 3]; if (s > 1) { for (let k = 0; k < 4; k++) o[j + k] /= s; } } c = [o, W, H]; lv.push(c); }
  for (let n = lv.length - 2; n >= 0; n--) { const [f, W, H] = lv[n], [g, GW, GH] = lv[n + 1]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = (y * W + x) * 4, k = Math.min(1, f[j + 3]); if (k >= 1) continue; const u = Math.min(GW - 1, Math.max(0, (x - .5) / 2)), v = Math.min(GH - 1, Math.max(0, (y - .5) / 2)), x0 = u | 0, y0 = v | 0, x1 = Math.min(GW - 1, x0 + 1), y1 = Math.min(GH - 1, y0 + 1), fx = u - x0, fy = v - y0, P = [(y0 * GW + x0) * 4, (y0 * GW + x1) * 4, (y1 * GW + x0) * 4, (y1 * GW + x1) * 4], q = [(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy]; let s = 0; const z = [0, 0, 0]; for (let t = 0; t < 4; t++) { const e = q[t] * Math.min(1, g[P[t] + 3]); s += e; for (let i = 0; i < 3; i++) z[i] += g[P[t] + i] / Math.max(g[P[t] + 3], 1e-6) * e; } if (s > 0) for (let i = 0; i < 3; i++) f[j + i] = f[j + i] + (1 - k) * z[i] / s; f[j + 3] = 1; } }
  const o = new ImageData(w, h); for (let i = 0; i < w * h * 4; i++) o.data[i] = i % 4 === 3 ? 255 : lv[0][0][i]; const k = cv(w, h); cx(k).putImageData(o, 0, 0); return k;
}

onmessage = async e => {
  try {
    const t0 = performance.now(), s = await model(); say(.5, 'Дүрийг тасалж байна');
    const bm = await createImageBitmap(e.data.file), w = Math.min(W0, bm.width), h = Math.round(w * bm.height / bm.width), src = scaled(bm, w, h);
    const d = cx(scaled(bm, S, S)).getImageData(0, 0, S, S).data, f = new Float32Array(3 * S * S);
    for (let i = 0; i < S * S; i++) { f[i] = d[i * 4] / 255 - .5; f[i + S * S] = d[i * 4 + 1] / 255 - .5; f[i + 2 * S * S] = d[i * 4 + 2] / 255 - .5; }
    const r = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', f, [1, 3, S, S]) }), v = r[s.outputNames[0]].data; let lo = 9, hi = -9;
    for (let i = 0; i < v.length; i++) { if (v[i] < lo) lo = v[i]; if (v[i] > hi) hi = v[i]; }
    const mi = new ImageData(S, S); for (let i = 0; i < S * S; i++) { const a = Math.max(0, Math.min(255, ((v[i] - lo) / (hi - lo + 1e-6) * 255 - 14) * 1.12)); mi.data[i * 4] = mi.data[i * 4 + 1] = mi.data[i * 4 + 2] = a; mi.data[i * 4 + 3] = 255; }
    const mc = cv(S, S); cx(mc).putImageData(mi, 0, 0); say(.86, 'Өнгө, хүрээг тохируулж байна');
    const md = cx(scaled(mc, w, h)).getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); let cover = 0; for (let i = 0; i < w * h; i++) { m[i] = md[i * 4]; cover += m[i] > 128; } cover /= w * h;
    // бага хэмжээнд мөрийг олно
    const lw = 300, lh = Math.round(lw * h / w), ld = cx(scaled(mc, lw, lh)).getImageData(0, 0, lw, lh).data, lm = new Uint8Array(lw * lh); for (let i = 0; i < lw * lh; i++) lm[i] = ld[i * 4];
    const pw = 450, ph = Math.round(pw * h / w), pm = cx(scaled(mc, pw, ph)).getImageData(0, 0, pw, ph).data, pk = new Uint8Array(pw * ph); for (let i = 0; i < pw * ph; i++) pk[i] = pm[i * 4];
    const pl = plate(scaled(src, pw, ph), pk, pw, ph);
    // хүрээнээс гарах дүрийг сонгож, цэвэр тасалбар гаргана (lib/pop.js)
    const sd = cx(src).getImageData(0, 0, w, h).data, ok = cover > .04 && cover < .97, B = POP.build(sd, m, w, h, ok ? lm : lm.fill(0), lw, lh, w / h), { L, E, S: st, a, yL } = B;
    const put = (d, W, H) => { const c = cv(W, H); cx(c).putImageData(new ImageData(d, W, H), 0, 0); return c; }, tc = L ? put(st.d, w, st.h) : null;
    // хулгана дээгүүр явахад урагш гарах бүтэн дүр: мөрнөөс дээш зөвхөн сонгосон толгой, доош зөөлөн захтай
    let cc = null; if (L) { const d = new Uint8ClampedArray(w * (E + h) * 4), z = w * .05; for (let y = -E; y < h; y++) for (let x = 0; x < w; x++) { const o = ((y + E) * w + x) * 4; if (y < yL) { d[o] = st.d[o]; d[o + 1] = st.d[o + 1]; d[o + 2] = st.d[o + 2]; d[o + 3] = st.d[o + 3]; } else { const i = y * w + x; d[o] = sd[i * 4]; d[o + 1] = sd[i * 4 + 1]; d[o + 2] = sd[i * 4 + 2]; d[o + 3] = a[i] * 255 * Math.min(1, x / z, (w - 1 - x) / z, (h - y) / (h * .1)); } } cc = put(d, w, E + h); }
    // постер картнаасаа богино бол доод талыг нь өөрийнх нь өнгөөр үргэлжлүүлнэ
    const bt = [0, 0, 0], y0 = Math.round(h * .96); for (let y = y0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) bt[k] += sd[(y * w + x) * 4 + k]; const bh = '#' + bt.map(v => Math.round(v / ((h - y0) * w) * .8).toString(16).padStart(2, '0')).join('');
    const sm = scaled(src, 120, Math.round(120 * h / w)), col = colours(cx(sm).getImageData(0, 0, sm.width, sm.height).data, sm.width, sm.height);
    say(.95, 'Хадгалж байна');
    const hw = (c, W) => scaled(c, W, Math.round(W * c.height / c.width));
    const out = { v: 2, ar: +(w / h).toFixed(4), L: +L.toFixed(4), e: +B.e.toFixed(4), top: L ? +Math.min(...B.P.good.map(c => c.top)).toFixed(4) : 0, bt: bh, px: L ? [+(Math.min(...B.P.good.map(c => c.x0)) / lw).toFixed(3), +((Math.max(...B.P.good.map(c => c.x1)) + 1) / lw).toFixed(3)] : [0, 1], cover: +cover.toFixed(3), col, ms: Math.round(performance.now() - t0), p: await blob(src, .84), ps: await blob(hw(src, 440), .8), cs: L ? await blob(hw(cc, 440), .8) : null, t: L ? await blob(tc, .88) : null, ts: L ? await blob(hw(tc, 440), .86) : null, g: await blob(scaled(scaled(scaled(pl, 90, Math.round(90 * h / w)), 22, Math.round(22 * h / w)), 200, Math.round(200 * h / w)), .8) };
    postMessage({ done: out });
  } catch (x) { postMessage({ err: String(x && x.message || x) }); }
};
