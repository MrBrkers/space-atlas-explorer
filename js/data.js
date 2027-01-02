'use strict';
/* Gezegenler. r: ekvator yarıçapı km, kutup: [RA, Dec, W0, W'], vr: sahnedeki yarıçap */
const PLANETS = {
  sun: { ad: 'Güneş', tur: 'Yıldız', renk: [1, .78, .36], r: 695700, vr: .95, kutup: [286.13, 63.87, 84.176, 14.1844],
    ozet: 'Güneş Sistemi kütlesinin yaklaşık %99,86’sını tek başına oluşturan sarı cüce yıldız. Çekirdeğinde her saniye yaklaşık 600 milyon ton hidrojen helyuma dönüşür.',
    bilgi: [['Çap', '1.391.400 km'], ['Yüzey sıcaklığı', '≈ 5.500 °C'], ['Çekirdek', '≈ 15 milyon °C'], ['Yaş', '≈ 4,6 milyar yıl'], ['Dönüş', '≈ 25 gün (ekvator)'], ['Işığı Dünya’ya', '≈ 8 dk 20 sn']],
    ilginc: 'Güneş’e çıplak gözle veya dürbünle asla bakma. Gözlem için onaylı güneş filtresi gerekir.', wiki: 'Güneş', foto: { ids: [], q: 'Solar Dynamics Observatory sun flare', c: 'GSFC' } },
  mercury: { ad: 'Merkür', tur: 'Kayaç gezegen', renk: [.72, .69, .66], r: 2440.5, vr: .16, kutup: [281.01, 61.41, 329.55, 6.1385025],
    ozet: 'Güneş’e en yakın ve en küçük gezegen. Isıyı tutacak bir atmosferi olmadığı için gündüzü ile gecesi arasında yaklaşık 600 °C fark vardır.',
    bilgi: [['Çap', '4.880 km'], ['Bir yıl', '88 gün'], ['Bir gün', '176 Dünya günü'], ['Uydu', 'Yok'], ['Sıcaklık', '−180 … 430 °C'], ['Kütle çekimi', '3,7 m/s²']],
    ilginc: 'Gökyüzünde Güneş’ten en çok 28° uzaklaşır; bu yüzden yalnızca alacakaranlıkta görülür.', wiki: 'Merkür', foto: { ids: ['PIA13823', 'PIA11403', 'PIA11219', 'PIA11769', 'PIA10942'], q: 'Mercury MESSENGER surface', c: 'JPL' } },
  venus: { ad: 'Venüs', tur: 'Kayaç gezegen', renk: [.96, .86, .62], r: 6051.8, vr: .24, kutup: [272.76, 67.16, 160.20, -1.4813688],
    ozet: 'Kalın karbondioksit atmosferi yüzünden Güneş Sistemi’nin en sıcak gezegeni. Güneş ve Ay’dan sonra gökyüzünün en parlak cismi; halk arasında Çoban Yıldızı denir.',
    bilgi: [['Çap', '12.104 km'], ['Bir yıl', '225 gün'], ['Bir gün', '117 Dünya günü'], ['Uydu', 'Yok'], ['Yüzey sıcaklığı', '≈ 465 °C'], ['Yüzey basıncı', 'Dünya’nın 92 katı']],
    ilginc: 'Kendi ekseninde ters yönde döner: Güneş orada batıdan doğar.', wiki: 'Venüs', foto: { ids: ['PIA23791', 'PIA00104', 'PIA00271', 'PIA00478'], q: 'Venus Magellan volcano', c: 'JPL' } },
  earth: { ad: 'Dünya', tur: 'Kayaç gezegen', renk: [.45, .72, 1], r: 6378.1, vr: .25, kutup: [0, 90, 190.147, 360.9856235],
    ozet: 'Yüzeyinde sıvı su ve yaşam bulunduğu bilinen tek yer. Yüzeyinin yaklaşık %71’i okyanuslarla kaplıdır.',
    bilgi: [['Çap', '12.756 km'], ['Bir yıl', '365,25 gün'], ['Bir gün', '24 saat'], ['Uydu', '1 (Ay)'], ['Ortalama sıcaklık', '≈ 15 °C'], ['Güneş’e uzaklık', '149,6 milyon km']],
    ilginc: 'Çevresindeki uyduları canlı görmek için alttaki Uydular sekmesine geç.', wiki: 'Dünya', foto: { ids: [], q: 'Blue Marble Earth', c: 'GSFC' } },
  moon: { ad: 'Ay', tur: 'Dünya’nın uydusu', renk: [.86, .85, .82], r: 1737.4, vr: .085, kutup: null,
    ozet: 'Dünya’nın tek doğal uydusu. Kendi dönüşü ile dolanımı eşit sürdüğü için bize hep aynı yüzünü gösterir.',
    bilgi: [['Çap', '3.475 km'], ['Dolanım', '27,3 gün'], ['Evre döngüsü', '29,5 gün'], ['Ortalama uzaklık', '384.400 km'], ['Sıcaklık', '−173 … 127 °C'], ['Kütle çekimi', '1,62 m/s²']],
    ilginc: 'Her yıl Dünya’dan yaklaşık 3,8 cm uzaklaşıyor.', wiki: 'Ay', foto: { ids: [], q: 'full moon Lunar Reconnaissance', c: 'GSFC' } },
  mars: { ad: 'Mars', tur: 'Kayaç gezegen', renk: [.95, .52, .33], r: 3396.2, vr: .19, kutup: [317.68, 52.89, 176.630, 350.89198226],
    ozet: 'Demir oksitli tozu nedeniyle kırmızı görünür. Güneş Sistemi’nin bilinen en yüksek volkanı Olympus Mons (≈ 22 km) buradadır.',
    bilgi: [['Çap', '6.792 km'], ['Bir yıl', '687 gün'], ['Bir gün', '24 sa 39 dk'], ['Uydu', '2 (Phobos, Deimos)'], ['Ortalama sıcaklık', '≈ −63 °C'], ['Kütle çekimi', '3,71 m/s²']],
    ilginc: 'Yaklaşık 26 ayda bir Dünya’ya yaklaşır ve belirgin biçimde parlaklaşır.', wiki: 'Mars', foto: { ids: ['PIA00407', 'PIA01588', 'PIA03755'], q: 'Mars Curiosity panorama', c: 'JPL' } },
  jupiter: { ad: 'Jüpiter', tur: 'Gaz devi', renk: [.93, .78, .62], r: 71492, vr: .66, kutup: [268.06, 64.50, 284.95, 870.536],
    ozet: 'Güneş Sistemi’nin en büyük gezegeni. Büyük Kırmızı Leke, Dünya’dan daha geniş ve en az 150 yıldır izlenen dev bir fırtınadır.',
    bilgi: [['Çap', '142.984 km'], ['Bir yıl', '11,9 yıl'], ['Bir gün', '9 sa 56 dk'], ['Uydu', '95’ten fazla'], ['Bulut tepesi', '≈ −110 °C'], ['Kütle', 'Dünya’nın 318 katı']],
    ilginc: 'Küçük bir dürbünle dört büyük uydusunu (Io, Europa, Ganymede, Callisto) görebilirsin.', wiki: 'Jüpiter', foto: { ids: ['PIA25016', 'PIA25013', 'PIA26077', 'PIA22965'], q: 'Jupiter Juno clouds', c: 'JPL' } },
  saturn: { ad: 'Satürn', tur: 'Gaz devi', renk: [.95, .85, .64], r: 60268, vr: .55, kutup: [40.589, 83.537, 38.90, 810.7939024],
    ozet: 'Büyük ölçüde su buzundan oluşan halkalarıyla tanınır. Halkalar yüz binlerce kilometre genişlikte ama çoğu yerde yalnızca 10 metre kadar kalındır.',
    bilgi: [['Çap', '120.536 km'], ['Bir yıl', '29,4 yıl'], ['Bir gün', '10 sa 33 dk'], ['Uydu', '270’ten fazla'], ['Bulut tepesi', '≈ −140 °C'], ['Yoğunluk', '0,69 g/cm³ (sudan az)']],
    ilginc: 'Halkaları görmek için 25–30 kat büyüten küçük bir teleskop yeter.', wiki: 'Satürn', foto: { ids: ['PIA08206', 'PIA06606', 'PIA05437', 'PIA06423'], q: 'Saturn Cassini rings', c: 'JPL' } },
  uranus: { ad: 'Uranüs', tur: 'Buz devi', renk: [.66, .90, .92], r: 25559, vr: .38, kutup: [257.311, -15.175, 203.81, -501.1600928],
    ozet: 'Ekseni yaklaşık 98° yatık olduğu için yörüngesinde adeta yuvarlanarak ilerler. Camgöbeği rengini atmosferindeki metan verir.',
    bilgi: [['Çap', '51.118 km'], ['Bir yıl', '84 yıl'], ['Bir gün', '17 sa 14 dk'], ['Uydu', '28’den fazla'], ['Bulut tepesi', '≈ −195 °C'], ['Ziyaret eden', 'Voyager 2 (1986)']],
    ilginc: 'Çok karanlık bir gökyüzünde çıplak gözle görünme sınırındadır; dürbünle rahat bulunur.', wiki: 'Uranüs', foto: { ids: ['PIA18182', 'PIA00346', 'PIA00032', 'PIA00143', 'PIA01280'], q: 'Uranus Voyager', c: 'JPL' } },
  neptune: { ad: 'Neptün', tur: 'Buz devi', renk: [.45, .60, 1], r: 24764, vr: .37, kutup: [299.36, 43.46, 249.978, 541.1397757],
    ozet: 'Güneş’e en uzak gezegen. Saatte 2.000 km’ye varan rüzgârlarıyla Güneş Sistemi’nin en rüzgârlı dünyasıdır.',
    bilgi: [['Çap', '49.528 km'], ['Bir yıl', '165 yıl'], ['Bir gün', '16 sa 6 dk'], ['Uydu', '16'], ['Bulut tepesi', '≈ −200 °C'], ['Ziyaret eden', 'Voyager 2 (1989)']],
    ilginc: 'Çıplak gözle görünmez. 1846’da önce hesapla yeri bulundu, sonra teleskopla görüldü.', wiki: 'Neptün', foto: { ids: ['PIA01996', 'PIA02215', 'PIA00049', 'PIA02210'], q: 'Neptune Triton Voyager', c: 'JPL' } }
};
const ORDER = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

