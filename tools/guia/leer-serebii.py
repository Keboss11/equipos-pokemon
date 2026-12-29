"""Convierte los apartados «Locations» de Serebii (guardados en una carpeta) en serebii.json.
Cada entrada: especie -> parte -> lista de [prefijo, [sitios], texto]."""
import re, sys, json, glob, html, os
src, out = sys.argv[1], sys.argv[2]
CLASES = {'Brilliant Diamond':'bd','Shining Pearl':'sp','Legends: Arceus':'la','Scarlet':'s','Violet':'v','Legends: Z-A':'za','Legends: Z-A Mega Dimension':'zamd','Omega Ruby':'or','Alpha Sapphire':'as'}
limpia = lambda t: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', t)).replace('\xa0', ' ')).strip()
datos = {}
for f in glob.glob(src + '/*.html'):
    d, sp = re.match(r'(\w+)-(\d+)', os.path.basename(f)).groups()
    h = open(f, encoding='latin1').read(); dlc, quedan = '', 0
    for tr in re.findall(r'<tr>(.*?)</tr>', h, re.S):
        tds = re.findall(r'<td([^>]*)>(.*?)</td>', tr, re.S)
        if not tds: continue
        nombres = [limpia(x) for _, x in tds]
        if 'rowspan' in tds[0][0]: dlc, quedan = nombres[0], int(re.search(r'rowspan="?(\d)', tds[0][0]).group(1)); tds, nombres = tds[1:], nombres[1:]
        if not nombres: continue
        etiqueta = nombres[0]
        if etiqueta not in CLASES: 
            if quedan: quedan -= 1
            continue
        parte = CLASES[etiqueta]
        if quedan: quedan -= 1; parte = {'The Teal Mask':'ttm-','The Indigo Disk':'tid-'}.get(dlc, 'x-') + parte
        info = next((x for a, x in tds if 'fooinfo' in a), None)
        if info is None: continue
        filas = []
        for linea in re.split(r'<br\s*/?>', info):
            t = limpia(linea)
            if not t: continue
            pre = ''
            m = re.match(r'([^:]{3,40}): ?(.*)', t)
            if m: pre = m.group(1).strip()
            sitios = [limpia(x) for u, x in re.findall(r'<a href="([^"]+)"[^>]*>(.*?)</a>', linea, re.S) if 'pokearth' in u]
            sitios = [x for x in sitios if x and x != pre]
            filas.append([pre, sitios, t])
        if filas: datos.setdefault(sp, {}).setdefault(parte, []).extend(filas)
json.dump(datos, open(out, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
print(len(datos), 'especies')
