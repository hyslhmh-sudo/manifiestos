/**
 * SISTEMA HyS · 11 · GESTIÓN › REGLAS AUTOMÁTICAS (fase 3 · versión 14.64 · 14/10/2026)
 * Tabla de reglas con su fuente (BASE COMÚN › GES_REGLAS, editable a mano y desde el portal: Gestión › Reglas) y el motor que las aplica.
 * Cada regla dice qué condición de un módulo es un hallazgo, si entra directo al plan (lo grave) o a la bandeja de sugeridos,
 * con qué prioridad, plazo, acción y fuente normativa. En los establecimientos de nivel B todo entra sugerido; sin habilitar, no entra.
 * Un hallazgo por objeto (sitio, tanque, extintor, medición, condición del RGRL): si sigue igual se actualiza el que está abierto;
 * si desaparece del módulo, la acción pasa a «Hecha» (Belén verifica la eficacia) y el sugerido sin confirmar se cierra solo;
 * si vuelve a aparecer después de cerrado, entra uno nuevo. Un descartado no vuelve a entrar.
 * Corre con «Traer de los módulos» y cada mañana con el precalentado (Gestion.gs › gesTraer_). No envía correos.
 * Primera tanda programada: residuos (categoría de generador y acopio, certificados), agua, plagas, incendio e infraestructura
 * (mediciones y respuestas «No» del RGRL). El resto de las reglas del diseño figuran con su fuente como «Por programar».
 * 08/11/2026: AGU-01 toma solo los análisis NO APTA (antes también entraban los avisos de «pedir muestreo»). limpiarAvisosAgua0811() corrige lo que había entrado.
 */
const GREG = {
  HOJA: 'GES_REGLAS',
  H: ['ID', 'MODULO', 'REGLA', 'COMO_SE_DETECTA', 'ENTRA', 'PRIORIDAD', 'PLAZO_DIAS', 'REQUIERE_DIRECCION', 'ACCION', 'FUENTE', 'PARAMETROS', 'ACTIVA', 'MOTOR', 'ULTIMA_REVISION', 'DETECTADOS', 'ACTUALIZADO'],
  ENTRA: ['Directo', 'Sugerido'], MOTOR: ['Programada', 'Por programar', 'No se usa']
};
function M_(i) { return GES.MODULOS[i - 1]; }   // se arma al usarse (Gestion.gs puede cargarse después)
// [ID, módulo, regla, cómo se detecta, entra, prioridad, plazo, ¿Dirección?, acción, fuente, parámetros, activa, motor]
function gregSemilla_() { return [
  ['RES-01', M_(1), 'Acopio de residuos biopatogénicos por encima del tiempo máximo de su categoría (generador grande o mediano)',
    'Con los manifiestos de los últimos 12 meses calcula la categoría de cada sitio (promedio de kg por día de Y1; los dm³ se pasan a kg con 0,25 kg/dm³). Compara el tiempo máximo de acopio sin frío (grande: 48 h; mediano: 72 h) con la frecuencia del contrato (BASE COMÚN › SITIOS) y con los intervalos reales entre retiros de los últimos 90 días. Separa los intervalos que se explican por feriados nacionales (Impeesa no retira; BASE COMÚN › FERIADOS) de los que no. Un hallazgo por sitio. No aplica a los sitios con cámara fría.',
    'Directo', 'Actuar ya', 30, 'Sí', 'Ajustar la frecuencia de retiro del contrato al tiempo máximo de acopio, o instalar cámara fría (3 a 8 °C, con grupo electrógeno)',
    'Res. MSN 134/2016, punto 9.6.1 y Tabla N.º 4 (criterio técnico); Código Ambiental de Chubut, Ley XI N.º 35, art. 85 (24 h sin tratamiento adicional)',
    'meses=12; dias=90; kg_dm3=0,25; veces=1; contar_feriados=Sí; camara_fria=; categoria=', 'Sí', 'Programada'],
  ['RES-02', M_(1), 'Pequeño generador: acopio de más de 30 días o de más de 20 kg',
    'Mismo cálculo que RES-01 para los sitios de menos de 10 kg por día: intervalo entre retiros de más de 30 días o un retiro de más de 20 kg.',
    'Sugerido', 'Resolver rápido', 90, 'No', 'Acordar retiros más frecuentes para no superar 30 días ni 20 kg acopiados', 'Res. MSN 134/2016, punto 9.6.1 y Tabla N.º 4',
    'meses=12; dias=90; kg_dm3=0,25; dias_max=30; kg_max=20', 'Sí', 'Programada'],
  ['RES-03', M_(1), 'Retiros sin certificado de tratamiento o disposición final',
    'Meses de los últimos 12 con retiros y sin certificado cargado en el libro general, salvo el mes anterior (todavía en plazo). Un hallazgo por establecimiento.',
    'Sugerido', 'Resolver rápido', 30, 'No', 'Pedir a la empresa los certificados de tratamiento faltantes y cargarlos', 'Ley 24.051 y Dto. 831/93 (certificado de tratamiento y disposición final); contrato con la empresa', '', 'Sí', 'Programada'],
  ['RES-04', M_(1), 'Sin inscripción en el Registro Provincial de Generadores de residuos patogénicos', 'BASE COMÚN › ESTABLECIMIENTOS › RES_INSCRIPCION_GENERADOR en «No» o «En trámite», o RES_INSCRIPCION_VENCE pasada. «s/d (revisar)» o vacío no genera hallazgo. Solo establecimientos activos.', 'Directo', 'Actuar ya', 30, 'Sí', 'Tramitar la inscripción', 'Código Ambiental de Chubut, Ley XI N.º 35, art. 126', '', 'Sí', 'Programada'],
  ['RES-05', M_(1), 'Declaración jurada anual de generador de residuos peligrosos no presentada', 'BASE COMÚN › ESTABLECIMIENTOS › RES_DDJJ_ULTIMA (fecha de la última presentación) de hace más de 12 meses, o «No». «s/d (revisar)» o vacío no genera hallazgo. Solo establecimientos activos.', 'Directo', 'Actuar ya', 30, 'Sí', 'Presentar la DDJJ', 'Ley XI N.º 35, art. 66; Dto. 1675/93, arts. 15 y 34', 'meses=12', 'Sí', 'Programada'],
  ['RES-06', M_(1), 'Retiro sin manifiesto o manifiesto incompleto', 'No se usa (29/11/2026, Belén): el manifiesto es el único registro del retiro, no hay otra fuente con qué cruzarlo.', 'Directo', 'Actuar ya', 30, 'No', 'Pedir el manifiesto o completarlo', 'Dto. 1675/93, arts. 12 y 13', '', 'No', 'No se usa'],
  ['RES-07', M_(1), 'Manifiestos de los CAPS sin cargar en 7 días', 'CAPS activo sin manifiesto cargado en más días que su frecuencia de retiro (SITIOS › FRECUENCIA_PACTADA) más la tolerancia; si la frecuencia es s/d, «sin_frecuencia» días. Un hallazgo por establecimiento, con la lista de CAPS.', 'Sugerido', 'Resolver rápido', 30, 'No', 'Cargar los manifiestos pendientes o, si no hubo retiro, reclamarlo', 'PROT-RES-003', 'tolerancia=7; sin_frecuencia=14; meses=12', 'Sí', 'Programada'],
  ['RES-08', M_(1), 'Auditoría: retiro interno menos de 2 veces por día, bolsas sin tarjeta o local de acopio inadecuado', 'No se usa (29/11/2026, Belén): ya entra al plan desde la auditoría; sería repetido.', 'Sugerido', 'Resolver rápido', 90, 'No', 'Corregir lo observado en la auditoría', 'Código Ambiental de Chubut, arts. 84, 86 y 87', '', 'No', 'No se usa'],
  ['AGU-01', M_(2), 'Agua NO APTA', 'Análisis con resultado NO APTA y acción abierta en el módulo de agua (incluye el plazo de 15 días hábiles del módulo).',
    'Directo', 'Actuar ya', 21, 'No', 'Limpiar y desinfectar, y repetir el análisis', 'Dto. 351/79, Anexo I, arts. 57 y 58; Código Alimentario Argentino (CAA), art. 982', '', 'Sí', 'Programada'],
  ['AGU-02', M_(2), 'Análisis de agua vencido hace más de 30 días',
    'Canillas: bacteriológico cada 6 meses; equipos: físico-químico cada 12 meses. Entra si venció hace más días que la tolerancia. Un hallazgo por punto de muestreo.',
    'Sugerido', 'Resolver rápido', 30, 'No', 'Tomar la muestra y cargar el análisis', 'Dto. 351/79, Anexo I, art. 57 inc. 3 (bacteriológico semestral y físico-químico anual)', 'tolerancia=30', 'Sí', 'Programada'],
  ['AGU-03', M_(2), 'Limpieza de tanque vencida hace más de 30 días',
    'Próxima limpieza del tanque (o la última más su frecuencia) vencida hace más días que la tolerancia. No cuenta los tanques de riego ni los fuera de servicio. Un hallazgo por tanque.',
    'Sugerido', 'Resolver rápido', 30, 'No', 'Limpiar y desinfectar el tanque y cargar el registro',
    'Sin frecuencia legal: Ley 19.587, art. 9 inc. d); Dto. 351/79, Anexo I, art. 58. Frecuencia: proceso provincial (DPSB) y, en el HMH, el plan de trabajo de SOMI', 'tolerancia=30', 'Sí', 'Programada'],
  ['AGU-04', M_(2), 'Tanque sin tapa o con la tapa dañada', 'Campo TAPA del tanque en «No», «Sin tapa», «Rota» o «Dañada». Un hallazgo por tanque.',
    'Sugerido', 'Resolver rápido', 30, 'No', 'Colocar o reparar la tapa del tanque', 'Criterio técnico: Ley 19.587, art. 9 inc. d); Res. GMC 80/96 (CAA, cap. II), punto 4.1.3.12.1', '', 'Sí', 'Programada'],
  ['PLA-01', M_(3), 'Revisión de plagas atrasada', 'Caso abierto o pedido de otra visita (registro MIPyV) con la fecha de revisión pasada. Lo abierto en plazo es una alerta del módulo, no un hallazgo.',
    'Sugerido', 'Resolver rápido', 30, 'No', 'Hacer la revisión atrasada y cerrar el caso', 'Ley 19.587, art. 9 inc. e) (desinfecciones periódicas); en cocinas, CAA art. 18 y Res. GMC 80/96, punto 5.7.1. Plazo: programa MIPyV o contrato', '', 'Sí', 'Programada'],
  ['PLA-02', M_(3), 'Sector sin tratar: no se pudo acceder en la visita', 'Visita de la app MIP con resultado «No se pudo acceder al sector» y sin una visita posterior al mismo lugar y sector. Un hallazgo por lugar y sector.', 'Sugerido', 'Actuar ya', 30, 'No', 'Coordinar con el sector el acceso y hacer el tratamiento pendiente', 'Ley 19.587, art. 9 inc. e)', '', 'Sí', 'Programada'],
  ['COC-01', M_(4), 'Carnet de manipulador de alimentos vencido o faltante', 'Personal de cocina activo (COCINA_PERSONAS) sin carnet o con el carnet vencido (vence a los 3 años de la emisión si falta la fecha). Un hallazgo por establecimiento y empresa, con la lista.', 'Sugerido', 'Resolver rápido', 30, 'No', 'Tramitar o renovar el carnet de manipulador', 'CAA, art. 21 (Res. Conj. 12/2019): vigencia de 3 años', '', 'Sí', 'Programada'],
  ['COC-02', M_(4), 'Punto «No cumple» de Buenas Prácticas de Manufactura', 'Puntos «No cumple» del último relevamiento de cocina cerrado o enviado de cada establecimiento. HACCP es oportunidad de mejora, no hallazgo (no cuentan los ítems HACCP). Un hallazgo por establecimiento, con la lista.', 'Sugerido', 'Resolver rápido', 90, 'No', 'Corregir el punto observado', 'Res. GMC 80/96, incorporada al CAA (BPM obligatorias). HACCP: CAA, art. 18 bis, solo para los productos que indica', '', 'Sí', 'Programada'],
  ['RAD-01', M_(5), 'Registro dosimétrico anormal', 'Dosis por encima de los límites.', 'Directo', 'Actuar ya', 30, 'Sí', 'Notificar a la autoridad sanitaria e investigar la exposición', 'Res. SS 273/86 (50 mSv por año y 30 mSv por trimestre); Dto. 6320/68, art. 20 (notificación inmediata)', '', 'Sí', 'Programada'],
  ['RAD-02', M_(5), 'Sala o equipo de rayos X sin habilitación', 'Radiaciones › SALAS_EQUIPOS (no dados de baja): HABILITACION_VENCE pasada, o sin número ni fecha de habilitación. Un hallazgo por establecimiento, con la lista de equipos.', 'Sugerido', 'Planificar', 180, 'Sí', 'Tramitar la habilitación', 'Ley 17.557, art. 2; Dto. 6320/68, arts. 6 y 12', '', 'Sí', 'Programada'],
  ['RAD-03', M_(5), 'Informe dosimétrico del bimestre faltante', 'Falta el informe de dosis del bimestre (MKS informa por bimestre: ene–feb, mar–abr, may–jun, jul–ago, sep–oct, nov–dic).', 'Sugerido', 'Resolver rápido', 30, 'No', 'Pedir el informe de dosis', 'Dto. 6320/68, arts. 21, 25 y 26 (informe en períodos que no excedan un trimestre)', 'demora=60', 'Sí', 'Programada'],
  ['RAD-04', M_(5), 'Dosímetro extraviado', 'Radiaciones › PERSONAL_EXPUESTO con ESTADO_DOSIMETRO «Extraviado». Un hallazgo por establecimiento, con la lista; se cierra al reponer el dosímetro (estado Activo).', 'Sugerido', 'Resolver rápido', 30, 'No', 'Reponer el dosímetro', 'Protocolo propio (Dto. 6320/68, art. 25: un dosímetro por persona)', '', 'Sí', 'Programada'],
  ['INF-01', M_(6), 'Medición vencida (puesta a tierra, iluminación, ruido y otras)', 'Medición vigente con la fecha de vencimiento pasada (8 › Mediciones). Un hallazgo por medición.',
    'Directo', 'Actuar ya', 30, 'No', 'Hacer la medición y cargarla con su protocolo', 'Res. SRT 900/15 (puesta a tierra), Res. SRT 84/12 (iluminación) y Res. SRT 85/12 (ruido), art. 2 de cada una: validez de 12 meses', '', 'Sí', 'Programada'],
  ['INF-02', M_(6), 'Medición con resultado «No cumple»', 'Medición vigente cuyo resultado es «No cumple». Un hallazgo por medición.',
    'Sugerido', 'Actuar ya', 30, 'Sí', 'Corregir lo que marca el protocolo de la medición y volver a medir', 'La norma de la medición (Res. SRT 900/15, 84/12 u 85/12) y Dto. 351/79', '', 'Sí', 'Programada'],
  ['INF-03', M_(6), 'Respuesta «No» del RGRL', 'Condición respondida «No» en el último RGRL de cada establecimiento o sitio. Fecha límite: la fecha de regularización, si está cargada. Un hallazgo por condición.',
    'Sugerido', 'Planificar', 180, 'No', 'Regularizar la condición', 'Res. SRT 463/09, Anexo I, y la normativa de cada condición; Res. SRT 905/15, Anexo I, punto 2.2', '', 'Sí', 'Programada'],
  ['INC-01', M_(7), 'Extintor fuera de servicio o inaccesible', 'Extintor en estado «Fuera de servicio», o con «No está en su lugar» o «Acceso obstruido» en el último control o en un problema abierto. Un hallazgo por extintor.',
    'Directo', 'Actuar ya', 7, 'No', 'Reponer el extintor o despejar el acceso', 'Dto. 351/79, arts. 176, 184 y 185; Anexo VII, punto 7.1.1 («en lugares accesibles»)', '', 'Sí', 'Programada'],
  ['INC-02', M_(7), 'Extintores con la carga o la prueba hidráulica vencida', 'Inventario de extintores (sin los dados de baja). Un hallazgo por lugar, con la lista de extintores.',
    'Sugerido', 'Resolver rápido', 30, 'No', 'Recargar o hacer la prueba hidráulica de los extintores vencidos', 'Dto. 351/79, arts. 176 y 184; frecuencia según IRAM 3517-2; en el HMH, plan de trabajo de SOMI', '', 'Sí', 'Programada'],
  ['INC-03', M_(7), '«No» en la recorrida de seguridad contra incendios', 'Novedad abierta que salió de una recorrida (cada «No» abre una). Un hallazgo por novedad.',
    'Sugerido', 'Resolver rápido', 30, 'No', 'Corregir lo marcado en la recorrida', 'Dto. 351/79, cap. 18 (protección contra incendios: medios de escape, señalización, extintores, detección y alarma)', '', 'Sí', 'Programada'],
  ['INC-04', M_(7), 'Plan de evacuación sin simulacro en el año', 'BASE COMÚN › ESTABLECIMIENTOS › SIMULACRO_ULTIMO (fecha del último simulacro) de hace más de 12 meses, o «No». «s/d (revisar)» o vacío no genera hallazgo. Solo establecimientos activos.', 'Sugerido', 'Planificar', 180, 'No', 'Programar el simulacro', 'Dto. 351/79, art. 187 (frecuencia: criterio técnico)', 'meses=12', 'Sí', 'Programada'],
  ['PER-01', M_(8), 'Siniestro con baja o grave', 'Siniestro cargado con baja o como grave.', 'Directo', 'Actuar ya', 30, 'No', 'Investigar el siniestro (árbol de causas)', 'Res. SRT 905/15, Anexo II, punto 12', 'desde=2026-09-01', 'Sí', 'Programada'],
  ['PER-02', M_(8), 'Siniestro sin investigar a los 20 días', 'Siniestro sin investigación cargada.', 'Sugerido', 'Resolver rápido', 30, 'No', 'Completar la investigación', 'Res. SRT 905/15, Anexo II, punto 12 (20 días: criterio propio)', 'desde=2026-09-01; dias=20', 'Sí', 'Programada'],
  ['PER-03', M_(8), 'Trabajador expuesto sin nómina de expuestos (NTE)', 'Radiaciones › PERSONAL_EXPUESTO con dosímetro Activo y EN_NTE «No» (vacío no cuenta). Un hallazgo por establecimiento, con la lista.', 'Sugerido', 'Planificar', 180, 'No', 'Incluir a las personas en la NTE', 'Res. SRT 37/10, art. 3 inc. 5; Res. SRT 905/15, Anexo I, punto 2.1 (periodicidad anual según el APPC)', '', 'Sí', 'Programada'],
  ['CAP-01', M_(9), 'Capacitación obligatoria no cumplida en el plazo', 'Personal que no hizo una capacitación obligatoria del programa anual.', 'Sugerido', 'Planificar', 180, 'No', 'Programar la capacitación', 'Dto. 351/79, arts. 208 y 211 a 213; Ley 19.587, art. 9 inc. k); Res. SRT 905/15', '', 'No', 'Por programar'],
  ['DOC-01', M_(10), 'Documento vencido o sin revisar en su plazo', 'Documento propio «Vigente» (DOCUMENTOS_EST) con FECHA_VENCIMIENTO pasada. Un hallazgo por documento.', 'Sugerido', 'Planificar', 90, 'No', 'Revisar el documento', 'Procedimiento propio de control de documentos', '', 'Sí', 'Programada']
]; }

