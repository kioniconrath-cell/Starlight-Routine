import { ConstellationData, DeepSkyObject, StarEntry } from '../types';

export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;

/** Bright background reference stars (J2000 RA in hours, Dec in degrees, Vmag, name, spectral tint) */
export const BG_STARS: StarEntry[] = [
  [2.5303, 89.2641, 1.98, 'Polaris', '#fff4d8'],
  [6.7525, -16.7161, -1.46, 'Sirius', '#d7eaff'],
  [14.261, 19.1824, -0.05, 'Arcturus', '#ffc98d'],
  [18.6156, 38.7837, 0.03, 'Vega', '#cfe4ff'],
  [5.2782, 45.998, 0.08, 'Capella', '#fff1b8'],
  [19.8464, 8.8683, 0.76, 'Altair', '#e8f2ff'],
  [4.5987, 16.5093, 0.87, 'Aldebaran', '#ffb380'],
  [7.655, 5.225, 0.34, 'Procyon', '#fff7e0'],
  [13.4199, -11.1613, 0.97, 'Spica', '#bfd8ff'],
  [16.4901, -26.432, 0.96, 'Antares', '#ff8c69'],
  [7.7553, 28.0262, 1.14, 'Pollux', '#ffd29e'],
  [22.9608, -29.6222, 1.16, 'Fomalhaut', '#e2eeff'],
];

/** Kid-friendly Deep-Sky Objects (M31, M42, M45, M8) with real J2000 coordinates */
export const DEEP_SKY: DeepSkyObject[] = [
  {
    id: 'm42',
    ra: 5.588,
    dec: -5.39,
    kind: 'nebula',
    color: '#ff96d5',
    names: {
      en: 'Orion Nebula',
      es: 'Nebulosa de Orión',
      fr: 'Nébuleuse d’Orion',
      de: 'Orionnebel',
    },
    facts: {
      en: 'The Orion Nebula is a glowing pink-and-blue cloud of space dust where brand-new baby stars are being born!',
      es: '¡La Nebulosa de Orión es una nube brillante de gas y polvo donde nacen nuevas estrellas!',
      fr: 'La nébuleuse d’Orion est un nuage rose et bleu brillant où naissent de toutes nouvelles étoiles !',
      de: 'Der Orionnebel ist eine leuchtende Wolke aus Gas und Staub, in der gerade neue Sterne geboren werden!',
    },
  },
  {
    id: 'm45',
    ra: 3.79,
    dec: 24.11,
    kind: 'cluster',
    color: '#88d4ff',
    names: {
      en: 'Pleiades (Seven Sisters)',
      es: 'Pléyades (Las Siete Hermanas)',
      fr: 'Les Pléiades',
      de: 'Plejaden (Siebengestirn)',
    },
    facts: {
      en: 'The Pleiades look like a tiny glittering jewel box of icy-blue stars huddled close together!',
      es: '¡Las Pléyades parecen un cofrecito de joyas azuladas brillando muy juntas en el cielo!',
      fr: 'Les Pléiades ressemblent à un petit coffre à bijoux d’étoiles bleu glacé blotties ensemble !',
      de: 'Die Plejaden funkeln wie ein kleines Schmuckkästchen aus eisblauen Sternen eng beieinander!',
    },
  },
  {
    id: 'm31',
    ra: 0.712,
    dec: 41.27,
    kind: 'galaxy',
    color: '#ffd996',
    names: {
      en: 'Andromeda Galaxy',
      es: 'Galaxia de Andrómeda',
      fr: 'Galaxie d’Andromède',
      de: 'Andromedagalaxie',
    },
    facts: {
      en: 'Andromeda is our giant neighbor spiral galaxy with around a trillion stars—and it’s the farthest thing you can see with just your eyes!',
      es: '¡Andrómeda es nuestra galaxia vecina gigante con casi un billón de estrellas!',
      fr: 'Andromède est notre immense galaxie voisine remplie de milliards et de milliards d’étoiles !',
      de: 'Andromeda ist unsere riesige Nachbargalaxie — das fernste Objekt, das man mit bloßem Auge sehen kann!',
    },
  },
  {
    id: 'm8',
    ra: 18.06,
    dec: -24.38,
    kind: 'nebula',
    color: '#7ef0d6',
    names: {
      en: 'Lagoon Nebula',
      es: 'Nebulosa de la Laguna',
      fr: 'Nébuleuse de la Lagune',
      de: 'Lagunennebel',
    },
    facts: {
      en: 'The Lagoon Nebula shines right inside the glowing Milky Way ribbon like a peaceful teal-and-rose cosmic cloud!',
      es: '¡La Nebulosa de la Laguna brilla justo dentro de la banda luminosa de la Vía Láctea!',
      fr: 'La nébuleuse de la Lagune brille au cœur de la Voie lactée comme un doux nuage coloré !',
      de: 'Der Lagunennebel schimmert mitten im leuchtenden Band der Milchstraße!',
    },
  },
];

