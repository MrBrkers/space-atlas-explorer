/* SGP4 / SDP4 yörünge ilerletici (Vallado 2006 düzeltmeleri, WGS-72).
   Girdi: CelesTrak OMM alanları. Çıktı: TEME çerçevesinde km ve km/sn. */
(function (g) {
'use strict';
const PI = Math.PI, TP = 2 * PI, D2R = PI / 180, X2 = 2 / 3;
const RE = 6378.135, MU = 398600.8, XKE = 60 / Math.sqrt(RE * RE * RE / MU);
const J2 = 0.001082616, J3 = -0.00000253881, J4 = -0.00000165597, J3J2 = J3 / J2;
const VK = RE * XKE / 60;
const sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt, abs = Math.abs, pow = Math.pow;

function gstime(jd) {
  const t = (jd - 2451545.0) / 36525;
  let r = -6.2e-6 * t * t * t + 0.093104 * t * t + (876600 * 3600 + 8640184.812866) * t + 67310.54841;
  r = (r * D2R / 240) % TP;
  return r < 0 ? r + TP : r;
}

function init(o) {
  // o: {jd, no (devir/gün), e, i, node, argp, m (derece), bstar}
  const s = { err: 0 };
  s.jd = o.jd; s.bstar = o.bstar;
  let no = o.no * TP / 1440;
  const ecco = s.ecco = o.e, inclo = s.inclo = o.i * D2R, nodeo = s.nodeo = o.node * D2R,
        argpo = s.argpo = o.argp * D2R, mo = s.mo = o.m * D2R;
  const epoch = o.jd - 2433281.5;
  const ss = 78 / RE + 1, qzms2t = pow((120 - 78) / RE, 4);
  const eccsq = ecco * ecco, omeosq = 1 - eccsq, rteosq = sqrt(omeosq);
  const cosio = cos(inclo), cosio2 = cosio * cosio;
  const ak = pow(XKE / no, X2), d1 = 0.75 * J2 * (3 * cosio2 - 1) / (rteosq * omeosq);
  let del = d1 / (ak * ak);
  const adel = ak * (1 - del * del - del * (1 / 3 + 134 * del * del / 81));
  del = d1 / (adel * adel);
  no = s.no = no / (1 + del);
  const ao = pow(XKE / no, X2), sinio = sin(inclo), po = ao * omeosq;
  const con42 = 1 - 5 * cosio2, con41 = s.con41 = -con42 - cosio2 - cosio2;
  const posq = po * po, rp = ao * (1 - ecco);
  s.gsto = gstime(o.jd);
  s.a = ao; s.rp = rp; s.ra = ao * (1 + ecco);
  if (omeosq <= 0 || no <= 0) { s.err = 1; return s; }
  s.isimp = rp < 220 / RE + 1;
  let sfour = ss, qzms24 = qzms2t;
  const perige = (rp - 1) * RE;
  if (perige < 156) {
    sfour = perige < 98 ? 20 : perige - 78;
    qzms24 = pow((120 - sfour) / RE, 4);
    sfour = sfour / RE + 1;
  }
  const pinvsq = 1 / posq, tsi = 1 / (ao - sfour), eta = s.eta = ao * ecco * tsi, etasq = eta * eta,
        eeta = ecco * eta, psisq = abs(1 - etasq), coef = qzms24 * pow(tsi, 4), coef1 = coef / pow(psisq, 3.5);
  const cc2 = coef1 * no * (ao * (1 + 1.5 * etasq + eeta * (4 + etasq)) +
              0.375 * J2 * tsi / psisq * con41 * (8 + 3 * etasq * (8 + etasq)));
  const cc1 = s.cc1 = s.bstar * cc2;
  let cc3 = 0;
  if (ecco > 1e-4) cc3 = -2 * coef * tsi * J3J2 * no * sinio / ecco;
  const x1mth2 = s.x1mth2 = 1 - cosio2;
  s.cc4 = 2 * no * coef1 * ao * omeosq * (eta * (2 + 0.5 * etasq) + ecco * (0.5 + 2 * etasq) -
          J2 * tsi / (ao * psisq) * (-3 * con41 * (1 - 2 * eeta + etasq * (1.5 - 0.5 * eeta)) +
          0.75 * x1mth2 * (2 * etasq - eeta * (1 + etasq)) * cos(2 * argpo)));
  s.cc5 = 2 * coef1 * ao * omeosq * (1 + 2.75 * (etasq + eeta) + eeta * etasq);
  const cosio4 = cosio2 * cosio2, temp1 = 1.5 * J2 * pinvsq * no, temp2 = 0.5 * temp1 * J2 * pinvsq,
        temp3 = -0.46875 * J4 * pinvsq * pinvsq * no;
  s.mdot = no + 0.5 * temp1 * rteosq * con41 + 0.0625 * temp2 * rteosq * (13 - 78 * cosio2 + 137 * cosio4);
  s.argpdot = -0.5 * temp1 * con42 + 0.0625 * temp2 * (7 - 114 * cosio2 + 395 * cosio4) + temp3 * (3 - 36 * cosio2 + 49 * cosio4);
  const xhdot1 = -temp1 * cosio;
  s.nodedot = xhdot1 + (0.5 * temp2 * (4 - 19 * cosio2) + 2 * temp3 * (3 - 7 * cosio2)) * cosio;
  const xpidot = s.argpdot + s.nodedot;
  s.omgcof = s.bstar * cc3 * cos(argpo);
  s.xmcof = ecco > 1e-4 ? -X2 * coef * s.bstar / eeta : 0;
  s.nodecf = 3.5 * omeosq * xhdot1 * cc1;
  s.t2cof = 1.5 * cc1;
  s.xlcof = -0.25 * J3J2 * sinio * (3 + 5 * cosio) / (abs(cosio + 1) > 1.5e-12 ? 1 + cosio : 1.5e-12);
  s.aycof = -0.5 * J3J2 * sinio;
  s.delmo = pow(1 + eta * cos(mo), 3);
  s.sinmao = sin(mo);
  s.x7thm1 = 7 * cosio2 - 1;
  if (TP / no >= 225) { s.deep = true; s.isimp = true; deepInit(s, epoch, eccsq, xpidot); }
  if (!s.isimp) {
    const c = cc1 * cc1;
    s.d2 = 4 * ao * tsi * c;
    const t = s.d2 * tsi * cc1 / 3;
    s.d3 = (17 * ao + sfour) * t;
    s.d4 = 0.5 * t * ao * tsi * (221 * ao + 31 * sfour) * cc1;
    s.t3cof = s.d2 + 2 * c;
    s.t4cof = 0.25 * (3 * s.d3 + cc1 * (12 * s.d2 + 10 * c));
    s.t5cof = 0.2 * (3 * s.d4 + 12 * cc1 * s.d3 + 6 * s.d2 * s.d2 + 15 * c * (2 * s.d2 + c));
  }
  return s;
}

const ZNS = 1.19459e-5, ZES = 0.01675, ZNL = 1.5835218e-4, ZEL = 0.05490, RPTIM = 4.37526908801129966e-3;

function deepInit(s, epoch, eccsq, xpidot) {
  const nm = s.no, em = s.ecco, emsq = em * em;
  const snodm = sin(s.nodeo), cnodm = cos(s.nodeo), sinomm = sin(s.argpo), cosomm = cos(s.argpo),
        sinim = sin(s.inclo), cosim = cos(s.inclo), betasq = 1 - emsq, rtemsq = sqrt(betasq);
  const day = epoch + 18261.5, xnodce = (4.5236020 - 9.2422029e-4 * day) % TP,
        stem = sin(xnodce), ctem = cos(xnodce), zcosil = 0.91375164 - 0.03568096 * ctem,
        zsinil = sqrt(1 - zcosil * zcosil), zsinhl = 0.089683511 * stem / zsinil,
        zcoshl = sqrt(1 - zsinhl * zsinhl), gam = 5.8351514 + 0.0019443680 * day;
  let zx = 0.39785416 * stem / zsinil;
  const zy = zcoshl * ctem + 0.91744867 * zsinhl * stem;
  zx = gam + Math.atan2(zx, zy) - xnodce;
  const xnoi = 1 / nm;
  function terms(zcosg, zsing, zcosi, zsini, zcosh, zsinh, cc) {
    const a1 = zcosg * zcosh + zsing * zcosi * zsinh, a3 = -zsing * zcosh + zcosg * zcosi * zsinh,
      a7 = -zcosg * zsinh + zsing * zcosi * zcosh, a8 = zsing * zsini,
      a9 = zsing * zsinh + zcosg * zcosi * zcosh, a10 = zcosg * zsini,
      a2 = cosim * a7 + sinim * a8, a4 = cosim * a9 + sinim * a10,
      a5 = -sinim * a7 + cosim * a8, a6 = -sinim * a9 + cosim * a10,
      x1 = a1 * cosomm + a2 * sinomm, x2 = a3 * cosomm + a4 * sinomm,
      x3 = -a1 * sinomm + a2 * cosomm, x4 = -a3 * sinomm + a4 * cosomm,
      x5 = a5 * sinomm, x6 = a6 * sinomm, x7 = a5 * cosomm, x8 = a6 * cosomm;
    const r = {};
    r.z31 = 12 * x1 * x1 - 3 * x3 * x3; r.z32 = 24 * x1 * x2 - 6 * x3 * x4; r.z33 = 12 * x2 * x2 - 3 * x4 * x4;
    let z1 = 3 * (a1 * a1 + a2 * a2) + r.z31 * emsq, z2 = 6 * (a1 * a3 + a2 * a4) + r.z32 * emsq,
        z3 = 3 * (a3 * a3 + a4 * a4) + r.z33 * emsq;
    r.z11 = -6 * a1 * a5 + emsq * (-24 * x1 * x7 - 6 * x3 * x5);
    r.z12 = -6 * (a1 * a6 + a3 * a5) + emsq * (-24 * (x2 * x7 + x1 * x8) - 6 * (x3 * x6 + x4 * x5));
    r.z13 = -6 * a3 * a6 + emsq * (-24 * x2 * x8 - 6 * x4 * x6);
    r.z21 = 6 * a2 * a5 + emsq * (24 * x1 * x5 - 6 * x3 * x7);
    r.z22 = 6 * (a4 * a5 + a2 * a6) + emsq * (24 * (x2 * x5 + x1 * x6) - 6 * (x4 * x7 + x3 * x8));
    r.z23 = 6 * a4 * a6 + emsq * (24 * x2 * x6 - 6 * x4 * x8);
    r.z1 = z1 + z1 + betasq * r.z31; r.z2 = z2 + z2 + betasq * r.z32; r.z3 = z3 + z3 + betasq * r.z33;
    r.s3 = cc * xnoi; r.s2 = -0.5 * r.s3 / rtemsq; r.s4 = r.s3 * rtemsq; r.s1 = -15 * em * r.s4;
    r.s5 = x1 * x3 + x2 * x4; r.s6 = x2 * x3 + x1 * x4; r.s7 = x2 * x4 - x1 * x3;
    return r;
  }
  function per(q, ze) {
    return { e2: 2 * q.s1 * q.s6, e3: 2 * q.s1 * q.s7, i2: 2 * q.s2 * q.z12, i3: 2 * q.s2 * (q.z13 - q.z11),
      l2: -2 * q.s3 * q.z2, l3: -2 * q.s3 * (q.z3 - q.z1), l4: -2 * q.s3 * (-21 - 9 * emsq) * ze,
      gh2: 2 * q.s4 * q.z32, gh3: 2 * q.s4 * (q.z33 - q.z31), gh4: -18 * q.s4 * ze,
      h2: -2 * q.s2 * q.z22, h3: -2 * q.s2 * (q.z23 - q.z21) };
  }
  const S = terms(0.1945905, -0.98088458, 0.91744867, 0.39785416, cnodm, snodm, 2.9864797e-6);
  const L = terms(cos(zx), sin(zx), zcosil, zsinil, zcoshl * cnodm + zsinhl * snodm, snodm * zcoshl - cnodm * zsinhl, 4.7968065e-7);
  s.zmol = (4.7199672 + 0.22997150 * day - gam) % TP;
  s.zmos = (6.2565837 + 0.017201977 * day) % TP;
  s.ps = per(S, ZES); s.pl = per(L, ZEL);

  // seküler ve rezonans terimleri
  const Q22 = 1.7891679e-6, Q31 = 2.1460748e-6, Q33 = 2.2123015e-7, R22 = 1.7891679e-6, R44 = 7.3636953e-9,
        R54 = 2.1765803e-9, R32 = 3.7393792e-7, R52 = 1.1428639e-7;
  s.irez = 0;
  if (nm < 0.0052359877 && nm > 0.0034906585) s.irez = 1;
  if (nm >= 8.26e-3 && nm <= 9.24e-3 && em >= 0.5) s.irez = 2;
  const small = s.inclo < 5.2359877e-2 || s.inclo > PI - 5.2359877e-2;
  const sis = S.s2 * ZNS * (S.z11 + S.z13), sls = -ZNS * S.s3 * (S.z1 + S.z3 - 14 - 6 * emsq),
        sghs = S.s4 * ZNS * (S.z31 + S.z33 - 6);
  let shs = small ? 0 : -ZNS * S.s2 * (S.z21 + S.z23);
  if (sinim !== 0) shs /= sinim;
  const sgs = sghs - cosim * shs;
  s.dedt = S.s1 * ZNS * S.s5 + L.s1 * ZNL * L.s5;
  s.didt = sis + L.s2 * ZNL * (L.z11 + L.z13);
  s.dmdt = sls - ZNL * L.s3 * (L.z1 + L.z3 - 14 - 6 * emsq);
  const sghl = L.s4 * ZNL * (L.z31 + L.z33 - 6), shll = small ? 0 : -ZNL * L.s2 * (L.z21 + L.z23);
  s.domdt = sgs + sghl; s.dnodt = shs;
  if (sinim !== 0) { s.domdt -= cosim / sinim * shll; s.dnodt += shll / sinim; }
  if (s.irez) {
    const theta = s.gsto % TP, aonv = pow(nm / XKE, X2);
    if (s.irez === 2) {
      const e = s.ecco, q = eccsq, eoc = e * q, cq = cosim * cosim, g201 = -0.306 - (e - 0.64) * 0.440;
      let g211, g310, g322, g410, g422, g520, g533, g521, g532;
      if (e <= 0.65) {
        g211 = 3.616 - 13.2470 * e + 16.2900 * q;
        g310 = -19.302 + 117.3900 * e - 228.4190 * q + 156.5910 * eoc;
        g322 = -18.9068 + 109.7927 * e - 214.6334 * q + 146.5816 * eoc;
        g410 = -41.122 + 242.6940 * e - 471.0940 * q + 313.9530 * eoc;
        g422 = -146.407 + 841.8800 * e - 1629.014 * q + 1083.4350 * eoc;
        g520 = -532.114 + 3017.977 * e - 5740.032 * q + 3708.2760 * eoc;
      } else {
        g211 = -72.099 + 331.819 * e - 508.738 * q + 266.724 * eoc;
        g310 = -346.844 + 1582.851 * e - 2415.925 * q + 1246.113 * eoc;
        g322 = -342.585 + 1554.908 * e - 2366.899 * q + 1215.972 * eoc;
        g410 = -1052.797 + 4758.686 * e - 7193.992 * q + 3651.957 * eoc;
        g422 = -3581.690 + 16178.110 * e - 24462.770 * q + 12422.520 * eoc;
        g520 = e > 0.715 ? -5149.66 + 29936.92 * e - 54087.36 * q + 31324.56 * eoc : 1464.74 - 4664.75 * e + 3763.64 * q;
      }
      if (e < 0.7) {
        g533 = -919.22770 + 4988.6100 * e - 9064.7700 * q + 5542.21 * eoc;
        g521 = -822.71072 + 4568.6173 * e - 8491.4146 * q + 5337.524 * eoc;
        g532 = -853.66600 + 4690.2500 * e - 8624.7700 * q + 5341.4 * eoc;
      } else {
        g533 = -37995.780 + 161616.52 * e - 229838.20 * q + 109377.94 * eoc;
        g521 = -51752.104 + 218913.95 * e - 309468.16 * q + 146349.42 * eoc;
        g532 = -40023.880 + 170470.89 * e - 242699.48 * q + 115605.82 * eoc;
      }
      const s2 = sinim * sinim, f220 = 0.75 * (1 + 2 * cosim + cq), f221 = 1.5 * s2,
        f321 = 1.875 * sinim * (1 - 2 * cosim - 3 * cq), f322 = -1.875 * sinim * (1 + 2 * cosim - 3 * cq),
        f441 = 35 * s2 * f220, f442 = 39.3750 * s2 * s2,
        f522 = 9.84375 * sinim * (s2 * (1 - 2 * cosim - 5 * cq) + 0.33333333 * (-2 + 4 * cosim + 6 * cq)),
        f523 = sinim * (4.92187512 * s2 * (-2 - 4 * cosim + 10 * cq) + 6.56250012 * (1 + 2 * cosim - 3 * cq)),
        f542 = 29.53125 * sinim * (2 - 8 * cosim + cq * (-12 + 8 * cosim + 10 * cq)),
        f543 = 29.53125 * sinim * (-2 - 8 * cosim + cq * (12 + 8 * cosim - 10 * cq));
      const xno2 = nm * nm, ainv2 = aonv * aonv;
      let t1 = 3 * xno2 * ainv2, t = t1 * R22;
      s.d2201 = t * f220 * g201; s.d2211 = t * f221 * g211;
      t1 *= aonv; t = t1 * R32; s.d3210 = t * f321 * g310; s.d3222 = t * f322 * g322;
      t1 *= aonv; t = 2 * t1 * R44; s.d4410 = t * f441 * g410; s.d4422 = t * f442 * g422;
      t1 *= aonv; t = t1 * R52; s.d5220 = t * f522 * g520; s.d5232 = t * f523 * g532;
      t = 2 * t1 * R54; s.d5421 = t * f542 * g521; s.d5433 = t * f543 * g533;
      s.xlamo = (s.mo + s.nodeo + s.nodeo - theta - theta) % TP;
      s.xfact = s.mdot + s.dmdt + 2 * (s.nodedot + s.dnodt - RPTIM) - s.no;
    } else {
      const g200 = 1 + emsq * (-2.5 + 0.8125 * emsq), g310 = 1 + 2 * emsq, g300 = 1 + emsq * (-6 + 6.60937 * emsq),
        f220 = 0.75 * (1 + cosim) * (1 + cosim), f311 = 0.9375 * sinim * sinim * (1 + 3 * cosim) - 0.75 * (1 + cosim),
        f330 = 1.875 * pow(1 + cosim, 3);
      const d = 3 * nm * nm * aonv * aonv;
      s.del2 = 2 * d * f220 * g200 * Q22; s.del3 = 3 * d * f330 * g300 * Q33 * aonv; s.del1 = d * f311 * g310 * Q31 * aonv;
      s.xlamo = (s.mo + s.nodeo + s.argpo - theta) % TP;
      s.xfact = s.mdot + xpidot - RPTIM + s.dmdt + s.domdt + s.dnodt - s.no;
    }
    s.xli = s.xlamo; s.xni = s.no; s.atime = 0;
  }
}

function resonance(s, t, st) {
  if (s.atime === 0 || t * s.atime <= 0 || abs(t) < abs(s.atime)) { s.atime = 0; s.xni = s.no; s.xli = s.xlamo; }
  const delt = t > 0 ? 720 : -720;
  let xndt, xldot, xnddt;
  for (;;) {
    const L = s.xli;
    if (s.irez === 1) {
      const a = L - 0.13130908, b = 2 * (L - 2.8843198), c = 3 * (L - 0.37448087);
      xndt = s.del1 * sin(a) + s.del2 * sin(b) + s.del3 * sin(c);
      xldot = s.xni + s.xfact;
      xnddt = (s.del1 * cos(a) + 2 * s.del2 * cos(b) + 3 * s.del3 * cos(c)) * xldot;
    } else {
      const w = s.argpo + s.argpdot * s.atime, w2 = 2 * w, L2 = 2 * L;
      const G22 = 5.7686396, G32 = 0.95240898, G44 = 1.8014998, G52 = 1.0508330, G54 = 4.4108898;
      const T = [[s.d2201, w2 + L - G22, 1], [s.d2211, L - G22, 1], [s.d3210, w + L - G32, 1], [s.d3222, -w + L - G32, 1],
        [s.d4410, w2 + L2 - G44, 2], [s.d4422, L2 - G44, 2], [s.d5220, w + L - G52, 1], [s.d5232, -w + L - G52, 1],
        [s.d5421, w + L2 - G54, 2], [s.d5433, -w + L2 - G54, 2]];
      xndt = 0; xnddt = 0;
      for (const q of T) { xndt += q[0] * sin(q[1]); xnddt += q[2] * q[0] * cos(q[1]); }
      xldot = s.xni + s.xfact; xnddt *= xldot;
    }
    if (abs(t - s.atime) < 720) break;
    s.xli += xldot * delt + xndt * 259200; s.xni += xndt * delt + xnddt * 259200; s.atime += delt;
  }
  const ft = t - s.atime, theta = (s.gsto + t * RPTIM) % TP;
  st.nm = s.xni + xndt * ft + xnddt * ft * ft * 0.5;
  const xl = s.xli + xldot * ft + xndt * ft * ft * 0.5;
  st.mm = s.irez === 1 ? xl - st.nodem - st.argpm + theta : xl - 2 * st.nodem + 2 * theta;
}

function lunisolar(s, t, p) {
  const f = (P, zm, ze) => {
    const zf = zm + 2 * ze * sin(zm), sz = sin(zf), f2 = 0.5 * sz * sz - 0.25, f3 = -0.5 * sz * cos(zf);
    return [P.e2 * f2 + P.e3 * f3, P.i2 * f2 + P.i3 * f3, P.l2 * f2 + P.l3 * f3 + P.l4 * sz,
      P.gh2 * f2 + P.gh3 * f3 + P.gh4 * sz, P.h2 * f2 + P.h3 * f3];
  };
  const a = f(s.ps, s.zmos + ZNS * t, ZES), b = f(s.pl, s.zmol + ZNL * t, ZEL);
  const pe = a[0] + b[0], pinc = a[1] + b[1], pl = a[2] + b[2];
  let pgh = a[3] + b[3], ph = a[4] + b[4];
  p.inc += pinc; p.e += pe;
  const si = sin(p.inc), ci = cos(p.inc);
  if (p.inc >= 0.2) {
    ph /= si; pgh -= ci * ph; p.argp += pgh; p.node += ph; p.m += pl;
  } else {
    const so = sin(p.node), co = cos(p.node);
    const al = si * so + ph * co + pinc * ci * so, be = si * co - ph * so + pinc * ci * co;
    p.node %= TP;
    let xls = p.m + p.argp + ci * p.node;
    xls += pl + pgh - pinc * p.node * si;
    const old = p.node;
    p.node = Math.atan2(al, be);
    if (abs(old - p.node) > PI) p.node += p.node < old ? TP : -TP;
    p.m += pl; p.argp = xls - p.m - ci * p.node;
  }
}

/* t: çağdan beri dakika. out: [x,y,z,vx,vy,vz]. Başarısızsa false. */
function prop(s, t, out) {
  if (s.err) return false;
  const xmdf = s.mo + s.mdot * t, argpdf = s.argpo + s.argpdot * t, nodedf = s.nodeo + s.nodedot * t, t2 = t * t;
  const st = { nm: s.no, mm: xmdf, argpm: argpdf, nodem: nodedf + s.nodecf * t2 };
  let tempa = 1 - s.cc1 * t, tempe = s.bstar * s.cc4 * t, templ = s.t2cof * t2, em = s.ecco, inclm = s.inclo;
  if (!s.isimp) {
    const delm = s.xmcof * (pow(1 + s.eta * cos(xmdf), 3) - s.delmo), te = s.omgcof * t + delm;
    st.mm = xmdf + te; st.argpm = argpdf - te;
    const t3 = t2 * t, t4 = t3 * t;
    tempa -= s.d2 * t2 + s.d3 * t3 + s.d4 * t4;
    tempe += s.bstar * s.cc5 * (sin(st.mm) - s.sinmao);
    templ += s.t3cof * t3 + t4 * (s.t4cof + t * s.t5cof);
  }
  if (s.deep) {
    em += s.dedt * t; inclm += s.didt * t; st.argpm += s.domdt * t; st.nodem += s.dnodt * t; st.mm += s.dmdt * t;
    if (s.irez) resonance(s, t, st);
  }
  if (!(st.nm > 0)) return false;
  const am = pow(XKE / st.nm, X2) * tempa * tempa, nm = XKE / pow(am, 1.5);
  em -= tempe;
  if (em >= 1 || em < -0.001 || !(am > 0.95)) return false;
  if (em < 1e-6) em = 1e-6;
  let mm = st.mm + s.no * templ;
  const xlm = (mm + st.argpm + st.nodem) % TP;
  const p = { e: em, inc: inclm, node: st.nodem % TP, argp: st.argpm % TP, m: 0 };
  p.m = (xlm - p.argp - p.node) % TP;
  let aycof = s.aycof, xlcof = s.xlcof, con41 = s.con41, x1mth2 = s.x1mth2, x7thm1 = s.x7thm1;
  if (s.deep) {
    lunisolar(s, t, p);
    if (p.inc < 0) { p.inc = -p.inc; p.node += PI; p.argp -= PI; }
    if (p.e < 0 || p.e > 1) return false;
  }
  const sinip = sin(p.inc), cosip = cos(p.inc);
  if (s.deep) {
    aycof = -0.5 * J3J2 * sinip;
    xlcof = -0.25 * J3J2 * sinip * (3 + 5 * cosip) / (abs(cosip + 1) > 1.5e-12 ? 1 + cosip : 1.5e-12);
    const c = cosip * cosip; con41 = 3 * c - 1; x1mth2 = 1 - c; x7thm1 = 7 * c - 1;
  }
  const axnl = p.e * cos(p.argp);
  let temp = 1 / (am * (1 - p.e * p.e));
  const aynl = p.e * sin(p.argp) + temp * aycof, xl = p.m + p.argp + p.node + temp * xlcof * axnl;
  const u = (xl - p.node) % TP;
  let eo1 = u, d = 9999, k = 0, se = 0, ce = 0;
  while (abs(d) >= 1e-12 && k++ < 10) {
    se = sin(eo1); ce = cos(eo1);
    d = (u - aynl * ce + axnl * se - eo1) / (1 - ce * axnl - se * aynl);
    if (abs(d) >= 0.95) d = d > 0 ? 0.95 : -0.95;
    eo1 += d;
  }
  const ecose = axnl * ce + aynl * se, esine = axnl * se - aynl * ce, el2 = axnl * axnl + aynl * aynl, pl = am * (1 - el2);
  if (pl < 0) return false;
  const rl = am * (1 - ecose), rdotl = sqrt(am) * esine / rl, rvdotl = sqrt(pl) / rl, betal = sqrt(1 - el2);
  temp = esine / (1 + betal);
  const sinu = am / rl * (se - aynl - axnl * temp), cosu = am / rl * (ce - axnl + aynl * temp);
  let su = Math.atan2(sinu, cosu);
  const sin2u = 2 * cosu * sinu, cos2u = 1 - 2 * sinu * sinu;
  temp = 1 / pl;
  const t1 = 0.5 * J2 * temp, tt = t1 * temp;
  const mrt = rl * (1 - 1.5 * tt * betal * con41) + 0.5 * t1 * x1mth2 * cos2u;
  if (mrt < 1) return false;
  su -= 0.25 * tt * x7thm1 * sin2u;
  const xnode = p.node + 1.5 * tt * cosip * sin2u, xinc = p.inc + 1.5 * tt * cosip * sinip * cos2u;
  const mvt = rdotl - nm * t1 * x1mth2 * sin2u / XKE, rvdot = rvdotl + nm * t1 * (x1mth2 * cos2u + 1.5 * con41) / XKE;
  const ssu = sin(su), csu = cos(su), sn = sin(xnode), cn = cos(xnode), si = sin(xinc), ci = cos(xinc);
  const xmx = -sn * ci, xmy = cn * ci;
  const ux = xmx * ssu + cn * csu, uy = xmy * ssu + sn * csu, uz = si * ssu;
  const vx = xmx * csu - cn * ssu, vy = xmy * csu - sn * ssu, vz = si * csu;
  const r = mrt * RE;
  out[0] = r * ux; out[1] = r * uy; out[2] = r * uz;
  out[3] = (mvt * ux + rvdot * vx) * VK; out[4] = (mvt * uy + rvdot * vy) * VK; out[5] = (mvt * uz + rvdot * vz) * VK;
  return true;
}
g.SGP4 = { init, prop, gstime, RE };
})(typeof window !== 'undefined' ? window : globalThis);