/* Uydu katmanları. src: CelesTrak sorguları */
const CATS = [
  { id: 'ist', ad: 'Uzay istasyonları', renk: [1, .86, .45], src: ['GROUP=stations'], on: 1, boy: 9 },
  { id: 'tel', ad: 'Teleskoplar ve bilim', renk: [.80, .67, 1], src: ['GROUP=science'], on: 1, boy: 7 },
  { id: 'tr', ad: 'Türk uyduları', renk: [1, .40, .36], src: ['NAME=TURKSAT', 'NAME=GOKTURK', 'NAME=IMECE'], on: 1, boy: 8 },
  { id: 'hava', ad: 'Hava durumu', renk: [.49, .80, 1], src: ['GROUP=weather'], on: 1, boy: 5.5 },
  { id: 'yer', ad: 'Yer gözlem', renk: [.93, .66, .45], src: ['GROUP=resource'], on: 0, boy: 5 },
  { id: 'gnss', ad: 'Konumlama (GPS, Galileo…)', renk: [.55, .90, .64], src: ['GROUP=gnss'], on: 0, boy: 5 },
  { id: 'geo', ad: 'Haberleşme (yer durağan)', renk: [.97, .60, .78], src: ['GROUP=geo'], on: 0, boy: 4 },
  { id: 'vis', ad: 'Gökte en parlak 100+', renk: [.95, .94, .91], src: ['GROUP=visual'], on: 0, boy: 5 },
  { id: 'star', ad: 'Starlink (binlerce)', renk: [.62, .65, .76], src: ['GROUP=starlink'], on: 0, boy: 2.6 }
];

