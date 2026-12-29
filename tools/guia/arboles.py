"""Genera guia/arboles.js: planos de cada zona con los árboles de Golpe Cabeza numerados.
Uso: python tools/guia/arboles.py CARPETA
CARPETA contiene pokegold/ y pokecrystal/ (clones de pret), hb.json (files/arc/headbutt.json de pokeheartgold) y
hg/ con land.narc (files/a/0/6/5), m0.bin y map_matrix_*.bin (mapmatrix), headers.h y maps.h."""
import json, re, struct, sys, os
from collections import OrderedDict
S = sys.argv[1]
esp = {}
for l in open(S + '/../csv/pokemon_species.csv', encoding='utf-8').read().splitlines()[1:]:
    c = l.split(','); esp[re.sub(r'[^A-Z0-9]', '', c[1].upper())] = int(c[0])
sp = lambda n: esp[re.sub(r'[^A-Z0-9]', '', n.replace('SPECIES_', '').upper())]
# Terreno: . suelo  # obstáculo  " hierba alta  ~ agua  v desnivel  D puerta  c árbol de Corte  T árbol
def rle(filas):
    s = ''.join(filas); out = ''
    for m in re.finditer(r'(.)\1*', s): n = len(m[0]); out += (str(n) if n > 1 else '') + m[1]
    return out
NOMBRE = {'NewBarkTown':'new-bark-town','VioletCity':'violet-city','AzaleaTown':'azalea-town','EcruteakCity':'ecruteak-city','MahoganyTown':'mahogany-town','LakeOfRage':'lake-of-rage','BlackthornCity':'blackthorn-city','IlexForest':'ilex-forest'}
def slug(n):
    m = re.match(r'Route(\d+)$', n)
    return 'r%s' % m[1] if m else NOMBRE.get(n, n)

