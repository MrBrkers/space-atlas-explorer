'use strict';
/* Saat: gerçek zaman ya da hızlandırılmış */
const Saat = { taban: 0, gercek: 0, hiz: 1, simdi() { return this.hiz === 1 && !this.taban ? Date.now() : this.taban + (Date.now() - this.gercek) * this.hiz; }, ayar(h) { const t = this.simdi(); this.taban = t; this.gercek = Date.now(); this.hiz = h; }, canli() { this.taban = 0; this.hiz = 1; }, get buAn() { return !this.taban; } };

const Sahne = (() => {
  const A = Astro, V = V3, M = M4, D = Math.PI / 180, RE = 6378.137, TP = Math.PI * 2;
  const cv = document.getElementById('gl'), lab = document.getElementById('etiket');
  const G = makeGL(cv); if (!G) return null;
  const S = { mod: 'sistem', sec: null, W: 1, H: 1, as: 1, ofs: 0, ofsH: 0, dur: false, sensor: null, bulut: Pref.get('bulut', true), binis: null, hata: 0 };
  const T = {};  // dokular
  for (const k of ['earth', 'night', 'moon', 'sun', 'milky', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) Net.img('tex/' + k + '.jpg').then(i => { if (!(k === 'earth' && T.hi)) T[k] = G.upload(i, null, k === 'milky'); }).catch(() => { });

  /* ---- kameralar ---- */
  const cam = {
    sistem: { yaw: -1.05, pit: .62, d: 34, tg: [0, 0, 0], g: {} },
    kure: { lon: 33, lat: 28, d: 5.6, g: {} },
    gok: { az: Math.PI, alt: .35, fov: 62 * D, g: {} },
    harita: { x: .5, y: .55, z: 1, g: {} },
    binis: { yaw: 0, pit: -.5, g: {} }
  };
  const acik = (a, b) => { let d = (b - a) % TP; if (d > Math.PI) d -= TP; if (d < -Math.PI) d += TP; return d; };
  function yakla(c, dt) { const k = 1 - Math.exp(-dt * 5.5); for (const n in c.g) { if (c.g[n] === undefined) continue; const ang = n === 'yaw' || n === 'az' || n === 'ra'; const d = ang ? acik(c[n], c.g[n]) : n === 'lon' ? acik(c[n] * D, c.g[n] * D) / D : c.g[n] - c[n]; c[n] += d * k; if (Math.abs(d) < 1e-4) delete c.g[n]; } }
  /* dar kenara göre görüş açısı -> düşey açı */
  const fovY = f => S.as >= 1 ? f : 2 * Math.atan(Math.tan(f / 2) / S.as);

  const E2G = [-0.0548755604, 0.4941094279, -0.8676661490, -0.8734370902, -0.4448296300, -0.1980763734, -0.4838350155, 0.7469822445, 0.4559837762]; // J2000 ekvator -> gökada, sütun
  const mul3 = (a, b) => { const o = new Float32Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
  const ce = Math.cos(A.EPS0), se = Math.sin(A.EPS0), ECL = [1, 0, 0, 0, ce, se, 0, -se, ce], gEcl = mul3(E2G, ECL), gEq = new Float32Array(E2G);
  const rotZ = a => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];

  /* ---- etiketler ---- */
  const havuz = []; let hn = 0;
  let istek = []; const ONC = c => c.includes(' sec') ? 0 : /dunya|gz/.test(c) ? 1 : c === 'e' ? 2 : /uy/.test(c) ? 3 : /yon|yer/.test(c) ? 4 : /yld/.test(c) ? 5 : 6;
  function etiket(t, x, y, cls, id, dx) { istek.push([ONC(cls), t, x + (dx === undefined ? 12 : dx), y, cls]); }
  /* önem sırasıyla yerleştir, üst üste binenleri atla */
  function etBit() {
    const R = []; hn = 0; istek.sort((a, b) => a[0] - b[0]);
    for (const [o, t, x, y, cls] of istek) {
      const w = t.length * 7.2 + (cls.includes(' can') ? 44 : 0); if (o && R.some(q => Math.abs(q[1] - y) < 15 && x < q[0] + q[2] && q[0] < x + w)) continue; R.push([x, y, w]);
      let e = havuz[hn]; if (!e) { e = document.createElement('div'); lab.appendChild(e); havuz.push(e); e._t = ''; } hn++;
      if (e._t !== t) { e.textContent = t; e._t = t; } if (e.className !== cls) e.className = cls;
      e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translateY(-50%)`; if (e.style.display) e.style.display = '';
    }
    for (let i = hn; i < havuz.length; i++) if (havuz[i].style.display !== 'none') havuz[i].style.display = 'none'; istek = [];
  }
  const ekr = (vp, p) => { const q = M.ap(vp, p); return q[3] <= 0 ? null : [(q[0] / q[3] * .5 + .5) * S.W, (.5 - q[1] / q[3] * .5) * S.H, q[3]]; };
  const ek = {};    // başka dosyadan eklenen görünümler (evren.js)
  let hedef = [];   // dokunulabilenler: {x,y,r,o}

  /* arka plan yıldızları: gökada düzlemine yoğunlaşan süs noktaları (Gökyüzüm'de yalnızca gerçek yıldızlar çizilir) */
  const susN = 1500, susB = G.dyn(), susD = new Float32Array(susN * 8); let susVar = false;
  { let t = 12345; const R = () => (t = (t * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < susN; i++) { const l = R() * TP, b = (i % 3 ? (R() + R() + R() - 1.5) * .55 : Math.asin(R() * 2 - 1)), g = [Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b)], p = [0, 1, 2].map(k => E2G[k * 3] * g[0] + E2G[k * 3 + 1] * g[1] + E2G[k * 3 + 2] * g[2]), m = Math.pow(R(), 5), c = R(); susD.set([p[0], p[1], p[2], .8 + .2 * c, .86 + .06 * c, 1 - .2 * c, .25 + .7 * m, 1 + 2.2 * m], i * 8); } }
  function sus(view, fy, oy, rot) { let v = view.slice(); v[12] = v[13] = v[14] = 0; if (rot) v = M.mul(v, rot); G.points(M.mul(M.persp(fy, S.as, .1, 10, oy), v), susB, susVar ? null : susD, susN, { noz: true }); susVar = true; }
  const ECL4 = new Float32Array([1, 0, 0, 0, 0, ce, -se, 0, 0, se, ce, 0, 0, 0, 0, 1]);

  /* ---- güneş sistemi ---- */
  const olc = r => 4.3 * Math.pow(r, .56);
  const cek = v => { const r = V.len(v); return V.mul(v, olc(r) / r); };
  const yor = {}, dnBuf = G.dyn(), dn = new Float32Array(8 * 200); let dunyaHat = null;
  for (const n in A.EL) { const c = PLANETS[n].renk; yor[n] = G.strip(A.orbit(n, Date.now(), 200).map(cek), [c[0], c[1], c[2], n === 'earth' ? .62 : .34]); }
  function yonelim(n, ms, pos, r) {
    const p = PLANETS[n]; let X, Y, Z;
    if (n === 'moon') { Z = [0, 0, 1]; X = V.norm(V.mul(A.moon(ms), -1)); Y = V.norm(V.cross(Z, X)); X = V.cross(Y, Z); }
    else {
      const [a, d, w0, w1] = p.kutup, ra = a * D, de = d * D, w = ((w0 + w1 * (A.jd(ms) - 2451545)) % 360) * D, f = A.eqToEcl;
      const z = [Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de)], q = [-Math.sin(ra), Math.cos(ra), 0], y = V.cross(z, q);
      X = f(V.add(V.mul(q, Math.cos(w)), V.mul(y, Math.sin(w)))); Y = f(V.add(V.mul(q, -Math.sin(w)), V.mul(y, Math.cos(w)))); Z = f(z);
    }
    return M.basis(X, Y, Z, r, pos);
  }
  let sonPos = {};
  function sistem(ms) {
    const c = cam.sistem, pos = { sun: [0, 0, 0] };
    for (const n in A.EL) pos[n] = cek(A.helio(n, ms));
    pos.moon = V.add(pos.earth, V.mul(V.norm(A.moon(ms)), .62)); sonPos = pos;
    const sid = S.sec && S.sec.t === 'p' ? S.sec.id : null;
    if (sid) { const k = c.kilit === sid ? 1 : .12; c.tg = V.add(c.tg, V.mul(V.sub(pos[sid], c.tg), k)); if (V.len(V.sub(pos[sid], c.tg)) < .01) c.kilit = sid; }
    else { c.kilit = null; c.tg = V.mul(c.tg, .88); }
    const eye = V.add(c.tg, V.mul([Math.cos(c.pit) * Math.cos(c.yaw), Math.cos(c.pit) * Math.sin(c.yaw), Math.sin(c.pit)], c.d));
    const fy = fovY(34 * D), view = M.look(eye, c.tg, [0, 0, 1]), vp = M.mul(M.persp(fy, S.as, Math.max(.02, c.d * .02), 400, S.ofs), view);
    G.bg({ view, fov: fy, as: S.as, oy: S.ofs, gal: .55, toG: gEcl, tex: T.milky }); sus(view, fy, S.ofs, ECL4);
    for (const n in yor) G.line(vp, yor[n], n === sid ? 1.6 : 1);
    if (sid && sid !== 'earth' && sid !== 'moon') { dunyaHat = G.strip([pos.earth, pos[sid]], [.72, .94, .75, .55], dunyaHat); G.line(vp, dunyaHat, 1.2); }
    const pxr = d => d * Math.tan(fy / 2) / S.H * 2;
    ORDER.forEach(n => {
      const p = PLANETS[n], w = pos[n], ds = V.len(V.sub(w, eye)); if (n === 'moon' && c.d > 9 && sid !== 'moon') return;
      const enaz = n === 'sun' ? 11 : n === 'moon' ? 2.5 : 5.5, r = Math.max(p.vr, enaz * pxr(ds)), sun = V.norm(V.mul(w, -1)), m = yonelim(n, ms, w, r);
      const q = ekr(vp, w), rp = r / pxr(ds);
      if (n === 'sun') { const s = r * 4.2 / ds / Math.tan(fy / 2); G.glow(vp, w, [s / S.as, s], [.85, .48, .16]); }
      G.body({ vp, m, sun: n === 'sun' ? [0, 0, 1] : sun, eye, tex: T[n], nig: T.night, kind: n === 'sun' ? 1 : n === 'earth' && rp > 26 ? 2 : 0, amb: .10 + .5 * Math.max(0, Math.min(1, (70 - rp) / 50)), clo: n === 'earth' && rp > 14 && S.bulut ? T.clouds : null });
      if (n === 'saturn') G.ring(vp, m, sun, w, r);
      if (q) { hedef.push({ x: q[0], y: q[1], r: Math.max(24, rp), o: { t: 'p', id: n } }); if (!(sid === n && rp > 40)) etiket(p.ad, q[0], q[1], 'e' + (n === 'earth' ? ' dunya' : '') + (sid === n ? ' sec' : ''), n, Math.min(rp, 60) * (n === 'saturn' ? 1.5 : 1) + 7); }
    });
  }

  /* ---- gökyüzü ---- */
  const yildiz = {}, ybuf = G.dyn(); let yd = null, tak = [];
  function yildizHazir(ms) {
    yd = new Float32Array(STARS.length * 8);
    STARS.forEach((s, i) => { const a = s[1] * 15 * D, d = s[2] * D, v = A.precess([Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)], ms); yildiz[s[0]] = v; const p = V.mul(v, 50), b = Math.max(0, Math.min(1, (4 - s[3]) / 4.5)); yd.set([p[0], p[1], p[2], .92, .95, 1, .55 + .45 * b, 4.6 + 8 * b], i * 8); });
    for (const k in TAKIM) { const seg = TAKIM[k].split('|').map(z => z.split(' ').map(n => V.mul(yildiz[n], 50))); let o = [0, 0, 0], c = 0; seg.forEach(z => z.forEach(p => { o = V.add(o, p); c++; })); tak.push({ ad: k, m: V.mul(o, 1 / c), l: seg.map(z => G.strip(z, [.70, .74, .82, .30])) }); }
  }
  function enu(ms) { const la = S.obs.lat * D, t = A.gmst(ms) + S.obs.lon * D, cl = Math.cos(la), sl = Math.sin(la), ct = Math.cos(t), st = Math.sin(t); return { E: [-st, ct, 0], N: [-sl * ct, -sl * st, cl], U: [cl * ct, cl * st, sl] }; }
  const gbuf = G.dyn(), gd = new Float32Array(8 * 12), YON = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'];
  function gok(ms) {
    if (!yd) yildizHazir(ms); const c = cam.gok, B = enu(ms), W = (e, n, u) => V.add(V.add(V.mul(B.E, e), V.mul(B.N, n)), V.mul(B.U, u));
    let dir, up;
    if (S.sensor && S.sensor.d) { dir = W(...S.sensor.d); up = W(...S.sensor.u); }
    else { const ca = Math.cos(c.alt), sa = Math.sin(c.alt), s = Math.sin(c.az), k = Math.cos(c.az); dir = W(ca * s, ca * k, sa); up = W(-sa * s, -sa * k, ca); }
    const fy = S.as >= 1 ? c.fov : 2 * Math.atan(Math.tan(c.fov / 2) / Math.max(S.as, .62)), view = M.look([0, 0, 0], dir, up), vp = M.mul(M.persp(fy, S.as, .1, 200, S.ofs * .6), view);
    const gu = A.eqDate('sun', ms), sd = V.norm(gu), sAlt = Math.asin(V.dot(sd, B.U)) / D, gun = Math.max(0, Math.min(1, (sAlt + 9) / 13)); S.gunesAlt = sAlt;
    G.bg({ view, fov: fy, as: S.as, oy: S.ofs * .6, gal: .55 * (1 - gun), toG: gEq, tex: T.milky, up: B.U, sun: sd, day: gun });
    const tam = gun < .5 && ek.gokYildiz && ek.gokYildiz(vp, c, fy, B.U, ms, hedef);
    if (gun < .5 && !tam) { tak.forEach(t => { t.l.forEach(l => G.line(vp, l, .9, true)); }); G.points(vp, ybuf, yd, STARS.length, { soft: true, noz: true });
      const say = c.fov < 50 * D ? 2.3 : .9; STARS.forEach(s => { if (s[3] > say && s[0] !== 'Kutup Yıldızı' && s[0] !== 'Ülker') return; const v = yildiz[s[0]]; if (V.dot(v, B.U) < 0) return; const q = ekr(vp, V.mul(v, 50)); if (q) etiket(s[0], q[0], q[1], 'e yld', '', 7); });
      tak.forEach(t => { if (V.dot(t.m, B.U) < 0) return; const q = ekr(vp, t.m); if (q) etiket(t.ad, q[0], q[1] + 16, 'e tkm', '', -20); }); }
    let n = 0; ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'].forEach(k => {
      const e = A.eqDate(k, ms), h = k === 'moon' ? A.altaz(V.mul(e, A.AU), ms, S.obs, true) : A.altaz(e, ms, S.obs), v = W(...h.enu), p = V.mul(v, 40), q = ekr(vp, p), alt = h.alt / D, sec = S.sec && S.sec.id === k, r = PLANETS[k].renk;
      if (k === 'sun') { G.glow(vp, p, [.5 / S.as * (62 * D / c.fov), .5 * (62 * D / c.fov)], alt > -1 ? [1, .82, .5] : [.25, .14, .06]); }
      if (k === 'sun' || k === 'moon') { const rr = 40 * (k === 'sun' ? .013 : .015) * 1.6, Z = B.U, X = V.norm(V.mul(v, -1)), Y = V.norm(V.cross(Z, X)); G.zclear(); G.body({ vp, m: M.basis(X, Y, V.cross(X, Y), rr, p), sun: k === 'sun' ? [0, 0, 1] : sd, eye: [0, 0, 0], tex: T[k], kind: k === 'sun' ? 1 : 0, amb: .06 + .25 * gun }); }
      else { const m = A.magnitude(k, ms); gd.set([p[0], p[1], p[2], r[0], r[1], r[2], alt < 0 ? .25 : 1 - gun * .45, Math.max(9, Math.min(26, 16 - 2.3 * m))], n * 8); n++; }
      if (q) { hedef.push({ x: q[0], y: q[1], r: 28, o: { t: 'p', id: k } }); etiket(PLANETS[k].ad, q[0], q[1], 'e gz' + (alt < 0 ? ' alt' : '') + (sec ? ' sec' : ''), k, 14); }
    });
    G.points(vp, gbuf, gd, n, { soft: true, noz: true });
    YON.forEach((y, i) => { const a = i * 45 * D, q = ekr(vp, V.mul(W(Math.sin(a), Math.cos(a), -.02), 40)); if (q) etiket(y, q[0], q[1] + 12, 'e yon' + (i % 2 ? '' : ' ana'), '', -6); });
  }

  /* ---- uydular ---- */
  const U = { liste: [], harita: new Map(), derin: [], imlec: 0, veri: new Float32Array(0), buf: G.dyn(), n: 0 };
  const tmp = [0, 0, 0, 0, 0, 0], WE = 7.292115e-5;
  function yay(u, ms, out) { if (!u.rec) u.rec = SGP4.init(u.el); return SGP4.prop(u.rec, (A.jd(ms) - u.el.jd) * 1440, out); }
  /* TEME km -> Dünya'ya sabit, Dünya yarıçapı birimi */
  function sabit(o, g, p, v) { const c = Math.cos(g), s = Math.sin(g), x = (c * o[0] + s * o[1]) / RE, y = (-s * o[0] + c * o[1]) / RE; p[0] = x; p[1] = y; p[2] = o[2] / RE; if (v) { v[0] = (c * o[3] + s * o[4]) / RE + WE * y; v[1] = (-s * o[3] + c * o[4]) / RE - WE * x; v[2] = o[5] / RE; } return p; }
  function derinKonum(d, ms, g) {
    const k = d.kon; if (!k) return false; let i = 0; while (i < k.length - 2 && k[i + 1][0] < ms) i++; const a = k[i], b = k[i + 1], f = (ms - a[0]) / (b[0] - a[0]); if (f < -3 || f > 4) return false;
    const e = A.precess([a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f], ms); sabit([e[0], e[1], e[2]], g, d.p); return true;
  }
  function guncelle(ms, hepsi) {
    const g = A.gmst(ms), L = U.liste, N = L.length; if (U.veri.length < (N + 40) * 8) U.veri = new Float32Array((N + 400) * 8);
    const but = hepsi ? N : Math.min(N, 1100); let i = U.imlec % Math.max(N, 1);
    for (let k = 0; k < but; k++) { const u = L[i]; u.ok = yay(u, ms, tmp); if (u.ok) sabit(tmp, g, u.p, u.v); u.t = ms; if (++i >= N) i = 0; } U.imlec = i;
    let n = 0; const d = U.veri, sec = S.sec && S.sec.t === 'u' ? S.sec.u : null;
    for (let k = 0; k < N; k++) { const u = L[k]; if (!u.ok) continue; const s = (ms - u.t) / 1000, c = u.kat; let o = n * 8; u.x = u.p[0] + u.v[0] * s; u.y = u.p[1] + u.v[1] * s; u.z = u.p[2] + u.v[2] * s; d[o] = u.x; d[o + 1] = u.y; d[o + 2] = u.z; d[o + 3] = c.renk[0]; d[o + 4] = c.renk[1]; d[o + 5] = c.renk[2]; d[o + 6] = sec && sec !== u ? .5 : .95; d[o + 7] = c.boy * (sec === u ? 1.5 : 1); n++; }
    for (const u of U.derin) { u.ok = derinKonum(u, ms, g); if (!u.ok) continue; u.x = u.p[0]; u.y = u.p[1]; u.z = u.p[2]; d.set([u.x, u.y, u.z, .80, .67, 1, .95, 8], n * 8); n++; }
    U.n = n; return g;
  }
  const izC = { h: null, ms: 0, u: null, halka: null, iz: null, ayak: null, mIz: null };
  function izler(u, ms, g) {
    if (izC.u === u && Math.abs(ms - izC.ms) < 20000 * Math.max(1, Saat.hiz / 60) && !izC.zor) return; izC.u = u; izC.ms = ms; izC.zor = false;
    const per = u.per * 60000, P = [], K = [], n = 260, o = [0, 0, 0, 0, 0, 0], c = u.kat.renk;
    if (u.derin) { izC.halka = izC.iz = izC.mIz = null; return; }
    for (let i = 0; i <= n; i++) { if (yay(u, ms + per * (i / n - .5), o)) P.push(sabit(o, g, [0, 0, 0])); }
    izC.halka = G.strip(P, i => { const f = i / P.length; return [c[0], c[1], c[2], f < .5 ? .18 + .5 * f : .55]; }, izC.halka);
    if (u.per < 1300) { const a = -.35, b = 1.6; for (let i = 0; i <= 420; i++) { const t = ms + per * (a + (b - a) * i / 420); if (yay(u, t, o)) { const q = sabit(o, A.gmst(t), [0, 0, 0]); K.push([Math.atan2(q[1], q[0]), Math.atan2(q[2], Math.hypot(q[0], q[1])), 0, t < ms ? .35 : .9]); } }
      const al = i => [c[0], c[1], c[2], K[i][3]], kir = i => Math.abs(K[i][0] - K[i + 1][0]) > 3;
      izC.mIz = G.strip(K, al, izC.mIz, kir); izC.iz = G.strip(K.map(k => V.mul([Math.cos(k[1]) * Math.cos(k[0]), Math.cos(k[1]) * Math.sin(k[0]), Math.sin(k[1])], 1.004)), i => [1, 1, 1, K[i][3] * .42], izC.iz); }
    else izC.iz = izC.mIz = null;
  }
  function ayakizi(u, duz) {
    const p = [u.x, u.y, u.z], r = V.len(p); if (r < 1.01) return null; const U0 = V.norm(p), a = Math.acos(1 / r), X = V.norm(V.cross(Math.abs(U0[2]) > .9 ? [1, 0, 0] : [0, 0, 1], U0)), Y = V.cross(U0, X), P = [];
    for (let i = 0; i <= 90; i++) { const t = i / 90 * TP, q = V.add(V.mul(U0, Math.cos(a)), V.mul(V.add(V.mul(X, Math.cos(t)), V.mul(Y, Math.sin(t))), Math.sin(a))); P.push(duz ? [Math.atan2(q[1], q[0]), Math.asin(q[2]), 0] : V.mul(q, 1.005)); }
    izC.ayak = G.strip(P, [1, 1, 1, .5], izC.ayak, duz ? i => Math.abs(P[i][0] - P[i + 1][0]) > 3 : null); return izC.ayak;
  }
  const kapali = (e, p) => { const d = V.sub(p, e), l = V.len(d), u = V.mul(d, 1 / l), b = V.dot(e, u), c = V.dot(e, e) - 1, h = b * b - c; return h > 0 && -b - Math.sqrt(h) > 0 && -b - Math.sqrt(h) < l; };
  const gunes = (ms, g) => { const s = V.norm(A.eqDate('sun', ms)), c = Math.cos(g), k = Math.sin(g); return [c * s[0] + k * s[1], -k * s[0] + c * s[1], s[2]]; };
  const BIR = M.basis([1, 0, 0], [0, 1, 0], [0, 0, 1], 1, [0, 0, 0]), HAVA = M.basis([1, 0, 0], [0, 1, 0], [0, 0, 1], 1.028, [0, 0, 0]);
  const DET = { t: null, box: null, c: null, is: false };
  const ADLI = [25544, 48274, 20580];
  const adKisa = u => (u.bilgi && u.bilgi.kisa) || u.ad;
  function kure(ms, binis) {
    const g = guncelle(ms), s = gunes(ms, g), c = cam.kure, sec = S.sec && S.sec.t === 'u' ? S.sec.u : null; let eye, view, vp, fy;
    if (binis) {
      const u = binis, b = cam.binis; if (!u.ok) return; eye = [u.x, u.y, u.z]; const Uu = V.norm(eye), vv = u.v, F = V.norm(V.sub(vv, V.mul(Uu, V.dot(vv, Uu)))), R = V.cross(F, Uu), cp = Math.cos(b.pit), sp = Math.sin(b.pit);
      const yn = V.add(V.mul(F, Math.cos(b.yaw)), V.mul(R, Math.sin(b.yaw))), dir = V.add(V.mul(yn, cp), V.mul(Uu, sp)), up = V.add(V.mul(yn, -sp), V.mul(Uu, cp)), h = V.len(eye) - 1;
      fy = fovY((h > 1 ? 24 : 44) * D); view = M.look(eye, V.add(eye, dir), up); vp = M.mul(M.persp(fy, S.as, Math.max(.002, h * .1), 900, 0), view);
      if (h < .5) detay(u);
    } else {
      if (sec && sec.ok && c.izle) { c.g.lon = Math.atan2(sec.y, sec.x) / D; c.g.lat = Math.max(-70, Math.min(70, Math.atan2(sec.z, Math.hypot(sec.x, sec.y)) / D - (sec.derin ? 0 : 14))); }
      const la = c.lat * D, lo = c.lon * D; eye = V.mul([Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)], c.d);
      if (sec && sec.derin && sec.ok) { const n = V.norm([sec.x, sec.y, sec.z]); eye = V.add(V.mul(n, -c.d), V.mul([0, 0, 1], c.d * .35)); }
      fy = fovY(30 * D); view = M.look(eye, [0, 0, 0], [0, 0, 1]); vp = M.mul(M.persp(fy, S.as, Math.max(.004, (c.d - 1) * .15), c.d + 700, S.ofs), view);
    }
    G.bg({ view, fov: fy, as: S.as, oy: binis ? 0 : S.ofs, gal: .55, toG: mul3(gEq, rotZ(g)), tex: T.milky }); sus(view, fy, binis ? 0 : S.ofs, new Float32Array([Math.cos(g), -Math.sin(g), 0, 0, Math.sin(g), Math.cos(g), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
    const sp = V.mul(s, 600), q0 = ekr(vp, sp); if (q0) G.glow(vp, sp, [.22 / S.as, .22], [1, .85, .6]);
    G.body({ vp, m: BIR, sun: s, eye, tex: T.earth, nig: T.night, kind: 2, clo: S.bulut ? T.clouds : null, det: binis && DET.t, box: DET.box });
    { const h = V.len(eye); G.air(vp, HAVA, s, eye, Math.sqrt(Math.max(0, 1 - 1 / (1.028 * 1.028)))); }
    // Ay
    const mo = sabit(A.precess(A.eclToEq(A.moon(ms)), ms), g, [0, 0, 0]), mx = V.norm(V.mul(mo, -1)), my = V.norm(V.cross([0, 0, 1], mx));
    G.body({ vp, m: M.basis(mx, my, V.cross(mx, my), .2727, mo), sun: s, eye, tex: T.moon, amb: .05 });
    if (!binis) {
      if (sec && sec.ok) { izler(sec, ms, g); G.line(vp, izC.iz, 1.1); G.line(vp, izC.halka, 1.5); if (!sec.derin) G.line(vp, ayakizi(sec), .9); }
      const o = V.norm([Math.cos(S.obs.lat * D) * Math.cos(S.obs.lon * D), Math.cos(S.obs.lat * D) * Math.sin(S.obs.lon * D), Math.sin(S.obs.lat * D)]), op = V.mul(o, 1.002), oq = ekr(vp, op);
      if (oq && !kapali(eye, V.mul(o, 1.01)) && c.d < 7) etiket(S.obs.ad, oq[0], oq[1], 'e yer', '', 5);
      if (c.d > 12) { const mq = ekr(vp, mo); if (mq) { etiket('Ay', mq[0], mq[1], 'e', '', 10); hedef.push({ x: mq[0], y: mq[1], r: 26, o: { t: 'p', id: 'moon' } }); } etiket('Dünya', ekr(vp, [0, 0, 0])[0], ekr(vp, [0, 0, 0])[1], 'e dunya', '', S.H / c.d * .9 + 6); }
    }
    G.points(vp, U.buf, U.veri, U.n);
    if (sec && sec.ok && !binis) { const h = new Float32Array([sec.x, sec.y, sec.z, 1, 1, 1, .85, 34]); G.points(vp, gbuf, h, 1, { soft: true }); }
    noktaHedef(vp, eye, sec, binis);
  }
  function noktaHedef(vp, eye, sec, binis) {
    const N = U.liste.length, ekle = u => {
      if (!u.ok || u === binis) return; const p = [u.x, u.y, u.z]; if (eye && kapali(eye, p)) return; const q = ekr(vp, eye ? p : duzP(u)); if (!q || q[0] < -20 || q[0] > S.W + 20 || q[1] < -20 || q[1] > S.H + 20) return;
      hedef.push({ x: q[0], y: q[1], r: 22, o: { t: 'u', u } });
      if (u === sec || u.derin && (cam.kure.d > 30) || ADLI.includes(u.id) && !binis && !(eye && cam.kure.d > 30)) etiket(adKisa(u), q[0], q[1], 'e uy' + (u === sec ? ' sec' : '') + (u.bilgi && u.bilgi.canli ? ' can' : ''), '', 11);
    };
    if (N < 4000 || S.dokun) for (let i = 0; i < N; i++) ekle(U.liste[i]); else { for (const id of ADLI) { const u = U.harita.get(id); if (u) ekle(u); } if (sec && !sec.derin) ekle(sec); }
    U.derin.forEach(ekle);
  }
  /* Binişte uydunun altındaki bölge için yüksek çözünürlüklü NASA GIBS yaması */
  function detay(u) {
    const la = Math.atan2(u.z, Math.hypot(u.x, u.y)) / D, lo = Math.atan2(u.y, u.x) / D, asagi = cam.binis.pit < -1.05, w = asagi ? 18 : 44, h = w;
    if (DET.is || (DET.c && DET.w === w && Math.abs(DET.c[0] - la) < w * .28 && Math.abs(acik(DET.c[1] * D, lo * D)) / D < w * .3)) return; if (DET.h && Date.now() - DET.h < 20000) return;
    const hiz = [u.x + u.v[0] * w * 2.4, u.y + u.v[1] * w * 2.4, u.z + u.v[2] * w * 2.4], la2 = Math.atan2(hiz[2], Math.hypot(hiz[0], hiz[1])) / D, lo2 = Math.atan2(hiz[1], hiz[0]) / D;
    const b0 = Math.max(-90, Math.min(90 - h, Math.round(la2 - h / 2))), l0 = Math.max(-180, Math.min(180 - w, Math.round(lo2 - w / 2))), sz = Math.min(2048, G.maxTex);
    DET.is = true; Net.img(gibs(S.bulut ? 'VIIRS_NOAA20_CorrectedReflectance_TrueColor' : 'BlueMarble_ShadedRelief_Bathymetry', [b0, l0, b0 + h, l0 + w], sz, sz, S.bulut), true)
      .then(i => { DET.t = G.upload(i, DET.t); DET.box = [l0, b0, w, h]; DET.c = [la2, lo2]; DET.w = w; DET.h = 0; }).catch(() => { DET.h = Date.now(); }).finally(() => { DET.is = false; });
  }
  const dun = () => new Date(Date.now() - 34 * 3600000).toISOString().slice(0, 10);
  function gibs(k, b, w, h, gunlu) { return `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=${k}&CRS=EPSG:4326&BBOX=${b.join(',')}&WIDTH=${w}&HEIGHT=${h}&FORMAT=image/jpeg` + (gunlu ? '&TIME=' + dun() : ''); }
  function dokular() {
    const hw = Math.min(4096, G.maxTex); if (!T.hi) Net.tex(gibs('BlueMarble_ShadedRelief_Bathymetry', [-90, -180, 90, 180], hw, hw / 2), 60 * 24 * 60).then(i => { T.hi = true; T.earth = G.upload(i); }).catch(() => { });
    if (S.bulut && T.cg !== dun()) { const g = dun(); T.cg = g; Net.tex(gibs('VIIRS_NOAA20_CorrectedReflectance_TrueColor', [-90, -180, 90, 180], 2048, 1024, true), 60 * 72).then(i => { T.clouds = G.upload(i, T.clouds); Net.del(k => /VIIRS/.test(k) && !k.includes(g)); }).catch(() => { T.cg = null; }); }
  }

  /* ---- düz harita ---- */
  const duzP = u => [Math.atan2(u.y, u.x), Math.atan2(u.z, Math.hypot(u.x, u.y)), 0]; let dv = new Float32Array(0);
  const hOlc = c => { const taban = Math.max(S.W / TP, (S.H * .62) / Math.PI); return taban * c.z; };
  function harita(ms) {
    const g = guncelle(ms), s = gunes(ms, g), c = cam.harita, sec = S.sec && S.sec.t === 'u' ? S.sec.u : null, k = hOlc(c);
    if (sec && sec.ok && cam.kure.izle && !sec.derin) { const p = duzP(sec); c.g.x = p[0]; c.g.y = p[1]; }
    const yy = Math.max(0, Math.PI / 2 - S.H * .36 / k); c.y = Math.max(-yy, Math.min(yy, c.y)); const oy = .5 * S.ofs;
    const vp = new Float32Array([2 * k / S.W, 0, 0, 0, 0, 2 * k / S.H, 0, 0, 0, 0, -.5, 0, 0, 0, 0, 1]);
    const kop = x => { const m = vp.slice(); m[12] = -(c.x - x) * 2 * k / S.W; m[13] = -c.y * 2 * k / S.H + oy; return m; }, R = [];
    c.x = acik(0, c.x); [-TP, 0, TP].forEach(x => { const l = (x - Math.PI - c.x) * k + S.W / 2, r = (x + Math.PI - c.x) * k + S.W / 2; if (r > 0 && l < S.W) R.push(kop(x)); });
    if (dv.length < U.veri.length) dv = new Float32Array(U.veri.length);
    let n = 0; for (let i = 0; i < U.n; i++) { const o = i * 8, x = U.veri[o], y = U.veri[o + 1], z = U.veri[o + 2]; if (x * x + y * y + z * z > 900) continue; const p = n * 8; dv[p] = Math.atan2(y, x); dv[p + 1] = Math.atan2(z, Math.hypot(x, y)); dv[p + 2] = 0; for (let j = 3; j < 8; j++) dv[p + j] = U.veri[o + j]; n++; }
    if (sec && sec.ok && !sec.derin) { izler(sec, ms, g); ayakizi(sec, true); }
    for (const m of R) {
      G.flat(m, T.earth, T.night, s, S.bulut ? T.clouds : null);
      if (sec && sec.ok && !sec.derin) { G.line(m, izC.mIz, 1.5, true); G.line(m, izC.ayak, 1, true); }
      G.points(m, U.buf, dv, n, { noz: true }); if (sec && sec.ok && !sec.derin) { const p = duzP(sec); G.points(m, gbuf, new Float32Array([p[0], p[1], 0, 1, 1, 1, .85, 34]), 1, { soft: true, noz: true }); }
      const o = ekr(m, [S.obs.lon * D, S.obs.lat * D, 0]); if (o && o[0] > -40 && o[0] < S.W + 40) etiket(S.obs.ad, o[0], o[1], 'e yer', '', 5);
      noktaHedef(m, null, sec, null);
    }
  }

  /* ---- döngü ---- */
  function boyut() { const r = cv.getBoundingClientRect(), dp = Math.min(window.devicePixelRatio || 1, 2.5); S.W = r.width || 1; S.H = r.height || 1; cv.width = Math.round(S.W * dp); cv.height = Math.round(S.H * dp); G.dpr = dp; S.as = S.W / S.H; }
  addEventListener('resize', boyut); boyut();
  let son = performance.now();
  function ciz(ms) {
    hedef = []; G.clear();
    if (ek[S.mod]) ek[S.mod].ciz(ms, hedef); else if (S.mod === 'sistem') sistem(ms); else if (S.mod === 'gok') gok(ms); else if (S.mod === 'kure') kure(ms, S.binis); else harita(ms);
    etBit();
  }
  function dongu(t) {
    requestAnimationFrame(dongu); if (S.dur || document.hidden) { son = t; return; } const dt = Math.min(.1, (t - son) / 1000); son = t;
    S.ofs += (S.ofsH - S.ofs) * (1 - Math.exp(-dt * 7)); yakla(cam[S.binis ? 'binis' : S.mod], dt); atalet(dt);
    try { ciz(Saat.simdi()); S.hata = 0; } catch (e) { if (S.hata++ < 3) console.error(e); }
  }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });

  /* ---- dokunma ---- */
  const pt = new Map(); let bas = null, hiz = [0, 0], ara = 0;
  const camAd = () => S.binis ? 'binis' : S.mod;
  function surukle(dx, dy) {
    if (ek[camAd()]) return ek[camAd()].sur(dx, dy);
    const m = camAd(), c = cam[m], sinir = (x, a, b) => Math.max(a, Math.min(b, x));
    if (m === 'sistem') { c.yaw -= dx * .0062; c.pit = sinir(c.pit + dy * .0055, -1.45, 1.45); }
    else if (m === 'kure') { const k = Math.min(.32, (c.d - 1) * .075 + .008); c.lon -= dx * k; c.lat = sinir(c.lat + dy * k, -86, 86); }
    else if (m === 'gok') { const k = c.fov / Math.min(S.W, S.H * .8); c.az -= dx * k / Math.max(.35, Math.cos(c.alt)); c.alt = sinir(c.alt + dy * k, -.6, 1.56); }
    else if (m === 'harita') { const k = 1 / hOlc(c); c.x -= dx * k; c.y += dy * k; }
    else { c.yaw -= dx * .004; c.pit = sinir(c.pit + dy * .004, -1.5, .4); }
  }
  function yakin(f, x, y) {
    if (ek[camAd()]) return ek[camAd()].yakin(f, x, y);
    const m = camAd(), c = cam[m], s = (v, a, b) => Math.max(a, Math.min(b, v));
    if (m === 'sistem') c.d = s(c.d / f, c.kilit ? PLANETS[c.kilit].vr * 2.6 : 3, 110); else if (m === 'kure') c.d = s(1 + (c.d - 1) / f, 1.12, 900); else if (m === 'gok') c.fov = s(c.fov / f, 14 * D, 95 * D); else if (m === 'harita') c.z = s(c.z * f, 1, 14);
    delete c.g.d; delete c.g.fov; delete c.g.z;
  }
  function birak() { for (const k of ['yaw', 'pit', 'lon', 'lat', 'az', 'alt', 'x', 'y', 'ra', 'dec']) delete cam[camAd()].g[k]; if (cam.kure.izle && (S.mod === 'kure' || S.mod === 'harita') && !S.binis) { cam.kure.izle = false; S.olay && S.olay('izle'); } }
  function atalet(dt) { if (pt.size || (Math.abs(hiz[0]) < 4 && Math.abs(hiz[1]) < 4)) return; surukle(hiz[0] * dt, hiz[1] * dt); const k = Math.exp(-dt * 4.2); hiz[0] *= k; hiz[1] *= k; }
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (_) { } pt.set(e.pointerId, [e.clientX, e.clientY]); hiz = [0, 0]; if (pt.size === 1) bas = { x: e.clientX, y: e.clientY, t: e.timeStamp, u: 0, s: e.timeStamp }; else { bas = null; const p = [...pt.values()]; ara = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); } });
  cv.addEventListener('pointermove', e => {
    const o = pt.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; pt.set(e.pointerId, [e.clientX, e.clientY]);
    if (pt.size === 1) { if (bas) { bas.u += Math.hypot(dx, dy); if (bas.u < 9) return; } if (S.sensor) return; birak(); surukle(dx, dy); if (bas) { const d = Math.max(4, e.timeStamp - bas.s) / 1000; hiz = [hiz[0] * .5 + dx / d * .5, hiz[1] * .5 + dy / d * .5]; bas.s = e.timeStamp; } }
    else if (pt.size === 2) { const p = [...pt.values()], a = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (ara > 0 && a > 0) yakin(a / ara); ara = a; }
  });
  const kalk = e => {
    if (!pt.has(e.pointerId)) return; pt.delete(e.pointerId);
    if (bas && bas.u < 9 && e.type === 'pointerup' && e.timeStamp - bas.t < 500) { hiz = [0, 0]; { const r = cv.getBoundingClientRect(); dokun(e.clientX - r.left, e.clientY - r.top); } } else if (bas && e.timeStamp - bas.s > 90) hiz = [0, 0]; if (!pt.size) bas = null;
  };
  cv.addEventListener('pointerup', kalk); cv.addEventListener('pointercancel', kalk);
  cv.addEventListener('wheel', e => { e.preventDefault(); yakin(Math.exp(-e.deltaY * .0012)); }, { passive: false });
  function dokun(x, y) {
    if (S.binis) return; if (U.liste.length >= 4000 && (S.mod === 'kure' || S.mod === 'harita')) { S.dokun = true; ciz(Saat.simdi()); S.dokun = false; }
    let b = null, bd = 1e9; for (const h of hedef) { const d = Math.hypot(h.x - x, h.y - y) / h.r; if (d < 1 && d < bd) { bd = d; b = h.o; } } if (!b && ek[S.mod]) b = ek[S.mod].bul(x, y); S.olay && S.olay('sec', b);
  }

  /* ---- odak ---- */
  function odak(o) {
    if (!o || o.t === 'n') return; hiz = [0, 0];
    if (o.t === 'o') { const e = ek[S.mod]; if (e) e.odak(o.o); else if (S.mod === 'gok') { const ms = Saat.simdi(), a = o.o.ra * D, d = o.o.dec * D, h = A.altaz(A.precess([Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)], ms), ms, S.obs); cam.gok.g.az = h.az; cam.gok.g.alt = Math.max(-.35, h.alt); if (S.sensor) S.olay('sensorKapat'); } return; }
    if (o.t === 'p') {
      if (S.mod === 'sistem') { const c = cam.sistem; c.kilit = null; c.g.d = o.id === 'sun' ? 9 : PLANETS[o.id].vr * (o.id === 'saturn' ? 12.5 : 7.6); c.g.pit = .24; const p = sonPos[o.id]; if (p && o.id !== 'sun') c.g.yaw = Math.atan2(-p[1], -p[0]) + .75;
        if (p && o.id === 'saturn') { const m = yonelim('saturn', Saat.simdi(), p, 1), z = [m[8], m[9], m[10]]; let en = -1; for (let y = -1.15; y <= 1.15; y += .05) for (const q of [-.5, .5]) { const a = Math.atan2(-p[1], -p[0]) + y, d = Math.abs(Math.cos(q) * Math.cos(a) * z[0] + Math.cos(q) * Math.sin(a) * z[1] + Math.sin(q) * z[2]), k = -Math.abs(d - .42) - Math.abs(y) * .04; if (k > en) { en = k; c.g.yaw = a; c.g.pit = q; } } } }
      else if (S.mod === 'gok') { const ms = Saat.simdi(), h = A.altaz(A.eqDate(o.id, ms), ms, S.obs); cam.gok.g.az = h.az; cam.gok.g.alt = Math.max(-.35, h.alt); if (S.sensor) S.olay('sensorKapat'); }
    } else { cam.kure.izle = true; izC.zor = true; const r = o.u.ok ? V.len([o.u.x, o.u.y, o.u.z]) : 1.1; cam.kure.g.d = o.u.derin ? 760 : Math.max(3.6, Math.min(60, r * (r > 3 ? 4.4 : 3.9))); }
  }
  function bin(u) { S.binis = u; setTimeout(boyut, 0); if (u) { const r = V.len([u.x, u.y, u.z]); cam.binis.yaw = 0; cam.binis.pit = r > 1.6 ? -1.5 : -(Math.acos(1 / r)) - .20; cam.binis.g = {}; DET.c = null; dokular(); } }
  /* telefon sensörü: cihaz -> doğu, kuzey, yukarı */
  function yonOlay(e) {
    const al = e.webkitCompassHeading !== undefined ? 360 - e.webkitCompassHeading : e.alpha; if (al === null || (!e.absolute && e.webkitCompassHeading === undefined)) return; const a = (al - 6) * D, b = e.beta * D, g = e.gamma * D, cA = Math.cos(a), sA = Math.sin(a), cB = Math.cos(b), sB = Math.sin(b), cG = Math.cos(g), sG = Math.sin(g);
    const d = [-(cA * sG + sA * sB * cG), -(sA * sG - cA * sB * cG), -cB * cG], u = [-sA * cB, cA * cB, sB], s = S.sensor; if (!s) return;
    if (!s.d) { s.d = d; s.u = u; } else { s.d = V.norm(V.add(V.mul(s.d, .86), V.mul(d, .14))); s.u = V.norm(V.add(V.mul(s.u, .86), V.mul(u, .14))); }
  }
  function sensor(ac) { if (ac) { S.sensor = {}; addEventListener('deviceorientationabsolute', yonOlay); if (!('ondeviceorientationabsolute' in window)) addEventListener('deviceorientation', yonOlay); return new Promise(r => setTimeout(() => { const ok = !!(S.sensor && S.sensor.d); if (!ok) sensor(false); r(ok); }, 1600)); } removeEventListener('deviceorientationabsolute', yonOlay); removeEventListener('deviceorientation', yonOlay); if (S.sensor && S.sensor.d) { const d = S.sensor.d; cam.gok.az = Math.atan2(d[0], d[1]); cam.gok.alt = Math.max(-.6, Math.min(1.55, Math.asin(d[2]))); } S.sensor = null; }

  { const e = A.helio('earth', Date.now()); cam.sistem.yaw = Math.atan2(e[1], e[0]) + .75; }
  function basla() { requestAnimationFrame(dongu); }
  return { ek, E2G, etiket, ekr, fovY, gEq, D, S, U, T, cam, G, basla, ciz, odak, bin, sensor, dokular, yay, sabit, boyut, hedefler: () => hedef, dun, izTazele: () => { izC.zor = true; } };
})();