/* Bilinen uydular */
const SATS = {
  25544: { ad: 'Uluslararası Uzay İstasyonu', kisa: 'ISS', canli: ['iss-hd', 'sen', 'iss'], wiki: 'Uluslararası Uzay İstasyonu', q: 'International Space Station flyaround', ozet: 'Kasım 2000’den beri kesintisiz mürettebat barındıran, futbol sahası büyüklüğünde laboratuvar. Dünya’yı yaklaşık 93 dakikada bir turlar.' },
  48274: { ad: 'Tiangong Uzay İstasyonu', kisa: 'Tiangong', wiki: 'Tiangong uzay istasyonu', ozet: 'Çin’in üç modüllü, kalıcı mürettebatlı uzay istasyonu. Çekirdek modülü Tianhe Nisan 2021’de fırlatıldı.' },
  20580: { ad: 'Hubble Uzay Teleskobu', kisa: 'Hubble', wiki: 'Hubble Uzay Teleskobu', q: 'Hubble Space Telescope deployment orbit', q2: 'Hubble galaxy nebula', ozet: '1990’dan beri çalışan 2,4 metre aynalı teleskop. Görünür ve morötesi ışıkta 1,5 milyondan fazla gözlem yaptı.' },
  25867: { ad: 'Chandra X-ışını Gözlemevi', kisa: 'Chandra', wiki: 'Chandra X-ışını Gözlemevi', q: 'Chandra X-ray supernova remnant', ozet: 'Kara delikler, süpernova kalıntıları ve gökada kümelerinden gelen X-ışınlarını görüntüler. Çok basık yörüngesi onu 130.000 km’nin ötesine taşır.' },
  25989: { ad: 'XMM-Newton', kisa: 'XMM-Newton', ozet: 'ESA’nın X-ışını gözlemevi. 1999’dan beri 48 saatlik basık bir yörüngede çalışıyor.' },
  28485: { ad: 'Swift Gözlemevi', kisa: 'Swift', q: 'Swift observatory gamma-ray burst', ozet: 'Gama ışını patlamalarını yakalayıp birkaç dakika içinde teleskoplarını o yöne çeviren gözlemevi.' },
  33053: { ad: 'Fermi Gama Işını Teleskobu', kisa: 'Fermi', q: 'Fermi gamma-ray sky', ozet: 'Gökyüzünün tamamını yaklaşık 3 saatte bir gama ışınlarında tarar.' },
  38358: { ad: 'NuSTAR', kisa: 'NuSTAR', q: 'NuSTAR black hole', ozet: 'Yüksek enerjili X-ışınlarını odaklayabilen ilk yörünge teleskobu. Kara deliklerin çevresini inceler.' },
  43435: { ad: 'TESS', kisa: 'TESS', q: 'TESS exoplanet', ozet: 'Yıldızların önünden geçen ötegezegenleri arar. Ay ile 2:1 rezonanslı, 13,7 günlük bir yörüngede dolanır.' },
  44874: { ad: 'CHEOPS', kisa: 'CHEOPS', ozet: 'Bilinen ötegezegenlerin boyutunu hassas biçimde ölçen ESA teleskobu.' },
  49954: { ad: 'IXPE', kisa: 'IXPE', q: 'IXPE X-ray polarimetry', ozet: 'X-ışınlarının kutuplanmasını ölçerek nötron yıldızı ve kara delik çevresindeki manyetik alanları inceler.' },
  57800: { ad: 'XRISM', kisa: 'XRISM', ozet: 'JAXA ve NASA’nın yüksek çözünürlüklü X-ışını tayf gözlemevi (2023).' },
  60133: { ad: 'GOES-19 (GOES-East)', kisa: 'GOES-19', canli: ['goes19'], q: 'GOES satellite', ozet: '75,2° batı üzerinde sabit durur. Amerika kıtasını ve Atlantik’i 10 dakikada bir görüntüler.' },
  51850: { ad: 'GOES-18 (GOES-West)', kisa: 'GOES-18', canli: ['goes18'], ozet: '137° batı üzerinde sabit durur. Pasifik ve Kuzey Amerika’nın batısını izler.' },
  41836: { ad: 'Himawari-9', kisa: 'Himawari-9', canli: ['himawari'], ozet: 'Japonya Meteoroloji Ajansı’nın 140,7° doğudaki uydusu. Asya–Pasifik yarımküresini 10 dakikada bir çeker.' },
  54743: { ad: 'Meteosat-12 (MTG-I1)', kisa: 'Meteosat-12', canli: ['meteosat'], ozet: 'Avrupa, Afrika ve Türkiye’yi 0° boylamdan 10 dakikada bir görüntüleyen yeni nesil hava uydusu.' },
  25994: { ad: 'Terra', kisa: 'Terra', q: 'Terra MODIS', ozet: 'NASA’nın 1999’dan beri kara, deniz ve atmosferi izleyen yer gözlem uydusu.' },
  27424: { ad: 'Aqua', kisa: 'Aqua', q: 'Aqua MODIS', ozet: 'Su döngüsünü izleyen NASA uydusu: okyanus, bulut, kar ve buz.' },
  43013: { ad: 'NOAA-20', kisa: 'NOAA-20', ozet: 'Bu uygulamadaki “dünkü gerçek bulutlar” katmanını çeken kutupsal hava uydusu.' },
  39084: { ad: 'Landsat 8', kisa: 'Landsat 8', q: 'Landsat 8', ozet: 'Yeryüzünü 16 günde bir baştan sona 30 metre çözünürlükle görüntüler.' },
  49260: { ad: 'Landsat 9', kisa: 'Landsat 9', q: 'Landsat 9', ozet: 'Landsat 8’in ikizi. İkisi birlikte her yeri 8 günde bir görüntüler.' },
  60233: { ad: 'Türksat 6A', kisa: 'Türksat 6A', wiki: 'Türksat 6A', ozet: 'Türkiye’nin yerli üretim ilk haberleşme uydusu. Temmuz 2024’te fırlatıldı, 42° doğuda görev yapıyor.' },
  47306: { ad: 'Türksat 5A', kisa: 'Türksat 5A', wiki: 'Türksat 5A', ozet: 'Ocak 2021’de fırlatılan haberleşme uydusu; 31° doğuda duruyor.' },
  50212: { ad: 'Türksat 5B', kisa: 'Türksat 5B', wiki: 'Türksat 5B', ozet: 'Aralık 2021’de fırlatılan yüksek kapasiteli Ka-bant uydusu; 42° doğuda.' },
  39522: { ad: 'Türksat 4A', kisa: 'Türksat 4A', wiki: 'Türksat 4A', ozet: 'Şubat 2014’te fırlatıldı. 42° doğudan televizyon ve veri yayını yapıyor.' },
  40984: { ad: 'Türksat 4B', kisa: 'Türksat 4B', wiki: 'Türksat 4B', ozet: 'Ekim 2015’te fırlatılan haberleşme uydusu.' },
  33056: { ad: 'Türksat 3A', kisa: 'Türksat 3A', wiki: 'Türksat 3A', ozet: 'Haziran 2008’de fırlatılan haberleşme uydusu.' },
  39152: { ad: 'TURKSAT-3USat', kisa: '3USat', ozet: 'İTÜ’de geliştirilen, 2013’te fırlatılan küp uydu.' },
  39030: { ad: 'Göktürk-2', kisa: 'Göktürk-2', wiki: 'Göktürk-2', ozet: 'TÜBİTAK UZAY ve TUSAŞ’ın geliştirdiği yer gözlem uydusu. 18 Aralık 2012’de fırlatıldı.' },
  41875: { ad: 'Göktürk-1', kisa: 'Göktürk-1', wiki: 'Göktürk-1', ozet: 'Yüksek çözünürlüklü yer gözlem uydusu. 5 Aralık 2016’da fırlatıldı.' },
  56178: { ad: 'İMECE', kisa: 'İMECE', wiki: 'İMECE', ozet: 'Türkiye’nin yerli metre altı çözünürlüklü ilk yer gözlem uydusu. Nisan 2023’te fırlatıldı.' }
};
const TELESKOP_ID = [20580, 25867, 25989, 28485, 33053, 38358, 43435, 49954, 57800];
/* Dünya yörüngesinde olmayan, konumu JPL Horizons'tan alınanlar */
const DERIN = [
  { id: 'd-170', cmd: '-170', ad: 'James Webb Uzay Teleskobu', kisa: 'James Webb', wiki: 'James Webb Uzay Teleskobu', q: 'James Webb first images', ozet: '6,5 metrelik altın kaplı aynasıyla kızılötesinde gözlem yapar. Dünya’dan yaklaşık 1,5 milyon km ötede, L2 noktası çevresinde dolanır.' },
  { id: 'd-211', cmd: '-211', ad: 'Nancy Grace Roman Teleskobu', kisa: 'Roman', q: 'Nancy Grace Roman Space Telescope', ozet: '2026’da fırlatıldı. Hubble keskinliğinde ama ondan yaklaşık 100 kat geniş bir alanı tek karede görüntüler.' },
  { id: 'd-680', cmd: '-680', ad: 'Euclid', kisa: 'Euclid', q: 'Euclid space telescope', ozet: 'ESA’nın karanlık madde ve karanlık enerjiyi araştıran geniş alanlı teleskobu (2023). L2 çevresinde.' },
  { id: 'd-21', cmd: '-21', ad: 'SOHO', kisa: 'SOHO', q: 'SOHO sun', ozet: 'Güneş’i 1995’ten beri kesintisiz izleyen gözlemevi. Güneş yönünde, L1 noktası çevresinde.' }
];

