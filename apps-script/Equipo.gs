/**
 * SISTEMA HyS · EQUIPO HyS (versión 0 · 02/12/2026, pedido de Belén)
 * «Necesito un lugar nuevo para administrar el personal de HyS (Macarena, Melani, Javier y Paulo): ver qué hacen, asignar tareas…»
 * Lo ve solo Belén (portal personal, clave de Higiene y Seguridad). Nadie del equipo ve esta pantalla ni recibe avisos.
 *
 * Hojas en la BASE COMÚN (encabezados en la fila 5, datos desde la 6; se crean solas y se pueden corregir a mano):
 *   EQUIPO            una fila por persona: nombre, rol, establecimientos, desde dónde carga y con qué nombre aparece en los registros.
 *   EQUIPO_FUNCIONES  funciones, responsabilidades y metas de cada persona (TIPO), con plazo y estado.
 *   EQUIPO_TRABAJOS   trabajos asignados: qué, dónde, para quién, plazo, prioridad y estado.
 * Qué hizo cada uno (solo lectura, desde el 01/07/2026): lo cargado en «Mi establecimiento» del HZT y del HMH (Registros.gs › regListar_,
 *   columna de quién cargó) y en la app MIP (libro MIPyV › hoja «TODO LO CARGADO»). La app MIP no se toca. Si un registro viejo no dice
 *   quién lo cargó, no se puede atribuir y no aparece.
 * Lo calculado queda en memoria 6 h y en Drive («Datos del portal (no borrar)» › equipo_actividad.json); «Actualizar» lo rehace.
 * Entrada: Portal.gs › portalAccion_ (acciones p_eq_…).
 */
