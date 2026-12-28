/* =========================================================
   CONFIG — todos los datos del negocio
   Para un cliente nuevo: cambiá este archivo + las fotos.
   (Y los meta tags de index.html, ver README.)

   Formatos que conviene respetar:
   - Horas: "HH:MM" en 24 h  →  "09:30", "20:00"
   - Fechas: "AAAA-MM-DD"    →  "2027-01-01"
   - Precios: número entero sin puntos  →  14500
   - Duraciones: en minutos  →  45
   - Días de la semana: 0 = domingo, 1 = lunes … 6 = sábado
   ========================================================= */

/* Ayuda para no repetir la URL de Unsplash en cada foto.
   w = ancho en px. Cuando uses fotos propias, poné la ruta directa:
   foto: "img/equipo-ramon.webp" */
const unsplash = (id, w = 800, h) =>
  `https://images.unsplash.com/${id}?w=${w}${h ? `&h=${h}&fit=crop` : ""}&auto=format&q=70`;

export const config = {
  /* ---------- Datos del negocio ---------- */
  negocio: {
    nombre: "Barbería Don Ramón",
    nombreCorto: "Don Ramón",          // se usa en el header
    eslogan: "Corte y barba en La Perla desde 2008.",
    logo: "",                          // opcional: "img/logo.svg". Vacío = se usa el nombre como logo
    whatsapp: "5492235551234",         // con 549 + característica sin 0 + número sin 15
    direccion: "Av. Libertad 3120",
    zona: "La Perla, Mar del Plata",
    // Link de "Cómo llegar". Lo copiás de Google Maps → Compartir
    mapsUrl: "https://maps.google.com/?q=Av.+Libertad+3120,+Mar+del+Plata",
    // Texto que se busca en el mapa embebido (dirección completa)
    mapsBusqueda: "Av. Libertad 3120, Mar del Plata, Buenos Aires",
  },

  /* ---------- Redes (dejá solo las que tenga) ---------- */
  // red: "instagram" | "facebook" | "tiktok"
  redes: [
    { red: "instagram", usuario: "@barberiadonramon", url: "https://instagram.com/" },
    { red: "tiktok", usuario: "@donramon.mdp", url: "https://tiktok.com/" },
  ],

  /* ---------- Hero (primera pantalla) ---------- */
  hero: {
    kicker: "Barbería de barrio · La Perla",
    // Cada string es una línea del título. Cortalas donde quieras que respire.
    titulo: ["Corte, barba", "y la charla", "de siempre."],
    subtitulo:
      "Tijera, máquina y navaja con toalla caliente. Sacás turno en un minuto y te confirmamos por WhatsApp.",
    imagen: unsplash("photo-1503951914875-452162b0f3f1", 1100),
    imagenAlt: "Barbero afeitando a navaja la barba de un cliente",
  },

  /* ---------- Cifras animadas (dejá [] para ocultarlas) ---------- */
  cifras: [
    { valor: 18, texto: "años en el barrio" },
    { valor: 3, texto: "sillones, sin apuro" },
    { valor: 1200, prefijo: "+", texto: "cortes por mes" },
  ],

  /* ---------- Textos de sección ---------- */
  textos: {
    serviciosTitulo: "Lo que hacemos y cuánto sale",
    serviciosBajada: "Efectivo, transferencia o Mercado Pago. Los precios incluyen lavado.",
    equipoTitulo: "Los de la tijera",
    equipoBajada: "Elegí con quién te atendés o dejá que te toque el primero libre.",
    galeriaTitulo: "Salieron de acá",
    galeriaBajada: "Trabajos de la semana. Más en nuestro Instagram.",
    resenasTitulo: "Lo que dicen en el barrio",
    dondeTitulo: "A dos cuadras de la costa",
    horariosNota: "Feriados consultá por WhatsApp.",
    cierreTitulo: "¿Te guardamos un lugar esta semana?",
  },

  /* ---------- Horarios del local ----------
     Cada día tiene una lista de franjas [desde, hasta].
     Horario cortado = dos franjas. Cerrado = lista vacía. */
  horarios: {
    0: [],                                     // domingo
    1: [],                                     // lunes
    2: [["10:00", "13:00"], ["16:00", "20:30"]],
    3: [["10:00", "13:00"], ["16:00", "20:30"]],
    4: [["10:00", "13:00"], ["16:00", "20:30"]],
    5: [["10:00", "13:00"], ["16:00", "21:00"]],
    6: [["10:00", "19:00"]],                   // sábado corrido
  },

  /* Días puntuales en que no se atiende (feriados, vacaciones) */
  bloqueos: ["2026-12-31", "2027-01-01", "2027-01-02"],

  /* ---------- Reserva ---------- */
  reserva: {
    elegirProfesional: true,  // false = se saltea el paso 2
    diasAdelante: 14,         // cuántos días se muestran en el calendario
    intervalo: 30,            // cada cuántos minutos arranca un turno
    anticipacionMin: 60,      // para hoy: no ofrecer turnos dentro de los próximos X minutos
    politica: "Si no podés venir, avisanos con 3 horas de anticipación. Tolerancia de 10 minutos.",
  },

  /* ---------- Categorías y servicios ---------- */
  categorias: [
    { id: "cortes", nombre: "Cortes" },
    { id: "barba", nombre: "Barba" },
    { id: "combos", nombre: "Combos" },
    { id: "extras", nombre: "Extras" },
  ],

  servicios: [
    { id: "corte-clasico", categoria: "cortes", nombre: "Corte clásico", duracion: 30, precio: 14000,
      descripcion: "Tijera y máquina, terminado con navaja en la nuca y patillas." },
    { id: "fade", categoria: "cortes", nombre: "Fade / degradé", duracion: 45, precio: 16000,
      descripcion: "Low, mid o high. Degradado prolijo a cero con detalle de líneas si querés." },
    { id: "corte-nino", categoria: "cortes", nombre: "Corte de chicos", duracion: 30, precio: 11000,
      descripcion: "Hasta 12 años. Con paciencia y sin llantos (casi siempre)." },
    { id: "barba-perfilado", categoria: "barba", nombre: "Perfilado de barba", duracion: 20, precio: 8000,
      descripcion: "Contorno con máquina y navaja, rebaje de volumen y aceite." },
    { id: "barba-toalla", categoria: "barba", nombre: "Afeitado con toalla caliente", duracion: 40, precio: 12000,
      descripcion: "El ritual completo: vapor, navaja de una hoja, bálsamo frío." },
    { id: "combo-corte-barba", categoria: "combos", nombre: "Corte + barba", duracion: 60, precio: 21000,
      descripcion: "El que más sale. Corte a elección y perfilado completo.", destacado: true },
    { id: "combo-padre-hijo", categoria: "combos", nombre: "Padre e hijo", duracion: 60, precio: 22000,
      descripcion: "Dos cortes seguidos en el mismo turno." },
    { id: "cejas", categoria: "extras", nombre: "Perfilado de cejas", duracion: 10, precio: 3500,
      descripcion: "Con navaja o pinza, natural." },
    { id: "lavado-masaje", categoria: "extras", nombre: "Lavado con masaje", duracion: 15, precio: 4000,
      descripcion: "Shampoo de menta y masaje capilar de cinco minutos." },
  ],

  /* ---------- Equipo ----------
     dias = días que trabaja cada uno (0 = domingo … 6 = sábado).
     Si el negocio es de una sola persona, dejá un solo integrante:
     la sección y el paso 2 de la reserva se ocultan solos. */
  equipo: [
    { id: "ramon", nombre: "Ramón", rol: "Dueño · desde 2008", especialidad: "Clásicos y afeitado a navaja",
      dias: [2, 3, 4, 5, 6], foto: unsplash("photo-1507003211169-0a1dd7228f2d", 700, 875),
      alt: "Retrato de Ramón sonriendo, con remera blanca" },
    { id: "nico", nombre: "Nico", rol: "Barbero", especialidad: "Fades y diseños",
      dias: [2, 3, 4, 5], foto: unsplash("photo-1500648767791-00dcc994a43e", 700, 875),
      alt: "Retrato de Nico con suéter gris" },
    { id: "facu", nombre: "Facu", rol: "Barbero", especialidad: "Barbas largas y perfilado",
      dias: [4, 5, 6], foto: unsplash("photo-1506794778202-cad84cf45f1d", 700, 875),
      alt: "Retrato de Facu, barbero con barba y suéter oscuro" },
  ],

  /* ---------- Galería ----------
     modo: "grilla" (mosaico) o "antesDespues" (deslizador).
     En antes/después usá dos fotos del MISMO cliente, mismo encuadre. */
  galeria: {
    modo: "grilla",
    items: [
      { foto: unsplash("photo-1585747860715-2ba37e788b70", 900), alt: "Interior de la barbería con sillón, espejos y pared de ladrillo", texto: "El local" },
      { foto: unsplash("photo-1622286342621-4bd786c2447c", 700), alt: "Barbero cortando con tijera el pelo con rulos de un cliente", texto: "Texturizado con tijera" },
      { foto: unsplash("photo-1599351431202-1e0f0137899a", 700), alt: "Barbero marcando un fade con diseño de líneas", texto: "Fade con diseño" },
      { foto: unsplash("photo-1621605815971-fbc98d665033", 900), alt: "Máquina, tijera y productos sobre la mesada", texto: "El banco de trabajo" },
      { foto: unsplash("photo-1605497788044-5a32c7078486", 700), alt: "Barbero secando con secador el pelo de un cliente", texto: "Terminado con secador" },
    ],
    // Ejemplo para modo "antesDespues":
    // items: [
    //   { antes: "img/antes-1.webp", despues: "img/despues-1.webp", texto: "Fade + barba", alt: "Cliente antes y después del corte" },
    // ],
  },

  /* ---------- Reseñas ----------
     ⚠ Usá reseñas REALES del cliente (Google, Instagram).
     Estas son de ejemplo para la demo. */
  resenas: [
    { texto: "Voy hace seis años y nunca me cortaron igual en otro lado. Ramón te pregunta cómo lo querés y lo hace así, sin vueltas.",
      nombre: "Martín G.", detalle: "Corte clásico", estrellas: 5 },
    { texto: "Llevé a mi hijo de 7 que odia cortarse el pelo. Nico lo hizo reír todo el rato y salió contento. Volvemos el mes que viene.",
      nombre: "Laura P.", detalle: "Padre e hijo", estrellas: 5 },
    { texto: "El afeitado con toalla caliente es otra cosa. Reservé un jueves a la tarde y me atendieron en horario.",
      nombre: "Diego R.", detalle: "Afeitado con toalla", estrellas: 5 },
    { texto: "Buen fade, prolijo y parejo. El local es chico así que conviene sacar turno, los sábados explota.",
      nombre: "Tomi A.", detalle: "Fade", estrellas: 4 },
  ],

  /* ---------- Firma en el footer ---------- */
  // Poné la URL de tu portfolio. Vacío = se muestra solo el texto.
  credito: { texto: "Sitio por Lautaro Cufré", url: "" },

  /* ---------- Clave interna para guardar la reserva en el navegador ---------- */
  claveGuardado: "reserva-don-ramon",
};
