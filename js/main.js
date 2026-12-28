/* =========================================================
   MAIN — arranque y lógica de la página
   1. Dibuja la página desde config.js
   2. Header, menú mobile, filtros, galería, reseñas, mapa
   3. Reserva en pasos (con guardado en el navegador)
   4. Animaciones
   ========================================================= */

import { config } from "./config.js";
import { renderPagina, actualizarEstado, activarImagenes, media, icono, esc } from "./render.js";
import {
  proximosDias,
  horariosDelDia,
  formatoPrecio,
  formatoDuracion,
  diaLargo,
  diaCorto,
  mesCorto,
  desdeClave,
  rangoDias,
  linkWhatsApp,
  mensajeTurno,
} from "./turnos.js";
import { iniciarAnimaciones, entradaPaso, entradaListo } from "./animations.js";

const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

/* =========================================================
   1. Página
   ========================================================= */
renderPagina(config);
setInterval(() => actualizarEstado(config), 60_000); // "Abierto ahora" siempre al día

/* =========================================================
   2. Interacciones generales
   ========================================================= */

/* ---------- Header: se vuelve sólido al bajar y se esconde/aparece ---------- */
const header = $("[data-header]");
const flotante = $("[data-flotante]");
let ultimoScroll = 0;

function alScrollear() {
  const y = window.scrollY;
  const bajando = y > ultimoScroll;
  header.classList.toggle("header--solido", y > 40);
  header.classList.toggle("header--oculto", bajando && y > 500 && !document.body.classList.contains("menu-abierto"));
  // El flotante aparece cuando ya pasaste el hero (ahí hay CTA propio)
  flotante.classList.toggle("flotante--oculto", y < window.innerHeight * 0.6 || reservaAbierta());
  ultimoScroll = y;
}
window.addEventListener("scroll", alScrollear, { passive: true });
alScrollear();

/* ---------- Link activo del menú según la sección visible ---------- */
const linksNav = $$(".header__links a");
const observador = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      linksNav.forEach((a) => a.setAttribute("aria-current", String(a.hash === `#${e.target.id}`)));
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
linksNav.forEach((a) => {
  const seccion = document.querySelector(a.hash);
  if (seccion) observador.observe(seccion);
});

/* ---------- Menú mobile ---------- */
const menu = $("[data-menu]");
const menuBtn = $("[data-menu-btn]");

function abrirMenu() {
  menu.hidden = false;
  requestAnimationFrame(() => menu.classList.add("abierto")); // deja que el navegador pinte antes de animar
  document.body.classList.add("menu-abierto", "sin-scroll");
  menuBtn.setAttribute("aria-expanded", "true");
  $("[data-menu-texto]").textContent = "Cerrar menú";
  $("use", menuBtn).setAttribute("href", "#i-cerrar");
  $("a", menu)?.focus();
}

function cerrarMenu({ devolverFoco = true } = {}) {
  menu.classList.remove("abierto");
  document.body.classList.remove("menu-abierto", "sin-scroll");
  menuBtn.setAttribute("aria-expanded", "false");
  $("[data-menu-texto]").textContent = "Abrir menú";
  $("use", menuBtn).setAttribute("href", "#i-menu");
  setTimeout(() => (menu.hidden = true), 300); // espera la transición
  if (devolverFoco) menuBtn.focus();
}

menuBtn.addEventListener("click", () => (menu.hidden ? abrirMenu() : cerrarMenu()));
$$("[data-cierra-menu]", menu).forEach((a) => a.addEventListener("click", () => cerrarMenu({ devolverFoco: false })));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !menu.hidden) cerrarMenu();
});

/* ---------- Filtros de servicios ---------- */
$("[data-filtros]").addEventListener("click", (e) => {
  const chip = e.target.closest("[data-filtro]");
  if (!chip) return;
  const id = chip.dataset.filtro;
  $$("[data-filtro]").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
  $$("[data-grupo]").forEach((g) => (g.hidden = Boolean(id) && g.dataset.grupo !== id));

  // Si había filas esperando su animación de entrada, las mostramos ya
  if (window.gsap) {
    window.gsap.set(".servicio, .servicio__precio", { opacity: 1, x: 0 });
    window.ScrollTrigger?.refresh();
  }
});