// ------------------------------------------------------------------ Hoja
function gregHoja_() {
  const bc = pBC_(); let sh = bc.getSheetByName(GREG.HOJA);
  if (!sh) {
    sh = bc.insertSheet(GREG.HOJA);
    encabezar_(sh, 'Gestión · Reglas automáticas de hallazgos', 'Una fila por regla. ENTRA: Directo (al plan) o Sugerido (bandeja). En nivel B todo entra sugerido. ACTIVA = No la apaga. PARAMETROS: clave=valor separados por «;». MOTOR «Por programar»: la regla todavía no la aplica el sistema. ULTIMA_REVISION y DETECTADOS los pone el sistema.', GREG.H);
    lista_(sh, GREG.H.indexOf('MODULO'), 200, GES.MODULOS); lista_(sh, GREG.H.indexOf('ENTRA'), 200, GREG.ENTRA); lista_(sh, GREG.H.indexOf('PRIORIDAD'), 200, GES.PRIORIDADES);
    lista_(sh, GREG.H.indexOf('REQUIERE_DIRECCION'), 200, ['Sí', 'No']); lista_(sh, GREG.H.indexOf('ACTIVA'), 200, ['Sí', 'No']); lista_(sh, GREG.H.indexOf('MOTOR'), 200, GREG.MOTOR);
    [3, 4, 9, 10].forEach(c => sh.setColumnWidth(c, 320));
  }
  // Reglas nuevas del sistema que todavía no están en la hoja (no pisa lo editado)
  const ya = {}, hoy = gesHoy_(); gesLeer_(sh, GREG.H).forEach(o => { ya[o.ID] = 1; });
  const faltan = gregSemilla_().filter(s => !ya[s[0]]).map(s => { const o = {}; GREG.H.slice(0, 13).forEach((h, i) => o[h] = s[i]); o.ACTUALIZADO = hoy; return o; });
  if (faltan.length) gesAgregar_(sh, GREG.H, faltan);
  return sh;
}
// Feriados (BASE COMÚN › FERIADOS): Impeesa no retira en los feriados nacionales (Belén, 14/10/2026). Se agrega cada año a mano
// o desde «Datos · editar todo». IMPEESA_NO_RETIRA = Sí cuenta como día sin servicio; los días no laborables quedan «s/d (revisar)».
const GREG_FER_H = ['FECHA', 'NOMBRE', 'TIPO', 'IMPEESA_NO_RETIRA', 'OBSERVACIONES'];
const GREG_FERIADOS = [['2025-01-01', 'Año Nuevo'], ['2025-03-03', 'Carnaval'], ['2025-03-04', 'Carnaval'], ['2025-03-24', 'Día Nacional de la Memoria por la Verdad y la Justicia'],
  ['2025-04-02', 'Día del Veterano y de los Caídos en la Guerra de Malvinas'], ['2025-04-18', 'Viernes Santo'], ['2025-05-01', 'Día del Trabajador'], ['2025-05-25', 'Día de la Revolución de Mayo'],
  ['2025-06-16', 'Paso a la Inmortalidad del Gral. Güemes (trasladado del 17/6)'], ['2025-06-20', 'Paso a la Inmortalidad del Gral. Belgrano'], ['2025-07-09', 'Día de la Independencia'],
  ['2025-08-17', 'Paso a la Inmortalidad del Gral. San Martín'], ['2025-10-10', 'Día del Respeto a la Diversidad Cultural (trasladado del 12/10)'], ['2025-11-24', 'Día de la Soberanía Nacional (trasladado del 20/11)'],
  ['2025-12-08', 'Inmaculada Concepción de María'], ['2025-12-25', 'Navidad'],
  ['2026-01-01', 'Año Nuevo'], ['2026-02-16', 'Carnaval'], ['2026-02-17', 'Carnaval'], ['2026-03-24', 'Día Nacional de la Memoria por la Verdad y la Justicia'],
  ['2026-04-02', 'Día del Veterano y de los Caídos en la Guerra de Malvinas'], ['2026-04-03', 'Viernes Santo'], ['2026-05-01', 'Día del Trabajador'], ['2026-05-25', 'Día de la Revolución de Mayo'],
  ['2026-06-15', 'Paso a la Inmortalidad del Gral. Güemes (trasladado del 17/6)'], ['2026-06-20', 'Paso a la Inmortalidad del Gral. Belgrano'], ['2026-07-09', 'Día de la Independencia'],
  ['2026-08-17', 'Paso a la Inmortalidad del Gral. San Martín'], ['2026-10-12', 'Día del Respeto a la Diversidad Cultural'], ['2026-11-23', 'Día de la Soberanía Nacional (trasladado del 20/11)'],
  ['2026-12-08', 'Inmaculada Concepción de María'], ['2026-12-25', 'Navidad']];
