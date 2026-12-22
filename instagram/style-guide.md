# Guía de estilo visual de los Reels (v2, desde el 22-12-2026)

## Regla de oro
**Solo fotografía y vídeo REAL.** Prohibido en la web y en los Reels: dibujo, cómic, tinta, rotoscopia,
ilustración, monigote, muñecos 3D y personas generadas por IA. El generador de ilustraciones (Pollinations), el
monigote de técnica y sus poses se retiraron del código el 22-12-2026.

La pregunta para aprobar cualquier plano: **«¿parece grabado por un profesional en una competición?»**. Nota de 0 a
10; por debajo de 8 no entra.

## Material
- **Vídeo de stock** (Pixabay y Pexels): solo si el ejercicio es EXACTAMENTE el que nombra la voz, con buena técnica,
  plano cercano, esfuerzo real y luz con contraste. Se revisan 4 fotogramas por clip
  (`node video/scripts/explorar-clips.mjs <escena>`). En la revisión del 22-12-2026 ninguna estación de HYROX llegó
  a 8 en Pixabay (trineo, SkiErg, remo, wall balls, farmers carry, sled pull: gimnasio de catálogo, poses, 3D o
  vídeos que no son del ejercicio), así que de momento no se usa vídeo de stock.
- **Fotografía real de competición con movimiento de cámara** (lo que se usa ahora): biblioteca de planos verticales
  en `instagram/clips/biblioteca.json`, generada con `node video/scripts/biblioteca.mjs` desde fotos de Unsplash
  (licencia Unsplash, nunca Unsplash+), Pexels y Wikimedia Commons (CC BY / CC0). Nada de Google Imágenes, Instagram,
  hyrox.com, iStock ni fotos patrocinadas. Autor, licencia y enlace de cada foto están en el registro.
- **Vídeo propio**: es lo que falta para SkiErg, wall balls, farmers carry, sled pull, sled push y burpee broad jump
  (sus Reels van al final de la cola con `requiere_metraje: true`).

## Encuadre
- Atleta ocupando el 50-80 % del plano, esfuerzo visible, público desenfocado o pabellón oscuro detrás.
- Nada de gimnasio vacío, poses de catálogo, gente sonriendo a cámara, planos generales lejanos ni uniformes militares.
- Cada foto da uno o varios planos 1080 × 1920: **abierto**, **medio** o **cerrado** (cara, manos, esfuerzo).

## Etalonado común (biblioteca.mjs)
Contraste un poco más alto, negros profundos, saturación contenida (0,82), sombras ligeramente frías, enfoque suave y
viñeta. Todos los planos con el mismo tratamiento para que la cuenta se reconozca.

## Movimiento (Remotion, `video/src/components/FotoReal.jsx`)
- Empuje lento hacia dentro (zoom de 1,03 a 1,10) con una deriva lateral suave que alterna de sentido entre escenas.
  Sin parallax falso ni capas inventadas: la foto tal cual.
- Transición corta de 5 fotogramas al entrar cada escena. Primer segundo con gancho: foto a pantalla completa y texto
  grande.
- **Técnica**: congelado del plano con una línea fina naranja (y el ángulo, calculado de los propios puntos
  dibujados) y una etiqueta corta. Se define en la escena con `tecnica: { puntos, angulo: "auto", etiqueta }`.

## Variedad
- Ningún plano se repite en días seguidos (lo comprueba `npm run ig:validate`).
- Dentro de un Reel no se repite un plano en escenas seguidas, salvo el movimiento justo antes de su congelado de
  técnica.
- Una estación que nombra la voz solo lleva la foto de ESA estación. Si no hay foto real de ella, la escena va con
  texto y gráfica sobre fondo neutro (`sin_imagen: true`).

## Guiones
- 20-30 s: 40-60 palabras de narración (30 en los de calendario, que enseñan las fechas en pantalla).
- Una correlación nunca se cuenta como causa: «se asoció», «tendían a», «es una asociación, no prueba causa».
- En pantalla, datos y fuentes; la voz no se repite en texto salvo las fechas de los calendarios.

## Almacenamiento
Los planos y clips procesados van a Supabase Storage (bucket `instagram`, carpeta `biblioteca/`), nunca al repo. Los
vídeos renderizados de más de 7 días se borran solos (`video-limpieza.yml`).
