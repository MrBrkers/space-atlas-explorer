/* Küçük WebGL katmanı: küre, halka, kalın çizgi, nokta, arka plan, düz harita */
(function () {
'use strict';
const M = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(fov, as, n, f, oy) { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, -(oy || 0), (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
  look(e, c, u) {
    const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(u, z)), y = V.cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]);
  },
  basis(X, Y, Z, s, p) { return new Float32Array([X[0] * s, X[1] * s, X[2] * s, 0, Y[0] * s, Y[1] * s, Y[2] * s, 0, Z[0] * s, Z[1] * s, Z[2] * s, 0, p[0], p[1], p[2], 1]); },
  ap(m, p) { const x = p[0], y = p[1], z = p[2]; return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]]; }
};
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
};
const PREC = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
const SRC = {
  body: [`attribute vec3 p;attribute vec2 uv;uniform mat4 vp,m;varying vec3 n,w;varying vec2 t;
void main(){vec4 q=m*vec4(p,1.);w=q.xyz;n=normalize((m*vec4(p,0.)).xyz);t=uv;gl_Position=vp*q;}`,
  `uniform sampler2D tex,nig,det,clo;uniform vec3 sun,eye;uniform float kind,hasDet,hasClo,amb;uniform vec4 box;varying vec3 n,w;varying vec2 t;
void main(){vec3 N=normalize(n),E=normalize(eye-w);vec3 c=texture2D(tex,t).rgb;float f=max(dot(N,E),0.);
if(kind>.5&&kind<1.5){gl_FragColor=vec4(c*(.75+.45*f)+vec3(.25,.12,.02)*f,1.);return;}
float d=dot(N,sun);
if(kind>1.5){
 vec2 g=vec2(t.x*360.-180.,90.-t.y*180.);
 float ic=0.;if(hasDet>.5){vec2 q=vec2(g.x-box.x,g.y-box.y);if(q.x<0.)q.x+=360.;if(q.x>360.)q.x-=360.;q/=box.zw;
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float a=smoothstep(0.,.08,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));vec3 z=texture2D(det,vec2(q.x,1.-q.y)).rgb;a*=smoothstep(.015,.05,max(z.r,max(z.g,z.b)));ic=a;c=mix(c,z*1.08,a);}}
 if(hasClo>.5){vec3 k=texture2D(clo,t).rgb;float m=max(k.r,max(k.g,k.b)),lo=min(k.r,min(k.g,k.b));c=mix(c,vec3(.90,.92,.95),smoothstep(.28,.95,lo-1.6*(m-lo))*.86*(1.-ic));}
 float day=smoothstep(-.12,.16,d);vec3 nt=texture2D(nig,t).rgb;
 vec3 r=c*(.06+1.02*pow(max(d,0.),.62))*day+(1.-day)*(c*vec3(.11,.135,.20)+max(nt-vec3(.03,.03,.06),0.)*1.7);
 float rim=pow(1.-f,3.2);r+=rim*vec3(.30,.55,1.)*(.10+.52*smoothstep(-.25,.35,d));
 gl_FragColor=vec4(r,1.);return;}
gl_FragColor=vec4(c*(amb+1.05*smoothstep(-.06,1.,d)),1.);}`],
  air: [`attribute vec3 p;uniform mat4 vp,m;varying vec3 n,w;void main(){vec4 q=m*vec4(p,1.);w=q.xyz;n=normalize((m*vec4(p,0.)).xyz);gl_Position=vp*q;}`,
  `uniform vec3 sun,eye;uniform float th;varying vec3 n,w;void main(){vec3 N=normalize(n),E=normalize(eye-w);float f=-dot(N,E);float a=pow(clamp(f/th,0.,1.),2.6);float d=.10+.9*smoothstep(-.35,.45,dot(N,sun));
gl_FragColor=vec4(mix(vec3(.14,.36,.90),vec3(.45,.70,1.),a)*a*d*.85,1.);}`],
  ring: [`attribute vec3 p;uniform mat4 vp,m;varying vec3 w,l;void main(){vec4 q=m*vec4(p,1.);w=q.xyz;l=p;gl_Position=vp*q;}`,
  `uniform vec3 sun,cen;uniform float rad;varying vec3 w,l;
float h(float x){return fract(sin(x*91.7)*4375.5);}
void main(){float r=length(l.xy);float a=0.;
if(r>1.24&&r<1.525)a=.22+.10*h(floor(r*190.));
if(r>=1.525&&r<1.95)a=.86+.12*h(floor(r*240.));
if(r>=1.95&&r<2.025)a=.07;
if(r>=2.025&&r<2.269)a=.62+.10*h(floor(r*210.));
if(r>2.205&&r<2.216)a=.05;
vec3 o=w-cen;float b=dot(o,sun);float s=length(o-b*sun);float sh=b<0.?smoothstep(rad*.97,rad*1.03,s):1.;
vec3 c=mix(vec3(.62,.55,.45),vec3(.94,.86,.72),smoothstep(1.24,1.8,r));gl_FragColor=vec4(c*(.10+.90*sh),a);}`],
  line: [`attribute vec3 a,b;attribute vec2 k;attribute vec4 c;uniform mat4 vp;uniform vec2 res;uniform float wd;varying vec4 col;
void main(){vec4 A=vp*vec4(a,1.),B=vp*vec4(b,1.);float n=.002;col=c;
if(A.w<n&&B.w<n){gl_Position=vec4(2.,2.,2.,1.);return;}
if(A.w<n)A=mix(A,B,(n-A.w)/(B.w-A.w));if(B.w<n)B=mix(B,A,(n-B.w)/(A.w-B.w));
vec2 s=(B.xy/B.w-A.xy/A.w)*res;float L=length(s);s=L>1e-5?s/L:vec2(1.,0.);vec4 P=k.x<.5?A:B;
P.xy+=vec2(-s.y,s.x)*k.y*wd/res*P.w;gl_Position=P;}`, `varying vec4 col;void main(){gl_FragColor=col;}`],
  pts: [`attribute vec3 p;attribute vec4 c;attribute float s;uniform mat4 vp;uniform float px;varying vec4 col;void main(){gl_Position=vp*vec4(p,1.);gl_PointSize=s*px;col=c;}`,
  `uniform float soft;varying vec4 col;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=soft>.5?pow(1.-r,2.2)+smoothstep(.42,.2,r):smoothstep(1.,.78,r);gl_FragColor=vec4(col.rgb,col.a*min(a,1.));}`],
  bg: [`attribute vec2 q;varying vec2 s;void main(){s=q;gl_Position=vec4(q,.9999,1.);}`,
  `uniform sampler2D tex;uniform vec3 rx,ry,rz,up,sd;uniform vec2 sc;uniform float oy,gal,grd,dl;uniform mat3 toG;varying vec2 s;
void main(){vec3 d=normalize(rx*s.x*sc.x+ry*(s.y-oy)*sc.y-rz);vec3 g=toG*d;
float l=atan(g.y,g.x)/6.2831853,b=asin(clamp(g.z,-1.,1.))/3.14159265;vec3 c=texture2D(tex,vec2(fract(.5-l),.5+b)).rgb;
c=c*gal+vec3(.010,.011,.016);
if(grd>.5){c+=vec3(.012,.017,.034);float h=dot(d,up);float day=dl;vec3 sky=mix(vec3(.55,.70,.86),vec3(.13,.33,.66),smoothstep(0.,.75,h));
 float gl=pow(max(dot(d,sd),0.),6.);sky+=vec3(.5,.28,.10)*gl*(1.-day*.5);c+=sky*day*.85+vec3(.75,.32,.12)*gl*exp(-6.*abs(h))*(1.-day)*smoothstep(-.32,-.02,dot(sd,up));
 vec3 e=vec3(.035,.045,.04)+vec3(.10,.115,.09)*day;c=mix(e*(1.+h*.6),c,smoothstep(-.006,.006,h));c+=vec3(.05,.075,.065)*exp(-abs(h)*22.);}
gl_FragColor=vec4(c,1.);}`],
  flat: [`attribute vec2 q;uniform mat4 vp;varying vec2 t;void main(){t=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vp*vec4(q.x*3.14159265,q.y*1.57079633,0.,1.);}`,
  `uniform sampler2D tex,nig,clo;uniform vec3 sun;uniform float hasClo;varying vec2 t;void main(){float lo=(t.x-.5)*6.2831853,la=(.5-t.y)*3.14159265;vec3 N=vec3(cos(la)*cos(lo),cos(la)*sin(lo),sin(la));float d=dot(N,sun);
vec3 c=texture2D(tex,t).rgb;if(hasClo>.5){vec3 k=texture2D(clo,t).rgb;float m=max(k.r,max(k.g,k.b)),lo=min(k.r,min(k.g,k.b));c=mix(c,vec3(.90,.92,.95),smoothstep(.28,.95,lo-1.6*(m-lo))*.86);}
float day=smoothstep(-.10,.08,d);vec3 n=texture2D(nig,t).rgb;gl_FragColor=vec4(mix(c*vec3(.13,.16,.24)+max(n-.04,0.)*1.5,c*.92,day),1.);}`],
  yld: [`attribute vec3 p,c;attribute vec2 d;uniform mat4 vp;uniform vec3 eye,ust;uniform float ml,px,k,mn,mx,uc,poz,apx,al;varying vec4 col;varying float sz;
void main(){gl_Position=vp*vec4(p,1.);float m=d.x;if(uc>.5){float r=max(length(p-eye),.001);m+=2.1714724*log(r)-5.-poz;}
float a=clamp((ml-m)*.8+.15,0.,1.);sz=clamp(px*(1.2+k*(ml-m)),px*mn,px*mx);if(d.y>0.)sz=max(px*mn,d.y*apx);if(dot(p,ust)<-.004)a=0.;if(a<=0.){gl_Position=vec4(2.,2.,2.,1.);sz=0.;}gl_PointSize=sz;col=vec4(c,a*al);}`,
  `uniform float hal,px;varying vec4 col;varying float sz;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a;
if(hal>.5){float w=min(.45,3.2*px/sz);a=smoothstep(1.-w-.06,1.-w,r)*smoothstep(1.,.96,r)*.85;}else a=pow(1.-r,2.1)+smoothstep(.5,.2,r);gl_FragColor=vec4(col.rgb,col.a*min(a,1.));}`],
  yama: [`attribute vec2 q;uniform mat4 vp;uniform vec3 c,e,n;uniform float s;varying vec2 t;void main(){t=vec2(.5-q.x*.5,.5-q.y*.5);gl_Position=vp*vec4(c+(e*q.x+n*q.y)*s,1.);}`,
  `uniform sampler2D tex;uniform float al;varying vec2 t;void main(){vec2 k=min(t,1.-t);float a=smoothstep(0.,.04,min(k.x,k.y));gl_FragColor=vec4(texture2D(tex,t).rgb,a*al);}`],
  glow: [`attribute vec2 q;uniform mat4 vp;uniform vec3 c;uniform vec2 sz;varying vec2 s;void main(){s=q;vec4 p=vp*vec4(c,1.);p.xy+=q*sz*p.w;gl_Position=p;}`,
  `uniform vec3 col;varying vec2 s;void main(){float r=length(s);if(r>1.)discard;float a=pow(1.-r,3.);gl_FragColor=vec4(col*a,1.);}`]
};

