// Añade a cada guia/<juego>.js en qué momento de la aventura se puede tener cada Pokémon.
// Uso: node tools/generar-ritmo.mjs, siempre después de generar-guia.mjs.
// En cada ficha, c: [etapa, vía, dato]. Vía 0: capturarlo (dato: fila de «r»); 1: evolucionarlo (dato: 1 si pide más nivel del que
// se suele tener en la Liga); 2: criarlo. Si hace falta un objeto, siguen su nombre, la fila de donde sale (o el Pokémon que lo
// lleva, en negativo), si es seguro (0), depende de la suerte (1) o está en un DLC (2) y, si la hay, la fila de otra forma más temprana pero poco segura. En el juego, h: {u: unidad, n: niveles, s: grupos de los que solo se puede tener uno}.
import fs from 'node:fs';
import {RITMO, SOLO_UNO, UNICOS, TOPE_GALAR, ALA, OBJETOS, SUERTE} from './guia/ritmo.mjs';
globalThis.window = {};
const leer = f => (0, eval)(fs.readFileSync(f, 'utf8'));
leer('datos.js'); const {games, mons} = window.DATOS; for (const g of games) leer(`guia/${g.k}.js`);
// Nombres en inglés de las especies que se citan en ritmo.mjs, por número
const SP = {bulbasaur: 1, charmander: 4, squirtle: 7, hitmonlee: 106, hitmonchan: 107, 'mr-mime': 122, lapras: 131, eevee: 133, omanyte: 138, kabuto: 140, aerodactyl: 142, chikorita: 152, cyndaquil: 155, totodile: 158, lugia: 249, 'ho-oh': 250, treecko: 252, torchic: 255, mudkip: 258, lileep: 345, latias: 380, latios: 381, anorith: 347, turtwig: 387, chimchar: 390, piplup: 393, cranidos: 408, shieldon: 410, snivy: 495, tepig: 498, oshawott: 501, tirtouga: 564, archen: 566, volcarona: 637, uxie: 480, mesprit: 481, azelf: 482, dialga: 483, palkia: 484, heatran: 485, regigigas: 486, giratina: 487, cresselia: 488, darkrai: 491, shaymin: 492, arceus: 493, tornadus: 641, thundurus: 642, landorus: 645, enamorus: 905, xerneas: 716, yveltal: 717, cobalion: 638, virizion: 640, chespin: 650, fennekin: 653, froakie: 656, tyrunt: 696, amaura: 698, zygarde: 718, rowlet: 722, litten: 725, popplio: 728, necrozma: 800, grookey: 810, scorbunny: 813, sobble: 816, sprigatito: 906, fuecoco: 909, quaxly: 912};
const num = s => SP[s] || (() => { throw Error('Especie: ' + s); })();
const faltan = [], POST = 9;

