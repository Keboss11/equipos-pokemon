// Genera guia/<juego>.js: dónde y cómo se consigue cada Pokémon en cada juego.
// Uso: node tools/generar-guia.mjs [carpeta de caché]
// Fuentes: PokéAPI (encuentros y evoluciones), Serebii (tools/guia/serebii.json, para los juegos que PokéAPI no cubre)
// y PKHeX (nombres oficiales de los lugares en español).
import fs from 'node:fs';
import * as X from './guia/textos.mjs';
import {JUEGO, NOTAS, EVOLUCIONES} from './guia/trucos.mjs';
import * as O from './guia/objetos.mjs';
const CACHE = process.argv[2] || '.cache-guia';
fs.mkdirSync(CACHE + '/csv', {recursive: true}); fs.mkdirSync(CACHE + '/px', {recursive: true});
const bajar = async (ruta, url) => { if (!fs.existsSync(ruta)) { const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status); fs.writeFileSync(ruta, await r.text()); } return fs.readFileSync(ruta, 'utf8'); };
const csv = async f => { const t = (await bajar(`${CACHE}/csv/${f}.csv`, `https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/${f}.csv`)).trim().split(/\r?\n/); const h = t[0].split(','); return t.slice(1).map(l => { const v = l.split(','); return Object.fromEntries(h.map((k, i) => [k, v[i]])); }); };
const [enc, slots, meths, cvals, cmap, areas, locs, locNames, evos, trigs, items, itemNames, moves, moveNames, pokemon, species, spNames, forms, llevan] = await Promise.all(
  ['encounters','encounter_slots','encounter_methods','encounter_condition_values','encounter_condition_value_map','location_areas','locations','location_names','pokemon_evolution','evolution_triggers','items','item_names','moves','move_names','pokemon','pokemon_species','pokemon_species_names','pokemon_forms','pokemon_items'].map(csv));
globalThis.window = {}; await import('../datos.js?' + Date.now());
const {games, mons} = window.DATOS;
const avisos = new Set(), avisa = t => avisos.add(t);

// ---------- Índices ----------
const idx = (rows, k = 'id') => Object.fromEntries(rows.map(r => [r[k], r]));
const SP = idx(species), PK = idx(pokemon), SL = idx(slots), ME = idx(meths), CV = idx(cvals), AR = idx(areas), LO = idx(locs), TR = idx(trigs), IT = idx(items);
const spId = Object.fromEntries(species.map(s => [s.identifier, +s.id]));
const enES = (rows, id) => { const o = {}; for (const r of rows) { const l = r.local_language_id; if (l === '7') o[r[id]] = r.name; else if (l === '9') o[r[id]] ??= r.name; } return o; };
const itemES = enES(itemNames, 'item_id'), moveES = enES(moveNames, 'move_id'), spES = enES(spNames, 'pokemon_species_id');
const itemBy = Object.fromEntries(items.map(i => [i.identifier, i.id])), moveBy = Object.fromEntries(moves.map(i => [i.identifier, i.id]));
const formPk = Object.fromEntries(forms.map(f => [f.id, +f.pokemon_id]));
const cond = {}; for (const m of cmap) (cond[m.encounter_id] ??= []).push(CV[m.encounter_condition_value_id].identifier);

// ---------- Nombres de lugares ----------
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^(kanto|johto|sinnoh|unova|kalos|galar|hoenn|alola) /, '').replace(/[^a-z0-9]+/g, ' ').replace(/\bmount\b/g, 'mt').replace(/\bthe\b/g, '').replace(/ +/g, ' ').trim();
const PXF = {gsc:'gen2',rsefrlg:'gen3',hgss:'gen4',bw2:'gen5',xy:'gen6',gg:'gen7',sm:'gen7',swsh:'gen8',la:'gen8a',bdsp:'gen8b',sv:'gen9',za:'gen9a'};
const px = {};
await Promise.all(Object.entries(PXF).map(async ([k, g]) => {
  const [e, s] = await Promise.all(['en', 'es'].map(l => bajar(`${CACHE}/px/text_${k}_00000_${l}.txt`, `https://raw.githubusercontent.com/kwsch/PKHeX/master/PKHeX.Core/Resources/text/locations/${g}/text_${k}_00000_${l}.txt`)));
  const es = s.split(/\r?\n/); e.split(/\r?\n/).forEach((x, i) => { if (x.trim() && es[i]) (px[norm(x)] ??= {})[k] ??= es[i]; });
}));
const PREFIERE = {1:['gg','hgss','rsefrlg'],2:['hgss','gsc'],3:['rsefrlg'],4:['hgss','bdsp'],5:['bw2'],6:['xy'],7:['sm'],8:['swsh'],9:['sv']};
const pxES = (en, orden = []) => { const h = px[norm(en)]; if (!h) return null; for (const k of orden) if (h[k]) return h[k]; return Object.values(h)[0]; };
const locEN = {}, locESp = {}; for (const r of locNames) { if (r.local_language_id === '9') locEN[r.location_id] = r.name; if (r.local_language_id === '7') locESp[r.location_id] = r.name; }
const EXTRA = {'lost-tower':'Torre Perdida','hoenn-altering-cave':'Cueva Cambiante','kanto-altering-cave':'Cueva Cambiante','viapos-chamber':'Cámara Viapos','nature-sanctuary':'Reserva Natural','rocky-mountain-room':'Ruinas Subterráneas, sala de roca','glacier-room':'Ruinas Subterráneas, sala de hielo','iron-room':'Ruinas Subterráneas, sala de acero','birth-island':'Isla Origen','navel-rock':'Roca Ombligo','mossdeep-space-center':'Centro Espacial de Algaria','hoenn-pokecenter':'Centro Pokémon','kanto-pokecenter':'Centro Pokémon','sinnoh-pokemart':'Tienda Pokémon','johto-pokemart':'Tienda Pokémon','kanto-underground-path':'Vía Subterránea','isle-of-armor-caves':'Cuevas de la Isla de la Armadura', ...X.LUGARES};
const locCache = {};
const lugar = slug => locCache[slug] ??= (() => {
  const l = locs.find(x => x.identifier === slug); if (!l) throw Error('Lugar desconocido: ' + slug);
  if (EXTRA[slug]) return EXTRA[slug];
  const ruta = slug.match(/route-(\d+)$/); if (ruta) return 'Ruta ' + ruta[1];
  const r = locESp[l.id] || pxES(locEN[l.id] || slug.replace(/-/g, ' '), PREFIERE[l.region_id]) || pxES(slug.replace(/-/g, ' '), PREFIERE[l.region_id]);
  if (!r) { avisa('sin traducir: ' + slug); return locEN[l.id] || slug; }
  return r.replace(/\s*\[.*?\]/g, '').trim();
})();
const texto = t => t.replace(/@(\w)\(([^)]+)\)/g, (_, k, v) => {
  if (k === 'l') return lugar(v);
  const r = k === 'o' ? itemES[itemBy[v]] : k === 'm' ? moveES[moveBy[v]] : pxES(v);
  if (!r) throw Error(`Sin nombre: @${k}(${v})`); return r;
});