const EQ = {
  DESDE: '2026-07-01',
  ESTS: ['HZT', 'HMH'],
  H_PER: ['ID', 'NOMBRE', 'ROL', 'VINCULO', 'ESTABLECIMIENTOS', 'CARGA_EN', 'NOMBRES_EN_REGISTROS', 'ESTADO', 'OBSERVACIONES', 'ACTUALIZADO'],
  H_FUN: ['ID', 'PERSONA', 'TIPO', 'DESCRIPCION', 'ALCANCE', 'META_MEDIBLE', 'PLAZO', 'ESTADO', 'AVANCE', 'OBSERVACIONES', 'ACTUALIZADO'],
  H_TRA: ['ID', 'ASIGNADO_EL', 'PERSONA', 'TRABAJO', 'LUGAR', 'PLAZO', 'PRIORIDAD', 'ESTADO', 'RESULTADO', 'CERRADO_EL', 'OBSERVACIONES', 'ACTUALIZADO'],
  TIPOS: ['Función', 'Responsabilidad', 'Meta'],
  EST_FUN: ['Vigente', 'En curso', 'Cumplida', 'No cumplida', 'Ya no corresponde'],
  EST_TRA: ['Pendiente', 'En curso', 'Hecho', 'No se pudo'],
  PRIOR: ['Alta', 'Media', 'Baja'],
  INICIAL: [
    ['EQ-01', 'Macarena Schischke', 'Técnica en Higiene y Seguridad', 'Servicio de HyS', 'HZT, HMH', 'Mi establecimiento', 'Schischke', 'Activo', ''],
    ['EQ-02', 'Melani Marquez', 'Secretaría del Servicio de HyS', 'Servicio de HyS', 'HZT, HMH', 'Mi establecimiento', 'Melani', 'Activo', 'Trabaja junto con Macarena'],
    ['EQ-03', 'Javier Tramaleo', 'Personal externo que cumple horas en el Servicio de HyS', 'Externo', 'HZT y CAPS de la red Trelew', 'App MIP', 'Javier Tramaleo', 'Activo', 'Recorre los CAPS con Paulo'],
    ['EQ-04', 'Paulo Tramaleo', 'Personal externo que cumple horas en el Servicio de HyS', 'Externo', 'HZT y CAPS de la red Trelew', 'App MIP', 'Paulo Tramaleo', 'Activo', 'Recorre los CAPS con Javier']
  ]
};
const eqTxt_ = v => v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v == null ? '' : v).trim();
const eqHoy_ = () => Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
const eqNorm_ = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function eqHoja_(nombre) {
  const ss = pBC_(); let sh = ss.getSheetByName(nombre); if (sh) return sh;
  sh = ss.insertSheet(nombre);
  if (nombre === 'EQUIPO') {
    encabezar_(sh, 'EQUIPO · Personal del Servicio de HyS (versión 0)', 'Una fila por persona. NOMBRES_EN_REGISTROS: cómo aparece en «Cargó» de Mi establecimiento o en «operario» de la app MIP (varios, separados por «;»). Lo ve solo Belén en el portal › Más › Equipo HyS.', EQ.H_PER);
    sh.getRange(6, 1, EQ.INICIAL.length, 9).setValues(EQ.INICIAL);
    sh.getRange(6, 10, EQ.INICIAL.length, 1).setValue(new Date());
    lista_(sh, 7, 50, ['Activo', 'Inactivo']);
  } else if (nombre === 'EQUIPO_FUNCIONES') {
    encabezar_(sh, 'EQUIPO_FUNCIONES · Funciones, responsabilidades y metas (versión 0)', 'TIPO: Función o Responsabilidad (lo fijo de cada uno) o Meta (algo medible con plazo). PERSONA: el nombre como está en EQUIPO. Sin dato: s/d.', EQ.H_FUN);
    lista_(sh, 2, 500, EQ.TIPOS); lista_(sh, 7, 500, EQ.EST_FUN); sh.getRange(6, 7, 500, 1).setNumberFormat('dd/mm/yyyy');
  } else {
    encabezar_(sh, 'EQUIPO_TRABAJOS · Trabajos asignados (versión 0)', 'Un trabajo por fila. PERSONA: uno o varios nombres de EQUIPO separados por «, ». ESTADO: Pendiente, En curso, Hecho o No se pudo (con el motivo en RESULTADO).', EQ.H_TRA);
    lista_(sh, 6, 1000, EQ.PRIOR); lista_(sh, 7, 1000, EQ.EST_TRA); sh.getRange(6, 2, 1000, 1).setNumberFormat('dd/mm/yyyy'); sh.getRange(6, 6, 1000, 1).setNumberFormat('dd/mm/yyyy');
  }
  sh.setTabColor('#C8E6C9');
  return sh;
}
function eqLeer_(nombre) {
  const sh = eqHoja_(nombre); if (sh.getLastRow() < 6) return [];
  const H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(eqTxt_);
  return sh.getRange(6, 1, sh.getLastRow() - 5, H.length).getValues().map((r, i) => { const o = { _fila: 6 + i }; H.forEach((h, j) => { if (h) o[h] = eqTxt_(r[j]); }); return o; }).filter(o => o.ID);
}
function eqDatos_() {
  const per = eqLeer_('EQUIPO'), fun = eqLeer_('EQUIPO_FUNCIONES'), tra = eqLeer_('EQUIPO_TRABAJOS');
  const url = pBC_().getUrl(), gid = n => { try { return url + '#gid=' + pBC_().getSheetByName(n).getSheetId(); } catch (e) { return url; } };
  [per, fun, tra].forEach(l => l.forEach(o => delete o._fila));
  return { ok: true, hoy: eqHoy_(), personas: per, funciones: fun, trabajos: tra, tipos: EQ.TIPOS, estFun: EQ.EST_FUN, estTra: EQ.EST_TRA, prioridades: EQ.PRIOR,
    hojas: { EQUIPO: gid('EQUIPO'), EQUIPO_FUNCIONES: gid('EQUIPO_FUNCIONES'), EQUIPO_TRABAJOS: gid('EQUIPO_TRABAJOS') } };
}
// Guarda una fila (nueva o existente, por ID) en EQUIPO, EQUIPO_FUNCIONES o EQUIPO_TRABAJOS. Deja el cambio en BASE COMÚN › HISTORIAL.
function eqGuardar_(x) {
  const hoja = String(x.hoja || ''), H = { EQUIPO: EQ.H_PER, EQUIPO_FUNCIONES: EQ.H_FUN, EQUIPO_TRABAJOS: EQ.H_TRA }[hoja];
  if (!H) return { ok: false, mensaje: 'Hoja desconocida.' };
  const d = x.campos || {}, sh = eqHoja_(hoja), filas = eqLeer_(hoja);
  if (hoja === 'EQUIPO' && !eqTxt_(d.NOMBRE)) return { ok: false, mensaje: 'Falta el nombre.' };
  if (hoja === 'EQUIPO_FUNCIONES' && (!eqTxt_(d.PERSONA) || !eqTxt_(d.DESCRIPCION))) return { ok: false, mensaje: 'Falta la persona o la descripción.' };
  if (hoja === 'EQUIPO_TRABAJOS' && (!eqTxt_(d.PERSONA) || !eqTxt_(d.TRABAJO))) return { ok: false, mensaje: 'Falta para quién o qué hay que hacer.' };
  let o = x.id ? filas.find(f => f.ID === String(x.id)) : null; const nuevo = !o;
  if (nuevo) {
    const pre = { EQUIPO: 'EQ-', EQUIPO_FUNCIONES: 'EF-', EQUIPO_TRABAJOS: 'ET-' }[hoja];
    const n = filas.reduce((m, f) => Math.max(m, Number(String(f.ID).replace(/\D/g, '')) || 0), 0) + 1;
    o = { ID: pre + String(n).padStart(hoja === 'EQUIPO' ? 2 : 4, '0'), _fila: Math.max(sh.getLastRow(), 5) + 1 };
    if (hoja === 'EQUIPO_TRABAJOS') { o.ASIGNADO_EL = eqHoy_(); o.ESTADO = 'Pendiente'; }
    if (hoja === 'EQUIPO_FUNCIONES') o.ESTADO = 'Vigente';
    if (hoja === 'EQUIPO') o.ESTADO = 'Activo';
  }
  const antes = JSON.stringify(H.reduce((a, h) => (a[h] = o[h] || '', a), {}));
  H.forEach(h => { if (h !== 'ID' && h !== 'ACTUALIZADO' && d[h] != null) o[h] = eqTxt_(d[h]); });
  if (hoja === 'EQUIPO_TRABAJOS') { if (/^(Hecho|No se pudo)$/.test(o.ESTADO) && !o.CERRADO_EL) o.CERRADO_EL = eqHoy_(); if (!/^(Hecho|No se pudo)$/.test(o.ESTADO)) o.CERRADO_EL = ''; }
  o.ACTUALIZADO = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
  const fecha = v => /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + 'T12:00:00') : v;
  sh.getRange(o._fila, 1, 1, H.length).setValues([H.map(h => /^(PLAZO|ASIGNADO_EL|CERRADO_EL)$/.test(h) ? fecha(o[h] || '') : (o[h] == null ? '' : o[h]))]);
  try { pHistorial_(pBC_(), [[new Date(), hoja, o.ID, nuevo ? 'ALTA' : 'CAMBIO', nuevo ? '' : antes.slice(0, 400), JSON.stringify(H.reduce((a, h) => (a[h] = o[h] || '', a), {})).slice(0, 400), 'Portal HyS · Equipo']]); } catch (e) {}
  return { ok: true, id: o.ID, nuevo: nuevo };
}