window.V3 = V; window.M4 = M;
window.makeGL = function (canvas) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const P = {};
  for (const k in SRC) {
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, SRC[k][0]], [gl.FRAGMENT_SHADER, PREC + SRC[k][1]]].forEach(([ty, s]) => {
      const sh = gl.createShader(ty); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(k + ': ' + gl.getShaderInfoLog(sh));
      gl.attachShader(pr, sh);
    });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(k + ': ' + gl.getProgramInfoLog(pr));
    const u = {}, a = {};
    for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(pr, i).name; u[n] = gl.getUniformLocation(pr, n); }
    for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(pr, i).name; a[n] = gl.getAttribLocation(pr, n); }
    P[k] = { pr, u, a };
  }
  const buf = (d, t, dyn) => { const b = gl.createBuffer(); gl.bindBuffer(t || gl.ARRAY_BUFFER, b); gl.bufferData(t || gl.ARRAY_BUFFER, d, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; };
  // küre
  const NX = 96, NY = 48, vv = [], ix = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const u = i / NX, v = j / NY, lo = (u - 0.5) * 2 * Math.PI, la = (0.5 - v) * Math.PI;
    vv.push(Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la), u, v);
  }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  const sph = { v: buf(new Float32Array(vv)), i: buf(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER), n: ix.length };
  const rv = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * 2 * Math.PI; rv.push(1.2 * Math.cos(a), 1.2 * Math.sin(a), 0, 2.3 * Math.cos(a), 2.3 * Math.sin(a), 0); }
  const ring = { v: buf(new Float32Array(rv)), n: rv.length / 3 };
  const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  let on = [];
  function use(k) { gl.useProgram(P[k].pr); on.forEach(i => gl.disableVertexAttribArray(i)); on = []; return P[k]; }
  function att(l, n, st, of) { if (l === undefined || l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st * 4, of * 4); on.push(l); }
  const blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([90, 90, 95, 255]));
  const black = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, black); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  const ani = gl.getExtension('EXT_texture_filter_anisotropic');
  function bind(slot, t, loc, d) { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, t || d || blank); gl.uniform1i(loc, slot); }
  const G = {
    gl, maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE),
    upload(img, old, duz) {
      const t = old || gl.createTexture(), po = x => (x & (x - 1)) === 0; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      const p2 = po(img.width) && po(img.height), mip = p2 && !duz;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, p2 ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      return t;
    },
    clear() { gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0.035, 0.035, 0.043, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); },
    zclear() { gl.clear(gl.DEPTH_BUFFER_BIT); },
    body(o) {
      const q = use('body'), u = q.u; gl.bindBuffer(gl.ARRAY_BUFFER, sph.v); att(q.a.p, 3, 5, 0); att(q.a.uv, 2, 5, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sph.i);
      gl.uniformMatrix4fv(u.vp, false, o.vp); gl.uniformMatrix4fv(u.m, false, o.m); gl.uniform3fv(u.sun, o.sun); gl.uniform3fv(u.eye, o.eye);
      gl.uniform1f(u.kind, o.kind || 0); gl.uniform1f(u.hasDet, o.det ? 1 : 0); gl.uniform1f(u.hasClo, o.clo ? 1 : 0); gl.uniform1f(u.amb, o.amb === undefined ? 0.07 : o.amb); gl.uniform4fv(u.box, o.box || [0, 0, 1, 1]);
      bind(0, o.tex, u.tex); bind(1, o.nig, u.nig, black); bind(2, o.det, u.det, black); bind(3, o.clo, u.clo, black);
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.drawElements(gl.TRIANGLES, sph.n, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE);
    },
    air(vp, m, sun, eye, th) {
      const q = use('air'); gl.bindBuffer(gl.ARRAY_BUFFER, sph.v); att(q.a.p, 3, 5, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sph.i);
      gl.uniformMatrix4fv(q.u.vp, false, vp); gl.uniformMatrix4fv(q.u.m, false, m); gl.uniform3fv(q.u.sun, sun); gl.uniform3fv(q.u.eye, eye); gl.uniform1f(q.u.th, th);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT);
      gl.drawElements(gl.TRIANGLES, sph.n, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND);
    },
    ring(vp, m, sun, cen, rad) {
      const q = use('ring'); gl.bindBuffer(gl.ARRAY_BUFFER, ring.v); att(q.a.p, 3, 3, 0);
      gl.uniformMatrix4fv(q.u.vp, false, vp); gl.uniformMatrix4fv(q.u.m, false, m); gl.uniform3fv(q.u.sun, sun); gl.uniform3fv(q.u.cen, cen); gl.uniform1f(q.u.rad, rad);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, ring.n); gl.depthMask(true); gl.disable(gl.BLEND);
    },
    /* kalın çizgi: noktalar -> tampon. brk(i): i ile i+1 arasını atla */
    strip(pts, col, old, brk) {
      const n = pts.length - 1, d = new Float32Array(n * 6 * 12), K = [[0, -1], [0, 1], [1, -1], [1, -1], [0, 1], [1, 1]]; let o = 0;
      for (let i = 0; i < n; i++) {
        if (brk && brk(i)) continue;
        const a = pts[i], b = pts[i + 1], ca = typeof col === 'function' ? col(i) : col, cb = typeof col === 'function' ? col(i + 1) : col;
        for (const k of K) { const c = k[0] ? cb : ca, s = [a[0], a[1], a[2], b[0], b[1], b[2], k[0], k[1]]; for (let j = 0; j < 8; j++) d[o++] = s[j]; for (let j = 0; j < 4; j++) d[o++] = c[j]; }
      }
      const L = old || { b: gl.createBuffer() }; gl.bindBuffer(gl.ARRAY_BUFFER, L.b); gl.bufferData(gl.ARRAY_BUFFER, d.subarray(0, o), gl.DYNAMIC_DRAW); L.n = o / 12; return L;
    },
    line(vp, L, w, noz) {
      if (!L || !L.n) return; const q = use('line'); gl.bindBuffer(gl.ARRAY_BUFFER, L.b); att(q.a.a, 3, 12, 0); att(q.a.b, 3, 12, 3); att(q.a.k, 2, 12, 6); att(q.a.c, 4, 12, 8);
      gl.uniformMatrix4fv(q.u.vp, false, vp); gl.uniform2f(q.u.res, canvas.width, canvas.height); gl.uniform1f(q.u.wd, w * G.dpr);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); if (noz) gl.disable(gl.DEPTH_TEST);
      gl.drawArrays(gl.TRIANGLES, 0, L.n); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    },
    dyn: () => gl.createBuffer(),
    points(vp, b, data, n, o) { // data: x y z r g b a s
      if (!n) return; o = o || {}; const q = use('pts'); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (data) gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * 8), gl.DYNAMIC_DRAW);
      att(q.a.p, 3, 8, 0); att(q.a.c, 4, 8, 3); att(q.a.s, 1, 8, 7); gl.uniformMatrix4fv(q.u.vp, false, vp); gl.uniform1f(q.u.px, G.dpr); gl.uniform1f(q.u.soft, o.soft ? 1 : 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, o.soft ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); if (o.noz) gl.disable(gl.DEPTH_TEST);
      gl.drawArrays(gl.POINTS, 0, n); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    },
    bg(o) {
      const q = use('bg'), u = q.u; gl.bindBuffer(gl.ARRAY_BUFFER, quad); att(q.a.q, 2, 2, 0);
      const v = o.view, t = Math.tan(o.fov / 2); gl.uniform3f(u.rx, v[0], v[4], v[8]); gl.uniform3f(u.ry, v[1], v[5], v[9]); gl.uniform3f(u.rz, v[2], v[6], v[10]);
      gl.uniform2f(u.sc, t * o.as, t); gl.uniform1f(u.oy, o.oy || 0); gl.uniform1f(u.gal, o.gal); gl.uniform1f(u.grd, o.up ? 1 : 0); gl.uniform1f(u.dl, o.day || 0);
      gl.uniform3fv(u.up, o.up || [0, 0, 1]); gl.uniform3fv(u.sd, o.sun || [0, 0, 1]); gl.uniformMatrix3fv(u.toG, false, o.toG); bind(0, o.tex, u.tex, black);
      gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST);
    },
    flat(vp, tex, nig, sun, clo) {
      const q = use('flat'); gl.bindBuffer(gl.ARRAY_BUFFER, quad); att(q.a.q, 2, 2, 0); gl.uniformMatrix4fv(q.u.vp, false, vp); gl.uniform3fv(q.u.sun, sun); gl.uniform1f(q.u.hasClo, clo ? 1 : 0);
      bind(0, tex, q.u.tex); bind(1, nig, q.u.nig, black); bind(2, clo, q.u.clo, black); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST);
    },
    /* x y z  r g b  kadir açısal-çap */
    sabitTampon(d) { return { b: buf(d), n: d.length / 8 }; },
    stars(vp, B, o) {
      if (!B || !B.n) return; const q = use('yld'), u = q.u; gl.bindBuffer(gl.ARRAY_BUFFER, B.b); att(q.a.p, 3, 8, 0); att(q.a.c, 3, 8, 3); att(q.a.d, 2, 8, 6);
      gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform3fv(u.eye, o.eye || [0, 0, 0]); gl.uniform3fv(u.ust, o.ust || [0, 0, 0]); gl.uniform1f(u.ml, o.ml); gl.uniform1f(u.px, G.dpr); gl.uniform1f(u.k, o.k || 1.2); gl.uniform1f(u.mn, o.mn || 1.4); gl.uniform1f(u.mx, o.mx || 13);
      gl.uniform1f(u.uc, o.uc ? 1 : 0); gl.uniform1f(u.poz, o.poz || 0); gl.uniform1f(u.apx, o.apx || 0); gl.uniform1f(u.al, o.al === undefined ? 1 : o.al); gl.uniform1f(u.hal, o.hal ? 1 : 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, o.hal ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.POINTS, 0, B.n); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    },
    patch(vp, y, al) {
      const q = use('yama'), u = q.u; gl.bindBuffer(gl.ARRAY_BUFFER, quad); att(q.a.q, 2, 2, 0); gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform3fv(u.c, y.c); gl.uniform3fv(u.e, y.e); gl.uniform3fv(u.n, y.n); gl.uniform1f(u.s, y.s); gl.uniform1f(u.al, al); bind(0, y.t, u.tex);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    },
    sil(t) { gl.deleteTexture(t); },
    glow(vp, c, r, col) {
      const q = use('glow'); gl.bindBuffer(gl.ARRAY_BUFFER, quad); att(q.a.q, 2, 2, 0); gl.uniformMatrix4fv(q.u.vp, false, vp); gl.uniform3fv(q.u.c, c); gl.uniform2fv(q.u.sz, r); gl.uniform3fv(q.u.col, col);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.disable(gl.BLEND);
    }
  };
  return G;
};
})();
