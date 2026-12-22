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
- **Estado incoherente**: 160 carreras ya celebradas seguían como "Abierta", "inscripciones abiertas" o "Próximamente", y salía "Inscripción abierta" en la ficha de una prueba que ya pasó. **Pasadas a "Cerrada".** Quedan 4 pasadas con "Pendiente verificar" o "fecha pendiente", que es coherente.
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
