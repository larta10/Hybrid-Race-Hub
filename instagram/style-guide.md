# Guía de estilo visual de los Reels (desde el 21-12-2026)

Un único estilo para todas las ilustraciones de escena, para que la cuenta se reconozca de un vistazo.

## Estilo
- **Ilustración editorial tipo novela gráfica**: tinta negra, sombreado a plumilla y grano de papel. Nada de render 3D, brillo plástico ni "look IA".
- **Paleta oscura y limitada**: negro, 3-4 grises y un único acento sobrio (acero claro `#A9C4E0`). Sin naranja salvo un dato clave puntual en el texto, nunca en la ilustración.
- **Deportistas reales en movimiento** de HYROX y OCR: sled push, sled pull, wall balls, remo, SkiErg, burpee broad jump, farmers carry, zancadas con saco, carrera, muro y cuerda en OCR. Cuerpos creíbles, proporciones normales, ropa deportiva sencilla.
- **Encuadre**: plano medio o general, en ángulo de 3/4 o lateral. **Sin primeros planos de manos ni caras** (es donde más se notan los fallos).
- **Sin texto, logos ni marcas** dentro de la imagen. El texto lo pone Remotion encima.
- El **monigote** de `Monigote.jsx` sigue siendo solo para explicar técnica (ángulos, "así sí / así no"). Nunca títeres, avatares ni muñecos.

## Prompt base (lo añade `video/scripts/ilustraciones.mjs`)
> editorial graphic novel illustration, ink drawing with crosshatching and paper grain, dark limited palette of black and greys with a single muted steel-blue accent, realistic athletic proportions, dynamic but believable movement, indoor industrial arena with dramatic side light, medium-wide shot, three-quarter view

Prompt negativo (en el texto, porque Pollinations no tiene campo propio): *no text, no letters, no logos, no watermark, no close-up of hands or faces, no extra limbs, no deformed body, no 3d render, no glossy plastic look, no cartoon, no anime*.

## Coherencia
- **Semilla fija por serie** (`serie` en la escena): ciencia, tecnica, calendario y comunidad tienen su semilla base. Cada escena suma su índice a esa base.
- Mismo tamaño de salida (1152 x 2048, se recorta a 1080 x 1920 con margen para el movimiento de cámara).

## Posprocesado propio (sharp)
1. Recorte del 7 % inferior: el plan gratuito de Pollinations pone ahí su marca de agua (ignora `nologo`).
2. Grises normalizados y reescalado a 1152 x 2048 (el plan gratuito entrega ~576 x 1024).
3. **Trazo de tinta**: bordes (laplaciano) umbralizados en negro, multiplicados encima.
4. **Cuantización de paleta** a 8 tonos mezclada al 55 % con la imagen en grises (efecto impresión sin perder estructura).
5. Tinte frío hacia el acento, **grano** de papel y **viñeteado**.

El original se guarda en `instagram/assets/ilustraciones/raw/`: `node video/scripts/ilustraciones.mjs --reestilar` reaplica el estilo sin regenerar.

## Revisión a ojo
Cada imagen de la biblioteca se revisa antes de usarla. Si el movimiento no es creíble (ejercicio equivocado, cuerpo deformado),
se marca como rechazada en `instagram/assets/ilustraciones/revision.json` (con el motivo) y la escena sale con el fondo neutro; para la técnica de cada estación manda el monigote.

## Límites del plan gratuito de Pollinations
1 imagen cada 45 s por red y resolución reducida. El generador espera solo; con `POLLINATIONS_TOKEN` (secreto opcional) no hay espera.

## Control de calidad automático
- La descarga tiene que ser una imagen (JPEG/PNG/WebP) de al menos 40 KB y 512 px de ancho, y no puede ser casi plana (desviación típica de luminancia > 18).
- Si falla: otra semilla (hasta 3), después Hugging Face (FLUX.1-schnell, solo si existe `HF_TOKEN`) y, como último recurso, una foto real de Unsplash relacionada (solo si existe `UNSPLASH_ACCESS_KEY`; se guarda el autor para el crédito). Si no hay nada, la escena usa el fondo abstracto de siempre.

## Caché
Cada imagen procesada se guarda en `instagram/assets/ilustraciones/<hash>.jpg` (hash de prompt + semilla + versión del estilo) y se versiona en el repo: no se regenera nunca si ya existe.

## Animación (Remotion, `video/src/components/Ilustracion.jsx`)
- Movimiento lento de cámara (Ken Burns) con **parallax por capas**: fondo desenfocado que se mueve en un sentido y figura nítida en el contrario.
- Transiciones cortas (5 fotogramas de zoom) y el **primer segundo con gancho**: imagen a pantalla completa y texto grande.
- Gráficas de datos reales animadas (barras y líneas, `GraficaAnimada.jsx`) cuando el guion cita un estudio, con la referencia corta en pantalla.
