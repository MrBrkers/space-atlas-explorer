/* Gezegen, Güneş ve Ay konumları + gökyüzü koordinatları.
   Gezegenler: JPL yaklaşık Kepler öğeleri (1800-2050). Ay: Meeus'un kısaltılmış serisi. */
(function (g) {
'use strict';
const PI = Math.PI, D = PI / 180, TP = 2 * PI, AU = 149597870.7;
const EPS0 = 23.43929111 * D;
const EL = {
  mercury: [0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  venus: [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418],
  earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  mars: [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  jupiter: [5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
  uranus: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503, -0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
  neptune: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]
};
const jd = ms => ms / 86400000 + 2440587.5;
const jc = ms => (jd(ms) + 69.2 / 86400 - 2451545) / 36525;     // dünya zamanı (TT)
const len = v => Math.hypot(v[0], v[1], v[2]);

function kepler(a, e, I, w, O, M) {
  M = ((M % TP) + TP + PI) % TP - PI;
  let E = M + e * Math.sin(M);
  for (let k = 0; k < 8; k++) E += (M - (E - e * Math.sin(E))) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
  return [(cw * cO - sw * sO * cI) * x + (-sw * cO - cw * sO * cI) * y,
          (cw * sO + sw * cO * cI) * x + (-sw * sO + cw * cO * cI) * y, sw * sI * x + cw * sI * y];
}
function elems(n, T) { const q = EL[n]; return [0, 1, 2, 3, 4, 5].map(i => q[i] + q[i + 6] * T); }
/* Güneş merkezli, J2000 ekliptik, AB */
function helio(n, ms) {
  const [a, e, I, L, p, O] = elems(n, jc(ms));
  return kepler(a, e, I * D, (p - O) * D, O * D, (L - p) * D);
}
/* Yörünge çizgisi noktaları */
function orbit(n, ms, N) {
  const [a, e, I, , p, O] = elems(n, jc(ms)), r = [];
  for (let k = 0; k <= N; k++) {
    const E = k / N * TP, M = E - e * Math.sin(E);
    r.push(kepler(a, e, I * D, (p - O) * D, O * D, M));
  }
  return r;
}
/* Ay: yer merkezli, J2000 ekliptik, km */
const ML = [[0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],[0,1,0,0,-185116,48888],[0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],[2,-1,0,0,45758,-204586],[0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],[0,0,1,2,-12528,0],[0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],[2,1,-1,0,-7888,24208],[2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831],[2,0,2,0,3994,-10445],[4,0,0,0,3861,-11650],[2,0,-3,0,3665,14403]];
const MB = [[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200]];
function moon(ms) {
  const T = jc(ms);
  const Lp = 218.3164477 + 481267.88123421 * T, d = (297.8501921 + 445267.1114034 * T) * D, M = (357.5291092 + 35999.0502909 * T) * D,
        Mp = (134.9633964 + 477198.8675055 * T) * D, F = (93.2720950 + 483202.0175233 * T) * D, E = 1 - 0.002516 * T;
  let l = 0, r = 0, b = 0;
  for (const q of ML) { const a = q[0] * d + q[1] * M + q[2] * Mp + q[3] * F, k = q[1] ? E : 1; l += k * q[4] * Math.sin(a); r += k * q[5] * Math.cos(a); }
  for (const q of MB) b += (q[1] ? E : 1) * q[4] * Math.sin(q[0] * d + q[1] * M + q[2] * Mp + q[3] * F);
  const lon = (Lp + l / 1e6 - 1.396971 * T) * D, lat = b / 1e6 * D, R = 385000.56 + r / 1000;
  return [R * Math.cos(lat) * Math.cos(lon), R * Math.cos(lat) * Math.sin(lon), R * Math.sin(lat)];
}
/* Yer merkezli, J2000 ekliptik, AB; ışık süresi düzeltmeli */
function geo(n, ms) {
  if (n === 'moon') return moon(ms).map(x => x / AU);
  const T = jc(ms), eb = helio('earth', ms), mo = moon(ms).map(x => x / AU / 82.30057);
  const e = [eb[0] - mo[0], eb[1] - mo[1], eb[2] - mo[2]];
  if (n === 'sun') return e.map(x => -x);
  let p = helio(n, ms), v = [p[0] - e[0], p[1] - e[1], p[2] - e[2]];
  p = helio(n, ms - len(v) * 499.004784 * 1000);
  return [p[0] - e[0], p[1] - e[1], p[2] - e[2]];
}
/* J2000 ekliptik -> J2000 ekvator */
function eclToEq(v) { const c = Math.cos(EPS0), s = Math.sin(EPS0); return [v[0], c * v[1] - s * v[2], s * v[1] + c * v[2]]; }
function eqToEcl(v) { const c = Math.cos(EPS0), s = Math.sin(EPS0); return [v[0], c * v[1] + s * v[2], -s * v[1] + c * v[2]]; }
/* J2000 ekvator -> günün ortalama ekvatoru (presesyon; TEME ile pratikte aynı) */
function precess(v, ms) {
  const T = jc(ms), s = D / 3600, z1 = (2306.2181 * T + 0.30188 * T * T) * s, z = (2306.2181 * T + 1.09468 * T * T) * s, th = (2004.3109 * T - 0.42665 * T * T) * s;
  const cz = Math.cos(z1), sz = Math.sin(z1), ct = Math.cos(th), st = Math.sin(th), cZ = Math.cos(z), sZ = Math.sin(z);
  const x = cz * v[0] - sz * v[1], y = sz * v[0] + cz * v[1], w = v[2];
  const x2 = ct * x - st * w, w2 = st * x + ct * w;
  return [cZ * x2 - sZ * y, sZ * x2 + cZ * y, w2];
}
const eqDate = (n, ms) => precess(eclToEq(geo(n, ms)), ms);
function radec(v) { const r = len(v); let a = Math.atan2(v[1], v[0]); if (a < 0) a += TP; return { ra: a, dec: Math.asin(v[2] / r), r }; }
const gmst = ms => g.SGP4.gstime(jd(ms));
/* Günün ekvatorundaki vektörden ufuk koordinatı. obs: {lat,lon} derece. topo: gözlemci konumu çıkarılsın mı (v km ise) */
function altaz(v, ms, obs, km) {
  const la = obs.lat * D, t = gmst(ms) + obs.lon * D, cl = Math.cos(la), sl = Math.sin(la), ct = Math.cos(t), st = Math.sin(t);
  let x = v[0], y = v[1], z = v[2];
  if (km) { const o = observer(obs, ms); x -= o[0]; y -= o[1]; z -= o[2]; }
  const E = -st * x + ct * y, N = -sl * ct * x - sl * st * y + cl * z, U = cl * ct * x + cl * st * y + sl * z, r = Math.hypot(E, N, U);
  let az = Math.atan2(E, N); if (az < 0) az += TP;
  return { alt: Math.asin(U / r), az, r, enu: [E / r, N / r, U / r] };
}
/* Gözlemci, günün ekvatoru, km (WGS-84) */
function observer(o, ms) {
  const la = o.lat * D, t = gmst(ms) + o.lon * D, f = 1 / 298.257223563, e2 = f * (2 - f), N = 6378.137 / Math.sqrt(1 - e2 * Math.sin(la) ** 2);
  return [N * Math.cos(la) * Math.cos(t), N * Math.cos(la) * Math.sin(t), N * (1 - e2) * Math.sin(la)];
}
/* TEME km -> enlem, boylam, yükseklik */
function geodetic(r, ms) {
  const a = 6378.137, f = 1 / 298.257223563, e2 = f * (2 - f), p = Math.hypot(r[0], r[1]);
  let lon = (Math.atan2(r[1], r[0]) - gmst(ms)) % TP; if (lon > PI) lon -= TP; if (lon < -PI) lon += TP;
  let lat = Math.atan2(r[2], p), C = 1;
  for (let k = 0; k < 6; k++) { C = 1 / Math.sqrt(1 - e2 * Math.sin(lat) ** 2); lat = Math.atan2(r[2] + a * C * e2 * Math.sin(lat), p); }
  const alt = Math.abs(lat) > 1.4 ? Math.abs(r[2] / Math.sin(lat)) - a * C * (1 - e2) : p / Math.cos(lat) - a * C;
  return { lat: lat / D, lon: lon / D, alt };
}
/* Görünür parlaklık (kadir) */
function magnitude(n, ms) {
  const v = geo(n, ms), dl = len(v), s = geo('sun', ms), R = len(s);
  if (n === 'sun') return -26.7;
  if (n === 'moon') { const c = (v[0] * s[0] + v[1] * s[1] + v[2] * s[2]) / dl / R, i = 180 - Math.acos(Math.max(-1, Math.min(1, c))) / D; return -12.73 + 0.026 * i + 4e-9 * i ** 4; }
  const h = helio(n, ms), r = len(h), i = Math.acos(Math.max(-1, Math.min(1, (r * r + dl * dl - R * R) / (2 * r * dl)))) / D, b = 5 * Math.log10(r * dl);
  switch (n) {
    case 'mercury': return -0.42 + b + 0.0380 * i - 0.000273 * i * i + 2e-6 * i ** 3;
    case 'venus': return -4.40 + b + 0.0009 * i + 0.000239 * i * i - 6.5e-7 * i ** 3;
    case 'mars': return -1.52 + b + 0.016 * i;
    case 'jupiter': return -9.40 + b + 0.005 * i;
    case 'saturn': { // halka eğimi
      const T = jc(ms), I = (28.075216 - 0.012998 * T) * D, O = (169.50847 + 1.394681 * T) * D, lo = Math.atan2(v[1], v[0]), be = Math.asin(v[2] / dl);
      const sB = Math.abs(Math.sin(I) * Math.cos(be) * Math.sin(lo - O) - Math.cos(I) * Math.sin(be));
      return -8.88 + b + 0.044 * i - 2.60 * sB + 1.25 * sB * sB; }
    case 'uranus': return -7.19 + b;
    default: return -6.87 + b;
  }
}
/* Aydınlık oranı 0..1 */
function phase(n, ms) {
  const v = geo(n, ms), s = geo('sun', ms), q = [s[0] - v[0], s[1] - v[1], s[2] - v[2]], dl = len(v), r = len(q);
  return (1 - (v[0] * q[0] + v[1] * q[1] + v[2] * q[2]) / dl / r) / 2;
}
/* Sonraki doğuş/batış (48 saat içinde) */
function riseSet(n, ms, obs) {
  const h0 = (n === 'sun' ? -0.833 : n === 'moon' ? 0.125 : -0.567) * D, f = t => altaz(eqDate(n, t), t, obs).alt - h0;
  const out = {}, step = 600000; let a = f(ms);
  for (let t = ms; t < ms + 48 * 3600000 && !(out.rise && out.set); t += step) {
    const b = f(t + step);
    if (a < 0 !== b < 0) { let lo = t, hi = t + step; for (let k = 0; k < 12; k++) { const m = (lo + hi) / 2; if (f(m) < 0 === a < 0) lo = m; else hi = m; } const key = a < 0 ? 'rise' : 'set'; if (!out[key]) out[key] = lo; }
    a = b;
  }
  return out;
}
/* Uydu Dünya'nın gölgesinde mi? r km, sun birim vektör */
function shadowed(r, s) { const d = r[0] * s[0] + r[1] * s[1] + r[2] * s[2]; if (d > 0) return false; return Math.hypot(r[0] - d * s[0], r[1] - d * s[1], r[2] - d * s[2]) < 6378; }
g.Astro = { AU, D, EL, EPS0, jd, helio, orbit, moon, geo, eclToEq, eqToEcl, precess, eqDate, radec, gmst, altaz, observer, geodetic, magnitude, phase, riseSet, shadowed, len };
})(typeof window !== 'undefined' ? window : globalThis);
