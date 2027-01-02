'use strict';
(() => {
const $ = i => document.getElementById(i), D = Math.PI / 180, A = Astro, esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
if (!Sahne) { document.body.innerHTML = '<p style="padding:60px 24px">' + (WEB ? 'Bu tarayıcıda 3B çizim (WebGL) açılamadı. Güncel bir Chrome, Edge, Firefox veya Safari ile dene.' : 'Bu cihazda 3B çizim (WebGL) açılamadı. Android System WebView’ı Play Store’dan güncelleyip tekrar dene.') + '</p>'; return; }
const X = '<button class="yuv" data-x aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
const S = Sahne.S, U = Sahne.U, C = Sahne.cam;
const fmt = (n, k) => n.toLocaleString('tr-TR', { maximumFractionDigits: k || 0, minimumFractionDigits: k || 0 });
const YONAD = ['kuzey', 'kuzeydoğu', 'doğu', 'güneydoğu', 'güney', 'güneybatı', 'batı', 'kuzeybatı'], yon = az => YONAD[Math.round(az / (45 * D)) % 8];
const sa = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }), gunAd = t => { const a = new Date(t), b = new Date(); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); const d = Math.round((a - b) / 864e5); return d === 0 ? 'bugün' : d === 1 ? 'yarın' : new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); };
const enBoy = (la, lo) => `${fmt(Math.abs(la), 1)}° ${la < 0 ? 'G' : 'K'}, ${fmt(Math.abs(lo), 1)}° ${lo < 0 ? 'B' : 'D'}`;

/* ---------- gözlem yeri ---------- */
{ const y = Pref.get('yer', null); const L = Object.entries(SEHIR); let e = null;
  if (y && isFinite(y.lat)) { e = L.find(x => x[0] === y.ad) || L.find(x => x[1][0] === y.lat && x[1][1] === y.lon); S.obs = { ad: e ? e[0] : 'Konumum', lat: y.lat, lon: y.lon }; }   // şehir adı öteki dilde kayıtlı olabilir
  else { let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g, ' '); } catch (_) { } e = L.find(x => x[0] === z) || L[0]; S.obs = { ad: e[0], lat: e[1][0], lon: e[1][1] }; } }

/* ---------- uydu verisi ---------- */
const CT = 'https://celestrak.org/NORAD/elements/gp.php?', katlar = Object.fromEntries(CATS.map(c => [c.id, c]));
{ const k = Pref.get('kat', null); if (k) CATS.forEach(c => { if (c.id in k) c.on = k[c.id]; }); }
function csv(t) {
  const L = t.trim().split(/\r?\n/), h = L[0].split(','); if (!h.includes('MEAN_MOTION')) throw new Error('biçim');
  const ix = Object.fromEntries(h.map((k, i) => [k, i])), R = [];
  for (let i = 1; i < L.length; i++) {
    const c = L[i].split(','), f = k => parseFloat(c[ix[k]]); if (c.length < h.length) continue;
    const ep = Date.parse(c[ix.EPOCH].replace(/(\.\d{3})\d*/, '$1') + 'Z'); if (!isFinite(ep) || !(f('MEAN_MOTION') > 0)) continue;
    R.push({ ad: c[ix.OBJECT_NAME], kod: c[ix.OBJECT_ID], id: +c[ix.NORAD_CAT_ID], ep, kat: c[ix.CAT], el: { jd: A.jd(ep), no: f('MEAN_MOTION'), e: f('ECCENTRICITY'), i: f('INCLINATION'), node: f('RA_OF_ASC_NODE'), argp: f('ARG_OF_PERICENTER'), m: f('MEAN_ANOMALY'), bstar: f('BSTAR') || 0 } });
  }
  return R;
}
const veri = {}; let yedekMi = false;   // kategori -> kayıtlar
function kur(r, kat) { const o = { ...r, kat, bilgi: SATS[r.id], per: 1440 / r.el.no, p: [0, 0, 0], v: [0, 0, 0], ok: false, t: 0 }; if (o.bilgi) o.uzun = o.bilgi.ad; return o; }
function birlestir() {
  const m = new Map(), kenet = {};
  for (const c of CATS) { if (!c.on || !veri[c.id]) continue; for (const r of veri[c.id].r) if (!m.has(r.id)) m.set(r.id, kur(r, c)); }
  // istasyona kenetli modül ve araçlar aynı yörüngede: haritada tek nokta, bilgide liste
  for (const a of [25544, 48274]) { const s = m.get(a); if (!s) continue; kenet[a] = []; for (const u of [...m.values()]) if (u.id !== a && u.kat.id === 'ist' && Math.abs(u.el.no - s.el.no) < 6e-4 && Math.abs(u.el.i - s.el.i) < .01 && Math.abs(u.el.node + (u.ep - s.ep) / 864e5 * 5 - s.el.node) < 3.2) { const x = [0, 0, 0, 0, 0, 0], y = [0, 0, 0, 0, 0, 0], t = Date.now(); if (Sahne.yay(u, t, x) && Sahne.yay(s, t, y) && Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 60) { kenet[a].push(u.ad); m.delete(u.id); } } s.kenet = kenet[a]; }
  const sec = S.sec && S.sec.t === 'u' ? S.sec.u : null; U.harita = m; U.liste = [...m.values()]; U.imlec = 0;
  U.derin = katlar.tel.on ? DERIN.filter(d => d.kon) : [];
  if (sec && !sec.derin) { const n = m.get(sec.id); if (n) { S.sec.u = n; Sahne.izTazele(); } else sec_(null); }
  if (S.binis && m.get(S.binis.id)) { const n = m.get(S.binis.id), o = S.binis; n.p = o.p; n.v = o.v; n.x = o.x; n.y = o.y; n.z = o.z; n.ok = o.ok; n.t = o.t; S.binis = n; }
  durum(); if (sekme === 'uydu') serit();
}
async function katYukle(c) {
  if (c.yuk) return; c.yuk = true; durum(); const R = []; let t = Infinity, h = 0, eski = false;
  for (const q of c.src) try { const x = await Net.text(CT + q + '&FORMAT=csv', 180); R.push(...csv(x.d)); t = Math.min(t, x.t); eski = eski || x.eski; } catch (e) { h++; }
  if (c.id === 'tel' && R.length) { const var_ = new Set(R.map(r => r.id)); for (const id of TELESKOP_ID) if (!var_.has(id)) try { R.push(...csv((await Net.text(CT + 'CATNR=' + id + '&FORMAT=csv', 720)).d)); } catch (e) { } }
  c.yuk = false; if (R.length) { veri[c.id] = { r: R, t }; c.hata = eski || h > 0; } else c.hata = true;
  if (!veri[c.id]) { const y = csv(YEDEK).filter(r => r.kat === c.id); if (y.length) { veri[c.id] = { r: y, t: 0 }; } }
  birlestir();
}
async function derinYukle() {
  const g = x => new Date(Date.now() + x * 864e5).toISOString().slice(0, 10);
  for (const d of DERIN) try {
    d.derin = true; d.kat = katlar.tel; d.bilgi = { ad: d.ad, kisa: d.kisa, ozet: d.ozet, wiki: d.wiki, q: d.q }; d.uzun = d.ad; d.p = [0, 0, 0]; d.v = [0, 0, 0]; d.per = 0;
    const u = `https://ssd.jpl.nasa.gov/api/horizons.api?format=text&COMMAND='${d.cmd}'&OBJ_DATA='NO'&MAKE_EPHEM='YES'&EPHEM_TYPE='VECTORS'&CENTER='500@399'&START_TIME='${g(-1)}'&STOP_TIME='${g(4)}'&STEP_SIZE='1d'&VEC_TABLE='1'&REF_PLANE='FRAME'&CSV_FORMAT='YES'`;
    const t = (await Net.text(u, 60 * 20)).d, b = t.split('$$SOE')[1]; if (!b) throw new Error('horizons');
    d.kon = b.split('$$EOE')[0].trim().split('\n').map(l => { const c = l.split(','); return [(+c[0] - 2440587.5) * 864e5, +c[2], +c[3], +c[4]]; }).filter(k => k.every(isFinite)); if (d.kon.length < 2) d.kon = null; else birlestir();
  } catch (e) { }
}
let yuklendi = false;
function uyduBasla() { if (yuklendi) return; yuklendi = true; for (const c of CATS) if (c.on && !veri[c.id]) { const y = csv(YEDEK).filter(r => r.kat === c.id); if (y.length) veri[c.id] = { r: y, t: 0 }; } birlestir(); (async () => { for (const c of CATS) if (c.on) await katYukle(c); derinYukle(); })(); Sahne.dokular(); }
setInterval(() => { if (yuklendi && !document.hidden) { for (const c of CATS) if (c.on && veri[c.id] && Date.now() - veri[c.id].t > 185 * 60000) katYukle(c); if (S.bulut) Sahne.dokular(); } }, 20 * 60000);
function durum() {
  const e = $('durum'); if (sekme === 'evren') { e.textContent = evDurum(); return; } if (sekme !== 'uydu') { e.textContent = sekme === 'gez' && S.mod === 'sistem' ? 'Yönler gerçek, uzaklık ve boyutlar sıkıştırılmış.' : ''; return; }
  const ac = CATS.filter(c => c.on), yk = ac.filter(c => c.yuk), ye = ac.some(c => veri[c.id] && !veri[c.id].t), t = Math.min(...ac.filter(c => veri[c.id] && veri[c.id].t).map(c => veri[c.id].t), Infinity);
  if (yk.length) e.textContent = `Yörünge verisi alınıyor: ${yk[0].ad.toLocaleLowerCase('tr')}…`; else if (ye) e.textContent = 'CelesTrak’a ulaşılamadı. Kayıtlı yörüngeler gösteriliyor, konumlar kayabilir.';
  else if (ac.some(c => c.hata)) e.textContent = 'Bazı katmanlar yenilenemedi, son kayıtlı veri kullanılıyor.'; else e.textContent = U.liste.length ? `${fmt(U.liste.length + U.derin.length)} uydu, yörünge verisi ${isFinite(t) ? sa(t) : '—'}` : '';
}

