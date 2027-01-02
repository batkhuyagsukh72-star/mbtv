/* MBTV — статик демо. Бодит хувилбарт: Supabase (нэвтрэлт, захиалга, RLS), QPay V2, SMS, Bunny Stream (хугацаатай токен). */
(() => {
  'use strict';
  let FILMS = window.KTV_FILMS;
  const CFG = window.KTV_CFG, TOP = CFG.top, HERO = CFG.hero; let GENRES = CFG.genres;
  const HER0 = ['Тэрбумтан', 'Хаан, хатан', 'Мафи', 'Цэрэг, командлагч', 'Хүчирхэг эмэгтэй', 'Хүүхэд, ихрүүд', 'Ээж', 'Эмч', 'Мангас, ид шид'], STO0 = ['Нууц төрх', 'Олон жилийн нууц', 'Өшөө авалт', 'Урвалт', 'Гэрлэлт', 'Хориотой хайр', 'Дахин боломж', 'Санамсаргүй учрал']; let HEROES = HER0, STORIES = STO0;
  const X18 = true; // 18+ хэсэг: өөрийн кино, өөрийн багцтай. Багц нь серверээс (plans18) ирээгүй бол хаана ч гарахгүй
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
  let CFGS = {}, REV = 0, RTOP = null; const PIN = 4, COOL = 60;
  /* сайтад харагдах нэрс. Админ → «Нэр, текст» хэсгээс солино, энд зөвхөн анхны утга нь байна */
  const TD = {
    m_home: 'Нүүр', m_movies: 'Кино', m_pack: 'Багц', m_search: 'Хайх', m_my: 'Миний', b_vip: 'VIP болох', b_fam: 'Гэр бүл', b_login: 'Нэвтрэх',
    h_cont: 'Үргэлжлүүлж үзэх', h_for: 'Танд таарах кино', h_new: 'Шинэ кино', h_all: 'Бүх кино', h_top: 'Хамгийн их үзсэн арав', h_gen: 'Төрлөөр үзэх', h_pick: 'Надад сонгож өг', h_soon: 'Удахгүй гарах',
    vip_name: 'VIP багц', fam_name: 'Гэр бүл багц', p_title: 'Нэг багцаар бүх кино', p_sub: 'QPay-ээр төлмөгц шууд нээгдэнэ. {төхөөрөмж} төхөөрөмж дээр зэрэг үзнэ.', p_page: 'Хугацаандаа бүх киног хязгааргүй үзнэ. Автоматаар дахин мөнгө татахгүй.', p_one: 'Ганц кино үзэх бол багц хэрэггүй. Кино бүр өөрийн үнэтэй, {цаг} цаг нээлттэй.', p_onebtn: 'Кино сонгох',
    f_sub: 'Нэг бүртгэлээр {төхөөрөмж} төхөөрөмж дээр зэрэг үзнэ. Ээж, аав зурагтаар, хүүхдүүд утсаараа.', f_btn: 'Гэр бүл багц авах', f_btn2: 'Авах', f_meta: 'бүх кино', f_note: '',
    c_pay: 'QPay-ээр төлөөд үзэх', c_vip: '{багц} аваад бүгдийг үзэх', c_l1: 'Төлснөөс хойш {цаг} цаг, хэдэн ч удаа', c_l2: 'Утас, таблет, зурагтаар үзнэ', c_l3: 'Зогсоосон газраасаа үргэлжилнэ', c_gift: 'Найздаа бэлэглэх', c_gift2: 'Дугаарыг нь бичээд төл, тэр шууд үзнэ', c_sim: 'Дараа нь үзэх кино',
    w_title: 'Бүх кино нэг багцаар', w_sub: '{багц} {үнэ}-өөс эхэлнэ. QPay-ээр төлмөгц бүх кино нээгдэнэ.', w_btn: 'Багц харах',
    hb_vip: '', hb_fam: '', col_vip: '', col_fam: '', col_famb: '',
    x_name: '18+ багц', b_x: '18+', hb_x: '', x_title: '18+ кино', x_sub: 'Зөвхөн насанд хүрэгчдийн кино. Нүүр хуудас, хайлтад гарахгүй, VIP багцад ордоггүй.', x_btn: '18+ багц авах',
    a_heroes: 'Баатар', a_stories: 'Түүх', phone: '', foot: '',
    q1: 'Яаж төлөх вэ?', a1: 'QPay нэхэмжлэх гарна. Банкны аппаараа QR уншуулах эсвэл утсан дээрээ банкаа сонгоод төлнө. Дансаар шилжүүлж бас болно, тэр үед гүйлгээний утгад захиалгын кодоо бичээрэй.',
    q2: 'Кино хэзээ нээгдэх вэ?', a2: 'QPay-ээр төлбөл хэдхэн секундэд автоматаар нээгдэнэ. Дансаар шилжүүлбэл админ шалгаад нээнэ, нээгдмэгц сайт дээр мэдэгдэл гарна.',
    q3: 'Нэвтрэх бүрд SMS код ирэх үү?', a3: 'Үгүй. Эхний удаа 4 оронтой PIN зохиож бүртгүүлнэ. Дараа нь дугаар, PIN хоёроор шууд орно. PIN-ээ мартвал л SMS код ирнэ.',
    q4: 'Хэдэн төхөөрөмж дээр үзэх вэ?', a4: 'Ганц кино, VIP багцаар {төхөөрөмж} төхөөрөмж, Гэр бүл багцаар {гэр бүл} төхөөрөмж дээр зэрэг үзнэ.',
    q5: 'Фэйсбүүкээс ороход болохгүй байна', a5: 'Фэйсбүүкийн дотоод хөтөч заримдаа нэвтрэлт, төлбөрийг хаадаг. Баруун дээд булангийн ••• дээр дараад «Browser дээр нээх»-ийг сонгоорой.',
    q6: 'Хугацаа дуусвал яах вэ?', a6: 'Автоматаар мөнгө татахгүй. Дахин үзэх бол дахин төлнө.'
  };
  const rh = m => (m && m.hrs) || CFGS.rent_hours || 48;
  let TXO = null; const txs = () => TXO || CFGS.texts || {}; // TXO: админ бичиж байх зуурын урьдчилсан харагдац
  const fill = (t, d, h) => t.replace(/\{төхөөрөмж\}/g, () => d || CFGS.devices || 2).replace(/\{цаг\}/g, () => h || rh()).replace(/\{багц\}/g, () => txs().vip_name || TD.vip_name).replace(/\{үнэ\}/g, () => money(minVip())).replace(/\{гэр бүл\}/g, (fams()[0] || { devices: 4 }).devices);
  const wr = (k, d, h) => { const t = txs()[k] || TD[k] || ''; return t === '-' ? '' : fill(t, d, h); }, wd = (k, d, h) => esc(wr(k, d, h));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width:759px)');
  const mouse = matchMedia('(hover:hover) and (pointer:fine)');

  /* ---------- жинхэнэ горим: асаагүй бол доорх бүх зүйл демо хэвээр ---------- */
  const API = window.KTV_API || {};
  try { const f = /[?&]real=([01])/.exec(location.search); if (f) { if (f[1] === '1') localStorage.setItem('mb_real', '1'); else localStorage.removeItem('mb_real'); } } catch (e) {}
  const REAL = !!API.url && (API.on || (() => { try { return localStorage.getItem('mb_real') === '1'; } catch (e) { return false; } })());

  /* ---------- хадгалалт ---------- */
  const mem = {}, PFX = REAL ? 'mb_' : 'ktv_', K = k => (k === 'th' ? 'ktv_' : PFX) + k;
  /* Фэйсбүүк, Safari зарим iPhone дээр хуудас нээлттэй байхад localStorage-ийг хоосолдог. Хуулбарыг санах ойд хадгалж, алга болбол буцааж тавина */
  const S = {
    get(k, d) { let v = null; try { v = localStorage.getItem(K(k)); } catch (e) {} if (v === null && k in mem) { v = mem[k]; try { localStorage.setItem(K(k), v); } catch (e) {} } else if (v !== null) mem[k] = v; try { return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { mem[k] = JSON.stringify(v); try { localStorage.setItem(K(k), mem[k]); } catch (e) {} },
    del(k) { delete mem[k]; try { localStorage.removeItem(K(k)); } catch (e) {} }
  };
  /* киноны жагсаалт солигдсон тул хуучин демо захиалга, тохиргоог нэг удаа цэвэрлэнэ (өөрөө нэмсэн кино IndexedDB-д үлдэнэ) */
  if (S.get('dv', 0) !== 3) { ['orders', 'over', 'prog', 'rent', 'save', 'want', 'notices', 'promoSeen'].forEach(S.del); S.set('dv', 3); }
  const over = () => Object.assign({ films: {}, plans: {}, maint: false }, REAL ? {} : S.get('over', {}));
  /* жинхэнэ горимд киноны жагсаалт, үнэ, тохиргоо серверээс. Зураг нь сайтын өөрийн файлаас, шинэ киных серверээс */
  const applyCat = c => {
    if (!c || !c.films) return; const base = {}; window.KTV_FILMS.forEach(m => { base[m.id] = m; }); CFGS = c.cfg || {}; REV = c.rev; RTOP = c.top || null; const ls = CFGS.lists || {}; GENRES = ls.genres || CFG.genres; HEROES = ls.heroes || HER0; STORIES = ls.stories || STO0;
    FILMS = c.films.map(f => { const b = base[f.id], m = f.m || {}; if (!b && !m.img) return null; const o = Object.assign({}, b || { L: 0, e: 0, top: 0, px: [0, 1], ar: .75, d: '', s: '', g: '' }, m, { id: f.id, n: f.n, p: f.p, x: f.x ? 1 : 0, off: f.off ? 1 : 0, soon: f.soon ? 1 : 0, nw: f.nw, v: f.v || 0, srt: f.o || 0, hrs: f.h || 0 }); if (f.tg) o.tg = f.tg; ['g', 'd', 's', 'hero'].forEach(k => { if (f[k] !== undefined) o[k] = f[k]; }); if (o.x) { o.g = '18+'; o.hero = 0; } return o; }).filter(Boolean);
    const pl = [...Object.entries(c.plans || {}), ...Object.entries(c.plans18 || {}).map(([id, p]) => [id, Object.assign({ x: 1 }, p)])];
    if (pl.some(x => x[1].name)) PLANS.splice(0, PLANS.length, ...pl.map(([id, p]) => Object.assign({ id, kind: p.x ? 'adult' : p.devices ? 'family' : 'vip', best: !!p.badge }, p)).sort((a, b) => a.sort - b.sort || a.days - b.days).map((p, i) => Object.assign(p, { art: PLA[p.id] || CFG.art[i % CFG.art.length] })));
    else PLANS.forEach(p => { if (c.plans && c.plans[p.id]) p.price = c.plans[p.id].price; });
  };
  const PLA = {}; PLANS.forEach(p => { PLA[p.id] = p.art; }); let got = !REAL; if (REAL) { FILMS = []; const c = S.get('cat', null); if (c && c.films) { got = true; applyCat(c); } }
  const setOver = fn => { const o = over(); fn(o); S.set('over', o); };
  const all = () => { const o = over().films; return FILMS.filter(m => X18 || !m.x).map(m => Object.assign({}, m, o[m.id] || {})); };
  const film = id => all().find(m => m.id === +id);
  const shown = () => all().filter(m => !m.off);
  const normal = () => shown().filter(m => !m.x && !m.soon);
  const adults = () => shown().filter(m => m.x && !m.soon);
  const soons = () => shown().filter(m => m.soon && !m.x);
  const topTen = () => (RTOP || TOP).map(film).filter(m => m && !m.off && !m.x && !m.soon);
  const newest = () => normal().sort((a, b) => (a.srt || 0) - (b.srt || 0) || b.id - a.id);
  const heroes = () => { if (normal().some(m => m.srt)) { const h = newest().filter(m => m.hero).slice(0, 6); return h.length ? h : newest().slice(0, 6); } const own = normal().filter(m => m.own && m.hero).sort((a, b) => b.id - a.id), l = HERO.map(film).filter(m => m && !m.off && !m.x && m.hero), ex = normal().filter(m => !m.own && m.hero && !HERO.includes(m.id)); const h = [...own, ...l, ...ex].slice(0, 6); return h.length ? h : (newest().length ? newest() : soons()).slice(0, 6); };
  /* сайт дээр өөрийн кино цөөн эсвэл ороогүй үед брэндийн постер орлоно */
  const NIL = [['#3d0b2a', '#ff8fbf'], ['#062a3b', '#5cc4e0'], ['#2f1703', '#efa94f'], ['#20124d', '#ab92ff'], ['#1b0407', '#ff4654'], ['#21040f', '#ff3f7f']].map((c, i) => ({ id: 0, nil: i + 1, n: 'MBTV', g: '', d: '', p: 0, s: '', L: 0, e: 0, top: 0, px: [0, 1], ar: .74, room: c[0], lit: c[1], bt: c[0], x: i > 3 ? 1 : 0 }));
  const pic = (id, x) => { const m = film(id); if (m && !m.off && !m.x === !x) return m; const l = x ? adults() : heroes(); return l.length ? l[id % l.length] : NIL[x ? 4 : 0]; };
  const five = () => { const t = topTen(); return (t.length > 4 ? t : newest()).slice(0, 5); };
  const plans = () => { const o = over().plans; return PLANS.map(p => Object.assign({}, p, o[p.id] || {})); };
  const plan = id => plans().find(p => p.id === id);
  const vips = () => plans().filter(p => p.kind === 'vip'), fams = () => plans().filter(p => p.kind === 'family'), x18s = () => plans().filter(p => p.kind === 'adult');
  const has18 = () => X18 && x18s().length > 0, open18 = () => !REAL || adults().length > 0; // багц байгаа эсэх, зарж эхэлсэн эсэх
  const min18 = () => Math.min(...x18s().map(p => p.price));
  const minVip = () => Math.min(...(vips().length ? vips() : plans()).map(p => p.price));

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
  /* админаас сонгосон товчны өнгө: бичиг нь өөрөө хар эсвэл цагаан болж уншигдана */
  const col = k => { const c = txs()[k] || ''; return /^#[0-9a-f]{6}$/i.test(c) ? c : ''; };
  const cst = k => { const c = col(k); if (!c) return ''; const ct = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }, best = l => ['#1a0a12', '#ffffff'].map(i => [Math.min(...l.map(x => ct(i, x))), i]).sort((a, b) => b[0] - a[0])[0]; let d = mix(c), i = best([c, d]); if (i[0] < 4.5) { d = c; i = best([c]); } return `--b1:${c};--b2:${d};--bt:${i[1]};--hi:rgba(255,255,255,${i[1] === '#ffffff' ? .3 : .55})`; };
  const deep = (h, s, l, c) => { let x; do { x = hex(h, s, l); l -= .02; } while (1.05 / (lum(x) + .05) < c && l > .1); return x; };
  let TH = S.get('th', 'dark'), curL = null;
  const pal = (m, L) => { if (!L) return { room: m.room, lit: m.lit, b1: m.lit, b2: mix(m.lit) }; const [h] = hsl(m.room), a = deep(h, .74, .5, 5.2); return { room: hex(h, .7, .935), lit: a, b1: a, b2: deep(h + (h < 75 ? -34 : h < 170 ? 32 : h < 215 ? 38 : h < 290 ? 44 : -44), .78, .52, 4.6) }; };
  const fr = m => `--fr:${m.room};--fra:${m.room}b8;--fl:${m.lit};--fl2:${mix(m.lit)}`;
  /* зургийн зам: демо кино файлаас, эзний оруулсан кино энэ хөтчийн сангаас */
  const URLS = {};
  const UPK = { t: 'tp', cs: 'cp' }, src = (m, k) => m.nil ? `a/nil${m.nil}.webp` : m.img ? m.img + (UPK[k] || k) + '.webp' : m.own ? (URLS[m.id] || {})[k] || '' : `a/${m.id}${k}.webp`;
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
  /* Фэйсбүүкээс Chrome, Safari руу шилжихэд нэвтрэлт нь дагаж ирнэ: нэг удаагийн, 5 минутын код. Хаягнаас тэр дор нь арилгана */
  let HC = ''; if (REAL) { const q = new URLSearchParams(location.search), h = q.get('h'); if (h !== null) { if (/^[0-9a-f]{48}$/.test(h)) HC = h; q.delete('h'); const s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } }
  /* нэг утас Фэйсбүүк, Chrome, Safari-аас орсон ч нэг төхөөрөмж гэж тооцогдоно */
  const UA = navigator.userAgent || '';
  const FP = (() => { const ph = /iPhone/.test(UA) ? 'iPhone' : /Android/.test(UA) ? 'Android' : '', os = ((UA.match(/\(([^)]+)\)/) || [])[1] || '').replace(/;\s*wv\b/, '').replace(/\s*Build\/.*$/, ''); let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} const q = ph ? ['v2', ph, Math.min(screen.width, screen.height), Math.max(screen.width, screen.height), Math.round((window.devicePixelRatio || 1) * 100)].concat(ph === 'Android' ? [navigator.hardwareConcurrency || '', navigator.deviceMemory || ''] : []).join('|') : [os, screen.width, screen.height, window.devicePixelRatio, tz, (navigator.language || '').slice(0, 2), navigator.hardwareConcurrency || '', navigator.maxTouchPoints || ''].join('|'); let a = 0x811c9dc5, b = 0x01000193; for (let i = 0; i < q.length; i++) { const c = q.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b ^ c, 2246822507) >>> 0; } return 'fp-' + a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0'); })();
  const VID = v => /^[0-9a-f]{8}-[0-9a-f-]{27}$|kinescope\.io\/[A-Za-z0-9_/-]{8,}|mediadelivery\.net\/(embed|play)\//i.test(v);
  const TVS = /Web0S|Tizen|SMART-TV|SmartTV|HbbTV|BRAVIA|AFT[A-Z]|CrKey/i;
  /* компьютер дээр кино тоглохгүй, төлбөр төлж болно. Сервер мөн адил шалгадаг, админд нээлттэй */
  /* том Android таблет өөрийгөө «X11; Linux» гэж танилцуулдаг: мэдрэгчтэй бол таблет гэж үзнэ */
  const TAB = /X11/.test(UA) && !/CrOS/.test(UA) && navigator.maxTouchPoints > 1;
  let PC = !TVS.test(UA) && !TAB && (/Windows NT|CrOS|X11/.test(UA) || (/Macintosh/.test(UA) && (navigator.maxTouchPoints < 2 || /Chrome\//.test(UA))));
  const pcOnly = () => REAL && PC && !(user() || {}).admin;
  const pcNote = () => pcOnly() ? '<p class="pcn">Киног хуулахаас хамгаалж компьютер дээр тоглуулдаггүй. Төлбөрөө энд төлөөд утас, таблет эсвэл зурагтын хөтчөөр үзнэ. <button class="lk" type="button" data-phone>Утсаар үзэх заавар</button></p>' : '';
  const phoneUrl = h => location.origin + '/' + (PG() === '2' ? '?p=2' : '') + h;
  const DEV = { _fp: FP, _label: (/iPhone/.test(UA) ? 'iPhone' : /iPad/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1 && !/Chrome\//.test(UA)) ? 'iPad' : TVS.test(UA) ? 'Зурагт' : /Android/.test(UA) ? 'Android' : TAB ? 'Таблет' : /Windows/.test(UA) ? 'Windows' : /Mac OS X/.test(UA) ? 'Mac' : /X11|CrOS/.test(UA) ? 'Linux' : 'Төхөөрөмж') + ', ' + (/FBAN|FBAV|Messenger/.test(UA) ? 'Facebook' : /Edg\//.test(UA) ? 'Edge' : /CriOS|Chrome\//.test(UA) ? 'Chrome' : /FxiOS|Firefox\//.test(UA) ? 'Firefox' : /Safari\//.test(UA) ? 'Safari' : 'хөтөч') };
  const conv = o => Object.assign({}, o, { ref: o.kind === 'rent' ? +o.ref : o.ref, method: 'qpay', uid: (S.get('user', {}) || {}).id });
  /* мэдэгдлийн бүртгэлийг нэвтэрсэн хүнтэй нь холбоно, гарахад салгана */
  let psy = false; const subOf = async () => { try { if (!('serviceWorker' in navigator) || !('Notification' in window) || Notification.permission !== 'granted') return null; const g = await navigator.serviceWorker.getRegistration(), u = g && await g.pushManager.getSubscription(); return u ? u.toJSON() : null; } catch (e) { return null; } };
  const pushSync = async () => { if (psy || !REAL || !tok() || !S.get('push', false)) return; psy = true; const j = await subOf(); if (j) rpc('push_on', { _token: tok(), _endpoint: j.endpoint, _p256dh: j.keys.p256dh, _auth: j.keys.auth }); };
  const pushGuest = async () => { psy = false; const j = await subOf(); if (!j) return; await rpc('push_off', { _endpoint: j.endpoint }); rpc('push_on', { _token: '', _endpoint: j.endpoint, _p256dh: j.keys.p256dh, _auth: j.keys.auth }); };
  const leave = () => { pushGuest(); setTok(''); ['user', 'rent', 'plans', 'orders', 'notices', 'dev', 'gw', 'save', 'remind', 'prog', 'looked', 'maxd', 'fam'].forEach(S.del); };
  const take = me => { if (!me) return; setTimeout(pushSync, 1200); S.set('user', me.user); S.set('rent', me.rent); S.set('plans', me.plans); S.set('orders', me.orders.map(conv)); S.set('notices', me.notices); S.set('dev', me.devices); S.set('maxd', me.max || 2); S.set('fam', me.fam || 0); S.set('gw', me.gift || 0); FULL = me.full || null; if (me.saves) S.set('save', me.saves); if (me.remind) S.set('remind', me.remind); if (me.prog) { const p = S.get('prog', {}); Object.keys(me.prog).forEach(i => { if (!p[i] || p[i].t < me.prog[i].t) p[i] = me.prog[i]; }); S.set('prog', p); } };
  let FULL = null;
  /* нэвтрэхээс өмнө хадгалсан кинонууд бүртгэлд нь нэмэгдэнэ */
  const join = me => { const l = S.get('save', []).filter(i => !(me.saves || []).includes(i)).slice(0, 20); take(me); if (l.length) { S.set('save', [...l, ...S.get('save', [])]); l.forEach(i => rpc('save', { _token: tok(), _film: i, _on: true })); } };
  let syncAt = 0;
  /* серверээс эрх, захиалгаа шинэчилнэ. Апп-аас буцаж ирэхэд ч ажиллана */
  const sync = async force => {
    if (!REAL || HC || !tok() || (!force && Date.now() - syncAt < 2e4)) return; syncAt = Date.now();
    const sig = () => JSON.stringify(['rent', 'plans', 'notices', 'user'].map(k => S.get(k, null)).concat(S.get('orders', []).map(o => o.code + o.status))), a = sig(), m = await rpc('me', { _token: tok() });
    if (m.auth) return render(); if (m.error) return; take(m); head(); if (FULL) full(); if (sig() !== a && !dlg.open && !/^\/(watch|login)/.test(parse().p)) render();
  };
  /* төхөөрөмжийн хязгаар (VIP 2, гэр бүл 4): алийг нь гаргахаа хэрэглэгч өөрөө сонгоно */
  const isFam = () => S.get('fam', 0) > Date.now(), maxd = () => REAL ? S.get('maxd', CFGS.devices || 2) : isFam() ? 4 : 2;
  function full() {
    if (!FULL || !FULL.length || ($('#fdl') && dlg.open)) return; const l = FULL;
    openDlg(`<div id="fdl"><h3 id="dlgT">Нэг бүртгэлээр ${maxd()} төхөөрөмжөөс үзнэ</h3><p style="margin-top:8px">Аль төхөөрөмжийг гаргах вэ?</p><ul class="ls">${l.map(d => `<li style="grid-template-columns:minmax(0,1fr) auto"><div><b>${esc(d.label)}</b><small class="n">Сүүлд ${dt(d.seen, true)}</small></div><button class="b sm" type="button" data-kick="${esc(d.id)}">Гаргах</button></li>`).join('')}</ul>${isFam() || !fams().length ? '' : `<p class="nt">Хэн нэгнийг гаргахгүй зэрэг үзэх бол <a class="lk" href="#/packages?b=fam" data-close>${wd('fam_name')}</a>, ${fams()[0].devices} төхөөрөмж.</p>`}</div>`);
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
    b18: sv('<path d="M12 3a9 9 0 1 0 9 9M17.500 3.500v5M15 6h5M8.500 9.500v5.500M12.800 9.300a1.500 1.400 0 1 0 0 2.800 1.500 1.500 0 1 0 0 3 1.500 1.500 0 1 0 0-3 1.500 1.400 0 1 0 0-2.800Z"/>'),
    gift: sv('<path d="M4 11.5h16V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM3 7.500h18v4H3ZM12 7.500V21M12 7.500C9 7.500 7 6.400 7 4.800 7 3.700 7.900 3 9 3c1.800 0 3 2 3 4.500ZM12 7.500c3 0 5-1.100 5-2.700C17 3.700 16.100 3 15 3c-1.800 0-3 2-3 4.500Z"/>'),
    fam: sv('<circle cx="8" cy="7.5" r="3"/><circle cx="17" cy="9" r="2.3"/><path d="M2.5 19.5c.4-3.6 2.6-5.5 5.5-5.5s5.1 1.9 5.5 5.5M15.5 14.3c3 0 5.2 1.6 5.8 5.2"/>'),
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
  /* насны ангилал: админ кино нэмэхдээ сонгоно. 18+ бол зөвхөн 18+ хэсэгт гарна */
  const AGES = [['0+', 'Бүх нас'], ['13+', '13+'], ['16+', '16+'], ['18+', '18+']], ageT = m => m.age && !m.x ? `<span class="n">${esc(m.age)}</span>` : '';
  const ageBtn = (v, no18) => `<div class="ft3 ags" role="group" aria-label="Насны ангилал">${AGES.filter(x => X18 && !no18 || x[0] !== '18+').map(x => `<button type="button" data-ag="${x[0]}" aria-pressed="${x[0] === v}">${x[1]}</button>`).join('')}</div>`;
  const meta = m => `<div class="mt"><span>${esc(m.g)}</span>${ageT(m)}${m.d ? `<span class="n">${esc(m.d)}</span>` : ''}${m.soon ? '<span>Удахгүй гарна</span>' : `<span class="n">${money(m.p)}, ${rh(m)} цаг</span>`}</div>`;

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
  function pack(p, i, n, m) {
    const x = n > 1 ? i / (n - 1) : 1, mix2 = (a, b) => a + (b - a) * x, many2 = n > 2;
    return `<button type="button" class="pk" data-plan="${p.id}" style="${fr(m)};--pw:${mix2(many2 ? 70 : 86, 100).toFixed(1)}%;--ph:${Math.round(mix2(many2 ? 300 : 360, many2 ? 492 : 430))}px;--pf:${mix2(1, many2 ? 1.42 : 1.25).toFixed(2)}">
      <span class="fr"></span>${screen(m, { plain: true, z: many2 ? (phone.matches ? 1.06 : 1.34) : (phone.matches ? 1.06 : 1) })}
      <span class="tx">${p.badge || p.best ? `<span class="tg">${esc(p.badge || 'Санал болгох')}</span>` : ''}<span class="d h">${esc(p.name)}</span>${p.old > p.price ? `<s class="n">${money(p.old)}</s>` : ''}<span class="pz n">${money(p.price)}</span>${p.descr ? `<span class="pd">${esc(p.descr)}</span>` : `<span class="pd n">өдөрт ${money(Math.round(p.price / p.days))}</span>`}</span></button>`;
  }
  /* админы сонгосон нүүр зураг: киноны постер эсвэл өөрийн зураг. Сонгоогүй бол өөрөө тааруулна */
  const covOf = c => { if (!c) return null; if (c.m) return c.m; if (c.f) { const m = film(c.f); return m && !m.off && !m.x ? m : null; } return c.img ? Object.assign({ id: 0, n: '', g: '', d: '', p: 0, s: '', L: 0, e: 0, top: 0, px: [0, 1], ar: .75 }, c) : null; };
  const cover = p => p && (p.kind === 'vip' || p.kind === 'family') ? covOf(p.cov) : null;
  const packPic = () => { const l = vips(); return cover(l.find(p => p.best) || l[0]) || pic(CFG.page.pack); };
  const artFor = kind => { const every = kind === 'vip' ? newest() : ageOk() ? adults() : [], l = every.filter(m => m.L), own = l.filter(m => m.own && m.px && m.px[0] > .1 && m.px[1] < .9).sort((a, b) => b.id - a.id), pick = PLANS.filter(p => p.kind === kind).map(p => film(PLA[p.id] || p.art)).filter(m => m && !m.off && (kind === 'vip' || ageOk())); const u = own.length >= 4 ? own : [...new Map([...pick, ...l, ...every].map(m => [m.id, m])).values()]; return [...u, ...(kind === 'vip' ? NIL.slice(0, Math.max(0, 4 - u.length)) : NIL.slice(4))]; };
  const packs = (kind, list) => { const l = list || plans().filter(p => p.kind === kind), a = artFor(kind); if (!a.length || !l.length) return ''; const cs = l.map(cover), used = new Set(cs.map(m => m && m.id).filter(Boolean)), sp = a.slice(l.length).filter(m => !used.has(m.id)); return `<div class="pks">${l.map((p, i) => { const m = a[i % a.length]; return pack(p, i, l.length, cs[i] || (m.id && used.has(m.id) && sp.length ? sp.shift() : m)); }).join('')}</div>`; };
  const single = () => `<div class="one"><p>${wd('p_one')}</p><a class="b s" href="#/movies">${wd('p_onebtn')}</a></div>`;

  /* ---------- нүүр ---------- */
  const cta = m => { if (m.soon) return `<a class="b" href="#/m/${m.id}">Сануулга авах</a>`; const a = access(m); return a ? `<a class="b" href="#/watch/${m.id}">${I.play}${prog(m) ? 'Үргэлжлүүлэх' : 'Үзэх'}</a>` : `<a class="b" href="#/m/${m.id}">${I.play}Үзэх</a>`; };
  const trail = m => REAL || m.id >= 100 ? '' : `<button class="b s" type="button" data-trailer="${m.id}">${I.film}Трейлер</button>`;
  /* багц ба 18+ хэсэг: нүүр хуудасны доод хэсэг. Зар руу ордог /promo хуудсанд 18+ гарахгүй */
  /* нүүр хуудасны хоёр товч: VIP, гэр бүл */
  const hbs = (all, promo) => {
    const mp = !all && user() ? S.get('plans', {}) : {}, hv = (mp.vip || 0) > Date.now(), f = !hv && fams()[0], v = !hv && vips().length, x = promo || (mp.adult || 0) > Date.now() ? 0 : has18(), hid = k => txs()[k] === '-', b = (c, k, h, i, n, t) => `<a class="b hb ${c}" href="${h}" style="${cst(k)}">${i}<span><b>${n}</b><small class="n">${t}</small></span></a>`;
    const l = [v && !hid('hb_vip') ? b('vip', 'col_vip', '#/packages', I.crown, wd('hb_vip') || wd('vip_name'), money(minVip()) + '-өөс') : '', f && !hid('hb_fam') ? b('hbf', 'col_fam', '#/packages?b=fam', I.fam, wd('hb_fam') || wd('fam_name'), `${money(f.price)}<i>, ${f.devices} төхөөрөмж</i>`) : '', x && !hid('hb_x') ? b('x18', '', '#/18', I.b18, wd('hb_x') || wd('x_name'), open18() ? money(min18()) + (x18s().length > 1 ? '-өөс' : '') : 'Удахгүй') : ''].filter(Boolean);
    return l.length ? `<nav class="w hbs" aria-label="Багц">${l.join('')}</nav>` : '';
  };
  /* гэр бүл хэсгийн зурагт: дүртэй постер бол толгой нь дэлгэцнээс дээш гарна */
  const tvs = m => {
    const Y = lineOf(m, .088), z = m.L ? Math.max(1, .56 * m.ar / (1 - Y)) : 9; if (z > 1.3) return `<span class="d tv" data-sl="0"><img src="${src(m, 'p')}" alt="" loading="lazy" decoding="async"></span>`;
    return `<span class="d tv d3" data-sl="0" style="--L:${m.L};--Y:${Y};--E:${m.e || 0};--ar:${m.ar};--z:${z.toFixed(3)}"><span class="sn"><img class="im" src="${src(m, 'p')}" alt="" loading="lazy" decoding="async"></span><span class="pw"><img class="po" src="${src(m, 't')}" alt="" loading="lazy" decoding="async"></span></span>`;
  };
  const famBox = list => {
    const fs = list || fams(), p = fs[0]; if (!p) return ''; const c0 = (fs.find(x => x.cov) || p).cov || {}, own = [covOf(c0), ...[0, 1, 2].map(i => covOf((c0.s || [])[i]))], used = new Set(own.map(m => m && m.id).filter(Boolean)), l0 = [...newest(), ...NIL.filter(m => !m.x)], sp = l0.slice(4).filter(m => !m.id || !used.has(m.id)), l = own.map((m, i) => m || (l0[i].id && used.has(l0[i].id) && sp.length ? sp.shift() : l0[i])), im = (i, k) => `<img src="${src(l[i], k)}" alt="" loading="lazy" decoding="async">`, nt = wr('f_note', p.devices);
    const price = x => `${x.old > x.price ? `<s class="n">${money(x.old)}</s>` : ''}<b class="n">${money(x.price)}</b>`;
    const bg = col('col_famb'), [bh, bs, bl] = bg ? hsl(bg) : [], room = bg && hex(bh, bs, Math.min(bl, .24));
    return `<section class="fam" id="fam" style="${fr(l[0])}${bg ? `;--fr:${room};--fra:${room}b8` : ''}"><div class="w"><div class="tx">${p.badge ? `<span class="tg">${esc(p.badge)}</span>` : ''}<h2>${wd('fam_name')}</h2><p class="sub">${p.descr ? esc(p.descr) : wd('f_sub', p.devices)}</p>${fs.length > 1 ? `<ul class="fpl">${fs.map(x => `<li><span><b>${esc(x.name)}</b><small>${x.devices} төхөөрөмж</small></span><span class="fpz">${price(x)}</span><button class="b sm" type="button" data-plan="${x.id}" style="${cst('col_fam')}">${wd('f_btn2')}</button></li>`).join('')}</ul>` : `<p class="fpz">${price(p)}<span>${[esc(p.name), wd('f_meta')].filter(Boolean).join(', ')}</span></p><div class="go"><button class="b" type="button" data-plan="${p.id}" style="${cst('col_fam')}">${wd('f_btn')}</button></div>`}${nt ? `<p class="nt">${esc(nt)}</p>` : ''}</div>
      <div class="fmd" aria-hidden="true">${tvs(l[0])}<span class="d pad" data-sl="1">${im(1, 'ps')}</span><span class="d ph" data-sl="2">${im(2, 'ps')}</span><span class="d ph b2" data-sl="3">${im(3, 'ps')}</span></div></div></section>`;
  };
  const tail = promo => `<section class="w sec" id="bagts"><h2>${wd('p_title')}</h2><p class="sub">${wd('p_sub')}</p>${packs('vip')}${single()}</section>
    ${famBox()}
    ${promo ? '' : x18Box()}`;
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
    ${promo ? hbs(0, 1) : hbs()}
    ${cont.length ? `<section class="w sec"><h2>${wd('h_cont')}</h2>${row(cont, { prog: true })}</section>` : ''}
    ${fy.length > 4 ? `<section class="w sec" data-room="${fy[0].id}"><h2>${wd('h_for')}</h2>${row(fy)}</section>` : ''}
    ${nw.length ? `<section class="w sec" data-room="${nw[0].id}"><div class="sh"><h2>${wd('h_new')}</h2><a class="lk" href="#/movies">${wd('h_all')}</a></div><div class="gr t10">${nw.slice(0, 12).map(m => card(m)).join('')}</div></section>` : ''}
    ${top.length > 4 ? `<section class="w sec" data-room="${t0.id}"><h2>${RTOP || txs().h_top ? wd('h_top') : 'Эхний арав'}</h2>
      <div class="tp"><ol id="tp">${top.map((m, i) => `<li><a href="#/m/${m.id}" data-id="${m.id}"${i ? '' : ' class="on"'}><span class="rk n">${i + 1}</span><span class="im"><img src="${src(m, 'ps')}" alt="" loading="lazy" width="440" height="660"></span><span class="nm">${esc(T(m))}</span><span class="m n">${esc(m.g)}, ${money(m.p)}</span></a></li>`).join('')}</ol>
      <div class="pv" id="pv" aria-hidden="true">${screen(t0, { plain: true })}</div></div></section>` : ''}
    ${rooms.length > 1 ? `<section class="w sec" data-room="${rooms[0][1].id}"><div class="sh"><h2>${wd('h_gen')}</h2><button class="b s sm" type="button" data-pickme>${I.dice}${wd('h_pick')}</button></div><div class="rms">${rooms.map(([g, m, n]) => `<a class="rm" href="#/movies?g=${encodeURIComponent(g)}" data-id="${m.id}">${screen(m, { plain: true, z: phone.matches ? 1.24 : 1, in: `<span class="gn"><b class="h">${esc(g)}</b><span class="n">${n} кино</span></span>` })}</a>`).join('')}</div></section>` : ''}
    ${sn.length ? `<section class="w sec" data-room="${sn[0].id}"><h2>${wd('h_soon')}</h2>${row(sn)}</section>` : ''}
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
      if (dlg.open || !/^#?\/?$/.test(location.hash)) return; S.set('promoSeen', true); const m = packPic();
      openDlg(`<div class="dk" style="${fr(m)};background:${m.room};border-radius:inherit;margin:-28px;padding:28px"><div style="width:56%;margin:44px auto 0">${screen(m, { plain: true })}</div><h3 id="dlgT" style="margin-top:22px;padding:0">${wd('w_title')}</h3><p style="margin-top:8px">${wd('w_sub')}</p><a class="b wide" href="#/packages" data-close style="margin-top:20px">${wd('w_btn')}</a></div>`);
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
  function bindPlans() { on('[data-plan]', 'click', (e, b) => { const p = plan(b.dataset.plan); if (!p) return; if (p.kind === 'adult' && !ageOk()) askAge(() => startPay({ plan: p })); else startPay({ plan: p }); }); }

  /* ---------- бүх кино ---------- */
  function movies(q) {
    const gs = ['Бүгд', ...GENRES.filter(g => normal().some(m => m.g === g))];
    return `<section class="w pg"><div class="mvh"><h1>${wd('m_movies')}</h1><button class="b s" type="button" data-pickme>${I.dice}${wd('h_pick')}</button></div><div class="ft2" role="group" aria-label="Төрөл">${gs.map(g => `<button type="button" data-g="${esc(g)}" aria-pressed="${g === (q.g || 'Бүгд')}">${esc(g)}</button>`).join('')}</div>
      <details class="flt"${q.t ? ' open' : ''}><summary>${wd('a_heroes')}, ${wd('a_stories').toLowerCase()} сонгох</summary>${[[wd('a_heroes'), HEROES], [wd('a_stories'), STORIES]].map(([h, l]) => `<div class="flr"><span>${h}</span><div class="ft3">${l.filter(t => normal().some(m => tags(m).includes(t))).map(t => `<button type="button" data-tr="${esc(t)}" aria-pressed="${t === q.t}">${esc(t)}</button>`).join('')}</div></div>`).join('')}</details><div class="srt"><label for="so">Эрэмбэ</label><select class="in" id="so">${[['new', 'Шинэ нь эхэнд'], ...(RTOP ? [['top', 'Их үзсэн нь эхэнд']] : []), ['short', 'Богино нь эхэнд'], ['cheap', 'Хямд нь эхэнд']].map(o => `<option value="${o[0]}"${o[0] === (q.s || 'new') ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div><div id="gx"></div></section>`;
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
    const mm = `<div class="mt"><span>${esc(m.g)}</span>${ageT(m)}${m.d ? `<span class="n">${esc(m.d)}</span>` : ''}${m.v ? `<span class="n">${many(m.v)} хүн үзсэн</span>` : ''}</div><div class="go">${main}${trail(m)}</div>`;
    return `<section class="w">${phone.matches ? `<div class="sol">${screen(m, { plain: true })}</div><div class="cfi"><h1>${esc(T(m))}</h1>${mm}</div>` : `<div class="tv" id="tv">${stage(m, 0, mm, 'h1')}</div>`}
      <div class="inf"><div><p class="big">${esc(m.s || (m.soon ? 'Удахгүй гарна. Гармагц нь эндээс үзнэ.' : '') || 'QPay-ээр төлмөгц шууд нээгдэнэ. Төлснөөс хойш ' + rh(m) + ' цагийн турш хэдэн ч удаа үзэж болно.')}</p>${tags(m).length ? `<div class="ft3" style="margin-top:20px">${tags(m).map(t => `<a href="#/movies?t=${encodeURIComponent(t)}">${esc(t)}</a>`).join('')}</div>` : ''}<div class="go"><button class="b s sm" type="button" data-save="${m.id}" data-l="1" aria-pressed="${saved(m.id)}">${saved(m.id) ? I.saved + 'Хадгалсан' : I.save + 'Дараа үзэх'}</button><button class="b s sm" type="button" data-share="${m.id}">${I.share}Хуваалцах</button></div></div>
      ${m.soon ? `<div class="buy sq"><p class="pr0 h">Удахгүй</p><p style="margin-top:10px">Гармагц танд сайт дээр мэдэгдэнэ. Мэдэгдлээ асаасан бол утсанд ч ирнэ.</p><button class="b wide" type="button" data-rem="${m.id}" aria-pressed="${rm}">${rm ? 'Сануулна' : 'Гарахаар нь сануул'}</button></div></div></section>` : `<div class="buy sq">${a && a.type === 'admin' ? `<p class="soft">Админ эрхээр нээлттэй</p><a class="b wide" href="#/watch/${m.id}" style="margin-top:14px">${I.play}Үзэх</a><button class="b s wide" type="button" data-rent="${m.id}">QPay турших <span class="n">${money(m.p)}</span></button>` : a ? `<p class="soft">Танд нээлттэй. Дуусахад</p><p class="pr0 h" style="margin-top:4px">${cd(a.until)}</p><a class="b wide" href="#/watch/${m.id}">${I.play}Үзэх</a>` : `<p class="pr0 h n">${money(m.p)}</p><button class="b wide${m.x ? ' x18' : ''}" type="button" data-rent="${m.id}">${wd('c_pay')}</button><a class="b s wide" href="#/${m.x ? '18?b=1' : 'packages'}">${m.x ? '18+ багц харах' : wd('c_vip')}</a>`}
        ${a && a.type === 'admin' ? '' : pcNote()}<ul>${['c_l1', 'c_l2', 'c_l3'].map(k => wd(k, 0, rh(m))).filter(Boolean).map(t => `<li>${t}</li>`).join('')}</ul>${m.x ? '' : `<button class="gft" type="button" data-gift="${m.id}">${I.gift}<span>${wd('c_gift')}<small>${wd('c_gift2')}</small></span></button>`}</div></div></section>${a ? '' : `<div class="sb" id="sb"><span class="im"><img src="${src(m, 'ps')}" alt="" width="440" height="660"></span><span style="min-width:0"><b>${esc(T(m))}</b><small>${rh(m)} цаг үзнэ</small></span><button class="b sm${m.x ? ' x18' : ''}" type="button" data-rent="${m.id}"><span class="n">${money(m.p)}</span> төлөх</button></div>`}`}
      ${sim.length ? `<section class="w sec"><h2>${wd('c_sim')}</h2>${row(sim)}</section>` : ''}`;
  }
  const KP = {};
  function bindMovie(id) {
    { const m = film(id); if (m && !m.off && !m.x) track('ViewContent', { content_ids: [String(m.id)], content_name: T(m), content_type: 'product', value: m.p, currency: 'MNT' }); }
    if (REAL && !(id in KP)) { KP[id] = 0; fetch('k/' + id + '.html', { method: 'HEAD' }).then(x => { KP[id] = x.ok ? 1 : 0; }).catch(() => {}); }
    const m = film(id); if (m) light(m); if (m && !m.x) S.set('looked', [m.id, ...S.get('looked', []).filter(x => x !== m.id)].slice(0, 12)); const tv = $('#tv');
    on('[data-rem]', 'click', async () => { if (!user()) { toast('Эхлээд нэвтэрнэ үү'); return go('#/login?next=/m/' + id); } const l = S.get('remind', []), h = l.includes(m.id); if (REAL) { const x = await rpc('remind', { _token: tok(), _film: m.id, _on: !h }); if (x.error) return toast(x.error); } S.set('remind', h ? l.filter(x => x !== m.id) : [m.id, ...l]); $$('[data-rem]').forEach(b => { b.setAttribute('aria-pressed', String(!h)); b.textContent = h ? 'Гарахаар нь сануул' : 'Сануулна'; }); toast(h ? 'Сануулахаа болилоо' : 'Гармагц танд мэдэгдэнэ'); });
    if (tv && !reduce) par(tv);
    on('[data-rent]', 'click', (e, b) => startPay({ film: film(b.dataset.rent) })); on('[data-gift]', 'click', () => gift(m)); bindTrailers(); bindGate();
    const sb = $('#sb'), mb = $('.cfi .go'), by = $('.buy'); if (sb && mb) { const v = new Map(), io = new IntersectionObserver(es => { es.forEach(e => v.set(e.target, e.isIntersecting)); sb.classList.toggle('on', !v.get(mb) && !v.get(by) && mb.getBoundingClientRect().top < 0); }, { rootMargin: '-80px 0px -150px 0px' }); [mb, by, $('.ft')].forEach(e => io.observe(e)); obs.push(io); }
  }

  /* найздаа бэлэглэх: найзынх нь дугаарт эрх нээгдэнэ */
  function gift(m) {
    openDlg(`<h3 id="dlgT">«${esc(T(m))}» бэлэглэх</h3><p style="margin-top:12px">Найз тань энэ дугаараараа нэвтрэхэд кино ${rh(m)} цаг нээлттэй байна.</p><form id="gf" novalidate><div class="fd"><label for="gp">Найзын утасны дугаар</label><input class="in n" id="gp" type="tel" inputmode="numeric" maxlength="8" placeholder="88000000" autocomplete="off"></div><p class="er" id="ge" aria-live="polite"></p><button class="b wide" type="submit">${I.gift}<span class="n">${money(m.p)}</span> төлж бэлэглэх</button></form>`);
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
  const FAQ = () => [1, 2, 3, 4, 5, 6].map(i => [wd('q' + i), i === 4 && !txs().a4 && !fams().length ? esc(fill('Нэг бүртгэлээр {төхөөрөмж} төхөөрөмж дээр зэрэг үзнэ.')) : wd('a' + i)]).filter(f => f[0] && f[1]);
  const faq = l => `<div class="faq">${l.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div>`;
  const packages = () => `<section class="w pg"><h1>${wd('m_pack')}</h1><p class="sub">${wd('p_page')}</p>${pcNote()}${packs('vip')}${single()}</section>
    ${famBox()}
    ${x18Box()}
    <section class="w sec"><h2>Асуулт, хариулт</h2><div style="margin-top:22px;max-width:860px">${faq(FAQ().slice(0, 4))}</div></section>`;
  const help = () => `<section class="w pg"><h1>Тусламж</h1><div class="how"><h2>Киногоо яаж үзэх вэ</h2><ol><li>Утасныхаа <b>Chrome</b> эсвэл <b>Safari</b> дээр mbtv.mn нээнэ</li><li>Төлбөр төлсөн дугаар, имэйлээрээ нэвтэрнэ</li><li>Киногоо сонгоод үзнэ</li></ol><p>Хуулахаас хамгаалсан тул компьютер дээр кино тоглохгүй. Компьютер дээр байгаа бол доорх зааврыг нээгээд, гарсан кодыг утсаараа уншуулна.</p>${PC ? '<button class="b s" type="button" data-phone>Утсаар үзэх заавар</button>' : ''}</div><div style="margin-top:44px;max-width:860px">${faq(FAQ())}</div><div class="go" style="margin-top:34px"><button class="b" type="button" data-msg>Фэйсбүүкээр бичих</button></div></section>`;

  /* ---------- 18+ ---------- */
  const door = `<div class="dw" aria-hidden="true"><span class="lt"></span><span class="bx1"><b>18+</b></span><span class="pn"></span></div>`;
  /* 18+ багцын хэсэг: нүүр, багц, 18+ хуудсанд ижил. Кино ороогүй үед зарахгүй */
  function x18Box(list, here) {
    const l = list || (has18() ? x18s() : []); if (!l.length) return ''; const on1 = !!list || open18(), own = !list && user() ? S.get('plans', {}).adult || 0 : 0;
    return `<section class="dr" id="b18"><div class="w"><div class="tx"><h2>${here ? wd('x_name') : wd('x_title')}</h2><p class="sub">${here ? 'Хугацаандаа бүх 18+ киног хязгааргүй үзнэ. Автоматаар дахин мөнгө татахгүй.' : wd('x_sub')}</p>
      ${own > Date.now() ? `<p class="xow">Таны багц идэвхтэй, <b>${cd(own)}</b> үлдсэн.</p>` : ''}<ul class="xp">${l.map(p => `<li><span><b>${esc(p.name)}</b>${p.badge ? `<i>${esc(p.badge)}</i>` : ''}<small>${p.descr ? esc(p.descr) : 'өдөрт ' + money(Math.round(p.price / p.days))}</small></span><strong class="n">${p.old > p.price ? `<s>${money(p.old)}</s>` : ''}${money(p.price)}</strong>${on1 ? `<button class="b x18" type="button" data-plan="${p.id}">${l.length > 1 ? 'Авах' : wd('x_btn')}</button>` : ''}</li>`).join('')}</ul>
      ${on1 ? '' : '<p class="xnt">Эхний 18+ кинонууд удахгүй орно. Кино ормогц багцыг худалдаж авах боломжтой болно.</p>'}${here || (!on1 && !list) ? '' : '<div class="go"><a class="b s" href="#/18">18+ кинонуудыг үзэх</a></div>'}</div>${door}</div></section>`;
  }
  function gate(next) {
    return `<section class="w pg x18g"><div class="ok"><div><h1>18 нас хүрсэн үү?</h1><p class="sub">Энэ хэсэгт зөвхөн насанд хүрэгчдэд зориулсан кино байна.</p><div class="go"><button class="b x18" type="button" id="ageY" data-next="${esc(next)}">Тийм, 18 хүрсэн</button><a class="b s" href="#/">Үгүй, буцах</a></div><p class="nt">«Тийм» гэж дарснаар та 18 нас хүрсэн гэдгээ баталж, <a class="lk" href="#/terms">үйлчилгээний нөхцөлийг</a> зөвшөөрнө.</p></div>${door}</div></section>`;
  }
  const bindGate = () => on('#ageY', 'click', (e, b) => { S.set('age', true); go(b.dataset.next); });
  const adult = () => ageOk() ? `<section class="w pg"><h1>${wd('x_title')}</h1><p class="sub">${adults().length ? wd('x_sub') : 'Эхний кинонууд удахгүй орно. Шинэ кино орохоор энд гарна.'}</p>${adults().length ? `<div class="gr">${adults().sort((a, b) => (a.srt || 0) - (b.srt || 0) || b.id - a.id).map(m => card(m)).join('')}</div>` : '<div class="go"><a class="b s" href="#/movies">Бусад киног үзэх</a></div>'}</section>${x18Box(null, 1)}` : gate('#/18');
  function askAge(cb) {
    openDlg(`<h3 id="dlgT">18 нас хүрсэн үү?</h3><p style="margin-top:12px">Энэ хэсэг зөвхөн насанд хүрэгчдэд зориулагдсан. «Тийм» гэж дарснаар та 18 нас хүрсэн гэдгээ баталж байна.</p><div class="go"><button class="b x18" type="button" id="ay">Тийм, 18 хүрсэн</button><button class="b s" type="button" data-close>Үгүй</button></div>`);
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
        <div id="fSure" hidden><p class="bign n" id="sureN"></p></div>
        <p class="er" id="er" aria-live="polite"></p><button class="b wide" type="submit" id="lb">Үргэлжлүүлэх</button><p class="nt" id="haspin" hidden><button type="button" class="lk" id="chg">Дугаар солих</button></p><button class="b s wide" type="button" id="skip" hidden style="margin-top:10px">Дараа үүсгэх</button><button class="b s wide" type="button" id="fixn" hidden style="margin-top:10px">Үгүй, дугаараа засах</button></form>
      <div id="gw"><div class="or">эсвэл</div><button class="b s wide" type="button" id="gb"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.1-3.100-.4-4.600H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.900 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>Google-ээр нэвтрэх</button></div>${REAL ? '' : '<p class="nt">Демо: SMS явахгүй, дурын 6 оронтой код бичээд орно.</p><p style="margin-top:10px"><a class="lk" href="?real=1#/login">Жинхэнэ сайтын нэвтрэлт (админ, эзэн)</a></p>'}</div></div></section>`;
  }
  function bindLogin(q) {
    light(pic(CFG.page.login));
    if (user()) { go(q.next ? '#' + q.next : '#/my'); return; }
    const er = $('#er'), users = () => S.get('users', {}); let step = 'ph', ph = '', reset = false;
    const set = st => {
      step = st; $('#fPin').hidden = st !== 'pin'; $('#fCode').hidden = st !== 'code'; $('#fSet').hidden = st !== 'set' && st !== 'new'; $('#fPh').hidden = st === 'set' || st === 'sure'; $('#fSure').hidden = $('#fixn').hidden = st !== 'sure'; $('#ph').readOnly = st !== 'ph'; $('#skip').hidden = st !== 'set'; $('#gw').hidden = st !== 'ph' || (REAL && !CFGS.google); $('#haspin').hidden = st !== 'new';
      $('#lb').textContent = { ph: 'Үргэлжлүүлэх', pin: 'Нэвтрэх', code: 'Баталгаажуулах', set: 'PIN хадгалах', new: 'Бүртгүүлэх', sure: 'Мөн, бүртгүүлэх' }[st];
      if (st === 'set') { $('#lh').textContent = 'PIN үүсгэх'; $('#lp').textContent = 'Дараагийн удаа SMS хүлээхгүй, дугаар болон PIN-ээр шууд орно.'; }
      if (st === 'sure') { $('#lh').textContent = 'Энэ таны дугаар мөн үү?'; $('#lp').textContent = 'Төлсөн кино, багц зөвхөн энэ дугаар дээр нээгдэнэ. Нэг тоо зөрвөл дараа нь үзэж чадахгүй.'; $('#sureN').textContent = ph.slice(0, 4) + ' ' + ph.slice(4); }
      if (st === 'new') { $('#lh').textContent = 'Бүртгэл үүсгэх'; $('#lp').textContent = 'Энэ дугаар шинэ байна. 4 оронтой PIN зохиогоорой, SMS хүлээхгүй. Дараа нь дугаар, PIN-ээрээ орно.'; } else if (st === 'ph') { $('#lh').textContent = 'Нэвтрэх'; $('#lp').textContent = 'Утасны дугаараа бичнэ. Анх удаа бол PIN зохиогоод бүртгүүлнэ.'; }
      const f = { pin: '#pin', code: '#cde', set: '#np', new: '#np' }[st]; if (f) setTimeout(() => $(f) && $(f).focus(), 40);
    };
    const cool = () => { const r = $('#resend'), w = $('#cdw'); const u = () => { if (!r.isConnected) return clearInterval(t); const s = Math.ceil((S.get('smsUntil', 0) - Date.now()) / 1000); r.disabled = s > 0; w.textContent = s > 0 ? s + ' секундын дараа' : ''; if (s <= 0) clearInterval(t); }; const t = setInterval(u, 300); timers.push(t); u(); };
    if (REAL) { set('ph'); on('#chg', 'click', () => set('ph')); on('#fixn', 'click', () => { set('ph'); $('#ph').focus(); }); }
    const busy = async f => { const b = $('#lb'), h = b.innerHTML; b.disabled = true; b.innerHTML = LD() + 'Түр хүлээнэ үү'; const x = await f(); if (b.isConnected) { b.disabled = false; b.innerHTML = h; } return b.isConnected ? x : null; };
    const sent = x => { if (!x) return; if (x.error) { er.textContent = x.error; return; } if (x.step === 'pin' || x.step === 'new') return set(x.step); S.set('smsUntil', Date.now() + x.wait * 1000); S.set('smsFor', ph); toast(x.fresh ? ph + ' дугаарт код илгээлээ' : 'Код саяхан явсан. SMS-ээ шалгана уу.'); set('code'); cool(); };
    const enter = x => { setTok(x.token); join(x.me); };
    const send = async bad => {
      if (step === 'ph') { ph = $('#ph').value.replace(/\D/g, ''); if (!/^[6-9]\d{7}$/.test(ph)) return bad('8 оронтой утасны дугаар бичнэ үү.', '#ph'); if (S.get('setpin', false)) { reset = true; S.del('setpin'); return sent(await busy(() => rpc('sms', { _phone: ph }))); } return sent(await busy(() => rpc('start', { _phone: ph }))); }
      if (step === 'pin') { const v = $('#pin').value; if (!/^\d{4}$/.test(v)) return bad('PIN 4 оронтой тоо байна.', '#pin'); const x = await busy(() => rpc('pin', Object.assign({ _phone: ph, _pin: v }, DEV))); if (!x) return; if (x.error) return bad(x.error, '#pin'); enter(x); return done(user()); }
      if (step === 'code') { const v = $('#cde').value.replace(/\D/g, ''); if (v.length !== 6) return bad('6 оронтой код бичнэ үү.', '#cde'); const x = await busy(() => rpc('verify', Object.assign({ _phone: ph, _code: v }, DEV))); if (!x) return; if (x.error) return bad(x.error, '#cde'); enter(x); return !x.me.user.pin || reset ? set('set') : done(user()); }
      const v = $('#np').value; if (!/^\d{4}$/.test(v)) return bad('PIN 4 оронтой тоо байна.', '#np'); if (weak(v)) return bad('Амархан таагдах PIN байна (1111, 1234 гэх мэт). Өөрийг сонгоно уу.', '#np'); if (v !== $('#np2').value) return bad('Хоёр PIN таарахгүй байна.', '#np2');
      if (step === 'new') return set('sure');
      if (step === 'sure') { const x = await busy(() => rpc('signup', Object.assign({ _phone: ph, _pin: v }, DEV))); if (!x) return; if (x.error) { if (/бүртгэлтэй/.test(x.error)) set('pin'); return bad(x.error, ''); } enter(x); track('CompleteRegistration'); return done(user()); }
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
    if (inApp()) { const u = location.origin + '/' + (PG() === '2' ? '?p=2' : '') + '#/login' + (next ? '?next=' + encodeURIComponent(next) : ''); if (/Android/i.test(UA)) return outside(u); return guide('Фэйсбүүк, Мессенжер дотор Google-ээр нэвтрэх боломжгүй. Утасны дугаараараа ороорой, эсвэл сайтаа Safari-д нээнэ үү.'); }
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
  /* аль фэйсбүүк хуудаснаас ирсэн: mbtv.mn (1), mbtv.mn/?p=2 (2). Сүүлд дарсан холбоос нь тооцогдоно */
  if (REAL) { const p = new URLSearchParams(location.search).get('p'); if (p === '1' || p === '2') S.set('pg', p); }
  const PG = () => S.get('pg', '1') === '2' ? '2' : '1';
  const is18 = o => o.kind === 'rent' ? !!(film(o.ref) || {}).x : (plan(o.ref) || {}).kind === 'adult'; // 18+ киноны нэр, хуудсыг Meta руу явуулахгүй
  function track(n, v, id) { const px = REAL && (PG() === '2' && CFGS.pixel2 || CFGS.pixel); if (!px || /^\/admin/.test(parse().p)) return; if (!window.fbq) { const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); }; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = []; window._fbq = f; const e = document.createElement('script'); e.async = true; e.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.append(e); String(px).split(',').forEach(i => window.fbq('init', i)); } window.fbq('track', n, v || {}, id ? { eventID: id } : undefined); }
  const adIds = () => { const g = k => (document.cookie.split('; ').find(c => c.startsWith(k + '=')) || '').slice(k.length + 1); let c = g('_fbc'); if (!c) { const i = S.get('fbclid', ''); if (i) c = 'fb.1.' + Date.now() + '.' + i; } return { fbp: g('_fbp'), fbc: c, ua: UA, p: PG() }; };
  if (REAL) { const i = new URLSearchParams(location.search).get('fbclid'); if (i) S.set('fbclid', i); }

  /* ---------- захиалга, төлбөр ---------- */
  const orders = () => S.get('orders', []);
  const order = c => orders().find(o => o.code === c);
  const saveOrder = o => { const l = orders(), i = l.findIndex(x => x.code === o.code); if (i > -1) l[i] = o; else l.unshift(o); S.set('orders', l); };
  const pname = p => wr(p.kind === 'adult' ? 'x_name' : p.kind === 'family' ? 'fam_name' : 'vip_name') + ', ' + p.name;
  const newCode = () => { let c; do { c = 'MB-' + Math.floor(1000 + Math.random() * 9000); } while (order(c)); return c; };
  function startPay(o) {
    if (o.film && o.film.x && !ageOk()) return askAge(() => startPay(o)); if (REAL && o.plan && !(o.plan.kind === 'adult' ? adults() : normal()).length) return toast((o.plan.kind === 'adult' ? '18+ кино' : 'Кино') + ' ормогц энэ багц нээгдэнэ');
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
  const qrSvg = (t, l) => { const q = window.qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" fill="#0c0c0e" role="img" aria-label="${l || 'QPay QR код'}"><path d="${d}"/></svg>`; };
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
      if (x.auth) return render(); if (x.me && x.order.status === 'paid') { take(x.me); track('Purchase', Object.assign({ value: x.order.price, currency: 'MNT', content_type: 'product' }, is18(x.order) ? {} : { content_name: x.order.title }), x.order.code); render(); scrollTo(0, 0); return; }
      if (loud && b) { b.disabled = false; b.innerHTML = h; $('#cm').textContent = x.error || 'Төлбөр хараахан ороогүй байна. Төлсөн бол хэдэн секундын дараа дахин шалгаарай.'; }
    };
    if (PAYS[o.code]) draw(); else load();
    timers.push(setInterval(() => { const g = Date.now() - t0 < 24e4 ? 5000 : 15000; if (!document.hidden && Date.now() - t0 < 18e5 && Date.now() - lastC >= g && PAYS[o.code] && PAYS[o.code].qr) check(false); }, 1000));
    const back = () => { if (!document.hidden) check(false); }; document.addEventListener('visibilitychange', back); obs.push({ disconnect: () => document.removeEventListener('visibilitychange', back) });
  }
  /* бэлэг хүлээж авсан хүн нэвтрэх үед эрх нь нээгдэнэ */
  function claim(u) { const g = S.get('gifts', {}), l = g[u.phone]; if (!l || !l.length) return; const r = S.get('rent', {}), n = S.get('notices', []); l.forEach(id => { const m = film(id); if (m) { r[id] = Math.max(r[id] || 0, Date.now()) + rh(m) * 36e5; n.push('Танд ирсэн бэлэг: ' + T(m)); } }); delete g[u.phone]; S.set('gifts', g); S.set('rent', r); S.set('notices', n); }
  function grant(o) {
    const n = Date.now(); if (o.gift) { const g = S.get('gifts', {}); (g[o.gift] = g[o.gift] || []).push(o.ref); S.set('gifts', g); return n; }
    if (o.kind === 'rent') { const r = S.get('rent', {}); r[o.ref] = Math.max(r[o.ref] || 0, n) + rh(film(o.ref)) * 36e5; S.set('rent', r); return r[o.ref]; }
    const p = plan(o.ref), ps = S.get('plans', {}), k = p.kind === 'adult' ? 'adult' : 'vip'; ps[k] = Math.max(ps[k] || 0, n) + p.days * 864e5; S.set('plans', ps); if (p.devices) S.set('fam', Math.max(S.get('fam', 0), n) + p.days * 864e5); return ps[k];
  }
  function paid(o, via) { if (o.status === 'paid') return; o.status = 'paid'; o.via = via; o.paidAt = Date.now(); o.until = grant(o); saveOrder(o); if (via === 'admin') { const n = S.get('notices', []); n.push(o.title); S.set('notices', n); } }
  const ST = { pending: 'Төлөөгүй', review: 'Шалгаж байна', paid: 'Төлсөн', cancel: 'Цуцалсан' };
  const asked = {}, artOf = o => { if (o.kind === 'rent') return film(o.ref) || pic(o.ref); const p = plan(o.ref); return p ? cover(p) || pic(p.art, p.kind === 'adult') : pic(CFG.page.pack); };
  const askP = t => { const ios = /iPhone|iPad|iPod/.test(UA), can = 'Notification' in window ? Notification.permission === 'default' : ios; return can && !S.get('push', false) && !S.get('pushAsked', false) ? `<div class="one"><p>${t}</p><button class="b s sm" type="button" id="py">Авна</button></div>` : ''; };
  function pay(code) {
    const o = order(code); if (!user()) { setTimeout(() => go('#/login')); return ''; }
    if (!o && REAL && !asked[code]) { asked[code] = 1; sync(true).then(() => { if (parse().p.startsWith('/pay/')) render(); }); return `<section class="w pg"><div class="qw">${LD('big')}</div></section>`; }
    if (!o) return none('Захиалга олдсонгүй', 'Захиалгын жагсаалтаас сонгоно уу.', '#/my', 'Миний захиалга');
    const m = artOf(o);
    if (o.status === 'paid' && o.gift) return `<section class="w ok"><div><h1 class="h" style="font-size:clamp(40px,6vw,88px)">Бэлэг бэлэн</h1><p class="sub"><b class="n">${esc(o.gift)}</b> дугаартай найз тань нэвтэрмэгц «${esc(T(m))}» ${rh(m)} цаг нээгдэнэ.</p><div class="go"><button class="b" type="button" data-share="${m.id}">${I.share}Найздаа холбоос илгээх</button><a class="b s" href="#/my">Миний захиалга</a></div>${REAL ? '' : '<p class="nt">Демо: бодит сайтад найзад тань SMS өөрөө очно.</p>'}</div><div style="width:min(100%,380px)">${screen(m, { plain: true })}</div></section>`;
    if (o.status === 'paid') return `<section class="w ok"><div><h1 class="h" style="font-size:clamp(40px,6vw,88px)">Төлбөр орлоо</h1><p class="sub">${esc(o.title)}. ${dt(o.until, o.kind === 'rent')} хүртэл нээлттэй.</p><div class="go">${o.kind === 'rent' ? `<a class="b" href="#/watch/${o.ref}">${I.play}Одоо үзэх</a>` : `<a class="b" href="#/${plan(o.ref).kind === 'adult' ? '18' : 'movies'}">Кино сонгох</a>`}<a class="b s" href="#/my">Миний захиалга</a></div>
      ${askP('Шинэ кино ороход мэдэгдэл авах уу?')}</div><div style="width:min(100%,380px)">${screen(m, { plain: true })}</div></section>`;
    const rv = o.status === 'review', bk = REAL ? ('bank' in o ? o.bank : CFGS.bank) : null, bo = !!(bk && bk.acct), only = bo && !!bk.only, sb = rv || only;
    return `<section class="w pg"><h1>Төлбөр</h1>${pcNote()}<div class="py"><div class="su"><div>${screen(m, { plain: true })}</div><div><p class="soft">Захиалга <b class="n">${esc(o.code)}</b></p><p style="font-weight:700;font-size:20px;margin-top:4px">${esc(o.title)}</p><p class="pz h n" style="margin-top:8px">${money(o.price)}</p><p class="soft">${o.kind === 'rent' ? rh(film(o.ref)) + ' цаг' : 'Автоматаар сунгахгүй'}</p>${REAL && !o.gift && user().phone ? `<p class="payn">Эрх нээгдэх дугаар <b class="n">${esc(user().phone.slice(0, 4) + ' ' + user().phone.slice(4))}</b><small>Өөр дугаар байвал төлөхөөсөө өмнө гараад зөв дугаараараа нэвтэрнэ үү.</small></p>` : ''}</div></div>
      <div class="pn2 sq">${REAL ? `${bo && !only ? `<div class="tgl" role="tablist" aria-label="Төлөх арга"><button type="button" role="tab" id="tQ" aria-selected="${!rv}">QPay</button><button type="button" role="tab" id="tB" aria-selected="${rv}">Дансаар</button></div>` : ''}<div id="pQ"${bo && sb ? ' hidden' : ''}>${payQ(o)}</div>${bo ? `<div id="pB"${sb ? '' : ' hidden'}>${only ? '<h2 style="font-size:24px;margin-bottom:14px">Дансаар шилжүүлнэ</h2>' : ''}<dl class="kv"><div><dt>Банк</dt><dd>${esc(bk.bank)}</dd></div><div><dt>Данс</dt><dd class="n">${esc(bk.acct)} <button type="button" class="lk" data-cp="${esc(bk.acct)}">Хуулах</button></dd></div><div><dt>Хүлээн авагч</dt><dd>${esc(bk.name)}</dd></div><div><dt>Дүн</dt><dd class="n">${money(o.price)}</dd></div><div><dt>Гүйлгээний утга</dt><dd class="n">${esc(o.code)} <button type="button" class="lk" data-cp="${esc(o.code)}">Хуулах</button></dd></div></dl>${rv ? '<p style="margin-top:18px"><span class="sg review">Шалгаж байна</span></p><p style="margin-top:10px">Админ шалгаад нээнэ. Нээгдмэгц энд мэдэгдэл гарна.</p>' + askP('Нээгдмэгц утсандаа мэдэгдэл авах уу?') : '<p class="nt">Гүйлгээний утгад захиалгын кодоо бичээрэй. Шалгаад нээнэ.</p><button class="b wide" type="button" id="sent" style="margin-top:18px">Шилжүүлсэн</button>'}</div>` : ''}` : `<div class="tgl" role="tablist" aria-label="Төлөх арга"><button type="button" role="tab" id="tQ" aria-selected="${!rv}">QPay</button><button type="button" role="tab" id="tB" aria-selected="${rv}">Дансаар</button></div>
        <div id="pQ"${rv ? ' hidden' : ''}><div class="qr sq">${qr()}</div><p style="text-align:center;margin-top:14px">Банкны аппаараа уншуулна, эсвэл банкаа сонгоно.</p><div class="bk">${BANKS.map(b => `<button type="button">${b}</button>`).join('')}</div><button class="b wide" type="button" id="chk" style="margin-top:16px">Төлбөр шалгах</button><p class="nt" style="text-align:center">Энэ бол демо QR, банкны апп уншихгүй. «Төлбөр шалгах» дарахад төлсөн болно.</p><p style="text-align:center;margin-top:8px"><a class="lk" href="?real=1#/packages">Жинхэнэ QPay-ээр турших</a></p></div>
        <div id="pB"${rv ? '' : ' hidden'}><dl class="kv"><div><dt>Банк</dt><dd>Хаан банк</dd></div><div><dt>Данс (жишээ)</dt><dd class="n">5000 000 000</dd></div><div><dt>Дүн</dt><dd class="n">${money(o.price)}</dd></div><div><dt>Гүйлгээний утга</dt><dd class="n">${esc(o.code)} <button type="button" class="lk" id="cpy">Хуулах</button></dd></div></dl>
        ${rv ? '<p style="margin-top:18px"><span class="sg review">Шалгаж байна</span></p><p style="margin-top:10px">Админ шалгаад нээнэ. Нээгдмэгц энд мэдэгдэл гарна.</p>' + askP('Нээгдмэгц утсандаа мэдэгдэл авах уу?') : '<button class="b wide" type="button" id="sent" style="margin-top:18px">Шилжүүлсэн</button>'}</div>`}</div></div></section>`;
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
    const wm = esc((u.phone || u.email) + '  ' + u.id), nx = nextOf(m).slice(0, 6), lw = `<div class="lw" aria-hidden="true">${LOGO}<b class="n">${wm}</b></div>`;
    if (pcOnly()) return `<section class="w pcg"><div class="im sq">${screen(m, { plain: true })}</div><div><h1>Утсаараа үзнэ үү</h1><p class="sub">Киног хуулахаас хамгаалж компьютер дээр тоглуулдаггүй. «${esc(T(m))}» танд нээлттэй, дуусахад ${cd(a.until)}.</p><div class="pcq"><div class="qr sq" id="pcq"></div><ol><li>Утасныхаа камераар кодыг уншуулна</li><li><b class="n">${esc(u.phone || u.email)}</b> бүртгэлээрээ нэвтэрнэ</li><li>Кино шууд нээгдэнэ</li></ol></div><p class="nt">Таблет, зурагтын хөтчөөр mbtv.mn руу орж бас үзнэ.${navigator.maxTouchPoints > 1 ? ' Утсан дээрээ энэ хуудсыг харж байвал хөтчийнхөө «Desktop site» горимыг унтраагаарай.' : ''}</p></div></section>`;
    if (REAL) return `<section class="w wt"><div class="pl sq" id="pl"><span class="bf" id="bf">${LD('big')}</span>${lw}<span class="wm" aria-hidden="true">${wm}</span><span class="wm k" aria-hidden="true">${wm}</span><button class="ib" type="button" id="fsb" aria-label="Бүтэн дэлгэц">${I.fs}</button></div>
      <div class="wb"><div><h1 style="font-size:clamp(26px,3vw,44px)">${esc(T(m))}</h1><p class="soft" style="margin-top:8px">${a.type === 'admin' ? 'Админ эрхээр нээлттэй' : 'Дуусахад ' + cd(a.until)}</p></div><div class="go" style="margin:0"><button class="b s sm" type="button" id="hall" aria-pressed="false">${I.bulb}Гэрэл унтраах</button><button class="b s sm" type="button" data-share="${m.id}">${I.share}Хуваалцах</button></div></div>
      <p class="alt" id="wn"></p><div class="phb" id="phb" aria-live="polite"></div></section>
      <section class="w sec"><h2>Дараа нь юу үзэх вэ</h2>${row(nx)}</section>`;
    return `<section class="w wt"><div class="pl sq" id="pl"><video id="vid" src="v/${m.id < 100 ? m.id + 'w' : 'demo'}.mp4" poster="${src(m, 'p')}" controls playsinline preload="metadata" controlslist="nodownload noplaybackrate nofullscreen" disablepictureinpicture></video>${lw}<span class="wm" aria-hidden="true">${wm}</span><span class="wm k" aria-hidden="true">${wm}</span><span class="bf" id="bf" hidden>${LD('big')}</span><button class="ib" type="button" id="fsb" aria-label="Бүтэн дэлгэц">${I.fs}</button></div>
      <div class="wb"><div><h1 style="font-size:clamp(26px,3vw,44px)">${esc(T(m))}</h1><p class="soft" style="margin-top:8px">${a.type === 'admin' ? 'Админ эрхээр нээлттэй' : 'Дуусахад ' + cd(a.until)}</p></div><div class="go" style="margin:0"><button class="b s sm" type="button" id="hall" aria-pressed="false">${I.bulb}Гэрэл унтраах</button><button class="b s sm" type="button" data-share="${m.id}">${I.share}Хуваалцах</button></div></div>
      <p class="alt"><a class="lk" href="v/${m.id < 100 ? m.id + 'w' : 'demo'}.mp4" target="_blank" rel="noopener">Видео гарахгүй бол тусдаа цонхонд нээх</a></p><p class="nt" id="wn">${REAL ? '' : 'Демо бичлэг. Бодит сайтад кино хугацаатай, хамгаалалттай холбоосоор тоглоно.'}</p></section>
      <section class="w sec"><h2>Дараа нь юу үзэх вэ</h2>${row(nx)}</section>`;
  }
  function bindWatch(id) {
    const m = film(id); if (m) light(m, true); bindGate(); const pq = $('#pcq'); if (pq) qrLoad().then(() => { pq.innerHTML = qrSvg(phoneUrl('#/watch/' + id), 'Киноны холбоосын QR код'); }).catch(() => { pq.innerHTML = '<p style="color:#111;font-weight:700">mbtv.mn</p>'; }); const pl = $('#pl'); if (!pl) return; if (REAL) return watchReal(id, m, pl); const v = $('#vid'), bf = $('#bf'); v.addEventListener('waiting', () => { bf.hidden = false; }); ['playing', 'canplay', 'pause', 'error'].forEach(k => v.addEventListener(k, () => { bf.hidden = true; }));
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

  /* Дэлгэц харлуулах: өөр апп, бичлэгийн цэс нээгдэх, хуудас нуугдах үед кино зогсож дэлгэц хар болно. Усан тэмдэг арилгавал тоглохоо болино. */
  function guard(pl, f, say, playing) {
    const d = document, k = d.createElement('div'); k.className = 'blk'; k.hidden = true; k.innerHTML = `<p>Тоглолт түр зогслоо</p><button class="b sm" type="button">${I.play}Үргэлжлүүлэх</button>`; pl.append(k);
    const marks = $$('.lw,.wm', pl), btn = k.querySelector('button'); let off = false, was = false, dead = false, seen = d.hasFocus(), miss = 0, n = 0;
    const hide = () => { if (off) return; off = true; was = playing(); say({ method: 'pause' }); f.style.visibility = 'hidden'; k.hidden = false; };
    const show = () => { if (!off || dead) return; off = false; miss = 0; f.style.visibility = ''; k.hidden = true; if (was) say({ method: 'play' }); };
    const vis = () => { if (d.hidden) hide(); else if (d.hasFocus() || !seen) show(); };
    const kill = () => { dead = true; hide(); f.remove(); k.querySelector('p').textContent = 'Хуудсаа дахин ачаална уу'; btn.textContent = 'Дахин ачаалах'; };
    btn.onclick = () => { if (dead) return location.reload(); seen = false; show(); };
    const t = setInterval(() => {
      if (!pl.isConnected) return clearInterval(t);
      if (!d.hidden) { if (d.hasFocus()) { seen = true; miss = 0; if (off) show(); } else if (seen && ++miss > 1) hide(); }
      if (!dead && ++n % 6 === 0 && marks.some(x => { const c = getComputedStyle(x); return !pl.contains(x) || c.display === 'none' || c.visibility !== 'visible' || +c.opacity < .15; })) kill();
    }, 300);
    /* тоглуулагчийн өөрийнх нь бүтэн дэлгэцэд усан тэмдэг харагдахгүй тул манай бүтэн дэлгэцээр солино */
    const full = () => { if (f.contains(d.fullscreenElement || d.webkitFullscreenElement || null)) { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); Promise.resolve(p).catch(() => {}).then(() => { if (!pl.classList.contains('fs')) pl.classList.add('fs'); }); } };
    d.addEventListener('visibilitychange', vis); d.addEventListener('fullscreenchange', full); d.addEventListener('webkitfullscreenchange', full);
    timers.push(t); obs.push({ disconnect: () => { d.removeEventListener('visibilitychange', vis); d.removeEventListener('fullscreenchange', full); d.removeEventListener('webkitfullscreenchange', full); } });
  }

  /* Kinescope тоглуулагч: үзэгчийн дугаар, ID тоглуулагч дотроо бас гарна. Bunny-тай ижил командаар (say) удирдана */
  let KA = null;
  const kineApi = () => KA || (KA = new Promise((ok, no) => { const w = window; if (w.Kinescope && w.Kinescope.IframePlayer) return ok(w.Kinescope.IframePlayer); w.onKinescopeIframeAPIReady = ok; const c = document.createElement('script'); c.src = 'https://player.kinescope.io/latest/iframe.player.js'; c.onerror = () => { KA = null; no(new Error('kinescope')); }; document.head.append(c); setTimeout(() => no(new Error('timeout')), 12000); }));
  function kine(h, url, mark, title, cb) {
    const i = 'kp' + Date.now().toString(36); h.innerHTML = `<div id="${i}"></div>`; let p = null, dur = 0; const wait = [];
    const run = o => { try { const r = o.method === 'pause' ? p.pause() : o.method === 'play' ? p.play() : o.method === 'setCurrentTime' ? p.seekTo(o.value) : null; if (r && r.catch) r.catch(() => {}); } catch (e) {} };
    kineApi().then(k => k.create(i, { url, size: { width: '100%', height: '100%' }, behavior: { autoPlay: true, playsInline: true, localStorage: false, fullscreenFallback: 'pseudo' }, settings: { title }, ui: { watermark: { text: mark, mode: 'random', scale: .35 } } })).then(q => {
      p = q; if (!h.isConnected) return p.destroy && p.destroy(); const E = p.Events, len = () => Promise.resolve(p.getDuration()).then(v => { if (v) dur = v; }).catch(() => {}); cb.ready(); len(); Promise.resolve(p.getCurrentTime()).then(() => cb.live()).catch(() => {}); ['Ready', 'Loaded', 'Error', 'Play', 'TimeUpdate'].forEach(k => E[k] && p.on(E[k], () => cb.live()));
      p.on(E.Play, () => { cb.state(true); len(); }); p.on(E.Pause, () => cb.state(false)); if (E.Error) p.on(E.Error, () => cb.fail && cb.fail()); p.on(E.Ended, () => { cb.state(false); cb.done(); }); p.on(E.TimeUpdate, e => { cb.state(true); cb.tick({ seconds: e.data && e.data.currentTime || 0, duration: dur }); }); p.on(E.FullscreenChange, e => cb.fs(!!(e.data && e.data.isFullscreen)));
      wait.splice(0).forEach(run);
    }).catch(() => { if (!h.isConnected) return; const f = document.createElement('iframe'); f.src = url + (url.includes('?') ? '&' : '?') + 'watermark=' + encodeURIComponent(mark); f.title = title; f.allow = 'autoplay; fullscreen; encrypted-media'; f.allowFullscreen = true; h.replaceChildren(f); cb.ready(true); });
    return o => { if (o === 'ping') return p ? Promise.resolve(p.getCurrentTime()).then(() => true, () => false) : Promise.resolve(true); if (o === 'end') { try { if (p) Promise.resolve(p.destroy()).catch(() => {}); } catch (e) {} } else if (p) run(o); else wait.push(o); };
  }

  /* хамгаалалттай (DRM) кино Фэйсбүүк, Мессенжер доторх цонхонд тоглохгүй: тоглох эсэхийг шалгаад, болохгүй бол Chrome эсвэл Safari руу нэг товчоор шилжүүлнэ */
  let HERE = false, DBAD = null;
  const drmBad = () => DBAD || (DBAD = new Promise(ok => { const go1 = () => { const t = setTimeout(() => ok(inApp()), 7000); (inApp() ? window.DRM.test() : window.DRM.quick()).catch(() => 'no').then(r => { clearTimeout(t); ok(r !== 'yes'); }); }; if (window.DRM && window.DRM.quick) return go1(); const c = document.createElement('script'); c.src = 'lib/drm.js?v=2'; c.onload = go1; c.onerror = () => { DBAD = null; ok(inApp()); }; document.head.append(c); }));
  function outBox(id, m, pl) { plog(id, 'drm');
    const a = /Android/i.test(UA), i = /iPhone|iPad|iPod/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), n = i ? 'Safari' : 'Chrome', ia = inApp(), h = '#/watch/' + id, c = document.createElement('div'); let code = '', tm = 0;
    c.className = 'ox'; c.innerHTML = `<div class="im sq">${screen(m, { plain: true })}</div><div><h2>Киногоо ${n} дээр үзнэ</h2><p>${ia ? 'Хуулахаас хамгаалсан кино Фэйсбүүк, Мессенжер дотор тоглохгүй. Доорх товчийг дарахад кино тань шууд нээгдэнэ.' : 'Энэ хөтөч хамгаалалттай кино тоглуулдаггүй. Нууц (incognito) цонх бол хаагаад энгийн ' + n + '-оор нээгээрэй.'}</p><button class="b big" type="button" id="oxg">${n} дээр нээх</button>${ia ? `<p class="oxs">Товч ажиллахгүй бол:</p><ol><li>Дэлгэцийн баруун дээд <b>•••</b> дээр дарна</li><li><b>${a ? 'Open in Chrome' : 'Open in external browser'}</b> сонгоно</li></ol>` : ''}<p class="nt">Төлсөн эрх тань хэвээрээ.${ia ? '' : ' Төлбөр төлсөн дугаараараа нэвтэрнэ.'} <button class="lk" type="button" id="oxh">Энд тоглуулж үзэх</button></p></div>`;
    pl.replaceWith(c); const w = $('#wn'); if (w) w.innerHTML = '';
    const url = k => { const q = [PG() === '2' && 'p=2', k && 'h=' + k].filter(Boolean).join('&'); return location.origin + '/' + (q ? '?' + q : '') + h; }, clean = () => { if (/[?&]h=/.test(location.search)) history.replaceState(null, '', '/' + (PG() === '2' ? '?p=2' : '') + location.hash); };
    /* код 5 минут хүчинтэй тул хуудас нээлттэй байхад шинэчилнэ. iPhone дээр ••• цэсээр гарахад ч нэвтрэлт нь дагана */
    const load = async () => { if (!c.isConnected || !tok()) return; const x = await rpc('handoff', { _token: tok() }); if (!c.isConnected) return; code = x.code || ''; if (code && i && ia) history.replaceState(null, '', url(code)); };
    load(); tm = setInterval(load, 24e4); obs.push({ disconnect: () => { clearInterval(tm); clean(); } });
    on('#oxg', 'click', () => { const u = url(code); if (a) { const x = new URL(u); location.href = `intent://${x.host}${x.pathname}${x.search}${x.hash}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url(''))};end`; } else if (i) location.href = 'x-safari-' + u; else copy(url(''), 'Холбоос хуулагдлаа'); });
    on('#oxh', 'click', () => { HERE = true; clean(); render(); });
  }
  /* Тоглуулагч нээгдэхгүй хар үлдвэл өөрөө нэг дахин ачаална, болохгүй бол юу хийхийг хэлнэ. Тохиолдол бүрийг бүртгэнэ. */
  const TRY = {};
  /* Үзэж чадаагүй шалтгаан, жинхэнэ тоглож эхэлсэн мөч бүрийг бүртгэнэ (админ → Хэрэглэгч). Видео серверт хүрч байгаа эсэхийг хамт бичнэ */
  const plog = async (id, s) => { let i = null; if (s === 'stuck' || s === 'retry') { const t = async u => { const a = performance.now(); try { await fetch(u, { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(7000) }); return Math.round(performance.now() - a) + 'ms'; } catch (e) { return 'X'; } }; i = 'kinescope ' + await t('https://kinescope.io/favicon.ico') + ', player ' + await t('https://player.kinescope.io/latest/iframe.player.js'); } rpc('player', { _token: tok(), _film: +id, _stage: s, _ua: UA, _info: i }).catch(() => {}); };
  function wake(id, pl, ping) {
    const box = $('#phb'), ios = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent); let ok = false, n = 0, hid = 0, end = false;
    const log = s => plog(id, s);
    const redo = s => { if (end) return; end = true; log(s); TRY[id] = (TRY[id] || 0) + 1; if (pl.isConnected) render(); };
    const help = big => { if (!box) return; box.innerHTML = `<div class="pn2 sq"><h3>${big ? 'Тоглуулагч нээгдсэнгүй' : 'Дэлгэц хар байвал'}</h3><p class="soft">Таны эрх хэвээрээ байгаа. Эхлээд дахин ачаална уу.</p><button class="b" type="button" id="phr">Дахин ачаалах</button><p><b>Тэгээд ч болохгүй бол</b></p><ul><li>Wi-Fi байсан бол дата руу, дата байсан бол Wi-Fi руу сэлгэнэ</li><li>VPN болон зар хаагч (ad blocker) асаалттай бол унтраана</li>${ios ? '<li>Утасны Тохиргоо (Settings) → нэрээ дарна → iCloud → Private Relay асаалттай бол унтраана</li>' : ''}<li>${ios ? 'Safari, Chrome хоёрын нөгөөгөөр нь' : 'Chrome-оор'} mbtv.mn нээж, ижил дугаараараа нэвтэрнэ</li></ul></div>`; on('#phr', 'click', () => { end = false; redo('asked'); }); };
    if (box) { box.innerHTML = '<button class="lk" type="button" id="pho">Кино гарахгүй, дэлгэц хар байна уу?</button>'; on('#pho', 'click', () => help(false)); }
    const t = setInterval(() => { if (!pl.isConnected) return clearInterval(t); if (document.hidden || ok || end || ++n < 12) return; if (!TRY[id] && !pl.contains(document.activeElement)) return redo('retry'); end = true; help(true); log('stuck'); }, 1000); timers.push(t);
    const back = async () => { if (document.hidden) { hid = Date.now(); return; } const far = ok && hid && Date.now() - hid > 3e4; hid = 0; if (far && !await Promise.race([ping(), new Promise(r => setTimeout(r, 6000, false))]) && pl.isConnected && !document.hidden) { end = false; redo('revived'); } };
    document.addEventListener('visibilitychange', back); obs.push({ disconnect: () => document.removeEventListener('visibilitychange', back) });
    return { ok: () => { if (ok) return; ok = true; if (TRY[id]) log('ok'); TRY[id] = 0; }, blind: () => { end = true; help(false); log('stuck'); } };
  }
  async function watchReal(id, m, pl) {
    const fs = () => { const d = document; if (d.fullscreenElement || d.webkitFullscreenElement) return (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (pl.classList.contains('fs')) return pl.classList.remove('fs'); const r = pl.requestFullscreen || pl.webkitRequestFullscreen; if (r) { try { const p = r.call(pl); if (p && p.catch) p.catch(() => pl.classList.add('fs')); } catch (e) { pl.classList.add('fs'); } } else pl.classList.add('fs'); };
    on('#fsb', 'click', fs); pl.addEventListener('contextmenu', e => e.preventDefault());
    on('#hall', 'click', (e, b) => { const h = root.classList.toggle('hall'); b.setAttribute('aria-pressed', String(h)); b.innerHTML = I.bulb + (h ? 'Гэрэл асаах' : 'Гэрэл унтраах'); });
    const x = await rpc('watch', { _token: tok(), _film: +id, _touch: navigator.maxTouchPoints > 1 }); if (!pl.isConnected) return; const wn = $('#wn'); if (x.pc) { PC = true; return render(); }
    if (x.error === 'device') { plog(id, 'limit'); take(x.me); wn.textContent = 'Нэг төхөөрөмжөө гаргасны дараа кино нээгдэнэ.'; return full(); }
    if (x.auth || /түрээслэх/.test(x.error || '')) { toast(x.error); sync(true); return go(x.auth ? '#/login?next=/watch/' + id : '#/m/' + id); }
    if (x.error || !x.video) { $('#bf').remove(); wn.innerHTML = x.error ? esc(x.error) + ' Таны эрх хэвээрээ. <button class="lk" type="button" id="ag2">Дахин ачаалах</button>' : 'Энэ киноны бичлэг хараахан ороогүй байна. Орсны дараа эндээс үзнэ.'; on('#ag2', 'click', render); return; }
    wn.innerHTML = inApp() ? 'Видео гарахгүй бол <button class="lk" type="button" id="ob">Хөтөч дээр нээх</button>' : ''; on('#ob', 'click', () => guide());
    /* үзсэн газрыг санаж, дараагийн удаа тэндээс үргэлжлүүлнэ */
    let ls = 0, st = false, lp = 0, cur = null, on1 = false, say = () => {}; const sv = S.get('prog', {})[id], drop = () => { const b = $('#bf'); if (b) b.remove(); };
    const send = () => { if (!cur) return; lp = Date.now(); fetch(API.url + '/rest/v1/rpc/mbtv_prog', { method: 'POST', keepalive: true, headers: { apikey: API.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ _token: tok(), _film: +id, _t: Math.round(cur.seconds), _d: Math.ceil(cur.duration) }) }).catch(() => {}); };
    const done = () => { const p = S.get('prog', {}); delete p[id]; S.set('prog', p); upNext(m, pl); };
    const tick = v => { if (!v || !v.duration) return; const p = S.get('prog', {}); if (!st) { st = true; plog(id, 'play'); if (sv && sv.t > 20 && sv.t < v.duration - 60 && v.seconds < 10) { say({ method: 'setCurrentTime', value: sv.t }); toast('Зогсоосон газраас үргэлжиллээ'); return; } } if (Date.now() - ls < 4000) return; ls = Date.now(); if (v.seconds > v.duration - 45) delete p[id]; else p[id] = { t: v.seconds, d: v.duration }; S.set('prog', p); cur = v; if (Date.now() - lp > 6e4 || !lp) send(); };
    if (/(^|\.)kinescope\.io$/.test(new URL(x.video).hostname)) {
      if (!HERE && await drmBad()) { if (pl.isConnected) outBox(id, m, pl); return; } if (!pl.isConnected) return;
      const h = document.createElement('div'); h.className = 'kinp'; pl.prepend(h); const u = user() || {};
      const wk = wake(id, pl, () => say('ping')); say = kine(h, x.video, (u.phone || u.email || '') + '  ' + (u.id || ''), T(m), { tick, done, ready: b => { drop(); if (b) wk.blind(); }, live: () => wk.ok(), fail: () => { if (!st && !HERE && pl.isConnected) outBox(id, m, pl); }, state: v => { on1 = v; }, fs: v => { if (!document.fullscreenElement) pl.classList.toggle('fs', v); } }); guard(pl, h, say, () => on1);
      addEventListener('pagehide', send); obs.push({ disconnect: () => { removeEventListener('pagehide', send); send(); say('end'); } }); return;
    }
    const f = document.createElement('iframe'); f.src = x.video + (x.video.includes('?') ? '&' : '?') + 'autoplay=true&preload=true&playsinline=true&disableIosPlayer=true&chromecast=false&disableAirPlay=true'; f.title = T(m); f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.id = 'vid'; f.addEventListener('load', drop); pl.prepend(f);
    const og = new URL(x.video).origin; say = o => { try { f.contentWindow.postMessage(JSON.stringify(Object.assign({ context: 'player.js', version: '0.0.12' }, o)), og); } catch (e) {} }; guard(pl, f, say, () => on1);
    let pong = null; const wk = wake(id, pl, () => new Promise(r => { pong = r; say({ method: 'getPaused', listener: 'g' }); }));
    const msg = e => { if (e.origin !== og || e.source !== f.contentWindow) return; let d = e.data; try { if (typeof d === 'string') d = JSON.parse(d); } catch (x) { return; } if (!d || d.context !== 'player.js') return; wk.ok(); if (pong) { pong(true); pong = null; } if (d.event === 'play' || d.event === 'timeupdate') on1 = true; if (d.event === 'pause') on1 = false;
      if (d.event === 'ready') { say({ method: 'addEventListener', value: 'timeupdate', listener: 't' }); say({ method: 'addEventListener', value: 'ended', listener: 'e' }); say({ method: 'addEventListener', value: 'play', listener: 'p' }); say({ method: 'addEventListener', value: 'pause', listener: 'q' }); }
      if (d.event === 'ended') done(); if (d.event === 'timeupdate') tick(d.value); };
    addEventListener('message', msg); addEventListener('pagehide', send); obs.push({ disconnect: () => { removeEventListener('message', msg); removeEventListener('pagehide', send); send(); } });
  }

  /* ---------- миний ---------- */
  const li = (img, t, s, r, h) => `<li><span class="im sq">${img}</span><div>${h ? `<a href="${h}"><b>${t}</b></a>` : `<b>${t}</b>`}<small>${s}</small></div><div class="r">${r}</div></li>`;
  const th = m => `<img src="${src(m, 'ps')}" alt="" width="440" height="660" loading="lazy">`;
  function my() {
    const u = user(); if (!u) { setTimeout(() => go('#/login?next=/my')); return ''; }
    const n = Date.now(), r = S.get('rent', {}), p = S.get('plans', {}), a = [];
    if (p.vip > n) a.push(li(th(isFam() ? cover(fams().find(f => covOf(f.cov))) || pic(CFG.page.pack) : packPic()), wd(isFam() ? 'fam_name' : 'vip_name'), 'Бүх кино, ' + (isFam() ? maxd() + ' төхөөрөмж, ' : '') + dt(p.vip) + ' хүртэл', cd(p.vip), '#/movies'));
    if (p.adult > n) a.push(li('<span class="i18">18+</span>', wd('x_name'), 'Бүх 18+ кино, ' + dt(p.adult) + ' хүртэл', cd(p.adult), '#/18'));
    Object.keys(r).forEach(k => { const m = film(k); if (m && r[k] > n) a.push(li(th(m), esc(T(m)), prog(m) ? prog(m) + '% үзсэн' : 'Түрээс', cd(r[k]), '#/watch/' + m.id)); });
    const mine = orders().filter(o => o.uid === u.id), sv = S.get('save', []).map(film).filter(m => m && !m.off && (!m.x || ageOk()));
    return `<section class="w pg"><div class="sh"><h1>${wd('m_my')}</h1><p style="font-weight:680"><span class="n">${esc(u.phone || u.email)}</span>, <span class="soft n">ID ${esc(u.id)}</span>${REAL && u.admin ? ' <a class="b sm" href="#/admin" style="margin-left:12px">Админ</a>' : ''} <button class="lk" type="button" id="out" style="margin-left:12px">Гарах</button></p></div>
      <div class="two" style="margin-top:44px"><div><h2>Нээлттэй</h2>${a.length ? `<ul class="ls">${a.join('')}</ul>` : `<p class="sub">Одоогоор юу ч нээгээгүй байна.</p><div class="go"><a class="b" href="#/movies">Кино сонгох</a><a class="b vip" href="#/packages">${wd('b_vip')}</a></div>`}
        ${mine.length ? `<h2 style="margin-top:56px">Захиалга</h2><ul class="ls">${mine.slice(0, 12).map(o => li(th(artOf(o)), esc(o.title), `<span class="n">${esc(o.code)}, ${dt(o.at, true)}, ${money(o.price)}</span>`, `<span class="sg ${o.status}">${ST[o.status]}</span>`, o.status === 'pending' || o.status === 'review' ? '#/pay/' + encodeURIComponent(o.code) : '')).join('')}</ul>` : ''}${REAL ? '<div class="pn2 sq pck" id="pck" aria-live="polite"><h3>Төлсөн ч нээгдээгүй юу?</h3><p class="soft">Дарахад QPay-ээс шууд шалгаж, төлбөр орсон бол тэр дор нь нээнэ.</p><button class="b s wide" type="button" id="pcb">Төлбөрөө шалгах</button></div>' : ''}</div>
      <div><h2>Тохиргоо</h2><div style="margin-top:14px"><label class="st-row"><span><b>Мэдэгдэл</b><small>Шинэ кино орох, эрх нээгдэх үед утсанд ирнэ</small></span><input type="checkbox" class="sw" id="pt"${S.get('push', false) ? ' checked' : ''}></label><div class="st-row"><span><b>Төхөөрөмж</b><small>Нэг бүртгэлээр ${maxd()} төхөөрөмж</small></span><b class="n">${REAL ? S.get('dev', 1) : 1} / ${maxd()}</b></div><div class="st-row"><span><b>Гэрэлтэй, харанхуй горим</b><small>Энэ төхөөрөмж дээр санана</small></span><button class="b s sm" type="button" data-theme>Солих</button></div><div class="st-row"><span><b>PIN солих</b><small>SMS кодоор баталгаажуулна</small></span><button class="lk" type="button" id="cp">Солих</button></div>${REAL && !u.admin ? '<div class="st-row"><span><b>Бүртгэл устгах</b><small>Дугаар, эрх, төхөөрөмж бүгд устна</small></span><button class="lk" type="button" id="dacc">Устгах</button></div>' : ''}</div></div></div></section>
      ${sv.length ? `<section class="w sec"><h2>Дараа үзэх</h2>${row(sv)}</section>` : ''}`;
  }
  /* «Төлсөн ч нээгдээгүй»: төлөгдөөгүй захиалга бүрийг QPay-ээс дахин асууж, байхгүй бол яагаад гэдгийг хэлнэ */
  async function paidCheck(b) {
    const u = user(), h = b.innerHTML, box = $('#pck'); b.disabled = true; b.innerHTML = LD() + 'QPay-ээс шалгаж байна';
    for (const o of orders().filter(o => o.uid === u.id && o.status === 'pending').slice(0, 6)) { const x = await rpc('pay', { _token: tok(), _code: o.code, _check: true }); if (x.auth) return render(); if (x.me && x.order && x.order.status === 'paid') { take(x.me); toast('Төлбөр олдлоо, эрх нээгдлээ'); return render(); } }
    await sync(true); if (!box || !box.isConnected) return; b.disabled = false; b.innerHTML = h;
    box.querySelector('p').innerHTML = `QPay-ээс шалгалаа. <b class="n">${esc(u.phone || u.email)}</b> бүртгэлээр төлөгдсөн, нээгдээгүй төлбөр алга. Мөнгө гарсан бол:`; if (!box.querySelector('ul')) box.querySelector('p').insertAdjacentHTML('afterend', `<ul><li>Өөр дугаараар бүртгүүлж төлсөн бол гараад тэр дугаараараа нэвтэрнэ</li><li>QR кодыг өөр сайтаас уншуулсан бол төлбөр тэр сайт руу орсон байна</li>${CFGS.fb ? '<li>Бусад тохиолдолд <button class="lk" type="button" data-msg>хуулгаа чатаар илгээнэ</button></li>' : ''}</ul>`);
  }
  function bindMy() { light(pic(CFG.page.my)); if (REAL) sync(); on('#pcb', 'click', (e, b) => paidCheck(b)); on('#out', 'click', () => { if (REAL) { rpc('logout', { _token: tok() }); leave(); } S.del('user'); toast('Гарлаа'); go('#/'); }); on('#pt', 'change', (e, t) => { if (t.checked) push(); else if (REAL) pushOff(); else S.set('push', false); }); on('#dacc', 'click', () => { openDlg('<h3 id="dlgT">Бүртгэлээ устгах уу?</h3><p style="margin-top:10px">Нээлттэй байгаа кино, багцын эрх хамт устна. Буцаах боломжгүй.</p><div class="go"><button class="b" type="button" id="dy">Устгах</button><button class="b s" type="button" data-close>Болих</button></div>'); on('#dy', 'click', async (e, b) => { b.disabled = true; const x = await rpc('delete', { _token: tok() }); closeDlg(); if (x.error) return toast(x.error); leave(); S.del('lastPhone'); toast('Бүртгэл устлаа'); go('#/'); }); }); on('#cp', 'click', () => { if (REAL && !user().phone) return toast('Google-ээр нэвтэрсэн бүртгэлд PIN хэрэггүй'); if (REAL) { S.set('lastPhone', user().phone); S.set('setpin', true); rpc('logout', { _token: tok() }); leave(); return go('#/login?next=/my'); } const u = user(), us = S.get('users', {}); if (!u.phone) return toast('Google-ээр нэвтэрсэн бүртгэлд PIN хэрэггүй'); if (us[u.phone]) { delete us[u.phone].pin; S.set('users', us); } S.set('lastPhone', u.phone); S.del('user'); go('#/login?next=/my'); }); }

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
  const stopWork = () => { if (wk) { wk.terminate(); wk = null; } };
  const enc = (c, q) => new Promise((ok, no) => c.toBlob(b => b && b.type === 'image/webp' ? ok(b) : c.toBlob(j => j ? ok(j) : no(new Error('img')), 'image/jpeg', q + .04), 'image/webp', q));
  const draw = (i, W, H) => { const c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(H); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c; };
  /* дүр таслахгүй энгийн зураг: хэмжээг тааруулж, өнгийг нь зургаас авна */
  async function flat(file) {
    const u = URL.createObjectURL(file), i = new Image(); try { i.src = u; await i.decode(); const w = i.naturalWidth, h = i.naturalHeight, r = h / w, W = Math.min(w > h ? 1280 : 900, w), sm = draw(i, 40, 40), d = sm.getContext('2d').getImageData(0, 0, 40, 40).data; let X = 0, Y = 0, N = 0, S0 = 0; const bt = [0, 0, 0];
      for (let k = 0; k < d.length; k += 4) { const [hh, ss, ll] = hsl('#' + [d[k], d[k + 1], d[k + 2]].map(v => v.toString(16).padStart(2, '0')).join('')), q = ss * (1 - Math.abs(ll * 2 - 1)); X += Math.cos(hh * Math.PI / 180) * q; Y += Math.sin(hh * Math.PI / 180) * q; S0 += q; N++; if (k >= d.length * .95) [0, 1, 2].forEach(z => { bt[z] += d[k + z]; }); }
      const H = (Math.atan2(Y, X) * 180 / Math.PI + 360) % 360, sat = Math.min(.72, .3 + S0 / N), nb = d.length / 4 * .05, col = [0, 32, -34, 180].map(a => ({ room: hex(H + a, sat, .15), lit: hex(H + a, .92, .7) }));
      return { v: 2, ar: +(w / h).toFixed(4), L: 0, e: 0, top: 0, px: [0, 1], bt: '#' + bt.map(v => Math.min(255, Math.round(v / nb * .8)).toString(16).padStart(2, '0')).join(''), col, p: await enc(draw(i, W, W * r), .84), ps: await enc(draw(i, Math.min(440, w), Math.min(440, w) * r), .8), g: await enc(draw(draw(i, 22, 22 * r), 200, 200 * r), .8) };
    } finally { URL.revokeObjectURL(u); }
  }
  /* хөндлөн зургийг картад таарах босоо хэлбэрт голоор нь тайрна */
  async function tall(file) {
    const u = URL.createObjectURL(file), i = new Image(); try { i.src = u; await i.decode(); const w = i.naturalWidth, h = i.naturalHeight; if (w / h <= .85) return file; const W = h * .75, k = Math.min(1, 1350 / h), c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, (w - W) / 2, 0, W, h, 0, 0, c.width, c.height); return await enc(c, .92); } finally { URL.revokeObjectURL(u); }
  }
  /* webp бичиж чаддаггүй хөтөч (Safari): тунгалаг давхаргагүй, jpg хэлбэрээр */
  async function cut(file, step) { const r = await work(file, step); return r.p && r.p.type === 'image/webp' ? r : flat(file); }
  const upArt = async b => {
    const key = [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join(''); let base = '';
    for (const k of Object.keys(b)) { if (!b[k]) continue; const n = UPK[k] || k; try { const x = await (await fetch(API.url + '/functions/v1/mbtv?a=up&n=' + key + n + '.webp', { method: 'POST', headers: { 'x-token': tok(), 'content-type': 'image/webp' }, body: b[k] })).json(); if (!x.url) return { error: x.error || NET }; base = x.url.slice(0, -(n.length + 5)); } catch (e) { return { error: NET }; } }
    return { base };
  };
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
    if (draft) form(); else if (pre && pre.img && !busy) { const w = pre; w.img0 = w.img; w.img = ''; $('#ad0').hidden = true; $('#ad1').innerHTML = `<div class="ldc">${LD('big')}<p class="nt">Постерийг авч байна</p></div>`; fetch(w.img0).then(x => x.ok ? x.blob() : Promise.reject()).then(b => { if (pre !== w || !$('#ad1')) return; que.unshift(new File([b], 'poster', { type: b.type || 'image/jpeg' })); next(); }).catch(() => { if (pre !== w || !$('#ad1')) return; $('#ad1').innerHTML = ''; $('#ad0').hidden = false; toast('Постерийг авч чадсангүй. Өөрөө оруулна уу.'); }); }
  }
  const left2 = () => { const e = $('#qn'); if (e) e.textContent = que.length ? 'Дараалалд ' + que.length + ' постер байна.' : ''; };
  async function next() {
    const f = que.shift(), bx = $('#ad1'); if (!f || !bx) return; busy = true; draft = null; $('#ad0').hidden = true;
    const u = URL.createObjectURL(f); bx.innerHTML = `<div class="nw"><div><img src="${u}" alt="Таны постер" style="width:100%;border-radius:28px"></div><div>${LD('big')}<h2 id="stp" style="margin-top:22px">Уншиж байна</h2><div class="pgb"><i style="transform:scaleX(.02)"></i></div><p class="nt">Эхний постерт хэрэгсэл татах тул 1 минут орчим, дараагийнх нь 10–20 секунд болно.</p></div></div>`;
    try {
      const r = await cut(f, (p, t) => { const b = $('.pgb i'), h = $('#stp'); if (b) { b.style.transform = `scaleX(${p})`; h.textContent = t; } });
      const { col, L, ar, ms, cover, e, bt, top, px, v, ...b } = r;
      draft = { b, col, L0: L, m: { v, e, bt, top, px, id: DR, own: 1, off: 1, n: '', g: GENRES[0], d: '', p: 3900, s: '', room: col[0].room, lit: col[0].lit, L, ar, hero: 1 } }; if (pre) { Object.assign(draft.m, { n: pre.n, d: pre.d || '', video: pre.v, p: pre.p || 5000 }, pre.id ? { eid: pre.id, g: pre.g, s: pre.s, tg: pre.tg, hero: pre.hero ? 1 : 0, soon: pre.soon ? 1 : 0, x: pre.x ? 1 : 0, age: pre.age } : pre.x ? { x: 1, age: '18+', g: '18+', hero: 0 } : {}); pre = null; } hang(DR, b);
    } catch (e) { busy = false; if ($('#ad1')) { $('#ad0').hidden = false; $('#ad1').innerHTML = '<p class="er" style="margin-top:20px">Энэ постерийг боловсруулж чадсангүй. Компьютерийн Chrome дээр дахин оролдоорой.</p>'; } return; }
    busy = false; if ($('#ad1')) form();
  }
  function form() {
    const bx = $('#ad1'), d = draft, m = d.m; $('#ad0').hidden = true;
    const view = () => { FILMS = FILMS.filter(x => x.id !== DR).concat(m); light(m); $('#pvw').innerHTML = screen(m, { plain: true }); const t = $('#pvs'); if (t) t.innerHTML = stage(Object.assign({}, m, { n: m.n || 'Киноны нэр' }), 0, meta(m)); };
    bx.innerHTML = `<div class="nw"><div><div class="pvw" id="pvw" style="margin-top:44px"></div></div><div>
      <div class="fd" style="margin-top:0"><label for="an">Киноны нэр</label><input class="in" id="an" maxlength="70" value="${esc(m.n)}" autocomplete="off"></div>
      <div class="f2"><div class="fd"><label for="ag">Төрөл</label><select class="in" id="ag">${GENRES.map(g => `<option${g === m.g ? ' selected' : ''}>${g}</option>`).join('')}</select></div><div class="fd"><label for="ap">Үнэ, ₮</label><input class="in n" id="ap" type="number" min="0" step="100" value="${m.p}"></div></div>
      <div class="fd" id="agw"><span class="lb">Насны ангилал</span>${ageBtn(m.x ? '18+' : m.age)}<p class="ht" id="agh"></p></div>
      <div class="fd"><label for="as">Товч агуулга</label><textarea class="in" id="as" maxlength="260">${esc(m.s)}</textarea></div>
      <div class="fd"><span class="lb" id="cl">Өрөөний өнгө</span><div class="sws" role="group" aria-labelledby="cl">${d.col.map((c, i) => `<button type="button" data-c="${i}" aria-pressed="${c.room === m.room}" aria-label="Өнгө ${i + 1}" style="background:${c.room}"></button>`).join('')}</div></div>
      <div style="margin-top:22px"><label class="st-row"><span><b>Дүр хүрээнээс гарах</b><small>${d.L0 ? 'Толгой нь хүрээнээс дээш гарч 3D харагдана' : 'Энэ постер дээр толгойнууд захад тулж тайрагдсан тул хавтгай, цэвэрхэн гарна'}</small></span><input type="checkbox" class="sw" id="al"${m.L ? ' checked' : ''}${d.L0 ? '' : ' disabled'}></label>
      <label class="st-row"><span><b>Нүүр хуудасны дээр гаргах</b><small>Том дэлгэцэнд ээлжилж харагдана</small></span><input type="checkbox" class="sw" id="ah"${m.hero ? ' checked' : ''}></label>
      <label class="st-row ok18" id="aokw"${m.x ? '' : ' hidden'}><span><b>Бичлэгийг бүтэн үзэж шалгасан</b><small>Бүх дүр, жүжигчин 18 нас хүрсэн. AI-аар хийсэн дүр ч мөн адил. Хэн, хэзээ баталсныг бүртгэнэ</small></span><input type="checkbox" class="sw" id="ak"${m.ok18 ? ' checked' : ''}></label></div>
      ${REAL ? `<div class="fd" id="vsb" hidden><label for="vs">Видео сонгох</label><select class="in" id="vs"></select></div><div class="f2"><div class="fd"><label for="av">Видео</label><input class="in n" id="av" maxlength="600" placeholder="Bunny ID эсвэл kinescope.io/…" autocomplete="off" spellcheck="false" value="${esc(m.video || '')}"></div><div class="fd"><label for="ad">Үргэлжлэх хугацаа</label><input class="in" id="ad" maxlength="20" placeholder="1 ц 24 мин" value="${esc(m.d)}"></div></div><div class="fd"><span class="lb" id="tl">Баатар, түүх</span><div class="ft3" role="group" aria-labelledby="tl">${[...HEROES, ...STORIES].map(t => `<button type="button" data-tg="${t}" aria-pressed="${tags(m).includes(t)}">${t}</button>`).join('')}</div></div><label class="st-row"><span><b>Удахгүй гарах</b><small>Video ID-г нь дараа оруулна. «Удахгүй» хэсэгт гарч, хүссэн хүнд гармагц нь мэдэгдэнэ</small></span><input type="checkbox" class="sw" id="aw"${m.soon ? ' checked' : ''}></label><p class="nt">Video ID хоосон, «Удахгүй» унтраалттай бол кино нуугдсан хэвээр хадгалагдана.</p>` : ''}<p class="er" id="ae" aria-live="polite"></p><div class="go" style="margin-top:6px"><button class="b" type="button" id="aok">Нийтлэх</button><button class="b s" type="button" id="ano">Болих</button></div><p class="nt" id="qn"></p></div></div>
      ${phone.matches ? '' : '<h3 style="margin-top:56px">Нүүр хуудсанд ингэж харагдана</h3><div class="tv" id="pvs" style="--sh:400px;margin-top:64px"></div>'}`;
    view(); left2();
    const t = () => { const h = $('#pvs h2'); if (h) h.textContent = m.n || 'Киноны нэр'; };
    on('#an', 'input', (e, i) => { m.n = i.value.trim(); t(); }); on('#ag', 'change', (e, i) => { if (!m.x) m.g = i.value; }); on('#ap', 'input', (e, i) => { m.p = Math.max(0, Math.round(+i.value || 0)); }); on('#as', 'input', (e, i) => { m.s = i.value.trim(); });
    on('[data-c]', 'click', (e, b) => { const c = d.col[+b.dataset.c]; m.room = c.room; m.lit = c.lit; $$('[data-c]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); view(); });
    on('#al', 'change', (e, i) => { m.L = i.checked ? d.L0 : 0; view(); });
    on('#ah', 'change', (e, i) => { m.hero = i.checked ? 1 : 0; }); const agh = () => { $('#agh').textContent = m.x ? '18+ хэсэгт, нас асуусны дараа харагдана. Нүүр хуудас, хайлтад гарахгүй. Видеог доорх жагсаалтаас сонгох эсвэл Kinescope холбоос тавина.' : ''; $$('#vs [data-gx]').forEach(o => { o.disabled = !!m.x !== (o.dataset.gx === '1'); }); $('#aokw').hidden = !m.x; $('#ah').disabled = !!m.x; }; agh();
    on('[data-ag]', 'click', (e, b) => { m.age = b.dataset.ag; m.x = m.age === '18+' ? 1 : 0; $$('#agw [data-ag]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (m.x) { m.g = '18+'; m.hero = 0; $('#ah').checked = false; } else m.g = $('#ag').value; $('#ae').textContent = ''; agh(); });
    on('#ak', 'change', (e, i) => { m.ok18 = i.checked ? 1 : 0; });
    on('#av', 'input', (e, i) => { m.video = i.value.trim(); }); on('#ad', 'input', (e, i) => { m.d = i.value.trim(); }); on('#aw', 'change', (e, i) => { m.soon = i.checked ? 1 : 0; }); on('[data-tg]', 'click', (e, b) => { const t = b.dataset.tg, h = tags(m).includes(t); m.tg = h ? tags(m).filter(x => x !== t) : [...tags(m), t]; b.setAttribute('aria-pressed', String(!h)); });
    if (REAL) act('lib').then(l => {
      const g = [['MBTV folder дахь шинэ видео', l.folder || []], ['MME-ийн бэлэн видео', l.mme || []], ['MME-ийн 18+ кино', l.x18 || []]].filter(x => x[1].length), sl = $('#vs'); if (!g.length || !sl) return;
      sl.innerHTML = '<option value="">Жагсаалтаас сонгоно</option>' + g.map(([h, a]) => `<optgroup label="${h}"${a === l.mme ? ' data-gx="0"' : a === l.x18 ? ' data-gx="1"' : ''}>${a.map(v => `<option value="${esc(v.v)}" data-n="${esc(v.n)}" data-d="${esc(v.d)}"${v.v === m.video ? ' selected' : ''}>${esc(v.n)}${v.d ? ', ' + esc(v.d) : ''}${v.ok === false ? ' (боловсруулж байна)' : ''}</option>`).join('')}</optgroup>`).join(''); $('#vsb').hidden = false; agh();
      let last = m.video ? m.n : ''; on(sl, 'change', () => { const o = sl.selectedOptions[0]; m.video = $('#av').value = sl.value; if (!sl.value) return; if (o.dataset.d) m.d = $('#ad').value = o.dataset.d; if (!m.n || m.n === last) { m.n = $('#an').value = last = o.dataset.n; t(); } });
    });
    const off = () => { FILMS = FILMS.filter(x => x.id !== DR); draft = null; if (que.length) next(); else { $('#ad1').innerHTML = ''; $('#ad0').hidden = false; } };
    on('#ano', 'click', off);
    on('#aok', 'click', async (e, b) => {
      if (!m.n) { $('#ae').textContent = 'Киноны нэрээ бичнэ үү.'; $('#an').focus(); return; }
      if (!m.age && !m.x) { $('#ae').textContent = 'Насны ангиллыг сонгоно уу.'; $('#agw').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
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
  /* ---------- жинхэнэ админ: самбар нь admin.js, зөвхөн админд ачаалагдана ---------- */
  const rpcAct = (a, p) => rpc('admin', { _token: tok(), _a: a, _p: p || {} }), act = async (a, p) => { const x = await rpcAct(a, p); if (x.error) toast(x.error); return x; };
  const adm = () => `<div id="adr" class="adr"><div class="qw">${LD('big')}</div></div>`;
  let ADL = null, adOpen = null, adN = 0, adP = null;
  const adLoad = () => ADL || (ADL = Promise.all([['link', { rel: 'stylesheet', href: 'admin.css?v=' + VER }], ['script', { src: 'admin.js?v=' + VER }]].map(([t, a]) => new Promise((ok, no) => { const e = Object.assign(document.createElement(t), a); e.onload = ok; e.onerror = () => { e.remove(); ADL = null; no(); }; document.head.append(e); }))));
  const badge = () => { const n = REAL && (user() || {}).admin ? adN : 0, b = $('#hadm'); if (b) b.dataset.n = n || ''; const t = document.title.replace(/^\(\d+\) /, ''); document.title = (n ? `(${n}) ` : '') + t; };
  function bindAdm(q) {
    root.classList.add('adm'); light(NIL[0]); const el = $('#adr');
    adLoad().then(() => {
      if (!el.isConnected) return;
      adOpen = adOpen || window.MBTV_ADMIN({ $, $$, on, esc, money, dt, I, sv, S, toast, act, rpcAct, openDlg, closeDlg, go, src, TD, wr, wd, pname, packs, famBox, x18Box, ageBtn, hbs, cst, col, single, cover, covOf, cut, flat, tall, stopWork, upArt, hang, LD, draft: o => { TXO = o; }, addPage, bindAdd, plans, films: () => FILMS.filter(m => m.id !== DR), texts: () => CFGS.texts || {}, lists: () => ({ genres: GENRES, heroes: HEROES, stories: STORIES }), alerts: () => adN, setAlerts: n => { if (n !== null) { adN = n; badge(); } }, setPre: p => { pre = p; }, push: () => push(), pushOn: () => S.get('push', false), hash: h => { history.replaceState(history.state, '', h); lastH = location.hash; }, refresh: () => { catAt = 0; return cat(); }, logo: () => $('.hd .lgi').outerHTML });
      adOpen(el, q);
    }, () => { if (el.isConnected) el.innerHTML = `<section class="w pg"><h1>Холбогдсонгүй</h1><p class="sub">${NET}</p><div class="go"><button class="b" type="button" onclick="location.reload()">Дахин оролдох</button></div></section>`; });
  }
  /* шинэ төлбөр, дансаар шалгах захиалга ороход админд хэлнэ */
  async function ping() {
    if (!REAL || !(user() || {}).admin) return; const x = await rpcAct('ping'); if (x.error) return; const k = (x.last || {}).code || '';
    if (adP) { if (k && k !== adP.k) toast(`Шинэ төлбөр: ${x.last.title}, ${money(x.last.price)}`); else if (x.review > adP.r) toast('Дансаар төлсөн гэсэн шинэ захиалга ирлээ'); } adP = { k, r: x.review }; adN = x.review; badge();
  }
  /* бэлэн болсон постерыг сервер рүү илгээж, киног нийтэлнэ */
  async function pubReal(d, m, b) {
    const er = $('#ae'); er.textContent = ''; if (!(m.p >= 100)) { er.textContent = 'Үнэ 100₮-өөс багагүй байна.'; return; } if (m.video && !VID(m.video)) { er.textContent = 'Видео буруу байна. Bunny Video ID эсвэл kinescope.io холбоос тавина.'; $('#av').focus(); return; } if (m.x && !m.ok18) { er.textContent = 'Бичлэгийг бүтэн үзэж, бүх дүр 18 нас хүрсэн гэдгийг баталгаажуулна уу.'; $('#ak').focus(); return; }
    const h = b.innerHTML; b.disabled = true; b.innerHTML = LD() + 'Илгээж байна'; const bad = t => { b.disabled = false; b.innerHTML = h; er.textContent = t; }, up = await upArt(d.b), base = up.base; if (up.error) return bad(up.error);
    const { room, lit, L, e, bt, top, px, ar, v } = m, x = await rpc('admin', { _token: tok(), _a: 'film', _p: { ...(m.eid ? { id: m.eid } : { off: !m.video && !m.soon }), name: m.n, price: m.p, adult: !!m.x, ...(m.x ? { ok18: true } : {}), soon: !!m.soon && !m.video, tags: tags(m), hero: !!m.hero, genre: m.g, dur: m.d || '', descr: m.s || '', video: m.video || '', meta: { age: m.x ? '18+' : m.age, room, lit, L, e, bt, top, px, ar, v, img: base, og: base + 'p.webp' } } }); if (x.error) return bad(x.error);
    FILMS = FILMS.filter(y => y.id !== DR); draft = null; toast('«' + m.n + '» ' + (m.eid ? 'шинэчлэгдлээ' : m.video ? 'нийтлэгдлээ' : 'хадгалагдлаа. Video ID оруулахад харагдана')); catAt = 0; await cat(); if (que.length) next(); else go('#/admin?t=films');
  }
  const LEGAL = window.KTV_LEGAL || {}, legal = k => `<section class="w pg"><h1>${LEGAL[k][0]}</h1><div class="lg2">${LEGAL[k][1].map(x => `<h2>${x[0]}</h2><p>${x[1].replace('48 цаг', rh() + ' цаг').replace('2 хүртэл төхөөрөмж', (CFGS.devices || 2) + ' хүртэл төхөөрөмж')}</p>`).join('')}</div></section>`;
  const none = (h, p, l, t) => `<section class="w pg"><h1>${h}</h1><p class="sub">${p}</p><div class="go"><a class="b" href="${l}">${t}</a></div></section>`;
  const maint = () => `<section class="w pg"><h1>Түр засвартай</h1><p class="sub">Удахгүй нээгдэнэ. Таны түрээсийн хугацаа энэ үед хасагдахгүй.</p>${REAL ? '' : '<p class="nt"><a class="lk" href="#/admin?t=set">Админ (демо)</a></p>'}</section>`;

  /* ---------- нийтлэг товч ---------- */
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-save]'), h = e.target.closest('[data-share]');
    if (s) { const id = +s.dataset.save, l = S.get('save', []), has = l.includes(id); S.set('save', has ? l.filter(x => x !== id) : [id, ...l]); if (REAL && tok()) rpc('save', { _token: tok(), _film: id, _on: !has }); s.setAttribute('aria-pressed', String(!has)); if (s.dataset.l) s.innerHTML = has ? I.save + 'Дараа үзэх' : I.saved + 'Хадгалсан'; else { s.classList.toggle('on', !has); s.innerHTML = has ? I.save : I.saved; } toast(has ? 'Жагсаалтаас хаслаа' : '«Дараа үзэх»-д нэмлээ'); }
    if (h) { const m = film(h.dataset.share), url = location.origin + location.pathname + (KP[m.id] ? 'k/' + m.id + '.html' : '#/m/' + m.id); if (navigator.share && phone.matches) navigator.share({ title: T(m) + ', MBTV', url }).catch(() => {}); else copy(url, 'Холбоос хуулагдлаа'); }
    const th = e.target.closest('[data-theme]'); if (th) setTheme(th); if (e.target.closest('[data-pickme]')) pickMe();
    if (e.target.closest('[data-phone]')) { e.preventDefault(); phoneGuide(); }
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
    if (u && v > n) { b.href = '#/my'; b.innerHTML = 'VIP <span class="n">' + Math.ceil((v - n) / 864e5) + ' хоног</span>'; } else { b.href = '#/packages'; b.textContent = wr('b_vip'); }
    const a = $('#au'); a.href = u ? '#/my' : '#/login'; a.textContent = wr(u ? 'm_my' : 'b_login');
    const ad = REAL && !!(u && u.admin); $('#hadm').hidden = !ad; root.classList.toggle('isad', ad); badge();
    $$('[data-tx]').forEach(e => { const t = wr(e.dataset.tx); if (e.textContent !== t) e.textContent = t; }); $$('.fmb').forEach(e => { e.hidden = !fams().length; e.style.cssText = cst('col_fam'); }); $('#h18').hidden = !has18() || parse().p === '/promo'; b.style.cssText = cst('col_vip');
    const f = $('#ftc'); if (f) { const p = wr('phone'), t = wr('foot'); f.hidden = !p && !t; f.innerHTML = [t && esc(t), p && `Холбоо барих: <a class="lk n" href="tel:${esc(p.replace(/[^+\d]/g, ''))}">${esc(p)}</a>`].filter(Boolean).join('<br>'); }
  }
  const notes = () => {
    let h = ''; const n = user() ? S.get('notices', []) : [];
    if (n.length) h += `<div class="w"><div class="nb sq" role="status"><p><b>Эрх нээгдлээ.</b> ${n.map(esc).join('; ')}</p><button class="ib" type="button" id="nx" aria-label="Мэдэгдэл хаах">${I.x}</button></div></div>`;
    if (REAL && user() && S.get('gw', 0)) h += `<div class="w"><div class="nb sq" role="status"><p><b>Танд бэлэг ирсэн байна.</b> Дугаараа SMS кодоор нэг удаа баталгаажуулаад авна.</p><button class="b sm" type="button" id="gwb">Авах</button></div></div>`;
    if (inApp() && !S.get('iab', false)) h += `<div class="w"><div class="nb sq" role="note"><div><b>Фэйсбүүк дотор нээгдсэн байна</b><p>Төлбөр, нэвтрэлт гацвал баруун дээд булангийн ••• дээр дараад «Browser дээр нээх»-ийг сонгоорой.</p><button class="lk" type="button" id="ic">Холбоос хуулах</button></div><button class="ib" type="button" id="ix" aria-label="Хаах">${I.x}</button></div></div>`;
    if (pcOnly() && !/^\/(m|packages|pay|fam)/.test(parse().p) && !pcOff()) h += `<div class="w"><div class="nb sq pcb" role="note"><div><b>Кино утсаар гарна</b><p>Компьютер дээр тоглохгүй. Төлбөрөө эндээс төлж болно, киногоо утас, таблетаараа үзнэ.</p></div><button class="b sm" type="button" data-phone>Утсаар үзэх заавар</button><button class="ib" type="button" id="px" aria-label="Хаах">${I.x}</button></div></div>`;
    return h;
  };
  const pcOff = () => { try { return sessionStorage.getItem('mb_pc') === '1'; } catch (e) { return false; } };
  /* компьютерээр орсон хүнд: энэ хуудсыг утсандаа яаж нээх вэ */
  function phoneGuide() {
    const h = location.hash && location.hash !== '#/' ? location.hash : '';
    openDlg(`<div class="gd pcd"><h3 id="dlgT">Утсаараа ингэж үзнэ</h3><div class="pcq"><div class="qr sq" id="phq"></div><ol><li>Утасныхаа <b>камераар</b> кодыг уншуулна</li><li><b>Төлбөр төлсөн дугаараараа</b> нэвтэрнэ</li><li>Киногоо сонгоод үзнэ</li></ol></div><p class="nt">Код уншихгүй бол утасныхаа Chrome эсвэл Safari дээр <b>mbtv.mn</b> гэж бичээд орно. Төлсөн эрх тань утсан дээр хэвээрээ гарна.</p><div class="go"><button class="b" type="button" data-close>Ойлголоо</button></div></div>`);
    qrLoad().then(() => { const q = $('#phq'); if (q) q.innerHTML = qrSvg(phoneUrl(h), 'Энэ хуудсыг утсаар нээх QR код'); }).catch(() => { const q = $('#phq'); if (q) q.innerHTML = '<p style="color:#111;font-weight:700">mbtv.mn</p>'; });
  }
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
    closeDlg(); root.classList.remove('hall', 'adm');
    const { p, q } = parse(), app = $('#app'); let x, h, bind = () => {}, k = '', t = 'MBTV';
    lastH = location.hash; document.body.style.overflow = '';
    if (!got && !/^\/(login|admin|help|terms|privacy|copyright)/.test(p)) { h = `<section class="w pg"><h1>Холбогдсонгүй</h1><p class="sub">${NET}</p><div class="go"><button class="b" type="button" id="rl">Дахин оролдох</button></div></section>`; bind = () => { light(NIL[0]); on('#rl', 'click', () => location.reload()); }; }
    else if ((over().maint || (REAL && CFGS.maint && !(user() || {}).admin && p !== '/login')) && p !== '/admin') { h = maint(); bind = () => light(pic(CFG.page.admin)); }
    else if (p === '/' || p === '/promo') { h = home(p === '/promo'); bind = bindHome; k = 'home'; t = 'MBTV, онлайн кино'; }
    else if (p === '/movies') { h = movies(q); bind = () => bindMovies(q); k = 'movies'; t = 'Кино, MBTV'; }
    else if ((x = p.match(/^\/m\/(\d+)$/))) { h = movie(+x[1]); bind = () => bindMovie(+x[1]); k = 'movies'; const m = film(x[1]); t = (m ? T(m) : 'Кино') + ', MBTV'; }
    else if ((x = p.match(/^\/watch\/(\d+)$/))) { h = watch(+x[1]); bind = () => bindWatch(+x[1]); k = 'movies'; const m = film(x[1]); t = (m ? T(m) : 'Үзэх') + ', MBTV'; }
    else if (p === '/packages') { h = packages(); bind = () => { light(pic(CFG.page.pack)); bindPlans(); const j = q.b && $('#' + (q.b === 'fam' ? 'fam' : 'b18')); if (j) j.scrollIntoView({ block: 'center' }); }; k = 'pack'; t = wr('m_pack') + ', MBTV'; }
    else if (p === '/18' && has18()) { h = adult(); bind = () => { light(NIL[4]); bindGate(); bindPlans(); if (q.b && $('#b18')) $('#b18').scrollIntoView({ block: 'center' }); }; k = 'x18'; t = '18+, MBTV'; }
    else if (p === '/login') { h = login(); bind = () => bindLogin(q); k = 'my'; t = 'Нэвтрэх, MBTV'; if (!q.next || !/^\/(m|18|packages)/.test(q.next)) S.del('want'); }
    else if (p === '/my') { h = my(); bind = bindMy; k = 'my'; t = 'Миний, MBTV'; }
    else if ((x = p.match(/^\/pay\/(.+)$/))) { const c = decodeURIComponent(x[1]); h = pay(c); bind = () => bindPay(c); k = 'my'; t = 'Төлбөр, MBTV'; }
    else if (LEGAL[p.slice(1)]) { h = legal(p.slice(1)); bind = () => light(pic(CFG.page.help)); t = LEGAL[p.slice(1)][0] + ', MBTV'; }
    else if (p === '/help') { h = help(); bind = () => light(pic(CFG.page.help)); t = 'Тусламж, MBTV'; }
    else if (p === '/admin' && REAL) { const u = user(); if (!u) { setTimeout(() => go('#/login?next=/admin')); h = ''; } else if (!u.admin) h = none('Админ хэсэг', 'Энэ бүртгэлд админы эрх байхгүй.', '#/', 'Нүүр хуудас'); else { h = adm(q); bind = () => bindAdm(q); } t = 'Админ, MBTV'; }
    else if (p === '/admin') { h = admin(q); bind = () => bindAdmin(q); t = 'Админ, MBTV'; }
    else h = none('Хуудас олдсонгүй', 'Холбоос буруу эсвэл хуучирсан байна.', '#/', 'Нүүр хуудас');
    if (REAL && p !== lastPv) { lastPv = p; const f = /^\/(?:m|watch)\/(\d+)$/.exec(p); if (p !== '/18' && !(f && (film(f[1]) || {}).x)) track('PageView'); }
    document.title = t; head(); app.innerHTML = (/^\/(admin|watch)/.test(p) ? '' : notes()) + h;
    if (!curL) light(pic(CFG.page.help));
    $('.ft').classList.toggle('nm', !!app.querySelector('.dr'));
    bind();
    on('#nx', 'click', (e, b) => { if (REAL && tok()) rpc('seen', { _token: tok() }); S.set('notices', []); b.closest('.w').remove(); }); on('#px', 'click', (e, b) => { try { sessionStorage.setItem('mb_pc', '1'); } catch (x) {} b.closest('.w').remove(); }); on('#ix', 'click', (e, b) => { S.set('iab', true); b.closest('.w').remove(); }); on('#ic', 'click', () => copy(location.href, 'Хуулагдлаа. Chrome эсвэл Safari-д буулгаарай')); on('#gwb', 'click', () => { S.set('lastPhone', user().phone); S.set('setpin', true); rpc('logout', { _token: tok() }); leave(); go('#/login?next=/my'); });
    $$('[data-r]').forEach(a => { if (a.dataset.r === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (p !== last && !q.b) scrollTo(0, back ? pos[posK] || 0 : 0); if (last !== null && p !== last) app.focus({ preventScroll: true }); last = p;
    timers.push(setInterval(() => $$('[data-until]').forEach(e => { e.textContent = left(+e.dataset.until - Date.now()); }), 1000));
    if (!reduce) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const t = e.target; t.classList.add('vw'); $$('.pb', t).forEach(p => p.classList.add('pp')); io.unobserve(t); setTimeout(() => t.classList.remove('rv', 'vw'), 1300); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.sec>h2,.sec>.sh,.gr>*,.rms>*,.pks>*,.tp li', app).forEach(el => { if (el.getBoundingClientRect().top < innerHeight * .92) return; el.classList.add('rv'); el.style.setProperty('--dl', [...el.parentNode.children].indexOf(el) % 5 * 60 + 'ms'); io.observe(el); }); obs.push(io); }
  }
  addEventListener('hashchange', nav);
  addEventListener('storage', e => { if (e.key && e.key.startsWith(PFX) && !/^\/(watch|login|admin)/.test(parse().p)) render(); });
  if (REAL) { root.classList.add('real'); setTimeout(boot, 0); const fp = $('.ft p:not(#ftc)'); if (fp) { if (API.on) fp.remove(); else fp.innerHTML = 'Туршилтын горим: төлбөр жинхэнээр орно. <a href="?real=0" class="lk">Демо руу буцах</a>'; } addEventListener('focus', () => sync()); document.addEventListener('visibilitychange', () => { if (!document.hidden && !/^\/pay\//.test(parse().p)) sync(); }); setTimeout(() => sync(true), 400); }
  /* шинэ хувилбар гарсан бол хуучин таб өөрөө шинэчлэгдэнэ (iPhone таб хоногоор нээлттэй байдаг) */
  let stale = false, hid = 0; const VER = (document.querySelector('script[src*="app.js"]') || { src: '' }).src.split('v=')[1] || '';
  const fresh = async () => { if (!REAL || stale) return stale; try { const t = await (await fetch(location.pathname + '?v=' + Date.now(), { cache: 'no-store' })).text(), n = (t.match(/app\.js\?v=(\d+)/) || [])[1]; if (n && VER && n !== VER) stale = true; } catch (e) {} return stale; };
  async function boot() {
    document.addEventListener('visibilitychange', async () => { if (document.hidden) { hid = Date.now(); return; } const away = Date.now() - hid; cat(); if (await fresh() && away > 6e4 && !/^\/(watch|pay|admin)/.test(parse().p) && !dlg.open) location.reload(); });
    setTimeout(ping, 4000); let pk = 0; setInterval(() => { if (!document.hidden || ++pk % 3 === 0) ping(); }, 3e4);
    setInterval(fresh, 6e5); addEventListener('hashchange', () => { if (stale && !/^\/(watch|pay)/.test(parse().p)) location.reload(); });
    /* Фэйсбүүк зэрэг апп доторх цонх хамгаалалттай (DRM) кино тоглуулж чаддаг эсэхийг нэг удаа тоолно. Хувийн мэдээлэл явахгүй */
    if (REAL && inApp() && !S.get('dq', 0)) setTimeout(() => { S.set('dq', 1); const c = document.createElement('script'); c.src = 'lib/drm.js?v=2'; c.onload = () => window.DRM.test().catch(() => 'no').then(r => fetch(API.url + '/rest/v1/rpc/drm_probe', { method: 'POST', headers: { apikey: API.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ _site: 'mbtv', _b: window.DRM.b, _r: r }) })).catch(() => {}); document.head.append(c); }, 9000);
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
  const hand = async () => { const c = HC; if (!c) return; const x = await rpc('handoff_use', Object.assign({ _code: c }, DEV)); HC = ''; if (x.token) { ['orders', 'rent', 'plans', 'notices'].forEach(S.del); setTok(x.token); join(x.me); toast((x.me.user.phone || x.me.user.email || '') + ' бүртгэлээр нэвтэрлээ'); } else sync(true); };
  const first = async () => { await hand(); if (REAL && /(^#|&)(id_token|error)=/.test(location.hash)) await googleBack(); if (!got) { light(NIL[0]); $('#app').innerHTML = `<section class="w pg"><div class="qw">${LD('big')}</div></section>`; await cat(); } up = true; render(); };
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