const GREG_NO_LAB = [['2025-05-02', 'Día no laborable con fines turísticos'], ['2025-08-15', 'Día no laborable con fines turísticos'], ['2025-11-21', 'Día no laborable con fines turísticos'],
  ['2026-07-10', 'Día no laborable con fines turísticos'], ['2026-12-07', 'Día no laborable con fines turísticos']];   // Impeesa trabaja estos días (Belén, 14/10/2026)
function gregFeriados_() {
  const bc = pBC_(); let sh = bc.getSheetByName('FERIADOS');
  if (!sh) {
    sh = bc.insertSheet('FERIADOS');
    encabezar_(sh, 'Feriados nacionales y días no laborables', 'Una fila por día. IMPEESA_NO_RETIRA = Sí: ese día la empresa no retira residuos (feriados nacionales). Los días no laborables con fines turísticos quedan «s/d (revisar)» hasta confirmarlo. Agregar los del año siguiente cuando se publiquen.', GREG_FER_H);
    lista_(sh, 3, 500, ['Sí', 'No', 's/d (revisar)']);
    gesAgregar_(sh, GREG_FER_H, GREG_FERIADOS.map(f => ({ FECHA: f[0], NOMBRE: f[1], TIPO: 'Feriado nacional', IMPEESA_NO_RETIRA: 'Sí', OBSERVACIONES: 'Impeesa no trabaja en feriados nacionales (Belén, 14/10/2026)' }))
      .concat(GREG_NO_LAB.map(f => ({ FECHA: f[0], NOMBRE: f[1], TIPO: 'Día no laborable', IMPEESA_NO_RETIRA: 'No', OBSERVACIONES: 'Impeesa trabaja los días no laborables (Belén, 14/10/2026)' }))));
    sh.getRange(6, 1, 500, 1).setNumberFormat('dd/mm/yyyy');
  }
  const F = {}; gesLeer_(sh, GREG_FER_H).forEach(o => { const f = resFecha_(o.FECHA); if (f && /^s[ií]$/i.test(String(o.IMPEESA_NO_RETIRA).trim())) F[f] = o.NOMBRE || 'Feriado'; });
  return F;
}
// Parámetros «clave=valor; clave=valor» (coma decimal admitida)
function gregParams_(s) {
  const o = {}; String(s || '').split(';').forEach(p => { const k = p.split('='); if (k.length < 2) return; const c = k[0].trim().toLowerCase(), v = k.slice(1).join('=').trim();
    o[c] = /^-?\d+([.,]\d+)?$/.test(v) ? Number(v.replace(',', '.')) : v; });
  return o;
}
function gregLeer_() {
  const L = gesLeer_(gregHoja_(), GREG.H), R = {};
  L.forEach(o => { o.p = gregParams_(o.PARAMETROS); R[o.ID] = o; });
  return { lista: L, R: R };
}
// Guardar desde el portal (solo los campos editables)
function gregGuardar_(x) {
  return conLock_(() => {
    const sh = gregHoja_(), L = gesLeer_(sh, GREG.H), c = L.find(o => o.ID === x.id), d = x.datos || {};
    if (!c) return { ok: false, mensaje: 'No encuentro la regla ' + x.id + '. Actualizá la pantalla.' };
    const ed = ['ENTRA', 'PRIORIDAD', 'PLAZO_DIAS', 'REQUIERE_DIRECCION', 'ACCION', 'FUENTE', 'PARAMETROS', 'ACTIVA', 'REGLA', 'COMO_SE_DETECTA'];
    if (d.ACTIVA === 'Sí' && c.MOTOR !== 'Programada') return { ok: false, mensaje: 'Esta regla todavía no está programada: se puede activar cuando el sistema la aplique.' };
    if (d.ENTRA && GREG.ENTRA.indexOf(d.ENTRA) < 0) return { ok: false, mensaje: 'ENTRA tiene que ser Directo o Sugerido.' };
    if (d.FUENTE != null && !String(d.FUENTE).trim()) return { ok: false, mensaje: 'Toda regla necesita su fuente.' };
    const o = Object.assign({}, c), cam = [];
    ed.forEach(k => { if (d[k] != null && String(d[k]) !== String(c[k])) { cam.push([new Date(), GREG.HOJA, c.ID, k, c[k], d[k], 'Portal HyS']); o[k] = d[k]; } });
    if (!cam.length) return { ok: true, cambios: 0 };
    o.ACTUALIZADO = gesHoy_(); delete o.p; gesEscribir_(sh, GREG.H, c.fila, o); pHistorial_(pBC_(), cam);
    return { ok: true, cambios: cam.length };
  });
}

