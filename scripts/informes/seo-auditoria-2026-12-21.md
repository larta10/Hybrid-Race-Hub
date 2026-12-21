# Auditoría SEO — 21-12-2026 (Search Console, últimos 3 meses)

## Titles y metas (antes → después)

### Guías (title propio, en `lib/blog-seo.js` y `pages/que-es-una-carrera-hibrida.js`)

| Página | Antes | Después |
|---|---|---|
| /que-es-una-carrera-hibrida (6.660 impr., CTR 1 %) | T: Qué es una carrera híbrida: formato, estaciones y cómo empezar<br>D: Correr y hacer fuerza en la misma prueba: eso es una carrera híbrida. Formatos (HYROX, DEKA, OCR), las 8 estaciones y cómo preparar la primera. | T: Carrera híbrida: qué es, tipos y cuál hacer en 2027<br>D: Una carrera híbrida mezcla correr con estaciones de fuerza. HYROX, DEKA, Hyatlón y OCR explicados, y qué prueba elegir en 2027 según tu nivel. |
| /blog/que-es-hyrox (CTR 0,4 %) | T: Qué es HYROX: estaciones, pesos y sedes 2026-2027<br>D: HYROX son 8 tramos de 1 km de carrera con una estación de fuerza tras cada uno. Estaciones, pesos por categoría, sedes en España 2026-2027 e inscripción. | T: Qué es HYROX: pruebas, pesos y sedes en España 2027<br>D: HYROX: 8 km de carrera y 8 estaciones, siempre en el mismo orden. Pesos por categoría, cómo inscribirte y las sedes de España en 2027 con su fecha. |
| /blog/que-es-hurbax (0,8 %) | T: HURBAX: qué es, formato y fechas de HURBAX 2027<br>D: HURBAX es una carrera híbrida al aire libre: 1 km de carrera y una estación, cinco veces. Formato, liga con final nacional y lo que se sabe de HURBAX 2027. | T: HURBAX 2027: qué es, formato y sedes del circuito<br>D: HURBAX es la carrera híbrida que se corre al aire libre por el centro de la ciudad. Formato, categorías y sedes de 2027, de Santander en marzo a Oviedo. |
| /blog/que-es-el-hyatlon (1,1 %) | T: Hyatlón: qué es, formatos H6 y H8 y próximas pruebas<br>D: El Hyatlón es la carrera híbrida de la FETRI: 1 km de carrera y una estación, seis veces (H6) u ocho (H8). Estaciones, diferencias con HYROX y fechas. | T: Hyatlón 2027: qué es, formatos H6 y H8 y sedes<br>D: El Hyatlón es la carrera híbrida de la Federación de Triatlón: H6 y H8, sus estaciones y las seis sedes de 2027, de Sevilla en febrero a Zaragoza. |
| /blog/hyrox-vs-carrera-hibrida-diferencias (1,1 %) | T: ¿HYROX es lo mismo que una carrera híbrida? Diferencias<br>D: HYROX es una carrera híbrida, pero no la única. Diferencias con Spartan, HURBAX, Hyatlón, Hybrid Day, DEKA y OCR, y cuál te conviene según tu perfil. | T: HYROX o carrera híbrida: diferencias y cuál elegir<br>D: HYROX es una marca de carrera híbrida, no la única. En qué se diferencia de DEKA, Hyatlón, HURBAX y las OCR, y cuál te encaja si compites en 2027. |
| /blog/carreras-hibridas-principiantes-primera-prueba | T: Carreras híbridas para principiantes: tu primera prueba<br>D: Cómo elegir tu primera carrera híbrida en España: OCR corta, HYROX en parejas, DEKA o Spartan Sprint. Qué pide cada una y errores típicos al empezar. | T: Tu primera carrera híbrida: cuál elegir y cómo prepararla<br>D: Cómo elegir tu primera carrera híbrida: OCR corta, HYROX en parejas, DEKA o Hyatlón. Qué pide cada una, cuántas semanas preparar y errores típicos. |
| /blog/material-hyrox-carreras-obstaculos | T: Material para HYROX y OCR: lo que de verdad necesitas<br>D: Qué material necesitas para HYROX y carreras de obstáculos: zapatillas, guantes, reloj, ropa y material para entrenar en casa, ordenado por prioridad. | T: Material para HYROX y OCR: qué comprar y qué no<br>D: Lo que necesitas de verdad para HYROX y carreras de obstáculos, por orden de prioridad: zapatillas, guantes, reloj y ropa. Y en qué ahorrarte el dinero. |
| Home | D: Calendario de carreras híbridas 2026-2027 en España: … Mira las de 2027 y elige la tuya. | T: Carreras híbridas en España 2027 · D: Calendario de carreras híbridas en España 2027: HYROX, DEKA, Hyatlón, OCR y Spartan con fecha, precio e inscripción oficial y plan de entrenamiento gratis. |
| /calendario | T: Calendario de carreras híbridas 2026-2027 por mes · H1: Calendario de carreras híbridas 2026-2027 | T/H1: Calendario de carreras híbridas 2027 en España · D: "{N} carreras híbridas con fecha en España…" + intro de ~170 palabras |
| /centros-entrenamiento | H1: Centros para entrenar HYROX y carreras híbridas en España | H1: Centros de entrenamiento HYROX e híbrido en España + párrafo de intro con enlaces |

