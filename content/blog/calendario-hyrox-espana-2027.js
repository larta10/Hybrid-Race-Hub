// Pilar: calendario HYROX España 2027 (antes /blog/calendario-hyrox-espana-2026-2027, con 301 en next.config.js).
// Datos comprobados el 21-12-2026:
// - HYROX: hyrox.es/eventos (Bilbao 05-07.02.27, Madrid 17-21.03.27, Málaga 15-18.04.27). Barcelona, Valencia,
//   Palma y Tenerife de la temporada 27/28 aún sin fecha. hyrox.es no publica precios: se ven al comprar en spain.hyrox.com.
// - Hyatlón 2027: hyatlon.org (Sevilla 12-14 feb, Badajoz, Logroño, Tenerife, Madrid, Zaragoza) y precios de Sevilla.
// - ATHX by HYPRO: hypro.es/athx2027. DEKA 2027: es.spartan.com/es/races. Hybrid Day: hybrid-day.com (solo Portugal en 2027).
// El bloque data-block="race-table" se rellena con las HYROX futuras de Supabase en cada regeneración.
const article = {
  slug: "calendario-hyrox-espana-2027",
  title: "Calendario HYROX España 2027: fechas, sedes y precios",
  metaTitle: "Calendario HYROX España 2027: fechas, sedes y precios",
  h1: "Calendario HYROX España 2027: fechas, sedes y precios",
  category: "Carreras",
  date: "2026-10-27",
  updated: "2026-12-21",
  racesFilter: { modalidadId: "solo-por-nombre", name: "^HYROX" },
  cover: "https://images.unsplash.com/photo-1757147517580-90c214fc28f3?w=1200&q=80",
  imageAlt: "Público tras las vallas viendo pasar a una atleta durante una competición HYROX en un gran pabellón de hierro y cristal",
  excerpt: "Las fechas de HYROX en España en 2027 (Bilbao, Madrid y Málaga), qué pasa con Barcelona y Valencia, qué categoría elegir, cuánto cuesta y qué alternativas con el mismo formato tienes.",
  description: "HYROX España 2027: Bilbao (5-7 feb), Madrid (17-21 mar) y Málaga (15-18 abr). Qué pasa con Barcelona y Valencia, categorías, inscripción y alternativas.",
  faq: [
    { q: "¿Cuándo es HYROX Barcelona 2027?", a: "A 21 de diciembre de 2026 HYROX no ha publicado fecha para Barcelona en 2027. La última edición fue del 11 al 15 de noviembre de 2026 en Fira Barcelona Gran Via, y las anteriores también cayeron en otoño o primavera, así que lo normal es que la siguiente salga con la temporada 27/28. En cuanto aparezca en hyrox.es la añadimos a la tabla de esta página." },
    { q: "¿Cuándo es HYROX Valencia 2027?", a: "Tampoco tiene fecha todavía. Valencia se corrió del 16 al 18 de octubre de 2026 en Feria Valencia. Si quieres competir en Valencia en 2027, ya hay fecha para ATHX Valencia (20 de febrero) y DEKA Valencia (3 y 4 de abril)." },
    { q: "¿Cuánto cuesta una HYROX en España?", a: "HYROX no publica el precio en hyrox.es: lo ves al elegir categoría en la tienda oficial, spain.hyrox.com, y sube por tramos según se acerca la fecha. La individual Open es la más barata; Doubles y relevos se pagan por equipo. Compra siempre en la web oficial y no a terceros." },
    { q: "¿Qué categoría elijo si es mi primera HYROX?", a: "Open si vas solo, o Doubles si vas con alguien: en parejas corréis juntos los 8 km y os repartís las estaciones, y es la forma más llevadera de debutar. Pro tiene los mismos kilómetros con más carga y tiene sentido cuando ya has hecho alguna." },
    { q: "¿Cuándo abren las inscripciones de HYROX 2027?", a: "Las de Bilbao, Madrid y Málaga ya están abiertas en spain.hyrox.com (Bilbao con lista de espera en varias categorías). Las sedes nuevas suelen abrir primero una preventa para quien se apunta al aviso de la web y después la venta general." },
    { q: "¿Qué alternativas hay a HYROX con el mismo formato?", a: "El Hyatlón H8 de la Federación Española de Triatlón repite ocho estaciones y en 2027 empieza en Sevilla del 12 al 14 de febrero. ATHX mezcla fuerza, resistencia y un metcon, y DEKA es más corto. Hybrid Day, con el mismo esquema de 8 km y 8 estaciones, solo tiene fechas en Portugal en 2027." },
  ],
  content: `
<p><strong>En 2027 HYROX tiene tres sedes con fecha en España: Bilbao (en el BEC de Barakaldo) del 5 al 7 de febrero, Madrid (IFEMA) del 17 al 21 de marzo y Málaga (FYCMA) del 15 al 18 de abril.</strong> Barcelona, Valencia, Palma y Tenerife todavía no tienen fecha para 2027: se esperan con la temporada 27/28. Esta tabla sale de nuestro calendario y se actualiza sola cuando HYROX publica o cambia una fecha:</p>
<div data-block="race-table"></div>

<p>Si todavía no tienes claro qué es exactamente una HYROX, lee primero <a href="/blog/que-es-hyrox">qué es HYROX</a>: 8 tramos de 1 km de carrera con una estación después de cada uno, siempre en el mismo orden. Y si te preguntas si HYROX y "carrera híbrida" son lo mismo, lo explicamos en <a href="/blog/hyrox-vs-carrera-hibrida-diferencias">HYROX vs carrera híbrida</a>.</p>

<h2>Fechas de HYROX en España en 2027</h2>
<table>
  <thead><tr><th>Sede</th><th>Fechas</th><th>Recinto</th><th>Inscripción</th></tr></thead>
  <tbody>
    <tr><td><a href="/carreras/hyrox-bilbao-barakaldo-2027">HYROX Bilbao</a></td><td>5-7 de febrero de 2027</td><td>Bilbao Exhibition Centre (Barakaldo)</td><td>Abierta, con lista de espera en varias categorías</td></tr>
    <tr><td><a href="/carreras/hyrox-madrid-2027">HYROX Madrid</a></td><td>17-21 de marzo de 2027</td><td>IFEMA Madrid</td><td>Abierta</td></tr>
    <tr><td><a href="/carreras/hyrox-malaga-2027">HYROX Málaga</a></td><td>15-18 de abril de 2027</td><td>Palacio de Ferias y Congresos (FYCMA)</td><td>Abierta</td></tr>
    <tr><td>HYROX Barcelona</td><td>Sin fecha en 2027</td><td>Fira Barcelona Gran Via (última edición)</td><td>Pendiente</td></tr>
    <tr><td>HYROX Valencia</td><td>Sin fecha en 2027</td><td>Feria Valencia (última edición)</td><td>Pendiente</td></tr>
  </tbody>
</table>
<p>Las grandes sedes duran varios días y cada categoría compite en una jornada concreta. El horario por categorías lo publica HYROX en la ficha de cada evento y puede cambiar hasta pocas semanas antes.</p>

<h2>HYROX Bilbao 2027</h2>
<p>Del 5 al 7 de febrero de 2027 en el Bilbao Exhibition Centre (BEC), en Barakaldo. Es la primera HYROX del año en España. Hay individual, Pro, Doubles (masculina, femenina y mixta) y relevos, y varias categorías ya están en lista de espera. Recinto, formato e inscripción en la <a href="/carreras/hyrox-bilbao-barakaldo-2027">ficha de HYROX Bilbao 2027</a>.</p>

<h2>HYROX Madrid 2027</h2>
<p>Del miércoles 17 al domingo 21 de marzo de 2027 en IFEMA Madrid. Son cinco días, la sede más larga de la temporada en España. Los relevos solo se corren el viernes 19, y Pro Doubles, el sábado 20. Todo el detalle en la <a href="/carreras/hyrox-madrid-2027">ficha de HYROX Madrid 2027</a> y, si buscas box para entrenar las estaciones, en <a href="/centros-entrenamiento/madrid">dónde entrenar HYROX en Madrid</a>.</p>

<h2>HYROX Málaga 2027</h2>
<p>Del 15 al 18 de abril de 2027 en el Palacio de Ferias y Congresos de Málaga (FYCMA), con plazas de clasificación para el Campeonato del Mundo. Es la última sede de la temporada 26/27 en España. Mira la <a href="/carreras/hyrox-malaga-2027">ficha de HYROX Málaga 2027</a>.</p>

<h2>HYROX Barcelona 2027 y HYROX Valencia 2027</h2>
<p>Son las dos que más se buscan y ninguna tiene fecha todavía. Barcelona se corrió del 11 al 15 de noviembre de 2026 en Fira Barcelona Gran Via, y Valencia del 16 al 18 de octubre de 2026 en Feria Valencia. Las dos repiten cada temporada, así que lo previsible es que vuelvan en otoño de 2027, pero hasta que HYROX lo publique no es un dato. Mientras tanto, en Barcelona tienes los <a href="/carreras/deka-barcelona-primavera-2027">DEKA Barcelona de primavera</a> (20-21 de marzo) y otoño, y en Valencia el <a href="/carreras/athx-valencia-2027">ATHX Valencia</a> (20 de febrero) y el <a href="/carreras/deka-valencia-2027">DEKA Valencia</a> (3-4 de abril).</p>

<h2>Cuánto cuesta y cuándo abren las inscripciones</h2>
<p>HYROX no pone el precio en hyrox.es. Se ve en la tienda oficial, spain.hyrox.com, al elegir sede y categoría, y sube por tramos a medida que se acerca la carrera. Tres cosas que conviene saber:</p>
<ul>
  <li><strong>Doubles y relevos se pagan por equipo</strong>, así que por persona suelen salir más baratos que la individual.</li>
  <li><strong>Las sedes grandes se llenan.</strong> Bilbao ya tiene lista de espera en varias categorías. Si tienes clara la fecha, no esperes al último tramo.</li>
  <li><strong>Compra solo en la web oficial.</strong> Los cambios de nombre y de categoría tienen sus normas y las reventas no siempre se aceptan.</li>
</ul>

<h2>Qué categoría elegir</h2>
<ul>
  <li><strong>Open</strong>: la de la mayoría, con los pesos más ligeros en el trineo y en las wall balls. Es donde empezar si vas solo.</li>
  <li><strong>Pro</strong>: mismos kilómetros, más carga. Para quien ya ha hecho alguna y busca marca.</li>
  <li><strong>Doubles</strong>: dos personas corren juntas los 8 km y se reparten el trabajo de las estaciones. Es la forma más llevadera de debutar.</li>
  <li><strong>Relay</strong>: equipo de cuatro, cada uno hace 2 km y 2 estaciones. Ideal para un grupo de box.</li>
</ul>
<p>Los pesos exactos de cada categoría están en <a href="/blog/que-es-hyrox">la guía de HYROX</a>. Para saber qué tiempo puedes hacer, mete tus parciales en la <a href="/calculadora-hyrox">calculadora HYROX</a>.</p>

<div data-block="plan-cta"></div>
<p>Si vas en pareja, mira el <a href="/plan-entrenamiento-hyrox/dobles">plan para Doubles</a>; si es tu primera, el de <a href="/plan-entrenamiento-hyrox/principiantes">principiantes</a>.</p>

<h2>Alternativas con el mismo formato</h2>
<p>Si ninguna sede de HYROX te cuadra, hay competiciones con un esquema parecido para las que sirve la misma preparación.</p>
<h3>Hyatlón</h3>
<p>La carrera híbrida de la Federación Española de Triatlón. El H8 repite ocho estaciones; el H6 quita dos estaciones y dos kilómetros. Su temporada 2027 arranca en Sevilla del 12 al 14 de febrero (<a href="/carreras/hyatlon-h8-sevilla-2027">Hyatlón H8 Sevilla 2027</a>, desde 79 € la H8 individual) y sigue en Badajoz, Logroño, Tenerife, Madrid y Zaragoza. Más en <a href="/blog/que-es-el-hyatlon">qué es el Hyatlón</a>.</p>
<h3>ATHX</h3>
<p>Formato en parejas o individual con tres bloques: fuerza, resistencia y un metcon. En 2027 hay <a href="/carreras/athx-by-hypro-mostoles-2027">ATHX by HYPRO en Móstoles</a> el 9 de enero (la primera de la temporada, 60 € por pareja), <a href="/carreras/athx-valencia-2027">ATHX Valencia</a> el 20 de febrero, <a href="/carreras/athx-madrid-2027">ATHX Madrid</a> el 8 de mayo y ATHX Bilbao en noviembre.</p>
<h3>DEKA</h3>
<p>El formato de estaciones de Spartan: en DEKA FIT haces 10 zonas con 500 metros de carrera entre una y otra. Es más corto que una HYROX. En 2027 hay DEKA en <a href="/carreras/deka-torremolinos-2027">Torremolinos</a>, <a href="/carreras/deka-toledo-2027">Toledo</a>, <a href="/carreras/deka-barcelona-primavera-2027">Barcelona</a>, <a href="/carreras/deka-valencia-2027">Valencia</a>, Ibiza, <a href="/carreras/deka-sevilla-2027">Sevilla</a>, <a href="/carreras/deka-vigo-2027">Vigo</a>, <a href="/carreras/deka-madrid-2027">Madrid</a>, Guadalajara, Alicante y Tenerife.</p>
<h3>Hybrid Day</h3>
<p>Usa el mismo esquema de 8 km y 8 estaciones. En 2026 pasó por Valencia, Torremolinos y Vigo, pero para 2027 su web solo anuncia sedes en Portugal: Aveiro (23-24 de enero), Santa Maria da Feira (26-27 de marzo) y Oporto (11-12 de diciembre).</p>

<h2>HYROX y carreras híbridas por zonas</h2>
<ul>
  <li><a href="/carreras-hibridas/madrid">Carreras híbridas en Madrid</a>: HYROX, DEKA, ATHX, Hyatlón y Spartan.</li>
  <li><a href="/carreras-hibridas/cataluna">Carreras híbridas en Cataluña</a>: DEKA en Barcelona y OCR en Girona.</li>
  <li><a href="/carreras-hibridas/andalucia">Carreras híbridas en Andalucía</a>: HYROX Málaga, Hyatlón y DEKA en Sevilla.</li>
  <li><a href="/carreras-hibridas/bilbao">Carreras híbridas en Bilbao</a>: HYROX y ATHX en Barakaldo.</li>
  <li><a href="/carreras-hibridas/galicia">Carreras híbridas en Galicia</a>: DEKA en Vigo y HURBAX en Pontevedra.</li>
</ul>
<p>Todo, mes a mes, en el <a href="/calendario">calendario de carreras híbridas 2027</a>.</p>

<h2>Cómo llegar bien a tu HYROX</h2>
<p>Con 10-12 semanas y tres o cuatro sesiones por semana se llega bien a la primera. Lo que más rinde:</p>
<ol>
  <li><strong>Corre cansado</strong>: series de 1 km justo después de remo, trineo o wall balls. Es lo que vas a vivir el día de la carrera.</li>
  <li><strong>Entrena las estaciones con peso real</strong> al menos cada dos semanas, sobre todo trineo y zancadas con saco. Si en tu gimnasio no hay trineo, busca un box en el <a href="/centros-entrenamiento">directorio de centros</a>.</li>
  <li><strong>Practica las transiciones</strong>: el tiempo entre carrera y estación también cuenta.</li>
  <li><strong>Descarga la última semana</strong>: menos volumen, algo de intensidad corta y dormir bien.</li>
</ol>
<p>Para el material, empieza por las zapatillas: tienes la <a href="/blog/material-hyrox-carreras-obstaculos">guía de zapatillas para HYROX</a> y la de <a href="/blog/material-hyrox-carreras-obstaculos">ropa para competir</a>.</p>

<h2>Preguntas frecuentes</h2>
<div data-block="faq"></div>
`,
};

export default article;
