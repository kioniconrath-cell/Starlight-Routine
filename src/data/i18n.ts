import { LangPack, OutfitKey, StopInfo } from '../types';

export const STOPS: StopInfo[] = [
  { n: 'Launch Pad', k: 'earth' },
  { n: 'Moon', k: 'moon', o: 'helmet' },
  { n: 'Mars', k: 'mars', o: 'cap' },
  { n: 'Saturn', k: 'saturn', o: 'ring' },
];

export const OUT_META: Record<OutfitKey, [string, string]> = {
  none: ['Plain Dwight', '🪨'],
  helmet: ['Moon helmet', '👩‍🚀'],
  visor: ['Comet visor', '🥽'],
  scarf: ['Sunburst scarf', '🧣'],
  cap: ['Mars rover cap', '🧢'],
  magnifier: ['Star lens', '🔍'],
  cape: ['Storm cape', '🦸'],
  ring: ['Saturn ring hat', '⭕'],
  crown: ['Crystal crown', '👑'],
  wings: ['Galaxy wings', '🦋'],
};

export const I18N: Record<string, LangPack> = {
  en: {
    n: 'English (US)',
    code: 'en',
    draw_h: 'Draw Dwight',
    hint: 'Draw any shape with your finger, or move your mouse over the box. Dwight will turn it into a meteorite.',
    again: 'Start again',
    rnd: 'Pick a random rock',
    keep: 'Keep this Dwight',
    home_h: 'Hi, I’m Dwight',
    go: 'Today’s Mission',
    mname: 'Morning mission',
    done: 'Done',
    win_h: 'Mission complete',
    tomap: 'See my journey',
    j_h: 'Dwight’s journey',
    here: '(Dwight is here)',
    o_p: 'Outfits for Dwight',
    unl: 'Unlocks at {0}',
    p_h: 'Parent settings',
    r_mv: 'Dwight and sky move',
    r_so: 'Sounds off',
    r_vol: 'Volume',
    r_hum: 'Ambient space sounds',
    r_th: 'Starry background',
    steps_p: 'Mission steps, one per line:',
    save: 'Save steps',
    saved: 'Saved',
    redraw: 'Redraw Dwight',
    proto: 'Saved locally on this device only. Nothing you draw or change leaves this page.',
    nav: ['Home', 'Mission', 'Journey', 'Draw', 'Parent'],
    hi: 'Hello! I’m Dwight the meteorite. Let’s explore space together!',
    first: 'Let’s start with our first step: {0}!',
    next: 'Awesome job! Next step: {0}.',
    complete: 'Mission complete! We make a great space team!',
    ft: 'First step: {0}. After that: {1}.',
    ft2: 'Last step: {0}. Then our rocket is ready for a calm flight into space!',
    where: 'I’m at the {0}.',
    flew: 'Dwight’s rocket arrived at {0}.',
    wait: 'Dwight had a peaceful flight around {0}!',
    pl: ['Launch Pad', 'Moon', 'Mars', 'Saturn'],
    ol: ['Plain Dwight', 'Moon helmet', 'Mars rover cap', 'Saturn ring hat'],
    steps: ['Brush your teeth', 'Get dressed', 'Put on your shoes'],
    greet: [
      'Hi there! I’m Dwight. Let’s finish today’s mission so our rocket can fly into space!',
      'We landed safely on the Moon! Because there is no air or wind here, footprints can stay for a very long time.',
      'Welcome to Mars! This planet looks bright red because its dusty ground is full of rusty iron.',
      'Look, we reached Saturn! Saturn is famous for its wide, sparkling rings of ice and rock.',
    ],
    facts: [
      [
        'Earth is our home planet, covered in deep blue oceans and fluffy clouds.',
        'The Moon orbits around Earth like a quiet nighttime neighbor.',
      ],
      [
        'The Moon has thousands of round craters made long ago by visiting space rocks.',
        'Twelve astronauts have walked gently across the Moon’s dusty surface.',
      ],
      [
        'Mars has the tallest mountain in our entire solar system!',
        'Mars has two tiny, potato-shaped moons named Phobos and Deimos.',
      ],
      [
        'Saturn’s dazzling rings are made of billions of pieces of shimmering ice and rock.',
        'Saturn is a giant gas planet that is light enough to float on water!',
      ],
    ],
    s_sens: 'Sensory-friendly',
    s_aud: 'Audio & voice',
    s_rout: 'Routine',
    s_data: 'Saved progress & privacy',
    s_mvd: 'Dwight movement',
    s_mvs: 'Background animations',
    s_mvc: 'Constellation animations',
    s_mvf: 'Flashing & pop effects',
    s_nar: 'Dwight narration',
    s_nvol: 'Voice volume',
    s_vsel: 'Voice for this language',
    s_vstyle: 'Voice character style',
    s_vtest: 'Test Dwight’s voice',
    s_sfx: 'Sound effects',
    s_svol: 'SFX volume',
    s_stest: 'Test space sound',
    s_mus: 'Calm space music',
    s_mstyle: 'Music style',
    s_mvol: 'Music & ambience volume',
    s_astyle: 'Ambient soundscape',
    s_erase: 'Erase all saved data',
    s_erase2: 'Tap again to erase everything',
    s_cancel: 'Cancel',
    v_ok: '{0} matching voice(s) detected on this device.',
    v_none: 'No voice for {0} is installed on this device. Dwight will stay quiet instead of speaking in the wrong language.',
    v_nosup: 'Speech voices are not supported on this browser.',
    v_sample: 'Hello! I’m Dwight the meteorite. Let’s explore space together!',
    stats: 'Missions: {0} · Steps: {1} · Facts: {2} · Constellations: {3}/7',
    vs_names: {
      friendly: 'Dwight (Warm & Clear)',
      little: 'Little Meteorite (High & Playful)',
      calm: 'Calm Storyteller (Soft & Slow)',
      robot: 'Space-Bot (Deep & Crisp)',
      bright: 'Excited Explorer (Bright & Bouncy)',
    },
    ms_names: {
      lullaby: 'Starlight Lullaby',
      nebula: 'Nebula Dream Pads',
      rings: 'Saturn Crystal Bells',
    },
    as_names: {
      starship: 'Deep Starship Hum',
      wind: 'Solar Wind Breeze',
      pulsar: 'Cosmic Pulsar Shimmer',
    },
    st_h: 'Explore the Stars',
    st_sub: 'Point your phone at the sky, or drag to explore constellations anytime—even indoors or during the day.',
    st_cam_off: 'AR Camera: Off',
    st_cam_on: 'AR Camera: On',
    st_sens_off: 'Sky Sensors: Off',
    st_sens_on: 'Sky Sensors: On',
    st_loc_def: 'Default Sky',
    st_loc_gps: 'My Location',
    st_next_fact: 'Next star fact',
    st_show: 'Show in sky',
    st_t_tonight: 'Tonight (9 PM)',
    st_t_live: 'Live Time',
    st_t_day: 'Daytime Sky',
    st_m_manual: 'Manual sky mode · Drag to look around or tap any constellation!',
    st_m_day: 'It’s daytime right now! Sunlight hides the stars from our eyes, so Dwight is showing where the constellations really are overhead.',
    st_m_cam_err: 'Camera access unavailable or denied. Using Simulated Sky Mode.',
    st_m_sens_err: 'Motion or compass sensors unavailable here. Drag the sky with your finger or mouse.',
    st_m_sens_rel: 'Compass North unavailable—showing relative motion. Drag left or right to align, or use Manual Mode.',
    st_m_sens_cal: 'Compass accuracy is low—gently move your phone in a figure-8 to calibrate.',
    st_m_look_down: 'Point your phone upward toward the sky, or drag manually!',
    st_m_sens_active: 'Sky sensors active · Move slowly to look around the stars.',
    st_vis_now: 'Above horizon ({0}° up, facing {1})',
    st_vis_low: 'Below horizon right now — tap "Show in sky" or Tonight!',
    tap_hint: 'Tap Dwight to hear a space fact',
  },
  es: {
    n: 'Español',
    code: 'es',
    draw_h: 'Dibuja a Dwight',
    hint: 'Dibuja cualquier forma con el dedo o mueve el ratón sobre el cuadro. Dwight la convertirá en un meteorito.',
    again: 'Empezar de nuevo',
    rnd: 'Elegir una roca al azar',
    keep: 'Quedarme con este Dwight',
    home_h: 'Hola, soy Dwight',
    go: 'Misión de hoy',
    mname: 'Misión de la mañana',
    done: 'Listo',
    win_h: 'Misión cumplida',
    tomap: 'Ver mi viaje',
    j_h: 'El viaje de Dwight',
    here: '(Dwight está aquí)',
    o_p: 'Trajes de Dwight',
    unl: 'Se desbloquea en: {0}',
    p_h: 'Ajustes para padres',
    r_mv: 'Dwight y el cielo se mueven',
    r_so: 'Sin sonido',
    r_vol: 'Volumen',
    r_hum: 'Sonidos espaciales ambientales',
    r_th: 'Fondo de estrellas',
    steps_p: 'Pasos de la misión, uno por línea:',
    save: 'Guardar pasos',
    saved: 'Guardado',
    redraw: 'Dibujar a Dwight otra vez',
    proto: 'Guardado solo en este dispositivo. Nada de lo que dibujes o cambies sale de esta página.',
    nav: ['Inicio', 'Misión', 'Viaje', 'Dibujar', 'Padres'],
    hi: '¡Hola! Soy Dwight, el meteorito. ¡Qué alegría explorar el espacio contigo!',
    first: 'Empecemos con el primer paso: {0}.',
    next: '¡Excelente trabajo! Siguiente paso: {0}.',
    complete: '¡Misión cumplida! ¡Hacemos un gran equipo espacial!',
    ft: 'Primer paso: {0}. Después: {1}.',
    ft2: 'Último paso: {0}. ¡Luego nuestro cohete viajará suavemente al espacio!',
    where: 'Estoy en: {0}.',
    flew: 'El cohete de Dwight llegó a {0}.',
    wait: '¡Dwight dio un paseo tranquilo alrededor de Saturno!',
    pl: ['Plataforma de lanzamiento', 'Luna', 'Marte', 'Saturno'],
    ol: ['Dwight sin traje', 'Casco lunar', 'Gorra de Marte', 'Sombrero de anillo de Saturno'],
    steps: ['Lavarse los dientes', 'Vestirse', 'Ponerse los zapatos'],
    greet: [
      '¡Hola! Soy Dwight. Completemos la misión de hoy para que nuestro cohete vuele por el espacio.',
      '¡Aterrizamos con cuidado en la Luna! Aquí no hay aire ni viento, así que las huellas duran muchísimo tiempo.',
      '¡Bienvenidos a Marte! Este planeta se ve rojo porque su suelo está lleno de polvo de hierro oxidado.',
      '¡Mira, llegamos a Saturno! Saturno es famoso por sus grandes y brillantes anillos de hielo y roca.',
    ],
    facts: [
      [
        'La Tierra es nuestro planeta hogar, cubierto de océanos azules y nubes suaves.',
        'La Luna gira alrededor de la Tierra como una vecina tranquila en la noche.',
      ],
      [
        'La Luna tiene miles de cráteres redondos formados hace mucho tiempo por rocas del espacio.',
        'Doce astronautas han caminado suavemente sobre la superficie polvorienta de la Luna.',
      ],
      [
        '¡Marte tiene la montaña más alta de todo nuestro sistema solar!',
        'Marte tiene dos lunas pequeñitas llamadas Fobos y Deimos.',
      ],
      [
        'Los anillos de Saturno están hechos de miles de millones de trozos de hielo brillante y roca.',
        'Saturno es un planeta gigante de gas tan ligero que casi podría flotar en el agua.',
      ],
    ],
    s_sens: 'Ajustes sensoriales',
    s_aud: 'Audio y voz',
    s_rout: 'Rutina',
    s_data: 'Progreso guardado y privacidad',
    s_mvd: 'Movimiento de Dwight',
    s_mvs: 'Animaciones del fondo',
    s_mvc: 'Animaciones de constelaciones',
    s_mvf: 'Destellos y rebotes',
    s_nar: 'Voz de Dwight',
    s_nvol: 'Volumen de voz',
    s_vsel: 'Voz para este idioma',
    s_vstyle: 'Estilo de voz',
    s_vtest: 'Probar voz de Dwight',
    s_sfx: 'Efectos de sonido',
    s_svol: 'Volumen de efectos',
    s_stest: 'Probar sonido espacial',
    s_mus: 'Música espacial tranquila',
    s_mstyle: 'Estilo de música',
    s_mvol: 'Volumen de música y ambiente',
    s_astyle: 'Paisaje sonoro ambiental',
    s_erase: 'Borrar todos los datos guardados',
    s_erase2: 'Toca otra vez para borrar todo',
    s_cancel: 'Cancelar',
    v_ok: '{0} voz/voces compatibles disponibles en este dispositivo.',
    v_none: 'No hay ninguna voz en {0} instalada en este dispositivo. Dwight permanecerá en silencio para no usar otro idioma.',
    v_nosup: 'La síntesis de voz no es compatible con este navegador.',
    v_sample: '¡Hola! Soy Dwight, el meteorito. ¡Exploremos el espacio juntos!',
    stats: 'Misiones: {0} · Pasos: {1} · Datos: {2} · Constelaciones: {3}/7',
    vs_names: {
      friendly: 'Dwight (Cálido y claro)',
      little: 'Pequeño meteorito (Agudo y alegre)',
      calm: 'Narrador tranquilo (Suave y lento)',
      robot: 'Robot espacial (Grave y claro)',
      bright: 'Explorador alegre (Vivo y brillante)',
    },
    ms_names: {
      lullaby: 'Nana de estrellas',
      nebula: 'Nubes de nebulosa',
      rings: 'Campanas de Saturno',
    },
    as_names: {
      starship: 'Motor suave de nave',
      wind: 'Brisa de viento solar',
      pulsar: 'Pulso cósmico sereno',
    },
    st_h: 'Explora las estrellas',
    st_sub: 'Apunta tu teléfono al cielo o desliza para descubrir constelaciones en cualquier momento, incluso de día.',
    st_cam_off: 'Cámara RA: No',
    st_cam_on: 'Cámara RA: Sí',
    st_sens_off: 'Sensores: No',
    st_sens_on: 'Sensores: Sí',
    st_loc_def: 'Cielo base',
    st_loc_gps: 'Mi ubicación',
    st_next_fact: 'Siguiente dato',
    st_show: 'Ver en el cielo',
    st_t_tonight: 'Esta noche (9 PM)',
    st_t_live: 'Hora actual',
    st_t_day: 'Cielo de día',
    st_m_manual: 'Modo manual · ¡Arrastra para mirar alrededor o toca una constelación!',
    st_m_day: '¡Es de día ahora! La luz del sol oculta las estrellas, así que Dwight muestra dónde están realmente arriba.',
    st_m_cam_err: 'Cámara no disponible o denegada. Usando cielo simulado.',
    st_m_sens_err: 'Sensores de brújula no disponibles aquí. Arrastra el cielo con tu dedo o ratón.',
    st_m_sens_rel: 'Norte magnético no disponible: rotación relativa. Arrastra o usa el modo manual.',
    st_m_sens_cal: 'La brújula necesita calibración: mueve suavemente el teléfono haciendo un 8.',
    st_m_look_down: '¡Apunta tu teléfono hacia arriba al cielo o arrastra manualmente!',
    st_m_sens_active: 'Sensores del cielo activos · Muévete despacio para explorar.',
    st_vis_now: 'Sobre el horizonte ({0}° arriba, hacia {1})',
    st_vis_low: 'Debajo del horizonte ahora — toca "Ver en el cielo" o Noche',
    tap_hint: 'Toca a Dwight para oír un dato espacial',
  },
  fr: {
    n: 'Français',
    code: 'fr',
    draw_h: 'Dessine Dwight',
    hint: 'Dessine une forme avec ton doigt ou déplace la souris sur le cadre. Dwight en fera une météorite.',
    again: 'Recommencer',
    rnd: 'Choisir un rocher au hasard',
    keep: 'Garder ce Dwight',
    home_h: 'Salut, je suis Dwight',
    go: 'Mission du jour',
    mname: 'Mission du matin',
    done: 'Fait',
    win_h: 'Mission accomplie',
    tomap: 'Voir mon voyage',
    j_h: 'Le voyage de Dwight',
    here: '(Dwight est ici)',
    o_p: 'Tenues de Dwight',
    unl: 'Se débloque à : {0}',
    p_h: 'Réglages parents',
    r_mv: 'Dwight et le ciel bougent',
    r_so: 'Sons coupés',
    r_vol: 'Volume',
    r_hum: 'Sons spatiaux apaisants',
    r_th: 'Fond étoilé',
    steps_p: 'Étapes de la mission, une par ligne :',
    save: 'Enregistrer',
    saved: 'Enregistré',
    redraw: 'Redessiner Dwight',
    proto: 'Enregistré uniquement sur cet appareil. Rien ne quitte cette page.',
    nav: ['Accueil', 'Mission', 'Voyage', 'Dessin', 'Parents'],
    hi: 'Bonjour ! Je suis Dwight la météorite. J’ai hâte d’explorer l’espace avec toi !',
    first: 'Commençons par la première étape : {0} !',
    next: 'Bravo ! Étape suivante : {0}.',
    complete: 'Mission accomplie ! On forme une super équipe spatiale !',
    ft: 'Première étape : {0}. Ensuite : {1}.',
    ft2: 'Dernière étape : {0}. Ensuite, notre fusée fera un voyage paisible dans l’espace !',
    where: 'Je suis ici : {0}.',
    flew: 'La fusée de Dwight est arrivée à {0}.',
    wait: 'Dwight a fait un vol paisible autour de Saturne !',
    pl: ['Rampe de lancement', 'Lune', 'Mars', 'Saturne'],
    ol: ['Dwight tout simple', 'Casque lunaire', 'Casquette de Mars', 'Chapeau anneau de Saturne'],
    steps: ['Se brosser les dents', 'S’habiller', 'Mettre ses chaussures'],
    greet: [
      'Salut ! Je suis Dwight. Accomplissons la mission du jour pour envoyer notre fusée dans l’espace !',
      'Nous avons atterri sur la Lune ! Comme il n’y a ni air ni vent ici, les traces de pas restent très longtemps.',
      'Bienvenue sur Mars ! Cette planète est rouge à cause de la poussière de fer rouillée sur son sol.',
      'Regarde, nous sommes près de Saturne ! Elle est célèbre pour ses grands anneaux de glace et de roche.',
    ],
    facts: [
      [
        'La Terre est notre planète, recouverte d’océans bleus et de jolis nuages.',
        'La Lune tourne autour de la Terre comme une douce voisine nocturne.',
      ],
      [
        'La Lune possède des milliers de cratères formés autrefois par des roches spatiales.',
        'Douze astronautes ont marché doucement sur la poussière de la Lune.',
      ],
      [
        'Mars possède la plus haute montagne de tout le système solaire !',
        'Mars a deux toutes petites lunes appelées Phobos et Déimos.',
      ],
      [
        'Les anneaux de Saturne sont faits de milliards de morceaux de glace et de roche.',
        'Saturne est une planète géante gazeuse si légère qu’elle flotterait presque sur l’eau !',
      ],
    ],
    s_sens: 'Paramètres sensoriels',
    s_aud: 'Audio et voix',
    s_rout: 'Routine',
    s_data: 'Sauvegarde et confidentialité',
    s_mvd: 'Mouvement de Dwight',
    s_mvs: 'Animations du ciel',
    s_mvc: 'Animations des constellations',
    s_mvf: 'Effets lumineux et rebonds',
    s_nar: 'Voix de Dwight',
    s_nvol: 'Volume de la voix',
    s_vsel: 'Voix pour cette langue',
    s_vstyle: 'Style de voix',
    s_vtest: 'Tester la voix de Dwight',
    s_sfx: 'Effets sonores',
    s_svol: 'Volume des effets',
    s_stest: 'Tester un son spatial',
    s_mus: 'Musique spatiale douce',
    s_mstyle: 'Style musical',
    s_mvol: 'Volume musique et ambiance',
    s_astyle: 'Ambiance sonore',
    s_erase: 'Effacer les données enregistrées',
    s_erase2: 'Appuyer encore pour tout effacer',
    s_cancel: 'Annuler',
    v_ok: '{0} voix compatible(s) détectée(s) sur cet appareil.',
    v_none: 'Aucune voix pour {0} n’est installée sur cet appareil. Dwight restera silencieux.',
    v_nosup: 'La synthèse vocale n’est pas prise en charge sur ce navigateur.',
    v_sample: 'Bonjour ! Je suis Dwight la météorite. Explorons l’espace ensemble !',
    stats: 'Missions : {0} · Étapes : {1} · Faits : {2} · Constellations : {3}/7',
    vs_names: {
      friendly: 'Dwight (Chaleureux)',
      little: 'Petite météorite (Aigu et joyeux)',
      calm: 'Conteur calme (Doux et lent)',
      robot: 'Robot spatial (Grave et net)',
      bright: 'Explorateur joyeux (Vif)',
    },
    ms_names: {
      lullaby: 'Berceuse étoilée',
      nebula: 'Nappes de nébuleuse',
      rings: 'Cloches de Saturne',
    },
    as_names: {
      starship: 'Doux ronron de vaisseau',
      wind: 'Brise de vent solaire',
      pulsar: 'Lueur cosmique',
    },
    st_h: 'Explorer les étoiles',
    st_sub: 'Pointe ton téléphone vers le ciel ou fais glisser pour découvrir les constellations, même en journée.',
    st_cam_off: 'Caméra RA : Off',
    st_cam_on: 'Caméra RA : On',
    st_sens_off: 'Capteurs : Off',
    st_sens_on: 'Capteurs : On',
    st_loc_def: 'Ciel par défaut',
    st_loc_gps: 'Ma position',
    st_next_fact: 'Fait suivant',
    st_show: 'Voir dans le ciel',
    st_t_tonight: 'Ce soir (21h)',
    st_t_live: 'En direct',
    st_t_day: 'Ciel de jour',
    st_m_manual: 'Mode manuel · Glisse pour regarder autour ou touche une constellation !',
    st_m_day: 'Il fait jour ! La lumière du soleil cache les étoiles, mais Dwight te montre où elles sont là-haut.',
    st_m_cam_err: 'Caméra indisponible ou refusée. Mode ciel simulé activé.',
    st_m_sens_err: 'Capteurs de boussole absents ici. Fais glisser le ciel avec ton doigt ou la souris.',
    st_m_sens_rel: 'Nord magnétique indisponible : rotation relative uniquement.',
    st_m_sens_cal: 'Boussole peu précise : dessine doucement un 8 avec le téléphone.',
    st_m_look_down: 'Pointe le téléphone vers le haut ou glisse manuellement !',
    st_m_sens_active: 'Capteurs actifs · Bouge doucement pour explorer le ciel.',
    st_vis_now: 'Au-dessus de l’horizon ({0}°, {1})',
    st_vis_low: 'Sous l’horizon maintenant — touche "Voir dans le ciel" !',
    tap_hint: 'Touche Dwight pour écouter un fait',
  },
  de: {
    n: 'Deutsch',
    code: 'de',
    draw_h: 'Zeichne Dwight',
    hint: 'Zeichne mit dem Finger oder bewege die Maus über das Feld. Dwight macht daraus einen Meteoriten.',
    again: 'Neu anfangen',
    rnd: 'Zufälligen Stein wählen',
    keep: 'Diesen Dwight behalten',
    home_h: 'Hallo, ich bin Dwight',
    go: 'Heutige Mission',
    mname: 'Morgenmission',
    done: 'Fertig',
    win_h: 'Mission geschafft',
    tomap: 'Meine Reise ansehen',
    j_h: 'Dwights Reise',
    here: '(Dwight ist hier)',
    o_p: 'Outfits für Dwight',
    unl: 'Wird freigeschaltet bei: {0}',
    p_h: 'Einstellungen für Eltern',
    r_mv: 'Dwight und Himmel bewegen sich',
    r_so: 'Ton aus',
    r_vol: 'Lautstärke',
    r_hum: 'Ruhige Weltraumklänge',
    r_th: 'Sternenhintergrund',
    steps_p: 'Missionsschritte, einer pro Zeile:',
    save: 'Schritte speichern',
    saved: 'Gespeichert',
    redraw: 'Dwight neu zeichnen',
    proto: 'Nur lokal auf diesem Gerät gespeichert. Nichts verlässt diese Seite.',
    nav: ['Start', 'Mission', 'Reise', 'Zeichnen', 'Eltern'],
    hi: 'Hallo! Ich bin Dwight, der Meteorit. Ich freue mich darauf, mit dir das All zu entdecken!',
    first: 'Beginnen wir mit dem ersten Schritt: {0}!',
    next: 'Super gemacht! Als Nächstes: {0}.',
    complete: 'Mission geschafft! Wir sind ein tolles Weltraum-Team!',
    ft: 'Erster Schritt: {0}. Danach: {1}.',
    ft2: 'Letzter Schritt: {0}. Dann gleitet unsere Rakete ganz ruhig ins All!',
    where: 'Ich bin hier: {0}.',
    flew: 'Dwights Rakete ist angekommen: {0}.',
    wait: 'Dwight hatte einen ruhigen Flug rund um den Saturn!',
    pl: ['Startrampe', 'Mond', 'Mars', 'Saturn'],
    ol: ['Dwight pur', 'Mondhelm', 'Mars-Kappe', 'Saturn-Ringhut'],
    steps: ['Zähne putzen', 'Anziehen', 'Schuhe anziehen'],
    greet: [
      'Hallo! Ich bin Dwight. Lass uns zuerst die Mission erledigen, damit unsere Rakete ins All fliegen kann!',
      'Wir sind sicher auf dem Mond gelandet! Da es hier keine Luft und keinen Wind gibt, bleiben Fußspuren sehr lange sichtbar.',
      'Willkommen auf dem Mars! Dieser Planet leuchtet rot wegen seines rostigen Eisenstaubs.',
      'Schau mal, wir haben den Saturn erreicht! Saturn ist berühmt für seine großen Ringe aus Eis und Stein.',
    ],
    facts: [
      [
        'Die Erde ist unser Heimatplanet mit blauen Ozeanen und weichen Wolken.',
        'Der Mond kreist wie ein ruhiger Nachbar um unsere Erde.',
      ],
      [
        'Auf dem Mond gibt es Tausende Krater, die vor langer Zeit durch Weltraumgestein entstanden sind.',
        'Zwölf Astronauten sind bereits über den staubigen Mond gelaufen.',
      ],
      [
        'Auf dem Mars steht der höchste Berg unseres gesamten Sonnensystems!',
        'Der Mars hat zwei winzige Monde namens Phobos und Deimos.',
      ],
      [
        'Die Ringe des Saturn bestehen aus Milliarden Stücken aus glitzerndem Eis und Stein.',
        'Saturn ist ein Gasriese und so leicht, dass er auf Wasser schwimmen könnte!',
      ],
    ],
    s_sens: 'Reizreduzierte Einstellungen',
    s_aud: 'Audio & Stimme',
    s_rout: 'Routine',
    s_data: 'Gespeicherte Daten & Datenschutz',
    s_mvd: 'Dwights Bewegung',
    s_mvs: 'Hintergrund-Animationen',
    s_mvc: 'Sternbild-Animationen',
    s_mvf: 'Blink- & Pop-Effekte',
    s_nar: 'Dwights Stimme',
    s_nvol: 'Stimm-Lautstärke',
    s_vsel: 'Stimme für diese Sprache',
    s_vstyle: 'Stimmcharakter',
    s_vtest: 'Dwights Stimme testen',
    s_sfx: 'Soundeffekte',
    s_svol: 'Effekt-Lautstärke',
    s_stest: 'Weltraumton testen',
    s_mus: 'Ruhige Weltraummusik',
    s_mstyle: 'Musikstil',
    s_mvol: 'Musik- & Klanglautstärke',
    s_astyle: 'Weltraum-Klanglandschaft',
    s_erase: 'Alle gespeicherten Daten löschen',
    s_erase2: 'Nochmals tippen zum Löschen',
    s_cancel: 'Abbrechen',
    v_ok: '{0} passende Stimme(n) auf diesem Gerät gefunden.',
    v_none: 'Keine Stimme für {0} auf diesem Gerät installiert. Dwight bleibt still, damit keine falsche Sprache genutzt wird.',
    v_nosup: 'Sprachausgabe wird von diesem Browser nicht unterstützt.',
    v_sample: 'Hallo! Ich bin Dwight der Meteorit. Lass uns das All erkunden!',
    stats: 'Missionen: {0} · Schritte: {1} · Fakten: {2} · Sternbilder: {3}/7',
    vs_names: {
      friendly: 'Dwight (Warm & klar)',
      little: 'Kleiner Meteorit (Hoch & fröhlich)',
      calm: 'Ruhiger Erzähler (Sanft & langsam)',
      robot: 'Weltraum-Bot (Tief & klar)',
      bright: 'Neugieriger Entdecker (Munter)',
    },
    ms_names: {
      lullaby: 'Sternen-Schlaflied',
      nebula: 'Nebel-Klangwolken',
      rings: 'Saturn-Kristallglocken',
    },
    as_names: {
      starship: 'Sanftes Raumschiff-Summen',
      wind: 'Sonnenwind-Brise',
      pulsar: 'Ruhiger Kosmos-Puls',
    },
    st_h: 'Sterne entdecken',
    st_sub: 'Richte dein Handy in den Himmel oder ziehe den Himmel herum — auch drinnen oder tagsüber.',
    st_cam_off: 'AR-Kamera: Aus',
    st_cam_on: 'AR-Kamera: An',
    st_sens_off: 'Sensoren: Aus',
    st_sens_on: 'Sensoren: An',
    st_loc_def: 'Standardhimmel',
    st_loc_gps: 'Mein Ort',
    st_next_fact: 'Nächster Fakt',
    st_show: 'Am Himmel zeigen',
    st_t_tonight: 'Heute Abend (21 Uhr)',
    st_t_live: 'Live-Zeit',
    st_t_day: 'Taghimmel',
    st_m_manual: 'Manueller Modus · Ziehen zum Umsehen oder Sternbild antippen!',
    st_m_day: 'Gerade ist Tag! Sonnenlicht überstrahlt die Sterne — Dwight zeigt dir, wo sie trotzdem am Himmel stehen.',
    st_m_cam_err: 'Kamera nicht verfügbar. Simulierter Himmel aktiv.',
    st_m_sens_err: 'Kompass/Bewegungssensoren hier nicht verfügbar. Bitte manuell ziehen.',
    st_m_sens_rel: 'Kompass-Norden fehlt: nur relative Drehung.',
    st_m_sens_cal: 'Kompass ungenau — bitte Handy sanft in einer Acht bewegen.',
    st_m_look_down: 'Halte das Handy nach oben zum Himmel oder ziehe manuell!',
    st_m_sens_active: 'Himmels-Sensoren aktiv · Langsam bewegen zum Umschauen.',
    st_vis_now: 'Über dem Horizont ({0}°, Richtung {1})',
    st_vis_low: 'Gerade unter dem Horizont — tippe "Am Himmel zeigen"!',
    tap_hint: 'Tippe auf Dwight für einen Weltraum-Fakt',
  },
};

