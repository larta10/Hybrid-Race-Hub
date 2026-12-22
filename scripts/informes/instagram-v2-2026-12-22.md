# Instagram v2: solo fotografía y vídeo real (22-12-2026)

Aplica la «CORRECCIÓN PRIORITARIA»: fuera dibujo, cómic, tinta, rotoscopia, ilustración, monigote, muñecos 3D y
personas generadas por IA, tanto en la web como en los Reels.

## Resumen

| | Antes (v1) | Ahora (v2, desde q02) |
|---|---|---|
| Imagen | Clips de Pixabay + ilustraciones de Pollinations + monigote de técnica | 25 planos de 13 fotografías reales de competición, con etalonado común y movimiento de cámara |
| Técnica | Monigote articulado dibujado | Congelado de la foto real, línea fina naranja, ángulo calculado y etiqueta corta |
| Duración | 35-60 s (60-125 palabras) | 20-30 s (40-60 palabras; los calendarios, 30-38) |
| Repetición | No se controlaba | Un plano no se repite en días seguidos (lo comprueba el validador) |
| Calidad | Revisión a mano sin registro | `qa-visual.mjs`: nota guardada ligada al hash del guion. Con menos de 8 no se publica |
| Storage | Vídeos durante 14 días | Todo lo generado se borra a los 7 días. Nunca se borran `biblioteca/` ni `clips/` |
| Voz | edge-tts Álvaro | Sigue Álvaro. La prueba de Chatterbox con la voz de Pablo está lista y falta su grabación |

## Fase 5: biblioteca de clips y planos

- **Vídeo de stock**: con `video/scripts/explorar-clips.mjs` se revisaron en Pixabay 4 fotogramas por clip (10, 35, 60 y 85 %) de cada estación. **Ninguna llegó a 8**, porque los vídeos no muestran el ejercicio que nombra la voz:
  - «sled push» devolvía trineos de nieve con niños.
  - «rowing» devolvía kayaks y cosechadoras.
  - «SkiErg» devolvía esquí.
  - «wall ball» devolvía pelotas en 3D.
  - Lo único que se acercaba (unos 7) eran planos genéricos de maratón.

  No se usa ninguno. Pexels no tiene clave de API y su web devuelve 403, así que no se pudo revisar.
- **Alternativa del brief: fotografía real de competición con movimiento de cámara.** Son 13 fotos revisadas a mano con la pregunta «¿parece grabado por un profesional en una competición?», todas con nota de 8 a 10:
  - Fuentes: Unsplash con licencia Unsplash (nunca Unsplash+), Pexels y Wikimedia Commons con CC BY 4.0.
  - Planos: 25 recortes verticales (abierto, medio y cerrado) de trineo, burpees, zancadas con saco, remo, salida de carrera, pareja, bici de aire, sendero y OCR.
  - Descartadas:
    - Uniforme militar (Tactical Games).
    - Gente sonriendo a cámara.
    - Fotos con el logo como protagonista.
    - PNG de menos de 1000 px.
    - Una foto de SkiErg que era de Unsplash+.
- **Etalonado común**: saturación 0,82, sombras algo frías, contraste y negros profundos, enfoque suave y viñeta.
- **Créditos**: autor, licencia, enlace y encuadre de cada plano en `instagram/clips/biblioteca.json`.
- **Almacenamiento**: Supabase Storage (`instagram/biblioteca/v1/*.jpg`). En el repo solo está el JSON.
- **Sin repetir en días seguidos**: `asignarPlanos` en `build-queue.mjs` y el aviso de `validate.mjs`.
- **Estaciones sin foto ≥ 8**: sled push (solo hay un atleta), SkiErg, wall balls, farmers carry, sled pull y burpee broad jump. Sus 6 Reels técnicos van al final de la cola, de q25 a q30 (15 a 20 de enero), marcados con `requiere_metraje`. El control de calidad les da menos de 8, así que **no salen hasta que haya vídeo propio**. Si llega su día sin metraje, se publica el siguiente Reel que esté bien o un carrusel.

