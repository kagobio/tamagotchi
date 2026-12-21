// ✏️ PERSONALIZA AQUÍ: nombres, fecha de inicio, recuerdos y carta.
// Todo lo que aparece en el juego sale de este archivo.
window.CONFIG = {
  tuNombre: "Tú",
  ellaNombre: "Mi amor",
  // Fecha en que empezaron (año-mes-díaTHH:MM:SS)
  inicio: "2023-02-14T00:00:00",
  titulo: "Nuestro Viaje",
  subtitulo: "un cuento sobre el tiempo que llevamos juntos",

  // 5 capítulos. Cada recuerdo es una luz que se recoge caminando hasta ella.
  // foto: opcional, ruta a una imagen dentro de /fotos (ej: "fotos/primera-cita.jpg")
  capitulos: [
    {
      tema: "agua", titulo: "El tren sobre el agua", subtitulo: "Cómo nos conocimos",
      recuerdos: [
        { titulo: "El primer hola", fecha: "Febrero 2023", texto: "Aquí cuentas cómo y dónde se conocieron. Cambia este texto en config.js.", foto: "" },
        { titulo: "La primera sonrisa", fecha: "Febrero 2023", texto: "Lo primero que pensaste cuando la viste sonreír.", foto: "" },
        { titulo: "El primer mensaje", fecha: "Febrero 2023", texto: "Ese mensaje que lo cambió todo.", foto: "" }
      ]
    },
    {
      tema: "faroles", titulo: "El pueblo de los faroles", subtitulo: "Nuestras primeras citas",
      recuerdos: [
        { titulo: "Primera cita", fecha: "Marzo 2023", texto: "Dónde fueron, qué comieron, de qué se rieron.", foto: "" },
        { titulo: "Nuestra canción", fecha: "2023", texto: "La canción que siempre nos recuerda al otro.", foto: "" },
        { titulo: "El primer beso", fecha: "2023", texto: "Un momento pequeño que se volvió enorme.", foto: "" }
      ]
    },
    {
      tema: "banos", titulo: "La casa de baños", subtitulo: "Aventuras y viajes",
      recuerdos: [
        { titulo: "Nuestro primer viaje", fecha: "2023", texto: "A dónde fueron y qué fue lo mejor.", foto: "" },
        { titulo: "Día de locos", fecha: "2024", texto: "Ese día que todo salió mal y fue perfecto.", foto: "" },
        { titulo: "Una foto favorita", fecha: "2024", texto: "Una foto que guardas en el corazón.", foto: "" }
      ]
    },
    {
      tema: "bosque", titulo: "El bosque de luciérnagas", subtitulo: "Lo que hemos superado",
      recuerdos: [
        { titulo: "Cuando fue difícil", fecha: "2024", texto: "Los días difíciles que nos hicieron más fuertes.", foto: "" },
        { titulo: "Crecimos juntos", fecha: "2024", texto: "Lo que aprendimos el uno del otro.", foto: "" },
        { titulo: "Elegirnos", fecha: "2025", texto: "Cada día, otra vez.", foto: "" }
      ]
    },
    {
      tema: "estrellas", titulo: "El campo de estrellas", subtitulo: "Hoy y lo que viene",
      recuerdos: [
        { titulo: "Lo que más admiro", fecha: "Hoy", texto: "Lo que más admiras de ella.", foto: "" },
        { titulo: "Un sueño juntos", fecha: "Mañana", texto: "Lo que sueñas construir a su lado.", foto: "" },
        { titulo: "Una promesa", fecha: "Siempre", texto: "Lo que le prometes.", foto: "" }
      ]
    }
  ],

  cartaFinal: "Gracias por cada día de este viaje.\n\nEscribe aquí tu carta final: lo que sientes, lo que agradeces y lo que viene.\n\nTe quiero.",

  // Colores de los personajes
  colores: { elPelo: "#3a2a22", elRopa: "#4f7fb5", ellaPelo: "#2b1d1a", ellaRopa: "#e0687a" }
};
