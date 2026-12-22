// Artículo: qué es HYROX. Formato y pesos verificados en hyrox.com/the-fitness-race (15-10-2026);
// sedes y fechas de España en hyrox.es (15-10-2026). Sedes 2027 revisadas el 22-12-2026 (Bilbao 5-7 feb, Málaga 15-18 abr).
const article = {
  slug: "que-es-hyrox",
  title: "Qué es HYROX: formato, estaciones, categorías y cómo inscribirte",
  metaTitle: "Qué es HYROX: formato, estaciones, pesos, categorías e inscripción",
  h1: "Qué es HYROX: formato, estaciones, categorías y cómo inscribirte",
  category: "Guías",
  featured: true,
  date: "2026-10-15",
  updated: "2026-12-22",
  excerpt: "HYROX son 8 km de carrera repartidos en 8 tramos de 1 km, con una estación de trabajo funcional después de cada uno. Te contamos las estaciones, los pesos de cada categoría, las sedes en España y cómo inscribirte.",
  description: "Qué es HYROX: 8 x 1 km de carrera y 8 estaciones (SkiErg, trineo, burpees, remo, farmer, zancadas y wall balls). Pesos por categoría, sedes en España y cómo inscribirte.",
  faq: [
    { q: "¿Cuánto se tarda en hacer una HYROX?", a: "Depende mucho del nivel. Los mejores del mundo bajan de una hora en categoría Pro. Un atleta popular que entrena con regularidad suele moverse entre 1 h 15 min y 1 h 45 min, y en una primera carrera es normal pasar de las 2 horas. No hay tiempo de corte que te descalifique por lento." },
    { q: "¿Dónde se celebran las HYROX en España en 2027?", a: "Con fecha publicada quedan tres: Bilbao (del 5 al 7 de febrero, Bilbao Exhibition Centre, Barakaldo), Madrid (del 17 al 21 de marzo, IFEMA) y Málaga (del 15 al 18 de abril, FYCMA). Valencia y Barcelona ya se corrieron en otoño de 2026 y sus ediciones de 2027 aún no tienen fecha. Tienes cada sede con su estado de inscripción en el calendario HYROX España 2027." },
    { q: "¿Cuánto cuesta una HYROX?", a: "HYROX no publica el precio en hyrox.es: lo ves en la tienda oficial al elegir sede y categoría, y sube por tramos según se acerca la carrera. Open individual es la entrada más barata; Doubles y Relay se pagan por equipo." },
  ],
  content: `
<p><strong>HYROX es una carrera de fitness en pabellón: 8 km en tramos de 1 km y, después de cada uno, una estación (SkiErg, trineo, burpees, remo, farmers carry, zancadas y wall balls). Todos hacen el mismo recorrido con los mismos pesos por categoría, así que tu tiempo vale en cualquier sede del mundo.</strong> No hace falta clasificarse. En España quedan tres sedes con fecha en 2027.</p>

<h2>¿Dónde hay HYROX en España en 2027?</h2>
<div class="table-wrap"><table>
  <thead><tr><th>Ciudad</th><th>Fechas</th><th>Recinto</th></tr></thead>
  <tbody>
    <tr><td><a href="/carreras/hyrox-bilbao-barakaldo-2027">Bilbao</a></td><td>5-7 feb 2027 (lista de espera)</td><td>Bilbao Exhibition Centre, Barakaldo</td></tr>
    <tr><td><a href="/carreras/hyrox-madrid-2027">Madrid</a></td><td>17-21 mar 2027</td><td>IFEMA Madrid</td></tr>
    <tr><td><a href="/carreras/hyrox-malaga-2027">Málaga</a></td><td>15-18 abr 2027</td><td>FYCMA</td></tr>
    <tr><td>Valencia y Barcelona</td><td>Celebradas en otoño de 2026</td><td>2027 sin fecha</td></tr>
  </tbody>
</table></div>
<p>Revisado en <a href="https://hyrox.es/" target="_blank" rel="noopener">hyrox.es</a> el 22-12-2026. Cada sede con su inscripción, en el <a href="/blog/calendario-hyrox-espana-2027">calendario HYROX España 2027</a>. Por zona: <a href="/carreras-hibridas/madrid">Madrid</a>, <a href="/carreras-hibridas/pais-vasco">País Vasco</a> y <a href="/carreras-hibridas/andalucia">Andalucía</a>.</p>

<h2>¿Cómo es el formato de una HYROX?</h2>
<p>1 km corriendo y una estación, ocho veces, siempre en este orden. Entre carrera y estación está la <strong>Roxzone</strong>: el tiempo que pasas ahí cuenta.</p>
<div class="table-wrap"><table>
  <thead><tr><th>Orden</th><th>Estación</th><th>Distancia</th><th>Clave</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>SkiErg</td><td>1.000 m</td><td>Tira con cadera y core; no salgas a tope</td></tr>
    <tr><td>2</td><td>Sled push</td><td>50 m</td><td>Brazos estirados, pasos cortos, sin parar</td></tr>
    <tr><td>3</td><td>Sled pull</td><td>50 m</td><td>Tira con piernas y espalda; ordena la cuerda</td></tr>
    <tr><td>4</td><td>Burpee broad jump</td><td>80 m</td><td>Ritmo constante, saltos medianos</td></tr>
    <tr><td>5</td><td>Remo</td><td>1.000 m</td><td>Empuja con las piernas y baja pulsaciones</td></tr>
    <tr><td>6</td><td>Farmers carry</td><td>200 m</td><td>Pasos rápidos; si sueltas, una sola vez</td></tr>
    <tr><td>7</td><td>Zancadas con saco</td><td>100 m</td><td>La rodilla de atrás toca el suelo en cada paso</td></tr>
    <tr><td>8</td><td>Wall balls</td><td>100 rep.</td><td>Bloques fijos decididos antes; si no llega a la marca, no cuenta</td></tr>
  </tbody>
</table></div>

<h2>¿Qué pesos se usan en cada categoría?</h2>
<div class="table-wrap"><table>
  <thead><tr><th>Estación</th><th>Open mujeres</th><th>Open hombres</th><th>Pro mujeres</th><th>Pro hombres</th></tr></thead>
  <tbody>
    <tr><td>Sled push</td><td>102 kg</td><td>152 kg</td><td>152 kg</td><td>202 kg</td></tr>
    <tr><td>Sled pull</td><td>78 kg</td><td>103 kg</td><td>103 kg</td><td>153 kg</td></tr>
    <tr><td>Farmers carry</td><td>2 × 16 kg</td><td>2 × 24 kg</td><td>2 × 24 kg</td><td>2 × 32 kg</td></tr>
    <tr><td>Zancadas</td><td>10 kg</td><td>20 kg</td><td>20 kg</td><td>30 kg</td></tr>
    <tr><td>Wall balls</td><td>4 kg</td><td>6 kg</td><td>6 kg</td><td>9 kg</td></tr>
  </tbody>
</table></div>
<p>El trineo incluye su propio peso y el del farmers carry es por mano. Doubles y Relay usan pesos Open. Fuente: <a href="https://hyrox.com/the-fitness-race/" target="_blank" rel="noopener">hyrox.com</a>.</p>

<h2>¿Qué categoría elijo?</h2>
<ul>
  <li><strong>Open individual:</strong> la estándar, la de tu primera carrera si vas solo.</li>
  <li><strong>Pro:</strong> mismos metros, más peso. Cuando ya tienes un Open sólido.</li>
  <li><strong>Doubles:</strong> femenino, masculino o mixto. Corréis los 8 km juntos y os repartís las repeticiones como queráis. La entrada más amable.</li>
  <li><strong>Relay:</strong> equipos de 4; cada uno hace 2 km y 2 estaciones. Ideal para niveles muy distintos.</li>
</ul>

<h2>¿Cuánto se tarda?</h2>
<p>No hay tiempo de corte. La élite baja de la hora en Pro; un popular constante, entre 1 h 15 y 1 h 45; en la primera es normal pasar de 2 horas. Calcula el tuyo con la <a href="/calculadora-hyrox">calculadora HYROX</a>.</p>

<h2>¿Cómo te inscribes?</h2>
<ol>
  <li><strong>Elige sede y día:</strong> cada categoría compite en un día y una franja.</li>
  <li><strong>Compra en la tienda oficial</strong> enlazada desde hyrox.es. El dorsal va a tu nombre: evita reventas.</li>
  <li><strong>No esperes:</strong> en Madrid y Barcelona las franjas buenas se agotan.</li>
</ol>

<h2>¿Cómo preparar tu primera HYROX?</h2>
<p>Corre tres días por semana, haz 1 km justo después de una estación y prueba el trineo en un <a href="/centros-entrenamiento">centro HYROX</a>.</p>
<p>El <a href="/plan-entrenamiento-hyrox">plan gratis</a> te da las semanas que faltan con tu fecha. Calzado y pulsómetro, en la <a href="/blog/material-hyrox-carreras-obstaculos">guía de material</a>. Si dudas entre HYROX y una OCR, lee <a href="/blog/hyrox-vs-carrera-hibrida-diferencias">HYROX frente a otras carreras híbridas</a>.</p>

<h2>Preguntas frecuentes</h2>
<div data-block="faq"></div>
`,
};

export default article;