/* ---------- Galería: visor de fotos ---------- */
const visor = $("[data-visor]");
document.addEventListener("click", (e) => {
  const item = e.target.closest("[data-visor-src]");
  if (!item) return;
  $("[data-visor-img]").src = item.dataset.visorSrc.replace(/w=\d+/, "w=1600");
  $("[data-visor-img]").alt = item.dataset.visorAlt;
  $("[data-visor-pie]").textContent = item.dataset.visorTexto;
  visor.showModal();
});
$("[data-visor-cerrar]").addEventListener("click", () => visor.close());
visor.addEventListener("click", (e) => {
  if (e.target === visor) visor.close(); // clic afuera de la foto
});

/* ---------- Galería: comparador antes/después ---------- */
$$("[data-comparador]").forEach((comp) => {
  const rango = $("input", comp);
  rango.addEventListener("input", () => comp.style.setProperty("--pos", `${rango.value}%`));
});

/* ---------- Reseñas: flechas ---------- */
const pista = $("[data-resenas]");
if (pista) {
  const mover = (dir) => {
    const card = $(".resena", pista);
    if (card) pista.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: "smooth" });
  };
  $("[data-resena-prev]").addEventListener("click", () => mover(-1));
  $("[data-resena-next]").addEventListener("click", () => mover(1));
}

/* ---------- Mapa: se carga recién cuando lo piden ---------- */
$("[data-mapa-btn]")?.addEventListener("click", (e) => {
  const iframe = document.createElement("iframe");
  iframe.src = `https://www.google.com/maps?q=${encodeURIComponent(config.negocio.mapsBusqueda)}&output=embed`;
  iframe.title = `Mapa: ${config.negocio.direccion}`;
  iframe.loading = "lazy";
  iframe.referrerPolicy = "no-referrer-when-downgrade";
  e.currentTarget.replaceWith(iframe);
});

/* =========================================================
   3. RESERVA EN PASOS
   ========================================================= */

const dialogo = $("[data-reserva]");
const cuerpo = $("[data-reserva-cuerpo]");
const btnSeguir = $("[data-reserva-seguir]");
const btnAtras = $("[data-reserva-atras]");

const equipo = config.equipo || [];
const usaProfesional = Boolean(config.reserva.elegirProfesional) && equipo.length > 1;

/* Lista de pasos. El de profesional se saca si no aplica. */
const PASOS = [
  { id: "servicio", etiqueta: "Servicio", titulo: "¿Qué te hacemos?" },
  { id: "profesional", etiqueta: "Con quién", titulo: "¿Con quién?" },
  { id: "dia", etiqueta: "Día", titulo: "¿Qué día te queda bien?" },
  { id: "hora", etiqueta: "Hora", titulo: "¿A qué hora?" },
  { id: "datos", etiqueta: "Datos", titulo: "¿A nombre de quién?" },
  { id: "resumen", etiqueta: "Enviar", titulo: "Revisá y enviá" },
].filter((p) => p.id !== "profesional" || usaProfesional);

/* Estado de la reserva. profesionalId: null = sin elegir, "" = cualquiera */
const estadoVacio = () => ({
  servicioId: null,
  profesionalId: usaProfesional ? null : "",
  clave: null,
  hora: null,
  nombre: "",
  telefono: "",
});
let estado = estadoVacio();
let pasoActual = 0;
let enviado = false;

/* ---------- Guardado en el navegador (localStorage puede fallar: modo privado, etc.) ---------- */
function guardar() {
  try {
    localStorage.setItem(config.claveGuardado, JSON.stringify(estado));
  } catch {
    /* sin guardado: no pasa nada, la reserva funciona igual */
  }
}

function cargar() {
  try {
    const guardado = JSON.parse(localStorage.getItem(config.claveGuardado) || "null");
    if (guardado) estado = { ...estadoVacio(), ...guardado };
  } catch {
    estado = estadoVacio();
  }
  validarEstado();
}

/* ---------- Ayudas para leer el estado ---------- */
const servicioElegido = () => config.servicios.find((s) => s.id === estado.servicioId);
const profesionalElegido = () => equipo.find((p) => p.id === estado.profesionalId);
const soloDigitos = (t) => t.replace(/\D/g, "");

/* Borra lo que haya quedado viejo (un día que ya pasó, un horario que ya no existe) */
function validarEstado() {
  const servicio = servicioElegido();
  if (!servicio) estado.servicioId = null;
  if (estado.profesionalId && !profesionalElegido()) estado.profesionalId = usaProfesional ? null : "";

  if (!servicio || estado.profesionalId === null) {
    estado.clave = null;
    estado.hora = null;
    return;
  }
  const dia = proximosDias(config, servicio.duracion, estado.profesionalId).find((d) => d.clave === estado.clave);
  if (!dia || !dia.disponible) {
    estado.clave = null;
    estado.hora = null;
    return;
  }
  if (!horariosDelDia(config, estado.clave, servicio.duracion, estado.profesionalId).includes(estado.hora)) {
    estado.hora = null;
  }
}