// ---------- Versiones ----------
const VERS = {rojo:[1],azul:[2],amarillo:[3],oro:[4],plata:[5],cristal:[6],rubi:[7],zafiro:[8],esmeralda:[9],'rojo-fuego':[10],'verde-hoja':[11],diamante:[12],perla:[13],platino:[14],'oro-heartgold':[15],'plata-soulsilver':[16],negro:[17],blanco:[18],'negro-2':[21],'blanco-2':[22],x:[23],y:[24],'rubi-omega':[25],'zafiro-alfa':[26],sol:[27],luna:[28],ultrasol:[29],ultraluna:[30],'lets-go-pikachu':[31],'lets-go-eevee':[32],espada:[33,35,36],escudo:[34,50,51]};
const VG = {rojo:1,azul:1,amarillo:2,oro:3,plata:3,cristal:4,rubi:5,zafiro:5,esmeralda:6,'rojo-fuego':7,'verde-hoja':7,diamante:8,perla:8,platino:9,'oro-heartgold':10,'plata-soulsilver':10,negro:11,blanco:11,'negro-2':14,'blanco-2':14,x:15,y:15,'rubi-omega':16,'zafiro-alfa':16,sol:17,luna:17,ultrasol:18,ultraluna:18,'lets-go-pikachu':19,'lets-go-eevee':19,espada:22,escudo:22,'diamante-brillante':23,'perla-reluciente':23,arceus:24,escarlata:27,purpura:27,za:31};
const VGGEN = v => v <= 2 ? 1 : v <= 4 ? 2 : v <= 7 || v === 12 || v === 13 ? 3 : v <= 10 ? 4 : v === 11 || v === 14 ? 5 : v <= 16 ? 6 : v <= 19 ? 7 : v <= 24 ? 8 : 9;
/** Juegos en los que existe cada piedra o campo especial. */
const LUGAR_EVO = {8:[8,9,23],11:[11,14],15:[15],16:[16],17:[17,18],23:[23]};

// ---------- Evoluciones ----------
const HORA = {day:'de día', night:'de noche', dusk:'al atardecer', 'full-moon':'con luna llena'};
const ETIQUETA = {cambio:'Intercambio', objeto:'Objeto', amistad:'Amistad', movimiento:'Movimiento', lugar:'Lugar especial', hora:'Hora', especial:'Condición especial', azar:'Azar'};
function filaEvo(e, za) {
  const t = TR[e.evolution_trigger_id].identifier, tags = new Set, p = [];
  const pide = new Set, obj = i => (tags.add('objeto'), pide.add(IT[i].identifier), itemES[i]);
  if (t === 'trade') { tags.add('cambio'); p.push('Por intercambio' + (e.held_item_id ? ` llevando ${obj(e.held_item_id)}` : '')); }
  else if (t === 'use-item') p.push(`Usando ${obj(e.trigger_item_id)}`);
  else {
    if (e.minimum_happiness) { tags.add('amistad'); p.push('Subiendo un nivel con mucha amistad'); }
    else if (e.minimum_affection) { tags.add('amistad'); p.push('Subiendo un nivel con cariño alto'); }
    else if (e.minimum_level) p.push('Al nivel ' + e.minimum_level);
    else p.push('Subiendo un nivel');
    if (e.held_item_id) p.push(`llevando ${obj(e.held_item_id)}`);
  }
  if (e.known_move_id) { tags.add('movimiento'); p.push(`sabiendo ${moveES[e.known_move_id]}`); }
  if (e.known_move_type_id === '18') { tags.add('movimiento'); p.push('sabiendo un movimiento de tipo Hada'); }
  if (e.location_id) { tags.add('lugar'); p.push(`en ${lugar(LO[e.location_id].identifier)}` + (e.near_special_rock === '1' ? ', junto a la roca especial' : '')); }
  if (e.time_of_day) { tags.add('hora'); p.push(HORA[e.time_of_day] || ''); }
  if (e.gender_id) p.push(e.gender_id === '1' ? '(solo hembras)' : '(solo machos)');
  if (e.needs_overworld_rain === '1') { tags.add('especial'); p.push('con lluvia'); }
  return {t: p.filter(Boolean).join(' '), g: [...tags], o: [...pide]};
}
const evoDe = {}; for (const e of evos) (evoDe[e.evolved_species_id] ??= []).push(e);
function evolucion(sprite, g) {
  const sp = mons[sprite].s, vg = VG[g.k], gen = g.g;
  const mano = EVOLUCIONES.find(([j, s]) => j && j.includes(g.k) && s === SP[sp].identifier) || EVOLUCIONES.find(([j, s]) => !j && s === SP[sp].identifier);
  let filas = (evoDe[sp] || []).filter(e => VGGEN(+e.version_group_id) <= gen && +e.version_group_id <= vg);
  if (mano && filas.length) return {t: texto(mano[2]), g: mano[3], o: [...mano[2].matchAll(/@o\(([^)]+)\)/g)].map(m => m[1])};
  const conForma = filas.filter(e => e.evolved_pokemon_form_id && formPk[e.evolved_pokemon_form_id] === sprite);
  filas = conForma.length ? conForma : filas.filter(e => !e.evolved_pokemon_form_id || (formPk[e.evolved_pokemon_form_id] ?? 0) < 10000 && sprite < 10000);
  if (!filas.length) return null;
  const propios = {23: v => v === 23, 24: v => v === 24 || v === 31, 30: v => v === 31, 31: v => v === 31};
  const validas = filas.filter(e => { const v = +e.version_group_id; if (vg === 23 && e.trigger_item_id && IT[e.trigger_item_id].identifier === 'ice-stone') return false; // está programada, pero no se consigue
    return !propios[v] || propios[v](vg); });
  const enSitio = validas.filter(e => e.location_id && (LUGAR_EVO[e.version_group_id] || []).includes(vg));
  let resto = validas.filter(e => !e.location_id);
  if (resto.length) {
    // Solo la regla más reciente; en Arceus y Z-A, y en los remakes, las suyas propias van además.
    const deJuego = resto.filter(e => +e.version_group_id === vg || (vg === 31 && [30, 31].includes(+e.version_group_id)));
    let clasicas = resto.filter(e => !propios[e.version_group_id]); if (!clasicas.length && !deJuego.length) clasicas = resto;
    const ult = Math.max(...clasicas.map(e => +e.version_group_id));
    const base = clasicas.filter(e => +e.version_group_id === ult);
    resto = vg === 24 && deJuego.length ? deJuego : [...base, ...deJuego.filter(e => !base.includes(e))];
  }
  const usa = [...enSitio, ...resto];
  if (!usa.length) return validas.length || filas.some(e => e.location_id) ? {t: 'En este juego no hay forma de evolucionarlo: hay que hacerlo en otro y traerlo', g: ['fuera'], o: []} : filas.length ? filaEvo(filas[0]) : null;
  const vistas = new Map(); for (const e of usa) { const f = filaEvo(e); if (!vistas.has(f.t)) vistas.set(f.t, f); }
  const v = [...vistas.values()];
  return {t: v.map((f, i) => i ? f.t[0].toLowerCase() + f.t.slice(1) : f.t).join(', o '), g: [...new Set(v.flatMap(f => f.g))], o: [...new Set(v.flatMap(f => f.o))]};
}