/* Canlı kaynaklar */
const CANLI = {
  'iss-hd': { ad: 'ISS dış kameraları', kim: 'NASA', tur: 'video', norad: 25544, yt: '1NnJYU17ulc', kanal: 'nasa', re: /High-Definition/i, ozet: 'İstasyonun dışındaki kameralardan Dünya' },
  'sen': { ad: 'ISS 4K Dünya kamerası', kim: 'Sen', tur: 'video', norad: 25544, yt: 'fO9e9jnhYK8', kanal: 'sen', ozet: 'Columbus modülündeki 4K kameralar' },
  'iss': { ad: 'ISS iç ve dış kameralar', kim: 'NASA', tur: 'video', norad: 25544, yt: '-7rurBIgjgw', kanal: 'nasa', re: /^Live Video/i, ozet: 'Mürettebat çalışırken içeriden, diğer zamanlarda dışarıdan görüntü' },
  'meteosat': { ad: 'Meteosat-12', kim: 'EUMETSAT', tur: 'foto', norad: 54743, dk: 10, gecikme: 35, bolge: { 'Türkiye': [33, 23, 45, 47], 'Avrupa': [32, -14, 66, 46], 'Tüm görüş': [-68, -68, 68, 68] },
    url: (t, b, w) => { const [s, wst, n, e] = b, W = w, H = Math.round(w * (n - s) / (e - wst) * (e - wst < 40 ? 1.28 : 1)); return `https://view.eumetsat.int/geoserver/ows?service=WMS&request=GetMap&version=1.3.0&layers=mtg_fd:rgb_geocolour,backgrounds:ne_10m_coastline,backgrounds:ne_boundary_lines_land&styles=&format=image/jpeg&crs=EPSG:4326&bbox=${b.join(',')}&width=${W}&height=${H}&time=${new Date(t).toISOString()}`; }, ozet: 'Türkiye, Avrupa ve Afrika · 10 dakikada bir' },
  'goes19': { ad: 'GOES-19', kim: 'NOAA', tur: 'foto', norad: 60133, dk: 10, gecikme: 30, url: (t, b, w) => goes(19, t, w), ozet: 'Amerika ve Atlantik · 10 dakikada bir' },
  'goes18': { ad: 'GOES-18', kim: 'NOAA', tur: 'foto', norad: 51850, dk: 10, gecikme: 30, url: (t, b, w) => goes(18, t, w), ozet: 'Pasifik ve batı Amerika · 10 dakikada bir' },
  'himawari': { ad: 'Himawari-9', kim: 'JMA / NICT', tur: 'foto', norad: 41836, dk: 10, gecikme: 60, url: (t) => { const d = new Date(t), p = x => String(x).padStart(2, '0'); return `https://himawari8-dl.nict.go.jp/himawari8/img/D531106/1d/550/${d.getUTCFullYear()}/${p(d.getUTCMonth() + 1)}/${p(d.getUTCDate())}/${p(d.getUTCHours())}${p(d.getUTCMinutes())}00_0_0.png`; }, ozet: 'Asya, Avustralya ve Pasifik · 10 dakikada bir, gece tarafı siyah' },
  'epic': { ad: 'DSCOVR EPIC', kim: 'NASA', tur: 'epic', ozet: '1,5 milyon km öteden Dünya’nın tamamı · 1–3 gün gecikmeli' }
};
function goes(n, t, w) {
  const d = new Date(t), p = (x, k) => String(x).padStart(k, '0'), gun = Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5), s = w > 700 ? '1808x1808' : w > 400 ? '678x678' : '339x339';
  return `https://cdn.star.nesdis.noaa.gov/GOES${n}/ABI/FD/GEOCOLOR/${d.getUTCFullYear()}${p(gun, 3)}${p(d.getUTCHours(), 2)}${p(d.getUTCMinutes(), 2)}_GOES${n}-ABI-FD-GEOCOLOR-${s}.jpg`;
}

