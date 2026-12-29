/**
 * SISTEMA HyS · MIS REGISTROS (ver, corregir y anular lo cargado)
 * Para «Mi establecimiento» (m_registros, m_anular) y el portal (p_registros, p_anular).
 *   Manifiestos y certificados: viven en el libro del establecimiento y en el libro general. Al anular, sus filas pasan a la hoja
 *     ANULADOS de cada libro (con fecha, quién y motivo) y salen de MANIFIESTOS/CERTIFICADOS: así no cuentan en el avance, el tablero ni la DDJJ.
 *   Agua, plagas y documentos (BASE COMÚN): la fila queda donde está, marcada «ANULADO …» en OBSERVACIONES (y ESTADO «Anulado» si la hoja lo tiene).
 *     Después se recalcula lo que dependía de ella (última limpieza del tanque, último análisis de la canilla, estado del caso de plagas).
 * Corregir = guardar la versión nueva y anular la anterior con el motivo «Corregido». Si la versión nueva no se puede guardar, la anterior no se toca.
 * Plazo: el establecimiento puede corregir o anular hasta REG_DIAS días después de la carga. Con la clave de Higiene y Seguridad, sin límite.
 *   24/11/2026 (Belén): en los manifiestos el plazo se cuenta desde el día en que se CARGÓ (sale del identificador «app:…»), no desde la
 *   fecha del manifiesto: así quien cargó una fecha equivocada la puede arreglar. El listado muestra también lo cargado en el período
 *   aunque la fecha del manifiesto sea anterior. Al corregir, se cierra sola la tarea de HyS que pedía revisar ese registro (TAREAS_HYS › REGISTRO).
 * 30/11/2026 (Belén: «quienes cargan en Mi establecimiento deben poder modificar inmediatamente si se dieron cuenta de un error»):
 *   - Cada uno corrige o anula SOLO lo que cargó él (se compara el nombre de quien ingresó con su clave personal con el de quien cargó).
 *     Con la clave común del establecimiento (transición) no se sabe quién es: puede corregir como antes. Las empresas de servicio
 *     (SOMI, MAREM) entran con una clave de la empresa: corrigen lo que cargó la empresa. Higiene y Seguridad, todo.
 *     BASE COMÚN › ACCESOS › CORRIGE = «Todo»: esa persona corrige lo que cargó cualquiera en sus establecimientos (Macarena, HZT y HMH).
 *   - Se suman: 7 · Incendio (controles de equipos, recorridas de seguridad y novedades), 5 · Radiaciones (eventos),
 *     4 · Cocinas (relevamientos), relevamiento de CAPS y la inspección de plagas (ya estaba como registro de plagas).
 *   - Anular un control vuelve el equipo a su control anterior (fecha, resultado, fotos y vencimientos) y cierra el aviso que había abierto.
 * Cada anulación queda en BASE COMÚN › HISTORIAL. Nunca se borra información.
 */
const REG_DIAS = 30;
const regVivo_ = r => !/^ANULADO/.test(String(r.OBSERVACIONES || '')) && r.ESTADO !== 'Anulado';
const regHoy_ = () => Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
function regPuede_(maestra, fecha) {
  if (maestra) return true; if (!fecha) return false;
  const d = Math.round((new Date(regHoy_() + 'T12:00:00') - new Date(String(fecha).slice(0, 10) + 'T12:00:00')) / 864e5);
  return d <= REG_DIAS;
}
const regMarca_ = (quien, motivo, previo) => 'ANULADO ' + regHoy_() + ' · ' + (quien || 's/d') + ' · ' + motivo + (previo ? ' · ' + previo : '');
// ¿Lo cargó la misma persona? yo = { nombre, maestra } (Código.gs › doPost0_ lo arma con el acceso de quien ingresó)
const regNorm_ = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function regMio_(cargo, yo) {
  if (!yo || yo.maestra || yo.todo) return true;   // Higiene y Seguridad, o quien tiene «Todo» en ACCESOS › CORRIGE (p. ej. Macarena, 30/11/2026)
  if (yo.servicio) { const a = regNorm_(cargo), sv = regNorm_(yo.servicio); return !!sv && (a === sv || a.slice(-sv.length - 1) === ' ' + sv); }   // empresa (SOMI, MAREM): «Apellido, Nombre · DNI … · SOMI»
  if (!yo.nombre) return true;   // clave común del establecimiento (transición): no se sabe quién es
  const a = regNorm_(cargo), b = regNorm_(yo.nombre); if (!a || !b) return false;
  return a === b || a.indexOf(b) === 0 || b.indexOf(a) === 0;   // «Pérez, Ana» vs «Pérez, Ana (SOMI)»
}
const REG_AJENO = 'Lo cargó otra persona: lo corrige quien lo cargó o Higiene y Seguridad.';
const regLog_ = (cod, hoja, id, motivo, quien) => pHistorial_(pBC_(), [[new Date(), hoja, cod, 'ANULADO · ' + id, '', motivo, (quien || 's/d')]]);

