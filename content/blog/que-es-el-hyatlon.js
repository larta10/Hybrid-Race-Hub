// Guía: Hyatlón. Datos verificados el 15-10-2026 en hyatlon.org (formatos, modalidades, sedes)
// y en triatlon.org (aprobación por la FETRI y papel de World Triathlon). Actualizado el 22-12-2026 con las seis sedes
// de 2027 y las tarifas por tramos que publica hyatlon.org (ficha de Sevilla 2027).
const article = {
  slug: "que-es-el-hyatlon",
  title: "Qué es el Hyatlón: formatos H6 y H8, estaciones y calendario",
  metaTitle: "Hyatlón: qué es, formatos H6 y H8 y próximas pruebas",
  h1: "Qué es el Hyatlón: formatos H6 y H8, estaciones y próximas pruebas",
  category: "Carreras",
  date: "2026-10-15",
  updated: "2026-12-22",
  // Bloque dinámico de próximas pruebas (Supabase)
  racesFilter: { modalidadId: "func-hyatlon", name: "hyatl[oó]n" },
  excerpt: "El Hyatlón es la carrera híbrida oficial de la Federación Española de Triatlón: tramos de 1 km de carrera alternados con estaciones funcionales, en formato H6 o H8 (y H4 para empezar). En 2027 tiene seis sedes, de Sevilla en febrero a Zaragoza en noviembre, desde 29 €.",
  description: "Qué es el Hyatlón, la carrera híbrida oficial de la FETRI: formatos H6 y H8 con sus estaciones, modalidades (individual, dobles, relevos y ParaHyatlón), diferencias con HYROX y próximas pruebas en España.",
  faq: [
    { q: "¿Cuándo y dónde es el Hyatlón en 2027?", a: "Sevilla, H8, del 12 al 14 de febrero; Badajoz, H6, del 23 al 25 de abril; Logroño, H6, del 30 de abril al 2 de mayo; Tenerife, H8, del 8 al 10 de octubre; Madrid, H6, del 22 al 24 de octubre, y Zaragoza, H8, del 12 al 14 de noviembre." },
    { q: "¿Cuánto cuesta el Hyatlón?", a: "Depende del formato y del tramo de inscripción. En Sevilla 2027: H4 Starter 29 €; H8 individual 79, 89 o 99 € (promocional, estándar o final); dobles 139 a 179 € por pareja, y relevos 149 a 189 € por equipo. En las sedes H6 el individual empieza en 69 €." },
    { q: "¿En qué se diferencia el Hyatlón de HYROX?", a: "El H8 usa las mismas ocho estaciones que HYROX y en el mismo orden. La diferencia está en quién lo organiza (una federación deportiva frente a una empresa privada), en que existe el formato corto H6 y en que hay modalidad ParaHyatlón para deportistas con discapacidad." },
  ],
  content: `
<p><strong>El Hyatlón es la carrera híbrida oficial de la Federación Española de Triatlón (FETRI): tramos de 1 km de carrera y una estación funcional detrás de cada uno, en recinto cerrado.</strong> Hay dos formatos, H6 (6 estaciones) y H8 (8), y en 2027 tiene seis sedes, desde 29 € el H4 Starter y 69 € el H6 individual.</p>

<h2>Hyatlón 2027: sedes, fechas y precios</h2>
<div class="table-wrap"><table>
  <thead><tr><th>Fechas</th><th>Sede</th><th>Formato</th><th>Individual desde</th></tr></thead>
  <tbody>
    <tr><td>12-14 feb</td><td><a href="/carreras/hyatlon-h8-sevilla-2027">Sevilla</a></td><td>H8 (y H4 el viernes)</td><td>79 € (H4, 29 €)</td></tr>
    <tr><td>23-25 abr</td><td><a href="/carreras/hyatlon-h6-badajoz-2027">Badajoz</a></td><td>H6</td><td>69 €</td></tr>
    <tr><td>30 abr-2 may</td><td><a href="/carreras/hyatlon-h6-logrono-2027">Logroño</a></td><td>H6</td><td>69 €</td></tr>
    <tr><td>8-10 oct</td><td><a href="/carreras/hyatlon-h8-tenerife-2027">Tenerife</a></td><td>H8</td><td>79 €</td></tr>
    <tr><td>22-24 oct</td><td><a href="/carreras/hyatlon-h6-madrid-2027">Madrid</a></td><td>H6</td><td>69 €</td></tr>
    <tr><td>12-14 nov</td><td><a href="/carreras/hyatlon-h8-zaragoza-2027">Zaragoza</a></td><td>H8</td><td>79 €</td></tr>
  </tbody>
</table></div>
<p>El precio sube en tres tramos. En Sevilla, el H8 individual pasa de 79 a 89 € el 23 de diciembre y a 99 € el 18 de enero; cierra el 7 de febrero. Dobles, de 139 a 179 € por pareja; relevos, de 149 a 189 € por equipo. Comprobado en <a href="https://hyatlon.org/" target="_blank" rel="noopener">hyatlon.org</a> el 22-12-2026.</p>

<h2>¿Cómo son los formatos H6 y H8?</h2>
<p>1 km de carrera, una estación, y así hasta completarlas, con un último tramo hasta meta.</p>
<div class="table-wrap"><table>
  <thead><tr><th>Orden</th><th>H6</th><th>H8</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>SkiErg 1.000 m</td><td>SkiErg 1.000 m</td></tr>
    <tr><td>2</td><td>Sled push 50 m</td><td>Sled push 50 m</td></tr>
    <tr><td>3</td><td>Burpee broad jump 80 m</td><td>Sled pull 50 m</td></tr>
    <tr><td>4</td><td>Remo 1.000 m</td><td>Burpee broad jump 80 m</td></tr>
    <tr><td>5</td><td>Zancadas con saco 100 m</td><td>Remo 1.000 m</td></tr>
    <tr><td>6</td><td>Wall balls 100</td><td>Farmers carry 200 m</td></tr>
    <tr><td>7</td><td></td><td>Zancadas con saco 100 m</td></tr>
    <tr><td>8</td><td></td><td>Wall balls 100</td></tr>
  </tbody>
</table></div>
<p>Los pesos dependen de la categoría y están en la ficha de cada prueba en hyatlon.org.</p>

<h2>¿Qué modalidades hay?</h2>
<ul>
  <li><strong>Individual.</strong> Todo el formato tú solo.</li>
  <li><strong>Dobles.</strong> Por parejas, juntos todo el recorrido.</li>
  <li><strong>Relevos.</strong> Por equipos: clubes, gimnasios o amigos.</li>
  <li><strong>ParaHyatlón.</strong> Para deportistas con discapacidad.</li>
</ul>

<h2>¿Quién lo organiza?</h2>
<p>La FETRI lo aprobó como especialidad en marzo de 2026 y lo desarrolla con World Triathlon, según <a href="https://triatlon.org/noticias/el-triatlon-rompe-sus-limites-la-fetri-lanza-el-hyatlon-la-nueva-disciplina-que-conecta-resistencia-y-fitness/" target="_blank" rel="noopener">el anuncio de la federación</a>. En 2026 tuvo cuatro sedes: Madrid, La Nucía, Las Palmas y Zaragoza.</p>

<h2>Próximas pruebas de Hyatlón</h2>
<div data-block="races"></div>
<div data-block="hub-link"></div>

<h2>Hyatlón frente a HYROX</h2>
<div class="table-wrap"><table>
  <thead><tr><th>Comparativa</th><th>Hyatlón</th><th>HYROX</th></tr></thead>
  <tbody>
    <tr><td>Organiza</td><td>Federación Española de Triatlón</td><td>Empresa privada</td></tr>
    <tr><td>Formatos</td><td>H6 y H8</td><td>Uno, de 8 estaciones</td></tr>
    <tr><td>Modalidades</td><td>Individual, dobles, relevos y ParaHyatlón</td><td>Open, Pro, Doubles y Relay</td></tr>
    <tr><td>Precio individual</td><td>Desde 69 € (H6) y 79 € (H8)</td><td>En su tienda oficial</td></tr>
  </tbody>
</table></div>
<p>Más en <a href="/blog/que-es-hyrox">qué es HYROX</a> y <a href="/blog/que-es-hurbax">qué es HURBAX</a>. Por zonas: <a href="/carreras-hibridas/andalucia">Andalucía</a>, <a href="/carreras-hibridas/extremadura">Extremadura</a>, <a href="/carreras-hibridas/la-rioja">La Rioja</a>, <a href="/carreras-hibridas/canarias">Canarias</a>, <a href="/carreras-hibridas/madrid">Madrid</a> y <a href="/carreras-hibridas/aragon">Aragón</a>.</p>

<h2>¿Cómo preparar un Hyatlón?</h2>
<ol>
  <li><strong>Corre tres días:</strong> series de 1 km, un rodaje largo suave y una sesión combinada.</li>
  <li><strong>Encadena carrera y estación</strong> para acostumbrarte al cambio de esfuerzo.</li>
  <li><strong>Wall balls y zancadas:</strong> llegan al final de los dos formatos.</li>
  <li><strong>Prueba el trineo</strong> dos o tres veces; búscalo en el <a href="/centros-entrenamiento">directorio de centros</a>.</li>
</ol>
<p>El <a href="/plan-entrenamiento-hyrox">plan gratis</a> sirve tal cual para el H8 y, con menos volumen, para el H6.</p>

<h2>Preguntas frecuentes</h2>
<div data-block="faq"></div>
`,
};

export default article;