/* ---------- yaprak (alt panel) ---------- */
const yp = $('yaprak'), ic = $('ic'); let ypY = 0, ypDurum = 0, canliAlan = null;   // 0 kapalı, 1 yarım, 2 tam
const GENIS = matchMedia('(min-width:900px)');
const ypH = () => yp.offsetHeight, yarim = () => Math.min(ypH() - 40, Math.round(innerHeight * .44));
function ypAyar(d) { if (GENIS.matches) { ypDurum = d ? 2 : 0; ypY = 0; yp.style.transform = ''; document.body.classList.toggle('yp', d > 0); S.ofsH = 0; ic.style.overflowY = 'auto'; if (d) ic.scrollTop = ic.scrollTop; else canliAlan = null; Sahne.boyut(); return; } ypDurum = d; const h = ypH(), g = d === 0 ? 0 : d === 1 ? yarim() : h; ypY = d === 0 ? h * 1.1 : h - g; yp.style.transform = `translateY(${ypY}px)`; document.body.classList.toggle('yp', d > 0); S.ofsH = d === 0 ? 0 : Math.min(.46, yarim() / innerHeight); if (d < 2) ic.scrollTop = 0; ic.style.overflowY = d === 2 ? 'auto' : 'hidden'; if (d === 0) canliAlan = null; }
{ let b = null; const bas = e => { if (GENIS.matches || e.target.closest('button,a,.gal,input,select')) return; if (ypDurum === 2 && ic.contains(e.target) && ic.scrollTop > 0) return; b = { y: e.clientY, x: e.clientX, y0: ypY, t: e.timeStamp, ok: false, id: e.pointerId }; };
  const git = e => { if (!b) return; const d = e.clientY - b.y; if (!b.ok) { if (Math.abs(d) < 7 && Math.abs(e.clientX - b.x) < 7) return; if (Math.abs(e.clientX - b.x) > Math.abs(d) || (ypDurum === 2 && d < 0 && !$('tut').contains(e.target))) { b = null; return; } b.ok = true; yp.classList.add('cek'); try { yp.setPointerCapture(b.id); } catch (_) { } } ypY = Math.max(0, b.y0 + d); yp.style.transform = `translateY(${ypY}px)`; };
  const son = e => { if (!b) return; const o = b; b = null; yp.classList.remove('cek'); if (!o.ok) return; const h = ypH(), v = (e.clientY - o.y) / Math.max(1, e.timeStamp - o.t), acik = h - ypY, y = yarim(); let d = acik > (h + y) / 2 ? 2 : acik > y * .55 ? 1 : 0; if (v < -.45) d = Math.min(2, ypDurum + 1); if (v > .45) d = ypDurum === 2 && acik > y * .8 ? 1 : 0; if (d === 0) sec_(null); else ypAyar(d); };
  yp.addEventListener('pointerdown', bas); yp.addEventListener('pointermove', git); yp.addEventListener('pointerup', son); yp.addEventListener('pointercancel', son); }
$('tut').onclick = () => ypAyar(ypDurum === 2 ? 1 : 2);
const baslik = (a, b) => `<div class="bas"><div><h2>${esc(a)}</h2><p>${esc(b)}</p></div><button class="yuv" data-kapa aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`;
const liste = r => '<dl>' + r.map(([k, v, id]) => `<div><dt>${esc(k)}</dt><dd${id ? ` data-c="${id}"` : ''}>${esc(v)}</dd></div>`).join('') + '</dl>';
const yaz = (k, v) => { const e = ic.querySelector(`[data-c="${k}"]`); if (e && e.textContent !== v) e.textContent = v; };

/* ---------- fotoğraflar (NASA Görüntü Kütüphanesi) ---------- */
const FAPI = 'https://images-api.nasa.gov/search?media_type=image&page_size=30&q=', KOTU = /artist|concept|illustrat|graph|\bmap|diagram|3-?d\b|stereo|neutron|\bgif\b|movie|spectr|magnet|poster|render|plan(s|ning)? for|results|topograph/i;
const FURL = (id, b) => `https://images-assets.nasa.gov/image/${encodeURIComponent(id)}/${encodeURIComponent(id)}~${b}.jpg`;
async function foto(kutu, f, ad) {
  const L = (f.ids || []).map(id => ({ id, ad, k: 'NASA/JPL', kucuk: FURL(id, 'thumb'), buyuk: [FURL(id, 'medium'), FURL(id, 'orig'), FURL(id, 'thumb')] }));
  const ciz = () => { if (!kutu.isConnected) return; kutu.innerHTML = L.length ? L.map((x, i) => `<button data-i="${i}"><img loading="lazy" alt="${esc(x.ad)}" src="${esc(x.kucuk)}"><span>${esc(x.ad)}</span></button>`).join('') : '<p class="not">Fotoğraflar için internet bağlantısı gerekiyor.</p>'; kutu.querySelectorAll('img').forEach(i => i.onerror = () => { i.closest('button').remove(); if (!kutu.querySelector('button')) kutu.innerHTML = '<p class="not">Fotoğraflar yüklenemedi. İnternet bağlantını kontrol et.</p>'; }); };
  if (L.length) ciz(); kutu.onclick = e => { const b = e.target.closest('button'); if (b) buyut(L, +b.dataset.i); };
  for (const q of [f.q, f.q2].filter(Boolean)) try {
    const j = await Net.json(FAPI + encodeURIComponent(q) + (f.c ? '&center=' + f.c : ''), 60 * 24 * 7);
    for (const it of (j.collection && j.collection.items) || []) {
      const d = it.data && it.data[0]; if (!d || !it.links) continue; const im = it.links.filter(l => (l.render === 'image' || /\.(jpe?g|png)$/i.test(l.href)) && !/\.tif/i.test(l.href)), t = im.find(l => /~thumb|preview/.test(l.href + l.rel)) || im[0]; if (!t) continue;
      const s = im.filter(l => l.width).sort((a, b) => a.width - b.width), b = s.find(l => l.width >= 1000 && l.width <= 4000) || s.filter(l => l.width <= 4000).pop(), v = L.find(x => x.id === d.nasa_id), bu = [b && b.href, FURL(d.nasa_id, 'medium'), t.href].filter(Boolean).map(u => u.replace(/^http:/, 'https:')), ac = (d.description || '').replace(/<[^>]+>/g, '').slice(0, 420), yil = (d.date_created || '').slice(0, 4);
      if (v) { v.ad = d.title; v.ac = ac; v.yil = yil; continue; } if (KOTU.test(d.title) || L.length > 17) continue; L.push({ id: d.nasa_id, ad: d.title, k: 'NASA' + (d.center && d.center !== 'HQ' ? '/' + d.center : ''), ac, yil, kucuk: t.href.replace(/^http:/, 'https:'), buyuk: bu });
    }
  } catch (e) { }
  ciz();
}
async function wiki(kutu, ad) {
  if (!ad) return; try { const j = await Net.json('https://tr.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exsentences=5&titles=' + encodeURIComponent(ad), 60 * 24 * 14), p = j.query.pages[0]; if (!p || p.missing || !p.extract || !kutu.isConnected) return; kutu.innerHTML = `<h3>Vikipedi’den</h3><p class="met">${esc(p.extract)}</p><p class="not"><a href="${esc(p.canonicalurl)}" target="_blank" rel="noopener">Maddenin tamamı</a> · CC BY-SA 4.0</p>`; } catch (e) { }
}

/* ---------- gezegen paneli ---------- */
function gorunurluk(id, ms) {
  const h = id === 'moon' ? A.altaz(A.eqDate(id, ms).map(x => x * A.AU), ms, S.obs, true) : A.altaz(A.eqDate(id, ms), ms, S.obs), alt = h.alt / D, gs = A.altaz(A.eqDate('sun', ms), ms, S.obs).alt / D, m = A.magnitude(id, ms), rs = A.riseSet(id, ms, S.obs);
  const nere = alt > 0 ? `${yon(h.az)[0].toLocaleUpperCase('tr') + yon(h.az).slice(1)} yönünde, ufkun ${fmt(alt)}° üstünde.` : 'Şu anda ufkun altında.'; let b, iyi = false; const ar = m > 6.5 ? 'Teleskopla' : m > 5.3 ? 'Dürbünle' : 'Çıplak gözle';
  if (id === 'sun') { b = alt > -.8 ? 'Şu an gökyüzünde' : 'Şu an gece'; } else if (alt < 0) b = 'Şu an görünmüyor'; else if (id === 'moon') { b = 'Şu an gökyüzünde'; iyi = true; } else if (gs > -4) b = 'Gökte ama gün ışığı engelliyor'; else if (alt < 5) b = 'Ufka çok yakın, zor görünür'; else { b = ar + ' şu an görülebilir'; iyi = true; }
  const o = []; if (alt < 0 && rs.rise) o.push(`doğuş ${gunAd(rs.rise)} ${sa(rs.rise)}`); if (alt >= 0 && rs.set) o.push(`batış ${gunAd(rs.set)} ${sa(rs.set)}`);
  return { b, iyi, alt, m, nere, zaman: o.join(''), az: h.az };
}
const mesafe = km => km < 1e6 ? fmt(km) + ' km' : fmt(km / 1e6, km < 1e8 ? 2 : 1) + ' milyon km';
const isik = s => s < 60 ? fmt(s, 1) + ' sn' : s < 3600 ? `${Math.floor(s / 60)} dk ${Math.round(s % 60)} sn` : `${Math.floor(s / 3600)} sa ${Math.round(s % 3600 / 60)} dk`;
function gezegenPanel(id) {
  const p = PLANETS[id], kendi = id === 'earth'; let h = baslik(p.ad, p.tur);
  if (!kendi) h += `<div class="gor" id="gor"></div><div class="dug">${S.mod === 'gok' ? '<button data-is="sistem">Güneş sisteminde göster</button>' : '<button class="ana" data-is="gok">Gökyüzümde bul</button>'}</div>` + liste([['Dünya’ya uzaklık', '…', 'uz'], ['Işığı bize', '…', 'is'], ['Parlaklık', '…', 'pr'], ['Aydınlık yüzü', '…', 'ev']]);
  else h += '<div class="dug"><button class="ana" data-is="uydu">Uyduları gör</button></div>';
  h += `<p class="met">${esc(p.ozet)}</p>${liste(p.bilgi)}<p class="met">${esc(p.ilginc)}</p><h3>Fotoğraflar</h3><div class="gal" id="gal"><p class="not">Yükleniyor…</p></div><div id="wk"></div><p class="not">Fotoğraflar: NASA Görüntü ve Video Kütüphanesi. Fotoğrafa dokununca büyür.</p>`;
  ic.innerHTML = h; foto($('gal'), p.foto, p.ad); wiki($('wk'), p.wiki);
  let sn = 0; canliAlan = () => {
    if (kendi) return; const ms = Saat.simdi(), v = A.geo(id, ms), km = A.len(v) * A.AU; yaz('uz', mesafe(km)); yaz('is', isik(km / 299792.458));
    if (Math.abs(ms - sn) > 30000) { sn = ms; const g = gorunurluk(id, ms), e = $('gor'); e.className = 'gor' + (g.iyi ? ' iyi' : ''); e.innerHTML = `<b>${esc(g.b)}</b>${esc(S.obs.ad)}: ${esc(g.nere)} ${esc(g.zaman ? g.zaman[0].toLocaleUpperCase('tr') + g.zaman.slice(1) + '.' : '')}`; yaz('pr', fmt(g.m, 1) + ' kadir'); yaz('ev', id === 'sun' ? '—' : '%' + fmt(A.phase(id, ms) * 100)); }
  }; canliAlan();
}

