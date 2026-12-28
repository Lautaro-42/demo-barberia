/* =========================================================
   ANIMACIONES — todo lo que se mueve, con GSAP
   Reglas: solo transform y opacity, entradas cortas,
   y nada si el usuario pidió "reducir movimiento".
   GSAP llega por CDN (index.html) como variable global.
   ========================================================= */

const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hayGsap = () => typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

/* Easing propio: sale rápido y frena suave (parecido a --ease del CSS) */
const EASE = "expo.out";

/* ---------- 1. Entrada del hero (≈1,1 s en total) ---------- */
function entradaHero(gsap) {
  const lineas = document.querySelectorAll(".hero__titulo .linea__int");
  const resto = document.querySelectorAll("[data-hero]");
  const foto = document.querySelector("[data-hero-media]");

  // Estado inicial (el CSS ya los tenía en opacity 0 para que no parpadeen)
  gsap.set(".hero__titulo", { opacity: 1 });
  gsap.set(lineas, { yPercent: 110 });
  gsap.set(resto, { opacity: 0, y: 16 });
  gsap.set(foto, { opacity: 0, scale: 1.06 });
  document.documentElement.classList.remove("anim");

  gsap
    .timeline({ defaults: { ease: EASE } })
    .to(lineas, { yPercent: 0, duration: 0.9, stagger: 0.08 }, 0)
    .to(foto, { opacity: 1, scale: 1, duration: 1.1 }, 0.05)
    .to(resto, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 }, 0.35);
}

/* ---------- 2. Revelado al hacer scroll (con variaciones) ---------- */
function revelados(gsap, ScrollTrigger) {
  // Cada tipo de bloque entra distinto, para que no todo aparezca igual
  const variantes = [
    { sel: ".encabezado[data-reveal], .donde__info[data-reveal], .cierre__interior[data-reveal]", desde: { y: 28 } },
    { sel: ".cifra[data-reveal]", desde: { y: 20 } },
    { sel: ".miembro[data-reveal]", desde: { y: 48 } },
    { sel: ".mosaico__item[data-reveal]", desde: { scale: 0.94 } },
    { sel: "figure[data-reveal]", desde: { y: 32 } },
    { sel: ".mapa[data-reveal]", desde: { y: 24 } },
  ];

  variantes.forEach(({ sel, desde }) => {
    const elementos = document.querySelectorAll(sel);
    if (!elementos.length) return;
    gsap.set(elementos, { opacity: 0, ...desde });
    ScrollTrigger.batch(elementos, {
      start: "top 88%",
      once: true,
      onEnter: (lote) =>
        gsap.to(lote, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.8, ease: EASE, stagger: 0.09 }),
    });
  });

  // Lista de precios: la fila entra y el precio llega un toque después,
  // como cuando se escribe una pizarra
  document.querySelectorAll("[data-lista-servicios]").forEach((lista) => {
    const filas = lista.querySelectorAll(".servicio");
    const precios = lista.querySelectorAll(".servicio__precio");
    gsap.set(filas, { opacity: 0, x: -12 });
    gsap.set(precios, { opacity: 0 });
    ScrollTrigger.create({
      trigger: lista,
      start: "top 85%",
      once: true,
      onEnter: () => {
        gsap.to(filas, { opacity: 1, x: 0, duration: 0.6, ease: EASE, stagger: 0.06 });
        gsap.to(precios, { opacity: 1, duration: 0.5, ease: "power2.out", stagger: 0.06, delay: 0.2 });
      },
    });
  });

  // Reseñas: entran de costado
  const pista = document.querySelector("[data-resenas]");
  if (pista) {
    const cards = pista.querySelectorAll(".resena");
    gsap.set(cards, { opacity: 0, x: 40 });
    ScrollTrigger.create({
      trigger: pista,
      start: "top 85%",
      once: true,
      onEnter: () => gsap.to(cards, { opacity: 1, x: 0, duration: 0.8, ease: EASE, stagger: 0.1 }),
    });
  }
}

/* ---------- 3. Parallax suave en la foto grande (solo desktop) ---------- */
function parallax(gsap) {
  const mm = gsap.matchMedia();
  mm.add("(min-width: 64rem)", () => {
    gsap.fromTo(
      "[data-hero-img]",
      { yPercent: -4 },
      {
        yPercent: 4,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      }
    );
  });
}

/* ---------- 4. Contadores (18 → cuenta desde 0) ---------- */
function contadores(gsap, ScrollTrigger) {
  const formato = new Intl.NumberFormat("es-AR");
  document.querySelectorAll("[data-contar]").forEach((el) => {
    const final = Number(el.dataset.contar);
    const decimales = String(final).includes(".") ? String(final).split(".")[1].length : 0;
    const estado = { valor: 0 };
    el.textContent = "0";
    ScrollTrigger.create({
      trigger: el,
      start: "top 92%",
      once: true,
      onEnter: () =>
        gsap.to(estado, {
          valor: final,
          duration: 1.4,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = decimales
              ? estado.valor.toFixed(decimales).replace(".", ",")
              : formato.format(Math.round(estado.valor));
          },
        }),
    });
  });
}

/* =========================================================
   API pública (la usa main.js)
   ========================================================= */

export function iniciarAnimaciones() {
  window.__animListo = true; // avisa al script del <head> que no hace falta el plan B

  if (!hayGsap() || sinMovimiento()) {
    document.documentElement.classList.remove("anim");
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  entradaHero(gsap);
  revelados(gsap, ScrollTrigger);
  parallax(gsap);
  contadores(gsap, ScrollTrigger);

  // Cuando cargan las fuentes cambian las alturas: recalculamos los disparadores
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/* Transición entre pasos de la reserva. dir = 1 (adelante) o -1 (atrás) */
export function entradaPaso(contenedor, dir = 1) {
  if (!hayGsap() || sinMovimiento()) return;
  const { gsap } = window;
  gsap.fromTo(contenedor, { opacity: 0, x: 24 * dir }, { opacity: 1, x: 0, duration: 0.4, ease: EASE });
  const items = contenedor.querySelectorAll(".opcion, .dia, .hora");
  if (items.length) {
    gsap.fromTo(
      items,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.35, ease: EASE, stagger: { amount: 0.25 } }
    );
  }
}

/* Feedback al confirmar: el check aparece y se asienta (sin rebote) */
export function entradaListo(contenedor) {
  if (!hayGsap() || sinMovimiento()) return;
  const { gsap } = window;
  gsap
    .timeline({ defaults: { ease: EASE } })
    .fromTo(contenedor.querySelector(".listo__check"), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6 })
    .fromTo(contenedor.querySelectorAll(".listo > :not(.listo__check)"), { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 }, 0.15);
}