export const CONT: Record<string, string> = {
  en: 'Continue',
  'en-GB': 'Continue',
  es: 'Continuar',
  fr: 'Continuer',
  de: 'Weiter',
};

function addL(s: string) {
  const f = s.split('|');
  const code = f[1];
  I18N[code] = {
    n: f[0],
    code,
    rtl: code === 'ar' || code === 'he',
    draw_h: f[2],
    hint: f[3],
    again: f[4],
    rnd: f[5],
    keep: f[6],
    home_h: f[7],
    go: f[8],
    mname: f[9],
    done: f[10],
    win_h: f[11],
    tomap: f[12],
    j_h: f[13],
    here: f[14],
    o_p: f[15],
    unl: f[16],
    p_h: f[17],
    r_mv: f[18],
    r_so: f[19],
    r_vol: f[20],
    r_hum: f[21],
    r_th: f[22],
    steps_p: f[23],
    save: f[24],
    saved: f[25],
    redraw: f[26],
    proto: f[27],
    nav: f.slice(28, 33),
    hi: f[33],
    first: f[34],
    next: f[35],
    complete: f[36],
    ft: f[37],
    ft2: f[38],
    where: f[39],
    flew: f[40],
    wait: f[41],
    pl: f.slice(42, 46),
    ol: f.slice(46, 50),
    steps: f.slice(50, 53),
    greet: f.slice(53, 57),
    facts: [f.slice(57, 59), f.slice(59, 61), f.slice(61, 63), f.slice(63, 65)],
  };
  CONT[code] = f[65];
}