// ---------- Encuentros ----------
const dimDe = {}; for (const [d, o] of Object.entries(X.DIMENSIONES)) for (const v in o) dimDe[v] = d;
const NFICHAS = /^coins-(\d+)$/, CAMBIO = /^trade-(.+)$/, BLOQUES = /^johto-safari-blocks-(\w+)-min-(\d+)$/, DUGTRIO = /^alolan-diglett-found-(\d+)$/, MARISMA = /^great-marsh-daily-slot-/, ESTRELLAS = /^max-den-rating-(\d)-star$/, BAYAS = /^berry-tree-type-/;
const BLOQ = {plains:'de pradera', forest:'de bosque', peak:'de roca', water:'de agua'};
function condTexto(c) {
  if (c in X.CONDICIONES) return X.CONDICIONES[c];
  let m;
  if (m = c.match(NFICHAS)) return `por ${m[1]} fichas`;
  if (m = c.match(BLOQUES)) return `colocando ${m[2]} objetos ${BLOQ[m[1]]} (cuentan más con los días)`;
  if (m = c.match(DUGTRIO)) return `tras encontrar ${m[1]} Diglett de Alola`;
  if (MARISMA.test(c)) return 'cambia cada día';
  if (ESTRELLAS.test(c) || BAYAS.test(c)) return '';
  if (m = c.match(CAMBIO)) { if (m[1] === 'any-pokemon') return 'a cambio de cualquiera'; const s = m[1].replace(/-galar$/, ''); if (spId[s]) return 'a cambio de ' + m[1].split(/-or-/).map(x => spES[spId[x.replace(/-galar$/, '')]] || x).join(' o ') + (/-galar$/.test(m[1]) ? ' de Galar' : ''); if (/-or-/.test(m[1])) return 'a cambio de ' + m[1].split('-or-').map(x => spES[spId[x]]).join(' o '); }
  avisa('condición: ' + c); return '';
}
const ORDEN_DIM = d => Object.keys(X.DIMENSIONES[d]);
const REGION = {alola:'de Alola', galar:'de Galar', hisui:'de Hisui', paldea:'de Paldea'};
const formaDe = i => { const m = PK[i].identifier.match(/-(alola|galar|hisui|paldea)/); return m ? REGION[m[1]] : ''; };