/* ---------- uydu paneli ---------- */
const o6 = [0, 0, 0, 0, 0, 0];
function telem(u, ms) {
  if (u.derin) { if (!u.ok) return null; const r = Math.hypot(u.x, u.y, u.z) * 6378.137; return { derin: true, alt: r, lat: 0, lon: 0, v: 0 }; }
  if (!Sahne.yay(u, ms, o6)) return null; const g = A.geodetic(o6, ms), s = V3.norm(A.eqDate('sun', ms)), h = A.altaz(o6, ms, S.obs, true); return { ...g, v: Math.hypot(o6[3], o6[4], o6[5]), golge: A.shadowed(o6, s), ha: h.alt / D, az: h.az, uz: h.r, gece: Math.sin(g.lat * D) * s[2] + Math.cos(g.lat * D) * Math.cos(g.lon * D + A.gmst(ms) - Math.atan2(s[1], s[0])) * Math.hypot(s[0], s[1]) < -.05 };
}
function yerTarif(la, lo) {
  let b = null, bd = 1e9, by = 0; for (const [ad, a, o] of YERLER) { const c = Math.sin(la * D) * Math.sin(a * D) + Math.cos(la * D) * Math.cos(a * D) * Math.cos((lo - o) * D), d = Math.acos(Math.max(-1, Math.min(1, c))) * 6371; if (d < bd) { bd = d; b = ad; by = Math.atan2(Math.sin((lo - o) * D) * Math.cos(la * D), Math.cos(a * D) * Math.sin(la * D) - Math.sin(a * D) * Math.cos(la * D) * Math.cos((lo - o) * D)); } }
  if (by < 0) by += Math.PI * 2; return bd < 90 ? `${b} üzerinde` : bd < 3500 ? `${b} · ${fmt(Math.round(bd / 10) * 10)} km ${yon(by)}` : enBoy(la, lo);
}
function yorTur(u) { if (u.derin) return 'Dünya–Güneş hattında'; const p = u.per; return p > 1400 && p < 1480 ? (u.el.i < 2 && u.el.e < .01 ? 'Yer durağan yörünge' : 'Eşzamanlı yörünge') : u.el.e > .25 ? 'Çok basık yörünge' : p < 128 ? 'Alçak yörünge' : 'Orta yörünge'; }
function gecisler(u) {
  const R = [], b = Date.now(), ad = 20000; let g = null; for (let t = b; t < b + 72 * 36e5 && R.length < 12; t += ad) {
    if (!Sahne.yay(u, t, o6)) break; const h = A.altaz(o6, t, S.obs, true), a = h.alt / D; if (a > 10) { if (!g) g = { b: t, m: 0, a1: h.az }; g.s = t; g.a2 = h.az; const gs = g.gs === undefined ? (g.gs = A.altaz(A.eqDate('sun', t), t, S.obs).alt / D) : g.gs; if (a > g.m) { g.m = a; g.mt = t; } if (gs < -4 && !A.shadowed(o6, V3.norm(A.eqDate('sun', t)))) { g.gor = true; g.g1 = g.g1 || t; if (a > (g.gm || 0)) g.gm = a; } } else if (g) { R.push(g); g = null; } }
  return R;
}
function uyduPanel(u) {
  const b = u.bilgi || {}, yil = u.kod ? u.kod.slice(0, 4) : '', al = u.derin ? '' : `, NORAD ${u.id}`; let h = baslik(u.uzun || u.ad, u.kat.ad + ' · ' + yorTur(u));
  h += `<div class="dug">${b.canli ? '<button class="can" data-is="canli">Canlı izle</button>' : ''}${u.derin ? '' : '<button class="ana" data-is="bin">Uydudan bak</button>'}<button data-is="izle" id="izb">Takip et</button></div>`;
  h += u.derin ? liste([['Dünya’ya uzaklık', '…', 'al'], ['Ay’a göre', '…', 'ay']]) : liste([['Yükseklik', '…', 'al'], ['Hız', '…', 'hz'], ['Altındaki yer', '…', 'yr'], ['Konum', '…', 'kn'], ['Senden uzaklığı', '…', 'uz'], ['Güneş alıyor mu', '…', 'gn'], ['Bir tur', u.per > 200 ? fmt(u.per / 60, 1) + ' saat' : fmt(u.per, 1) + ' dakika'], ['Eğim', fmt(u.el.i, 1) + '°'], ['Fırlatma yılı', yil || '—'], ['Katalog adı', u.ad + al]]);
  if (b.ozet) h += `<p class="met">${esc(b.ozet)}</p>`;
  if (u.kenet && u.kenet.length) h += `<h3>Kenetli modül ve araçlar</h3><p class="met">${esc(u.kenet.join(', '))}</p>`;
  if (!u.derin && u.per < 200) h += `<h3>${esc(S.obs.ad)} üzerinden geçişler</h3><ul class="gec" id="gec"><li>Hesaplanıyor…</li></ul>`;
  const fq = b.q ? { q: b.q, q2: b.q2 } : null; if (fq) h += '<h3>Fotoğraflar</h3><div class="gal" id="gal"><p class="not">Yükleniyor…</p></div>';
  h += '<div id="wk"></div>'; if (!u.derin) h += `<p class="not">Yörünge verisi: CelesTrak, ${new Date(u.ep).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. Konum SGP4 ile telefonda hesaplanır.</p>`; else h += '<p class="not">Konum: NASA JPL Horizons.</p>';
  ic.innerHTML = h; if (fq) foto($('gal'), fq, u.uzun); wiki($('wk'), b.wiki);
  if ($('gec')) setTimeout(() => { const e = $('gec'); if (!e) return; const G = gecisler(u), g = G.filter(x => x.gor).slice(0, 4); e.innerHTML = g.length ? g.map(x => `<li><b>${gunAd(x.g1)} ${sa(x.g1)}</b><span>${fmt(x.gm)}° yükseklik, ${yon(x.a1)} → ${yon(x.a2)}</span></li>`).join('') : `<li>3 gün içinde çıplak gözle görülebilecek geçiş yok.${G[0] ? ` Sıradaki geçiş ${gunAd(G[0].b)} ${sa(G[0].b)}, gün ışığında veya gölgede.` : ''}</li>`; }, 380);
  canliAlan = () => { const t = telem(u, Saat.simdi()); izBtn(); if (!t) { yaz('al', 'Veri eski, hesaplanamıyor'); return; } if (t.derin) { yaz('al', mesafe(t.alt)); yaz('ay', 'Ay’dan ' + fmt(t.alt / 384400, 1) + ' kat uzak'); return; } yaz('al', fmt(t.alt) + ' km'); yaz('hz', fmt(t.v * 3600) + ' km/sa'); yaz('yr', yerTarif(t.lat, t.lon)); yaz('kn', enBoy(t.lat, t.lon)); yaz('uz', fmt(t.uz) + ' km' + (t.ha > 0 ? `, ${fmt(t.ha)}° yukarıda` : ', ufkun altında')); yaz('gn', t.golge ? 'Hayır, gölgede' : 'Evet'); }; canliAlan();
}
const izBtn = () => { const b = $('izb'); if (b) { b.textContent = C.kure.izle ? 'Takip ediliyor' : 'Takip et'; b.className = C.kure.izle ? 'ac' : ''; } };

