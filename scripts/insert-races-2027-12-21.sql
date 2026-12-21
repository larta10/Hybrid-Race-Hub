-- Carreras 2027 añadidas el 21-12-2026. Todas comprobadas en la web del organizador ese día.
-- Idempotente: solo inserta si no existe ya una fila con el mismo nombre normalizado y la misma fecha_iso.
with nuevas(nombre, modalidad, modalidad_id, modalidad_parent, fecha, fecha_iso, ubicacion, comunidad, municipio, provincia, distancia, precio, estado, notas, url, formato, source) as (values
  ('ATHX by HYPRO Móstoles', 'Functional Fitness', 'func-fitness', 'funcional', '9 Ene 2027', date '2027-01-09',
   'HYPRO Hybrid Club, C/ Marcelino Camacho 33, 28938 Móstoles (Madrid)', 'Madrid', 'Móstoles', 'Madrid',
   '3 km de carrera + Strength (1RM S2OH, 2RM back squat, 3RM peso muerto) + Endurance (SkiErg máx. distancia, cap 24'') + Metcon X (cap 25'')',
   '60 € por pareja', 'Abierta',
   'Primera prueba de la temporada 2027 con ATHX Europa. Horario 9:00–22:00, cada pareja compite en una franja de 2 h; entrega de premios a las 21:00. Inscripción hasta el 3 de enero de 2027 a las 23:59. Categorías ATHX y ATHX PRO.',
   'https://hypro.es/athx2027', 'Parejas (M/M, F/F y mixtas)', 'hypro.es'),
  ('HURBAX Avilés Christmas Night 2027', 'Fitness Funcional', 'func-fitness', 'funcional', '2 Ene 2027', date '2027-01-02',
   'Plaza de España, casco histórico de Avilés', 'Asturias', 'Avilés', 'Asturias', null,
   '60 € individual; 50 € por persona en parejas y equipos', 'Abierta',
   'Edición especial de Navidad, de 17:00 a 20:30. No puntúa para la temporada 2027. Inscripción hasta el 29 de diciembre a las 23:59.',
   'https://hurbax.com/eventos/aviles-2027', 'Individual, Parejas, Equipos', 'hurbax.com'),
  ('HURBAX Santander 2027', 'Fitness Funcional', 'func-fitness', 'funcional', '13 Mar 2027', date '2027-03-13',
   'Centro de Santander', 'Cantabria', 'Santander', 'Cantabria', '6 km + 6 estaciones',
   '72 € individual; 62 € por persona en parejas y equipos', 'Abierta',
   'Carrera híbrida al aire libre por el centro de la ciudad. Inscripción hasta el 7 de marzo o hasta agotar plazas.',
   'https://hurbax.com/eventos/santander-2027', 'Individual, Parejas, Equipos', 'hurbax.com'),
  ('HURBAX Salamanca 2027', 'Fitness Funcional', 'func-fitness', 'funcional', '10 Abr 2027', date '2027-04-10',
   'Salamanca', 'Castilla y León', 'Salamanca', 'Salamanca', null, null, 'Próximamente',
   'La inscripción abre el 7 de enero de 2027 a las 20:00.', 'https://hurbax.com/eventos/salamanca-2027', null, 'hurbax.com'),
  ('HURBAX Pontevedra 2027', 'Fitness Funcional', 'func-fitness', 'funcional', '24 Abr 2027', date '2027-04-24',
   'Pontevedra', 'Galicia', 'Pontevedra', 'Pontevedra', null, null, 'Próximamente',
   'La inscripción abre el 7 de enero de 2027 a las 20:00.', 'https://hurbax.com/eventos/pontevedra-2027', null, 'hurbax.com'),
  ('HURBAX Valladolid 2027', 'Fitness Funcional', 'func-fitness', 'funcional', '15 May 2027', date '2027-05-15',
   'Valladolid', 'Castilla y León', 'Valladolid', 'Valladolid', null, null, 'Próximamente',
   'La inscripción abre el 7 de enero de 2027 a las 20:00.', 'https://hurbax.com/eventos/valladolid-2027', null, 'hurbax.com'),
  ('HURBAX Oviedo 2027', 'Fitness Funcional', 'func-fitness', 'funcional', '12 Jun 2027', date '2027-06-12',
   'Oviedo', 'Asturias', 'Oviedo', 'Asturias', null, null, 'Próximamente',
   'La inscripción abre el 7 de enero de 2027 a las 20:00.', 'https://hurbax.com/eventos/oviedo-2027', null, 'hurbax.com'),
  ('Hyatlón H8 Sevilla 2027', 'Functional Fitness', 'func-fitness', 'funcional', '12 Feb 2027', date '2027-02-12',
   'Sevilla', 'Andalucía', 'Sevilla', 'Sevilla', 'H8: 8 estaciones · H4: 4 estaciones',
   'Desde 29 € (H4 Starter); H8 individual desde 79 €', 'Abierta',
   'Del 12 al 14 de febrero. Viernes H4 Starter y H4; sábado H8 dobles y relevos; domingo H8 individual y ParaHyatlón. Cierre de inscripción el 7 de febrero.',
   'https://hyatlon.org/event/sevilla-2027', 'Individual, Parejas, Relevos', 'hyatlon.org'),
  ('Hyatlón H6 Badajoz 2027', 'Functional Fitness', 'func-fitness', 'funcional', '23 Abr 2027', date '2027-04-23',
   'Badajoz', 'Extremadura', 'Badajoz', 'Badajoz', 'H6: 6 estaciones', null, 'Abierta',
   'Del 23 al 25 de abril. Formato H6 del circuito Hyatlón 2027 de la Federación Española de Triatlón.', 'https://hyatlon.org/event/badajoz-2027', null, 'hyatlon.org'),
  ('Hyatlón H6 Logroño 2027', 'Functional Fitness', 'func-fitness', 'funcional', '30 Abr 2027', date '2027-04-30',
   'Logroño', 'La Rioja', 'Logroño', 'La Rioja', 'H6: 6 estaciones', null, 'Abierta',
   'Del 30 de abril al 2 de mayo. Formato H6 del circuito Hyatlón 2027.', 'https://hyatlon.org/event/logrono-2027', null, 'hyatlon.org'),
  ('Hyatlón H8 Tenerife 2027', 'Functional Fitness', 'func-fitness', 'funcional', '8 Oct 2027', date '2027-10-08',
   'Tenerife', 'Canarias', 'Santa Cruz de Tenerife', 'Santa Cruz de Tenerife', 'H8: 8 estaciones', null, 'Abierta',
   'Del 8 al 10 de octubre. Formato completo H8 del circuito Hyatlón 2027.', 'https://hyatlon.org/event/tenerife-2027', null, 'hyatlon.org'),
  ('Hyatlón H6 Madrid 2027', 'Functional Fitness', 'func-fitness', 'funcional', '22 Oct 2027', date '2027-10-22',
   'Madrid', 'Madrid', 'Madrid', 'Madrid', 'H6: 6 estaciones', null, 'Abierta',
   'Del 22 al 24 de octubre. Formato H6 del circuito Hyatlón 2027.', 'https://hyatlon.org/event/madrid-2027', null, 'hyatlon.org'),
  ('Hyatlón H8 Zaragoza 2027', 'Functional Fitness', 'func-fitness', 'funcional', '12 Nov 2027', date '2027-11-12',
   'Zaragoza', 'Aragón', 'Zaragoza', 'Zaragoza', 'H8: 8 estaciones', null, 'Abierta',
   'Del 12 al 14 de noviembre. Formato completo H8 del circuito Hyatlón 2027.', 'https://hyatlon.org/event/zaragoza-2027', null, 'hyatlon.org'),
  ('DEKA Sevilla 2027', 'DEKA FIT', 'func-hyrox', 'funcional', '22 May 2027', date '2027-05-22',
   'Fibes, Palacio de Congresos y Exposiciones de Sevilla', 'Andalucía', 'Sevilla', 'Sevilla', null, 'Desde 50€', 'Abierta',
   '22 y 23 de mayo. Sábado: DEKA MILE Teams (50 €) y DEKA FIT Teams (72 €). Domingo: DEKA MILE (72 €) y DEKA FIT (89 €). Precios iniciales.',
   'https://es.spartan.com/es/races/deka-sevilla', null, 'es.spartan.com'),
  ('DEKA Tenerife 2027', 'DEKA FIT', 'func-hyrox', 'funcional', '20 Nov 2027', date '2027-11-20',
   'Santa Cruz de Tenerife', 'Canarias', 'Santa Cruz de Tenerife', 'Santa Cruz de Tenerife', null, null, 'Abierta',
   '20 y 21 de noviembre.', 'https://es.spartan.com/es/races/deka-tenerife', null, 'es.spartan.com'),
  ('HZ Series Hera CrossFit Zamudio 2027', 'Functional Fitness', 'func-fitness', 'funcional', '23 Ene 2027', date '2027-01-23',
   'Hera CrossFit, Zamudio', 'País Vasco', 'Zamudio', 'Bizkaia', null, null, 'Próximamente',
   'Prueba de la serie HZ de Hybrid Zone. La inscripción aún no está abierta.', 'https://hybridzone.es/', null, 'hybridzone.es')
)
insert into races (nombre, modalidad, modalidad_id, modalidad_parent, fecha, fecha_iso, ubicacion, comunidad, pais, municipio, provincia, distancia, precio, estado, notas, url, formato, source)
select n.nombre, n.modalidad, n.modalidad_id, n.modalidad_parent, n.fecha, n.fecha_iso, n.ubicacion, n.comunidad, 'España', n.municipio, n.provincia, n.distancia, n.precio, n.estado, n.notas, n.url, n.formato, n.source
from nuevas n
where not exists (
  select 1 from races r
  where r.fecha_iso = n.fecha_iso
    and lower(regexp_replace(translate(r.nombre, 'áéíóúÁÉÍÓÚñÑ', 'aeiouAEIOUnN'), '[^a-zA-Z0-9]', '', 'g'))
      = lower(regexp_replace(translate(n.nombre, 'áéíóúÁÉÍÓÚñÑ', 'aeiouAEIOUnN'), '[^a-zA-Z0-9]', '', 'g'))
)
returning id, nombre, fecha_iso;
