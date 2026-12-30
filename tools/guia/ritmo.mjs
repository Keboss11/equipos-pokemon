// En qué momento de la aventura se llega a cada zona. Escrito a mano, siguiendo el orden normal de la historia.
// Cada juego: u (unidad: m medallas, i islas, z zonas de Hisui, h historia), niv (nivel que suele tener el equipo al terminar
// cada etapa; el último es el de la Liga o el final), zonas (etapa → lugares), met (etapa mínima de cada método) y sp (casos sueltos).
// La etapa 9 es el postgame.
const z = (...l) => Object.fromEntries(l.map((t, i) => [i, t]));
const R = (...n) => n.map(x => 'Ruta ' + x).join('|');

const KANTO = z(
  `Pueblo Paleta|Ciudad Verde|Bosque Verde|${R(1, 2, 22)}`,
  `Monte Moon|Ciudad Celeste|${R(3, 4, 24, 25)}`,
  `Vía Subterránea|Ciudad Carmín|S. S. Anne|Cueva Diglett|${R(5, 6, 11)}`,
  `Túnel Roca|Pueblo Lavanda|Ciudad Azulona|${R(7, 8, 9, 10, 16)}`,
  `Torre Pokémon|Ciudad Azafrán|Ciudad Fucsia|Zona Safari|${R(12, 13, 14, 15, 17, 18)}`,
  `Central de Energía|${R(19, 20)}`,
  `Islas Espuma|Isla Canela|Mansión Pokémon|${R(21)}`,
  'Isla Prima|Camino Candente|Mt. Ascuas|Puente Unión|Bosque Baya|Cabo Extremo|Playa Tesoro|Puerto Isla Tera',
  `Calle Victoria|Meseta Añil|${R(23)}`);
const JOHTO = z(
  `Pueblo Primavera|Ciudad Cerezo|Ciudad Malva|Cueva Oscura|Torre BELLSPROUT|${R(29, 30, 31, 46)}`,
  `Ruinas Alfa|Cueva Unión|Pueblo Azalea|Pozo SLOWPOKE|${R(32, 33, 36)}`,
  `Encinar|Ciudad Trigal|Parque Nacional|Varias rutas|${R(34, 35)}`,
  `Ciudad Iris|Torre Quemada|Errante por Johto|${R(37, 38, 39)}|Ciudad Olivo`,
  `Ciudad Orquídea|Mt. Mortero|${R(40, 41, 42)}`,
  '',
  `Lago de la Furia|Escon. T. Rocket|Entrada Safari|Zona Safari|${R(43, 47, 48)}`,
  `Ruta Helada|Ciudad Endrino|Islas Remolino|Torre Campana|${R(44, 45)}`,
  `Guarida Dragón|Cataratas Tohjo|Calle Victoria|${R(26, 27)}`);
const HOENN = z(
  `Ciudad Petalia|Bosque Petalia|Ciudad Férrica|${R(101, 102, 103, 104, 116)}`,
  `Túnel Fervergal|Pueblo Azuliza|Cueva Granito|${R(106, 107, 109)}`,
  `Ciudad Portual|Pueblo Verdegal|${R(110, 117)}`,
  `Senda Ígnea|Pueblo Pardal|Pueblo Lavacalda|Cascada Meteoro|Desfiladero|${R(112, 113, 114)}`,
  `Torre Espejismo|${R(111)}`,
  `Malvalanova|Nao Abandonada|Malvamar|Ciudad Arborada|${R(105, 108, 115, 118, 119)}`,
  `Monte Pírico|Zona Safari|Ciudad Calagua|Guarida Magma|Guarida Aqua|Ciudad Algaria|Centro Espacial de Algaria|Cueva Cardumen|Isla del Sur|${R(120, 121, 122, 123, 124, 125, 126, 127)}`,
  `Caverna Abisal|Cueva Ancestral|Arrecípolis|Pueblo Oromar|Ruinas del Desierto|Cueva Insular|Tumba Antigua|Pilar Celeste|Isla Espejismo|Cueva Espejismo|Monte Espejismo|Bosque Espejismo|Bosque Virgen|Cueva Ignota|Firmamento|Isla Creciente|Llanura Sinnombre|Cueva Incierta|Boquete Irregular|Gruta Solar|${R(128, 129, 130, 131, 132, 133, 134)}`,
  'Calle Victoria|Ciudad Colosalia'); HOENN[9] = 'Errante por Hoenn';