/** Approximate galactic plane arc points (RAh, DecDeg) for rendering the Milky Way band */
export const MILKY_WAY_ARC: [number, number][] = (() => {
  // North Galactic Pole: RA = 192.85948 deg, Dec = 27.12825 deg
  const ngpRa = 192.85948 * DEG2RAD;
  const ngpDec = 27.12825 * DEG2RAD;
  const pts: [number, number][] = [];
  // Two orthonormal vectors spanning the galactic equator (perp to NGP)
  const nx = Math.cos(ngpDec) * Math.cos(ngpRa);
  const ny = Math.cos(ngpDec) * Math.sin(ngpRa);
  const nz = Math.sin(ngpDec);
  // Vector u = normalize([-ny, nx, 0])
  const ul = Math.hypot(-ny, nx);
  const ux = -ny / ul;
  const uy = nx / ul;
  const uz = 0;
  // Vector v = n x u
  const vx = ny * uz - nz * uy;
  const vy = nz * ux - nx * uz;
  const vz = nx * uy - ny * ux;

  for (let i = 0; i < 48; i++) {
    const th = (i / 48) * Math.PI * 2;
    const ct = Math.cos(th);
    const st = Math.sin(th);
    const x = ct * ux + st * vx;
    const y = ct * uy + st * vy;
    const z = ct * uz + st * vz;
    const dec = Math.asin(Math.max(-1, Math.min(1, z))) * RAD2DEG;
    const ra = (((Math.atan2(y, x) * RAD2DEG) / 15) % 24 + 24) % 24;
    pts.push([ra, dec]);
  }
  return pts;
})();

