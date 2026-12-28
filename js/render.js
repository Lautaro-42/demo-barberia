/* =========================================================
   RENDER — arma el HTML dinámico a partir de config.js
   Cada tipo de bloque tiene UNA función que lo genera.
   Si querés cambiar cómo se ve una card, se cambia acá
   y se actualiza en todos lados.
   ========================================================= */

import {
  formatoPrecio,
  formatoDuracion,
  rangoDias,
  nombreDia,
  estadoLocal,
  linkWhatsApp,
} from "./turnos.js";

/* ---------- Ayudas ---------- */

// Atajo para buscar elementos
const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

// Evita que un texto con < o & rompa el HTML
export const esc = (texto = "") =>
  String(texto).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Lee "negocio.nombre" dentro del objeto config
const leer = (obj, ruta) => ruta.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);

// Ícono del sprite SVG del index.html
export const icono = (nombre, clase = "icono") =>
  `<svg class="${clase}" aria-hidden="true"><use href="#i-${nombre}"/></svg>`;

// "*de siempre.*" → <em>de siempre.</em> (para resaltar palabras desde config)
const resaltar = (texto) => esc(texto).replace(/\*(.+?)\*/g, "<em>$1</em>");

/* ---------- Componente: imagen con estado de carga/error ---------- */
export function media({ src, alt = "", clase = "", ancho = 800, alto = 1000, lazy = true }) {
  return `
    <div class="media ${clase}" data-alt="${esc(alt)}">
      <img src="${esc(src)}" alt="${esc(alt)}" width="${ancho}" height="${alto}"
        ${lazy ? 'loading="lazy"' : ""} decoding="async" />
    </div>`;
}

/* Marca cada imagen como cargada (fade-in) o con error (fondo de respaldo) */
export function activarImagenes(raiz = document) {
  $$(".media img", raiz).forEach((img) => {
    if (img.dataset.activa) return;
    img.dataset.activa = "1";
    const ok = () => img.classList.add("cargada");
    const error = () => img.closest(".media")?.classList.add("sin-foto");
    if (img.complete && img.getAttribute("src")) {
      img.naturalWidth ? ok() : error();
    } else {
      img.addEventListener("load", ok, { once: true });
      img.addEventListener("error", error, { once: true });
    }
  });
}

/* =========================================================
   Funciones de cada sección
   ========================================================= */

/* Textos simples: cualquier elemento con data-txt="ruta.en.config" */
function renderTextos(cfg) {
  $$("[data-txt]").forEach((el) => {
    const valor = leer(cfg, el.dataset.txt);
    if (valor) el.textContent = valor;
    else el.hidden = true; // si el dato no está, el elemento no ocupa lugar
  });
}

/* Logo o nombre en el header */
function renderMarca(cfg) {
  const marca = $("[data-marca]");
  const { logo, nombreCorto, nombre } = cfg.negocio;
  marca.innerHTML = logo
    ? `<img src="${esc(logo)}" alt="${esc(nombre)}" width="140" height="32" />`
    : `<span>${esc(nombreCorto || nombre)}</span>`;
}

/* Hero: título por líneas + imagen + estado abierto/cerrado */
function renderHero(cfg) {
  const titulo = $("[data-hero-titulo]");
  titulo.innerHTML = cfg.hero.titulo
    .map((linea) => `<span class="linea"><span class="linea__int">${resaltar(linea)}</span></span>`)
    .join("");

  const img = $("[data-hero-img]");
  img.alt = cfg.hero.imagenAlt || "";
  img.closest(".media").dataset.alt = cfg.hero.imagenAlt || "";
  img.src = cfg.hero.imagen;

  actualizarEstado(cfg);
}

/* Se llama al cargar y cada minuto, para que "Abierto ahora" sea verdad */
export function actualizarEstado(cfg) {
  const el = $("[data-estado]");
  if (!el) return;
  const estado = estadoLocal(cfg);
  el.textContent = estado.texto;
  el.classList.add("estado");
  el.classList.toggle("estado--abierto", estado.abierto);
}

/* Cifras animadas */
function renderCifras(cfg) {
  const lista = $("[data-cifras]");
  lista.innerHTML = (cfg.cifras || [])
    .map(
      (c) => `
      <li class="cifra" data-reveal>
        <span class="cifra__valor">
          ${esc(c.prefijo || "")}<span data-contar="${c.valor}">${c.valor}</span>${esc(c.sufijo || "")}
        </span>
        <span class="cifra__texto">${esc(c.texto)}</span>
      </li>`
    )
    .join("");
}