const SINNOH = z(
  `Lago Veraz|Pueblo Hojaverde|Puerta Pirita|Ciudad Pirita|Mina Pirita|Senda Desolada|${R(201, 202, 203, 204)}`,
  `Prado Aromaflor|Valle Eólico|Bosque Vetusto|Ciudad Vetusta|Grutas del Subsuelo|${R(205, 207)}`,
  `Vieja Mansión|Cueva Extravío|Monte Corona|Ciudad Corazón|Torre Perdida|Ruinas Sosiego|Ciudad Rocavelo|${R(206, 208, 209, 210, 211, 215)}`,
  `Orilla Valor|Ciudad Pradera|Gran Pantano|Jardín Trofeo|Mina Ruinamaníaco|Túnel Maníaco|${R(212, 213, 214)}`,
  `Pueblo Caelestis|Ciudad Canal|Forja Fuego|${R(218, 219, 220, 221)}`,
  'Isla Hierro',
  `Orilla Agudeza|Ciudad Puntaneva|${R(216, 217)}`,
  `Lago Valor|Lago Agudeza|Columna Lanza|Columnas Lanza|Mundo Distorsión|Errante por Sinnoh|Fuente Despedida|Cueva Retorno|Ciudad Marina|${R(222)}`,
  `Calle Victoria|Liga Pokémon|${R(223)}`);
const TESELIA = z(
  `Pueblo Arcilla|Ciudad Gres|Solar de los Sueños|${R(1, 2)}`,
  `Cueva Manantial|Ciudad Esmalte|${R(3)}`,
  'Bosque Azulejo',
  `Zona Desierto|Castillo Ancestral|Bosque Perdidos|${R(4, 5, 16)}`,
  `Puente de Fayenza|Alm. Frigoríficos|Ciudad Fayenza|${R(6)}`,
  `Cueva Electrorroca|Torre de los Cielos|Cueva Loza|Estancia Orientación|${R(7)}`,
  `Monte Tuerca|Ciudad Teja|Laboratorio P+P|${R(17, 18)}`,
  `Torre Duodraco|Pantano Teja|Errante por Teselia|${R(8, 9)}`,
  `Calle Victoria|Cámara de Pruebas|Palacio de N|${R(10)}`);
const TESELIA2 = {...z(
  `Ciudad Engobe|Rancho Ocre|${R(19, 20)}`,
  'Ciudad Hormigón|Polígono Hormigón',
  'Ciudad Porcelana|Cloacas Porcelana',
  `Zona Desierto|Castillo Ancestral|Bosque Perdidos|${R(4, 16)}`,
  `Pasadizo Ancestral|Puente de Fayenza|Ciudad Fayenza|${R(5)}`,
  `Cueva Electrorroca|Cueva Loza|Estancia Orientación|Torre de los Cielos|${R(6, 7)}`,
  `Montaña Reversia|Villa Horroris|Pueblo Arenisca|Bahía Arenisca|Santuario Abundancia|Puente Villa|${R(9, 11, 12, 13, 14)}`,
  `Ciudad Marga|Gruta Marina|${R(21, 22)}`,
  `Boquete Gigante|Calle Victoria|${R(23)}`), 9: 'Laboratorio P+P|Bosque Azulejo|Monte Tuerca'};
const KALOS = z(
  `Pueblo Acuarela|Bosque de Novarte|${R(2, 3, 22)}`,
  `Ciudad Luminalia|Palacio Cénit|Gruta Tierraunida|Huerto de Bayas|Pueblo Petroglifo|Cueva Brillante|Ciudad Relieve|${R(4, 5, 6, 7, 8, 9)}`,
  `Cueva Reflejos|Ciudad Yantra|${R(10, 11)}`,
  `Torre Maestra|Bahía Azul|${R(12)}`,
  R(13),
  `Ciudad Romantis|${R(14)}`,
  `Hotel Desolación|Gruta Helada|${R(15, 16, 17)}`,
  `Cueva Desenlace|Pueblo Mosaico|Villa Pokémon|Guarida Team Flare|${R(18, 19, 20)}`,
  `Calle Victoria|${R(21)}`);