// ------------------------------------------------------------------ Manifiestos y certificados (libros)
function regLibro_(cod) { const E = est_(cod); if (!E || !E.libro) throw new Error('El establecimiento no tiene libro de residuos.'); return { E: E, ss: SpreadsheetApp.openById(E.libro) }; }
const regFecha_ = v => v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v || '').slice(0, 10);
// Clave de un manifiesto: el identificador de la app («app:…») o, si es histórico, sitio|número|fecha
function regClaveMan_(sitio, nro, fecha, obs) { const m = /app:([\w-]+)/.exec(String(obs || '')); return m ? 'app:' + m[1] : 'k:' + sitio + '|' + String(nro).trim() + '|' + fecha; }
const regObs_ = (obs, etiqueta) => { const m = new RegExp(etiqueta + ':\\s*([^·]+)').exec(String(obs || '')); return m ? m[1].trim() : ''; };
// Día en que se cargó un manifiesto desde la app: el identificador «app:…» empieza con la hora de carga en base 36 (24/11/2026).
// Si no hay identificador (histórico o carga manual) o no da una fecha razonable, se usa la fecha del manifiesto.
function regCargadoMan_(obs, fecha) {
  const m = /app:([0-9a-z]{8})/.exec(String(obs || '')); if (!m) return fecha;
  const t = parseInt(m[1], 36); if (!(t > Date.UTC(2025, 0, 1)) || t > Date.now() + 864e5) return fecha;
  return Utilities.formatDate(new Date(t), TZ, 'yyyy-MM-dd');
}
function regManifiestos_(ss, desde) {
  const sh = ss.getSheetByName('MANIFIESTOS'), n = sh.getLastRow() - 5; if (n < 1) return [];
  const g = {}, orden = [];
  sh.getRange(6, 1, n, 13).getValues().forEach((r, i) => {
    if (!r[2]) return; const fecha = regFecha_(r[2]), cargado = regCargadoMan_(r[12], fecha); if (fecha < desde && cargado < desde) return;
    const k = regClaveMan_(r[1], r[5], fecha, r[12]);
    if (!g[k]) { g[k] = { id: k, filas: [], sitio: r[1], nro: String(r[5]).trim(), fecha: fecha, cargado: cargado, origen: r[11], obs: String(r[12] || ''), res: [] }; orden.push(k); }
    g[k].filas.push(6 + i); g[k].res.push({ corriente: r[6], cant: r[7], tam: r[8], vol: r[9], uni: r[10] || 'dm³' });
  });
  return orden.map(k => g[k]);
}
function regCertificados_(ss, desde) {
  const sh = ss.getSheetByName('CERTIFICADOS'), n = sh.getLastRow() - 5; if (n < 1) return [];
  return sh.getRange(6, 1, n, certAncho_(sh)).getValues().map((r, i) => ({ fila: 6 + i, r: r })).filter(x => x.r[3]).map(x => {
    const mes = x.r[1] + '-' + String(x.r[2]).padStart(2, '0'), ft = x.r[4] ? regFecha_(x.r[4]) : '';
    return { id: 'cert:' + String(x.r[3]).trim(), fila: x.fila, empresa: x.r[0], mes: mes, ncert: String(x.r[3]).trim(), ftrat: ft, ref: String(x.r[7] || ''), fecha: ft || mes + '-01', res: certCantLeer_(x.r) };
  }).filter(c => c.fecha >= desde);
}
// Mueve filas a la hoja ANULADOS del mismo libro (se crea sola), con fecha, quién y motivo
function regMover_(ss, hoja, filas, quien, motivo) {
  if (!filas.length) return 0;
  const sh = ss.getSheetByName(hoja), nc = sh.getLastColumn();
  let an = ss.getSheetByName('ANULADOS');
  if (!an) { an = ss.insertSheet('ANULADOS'); an.appendRow(['Anulado', 'Quién', 'Motivo', 'Hoja', 'Datos de la fila (en el mismo orden de la hoja)']); an.getRange(1, 1, 1, 5).setFontWeight('bold').setBackground('#343A40').setFontColor('#FFFFFF'); an.setFrozenRows(1); }
  const orden = filas.slice().sort((a, b) => b - a);
  orden.forEach(f => { const v = sh.getRange(f, 1, 1, nc).getValues()[0].map(x => x instanceof Date ? Utilities.formatDate(x, TZ, 'dd/MM/yyyy') : x); an.appendRow([new Date(), quien || 's/d', motivo, hoja].concat(v)); });
  orden.forEach(f => sh.deleteRow(f));
  return orden.length;
}
function regAnularMan_(cod, id, quien, motivo, excluir) {
  const L = regLibro_(cod), M = regManifiestos_(L.ss, '1900-01-01').find(m => m.id === id); if (!M) return { ok: false, mensaje: 'No encontré ese manifiesto.' };
  const filas = M.filas.filter(f => !excluir || String(L.ss.getSheetByName('MANIFIESTOS').getRange(f, 13).getValue()).indexOf('app:' + excluir) < 0);
  regMover_(L.ss, 'MANIFIESTOS', filas, quien, motivo);
  // Libro general: mismas filas (por el identificador de la app o por establecimiento, sitio, número y fecha)
  const g = SpreadsheetApp.openById(CFG.GENERAL), gm = g.getSheetByName('MANIFIESTOS'), n = gm.getLastRow() - 5, fg = [];
  if (n > 0) gm.getRange(6, 1, n, 14).getValues().forEach((r, i) => {
    if (limpio_(r[0]) !== limpio_(L.E.nombre)) return; const o = String(r[13] || '');
    if (excluir && o.indexOf('app:' + excluir) >= 0) return;
    if (/^app:/.test(id) ? o.indexOf(id) >= 0 : (r[1] === M.sitio && String(r[6]).trim() === M.nro && regFecha_(r[3]) === M.fecha)) fg.push(6 + i);
  });
  regMover_(g, 'MANIFIESTOS', fg, quien, motivo + ' · ' + cod);
  regLog_(cod, 'MANIFIESTOS', 'Manifiesto ' + M.nro + ' (' + M.fecha + ', ' + M.sitio + ')', motivo, quien);
  CacheService.getScriptCache().removeAll(['p_resumen', 'p_tablero']);
  return { ok: true };
}
function regAnularCert_(cod, id, quien, motivo, excluir) {
  const L = regLibro_(cod), C = regCertificados_(L.ss, '1900-01-01').filter(c => c.id === id && (!excluir || c.ref.indexOf('app:' + excluir) < 0)); if (!C.length) return { ok: false, mensaje: 'No encontré ese certificado.' };
  regMover_(L.ss, 'CERTIFICADOS', C.map(c => c.fila), quien, motivo);
  const g = SpreadsheetApp.openById(CFG.GENERAL), gc = g.getSheetByName('CERTIFICADOS'), n = gc.getLastRow() - 5, fg = [];
  if (n > 0) gc.getRange(6, 1, n, 8).getValues().forEach((r, i) => { if (limpio_(r[0]) === limpio_(L.E.nombre) && 'cert:' + String(r[4]).trim() === id && !(excluir && String(r[7]).indexOf('app:' + excluir) >= 0)) fg.push(6 + i); });
  regMover_(g, 'CERTIFICADOS', fg, quien, motivo + ' · ' + cod);
  regLog_(cod, 'CERTIFICADOS', 'Certificado ' + id.slice(5), motivo, quien);
  return { ok: true };
}