/** Accurate J2000 Star Catalog for 7 kid-friendly constellations */
export const CONSTS: ConstellationData[] = [
  {
    id: 'ori',
    ra: 5.58,
    dec: 0.5,
    color: '#7fd4ff',
    names: { en: 'Orion', es: 'Orión', fr: 'Orion', de: 'Orion' },
    subs: {
      en: 'The Friendly Hunter',
      es: 'El cazador amigable',
      fr: 'Le chasseur amical',
      de: 'Der freundliche Himmelsjäger',
    },
    stars: [
      [5.5856, 9.9342, 3.47, 'Meissa'],
      [5.9195, 7.4071, 0.42, 'Betelgeuse'],
      [5.4189, 6.3497, 1.64, 'Bellatrix'],
      [5.5334, -0.2991, 2.2, 'Mintaka'],
      [5.6036, -1.2019, 1.69, 'Alnilam'],
      [5.6793, -1.9426, 1.88, 'Alnitak'],
      [5.2423, -8.2016, 0.18, 'Rigel'],
      [5.7959, -9.6696, 2.07, 'Saiph'],
      [5.5905, -5.9099, 2.75, 'Hatysa'],
    ],
    lines: [
      [0, 1],
      [0, 2],
      [2, 1],
      [2, 3],
      [1, 5],
      [3, 4],
      [4, 5],
      [3, 6],
      [5, 7],
      [6, 7],
      [4, 8],
    ],
    facts: {
      en: [
        'Orion is easy to spot because of the three bright stars lined up in a row for his belt!',
        'Betelgeuse, Orion’s shoulder star, is a giant reddish star hundreds of times wider than our Sun.',
        'Rigel, at Orion’s foot, shines a dazzling blue-white and is one of the brightest stars in the sky.',
      ],
      es: [
        '¡Orión es fácil de encontrar por las tres estrellas brillantes alineadas en su cinturón!',
        'Betelgeuse, en el hombro de Orión, es una estrella gigante rojiza mucho más grande que el Sol.',
        'Rigel, en el pie de Orión, brilla de color azul blanco y es una de las estrellas más luminosas.',
      ],
      fr: [
        'Orion est facile à repérer grâce aux trois étoiles alignées qui forment sa ceinture !',
        'Bételgeuse, sur l’épaule d’Orion, est une étoile géante rougeâtre bien plus grande que notre Soleil.',
        'Rigel, au pied d’Orion, brille d’une belle lumière bleu-blanc très intense.',
      ],
      de: [
        'Orion erkennt man sofort an den drei hellen Sternen in einer Reihe, die seinen Gürtel bilden!',
        'Beteigeuze an Orions Schulter ist ein riesiger rötlicher Stern, viel größer als unsere Sonne.',
        'Rigel an Orions Fuß leuchtet strahlend blau-weiß und gehört zu den hellsten Sternen am Himmel.',
      ],
    },
  },
  {
    id: 'leo',
    ra: 10.65,
    dec: 17.5,
    color: '#ffd470',
    names: { en: 'Leo', es: 'Leo', fr: 'Lion', de: 'Löwe' },
    subs: {
      en: 'The Starry Lion',
      es: 'El león estelar',
      fr: 'Le lion étoilé',
      de: 'Der Sternenlöwe',
    },
    stars: [
      [9.7642, 23.7743, 2.97, 'Algenubi'],
      [9.8794, 26.0071, 3.88, 'Rasalas'],
      [10.2782, 23.4173, 3.43, 'Adhafera'],
      [10.3328, 19.8419, 2.37, 'Algieba'],
      [10.1222, 16.7627, 3.48, 'Al Jabhah'],
      [10.1396, 11.9672, 1.36, 'Regulus'],
      [11.2351, 20.524, 2.56, 'Zosma'],
      [11.2373, 15.4297, 3.33, 'Chertan'],
      [11.8177, 14.5723, 2.14, 'Denebola'],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [3, 6],
      [5, 7],
      [6, 7],
      [6, 8],
      [7, 8],
    ],
    facts: {
      en: [
        'The front of Leo looks like a backwards question mark called the Sickle, forming the lion’s head and mane!',
        'Regulus sits right at the lion’s heart and spins so fast that it bulges slightly at its middle.',
        'Denebola marks the tip of Leo’s tail and shines with bright white starlight.',
      ],
      es: [
        '¡La parte delantera de Leo parece un signo de interrogación al revés que dibuja su melena!',
        'Regulus brilla en el corazón del león y gira tan rápido que es un poco ovalada.',
        'Denébola marca la punta de la cola de Leo con una luz blanca muy brillante.',
      ],
      fr: [
        'L’avant du Lion forme un point d’interrogation à l’envers qui dessine sa crinière !',
        'Régulus brille dans le cœur du Lion et tourne si vite qu’elle est légèrement aplatie.',
        'Denebola marque le bout de la queue du Lion d’une belle lumière blanche.',
      ],
      de: [
        'Der Kopf und die Mähne des Löwen sehen am Himmel aus wie ein umgekehrtes Fragezeichen!',
        'Regulus leuchtet mitten im Herzen des Löwen und dreht sich rasend schnell.',
        'Denebola bildet die Schwanzspitze des Löwen und strahlt in hellem Weiß.',
      ],
    },
  },
  {
    id: 'uma',
    ra: 11.6,
    dec: 55.5,
    color: '#98e6ff',
    names: { en: 'Ursa Major', es: 'Osa Mayor', fr: 'Grande Ourse', de: 'Großer Bär' },
    subs: {
      en: 'The Big Bear & Dipper',
      es: 'La gran osa',
      fr: 'La grande ourse',
      de: 'Der Große Bär & Wagen',
    },
    stars: [
      [11.0622, 61.7511, 1.79, 'Dubhe'],
      [11.0307, 56.3823, 2.37, 'Merak'],
      [11.8971, 53.6947, 2.44, 'Phecda'],
      [12.2571, 57.0326, 3.31, 'Megrez'],
      [12.9005, 55.9598, 1.77, 'Alioth'],
      [13.3988, 54.9254, 2.23, 'Mizar'],
      [13.7924, 49.3133, 1.86, 'Alkaid'],
      [8.5045, 60.7184, 3.35, 'Muscida'],
      [9.5479, 51.6786, 3.12, 'Sarir'],
      [8.9869, 48.0424, 3.14, 'Talitha'],
      [11.1611, 44.4986, 3.01, 'Ta Tsun'],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 5],
      [5, 6],
      [0, 7],
      [7, 8],
      [8, 9],
      [8, 1],
      [2, 10],
    ],
    facts: {
      en: [
        'The seven brightest stars of Ursa Major form the famous Big Dipper—like a giant cosmic spoon!',
        'Draw a straight line from Merak through Dubhe to point right toward Polaris, the North Star!',
        'Look closely at Mizar in the Dipper’s handle: it actually has a tiny neighbor star named Alcor right beside it.',
      ],
      es: [
        '¡Las siete estrellas más brillantes de la Osa Mayor forman el famoso Carro o Cazo gigante!',
        'Si trazas una línea de Merak a Dubhe, ¡te señala directo hacia la Estrella Polar!',
        'Mira de cerca a Mizar en el mango del cazo: tiene una pequeña estrella compañera llamada Alcor.',
      ],
      fr: [
        'Les sept étoiles les plus brillantes de la Grande Ourse forment la célèbre Grande Casserole !',
        'Trace une ligne de Mérak vers Dubhé : elle pointe tout droit vers l’Étoile Polaire !',
        'Regarde bien Mizar dans le manche : elle a une petite compagne tout près appelée Alcor.',
      ],
      de: [
        'Die sieben hellsten Sterne des Großen Bären bilden den berühmten Großen Wagen!',
        'Verbindet man Merak und Dubhe nach oben, zeigen sie direkt auf den Polarstern im Norden!',
        'Schau genau auf Mizar in der Deichsel: Direkt daneben funkelt ein kleiner Nachbarstern namens Alkor.',
      ],
    },
  },
  {
    id: 'peg',
    ra: 22.9,
    dec: 20.0,
    color: '#c2b4ff',
    names: { en: 'Pegasus', es: 'Pegaso', fr: 'Pégase', de: 'Pegasus' },
    subs: {
      en: 'The Flying Horse',
      es: 'El caballo alado',
      fr: 'Le cheval ailé',
      de: 'Das geflügelte Pferd',
    },
    stars: [
      [23.0793, 15.2054, 2.49, 'Markab'],
      [23.0629, 28.0824, 2.44, 'Scheat'],
      [0.1398, 29.0904, 2.07, 'Alpheratz'],
      [0.2206, 15.1836, 2.83, 'Algenib'],
      [22.691, 10.8314, 3.41, 'Homam'],
      [22.17, 6.1978, 3.52, 'Biham'],
      [21.7364, 9.875, 2.38, 'Enif'],
      [22.8334, 24.6017, 3.51, 'Sadalbari'],
      [22.7167, 30.2213, 2.93, 'Matar'],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 4],
      [4, 5],
      [5, 6],
      [1, 7],
      [7, 8],
    ],
    facts: {
      en: [
        'Pegasus has a giant starry square in its center called the Great Square of Pegasus!',
        'In stories, Pegasus is a gentle winged horse flying upside down across the autumn sky.',
        'Enif marks the nose of Pegasus and is an orange supergiant star shining from hundreds of light-years away.',
      ],
      es: [
        '¡Pegaso tiene un gran cuadrado de estrellas en el centro llamado el Gran Cuadrado de Pegaso!',
        'En las historias antiguas, Pegaso es un caballo con alas que vuela por el cielo.',
        'Enif marca la nariz de Pegaso y es una estrella supergigante de tono anaranjado.',
      ],
      fr: [
        'Pégase porte un grand carré d’étoiles au centre appelé le Grand Carré de Pégase !',
        'Dans les histoires, Pégase est un doux cheval ailé qui traverse le ciel étoilé.',
        'Enif forme le bout du nez de Pégase et brille d’une lueur orangée géante.',
      ],
      de: [
        'In der Mitte des Pegasus leuchtet das große, leicht erkennbare Pegasus-Viereck!',
        'In alten Sternsagen ist Pegasus ein freundliches geflügeltes Pferd hoch am Himmel.',
        'Enif bildet die Nase von Pegasus und ist ein gewaltiger orangefarbener Überriese.',
      ],
    },
  },
  {
    id: 'dra',
    ra: 16.4,
    dec: 64.5,
    color: '#7ef5c8',
    names: { en: 'Draco', es: 'Dragón', fr: 'Dragon', de: 'Drache' },
    subs: {
      en: 'The Friendly Sky Dragon',
      es: 'El dragón espacial',
      fr: 'Le dragon amical',
      de: 'Der freundliche Himmelsdrache',
    },
    stars: [
      [17.9434, 51.4889, 2.24, 'Eltanin'],
      [17.5072, 52.3014, 2.79, 'Rastaban'],
      [17.8921, 56.8724, 3.73, 'Grumium'],
      [19.2092, 67.6613, 3.07, 'Altais'],
      [19.8028, 70.2678, 3.84, 'Tyl'],
      [18.3506, 72.7337, 3.55, 'Chi Dra'],
      [17.1465, 65.7146, 3.17, 'Aldhibah'],
      [16.3999, 61.5141, 2.73, 'Athebyne'],
      [16.0316, 58.5644, 4.01, 'Theta Dra'],
      [15.4155, 58.966, 3.29, 'Edasich'],
      [14.0732, 64.3758, 3.67, 'Thuban'],
      [12.5581, 69.7882, 3.85, 'Kappa Dra'],
      [11.5234, 69.3311, 3.82, 'Gianfar'],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 0],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 10],
      [10, 11],
      [11, 12],
    ],
    facts: {
      en: [
        'Draco winds like a friendly dragon ribbon all the way around the northern sky near Ursa Major!',
        'Nearly 5,000 years ago, Draco’s star Thuban was the North Star when ancient Egyptian pyramids were built!',
        'Because Draco sits close to the North Star, it stays above the horizon every night in northern skies.',
      ],
      es: [
        '¡El Dragón serpentea como una cinta amistosa por el cielo del norte cerca de la Osa Mayor!',
        'Hace casi 5,000 años, su estrella Thuban era la Estrella Polar del norte.',
        'Como está cerca del polo norte celeste, en el hemisferio norte se ve durante todo el año.',
      ],
      fr: [
        'Le Dragon serpente doucement dans le ciel du nord tout près de la Grande Ourse !',
        'Il y a près de 5 000 ans, son étoile Thuban était l’Étoile Polaire de notre planète !',
        'Parce qu’il est proche du pôle nord céleste, il reste visible toute l’année dans le ciel du nord.',
      ],
      de: [
        'Der Drache schlängelt sich wie ein freundliches Sternenband um den Nordhimmel nahe dem Großen Bären!',
        'Vor fast 5.000 Jahren war sein Stern Thuban sogar der damalige Polarstern!',
        'Weil der Drache so weit im Norden steht, bleibt er auf der Nordhalbkugel das ganze Jahr sichtbar.',
      ],
    },
  },
  {
    id: 'cas',
    ra: 1.05,
    dec: 60.0,
    color: '#ffaee6',
    names: { en: 'Cassiopeia', es: 'Casiopea', fr: 'Cassiopée', de: 'Kassiopeia' },
    subs: {
      en: 'The Starry Crown (W)',
      es: 'La corona en W',
      fr: 'La couronne étoilée',
      de: 'Das Himmels-W',
    },
    stars: [
      [0.1529, 59.1498, 2.28, 'Caph'],
      [0.6751, 56.5373, 2.24, 'Schedar'],
      [0.9451, 60.7167, 2.47, 'Navi'],
      [1.4303, 60.2353, 2.68, 'Ruchbah'],
      [1.9065, 63.6701, 3.35, 'Segin'],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
    facts: {
      en: [
        'Cassiopeia’s five bright stars form a giant glowing "W" (or upside-down "M") high in the northern sky!',
        'The Milky Way runs right behind Cassiopeia, filling her neighborhood with thousands of faint stars.',
        'Depending on the season, Cassiopeia rotates around the North Star like a wheel.',
      ],
      es: [
        '¡Las cinco estrellas brillantes de Casiopea forman una gran "W" (o "M") luminosa en el cielo!',
        'La Vía Láctea pasa justo detrás de Casiopea, rodeándola de miles de estrellas suaves.',
        'Según la época del año, Casiopea gira alrededor de la Estrella Polar.',
      ],
      fr: [
        'Les cinq étoiles de Cassiopée dessinent un grand "W" (ou "M") lumineux dans le ciel du nord !',
        'La Voie lactée traverse Cassiopée et remplit cette région d’une douce poussière d’étoiles.',
        'Selon la saison, Cassiopée tourne doucement autour de l’Étoile Polaire.',
      ],
      de: [
        'Die fünf hellen Sterne von Kassiopeia bilden ein riesiges leuchtendes „W“ am Nordhimmel!',
        'Hinter Kassiopeia zieht sich die funkelnde Milchstraße entlang.',
        'Je nach Jahreszeit dreht sich Kassiopeia wie ein Rad um den Polarstern.',
      ],
    },
  },
  {
    id: 'cyg',
    ra: 20.25,
    dec: 39.0,
    color: '#8ee4ff',
    names: { en: 'Cygnus', es: 'Cisne', fr: 'Cygne', de: 'Schwan' },
    subs: {
      en: 'The Graceful Space Swan',
      es: 'El cisne espacial',
      fr: 'Le cygne céleste',
      de: 'Der Himmelsschwan',
    },
    stars: [
      [20.6905, 45.2803, 1.25, 'Deneb'],
      [20.3705, 40.2567, 2.23, 'Sadr'],
      [19.512, 27.9597, 3.05, 'Albireo'],
      [19.7496, 45.1308, 2.87, 'Fawaris'],
      [20.7703, 33.9703, 2.48, 'Gienah'],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
    facts: {
      en: [
        'Cygnus looks like a swan spreading wide wings as it glides right along the Milky Way!',
        'Deneb, at the swan’s tail, is one of the most luminous supergiant stars known in our galaxy.',
        'Albireo, at the tip of the swan’s beak, looks like one star—but through a telescope it’s actually a gold-and-blue pair!',
      ],
      es: [
        '¡El Cisne extiende sus alas brillantes mientras vuela por la Vía Láctea!',
        'Deneb, en la cola del cisne, es una de las estrellas más luminosas de nuestra galaxia.',
        'Albireo, en el pico del cisne, parece una sola estrella, ¡pero con telescopio se ven dos: una dorada y otra azul!',
      ],
      fr: [
        'Le Cygne déploie ses grandes ailes étoilées le long de la Voie lactée !',
        'Deneb, à la queue du Cygne, est l’une des étoiles les plus lumineuses de notre galaxie.',
        'Albiréo, au bout du bec, semble être une étoile, mais au télescope on découvre un duo doré et bleu !',
      ],
      de: [
        'Der Schwan breitet seine weiten Flügel aus und gleitet direkt entlang der Milchstraße!',
        'Deneb am Schwanz des Schwans ist einer der leuchtkräftigsten Sterne unserer gesamten Galaxie.',
        'Albireo am Schnabel sieht mit bloßem Auge wie ein Stern aus — im Teleskop zeigt sich ein golden-blaues Paar!',
      ],
    },
  },
];

export function julianDate(dt: Date): number {
  return dt.getTime() / 86400000 + 2440587.5;
}

export function lstDegFor(dt: Date, lonDeg: number): number {
  const d = julianDate(dt) - 2451545.0;
  const gmst = (((18.697374558 + 24.06570982441908 * d) % 24) + 24) % 24;
  return (((gmst * 15 + lonDeg) % 360) + 360) % 360;
}

export function eqToHoriz(raH: number, decDeg: number, latDeg: number, lstDeg: number): { alt: number; az: number } {
  const ha = (lstDeg - raH * 15) * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const lat = latDeg * DEG2RAD;
  const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
  const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const y = -Math.sin(ha) * Math.cos(dec);
  const x = Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(ha);
  const az = (Math.atan2(y, x) + Math.PI * 2) % (Math.PI * 2);
  return { alt, az };
}

export function sunEq(dt: Date): { ra: number; dec: number } {
  const n = julianDate(dt) - 2451545.0;
  const L = ((280.46 + 0.9856474 * n) % 360) * DEG2RAD;
  const g = ((357.528 + 0.9856003 * n) % 360) * DEG2RAD;
  const lam = L + (1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * DEG2RAD;
  const eps = 23.439 * DEG2RAD;
  const ra = (((Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) * RAD2DEG) / 15) % 24 + 24) % 24;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam)) * RAD2DEG;
  return { ra, dec };
}