[
  'Português|pt|Desenhe o Dwight|Desenhe qualquer forma com o dedo ou mova o mouse sobre a caixa. O Dwight vai transformá-la em um meteorito.|Começar de novo|Escolher uma pedra aleatória|Ficar com este Dwight|Oi, eu sou o Dwight|Missão de hoje|Missão da manhã|Pronto|Missão cumprida|Ver minha viagem|A viagem do Dwight|(O Dwight está aqui)|Roupas do Dwight|Desbloqueia em: {0}|Configurações para os pais|Dwight e céu se movem|Sem som|Volume|Sons espaciais suaves|Fundo estrelado|Passos da missão, um por linha:|Salvar passos|Salvo|Desenhar o Dwight de novo|Salvo localmente apenas neste dispositivo. Nada do que você desenha ou muda sai desta página.|Início|Missão|Viagem|Desenhar|Pais|Oi! Eu sou o Dwight, o meteorito! Vamos explorar o espaço juntos!|Vamos começar com o primeiro passo: {0}.|Muito bem! Próximo passo: {0}.|Missão cumprida! Fazemos uma ótima equipe espacial!|Primeiro passo: {0}. Depois: {1}.|Último passo: {0}. Depois o nosso foguete viajará tranquilo pelo espaço!|Estou aqui: {0}.|O foguete do Dwight chegou: {0}.|O Dwight fez um passeio tranquilo por Saturno!|Plataforma de lançamento|Lua|Marte|Saturno|Dwight simples|Capacete lunar|Boné de Marte|Chapéu de anel de Saturno|Escovar os dentes|Vestir-se|Calçar os sapatos|Oi! Eu sou o Dwight. Vamos concluir a missão de hoje para o nosso foguete voar pelo espaço!|Pousamos com segurança na Lua! Como não há ar nem vento aqui, as pegadas duram muito tempo.|Bem-vindos a Marte! Este planeta é vermelho por causa da poeira de ferro enferrujada no chão.|Olha, chegamos a Saturno! Saturno é famoso por seus grandes anéis brilhantes de gelo e pedra.|A Terra é o nosso planeta, cheio de oceanos azuis e nuvens fofas.|A Lua gira ao redor da Terra como uma vizinha tranquila à noite.|A Lua tem milhares de crateras redondas formadas há muito tempo por rochas espaciais.|Doze astronautas já caminharam suavemente sobre a poeira da Lua.|Marte tem a montanha mais alta de todo o nosso sistema solar!|Marte tem duas luas pequeninas chamadas Fobos e Deimos.|Os anéis de Saturno são feitos de bilhões de pedaços de gelo brilhante e rocha.|Saturno é um gigante de gás tão leve que quase flutuaria na água!|Continuar',
  'Italiano|it|Disegna Dwight|Disegna qualsiasi forma con il dito o muovi il mouse sul riquadro. Dwight la trasformerà in una meteorite.|Ricomincia|Scegli un sasso a caso|Tieni questo Dwight|Ciao, sono Dwight|Missione di oggi|Missione del mattino|Fatto|Missione compiuta|Guarda il mio viaggio|Il viaggio di Dwight|(Dwight è qui)|Vestiti di Dwight|Si sblocca a: {0}|Impostazioni per i genitori|Dwight e il cielo si muovono|Audio spento|Volume|Suoni spaziali rilassanti|Sfondo stellato|Passi della missione, uno per riga:|Salva i passi|Salvato|Ridisegna Dwight|Salvato localmente solo su questo dispositivo. Niente esce da questa pagina.|Home|Missione|Viaggio|Disegna|Genitori|Ciao! Sono Dwight la meteorite! Esploriamo lo spazio insieme!|Iniziamo con il primo passo: {0}!|Ottimo lavoro! Prossimo passo: {0}.|Missione compiuta! Siamo una squadra spaziale fantastica!|Primo passo: {0}. Poi: {1}.|Ultimo passo: {0}. Poi il nostro razzo partirà dolcemente nello spazio!|Sono qui: {0}.|Il razzo di Dwight è arrivato a: {0}.|Dwight ha fatto un volo tranquillo intorno a Saturno!|Rampa di lancio|Luna|Marte|Saturno|Dwight semplice|Casco lunare|Cappello di Marte|Cappello ad anello di Saturno|Lavarsi i denti|Vestirsi|Mettersi le scarpe|Ciao! Sono Dwight. Completiamo la missione di oggi così il nostro razzo potrà volare nello spazio!|Siamo atterrati sulla Luna! Qui non c’è aria né vento, quindi le impronte restano molto a lungo.|Benvenuti su Marte! Questo pianeta è rosso per via della polvere di ferro arrugginita sul suolo.|Guarda, siamo arrivati vicino a Saturno! È famoso per i suoi grandi anelli di ghiaccio e roccia.|La Terra è il nostro pianeta, coperto da oceani blu e nuvole leggere.|La Luna gira intorno alla Terra come una tranquilla vicina notturna.|La Luna ha migliaia di crateri rotondi formati tanto tempo fa da rocce spaziali.|Dodici astronauti hanno camminato piano sulla polvere della Luna.|Marte ha la montagna più alta di tutto il nostro sistema solare!|Marte ha due piccole lune chiamate Phobos e Deimos.|Gli anelli di Saturno sono fatti di miliardi di pezzi di ghiaccio brillante e roccia.|Saturno è un gigante gassoso così leggero che potrebbe quasi galleggiare sull’acqua!|Continua',
  'Nederlands|nl|Teken Dwight|Teken een vorm met je vinger of beweeg je muis over het vak. Dwight maakt er een meteoriet van.|Opnieuw beginnen|Kies een willekeurige steen|Houd deze Dwight|Hoi, ik ben Dwight|Missie van vandaag|Ochtendmissie|Klaar|Missie voltooid|Bekijk mijn reis|Dwights reis|(Dwight is hier)|Kleren voor Dwight|Ontgrendelt bij: {0}|Instellingen voor ouders|Dwight en de lucht bewegen|Geluid uit|Volume|Rustige ruimtegeluiden|Sterrenachtergrond|Missiestappen, één per regel:|Stappen opslaan|Opgeslagen|Dwight opnieuw tekenen|Alleen lokaal op dit apparaat opgeslagen. Niets verlaat deze pagina.|Start|Missie|Reis|Tekenen|Ouders|Hallo! Ik ben Dwight de meteoriet. Laten we samen de ruimte ontdekken!|Laten we beginnen met de eerste stap: {0}!|Goed gedaan! Volgende stap: {0}.|Missie voltooid! Wat zijn wij een goed ruimteteam!|Eerste stap: {0}. Daarna: {1}.|Laatste stap: {0}. Daarna vliegt onze raket rustig de ruimte in!|Ik ben hier: {0}.|Dwights raket is aangekomen bij: {0}.|Dwight had een rustige vlucht rond Saturnus!|Lanceerplatform|Maan|Mars|Saturnus|Gewone Dwight|Maanhelm|Marspet|Saturnusringhoed|Tanden poetsen|Aankleden|Schoenen aandoen|Hoi! Ik ben Dwight. Laten we de missie van vandaag voltooien zodat onze raket kan vliegen!|We zijn veilig op de Maan geland! Omdat hier geen lucht of wind is, blijven voetstappen heel lang staan.|Welkom op Mars! Deze planeet is rood door het roestige ijzerstof op de grond.|Kijk, we zijn bij Saturnus! Saturnus is beroemd om zijn grote ringen van ijs en steen.|De Aarde is onze planeet met diepblauwe oceanen en zachte wolken.|De Maan draait om de Aarde als een rustige buur in de nacht.|De Maan heeft duizenden kraters die lang geleden door ruimtestenen zijn gemaakt.|Twaalf astronauten hebben voorzichtig over het maanstof gewandeld.|Mars heeft de hoogste berg van ons hele zonnestelsel!|Mars heeft twee kleine manen die Phobos en Deimos heten.|De ringen van Saturnus bestaan uit miljarden stukjes glinsterend ijs en steen.|Saturnus is een gasreus die zo licht is dat hij bijna op water zou kunnen drijven!|Verder',
  'Svenska|sv|Rita Dwight|Rita en form med fingret eller för musen över rutan. Dwight förvandlar den till en meteorit.|Börja om|Välj en slumpmässig sten|Behåll den här Dwight|Hej, jag är Dwight|Dagens uppdrag|Morgonuppdrag|Klar|Uppdraget klart|Se min resa|Dwights resa|(Dwight är här)|Kläder till Dwight|Låses upp vid: {0}|Inställningar för föräldrar|Dwight och himlen rör sig|Ljud av|Volym|Lugna rymdljud|Stjärnbakgrund|Uppdragets steg, ett per rad:|Spara steg|Sparat|Rita Dwight igen|Sparas bara lokalt på den här enheten. Inget lämnar den här sidan.|Hem|Uppdrag|Resa|Rita|Föräldrar|Hej! Jag är meteoriten Dwight. Nu ska vi utforska rymden tillsammans!|Vi börjar med det första steget: {0}!|Jättebra jobbat! Nästa steg: {0}.|Uppdraget klart! Vi är ett fantastiskt rymdteam!|Första steget: {0}. Sedan: {1}.|Sista steget: {0}. Sedan flyger vår raket lugnt ut i rymden!|Jag är här: {0}.|Dwights raket har kommit fram till: {0}.|Dwight hade en lugn flygtur runt Saturnus!|Startrampen|Månen|Mars|Saturnus|Vanliga Dwight|Månhjälm|Marskeps|Saturnusringhatt|Borsta tänderna|Klä på sig|Ta på skorna|Hej! Jag är Dwight. Nu gör vi klart dagens uppdrag så vår raket kan flyga ut i rymden!|Vi har landat tryggt på Månen! Eftersom det inte finns någon luft eller vind här stannar fotspår kvar väldigt länge.|Välkommen till Mars! Planeten ser röd ut på grund av allt rostigt järndamm på marken.|Titta, vi är framme vid Saturnus! Saturnus är känd för sina breda ringar av is och sten.|Jorden är vår hemplanet med djupa blå hav och mjuka moln.|Månen går runt Jorden som en lugn granne på natthimlen.|Månen har tusentals runda kratrar som skapades av rymdstenar för länge sedan.|Tolv astronauter har gått försiktigt på Månens dammiga yta.|Mars har det högsta berget i hela vårt solsystem!|Mars har två små månar som heter Phobos och Deimos.|Saturnus ringar består av miljarder bitar av glittrande is och sten.|Saturnus är en gasjätte som är så lätt att den nästan skulle kunna flyta på vatten!|Fortsätt',
  'Polski|pl|Narysuj Dwighta|Narysuj kształt palcem albo poruszaj myszką nad polem. Dwight zamieni go w meteoryt.|Zacznij od nowa|Wybierz losowy kamień|Zostaw tego Dwighta|Cześć, jestem Dwight|Dzisiejsza misja|Poranna misja|Gotowe|Misja zakończona|Zobacz moją podróż|Podróż Dwighta|(Dwight jest tutaj)|Stroje Dwighta|Odblokuje się: {0}|Ustawienia dla rodziców|Dwight i niebo się ruszają|Dźwięk wyłączony|Głośność|Spokojne dźwięki kosmosu|Gwiaździste tło|Kroki misji, jeden w wierszu:|Zapisz kroki|Zapisano|Narysuj Dwighta jeszcze raz|Zapisywane lokalnie tylko na tym urządzeniu. Nic nie opuszcza tej strony.|Start|Misja|Podróż|Rysuj|Rodzice|Cześć! Jestem Dwight, mały meteoryt. Odkryjmy razem kosmos!|Zacznijmy od pierwszego kroku: {0}!|Świetna robota! Następny krok: {0}.|Misja zakończona! Tworzymy wspaniały zespół kosmiczny!|Pierwszy krok: {0}. Potem: {1}.|Ostatni krok: {0}. Potem nasza rakieta spokojnie poleci w kosmos!|Jestem tutaj: {0}.|Rakieta Dwighta dotarła tutaj: {0}.|Dwight odbył spokojny lot wokół Saturna!|Wyrzutnia|Księżyc|Mars|Saturn|Zwykły Dwight|Hełm księżycowy|Czapka z Marsa|Kapelusz z pierścieniem Saturna|Umyć zęby|Ubrać się|Założyć buty|Cześć! Jestem Dwight. Wykonajmy dzisiejszą misję, aby nasza rakieta mogła polecieć w kosmos!|Wylądowaliśmy bezpiecznie na Księżycu! Nie ma tu powietrza ani wiatru, więc ślady stóp zostają bardzo długo.|Witaj na Marsie! Ta planeta jest czerwona z powodu zardzewiałego żelaznego pyłu na powierzchni.|Spójrz, dotarliśmy do Saturna! Saturn słynie z szerokich pierścieni z lodu i skał.|Ziemia to nasza planeta pełna niebieskich oceanów i puszystych chmur.|Księżyc krąży wokół Ziemi jak cichy nocny sąsiad.|Księżyc ma tysiące kraterów, które dawno temu utworzyły kosmiczne skały.|Dwunastu astronautów spacerowało po pyle na powierzchni Księżyca.|Na Marsie znajduje się najwyższa góra w całym naszym Układzie Słonecznym!|Mars ma dwa maleńkie księżyce o nazwach Fobos i Deimos.|Pierścienie Saturna składają się z miliardów kawałków lśniącego lodu i skał.|Saturn jest gazowym olbrzymem tak lekkim, że prawie unosiłby się na wodzie!|Dalej',
  'Türkçe|tr|Dwight’ı çiz|Parmağınla herhangi bir şekil çiz ya da fareyi kutunun üstünde gezdir. Dwight bunu bir göktaşına dönüştürür.|Baştan başla|Rastgele bir kaya seç|Bu Dwight’ı tut|Merhaba, ben Dwight|Bugünün görevi|Sabah görevi|Bitti|Görev tamamlandı|Yolculuğumu gör|Dwight’ın yolculuğu|(Dwight burada)|Dwight’ın kıyafetleri|Şurada açılır: {0}|Ebeveyn ayarları|Dwight ve gökyüzü hareket eder|Ses kapalı|Ses düzeyi|Sakin uzay sesleri|Yıldızlı arka plan|Görev adımları, her satıra bir tane:|Adımları kaydet|Kaydedildi|Dwight’ı yeniden çiz|Yalnızca bu cihazda yerel olarak saklanır. Hiçbir şey bu sayfadan çıkmaz.|Ana sayfa|Görev|Yolculuk|Çiz|Ebeveyn|Merhaba! Ben göktaşı Dwight. Hadi birlikte uzayı keşfedelim!|İlk adımla başlayalım: {0}!|Harika iş! Sıradaki adım: {0}.|Görev tamamlandı! Harika bir uzay takımıyız!|İlk adım: {0}. Sonra: {1}.|Son adım: {0}. Ardından roketimiz uzaya doğru sakin bir uçuşa çıkacak!|Buradayım: {0}.|Dwight’ın roketi ulaştı: {0}.|Dwight Satürn çevresinde huzurlu bir uçuş yaptı!|Fırlatma rampası|Ay|Mars|Satürn|Sade Dwight|Ay kaskı|Mars şapkası|Satürn halkalı şapka|Dişlerini fırçala|Giyin|Ayakkabılarını giy|Merhaba! Ben Dwight. Roketimizin uzaya uçabilmesi için bugünün görevini tamamlayalım!|Ay’a güvenle indik! Burada hava ya da rüzgâr olmadığı için ayak izleri çok uzun süre kalır.|Mars’a hoş geldin! Bu gezegen yerdeki paslı demir tozundan dolayı parlak kırmızı görünür.|Bak, Satürn’e ulaştık! Satürn buz ve kayadan oluşan geniş halkalarıyla ünlüdür.|Dünya derin mavi okyanusları ve yumuşak bulutlarıyla bizim yuvamızdır.|Ay, geceleri sessiz bir komşu gibi Dünya’nın etrafında döner.|Ay’da çok uzun zaman önce uzay taşlarının oluşturduğu binlerce krater vardır.|On iki astronot Ay’ın tozlu yüzeyinde yürümüştür.|Mars, tüm güneş sistemimizdeki en yüksek dağa sahiptir!|Mars’ın Phobos ve Deimos adında iki küçük uydusu vardır.|Satürn’ün halkaları milyarlarca parlak buz ve kaya parçasından oluşur.|Satürn o kadar hafif bir gaz devidir ki neredeyse suda yüzebilir!|Devam',
  'Русский|ru|Нарисуй Dwight|Нарисуй любую форму пальцем или поводи мышкой по рамке. Dwight превратит рисунок в метеорит.|Начать заново|Выбрать случайный камень|Оставить этого Dwight|Привет, я Dwight|Миссия на сегодня|Утренняя миссия|Готово|Миссия выполнена|Смотреть моё путешествие|Путешествие Dwight|(Dwight здесь)|Костюмы Dwight|Откроется здесь: {0}|Настройки для родителей|Dwight и небо двигаются|Звук выключен|Громкость|Спокойные звуки космоса|Звёздный фон|Шаги миссии, по одному в строке:|Сохранить шаги|Сохранено|Нарисовать Dwight заново|Сохраняется локально только на этом устройстве. Данные не покидают эту страницу.|Главная|Миссия|Путь|Рисунок|Родители|Привет! Я метеорит Dwight. Давай вместе исследовать космос!|Начнём с первого шага: {0}!|Отличная работа! Следующий шаг: {0}.|Миссия выполнена! Мы замечательная космическая команда!|Первый шаг: {0}. Затем: {1}.|Последний шаг: {0}. Потом наша ракета плавно полетит в космос!|Я здесь: {0}.|Ракета Dwight прибыла сюда: {0}.|Dwight совершил спокойный полёт вокруг Сатурна!|Стартовая площадка|Луна|Марс|Сатурн|Dwight без костюма|Лунный шлем|Кепка с Марса|Шляпа с кольцом Сатурна|Почистить зубы|Одеться|Обуться|Привет! Я Dwight. Давай выполним сегодняшнюю миссию, чтобы наша ракета полетела в космос!|Мы мягко приземлились на Луне! Здесь нет воздуха и ветра, поэтому следы остаются надолго.|Добро пожаловать на Марс! Эта планета красная из-за ржавой железной пыли на поверхности.|Посмотри, мы добрались до Сатурна! Сатурн знаменит своими широкими сияющими кольцами.|Земля — наша планета с глубокими синими океанами и пушистыми облаками.|Луна вращается вокруг Земли, словно тихая ночная соседка.|На Луне тысячи круглых кратеров, которые давным-давно оставили космические камни.|Двенадцать астронавтов бережно прошли по пыльной поверхности Луны.|На Марсе находится самая высокая гора во всей Солнечной системе!|У Марса есть две крошечные луны — Фобос и Деймос.|Кольца Сатурна состоят из миллиардов кусочков сияющего льда и камня.|Сатурн — газовый гигант, и он настолько лёгкий, что почти мог бы плавать на воде!|Дальше',
  'Українська|uk|Намалюй Dwight|Намалюй будь-яку форму пальцем або поводи мишкою по рамці. Dwight перетворить її на метеорит.|Почати знову|Вибрати випадковий камінь|Залишити цього Dwight|Привіт, я Dwight|Місія на сьогодні|Ранкова місія|Готово|Місію виконано|Подивитися мою подорож|Подорож Dwight|(Dwight тут)|Костюми Dwight|Відкриється тут: {0}|Налаштування для батьків|Dwight і небо рухаються|Звук вимкнено|Гучність|Спокійні звуки космосу|Зоряне тло|Кроки місії, по одному в рядку:|Зберегти кроки|Збережено|Намалювати Dwight знову|Зберігається локально лише на цьому пристрої. Дані не залишають цю сторінку.|Головна|Місія|Подорож|Малювання|Батьки|Привіт! Я метеорит Dwight. Досліджуймо космос разом!|Почнімо з першого кроку: {0}!|Чудова робота! Наступний крок: {0}.|Місію виконано! Ми чудова космічна команда!|Перший крок: {0}. Потім: {1}.|Останній крок: {0}. Потім наша ракета плавно полетить у космос!|Я тут: {0}.|Ракета Dwight прибула сюди: {0}.|Dwight здійснив спокійний політ навколо Сатурна!|Стартовий майданчик|Місяць|Марс|Сатурн|Звичайний Dwight|Місячний шолом|Кепка з Марса|Капелюх із кільцем Сатурна|Почистити зуби|Одягнутися|Взутися|Привіт! Я Dwight. Виконаймо сьогоднішню місію, щоб наша ракета вирушила у космос!|Ми м’яко приземлилися на Місяці! Тут немає повітря й вітру, тож сліди залишаються надовго.|Ласкаво просимо на Марс! Ця планета червона через іржавий залізний пил на поверхні.|Поглянь, ми дісталися Сатурна! Сатурн відомий своїми великими сяючими кільцями.|Земля — наша планета з глибокими синіми океанами та легкими хмаринками.|Місяць обертається навколо Землі, мов тихий нічний сусід.|На Місяці тисячі кратерів, які давно утворили космічні камінці.|Дванадцять астронавтів ходили по пилу поверхні Місяця.|На Марсі є найвища гора у всій Сонячній системі!|У Марса є два крихітні супутники — Фобос і Деймос.|Кільця Сатурна складаються з мільярдів частинок льоду та каменю.|Сатурн — газовий гігант, і він такий легкий, що міг би плавати на воді!|Далі',
  'العربية|ar|ارسم Dwight|ارسم أي شكل بإصبعك أو حرّك الفأرة فوق المربع. سيحوّله Dwight إلى نيزك.|ابدأ من جديد|اختر صخرة عشوائية|احتفظ بهذا Dwight|مرحباً، أنا Dwight|مهمة اليوم|مهمة الصباح|تم|اكتملت المهمة|شاهد رحلتي|رحلة Dwight|(Dwight هنا)|ملابس Dwight|يُفتح عند: {0}|إعدادات الوالدين|Dwight والسماء يتحركان|الصوت متوقف|مستوى الصوت|أصوات فضائية هادئة|خلفية النجوم|خطوات المهمة، خطوة في كل سطر:|احفظ الخطوات|تم الحفظ|ارسم Dwight من جديد|يُحفظ محلياً على هذا الجهاز فقط. لا يغادر أي شيء هذه الصفحة.|الرئيسية|المهمة|الرحلة|الرسم|الوالدان|مرحباً! أنا النيزك Dwight. هيا نستكشف الفضاء معاً!|لنبدأ بالخطوة الأولى: {0}!|عمل رائع! الخطوة التالية: {0}.|اكتملت المهمة! نحن فريق فضاء رائع!|الخطوة الأولى: {0}. وبعدها: {1}.|الخطوة الأخيرة: {0}. وبعدها سينطلق صاروخنا بهدوء نحو الفضاء!|أنا هنا: {0}.|وصل صاروخ Dwight إلى: {0}.|قام Dwight برحلة هادئة حول زحل!|منصة الإطلاق|القمر|المريخ|زحل|Dwight العادي|خوذة القمر|قبعة المريخ|قبعة حلقة زحل|تنظيف الأسنان|ارتداء الملابس|لبس الحذاء|مرحباً! أنا Dwight. لنكمل مهمة اليوم حتى يسافر صاروخنا في الفضاء!|هبطنا بأمان على القمر! لا يوجد هواء أو رياح هنا، لذلك تبقى آثار الأقدام طويلاً.|مرحباً بك في المريخ! يبدو هذا الكوكب أحمر اللون بسبب الغبار الحديدي الصدئ.|انظر، لقد وصلنا إلى زحل! يشتهر زحل بحلقاته اللامعة الكبيرة من الجليد والصخور.|الأرض هي كوكبنا الجميل، المغطى بالمحيطات الزرقاء والغيوم اللطيفة.|يدور القمر حول الأرض مثل جار هادئ في السماء.|على القمر آلاف الفوهات التي صنعتها صخور الفضاء منذ زمن بعيد.|سار اثنا عشر رائد فضاء برفق على سطح القمر المغبر.|يوجد على المريخ أعلى جبل في نظامنا الشمسي بأكمله!|للمريخ قمران صغيران اسمهما فوبوس وديموس.|تتكون حلقات زحل من مليارات القطع من الجليد اللامع والصخور.|زحل كوكب غازي عملاق وخفيف جداً لدرجة أنه يكاد يطفو على الماء!|متابعة',
  'עברית|he|ציירו את Dwight|ציירו כל צורה באצבע או הזיזו את העכבר מעל התיבה. Dwight יהפוך אותה למטאוריט.|להתחיל מחדש|לבחור סלע אקראי|להשאיר את ה-Dwight הזה|שלום, אני Dwight|המשימה של היום|משימת הבוקר|סיימתי|המשימה הושלמה|לראות את המסע שלי|המסע של Dwight|(Dwight כאן)|בגדים ל-Dwight|ייפתח ב: {0}|הגדרות להורים|Dwight והשמיים זזים|בלי צליל|עוצמת קול|צלילי חלל רגועים|רקע כוכבים|שלבי המשימה, שלב בכל שורה:|שמירת שלבים|נשמר|לצייר את Dwight מחדש|נשמר מקומית במכשיר זה בלבד. שום דבר לא יוצא מהדף הזה.|בית|משימה|מסע|ציור|הורים|שלום! אני המטאוריט Dwight. בואו נחקור את החלל יחד!|בואו נתחיל בשלב הראשון: {0}!|עבודה נהדרת! השלב הבא: {0}.|המשימה הושלמה! אנחנו צוות חלל נהדר!|שלב ראשון: {0}. ואחר כך: {1}.|שלב אחרון: {0}. אחר כך הטיל שלנו ימריא בנחת לחלל!|אני כאן: {0}.|הטיל של Dwight הגיע אל: {0}.|ל-Dwight הייתה טיסה שלווה סביב שבתאי!|משטח שיגור|הירח|מאדים|שבתאי|Dwight רגיל|קסדת ירח|כובע מאדים|כובע טבעת של שבתאי|לצחצח שיניים|להתלבש|לנעול נעליים|שלום! אני Dwight. בואו נשלים את משימת היום כדי שהטיל שלנו יטוס לחלל!|נחתנו בשלום על הירח! אין כאן אוויר או רוח, ולכן עקבות נשארים זמן רב.|ברוכים הבאים למאדים! כוכב הלכת הזה אדום בגלל אבק ברזל חלוד על הקרקע.|הנה, הגענו לשבתאי! שבתאי מפורסם בזכות הטבעות הנוצצות שלו.|כדור הארץ הוא הבית שלנו, מלא באוקיינוסים כחולים ועננים רכים.|הירח מסתובב סביב כדור הארץ כמו שכן שקט בלילה.|על הירח יש אלפי מכתשים שנוצרו מזמן על ידי סלעי חלל.|שנים עשר אסטרונאוטים צעדו בעדינות על אבק הירח.|במאדים נמצא ההר הגבוה ביותר בכל מערכת השמש שלנו!|למאדים יש שני ירחים קטנטנים בשם פובוס ודיימוס.|הטבעות של שבתאי עשויות ממיליארדי חלקיקי קרח וסלע.|שבתאי הוא ענק גזים קל כל כך שהוא כמעט יכול לצוף על מים!|המשך',
  'हिन्दी|hi|Dwight को बनाओ|उंगली से कोई भी आकार बनाओ या माउस को बॉक्स के ऊपर घुमाओ। Dwight उसे उल्कापिंड बना देगा।|फिर से शुरू करो|कोई भी पत्थर चुनो|इस Dwight को रखो|नमस्ते, मैं Dwight हूँ|आज का मिशन|सुबह का मिशन|हो गया|मिशन पूरा|मेरी यात्रा देखो|Dwight की यात्रा|(Dwight यहाँ है)|Dwight के कपड़े|यहाँ खुलेगा: {0}|माता-पिता की सेटिंग|Dwight और आसमान चलते हैं|आवाज़ बंद|आवाज़ का स्तर|शांत अंतरिक्ष ध्वनियाँ|तारों वाली पृष्ठभूमि|मिशन के चरण, हर पंक्ति में एक:|चरण सहेजो|सहेजा गया|Dwight को फिर से बनाओ|यह केवल इसी डिवाइस पर सहेजा जाता है। कुछ भी इस पेज से बाहर नहीं जाता।|होम|मिशन|यात्रा|चित्र|माता-पिता|नमस्ते! मैं उल्कापिंड Dwight हूँ। चलो साथ मिलकर अंतरिक्ष की सैर करें!|चलो पहले चरण से शुरू करते हैं: {0}!|बहुत बढ़िया! अगला चरण: {0}।|मिशन पूरा हुआ! हम एक शानदार अंतरिक्ष टीम हैं!|पहला चरण: {0}। उसके बाद: {1}।|आख़िरी चरण: {0}। फिर हमारा रॉकेट आराम से अंतरिक्ष में उड़ान भरेगा!|मैं यहाँ हूँ: {0}।|Dwight का रॉकेट पहुँच गया: {0}।|Dwight ने शनि के चारों ओर शांत सैर की!|लॉन्च पैड|चाँद|मंगल|शनि|साधारण Dwight|चाँद का हेलमेट|मंगल की टोपी|शनि के छल्ले वाली टोपी|दाँत साफ़ करना|कपड़े पहनना|जूते पहनना|नमस्ते! मैं Dwight हूँ। आज का मिशन पूरा करें ताकि हमारा रॉकेट अंतरिक्ष की यात्रा पर जा सके!|हम चाँद पर सुरक्षित उतर गए! यहाँ हवा नहीं है, इसलिए पैरों के निशान बहुत लंबे समय तक रहते हैं।|मंगल पर स्वागत है! ज़मीन पर जंग लगी धूल की वजह से यह ग्रह लाल दिखता है।|देखो, हम शनि के पास पहुँच गए! शनि अपने चमकदार बर्फीले छल्लों के लिए मशहूर है।|पृथ्वी हमारा घर है, जो नीले समुद्रों और नरम बादलों से भरी है।|चाँद रात में एक शांत पड़ोसी की तरह पृथ्वी के चारों ओर घूमता है।|चाँद पर हज़ारों गोल गड्ढे हैं जो बहुत पहले अंतरिक्ष की चट्टानों से बने थे।|बारह अंतरिक्ष यात्री चाँद की धूल भरी सतह पर चल चुके हैं।|मंगल पर हमारे पूरे सौर मंडल का सबसे ऊँचा पहाड़ है!|मंगल के दो छोटे चाँद हैं जिनका नाम फ़ोबोस और डीमोस है।|शनि के छल्ले अरबों चमकते बर्फ़ और चट्टानों के टुकड़ों से बने हैं।|शनि इतना हल्का गैस ग्रह है कि वह पानी पर भी तैर सकता है!|आगे बढ़ो',
  '中文|zh|画出 Dwight|用手指画出任意形状，或在方框上移动鼠标。Dwight 会把它变成一颗小陨石。|重新开始|随机选一块石头|保留这个 Dwight|你好，我是 Dwight|今日任务|早晨任务|完成|任务完成|查看我的旅程|Dwight 的旅程|（Dwight 在这里）|Dwight 的服装|解锁地点：{0}|家长设置|Dwight 和星空会动|关闭声音|音量|宁静的太空环境音|星空背景|任务步骤，每行一个：|保存步骤|已保存|重新画 Dwight|仅保存在当前设备本地。你画的或改的内容不会离开这个页面。|首页|任务|旅程|画画|家长|你好！我是小陨石 Dwight。我们一起去探索太空吧！|让我们从第一步开始：{0}！|干得好！下一步：{0}。|任务完成！我们是最棒的太空小队！|第一步：{0}。然后：{1}。|最后一步：{0}。接着我们的火箭就可以平稳起飞啦！|我在这里：{0}。|Dwight 的火箭顺利抵达：{0}。|Dwight 在土星周围完成了一次宁静的太空飞行！|发射台|月球|火星|土星|普通 Dwight|月球头盔|火星帽子|土星环帽子|刷牙|穿衣服|穿鞋|你好！我是 Dwight。让我们完成今天的任务，一起乘火箭去太空旅行吧！|我们安全降落在月球啦！这里没有空气和风，所以脚印可以保留很久很久。|欢迎来到火星！这里地面覆盖着像铁锈一样的红褐色尘土，所以看起来红彤彤的。|看呀，我们到达土星了！土星以宽阔闪亮的冰和岩石光环而闻名。|地球是我们的家园，覆盖着蔚蓝的海洋和松软的白云。|月球就像一位安静的邻居，围绕着地球转。|月球上有成千上万个圆形陨石坑，是很久以前太空岩石留下的。|曾经有十二位宇航员在月球粉尘覆盖的表面漫步过。|火星上拥有整个太阳系中最高的山峰！|火星有两颗小小的卫星，叫做火卫一和火卫二。|土星环是由几十亿块闪闪发光的冰块和岩石组成的。|土星是一颗非常轻的气态巨行星，轻到几乎能浮在水面上呢！|继续',
  '日本語|ja|Dwightをかこう|ゆびで好きな形をかくか、マウスをワクの上でうごかしてね。Dwightがいん石にしてくれるよ。|やりなおす|ランダムな石をえらぶ|このDwightにする|こんにちは、Dwightだよ|きょうのミッション|あさのミッション|できた|ミッションクリア|ぼくのたびをみる|Dwightのたび|（Dwightはここにいるよ）|Dwightのふく|ここでかいほう：{0}|おうちのひとの設定|Dwightとそらがうごく|おとなし|おんりょう|しずかなうちゅうの音|ほしぞらのはいけい|ミッションのステップ（1行に1つ）：|ステップをほぞん|ほぞんしました|Dwightをかきなおす|この端末の中にだけ保存されます。ページの外には出ません。|ホーム|ミッション|たび|おえかき|おうちのひと|こんにちは！いん石のDwightだよ。いっしょにうちゅうをたんけんしよう！|最初のステップからはじめよう：「{0}」！|すごいね！つぎのステップは：「{0}」。|ミッションクリア！ぼくたちは最高のうちゅうチームだね！|まずは「{0}」。そのつぎは「{1}」。|さいごのステップ：「{0}」。おわったらロケットでしずかにうちゅうへ出発だ！|ここにいるよ：{0}。|Dwightのロケットがとうちゃくしたよ：{0}。|Dwightはどせいのまわりをゆったりと飛んだよ！|はっしゃだい|月|かせい|どせい|ふつうのDwight|月のヘルメット|かせいのぼうし|どせいのわっかのぼうし|歯をみがく|きがえる|くつをはく|こんにちは！Dwightだよ。きょうのミッションをクリアして、ロケットでうちゅうへ出かけよう！|月にぶじにちゃくりくしたよ！ここには空気や風がないから、あしあとがずっと残るんだ。|かせいへようこそ！じめんにさびた鉄のような赤いすながたくさんあるから、赤くみえるんだよ。|見て、どせいに着いたよ！どせいは氷と岩でできた大きなくっきりしたわっかが有名なんだ。|地きゅうはぼくたちの星で、青い海とふわふわの雲に包まれているよ。|月はよぞらのやさしいおとなりさんのように、地きゅうのまわりをまわっているよ。|月にはむかしうちゅうの石がぶつかってできた丸いクレーターがたくさんあるよ。|これまでに12人のうちゅう飛行士が、月のすなの上をそっと歩いたんだ。|かせいには、たいようけいでいちばん高い山があるんだよ！|かせいにはフォボスとダイモスという2つの小さな月があるよ。|どせいのわっかは、キラキラ光る氷や岩のかけらが何十億も集まってできているよ。|どせいはとっても軽いガスの星で、大きな海があればうかぶくらいなんだよ！|つづける',
  '한국어|ko|Dwight 그리기|손가락으로 원하는 모양을 그리거나 마우스를 상자 위에서 움직여 보세요. Dwight가 운석으로 바꿔 줘요.|다시 시작|무작위 돌 고르기|이 Dwight로 정하기|안녕, 나는 Dwight야|오늘의 미션|아침 미션|완료|미션 완료|내 여행 보기|Dwight의 여행|(Dwight가 여기 있어요)|Dwight의 옷|여기서 열려요: {0}|부모 설정|Dwight와 하늘이 움직여요|소리 끄기|볼륨|고요한 우주 소리|별이 있는 배경|미션 단계, 한 줄에 하나씩:|단계 저장|저장됨|Dwight 다시 그리기|이 기기에만 로컬로 저장됩니다. 어떤 내용도 이 페이지 밖으로 나가지 않아요.|홈|미션|여행|그리기|부모님|안녕! 나는 운석 Dwight야. 함께 신나는 우주 탐험을 떠나 보자!|첫 번째 단계부터 시작해 볼까: {0}!|정말 잘했어! 다음 단계는: {0}.|미션 완료! 우리는 멋진 우주 탐험 팀이야!|첫 번째 단계: {0}. 그다음: {1}.|마지막 단계: {0}. 이제 로켓이 우주로 부드럽게 날아갈 준비가 되었어!|나는 여기 있어요: {0}.|Dwight의 로켓이 도착했어요: {0}.|Dwight가 토성 주위를 평화롭게 여행했어요!|발사대|달|화성|토성|기본 Dwight|달 헬멧|화성 모자|토성 고리 모자|이 닦기|옷 입기|신발 신기|안녕! 나는 Dwight야. 오늘의 미션을 마치고 로켓을 타고 우주로 날아가 보자!|달에 안전하게 도착했어! 여기에는 공기와 바람이 없어서 발자국이 아주 오래 남는단다.|화성에 온 걸 환영해! 땅에 녹슨 철가루 먼지가 많아서 행성이 붉게 보여.|와, 토성에 도착했어! 토성은 얼음과 돌로 이루어진 크고 반짝이는 고리로 유명해.|지구는 푸른 바다와 폭신한 구름으로 덮여 있는 소중한 우리 행성이에요.|달은 밤하늘의 조용한 이웃처럼 지구 주위를 돌고 있어요.|달에는 오래전 우주 돌들이 남긴 수많은 둥근 크레이터가 있어요.|열두 명의 우주 비행사들이 달의 먼지 위를 천천히 걸어 보았어요.|화성에는 태양계 전체에서 가장 높은 산이 있답니다!|화성에는 포보스와 데이모스라는 두 개의 작은 달이 있어요.|토성의 고리는 반짝이는 수많은 얼음 조각과 돌로 이루어져 있어요.|토성은 아주 가벼운 가스 행성이라서 큰 물 위에 띄우면 둥둥 뜰 정도예요!|계속',
  'Bahasa Indonesia|id|Gambar Dwight|Gambar bentuk apa saja dengan jari, atau gerakkan mouse di atas kotak. Dwight akan mengubahnya menjadi meteorit.|Mulai lagi|Pilih batu acak|Pakai Dwight ini|Halo, aku Dwight|Misi hari ini|Misi pagi|Selesai|Misi selesai|Lihat perjalananku|Perjalanan Dwight|(Dwight ada di sini)|Pakaian Dwight|Terbuka di: {0}|Pengaturan orang tua|Dwight dan langit bergerak|Suara mati|Volume|Suara luar angkasa yang tenang|Latar bintang|Langkah misi, satu per baris:|Simpan langkah|Tersimpan|Gambar ulang Dwight|Disimpan secara lokal di perangkat ini saja. Tidak ada yang keluar dari halaman ini.|Beranda|Misi|Perjalanan|Gambar|Orang tua|Halo! Aku Dwight si meteorit. Ayo jelajahi luar angkasa bersama!|Ayo mulai dengan langkah pertama: {0}!|Kerja bagus! Langkah berikutnya: {0}.|Misi selesai! Kita tim luar angkasa yang hebat!|Langkah pertama: {0}. Setelah itu: {1}.|Langkah terakhir: {0}. Setelah itu roket kita siap terbang tenang ke angkasa!|Aku di sini: {0}.|Roket Dwight telah tiba di: {0}.|Dwight menikmati penerbangan tenang mengelilingi Saturnus!|Landasan peluncuran|Bulan|Mars|Saturnus|Dwight polos|Helm bulan|Topi Mars|Topi cincin Saturnus|Menggosok gigi|Berpakaian|Memakai sepatu|Halo! Aku Dwight. Ayo selesaikan misi hari ini supaya roket kita bisa terbang ke angkasa!|Kita mendarat dengan selamat di Bulan! Karena tidak ada udara atau angin, jejak kaki bisa bertahan sangat lama.|Selamat datang di Mars! Planet ini tampak merah cerah karena tanahnya penuh debu besi berkarat.|Lihat, kita sampai di Saturnus! Saturnus terkenal dengan cincin es dan batunya yang lebar dan berkilau.|Bumi adalah rumah kita, diselimuti lautan biru luas dan awan lembut.|Bulan mengelilingi Bumi seperti tetangga malam yang tenang.|Bulan memiliki ribuan kawah bundar yang terbentuk sejak lama oleh batuan angkasa.|Dua belas astronaut pernah berjalan pelan di atas permukaan Bulan yang berdebu.|Mars memiliki gunung tertinggi di seluruh tata surya kita!|Mars memiliki dua bulan kecil bernama Phobos dan Deimos.|Cincin Saturnus terbuat dari miliaran kepingan es berkilau dan batu.|Saturnus adalah planet gas raksasa yang sangat ringan hingga hampir bisa mengapung di air!|Lanjut',
  'Tiếng Việt|vi|Vẽ Dwight|Hãy vẽ một hình bất kỳ bằng ngón tay hoặc di chuột trên khung. Dwight sẽ biến nó thành một thiên thạch.|Bắt đầu lại|Chọn một hòn đá ngẫu nhiên|Giữ Dwight này|Xin chào, mình là Dwight|Nhiệm vụ hôm nay|Nhiệm vụ buổi sáng|Xong|Hoàn thành nhiệm vụ|Xem hành trình của mình|Hành trình của Dwight|(Dwight ở đây)|Trang phục của Dwight|Mở khóa tại: {0}|Cài đặt cho phụ huynh|Dwight và bầu trời chuyển động|Tắt âm thanh|Âm lượng|Âm thanh vũ trụ êm dịu|Nền đầy sao|Các bước nhiệm vụ, mỗi dòng một bước:|Lưu các bước|Đã lưu|Vẽ lại Dwight|Chỉ lưu cục bộ trên thiết bị này. Không có gì rời khỏi trang này.|Trang chủ|Nhiệm vụ|Hành trình|Vẽ|Phụ huynh|Xin chào! Mình là thiên thạch Dwight. Hãy cùng nhau khám phá vũ trụ nhé!|Hãy bắt đầu với bước đầu tiên: {0}!|Tuyệt lắm! Bước tiếp theo: {0}.|Hoàn thành nhiệm vụ! Chúng ta là một đội vũ trụ thật tuyệt!|Bước đầu tiên: {0}. Sau đó: {1}.|Bước cuối cùng: {0}. Sau đó tên lửa của chúng ta sẽ bay êm ả vào không gian!|Mình ở đây: {0}.|Tên lửa của Dwight đã tới: {0}.|Dwight đã có một chuyến bay thật yên bình quanh Sao Thổ!|Bệ phóng|Mặt Trăng|Sao Hỏa|Sao Thổ|Dwight bình thường|Mũ bảo hiểm Mặt Trăng|Mũ sao Hỏa|Mũ vành đai sao Thổ|Đánh răng|Mặc quần áo|Đi giày|Xin chào! Mình là Dwight. Hãy hoàn thành nhiệm vụ hôm nay để tên lửa bay vào vũ trụ nhé!|Chúng ta đã hạ cánh an toàn trên Mặt Trăng! Vì ở đây không có không khí hay gió, dấu chân có thể giữ lại rất lâu.|Chào mừng đến sao Hỏa! Hành tinh này có màu đỏ rực vì mặt đất phủ đầy bụi sắt gỉ.|Nhìn kìa, chúng ta đã tới sao Thổ! Sao Thổ nổi tiếng với những vành đai băng và đá lấp lánh.|Trái Đất là ngôi nhà của chúng ta, được bao phủ bởi đại dương xanh thẳm và những đám mây bồng bềnh.|Mặt Trăng quay quanh Trái Đất như một người hàng xóm dịu dàng trong đêm.|Mặt Trăng có hàng nghìn miệng hố tròn được tạo ra từ rất lâu bởi các tảng đá vũ trụ.|Mười hai phi hành gia đã nhẹ nhàng bước đi trên bề mặt đầy bụi của Mặt Trăng.|Sao Hỏa có ngọn núi cao nhất trong toàn bộ hệ Mặt Trời của chúng ta!|Sao Hỏa có hai mặt trăng nhỏ xíu tên là Phobos và Deimos.|Vành đai sao Thổ được tạo nên từ hàng tỷ mảnh băng lấp lánh và đá.|Sao Thổ là một hành tinh khí khổng lồ nhẹ đến mức gần như có thể nổi trên mặt nước!|Tiếp tục',
].forEach(addL);

