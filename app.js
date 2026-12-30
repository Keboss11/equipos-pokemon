(() => {
const {games, mons} = window.DATOS;
const SPR = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const arte = id => `${SPR}other/official-artwork/${id}.png`;
const TIPOS = {1:['Normal','#6f7378'],2:['Lucha','#b8542a'],3:['Volador','#5a7fb5'],4:['Veneno','#8b45a8'],5:['Tierra','#96692f'],6:['Roca','#85784a'],7:['Bicho','#6b7f16'],8:['Fantasma','#5d4a80'],9:['Acero','#4f7787'],10:['Fuego','#c94a1c'],11:['Agua','#2b6fc2'],12:['Planta','#37812f'],13:['Eléctrico','#8f6f00'],14:['Psíquico','#c93b67'],15:['Hielo','#2a7f8c'],16:['Dragón','#4a50c4'],17:['Siniestro','#4d4340'],18:['Hada','#b84a94']};
const GENS = ['','Primera','Segunda','Tercera','Cuarta','Quinta','Sexta','Séptima','Octava','Novena'];
// Letra de cada forma regional en el código que lee PokéColección
const FORMAS = {'de Alola': 'a', 'de Galar': 'g', 'de Hisui': 'h', 'de Paldea': 'p'};
const TITULARES = 6, TOTAL = 9;
const app = document.getElementById('app');
const $ = (s, r = app) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const nombre = id => mons[id].n + (mons[id].f ? ' ' + mons[id].f : '');
const nombreHtml = id => esc(mons[id].n) + (mons[id].f ? `<small>${mons[id].f}</small>` : '');
const sitio = i => i < TITULARES ? `Titular ${i + 1}` : `Reserva ${i - TITULARES + 1}`;

// Los tipos han cambiado con los años (p. ej. Clefairy era Normal hasta la 5.ª generación)
const tipos = (id, gen) => {
  const h = mons[id].h, k = h && Object.keys(h).map(Number).filter(x => x >= gen).sort((a, b) => a - b)[0];
  return k ? h[k] : mons[id].t;
};
const etiquetas = (id, gen) => `<span class="tipos">${tipos(id, gen).map(t => `<span class="tipo" style="--t:${TIPOS[t][1]}">${TIPOS[t][0]}</span>`).join('')}</span>`;

// Sprite del propio juego → sprite general → ilustración oficial
const sprite = (id, g) => `<img class="pix" loading="lazy" alt="" width="84" height="84" data-id="${id}" data-paso="${g.s ? 0 : 1}" src="${SPR}${g.s ? g.s + '/' : ''}${id}.png">`;
app.addEventListener('error', e => {
  const im = e.target;
  if (im.tagName !== 'IMG' || !im.dataset.id) return;
  const p = +im.dataset.paso + 1; im.dataset.paso = p;
  if (p === 1) im.src = `${SPR}${im.dataset.id}.png`;
  else if (p === 2) { im.classList.remove('pix'); im.src = arte(im.dataset.id); }
  else im.style.visibility = 'hidden';
}, true);

let guardado = {};
try { guardado = JSON.parse(localStorage.getItem('equipos-pokemon')) || {}; } catch {}
const guardar = () => { try { localStorage.setItem('equipos-pokemon', JSON.stringify(guardado)); } catch {} };
const leer = g => {
  const ok = new Set([...g.r, ...g.x]), vistos = new Set(), e = Array.isArray(guardado[g.k]) ? guardado[g.k] : [];
  return Array.from({length: TOTAL}, (_, i) => ok.has(e[i]) && !vistos.has(e[i]) ? (vistos.add(e[i]), e[i]) : null);
};

let reloj;
const avisar = t => {
  const a = document.getElementById('aviso'); a.textContent = t; a.classList.add('ver');
  clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove('ver'), 4000);
};

// ---------- Guía ----------
const DIF = {facil:['Fácil','#2c7a3f'],normal:['Normal','#2f6594'],dificil:['Difícil','#a8590c'],muydificil:['Muy difícil','#b3261e'],salvaje:['Salvaje','#2f6594'],unico:['Único','#6b3fa0'],regalo:['Regalo','#19737a'],cambio:['Intercambio','#8a4b12'],incursion:['Incursión','#a02c6b'],evolucion:['Evolución','#4a5563'],crianza:['Crianza','#19737a'],nd:['Sin datos','#5b6675']};
const DIF_TEXTO = {facil:'Sale a menudo: un 20 % o más de los encuentros en su mejor zona.',normal:'Sale con algo de paciencia: entre el 10 y el 19 % en su mejor zona, o más pero con condiciones.',dificil:'Cuesta: entre el 5 y el 9 % en su mejor zona, o pide condiciones especiales.',muydificil:'De los más raros: menos del 5 %, o depende de condiciones muy concretas.',salvaje:'Se encuentra por el mapa. De este juego no hay porcentajes publicados.',unico:'Solo hay uno o muy pocos. Guarda la partida antes.',regalo:'Te lo dan o lo consigues sin buscarlo en la hierba.',cambio:'Se consigue cambiándolo con un personaje del juego.',incursion:'Sale en incursiones.',evolucion:'No sale salvaje: hay que evolucionarlo.',crianza:'No sale salvaje: hay que criarlo en la guardería.',nd:'No he encontrado una ubicación fiable para este juego.'};
const ficha = id => window.GUIA?.[g.k]?.p[id];
/** ¿Hace falta otro jugador? Si no se encuentra tal cual, se mira toda su cadena. */
const pideCambio = id => { for (let f = ficha(id); f && !f.r; f = f.e[0] && ficha(f.e[0])) { if (!f.e) return false; if (f.e[2].includes('Intercambio') && !/, o usando/.test(f.e[1])) return true; } return false; };
const etiqueta = id => { const f = ficha(id); return f ? DIF[f.d] : null; };
// ---------- Árboles que dependen del ID de entrenador ----------
const CON_ARBOLES = ['oro', 'plata', 'cristal', 'oro-heartgold', 'plata-soulsilver'], CON_MIEL = ['diamante', 'perla', 'platino'];
/** Orden interno de los árboles de miel. */
const MIEL = ['Ruta 205 (sur)', 'Ruta 205 (norte)', 'Ruta 206', 'Ruta 207', 'Ruta 208', 'Ruta 209', 'Ruta 210 (sur)', 'Ruta 210 (norte)', 'Ruta 211 (este)', 'Ruta 212 (norte)', 'Ruta 212 (sur)', 'Ruta 213', 'Ruta 214', 'Ruta 215', 'Ruta 218', 'Ruta 221', 'Ruta 222', 'Valle Eólico', 'Bosque Vetusto (exterior)', 'Forja Fuego (exterior)', 'Prado Aromaflor'];
let ids = {};
try { ids = JSON.parse(localStorage.getItem('id-entrenador')) || {}; } catch {}
const idDe = () => /^\d{1,5}$/.test(ids[g.k] || '') && +ids[g.k] < 65536 ? +ids[g.k] : null;
// Reglas de HeartGold y SoulSilver: por cada número de árboles, qué es cada uno según el último dígito. C común, R raro, - vacío.
const TABLA = {1: ['C','R','C','R','C','R','C','R','C','R'], 2: ['CR','RC','CR','RC','CR','RC','CR','RC','CR','RC'], 3: ['CR-','C-R','RC-','R-C','-CR','-RC','CR-','C-R','RC-','R-C'], 4: ['-CCR','R-CC','RR-C','CRR-','CCRR','-CRC','R-CR','CR-C','RCR-','CRCR'], 5: ['-CCRR','R-CCR','RR-CC','CRR-C','CCRR-','-CRCR','R-CRC','CR-CR','RCR-C','CRCR-']};
/** Árboles de una zona con su probabilidad de dar a esa especie con un golpe. */
function arbolesDe(z, sp, id, J) {
  const pct = l => (l || []).reduce((n, [s, p]) => n + (s === sp ? p : 0), 0), dig = id === null ? null : id % 10;
  if (J.f === 2) { const [c, r] = J.listas[z.l].map(pct); return z.a.map(([x, y, q], i) => { const d = dig === null ? null : (q - dig + 10) % 10, clase = d === null ? '' : d === 0 ? 'especial' : d < 5 ? 'normal' : 'malo'; return {n: i + 1, c: [[x, y]], clase, p: d === null ? 0 : d === 0 ? r * .8 : c * (d < 5 ? .5 : .1)}; }); }
  const t = Math.min(5, z.a.length), [c, r, s] = z.m.map(pct);
  return [...z.a.map((cel, i) => { const k = dig === null ? '' : TABLA[t][dig][i % 5]; return {n: i + 1, c: cel, clase: {C: 'común', R: 'raro', '-': 'vacío'}[k] || '', p: k === 'C' ? c : k === 'R' ? r : 0}; }), ...z.s.map((cel, i) => ({n: z.a.length + i + 1, c: cel, clase: 'secreto', p: dig === null ? 0 : s}))];
}
const saleEn = (z, sp, J) => (J.f === 2 ? J.listas[z.l] : z.m).some(l => (l || []).some(([s]) => s === sp));
const num = p => p >= 10 || Number.isInteger(p) ? Math.round(p) : String(Math.round(p * 10) / 10).replace('.', ',');
let zonaVista = 0;
function pintarArboles(id) {
  const caja = dlg.querySelector('#arboles'); if (!caja) return; const sp = mons[id].s, tid = idDe();
  const campo = `<label class="id-campo">Tu número de ID en Pokémon ${esc(g.n)}<input id="id-tid" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="Por ejemplo, 24513" value="${esc(ids[g.k] || '')}"></label>`;
  const enfocado = document.activeElement?.id === 'id-tid', poner = h => { const viejo = caja.querySelector('#id-tid'); if (!viejo) caja.innerHTML = `<h3>Tus árboles</h3>${campo}<div class="arb"></div>`; caja.querySelector('.arb').innerHTML = h; if (enfocado) caja.querySelector('#id-tid').focus({preventScroll: true}); };
  if (tid === null) return poner(`<p class="nota">${ids[g.k] ? 'El ID es un número de 5 cifras, hasta 65535.' : 'Está en tu tarjeta de entrenador. Con él te digo los árboles exactos de tu partida.'}</p>`);
  if (CON_MIEL.includes(g.k)) {
    const a = (tid >> 8) % 21; let b = (tid & 255) % 21; if (a === b) b = (b + 1) % 21;
    return poner(`<p>En tu partida, Munchlax puede salir en estos dos árboles de miel:</p><ul class="mieles"><li><strong>${MIEL[a]}</strong></li><li><strong>${MIEL[b]}</strong></li></ul><p class="nota">Hay otros dos, pero dependen de un ID secreto que el juego no enseña. Aun en estos, Munchlax sale un 1 % de las veces.</p>`);
  }
  const J = window.ARBOLES[g.k], zonas = J.zonas.filter(z => saleEn(z, sp, J)).map(z => { const l = arbolesDe(z, sp, tid, J), m = Math.max(0, ...l.map(x => x.p)); return {z, l, m, top: l.filter(x => x.p === m && m > 0)}; }).filter(x => x.m > 0);
  if (!zonas.length) return poner('<p class="nota">Con tu ID no hay ningún árbol que lo dé en este juego.</p>');
  const mejor = Math.max(...zonas.map(x => x.m)); zonas.sort((a, b) => (a.z.p || 0) - (b.z.p || 0) || b.m - a.m || b.top.length - a.top.length); zonaVista = Math.min(zonaVista, zonas.length - 1); const v = zonas[zonaVista];
  const lista = x => x.top.map(t => t.n).join(', ');
  poner(`<p>Tu ID acaba en <strong>${tid % 10}</strong>. Estos son los mejores árboles de tu partida para ${esc(mons[id].n)}. Pulsa una zona para ver el plano.</p>
    <div class="zonas">${zonas.map((x, i) => `<button data-zona="${i}" aria-pressed="${i === zonaVista}"><strong>${esc(x.z.z)}${x.z.p ? ' <i>Postgame</i>' : ''}</strong><span>${x.top.length === 1 ? 'Árbol' : 'Árboles'} ${lista(x)}</span><em>${num(x.m)} % por golpe</em></button>`).join('')}</div>
    <h4>${esc(v.z.z)}: ${v.top.length === 1 ? 'árbol' : 'árboles'} ${lista(v)}</h4>
    <div class="plano" tabindex="0" role="img" aria-label="Plano de ${esc(v.z.z)} con los árboles ${lista(v)} marcados"><canvas></canvas></div>
    <p class="leyenda"><span><i style="background:#d8332a"></i>Tus árboles</span><span><i style="background:#2f7d43"></i>Otros árboles golpeables</span><span><i style="background:#a9dba0"></i>Hierba alta</span><span><i style="background:#8fc1ea"></i>Agua</span><span><i style="background:#7a4a2a"></i>Puerta</span></p>
    ${v.z.c && Object.keys(v.z.c).length ? `<p class="nota">${Object.entries(v.z.c).map(([d, n]) => ({n: 'Al norte', s: 'Al sur', e: 'Al este', w: 'Al oeste'})[d] + ': ' + n).join('. ')}.</p>` : ''}`);
  dibujar(caja.querySelector('canvas'), v);
}
function dibujar(cv, {z, l, top}) {
  const C = 18, e = window.devicePixelRatio || 1, t = z.t.replace(/(\d+)(\D)/g, (_, n, c) => c.repeat(+n)), COL = {'.': '#efe6cd', '#': '#b9c4b4', '"': '#a9dba0', '~': '#8fc1ea', v: '#d9c79b', D: '#7a4a2a', c: '#6fae5e', T: '#9fb39a'};
  cv.width = z.w * C * e; cv.height = z.h * C * e; cv.style.width = z.w * C + 'px'; cv.style.height = z.h * C + 'px';
  const x = cv.getContext('2d'); x.scale(e, e);
  for (let i = 0; i < t.length; i++) { x.fillStyle = COL[t[i]]; x.fillRect(i % z.w * C, Math.floor(i / z.w) * C, C, C); }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const centro = a => [a.c.reduce((n, c) => n + c[0], 0) / a.c.length * C + C / 2, a.c.reduce((n, c) => n + c[1], 0) / a.c.length * C + C / 2];
  for (const a of l) if (!top.includes(a)) { x.fillStyle = '#2f7d43'; for (const [cx, cy] of a.c) { x.beginPath(); x.arc(cx * C + C / 2, cy * C + C / 2, C / 2 - 2, 0, 7); x.fill(); } }
  for (const a of top) { x.fillStyle = '#d8332a'; for (const [cx, cy] of a.c) x.fillRect(cx * C, cy * C, C, C); }
  for (const a of top) { const [cx, cy] = centro(a); x.fillStyle = '#fff'; x.font = '700 13px Barlow, sans-serif'; x.fillText(a.n, cx, cy + 1); }
  const p = cv.parentElement, [cx, cy] = centro(top[0]); p.scrollLeft = cx - p.clientWidth / 2; p.scrollTop = cy - p.clientHeight / 2;
}
const llevaArboles = id => CON_MIEL.includes(g.k) ? mons[id].s === 446 : CON_ARBOLES.includes(g.k) && window.ARBOLES && window.ARBOLES[g.k].zonas.some(z => saleEn(z, mons[id].s, window.ARBOLES[g.k]));

function cargarGuia(k, listo) {
  if (CON_ARBOLES.includes(k) && !window.ARBOLES) { const s = document.createElement('script'); s.src = 'guia/arboles.js'; s.onload = s.onerror = () => { window.ARBOLES ??= null; cargarSolo(k, listo); }; document.head.append(s); }
  else cargarSolo(k, listo);
}
function cargarSolo(k, listo) {
  if (window.GUIA?.[k]) return listo();
  const s = document.createElement('script'); s.src = `guia/${k}.js`; s.onload = listo;
  s.onerror = () => { if (g?.k === k) avisar('No se ha podido cargar la guía de este juego'); };
  document.head.append(s);
}

const dlg = document.createElement('dialog'); dlg.className = 'ficha'; dlg.setAttribute('aria-labelledby', 'ficha-nombre'); document.body.append(dlg);
let abierta = null, todas = false, volver = false;
/** Junta los sitios donde sale igual: «Rutas 29, 30 y 31». */
function agrupar(filas, T) {
  const m = new Map;
  for (const r of filas) { const k = [r[1], r[2], r[5], r[6] || 0].join(); const x = m.get(k); if (x) { x.z.push(T[r[0]]); if (r[3]) { x.a = Math.min(x.a, r[3]); x.b = Math.max(x.b, r[4]); } } else m.set(k, {z: [T[r[0]]], como: T[r[1]], r: r[2], a: r[3], b: r[4], c: r[5] >= 0 ? T[r[5]] : '', post: r[6]}); }
  return [...m.values()].map(x => {
    const u = [...new Set(x.z)], rutas = u.filter(z => /^Ruta \d+$/.test(z)).map(z => +z.slice(5)).sort((a, b) => a - b), otros = u.filter(z => !/^Ruta \d+$/.test(z));
    return {...x, z: [...(rutas.length ? [(rutas.length > 1 ? 'Rutas ' : 'Ruta ') + rutas.join(', ')] : []), ...otros].join(', ')};
  });
}
/** Cuándo se puede tener algo: medallas, postgame o el texto que venga. */
const cuando = q => q === 9 ? '<span class="chip post">Postgame</span>' : q === 0 ? 'Desde el principio' : typeof q === 'number' ? `Con ${q} ${q === 1 ? 'medalla' : 'medallas'}` : esc(q);
function objetoHtml(n, abierto) {
  const o = window.GUIA[g.k].o[n]; if (!o) return ''; const [f, ll] = o, hay = f.some(r => r[2] !== ''), pronto = f.find(r => r[2] !== 9);
  const res = !f.length ? (ll.length ? 'solo lo llevan Pokémon salvajes' : 'no he encontrado dónde') : !pronto ? 'postgame' : '';
  return `<details class="objeto"${abierto ? ' open' : ''}><summary>Dónde conseguir: ${esc(n)}${res ? ` <small>${res}</small>` : ''}</summary>${f.length ? `<div class="tabla"><table><thead><tr>${hay ? '<th>Cuándo</th>' : ''}<th>Dónde</th><th>Cómo</th></tr></thead><tbody>${f.map(r => `<tr>${hay ? `<td>${cuando(r[2])}</td>` : ''}<td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div>` : ''}${ll.length ? `<p>A veces lo ${ll.length === 1 ? 'lleva' : 'llevan'} en estado salvaje: ${ll.map(([i, r]) => enlace(i) + ` (${r} %)`).join(', ')}.</p>` : ''}</details>`;
}
/** Objetos que hacen falta para llegar a un Pokémon desde el que sí se encuentra. */
const pideObjetos = id => { const l = []; for (let f = ficha(id); f && !f.r && f.e; f = ficha(f.e[0])) l.push(...(f.e[3] || [])); return l; };
const enlace = id => `<button class="enlace" data-ficha="${id}">${esc(nombre(id))}</button>`;
function objetosHtml(f) {
  const mios = f.e?.[3] || [], luego = [...new Set((f.a || []).flatMap(a => ficha(a).e[3] || []))].filter(n => !mios.includes(n));
  const h = [...mios.map(n => objetoHtml(n, true)), ...luego.map(n => objetoHtml(n, luego.length === 1 && !mios.length))].join('');
  return h && h + (/<td>Con /.test(h) ? '<p class="nota">Las medallas son las que se suelen tener al llegar a ese sitio.</p>' : '');
}
function abrirFicha(id, completa = false) {
  const f = ficha(id); if (!f) return; abierta = id; todas = completa;
  const T = window.GUIA[g.k].t, filas = agrupar(f.r || [], T), ver = completa ? filas : filas.slice(0, 7), [dt, dc] = DIF[f.d];
  const conPct = filas.some(x => x.r && x.r < 100);
  const niv = x => !x.a ? '' : x.a === x.b ? x.a : `${x.a}–${x.b}`, conNiv = filas.some(x => x.a);
  const chips = [f.p && 'Postgame', pideCambio(id) && 'Pide intercambio', ...(f.e ? f.e[2].filter(x => x !== 'Intercambio') : [])].filter(Boolean);
  const i = equipo.indexOf(id);
  dlg.innerHTML = `<div class="ficha-cab"><img alt="" src="${arte(id)}"><div><h2 id="ficha-nombre">${esc(nombre(id))}</h2>${etiquetas(id, g.g)}
      <p class="chips"><span class="dif" style="--d:${dc}">${dt}</span>${chips.map(c => `<span class="chip${c === 'Postgame' ? ' post' : ''}">${esc(c)}</span>`).join('')}</p></div>
      <button class="cerrar" data-cerrar aria-label="Cerrar">×</button></div>
    <div class="ficha-cuerpo"><p class="dif-texto">${DIF_TEXTO[f.d]}${f.p ? ' En este juego solo se consigue tras acabar la historia.' : ''}</p>
    ${f.n ? `<h3>Trucos</h3><ul class="trucos">${f.n.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${llevaArboles(id) ? '<section id="arboles"></section>' : ''}
    ${filas.length ? `<h3>Dónde sale</h3><div class="tabla"><table><thead><tr><th>Lugar</th><th>Cómo</th>${conPct ? '<th class="num">Prob.</th>' : ''}${conNiv ? '<th class="num">Nivel</th>' : ''}</tr></thead><tbody>${ver.map(x => `<tr><td>${esc(x.z)}${x.post && !f.p ? ' <span class="chip post">Postgame</span>' : ''}</td><td>${esc(x.como)}${x.c ? `<small>${esc(x.c)}</small>` : ''}</td>${conPct ? `<td class="num">${x.r && x.r < 100 ? x.r + ' %' : ''}</td>` : ''}${conNiv ? `<td class="num">${niv(x)}</td>` : ''}</tr>`).join('')}</tbody></table></div>
      ${filas.length > ver.length ? `<button class="btn" data-todas>Ver las ${filas.length} formas de conseguirlo</button>` : ''}` : ''}
    ${f.h ? `<h3>Crianza</h3><p>Sale del huevo de ${enlace(f.h[0])}${f.h[1] ? `, que tiene que llevar ${esc(f.h[1])}` : ''}.</p>` : ''}
    ${f.e || f.a ? `<h3>Evolución</h3><ul class="evos">${f.e ? `<li>${f.e[0] ? `Desde ${enlace(f.e[0])}: ` : ''}${esc(f.e[1])}.</li>` : ''}${(f.a || []).map(a => `<li>Pasa a ${enlace(a)}: ${esc(ficha(a).e[1][0].toLowerCase() + ficha(a).e[1].slice(1))}.</li>`).join('')}</ul>${objetosHtml(f)}` : ''}</div>
    <div class="ficha-pie"><button class="btn pri" data-poner="${id}">${i >= 0 ? `Quitar del equipo (${sitio(i)})` : 'Añadir al equipo'}</button></div>`;
  dlg.setAttribute('aria-labelledby', 'ficha-nombre'); if (volver) dlg.querySelector('.ficha-pie').insertAdjacentHTML('afterbegin', '<button class="btn" data-analisis>← Análisis</button>');
  if (!dlg.open) dlg.showModal();
  zonaVista = 0; pintarArboles(id);
  dlg.querySelector('.ficha-cuerpo').scrollTop = 0;
}
dlg.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('cerrar' in d) dlg.close();
  else if ('analisis' in d) abrirAnalisis();
  else if (d.ficha) { if (abierta === null) volver = true; abrirFicha(+d.ficha); }
  else if (d.zona) { zonaVista = +d.zona; pintarArboles(abierta); dlg.querySelector(`[data-zona="${d.zona}"]`).focus({preventScroll: true}); }
  else if ('todas' in d) abrirFicha(abierta, true);
  else if (d.poner) { elegir(+d.poner); dlg.close(); }
});

dlg.addEventListener('close', () => { volver = false; });
dlg.addEventListener('input', e => {
  if (e.target.id !== 'id-tid') return;
  e.target.value = e.target.value.replace(/\D/g, ''); ids[g.k] = e.target.value; zonaVista = 0;
  try { localStorage.setItem('id-entrenador', JSON.stringify(ids)); } catch {}
  pintarArboles(abierta);
});

let g, equipo, activo, extra;

function portada() {
  g = null; document.title = 'Seis y tres: equipos Pokémon por juego';
  document.documentElement.style.removeProperty('--c');
  app.innerHTML = `<header class="intro"><h1>¿A qué juego vas a jugar?</h1><p>Elige la versión y monta tu equipo de 6 titulares y 3 reservas con los Pokémon de ese juego. Cada uno trae su guía: dónde sale, si cuesta encontrarlo, cómo evoluciona y qué trucos tiene.</p></header>` +
    [1,2,3,4,5,6,7,8,9].map(n => `<section class="gen"><h2>${GENS[n]} generación</h2><div class="juegos">${games.filter(x => x.g === n).map(x => {
      const c = leer(x).filter(Boolean).length;
      return `<button class="juego" data-juego="${x.k}" style="--g:${x.c}"><span class="cond">${esc(x.n)}</span><img loading="lazy" alt="" src="${arte(x.m)}">${c ? `<small>${c} de 9</small>` : ''}</button>`;
    }).join('')}</div></section>`).join('');
}

function constructor(juego) {
  g = juego; equipo = leer(g); activo = null; extra = equipo.some(id => id && g.x.includes(id));
  document.title = `Mi equipo en Pokémon ${g.n}`;
  document.documentElement.style.setProperty('--c', g.c);
  const presentes = new Set([...g.r, ...g.x].flatMap(id => tipos(id, g.g)));
  app.innerHTML = `
  <header class="cab"><button class="btn" data-volver>← Juegos</button><img class="mascota" alt="" src="${arte(g.m)}"><h1>Pokémon ${esc(g.n)}</h1>
    <div class="der"><button class="btn" data-vaciar>Vaciar</button><button class="btn" data-copiar>Copiar lista</button><button class="btn pri" data-exportar>Exportar equipo</button></div></header>
  <div class="cuerpo"><aside class="equipo" aria-label="Tu equipo"></aside>
  <section aria-label="Pokémon disponibles">
    <div class="filtros"><input type="search" id="buscar" placeholder="Buscar por nombre" aria-label="Buscar por nombre" autocomplete="off">
      <select id="tipo" aria-label="Filtrar por tipo"><option value="">Todos los tipos</option>${Object.keys(TIPOS).filter(t => presentes.has(+t)).map(t => `<option value="${t}">${TIPOS[t][0]}</option>`).join('')}</select>
      <select id="cuando" aria-label="Filtrar por disponibilidad"><option value="">Todo el juego</option><option value="antes">Antes del postgame</option><option value="solo">Sin intercambiar</option><option value="ambas">Antes del postgame y sin intercambiar</option></select>
      ${g.x.length ? `<label class="check"><input type="checkbox" id="extra" ${extra ? 'checked' : ''}>${g.xl}</label>` : ''}</div>
    <div id="consejos"></div><p class="cuenta"></p><div class="caja" id="caja"></div><div class="fuera"></div>
  </section></div>`;
  pintarEquipo(); pintarCaja();
  cargarGuia(g.k, () => { if (g !== juego) return;
    const j = window.GUIA[g.k].j;
    if (j.length) $('#consejos').innerHTML = `<details class="consejos"><summary>Trucos de Pokémon ${esc(g.n)} (${j.length})</summary><ul>${j.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
    pintarEquipo(); pintarCaja(); });
  scrollTo(0, 0);
}

// ---------- Análisis del equipo: cuándo se tiene a cada uno ----------
const ISLAS = ['1.ª isla, Melemele', '2.ª isla, Akala', '3.ª isla, Ula-Ula', '4.ª isla, Poni', 'Monte Lanakila'], HISUI = ['Pradera Obsidiana', 'Pantanal Carmesí', 'Costa Cobalto', 'Ladera Corona', 'Tundra Alba'], TRAMOS = ['al principio de la historia', 'en el primer tercio de la historia', 'hacia la mitad de la historia', 'en el último tercio de la historia', 'al final de la historia'];
const ritmo = () => window.GUIA?.[g.k]?.h;
/** Etapa en palabras, para meterla en una frase. */
const etapa = e => { const u = ritmo().u; return e === 9 ? 'en el postgame' : u === 'm' ? (e ? `con ${e} ${e === 1 ? 'medalla' : 'medallas'}` : 'antes de la 1.ª medalla') : u === 'i' ? (e === 4 ? 'en el Monte Lanakila, justo antes de la Liga' : `en la ${ISLAS[e]}`) : u === 'z' ? `en ${HISUI[e]}` : TRAMOS[e]; };
/** Lo mismo, detrás de «hasta». */
const hasta = e => { const u = ritmo().u; return e === 9 ? 'el postgame' : u === 'm' ? `tener ${e} medallas` : u === 'i' ? (e === 4 ? 'el Monte Lanakila, justo antes de la Liga' : `la ${ISLAS[e]}`) : u === 'z' ? HISUI[e] : e === 4 ? 'el final de la historia' : TRAMOS[e].replace('en ', ''); };
const y = l => l.length > 1 ? l.slice(0, -1).join(', ') + (/^h?i(?![ae])/i.test(l.at(-1)) ? ' e ' : ' y ') + l.at(-1) : l[0];
/** Pasos hasta un Pokémon, del primero que se consigue al elegido: [{id, e}]. */
function camino(id) {
  const l = []; for (let i = id, f; (f = ficha(i))?.c && !l.some(x => x.id === i);) { l.unshift({id: i, e: f.c[0], via: f.c[1], dato: f.c[2], ob: f.c.slice(3)}); if (!f.c[1] && !(f.e?.[0] && ficha(f.e[0])?.c?.[0] < f.c[0])) break; i = f.c[1] === 2 ? f.h[0] : f.e[0]; }
  return l;
}
const raiz = id => { let i = id; for (let f; (f = ficha(i))?.e?.[0];) i = f.e[0]; return i; };
function analizar() {
  const R = ritmo(), ult = R.n.length - 1, frac = e => e === 9 ? 2 : e / ult;
  const uno = (id, i) => {
    const l = camino(id); if (!l.length) return {id, i};
    // Los bebés salen de un huevo de su propia familia: cuenta desde que se tiene a ellos.
    const desde = l.at(-1).via === 2 ? l.at(-1) : l.find((x, n) => !l.slice(n + 1).some(z => z.via === 2)), fin = l.at(-1), t = [];
    const corte = l.find(x => x.via === 1 && ficha(x.id).e[2].includes('Intercambio') && !/, o usando/.test(ficha(x.id).e[1]));
    const niv = +(ficha(id).e?.[1].match(/nivel (\d+)/)?.[1] || 0), base = nombre(desde.id), yo = nombre(id), f0 = ficha(desde.id), r = desde.via === 0 ? f0.r[desde.dato] : null, T = window.GUIA[g.k].t;
    let tono = '';
    if (desde.e === 9) { tono = 'mal'; t.push('No lo tendrás en toda la aventura: llega en el postgame.'); }
    else {
      if (frac(desde.e) > .65) { tono = 'mal'; t.push(`Llega tarde: ${desde.id === id ? 'no se consigue' : 'ni siquiera ' + base + ' se consigue'} hasta ${hasta(desde.e)}.`); }
      else t.push(`${desde.id === id ? 'Lo tienes' : 'Tienes a ' + base} ${etapa(desde.e)}.`);
      if (fin.e === 9) { tono = 'mal'; t.push(`Hasta el postgame no pasa a ${yo}.`); }
      else if (fin.dato === 1 && fin.via === 1) { tono = 'mal'; t.push(`Evoluciona al nivel ${niv}, y a la Liga se suele llegar hacia el ${R.n[ult]}: harás la aventura con ${nombre(l.at(-2).id)}, salvo que entrenes de más.`); }
      else if (fin.e > desde.e) { if (frac(fin.e) > .65) { tono ||= 'ojo'; t.push(niv && fin.via === 1 ? `Tarda en ser ${yo}: evoluciona al nivel ${niv}, ${etapa(fin.e)}.` : `No pasa a ${yo} hasta ${hasta(fin.e)}.`); } else t.push(`Pasa a ${yo} ${etapa(fin.e)}.`); }
      else if (desde.id !== id && !corte && frac(desde.e) <= .65) t.push(`Ya puede pasar a ${yo} en ese tramo.`);
    }
    // De dónde sale lo que hace falta para evolucionar
    for (const x of l.slice(l.indexOf(desde) + 1)) if (x.ob.length && x.e !== 9) {
      const [n, i_, azar, otra] = x.ob, o = window.GUIA[g.k].o[n], sitio_ = i => i < 0 ? `a veces lo lleva ${nombre(-i)} salvaje` : `${o[0][i][0]} (${o[0][i][1][0].toLowerCase() + o[0][i][1].slice(1)})`;
      t.push(azar ? `Para ser ${nombre(x.id)} necesita ${n}, ${azar === 2 ? 'que está en un DLC' : 'que no es seguro'}: ${sitio_(i_)}.` : `Para ser ${nombre(x.id)} necesita ${n}: ${sitio_(i_)}.`); if (azar) tono ||= 'ojo';
      if (otra !== undefined) t.push(`Antes solo con suerte, dinero o ayuda: ${sitio_(otra)}.`);
    }
    if (corte) { const a = nombre(ficha(corte.id).e[0]); tono ||= 'ojo'; t.push(`Pide intercambio: sin otra persona se queda en ${a}.`); }
    if (r && desde.e !== 9) { const c = r[5] >= 0 ? T[r[5]] : ''; if (/DLC|máscara turquesa/.test(c)) { tono ||= 'ojo'; t.push('Hace falta el DLC.'); } if (r[2] && r[2] < 5) { tono ||= 'ojo'; t.push(`Es muy raro ahí: ${base} sale un ${r[2]} % de las veces (${T[r[0]]}).`); } }
    return {id, i, a: desde.e, b: fin.e, t, tono, base: desde.id, medias: desde.e !== 9 && (fin.e === 9 || (fin.dato === 1 && fin.via === 1))};
  };
  const todos = equipo.map((id, i) => id && uno(id, i)).filter(Boolean), tit = todos.filter(x => x.i < TITULARES), res = todos.filter(x => x.i >= TITULARES), con = tit.filter(x => x.t);
  const n = l => y(l.map(x => nombre(x.id))), general = [];
  // Cuándo está completo
  const post = con.filter(x => x.a === 9), antes = con.filter(x => x.a !== 9), tope = antes.length ? Math.max(...antes.map(x => x.a)) : 9, hechos = antes.length ? Math.max(...antes.map(x => x.medias ? 9 : x.b)) : 9;
  const titular = post.length ? `${post.length === 1 ? 'Un titular no llega' : `${post.length} titulares no llegan`} hasta el postgame` : con.length < tit.length ? 'Faltan datos de algún titular' : hechos === 9 ? 'Alguno no terminará de evolucionar antes de la Liga' : `Titulares al completo ${etapa(hechos)}`;
  if (post.length) general.push(['mal', `${n(post)}: solo en el postgame. Para la historia te ${antes.length === 1 ? 'queda un titular' : `quedan ${antes.length} titulares`}${antes.length ? `, y los tienes todos ${etapa(tope)}` : ''}.`]);
  if (antes.length) {
    if (!post.length && hechos > tope) general.push(['', `Tienes a los seis ${etapa(tope)}, pero alguno todavía sin evolucionar.`]);
    const pronto = antes.filter(x => frac(x.a) <= .13);
    general.push(pronto.length ? ['', `Para empezar tienes a ${y(pronto.map(x => nombre(x.base)))}.`] : ['ojo', `Ninguno se consigue al principio: el primero es ${nombre(antes.reduce((m, x) => x.a < m.a ? x : m).base)}, ${etapa(Math.min(...antes.map(x => x.a)))}. Hasta entonces tendrás que llevar a otros.`]);
    const ultimos = antes.filter(x => x.a === tope && frac(tope) > .65); if (ultimos.length) general.push(['ojo', `${n(ultimos)} ${ultimos.length === 1 ? 'es el último en llegar' : 'son los últimos en llegar'}, ${etapa(tope)}.`]);
    const medias = antes.filter(x => x.medias); if (medias.length) general.push(['ojo', `${n(medias)} no ${medias.length === 1 ? 'terminará' : 'terminarán'} de evolucionar antes de la Liga.`]);
    const tarde = tit.filter(x => x.t && frac(x.a) > .65), cubre = res.filter(x => x.t && frac(x.a) <= .65);
    if (tarde.length) general.push(cubre.length ? ['', `Mientras llegan los que tardan, puedes tirar de la reserva: ${y(cubre.map(x => `${nombre(x.base)} (${etapa(x.a)})`))}.`] : ['ojo', `La reserva ${res.length ? 'también llega tarde' : 'está vacía'}: te vendría bien alguien de las primeras zonas para cubrir a ${n(tarde)}.`]);
  }
  // Solo se puede tener uno
  const num_ = id => mons[id].s;
  for (const [gr, que] of R.s) { const l = todos.filter(x => x.t && gr.includes(num_(raiz(x.id))) && gr.includes(num_(x.base)) && ficha(x.base).r?.[ficha(x.base).c[2]] && /egalo|nicial/.test(window.GUIA[g.k].t[ficha(x.base).r[ficha(x.base).c[2]][1]])); if (new Set(l.map(x => num_(raiz(x.id)))).size > 1) general.unshift(['mal', `${n(l)} no pueden ir juntos sin intercambiar: ${que} es solo uno por partida.`]); }
  for (const sp of R.x || []) { const l = todos.filter(x => num_(raiz(x.id)) === sp); if (l.length > 1) general.unshift(['mal', `${n(l)} no pueden ir juntos sin intercambiar: en este juego solo hay un ${nombre(raiz(l[0].id))}.`]); }
  return {titular, general, todos, ult};
}
const TONO = {mal: 'Problema', ojo: 'Ojo', '': ''};
function abrirAnalisis() {
  const A = analizar(), u = ritmo().u, cols = A.ult + 2, pos = e => e === 9 ? A.ult + 1 : e, marca = i => i === A.ult + 1 ? 'Post' : u === 'm' || u === 'i' ? i : i + 1;
  abierta = null; dlg.setAttribute('aria-labelledby', 'ana-titulo');
  const barra = x => x.t ? `<div class="pista" style="--n:${cols}" aria-hidden="true">${Array.from({length: cols}, (_, i) => `<i class="${i >= pos(x.b) ? 'ya' : i >= pos(x.a) ? 'pre' : ''}">${marca(i)}</i>`).join('')}</div>` : '';
  const filaA = x => `<li class="ana"><img alt="" src="${arte(x.id)}"><div><p class="ana-nom"><button class="enlace" data-ficha="${x.id}">${esc(nombre(x.id))}</button>${x.tono ? `<span class="tono ${x.tono}">${x.tono === 'mal' ? 'Llega tarde' : 'Ojo'}</span>` : ''}</p>${barra(x)}<p>${esc(x.t ? x.t.join(' ') : 'No tengo datos fiables de cuándo se consigue en este juego.')}</p></div></li>`;
  const grupo = (t, l) => l.length ? `<h3>${t}</h3><ul class="anas">${l.map(filaA).join('')}</ul>` : '';
  const eje = {m: 'Los números son las medallas que llevas', i: 'Los números son las islas que has completado', z: 'Los números son las zonas de Hisui, en orden: ' + HISUI.join(', '), h: 'Los números son los tramos de la historia, del principio al final'}[u];
  dlg.innerHTML = `<div class="ficha-cab"><div><h2 id="ana-titulo">${esc(A.titular)}</h2><p class="ana-sub">Análisis de tu equipo en Pokémon ${esc(g.n)}</p></div><button class="cerrar" data-cerrar aria-label="Cerrar">×</button></div>
    <div class="ficha-cuerpo"><ul class="avisos">${A.general.map(([k, t]) => `<li class="${k}">${k ? `<strong>${TONO[k]}:</strong> ` : ''}${esc(t)}</li>`).join('')}</ul>
    <p class="leyenda"><span><i class="l-pre"></i>Tienes a la familia, sin evolucionar</span><span><i class="l-ya"></i>Tienes al elegido</span></p><p class="nota">${eje}.</p>
    ${grupo('Titulares', A.todos.filter(x => x.i < TITULARES))}${grupo('Reserva', A.todos.filter(x => x.i >= TITULARES))}
    <p class="nota">Son momentos aproximados: lo más pronto que se suele poder, siguiendo el orden normal de la historia y con un equipo de nivel medio.${/^escarlata|^purpura/.test(g.k) ? ' Aquí el mapa es abierto: he usado el orden recomendado por nivel.' : /^diamante-|^perla-/.test(g.k) ? ' En las Grutas del Subsuelo salen más especies según avanzas, así que alguna puede tardar más de lo que pone.' : ''}</p></div>`;
  if (!dlg.open) dlg.showModal(); dlg.querySelector('.ficha-cuerpo').scrollTop = 0;
}
/** Resumen al lado del equipo, cuando están los seis titulares. */
const resumen = () => ritmo() && equipo.slice(0, TITULARES).every(Boolean) ? `<div class="resumen"><h3>${esc(analizar().titular)}</h3><button class="btn" data-analisis>Ver análisis del equipo</button></div>` : '';

/** Lo que hay que tener en cuenta de los elegidos. */
function plan() {
  const l = equipo.filter(Boolean).map(id => { const f = ficha(id); if (!f) return null;
    const a = [f.p && 'postgame', pideCambio(id) && 'intercambio', ...pideObjetos(id).map(esc), f.d === 'muydificil' && 'muy difícil', f.n && 'tiene truco'].filter(Boolean);
    return a.length ? `<li><button class="enlace" data-ficha="${id}">${esc(nombre(id))}</button>: ${a.join(', ')}</li>` : null; }).filter(Boolean);
  return l.length ? `<div class="plan"><h3>A tener en cuenta</h3><ul>${l.join('')}</ul></div>` : '';
}

function pintarEquipo() {
  const h = i => {
    const id = equipo[i], a = activo === i ? ' activo' : '';
    return id
      ? `<div class="hueco${a}"><button class="pieza" data-hueco="${i}" aria-pressed="${activo === i}" aria-label="${sitio(i)}: ${esc(nombre(id))}"><img alt="" src="${arte(id)}"><span class="nom">${nombreHtml(id)}</span></button><button class="quitar" data-quitar="${i}" aria-label="Quitar a ${esc(nombre(id))}">×</button></div>`
      : `<div class="hueco vacio${a}"><button class="pieza" data-hueco="${i}" aria-pressed="${activo === i}" aria-label="${sitio(i)}, vacío"><b>+</b><span class="txt">${sitio(i)}</span></button></div>`;
  };
  const t = equipo.slice(0, TITULARES).filter(Boolean).length, r = equipo.slice(TITULARES).filter(Boolean).length;
  const ayuda = activo !== null
    ? (equipo[activo] ? `Elige otro Pokémon para sustituir a ${nombre(equipo[activo])}, o pulsa otro hueco para intercambiarlos.` : `El próximo que elijas irá a ${sitio(activo)}.`)
    : t + r === TOTAL ? 'Equipo completo. Pulsa uno para sustituirlo o cambiarlo de sitio.' : 'Pulsa un Pokémon de la lista para añadirlo al primer hueco libre.';
  $('.equipo').innerHTML = `<h2>Titulares <span>${t}/6</span></h2><div class="huecos">${[0,1,2,3,4,5].map(h).join('')}</div>
    <h2>Reserva <span>${r}/3</span></h2><div class="huecos reserva">${[6,7,8].map(h).join('')}</div><p class="ayuda">${esc(ayuda)}</p>${resumen()}${plan()}`;
  $('[data-vaciar]').disabled = $('[data-copiar]').disabled = $('[data-exportar]').disabled = !(t + r);
}

function marcar() {
  app.querySelectorAll('#caja .elige').forEach(b => {
    const i = equipo.indexOf(+b.dataset.mon), m = b.parentElement;
    m.classList.toggle('puesto', i >= 0); b.setAttribute('aria-pressed', i >= 0);
    if (i >= 0) m.dataset.sitio = sitio(i); else delete m.dataset.sitio;
  });
}

function pintarCaja() {
  const q = plano($('#buscar').value.trim()), t = +$('#tipo').value;
  const w = $('#cuando').value;
  const pasa = id => (!q || plano(nombre(id)).includes(q)) && (!t || tipos(id, g.g).includes(t));
  const cuando = id => { const f = w && ficha(id); return !f || !((w !== 'solo' && f.p) || (w !== 'antes' && pideCambio(id))); };
  const total = extra ? [...g.r, ...g.x] : g.r, lista = total.filter(id => pasa(id) && cuando(id));
  $('.cuenta').textContent = lista.length === total.length ? `${total.length} Pokémon disponibles` : `${lista.length} de ${total.length} Pokémon disponibles`;
  $('#caja').innerHTML = lista.map(id => { const d = etiqueta(id), f = ficha(id); return `<div class="mon"><button class="elige" data-mon="${id}">${sprite(id, g)}<span class="nom">${nombreHtml(id)}</span>${etiquetas(id, g.g)}</button>${d ? `<button class="guia" data-ficha="${id}" aria-label="Cómo conseguir a ${esc(nombre(id))}: ${d[0]}${f.p ? ', postgame' : ''}"><span style="color:${d[1]}">${d[0]}</span>${f.p ? '<i>Post</i>' : pideCambio(id) ? '<i>Interc.</i>' : ''}</button>` : ''}</div>`; }).join('');
  const pareja = games.find(x => x.k === g.p), alli = new Set(pareja ? [...pareja.r, ...pareja.x] : []);
  const no = g.no.filter(pasa);
  $('.fuera').innerHTML = no.length ? `<h2>No se consiguen en ${esc(g.n)}</h2><p>Aparecen en la Pokédex de la región, pero aquí solo llegan por intercambio, transferencia o evento.</p>
    <div class="caja">${no.map(id => `<div class="mon">${sprite(id, g)}<span class="nom">${nombreHtml(id)}</span><span class="donde">${alli.has(id) ? 'En ' + esc(pareja.n) : 'En otros juegos o evento'}</span></div>`).join('')}</div>` : '';
  if (!lista.length) $('#caja').innerHTML = `<p class="nada" style="grid-column:1/-1">Ningún Pokémon disponible coincide con la búsqueda.</p>`;
  marcar();
}

function cambio() {
  if (equipo.some(Boolean)) guardado[g.k] = equipo; else delete guardado[g.k];
  guardar(); pintarEquipo(); marcar();
}

function elegir(id) {
  const ya = equipo.indexOf(id);
  if (ya >= 0) {
    if (activo !== null && activo !== ya) { [equipo[ya], equipo[activo]] = [equipo[activo], id]; }
    else equipo[ya] = null;
    activo = null; return cambio();
  }
  const i = activo ?? equipo.indexOf(null);
  if (i < 0) return avisar('El equipo está completo. Pulsa primero a quién quieres sustituir.');
  equipo[i] = id; activo = null; cambio();
}

function pulsarHueco(i) {
  if (activo === null) activo = i;
  else if (activo === i) activo = null;
  else if (equipo[activo] || equipo[i]) { [equipo[activo], equipo[i]] = [equipo[i], equipo[activo]]; activo = null; cambio(); }
  else activo = i;
  pintarEquipo();
  $(`[data-hueco="${i}"]`).focus({preventScroll: true});
}

async function exportar() {
  const codigo = `Equipo Pokémon ${g.n}: ${equipo.map(id => id ? mons[id].s + (FORMAS[mons[id].f] || '') : 0).join()}`;
  try { await navigator.clipboard.writeText(codigo); avisar('Código copiado. Pégalo en PokéColección: Carpetas > Importar equipo'); }
  catch { prompt('Copia este código y pégalo en PokéColección: Carpetas > Importar equipo', codigo); }
}

async function copiar() {
  const l = a => a.filter(Boolean).map(id => '- ' + nombre(id)).join('\n') || '- (vacío)';
  const txt = `Pokémon ${g.n}\n\nTitulares\n${l(equipo.slice(0, 6))}\n\nReserva\n${l(equipo.slice(6))}`;
  try { await navigator.clipboard.writeText(txt); avisar('Lista copiada'); }
  catch { avisar('El navegador no ha permitido copiar el equipo'); }
}

app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.juego) location.hash = d.juego;
  else if ('volver' in d) location.hash = '';
  else if ('analisis' in d) abrirAnalisis();
  else if (d.ficha) abrirFicha(+d.ficha);
  else if (d.mon) elegir(+d.mon);
  else if (d.quitar) { equipo[+d.quitar] = null; activo = null; cambio(); $(`[data-hueco="${d.quitar}"]`).focus({preventScroll: true}); }
  else if (d.hueco) pulsarHueco(+d.hueco);
  else if ('vaciar' in d) { if (confirm('¿Vaciar el equipo de este juego?')) { equipo.fill(null); activo = null; cambio(); } }
  else if ('copiar' in d) copiar();
  else if ('exportar' in d) exportar();
});
app.addEventListener('input', e => {
  if (e.target.id === 'extra') extra = e.target.checked;
  if (g) pintarCaja();
});

const ruta = () => { dlg.close(); const j = games.find(x => x.k === location.hash.slice(1)); j ? constructor(j) : portada(); };
addEventListener('hashchange', ruta);
ruta();
})();