/** Low-precision real Moon position (RAh, DecDeg) and illumination fraction (0..1) */
export function moonEqPhase(dt: Date): { ra: number; dec: number; phase: number; label: string } {
  const d = julianDate(dt) - 2451545.0;
  const L = (218.316 + 13.176396 * d) % 360;
  const M = (134.963 + 13.064993 * d) % 360;
  const F = (93.272 + 13.22935 * d) % 360;
  const lam = (L + 6.289 * Math.sin(M * DEG2RAD)) * DEG2RAD;
  const bet = 5.128 * Math.sin(F * DEG2RAD) * DEG2RAD;
  const eps = 23.439 * DEG2RAD;
  const sinDec = Math.sin(bet) * Math.cos(eps) + Math.cos(bet) * Math.sin(eps) * Math.sin(lam);
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec))) * RAD2DEG;
  const y = Math.sin(lam) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps);
  const x = Math.cos(lam);
  const ra = (((Math.atan2(y, x) * RAD2DEG) / 15) % 24 + 24) % 24;

  // Synodic cycle ~29.53059 days from known new moon (JD 2451550.1)
  const age = (((julianDate(dt) - 2451550.1) % 29.53059) + 29.53059) % 29.53059;
  const phase = (1 - Math.cos((age / 29.53059) * Math.PI * 2)) / 2;
  let label = 'Full Moon';
  if (age < 1.8 || age > 27.7) label = 'New Moon';
  else if (age < 6.4) label = 'Waxing Crescent';
  else if (age < 8.4) label = 'First Quarter';
  else if (age < 13.8) label = 'Waxing Gibbous';
  else if (age < 15.8) label = 'Full Moon';
  else if (age < 21.1) label = 'Waning Gibbous';
  else if (age < 23.1) label = 'Last Quarter';
  else label = 'Waning Crescent';

  return { ra, dec, phase, label };
}