/* ---------- evren ---------- */
let aramaO = []; const ATLAS_S = ['M 42', 'M 31', 'M 45', 'M 1', 'M 16', 'NGC 3372', 'M 51', 'NGC 7293', 'M 104', 'Barnard 33', 'M 57', 'M 13', 'Sgr A*', 'M 87', 'SMACS 0723'];
const OLCEK = [['Komşu yıldızlar', '20 ışık yılı', .95], ['Yakın çevre', '300 ışık yılı', 1.95], ['Orion Kolu', '3 bin ışık yılı', 3], ['Samanyolu', '100 bin ışık yılı', 4.6], ['Yerel Grup', '3 milyon ışık yılı', 6.15], ['Virgo kümesi', '60 milyon ışık yılı', 7.45], ['Gökada ağı', '700 milyon ışık yılı', 8.55]];
function evDurum() {
  if (!Evren) return ''; const K = Evren.K, h = Object.entries(K.hata).filter(x => x[1]).length, p = []; if (K.is) return `Katalog indiriliyor: ${K.is}…`; if (S.mod === 'atlas' && Evren.mesgul()) return 'Gökyüzü fotoğrafı alınıyor…';
  if (S.mod === 'atlas' && Evren.ay.foto && Evren.yama().length && C.atlas.fov < 30 * D) return 'Fotoğraf: ' + DALGA[Evren.ay.dalga].kim;
  if (K.yN) p.push(fmt(K.yN) + ' yıldız'); if (S.mod === 'evren' && K.gokN) p.push(fmt(K.gokN) + ' uzak gökada'); else if (K.dso.length > 200) p.push(fmt(K.dso.length) + ' derin uzay cismi');
  return (p.length ? p.join(', ') + '. ' : '') + (h ? 'Bazı kataloglara ulaşılamadı, sonra yeniden denenecek.' : S.mod === 'evren' && C.evren.ld > 3.3 && C.evren.ld < 6 ? 'Samanyolu diski temsilî, işaretli cisimler gerçek konumunda.' : '');
}
if (Evren) { Sahne.ek.durum = () => { if (sekme === 'evren') durum(); }; const dg = $('dalga'), yz = () => { dg.textContent = DALGA[Evren.ay.dalga].ad; }; yz(); dg.onclick = () => { katAc(`<div class="k-ust"><div><b>Gökyüzüne hangi ışıkta bakılsın?</b></div>${X}</div><ul class="lis">${DALGA.map((d, i) => `<li><button data-i="${i}">${esc(d.ad)}<small>${i === Evren.ay.dalga ? 'seçili' : esc(d.kim)}</small></button></li>`).join('')}</ul>`); kat.querySelector('.lis').onclick = e => { const b = e.target.closest('button'); if (!b) return; Evren.ay.dalga = +b.dataset.i; Evren.ay.foto = true; Pref.set('ev.foto', true); Pref.set('ev.dalga', +b.dataset.i); yz(); katKapa(); const e2 = DALGA[Evren.ay.dalga].enaz * 1.2; if (C.atlas.fov > 28 * D || C.atlas.fov < e2 * D) C.atlas.g.fov = Math.max(e2, Math.min(20, C.atlas.fov / D)) * D; }; }; }
function gokteNerede(o, ms) {
  const v = A.precess(o.v, ms), h = A.altaz(v, ms, S.obs), e = A.radec(v), la = S.obs.lat * D, alt = h.alt / D, gs = A.altaz(A.eqDate('sun', ms), ms, S.obs).alt / D, c = (Math.sin(-.567 * D) - Math.sin(la) * Math.sin(e.dec)) / (Math.cos(la) * Math.cos(e.dec)), nere = alt > 0 ? `${yon(h.az)[0].toLocaleUpperCase('tr') + yon(h.az).slice(1)} yönünde, ufkun ${fmt(alt)}° üstünde.` : 'Şu anda ufkun altında.';
  if (c > 1) return { b: 'Buradan hiç görünmez', t: `${S.obs.ad} enleminde ufkun üstüne çıkmaz.` }; let z = ''; if (c < -1) z = 'Hiç batmaz.'; else { const H = Math.acos(c), ha = ((A.gmst(ms) + S.obs.lon * D - e.ra) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI, ek_ = (hd) => ms + ((hd - ha) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) / (2 * Math.PI) * 86164091; const t = alt > 0 ? ek_(H) : ek_(-H); z = `${alt > 0 ? 'Batış' : 'Doğuş'} ${gunAd(t)} ${sa(t)}.`; }
  const m = o.V, ar = !m ? '' : m > 10 ? 'büyük teleskop' : m > 7 || (o.tur !== 'YZ' && m > 6) ? 'teleskop' : m > 5 ? 'dürbün' : 'çıplak göz', gece = gs < -8, iyi = alt > 10 && gece && !!ar && m <= 7; return { iyi, b: alt < 0 ? 'Şu an görünmüyor' : !gece ? 'Gökte ama hava henüz aydınlık' : ar ? `Şu an gökte, ${ar} yeter` : 'Şu an gökte', t: `${S.obs.ad}: ${nere} ${z}` };
}
const saDk = (ra, dec) => { const h = ra / 15, m = (h % 1) * 60, d = Math.abs(dec); return `${Math.floor(h)}s ${fmt(m, 1)}d, ${dec < 0 ? '−' : '+'}${Math.floor(d)}° ${fmt((d % 1) * 60)}′`; };
const takAd = k => { const t = Evren.K.takim.find(x => x.id === k || (k && k.slice(0, 3) === x.id)); return t ? t.ad : ''; };
function cisimPanel(o) {
  const g = Evren.gezBul(o), tur = o.ot && OTIP[o.ot] ? OTIP[o.ot] : TUR[o.tur][0], yildiz = o.tur === 'YZ' || o.tur === 'OG', L = []; let h = baslik(o.ad, [tur, o.id !== o.ad ? o.id : '', o.ngc && o.ngc !== o.id ? o.ngc : ''].filter(Boolean).join(' · '));
  const f = o.boy ? Math.max(.05, Math.min(12, o.boy / 60 * 1.7)) : yildiz ? .22 : .12; h += `<button class="onf" id="onf"><img alt="${esc(o.ad)} gökyüzü fotoğrafı" src="${esc(Evren.goruntuURL(o.ra, o.dec, f, 720, 'CDS/P/DSS2/color'))}"><span>Gerçek fotoğraf · büyüt, farklı ışıklarda gör</span></button>`;
  h += `<div class="gor" id="gor"></div><div class="dug">${S.mod !== 'atlas' ? '<button class="ana" data-is="atlas">Atlasta göster</button>' : ''}${o.g && S.mod !== 'evren' ? '<button class="ana" data-is="evren">3D’de göster</button>' : ''}${S.mod !== 'gok' ? '<button data-is="gok">Gökyüzümde bul</button>' : ''}</div>`;
  if (o.uz) L.push([o.uzz ? 'Uzaklık (kırmızıya kaymadan)' : o.belirsiz ? 'Uzaklık (kabaca)' : 'Uzaklık', Evren.uzAd(o.uz)]); if (o.V) L.push(['Parlaklık', fmt(o.V, 1) + ' kadir']); if (o.boy) L.push(['Gökteki boyu', o.boy >= 60 ? fmt(o.boy / 60, 1) + '°' : fmt(o.boy, 1) + '′']); if (o.boy && o.uz) L.push(['Gerçek boyu', '≈ ' + Evren.uzAd(o.uz * Math.tan(o.boy / 60 * D))]);
  const bv = o.bv; if (yildiz && isFinite(bv)) { const t = o.sic || 4600 * (1 / (.92 * bv + 1.7) + 1 / (.92 * bv + .62)); L.push(['Yüzey sıcaklığı', '≈ ' + fmt(Math.round(t / 100) * 100 - 273) + ' °C']); if (o.uz && !o.belirsiz) L.push(['Işıma gücü', '≈ ' + ((l => l >= 100 ? fmt(Math.round(l / 10) * 10) : fmt(l, l < 1 ? 3 : 1))(Math.pow(10, .4 * (4.83 - (o.V - 5 * Math.log10(o.uz / 32.61564)))))) + ' Güneş']); }
  if (takAd(o.takim)) L.push(['Takımyıldızı', takAd(o.takim)]); if (o.hub) L.push(['Biçimi (Hubble)', o.hub]); if (o.tay) L.push(['Tayf türü', o.tay]); if (o.yay) L.push(['Bilimsel yayın', fmt(o.yay)]); L.push(['Koordinat (J2000)', saDk(o.ra, o.dec)]);
  h += `<div id="cb">${liste(L)}</div>`; if (o.uz > 1000 && !o.uzz) h += `<p class="met">${o.uz < 1e6 ? 'Şu an gördüğün ışık oradan yaklaşık ' + fmt(Math.round(o.uz / 100) * 100) + ' yıl önce çıktı.' : 'Şu an gördüğün ışık oradan yaklaşık ' + (o.uz < 1e9 ? fmt(o.uz / 1e6, 1) + ' milyon' : fmt(o.uz / 1e9, 1) + ' milyar') + ' yıl önce çıktı.'}</p>`; if (o.ozet) h += `<p class="met">${esc(o.ozet)}</p>`;
  if (g) h += `<h3>${g.p.length} bilinen gezegeni var</h3><ul class="gec">${g.p.sort((a, b) => a.t - b.t).map(p => `<li><b>${esc(p.ad)}</b><span>${[p.r ? fmt(p.r, 1) + ' Dünya yarıçapı' : '', p.t ? fmt(p.t, p.t < 100 ? 1 : 0) + ' günlük yıl' : '', p.T ? fmt(p.T - 273) + ' °C' : '', p.y ? 'keşif ' + p.y : ''].filter(Boolean).join(', ')}</span></li>`).join('')}</ul>`;
  if (o.q) h += '<h3>NASA fotoğrafları</h3><div class="gal" id="gal"><p class="not">Yükleniyor…</p></div>'; h += '<div id="wk"></div><p class="not" id="kay"></p>'; ic.innerHTML = h;
  const im = ic.querySelector('.onf img'); im.onload = () => im.classList.add('ok'); im.onerror = () => { const b = $('onf'); if (b) b.remove(); }; $('onf').onclick = () => buyut(DALGA.map(d => ({ ad: `${o.ad}, ${d.ad.toLocaleLowerCase('tr')}`, k: d.kim, kucuk: Evren.goruntuURL(o.ra, o.dec, Math.max(d.enaz * 1.2, f), 500, d.hips), buyuk: [Evren.goruntuURL(o.ra, o.dec, Math.max(d.enaz * 1.2, f), 1400, d.hips)], ac: `Görüş alanı ${fmt(Math.max(d.enaz * 1.2, f), 2)}°. Aynı yere farklı ışıklarda bakmak için Sonraki’ye dokun.` })), 0);
  if (o.q) foto($('gal'), { q: o.q }, o.ad); if (o.on < 3 || (yildiz && o.q)) wiki($('wk'), o.ad.split(' (')[0]);
  $('kay').textContent = o.gaia ? 'Kaynak: ESA Gaia DR3.' : o.ned ? 'Kaynak: NASA/IPAC Extragalactic Database (NED).' : o.sim ? 'Kaynak: SIMBAD, CDS Strasbourg.' : o.hip ? 'Kaynak: ESA Hipparcos.' : o.gez ? 'Kaynak: NASA Exoplanet Archive.' : 'Kaynak: OpenNGC ve Messier kataloğu.';
  if (!o.sim && !o.gaia && !o.sb) Evren.adBul(o.gez ? o.ad : o.id).then(s => { o.sb = 1; if (s && V3.dot(s.v, o.v) < .9998) return; if (!s || !S.sec || S.sec.o !== o || !$('cb')) return; if (!o.tay && s.tay && yildiz) { o.tay = s.tay; L.splice(-1, 0, ['Tayf türü', s.tay]); } if (!o.uz && s.uz) { o.uz = s.uz; o.uzz = s.uzz; L.unshift(['Uzaklık', Evren.uzAd(s.uz)]); } if (OTIP[s.ot] && OTIP[s.ot] !== tur) L.splice(-1, 0, ['SIMBAD’daki türü', OTIP[s.ot]]); $('cb').innerHTML = liste(L); }).catch(() => { });
  let sn = 0; canliAlan = () => { const ms = Saat.simdi(); if (Math.abs(ms - sn) < 30000 || !$('gor')) return; sn = ms; const g = gokteNerede(o, ms); $('gor').className = 'gor' + (g.iyi ? ' iyi' : ''); $('gor').innerHTML = `<b>${esc(g.b)}</b>${esc(g.t)}`; }; canliAlan();
}
/* boş görünen bir noktaya dokununca: SIMBAD ve Gaia'da orada ne var? */
function noktaPanel(n) {
  ic.innerHTML = baslik('Burada ne var?', saDk(n.ra, n.dec)) + '<h3>Bilinen cisimler</h3><ul class="cis" id="n1"><li class="not">SIMBAD’da aranıyor…</li></ul><h3>Gaia yıldızları</h3><ul class="cis" id="n2"><li class="not">Gaia DR3’te aranıyor…</li></ul>'; canliAlan = null; const L = {};
  const yz = (k, a, bos) => { const e = $(k); if (!e || S.sec !== n) return; L[k] = a; e.innerHTML = a.length ? a.map((o, i) => `<li><button data-n="${k}" data-i="${i}"><div><b>${esc(o.ad)}</b><small>${esc(o.ot && OTIP[o.ot] ? OTIP[o.ot] : TUR[o.tur][0])}${o.V ? ', ' + fmt(o.V, 1) + ' kadir' : ''}</small></div><span class="s">${o.uz ? esc(Evren.uzAd(o.uz)) : ''}</span></button></li>`).join('') : `<li class="not">${bos}</li>`; };
  Evren.bolge(n.ra, n.dec, n.r).then(a => yz('n1', a, 'Bu küçük alanda adlandırılmış cisim yok.')).catch(() => yz('n1', [], 'SIMBAD’a şu an ulaşılamıyor.')); Evren.gaia(n.ra, n.dec, Math.min(n.r, 1.5)).then(a => yz('n2', a.slice(0, 20), 'Bu küçük alanda Gaia yıldızı yok.')).catch(() => yz('n2', [], 'Gaia kataloğuna şu an ulaşılamıyor.'));
  ic.onclick = e => { const b = e.target.closest('[data-n]'); if (b) { ic.onclick = null; sec_({ t: 'o', o: L[b.dataset.n][+b.dataset.i] }); } };
}
async function simAra(b, ad) { b.textContent = 'Aranıyor…'; try { const o = await Evren.adBul(ad); if (!b.isConnected) return; if (!o) { b.textContent = `“${ad}” bulunamadı. İngilizce veya katalog adını dene, örneğin NGC 7000.`; return; } katKapa(); if (sekme !== 'evren') git('evren'); sec_({ t: 'o', o: Evren.kimlik.get(o.id) || o }); } catch (e) { if (b.isConnected) b.textContent = 'Bu ad uygulamadaki kataloglarda yok. SIMBAD’a da şu an ulaşılamıyor, sonra yeniden dene.'; } }

/* ---------- seçim ---------- */
function sec_(o) {
  if (Evren) Evren.sec(!o ? null : o.t === 'o' ? o.o : o.t === 'n' && o.v ? { id: 'nokta', ad: 'Burası', v: o.v } : null); S.sec = o; if (!o) { C.kure.izle = false; ypAyar(0); if (S.mod === 'sistem' && C.sistem.d < 12) C.sistem.g.d = 34; return; }
  if (o.t === 'o') cisimPanel(o.o); else if (o.t === 'n') noktaPanel(o); else if (o.t === 'p') gezegenPanel(o.id); else uyduPanel(o.u); if (o.t === 'u' && !o.u.ok && !o.u.derin) { if (Sahne.yay(o.u, Saat.simdi(), o6)) { Sahne.sabit(o6, A.gmst(Saat.simdi()), o.u.p, o.u.v); o.u.x = o.u.p[0]; o.u.y = o.u.p[1]; o.u.z = o.u.p[2]; o.u.ok = true; } } Sahne.odak(o); ypAyar(1);
}
S.olay = (t, o) => { if (t === 'sec') { if (o && o.t === 'p' && sekme === 'uydu') { git('gez', 'sistem'); } if (o || ypDurum) sec_(o); } else if (t === 'izle') izBtn(); else if (t === 'sensorKapat') sensorAyar(false); };
ic.addEventListener('click', e => {
  if (e.target.closest('[data-kapa]')) return sec_(null); const a = e.target.closest('[data-is]'); if (!a) return; const k = a.dataset.is, s = S.sec;
  if (s.t === 'o' && (k === 'gok' || k === 'atlas' || k === 'evren')) { git(k === 'gok' ? 'gez' : 'evren', k); sec_(s); return; }
  if (k === 'gok' || k === 'sistem') { const id = s.id; git('gez', k); sec_({ t: 'p', id }); } else if (k === 'uydu') git('uydu'); else if (k === 'canli') izleAc(s.u.bilgi.canli[0]); else if (k === 'bin') binisAc(s.u); else if (k === 'izle') { C.kure.izle = !C.kure.izle; if (C.kure.izle) Sahne.odak(s); izBtn(); }
});

/* ---------- uydudan bakış ---------- */
function binisAc(u) { if (!u.ok) return; if (S.mod !== 'kure') git('uydu', 'kure', true); S.sec = { t: 'u', u }; Sahne.bin(u); document.body.classList.add('bin'); $('binis').hidden = false; $('bn-ad').textContent = u.uzun || u.ad; $('bn-canli').hidden = !(u.bilgi && u.bilgi.canli); binisYaz(); }
function binisKapa() { Sahne.bin(null); document.body.classList.remove('bin'); $('binis').hidden = true; if (S.sec) { ypAyar(1); Sahne.odak(S.sec); } }
function binisYaz() { const u = S.binis; if (!u) return; const t = telem(u, Saat.simdi()); if (!t) return; $('bn-alt').textContent = `${fmt(t.alt)} km yükseklik, ${fmt(t.v * 3600)} km/sa`; $('bn-yer').textContent = yerTarif(t.lat, t.lon) + (t.gece ? ' (aşağıda gece)' : ''); }
$('bn-kapa').onclick = binisKapa; $('bn-ufuk').onclick = () => { const u = S.binis; C.binis.g = { yaw: 0, pit: -Math.acos(Math.min(1, 1 / Math.hypot(u.x, u.y, u.z))) - .16 }; }; $('bn-asagi').onclick = () => { C.binis.g = { yaw: 0, pit: -1.5 }; }; $('bn-canli').onclick = () => izleAc(S.binis.bilgi.canli[0]);

/* ---------- sekmeler ---------- */
let dokuIst = false, sekme = '', altMod = { gez: 'sistem', uydu: 'kure', evren: 'atlas' };
/* kaynak kod bağlantısı sitenin kendi adresinden çıkar: kullanıcı.github.io/depo */
const DEPO = 'https://github.com/' + (/\.github\.io$/.test(location.hostname) ? location.hostname.split('.')[0] + '/' + location.pathname.split('/')[1] : 'MrBrkers');
const SEG = { gez: [['sistem', 'Güneş sistemi'], ['gok', 'Gökyüzüm']], uydu: [['kure', 'Küre'], ['harita', 'Harita']], evren: [['atlas', 'Gökyüzü atlası'], ['evren', '3D evren']] };
function git(s, m, sessiz) {
  const dg = sekme !== s; sekme = s; if (m) altMod[s] = m; document.querySelectorAll('#nav button').forEach(b => b.setAttribute('aria-current', b.dataset.s === s)); $('canli').hidden = s !== 'canli'; S.dur = s === 'canli'; $('serit').hidden = s === 'canli'; $('ust').style.display = $('alt-ust').style.display = s === 'canli' ? 'none' : '';
  if (s === 'canli') { sensorAyar(false); if (!sessiz) sec_(null); canliSayfa(); durum(); return; }
  const y = altMod[s]; if (dg || S.mod !== y) { if (S.mod === 'gok' && y !== 'gok') sensorAyar(false); if (!sessiz && !(S.sec && s === 'uydu' && !dg)) sec_(null); S.mod = y; if (HIZ[y].indexOf(Saat.hiz) < 0) Saat.canli(); }
  $('seg').innerHTML = SEG[s].map(([k, a]) => `<button role="tab" data-m="${k}" aria-selected="${k === y}">${a}</button>`).join(''); $('sensor').hidden = y !== 'gok' || !(matchMedia('(pointer:coarse)').matches && ('ondeviceorientationabsolute' in window || 'ondeviceorientation' in window)); $('saat').style.display = s === 'evren' ? 'none' : ''; $('dalga').hidden = y !== 'atlas'; if (Evren && (s === 'evren' || y === 'gok')) Evren.yukle(); if (s === 'uydu') uyduBasla(); if (s === 'gez' && !dokuIst) { dokuIst = true; setTimeout(() => { Sahne.dokular(); }, 1500); } if (s === 'gez' && y === 'gok') gokAc(); serit(); durum(); saatYaz();
}
$('seg').onclick = e => { const b = e.target.closest('button'); if (b) { git(sekme, b.dataset.m); if (S.sec && sekme === 'uydu') Sahne.odak(S.sec); } }; $('nav').onclick = e => { const b = e.target.closest('button'); if (b) { if (b.dataset.s === sekme) sec_(null); else git(b.dataset.s); } };
let gokIlk = true; function gokAc() { if (!gokIlk) return; gokIlk = false; const g = gorunenler(); if (g.length && g[0].g.alt > 0) { C.gok.az = g[0].g.az; C.gok.alt = Math.min(1, Math.max(.25, g[0].g.alt * D)); } }
const gorunenler = () => { const ms = Saat.simdi(); return ['moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'].map(id => ({ id, g: gorunurluk(id, ms) })).sort((a, b) => (b.g.alt > 0) - (a.g.alt > 0) || a.g.m - b.g.m); };
function serit() {
  const e = $('serit'); let h = ''; if (S.mod === 'atlas') h = ATLAS_S.map(i => { const o = Evren.kimlik.get(i); return `<button data-o="${esc(i)}">${esc(o.ad.split(' (')[0])}<small>${esc(TUR[o.tur][0].toLocaleLowerCase('tr'))}</small></button>`; }).join(''); else if (S.mod === 'evren') h = OLCEK.map((o, i) => `<button data-l="${i}">${o[0]}<small>${o[1]}</small></button>`).join('');
  else if (S.mod === 'sistem') h = ORDER.map(id => `<button data-p="${id}">${PLANETS[id].ad}</button>`).join('');
  else if (S.mod === 'gok') h = gorunenler().map(({ id, g }) => `<button data-p="${id}" class="${g.iyi ? 'iyi' : ''}">${PLANETS[id].ad}<small>${g.alt > 0 ? (g.iyi ? fmt(g.alt) + '° ' + yon(g.az) : g.b.startsWith('Ufka') ? 'ufka çok yakın' : 'gün ışığında') : 'ufkun altında'}</small></button>`).join('');
  else h = [25544, 48274, 20580, 'd-170', 60233, 41875, 56178, 54743, 25867].map(id => { const u = U.harita.get(id) || U.derin.find(d => d.id === id); return u ? `<button data-u="${id}">${esc(u.bilgi.kisa)}<small>${esc(u.kat.id === 'tr' ? 'Türk uydusu' : u.kat.id === 'ist' ? 'uzay istasyonu' : u.kat.id === 'tel' ? 'teleskop' : 'hava uydusu')}</small></button>` : ''; }).join('');
  if (e._h !== h) { e.innerHTML = h; e._h = h; }
}
const bulU = id => U.harita.get(+id) || U.derin.find(d => d.id === id);
$('serit').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.o) sec_({ t: 'o', o: Evren.kimlik.get(b.dataset.o) }); else if (b.dataset.l) { sec_(null); C.evren.g.ld = OLCEK[+b.dataset.l][2]; } else if (b.dataset.p) sec_({ t: 'p', id: b.dataset.p }); else { const u = bulU(b.dataset.u); if (u) sec_({ t: 'u', u }); } };

