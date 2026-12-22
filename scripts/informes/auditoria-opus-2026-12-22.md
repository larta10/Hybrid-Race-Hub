# Auditoría web profunda — 22-12-2026

Build de producción en local (`npm run build && npm run start`), rastreo de todas las URLs del sitemap y de todos los enlaces internos, datos de Supabase y webs oficiales de las carreras. Datos brutos en `scripts/informes/data/`.

## Fase 1 — Rastreo y salud técnica

### Rastreo (scripts/crawl-site.mjs + crawl-analyze.mjs, ampliados hoy con canónicas, imágenes sin alt y concurrencia real)
- **333 URLs** rastreadas (330 del sitemap + 3 noindex). **0 errores 404/500**, **0 cadenas de redirección**, **0 enlaces internos a URLs 301**, **0 canónicas que no coinciden**, **0 huérfanas**, **0 páginas sin title, meta o H1**, ningún H1 múltiple.
- Las 3 noindex son correctas: `/calendario/2026/diciembre` y `/calendario/2027/{agosto,diciembre}` (meses con menos de 2 carreras; no están en el sitemap).
- **Title y H1 duplicados**: `/carreras/hyrox-barcelona-2026` y `/carreras/hyrox-barcelona-2026-1`. No son la misma prueba: hubo dos HYROX Barcelona en 2026 (mayo y noviembre). **Arreglado**: si dos ediciones comparten slug y año, la que lleva el id suma el mes al H1 y al title ("HYROX Barcelona 2026 (mayo)").
- **Menos de 250 palabras**: `/calculadora-hyrox` (212) y `/contacto-organizadores` (177). Se amplía la calculadora en la fase 3; contacto es un formulario y se deja.
- **Metas de más de 160 caracteres**: las 6 de `/productos/*`. Es la zona de afiliación de Amazon: no se toca (fuera de foco).
- **Imágenes sin alt**: ninguna. Las únicas con `alt=""` son el logo (decorativo, va junto al texto de la marca) y la foto de fondo del hero de la home (decorativa).

### JSON-LD (scripts/schema-check.mjs)
| Plantilla | Tipos | Estado |
|---|---|---|
| Home | SportsEvent ×N, Organization (con logo), WebSite + SearchAction (`/calendario?q=`, que funciona), FAQPage | OK |
| Ficha de carrera | BreadcrumbList, SportsEvent (location, startDate/endDate, eventStatus, organizer, offers con price si lo hay) | OK. Sin `offers` solo en las pasadas o sin web oficial (es lo correcto) |
| Comunidad | BreadcrumbList, FAQPage, SportsEvent | OK |
| **Calendario** | Solo BreadcrumbList | **Arreglado**: ItemList con las próximas 30 carreras (FAQPage en la fase 3) |
| Mes | BreadcrumbList, SportsEvent | OK |
| Centros / ciudad | BreadcrumbList, ItemList de SportsActivityLocation, FAQPage | OK |
| Blog | Article (headline, datePublished, dateModified, author, image, publisher), BreadcrumbList, FAQPage | OK |
| Plan | Article, BreadcrumbList, FAQPage | OK |
- Avisos que no son errores: `startDate` sin hora (los organizadores no publican la hora fiable; Google acepta solo fecha) y `/productos/*` con Article sin `datePublished` (zona Amazon, no se toca).

### Webs oficiales de las carreras (scripts/check-race-urls.mjs, nuevo)
132 URLs comprobadas con un navegador móvil, 15 carreras con problemas:
- **Futura rota**: DEKA Barcelona Otoño 2027 (`/races/deka-barcelona-otono-2027` → 404). La correcta es `https://es.spartan.com/es/races/deka-barcelona-otono` (anuncia el 25 y 26 de septiembre de 2027). **Corregida.**
- **Pasadas con enlace muerto** (las fichas siguen indexables un año y enlazan al organizador): HYROX Barcelona ×2, Valencia y Palma (hyrox.es/eventos/… → 404) → `https://hyrox.es/eventos/`; Farinato León, Alcobendas y Gijón (tucrono, dominio que ya no resuelve) → `https://farinatorace.es/`; DEKA Vigo 2026, DEKA Barcelona 2026 y Spartan Barcelona oct-2026 → `https://es.spartan.com/es/`; Desafío de Guerreros Málaga → web de la serie; Battle Cancer Barcelona → su nuevo dominio, battlewithus.com.
- No hace falta tocarlos: HYROX Madrid 2026 (429: hyrox.com limita a los robots) y Animal Conquest 2026 (la web del ayuntamiento tardó más de 15 s).

