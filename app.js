/* MBTV — статик демо. Бодит хувилбарт: Supabase (нэвтрэлт, захиалга, RLS), QPay V2, SMS, Bunny Stream (хугацаатай токен). */
(() => {
  'use strict';
  let FILMS = window.KTV_FILMS;
  const CFG = window.KTV_CFG, TOP = CFG.top, HERO = CFG.hero, GENRES = CFG.genres;
  const X18 = false; // MBTV-д 18+ хэсэг байхгүй
  const PLANS = [
    { id: 'w', name: '7 хоног', days: 7, price: 7900, kind: 'vip', art: CFG.art[0] },
    { id: 'm', name: '1 сар', days: 30, price: 12900, kind: 'vip', art: CFG.art[1], best: true },
    { id: 'q', name: '3 сар', days: 90, price: 29900, kind: 'vip', art: CFG.art[2] },
    { id: 'y', name: '1 жил', days: 365, price: 79900, kind: 'vip', art: CFG.art[3] },
    { id: 'f', name: '1 сар', days: 30, price: 19900, kind: 'family', devices: 4, art: CFG.art[1] },
    { id: 'aw', name: '7 хоног', days: 7, price: 12900, kind: 'adult', art: 31 },
    { id: 'am', name: '30 хоног', days: 30, price: 29900, kind: 'adult', art: 34 }
  ].filter(p => X18 || p.kind !== 'adult');
  const BANKS = ['Хаан банк', 'Голомт', 'ХХБ', 'Төрийн банк', 'Хас банк', 'Капитрон', 'Богд банк', 'М банк', 'Ард апп', 'SocialPay', 'MonPay', 'Бусад'];
  let CFGS = {}, REV = 0, RTOP = null; const RENT_H = 48, PIN = 4, COOL = 60;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width:759px)');
  const mouse = matchMedia('(hover:hover) and (pointer:fine)');

  /* ---------- жинхэнэ горим: асаагүй бол доорх бүх зүйл демо хэвээр ---------- */
  const API = window.KTV_API || {};
  try { const f = /[?&]real=([01])/.exec(location.search); if (f) { if (f[1] === '1') localStorage.setItem('mb_real', '1'); else localStorage.removeItem('mb_real'); } } catch (e) {}
  const REAL = !!API.url && (API.on || (() => { try { return localStorage.getItem('mb_real') === '1'; } catch (e) { return false; } })());

  /* ---------- хадгалалт ---------- */
  const mem = {}, PFX = REAL ? 'mb_' : 'ktv_', K = k => (k === 'th' ? 'ktv_' : PFX) + k;
  const S = {
    get(k, d) { try { const v = localStorage.getItem(K(k)); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { try { localStorage.setItem(K(k), JSON.stringify(v)); } catch (e) { mem[k] = v; } },
    del(k) { try { localStorage.removeItem(K(k)); } catch (e) { delete mem[k]; } }
  };
  /* киноны жагсаалт солигдсон тул хуучин демо захиалга, тохиргоог нэг удаа цэвэрлэнэ (өөрөө нэмсэн кино IndexedDB-д үлдэнэ) */
  if (S.get('dv', 0) !== 3) { ['orders', 'over', 'prog', 'rent', 'save', 'want', 'notices', 'promoSeen'].forEach(S.del); S.set('dv', 3); }
  const over = () => Object.assign({ films: {}, plans: {}, maint: false }, REAL ? {} : S.get('over', {}));
  /* жинхэнэ горимд киноны жагсаалт, үнэ, тохиргоо серверээс. Зураг нь сайтын өөрийн файлаас, шинэ киных серверээс */
  const applyCat = c => {
    if (!c || !c.films) return; const base = {}; window.KTV_FILMS.forEach(m => { base[m.id] = m; }); CFGS = c.cfg || {}; REV = c.rev; RTOP = c.top || null;
    FILMS = c.films.map(f => { const b = base[f.id], m = f.m || {}; if (!b && !m.img) return null; const o = Object.assign({}, b || { L: 0, e: 0, top: 0, px: [0, 1], ar: .75, d: '', s: '', g: '' }, m, { id: f.id, n: f.n, p: f.p, x: f.x ? 1 : 0, off: f.off ? 1 : 0, soon: f.soon ? 1 : 0, nw: f.nw, v: f.v || 0 }); if (f.tg) o.tg = f.tg; ['g', 'd', 's', 'hero'].forEach(k => { if (f[k] !== undefined) o[k] = f[k]; }); if (o.x) { o.g = '18+'; o.hero = 0; } return o; }).filter(Boolean);
    PLANS.forEach(p => { if (c.plans && c.plans[p.id]) p.price = c.plans[p.id].price; });
  };
  let got = !REAL; if (REAL) { FILMS = []; const c = S.get('cat', null); if (c && c.films) { got = true; applyCat(c); } }
  const setOver = fn => { const o = over(); fn(o); S.set('over', o); };
  const all = () => { const o = over().films; return FILMS.filter(m => X18 || !m.x).map(m => Object.assign({}, m, o[m.id] || {})); };
  const film = id => all().find(m => m.id === +id);
  const shown = () => all().filter(m => !m.off);
  const normal = () => shown().filter(m => !m.x && !m.soon);
  const adults = () => shown().filter(m => m.x && !m.soon);
  const soons = () => shown().filter(m => m.soon && !m.x);
  const topTen = () => (RTOP || TOP).map(film).filter(m => m && !m.off && !m.x && !m.soon);
  const newest = () => normal().sort((a, b) => b.id - a.id);
  const heroes = () => { const own = normal().filter(m => m.own && m.hero).sort((a, b) => b.id - a.id), l = HERO.map(film).filter(m => m && !m.off && !m.x && m.hero), ex = normal().filter(m => !m.own && m.hero && !HERO.includes(m.id)); const h = [...own, ...l, ...ex].slice(0, 6); return h.length ? h : (newest().length ? newest() : soons()).slice(0, 6); };
  /* сайт дээр өөрийн кино цөөн эсвэл ороогүй үед брэндийн постер орлоно */
  const NIL = [['#3d0b2a', '#ff8fbf'], ['#062a3b', '#5cc4e0'], ['#2f1703', '#efa94f'], ['#20124d', '#ab92ff'], ['#1b0407', '#ff4654'], ['#21040f', '#ff3f7f']].map((c, i) => ({ id: 0, nil: i + 1, n: 'MBTV', g: '', d: '', p: 0, s: '', L: 0, e: 0, top: 0, px: [0, 1], ar: .74, room: c[0], lit: c[1], bt: c[0], x: i > 3 ? 1 : 0 }));
  const pic = (id, x) => { const m = film(id); if (m && !m.off && !m.x === !x) return m; const l = x ? adults() : heroes(); return l.length ? l[id % l.length] : NIL[x ? 4 : 0]; };
  const five = () => { const t = topTen(); return (t.length > 4 ? t : newest()).slice(0, 5); };
  const plans = () => { const o = over().plans; return PLANS.map(p => Object.assign({}, p, o[p.id] || {})); };
  const plan = id => plans().find(p => p.id === id);
  const minVip = () => Math.min(...plans().filter(p => p.kind === 'vip').map(p => p.price));

  const HEROES = ['Тэрбумтан', 'Хаан, хатан', 'Мафи', 'Цэрэг, командлагч', 'Хүчирхэг эмэгтэй', 'Хүүхэд, ихрүүд', 'Ээж', 'Эмч', 'Мангас, ид шид'], STORIES = ['Нууц төрх', 'Олон жилийн нууц', 'Өшөө авалт', 'Урвалт', 'Гэрлэлт', 'Хориотой хайр', 'Дахин боломж', 'Санамсаргүй учрал'];
  const tags = m => m.tg || [];
  /* таны үзсэн, хадгалсан, авсан киноны төрөл, түүхтэй төстэйг эхэнд гаргана */
  const taste = () => { const w = {}, add = (m, k) => { if (!m || m.x) return; [m.g, ...tags(m)].forEach(t => { w[t] = (w[t] || 0) + k; }); }; Object.keys(S.get('prog', {})).forEach(i => add(film(i), 2)); Object.keys(S.get('rent', {})).forEach(i => add(film(i), 3)); S.get('save', []).forEach(i => add(film(i), 2)); S.get('looked', []).forEach(i => add(film(i), 1)); return w; };
  const near = (m, x) => (x.g === m.g ? 2 : 0) + tags(m).filter(t => tags(x).includes(t)).length * 3;
  const forYou = () => { const w = taste(); if (Object.keys(w).length < 2) return []; const had = new Set([...Object.keys(S.get('prog', {})), ...Object.keys(S.get('rent', {}))].map(Number)); return normal().filter(m => !had.has(m.id)).map(m => [m, [m.g, ...tags(m)].reduce((s, t) => s + (w[t] || 0), 0)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1] || b[0].id - a[0].id).slice(0, 10).map(x => x[0]); };
  const many = n => n >= 1000 ? (n / 1000).toFixed(n < 10000 ? 1 : 0).replace('.0', '') + ' мянган' : String(n);

  /* ---------- туслах ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const on = (s, ev, fn, r) => (typeof s === 'string' ? $$(s, r) : [s]).forEach(el => el && el.addEventListener(ev, e => fn(e, el)));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => Number(n).toLocaleString('en-US') + '₮';
  const T = m => m.n;
  const user = () => S.get('user', null);
  const ageOk = () => S.get('age', false) === true;
  const uid = () => Math.random().toString(16).slice(2, 8).toUpperCase();
  const z2 = n => String(n).padStart(2, '0');
  const dt = (ts, t) => { const d = new Date(ts); return d.getFullYear() + '.' + z2(d.getMonth() + 1) + '.' + z2(d.getDate()) + (t ? ' ' + z2(d.getHours()) + ':' + z2(d.getMinutes()) : ''); };
  const left = ms => { if (ms <= 0) return '0:00:00'; const s = Math.floor(ms / 1000), h = Math.floor(s / 3600); return h >= 72 ? Math.ceil(h / 24) + ' хоног' : h + ':' + z2(Math.floor(s % 3600 / 60)) + ':' + z2(s % 60); };
  const cd = until => `<span class="cd n" data-until="${until}">${left(until - Date.now())}</span>`;
  const access = m => {
    const n = Date.now(), r = S.get('rent', {}), p = S.get('plans', {}), k = m.x ? 'adult' : 'vip';
    return r[m.id] > n ? { type: 'rent', until: r[m.id] } : p[k] > n ? { type: k, until: p[k] } : REAL && (user() || {}).admin ? { type: 'admin', until: n + 864e5 * 365 } : null;
  };
  const prog = m => { const p = S.get('prog', {})[m.id]; return p && p.d ? Math.min(100, Math.round(p.t / p.d * 100)) : 0; };
  const saved = id => S.get('save', []).includes(id);
  /* өнгө: hex ↔ hsl, товчны уусгалтын хоёр дахь өнгө, гэрэлтэй горимын цайвар өрөө */
  const hsl = x => { const n = parseInt(x.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, a = Math.max(r, g, b), i = Math.min(r, g, b), d = a - i, l = (a + i) / 2; return [d ? (a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const hex = (h, s, l) => { h = (h + 360) % 360; const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  const turn = h => h < 20 ? 36 : h < 75 ? -50 : h < 120 ? -40 : h < 170 ? -72 : h < 200 ? 44 : h < 300 ? 54 : h < 345 ? 52 : 38;
  const mix = x => { const [h, s, l] = hsl(x); return hex(h + turn(h), Math.min(1, s * 1.02), Math.min(.8, l + .01)); };
  const lum = x => { const n = parseInt(x.slice(1), 16), f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); };
  const deep = (h, s, l, c) => { let x; do { x = hex(h, s, l); l -= .02; } while (1.05 / (lum(x) + .05) < c && l > .1); return x; };
  let TH = S.get('th', 'dark'), curL = null;
  const pal = (m, L) => { if (!L) return { room: m.room, lit: m.lit, b1: m.lit, b2: mix(m.lit) }; const [h] = hsl(m.room), a = deep(h, .74, .5, 5.2); return { room: hex(h, .7, .935), lit: a, b1: a, b2: deep(h + (h < 75 ? -34 : h < 170 ? 32 : h < 215 ? 38 : h < 290 ? 44 : -44), .78, .52, 4.6) }; };
  const fr = m => `--fr:${m.room};--fra:${m.room}b8;--fl:${m.lit};--fl2:${mix(m.lit)}`;
  /* зургийн зам: демо кино файлаас, эзний оруулсан кино энэ хөтчийн сангаас */
  const URLS = {};
  const src = (m, k) => m.nil ? `a/nil${m.nil}.webp` : m.img ? m.img + k + '.webp' : m.own ? (URLS[m.id] || {})[k] || '' : `a/${m.id}${k}.webp`;
  const go = h => { if (location.hash === h) render(); else location.hash = h; };
  /* ---------- сервер ---------- */
  const NET = 'Интернэт холболтоо шалгаад дахин оролдоно уу.';
  const rpc = async (fn, a) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 45000);
    try {
      const x = await fetch(API.url + '/rest/v1/rpc/mbtv_' + fn, { method: 'POST', headers: { apikey: API.key, 'Content-Type': 'application/json' }, body: JSON.stringify(a || {}), signal: c.signal });
      if (!x.ok) return { error: x.status >= 500 || x.status === 404 ? 'Сервер түр хариу өгөхгүй байна. Дахин оролдоно уу.' : NET };
      const j = x.status === 204 ? {} : (await x.json()) || {}; if (j.error === 'auth') { leave(); return { error: 'Дахин нэвтэрнэ үү.', auth: true }; } return j;
    } catch (e) { return { error: NET }; } finally { clearTimeout(t); }
  };
  const ck = () => { try { return (/(?:^|; )mb_t=([a-f0-9]{64})/.exec(document.cookie) || [])[1] || ''; } catch (e) { return ''; } };
  const setTok = t => { if (t) S.set('tok', t); else S.del('tok'); try { document.cookie = 'mb_t=' + (t || '') + '; path=/; max-age=' + (t ? 34560000 : 0) + '; samesite=lax' + (location.protocol === 'https:' ? '; secure' : ''); } catch (e) {} };
  const tok = () => S.get('tok', ''), PAYS = {};
  if (REAL && !tok() && ck()) S.set('tok', ck());
  /* нэг утас Фэйсбүүк, Chrome, Safari-аас орсон ч нэг төхөөрөмж гэж тооцогдоно */
  const UA = navigator.userAgent || '';
  const FP = (() => { const os = ((UA.match(/\(([^)]+)\)/) || [])[1] || '').replace(/;\s*wv\b/, '').replace(/\s*Build\/.*$/, ''); let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} const q = [os, screen.width, screen.height, window.devicePixelRatio, tz, (navigator.language || '').slice(0, 2), navigator.hardwareConcurrency || '', navigator.maxTouchPoints || ''].join('|'); let a = 0x811c9dc5, b = 0x01000193; for (let i = 0; i < q.length; i++) { const c = q.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b ^ c, 2246822507) >>> 0; } return 'fp-' + a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0'); })();
  const DEV = { _fp: FP, _label: (/iPhone/.test(UA) ? 'iPhone' : /iPad/.test(UA) ? 'iPad' : /Android/.test(UA) ? 'Android' : /Windows/.test(UA) ? 'Windows' : /Mac OS X/.test(UA) ? 'Mac' : 'Төхөөрөмж') + ', ' + (/FBAN|FBAV|Messenger/.test(UA) ? 'Facebook' : /Edg\//.test(UA) ? 'Edge' : /CriOS|Chrome\//.test(UA) ? 'Chrome' : /FxiOS|Firefox\//.test(UA) ? 'Firefox' : /Safari\//.test(UA) ? 'Safari' : 'хөтөч') };
  const conv = o => Object.assign({}, o, { ref: o.kind === 'rent' ? +o.ref : o.ref, method: 'qpay', uid: (S.get('user', {}) || {}).id });
  const leave = () => { setTok(''); ['user', 'rent', 'plans', 'orders', 'notices', 'dev', 'gw', 'save', 'remind', 'prog', 'looked', 'maxd', 'fam'].forEach(S.del); };
  const take = me => { if (!me) return; S.set('user', me.user); S.set('rent', me.rent); S.set('plans', me.plans); S.set('orders', me.orders.map(conv)); S.set('notices', me.notices); S.set('dev', me.devices); S.set('maxd', me.max || 2); S.set('fam', me.fam || 0); S.set('gw', me.gift || 0); FULL = me.full || null; if (me.saves) S.set('save', me.saves); if (me.remind) S.set('remind', me.remind); if (me.prog) { const p = S.get('prog', {}); Object.keys(me.prog).forEach(i => { if (!p[i] || p[i].t < me.prog[i].t) p[i] = me.prog[i]; }); S.set('prog', p); } };
  let FULL = null;
  /* нэвтрэхээс өмнө хадгалсан кинонууд бүртгэлд нь нэмэгдэнэ */
  const join = me => { const l = S.get('save', []).filter(i => !(me.saves || []).includes(i)).slice(0, 20); take(me); if (l.length) { S.set('save', [...l, ...S.get('save', [])]); l.forEach(i => rpc('save', { _token: tok(), _film: i, _on: true })); } };
  let syncAt = 0;
  /* серверээс эрх, захиалгаа шинэчилнэ. Апп-аас буцаж ирэхэд ч ажиллана */
  const sync = async force => {
    if (!REAL || !tok() || (!force && Date.now() - syncAt < 2e4)) return; syncAt = Date.now();
    const sig = () => JSON.stringify(['rent', 'plans', 'notices', 'user'].map(k => S.get(k, null)).concat(S.get('orders', []).map(o => o.code + o.status))), a = sig(), m = await rpc('me', { _token: tok() });
    if (m.auth) return render(); if (m.error) return; take(m); head(); if (FULL) full(); if (sig() !== a && !dlg.open && !/^\/(watch|login)/.test(parse().p)) render();
  };
  /* төхөөрөмжийн хязгаар (VIP 2, гэр бүл 4): алийг нь гаргахаа хэрэглэгч өөрөө сонгоно */
  const isFam = () => S.get('fam', 0) > Date.now(), maxd = () => REAL ? S.get('maxd', CFGS.devices || 2) : isFam() ? 4 : 2;
  function full() {
    if (!FULL || !FULL.length || ($('#fdl') && dlg.open)) return; const l = FULL;
    openDlg(`<div id="fdl"><h3 id="dlgT">Нэг бүртгэлээр ${maxd()} төхөөрөмжөөс үзнэ</h3><p style="margin-top:8px">Аль төхөөрөмжийг гаргах вэ?</p><ul class="ls">${l.map(d => `<li style="grid-template-columns:minmax(0,1fr) auto"><div><b>${esc(d.label)}</b><small class="n">Сүүлд ${dt(d.seen, true)}</small></div><button class="b sm" type="button" data-kick="${esc(d.id)}">Гаргах</button></li>`).join('')}</ul>${isFam() || !plan('f') ? '' : `<p class="nt">Хэн нэгнийг гаргахгүй зэрэг үзэх бол <a class="lk" href="#/packages?b=fam" data-close>Гэр бүл багц</a>, ${plan('f').devices} төхөөрөмж.</p>`}</div>`);
    on('[data-kick]', 'click', async (e, b) => { b.disabled = true; const x = await rpc('drop', { _token: tok(), _id: b.dataset.kick }); if (x.error) { b.disabled = false; return toast(x.error); } FULL = null; closeDlg(); take(x); if (FULL) return full(); toast('Энэ төхөөрөмж нэмэгдлээ'); render(); });
  }
  const weak = p => /^(\d)\1+$/.test(p) || '01234567890'.includes(p) || '9876543210'.includes(p) || ['1212', '2580', '1122', '6969'].includes(p);
  const inApp = () => /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|Line\//i.test(navigator.userAgent || '');
  let toastT;
  const toast = t => { $$('.ts').forEach(e => e.remove()); const el = document.createElement('div'); el.className = 'ts'; el.setAttribute('role', 'status'); el.textContent = t; (dlg.open ? dlg : document.body).appendChild(el); clearTimeout(toastT); toastT = setTimeout(() => el.remove(), 2800); };
  const copy = (t, msg) => navigator.clipboard ? navigator.clipboard.writeText(t).then(() => toast(msg), () => toast(t)) : toast(t);

  const sv = (d, f) => `<svg viewBox="0 0 24 24" fill="${f ? 'currentColor' : 'none'}" ${f ? '' : 'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${d}</svg>`;
  const I = {
    play: sv('<path d="M6.5 4.4v15.2a1 1 0 0 0 1.5.87l13-7.6a1 1 0 0 0 0-1.74L8 3.53a1 1 0 0 0-1.5.87Z"/>', 1),
    film: sv('<rect x="2.5" y="4.5" width="19" height="15" rx="5"/><path d="m10.5 9.5 4 2.5-4 2.5Z" fill="currentColor"/>'),
    save: sv('<path d="M6 4.8C6 3.8 6.8 3 7.8 3h8.4c1 0 1.8.8 1.8 1.8V21l-6-4.4L6 21Z"/>'),
    saved: sv('<path d="M6 4.8C6 3.8 6.8 3 7.8 3h8.4c1 0 1.8.8 1.8 1.8V21l-6-4.4L6 21Z"/>', 1),
    share: sv('<path d="M4 13v5.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V13M16 7l-4-4-4 4M12 3v12"/>'),
    x: sv('<path d="M6 6l12 12M18 6 6 18"/>'),
    fs: sv('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    back: sv('<path d="m14.5 5-7 7 7 7"/>'),
    crown: sv('<path d="M3.2 7.6c0-.8.9-1.2 1.5-.7l3.7 3 2.8-4.7a.9.9 0 0 1 1.6 0l2.8 4.7 3.7-3c.6-.5 1.500-.1 1.5.7l-1.3 9.5c-.1.7-.6 1.1-1.3 1.1H5.8c-.7 0-1.2-.4-1.3-1.1Z"/>', 1),
    add: sv('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M12 8.5v7M8.5 12h7"/>'),
    gift: sv('<path d="M4 11.5h16V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM3 7.500h18v4H3ZM12 7.500V21M12 7.500C9 7.500 7 6.400 7 4.800 7 3.700 7.900 3 9 3c1.800 0 3 2 3 4.500ZM12 7.500c3 0 5-1.100 5-2.700C17 3.700 16.100 3 15 3c-1.800 0-3 2-3 4.500Z"/>'),
    dice: sv('<path d="M4.500 7.200c0-1.800.9-2.700 2.700-2.700h9.600c1.800 0 2.700.9 2.700 2.700v7.100c0 1.800-.9 2.700-2.700 2.700H7.200c-1.800 0-2.700-.9-2.700-2.700ZM9 21h6M9.500 8.600c.4-1 1.300-1.600 2.500-1.600 1.500 0 2.500.8 2.500 2 0 1.700-2.400 1.700-2.400 3.200M12 14.400v.1"/>'),
    bulb: sv('<path d="M9 18h6M10 21h4M8.5 15.2A6.5 6.5 0 1 1 15.5 15.2c-.5.4-.5.8-.5 1.3H9c0-.5 0-.9-.5-1.3Z"/>')
  };
  /* ---------- өрөөний гэрэл ---------- */
  const root = document.documentElement;
  /* өрөөг тухайн киноны өнгөөр будна. 18+ ба үзэх хуудас гэрэлтэй горимд ч харанхуй */
  function light(m, dark) {
    if (!m) return; curL = [m, dark]; const L = TH === 'light' && !m.x && !dark, p = pal(m, L);
    root.dataset.th = L ? 'light' : 'dark'; root.dataset.t = TH;
    ['room', 'lit', 'b1', 'b2'].forEach(k => root.style.setProperty('--' + k, p[k]));
    const tc = $('meta[name=theme-color]'); if (tc) tc.content = p.room;
  }
  const VT = () => document.startViewTransition && !reduce && !document.hidden;
  function setTheme(b) {
    TH = TH === 'light' ? 'dark' : 'light'; S.set('th', TH); $$('.th').forEach(e => e.setAttribute('aria-label', TH === 'light' ? 'Харанхуй горим' : 'Гэрэлтэй горим'));
    const run = () => curL ? light(...curL) : (root.dataset.t = TH); let ran = false; const once = () => { if (!ran) { ran = true; run(); } }; if (!VT()) return run();
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('thx', 'ntr'); const t = document.startViewTransition(once); setTimeout(once, 350);
    t.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 620, easing: 'cubic-bezier(.35,.6,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    t.finished.finally(() => root.classList.remove('thx', 'ntr'));
  }
  const LD = c => `<span class="ld${c ? ' ' + c : ''}" role="img" aria-label="Ачаалж байна">${$('.hd .lgi').outerHTML.replace('class="lgi"', '')}</span>`;

  /* ---------- том дэлгэц: нэг постероос угсарна ---------- */
  /* хүрээний мөр: толгой хэт өндөр гарч цэс, дээд мөрийг дарахгүй байхаар барина (k = гарах хэмжээний дээд хязгаар) */
  const lineOf = (m, k) => m.L ? +Math.max(.02, Math.min(m.L, (m.top || 0) + k)).toFixed(4) : 0;
  function stage(m, i, body, tag) {
    const lz = i ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"', h = tag || 'h2';
    return `<div class="st${i ? '' : ' on'}" data-id="${m.id}" aria-hidden="${!!i}" style="${fr(m)};--L:${m.L};--Y:${lineOf(m, .088)};--E:${m.e || 0};--ar:${m.ar}">
      <div class="st-gl"></div><div class="st-sc"><img class="st-bg" src="${src(m, 'g')}" alt="" ${lz}><img class="st-po" src="${src(m, 'p')}" alt="" ${lz}><div class="st-sh"></div></div>
      ${m.L ? `<img class="st-pp" src="${src(m, 't')}" alt="" ${lz}>` : ''}<div class="st-tx"><${h}>${esc(T(m))}</${h}>${body}</div></div>`;
  }
  const meta = m => `<div class="mt"><span>${esc(m.g)}</span>${m.d ? `<span class="n">${esc(m.d)}</span>` : ''}${m.soon ? '<span>Удахгүй гарна</span>' : `<span class="n">${money(m.p)}, ${RENT_H} цаг</span>`}</div>`;

  /* ---------- 3D постер ---------- */
  function screen(m, o) {
    o = o || {}; const fa = o.fa || .74, need = 1 / fa, Y = lineOf(m, o.z ? .088 : .145), vis = (1 - Y) / m.ar, gap = !o.z && need / vis > 1.042, z = o.z || Math.min(1.04, Math.max(1, need / vis)).toFixed(3);
    const pr = o.prog ? prog(m) : 0, up = !o.z && !m.L && vis > need ? Math.min(.13, vis / need - 1) : 0; // хавтгай постерыг тайрахгүй, хүрээг нь дээш сунгаж бүтнээр харуулна
    return `<span class="pb${gap ? ' gp' : ''}" data-id="${m.id}"${o.at || ''} style="${fr(m)};--L:${m.L};--Y:${Y};--E:${m.e || 0};--ar:${m.ar};--z:${z}${m.bt ? ';--bt:' + m.bt : ''}${up ? ';--up:' + up.toFixed(4) : ''}"><span class="t3"><span class="sc"><img class="im" src="${src(m, 'ps')}" alt="" loading="lazy" decoding="async"></span>${m.L ? `<img class="po" src="${src(m, 'ts')}" alt="" loading="lazy" decoding="async">` : ''}${o.in || ''}${pr ? `<span class="pr"><i style="width:${pr}%"></i></span>` : ''}</span></span>`;
  }
  const card = (m, o) => `<a class="pc" href="#/${o && o.prog && access(m) ? 'watch' : 'm'}/${m.id}">${screen(m, o)}<span class="nm">${esc(T(m))}</span><span class="ln"><span>${o && o.prog ? prog(m) + '% үзсэн' : m.nw && !(o && o.nn) ? '<b class="nwb">Шинэ</b> ' + esc(m.g) : esc(m.g)}</span><span class="n">${o && o.prog ? '' : m.soon ? 'Удахгүй' : access(m) ? 'Нээлттэй' : money(m.p)}</span></span></a>`;
  const row = (list, o) => `<div class="rw">${list.map(m => card(m, o)).join('')}</div>`;
  /* хулгана дээгүүр явахад постер эргэж, дүр урагш гарна */
  function tilt(e) {
    const pb = e.target.closest && e.target.closest('.pc .pb,.rm .pb,.pv .pb,.sol .pb,.cf .pb[data-o="0"],.pvw .pb,.pic .pb'); 
    $$('.pb.go3').forEach(x => { if (x !== pb) x.classList.remove('go3'); }); if (!pb) return;
    const r = pb.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    pb.style.setProperty('--ry', (x * 17).toFixed(1) + 'deg'); pb.style.setProperty('--rx', (-y * 12).toFixed(1) + 'deg');
    if (!pb.classList.contains('go3')) { pb.classList.add('go3'); const m = film(pb.dataset.id); if (m && m.L && !$('.dp', pb)) { const d = document.createElement('span'); d.className = 'dp'; const im = new Image(); im.className = 'im'; im.alt = ''; im.onload = () => d.classList.add('rdy'); im.src = src(m, 'cs'); d.append(im); $(".t3", pb).insertBefore(d, $('.po', pb).nextSibling); } }
  }
  if (mouse.matches && !reduce) document.addEventListener('pointermove', tilt, { passive: true });

  /* ---------- багц ---------- */
  function pack(p, i, n, art) {
    const m = art[i % art.length], k = n > 2 ? [.7, .8, .9, 1][i] : [.86, 1][i], h = n > 2 ? [300, 356, 420, 492][i] : [360, 430][i];
    return `<button type="button" class="pk" data-plan="${p.id}" style="${fr(m)};--pw:${k * 100}%;--ph:${h}px;--pf:${n > 2 ? [1, 1.12, 1.26, 1.42][i] : [1, 1.25][i]}">
      <span class="fr"></span>${screen(m, { plain: true, z: n > 2 ? (phone.matches ? 1.06 : 1.34) : (phone.matches ? 1.06 : 1) })}
      <span class="tx">${p.best ? '<span class="tg">Санал болгох</span>' : ''}<span class="d h">${esc(p.name)}</span><span class="pz n">${money(p.price)}</span><span class="pd n">өдөрт ${money(Math.round(p.price / p.days))}</span></span></button>`;
  }
  const artFor = kind => { const every = kind === 'vip' ? newest() : ageOk() ? adults() : [], l = every.filter(m => m.L), own = l.filter(m => m.own && m.px && m.px[0] > .1 && m.px[1] < .9).sort((a, b) => b.id - a.id), pick = PLANS.filter(p => p.kind === kind).map(p => film(p.art)).filter(m => m && !m.off && (kind === 'vip' || ageOk())); const u = own.length >= 4 ? own : [...new Map([...pick, ...l, ...every].map(m => [m.id, m])).values()]; return [...u, ...(kind === 'vip' ? NIL.slice(0, Math.max(0, 4 - u.length)) : NIL.slice(4))]; };
  const packs = kind => { const l = plans().filter(p => p.kind === kind), a = artFor(kind); return a.length ? `<div class="pks">${l.map((p, i) => pack(p, i, l.length, a)).join('')}</div>` : ''; };
  const single = `<div class="one"><p>Ганц кино үзэх бол багц хэрэггүй. Кино бүр өөрийн үнэтэй, ${RENT_H} цаг нээлттэй.</p><a class="b s" href="#/movies">Кино сонгох</a></div>`;

  /* ---------- нүүр ---------- */
  const cta = m => { if (m.soon) return `<a class="b" href="#/m/${m.id}">Сануулга авах</a>`; const a = access(m); return a ? `<a class="b" href="#/watch/${m.id}">${I.play}${prog(m) ? 'Үргэлжлүүлэх' : 'Үзэх'}</a>` : `<a class="b" href="#/m/${m.id}">${I.play}Үзэх</a>`; };
  const trail = m => REAL || m.id >= 100 ? '' : `<button class="b s" type="button" data-trailer="${m.id}">${I.film}Трейлер</button>`;
  /* багц ба 18+ хэсэг: нүүр хуудасны доод хэсэг. Зар руу ордог /promo хуудсанд 18+ гарахгүй */
  const famBox = () => {
    const p = plan('f'), v = plan('m'); if (!p) return ''; const l = [...newest(), ...NIL.filter(m => !m.x)], im = (i, k) => `<img src="${src(l[i % l.length], k)}" alt="" loading="lazy" decoding="async">`;
    return `<section class="fam" id="fam" style="${fr(l[0])}"><div class="w"><div class="tx"><h2>Гэр бүл багц</h2><p class="sub">Нэг бүртгэлээр ${p.devices} төхөөрөмж дээр зэрэг үзнэ. Ээж, аав зурагтаар, хүүхдүүд утсаараа.</p><p class="fpz"><b class="n">${money(p.price)}</b><span>1 сар, бүх кино</span></p><div class="go"><button class="b" type="button" data-plan="f">Гэр бүл багц авах</button></div>${v ? `<p class="nt">VIP 1 сар ${money(v.price)}, 2 төхөөрөмж.</p>` : ''}</div>
      <div class="fmd" aria-hidden="true"><span class="d tv">${im(0, 'p')}</span><span class="d pad">${im(1, 'ps')}</span><span class="d ph">${im(2, 'ps')}</span><span class="d ph b2">${im(3, 'ps')}</span></div></div></section>`;
  };
  const tail = promo => `<section class="w sec" id="bagts"><h2>Нэг багцаар бүх кино</h2><p class="sub">QPay-ээр төлмөгц шууд нээгдэнэ. 2 төхөөрөмж дээр зэрэг үзнэ.</p>${packs('vip')}${single}</section>
    ${famBox()}
    ${promo || !X18 ? '' : `<section class="dr"><div class="w"><div class="tx"><h2>18+ кино тусдаа</h2><p class="sub">Насанд хүрэгчдийн кино нүүр хуудас, хайлтад гарахгүй. Тусдаа багцтай, насаа баталгаажуулж байж орно.</p><ul class="xp">${plans().filter(p => p.kind === 'adult').map(p => `<li><span>${esc(p.name)}</span><b class="n">${money(p.price)}</b></li>`).join('')}</ul><div class="go"><a class="b x18" href="#/18">18+ хэсэгт орох</a><a class="b s" href="#/packages?b=18">18+ багц авах</a></div></div>
      <a class="dw" href="#/18" tabindex="-1" aria-hidden="true"><span class="lt"></span><span class="bx1"><img src="a/door.webp" alt="" loading="lazy"></span><span class="pn"></span></a></div></section>`}`;
  function home(promo) {
    const hs = heroes(), cont = user() ? shown().filter(m => access(m) && prog(m) && (!m.x || ageOk())) : [];
    const top = topTen(), t0 = top[0], nw = newest(), fy = forYou(), sn = soons();
    if (!hs.length) return `<section class="w ok"><div><h1 class="h" style="font-size:clamp(40px,6vw,88px)">Кинонууд удахгүй</h1><p class="sub">Эхний кинонуудыг оруулж байна. Мэдэгдлээ асаавал кино орох мөчид утсанд тань ирнэ.</p><div class="go"><button class="b" type="button" id="py">Мэдэгдэл авах</button></div></div><div style="width:min(100%,380px)">${screen(NIL[0], { plain: true })}</div></section>${tail(promo)}`;
    const rooms = GENRES.map(g => { const l = nw.filter(m => m.g === g); return [g, l.find(m => m.own && m.L) || (CFG.rooms[g] && l.find(m => m.id === CFG.rooms[g])) || l.find(m => m.L) || l[0], l.length]; })  .filter(r => r[2]).sort((a, b) => b[2] - a[2]).slice(0, 6);
    const hero = phone.matches
      ? `<div class="cf" id="cf" aria-roledescription="carousel">${hs.map(m => screen(m, { plain: true })).join('')}</div><div class="cfi" id="cfi" aria-live="polite"></div><div class="dots" id="ch">${hs.map((m, i) => `<button type="button" data-i="${i}" aria-label="${esc(T(m))}"><i></i></button>`).join('')}</div>`
      : `<div class="tv" id="tv">${hs.map((m, i) => stage(m, i, `${meta(m)}${m.s ? `<p>${esc(m.s)}</p>` : ''}<div class="go">${cta(m)}${trail(m)}</div>`)).join('')}</div>
      <div class="ch" id="ch" role="group" aria-label="Онцлох кинонууд">${hs.map((m, i) => `<button type="button" data-i="${i}" ${i ? '' : 'aria-current="true"'} aria-label="${esc(T(m))}"><span class="im"><img src="${src(m, 'ps')}" alt="" width="440" height="660"></span><span><b>${esc(T(m))}</b><i></i></span></button>`).join('')}</div>`;
    return `<h1 class="sr">MBTV. Онлайн кино түрээс, VIP багц</h1>
    <section class="w" aria-label="Онцлох кино" data-hero>${hero}</section>
    ${cont.length ? `<section class="w sec"><h2>Үргэлжлүүлж үзэх</h2>${row(cont, { prog: true })}</section>` : ''}
    ${fy.length > 4 ? `<section class="w sec" data-room="${fy[0].id}"><h2>Танд таарах кино</h2>${row(fy)}</section>` : ''}
    ${nw.length ? `<section class="w sec" data-room="${nw[0].id}"><div class="sh"><h2>Шинэ кино</h2><a class="lk" href="#/movies">Бүх кино</a></div><div class="gr t10">${nw.slice(0, 12).map(m => card(m)).join('')}</div></section>` : ''}
    ${top.length > 4 ? `<section class="w sec" data-room="${t0.id}"><h2>${RTOP ? 'Хамгийн их үзсэн арав' : 'Эхний арав'}</h2>
      <div class="tp"><ol id="tp">${top.map((m, i) => `<li><a href="#/m/${m.id}" data-id="${m.id}"${i ? '' : ' class="on"'}><span class="rk n">${i + 1}</span><span class="im"><img src="${src(m, 'ps')}" alt="" loading="lazy" width="440" height="660"></span><span class="nm">${esc(T(m))}</span><span class="m n">${esc(m.g)}, ${money(m.p)}</span></a></li>`).join('')}</ol>
      <div class="pv" id="pv" aria-hidden="true">${screen(t0, { plain: true })}</div></div></section>` : ''}
    ${rooms.length > 1 ? `<section class="w sec" data-room="${rooms[0][1].id}"><div class="sh"><h2>Төрлөөр үзэх</h2><button class="b s sm" type="button" data-pickme>${I.dice}Надад сонгож өг</button></div><div class="rms">${rooms.map(([g, m, n]) => `<a class="rm" href="#/movies?g=${encodeURIComponent(g)}" data-id="${m.id}">${screen(m, { plain: true, z: phone.matches ? 1.24 : 1, in: `<span class="gn"><b class="h">${g}</b><span class="n">${n} кино</span></span>` })}</a>`).join('')}</div></section>` : ''}
    ${sn.length ? `<section class="w sec" data-room="${sn[0].id}"><h2>Удахгүй гарах</h2>${row(sn)}</section>` : ''}
    ${tail(promo)}`;
  }

  function bindHome() {
    if (!heroes().length) { light(NIL[0]); bindPlans(); on('#py', 'click', () => { S.set('pushAsked', true); push(); }); return; }
    const hs = heroes(), n = hs.length, cf = $('#cf'), tv = $('#tv'), ch = $('#ch'), bs = $$('button', ch), sts = tv ? $$('.st', tv) : [], ps = cf ? $$('.pb', cf) : [];
    let cur = 0, vis = true, hold = false, clock = 0;
    const show = (i, quiet) => {
      cur = (i + n) % n; clock = 0; const m = hs[cur];
      sts.forEach((s, k) => { const o = k === cur; s.classList.toggle('on', o); s.setAttribute('aria-hidden', String(!o)); $$('a,button', s).forEach(e => { e.tabIndex = o ? 0 : -1; }); });
      ps.forEach((p, k) => { let o = k - cur; if (o > n / 2) o -= n; if (o < -n / 2) o += n; const far = Math.abs(o) > 1; p.style.setProperty('--o', Math.max(-2, Math.min(2, o))); p.style.setProperty('--a', Math.min(2, Math.abs(o))); p.dataset.o = o; if (far) delete p.dataset.v; else p.dataset.v = 1; });
      if (cf) $('#cfi').innerHTML = `<h2>${esc(T(m))}</h2>${meta(m)}<div class="go">${cta(m)}${trail(m)}</div>`, bindTrailers($('#cfi'));
      bs.forEach((b, k) => { if (k === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      if (vis) light(m);
    };
    on(ch, 'click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
    const box = cf || tv; let x0 = null, y0 = 0, mv = false;
    box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; mv = false; }, { passive: true });
    if (cf) box.addEventListener('touchmove', e => { if (x0 === null) return; const dx = e.touches[0].clientX - x0; if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.touches[0].clientY - y0)) { mv = true; cf.classList.add('dr'); const f = Math.max(-1, Math.min(1, dx / (innerWidth * .62))); ps.forEach(p => { const o = +p.dataset.o + f; p.style.setProperty('--o', o); p.style.setProperty('--a', Math.min(2, Math.abs(o))); }); } }, { passive: true });
    box.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (cf) cf.classList.remove('dr'); if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) show(cur + (dx < 0 ? 1 : -1)); else if (cf && mv) show(cur); }, { passive: true });
    if (cf) on(cf, 'click', e => { const p = e.target.closest('.pb'); if (!p || mv) return; if (p.dataset.o === '0') go('#/m/' + p.dataset.id); else show(cur + +p.dataset.o); });
    box.addEventListener('focusin', () => { hold = true; }); box.addEventListener('focusout', () => { hold = false; });
    if (tv && !reduce) par(tv);
    if (!reduce && n > 1) timers.push(setInterval(() => { const p = !vis || document.hidden || dlg.open || hold || x0 !== null; ch.classList.toggle('pause', p); if (p) return; clock += 200; if (clock >= 8000) show(cur + 1); }, 200));
    show(0);
    // гүйлгэх явцад өрөөний өнгө солигдоно
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.target.hasAttribute('data-hero')) { vis = e.isIntersecting; if (vis) light(hs[cur]); } else if (e.isIntersecting) light(film(e.target.dataset.room));
    }), { rootMargin: '-46% 0px -46% 0px' });
    $$('[data-hero],[data-room]').forEach(s => io.observe(s)); obs.push(io);
    const pv = $('#pv'); let pid = 0;
    if (pv) {
      const sec = pv.closest('section'), pick = a => { if (a.dataset.id === pid) return; pid = a.dataset.id; $$('#tp a').forEach(x => x.classList.toggle('on', x === a)); const m = film(pid); sec.dataset.room = m.id; light(m); pv.innerHTML = screen(m, { plain: true }); if (!reduce) $('.pb', pv).classList.add('pp'); };
      on('#tp a', 'pointerenter', (e, a) => { if (e.pointerType === 'mouse') pick(a); }); on('#tp a', 'focus', (e, a) => pick(a));
    }
    on('.rm', 'pointerenter', (e, a) => { if (e.pointerType === 'mouse') { a.closest('section').dataset.room = a.dataset.id; light(film(a.dataset.id)); } });
    bindPlans(); bindTrailers();
    if (!user() && !S.get('promoSeen', false)) timers.push(setTimeout(() => {
      if (dlg.open || !/^#?\/?$/.test(location.hash)) return; S.set('promoSeen', true); const m = pic(CFG.page.pack);
      openDlg(`<div class="dk" style="${fr(m)};background:${m.room};border-radius:inherit;margin:-28px;padding:28px"><div style="width:56%;margin:44px auto 0">${screen(m, { plain: true })}</div><h3 id="dlgT" style="margin-top:22px;padding:0">Бүх кино нэг багцаар</h3><p style="margin-top:8px">VIP багц ${money(minVip())}-өөс эхэлнэ. QPay-ээр төлмөгц бүх кино нээгдэнэ.</p><a class="b wide" href="#/packages" data-close style="margin-top:20px">Багц харах</a></div>`);
    }, 25000));
  }
  /* хулганаар том дэлгэцийн гүн хөдөлнө */
  function par(tv) { tv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = tv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1; $$('.st.on .st-po,.st.on .st-pp', tv).forEach(i => { i.style.transform = `translateX(${(x * 9).toFixed(1)}px)`; }); const b = $('.st.on .st-bg', tv); if (b) b.style.transform = `translateX(${(-x * 14).toFixed(1)}px)`; }); }
  function bindTrailers(r) {
    on('[data-trailer]', 'click', (e, b) => {
      const m = film(b.dataset.trailer);
      openDlg(`<video src="v/${m.id}w.mp4" poster="${src(m, 'p')}" controls autoplay loop playsinline></video><div style="padding:22px 26px 24px"><h3 id="dlgT" style="padding:0">${esc(T(m))}</h3><div class="go"><a class="b" href="#/m/${m.id}" data-close>${I.play}Бүтнээр үзэх</a></div><p class="nt">Демо бичлэг. Бодит сайтад киноны трейлер тоглоно.</p></div>`, 'cv');
    }, r);
  }
  function bindPlans() { on('[data-plan]', 'click', (e, b) => { const p = plan(b.dataset.plan); if (p.kind === 'adult' && !ageOk()) askAge(() => startPay({ plan: p })); else startPay({ plan: p }); }); }

  /* ---------- бүх кино ---------- */
  function movies(q) {
    const gs = ['Бүгд', ...GENRES.filter(g => normal().some(m => m.g === g))];
    return `<section class="w pg"><div class="mvh"><h1>Кино</h1><button class="b s" type="button" data-pickme>${I.dice}Надад сонгож өг</button></div><div class="ft2" role="group" aria-label="Төрөл">${gs.map(g => `<button type="button" data-g="${g}" aria-pressed="${g === (q.g || 'Бүгд')}">${g}</button>`).join('')}</div>
      <details class="flt"${q.t ? ' open' : ''}><summary>Баатар, түүхээр шүүх</summary>${[['Баатар', HEROES], ['Түүх', STORIES]].map(([h, l]) => `<div class="flr"><span>${h}</span><div class="ft3">${l.filter(t => normal().some(m => tags(m).includes(t))).map(t => `<button type="button" data-tr="${t}" aria-pressed="${t === q.t}">${t}</button>`).join('')}</div></div>`).join('')}</details><div class="srt"><label for="so">Эрэмбэ</label><select class="in" id="so">${[['new', 'Шинэ нь эхэнд'], ...(RTOP ? [['top', 'Их үзсэн нь эхэнд']] : []), ['short', 'Богино нь эхэнд'], ['cheap', 'Хямд нь эхэнд']].map(o => `<option value="${o[0]}"${o[0] === (q.s || 'new') ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div><div id="gx"></div></section>`;
  }
  function bindMovies(q) {
    let g = q.g || 'Бүгд', so = q.s || 'new', tg = q.t || ''; const bx = $('#gx'), min = m => { const x = /(?:(\d+) ц )?(\d+) мин/.exec(m.d || ''); return x ? (+x[1] || 0) * 60 + +x[2] : 1e4; };
    const draw = () => {
      const l = newest().filter(m => (g === 'Бүгд' || m.g === g) && (!tg || tags(m).includes(tg))); if (so === 'top') l.sort((a, b) => b.v - a.v || b.id - a.id); if (so === 'short') l.sort((a, b) => min(a) - min(b)); if (so === 'cheap') l.sort((a, b) => a.p - b.p || b.id - a.id); const f = l.find(m => m.L) || l[0];
      if (f) light(f); bx.innerHTML = l.length ? `<div class="gr">${l.map(m => card(m)).join('')}</div>` : !normal().length ? '<p class="sub" style="margin-top:34px">Кинонууд удахгүй орно.</p>' : `<p class="sub" style="margin-top:34px">Энэ хоёрт зэрэг таарах кино алга. Эднийг үзээрэй.</p><div class="gr">${normal().filter(m => tags(m).includes(tg) || m.g === g).slice(0, 10).map(m => card(m)).join('')}</div>`;
      const qs = [g === 'Бүгд' ? '' : 'g=' + encodeURIComponent(g), tg ? 't=' + encodeURIComponent(tg) : '', so === 'new' ? '' : 's=' + so].filter(Boolean).join('&'); history.replaceState(history.state, '', '#/movies' + (qs ? '?' + qs : '')); lastH = location.hash;
    };
    on('[data-g]', 'click', (e, b) => { g = b.dataset.g; $$('[data-g]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); }); on('#so', 'change', (e, i) => { so = i.value; draw(); }); on('[data-tr]', 'click', (e, b) => { tg = tg === b.dataset.tr ? '' : b.dataset.tr; $$('[data-tr]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.tr === tg))); draw(); }); draw();
    const ap = $('.ft2 [aria-pressed=true]'); if (ap) ap.parentNode.scrollLeft = ap.offsetLeft - 40;
  }

  /* ---------- хайлт ---------- */
  function search() {
    openDlg(`<form id="sf" role="search"><label class="sr" for="sq">Кино хайх</label><input class="sq0" id="sq" type="search" placeholder="Ямар кино?" autocomplete="off" spellcheck="false" enterkeyhint="search"></form><div id="sr" aria-live="polite"></div>`, 'sx');
    const q = $('#sq'), bx = $('#sr');
    const draw = () => {
      const s = q.value.trim().toLowerCase(), l = s ? newest().filter(m => (T(m) + ' ' + m.g + ' ' + tags(m).join(' ')).toLowerCase().includes(s)) : five();
      bx.innerHTML = l.length ? `${s ? '' : '<p class="soft" style="margin-top:26px">Эхлээд эднийг үзээрэй</p>'}<div class="gr" style="margin-top:${s ? 48 : 34}px">${l.map(m => card(m)).join('')}</div>` : `<p class="sub" style="margin-top:34px">«${esc(q.value)}» нэртэй кино алга. Нэрийнх нь нэг үгээр эсвэл төрлөөр хайгаарай.</p><div class="gr" style="margin-top:34px">${five().map(m => card(m)).join('')}</div>`;
      if (s && l[0]) light(l[0]);
    };
    q.addEventListener('input', draw); on('#sf', 'submit', e => { e.preventDefault(); q.blur(); });
    bx.addEventListener('click', e => { if (e.target.closest('a')) closeDlg(); }); draw(); q.focus();
  }

  /* ---------- киноны хуудас ---------- */
  function movie(id) {
    const m = film(id);
    if (!m || m.off) return none('Кино олдсонгүй', 'Энэ кино нээгдээгүй эсвэл холбоос буруу байна.', '#/movies', 'Бүх кино');
    if (m.x && !ageOk()) return gate('#/m/' + id);
    const a = access(m), sim = shown().filter(x => x.id !== m.id && !!x.x === !!m.x && !x.soon).sort((x, y) => near(m, y) - near(m, x) || y.id - x.id).slice(0, 8);
    const rm = S.get('remind', []).includes(m.id), main = m.soon ? `<button class="b" type="button" data-rem="${m.id}" aria-pressed="${rm}">${rm ? 'Сануулна' : 'Гарахаар нь сануул'}</button>` : a ? `<a class="b" href="#/watch/${m.id}">${I.play}${prog(m) ? 'Үргэлжлүүлэх' : 'Үзэх'}</a>` : `<button class="b${m.x ? ' x18' : ''}" type="button" data-rent="${m.id}">${I.play}Үзэх <span class="n">${money(m.p)}</span></button>`;
    const mm = `<div class="mt"><span>${esc(m.g)}</span>${m.d ? `<span class="n">${esc(m.d)}</span>` : ''}${m.v ? `<span class="n">${many(m.v)} хүн үзсэн</span>` : ''}</div><div class="go">${main}${trail(m)}</div>`;
    return `<section class="w">${phone.matches ? `<div class="sol">${screen(m, { plain: true })}</div><div class="cfi"><h1>${esc(T(m))}</h1>${mm}</div>` : `<div class="tv" id="tv">${stage(m, 0, mm, 'h1')}</div>`}
      <div class="inf"><div><p class="big">${esc(m.s || (m.soon ? 'Удахгүй гарна. Гармагц нь эндээс үзнэ.' : '') || 'QPay-ээр төлмөгц шууд нээгдэнэ. Төлснөөс хойш ' + RENT_H + ' цагийн турш хэдэн ч удаа үзэж болно.')}</p>${tags(m).length ? `<div class="ft3" style="margin-top:20px">${tags(m).map(t => `<a href="#/movies?t=${encodeURIComponent(t)}">${esc(t)}</a>`).join('')}</div>` : ''}<div class="go"><button class="b s sm" type="button" data-save="${m.id}" data-l="1" aria-pressed="${saved(m.id)}">${saved(m.id) ? I.saved + 'Хадгалсан' : I.save + 'Дараа үзэх'}</button><button class="b s sm" type="button" data-share="${m.id}">${I.share}Хуваалцах</button></div></div>
      ${m.soon ? `<div class="buy sq"><p class="pr0 h">Удахгүй</p><p style="margin-top:10px">Гармагц танд сайт дээр мэдэгдэнэ. Мэдэгдлээ асаасан бол утсанд ч ирнэ.</p><button class="b wide" type="button" data-rem="${m.id}" aria-pressed="${rm}">${rm ? 'Сануулна' : 'Гарахаар нь сануул'}</button></div></div></section>` : `<div class="buy sq">${a && a.type === 'admin' ? `<p class="soft">Админ эрхээр нээлттэй</p><a class="b wide" href="#/watch/${m.id}" style="margin-top:14px">${I.play}Үзэх</a><button class="b s wide" type="button" data-rent="${m.id}">QPay турших <span class="n">${money(m.p)}</span></button>` : a ? `<p class="soft">Танд нээлттэй. Дуусахад</p><p class="pr0 h" style="margin-top:4px">${cd(a.until)}</p><a class="b wide" href="#/watch/${m.id}">${I.play}Үзэх</a>` : `<p class="pr0 h n">${money(m.p)}</p><button class="b wide${m.x ? ' x18' : ''}" type="button" data-rent="${m.id}">QPay-ээр төлөөд үзэх</button><a class="b s wide" href="#/${m.x ? '18?b=1' : 'packages'}">${m.x ? '18+ багц харах' : 'VIP багцаар бүгдийг үзэх'}</a>`}
        <ul><li>Төлснөөс хойш ${RENT_H} цаг, хэдэн ч удаа</li><li>Утас, компьютер, зурагт</li><li>Зогсоосон газраасаа үргэлжилнэ</li></ul>${m.x ? '' : `<button class="gft" type="button" data-gift="${m.id}">${I.gift}<span>Найздаа бэлэглэх<small>Дугаарыг нь бичээд төл, тэр шууд үзнэ</small></span></button>`}</div></div></section>${a ? '' : `<div class="sb" id="sb"><span class="im"><img src="${src(m, 'ps')}" alt="" width="440" height="660"></span><span style="min-width:0"><b>${esc(T(m))}</b><small>${RENT_H} цаг үзнэ</small></span><button class="b sm${m.x ? ' x18' : ''}" type="button" data-rent="${m.id}"><span class="n">${money(m.p)}</span> төлөх</button></div>`}`}
      ${sim.length ? `<section class="w sec"><h2>Дараа нь үзэх кино</h2>${row(sim)}</section>` : ''}`;
  }
  const KP = {};
  function bindMovie(id) {
    if (REAL && !(id in KP)) { KP[id] = 0; fetch('k/' + id + '.html', { method: 'HEAD' }).then(x => { KP[id] = x.ok ? 1 : 0; }).catch(() => {}); }
    const m = film(id); if (m) light(m); if (m && !m.x) S.set('looked', [m.id, ...S.get('looked', []).filter(x => x !== m.id)].slice(0, 12)); const tv = $('#tv');
    on('[data-rem]', 'click', async () => { if (!user()) { toast('Эхлээд нэвтэрнэ үү'); return go('#/login?next=/m/' + id); } const l = S.get('remind', []), h = l.includes(m.id); if (REAL) { const x = await rpc('remind', { _token: tok(), _film: m.id, _on: !h }); if (x.error) return toast(x.error); } S.set('remind', h ? l.filter(x => x !== m.id) : [m.id, ...l]); $$('[data-rem]').forEach(b => { b.setAttribute('aria-pressed', String(!h)); b.textContent = h ? 'Гарахаар нь сануул' : 'Сануулна'; }); toast(h ? 'Сануулахаа болилоо' : 'Гармагц танд мэдэгдэнэ'); });
    if (tv && !reduce) par(tv);
    on('[data-rent]', 'click', (e, b) => startPay({ film: film(b.dataset.rent) })); on('[data-gift]', 'click', () => gift(m)); bindTrailers(); bindGate();
    const sb = $('#sb'), mb = $('.cfi .go'), by = $('.buy'); if (sb && mb) { const v = new Map(), io = new IntersectionObserver(es => { es.forEach(e => v.set(e.target, e.isIntersecting)); sb.classList.toggle('on', !v.get(mb) && !v.get(by) && mb.getBoundingClientRect().top < 0); }, { rootMargin: '-80px 0px -150px 0px' }); [mb, by, $('.ft')].forEach(e => io.observe(e)); obs.push(io); }
  }

  /* найздаа бэлэглэх: найзынх нь дугаарт эрх нээгдэнэ */
  function gift(m) {
    openDlg(`<h3 id="dlgT">«${esc(T(m))}» бэлэглэх</h3><p style="margin-top:12px">Найз тань энэ дугаараараа нэвтрэхэд кино ${RENT_H} цаг нээлттэй байна.</p><form id="gf" novalidate><div class="fd"><label for="gp">Найзын утасны дугаар</label><input class="in n" id="gp" type="tel" inputmode="numeric" maxlength="8" placeholder="88000000" autocomplete="off"></div><p class="er" id="ge" aria-live="polite"></p><button class="b wide" type="submit">${I.gift}<span class="n">${money(m.p)}</span> төлж бэлэглэх</button></form>`);
    on('#gf', 'submit', e => { e.preventDefault(); const p = $('#gp').value.replace(/\D/g, ''), u = user(); if (!/^[6-9]\d{7}$/.test(p)) { $('#ge').textContent = '8 оронтой утасны дугаар бичнэ үү.'; return $('#gp').focus(); } if (u && u.phone === p) { $('#ge').textContent = 'Энэ таны өөрийн дугаар байна.'; return $('#gp').focus(); } closeDlg(); startPay({ film: m, gift: p }); });
  }
  /* надад сонгож өг: суваг солих мэт гүйлгээд нэг кино дээр зогсоно */
  function pickMe() {
    if (!normal().length) return toast('Кинонууд удахгүй орно'); let pool = [], run = 0; openDlg(`<h3 id="dlgT">Өнөөдөр юу үзэх вэ?</h3><div class="pkb sp" id="pkb"></div><p class="pkt" id="pkt" aria-live="polite"></p><div class="go" style="justify-content:center;margin-top:18px"><a class="b" id="pka" href="#/movies">${I.play}Үзэх</a><button class="b s" type="button" id="pkr">Өөр кино</button></div>`, 'pkd');
    const bx = $('#pkb'), tx = $('#pkt'), put = (m, end) => { bx.classList.toggle('sp', !end); bx.innerHTML = screen(m, { plain: true }); $$('img', bx).forEach(i => { i.loading = 'eager'; }); light(m); if (end) { if (!reduce) $('.pb', bx).classList.add('pp'); tx.innerHTML = `<b>${esc(T(m))}</b><span>${esc(m.g)}${m.d ? ', ' + esc(m.d) : ''}, <span class="n">${money(m.p)}</span></span>`; const a = $('#pka'); a.href = '#/' + (access(m) ? 'watch' : 'm') + '/' + m.id; } };
    const spin = async () => {
      const me = ++run; if (pool.length < 9) pool = [...pool, ...normal().sort(() => Math.random() - .5)]; const l = pool.splice(0, reduce ? 1 : 9); tx.innerHTML = '&nbsp;';
      await Promise.race([Promise.all(l.map(m => { const i = new Image(); i.src = src(m, 'ps'); return i.decode().catch(() => {}); })), new Promise(r => setTimeout(r, 1200))]);
      for (let i = 0; i < l.length; i++) { if (me !== run || !bx.isConnected) return; put(l[i], i === l.length - 1); if (i < l.length - 1) await new Promise(r => setTimeout(r, [80, 80, 90, 110, 140, 190, 260, 360][i])); }
    };
    on('#pkr', 'click', spin); on('#pka', 'click', () => closeDlg()); spin();
  }

  /* ---------- багцын хуудас, тусламж ---------- */
  const FAQ = [
    ['Яаж төлөх вэ?', 'QPay нэхэмжлэх гарна. Банкны аппаараа QR уншуулах эсвэл утсан дээрээ банкаа сонгоод төлнө. Дансаар шилжүүлж бас болно, тэр үед гүйлгээний утгад захиалгын кодоо бичээрэй.'],
    ['Кино хэзээ нээгдэх вэ?', 'QPay-ээр төлбөл хэдхэн секундэд автоматаар нээгдэнэ. Дансаар шилжүүлбэл админ шалгаад нээнэ, нээгдмэгц сайт дээр мэдэгдэл гарна.'],
    ['Нэвтрэх бүрд SMS код ирэх үү?', REAL ? 'Үгүй. Эхний удаа 4 оронтой PIN зохиож бүртгүүлнэ. Дараа нь дугаар, PIN хоёроор шууд орно. PIN-ээ мартвал л SMS код ирнэ.' : 'Үгүй. Эхний удаа SMS кодоор орж 4 оронтой PIN үүсгэнэ. Дараа нь дугаар, PIN хоёроор шууд орно.'],
    ['Хэдэн төхөөрөмж дээр үзэх вэ?', 'Ганц кино, VIP багцаар 2 төхөөрөмж, Гэр бүл багцаар 4 төхөөрөмж дээр зэрэг үзнэ.'],
    ...(X18 ? [['VIP багцад 18+ кино орох уу?', 'Орохгүй. 18+ кино тусдаа багцтай.']] : []),
    ['Фэйсбүүкээс ороход болохгүй байна', 'Фэйсбүүкийн дотоод хөтөч заримдаа нэвтрэлт, төлбөрийг хаадаг. Баруун дээд булангийн ••• дээр дараад «Browser дээр нээх»-ийг сонгоорой.'],
    ['Хугацаа дуусвал яах вэ?', 'Автоматаар мөнгө татахгүй. Дахин үзэх бол дахин төлнө.']
  ];
  const faq = l => `<div class="faq">${l.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div>`;
  const packages = () => `<section class="w pg"><h1>Багц</h1><p class="sub">Хугацаандаа бүх киног хязгааргүй үзнэ. Автоматаар дахин мөнгө татахгүй.</p>${packs('vip')}${single}</section>
    ${famBox()}
    ${X18 ? `<section class="w sec" id="b18"><h2>18+ багц</h2><p class="sub">Зөвхөн насанд хүрэгчдийн кино. VIP багцад ордоггүй, тусдаа төлнө. ${adults().length ? 'Хугацаандаа 18+ бүх киног хязгааргүй үзнэ.' : '18+ кино удахгүй орно.'}</p>${packs('adult')}</section>` : ''}
    <section class="w sec"><h2>Асуулт, хариулт</h2><div style="margin-top:22px;max-width:860px">${faq(FAQ.slice(0, 5))}</div></section>`;
  const help = () => `<section class="w pg"><h1>Тусламж</h1><div style="margin-top:30px;max-width:860px">${faq(FAQ)}</div><div class="go" style="margin-top:34px"><button class="b" type="button" data-msg>Фэйсбүүкээр бичих</button></div></section>`;

  /* ---------- 18+ ---------- */
  function gate(next) {
    return `<section class="w pg"><div class="ok" style="padding-top:20px"><div><h1>18 нас хүрсэн үү?</h1><p class="sub">Энэ хэсэгт насанд хүрэгчдийн кино байна. Орохын тулд насаа баталгаажуулна.</p><div class="go"><button class="b x18" type="button" id="ageY" data-next="${esc(next)}">Тийм, 18 хүрсэн</button><a class="b s" href="#/">Үгүй, буцах</a></div></div>
      <div class="dw" aria-hidden="true"><span class="lt"></span><span class="bx1"><img src="a/door.webp" alt=""></span><span class="pn"></span></div></div></section>`;
  }
  const bindGate = () => on('#ageY', 'click', (e, b) => { S.set('age', true); go(b.dataset.next); });
  const adult = () => ageOk() ? `<section class="w pg"><h1>18+ кино</h1><p class="sub">Эндэх кино нүүр хуудас, хайлтад гарахгүй.</p>${adults().length ? `<div class="gr">${adults().map(m => card(m)).join('')}</div>` : '<p class="sub">18+ кино удахгүй орно.</p>'}</section><section class="w sec" id="b18"><h2>18+ багц</h2>${packs('adult')}</section>` : gate('#/18');
  function askAge(cb) {
    openDlg(`<h3 id="dlgT">18 нас хүрсэн үү?</h3><p style="margin-top:12px">18+ багц зөвхөн насанд хүрэгчдэд зориулагдсан.</p><div class="go"><button class="b x18" type="button" id="ay">Тийм, 18 хүрсэн</button><button class="b s" type="button" data-close>Үгүй</button></div>`);
    on('#ay', 'click', () => { S.set('age', true); closeDlg(); cb(); });
  }

  /* ---------- нэвтрэх ---------- */
  function login() {
    const m = pic(CFG.page.login);
    return `<section class="w pg"><div class="au"><div class="pic">${screen(m, { plain: true })}</div><div class="pn2 sq"><h1 id="lh" style="font-size:clamp(34px,3.4vw,48px)">Нэвтрэх</h1><p id="lp" style="margin-top:10px">Утасны дугаараа бичнэ. Анх удаа бол бүртгэл өөрөө үүснэ.</p>
      <form id="lf" novalidate>
        <div class="fd" id="fPh"><label for="ph">Утасны дугаар</label><input class="in n" id="ph" type="tel" inputmode="numeric" maxlength="8" placeholder="88000000" autocomplete="tel-national" spellcheck="false" value="${esc(S.get('lastPhone', ''))}"></div>
        <div class="fd" id="fPin" hidden><label for="pin">PIN код</label><input class="in cde" id="pin" type="password" inputmode="numeric" maxlength="${PIN}" autocomplete="current-password"><p class="nt"><button type="button" class="lk" id="forgot">PIN мартсан, SMS код авах</button></p></div>
        <div class="fd" id="fCode" hidden><label for="cde">SMS-ээр ирсэн 6 оронтой код</label><input class="in cde" id="cde" inputmode="numeric" maxlength="6" autocomplete="one-time-code" spellcheck="false"><p class="nt"><button type="button" class="lk" id="resend" disabled>Код дахин авах</button> <span id="cdw" class="n"></span></p></div>
        <div id="fSet" hidden><div class="fd"><label for="np">Шинэ PIN, ${PIN} оронтой</label><input class="in cde" id="np" type="password" inputmode="numeric" maxlength="${PIN}" autocomplete="new-password"></div><div class="fd"><label for="np2">PIN давтах</label><input class="in cde" id="np2" type="password" inputmode="numeric" maxlength="${PIN}" autocomplete="new-password"></div></div>
        <p class="er" id="er" aria-live="polite"></p><button class="b wide" type="submit" id="lb">Үргэлжлүүлэх</button><p class="nt" id="haspin" hidden><button type="button" class="lk" id="chg">Дугаар солих</button></p><button class="b s wide" type="button" id="skip" hidden style="margin-top:10px">Дараа үүсгэх</button></form>
      <div id="gw"><div class="or">эсвэл</div><button class="b s wide" type="button" id="gb"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.1-3.100-.4-4.600H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.900 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>Google-ээр нэвтрэх</button></div>${REAL ? '' : '<p class="nt">Демо: SMS явахгүй, дурын 6 оронтой код бичээд орно.</p><p style="margin-top:10px"><a class="lk" href="?real=1#/login">Жинхэнэ сайтын нэвтрэлт (админ, эзэн)</a></p>'}</div></div></section>`;
  }
  function bindLogin(q) {
    light(pic(CFG.page.login));
    if (user()) { go(q.next ? '#' + q.next : '#/my'); return; }
    const er = $('#er'), users = () => S.get('users', {}); let step = 'ph', ph = '', reset = false;
    const set = st => {
      step = st; $('#fPin').hidden = st !== 'pin'; $('#fCode').hidden = st !== 'code'; $('#fSet').hidden = st !== 'set' && st !== 'new'; $('#fPh').hidden = st === 'set'; $('#ph').readOnly = st !== 'ph'; $('#skip').hidden = st !== 'set'; $('#gw').hidden = st !== 'ph' || (REAL && !CFGS.google); $('#haspin').hidden = st !== 'new';
      $('#lb').textContent = { ph: 'Үргэлжлүүлэх', pin: 'Нэвтрэх', code: 'Баталгаажуулах', set: 'PIN хадгалах', new: 'Бүртгүүлэх' }[st];
      if (st === 'set') { $('#lh').textContent = 'PIN үүсгэх'; $('#lp').textContent = 'Дараагийн удаа SMS хүлээхгүй, дугаар болон PIN-ээр шууд орно.'; }
      if (st === 'new') { $('#lh').textContent = 'Бүртгэл үүсгэх'; $('#lp').textContent = 'Энэ дугаар шинэ байна. 4 оронтой PIN зохиогоорой, SMS хүлээхгүй. Дараа нь дугаар, PIN-ээрээ орно.'; } else if (st === 'ph') { $('#lh').textContent = 'Нэвтрэх'; $('#lp').textContent = 'Утасны дугаараа бичнэ. Анх удаа бол PIN зохиогоод бүртгүүлнэ.'; }
      const f = { pin: '#pin', code: '#cde', set: '#np', new: '#np' }[st]; if (f) setTimeout(() => $(f) && $(f).focus(), 40);
    };
    const cool = () => { const r = $('#resend'), w = $('#cdw'); const u = () => { if (!r.isConnected) return clearInterval(t); const s = Math.ceil((S.get('smsUntil', 0) - Date.now()) / 1000); r.disabled = s > 0; w.textContent = s > 0 ? s + ' секундын дараа' : ''; if (s <= 0) clearInterval(t); }; const t = setInterval(u, 300); timers.push(t); u(); };
    if (REAL) { set('ph'); on('#chg', 'click', () => set('ph')); }
    const busy = async f => { const b = $('#lb'), h = b.innerHTML; b.disabled = true; b.innerHTML = LD() + 'Түр хүлээнэ үү'; const x = await f(); if (b.isConnected) { b.disabled = false; b.innerHTML = h; } return b.isConnected ? x : null; };
    const sent = x => { if (!x) return; if (x.error) { er.textContent = x.error; return; } if (x.step === 'pin' || x.step === 'new') return set(x.step); S.set('smsUntil', Date.now() + x.wait * 1000); S.set('smsFor', ph); toast(x.fresh ? ph + ' дугаарт код илгээлээ' : 'Код саяхан явсан. SMS-ээ шалгана уу.'); set('code'); cool(); };
    const enter = x => { setTok(x.token); join(x.me); };
    const send = async bad => {
      if (step === 'ph') { ph = $('#ph').value.replace(/\D/g, ''); if (!/^[6-9]\d{7}$/.test(ph)) return bad('8 оронтой утасны дугаар бичнэ үү.', '#ph'); if (S.get('setpin', false)) { reset = true; S.del('setpin'); return sent(await busy(() => rpc('sms', { _phone: ph }))); } return sent(await busy(() => rpc('start', { _phone: ph }))); }
      if (step === 'pin') { const v = $('#pin').value; if (!/^\d{4}$/.test(v)) return bad('PIN 4 оронтой тоо байна.', '#pin'); const x = await busy(() => rpc('pin', Object.assign({ _phone: ph, _pin: v }, DEV))); if (!x) return; if (x.error) return bad(x.error, '#pin'); enter(x); return done(user()); }
      if (step === 'code') { const v = $('#cde').value.replace(/\D/g, ''); if (v.length !== 6) return bad('6 оронтой код бичнэ үү.', '#cde'); const x = await busy(() => rpc('verify', Object.assign({ _phone: ph, _code: v }, DEV))); if (!x) return; if (x.error) return bad(x.error, '#cde'); enter(x); return !x.me.user.pin || reset ? set('set') : done(user()); }
      const v = $('#np').value; if (!/^\d{4}$/.test(v)) return bad('PIN 4 оронтой тоо байна.', '#np'); if (weak(v)) return bad('Амархан таагдах PIN байна (1111, 1234 гэх мэт). Өөрийг сонгоно уу.', '#np'); if (v !== $('#np2').value) return bad('Хоёр PIN таарахгүй байна.', '#np2');
      if (step === 'new') { const x = await busy(() => rpc('signup', Object.assign({ _phone: ph, _pin: v }, DEV))); if (!x) return; if (x.error) { if (/бүртгэлтэй/.test(x.error)) set('pin'); return bad(x.error, ''); } enter(x); track('CompleteRegistration'); return done(user()); }
      const x = await busy(() => rpc('set_pin', { _token: tok(), _pin: v })); if (!x) return; if (x.error) return bad(x.error, '#np'); if (x.me) take(x.me); toast('PIN хадгаллаа'); done(user());
    };
    const sms = () => { if (REAL) { er.textContent = ''; return busy(() => rpc('sms', { _phone: ph })).then(sent); } const w = S.get('smsUntil', 0) - Date.now(); if (w > 0) toast('Код саяхан явсан. ' + Math.ceil(w / 1000) + ' секундын дараа дахин авна.'); else { S.set('smsUntil', Date.now() + COOL * 1000); S.set('smsFor', ph); toast(ph + ' дугаарт код илгээлээ'); } set('code'); cool(); };
    const done = u => { if (!REAL) S.set('user', u); if (u.phone) S.set('lastPhone', u.phone); S.del('smsFor'); toast('Нэвтэрлээ'); if (FULL) setTimeout(full, 700); if (!REAL) claim(u); const w = S.get('want', null); S.del('want'); if (w) { const f = w[0] !== 'p', x = f ? film(w[1]) : plan(w[1]); if (x && !(w[0] === 'f' && access(x)) && !(w[2] && w[2] === u.phone)) return startPay(f ? { film: x, gift: w[2] } : { plan: x }); } go(q.next ? '#' + q.next : '#/my'); };
    on('#lf', 'submit', e => {
      e.preventDefault(); er.textContent = '';
      const bad = (t, f) => { er.textContent = t; if (f) { $(f).value = f === '#ph' ? $(f).value : ''; $(f).focus(); } };
      if (REAL) { if (!$('#lb').disabled) send(bad); return; }
      if (step === 'ph') { ph = $('#ph').value.replace(/\D/g, ''); if (!/^[6-9]\d{7}$/.test(ph)) return bad('8 оронтой утасны дугаар бичнэ үү.', '#ph'); const u = users()[ph]; if (u && u.pin) set('pin'); else sms(); }
      else if (step === 'pin') { const u = users()[ph]; if (!u || u.pin !== $('#pin').value) return bad('PIN буруу байна. Мартсан бол SMS кодоор ороорой.', '#pin'); done({ phone: ph, id: u.id }); }
      else if (step === 'code') { if ($('#cde').value.replace(/\D/g, '').length !== 6) return bad('6 оронтой код бичнэ үү.', '#cde'); const a = users(); if (!a[ph]) a[ph] = { id: uid(), at: Date.now() }; S.set('users', a); if (!a[ph].pin || reset) set('set'); else done({ phone: ph, id: a[ph].id }); }
      else { const a = $('#np').value; if (!/^\d{4}$/.test(a)) return bad('PIN 4 оронтой тоо байна.', '#np'); if (weak(a)) return bad('Амархан таагдах PIN байна (1111, 1234 гэх мэт). Өөрийг сонгоно уу.', '#np'); if (a !== $('#np2').value) return bad('Хоёр PIN таарахгүй байна.', '#np2'); const u = users(); u[ph].pin = a; S.set('users', u); done({ phone: ph, id: u[ph].id }); }
    });
    on('#forgot', 'click', () => { reset = true; sms(); }); on('#resend', 'click', sms); on('#skip', 'click', () => done(REAL ? user() : { phone: ph, id: users()[ph].id })); on('#gb', 'click', () => REAL ? google(q.next) : done({ email: 'demo@gmail.com', id: uid() }));
    if (S.get('smsUntil', 0) > Date.now() && S.get('smsFor', '') && S.get('smsFor', '') === $('#ph').value) { ph = $('#ph').value; set('code'); cool(); }
  }

  /* Google: хуудас бүтнээрээ Google руу шилжиж, баталгаатай хариутай буцаж ирнэ. Фэйсбүүк дотор Google өөрөө хаадаг */
  function google(next) {
    if (inApp()) { const u = location.href.split('#')[0] + '#/login' + (next ? '?next=' + encodeURIComponent(next) : ''); if (/Android/i.test(UA)) return outside(u); return guide('Фэйсбүүк, Мессенжер дотор Google-ээр нэвтрэх боломжгүй. Утасны дугаараараа ороорой, эсвэл сайтаа Safari-д нээнэ үү.'); }
    const n = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''); try { sessionStorage.setItem('mb_g', JSON.stringify([n, next || '', S.get('want', null)])); } catch (e) {} S.set('gn', [n, next || '', S.get('want', null)]);
    location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: CFGS.google, redirect_uri: location.origin + '/', response_type: 'id_token', scope: 'openid email profile', nonce: n, state: n.slice(0, 12), prompt: 'select_account' });
  }
  async function googleBack() {
    const h = new URLSearchParams(location.hash.slice(1)), id = h.get('id_token'), g = S.get('gn', null) || [], er = h.get('error'); S.del('gn'); if (!id && !er) return false;
    history.replaceState(null, '', location.pathname + '#/login'); if (er || !g[0] || h.get('state') !== g[0].slice(0, 12)) { toast('Google нэвтрэлт цуцлагдлаа'); return true; }
    const x = await rpc('google', Object.assign({ _id: id, _nonce: g[0] }, DEV)); if (x.error) { toast(x.error); return true; } setTok(x.token); join(x.me); if (g[2]) S.set('want', g[2]);
    history.replaceState(null, '', location.pathname + '#/' + (g[1] || '/my').replace(/^\//, '')); toast('Нэвтэрлээ'); const w = S.get('want', null); S.del('want'); if (w) { const f = w[0] !== 'p', y = f ? film(w[1]) : plan(w[1]); if (y && !(w[0] === 'f' && access(y))) setTimeout(() => startPay(f ? { film: y, gift: w[2] } : { plan: y }), 900); } if (FULL) setTimeout(full, 1200); return true;
  }
  /* Фэйсбүүкийн хөтчөөс гаргах */
  const outside = u => { const x = new URL(u); location.href = `intent://${x.host}${x.pathname}${x.search}${x.hash}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(u)};end`; };
  function guide(t) {
    const a = /Android/i.test(UA); openDlg(`<div class="gd"><span class="gda" aria-hidden="true">↗</span><h3 id="dlgT">Хөтөч дээр нээгээрэй</h3>${t ? `<p style="margin-top:8px">${t}</p>` : ''}<ol><li>Дэлгэцийн баруун дээд <b>•••</b> дээр дарна</li><li><b>${a ? 'Open in Chrome' : 'Open in external browser'}</b> сонгоно</li></ol><p class="nt">Тэгвэл Google нэвтрэлт, төлбөр, видео гацахгүй.</p><div class="go">${a ? '<button class="b" type="button" id="gdc">Chrome дээр нээх</button>' : '<button class="b" type="button" data-close>Ойлголоо</button>'}<button class="b s" type="button" id="gdl">Холбоос хуулах</button></div></div>`);
    on('#gdc', 'click', () => outside(location.href)); on('#gdl', 'click', () => copy(location.href, 'Хуулагдлаа. Chrome эсвэл Safari-д буулгаарай'));
  }
  /* Meta Pixel: тохиргоонд дугаар нь орсон үед л ажиллана */
  function track(n, v, id) { const px = REAL && CFGS.pixel; if (!px || /^\/admin/.test(parse().p)) return; if (!window.fbq) { const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); }; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = []; window._fbq = f; const e = document.createElement('script'); e.async = true; e.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.append(e); window.fbq('init', String(px)); } window.fbq('track', n, v || {}, id ? { eventID: id } : undefined); }
  const adIds = () => { const g = k => (document.cookie.split('; ').find(c => c.startsWith(k + '=')) || '').slice(k.length + 1); let c = g('_fbc'); if (!c) { const i = S.get('fbclid', ''); if (i) c = 'fb.1.' + Date.now() + '.' + i; } return { fbp: g('_fbp'), fbc: c, ua: UA }; };
  if (REAL) { const i = new URLSearchParams(location.search).get('fbclid'); if (i) S.set('fbclid', i); }

  /* ---------- захиалга, төлбөр ---------- */
  const orders = () => S.get('orders', []);
  const order = c => orders().find(o => o.code === c);
  const saveOrder = o => { const l = orders(), i = l.findIndex(x => x.code === o.code); if (i > -1) l[i] = o; else l.unshift(o); S.set('orders', l); };
  const pname = p => ({ adult: '18+ багц, ', family: 'Гэр бүл багц, ' }[p.kind] || 'VIP багц, ') + p.name;
  const newCode = () => { let c; do { c = 'MB-' + Math.floor(1000 + Math.random() * 9000); } while (order(c)); return c; };
  function startPay(o) {
    if (REAL && o.plan && !(o.plan.kind === 'adult' ? adults() : normal()).length) return toast((o.plan.kind === 'adult' ? '18+ кино' : 'Кино') + ' ормогц энэ багц нээгдэнэ');
    const u = user();
    if (!u) { S.set('want', o.film ? [o.gift ? 'g' : 'f', o.film.id, o.gift] : ['p', o.plan.id]); toast('Эхлээд нэвтэрнэ үү'); return go('#/login?next=' + encodeURIComponent(o.film ? '/m/' + o.film.id : o.plan.kind === 'adult' ? '/18?b=1' : '/packages')); }
    if (REAL) return buy(o);
    const ref = o.film ? o.film.id : o.plan.id, old = orders().find(x => x.uid === u.id && x.ref === ref && (x.gift || '') === (o.gift || '') && x.status === 'pending' && Date.now() - x.at < 9e5);
    const x = old || { code: newCode(), kind: o.film ? 'rent' : 'plan', ref, gift: o.gift || '', title: (o.gift ? 'Бэлэг: ' : '') + (o.film ? T(o.film) : pname(o.plan)), price: o.film ? o.film.p : o.plan.price, status: 'pending', method: 'qpay', at: Date.now(), who: u.phone || u.email, uid: u.id };
    saveOrder(x); go('#/pay/' + encodeURIComponent(x.code));
  }
  let buying = false;
  async function buy(o) {
    if (buying) return; buying = true; openDlg(`<div class="wt1">${LD('big')}<h3 id="dlgT">QPay нэхэмжлэх үүсгэж байна</h3></div>`);
    const x = await rpc('order', { _token: tok(), _kind: o.film ? 'rent' : 'plan', _ref: String(o.film ? o.film.id : o.plan.id), _gift: o.gift || '', _t: adIds() }); buying = false; closeDlg();
    if (x.auth) { S.set('want', o.film ? [o.gift ? 'g' : 'f', o.film.id, o.gift] : ['p', o.plan.id]); toast(x.error); return go('#/login?next=' + encodeURIComponent(o.film ? '/m/' + o.film.id : '/packages')); }
    if (!x.code) return toast(x.error || NET); PAYS[x.code] = x; saveOrder(conv(x)); track('InitiateCheckout', { value: x.price, currency: 'MNT' }); go('#/pay/' + encodeURIComponent(x.code));
  }
  /* бодит QR: зургийг нь сервер хадгалахгүй, текстээс нь энд зурна */
  let qrLib = null; const qrLoad = () => qrLib || (qrLib = new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'lib/qr.js?v=12'; e.onload = () => ok(window.qrcode); e.onerror = () => { qrLib = null; no(); }; document.head.append(e); }));
  const qrSvg = t => { const q = window.qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" fill="#0c0c0e" role="img" aria-label="QPay QR код"><path d="${d}"/></svg>`; };
  const safe = u => /^[a-z][a-z0-9+.-]*:/i.test(u || '') && !/^(javascript|data|vbscript|file|blob):/i.test(u);
  const bank = u => `<a href="${esc(u.link)}">${/^https:/.test(u.logo || '') ? `<img src="${esc(u.logo)}" alt="" width="28" height="28" loading="lazy">` : ''}<span>${esc(u.description || u.name)}</span></a>`;
  function payQ(o) {
    const x = PAYS[o.code]; if (!x) return `<div class="qr sq qw">${LD('big')}</div><p style="text-align:center;margin-top:14px">QR ачаалж байна</p>`;
    if (!x.qr) return `<p class="er" style="text-align:center">${esc(x.error || NET)}</p><button class="b wide" type="button" id="again" style="margin-top:14px">Дахин оролдох</button>`;
    const l = (x.urls || []).filter(u => safe(u.link));
    return `<div class="qr sq" id="qrx"></div><p class="qh" style="text-align:center;margin-top:14px">${matchMedia('(pointer:coarse)').matches && l.length ? 'Банкаа сонгоход апп нь нээгдэнэ. Өөр утаснаас бол QR уншуулна.' : 'Банкны аппаараа уншуулна.'}</p>
      ${l.length ? `<div class="bk bl">${l.slice(0, 8).map(bank).join('')}</div>${l.length > 8 ? `<details class="mb"><summary>Бусад банк, апп (${l.length - 8})</summary><div class="bk bl">${l.slice(8).map(bank).join('')}</div></details>` : ''}` : ''}<button class="b wide" type="button" id="chk" style="margin-top:16px">Төлбөр шалгах</button><p class="nt" id="cm" style="text-align:center" aria-live="polite">Төлмөгц энэ хуудас өөрөө нээгдэнэ.</p>`;
  }
  function bindPayReal(o) {
    const box = $('#pQ'), t0 = Date.now(); let run = false, lastC = Date.now();
    const tab = q => { $('#tQ').setAttribute('aria-selected', String(q)); $('#tB').setAttribute('aria-selected', String(!q)); $('#pQ').hidden = !q; $('#pB').hidden = q; }; on('#tQ', 'click', () => tab(true)); on('#tB', 'click', () => tab(false)); on('[data-cp]', 'click', (e, b) => copy(b.dataset.cp, 'Хуулагдлаа'));
    on('#sent', 'click', async (e, b) => { b.disabled = true; const x = await rpc('bank', { _token: tok(), _code: o.code }); if (x.error) { b.disabled = false; return toast(x.error); } saveOrder(conv(x)); render(); });
    const draw = async () => { if (!box.isConnected) return; box.innerHTML = payQ(o); on('#again', 'click', () => { delete PAYS[o.code]; box.innerHTML = payQ(o); load(); }); on('#chk', 'click', () => check(true)); $$('.bl img').forEach(i => i.addEventListener('error', () => i.remove())); const x = PAYS[o.code]; if (x && x.qr) { try { await qrLoad(); const h = $('#qrx'); if (h) h.innerHTML = qrSvg(x.qr); } catch (e) { const h = $('#qrx'); if (h) h.innerHTML = '<p style="color:#111;font-size:14px">QR зурагдсангүй. Банкаа сонгоно уу.</p>'; } } };
    const load = async () => { const x = await rpc('pay', { _token: tok(), _code: o.code, _check: false }); if (x.auth) return render(); if (x.status === 'paid') { await sync(true); return render(); } PAYS[o.code] = x; draw(); };
    const check = async loud => {
      if (run || !box.isConnected) return; run = true; lastC = Date.now(); const b = $('#chk'), h = b && b.innerHTML; if (loud && b) { b.disabled = true; b.innerHTML = LD() + 'Төлбөр шалгаж байна'; }
      const x = await rpc('pay', { _token: tok(), _code: o.code, _check: true }); run = false; if (!box.isConnected) { if (x.me) take(x.me); return; }
      if (x.auth) return render(); if (x.me && x.order.status === 'paid') { take(x.me); track('Purchase', { value: x.order.price, currency: 'MNT', content_name: x.order.title, content_type: 'product' }, x.order.code); render(); scrollTo(0, 0); return; }
      if (loud && b) { b.disabled = false; b.innerHTML = h; $('#cm').textContent = x.error || 'Төлбөр хараахан ороогүй байна. Төлсөн бол хэдэн секундын дараа дахин шалгаарай.'; }
    };
    if (PAYS[o.code]) draw(); else load();
    timers.push(setInterval(() => { const g = Date.now() - t0 < 24e4 ? 5000 : 15000; if (!document.hidden && Date.now() - t0 < 18e5 && Date.now() - lastC >= g && PAYS[o.code] && PAYS[o.code].qr) check(false); }, 1000));
    const back = () => { if (!document.hidden) check(false); }; document.addEventListener('visibilitychange', back); obs.push({ disconnect: () => document.removeEventListener('visibilitychange', back) });
  }
  /* бэлэг хүлээж авсан хүн нэвтрэх үед эрх нь нээгдэнэ */
  function claim(u) { const g = S.get('gifts', {}), l = g[u.phone]; if (!l || !l.length) return; const r = S.get('rent', {}), n = S.get('notices', []); l.forEach(id => { const m = film(id); if (m) { r[id] = Math.max(r[id] || 0, Date.now()) + RENT_H * 36e5; n.push('Танд ирсэн бэлэг: ' + T(m)); } }); delete g[u.phone]; S.set('gifts', g); S.set('rent', r); S.set('notices', n); }
  function grant(o) {
    const n = Date.now(); if (o.gift) { const g = S.get('gifts', {}); (g[o.gift] = g[o.gift] || []).push(o.ref); S.set('gifts', g); return n; }
    if (o.kind === 'rent') { const r = S.get('rent', {}); r[o.ref] = Math.max(r[o.ref] || 0, n) + RENT_H * 36e5; S.set('rent', r); return r[o.ref]; }
    const p = plan(o.ref), ps = S.get('plans', {}), k = p.kind === 'adult' ? 'adult' : 'vip'; ps[k] = Math.max(ps[k] || 0, n) + p.days * 864e5; S.set('plans', ps); if (p.devices) S.set('fam', Math.max(S.get('fam', 0), n) + p.days * 864e5); return ps[k];
  }
  function paid(o, via) { if (o.status === 'paid') return; o.status = 'paid'; o.via = via; o.paidAt = Date.now(); o.until = grant(o); saveOrder(o); if (via === 'admin') { const n = S.get('notices', []); n.push(o.title); S.set('notices', n); } }
  const ST = { pending: 'Төлөөгүй', review: 'Шалгаж байна', paid: 'Төлсөн', cancel: 'Цуцалсан' };
  const asked = {}, artOf = o => { if (o.kind === 'rent') return film(o.ref) || pic(o.ref); const p = plan(o.ref); return p ? pic(p.art, p.kind === 'adult') : pic(CFG.page.pack); };
  function pay(code) {
    const o = order(code); if (!user()) { setTimeout(() => go('#/login')); return ''; }
    if (!o && REAL && !asked[code]) { asked[code] = 1; sync(true).then(() => { if (parse().p.startsWith('/pay/')) render(); }); return `<section class="w pg"><div class="qw">${LD('big')}</div></section>`; }
    if (!o) return none('Захиалга олдсонгүй', 'Захиалгын жагсаалтаас сонгоно уу.', '#/my', 'Миний захиалга');
    const m = artOf(o);
    if (o.status === 'paid' && o.gift) return `<section class="w ok"><div><h1 class="h" style="font-size:clamp(40px,6vw,88px)">Бэлэг бэлэн</h1><p class="sub"><b class="n">${esc(o.gift)}</b> дугаартай найз тань нэвтэрмэгц «${esc(T(m))}» ${RENT_H} цаг нээгдэнэ.</p><div class="go"><button class="b" type="button" data-share="${m.id}">${I.share}Найздаа холбоос илгээх</button><a class="b s" href="#/my">Миний захиалга</a></div>${REAL ? '' : '<p class="nt">Демо: бодит сайтад найзад тань SMS өөрөө очно.</p>'}</div><div style="width:min(100%,380px)">${screen(m, { plain: true })}</div></section>`;
    if (o.status === 'paid') return `<section class="w ok"><div><h1 class="h" style="font-size:clamp(40px,6vw,88px)">Төлбөр орлоо</h1><p class="sub">${esc(o.title)}. ${dt(o.until, o.kind === 'rent')} хүртэл нээлттэй.</p><div class="go">${o.kind === 'rent' ? `<a class="b" href="#/watch/${o.ref}">${I.play}Одоо үзэх</a>` : `<a class="b" href="#/${plan(o.ref).kind === 'adult' ? '18' : 'movies'}">Кино сонгох</a>`}<a class="b s" href="#/my">Миний захиалга</a></div>
      ${'Notification' in window && Notification.permission === 'default' && !S.get('pushAsked', false) ? '<div class="one"><p>Шинэ кино ороход мэдэгдэл авах уу?</p><button class="b s sm" type="button" id="py">Авна</button></div>' : ''}</div><div style="width:min(100%,380px)">${screen(m, { plain: true })}</div></section>`;
    const rv = o.status === 'review';
    return `<section class="w pg"><h1>Төлбөр</h1><div class="py"><div class="su"><div>${screen(m, { plain: true })}</div><div><p class="soft">Захиалга <b class="n">${esc(o.code)}</b></p><p style="font-weight:700;font-size:20px;margin-top:4px">${esc(o.title)}</p><p class="pz h n" style="margin-top:8px">${money(o.price)}</p><p class="soft">${o.kind === 'rent' ? RENT_H + ' цаг' : 'Автоматаар сунгахгүй'}</p></div></div>
      <div class="pn2 sq">${REAL ? `${CFGS.bank && CFGS.bank.acct ? `<div class="tgl" role="tablist" aria-label="Төлөх арга"><button type="button" role="tab" id="tQ" aria-selected="${!rv}">QPay</button><button type="button" role="tab" id="tB" aria-selected="${rv}">Дансаар</button></div>` : ''}<div id="pQ"${rv ? ' hidden' : ''}>${payQ(o)}</div>${CFGS.bank && CFGS.bank.acct ? `<div id="pB"${rv ? '' : ' hidden'}><dl class="kv"><div><dt>Банк</dt><dd>${esc(CFGS.bank.bank)}</dd></div><div><dt>Данс</dt><dd class="n">${esc(CFGS.bank.acct)} <button type="button" class="lk" data-cp="${esc(CFGS.bank.acct)}">Хуулах</button></dd></div><div><dt>Хүлээн авагч</dt><dd>${esc(CFGS.bank.name)}</dd></div><div><dt>Дүн</dt><dd class="n">${money(o.price)}</dd></div><div><dt>Гүйлгээний утга</dt><dd class="n">${esc(o.code)} <button type="button" class="lk" data-cp="${esc(o.code)}">Хуулах</button></dd></div></dl>${rv ? '<p style="margin-top:18px"><span class="sg review">Шалгаж байна</span></p><p style="margin-top:10px">Админ шалгаад нээнэ. Нээгдмэгц энд мэдэгдэл гарна.</p>' : '<button class="b wide" type="button" id="sent" style="margin-top:18px">Шилжүүлсэн</button>'}</div>` : ''}` : `<div class="tgl" role="tablist" aria-label="Төлөх арга"><button type="button" role="tab" id="tQ" aria-selected="${!rv}">QPay</button><button type="button" role="tab" id="tB" aria-selected="${rv}">Дансаар</button></div>
        <div id="pQ"${rv ? ' hidden' : ''}><div class="qr sq">${qr()}</div><p style="text-align:center;margin-top:14px">Банкны аппаараа уншуулна, эсвэл банкаа сонгоно.</p><div class="bk">${BANKS.map(b => `<button type="button">${b}</button>`).join('')}</div><button class="b wide" type="button" id="chk" style="margin-top:16px">Төлбөр шалгах</button><p class="nt" style="text-align:center">Энэ бол демо QR, банкны апп уншихгүй. «Төлбөр шалгах» дарахад төлсөн болно.</p><p style="text-align:center;margin-top:8px"><a class="lk" href="?real=1#/packages">Жинхэнэ QPay-ээр турших</a></p></div>
        <div id="pB"${rv ? '' : ' hidden'}><dl class="kv"><div><dt>Банк</dt><dd>Хаан банк</dd></div><div><dt>Данс (жишээ)</dt><dd class="n">5000 000 000</dd></div><div><dt>Дүн</dt><dd class="n">${money(o.price)}</dd></div><div><dt>Гүйлгээний утга</dt><dd class="n">${esc(o.code)} <button type="button" class="lk" id="cpy">Хуулах</button></dd></div></dl>
        ${rv ? '<p style="margin-top:18px"><span class="sg review">Шалгаж байна</span></p><p style="margin-top:10px">Админ шалгаад нээнэ. Нээгдмэгц энд мэдэгдэл гарна.</p>' : '<button class="b wide" type="button" id="sent" style="margin-top:18px">Шилжүүлсэн</button>'}</div>`}</div></div></section>`;
  }
  function bindPay(code) {
    const o = order(code); if (!o) return; light(artOf(o));
    on('#py', 'click', () => { S.set('pushAsked', true); push(); }); if (o.status === 'paid') return;
    if (REAL) return bindPayReal(o);
    const tab = q => { $('#tQ').setAttribute('aria-selected', String(q)); $('#tB').setAttribute('aria-selected', String(!q)); $('#pQ').hidden = !q; $('#pB').hidden = q; };
    on('#tQ', 'click', () => tab(true)); on('#tB', 'click', () => tab(false)); on('.bk button', 'click', (e, b) => toast('Утсан дээр ' + b.textContent + ' апп нээгдэнэ (демо)'));
    on('#chk', 'click', (e, b) => { b.disabled = true; b.innerHTML = LD() + 'Төлбөр шалгаж байна'; setTimeout(() => { paid(order(code), 'qpay'); render(); scrollTo(0, 0); }, 1300); });
    on('#cpy', 'click', () => copy(o.code, 'Код хуулагдлаа')); on('#sent', 'click', () => { o.status = 'review'; o.method = 'bank'; saveOrder(o); render(); });
    timers.push(setInterval(() => { const c = order(code); if (c && c.status === 'paid') { render(); scrollTo(0, 0); } }, 3000));
  }
  function qr() {
    let s = '', d = 7; const rnd = () => (d = (d * 9301 + 49297) % 233280) / 233280, f = (x, y) => `<path d="M${x} ${y}h7v7h-7z"/><path fill="#fff" d="M${x + 1} ${y + 1}h5v5h-5z"/><path d="M${x + 2} ${y + 2}h3v3h-3z"/>`;
    for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) if (!((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) && rnd() > .52) s += `M${x} ${y}h1v1h-1z`;
    return `<svg viewBox="0 0 25 25" shape-rendering="crispEdges" fill="#0c0c0e" role="img" aria-label="Демо QR код"><path d="${s}"/>${f(0, 0)}${f(18, 0)}${f(0, 18)}</svg>`;
  }
  const pushKey = k => Uint8Array.from(atob((k + '='.repeat((4 - k.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function pushReal() {
    const ios = /iPhone|iPad|iPod/.test(UA), sa = matchMedia('(display-mode: standalone)').matches || navigator.standalone; if (!CFGS.push_pub) return toast('Мэдэгдэл удахгүй ажиллана');
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) { if ($('#pt')) $('#pt').checked = false; return ios && !sa ? openDlg('<h3 id="dlgT">iPhone дээр мэдэгдэл авах</h3><ol class="gdo"><li>Safari-д <b>Хуваалцах</b> товчийг дарна</li><li><b>Add to Home Screen</b> сонгоно</li><li>Дэлгэц дээр гарсан MBTV-г нээгээд мэдэгдлээ асаана</li></ol><div class="go"><button class="b" type="button" data-close>Ойлголоо</button></div>') : toast('Энэ хөтөч мэдэгдэл дэмжихгүй байна'); }
    const p = await Notification.requestPermission(); if (p !== 'granted') { S.set('push', false); if ($('#pt')) $('#pt').checked = false; return toast('Хөтчийн тохиргооноос мэдэгдлийг зөвшөөрнө үү'); }
    try { const g = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; const u = (await g.pushManager.getSubscription()) || await g.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pushKey(CFGS.push_pub) }), j = u.toJSON(); const x = await rpc('push_on', { _token: tok(), _endpoint: j.endpoint, _p256dh: j.keys.p256dh, _auth: j.keys.auth }); if (x.error) throw 0; S.set('push', true); toast('Мэдэгдэл асаалаа'); } catch (e) { S.set('push', false); toast('Мэдэгдэл асааж чадсангүй. Дахин оролдоно уу.'); } if ($('#pt')) $('#pt').checked = S.get('push', false);
  }
  async function pushOff() { S.set('push', false); try { const g = await navigator.serviceWorker.getRegistration(), u = g && await g.pushManager.getSubscription(); if (u) { rpc('push_off', { _endpoint: u.endpoint }); await u.unsubscribe(); } } catch (e) {} toast('Мэдэгдэл унтарлаа'); }
  function push() {
    if (REAL) return pushReal();
    if (!('Notification' in window)) return toast('iPhone дээр сайтаа «Add to Home Screen» хийсний дараа мэдэгдэл ажиллана.');
    Notification.requestPermission().then(p => { S.set('push', p === 'granted'); toast(p === 'granted' ? 'Мэдэгдэл асаалаа' : 'Хөтчийн тохиргооноос мэдэгдлийг зөвшөөрнө үү'); const t = $('#pt'); if (t) t.checked = p === 'granted'; });
  }

  /* ---------- үзэх ---------- */
  const nextOf = m => { const p = S.get('prog', {}); return shown().filter(x => x.id !== m.id && !!x.x === !!m.x && !x.soon).sort((x, y) => !!p[x.id] - !!p[y.id] || !!access(y) - !!access(x) || near(m, y) - near(m, x) || y.id - x.id); };
  /* кино дуусахад дараагийн киног санал болгоно. Эрхтэй бол 10 секундын дараа өөрөө эхэлнэ */
  function upNext(m, pl) {
    const n = nextOf(m)[0]; if (!n || $('.un', pl)) return; const a = access(n), e = document.createElement('div'); e.className = 'un'; let s = 10, t = 0;
    e.innerHTML = `<span class="im"><img src="${src(n, 'ps')}" alt="" width="440" height="660"></span><div><p>Дараагийн кино</p><b>${esc(T(n))}</b><div class="go"><a class="b sm" href="#/${a ? 'watch' : 'm'}/${n.id}">${I.play}${a ? 'Үзэх <span class="n" id="uns">10</span>' : 'Үзэх <span class="n">' + money(n.p) + '</span>'}</a><button class="b s sm" type="button">Болих</button></div></div>`;
    pl.append(e); e.querySelector('button').onclick = () => { clearInterval(t); e.remove(); }; if (a) { t = setInterval(() => { s--; const x = $('#uns'); if (!x) return clearInterval(t); x.textContent = s; if (s <= 0) { clearInterval(t); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); go('#/watch/' + n.id); } }, 1000); timers.push(t); }
  }
  const LOGO = $('.hd .lg').outerHTML;
  function watch(id) {
    const m = film(id), u = user();
    if (!m || m.off) return movie(id); if (m.x && !ageOk()) return gate('#/watch/' + id);
    if (!u) { setTimeout(() => go('#/login?next=/watch/' + id)); return ''; }
    const a = access(m); if (!a) { setTimeout(() => { toast('Эхлээд түрээслэх эсвэл багц авна уу'); go('#/m/' + id); }); return ''; }
    const wm = esc((u.phone || u.email) + '  ' + u.id), nx = nextOf(m).slice(0, 6);
    if (REAL) return `<section class="w wt"><div class="pl sq" id="pl"><span class="bf" id="bf">${LD('big')}</span><div class="lw" aria-hidden="true">${LOGO}</div><span class="wm" aria-hidden="true">${wm}</span><span class="wm k" aria-hidden="true">${wm}</span><button class="ib" type="button" id="fsb" aria-label="Бүтэн дэлгэц">${I.fs}</button></div>
      <div class="wb"><div><h1 style="font-size:clamp(26px,3vw,44px)">${esc(T(m))}</h1><p class="soft" style="margin-top:8px">${a.type === 'admin' ? 'Админ эрхээр нээлттэй' : 'Дуусахад ' + cd(a.until)}</p></div><div class="go" style="margin:0"><button class="b s sm" type="button" id="hall" aria-pressed="false">${I.bulb}Гэрэл унтраах</button><button class="b s sm" type="button" data-share="${m.id}">${I.share}Хуваалцах</button></div></div>
      <p class="alt" id="wn"></p></section>
      <section class="w sec"><h2>Дараа нь юу үзэх вэ</h2>${row(nx)}</section>`;
    return `<section class="w wt"><div class="pl sq" id="pl"><video id="vid" src="v/${m.id < 100 ? m.id + 'w' : 'demo'}.mp4" poster="${src(m, 'p')}" controls playsinline preload="metadata" controlslist="nodownload noplaybackrate nofullscreen" disablepictureinpicture></video><div class="lw" aria-hidden="true">${LOGO}</div><span class="wm" aria-hidden="true">${wm}</span><span class="wm k" aria-hidden="true">${wm}</span><span class="bf" id="bf" hidden>${LD('big')}</span><button class="ib" type="button" id="fsb" aria-label="Бүтэн дэлгэц">${I.fs}</button></div>
      <div class="wb"><div><h1 style="font-size:clamp(26px,3vw,44px)">${esc(T(m))}</h1><p class="soft" style="margin-top:8px">${a.type === 'admin' ? 'Админ эрхээр нээлттэй' : 'Дуусахад ' + cd(a.until)}</p></div><div class="go" style="margin:0"><button class="b s sm" type="button" id="hall" aria-pressed="false">${I.bulb}Гэрэл унтраах</button><button class="b s sm" type="button" data-share="${m.id}">${I.share}Хуваалцах</button></div></div>
      <p class="alt"><a class="lk" href="v/${m.id < 100 ? m.id + 'w' : 'demo'}.mp4" target="_blank" rel="noopener">Видео гарахгүй бол тусдаа цонхонд нээх</a></p><p class="nt" id="wn">${REAL ? '' : 'Демо бичлэг. Бодит сайтад кино хугацаатай, хамгаалалттай холбоосоор тоглоно.'}</p></section>
      <section class="w sec"><h2>Дараа нь юу үзэх вэ</h2>${row(nx)}</section>`;
  }
  function bindWatch(id) {
    const m = film(id); if (m) light(m, true); bindGate(); const pl = $('#pl'); if (!pl) return; if (REAL) return watchReal(id, m, pl); const v = $('#vid'), bf = $('#bf'); v.addEventListener('waiting', () => { bf.hidden = false; }); ['playing', 'canplay', 'pause', 'error'].forEach(k => v.addEventListener(k, () => { bf.hidden = true; }));
    const fs = () => {
      const d = document; if (d.fullscreenElement || d.webkitFullscreenElement) return (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      if (pl.classList.contains('fs')) return pl.classList.remove('fs');
      const r = pl.requestFullscreen || pl.webkitRequestFullscreen;
      if (r) { try { const p = r.call(pl); if (p && p.catch) p.catch(() => pl.classList.add('fs')); } catch (e) { pl.classList.add('fs'); } } else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); else pl.classList.add('fs');
    };
    on('#fsb', 'click', fs); pl.addEventListener('contextmenu', e => e.preventDefault());
    on('#hall', 'click', (e, b) => { const h = root.classList.toggle('hall'); b.setAttribute('aria-pressed', String(h)); b.innerHTML = I.bulb + (h ? 'Гэрэл асаах' : 'Гэрэл унтраах'); });
    const sv0 = S.get('prog', {})[id];
    v.addEventListener('loadedmetadata', () => { if (v.videoHeight > v.videoWidth) pl.classList.add('po'); if (sv0 && sv0.t > 2 && sv0.t < v.duration - 1) { v.currentTime = sv0.t; toast('Зогсоосон газраас үргэлжиллээ'); } });
    let ls = 0; const keep = f => { if (!v.duration || (!f && Date.now() - ls < 2000)) return; ls = Date.now(); const p = S.get('prog', {}); if (v.ended || v.currentTime > v.duration - .5) delete p[id]; else p[id] = { t: v.currentTime, d: v.duration }; S.set('prog', p); };
    v.addEventListener('timeupdate', () => keep(false)); v.addEventListener('pause', () => keep(true)); v.addEventListener('ended', () => { keep(true); upNext(m, pl); });
    const p = v.play(); if (p) p.catch(() => {});
    keyH = e => { if (dlg.open || /INPUT|TEXTAREA|SELECT|BUTTON|A|VIDEO/.test((e.target || {}).tagName || '')) return; const k = e.key; if (k === ' ' || k === 'k') { e.preventDefault(); if (v.paused) v.play(); else v.pause(); } else if (/^[fF]$/.test(k)) fs(); else if (k === 'ArrowRight') v.currentTime = Math.min(v.duration || 0, v.currentTime + 10); else if (k === 'ArrowLeft') v.currentTime = Math.max(0, v.currentTime - 10); };
    document.addEventListener('keydown', keyH);
  }

  async function watchReal(id, m, pl) {
    const fs = () => { const d = document; if (d.fullscreenElement || d.webkitFullscreenElement) return (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (pl.classList.contains('fs')) return pl.classList.remove('fs'); const r = pl.requestFullscreen || pl.webkitRequestFullscreen; if (r) { try { const p = r.call(pl); if (p && p.catch) p.catch(() => pl.classList.add('fs')); } catch (e) { pl.classList.add('fs'); } } else pl.classList.add('fs'); };
    on('#fsb', 'click', fs); pl.addEventListener('contextmenu', e => e.preventDefault());
    on('#hall', 'click', (e, b) => { const h = root.classList.toggle('hall'); b.setAttribute('aria-pressed', String(h)); b.innerHTML = I.bulb + (h ? 'Гэрэл асаах' : 'Гэрэл унтраах'); });
    const x = await rpc('watch', { _token: tok(), _film: +id }); if (!pl.isConnected) return; const wn = $('#wn');
    if (x.error === 'device') { take(x.me); wn.textContent = 'Нэг төхөөрөмжөө гаргасны дараа кино нээгдэнэ.'; return full(); }
    if (x.auth || /түрээслэх/.test(x.error || '')) { toast(x.error); sync(true); return go(x.auth ? '#/login?next=/watch/' + id : '#/m/' + id); }
    if (x.error || !x.video) { $('#bf').remove(); wn.innerHTML = x.error ? esc(x.error) + ' Таны эрх хэвээрээ. <button class="lk" type="button" id="ag2">Дахин ачаалах</button>' : 'Энэ киноны бичлэг хараахан ороогүй байна. Орсны дараа эндээс үзнэ.'; on('#ag2', 'click', render); return; }
    const f = document.createElement('iframe'); f.src = x.video + (x.video.includes('?') ? '&' : '?') + 'autoplay=true&preload=true'; f.title = T(m); f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.id = 'vid'; f.addEventListener('load', () => { const b = $('#bf'); if (b) b.remove(); }); pl.prepend(f);
    wn.innerHTML = `<a class="lk" href="${esc(x.video)}" target="_blank" rel="noopener">Видео гарахгүй бол тусдаа цонхонд нээх</a>` + (inApp() ? ' <button class="lk" type="button" id="ob" style="margin-left:14px">Хөтөч дээр нээх</button>' : ''); on('#ob', 'click', () => guide());
    /* player.js: үзсэн газрыг санаж, дараагийн удаа тэндээс үргэлжлүүлнэ */
    const og = new URL(x.video).origin, say = o => { try { f.contentWindow.postMessage(JSON.stringify(Object.assign({ context: 'player.js', version: '0.0.12' }, o)), og); } catch (e) {} }; let ls = 0, st = false, lp = 0, cur = null; const sv = S.get('prog', {})[id];
    const send = () => { if (!cur) return; lp = Date.now(); fetch(API.url + '/rest/v1/rpc/mbtv_prog', { method: 'POST', keepalive: true, headers: { apikey: API.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ _token: tok(), _film: +id, _t: Math.round(cur.seconds), _d: Math.ceil(cur.duration) }) }).catch(() => {}); };
    const msg = e => { if (e.origin !== og || e.source !== f.contentWindow) return; let d = e.data; try { if (typeof d === 'string') d = JSON.parse(d); } catch (x) { return; } if (!d || d.context !== 'player.js') return;
      if (d.event === 'ready') { say({ method: 'addEventListener', value: 'timeupdate', listener: 't' }); say({ method: 'addEventListener', value: 'ended', listener: 'e' }); }
      const p = S.get('prog', {}); if (d.event === 'ended') { delete p[id]; S.set('prog', p); upNext(m, pl); }
      if (d.event === 'timeupdate' && d.value && d.value.duration) { if (!st) { st = true; if (sv && sv.t > 20 && sv.t < d.value.duration - 60 && d.value.seconds < 10) { say({ method: 'setCurrentTime', value: sv.t }); toast('Зогсоосон газраас үргэлжиллээ'); return; } } if (Date.now() - ls < 4000) return; ls = Date.now(); if (d.value.seconds > d.value.duration - 45) delete p[id]; else p[id] = { t: d.value.seconds, d: d.value.duration }; S.set('prog', p); cur = d.value; if (Date.now() - lp > 6e4 || !lp) send(); } };
    addEventListener('message', msg); addEventListener('pagehide', send); obs.push({ disconnect: () => { removeEventListener('message', msg); removeEventListener('pagehide', send); send(); } });
  }

  /* ---------- миний ---------- */
  const li = (img, t, s, r, h) => `<li><span class="im sq">${img}</span><div>${h ? `<a href="${h}"><b>${t}</b></a>` : `<b>${t}</b>`}<small>${s}</small></div><div class="r">${r}</div></li>`;
  const th = m => `<img src="${src(m, 'ps')}" alt="" width="440" height="660" loading="lazy">`;
  function my() {
    const u = user(); if (!u) { setTimeout(() => go('#/login?next=/my')); return ''; }
    const n = Date.now(), r = S.get('rent', {}), p = S.get('plans', {}), a = [];
    if (p.vip > n) a.push(li(th(pic(CFG.page.pack)), isFam() ? 'Гэр бүл багц' : 'VIP багц', 'Бүх кино, ' + (isFam() ? maxd() + ' төхөөрөмж, ' : '') + dt(p.vip) + ' хүртэл', cd(p.vip), '#/movies'));
    if (p.adult > n) a.push(li(th(pic(31, 1)), '18+ багц', dt(p.adult) + ' хүртэл', cd(p.adult), '#/18'));
    Object.keys(r).forEach(k => { const m = film(k); if (m && r[k] > n) a.push(li(th(m), esc(T(m)), prog(m) ? prog(m) + '% үзсэн' : 'Түрээс', cd(r[k]), '#/watch/' + m.id)); });
    const mine = orders().filter(o => o.uid === u.id), sv = S.get('save', []).map(film).filter(m => m && !m.off && (!m.x || ageOk()));
    return `<section class="w pg"><div class="sh"><h1>Миний</h1><p style="font-weight:680"><span class="n">${esc(u.phone || u.email)}</span>, <span class="soft n">ID ${esc(u.id)}</span>${REAL && u.admin ? ' <a class="b sm" href="#/admin" style="margin-left:12px">Админ</a>' : ''} <button class="lk" type="button" id="out" style="margin-left:12px">Гарах</button></p></div>
      <div class="two" style="margin-top:44px"><div><h2>Нээлттэй</h2>${a.length ? `<ul class="ls">${a.join('')}</ul>` : `<p class="sub">Одоогоор юу ч нээгээгүй байна.</p><div class="go"><a class="b" href="#/movies">Кино сонгох</a><a class="b vip" href="#/packages">VIP болох</a></div>`}
        ${mine.length ? `<h2 style="margin-top:56px">Захиалга</h2><ul class="ls">${mine.slice(0, 12).map(o => li(th(artOf(o)), esc(o.title), `<span class="n">${esc(o.code)}, ${dt(o.at, true)}, ${money(o.price)}</span>`, `<span class="sg ${o.status}">${ST[o.status]}</span>`, o.status === 'pending' || o.status === 'review' ? '#/pay/' + encodeURIComponent(o.code) : '')).join('')}</ul>` : ''}</div>
      <div><h2>Тохиргоо</h2><div style="margin-top:14px"><label class="st-row"><span><b>Шинэ киноны мэдэгдэл</b><small>Кино ороход утсанд ирнэ</small></span><input type="checkbox" class="sw" id="pt"${S.get('push', false) ? ' checked' : ''}></label><div class="st-row"><span><b>Төхөөрөмж</b><small>Нэг бүртгэлээр ${maxd()} төхөөрөмж</small></span><b class="n">${REAL ? S.get('dev', 1) : 1} / ${maxd()}</b></div><div class="st-row"><span><b>Гэрэлтэй, харанхуй горим</b><small>Энэ төхөөрөмж дээр санана</small></span><button class="b s sm" type="button" data-theme>Солих</button></div><div class="st-row"><span><b>PIN солих</b><small>SMS кодоор баталгаажуулна</small></span><button class="lk" type="button" id="cp">Солих</button></div>${REAL && !u.admin ? '<div class="st-row"><span><b>Бүртгэл устгах</b><small>Дугаар, эрх, төхөөрөмж бүгд устна</small></span><button class="lk" type="button" id="dacc">Устгах</button></div>' : ''}</div></div></div></section>
      ${sv.length ? `<section class="w sec"><h2>Дараа үзэх</h2>${row(sv)}</section>` : ''}`;
  }
  function bindMy() { light(pic(CFG.page.my)); on('#out', 'click', () => { if (REAL) { rpc('logout', { _token: tok() }); leave(); } S.del('user'); toast('Гарлаа'); go('#/'); }); on('#pt', 'change', (e, t) => { if (t.checked) push(); else if (REAL) pushOff(); else S.set('push', false); }); on('#dacc', 'click', () => { openDlg('<h3 id="dlgT">Бүртгэлээ устгах уу?</h3><p style="margin-top:10px">Нээлттэй байгаа кино, багцын эрх хамт устна. Буцаах боломжгүй.</p><div class="go"><button class="b" type="button" id="dy">Устгах</button><button class="b s" type="button" data-close>Болих</button></div>'); on('#dy', 'click', async (e, b) => { b.disabled = true; const x = await rpc('delete', { _token: tok() }); closeDlg(); if (x.error) return toast(x.error); leave(); S.del('lastPhone'); toast('Бүртгэл устлаа'); go('#/'); }); }); on('#cp', 'click', () => { if (REAL && !user().phone) return toast('Google-ээр нэвтэрсэн бүртгэлд PIN хэрэггүй'); if (REAL) { S.set('lastPhone', user().phone); S.set('setpin', true); rpc('logout', { _token: tok() }); leave(); return go('#/login?next=/my'); } const u = user(), us = S.get('users', {}); if (!u.phone) return toast('Google-ээр нэвтэрсэн бүртгэлд PIN хэрэггүй'); if (us[u.phone]) { delete us[u.phone].pin; S.set('users', us); } S.set('lastPhone', u.phone); S.del('user'); go('#/login?next=/my'); }); }

  /* ---------- эзний оруулсан кино: энэ хөтчийн санд (бодит сайтад серверт) ---------- */
  const DB = () => new Promise((ok, no) => { const r = indexedDB.open('ktv', 1); r.onupgradeneeded = () => r.result.createObjectStore('films', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = async (mode, fn) => { const d = await DB(); return new Promise((ok, no) => { const t = d.transaction('films', mode), q = fn(t.objectStore('films')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); };
  const hang = (id, b) => { Object.values(URLS[id] || {}).forEach(u => URL.revokeObjectURL(u)); URLS[id] = {}; Object.keys(b).forEach(k => { if (b[k]) URLS[id][k] = URL.createObjectURL(b[k]); }); };
  async function loadOwn() { if (REAL) return; try { const l = await tx('readonly', o => o.getAll()); l.forEach(r => hang(r.id, r.b)); FILMS = window.KTV_FILMS.concat(l.map(r => r.m.v === 2 ? r.m : Object.assign({}, r.m, { L: 0 }))); } catch (e) { /* хувийн горимд сан байхгүй */ } }

  /* ---------- админ: кино нэмэх ---------- */
  const DR = 999999; let wk = null, que = [], draft = null, busy = false;
  function work(file, step) {
    if (!wk) wk = new Worker('lib/cut.worker.js?v=12');
    return new Promise((ok, no) => { wk.onmessage = e => { const d = e.data; if (d.done) ok(d.done); else if (d.err) { wk.terminate(); wk = null; no(new Error(d.err)); } else step(d.p, d.t); }; wk.onerror = () => { wk = null; no(new Error('worker')); }; wk.postMessage({ file }); });
  }
  let pre = null;
  const addPage = () => `<div id="ad0">${pre ? `<div class="one" style="margin:0 0 22px"><p><b>${esc(pre.n)}</b> киноны постерийг оруулна уу. Нэр, хугацаа, видео нь өөрөө бөглөгдөнө.</p><button class="b s sm" type="button" id="prx">Болих</button></div>` : ''}<label class="dz" id="dz">${I.add}<b>Постероо энд тавь</b><span>Эсвэл дарж сонгоно. Хэд хэдийг зэрэг сонгож болно.</span><input type="file" id="fi" accept="image/*" multiple class="sr"></label><p class="nt">Дүрийг таслах, өнгө сонгох, 3D болгох ажлыг сайт өөрөө хийнэ. Төлбөр, кредит шаардахгүй.</p></div><div id="ad1"></div>`;
  /* өмнөх хувилбараар орсон постерыг шинэ хэрэгслээр дахин хийнэ */
  async function redo() {
    if (busy || draft) return; let l = []; try { l = (await tx('readonly', o => o.getAll())).filter(r => r.m.v !== 2 && r.b && r.b.p); } catch (e) { return; } if (!l.length) return; busy = true;
    for (const r of l) try { const { col, L, ar, ms, cover, e, bt, top, px, v, ...b } = await work(r.b.p, () => {}), m = Object.assign({}, r.m, { v, L, e, bt, top, px, ar }); await tx('readwrite', o => o.put({ id: r.id, m, b })); hang(r.id, b); FILMS = FILMS.map(x => x.id === r.id ? m : x); } catch (e) { break; }
    busy = false; if (que.length) next(); else toast('Өмнө оруулсан постеруудыг шинэчиллээ');
  }
  function bindAdd() {
    redo(); on('#prx', 'click', () => { pre = null; render(); });
    const take = l => { l = [...l].filter(f => /^image\//.test(f.type)); if (!l.length) return toast('Зургийн файл сонгоно уу'); que.push(...l); if (!busy && !draft) next(); else { toast(l.length + ' постер дараалалд орлоо'); left2(); } };
    on('#fi', 'change', (e, i) => { take(i.files); i.value = ''; }); const dz = $('#dz');
    ['dragover', 'dragenter'].forEach(x => dz.addEventListener(x, e => { e.preventDefault(); dz.classList.add('ov'); })); ['dragleave', 'drop'].forEach(x => dz.addEventListener(x, e => { e.preventDefault(); dz.classList.remove('ov'); })); dz.addEventListener('drop', e => take(e.dataTransfer.files));
    if (draft) form();
  }
  const left2 = () => { const e = $('#qn'); if (e) e.textContent = que.length ? 'Дараалалд ' + que.length + ' постер байна.' : ''; };
  async function next() {
    const f = que.shift(), bx = $('#ad1'); if (!f || !bx) return; busy = true; draft = null; $('#ad0').hidden = true;
    const u = URL.createObjectURL(f); bx.innerHTML = `<div class="nw"><div><img src="${u}" alt="Таны постер" style="width:100%;border-radius:28px"></div><div>${LD('big')}<h2 id="stp" style="margin-top:22px">Уншиж байна</h2><div class="pgb"><i style="transform:scaleX(.02)"></i></div><p class="nt">Эхний постерт хэрэгсэл татах тул 1 минут орчим, дараагийнх нь 10–20 секунд болно.</p></div></div>`;
    try {
      const r = await work(f, (p, t) => { const b = $('.pgb i'), h = $('#stp'); if (b) { b.style.transform = `scaleX(${p})`; h.textContent = t; } });
      const { col, L, ar, ms, cover, e, bt, top, px, v, ...b } = r;
      draft = { b, col, L0: L, m: { v, e, bt, top, px, id: DR, own: 1, off: 1, n: '', g: GENRES[0], d: '', p: 3900, s: '', room: col[0].room, lit: col[0].lit, L, ar, hero: 1 } }; if (pre) { Object.assign(draft.m, { n: pre.n, d: pre.d || '', video: pre.v, p: 5000 }); pre = null; } hang(DR, b);
    } catch (e) { busy = false; if ($('#ad1')) { $('#ad0').hidden = false; $('#ad1').innerHTML = '<p class="er" style="margin-top:20px">Энэ постерийг боловсруулж чадсангүй. Компьютерийн Chrome дээр дахин оролдоорой.</p>'; } return; }
    busy = false; if ($('#ad1')) form();
  }
  function form() {
    const bx = $('#ad1'), d = draft, m = d.m; $('#ad0').hidden = true;
    const view = () => { FILMS = FILMS.filter(x => x.id !== DR).concat(m); light(m); $('#pvw').innerHTML = screen(m, { plain: true }); const t = $('#pvs'); if (t) t.innerHTML = stage(Object.assign({}, m, { n: m.n || 'Киноны нэр' }), 0, meta(m)); };
    bx.innerHTML = `<div class="nw"><div><div class="pvw" id="pvw" style="margin-top:44px"></div></div><div>
      <div class="fd" style="margin-top:0"><label for="an">Киноны нэр</label><input class="in" id="an" maxlength="70" value="${esc(m.n)}" autocomplete="off"></div>
      <div class="f2"><div class="fd"><label for="ag">Төрөл</label><select class="in" id="ag">${GENRES.map(g => `<option${g === m.g ? ' selected' : ''}>${g}</option>`).join('')}</select></div><div class="fd"><label for="ap">Үнэ, ₮</label><input class="in n" id="ap" type="number" min="0" step="100" value="${m.p}"></div></div>
      <div class="fd"><label for="as">Товч агуулга</label><textarea class="in" id="as" maxlength="260">${esc(m.s)}</textarea></div>
      <div class="fd"><span class="lb" id="cl">Өрөөний өнгө</span><div class="sws" role="group" aria-labelledby="cl">${d.col.map((c, i) => `<button type="button" data-c="${i}" aria-pressed="${c.room === m.room}" aria-label="Өнгө ${i + 1}" style="background:${c.room}"></button>`).join('')}</div></div>
      <div style="margin-top:22px"><label class="st-row"><span><b>Дүр хүрээнээс гарах</b><small>${d.L0 ? 'Толгой нь хүрээнээс дээш гарч 3D харагдана' : 'Энэ постер дээр толгойнууд захад тулж тайрагдсан тул хавтгай, цэвэрхэн гарна'}</small></span><input type="checkbox" class="sw" id="al"${m.L ? ' checked' : ''}${d.L0 ? '' : ' disabled'}></label>
      <label class="st-row"><span><b>Нүүр хуудасны дээр гаргах</b><small>Том дэлгэцэнд ээлжилж харагдана</small></span><input type="checkbox" class="sw" id="ah"${m.hero ? ' checked' : ''}></label>
      <label class="st-row"${X18 ? '' : ' hidden'}><span><b>18+ кино</b><small>Нүүр хуудас, хайлтад гарахгүй</small></span><input type="checkbox" class="sw" id="ax"${m.x ? ' checked' : ''}></label></div>
      ${REAL ? `<div class="fd" id="vsb" hidden><label for="vs">Видео сонгох</label><select class="in" id="vs"></select></div><div class="f2"><div class="fd"><label for="av">Bunny Video ID</label><input class="in n" id="av" maxlength="200" placeholder="xxxxxxxx-xxxx-..." autocomplete="off" spellcheck="false" value="${esc(m.video || '')}"></div><div class="fd"><label for="ad">Үргэлжлэх хугацаа</label><input class="in" id="ad" maxlength="20" placeholder="1 ц 24 мин" value="${esc(m.d)}"></div></div><div class="fd"><span class="lb" id="tl">Баатар, түүх</span><div class="ft3" role="group" aria-labelledby="tl">${[...HEROES, ...STORIES].map(t => `<button type="button" data-tg="${t}" aria-pressed="${tags(m).includes(t)}">${t}</button>`).join('')}</div></div><label class="st-row"><span><b>Удахгүй гарах</b><small>Video ID-г нь дараа оруулна. «Удахгүй» хэсэгт гарч, хүссэн хүнд гармагц нь мэдэгдэнэ</small></span><input type="checkbox" class="sw" id="aw"${m.soon ? ' checked' : ''}></label><p class="nt">Video ID хоосон, «Удахгүй» унтраалттай бол кино нуугдсан хэвээр хадгалагдана.</p>` : ''}<p class="er" id="ae" aria-live="polite"></p><div class="go" style="margin-top:6px"><button class="b" type="button" id="aok">Нийтлэх</button><button class="b s" type="button" id="ano">Болих</button></div><p class="nt" id="qn"></p></div></div>
      ${phone.matches ? '' : '<h3 style="margin-top:56px">Нүүр хуудсанд ингэж харагдана</h3><div class="tv" id="pvs" style="--sh:400px;margin-top:64px"></div>'}`;
    view(); left2();
    const t = () => { const h = $('#pvs h2'); if (h) h.textContent = m.n || 'Киноны нэр'; };
    on('#an', 'input', (e, i) => { m.n = i.value.trim(); t(); }); on('#ag', 'change', (e, i) => { m.g = i.value; }); on('#ap', 'input', (e, i) => { m.p = Math.max(0, Math.round(+i.value || 0)); }); on('#as', 'input', (e, i) => { m.s = i.value.trim(); });
    on('[data-c]', 'click', (e, b) => { const c = d.col[+b.dataset.c]; m.room = c.room; m.lit = c.lit; $$('[data-c]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); view(); });
    on('#al', 'change', (e, i) => { m.L = i.checked ? d.L0 : 0; view(); });
    on('#ah', 'change', (e, i) => { m.hero = i.checked ? 1 : 0; }); on('#ax', 'change', (e, i) => { m.x = i.checked ? 1 : 0; if (m.x) { m.g = '18+'; m.hero = 0; $('#ah').checked = false; } else m.g = $('#ag').value; });
    on('#av', 'input', (e, i) => { m.video = i.value.trim(); }); on('#ad', 'input', (e, i) => { m.d = i.value.trim(); }); on('#aw', 'change', (e, i) => { m.soon = i.checked ? 1 : 0; }); on('[data-tg]', 'click', (e, b) => { const t = b.dataset.tg, h = tags(m).includes(t); m.tg = h ? tags(m).filter(x => x !== t) : [...tags(m), t]; b.setAttribute('aria-pressed', String(!h)); });
    if (REAL) act('lib').then(l => {
      const g = [['MBTV folder дахь шинэ видео', l.folder || []], ['MME-ийн бэлэн видео', l.mme || []]].filter(x => x[1].length), sl = $('#vs'); if (!g.length || !sl) return;
      sl.innerHTML = '<option value="">Жагсаалтаас сонгоно</option>' + g.map(([h, a]) => `<optgroup label="${h}">${a.map(v => `<option value="${esc(v.v)}" data-n="${esc(v.n)}" data-d="${esc(v.d)}"${v.v === m.video ? ' selected' : ''}>${esc(v.n)}${v.d ? ', ' + esc(v.d) : ''}${v.ok === false ? ' (боловсруулж байна)' : ''}</option>`).join('')}</optgroup>`).join(''); $('#vsb').hidden = false;
      let last = m.video ? m.n : ''; on(sl, 'change', () => { const o = sl.selectedOptions[0]; m.video = $('#av').value = sl.value; if (!sl.value) return; if (o.dataset.d) m.d = $('#ad').value = o.dataset.d; if (!m.n || m.n === last) { m.n = $('#an').value = last = o.dataset.n; t(); } });
    });
    const off = () => { FILMS = FILMS.filter(x => x.id !== DR); draft = null; if (que.length) next(); else { $('#ad1').innerHTML = ''; $('#ad0').hidden = false; } };
    on('#ano', 'click', off);
    on('#aok', 'click', async (e, b) => {
      if (!m.n) { $('#ae').textContent = 'Киноны нэрээ бичнэ үү.'; $('#an').focus(); return; }
      if (REAL) return pubReal(d, m, b);
      b.disabled = true; const id = Math.max(1000, ...FILMS.filter(x => x.id !== DR).map(x => x.id)) + 1, fm = Object.assign({}, m, { id }); delete fm.off;
      try { await tx('readwrite', o => o.put({ id, m: fm, b: d.b })); } catch (x) { b.disabled = false; $('#ae').textContent = 'Энэ хөтөч зураг хадгалахыг зөвшөөрсөнгүй. Энгийн (нууц биш) цонхонд оролдоорой.'; return; }
      hang(id, d.b); FILMS = FILMS.filter(x => x.id !== DR).concat(fm); draft = null; toast('«' + fm.n + '» нийтлэгдлээ');
      if (que.length) next(); else go(fm.x ? '#/18' : fm.hero ? '#/' : '#/m/' + id);
    });
  }

  /* ---------- админ ---------- */
  function admin(q) {
    const t = q.t || 'orders', ol = orders(), pd = ol.filter(o => o.status === 'paid'), rv = ol.filter(o => o.status === 'review').length;
    const tabs = [['orders', 'Захиалга' + (rv ? ` (${rv})` : '')], ['add', 'Кино нэмэх'], ['films', 'Кинонууд'], ['plans', 'Багц'], ['users', 'Хэрэглэгч'], ['set', 'Тохиргоо']]; let b = '';
    if (t === 'orders') {
      const pg = Math.max(1, +q.p || 1), ps = Math.max(1, Math.ceil(ol.length / 10));
      b = ol.length ? `<div class="tw"><table class="tl"><thead><tr><th>Код</th><th>Хэрэглэгч</th><th>Захиалга</th><th>Дүн</th><th>Огноо</th><th>Төлөв</th><th></th></tr></thead><tbody>${ol.slice((pg - 1) * 10, pg * 10).map(o => `<tr><td class="n"><b>${esc(o.code)}</b></td><td class="n">${esc(o.who)}</td><td>${esc(o.title)}</td><td class="n">${money(o.price)}</td><td class="n">${dt(o.at, true)}</td><td><span class="sg ${o.status}">${ST[o.status]}</span></td><td>${/pending|review/.test(o.status) ? `<button class="b sm" type="button" data-ok="${esc(o.code)}">Батлах</button><button class="b s sm" type="button" data-no="${esc(o.code)}">Цуцлах</button>` : ''}</td></tr>`).join('')}</tbody></table></div>${ps > 1 ? `<div class="ft2" style="margin-left:0;padding:0">${Array.from({ length: ps }, (_, i) => `<button type="button" data-pg="${i + 1}" aria-pressed="${i + 1 === pg}">${i + 1}</button>`).join('')}</div>` : ''}` : '<p class="sub">Захиалга алга. Кино түрээслэх эсвэл багц сонгоход энд гарна.</p>';
    } else if (t === 'add') b = addPage();
    else if (t === 'films') b = `<div class="go" style="margin:0 0 20px"><a class="b" href="#/admin?t=add">${I.add}Кино нэмэх</a></div><div class="tw"><table class="tl"><thead><tr><th></th><th>Кино</th><th>Үнэ, ₮</th><th>Өрөөний өнгө</th><th>Нүүрт</th>${X18 ? '<th>18+</th>' : ''}<th>Харагдах</th><th></th></tr></thead><tbody>${all().filter(m => m.id !== DR).sort((a, b) => b.id - a.id).map(m => `<tr><td><span class="im" style="display:block">${th(m)}</span></td><td><b>${esc(T(m))}</b><br><span class="soft">${esc(m.g)}</span></td><td><input class="in n" type="number" min="0" step="100" value="${m.p}" data-f="p" data-id="${m.id}" aria-label="${esc(T(m))} үнэ"></td><td><input type="color" value="${m.room}" data-f="room" data-id="${m.id}" aria-label="${esc(T(m))} өнгө"></td>${[['hero', m.hero, m.x], ...(X18 ? [['x', m.x]] : []), ['on', !m.off]].map(([k, v, d]) => `<td><input type="checkbox" class="sw" data-f="${k}" data-id="${m.id}"${v ? ' checked' : ''}${d ? ' disabled' : ''} aria-label="${esc(T(m))} ${{ hero: 'нүүрт гаргах', x: '18+', on: 'харагдах' }[k]}"></td>`).join('')}<td>${m.own ? `<button class="lk" type="button" data-dl="${m.id}">Устгах</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
    else if (t === 'plans') b = `<div class="tw"><table class="tl" style="min-width:0"><thead><tr><th>Багц</th><th>Хоног</th><th>Үнэ, ₮</th></tr></thead><tbody>${plans().map(p => `<tr><td><b>${pname(p)}</b></td><td class="n">${p.days}</td><td><input class="in n" type="number" min="0" step="100" value="${p.price}" data-pp="${p.id}" aria-label="${pname(p)} үнэ"></td></tr>`).join('')}</tbody></table></div>`;
    else if (t === 'users') { const us = S.get('users', {}), k = Object.keys(us); b = k.length ? `<ul class="ls">${k.map(h => `<li style="grid-template-columns:minmax(0,1fr) auto"><div><b class="n">${esc(h)}</b><small class="n">ID ${esc(us[h].id)}, ${dt(us[h].at || Date.now())}${us[h].pin ? ', PIN-тэй' : ''}</small></div><div class="r"><button class="b s sm" type="button" data-gr="${esc(h)}">Эрх олгох</button></div></li>`).join('')}</ul>` : '<p class="sub">Утсаар нэвтэрсэн хэрэглэгч алга.</p>'; }
    else b = `<div style="max-width:640px"><label class="st-row"><span><b>Засварын горим</b><small>Асаахад хэрэглэгчид «Түр засвартай» хуудас харна</small></span><input type="checkbox" class="sw" id="mt"${over().maint ? ' checked' : ''}></label><div class="st-row"><span><b>Демо цэвэрлэх</b><small>Захиалга, хэрэглэгч, өөрчлөлт бүгд арилна</small></span><button class="b s sm" type="button" id="wp">Цэвэрлэх</button></div></div>`;
    return `<section class="w pg"><h1>Админ</h1><p class="sub">Демо. Өөрчлөлт зөвхөн энэ хөтөч дээр хадгалагдана.</p><div class="ad"><nav aria-label="Админ цэс">${tabs.map(x => `<a href="#/admin?t=${x[0]}"${x[0] === t ? ' aria-current="page"' : ''}>${x[1]}</a>`).join('')}</nav><div style="min-width:0"><div class="kp"><div><span>Орлого</span><b class="n">${money(pd.reduce((s, o) => s + o.price, 0))}</b></div><div><span>Төлсөн</span><b class="n">${pd.length}</b></div><div><span>Шалгах</span><b class="n">${rv}</b></div><div><span>Хэрэглэгч</span><b class="n">${Object.keys(S.get('users', {})).length}</b></div></div>${b}</div></div></section>`;
  }
  function bindAdmin(q) {
    light(pic(CFG.page.admin)); if (q.t === 'add') bindAdd();
    on('[data-dl]', 'click', (e, b) => { const m = film(b.dataset.dl); openDlg(`<h3 id="dlgT">«${esc(T(m))}» киног устгах уу?</h3><p style="margin-top:10px">Буцаах боломжгүй.</p><div class="go"><button class="b" type="button" id="dy">Устгах</button><button class="b s" type="button" data-close>Болих</button></div>`); on('#dy', 'click', async () => { await tx('readwrite', o => o.delete(m.id)); FILMS = FILMS.filter(x => x.id !== m.id); closeDlg(); render(); }); });
    on('[data-ok]', 'click', (e, b) => { const o = order(b.dataset.ok); paid(o, 'admin'); toast(o.code + ' батлагдлаа, эрх нээгдлээ'); render(); }); on('[data-no]', 'click', (e, b) => { const o = order(b.dataset.no); o.status = 'cancel'; saveOrder(o); render(); }); on('[data-pg]', 'click', (e, b) => go('#/admin?t=orders&p=' + b.dataset.pg));
    on('[data-f]', 'change', (e, i) => { const k = i.dataset.f, id = i.dataset.id; setOver(o => { const f = o.films[id] = o.films[id] || {}; if (k === 'p') f.p = Math.max(0, Math.round(+i.value || 0)); else if (k === 'room') f.room = i.value; else if (k === 'on') f.off = !i.checked; else f[k] = i.checked ? 1 : 0; if (k === 'x' && i.checked) f.hero = 0; }); if (k === 'room') light(film(id)); if (k === 'x') render(); toast('Хадгаллаа'); });
    on('[data-pp]', 'change', (e, i) => { setOver(o => { o.plans[i.dataset.pp] = { price: Math.max(0, Math.round(+i.value || 0)) }; }); toast('Хадгаллаа'); });
    on('[data-gr]', 'click', (e, b) => { const h = b.dataset.gr; openDlg(`<h3 id="dlgT">${esc(h)}</h3><p style="margin-top:8px">Аль багцыг олгох вэ?</p><div class="go">${plans().map(p => `<button class="b s sm" type="button" data-gp="${p.id}">${pname(p)}</button>`).join('')}</div>`); on('[data-gp]', 'click', (e2, g) => { const p = plan(g.dataset.gp), o = { code: newCode(), kind: 'plan', ref: p.id, title: pname(p), price: 0, status: 'pending', method: 'admin', at: Date.now(), who: h, uid: S.get('users', {})[h].id }; saveOrder(o); paid(o, 'admin'); closeDlg(); toast(h + ' дугаарт ' + o.title + ' олголоо'); render(); }); });
    on('#mt', 'change', (e, i) => { setOver(o => { o.maint = i.checked; }); toast(i.checked ? 'Засварын горим асаалаа' : 'Сайт нээлттэй боллоо'); });
    on('#wp', 'click', () => { openDlg('<h3 id="dlgT">Демо цэвэрлэх үү?</h3><p style="margin-top:10px">Захиалга, хэрэглэгч, өөрчлөлт бүгд арилна. Буцаах боломжгүй.</p><div class="go"><button class="b" type="button" id="wy">Цэвэрлэх</button><button class="b s" type="button" data-close>Болих</button></div>'); on('#wy', 'click', () => { ['user', 'users', 'orders', 'rent', 'plans', 'over', 'prog', 'notices', 'age', 'promoSeen', 'smsUntil', 'smsFor', 'lastPhone', 'push', 'pushAsked', 'iab', 'save', 'want', 'gifts'].forEach(S.del); tx('readwrite', o => o.clear()).catch(() => {}); FILMS = window.KTV_FILMS; closeDlg(); toast('Цэвэрлэлээ'); go('#/'); }); });
  }
  /* ---------- жинхэнэ админ ---------- */
  const act = async (a, p) => { const x = await rpc('admin', { _token: tok(), _a: a, _p: p || {} }); if (x.error) toast(x.error); return x; };
  const ask = (h, p, y, fn) => { openDlg(`<h3 id="dlgT">${h}</h3>${p ? `<p style="margin-top:10px">${p}</p>` : ''}<div class="go"><button class="b" type="button" id="yy">${y}</button><button class="b s" type="button" data-close>Болих</button></div>`); on('#yy', 'click', async (e, b) => { b.disabled = true; await fn(); closeDlg(); }); };
  const AT = [['home', 'Орлого'], ['orders', 'Захиалга'], ['films', 'Кинонууд'], ['pick', 'Бэлэн кино'], ['add', 'Кино нэмэх'], ['plans', 'Багц'], ['users', 'Хэрэглэгч'], ['notes', 'Мэдэгдэл'], ['set', 'Тохиргоо']];
  const adm = q => { const t = q.t || 'home'; return `<section class="w pg"><h1>Админ</h1><div class="ad"><nav aria-label="Админ цэс">${AT.map(x => `<a href="#/admin?t=${x[0]}"${x[0] === t ? ' aria-current="page"' : ''}>${x[1]}</a>`).join('')}</nav><div style="min-width:0" id="adb">${t === 'add' ? addPage() : `<div class="qw">${LD('big')}</div>`}</div></div></section>`; };
  const pages = (n, pg) => { const k = Math.max(1, Math.ceil(n / 30)); return k > 1 ? `<div class="go" style="align-items:center"><button class="b s sm" type="button" data-go="${pg - 1}"${pg < 2 ? ' disabled' : ''}>Өмнөх</button><span class="n">${pg} / ${k}</span><button class="b s sm" type="button" data-go="${pg + 1}"${pg >= k ? ' disabled' : ''}>Дараах</button></div>` : ''; };
  const VIA = { qpay: 'QPay', manual: 'Гараар', grant: 'Үнэгүй эрх' };
  function bindAdm(q) {
    light(pic(CFG.page.admin)); const t = q.t || 'home', bx = $('#adb'), put = h => { if (bx.isConnected) bx.innerHTML = h; return bx.isConnected; }; if (t === 'add') return bindAdd();
    const qs = o => '#/admin?' + Object.entries(Object.assign({ t }, o)).filter(x => x[1]).map(x => x[0] + '=' + encodeURIComponent(x[1])).join('&');
    const flow = { home: async () => {
      const x = await act('home'); if (x.error) return; const by = {}; x.days.forEach(d => { by[d.day] = d; }); const key = i => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ulaanbaatar' }).format(new Date(Date.now() - i * 864e5)), L = Array.from({ length: 30 }, (_, i) => by[key(i)] || { day: key(i), n: 0, sum: 0, plan: 0 }), sum = a => a.reduce((s, d) => s + d.sum, 0), mx = Math.max(1, ...L.map(d => d.sum)), mo = key(0).slice(0, 7);
      put(`<div class="kp">${[['Өнөөдөр', money(L[0].sum)], ['Өчигдөр', money(L[1].sum)], ['7 хоног', money(sum(L.slice(0, 7)))], ['Энэ сар', money(sum(x.days.filter(d => d.day.startsWith(mo))))], ['Хэрэглэгч', x.users + (x.today_users ? ` (+${x.today_users})` : '')], ['Идэвхтэй багц', x.vip], ['Дансаар шалгах', x.review], ['Өнөөдрийн SMS', x.sms]].map(k => `<div><span>${k[0]}</span><b class="n">${k[1]}</b></div>`).join('')}</div>
        ${x.novideo ? `<p class="nt" style="margin-bottom:22px">${x.novideo} кинонд бичлэг алга. <a class="lk" href="#/admin?t=films">Кинонууд</a> хэсгээс Video ID-г нь оруулна.</p>` : ''}<h2>Өдөр бүрийн орлого</h2><ul class="dy">${L.map(d => `<li><span class="n">${d.day.slice(5).replace('-', '.')}</span><i style="--w:${(d.sum / mx * 100).toFixed(1)}%"></i><b class="n">${money(d.sum)}</b><small class="n">${d.n ? d.n + ' төлбөр' : ''}</small></li>`).join('')}</ul>
        ${x.top.length ? `<h2 style="margin-top:44px">30 хоногт хамгийн их зарагдсан</h2><ul class="ls">${x.top.map(o => `<li style="grid-template-columns:minmax(0,1fr) auto"><b>${esc(o.title)}</b><div class="r n">${o.n} удаа, ${money(o.sum)}</div></li>`).join('')}</ul>` : ''}`);
    }, orders: async () => {
      const pg = Math.max(1, +q.p || 1), x = await act('orders', { q: q.q || '', status: q.s || '', page: pg }); if (x.error) return;
      if (!put(`<form class="ff" id="of"><input class="in" id="oq" placeholder="Код, утас, имэйл, кино, дүн" value="${esc(q.q || '')}" autocomplete="off"><select class="in" id="os" aria-label="Төлөв">${[['', 'Бүгд'], ['pending', 'Төлөөгүй'], ['review', 'Дансаар шалгах'], ['paid', 'Төлсөн'], ['cancel', 'Цуцалсан'], ['grant', 'Үнэгүй эрх']].map(o => `<option value="${o[0]}"${o[0] === (q.s || '') ? ' selected' : ''}>${o[1]}</option>`).join('')}</select><button class="b sm">Хайх</button></form><p class="nt">Нийт ${x.total} захиалга</p>
        <div class="tw"><table class="tl"><thead><tr><th>Код</th><th>Хэрэглэгч</th><th>Захиалга</th><th>Дүн</th><th>Огноо</th><th>Төлөв</th><th></th></tr></thead><tbody>${x.rows.map(o => `<tr><td class="n"><b>${esc(o.code)}</b></td><td class="n">${esc(o.who)}</td><td>${esc(o.title)}</td><td class="n">${money(o.price)}</td><td class="n">${dt(o.paidAt || o.at, true)}</td><td><span class="sg ${o.status}">${ST[o.status]}</span>${o.via ? `<br><small class="soft">${VIA[o.via] || o.via}</small>` : ''}</td><td>${o.status !== 'paid' ? `<button class="b sm" type="button" data-ok="${esc(o.code)}">Батлах</button>${o.status !== 'cancel' ? `<button class="b s sm" type="button" data-no="${esc(o.code)}">Цуцлах</button>` : ''}` : ''}</td></tr>`).join('') || '<tr><td colspan="7">Захиалга алга.</td></tr>'}</tbody></table></div>${pages(x.total, pg)}`)) return;
      const f = e => { if (e) e.preventDefault(); go(qs({ q: $('#oq').value.trim(), s: $('#os').value })); }; on('#of', 'submit', f); on('#os', 'change', () => f()); on('[data-go]', 'click', (e, b) => go(qs({ q: q.q, s: q.s, p: b.dataset.go })));
      on('[data-ok]', 'click', (e, b) => ask(b.dataset.ok + ' захиалгыг батлах уу?', 'Эхлээд QPay-ээс шалгана. Төлөгдөөгүй бол гараар баталсан гэж бүртгээд эрхийг нээнэ.', 'Батлах', async () => { const r = await act('approve', { code: b.dataset.ok }); if (!r.error) { toast(r.via === 'qpay' ? 'QPay-ээр төлсөн байсан, эрх нээгдлээ' : 'Гараар баталлаа, эрх нээгдлээ'); flow.orders(); } }));
      on('[data-no]', 'click', async (e, b) => { b.disabled = true; const r = await act('cancel', { codes: [b.dataset.no] }); if (!r.error) flow.orders(); });
    }, films: async () => {
      const x = await act('films'); if (x.error) return; const im = {}; FILMS.forEach(m => { im[m.id] = m; }); x.rows = x.rows.filter(m => !m.off || m.id > 1000);
      if (!put(`<div class="go" style="margin:0 0 20px"><a class="b" href="#/admin?t=pick">${I.add}Бэлэн киноноос нэмэх</a><a class="b s" href="#/admin?t=add">Шинэ кино нэмэх</a></div><input class="in" id="fq" placeholder="Нэрээр хайх" autocomplete="off"><div class="tw" style="margin-top:14px"><table class="tl"><thead><tr><th></th><th>Кино</th><th>Үнэ, ₮</th><th>Bunny Video ID</th><th>Баатар, түүх</th><th>Үзсэн, авсан</th><th>Нүүрт</th>${X18 ? '<th>18+</th>' : ''}<th>Удахгүй</th><th>Харагдах</th></tr></thead><tbody>${x.rows.map(m => `<tr data-n="${esc(m.n.toLowerCase())}"><td><span class="im" style="display:block">${im[m.id] ? th(im[m.id]) : ''}</span></td><td><input class="in" value="${esc(m.n)}" data-u="name" data-id="${m.id}" aria-label="Нэр" style="min-width:210px"></td><td><input class="in n" type="number" min="100" step="100" value="${m.p}" data-u="price" data-id="${m.id}" aria-label="Үнэ"></td><td><input class="in n" value="${esc(m.video || '')}" data-u="video" data-id="${m.id}" aria-label="Video ID" placeholder="Бичлэг алга" style="min-width:190px;font-size:13px"></td><td><input class="in" value="${esc((m.tags || []).join('; '))}" data-u="tags" data-id="${m.id}" aria-label="Баатар, түүх" placeholder="Мафи; Өшөө авалт" style="min-width:200px;font-size:14px"></td><td class="n">${m.seen}, ${m.sold}${m.wait ? `<br><small class="soft">${m.wait} хүн хүлээж байна</small>` : ''}</td>${[['hero', im[m.id] && im[m.id].hero, m.x], ...(X18 ? [['adult', m.x]] : []), ['soon', m.soon], ['off', !m.off]].map(([k, v, d]) => `<td><input type="checkbox" class="sw" data-u="${k}" data-id="${m.id}"${v ? ' checked' : ''}${d ? ' disabled' : ''} aria-label="${{ hero: 'Нүүрт гаргах', adult: '18+', soon: 'Удахгүй', off: 'Харагдах' }[k]}"></td>`).join('')}</tr>`).join('')}</tbody></table></div>`)) return;
      on('#fq', 'input', (e, i) => { const v = i.value.trim().toLowerCase(); $$('tr[data-n]').forEach(r => { r.hidden = !!v && !r.dataset.n.includes(v); }); });
      on('[data-u]', 'change', async (e, i) => { const k = i.dataset.u, v = k === 'off' ? !i.checked : i.type === 'checkbox' ? i.checked : k === 'price' ? Math.round(+i.value || 0) : k === 'tags' ? i.value.split(';').map(t => t.trim()).filter(Boolean) : i.value.trim(); i.disabled = true; const r = await act('film', { id: +i.dataset.id, [k]: v }); i.disabled = false; if (r.error) { if (i.type === 'checkbox') i.checked = !i.checked; return; } toast('Хадгаллаа'); catAt = 0; cat(); });
    }, pick: async () => {
      const [x, l] = await Promise.all([act('films'), act('lib')]); if (x.error) return; const im = {}; FILMS.forEach(m => { im[m.id] = m; });
      const all0 = x.rows.filter(m => m.video && !m.x && m.id <= 1000 && im[m.id]), miss = l.mme || [], on0 = () => all0.filter(m => !m.off).length; let f = q.s || 'off';
      if (!put(`<p class="sub" style="max-width:640px">Постер, видео нь бэлэн кинонууд. «Нэмэх» дармагц сайтад гарч, шууд тоглоно.</p><p class="nt">Эдгээр бичлэг дотор MME-ийн лого шингэсэн байгаа.</p>
        <input class="in" id="fq" placeholder="Нэрээр хайх" autocomplete="off" style="margin-top:18px"><div class="ft2" role="group" aria-label="Шүүх" style="margin-left:0;padding-left:0"><button type="button" data-pf="off"></button><button type="button" data-pf="on"></button></div><div class="go" style="margin:0 0 6px"><button class="b s sm" type="button" id="pall"></button></div><div class="pkg" id="pgr"></div>
        ${miss.length ? `<h2 style="margin-top:56px">Постер хэрэгтэй</h2><p class="sub">Видео нь бэлэн, постерийг нь оруулаад нэмнэ.</p><ul class="ls">${miss.map((m, i) => `<li style="grid-template-columns:minmax(0,1fr) auto"><div><b>${esc(m.n)}</b><small>${esc(m.d)}</small></div><div class="r"><button class="b s sm" type="button" data-mi="${i}">Постер оруулах</button></div></li>`).join('')}</ul>` : ''}`)) return;
      const draw = () => {
        const s = $('#fq').value.trim().toLowerCase(), L = all0.filter(m => (f === 'on') === !m.off && m.n.toLowerCase().includes(s)), n = on0();
        $$('[data-pf]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.pf === f)); b.textContent = b.dataset.pf === 'on' ? `Сайтад байгаа ${n}` : `Нэмээгүй ${all0.length - n}`; });
        const pa = $('#pall'); pa.hidden = !L.length; pa.textContent = (f === 'on' ? 'Энд байгаа бүгдийг хасах' : 'Энд байгаа бүгдийг нэмэх') + ` (${L.length})`; pa._ids = L.map(m => m.id);
        $('#pgr').innerHTML = L.map(m => `<div class="pkc"><span class="im"><img src="${src(im[m.id], 'ps')}" alt="" width="440" height="660" loading="lazy"></span><b>${esc(m.n)}</b><small class="n">${m.d ? esc(m.d) + ', ' : ''}${money(m.p)}</small><button class="b sm${f === 'on' ? ' s' : ''}" type="button" data-pi="${m.id}">${f === 'on' ? 'Хасах' : 'Нэмэх'}</button></div>`).join('') || `<p class="sub">${s ? 'Ийм нэртэй кино алга.' : f === 'on' ? 'Сайтад нэмсэн кино алга.' : 'Бүгдийг нэмсэн байна.'}</p>`;
      };
      const set = async (ids, on1) => { const r = await act('show', { ids, on: on1 }); if (r.error) return false; all0.forEach(m => { if (ids.includes(m.id)) m.off = !on1; }); toast(ids.length > 1 ? r.n + (on1 ? ' кино нэмэгдлээ' : ' кино хасагдлаа') : on1 ? 'Сайтад нэмэгдлээ' : 'Сайтаас хасагдлаа'); draw(); catAt = 0; cat(); return true; };
      draw(); on('#fq', 'input', draw); on('[data-pf]', 'click', (e, b) => { f = b.dataset.pf; draw(); });
      on('#pgr', 'click', async e => { const b = e.target.closest('[data-pi]'); if (!b) return; b.disabled = true; if (!await set([+b.dataset.pi], f !== 'on')) b.disabled = false; });
      on('#pall', 'click', (e, b) => { const ids = b._ids, on1 = f !== 'on'; ask(on1 ? ids.length + ' киног сайтад нэмэх үү?' : ids.length + ' киног сайтаас хасах уу?', on1 ? '' : 'Энэ киног худалдаж авсан хүн ч үзэж чадахгүй болно. Дараа нь дахин нэмж болно.', on1 ? 'Нэмэх' : 'Хасах', () => set(ids, on1)); });
      on('[data-mi]', 'click', (e, b) => { pre = miss[+b.dataset.mi]; go('#/admin?t=add'); });
    }, plans: async () => {
      put(`<div class="tw"><table class="tl" style="min-width:0"><thead><tr><th>Багц</th><th>Хоног</th><th>Үнэ, ₮</th></tr></thead><tbody>${plans().map(p => `<tr><td><b>${pname(p)}</b></td><td class="n">${p.days}</td><td><input class="in n" type="number" min="100" step="100" value="${p.price}" data-pp="${p.id}" aria-label="${pname(p)} үнэ"></td></tr>`).join('')}</tbody></table></div>`);
      on('[data-pp]', 'change', async (e, i) => { const r = await act('plan', { id: i.dataset.pp, price: Math.round(+i.value || 0) }); if (!r.error) { toast('Хадгаллаа'); catAt = 0; cat(); } });
    }, users: async () => {
      const pg = Math.max(1, +q.p || 1), x = await act('users', { q: q.q || '', f: q.s || '', page: pg }); if (x.error) return;
      if (!put(`<form class="ff" id="of"><input class="in" id="oq" placeholder="Утас, имэйл, нэр, ID" value="${esc(q.q || '')}" autocomplete="off"><select class="in" id="os" aria-label="Шүүх">${[['', 'Бүгд'], ['vip', 'Багцтай'], ['blocked', 'Хаасан']].map(o => `<option value="${o[0]}"${o[0] === (q.s || '') ? ' selected' : ''}>${o[1]}</option>`).join('')}</select><button class="b sm">Хайх</button></form><p class="nt">Нийт ${x.total} хэрэглэгч</p>
        <ul class="ls">${x.rows.map((u, i) => `<li style="grid-template-columns:minmax(0,1fr) auto"><div><b class="n">${esc(u.phone || u.email)}${u.admin ? ' (админ)' : ''}${u.blocked ? ' (хаасан)' : ''}</b><small class="n">${u.name ? esc(u.name) + ', ' : ''}ID ${esc(u.id)}, ${dt(u.at)}, ${u.dev} төхөөрөмж, нийт ${money(u.spent)}</small>${u.access.map(a => `<small class="n" style="display:block">${esc(a.name)}, ${dt(a.until, true)} хүртэл <button class="lk" type="button" data-rv="${i}" data-k="${a.kind}" data-ref="${esc(a.ref)}">Хаах</button></small>`).join('')}</div><div class="r"><button class="b s sm" type="button" data-us="${i}">Удирдах</button></div></li>`).join('') || '<li><b>Хэрэглэгч алга.</b></li>'}</ul>${pages(x.total, pg)}`)) return;
      const f = e => { if (e) e.preventDefault(); go(qs({ q: $('#oq').value.trim(), s: $('#os').value })); }; on('#of', 'submit', f); on('#os', 'change', () => f()); on('[data-go]', 'click', (e, b) => go(qs({ q: q.q, s: q.s, p: b.dataset.go })));
      on('[data-rv]', 'click', (e, b) => ask('Энэ эрхийг хаах уу?', '', 'Хаах', async () => { const r = await act('revoke', { uid: x.rows[b.dataset.rv].uid, kind: b.dataset.k, ref: b.dataset.ref }); if (!r.error) { toast('Эрх хаагдлаа'); flow.users(); } }));
      on('[data-us]', 'click', (e, b) => { const u = x.rows[b.dataset.us]; openDlg(`<h3 id="dlgT" class="n">${esc(u.phone || u.email)}</h3><div class="fd"><label for="ga">Эрх олгох</label><select class="in" id="ga"><optgroup label="Багц">${plans().map(p => `<option value="p:${p.id}">${pname(p)}</option>`).join('')}</optgroup><optgroup label="Өөр хугацаа"><option value="d:vip">VIP, хоногоор</option>${X18 ? '<option value="d:adult">18+, хоногоор</option>' : ''}</optgroup><optgroup label="Нэг кино, ${RENT_H} цаг">${FILMS.filter(m => m.id !== DR).map(m => `<option value="f:${m.id}">${esc(T(m))}</option>`).join('')}</optgroup></select></div><div class="fd" id="gdw" hidden><label for="gdn">Хоног</label><input class="in n" id="gdn" type="number" min="1" max="3650" value="30"></div><div class="fd"><label for="gn2">Тэмдэглэл</label><input class="in" id="gn2" maxlength="120" placeholder="Заавал биш"></div><div class="go"><button class="b" type="button" id="gg">Олгох</button></div><div class="go" style="margin-top:22px"><button class="b s sm" type="button" id="ud">Төхөөрөмж цэвэрлэх</button><button class="b s sm" type="button" id="ub">${u.blocked ? 'Нээх' : 'Бүртгэл хаах'}</button></div>`);
        on('#ga', 'change', (e, i) => { $('#gdw').hidden = !i.value.startsWith('d:'); }); on('#gg', 'click', async (e, g) => { const [k, v] = $('#ga').value.split(':'), p = { uid: u.uid, note: $('#gn2').value.trim() }; if (k === 'p') p.plan = v; else if (k === 'f') p.film = v; else { p.kind = v; p.days = Math.round(+$('#gdn').value || 0); } g.disabled = true; const r = await act('grant', p); g.disabled = false; if (!r.error) { closeDlg(); toast('Эрх олголоо'); flow.users(); } });
        on('#ud', 'click', async () => { const r = await act('devices', { uid: u.uid }); if (!r.error) { closeDlg(); toast('Бүх төхөөрөмжөөс гаргалаа'); flow.users(); } }); on('#ub', 'click', async () => { const r = await act('block', { uid: u.uid, on: !u.blocked }); if (!r.error) { closeDlg(); toast(u.blocked ? 'Нээлээ' : 'Хаалаа'); flow.users(); } }); });
    }, notes: async () => {
      const x = await act('notes'); if (x.error) return; if (!put(`<p class="sub" style="margin-top:0">Мэдэгдэл авдаг төхөөрөмж: <b class="n">${x.subs}</b>. Шинэ кино нийтлэхэд өөрөө явна.</p><form id="nf" style="max-width:640px"><div class="fd"><label for="nt1">Гарчиг</label><input class="in" id="nt1" maxlength="120"></div><div class="fd"><label for="nt2">Текст</label><textarea class="in" id="nt2" maxlength="500"></textarea></div><div class="fd"><label for="nt3">Дарахад нээгдэх хуудас</label><select class="in" id="nt3"><option value="/#/packages">Багц</option><option value="/#/movies">Бүх кино</option><option value="/">Нүүр</option></select></div><button class="b" type="submit">Бүгдэд илгээх</button></form>${x.rows.length ? `<h2 style="margin-top:44px">Илгээсэн</h2><ul class="ls">${x.rows.map(n => `<li style="grid-template-columns:minmax(0,1fr) auto"><div><b>${esc(n.title)}</b><small>${esc(n.body)}</small></div><div class="r n">${dt(n.at, true)}<br><small>${n.sent == null ? 'илгээж байна' : n.sent + ' төхөөрөмж'}</small></div></li>`).join('')}</ul>` : ''}`)) return;
      on('#nf', 'submit', e => { e.preventDefault(); const p = { title: $('#nt1').value.trim(), body: $('#nt2').value.trim(), url: $('#nt3').value }; if (!p.title) return toast('Гарчгаа бичнэ үү'); ask(`${x.subs} төхөөрөмжид илгээх үү?`, esc(p.title), 'Илгээх', async () => { const r = await act('notify', p); if (!r.error) { toast('Илгээлээ'); setTimeout(flow.notes, 2500); } }); });
    }, set: async () => {
      const x = await act('set'); if (x.error) return; const b = x.bank || {};
      if (!put(`<div style="max-width:680px"><label class="st-row"><span><b>Засварын горим</b><small>Асаахад зочид «Түр засвартай» хуудас харна. Админ сайтаа хэвийн харна.</small></span><input type="checkbox" class="sw" id="s1"${x.maint ? ' checked' : ''}></label>
        <form id="s2"><h2 style="margin-top:34px">Дансаар төлөх</h2><p class="nt">Хоосон бол зөвхөн QPay гарна.</p><div class="f2"><div class="fd"><label for="b1">Банк</label><input class="in" id="b1" value="${esc(b.bank || '')}"></div><div class="fd"><label for="b2">Дансны дугаар</label><input class="in n" id="b2" value="${esc(b.acct || '')}" inputmode="numeric"></div></div><div class="fd"><label for="b3">Хүлээн авагч</label><input class="in" id="b3" value="${esc(b.name || '')}"></div><button class="b s sm" type="submit">Хадгалах</button></form>
        <form id="s3"><h2 style="margin-top:34px">Фэйсбүүк</h2><div class="fd"><label for="f1">Чат эсвэл хуудасны холбоос</label><input class="in" id="f1" value="${esc(x.fb || '')}" placeholder="https://m.me/..."></div><div class="fd"><label for="f2">Meta Pixel ID</label><input class="in n" id="f2" value="${esc(x.pixel || '')}" inputmode="numeric" placeholder="Заавал биш"></div><button class="b s sm" type="submit">Хадгалах</button></form></div>`)) return;
      const save = async (k, v) => { const r = await act('setting', { k, v }); if (!r.error) { catAt = 0; cat(); } return !r.error; };
      on('#s1', 'change', async (e, i) => { if (await save('maint', i.checked)) toast(i.checked ? 'Засварын горим асаалаа' : 'Сайт нээлттэй боллоо'); });
      on('#s2', 'submit', async e => { e.preventDefault(); const a = $('#b2').value.replace(/\s/g, ''); if (await save('bank', a ? { bank: $('#b1').value.trim(), acct: a, name: $('#b3').value.trim() } : null)) toast('Хадгаллаа'); });
      on('#s3', 'submit', async e => { e.preventDefault(); const f = $('#f1').value.trim(), px = $('#f2').value.replace(/\D/g, ''); if (f && !/^https:\/\/(www\.|m\.)?(facebook\.com|m\.me|fb\.com|messenger\.com)\//.test(f)) return toast('Фэйсбүүкийн холбоос оруулна уу'); if (await save('fb', f || null) && await save('pixel', px || null)) toast('Хадгаллаа'); });
    } };
    (flow[t] || flow.home)();
  }
  /* бэлэн болсон постерыг сервер рүү илгээж, киног нийтэлнэ */
  async function pubReal(d, m, b) {
    const er = $('#ae'); er.textContent = ''; if (!(m.p >= 100)) { er.textContent = 'Үнэ 100₮-өөс багагүй байна.'; return; } if (m.video && !/^[0-9a-f-]{36}$|^https:\/\//i.test(m.video)) { er.textContent = 'Video ID буруу байна. Bunny-гаас хуулж тавина.'; $('#av').focus(); return; }
    const h = b.innerHTML; b.disabled = true; b.innerHTML = LD() + 'Илгээж байна'; const key = [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join(''); let base = '';
    const bad = t => { b.disabled = false; b.innerHTML = h; er.textContent = t; };
    for (const k of Object.keys(d.b)) { if (!d.b[k]) continue; try { const x = await (await fetch(API.url + '/functions/v1/mbtv?a=up&n=' + key + k + '.webp', { method: 'POST', headers: { 'x-token': tok(), 'content-type': 'image/webp' }, body: d.b[k] })).json(); if (!x.url) return bad(x.error || NET); base = x.url.slice(0, -(k.length + 5)); } catch (e) { return bad(NET); } }
    const { room, lit, L, e, bt, top, px, ar, v } = m, x = await rpc('admin', { _token: tok(), _a: 'film', _p: { name: m.n, price: m.p, adult: !!m.x, off: !m.video && !m.soon, soon: !!m.soon && !m.video, tags: tags(m), hero: !!m.hero, genre: m.g, dur: m.d || '', descr: m.s || '', video: m.video || '', meta: { room, lit, L, e, bt, top, px, ar, v, img: base, og: base + 'p.webp' } } }); if (x.error) return bad(x.error);
    FILMS = FILMS.filter(y => y.id !== DR); draft = null; toast('«' + m.n + '» ' + (m.video ? 'нийтлэгдлээ' : 'хадгалагдлаа. Video ID оруулахад харагдана')); catAt = 0; await cat(); if (que.length) next(); else go('#/admin?t=films');
  }
  const LEGAL = window.KTV_LEGAL || {}, legal = k => `<section class="w pg"><h1>${LEGAL[k][0]}</h1><div class="lg2">${LEGAL[k][1].map(x => `<h2>${x[0]}</h2><p>${x[1]}</p>`).join('')}</div></section>`;
  const none = (h, p, l, t) => `<section class="w pg"><h1>${h}</h1><p class="sub">${p}</p><div class="go"><a class="b" href="${l}">${t}</a></div></section>`;
  const maint = () => `<section class="w pg"><h1>Түр засвартай</h1><p class="sub">Удахгүй нээгдэнэ. Таны түрээсийн хугацаа энэ үед хасагдахгүй.</p><p class="nt"><a class="lk" href="#/admin?t=set">Админ (демо)</a></p></section>`;

  /* ---------- нийтлэг товч ---------- */
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-save]'), h = e.target.closest('[data-share]');
    if (s) { const id = +s.dataset.save, l = S.get('save', []), has = l.includes(id); S.set('save', has ? l.filter(x => x !== id) : [id, ...l]); if (REAL && tok()) rpc('save', { _token: tok(), _film: id, _on: !has }); s.setAttribute('aria-pressed', String(!has)); if (s.dataset.l) s.innerHTML = has ? I.save + 'Дараа үзэх' : I.saved + 'Хадгалсан'; else { s.classList.toggle('on', !has); s.innerHTML = has ? I.save : I.saved; } toast(has ? 'Жагсаалтаас хаслаа' : '«Дараа үзэх»-д нэмлээ'); }
    if (h) { const m = film(h.dataset.share), url = location.origin + location.pathname + (KP[m.id] ? 'k/' + m.id + '.html' : '#/m/' + m.id); if (navigator.share && phone.matches) navigator.share({ title: T(m) + ', MBTV', url }).catch(() => {}); else copy(url, 'Холбоос хуулагдлаа'); }
    const th = e.target.closest('[data-theme]'); if (th) setTheme(th); if (e.target.closest('[data-pickme]')) pickMe();
    if (e.target.closest('[data-search]')) { e.preventDefault(); search(); }
    if (e.target.closest('[data-msg]')) { if (REAL && CFGS.fb) window.open(CFGS.fb, '_blank', 'noopener'); else toast(REAL ? 'Фэйсбүүк хуудас удахгүй холбогдоно' : 'Бодит сайтад танай Фэйсбүүк хуудасны чат нээгдэнэ'); }
  });

  /* ---------- dialog ---------- */
  const dlg = $('#dlg'); let backTo = null;
  function openDlg(h, cls) { if (!dlg.open) backTo = curL; dlg.className = cls || ''; $('#dlgB').innerHTML = `<button class="ib x" type="button" data-close aria-label="Хаах">${I.x}</button>` + h; on('[data-close]', 'click', () => closeDlg(), dlg); if (!dlg.open) dlg.showModal(); }
  function closeDlg() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
  dlg.addEventListener('close', () => { $$('video', dlg).forEach(v => v.pause()); $('#dlgB').innerHTML = ''; if (/sx|pkd/.test(dlg.className) && backTo && location.hash === lastH) light(...backTo); });

  /* ---------- толгой, чиглүүлэгч ---------- */
  function head() {
    const v = S.get('plans', {}).vip || 0, n = Date.now(), u = user(), b = $('#vip');
    if (u && v > n) { b.href = '#/my'; b.innerHTML = 'VIP <span class="n">' + Math.ceil((v - n) / 864e5) + ' хоног</span>'; } else { b.href = '#/packages'; b.innerHTML = 'VIP болох'; }
    const a = $('#au'); a.href = u ? '#/my' : '#/login'; a.textContent = u ? 'Миний' : 'Нэвтрэх';
    const ad = REAL && !!(u && u.admin); $('#hadm').hidden = !ad; root.classList.toggle('isad', ad);
  }
  const notes = () => {
    let h = ''; const n = user() ? S.get('notices', []) : [];
    if (n.length) h += `<div class="w"><div class="nb sq" role="status"><p><b>Эрх нээгдлээ.</b> ${n.map(esc).join('; ')}</p><button class="ib" type="button" id="nx" aria-label="Мэдэгдэл хаах">${I.x}</button></div></div>`;
    if (REAL && user() && S.get('gw', 0)) h += `<div class="w"><div class="nb sq" role="status"><p><b>Танд бэлэг ирсэн байна.</b> Дугаараа SMS кодоор нэг удаа баталгаажуулаад авна.</p><button class="b sm" type="button" id="gwb">Авах</button></div></div>`;
    if (inApp() && !S.get('iab', false)) h += `<div class="w"><div class="nb sq" role="note"><div><b>Фэйсбүүк дотор нээгдсэн байна</b><p>Төлбөр, нэвтрэлт гацвал баруун дээд булангийн ••• дээр дараад «Browser дээр нээх»-ийг сонгоорой.</p><button class="lk" type="button" id="ic">Холбоос хуулах</button></div><button class="ib" type="button" id="ix" aria-label="Хаах">${I.x}</button></div></div>`;
    return h;
  };
  const parse = () => { const [p, s] = (location.hash.replace(/^#/, '') || '/').split('?'), q = {}; (s || '').split('&').forEach(x => { if (x) { const i = x.indexOf('='); q[decodeURIComponent(i < 0 ? x : x.slice(0, i))] = decodeURIComponent(i < 0 ? '' : x.slice(i + 1)); } }); return { p, q }; };
  let lastPv = null, wasPhone = phone.matches, timers = [], obs = [], keyH = null, last = null, lastH = null, posK = 0, posN = 0, hot = null; const pos = {};
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#/m/"]'); hot = a ? $('.pb', a) || (a.closest('.st') || null) : null; }, true);
  /* дарсан постер (эсвэл баннер) шинэ хуудасны том дэлгэц болж томорно */
  const big = () => $('.sol .pb') || $('#tv .st.on'), seenEl = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 40 && r.top < innerHeight - 20; };
  function nav() {
    const to = /^\/m\/(\d+)$/.exec(parse().p), from = /^\/m\/(\d+)$/.exec(last || ''); if (!VT() || last === null || /^\/(pay|login|watch|admin)/.test(parse().p)) { hot = null; return render(); }
    const id = to ? to[1] : from ? from[1] : 0; let a = to ? (seenEl(hot) ? hot : $$(`.pb[data-id="${id}"]`).find(seenEl)) : from ? big() : null, b = null; hot = null; if (!seenEl(a)) a = null; if (a) a.style.viewTransitionName = 'film';
    root.classList.add('ntr'); let ran = false; const t = document.startViewTransition(() => { if (ran) return; ran = true; if (a) a.style.viewTransitionName = ''; render(); b = !a ? null : to ? big() : $$(`.st.on[data-id="${id}"],.pb[data-id="${id}"]`).find(seenEl); if (b) b.style.viewTransitionName = 'film'; });
    /* хөтөч дэлгэцээ зурахаа зогсоосон (өөр цонхны ард, түгжигдсэн) үед хөдөлгөөнийг хүлээхгүй */
    setTimeout(() => { if (ran) return; ran = true; if (a) a.style.viewTransitionName = ''; render(); try { t.skipTransition(); } catch (e) {} }, 350);
    t.ready.catch(() => {}); t.finished.catch(() => {}).finally(() => { if (b) b.style.viewTransitionName = ''; root.classList.remove('ntr'); });
  }
  function render() {
    wasPhone = phone.matches; const hs = history.state && history.state.k, back = !!hs; if (posK) pos[posK] = scrollY; posK = hs || ++posN + Date.now() % 1e6 * 1e3; if (!hs) history.replaceState({ k: posK }, '');
    timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers = []; obs.forEach(o => o.disconnect()); obs = [];
    if (keyH) { document.removeEventListener('keydown', keyH); keyH = null; }
    closeDlg(); root.classList.remove('hall');
    const { p, q } = parse(), app = $('#app'); let x, h, bind = () => {}, k = '', t = 'MBTV';
    lastH = location.hash; document.body.style.overflow = '';
    if (!got && !/^\/(login|admin|help|terms|privacy|copyright)/.test(p)) { h = `<section class="w pg"><h1>Холбогдсонгүй</h1><p class="sub">${NET}</p><div class="go"><button class="b" type="button" id="rl">Дахин оролдох</button></div></section>`; bind = () => { light(NIL[0]); on('#rl', 'click', () => location.reload()); }; }
    else if ((over().maint || (REAL && CFGS.maint && !(user() || {}).admin && p !== '/login')) && p !== '/admin') { h = maint(); bind = () => light(pic(CFG.page.admin)); }
    else if (p === '/' || p === '/promo') { h = home(p === '/promo'); bind = bindHome; k = 'home'; t = 'MBTV, онлайн кино'; }
    else if (p === '/movies') { h = movies(q); bind = () => bindMovies(q); k = 'movies'; t = 'Кино, MBTV'; }
    else if ((x = p.match(/^\/m\/(\d+)$/))) { h = movie(+x[1]); bind = () => bindMovie(+x[1]); k = 'movies'; const m = film(x[1]); t = (m ? T(m) : 'Кино') + ', MBTV'; }
    else if ((x = p.match(/^\/watch\/(\d+)$/))) { h = watch(+x[1]); bind = () => bindWatch(+x[1]); k = 'movies'; const m = film(x[1]); t = (m ? T(m) : 'Үзэх') + ', MBTV'; }
    else if (p === '/packages') { h = packages(); bind = () => { light(pic(CFG.page.pack)); bindPlans(); const j = q.b && $('#' + (q.b === 'fam' ? 'fam' : 'b18')); if (j) j.scrollIntoView({ block: 'center' }); }; k = 'pack'; t = 'Багц, MBTV'; }
    else if (p === '/18' && X18) { h = adult(); bind = () => { light(pic(31, 1)); bindGate(); bindPlans(); if (q.b && $('#b18')) $('#b18').scrollIntoView(); }; k = 'x18'; t = '18+, MBTV'; }
    else if (p === '/login') { h = login(); bind = () => bindLogin(q); k = 'my'; t = 'Нэвтрэх, MBTV'; if (!q.next || !/^\/(m|18|packages)/.test(q.next)) S.del('want'); }
    else if (p === '/my') { h = my(); bind = bindMy; k = 'my'; t = 'Миний, MBTV'; }
    else if ((x = p.match(/^\/pay\/(.+)$/))) { const c = decodeURIComponent(x[1]); h = pay(c); bind = () => bindPay(c); k = 'my'; t = 'Төлбөр, MBTV'; }
    else if (LEGAL[p.slice(1)]) { h = legal(p.slice(1)); bind = () => light(pic(CFG.page.help)); t = LEGAL[p.slice(1)][0] + ', MBTV'; }
    else if (p === '/help') { h = help(); bind = () => light(pic(CFG.page.help)); t = 'Тусламж, MBTV'; }
    else if (p === '/admin' && REAL) { const u = user(); if (!u) { setTimeout(() => go('#/login?next=/admin')); h = ''; } else if (!u.admin) h = none('Админ хэсэг', 'Энэ бүртгэлд админы эрх байхгүй.', '#/', 'Нүүр хуудас'); else { h = adm(q); bind = () => bindAdm(q); } t = 'Админ, MBTV'; }
    else if (p === '/admin') { h = admin(q); bind = () => bindAdmin(q); t = 'Админ, MBTV'; }
    else h = none('Хуудас олдсонгүй', 'Холбоос буруу эсвэл хуучирсан байна.', '#/', 'Нүүр хуудас');
    if (REAL && p !== lastPv) { lastPv = p; track('PageView'); }
    document.title = t; head(); app.innerHTML = (/^\/(admin|watch)/.test(p) ? '' : notes()) + h;
    if (!curL) light(pic(CFG.page.help));
    $('.ft').classList.toggle('nm', !!app.querySelector('.dr'));
    bind();
    on('#nx', 'click', (e, b) => { if (REAL && tok()) rpc('seen', { _token: tok() }); S.set('notices', []); b.closest('.w').remove(); }); on('#ix', 'click', (e, b) => { S.set('iab', true); b.closest('.w').remove(); }); on('#ic', 'click', () => copy(location.href, 'Хуулагдлаа. Chrome эсвэл Safari-д буулгаарай')); on('#gwb', 'click', () => { S.set('lastPhone', user().phone); S.set('setpin', true); rpc('logout', { _token: tok() }); leave(); go('#/login?next=/my'); });
    $$('[data-r]').forEach(a => { if (a.dataset.r === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (p !== last && !q.b) scrollTo(0, back ? pos[posK] || 0 : 0); if (last !== null && p !== last) app.focus({ preventScroll: true }); last = p;
    timers.push(setInterval(() => $$('[data-until]').forEach(e => { e.textContent = left(+e.dataset.until - Date.now()); }), 1000));
    if (!reduce) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const t = e.target; t.classList.add('vw'); $$('.pb', t).forEach(p => p.classList.add('pp')); io.unobserve(t); setTimeout(() => t.classList.remove('rv', 'vw'), 1300); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.sec>h2,.sec>.sh,.gr>*,.rms>*,.pks>*,.tp li', app).forEach(el => { if (el.getBoundingClientRect().top < innerHeight * .92) return; el.classList.add('rv'); el.style.setProperty('--dl', [...el.parentNode.children].indexOf(el) % 5 * 60 + 'ms'); io.observe(el); }); obs.push(io); }
  }
  addEventListener('hashchange', nav);
  addEventListener('storage', e => { if (e.key && e.key.startsWith(PFX) && !/^\/(watch|login|admin)/.test(parse().p)) render(); });
  if (REAL) { root.classList.add('real'); setTimeout(boot, 0); const fp = $('.ft p'); if (fp) { if (API.on) fp.remove(); else fp.innerHTML = 'Туршилтын горим: төлбөр жинхэнээр орно. <a href="?real=0" class="lk">Демо руу буцах</a>'; } addEventListener('focus', () => sync()); document.addEventListener('visibilitychange', () => { if (!document.hidden && !/^\/pay\//.test(parse().p)) sync(); }); setTimeout(() => sync(true), 400); }
  /* шинэ хувилбар гарсан бол хуучин таб өөрөө шинэчлэгдэнэ (iPhone таб хоногоор нээлттэй байдаг) */
  let stale = false, hid = 0; const VER = (document.querySelector('script[src*="app.js"]') || { src: '' }).src.split('v=')[1] || '';
  const fresh = async () => { if (!REAL || stale) return stale; try { const t = await (await fetch(location.pathname + '?v=' + Date.now(), { cache: 'no-store' })).text(), n = (t.match(/app\.js\?v=(\d+)/) || [])[1]; if (n && VER && n !== VER) stale = true; } catch (e) {} return stale; };
  async function boot() {
    document.addEventListener('visibilitychange', async () => { if (document.hidden) { hid = Date.now(); return; } const away = Date.now() - hid; cat(); if (await fresh() && away > 6e4 && !/^\/(watch|pay)/.test(parse().p) && !dlg.open) location.reload(); });
    setInterval(fresh, 6e5); addEventListener('hashchange', () => { if (stale && !/^\/(watch|pay)/.test(parse().p)) location.reload(); });
    cat(); if (inApp() && !/^\/(pay|admin)/.test(parse().p)) { let c = ''; try { c = sessionStorage.getItem('mb_gd'); sessionStorage.setItem('mb_gd', '1'); } catch (e) {} if (!c) setTimeout(() => { if (!dlg.open && !/^\/(pay|login|watch)/.test(parse().p)) guide(); }, 5200); }
  }
  let catAt = 0, catP = null, up = false; const cat = () => { if (Date.now() - catAt < 3e4) return catP; catAt = Date.now(); return catP = cat1(); };
  async function cat1() { const c = await rpc('catalog', { _rev: REV }); if (c.error) { catAt = 0; return; } if (c.same || !c.films) return; const w = !got; got = true; S.set('cat', c); applyCat(c); if (w && !up) return; if (!dlg.open && (!/^\/(watch|login|pay|admin)/.test(parse().p) || (/^\/watch/.test(parse().p) && !$('#pl')))) render(); else { head(); const g = $('#gw'), h = $('#ph'); if (g && h && !h.readOnly) g.hidden = !CFGS.google; } }
  const sc = () => $('.hd').classList.toggle('on', scrollY > 12); addEventListener('scroll', sc, { passive: true }); sc();
  addEventListener('keydown', e => { if (e.key === '/' && !dlg.open && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); search(); } });

  let pht; phone.addEventListener('change', () => { clearTimeout(pht); pht = setTimeout(() => { if (phone.matches !== wasPhone && !/^\/(admin|login|pay)/.test(parse().p)) render(); }, 180); });
  /* ---------- эхлэл: зурагт асаж, ачаалал дуусмагц дотогш нь орно ---------- */
  const pw = $('#pw'); let seen = false; try { seen = sessionStorage.getItem('ktv_on') === '1'; sessionStorage.setItem('ktv_on', '1'); } catch (e) {}
  $$('.th').forEach(e => e.setAttribute('aria-label', TH === 'light' ? 'Харанхуй горим' : 'Гэрэлтэй горим')); root.dataset.t = TH;
  const first = async () => { if (REAL && /(^#|&)(id_token|error)=/.test(location.hash)) await googleBack(); if (!got) { light(NIL[0]); $('#app').innerHTML = `<section class="w pg"><div class="qw">${LD('big')}</div></section>`; await cat(); } up = true; render(); };
  if (seen || reduce) { pw.remove(); loadOwn().then(first, first); }
  else {
    const t0 = performance.now(), bar = $('.pw-b i', pw); let done = 0, all = 3, ok = false, out = false; root.classList.add('wait');
    const step = () => { done++; bar.style.transform = `scaleX(${Math.max(.04, Math.min(1, done / all))})`; };
    const open = () => {
      if (out || !ok) return; out = true; const a = $('.pw-i .a', pw).getBoundingClientRect(), h = document.createElement('div'); h.className = 'pw-h'; pw.append(h); pw.classList.add('o');
      const W = innerWidth, H = innerHeight, px = v => v.toFixed(1) + 'px', r = a.width * .24;
      const an = h.animate([{ left: px(a.left), top: px(a.top), width: px(a.width), height: px(a.height), borderRadius: px(r) }, { left: px(-W * .06), top: px(-H * .06), width: px(W * 1.12), height: px(H * 1.12), borderRadius: px(Math.min(W, H) * .1) }], { duration: 680, easing: 'cubic-bezier(.6,.02,.2,1)', fill: 'both' });
      setTimeout(() => { root.classList.remove('wait'); const c = $('.cf .pb[data-o="0"]'); if (c) c.classList.add('pp'); }, 330); an.finished.catch(() => {}).finally(() => pw.remove()); setTimeout(() => pw.remove(), 1500);
    };
    const imgs = () => { const l = $$('.st.on img,.cf .pb[data-v] img,.sol img').slice(0, 9); l.forEach(i => { i.loading = 'eager'; }); all += l.length; step(); return Promise.all(l.map(i => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(step))); };
    const ready = Promise.all([loadOwn().then(first, first).then(imgs), (document.fonts ? document.fonts.ready : Promise.resolve()).then(step)]).then(step);
    Promise.race([ready, new Promise(r => setTimeout(r, 4200))]).then(() => { ok = true; setTimeout(open, Math.max(220, 1750 - (performance.now() - t0))); });
    pw.addEventListener('click', () => { ok = !!$('#app').firstChild; open(); });
  }
})();