const ALOLA = {...z(
  `Pueblo Lilii|Ciudad Hauoli|Cueva Costera|Cementerio de Hauoli|Huerto de Bayas de Alola|Cueva Sotobosque|Jardines de Melemele|Gruta Unemar|Colina Dequilate|Bahía Kalae|Mar de Melemele|${R(1, 2, 3)}`,
  `Rancho Ohana|Pueblo Ohana|Colina Saltagua|Avenida Royale|Área Volcánica Wela|Túnel del Volcán|Dojo PKMN|Jungla Umbría|Túnel Diglett|Colina del Recuerdo|Afueras de Akala|Playa de Hanohano|Ciudad Konikoni|Ciudad Kantai|Playa de Kantai|Poké Resort|${R(4, 5, 6, 7, 8, 9)}`,
  `Ciudad Malíe|Parque de Malíe|Pico Hokulani|Malvalanova|Monte Rubor|Playa Menor|Playa de Ula-Ula|Aldea Tapu|Desierto de Haina|Jardines de Ula-Ula|${R(10, 11, 12, 13, 14, 15, 16, 17)}`,
  'Aldea Marina|Prado de Poni|Antiguo Paso de Poni|Arrecife de Poni|Isla Exeggutor|Cañón de Poni|Altar del Sol|Altar de la Luna|Ultraespacio|Ultraumbral, mundos salvajes|Ultrópolis',
  'Monte Lanakila'), 9: 'Lago Corosol|Lago Coroluna|Bosque de Poni|Llanura de Poni|Jardines de Poni|Costa de Poni|Pendiente de Poni|Gruta Desenlace|Castillo Team Rocket|Senda Mahalo'};
const GALAR = z(
  `Pueblo Yarda|Pueblo Par|Bosque Oniria|Ciudad Pistón|Mina de Galar|Pueblo Hoyuelo|Punto de Encuentro|Pradera Radiante|Arboleda Claroscuro|Antigua Atalaya|Lago Axew (este)|Lago Axew (oeste)|Ojo de Axew|Lago Milotic (sur)|Lago Milotic (norte)|Nidos del Área Silvestre|${R(1, 2, 3, 4)}`,
  `Pueblo Amura|${R(5)}`,
  'Mina de Galar n.º 2|Afueras de Pistón',
  `Ribera de Pistón|Valle Entrepuentes|Espejo del Gigante|Gorro del Gigante|Llanura Pétrea|Silla del Gigante|Cuenca Polvorienta|Cornisa de Artejo|Lago del Enfado|Ciudad Artejo|Pueblo Ladera|${R(6)}`,
  'Bosque Lumirinto|Pueblo Plié',
  `Pueblo Auriga|${R(7, 8)}`,
  `Pueblo Crampón|${R(9)}`,
  '',
  `Ciudad Puntera|Planta Eléctrica|${R(10)}`);
const PALDEA = z(
  'Pueblo Cahíz|Pueblo Pirotín|Academia|Gruta Caleta|Toda Paldea|Teraincursiones|Área 1 (Sur)|Área 2 (Sur)|Área 3 (Sur)',
  'Área 4 (Sur)|Área 5 (Sur)|Área 1 (Este)|Área 2 (Este)|Área 1 (Oeste)|Pueblo Altamía',
  'Mar Meridional de Paldea|Mar Occidental de Paldea',
  'Área 3 (Este)|Área 2 (Oeste)|Desierto Rostiz|Ciudad Cántara|Mar Oriental de Paldea',
  'Área 3 (Oeste)|Bosquejada',
  'Área 3 (Norte)|Alameda Socarrada',
  'Área 6 (Sur)|Área 1 (Norte)|Área 2 (Norte)|Lago Cazola|Sierra Napada|Mar Septentrional de Paldea|Gruta Vestura|Pueblo Hozkailu|Sima de Alforno',
  'foso de Paldea|Liga Pokémon',
  'Área Cero');
