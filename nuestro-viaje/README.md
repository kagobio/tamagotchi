# Nuestro Viaje

Juego PWA interactivo, con fondos pintados por código (acuarela, grano de papel) y un acertijo por capítulo (campanas, faroles, combinación, parejas de espíritus, constelación) sobre el tiempo juntos. Sin dependencias: todo se dibuja por código en un canvas, el sonido se genera con WebAudio y funciona sin conexión.

## Personalizar
Edita `config.js`: nombres, fecha de inicio, los recuerdos de cada capítulo (texto, fecha y foto opcional en `fotos/`) y la carta final.

## Probar
```sh
cd nuestro-viaje && python3 -m http.server 8080
```
Abre `http://localhost:8080`. Para saltar a un capítulo: `?cap=2` (0 a 4), y `&all=1` para tenerlo completo.

## Instalar en el móvil
Publícalo en cualquier hosting estático con HTTPS (GitHub Pages, Netlify…) y en el móvil: "Añadir a pantalla de inicio".

## Controles
Mantén pulsado para caminar hacia ese lado · toca para saltar · toca faroles y hollines · teclado: flechas y espacio.