const DLCV = {35:'DLC La isla de la armadura',50:'DLC La isla de la armadura',36:'DLC Las nieves de la corona',51:'DLC Las nieves de la corona'};
/** Aquí la fuente pone 100 cuando no conoce la probabilidad. */
const SIN_PCT = new Set(['max-raid','wanderer','wanderer-water','dynamax-adventure']);
/** Hay zonas cuyos encuentros suman más del 100 % (repetidos, o varias hierbas juntas en una): se reparten para que sumen 100. */
const totales = {}, sinHora = e => (cond[e.id] || []).filter(c => !X.CONDICION_NULA.has(c) && dimDe[c] !== 'hora' && dimDe[c] !== 'estacion').sort().join('+');
const claveT = e => [e.version_id, e.location_area_id, SL[e.encounter_slot_id].encounter_method_id, sinHora(e)].join('|');
for (const e of enc) { const t = totales[claveT(e)] ??= {fijo: 0, por: {}}, r = +SL[e.encounter_slot_id].rarity || 0, h = (cond[e.id] || []).filter(c => ['hora', 'estacion'].includes(dimDe[c])); if (h.length) for (const x of h) t.por[x] = (t.por[x] || 0) + r; else t.fijo += r; }
const factor = e => { if (/friend-safari|backlot/.test(sinHora(e))) return 1; const t = totales[claveT(e)], T = t.fijo + Math.max(0, ...Object.values(t.por)); return T > 102 ? 100 / T : 1; };
/** Juegos en los que la Supercaña no se consigue hasta pasarse la Liga. */
const SUPER_POST = /^(oro|plata|cristal|diamante$|perla$|platino|negro|blanco)/;
const TIPOS_AGUA = new Set(Object.values(mons).filter(m => m.t.includes(11)).map(m => m.s).concat(['dhelmise', 'dratini', 'dragonair'].map(x => spId[x])));
function encuentros(g) {
  // clave: especie → área|método|condiciones fijas → { dim: valor } → suma
  const por = {};
  for (const v of VERS[g.k]) for (const e of porVersion[v] || []) {
    const s = SL[e.encounter_slot_id], metF = ME[s.encounter_method_id].identifier;
    // En Alola la fuente llama «burbujas» también a los arbustos, la arena y las sombras que se mueven.
    const seco = /bubbling/.test(metF) && /^(sol|luna|ultra)/.test(g.k) && !TIPOS_AGUA.has(+PK[e.pokemon_id].species_id), met = seco ? metF.replace('bubbling-spots', 'emboscada').replace('bubbling-spot', 'emboscada') : metF; if (X.METODOS_FUERA.has(met)) continue;
    if (!X.METODOS[met]) { avisa('método: ' + met); continue; }
    // Tienen lista de Pokémon, pero en el mapa no hay ningún árbol al que golpear
    if (g.g === 2 && /^headbutt/.test(met) && /^(johto-route-4[56]|blackthorn-city)$/.test(LO[AR[e.location_area_id].location_id].identifier)) continue;
    const cs = (cond[e.id] || []).filter(c => !X.CONDICION_NULA.has(c));
    const dims = {}, fijas = []; for (const c of cs) if (dimDe[c]) (dims[dimDe[c]] ??= []).push(c); else fijas.push(c);
    const li = LO[AR[e.location_area_id].location_id].identifier, l = (v === 17 || v === 18) && li === 'team-flare-secret-hq' ? 'roaming-unova' : li, pk = +e.pokemon_id, sp = +PK[pk].species_id;
    // En una incursión cada estrella tiene su reparto: no se suman.
    const dlc = DLCV[v] || '';
    const k = [dlc, l, e.location_area_id, met, pk, fijas.filter(c => met !== 'max-raid').sort().join('+')].join('|');
    const o = ((por[sp] ??= new Map).get(k)) || por[sp].set(k, {l, met, pk, dlc, fijas: met === 'max-raid' ? [] : fijas, f: new Map}).get(k);
    const dk = Object.entries(dims).map(([d, v]) => d + '=' + v.sort().join('/')).sort().join(';');
    const f = o.f.get(dk) || o.f.set(dk, {dims, r: 0, a: 999, b: 0}).get(dk);
    const r = (+s.rarity || 0) * (['salvaje', 'raro'].includes(X.METODOS[met][1]) ? factor(e) : 1);
    f.r = met === 'max-raid' ? Math.max(f.r, r) : f.r + r; f.a = Math.min(f.a, +e.min_level); f.b = Math.max(f.b, +e.max_level);
  }
  const salida = {};
  for (const [sp, m] of Object.entries(por)) {
    const filas = [];
    for (const o of m.values()) {
      let fs_ = [...o.f.values()].map(f => ({r: f.r, a: f.a, b: f.b, d: Object.fromEntries(Object.entries(f.dims).map(([k, v]) => [k, new Set(v)]))}));
      // Lo que sale siempre se suma a lo que además sale a ciertas horas.
      for (const d of ['hora', 'estacion']) if (fs_.some(f => f.d[d]) && fs_.some(f => !f.d[d])) {
        const fijo = fs_.filter(f => !f.d[d]), resto = fs_.filter(f => f.d[d]), nuevo = [];
        for (const v of ORDEN_DIM(d)) { const con = resto.filter(f => f.d[d].has(v)); const r = fijo.reduce((n, f) => n + f.r, 0) + con.reduce((n, f) => n + f.r, 0); const t = [...fijo, ...con]; nuevo.push({r, a: Math.min(...t.map(f => f.a)), b: Math.max(...t.map(f => f.b)), d: {...(con[0]?.d || fijo[0].d), [d]: new Set([v])}}); }
        fs_ = nuevo;
      }
      for (const d of Object.keys(X.DIMENSIONES)) {
        const j = new Map; for (const f of fs_) { const k = f.d[d] ? `${f.r}|${Object.entries(f.d).filter(([x]) => x !== d).map(([x, s]) => x + [...s].sort()).join(';')}` : Symbol(); const y = j.get(k); if (y) { f.d[d].forEach(v => y.d[d].add(v)); y.a = Math.min(y.a, f.a); y.b = Math.max(y.b, f.b); } else j.set(k, f); }
        fs_ = [...j.values()]; for (const f of fs_) if (f.d[d] && ORDEN_DIM(d).filter(v => v !== 'weather-fog').every(v => f.d[d].has(v))) delete f.d[d];
      }
      for (const f of fs_) {
        const c = [...Object.entries(f.d).map(([d, s]) => { const v = ORDEN_DIM(d).filter(x => s.has(x)).map(x => X.DIMENSIONES[d][x]); const lista = v.length > 1 ? v.slice(0, -1).join(', ') + (d === 'hora' ? ' y ' : ' o ') + v.at(-1) : v[0]; return ({hora: 'de ', estacion: 'en ', tiempo: 'con ', semana: 'los '})[d] + lista; }), ...new Set(o.fijas.map(condTexto).filter(Boolean))];
        const mia = formaDe(o.pk), suya = mons[g.sprites[sp]]?.f || ''; if (mia !== suya) c.push(mia ? `forma ${mia}` : 'forma original');
        const post = o.fijas.some(x => X.CONDICION_POST.has(x) && !(x === 'defeated-ghetsis' && false)) || (g.g === 4 && !/heartgold|soulsilver/.test(g.k) && o.fijas.includes('swarm-yes')) || (/^(negro|blanco)/.test(g.k) && o.fijas.includes('swarm-yes')) || !!X.ZONA_POST[g.k]?.(o.l) || (/^super-rod/.test(o.met) && SUPER_POST.test(g.k));
        if (o.dlc) c.push(o.dlc);
        filas.push({z: lugar(o.l), l: o.l, met: o.met, dlc: !!o.dlc, r: SIN_PCT.has(o.met) || (/^lets-go/.test(g.k) && f.r >= 100) ? 0 : Math.min(100, Math.max(1, Math.round(f.r))), a: f.a, b: f.b, c: c.join('; '), post});
      }
    }
    // Pisos y zonas de un mismo sitio: queda la mejor probabilidad.
    const j = new Map; for (const f of filas) { const k = [f.z, X.METODOS[f.met][0], f.c, f.post].join('|'), y = j.get(k); if (!y) j.set(k, {...f}); else { y.r = Math.max(y.r, f.r); y.a = Math.min(y.a, f.a); y.b = Math.max(y.b, f.b); } }
    salida[sp] = [...j.values()];
  }
  return salida;
}
const porVersion = {}; for (const e of enc) (porVersion[e.version_id] ??= []).push(e);