export function compassDir(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

export function projectPoint(
  alt: number,
  az: number,
  vAlt: number,
  vAz: number,
  W: number,
  H: number,
  focal: number
): { x: number; y: number; z: number } | null {
  const ca = Math.cos(alt);
  const sa = Math.sin(alt);
  const P0 = ca * Math.cos(az);
  const P1 = ca * Math.sin(az);
  const P2 = sa;

  const cva = Math.cos(vAlt);
  const sva = Math.sin(vAlt);
  const cvz = Math.cos(vAz);
  const svz = Math.sin(vAz);

  const F0 = cva * cvz;
  const F1 = cva * svz;
  const F2 = sva;
  const z = P0 * F0 + P1 * F1 + P2 * F2;
  if (z <= 0.08) return null;

  const R0 = -svz;
  const R1 = cvz;
  const R2 = 0;

  const U0 = -sva * cvz;
  const U1 = -sva * svz;
  const U2 = cva;

  const rx = P0 * R0 + P1 * R1 + P2 * R2;
  const ry = P0 * U0 + P1 * U1 + P2 * U2;

  return { x: W / 2 + (rx / z) * focal, y: H / 2 - (ry / z) * focal, z };
}

export interface SkyPlanet {
  id: 'venus' | 'mars' | 'jupiter' | 'saturn';
  name: string;
  ra: number; // hours
  dec: number; // degrees
  color: string;
  radius: number;
  ring?: boolean;
  fact: string;
}

/** Ecliptic plane arc (RAh, DecDeg) — the path followed by the Sun, Moon, and planets */
export const ECLIPTIC_ARC: [number, number][] = (() => {
  const eps = 23.439 * DEG2RAD;
  const pts: [number, number][] = [];
  for (let lonDeg = 0; lonDeg <= 360; lonDeg += 10) {
    const lam = lonDeg * DEG2RAD;
    const ra = (((Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) * RAD2DEG) / 15) % 24 + 24) % 24;
    const dec = Math.asin(Math.sin(eps) * Math.sin(lam)) * RAD2DEG;
    pts.push([ra, dec]);
  }
  return pts;
})();