// Subir la foto o el PDF de un manifiesto ya cargado (regulariza la falta de foto; se puede en cualquier momento)
function regFotoMan_(cod, id, archivo, quien) {
  if (!archivo || !archivo.base64) return { ok: false, mensaje: 'Falta el archivo.' };
  const L = regLibro_(cod), M = regManifiestos_(L.ss, '1900-01-01').find(m => m.id === id); if (!M) return { ok: false, mensaje: 'No encontré ese manifiesto.' };
  // Hasta 5 fotos o un PDF (24/11/2026): archivo.mas trae las fotos 2 a 5; con varias queda una carpeta y se enlaza la carpeta (Codigo.gs › guardarFotos_)
  const v = { base64: 'data:' + (archivo.tipo || 'image/jpeg') + ';base64,' + String(archivo.base64).replace(/^data:[^,]+,/, ''), mas: Array.isArray(archivo.mas) ? archivo.mas.slice(0, 4) : [] };
  const url = guardarFoto_(L.E.carpeta, 'Fotos manifiestos', M.fecha.slice(0, 4), fechaPunto_(M.fecha) + ' - ' + nro12_(M.nro), v);
  if (!url) return { ok: false, mensaje: 'El archivo no se pudo leer.' };
  const nueva = o => { o = String(o || ''); const t = 'Foto: ' + url + ' (subida el ' + regHoy_() + (quien ? ' por ' + quien : '') + ')';
    return /Sin foto|En lote escaneado:[^·]*/.test(o) ? o.replace(/Sin foto|En lote escaneado:[^·]*/, t + ' ') : t + ' · ' + o; };
  const sh = L.ss.getSheetByName('MANIFIESTOS'); M.filas.forEach(f => sh.getRange(f, 13).setValue(nueva(sh.getRange(f, 13).getValue())));
  const gm = SpreadsheetApp.openById(CFG.GENERAL).getSheetByName('MANIFIESTOS'), n = gm.getLastRow() - 5;
  if (n > 0) gm.getRange(6, 1, n, 14).getValues().forEach((r, i) => {
    if (limpio_(r[0]) !== limpio_(L.E.nombre)) return; const o = String(r[13] || '');
    if (/^app:/.test(id) ? o.indexOf(id) >= 0 : (r[1] === M.sitio && String(r[6]).trim() === M.nro && regFecha_(r[3]) === M.fecha)) gm.getRange(6 + i, 14).setValue(nueva(o));
  });
  pHistorial_(pBC_(), [[new Date(), 'MANIFIESTOS', cod, 'FOTO · Manifiesto ' + M.nro, 'Sin foto', url, quien || 's/d']]);
  return { ok: true, url: url };
}

// ------------------------------------------------------------------ Agua, plagas y documentos (BASE COMÚN): marcar y recalcular
function regMarcar_(hoja, campo, id, cod, quien, motivo) {
  const f = miLeer_(hoja).find(r => r[campo] === id && r.ESTABLECIMIENTO === cod); if (!f) return null;
  if (!regVivo_(f)) return f;
  const o = { OBSERVACIONES: regMarca_(quien, motivo, f.OBSERVACIONES) }; if (MI_H[hoja].indexOf('ESTADO') >= 0) o.ESTADO = 'Anulado';
  miCambiar_(hoja, f.fila, o); regLog_(cod, hoja, id, motivo, quien); return f;
}
// 26/11/2026 (Belén): las filas de CLORACIÓN (PROCEDIMIENTO «CLORACIÓN (no es limpieza)…») no cuentan como limpieza del tanque.
const regEsCloracion_ = l => /clorac/i.test(String(l.PROCEDIMIENTO || ''));
function regRecalcTanque_(codTanque) {
  const T = miLeer_('RESERVORIOS').find(t => t.CODIGO_TANQUE === codTanque); if (!T) return;
  const u = miLeer_('AGUA_LIMPIEZAS').filter(l => l.CODIGO_TANQUE === codTanque && regVivo_(l) && !regEsCloracion_(l)).map(l => l.FECHA).sort().pop() || '';
  miCambiar_('RESERVORIOS', T.fila, { ULTIMA_LIMPIEZA: u, PROXIMA_LIMPIEZA: u ? miSumarMeses_(u, Number(T.FRECUENCIA_LIMPIEZA_MESES) || 12) : '', ACTUALIZADO: regHoy_() });
}
function regRecalcPunto_(codPunto) {
  const P = miLeer_('PUNTOS_MUESTREO').find(p => p.CODIGO_PUNTO === codPunto); if (!P) return;
  const A = miLeer_('AGUA_ANALISIS').filter(a => a.CODIGO_PUNTO === codPunto), V = A.filter(regVivo_).sort((a, b) => a.FECHA_TOMA.localeCompare(b.FECHA_TOMA));
  const ult = re => (V.filter(a => re.test(a.TIPO)).pop() || {}).FECHA_TOMA || '', u = V[V.length - 1];
  miCambiar_('PUNTOS_MUESTREO', P.fila, { ULTIMO_BACTERIOLOGICO: ult(/bacterio|ambos/i), ULTIMO_FISICOQUIMICO: ult(/f[ií]sico|ambos/i), ULTIMO_RESULTADO: u ? u.RESULTADO + ' (' + u.FECHA_TOMA + ')' : '' });
  // Un NO APTO que se había cerrado por una muestra apta que ahora no vale, se vuelve a abrir
  A.filter(a => regVivo_(a) && /no apta/i.test(a.RESULTADO) && /^Cerrada/.test(a.ESTADO_ACCION)).forEach(a => {
    if (!V.some(b => /^apta/i.test(b.RESULTADO) && b.FECHA_TOMA >= a.FECHA_TOMA)) miCambiar_('AGUA_ANALISIS', a.fila, { ESTADO_ACCION: 'Abierta' }); });
}
function regRecalcCaso_(caso) {
  const C = miLeer_('PLAGAS_CASOS').find(c => c.CASO === caso); if (!C || !regVivo_(C)) return;
  const R = miLeer_('PLAGAS_REGISTROS').filter(r => r.CASO === caso && regVivo_(r)).sort((a, b) => (a.FECHA + a.ID).localeCompare(b.FECHA + b.ID));
  const u = R[R.length - 1], seg = R.filter(r => r.TIPO === 'Seguimiento'), s2 = seg.slice(-2);
  const cerrado = s2.length === 2 && s2.every(r => /sin actividad/i.test(r.RESULTADO)) && /cerrar/i.test(s2[1].DECISION || '');
  miCambiar_('PLAGAS_CASOS', C.fila, { ESTADO: !u ? 'Abierto' : cerrado ? 'Cerrado' : 'En seguimiento', PROXIMA_REVISION: !u || cerrado ? '' : (u.PROXIMA_REVISION || ''), ACTUALIZADO: regHoy_() });
}