export const NAV_STARS: Record<string, string> = {
  en: 'Stars',
  'en-GB': 'Stars',
  es: 'Estrellas',
  fr: 'Étoiles',
  de: 'Sterne',
  pt: 'Estrelas',
  it: 'Stelle',
  nl: 'Sterren',
  sv: 'Stjärnor',
  pl: 'Gwiazdy',
  tr: 'Yıldızlar',
  ru: 'Звёзды',
  uk: 'Зірки',
  ar: 'النجوم',
  he: 'כוכבים',
  hi: 'तारे',
  zh: '星空',
  ja: 'ほし',
  ko: '별자리',
  id: 'Bintang',
  vi: 'Ngôi sao',
};

const PL_PHRASES: Record<string, { w: string[]; f: string[]; ws: string }> = {
  en: {
    w: [
      'I’m waiting at the Launch Pad, ready for our mission.',
      'I’m exploring the Moon!',
      'I’m exploring Mars, the Red Planet!',
      'I’m floating near Saturn and its sparkling rings!',
    ],
    f: [
      '',
      'Dwight’s rocket soared smoothly to the Moon!',
      'Dwight’s rocket glided safely all the way to Mars!',
      'Dwight’s rocket arrived safely near Saturn’s rings!',
    ],
    ws: 'Dwight had a peaceful flight around Saturn!',
  },
  es: {
    w: [
      'Estoy esperando en la plataforma de lanzamiento.',
      '¡Estoy explorando la Luna!',
      '¡Estoy explorando Marte, el planeta rojo!',
      '¡Estoy flotando cerca de los anillos de Saturno!',
    ],
    f: [
      '',
      '¡El cohete de Dwight llegó suavemente a la Luna!',
      '¡El cohete de Dwight voló con calma hasta Marte!',
      '¡El cohete de Dwight llegó cerca de los anillos de Saturno!',
    ],
    ws: '¡Dwight dio un paseo muy tranquilo alrededor de Saturno!',
  },
  fr: {
    w: [
      'J’attends sur la rampe de lancement, prêt pour la mission.',
      'J’explore la Lune !',
      'J’explore Mars, la planète rouge !',
      'Je flotte près des anneaux étincelants de Saturne !',
    ],
    f: [
      '',
      'La fusée de Dwight s’est posée en douceur sur la Lune !',
      'La fusée de Dwight a voyagé tranquillement jusqu’à Mars !',
      'La fusée de Dwight est arrivée près des anneaux de Saturne !',
    ],
    ws: 'Dwight a fait un vol paisible autour de Saturne !',
  },
  de: {
    w: [
      'Ich warte auf der Startrampe auf unsere Mission.',
      'Ich erkunde gerade den Mond!',
      'Ich erkunde den Mars, den roten Planeten!',
      'Ich schwebe ganz nah an den Ringen des Saturn!',
    ],
    f: [
      '',
      'Dwights Rakete ist sanft auf dem Mond gelandet!',
      'Dwights Rakete ist sicher bis zum Mars geflogen!',
      'Dwights Rakete hat die Ringe des Saturn erreicht!',
    ],
    ws: 'Dwight hatte einen ruhigen Flug rund um den Saturn!',
  },
  pt: {
    w: [
      'Estou esperando na plataforma de lançamento.',
      'Estou explorando a Lua!',
      'Estou explorando Marte, o planeta vermelho!',
      'Estou flutuando perto dos anéis de Saturno!',
    ],
    f: [
      '',
      'O foguete do Dwight pousou com suavidade na Lua!',
      'O foguete do Dwight voou tranquilo até Marte!',
      'O foguete do Dwight chegou perto dos anéis de Saturno!',
    ],
    ws: 'O Dwight fez um passeio tranquilo ao redor de Saturno!',
  },
  it: {
    w: [
      'Sto aspettando sulla rampa di lancio, pronto per la missione.',
      'Sto explorando la Luna!',
      'Sto esplorando Marte, il pianeta rosso!',
      'Sto fluttuando vicino agli anelli di Saturno!',
    ],
    f: [
      '',
      'Il razzo di Dwight è atterrato dolcemente sulla Luna!',
      'Il razzo di Dwight ha volato sereno fino a Marte!',
      'Il razzo di Dwight è arrivato vicino agli anelli di Saturno!',
    ],
    ws: 'Dwight ha fatto un volo tranquillo intorno a Saturno!',
  },
  nl: {
    w: [
      'Ik wacht op het lanceerplatform voor onze missie.',
      'Ik ben de Maan aan het verkennen!',
      'Ik verken Mars, de rode planeet!',
      'Ik zweef vlak bij de ringen van Saturnus!',
    ],
    f: [
      '',
      'Dwights raket is zachtjes op de Maan geland!',
      'Dwights raket vloog rustig helemaal naar Mars!',
      'Dwights raket is veilig bij Saturnus aangekomen!',
    ],
    ws: 'Dwight maakte een rustige vlucht rond Saturnus!',
  },
  sv: {
    w: [
      'Jag väntar på startrampen, redo för vårt uppdrag.',
      'Jag utforskar Månen!',
      'Jag utforskar Mars, den röda planeten!',
      'Jag svävar nära Saturnus glittrande ringar!',
    ],
    f: [
      '',
      'Dwights raket landade mjukt på Månen!',
      'Dwights raket gled lugnt hela vägen till Mars!',
      'Dwights raket kom fram tryggt till Saturnus ringar!',
    ],
    ws: 'Dwight fick en lugn flygtur runt Saturnus!',
  },
  pl: {
    w: [
      'Czekam na wyrzutni, gotowy na naszą misję.',
      'Odkrywam właśnie Księżyc!',
      'Odkrywam Marsa, Czerwoną Planetę!',
      'Unoszę się obok lśniących pierścieni Saturna!',
    ],
    f: [
      '',
      'Rakieta Dwighta miękko wylądowała na Księżycu!',
      'Rakieta Dwighta spokojnie doleciała aż na Marsa!',
      'Rakieta Dwighta bezpiecznie dotarła do Saturna!',
    ],
    ws: 'Dwight odbył spokojny lot wokół Saturna!',
  },
  tr: {
    w: [
      'Görevimiz için fırlatma rampasında bekliyorum.',
      'Ay’ı keşfediyorum!',
      'Kızıl Gezegen Mars’ı keşfediyorum!',
      'Satürn’ün parlak halkalarının yakınında süzülüyorum!',
    ],
    f: [
      '',
      'Dwight’ın roketi Ay’a yumuşacık indi!',
      'Dwight’ın roketi Mars’a huzurla ulaştı!',
      'Dwight’ın roketi Satürn’ün halkalarına güvenle vardı!',
    ],
    ws: 'Dwight Satürn çevresinde huzurlu bir uçuş yaptı!',
  },
  ru: {
    w: [
      'Я жду на стартовой площадке, готов к нашей миссии.',
      'Я исследую Луну!',
      'Я исследую Марс, Красную планету!',
      'Я парю рядом с сияющими кольцами Сатурна!',
    ],
    f: [
      '',
      'Ракета Dwight мягко приземлилась на Луне!',
      'Ракета Dwight спокойно долетела до Марса!',
      'Ракета Dwight благополучно прибыла к кольцам Сатурна!',
    ],
    ws: 'Dwight совершил спокойный полёт вокруг Сатурна!',
  },
  uk: {
    w: [
      'Я чекаю на стартовому майданчику, готовий до місії.',
      'Я досліджую Місяць!',
      'Я досліджую Марс, Червону планету!',
      'Я ширяю поруч із сяючими кільцями Сатурна!',
    ],
    f: [
      '',
      'Ракета Dwight м’яко приземлилася на Місяці!',
      'Ракета Dwight спокійно долетіла до Марса!',
      'Ракета Dwight щасливо дісталася кілець Сатурна!',
    ],
    ws: 'Dwight здійснив спокійний політ навколо Сатурна!',
  },
};