// Lo que falta en PokéAPI y se conoce: [juegos, especie, lugar, método, probabilidad, nivel mínimo, máximo, condición]
const CONCURSO = {caterpie:20,weedle:20,metapod:10,kakuna:10,butterfree:5,beedrill:5,venonat:10,paras:10,scyther:5,pinsir:5};
const NIVEL = {caterpie:[7,18],weedle:[7,18],metapod:[9,18],kakuna:[9,18],butterfree:[12,15],beedrill:[12,15],venonat:[10,16],paras:[10,17],scyther:[13,14],pinsir:[13,14]};
const A_MANO = [
  ...Object.entries(CONCURSO).map(([s, r]) => [['oro','plata','cristal'], s, 'national-park', 'walk', r, ...NIVEL[s], 'En el Concurso de Captura de Bichos: martes, jueves y sábados']),
  [['escarlata','purpura'], 'ursaluna', 'px:Timeless Woods', 'static', 100, 70, 70, 'Forma Luna Carmesí, en la historia de La máscara turquesa'],
  [['x','y'], 'aerodactyl', 'glittering-cave', 'gift', 100, 20, 20, 'Reviviendo el Ámbar Viejo, que sale con Golpe Roca'],
];
// ---------- Juegos que PokéAPI no cubre ----------
const SER = fs.existsSync(new URL('./guia/serebii.json', import.meta.url)) ? JSON.parse(fs.readFileSync(new URL('./guia/serebii.json', import.meta.url))) : {};
const SERJ = {'diamante-brillante':['bd'],'perla-reluciente':['sp'],arceus:['la'],escarlata:['s','ttm-s','tid-s'],purpura:['v','ttm-v','tid-v'],za:['za','zamd']};
/** Juegos de PokéAPI con lagunas, que se completan con Serebii. */
const SERF = {'rubi-omega':['or'],'zafiro-alfa':['as']};
const SERPX = {'rubi-omega':['xy','rsefrlg'],'zafiro-alfa':['xy','rsefrlg'],'diamante-brillante':['bdsp','hgss'],'perla-reluciente':['bdsp','hgss'],arceus:['la'],escarlata:['sv'],purpura:['sv'],za:['za','xy']};
const TIPOHIP = {Normal:'Normal',Fighting:'Lucha',Flying:'Volador',Poison:'Veneno',Ground:'Tierra',Rock:'Roca',Bug:'Bicho',Ghost:'Fantasma',Steel:'Acero',Fire:'Fuego',Water:'Agua',Grass:'Planta',Electric:'Eléctrico',Psychic:'Psíquico',Ice:'Hielo',Dragon:'Dragón',Dark:'Siniestro',Fairy:'Hada',Special:'Especial'};
const zonaSer = (n, g) => {
  const orden = SERPX[g.k]; let m; n = n.replace(/^Rouge District \((Rouge Sector \d)\)$/, '$1'); n = n.replace(/ \(Story\)$/, '');
  if (m = n.match(/^Space-time Distortions? in (.+)$/i)) return 'Distorsión en ' + zonaSer(m[1], g);
  if (SERX[n]?.startsWith('@')) return lugar(SERX[n].slice(1));
  if (m = n.match(/^Route (\d+)$/i)) return 'Ruta ' + m[1];
  if (m = n.match(/^(South|North|East|West) Province,? \(?Area (\w+)\)?$/i)) { const r = pxES(`${m[1]} Province (Area ${m[2]})`, orden); if (r) return r; }
  const r = pxES(n, orden) || pxES(n.replace(/^Pokemon /, 'Pokémon '), orden) || SERX[n]; if (r) return r.replace(/\s*\[.*?\]/g, '').trim();
  avisa(`Serebii ${g.k}: ${n}`); return n;
};
const SERX = JSON.parse(fs.readFileSync(new URL('./guia/serebii-es.json', import.meta.url)));
function deSerebii(g, partes = SERJ[g.k]) {
  const salida = {};
  for (const i of [...g.r, ...g.x]) {
    const sp = mons[i].s, d = SER[sp]; if (!d) { if (partes === SERJ[g.k]) avisa(`Serebii sin ficha: ${g.k} ${SP[sp].identifier}`); continue; }
    const filas = new Map;
    const leg = SP[sp].is_legendary === '1' || SP[sp].is_mythical === '1';
    const pon = (z, met, tipo, c = '', post = false) => { if (leg && tipo === 'salvaje') tipo = 'unico'; const k = z + met + c; if (!filas.has(k)) filas.set(k, {z, met: null, mt: met, tipo, r: 0, a: 0, b: 0, c, post}); };
    const suya = mons[i].f || '';
    for (const parte of partes) { let forma = ''; for (let [pre, sitios, t] of d[parte] || []) {
      // Las páginas antiguas dan los sitios sin enlace, separados por comas.
      if (partes !== SERJ[g.k] && !sitios.length) sitios = t.replace(/^[^:]+: /, '').split(/,\s*/).map(x => x.trim()).filter(Boolean);
      if (/^Revive /i.test(t) && partes !== SERJ[g.k]) { pon(lugar('rustboro-city'), 'Reviviendo su fósil', 'regalo'); continue; }
      const mf = t.match(/^(Kantonian|Johtonian|Alolan|Galarian|Hisuian|Paldean|Unovan|Hoennian|Kalosian) Form:?$/i) || t.match(/^(Combat|Blaze|Aqua) Breed/);
      if (mf) { const r = {Alolan:'de Alola',Galarian:'de Galar',Hisuian:'de Hisui',Paldean:'de Paldea',Combat:'Variedad Combatiente',Blaze:'Variedad Ardiente',Aqua:'Variedad Acuática'}[mf[1]] || ''; forma = r === suya ? '' : /^Var/.test(r) ? r : r ? 'Forma ' + r : 'Forma original'; if (!sitios.length) continue; }
      const dlc = [forma, {ttm: 'La máscara turquesa', tid: 'El disco índigo', zamd: 'DLC'}[parte.split('-')[0]] || ''].filter(Boolean).join('; ');
      if (/^(Evolve|Evovle|Breed|Trade|Transfer|Unobtainable|Not in|Not avail|Event|Pok.mon HOME|Receive via|Pre-Evolution)/i.test(t)) continue;
      if (/Tera Raid/i.test(pre)) { const e = [...t.matchAll(/(\d) Star/g)].map(x => +x[1]).sort(); if (e.length) pon('Teraincursiones', `De ${[...new Set(e)].join(' y ').replace(/ y (?=.* y )/g, ', ')} estrellas`, 'incursion', dlc, e[0] >= 5); continue; }
      if (/Hyperspace Lumiose/.test(sitios[0] || '')) { const n = [...t.matchAll(/(\w+) \((\d) Star\)/g)].map(x => `${TIPOHIP[x[1]] || x[1]} (${x[2]}★)`); pon(zonaSer('Hyperspace Lumiose', g), n.length ? 'Zonas de tipo ' + n.join(', ') : 'Zonas dimensionales', 'salvaje', dlc, true); continue; }
      if (/Massive Mass Outbreak/i.test(t)) { pon(zonaSer(pre || sitios[0], g), 'Aparición masiva múltiple', 'raro', '', true); continue; }
      if (/Mass Outbreak/i.test(t) && !sitios.length) { pon(zonaSer(pre, g), 'Aparición masiva', 'raro'); continue; }
      const dis = !sitios.length && t.match(/Space-time Distortions? in (.+)$/i); if (dis) { pon(zonaSer(dis[1], g), 'Distorsión espaciotemporal', 'raro', dlc); continue; }
      if (!sitios.length) { if (t) sueltas.push([g.k, SP[sp].identifier, t]); const f = FRASES.find(([r]) => r.test(t)); if (f) pon(f[1], f[2], f[3], dlc, f[4]); continue; }
      const miel = /^diamante|^perla/.test(g.k) && sitios.includes('Floaroma Meadow');
      for (const s of sitios) {
        if (/^Space-time Distortion/i.test(s)) { pon(zonaSer(s.replace(/^.* in /i, ''), g), 'Distorsión espaciotemporal', 'raro', dlc); continue; }
        if (miel) { pon(zonaSer(s, g), 'Árbol con miel', 'raro'); continue; }
        const post = /^diamante|^perla/.test(g.k) && (/^Route (22[4-9]|230)$|Stark Mountain|Snowpoint Temple|Resort Area|Turnback|Sendoff|Ramanas|Survival|Fight Area/.test(s));
        if (g.k === 'arceus' && pre && !mf) pon(`${zonaSer(s, g)} (${zonaSer(pre, g)})`, 'Visible en el mapa o cerca', 'salvaje');
        else pon(zonaSer(s, g), /^Fixed/i.test(pre) ? 'Aparición fija' : /Gift/i.test(t) ? 'Regalo' : /Grand Underground/.test(s) ? 'Guaridas' : partes !== SERJ[g.k] || /^diamante|^perla/.test(g.k) ? 'En estado salvaje' : 'Visible en el mapa', /Gift/i.test(t) ? 'regalo' : 'salvaje', dlc, post);
      }
    } }
    if (filas.size) salida[sp] = [...filas.values()];
    else if (partes === SERJ[g.k]) { const l = partes.flatMap(x => d[x] || []).map(x => x[2]); if (l.length && !l.some(t => /^(Evol|Evov|Breed|Pre-Evol)/i.test(t))) noEsta.push(`${g.k} ${SP[sp].identifier}: ${l.slice(0, 2).join(' / ')}`); else if (!l.length) noEsta.push(`${g.k} ${SP[sp].identifier}: (vacío)`); }
  }
  return salida;
}
const sueltas = [], noEsta = [];
/** Frases sueltas de Serebii: [patrón, lugar, cómo, tipo, postgame]. */
const FRASES = JSON.parse(fs.readFileSync(new URL('./guia/serebii-frases.json', import.meta.url))).map(([r, ...x]) => [new RegExp(r, 'i'), ...x]);