// ------------------------------------------------------------------ Anular (una acción para todos los tipos)
function regAnular_(cod, x, maestra, yo) {
  const tipo = x.tipo, id = limpio_(x.id), motivo = limpio_(x.motivo), quien = limpio_(x.quien) || (maestra ? 'Higiene y Seguridad' : 's/d');
  if (tipo === 'analisis') return { ok: false, mensaje: 'Es un registro histórico. ' + AGUA_LAB_AVISO };   // 24/12/2026
  if (!motivo) return { ok: false, mensaje: 'Falta el motivo.' };
  const lista = regListar_(cod, maestra, 24, yo).registros, r = lista.find(o => o.tipo === tipo && o.id === id);
  if (!r) return { ok: false, mensaje: 'No encontré ese registro.' };
  if (r.anulado) return { ok: true, aviso: 'Ya estaba anulado.' };
  if (r.ajeno) return { ok: false, mensaje: REG_AJENO };
  if (!r.editable) return { ok: false, mensaje: 'Pasaron más de ' + REG_DIAS + ' días desde la carga: pedile a Higiene y Seguridad que lo corrija.' };
  return regAnularSin_(cod, tipo, id, quien, motivo, '');
}
function regAnularSin_(cod, tipo, id, quien, motivo, excluir) {
  if (tipo === 'manifiesto') return regAnularMan_(cod, id, quien, motivo, excluir);
  if (tipo === 'certificado') return regAnularCert_(cod, id, quien, motivo, excluir);
  if (tipo === 'limpieza') { const f = regMarcar_('AGUA_LIMPIEZAS', 'ID', id, cod, quien, motivo); if (!f) return { ok: false, mensaje: 'No encontré esa limpieza.' }; regRecalcTanque_(f.CODIGO_TANQUE); }
  else if (tipo === 'analisis') { const f = regMarcar_('AGUA_ANALISIS', 'ID', id, cod, quien, motivo); if (!f) return { ok: false, mensaje: 'No encontré ese análisis.' }; regRecalcPunto_(f.CODIGO_PUNTO); }
  else if (tipo === 'caso') { const f = regMarcar_('PLAGAS_CASOS', 'CASO', id, cod, quien, motivo); if (!f) return { ok: false, mensaje: 'No encontré ese caso.' };
    miLeer_('PLAGAS_REGISTROS').filter(r => r.CASO === id && regVivo_(r)).forEach(r => miCambiar_('PLAGAS_REGISTROS', r.fila, { OBSERVACIONES: regMarca_(quien, 'Caso ' + id + ' anulado', r.OBSERVACIONES) })); }
  else if (tipo === 'plaga') { const f = regMarcar_('PLAGAS_REGISTROS', 'ID', id, cod, quien, motivo); if (!f) return { ok: false, mensaje: 'No encontré ese registro.' }; if (f.CASO) regRecalcCaso_(f.CASO); }
  else if (tipo === 'documento') { if (!regMarcar_('DOCUMENTOS_EST', 'ID', id, cod, quien, motivo)) return { ok: false, mensaje: 'No encontré ese documento.' }; }
  else if (/^(control|recorrida|novedad|evento|cocina|caps)$/.test(tipo)) { const r = regAnularOtro_(cod, tipo, id, quien, motivo, excluir); if (!r.ok) return r; }
  else return { ok: false, mensaje: 'Tipo de registro desconocido.' };
  CacheService.getScriptCache().remove('p_tablero');
  return { ok: true };
}

// ------------------------------------------------------------------ Corregir: guarda la versión nueva y anula la anterior
// guardar: función que guarda la versión nueva y devuelve {ok,...}. Se usa desde Código.gs (manifiesto, certificado) y Establecimiento.gs.
function regCorregir_(cod, tipo, id, maestra, quien, guardar, idNuevo, yo) {
  const r = regListar_(cod, maestra, 24, yo).registros.find(o => o.tipo === tipo && o.id === id);
  if (!r) {   // reintento desde el teléfono: la corrección ya se había guardado (la versión anterior ya está anulada)
    const res = guardar();
    if (res && res.ok && res.repetido) { if (tipo === 'manifiesto' && /^app:/.test(id)) regGeneralSin_(cod, id, quien); return res; }
    return res && res.ok ? Object.assign({}, res, { aviso: 'El registro original ya no estaba: se guardó como carga nueva.' }) : { ok: false, mensaje: 'No encontré el registro que querés corregir.' };
  }
  if (r.anulado) return { ok: false, mensaje: 'Ese registro ya estaba anulado.' };
  if (r.ajeno) return { ok: false, mensaje: REG_AJENO };
  if (!r.editable) return { ok: false, mensaje: 'Pasaron más de ' + REG_DIAS + ' días desde la carga: pedile a Higiene y Seguridad que lo corrija.' };
  const res = guardar(); if (!res || !res.ok) return res;   // 29/12/2026: si es un reenvío y la versión anterior sigue vigente (se había cortado en el medio), se anula igual
  regAnularSin_(cod, tipo, id, quien || 's/d', 'Corregido: reemplazado por una carga nueva', idNuevo || res.id || '');
  try { if (typeof thCerrarPorRegistro_ === 'function') thCerrarPorRegistro_(cod, r, quien, 'Lo corrigió'); } catch (e) {}   // tarea de HyS que pedía revisarlo (Establecimiento.gs)
  if (tipo === 'limpieza' && r.datos.CODIGO_TANQUE) regRecalcTanque_(r.datos.CODIGO_TANQUE);
  if (tipo === 'analisis' && r.datos.CODIGO_PUNTO) regRecalcPunto_(r.datos.CODIGO_PUNTO);
  return Object.assign({}, res, { corregido: true });
}
// Si una corrección se cortó después de sacar la versión anterior del libro del establecimiento, la saca también del libro general (29/12/2026)
function regGeneralSin_(cod, id, quien) {
  const g = SpreadsheetApp.openById(CFG.GENERAL), sh = g.getSheetByName('MANIFIESTOS'), n = sh.getLastRow() - 5, nom = limpio_(est_(cod).nombre), fg = []; if (n < 1) return;
  sh.getRange(6, 1, n, 14).getValues().forEach((r, i) => { if (limpio_(r[0]) === nom && (/app:[\w-]+/.exec(String(r[13] || '')) || [])[0] === id) fg.push(6 + i); });
  regMover_(g, 'MANIFIESTOS', fg, quien || 's/d', 'Corregido: reemplazado por una carga nueva · ' + cod);
}
// Aviso de plagas (caso) y documento propio: se corrigen en el mismo lugar (otros registros apuntan a su código)
function regEditar_(cod, hoja, campo, id, maestra, x, quien, yo) {
  const f = miLeer_(hoja).find(r => r[campo] === id && r.ESTABLECIMIENTO === cod); if (!f) return { ok: false, mensaje: 'No encontré el registro.' };
  if (!maestra && !regMio_(f.CARGO || f.AVISO_DE, yo)) return { ok: false, mensaje: REG_AJENO };
  if (!maestra && !regPuede_(false, f.CARGADO || f.FECHA || f.ACTUALIZADO)) return { ok: false, mensaje: 'Pasaron más de ' + REG_DIAS + ' días desde la carga: pedile a Higiene y Seguridad que lo corrija.' };
  const campos = hoja === 'PLAGAS_CASOS' ? ['SITIO', 'SECTOR', 'FECHA', 'PLAGA', 'EVIDENCIA', 'CANTIDAD', 'OBSERVACIONES'] : ['TEMA', 'TIPO', 'CODIGO', 'TITULO', 'VERSION', 'FECHA_VIGENCIA', 'FECHA_VENCIMIENTO', 'OBSERVACIONES'];   // LUGAR y PUNTO_LEGAJO se corrigen en la planilla
  const o = {}, log = [];
  campos.forEach(k => { if (k in x && String(x[k] == null ? '' : x[k]) !== String(f[k] || '')) { o[k] = x[k]; log.push([new Date(), hoja, cod, k + ' · ' + id, f[k], x[k], 'Corrección · ' + (quien || 's/d')]); } });
  const url = x.archivo && x.archivo.base64 ? miArchivo_(cod, hoja === 'PLAGAS_CASOS' ? 'Plagas' : 'Documentos propios', hoja === 'PLAGAS_CASOS' ? id : (x.TEMA || f.TEMA || 'Otro'), Object.assign({ nombre: id }, x.archivo)) : '';
  if (url) { o.ARCHIVO = url; log.push([new Date(), hoja, cod, 'ARCHIVO · ' + id, f.ARCHIVO, url, 'Corrección · ' + (quien || 's/d')]); }
  if (hoja === 'PLAGAS_CASOS') o.ACTUALIZADO = regHoy_();
  if (Object.keys(o).length) miCambiar_(hoja, f.fila, o);
  if (log.length) pHistorial_(pBC_(), log);
  CacheService.getScriptCache().remove('p_tablero');
  return { ok: true, corregido: true };
}

