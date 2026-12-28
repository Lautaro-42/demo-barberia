# Plantilla de turnos · Barbería ("Sillón de barrio")

Sitio de una sola página para servicios con turnos: lista de precios, equipo, trabajos, reseñas, ubicación, horarios y **reserva en 6 pasos que termina en WhatsApp**.
HTML + CSS + JavaScript sin frameworks y sin build. Se sube tal cual a Vercel.

> **Importante: no hay backend.** El sitio calcula los horarios en que atiende el local, pero **no sabe qué turnos ya están tomados**. Por eso el botón dice "Enviar por WhatsApp" y el resumen aclara que el turno queda confirmado cuando el negocio responde. Explicáselo así al cliente: "la web te ordena los pedidos; vos confirmás desde WhatsApp".

---

## Estructura

```
index.html          → estructura de la página + meta tags (SEO / WhatsApp)
favicon.svg         → ícono de la pestaña
css/tokens.css      → colores, fuentes, tamaños, radios, duraciones (la identidad)
css/base.css        → reset, tipografía base, utilidades (casi nunca se toca)
css/components.css  → botones, chips, header, menú, flotante, reserva, visor
css/sections.css    → estilos de cada sección
js/config.js        → TODOS los datos del negocio
js/turnos.js        → lógica de fechas y horarios (sin HTML)
js/render.js        → arma el HTML desde config.js (una función por tipo de card)
js/animations.js    → animaciones GSAP
js/main.js          → menú, filtros, galería, mapa y la reserva en pasos
img/                → poné acá las fotos del cliente
```

---

## Adaptar a un cliente nuevo (≈ 45 minutos)

### 1. Datos: `js/config.js` (20 min)
Completá en orden:

| Bloque | Qué cambiar | Ojo con |
|---|---|---|
| `negocio` | nombre, dirección, WhatsApp, link de Maps | WhatsApp: `549` + característica sin 0 + número sin 15. Ej.: (0223) 15-555-1234 → `5492235551234` |
| `redes` | usuario y URL | Borrá las que no tenga |
| `hero` | kicker, título por líneas, subtítulo, foto | Lo que va entre `*asteriscos*` se resalta con el color de acento |
| `cifras` | números reales del negocio | Si no hay datos reales, dejá `cifras: []` |
| `textos` | títulos de cada sección | Escribilos como habla el dueño |
| `horarios` | franjas de cada día | Horario cortado = dos franjas: `[["10:00","13:00"],["16:00","20:30"]]` |
| `bloqueos` | feriados y vacaciones | Formato `"2027-01-01"` |
| `reserva` | intervalo, anticipación, política | `elegirProfesional: false` saltea el paso 2 |
| `servicios` | nombre, duración (min), precio (sin puntos) | La duración define qué horarios entran antes del cierre |
| `equipo` | nombre, rol, días que trabaja, foto | Con **una sola persona**, la sección y el paso 2 desaparecen solos |
| `galeria` | `modo: "grilla"` o `"antesDespues"` | En antes/después: misma persona, mismo encuadre |
| `resenas` | reseñas **reales** | No inventes reseñas: es engañoso y se nota |

### 2. Identidad: `css/tokens.css` (5 min)
Cambiando los 4 colores marcados con ★ ya cambia toda la página:
- `--c-fondo`, `--c-texto`, `--c-acento`, `--c-sobre-acento`
- Ajustá también `--c-acento-texto` (el acento cuando se usa como texto) y `--c-linea`.

Revisá el contraste en https://webaim.org/resources/contrastchecker/ : texto normal ≥ 4,5:1.

**Fuentes:** si las cambiás, hay que tocar **dos lugares**: el `<link>` de Google Fonts en `index.html` y `--f-display` / `--f-texto` en `tokens.css`.

### 3. Fotos (15 min)
Las fotos de ejemplo son de Unsplash. Para un cliente real usá **sus fotos** (las del equipo y los trabajos tienen que ser reales).

| Foto | Tamaño recomendado | Proporción |
|---|---|---|
| Hero | 1100 × 1375 px | 4:5 vertical |
| Equipo | 700 × 875 px | 4:5 vertical |
| Galería (grilla) | 900 × 900 px | cuadrada, la primera se ve grande |
| Antes/después | 800 × 1000 px | 4:5, las dos con el mismo encuadre |
| Vista previa WhatsApp (`og:image`) | 1200 × 630 px | horizontal |

- Formato **WebP**, calidad 75–80 %. Convertí gratis en https://squoosh.app
- Ideal: menos de 200 KB cada una (el hero, menos de 300 KB).
- Guardalas en `img/` y en config poné la ruta: `foto: "img/equipo-ramon.webp"`.
- Si una foto no carga, se ve un fondo rayado con la descripción, no un ícono roto. Igual: revisá que estén todas.

### 4. Meta tags: `index.html` (5 min)
WhatsApp y Google leen el HTML **sin ejecutar JavaScript**, así que estos datos no salen de config. Editá arriba de todo:
- `<title>` y `<meta name="description">`
- todos los `og:` (título, descripción, URL, imagen)
- `<link rel="canonical">` y `theme-color` (= `--c-fondo`)
- `favicon.svg`: cambiá las iniciales y los colores

### 5. Probar antes de entregar
- [ ] Abrí el sitio en el celu y hacé una reserva completa hasta WhatsApp.
- [ ] El mensaje le llega **al número del cliente** (no al tuyo).
- [ ] Probá un día cerrado, un feriado y el día de hoy a última hora.
- [ ] Compartí el link por WhatsApp y fijate que se vea la vista previa.

---

## Ver el sitio en tu compu
Por usar módulos de JavaScript, **no anda con doble clic** en `index.html`. Necesitás un servidor local:
- **VS Code:** extensión "Live Server" → clic derecho en `index.html` → "Open with Live Server".
- **O con Python:** en la carpeta, `python -m http.server 8000` y abrí http://localhost:8000

---

## Publicar en Vercel (gratis)

**Opción A: con GitHub (recomendada, cada cambio se publica solo)**
1. Creá un repo nuevo en GitHub (ej.: `barberia-don-ramon`) y subí la carpeta.
2. En https://vercel.com → **Add New… → Project** → importá el repo.
3. Framework Preset: **Other**. No hay build: dejá todo vacío y apretá **Deploy**.
4. Te queda en `nombre-del-repo.vercel.app`. Actualizá esa URL en los `og:url` y `canonical`.

**Opción B: sin GitHub.** Instalá la CLI con `npm i -g vercel`, entrá a la carpeta y corré `vercel`.

**Dominio propio:** en el proyecto, Settings → Domains. Un `.com.ar` se registra en NIC Argentina.

---

## Cosas que conviene saber
- **Animaciones:** GSAP llega desde jsdelivr. Si no carga, la página se ve igual, sin movimiento. Con "reducir movimiento" activado en el sistema, no hay animaciones.
- **Guardado:** la reserva a medio hacer y el nombre/teléfono quedan guardados en el navegador del cliente (`localStorage`). Si cambiás de cliente en la misma compu, cambiá `claveGuardado`.
- **Mapa:** se carga recién al tocarlo (el de Google pesa ~500 KB).
- **"Abierto ahora"** se calcula con la hora del celular de quien visita, así que da bien en Argentina.
- **Agregar un servicio:** copiá una línea de `servicios`, cambiale el `id` (único, sin espacios) y listo: aparece en la lista y en la reserva.
