const fs=require('fs'),vm=require('vm');for(const f of['sgp4','astro'])vm.runInThisContext(fs.readFileSync(__dirname+'/../web/js/'+f+'.js','utf8'));
const jdY=(y,d)=>Date.UTC(1900+y,0,1)/864e5+2440587.5+d-1;
let o=[];
function t(name,el,ref){const s=SGP4.init(el);for(const[k,r]of ref){SGP4.prop(s,k,o);console.log(name,k,'fark km',Math.hypot(o[0]-r[0],o[1]-r[1],o[2]-r[2]).toFixed(3))}}
t('LEO 88888',{jd:jdY(80,275.98708465),no:16.05824518,e:.0086731,i:72.8435,node:115.9689,argp:52.6988,m:110.5714,bstar:.66816e-4},[[0,[2328.97048951,-5995.22076416,1719.97067261]],[720,[2567.56195068,-6112.50384522,713.96397400]],[1440,[2742.55133057,-6079.67144775,-326.38095856]]]);
t('Derin 11801',{jd:jdY(80,230.29629788),no:2.28537848,e:.7318036,i:46.7916,node:230.4354,argp:47.4722,m:10.4117,bstar:.014311},[[0,[7473.37066650,428.95261765,5828.74786377]],[720,[14271.28759766,24110.46411133,-4725.76837158]],[1440,[9787.86975097,33753.34667969,-15030.81176758]]]);
const T=Date.UTC(2026,11,26,12);
const hms=(h,m,s)=>(h+m/60+s/3600)*15,dms=(s,d,m,x)=>s*(d+m/60+x/3600);
const ref={mercury:[hms(18,3,26.92),dms(-1,24,44,.6),1.44282427,-1.056],venus:[hms(15,4,54.57),dms(-1,13,56,23.7),.61164197,-4.625],mars:[hms(10,45,58.08),dms(1,11,10,5.4),.95828767,-.089],jupiter:[hms(9,55,35.74),dms(1,13,35,13.7),4.67213429,-2.372],saturn:[hms(0,32,27.53),dms(1,0,48,14.7),9.29832536,.714],moon:[hms(8,46,17.11),dms(1,19,5,57.8),.0024135489,-11.987]};
for(const n in ref){const a=Astro.radec(Astro.eclToEq(Astro.geo(n,T))),r=ref[n];const c=Math.cos(r[1]*Math.PI/180);console.log(n.padEnd(8),'açı farkı °',Math.hypot((a.ra*180/Math.PI-r[0])*c,a.dec*180/Math.PI-r[1]).toFixed(3),'uzaklık farkı %',((a.r/r[2]-1)*100).toFixed(3),'kadir',Astro.magnitude(n,T).toFixed(2),'JPL',r[3])}
// ISS
const iss={jd:Astro.jd(Date.parse('2026-12-25T16:51:43.133Z')),no:15.4999616,e:.00066468,i:51.6324,node:72.1812,argp:167.1757,m:192.9402,bstar:.00011918};
const s=SGP4.init(iss);for(const[ts,la,lo,al]of[[1798286400,35.3632,-60.7397,415.6],[1798300800,-13.18486,81.60873,424.55]]){SGP4.prop(s,(Astro.jd(ts*1e3)-iss.jd)*1440,o);const q=Astro.geodetic(o,ts*1e3);console.log('ISS',q.lat.toFixed(3),q.lon.toFixed(3),q.alt.toFixed(1),'ref',la,lo,al)}
for(const[n,ep,no,e,i,node,argp,m]of[['Türksat 6A','2026-12-22T09:22:17.859Z',1.00272406,.00049564,.0351,171.0962,80.6843,21.7514],['Türksat 4A','2026-12-25T19:24:00.850Z',1.00271958,.00053026,.0554,294.3587,345.8794,147.0758],['Türksat 5A','2026-12-23T23:40:28.944Z',1.0027135,3.405e-5,.0242,62.2543,210.0471,206.2643]]){const j=Astro.jd(Date.parse(ep)),q=SGP4.init({jd:j,no,e,i,node,argp,m,bstar:0});SGP4.prop(q,(Astro.jd(T)-j)*1440,o);const g=Astro.geodetic(o,T);console.log(n,'boylam',g.lon.toFixed(2),'enlem',g.lat.toFixed(2),'yük',g.alt.toFixed(0))}