// ---------- Objetos ----------
const OBJ = JSON.parse(fs.readFileSync(new URL('./guia/objetos.json', import.meta.url)));
const PXOBJ = {'diamante-brillante': ['bdsp', 'hgss'], 'perla-reluciente': ['bdsp', 'hgss'], arceus: ['la'], za: ['za', 'xy'], 'lets-go-pikachu': ['gg'], 'lets-go-eevee': ['gg']};
const trocea = s => { const o = []; let n = 0, a = ''; for (const c of s) { if (c === '(') n++; if (c === ')') n--; if (c === ',' && n <= 0) { o.push(a); a = ''; } else a += c; } o.push(a); return o.map(x => x.trim()).filter(Boolean); };
const aplica = (v, m) => typeof v === 'function' ? v(...m) : v;
function sitioObj(n, g) {
  let m; if (m = n.match(/^Route (\d+)$/)) return 'Ruta ' + m[1];
  if (O.SITIOS_OBJ[n]) return O.SITIOS_OBJ[n];
  if (m = n.match(/^(South|North|East|West) Province Area (\w+)$/)) return pxES(`${m[1]} Province (Area ${m[2]})`, ['sv']);
  const l = locs.find(x => +x.region_id <= 9 && norm(locEN[x.id] || '') === norm(n) && +x.region_id === (/^rojo|^azul|^amar|^verde|^lets/.test(g.k) ? 1 : g.g));
  const r = pxES(n, PXOBJ[g.k] || PREFIERE[g.g]) || (l && lugar(l.identifier)); if (r) return r.replace(/\s*\[.*?\]/g, '').trim();
  avisa(`objeto, sitio: ${g.k} ${n}`); return n;
}
const LLEVAN_SER = {'diamante-brillante': 'bdsp', 'perla-reluciente': 'bdsp', espada: 'swsh', escudo: 'swsh', escarlata: 'sv', purpura: 'sv', arceus: 'la'};
/** Filas [lugar, cómo, cuándo, tienda]. «Cuándo»: número de medallas, 9 si es postgame, o un texto. */
function objeto(it, g) {
  const filas = new Map, pon = (z, c, q, t) => { const k = z + '|' + c; if (!filas.has(k)) filas.set(k, [z, c, q ?? '', t ? 1 : 0]); };
  for (const [js, i, z, c, q] of O.MAS) if (i === it && js.includes(g.k)) pon(z, c, q);
  if (!O.SIN_SEREBII.includes(g.k)) for (const [js, tipo, lineas] of OBJ[it.replace(/-/g, '')] || (avisa('objeto sin ficha: ' + it), [])) {
    if (tipo === 'lleva') continue;
    const cab = js.join('/'), suyos = O.GRUPOS[cab]; if (!suyos) { if (!/walker|Revolution|Gold/.test(cab)) avisa('juegos: ' + cab); continue; } if (!suyos.includes(g.k)) continue;
    const dlc = O.DLC[cab];
    for (let l of lineas) {
      l = l.replace(/^(Johto|Kanto): ?/, '').replace(/(\S)Space-time Distortion Items$/, '$1'); if (/^(Carried by|Space-time Distortion Items)/.test(l)) continue;
      const entera = O.LINEAS_OBJ.find(([r]) => r.test(l));
      for (const p of entera ? [l] : trocea(l)) {
        const f = O.LINEAS_OBJ.find(([r]) => r.test(p));
        if (f) { const m = p.match(f[0]), q = aplica(f[3], m); pon(aplica(f[1], m), aplica(f[2], m), dlc || (/^\d$/.test(q) ? +q : q)); continue; }
        const [, n, nota] = p.match(/^(.*?)\s*(?:\((.*)\))?$/); if (spId[n.toLowerCase()]) continue;
        let invierno = false, sitio = n.replace(/ Winter Only$/, () => (invierno = true, '')); if (!sitio) continue;
        let c = tipo === 'tienda' ? 'En la tienda' : 'En el suelo', post = false;
        if (nota) { const x = O.NOTAS_OBJ.find(([r]) => r.test(nota)); if (x) { c = aplica(x[1], nota.match(x[0])); post = !!x[2]; } else { avisa('nota: ' + nota); c = nota; } }
        if (invierno) c += ', solo en invierno';
        if (g.k === 'escarlata' && /Violet/.test(p) || g.k === 'purpura' && /Scarlet/.test(p)) continue;
        const kita = /^(escarlata|purpura)$/.test(g.k) && /Apple Hills|Crystal Pool|Fellhorn|Infernal Pass|Kitakami|Mossfell|Oni|Paradise Barrens|Timeless|Wistful/.test(sitio) ? 'DLC La máscara turquesa' : /^(escarlata|purpura)$/.test(g.k) && /Blueberry|Chilling|Biome/.test(sitio) ? 'DLC El disco índigo' : null;
        pon(sitioObj(sitio, g), c, dlc || kita || (post ? 9 : O.CUANDO[g.k]?.[sitio]), tipo === 'tienda');
      }
    }
  }
  const orden = q => q === 9 ? 100 : typeof q === 'number' ? q : /^DLC/.test(q) ? 90 : /isla/.test(q) ? parseInt(q.match(/\d/)) * 2 : 50;
  const lleva = O.SIN_SEREBII.includes(g.k) ? (O.LLEVAN_G2[it] || []).filter(s => g.sprites[s]).map(s => [g.sprites[s], 2])
    : LLEVAN_SER[g.k] ? (OBJ[it.replace(/-/g, '')] || []).filter(x => x[1] === 'lleva' && x[0][0] === LLEVAN_SER[g.k]).flatMap(x => x[2]).map(([n, r]) => [g.sprites[spId[n.toLowerCase().replace(/[^a-z0-9]+/g, '-')]], r]).filter(x => x[0])
    : VERS[g.k] ? [...new Map(llevan.filter(x => VERS[g.k].includes(+x.version_id) && +x.item_id === +itemBy[it] && g.sprites[PK[x.pokemon_id].species_id]).map(x => [g.sprites[PK[x.pokemon_id].species_id], +x.rarity]))] : [];
  return [[...filas.values()].sort((a, b) => orden(a[2]) - orden(b[2]) || b[3] - a[3]), lleva.sort((a, b) => b[1] - a[1])];
}