// ------------------------------------------------------------------ Listado (últimos meses), con lo que se puede corregir
function regListar_(cod, maestra, meses, yo) {
  const desde = (() => { const d = new Date(); d.setMonth(d.getMonth() - (meses || 12)); return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); })();
  const out = [], pon = o => out.push(o);
  // Residuos
  try {
    const L = regLibro_(cod);
    regManifiestos_(L.ss, desde).forEach(m => pon({ tema: 'Residuos', tipo: 'manifiesto', id: m.id, fecha: m.fecha, cargado: m.cargado, nro: m.nro, lugar: m.sitio, sinFoto: !/(Foto|Escaneo): *https?:/.test(m.obs), historico: m.origen !== 'App' && m.origen !== 'Carga manual', titulo: 'Manifiesto ' + m.nro + ' · ' + m.sitio,
      detalle: m.res.map(r => r.corriente + ' ' + (r.vol || r.cant) + ' ' + r.uni).join(' · '), cargo: regObs_(m.obs, 'Cargó') || m.origen, url: (regObs_(m.obs, 'Foto') || regObs_(m.obs, 'Escaneo')).split(/\s/)[0],   // solo el enlace: «(subida el …)» lo rompía
      editable: regPuede_(maestra, m.cargado || m.fecha), datos: { sitio: m.sitio, nro: m.nro, fecha: m.fecha, firma: regObs_(m.obs, 'Firmó transportista'), original: regObs_(m.obs, 'Original en el establecimiento'), obs: regObs_(m.obs, 'Obs\\.'), res: m.res } }));
    regCertificados_(L.ss, desde).forEach(c => pon({ tema: 'Residuos', tipo: 'certificado', id: c.id, fecha: c.fecha, titulo: 'Certificado ' + c.ncert + ' · ' + c.mes, detalle: c.empresa + (c.res.length ? ' · ' + c.res.map(r => r.corriente + ' ' + r.vol + ' ' + r.uni).join(' · ') : ''),
      cargo: regObs_(c.ref, 'Cargó'), url: /^https?:/.test(c.ref) ? c.ref.split(' · ')[0] : '', editable: regPuede_(maestra, c.fecha), datos: { empresa: c.empresa, mes: c.mes, ncert: c.ncert, ftrat: c.ftrat, res: c.res } }));
  } catch (e) {}
  const mios = hoja => miLeer_(hoja).filter(r => r.ESTABLECIMIENTO === cod);
  const base = (r, carga) => ({ cargo: r.CARGO || r.AVISO_DE || '', url: r.ARCHIVO || '', anulado: !regVivo_(r), motivo: regVivo_(r) ? '' : String(r.OBSERVACIONES).split(' · ').slice(0, 3).join(' · '), editable: regVivo_(r) && regPuede_(maestra, carga) });
  try { regListarOtros_(cod, maestra, desde, pon); } catch (e) {}   // incendio, radiaciones, cocinas y CAPS (30/11/2026)
  mios('AGUA_LIMPIEZAS').filter(r => r.FECHA >= desde).forEach(r => pon(Object.assign({ tema: 'Agua', tipo: 'limpieza', id: r.ID, fecha: r.FECHA, titulo: (regEsCloracion_(r) ? 'Cloración de ' : 'Limpieza de ') + r.CODIGO_TANQUE, detalle: [r.PROCEDIMIENTO, r.CLORO_PPM ? 'cloro ' + r.CLORO_PPM + ' ppm' : ''].filter(Boolean).join(' · '), datos: r }, base(r, r.CARGADO || r.FECHA))));
  mios('AGUA_ANALISIS').filter(r => r.FECHA_TOMA >= desde).forEach(r => pon(Object.assign({ tema: 'Agua', tipo: 'analisis', id: r.ID, fecha: r.FECHA_TOMA, titulo: 'Historial · análisis ' + r.TIPO.toLowerCase() + ' · ' + r.CODIGO_PUNTO, detalle: r.RESULTADO + (r.LABORATORIO ? ' · ' + r.LABORATORIO : ''), datos: r }, base(r, r.CARGADO || r.FECHA_TOMA), { editable: false })));   // historial: los análisis van en el libro de agua (24/12/2026)
  mios('PLAGAS_CASOS').filter(r => r.FECHA >= desde).forEach(r => pon(Object.assign({ tema: 'Plagas', tipo: 'caso', id: r.CASO, fecha: r.FECHA, titulo: 'Aviso · ' + r.PLAGA + ' (' + r.CASO + ')', detalle: [r.SITIO, r.SECTOR, r.ESTADO].filter(Boolean).join(' · '), datos: r }, base(r, r.FECHA))));
  mios('PLAGAS_REGISTROS').filter(r => r.FECHA >= desde).forEach(r => pon(Object.assign({ tema: 'Plagas', tipo: 'plaga', id: r.ID, fecha: r.FECHA, titulo: r.TIPO + (r.CASO ? ' · ' + r.CASO : ' · ' + r.SECTOR), detalle: [r.RESULTADO, r.DECISION, r.QUIMICO === 'Sí' ? 'químico: ' + r.PRODUCTO : ''].filter(Boolean).join(' · '), datos: r }, base(r, r.CARGADO || r.FECHA))));
  mios('DOCUMENTOS_EST').filter(r => (r.CARGADO || '') >= desde).forEach(r => pon(Object.assign({ tema: 'Documentos', tipo: 'documento', id: r.ID, fecha: r.CARGADO, titulo: (r.CODIGO ? r.CODIGO + ' · ' : '') + r.TITULO, detalle: [r.TIPO, r.VERSION ? 'versión ' + r.VERSION : '', r.ESTADO].filter(Boolean).join(' · '), datos: r }, base(r, r.CARGADO))));
  out.forEach(o => { if (o.anulado == null) o.anulado = false; delete (o.datos || {}).fila; delete (o.datos || {})._fila;
    if (!maestra && !o.anulado && !regMio_(o.cargo, yo)) { o.ajeno = true; o.editable = false; } });
  out.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  // Anulados de residuos (hoja ANULADOS del libro), solo para mostrar
  let anulados = [];
  try { const sh = regLibro_(cod).ss.getSheetByName('ANULADOS'); if (sh && sh.getLastRow() > 1) anulados = sh.getRange(2, 1, sh.getLastRow() - 1, 11).getValues().slice(-40).reverse().map(r => ({ fecha: regFecha_(r[0]), quien: r[1], motivo: r[2], hoja: r[3], texto: r[3] === 'MANIFIESTOS' ? 'Manifiesto ' + r[9] + ' · ' + r[5] + ' · ' + r[10] : 'Certificado ' + r[7] })); } catch (e) {}
  return { ok: true, dias: REG_DIAS, maestra: !!maestra, registros: out, anuladosResiduos: anulados };
}

