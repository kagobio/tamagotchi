// Textos de ejemplo. Para personalizar el juego sin publicar nada privado, crea al lado un
// archivo historia.js (git lo ignora) con: window.HISTORIA = { inicio, gatos, capitulos, cartaFinal };
// Lo que pongas ahí sustituye a lo de aquí.
window.CONFIG = {
  inicio: "2024-01-01T00:00:00",
  titulo: "Nuestro Viaje",
  subtitulo: "Una historia para jugarla juntos",
  gatos: { naranja: "Gato naranja", negro: "Gato negro" },
  // Un minijuego por tema. El último recuerdo de cada capítulo aparece al resolverlo. foto: ruta opcional.
  // Un capítulo puede abrir con un chat (o enseñarlo tras un recuerdo, con tras: n): chat: { app, nombre, mensajes: [["ella", "…"], ["el", "…"]], nota }
  capitulos: ["madrid|Madrid", "tribunal|La primera cita", "moto|En moto", "prosperidad|El desayuno", "granada|Granada", "legazpi|El barrio", "dolomitas|Dolomitas", "boda|La boda", "casa|La casa"].map(x => {
    const [tema, titulo] = x.split("|");
    return { tema, titulo, subtitulo: "", recuerdos: [1, 2, 3].map(n => ({ titulo: "Recuerdo " + n, fecha: "", texto: "Escribe aquí este recuerdo.", foto: "" })) };
  }),
  // Contado al caminar: antes: ["…"] se oye al acercarse al recuerdo y voz: ["…"] después. La tarjeta (texto) queda para los que llevan foto.
  // Epílogo tras la sorpresa: sorpresa: { …, concierto: { antes, titulo, fecha, rotulo, texto, desde, golpe, bpm } }
  // Sorpresa opcional al acabar, dentro de un regalo: sorpresa: { titulo, texto, carta | video | audio | foto | vale: "…" }
  cartaFinal: "Escribe aquí tu carta."
};