for (const g of games) {
  const G = window.GUIA[g.k], T = G.t, J = RITMO[g.k]; if (!J) throw Error(g.k);
  const zona = {}; for (const [e, l] of Object.entries(J.zonas)) for (const n of l.split('|').filter(Boolean)) zona[n] = +e;
  const ult = J.niv.length - 1, porNivel = n => { const i = J.niv.findIndex(x => x >= n); return i < 0 ? ult : i; };
  const fijas = Object.fromEntries(Object.entries({...J.sp, ...ALA[g.k]}).map(([s, e]) => [num(s), e])), galar = /^espada|^escudo/.test(g.k);
  const deZona = n => { n = n.replace(/\s/g, ' '); if (n in zona) return zona[n]; const m = n.match(/\(([^()]+)\)$/); if (m && m[1] in zona) return zona[m[1]]; const x = n.replace(/^Distorsión en /, ''); return zona[x]; };
  // En los remakes de Sinnoh la fuente no dice el método: se mira el de Diamante y Perla.
  const viejo = /^(diamante|perla)-/.test(g.k) ? ['diamante', 'perla', 'platino'].map(k => window.GUIA[k]) : null;
  const metodo = (m, zn, id) => {
    if (viejo && m === 'En estado salvaje') { const l = viejo.flatMap(V => (V.p[id]?.r || []).filter(r => V.t[r[0]] === zn).map(r => r[6] ? POST : metodo(V.t[r[1]]))); return l.length ? Math.min(...l) : mons[id].t.includes(11) ? metodo('Surf') : 0; }
    return J.met.find(([r]) => r.test(m))?.[1] ?? 0;
  };
  const fila = (r, id) => {
    if (r[6]) return POST; const n = T[r[0]], m = T[r[1]], c = r[5] >= 0 ? T[r[5]] : '';
    if (/disco índigo/.test(c)) return POST;
    if (mons[id].s in fijas && (/^arceus|^za/.test(g.k) || /egalo|nico|Intercambio|rrante/.test(m))) return fijas[mons[id].s];
    if (galar && /Incursión|Aventuras/.test(m)) return r[3] <= 30 ? 0 : r[3] <= 40 ? 3 : r[3] <= 50 ? 6 : 8;
    const tope = galar && !/egalo|único|Intercambio/.test(m) ? TOPE_GALAR.findIndex(x => x >= r[3]) : 0;
    if (galar && /DLC/.test(c)) return Math.max(porNivel(r[3]), tope);
    const z = deZona(n); if (z === undefined) { faltan.push(`${g.k}: ${n}`); return 0; }
    // Hay sitios con una parte a la que se llega mucho después: la delata el nivel de sus Pokémon.
    const lejos = !/egalo|nico|Intercambio|rrante/.test(m) && z < POST && r[3] > J.niv[z] + 6 ? porNivel(r[3] - 6) : 0;
    return Math.max(z, metodo(m, n, id), tope, lejos);
  };
  const cuando = q => { if (typeof q === 'number') return q; let m; if (m = q.match(/^Tras la (\d)\.ª isla/)) return +m[1]; if (m = q.match(/^(\d)\.ª isla/)) return m[1] - 1; return null; };
  const M = {};
  const objeto = n => { const o = G.o[n]; if (!o) return 0; 
    const l = o[0].map((r, i) => { const [z, c, q] = r, e = cuando(q) ?? OBJETOS.find(([k, a, b]) => k.test(g.k) && a.test(z) && b.test(c))?.[3] ?? deZona(z) ?? null;
      const dlc = /DLC/.test(q), sue = SUERTE.test(c) && z !== 'Subsuelo'; return {e: e ?? 0, i, s: e === null || dlc || sue, dlc, sue}; });
    for (const [h, pct] of o[1]) l.push({e: M[h]?.[0] ?? POST, i: -h, s: pct < 5, sue: true});
    if (!l.length) return null;
    const min = a => a.reduce((m, x) => !m || x.e < m.e ? x : m, null), seguro = min(l.filter(x => !x.s && x.e < POST)), azar = min(l.filter(x => x.s && !x.dlc && x.e < POST)) || min(l.filter(x => x.dlc && x.e < POST)), pronto = min(l.filter(x => x.s && x.sue && !x.dlc && x.e < POST));
    // Sin momento conocido no se puede prometer que llegue pronto: se cuenta a mitad de la aventura.
    const x = seguro || (azar ? {...azar, e: Math.max(azar.e, Math.ceil(ult / 2))} : min(l));
    return {e: x.e, d: [n, x.i, x === seguro || x.e === POST ? 0 : x.dlc ? 2 : 1, ...(seguro && pronto && pronto.e < seguro.e ? [pronto.i] : [])]}; };
  const pon = (id, v) => { const a = M[id]; if (!a || v[0] < a[0]) { M[id] = v; return true; } return false; };
  // Primero sin el DLC; lo del DLC solo cuenta para lo que no se consigue antes de otra forma.
  const dlc = r => r[5] >= 0 && /DLC|máscara turquesa|disco índigo/.test(T[r[5]]);
  for (const conDlc of [false, true]) {
  for (const id in G.p) { delete G.p[id].c; if (!conDlc || (M[id]?.[0] ?? POST) === POST) (G.p[id].r || []).forEach((r, i) => dlc(r) === conDlc && pon(id, [fila(r, id), 0, i])); }
  for (let cambia = true; cambia;) { cambia = false; for (const id in G.p) {
    const f = G.p[id], pre = f.e && f.e[0];
    if (pre && M[pre] && !f.i) {
      const t = f.e[1], formas = t.split(', o '), niv = +(t.match(/nivel (\d+)/)?.[1] || 0), lugar = formas.length === 1 && t.match(/^Subiendo un nivel en ([^,]+)/)?.[1];
      let e = M[pre][0], fuera = 0, ob = [];
      if (e < POST) {
        if (niv) { e = Math.max(e, porNivel(niv)); fuera = +(niv > J.niv[ult]); }
        if (lugar) e = Math.max(e, deZona(lugar) ?? 0);
        if (f.e[3]?.length && formas.length === 1) for (const n of f.e[3]) { const x = objeto(n); if (!x) continue; if (!ob.length || x.e > e) ob = x.d; e = Math.max(e, x.e); }
      }
      if (pon(id, ob.length ? [e, 1, fuera, ...ob] : fuera ? [e, 1, 1] : [e, 1])) cambia = true;
    }
    if (f.h && M[f.h[0]] && pon(id, [M[f.h[0]][0], 2])) cambia = true;
  } }
  }
  const nuevos = [];
  for (const id in G.p) {
    const f = G.p[id]; if (!M[id]) continue;
    // Lo que la guía ya da por postgame manda sobre este cálculo, y al revés.
    if (f.p) M[id][0] = POST; else if (M[id][0] === POST) { f.p = 1; nuevos.push(mons[id].n); }
    f.c = M[id];
  }
  const s = SOLO_UNO.filter(([js]) => js.includes(g.k)).map(([, l, t]) => [l.split(' ').map(num), t]);
  const u = UNICOS.filter(([js]) => js.includes(g.k)).map(([, x]) => num(x));
  G.h = {u: J.u, n: J.niv, s, ...(u.length ? {x: u} : {})};
  fs.writeFileSync(`guia/${g.k}.js`, `// Generado por tools/generar-guia.mjs y tools/generar-ritmo.mjs\n(window.GUIA=window.GUIA||{})[${JSON.stringify(g.k)}]=${JSON.stringify(G)};\n`);
  const cta = {}; for (const id in G.p) { const e = G.p[id].c?.[0] ?? '?'; cta[e] = (cta[e] || 0) + 1; } console.log(g.k.padEnd(20), JSON.stringify(cta), nuevos.length ? 'nuevos en postgame: ' + nuevos.join(' ') : '');
}
if (faltan.length) console.log('ZONAS SIN ETAPA\n' + [...new Set(faltan)].join('\n'));
