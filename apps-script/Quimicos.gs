/**
 * SUSTANCIAS QUÍMICAS · inventario por servicio (28/12/2026, pedido de Belén)
 *
 * Qué es: Macarena recorre cada servicio del HZT y del HMH y carga desde el celular («Mi establecimiento» › Sustancias químicas)
 * qué productos hay, cuánto, dónde se guardan, cómo están y si tienen etiqueta y ficha de seguridad (FDS), con fotos.
 * Belén lo ve en el portal (Infraestructura › Sustancias químicas).
 *
 * Datos: la planilla «Relevamiento de sustancias químicas» (propiedad QUIM_LIBRO_ID o QUIM.LIBRO). Es la única fuente:
 * lo que se carga acá o a mano en la planilla se ve en los dos lados. Hojas (encabezados en la fila 4, datos desde la 5):
 *   Productos            una fila por producto y lugar. Las columnas se buscan por su nombre: se pueden mover, no renombrar.
 *   Servicios            orden, fecha y estado de cada servicio. Las columnas de conteo son fórmulas: no se escriben desde acá.
 *   Lugares de guardado  una fila por armario, estantería, heladera o depósito revisado.
 *   Grupos               grupos de la Tabla de clasificación.
 * No se borra ninguna fila: lo que no está más queda con Situación «Ya no está». Al corregir se escriben solo los campos cambiados.
 * Fotos: carpeta de la planilla › Fotos del relevamiento › <hospital> · <servicio>, hasta 5 por carga.
 *
 * Acceso: módulo «Sustancias químicas» en BASE COMÚN › ACCESOS. Acciones «m_quim_…» (Codigo.gs › doPost) y «p_quim» (Portal.gs).
 * Este archivo tiene que quedar DESPUÉS de Accesos.gs en el editor. Instalar una vez: ejecutar instalarQuimicos().
 * Base: Ley 19.587 y Decreto 351/79; Res. SRT 801/2015 (etiquetas y FDS).
 */
const QUIM = { P_LIBRO: 'QUIM_LIBRO_ID', LIBRO: '1Imp51A_Uxi2uCYnU8vFJZhAVKBWWNIMYCkv4ccdtRSY', MODULO: 'Sustancias químicas', HOSP: ['HMH', 'HZT'], FILA_H: 4,
  // clave que usa la aplicación → encabezado de la hoja Productos
  COL: { n: 'N.º', hosp: 'Hospital', serv: 'Servicio', prod: 'Producto y marca', uso: 'Para qué se usa', envase: 'Envase y tamaño', cant: 'Cantidad que hay', consumo: 'Consumo aproximado',
    grupo: 'Grupo', sit: 'Situación', etiq: 'Etiqueta', fds: '¿Tiene FDS?', lugar: 'Dónde se guarda', junto: 'Junto a qué está', atencion: 'Prestar atención', vence: 'Vencimiento',
    ok: 'Comprobado en el lugar', fecha: 'Fecha', foto: 'Foto (enlace)', obs: 'Observaciones', cargo: 'Cargó', clave: 'Clave de carga' },
  EDITA: ['prod', 'uso', 'envase', 'cant', 'consumo', 'sit', 'etiq', 'fds', 'lugar', 'junto', 'vence', 'obs'],
  OPC: { sit: ['En uso', 'Vencido', 'En desuso', 'Sin identificar', 'Ya no está'], etiq: ['Original', 'Trasvasado', 'Ilegible', 'Sin etiqueta', 's/d'], fds: ['Sí', 'No', 's/d'] },
  SIN_ID: '14 · Sin identificar' };
try { if (ACC_MODULOS.indexOf(QUIM.MODULO) < 0) ACC_MODULOS.push(QUIM.MODULO); if (ACC_SOLO_PERSONAL.indexOf(QUIM.MODULO) < 0) ACC_SOLO_PERSONAL.push(QUIM.MODULO); } catch (e) {}