/* ---------- saat ---------- */
const HIZ = { sistem: [1, 86400, 864000], gok: [1, 600, 3600], kure: [1, 60, 600], harita: [1, 60, 600], atlas: [1], evren: [1] }, HAD = { 1: 'canlı', 60: '60 kat hızlı', 600: '600 kat hızlı', 3600: 'saniyede 1 saat', 86400: 'saniyede 1 gün', 864000: 'saniyede 10 gün' };
function saatYaz() { const t = new Date(Saat.simdi()), uz = Saat.hiz >= 86400 || Math.abs(t - Date.now()) > 864e5; const b = $('saat'); b.children[1].textContent = uz ? t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : t.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); b.children[2].textContent = Saat.buAn ? 'canlı' : HAD[Saat.hiz]; b.classList.toggle('hizli', !Saat.buAn); $('simdi').hidden = Saat.buAn; }
$('saat').onclick = () => { const L = HIZ[S.mod], i = (L.indexOf(Saat.hiz) + 1) % L.length; if (L[i] === 1) Saat.canli(); else Saat.ayar(L[i]); saatYaz(); }; $('saat').setAttribute('aria-label', 'Zaman hızını değiştir'); $('simdi').onclick = () => { Saat.canli(); Sahne.izTazele(); saatYaz(); serit(); };
async function sensorAyar(ac) { const b = $('sensor'); if (!ac) { if (S.sensor) Sahne.sensor(false); b.classList.remove('ac'); b.textContent = 'Telefonu göğe tut'; return; } b.textContent = 'Pusula aranıyor…'; try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) { } const ok = await Sahne.sensor(true); b.classList.toggle('ac', ok); b.textContent = ok ? 'Göğü izliyor' : 'Pusula bulunamadı'; }
$('sensor').onclick = () => sensorAyar(!S.sensor);
let tik = 0; setInterval(() => { if (document.hidden) return; saatYaz(); if (canliAlan && ypDurum) canliAlan(); if (S.binis) binisYaz(); if (tik++ % 60 === 59 || (!Saat.buAn && S.mod === 'gok' && tik % 4 === 0)) { serit(); } if (izle.ciz) izle.ciz(); }, 500);

