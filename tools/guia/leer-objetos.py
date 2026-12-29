"""Convierte las fichas de objetos de Serebii (CARPETA/*.html) en tools/guia/objetos.json:
objeto -> [[juegos], tipo ('loc' o 'tienda'), [líneas]]. Uso: python tools/guia/leer-objetos.py CARPETA"""
import re, html, glob, os, json, sys
lim = lambda t: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', t))).replace('\xa0', ' ').strip()
def tabla(h, i):
    o = []
    for tr in re.findall(r'<tr[^>]*>(.*?)(?=<tr|</table>|$)', h[i:h.find('</table>', i)], re.S):
        c = re.findall(r'<td([^>]*)>(.*?)</td>', tr, re.S)
        if len(c) > 1: o.append([[lim(x) for _, x in c[:-1]], [lim(x) for x in re.split(r'<br ?/?>', c[-1][1]) if lim(x)]])
    return o
sal = {}
for f in sorted(glob.glob(sys.argv[1] + '/*.html')):
    h = open(f, encoding='latin1').read(); i = h.find('>Locations<'); i = i if i >= 0 else h.find('Locations</'); j = h.find('Shopping Details')
    # Pokémon salvajes que lo llevan, por juego
    lleva = []
    for m in re.finditer(r'<b><u>([^<]+)</u></b>', h):
        k = {'Brilliant Diamond & Shining Pearl': 'bdsp', 'Sword / Shield': 'swsh', 'Sword & Shield': 'swsh', 'Scarlet / Violet': 'sv', 'Scarlet & Violet': 'sv', 'Legends: Arceus': 'la', 'Legends Arceus': 'la'}.get(lim(m[1]))
        if not k: continue
        fin = h.find('<b><u>', m.end()); t = h[m.end():fin if fin > 0 else m.end() + 60000]
        l = [[a, int(b)] for a, b in re.findall(r'<td class="cen"><a href="/pokedex[^"]*">([^<]+)</a></td>.*?Rarity:</b><br /><br />(\d+)%', t, re.S)]
        if l: lleva.append([[k], 'lleva', l])
    sal[os.path.basename(f)[:-5].replace('-', '')] = lleva + [[g, 'loc', l] for g, l in tabla(h, i)] + ([[g, 'tienda', l] for g, l in tabla(h, j)] if j > 0 else [])
json.dump(sal, open('tools/guia/objetos.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, separators=(',', ':'), sort_keys=True); print(len(sal), 'objetos')
