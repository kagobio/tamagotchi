# Nuestro Viaje

Juego PWA sobre una historia de pareja: cinco capítulos (Madrid, en moto, Granada, Legazpi y casa) con un acertijo en cada uno (campanas, constelación, faroles, combinación y parejas). Sin dependencias: ilustración vectorial en canvas, música generada con WebAudio y funciona sin conexión.

## Personalizar
`config.js` lleva textos de ejemplo. Para los de verdad crea `historia.js` (git lo ignora, así no se publica) con `window.HISTORIA = { inicio, titulo, subtitulo, gatos, capitulos, cartaFinal }`. Las fotos van en `fotos/`, también ignorada.

## Código
- `art.js`: escenarios por capas · `people.js`: personajes, moto y gatos · `puzzles.js`: acertijos · `game.js`: motor

## Probar
```sh
cd nuestro-viaje && python3 -m http.server 8080
```
Para saltar a un capítulo: `?cap=2` (0 a 4).

## Instalar en el móvil
Súbelo a un hosting estático con HTTPS y, en el móvil, «Añadir a pantalla de inicio».

## Controles
En el móvil, botones en pantalla: flechas para caminar, salto y mano para usar lo que haya cerca. Los acertijos y los gatos se tocan directamente. Teclado: flechas, espacio y Enter.

## Aspecto pintado

- `pintura/`: escenarios. `pintura.js` los monta por capas y anima las figuras por piezas.
- `personajes/` (ignorado por git): `tronco.webp`, `zapato.webp`, `retrato.webp`, `rubio.webp`, `lola.webp`. Sin esa carpeta, el juego usa las figuras dibujadas de `people.js`.
- Al acabar la historia se puede pasear libremente entre las zonas con el mapa.

## Personajes 3D

`figuras3d.js` dibuja a la pareja (y la moto) con three.js: esqueleto, movimiento capturado de andar, correr, reposo y baile, y cinemática inversa para ir de la mano y agarrar el manillar. Se compila desde `fuente/figuras3d.js` con esbuild. Los cuerpos y movimientos parten de Microsoft Rocketbox (MIT, ver `fuente/`).

El modelo y sus texturas están en `personajes/`, que no se sube al repositorio. Sin esa carpeta el juego usa las figuras dibujadas de `people.js`. Las texturas van incrustadas en `personajes/texturas.js`.

## Minijuego de tacos

`takos.js`: 30 segundos para comer tacos de un plato giratorio. Se activa en el recuerdo que tenga `juego: "tacos"` y `rotulo` en `historia.js`; después se repite tocando la fachada.

## Escenarios y rendimiento

- `escena.js`: los fondos y edificios son láminas que se pintan una vez y solo se desplazan. Las figuras 3D van en su propio lienzo, entre uno de detrás (`#c`) y otro de delante (`#c2`). Si el móvil no llega, la resolución baja sola.
- `lugares.js`: monumentos y objetos con los que se puede interactuar. Las imágenes de `lugares/` salen de modelos 3D propios.
- En `historia.js`, cada capítulo puede llevar `lugares: [[x, nombre, zona]]` para el cartel de dónde se está, y `metro`, `portal` o `placa` para los rótulos.