let QUIM_SS_ = null;
const quimLibro_ = () => QUIM_SS_ || (QUIM_SS_ = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty(QUIM.P_LIBRO) || QUIM.LIBRO));
const quimTxt_ = v => v instanceof Date ? fISO_(v) : String(v == null ? '' : v).trim();
const quimNorm_ = v => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const quimFecha_ = v => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : ''; };

// Hoja con sus encabezados y filas (cada fila es un objeto por nombre de columna, con _fila)
function quimHoja_(nombre) {
  const sh = quimLibro_().getSheetByName(nombre); if (!sh) throw new Error('Falta la hoja «' + nombre + '» en la planilla de sustancias químicas.');
  const V = sh.getRange(QUIM.FILA_H, 1, Math.max(1, sh.getLastRow() - QUIM.FILA_H + 1), sh.getLastColumn()).getValues(), H = V[0].map(quimTxt_);
  return { sh: sh, H: H, filas: V.slice(1).map((r, i) => { const o = { _fila: QUIM.FILA_H + 1 + i }; H.forEach((h, j) => { if (h) o[h] = quimTxt_(r[j]); }); return o; }) };
}
function quimProductos_() {
  const h = quimHoja_('Productos'), C = QUIM.COL, falta = ['n', 'hosp', 'serv', 'prod', 'sit', 'ok'].filter(k => h.H.indexOf(C[k]) < 0);
  if (falta.length) throw new Error('En la hoja Productos falta la columna «' + C[falta[0]] + '».');
  h.lista = h.filas.map(f => { const o = { _fila: f._fila }; Object.keys(C).forEach(k => { o[k] = f[C[k]] || ''; }); return o; });
  return h;
}
const quimHay_ = p => !!(p.prod && p.hosp && p.serv);
const quimSale_ = p => { const o = Object.assign({}, p); delete o._fila; return o; };
function quimServicios_() {
  return quimHoja_('Servicios').filas.filter(f => QUIM.HOSP.indexOf(f.Hospital) >= 0 && f.Servicio)
    .map(f => ({ _fila: f._fila, orden: Number(f.Orden) || 999, hosp: f.Hospital, serv: f.Servicio, pedido: f['Pedido de inventario del 27/12/2025'] || '', fecha: f['Fecha propuesta'] || '', estado: f.Estado || 'Sin empezar', obs: f.Observaciones || '' }));
}
const QUIM_LUG0 = ['Fecha', 'Hospital', 'Servicio', 'Lugar'], QUIM_LUGX = ['Cargó', 'Clave de carga', 'Observaciones'];
const quimPreguntas_ = H => H.filter(h => h && QUIM_LUG0.indexOf(h) < 0 && QUIM_LUGX.indexOf(h) < 0);

