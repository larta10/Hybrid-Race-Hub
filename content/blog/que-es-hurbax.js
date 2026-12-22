// Guía: HURBAX. Datos verificados el 15-10-2026 en hurbax.com (formato, modalidades, campeonato,
// sedes 2026 y final de Madrid) y hurbax.com/resultados. Revisado el 03-11-2026 en hurbax.com/eventos
// (fechas de las seis pruebas de 2026, todas finalizadas). Actualizado el 22-12-2026 con las sedes de 2027
// (hurbax.com/eventos y las fichas de cada sede: Santander, 6 km + 6 estaciones, inscripción desde 62 €).
const article = {
  slug: "que-es-hurbax",
  title: "Qué es HURBAX: formato, campeonato y temporada 2027",
  metaTitle: "HURBAX: qué es, formato y fechas de HURBAX 2027",
  h1: "Qué es HURBAX: formato, campeonato y temporada 2027",
  category: "Carreras",
  date: "2026-10-15",
  updated: "2026-12-22",
  racesFilter: { modalidadId: "func-hurbax", name: "hurbax" },
  excerpt: "HURBAX es un circuito español de carreras híbridas que se corre al aire libre por el centro de la ciudad: tramos de 1 km de carrera con una estación tras cada uno, en individual, parejas o equipos de cuatro. En 2027 tiene cinco sedes puntuables, de Santander (13 de marzo) a Oviedo (12 de junio), y una prueba especial en Avilés el 2 de enero.",
  description: "Qué es HURBAX: circuito de carreras híbridas al aire libre con 5 km de carrera y 5 estaciones. Modalidades, campeonato con ranking y clasificación de clubes, sedes 2026, diferencias con HYROX e Hyatlón y próximas pruebas.",
  faq: [
    { q: "¿Qué es HURBAX?", a: "Un circuito español de competición híbrida al aire libre en el que alternas 1 km de carrera con un workout de alta intensidad: 6 km y 6 estaciones en 2027. Tiene ranking nacional y regional, clasificación de clubes y una final nacional." },
    { q: "¿Qué estaciones tiene una prueba HURBAX?", a: "En la prueba de Gijón de 2026 las estaciones fueron remo, wall balls, sandbag lunges, farmers carry y burpee broad jumps, cada una después de 1 km de carrera. Consulta la web de cada sede porque pueden variar." },
    { q: "¿Cuándo es HURBAX 2027?", a: "La temporada 2027 tiene cinco pruebas puntuables: Santander (13 de marzo), Salamanca (10 de abril), Pontevedra (24 de abril), Valladolid (15 de mayo) y Oviedo (12 de junio). Antes hay una edición especial que no puntúa, la Christmas Night de Avilés, el 2 de enero de 2027. La inscripción de Salamanca, Pontevedra, Valladolid y Oviedo abre el 7 de enero de 2027 a las 20:00." },
    { q: "¿Cuánto cuesta inscribirse en HURBAX?", a: "Desde 50 € por persona en parejas y equipos. En Santander 2027 la inscripción individual cuesta 72 € y 62 € por persona en parejas y equipos; en la Christmas Night de Avilés, 60 € y 50 €. La inscripción incluye el plan de entrenamiento en la app de HURBAX." },
    { q: "¿Cómo funciona el campeonato HURBAX?", a: "Cada prueba suma a una clasificación acumulada. Los 20 mejores de cada modalidad (individual, parejas y equipos) se clasifican para la Final Nacional. La de 2026 se celebró el 24 de octubre en el Recinto Ferial de San Sebastián de los Reyes (Madrid), con premios en metálico en individual." },
    { q: "¿Qué diferencia hay entre HURBAX y HYROX?", a: "HURBAX es más corto (6 km y 6 estaciones en 2027 frente a 8 km y 8 estaciones), se corre al aire libre y funciona como un campeonato por puntos con final nacional. HYROX es en interior, siempre con el mismo formato, y no tiene una liga por puntos dentro de España." },
    { q: "¿Pueden competir equipos de un gimnasio o un club?", a: "Sí. Hay modalidad de equipos de 4 atletas (masculina, femenina o mixta) que corren juntos y hacen las estaciones en bloque, con el doble de repeticiones y metros, y existe una clasificación de clubes." },
  ],
  content: `
<p><strong>HURBAX es un circuito español de carreras híbridas que se corre al aire libre, por el centro de la ciudad: alternas 1 km de carrera con una estación de fuerza, en individual, parejas o equipos de cuatro.</strong> En 2027 son 6 km y 6 estaciones (en 2026 eran 5 y 5), con cinco sedes puntuables de marzo a junio y ranking nacional.</p>

<p><strong>HURBAX 2027 en una tabla:</strong></p>
<div class="table-wrap"><table>
  <thead><tr><th>Fecha</th><th>Sede</th><th>Inscripción</th></tr></thead>
  <tbody>
    <tr><td>2 de enero de 2027</td><td><a href="/carreras/hurbax-aviles-christmas-night-2027">Avilés, Christmas Night</a> (no puntúa)</td><td>Abierta hasta el 29 de diciembre. 60 € individual, 50 € por persona en parejas y equipos</td></tr>
    <tr><td>13 de marzo de 2027</td><td><a href="/carreras/hurbax-santander-2027">Santander</a></td><td>Abierta hasta el 7 de marzo. 72 € individual, 62 € por persona en parejas y equipos</td></tr>
    <tr><td>10 de abril de 2027</td><td><a href="/carreras/hurbax-salamanca-2027">Salamanca</a></td><td>Abre el 7 de enero a las 20:00. Desde 50 €</td></tr>
    <tr><td>24 de abril de 2027</td><td><a href="/carreras/hurbax-pontevedra-2027">Pontevedra</a></td><td>Abre el 7 de enero a las 20:00. Desde 50 €</td></tr>
    <tr><td>15 de mayo de 2027</td><td><a href="/carreras/hurbax-valladolid-2027">Valladolid</a></td><td>Abre el 7 de enero a las 20:00. Desde 50 €</td></tr>
    <tr><td>12 de junio de 2027</td><td><a href="/carreras/hurbax-oviedo-2027">Oviedo</a></td><td>Abre el 7 de enero a las 20:00. Desde 50 €</td></tr>
  </tbody>
</table></div>
<p>Si eres del norte lo tienes cerca: mira las <a href="/carreras-hibridas/asturias">carreras híbridas en Asturias</a>, en <a href="/carreras-hibridas/cantabria">Cantabria</a>, en <a href="/carreras-hibridas/galicia">Galicia</a> y en <a href="/carreras-hibridas/castilla-y-leon">Castilla y León</a>.</p>

<p>Es más corto que HYROX y se corre fuera de los pabellones, lo que lo hace muy buena opción para una primera carrera híbrida o para competir a menudo sin desplazarte lejos. Abajo tienes el formato, las modalidades, cómo funciona el campeonato y las próximas pruebas. Si estás empezando, la <a href="/que-es-una-carrera-hibrida">guía de carreras híbridas</a> te sitúa en todos los formatos.</p>

<h2>¿Cómo es una prueba HURBAX?</h2>
<p>La estructura es sencilla: <strong>1 km de carrera y una estación, seis veces en 2027</strong> (cinco en 2026). Según la web oficial, HURBAX une resistencia y fuerza en un mismo circuito al aire libre, y el running conecta las estaciones funcionales. Como referencia, estas fueron las estaciones de Gijón 2026, en este orden; la sexta de 2027 la publica cada sede en su ficha:</p>
<div class="table-wrap"><table>
  <thead><tr><th>Tramo</th><th>Qué haces</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>1 km de carrera + remo</td></tr>
    <tr><td>2</td><td>1 km de carrera + wall balls</td></tr>
    <tr><td>3</td><td>1 km de carrera + sandbag lunges (zancadas con saco)</td></tr>
    <tr><td>4</td><td>1 km de carrera + farmers carry</td></tr>
    <tr><td>5</td><td>1 km de carrera + burpee broad jumps</td></tr>
  </tbody>
</table></div>
<p>Las repeticiones, distancias y pesos de cada estación dependen de la modalidad y la categoría. Consúltalos en la ficha de cada sede en <a href="https://hurbax.com/" target="_blank" rel="noopener">hurbax.com</a> antes de entrenar con carga.</p>

<h2>¿Qué modalidades hay?</h2>
<div class="table-wrap"><table>
  <thead><tr><th>Modalidad</th><th>Quién</th><th>Cómo funciona</th><th>Clasificación</th></tr></thead>
  <tbody>
    <tr><td>Individual</td><td>Masculino o femenino</td><td>Haces todo tú solo</td><td>Absoluta y por edad: 18-29, 30-39, 40-49 y 50+</td></tr>
    <tr><td>Parejas</td><td>Masculina, femenina o mixta</td><td>Formato "You Go - I Go": uno trabaja mientras el otro descansa</td><td>Sin categorías de edad</td></tr>
    <tr><td>Equipos</td><td>4 atletas, masculino, femenino o mixto</td><td>Corréis juntos y hacéis las estaciones en bloque, con el doble de repeticiones y metros</td><td>Por equipos</td></tr>
  </tbody>
</table></div>

<h2>¿Cómo funciona el campeonato?</h2>
<p>HURBAX funciona como una liga. Cada prueba suma a una clasificación acumulada con ranking nacional y regional, y hay también una clasificación de clubes. Al final de la temporada:</p>
<ul>
  <li><strong>Los 20 mejores del ranking</strong> en individual, parejas y equipos se clasifican para la Final Nacional. Si alguno no se inscribe, su plaza pasa al siguiente de la clasificación.</li>
  <li><strong>La Final Nacional 2026</strong> se celebró el sábado 24 de octubre de 2026 en el Recinto Ferial de San Sebastián de los Reyes, a partir de las 12:00. Los resultados están en <a href="https://hurbax.com/eventos" target="_blank" rel="noopener">hurbax.com/eventos</a>.</li>
  <li><strong>Premios en metálico</strong> en la general individual: 1.200, 800 y 400 euros, tanto en hombres como en mujeres.</li>
</ul>
<p>Al inscribirte tienes acceso a una intranet con planes de entrenamiento adaptados a tu nivel, test de marcas y una guía de técnica de cada estación para competir sin penalizaciones.</p>

<h2>Sedes y fechas de HURBAX 2026</h2>
<p>Estas fueron las seis pruebas de la temporada 2026, según la página de eventos de la web oficial. Todas están finalizadas y con resultados publicados.</p>
<div class="table-wrap"><table>
  <thead><tr><th>Fecha</th><th>Sede</th><th>Lugar</th></tr></thead>
  <tbody>
    <tr><td>14 de marzo de 2026</td><td>Santander</td><td>Santander</td></tr>
    <tr><td>25 de abril de 2026</td><td>Valladolid</td><td>Valladolid</td></tr>
    <tr><td>16 de mayo de 2026</td><td>Pontevedra</td><td>Pontevedra</td></tr>
    <tr><td>13 de junio de 2026</td><td>Oviedo</td><td>Oviedo</td></tr>
    <tr><td>26 de septiembre de 2026</td><td>Gijón</td><td>Jardines del Náutico</td></tr>
    <tr><td>24 de octubre de 2026</td><td>Final Nacional</td><td>Recinto Ferial de San Sebastián de los Reyes (Madrid)</td></tr>
  </tbody>
</table></div>

<h2>HURBAX 2027: qué cambia</h2>
<p>Tres cosas. El recorrido crece a 6 km y 6 estaciones. El circuito repite el norte (Santander, Pontevedra, Valladolid y Oviedo) y suma Salamanca; Gijón no está entre las sedes anunciadas. Y la temporada arranca con una prueba de exhibición, la Christmas Night de Avilés del 2 de enero, que se corre de noche por el casco histórico y no suma puntos. La fecha y la sede de la final de 2027 aún no están publicadas. Todas las pruebas, también las de otras marcas, están en el <a href="/calendario">calendario de carreras híbridas</a>.</p>

<h2>Próximas pruebas de HURBAX</h2>
<div data-block="races"></div>
<div data-block="hub-link"></div>

<h2>HURBAX frente a HYROX e Hyatlón</h2>
<div class="table-wrap"><table>
  <thead><tr><th></th><th>HURBAX</th><th>HYROX</th><th>Hyatlón</th></tr></thead>
  <tbody>
    <tr><td>Carrera</td><td>6 x 1 km (5 en 2026)</td><td>8 x 1 km</td><td>6 u 8 tramos de 1 km + tramo final</td></tr>
    <tr><td>Estaciones</td><td>6 (5 en 2026)</td><td>8</td><td>6 (H6) u 8 (H8)</td></tr>
    <tr><td>Precio 2027</td><td>Desde 50 € por persona</td><td>Solo en su tienda oficial, spain.hyrox.com</td><td>H6 individual desde 69 €; H8 desde 79 €</td></tr>
    <tr><td>Dónde</td><td>Al aire libre</td><td>Pabellones y recintos feriales</td><td>Recintos cerrados</td></tr>
    <tr><td>Competición</td><td>Liga por puntos con final nacional y ranking de clubes</td><td>Carreras sueltas y Mundial por clasificación</td><td>Circuito de la Federación Española de Triatlón</td></tr>
    <tr><td>Por equipos</td><td>Parejas y equipos de 4</td><td>Doubles y Relay de 4</td><td>Dobles y relevos</td></tr>
  </tbody>
</table></div>
<p>Si quieres compararlas a fondo, lee <a href="/blog/que-es-hyrox">qué es HYROX</a> y <a href="/blog/que-es-el-hyatlon">qué es el Hyatlón</a>.</p>

<h2>¿Cómo preparar una prueba HURBAX?</h2>
<p>Al ser 6 km y 6 estaciones, el volumen es menor que en HYROX, pero la intensidad es alta y se corre al aire libre, a veces sobre terreno irregular. Lo que funciona:</p>
<ol>
  <li><strong>Series de 1 km</strong> a ritmo de carrera, una vez por semana.</li>
  <li><strong>Sesión combinada</strong> con 3 a 5 rondas de 1 km + estación, sin pararte entre una cosa y otra.</li>
  <li><strong>Wall balls, zancadas y farmers carry</strong> en volumen, que son las estaciones de fuerza resistente.</li>
  <li><strong>Si vas en parejas o equipos,</strong> ensayad juntos cómo os repartís el trabajo.</li>
</ol>
<p>Para una estructura semana a semana, adapta el <a href="/blog/plan-entrenamiento-hyrox-12-semanas">plan de 12 semanas</a> reduciendo el volumen de carrera, y para el calzado mira la <a href="/productos/zapatillas-hyrox">guía de zapatillas para HYROX</a>: lo que sirve para HYROX sirve para HURBAX.</p>

<h2>Preguntas frecuentes</h2>
<div data-block="faq"></div>
`,
};

export default article;