/* Errores del formulario de datos (vacío = está todo bien) */
function erroresDatos() {
  const errores = {};
  if (estado.nombre.trim().length < 2) errores.nombre = "Poné tu nombre así sabemos a quién esperamos.";
  if (soloDigitos(estado.telefono).length < 8) errores.telefono = "Revisá el número: tiene que tener al menos 8 dígitos.";
  return errores;
}

/* ¿Se puede avanzar desde este paso? */
function pasoCompleto(id) {
  switch (id) {
    case "servicio": return Boolean(estado.servicioId);
    case "profesional": return estado.profesionalId !== null;
    case "dia": return Boolean(estado.clave);
    case "hora": return Boolean(estado.hora);
    case "datos": return !Object.keys(erroresDatos()).length;
    default: return true;
  }
}

/* Primer paso que falta completar (para retomar donde quedó) */
const primerPasoPendiente = () => {
  const i = PASOS.findIndex((p) => !pasoCompleto(p.id));
  return i === -1 ? PASOS.length - 1 : i;
};

/* ---------- Componente: opción seleccionable ---------- */
function opcion({ valor, nombre, detalle = "", extra = "", elegida }) {
  return `
    <button class="opcion" type="button" data-valor="${esc(valor)}" aria-pressed="${elegida}">
      <span class="opcion__marca">${icono("check")}</span>
      <span>
        <span class="opcion__nombre">${esc(nombre)}</span>
        ${detalle ? `<span class="opcion__detalle">${esc(detalle)}</span>` : ""}
      </span>
      ${extra}
    </button>`;
}

/* Mensaje cuando no hay opciones, con salida por WhatsApp */
const vacio = (texto, accion = "") => `
  <div class="vacio">
    <p>${texto}</p>
    ${accion}
    <a class="btn btn--linea btn--chico" href="${linkWhatsApp(config.negocio.whatsapp, "Hola! Quería consultar por un turno.")}" target="_blank" rel="noopener">
      ${icono("whatsapp")} Consultar por WhatsApp
    </a>
  </div>`;

