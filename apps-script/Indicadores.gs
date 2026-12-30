/**
 * SISTEMA HyS · INDICADORES DE GESTIÓN (fase 2 de la reorganización, 29/11/2026)
 * Una vez por día (de madrugada) calcula los indicadores de cada eje por establecimiento activo y los deja en
 * BASE COMÚN › INDICADORES (una fila por día, establecimiento e indicador; el día se reemplaza si se vuelve a calcular).
 * La hoja es la fuente del tablero de gestión (Data Studio) y, más adelante, del tablero del portal.
 * Reglas: si un indicador no tiene datos, VALOR = «s/d» y SEMAFORO = «Sin datos» (no se inventa). Cada indicador se calcula aparte:
 * si uno falla, los demás siguen y el error queda en DETALLE. No envía correos. No escribe en ninguna otra hoja.
 * Instalación: ejecutar una vez instalarIndicadores (tarea diaria a las 2 h). Prueba: calcularIndicadores.
 * Metas aprobadas por Belén el 29/11/2026 para Cocinas, Radiaciones e Infraestructura; las demás son propuesta (a validar).
 */
// Ejecutar una vez: tarea diaria a las 2 h (borra la anterior si existía)
function instalarIndicadores() { soloInterno_(arguments);
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'calcularIndicadores').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('calcularIndicadores').timeBased().everyDays(1).atHour(2).create();
  const t = 'Listo: los indicadores se calculan todos los días a las 2 h. ' + calcularIndicadores_(); Logger.log(t); return t;
}

const IND = {
  HOJA: 'INDICADORES',
  H: ['FECHA', 'ESTABLECIMIENTO', 'EJE', 'CODIGO', 'INDICADOR', 'VALOR', 'UNIDAD', 'NUMERADOR', 'DENOMINADOR', 'META', 'SEMAFORO', 'DETALLE', 'FUENTE', 'CALCULADO'],
  EJES: ['1 · Residuos', '2 · Agua', '3 · Plagas', '4 · Cocinas', '5 · Radiaciones', '6 · Infraestructura', '7 · Incendio', '8 · Siniestros', '9 · Capacitaciones', '10 · Documentos', '11 · Plan de acción']
};

function indHoja_() {
  const bc = pBC_(); let sh = bc.getSheetByName(IND.HOJA);
  if (!sh) {
    sh = bc.insertSheet(IND.HOJA);
    encabezar_(sh, 'Indicadores de gestión (uno por día, establecimiento e indicador)', 'Los calcula el sistema todas las madrugadas (Indicadores.gs). No editar a mano: se reemplaza el día. VALOR en %, cantidad o días según UNIDAD. SEMAFORO: Bien, A mirar, Mal o Sin datos. Fuente del tablero de gestión (Data Studio).', IND.H);
  }
  return sh;
}

// Semáforo: «pct» (meta 100: 95 o más Bien, 80 o más A mirar), «cero» (0 Bien, si no Mal), «cero_suave» (0 Bien, 1 o 2 A mirar, más Mal)
function indSemaforo_(tipo, v) {
  if (v === 's/d' || v === '' || v == null) return 'Sin datos';
  if (tipo === 'pct') return v >= 95 ? 'Bien' : v >= 80 ? 'A mirar' : 'Mal';
  if (tipo === 'cero') return v === 0 ? 'Bien' : 'Mal';
  if (tipo === 'cero_suave') return v === 0 ? 'Bien' : v <= 2 ? 'A mirar' : 'Mal';
  return 'Sin datos';
}

