/* =========================================================
   TURNOS — lógica pura de fechas, horarios y formatos.
   No toca el HTML: recibe datos y devuelve datos.
   Así se puede probar fácil y reusar en otras plantillas.
   ========================================================= */

const pad = (n) => String(n).padStart(2, "0");

/* ---------- Conversiones de hora ---------- */

// "16:30" → 990 (minutos desde la medianoche)
export const aMinutos = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

// 990 → "16:30"
export const aHora = (minutos) => `${pad(Math.floor(minutos / 60))}:${pad(minutos % 60)}`;

// "13:00" → "13 h" · "20:30" → "20:30 h" (más natural para leer)
export const horaCorta = (hhmm) => (hhmm.endsWith(":00") ? `${Number(hhmm.slice(0, 2))} h` : `${hhmm} h`);

/* ---------- Conversiones de fecha ---------- */

// Date → "2027-01-15" (usando la hora local, no UTC)
export const claveFecha = (fecha) =>
  `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())}`;

// "2027-01-15" → Date a las 00:00 locales
export const desdeClave = (clave) => {
  const [a, m, d] = clave.split("-").map(Number);
  return new Date(a, m - 1, d);
};

const sumarDias = (fecha, n) => new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + n);

/* ---------- Formatos para mostrar ---------- */

const fmtPrecio = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const fmtDiaLargo = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long" });
const fmtDiaSemana = new Intl.DateTimeFormat("es-AR", { weekday: "long" });
const fmtDiaCorto = new Intl.DateTimeFormat("es-AR", { weekday: "short" });
const fmtMes = new Intl.DateTimeFormat("es-AR", { month: "short" });

// 14500 → "$ 14.500"
export const formatoPrecio = (n) => `$ ${fmtPrecio.format(n)}`;

// 45 → "45 min" · 90 → "1 h 30 min"
export const formatoDuracion = (min) => {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const resto = min % 60;
  return resto ? `${h} h ${resto} min` : `${h} h`;
};

// Date → "jueves 15 de enero"
export const diaLargo = (fecha) => fmtDiaLargo.format(fecha).replace(",", "");

// Date → "jue" (sin punto)
export const diaCorto = (fecha) => fmtDiaCorto.format(fecha).replace(".", "");

// Date → "ene"
export const mesCorto = (fecha) => fmtMes.format(fecha).replace(".", "");

// 0 → "domingo" (usamos una fecha fija que cae domingo)
export const nombreDia = (indice) => fmtDiaSemana.format(new Date(2027, 0, 3 + indice));

const mayuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// [2,3,4,5,6] → "Martes a sábado" · [4,6] → "Jueves y sábado"
export function rangoDias(dias) {
  if (!dias || !dias.length) return "";
  const orden = [...dias].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)); // lunes primero
  const consecutivos = orden.every((d, i) => i === 0 || (d - orden[i - 1] + 7) % 7 === 1);
  if (orden.length === 7) return "Todos los días";
  if (consecutivos && orden.length > 2) {
    return `${mayuscula(nombreDia(orden[0]))} a ${nombreDia(orden[orden.length - 1])}`;
  }
  const nombres = orden.map(nombreDia);
  const ultimo = nombres.pop();
  return mayuscula(nombres.length ? `${nombres.join(", ")} y ${ultimo}` : ultimo);
}

/* ---------- Disponibilidad ---------- */

// ¿Trabaja ese día el profesional elegido? ("" = cualquiera)
function hayProfesional(cfg, profesionalId, diaSemana) {
  const equipo = cfg.equipo || [];
  if (!equipo.length) return true;
  if (!profesionalId) return equipo.some((p) => !p.dias || p.dias.includes(diaSemana));
  const pro = equipo.find((p) => p.id === profesionalId);
  return !pro || !pro.dias || pro.dias.includes(diaSemana);
}

/**
 * Horarios de inicio posibles para un día.
 * Se generan dentro de cada franja, cada `intervalo` minutos,
 * y solo si el servicio TERMINA antes del cierre de la franja.
 * Para hoy, se descartan los que arrancan antes de ahora + anticipación.
 */