/* Componente: fila de la lista de precios */
function filaServicio(s) {
  return `
    <li class="servicio">
      <div class="servicio__linea">
        <h4 class="servicio__nombre">${esc(s.nombre)}</h4>
        <span class="servicio__puntos" aria-hidden="true"></span>
        <span class="servicio__precio">${formatoPrecio(s.precio)}</span>
      </div>
      ${s.descripcion ? `<p class="servicio__desc">${esc(s.descripcion)}</p>` : ""}
      <p class="servicio__meta">
        <span>${icono("reloj")} ${formatoDuracion(s.duracion)}</span>
        ${s.destacado ? `<span class="etiqueta">El más pedido</span>` : ""}
      </p>
      <button class="btn-icono servicio__reservar" type="button" data-reservar="${esc(s.id)}"
        aria-label="Reservar ${esc(s.nombre)}">${icono("flecha")}</button>
    </li>`;
}

/* Servicios agrupados por categoría + filtros */
function renderServicios(cfg) {
  const { categorias, servicios } = cfg;
  const contenedor = $("[data-servicios]");
  const filtros = $("[data-filtros]");

  // Solo categorías que tengan al menos un servicio
  const usadas = categorias.filter((c) => servicios.some((s) => s.categoria === c.id));

  if (!servicios.length) {
    contenedor.innerHTML = `<p class="vacio">Estamos actualizando la lista de precios. Consultanos por WhatsApp.</p>`;
    filtros.hidden = true;
    return;
  }

  contenedor.innerHTML = usadas
    .map((cat) => {
      const items = servicios.filter((s) => s.categoria === cat.id);
      return `
        <section class="grupo" data-grupo="${esc(cat.id)}" aria-labelledby="grupo-${esc(cat.id)}">
          <h3 class="grupo__titulo" id="grupo-${esc(cat.id)}">
            ${esc(cat.nombre)}
            <span class="grupo__cantidad">${items.length} ${items.length === 1 ? "opción" : "opciones"}</span>
          </h3>
          <ul role="list" class="grupo__lista" data-lista-servicios>${items.map(filaServicio).join("")}</ul>
        </section>`;
    })
    .join("");

  // Con una sola categoría, los filtros no aportan nada
  if (usadas.length < 2) {
    filtros.hidden = true;
    return;
  }
  filtros.innerHTML = [{ id: "", nombre: "Todo" }, ...usadas]
    .map(
      (c, i) =>
        `<button class="chip" type="button" data-filtro="${esc(c.id)}" aria-pressed="${i === 0}">${esc(c.nombre)}</button>`
    )
    .join("");
}

/* Componente: card de integrante del equipo */
function cardMiembro(p) {
  return `
    <li class="miembro" data-reveal>
      ${media({ src: p.foto, alt: p.alt || `Retrato de ${p.nombre}`, clase: "miembro__foto", ancho: 700, alto: 875 })}
      <h3 class="miembro__nombre">${esc(p.nombre)}</h3>
      <p class="miembro__rol">${esc(p.rol || "")}</p>
      ${p.especialidad ? `<p class="miembro__dato">${esc(p.especialidad)}</p>` : ""}
      ${p.dias ? `<p class="miembro__dato">${icono("reloj")} ${rangoDias(p.dias)}</p>` : ""}
      <button class="btn btn--linea btn--chico" type="button" data-reservar data-profesional="${esc(p.id)}">
        Reservar con ${esc(p.nombre)} ${icono("flecha")}
      </button>
    </li>`;
}

function renderEquipo(cfg) {
  const equipo = cfg.equipo || [];
  // Negocio unipersonal: sin sección de equipo ni links al menú
  if (equipo.length < 2) {
    $("[data-seccion-equipo]").remove();
    $$('[data-si-hay="equipo"]').forEach((a) => a.closest("li").remove());
    return;
  }
  $("[data-equipo]").innerHTML = equipo.map(cardMiembro).join("");
}

/* Galería: mosaico o antes/después */
function renderGaleria(cfg) {
  const destino = $("[data-galeria]");
  const { modo, items = [] } = cfg.galeria || {};

  if (!items.length) {
    destino.innerHTML = `<p class="vacio">Pronto vas a ver acá nuestros trabajos.</p>`;
    return;
  }

  if (modo === "antesDespues") {
    destino.innerHTML = `<div class="comparadores">${items
      .map(
        (it, i) => `
        <figure data-reveal>
          <div class="comparador" data-comparador>
            ${media({ src: it.antes, alt: `${it.alt || it.texto || "Trabajo"} — antes`, ancho: 800, alto: 1000 })}
            ${media({ src: it.despues, alt: `${it.alt || it.texto || "Trabajo"} — después`, clase: "comparador__despues", ancho: 800, alto: 1000 })}
            <span class="comparador__etiqueta comparador__etiqueta--antes">Antes</span>
            <span class="comparador__etiqueta comparador__etiqueta--despues">Después</span>
            <input type="range" min="0" max="100" value="50" aria-label="Comparar antes y después, trabajo ${i + 1}" />
            <span class="comparador__linea" aria-hidden="true"><span class="comparador__manija">${icono("arrastrar")}</span></span>
          </div>
          ${it.texto ? `<figcaption class="comparador__titulo">${esc(it.texto)}</figcaption>` : ""}
        </figure>`
      )
      .join("")}</div>`;
    return;
  }

  destino.innerHTML = `<div class="mosaico">${items
    .map(
      (it) => `
      <button class="mosaico__item" type="button" data-reveal
        data-visor-src="${esc(it.foto)}" data-visor-alt="${esc(it.alt)}" data-visor-texto="${esc(it.texto || "")}"
        aria-label="Ver foto: ${esc(it.texto || it.alt)}">
        ${media({ src: it.foto, alt: it.alt, ancho: 900, alto: 900 })}
        ${it.texto ? `<span class="mosaico__pie">${esc(it.texto)}</span>` : ""}
      </button>`
    )
    .join("")}</div>`;
}