/* ---------- tam ekran katman ---------- */
const kat = $('kat'), izle = {}; 
function katAc(h) { kat.innerHTML = h; kat.hidden = false; S.dur = true; } function katKapa() { if (izle.son) izle.son(); izle.son = izle.ciz = null; kat.innerHTML = ''; kat.hidden = true; S.dur = sekme === 'canli' && !S.binis; }
kat.addEventListener('click', e => { if (e.target.closest('[data-x]')) katKapa(); });
/* yakınlaştırılabilir resim */
function tasi(kutu, im) { const st = { s: 1, x: 0, y: 0 }, p = new Map(); const yz = () => { const w = kutu.clientWidth, h = kutu.clientHeight; st.s = Math.max(1, Math.min(8, st.s)); st.x = Math.min(0, Math.max(w - w * st.s, st.x)); st.y = Math.min(0, Math.max(h - h * st.s, st.y)); im.style.transform = `translate(${st.x}px,${st.y}px) scale(${st.s})`; }, zm = (f, x, y) => { const r = kutu.getBoundingClientRect(); x -= r.left; y -= r.top; const n = Math.max(1, Math.min(8, st.s * f)), k = n / st.s; st.x = x - (x - st.x) * k; st.y = y - (y - st.y) * k; st.s = n; yz(); }; let a = 0, son = 0;
  kutu.onpointerdown = e => { try { kutu.setPointerCapture(e.pointerId); } catch (_) { } p.set(e.pointerId, [e.clientX, e.clientY]); if (p.size === 2) { const q = [...p.values()]; a = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); } else { if (e.timeStamp - son < 300) zm(st.s > 1.5 ? 1 / st.s : 2.6, e.clientX, e.clientY); son = e.timeStamp; } };
  kutu.onpointermove = e => { const o = p.get(e.pointerId); if (!o) return; p.set(e.pointerId, [e.clientX, e.clientY]); if (p.size === 2) { const q = [...p.values()], b = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); if (a) zm(b / a, (q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2); a = b; } else { st.x += e.clientX - o[0]; st.y += e.clientY - o[1]; yz(); } };
  kutu.onpointerup = kutu.onpointercancel = e => p.delete(e.pointerId); kutu.onwheel = e => zm(Math.exp(-e.deltaY * .002), e.clientX, e.clientY); }
function buyut(L, i) {
  const g = () => { const x = L[i]; katAc(`<div class="k-ust"><div><b>${esc(x.ad)}</b><span>${esc([x.k, x.yil].filter(Boolean).join(', '))}</span></div>${X}</div><div class="res"><p>Yükleniyor…</p><img alt=""></div><div class="k-alt">${x.ac ? esc(x.ac) + (x.ac.length >= 420 ? '…' : '') : ''}<div class="dug"><button data-y="-1">Önceki</button><button data-y="1">Sonraki</button></div></div>`); const im = kat.querySelector('img'), p = kat.querySelector('.res p'); let k = 0; im.src = x.kucuk; const b = new Image(); b.onload = () => { if (im.isConnected) { im.src = b.src; p.textContent = ''; } }; b.onerror = () => { if (++k < x.buyuk.length) b.src = x.buyuk[k]; else p.textContent = ''; }; im.onload = () => { p.textContent = ''; }; b.src = x.buyuk[0]; tasi(kat.querySelector('.res'), im); kat.querySelectorAll('[data-y]').forEach(z => z.onclick = () => { i = (i + +z.dataset.y + L.length) % L.length; g(); }); }; g();
}

