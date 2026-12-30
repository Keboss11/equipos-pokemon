# Equipos Pokémon por juego

Elige un juego de Pokémon y monta tu equipo, 6 titulares y 3 reservas, solo con los Pokémon que se consiguen en esa versión.

**Web:** https://keboss11.github.io/equipos-pokemon/

Es una web estática, sin instalación ni compilación: basta con abrir `index.html`. Los equipos se guardan en el navegador.

Cada Pokémon tiene su ficha: dónde sale y con qué probabilidad, si es difícil, cómo evoluciona en ese juego, si hay que esperar al postgame y qué trucos tiene.

Con los seis titulares puestos sale un análisis del equipo: cuándo tendrás a cada uno, quién llega tarde y quiénes no pueden ir juntos.

## Datos

- `datos.js`: qué hay en cada juego. Se genera con `node tools/generar-datos.mjs` (Node 22 o superior).
- `guia/`: una guía por juego, que se carga al abrirlo. Se genera con `node tools/generar-guia.mjs`.
- `tools/guia/ritmo.mjs`: en qué momento de la aventura se llega a cada zona, escrito a mano. `node tools/generar-ritmo.mjs` lo aplica a `guia/`; hay que ejecutarlo siempre después de `generar-guia.mjs`.
- `tools/guia/objetos.mjs`: dónde, cómo y cuándo se consigue cada objeto de evolución. Los sitios vienen de `objetos.json`, que genera `leer-objetos.py`.
- `guia/arboles.js`: planos con los árboles de Golpe Cabeza y qué decide cada uno según el ID de entrenador. Se genera con `python tools/guia/arboles.py`, a partir de los desensamblados de [pret](https://github.com/pret).
- `tools/guia/trucos.mjs`: los trucos, escritos a mano. Es el sitio donde añadir o corregir uno.
- `tools/guia/textos.mjs`: traducciones y zonas de postgame.

Diamante Brillante, Perla Reluciente, Leyendas: Arceus, Escarlata, Púrpura y Leyendas: Z-A no tienen porcentajes: para esos juegos la fuente solo da las zonas.

Datos e imágenes de [PokéAPI](https://pokeapi.co); exclusivos de cada versión y ubicaciones de los juegos más recientes, de [Serebii](https://www.serebii.net); nombres oficiales de los lugares, de [PKHeX](https://github.com/kwsch/PKHeX). Proyecto de aficionado, sin relación con Nintendo, Game Freak ni The Pokémon Company.