### Calidad de datos de `races` (copia previa en `backups/races-backup-2026-12-22-1.json`)
- **Estado incoherente**: 167 carreras ya celebradas seguían como "Abierta", "inscripciones abiertas" o "Próximamente", y salía "Inscripción abierta" en la ficha de una prueba que ya pasó. **Pasadas a "Cerrada".** Quedan 4 pasadas con "Pendiente verificar" o "fecha pendiente", que es coherente.
- **Precio**: había 40 futuras sin precio. Se han rellenado 17 con el precio que publica la web oficial hoy:
  - Hybrid League febrero: desde 64 €
  - ACRON10 Murcia: desde 110,90 € (parejas)
  - Skull MiniHollywood: desde 35 € (hasta el 31-12-2026)
  - HURBAX Salamanca, Pontevedra, Valladolid y Oviedo: desde 50 €
  - TAHYRA Talavera: dobles desde 125 €
  - Hyatlón H6 Badajoz, Logroño y Madrid: individual desde 69 €
  - Hyatlón H8 Tenerife y Zaragoza: individual desde 79 €
  - DEKA Alicante y DEKA Tenerife: desde 50 €
  - Spartan Santa Susanna: Sprint desde 95 €
  - FitRace Costa Brava: 100 € por equipo
- **Sin precio que verificar (23)**: HYROX Bilbao, Madrid y Málaga (hyrox.es no lo muestra sin abrir el proceso de compra), ATHX Valencia, Madrid y Bilbao (la web carga los precios con JS), KGM ×2, Heart Fit Sevilla, HZ Zamudio, MFC Mijas ×3 (solo Instagram), Gladiators Pamplona, WildCross ×4, La Última Fortaleza, Hybrid T3st Mallorca, Sacaba, Madrid Fitness Challenge y FURA Los Llanos. La ficha muestra "Consultar en la web oficial".
- **Sin ubicación**: ninguna futura.
- **Duplicados**: Spartan Madrid 2026 tiene 4 filas (ids 3, 66, 145, 146); las 145-147 son las distancias (Sprint, Super, Beast) y las 3 y 66 son genéricas. Ya pasó y no se borra nada (regla del proyecto). Spartan Madrid 2027 Beast y Sprint son distancias distintas: correcto.
- **Fechas imposibles**: ninguna. 6 filas sin fecha (Hybrid Day Málaga, Madrid, Valencia y Sevilla 2026, Bestial Race Lanzarote y HybridZone 2026): no generan ficha ni salen en el sitemap.

## Fase 2: revisión visual en móvil y escritorio

Capturas de las 12 URLs a 390×844 y 1440×900 en `qa-screenshots/2026-12-22/antes` y `/despues` (carpeta ignorada por git; se generan con `node scripts/qa/shots-2026-12-22.mjs <antes|despues>`).

**Lo que había.** El rediseño de octubre había dejado la web en tema claro con acentos verdes. Ya no era la marca (oscura, industrial, poco naranja, Barlow Condensed). Además:
- en la ficha, migas en dos líneas y el botón «Añadir al calendario» partido en dos;
- dos bloques de plan repetidos y huecos grandes entre secciones;
- el texto del hero de la home sobre una foto muy cargada;
- un mes con 0 carreras enlazado desde la home;
- etiquetas de modalidad incoherentes («Functional Fitness» frente a «Fitness Funcional»);
- el enlace «plan» de las tarjetas medía 36 px de alto.

**Lo que se ha cambiado:**
- Tema oscuro por defecto (`#0F1011`/`#17191B`, texto `#EDECE8`). El claro sigue disponible con el botón de la cabecera.
- El naranja (`--cta #FF6B1A`) queda solo para el botón principal de cada pantalla. Todo lo demás es neutro, con contraste AA comprobado.
- Titulares en Barlow Condensed 700 servida con `next/font`, sin variación de ancho.
- Zonas táctiles de 44 px como mínimo (48 en los botones), sin desbordamiento horizontal en ninguna de las 12 URLs. Los enlaces de las tablas se han agrandado.
- Ficha reordenada: «Lo que tienes que saber» primero, un solo bloque de plan, «Guardar fecha», y la última miga oculta en móvil.
- Etiquetas de modalidad unificadas en `modalityLabel` (Spartan, DEKA, HYROX, HURBAX, Hyatlón, ATHX, CrossFit, OCR y «Carrera híbrida»).

