'use strict';
/* Ağ katmanı. Android'de /proxy yolunu uygulama kabuğu karşılar. Web'de (github.io) toplu veriler
   GitHub Actions'ın hazırladığı data/ klasöründen, anlık sorgular doğrudan kaynağından gelir.
   Veri IndexedDB'de saklanır. */
const WEB = !/^(appassets\.androidplatform\.net|127\.0\.0\.1)$/.test(location.hostname);
const Net = (() => {
  let db = null; const mem = {}, wait = {}, bad = {};
  const open = new Promise(r => { try { const q = indexedDB.open('gokkubbe', 1); q.onupgradeneeded = () => q.result.createObjectStore('c'); q.onsuccess = () => { db = q.result; r(); }; q.onerror = () => r(); } catch (e) { r(); } });
  const rd = k => open.then(() => new Promise(r => { if (!db) return r(mem[k]); try { const q = db.transaction('c').objectStore('c').get(k); q.onsuccess = () => r(q.result || mem[k]); q.onerror = () => r(mem[k]); } catch (e) { r(mem[k]); } }));
  const wr = (k, v) => { mem[k] = v; open.then(() => { try { db && db.transaction('c', 'readwrite').objectStore('c').put(v, k); } catch (e) { } }); };
  const px = u => WEB ? u : '/proxy?u=' + encodeURIComponent(u);
  /* bu adresin data/ klasöründeki karşılığı */
  function yerel(u) {
    let m; if ((m = u.match(/celestrak\.org.*[?&](GROUP|NAME|CATNR)=([^&]+)/))) return 'uydu-' + m[2].toLowerCase() + '.txt';
    if ((m = u.match(/horizons\.api.*COMMAND='-(\d+)'/))) return 'derin-' + m[1] + '.txt';
    if (/hip_main/.test(u)) return /Vmag=%3C/.test(u) ? 'parlak.txt' : 'yildiz.txt';
    if (/199\/26\/table3/.test(u)) return 'gokada.txt'; if (/OpenNGC/.test(u)) return 'ngc.txt'; if (/exoplanetarchive/.test(u)) return 'otegezegen.txt';
    return (m = u.match(/d3-celestial\/.*\/([\w.]+\.json)$/)) ? m[1] : null;
  }
  let liste = null, listeT = 0; const dizin = () => { if (!liste || Date.now() - listeT > 10 * 60000) { listeT = Date.now(); liste = fetch('data/liste.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({})); } return liste; };
  const kaynakT = {};
  async function webAl(u, sinyal) {
    const y = yerel(u), dogrudan = () => fetch(/wikipedia\.org\/w\/api/.test(u) ? u + '&origin=*' : u, { signal: sinyal }); if (!y) return dogrudan();
    const t = (await dizin())[y]; if (!t && /CATNR=/.test(u)) throw new Error('HTTP veri yok'); const bayat = t && /^uydu/.test(y) && Date.now() - t > 12 * 36e5;
    if (!t || bayat) try { const r = await dogrudan(); if (r.ok) { delete kaynakT[u]; return r; } } catch (e) { if (!t) throw e; }
    kaynakT[u] = t; return fetch('data/' + y + '?t=' + t, { signal: sinyal });
  }
  async function raw(u, sure) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), sure || 30000);
    try { const r = await (WEB ? webAl(u, c.signal) : fetch(px(u), { signal: c.signal })); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.text(); } finally { clearTimeout(t); }
  }
  /* ttl dakika. Dönen: {d, t, eski} — ağ yoksa saklanan eski veri */
  function text(u, ttl, dogru, sure) {
    if (wait[u]) return wait[u];
    return wait[u] = (async () => {
      const c = await rd(u);
      if (c && Date.now() - c.t < ttl * 60000) return { d: c.d, t: c.t };
      if (bad[u] && Date.now() - bad[u] < 15 * 60000) { if (c) return { d: c.d, t: c.t, eski: true }; throw new Error('Sunucu az önce yanıt vermedi'); }
      try { const d = await raw(u, sure || (dogru ? 45000 : 90000)), t = Math.min(Date.now(), kaynakT[u] || Infinity); if (dogru && !dogru(d)) throw new Error('HTTP içerik'); wr(u, { d, t }); delete bad[u]; return { d, t }; }
      catch (e) { if (/HTTP/.test(e.message)) bad[u] = Date.now(); if (c) return { d: c.d, t: c.t, eski: true }; throw e; }
    })().finally(() => { delete wait[u]; });
  }
  const json = async (u, ttl) => JSON.parse((await text(u, ttl)).d);
  function img(u, viaProxy) { return new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('görüntü yok')); if (WEB && viaProxy) i.crossOrigin = 'anonymous'; i.src = viaProxy ? px(u) : u; }); }
  /* Büyük dokular: blob olarak saklanır, çevrimdışı da açılır */
  async function tex(u, ttl) {
    const c = await rd('b:' + u); let b = c && c.d, taze = c && Date.now() - c.t < ttl * 60000;
    if (!taze) try { const r = await fetch(px(u)); if (!r.ok || !/image/.test(r.headers.get('content-type') || '')) throw new Error('doku'); b = await r.blob(); wr('b:' + u, { d: b, t: Date.now() }); } catch (e) { if (!b) throw e; }
    const o = URL.createObjectURL(b); try { return await img(o); } finally { setTimeout(() => URL.revokeObjectURL(o), 5000); }
  }
  /* Eski günlük dokuları temizle */
  const del = pre => open.then(() => { try { const s = db.transaction('c', 'readwrite').objectStore('c'), q = s.getAllKeys(); q.onsuccess = () => q.result.forEach(k => { if (String(k).startsWith('b:') && pre(String(k))) s.delete(k); }); } catch (e) { } });
  return { dizin, text, json, img, px, raw, tex, del };
})();
const Pref = { get(k, d) { try { const v = localStorage.getItem('gk.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('gk.' + k, JSON.stringify(v)); } catch (e) { } } };