/* Componente: reseña */
function cardResena(r) {
  const estrellas = Array.from({ length: 5 }, (_, i) =>
    icono("estrella", `icono${i < r.estrellas ? "" : " apagada"}`)
  ).join("");
  return `
    <li class="resena">
      <blockquote class="resena__texto"><p>${esc(r.texto)}</p></blockquote>
      <div class="resena__autor">
        <span>
          <span class="resena__nombre">${esc(r.nombre)}</span>
          ${r.detalle ? `<span class="texto-suave"> · ${esc(r.detalle)}</span>` : ""}
        </span>
        <span class="resena__estrellas" role="img" aria-label="${r.estrellas} de 5 estrellas">${estrellas}</span>
      </div>
    </li>`;
}

function renderResenas(cfg) {
  const resenas = cfg.resenas || [];
  if (!resenas.length) {
    $("#resenas").remove();
    $$('a[href="#resenas"]').forEach((a) => a.closest("li").remove());
    return;
  }
  $("[data-resenas]").innerHTML = resenas.map(cardResena).join("");
}

/* Tabla de horarios, empezando por el lunes, con el día de hoy resaltado */
function renderHorarios(cfg) {
  const hoy = new Date().getDay();
  const orden = [1, 2, 3, 4, 5, 6, 0];
  $("[data-horarios]").innerHTML = orden
    .map((d) => {
      const franjas = cfg.horarios[d] || [];
      const texto = franjas.length
        ? franjas.map(([a, b]) => `${a} a ${b}`).join(" · ")
        : `<span class="horarios__cerrado">Cerrado</span>`;
      const esHoy = d === hoy;
      return `
        <li class="horarios__fila${esHoy ? " horarios__fila--hoy" : ""}">
          <span class="horarios__dia">${nombreDia(d)}${esHoy ? `<span class="horarios__hoy">Hoy</span>` : ""}</span>
          <span>${texto}</span>
        </li>`;
    })
    .join("");
}

/* Redes en el footer */
function renderRedes(cfg) {
  const lista = $("[data-redes]");
  const redes = cfg.redes || [];
  if (!redes.length) {
    lista.closest("div").remove();
    return;
  }
  lista.innerHTML = redes
    .map(
      (r) => `
      <li><a href="${esc(r.url)}" target="_blank" rel="noopener">
        ${icono(r.red)} ${esc(r.usuario || r.red)}
      </a></li>`
    )
    .join("");
}

/* Links de WhatsApp, mapa, año y firma */
function renderLinks(cfg) {
  const saludo = `Hola ${cfg.negocio.nombreCorto || cfg.negocio.nombre}! Tengo una consulta:`;
  $$("[data-wa-link]").forEach((a) => (a.href = linkWhatsApp(cfg.negocio.whatsapp, saludo)));
  $$("[data-maps-link]").forEach((a) => (a.href = cfg.negocio.mapsUrl));
  $$("[data-anio]").forEach((el) => (el.textContent = new Date().getFullYear()));

  const credito = $("[data-credito]");
  if (cfg.credito?.texto) {
    credito.innerHTML = cfg.credito.url
      ? `<a href="${esc(cfg.credito.url)}" target="_blank" rel="noopener">${esc(cfg.credito.texto)}</a>`
      : esc(cfg.credito.texto);
  }
}

/* =========================================================
   Punto de entrada: arma toda la página
   ========================================================= */
export function renderPagina(cfg) {
  renderTextos(cfg);
  renderMarca(cfg);
  renderHero(cfg);
  renderCifras(cfg);
  renderServicios(cfg);
  renderEquipo(cfg);
  renderGaleria(cfg);
  renderResenas(cfg);
  renderHorarios(cfg);
  renderRedes(cfg);
  renderLinks(cfg);
  activarImagenes();
}
