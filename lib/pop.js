/* MBTV — хүрээнээс гарах дүрийг сонгох. Зөвхөн бүтэн, цэвэр тасарсан толгойг гаргана:
   захад тулж босоо зүсэгдсэн, оройгүй тайрагдсан, сүүмгэр дүр гарахгүй. Нэг ч цэвэр дүр байхгүй бол L=0 (хавтгай карт). */
(function (G) {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = (v, a, b) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  /* хамгийн том холбоот хэсгүүд, y < H мөрөнд */
  function comps(b, w, H) {
    const lab = new Int16Array(w * H).fill(-1), out = [];
    for (let i = 0; i < w * H; i++) {
      if (!b[i] || lab[i] >= 0) continue; const k = out.length, c = { k, n: 0, x0: w, x1: 0, y0: H, px: [] }, st = [i]; lab[i] = k;
      while (st.length) { const p = st.pop(), x = p % w, y = p / w | 0; c.n++; c.px.push(p); if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (x && b[p - 1] && lab[p - 1] < 0) { lab[p - 1] = k; st.push(p - 1); } if (x < w - 1 && b[p + 1] && lab[p + 1] < 0) { lab[p + 1] = k; st.push(p + 1); } if (y && b[p - w] && lab[p - w] < 0) { lab[p - w] = k; st.push(p - w); } if (y < H - 1 && b[p + w] && lab[p + w] < 0) { lab[p + w] = k; st.push(p + w); } }
      out.push(c);
    }
    return { lab, out };
  }
  /* зургийн дээд ирмэг дээрх огтлолууд: өргөн, хажуугийн налуугаар дутуу оройн өндрийг тооцно */
  function cuts(b, w, h) {
    const runs = []; let s = -1; const on = x => b[x] || b[x + w];
    for (let x = 0; x <= w; x++) { const v = x < w && on(x); if (v && s < 0) s = x; if (!v && s >= 0) { runs.push({ a: s, b: x - 1 }); s = -1; } }
    const D = Math.round(h * .035);
    runs.forEach(r => {
      const slope = dir => { let x = dir < 0 ? r.a : r.b, x0 = x, y = 1, ok = 0; for (; y <= D; y++) { let n = 0; while (x + dir >= 0 && x + dir < w && b[y * w + x + dir] && n < 6) { x += dir; n++; } if (n >= 6) break; ok = y; } return { s: ok > D * .45 ? Math.abs(x - x0) / ok : null, edge: x <= 1 || x >= w - 2 }; };
      const l = slope(-1), q = slope(1), v = [l.s, q.s].filter(z => z !== null); r.w = r.b - r.a + 1; r.s = v.length ? v.reduce((a, z) => a + z, 0) / v.length : 0; r.min = v.length ? Math.min(...v) : 0;
      r.cap = r.w / 2 * Math.tan(Math.atan2(1, Math.max(r.s, .001)) / 2);
    });
    return runs;
  }
  /* m: 0..255 маск (lw×lh), ar: зургийн харьцаа */
  function pick(m, w, h, ar, fa, lum) {
    const b = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) b[i] = m[i] >= 128 ? 1 : 0;
    const A = w * h, run = cuts(b, w, h); let best = { L: 0, score: 0 }; const log = [];
    for (let L = .05; L <= .2801; L += .01) {
      const H = Math.round(L * h), zn = (1 / (fa || .74)) / ((1 - L) / ar), z = clamp(zn, 1, 1.04); if (zn > 1.26) break; // zn: картыг дүүргэхэд хэрэгтэй томруулалт
      const mg = Math.max(2, Math.round(w * (.012 + (1 - 1 / z) / 2))), { lab, out } = comps(b, w, H), good = [], bad = [];
      for (const c of out) {
        if (c.n < A * .0012) continue; // жижиг толбо: зүгээр хасагдана
        let side = 0, hard = 0, wide = 0, lu = 0; const rows = new Uint8Array(H), rw = new Int32Array(H);
        for (const p of c.px) { const x = p % w, y = p / w | 0; if (x < mg || x >= w - mg) rows[y] = 1; if (m[p] > 225) hard++; if (lum) lu += lum[p]; rw[y]++; }
        for (const v of rows) side += v; for (const v of rw) if (v > wide) wide = v;
        const rs = run.filter(r => lab[r.a] === c.k || lab[r.a + w] === c.k), cap = rs.reduce((q, r) => Math.max(q, r.cap), 0) / h, cw = rs.reduce((q, r) => Math.max(q, r.w), 0) / w;
        const pop = L - c.y0 / h; let why = '';
        if (side > h * .008) why = 'side'; else if (cap > .042 || cw > .22) why = 'top'; else if (hard / c.n < .8) why = 'ghost'; else if (lum && lu / c.n < 34) why = 'dark'; else if (wide > w * .62) why = 'wide'; else if (pop < .02) why = 'low';
        (why ? bad : good).push({ k: c.k, n: c.n / A, pop, top: c.y0 / h - cap, cap, cw, rs, why, x0: c.x0, x1: c.x1 });
      }
      const g = good.reduce((q, c) => q + c.n * clamp(c.pop / .07, .3, 1), 0), r = bad.reduce((q, c) => q + (c.why === 'low' ? .2 : L > .075 ? 1.5 : .8) * c.n, 0), mp = Math.max(0, ...good.map(c => c.pop));
      const score = (g - r) * (1 - Math.max(0, L - .13) * 4) * (mp < .04 ? 0 : 1) * clamp(1.1 - (1 - z / zn) * 7, .12, 1) / Math.pow(L, .55); log.push([+L.toFixed(2), +score.toFixed(4), good.length, bad.map(c => c.why).join()]);
      if (g > .009 && r < g * .6 && score > best.score * 1.001) best = { L: H / h, score, good, bad, z };
    }
    if (best.L) { best.e = Math.max(0, ...best.good.map(c => c.cap)); if (best.e) best.e += 2 / h; }
    best.log = log; return best;
  }
  /* бүтэн хэмжээний тасалбар. d: RGBA (w×h), a0: маск 0..255 (w×h). Буцаах: {L,e,strip:{d,w,h}, cut:{d,w,h}} */
  function build(d, a0, w, h, lm, lw, lh, ar) {
    const lum = new Float32Array(lw * lh); for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) { const j = ((y + .5) * h / lh | 0) * w * 4 + ((x + .5) * w / lw | 0) * 4; lum[y * lw + x] = d[j] * .3 + d[j + 1] * .59 + d[j + 2] * .11; }
    const P = pick(lm, lw, lh, ar, 0, lum), L = P.L, a = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) a[i] = smooth(a0[i] / 255, .34, .86);
    const E = L ? Math.ceil(P.e * h) : 0, yL = Math.round(L * h), TL = Math.round(h * .07), keep = new Float32Array(w * (yL + TL));
    if (L) {
      const H = Math.round(L * lh), b = new Uint8Array(lw * lh); for (let i = 0; i < lw * lh; i++) b[i] = lm[i] >= 128 ? 1 : 0;
      const { lab } = comps(b, lw, H), ok = new Set(P.good.map(c => c.k)), K = new Float32Array(lw * H), R = 4;
      // зөвшөөрсөн дүр ба түүний ирмэгийн үс (R цэг), татгалзсан дүр рүү орохгүй
      for (let y = 0; y < H; y++) for (let x = 0; x < lw; x++) { const l = lab[y * lw + x]; if (l >= 0) { K[y * lw + x] = ok.has(l) ? 1 : 0; continue; } let q = 99, bd = 99; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= lw || Y >= H) continue; const t = lab[Y * lw + X], r = i * i + j * j; if (t < 0) continue; if (ok.has(t)) { if (r < q) q = r; } else if (r < bd) bd = r; } K[y * lw + x] = q <= R * R && q <= bd ? 1 : 0; }
      const col = new Float32Array(lw); for (let x = 0; x < lw; x++) for (let y = H - 2; y < H; y++) if (K[y * lw + x]) col[x] = 1;
      const at = (F, W, HH, u, v) => { u = clamp(u, 0, W - 1); v = clamp(v, 0, HH - 1); const x = u | 0, y = v | 0, X = Math.min(W - 1, x + 1), Y = Math.min(HH - 1, y + 1), p = u - x, q = v - y; return (F[y * W + x] * (1 - p) + F[y * W + X] * p) * (1 - q) + (F[Y * W + x] * (1 - p) + F[Y * W + X] * p) * q; };
      for (let y = 0; y < yL + TL; y++) for (let x = 0; x < w; x++) { const u = (x + .5) * lw / w - .5; keep[y * w + x] = y < yL ? at(K, lw, H, u, (y + .5) * lh / h - .5) : at(col, lw, 1, u, 0) * (1 - smooth((y - yL) / TL, .12, 1)); }
    }
    // ирмэгийн өнгийг дүрийн дотор талын өнгөөр цэвэрлэнэ (ард талын гэрэл, цагаан хүрээ үлдэхгүй)
    const Hs = yL + TL, F = L ? inner(d, a, w, Math.min(h, Hs + 12), Math.max(3, Math.round(w * .009))) : null;
    const S = L ? { w, h: E + Hs, d: new Uint8ClampedArray(w * (E + Hs) * 4) } : null;
    if (L) {
      for (let y = 0; y < Hs; y++) for (let x = 0; x < w; x++) { const i = y * w + x, j = i * 4, o = ((y + E) * w + x) * 4, q = a[i] * keep[i]; if (q < .004) continue; const t = a[i], f = F[j + 3] > .02 ? 1 - t : 0; for (let k = 0; k < 3; k++) S.d[o + k] = d[j + k] * (1 - f) + (f ? F[j + k] * f : 0); S.d[o + 3] = q * 255; }
      for (const c of P.good) for (const r of c.rs) crown(S, r.a * w / lw, (r.b + 1) * w / lw, r.cap * h / lh, E);
    }
    return { L, e: E / h, P, a, S, keep, yL, TL, E };
  }
  /* дутуу оройг үснийх нь өөрийнх нь утсаар дугуй болгож гүйцээнэ */
  function crown(S, x0, x1, cap, E) {
    const { d, w } = S, c = x1 - x0, xc = (x0 + x1) / 2; if (cap < 1) cap = 1; cap = Math.min(cap, E - 1); const R = (c * c / 4 + cap * cap) / (2 * cap), pad = 3;
    const rowA = (x, y) => { x = clamp(Math.round(x), 0, w - 1); return d[((y + E) * w + x) * 4 + 3]; };
    for (let t = 1; t <= Math.ceil(cap); t++) {
      const q = R - cap + t - .5, hw = Math.sqrt(Math.max(0, R * R - q * q)), k = hw / (c / 2), y = E - t; if (y < 0 || hw < .5) continue;
      for (let x = Math.floor(xc - hw - pad); x <= Math.ceil(xc + hw + pad); x++) {
        if (x < 0 || x >= w) continue; const n = Math.sin(x * .9) * 1.1 + Math.sin(x * .37 + 2) * 1.2, al = clamp(hw + n * .5 - Math.abs(x - xc) + .5, 0, 1); if (!al) continue;
        const sx = clamp(xc + (x - xc) / Math.max(k, .15), x0 + 1, x1 - 2), sy = Math.min(t * 1.15 + 1, S.h - E - 1), u = sx | 0, v = sy | 0, f = sx - u, g = sy - v, o = (y * w + x) * 4, sh = 1 - .22 * (t / cap);
        const p = [((v + E) * w + u) * 4, ((v + E) * w + Math.min(w - 1, u + 1)) * 4, ((v + 1 + E) * w + u) * 4, ((v + 1 + E) * w + Math.min(w - 1, u + 1)) * 4], W = [(1 - f) * (1 - g), f * (1 - g), (1 - f) * g, f * g]; let s = 0; const z = [0, 0, 0];
        for (let i = 0; i < 4; i++) { const e = W[i] * d[p[i] + 3]; s += e; for (let j = 0; j < 3; j++) z[j] += d[p[i] + j] * e; }
        if (s < 1) continue; for (let j = 0; j < 3; j++) d[o + j] = z[j] / s * sh; d[o + 3] = Math.max(d[o + 3], al * 255);
      }
    }
  }
  /* дүрийн дотор талын өнгийг гадагш тараана */
  function inner(d, a, w, h, r) {
    let f = new Float32Array(w * h * 4); for (let i = 0; i < w * h; i++) if (a[i] > .985) { f[i * 4] = d[i * 4]; f[i * 4 + 1] = d[i * 4 + 1]; f[i * 4 + 2] = d[i * 4 + 2]; f[i * 4 + 3] = 1; }
    const box = (f, dx) => { const g = new Float32Array(f.length), n = 2 * r + 1, U = dx ? w : h, V = dx ? h : w, su = dx ? 4 : w * 4, sv = dx ? w * 4 : 4; for (let v = 0; v < V; v++) { const s = [0, 0, 0, 0]; for (let u = -r; u < U; u++) { const p = u + r, q = u - r - 1; if (p < U) for (let k = 0; k < 4; k++) s[k] += f[v * sv + p * su + k]; if (q >= 0) for (let k = 0; k < 4; k++) s[k] -= f[v * sv + q * su + k]; if (u >= 0) for (let k = 0; k < 4; k++) g[v * sv + u * su + k] = s[k] / n; } } return g; };
    f = box(box(box(box(f, 1), 0), 1), 0); for (let i = 0; i < w * h; i++) { const s = f[i * 4 + 3]; if (s > .0005) { f[i * 4] /= s; f[i * 4 + 1] /= s; f[i * 4 + 2] /= s; f[i * 4 + 3] = 1; } else f[i * 4 + 3] = 0; }
    return f;
  }
  G.POP = { pick, build, comps, cuts, smooth };
})(typeof self !== 'undefined' ? self : globalThis);