/* Gözlem yerleri */
const SEHIR = { 'İstanbul': [41.01, 28.98], 'Ankara': [39.93, 32.86], 'İzmir': [38.42, 27.14], 'Kocaeli': [40.77, 29.94], 'Bursa': [40.19, 29.06], 'Antalya': [36.90, 30.70], 'Konya': [37.87, 32.48], 'Adana': [37.00, 35.32], 'Gaziantep': [37.07, 37.38], 'Şanlıurfa': [37.16, 38.80], 'Diyarbakır': [37.91, 40.24], 'Kayseri': [38.72, 35.49], 'Eskişehir': [39.78, 30.52], 'Samsun': [41.29, 36.33], 'Trabzon': [41.00, 39.72], 'Erzurum': [39.90, 41.27], 'Van': [38.50, 43.38], 'Malatya': [38.35, 38.31], 'Sivas': [39.75, 37.02], 'Denizli': [37.78, 29.09], 'Muğla': [37.22, 28.36], 'Çanakkale': [40.15, 26.41], 'Edirne': [41.68, 26.56], 'Mersin': [36.80, 34.63], 'Hatay': [36.20, 36.16] };
/* Uydunun altındaki yeri tarif etmek için */
const YERLER = [['Ankara', 39.9, 32.9], ['İstanbul', 41, 29], ['Atina', 38, 23.7], ['Roma', 41.9, 12.5], ['Madrid', 40.4, -3.7], ['Paris', 48.9, 2.4], ['Londra', 51.5, -.1], ['Berlin', 52.5, 13.4], ['Stockholm', 59.3, 18.1], ['Moskova', 55.8, 37.6], ['Kiev', 50.5, 30.5], ['Bakü', 40.4, 49.9], ['Tahran', 35.7, 51.4], ['Bağdat', 33.3, 44.4], ['Riyad', 24.7, 46.7], ['Kahire', 30, 31.2], ['Hartum', 15.6, 32.5], ['Addis Ababa', 9, 38.7], ['Nairobi', -1.3, 36.8], ['Kinşasa', -4.3, 15.3], ['Lagos', 6.5, 3.4], ['Dakar', 14.7, -17.5], ['Cezayir', 36.8, 3.1], ['Trablus', 32.9, 13.2], ['Tamanrasset', 22.8, 5.5], ['Luanda', -8.8, 13.2], ['Cape Town', -33.9, 18.4], ['Johannesburg', -26.2, 28], ['Antananarivo', -18.9, 47.5], ['Karaçi', 24.9, 67], ['Delhi', 28.6, 77.2], ['Mumbai', 19.1, 72.9], ['Kolombo', 6.9, 79.9], ['Dakka', 23.8, 90.4], ['Taşkent', 41.3, 69.2], ['Astana', 51.2, 71.4], ['Novosibirsk', 55, 82.9], ['Yakutsk', 62, 129.7], ['Ulan Batur', 47.9, 106.9], ['Lhasa', 29.7, 91.1], ['Urumçi', 43.8, 87.6], ['Pekin', 39.9, 116.4], ['Şanghay', 31.2, 121.5], ['Hong Kong', 22.3, 114.2], ['Bangkok', 13.8, 100.5], ['Singapur', 1.3, 103.8], ['Cakarta', -6.2, 106.8], ['Manila', 14.6, 121], ['Seul', 37.6, 127], ['Tokyo', 35.7, 139.7], ['Petropavlovsk', 53, 158.7], ['Port Moresby', -9.5, 147.2], ['Darwin', -12.5, 130.8], ['Perth', -32, 115.9], ['Alice Springs', -23.7, 133.9], ['Sidney', -33.9, 151.2], ['Auckland', -36.8, 174.8], ['Fiji', -17.8, 178], ['Tahiti', -17.6, -149.5], ['Honolulu', 21.3, -157.9], ['Anchorage', 61.2, -149.9], ['Vancouver', 49.3, -123.1], ['Los Angeles', 34.1, -118.2], ['Denver', 39.7, -105], ['Houston', 29.8, -95.4], ['Chicago', 41.9, -87.6], ['New York', 40.7, -74], ['Miami', 25.8, -80.2], ['Winnipeg', 49.9, -97.1], ['Québec', 46.8, -71.2], ['Nuuk', 64.2, -51.7], ['Reykjavik', 64.1, -21.9], ['Mexico City', 19.4, -99.1], ['Havana', 23.1, -82.4], ['Panama', 9, -79.5], ['Bogota', 4.7, -74.1], ['Lima', -12, -77], ['La Paz', -16.5, -68.1], ['Manaus', -3.1, -60], ['Recife', -8.1, -34.9], ['Rio de Janeiro', -22.9, -43.2], ['Buenos Aires', -34.6, -58.4], ['Santiago', -33.4, -70.7], ['Punta Arenas', -53.2, -70.9], ['Azor Adaları', 38.5, -28], ['Kanarya Adaları', 28.3, -16.5], ['Maldivler', 3.2, 73.2], ['Mauritius', -20.3, 57.5], ['Kerguelen', -49.4, 70.2], ['Paskalya Adası', -27.1, -109.4], ['Galapagos', -.7, -90.5], ['Svalbard', 78.2, 15.6]];