// ------------------------------------------------------------------ Otros módulos (30/11/2026): incendio, radiaciones, cocinas y CAPS
// Anulado = ESTADO «Anulado»/«Anulada» o «ANULADO …» en OBSERVACIONES (las recorridas no tienen ESTADO).
function regListarOtros_(cod, maestra, desde, pon) {
  const ok = (carga, vivo) => vivo && regPuede_(maestra, carga);
  // 7 · Incendio
  if (typeof incLeer_ === 'function' && PropertiesService.getScriptProperties().getProperty(INC.P_LIBRO)) {
    const E = {}; incLeer_('EXTINTORES', INC.H_EXT).forEach(e => E[e.ID] = e);
    incLeer_('CONTROLES', INC.H_CON).filter(c => c.ID && limpio_(c.ESTABLECIMIENTO) === cod && incISO_(c.FECHA) >= desde).forEach(c => {
      const e = E[c.ID_EXTINTOR] || {}, vivo = c.ESTADO !== 'Anulado', carga = incISO_(c.CARGADO) || incISO_(c.FECHA);
      pon({ tema: 'Incendio', tipo: 'control', id: c.ID, fecha: incISO_(c.FECHA), cargado: carga, lugar: c.SITIO, titulo: 'Control · ' + (e.NRO_EXTINTOR ? 'puesto ' + e.NRO_EXTINTOR + ' · ' : '') + c.ID_EXTINTOR,
        detalle: [c.SITIO, c.RESULTADO, c.PROBLEMAS].filter(Boolean).join(' · '), cargo: c.QUIEN || '', url: c.FOTO_PANORAMICA || '', anulado: !vivo,
        motivo: vivo ? '' : String(c.OBSERVACIONES || 'Anulado'), editable: ok(carga, vivo), datos: { ID_EXTINTOR: c.ID_EXTINTOR } });
    });
    try {
      incSrvLeer_('RECORRIDAS', INC_SRV.H_REC).filter(r => r.ID && limpio_(r.ESTABLECIMIENTO) === cod && incISO_(r.FECHA) >= desde).forEach(r => {
        const vivo = regVivo_(r), carga = incISO_(r.CARGADO) || incISO_(r.FECHA);
        pon({ tema: 'Incendio', tipo: 'recorrida', id: r.ID, fecha: incISO_(r.FECHA), cargado: carga, titulo: 'Recorrida de seguridad · ' + r.SECTOR, detalle: [r.RESULTADO, r.PUNTOS_NO].filter(Boolean).join(' · '),
          cargo: r.QUIEN || '', anulado: !vivo, motivo: vivo ? '' : String(r.OBSERVACIONES).split(' · ').slice(0, 3).join(' · '), editable: ok(carga, vivo), datos: { SECTOR: r.SECTOR, OBSERVACIONES: r.OBSERVACIONES } });
      });
      incSrvLeer_('NOVEDADES_INC', INC_SRV.H_NOV).filter(n => n.ID && n.ORIGEN === 'Novedad' && limpio_(n.ESTABLECIMIENTO) === cod && incISO_(n.FECHA) >= desde).forEach(n => {
        const vivo = !/^anulad/i.test(n.ESTADO || ''), carga = incISO_(n.FECHA);
        pon({ tema: 'Incendio', tipo: 'novedad', id: n.ID, fecha: incISO_(n.FECHA), cargado: carga, titulo: 'Novedad · ' + n.TIPO, detalle: [n.SECTOR, n.DETALLE, n.ESTADO].filter(Boolean).join(' · '),
          cargo: n.QUIEN || '', url: n.FOTO || '', anulado: !vivo, motivo: vivo ? '' : String(n.RESOLUCION || 'Anulada'),
          editable: ok(carga, vivo) && !/^resuel/i.test(n.ESTADO || ''), datos: { TIPO: n.TIPO, SECTOR: n.SECTOR, DETALLE: n.DETALLE, extintores: String(n.ID_EXTINTOR || '').split(', ').filter(Boolean) } });
      });
    } catch (e) {}
  }
  // 5 · Radiaciones: eventos
  try { if (typeof radLeer_ === 'function') radLeer_('EVENTOS', RAD.H_EVE).filter(e => e.ID && limpio_(e.ESTABLECIMIENTO) === cod && String(e.FECHA || '').slice(0, 10) >= desde).forEach(e => {
    const vivo = e.ESTADO !== 'Anulado', f = String(e.FECHA || '').slice(0, 10);
    pon({ tema: 'Radiaciones', tipo: 'evento', id: e.ID, fecha: f, titulo: 'Evento · ' + e.TIPO + (e.APELLIDO_Y_NOMBRE ? ' · ' + e.APELLIDO_Y_NOMBRE : ''), detalle: [e.PERIODO, e.DOSIS_MSV ? e.DOSIS_MSV + ' mSv' : '', e.ESTADO].filter(Boolean).join(' · '),
      cargo: e.CARGADO_POR || '', url: e.ARCHIVO || '', anulado: !vivo, motivo: vivo ? '' : 'Anulado', editable: ok(f, vivo), datos: {} });
  }); } catch (e) {}
  // 4 · Cocinas: relevamientos (los cerrados por Higiene y Seguridad ya no se corrigen desde acá)
  try { if (typeof cocDiagLeer_ === 'function') cocDiagLeer_().filter(o => o.ID_DIAG && o.CODIGO === cod && String(o.FECHA || '') >= desde).forEach(o => {
    const vivo = o.ESTADO !== 'Anulado', f = String(o.FECHA || '').slice(0, 10);
    pon({ tema: 'Cocinas', tipo: 'cocina', id: o.ID_DIAG, fecha: f, titulo: 'Relevamiento de cocina · ' + o.ESTADO, detalle: [o.PORCENTAJE !== '' && o.PORCENTAJE != null ? o.PORCENTAJE + ' % de cumplimiento' : '', o.MODALIDAD].filter(Boolean).join(' · '),
      cargo: o.RELEVADO_POR || '', anulado: !vivo, motivo: vivo ? '' : 'Anulado', editable: ok(f, vivo) && o.ESTADO !== 'Cerrado', datos: {} });
  }); } catch (e) {}
  // Relevamiento de CAPS (red Trelew: lo carga la secretaría desde «Mi establecimiento» del HZT)
  try { if (cod === 'HZT' && typeof capsLeer_ === 'function') capsLeer_('RELEVAMIENTOS').filter(r => r.ID && String(r.FECHA || '') >= desde).forEach(r => {
    const vivo = r.ESTADO !== 'Anulado', carga = String(r.CARGADO_EL || r.FECHA).slice(0, 10);
    pon({ tema: 'CAPS', tipo: 'caps', id: r.ID, fecha: r.FECHA, cargado: carga, lugar: r.CAPS, titulo: 'Relevamiento · ' + r.CAPS, detalle: [r.N_LOCALES ? r.N_LOCALES + ' locales' : '', r.ESTADO].filter(Boolean).join(' · '),
      cargo: r.CARGADO_POR || r.RELEVO || '', url: r.FOTO_ENTRADA || '', anulado: !vivo, motivo: vivo ? '' : 'Anulado', editable: ok(carga, vivo), datos: {} });
  }); } catch (e) {}
}
function regAnularOtro_(cod, tipo, id, quien, motivo, excluir) {
  const marca = regMarca_(quien, motivo, '');
  if (tipo === 'control') {
    const c = incLeer_('CONTROLES', INC.H_CON).find(o => o.ID === id && limpio_(o.ESTABLECIMIENTO) === cod); if (!c) return { ok: false, mensaje: 'No encontré ese control.' };
    const o = Object.assign({}, c); delete o.fila; o.ESTADO = 'Anulado'; o.OBSERVACIONES = marca + (c.OBSERVACIONES ? ' · ' + c.OBSERVACIONES : '');
    ['FECHA', 'VTO_CARGA', 'PRUEBA_HIDRAULICA_VENCE'].forEach(k => { if (/^\d{4}-\d{2}-\d{2}$/.test(String(o[k] || ''))) o[k] = incFecha_(o[k]); });
    incEscribir_('CONTROLES', INC.H_CON, c.fila, o);
    regRecalcEquipo_(c.ID_EXTINTOR);
    try { incFallasAbiertas_().filter(f => f.ID_CONTROL === id).forEach(f => { const g = Object.assign({}, f); delete g.fila;
      Object.assign(g, { ESTADO: 'Resuelta (control anulado)', RESUELTO: incHoy_(), RESUELTO_POR: quien, RESOLUCION: 'El control que lo había abierto se anuló: ' + motivo });
      incEscribir_('FALLAS', INC.H_FAL, f.fila, incFechasFalla_(g)); }); } catch (e) {}
    CacheService.getScriptCache().remove('inc_tablero');
  } else if (tipo === 'recorrida' || tipo === 'novedad') {
    const N = incSrvLeer_('NOVEDADES_INC', INC_SRV.H_NOV);
    if (tipo === 'recorrida') {
      const r = incSrvLeer_('RECORRIDAS', INC_SRV.H_REC).find(o => o.ID === id && limpio_(o.ESTABLECIMIENTO) === cod); if (!r) return { ok: false, mensaje: 'No encontré esa recorrida.' };
      const o = Object.assign({}, r); delete o.fila; o.FECHA = incFecha_(incISO_(r.FECHA)); o.OBSERVACIONES = marca + (r.OBSERVACIONES ? ' · ' + r.OBSERVACIONES : '');
      incEscribir_('RECORRIDAS', INC_SRV.H_REC, r.fila, o);
    }
    N.filter(n => (tipo === 'novedad' ? n.ID === id : n.ID_RECORRIDA === id) && limpio_(n.ESTABLECIMIENTO) === cod && !/^anulad/i.test(n.ESTADO || '')).forEach(n => {
      const o = Object.assign({}, n); delete o.fila; Object.assign(o, { ESTADO: 'Anulada', RESOLUCION: marca, FECHA: incFecha_(incISO_(n.FECHA)) }); incEscribir_('NOVEDADES_INC', INC_SRV.H_NOV, n.fila, o); });
    if (tipo === 'novedad' && !N.some(n => n.ID === id)) return { ok: false, mensaje: 'No encontré esa novedad.' };
    CacheService.getScriptCache().remove('inc_tablero');
  } else if (tipo === 'evento') {
    const e = radLeer_('EVENTOS', RAD.H_EVE).find(o => o.ID === id && limpio_(o.ESTABLECIMIENTO) === cod); if (!e) return { ok: false, mensaje: 'No encontré ese evento.' };
    const sh = pRad_().getSheetByName('EVENTOS'), jE = RAD.H_EVE.indexOf('ESTADO'); sh.getRange(e.fila, jE + 1).setValue('Anulado');
    const jD = RAD.H_EVE.indexOf('DESCRIPCION'); if (jD >= 0) sh.getRange(e.fila, jD + 1).setValue(marca + (e.DESCRIPCION ? ' · ' + e.DESCRIPCION : ''));
    CacheService.getScriptCache().remove('rad_tablero');
  } else if (tipo === 'cocina') {
    const o = cocDiagLeer_().find(r => r.ID_DIAG === id && r.CODIGO === cod); if (!o) return { ok: false, mensaje: 'No encontré ese relevamiento.' };
    const sh = pDC_().getSheetByName('DIAGNOSTICOS'); sh.getRange(o.fila, DIAG_H_DIAG.indexOf('ESTADO') + 1).setValue('Anulado');
    sh.getRange(o.fila, DIAG_H_DIAG.indexOf('OBSERVACIONES') + 1).setValue(marca + (o.OBSERVACIONES ? ' · ' + o.OBSERVACIONES : ''));
    CacheService.getScriptCache().removeAll(['coc_tablero', 'p_resumen']);
  } else if (tipo === 'caps') {
    const L = capsLeer_('RELEVAMIENTOS'), r = L.find(o => o.ID === id); if (!r) return { ok: false, mensaje: 'No encontré ese relevamiento.' };
    const sh = capsLibro_().getSheetByName('RELEVAMIENTOS'), H = sh.getRange(5, 1, 1, sh.getLastColumn()).getValues()[0].map(capsTxt_), jE = H.indexOf('ESTADO'), jO = H.indexOf('OBSERVACIONES');
    const eraVigente = r.ESTADO === 'Vigente'; sh.getRange(r._fila, jE + 1).setValue('Anulado'); if (jO >= 0) sh.getRange(r._fila, jO + 1).setValue(marca + (r.OBSERVACIONES ? ' · ' + r.OBSERVACIONES : ''));
    const sl = capsLibro_().getSheetByName('LOCALES'), HL = sl.getRange(5, 1, 1, sl.getLastColumn()).getValues()[0].map(capsTxt_), jL = HL.indexOf('ESTADO');
    if (jL >= 0) capsLeer_('LOCALES').filter(l => l.ID_RELEV === id).forEach(l => sl.getRange(l._fila, jL + 1).setValue('Anulado'));
    // Si era el vigente y no hay otro nuevo que lo reemplace, vuelve a quedar vigente el anterior de ese CAPS
    const nuevo = excluir ? L.find(o => o.ID === excluir) : null;
    if (eraVigente && nuevo && /^Anterior/.test(nuevo.ESTADO)) sh.getRange(nuevo._fila, jE + 1).setValue('Vigente');   // la corrección tiene fecha anterior: igual queda la vigente
    if (eraVigente && !nuevo) { const prev = L.filter(o => o.CAPS === r.CAPS && o.ID !== id && o.ESTADO === 'Reemplazado').sort((a, b) => b.FECHA.localeCompare(a.FECHA))[0];
      if (prev) sh.getRange(prev._fila, jE + 1).setValue('Vigente'); }
    if (typeof pcBump_ === 'function') pcBump_();
  }
  pHistorial_(pBC_(), [[new Date(), tipo.toUpperCase(), cod, 'ANULADO · ' + id, '', motivo, quien || 's/d']]);
  return { ok: true };
}
// Equipo de incendio: vuelve a su último control vigente (fecha, resultado, fotos y vencimientos)
function regRecalcEquipo_(idExt) {
  const e = incLeer_('EXTINTORES', INC.H_EXT).find(o => o.ID === idExt); if (!e) return;
  const C = incLeer_('CONTROLES', INC.H_CON).filter(c => c.ID_EXTINTOR === idExt && c.ESTADO !== 'Anulado').sort((a, b) => (incISO_(a.FECHA) + String(a.CARGADO || '')).localeCompare(incISO_(b.FECHA) + String(b.CARGADO || '')));
  const u = C[C.length - 1], o = Object.assign({}, e); delete o.fila;
  const esExt = incEq_(e) === 'Extintor', FOT = esExt ? INC.FOTOS : INC_EQ.FOTO;
  if (u) { o.ULTIMO_CONTROL = incFecha_(incISO_(u.FECHA)); o.RESULTADO_CONTROL = u.RESULTADO + (u.OBSERVACIONES ? ': ' + u.OBSERVACIONES : ''); FOT.forEach(f => { if (u[f[0]]) o[f[0]] = u[f[0]]; });
    if (esExt) { const v = incISO_(u.VTO_CARGA), p = incISO_(u.PRUEBA_HIDRAULICA_VENCE); if (/^\d{4}-/.test(v)) o.VTO_CARGA = v; if (/^\d{4}-/.test(p)) o.PRUEBA_HIDRAULICA_VENCE = p; } }
  else { o.ULTIMO_CONTROL = ''; o.RESULTADO_CONTROL = ''; }
  ['VTO_CARGA', 'PRUEBA_HIDRAULICA_VENCE'].forEach(k => { if (o[k] && /^\d{4}-/.test(o[k])) o[k] = incFecha_(o[k]); });
  o.ACTUALIZADO = new Date(); incEscribir_('EXTINTORES', INC.H_EXT, e.fila, o);
}