// ------------------------------------------------------------------ Qué hizo cada uno (desde el 01/07/2026, solo lectura)
// Cada registro: { f: fecha, p: [IDs de EQUIPO], o: 'Mi establecimiento' | 'App MIP', t: tema, q: qué, l: lugar, d: detalle }
function eqActividad_(fresco) {
  if (!fresco) { const c = cacheGet_('eq_act'); if (c) return c; const g = sysLeer_('equipo_actividad'); if (g && g.dia === eqHoy_()) { cachePut_('eq_act', g, 21600); return g; } }
  const t0 = Date.now(), per = eqLeer_('EQUIPO').filter(p => p.ESTADO !== 'Inactivo');
  const alias = per.map(p => ({ id: p.ID, a: String(p.NOMBRES_EN_REGISTROS || p.NOMBRE).split(/\s*;\s*/).map(eqNorm_).filter(String) }));
  const quien = txt => { const n = ' ' + eqNorm_(txt) + ' '; return alias.filter(x => x.a.some(a => n.indexOf(' ' + a + ' ') >= 0)).map(x => x.id); };
  const corto = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > 180 ? s.slice(0, 177) + '…' : s; };
  const out = [], vistos = {}, errores = [];
  // Mi establecimiento (HZT y HMH): lo que dice quién cargó
  EQ.ESTS.forEach(cod => {
    try {
      const r = regListar_(cod, true, 7);
      (r.registros || []).forEach(g => {
        const f = String(g.cargado || g.fecha || '').slice(0, 10); if (f < EQ.DESDE || g.anulado) return;
        const ps = quien(g.cargo); if (!ps.length) return;
        const k = cod + '|' + g.tipo + '|' + g.id; if (vistos[k]) return; vistos[k] = 1;
        out.push({ f: f, p: ps, o: 'Mi establecimiento', t: g.tema, q: corto(g.titulo), l: cod + (g.lugar ? ' · ' + g.lugar : ''), d: corto(g.detalle) });
      });
    } catch (e) { errores.push('Mi establecimiento ' + cod + ': ' + e.message); }
  });
  // App MIP: hoja «TODO LO CARGADO» (titular y acompañante)
  try {
    const ss = plagMipyvLibro_();
    plagTabla_(ss, 'TODO LO CARGADO').forEach(t => {
      const f = String(t.dia || t.fecha || ''); const iso = /^\d{4}-\d{2}-\d{2}/.test(f) ? f.slice(0, 10) : (m => m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : '')(/(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(f));
      if (!iso || iso < EQ.DESDE) return;
      const ps = quien(t.operario).concat(quien(t.operario_acompanante)).filter((v, i, a) => a.indexOf(v) === i); if (!ps.length) return;
      const k = 'mip|' + (t.id || iso + t.que + t.lugar); if (vistos[k]) return; vistos[k] = 1;
      out.push({ f: iso, p: ps, o: 'App MIP', t: String(t.que || '').split(' · ')[0] || 'MIP', q: corto(t.que), l: corto(t.lugar), d: corto(t.resumen), h: String(t.horario || '') });
    });
  } catch (e) { errores.push('App MIP: ' + e.message); }
  out.sort((a, b) => b.f.localeCompare(a.f));
  const res = { ok: true, dia: eqHoy_(), desde: EQ.DESDE, registros: out, errores: errores, calculado: Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm'), segundos: Math.round((Date.now() - t0) / 100) / 10 };
  cachePut_('eq_act', res, 21600); sysGuardar_('equipo_actividad', res);
  return res;
}

function eqPortal_(accion, x) {
  switch (accion) {
    case 'p_eq_datos': return eqDatos_();
    case 'p_eq_actividad': return eqActividad_(!!x.fresco);
    case 'p_eq_guardar': return conLock_(() => eqGuardar_(x));
  }
  return { ok: false, mensaje: 'Acción desconocida.' };
}
// Para probar desde el editor (solo lee): cuánto tarda y cuántos registros encuentra por persona.
function probarEquipo() {
  const r = eqActividad_(true), c = {};
  r.registros.forEach(x => x.p.forEach(p => c[p] = (c[p] || 0) + 1));
  Logger.log('Equipo: ' + r.registros.length + ' registros en ' + r.segundos + ' s · ' + JSON.stringify(c) + (r.errores.length ? ' · errores: ' + r.errores.join(' | ') : ''));
}
