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
function cargarGuia(k, listo) {
  if (window.GUIA?.[k]) return listo();
  const s = document.createElement('script'); s.src = `guia/${k}.js`; s.onload = listo;
  s.onerror = () => { if (g?.k === k) avisar('No se ha podido cargar la guía de este juego'); };
  document.head.append(s);
}

const dlg = document.createElement('dialog'); dlg.className = 'ficha'; dlg.setAttribute('aria-labelledby', 'ficha-nombre'); document.body.append(dlg);
let abierta = null, todas = false;
/** Junta los sitios donde sale igual: «Rutas 29, 30 y 31». */
function agrupar(filas, T) {
  const m = new Map;
  for (const r of filas) { const k = [r[1], r[2], r[5], r[6] || 0].join(); const x = m.get(k); if (x) { x.z.push(T[r[0]]); if (r[3]) { x.a = Math.min(x.a, r[3]); x.b = Math.max(x.b, r[4]); } } else m.set(k, {z: [T[r[0]]], como: T[r[1]], r: r[2], a: r[3], b: r[4], c: r[5] >= 0 ? T[r[5]] : '', post: r[6]}); }
  return [...m.values()].map(x => {
    const u = [...new Set(x.z)], rutas = u.filter(z => /^Ruta \d+$/.test(z)).map(z => +z.slice(5)).sort((a, b) => a - b), otros = u.filter(z => !/^Ruta \d+$/.test(z));
    return {...x, z: [...(rutas.length ? [(rutas.length > 1 ? 'Rutas ' : 'Ruta ') + rutas.join(', ')] : []), ...otros].join(', ')};
  });
}
const enlace = id => `<button class="enlace" data-ficha="${id}">${esc(nombre(id))}</button>`;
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
    ${filas.length ? `<h3>Dónde sale</h3><div class="tabla"><table><thead><tr><th>Lugar</th><th>Cómo</th>${conPct ? '<th class="num">Prob.</th>' : ''}${conNiv ? '<th class="num">Nivel</th>' : ''}</tr></thead><tbody>${ver.map(x => `<tr><td>${esc(x.z)}${x.post && !f.p ? ' <span class="chip post">Postgame</span>' : ''}</td><td>${esc(x.como)}${x.c ? `<small>${esc(x.c)}</small>` : ''}</td>${conPct ? `<td class="num">${x.r && x.r < 100 ? x.r + ' %' : ''}</td>` : ''}${conNiv ? `<td class="num">${niv(x)}</td>` : ''}</tr>`).join('')}</tbody></table></div>
      ${filas.length > ver.length ? `<button class="btn" data-todas>Ver las ${filas.length} formas de conseguirlo</button>` : ''}` : ''}
    ${f.h ? `<h3>Crianza</h3><p>Sale del huevo de ${enlace(f.h[0])}${f.h[1] ? `, que tiene que llevar ${esc(f.h[1])}` : ''}.</p>` : ''}
    ${f.e || f.a ? `<h3>Evolución</h3><ul class="evos">${f.e ? `<li>${f.e[0] ? `Desde ${enlace(f.e[0])}: ` : ''}${esc(f.e[1])}.</li>` : ''}${(f.a || []).map(a => `<li>Pasa a ${enlace(a)}: ${esc(ficha(a).e[1][0].toLowerCase() + ficha(a).e[1].slice(1))}.</li>`).join('')}</ul>` : ''}</div>
    <div class="ficha-pie"><button class="btn pri" data-poner="${id}">${i >= 0 ? `Quitar del equipo (${sitio(i)})` : 'Añadir al equipo'}</button></div>`;
  if (!dlg.open) dlg.showModal();
  dlg.querySelector('.ficha-cuerpo').scrollTop = 0;
}
dlg.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('cerrar' in d) dlg.close();
  else if (d.ficha) abrirFicha(+d.ficha);
  else if ('todas' in d) abrirFicha(abierta, true);
  else if (d.poner) { elegir(+d.poner); dlg.close(); }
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

/** Lo que hay que tener en cuenta de los elegidos. */
function plan() {
  const l = equipo.filter(Boolean).map(id => { const f = ficha(id); if (!f) return null;
    const a = [f.p && 'postgame', pideCambio(id) && 'intercambio', f.d === 'muydificil' && 'muy difícil', f.n && 'tiene truco'].filter(Boolean);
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
    <h2>Reserva <span>${r}/3</span></h2><div class="huecos reserva">${[6,7,8].map(h).join('')}</div><p class="ayuda">${esc(ayuda)}</p>${plan()}`;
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