PALDEA[1] += '|Colina Manzanar|Lago Cristalino|Desfiladero del Cuerno|Carretera de Noroteo|Parque de los compatrones|Ribera Confluencia|Monte Ogro|Senda Jarana|Pradera Glicina|Campos Prístinos de Noroteo|Elíseo Baldío|Paso del Averno|centro cultural de Noroteo|Cueva Aguafría|Fauces del Ogro|Soto Sempiterno|Gruta del Pavor';
PALDEA[9] = 'Academia Arándano|Laberinto Lumbre|Gruta Electrorroca|Área Costera|Área Árida|Área Escarpada|Área Polar';
const LUMINALIA = z(
  'Distrito Azul|Distrito Verde|Distrito Rojo|Distrito Amarillo|Distrito Rosa|Zona salvaje 1|Zona salvaje 2|Zona salvaje 3|Zona salvaje 4',
  'Luminalia|Casa antigua|Zona salvaje 5|Zona salvaje 6|Zona salvaje 7|Zona salvaje 8',
  'Alcantarillas, acceso principal|Zona salvaje 9|Zona salvaje 10|Zona salvaje 11|Zona salvaje 12',
  'Alcantarillas, acceso del canal|Zona salvaje 13|Zona salvaje 14|Zona salvaje 15|Zona salvaje 16',
  'Laboratorios Lysson|Zona salvaje 17|Zona salvaje 18|Zona salvaje 19|Zona salvaje 20');
LUMINALIA[9] = 'Laboratorio Pokémon|Quastelar S. A.|Distrito Rojo: sector 1|Distrito Rojo: sector 2';

/** Etapa mínima según el método: [patrón, etapa]. */
const agua = (surf, vieja, buena, superc, mas = []) => [[/^Surf|^Pesca en casillas/, surf], [/^Caña Vieja/, vieja], [/^Caña Buena/, buena], [/^Supercaña/, superc], ...mas];
const K = agua(5, 2, 4, 4, [[/^Golpe Roca/, 7], [/^Bloquea/, 4]]), J = agua(4, 1, 3, 9, [[/^Golpe Cabeza/, 2], [/^Golpe Roca/, 3], [/^Regadera/, 3], [/^Huevo de regalo/, 0]]), H = agua(5, 1, 5, 6, [[/^Golpe Roca/, 3], [/^Buceo/, 7], [/^Horda|^Invisible/, 0]]);
const S = agua(4, 0, 2, 9), U = agua(6, 0, 0, 9), U2 = agua(5, 0, 0, 9), X = agua(3, 1, 3, 7, [[/^Golpe Roca/, 1]]), A = [[/^Surf|Supercaña|burbujas/, 1]];

