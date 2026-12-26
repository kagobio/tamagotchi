# Nuestro Viaje

Juego PWA sobre una historia de pareja: nueve capítulos (Madrid, la primera cita, en moto, el desayuno, Granada, Legazpi, Dolomitas, una boda y casa) por lugares recreados en 3D, con once minijuegos. Sin servidor: gráficos con canvas y WebGL, música generada con WebAudio y funciona sin conexión.

## Personalizar
`config.js` lleva textos de ejemplo. Para los de verdad crea `historia.js` (git lo ignora, así no se publica) con `window.HISTORIA = { inicio, titulo, subtitulo, gatos, capitulos, cartaFinal }`. Las fotos van en `fotos/`, también ignorada.

## Código
- `art.js`: escenarios por capas · `people.js`: personajes, moto y gatos · `retos.js` y `takos.js`: minijuegos · `game.js`: motor

## Probar
```sh
cd nuestro-viaje && python3 -m http.server 8080
```
Para saltar a un capítulo: `?cap=2` (0 a 8).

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

`retos.js`: metro (girar vías), brindis (servir hasta la marca y chocar las copas), cuadros (recomponerlos), moto (Madrid de noche), churros (sacarlos en su punto), flamenco (palmas y tacón en el compás de doce), torre (apilar cajas), curvas (puerto de montaña en furgoneta; la carretera se dobla en el sombreador de vértices), baile (repetir los pasos) y gatos (reflejos). Comparten portada, cuenta atrás, marcador, estrellas y récord. Un recuerdo lo pide con `juego: "churros"`.

## Escenarios

- `escenas/<tema>.js`: cada lugar está modelado y renderizado con trazado de rayos en láminas con transparencia, cada una a su distancia real en metros. El suelo va aparte, visto desde arriba, con un detalle de pavimento que se repite. `ruta.js` y `puerto.js` son las piezas de los juegos de conducir.
- `fuente/calle3d.js` coloca las láminas con three.js y las mira con la misma cámara con la que se renderizaron, así que el paralaje es el real. Se compila dentro de `figuras3d.js`. La pareja camina por el plano z = 0 (126 unidades por metro).
- `fuente/escenas/`: los modelos, en Python para Blender (`bpy`). `python e_madrid.py v 11` da una vista previa en el metro 11, `python e_madrid.py r` renderiza todas las láminas y `python empaqueta.py ../../escenas madrid` las empaqueta (`empaqueta2.py`, las de los juegos). Los recursos externos van en `fuente/escenas/as/`, que no está en el repositorio.
- `escena.js` decide qué capas se ven y pinta los rótulos de `historia.js` (`rotulo`, `portal`, `placa`). Sin WebGL se usan las pinturas de `pintura/`. Si el móvil no llega, la resolución baja sola.
- `lugares.js`: objetos con los que se puede interactuar. `mapa/`: miniaturas del mapa.
- En `historia.js`, cada capítulo puede llevar `lugares: [[x, nombre, zona]]` para el nombre de dónde se está.

## Créditos de los escenarios

- Coches y autobús: modelos de [gazebo_models](https://github.com/osrf/gazebo_models), de Nathan Koenig, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Con otros colores y rotulación.
- Iluminación ambiental: HDRI de [Poly Haven](https://polyhaven.com) (CC0). Árboles: [ez-tree](https://github.com/dgreenheck/ez-tree) (MIT).