Object.keys(PL_PHRASES).forEach((k) => {
  if (I18N[k]) {
    I18N[k].w_pl = PL_PHRASES[k].w;
    I18N[k].f_pl = PL_PHRASES[k].f;
    I18N[k].wait_s = PL_PHRASES[k].ws;
  }
});

// Add British English (en-GB) inheriting from American English (en) with UK phrasing
I18N['en-GB'] = {
  ...I18N.en,
  n: 'English (UK)',
  code: 'en-GB',
  hint: 'Draw any shape with your finger, or move your mouse over the box. Dwight will turn it into a meteorite.',
  steps: ['Brush your teeth', 'Get dressed', 'Put on your shoes'],
  proto: 'Saved locally on this device only. Nothing you draw or change leaves this page.',
  v_nosup: 'Speech voices are not supported on this browser.',
  st_m_sens_cal: 'Compass accuracy is low—gently move your phone in a figure-of-8 to calibrate.',
};

// Fix small typo in Italian phrase
if (I18N.it && I18N.it.w_pl) {
  I18N.it.w_pl[1] = 'Sto esplorando la Luna!';
}

export const PICMAP: Record<string, string> = {
  'Brush teeth': '🪥',
  'Put on shoes': '👟',
};

['🪥', '👕', '👟'].forEach((emoji, i) => {
  Object.keys(I18N).forEach((k) => {
    const step = I18N[k].steps[i];
    if (step) PICMAP[step] = emoji;
  });
});