/* ---------- Contenido de cada paso ---------- */
const vistas = {
  servicio() {
    const grupos = config.categorias
      .map((cat) => {
        const items = config.servicios.filter((s) => s.categoria === cat.id);
        if (!items.length) return "";
        return `
          <div class="opciones__grupo">
            <h3 class="opciones__grupo-titulo">${esc(cat.nombre)}</h3>
            <div class="opciones" data-elegir="servicioId">
              ${items
                .map((s) =>
                  opcion({
                    valor: s.id,
                    nombre: s.nombre,
                    detalle: formatoDuracion(s.duracion),
                    extra: `<span class="opcion__precio">${formatoPrecio(s.precio)}</span>`,
                    elegida: s.id === estado.servicioId,
                  })
                )
                .join("")}
            </div>
          </div>`;
      })
      .join("");
    return grupos || vacio("Todavía no cargamos los servicios.");
  },

  profesional() {
    const cualquiera = opcion({
      valor: "",
      nombre: "Me da igual",
      detalle: "Te atiende el primero que esté libre",
      elegida: estado.profesionalId === "",
    });
    const personas = equipo
      .map((p) =>
        opcion({
          valor: p.id,
          nombre: p.nombre,
          detalle: [p.especialidad, rangoDias(p.dias)].filter(Boolean).join(" · "),
          extra: media({ src: p.foto, alt: "", clase: "opcion__foto", ancho: 88, alto: 88 }),
          elegida: p.id === estado.profesionalId,
        })
      )
      .join("");
    return `<div class="opciones" data-elegir="profesionalId">${cualquiera}${personas}</div>`;
  },

  dia() {
    const servicio = servicioElegido();
    const dias = proximosDias(config, servicio.duracion, estado.profesionalId);
    if (!dias.some((d) => d.disponible)) {
      return vacio("No encontramos días libres en las próximas dos semanas.");
    }
    const con = profesionalElegido();
    return `
      <p class="reserva__pregunta texto-suave">${esc(servicio.nombre)}${con ? ` con ${esc(con.nombre)}` : ""}</p>
      <div class="calendario" data-elegir="clave" role="group" aria-label="Próximos ${dias.length} días">
        ${dias
          .map(
            (d) => `
          <button class="dia" type="button" data-valor="${d.clave}" aria-pressed="${d.clave === estado.clave}"
            ${d.disponible ? "" : `disabled title="${d.motivo}"`}
            aria-label="${diaLargo(d.fecha)}${d.esHoy ? ", hoy" : ""}${d.disponible ? "" : `, ${d.motivo.toLowerCase()}`}">
            <span class="dia__semana">${d.esHoy ? "Hoy" : diaCorto(d.fecha)}</span>
            <span class="dia__numero">${d.fecha.getDate()}</span>
            <span class="dia__mes">${mesCorto(d.fecha)}</span>
          </button>`
          )
          .join("")}
      </div>`;
  },

  hora() {
    const servicio = servicioElegido();
    const horas = horariosDelDia(config, estado.clave, servicio.duracion, estado.profesionalId);
    const encabezado = `<p class="reserva__pregunta texto-suave">${diaLargo(desdeClave(estado.clave))} · ${esc(servicio.nombre)} (${formatoDuracion(servicio.duracion)})</p>`;
    if (!horas.length) {
      return encabezado + vacio(
        "Para ese día ya no quedan horarios.",
        `<button class="btn btn--primario btn--chico" type="button" data-ir="dia">Elegir otro día</button>`
      );
    }
    // Agrupamos por momento del día para que sea más fácil de escanear
    const momentos = [
      { nombre: "Mañana", hasta: 13 * 60 },
      { nombre: "Tarde", hasta: 20 * 60 },
      { nombre: "Noche", hasta: 24 * 60 },
    ];
    let desde = 0;
    const bloques = momentos
      .map(({ nombre, hasta }) => {
        const delMomento = horas.filter((h) => {
          const m = Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
          return m >= desde && m < hasta;
        });
        desde = hasta;
        if (!delMomento.length) return "";
        return `
          <div class="horas__franja">
            <h3 class="opciones__grupo-titulo">${nombre}</h3>
            <div class="horas" data-elegir="hora">
              ${delMomento
                .map((h) => `<button class="hora" type="button" data-valor="${h}" aria-pressed="${h === estado.hora}">${h}</button>`)
                .join("")}
            </div>
          </div>`;
      })
      .join("");
    return encabezado + bloques;
  },

  datos() {
    return `
      <form class="formulario" data-form-datos novalidate>
        <div class="campo">
          <label for="r-nombre">Nombre y apellido</label>
          <input id="r-nombre" name="nombre" type="text" autocomplete="name" placeholder="Ej: Martín Gómez"
            value="${esc(estado.nombre)}" aria-describedby="r-nombre-error" required />
          <p class="campo__error" id="r-nombre-error" aria-live="polite"></p>
        </div>
        <div class="campo">
          <label for="r-tel">Teléfono (WhatsApp)</label>
          <input id="r-tel" name="telefono" type="tel" inputmode="tel" autocomplete="tel" placeholder="Ej: 223 555-1234"
            value="${esc(estado.telefono)}" aria-describedby="r-tel-ayuda r-tel-error" required />
          <p class="campo__ayuda" id="r-tel-ayuda">Lo usamos solo para confirmarte el turno.</p>
          <p class="campo__error" id="r-tel-error" aria-live="polite"></p>
        </div>
        <button type="submit" hidden></button>
      </form>`;
  },

  resumen() {
    const s = servicioElegido();
    const p = profesionalElegido();
    const fila = (etiqueta, valor, paso) => `
      <div class="resumen__fila">
        <span class="resumen__etiqueta">${etiqueta}</span>
        <span class="resumen__valor">${valor}</span>
        <button class="resumen__editar" type="button" data-ir="${paso}" aria-label="Cambiar ${etiqueta.toLowerCase()}">Cambiar</button>
      </div>`;
    // El aviso va ARRIBA del resumen: tiene que leerse antes de enviar
    return `
      <div class="aviso" role="note">
        ${icono("info")}
        <p><strong>Esto es un pedido de turno.</strong>
          Queda confirmado cuando te respondemos por WhatsApp. Si ese horario se ocupó, te ofrecemos otro.
          ${config.reserva.politica ? `<br><span class="texto-suave">${esc(config.reserva.politica)}</span>` : ""}
        </p>
      </div>
      <div class="resumen">
        ${fila("Servicio", `${esc(s.nombre)}<br><span class="texto-suave">${formatoPrecio(s.precio)} · ${formatoDuracion(s.duracion)}</span>`, "servicio")}
        ${usaProfesional ? fila("Con", p ? esc(p.nombre) : "Quien esté libre", "profesional") : ""}
        ${fila("Día", diaLargo(desdeClave(estado.clave)), "dia")}
        ${fila("Hora", `${estado.hora} h`, "hora")}
        ${fila("Nombre", `${esc(estado.nombre)}<br><span class="texto-suave">${esc(estado.telefono)}</span>`, "datos")}
      </div>`;
  },
};