const FOSILES = l => Object.fromEntries('omanyte kabuto aerodactyl lileep anorith cranidos shieldon tirtouga archen'.split(' ').map(s => [s, l]));
const juego = (u, niv, zonas, met = [], sp = {}) => ({u, niv, zonas, met, sp});
export const RITMO = {
  rojo: juego('m', [14, 21, 24, 29, 43, 43, 47, 50, 56], KANTO, K, {'mr-mime': 2}),
  'rojo-fuego': juego('m', [14, 21, 24, 29, 43, 43, 47, 50, 56], KANTO, K, {'mr-mime': 2}),
  'lets-go-pikachu': juego('m', [12, 19, 26, 34, 44, 44, 48, 50, 54], KANTO, [[/en el agua/, 5], [/^Bloquea/, 4], [/volando/, 9]]),
  oro: juego('m', [11, 16, 20, 25, 30, 35, 35, 40, 47], JOHTO, J, {eevee: 3, lapras: 4}),
  'oro-heartgold': juego('m', [13, 17, 20, 25, 31, 35, 35, 41, 47], JOHTO, J, {eevee: 3, lapras: 4}),
  rubi: juego('m', [15, 18, 24, 29, 31, 33, 42, 45, 54], HOENN, H, {lileep: 4, anorith: 4, latias: 9, latios: 9}),
  'rubi-omega': juego('m', [14, 16, 21, 28, 30, 35, 45, 46, 55], HOENN, H, {lileep: 4, anorith: 4, 'ho-oh': 7, lugia: 7}),
  diamante: juego('m', [14, 22, 30, 32, 36, 39, 42, 49, 60], SINNOH, S),
  platino: juego('m', [14, 22, 26, 32, 37, 41, 44, 50, 58], SINNOH, agua(5, 0, 2, 9)),
  'diamante-brillante': juego('m', [14, 22, 30, 32, 36, 39, 42, 49, 60], SINNOH, S),
  negro: juego('m', [14, 20, 23, 27, 31, 35, 39, 43, 51], TESELIA, U, {...FOSILES(2), tirtouga: 3, archen: 3, virizion: 6, cobalion: 6}),
  'negro-2': juego('m', [13, 18, 24, 30, 33, 39, 46, 51, 57], TESELIA2, U2, {volcarona: 5}),
  x: juego('m', [12, 25, 32, 34, 37, 42, 48, 59, 65], KALOS, X),
  sol: juego('i', [15, 27, 39, 48, 55], ALOLA, A),
  ultrasol: juego('i', [16, 28, 44, 54, 58], ALOLA, A, {zygarde: 9, necrozma: 9}),
  espada: juego('m', [20, 24, 27, 36, 38, 42, 46, 48, 57], GALAR, [[/(Visible en|por|Persigue en) el agua/, 6]]),
  arceus: juego('z', [20, 32, 38, 48, 62], z('Pradera Obsidiana|Todo Hisui', 'Pantanal Carmesí', 'Costa Cobalto', 'Ladera Corona', 'Tundra Alba|Lago Veraz (Pradera Obsidiana)|Lago Valor (Pantanal Carmesí)|Lago Agudeza (Tundra Alba)'), [[/^Distorsión/, 1]], {dialga: 4, palkia: 4, uxie: 9, mesprit: 9, azelf: 9, heatran: 9, regigigas: 9, giratina: 9, cresselia: 9, darkrai: 9, shaymin: 9, arceus: 9, tornadus: 9, thundurus: 9, landorus: 9, enamorus: 9}),
  escarlata: juego('m', [15, 17, 24, 30, 36, 42, 45, 48, 60], PALDEA, [[/^De 1|^De 2/, 0], [/^De 3/, 3], [/^De 4/, 6], [/^De [56]/, 9]]),
  za: juego('h', [18, 30, 42, 52, 64], LUMINALIA, [], {xerneas: 9, yveltal: 9, zygarde: 9}),
};
for (const [a, l] of Object.entries({rojo: ['azul', 'amarillo'], 'rojo-fuego': ['verde-hoja'], 'lets-go-pikachu': ['lets-go-eevee'], oro: ['plata', 'cristal'], 'oro-heartgold': ['plata-soulsilver'], rubi: ['zafiro', 'esmeralda'], 'rubi-omega': ['zafiro-alfa'], diamante: ['perla'], 'diamante-brillante': ['perla-reluciente'], negro: ['blanco'], 'negro-2': ['blanco-2'], x: ['y'], sol: ['luna'], ultrasol: ['ultraluna'], espada: ['escudo'], escarlata: ['purpura']})) for (const b of l) RITMO[b] = RITMO[a];
/** Lugia y Ho-Oh: el que no es de la portada pide un objeto que se da en Kanto. */
export const ALA = {oro: {lugia: 9}, plata: {'ho-oh': 9, lugia: 8}, cristal: {lugia: 9, 'ho-oh': 8}, 'oro-heartgold': {lugia: 9, 'ho-oh': 8}, 'plata-soulsilver': {'ho-oh': 9, lugia: 8}};
/** Nivel máximo que se puede capturar en Espada y Escudo con cada número de medallas. */
export const TOPE_GALAR = [20, 25, 30, 35, 40, 45, 50, 55, 100];