// ------------------------------------------------------------------ Motor: detección (solo lee; Gestion.gs › gesTraer_ escribe)
// Devuelve { det: [{ regla, cod, sitio, clave, desc, accion?, limite?, fuente?, origen?, ref?, estado?, recurso? }], ok: { regla: true si leyó su fuente }, errores: [] }
function gregDetectar_(RG, fresco) {
  const out = { det: [], ok: {}, errores: [] }, hoy = gesHoy_(), act = id => RG[id] && RG[id].ACTIVA === 'Sí' && RG[id].MOTOR === 'Programada';
  const corre = (ids, nombre, fn) => { if (!ids.some(act)) return; try { fn(); ids.forEach(id => out.ok[id] = true); } catch (e) { out.errores.push(nombre + ': ' + e.message); } };
  const push = o => { if (act(o.regla)) out.det.push(o); };
  const dias = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
  const txt = f => f ? String(f).slice(0, 10).split('-').reverse().join('/') : 's/d';
  const sumaD = (f, d) => { const x = new Date(f + 'T12:00:00'); x.setDate(x.getDate() + d); return Utilities.formatDate(x, TZ, 'yyyy-MM-dd'); };

  // 1 · Residuos: categoría de generador y acopio (RES-01, RES-02)
  corre(['RES-01', 'RES-02'], 'Residuos (categoría y acopio)', () => {
    const p = Object.assign({ meses: 12, dias: 90, kg_dm3: 0.25, veces: 1, dias_max: 30, kg_max: 20 }, (RG['RES-01'] || {}).p || {});
    const p2 = Object.assign({ dias_max: 30, kg_max: 20 }, (RG['RES-02'] || {}).p || {});
    const frio = String(p.camara_fria || '').split(',').map(sinTildes_).filter(String);
    const forz = {}; String(p.categoria || '').split(',').forEach(s => { const k = s.split(':'); if (k.length === 2) forz[sinTildes_(k[0])] = sinTildes_(k[1]); });
    const porNombre = {}; pEstablecimientos_().filas.forEach(f => { const c = limpio_(f.v[0]); if (c) porNombre[sinTildes_(f.v[1])] = c; });
    const frec = {}; try { pTabla_(pBC_().getSheetByName('SITIOS'), 7).forEach(r => frec[limpio_(r.v[0]) + '|' + sinTildes_(r.v[1])] = limpio_(r.v[6])); } catch (e) {}
    const desde = (() => { const d = new Date(); d.setMonth(d.getMonth() - p.meses); return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); })(), desdeV = sumaD(hoy, -p.dias);
    const gm = SpreadsheetApp.openById(CFG.GENERAL).getSheetByName('MANIFIESTOS'), n = gm.getLastRow() - 5, S = {};
    if (n > 0) gm.getRange(6, 1, n, 11).getValues().forEach(r => {
      if (!/Y1/.test(String(r[7]))) return; const cod = porNombre[sinTildes_(r[0])]; if (!cod) return;
      const f = resFecha_(r[3]); if (!f || f < desde || f > hoy) return;
      const uni = sinTildes_(r[10]), cant = Number(String(r[9]).replace(',', '.')) || 0, kg = /^kg/.test(uni) ? cant : cant * p.kg_dm3;
      const sitio = limpio_(r[1]) || cod, k = cod + '|' + sitio, s = S[k] = S[k] || { cod: cod, sitio: sitio, kg: 0, primero: f, fechas: {} };
      s.kg += kg; if (f < s.primero) s.primero = f; s.fechas[f] = (s.fechas[f] || 0) + kg;
    });
    // Intervalo máximo según el contrato (días entre retiros)
    const FER = gregFeriados_(), cuentaFer = !/^no/i.test(String(p.contar_feriados || 'Sí'));
    // Días de la semana con retiro según el contrato (0 = domingo); null = no se sabe qué días
    const diasSem = fr => { const t = sinTildes_(fr); return !/diari/.test(t) ? null : /sab/.test(t) ? [1, 2, 3, 4, 5, 6] : /vier|lun a vie/.test(t) ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6]; };
    const entre = (a, b) => { const L = []; let f = sumaD(a, 1); while (f < b) { L.push(f); f = sumaD(f, 1); } return L; };
    const dow = f => new Date(f + 'T12:00:00').getDay();
    // Un intervalo largo se explica por feriados si, sacando domingos y feriados sin servicio, no faltó ningún retiro del contrato
    const clasificar = (g, ds, lim) => { const L = entre(g.a, g.b), fer = L.filter(f => FER[f]);
      if (ds) { const falt = L.filter(f => ds.indexOf(dow(f)) >= 0 && !FER[f]); return { feriado: !falt.length && fer.length > 0, faltan: falt, fer: fer }; }
      return { feriado: fer.length > 0 && g.d - fer.length <= lim, faltan: [], fer: fer }; };
    const contrato = fr => { const t = sinTildes_(fr); return !t || /^s\/d/.test(t) ? null : /diari/.test(t) ? (/sab/.test(t) ? 2 : /vier|lun a vie/.test(t) ? 3 : 1) : /3 dias/.test(t) ? 3 : /2 dias/.test(t) ? 4 : /seman/.test(t) ? 7 : /quinc/.test(t) ? 15 : /mensu/.test(t) ? 30 : null; };
    Object.keys(S).forEach(k => {
      const s = S[k], F = Object.keys(s.fechas).sort(), periodo = Math.max(1, Math.min(dias(desde, hoy), dias(s.primero, hoy) + 1)), prov = dias(s.primero, hoy) + 1 < dias(desde, hoy) - 31;
      const prom = s.kg / periodo, f0 = forz[sinTildes_(s.sitio)];
      const cat = f0 ? (/grand/.test(f0) ? 'Grande' : /median/.test(f0) ? 'Mediano' : 'Pequeño') : prom > 50 ? 'Grande' : prom >= 10 ? 'Mediano' : 'Pequeño';
      if (frio.indexOf(sinTildes_(s.sitio)) >= 0) return;
      const fr = frec[s.cod + '|' + sinTildes_(s.sitio)] || '', ic = contrato(fr), catTxt = 'generador ' + cat.toLowerCase() + (f0 ? ' (corregido a mano)' : '') + ': promedio de ' + prom.toFixed(1).replace('.', ',') + ' kg por día de biopatogénicos (Y1)' + (prov ? ' con menos de 12 meses de datos (categoría provisoria)' : ' en los últimos ' + p.meses + ' meses');
      const gaps = []; F.filter(f => f >= sumaD(desdeV, -40)).forEach((f, i, A) => { if (i && f >= desdeV) gaps.push({ a: A[i - 1], b: f, d: dias(A[i - 1], f) }); });
      if (cat !== 'Pequeño') {
        const max = cat === 'Grande' ? 2 : 3, horas = max * 24, ds = diasSem(fr), lim = Math.max(max, ic || 0);
        const malos = gaps.filter(g => g.d > max).map(g => Object.assign(g, clasificar(g, ds, lim)));
        const porFer = malos.filter(g => g.feriado), sinExp = malos.filter(g => !g.feriado), cuentan = cuentaFer ? malos : sinExp;
        const porContrato = ic != null && ic > max;
        if (!porContrato && cuentan.length < (p.veces || 1)) return;
        const peor = L => L.slice().sort((a, b) => b.d - a.d)[0], tramo = g => g.d + ' días, del ' + txt(g.a) + ' al ' + txt(g.b);
        const faltan = []; sinExp.forEach(g => g.faltan.forEach(f => faltan.push(f)));
        // Sábados pactados sin retiro: si en la ventana no hay ningún retiro en sábado, la empresa no retira los sábados aunque está pactado (Belén, 14/10/2026)
        const sab = faltan.filter(f => dow(f) === 6), sinSab = ds && ds.indexOf(6) >= 0 && sab.length >= 2 && !F.some(f => f >= desdeV && dow(f) === 6), otros = sinSab ? faltan.filter(f => dow(f) !== 6) : faltan;
        push({ regla: 'RES-01', cod: s.cod, sitio: s.sitio, clave: 'REG|RES-01|' + s.cod + '|' + s.sitio,
          desc: s.sitio + ': ' + catTxt + '. Tiempo máximo de acopio sin frío: ' + horas + ' h.' + (porContrato ? ' La frecuencia del contrato (' + fr + ') permite hasta ' + ic + ' días entre retiros.' : '') +
            (malos.length ? ' En los últimos ' + p.dias + ' días hubo ' + malos.length + ' intervalo(s) de más de ' + horas + ' h entre retiros' +
              (porFer.length ? ': ' + porFer.length + ' por feriados nacionales, en los que Impeesa no retira (el mayor, ' + tramo(peor(porFer)) + ', ' + Array.from(new Set([].concat.apply([], porFer.map(g => g.fer)))).slice(0, 4).map(f => txt(f) + ' ' + FER[f]).join('; ') + ')' : '') +
              (sinExp.length ? (porFer.length ? ' y ' : ': ') + sinExp.length + ' sin feriado que lo explique' + (faltan.length ? ', por retiros pactados en el contrato que no se hicieron' + (sinSab ? ': Impeesa no retira los sábados aunque el contrato lo prevé (' + sab.length + ' sábados: ' + sab.slice(0, 5).map(txt).join(', ') + (sab.length > 5 ? '…' : '') + ')' : '') +
                (otros.length ? (sinSab ? '; además, ' : ' (') + otros.length + ' día(s) hábil(es) sin manifiesto: ' + otros.slice(0, 6).map(txt).join(', ') + (otros.length > 6 ? ' y ' + (otros.length - 6) + ' más' : '') + (sinSab ? ', retiro que no se hizo o manifiesto sin cargar' : ')') : '') : ' (el mayor, ' + tramo(peor(sinExp)) + ')') : '') + '.' : '') +
            (!cuentaFer && porFer.length ? ' Los intervalos por feriado no cuentan para esta regla (parámetro contar_feriados=No).' : '') + ' Sin cámara fría.',
          accion: sinSab ? 'Reclamar a Impeesa, por la Secretaría de Salud, el retiro de los sábados pactado en el contrato' + (otros.length ? ' y los demás retiros que faltaron (o cargar los manifiestos que falten)' : '') + (porFer.length ? '; para los feriados, acordar un retiro en los fines de semana largos o prever cámara fría' : '')
            : porFer.length && !sinExp.length ? 'Acordar con Impeesa un retiro en los fines de semana largos por feriado, o prever cámara fría (3 a 8 °C, con grupo electrógeno)' : sinExp.length && !porFer.length ? 'Reclamar a Impeesa, por la Secretaría de Salud, los retiros pactados que no hizo (o cargar los manifiestos que falten)' : '',
          ref: 'Manifiestos ' + txt(desde) + ' a ' + txt(hoy), origen: 'Regla automática' });
      } else {
        const largos = gaps.filter(g => g.d > p2.dias_max), pesados = F.filter(f => f >= desdeV && s.fechas[f] > p2.kg_max);
        if (!largos.length && !pesados.length) return;
        push({ regla: 'RES-02', cod: s.cod, sitio: s.sitio, clave: 'REG|RES-02|' + s.cod + '|' + s.sitio,
          desc: s.sitio + ': ' + catTxt + '.' + (largos.length ? ' ' + largos.length + ' intervalo(s) de más de ' + p2.dias_max + ' días entre retiros (el mayor, ' + largos.sort((a, b) => b.d - a.d)[0].d + ' días).' : '') +
            (pesados.length ? ' ' + pesados.length + ' retiro(s) de más de ' + p2.kg_max + ' kg (el mayor, ' + Math.max.apply(null, pesados.map(f => s.fechas[f])).toFixed(0) + ' kg el ' + txt(pesados[0]) + ').' : ''),
          ref: 'Manifiestos de los últimos ' + p.dias + ' días', origen: 'Regla automática' });
      }
    });
  });

  // 1 · Residuos: certificados faltantes (RES-03)
  corre(['RES-03'], 'Residuos (certificados)', () => {
    const T = resTablero_(!!fresco); if (!T || T.ok === false) throw new Error('no se pudo leer el tablero de residuos');
    const mes = m => { const k = m.split('-'); return ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][Number(k[1]) - 1] + ' ' + k[0]; };
    (T.establecimientos || []).forEach(e => { const L = (e.sinCert || []).filter(s => s.nivel === 'er'); if (!L.length) return;
      push({ regla: 'RES-03', cod: e.cod, sitio: '', clave: 'REG|RES-03|' + e.cod, desc: 'Retiros sin certificado de tratamiento cargado: ' + L.map(s => mes(s.mes)).join(', ') + '.', ref: 'Libro general › CERTIFICADOS', origen: 'Regla automática' }); });
  });

  // 2 · Agua NO APTA y 3 · Plagas atrasadas (lo que junta el tablero; claves de la fase 2)
  corre(['AGU-01', 'PLA-01'], 'Agua NO APTA y plagas', () => {
    const T = tbTablero_(!!fresco); if (!T || T.ok === false || !(T.acciones || []).length) throw new Error('no se pudo leer el tablero');
    T.acciones.forEach(a => {
      // 08/11/2026: solo los análisis que dieron NO APTA. Los avisos de «pedir muestreo parcial o completo» (AguaLab, ref «Muestreo de agua»)
      // no son hallazgos: siguen en 2 · Agua y en «Próximos 30 días» del Tablero. La clave lleva el lugar para no repetirse entre sitios.
      if (a.origen === 'Agua' && /NO APTA/i.test(a.que || '')) push({ regla: 'AGU-01', cod: a.cod, sitio: a.donde, clave: 'AGUA|' + a.cod + '|' + (a.donde || a.ref || 's/d') + '|' + (a.limite || 's/d'), desc: 'Agua NO APTA en ' + (a.donde || a.ref || 's/d'), accion: a.que, limite: a.limite, ref: a.ref, origen: 'Análisis de agua', estado: 'En curso', recurso: 'Gestión' });
      else if (/^Plagas/.test(a.origen) && a.vencida) push({ regla: 'PLA-01', cod: a.cod, sitio: a.donde, clave: (a.origen === 'Plagas' ? 'PLAGAS|' : 'MIPYV|') + a.cod + '|' + a.ref, desc: 'Revisión atrasada (desde ' + a.limite + '): ' + a.que, accion: 'Hacer la revisión atrasada y cerrar el caso: ' + a.que, ref: a.ref, origen: 'Caso de plagas', estado: 'En curso', recurso: 'Gestión' });
    });
  });

  // 2 · Agua: análisis y limpieza vencidos, tanque sin tapa (AGU-02, AGU-03, AGU-04)
  corre(['AGU-02', 'AGU-03', 'AGU-04'], 'Agua (análisis, limpieza y tapas)', () => {
    const tol2 = ((RG['AGU-02'] || {}).p || {}).tolerancia || 30, tol3 = ((RG['AGU-03'] || {}).p || {}).tolerancia || 30, lim2 = sumaD(hoy, -tol2), lim3 = sumaD(hoy, -tol3);
    miLeer_('PUNTOS_MUESTREO').filter(regVivo_).filter(x => !/fuera|[uú]nica/i.test(x.ESTADO)).forEach(x => {
      const eq = /equipo|solo f[ií]sico/i.test(x.ESTADO), v = eq ? (x.ULTIMO_FISICOQUIMICO ? miSumarMeses_(x.ULTIMO_FISICOQUIMICO, 12) : '') : x.ULTIMO_BACTERIOLOGICO ? miSumarMeses_(x.ULTIMO_BACTERIOLOGICO, 6) : '';
      if (!v || v >= lim2) return;
      push({ regla: 'AGU-02', cod: x.ESTABLECIMIENTO, sitio: x.SITIO || x.UBICACION, clave: 'REG|AGU-02|' + x.ESTABLECIMIENTO + '|' + x.CODIGO_PUNTO,
        desc: 'Punto ' + x.CODIGO_PUNTO + (x.UBICACION ? ' (' + x.UBICACION + ')' : '') + ': análisis ' + (eq ? 'físico-químico' : 'bacteriológico') + ' vencido el ' + txt(v) + ' (último: ' + txt(eq ? x.ULTIMO_FISICOQUIMICO : x.ULTIMO_BACTERIOLOGICO) + ').', ref: x.CODIGO_PUNTO, origen: 'Análisis de agua' });
    });
    miLeer_('RESERVORIOS').filter(regVivo_).filter(t => !/fuera/i.test(t.ESTADO) && !/riego/i.test(t.USO)).forEach(t => {
      const pr = t.PROXIMA_LIMPIEZA || (t.ULTIMA_LIMPIEZA ? miSumarMeses_(t.ULTIMA_LIMPIEZA, t.FRECUENCIA_LIMPIEZA_MESES || 12) : '');
      if (pr && pr < lim3) push({ regla: 'AGU-03', cod: t.ESTABLECIMIENTO, sitio: t.SITIO || t.UBICACION, clave: 'REG|AGU-03|' + t.ESTABLECIMIENTO + '|' + t.CODIGO_TANQUE,
        desc: 'Tanque ' + t.CODIGO_TANQUE + (t.UBICACION ? ' (' + t.UBICACION + ')' : '') + ': limpieza vencida el ' + txt(pr) + ' (última: ' + txt(t.ULTIMA_LIMPIEZA) + ').', ref: t.CODIGO_TANQUE, origen: 'Relevamiento' });
      if (/^(no\b|sin|rota|da[nñ]ad|falta)/i.test(String(t.TAPA || '').trim())) push({ regla: 'AGU-04', cod: t.ESTABLECIMIENTO, sitio: t.SITIO || t.UBICACION, clave: 'REG|AGU-04|' + t.ESTABLECIMIENTO + '|' + t.CODIGO_TANQUE,
        desc: 'Tanque ' + t.CODIGO_TANQUE + (t.UBICACION ? ' (' + t.UBICACION + ')' : '') + ': tapa «' + t.TAPA + '».', ref: t.CODIGO_TANQUE, origen: 'Relevamiento' });
    });
  });

  // 7 · Incendio (INC-01, INC-02, INC-03)
  corre(['INC-01', 'INC-02'], 'Incendio (extintores)', () => {
    const E = incLeer_('EXTINTORES', INC.H_EXT).filter(e => e.ID && !/baja/i.test(e.ESTADO || '')), ult = {}, fal = {};
    try { incLeer_('CONTROLES', INC.H_CON).forEach(c => { if (!c.ID_EXTINTOR || /anulad/i.test(c.ESTADO || '')) return; const f = incISO_(c.FECHA); if (!ult[c.ID_EXTINTOR] || f >= ult[c.ID_EXTINTOR].f) ult[c.ID_EXTINTOR] = { f: f, c: c }; }); } catch (e) {}
    incFallasAbiertas_().forEach(f => { fal[f.ID_EXTINTOR] = (fal[f.ID_EXTINTOR] ? fal[f.ID_EXTINTOR] + ' · ' : '') + (f.PROBLEMAS || ''); });
    const grupos = {}, nom = e => (typeof incEqNombre_ === 'function' ? incEqNombre_(e) + ' ' + (incEqNro_(e) || e.ID) : 'extintor ' + (e.NRO_EXTINTOR || e.ID)) +   // también hidrantes y pulsadores (24/11/2026)
       (e.SECTOR || e.UBICACION ? ' (' + [e.PLANTA ? 'planta ' + String(e.PLANTA).toLowerCase() : '', e.SECTOR, e.UBICACION].filter(String).join(', ') + ')' : '');
    E.forEach(e => {
      const cod = limpio_(e.ESTABLECIMIENTO), sitio = limpio_(e.SITIO) || cod, u = ult[e.ID], pr = [];
      if (/fuera de servicio/i.test(e.ESTADO || '')) pr.push('fuera de servicio');
      if (u && u.c.EN_LUGAR === 'No') pr.push('no estaba en su lugar en el control del ' + txt(u.f));
      if (u && u.c.ACCESO_LIBRE === 'No') pr.push('acceso obstruido en el control del ' + txt(u.f));
      const fa = fal[e.ID] || ''; if (/no est[aá] en su lugar/i.test(fa) && !pr.some(x => /lugar/.test(x))) pr.push('no está en su lugar (problema abierto)'); if (/acceso obstruido/i.test(fa) && !pr.some(x => /acceso/.test(x))) pr.push('acceso obstruido (problema abierto)');
      if (pr.length) push({ regla: 'INC-01', cod: cod, sitio: sitio, clave: 'REG|INC-01|' + e.ID, desc: sitio + ', ' + nom(e) + ': ' + pr.join('; ') + '.', ref: e.ID, origen: 'Relevamiento' });
      const v = incISO_(e.VTO_CARGA), ph = incISO_(e.PRUEBA_HIDRAULICA_VENCE), q = [];
      if (v && v < hoy) q.push('carga vencida el ' + txt(v)); if (ph && ph < hoy) q.push('prueba hidráulica vencida el ' + txt(ph));
      if (q.length) (grupos[cod + '|' + sitio] = grupos[cod + '|' + sitio] || { cod: cod, sitio: sitio, l: [] }).l.push(nom(e) + ': ' + q.join(' y '));
    });
    Object.keys(grupos).forEach(k => { const g = grupos[k];
      push({ regla: 'INC-02', cod: g.cod, sitio: g.sitio, clave: 'REG|INC-02|' + k, desc: g.sitio + ': ' + g.l.length + ' extintor(es) vencido(s). ' + g.l.slice(0, 15).join(' · ') + (g.l.length > 15 ? ' · y ' + (g.l.length - 15) + ' más' : '') + '.', ref: 'Inventario de extintores', origen: 'Relevamiento' }); });
  });
  corre(['INC-03'], 'Incendio (recorridas)', () => {
    incLeer_('NOVEDADES_INC', INC_SRV.H_NOV).filter(x => x.ID && !/^(resuel|anulad)/i.test(x.ESTADO || '') && (/recorrida/i.test(x.ORIGEN || '') || x.ID_RECORRIDA)).forEach(x => {
      push({ regla: 'INC-03', cod: limpio_(x.ESTABLECIMIENTO), sitio: x.SECTOR, clave: 'REG|INC-03|' + x.ID, desc: (x.SECTOR ? x.SECTOR + ': ' : '') + (x.TIPO || 'Novedad') + (x.DETALLE ? ' — ' + x.DETALLE : '') + ' (recorrida del ' + txt(incISO_(x.FECHA)) + ').', ref: x.ID, origen: 'Recorrida' }); });
  });

  // 6 · Infraestructura: mediciones y RGRL (INF-01, INF-02, INF-03)
  corre(['INF-01', 'INF-02'], 'Mediciones', () => {
    rgrlMedVigentes_().forEach(m => {
      if (m.estado === 'vencida') push({ regla: 'INF-01', cod: m.cod, sitio: m.lugar, clave: 'REG|INF-01|' + m.id, desc: m.tipo + ' en ' + m.lugar + ': vencida el ' + txt(m.vence) + ' (medición del ' + txt(m.fecha) + ').', ref: m.id, origen: 'Relevamiento', fuente: m.norma });
      if (/^no cumple/i.test(m.resultado || '')) push({ regla: 'INF-02', cod: m.cod, sitio: m.lugar, clave: 'REG|INF-02|' + m.id, desc: m.tipo + ' en ' + m.lugar + ': resultado «No cumple» (medición del ' + txt(m.fecha) + ')' + (m.obs ? '. ' + m.obs : '') + '.', ref: m.id, origen: 'Relevamiento', fuente: m.norma });
    });
  });
  corre(['INF-03'], 'RGRL', () => {
    const U = rgrlResumen_(), ids = {}; U.forEach(u => ids[u.id] = u);
    rgrlLeer_('RGRL_RESPUESTAS', RGRL.H_RESP).filter(o => ids[o.ID_RGRL] && o.RESPUESTA === 'No').forEach(o => { const u = ids[o.ID_RGRL];
      push({ regla: 'INF-03', cod: u.cod, sitio: u.lugar, clave: 'REG|INF-03|' + u.cod + '|' + u.lugar + '|' + o.N, desc: 'RGRL ' + u.lugar + ', condición ' + o.N + ' (' + o.SECCION.toLowerCase() + '): ' + o.CONDICION + ' → No.' + (o.OBSERVACION ? ' ' + o.OBSERVACION : ''),
        accion: 'Regularizar: ' + o.CONDICION.replace(/^¿|\?$/g, ''), limite: o.FECHA_REGULARIZACION || '', ref: u.id + ' · cond. ' + o.N, origen: 'RGRL', fuente: o.NORMATIVA }); });
  });

  // 7 · Siniestros (PER-01, PER-02) · 09/11/2026: libro de siniestros (módulo 4) e INVESTIGACIONES. Se cierran solos al cerrar la investigación.
  // PARAMETROS: desde=aaaa-mm-dd (siniestros desde esa fecha; por defecto 2026-09-01, para no traer el histórico) · dias=20 (PER-02)
  corre(['PER-01', 'PER-02'], 'Siniestros (investigación)', () => {
    const ss = accLibro_(); if (!ss) return;
    const p1 = Object.assign({ desde: '2026-09-01' }, (RG['PER-01'] || {}).p || {}), p2 = Object.assign({ desde: '2026-09-01', dias: 20 }, (RG['PER-02'] || {}).p || {});
    const shI = ss.getSheetByName(INV.HOJA), cerr = {}, abie = {};
    (shI ? accLeer_(shI) : []).filter(r => r.ESTADO !== 'Anulada').forEach(r => { if (r.ESTADO === 'Cerrada') cerr[r.ID_SINIESTRO] = 1; else abie[r.ID_SINIESTRO] = r.ID; });
    accLeer_(accHoja_(ss)).forEach(s => {
      const f = accIso_(s.FECHA_ACCIDENTE); if (!f || f > hoy || cerr[s.ID] || s.ESTADO_HYS === 'Anulado' || /anulad|rechaz|inculpable/i.test(String(s.ESTADO || ''))) return;
      const conBaja = Number(s.DIAS_BAJA) > 0 || s.ESTADO === 'En ILT', cod = limpio_(s.ESTABLECIMIENTO), nro = s.NRO_SINIESTRO || s.ID;
      const base = 'Siniestro ' + nro + ' del ' + txt(f) + (s.SERVICIO ? ' (' + s.SERVICIO + ')' : '') + (s.TIPO ? ', ' + String(s.TIPO).toLowerCase() : '');
      const inv = abie[s.ID] ? ' Investigación ' + abie[s.ID] + ' abierta, sin cerrar.' : ' Sin investigación cargada.';
      if (conBaja && f >= String(p1.desde)) push({ regla: 'PER-01', cod: cod, sitio: s.SITIO, clave: 'REG|PER-01|' + s.ID, desc: base + ', con baja' + (Number(s.DIAS_BAJA) > 0 ? ' (' + s.DIAS_BAJA + ' días)' : '') + '.' + inv, ref: nro, origen: 'Siniestro' });
      else if (!conBaja && f >= String(p2.desde) && dias(f, hoy) >= Number(p2.dias || 20)) push({ regla: 'PER-02', cod: cod, sitio: s.SITIO, clave: 'REG|PER-02|' + s.ID, desc: base + ': ' + dias(f, hoy) + ' días sin investigación cerrada.' + inv, ref: nro, origen: 'Siniestro' });
    });
  });

  // 8 · Radiaciones (RAD-01) · 09/11/2026: dosis por encima de los límites (Radiaciones › DOSIS). Se cierra al anular la fila de dosis.
  corre(['RAD-01'], 'Radiaciones (dosis)', () => {
    radDosisLeer_().filter(d => d.ID && !/^anulad/i.test(d.ESTADO || '') && radDosisAnormal_(d)).forEach(d => {
      const per = (d.PERIODO_DESDE ? txt(accIso_(d.PERIODO_DESDE) || d.PERIODO_DESDE) : 's/d') + ' a ' + (d.PERIODO_HASTA ? txt(accIso_(d.PERIODO_HASTA) || d.PERIODO_HASTA) : 's/d');
      push({ regla: 'RAD-01', cod: d.ESTABLECIMIENTO, sitio: d.SITIO, clave: 'REG|RAD-01|' + d.ID, desc: 'Dosis por encima del límite: ' + (d.APELLIDO_Y_NOMBRE || 's/d') + ', dosímetro ' + (d.DOSIMETRO || 's/d') + ', período ' + per +
        ' (período ' + (d.DOSIS_MSV === '' ? 's/d' : d.DOSIS_MSV) + ' mSv; anual ' + (d.ANUAL_C === '' ? 's/d' : d.ANUAL_C) + ' / ' + (d.ANUAL_12 === '' ? 's/d' : d.ANUAL_12) + ' mSv).', ref: d.ID, origen: 'Relevamiento', fuente: 'Res. SS 273/86; Dto. 6320/68, art. 20' });
    });
  });

  // ---------------------------------------------------------------- 29/11/2026 · Reglas que estaban «Por programar» y ya tienen datos
  // 1 · Residuos (RES-07): CAPS sin manifiesto cargado en más días que su frecuencia de retiro + la tolerancia.
  // Frecuencia: BASE COMÚN › SITIOS › FRECUENCIA_PACTADA; si es s/d, se toma «sin_frecuencia» días. Solo CAPS activos de los establecimientos activos.
  // PARAMETROS: tolerancia=7 · sin_frecuencia=14 · meses=12
  corre(['RES-07'], 'Residuos (manifiestos de los CAPS)', () => {
    const p = Object.assign({ tolerancia: 7, sin_frecuencia: 14, meses: 12 }, (RG['RES-07'] || {}).p || {});
    const activos = {}; pEstablecimientos_().filas.forEach(f => { if (/^activa/i.test(limpio_(f.v[14]))) activos[limpio_(f.v[0])] = 1; });
    const porNombre = {}; pEstablecimientos_().filas.forEach(f => { const c = limpio_(f.v[0]); if (c) { porNombre[sinTildes_(f.v[1])] = c; porNombre[sinTildes_(c)] = c; } });
    const intervalo = fr => { const t = sinTildes_(fr); return !t || /^s\/d/.test(t) ? null : /diari/.test(t) ? (/sab/.test(t) ? 2 : 3) : /3 dias/.test(t) ? 3 : /2 dias/.test(t) ? 4 : /seman/.test(t) ? 7 : /quinc/.test(t) ? 15 : /mensu/.test(t) ? 30 : null; };
    const caps = []; pTabla_(pBC_().getSheetByName('SITIOS'), 11).forEach(r => { const v = r.v, cod = limpio_(v[0]);
      if (activos[cod] && /^caps$/i.test(limpio_(v[4])) && !/^baja/i.test(limpio_(v[10]))) caps.push({ cod: cod, sitio: limpio_(v[1]), fr: limpio_(v[6]) }); });
    const desde = (() => { const d = new Date(); d.setMonth(d.getMonth() - p.meses); return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); })();
    const ult = {}, gm = SpreadsheetApp.openById(CFG.GENERAL).getSheetByName('MANIFIESTOS'), n = gm.getLastRow() - 5;
    if (n > 0) gm.getRange(6, 1, n, 4).getValues().forEach(r => { const cod = porNombre[sinTildes_(r[0])]; if (!cod) return;
      const f = resFecha_(r[3]); if (!f || f > hoy) return; const k = cod + '|' + sinTildes_(r[1]); if (!ult[k] || f > ult[k]) ult[k] = f; });
    // Un hallazgo por establecimiento con la lista de CAPS atrasados (del más atrasado al menos), para no llenar la bandeja (29/11/2026)
    const G = {};
    caps.forEach(c => {
      const iv = intervalo(c.fr), lim = (iv == null ? Number(p.sin_frecuencia) : iv + Number(p.tolerancia)), u = ult[c.cod + '|' + sinTildes_(c.sitio)];
      const d = u ? dias(u, hoy) : null; if (u && d <= lim) return;
      (G[c.cod] = G[c.cod] || []).push({ d: u ? d : 99999, t: c.sitio + ' (' + (u ? 'último del ' + txt(u) + ', hace ' + d + ' días' : 'sin manifiestos desde el ' + txt(desde)) + (iv == null ? '; frecuencia s/d' : '') + ')' });
    });
    Object.keys(G).forEach(cod => { const L = G[cod].sort((a, b) => b.d - a.d);
      push({ regla: 'RES-07', cod: cod, sitio: 'CAPS', clave: 'REG|RES-07|' + cod,
        desc: L.length + ' CAPS sin manifiesto cargado dentro de su frecuencia de retiro (más ' + p.tolerancia + ' días de tolerancia): ' + L.map(x => x.t).join(' · ') + '. Puede ser un manifiesto sin cargar o un retiro que no se hizo.',
        ref: 'Libro general › MANIFIESTOS', origen: 'Regla automática' }); });
  });

  // 4 · Cocinas (COC-01): personal de cocina activo sin carnet de manipulador o con el carnet vencido (BASE COMÚN › COCINA_PERSONAS).
  // Vencimiento: CARNET_VENCE; si falta, emisión + 3 años; si no hay fechas y OBSERVACIONES dice «vencido», cuenta como vencido.
  // Un hallazgo por establecimiento y empresa (o planta), con la lista de personas; se cierra solo cuando la lista queda vacía.
  corre(['COC-01'], 'Cocinas (carnet de manipulador)', () => {
    const sh = pBC_().getSheetByName('COCINA_PERSONAS'); if (!sh) return;
    const H = ['ID', 'ESTABLECIMIENTO', 'ORIGEN', 'DNI', 'APELLIDO_Y_NOMBRE', 'EMPRESA', 'FUNCION_COCINA', 'CARNET_TIENE', 'CARNET_EMISOR', 'CARNET_EMISION', 'CARNET_VENCE', 'CARNET_FOTO',
      'LIBRETA_TIENE', 'LIBRETA_EMISOR', 'LIBRETA_EMISION', 'LIBRETA_VENCE', 'LIBRETA_FOTO', 'CAPACITACION_BPM', 'ACTIVO', 'OBSERVACIONES'];
    const G = {};
    gesLeer_(sh, H).forEach(o => {
      if (/^no/i.test(limpio_(o.ACTIVO)) || !limpio_(o.APELLIDO_Y_NOMBRE)) return;
      const cod = limpio_(o.ESTABLECIMIENTO), grupo = limpio_(o.EMPRESA) || limpio_(o.ORIGEN) || 'Planta', k = cod + '|' + grupo;
      let que = '';
      if (/^no/i.test(limpio_(o.CARNET_TIENE))) que = 'sin carnet';
      else { let v = resFecha_(o.CARNET_VENCE); if (!v) { const e = resFecha_(o.CARNET_EMISION); if (e) v = (Number(e.slice(0, 4)) + 3) + e.slice(4); }
        if (v && v < hoy) que = 'carnet vencido el ' + txt(v); else if (!v && /vencid/i.test(limpio_(o.OBSERVACIONES))) que = 'carnet vencido (sin fecha cargada)'; }
      if (!que) return;
      (G[k] = G[k] || { cod: cod, grupo: grupo, L: [] }).L.push(o.APELLIDO_Y_NOMBRE + ' (' + que + ')');
    });
    Object.keys(G).forEach(k => { const g = G[k];
      push({ regla: 'COC-01', cod: g.cod, sitio: 'Cocina', clave: 'REG|COC-01|' + k, desc: 'Cocina ' + g.cod + ' · ' + g.grupo + ': ' + g.L.length + ' persona(s) sin carnet de manipulador vigente. ' + g.L.join(' · ') + '.',
        ref: 'BASE COMÚN › COCINA_PERSONAS', origen: 'Regla automática', recurso: 'Gestión' }); });
  });

  // 4 · Cocinas (COC-02, 30/11/2026): puntos «No cumple» (valor 0) del último relevamiento de cocina cerrado o enviado de cada establecimiento.
  // HACCP es oportunidad de mejora, no hallazgo: no cuentan los ítems de una sección o referencia HACCP. Un hallazgo por establecimiento, con la lista.
  corre(['COC-02'], 'Cocinas (BPM «No cumple»)', () => {
    const items = cocItems_(true), porId = {}; items.forEach(i => porId[i.ID] = i);
    const ult = {}; cocDiagLeer_().forEach(o => { if (!/^(Cerrado|Enviado)$/.test(String(o.ESTADO))) return; const p = ult[o.CODIGO]; if (!p || String(o.FECHA) >= String(p.FECHA)) ult[o.CODIGO] = o; });
    const ids = Object.keys(ult).map(k => ult[k].ID_DIAG); if (!ids.length) return;
    const R = {}; pTabla_(pDC_().getSheetByName('RESPUESTAS'), DIAG_H_RESP.length).forEach(r => { if (ids.indexOf(r.v[0]) >= 0) (R[r.v[0]] = R[r.v[0]] || []).push({ sitio: r.v[2], item: r.v[3], resp: r.v[4], valor: r.v[5], obs: r.v[6] }); });
    Object.keys(ult).forEach(cod => {
      const d = ult[cod], resp = R[d.ID_DIAG] || [], L = [];
      resp.forEach(r => { const it = porId[r.item]; if (!it || /haccp/i.test(String(it.SECCION) + ' ' + String(it.REFERENCIA)) || !diagAplica_(it, resp, r.sitio, porId)) return;
        const v = pDiagValor_(it, r); if (v === 0) L.push((r.sitio ? r.sitio + ': ' : '') + String(it.ITEM).replace(/\s+/g, ' ').slice(0, 120)); });
      if (!L.length) return;
      push({ regla: 'COC-02', cod: cod, sitio: 'Cocina', clave: 'REG|COC-02|' + cod + '|' + d.ID_DIAG, desc: 'Cocina ' + cod + ': ' + L.length + ' punto(s) de Buenas Prácticas de Manufactura «No cumple» en el relevamiento del ' + txt(String(d.FECHA)) + '. ' + L.slice(0, 12).join(' · ') + (L.length > 12 ? ' · y ' + (L.length - 12) + ' más' : '') + '.',
        ref: 'DIAGNÓSTICO DE COCINAS › ' + d.ID_DIAG, origen: 'Regla automática', recurso: 'Gestión' });
    });
  });

  // 3 · Plagas (PLA-02, 30/11/2026): sector sin tratar. Visita de la app MIP con resultado «No se pudo acceder al sector» y sin una visita posterior
  // al mismo lugar y sector con otro resultado. Un hallazgo por lugar y sector. (Antes: «falta marcar en la visita qué hallazgo es crítico».)
  corre(['PLA-02'], 'Plagas (sector sin tratar)', () => {
    const ss = SpreadsheetApp.openById('1JFNEftNebLDw0hWRRw1H_Dy7IcJ8RuC8Dpuv9HWeebk'), E = ss.getSheetByName('establecimientos').getDataRange().getValues(), hE = E[0].map(String);
    const lugar = {}; E.slice(1).forEach(r => { lugar[String(r[hE.indexOf('id_establecimiento')]).trim()] = { cod: String(r[hE.indexOf('codigo_sistema')] || '').trim(), sitio: String(r[hE.indexOf('sitio_sistema')] || '').trim(), nombre: String(r[hE.indexOf('nombre')] || '').trim() }; });
    const V = ss.getSheetByName('visitas').getDataRange().getValues(), h = V[0].map(String), c = k => h.indexOf(k), ult = {};
    V.slice(1).forEach(r => { const id = String(r[c('id_establecimiento')]).trim(), sec = String(r[c('sector')] || '').trim() || 's/d', f = r[c('fecha')] instanceof Date ? Utilities.formatDate(r[c('fecha')], TZ, 'yyyy-MM-dd') : String(r[c('fecha')]).slice(0, 10);
      if (!id || !f) return; const k = id + '|' + sec; if (!ult[k] || f >= ult[k].f) ult[k] = { f: f, res: String(r[c('resultado')] || '').trim(), id: id, sec: sec, plaga: String(r[c('tipo_plaga')] || '').trim(), obs: String(r[c('observaciones')] || '').trim() }; });
    Object.keys(ult).forEach(k => { const u = ult[k]; if (!/no se pudo acceder/i.test(u.res)) return; const L = lugar[u.id] || { cod: '', sitio: '', nombre: u.id }; if (!L.cod) return;
      push({ regla: 'PLA-02', cod: L.cod, sitio: L.sitio || L.nombre, clave: 'REG|PLA-02|' + u.id + '|' + u.sec, desc: (L.nombre || u.id) + ' · ' + u.sec + ': no se pudo acceder al sector el ' + txt(u.f) + (u.plaga ? ' (' + u.plaga + ')' : '') + ' y no hubo otra visita después.' + (u.obs ? ' Observación: ' + u.obs.slice(0, 160) : ''),
        ref: 'MIP › visitas', origen: 'Regla automática', recurso: 'Gestión' }); });
  });

  // 9 · Capacitaciones (CAP-01, 30/11/2026): personal con capacitaciones obligatorias pendientes, vencido el plazo de la red.
  // Fuente: libro «CAPACITACIONES · Sistema HyS» › CUMPLIMIENTO_PERSONAS (OBLIGATORIAS y CUMPLIDAS de cada persona, HZT y HMH).
  // Antes del plazo no genera nada. Un hallazgo por establecimiento, con la cantidad de personas; se cierra solo cuando no queda ninguna.
  // PARAMETROS: plazo=2027-03-31 (meta de la red)
  corre(['CAP-01'], 'Capacitaciones (obligatorias)', () => {
    const p = Object.assign({ plazo: '2027-03-31' }, (RG['CAP-01'] || {}).p || {}); if (hoy <= String(p.plazo)) return;
    const libro = (typeof CG !== 'undefined' && CG.LIBRO) || '1Cg8884XTihxQYRc7CE1JPqngTquMpNr5uqQPot4uhGI';
    const sh = SpreadsheetApp.openById(libro).getSheetByName('CUMPLIMIENTO_PERSONAS'); if (!sh || sh.getLastRow() < 6) return;
    const v = sh.getRange(5, 1, sh.getLastRow() - 4, sh.getLastColumn()).getValues(), H = v[0].map(String), c = h => H.indexOf(h), G = {};
    v.slice(1).forEach(r => { const e = String(r[c('ESTABLECIMIENTO')] || '').trim(); if (!e || !String(r[c('DNI')]).trim()) return;
      const o = Number(r[c('OBLIGATORIAS')]) || 0, k = Number(r[c('CUMPLIDAS')]) || 0; if (!o) return;
      const g = G[e] = G[e] || { tot: 0, pend: 0, falta: 0 }; g.tot++; if (k < o) { g.pend++; g.falta += o - k; } });
    Object.keys(G).forEach(e => { const g = G[e]; if (!g.pend) return;
      push({ regla: 'CAP-01', cod: e, sitio: 'Capacitaciones', clave: 'REG|CAP-01|' + e, desc: e + ': ' + g.pend + ' de ' + g.tot + ' trabajadores no completaron sus capacitaciones obligatorias en el plazo de la red (' + txt(String(p.plazo)) + '); faltan ' + g.falta + ' capacitaciones en total. Detalle por persona: CAPACITACIONES › CUMPLIMIENTO_PERSONAS.',
        ref: 'CAPACITACIONES · Sistema HyS › CUMPLIMIENTO_PERSONAS', origen: 'Regla automática', recurso: 'Gestión' }); });
  });

  // 5 · Radiaciones (RAD-03): informe de dosimetría faltante. MKS informa por bimestre (ene–feb, mar–abr, …). Desde el primer período cargado de cada
  // establecimiento, un bimestre terminado hace más de «demora» días sin ninguna fila de DOSIS (no anulada) que lo cubra. Un hallazgo por establecimiento.
  // PARAMETROS: demora=60
  corre(['RAD-03'], 'Radiaciones (informes faltantes)', () => {
    const p = Object.assign({ demora: 60 }, (RG['RAD-03'] || {}).p || {}), cub = {}, primero = {};
    const mes = v => { const t = String(accIso_(v) || v || '').trim(); const m = /^(\d{4})-(\d{2})/.exec(t); return m ? m[1] + '-' + m[2] : ''; };
    const sig = m => { let a = Number(m.slice(0, 4)), b = Number(m.slice(5, 7)) + 1; if (b > 12) { b = 1; a++; } return a + '-' + ('0' + b).slice(-2); };
    radDosisLeer_().filter(d => d.ID && !/^anulad/i.test(d.ESTADO || '')).forEach(d => {
      const cod = d.ESTABLECIMIENTO, a = mes(d.PERIODO_DESDE), b = mes(d.PERIODO_HASTA) || a; if (!cod || !a) return;
      cub[cod] = cub[cod] || {}; let m = a, i = 0; while (m <= b && i++ < 24) { cub[cod][m] = 1; m = sig(m); }
      if (!primero[cod] || a < primero[cod]) primero[cod] = a; });
    const nom = ['ene–feb', 'mar–abr', 'may–jun', 'jul–ago', 'sep–oct', 'nov–dic'];
    Object.keys(cub).forEach(cod => {
      const falt = []; let y = Number(primero[cod].slice(0, 4)), b = Math.floor((Number(primero[cod].slice(5, 7)) - 1) / 2);
      for (let i = 0; i < 60; i++) {
        const m1 = y + '-' + ('0' + (b * 2 + 1)).slice(-2), m2 = y + '-' + ('0' + (b * 2 + 2)).slice(-2);
        const fin = Utilities.formatDate(new Date(y, b * 2 + 2, 0), TZ, 'yyyy-MM-dd'); if (dias(fin, hoy) < Number(p.demora)) break;
        if (!cub[cod][m1] && !cub[cod][m2]) falt.push(nom[b] + ' ' + y);
        if (++b > 5) { b = 0; y++; }
      }
      if (falt.length) push({ regla: 'RAD-03', cod: cod, sitio: '', clave: 'REG|RAD-03|' + cod, desc: 'Sin informe de dosimetría cargado para: ' + falt.join(', ') + '.', ref: 'Radiaciones › DOSIS', origen: 'Regla automática' });
    });
  });

  // 10 · Documentos (DOC-01): documento propio del establecimiento «Vigente» con la fecha de vencimiento (próxima revisión) pasada (BASE COMÚN › DOCUMENTOS_EST).
  corre(['DOC-01'], 'Documentos (revisión vencida)', () => {
    const sh = pBC_().getSheetByName('DOCUMENTOS_EST'); if (!sh) return;
    const H = ['ID', 'ESTABLECIMIENTO', 'TEMA', 'TIPO', 'CODIGO', 'TITULO', 'VERSION', 'FECHA_VIGENCIA', 'ARCHIVO', 'CARGO', 'CARGADO', 'ESTADO', 'OBSERVACIONES', 'FECHA_VENCIMIENTO'];
    gesLeer_(sh, H).forEach(o => { const v = resFecha_(o.FECHA_VENCIMIENTO); if (!/^vigente/i.test(limpio_(o.ESTADO)) || !v || v >= hoy) return;
      push({ regla: 'DOC-01', cod: limpio_(o.ESTABLECIMIENTO), sitio: '', clave: 'REG|DOC-01|' + o.ID, desc: (limpio_(o.CODIGO) || o.ID) + ' · ' + limpio_(o.TITULO) + ' (versión ' + (o.VERSION || 's/d') + '): revisión vencida el ' + txt(v) + '.',
        ref: o.ID, origen: 'Regla automática', recurso: 'Gestión' }); });
  });

  // ---------------------------------------------------------------- 29/11/2026 (noche) · Reglas con dato propio
  // RES-04, RES-05 e INC-04: columnas nuevas de BASE COMÚN › ESTABLECIMIENTOS (las crea prepararDatosReglas2911). «s/d» o vacío = no se sabe: no genera hallazgo.
  corre(['RES-04', 'RES-05', 'INC-04'], 'Establecimientos (inscripción, DDJJ y simulacro)', () => {
    const sh = pBC_().getSheetByName('ESTABLECIMIENTOS'), EH = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(String), col = c => EH.indexOf(c);
    const sd = v => { const t = limpio_(v); return !t || /^s\/d/i.test(t); }, hace = (f, m) => { const d = new Date(); d.setMonth(d.getMonth() - m); return f < Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); };
    const m5 = ((RG['RES-05'] || {}).p || {}).meses || 12, m4 = ((RG['INC-04'] || {}).p || {}).meses || 12;
    pTabla_(sh, EH.length).forEach(r => {
      const v = c => col(c) >= 0 ? r.v[col(c)] : '', cod = limpio_(r.v[0]); if (!cod || !/^activa/i.test(limpio_(v('ESTADO_EN_SISTEMA')))) return;
      const ins = v('RES_INSCRIPCION_GENERADOR'), insV = resFecha_(v('RES_INSCRIPCION_VENCE'));
      if (!sd(ins) && /^(no|en tr)/i.test(limpio_(ins))) push({ regla: 'RES-04', cod: cod, sitio: '', clave: 'REG|RES-04|' + cod, desc: cod + ': inscripción como generador de residuos patogénicos «' + limpio_(ins) + '».', ref: 'ESTABLECIMIENTOS › RES_INSCRIPCION_GENERADOR', origen: 'Regla automática' });
      else if (insV && insV < hoy) push({ regla: 'RES-04', cod: cod, sitio: '', clave: 'REG|RES-04|' + cod, desc: cod + ': inscripción como generador vencida el ' + txt(insV) + '.', ref: 'ESTABLECIMIENTOS › RES_INSCRIPCION_VENCE', origen: 'Regla automática' });
      const dj = v('RES_DDJJ_ULTIMA'), djF = resFecha_(dj);
      if (!sd(dj) && (/^no/i.test(limpio_(dj)) || (djF && hace(djF, m5)))) push({ regla: 'RES-05', cod: cod, sitio: '', clave: 'REG|RES-05|' + cod, desc: cod + ': ' + (djF ? 'última DDJJ de residuos peligrosos presentada el ' + txt(djF) + ' (más de ' + m5 + ' meses)' : 'DDJJ de residuos peligrosos no presentada') + '.', ref: 'ESTABLECIMIENTOS › RES_DDJJ_ULTIMA', origen: 'Regla automática' });
      const si = v('SIMULACRO_ULTIMO'), siF = resFecha_(si);
      if (!sd(si) && (/^no/i.test(limpio_(si)) || (siF && hace(siF, m4)))) push({ regla: 'INC-04', cod: cod, sitio: '', clave: 'REG|INC-04|' + cod, desc: cod + ': ' + (siF ? 'último simulacro de evacuación el ' + txt(siF) + ' (más de ' + m4 + ' meses)' : 'sin simulacro de evacuación registrado') + '.', ref: 'ESTABLECIMIENTOS › SIMULACRO_ULTIMO', origen: 'Regla automática' });
    });
  });

  // RAD-02 (habilitación), RAD-04 (dosímetro extraviado) y PER-03 (expuesto fuera de la NTE): libro de Radiaciones. Un hallazgo por establecimiento con la lista.
  corre(['RAD-02', 'RAD-04', 'PER-03'], 'Radiaciones (salas, extravíos y NTE)', () => {
    const G = {}, add = (id, cod, t) => { const k = id + '|' + cod; (G[k] = G[k] || { id: id, cod: cod, L: [] }).L.push(t); };
    radLeer_('SALAS_EQUIPOS', RAD.H_SAL).forEach(s => { const cod = limpio_(s.ESTABLECIMIENTO); if (!cod || /baja|fuera/i.test(limpio_(s.ESTADO))) return;
      const ve = resFecha_(s.HABILITACION_VENCE), eq = [s.SALA, s.TIPO_EQUIPO, s.MARCA].map(limpio_).filter(String).join(' · ') || s.ID;
      if (ve && ve < hoy) add('RAD-02', cod, eq + ' (habilitación vencida el ' + txt(ve) + ')');
      else if (!ve && !limpio_(s.HABILITACION_NRO)) add('RAD-02', cod, eq + ' (sin habilitación cargada)'); });
    radLeer_('PERSONAL_EXPUESTO', RAD.H_PER).forEach(p => { const cod = limpio_(p.ESTABLECIMIENTO); if (!cod) return; const n = limpio_(p.APELLIDO_Y_NOMBRE) || p.ID;
      if (p.ESTADO_DOSIMETRO === 'Extraviado') add('RAD-04', cod, n + (p.DOSIMETRO_NRO ? ' (dosímetro ' + p.DOSIMETRO_NRO + ')' : ''));
      if (p.ESTADO_DOSIMETRO === 'Activo' && /^no/i.test(limpio_(p.EN_NTE))) add('PER-03', cod, n); });
    const txtR = { 'RAD-02': 'equipo(s) de rayos X sin habilitación vigente', 'RAD-04': 'dosímetro(s) extraviado(s) sin reponer', 'PER-03': 'persona(s) con dosímetro activo que no figuran en la NTE' };
    Object.keys(G).forEach(k => { const g = G[k];
      push({ regla: g.id, cod: g.cod, sitio: '', clave: 'REG|' + g.id + '|' + g.cod, desc: g.cod + ': ' + g.L.length + ' ' + txtR[g.id] + '. ' + g.L.join(' · ') + '.', ref: 'Libro de Radiaciones', origen: 'Regla automática' }); });
  });
  return out;
}