def gsc(juego, gold):
    D = S + '/' + juego; leer = lambda f: open(D + '/' + f, encoding='utf-8').read()
    dims = {m[0]: (int(m[1]), int(m[2])) for m in re.findall(r'map_const (\w+),\s*(\d+),\s*(\d+)', leer('constants/map_constants.asm'))}
    tset = dict(re.findall(r'^\tmap (\w+), TILESET_(\w+)', leer('data/maps/maps.asm'), re.M))
    attr = {}; actual = None
    for l in leer('data/maps/attributes.asm').splitlines():
        m = re.match(r'\tmap_attributes (\w+), (\w+)', l)
        if m: actual = m[1]; attr[actual] = {'id': m[2], 'con': {}}
        m = re.match(r'\tconnection (\w+), (\w+), \w+, (-?\d+)', l)
        if m and actual: attr[actual]['con'][m[1]] = m[2]
    porId = {v['id']: k for k, v in attr.items()}
    # Bloque .blk de cada mapa (algunos comparten archivo)
    blk = {}; pend = []
    for l in leer('data/maps/blocks.asm').splitlines():
        m = re.match(r'(\w+)_Blocks:', l)
        if m: pend.append(m[1])
        m = re.search(r'INCBIN "([^"]+)"', l)
        if m:
            for p in pend: blk[p] = m[1]
            pend = []
    texto = leer('data/wild/treemons.asm')
    if gold is not None: texto = re.sub(r'IF DEF\(_GOLD\)(.*?)ELIF DEF\(_SILVER\)(.*?)ENDC', lambda m: m[1 if gold else 2], texto, flags=re.S)
    listas, etiquetas = {}, []
    for trozo in re.split(r'\n(?=TreeMonSet_\w+:)', texto)[1:]:
        n = re.match(r'TreeMonSet_(\w+):', trozo)[1]; etiquetas.append(n)
        tablas = re.split(r'db -1', trozo); t = [[(int(a), sp(b)) for a, b in re.findall(r'db\s+(\d+), (\w+),', x)] for x in tablas]; t = [x for x in t if x]
        if len(t) >= 2:
            for e in etiquetas: listas[e.upper()] = t[:2]
            etiquetas = []
        elif t: etiquetas = []
    junta = lambda t: [[e, p] for e, p in _suma(t).items()]
    zonas = []
    maps = re.search(r'TreeMonMaps:(.*?)db -1', leer('data/wild/treemon_maps.asm'), re.S)[1]
    for idm, st in re.findall(r'treemon_map (\w+),\s*TREEMON_SET_(\w+)', maps):
        # El juego ignora las listas CITY y UNUSED (GetTreeMons), aunque estén escritas
        if st in ('NONE', 'CITY', 'UNUSED') or st not in listas: continue
        n = porId[idm]; w, h = dims[idm]; b = open(D + '/' + blk[n], 'rb').read()
        col = [[x.strip() for x in l.split(',')] for l in re.findall(r'tilecoll ([^;\n]+)', leer('data/tilesets/%s_collision.asm' % tset[n].lower()))]
        def t(x, y): return col[b[(y // 2) * w + x // 2]][(y % 2) * 2 + x % 2]
        W, H = w * 2, h * 2; F = []; arb = []
        LIBRE = lambda c: not re.match(r'WALL|WATER|BUOY|WHIRL|HEADBUTT|CUT_TREE|UP_WALL|0', c)
        for y in range(H):
            f = ''
            for x in range(W):
                c = t(x, y)
                if c.startswith('HEADBUTT'):
                    # Solo cuentan los que se pueden tocar desde una casilla pisable del propio mapa
                    if any(0 <= x+i < W and 0 <= y+j < H and LIBRE(t(x+i, y+j)) for i, j in ((0,1),(0,-1),(1,0),(-1,0))):
                        X, Y = x + 4, y + 4; arb.append([x, y, (X * Y + X + Y) // 5 % 10])
                    f += 'T'
                else: f += '"' if 'GRASS' in c else '~' if re.match('WATER|BUOY|WHIRL', c) else 'v' if c.startswith('HOP') else 'D' if re.match('DOOR|CAVE|WARP|LADDER|STAIR', c) else 'c' if c.startswith('CUT') else '#' if re.match('WALL|UP_WALL|0', c) else '.'
            F.append(f)
        if arb: zonas.append({'z': slug(n), 'w': W, 'h': H, 't': rle(F), 'l': st, 'a': arb, 'c': {k[0]: slug(v) for k, v in attr[n]['con'].items()}})
    usadas = {z['l'] for z in zonas}
    return {'f': 2, 'zonas': zonas, 'listas': {k: [junta(x) for x in v] for k, v in listas.items() if k in usadas}}

def _suma(t):
    o = OrderedDict()
    for a, b in t: o[b] = o.get(b, 0) + a
    return o

def hgss(gold):
    t = json.load(open(S + '/hb.json'))['tables']; d = open(S + '/hg/land.narc', 'rb').read()
    n = struct.unpack_from('<I', d, 0x18)[0]; fat = [struct.unpack_from('<I', d, 0x1c + 8 * i)[0] for i in range(n)]
    p = 0x10 + struct.unpack_from('<I', d, 0x14)[0]; base = p + struct.unpack_from('<I', d, p + 4)[0] + 8
    def suelo(i):
        a = base + fat[i]; m, bg = struct.unpack_from('<HH', d, a + 16); o = a + 20 + bg; assert m == 0x1234; return d[o:o + 0x800]
    nombres = {int(b): a for a, b in re.findall(r'#define MAP_(\w+)\s+(\d+)', open(S + '/hg/maps.h').read())}
    cab = open(S + '/hg/headers.h').read(); PCT = [50, 15, 15, 10, 5, 5]
    zonas = []
    for i, x in enumerate(t):
        if not x.get('Trees') and not x.get('SecretTrees'): continue
        nom = nombres[i]; h = re.search(r'\[MAP_' + nom + r'\] = \{(.*?)\n\s*\},', cab, re.S)[1]; mid = re.search(r'matrixId = NARC_map_matrix_(\w+)_bin', h)[1]
        b = open(S + '/hg/' + ('m0.bin' if '0000' in mid else mid + '.bin'), 'rb').read(); W, H, hh, ha = b[0], b[1], b[2], b[3]; off = 5 + b[4]
        cel = W * H; hd = struct.unpack_from('<%dH' % cel, b, off) if hh else None; land = struct.unpack_from('<%dH' % cel, b, off + (cel * 2 if hh else 0) + (cel if ha else 0))
        mios = [k for k in range(cel) if (hd[k] == i if hh else land[k] != 0xffff)]
        todos = [c for g in x['Trees'] + x['SecretTrees'] for c in g]
        x0, x1 = min(k % W for k in mios), max(k % W for k in mios); y0, y1 = min(k // W for k in mios), max(k // W for k in mios)
        x0 = min([x0] + [c['x'] // 32 for c in todos]); x1 = max([x1] + [c['x'] // 32 for c in todos]); y0 = min([y0] + [c['y'] // 32 for c in todos]); y1 = max([y1] + [c['y'] // 32 for c in todos])
        w, hz = (x1 - x0 + 1) * 32, (y1 - y0 + 1) * 32; G = [['#'] * w for _ in range(hz)]
        for cy in range(y0, y1 + 1):
            for cx in range(x0, x1 + 1):
                k = cy * W + cx
                if land[k] == 0xffff or k not in mios: continue
                q = suelo(land[k])
                for y in range(32):
                    for xx in range(32):
                        a, c = q[(y * 32 + xx) * 2], q[(y * 32 + xx) * 2 + 1]
                        G[(cy - y0) * 32 + y][(cx - x0) * 32 + xx] = 'D' if a in (0x69, 0x62, 0x63, 0x64, 0x65, 0x6c, 0x6d, 0x6e, 0x6f) else 'v' if 0x38 <= a <= 0x3b else '#' if c & 0x80 else '~' if 0x10 <= a <= 0x15 else '"' if a in (2, 3) else '.'
        arb = [[[c['x'] - x0 * 32, c['y'] - y0 * 32] for c in g] for g in x['Trees']]; sec = [[[c['x'] - x0 * 32, c['y'] - y0 * 32] for c in g] for g in x['SecretTrees']]
        # Recorte: se quitan los bordes sin nada que ver
        util = [(xx, y) for y in range(hz) for xx in range(w) if G[y][xx] != '#'] + [tuple(c) for g in arb + sec for c in g]
        a0, a1, b0, b1 = max(0, min(u[0] for u in util) - 1), min(w, max(u[0] for u in util) + 2), max(0, min(u[1] for u in util) - 1), min(hz, max(u[1] for u in util) + 2)
        G = [''.join(f[a0:a1]) for f in G[b0:b1]]; mueve = lambda gs: [[[c[0] - a0, c[1] - b0] for c in g] for g in gs]
        nm = lambda e: sp(e['species'] if isinstance(e['species'], str) else e['species']['gold' if gold else 'silver'])
        lst = [[[e, p] for e, p in _suma([(PCT[j], nm(e)) for j, e in enumerate(x[k])]).items()] for k in ('CommonMons', 'RareMons', 'SecretMons')]
        zonas.append({'z': nom, 'w': a1 - a0, 'h': b1 - b0, 't': rle(G), 'a': mueve(arb), 's': mueve(sec), 'm': lst})
    return {'f': 4, 'zonas': zonas}

sal = {'oro': gsc('pokegold', True), 'plata': gsc('pokegold', False), 'cristal': gsc('pokecrystal', None), 'oro-heartgold': hgss(True), 'plata-soulsilver': hgss(False)}
NOM = {'new-bark-town':'Pueblo Primavera','violet-city':'Ciudad Malva','azalea-town':'Pueblo Azalea','ecruteak-city':'Ciudad Iris','mahogany-town':'Pueblo Caoba','lake-of-rage':'Lago de la Furia','blackthorn-city':'Ciudad Endrino','ilex-forest':'Encinar','CherrygroveCity':'Ciudad Cerezo','GoldenrodCity':'Ciudad Trigal','OlivineCity':'Ciudad Olivo','CianwoodCity':'Ciudad Orquídea','Route28':'Ruta 28','SilverCaveOutside':'Monte Plateado',
 'PALLET':'Pueblo Paleta','VIRIDIAN':'Ciudad Verde','PEWTER':'Ciudad Plateada','CERULEAN':'Ciudad Celeste','VERMILION':'Ciudad Carmín','CELADON':'Ciudad Azulona','FUCHSIA':'Ciudad Fucsia','NEW_BARK':'Pueblo Primavera','CHERRYGROVE':'Ciudad Cerezo','VIOLET':'Ciudad Malva','AZALEA':'Pueblo Azalea','ECRUTEAK':'Ciudad Iris','LAKE_OF_RAGE':'Lago de la Furia','MOUNT_SILVER':'Monte Plateado','NATIONAL_PARK':'Parque Nacional','ILEX_FOREST':'Encinar','VIRIDIAN_FOREST':'Bosque Verde','SAFARI_ZONE_GATE':'Entrada de la Zona Safari','ROUTE_2_EAST':'Ruta 2 (este)','ROUTE_16_EAST':'Ruta 16 (este)','MOUNT_SILVER_CAVE_LOWER_MOUNTAINSIDE':'Monte Plateado (ladera)'}
def es(n):
    m = re.match(r'(?:r|ROUTE_)(\d+)$', n)
    if m: return 'Ruta ' + m[1]
    return NOM[n]
POST = {'PALLET','VIRIDIAN','PEWTER','CERULEAN','VERMILION','CELADON','FUCHSIA','MOUNT_SILVER','VIRIDIAN_FOREST','MOUNT_SILVER_CAVE_LOWER_MOUNTAINSIDE','ROUTE_2_EAST','ROUTE_16_EAST','ROUTE_28'}
for j in sal.values():
    for z in j['zonas']:
        m = re.match(r'ROUTE_(\d+)$', z['z'])
        if z['z'] in POST or (m and int(m[1]) < 26): z['p'] = 1
        z['z'] = es(z['z'])
        if 'c' in z: z['c'] = {k: es(v) for k, v in z['c'].items()}
with open(sys.argv[2], 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Generado por tools/guia/arboles.py con los mapas y las reglas del propio juego\nwindow.ARBOLES=' + json.dumps(sal, ensure_ascii=False, separators=(',', ':')) + ';\n')
for k, v in sal.items(): print(k, len(v['zonas']), 'zonas', sum(len(z['a']) for z in v['zonas']), 'arboles')
