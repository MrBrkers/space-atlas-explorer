/* English texts for data.js. Loaded right after it when the language is English. */
{
  const P = {
    sun: { ad: 'Sun', tur: 'Star', wiki: 'Sun', ozet: 'A yellow dwarf star that holds about 99.86% of the mass of the Solar System. Every second, roughly 600 million tonnes of hydrogen turn into helium in its core.',
      bilgi: [['Diameter', '1,391,400 km'], ['Surface temperature', '≈ 5,500 °C'], ['Core', '≈ 15 million °C'], ['Age', '≈ 4.6 billion years'], ['Rotation', '≈ 25 days (equator)'], ['Light to Earth', '≈ 8 min 20 s']], ilginc: 'Never look at the Sun with the naked eye or binoculars. You need a certified solar filter to observe it.' },
    mercury: { ad: 'Mercury', tur: 'Rocky planet', wiki: 'Mercury (planet)', ozet: 'The smallest planet and the closest to the Sun. With no atmosphere to hold heat, day and night differ by about 600 °C.',
      bilgi: [['Diameter', '4,880 km'], ['One year', '88 days'], ['One day', '176 Earth days'], ['Moons', 'None'], ['Temperature', '−180 … 430 °C'], ['Gravity', '3.7 m/s²']], ilginc: 'It never gets more than 28° away from the Sun in our sky, so it can only be seen in twilight.' },
    venus: { ad: 'Venus', tur: 'Rocky planet', wiki: 'Venus', ozet: 'The hottest planet in the Solar System because of its thick carbon dioxide atmosphere. It is the brightest object in the sky after the Sun and the Moon.',
      bilgi: [['Diameter', '12,104 km'], ['One year', '225 days'], ['One day', '117 Earth days'], ['Moons', 'None'], ['Surface temperature', '≈ 465 °C'], ['Surface pressure', '92 times Earth’s']], ilginc: 'It spins backwards: on Venus the Sun rises in the west.' },
    earth: { ad: 'Earth', tur: 'Rocky planet', wiki: 'Earth', ozet: 'The only place known to have liquid water on its surface, and life. Oceans cover about 71% of it.',
      bilgi: [['Diameter', '12,756 km'], ['One year', '365.25 days'], ['One day', '24 hours'], ['Moons', '1 (the Moon)'], ['Average temperature', '≈ 15 °C'], ['Distance to the Sun', '149.6 million km']], ilginc: 'Open the Satellites tab below to see what is orbiting it right now.' },
    moon: { ad: 'Moon', tur: 'Earth’s moon', wiki: 'Moon', ozet: 'Earth’s only natural satellite. It spins once per orbit, so we always see the same side.',
      bilgi: [['Diameter', '3,475 km'], ['Orbit', '27.3 days'], ['Phase cycle', '29.5 days'], ['Average distance', '384,400 km'], ['Temperature', '−173 … 127 °C'], ['Gravity', '1.62 m/s²']], ilginc: 'It drifts about 3.8 cm farther from Earth every year.' },
    mars: { ad: 'Mars', tur: 'Rocky planet', wiki: 'Mars', ozet: 'Its iron oxide dust makes it look red. It is home to Olympus Mons (≈ 22 km), the tallest known volcano in the Solar System.',
      bilgi: [['Diameter', '6,792 km'], ['One year', '687 days'], ['One day', '24 h 39 min'], ['Moons', '2 (Phobos, Deimos)'], ['Average temperature', '≈ −63 °C'], ['Gravity', '3.71 m/s²']], ilginc: 'It comes close to Earth about every 26 months and gets clearly brighter.' },
    jupiter: { ad: 'Jupiter', tur: 'Gas giant', wiki: 'Jupiter', ozet: 'The largest planet in the Solar System. The Great Red Spot is a giant storm wider than Earth that has been watched for at least 150 years.',
      bilgi: [['Diameter', '142,984 km'], ['One year', '11.9 years'], ['One day', '9 h 56 min'], ['Moons', 'More than 95'], ['Cloud tops', '≈ −110 °C'], ['Mass', '318 times Earth’s']], ilginc: 'Small binoculars are enough to see its four largest moons: Io, Europa, Ganymede and Callisto.' },
    saturn: { ad: 'Saturn', tur: 'Gas giant', wiki: 'Saturn', ozet: 'Known for its rings, which are mostly water ice. They span hundreds of thousands of kilometres but are only about 10 metres thick in most places.',
      bilgi: [['Diameter', '120,536 km'], ['One year', '29.4 years'], ['One day', '10 h 33 min'], ['Moons', 'More than 270'], ['Cloud tops', '≈ −140 °C'], ['Density', '0.69 g/cm³ (less than water)']], ilginc: 'A small telescope with 25–30× magnification is enough to see the rings.' },
    uranus: { ad: 'Uranus', tur: 'Ice giant', wiki: 'Uranus', ozet: 'Its axis is tilted by about 98°, so it almost rolls along its orbit. Methane in its atmosphere gives it a cyan colour.',
      bilgi: [['Diameter', '51,118 km'], ['One year', '84 years'], ['One day', '17 h 14 min'], ['Moons', 'More than 28'], ['Cloud tops', '≈ −195 °C'], ['Visited by', 'Voyager 2 (1986)']], ilginc: 'Under a very dark sky it is at the limit of the naked eye. Binoculars find it easily.' },
    neptune: { ad: 'Neptune', tur: 'Ice giant', wiki: 'Neptune', ozet: 'The planet farthest from the Sun, and the windiest world in the Solar System, with winds of up to 2,000 km/h.',
      bilgi: [['Diameter', '49,528 km'], ['One year', '165 years'], ['One day', '16 h 6 min'], ['Moons', '16'], ['Cloud tops', '≈ −200 °C'], ['Visited by', 'Voyager 2 (1989)']], ilginc: 'It cannot be seen with the naked eye. In 1846 its position was calculated first, then confirmed with a telescope.' }
  };
  for (const k in P) Object.assign(PLANETS[k], P[k]);

  const C = { ist: 'Space stations', tel: 'Telescopes and science', tr: 'Turkish satellites', hava: 'Weather', yer: 'Earth observation', gnss: 'Navigation (GPS, Galileo…)', geo: 'Communications (geostationary)', vis: '100+ brightest in the sky', star: 'Starlink (thousands)' };
  CATS.forEach(c => { c.ad = C[c.id]; });

  const U = {
    25544: ['International Space Station', 'A laboratory the size of a football pitch, crewed without a break since November 2000. It circles Earth about every 93 minutes.', 'International Space Station'],
    48274: ['Tiangong Space Station', 'China’s permanently crewed space station, built from three modules. Its core module, Tianhe, was launched in April 2021.', 'Tiangong space station'],
    20580: ['Hubble Space Telescope', 'A telescope with a 2.4-metre mirror, working since 1990. It has made more than 1.5 million observations in visible and ultraviolet light.', 'Hubble Space Telescope'],
    25867: ['Chandra X-ray Observatory', 'Takes X-ray images of black holes, supernova remnants and galaxy clusters. Its very elongated orbit carries it beyond 130,000 km.', 'Chandra X-ray Observatory'],
    25989: ['XMM-Newton', 'ESA’s X-ray observatory, working in an elongated 48-hour orbit since 1999.'],
    28485: ['Swift Observatory', 'Catches gamma-ray bursts and turns its telescopes towards them within minutes.'],
    33053: ['Fermi Gamma-ray Telescope', 'Scans the whole sky in gamma rays about every 3 hours.'],
    38358: ['NuSTAR', 'The first orbiting telescope able to focus high-energy X-rays. It studies the surroundings of black holes.'],
    43435: ['TESS', 'Looks for exoplanets passing in front of their stars. It follows a 13.7-day orbit in 2:1 resonance with the Moon.'],
    44874: ['CHEOPS', 'An ESA telescope that precisely measures the size of known exoplanets.'],
    49954: ['IXPE', 'Measures the polarisation of X-rays to study magnetic fields around neutron stars and black holes.'],
    57800: ['XRISM', 'A high-resolution X-ray spectroscopy observatory by JAXA and NASA (2023).'],
    60133: ['GOES-19 (GOES-East)', 'Stays fixed above 75.2° west. It images the Americas and the Atlantic every 10 minutes.'],
    51850: ['GOES-18 (GOES-West)', 'Stays fixed above 137° west. It watches the Pacific and western North America.'],
    41836: ['Himawari-9', 'The Japan Meteorological Agency’s satellite at 140.7° east. It images the Asia–Pacific hemisphere every 10 minutes.'],
    54743: ['Meteosat-12 (MTG-I1)', 'A new-generation weather satellite that images Europe and Africa from 0° longitude every 10 minutes.'],
    25994: ['Terra', 'NASA’s Earth observation satellite, monitoring land, sea and atmosphere since 1999.'],
    27424: ['Aqua', 'A NASA satellite that follows the water cycle: ocean, clouds, snow and ice.'],
    43013: ['NOAA-20', 'The polar weather satellite behind the “yesterday’s real clouds” layer in this app.'],
    39084: ['Landsat 8', 'Images the whole land surface at 30-metre resolution every 16 days.'],
    49260: ['Landsat 9', 'The twin of Landsat 8. Together they image every place every 8 days.'],
    60233: ['Türksat 6A', 'The first communications satellite built in Türkiye. Launched in July 2024, it works at 42° east.', 'Türksat 6A'],
    47306: ['Türksat 5A', 'A communications satellite launched in January 2021, stationed at 31° east.', 'Türksat 5A'],
    50212: ['Türksat 5B', 'A high-capacity Ka-band satellite launched in December 2021, at 42° east.', 'Türksat 5B'],
    39522: ['Türksat 4A', 'Launched in February 2014. It broadcasts television and data from 42° east.', 'Türksat 4A'],
    40984: ['Türksat 4B', 'A communications satellite launched in October 2015.', 'Türksat 4B'],
    33056: ['Türksat 3A', 'A communications satellite launched in June 2008.', 'Türksat 3A'],
    39152: ['TURKSAT-3USat', 'A CubeSat developed at Istanbul Technical University and launched in 2013.'],
    39030: ['Göktürk-2', 'An Earth observation satellite developed by TÜBİTAK UZAY and TUSAŞ. Launched on 18 December 2012.', 'Göktürk-2'],
    41875: ['Göktürk-1', 'A high-resolution Earth observation satellite. Launched on 5 December 2016.', 'Göktürk-1'],
    56178: ['İMECE', 'Türkiye’s first domestically built Earth observation satellite with sub-metre resolution. Launched in April 2023.', 'İMECE']
  };
  for (const k in U) { const s = SATS[k]; s.ad = U[k][0]; s.ozet = U[k][1]; s.wiki = U[k][2]; }
  const Z = { 'd-170': ['James Webb Space Telescope', 'Observes in infrared with a 6.5-metre gold-coated mirror. It circles the L2 point, about 1.5 million km from Earth.', 'James Webb Space Telescope'], 'd-211': ['Nancy Grace Roman Telescope', 'Launched in 2026. As sharp as Hubble, but it captures an area about 100 times wider in a single frame.'], 'd-680': ['Euclid', 'ESA’s wide-field telescope (2023) for studying dark matter and dark energy, near L2.'], 'd-21': ['SOHO', 'Has watched the Sun without a break since 1995, from around the L1 point on the sunward side.'] };
  DERIN.forEach(d => { [d.ad, d.ozet, d.wiki] = Z[d.id]; });

  const L = { 'iss-hd': ['ISS external cameras', 'Earth from cameras outside the station'], sen: ['ISS 4K Earth camera', '4K cameras on the Columbus module'], iss: ['ISS inside and outside', 'Inside while the crew is working, outside at other times'], meteosat: ['Meteosat-12', 'Europe and Africa · every 10 minutes'], goes19: ['GOES-19', 'Americas and Atlantic · every 10 minutes'], goes18: ['GOES-18', 'Pacific and western Americas · every 10 minutes'], himawari: ['Himawari-9', 'Asia, Australia and Pacific · every 10 minutes, night side is black'], epic: ['DSCOVR EPIC', 'The whole Earth from 1.5 million km · 1–3 days old'] };
  for (const k in L) [CANLI[k].ad, CANLI[k].ozet] = L[k];
  CANLI.meteosat.bolge = { 'Europe': [32, -14, 66, 46], 'Türkiye': [33, 23, 45, 47], 'Full disk': [-68, -68, 68, 68] };

  const TR = { ...SEHIR }; for (const k in SEHIR) delete SEHIR[k];
  Object.assign(SEHIR, { 'Istanbul': TR['İstanbul'], 'Amsterdam': [52.37, 4.9], 'Athens': [37.98, 23.73], 'Auckland': [-36.85, 174.76], 'Bangkok': [13.76, 100.5], 'Berlin': [52.52, 13.4], 'Brussels': [50.85, 4.35], 'Buenos Aires': [-34.6, -58.38], 'Cairo': [30.04, 31.24], 'Chicago': [41.88, -87.63], 'Copenhagen': [55.68, 12.57], 'Delhi': [28.61, 77.21], 'Denver': [39.74, -104.99], 'Dubai': [25.2, 55.27], 'Dublin': [53.35, -6.26], 'Helsinki': [60.17, 24.94], 'Hong Kong': [22.32, 114.17], 'Houston': [29.76, -95.37], 'Jakarta': [-6.21, 106.85], 'Johannesburg': [-26.2, 28.05], 'Lagos': [6.52, 3.38], 'Lisbon': [38.72, -9.14], 'London': [51.51, -.13], 'Los Angeles': [34.05, -118.24], 'Madrid': [40.42, -3.7], 'Mexico City': [19.43, -99.13], 'Mumbai': [19.08, 72.88], 'Nairobi': [-1.29, 36.82], 'New York': [40.71, -74.01], 'Oslo': [59.91, 10.75], 'Paris': [48.86, 2.35], 'Prague': [50.08, 14.44], 'Rome': [41.9, 12.5], 'San Francisco': [37.77, -122.42], 'Sao Paulo': [-23.55, -46.63], 'Seattle': [47.61, -122.33], 'Seoul': [37.57, 126.98], 'Singapore': [1.35, 103.82], 'Stockholm': [59.33, 18.07], 'Sydney': [-33.87, 151.21], 'Tokyo': [35.68, 139.69], 'Toronto': [43.65, -79.38], 'Vienna': [48.21, 16.37], 'Warsaw': [52.23, 21.01], 'Washington, DC': [38.91, -77.04], 'Zurich': [47.38, 8.54] });
  for (const k in TR) if (k !== 'İstanbul') SEHIR[k === 'İzmir' ? 'Izmir' : k] = TR[k];

  const Y = { 'İstanbul': 'Istanbul', 'Atina': 'Athens', 'Roma': 'Rome', 'Londra': 'London', 'Moskova': 'Moscow', 'Kiev': 'Kyiv', 'Bakü': 'Baku', 'Tahran': 'Tehran', 'Bağdat': 'Baghdad', 'Riyad': 'Riyadh', 'Kahire': 'Cairo', 'Hartum': 'Khartoum', 'Kinşasa': 'Kinshasa', 'Cezayir': 'Algiers', 'Trablus': 'Tripoli', 'Karaçi': 'Karachi', 'Kolombo': 'Colombo', 'Dakka': 'Dhaka', 'Taşkent': 'Tashkent', 'Ulan Batur': 'Ulaanbaatar', 'Urumçi': 'Urumqi', 'Pekin': 'Beijing', 'Şanghay': 'Shanghai', 'Singapur': 'Singapore', 'Cakarta': 'Jakarta', 'Seul': 'Seoul', 'Sidney': 'Sydney', 'Québec': 'Quebec City', 'Panama': 'Panama City', 'Azor Adaları': 'the Azores', 'Kanarya Adaları': 'the Canary Islands', 'Maldivler': 'the Maldives', 'Paskalya Adası': 'Easter Island', 'Galapagos': 'the Galápagos' };
  YERLER.forEach(y => { y[0] = Y[y[0]] || y[0]; });
  STARS.forEach(s => { s[0] = { 'Kutup Yıldızı': 'Polaris', 'Ülker': 'Pleiades' }[s[0]] || s[0]; });
  const T = { 'Büyük Ayı': 'Big Dipper', 'Kraliçe': 'Cassiopeia', 'Kuğu': 'Cygnus', 'Aslan': 'Leo', 'Kanatlı At': 'Pegasus', 'İkizler': 'Gemini', 'Büyük Köpek': 'Canis Major', 'Akrep': 'Scorpius', 'Çalgı': 'Lyra', 'Arabacı': 'Auriga', 'Haç': 'Southern Cross' };
  for (const k in T) { TAKIM[T[k]] = TAKIM[k]; delete TAKIM[k]; }
}