/* ---------- canlı yayınlar ---------- */
const yuv = (t, dk) => Math.floor(t / (dk * 60000)) * dk * 60000, sonKare = c => yuv(Date.now() - c.gecikme * 60000, c.dk);
const YT = {}; function ytBul(kanal) { return YT[kanal] = YT[kanal] || (async () => {
  if (WEB) { const y = (await Net.dizin()).yayin || {}; for (const k in y) if (CANLI[k] && /^[\w-]{11}$/.test(y[k])) CANLI[k].yt = y[k]; return; }
  if (kanal === 'sen') { const h = await Net.raw('https://www.youtube.com/channel/UCkvW_7kp9LJrztmgA4q4bJQ/live'), m = h.match(/rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/); if (m) CANLI.sen.yt = m[1]; return; }
  const h = await Net.raw('https://www.youtube.com/@NASA/streams'), re = /(Live [^"\\]{0,60}International Space Station \(Official NASA Stream\))/g, idr = /"(?:videoId|contentId)":"([\w-]{11})"/g, ids = []; let m; while ((m = idr.exec(h))) ids.push([m.index, m[1]]); const bul = {};
  while ((m = re.exec(h))) { let b = null, bd = 6000; for (const [k, v] of ids) { const d = Math.abs(k - m.index); if (d < bd) { bd = d; b = v; } } if (b && !bul[m[1]]) bul[m[1]] = b; }
  for (const t in bul) for (const k of ['iss-hd', 'iss']) if (CANLI[k].re.test(t)) CANLI[k].yt = bul[t];
})().catch(() => { delete YT[kanal]; }); }
function canliSayfa() {
  const kart = (k, b) => { const c = CANLI[k], src = c.tur === 'video' ? `https://i.ytimg.com/vi/${c.yt}/hqdefault.jpg` : c.url ? c.url(sonKare(c), c.bolge && c.bolge['Tüm görüş'], 380) : ''; return `<button class="kart" data-k="${k}"><div class="r"><img alt="" data-r="${k}" ${src ? `src="${esc(src)}"` : ''}><span class="roz${c.tur === 'video' ? '' : ' g'}">${c.tur === 'video' ? 'Canlı video' : c.tur === 'epic' ? 'Günlük' : 'Güncel görüntü'}</span></div><div class="y"><b>${esc(c.ad)}</b><span>${esc(b ? c.kim : c.kim + ' · ' + c.ozet)}</span></div></button>`; };
  $('canli').innerHTML = `<h1>Uzaydan canlı</h1><p>Şu anda Dünya’yı çeken kameralar ve uydular.</p>${kart('iss-hd')}${kart('sen')}${kart('iss')}<h2>10 dakikada bir yenilenen uydular</h2>${kart('meteosat')}<div class="iki">${kart('goes19', 1)}${kart('goes18', 1)}${kart('himawari', 1)}${kart('epic', 1)}</div>`;
  $('canli').querySelectorAll('img').forEach(i => { i.onerror = () => { const c = CANLI[i.dataset.r]; if (c.url && !i._d) { i._d = 1; i.src = c.url(sonKare(c) - 30 * 60000, c.bolge && c.bolge['Tüm görüş'], 380); } else i.style.visibility = 'hidden'; }; });
  epicListe().then(L => { const i = $('canli').querySelector('[data-r=epic]'); if (i && L.length) i.src = L[L.length - 1].u.replace('/jpg/', '/thumbs/'); }).catch(() => { }); ytBul('nasa'); ytBul('sen');
}
$('canli').onclick = e => { const b = e.target.closest('[data-k]'); if (b) izleAc(b.dataset.k); };
async function epicListe() { const j = await Net.json('https://epic.gsfc.nasa.gov/api/natural', 180); return j.map(x => { const [y, a, g] = x.date.slice(0, 10).split('-'); return { t: Date.parse(x.date.replace(' ', 'T') + 'Z'), u: `https://epic.gsfc.nasa.gov/archive/natural/${y}/${a}/${g}/jpg/${x.image}.jpg` }; }); }
const duzImg = {}; ['earth', 'night'].forEach(k => { const i = new Image(); i.src = 'tex/' + k + '.jpg'; duzImg[k] = i; });
function izleAc(k) { const c = CANLI[k]; if (c.tur === 'video') videoAc(k); else fotoAc(k); }
async function videoAc(k) {
  const c = CANLI[k], u = U.harita.get(c.norad), diger = Object.keys(CANLI).filter(x => CANLI[x].tur === 'video');
  katAc(`<div class="k-ust"><div><b>${esc(c.ad)}</b><span>${esc(c.kim)} yayını, YouTube</span></div>${X}</div><iframe class="vid" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="${esc(c.ad)}"></iframe><div class="k-ic"><p class="met" id="v-yer" style="margin:0 0 10px;font-size:17px;font-weight:500"></p><canvas id="v-har" width="1024" height="512"></canvas><p class="not" id="v-not" style="color:var(--dim);font-size:13.5px"></p><div class="dug">${diger.filter(x => x !== k).map(x => `<button data-v="${x}">${esc(CANLI[x].ad)}</button>`).join('')}<a href="https://www.youtube.com/watch?v=${c.yt}" id="v-yt" target="_blank" rel="noopener">YouTube’da aç</a></div></div>`);
  kat.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { katKapa(); videoAc(b.dataset.v); }); const f = kat.querySelector('iframe'); await Promise.race([ytBul(c.kanal), new Promise(r => setTimeout(r, 2500))]); if (!f.isConnected) return; f.src = `https://www.youtube.com/embed/${c.yt}?autoplay=1&mute=1&playsinline=1&rel=0`; $('v-yt').href = 'https://www.youtube.com/watch?v=' + c.yt;
  const s = u || kur(csv(YEDEK).find(r => r.id === 25544), katlar.ist), g = $('v-har').getContext('2d'); let sn = 0;
  izle.ciz = () => { if (!$('v-har')) return; const n = Date.now(); if (n - sn < 1900) return; sn = n; const t = telem(s, n); if (!t) return; g.drawImage(duzImg.earth, 0, 0, 1024, 512); g.fillStyle = 'rgba(5,7,14,.62)'; const q = V3.norm(A.eqDate('sun', n)), gm = A.gmst(n), dc = Math.asin(q[2]), so = Math.atan2(q[1], q[0]) - gm; g.beginPath(); for (let x = 0; x <= 1024; x += 8) { const lo = (x / 1024 - .5) * Math.PI * 2, la = Math.atan(-Math.cos(lo - so) / Math.tan(dc)); g.lineTo(x, (.5 - la / Math.PI) * 512); } const alt = dc < 0 ? 0 : 512; g.lineTo(1024, alt); g.lineTo(0, alt); g.fill();
    g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,220,115,.85)'; g.beginPath(); let px = null; for (let i = -20; i <= 95; i += 1.5) { const p = telem(s, n + i * 60000); if (!p) continue; const x = (p.lon / 360 + .5) * 1024, y = (.5 - p.lat / 180) * 512; if (px === null || Math.abs(x - px) > 500) g.moveTo(x, y); else g.lineTo(x, y); px = x; } g.stroke();
    const x = (t.lon / 360 + .5) * 1024, y = (.5 - t.lat / 180) * 512; g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill();
    $('v-yer').textContent = 'İstasyon şu an: ' + yerTarif(t.lat, t.lon); $('v-not').textContent = t.gece ? 'Şu an Dünya’nın gece tarafında; görüntünün karanlık olması normal.' : 'Şu an gündüz tarafında. Mavi ekran ya da bekleme görüntüsü görürsen uydu bağlantısı kısa süreliğine kesilmiştir.'; }; izle.ciz();
}
async function fotoAc(k) {
  const c = CANLI[k]; let b = c.bolge ? Object.keys(c.bolge)[0] : null, K = [], i = 0, oy = null, no = 0; const u = c.norad ? U.harita.get(c.norad) : null;
  katAc(`<div class="k-ust"><div><b>${esc(c.ad)}</b><span id="f-t">Yükleniyor…</span></div>${X}</div><div class="res"><p>Yükleniyor…</p><img alt="${esc(c.ad)} uydu görüntüsü"></div><div class="k-alt"><input type="range" min="0" max="0" value="0" aria-label="Zaman" id="f-r"><div class="dug"><button class="ana" id="f-o">Son saatleri oynat</button>${c.bolge ? Object.keys(c.bolge).map(x => `<button data-b="${esc(x)}">${esc(x)}</button>`).join('') : ''}</div><p style="margin:10px 0 0;color:var(--dim);font-size:13px">${esc(c.kim)}. ${esc(c.ozet)}.</p></div>`);
  const im = kat.querySelector('.res img'), p = kat.querySelector('.res p'), r = $('f-r'); tasi(kat.querySelector('.res'), im);
  const dur = () => { clearInterval(oy); oy = null; if ($('f-o')) $('f-o').textContent = 'Son saatleri oynat'; }, goster = n => { i = Math.max(0, Math.min(K.length - 1, n)); const x = K[i]; r.value = i; if (x.im) { im.src = x.im.src; p.textContent = ''; $('f-t').textContent = `${gunAd(x.t)} ${sa(x.t)} çekildi`; } }, yuk = x => x.is || (x.is = Net.img(x.u).then(g => { x.im = g; }).catch(() => { x.yok = true; }));
  async function kur_() {
    const me = ++no; dur(); im.removeAttribute('src'); p.textContent = 'Uydudan alınıyor…'; const w = Math.min(1600, Math.round(innerWidth * Math.min(2.5, devicePixelRatio || 1)));
    if (c.tur === 'epic') { try { K = await epicListe(); } catch (e) { K = []; } } else { K = []; const s = sonKare(c); for (let n = 23; n >= 0; n--) { const t = s - n * 30 * 60000; K.push({ t, u: c.url(t, b && c.bolge[b], w) }); } }
    if (me !== no || !im.isConnected) return; for (let n = K.length - 1; n >= Math.max(0, K.length - 4); n--) { await yuk(K[n]); if (me !== no || !im.isConnected) return; if (K[n].im) { K = K.slice(0, n + 1); r.max = K.length - 1; goster(n); return; } } p.textContent = 'Görüntü alınamadı. Kaynak geçici olarak kapalı olabilir; internetini kontrol edip tekrar dene.'; $('f-t').textContent = '';
  }
  kat.querySelectorAll('[data-b]').forEach(z => { z.onclick = () => { b = z.dataset.b; kat.querySelectorAll('[data-b]').forEach(q => q.className = q === z ? 'ac' : ''); kur_(); }; if (z.dataset.b === b) z.className = 'ac'; });
  r.oninput = () => { dur(); const n = +r.value; yuk(K[n]).then(() => { if (+r.value === n) goster(n); }); };
  $('f-o').onclick = async () => { if (oy) { dur(); return; } const me = no, o = $('f-o'); let t = 0; await Promise.all(K.map(x => yuk(x).then(() => { if (o.isConnected) o.textContent = `Yükleniyor ${++t}/${K.length}`; }))); if (me !== no || !o.isConnected) return; K = K.filter(x => x.im); if (K.length < 2) { o.textContent = 'Eski kareler yok'; return; } r.max = K.length - 1; o.textContent = 'Durdur'; let bek = 0; i = 0; oy = setInterval(() => { if (i >= K.length - 1 && bek++ < 6) return; bek = 0; goster(i >= K.length - 1 ? 0 : i + 1); }, 170); };
  izle.son = () => { no++; clearInterval(oy); }; kur_();
}