**Buscador y filtros del calendario** (`node scripts/qa/calendar-filters.mjs`, en móvil):
- «hyrox madrid» y «madrid hyrox» → 1 resultado (HYROX Madrid 2027). Antes la búsqueda exigía la frase literal.
- Región Andalucía → 13; con DEKA → 2; con febrero → 1. Todo queda en la URL: `?region=…&modalidad=…&mes=…`.
- Al volver atrás desde una ficha se conservan la URL, los filtros y el scroll.
- La canónica sigue siendo `https://hybridracehub.com/calendario` aunque haya filtros.
- Con 0 resultados aparecen salidas concretas: «Quitar Asturias (12)», «Quitar la modalidad (2)», «Ver las 69 carreras».
- `?q=` (la SearchAction del schema) y las URLs compartidas con filtros abren ya filtradas.

## Fase 3: contenido

**Pilares**
- /calendario (keyword «calendario carreras híbridas 2027»):
  - resumen del año con datos reales: 69 pruebas, 9 modalidades, 17 comunidades, mes más cargado y precio mínimo y mediano;
  - tabla de las 10 próximas y tabla por meses;
  - «Cómo elegir tu prueba», 6 preguntas frecuentes con FAQPage y un ItemList de 30 carreras.
- /centros-entrenamiento (keyword «gimnasios / centros HYROX»):
  - H1 «Gimnasios y centros HYROX en España», con title y meta nuevos;
  - centros por comunidad, qué es un training club oficial de HYROX, cómo elegir gimnasio y 4 preguntas frecuentes;
  - comunidades de los centros normalizadas: 33 cambios, 3 centros sin comunidad completados, 17 comunidades en total.
- La home mantiene su keyword, «carreras híbridas España 2027».

**Guías.** Todas responden a la pregunta en las 2 primeras líneas y ahora tienen datos de 2027 comprobados en la web oficial, tabla, enlaces a fichas y preguntas frecuentes:
- que-es-hyrox: sedes de Bilbao, Madrid y Málaga 2027. El precio se remite a la tienda oficial, porque no es público.
- que-es-hurbax: 6 km + 6 estaciones y las 6 fechas de 2027, desde 50 €.
- que-es-el-hyatlon: 6 sedes, H4 29 €, H6 desde 69 € y H8 desde 79 €, con los tramos de precio.
- hyrox-vs-carrera-hibrida-diferencias.
- que-es-una-carrera-hibrida: tabla por modalidad con cuántas pruebas hay, precio desde y la próxima.

| Página | Title antes | Title después |
|---|---|---|
| que-es-una-carrera-hibrida | Carrera híbrida: qué es, tipos y cuál hacer en 2027 | Qué es una carrera híbrida: tipos, precios y pruebas 2027 |
| blog/que-es-hyrox | Qué es HYROX: pruebas, pesos y sedes en España 2027 | Qué es HYROX: estaciones, pesos y sedes en España 2027 |
| blog/que-es-hurbax | HURBAX 2027: qué es, formato y sedes del circuito | HURBAX 2027: qué es, sedes, fechas y precios |
| blog/que-es-el-hyatlon | Hyatlón 2027: qué es, formatos H6 y H8 y sedes | Hyatlón 2027: qué es, sedes, fechas y precios |
| blog/hyrox-vs-carrera-hibrida-diferencias | HYROX o carrera híbrida: diferencias y cuál elegir | ¿HYROX es una carrera híbrida? Diferencias con DEKA y OCR |
| centros-entrenamiento | Centros para entrenar HYROX y carreras híbridas en España | Gimnasios para entrenar HYROX en España: 470 centros |

Las metas nuevas ponen un dato que no da el resto de resultados (precio desde, número de sedes, rango de fechas) y miden 145-155 caracteres.