/* Parlak yıldızlar: ad, RA (saat), Dec, kadir */
const STARS = [['Sirius', 6.7525, -16.716, -1.46], ['Canopus', 6.3992, -52.696, -.74], ['Arcturus', 14.2610, 19.182, -.05], ['Vega', 18.6156, 38.784, .03], ['Capella', 5.2782, 45.998, .08], ['Rigel', 5.2423, -8.202, .13], ['Procyon', 7.6550, 5.225, .34], ['Betelgeuse', 5.9195, 7.407, .5], ['Achernar', 1.6286, -57.237, .46], ['Altair', 19.8464, 8.868, .76], ['Aldebaran', 4.5987, 16.509, .86], ['Antares', 16.4901, -26.432, .96], ['Spica', 13.4199, -11.161, .97], ['Pollux', 7.7553, 28.026, 1.14], ['Fomalhaut', 22.9608, -29.622, 1.16], ['Deneb', 20.6905, 45.280, 1.25], ['Regulus', 10.1395, 11.967, 1.35], ['Adhara', 6.9771, -28.972, 1.5], ['Castor', 7.5767, 31.888, 1.58], ['Shaula', 17.5601, -37.104, 1.62], ['Bellatrix', 5.4189, 6.350, 1.64], ['Elnath', 5.4382, 28.608, 1.65], ['Alnilam', 5.6036, -1.202, 1.69], ['Alnitak', 5.6793, -1.943, 1.77], ['Mintaka', 5.5334, -.299, 2.23], ['Saiph', 5.7959, -9.670, 2.09], ['Dubhe', 11.0621, 61.751, 1.79], ['Merak', 11.0307, 56.382, 2.37], ['Phecda', 11.8972, 53.695, 2.44], ['Megrez', 12.2571, 57.033, 3.31], ['Alioth', 12.9005, 55.960, 1.77], ['Mizar', 13.3988, 54.925, 2.27], ['Alkaid', 13.7923, 49.313, 1.86], ['Kutup Yıldızı', 2.5303, 89.264, 1.98], ['Mirfak', 3.4054, 49.861, 1.8], ['Algol', 3.1361, 40.957, 2.12], ['Hamal', 2.1196, 23.462, 2], ['Diphda', .7265, -17.987, 2.02], ['Alpheratz', .1398, 29.090, 2.06], ['Mirach', 1.1622, 35.621, 2.05], ['Almach', 2.0650, 42.330, 2.1], ['Schedar', .6751, 56.537, 2.23], ['Caph', .1530, 59.150, 2.27], ['Navi', .9451, 60.717, 2.47], ['Ruchbah', 1.4303, 60.235, 2.68], ['Segin', 1.9066, 63.670, 3.37], ['Alderamin', 21.3097, 62.586, 2.51], ['Sadr', 20.3705, 40.257, 2.2], ['Aljanah', 20.7702, 33.970, 2.48], ['Albireo', 19.5120, 27.960, 3.1], ['Fawaris', 19.7496, 45.131, 2.87], ['Sheliak', 18.8347, 33.363, 3.5], ['Sulafat', 18.9824, 32.690, 3.25], ['Rasalhague', 17.5822, 12.560, 2.08], ['Alphecca', 15.5781, 26.715, 2.23], ['Denebola', 11.8177, 14.572, 2.14], ['Algieba', 10.3329, 19.842, 2.28], ['Zosma', 11.2351, 20.524, 2.56], ['Alphard', 9.4598, -8.659, 1.98], ['Enif', 21.7364, 9.875, 2.39], ['Markab', 23.0794, 15.205, 2.49], ['Scheat', 23.0629, 28.083, 2.42], ['Algenib', .2206, 15.184, 2.83], ['Kaus Australis', 18.4029, -34.385, 1.85], ['Nunki', 18.9211, -26.297, 2.05], ['Dschubba', 16.0056, -22.622, 2.32], ['Sargas', 17.6220, -42.998, 1.87], ['Larawag', 16.8361, -34.293, 2.29], ['Mirzam', 6.3783, -17.956, 1.98], ['Wezen', 7.1399, -26.393, 1.84], ['Aludra', 7.4016, -29.303, 2.45], ['Alhena', 6.6285, 16.399, 1.92], ['Menkalinan', 5.9921, 44.947, 1.9], ['Ülker', 3.7914, 24.105, 1.6], ['Kochab', 14.8451, 74.156, 2.08], ['Eltanin', 17.9434, 51.489, 2.23], ['Zubeneschamali', 15.2835, -9.383, 2.61], ['Acrux', 12.4433, -63.099, .77], ['Hadar', 14.0637, -60.373, .61], ['Rigil Kentaurus', 14.6600, -60.834, -.27], ['Mimosa', 12.7954, -59.689, 1.25], ['Gacrux', 12.5194, -57.113, 1.63], ['Menkar', 3.0380, 4.090, 2.53]];
const TAKIM = { 'Büyük Ayı': 'Dubhe Merak Phecda Megrez Dubhe|Megrez Alioth Mizar Alkaid', 'Orion': 'Betelgeuse Bellatrix Mintaka Rigel Saiph Alnitak Betelgeuse|Mintaka Alnilam Alnitak', 'Kraliçe': 'Caph Schedar Navi Ruchbah Segin', 'Kuğu': 'Deneb Sadr Albireo|Fawaris Sadr Aljanah', 'Aslan': 'Regulus Algieba Zosma Denebola Regulus', 'Kanatlı At': 'Markab Scheat Alpheratz Algenib Markab Enif|Alpheratz Mirach Almach', 'İkizler': 'Castor Pollux Alhena Castor', 'Büyük Köpek': 'Mirzam Sirius Wezen Adhara|Wezen Aludra', 'Akrep': 'Dschubba Antares Larawag Sargas Shaula', 'Çalgı': 'Vega Sheliak Sulafat Vega', 'Arabacı': 'Capella Menkalinan Elnath Capella', 'Haç': 'Acrux Gacrux|Mimosa Acrux' };