export function horariosDelDia(cfg, clave, duracion, profesionalId = "", ahora = new Date()) {
  const fecha = desdeClave(clave);
  const diaSemana = fecha.getDay();
  if ((cfg.bloqueos || []).includes(clave)) return [];
  if (!hayProfesional(cfg, profesionalId, diaSemana)) return [];

  const franjas = cfg.horarios[diaSemana] || [];
  const paso = cfg.reserva.intervalo || 30;
  const esHoy = clave === claveFecha(ahora);
  const minimo = esHoy ? ahora.getHours() * 60 + ahora.getMinutes() + (cfg.reserva.anticipacionMin || 0) : -1;

  const resultado = [];
  for (const [desde, hasta] of franjas) {
    const fin = aMinutos(hasta);
    for (let t = aMinutos(desde); t + duracion <= fin; t += paso) {
      if (t >= minimo) resultado.push(aHora(t));
    }
  }
  return resultado;
}

/**
 * Los próximos N días para el calendario, con el motivo
 * por el que un día no se puede elegir.
 */
export function proximosDias(cfg, duracion, profesionalId = "", ahora = new Date()) {
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const total = cfg.reserva.diasAdelante || 14;
  const dias = [];

  for (let i = 0; i < total; i++) {
    const fecha = sumarDias(hoy, i);
    const clave = claveFecha(fecha);
    const diaSemana = fecha.getDay();
    let motivo = "";

    if ((cfg.bloqueos || []).includes(clave)) motivo = "Cerrado";
    else if (!(cfg.horarios[diaSemana] || []).length) motivo = "Cerrado";
    else if (!hayProfesional(cfg, profesionalId, diaSemana)) motivo = "No atiende";
    else if (!horariosDelDia(cfg, clave, duracion, profesionalId, ahora).length) motivo = "Completo";

    dias.push({ clave, fecha, disponible: !motivo, motivo, esHoy: i === 0 });
  }
  return dias;
}

/**
 * Estado del local para mostrar en el hero:
 * "Abierto ahora · hasta las 13 h" / "Abrimos hoy a las 16 h" / "Abrimos mañana a las 10 h"
 */
export function estadoLocal(cfg, ahora = new Date()) {
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
  const claveHoy = claveFecha(ahora);
  const franjasHoy = (cfg.bloqueos || []).includes(claveHoy) ? [] : cfg.horarios[ahora.getDay()] || [];

  for (const [desde, hasta] of franjasHoy) {
    if (minutosAhora >= aMinutos(desde) && minutosAhora < aMinutos(hasta)) {
      return { abierto: true, texto: `Abierto ahora · hasta las ${horaCorta(hasta)}` };
    }
  }
  const mas = franjasHoy.find(([desde]) => aMinutos(desde) > minutosAhora);
  if (mas) return { abierto: false, texto: `Cerrado ahora · abrimos hoy a las ${horaCorta(mas[0])}` };

  for (let i = 1; i <= 14; i++) {
    const fecha = sumarDias(ahora, i);
    if ((cfg.bloqueos || []).includes(claveFecha(fecha))) continue;
    const franjas = cfg.horarios[fecha.getDay()] || [];
    if (franjas.length) {
      const cuando = i === 1 ? "mañana" : `el ${nombreDia(fecha.getDay())}`;
      return { abierto: false, texto: `Cerrado ahora · abrimos ${cuando} a las ${horaCorta(franjas[0][0])}` };
    }
  }
  return { abierto: false, texto: "Cerrado por ahora" };
}

/* ---------- WhatsApp ---------- */

// Arma el link con el texto codificado (espacios, tildes, saltos de línea)
export const linkWhatsApp = (numero, texto = "") =>
  `https://wa.me/${numero}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;

// Mensaje que recibe el negocio. Escrito como lo mandaría una persona.
export function mensajeTurno(cfg, { servicio, profesional, clave, hora, nombre, telefono }) {
  const lineas = [
    `Hola ${cfg.negocio.nombreCorto || cfg.negocio.nombre}! Quiero pedir un turno:`,
    "",
    `• Servicio: ${servicio.nombre} (${formatoPrecio(servicio.precio)} · ${formatoDuracion(servicio.duracion)})`,
  ];
  if (profesional !== undefined) lineas.push(`• Con: ${profesional ? profesional.nombre : "quien esté libre"}`);
  lineas.push(
    `• Día: ${diaLargo(desdeClave(clave))}`,
    `• Hora: ${hora} h`,
    `• Nombre: ${nombre}`,
    `• Teléfono: ${telefono}`,
    "",
    "¿Me lo confirmás? Gracias!"
  );
  return lineas.join("\n");
}