## Fase 6: voz

- **Grabación de referencia**: `instagram/reels/voz-referencia.*` está en `.gitignore` (commit 3bcb789). No hay ninguna copia en el repositorio.
- **Bucket privado**: creado en Supabase como `privado-voz` (`public: false`, comprobado). La URL pública devuelve 400.
- **Workflow manual** `.github/workflows/voz-chatterbox.yml`:
  - Instala Chatterbox Multilingual en CPU.
  - Baja la grabación del bucket privado, la recorta a 20 s y la borra del runner al terminar.
  - Genera 11 frases con Chatterbox y con Álvaro. Las mide con faster-whisper (small, es) en `video/scripts/voz_comparar.py`:
    - WER por debajo del 5 %.
    - Que HYROX, SkiErg, DEKA y ATHX se reconozcan.
    - Pares mínimos de seseo: caza, cocer, cien, abrazar.
- **Repositorio público**: el repositorio es público y los artefactos de Actions los puede bajar cualquiera con cuenta de GitHub. Por eso las muestras con la voz clonada se suben a `privado-voz/pruebas/<run>/` y el artefacto solo lleva `resultado.json`.
- **Estado**: **no se ha podido ejecutar**, porque falta la grabación de Pablo. **Se queda Álvaro.** El script solo da por ganador a Chatterbox si mejora a Álvaro en todo. Aun así, conviene escuchar las muestras antes de tocar `voz.json`.
- **Licencia**: el código de Chatterbox es abierto, pero en `instagram/reels/VOCES.md` ya constaba la duda sobre los datos y el modelo base. Se usa porque Pablo lo pidió expresamente. Revisarla antes de publicar con esa voz.

### Etiquetado de audio con IA en Meta