// Prefijos de clave de cada regla (para cerrar lo que ya no aparece)
const GREG_PREFIJOS = { 'AGU-01': ['AGUA|'], 'PLA-01': ['PLAGAS|', 'MIPYV|'] };
const gregPrefijos_ = id => GREG_PREFIJOS[id] || ['REG|' + id + '|'];

// Escribe en GES_REGLAS la última revisión y cuántos detectó cada regla
function gregAnotar_(RGL, cuenta, ok) {
  try {
    const sh = gregHoja_(), ahora = gesAhora_(), c1 = GREG.H.indexOf('ULTIMA_REVISION') + 1;
    RGL.forEach(r => { if (!ok[r.ID]) return; sh.getRange(r.fila, c1, 1, 2).setValues([[ahora, cuenta[r.ID] || 0]]); });
  } catch (e) {}
}

// Para el portal: la tabla de reglas con cuántos hallazgos abiertos tiene cada una
function gregDatos_() {
  const RG = gregLeer_(), H = gesLeer_(gesHal_(), GES.H_HAL), A = gesLeer_(gesAcc_(), GES.H_ACC), ab = {};
  const abiertaA = {}; A.forEach(a => { if (GES.ABIERTOS.indexOf(a.ESTADO) >= 0 || a.ESTADO === 'Pendiente de recursos') abiertaA[a.HALLAZGO] = 1; });
  H.forEach(h => { const id = Object.keys(RG.R).find(k => gregPrefijos_(k).some(p => String(h.CLAVE).indexOf(p) === 0)); if (!id) return;
    const o = ab[id] = ab[id] || { abiertos: 0, sugeridos: 0 }; if (h.ESTADO === 'Sugerido') o.sugeridos++; else if (abiertaA[h.ID]) o.abiertos++; });
  return { ok: true, reglas: RG.lista.map(r => { delete r.p; return Object.assign(r, ab[r.ID] || { abiertos: 0, sugeridos: 0 }); }), listas: { modulos: GES.MODULOS, entra: GREG.ENTRA, prioridades: GES.PRIORIDADES } };
}