### Plantilla de fichas de carrera (`pages/carreras/[slug].js`)

- Antes: `{Nombre} {año}: {12-13 dic}, inscripción y categorías` (con recortes).
- Después: `{Nombre} {año}: fecha, precio e inscripción`, con recortes a `…: fecha e inscripción`, `…: {fechas} e inscripción`, `…: inscripción` si pasa de 60.
- Meta: `{Nombre} {año}: {fecha} en {ciudad}. {Precio}. Enlace a la inscripción oficial, plan de entrenamiento gratis hasta el día de la prueba y dónde entrenar cerca.` (con versiones más cortas hasta caber en 155).

Ejemplos (después):
- DEKA Valencia 2027: fecha, precio e inscripción
- DEKA Madrid 2027: fecha, precio e inscripción
- DEKA Toledo 2027: fecha, precio e inscripción
- Hybrid Zone Torrelavega 2027: fecha, precio e inscripción
- ATHX Valencia 2027: fecha, precio e inscripción
- DEKA Vigo 2027: fecha, precio e inscripción

### Plantilla de ciudad de centros (`pages/centros-entrenamiento/[ciudad].js`)

- Antes: `HYROX en {Ciudad}: {N} centros para entrenar | Hybrid Race Hub`
- Después: `HYROX {Ciudad} 2027: dónde entrenar y próximas carreras` (recortes: `…: dónde entrenar y carreras`, `…: dónde entrenar`). El año sale de la fecha.
- Además: resumen arriba ("X centros en {ciudad}"), bloque "Próximas carreras cerca de {ciudad}" justo debajo, FAQ de 3 preguntas con FAQPage, ItemList de centros (ya existía) y, en la ciudad principal de cada provincia, los centros de municipios sin página propia (zona sur de Madrid: Móstoles, Getafe…).

## Pilar nuevo
- `/blog/calendario-hyrox-espana-2027` — T: Calendario HYROX España 2027: fechas, sedes y precios. Tabla por fecha, Barcelona/Valencia 2027 (sin fecha, explicado), precio (dónde se ve), categorías, inscripción, alternativas (Hyatlón, ATHX, DEKA, Hybrid Day) con enlaces a fichas, bloque del plan gratis y FAQ con FAQPage (Barcelona 2027, Valencia 2027, precio, categoría, inscripciones, alternativas).
- Enlazado desde home, /calendario, cada ficha HYROX, el hub HYROX de modalidades, el pie y las páginas del plan.

## Redirecciones creadas (301)
- `/blog/calendario-hyrox-espana-2026-2027` → `/blog/calendario-hyrox-espana-2027`
- `/calendario/2026/{enero…noviembre}` → `/calendario/2027/{mes}`; diciembre 2026 → diciembre 2027 desde el 1-ene (lo hace la propia página).
- 28 fichas `/carreras/*-2026` → su edición 2027 (lista en `lib/race-redirects.json` y en `scripts/informes/calendario-2027-2026-12-21.md`).
- Ningún enlace interno apunta a una URL redirigida (comprobado con grep sobre pages, lib, components y content).

## Plan gratuito
- Bloque "Prepárate para esta prueba con nuestro plan gratuito" en todas las fichas (con la fecha de la carrera ya puesta) y en el pilar HYROX 2027.
- Home: botón del hero, bloque del plan y enlace en "Empieza aquí". Menú: "Plan gratis" (ya estaba).

## Comunidades
- Añadidas País Vasco, Castilla y León, Aragón, Navarra, Extremadura y La Rioja. Con Madrid y Murcia (que ya tenían página) están las 17. Ceuta y Melilla: sin pruebas, sin página.
- Cada ficha enlaza a su comunidad; cada comunidad enlaza a sus ciudades de centros (ya estaba).

## Técnica
- Sitemap: sin fichas redirigidas, meses hasta dic-2027 con carreras, lastmod del mes = último cambio de sus carreras, plantillas a 2026-12-21.
- Fichas celebradas: indexables un año, Event JSON-LD con EventScheduled y sin offers (schema.org no tiene estado "celebrado"; Google pide mantener EventScheduled).
- Organizer en el Event para HURBAX, HYPRO y ATHX.
- Lighthouse móvil: ver resumen final.

## Lighthouse móvil (build de producción en local, 21-12-2026)

| Página | Rendimiento | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|
| / | 92 (74 con la caché de imágenes fría) | 100 | 3,1 s | 162 ms | 0 |
| /calendario | 90 | 100 | 2,9 s | 262 ms | 0 |
| /carreras/athx-by-hypro-mostoles-2027 | 94 | 100 | 2,7 s | 157 ms | 0 |
| /centros-entrenamiento/vigo | 95 | 100 | 2,7 s | 122 ms | 0 |

La primera pasada de la home sale en 74 porque el optimizador de next/image genera el hero en ese momento; en Vercel la imagen ya está en caché. Ya usaban next/image con `priority`, fuentes con `display: optional` y no hay CLS, así que no se tocó nada más.