/* İlk açılışta internet yoksa kullanılacak yedek (26 Aralık 2026 CelesTrak) */
const YEDEK = `OBJECT_NAME,OBJECT_ID,EPOCH,MEAN_MOTION,ECCENTRICITY,INCLINATION,RA_OF_ASC_NODE,ARG_OF_PERICENTER,MEAN_ANOMALY,NORAD_CAT_ID,BSTAR,CAT
ISS (ZARYA),1998-067A,2026-12-25T16:51:43.133184,15.4999616,0.00066468,51.6324,72.1812,167.1757,192.9402,25544,0.00011918023,ist
CSS (TIANHE),2021-035A,2026-12-25T17:31:34.987584,15.59449993,0.00056118,41.4681,237.9542,134.9924,225.137,48274,0.00012570584,ist
HST,1990-037B,2026-12-25T22:57:17.656704,15.32691147,0.0002357,28.4712,207.9513,112.5523,247.5322,20580,8.8455e-5,tel
TURKSAT 3A,2008-030B,2026-12-25T15:44:49.689888,1.0026827,0.00031165,0.0373,72.0027,208.7986,91.5861,33056,0,tr
TURKSAT 4A,2014-007A,2026-12-25T19:24:00.850752,1.00271958,0.00053026,0.0554,294.3587,345.8794,147.0758,39522,0,tr
TURKSAT 4B,2015-060A,2026-12-26T04:40:13.047744,1.00270821,0.0002266,0.0164,30.9655,251.0431,292.7167,40984,0,tr
TURKSAT 5A,2021-001A,2026-12-23T23:40:28.944768,1.0027135,3.405e-5,0.0242,62.2543,210.0471,206.2643,47306,0,tr
TURKSAT 5B,2021-126A,2026-12-24T22:53:13.780608,1.002709,0.00051303,0.0718,337.2522,327.8218,173.7002,50212,0,tr
TURKSAT 6A,2024-127A,2026-12-22T09:22:17.859072,1.00272406,0.00049564,0.0351,171.0962,80.6843,21.7514,60233,0,tr
GOKTURK 2,2012-073A,2026-12-26T04:26:49.645248,14.75689663,0.0002129,97.6706,187.9471,81.2812,278.864,39030,2.7384e-5,tr
GOKTURK 1A,2016-073A,2026-12-26T04:30:07.599744,14.62747544,0.0001226,98.1491,252.2902,78.0592,282.0747,41875,6.2242e-5,tr
IMECE,2023-054A,2026-12-26T03:56:37.869216,14.65961271,0.0008372,98.1125,262.6912,287.8303,72.1987,56178,3.504e-5,tr`;