/* ---------- Pantalla final ---------- */
function vistaListo(url) {
  return `
    <div class="listo" role="status">
      <span class="listo__check">${icono("check")}</span>
      <h3 class="listo__titulo">¡Pedido listo!</h3>
      <p>Te abrimos WhatsApp con el mensaje armado. <strong>Tocá enviar</strong> y en un rato te confirmamos.</p>
      <p class="texto-suave">¿No se abrió? <a href="${url}" target="_blank" rel="noopener">Abrilo desde acá</a>.</p>
    </div>`;
}

/* ---------- Dibujar el paso actual ---------- */
function dibujarPaso(dir = 1) {
  const paso = PASOS[pasoActual];
  enviado = false;

  $("[data-reserva-titulo]").textContent = paso.titulo;
  $("[data-progreso-relleno]").style.transform = `scaleX(${(pasoActual + 1) / PASOS.length})`;
  $("[data-progreso-pasos]").innerHTML = PASOS.map(
    (p, i) =>
      `<li class="${i < pasoActual ? "hecho" : ""}" ${i === pasoActual ? 'aria-current="step"' : ""}>${p.etiqueta}</li>`
  ).join("");

  cuerpo.innerHTML = vistas[paso.id]();
  cuerpo.scrollTop = 0;
  activarImagenes(cuerpo);
  actualizarBotones();
  entradaPaso(cuerpo, dir);

  if (paso.id === "datos") prepararFormulario();
}

function actualizarBotones() {
  const paso = PASOS[pasoActual];
  btnAtras.style.visibility = pasoActual === 0 ? "hidden" : "visible";
  const esUltimo = paso.id === "resumen";
  btnSeguir.innerHTML = esUltimo ? `${icono("whatsapp")} Enviar por WhatsApp` : "Continuar";
  // En "datos" el botón queda activo para poder mostrar los errores al tocarlo
  btnSeguir.disabled = paso.id !== "datos" && !pasoCompleto(paso.id);
}

function irA(indice, dir) {
  pasoActual = Math.max(0, Math.min(indice, PASOS.length - 1));
  dibujarPaso(dir ?? 1);
  cuerpo.focus({ preventScroll: true });
}

/* ---------- Formulario de datos ---------- */
function prepararFormulario() {
  const form = $("[data-form-datos]", cuerpo);
  const mostrarErrores = (soloTocados = false) => {
    const errores = erroresDatos();
    ["nombre", "telefono"].forEach((campo) => {
      const input = form.elements[campo];
      if (soloTocados && !input.dataset.tocado) return;
      const msg = errores[campo] || "";
      input.setAttribute("aria-invalid", String(Boolean(msg)));
      $(`#${input.getAttribute("aria-describedby").split(" ").pop()}`).textContent = msg;
    });
    return errores;
  };

  form.addEventListener("input", (e) => {
    estado[e.target.name] = e.target.value;
    guardar();
    if (e.target.dataset.tocado) mostrarErrores(true);
  });
  form.addEventListener("focusout", (e) => {
    if (e.target.name) {
      e.target.dataset.tocado = "1";
      mostrarErrores(true);
    }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    seguir();
  });
  form.mostrarErrores = mostrarErrores;
  if (!estado.nombre) form.elements.nombre.focus({ preventScroll: true });
}

/* ---------- Avanzar ---------- */
function seguir() {
  const paso = PASOS[pasoActual];

  if (paso.id === "datos") {
    const form = $("[data-form-datos]", cuerpo);
    const errores = form.mostrarErrores();
    const primero = Object.keys(errores)[0];
    if (primero) {
      form.elements[primero].focus();
      return;
    }
  }

  if (paso.id === "resumen") {
    enviarPorWhatsApp();
    return;
  }

  if (pasoCompleto(paso.id)) irA(pasoActual + 1, 1);
}

