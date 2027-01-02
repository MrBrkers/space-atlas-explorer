'use strict';
/* Güneş sisteminin ötesi: katalog yükleme, fotoğraflı gökyüzü atlası, 3B evren haritası */
const Evren = (() => {
  if (!Sahne) return null;
  const { S, G, T, cam, ek, E2G, etiket, ekr, fovY, gEq } = Sahne, A = Astro, V = V3, M = M4, D = Math.PI / 180, TP = Math.PI * 2, PC = 3.261564;
  const K = { yildiz: null, yN: 0, dso: [], ad: {}, adli: [], hat: null, takim: [], gez: {}, gezN: 0, gokN: 0, is: '', hata: {}, uz: null };
  const yon3 = (ra, dec) => { const a = ra * D, d = dec * D; return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]; };
  const gal = v => [0, 1, 2].map(r => E2G[r] * v[0] + E2G[3 + r] * v[1] + E2G[6 + r] * v[2]);

  /* ---------- gömülü liste ---------- */
  function ekle(o) { o.v = yon3(o.ra, o.dec); if (o.uz) o.g = V.mul(gal(o.v), o.uz / PC); const z = OZET[o.id]; if (z) { o.ozet = z[0]; o.q = z[1]; } return o; }
  MESSIER.split('|').forEach(r => { const c = r.split(' '), dc = c[3][0] === '-' ? -1 : 1; K.dso.push(ekle({ id: 'M ' + c[0], mes: +c[0], ad: c.slice(9).join(' ') || 'Messier ' + c[0], ra: (+c[1] + c[2] / 60) * 15, dec: dc * (Math.abs(+c[3]) + c[4] / 60), tur: c[5], V: +c[6], boy: +c[7], uz: +c[8], on: c.length > 9 ? 1 : 2, q: 'Messier ' + c[0] })); });
  UNLU.split('|').forEach(r => { const c = r.split(';'), h = c[2].split(' '), d = c[3].split(' '), dc = d[0][0] === '-' ? -1 : 1; K.dso.push(ekle({ id: c[0], ad: c[1], ra: (+h[0] + h[1] / 60) * 15, dec: dc * (Math.abs(+d[0]) + d[1] / 60), tur: c[4], V: +c[5] || 0, boy: +c[6], uz: +c[7], on: 1, q: c[0] })); });
  const kimlik = new Map(K.dso.map(o => [o.id, o]));

  /* ---------- kataloglar ---------- */
  const GH = 'https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/', YIL = 60 * 24 * 400;
  /* aynı veriyi veren sunucular; çalışan ilk sıraya alınır */
  async function ayna(liste, yol, ttl, dogru, sure) {
    const an = 'ayna.' + liste[0], son = Pref.get(an, 0), sira = [...liste.slice(son), ...liste.slice(0, son)]; let h;
    for (const s of sira) try { const r = await Net.text('https://' + s + yol, ttl, dogru, sure); Pref.set(an, liste.indexOf(s)); return r.d; } catch (e) { h = e; } throw h;
  }
  const VIZ = ['vizier.idia.ac.za', 'vizier.cfa.harvard.edu', 'vizier.cds.unistra.fr'], VIZG = ['vizier.cfa.harvard.edu', 'vizier.cds.unistra.fr', 'vizier.idia.ac.za'], SIM = ['simbad.idia.ac.za', 'simbad.cfa.harvard.edu', 'simbad.cds.unistra.fr'];
  const tsv = t => { const L = t.split('\n'), i = L.findIndex(l => /^-+(\t-+)*\s*$/.test(l)); if (i < 0) return []; const R = []; for (let k = i + 1; k < L.length; k++) { if (!L[k] || L[k][0] === '#') { if (R.length) break; continue; } R.push(L[k].split('\t')); } return R; };
  const tsvVar = t => tsv(t.slice(0, 60000)).length > 0;
  const viz = (h, s, ttl) => ayna(h, '/viz-bin/asu-tsv?' + s, ttl, tsvVar);
  /* B-V -> renk */
  function renk(bv) { if (!isFinite(bv)) bv = .6; const t = Math.max(-.35, Math.min(2, bv)); return t < .4 ? [.66 + .30 * (t + .35) / .75, .78 + .18 * (t + .35) / .75, 1] : t < .8 ? [1, .97 - .05 * (t - .4) / .4, 1 - .16 * (t - .4) / .4] : [1, .92 - .30 * (t - .8) / 1.2, .84 - .48 * (t - .8) / 1.2]; }
  function yildizKur(R) {
    const n = R.length, d = new Float32Array(n * 8), u = []; const y = { ra: new Float64Array(n), dec: new Float64Array(n), V: new Float32Array(n), px: new Float32Array(n), bv: new Float32Array(n), hip: new Int32Array(n), d, n }, ix = new Map();
    for (let i = 0; i < n; i++) {
      const r = R[i], ra = +r[1], dc = +r[2], m = +r[3], p = r[4].trim() === '' ? 0 : +r[4], bv = r[5] === undefined || r[5].trim() === '' ? NaN : +r[5], v = yon3(ra, dc), c = renk(bv); y.ra[i] = ra; y.dec[i] = dc; y.V[i] = m; y.px[i] = p; y.bv[i] = bv; y.hip[i] = +r[0]; ix.set(+r[0], i); d.set([v[0], v[1], v[2], c[0], c[1], c[2], m, 0], i * 8);
      if (p > 1.6) { const g = V.mul(gal(v), 1000 / p); u.push(g[0], g[1], g[2], c[0], c[1], c[2], m + 5 * Math.log10(p) - 10, 0); }
    }
    y.ix = ix; y.buf = G.sabitTampon(d); y.uc = G.sabitTampon(new Float32Array(u)); K.yildiz = y; K.yN = n; adlar();
  }
  function adlar() {
    if (!K.yildiz) return; K.adli = []; const y = K.yildiz; for (const h in K.ad) { const a = K.ad[h], i = y.ix.get(+h); if (i === undefined || !a.name) continue; K.adli.push({ i, ad: YILDIZ_TR[a.name] || a.name, V: y.V[i], v: [y.d[i * 8], y.d[i * 8 + 1], y.d[i * 8 + 2]], g: y.px[i] > 1 ? V.mul(gal([y.d[i * 8], y.d[i * 8 + 1], y.d[i * 8 + 2]]), 1000 / y.px[i]) : null }); }
    K.adli.sort((a, b) => a.V - b.V);
  }
  function ngcKur(t) {
    const L = t.split('\n'), h = L[0].trim().split(';'), ix = Object.fromEntries(h.map((k, i) => [k, i])), yeni = [], sx = s => { const p = s.split(':'); return (s[0] === '-' ? -1 : 1) * (Math.abs(+p[0]) + p[1] / 60 + p[2] / 3600); };
    for (let i = 1; i < L.length; i++) {
      const c = L[i].split(';'); if (c.length < 20 || !c[ix.RA] || c[ix.Type] === 'Dup' || c[ix.Type] === 'NonEx') continue; const no = c[ix.Name].replace(/^(NGC|IC)0*(\d+)/, '$1 $2').replace(/^(NGC \d+|IC \d+) ?/, '$1 ').trim(), ra = sx(c[ix.RA]) * 15, dec = sx(c[ix.Dec]), mes = c[ix.M] ? +c[ix.M] : 0, boy = +c[ix.MajAx] || 0, V_ = +c[ix['V-Mag']] || (+c[ix['B-Mag']] ? +c[ix['B-Mag']] - .7 : 0), es = mes ? kimlik.get('M ' + mes) : kimlik.get(no), z = +c[ix.Redshift] || 0, ortak = (c[ix['Common names']] || '').split(',')[0].trim();
      const o = { ra, dec, takim: c[ix.Const], hub: c[ix.Hubble] || '', z, ngc: no }; if (es) { Object.assign(es, o); es.v = yon3(ra, dec); if (es.uz) es.g = V.mul(gal(es.v), es.uz / PC); if (!es.boy && boy) es.boy = boy; continue; }
      yeni.push({ id: no, ad: ortak || no, en: ortak, tur: NGCTUR[c[ix.Type]] || 'DG', V: V_, boy, on: ortak ? 3 : 4, q: ortak || no, v: yon3(ra, dec), uz: z > .003 ? z * 299792.458 / 70 * 1e6 * PC : 0, uzz: z > .003, ...o });
    }
    if (yeni.length < 5000) throw new Error('ngc'); K.dso = K.dso.filter(o => o.on < 3).concat(yeni); yeni.forEach(o => kimlik.set(o.id, o)); dsoTampon();
  }
  function dsoTampon() { const d = new Float32Array(K.dso.length * 8); K.dso.forEach((o, i) => { const c = TUR[o.tur][1], m = o.on === 1 ? 2 : o.on === 2 ? 4.5 : Math.max(6, (o.V || 14) - (o.boy > 15 ? 3 : 0)); o.m = m; d.set([o.v[0], o.v[1], o.v[2], c[0], c[1], c[2], m, (o.boy || .3) / 60 * D], i * 8); }); K.dsoB = G.sabitTampon(d); const u = K.dso.filter(o => o.g && !o.uzz), e = new Float32Array(u.length * 8); u.forEach((o, i) => { const c = TUR[o.tur][1]; e.set([o.g[0], o.g[1], o.g[2], c[0], c[1], c[2], o.on, 0], i * 8); }); K.uzakB = G.sabitTampon(e); K.uzak = u; }
  dsoTampon();
  function hatKur(l, a) {
    const P = []; l.features.forEach(f => f.geometry.coordinates.forEach(s => P.push(s.map(p => yon3(p[0], p[1]))))); K.hat = P.map(s => G.strip(s, [.62, .72, .92, .34]));
    K.takim = a.features.map(f => ({ id: f.id, ad: f.properties.tr || f.properties.name, en: f.properties.name, v: yon3(f.geometry.coordinates[0], f.geometry.coordinates[1]), r: +f.properties.rank }));
  }
  function gezKur(t) {
    const L = t.trim().split('\n'), bol = s => { const r = []; let q = false, w = ''; for (const c of s) { if (c === '"') q = !q; else if (c === ',' && !q) { r.push(w); w = ''; } else w += c; } r.push(w); return r; }; if (!/pl_name/.test(L[0])) throw new Error('gez');
    const H = {}; for (let i = 1; i < L.length; i++) { const c = bol(L[i]); if (c.length < 10) continue; const h = H[c[1]] = H[c[1]] || { ad: c[1], ra: +c[2], dec: +c[3], pc: +c[4] || 0, p: [] }; h.p.push({ ad: c[0], r: +c[5] || 0, m: +c[6] || 0, t: +c[7] || 0, T: +c[8] || 0, y: c[9] }); K.gezN++; }
    K.gez = H; const a = Object.values(H), d = new Float32Array(a.length * 8), u = []; a.forEach((h, i) => { h.v = yon3(h.ra, h.dec); d.set([...h.v, .55, .95, .62, 5, 0], i * 8); if (h.pc) { h.g = V.mul(gal(h.v), h.pc); u.push(...h.g, .55, .95, .62, 5, 0); } }); K.gezL = a; K.gezB = G.sabitTampon(d); K.gezU = G.sabitTampon(new Float32Array(u));
  }
  function gokKur(R) { const u = []; for (const r of R) { const cz = +r[2]; if (!(cz > 350)) continue; const pc = cz / 70 * 1e6, g = V.mul(gal(yon3(+r[0], +r[1])), pc), f = Math.min(1, cz / 14000); u.push(g[0], g[1], g[2], .62 + .38 * f, .80 - .22 * f, 1 - .52 * f, 3 * Math.pow(Math.abs(Math.sin(r[0] * 91)), 3), 0); } if (u.length < 8e4) throw new Error('2mrs'); K.gokB = G.sabitTampon(new Float32Array(u)); K.gokN = u.length / 8; }

  let bas = null; const bitti = () => { ek.durum && ek.durum(); };
  const ISLER = [
    ['cizgi', 'takımyıldızlar', async () => { const [l, a] = await Promise.all([Net.json(GH + 'constellations.lines.json', YIL), Net.json(GH + 'constellations.json', YIL)]); hatKur(l, a); }],
    ['ad', 'yıldız adları', async () => { K.ad = await Net.json(GH + 'starnames.json', YIL); adlar(); }],
    ['parlak', 'parlak yıldızlar', async () => { if (Pref.get('hipVar', 0)) return ISLER[5][2](); const R = tsv(await viz(VIZ, '-source=I/239/hip_main&-out=HIP,RAICRS,DEICRS,Vmag,Plx,B-V&Vmag=%3C6.6&-out.max=unlimited', YIL)); if (R.length < 5000) throw new Error('hip'); yildizKur(R); }],
    ['ngc', 'nebula ve gökadalar', async () => { ngcKur((await Net.text('https://raw.githubusercontent.com/mattiaverga/OpenNGC/master/database_files/NGC.csv', YIL)).d); }],
    ['gez', 'ötegezegenler', async () => { gezKur((await Net.text('https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+pl_name,hostname,ra,dec,sy_dist,pl_rade,pl_bmasse,pl_orbper,pl_eqt,disc_year+from+pscomppars&format=csv', 60 * 24 * 14)).d); }],
    ['hip', '118 bin yıldız', async () => { if (K.yN > 1e5) return; const R = tsv(await viz(VIZ, hipU, YIL)); if (R.length < 1e5) throw new Error('hip'); yildizKur(R); Pref.set('hipVar', 1); }],
    ['gok', '43 bin gökada', async () => { gokKur(tsv(await viz(VIZ, '-source=J/ApJS/199/26/table3&-out=RAJ2000,DEJ2000,cz&-out.max=unlimited', YIL))); }]
  ];
  const hipU = '-source=I/239/hip_main&-out=HIP,RAICRS,DEICRS,Vmag,Plx,B-V&-out.max=unlimited';
  function yukle() { if (bas) return bas; return bas = (async () => { for (const [k, ad, f] of ISLER) { if (K.hata[k] === 0) continue; K.is = ad; bitti(); try { await f(); K.hata[k] = 0; } catch (e) { K.hata[k] = 1; } } K.is = ''; bitti(); if (Object.values(K.hata).some(x => x)) setTimeout(() => { bas = null; }, 60000); })(); }

  /* ---------- gökyüzü atlası ---------- */
  cam.atlas = { ra: 83.8 * D, dec: -2 * D, fov: 58 * D, g: {} };
  const ay = { cizgi: Pref.get('ev.cizgi', true), gez: Pref.get('ev.gez', false), ngc: Pref.get('ev.ngc', true), foto: Pref.get('ev.foto', true), dalga: Pref.get('ev.dalga', 0) };
  if (!DALGA[ay.dalga]) ay.dalga = 0; let yama = [], yIs = 0, son = '', dur0 = 0, secO = null;
  const kadir = f => { const d = f / D; return d > 55 ? 6 : 6 + 3.0 * Math.log2(55 / d) * .82; };
  const goruntuURL = (ra, dec, fov, px, hips) => `https://alasky.cds.unistra.fr/hips-image-services/hips2fits?hips=${encodeURIComponent(hips || DALGA[ay.dalga].hips)}&width=${px}&height=${px}&projection=TAN&coordsys=icrs&fov=${fov.toFixed(4)}&ra=${ra.toFixed(5)}&dec=${dec.toFixed(5)}&format=jpg`;
  function fotoIste(c, fy, t) {
    if (!ay.foto) { yama = []; return; } const f = fy / D, kisa = Math.max(f, f * S.as); if (kisa > 32) { yama = yama.filter(y => y.f > 40); return; }
    const k = [c.ra.toFixed(4), c.dec.toFixed(4), c.fov.toFixed(4), ay.dalga].join(); if (k !== son) { son = k; dur0 = t; return; } if (t - dur0 < 320 || yIs) return;
    const u = yama[yama.length - 1], dalga = ay.dalga, ac = u && u.dalga === dalga ? Math.acos(Math.min(1, V.dot(u.c, bakis(c)))) / D : 99; if (u && u.dalga === dalga && u.f / kisa < 2.1 && u.f / kisa > .98 && ac < Math.max(.02, (u.f - kisa) * .55)) return;
    if (ay.hataT && t - ay.hataT < 8000) return; const F = Math.max(DALGA[dalga].enaz, kisa * 1.35), ra = ((c.ra / D) % 360 + 360) % 360, dec = c.dec / D, id = ++yIs;
    ek.durum && ek.durum(); Net.img(goruntuURL(ra, dec, F, 1024), true).then(i => { const e = [-Math.sin(c0[0]), Math.cos(c0[0]), 0], n = [-Math.sin(c0[1]) * Math.cos(c0[0]), -Math.sin(c0[1]) * Math.sin(c0[0]), Math.cos(c0[1])]; yama.push({ t: G.upload(i), c: yon3(ra, dec), e, n, s: Math.tan(F * D / 2), f: F, dalga, t0: performance.now() }); while (yama.length > 5) G.sil(yama.shift().t); }).catch(() => { ay.hataT = performance.now(); }).finally(() => { yIs = 0; ek.durum && ek.durum(); }); const c0 = [ra * D, dec * D];
  }
  const bakis = c => [Math.cos(c.dec) * Math.cos(c.ra), Math.cos(c.dec) * Math.sin(c.ra), Math.sin(c.dec)];
  const gor = {}; // son çizimin bilgisi (dokunma için)
  function atlas(ms, hedef) {
    const c = cam.atlas, dir = bakis(c), up = [-Math.sin(c.dec) * Math.cos(c.ra), -Math.sin(c.dec) * Math.sin(c.ra), Math.cos(c.dec)], fy = S.as >= 1 ? c.fov : 2 * Math.atan(Math.tan(c.fov / 2) / Math.max(.5, S.as)), t = performance.now();
    const view = M.look([0, 0, 0], dir, up), vp = M.mul(M.persp(fy, S.as, .02, 4, S.ofs), view), apx = S.H * G.dpr / 2 / Math.tan(fy / 2); Object.assign(gor, { vp, dir, fy, mod: 'atlas', ml: kadir(c.fov) });
    G.bg({ view, fov: fy, as: S.as, oy: S.ofs, gal: c.fov > 20 * D ? .95 : .95 * Math.max(.25, c.fov / (20 * D)), toG: gEq, tex: T.milky });
    fotoIste(c, fy, t); let kap = 0; for (const y of yama) { const al = Math.min(1, (t - y.t0) / 350); if (y.dalga !== ay.dalga && yama.some(z => z.dalga === ay.dalga && t - z.t0 > 350)) continue; if (V.dot(y.c, dir) < Math.cos(Math.min(1.5, (y.f + fy / D) * D * .75))) continue; G.patch(vp, y, al); if (y.f * D > c.fov * .9) kap = Math.max(kap, al); }
    if (kap && ay.foto) gor.kap = kap; else gor.kap = 0;
    if (ay.cizgi && K.hat && c.fov > 6 * D) K.hat.forEach(l => G.line(vp, l, 1, true));
    const fk = 1 - gor.kap * Math.max(0, Math.min(1, (14 * D - c.fov) / (8 * D))), ml = gor.ml;
    if (K.yildiz) G.stars(vp, K.yildiz.buf, { ml, k: 1.25, mn: 1.3, mx: 14, al: fk }); else if (ek.yedek) G.stars(vp, ek.yedek, { ml, k: 1.25, mx: 14 });
    if (ay.gez && K.gezB) G.stars(vp, K.gezB, { ml: 9, hal: 1, mn: 9, k: 0, al: .8 });
    if (ay.ngc) G.stars(vp, K.dsoB, { ml: Math.max(4.6, ml * .98 + (c.fov < 8 * D ? 3 : 0)), hal: 1, mn: 9, apx, al: .9 }); else G.stars(vp, K.dsoB, { ml: 5, hal: 1, mn: 9, apx, al: .8 });
    // etiketler
    const cs = Math.cos(Math.min(1.5, Math.hypot(fy, fy * S.as) * .55)), ic = p => p && p[0] > -40 && p[0] < S.W + 20 && p[1] > 0 && p[1] < S.H; let n = 0;
    for (const o of K.dso) { if (V.dot(o.v, dir) < cs) continue; const gorunur = o.on < 3 ? (o.on === 1 ? c.fov < 90 * D : c.fov < 45 * D) : ay.ngc && o.m < ml * .98 + (c.fov < 8 * D ? 3 : 0); if (!gorunur && o !== secO) continue; const q = ekr(vp, o.v); if (!ic(q)) continue; const r = Math.max(5, (o.boy || .3) / 60 * D * apx / G.dpr / 2); hedef.push({ x: q[0], y: q[1], r: Math.max(20, Math.min(90, r)), o: { t: 'o', o } }); if (o === secO || o.on === 1 || (o.on === 2 && c.fov < 30 * D) || (n < 40 && c.fov < 6 * D)) { n++; etiket(o.ad, q[0], q[1], 'e ' + (o === secO ? 'sec' : 'ds' + (o.on < 3 ? '' : ' az')), '', Math.min(r, 60) + 6); } }
    const am = c.fov > 50 * D ? 1.7 : c.fov > 25 * D ? 3 : 7; for (const s of K.adli) { if (s.V > am) break; if (V.dot(s.v, dir) < cs) continue; const q = ekr(vp, s.v); if (!ic(q)) continue; etiket(s.ad, q[0], q[1], 'e yld', '', 8); hedef.push({ x: q[0], y: q[1], r: 20, o: { t: 'o', o: yildizO(s.i) } }); }
    if (ay.cizgi && c.fov > 14 * D) for (const k of K.takim) { if (V.dot(k.v, dir) < cs || (k.r > 2 && c.fov > 50 * D)) continue; const q = ekr(vp, k.v); if (ic(q)) etiket(k.ad, q[0], q[1], 'e tkm', '', -20); }
    if (ay.gez && K.gezL && c.fov < 25 * D) for (const h of K.gezL) { if (V.dot(h.v, dir) < cs) continue; const q = ekr(vp, h.v); if (ic(q)) { hedef.push({ x: q[0], y: q[1], r: 16, o: { t: 'o', o: konakO(h) } }); if (c.fov < 9 * D) etiket(h.ad, q[0], q[1], 'e ds az', '', 8); } }
    if (secO && !kimlik.has(secO.id)) { const q = ekr(vp, secO.v); if (ic(q)) etiket(secO.ad, q[0], q[1], 'e sec', '', 12); } if (secO) { const q = secO.v, h = new Float32Array([q[0], q[1], q[2], 1, 1, 1, .9, 0]); isaret(vp, q); }
  }
  const isB = { b: null, n: 1 }; function isaret(vp, p) { isB.b = isB.b || G.dyn(); const gl = G.gl; gl.bindBuffer(gl.ARRAY_BUFFER, isB.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([p[0], p[1], p[2], 1, 1, 1, 0, 0]), gl.DYNAMIC_DRAW); const w = 26 + 3 * Math.sin(performance.now() / 260); G.stars(vp, isB, { ml: 9, hal: 1, k: 0, mn: w, mx: w }); }

  /* ---------- nesneler ---------- */
  function yildizO(i) { const y = K.yildiz, h = y.hip[i], a = K.ad[h] || {}, ad = a.name ? (YILDIZ_TR[a.name] || a.name) : a.desig && a.c ? `${a.desig} ${a.c}` : 'HIP ' + h, uz = y.px[i] > .5 ? 1000 / y.px[i] * PC : 0; return ekle({ id: 'HIP ' + h, ad, ra: y.ra[i], dec: y.dec[i], tur: 'YZ', V: y.V[i], bv: y.bv[i], uz, takim: a.c, boy: 0, hip: h, q: a.name || '', belirsiz: y.px[i] < 3 }); }
  function konakO(h) { return ekle({ id: h.ad, ad: h.ad, ra: h.ra, dec: h.dec, tur: 'OG', V: 0, uz: h.pc * PC, boy: 0, gez: h, q: '' }); }
  function gezBul(o) { if (o.gez) return o.gez; if (!K.gezL) return null; let b = null, e = Math.cos(.008 * D); for (const h of K.gezL) { const c = V.dot(h.v, o.v); if (c > e) { e = c; b = h; } } return b; }
  /* dokunulan yerdeki en yakın yıldız, yoksa boş nokta */
  function noktaYon(x, y) { const c = gor.vp, t = Math.tan(gor.fy / 2), v = bakisEksen(), nx = (x / S.W * 2 - 1) * t * S.as, ny = (1 - y / S.H * 2 - S.ofs) * t; return V.norm(V.add(V.add(v.d, V.mul(v.r, nx)), V.mul(v.u, ny))); }
  function bakisEksen() { const c = cam.atlas, d = bakis(c), u = [-Math.sin(c.dec) * Math.cos(c.ra), -Math.sin(c.dec) * Math.sin(c.ra), Math.cos(c.dec)]; return { d, u, r: V.cross(d, u) }; }
  function bulAtlas(x, y) {
    const p = noktaYon(x, y), esik = 20 / S.H * 2 * Math.tan(gor.fy / 2), Y = K.yildiz; if (Y) { let b = -1, e = 1 - esik * esik / 2, sk = -9; for (let i = 0; i < Y.n; i++) { if (Y.V[i] > gor.ml + .2) continue; const k = i * 8, d = p[0] * Y.d[k] + p[1] * Y.d[k + 1] + p[2] * Y.d[k + 2]; if (d > e) { const s = -Y.V[i] - Math.acos(Math.min(1, d)) / esik * 3; if (s > sk) { sk = s; b = i; } } } if (b >= 0) return { t: 'o', o: yildizO(b) }; }
    if (cam.atlas.fov > 30 * D) return null; let ra = Math.atan2(p[1], p[0]) / D; if (ra < 0) ra += 360; return { t: 'n', ra, dec: Math.asin(p[2]) / D, v: p, r: Math.min(30, Math.max(.05, cam.atlas.fov / D * 60 * .05)) };
  }
  ek.atlas = {
    ciz: atlas, bul: bulAtlas,
    sur(dx, dy) { const c = cam.atlas, k = 2 * Math.tan(gor.fy / 2) / S.H; c.ra += dx * k / Math.max(.12, Math.cos(c.dec)); c.dec = Math.max(-1.55, Math.min(1.55, c.dec + dy * k)); },
    yakin(f) { const c = cam.atlas; c.fov = Math.max(.02 * D, Math.min(100 * D, c.fov / f)); delete c.g.lf; delete c.g.fov; },
    odak(o) { secO = o; const c = cam.atlas; c.g.ra = o.ra * D; c.g.dec = o.dec * D; const b = o.boy ? o.boy / 60 * 2.4 : o.tur === 'YZ' || o.tur === 'OG' ? 12 : 1; c.g.fov = Math.max(.05, Math.min(40, b)) * D; if (!o.boy && c.fov < c.g.fov) delete c.g.fov; }
  };

  /* ---------- Gökyüzüm için gerçek katalog ---------- */
  ek.gokYildiz = (vp, c, fy, ust, ms, hedef) => {
    if (!K.yildiz) return false; const X = A.precess([1, 0, 0], ms), Y = A.precess([0, 1, 0], ms), Z = A.precess([0, 0, 1], ms), P = M.mul(vp, new Float32Array([...X.map(x => x * 50), 0, ...Y.map(x => x * 50), 0, ...Z.map(x => x * 50), 0, 0, 0, 0, 1])), U = [V.dot(X, ust), V.dot(Y, ust), V.dot(Z, ust)];
    if (K.hat && ay.cizgi) K.hat.forEach(l => G.line(P, l, .9, true)); const ml = Math.min(6.4, kadir(c.fov)); G.stars(P, K.yildiz.buf, { ml, k: 1.35, mx: 14, ust: U }); G.stars(P, K.dsoB, { ml: 4.6, hal: 1, mn: 8, al: .6, ust: U, apx: S.H * G.dpr / 2 / Math.tan(fy / 2) });
    const gst = (v, ad, cls, dx) => { if (V.dot(v, U) < 0) return null; const q = ekr(P, v); if (!q || q[0] < -30 || q[0] > S.W || q[1] < 0 || q[1] > S.H) return null; etiket(ad, q[0], q[1], cls, '', dx); return q; }, am = c.fov < 50 * D ? 2.6 : 1.3;
    for (const s of K.adli) { if (s.V > am) break; const q = gst(s.v, s.ad, 'e yld', 8); if (q) hedef.push({ x: q[0], y: q[1], r: 18, o: { t: 'o', o: yildizO(s.i) } }); } for (const k of K.takim) if (k.r < 3 && ay.cizgi) gst(k.v, k.ad, 'e tkm', -20);
    for (const o of K.dso) { if (o.on > 1 || !o.V || o.V > (c.fov < 45 * D ? 9 : 5)) continue; const q = gst(o.v, o.ad, 'e ds az', 9); if (q) hedef.push({ x: q[0], y: q[1], r: 18, o: { t: 'o', o } }); } return true;
  };

  /* ---------- 3B evren (parsek, gökada ekseni: x merkeze, z kuzeye) ---------- */
  cam.evren = { yaw: 2.5, pit: .5, ld: 1.75, g: {} }; const GM = [8178, 0, -20]; let tg = [0, 0, 0], halka = {};
  function samanyolu() {
    let t = 777; const R = () => (t = (t * 16807) % 2147483647) / 2147483647, N = () => (R() + R() + R() + R() - 2) * .87, n = 24000, d = new Float32Array(n * 8);
    for (let i = 0; i < n; i++) { let x, y, z, c, s = R(); if (s < .20) { const r = 700 + 1500 * Math.abs(N()), a = R() * TP; x = r * Math.cos(a) * 1.5 + N() * 300; y = r * Math.sin(a) * .62; const b = -.47, q = x * Math.cos(b) - y * Math.sin(b); y = x * Math.sin(b) + y * Math.cos(b); x = q; z = N() * 700 * Math.exp(-r / 3500); c = [1, .80 + .1 * R(), .55 + .15 * R()]; } else { const r = 2600 - 5200 * Math.log(1 - R() * .945), kol = s < .86 ? Math.floor(R() * 4) * Math.PI / 2 : -1, a = kol < 0 ? R() * TP : kol + Math.log(r / 2600) / Math.tan(12.8 * D) + N() * .30 + 2.0, u = Math.min(r, 17500); x = u * Math.cos(-a); y = u * Math.sin(-a); z = N() * (120 + u * .012); const p = R(); c = kol >= 0 && p < .07 ? [1, .42, .52] : kol >= 0 ? [.66 + .2 * p, .78 + .12 * p, 1] : [1, .90, .76]; } d.set([GM[0] - x, y, z + GM[2], c[0], c[1], c[2], 2.6 * R(), 0], i * 8); }
    return G.sabitTampon(d);
  }
  let myB = null; const yum = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const uzAd = ly => ly < 1e4 ? new Intl.NumberFormat('tr-TR', { maximumFractionDigits: ly < 100 ? 1 : 0 }).format(ly) + ' ışık yılı' : ly < 1e6 ? new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(Math.round(ly / 100) / 10) + ' bin ışık yılı' : ly < 1e9 ? new Intl.NumberFormat('tr-TR', { maximumFractionDigits: ly < 1e8 ? 1 : 0 }).format(ly / 1e6) + ' milyon ışık yılı' : new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(ly / 1e9) + ' milyar ışık yılı';
  function evren(ms, hedef) {
    const c = cam.evren, d = Math.pow(10, c.ld), hd = secO && secO.g ? secO.g : V.mul(GM, yum(3.7, 4.35, c.ld) * (1 - yum(5.4, 6.2, c.ld))); const f = V.len(V.sub(hd, tg)) < d * .002 ? 1 : .11; tg = V.add(tg, V.mul(V.sub(hd, tg), f));
    const eye = V.add(tg, V.mul([Math.cos(c.pit) * Math.cos(c.yaw), Math.cos(c.pit) * Math.sin(c.yaw), Math.sin(c.pit)], d)), fy = fovY(40 * D), view = M.look(eye, tg, [0, 0, 1]), vp = M.mul(M.persp(fy, S.as, d * .004, d * 4000, S.ofs), view), poz = 5 * Math.log10(Math.max(d, 8) / 10); Object.assign(gor, { vp, fy, mod: 'evren', eye, poz, d });
    if (c.ld < 3.4) G.bg({ view, fov: fy, as: S.as, oy: S.ofs, gal: .38 * (1 - yum(2.4, 3.3, c.ld)), toG: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), tex: T.milky });
    // uzaklık halkaları
    for (let e = 1; e <= 10; e++) { const r = Math.pow(10, e) / PC, o = r / d; if (o < .10 || o > 1.5) continue; halka[e] = halka[e] || G.strip(Array.from({ length: 97 }, (_, i) => [r * Math.cos(i / 96 * TP), r * Math.sin(i / 96 * TP), 0]), [.72, .94, .76, .26]); G.line(vp, halka[e], 1, true); const a = c.yaw + .95, q = ekr(vp, [r * Math.cos(a), r * Math.sin(a), 0]); if (q) etiket(uzAd(Math.pow(10, e)), q[0], q[1], 'e olc', '', 4); }
    const am = yum(2.9, 3.8, c.ld) * (1 - yum(5.6, 6.5, c.ld)); if (am > .01) { myB = myB || samanyolu(); G.stars(vp, myB, { ml: 4.5, k: .55, mn: 1, mx: 3.4, al: am * .62 * (1 - .65 * yum(4.7, 5.7, c.ld)) }); }
    const ag = yum(5.6, 7, c.ld); if (K.gokB && ag > .01) G.stars(vp, K.gokB, { ml: 4.6, k: .5, mn: 1.1, mx: 3.4, al: ag * .85 });
    const ya = 1 - yum(3.1, 3.9, c.ld); if (K.yildiz && ya > .01) G.stars(vp, K.yildiz.uc, { ml: 6.6, uc: 1, eye, poz, k: 1.25, mn: 1.2, mx: 13, al: ya });
    if (ay.gez && K.gezU && c.ld < 4) G.stars(vp, K.gezU, { ml: 9, hal: 1, mn: 8, k: 0, al: .75 });
    G.stars(vp, K.uzakB, { ml: 7, k: .6, mn: 5, mx: 9, al: .95 });
    const sn = ekr(vp, [0, 0, 0]); if (sn && c.ld < 5.3) { etiket('Güneş', sn[0], sn[1], 'e dunya', '', 9); isB.b = isB.b || G.dyn(); const gl = G.gl; gl.bindBuffer(gl.ARRAY_BUFFER, isB.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, 1, .85, .45, 0, 0]), gl.DYNAMIC_DRAW); G.stars(vp, isB, { ml: 9, k: 0, mn: 11, mx: 11 }); }
    if (c.ld > 5) { const q = ekr(vp, [0, 0, 0]); if (q) etiket('Samanyolu', q[0], q[1], 'e dunya', '', 9); } else if (am > .5) { const q = ekr(vp, GM); if (q) etiket('Samanyolu merkezi', q[0], q[1], 'e ds', '', 9); }
    const ic = q => q && q[0] > -30 && q[0] < S.W && q[1] > 0 && q[1] < S.H; for (const o of K.uzak) { const r = V.len(V.sub(o.g, tg)); if (o !== secO && (r > d * 2.2 || V.len(o.g) < d * .035 || o.id === 'Sgr A*' && am > .5)) continue; const q = ekr(vp, o.g); if (!ic(q)) continue; hedef.push({ x: q[0], y: q[1], r: 20, o: { t: 'o', o } }); if (o.on === 1 || o === secO || (r < d * .8 && !(am > .5 && /^(Messier|NGC|IC) /.test(o.ad)))) etiket(o.ad, q[0], q[1], 'e ' + (o === secO ? 'sec' : 'ds' + (o.on === 1 ? '' : ' az')), '', 9); }
    if (ya > .4) { let n = 0; for (const s of K.adli) { if (n > 70) break; if (!s.g) continue; const r = V.len(V.sub(s.g, tg)); if (r > d * .95 || V.len(s.g) < d * .03) continue; const q = ekr(vp, s.g); if (!ic(q)) continue; n++; etiket(s.ad, q[0], q[1], 'e yld', '', 8); hedef.push({ x: q[0], y: q[1], r: 18, o: { t: 'o', o: yildizO(s.i) } }); } }
    if (ay.gez && K.gezL && c.ld < 3) { let n = 0; for (const h of K.gezL) { if (!h.g || V.len(V.sub(h.g, tg)) > d * .7) continue; const q = ekr(vp, h.g); if (!ic(q)) continue; hedef.push({ x: q[0], y: q[1], r: 16, o: { t: 'o', o: konakO(h) } }); if (n++ < 25) etiket(h.ad, q[0], q[1], 'e ds az', '', 8); } }
    if (secO && secO.g) { const q = ekr(vp, secO.g); if (ic(q)) { if (!K.uzak.includes(secO)) etiket(secO.ad, q[0], q[1], 'e sec', '', 12); isaret(vp, secO.g); } }
  }
  function bulEvren(x, y) { // görünen en yakın yıldız
    const Y = K.yildiz; if (!Y || cam.evren.ld > 3.6) return null; let b = -1, e = 18; for (let i = 0; i < Y.n; i++) { const p = Y.px[i]; if (p <= 1.6) continue; const k = i * 8, r = 1000 / p, g = gal([Y.d[k], Y.d[k + 1], Y.d[k + 2]]), w = [g[0] * r, g[1] * r, g[2] * r], m = Y.V[i] + 5 * Math.log10(p) - 10 + 5 * Math.log10(Math.max(.001, V.len(V.sub(w, gor.eye)))) - 5 - gor.poz; if (m > 6.4) continue; const q = ekr(gor.vp, w); if (!q) continue; const h = Math.hypot(q[0] - x, q[1] - y); if (h < e) { e = h; b = i; } } return b < 0 ? null : { t: 'o', o: yildizO(b) };
  }
  ek.evren = {
    ciz: evren, bul: bulEvren,
    sur(dx, dy) { const c = cam.evren; c.yaw -= dx * .006; c.pit = Math.max(-1.5, Math.min(1.5, c.pit + dy * .0055)); },
    yakin(f) { const c = cam.evren; c.ld = Math.max(-.3, Math.min(9.1, c.ld - Math.log10(f) * (c.ld > 3 ? 1.5 : 1.2))); delete c.g.ld; },
    odak(o) { secO = o; if (!o.g) return; const r = V.len(o.g); cam.evren.g.ld = Math.log10(Math.max(6, r * (o.tur === 'YZ' || o.tur === 'OG' ? 1.1 : 1.35))); }
  };
  { const d = new Float32Array(STARS.length * 8); STARS.forEach((s, i) => { const v = yon3(s[1] * 15, s[2]); d.set([...v, .92, .95, 1, s[3], 0], i * 8); }); ek.yedek = G.sabitTampon(d); }

  /* ---------- çevrimiçi sorgular ---------- */
  /* üç SIMBAD sunucusu da susarsa beş dakika boyunca yeniden bekletme */
  let simYok = 0; const simAyna = (...a) => Date.now() - simYok < 3e5 ? Promise.reject(new Error('SIMBAD kapalı')) : ayna(SIM, ...a).catch(e => { simYok = Date.now(); throw e; });
  const simbad = q => simAyna('/simbad/sim-tap/sync?request=doQuery&lang=adql&format=tsv&query=' + encodeURIComponent(q), 60 * 24 * 30, t => t.includes('\t') && !/<html|<VOTABLE/i.test(t.slice(0, 400)), 10000);
  const ALAN = 'main_id,ra,dec,otype,sp_type,plx_value,rvz_redshift,galdim_majaxis,nbref,V';
  function simO(t) { return t.trim().split('\n').slice(1).map(l => { const c = l.split('\t').map(x => x.replace(/^"|"$/g, '').trim()), z = +c[6] || 0, p = +c[5] || 0; return ekle({ id: c[0].replace(/\s+/g, ' '), ad: c[0].replace(/^NAME /, '').replace(/\s+/g, ' '), ra: +c[1], dec: +c[2], ot: c[3], tur: simTur(c[3]), tay: c[4], uz: p > .3 ? 1000 / p * PC : z > .003 ? z * 299792.458 / 70 * 1e6 * PC : 0, uzz: !(p > .3) && z > .003, z, boy: +c[7] || 0, yay: +c[8] || 0, V: +c[9] || 0, q: '', sim: 1 }); }).filter(o => isFinite(o.ra) && isFinite(o.dec)); }
  function simTur(o) { if (/^(HII|RNe|GNe|MoC|Cld|ISM|SFR|cor|HH)$/.test(o)) return 'NB'; if (o === 'PN') return 'PN'; if (o === 'SNR') return 'SK'; if (o === 'DNe') return 'KB'; if (o === 'OpC' || o === 'Cl*') return 'AK'; if (o === 'GlC') return 'KK'; if (/^(ClG|GrG|SCG)$/.test(o)) return 'GK'; if (o === 'QSO' || /^Bl/.test(o)) return 'KZ'; if (o === 'BH') return 'KD'; if (/^(G|GiG|GiC|GiP|BiC|IG|PaG|EmG|SBG|H2G|LSB|rG|AGN|Sy|LIN|bCG)/.test(o)) return 'GX'; if (/\*/.test(o) || /^(Psr|HXB|LXB|XB|Y\*O)/.test(o)) return 'YZ'; return 'DG'; }
  const bolge = (ra, dec, r, n) => simbad(`SELECT TOP ${n || 14} ${ALAN} FROM basic LEFT JOIN allfluxes ON oid=oidref WHERE CONTAINS(POINT('ICRS',ra,dec),CIRCLE('ICRS',${ra.toFixed(5)},${dec.toFixed(5)},${(r / 60).toFixed(5)}))=1 ORDER BY nbref DESC`).then(simO);
  const gaia = (ra, dec, r) => viz(VIZG, `-source=I/355/gaiadr3&-c=${ra.toFixed(5)}${encodeURIComponent((dec < 0 ? '' : '+') + dec.toFixed(5))}&-c.rm=${Math.min(3, r).toFixed(3)}&-out=Source,RA_ICRS,DE_ICRS,Gmag,BP-RP,Plx,Teff&-out.max=40&Gmag=%3C21`, 60 * 24 * 30).then(t => tsv(t).map(c => { const p = +c[5] || 0; return ekle({ id: 'Gaia DR3 ' + c[0].trim(), ad: 'Gaia ' + c[0].trim().slice(-6), ra: +c[1], dec: +c[2], tur: 'YZ', V: +c[3], bv: c[4].trim() ? +c[4] * .85 : NaN, sic: +c[6] || 0, uz: p > .15 ? 1000 / p * PC : 0, belirsiz: p < 1, boy: 0, q: '', gaia: 1 }); }).sort((a, b) => a.V - b.V));
  /* isimden bul: SIMBAD her yazılışı tanır; o yanıt vermezse NASA/IPAC NED (ağırlıkla gökadalar) */
  async function nedBul(ad) {
    const j = await Net.json('https://ned.ipac.caltech.edu/srs/ObjectLookup?name=' + encodeURIComponent(ad), 60 * 24 * 30), p = j.Preferred, k = p && p.Position; if (!k || !isFinite(k.RA) || !isFinite(k.Dec)) return null;
    const ot = (p.ObjType && p.ObjType.Value || '').trim(), tur = { G: 'GX', GClstr: 'GK', GGroup: 'GK', GPair: 'GX', GTrpl: 'GX', QSO: 'KZ', '*': 'YZ', '**': 'YZ', SNR: 'SK', PN: 'PN', HII: 'NB', Neb: 'NB', RfN: 'NB', '*Cl': 'AK' }[ot.replace(/^!/, '')] || 'DG', z = p.Redshift && +p.Redshift.Value || 0;
    return ekle({ id: p.Name, ad: p.Name.replace(/^MESSIER /i, 'M '), ra: +k.RA, dec: +k.Dec, ot: '', tur, tay: '', uz: z > .003 ? z * 299792.458 / 70 * 1e6 * PC : 0, uzz: z > .003, z: Math.max(0, z), boy: 0, V: 0, q: '', sim: 1, ned: 1 });
  }
  async function adBul(ad) {
    if (WEB) return simBul(ad); /* NED tarayıcıdan okumaya izin vermiyor */ const ned = nedBul(ad).catch(() => null), sim = simBul(ad), once = await Promise.race([sim.catch(() => undefined), new Promise(r => setTimeout(r, 6000))]);
    return once || await ned || sim;
  }
  async function simBul(ad) {
    const t = await simAyna('/simbad/sim-id?output.format=ASCII&Ident=' + encodeURIComponent(ad), 60 * 24 * 30, t => /Object |not found|Identifier/i.test(t) && !/<html/i.test(t.slice(0, 300)), 10000); const m = t.match(/Object\s+(.+?)\s+---\s+(\S+)\s+---/), k = t.match(/Coordinates\(ICRS[^)]*\):\s*(\d+)\s+(\d+)\s+([\d.]+)?\s*([+-]\d+)\s+(\d+)\s*([\d.]+)?/); if (!m || !k) return null;
    const p = t.match(/Parallax \(mas\):\s*([\d.]+)/), z = t.match(/z\(\w+\)\s*([\d.]+)/), v = t.match(/Flux V\s*:\s*(-?[\d.]+)/), b = t.match(/Angular size:\s*([\d.]+)/), sp = t.match(/Spectral type:\s*(\S+)/), pl = p ? +p[1] : 0, zz = z ? +z[1] : 0;
    return ekle({ id: m[1].replace(/\s+/g, ' '), ad: m[1].replace(/^NAME /, '').replace(/\s+/g, ' '), ra: (+k[1] + k[2] / 60 + (k[3] || 0) / 3600) * 15, dec: (k[4][0] === '-' ? -1 : 1) * (Math.abs(+k[4]) + k[5] / 60 + (k[6] || 0) / 3600), ot: m[2], tur: simTur(m[2]), tay: sp && sp[1] !== '~' ? sp[1] : '', uz: pl > .3 ? 1000 / pl * PC : zz > .003 ? zz * 299792.458 / 70 * 1e6 * PC : 0, uzz: !(pl > .3) && zz > .003, z: zz, boy: b ? +b[1] : 0, V: v ? +v[1] : 0, q: '', sim: 1 });
  }
  return { K, ay, yukle, bolge, gaia, adBul, gezBul, goruntuURL, kimlik, uzAd, yildizO, konakO, yama: () => yama, mesgul: () => yIs, sec: o => { secO = o; }, tsv, simO };
})();