- Meta pide a los creadores que etiqueten en la app el audio realista hecho con IA ([Meta](https://www.meta.com/help/artificial-intelligence/1783222608822690/), [Instagram](https://help.instagram.com/761121959519495), [Transparency Center](https://transparency.meta.com/governance/tracking-impact/labeling-ai-content)). Instagram pone como ejemplo un reel con voz en off realista generada con IA.
- Desde diciembre de 2026, el contenido realista hecho con IA que no se declara pierde la recomendación ([TechCrunch, 02-12-2026](https://techcrunch.com/2026/12/02/instagram-cracks-down-on-undisclosed-realistic-ai-generated-content/)).
- **No se ha encontrado** en la Content Publishing API ningún parámetro para poner la etiqueta de IA. Los captions ya dicen «Voz generada con IA.», pero eso no es la etiqueta oficial.
- Con una voz clonada de Pablo el riesgo es mayor, porque es realista y además es la de una persona real.
- Opciones:
  - Poner la etiqueta a mano en cada Reel desde la app.
  - Aceptar el riesgo de que pierdan alcance.

## Fase 7: montaje y guiones

- **Montaje**: `video/src/components/FotoReal.jsx`. Empuje lento (de 1,03 a 1,10) con deriva lateral, grano sutil y degradado para el texto.
- **Técnica**: la cámara se mueve el primer 30 % y luego se congela. La línea se dibuja poco a poco (7 px sobre un trazo de 14 px), con puntos blancos, el arco del ángulo y una etiqueta de 64 px.
- **Retirados**:
  - Del código: `Monigote.jsx`, `poses.js`, `poses-hoja.mjs`, `Ilustracion.jsx`, `ilustraciones.mjs` (Pollinations) e `instagram/assets/ilustraciones/`.
  - Del workflow diario: los pasos de ilustraciones y los secretos `POLLINATIONS_TOKEN` y `HF_TOKEN`.
  - De los validadores: ahora rechazan ilustraciones y poses.
  - De los guiones r110, r116, r117 y r118: sus escenas de monigote.
- **Guiones q02-q30**:
  - De 40 a 60 palabras, con narraciones de 23,8 a 30,4 s.
  - Una correlación nunca se cuenta como causa:
    - q02: «tendían a acabar antes. Es una asociación, no prueba causa».
    - Cafeína y dormir: «estudio sin grupo control».
    - Lesiones: «Estirar no parece proteger de lesiones».
    - Polarizado: «Una salió mejor».
- **Calendarios**: las fechas y sedes salen en pantalla mientras habla la voz. La voz dice solo la ciudad, para que quepa en 30 s.
- **Guía**: `instagram/style-guide.md` reescrita para v2.
- **Numeración**: al pasar al final los Reels sin metraje, la cola cambió de orden. El «q08» del brief, que era el calendario de enero, ahora es **q06**. El q08 actual es remo. Se puntuaron los q02, q03, q05 y q08 actuales.

## Fase 8: control de calidad y publicación

- **`scripts/instagram/qa-visual.mjs`**:
  - Nota automática según cobertura de imagen real o gráfica, duración, narración y si la estación necesita metraje.
  - Con `--video`, detecta segundos en negro y fotogramas lisos, y genera la hoja de control.
  - Guarda la nota de la revisión a ojo en `instagram/clips/qa-visual.json`, ligada al hash del guion. Si el guion cambia, hay que volver a revisarlo.
- **`publish.mjs`**: no publica un Reel v2 con nota menor que 8 y avisa por email. Ese día sale el siguiente Reel de los próximos 7 días que la tenga, y si no hay ninguno, un carrusel. **Nunca queda un día sin publicar.**
- **`.github/workflows/instagram-nocturno.yml`**, cada noche a la 1:30 UTC:
  - Renderiza los próximos 3 días y les pasa el control de calidad.
  - Envía un email si alguno no llega a 8 y guarda las hojas de control como artefacto. Son imágenes de fotos con licencia libre y sin voz.
  - Ejecuta `limpiar-storage.mjs`, que borra lo generado hace más de 7 días.
- **Retraso del cron**: GitHub retrasa el cron varias horas. El 21-12, la ejecución de las 18:00 UTC empezó a las 23:24 UTC y, ya pasada la medianoche en Madrid, no publicó nada. Ya está corregido y subido en **d93476a**:
  - Una ejecución programada entre las 0:00 y las 5:59 de Madrid publica el hueco del día anterior.
  - Se añadieron tres cron más.
  - Sigue habiendo una sola publicación al día.

### Notas de los Reels (revisión a ojo de las hojas de control)

| Reel | Nota | Comentario |
|---|---|---|
| q02 hyrox-donde-se-va-el-tiempo | 8 | Pabellón real en todo el reel, gancho fuerte y gráfica legible |
| q03 hyrox-espana-2027 | 8 | Fotos reales de competición, sedes y fechas en pantalla. Repite dos planos |
| q05 fuerza-economia-carrera | 8 | Fotos reales, gráfica clara, sacos en competición |
| q08 remo-1000-metros | 8,5 | Remo real en campeonato. El congelado con línea y ángulo se lee bien |
| q25 sled-push-postura (técnica) | 7 | El mismo plano de trineo en todo el reel: necesita metraje propio y no sale |

q01 no se ha tocado: su JSON, su audio y `voz.json` siguen igual.

## Dudas y riesgos

- **Carruseles**: siguen usando SVG dibujados (`instagram/assets/svg`). La corrección prohíbe el dibujo «en la web y en los Reels», no en los carruseles, así que no se han tocado. Si se quiere, son el siguiente paso.
- **Fotógrafos de Pexels**: los nombres de las fotos de OCR (Fernando Lucas) salen de la página de la foto. Conviene confirmarlos.
- **Velocidad de la voz**: queda en «-3 %». Subirla a «+4 %» acortaría todo unos 2 s, pero cambiar `voz.json` regenera el audio de todos los Reels. Mejor hacerlo cuando q01 esté publicado.