// 29/11/2026 · Una sola vez desde el editor: activa RES-07, COC-01, RAD-03 y DOC-01 (programadas) y marca RES-06 y RES-08 como «No se usa»
// (decisión de Belén). Escribe solo las columnas que cambian y deja el cambio en HISTORIAL. Se puede volver a correr: no repite.
function activarReglas2911() {
  return conLock_(() => {
    const sh = gregHoja_(), L = gesLeer_(sh, GREG.H), hoy = gesHoy_(), cam = [], S = {}; gregSemilla_().forEach(r => S[r[0]] = r);
    const pon = { 'RES-07': { ACTIVA: 'Sí', MOTOR: 'Programada', COMO_SE_DETECTA: S['RES-07'][3], ACCION: S['RES-07'][8], PARAMETROS: S['RES-07'][10] },
      'COC-01': { ACTIVA: 'Sí', MOTOR: 'Programada', REGLA: S['COC-01'][2], COMO_SE_DETECTA: S['COC-01'][3], ACCION: S['COC-01'][8] },
      'RAD-03': { ACTIVA: 'Sí', MOTOR: 'Programada', REGLA: S['RAD-03'][2], COMO_SE_DETECTA: S['RAD-03'][3], PARAMETROS: 'demora=60' },
      'DOC-01': { ACTIVA: 'Sí', MOTOR: 'Programada', COMO_SE_DETECTA: S['DOC-01'][3] },
      'RES-06': { ACTIVA: 'No', MOTOR: 'No se usa', COMO_SE_DETECTA: S['RES-06'][3] },
      'RES-08': { ACTIVA: 'No', MOTOR: 'No se usa', COMO_SE_DETECTA: S['RES-08'][3] } };
    L.forEach(o => { const d = pon[o.ID]; if (!d) return; let c = 0;
      Object.keys(d).forEach(k => { if (String(o[k]) !== String(d[k])) { cam.push([new Date(), GREG.HOJA, o.ID, k, o[k], d[k], 'Claude · reorganización 29/11/2026']); o[k] = d[k]; c++; } });
      if (c) { o.ACTUALIZADO = hoy; delete o.p; gesEscribir_(sh, GREG.H, o.fila, o); } });
    if (cam.length) pHistorial_(pBC_(), cam);
    const t = 'Reglas actualizadas: ' + cam.length + ' cambio(s).'; Logger.log(t); return t;
  }) + ' · ' + prepararDatosReglas2911();   // 29/11 (noche): también prepara las columnas nuevas y prueba las reglas
}