export function stepPic(s: string): string {
  if (PICMAP[s]) return PICMAP[s];
  const low = s.toLowerCase();
  if (/tooth|teeth|brush|dent|zähne|cepilla|scov/.test(low)) return '🪥';
  if (/dress|cloth|shirt|pajama|vest|habill|anzieh|kled/.test(low)) return '👕';
  if (/shoe|boot|sock|zapato|chaussur|schuh|schoen/.test(low)) return '👟';
  if (/wash|hand|face|soap|bath|shower|lavar/.test(low)) return '🧼';
  if (/eat|breakfast|lunch|dinner|snack|food|desayun/.test(low)) return '🥣';
  if (/water|drink|cup|agua/.test(low)) return '🥤';
  if (/book|read|story|leer|lire|lesen/.test(low)) return '📖';
  if (/bed|sleep|nap|pillow|dorm|schlaf/.test(low)) return '🛏️';
  if (/toy|clean|tidy|room|pack|bag/.test(low)) return '🎒';
  return '⭐';
}

export function getLangPack(code: string | null): LangPack {
  return (code && I18N[code]) || I18N.en;
}

/**
 * Free, offline automatic language & region detection using the browser's built-in settings.
 * Defaults to American English ('en') unless the device explicitly prefers UK/Commonwealth English
 * or another supported language.
 */