// ---------- Dificultad ----------
const SUBE = {facil: 'normal', normal: 'dificil', dificil: 'muydificil', muydificil: 'muydificil'};
function dificultad(filas) {
  const salv = filas.filter(f => ['salvaje', 'raro'].includes(f.tipo)); let usa = salv.some(f => !f.post) ? salv.filter(f => !f.post) : salv; if (usa.some(f => !f.dlc)) usa = usa.filter(f => !f.dlc);
  if (usa.length) {
    if (usa.every(f => !f.r)) return usa.every(f => f.tipo === 'raro') ? 'dificil' : 'salvaje';
    const ORD = ['facil', 'normal', 'dificil', 'muydificil'];
    const n = usa.filter(f => f.r).map(f => { let d = f.r >= 20 ? 'facil' : f.r >= 10 ? 'normal' : f.r >= 5 ? 'dificil' : 'muydificil'; if (f.tipo === 'raro' || X.SAFARI.test(f.l || '') || /manada|Poké Radar|GBA|radio|objetos/.test(f.c)) d = SUBE[d]; return ORD.indexOf(d); });
    return ORD[Math.min(...n)];
  }
  const t = new Set(filas.map(f => f.tipo)); return t.has('regalo') ? 'regalo' : t.has('unico') ? 'unico' : t.has('cambio') ? 'cambio' : t.has('incursion') ? 'incursion' : null;
}
const GSC_D = {oro: 'dificil', plata: 'dificil', cristal: 'dificil'};
const DIF_MANO = {heracross: GSC_D, munchlax: {'diamante-brillante': 'muydificil', 'perla-reluciente': 'muydificil', diamante: 'muydificil', perla: 'muydificil', platino: 'muydificil'}, feebas: {'diamante-brillante': 'muydificil', 'perla-reluciente': 'muydificil', rubi: 'muydificil', zafiro: 'muydificil', esmeralda: 'muydificil', diamante: 'muydificil', perla: 'muydificil', platino: 'muydificil'}};
const INCIENSO = {298:'sea-incense',360:'lax-incense',446:'full-incense',439:'odd-incense',438:'rock-incense',406:'rose-incense',440:'luck-incense',433:'pure-incense',458:'wave-incense'};

