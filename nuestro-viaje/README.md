# Nuestro Viaje

Juego PWA sobre una historia de pareja: seis capítulos (Madrid, en moto, Granada, Legazpi, Dolomitas y casa) por calles en 3D, con ocho minijuegos. Sin servidor: gráficos con canvas y WebGL, música generada con WebAudio y funciona sin conexión.

## Personalizar
`config.js` lleva textos de ejemplo. Para los de verdad crea `historia.js` (git lo ignora, así no se publica) con `window.HISTORIA = { inicio, titulo, subtitulo, gatos, capitulos, cartaFinal }`. Las fotos van en `fotos/`, también ignorada.

## Código
- `art.js`: escenarios por capas · `people.js`: personajes, moto y gatos · `retos.js` y `takos.js`: minijuegos · `game.js`: motor

## Probar
```sh
cd nuestro-viaje && python3 -m http.server 8080
```
Para saltar a un capítulo: `?cap=2` (0 a 5).

## Instalar en el móvil
Súbelo a un hosting estático con HTTPS y, en el móvil, «Añadir a pantalla de inicio».

## Controles
En el móvil, botones en pantalla: flechas para caminar, salto y mano para usar lo que haya cerca. Los minijuegos se juegan tocando la pantalla. Teclado: flechas, espacio y Enter.

## Aspecto pintado

- `pintura/`: escenarios. `pintura.js` los monta por capas y anima las figuras por piezas.
- `personajes/` (ignorado por git): `tronco.webp`, `zapato.webp`, `retrato.webp`, `rubio.webp`, `lola.webp`. Sin esa carpeta, el juego usa las figuras dibujadas de `people.js`.
- Al acabar la historia se puede pasear libremente entre las zonas con el mapa.

## Personajes 3D

`figuras3d.js` dibuja a la pareja (y la moto) con three.js: esqueleto, movimiento capturado de andar, correr, reposo y baile, y cinemática inversa para ir de la mano y agarrar el manillar. Se compila desde `fuente/figuras3d.js` con esbuild. Los cuerpos y movimientos parten de Microsoft Rocketbox (MIT, ver `fuente/`).

El modelo y sus texturas están en `personajes/`, que no se sube al repositorio. Sin esa carpeta el juego usa las figuras dibujadas de `people.js`. Las texturas van incrustadas en `personajes/texturas.js`.

## Minijuego de tacos

`takos.js`: 30 segundos para comer tacos de un plato giratorio. Se activa en el recuerdo que tenga `juego: "tacos"` y `rotulo` en `historia.js`; después se repite tocando la fachada.

## Minijuegos

`retos.js`: metro (girar vías), cuadros (recomponerlos), moto (carrera nocturna en 3D), guitarra (ritmo), torre (apilar cajas), curvas (puerto de montaña en furgoneta; la carretera se dobla en el sombreador de vértices) y gatos (reflejos). Comparten portada, cuenta atrás y estrellas. Cada uno es un objeto con `nueva`, `toca`, `tecla`, `update` y `draw`. Qué juego guarda cada recuerdo se decide en `RETO`, en `game.js`.

## Escenarios y rendimiento

- `fuente/calle3d.js` construye las calles en metros con three.js, a partir de los edificios de `fuente/monumentos.js`; se compila dentro de `figuras3d.js`. La pareja camina por el plano z = 0, que coincide con las coordenadas 2D del juego (126 unidades por metro). Las piezas se unen por material y las sombras se calculan una sola vez.
- `escena.js`: decide qué capas se ven. La casa, y las calles si no hay WebGL, usan láminas pintadas. Si el móvil no llega, la resolución baja sola.
- `lugares.js`: monumentos y objetos con los que se puede interactuar.
- `mapa/`: capturas de cada escenario para el mapa.
- En `historia.js`, cada capítulo puede llevar `lugares: [[x, nombre, zona]]` para el nombre de dónde se está, y `metro`, `portal` o `placa` para los rótulos.