// 29/11/2026 (noche) · Una sola vez desde el editor: crea en BASE COMÚN › ESTABLECIMIENTOS las columnas RES_INSCRIPCION_GENERADOR, RES_INSCRIPCION_VENCE,
// RES_DDJJ_ULTIMA y SIMULACRO_ULTIMO (con nota) y pone «s/d (revisar)» en los establecimientos activos; activa RES-04, RES-05, INC-04, RAD-02, RAD-04 y PER-03
// con los textos de la semilla (HISTORIAL) y al final corre probarReglas. Se puede volver a correr: no repite ni pisa lo cargado.
function prepararDatosReglas2911() {
  const r1 = conLock_(() => {
    const sh = pBC_().getSheetByName('ESTABLECIMIENTOS'); let EH = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
    const nuevas = [['RES_INSCRIPCION_GENERADOR', 'Inscripción en el Registro Provincial de Generadores de residuos patogénicos (Ley XI N.º 35, art. 126): número, «En trámite» o «No». s/d (revisar) si no se sabe. Regla RES-04.'],
      ['RES_INSCRIPCION_VENCE', 'Vencimiento de la inscripción como generador (dd/mm/aaaa), si tiene. Regla RES-04.'],
      ['RES_DDJJ_ULTIMA', 'Fecha de la última DDJJ anual de residuos peligrosos presentada (dd/mm/aaaa) o «No». Regla RES-05 (aviso a los 12 meses).'],
      ['SIMULACRO_ULTIMO', 'Fecha del último simulacro de evacuación (dd/mm/aaaa) o «No». Regla INC-04 (aviso a los 12 meses).']];
    const cam = [];
    nuevas.forEach(([h, nota]) => { if (EH.indexOf(h) >= 0) return; const c = sh.getLastColumn() + 1; if (sh.getMaxColumns() < c) sh.insertColumnsAfter(sh.getMaxColumns(), 1);
      sh.getRange(5, c).setValue(h).setNote(nota).setFontWeight('bold'); EH.push(h); cam.push([new Date(), 'ESTABLECIMIENTOS', '(columna)', h, '', 'nueva', 'Claude · reorganización 29/11/2026']); });
    const filas = pTabla_(sh, EH.length);
    filas.forEach(r => { if (!/^activa/i.test(limpio_(r.v[EH.indexOf('ESTADO_EN_SISTEMA')]))) return;
      nuevas.forEach(([h]) => { const j = EH.indexOf(h); if (limpio_(r.v[j])) return; sh.getRange(r.fila, j + 1).setValue('s/d (revisar)'); cam.push([new Date(), 'ESTABLECIMIENTOS', limpio_(r.v[0]), h, '', 's/d (revisar)', 'Claude · reorganización 29/11/2026']); }); });
    // Reglas
    const gs = gregHoja_(), L = gesLeer_(gs, GREG.H), hoy = gesHoy_(), S = {}; gregSemilla_().forEach(x => S[x[0]] = x);
    ['RES-04', 'RES-05', 'INC-04', 'RAD-02', 'RAD-04', 'PER-03'].forEach(id => { const o = L.find(x => x.ID === id); if (!o) return; let c = 0;
      const d = { ACTIVA: 'Sí', MOTOR: 'Programada', COMO_SE_DETECTA: S[id][3], ACCION: S[id][8], PARAMETROS: S[id][10] };
      Object.keys(d).forEach(k => { if (String(o[k]) !== String(d[k])) { cam.push([new Date(), GREG.HOJA, id, k, o[k], d[k], 'Claude · reorganización 29/11/2026']); o[k] = d[k]; c++; } });
      if (c) { o.ACTUALIZADO = hoy; delete o.p; gesEscribir_(gs, GREG.H, o.fila, o); } });
    if (cam.length) pHistorial_(pBC_(), cam);
    const t = 'Preparado: ' + cam.length + ' cambio(s).'; Logger.log(t); return t;
  });
  probarReglas(); return r1;
}