/** Sitios de objetos sin momento en la tabla: [juegos, lugar, cómo, etapa]. Lo que no esté aquí ni sea una zona conocida no cuenta como seguro. */
export const OBJETOS = [
  [/^cristal/, /^Ruinas Alfa/, /Aerodactyl/, 4],
  [/^arceus/, /^Villa Jubileo|^Distorsiones|^Montones de hojas|^Rocas con/, /./, 1], [/^arceus/, /^Todo Hisui/, /Ursaluna/, 1], [/^arceus/, /^Fuente de las Hadas/, /./, 3], [/^arceus/, /^Desfiladero Alud|^Montones de nieve/, /./, 4],
  [/^escarlata|^purpura/, /^Ciudad (Cántara|Leudal|Meseta)/, /tienda/, 3], [/^escarlata|^purpura/, /^Academia (Naranja|Uva)|^Pueblo Marinada|^Pokédex de (Paldea|Noroteo)/, /./, 3], [/^escarlata|^purpura/, /^Ciudad Leudal/, /suelo/, 2], [/^escarlata|^purpura/, /^Área Cero/, /./, 8], [/^escarlata|^purpura/, /^Pueblo Veta/, /./, 2], [/^escarlata|^purpura/, /^Pokédex de Arándano/, /./, 9],
  [/^za/, /^Avenida|^Bulevar/, /./, 1], [/^za/, /^Quasartico|^Misiones/, /./, 2], [/^za/, /^Construcciones/, /./, 3], [/^ultra/, /^Ultragenerador/, /./, 3],
];
/** Depende de la suerte, de otra persona o de juntar mucho dinero: solo cuenta si no hay otra manera antes del postgame. */
export const SUERTE = /al azar|Recogida|amigo|acompañante|tu madre|brillan|islas? de las cuevas/;

/** De cada grupo solo se puede tener uno por partida: [juegos, especies base, motivo, ¿se arregla criando?]. */
export const SOLO_UNO = [
  [['rojo', 'azul', 'rojo-fuego', 'verde-hoja'], 'bulbasaur charmander squirtle', 'el inicial'],
  [['oro', 'plata', 'cristal', 'oro-heartgold', 'plata-soulsilver'], 'chikorita cyndaquil totodile', 'el inicial'],
  [['rubi', 'zafiro', 'esmeralda', 'rubi-omega', 'zafiro-alfa'], 'treecko torchic mudkip', 'el inicial'],
  [['diamante', 'perla', 'platino', 'diamante-brillante', 'perla-reluciente'], 'turtwig chimchar piplup', 'el inicial'],
  [['negro', 'blanco', 'negro-2', 'blanco-2'], 'snivy tepig oshawott', 'el inicial'],
  [['x', 'y'], 'chespin fennekin froakie', 'el inicial'], [['x', 'y'], 'bulbasaur charmander squirtle', 'el que te da el profesor Ciprés'],
  [['sol', 'luna', 'ultrasol', 'ultraluna'], 'rowlet litten popplio', 'el inicial'], [['espada', 'escudo'], 'grookey scorbunny sobble', 'el inicial'], [['escarlata', 'purpura'], 'sprigatito fuecoco quaxly', 'el inicial'],
  [['rojo', 'azul', 'amarillo', 'rojo-fuego', 'verde-hoja'], 'omanyte kabuto', 'el fósil del Monte Moon'],
  [['rojo', 'azul', 'amarillo', 'rojo-fuego', 'verde-hoja'], 'hitmonlee hitmonchan', 'el premio del Dojo de Ciudad Azafrán'],
  [['rubi', 'zafiro', 'esmeralda'], 'lileep anorith', 'el fósil del desierto'], [['negro', 'blanco'], 'tirtouga archen', 'el fósil del Castillo Ancestral'],
  [['x', 'y'], 'tyrunt amaura', 'el fósil de la Cueva Brillante'],
];
/** Solo hay un ejemplar de esta especie: no se pueden tener dos evoluciones distintas suyas. */
export const UNICOS = [[['rojo', 'azul', 'amarillo', 'rojo-fuego', 'verde-hoja'], 'eevee']];