// ---------- Salida ----------
fs.mkdirSync('guia', {recursive: true}); const resumen = [];
for (const g of games) {
  const lista = [...g.r, ...g.x]; g.sprites = Object.fromEntries(lista.map(i => [mons[i].s, i]));
  const enc_ = VERS[g.k] ? encuentros(g) : deSerebii(g);
  for (const [js, s, l, met, r, a, b, c] of A_MANO) if (js.includes(g.k)) (enc_[spId[s]] ??= []).push({z: l.startsWith('px:') ? pxES(l.slice(3)) : lugar(l), l, met, r, a, b, c, post: false});
  if (g.g === 4) for (const f of enc_[446] || []) if (f.met === 'honey-tree') f.r = 1;
  if (SERF[g.k]) { const extra = deSerebii(g, SERF[g.k]); for (const s in extra) if (!enc_[s]?.length) enc_[s] = extra[s]; }
  const postSp = new Set((X.ESPECIE_POST[g.k] || '').split(' ').filter(Boolean).map(s => { if (!spId[s]) throw Error(s); return spId[s]; }));
  const ficha = {};
  for (const i of lista) {
    const sp = mons[i].s, f = (enc_[sp] || []).map(x => ({...x, tipo: x.tipo || X.METODOS[x.met][1], mt: x.mt || X.METODOS[x.met][0], post: x.post || postSp.has(sp)}));
    ficha[i] = {f, pre: null, evo: null, huevo: null, a: []};
  }
  for (const i of lista) {
    const p = +SP[mons[i].s].evolves_from_species_id, pi = g.sprites[p]; if (!p) continue;
    const e = evolucion(i, g); if (!e) { if (pi) avisa(`evolución sin datos: ${g.k} ${SP[mons[i].s].identifier}`); continue; }
    if (pi && mons[pi].f && !mons[i].f && !(evoDe[mons[i].s] || []).some(x => formPk[x.required_pokemon_form_id] === pi)) e.t += `, pero solo la forma original de ${mons[pi].n}`;
    if (pi) { ficha[i].pre = pi; ficha[pi].a.push(i); ficha[i].evo = e; }
  }
  // Crianza: solo si hay guarderías y el Pokémon es la fase más baja de otro que sí se consigue.
  const cria = g.g >= 2 && !/^lets-go|^arceus$|^za$/.test(g.k);
  if (cria) for (const i of lista) if (!ficha[i].pre && ficha[i].a.length && SP[mons[i].s].is_legendary !== '1' && !['132', '201'].includes(String(mons[i].s))) {
    const baja = [], cola = [...ficha[i].a]; while (cola.length) { const a = cola.shift(); baja.push(a); cola.push(...ficha[a].a); }
    const de = baja.find(a => ficha[a].f.some(x => !x.post)) || baja.find(a => ficha[a].f.length); if (!de) continue;
    const inc = g.g >= 3 && g.g <= 8 && INCIENSO[mons[i].s] && !(g.g === 3 && ![298, 360].includes(mons[i].s)); ficha[i].huevo = {de, inc: inc ? itemES[itemBy[INCIENSO[mons[i].s]]] : ''};
  }
  // Objetos: qué hace falta, dónde está y si se puede tener antes de acabar la historia
  const datosObj = {}; for (const i of lista) for (const it of ficha[i].evo?.o || []) datosObj[it] ??= (([fs_, ll]) => [fs_, ll.filter(([h]) => ficha[h].f.some(x => ['salvaje', 'raro', 'incursion'].includes(x.tipo)))])(objeto(it, g));
  const objAntes = (x, s) => !x.evo?.o?.length || /, o /.test(x.evo.t) || x.evo.o.every(it => { const [f, ll] = datosObj[it]; return (!f.length && !ll.length) || f.some(r => r[2] !== 9) || ll.some(([h]) => s.has(h)); });
  // ¿Se consigue antes de acabar la historia? Se propaga por evolución y crianza.
  const antes = new Set, alguna = new Set; for (const i of lista) { if (ficha[i].f.some(x => !x.post)) antes.add(i); if (ficha[i].f.length) alguna.add(i); }
  for (let cambia = true; cambia;) { cambia = false; for (const i of lista) for (const s of [antes, alguna]) if (!s.has(i)) { const x = ficha[i]; const ok = (x.pre && s.has(x.pre) && !x.evo?.g.includes('fuera') && !(postSp.has(mons[i].s) && s === antes) && (s !== antes || objAntes(x, s))) || (x.huevo && s.has(x.huevo.de) && !(s === antes && /^rojo-fuego|^verde-hoja/.test(g.k))); if (ok) { s.add(i); cambia = true; } } }
  const nota = {}; for (const [js, sps, t] of NOTAS) if (js.includes(g.k)) for (const s of sps.split(' ')) { if (!spId[s]) throw Error('Especie: ' + s); const i = g.sprites[spId[s]]; if (i) (nota[i] ??= []).push(texto(t)); }
  const tabla = [], ti = new Map, T = s => { if (!ti.has(s)) { ti.set(s, tabla.length); tabla.push(s); } return ti.get(s); };
  const p = {}, sin = [];
  const PESO = f => (f.post ? 1000 : 0) + (f.dlc ? 40 : 0) + ({salvaje: 0, raro: 100, regalo: 50, unico: 50, cambio: 150, incursion: 200})[f.tipo] - f.r;
  for (const i of lista) {
    const x = ficha[i], o = {};
    const d = DIF_MANO[SP[mons[i].s].identifier]?.[g.k] || (x.f.length && SP[mons[i].s].is_legendary === '1' && !x.f.some(y => y.tipo === 'regalo') ? 'unico' : null) || dificultad(x.f) || (x.evo && x.pre ? 'evolucion' : x.huevo ? 'crianza' : null);
    if (!d || !alguna.has(i)) sin.push(SP[mons[i].s].identifier); o.d = d || 'nd'; if (!alguna.has(i)) o.d = 'nd';
    if (x.f.length) o.r = x.f.sort((a, b) => PESO(a) - PESO(b) || b.r - a.r).map(f => { const r = [T(f.z), T(f.mt), f.r, f.a, f.b, f.c ? T(f.c[0].toUpperCase() + f.c.slice(1)) : -1]; if (f.post) r.push(1); return r; });
    if (alguna.has(i) && !antes.has(i)) o.p = 1;
    if (x.evo) o.e = [x.pre || 0, x.evo.t, x.evo.g.map(k => ETIQUETA[k]).filter(Boolean)]; if (x.evo && x.evo.g.includes('fuera')) o.i = 1;
    if (x.a.length) o.a = x.a; if (x.huevo && !x.f.some(y => !y.post) && alguna.has(x.huevo.de)) o.h = [x.huevo.de, x.huevo.inc];
    if (nota[i]) o.n = nota[i]; p[i] = o;
  }
  const objs = {}, sinObj = []; for (const i of lista) if (ficha[i].evo?.o?.length) p[i].e.push(ficha[i].evo.o.map(it => itemES[itemBy[it]]));
  for (const [it, d] of Object.entries(datosObj)) { objs[itemES[itemBy[it]]] = d; if (!d[0].length && !d[1].length) sinObj.push(it); }
  if (sinObj.length) avisa(`sin origen en ${g.k}: ${sinObj.join(', ')}`);
  const j = JUEGO.filter(([js]) => js.includes(g.k)).map(([, t]) => texto(t));
  const sal = `// Generado por tools/generar-guia.mjs\n(window.GUIA=window.GUIA||{})[${JSON.stringify(g.k)}]=${JSON.stringify({t: tabla, j, o: objs, p})};\n`;
  fs.writeFileSync(`guia/${g.k}.js`, sal); resumen.push(`${g.k.padEnd(20)} ${String(lista.length).padStart(3)} fichas ${(sal.length / 1024).toFixed(0).padStart(4)} KB, sin datos ${sin.length}: ${sin.slice(0, 40).join(' ')}`);
}
console.log(resumen.join('\n')); console.log('\nAVISOS', avisos.size, '\n' + [...avisos].slice(0, 400).join('\n')); console.log('\nSEGÚN SEREBII NO ESTÁN', noEsta.length, '\n' + noEsta.join('\n')); if (sueltas.length) { const u = {}; for (const [k, s, t] of sueltas) (u[t] ??= []).push(k + ':' + s); fs.writeFileSync(CACHE + '/sueltas.txt', Object.entries(u).map(([t, l]) => `${t}\t${l.length}\t${l.slice(0, 4).join(' ')}`).join('\n')); console.log('frases sueltas', Object.keys(u).length); }