function calcularIndicadores() { soloInterno_(arguments); return calcularIndicadores_.apply(null, arguments); }
function calcularIndicadores_() {
  const t0 = Date.now(), hoy = gesHoy_(), ahora = gesAhora_(), filas = [], errores = [];
  const activos = []; pEstablecimientos_().filas.forEach(f => { if (/^activa/i.test(limpio_(f.v[14]))) activos.push(limpio_(f.v[0])); });
  const dias = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
  // Pone una fila por establecimiento. por = { cod: [numerador, denominador, detalle] } para «pct»; { cod: [valor, detalle] } para cantidades.
  const pct = (eje, cod, nombre, por, meta, fuente) => activos.forEach(e => { const x = por[e] || [0, 0, ''];
    const v = x[1] ? Math.round(1000 * x[0] / x[1]) / 10 : 's/d';
    filas.push({ FECHA: hoy, ESTABLECIMIENTO: e, EJE: eje, CODIGO: cod, INDICADOR: nombre, VALOR: v, UNIDAD: '%', NUMERADOR: x[1] ? x[0] : '', DENOMINADOR: x[1] || '', META: meta, SEMAFORO: indSemaforo_('pct', v), DETALLE: x[2] || '', FUENTE: fuente, CALCULADO: ahora }); });
  const cant = (eje, cod, nombre, por, tipo, unidad, fuente, sinDatos) => activos.forEach(e => { const x = por[e];
    const v = x ? x[0] : (sinDatos ? 's/d' : 0);
    filas.push({ FECHA: hoy, ESTABLECIMIENTO: e, EJE: eje, CODIGO: cod, INDICADOR: nombre, VALOR: v, UNIDAD: unidad, NUMERADOR: '', DENOMINADOR: '', META: tipo === 'sin_meta' ? '' : 0, SEMAFORO: tipo === 'sin_meta' ? (v === 's/d' ? 'Sin datos' : '') : indSemaforo_(tipo, v), DETALLE: x ? x[1] || '' : '', FUENTE: fuente, CALCULADO: ahora }); });
  const sd = (eje, cod, nombre, unidad, motivo) => activos.forEach(e => filas.push({ FECHA: hoy, ESTABLECIMIENTO: e, EJE: eje, CODIGO: cod, INDICADOR: nombre, VALOR: 's/d', UNIDAD: unidad, NUMERADOR: '', DENOMINADOR: '', META: unidad === '%' ? 100 : '', SEMAFORO: 'Sin datos', DETALLE: motivo, FUENTE: '', CALCULADO: ahora }));
  const intento = (nombre, fn) => { try { fn(); } catch (err) { errores.push(nombre + ': ' + err.message); } };
  const suma = (o, k, ok, det) => { const x = o[k] = o[k] || [0, 0, []]; x[1]++; if (ok) x[0]++; else if (det && x[2].length < 12) x[2].push(det); };
  const fin = o => { Object.keys(o).forEach(k => { if (Array.isArray(o[k][2])) o[k][2] = o[k][2].length ? 'Fuera de meta: ' + o[k][2].join(' · ') : ''; }); return o; };

  // 1 · Residuos: sitios con un manifiesto dentro de su frecuencia de retiro (+ 7 días); s/d de frecuencia = 14 días
  intento('Residuos', () => {
    const porNombre = {}; pEstablecimientos_().filas.forEach(f => { const c = limpio_(f.v[0]); if (c) { porNombre[sinTildes_(f.v[1])] = c; porNombre[sinTildes_(c)] = c; } });
    const iv = fr => { const t = sinTildes_(fr); return !t || /^s\/d/.test(t) ? null : /diari/.test(t) ? (/sab/.test(t) ? 2 : 3) : /3 dias/.test(t) ? 3 : /2 dias/.test(t) ? 4 : /seman/.test(t) ? 7 : /quinc/.test(t) ? 15 : /mensu/.test(t) ? 30 : null; };
    const ult = {}, gm = SpreadsheetApp.openById(CFG.GENERAL).getSheetByName('MANIFIESTOS'), n = gm.getLastRow() - 5;
    if (n > 0) gm.getRange(6, 1, n, 4).getValues().forEach(r => { const c = porNombre[sinTildes_(r[0])]; if (!c) return; const f = resFecha_(r[3]); if (!f || f > hoy) return; const k = c + '|' + sinTildes_(r[1]); if (!ult[k] || f > ult[k]) ult[k] = f; });
    const o = {};
    pTabla_(pBC_().getSheetByName('SITIOS'), 11).forEach(r => { const v = r.v, c = limpio_(v[0]); if (activos.indexOf(c) < 0 || /^baja/i.test(limpio_(v[10]))) return;
      const s = limpio_(v[1]), u = ult[c + '|' + sinTildes_(s)], i = iv(v[6]), lim = i == null ? 14 : i + 7;
      if (!u) return;   // sitio sin ningún manifiesto cargado: no se mide (puede no generar; los CAPS sin manifiestos los avisa la regla RES-07)
      suma(o, c, dias(u, hoy) <= lim, s + ' (' + dias(u, hoy) + ' días)'); });
    pct(IND.EJES[0], 'RES-I1', 'Sitios con manifiesto dentro de su frecuencia de retiro', fin(o), 100, 'Libro general › MANIFIESTOS; BASE COMÚN › SITIOS');
  });

  // 2 · Agua: lugares con análisis vigente, tanques con limpieza vigente, puntos con último resultado NO APTA
  intento('Agua', () => {
    const p = {}, t = {}, na = {};
    // 24/12/2026: los análisis salen del libro de agua (AguaLab.gs), un renglón por hospital, dependencia o CAPS
    aguaLabLugares_().forEach(x => { const e = aguaLabEstado_(x, hoy), v = aguaLabIso_(x.parcial);
      suma(p, x.cod, e !== 'esperando' && !!v && v >= hoy, x.lugar + (e === 'esperando' ? ' (esperando el resultado)' : !v ? ' (sin análisis)' : ''));
      if (x.noAptas > 0) { const y = na[x.cod] = na[x.cod] || [0, '']; y[0]++; y[1] = (y[1] ? y[1] + ' · ' : '') + x.lugar + ' (' + (aguaLabNoAptas_(x) || 's/d') + ')'; } });
    miLeer_('RESERVORIOS').filter(regVivo_).filter(x => !/fuera/i.test(x.ESTADO) && !/riego/i.test(x.USO)).forEach(x => { const c = limpio_(x.ESTABLECIMIENTO);
      const pr = x.PROXIMA_LIMPIEZA || (x.ULTIMA_LIMPIEZA ? miSumarMeses_(x.ULTIMA_LIMPIEZA, x.FRECUENCIA_LIMPIEZA_MESES || 12) : '');
      suma(t, c, !!pr && pr >= hoy, x.CODIGO_TANQUE); });
    pct(IND.EJES[1], 'AGU-I1', 'Lugares con análisis bacteriológico vigente', fin(p), 100, 'Agua · Tablero de análisis de laboratorio');
    pct(IND.EJES[1], 'AGU-I2', 'Tanques y cisternas con limpieza vigente', fin(t), 100, 'BASE COMÚN › RESERVORIOS');
    cant(IND.EJES[1], 'AGU-I3', 'Lugares con el último muestreo NO APTA', na, 'cero', 'lugares', 'Agua · Tablero de análisis de laboratorio');
  });

  // 3 · Plagas: hallazgos abiertos de revisión atrasada (regla PLA-01 en el Plan de acción)
  intento('Plagas', () => {
    const o = {}; gesLeer_(gesHal_(), GES.H_HAL).forEach(h => { if (!/^(PLAGAS|MIPYV)\|/.test(String(h.CLAVE)) || /Descartado|Cerrado/.test(h.ESTADO)) return; const c = limpio_(h.ESTABLECIMIENTO); (o[c] = o[c] || [0, ''])[0]++; });
    cant(IND.EJES[2], 'PLA-I1', 'Casos de plagas con la revisión atrasada', o, 'cero_suave', 'casos', 'GES_HALLAZGOS (regla PLA-01)');
  });

  // 4 · Cocinas: personal de cocina con carnet de manipulador vigente (aprobado 29/11)
  intento('Cocinas', () => {
    const sh = pBC_().getSheetByName('COCINA_PERSONAS'), o = {};
    if (sh) gesLeer_(sh, ['ID', 'ESTABLECIMIENTO', 'ORIGEN', 'DNI', 'APELLIDO_Y_NOMBRE', 'EMPRESA', 'FUNCION_COCINA', 'CARNET_TIENE', 'CARNET_EMISOR', 'CARNET_EMISION', 'CARNET_VENCE', 'CARNET_FOTO', 'LIBRETA_TIENE', 'LIBRETA_EMISOR', 'LIBRETA_EMISION', 'LIBRETA_VENCE', 'LIBRETA_FOTO', 'CAPACITACION_BPM', 'ACTIVO', 'OBSERVACIONES']).forEach(x => {
      if (/^no/i.test(limpio_(x.ACTIVO)) || !limpio_(x.APELLIDO_Y_NOMBRE)) return;
      let v = resFecha_(x.CARNET_VENCE); if (!v) { const e = resFecha_(x.CARNET_EMISION); if (e) v = (Number(e.slice(0, 4)) + 3) + e.slice(4); }
      const ok = !/^no/i.test(limpio_(x.CARNET_TIENE)) && !!v && v >= hoy;
      suma(o, limpio_(x.ESTABLECIMIENTO), ok, x.APELLIDO_Y_NOMBRE); });
    pct(IND.EJES[3], 'COC-I1', 'Personal de cocina con carnet de manipulador vigente', fin(o), 100, 'BASE COMÚN › COCINA_PERSONAS');
    sd(IND.EJES[3], 'COC-I2', 'Relevamiento de BPM o HACCP hecho', '%', 'Todavía no hay planilla de relevamiento de cocina.');
  });

  // 5 · Radiaciones (aprobado 29/11): personal expuesto con dosímetro activo, salas con habilitación vigente, dosis anormales sin resolver
  intento('Radiaciones', () => {
    const p = {}, s = {}, d = {};
    radLeer_('PERSONAL_EXPUESTO', RAD.H_PER).forEach(x => { const c = limpio_(x.ESTABLECIMIENTO); if (!c || /^Baja/.test(x.ESTADO_DOSIMETRO || '')) return; suma(p, c, x.ESTADO_DOSIMETRO === 'Activo', limpio_(x.APELLIDO_Y_NOMBRE) + ' (' + (x.ESTADO_DOSIMETRO || 's/d') + ')'); });
    radLeer_('SALAS_EQUIPOS', RAD.H_SAL).forEach(x => { const c = limpio_(x.ESTABLECIMIENTO); if (!c || /baja|fuera/i.test(limpio_(x.ESTADO))) return; const v = resFecha_(x.HABILITACION_VENCE); suma(s, c, !!v && v >= hoy, [x.SALA, x.TIPO_EQUIPO].map(limpio_).filter(String).join(' · ')); });
    radDosisLeer_().filter(x => x.ID && !/^anulad/i.test(x.ESTADO || '') && radDosisAnormal_(x)).forEach(x => { const y = d[x.ESTABLECIMIENTO] = d[x.ESTABLECIMIENTO] || [0, '']; y[0]++; y[1] = (y[1] ? y[1] + ' · ' : '') + (x.APELLIDO_Y_NOMBRE || x.ID); });
    pct(IND.EJES[4], 'RAD-I1', 'Personal expuesto con dosímetro activo', fin(p), 100, 'Radiaciones › PERSONAL_EXPUESTO');
    pct(IND.EJES[4], 'RAD-I2', 'Salas y equipos de rayos X con habilitación vigente', fin(s), 100, 'Radiaciones › SALAS_EQUIPOS');
    cant(IND.EJES[4], 'RAD-I3', 'Dosis anormales sin resolver', d, 'cero', 'casos', 'Radiaciones › DOSIS');
  });

  // 6 · Infraestructura (aprobado 29/11): puesta a tierra vigente, hallazgos críticos abiertos. RGRL hecho: s/d hasta que haya datos.
  intento('Infraestructura', () => {
    const t = {}, h = {};
    rgrlMedVigentes_().filter(m => /tierra/i.test(m.tipo || '')).forEach(m => suma(t, m.cod, m.estado !== 'vencida', m.lugar));
    const A = gesLeer_(gesAcc_(), GES.H_ACC);
    A.forEach(a => { if (gesModNum_(a.MODULO) !== 6) return; if (GES.ABIERTOS.indexOf(a.ESTADO) < 0) return; if (!(Number(a.PLAZO_DIAS) > 0 && Number(a.PLAZO_DIAS) <= 30)) return;   // «Actuar ya» = plazo de 30 días o menos
      const c = limpio_(a.ESTABLECIMIENTO), y = h[c] = h[c] || [0, '']; y[0]++; y[1] = (y[1] ? y[1] + ' · ' : '') + a.ID; });
    pct(IND.EJES[5], 'INF-I1', 'Puesta a tierra con medición vigente', fin(t), 100, 'Mediciones (Rgrl.gs)');
    sd(IND.EJES[5], 'INF-I2', 'RGRL hecho', '%', 'Falta cargar el RGRL de cada establecimiento.');
    cant(IND.EJES[5], 'INF-I3', 'Acciones críticas abiertas («Actuar ya»)', h, 'cero_suave', 'acciones', 'GES_ACCIONES');
  });

  // 7 · Incendio: extintores con el control mensual al día; extintores con carga y prueba hidráulica vigentes
  intento('Incendio', () => {
    const c1 = {}, c2 = {};
    incLeer_('EXTINTORES', INC.H_EXT).filter(e => e.ID && !/baja/i.test(e.ESTADO || '')).forEach(e => { const E = incEstadoExt_(e, hoy); if (E.equipo !== 'Extintor') return;
      const c = limpio_(e.ESTABLECIMIENTO), n = (e.NRO_PUESTO || e.NRO_EXTINTOR || e.ID) + (e.SITIO ? ' ' + e.SITIO : '');
      suma(c1, c, E.control === 'aldia', n);
      if (E.carga !== 'sd' || E.prueba !== 'sd') suma(c2, c, E.carga !== 'vencida' && E.prueba !== 'vencida' && E.carga !== 'sd', n); });
    pct(IND.EJES[6], 'INC-I1', 'Extintores con el control mensual al día', fin(c1), 100, 'Incendio › EXTINTORES y CONTROLES');
    pct(IND.EJES[6], 'INC-I2', 'Extintores con carga y prueba hidráulica vigentes', fin(c2), 100, 'Incendio › EXTINTORES');
  });

  // 8 · Siniestros: en los últimos 30 días, días de baja en los últimos 30 días, investigación cerrada (desde el 01/09/2026)
  intento('Siniestros', () => {
    const ss = accLibro_(); if (!ss) throw new Error('sin libro de siniestros');
    const cerr = {}, shI = ss.getSheetByName(INV.HOJA); (shI ? accLeer_(shI) : []).forEach(r => { if (r.ESTADO === 'Cerrada') cerr[r.ID_SINIESTRO] = 1; });
    const n30 = {}, b30 = {}, inv = {}, desde30 = gesSuma_(hoy, -30);
    accLeer_(accHoja_(ss)).forEach(s => { const f = accIso_(s.FECHA_ACCIDENTE), c = limpio_(s.ESTABLECIMIENTO); if (!f || f > hoy || s.ESTADO_HYS === 'Anulado' || /anulad|rechaz|inculpable/i.test(String(s.ESTADO || ''))) return;
      if (f >= desde30) { (n30[c] = n30[c] || [0, ''])[0]++; (b30[c] = b30[c] || [0, ''])[0] += Number(s.DIAS_BAJA) || 0; }
      if (f >= '2026-09-01' && dias(f, hoy) >= 30) suma(inv, c, !!cerr[s.ID], s.NRO_SINIESTRO || s.ID); });
    cant(IND.EJES[7], 'SIN-I1', 'Siniestros en los últimos 30 días', n30, 'sin_meta', 'siniestros', 'Libro de siniestros');
    cant(IND.EJES[7], 'SIN-I2', 'Días de baja de los siniestros de los últimos 30 días', b30, 'sin_meta', 'días', 'Libro de siniestros');
    pct(IND.EJES[7], 'SIN-I3', 'Siniestros con investigación cerrada (más de 30 días, desde el 01/09/2026)', fin(inv), 100, 'Libro de siniestros › INVESTIGACIONES');
  });

  // 9 · Capacitaciones (30/11/2026): libro «CAPACITACIONES · Sistema HyS» › CUMPLIMIENTO_PERSONAS (lo recalcula el sistema de capacitaciones;
  // obligatorias de cada persona según su servicio y función, HZT y HMH). Lo que no está en esa hoja (HSST) queda s/d.
  intento('Capacitaciones', () => {
    const libro = (typeof CG !== 'undefined' && CG.LIBRO) || '1Cg8884XTihxQYRc7CE1JPqngTquMpNr5uqQPot4uhGI';
    const sh = SpreadsheetApp.openById(libro).getSheetByName('CUMPLIMIENTO_PERSONAS');
    const pers = {}, obl = {};
    if (sh && sh.getLastRow() > 5) {
      const v = sh.getRange(5, 1, sh.getLastRow() - 4, sh.getLastColumn()).getValues(), H = v[0].map(String), c = h => H.indexOf(h);
      v.slice(1).forEach(r => { const e = limpio_(r[c('ESTABLECIMIENTO')]); if (!e || !String(r[c('DNI')]).trim()) return;
        const o = Number(r[c('OBLIGATORIAS')]) || 0, k = Number(r[c('CUMPLIDAS')]) || 0; if (!o) return;
        const p = pers[e] = pers[e] || [0, 0, '']; p[1]++; if (k >= o) p[0]++;
        const q = obl[e] = obl[e] || [0, 0, '']; q[0] += Math.min(k, o); q[1] += o; });
      Object.keys(pers).forEach(e => { pers[e][2] = pers[e][0] + ' de ' + pers[e][1] + ' personas con todas sus capacitaciones obligatorias al día (meta de la red: 31/03/2027).'; });
      Object.keys(obl).forEach(e => { obl[e][2] = obl[e][0] + ' de ' + obl[e][1] + ' capacitaciones obligatorias cumplidas (suma de todas las personas).'; });
    }
    pct(IND.EJES[8], 'CAP-I1', 'Trabajadores con todas sus capacitaciones obligatorias al día', pers, 100, 'CAPACITACIONES · Sistema HyS › CUMPLIMIENTO_PERSONAS');
    pct(IND.EJES[8], 'CAP-I2', 'Capacitaciones obligatorias cumplidas', obl, 100, 'CAPACITACIONES · Sistema HyS › CUMPLIMIENTO_PERSONAS');
  });

  // 10 · Documentos: documentos propios vigentes con la revisión al día
  intento('Documentos', () => {
    const sh = pBC_().getSheetByName('DOCUMENTOS_EST'), o = {};
    if (sh) gesLeer_(sh, ['ID', 'ESTABLECIMIENTO', 'TEMA', 'TIPO', 'CODIGO', 'TITULO', 'VERSION', 'FECHA_VIGENCIA', 'ARCHIVO', 'CARGO', 'CARGADO', 'ESTADO', 'OBSERVACIONES', 'FECHA_VENCIMIENTO']).forEach(x => {
      if (!/^vigente/i.test(limpio_(x.ESTADO))) return; const v = resFecha_(x.FECHA_VENCIMIENTO); suma(o, limpio_(x.ESTABLECIMIENTO), !v || v >= hoy, limpio_(x.CODIGO) || x.ID); });
    pct(IND.EJES[9], 'DOC-I1', 'Documentos propios con la revisión al día', fin(o), 100, 'BASE COMÚN › DOCUMENTOS_EST');
  });

  // 11 · Plan de acción: acciones abiertas en plazo; acciones abiertas
  intento('Plan de acción', () => {
    const o = {}, ab = {};
    gesLeer_(gesAcc_(), GES.H_ACC).forEach(a => { if (GES.ABIERTOS.indexOf(a.ESTADO) < 0) return; const c = limpio_(a.ESTABLECIMIENTO), l = resFecha_(a.FECHA_LIMITE);
      suma(o, c, !l || l >= hoy, a.ID); (ab[c] = ab[c] || [0, ''])[0]++; });
    pct(IND.EJES[10], 'GES-I1', 'Acciones abiertas dentro del plazo', fin(o), 100, 'GES_ACCIONES');
    cant(IND.EJES[10], 'GES-I2', 'Acciones abiertas', ab, 'sin_meta', 'acciones', 'GES_ACCIONES');
  });

  // Escribir: se reemplazan las filas de hoy
  return conLock_(() => {
    const sh = indHoja_(), n = sh.getLastRow() - 5;
    if (n > 0) { const f = sh.getRange(6, 1, n, 1).getValues(); for (let i = n - 1; i >= 0; i--) if (pFecha_(f[i][0]) === hoy) sh.deleteRow(6 + i); }
    if (filas.length) gesAgregar_(sh, IND.H, filas);
    const t = 'Indicadores ' + hoy + ': ' + filas.length + ' fila(s) en ' + Math.round((Date.now() - t0) / 1000) + ' s' + (errores.length ? ' · errores: ' + errores.join(' · ') : '') + '.';
    Logger.log(t); return t;
  });
}

