#!/usr/bin/env python3
"""Sitenin data/ klasörünü hazırlar.

Tarayıcılar, izin vermeyen sunuculardan veri okuyamaz (CORS). Bu betik GitHub Actions'ta
çalışır, verileri herkese bir kez indirir ve statik dosya olarak siteye koyar.
Bir kaynak yanıt vermezse yayındaki son dosya korunur.

Kullanım: python3 betik/veri.py CIKTI_KLASORU [YAYINDAKI_SITE_ADRESI]
"""
import csv, io, json, os, re, sys, time, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

CIKTI = sys.argv[1]
SITE = sys.argv[2].rstrip('/') if len(sys.argv) > 2 else ''
PROXY = os.environ.get('VERI_PROXY', '')          # yalnızca yerel test için
KIMLIK = 'Gokkubbe-web/1.2 (+https://github.com/MrBrkers/gokkubbe)'
SAAT, GUN = 3600, 86400
simdi = time.time()
liste, eski, sorun = {}, {}, []


def indir(url, sure=120, kimlik=KIMLIK):
    u = PROXY + urllib.parse.quote(url, safe='') if PROXY else url
    istek = urllib.request.Request(u, headers={'User-Agent': kimlik})
    with urllib.request.urlopen(istek, timeout=sure) as y:
        return y.read().decode('utf-8', 'replace')


def yaz(ad, metin, t):
    with open(os.path.join(CIKTI, ad), 'w', encoding='utf-8', newline='\n') as f:
        f.write(metin)
    liste[ad] = int(t * 1000)


def yayindaki(ad):
    """Yayındaki sitenin aynı dosyası (varsa)."""
    if not SITE or ad not in eski:
        return None
    try:
        with urllib.request.urlopen(f'{SITE}/data/{ad}', timeout=60) as y:
            return y.read().decode('utf-8')
    except Exception:
        return None


def hazirla(ad, adresler, uygun, omur, isle=None, deneme=2):
    """omur saniyeden yeni kopya varsa onu kullan, yoksa kaynaktan indir."""
    yas = simdi - eski.get(ad, 0) / 1000
    if yas < omur:
        m = yayindaki(ad)
        if m:
            yaz(ad, m, eski[ad] / 1000)
            print(f'  {ad}: yayındaki kopya yeterince yeni')
            return m
    hata = ''
    for _ in range(deneme):
        for url in adresler if isinstance(adresler, list) else [adresler]:
            try:
                m = indir(url)
                if not uygun(m):
                    raise ValueError('beklenmeyen içerik: ' + m[:80].replace('\n', ' '))
                if isle:
                    m = isle(m)
                yaz(ad, m, simdi)
                print(f'  {ad}: {len(m) // 1024} KB')
                return m
            except Exception as e:
                hata = f'{urllib.parse.urlparse(url).hostname}: {e}'
        time.sleep(4)
    m = yayindaki(ad)
    if m:
        yaz(ad, m, eski[ad] / 1000)
    sorun.append(f'{ad} ({hata}){"; eski kopya kullanıldı" if m else ""}')
    print('  SORUN', sorun[-1])
    return m


# ---------- CelesTrak: katman başına tek istek, en sık 2 saatte bir ----------
ALAN = 'OBJECT_NAME,OBJECT_ID,EPOCH,MEAN_MOTION,ECCENTRICITY,INCLINATION,RA_OF_ASC_NODE,ARG_OF_PERICENTER,MEAN_ANOMALY,NORAD_CAT_ID,BSTAR'.split(',')
CT = 'https://celestrak.org/NORAD/elements/gp.php?{}&FORMAT=csv'
TELESKOP = [20580, 25867, 25989, 28485, 33053, 38358, 43435, 49954, 57800]


def sade(metin):
    """Uygulamanın kullandığı sütunları bırak."""
    r = csv.DictReader(io.StringIO(metin))
    return ','.join(ALAN) + '\n' + ''.join(','.join(s[a].replace(',', ' ') for a in ALAN) + '\n' for s in r)