// ------------------------------------------------------------------ «Mi establecimiento» (acciones m_quim_…, con la clave ya validada)
function quimRed_(d, acc) {
  if (!acc.maestra && (acc.modulos || []).indexOf(QUIM.MODULO) < 0) return { ok: false, error: 'permiso', mensaje: 'No tenés asignado el inventario de sustancias químicas. Consultá con Higiene y Seguridad.' };
  const est = String(d.est || ''), x = d.datos || {}, quien = String(x.quien || acc.nombre || '').trim() || 's/d';
  if (QUIM.HOSP.indexOf(est) < 0) return { ok: false, mensaje: 'El inventario es del HZT y del HMH.' };
  switch (d.accion) {
    case 'm_quim_datos': return quimDatos_(est);
    case 'm_quim_guardar': return conLock_(() => quimGuardar_(est, x, quien));
    case 'm_quim_servicio': return conLock_(() => quimServicio_(est, x));
    case 'm_quim_lugar': return conLock_(() => quimLugar_(est, x, quien));
  }
  return { ok: false, error: 'Acción desconocida.' };
}
function quimDatos_(est) {
  const L = quimProductos_().lista.filter(quimHay_), lug = quimHoja_('Lugares de guardado'), nombres = {};
  L.forEach(p => { nombres[quimNorm_(p.prod)] = p.prod; });
  return { ok: true, est: est, servicios: quimServicios_().filter(s => s.hosp === est).map(quimSale_), productos: L.filter(p => p.hosp === est).map(quimSale_),
    nombres: Object.keys(nombres).map(k => nombres[k]).sort((a, b) => a.localeCompare(b)), preguntas: quimPreguntas_(lug.H),
    lugares: lug.filas.filter(f => f.Hospital === est && f.Lugar).map(f => ({ serv: f.Servicio, lugar: f.Lugar, fecha: f.Fecha })) };
}
function quimCarpeta_(hosp, serv) {
  let raiz; try { const p = DriveApp.getFileById(quimLibro_().getId()).getParents(); raiz = p.hasNext() ? p.next() : DriveApp.getRootFolder(); } catch (e) { raiz = DriveApp.getRootFolder(); }
  return carpeta_(carpeta_(raiz, 'Fotos del relevamiento'), hosp + ' · ' + serv);
}
const quimFotos_ = (hosp, serv, nombre, v) => v ? guardarFotos_(quimCarpeta_(hosp, serv), (nombre || 'Producto').replace(/[^\w.\- áéíóúñÁÉÍÓÚÑ°%]+/g, '_').slice(0, 70) + '_' + Utilities.formatDate(new Date(), TZ, 'yyyyMMdd-HHmmss'), v) : '';
// Un valor de la aplicación, listo para la celda: respeta las listas desplegables de la planilla
function quimValor_(k, v) {
  v = String(v == null ? '' : v).trim().slice(0, 500);
  if (k === 'vence') return quimFecha_(v) || (v ? v : 's/d');
  if (QUIM.OPC[k]) return QUIM.OPC[k].indexOf(v) >= 0 ? v : (k === 'sit' ? 'En uso' : 's/d');
  if (/^[=+\-@]/.test(v)) v = "'" + v;   // que nunca se lea como fórmula
  return v || (/^(cant|lugar|uso|envase|consumo|junto)$/.test(k) ? 's/d' : '');
}
// Agrega un producto (x.n y x.ref vacíos) o corrige uno (solo los campos que vienen en x.campos). x.ok marca «Comprobado en el lugar».
function quimGuardar_(est, x, quien) {
  const h = quimProductos_(), C = QUIM.COL, campos = x.campos || {}, col = k => h.H.indexOf(C[k]) + 1;
  const poner = (fila, k, v) => { const j = col(k); if (j > 0) h.sh.getRange(fila, j).setValue(v); };
  let p = null;
  if (x.n || x.ref) {
    p = h.lista.find(r => quimHay_(r) && r.hosp === est && (x.n ? r.n === String(x.n) : r.clave === String(x.ref)));
    if (!p) return { ok: false, mensaje: 'No encontré ese producto en la planilla. Actualizá la lista y revisalo.' };
    if (x.n && x.era && quimNorm_(p.prod) !== quimNorm_(x.era) && quimNorm_(p.prod) !== quimNorm_(campos.prod)) return { ok: false, mensaje: 'El producto N.º ' + p.n + ' cambió en la planilla (ahora es «' + p.prod + '»). Actualizá la lista y revisalo.' };
    QUIM.EDITA.forEach(k => { if (campos[k] !== undefined && !(k === 'prod' && !String(campos[k]).trim())) poner(p._fila, k, quimValor_(k, campos[k])); });
  } else {
    const serv = String(x.serv || '').trim(), prod = String(campos.prod || '').trim();
    if (!serv || !prod) return { ok: false, mensaje: 'Falta el servicio o el nombre del producto.' };
    if (x.idLocal && h.lista.some(r => r.clave === x.idLocal)) return { ok: true, aviso: 'Ya estaba guardado.' };   // reintento de la cola: no duplica
    // Primera fila libre después del último producto: no pisa nada aunque haya filas a medio escribir
    const ult = h.lista.reduce((a, r) => r.prod || r.serv || r.cant || r.obs ? Math.max(a, r._fila) : a, QUIM.FILA_H), fila = ult + 1;
    const maxN = h.lista.reduce((a, r) => r.prod ? Math.max(a, Number(r.n) || 0) : a, 0);
    if (fila > h.sh.getMaxRows()) h.sh.insertRowAfter(h.sh.getMaxRows());
    const igual = h.lista.find(r => r.prod && r.grupo && quimNorm_(r.prod) === quimNorm_(prod));   // mismo producto ya clasificado: trae su grupo y su advertencia
    const o = { n: maxN + 1, hosp: est, serv: serv, clave: x.idLocal || '' };
    QUIM.EDITA.forEach(k => { o[k] = quimValor_(k, campos[k]); });
    o.grupo = o.sit === 'Sin identificar' ? QUIM.SIN_ID : igual ? igual.grupo : ''; o.atencion = igual ? igual.atencion : '';
    Object.keys(o).forEach(k => { if (o[k] !== '') poner(fila, k, o[k]); });
    p = { _fila: fila, n: String(o.n), prod: prod, serv: serv, foto: '' };
  }
  const nombre = 'N ' + p.n + ' ' + (String(campos.prod || '').trim() || p.prod), foto = quimFotos_(est, p.serv, nombre, x.foto);
  if (foto) poner(p._fila, 'foto', p.foto ? p.foto + ' | ' + foto : foto);   // las fotos nuevas se suman a las que había
  if (campos.sit === 'Sin identificar' && !p.grupo) poner(p._fila, 'grupo', QUIM.SIN_ID);
  if (x.ok) { poner(p._fila, 'ok', 'Sí'); poner(p._fila, 'fecha', quimFecha_(x.fecha) || new Date()); }
  poner(p._fila, 'cargo', quien);
  quimEstado_(est, p.serv, 'En proceso', true);
  SpreadsheetApp.flush();
  return { ok: true, n: p.n };
}
// Estado de un servicio. soloSiNuevo: pasa de «Sin empezar» a «En proceso» con la primera carga, sin tocar los terminados
function quimEstado_(est, serv, estado, soloSiNuevo) {
  const h = quimHoja_('Servicios'), f = h.filas.find(r => r.Hospital === est && quimNorm_(r.Servicio) === quimNorm_(serv)), j = h.H.indexOf('Estado') + 1;
  if (!f || !j || (soloSiNuevo && f.Estado && f.Estado !== 'Sin empezar')) return !!f;
  if (f.Estado !== estado) h.sh.getRange(f._fila, j).setValue(estado);
  return true;
}
// Cambia el estado, anota una observación o agrega un servicio que no estaba en la lista (antes de la fila «Total»)
function quimServicio_(est, x) {
  const serv = String(x.serv || '').trim().slice(0, 80); if (!serv) return { ok: false, mensaje: 'Falta el servicio.' };
  let h = quimHoja_('Servicios'), f = h.filas.find(r => r.Hospital === est && quimNorm_(r.Servicio) === quimNorm_(serv));
  if (!f) {
    const L = h.filas.filter(r => QUIM.HOSP.indexOf(r.Hospital) >= 0 && r.Servicio), ult = L[L.length - 1]._fila, n = h.H.length, nueva = ult + 1;
    h.sh.insertRowAfter(ult);
    h.sh.getRange(ult, 1, 1, n).copyTo(h.sh.getRange(nueva, 1, 1, n));   // formato, listas y fórmulas de conteo
    const pon = (c, v) => { const j = h.H.indexOf(c) + 1; if (j) h.sh.getRange(nueva, j).setValue(v); };
    pon('Orden', L.reduce((a, r) => Math.max(a, Number(r.Orden) || 0), 0) + 1); pon('Hospital', est); pon('Servicio', serv); pon('Pedido de inventario del 27/12/2025', 'No se había pedido');
    pon('Fecha propuesta', ''); pon('Estado', 'Sin empezar'); pon('Observaciones', 'Agregado desde el celular');
    const t = h.sh.getRange(nueva + 1, 1, 1, n).getValues()[0].map(quimTxt_);
    if (t.indexOf('Total') >= 0) h.H.forEach((c, j) => { const R = h.sh.getRange(nueva + 1, j + 1); if (/^=/.test(R.getFormula())) { const l = R.getA1Notation().replace(/\d+/g, ''); R.setFormula('=SUM(' + l + (QUIM.FILA_H + 1) + ':' + l + nueva + ')'); } });
    h = quimHoja_('Servicios'); f = h.filas.find(r => r._fila === nueva);
  }
  if (['Sin empezar', 'En proceso', 'Terminado'].indexOf(x.estado) >= 0) quimEstado_(est, serv, x.estado, false);
  const obs = String(x.obs || '').trim().slice(0, 500), j = h.H.indexOf('Observaciones') + 1;
  if (obs && j && f.Observaciones.indexOf(obs) < 0) h.sh.getRange(f._fila, j).setValue(f.Observaciones ? f.Observaciones + ' | ' + obs : quimValor_('obs', obs));
  SpreadsheetApp.flush();
  return { ok: true };
}
function quimLugar_(est, x, quien) {
  const h = quimHoja_('Lugares de guardado'), lugar = String(x.lugar || '').trim().slice(0, 120), serv = String(x.serv || '').trim(); if (!lugar || !serv) return { ok: false, mensaje: 'Falta el servicio o el lugar.' };
  QUIM_LUGX.forEach(c => { if (h.H.indexOf(c) < 0) { h.H.push(c); h.sh.getRange(QUIM.FILA_H, h.H.length - 1).copyTo(h.sh.getRange(QUIM.FILA_H, h.H.length), { formatOnly: true }); h.sh.getRange(QUIM.FILA_H, h.H.length).setValue(c); } });
  if (x.idLocal && h.filas.some(f => f['Clave de carga'] === x.idLocal)) return { ok: true, aviso: 'Ya estaba guardado.' };
  const ult = h.filas.reduce((a, f) => f.Lugar || f.Servicio ? Math.max(a, f._fila) : a, QUIM.FILA_H), R = x.resp || {}, P = quimPreguntas_(h.H);
  const o = { Fecha: quimFecha_(x.fecha) || new Date(), Hospital: est, Servicio: serv, Lugar: quimValor_('lugar', lugar), 'Cargó': quien, 'Clave de carga': x.idLocal || '', Observaciones: quimValor_('obs', x.obs) };
  P.forEach(p => { if (['Sí', 'No', 'No corresponde'].indexOf(R[p]) >= 0) o[p] = R[p]; });
  h.H.forEach((c, j) => { if (o[c] !== undefined && o[c] !== '') h.sh.getRange(ult + 1, j + 1).setValue(o[c]); });
  quimEstado_(est, serv, 'En proceso', true); SpreadsheetApp.flush();
  return { ok: true };
}