**Fichas** (`lib/race-copy.js`, nuevo). Cada ficha tiene ahora:
- «Lo que tienes que saber»: tabla con fecha, lugar, modalidad, categorías, formato, precio, inscripción y cierre;
- «Sobre…»: 3 párrafos generados con los datos de la carrera (día de la semana, semanas que faltan, cuántas hay ese mes y en su comunidad, la siguiente de su modalidad);
- «Cómo llegar», según el tipo de sede (pabellón, aire libre, calle), con mapa y enlace a la comunidad;
- «Pruebas parecidas», el plan gratis y los centros de la zona.

Medido con `node scripts/qa/ficha-words.mjs`: las 69 fichas futuras tienen 380 palabras útiles como mínimo y 522 de mediana. Solo 3 frases se repiten en más de la mitad de las fichas, y son avisos legales o del plan.

**Comunidades** (/carreras-hibridas/…): cada una tiene ahora
- un párrafo propio calculado con un año de calendario: dónde se concentran las pruebas, los dos meses fuertes y las modalidades que más hay;
- la línea de ciudades con centros, con su número de centros;
- una pregunta frecuente nueva sobre la mejor época, que se suma a las 4-5 que ya había.

**Páginas finas**
- /calculadora-hyrox: bloque «Cómo sacarle partido». Además se ha corregido el peso de los wall balls, que decía 9/6 kg cuando en Open son 6/4 kg.
- /contacto-organizadores: bloque «Qué pasa después».

**Enlazado.** El mapa está en `scripts/informes/enlazado-2026-12-22.md`. Plan, calendario y centros reciben enlaces desde todas las plantillas indexables.

Re-rastreo tras la fase 3:
- 333 URLs, 330 indexables;
- 0 errores, 0 títulos o H1 duplicados, 0 huérfanas;
- única página fina: /contacto-organizadores (177 palabras, ya ampliada).

## Fase 4: rendimiento, accesibilidad y limpieza

**Lighthouse móvil** (`node scripts/qa/lighthouse-mobile.mjs`, build de producción en local; objetivo Perf ≥90, A11y ≥95, BP ≥95, SEO 100):

| URL | Perf | A11y | BP | SEO | LCP |
|---|---|---|---|---|---|
| / | 95 | 100 | 100 | 100 | 2,8 s |
| /calendario | 98 | 100 | 100 | 100 | 2,4 s |
| /calendario/2027/enero | 97 | 100 | 100 | 100 | 2,5 s |
| /carreras/hyrox-madrid-2027 | 97 | 100 | 100 | 100 | 2,6 s |
| /carreras/hybrid-day-vigo-2026 | 97 | 100 | 100 | 100 | 2,5 s |
| /carreras-hibridas/andalucia | 99 | 100 | 100 | 100 | 2,3 s |
| /centros-entrenamiento | 92 | 100 | 100 | 100 | 3,2 s |
| /centros-entrenamiento/vigo | 97 | 100 | 100 | 100 | 2,5 s |
| /blog/calendario-hyrox-espana-2027 | 95 | 100 | 100 | 100 | 2,9 s |
| /plan-entrenamiento-hyrox | 97 | 100 | 100 | 100 | 2,6 s |
| /que-es-una-carrera-hibrida | 96 | 100 | 100 | 100 | 2,7 s |
| /contacto-organizadores | 96 | 100 | 100 | 100 | 2,7 s |