def uydular():
    uygun = lambda m: 'MEAN_MOTION' in m.split('\n', 1)[0]
    ust_uste = 0
    for sorgu in ['GROUP=stations', 'GROUP=science', 'NAME=TURKSAT', 'NAME=GOKTURK', 'NAME=IMECE', 'GROUP=weather',
                  'GROUP=resource', 'GROUP=gnss', 'GROUP=geo', 'GROUP=visual', 'GROUP=starlink']:
        ad = f'uydu-{sorgu.split("=")[1].lower()}.txt'
        # sunucu bizi engelliyorsa ısrar etme (CelesTrak kullanım kuralı)
        adres = [] if ust_uste >= 2 else CT.format(sorgu)
        m = hazirla(ad, adres, uygun, 2.4 * SAAT, sade, deneme=1)
        ust_uste = 0 if liste.get(ad, 0) >= int(simdi * 1000) else ust_uste + (simdi - eski.get(ad, 0) / 1000 >= 2.4 * SAAT)
        if sorgu == 'GROUP=science' and m and liste[ad] == int(simdi * 1000):
            var_ = {int(s['NORAD_CAT_ID']) for s in csv.DictReader(io.StringIO(m))}
            for no in TELESKOP:
                if no in var_:
                    continue
                try:
                    t = indir(CT.format(f'CATNR={no}'))
                    if uygun(t):
                        m += sade(t).split('\n', 1)[1]
                except Exception:
                    pass
            yaz(ad, m, simdi)


def derin():
    g = lambda x: (datetime.now(timezone.utc) + timedelta(days=x)).strftime('%Y-%m-%d')
    for no in (170, 211, 680, 21):
        u = ("https://ssd.jpl.nasa.gov/api/horizons.api?format=text&COMMAND='-%d'&OBJ_DATA='NO'&MAKE_EPHEM='YES'&EPHEM_TYPE='VECTORS'"
             "&CENTER='500@399'&START_TIME='%s'&STOP_TIME='%s'&STEP_SIZE='1d'&VEC_TABLE='1'&REF_PLANE='FRAME'&CSV_FORMAT='YES'") % (no, g(-1), g(6))
        hazirla(f'derin-{no}.txt', u, lambda m: '$$SOE' in m, 20 * SAAT, lambda m: '$$SOE' + m.split('$$SOE')[1].split('$$EOE')[0] + '$$EOE\n')


# ---------- büyük kataloglar: ayda bir ----------
VIZ = ['https://vizier.cfa.harvard.edu', 'https://vizier.idia.ac.za', 'https://vizier.cds.unistra.fr']


def tsv(metin):
    s = metin.split('\n')
    i = next((k for k, l in enumerate(s) if re.fullmatch(r'-+(\t-+)*\s*', l)), None)
    if i is None:
        raise ValueError('tablo yok')
    return [l.split('\t') for l in s[i + 1:] if l and l[0] != '#' and '\t' in l]


def tablo(satirlar, n):
    return '\t'.join(['---'] * n) + '\n' + ''.join('\t'.join(s) + '\n' for s in satirlar)


def yildizlar():
    def isle(m):
        r = []
        for s in tsv(m):
            if s[1].strip() and s[3].strip():
                r.append([s[0].strip(), f'{float(s[1]):.5f}', f'{float(s[2]):.5f}', s[3].strip(), s[4].strip(), s[5].strip() if len(s) > 5 else ''])
        if len(r) < 100000:
            raise ValueError(f'yalnızca {len(r)} yıldız')
        return tablo(r, 6)
    y = '/viz-bin/asu-tsv?-source=I/239/hip_main&-out=HIP,RAICRS,DEICRS,Vmag,Plx,B-V&-out.max=unlimited'
    m = hazirla('yildiz.txt', [v + y for v in VIZ], lambda m: '\t' in m, 30 * GUN, isle)
    if m:
        yaz('parlak.txt', tablo([s for s in tsv(m) if float(s[3]) < 6.6], 6), liste['yildiz.txt'] / 1000)