// Relevamiento de cocina enviado: «Corregir» lo vuelve a borrador para que quien lo cargó lo arregle y lo vuelva a enviar (la página de
// relevamientos no deja modificar uno enviado). Mismas reglas: solo quien lo cargó, hasta REG_DIAS días; los cerrados, solo Higiene y Seguridad.
function regReabrir_(cod, x, maestra, yo) {
  const id = limpio_(x.id), r = regListar_(cod, maestra, 24, yo).registros.find(o => o.tipo === 'cocina' && o.id === id);
  if (!r) return { ok: false, mensaje: 'No encontré ese relevamiento.' };
  if (r.anulado) return { ok: false, mensaje: 'Ese relevamiento está anulado.' };
  if (r.ajeno) return { ok: false, mensaje: REG_AJENO };
  if (!r.editable) return { ok: false, mensaje: 'Ya no se puede corregir desde acá: pedile a Higiene y Seguridad que lo corrija.' };
  const o = cocDiagLeer_().find(z => z.ID_DIAG === id && z.CODIGO === cod);
  if (o && o.ESTADO === 'Enviado') { pDC_().getSheetByName('DIAGNOSTICOS').getRange(o.fila, DIAG_H_DIAG.indexOf('ESTADO') + 1).setValue('Borrador');
    pHistorial_(pBC_(), [[new Date(), 'COCINA', cod, 'ESTADO · ' + id, 'Enviado', 'Borrador', 'Reabierto para corregir · ' + (limpio_(x.quien) || 's/d')]]);
    CacheService.getScriptCache().removeAll(['coc_tablero', 'p_resumen']); }
  return { ok: true };
}