// ------------------------------------------------------------------ Portal HyS (pantalla #quim): solo lee
function quimPortal_(accion) {
  if (accion !== 'p_quim') return { ok: false, mensaje: 'Acción desconocida: ' + accion };
  const lug = quimHoja_('Lugares de guardado'), P = quimPreguntas_(lug.H); let fotos = '';
  try { const p = DriveApp.getFileById(quimLibro_().getId()).getParents(); if (p.hasNext()) { const it = p.next().getFoldersByName('Fotos del relevamiento'); if (it.hasNext()) fotos = it.next().getUrl(); } } catch (e) {}
  return { ok: true, servicios: quimServicios_().map(quimSale_), productos: quimProductos_().lista.filter(quimHay_).map(quimSale_), libro: quimLibro_().getUrl(), fotos: fotos,
    lugares: lug.filas.filter(f => f.Lugar).map(f => ({ hosp: f.Hospital, serv: f.Servicio, lugar: f.Lugar, fecha: f.Fecha, cargo: f['Cargó'] || '', obs: f.Observaciones || '', no: P.filter(p => f[p] === 'No'), sin: P.filter(p => !f[p]).length })) };
}

// ------------------------------------------------------------------ Instalación y prueba (desde el editor)
function instalarQuimicos() { soloInterno_(arguments);
  let lista = 'no encontré la columna ACCESOS_MODULOS en BASE COMÚN › LISTAS: agregá «' + QUIM.MODULO + '» a mano';
  const sh = pBC_().getSheetByName('LISTAS'), V = sh.getDataRange().getValues();
  for (let i = 0; i < V.length; i++) { const j = V[i].map(quimTxt_).indexOf('ACCESOS_MODULOS'); if (j < 0) continue;
    const c = V.slice(i + 1).map(r => quimTxt_(r[j])); if (c.indexOf(QUIM.MODULO) >= 0) { lista = 'ya estaba en LISTAS'; break; }
    const k = c.indexOf(''), fila = i + 2 + (k < 0 ? c.length : k); sh.getRange(fila, j + 1).setValue(QUIM.MODULO); lista = 'agregado a LISTAS (fila ' + fila + ')'; break; }
  CacheService.getScriptCache().remove('accesos');
  const d = quimPortal_('p_quim');
  Logger.log('Módulo «' + QUIM.MODULO + '»: ' + lista + '. Planilla: ' + d.productos.length + ' productos, ' + d.servicios.length + ' servicios.');
}
// Carga un producto de prueba con foto, lo corrige, lo lee y lo deja como estaba (vacía solo la fila que creó y manda la foto a la papelera)
function probarQuimicos() { soloInterno_(arguments);
  const antes = quimProductos_().lista.filter(quimHay_).length, id = 'prueba' + Date.now(), px = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const estAntes = quimServicios_().find(s => s.hosp === 'HMH' && s.serv === 'Morgue').estado;
  const a = quimGuardar_('HMH', { idLocal: id, serv: 'Morgue', campos: { prod: 'PRUEBA borrar', cant: '1', sit: 'En uso', etiq: 'Original', fds: 's/d', lugar: 'Mesada', vence: '2027-05-01' }, foto: px, ok: true, fecha: '2026-12-28' }, 'Prueba');
  const b = quimGuardar_('HMH', { idLocal: id, serv: 'Morgue', campos: { prod: 'PRUEBA borrar' } }, 'Prueba');   // repetido: no duplica
  const c = quimGuardar_('HMH', { ref: id, campos: { cant: '2 frascos' } }, 'Prueba');
  const h = quimProductos_(), p = h.lista.find(r => r.clave === id), total = h.lista.filter(quimHay_).length;
  Logger.log(JSON.stringify([a, b, c, quimSale_(p), 'antes ' + antes + ', con la prueba ' + total]));
  if (!p || p.prod !== 'PRUEBA borrar') return;
  try { DriveApp.getFileById(p.foto.match(/[-\w]{25,}/)[0]).setTrashed(true); } catch (e) { Logger.log('Foto: ' + e); }
  Object.keys(QUIM.COL).forEach(k => { const j = h.H.indexOf(QUIM.COL[k]) + 1; if (j && k !== 'n') h.sh.getRange(p._fila, j).clearContent(); });
  quimEstado_('HMH', 'Morgue', estAntes, false); SpreadsheetApp.flush();
  Logger.log('Después: ' + quimProductos_().lista.filter(quimHay_).length + ' productos. Morgue: ' + quimServicios_().find(s => s.hosp === 'HMH' && s.serv === 'Morgue').estado);
}