def gokadalar():
    def isle(m):
        r = [[f'{float(s[0]):.4f}', f'{float(s[1]):.4f}', s[2].strip()] for s in tsv(m) if s[2].strip()]
        if len(r) < 20000:
            raise ValueError(f'yalnızca {len(r)} gökada')
        return tablo(r, 3)
    y = '/viz-bin/asu-tsv?-source=J/ApJS/199/26/table3&-out=RAJ2000,DEJ2000,cz&-out.max=unlimited'
    hazirla('gokada.txt', [v + y for v in VIZ], lambda m: '\t' in m, 30 * GUN, isle)


def digerleri():
    GH = 'https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/'
    for ad in ('constellations.lines.json', 'constellations.json', 'starnames.json'):
        hazirla(ad, GH + ad, lambda m: m.lstrip()[:1] == '{', 30 * GUN, lambda m: json.dumps(json.loads(m), ensure_ascii=False, separators=(',', ':')))
    hazirla('ngc.txt', 'https://raw.githubusercontent.com/mattiaverga/OpenNGC/master/database_files/NGC.csv', lambda m: m.startswith('Name;Type;RA'), 30 * GUN)
    hazirla('otegezegen.txt', 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+pl_name,hostname,ra,dec,sy_dist,pl_rade,pl_bmasse,pl_orbper,pl_eqt,disc_year+from+pscomppars&format=csv',
            lambda m: 'pl_name' in m[:200], 3 * GUN)


def yayin():
    """YouTube canlı yayın kimlikleri değişebiliyor; bulunamazsa uygulamadaki kimlikler geçerli kalır."""
    T = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
    y = dict(eski.get('yayin') or {})
    try:
        h = indir('https://www.youtube.com/@NASA/streams', 40, T)
        ids = [(m.start(), m[1]) for m in re.finditer(r'"(?:videoId|contentId)":"([\w-]{11})"', h)]
        for m in re.finditer(r'(Live [^"\\]{0,60}International Space Station \(Official NASA Stream\))', h):
            yakin = min(ids, key=lambda i: abs(i[0] - m.start()), default=None)
            if yakin and abs(yakin[0] - m.start()) < 6000:
                y.setdefault('_', []).append(('iss-hd' if 'High-Definition' in m[1] else 'iss', yakin[1]))
        for k, v in reversed(y.pop('_', [])):
            y[k] = v
    except Exception as e:
        y.pop('_', None)
        print('  yayın (NASA):', e)
    try:
        m = re.search(r'rel="canonical" href="https://www\.youtube\.com/watch\?v=([\w-]{11})"', indir('https://www.youtube.com/channel/UCkvW_7kp9LJrztmgA4q4bJQ/live', 40, T))
        if m:
            y['sen'] = m[1]
    except Exception as e:
        print('  yayın (Sen):', e)
    liste['yayin'] = y


if __name__ == '__main__':
    os.makedirs(CIKTI, exist_ok=True)
    if SITE:
        try:
            with urllib.request.urlopen(f'{SITE}/data/liste.json?{int(simdi)}', timeout=30) as f:
                eski = json.load(f)
        except Exception as e:
            print('Yayında önceki veri yok:', e)
    for is_ in (uydular, derin, yildizlar, gokadalar, digerleri, yayin):
        print(is_.__name__)
        try:
            is_()
        except Exception as e:
            sorun.append(f'{is_.__name__}: {e}')
            print('  SORUN', e)
    with open(os.path.join(CIKTI, 'liste.json'), 'w', encoding='utf-8') as f:
        json.dump(liste, f)
    print(f'{len(liste) - 1} dosya hazır. ' + (f'{len(sorun)} sorun:\n- ' + '\n- '.join(sorun) if sorun else 'Sorun yok.'))
    ozet = os.environ.get('GITHUB_STEP_SUMMARY')
    if ozet:
        with open(ozet, 'a', encoding='utf-8') as f:
            f.write(f'### Veri\n{len(liste) - 1} dosya. ' + ('Sorunlar:\n' + ''.join(f'- {s}\n' for s in sorun) if sorun else 'Sorun yok.\n'))