export function detectDefaultLang(): string {
  if (typeof navigator === 'undefined') return 'en';
  const list = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : navigator.language
      ? [navigator.language]
      : [];

  for (const raw of list) {
    const tag = String(raw || '').trim().toLowerCase();
    if (!tag) continue;
    if (/^en-(gb|ie|au|nz|za|in)\b/.test(tag)) return 'en-GB';
    if (tag.startsWith('en')) return 'en';
    const base = tag.split('-')[0];
    if (I18N[base]) return base;
  }
  return 'en';
}

const US_TO_UK_RULES: [RegExp, string][] = [
  [/\bstuffed animals\b/gi, 'soft toys'],
  [/\blaundry hamper\b/gi, 'washing basket'],
  [/\bhamper\b/gi, 'washing basket'],
  [/\bpajamas\b/gi, 'pyjamas'],
  [/\bbackpack\b/gi, 'rucksack'],
  [/\bsneakers\b/gi, 'trainers'],
  [/\btrash\b/gi, 'rubbish'],
  [/\bsoccer\b/gi, 'football'],
  [/\bcookies\b/gi, 'biscuits'],
  [/\bcookie\b/gi, 'biscuit'],
  [/\bsweater\b/gi, 'jumper'],
  [/\bbackyard\b/gi, 'garden'],
  [/\byard\b/gi, 'garden'],
  [/\bband-aid\b/gi, 'plaster'],
  [/\bdiaper\b/gi, 'nappy'],
  [/\bfavorite\b/gi, 'favourite'],
  [/\bcolors\b/gi, 'colours'],
  [/\bcolor\b/gi, 'colour'],
  [/\borganizer\b/gi, 'organiser'],
  [/\borganize\b/gi, 'organise'],
  [/\bsanitize\b/gi, 'sanitise'],
  [/\bcenter\b/gi, 'centre'],
  [/\bneighborhood\b/gi, 'neighbourhood'],
  [/\bneighbor\b/gi, 'neighbour'],
  [/\bpractice\b/gi, 'practise'],
  [/\bgray\b/gi, 'grey'],
  [/\bairplane\b/gi, 'aeroplane'],
  [/\bflashlight\b/gi, 'torch'],
  [/\bmom\b/gi, 'mum'],
  [/\bMom\b/g, 'Mum'],
  [/\bkilometers\b/gi, 'kilometres'],
  [/\bkilometer\b/gi, 'kilometre'],
  [/\bmeters\b/gi, 'metres'],
  [/\bmeter\b/gi, 'metre'],
];