/* ---------- arama ve ayarlar ---------- */
$('b-ara').onclick = () => {
  katAc(`<div class="k-ust"><input id="q" type="search" placeholder="Gezegen, yıldız, nebula, uydu ara" autocomplete="off" aria-label="Ara">${X}</div><ul class="lis" id="ql"></ul>`); uyduBasla(); if (Evren) Evren.yukle(); const q = $('q'), l = $('ql'), nm = s => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const ara = () => { const a = nm(q.value.trim()), R = [], as = a.replace(/\s/g, ''); aramaO = []; for (const id of ORDER) if (!a || nm(PLANETS[id].ad).includes(a)) R.push([PLANETS[id].renk, PLANETS[id].ad, PLANETS[id].tur, 'p', id]); const us = [...U.derin, ...U.liste].filter(u => a ? nm((u.uzun || '') + ' ' + u.ad + ' ' + u.id).includes(a) : u.bilgi).sort((x, y) => !!y.bilgi - !!x.bilgi).slice(0, 80); const gk = []; if (Evren) { const K = Evren.K, tut = o => { if (aramaO.some(x => x.ad === o.ad)) return; aramaO.push(o); gk.push([TUR[o.tur][1], o.ad, o.ad === o.id || /^HIP/.test(o.id) ? TUR[o.tur][0] : o.id, 'o', aramaO.length - 1]); }; if (a) { for (const o of K.dso) { if (gk.length > 40) break; if (nm(o.ad + ' ' + (o.en || '')).includes(a) || nm(o.id).replace(/\s/g, '') === as || (as.length > 4 && nm(o.id).replace(/\s/g, '').startsWith(as))) tut(o); } K.adli.filter(s => nm(s.ad).includes(a)).slice(0, 15).forEach(s => tut(Evren.yildizO(s.i))); if (a.length > 2) (K.gezL || []).filter(h => nm(h.ad).includes(a)).slice(0, 15).forEach(h => tut(Evren.konakO(h))); } else if (sekme === 'evren') K.dso.filter(o => o.on === 1).forEach(tut); }
    if (sekme === 'evren' && !a) { R.length = 0; us.length = 0; } for (const u of us) R.push([u.kat.renk, u.uzun || u.ad, u.kat.ad.split(' (')[0], 'u', u.id]); if (sekme === 'evren') R.unshift(...gk); else R.push(...gk); const son = a.length > 1 && Evren ? '<li><button class="tum" data-t="s">Tüm gök kataloğunda ara: ' + esc(q.value.trim()) + '</button></li>' : ''; l.innerHTML = R.length || son ? R.map(r => `<li><button data-t="${r[3]}" data-id="${r[4]}"><i style="background:rgb(${r[0].map(x => Math.round(x * 255)).join(',')})"></i>${esc(r[1])}<small>${esc(r[2])}</small></button></li>`).join('') + son : '<li class="not" style="padding:20px 0;color:var(--dim)">Sonuç yok. Aradığın uydunun katmanı kapalı olabilir; katmanlar düğmesinden aç.</li>'; }; q.oninput = ara; ara(); if (GENIS.matches) q.focus(); izle.ciz = null;
  l.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t === 's') { simAra(b, q.value.trim()); return; } katKapa(); if (b.dataset.t === 'o') { if (sekme !== 'evren') git('evren'); const o = aramaO[+b.dataset.id]; sec_({ t: 'o', o }); return; } if (b.dataset.t === 'p') { if (sekme !== 'gez') git('gez'); sec_({ t: 'p', id: b.dataset.id }); } else { if (sekme !== 'uydu') git('uydu'); const u = bulU(b.dataset.id); if (u) sec_({ t: 'u', u }); } };
};
$('b-ayar').onclick = () => {
  const say = c => c.yuk ? 'yükleniyor' : c.on && veri[c.id] ? fmt(U.liste.filter(u => u.kat === c).length + (c.id === 'tel' ? U.derin.length : 0)) : '', ozel = !(S.obs.ad in SEHIR);
  katAc(`<div class="k-ust"><div><b>Katmanlar ve ayarlar</b></div>${X}</div><div class="k-ic say"><h3 style="margin:4px 0 4px;font-size:15px;color:var(--dim);font-weight:500">Uydular</h3>${CATS.map(c => `<label><i style="background:rgb(${c.renk.map(x => Math.round(x * 255)).join(',')})"></i>${esc(c.ad)}<small data-n="${c.id}">${say(c)}</small><input type="checkbox" data-k="${c.id}" ${c.on ? 'checked' : ''}></label>`).join('')}
${Evren ? `<h3 style="margin:22px 0 4px;font-size:15px;color:var(--dim);font-weight:500">Evren</h3>${[['cizgi', 'Takımyıldız çizgileri'], ['foto', 'Yakınlaşınca gerçek fotoğraf'], ['ngc', 'NGC ve IC cisimleri (13 bin)'], ['gez', 'Ötegezegeni olan yıldızlar']].map(([k, a]) => `<label>${a}<input type="checkbox" data-e="${k}" ${Evren.ay[k] ? 'checked' : ''}></label>`).join('')}` : ''}<h3 style="margin:22px 0 4px;font-size:15px;color:var(--dim);font-weight:500">Görünüm</h3><label>Dünkü gerçek bulutlar (NASA)<input type="checkbox" id="a-b" ${S.bulut ? 'checked' : ''}></label><label>Gece görüşü (kırmızı ekran)<input type="checkbox" id="a-g" ${$('kizil').hidden ? '' : 'checked'}></label>
<h3 style="margin:22px 0 4px;font-size:15px;color:var(--dim);font-weight:500">Gözlem yerim</h3><div class="sat">Şehir<select id="a-s">${Object.keys(SEHIR).map(s => `<option ${s === S.obs.ad ? 'selected' : ''}>${s}</option>`).join('')}<option value="*" ${ozel ? 'selected' : ''}>Enlem / boylam gir</option></select></div><div class="sat" id="a-o" ${ozel ? '' : 'hidden'}><span style="flex:1">Enlem, boylam</span><input type="number" step="0.01" id="a-la" value="${S.obs.lat}" aria-label="Enlem"><input type="number" step="0.01" id="a-lo" value="${S.obs.lon}" aria-label="Boylam"></div>
<p style="color:var(--dim);font-size:13px;margin:22px 0 0;line-height:1.55">Veri: CelesTrak (yörüngeler), NASA JPL Horizons ve Görüntü Kütüphanesi, NASA GIBS, NOAA, EUMETSAT, NICT/JMA, Vikipedi. Yıldızlar ve derin uzay: ESA Hipparcos ve Gaia DR3 (ESA/Gaia/DPAC), SIMBAD ve VizieR (CDS, Strasbourg), NASA/IPAC NED, NASA Exoplanet Archive, OpenNGC (CC BY-SA 4.0), 2MASS Redshift Survey, d3-celestial. Gökyüzü fotoğrafları: DSS2 (STScI/AURA), Pan-STARRS1, 2MASS, WISE, GALEX, Fermi; CDS hips2fits. Gezegen dokuları: Solar System Scope, CC BY 4.0.</p>${WEB ? '<div class="dug"><a href="Space-Atlas-Explorer.apk" download>Android uygulamasını indir</a><a href="${DEPO}" target="_blank" rel="noopener">Kaynak kod</a><a href="durum.html">Kaynak durumu</a></div>' : ''}</div>`);
  const yaz2 = () => CATS.forEach(c => { const e = kat.querySelector(`[data-n="${c.id}"]`); if (e) e.textContent = say(c); }); izle.ciz = yaz2;
  kat.querySelectorAll('[data-k]').forEach(i => i.onchange = () => { const c = katlar[i.dataset.k]; c.on = i.checked ? 1 : 0; Pref.set('kat', Object.fromEntries(CATS.map(x => [x.id, x.on]))); if (c.on && !(veri[c.id] && veri[c.id].t) && yuklendi) katYukle(c); else if (yuklendi) birlestir(); uyduBasla(); yaz2(); });
  kat.querySelectorAll('[data-e]').forEach(i => i.onchange = () => { Evren.ay[i.dataset.e] = i.checked; Pref.set('ev.' + i.dataset.e, i.checked); });
  $('a-b').onchange = e => { S.bulut = e.target.checked; Pref.set('bulut', S.bulut); if (S.bulut) Sahne.dokular(); }; $('a-g').onchange = e => { $('kizil').hidden = !e.target.checked; Pref.set('gece', e.target.checked); };
  const yer = o => { S.obs = o; Pref.set('yer', o); gokIlk = true; if (S.mod === 'gok') gokAc(); serit(); if (S.sec) (S.sec.t === 'p' ? gezegenPanel(S.sec.id) : S.sec.t === 'u' ? uyduPanel(S.sec.u) : S.sec.t === 'o' ? cisimPanel(S.sec.o) : 0); }; $('a-s').onchange = e => { const v = e.target.value; $('a-o').hidden = v !== '*'; if (v !== '*') yer({ ad: v, lat: SEHIR[v][0], lon: SEHIR[v][1] }); else ozelYer(); }; const ozelYer = () => { const la = +$('a-la').value, lo = +$('a-lo').value; if (Math.abs(la) <= 90 && Math.abs(lo) <= 180) yer({ ad: 'Konumum', lat: la, lon: lo }); }; $('a-la').onchange = $('a-lo').onchange = ozelYer;
};

/* Android geri tuşu: işlendiyse true */
window.geri = () => { if (!kat.hidden) { katKapa(); return true; } if (S.binis) { binisKapa(); return true; } if (ypDurum === 2) { ypAyar(1); return true; } if (S.sec || ypDurum) { sec_(null); return true; } if (sekme !== 'evren') { git('evren'); return true; } return false; };
document.addEventListener('visibilitychange', () => { if (!document.hidden && Saat.buAn) Sahne.izTazele(); });
addEventListener('resize', () => { if (ypDurum || !yp.style.transform) ypAyar(ypDurum); });
GENIS.addEventListener('change', () => ypAyar(ypDurum ? 1 : 0));
addEventListener('keydown', e => { if (e.key === 'Escape') window.geri(); else if (e.key === '/' && kat.hidden) { e.preventDefault(); $('b-ara').click(); } });
/* paylaşılabilir bağlantılar: #evren, #uydular, #canli, #gokyuzum */
const HASH = { gezegenler: ['gez', 'sistem'], gokyuzum: ['gez', 'gok'], uydular: ['uydu', 'kure'], harita: ['uydu', 'harita'], evren: ['evren', 'atlas'], 'evren-3d': ['evren', 'evren'], canli: ['canli'] };
addEventListener('hashchange', () => { const h = HASH[location.hash.slice(1)]; if (h) git(h[0], h[1]); });
$('kizil').hidden = !Pref.get('gece', false); $('serit').addEventListener('wheel', e => { $('serit').scrollLeft += e.deltaY; }, { passive: true });
{ const s = HASH[location.hash.slice(1)] || HASH.evren; /* uygulama her zaman gökyüzü atlasıyla açılır */ if (s[0] === 'canli') s.length = 1; git(SEG[s[0]] || s[0] === 'canli' ? s[0] : 'gez', SEG[s[0]] && s[1]); }
/* dil: ana dil İngilizce, düğme öteki dile geçirir */
$('dil').onclick = () => { const h = Object.keys(HASH).find(k => HASH[k][0] === sekme && (sekme === 'canli' || HASH[k][1] === S.mod)); Pref.set('dil', DIL === 'tr' ? 'en' : 'tr'); if (h) history.replaceState(null, '', '#' + h); location.reload(); };
Sahne.basla(); window.GK = { Evren, cisimPanel, simAra, S, U, git, sec_, izleAc, binisAc, bulU, Saat, ytBul, CANLI, gecisler, veri };
})();