/** Low-precision heliocentric-to-geocentric Keplerian planet positions (accurate to ~1–2° for naked-eye stargazing) */
export function getVisiblePlanets(dt: Date): SkyPlanet[] {
  const d = julianDate(dt) - 2451545.0;
  const normRad = (deg: number) => (((deg % 360) + 360) % 360) * DEG2RAD;

  const solveKepler = (M: number, e: number) => {
    let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
    for (let i = 0; i < 3; i++) {
      E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    }
    return E;
  };

  const helio = (
    Ndeg: number,
    ideg: number,
    wdeg: number,
    a: number,
    e: number,
    Mdeg: number
  ): [number, number, number] => {
    const N = normRad(Ndeg);
    const inc = normRad(ideg);
    const w = normRad(wdeg);
    const M = normRad(Mdeg);
    const E = solveKepler(M, e);
    const xv = a * (Math.cos(E) - e);
    const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const v = Math.atan2(yv, xv);
    const r = Math.hypot(xv, yv);
    const vw = v + w;
    const xh = r * (Math.cos(N) * Math.cos(vw) - Math.sin(N) * Math.sin(vw) * Math.cos(inc));
    const yh = r * (Math.sin(N) * Math.cos(vw) + Math.cos(N) * Math.sin(vw) * Math.cos(inc));
    const zh = r * (Math.sin(vw) * Math.sin(inc));
    return [xh, yh, zh];
  };

  // Earth heliocentric coordinates (approximated from Sun's elements inverted)
  const [sx, sy] = helio(0, 0, 282.9404 + 4.70935e-5 * d, 1.0, 0.016709 - 1.151e-9 * d, 356.047 + 0.9856002585 * d);
  const ex = -sx;
  const ey = -sy;
  const ez = 0;
  const eps = 23.439 * DEG2RAD;

  const toEq = (px: number, py: number, pz: number) => {
    const gx = px - ex;
    const gy = py - ey;
    const gz = pz - ez;
    const xe = gx;
    const ye = gy * Math.cos(eps) - gz * Math.sin(eps);
    const ze = gy * Math.sin(eps) + gz * Math.cos(eps);
    const ra = (((Math.atan2(ye, xe) * RAD2DEG) / 15) % 24 + 24) % 24;
    const dec = Math.atan2(ze, Math.hypot(xe, ye)) * RAD2DEG;
    return { ra, dec };
  };

  const venusEq = toEq(
    ...helio(76.6799 + 2.4659e-5 * d, 3.3946, 54.891, 0.72333, 0.006773, 48.0052 + 1.6021302244 * d)
  );
  const marsEq = toEq(
    ...helio(49.5574 + 2.11081e-5 * d, 1.8497, 286.5016, 1.523688, 0.093405, 18.6021 + 0.5240207766 * d)
  );
  const jupEq = toEq(
    ...helio(100.4542 + 2.76854e-5 * d, 1.303, 273.8777, 5.20256, 0.048498, 19.895 + 0.0830853001 * d)
  );
  const satEq = toEq(
    ...helio(113.6634 + 2.3898e-5 * d, 2.4886, 339.3939, 9.55475, 0.055546, 316.967 + 0.0334442282 * d)
  );

  return [
    {
      id: 'venus',
      name: 'Venus',
      ra: venusEq.ra,
      dec: venusEq.dec,
      color: '#fff1cc',
      radius: 5.5,
      fact: 'Venus is the brightest planet in our sky! Thick golden clouds reflect sunlight like a giant cosmic mirror.',
    },
    {
      id: 'mars',
      name: 'Mars',
      ra: marsEq.ra,
      dec: marsEq.dec,
      color: '#ff9068',
      radius: 5.0,
      fact: 'Mars glows rusty-orange because its rocks and dust are full of iron—and it has the tallest volcano in the Solar System!',
    },
    {
      id: 'jupiter',
      name: 'Jupiter',
      ra: jupEq.ra,
      dec: jupEq.dec,
      color: '#f5cfa0',
      radius: 6.4,
      fact: 'Jupiter is the king of the planets—so huge that over 1,300 Earths could fit inside it!',
    },
    {
      id: 'saturn',
      name: 'Saturn',
      ra: satEq.ra,
      dec: satEq.dec,
      color: '#f6df9d',
      radius: 5.4,
      ring: true,
      fact: 'Saturn is famous for its dazzling icy rings, made of billions of sparkling chunks of ice and rock!',
    },
  ];
}

