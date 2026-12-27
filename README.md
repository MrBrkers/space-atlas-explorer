# Space Atlas Explorer

**[mrbrkers.github.io/space-atlas-explorer](https://mrbrkers.github.io/space-atlas-explorer/)** · [Android uygulaması (APK)](indir/Space-Atlas-Explorer.apk)

![Space Atlas Explorer](web/paylasim.jpg)

*A 3D space explorer that runs in the browser: planets where they are right now, live satellite tracking, Earth from orbit, 118,000 stars and 13,000 nebulae, clusters and galaxies. Plain JavaScript and WebGL, no libraries, open data from NASA, ESA, NOAA and others. The interface is in Turkish.*

Gezegenlerin o anki konumunu, Dünya çevresindeki uyduları, uzaydan canlı görüntüleri ve Güneş Sistemi'nin ötesini tek yerde gösteren 3D uygulama. Tarayıcıda çalışır, kurulum istemez.

- **Gezegenler:** 3D güneş sistemi, "Gökyüzüm" ile bulunduğun şehirden şu an ne görünüyor, NASA fotoğrafları
- **Uydular:** ISS, Tiangong, Hubble, James Webb, Türksat, Göktürk, İMECE, hava uyduları, GPS ve Starlink; canlı konum, geçiş saatleri, uydudan bakış
- **Evren:** 118 bin yıldız, 13 bin nebula, küme ve gökada, ötegezegenler; yakınlaşınca gerçek teleskop fotoğrafı, 7 farklı ışıkta gökyüzü, 43 bin gökadalık 3D harita
- **Canlı:** ISS kameraları, Meteosat, GOES, Himawari ve DSCOVR görüntüleri

## Nasıl çalışıyor?

Dış kütüphane yok: WebGL katmanı, SGP4/SDP4 uydu hesabı ve gezegen hesapları düz JavaScript.

| Klasör | İçerik |
| --- | --- |
| `web/` | Sitenin ve Android uygulamasının ortak arayüzü |
| `betik/veri.py` | Tarayıcıdan okunamayan kaynakları toplar |
| `.github/workflows/yayin.yml` | 3 saatte bir verileri yeniler, siteyi `gh-pages` dalına koyar |
| `android/` | İnce Android kabuğu |
| `test/check.js` | Konum hesaplarını referans değerlerle karşılaştırır (`node test/check.js`) |

Yerelde denemek için: `cd web && python3 -m http.server 8000`, sonra `http://localhost:8000`. Yerelde `data/` klasörü olmadığı için bazı katmanlar boş kalabilir.

GitHub, 60 gün hareketsiz kalan depolarda zamanlanmış görevleri durdurabilir. Veriler eskirse Actions sekmesinden **Yayınla** görevini yeniden etkinleştir.

## Kaynaklar

CelesTrak · NASA JPL Horizons, Görüntü Kütüphanesi, GIBS, EPIC, Exoplanet Archive · NOAA · EUMETSAT · NICT/JMA · ESA Hipparcos ve Gaia DR3 (ESA/Gaia/DPAC) · SIMBAD, VizieR ve hips2fits (CDS, Strasbourg) · NASA/IPAC NED · OpenNGC (CC BY-SA 4.0) · 2MASS Redshift Survey · d3-celestial (BSD) · Vikipedi (CC BY-SA 4.0). Gökyüzü fotoğrafları: DSS2 (STScI/AURA), Pan-STARRS1, 2MASS, WISE, GALEX, Finkbeiner H-alfa, Fermi. Gezegen dokuları: Solar System Scope (CC BY 4.0).

Samanyolu diskinin 3D çizimi temsilîdir. Uzak gökadaların uzaklığı kırmızıya kaymadan hesaplanan yaklaşık değerdir.