// 30/11/2026 · Para el tablero del portal (modulos/tablero-control.js › «Indicadores de gestión»).
// p_ind_tabla: las filas del último día calculado y, por establecimiento e indicador, los valores de los últimos 30 días calculados (para ver cómo viene).
// Solo lee BASE COMÚN › INDICADORES: no calcula nada, por eso es rápido.
function indPortal_(accion, x) {
  if (accion !== 'p_ind_tabla') return { ok: false, error: 'Acción desconocida.' };
  const sh = pBC_().getSheetByName(IND.HOJA);
  if (!sh) return { ok: true, fecha: '', filas: [], hist: {} };
  // Se lee tal cual (gesLeer_ convierte el 0 en vacío y un indicador en 0 se vería como s/d)
  const n = sh.getLastRow() - 5, L = n < 1 ? [] : sh.getRange(6, 1, n, IND.H.length).getValues().map(r => { const o = {}; IND.H.forEach((h, j) => o[h] = r[j]); return o; }).filter(o => o.CODIGO !== '');
  const f = r => r.FECHA instanceof Date ? fISO_(r.FECHA) : String(r.FECHA || '').slice(0, 10);
  const fechas = Array.from(new Set(L.map(f))).filter(Boolean).sort(), ult = fechas[fechas.length - 1] || '', ult30 = fechas.slice(-30);
  const filas = L.filter(r => f(r) === ult).map(r => ({ est: String(r.ESTABLECIMIENTO), eje: String(r.EJE), cod: String(r.CODIGO), ind: String(r.INDICADOR),
    valor: r.VALOR === '' ? 's/d' : r.VALOR, uni: String(r.UNIDAD), num: r.NUMERADOR, den: r.DENOMINADOR, meta: r.META, sem: String(r.SEMAFORO || 'Sin datos'),
    det: String(r.DETALLE || '').slice(0, 700), calc: r.CALCULADO instanceof Date ? Utilities.formatDate(r.CALCULADO, TZ, 'dd/MM/yyyy HH:mm') : String(r.CALCULADO || '') }));
  const hist = {};
  L.forEach(r => { const d = f(r); if (ult30.indexOf(d) < 0) return; const k = r.ESTABLECIMIENTO + '|' + r.CODIGO; (hist[k] = hist[k] || []).push([d, r.VALOR === '' ? 's/d' : r.VALOR]); });
  Object.keys(hist).forEach(k => hist[k].sort((a, b) => a[0] < b[0] ? -1 : 1));
  // 30/11/2026: CAPS según BASE COMÚN › SITIOS (TIPO «CAPS», sin «Baja»), con sus otros nombres (nombre oficial y REFES),
  // para que el tablero ponga cada lugar en la columna de CAPS aunque no tenga extintores cargados.
  let caps = [];
  try { const ss = pBC_().getSheetByName('SITIOS'), SH = ss.getRange(5, 1, 1, ss.getLastColumn()).getValues()[0].map(String), j = h => SH.indexOf(h);
    caps = pTabla_(ss, SH.length).filter(r => /^caps$/i.test(limpio_(r.v[j('TIPO')])) && !/^baja/i.test(limpio_(r.v[j('ESTADO')])))
      .map(r => ({ cod: limpio_(r.v[j('CODIGO')]), nombres: ['SITIO', 'NOMBRE_OFICIAL', 'NOMBRE_REFES'].map(h => j(h) >= 0 ? limpio_(r.v[j(h)]) : '').filter(Boolean) })); } catch (e) {}
  return { ok: true, fecha: ult, filas: filas, hist: hist, caps: caps };
}

// Prueba desde el editor (no escribe nada)
function probarIndPortal() { soloInterno_(arguments);
  const r = indPortal_('p_ind_tabla', {});
  Logger.log('Fecha ' + r.fecha + ' · ' + r.filas.length + ' fila(s) · ' + Object.keys(r.hist).length + ' serie(s) · ' + JSON.stringify(r.filas[0]));
}