// Prueba desde el editor: qué detectaría cada regla, sin escribir nada en el plan
function probarReglas() {
  const RG = gregLeer_().R, D = gregDetectar_(RG, false), c = {};
  D.det.forEach(d => c[d.regla] = (c[d.regla] || 0) + 1);
  Logger.log(JSON.stringify(c) + (D.errores.length ? ' · errores: ' + D.errores.join(' · ') : ''));
  D.det.slice(0, 40).forEach(d => Logger.log(d.regla + ' · ' + d.cod + ' · ' + d.desc));
}

// 08/11/2026 · Corrección única: las acciones que entraron como «Agua NO APTA en el punto Muestreo de agua» eran avisos de pedir muestreo.
// Pasan a «No se realiza» con el motivo y su hallazgo a «Descartado» (no se borra nada; queda en HISTORIAL). Se corre una vez desde el editor.
function limpiarAvisosAgua0811() {
  return conLock_(() => {
    const ahora = gesAhora_(), hoy = gesHoy_(), motivo = 'Aviso de pedir muestreo, no un análisis NO APTA (corrección de la regla AGU-01, 08/11/2026)';
    const es = c => /^AGUA\|[^|]+\|Muestreo de agua\|/.test(String(c || ''));
    const as = gesAcc_(), AL = gesLeer_(as, GES.H_ACC), hs = gesHal_(), HL = gesLeer_(hs, GES.H_HAL); let na = 0, nh = 0;
    AL.forEach(a => { if (!es(a.CLAVE) || GES.ABIERTOS.concat(['Hecha']).indexOf(a.ESTADO) < 0) return;
      a.HISTORIAL = (a.HISTORIAL ? a.HISTORIAL + '\n' : '') + ahora + ' · ' + a.ESTADO + ' → No se realiza · ' + motivo;
      a.ESTADO = 'No se realiza'; a.MOTIVO = motivo; a.SEGUIMIENTO = hoy; a.ACTUALIZADO = ahora; gesEscribir_(as, GES.H_ACC, a.fila, a); na++; });
    HL.forEach(h => { if (!es(h.CLAVE) || h.ESTADO === 'Descartado') return;
      h.ESTADO = 'Descartado'; h.MOTIVO = motivo; h.ACTUALIZADO = ahora; gesEscribir_(hs, GES.H_HAL, h.fila, h); nh++; });
    Logger.log('Acciones corregidas: ' + na + ' · hallazgos descartados: ' + nh);
    return { ok: true, acciones: na, hallazgos: nh };
  });
}
