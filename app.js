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

let g, equipo, activo, extra;

function portada() {
  g = null; document.title = 'Seis y tres: equipos Pokémon por juego';
  document.documentElement.style.removeProperty('--c');
  app.innerHTML = `<header class="intro"><h1>¿A qué juego vas a jugar?</h1><p>Elige la versión y monta tu equipo: 6 titulares y 3 reservas, solo con los Pokémon que se consiguen en ese juego.</p></header>` +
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
      ${g.x.length ? `<label class="check"><input type="checkbox" id="extra" ${extra ? 'checked' : ''}>${g.xl}</label>` : ''}</div>
    <p class="cuenta"></p><div class="caja" id="caja"></div><div class="fuera"></div>
  </section></div>`;
  pintarEquipo(); pintarCaja();
  scrollTo(0, 0);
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
    <h2>Reserva <span>${r}/3</span></h2><div class="huecos reserva">${[6,7,8].map(h).join('')}</div><p class="ayuda">${esc(ayuda)}</p>`;
  $('[data-vaciar]').disabled = $('[data-copiar]').disabled = $('[data-exportar]').disabled = !(t + r);
}

function marcar() {
  app.querySelectorAll('#caja .mon').forEach(b => {
    const i = equipo.indexOf(+b.dataset.mon);
    b.classList.toggle('puesto', i >= 0); b.setAttribute('aria-pressed', i >= 0);
    if (i >= 0) b.dataset.sitio = sitio(i); else delete b.dataset.sitio;
  });
}

function pintarCaja() {
  const q = plano($('#buscar').value.trim()), t = +$('#tipo').value;
  const pasa = id => (!q || plano(nombre(id)).includes(q)) && (!t || tipos(id, g.g).includes(t));
  const total = extra ? [...g.r, ...g.x] : g.r, lista = total.filter(pasa);
  $('.cuenta').textContent = lista.length === total.length ? `${total.length} Pokémon disponibles` : `${lista.length} de ${total.length} Pokémon disponibles`;
  $('#caja').innerHTML = lista.map(id => `<button class="mon" data-mon="${id}">${sprite(id, g)}<span class="nom">${nombreHtml(id)}</span>${etiquetas(id, g.g)}</button>`).join('');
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

const ruta = () => { const j = games.find(x => x.k === location.hash.slice(1)); j ? constructor(j) : portada(); };
addEventListener('hashchange', ruta);
ruta();
})();