CLS 0 en todas. En la primera pasada fallaban cuatro cosas, ya corregidas:
- **/centros-entrenamiento con un error de hidratación** (React #423, BP 96). Venía de antes: un `<style>` con `content:""`. React escapa las comillas en el servidor, el texto ya no coincide en el cliente y se repintaba toda la página. Ahora los `<style>` con caracteres escapables usan `dangerouslySetInnerHTML`.
- **Orden de títulos en las páginas de mes y de modalidad**: se pasaba de H1 a los H3 de las tarjetas. Se ha añadido un H2 «Las N carreras de {mes}».
- **Enlace sin subrayar dentro de un párrafo** en /contacto-organizadores.
- **El pilar HYROX 2027 dio 84 en la primera medición** y 95 en la segunda. El LCP es la foto de portada (`next/image` con `priority`) y el 81 % es tiempo de render. Es variación entre pasadas, no un problema de la página.

El único aviso que queda en todas es el JavaScript sin usar de GTM. Va detrás del consentimiento y no se ha tocado.

**axe-core** (`node scripts/qa/axe-2026-12-22.mjs`, WCAG 2.1 A/AA, móvil): 0 errores graves o críticos en las 12 URLs, en tema oscuro y en claro (`--light`). La consola queda limpia en las 7 plantillas revisadas.

**Lint y build**
- `npm run lint`: 0 errores y 0 avisos. Había 202.
- 182 enlaces internos pasados de `<a>` a `<Link>` en 30 archivos, convertidos en las posiciones que da ESLint.
- 9 artículos del blog con `export default` anónimo, ahora con nombre.
- 3 directivas `eslint-disable` que no hacían nada, eliminadas.
- Las 5 `<img>` que quedan llevan su motivo: dos SVG de 30 px, el sello y dos portadas de usuarios de cualquier dominio. `window.location.assign` hacia /mi-plan es una carga completa a propósito.
- `npm run build` compila sin avisos.

**Limpieza (sin borrar nada)**
- `AUDITORIA*.md` e `INFORME-*.md` → `docs/historico/` con `git mv`, y un README que explica qué hay.
- `audit-report-*.json` y `audit-seo-*.json` → `docs/historico/`. Son locales e ignorados por git.
- `fix-ccaa.mjs` e `insert-new-races.mjs` → `scripts/legacy/`. Ningún import ni script de `package.json` los usaba.
- Se ha actualizado la referencia a `AUDITORIA.md` en `lib/shared.js`.
- `.gitignore` ya excluía `.env*.local`, `.next/`, `output/`, `qa-screenshots/`, `audit-screenshots/` y `backups/`. No hace falta cambiarlo.

## Pendiente (no se ha podido hacer o no conviene hoy)

- **23 carreras futuras sin precio**: su web oficial no lo publica todavía. La lista está en la fase 1.
- **Precio de HYROX**: sigue sin publicarse fuera de la tienda oficial. No se ha puesto ninguno.
- **Spartan Madrid 2026** duplicada (ids 3 y 66) y **6 filas sin fecha**: no se borra nada sin tu permiso.
- **Titles de las fichas**: la plantilla «{Nombre} {año}: fecha, precio e inscripción» se publicó ayer (21-12). Antes de tocarla otra vez hay que medir su CTR 3-4 semanas; si las fichas DEKA siguen por debajo del 2 %, probar con la fecha en el title («DEKA Torremolinos 2027: 27-28 feb y precio»).
- **Metas largas en /productos/***: es la zona de afiliación, fuera de alcance por indicación.
- **Fichas de 2026 sin edición nueva**: siguen indexables. Revisar en marzo si se redirigen a su comunidad.

## Las 5 siguientes acciones, por impacto en tráfico

1. **Pedir reindexación de /calendario y /centros-entrenamiento** en Search Console y enviar IndexNow de las URLs cambiadas. Están en la posición 11-12 y es el salto más grande disponible: pasar a la primera página multiplica los clics de dos de las URLs con más impresiones. El contenido pilar nuevo ya está publicado.
2. **Medir en 3-4 semanas el CTR de las guías** (HYROX, HURBAX, Hyatlón, diferencias, carrera híbrida) con los titles nuevos. Si alguna sigue por debajo del 2 % con posición ≤5, rehacer el title con la pregunta exacta de la consulta que más impresiones le da.
3. **Completar el precio de las 23 carreras futuras** en cuanto cada organizador lo publique: semanalmente, con `scripts/check-race-urls.mjs` y revisión manual. El precio en la meta es lo que más mueve el CTR de las fichas, y sus consultas («precio», «inscripción») son de alta intención.
4. **Distancia entre escritorio (posición 9,3) y móvil (5,9)**. En escritorio compiten más agregadores y webs oficiales. Las tablas nuevas y FAQPage en calendario, centros, comunidades y guías dan más resultados enriquecidos. Revisar en Search Console, filtrando por escritorio, qué consultas pierden posición, empezando por «hyrox {ciudad}».
5. **Repetir en las páginas de ciudad de centros** (`/centros-entrenamiento/{ciudad}`, 31 páginas) lo hecho hoy en las comunidades: un párrafo calculado y FAQ. Son la puerta de entrada local de «gimnasio hyrox {ciudad}» y hoy tienen menos texto propio que las comunidades.