/**
 * Localizes English mission/world copy between American English (default) and British English.
 */
export function localizeEnglish(text: string, langCode: string): string {
  if (!text || langCode !== 'en-GB') return text;
  let out = text;
  for (const [pattern, replacement] of US_TO_UK_RULES) {
    out = out.replace(pattern, (match) => {
      if (match[0] === match[0].toUpperCase() && match[0] !== match[0].toLowerCase()) {
        return replacement.charAt(0).toUpperCase() + replacement.slice(1);
      }
      return replacement;
    });
  }
  return out;
}

export function tr<K extends keyof LangPack>(lang: LangPack, key: K): NonNullable<LangPack[K]> {
  const val = lang[key];
  if (val !== undefined) return val as NonNullable<LangPack[K]>;
  return I18N.en[key] as NonNullable<LangPack[K]>;
}

export function fmt(template: string, ...args: (string | number)[]): string {
  let out = template;
  args.forEach((arg, i) => {
    out = out.split(`{${i}}`).join(String(arg));
  });
  return out;
}

export function lc(lang: LangPack, s: string): string {
  return lang.code === 'de' ? s : s.toLowerCase();
}

export function personalizeText(
  text: string,
  genderOrId: 'boy' | 'girl' | 'nonbinary' | 'dwight' | 'nova' | 'vega' | 'lyra' | 'atlas'
): string {
  if (genderOrId === 'boy' || genderOrId === 'dwight') return text;
  const map: Record<string, { name: string; title: string }> = {
    girl: { name: 'Nova', title: 'Nova the Supernova' },
    nonbinary: { name: 'Atlas', title: 'Atlas the Star-Bot' },
    nova: { name: 'Nova', title: 'Nova the Supernova' },
    vega: { name: 'Vega', title: 'Vega the Pulsar' },
    lyra: { name: 'Lyra', title: 'Lyra the Comet' },
    atlas: { name: 'Atlas', title: 'Atlas the Star-Bot' },
  };
  const target = map[genderOrId] || map.nova;
  return text
    .replace(/Dwight the [Mm]eteorite/g, target.title)
    .replace(/Dwight[’']s/g, `${target.name}’s`)
    .replace(/Dwight[’']ı/g, `${target.name}’yı`)
    .replace(/Dwight[’']ın/g, `${target.name}’nın`)
    .replace(/Dwighta/g, target.name)
    .replace(/Dwights/g, `${target.name}s`)
    .replace(/Dwight/g, target.name);
}