function enviarPorWhatsApp() {
  const texto = mensajeTurno(config, {
    servicio: servicioElegido(),
    profesional: usaProfesional ? profesionalElegido() || null : undefined,
    clave: estado.clave,
    hora: estado.hora,
    nombre: estado.nombre.trim(),
    telefono: estado.telefono.trim(),
  });
  const url = linkWhatsApp(config.negocio.whatsapp, texto);
  window.open(url, "_blank", "noopener");

  // Guardamos nombre y teléfono para la próxima, el resto se limpia
  estado = { ...estadoVacio(), nombre: estado.nombre, telefono: estado.telefono };
  guardar();

  enviado = true;
  cuerpo.innerHTML = vistaListo(url);
  $("[data-reserva-titulo]").textContent = "Ya casi está";
  $("[data-progreso-relleno]").style.transform = "scaleX(1)";
  $$("[data-progreso-pasos] li").forEach((li) => li.classList.add("hecho"));
  btnAtras.style.visibility = "hidden";
  btnSeguir.disabled = false;
  btnSeguir.textContent = "Cerrar";
  entradaListo(cuerpo);
}

/* ---------- Clics dentro de la reserva ---------- */
cuerpo.addEventListener("click", (e) => {
  // Saltar a un paso ("Cambiar", "Elegir otro día")
  const ir = e.target.closest("[data-ir]");
  if (ir) {
    const i = PASOS.findIndex((p) => p.id === ir.dataset.ir);
    irA(i, -1);
    return;
  }

  // Elegir una opción
  const boton = e.target.closest("[data-valor]");
  const grupo = boton?.closest("[data-elegir]");
  if (!boton || !grupo || boton.disabled) return;

  const campo = grupo.dataset.elegir;
  const anterior = estado[campo];
  estado[campo] = boton.dataset.valor;

  // Si cambia algo de arriba, lo de abajo puede dejar de servir
  if (anterior !== estado[campo]) validarEstado();
  guardar();

  $$("[data-valor]", cuerpo).forEach((b) => {
    if (b.closest("[data-elegir]")?.dataset.elegir === campo) b.setAttribute("aria-pressed", String(b === boton));
  });
  actualizarBotones();

  // Avanza solo, con una pausa corta para que se vea la elección
  clearTimeout(cuerpo._avance);
  cuerpo._avance = setTimeout(() => irA(pasoActual + 1, 1), 260);
});

btnSeguir.addEventListener("click", () => (enviado ? cerrarReserva() : seguir()));
btnAtras.addEventListener("click", () => irA(pasoActual - 1, -1));

/* ---------- Abrir y cerrar ---------- */
function reservaAbierta() {
  // Se consulta directo al DOM porque también se usa antes de que exista la variable dialogo
  return Boolean(document.querySelector("[data-reserva]")?.open);
}

function abrirReserva({ servicioId, profesionalId } = {}) {
  cargar();
  if (servicioId) estado.servicioId = servicioId;
  if (profesionalId !== undefined && usaProfesional) estado.profesionalId = profesionalId;
  validarEstado();
  guardar();

  pasoActual = primerPasoPendiente();
  dibujarPaso();

  dialogo.showModal();
  document.body.classList.add("sin-scroll");
  requestAnimationFrame(() => dialogo.classList.add("visible"));
  alScrollear();
}

function cerrarReserva() {
  dialogo.classList.remove("visible");
  document.body.classList.remove("sin-scroll");
  const duracion = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380;
  setTimeout(() => {
    dialogo.close();
    alScrollear();
  }, duracion);
}

// Cualquier botón con data-reservar abre la reserva (también los que se generan después)
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-reservar]");
  if (!btn) return;
  if (!menu.hidden) cerrarMenu({ devolverFoco: false });
  abrirReserva({
    servicioId: btn.dataset.reservar || undefined,
    profesionalId: btn.dataset.profesional,
  });
});

$("[data-reserva-cerrar]").addEventListener("click", cerrarReserva);
dialogo.addEventListener("cancel", (e) => {
  e.preventDefault(); // Escape: cerramos con animación
  cerrarReserva();
});
dialogo.addEventListener("click", (e) => {
  if (e.target === dialogo) cerrarReserva(); // clic en el fondo oscuro (desktop)
});

/* =========================================================
   4. Animaciones (al final, con todo ya dibujado)
   ========================================================= */
iniciarAnimaciones();
